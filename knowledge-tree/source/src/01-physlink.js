/* ================================================================
   01 physics link: PH, the one solved operating point every number,
   colour and speed on the page reads (physics.md D1, 2.2)
   ================================================================ */
const JP = W_.JetPhysics;
const COND_IDS = ['takeoff', 'cruise'];
/* the station keys and performance fields carried in a flat row (pre-flattened, interpolated in T4) */
const PH_ST = ['0', '00', '2', '13', '18', '21', '24', '25', '3', '4', '41', '44', '45', '5', '8'];
const PH_PERF = ['V0', 'V9', 'V19', 'Wf', 'far', 'W2', 'T4', 'T41', 'T45', 'powerLP', 'powerHP', 'powerFanBypass', 'n1', 'n2', 'n1c', 'n2c', 'N1', 'N2',
  'nprCore', 'nprByp', 'prCritCore', 'prCritByp', 'M9', 'M19', 'Ts9', 'Ts19', 'bpr', 'fpr', 'opr', 'piHPC', 'piLPC', 'coolFrac'];
const PH_SUB = ['mom', 'pres', 'ram'];
const PH_CYC = ['W13', 'W21', 'W31', 'Wngv', 'Wrot', 'dhHPT', 'dhLPT', 'PhpC', 'PlpC', 'f4'];
const PH_N = PH_ST.length * 4 + PH_PERF.length + PH_SUB.length * 2 + PH_CYC.length + 6;
function phFlat(pt) {
  const a = new Float64Array(PH_N); let k = 0;
  PH_ST.forEach(s => { const q = pt.st[s]; a[k++] = q.T; a[k++] = q.P; a[k++] = q.W; a[k++] = q.f || 0; });
  PH_PERF.forEach(n => { a[k++] = pt.perf[n]; });
  PH_SUB.forEach(n => { a[k++] = pt.perf.core[n]; }); PH_SUB.forEach(n => { a[k++] = pt.perf.byp[n]; });
  PH_CYC.forEach(n => { a[k++] = pt.cyc[n]; });
  a[k++] = pt.cyc.nzC.ps; a[k++] = pt.cyc.nzB.ps; a[k++] = pt.cyc.hw.dhFan; a[k++] = pt.cyc.hw.dhHPC;
  /* fan-face axial speed (continuity at the fan face), for the ribbons and the blade triangles */
  let cx = 0; try { cx = JP.triangles(pt).fan.Cx; } catch (e) { cx = 0; }
  a[k++] = cx; a[k++] = pt.T4;
  return a;
}
/* rebuild a point the model's view functions accept (diagram, triangles, energyFlow, view) from a flat row;
   ratios are recomputed from the interpolated parts so identities hold exactly (overall = thermal x propulsive) */
function phPoint(a, eng, cond) {
  let k = 0; const st = {};
  PH_ST.forEach(s => { st[s] = { T: a[k++], P: a[k++], W: a[k++], f: a[k++] }; });
  const perf = {}; PH_PERF.forEach(n => { perf[n] = a[k++]; });
  const core = {}, byp = {}; PH_SUB.forEach(n => { core[n] = a[k++]; }); PH_SUB.forEach(n => { byp[n] = a[k++]; });
  const cyc = {}; PH_CYC.forEach(n => { cyc[n] = a[k++]; });
  cyc.nzC = { ps: a[k++] }; cyc.nzB = { ps: a[k++] };
  const dhFan = a[k++], dhHPC = a[k++], Cx = a[k++];
  core.gross = core.mom + core.pres; byp.gross = byp.mom + byp.pres; core.net = core.gross - core.ram; byp.net = byp.gross - byp.ram;
  const Fg = core.gross + byp.gross, ram = core.ram + byp.ram, F = Fg - ram;
  const W8 = st['8'].W, W18 = st['18'].W, V9e = core.gross / W8, V19e = byp.gross / W18;
  const fuelPower = perf.Wf * JP.LHV, jetKE = 0.5 * W8 * V9e * V9e + 0.5 * W18 * V19e * V19e - 0.5 * perf.W2 * perf.V0 * perf.V0, thrustPower = F * perf.V0;
  Object.assign(perf, {
    F, Fg, ram, core, byp, V9e, V19e, fuelLps: perf.Wf / JP.RHO_FUEL * 1000, tsfc: F > 0 ? perf.Wf / F * 1e6 : NaN, specThrust: F / perf.W2,
    egt: perf.T45, etaThermal: jetKE / fuelPower, etaProp: jetKE > 0 && perf.V0 > 0 ? thrustPower / jetKE : 0, etaOverall: thrustPower / fuelPower,
    fuelPower, jetKE, thrustPower, wakeKE: jetKE - thrustPower, exhaustHeat: fuelPower - jetKE, velRatio: V19e / V9e,
    coreChoked: perf.nprCore >= perf.prCritCore, bypChoked: perf.nprByp >= perf.prCritByp, Cx
  });
  cyc.hw = { dhHPC }; cyc.Wf = perf.Wf;
  return { p: eng.p, cond, st, perf, cyc, hw: { dhFan }, T4: perf.T4, ok: true };
}
const PH = {
  eng: null, tabs: {}, dT: 0, k: 0, pt: null, ref: null, ver: 0, building: false,
  init() {
    if (this.eng) return;
    this.eng = JP.design();
    this.tab('takeoff');
    this.ref = this.atCond('takeoff', 1);
    this.Tmax = this.ref.view.stops[3].T;                 /* 1,600 °C: the top of the temperature axis */
    this.Ptop = { takeoff: this.ref.view.stops[2].P };     /* 40x on the runway */
    this.WfRef = this.ref.perf.Wf;
    this.V9ref = this.ref.perf.V9;
  },
  key(id, dT) { return id + '|' + (dT || 0); },
  condObj(id, dT) { const c = JP.CONDS[id]; return dT ? Object.assign({}, c, { id: id + 'dT' + dT, dT }) : c; },
  /* one table per flight condition (and outside temperature), built once: 25 ms */
  tab(id, dT) {
    dT = id === 'takeoff' ? (dT == null ? this.dT : dT) : 0;
    const key = this.key(id, dT);
    if (this.tabs[key]) return this.tabs[key];
    const cond = this.condObj(id, dT), t0 = now();
    const tb = JP.buildTable(this.eng, cond);
    const rows = tb.rows.map(phFlat), T4s = tb.rows.map(r => r.T4);
    /* the corrected-fan-speed limit, as run() finds it */
    const p = this.eng.p; let Tlim = null;
    const i = tb.rows.findIndex(r => r.perf.n1c > p.N1cMax);
    if (i >= 0) { const a = tb.rows[i - 1], b = tb.rows[i]; Tlim = a ? a.T4 + (b.T4 - a.T4) * (p.N1cMax - a.perf.n1c) / (b.perf.n1c - a.perf.n1c) : b.T4; }
    const out = { key, id, dT, cond, tb, rows, T4s, Tlim, T2: tb.T2, T4min: tb.T4min, T4max: tb.T4maxSolved, ms: now() - t0, cache: new Map() };
    this.tabs[key] = out;
    if (id === 'cruise' && !this.Ptop.cruise) { const top = phPoint(this.flatAt(out, 1).a, this.eng, cond); this.Ptop.cruise = Math.ceil(top.st['3'].P / top.st['0'].P / 2) * 2; }
    return out;
  },
  /* the FADEC: the lever asks for a combustor exit temperature; two limits trim it */
  leverT4(tb, lever) {
    const p = this.eng.p;
    let T4 = JP.leverT4(p, tb.cond, lever, tb.T2), limit = null;
    if (tb.Tlim != null && T4 > tb.Tlim) { T4 = tb.Tlim; limit = 'fan speed'; }
    if (T4 >= p.T4max - 1e-9 && !limit) { T4 = p.T4max; limit = lever >= 0.999 ? 'gas temperature' : null; }
    T4 = clamp(T4, tb.T4min, tb.T4max);
    return { T4, limit };
  },
  flatAt(tb, lever) {
    const { T4, limit } = this.leverT4(tb, lever);
    const xs = tb.T4s; let lo = 0, hi = xs.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= T4) lo = m; else hi = m; }
    const t = xs[hi] > xs[lo] ? clamp((T4 - xs[lo]) / (xs[hi] - xs[lo]), 0, 1) : 0;
    const A = tb.rows[lo], B = tb.rows[hi], a = new Float64Array(PH_N);
    for (let i = 0; i < PH_N; i++) a[i] = A[i] + (B[i] - A[i]) * t;
    return { a, limit, T4 };
  },
  /* a point at one condition (no blending) */
  atCond(id, lever, dT) {
    const tb = this.tab(id, dT), f = this.flatAt(tb, lever);
    return this.finish(phPoint(f.a, this.eng, tb.cond), lever, f.limit, id);
  },
  finish(pt, lever, limit, id) {
    pt.lever = lever; pt.limit = limit; pt.condId = id;
    pt.view = JP.view(pt);
    return pt;
  },
  /* PH.at(lever): interpolates the cached table; blends the two flight conditions while the switch animates (k 0..1) */
  at(lever, k) {
    if (!this.eng) this.init();
    k = k == null ? this.k : k; if (!(k > 0)) k = 0; else if (k > 1) k = 1;
    const ck = lever.toFixed(5) + '|' + k.toFixed(4) + '|' + this.dT + '|' + this.ver;
    if (this._ck === ck) return this._pt;
    let pt;
    if (k <= 0 || k >= 1) pt = this.atCond(k >= 1 ? 'cruise' : 'takeoff', lever);
    else {
      const A = this.flatAt(this.tab('takeoff'), lever), B = this.flatAt(this.tab('cruise'), lever), a = new Float64Array(PH_N), e = smooth(k);
      for (let i = 0; i < PH_N; i++) a[i] = A.a[i] + (B.a[i] - A.a[i]) * e;
      pt = this.finish(phPoint(a, this.eng, e < .5 ? this.tab('takeoff').cond : JP.CONDS.cruise), lever, e < .5 ? A.limit : B.limit, e < .5 ? 'takeoff' : 'cruise');
    }
    this._ck = ck; this._pt = pt;
    return pt;
  },
  /* an exact solve, starting from the nearest table row (a distant guess can fail at low power) */
  exact(id, lever, dT) {
    const tb = this.tab(id, dT);
    const r = JP.run(this.eng, tb.cond, lever, tb.tb);
    return r;
  },
  /* the condition's own idle-to-take-off flat curve, for the views that plot against the lever */
  curve(id, n, f) { const out = []; for (let i = 0; i <= n; i++) { const pt = this.atCond(id, i / n); out.push(f(pt, i / n)); } return out; },
  ptop() { return lerp(this.Ptop.takeoff, this.Ptop.cruise || this.Ptop.takeoff, smooth(clamp(this.k, 0, 1))); },
  /* take-off thrust at full lever on a day dT warmer than ISA, with the limit that bites (the Control card's curve):
     walk the outside temperature in 5 K steps, then bisect T4 for the fan-speed limit. About 5 ms. */
  ratingAt(dT) {
    this._rt = this._rt || {}; if (this._rt[dT]) return this._rt[dT];
    const eng = this.eng, p = eng.p, n = Math.max(1, Math.ceil(Math.abs(dT) / 5));
    let g = null, last = null;
    for (let i = 1; i <= n; i++) { const ci = { alt: 0, M: 0, dT: dT * i / n }, T2i = 288.15 + ci.dT; const r = JP.offDesign(eng, ci, Math.min(p.T4max, p.T4 * T2i / 288.15), g); if (r.ok) { g = r.x; last = r; } }
    const cond = { id: 'day' + dT, alt: 0, M: 0, dT };
    let r = JP.offDesign(eng, cond, p.T4max, g), out;
    if (r.ok && r.perf.n1c <= p.N1cMax) out = { dT, F: r.perf.F, T4: p.T4max, limit: 'gas temperature' };
    else {
      let lo = Math.min(p.T4max, p.T4 * (288.15 + dT) / 288.15), hi = p.T4max, best = last;
      for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, q = JP.offDesign(eng, cond, m, best ? best.x : g); if (!q.ok) { hi = m; continue; } best = q; if (q.perf.n1c > p.N1cMax) hi = m; else lo = m; }
      out = { dT, F: best ? best.perf.F : NaN, T4: lo, limit: 'fan speed' };
    }
    this._rt[dT] = out; return out;
  },
  warm() { if (!this.tabs[this.key('cruise', 0)]) this.tab('cruise'); }
};
PH.init();
/* rounding rules shared by readouts, cards and the bench */
const fmtKN = F => { const k = F / 1000; return Math.abs(k) < 0.5 ? '0' : Math.abs(k) >= 10 ? fmtInt(k) : k.toFixed(1); };
const fmtMW = P => { const m = P / 1e6; return Math.abs(m) >= 10 ? fmtInt(m) : m.toFixed(1); };
const fmtPct = (x, d) => (x * 100).toFixed(d || 0) + '%';
const fmtLps = l => l < 1 ? l.toFixed(2) : l.toFixed(1);
const fmtC = T => fmtInt(roundT(T));
const rpm50 = n => Math.round(n / 50) * 50;
const kn = F => Math.round(F / 1000);
/* the signature (third) readout per air stop (2.2) */
function signature(i, pt) {
  const q = pt.perf;
  if (i === 0) return { v: q.W2, pre: '', unit: 'kg/s', label: 'Air swallowed', sl: 'air swallowed', dec: 0, sep: 1 };
  if (i === 1) { const sh = q.F > 1000 ? q.byp.net / q.F : q.byp.gross / q.Fg; return { v: Math.round(sh * 100), pre: '', unit: '%', label: 'Thrust from the fan stream', short: 'Thrust from the fan stream', sl: 'of thrust', dec: 0 }; }
  if (i === 2) return { v: q.powerHP / 1e6, pre: '', unit: 'MW', label: 'Power to drive it', sl: 'to drive it', dec: q.powerHP < 1e7 ? 1 : 0 };
  if (i === 3) return { v: q.fuelLps, pre: '', unit: 'L/s', label: 'Fuel', sl: 'fuel', dec: q.fuelLps < 1 ? 2 : 1 };
  if (i === 4) { const P = turbinePower(pt); return { v: P / 1e6, pre: '', unit: 'MW', label: 'Power taken out', sl: 'taken out', dec: P < 1e7 ? 1 : 0 }; }
  return { v: q.V9, v2: q.V19, pre: '', unit: 'm/s', label: 'Jet speed, core / fan stream', short: 'Jets, core / fan', sl: 'jets', dec: 0 };
}
/* both turbines: shaft power out divided by the mechanical efficiency */
const turbinePower = pt => pt.perf.powerHP / pt.p.etaMechHP + pt.perf.powerLP / pt.p.etaMechLP;

/* shaft chips for the teardown (speeds from the take-off point) */
const SHAFTCHIP = { LP: ['●', 'Fan shaft', 'about ' + fmtInt(Math.round(PH.ref.perf.N1 / 100) * 100) + ' rpm', '#7fb2ff'], HP: ['◆', 'Core shaft', 'about ' + fmtInt(Math.round(PH.ref.perf.N2 / 500) * 500) + ' rpm', '#ffb14a'], fixed: ['○', 'Stays still', '', null] };
