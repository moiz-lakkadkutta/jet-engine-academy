/* ================================================================
   2 SIM: the shared world, the engine model (spec 5) and one
   simulation per bench. No DOM, no three.js.
   ================================================================ */
const world = {
  t: 0, lever: 0, n1: .20, n2: .60, wf: .11, p3: 4, egt: 420, thrust: 4.8, mode: 'IDLE', bang: 0, fx: {},
  fuel: { fmv: .087, mdotPump: 1.2, mdotEngine: .11, mdotBypass: 1.04, pBoost: 2.5, pLP: 5.4, pHP: 22, pNozzle: 4.3, tFuel: 30, servo: .05, ice: 0 },
  start: { sav: 0, ign: 0, fuelOn: 0, lit: 1, bow: 0, spark: 0, air: 0, light: 1, rub: 0 },
  vg: { vsv: 30, vbv: .55, stall: 0 },
  bleed: { frac: 0, stage: 9, shaftKW: 75, antiIce: 0, packs: 0 },
  ice: { thick: 0, skinT: -7, on: 0, cloud: 0, shed: 0 },
  vib: { u: 0, phase: 0, orbit: 0, chips: 0, trim: 0 },
  fadec: { inControl: 'A', faults: {}, health: { A: 100, B: 100 }, dead: { A: 0, B: 0 }, link: 1, wires: {} },
  est: { hHat: 0, bHat: 0, residual: 0, h: 0 },
  loop: { n: 0, active: 0 },
  sel: null, tests: 0, codeLit: 0
};

/* ---------- 5.1 steady running line ---------- */
const sOf = n2 => (n2 - .60) / .40;
const pos0 = s => Math.max(0, s);
const wfSS = n2 => { const s = sOf(n2); return .11 + .25 * s + .84 * s * s; };
const p3SS = n2 => n2 >= .6 ? 4 + 26 * Math.pow(pos0(sOf(n2)), 1.6) : Math.max(1, 1 + 3 * (n2 - .15) / .45);
const ruSS = n2 => wfSS(n2) / p3SS(n2);
const n1SS = n2 => n2 >= .6 ? .20 + .80 * Math.pow(pos0(sOf(n2)), 1.3) : .2 * n2 / .6;
const egtSS = n2 => 420 + 480 * sOf(n2);
const thrustOf = n1 => 120 * (.04 + .96 * Math.pow(clamp((n1 - .2) / .8, 0, 2), 1.6));
const ruSurge = (n2, det) => ruSS(n2) * (1.50 - .12 * Math.exp(-Math.pow((n2 - .78) / .08, 2))) * (det || 1);
const ruFO = n2 => .45 * ruSS(n2);
const n2Target = lever => .60 + .40 * Math.pow(clamp(lever, 0, 1), .8);
const KA = .6;
const ACC_N = [.60, .70, .80, .90, 1.00];

/* ---------- 5.2 spool dynamics, limits and events ---------- */
function makeEngine(o) {
  const E = {
    p: Object.assign({ acc: [1.38, 1.38, 1.38, 1.38, 1.38], dec: .60, limiter: true, det: 1, egtLoop: false, egtLim: 950, n2Start: .60 }, o || {}),
    reset(n2s) {
      const n2 = n2s == null ? E.p.n2Start : n2s;
      Object.assign(E, { t: 0, n2, n1: n1SS(n2), wf: wfSS(n2), egt: egtSS(n2), sf: 1, surging: false, lit: true, foT: 0, lever: n2 > .6 ? Math.pow((n2 - .6) / .4, 1.25) : 0,
        driver: 'N1 governor', mode: 'IDLE', surges: 0, events: [], allow: {}, t95: null, slamT: null, flameout: false, maxEgt: 0, bangT: -9, egtTrim: 0 });
      E.p3 = p3SS(n2) * E.sf;
      return E;
    },
    accMult(n2) { return interp(n2, ACC_N, E.p.acc); },
    step(dt) {
      const p = E.p, n2 = E.n2, s = sOf(n2);
      const tgt = n2Target(E.lever);
      E.p3 = p3SS(n2) * E.sf;
      const gov = wfSS(tgt) + 6 * (tgt - n2);
      const acc = E.accMult(n2) * ruSS(n2) * E.p3;
      const dec = p.dec * ruSS(n2) * E.p3;
      const n2max = wfSS(1.05) + 6 * (1.05 - n2);
      const p3max = wfSS(1.02) + 6 * (1.02 - n2);
      if (p.egtLoop && E.egt > p.egtLim) E.egtTrim += .004 * (E.egt - p.egtLim) * dt / .02; else E.egtTrim = Math.max(0, E.egtTrim - .02 * dt);
      const egtL = p.egtLoop ? Math.max(.03, E.wf - E.egtTrim * .05 + (E.egt < p.egtLim ? .5 : 0)) : 9;
      const minF = .03;
      E.allow = { 'N1 governor': gov, 'Acceleration schedule': acc, 'Max core speed': n2max, 'Max pressure': p3max, 'Max temperature': p.egtLoop ? egtL : null, 'Deceleration schedule': dec, 'Minimum flow': minF };
      let cmd, drv;
      if (p.limiter) {
        const ceil = [['N1 governor', gov], ['Acceleration schedule', acc], ['Max core speed', n2max], ['Max pressure', p3max]];
        if (p.egtLoop) ceil.push(['Max temperature', egtL]);
        let lo = ceil[0]; ceil.forEach(c => { if (c[1] < lo[1]) lo = c; });
        cmd = lo[1]; drv = lo[0];
        if (dec > cmd) { cmd = dec; drv = 'Deceleration schedule'; }
        if (minF > cmd) { cmd = minF; drv = 'Minimum flow'; }
      } else { cmd = clamp(gov, .03, 1.6); drv = 'N1 governor'; }
      if (!E.lit) cmd = 0;
      E.driver = drv;
      E.wf += (cmd - E.wf) * Math.min(1, dt / .05);
      /* surge */
      const ru = E.wf / Math.max(.5, E.p3), ruS = ruSurge(n2, p.det);
      if (!E.surging && E.lit && E.sf > .9 && ru > ruS) { E.surging = true; E.sf = .45; E.surges++; E.bangT = E.t; E.events.push({ t: E.t, type: 'surge' }); }
      if (E.surging && E.wf / p3SS(n2) < .85 * ruS) E.surging = false;
      if (!E.surging) E.sf += (1 - E.sf) * Math.min(1, dt / .25);
      /* flame-out */
      if (E.lit && E.wf / p3SS(n2) < ruFO(n2)) { E.foT += dt; if (E.foT > .1) { E.lit = false; E.flameout = true; E.events.push({ t: E.t, type: 'flameout' }); } } else E.foT = 0;
      const sl = E.surging ? .3 : 1, sd = E.surging ? .15 : 0;
      let dn2 = E.lit ? KA * (E.wf - wfSS(n2)) * sl - sd : -.12;
      E.n2 = Math.max(.05, n2 + dn2 * dt);
      const tau1 = 1.4 - .8 * clamp(s, 0, 1);
      E.n1 += (n1SS(E.n2) - E.n1) * dt / tau1;
      let gas = E.lit ? egtSS(n2) + 250 * (E.wf / (p3SS(n2) * ruSS(n2)) - 1) + (E.surging ? 150 : 0) + (E.egtOff || 0) : 200;
      E.egt += (gas - E.egt) * dt / (E.lit ? 1.5 : 3);
      E.maxEgt = Math.max(E.maxEgt, E.egt);
      E.t += dt;
      if (E.slamT != null && E.t95 == null && E.n1 >= .95) E.t95 = E.t - E.slamT;
      E.mode = !E.lit ? 'FLAME-OUT' : E.surging ? 'SURGE' : drv === 'Acceleration schedule' ? 'ACCEL LIMIT' : drv === 'Deceleration schedule' || drv === 'Minimum flow' ? 'DECEL LIMIT' : (E.lever > .9 && Math.abs(n2 - tgt) < .01 ? 'N1 HOLD' : E.lever < .05 && Math.abs(n2 - tgt) < .01 ? 'IDLE' : drv === 'N1 governor' ? 'N1 GOVERNOR' : drv.toUpperCase());
      E.thrust = thrustOf(E.n1) * (E.surging ? .55 : 1);
    },
    slam(to) { E.lever = to == null ? 1 : to; E.slamT = E.t; E.t95 = null; },
    run(sc) { /* {acc, det, limiter, from, chop, T} -> summary */
      sc = sc || {};
      Object.assign(E.p, { acc: Array.isArray(sc.acc) ? sc.acc : new Array(5).fill(sc.acc || 1.38), det: sc.det || 1, limiter: sc.limiter !== false, dec: sc.dec || .6 });
      if (sc.chop) { E.reset(1.0); E.lever = 1; for (let i = 0; i < 200; i++) E.step(.005); E.lever = 0; let minN2 = 9; for (let i = 0; i < 4000; i++) { E.step(.005); minN2 = Math.min(minN2, E.n2); } return { flameout: E.flameout, n2: E.n2, minN2 }; }
      E.reset(sc.from || .6); E.slam(1); let maxN2 = 0;
      for (let i = 0; i < (sc.T || 20) / .005; i++) { E.step(.005); maxN2 = Math.max(maxN2, E.n2); }
      return { t95: E.t95, surged: E.surges > 0, surges: E.surges, n2: E.n2, maxN2, maxEgt: E.maxEgt };
    }
  };
  return E.reset();
}
const ENG = makeEngine();          /* the engine on the stage (intro, overview, stops) */

/* ---------- Bench 2: fuel metering ---------- */
const fuelSim = {
  p: { fmv: .087, n2: .60, reg: true, etaV: 1, tTank: 15, iceBlock: false },
  reset() { Object.assign(fuelSim.p, { fmv: .087, n2: .60, reg: true, etaV: 1, tTank: 15, iceBlock: false }); return fuelSim.calc(); },
  calc(o) {
    const p = Object.assign({}, fuelSim.p, o || {});
    const servo = .05, A = p.fmv * 100e-6;
    const pump = 2.0 * p.n2 * p.etaV;
    let dp = 3.5e5, mE, short = false;
    if (p.reg) {
      mE = .7 * A * Math.sqrt(2 * 800 * dp);
      if (mE > pump - servo) { mE = Math.max(0, pump - servo); dp = A > 0 ? Math.pow(mE / (.7 * A), 2) / (2 * 800) : 0; short = true; }
    } else mE = Math.max(0, pump - servo) * A / (A + 60e-6);
    let blocked = false;
    if (p.iceBlock && mE > .45) { mE = .45; blocked = true; }
    const byp = Math.max(0, pump - servo - mE);
    const s = sOf(p.n2);
    const p3 = p.n2 >= .6 ? p3SS(p.n2) : 1 + 3 * Math.max(0, p.n2 - .15) / .45;
    const pBoost = 2.5, pLP = 2.5 + 8 * p.n2 * p.n2, pNozzle = p3 + 30 * Math.pow(mE / 1.2, 2), pHP = Math.max(pNozzle + dp / 1e5 + 2, 22);
    const Qoil = 8 + 72 * clamp(s, 0, 1), Qspill = byp * (pHP - pLP) * 1e5 / 800 / 1000;
    const tFuel = p.tTank + (Qoil + Qspill) / (Math.max(mE, .02) * 2.0);
    return { pump, servo, mE, byp, dp, short, blocked, pBoost, pLP, pHP, pNozzle, p3, Qoil, Qspill, tFuel, A };
  },
  run(sc) { return fuelSim.calc(sc); }
};

/* ---------- Bench 3: start ---------- */
const START_N = [.10, .15, .25, .35, .40, .50, .56, .60, .70], START_T = [-36, -30, -14, -2, 4, 14, 18, 20, 22];
const SCEN3 = {
  normal: { name: 'Normal day', p: 1, shift: 0, add: 0 },
  weak: { name: 'Weak air supply', p: .7, shift: 0, add: 0 },
  hot: { name: 'Hot and high airport', p: 1, shift: -6, add: 60 },
  quick: { name: 'Quick turnaround', p: 1, shift: 0, add: 0, bow: 1 },
  tired: { name: 'Tired engine', p: 1, shift: 0, add: 0, tired: 1 },
  igniter: { name: 'Dead igniter', p: 1, shift: 0, add: 0, deadA: 1 }
};
function makeStart() {
  const S = {
    reset(scen, auto) {
      const sc = SCEN3[scen || 'normal'];
      Object.assign(S, { scen: scen || 'normal', sc, auto: !!auto, t: 0, n: 0, egt: 20, phi: 1, lit: false, starter: false, ign: false, fuel: false, igSel: 'A', fuelT: 0, ignFuelT: 0,
        pooled: 0, spike: 0, bow: sc.bow ? 1 : 0, cut: false, peak: 20, idleT: null, lightT: null, fuelOnN: null, result: null, rub: false, aborted: null, hist: [], noAccT: 0, lastN: 0, autoStage: 0, swapped: false, msg: '', fuelOnT: null });
      return S;
    },
    cutout() { return S.sc.tired ? .50 : .56; },
    torque(n) {
      const sc = S.sc;
      const Tst = (S.starter && !S.cut) ? 63.6 * sc.p * Math.max(0, 1 - n / .60) : 0;
      let Te;
      if (!S.lit) Te = n > 1e-4 ? -(8 + 330 * n * n) : 0;
      else {
        Te = interp(n, START_N, START_T) + sc.shift + (S.phi - 1) * 8 * n;
        if (sc.tired && n > .33) Te = Math.min(Te, -5 + (S.phi - 1) * 8 * n);
        if (n >= .60) Te = Math.min(Te, 0);
        if (n < .10) Te = Math.min(Te, -(8 + 330 * n * n));
      }
      return { Tst, Te };
    },
    step(dt) {
      if (S.auto) S.autoLogic(dt);
      const { Tst, Te } = S.torque(S.n);
      const dn = (Tst + Te) / 1500;
      S.n = Math.max(0, S.n + dn * dt);
      if (S.starter && !S.cut && S.n >= S.cutout()) { S.cut = true; S.starter = false; if (S.auto) S.ign = false; }
      /* bow */
      if (S.bow > 0 && !S.lit && S.n > .05 && S.n < .30) S.bow -= S.bow / 20 * dt;
      /* fuel and light-off */
      const igOK = !(S.sc.deadA && S.igSel === 'A');
      if (S.fuel) { S.fuelT += dt; if (S.fuelOnN == null) S.fuelOnN = S.n; }
      if (S.fuel && S.bow > .35 && !S.rub) { S.rub = true; S.result = 'rub'; S.fuel = false; S.msg = 'RUB: blade tips touching the casing'; }
      if (S.fuel && S.ign && S.n >= .10 && !S.lit && igOK) S.ignFuelT += dt; else if (!S.lit) S.ignFuelT = 0;
      if (S.fuel && !S.lit && !(S.ign && igOK && S.n >= .10 && S.ignFuelT > 0)) S.pooled += dt;
      if (S.fuel && !S.lit && S.ign && igOK && S.n >= .10) S.pooled += dt * (S.ignFuelT < 2 ? 0 : 0);
      if (!S.lit && S.ignFuelT >= 2.0) {
        S.lit = true; S.lightT = S.t;
        if (S.pooled > 6) S.spike = 250;
      }
      if (S.lit && !S.fuel) { S.lit = false; }
      if (!S.fuel) S.fuelT = 0;
      const add = S.sc.add;
      const Tg = S.lit ? 330 + add + 330 * Math.pow(S.phi, 1.5) * Math.pow(.25 / Math.max(S.n, .10), 1.5) : 20;
      S.egt += (Tg - S.egt) * dt / (S.lit ? 1.2 : 6);
      if (S.spike > 0) S.spike = Math.max(0, S.spike - S.spike * dt / 3 - dt);
      const egtShown = S.egt + S.spike;
      S.peak = Math.max(S.peak, egtShown);
      S.egtShown = egtShown;
      if (S.lit && S.idleT == null && S.n >= .595) { S.idleT = S.t; if (!S.result) S.result = S.peak < 725 ? 'clean' : 'hot'; }
      S.vibr = S.bow * Math.pow(Math.min(S.n, .3) / .3, 2);
      S.acc = (S.n - S.lastN) / Math.max(dt, 1e-6); S.lastN = S.n;
      S.t += dt;
    },
    autoLogic(dt) {
      if (S.result && S.result !== 'clean') return;
      if (S.aborted) return;
      if (S.autoStage === 0) { S.starter = true; S.autoStage = 1; }
      if (S.autoStage === 1 && S.bow < .35) { S.autoStage = 2; }
      if (S.autoStage >= 2 && !S.ign && !S.cut && S.n >= .16) S.ign = true;
      if (S.autoStage >= 2 && !S.fuel && !S.lit && S.ign) {
        const mms = S.maxMotoring();
        const fuelAt = Math.min(.25, mms >= .20 ? mms - .004 : .25);
        if (S.n >= fuelAt) S.fuel = true;
      }
      if (S.fuel && !S.lit && S.fuelT > 10 && S.sc.deadA && !S.swapped) { S.igSel = 'B'; S.swapped = true; S.msg = 'No light on igniter A. Switching to B.'; }
      if (S.fuel && !S.lit && S.fuelT > 15) { S.fuel = false; S.ign = false; S.aborted = 'no light'; S.result = 'wet'; }
      if (S.egt + S.spike > 725 && !S.noAbort) { S.fuel = false; S.aborted = 'hot'; S.result = 'hot'; S.ign = false; }
      if (S.sc.tired && S.lit && S.n > .33) { const accPct = S.acc * 100; if (accPct < .4) S.phi = Math.min(1.6, S.phi + .04 * dt); }
      if (S.lit && S.n < .45) { if (S.acc * 100 < .05) S.noAccT += dt; else S.noAccT = 0; if (S.noAccT > 20 && !S.noAbort) { S.fuel = false; S.aborted = 'hung'; S.result = 'hung'; } }
    },
    maxMotoring() { /* where starter meets drag */
      const p = S.sc.p; const a = 330, b = 63.6 * p / .6, c = 8 - 63.6 * p; return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
    },
    run(sc) { /* {scen, fuelAt, T, auto, noAbort, motorOnly} */
      sc = sc || {}; S.reset(sc.scen, sc.auto); S.noAbort = !!sc.noAbort;
      if (!sc.auto) { S.starter = true; S.ign = false; }
      const T = sc.T || 120; let egtAt110 = null, maxN = 0, nAt110 = null;
      for (let i = 0; i < T / .01; i++) {
        if (!sc.auto && !sc.motorOnly) { if (S.n >= .16 && !S.ign && !S.cut) S.ign = true; if (S.n >= (sc.fuelAt || .25) && !S.fuel && !S.lit && !S.result) { S.ign = true; S.fuel = true; } if (S.cut) S.ign = false; }
        S.step(.01); maxN = Math.max(maxN, S.n);
        if (sc.scen === 'quick' && sc.auto && S.fuel && S.fuelOnT == null) S.fuelOnT = S.t;
        if (Math.abs(S.t - 110) < .006) { egtAt110 = S.egt; nAt110 = S.n; }
      }
      return { n: S.n, peak: S.peak, lightT: S.lightT, idleT: S.idleT, result: S.result, maxN, egtAt110, nAt110, fuelOnT: S.fuelOnT, aborted: S.aborted };
    }
  };
  return S.reset();
}
const startSim = makeStart();

/* ---------- Bench 4: the idle loop ---------- */
const OP4 = { idle: 2.5, cruise: .8, takeoff: .35 };
function makeLoop() {
  const L = {
    p: { Kp: 5, Ki: 2, Kd: 0, tau: 2.5, Ts: .02, aw: false, umin: -20, umax: 55 },
    reset(o) {
      if (o) Object.assign(L.p, o);
      Object.assign(L, { t: 0, n: 0, ua: 0, m: 0, I: 0, ePrev: 0, u: 0, v: 0, r: 0, d: 0, buf: new Float64Array(64), bi: 0, nextC: 0, manual: null });
      L.dn = Math.round(.06 / .002);
      return L;
    },
    step(dt) { /* advance dt with 2 ms internal integration */
      const p = L.p, h = .002;
      let k = Math.max(1, Math.round(dt / h));
      while (k--) {
        if (L.t >= L.nextC - 1e-9) {
          const e = L.r - L.m;
          if (L.manual != null) { L.u = L.manual; L.v = L.u; }
          else {
            const vv = p.Kp * e + L.I + p.Kd * (e - L.ePrev) / p.Ts;
            const u = clamp(vv, p.umin, p.umax);
            const sat = vv !== u, pushes = (u >= p.umax && e > 0) || (u <= p.umin && e < 0);
            if (!(p.aw && sat && pushes)) L.I += p.Ki * e * p.Ts;
            L.u = u; L.v = vv;
          }
          L.ePrev = e; L.nextC += p.Ts;
        }
        L.ua += (L.u - L.ua) * h / .08;
        L.buf[L.bi] = L.ua; const ud = L.buf[(L.bi + 64 - L.dn) % 64]; L.bi = (L.bi + 1) % 64;
        L.n += (-L.n + ud + L.d) * h / p.tau;
        L.m += (L.n - L.m) * h / .05;
        L.t += h;
      }
    },
    /* step response: returns {overshoot, settle, leftover, verdict, trace} */
    stepResp(o) {
      o = o || {};
      L.reset(o.p); const r = o.r || 10; L.r = r; const T = o.T || 8, dt = .01, tr = [];
      let peak = -1e9; const last = [];
      for (let i = 0; i < T / dt; i++) { L.step(dt); tr.push([L.t, L.n, L.u]); peak = Math.max(peak, L.n); if (!isFinite(L.n) || Math.abs(L.n) > 1e4) break; }
      return L.analyse(tr, r);
    },
    analyse(tr, r) {
      const T = tr[tr.length - 1][0];
      let peak = -1e9; tr.forEach(q => peak = Math.max(peak, q[1]));
      const fin = tr.slice(-Math.round(1 / .01)).reduce((a, q) => a + q[1], 0) / Math.round(1 / .01);
      const leftover = (r - fin) / r;
      let settle = null; const band = .02 * Math.abs(r);
      for (let i = tr.length - 1; i >= 0; i--) if (Math.abs(tr[i][1] - fin) > band) { settle = tr[i][0]; break; }
      if (settle === null) settle = 0;
      const over = Math.max(0, (peak - r) / Math.abs(r)) * 100;
      /* growth check over last 2 s vs previous 2 s */
      const pp = (a, b) => { let mx = -1e9, mn = 1e9; tr.forEach(q => { if (q[0] >= a && q[0] < b) { mx = Math.max(mx, q[1]); mn = Math.min(mn, q[1]); } }); return mx - mn; };
      const ppL = pp(T - 2, T + 1), ppP = pp(T - 4, T - 2);
      const unstable = tr.some(q => Math.abs(q[1]) > 5 * Math.abs(r)) || (ppL > ppP * 1.05 && ppL > .1 * Math.abs(r)) || (ppL > ppP * .8 && ppL > 1.0 * Math.abs(r));
      const sustained = !unstable && ppL > .1 * Math.abs(r) && ppL > ppP * .85;
      const verdict = unstable ? 'Unstable' : sustained ? 'Ringing' : over > 25 ? 'Ringing' : (settle > 3 || leftover > .05) ? 'Sluggish' : 'Good';
      return { overshoot: over, settle: settle >= T - 1.5 ? null : settle, leftover, verdict, trace: tr, unstable, sustained, ppL, ppP };
    },
    /* Kp where oscillation just sustains (P only) */
    ultimate(tau) {
      let lo = .5, hi = 80;
      const osc = K => { const a = L.stepResp({ p: { Kp: K, Ki: 0, Kd: 0, tau, aw: false, Ts: .02 }, r: 1, T: 30 }); const tr = a.trace; const pp = (x, y) => { let mx = -1e9, mn = 1e9; tr.forEach(q => { if (q[0] >= x && q[0] < y) { mx = Math.max(mx, q[1]); mn = Math.min(mn, q[1]); } }); return mx - mn; }; return pp(25, 30) > pp(15, 20) * .999 && pp(25, 30) > 1e-3; };
      for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (osc(m)) hi = m; else lo = m; }
      return (lo + hi) / 2;
    }
  };
  return L.reset();
}
const loopSim = makeLoop();

/* ---------- Bench 1: four senses ---------- */
const TC_T = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200];
const TC_E = [0, 4.096, 8.138, 12.209, 16.397, 20.644, 24.905, 29.129, 33.275, 37.326, 41.276, 45.119, 48.838];
const tcE = T => T >= 0 ? interp(T, TC_T, TC_E) : T * .0394;
const tcInv = V => V >= 0 ? interp(V, TC_E, TC_T) : V / .0394;
const sensesSim = {
  tc(Th, Tc, corr) { const V = tcE(Th) - tcE(Tc); const shown = corr ? tcInv(V + tcE(Tc)) : tcInv(V); return { V, shown, err: shown - Th }; },
  ring(o) { /* {thetaH, Ah, cold, thetaC, broken:[8]} */
    const Tm = 900, Ah = o.Ah == null ? 120 : o.Ah, Ac = o.cold ? 150 : 0;
    const wrap = d => { d = ((d + 180) % 360 + 360) % 360 - 180; return d; };
    const T = th => Tm + 25 * Math.cos((th - 40) * DEGR) + Ah * Math.exp(-Math.pow(wrap(th - o.thetaH) / 15, 2)) - Ac * Math.exp(-Math.pow(wrap(th - (o.thetaC || 0)) / 12, 2));
    let sum = 0, peak = -1e9, peakAt = 0; for (let i = 0; i < 360; i++) { const v = T(i); sum += v; if (v > peak) { peak = v; peakAt = i; } }
    const probes = []; for (let k = 0; k < 8; k++) probes.push(T(k * 45));
    const alive = probes.filter((v, k) => !(o.broken && o.broken[k]));
    return { T, probes, avg: alive.length ? alive.reduce((a, b) => a + b, 0) / alive.length : NaN, avgAll: probes.reduce((a, b) => a + b, 0) / 8, trueMean: sum / 360, peak, peakAt };
  },
  speed(rpm, odd) { const f = rpm * 30 / 60, Vpk = .004 * rpm; return { f, Vpk, seen: Vpk >= 1.0, rpm, n1: rpm / 5175 }; },
  press(P, hot, frozen) { const V = 10 * 3 * P / 35 + (hot ? .012 * 30 : 0); return { mV: V }; }
};

/* ---------- Bench 5: the virtual rig ---------- */
const PROBES5 = [['Bare bead', .6], ['1.5 mm sheath', 2.5], ['6 mm sheath', 14]];
function makeRig(seed) {
  const r = rng(seed || ((Date.now() & 0xffff) + 7));
  const R = {
    a: .97 + .06 * r(), b: -2 + 4 * r(),
    reset() { Object.assign(R, { t: 0, T: 22, env: 22, medium: 'air', gun: false, probe: 1, h: 0, lead: false, tauA: 2.5, log: [], last: 22, deriv: [] }); return R; },
    tau() { return PROBES5[R.probe][1] / (R.medium === 'air' ? 1 : 5); },
    boil() { return 100 - R.h / 300; },
    step(dt) {
      R.env = R.medium === 'ice' ? 0 : R.medium === 'boil' ? R.boil() : R.gun ? 320 : 22;
      R.T += (R.env - R.T) * (1 - Math.exp(-dt / R.tau()));
      R.t += dt;
    },
    read() { const raw = R.a * R.T + R.b + .15 * r.gauss(); return Math.round(raw * 4) / 4; },
    sample() { const v = R.read(); R.log.push([R.t, v, R.T]); if (R.log.length > 700) R.log.shift();
      let est = v; if (R.lead) { const old = R.log.find(q => q[0] >= R.t - .3 - 1e-6); if (old && R.t - old[0] > .05) { const avg = R.log.filter(q => q[0] >= R.t - .15).reduce((a, q) => a + q[1], 0) / Math.max(1, R.log.filter(q => q[0] >= R.t - .15).length); est = avg + R.tauA * (v - old[1]) / (R.t - old[0]); } }
      R.log[R.log.length - 1].push(est); return v; }
  };
  return R.reset();
}
const rigSim = makeRig(4242);

/* ---------- Bench 7: variable geometry ---------- */
const vgSim = {
  betaIdeal: n => 38 * clamp((.95 - n) / .30, 0, 1),
  vbvIdeal: n => clamp((.82 - n) / .14, 0, 1),
  reset(o) { Object.assign(vgSim, { n2: .60, dT: 0, beta: 38 * clamp(.35 / .3, 0, 1), vbv: 1, mode: 'sched', hand: 30, jam: null, doorsShut: false, ramp: null, t: 0, accel: false, decel: false, stalled: false, inBand: 0, runT: 0, minSM: 99, sched: [[.65, vgSim.betaIdeal(.65)], [.80, vgSim.betaIdeal(.80)], [.95, 0]], vbvSched: [[.68, 1], [.82, 0]] }, o || {}); vgSim.calc(); return vgSim; },
  schedBeta(n) { const s = vgSim.sched; if (n <= s[0][0]) return clamp(s[0][1] + (s[0][0] - n) * (38 - s[0][1]) / Math.max(.01, s[0][0] - .5), 0, 40); return clamp(interp(n, s.map(q => q[0]), s.map(q => q[1])), 0, 40); },
  schedVbv(n) { const s = vgSim.vbvSched; return clamp(interp(n, s.map(q => q[0]), s.map(q => q[1])), 0, 1); },
  T25() { return 376 * (288 + vgSim.dT) / 288; },
  n2c() { return vgSim.n2 * Math.sqrt(376 / vgSim.T25()); },
  step(dt) {
    const V = vgSim; const prevN = V.n2;
    if (V.ramp) { const k = clamp((V.t - V.ramp.t0) / V.ramp.T, 0, 1); V.n2 = lerp(V.ramp.a, V.ramp.b, k); if (k >= 1) V.ramp = null; if (V.stalled && V.ramp && V.ramp.b > V.ramp.a) V.n2 = Math.min(V.n2, V.stallN); }
    V.accel = V.n2 > prevN + 1e-6; V.decel = V.n2 < prevN - 1e-6;
    const nc = V.n2c();
    const cmd = V.mode === 'hand' ? V.hand : V.schedBeta(nc);
    if (V.jam === 'open') V.beta = 0; else if (V.jam === 'closed') V.beta = 38;
    else V.beta += clamp(8 * (cmd - V.beta), -30, 30) * dt;
    const vcmd = V.doorsShut ? 0 : V.schedVbv(nc);
    V.vbv += clamp(4 * (vcmd - V.vbv), -2, 2) * dt;
    V.t += dt; V.calc();
    if (V.ramp || V.runT > 0) { V.runT += dt; if (Math.abs(V.i) <= 7) V.inBand += dt; V.minSM = Math.min(V.minSM, V.SM, V.SMb); }
  },
  calc() {
    const V = vgSim, nc = V.n2c();
    V.i = .6 * (V.betaIdeal(nc) - V.beta);
    V.SM = 18 - 1.6 * Math.max(0, V.i) + .5 * Math.max(0, -V.i) - (V.accel ? 6 : 0);
    V.SMb = 15 - 25 * Math.max(0, V.vbvIdeal(nc) - V.vbv) - (V.decel ? 6 : 0);
    if ((V.SM < 0 || V.SMb < 0) && !V.stalled) { V.stalled = true; V.stallN = V.n2; V.stallWhere = V.SM < 0 ? 'front' : 'booster'; }
    if (V.stalled && V.SM > 4 && V.SMb > 4 && !V.ramp) V.stalled = false;
    V.flow = 1 - .012 * (V.beta - V.betaIdeal(nc));
    V.effLoss = .06 * V.i * V.i;
    V.choked = V.beta > V.betaIdeal(nc) + 12 && nc > .9;
    V.maxThrust = V.choked ? 70 : 100; V.egtAdd = V.choked ? 60 : 0;
  },
  accelerate(a, b, T) { vgSim.ramp = { a: a == null ? .6 : a, b: b == null ? 1 : b, T: T || 7, t0: vgSim.t }; vgSim.n2 = vgSim.ramp.a; vgSim.runT = 0; vgSim.inBand = 0; vgSim.minSM = 99; vgSim.stalled = false; vgSim.beta = vgSim.jam ? vgSim.beta : vgSim.schedBeta(vgSim.n2c()); vgSim.vbv = vgSim.doorsShut ? 0 : vgSim.schedVbv(vgSim.n2c()); },
  run(sc) { vgSim.reset(); Object.assign(vgSim, sc || {}); if (sc && sc.jam === 'open') vgSim.beta = 0; vgSim.accelerate(sc && sc.a, sc && sc.b, sc && sc.T); for (let i = 0; i < 800; i++) vgSim.step(.01); return { stalled: vgSim.stalled, stallN: vgSim.stallN, minSM: vgSim.minSM, maxThrust: vgSim.maxThrust, where: vgSim.stallWhere }; }
};
vgSim.reset();

/* ---------- Bench 8: FADEC voter ---------- */
const SIG8 = [
  { k: 'N1', name: 'Fan speed N1', unit: '%', lo: 0, hi: 120, rate: 1.5, tol: 1, tolPct: 0, dec: 1 },
  { k: 'N2', name: 'Core speed N2', unit: '%', lo: 0, hi: 120, rate: 1, tol: .5, dec: 1 },
  { k: 'T12', name: 'Inlet temperature T12', unit: '°C', lo: -60, hi: 70, rate: 2, tol: 3, dec: 1 },
  { k: 'PS3', name: 'Compressor pressure PS3', unit: 'bar', lo: .2, hi: 45, rate: 2, tolPct: 3, dec: 1 },
  { k: 'EGT', name: 'Exhaust temperature EGT', unit: '°C', lo: 0, hi: 1200, rate: 15, tol: 25, dec: 0 },
  { k: 'TLA', name: 'Lever angle', unit: '°', lo: 0, hi: 90, rate: 5, tol: 1, dec: 1 },
  { k: 'FMV', name: 'Metering valve position', unit: '%', lo: 0, hi: 100, rate: 4, tol: 2, dec: 1 }
];
const FAULTS8 = [
  ['t12hi', 'Inlet temperature A fails high'], ['n1wire', 'Fan speed A wire breaks'], ['ps3frz', 'Pressure line A freezes'], ['egtdrift', 'EGT A drifts'],
  ['chafe', 'Wire chafe on harness A'], ['apower', 'Channel A loses power'], ['link', 'Cut the link'], ['ps3both', 'Both pressure lines freeze (ice)'], ['swboth', 'Same software fault in both']
];
function makeFadec(seed) {
  const r = rng(seed || 99);
  const F = {
    reset() {
      Object.assign(F, { t: 0, frame: 0, lever: .877, pw: .877, faults: {}, model: true, inControl: 'A', st: {}, used: {}, status: {}, thrust: [], thr: 0, thr0: 0, dispatch: 'NO FAULTS', lost: false, swT: 0, chafeT: 0, chafeOff: {}, drift: 0, frozen: {}, lastFMV: 61.3, surge: false, leverHist: [], msgs: [], trim: 0, pwEff: null, surges: 0, health: { A: 100, B: 100 }, sel: {} });
      SIG8.forEach(s => { F.st[s.k] = { A: { bad: 0, good: 0, latched: false, strikes: 0, why: '', prev: null }, B: { bad: 0, good: 0, latched: false, strikes: 0, why: '', prev: null } }; F.status[s.k] = 'OK'; });
      F.truthCalc(); F.thr0 = F.thrustNow(); F.thr = F.thr0;
      return F;
    },
    truthCalc() {
      const n2 = n2Target(F.pwEff == null ? F.pw : F.pwEff);
      const t = F.truth = { N1: 100 * n1SS(n2), N2: 100 * n2, T12: 8, PS3: p3SS(n2), EGT: egtSS(n2), TLA: F.lever * 77.5, FMV: 100 * wfSS(n2) / 1.656 };
      return t;
    },
    modelOf(k, sel) {
      if (!F.model) return null;
      const n2 = (sel.N2 != null ? sel.N2 : F.truth.N2) / 100;
      if (k === 'N1') return 100 * n1SS(n2);
      if (k === 'N2') { const n1 = (sel.N1 != null ? sel.N1 : F.truth.N1) / 100; const s = Math.pow(clamp((n1 - .2) / .8, 0, 2), 1 / 1.3); return 100 * (.6 + .4 * s); }
      if (k === 'T12') return 8.2;
      if (k === 'PS3') return p3SS(n2);
      if (k === 'EGT') return egtSS(n2);
      if (k === 'FMV') return F.lastFMV;
      return null;
    },
    raw(k, ch) {
      const t = F.truth[k], f = F.faults;
      if (f.apower && ch === 'A') return null;
      if (f.swboth && F.t - f.swboth < .8) return null;
      if (f.chafe && ch === 'A' && F.chafeOff[k] && F.chafeOff[k] > F.t) return null;
      if (k === 'T12' && ch === 'A' && f.t12hi) return 120;
      if (k === 'N1' && ch === 'A' && f.n1wire) return 0;
      if (k === 'PS3' && ((ch === 'A' && f.ps3frz) || f.ps3both)) { const key = 'PS3' + ch; if (F.frozen[key] == null) F.frozen[key] = t; return F.frozen[key]; }
      if (k === 'EGT' && ch === 'A' && f.egtdrift) return t + F.drift;
      const noise = k === 'TLA' ? 0 : Math.abs(t) * .001 * r.gauss();
      return t + noise;
    },
    step() { /* one 20 ms frame */
      const dt = .02; F.t += dt; F.frame++;
      F.pw += (F.lever - F.pw) * dt / 1.0;
      if (F.faults.egtdrift) F.drift = Math.min(60, F.drift + 2 * dt);
      if (F.faults.chafe && F.t > F.chafeT) { const ks = ['N1', 'N2', 'PS3', 'EGT', 'T12', 'FMV']; for (let i = 0; i < 3; i++) { const k = ks[Math.floor(r() * ks.length)]; F.chafeOff[k] = F.t + .1 + .3 * r(); } F.chafeT = F.t + .6 + 1.4 * r(); }
      F.truthCalc();
      const sel = {}; const swDown = F.faults.swboth && F.t - F.faults.swboth < .8;
      SIG8.forEach(s => {
        const k = s.k, st = F.st[k];
        const val = {}, ok = {};
        ['A', 'B'].forEach(ch => {
          const v = F.raw(k, ch), c = st[ch];
          let why = '';
          if (v == null) why = 'no signal';
          else if (v < s.lo || v > s.hi) why = 'range';
          else if (c.prev != null && Math.abs(v - c.prev) > s.rate) why = 'rate';
          if (why) { c.bad++; c.good = 0; if (c.bad >= 5 && !c.latched) { c.latched = true; c.why = why; c.strikes++; } }
          else { c.good++; if (c.good >= 3) c.bad = 0; if (c.latched && c.good >= 50 && c.strikes < 3 && (c.why !== 'disagrees' || (st.dis || 0) === 0)) { c.latched = false; c.why = ''; } }
          if (v != null) c.prev = v;
          val[ch] = v; ok[ch] = v != null && !c.latched && !why;
          c.v = v;
        });
        const tol = s.tolPct ? s.tolPct / 100 * Math.abs(F.truth[k]) : s.tol;
        const own = F.inControl;
        let use = null, status = 'OK';
        const model = F.modelOf(k, sel);
        const linkOK = !F.faults.link;
        const okA = ok.A && (linkOK || own === 'A'), okB = ok.B && (linkOK || own === 'B');
        if (okA && okB) {
          if (Math.abs(val.A - val.B) <= tol) {
            use = val[own];
            if (model != null && Math.abs(use - model) > Math.max(3 * tol, .12 * Math.abs(model)) && k !== 'TLA' && k !== 'FMV') { use = model; status = 'SYNTHESISED'; }
          }
          else if ((st.dis = (st.dis || 0) + 1) < 5) use = val[own];
          else if (model != null) { const bad = Math.abs(val.A - model) > Math.abs(val.B - model) ? 'A' : 'B'; use = val[bad === 'A' ? 'B' : 'A']; if (!st[bad].latched) st[bad].strikes++; st[bad].latched = true; st[bad].why = 'disagrees'; st[bad].good = 0; status = 'USING ' + (bad === 'A' ? 'B' : 'A'); }
          else { const hiSafe = k !== 'TLA'; use = hiSafe ? Math.max(val.A, val.B) : Math.min(val.A, val.B); status = 'DISAGREE: safe side'; }
          if (Math.abs(val.A - val.B) <= tol) st.dis = 0;
        } else if (okA || okB) { use = okA ? val.A : val.B; status = !linkOK && ok.A && ok.B ? 'OWN ONLY' : 'USING ' + (okA ? 'A' : 'B'); if (!linkOK && model != null && Math.abs(use - model) > Math.max(3 * tol, .12 * Math.abs(model))) { use = model; status = 'SYNTHESISED'; } }
        else if (model != null) { use = model; status = 'SYNTHESISED'; }
        else { st.holdT = (st.holdT || 0) + dt; use = F.used[k] != null ? F.used[k] : F.truth[k]; status = st.holdT < 2 ? 'HOLD LAST' : 'SAFE STATE'; }
        if (okA || okB || model != null) st.holdT = 0;
        if (swDown) { use = F.used[k]; status = 'BOTH CHANNELS DOWN'; }
        sel[k] = use; F.used[k] = use; F.status[k] = status;
      });
      /* health and channel in control */
      ['A', 'B'].forEach(ch => {
        let h = 100; SIG8.forEach(s => { if (F.st[s.k][ch].latched) h -= 12; });
        if (F.faults.apower && ch === 'A') h -= 100;
        F.health = F.health || {}; F.health[ch] = Math.max(0, h);
      });
      const other = F.inControl === 'A' ? 'B' : 'A';
      if (F.health[other] > F.health[F.inControl] + 15 || F.health[F.inControl] <= 0) { F.inControl = other; F.swT = F.t; }
      /* control: target from selected lever; EGT limit loop trims power */
      const tla = sel.TLA != null ? sel.TLA : F.lever * 77.5;
      let pwCmd = clamp(tla / 77.5, 0, 1);
      const egtLim = 905;
      if (sel.EGT != null && sel.EGT > egtLim) F.trim = Math.min(.3, (F.trim || 0) + .02 * dt * (sel.EGT - egtLim) / 10); else F.trim = Math.max(0, (F.trim || 0) - .01 * dt);
      F.pwEff = clamp(F.pw - (F.trim || 0), 0, 1);
      if (!swDown) F.lastFMV = F.truth.FMV;
      /* surge if pressure is stale and the lever went up quickly */
      F.leverHist.push(F.lever); if (F.leverHist.length > 50) F.leverHist.shift();
      const stale = sel.PS3 != null && sel.PS3 - F.truth.PS3 > 3;
      if (stale && !F.surge && F.lever - Math.min(...F.leverHist) > .08 && F.lever > F.pw + .02) { F.surge = true; F.surgeT = F.t; F.surges = (F.surges || 0) + 1; }
      if (F.surge && F.t - F.surgeT > 3) F.surge = false;
      const leverMoving = Math.abs(F.lever - F.leverHist[Math.max(0, F.leverHist.length - 10)]) > .005;
      F.lost = swDown && leverMoving;
      let thr = F.thrustNow();
      if (swDown) thr = F.thr * (1 + .004 * Math.sin(F.t * 40));
      if (F.surge) thr *= .55;
      if (F.t - F.swT < .1 && F.swT > 0) thr *= .997;
      F.thr = thr; F.thrust.push(thr); if (F.thrust.length > 1000) F.thrust.shift();
      F.sel = sel;
      F.dispatch = F.lost ? 'THRUST CONTROL LOST' : F.health.A <= 0 && F.health.B <= 0 ? 'DO NOT DISPATCH' : (F.faults.apower || F.faults.link || Math.min(F.health.A, F.health.B) < 70) ? 'FLY ON: fix within the short limit' : (Object.keys(F.faults).some(k => F.faults[k]) || SIG8.some(s => F.st[s.k].A.latched || F.st[s.k].B.latched)) ? 'FLY ON: fix within the long limit' : 'NO FAULTS';
    },
    thrustNow() { const n2 = n2Target(F.pwEff == null ? F.pw : F.pwEff); return thrustOf(n1SS(n2)); },
    inject(k, on) { if (on === undefined) on = !F.faults[k]; if (on) F.faults[k] = k === 'swboth' ? F.t || .001 : true; else { delete F.faults[k]; if (k === 'ps3frz') delete F.frozen.PS3A; if (k === 'ps3both') { delete F.frozen.PS3A; delete F.frozen.PS3B; } if (k === 'egtdrift') F.drift = 0; } },
    run(sc) { /* {faults:[], model, leverTo, T} */
      F.reset(); F.model = sc.model !== false; for (let i = 0; i < 25; i++) F.step();
      (sc.faults || []).forEach(k => F.inject(k, true));
      const th0 = F.thr0; let maxDev = 0, lost = false, statuses = {};
      for (let i = 0; i < (sc.T || 8) / .02; i++) { if (sc.leverTo != null && i === 100) F.lever = sc.leverTo; if (sc.leverBack != null && i === sc.backAt) F.lever = sc.leverBack; F.step(); if (sc.leverTo == null) maxDev = Math.max(maxDev, Math.abs(F.thr - th0) / th0); if (F.lost) lost = true; }
      SIG8.forEach(s => statuses[s.k] = F.status[s.k]);
      return { maxDev, lost, statuses, inControl: F.inControl, health: Object.assign({}, F.health), dispatch: F.dispatch, used: Object.assign({}, F.used), truth: Object.assign({}, F.truth), surge: F.surge, surges: F.surges || 0 };
    }
  };
  return F.reset();
}
const fadecSim = makeFadec(7);
const reliab = (lam, t, beta, c) => { const L = lam * 1e-6; return { indep: Math.pow(L * t, 2) / t * 1e6, common: beta * L * 1e6, undetected: (1 - c) * L * 1e6 }; };

/* ---------- Bench 9: bleed and power ---------- */
const PH9 = {
  to: { name: 'Hot-day take-off', fuel: 1.20, egt: 938, lim: 950, sm: 18, b: [1.2, 9, .8], s5: .55, sh: [.3, 2, -.3] },
  cr: { name: 'Cruise', fuel: .35, egt: 780, lim: 925, sm: 22, b: [1.5, 10, .8], s5: .55, sh: [1.0, 6, -.8] },
  id: { name: 'Idle descent', fuel: .09, egt: 480, lim: 925, sm: 14, b: [2.5, 12, 1.0], s5: null, sh: [6, 15, -3.0] }
};
const bleedSim = {
  calc(o) { /* {ph, bleed %, stage 5|9, kW, raise} */
    const P = PH9[o.ph]; const st = (o.ph === 'id' || o.stage === 9) ? 1 : P.s5;
    const b = o.bleed, k = o.kW / 100;
    let fuelPct = b * P.b[0] * st + k * P.sh[0], egt = P.egt + b * P.b[1] * st + k * P.sh[1], sm = P.sm + b * P.b[2] + k * P.sh[2];
    if (o.ph === 'id' && o.raise) { fuelPct += 25; sm += 6; }
    const over = egt - P.lim; const thrAvail = over > 0 ? 100 - over / 1.2 : 100;
    return { fuel: P.fuel * (1 + fuelPct / 100), fuelPct, egt, dEgt: egt - P.egt, sm, thrAvail, over, lim: P.lim, base: P };
  }
};

/* ---------- Bench 10: icing ---------- */
const AI_SUP = { climb: [.25, 450], idle: [.10, 250], raised: [.18, 330] };
const iceSim = {
  calc(o) { /* {T, lwc g/m3, ai, power} */
    const V = 130, A = .25, Ec = .6;
    const lwcEff = (o.lwc / 1000) * (o.T > -30 ? 1 : o.T > -40 ? (o.T + 40) / 10 : 0);
    const catchR = lwcEff * V * A * Ec;
    const Ts0 = o.T + 3;
    const f = clamp((0 - Ts0) / 5, 0, 1);
    const growth = f * catchR / (900 * .5);
    const Qneed = .45 * (40 - Ts0) + catchR * (4.19 * (40 - o.T) + 2500);
    const Qwet = Math.max(0, .45 * (3 - Ts0) + catchR * 4.19 * (3 - o.T));
    const [mb, Tb] = AI_SUP[o.power || 'climb'];
    const Qai = mb * 1.005 * (Tb - 150);
    let rate = growth, surface = growth > 0 ? 'Icing' : (catchR > 0 && o.T < 5 ? 'Wet, running back' : 'Dry'), skinT = Ts0;
    if (catchR <= 0) surface = 'Dry';
    if (o.ai) {
      if (Qai >= Qneed) { rate = 0; surface = 'Dry'; skinT = 40; }
      else if (Qai >= Qwet) { rate = .3 * growth; surface = growth > 0 ? 'Wet, runback ice' : 'Wet, running back'; skinT = 3 + 37 * (Qai - Qwet) / Math.max(1e-6, Qneed - Qwet); }
      else { rate = growth * (1 - Qai / Math.max(1e-6, Qwet)); surface = 'Icing'; skinT = Ts0 + (3 - Ts0) * Qai / Math.max(1e-6, Qwet); }
    }
    return { catchR, Ts0, f, growth, Qneed, Qwet, Qai, rate, surface, skinT, mmPerMin: growth * 60000, rateMm: rate * 60000 };
  },
  make() {
    const I = { thick: 0, t: 0, aiT: null, shed: null, core: 0, coreT: 0, events: [], prevAi: false,
      step(dt, o) {
        const c = iceSim.calc(o);
        if (o.ai && !I.prevAi) I.aiT = I.t; if (!o.ai) I.aiT = null; I.prevAi = o.ai;
        I.thick += c.rate * dt * 1000;
        if (o.ai && c.Qai >= c.Qwet && I.thick > 0) {
          if (I.thick > 4 && I.aiT != null && I.t - I.aiT >= 5) { I.events.push({ t: I.t, type: 'shed', mm: I.thick }); I.shed = I.thick; I.thick = 0; }
          else if (I.thick <= 4) I.thick = Math.max(0, I.thick - dt * .05);
        }
        if (I.thick > 12) { I.events.push({ t: I.t, type: 'selfshed', mm: I.thick }); I.shed = I.thick; I.thick = 0; }
        I.t += dt; I.c = c; return c;
      } };
    return I;
  }
};

/* ---------- Bench 11: vibration ---------- */
const VIB = { fs: 2048, N: 1024, crit: 2900, z: .08 };
const vibH = r => r * r / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(2 * VIB.z * r, 2));
const vibLag = r => Math.atan2(2 * VIB.z * r, 1 - r * r);
const vibSim = {
  a1(u, rpm) { return .002 * u * vibH(rpm / VIB.crit); },
  signal(o, seed) { /* {rpm, u, phiU(deg), W:[re,im] weight g.cm vector, bearing} */
    const r = rng(seed || 1), N = VIB.N, fs = VIB.fs, x = new Float64Array(N);
    const f1 = o.rpm / 60, f2 = (8700 + 1.11 * o.rpm) / 60, rr = o.rpm / VIB.crit;
    const U = [o.u * Math.cos(o.phiU * DEGR), o.u * Math.sin(o.phiU * DEGR)];
    const W = o.W || [0, 0]; const Tt = [U[0] + W[0], U[1] + W[1]];
    const amp = .002 * Math.hypot(Tt[0], Tt[1]) * vibH(rr), ph = Math.atan2(Tt[1], Tt[0]);
    const t0 = o.t0 || 0;
    for (let i = 0; i < N; i++) { const t = t0 + i / fs; x[i] = amp * Math.sin(2 * Math.PI * f1 * t - vibLag(rr) + ph) + .3 * Math.sin(2 * Math.PI * f2 * t + 1.1) + .15 * Math.sin(2 * Math.PI * 2 * f1 * t) + .4 * r.gauss(); }
    return { x, f1, f2, amp };
  },
  spectrum(x) { const N = x.length, re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) { const w = .5 - .5 * Math.cos(2 * Math.PI * i / (N - 1)); re[i] = x[i] * w; } fft(re, im); const out = new Float64Array(N / 2); for (let k = 0; k < N / 2; k++) out[k] = 4 * Math.hypot(re[k], im[k]) / N; return out; },
  track(x, f1, t0) { let I = 0, Q = 0; const N = x.length; for (let i = 0; i < N; i++) { const t = (t0 || 0) + i / VIB.fs; I += x[i] * Math.cos(2 * Math.PI * f1 * t); Q += x[i] * Math.sin(2 * Math.PI * f1 * t); } I *= 2 / N; Q *= 2 / N; return { amp: Math.hypot(I, Q), ph: Math.atan2(Q, I) }; },
  /* complex response V = alpha (U + W); alpha = 0.002 H e^{-i lag} */
  vec(o) { const rr = o.rpm / VIB.crit, H = vibH(rr), lg = vibLag(rr); const U = [o.u * Math.cos(o.phiU * DEGR), o.u * Math.sin(o.phiU * DEGR)]; const W = o.W || [0, 0]; const T = [U[0] + W[0], U[1] + W[1]]; const a = [.002 * H * Math.cos(-lg), .002 * H * Math.sin(-lg)]; return [a[0] * T[0] - a[1] * T[1], a[0] * T[1] + a[1] * T[0]]; },
  cdiv(a, b) { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
  balance(o) { /* trial weight procedure: returns correction weight vector in g.cm */
    const V0 = vibSim.vec(o); const Wt = [30 * 25, 0];
    const V1 = vibSim.vec(Object.assign({}, o, { W: Wt }));
    const alpha = vibSim.cdiv([V1[0] - V0[0], V1[1] - V0[1]], Wt);
    const Wc = vibSim.cdiv([-V0[0], -V0[1]], alpha);
    return { V0, V1, alpha, Wc };
  },
  split(Wc) { /* split a g.cm vector between two adjacent 30-deg holes, weights in g at 25 cm, 0..60 g */
    const ang = ((Math.atan2(Wc[1], Wc[0]) / DEGR) % 360 + 360) % 360, mag = Math.hypot(Wc[0], Wc[1]) / 25;
    const a = Math.floor(ang / 30) * 30, b = a + 30, th = (ang - a) * DEGR, sp = 30 * DEGR;
    const wa = mag * Math.sin(sp - th) / Math.sin(sp), wb = mag * Math.sin(th) / Math.sin(sp);
    return [[a % 360, clamp(wa, 0, 60)], [b % 360, clamp(wb, 0, 60)]];
  }
};
function makeOil(seed) {
  const r = rng(seed || 3);
  const O = { reset() { Object.assign(O, { t: 0, ts: 150 + 200 * r(), hist: [], done: null }); return O; },
    fly() { if (O.done) return; O.t += 25; const flakes = O.t > O.ts ? Math.round(3 * Math.exp((O.t - O.ts) / 60)) : 0; const fuzz = r.poisson(2);
      const vib = .3 + .05 * r.gauss() + (O.t > O.ts + 200 ? .02 * (O.t - O.ts - 200) : 0);
      O.hist.push({ t: O.t, fuzz, flakes, vib }); if (O.t >= O.ts + 260) O.done = { type: 'fail', t: O.t }; },
    remove() { const firstFlake = O.hist.find(h => h.flakes > 0); const left = O.ts + 260 - O.t;
      if (!firstFlake) O.done = { type: 'early', t: O.t }; else O.done = { type: left >= 30 ? 'good' : 'late', t: O.t, used: O.t - firstFlake.t, left }; return O.done; } };
  return O.reset();
}

/* ---------- Bench 12: MC/DC ---------- */
const mcdc = {
  rows(n) { const out = []; for (let i = 0; i < (1 << n); i++) out.push(Array.from({ length: n }, (_, j) => !!(i & (1 << (n - 1 - j))))); return out; },
  /* which conditions are shown to independently affect the outcome by a set of rows */
  covered(set, f, n) { const cov = new Array(n).fill(false); for (let a = 0; a < set.length; a++) for (let b = a + 1; b < set.length; b++) { const A = set[a], B = set[b]; const diff = A.map((v, i) => v !== B[i]); const k = diff.filter(Boolean).length; if (k === 1) { const i = diff.indexOf(true); if (f(A) !== f(B)) cov[i] = true; } } return cov; },
  cut: v => v[0] && (!v[1] || v[2]),
  bug: v => v[0] && (!v[1] && v[2]),
  abcd: v => (v[0] && v[1]) || (v[2] && v[3])
};

/* ---------- Bench 13: the twin (Kalman filter) ---------- */
function kalmanRun(o) { /* {scen:'bird'|'wear'|'bias', qh, scale, speedSensor, wiggle, T, seed} */
  o = Object.assign({ scen: 'bird', qh: 1e-4, scale: 1, speedSensor: true, wiggle: false, T: 120, seed: 11 }, o);
  const r = rng(o.seed), dt = .1, tau = 1, N = Math.round(o.T / dt);
  const three = o.scen === 'bias';
  let n = 0, I = 0, u = 0; let nm = 0;
  const F = three ? [[1 - dt / tau, .8 * dt / tau, 0], [0, 1, 0], [0, 0, 1]] : [[1 - dt / tau, .8 * dt / tau], [0, 1]];
  const Bv = three ? [dt / tau, 0, 0] : [dt / tau, 0];
  let H = three ? [[1, 0, 0], [-3, -9, 1]] : [[1, 0], [-3, -9]];
  let Rm = [[.01 * o.scale, 0], [0, 9 * o.scale]];
  if (!o.speedSensor) { H = [H[1]]; Rm = [[9 * o.scale]]; }
  const Dv = o.speedSensor ? [0, 12] : [12];
  const nx = three ? 3 : 2;
  const Q = three ? [[1e-4, 0, 0], [0, o.qh, 0], [0, 0, 1e-4]] : [[1e-4, 0], [0, o.qh]];
  let x = new Array(nx).fill(0).map(v => [v]), P = mat.eye(nx);
  const out = [];
  for (let k = 0; k < N; k++) {
    const t = k * dt;
    let h = 0, b = 0;
    if (o.scen === 'bird') h = t >= 20 ? -2 : 0;
    else if (o.scen === 'wear') h = -2.4 * Math.min(1, t / 120);
    else { h = t >= 70 ? -1.5 : 0; b = t >= 40 ? 15 : 0; }
    /* speed loop on measured speed */
    const rref = o.wiggle && t >= 80 && t < 90 ? (Math.floor((t - 80) / 1) % 2 ? -1 : 1) : 0;
    const nMeas = n + .1 * r.gauss();
    const e = rref - nMeas; I += 3 * e * dt; u = 3 * e + I;
    const egt = 12 * u - 3 * n - 9 * h + b;
    const egtMeas = egt + 3 * r.gauss();
    const z = o.speedSensor ? [[nMeas], [egtMeas]] : [[egtMeas]];
    /* update */
    const Hx = mat.mul(H, x); const y = z.map((row, i) => [row[0] - Hx[i][0] - Dv[i] * u]);
    const S = mat.add(mat.mul(mat.mul(H, P), mat.T(H)), Rm);
    const K = mat.mul(mat.mul(P, mat.T(H)), mat.inv(S));
    x = mat.add(x, mat.mul(K, y));
    P = mat.mul(mat.sub(mat.eye(nx), mat.mul(K, H)), P);
    out.push({ t, h, b, hHat: x[1][0], bHat: three ? x[2][0] : 0, sig: Math.sqrt(Math.max(0, P[1][1])), n, nMeas, egt, egtMeas, innov: y[y.length - 1][0], P: P.map(rw => rw.slice()), u });
    /* truth to next step */
    n = n + dt / tau * (-n + u + .8 * h);
    /* predict */
    x = mat.add(mat.mul(F, x), Bv.map(v => [v * u]));
    P = mat.add(mat.mul(mat.mul(F, P), mat.T(F)), Q);
  }
  /* metrics */
  const stepT = o.scen === 'bird' ? 20 : null; let caught = null;
  if (stepT != null) { for (let i = 0; i < out.length; i++) if (out[i].t >= stepT && Math.abs(out[i].hHat - out[i].h) < .3) { let ok = true; for (let j = i; j < Math.min(out.length, i + 30); j++) if (Math.abs(out[j].hHat - out[j].h) >= .3) ok = false; if (ok) { caught = out[i].t - stepT; break; } } }
  const tail = out.filter(q => q.t >= o.T - 20).map(q => q.hHat); const mean = tail.reduce((a, b) => a + b, 0) / tail.length;
  const jitter = Math.sqrt(tail.reduce((a, b) => a + (b - mean) * (b - mean), 0) / tail.length);
  const rank = mat.rank((() => { const O = []; let HF = H; for (let i = 0; i < nx; i++) { HF.forEach(rw => O.push(rw.slice())); HF = mat.mul(HF, F); } return O; })(), 1e-6);
  const last = out[out.length - 1];
  return { out, caught, jitter, rank, hEnd: last.hHat, bEnd: last.bHat, maxErrAfter: Math.max(...out.filter(q => stepT != null && q.t >= stepT + 5).map(q => Math.abs(q.hHat - q.h)).concat([0])) };
}
function fleetRun(o) { /* tab C: 5,000 flights. Margin model: M0 + G*h (illustrative). Wash every o.wash flights recovers 0.4%. */
  o = Object.assign({ seed: 5, wash: 800, thr: 5, today: 2000 }, o);
  const M0 = 25, G = 25, r = rng(o.seed); const pts = []; let h = 0;
  for (let f = 0; f <= 5000; f += 10) { if (f) h -= .006 + .0015 * r.gauss(); const wash = f > 0 && o.wash > 0 && f % o.wash === 0; if (wash) h = Math.min(0, h + .4); pts.push({ f, h, wash, m: M0 + G * h + 2.2 * r.gauss(), trueM: M0 + G * h }); }
  /* Kalman filter on [margin, slope per flight]; told about washes (margin jumps, uncertainty grows) */
  let x = [[M0], [0]], P = [[25, 0], [0, 1e-4]]; const F = [[1, 10], [0, 1]], Q = [[.02, 0], [0, 1e-9]], R = 4.84;
  const est = [];
  pts.forEach((p, i) => {
    if (i) { x = mat.mul(F, x); P = mat.add(mat.mul(mat.mul(F, P), mat.T(F)), Q); }
    if (p.wash) { x[0][0] += .4 * G * .8; P[0][0] += 16; }
    const y = p.m - x[0][0], S = P[0][0] + R, K0 = P[0][0] / S, K1 = P[1][0] / S;
    x = [[x[0][0] + K0 * y], [x[1][0] + K1 * y]];
    P = [[(1 - K0) * P[0][0], (1 - K0) * P[0][1]], [P[1][0] - K1 * P[0][0], P[1][1] - K1 * P[0][1]]];
    est.push({ f: p.f, m: x[0][0], s: x[1][0], sd: Math.sqrt(Math.max(0, P[0][0])), ssd: Math.sqrt(Math.max(0, P[1][1])), cov: P[0][1] });
  });
  /* forecast from 'today' (straight line, no further washes counted) */
  const ti = clamp(Math.round(o.today / 10), 1, est.length - 1), e = est[ti];
  const fc = []; for (let d = 0; d <= 5000 - e.f; d += 20) { const m = e.m + e.s * d, sd = Math.sqrt(e.sd * e.sd + d * d * e.ssd * e.ssd + 2 * d * e.cov); fc.push([e.f + d, m, sd]); }
  const cross = (s) => s < -1e-6 ? (e.m - o.thr) / -s : Infinity;
  const left = cross(e.s), lo = cross(e.s - 2 * e.ssd), hi = cross(e.s + 2 * e.ssd);
  /* policy: remove at first flight where the filtered margin is below the threshold */
  const rem = est.find(q => q.f > 0 && q.m < o.thr); const removal = rem ? rem.f : null;
  const lim = pts.find(q => q.trueM < 0); const limit = lim ? lim.f : null;
  const exceed = limit != null && (removal == null || removal > limit);
  const early = removal == null ? 0 : (limit != null ? limit - removal : 5000 - removal);
  const washes = o.wash > 0 ? Math.floor(((removal || 5000)) / o.wash) : 0;
  return { pts, est, fc, today: e.f, mNow: e.m, slope: e.s, left, lo: Math.min(lo, hi), hi: Math.max(lo, hi), removal, limit, exceed, early, washes, pass: !exceed && early <= 200 };
}

const sims = { engine: ENG, fuel: fuelSim, start: startSim, loop: loopSim, senses: sensesSim, rig: rigSim, vg: vgSim, fadec: fadecSim, bleed: bleedSim, ice: iceSim, vib: vibSim, mcdc, kalman: kalmanRun, fleet: fleetRun };
