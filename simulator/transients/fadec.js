/* ============================================================================
   Jet Engine Academy · Transients & failures lab · sensors + FADEC
   ----------------------------------------------------------------------------
   The FADEC (Full Authority Digital Engine Control) only ever sees SENSED
   values, through dual-channel sensors that can lag, drift, stick or fail.
   Everything here is a plain, editable parameter or table, so a learner can
   retune the whole control system and watch the consequences.

   Control law (the classic min/max select structure used by real FADECs):
     Wf/P3 ("ratio units", RU) = max( decel(N2c),
                                     min( accel(N2c), max(N1 governor, idle governor),
                                          N1 limit, N2 limit, EGT limit, P3 limit ) )
   Every loop is a velocity-form PI controller that starts from the last
   selected command, so switching between loops is bumpless.
   Browser: window.JT.Fadec      Node: require('./fadec.js')
   ============================================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.JT = root.JT || {};
  root.JT.Fadec = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  function interp(tab, x) {
    if (!tab || !tab.length) return 0;
    if (x <= tab[0][0]) return tab[0][1];
    for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) {
      const a = tab[i - 1], b = tab[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    }
    return tab[tab.length - 1][1];
  }

  /* -------------------------------------------------------------- defaults */
  function defaults(presetId) {
    const fighter = presetId === 'fighter';
    return {
      frame: 0.02,                                     // s, FADEC update period (50 Hz)
      lever: fighter
        ? { max: 150, mil: 100, n1: [[0, 38], [20, 62], [50, 82], [80, 95], [100, 100.5]] }
        : { max: 100, mil: 100, n1: [[0, 19], [20, 50], [50, 78], [80, 93], [100, 100]] },
      idleN2: fighter ? 56 : 59,                       // % ground idle, governed on N2
      flightIdleN2: fighter ? 70 : 66,                 // % used in flight (faster spool-up, better relight)
      gov: { kp: 0.035, ki: 0.030 },                   // N1 governor: RU per % error, RU per %·s
      idleGov: { kp: 0.030, ki: 0.040 },
      accel: fighter
        ? [[40, 1.45], [60, 1.75], [75, 2.15], [90, 2.45], [105, 2.6]]
        : [[40, 1.7], [55, 1.8], [65, 1.8], [80, 1.75], [95, 1.65], [105, 1.65]],     // max Wf/P3 vs corrected N2 %
      decel: fighter
        ? [[40, 0.45], [70, 0.55], [105, 0.62]]
        : [[40, 0.48], [70, 0.52], [105, 0.58]],
      minWf: fighter ? 300 : 250,                      // kg/h, minimum flow when running
      limits: {
        N1: fighter ? 104 : 104, N2: fighter ? 104 : 105, EGT: fighter ? 990 : 940, P3: fighter ? 3300 : 3900,  // %, %, degC, kPa
        kN: 0.02, kiN: 0.08, kEGT: 0.003, kiEGT: 0.012, kP3: 0.0004, kiP3: 0.0015
      },
      start: {
        auto: true, ignN2: 16, fuelN2: 22, cutoutN2: 50,
        fuel: fighter ? [[20, 260], [35, 360], [50, 480], [62, 600]] : [[20, 115], [35, 170], [50, 260], [60, 340]],  // kg/h vs N2 %
        ruMax: fighter ? 1.35 : 1.05,                  // start-mode cap on Wf/P3
        egtLimit: fighter ? 780 : 700,                 // start EGT limiter target, degC (abort limit is in the preset)
        lightTimeout: 10, hungTime: 8, hungRate: 0.25, // s, s, %/s
        dryMotor: 15                                   // s of motoring to clear fuel after a wet start
      },
      vsv: [[50, 32], [60, 28], [70, 20], [80, 12], [90, 4], [95, 0], [110, 0]],   // deg closed vs corrected N2 %
      vbv: [[20, 1], [55, 1], [75, 0.6], [85, 0], [110, 0]],                         // open fraction vs corrected N1 %
      vbvDecel: 0.6,                                   // extra opening on fast deceleration
      surge: { detect: true, rate: 4, recover: true, dip: 0.5, holdOff: 2 },      // detect if P3 falls faster than rate x P3 per second
      relight: { auto: true },
      overspeed: { protect: true, N1: 112, N2: 110 },
      shaftShear: { protect: true },
      sensors: { select: 'model', tol: { N1: 3, N2: 3, EGT: 40, P3: 150 } },
      ab: fighter ? { minN2: 90, fuelMax: 3.0, rate: 1.4, a8Mode: 'hold', a8Gain: 1.0, a8Idle: 1.45, a8Mil: 1.0, kA8: 0.8 } : null,
      flatRate: { on: true },                          // corrected N1 schedule (sqrt theta2): hot day = lower N1
      custom: ''                                       // optional learner fuel law (JavaScript)
    };
  }

  /* -------------------------------------------------------------- sensors */
  const SENSOR_DEF = {
    N1: { tau: 0.02, noise: 0.05, unit: '%' },
    N2: { tau: 0.02, noise: 0.05, unit: '%' },
    EGT: { tau: 0.0, noise: 1.0, unit: 'degC' },       // probe lag lives in the engine model
    P3: { tau: 0.01, noise: 2, unit: 'kPa' },
    T2: { tau: 0.5, noise: 0.1, unit: 'degC' },
    P2: { tau: 0.02, noise: 0.05, unit: 'kPa' }
  };
  function makeRng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) / 4294967296); }; }
  function gauss(rng) { return Math.sqrt(-2 * Math.log(rng() + 1e-12)) * Math.cos(2 * Math.PI * rng()); }

  function createSensors(seed) {
    const ch = {};
    for (const k in SENSOR_DEF) ch[k] = { A: { v: null, fault: null, t0: 0 }, B: { v: null, fault: null, t0: 0 } };
    return { ch, rng: makeRng(seed || 7) };
  }
  function truthOf(out) {
    return { N1: out.N1pct, N2: out.N2pct, EGT: out.EGT - 273.15, P3: out.P3 / 1000, T2: out.T2 - 273.15, P2: out.P2 / 1000 };
  }
  function readSensors(S, out, dt, t) {
    const truth = truthOf(out), res = {};
    for (const k in SENSOR_DEF) {
      const d = SENSOR_DEF[k];
      res[k] = {};
      for (const c of ['A', 'B']) {
        const x = S.ch[k][c];
        if (x.v === null) x.v = truth[k];
        const a = d.tau > 0 ? Math.min(1, dt / d.tau) : 1;
        x.v += (truth[k] - x.v) * a;
        let v = x.v + gauss(S.rng) * d.noise;
        const f = x.fault;
        if (f) {
          const age = t - f.t0;
          if (f.mode === 'bias') v += f.value;
          else if (f.mode === 'drift') v += f.value * age;          // value per second
          else if (f.mode === 'stuck') { if (f.held === undefined) f.held = v; v = f.held; }
          else if (f.mode === 'fail') v = NaN;
          else if (f.mode === 'noise') v += gauss(S.rng) * f.value;
          else if (f.mode === 'intermittent') { if (Math.sin(age * 9.1) + Math.sin(age * 3.7) > 1.2) v = NaN; }
          else if (f.mode === 'scale') v *= f.value;
        }
        res[k][c] = v;
      }
    }
    return res;
  }

  /* -------------------------------------------------------------- FADEC */
  function create(engineApi, eng, params) {
    const p = params || defaults(eng.D.id);
    const F = {
      p, mode: 'off', t: 0, lastFrame: -1,
      RU: 0.6, WfCmd: 0, prevErr: {}, active: '', activeSince: 0,
      surgeHold: 0, surgeCount: 0, lastSurgeT: -99, dipUntil: -1,
      startPhase: '', startT: 0, lightT: 0, fuelOnT: 0, motorUntil: 0, hungRef: null,
      relightOn: false, lastN2: null, lastP3: null, n2rate: 0, p3rate: 0, n1rate: 0, lastN1: null,
      sel: {}, disagree: {}, a8: 1, a8int: 0, abFuel: 0, abOn: false,
      msgs: [], customFn: null, customErr: '', pilot: null, model: null
    };
    F.model = buildOnboardModel(engineApi, eng);
    compileCustom(F);
    return F;
  }

  function compileCustom(F) {
    F.customFn = null; F.customErr = '';
    const src = (F.p.custom || '').trim();
    if (!src) return;
    try {
      // the learner's law receives (s, p, mem, util) and may return a Wf/P3 command (RU) or null
      F.customFn = new Function('s', 'p', 'mem', 'util', '"use strict";\n' + src);
      F.customMem = {};
    } catch (err) { F.customErr = String(err.message || err); }
  }

  /* onboard model: a steady relationship N2 -> N1, EGT, P3 for analytical redundancy */
  function buildOnboardModel(engineApi, eng) {
    // generic shapes scaled from the preset's design numbers (good to a few % near the working line)
    const fighter = eng.D.id === 'fighter';
    return {
      N1ofN2: fighter ? [[45, 30], [56, 40], [63, 45], [76, 59], [86, 73], [96, 92], [100, 100]]
                      : [[47, 22], [59, 23], [64, 28], [74, 42], [80, 51], [89, 70], [96, 91], [100, 100]],
      EGTofN2: fighter ? [[50, 460], [63, 478], [76, 577], [86, 704], [96, 850], [100, 915]]
                       : [[47, 380], [59, 383], [69, 413], [80, 529], [89, 664], [96, 810], [100, 883]],
      P3ofN2: fighter ? [[50, 300], [63, 500], [76, 900], [86, 1500], [96, 2700], [100, 3270]]
                      : [[47, 280], [59, 330], [69, 560], [80, 970], [89, 1530], [96, 2640], [100, 3140]]
    };
  }

  function selectSensor(F, name, A, B, estimate) {
    const tol = F.p.sensors.tol[name] || 5;
    const okA = isFinite(A), okB = isFinite(B);
    let v, flag = '';
    if (okA && okB) {
      if (Math.abs(A - B) <= tol) v = (A + B) / 2;
      else {
        flag = 'disagree';
        const pol = F.p.sensors.select;
        if (pol === 'A') v = A; else if (pol === 'B') v = B;
        else if (pol === 'avg') v = (A + B) / 2;
        else if (pol === 'high') v = Math.max(A, B);
        else if (pol === 'low') v = Math.min(A, B);
        else v = (estimate != null && isFinite(estimate)) ? (Math.abs(A - estimate) < Math.abs(B - estimate) ? A : B) : (A + B) / 2;
      }
    } else if (okA) { v = A; flag = 'B failed'; }
    else if (okB) { v = B; flag = 'A failed'; }
    else { v = estimate != null ? estimate : 0; flag = 'both failed: using model'; }
    return { v, flag };
  }

  /* one FADEC frame. pilot = { tla, fuel, start, ign: 'auto'|'on'|'off', bleed, antiIce }  */
  function frame(F, eng, raw, pilot, t, inFlight) {
    const p = F.p, act = eng.act, dt = p.frame;
    F.t = t;
    const est = { N1: interp(F.model.N1ofN2, raw.N2.A), EGT: interp(F.model.EGTofN2, raw.N2.A), P3: interp(F.model.P3ofN2, raw.N2.A) };
    const sN2 = selectSensor(F, 'N2', raw.N2.A, raw.N2.B, null);
    if (isFinite(sN2.v)) { est.N1 = interp(F.model.N1ofN2, sN2.v); est.EGT = interp(F.model.EGTofN2, sN2.v); est.P3 = interp(F.model.P3ofN2, sN2.v); }
    const sN1 = selectSensor(F, 'N1', raw.N1.A, raw.N1.B, est.N1);
    const sEGT = selectSensor(F, 'EGT', raw.EGT.A, raw.EGT.B, est.EGT);
    const sP3 = selectSensor(F, 'P3', raw.P3.A, raw.P3.B, est.P3);
    const sT2 = selectSensor(F, 'T2', raw.T2.A, raw.T2.B, 15);
    const s = { N1: sN1.v, N2: sN2.v, EGT: sEGT.v, P3: Math.max(sP3.v, 20), T2: sT2.v, t };
    F.sel = s;
    F.flags = { N1: sN1.flag, N2: sN2.flag, EGT: sEGT.flag, P3: sP3.flag, T2: sT2.flag };
    const theta = (s.T2 + 273.15) / 288.15, sq = Math.sqrt(Math.max(theta, 0.5));
    const N2c = s.N2 / sq, N1c = s.N1 / sq;
    // rates
    if (F.lastN2 !== null) { F.n2rate = 0.7 * F.n2rate + 0.3 * (s.N2 - F.lastN2) / dt; F.p3rate = 0.5 * F.p3rate + 0.5 * (s.P3 - F.lastP3) / dt; F.n1rate = 0.7 * F.n1rate + 0.3 * (s.N1 - F.lastN1) / dt; }
    F.lastN2 = s.N2; F.lastP3 = s.P3; F.lastN1 = s.N1;
    const msg = (type, text) => F.msgs.push({ t, type, text });

    // --- master switch
    if (!pilot.fuel) {
      if (F.mode !== 'off' && F.mode !== 'motor') { msg('shutdown', 'Fuel lever to CUTOFF: fuel shut off'); }
      if (F.mode !== 'motor') F.mode = pilot.start ? 'motor' : 'off';
      if (F.mode === 'motor' && !pilot.start) F.mode = 'off';
    }
    // independent protections (work in every mode)
    if (p.overspeed.protect && (s.N1 > p.overspeed.N1 || s.N2 > p.overspeed.N2) && F.mode !== 'off' && F.mode !== 'protect') {
      F.mode = 'protect'; msg('protect', 'Overspeed protection: fuel shut off at ' + (s.N1 > p.overspeed.N1 ? 'N1 ' + s.N1.toFixed(0) : 'N2 ' + s.N2.toFixed(0)) + '%');
    }
    if (p.shaftShear.protect && F.mode === 'run' && !F.flags.N1 && F.n1rate < -30 && F.n2rate > -4 && F.p3rate > -0.4 * s.P3 && t - F.lastSurgeT > 2 && s.N2 > 50 && !F.shearTripped) {
      F.shearTripped = true; F.mode = 'protect'; msg('protect', 'Shaft-shear protection: N1 is collapsing while fuel is on, so fuel was cut within milliseconds to stop the turbine running away');
    }

    let WfCmd = 0, starter = false, ign = false;
    let vsv = interp(p.vsv, N2c), vbv = eng.D.boost ? interp(p.vbv, N1c) : 0;
    const idleN2 = inFlight ? p.flightIdleN2 : p.idleN2;

    if (F.mode === 'off') {
      if (pilot.fuel && pilot.start && !F.abortLatched) {
        if (s.N2 > 10 && inFlight && !pilot.starterAssist) { F.mode = 'start'; F.startPhase = 'windmill'; F.startT = t; msg('start', 'Windmill airstart: ram air is already turning the core, so no starter is needed'); }
        else { F.mode = 'start'; F.startPhase = 'crank'; F.startT = t; msg('start', 'Start: the air starter spins the core'); }
      } else if (pilot.fuel && s.N2 > idleN2 - 3) { F.mode = 'run'; }      // already running (e.g. initialised hot)
      else if (pilot.fuel && inFlight && s.N2 > 8 && p.relight.auto && !pilot.noAutoRelight) {
        F.mode = 'start'; F.startPhase = 'windmill'; F.startT = t; msg('start', 'Automatic relight: igniters on, fuel scheduled for a windmill restart');
      }
    }
    if (F.mode === 'motor') { starter = true; WfCmd = 0; }

    if (F.mode === 'start') {
      const st = p.start;
      starter = F.startPhase !== 'windmill' && s.N2 < st.cutoutN2;
      if (!F.startPhase) F.startPhase = 'crank';
      ign = s.N2 >= st.ignN2 || F.startPhase === 'windmill';
      if (s.N2 >= st.fuelN2 || F.startPhase === 'windmill') {
        if (!F.fuelOnT) { F.fuelOnT = t; msg('fuel', 'Fuel on at ' + s.N2.toFixed(0) + '% N2: igniters firing'); }
        let wf = interp(st.fuel, s.N2);
        if (F.startPhase === 'windmill') wf = Math.max(wf, s.P3 * interp(p.decel, N2c) * 1.4);
        // start EGT limiter: trim fuel as EGT approaches the start limit
        if (s.EGT > st.egtLimit - 60) wf *= clamp(1 - (s.EGT - (st.egtLimit - 60)) / 120, 0.55, 1);
        wf = Math.min(wf, Math.min(st.ruMax + Math.max(0, s.N2 - 25) * 0.02, interp(p.accel, N2c)) * s.P3);
        WfCmd = wf;
        if (st.auto) {
          const lit = s.EGT > (F.egtAtFuel != null ? F.egtAtFuel + 80 : 9e9);
          if (F.egtAtFuel == null) F.egtAtFuel = s.EGT;
          if (!F.lightT && lit) { F.lightT = t; msg('lightoff', 'Light-off: EGT is rising, the flame has caught'); }
          if (!F.lightT && t - F.fuelOnT > st.lightTimeout) { abort(F, 'wet', 'No light-off within ' + st.lightTimeout + ' s: wet start. Fuel off, motoring to blow out unburnt fuel', t); }
          else if (s.EGT > eng.D.limits.EGTstart) abort(F, 'hot', 'Hot start: EGT passed the ' + eng.D.limits.EGTstart + ' °C start limit. Fuel cut to save the turbine', t);
          else if (F.lightT && s.N2 < idleN2 - 3) {
            if (!F.hungRef || t - F.hungRef.t > st.hungTime) {
              if (F.hungRef && (s.N2 - F.hungRef.n) / (t - F.hungRef.t) < st.hungRate) abort(F, 'hung', 'Hung start: N2 stopped climbing below idle. Start aborted', t);
              F.hungRef = { t, n: s.N2 };
            }
          }
        }
      }
      if (F.mode === 'start' && s.N2 >= idleN2 - 1.5 && (F.lightT || !p.start.auto)) { F.mode = 'run'; F.RU = WfCmd / Math.max(s.P3, 1); msg('idle', 'Stable idle reached: the governor takes over'); }
    }

    if (F.mode === 'abort') {
      starter = F.abortType === 'wet' && t < F.motorUntil; WfCmd = 0;
      if (t >= F.motorUntil) { F.mode = 'off'; F.fuelOnT = 0; F.lightT = 0; F.egtAtFuel = null; F.hungRef = null; }
    }

    if (F.mode === 'run') {
      // demand
      const lev = clamp(pilot.tla, 0, p.lever.max);
      const levDry = Math.min(lev, p.lever.mil);
      let N1dem = interp(p.lever.n1, levDry);
      if (p.flatRate.on) N1dem *= sq;
      // flameout detection: N2 falling fast with fuel on and not commanded down
      if (F.n2rate < -1.5 && (F.ruTrend || 0) > -0.05 && F.active !== 'decel' && !(F.active === 'gov' && N1dem < s.N1 - 5) && s.EGT < (F.lastEGT || s.EGT) - 0.5 && t - F.lastSurgeT > 1) {
        F.flameSuspect = (F.flameSuspect || 0) + dt;
        if (F.flameSuspect > 0.5 && !F.relightOn) {
          F.relightOn = true; msg('flameout', 'Flameout detected (N2 and EGT falling with fuel on). ' + (p.relight.auto ? 'Auto-relight: igniters on' : 'Auto-relight is off'));
        }
      } else F.flameSuspect = 0;
      if (F.relightOn) {
        F.egtMin = Math.min(F.egtMin == null ? s.EGT : F.egtMin, s.EGT);
        if (F.n2rate > 0.5 && s.EGT > F.egtMin + 40) { F.relightOn = false; F.egtMin = null; msg('relit', 'Relit: EGT is climbing and N2 is recovering'); }
      }
      if (s.N2 < idleN2 - 15 && F.relightOn && inFlight) { F.mode = 'start'; F.startPhase = 'windmill'; F.fuelOnT = t; F.lightT = 0; F.egtAtFuel = s.EGT; }
      else if (s.N2 < 20 && !inFlight) { F.mode = 'off'; msg('rundown', 'Engine has run down'); }
      F.lastEGT = s.EGT;
      ign = pilot.ign === 'on' || (F.relightOn && p.relight.auto);

      // loops (velocity form)
      const RU0 = F.RU;
      const pe = F.prevErr;
      function pi(name, err, kp, ki) { const e0 = pe[name] === undefined ? err : pe[name]; pe[name] = err; return RU0 + kp * (err - e0) + ki * err * dt; }
      const L = {};
      L.gov = pi('gov', N1dem - s.N1, p.gov.kp, p.gov.ki);
      L.idle = pi('idle', idleN2 - s.N2, p.idleGov.kp, p.idleGov.ki);
      // limit loops only take part once their variable is near its limit (outside the band they cannot bind)
      const lim = (name, err, kp, ki, band) => { const v = pi(name, err, kp, ki); return err > band ? Infinity : v; };
      L.N1lim = lim('N1lim', p.limits.N1 - s.N1, p.limits.kN, p.limits.kiN, 4);
      L.N2lim = lim('N2lim', p.limits.N2 - s.N2, p.limits.kN, p.limits.kiN, 4);
      L.EGTlim = lim('EGTlim', p.limits.EGT - s.EGT, p.limits.kEGT, p.limits.kiEGT, 90);
      L.P3lim = lim('P3lim', p.limits.P3 - s.P3, p.limits.kP3, p.limits.kiP3, 300);
      // surge accommodation: every detected surge trims the accel schedule 15%, which then heals at 2%/s after 5 s of calm
      if (F.accTrim == null) F.accTrim = 1;
      if (t - F.lastSurgeT > 5) F.accTrim = Math.min(1, F.accTrim + 0.02 * dt);
      const accel = interp(p.accel, N2c) * F.accTrim, decel = interp(p.decel, N2c);
      let ru, who;
      if (L.gov >= L.idle) { ru = L.gov; who = 'gov'; } else { ru = L.idle; who = 'idle'; }
      const mins = [['accel', accel], ['N1lim', L.N1lim], ['N2lim', L.N2lim], ['EGTlim', L.EGTlim], ['P3lim', L.P3lim]];
      for (const [k, v] of mins) if (v < ru) { ru = v; who = k; }
      if (decel > ru) { ru = decel; who = 'decel'; }
      F.lv = { gov: L.gov, idle: L.idle, accel, decel, N1lim: L.N1lim, N2lim: L.N2lim, EGTlim: L.EGTlim, P3lim: L.P3lim, N1dem, N2c };
      // learner's custom law
      if (F.customFn) {
        try {
          const r = F.customFn({ ...s, N1c, N2c, N1dem, tla: lev, RU: RU0, accel, decel, dt }, p, F.customMem, { interp, clamp });
          if (typeof r === 'number' && isFinite(r)) { ru = r; who = 'custom'; }
        } catch (err) { F.customErr = String(err.message || err); F.customFn = null; msg('custom', 'Your fuel law threw an error and was switched off: ' + F.customErr); }
      }
      // surge detection and recovery
      if (p.surge.detect && F.p3rate < -p.surge.rate * s.P3 && s.N2 > 40 && t - F.lastSurgeT > 0.3) {
        F.lastSurgeT = t; F.surgeCount++;
        msg('surge', 'Surge detected: P3 collapsed ' + (-F.p3rate / s.P3 * 100).toFixed(0) + '%/s. ' + (p.surge.recover ? 'Recovery: fuel cut to the decel floor, bleeds opened, accel schedule trimmed 15% for the next try' : 'Recovery logic is OFF'));
        if (p.surge.recover) { F.dipUntil = t + p.surge.dip; F.accTrim = Math.max(0.55, (F.accTrim || 1) * 0.85); }
      }
      if (t < F.dipUntil) { ru = decel; who = 'surgeRec'; vbv = 1; vsv += 4; }
      F.RU = ru;
      if (who !== F.active) { F.active = who; F.activeSince = t; }
      WfCmd = Math.max(ru * s.P3, p.minWf);
      F.RU = WfCmd / s.P3;          // anti-windup: the integrators all restart from what was really sent
      // decel bleed
      if (eng.D.boost && N1dem < s.N1 - 8) vbv = Math.max(vbv, p.vbvDecel);
      // afterburner + nozzle (fighter)
      if (p.ab && eng.D.ab) {
        const abReq = lev > p.lever.mil + 1 && s.N2 > p.ab.minN2;
        const abFrac = abReq ? clamp((lev - p.lever.mil) / (p.lever.max - p.lever.mil), 0.05, 1) : 0;
        F.abOn = abReq;
        const a8dry = lerp(p.ab.a8Idle, p.ab.a8Mil, clamp(levDry / p.lever.mil, 0, 1) ** 0.6);
        // nozzle: open with AB fuel to hold the fan's operating point (feed-forward from AB fuel)
        // choked nozzle: W = A P / sqrt(T). To keep P (and so the fan's operating point) unchanged
        // while reheat raises T, the throat must open as sqrt(T7/T6). Pre-open a little as the
        // igniter fires so the light-off pressure pulse does not stall the fan.
        let a8 = a8dry;
        if (p.ab.a8Mode !== 'fixed') {
          const ratio = 1 + 0.78 * act.WfAB / p.ab.fuelMax;
          a8 = a8dry * (1 + p.ab.a8Gain * (Math.sqrt(ratio) - 1 + (abReq ? 0.04 : 0)));
        }
        F.a8 = a8;
        act.A8Cmd = a8;
        // reheat fuel is staged in: it ramps at p.ab.rate kg/s per second, starting from a lean pilot zone
        const tgtAB = abFrac * p.ab.fuelMax;
        F.abCmd = F.abCmd || 0;
        F.abCmd = tgtAB > F.abCmd ? Math.min(tgtAB, Math.max(F.abCmd, 0.12) + p.ab.rate * dt) : tgtAB;
        act.WfABCmd = F.abCmd;
        act.abIgn = abReq;
      }
    } else {
      act.WfABCmd = 0; act.abIgn = false;
      if (eng.D.ab) act.A8Cmd = p.ab ? p.ab.a8Idle : 1.4;
    }

    if (F.mode === 'protect') { WfCmd = 0; if (!pilot.fuel) F.mode = 'off'; }
    if (pilot.ign === 'on' && pilot.fuel) ign = true;
    if (pilot.ign === 'off') ign = false;
    if (pilot.starterManual) starter = true;
    if (pilot.manualFuel != null && pilot.fuel) WfCmd = pilot.manualFuel;      // manual start / test-cell fuel
    if (!pilot.fuel) WfCmd = 0;
    F.ruTrend = 0.85 * (F.ruTrend || 0) + 0.15 * (F.RU - (F.RUprev == null ? F.RU : F.RUprev)) / dt; F.RUprev = F.RU;
    F.WfCmd = WfCmd;
    act.WfCmd = WfCmd / 3600;
    act.shutoff = F.mode === 'protect' || !pilot.fuel;
    act.starter = starter;
    act.ign = ign;
    act.vsvCmd = vsv;
    act.vbvCmd = vbv;
    act.custBleed = pilot.bleed || 0;
    act.antiIce = !!pilot.antiIce;
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function abort(F, type, text, t) {
    F.mode = 'abort'; F.abortType = type; F.abortLatched = true; F.motorUntil = t + (type === 'wet' ? F.p.start.dryMotor : 0);
    F.msgs.push({ t, type: 'abort-' + type, text });
    F.fuelOnT = 0; F.lightT = 0; F.egtAtFuel = null; F.hungRef = null;
  }

  /* actuators: first-order lags with rate limits (run every engine step) */
  function actuators(eng, dt) {
    const a = eng.act;
    if (!a.stuckFMV) {
      const tau = 0.06, rate = 1.2;  // s, kg/s per s
      let d = (a.WfCmd - a.Wf) * Math.min(1, dt / tau);
      d = clamp(d, -rate * dt * 2, rate * dt);
      a.Wf = Math.max(0, a.Wf + d);
    }
    a.vsv += (a.vsvCmd - a.vsv) * Math.min(1, dt / 0.3);
    if (a.stuckVBV == null) a.vbv += (a.vbvCmd - a.vbv) * Math.min(1, dt / 0.6); else a.vbv = a.stuckVBV;
    if (!a.stuckA8) a.A8 += (a.A8Cmd - a.A8) * Math.min(1, dt / 0.25);
    a.WfAB += (a.WfABCmd - a.WfAB) * Math.min(1, dt / 0.15);
    if (!a.abIgn && a.WfABCmd === 0) a.WfAB = Math.max(0, a.WfAB - dt * 8);
  }

  return { defaults, createSensors, readSensors, create, frame, actuators, interp, compileCustom, SENSOR_DEF };
});
