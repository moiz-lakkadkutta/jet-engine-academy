/* Jet Engine Academy, module C: cycle model library (pure, no DOM; runs in the browser and in Node).
   CYC: design point, off-design matching, ratings, influence coefficients.
   MAP: single-spool core compressor map, running line and transients.
   MIS: Breguet mission and sizing.  GPA: gas path analysis estimator.
   Ported line for line from the Python prototypes; see exercises/solutions/turbofan_cycle_solution.py. */
var CYCLIB = (function () {
'use strict';
var CPA = 1004.5, GA = 1.4, CPG = 1148.0, GG = 1.333, R = 287.05, LHV = 43.1e6, G0 = 9.80665;
var sq = Math.sqrt, pw = Math.pow, clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
var LOSS = ['pi_i', 'ep_f', 'ep_b', 'ep_c', 'ep_ht', 'ep_lt', 'pi_b', 'eta_b', 'eta_m', 'pi_byp', 'pi_jp'];
var DEF = { pi_i: 0.99, ep_f: 0.90, ep_b: 0.90, ep_c: 0.90, ep_ht: 0.89, ep_lt: 0.90, pi_b: 0.955, eta_b: 0.995, eta_m: 0.99, pi_byp: 0.985, pi_jp: 0.99, cool: 0.0, ideal: false, fluid: 'real', nozzle: 'separate' };

function isa(h, dT) {
  var T, p;
  if (h < 11000) { T = 288.15 - 0.0065 * h; p = 101325 * pw(T / 288.15, 5.25588); }
  else { T = 216.65; p = 22632.06 * Math.exp(-(h - 11000) / 6341.62); }
  return [T + (dT || 0), p];
}
/* convergent nozzle with choking test; full=true gives a fully expanded (C-D or textbook) nozzle */
function nozzle(pt, Tt, pa, cp, g, full) {
  var crit = pw((g + 1) / 2, g / (g - 1)), Ts, ps, V, ch = false;
  if (!full && pt / pa >= crit) { Ts = Tt * 2 / (g + 1); ps = pt / crit; V = sq(g * R * Ts); ch = true; }
  else { ps = pa; Ts = Tt * pw(Math.min(1, pa / pt), (g - 1) / g); V = sq(Math.max(0, 2 * cp * (Tt - Ts))); }
  var rho = ps / (R * Ts);
  return { V: V, ps: ps, Ts: Ts, rho: rho, choked: ch, M: V / sq(g * R * Ts) };
}
function opts(inp) {
  var c = {}, k;
  for (k in DEF) c[k] = DEF[k];
  for (k in inp) if (inp[k] !== undefined) c[k] = inp[k];
  if (c.ideal) { LOSS.forEach(function (k) { c[k] = 1.0; }); c.cool = 0; }
  return c;
}
function lprOf(c) {
  if (c.LPR != null && c.LPR !== 'auto') return c.LPR;
  return clamp(1.4 * c.FPR, 1.2, Math.max(1.2, c.OPR / 8));
}

/* ---------------- design point (spec 5.4) ---------------- */
function design(inp) {
  var c = opts(inp);
  var tb = c.fluid === 'textbook';
  var cpg = tb ? CPA : CPG, gg = tb ? GA : GG;
  var M = c.M, BPR = Math.max(0, c.BPR), FPR = c.FPR, OPR = c.OPR, T4 = c.T4;
  var LPR = lprOf(c); if (LPR > OPR) LPR = OPR;
  var a = isa(c.h, c.dT), T0 = a[0], p0 = a[1], V0 = M * sq(GA * R * T0);
  var T2 = T0 * (1 + 0.2 * M * M), p2 = p0 * c.pi_i * pw(1 + 0.2 * M * M, 3.5);
  var ea = (GA - 1) / GA, eg = (gg - 1) / gg;
  var p13 = p2 * FPR, T13 = T2 * pw(FPR, ea / c.ep_f);
  var p25 = p2 * LPR, T25 = T2 * pw(LPR, ea / c.ep_b);
  var HPR = OPR / LPR, p3 = p25 * HPR, T3 = T25 * pw(HPR, ea / c.ep_c);
  var p4 = p3 * c.pi_b;
  var f = tb ? CPA * (T4 - T3) / (c.eta_b * LHV) : (cpg * T4 - CPA * T3) / (c.eta_b * LHV - cpg * T4);
  var e = c.cool;
  var o = { c: c, inp: inp, T0: T0, p0: p0, V0: V0, T2: T2, p2: p2, T13: T13, p13: p13, T25: T25, p25: p25, T3: T3, p3: p3, T4: T4, p4: p4,
    f: f, BPR: BPR, FPR: FPR, LPR: LPR, OPR: OPR, HPR: HPR, M: M, h: c.h, dT: c.dT || 0, warnT3: T3 > 1000, bad: null, cpg: cpg, gg: gg, mixed: c.nozzle === 'mixed' };
  if (!(f > 0)) { o.bad = 'nofuel'; return o; }
  var m4 = (1 - e) * (tb ? 1 : (1 + f));
  var T45a = T4 - CPA * (T3 - T25) / (c.eta_m * m4 * cpg);
  if (!(T45a > 0.2 * T4)) { o.bad = 'core'; return o; }
  var p45 = p4 * pw(T45a / T4, 1 / (eg * c.ep_ht));
  var m45 = m4 + e, T45 = e > 0 ? (m4 * cpg * T45a + e * CPA * T3) / (m4 * cpg + e * CPA) : T45a;
  var T5 = T45 - (BPR * CPA * (T13 - T2) + CPA * (T25 - T2)) / (c.eta_m * m45 * cpg);
  o.T45a = T45a; o.p45 = p45; o.T45 = T45; o.m4 = m4; o.m45 = m45;
  if (!(T5 > 0.2 * T45)) { o.bad = 'core'; o.T5 = T5; return o; }
  var p5 = p45 * pw(T5 / T45, 1 / (eg * c.ep_lt));
  o.T5 = T5; o.p5 = p5;
  var Fs, Veff9, Veff19, n9, n19, mix = null;
  if (o.mixed && BPR > 0) {
    var Tt6 = (m45 * cpg * T5 + BPR * CPA * T13) / (m45 * cpg + BPR * CPA);
    var cpm = (m45 * cpg + BPR * CPA) / (m45 + BPR), gm = cpm / (cpm - R);
    var pt6 = 0.98 * (m45 * p5 + BPR * p13 * c.pi_byp) / (m45 + BPR);
    if (pt6 <= 1.02 * p0 || T5 <= T13 * 0.85) { o.bad = 'core'; return o; }
    n9 = nozzle(pt6, Tt6, p0, cpm, gm, true);
    mix = { Tt6: Tt6, pt6: pt6, cpm: cpm, gm: gm, ratio: p13 * c.pi_byp / p5 };
    o.mixWarn = mix.ratio < 0.85 || mix.ratio > 1.15;
    Fs = (m45 + BPR) * n9.V - (1 + BPR) * V0;
    Veff9 = n9.V; Veff19 = n9.V; n19 = n9;
    o.mix = mix;
  } else {
    if (p5 * c.pi_jp <= 1.02 * p0 || (BPR > 0 && T5 <= T13)) { o.bad = 'core'; return o; }
    n9 = nozzle(p5 * c.pi_jp, T5, p0, cpg, gg, tb);
    Veff9 = n9.V + (n9.ps - p0) / (n9.rho * n9.V);
    if (BPR > 0) {
      if (p13 * c.pi_byp <= p0 * 1.0005) { o.bad = 'core'; return o; }
      n19 = nozzle(p13 * c.pi_byp, T13, p0, CPA, GA, tb);
      Veff19 = n19.V + (n19.ps - p0) / (n19.rho * n19.V);
    } else { n19 = { V: 0, ps: p0, Ts: T13, rho: 1, choked: false, M: 0 }; Veff19 = 0; }
    var mom9 = m45 * n9.V, mom19 = BPR * n19.V, pr9 = (n9.ps - p0) * m45 / (n9.rho * n9.V), pr19 = BPR > 0 ? (n19.ps - p0) * BPR / (n19.rho * n19.V) : 0;
    Fs = mom9 + mom19 - (1 + BPR) * V0 + pr9 + pr19;
    o.parts = { mom: mom9 + mom19, press: pr9 + pr19, ram: (1 + BPR) * V0 };
  }
  if (o.mixed) o.parts = { mom: (m45 + BPR) * n9.V, press: 0, ram: (1 + BPR) * V0 };
  o.V9 = n9.V; o.V19 = n19.V; o.Veff9 = Veff9; o.Veff19 = Veff19; o.ch9 = n9.choked; o.ch19 = n19.choked; o.T9 = n9.Ts; o.p9 = n9.ps; o.T19 = n19.Ts; o.p19 = n19.ps; o.M9 = n9.M; o.M19 = n19.M;
  o.Fs = Fs; o.sp = Fs / (1 + BPR);
  var Qf = (1 - e) * f * LHV;
  var dKE = o.mixed ? 0.5 * (m45 + BPR) * Veff9 * Veff9 - 0.5 * (1 + BPR) * V0 * V0 : 0.5 * m45 * Veff9 * Veff9 + 0.5 * BPR * Veff19 * Veff19 - 0.5 * (1 + BPR) * V0 * V0;
  o.tsfc = Fs > 0 ? (1 - e) * f / Fs * 1e6 : Infinity;
  o.eth = dKE / Qf; o.eprop = dKE > 0 ? Math.max(0, Fs * V0 / dKE) : 0; o.eo = Fs * V0 / Qf;
  o.thrustP = Math.max(0, Fs * V0 / Qf); o.wakeKE = Math.max(0, (dKE - Math.max(0, Fs * V0)) / Qf); o.heat = 1 - o.thrustP - o.wakeKE;
  o.fanShare = o.mixed ? null : (BPR * Veff19 - BPR * V0) / Fs;
  o.Qf = Qf; o.dKE = dKE; o.wcomp = CPA * (T3 - T2); o.wturb = (m4 * cpg * (T4 - T45a) + m45 * cpg * (T45 - T5));
  if (Fs <= 0) o.bad = 'brake';
  if (c.W) {
    var mc = c.W / (1 + BPR);
    o.W = c.W; o.mc = mc; o.mb = BPR * mc; o.F = Fs * mc; o.Wf = (1 - e) * f * mc;
    if (o.mixed) { o.A9 = (m45 + BPR) * mc / (n9.rho * n9.V); o.A19 = 0; }
    else { o.A9 = m45 * mc / (n9.rho * n9.V); o.A19 = BPR > 0 ? BPR * mc / (n19.rho * n19.V) : 0; }
    o.K4 = m4 * mc * sq(T4) / p4; o.K45 = m45 * mc * sq(T45) / p45;
    var Wcorr = c.W * sq(T2 / 288.15) / (p2 / 101325);
    o.Wc2 = Wcorr; o.Dfan = sq(4 * Wcorr / (Math.PI * 0.69 * 240));
    o.Fparts = { mom: o.parts.mom * mc, press: o.parts.press * mc, ram: o.parts.ram * mc };
  }
  return o;
}
function valid(o) { return o && !o.bad; }

/* FPR Auto: scan then golden section, minimising TSFC over valid points */
function autoFPR(inp) {
  var hi = Math.min(4.8, Math.max(1.2, inp.OPR / 4)), lo = 1.15, N = 28, best = null, bi = -1, i, F, o, xs = [];
  var ev = function (F) { var q = Object.assign({}, inp, { FPR: F }); var r = design(q); return (r.bad || !isFinite(r.tsfc)) ? Infinity : r.tsfc; };
  for (i = 0; i <= N; i++) { F = lo + (hi - lo) * i / N; var t = ev(F); xs.push(t); if (best === null || t < best) { best = t; bi = i; } }
  if (!isFinite(best)) return null;
  var a = lo + (hi - lo) * Math.max(0, bi - 1) / N, b = lo + (hi - lo) * Math.min(N, bi + 1) / N, gr = (sq(5) - 1) / 2;
  var x1 = b - gr * (b - a), x2 = a + gr * (b - a), f1 = ev(x1), f2 = ev(x2);
  for (i = 0; i < 30; i++) {
    if (f1 < f2) { b = x2; x2 = x1; f2 = f1; x1 = b - gr * (b - a); f1 = ev(x1); }
    else { a = x1; x1 = x2; f1 = f2; x2 = a + gr * (b - a); f2 = ev(x2); }
  }
  return (a + b) / 2;
}
function designAuto(inp) {
  if (inp.fprAuto) { var F = autoFPR(inp); var q = Object.assign({}, inp, { FPR: F || inp.FPR }); if (inp.F135) q.LPR = q.FPR; var o = design(q); o.autoFPR = F; return o; }
  return design(inp);
}

/* ---------------- off-design matching (spec 5.5) ---------------- */
function bis(fn, a, b, n) {
  var fa = fn(a), m, fm; n = n || 60;
  for (var i = 0; i < n; i++) { m = 0.5 * (a + b); fm = fn(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; }
  return 0.5 * (a + b);
}
function nzflow(pt, Tt, pa, cp, g, A, full) { var n = nozzle(pt, Tt, pa, cp, g, full); return [n.rho * n.V * A, n]; }
function offDesign(d, M, h, T4, op) {
  op = op || {};
  var c = Object.assign({}, d.c), K4 = d.K4, K45 = d.K45, A9 = d.A9, A19 = d.A19, mod = op.mod, k;
  if (mod) { for (k in mod) if (k in c && k !== 'K4' && k !== 'K45') c[k] += mod[k]; K4 *= 1 + (mod.K4 || 0); K45 *= 1 + (mod.K45 || 0); }
  var tb = c.fluid === 'textbook', cpg = d.cpg, gg = d.gg;
  var kB = (d.T25 - d.T2) / (d.T13 - d.T2);
  var a = isa(h, op.dT || 0), T0 = a[0], p0 = a[1], V0 = M * sq(GA * R * T0);
  var pi_i = M > 0.3 ? c.pi_i : 1.0;
  var T2 = T0 * (1 + 0.2 * M * M), p2 = p0 * pi_i * pw(1 + 0.2 * M * M, 3.5);
  var ea = (GA - 1) / GA, eg = (gg - 1) / gg, e = c.cool, mixed = d.mixed;
  var S = {};
  function core(FPR) {
    var T13 = T2 * pw(FPR, ea / c.ep_f), p13 = p2 * FPR;
    var T25 = T2 + kB * (T13 - T2), p25 = p2 * pw(T25 / T2, c.ep_b / ea);
    var f = 0.025, m4, piH, T3, T45;
    for (var it = 0; it < 4; it++) {
      m4 = (1 - e) * (tb ? 1 : 1 + f);
      var rH = function (piH) {
        var T45a = T4 * pw(piH, eg * c.ep_ht);
        var T3 = T25 + c.eta_m * m4 * cpg * (T4 - T45a) / CPA;
        var T45 = e > 0 ? (m4 * cpg * T45a + e * CPA * T3) / (m4 * cpg + e * CPA) : T45a;
        S.T45a = T45a; S.T3 = T3; S.T45 = T45;
        return (m4 + e) / m4 * sq(T45 / T4) / piH - K45 / K4;
      };
      piH = bis(rH, 0.05, 0.9); rH(piH);
      T3 = S.T3; T45 = S.T45;
      f = tb ? CPA * (T4 - T3) / (c.eta_b * LHV) : (cpg * T4 - CPA * T3) / (c.eta_b * LHV - cpg * T4);
    }
    var HPR = pw(T3 / T25, c.ep_c / ea), p3 = p25 * HPR, p4 = p3 * c.pi_b, p45 = p4 * piH;
    var mc = K4 * p4 / (m4 * sq(T4)), m45 = (m4 + e) * mc, mb, n19, res;
    if (!mixed) {
      var q = nzflow(p13 * c.pi_byp, T13, p0, CPA, GA, A19, tb); mb = q[0]; n19 = q[1];
      var rL = function (piL) {
        var T5 = T45 * pw(piL, eg * c.ep_lt), p5 = p45 * piL;
        if (p5 * c.pi_jp <= p0 * 1.0005) return -1;
        var r = nzflow(p5 * c.pi_jp, T5, p0, cpg, gg, A9, tb); S.T5 = T5; S.p5 = p5; S.n9 = r[1];
        return r[0] - m45;
      };
      var piL = bis(rL, 0.02, 0.999); rL(piL);
      S.piL = piL;
    } else {
      /* mixed exhaust: LP turbine expands until the core meets the bypass stream at the same pressure */
      var pm = p13 * c.pi_byp, piL2 = pm / p45;
      if (piL2 >= 0.999 || piL2 <= 0.02) { S.T5 = T45; S.p5 = p45; S.n9 = null; mb = 0; n19 = null; S.mbad = true; }
      else {
        var T5m = T45 * pw(piL2, eg * c.ep_lt); S.T5 = T5m; S.p5 = pm; mb = 0.3 * mc;
        for (var j = 0; j < 30; j++) {
          var Tt6 = (m45 * cpg * T5m + mb * CPA * T13) / (m45 * cpg + mb * CPA), cpm = (m45 * cpg + mb * CPA) / (m45 + mb), gm = cpm / (cpm - R);
          var r6 = nzflow(0.98 * pm, Tt6, p0, cpm, gm, A9, true);
          var mbn = Math.max(0, r6[0] - m45); S.n9 = r6[1]; S.Tt6 = Tt6;
          if (Math.abs(mbn - mb) < 1e-6 * mc) { mb = mbn; break; }
          mb = 0.5 * mb + 0.5 * mbn;
        }
        n19 = S.n9;
      }
    }
    var T5x = S.T5;
    res = m45 * cpg * c.eta_m * (T45 - T5x) - (mb * CPA * (T13 - T2) + mc * CPA * (T25 - T2));
    S.T13 = T13; S.p13 = p13; S.T25 = T25; S.p25 = p25; S.T3 = T3; S.p3 = p3; S.p4 = p4; S.p45 = p45; S.T45 = T45; S.mc = mc; S.mb = mb; S.m45 = m45; S.f = f; S.n19 = n19; S.piH = piH; S.HPR = HPR;
    return res;
  }
  var FPR = bis(core, 1.01, mixed ? 5.0 : 2.4, 50); core(FPR);
  var n9 = S.n9, n19 = S.n19, mc = S.mc, mb = S.mb, m45 = S.m45, F;
  if (!n9) return { bad: 'core' };
  if (mixed) F = (m45 + mb) * n9.V - (mc + mb) * V0;
  else F = m45 * n9.V + mb * n19.V - (mc + mb) * V0 + (n9.ps - p0) * A9 + (n19.ps - p0) * A19;
  var Wf = (1 - e) * S.f * mc;
  var o = {}; for (k in S) o[k] = S[k];
  o.T0 = T0; o.p0 = p0; o.V0 = V0; o.M = M; o.h = h; o.dT = op.dT || 0; o.T4 = T4; o.T2 = T2; o.p2 = p2;
  o.F = F; o.Wf = Wf; o.tsfc = F > 0 ? Wf / F * 1e6 : Infinity; o.BPR = mb / mc; o.W = mb + mc; o.FPR = FPR; o.OPR = S.p3 / p2;
  o.N1 = sq(Math.max(0, (S.T13 - T2) / (d.T13 - d.T2))); o.N2 = sq(Math.max(0, (S.T3 - S.T25) / (d.T3 - d.T25)));
  o.ch9 = n9.choked; o.ch19 = mixed ? false : n19.choked; o.V9 = n9.V; o.V19 = mixed ? n9.V : n19.V; o.T9 = n9.Ts; o.T19 = mixed ? n9.Ts : n19.Ts;
  o.p9 = n9.ps; o.p19 = mixed ? n9.ps : n19.ps; o.mixed = mixed;
  o.Wc25 = mc * sq(S.T25 / 288.15) / (S.p25 / 101325); o.Wc2 = (mb + mc) * sq(T2 / 288.15) / (p2 / 101325);
  o.Veff9 = n9.V + (n9.ps - p0) * A9 / m45 * (mixed ? 0 : 1);
  o.Veff19 = mixed ? n9.V : n19.V + (n19.ps - p0) * A19 / Math.max(1e-9, mb);
  var dKE = mixed ? 0.5 * (m45 + mb) * n9.V * n9.V - 0.5 * (mc + mb) * V0 * V0 : 0.5 * m45 * o.Veff9 * o.Veff9 + 0.5 * mb * o.Veff19 * o.Veff19 - 0.5 * (mc + mb) * V0 * V0;
  var Qf = Wf * LHV;
  o.eth = dKE / Qf; o.eo = F * V0 / Qf; o.eprop = dKE > 0 ? Math.max(0, F * V0 / dKE) : 0;
  o.thrustP = Math.max(0, F * V0 / Qf); o.wakeKE = Math.max(0, (dKE - Math.max(0, F * V0)) / Qf); o.heat = 1 - o.thrustP - o.wakeKE;
  o.sp = F / (mb + mc); o.Fparts = mixed ? { mom: (m45 + mb) * n9.V, press: 0, ram: (mc + mb) * V0 } : { mom: m45 * n9.V + mb * n19.V, press: (n9.ps - p0) * A9 + (n19.ps - p0) * A19, ram: (mc + mb) * V0 };
  o.T45a = S.T45a; o.warnT3 = S.T3 > 1000; o.f = S.f; o.LPR = S.p25 / p2;
  o.bad = (S.p5 * c.pi_jp <= p0 * 1.001 || F <= 0 || S.mbad) ? (F <= 0 ? 'brake' : 'core') : null;
  return o;
}

/* ---------------- presets (spec 5.6) ---------------- */
var DP = { M: 0.8, h: 10668, dT: 0 };
function P(o) { return Object.assign({}, DP, o); }
var PRESETS = {
  cfm: { name: 'CFM56-7B-like', short: 'CFM56', inp: P({ BPR: 5.3, FPR: 1.65, LPR: 2.3, OPR: 30, T4: 1430, W: 150, cool: 0.07, ep_f: 0.90, ep_b: 0.90, ep_c: 0.905, ep_ht: 0.90, ep_lt: 0.90 }), fan: 1.55, fact: 'CFM56-7B27: about 121 kN take-off, bypass ratio about 5.1, fan about 1.55 m.', src: 'EASA type-certificate data sheet E.004 (CFM56-7B); CFM International CFM56-7B fact sheet' },
  leap: { name: 'LEAP-1A-like', short: 'LEAP', inp: P({ BPR: 10.5, FPR: 1.50, LPR: 2.6, OPR: 42, T4: 1620, W: 205, cool: 0.12, ep_f: 0.92, ep_b: 0.90, ep_c: 0.915, ep_ht: 0.905, ep_lt: 0.915 }), fan: 1.98, fact: 'LEAP-1A: about 107 to 143 kN, bypass ratio about 11, fan about 1.98 m, about 15% lower fuel burn than the CFM56 it replaced.', src: 'EASA type-certificate data sheet E.110 (LEAP-1A); CFM International LEAP fact sheet' },
  gtf: { name: 'PW1100G-like (geared)', short: 'GTF', inp: P({ BPR: 12.2, FPR: 1.42, LPR: 3.0, OPR: 42, T4: 1600, W: 215, cool: 0.12, ep_f: 0.93, ep_b: 0.90, ep_c: 0.91, ep_ht: 0.90, ep_lt: 0.92 }), geared: true, fan: 2.06, fact: 'PW1100G-JM: bypass ratio about 12.5, fan about 2.06 m, a 3:1 gearbox between fan and LP turbine.', src: 'EASA type-certificate data sheet IM.E.093 (PW1100G-JM); Pratt & Whitney GTF fact sheet' },
  ge90: { name: 'GE90-115B-like', short: 'GE90', inp: P({ BPR: 8.4, FPR: 1.58, LPR: 2.0, OPR: 40, T4: 1580, W: 560, cool: 0.12, ep_f: 0.92, ep_b: 0.90, ep_c: 0.91, ep_ht: 0.90, ep_lt: 0.905 }), fan: 3.25, fact: 'GE90-115B: about 513 kN certified, fan about 3.25 m, bypass ratio about 9.', src: 'FAA type-certificate data sheet E00049EN (GE90-110B/-115B); GE Aerospace GE90 fact sheet' },
  trent: { name: 'Trent XWB-like', short: 'Trent', inp: P({ BPR: 9.3, FPR: 1.52, LPR: 2.4, OPR: 48, T4: 1600, W: 440, cool: 0.13, ep_f: 0.92, ep_b: 0.90, ep_c: 0.915, ep_ht: 0.905, ep_lt: 0.915 }), fan: 3.0, fact: 'Trent XWB-84: about 375 kN, bypass ratio about 9.6, overall pressure ratio about 50, three spools (run here as two).', src: 'EASA type-certificate data sheet E.111 (Trent XWB); Rolls-Royce Trent XWB fact sheet' },
  f135: { name: 'F135-like (mixed)', short: 'F135', inp: P({ BPR: 0.57, FPR: 4.0, LPR: 4.0, OPR: 28, T4: 1900, W: 60, cool: 0.22, ep_f: 0.88, ep_b: 0.88, ep_c: 0.89, ep_ht: 0.89, ep_lt: 0.90, nozzle: 'mixed', fprAuto: true, F135: true }), fan: 1.17, fact: 'F135: about 128 kN dry and 191 kN with afterburner, bypass ratio about 0.57, overall pressure ratio about 28. No afterburner is modelled here.', src: 'Pratt & Whitney F135 fact sheet; public figures, the cycle values are estimates' }
};
function preset(k) { var p = PRESETS[k]; return Object.assign({}, p.inp); }

/* F135-like: FPR auto capped at 4.7, LPR = FPR */
function designPreset(k) {
  var i = preset(k);
  if (k === 'f135') { var F = autoFPR(i); i.FPR = Math.min(4.7, F || 4); i.LPR = i.FPR; i.fprAuto = false; }
  return design(i);
}

/* ---------------- ratings (c8) ---------------- */
var RATINGS = {
  to: { name: 'Take-off', k: 1.1755, corner: 15 },
  mct: { name: 'Max continuous', k: 1.12, corner: 15 },
  clb: { name: 'Max climb', k: 1.0, corner: 10 },
  crz: { name: 'Max cruise', k: 0.96, corner: 10 },
  idle: { name: 'Flight idle', k: 0.62 * 1.1755, corner: 99 }
};
function T4lim(d, r) { return Math.min(2100, d.T4 * RATINGS[r].k); }
function egtRed(d) { var o = offDesign(d, 0, 0, T4lim(d, 'to'), { dT: 15 }); return o.T45 + 75; }
function rate(d, M, h, dT, r) {
  var R_ = RATINGS[r], lim = T4lim(d, r);
  if (r === 'idle') return lim;
  var Fflat = offDesign(d, M, h, lim, { dT: R_.corner }).F;
  if (dT >= R_.corner) return lim;
  var T = bis(function (t) { return offDesign(d, M, h, t, { dT: dT }).F - Fflat; }, 0.55 * d.T4, lim, 28);
  return Math.min(T, lim);
}

/* ---------------- influence coefficients (case L) ---------------- */
var FAULTS = [['ep_f', -0.01, 'Fan'], ['ep_b', -0.01, 'Booster'], ['ep_c', -0.01, 'HP compressor'], ['ep_ht', -0.01, 'HP turbine'], ['ep_lt', -0.01, 'LP turbine'], ['K4', 0.01, 'HPT capacity'], ['K45', 0.01, 'LPT capacity']];
function measure(o, b) { return [o.T45 - b.T45, (o.Wf / b.Wf - 1) * 100, (o.N2 / b.N2 - 1) * 100, o.T3 - b.T3, (o.p3 / b.p3 - 1) * 100, o.T25 - b.T25, (o.p45 / b.p45 - 1) * 100]; }
function atN1(d, M, h, mod, N1, T4g) {
  var T = bis(function (t) { return offDesign(d, M, h, t, { mod: mod }).N1 - N1; }, T4g - 250, T4g + 300, 32);
  return offDesign(d, M, h, T, { mod: mod });
}
function influence(d) {
  var base = offDesign(d, d.M, d.h, d.T4), H = [], dF = [];
  FAULTS.forEach(function (fl) { var m = {}; m[fl[0]] = fl[1]; var o = atN1(d, d.M, d.h, m, base.N1, d.T4); H.push(measure(o, base)); dF.push((o.F / base.F - 1) * 100); });
  return { base: base, H: H, dF: dF };  /* H[fault][meas] */
}

/* ---------------- MAP: core compressor map lab (spec 7.3) ---------------- */
var MAP = (function () {
  var C = { k1: 0.12, k2: 0.35, k3: 0.9, s0: 0.90, s1: 0.06, T25d: 370, T4d: 1600, PRd: 12.5, Wd: 29.7, Nd: 14460, I: 7, Wphys: 65 };
  var f0 = 0.025;
  function H(o) { o = o || {}; return { wear: o.wear || 0, fixed: !!o.fixed, b: o.b || 0, kt: o.kt || 1 }; }
  function wb(n, h) { return (pw(1 + 1.22 * n * n, 3.15) / (12.5 * n)) * (1 + C.k1 * (1 - n)) * (1 - 0.04 * h.wear); }
  function line(n, x, h) {
    var dT = 1.22 * n * n * (1 + C.k2 * (1 - x));
    var ep = Math.max(0.6, 0.905 - C.k3 * (x - 1) * (x - 1) - 0.08 * (1 - n) * (1 - n) - 40 * pw(Math.max(0, x - 1.03), 2)) - 0.03 * h.wear;
    return [dT, ep, pw(1 + dT, 3.5 * ep)];
  }
  function sig(n, h) { return C.s0 + (h.fixed ? C.s1 * Math.exp(-pw((n - 0.75) / 0.12, 2)) : 0) + 0.02 * h.wear; }
  var H0 = H(), L0 = line(1, 1, H0), Kt = sq(C.T4d / C.T25d) / L0[2], kH = CPA * L0[0] * C.T25d / ((1 + f0) * CPG * 0.99 * C.T4d);
  function steady(n, o) {
    var h = H(o), b = h.b;
    var res = function (x) { var L = line(n, x, h), T4 = CPA * L[0] * C.T25d / ((1 - b) * (1 + f0) * CPG * 0.99 * kH * (1 - 0.03 * h.wear / 0.9)); return [(1 - b) * x * wb(n, h) * sq(T4 / C.T25d) / L[2] - Kt * h.kt, T4, L[2], L[1]]; };
    var lo = 0.5, hi = 1.07, rl = res(lo)[0], rh = res(hi)[0];
    if (rl * rh > 0) return null;
    for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if ((res(m)[0] > 0) === (rl > 0)) lo = m; else hi = m; }
    var r = res(lo), w = lo * wb(n, h);
    return { n: n, x: lo, w: w, PR: r[2], T4: r[1], ep: r[3], SM: SM(w, r[2], h) };
  }
  function surgeAt(w, h) {
    var lo = 0.3, hi = 1.3;
    for (var i = 0; i < 50; i++) { var m = (lo + hi) / 2; if (sig(m, h) * wb(m, h) < w) lo = m; else hi = m; }
    return line(lo, sig(lo, h), h)[2];
  }
  function SM(w, PR, h) { return (surgeAt(w, h) - PR) / PR; }
  function speedLine(n, o, k) {
    var h = H(o), pts = [], s = sig(n, h); k = k || 24;
    for (var i = 0; i <= k; i++) { var x = s + (1.07 - s) * i / k, L = line(n, x, h); pts.push([x * wb(n, h), L[2]]); }
    return pts;
  }
  function surgeLine(o) { var h = H(o), pts = []; for (var n = 0.55; n <= 1.081; n += 0.0125) { pts.push([sig(n, h) * wb(n, h), line(n, sig(n, h), h)[2]]); } return pts; }
  function runLine(o) { var pts = []; for (var n = 0.55; n <= 1.051; n += 0.025) { var s = steady(n, o); if (s) pts.push([s.w, s.PR, n, s.T4]); } return pts; }
  function effGrid(o) { var h = H(o), g = []; for (var j = 0; j <= 40; j++) { var n = 0.55 + 0.53 * j / 40, row = []; for (var i = 0; i <= 60; i++) { var x = 0.86 + 0.21 * i / 60, L = line(n, x, h); row.push([x * wb(n, h), L[2], L[1]]); } g.push(row); } return g; }
  /* point on speed line n where flow compatibility holds for a given fuel flow; returns null if below surge */
  function solveX(n, Wf, h, T4adj) {
    var b = h.b, T25 = C.T25d;
    var res = function (x) {
      var L = line(n, x, h), w = x * wb(n, h), T3 = T25 * (1 + L[0]);
      var f = Wf / ((1 - b) * w * C.Wphys), T4 = (CPA * T3 + f * LHV) / (CPG * (1 + f));
      return [(1 - b) * w * sq(T4 / T25) / L[2] - Kt * h.kt, T4, L, w, f];
    };
    var lo = sig(n, h), hi = 1.07, rl = res(lo)[0], rh = res(hi)[0];
    if (rl > 0) { /* the matching point lies beyond the surge line: find where it would be, for the picture */
      var l2 = 0.6, r2 = lo; for (var k = 0; k < 30; k++) { var q = (l2 + r2) / 2; if (res(q)[0] > 0) r2 = q; else l2 = q; }
      return { x: l2, r: res(l2), stall: true };
    }
    if (rh < 0) return { x: hi, r: res(hi) };
    for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if ((res(m)[0] > 0) === (rl > 0)) lo = m; else hi = m; }
    return { x: lo, r: res(lo) };
  }
  function powers(n, s, h, T4eff, dEff) {
    var L = s.r[2], w = s.r[3], f = s.r[4], b = h.b;
    var Pt = (1 - b) * (1 + f) * w * C.Wphys * CPG * 0.99 * T4eff * kH * (1 - 0.03 * h.wear / 0.9) * (1 - (dEff || 0));
    var Pc = w * C.Wphys * CPA * L[0] * C.T25d;
    return [Pt, Pc];
  }
  function fuelFor(n, x, h) { /* fuel flow that puts the operating point at x on speed line n */
    var L = line(n, x, h), w = x * wb(n, h), b = h.b, T3 = C.T25d * (1 + L[0]);
    var T4 = C.T25d * pw(Kt * h.kt * L[2] / ((1 - b) * w), 2);
    var f = (CPG * T4 - CPA * T3) / (LHV - CPG * T4);
    return f * (1 - b) * w * C.Wphys;
  }
  function accLimit(n, h, smTarget) { /* fuel that keeps SM >= target on speed line n */
    smTarget = smTarget == null ? 0.08 : smTarget;
    var lo = sig(n, h), hi = 1.07;
    for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2, L = line(n, m, h), w = m * wb(n, h); if (SM(w, L[2], h) < smTarget) lo = m; else hi = m; }
    return fuelFor(n, hi, h);
  }
  function steadyFuel(n, o) { var s = steady(n, o); if (!s) return null; return fuelFor(n, s.x, H(o)); }
  /* transient: explicit Euler, 5 ms steps, 8 s window. kind: 'accel' | 'decel' | 'reslam' */
  function transient(o) {
    o = o || {}; var h = H(o), dt = 0.005, Tend = o.T || 8, nIdle = 0.62, nMax = 1.0;
    var kind = o.kind || 'accel';
    var WfIdle = steadyFuel(nIdle, o), WfMax = steadyFuel(nMax, o);
    var n = kind === 'decel' ? nMax : nIdle, Tm = o.cold ? 450 : (kind === 'decel' ? 1450 : 1000), tr = [], surged = null, t95 = null;
    var lim = [], dec = [], k;
    for (k = 0; k <= 60; k++) { var nn = 0.5 + 0.6 * k / 60; lim.push(accLimit(nn, h, 0.08)); dec.push(0.45 * steadyFuel(Math.max(0.55, nn), o)); }
    var interp = function (arr, nn) { var u = clamp((nn - 0.5) / 0.6 * 60, 0, 59.999), i = Math.floor(u), a = u - i; return arr[i] * (1 - a) + arr[i + 1] * a; };
    var Nd = C.Nd, I = C.I, SLEW = o.slew || 0.4, TAU = o.tau || 0.25, WfE = kind === 'decel' ? WfMax : WfIdle;
    for (var i = 0; i * dt <= Tend; i++) {
      var t = i * dt, ramp = clamp(t / SLEW, 0, 1), Wc;
      /* commanded fuel: the metering valve slews over about 0.3 s */
      if (kind === 'decel') Wc = WfMax + (WfIdle - WfMax) * ramp;
      else if (kind === 'reslam') Wc = t < 1.5 ? WfMax + (WfIdle - WfMax) * ramp : WfIdle + (WfMax - WfIdle) * clamp((t - 1.5) / SLEW, 0, 1);
      else Wc = WfIdle + (WfMax - WfIdle) * ramp;
      if (o.limiter) { Wc = Math.min(Wc, interp(lim, n)); if (kind !== 'accel') Wc = Math.max(Wc, interp(dec, n)); }
      /* combustor and volume lag: the heat release (and the pressure it builds) follows the fuel with a short time constant */
      WfE += (Wc - WfE) * dt / TAU; var Wf = o.limiter ? Wc : WfE;
      var s = solveX(n, Wf, h);
      var T4 = s.r[1], w = s.r[3], L = s.r[2], PR = L[2];
      var sm = SM(w, PR, h);
      if (s.stall || s.x < sig(n, h)) { surged = { t: t, n: n, w: w, PR: PR }; tr.push({ t: t, n: n, w: w, PR: PR, T4: T4, SM: sm, Wf: Wf }); break; }
      var T4e = T4, dE = 0;
      if (o.cold) { T4e = T4 - 0.06 * (T4 - Tm); dE = 0.015 / 0.9 * clamp((T4 - Tm) / 800, 0, 1); Tm += (T4 - Tm) * dt / 8; }
      var Pq = powers(n, s, h, T4e, dE);
      var N = n * Nd, om = 2 * Math.PI * N / 60;
      var dN = (Pq[0] - Pq[1]) / (I * om) * 60 / (2 * Math.PI);
      if (i % 2 === 0 || t < 0.6) tr.push({ t: t, n: n, w: w, PR: PR, T4: T4, SM: sm, Wf: Wf });
      n += dN / Nd * dt;
      if (t95 == null && kind === 'accel' && n >= 0.98) t95 = t;
      n = clamp(n, 0.45, 1.1);
    }
    return { trace: tr, surged: surged, t98: t95, WfIdle: WfIdle, WfMax: WfMax, minSM: tr.reduce(function (m, q) { return Math.min(m, q.SM); }, 1) };
  }
  function limitLine(o) { var h = H(o), pts = []; for (var n = 0.58; n <= 1.03; n += 0.02) { var lo = sig(n, h), hi = 1.07; for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2, L = line(n, m, h), w = m * wb(n, h); if (SM(w, L[2], h) < 0.08) lo = m; else hi = m; } pts.push([hi * wb(n, h), line(n, hi, h)[2]]); } return pts; }
  return { C: C, wb: function (n, o) { return wb(n, H(o)); }, line: function (n, x, o) { return line(n, x, H(o)); }, sig: function (n, o) { return sig(n, H(o)); }, steady: steady, speedLine: speedLine, surgeLine: surgeLine, runLine: runLine, effGrid: effGrid, transient: transient, limitLine: limitLine, SM: function (w, PR, o) { return SM(w, PR, H(o)); }, Kt: Kt, kH: kH };
})();

/* ---------------- MIS: mission and sizing (spec 7.4) ---------------- */
var MIS = (function () {
  var AC = {
    sa: { name: '737-800-like single-aisle', W0: 78000, OEW: 41400, fuelMax: 20900, M: 0.79, V: 234, LD: 17.5, eng: 2, preset: 'cfm', seats: 175, cruiseMass: 66000, tsfcRef: 17.9 },
    wb: { name: '777-300ER-like twin-aisle', W0: 351000, OEW: 168000, fuelMax: 145000, M: 0.84, V: 248, LD: 19.5, eng: 2, preset: 'ge90', seats: 365, cruiseMass: 290000, tsfcRef: 16.8 }
  };
  function breguetFactor(V, LD, tsfc) { return V * LD / (G0 * tsfc * 1e-6); }
  /* trip with allowances; tsfc in mg/N s; dEng kg per engine */
  function trip(ac, rangeKm, tsfc, o) {
    o = o || {}; var LD = o.LD || ac.LD, W0 = ac.W0, k = breguetFactor(ac.V, LD, tsfc), R_ = rangeKm * 1e3;
    var sc = tsfc / (ac.tsfcRef || tsfc); /* allowance fuel is burned by the same engines, so it scales with TSFC */
    var taxi = 0.010 * W0 * sc, climb = 0.018 * W0 * sc, Wcs = W0 - taxi - climb;
    var cruise = Wcs * (1 - Math.exp(-R_ / k));
    var Wland0 = Wcs - cruise, desc = 0.005 * W0 * sc, Wland = Wland0 - desc, reserves = 0.045 * Wland;
    var tripFuel = taxi + climb + cruise + desc, total = tripFuel + reserves;
    var empty = ac.OEW + (o.dEng || 0) * ac.eng;
    var payload = W0 - empty - total;
    return { k: k / 1e3, cruise: cruise, trip: tripFuel, reserves: reserves, total: total, empty: empty, payload: payload, pax: Math.floor(Math.max(0, payload) / 100), perSeatKm: tripFuel / (ac.seats * rangeKm) };
  }
  function maxRange(ac, tsfc, o) { /* with full payload capped at seats*100 kg */
    var lo = 100, hi = 16000, pay = ac.seats * 100;
    for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; var t = trip(ac, m, tsfc, o); if (t.payload >= pay && t.total <= ac.fuelMax) lo = m; else hi = m; }
    return lo;
  }
  function massExchange(ac, rangeKm, tsfc) { /* kg of engine mass (total, per engine) worth 1% TSFC */
    var base = trip(ac, rangeKm, tsfc).trip, d1 = trip(ac, rangeKm, tsfc * 1.01).trip - base;
    /* extra empty mass dm costs fuel because it is carried: dFuel = dm*(exp(R/k)-1) approx at same W0; solve with a payload-neutral assumption */
    var k = breguetFactor(ac.V, ac.LD, tsfc), fac = Math.exp(rangeKm * 1e3 / k) - 1;
    return d1 / fac / ac.eng;
  }
  return { AC: AC, trip: trip, maxRange: maxRange, breguetFactor: breguetFactor, massExchange: massExchange };
})();

/* ---------------- GPA: gas path analysis (spec 7.5) ---------------- */
var GPA = (function () {
  var SIG = [2, 0.3, 0.05, 1.5, 0.25, 1.5, 0.3];
  function inv(A) { /* Gauss-Jordan */
    var n = A.length, M = A.map(function (r, i) { return r.concat(A.map(function (_, j) { return i === j ? 1 : 0; })); });
    for (var c = 0; c < n; c++) {
      var p = c; for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      var t = M[c]; M[c] = M[p]; M[p] = t; var v = M[c][c]; if (Math.abs(v) < 1e-14) return null;
      for (var j = 0; j < 2 * n; j++) M[c][j] /= v;
      for (r = 0; r < n; r++) if (r !== c) { var q = M[r][c]; if (q) for (j = 0; j < 2 * n; j++) M[r][j] -= q * M[c][j]; }
    }
    return M.map(function (r) { return r.slice(n); });
  }
  /* H: list of fault columns, each a measurement vector; z measurements; rows = which measurements to use */
  function estimate(H, z, o) {
    o = o || {}; var rows = o.rows || [0, 1, 2, 3, 4], nf = H.length, P0 = o.prior || 1.5, nFl = o.flights || 1;
    var A = [], b = [];
    for (var i = 0; i < nf; i++) { A.push([]); b.push(0); for (var j = 0; j < nf; j++) A[i].push(i === j ? 1 / (P0 * P0) : 0); }
    rows.forEach(function (m) {
      var w = nFl / (SIG[m] * SIG[m]);
      for (var i = 0; i < nf; i++) { b[i] += H[i][m] * w * z[m]; for (var j = 0; j < nf; j++) A[i][j] += H[i][m] * w * H[j][m]; }
    });
    var Pm = inv(A); if (!Pm) return null;
    var x = Pm.map(function (r) { return r.reduce(function (s, v, j) { return s + v * b[j]; }, 0); });
    return { x: x, sd: Pm.map(function (r, i) { return sq(Math.max(0, r[i])); }) };
  }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function gauss(r) { var u = Math.max(1e-9, r()), v = r(); return sq(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function synth(H, x, seed, nscale) { var r = rng(seed), z = []; for (var m = 0; m < H[0].length; m++) { var v = 0; for (var i = 0; i < H.length; i++) v += H[i][m] * x[i]; z.push(v + (nscale == null ? 1 : nscale) * SIG[m] * gauss(r)); } return z; }
  return { SIG: SIG, inv: inv, estimate: estimate, synth: synth, rng: rng, gauss: gauss };
})();

/* ---------------- self test (spec 5.7, 7.3, 7.4) ---------------- */
function selfTest(log) {
  var res = [], ok = 0, bad = 0;
  function chk(cs, name, got, exp, tol, abs) {
    var pass = abs ? Math.abs(got - exp) <= tol : Math.abs(got - exp) <= Math.abs(exp) * tol;
    res.push({ cs: cs, name: name, got: got, exp: exp, pass: pass }); pass ? ok++ : bad++;
  }
  function cond(cs, name, pass, got) { res.push({ cs: cs, name: name, got: got, exp: '', pass: !!pass }); pass ? ok++ : bad++; }
  var A = design(preset('cfm'));
  [['T2', 247], ['T13', 289], ['T25', 322], ['T3', 723], ['T45', 1036], ['T5', 776]].forEach(function (q) { chk('A', q[0], A[q[0]], q[1], 1, true); });
  [['p2', 36.0], ['p13', 59.4], ['p25', 82.8], ['p3', 1079], ['p45', 268], ['p5', 74.2]].forEach(function (q) { chk('A', q[0] + ' kPa', A[q[0]] / 1e3, q[1], 0.005); });
  chk('A', 'f', A.f, 0.0222, 0.005); chk('A', 'V0', A.V0, 237, 0.005); chk('A', 'V19', A.V19, 311, 0.005); chk('A', 'V9', A.V9, 505, 0.005);
  cond('A', 'both nozzles choked', A.ch9 && A.ch19, A.ch9 + '/' + A.ch19);
  chk('A', 'sp', A.sp, 173.6, 0.005); chk('A', 'TSFC', A.tsfc, 18.87, 0.005); chk('A', 'eth', A.eth, 0.438, 0.005); chk('A', 'eprop', A.eprop, 0.666, 0.005); chk('A', 'eo', A.eo, 0.292, 0.005);
  chk('A', 'budget thrust', A.thrustP, 0.292, 0.005); chk('A', 'budget wake', A.wakeKE, 0.146, 0.005); chk('A', 'budget heat', A.heat, 0.562, 0.005);
  chk('A', 'F kN', A.F / 1e3, 26.0, 0.005); chk('A', 'Wf', A.Wf, 0.491, 0.005); chk('A', 'A9', A.A9, 0.232, 0.005); chk('A', 'A19', A.A19, 0.908, 0.005);
  chk('A', 'momentum kN', A.Fparts.mom / 1e3, 51.5, 0.005); chk('A', 'pressure kN', A.Fparts.press / 1e3, 10.0, 0.01); chk('A', 'ram kN', A.Fparts.ram / 1e3, 35.6, 0.005); chk('A', 'fan share', A.fanShare, 0.60, 0.01);
  var B = design(preset('leap'));
  chk('B', 'sp', B.sp, 124.1, 0.005); chk('B', 'TSFC', B.tsfc, 15.93, 0.005); chk('B', 'eth', B.eth, 0.462, 0.005); chk('B', 'eprop', B.eprop, 0.748, 0.005); chk('B', 'eo', B.eo, 0.346, 0.005);
  chk('B', 'T3', B.T3, 797, 1, true); chk('B', 'T45', B.T45, 1128, 1, true); chk('B', 'T5', B.T5, 752, 1, true); chk('B', 'F kN', B.F / 1e3, 25.4, 0.005); chk('B', 'fan share', B.fanShare, 0.75, 0.01);
  chk('B', 'TSFC vs A %', (1 - B.tsfc / A.tsfc) * 100, 15.6, 0.02);
  var C = offDesign(A, 0.8, 10668, A.T4);
  chk('C', 'F', C.F, A.F, 0.002); chk('C', 'Wf', C.Wf, A.Wf, 0.002); chk('C', 'BPR', C.BPR, 5.3, 0.002); chk('C', 'FPR', C.FPR, 1.65, 0.002); chk('C', 'OPR', C.OPR, 30, 0.002);
  [[1500, 104.5, 5.74, 347, 23.6, 10.41, 1089, false, false], [1600, 122.2, 5.43, 372, 27.5, 10.86, 1160, true, false], [1700, 141.1, 5.12, 396, 31.7, 11.34, 1232, true, false]].forEach(function (q) {
    var o = offDesign(A, 0, 0, q[0]), s = 'D ' + q[0];
    chk(s, 'F kN', o.F / 1e3, q[1], 0.01); chk(s, 'BPR', o.BPR, q[2], 0.01); chk(s, 'W', o.W, q[3], 0.01); chk(s, 'OPR', o.OPR, q[4], 0.01); chk(s, 'TSFC', o.tsfc, q[5], 0.01); chk(s, 'T45', o.T45, q[6], 0.01);
    cond(s, 'chokes ' + q[7] + '/' + q[8], o.ch9 === q[7] && o.ch19 === q[8], o.ch9 + '/' + o.ch19);
  });
  [[1330, 20.9, 5.77, 18.78], [1230, 16.4, 6.31, 18.89], [1130, 12.4, 6.95, 19.34]].forEach(function (q) {
    var o = offDesign(A, 0.8, 10668, q[0]), s = 'E ' + q[0];
    chk(s, 'F kN', o.F / 1e3, q[1], 0.01); chk(s, 'BPR', o.BPR, q[2], 0.01); chk(s, 'TSFC', o.tsfc, q[3], 0.01);
    if (q[0] === 1130) cond(s, 'core unchoked', !o.ch9, o.ch9);
  });
  var Fr = offDesign(A, 0, 0, 1600).F;
  [[0, 1518, 1101], [15, 1600, 1160], [30, 1681, 1219], [40, 1736, 1259], [50, 1790, 1298]].forEach(function (q) {
    var dT = q[0] - 15, T4 = bis(function (t) { return offDesign(A, 0, 0, t, { dT: dT }).F - Fr; }, 1200, 2100, 30), o = offDesign(A, 0, 0, T4, { dT: dT });
    chk('F ' + q[0] + 'C', 'T4', T4, q[1], 2, true); chk('F ' + q[0] + 'C', 'T45', o.T45, q[2], 2, true);
  });
  [[0, 0, 92.7, 10.15], [0, 0.25, 70.6], [3000, 0.45, 49.5], [6000, 0.60, 38.0], [9000, 0.75, 29.6], [10668, 0.80, 26.0, 18.87], [12000, 0.80, 21.7]].forEach(function (q) {
    var o = offDesign(A, q[1], q[0], 1430), s = 'G ' + q[0] + '/' + q[1];
    chk(s, 'F kN', o.F / 1e3, q[2], 0.01); if (q[3]) chk(s, 'TSFC', o.tsfc, q[3], 0.01);
  });
  var Hh = offDesign(B, 0, 0, 1750);
  chk('H', 'F kN', Hh.F / 1e3, 122.8, 0.01); chk('H', 'BPR', Hh.BPR, 10.79, 0.01); chk('H', 'W', Hh.W, 473, 0.01); chk('H', 'OPR', Hh.OPR, 35.0, 0.01); chk('H', 'TSFC', Hh.tsfc, 7.93, 0.01);
  cond('H', 'both unchoked', !Hh.ch9 && !Hh.ch19, Hh.ch9 + '/' + Hh.ch19);
  [[30, 0.665], [10, 0.541], [20, 0.623], [40, 0.691], [50, 0.710]].forEach(function (q) {
    var o = design({ M: 0.8, h: 10668, BPR: 0, FPR: 1, LPR: 1, OPR: q[0], T4: 1500, ideal: true, fluid: 'textbook' });
    chk('I OPR ' + q[0], 'eth', o.eth, q[1], 0.005);
  });
  [[1300, 18.73, 0.386, 0.761], [1450, 19.05, 0.430, 0.673], [1600, 20.11, 0.451, 0.606], [1800, 21.86, 0.463, 0.544]].forEach(function (q) {
    var o = design(Object.assign(preset('cfm'), { cool: 0.10, ep_c: 0.90, ep_ht: 0.89, OPR: 29, FPR: 1.65, T4: q[0] })), s = 'J ' + q[0];
    chk(s, 'TSFC', o.tsfc, q[1], 0.005); chk(s, 'eth', o.eth, q[2], 0.005); chk(s, 'eprop', o.eprop, q[3], 0.005);
  });
  [[5, 18.33, 218, 2.30], [8, 16.93, 157, 1.82], [11, 16.24, 123, 1.59], [15, 15.79, 95, 1.42]].forEach(function (q) {
    var inp = { M: 0.8, h: 10668, OPR: 35, cool: 0.08, T4: 1600, BPR: q[0], FPR: 1.6, LPR: null, fprAuto: true };
    var o = designAuto(inp), s = 'K BPR ' + q[0];
    chk(s, 'TSFC', o.tsfc, q[1], 0.015); chk(s, 'sp', o.sp, q[2], 0.015); chk(s, 'FPR opt', o.FPR, q[3], 0.015);
  });
  var L = influence(A), Lx = [[-2.1, -0.56, -0.11, -0.9, -0.38], [3.6, 0.01, 0.18, 1.5, -0.28], [11.1, 0.04, 0.56, 4.5, -0.87], [8.9, 0.02, -0.25, -2.0, -0.87], [5.6, 1.48, 0.28, 2.3, 1.01], [2.1, 0.00, -0.36, -2.9, -1.26], [-2.0, 1.01, 0.36, 2.9, 1.29]];
  var mn = ['dEGT', 'dWf%', 'dN2%', 'dT3', 'dp3%'];
  Lx.forEach(function (row, i) { row.forEach(function (v, j) { var g = L.H[i][j]; var pass = Math.abs(g - v) <= Math.max(0.05, Math.abs(v) * 0.10); res.push({ cs: 'L ' + FAULTS[i][2], name: mn[j], got: g, exp: v, pass: pass }); pass ? ok++ : bad++; }); });
  /* presets ranges */
  var rng_ = { gtf: [15.0, 15.8], ge90: [16.3, 17.3], trent: [15.2, 16.2] };
  Object.keys(rng_).forEach(function (k) { var o = design(preset(k)); cond('preset ' + k, 'TSFC in ' + rng_[k].join('-'), !o.bad && o.tsfc >= rng_[k][0] && o.tsfc <= rng_[k][1], o.tsfc); });
  var F1 = designPreset('f135'); cond('preset f135', 'sp 550-750', !F1.bad && F1.sp >= 550 && F1.sp <= 750, F1.sp); cond('preset f135', 'TSFC 23-30', F1.tsfc >= 23 && F1.tsfc <= 30, F1.tsfc);
  /* map */
  var s1 = MAP.steady(1.0, {});
  chk('MAP', 'n=1 flow', s1.w, 1.0, 0.01, true); chk('MAP', 'n=1 PR', s1.PR, 12.5, 0.2, true);
  cond('MAP', 'SM design 20-27%', s1.SM >= 0.20 && s1.SM <= 0.27, s1.SM);
  var s75f = MAP.steady(0.75, { fixed: true }), s75 = MAP.steady(0.75, {});
  cond('MAP', 'fixed SM(0.75)<10%', s75f.SM < 0.10, s75f.SM); cond('MAP', 'sched SM(0.75)>15%', s75.SM > 0.15, s75.SM);
  [[0.62, 0.432, 3.37, 0.139, 0.071], [0.75, 0.556, 5.24, 0.174, 0.036], [0.80, 0.621, 6.23, 0.188, 0.091], [1.0, 0.996, 12.43, 0.233, 0.233]].forEach(function (q) {
    var a = MAP.steady(q[0], {}), b = MAP.steady(q[0], { fixed: true });
    chk('MAP n=' + q[0], 'flow', a.w, q[1], 0.02); chk('MAP n=' + q[0], 'PR', a.PR, q[2], 0.02); chk('MAP n=' + q[0], 'SM sched', a.SM, q[3], 0.006, true); chk('MAP n=' + q[0], 'SM fixed', b.SM, q[4], 0.006, true);
  });
  chk('MAP', 'T4 n=1', s1.T4, 1595, 0.02);
  var bl = MAP.steady(0.75, { b: 0.1 }); cond('MAP', '10% bleed SM +5pt at 0.75', bl.SM - s75.SM >= 0.05, bl.SM - s75.SM);
  var b1 = MAP.steady(1.0, { b: 0.1 }); chk('MAP', 'bleed T4 n=1', b1.T4, 1754, 0.02);
  var raw = MAP.transient({ kind: 'accel' }); cond('MAP', 'raw slam surges <1.5 s', raw.surged && raw.surged.t < 1.5, raw.surged && raw.surged.t);
  var lim = MAP.transient({ kind: 'accel', limiter: true }); cond('MAP', 'limiter: no surge, n>=0.98 <7 s', !lim.surged && lim.t98 != null && lim.t98 < 7, lim.t98);
  var hot = MAP.steady(1.0 / Math.sqrt((370 * (318.15 / 288.15)) / 370), {}); cond('MAP', '+30K at fixed N2 lowers flow and PR', hot.w < s1.w && hot.PR < s1.PR, hot.w);
  var wn = MAP.steady(1.0, { wear: 1 }); cond('MAP', 'wear lowers SM >=5pt', s1.SM - wn.SM >= 0.05, s1.SM - wn.SM); cond('MAP', 'wear raises T4 >=25K', wn.T4 - s1.T4 >= 25, wn.T4 - s1.T4);
  /* Breguet */
  var k = MIS.breguetFactor(237.3, 17.5, 17.9) / 1e3; chk('Breguet', 'range factor km', k, 23649, 0.003);
  var cf = function (t) { return 78000 * (1 - Math.exp(-4500e3 / MIS.breguetFactor(237.3, 17.5, t))); };
  chk('Breguet', 'cruise fuel 4500 km', cf(17.9), 13515, 0.003); chk('Breguet', '+1% TSFC kg', cf(17.9 * 1.01) - cf(17.9), 123, 0.02);
  var rr = function (t) { return MIS.breguetFactor(237.3, 17.5, t) * Math.log(78000 / 63000) / 1e3; };
  chk('Breguet', 'range 15 t', rr(17.9), 5051, 0.003); chk('Breguet', 'range -1%', rr(17.9 * 0.99), 5102, 0.003); chk('Breguet', 'range LEAP-like', rr(15.2), 5948, 0.003);
  /* mission -1% */
  var ac = MIS.AC.sa, t0 = MIS.trip(ac, 4500, 17.9), t1 = MIS.trip(ac, 4500, 17.9 * 0.99), dd = (1 - t1.trip / t0.trip) * 100;
  cond('Mission', '-1% TSFC changes trip fuel 0.8-1.2%', dd >= 0.8 && dd <= 1.2, dd);
  /* random states */
  var r = GPA.rng(7), nan = 0, sumBad = 0;
  for (var i = 0; i < 2000; i++) {
    var inp = { M: r() * 0.9, h: r() * 13000, dT: -30 + r() * 65, BPR: r() * 15, FPR: 1.15 + r() * 3.65, OPR: 5 + r() * 55, T4: 1100 + r() * 1000, W: 50 + r() * 500, cool: r() * 0.2 };
    var o = design(inp);
    if (!o.bad || o.bad === 'brake') {
      ['tsfc', 'sp', 'eth', 'eo', 'thrustP', 'wakeKE', 'heat', 'T5', 'V9', 'F'].forEach(function (q) { if (o.bad === 'brake' && q === 'tsfc') return; if (!isFinite(o[q])) nan++; });
      if (!o.bad && Math.abs(o.thrustP + o.wakeKE + o.heat - 1) > 0.001) sumBad++;
    }
  }
  cond('Random', '2000 states: no NaN', nan === 0, nan); cond('Random', 'budget sums to 1', sumBad === 0, sumBad);
  if (log) { res.forEach(function (q) { log((q.pass ? 'ok  ' : 'FAIL') + ' ' + q.cs + ' | ' + q.name + ' | got ' + (typeof q.got === 'number' ? q.got.toFixed(4) : q.got) + ' | exp ' + q.exp); }); log(ok + ' passed, ' + bad + ' failed'); }
  return { passed: ok, failed: bad, results: res };
}

var CYC = { isa: isa, nozzle: nozzle, design: design, designAuto: designAuto, autoFPR: autoFPR, offDesign: offDesign, rate: rate, RATINGS: RATINGS, T4lim: T4lim, egtRed: egtRed,
  PRESETS: PRESETS, preset: preset, designPreset: designPreset, influence: influence, FAULTS: FAULTS, measure: measure, atN1: atN1, bis: bis, selfTest: selfTest, lprOf: lprOf,
  K: { CPA: CPA, GA: GA, CPG: CPG, GG: GG, R: R, LHV: LHV, g: G0 }, DEF: DEF };
return { CYC: CYC, MAP: MAP, MIS: MIS, GPA: GPA };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CYCLIB;
