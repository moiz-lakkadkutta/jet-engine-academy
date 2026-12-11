/* Materials & manufacturing (module X): simulator models as pure functions.
   No DOM. Loaded inline by index.html (via build.py) and importable by Node:
   node models/test-x-sims.js
   All data are typical teaching values [approx] or illustrative models; real design uses certified data (e.g. MMPDS). */
(function (G) {
  'use strict';
  var XS = {};
  var log10 = Math.log10 || function (x) { return Math.log(x) / Math.LN10; };
  var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  XS.clamp = clamp;
  var K0 = 273.15; XS.K0 = K0;

  /* ---------------- Sim A: tensile ---------------- */
  // E in MPa. kind: d ductile, b brittle-linear, c bilinear CMC
  XS.TENS = [
    { id: 'steel', n: 'Mild steel', E: 200e3, sy: 250, uts: 450, eu: 0.18, ef: 0.25, rho: 7.85, k: 'd' },
    { id: 'al', n: 'Aluminium 2024-T3', E: 73e3, sy: 345, uts: 483, eu: 0.13, ef: 0.18, rho: 2.78, k: 'd' },
    { id: 'ti', n: 'Ti-6Al-4V', E: 114e3, sy: 880, uts: 950, eu: 0.08, ef: 0.14, rho: 4.43, k: 'd' },
    { id: 'in718', n: 'Inconel 718', E: 200e3, sy: 1100, uts: 1375, eu: 0.12, ef: 0.18, rho: 8.19, k: 'd' },
    { id: 'sx', n: 'CMSX-4 single crystal', E: 127e3, sy: 900, uts: 1050, eu: 0.08, ef: 0.12, rho: 8.70, k: 'd' },
    { id: 'cfrp', n: 'Carbon/epoxy (along fibres)', E: 160e3, uts: 2600, ef: 0.016, rho: 1.58, k: 'b' },
    { id: 'sic', n: 'Monolithic SiC', E: 410e3, uts: 300, ef: 0.00073, rho: 3.2, k: 'b' },
    { id: 'cmc', n: 'SiC/SiC composite', E: 285e3, sy: 165, uts: 320, ef: 0.0089, rho: 2.8, k: 'c' }
  ];
  XS.A0 = 78.54; // mm^2, 10 mm dia
  // returns {pts:[[e,s]...], eU (strain at UTS), ef}
  XS.tensileCurve = function (m) {
    var pts = [], i;
    if (m.k === 'd') {
      var n = Math.log(m.eu / 0.002) / Math.log(m.uts / m.sy);
      for (i = 0; i <= 400; i++) { var s = m.uts * i / 400; pts.push([s / m.E + 0.002 * Math.pow(s / m.sy, n), s]); }
      var eU = pts[400][0];
      for (i = 1; i <= 120; i++) { var e = eU + (m.ef - eU) * i / 120, u = (e - eU) / (m.ef - eU); pts.push([e, m.uts - 0.2 * m.uts * u * u]); }
      return { pts: pts, eU: eU, ef: m.ef, n: n };
    }
    if (m.k === 'b') {
      var eb = m.uts / m.E;
      for (i = 0; i <= 100; i++) pts.push([eb * i / 100, m.uts * i / 100]);
      return { pts: pts, eU: eb, ef: eb };
    }
    // CMC bilinear with knee and saw-teeth
    var e1 = m.sy / m.E, k2 = (m.uts - m.sy) / (m.ef - e1);
    for (i = 0; i <= 300; i++) {
      var ee = m.ef * i / 300, lin = m.E * ee, s2 = m.sy + k2 * (ee - e1);
      // smooth knee: soft-min of the two lines
      var w = 18, sm = ee <= e1 * 0.6 ? lin : -Math.log(Math.exp(-lin / w) + Math.exp(-s2 / w)) * w;
      if (ee > e1 * 1.1) sm += 3 * Math.sin(ee * 9000) * Math.sign(Math.sin(ee * 2300));
      pts.push([ee, Math.max(0, sm)]);
    }
    return { pts: pts, eU: m.ef, ef: m.ef };
  };
  XS.sigmaAt = function (c, e) { // interpolate stress at strain e
    var p = c.pts; if (e <= 0) return 0; if (e >= p[p.length - 1][0]) return p[p.length - 1][1];
    var lo = 0, hi = p.length - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (p[mid][0] < e) lo = mid; else hi = mid; }
    var a = p[lo], b = p[hi], t = (e - a[0]) / (b[0] - a[0] || 1);
    return a[1] + (b[1] - a[1]) * t;
  };
  XS.area = function (pts, upto) { // trapezoid, MJ/m3 (MPa x strain)
    var A = 0; for (var i = 1; i < pts.length; i++) { if (upto != null && pts[i][0] > upto) break; A += (pts[i][0] - pts[i - 1][0]) * (pts[i][1] + pts[i - 1][1]) / 2; } return A;
  };
  XS.toughness = function (m) { return XS.area(XS.tensileCurve(m).pts); };

  /* ---------------- Sim B: creep, Larson-Miller ---------------- */
  XS.CREEP = [
    { id: 'sx', n: 'CMSX-4 single crystal', A: 2.394, B: 0.120, P0: 28.18, T: [800, 1150], s: [80, 600], Ts: 1600, ep: 0.004, es: 0.025, et: 0.12, sx: 1 },
    { id: 'eq', n: 'IN738-class casting', A: 2.182, B: 0.125, P0: 27.5, T: [750, 1050], s: [80, 500], Ts: 1505, ep: 0.003, es: 0.015, et: 0.04 },
    { id: 'in718', n: 'Inconel 718 (disc)', A: 2.839, B: 0.094, P0: 20.3, T: [550, 750], s: [300, 900], Ts: 1533, ep: 0.004, es: 0.025, et: 0.12 },
    { id: 'ti', n: 'Ti-6Al-4V', A: 2.699, B: 0.117, P0: 15.5, T: [300, 550], s: [150, 700], Ts: 1877, ep: 0.004, es: 0.025, et: 0.12 }
  ];
  XS.creepAlloy = function (id) { for (var i = 0; i < XS.CREEP.length; i++) if (XS.CREEP[i].id === id) return XS.CREEP[i]; return XS.CREEP[0]; };
  XS.lmP = function (a, s) { return 1000 * (a.P0 + (a.A - log10(s)) / a.B); };
  XS.lmSigma = function (a, P) { return Math.pow(10, a.A - a.B * (P / 1000 - a.P0)); };
  XS.ruptureLife = function (a, Tc, s) { return Math.pow(10, XS.lmP(a, s) / (Tc + K0) - 20); };
  XS.tempForLife = function (a, t, s) { return XS.lmP(a, s) / (20 + log10(t)) - K0; };
  XS.creepStrain = function (a, tau) { // tau = t/tr
    tau = clamp(tau, 0, 1);
    return a.ep * (1 - Math.exp(-12 * tau)) + a.es * tau + a.et * (Math.exp(7 * tau) - 1) / (Math.exp(7) - 1);
  };
  XS.timeToStrain = function (a, tr, target) { // bisection on tau
    if (XS.creepStrain(a, 1) < target) return Infinity;
    var lo = 0, hi = 1; for (var i = 0; i < 50; i++) { var m = (lo + hi) / 2; if (XS.creepStrain(a, m) < target) lo = m; else hi = m; } return hi * tr;
  };

  /* ---------------- Sim C: fatigue ---------------- */
  XS.clipLife = function (thetaDeg) { // Coffin-Manson, d=1 mm, L=6 mm
    var ea = 0.5 * (thetaDeg * Math.PI / 180) / 6;
    return { ea: ea, N: 0.5 * Math.pow(ea / 0.8, 1 / -0.6) };
  };
  XS.randn = function (rnd) { rnd = rnd || Math.random; var u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  XS.basquin = function (N) { return 1900 * Math.pow(2 * N, -0.085); };
  XS.basquinN = function (sa) { return 0.5 * Math.pow(sa / 1900, -1 / 0.085); };
  XS.TI_SL = { sf: 1900, b: -0.085, ef: 0.35, c: -0.7, E: 114e3 }; // [illustrative]
  XS.goodmanSF = function (sm, sa, se, su) { se = se || 455; su = su || 950; var d = sa / se + sm / su; return d > 0 ? 1 / d : Infinity; };
  XS.PARIS = {
    in718: { n: 'Inconel 718', C: 3.7e-12, m: 3.0, th: 8, Kc: 100 },
    ti: { n: 'Ti-6Al-4V', C: 1.0e-11, m: 3.0, th: 4, Kc: 65 }
  };
  XS.Y = 0.71;
  XS.critA = function (p, ds) { var r = p.Kc / (XS.Y * ds); return r * r / Math.PI; }; // m
  XS.dK = function (ds, a) { return XS.Y * ds * Math.sqrt(Math.PI * a); };
  XS.dadN = function (p, dk) { return dk < p.th ? 0 : p.C * Math.pow(dk, p.m); };
  // integrate a(N); returns {N, hist:[[N,a]], ac}. a0 in m
  XS.crackLife = function (p, ds, a0, aStop) {
    var ac = XS.critA(p, ds), a = a0, N = 0, hist = [[0, a0]], lim = aStop || ac, guard = 0;
    if (XS.dK(ds, a0) < p.th) return { N: Infinity, hist: hist, ac: ac, arrested: true };
    while (a < lim && guard++ < 20000) {
      var g = XS.dadN(p, XS.dK(ds, a)); var dN = 0.01 * a / g; if (a + g * dN > lim) dN = (lim - a) / g;
      // midpoint for accuracy
      var gm = XS.dadN(p, XS.dK(ds, a + 0.5 * g * dN)); a += gm * dN; N += dN; hist.push([N, a]);
    }
    return { N: N, hist: hist, ac: ac };
  };
  XS.crackClosed = function (p, ds, a0) { var ac = XS.critA(p, ds), m = p.m, k = 1 - m / 2; return (Math.pow(ac, k) - Math.pow(a0, k)) / (p.C * Math.pow(XS.Y * ds * Math.sqrt(Math.PI), m) * k); };

  /* ---------------- Sim D: gamma prime ---------------- */
  XS.Gmod = function (Tc) { return (80 - 30 * clamp(Tc - 20, 0, 1080) / 1080) * 1e9; };
  XS.bv = 0.254e-9; XS.gAPB = 0.2; XS.Mtay = 3.06;
  XS.tauCut = function (f, r, Tc) { var G_ = XS.Gmod(Tc == null ? 20 : Tc), b = XS.bv, TL = G_ * b * b / 2, g = XS.gAPB; return Math.max(0, (g / (2 * b)) * (Math.sqrt(6 * g * f * r / (Math.PI * TL)) - f)); };
  XS.tauLoop = function (f, r, Tc) { var L = 2 * r * (Math.sqrt(Math.PI / (4 * f)) - 1); return L > 0 ? XS.Gmod(Tc == null ? 20 : Tc) * XS.bv / L : Infinity; };
  XS.tauChannel = function (h, Tc) { return Math.sqrt(2 / 3) * XS.Gmod(Tc == null ? 20 : Tc) * XS.bv / h; };
  XS.precip = function (f, r, Tc) { var c = XS.tauCut(f, r, Tc), l = XS.tauLoop(f, r, Tc); return { cut: c, loop: l, op: Math.min(c, l), mode: c <= l ? 'cut' : 'loop', dSig: XS.Mtay * Math.min(c, l) }; };
  XS.ANOM = { T: [20, 400, 600, 760, 850, 950, 1050, 1150], rows: [
    { id: 'sx', n: 'CMSX-4 ⟨001⟩', v: [900, 880, 900, 980, 960, 720, 480, 280] },
    { id: 'g1', n: 'Ni₃Al, pure γ′', v: [150, 320, 500, 620, 560, 400, 250, 150] },
    { id: 'g0', n: 'Nickel, γ only', v: [350, 320, 290, 250, 210, 150, 100, 60] },
    { id: 'ti', n: 'Ti-6Al-4V', v: [880, 570, 430] },
    { id: 'in718', n: 'Inconel 718', v: [1100, 1000, 960, 740] }
  ] };
  // monotone cubic (Fritsch-Carlson)
  XS.pchip = function (xs, ys, x) {
    var n = ys.length; xs = xs.slice(0, n); if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return null;
    var i = 0; while (x > xs[i + 1]) i++;
    var d = [], m = [], k;
    for (k = 0; k < n - 1; k++) d.push((ys[k + 1] - ys[k]) / (xs[k + 1] - xs[k]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (k = 1; k < n - 1; k++) m[k] = d[k - 1] * d[k] <= 0 ? 0 : (d[k - 1] + d[k]) / 2;
    for (k = 0; k < n - 1; k++) { if (d[k] === 0) { m[k] = m[k + 1] = 0; continue; } var a = m[k] / d[k], b = m[k + 1] / d[k], s = a * a + b * b; if (s > 9) { var t = 3 / Math.sqrt(s); m[k] = t * a * d[k]; m[k + 1] = t * b * d[k]; } }
    var h = xs[i + 1] - xs[i], t2 = (x - xs[i]) / h, t3 = t2 * t2 * t2, tt = t2 * t2;
    return (2 * t3 - 3 * tt + 1) * ys[i] + (t3 - 2 * tt + t2) * h * m[i] + (-2 * t3 + 3 * tt) * ys[i + 1] + (t3 - tt) * h * m[i + 1];
  };

  /* ---------------- Sim E: casting ---------------- */
  XS.pdas = function (G_, v) { return 900 * Math.pow(G_, -0.5) * Math.pow(v, -0.25); };
  XS.castDefects = function (G_, v) { var l = XS.pdas(G_, v); return { stray: G_ / v < 0.4, freckle: l > 520, corner: v > 9, lam: l }; };
  // Mould section in mould units (x 0..100, y 0..220 up from the chill plate). Returns the open interval [l, r] at height y.
  XS.CAST_H = 220;
  XS.mould = function (y, mode) {
    var sx = mode === 'sx', c, w;
    if (y < 28) return [14, 86];
    if (y < 104) {
      if (!sx) return y < 34 ? [14 + (y - 28) * 2.3, 86 - (y - 28) * 2.3] : [28, 72];
      if (y < 36) { w = (y - 28) / 8; return [14 + 30 * w, 86 - 30 * w]; }
      c = 50 + 12 * Math.sin(2 * Math.PI * Math.min(y - 36, 56) / 28);
      if (y < 92) return [c - 6, c + 6];
      w = (y - 92) / 12; return [c - 6 - 14 * w, c + 6 + 14 * w];
    }
    if (y < 176) { w = 20 - 3.5 * (y - 104) / 72; return [50 - w, 50 + w]; }
    if (y < 186) return [10, 90];
    w = 12 + 5 * Math.abs(((y - 186) / 8.5) % 1 - 0.5) * 2; return [50 - w, 50 + w];
  };
  // Competitive growth by front tracking. Each segment is one grain's slice of the front; boundaries drift towards the
  // worse-aligned neighbour at dx/dy = min(0.6, dθ/30) (the spec's p = 0.5·dθ/15 per row), walls cut grains off.
  XS.castGrow = function (mode, G_, v, seed) {
    var s = seed || 7, rn = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    var H = XS.CAST_H, DY = 0.5, d = XS.castDefects(G_, v), grains = [], segs = [], all = [], i, y, k;
    var add = function (th, stray) { var g = { id: grains.length, th: th, stray: !!stray }; grains.push(g); return g; };
    var seg = function (g, l, r, y0) { var o = { g: g, l: l, r: r, h: [[y0, l, r]] }; all.push(o); return o; };
    var N = 60, m0 = XS.mould(0, mode);
    for (i = 0; i < N; i++) segs.push(seg(add((rn() < 0.5 ? -1 : 1) * rn() * 45), m0[0] + (m0[1] - m0[0]) * i / N, m0[0] + (m0[1] - m0[0]) * (i + 1) / N, 0));
    var alive = [N], strayYs = [], freck = [], prevM = m0;
    if (d.stray) for (k = 0; k < 3 + Math.round(clamp(0.4 - G_ / v, 0, 0.4) * 10); k++) strayYs.push(110 + rn() * 60);
    if (d.freckle) for (k = 0; k < 4; k++) { var fx = 38 + rn() * 24, fy = 115 + rn() * 30, fl = 25 + rn() * 30; for (var q = 0; q < fl; q += 2.2) freck.push([fy + q, fx + (rn() - 0.5) * 1.6]); }
    var eff = function (o) { return o.g.stray ? 0 : Math.abs(o.g.th); };
    for (y = DY; y <= H + 1e-9; y += DY) {
      var m = XS.mould(y, mode);
      for (i = 0; i < segs.length - 1; i++) { var a = segs[i], b = segs[i + 1], dr = clamp((eff(b) - eff(a)) / 30, -0.6, 0.6) + (rn() - 0.5) * 0.25, x = a.r + dr * DY; a.r = b.l = x; }
      if (segs.length) { segs[0].l = m[0]; segs[segs.length - 1].r = m[1]; }
      for (i = 0; i < segs.length; i++) { var o = segs[i]; o.l = Math.max(o.l, m[0]); o.r = Math.min(o.r, m[1]); }
      var keep = [];
      for (i = 0; i < segs.length; i++) { o = segs[i]; if (o.r - o.l < 0.05 && segs.length - (i - keep.length) > 1) { var mid = (o.l + o.r) / 2; o.h.push([y, mid, mid]); if (keep.length) keep[keep.length - 1].r = Math.max(keep[keep.length - 1].r, o.r); if (segs[i + 1]) segs[i + 1].l = keep.length ? keep[keep.length - 1].r : m[0]; } else keep.push(o); }
      segs = keep; if (segs.length) { segs[0].l = m[0]; segs[segs.length - 1].r = m[1]; }
      if (mode !== 'eq') {
        if (d.corner && y >= 176 && prevM[0] > m[0] + 3) { var cl = seg(add(20 + rn() * 25, 1), m[0], prevM[0], y), cr = seg(add(-20 - rn() * 25, 1), prevM[1], m[1], y); segs[0].l = prevM[0]; segs[segs.length - 1].r = prevM[1]; segs.unshift(cl); segs.push(cr); }
        for (k = 0; k < strayYs.length; k++) if (strayYs[k] <= y && strayYs[k] > y - DY) { var t = segs[Math.floor(rn() * segs.length)], x0 = t.l + (t.r - t.l) * (0.2 + 0.6 * rn()); var ns = seg(add((rn() < 0.5 ? -1 : 1) * (15 + rn() * 30), 1), x0, Math.min(t.r, x0 + 1), y); var rest = seg(t.g, ns.r, t.r, y); t.r = x0; var j = segs.indexOf(t); segs.splice(j + 1, 0, ns, rest); }
      }
      for (i = 0; i < segs.length; i++) segs[i].h.push([y, segs[i].l, segs[i].r]);
      var u = {}; for (i = 0; i < segs.length; i++) u[segs[i].g.id] = 1; alive.push(Object.keys(u).length); prevM = m;
    }
    var area = {}; all.forEach(function (o) { for (var j = 1; j < o.h.length; j++) if (o.h[j][0] >= 104) area[o.g.id] = (area[o.g.id] || 0) + (o.h[j][2] - o.h[j][1]) * DY; });
    var win = null; for (k in area) if (win == null || area[k] > area[win]) win = k;
    var at = function (yy) { return alive[Math.min(alive.length - 1, Math.round(yy / DY))]; };
    return { segs: all, grains: grains, alive: alive, DY: DY, at: at, freck: freck, d: d, win: win == null ? null : grains[win], counts: [N, at(mode === 'sx' ? 36 : 28), at(mode === 'sx' ? 92 : 100), at(H)], strays: grains.filter(function (g) { return g.stray; }).length };
  };

  /* ---------------- Sim F: coating stack ---------------- */
  XS.COAT = { Tg: 1650, eta: 0.35, hg: 3000, tTBC: 150e-6, kTBC: 1.5, tBC: 100e-6, kBC: 20, tm: 1.0e-3, km: 22, hc: 3000, Tc: 650 };
  XS.coatSolve = function (o) {
    var p = {}, k; for (k in XS.COAT) p[k] = XS.COAT[k]; for (k in o) if (o[k] != null) p[k] = o[k];
    var Taw = p.Tg - p.eta * (p.Tg - (p.Tc + 100));
    var R = [1 / p.hg, p.tTBC / p.kTBC, p.tBC / p.kBC, p.tm / p.km, 1 / p.hc];
    var Rt = R.reduce(function (a, b) { return a + b; }, 0), q = (Taw - p.Tc) / Rt;
    var T = [Taw]; for (var i = 0; i < R.length; i++) T.push(T[i] - q * R[i]);
    // T: [Taw, TBC surface, TBC/BC interface, BC/metal interface (metal surface), metal cold face, coolant]
    return { q: q, Taw: Taw, Tsurf: T[1], Tbc: T[2], Tmetal: T[3], Tcold: T[4], Tc: p.Tc, dTBC: T[1] - T[2], T: T, p: p };
  };
  XS.kp = function (Tc) { var T = Tc + K0; return 8e-18 * Math.exp(-(300000 / 8.314) * (1 / T - 1 / 1373)); };
  XS.tgoThick = function (Tc, hours) { return Math.sqrt(XS.kp(Tc) * hours * 3600); }; // m
  XS.tgoLife = function (Tc, hcrit) { hcrit = hcrit || 6e-6; return hcrit * hcrit / XS.kp(Tc) / 3600; }; // hours

  /* ---------------- Sim G: selection data (§6.1) ---------------- */
  XS.MATS = [
    { id: 'al', n: 'Aluminium 2024/7075', f: 'Aluminium', rho: 2.8, E: 72, s: 450, K: 28, Tmax: 150, cost: 1, sT: [[20, 450], [150, 380], [250, 150]] },
    { id: 'cfrp', n: 'Carbon/epoxy laminate', f: 'Composite', rho: 1.6, E: 60, s: 600, K: 20, Tmax: 150, cost: 6, sT: [[20, 600], [120, 520], [180, 250]], burn: 1 },
    { id: 'aramid', n: 'Aramid (Kevlar) wrap', f: 'Composite', rho: 1.44, E: 30, s: 500, K: null, Tmax: 160, cost: 4, sT: [], burn: 1 },
    { id: 'ti64', n: 'Ti-6Al-4V', f: 'Titanium', rho: 4.43, E: 114, s: 880, K: 65, Tmax: 350, cost: 5, sT: [[20, 880], [300, 620], [400, 570], [500, 480]], fire: 1 },
    { id: 'ti6242', n: 'Ti-6Al-2Sn-4Zr-2Mo', f: 'Titanium', rho: 4.54, E: 114, s: 950, K: 60, Tmax: 540, cost: 6, sT: [[20, 950], [400, 650], [540, 560]], fire: 1 },
    { id: 'tial', n: 'γ-TiAl', f: 'Titanium', rho: 3.97, E: 160, s: 400, K: 20, Tmax: 750, cost: 12, sT: [[20, 400], [700, 380], [800, 330]] },
    { id: 'steel', n: 'High-strength steel', f: 'Steel', rho: 7.9, E: 205, s: 1500, K: 80, Tmax: 400, cost: 2, sT: [[20, 1500], [400, 1200], [550, 700]] },
    { id: 'in718', n: 'Inconel 718', f: 'Nickel', rho: 8.19, E: 200, s: 1100, K: 100, Tmax: 650, cost: 6, sT: [[20, 1100], [650, 950], [760, 740], [850, 350]] },
    { id: 'pm', n: 'Powder nickel disc alloy', f: 'Nickel', rho: 8.3, E: 215, s: 1150, K: 100, Tmax: 730, cost: 15, sT: [[20, 1150], [650, 1050], [760, 950], [850, 600]] },
    { id: 'in738', n: 'Cast nickel (IN738 class)', f: 'Nickel', rho: 8.1, E: 200, s: 900, K: 60, Tmax: 950, cost: 10, sT: [[20, 900], [760, 800], [900, 550], [1000, 300]] },
    { id: 'sx', n: 'Single-crystal nickel (CMSX-4)', f: 'Nickel', rho: 8.7, E: 127, s: 900, K: 60, Tmax: 1100, cost: 40, sT: [[20, 900], [400, 880], [600, 900], [760, 980], [850, 960], [950, 720], [1050, 480], [1150, 280]] },
    { id: 'co', n: 'Cobalt sheet alloy (Haynes 188)', f: 'Nickel', rho: 8.98, E: 232, s: 480, K: null, Tmax: 1100, cost: 12, sT: [[20, 480], [800, 290], [1000, 130]] },
    { id: 'cmc', n: 'SiC/SiC CMC', f: 'Ceramic', rho: 2.8, E: 285, s: 165, K: 25, Tmax: 1300, cost: 60, sT: [[20, 320], [1200, 300], [1300, 250]] },
    { id: 'sic', n: 'Monolithic SiC', f: 'Ceramic', rho: 3.2, E: 410, s: 300, K: 4, Tmax: 1400, cost: 8, sT: [[20, 300], [1300, 300]] }
  ];
  XS.strengthAt = function (m, T) { var p = m.sT; if (!p.length) return null; if (T < p[0][0]) return p[0][1]; for (var i = 1; i < p.length; i++) if (T <= p[i][0]) { var t = (T - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[i - 1][1] + t * (p[i][1] - p[i - 1][1]); } return null; };
  XS.INDEX = { tie: { n: 'Tie in tension', p: 's', e: 1 }, beam: { n: 'Beam in bending', p: 's', e: 2 / 3 }, plate: { n: 'Plate in bending', p: 's', e: 1 / 2 }, tieE: { n: 'Stiff tie', p: 'E', e: 1 }, beamE: { n: 'Stiff beam', p: 'E', e: 1 / 2 }, plateE: { n: 'Stiff plate', p: 'E', e: 1 / 3 } };
  XS.index = function (m, key) { var d = XS.INDEX[key]; return Math.pow(m[d.p], d.e) / m.rho; };

  /* ---------------- Sim H: NDT ---------------- */
  XS.POD = { fpi: [0.8, 0.35], ec: [0.4, 0.30], ut: [0.6, 0.35] };
  XS.pod = function (a, a50, s) { return 1 / (1 + Math.exp(-(Math.log(a) - Math.log(a50)) / s)); };
  XS.a90 = function (a50, s) { return Math.exp(Math.log(a50) + s * Math.log(9)); };
  XS.skin = function (fHz, sig) { return 1 / Math.sqrt(Math.PI * fHz * 4e-7 * Math.PI * sig); };

  /* ---------------- minis ---------------- */
  XS.hallPetch = function (dUm, s0, k) { return (s0 == null ? 700 : s0) + (k == null ? 0.75 : k) / Math.sqrt(dUm * 1e-6); };
  XS.amEnergy = function (P, v, h, t) { return P / (v * (h || 0.11) * (t || 0.04)); };
  XS.amRegime = function (P, v) { var E = XS.amEnergy(P, v); if (v > 1500 && P > 300) return 'balling'; if (E < 45) return 'lof'; if (E > 110) return 'keyhole'; return 'good'; };
  XS.gReg = function (x, T, Om) { var R = 8.314; if (x <= 0 || x >= 1) return 0; return Om * x * (1 - x) + R * T * (x * Math.log(x) + (1 - x) * Math.log(1 - x)); };
  XS.gapComp = function (T, Om) { // symmetric regular solution: solve ln((1-x)/x) = Om(1-2x)/(RT)
    var R = 8.314; if (T >= Om / (2 * R)) return null; var lo = 1e-12, hi = 0.5 - 1e-9;
    for (var i = 0; i < 80; i++) { var x = (lo + hi) / 2, f = Math.log((1 - x) / x) - Om * (1 - 2 * x) / (R * T); if (f > 0) lo = x; else hi = x; } return lo;
  };
  XS.EL = { Ni: [58.69, 8.90, 0.717], Co: [58.93, 8.90, 0.777], Cr: [52.00, 7.19, 1.142], Mo: [95.95, 10.28, 1.550], W: [183.84, 19.25, 1.655], Re: [186.21, 21.02, 1.267], Ta: [180.95, 16.65, 2.224], Al: [26.98, 2.70, 1.900], Ti: [47.87, 4.51, 2.271], Hf: [178.49, 13.31, 3.02] };
  XS.ALLOYS = { cmsx4: { Cr: 6.5, Co: 9.6, Mo: 0.6, W: 6.4, Ta: 6.5, Re: 3.0, Al: 5.6, Ti: 1.0, Hf: 0.1 }, pwa1484: { Cr: 5, Co: 10, Mo: 2, W: 6, Ta: 8.7, Re: 3, Al: 5.6, Ti: 0, Hf: 0.1 } };
  XS.alloyDesign = function (w) {
    var k, tot = 0, ww = {}; for (k in w) { ww[k] = w[k]; tot += w[k]; } ww.Ni = 100 - tot;
    var inv = 0, mol = 0, at = {}; for (k in ww) { var e = XS.EL[k]; if (!e) continue; inv += ww[k] / 100 / e[1]; mol += ww[k] / e[0]; }
    for (k in ww) if (XS.EL[k]) at[k] = (ww[k] / XS.EL[k][0]) / mol;
    var rho = 1.055 / inv, gp = clamp(((at.Al || 0) + (at.Ti || 0) + (at.Ta || 0)) * 100 - 3.5, 0, 1e9) / 18; gp = clamp(gp, 0, 0.8);
    var merit = gp * (1 + 0.12 * (ww.Re || 0) + 0.04 * (ww.W || 0) + 0.05 * (ww.Mo || 0) + 0.03 * (ww.Ta || 0));
    var Md = 0; for (k in at) Md += at[k] * XS.EL[k][2];
    var ox = clamp(((ww.Al || 0) - 4) / 2.5 * 0.6 + (ww.Cr || 0) / 12 * 0.4, 0, 1);
    var cost = (ww.Re || 0) * 10 + (ww.Ta || 0) * 1.6 + (ww.Co || 0) * 0.5 + (ww.W || 0) * 0.3 + ww.Ni * 0.15;
    return { rho: rho, gp: gp, merit: merit, Md: Md, ox: ox, cost: cost, at: at, Ni: ww.Ni };
  };
  XS.mdNoHf = function (w) { var c = {}; for (var k in w) if (k !== 'Hf') c[k] = w[k]; return c; };
  XS.containment = function (m, v) { return 0.5 * m * v * v; };
  XS.carSpeed = function (E, mcar) { return Math.sqrt(2 * E / (mcar || 1500)) * 3.6; };
  XS.bladeStress = function (rho, rpm, rh, rt) { var w = rpm * 2 * Math.PI / 60; return rho * w * w * (rt * rt - rh * rh) / 2 / 1e6; };
  XS.ruleMix = function (Vf, Ef, Em) { return { E1: Vf * Ef + (1 - Vf) * Em, E2: 1 / (Vf / Ef + (1 - Vf) / Em) }; };

  if (typeof module !== 'undefined' && module.exports) module.exports = XS; else G.XS = XS;
})(typeof window !== 'undefined' ? window : this);
