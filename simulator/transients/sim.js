/* ============================================================================
   Jet Engine Academy · Transients & failures lab · simulation runner,
   scenario language, faults, recording, replay and expectations
   ----------------------------------------------------------------------------
   Scenario language: one command per line, '#' starts a comment.

     engine airliner | fighter
     init running | idle | off | windmill          (initial condition)
     flight alt=0 mach=0 disa=0
     title Bird strike on take-off
     at 2   tla 100 over 1                         (lever, ramped over 1 s)
     at 8   fault bird mass=2.5 core=0.3
     at 9   sensor N1 A bias -6
     at 20  set accel x1.3                         (scale a FADEC table or set a value)
     expect at 7 N1 > 90                           (checked when the run ends)
     expect never EGT > 950
     expect never surge
     expect event lightoff before 30
     at 60  end

   Browser: window.JT.Sim     Node: require('./sim.js') (requires engine.js, fadec.js)
   ============================================================================ */
(function (root, factory) {
  const E = (typeof module === 'object' && module.exports) ? require('./engine.js') : root.JT.Engine;
  const Fd = (typeof module === 'object' && module.exports) ? require('./fadec.js') : root.JT.Fadec;
  const api = factory(E, Fd);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.JT = root.JT || {};
  root.JT.Sim = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (E, Fd) {
  'use strict';
  const DT = 0.0005;            // physics step, s
  const REC = 0.05;             // recording period, s (20 Hz)
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

  /* channels recorded every REC seconds (name, getter, unit label) */
  const CHANNELS = [
    ['t', (o) => o.t],
    ['N1', (o) => o.N1pct], ['N2', (o) => o.N2pct], ['NLPT', (o) => o.NLPTpct],
    ['EGT', (o) => o.EGT - 273.15], ['EGTtrue', (o) => o.EGTtrue - 273.15], ['T4', (o) => o.T4 - 273.15],
    ['Fn', (o) => o.Fn / 1000], ['Wf', (o) => o.Wf * 3600], ['WfAB', (o) => o.WfAB * 3600],
    ['P3', (o) => o.P3 / 1000], ['P2', (o) => o.P2 / 1000], ['T2', (o) => o.T2 - 273.15],
    ['SMfan', (o) => o.smFan], ['SMboost', (o) => o.smBoost == null ? NaN : o.smBoost], ['SMhpc', (o) => o.smHpc],
    ['W2', (o) => o.W2], ['W25', (o) => o.W25], ['FAR', (o) => o.far], ['LBO', (o) => o.farLBO],
    ['vibLP', (o) => o.vibLP], ['vibHP', (o) => o.vibHP], ['lit', (o) => o.lit ? 1 : 0], ['abLit', (o) => o.abLit ? 1 : 0],
    ['A8', (o) => o.A8], ['inlet', (o) => o.inletStarted ? 1 : 0], ['ice', (o) => o.ice]
  ];
  const FADEC_CH = [
    ['N1s', (F) => F.sel.N1], ['N2s', (F) => F.sel.N2], ['EGTs', (F) => F.sel.EGT], ['P3s', (F) => F.sel.P3],
    ['RU', (F) => F.RU], ['tla', (F, P) => P.tla], ['mode', (F) => MODE_CODE[F.mode] || 0], ['loop', (F) => LOOP_CODE[F.active] || 0]
  ];
  const MODE_CODE = { off: 0, motor: 1, start: 2, run: 3, abort: 4, protect: 5 };
  const LOOP_CODE = { gov: 1, idle: 2, accel: 3, decel: 4, N1lim: 5, N2lim: 6, EGTlim: 7, P3lim: 8, surgeRec: 9, custom: 10 };
  const LOOP_NAMES = Object.fromEntries(Object.entries(LOOP_CODE).map(([k, v]) => [v, k]));
  const MODE_NAMES = Object.fromEntries(Object.entries(MODE_CODE).map(([k, v]) => [v, k]));

  /* -------------------------------------------------------------- scenario parsing */
  function parseNum(v) { const n = Number(v); return isFinite(n) ? n : v; }
  function parseScenario(text) {
    const sc = { engine: 'airliner', init: 'running', flight: { alt: 0, mach: 0, disa: 0 }, events: [], expects: [], title: '', notes: [], end: null, errors: [] };
    const lines = String(text || '').split(/\r?\n/);
    lines.forEach((raw, i) => {
      const line = raw.replace(/#.*$/, '').trim();
      if (!line) return;
      const tok = line.match(/"[^"]*"|\S+/g).map(x => x.replace(/^"|"$/g, ''));
      const kw = tok[0].toLowerCase();
      const kv = (arr) => { const o = { _: [] }; arr.forEach(a => { const m = a.match(/^([A-Za-z0-9_.]+)=(.*)$/); if (m) o[m[1]] = parseNum(m[2]); else o._.push(parseNum(a)); }); return o; };
      try {
        if (kw === 'engine') sc.engine = tok[1];
        else if (kw === 'init') sc.init = tok[1];
        else if (kw === 'title') sc.title = tok.slice(1).join(' ');
        else if (kw === 'flight') Object.assign(sc.flight, kv(tok.slice(1)));
        else if (kw === 'at') {
          const t = Number(tok[1]); if (!isFinite(t)) throw new Error('time after "at" must be a number');
          const cmd = (tok[2] || '').toLowerCase();
          if (cmd === 'end') { sc.end = t; return; }
          sc.events.push({ t, cmd, args: kv(tok.slice(3)), line: i + 1, src: line });
        } else if (kw === 'expect') sc.expects.push(parseExpect(tok.slice(1), i + 1, line));
        else throw new Error('unknown keyword "' + tok[0] + '"');
      } catch (err) { sc.errors.push({ line: i + 1, msg: err.message }); }
    });
    sc.events.sort((a, b) => a.t - b.t);
    if (sc.end == null) sc.end = Math.max(30, ...sc.events.map(e => e.t + 15));
    return sc;
  }
  function parseExpect(tok, line, src) {
    // forms: at T CH op V | never CH op V | always CH op V | never surge | never flameout | event NAME before T | max CH op V | min CH op V
    const w = tok.map(x => String(x));
    const ex = { line, src, kind: w[0] };
    if (w[0] === 'at') Object.assign(ex, { t: Number(w[1]), ch: w[2], op: w[3], v: Number(w[4]) });
    else if (w[0] === 'never' || w[0] === 'always') {
      if (w.length === 2) Object.assign(ex, { evt: w[1] });
      else Object.assign(ex, { ch: w[1], op: w[2], v: Number(w[3]) });
    }
    else if (w[0] === 'event') Object.assign(ex, { evt: w[1], before: w[2] === 'before' ? Number(w[3]) : Infinity });
    else if (w[0] === 'max' || w[0] === 'min') Object.assign(ex, { ch: w[1], op: w[2], v: Number(w[3]) });
    else if (w[0] === 'reach') Object.assign(ex, { ch: w[1], op: w[2], v: Number(w[3]), before: Number(w[5]) });
    else throw new Error('cannot read this expectation');
    return ex;
  }

  /* -------------------------------------------------------------- simulation */
  function create(opts) {
    opts = opts || {};
    const sc = typeof opts.scenario === 'string' ? parseScenario(opts.scenario) : (opts.scenario || parseScenario(''));
    const engineId = opts.engine || sc.engine || 'airliner';
    const eng = E.create(engineId, opts.design);
    const fp = opts.fadec ? JSON.parse(JSON.stringify(opts.fadec)) : Fd.defaults(engineId);
    const sim = {
      sc, eng, E, Fd, engineId,
      fadec: null, sensors: Fd.createSensors(opts.seed || 11),
      pilot: { tla: 0, fuel: true, start: false, ign: 'auto', bleed: 0, antiIce: false, starterManual: false, manualFuel: null },
      ramps: {}, evIdx: 0, nextRec: 0, nextFrame: 0,
      rec: {}, recN: 0, events: [], snapshots: [], lastRaw: null,
      flightRamp: {}, inFlight: false, done: false
    };
    for (const [k] of CHANNELS) sim.rec[k] = new Float32Array(4096);
    for (const [k] of FADEC_CH) sim.rec[k] = new Float32Array(4096);
    sim.fadec = Fd.create(E, eng, fp);
    initialise(sim, sc.init, sc.flight);
    return sim;
  }

  /* bring the engine to the requested initial condition by running it (deterministic, fast) */
  function initialise(sim, init, flight) {
    const eng = sim.eng, env = eng.env;
    env.alt = Number(flight.alt) || 0; env.mach = Number(flight.mach) || 0; env.dISA = Number(flight.disa) || 0;
    if (flight.aoa != null) env.aoa = Number(flight.aoa);
    sim.inFlight = env.alt > 50 || env.mach > 0.15;
    E.setRest(eng);
    const F = sim.fadec;
    if (init === 'off') { sim.pilot.fuel = false; sim.pilot.start = false; F.mode = 'off'; }
    else if (init === 'windmill') {
      sim.pilot.fuel = false; F.mode = 'off';
      // let the ram air spin the engine up to its windmill speed
      const s = eng.s, D = eng.D;
      s.N1 = 0.2 * D.N1d / E.consts.RPM; s.N2 = 0.15 * D.N2d / E.consts.RPM;
      runSilently(sim, 25);
    } else {
      // running / idle / mil: start from the design point and settle with the FADEC in control
      const S = eng.G.S, s = eng.s, D = eng.D, R = E.consts.R;
      const set = (v, T, P) => { v.T = T; v.m = P * v.V / (R * T); };
      set(s.v13, S.T13, S.P13); set(s.v25, S.T25, S.P25); set(s.v3, D.T4, S.P3); set(s.v45, S.T45, S.P45);
      set(s.v5, D.arch === 'mixed' ? S.T6 : S.T5, D.arch === 'mixed' ? S.P6 : S.P5);
      s.N1 = D.N1d / E.consts.RPM; s.N2 = D.N2d / E.consts.RPM; s.W2 = D.W; s.W24 = eng.G.Wc; s.W25 = eng.G.Wc; s.lit = true;
      eng.act.Wf = S.Wf; eng.act.vbv = 0; eng.act.vsv = 0; eng.act.A8 = 1;
      s.egtProbe = D.egtStation === 'T45' ? S.T45 : S.T5;
      E.step(eng, 1e-6); E.computeOutputs(eng);
      for (const k in sim.sensors.ch) { sim.sensors.ch[k].A.v = null; sim.sensors.ch[k].B.v = null; }
      sim.pilot.fuel = true; F.mode = 'run'; F.RU = S.Wf * 3600 / (S.P3 / 1000);
      const tla = init === 'idle' ? 0 : (init === 'mil' ? 100 : (flight.tla != null ? Number(flight.tla) : 0));
      // settle at full power, then ease the lever and the flight condition to the target together
      env.alt = 0; env.mach = 0; sim.pilot.tla = 100;
      runSilently(sim, 1);
      const tgt = { alt: Number(flight.alt) || 0, mach: Number(flight.mach) || 0 };
      const steps = 60;
      for (let i = 1; i <= steps; i++) {
        env.alt = tgt.alt * i / steps; env.mach = tgt.mach * i / steps;
        sim.inFlight = env.alt > 50 || env.mach > 0.15;
        sim.pilot.tla = 100 + (tla - 100) * i / steps;
        runSilently(sim, 0.4);
        if (!eng.s.lit) { eng.s.lit = true; eng.s.flame = 1; }
      }
      sim.pilot.tla = tla;
      runSilently(sim, 25);
    }
    // reset clocks and recorder, keep the settled state
    eng.t = 0; sim.recN = 0; sim.nextRec = 0; sim.nextFrame = 0; sim.evIdx = 0; sim.events = [];
    eng.out.events = []; F.msgs = []; F.t = 0; F.lastSurgeT = -99; F.dipUntil = -1; F.surgeCount = 0;
    F.activeSince = 0; F.flameSuspect = 0; F.relightOn = false;
    sim.snapshots = [{ t: 0, snap: snapshotAll(sim) }];
    sim.initDone = true;
  }
  function runSilently(sim, T) {
    const n = Math.round(T / DT);
    for (let i = 0; i < n; i++) stepOnce(sim, true);
  }

  function snapshotAll(sim) {
    return JSON.stringify({ e: E.snapshot(sim.eng), F: fadecState(sim.fadec), pilot: sim.pilot, ramps: sim.ramps, evIdx: sim.evIdx, sensors: sim.sensors.ch, inFlight: sim.inFlight });
  }
  function fadecState(F) {
    const o = {}; for (const k in F) if (k !== 'p' && k !== 'customFn' && k !== 'model' && k !== 'msgs') o[k] = F[k]; return o;
  }

  /* ---- one physics step (+ FADEC frame when due, + recording when due) */
  function stepOnce(sim, silent) {
    const eng = sim.eng, F = sim.fadec, t = eng.t;
    if (!silent) applyEvents(sim, t);
    // ramps (lever and flight condition)
    for (const k in sim.ramps) {
      const r = sim.ramps[k];
      const f = clamp((t - r.t0) / Math.max(r.dur, 1e-6), 0, 1);
      const v = r.from + (r.to - r.from) * f;
      setTarget(sim, k, v);
      if (f >= 1) delete sim.ramps[k];
    }
    if (t >= sim.nextFrame - 1e-9) {
      const out = eng.out;
      const raw = Fd.readSensors(sim.sensors, out, F.p.frame, t);
      sim.lastRaw = raw;
      Fd.frame(F, eng, raw, sim.pilot, t, sim.inFlight);
      sim.nextFrame += F.p.frame;
    }
    Fd.actuators(eng, DT);
    E.step(eng, DT);
    E.computeOutputs(eng);
    if (!silent) {
      // pick up engine and FADEC events
      if (eng.out.events.length) { for (const ev of eng.out.events) sim.events.push(Object.assign({ src: 'engine' }, ev)); eng.out.events.length = 0; }
      if (F.msgs.length) { for (const m of F.msgs) sim.events.push({ t: m.t, type: m.type, text: m.text, src: 'fadec' }); F.msgs.length = 0; }
      if (eng.t >= sim.nextRec - 1e-9) { record(sim); sim.nextRec += REC; }
      if (Math.abs(eng.t - Math.round(eng.t)) < DT / 2 && Math.round(eng.t) % 2 === 0 && eng.t > 0.5) {
        const last = sim.snapshots[sim.snapshots.length - 1];
        if (eng.t - last.t > 1.9) sim.snapshots.push({ t: Math.round(eng.t), snap: snapshotAll(sim) });
      }
      if (sim.sc.end != null && eng.t >= sim.sc.end) sim.done = true;
    } else { eng.out.events.length = 0; F.msgs.length = 0; }
  }

  function record(sim) {
    const i = sim.recN;
    if (i >= sim.rec.t.length) for (const k in sim.rec) { const a = new Float32Array(sim.rec[k].length * 2); a.set(sim.rec[k]); sim.rec[k] = a; }
    const o = sim.eng.out;
    for (const [k, g] of CHANNELS) sim.rec[k][i] = g(o);
    for (const [k, g] of FADEC_CH) sim.rec[k][i] = g(sim.fadec, sim.pilot);
    sim.recN = i + 1;
  }

  function setTarget(sim, key, v) {
    const env = sim.eng.env;
    if (key === 'tla') sim.pilot.tla = v;
    else if (key === 'alt') env.alt = v;
    else if (key === 'mach') env.mach = v;
    else if (key === 'aoa') env.aoa = v;
    else if (key === 'beta') env.beta = v;
    else if (key === 'disa') env.dISA = v;
    else if (key === 'water') env.water = v;
    sim.inFlight = env.alt > 50 || env.mach > 0.15;
  }
  function currentOf(sim, key) {
    const env = sim.eng.env;
    return key === 'tla' ? sim.pilot.tla : key === 'alt' ? env.alt : key === 'mach' ? env.mach : key === 'aoa' ? env.aoa : key === 'beta' ? env.beta : key === 'disa' ? env.dISA : key === 'water' ? env.water : 0;
  }

  function applyEvents(sim, t) {
    const evs = sim.sc.events;
    while (sim.evIdx < evs.length && evs[sim.evIdx].t <= t + 1e-9) {
      const ev = evs[sim.evIdx++];
      try { command(sim, ev.cmd, ev.args, t); }
      catch (err) { sim.events.push({ t, type: 'error', text: 'Line ' + ev.line + ': ' + err.message, src: 'scenario' }); }
    }
  }

  /* commands: shared by the scenario timeline and the live UI */
  function command(sim, cmd, a, t) {
    a = a || { _: [] };
    const eng = sim.eng, P = sim.pilot, F = sim.fadec, h = eng.health, env = eng.env, act = eng.act;
    const say = (type, text) => sim.events.push({ t: t == null ? eng.t : t, type, text, src: 'scenario' });
    const v0 = a._[0];
    const on = (x) => x === 'on' || x === 1 || x === true || x === 'true' || x === 'run';
    switch (cmd) {
      case 'tla': case 'lever': case 'alt': case 'mach': case 'aoa': case 'beta': case 'disa': case 'water': {
        const key = cmd === 'lever' ? 'tla' : cmd;
        let v = Number(v0);
        if (key === 'water') v = v / 100;           // percent of airflow
        const dur = a.over != null ? Number(a.over) : (a._[1] === 'over' ? Number(a._[2]) : 0);
        if (dur > 0) sim.ramps[key] = { from: currentOf(sim, key), to: v, t0: eng.t, dur };
        else { delete sim.ramps[key]; setTarget(sim, key, v); }
        if (key === 'water' && v > 0) say('note', 'Heavy rain / hail: ' + (v * 100).toFixed(1) + '% water by mass in the core air');
        break;
      }
      case 'fuel': P.fuel = on(v0); if (P.fuel) P.start = P.start || false; break;
      case 'start': P.fuel = true; P.start = true; F.abortLatched = false; F.mode = F.mode === 'run' ? 'run' : 'off'; F.fuelOnT = 0; F.lightT = 0; F.egtAtFuel = null; F.hungRef = null;
        if (a.manual != null) F.p.start.auto = !on(a.manual) ? true : false;
        break;
      case 'stop': case 'shutdown': P.fuel = false; P.start = false; break;
      case 'starter': P.starterManual = on(v0); P.start = on(v0) ? P.start : false; break;
      case 'manualfuel': P.manualFuel = v0 === 'off' ? null : Number(v0); break;
      case 'ign': case 'ignition': P.ign = String(v0); break;
      case 'bleed': P.bleed = Number(v0) / (Number(v0) > 1 ? 100 : 1); break;
      case 'antiice': P.antiIce = on(v0); break;
      case 'airstart': P.fuel = true; P.start = true; F.abortLatched = false; P.starterAssist = on(a.starter); F.mode = 'off'; break;
      case 'set': setParam(F, String(v0), a._[1]); Fd.compileCustom(F); break;
      case 'sensor': {
        const name = String(v0).toUpperCase(), chs = String(a._[1] || 'A').toUpperCase(), mode = String(a._[2] || 'ok');
        const val = Number(a._[3] != null ? a._[3] : (a.value != null ? a.value : 0));
        for (const c of chs === 'BOTH' ? ['A', 'B'] : [chs]) {
          const ch = sim.sensors.ch[name] && sim.sensors.ch[name][c];
          if (!ch) throw new Error('unknown sensor ' + name + ' ' + c);
          ch.fault = mode === 'ok' ? null : { mode, value: val, t0: eng.t };
        }
        say('sensor', 'Sensor fault: ' + name + ' channel ' + chs + ' ' + mode + (mode === 'ok' ? '' : ' ' + val));
        break;
      }
      case 'fault': fault(sim, String(v0), a, say); break;
      case 'clear': Object.assign(h, E.freshHealth()); Object.assign(env, { water: 0, iceCond: 0, distortion: 0, T2spike: 0 });
        Object.assign(act, { stuckFMV: false, stuckVBV: null, stuckA8: false, vsvRig: 0, starterFactor: 1, fuelInterrupt: 0 });
        for (const k in sim.sensors.ch) { sim.sensors.ch[k].A.fault = null; sim.sensors.ch[k].B.fault = null; }
        say('note', 'All faults cleared'); break;
      case 'note': say('note', a._.join(' ')); break;
      default: throw new Error('unknown command "' + cmd + '"');
    }
  }

  function fault(sim, type, a, say) {
    const eng = sim.eng, h = eng.health, env = eng.env, act = eng.act;
    const sev = (k, d) => a[k] != null ? Number(a[k]) : d;
    switch (type) {
      case 'bird': {
        const m = sev('mass', 1.8), core = sev('core', 0.25);
        const k = m / (eng.D.id === 'fighter' ? 1.2 : 2.5);
        h.fan.eta -= 0.025 * k; h.fan.flow *= 1 - 0.02 * k; h.unbalLP += 1.5 * k;
        env.birdPulse = Math.min(0.5, 0.18 * k);
        if (core > 0) { h.hpc.eta -= 0.02 * k * core; h.boost.eta -= 0.03 * k * core; h.unbalHP += 0.3 * k * core; env.distortion += 0; }
        say('fault', 'Bird strike: ' + m + ' kg bird into the fan' + (core > 0 ? ', some of it into the core' : ''));
        break;
      }
      case 'fod': h.hpc.eta -= sev('loss', 0.03); h.boost.eta -= sev('loss', 0.03) * 0.5; h.unbalHP += 0.4; env.birdPulse = 0.12; say('fault', 'Foreign object damage in the core compressor'); break;
      case 'bladeoff': {
        if ((a.stage || a._[1]) === 'hpt') { h.unbalHP += 3.5; h.hpt.eta -= 0.10; h.hpt.flow *= 1.06; say('fault', 'HP turbine blade released: the core loses efficiency and shakes'); }
        else { h.unbalLP += 7; h.fan.eta -= 0.14; h.fan.flow *= 0.9; h.rubLP += 1.2; env.birdPulse = 0.35; say('fault', 'Fan blade-off: one fan blade released and contained by the case'); }
        break;
      }
      case 'shaftshear': h.shaftSheared = true; say('fault', 'LP shaft shear: the fan is no longer connected to its turbine'); break;
      case 'fuelinterrupt': act.fuelInterrupt = sev('dur', 2); say('fault', 'Fuel supply interrupted for ' + act.fuelInterrupt + ' s'); break;
      case 'fmvstuck': act.stuckFMV = a._[1] !== 'off'; say('fault', 'Fuel metering valve ' + (act.stuckFMV ? 'stuck' : 'freed')); break;
      case 'vsvmisrig': act.vsvRig = sev('deg', -8); say('fault', 'VSVs mis-rigged by ' + act.vsvRig + '° (negative = too open)'); break;
      case 'vbvstuck': act.stuckVBV = a._[1] === 'open' ? 1 : a._[1] === 'off' ? null : 0; say('fault', 'Bleed valve ' + (act.stuckVBV === null ? 'freed' : 'stuck ' + (act.stuckVBV ? 'open' : 'closed'))); break;
      case 'a8stuck': act.stuckA8 = a._[1] !== 'off'; say('fault', 'Nozzle actuator ' + (act.stuckA8 ? 'stuck' : 'freed')); break;
      case 'starterweak': act.starterFactor = sev('factor', 0.6); say('fault', 'Weak starter (' + Math.round(act.starterFactor * 100) + '% torque), e.g. low APU bleed pressure'); break;
      case 'ice': env.iceCond = sev('rate', 0.04); say('fault', 'Icing conditions: ice is building on the fan and booster'); break;
      case 'iceshed': h.unbalLP = Math.max(0, h.unbalLP - h.ice * 0.25); env.birdPulse = Math.min(0.4, 0.05 + h.ice * 0.04); h.hpc.eta -= Math.min(0.02, h.ice * 0.002); say('fault', 'Ice shed: ' + h.ice.toFixed(1) + ' kg of ice flung off and partly swallowed by the core'); h.ice = 0; break;
      case 'hotgas': env.T2spike = sev('dt', 120); say('fault', 'Hot gas ingestion (e.g. gun gas or a missile plume): inlet temperature jumps ' + env.T2spike + ' K'); break;
      case 'distortion': env.distortion = sev('level', 0.15); say('fault', 'Inlet distortion ' + env.distortion); break;
      case 'unstart': env.forceUnstart = true; say('fault', 'Inlet unstart triggered'); break;
      case 'leak': h.leak3 = sev('frac', 0.05); say('fault', 'Burst bleed duct: ' + (h.leak3 * 100).toFixed(0) + '% of compressor delivery air is escaping'); break;
      case 'deterioration': h.hpc.eta -= sev('hpc', 0.02); h.hpt.eta -= sev('hpt', 0.02); h.fan.eta -= sev('fan', 0.01); say('fault', 'Deteriorated engine: worn seals and blades cost efficiency, so it must run hotter for the same thrust'); break;
      default: throw new Error('unknown fault "' + type + '"');
    }
  }

  /* set a FADEC parameter: 'accel x1.3' scales a table, 'limits.EGT 900' sets a value */
  function setParam(F, path, value) {
    const p = F.p;
    const keys = path.split('.');
    let o = p; for (let i = 0; i < keys.length - 1; i++) { if (o[keys[i]] == null) throw new Error('no FADEC setting ' + path); o = o[keys[i]]; }
    const k = keys[keys.length - 1];
    if (!(k in o)) throw new Error('no FADEC setting ' + path);
    const sv = String(value);
    if (Array.isArray(o[k]) && /^x/.test(sv)) { const f = Number(sv.slice(1)); o[k] = o[k].map(([x, y]) => [x, y * f]); }
    else if (sv === 'on' || sv === 'off' || sv === 'true' || sv === 'false') o[k] = sv === 'on' || sv === 'true';
    else if (isFinite(Number(sv))) o[k] = Number(sv);
    else o[k] = sv;
  }

  /* ---- advance by T seconds of simulated time */
  function advance(sim, T) {
    const n = Math.max(1, Math.round(T / DT));
    for (let i = 0; i < n && !sim.done; i++) stepOnce(sim, false);
  }
  function runToEnd(sim) { while (!sim.done) advance(sim, 1); return sim; }

  /* rewind to time t (restores the last snapshot before t and re-simulates) */
  function seek(sim, t) {
    let s = sim.snapshots[0];
    for (const x of sim.snapshots) if (x.t <= t + 1e-9) s = x;
    const o = JSON.parse(s.snap);
    E.restore(sim.eng, JSON.parse(JSON.stringify(o.e)));
    Object.assign(sim.fadec, o.F); sim.fadec.msgs = [];
    Object.assign(sim.pilot, o.pilot); sim.ramps = o.ramps; sim.evIdx = o.evIdx; sim.sensors.ch = o.sensors; sim.inFlight = o.inFlight;
    sim.snapshots = sim.snapshots.filter(x => x.t <= s.t);
    // truncate recording & events
    let n = 0; while (n < sim.recN && sim.rec.t[n] < s.t - 1e-6) n++;
    sim.recN = n; sim.nextRec = s.t; sim.nextFrame = s.t + 1e-9; sim.events = sim.events.filter(e => e.t < s.t);
    sim.done = false;
    sim.eng.out.events = [];
    E.computeOutputs(sim.eng);
    if (t > s.t) advance(sim, t - s.t);
  }

  /* -------------------------------------------------------------- expectations */
  function series(sim, ch) {
    const a = sim.rec[ch]; if (!a) throw new Error('unknown channel ' + ch);
    return a.subarray(0, sim.recN);
  }
  function cmp(x, op, v) { return op === '>' ? x > v : op === '<' ? x < v : op === '>=' ? x >= v : op === '<=' ? x <= v : op === '=' || op === '==' ? Math.abs(x - v) < 1e-6 : false; }
  const EVENT_ALIASES = { surge: ['surge'], flameout: ['flameout'], lightoff: ['lightoff'], relight: ['relit', 'lightoff'], abort: ['abort-wet', 'abort-hot', 'abort-hung'], unstart: ['unstart'], ablight: ['abLight'], abblowout: ['abBlowout'], protect: ['protect'], idle: ['idle'] };
  function hasEvent(sim, name, before) {
    const set = EVENT_ALIASES[name] || [name];
    return sim.events.find(e => set.includes(e.type) && e.t <= before);
  }
  function checkExpectations(sim) {
    const res = [];
    const T = series(sim, 't');
    for (const ex of sim.sc.expects) {
      let pass = false, detail = '';
      try {
        if (ex.kind === 'at') {
          let i = 0; while (i < T.length - 1 && T[i] < ex.t) i++;
          const x = series(sim, ex.ch)[i]; pass = cmp(x, ex.op, ex.v); detail = ex.ch + ' was ' + fmt(x) + ' at ' + ex.t + ' s';
        } else if ((ex.kind === 'never' || ex.kind === 'always') && ex.evt) {
          const e = hasEvent(sim, ex.evt, Infinity); pass = ex.kind === 'never' ? !e : !!e; detail = e ? ex.evt + ' at ' + e.t.toFixed(1) + ' s' : 'no ' + ex.evt;
        } else if (ex.kind === 'never') {
          const a = series(sim, ex.ch); let bad = -1; for (let i = 0; i < a.length; i++) if (cmp(a[i], ex.op, ex.v)) { bad = i; break; }
          pass = bad < 0; detail = bad < 0 ? 'held' : ex.ch + ' ' + fmt(a[bad]) + ' at ' + T[bad].toFixed(1) + ' s';
        } else if (ex.kind === 'always') {
          const a = series(sim, ex.ch); let bad = -1; for (let i = 0; i < a.length; i++) if (!cmp(a[i], ex.op, ex.v)) { bad = i; break; }
          pass = bad < 0; detail = bad < 0 ? 'held' : ex.ch + ' ' + fmt(a[bad]) + ' at ' + T[bad].toFixed(1) + ' s';
        } else if (ex.kind === 'event') {
          const e = hasEvent(sim, ex.evt, ex.before); pass = !!e; detail = e ? ex.evt + ' at ' + e.t.toFixed(1) + ' s' : 'did not happen' + (isFinite(ex.before) ? ' by ' + ex.before + ' s' : '');
        } else if (ex.kind === 'max' || ex.kind === 'min') {
          const a = series(sim, ex.ch); let m = ex.kind === 'max' ? -Infinity : Infinity;
          for (let i = 0; i < a.length; i++) if (isFinite(a[i])) m = ex.kind === 'max' ? Math.max(m, a[i]) : Math.min(m, a[i]);
          pass = cmp(m, ex.op, ex.v); detail = ex.kind + ' ' + ex.ch + ' = ' + fmt(m);
        } else if (ex.kind === 'reach') {
          const a = series(sim, ex.ch); let hit = -1; for (let i = 0; i < a.length; i++) if (cmp(a[i], ex.op, ex.v)) { hit = i; break; }
          pass = hit >= 0 && T[hit] <= ex.before; detail = hit >= 0 ? 'reached at ' + T[hit].toFixed(2) + ' s' : 'never reached';
        }
      } catch (err) { detail = err.message; }
      res.push({ src: ex.src, line: ex.line, pass, detail });
    }
    return res;
  }
  function fmt(x) { return Math.abs(x) >= 100 ? x.toFixed(0) : Math.abs(x) >= 10 ? x.toFixed(1) : x.toFixed(2); }

  /* run a whole scenario headless; returns the sim plus expectation results */
  function runScenario(text, opts) {
    const sim = create(Object.assign({}, opts || {}, { scenario: text }));
    runToEnd(sim);
    return { sim, results: checkExpectations(sim) };
  }

  return {
    DT, REC, CHANNELS, FADEC_CH, LOOP_NAMES, MODE_NAMES,
    parseScenario, create, advance, runToEnd, seek, command, setParam, checkExpectations, runScenario, series, initialise
  };
});
