/* ================================================================
   PHYS: pure physics library for Module S (no DOM). One function per
   formula in the spec. Units SI unless the name says otherwise.
   ================================================================ */
const PHYS = (() => {
  const PI = Math.PI, G = 9.81;
  const W = rpm => rpm * 2 * PI / 60;
  const RPM = w => w * 60 / (2 * PI);
  const MAT = {
    ti64: { key: 'ti64', name: 'Ti-6Al-4V', long: 'Ti-6Al-4V (fan and compressor)', short: 'Titanium', rho: 4430, E: 114e9, ys: 880e6, uts: 950e6, tone: '#8e8880' },
    in718: { key: 'in718', name: 'Inconel 718', long: 'Inconel 718 (discs to about 650 C)', short: 'Nickel', rho: 8190, E: 200e9, ys: 1100e6, uts: 1375e6, tone: '#a49a8a' },
    steel: { key: 'steel', name: 'High-strength steel', long: 'High-strength steel (shafts)', short: 'Steel', rho: 7850, E: 205e9, ys: 950e6, uts: 1100e6, tone: '#5c5f66' },
    al7075: { key: 'al7075', name: 'Aluminium 7075-T6', long: 'Aluminium 7075-T6', short: 'Aluminium', rho: 2810, E: 72e9, ys: 505e6, uts: 570e6, tone: '#c9c4bb' },
    cfrp: { key: 'cfrp', name: 'Carbon fibre', long: 'Carbon fibre, hoop-wound (along fibres)', short: 'Carbon', rho: 1600, E: 140e9, ys: null, uts: 1500e6, tone: '#3a3d42' }
  };
  const MATKEYS = ['ti64', 'in718', 'steel', 'al7075', 'cfrp'];

  /* ---------- s1 centrifugal ---------- */
  const pull = (m, r, rpm) => m * r * W(rpm) ** 2;                          // N
  const tonnes = F => F / 9810;
  const ringStress = (rho, v) => rho * v * v;                                  // Pa
  const ringStressR = (rho, rpm, r /* , t ignored on purpose */) => rho * (W(rpm) * r) ** 2;
  const burstRim = (uts, rho) => Math.sqrt(uts / rho);                         // m/s
  const bladeRoot = (rho, rpm, rh, rt, k) => { const L = rt - rh, w2 = W(rpm) ** 2; return rho * w2 * L * (rh * (1 + k) / 2 + L * (1 + 2 * k) / 6); };
  const bladeSpan = (rho, rpm, rh, rt, k, n) => {   // numeric sigma(r) = rho w^2 / A(r) * int_r^rt A r dr, n points
    n = n || 100; const L = rt - rh, w2 = W(rpm) ** 2, A = r => 1 - (1 - k) * (r - rh) / L, out = [];
    for (let i = 0; i < n; i++) {
      const r = rh + L * i / (n - 1); const m = 40, h = (rt - r) / m; let s = 0;
      for (let j = 0; j <= m; j++) { const x = r + j * h, f = A(x) * x; s += f * (j === 0 || j === m ? 1 : j % 2 ? 4 : 2); }
      s *= h / 3; out.push([r, rho * w2 * s / A(r)]);
    }
    return out;
  };
  const NU = 0.3, C3 = (3 + NU) / 8, C13 = (1 + 3 * NU) / (3 + NU);
  const discCentreCoef = () => (3 + NU) / 8;
  const discPinholeCoef = () => (3 + NU) / 4;
  // annulus stresses (a = bore, 0 = solid), rim load sRim (Pa)
  function discSr(rho, w, a, b, r, sRim) {
    let s = a > 0 ? C3 * rho * w * w * (a * a + b * b - a * a * b * b / (r * r) - r * r) : C3 * rho * w * w * (b * b - r * r);
    if (sRim) s += a > 0 ? sRim * b * b / (b * b - a * a) * (1 - a * a / (r * r)) : sRim;
    return s;
  }
  function discSt(rho, w, a, b, r, sRim) {
    let s = a > 0 ? C3 * rho * w * w * (a * a + b * b + a * a * b * b / (r * r) - C13 * r * r) : C3 * rho * w * w * (b * b - C13 * r * r);
    if (sRim) s += a > 0 ? sRim * b * b / (b * b - a * a) * (1 + a * a / (r * r)) : sRim;
    return s;
  }
  const discAvg = (rho, w, a, b, sRim) => rho * w * w * (a * a + a * b + b * b) / 3 + (sRim ? sRim * b / (b - a) : 0);
  function disc(matKey, rpm, a, b, sRimMPa) {
    const M = MAT[matKey], w = W(rpm), sR = (sRimMPa || 0) * 1e6;
    const rIn = a > 0 ? a : 0;
    const bore = a > 0 ? discSt(M.rho, w, a, b, a, sR) : discSt(M.rho, w, 0, b, 0, sR);
    const rim = discSt(M.rho, w, a, b, b, sR);
    const avg = discAvg(M.rho, w, a, b, sR);
    // burst: average hoop = UTS. avg = c1 w^2 + c0  -> w = sqrt((uts - c0)/c1)
    const c1 = M.rho * (a * a + a * b + b * b) / 3, c0 = sR ? sR * b / (b - a) : 0;
    const wb = M.uts > c0 ? Math.sqrt((M.uts - c0) / c1) : 0;
    return { v: w * b, bore, rim, avg, burstRpm: RPM(wb), margin: RPM(wb) / rpm, rIn };
  }

  /* ---------- s2 FE spinning bar ---------- */
  const GP3 = [[-Math.sqrt(.6), 5 / 9], [0, 8 / 9], [Math.sqrt(.6), 5 / 9]];
  function solveDense(A, b) {
    const n = b.length; A = A.map(r => r.slice()); b = b.slice();
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
      for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; if (!f) continue; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
    }
    const x = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k]; x[r] = s / A[r][r]; }
    return x;
  }
  const FEB = { mat: 'ti64', rpm: 5175, rh: .25, rt: .775, A0: 6e-4 };   // A0: a real 6 cm² blade root
  function feExact(k, rpm) {
    const M = MAT[FEB.mat], w2 = W(rpm || FEB.rpm) ** 2, rh = FEB.rh, rt = FEB.rt, L = rt - rh;
    const A = r => 1 - (1 - k) * (r - rh) / L;
    const root = bladeRoot(M.rho, rpm || FEB.rpm, rh, rt, k);
    const sig = r => { const m = 64, h = (rt - r) / m; let s = 0; for (let j = 0; j <= m; j++) { const x = r + j * h; s += A(x) * x * (j === 0 || j === m ? 1 : j % 2 ? 4 : 2); } return M.rho * w2 * s * h / 3 / A(r); };
    let tip;
    if (k === 1) tip = M.rho * w2 / (2 * M.E) * (rt * rt * L - (rt ** 3 - rh ** 3) / 3);
    else { const m = 400, h = L / m; let s = 0; for (let j = 0; j <= m; j++) s += sig(rh + j * h) * (j === 0 || j === m ? 1 : j % 2 ? 4 : 2); tip = s * h / 3 / M.E; }
    return { root, tip, sig, A };
  }
  function fe(n, quad, k, rpm) {
    k = k == null ? 1 : k; rpm = rpm || FEB.rpm;
    const M = MAT[FEB.mat], w2 = W(rpm) ** 2, rh = FEB.rh, rt = FEB.rt, L = rt - rh, E = M.E;
    const A = r => 1 - (1 - k) * (r - rh) / L;   // unit root area
    const h = L / n, p = quad ? 2 : 1, N = n * p + 1;
    const K = Array.from({ length: N }, () => new Array(N).fill(0)), f = new Array(N).fill(0);
    let total = 0;
    for (let e = 0; e < n; e++) {
      const r1 = rh + e * h;
      for (const [xi, wt] of GP3) {
        const s = (xi + 1) / 2, r = r1 + s * h, J = h / 2, Ar = A(r), q = M.rho * w2 * r * Ar;
        let Nf, dN;
        if (!quad) { Nf = [1 - s, s]; dN = [-1 / h, 1 / h]; }
        else { Nf = [2 * (s - .5) * (s - 1), 4 * s * (1 - s), 2 * s * (s - .5)]; dN = [(4 * s - 3) / h, (4 - 8 * s) / h, (4 * s - 1) / h]; }
        for (let i = 0; i <= p; i++) {
          f[e * p + i] += Nf[i] * q * J * wt;
          for (let j = 0; j <= p; j++) K[e * p + i][e * p + j] += E * Ar * dN[i] * dN[j] * J * wt;
        }
        total += q * J * wt;
      }
    }
    // fix node 0
    const Kr = K.slice(1).map(r => r.slice(1)), fr = f.slice(1);
    const ur = solveDense(Kr, fr), u = [0].concat(ur);
    let reaction = -f[0]; for (let j = 1; j < N; j++) reaction += K[0][j] * u[j];
    // element stresses
    const stress = []; // [r, sigma] pairs for plotting
    let rootS;
    for (let e = 0; e < n; e++) {
      const r1 = rh + e * h;
      if (!quad) { const s = E * (u[e + 1] - u[e]) / h; stress.push([r1, s], [r1 + h, s]); if (!e) rootS = s; }
      else {
        const u0 = u[2 * e], u1 = u[2 * e + 1], u2 = u[2 * e + 2];
        const d = s => E * (u0 * (4 * s - 3) + u1 * (4 - 8 * s) + u2 * (4 * s - 1)) / h;
        stress.push([r1, d(0)], [r1 + h, d(1)]); if (!e) rootS = d(0);
      }
    }
    const ex = feExact(k, rpm);
    return { n, quad, u, tip: u[N - 1], root: rootS, stress, reaction: -reaction, total, rN: -reaction * FEB.A0, tN: total * FEB.A0, exact: ex, errRoot: (rootS - ex.root) / ex.root, errTip: (u[N - 1] - ex.tip) / ex.tip };
  }

  /* ---------- s3 fatigue ---------- */
  const FAT = {
    ti64: { name: 'Ti-6Al-4V', se: 500, uts: 950, ys: 880, A: 1497, b: -0.068 },
    in718: { name: 'IN718', se: 480, uts: 1375, ys: 1100, A: 1750, b: -0.080 }
  };
  const basquinN = (sar, A, b) => Math.pow(sar / A, 1 / b);
  const goodmanAllow = (sm, se, uts) => se * (1 - sm / uts);
  const goodmanEq = (sa, sm, uts) => sm >= uts ? Infinity : sa / (1 - sm / uts);
  function fatigueLife(key, sm, sa) { const F = FAT[key]; const sar = goodmanEq(sa, sm, F.uts); const N = sar === Infinity ? 0 : basquinN(sar, F.A, F.b); const allow = goodmanAllow(sm, F.se, F.uts); return { sar, N: Math.min(N, 1e20), allow, sf: allow > 0 ? allow / sa : 0, yields: sa + sm >= F.ys }; }
  function miner(rows, key) { let D = 0; const parts = rows.map(r => { const N = basquinN(r.sar, FAT[key || 'ti64'].A, FAT[key || 'ti64'].b); const d = r.n / N; D += d; return d; }); return { D, flights: 1 / D, shares: parts.map(d => d / D) }; }

  /* ---------- s4 creep ---------- */
  const lmP = sMPa => 1000 * (46.6 - 7.7 * Math.log10(sMPa));
  const lmLife = (TC, sMPa, C) => Math.pow(10, lmP(sMPa) / (TC + 273.15) - (C || 20));
  function flightDamage(rows) { let D = 0; const d = rows.map(r => { const x = r.h / lmLife(r.T, r.s); D += x; return x; }); return { D, flights: 1 / D, shares: d.map(x => x / D) }; }

  /* ---------- s5 Campbell ---------- */
  const modeF = (f0, S, rpm, scale) => Math.sqrt((f0 * (scale || 1)) ** 2 + S * (rpm / 60) ** 2);
  const crossRpm = (f0, S, n) => n * n > S ? 60 * f0 / Math.sqrt(n * n - S) : Infinity;
  const MODES = [{ id: '1F', f0: 110, S: 2.5, g: 1 }, { id: '1T', f0: 320, S: .3, g: .4 }, { id: '2F', f0: 410, S: 6.0, g: .3 }];
  const EXC = {
    clean: { 1: .2, 2: .6, 3: .5, 4: .3, 5: .2, 6: .1, 7: .1, 8: .1, 9: .1, 10: .1 },
    struts: { 1: .2, 2: .6, 3: .5, 4: .3, 5: 1.0, 6: .1, 7: .1, 8: .1, 9: .1, 10: .1 },
    xwind: { 1: .2, 2: 1.0, 3: .8, 4: .3, 5: .2, 6: .1, 7: .1, 8: .1, 9: .1, 10: .1 }
  };
  function bladeResponse(rpm, scale, zeta, exc) {
    const Wr = rpm / 60; let X = 0, best = { v: 0 };
    MODES.forEach(m => { const fm = modeF(m.f0, m.S, rpm, scale); for (let n = 1; n <= 10; n++) { const r = n * Wr / fm; const t = exc[n] * m.g / Math.sqrt((1 - r * r) ** 2 + (2 * zeta * r) ** 2); X += t; if (t > best.v) best = { v: t, mode: m.id, n }; } });
    return { X, disp: X / (X + 20), dom: best };
  }

  /* ---------- s6 Jeffcott ---------- */
  const jeffA = (r, z) => r * r / Math.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2);
  const jeffPhase = (r, z) => Math.atan2(2 * z * r, 1 - r * r) * 180 / PI;
  const jeffPeakR = z => 1 / Math.sqrt(1 - 2 * z * z);
  const unbalanceF = (mu, ru, rpm) => mu * ru * W(rpm) ** 2;
  // nondimensional run-up: x'' + 2z x' + x = r^2 cos th + a sin th, etc. Returns peak and r at peak.
  function runUp(alpha, z, r0, r1, dt, trace) {
    r0 = r0 == null ? 0 : r0; r1 = r1 == null ? 2.2 : r1; dt = dt || 0.02;
    let s = [0, 0, 0, 0, 0, r0]; // x, x', y, y', th, r
    const der = s => { const r = s[5], th = s[4], c = Math.cos(th), sn = Math.sin(th); return [s[1], -2 * z * s[1] - s[0] + r * r * c + alpha * sn, s[3], -2 * z * s[3] - s[2] + r * r * sn - alpha * c, r, alpha]; };
    let peak = 0, rPk = 0; const out = trace ? [] : null; let k = 0;
    while (s[5] < r1) {
      const k1 = der(s), s2 = s.map((v, i) => v + dt / 2 * k1[i]), k2 = der(s2), s3 = s.map((v, i) => v + dt / 2 * k2[i]), k3 = der(s3), s4 = s.map((v, i) => v + dt * k3[i]), k4 = der(s4);
      s = s.map((v, i) => v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      const A = Math.hypot(s[0], s[2]); if (A > peak) { peak = A; rPk = s[5]; }
      if (out && (k++ % 8 === 0)) out.push([s[5], A]);
    }
    return { peak, rPk, trace: out };
  }
  const sagRpm = (m, k) => { const sag = m * G / k; return { sagMM: sag * 1000, rpm: RPM(Math.sqrt(k / m)), rule: 946 / Math.sqrt(sag * 1000) }; };
  const JR = { m: 50, k: 8.773e6 }; // 4,000 rpm
  const wn = () => Math.sqrt(JR.k / JR.m);
  function multiMode(rpm, eMicrons) {
    const M = [[2400, .08, 1], [4200, .08, .7], [13000, .02, 1]];
    const parts = M.map(([c, z, wgt]) => wgt * jeffA(rpm / c, z) * eMicrons);
    return { A: parts.reduce((a, b) => a + b, 0), parts };
  }

  /* ---------- s7 bearings, dampers, seals ---------- */
  const sfd = (clMM, o) => { o = o || {}; const mu = o.mu || .005, R = o.R || .08, L = o.L || .03, eps = o.eps == null ? .3 : o.eps, cl = clMM / 1000; return PI * mu * R * L ** 3 / (2 * cl ** 3 * Math.pow(1 - eps * eps, 1.5)); };
  // damper rotor model. mode: 'rigid' | 'cage' | 'film'
  function damperX(rpm, mode, clMM) {
    const k = JR.k, m = JR.m, wn_ = Math.sqrt(k / m), w = W(rpm), r = w / wn_, z0 = .02;
    let kr = 1, ki = 0;
    if (mode !== 'rigid') {
      const ks = .5 * k, c = mode === 'film' ? sfd(clMM) : 0;
      // k_eq/k = (ks + i w c)/(k + ks + i w c)
      const ar = ks, ai = w * c, br = k + ks, bi = w * c, d = br * br + bi * bi;
      kr = (ar * br + ai * bi) / d; ki = (ai * br - ar * bi) / d;
    }
    const den = Math.hypot(kr - r * r, ki + 2 * z0 * r);
    const X = r * r / den;
    return { X, keq: Math.hypot(kr, ki) };
  }
  function damperPeak(mode, clMM) {
    let best = 0, at = 0;
    for (let rpm = 50; rpm <= 10000; rpm += 10) { const x = damperX(rpm, mode, clMM).X; if (x > best) { best = x; at = rpm; } }
    let lo = Math.max(1, at - 10), hi = at + 10;
    for (let i = 0; i < 40; i++) { const a = lo + (hi - lo) * .382, b = lo + (hi - lo) * .618; if (damperX(a, mode, clMM).X > damperX(b, mode, clMM).X) hi = b; else lo = a; }
    const r = (lo + hi) / 2; return { X: damperX(r, mode, clMM).X, rpm: r };
  }
  const L10 = (C, P, roller) => Math.pow(C / P, roller ? 10 / 3 : 3);
  const L10h = (C, P, roller, rpm) => L10(C, P, roller) * 1e6 / (rpm * 60);
  const thermalGrowth = (L, dT, alpha) => (alpha || 12e-6) * L * dT;
  function martin(fins, clMM, pr, o) { o = o || {}; const D = o.D || .3, p0 = o.p0 || 10e5, T0 = o.T0 || 700, K = o.K || .7, R = 287; const A = PI * D * clMM / 1000, x = 1 / pr; return K * A * p0 / Math.sqrt(R * T0) * Math.sqrt((1 - x * x) / (fins - Math.log(x))); }

  /* ---------- s8 oil ---------- */
  function oil(o) {
    const n = o.n, mf = o.fuel, Tf = o.Tf == null ? 5 : o.Tf, e = .75, cpo = 2000, cpf = 2100;
    const mo = .6 * n, Q = (10 + 80 * Math.pow(n, 2.5)) * 1000;
    const Qa = o.air ? .6 * Q : 0, Qf = Q - Qa;
    const Co = mo * cpo, Cf = mf * cpf, Cmin = Math.min(Co, Cf);
    const dHot = Qf / (e * Cmin);             // fuel-cooler oil inlet minus fuel in
    const Tin = Tf + dHot;                     // oil into the fuel cooler
    const Tscav = Tin + Qa / Co;              // oil leaving the sumps
    const Tcold = Tin - Qf / Co;               // oil leaving the fuel cooler, to the bearings
    const fuelOut = Tf + Qf / Cf;
    const clog = o.clog || 0, dP = .4 * (mo / .6) / Math.pow(1 - clog, 2);
    return { Q: Q / 1000, Qair: Qa / 1000, mo, dHot, Tin, Tscav, Tcold, fuelOut, fuelRise: Qf / Cf, dP };
  }
  const PHASES = { to: { n: 1.0, fuel: 1.2, name: 'Take-off' }, cr: { n: .9, fuel: .45, name: 'Cruise' }, di: { n: .65, fuel: .12, name: 'Descent idle' }, gi: { n: .6, fuel: .10, name: 'Ground idle' } };

  /* ---------- s9 gears ---------- */
  function gear(o) {
    const Zs = o.Zs, Zp = o.Zp, Zr = Zs + 2 * Zp, N = o.N, star = o.mode !== 'planetary';
    const ratio = star ? Zr / Zs : 1 + Zr / Zs;
    const inRpm = o.rpm, outRpm = inRpm / ratio, dir = star ? -1 : 1;
    const P = (o.MW || 22) * 1e6, eta = (o.eff || 99.5) / 100;
    const Tin = P / W(inRpm), Tout = P * eta / W(outRpm);
    const heat = P * (1 - eta);
    const wc = star ? 0 : inRpm / ratio;
    const mesh = Zs * (inRpm - wc) / 60;
    const assembles = (Zs + Zr) % N === 0;
    const clash = !((Zs + Zp) * Math.sin(PI / N) > Zp + 2);
    let suggest = null; for (let n = 3; n <= 7; n++) if ((Zs + Zr) % n === 0 && (Zs + Zp) * Math.sin(PI / n) > Zp + 2) suggest = suggest == null || Math.abs(n - N) < Math.abs(suggest - N) ? n : suggest;
    const planetSpin = star ? -inRpm * Zs / Zp : -(inRpm - wc) * Zs / Zp; // relative to carrier
    return { Zs, Zp, Zr, N, ratio, outRpm, dir, Tin, Tout, heat, mesh, assembles, clash, suggest, wc, planetSpin, star };
  }
  const fanTip = (rpm, D) => PI * (D || 2.06) * rpm / 60;

  /* ---------- s10 containment and birds ---------- */
  const CASE = { ti: { k: 8.6e-4, rho: 4430, name: 'Titanium hardwall' }, al: { k: 4.0e-4, rho: 2800, name: 'Aluminium hardwall' }, kev: { k: .009, rho: 1440, name: 'Kevlar-wrapped softwall' } };
  function bladeOff(o) {
    const m = o.m == null ? 15 : o.m, rpm = o.rpm, rcg = 1.0, R = 1.30, w = W(rpm), v = w * rcg;
    const KE = .5 * m * v * v / 1e6, share = 1 - (rcg / R) ** 2, Ein = KE * share;
    const dist = Math.sqrt(R * R - rcg * rcg), tms = dist / v * 1000, ang = w * dist / v * 180 / PI;
    const F = m * rcg * w * w;
    const t = o.t, c = CASE[o.type || 'ti'];
    const cap = o.type === 'kev' ? .01 + c.k * t : c.k * t * t;
    const mass = o.type === 'kev' ? c.rho * 5.72 * t / 1000 + 80 : c.rho * 5.72 * t / 1000;
    const need = o.type === 'kev' ? (Ein - .01) / c.k : Math.sqrt(Ein / c.k);
    // contained up to rpm (demand ~ w^2)
    const capRpm = rpm * Math.sqrt(cap / Ein);
    return { v, KE, share, Ein, tms, ang, F, cap, mass, need, contained: cap >= Ein, capRpm, carKmh: Math.sqrt(2 * KE * 1e6 / 1500) * 3.6 };
  }
  function bird(o) {
    const m = o.m, V = o.V, N = o.N, rps = o.rpm / 60, w = W(o.rpm);
    const D = Math.pow(2 * m / (950 * PI), 1 / 3), Lb = 2 * D;
    const slice = V / (N * rps), slices = Math.ceil(Lb / slice - 1e-9), msl = m * Math.min(1, slice / Lb);
    const vrel = Math.sqrt(V * V + (w * .9) ** 2), p = .5 * 950 * vrel * vrel, F = msl * vrel * vrel / D;
    return { D, L: Lb, slice, slices, msl, vrel, p, F };
  }

  /* ---------- s11 fracture ---------- */
  const PARIS = { ti64: { name: 'Ti-6Al-4V', C: 1e-11, m: 3.0, th: 4, KIc: 55 }, in718: { name: 'IN718', C: 4e-12, m: 3.2, th: 8, KIc: 100 } };
  const Kfac = (Y, s, a) => Y * s * Math.sqrt(PI * a);
  const aCrit = (KIc, Y, s) => (KIc / (Y * s)) ** 2 / PI;
  function parisN(a0, a1, C, m, Y, ds) { const q = 1 - m / 2; return (Math.pow(a1, q) - Math.pow(a0, q)) / (C * Math.pow(Y * ds * Math.sqrt(PI), m) * q); }
  function parisA(N, a0, C, m, Y, ds) { const q = 1 - m / 2; const v = Math.pow(a0, q) + N * C * Math.pow(Y * ds * Math.sqrt(PI), m) * q; return v > 0 ? Math.pow(v, 1 / q) : Infinity; }
  function crack(o) {
    const P = PARIS[o.mat || 'ti64'], Y = o.Y || .71, ds = o.ds, a0 = o.a0 / 1000, C = o.C || P.C, KIc = o.KIc || P.KIc;
    const ac = aCrit(KIc, Y, ds), dK0 = Kfac(Y, ds, a0);
    const below = dK0 < P.th;
    const N = below ? Infinity : parisN(a0, ac, C, P.m, Y, ds);
    const n1 = parisN(a0, Math.max(a0, .001), C, P.m, Y, ds), n2 = parisN(a0, Math.max(a0, .002), C, P.m, Y, ds);
    const ath = (P.th / (Y * ds)) ** 2 / PI;
    return { ac, N, dK0, below, ath, share1: n1 / N, share2: n2 / N, a: n => parisA(n, a0, C, P.m, Y, ds), C, m: P.m, Y, ds, a0, KIc };
  }

  /* ---------- s12 Monte Carlo ---------- */
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(rnd) { let s = 0; return () => { if (s) { const v = s; s = 0; return v; } let u = 0, v = 0; while (u === 0) u = rnd(); v = rnd(); const R = Math.sqrt(-2 * Math.log(u)); s = R * Math.sin(2 * PI * v); return R * Math.cos(2 * PI * v); }; }
  const MC0 = { a0: .4e-3, sa: .35, C: 1e-11, sC: .30, s: 500, ss: .05, m: 3, Y: .71, KIc: 55 };
  function mcLife(a0, C, s) { const ac = aCrit(MC0.KIc, MC0.Y, s); if (a0 >= ac) return 1; return parisN(a0, ac, C, MC0.m, MC0.Y, s); }
  function mcSample(n, o, seed, out) {
    o = Object.assign({}, MC0, o || {}); const g = gauss(mulberry32(seed >>> 0)); out = out || new Float64Array(n);
    for (let i = 0; i < n; i++) { const a0 = o.a0 * Math.exp(o.sa * g()), C = o.C * Math.exp(o.sC * g()), s = o.s * (1 + o.ss * g()); out[i] = mcLife(a0, C, s); }
    return out;
  }
  function quantile(sorted, p) { const i = p * (sorted.length - 1), lo = Math.floor(i), hi = Math.ceil(i); return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo); }
  function mcStats(arr) {
    const s = Float64Array.from(arr).sort(); let m = 0, l = 0, l2 = 0; for (let i = 0; i < s.length; i++) { m += s[i]; const q = Math.log10(s[i]); l += q; l2 += q * q; }
    const n = s.length; m /= n; l /= n; const sd = Math.sqrt(Math.max(0, l2 / n - l * l));
    return { median: quantile(s, .5), mean: m, b10: quantile(s, .1), b01: quantile(s, .001), sdlog: sd, sorted: s };
  }
  const POD = a => 1 / (1 + Math.pow(.4e-3 / a, 4));

  /* ---------- s13 mistuning ---------- */
  const PAT = [0.496, 0.872, 0.149, -0.630, -0.080, -0.758, 0.571, 2.188, -0.127, -0.289, 1.114, 0.946, 0.628, -0.681, 0.458, 1.373, -1.203, -0.083, -1.907, -1.134, -1.832, 0.198, -1.106, 0.837];
  // complex linear solve, A as array of [re, im] Float64Array rows (n x 2n), b (2n)
  function csolve(Ar, Ai, br, bi, n) {
    for (let c = 0; c < n; c++) {
      let p = c, pm = 0; for (let r = c; r < n; r++) { const m = Ar[r * n + c] ** 2 + Ai[r * n + c] ** 2; if (m > pm) { pm = m; p = r; } }
      if (p !== c) { for (let k = 0; k < n; k++) { let t = Ar[c * n + k]; Ar[c * n + k] = Ar[p * n + k]; Ar[p * n + k] = t; t = Ai[c * n + k]; Ai[c * n + k] = Ai[p * n + k]; Ai[p * n + k] = t; } let t = br[c]; br[c] = br[p]; br[p] = t; t = bi[c]; bi[c] = bi[p]; bi[p] = t; }
      const dr = Ar[c * n + c], di = Ai[c * n + c], dd = dr * dr + di * di;
      for (let r = c + 1; r < n; r++) {
        const xr = Ar[r * n + c], xi = Ai[r * n + c]; if (!xr && !xi) continue;
        const fr = (xr * dr + xi * di) / dd, fi = (xi * dr - xr * di) / dd;
        for (let k = c; k < n; k++) { const ar = Ar[c * n + k], ai = Ai[c * n + k]; Ar[r * n + k] -= fr * ar - fi * ai; Ai[r * n + k] -= fr * ai + fi * ar; }
        br[r] -= fr * br[c] - fi * bi[c]; bi[r] -= fr * bi[c] + fi * br[c];
      }
    }
    const xr = new Float64Array(n), xi = new Float64Array(n);
    for (let r = n - 1; r >= 0; r--) {
      let sr = br[r], si = bi[r];
      for (let k = r + 1; k < n; k++) { const ar = Ar[r * n + k], ai = Ai[r * n + k]; sr -= ar * xr[k] - ai * xi[k]; si -= ar * xi[k] + ai * xr[k]; }
      const dr = Ar[r * n + r], di = Ai[r * n + r], dd = dr * dr + di * di;
      xr[r] = (sr * dr + si * di) / dd; xi[r] = (si * dr - sr * di) / dd;
    }
    return [xr, xi];
  }
  const cabs = (r, i) => Math.hypot(r, i);
  const cdiv = (ar, ai, br, bi) => { const d = br * br + bi * bi; return [(ar * br + ai * bi) / d, (ai * br - ar * bi) / d]; };
  function mistune(o) {
    const N = o.N || 24, kc = o.kc, z = o.zeta, E = o.E, s = o.s, P = o.pattern || PAT, nf = o.nf || 400, c = 2 * z;
    const wE = Math.sqrt(1 + 2 * kc * (1 - Math.cos(2 * PI * E / N))), tuned = 1 / (c * wE);
    const f0 = .95, f1 = Math.sqrt(1 + 4 * kc) + .03;
    const Ar = new Float64Array(N * N), Ai = new Float64Array(N * N), br = new Float64Array(N), bi = new Float64Array(N);
    const peak = new Float64Array(N), peakW = new Float64Array(N), curves = o.curves ? Array.from({ length: N }, () => new Float64Array(nf)) : null, freqs = new Float64Array(nf);
    let AF = 0, worst = 0, wWorst = 0;
    for (let q = 0; q < nf; q++) {
      const w = f0 + (f1 - f0) * q / (nf - 1); freqs[q] = w;
      const X = solveAt(w);
      for (let j = 0; j < N; j++) { const a = cabs(X[0][j], X[1][j]); if (curves) curves[j][q] = a / tuned; if (a > peak[j]) { peak[j] = a; peakW[j] = w; } if (a > AF * tuned) { AF = a / tuned; worst = j; wWorst = w; } }
    }
    function solveAt(w) {
      Ar.fill(0); Ai.fill(0);
      for (let j = 0; j < N; j++) {
        Ar[j * N + j] = 1 * (1 + s * P[j]) + 2 * kc - w * w; Ai[j * N + j] = w * c;
        Ar[j * N + (j + 1) % N] -= kc; Ar[j * N + (j - 1 + N) % N] -= kc;
        const ph = -2 * PI * E * j / N; br[j] = Math.cos(ph); bi[j] = Math.sin(ph);
      }
      return csolve(Ar, Ai, br, bi, N);
    }
    return { AF, worst, wWorst, tuned, wE, peak: Array.from(peak, v => v / tuned), peakW: Array.from(peakW), curves, freqs, solveAt: w => { const X = solveAt(w); return Array.from({ length: N }, (_, j) => ({ a: cabs(X[0][j], X[1][j]) / tuned, ph: Math.atan2(X[1][j], X[0][j]) })); } };
  }
  const whitehead = N => (1 + Math.sqrt(N)) / 2;
  function randPattern(seed, N) { const g = gauss(mulberry32(seed)); const p = Array.from({ length: N || 24 }, () => g()); const m = p.reduce((a, b) => a + b, 0) / p.length; const q = p.map(v => v - m); const sd = Math.sqrt(q.reduce((a, b) => a + b * b, 0) / q.length); return q.map(v => v / sd); }
  // friction damper harmonic balance
  const FD = { m: 1, k: 1, c: .004, kd: .3, mu: .5, F: 1 };
  function fdX(w, Nn) {
    const { m, k, c, kd, mu, F } = FD, Xs = mu * Nn / kd;
    const g = X => {
      let keq = 0, ceqw = 0;
      if (Nn > 0) { if (X <= Xs) keq = kd; else { const th = Math.acos(1 - 2 * Xs / X); keq = kd / PI * (th - Math.sin(2 * th) / 2); ceqw = 4 * mu * Nn / (PI * X) * (1 - Xs / X); } }
      return X * Math.hypot(k + keq - m * w * w, c * w + ceqw);
    };
    let lo = 1e-6, hi = 1e4;
    for (let i = 0; i < 80; i++) { const mid = Math.sqrt(lo * hi); if (g(mid) > F) hi = mid; else lo = mid; }
    return Math.sqrt(lo * hi);
  }
  function fdPeak(Nn, n) { n = n || 600; let best = 0, at = 0; for (let i = 0; i <= n; i++) { const w = .8 + .6 * i / n, x = fdX(w, Nn); if (x > best) { best = x; at = w; } } let lo = at - .6 / n, hi = at + .6 / n; for (let i = 0; i < 30; i++) { const a = lo + (hi - lo) * .382, b = lo + (hi - lo) * .618; if (fdX(a, Nn) > fdX(b, Nn)) hi = b; else lo = a; } const w = (lo + hi) / 2; return { X: fdX(w, Nn), w }; }

  /* ---------- tests (section 9.1) ---------- */
  function tests() {
    const R = [];
    const near = (a, b, tol) => Math.abs(a - b) <= Math.abs(b) * (tol == null ? .005 : tol);
    const ck = (id, name, pass, detail) => R.push({ id, name, pass: !!pass, detail });
    const f = (v, d) => (+v).toFixed(d == null ? 0 : d);
    const T = (id, name, fn) => { try { fn(); } catch (e) { ck(id, name, false, 'exception ' + e.message); } };
    const Ti = MAT.ti64;
    T('P1', 'Thin ring Ti 400 m/s', () => { const s = ringStress(Ti.rho, 400) / 1e6; ck('P1', 'Thin ring Ti at 400 m/s', near(s, 709), f(s, 1) + ' MPa'); });
    T('P2', 'Ring burst speeds', () => { const v = MATKEYS.map(k => burstRim(MAT[k].uts, MAT[k].rho)), ex = [463, 410, 374, 450, 968]; ck('P2', 'Ring burst rim speeds', v.every((x, i) => near(x, ex[i])), v.map(x => f(x)).join(' / ') + ' m/s'); });
    T('P3', 'Ring independence', () => { const a = ringStressR(Ti.rho, RPM(400 / .1), .1), b = ringStressR(Ti.rho, RPM(400 / 2), 2); ck('P3', 'Ring stress independent of radius and thickness', Math.abs(a - b) / a < 1e-9, 'r 0.1 m vs 2 m: rel diff ' + (Math.abs(a - b) / a).toExponential(1)); });
    T('P4', 'Blade pull', () => { const F = pull(15, 1, 2400), t = [250, 600, 1200].map(r => tonnes(pull(15, 1, r))); ck('P4', 'Blade pull 15 kg at 1 m', near(F / 1000, 947) && near(tonnes(F), 96.6) && t.map(x => f(x, 1)).join() === '1.0,6.0,24.1', f(F / 1000) + ' kN (' + f(tonnes(F), 1) + ' t); ' + t.map(x => f(x, 1)).join(' / ') + ' t'); });
    T('P5', 'Blade root', () => { const v = [1, .3, .5].map(k => bladeRoot(Ti.rho, 5175, .25, .775, k) / 1e6); ck('P5', 'Blade root stress uniform / k 0.3 / k 0.5', near(v[0], 350) && near(v[1], 207) && near(v[2], 248), v.map(x => f(x, 1)).join(' / ') + ' MPa'); });
    T('P6', 'Disc coefficients', () => { const a = discCentreCoef(), b = discPinholeCoef(); ck('P6', 'Solid centre and pinhole coefficients', Math.abs(a - .4125) < 1e-12 && Math.abs(b - .825) < 1e-12 && Math.abs(b / a - 2) < 1e-12, f(a, 4) + '; ' + f(b, 4) + ' (ratio ' + f(b / a, 3) + ')'); });
    T('P7', 'IN718 disc', () => { const d = disc('in718', 15000, .06, .25, 0); ck('P7', 'IN718 flat disc at 15,000 rpm', near(d.v, 393) && near(d.bore / 1e6, 1055) && near(d.rim / 1e6, 281) && near(d.avg / 1e6, 546) && near(d.burstRpm, 23800), `${f(d.v)} m/s; ${f(d.bore / 1e6)}; ${f(d.rim / 1e6)}; ${f(d.avg / 1e6)} MPa; ${f(d.burstRpm)} rpm`); });
    T('P8', 'Average hoop', () => { const M = MAT.in718, w = W(15000), a = .06, b = .25, n = 2000; let s = 0; for (let i = 0; i <= n; i++) { const r = a + (b - a) * i / n; s += discSt(M.rho, w, a, b, r) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); } s *= (b - a) / n / 3 / (b - a); const ex = discAvg(M.rho, w, a, b); ck('P8', 'Numerical average hoop = closed form', Math.abs(s - ex) / ex < .001, f(s / 1e6, 2) + ' vs ' + f(ex / 1e6, 2) + ' MPa'); });
    T('P9', 'Radial stress BC', () => { const M = MAT.in718, w = W(15000), a = .06, b = .25; const pk = discSt(M.rho, w, a, b, a), e1 = Math.abs(discSr(M.rho, w, a, b, a)), e2 = Math.abs(discSr(M.rho, w, a, b, b)); ck('P9', 'Radial stress zero at bore and rim', e1 < 1e-6 * pk && e2 < 1e-6 * pk, 'bore ' + e1.toExponential(1) + ', rim ' + e2.toExponential(1) + ' Pa'); });
    T('P10', 'FE linear', () => { const e = [1, 2, 4, 8].map(n => fe(n, false, 1)); const ex = [-41.5, -16.5, -7.2, -3.3]; const tip = Math.max(...e.map(x => Math.abs(x.errTip) * 100)); ck('P10', 'FE linear root errors and tip', e.every((x, i) => Math.abs(x.errRoot * 100 - ex[i]) < .06) && tip < 1e-6, e.map(x => f(x.errRoot * 100, 1)).join(', ') + '%; tip ' + tip.toExponential(1) + '%'); });
    T('P11', 'FE quadratic and tapered', () => { const q = [1, 2, 4].map(n => fe(n, true, 1).errRoot * 100), ex = [8.5, 2.1, .53]; const tr = feExact(.4).root / 1e6, t4 = fe(4, false, .4).errTip * 100; ck('P11', 'FE quadratic errors; tapered root; tapered tip', q.every((x, i) => Math.abs(Math.abs(x) - ex[i]) <= Math.max(.06, ex[i] * .02)) && near(tr, 227.1, .002) && Math.abs(t4 - .81) < .02, q.map(x => f(x, 2)).join(', ') + '%; ' + f(tr, 1) + ' MPa; ' + (t4 > 0 ? '+' : '') + f(t4, 2) + '%'); });
    T('P12', 'FE reaction', () => { const r = [1, 4, 32].map(n => fe(n, false, 1)).concat([fe(3, true, .4)]); const w = Math.max(...r.map(x => Math.abs(x.rN - x.tN) / x.tN)), r70 = fe(4, false, 1, 5175 * .7).rN / 1e3; ck('P12', 'Root reaction = total body force; about 100 kN on a 6 cm² root at 70%', w < 1e-9 && r70 > 90 && r70 < 115, 'max rel err ' + w.toExponential(1) + '; ' + f(r70, 0) + ' kN at 70%'); });
    T('P13', 'Goodman', () => { const a = goodmanAllow(400, 500, 950), L = fatigueLife('ti64', 400, 350), mins = L.N / 1200 / 60; ck('P13', 'Goodman allowable; life; time', near(a, 289, .005) && near(L.N, 6.1e5, .03) && near(mins, 8.5, .02), f(a, 1) + ' MPa; ' + L.N.toExponential(2) + '; ' + f(mins, 2) + ' min'); });
    T('P14', '1e7 at 1200 Hz', () => { const h = 1e7 / 1200 / 3600; ck('P14', '10 million cycles at 1,200 Hz', near(h, 2.31), f(h, 3) + ' h'); });
    T('P15', 'Larson-Miller', () => { const v = [950, 965, 1050, 900].map(T => lmLife(T, 200)), ex = [4100, 2120, 67, 41600]; ck('P15', 'Larson-Miller lives at 200 MPa', v.every((x, i) => near(x, ex[i], .015)), v.map(x => f(x)).join(' / ') + ' h'); });
    T('P16', 'Flight damage', () => { const d = flightDamage([{ h: 2 / 60, T: 1050, s: 200 }, { h: 20 / 60, T: 980, s: 200 }, { h: 2, T: 900, s: 200 }]); const sh = d.shares.map(x => x * 100); ck('P16', 'Creep damage per flight and shares', near(d.D, 8.4e-4, .01) && Math.abs(sh[0] - 59) <= 1 && Math.abs(sh[1] - 35) <= 1 && Math.abs(sh[2] - 6) <= 1, d.D.toExponential(2) + '; ' + sh.map(x => f(x)).join(' / ') + '%'); });
    T('P17', 'Campbell', () => { const c = [2, 3, 4].map(n => crossRpm(110, 2.5, n)), fq = modeF(110, 2.5, 5000); ck('P17', 'Campbell crossings and 1F at 5,000 rpm', near(c[0], 5389) && near(c[1], 2589) && near(c[2], 1796) && near(fq, 171.6), c.map(x => f(x)).join(' / ') + ' rpm; ' + f(fq, 1) + ' Hz'); });
    T('P18', 'Stiffness shifts', () => { const a = crossRpm(110 * 1.47, 2.5, 3), b = crossRpm(110 * .9, 2.5, 2); ck('P18', '147% puts 3EO near 3,800; 90% puts 2EO near 4,850', Math.abs(a - 3800) <= 15 && Math.abs(b - 4850) <= 15, f(a) + '; ' + f(b) + ' rpm'); });
    T('P19', 'Jeffcott', () => { const a = jeffA(1, .05), p = jeffPhase(1, .05), a3 = jeffA(3, .05), p2 = jeffPhase(.2, .05), p3 = jeffPhase(3, .05); ck('P19', 'Jeffcott A/e and phase', near(a, 10) && Math.abs(p - 90) < 1e-9 && near(a3, 1.124, .002) && p2 < 2.5 && p3 > 172, `${f(a, 3)}; ${f(p, 1)} deg; ${f(a3, 3)}; ${f(p2, 2)} deg; ${f(p3, 1)} deg`); });
    T('P20', 'Jeffcott peak', () => { const r = jeffPeakR(.1), a = jeffA(r, .1); ck('P20', 'Peak location and height at zeta 0.1', near(r, 1.0102, .0005) && near(a, 5.025, .002), f(r, 4) + '; ' + f(a, 3)); });
    T('P21', 'Run-up', () => { const a = runUp(.01, .05, 0, 2.2, .02), b = runUp(.0005, .05, .5, 1.3, .05); ck('P21', 'Run-up peaks (alpha 0.01; 0.0005)', Math.abs(a.peak - 7.8) <= .2 && Math.abs(a.rPk - 1.17) <= .04 && Math.abs(b.peak - 10) <= .1, `${f(a.peak, 2)} at r ${f(a.rPk, 3)}; ${f(b.peak, 2)}`); });
    T('P22', 'Unbalance force', () => { const F = unbalanceF(.001, .3, 15000); ck('P22', '1 g at 0.3 m at 15,000 rpm', near(F, 740), f(F) + ' N'); });
    T('P23', 'Damper peaks', () => { const r = damperPeak('rigid'), c = damperPeak('cage'), fl = [.25, .15, .10, .06].map(x => damperPeak('film', x)); const ex = [8.7, 3.65, 1.85, 3.9]; ck('P23', 'Damper model peaks', near(r.X, 25, .005) && Math.abs(r.rpm - 4000) < 10 && near(c.X, 14.4, .005) && Math.abs(c.rpm - 2312) < 10 && fl.every((x, i) => near(x.X, ex[i], .03)), `rigid ${f(r.X, 2)} at ${f(r.rpm)}; cage ${f(c.X, 2)} at ${f(c.rpm)}; film ${fl.map(x => f(x.X, 2) + '@' + f(x.rpm)).join(' / ')}`); });
    T('P24', 'SFD', () => { const v = [.10, .15, .25].map(x => sfd(x)), q = sfd(.05) / sfd(.1); ck('P24', 'Squeeze-film damping coefficients', near(v[0], 19540) && near(v[1], 5790) && near(v[2], 1251) && Math.abs(q - 8) < 1e-9, v.map(x => f(x)).join(' / ') + ' N s/m; halved x' + f(q, 3)); });
    T('P25', 'L10', () => { const h = L10h(150, 6, false, 15000), q = L10(150, 12) / L10(150, 6); ck('P25', 'Bearing L10 life', near(h, 17360) && Math.abs(q - .125) < 1e-12, f(h) + ' h; doubled load x' + f(q, 4)); });
    T('P26', 'Martin', () => { const v = [1, 4, 8, 16].map(n => martin(n, .25, 2)), q = martin(5, .5, 2) / martin(5, .25, 2); ck('P26', 'Labyrinth leakage (Martin)', near(v[0], .245, .006) && near(v[1], .147, .006) && near(v[2], .108, .006) && near(v[3], .078, .008) && Math.abs(q - 2) < 1e-12, v.map(x => f(x, 3)).join(' / ') + ' kg/s; x' + f(q, 2)); });
    T('P27', 'Oil', () => { const to = oil({ n: 1, fuel: 1.2 }), di = oil({ n: .65, fuel: .12 }), da = oil({ n: .65, fuel: .12, air: true }); ck('P27', 'Oil temperatures', Math.abs(to.dHot - 100) <= 1 && Math.abs(to.fuelRise - 35.7) <= .1 && Math.abs(di.dHot - 197) <= 1 && Math.abs(da.dHot - 79) <= 1, `${f(to.dHot, 1)}; ${f(to.fuelRise, 1)}; ${f(di.dHot, 1)}; ${f(da.dHot, 1)} C`); });
    T('P28', 'Gear ratios', () => { const s = gear({ Zs: 32, Zp: 33, N: 5, mode: 'star', rpm: 10047 }), p = gear({ Zs: 32, Zp: 33, N: 5, mode: 'planetary', rpm: 10047 }), s7 = gear({ Zs: 32, Zp: 33, N: 7, mode: 'star', rpm: 10047 }); ck('P28', 'Gear 32/33/98', s.ratio === 3.0625 && p.ratio === 4.0625 && s.assembles && !s7.assembles && near(s.outRpm, 3281), `${s.ratio}; ${p.ratio}; N5 ${s.assembles}, N7 ${s7.assembles}; ${f(s.outRpm)} rpm`); });
    T('P29', 'Gear torque', () => { const s = gear({ Zs: 32, Zp: 33, N: 5, mode: 'star', rpm: 10047, MW: 22, eff: 99.5 }); const Tout = 22e6 / W(s.outRpm); ck('P29', 'Torque, heat and mesh frequency', near(Tout / 1000, 64.0) && near(s.Tin / 1000, 20.9) && near(s.heat / 1000, 110) && near(s.mesh, 5358), `${f(Tout / 1000, 1)} / ${f(s.Tin / 1000, 1)} kN m; ${f(s.heat / 1000)} kW; ${f(s.mesh)} Hz`); });
    T('P30', 'Gear direction', () => { const s = gear({ Zs: 32, Zp: 33, N: 5, mode: 'star', rpm: 10000 }), p = gear({ Zs: 32, Zp: 33, N: 5, mode: 'planetary', rpm: 10000 }); ck('P30', 'Star reverses, planetary does not', s.dir === -1 && p.dir === 1, 'star ' + s.dir + ', planetary ' + p.dir); });
    T('P31', 'Blade-off', () => { const b = bladeOff({ rpm: 2400, t: 12, type: 'ti' }); ck('P31', 'Blade-off kinematics and energy', near(b.v, 251) && near(b.KE, .474) && Math.abs(b.share * 100 - 40.8) < .1 && near(b.Ein, .193) && near(b.tms, 3.3, .01) && Math.abs(b.ang - 48) < .5 && near(b.F / 1000, 947), `${f(b.v)} m/s; ${f(b.KE, 3)} MJ; ${f(b.share * 100, 1)}%; ${f(b.Ein, 3)} MJ; ${f(b.tms, 2)} ms; ${f(b.ang, 1)} deg; ${f(b.F / 1000)} kN`); });
    T('P32', 'Containment', () => { const t = ['ti', 'al', 'kev'].map(x => bladeOff({ rpm: 2400, t: 10, type: x }).need); ck('P32', 'Containment thresholds (toy)', Math.abs(t[0] - 15) <= .2 && Math.abs(t[1] - 22) <= .2 && Math.abs(t[2] - 20.4) <= .2, t.map(x => f(x, 1)).join(' / ') + ' mm'); });
    T('P33', 'Bird', () => { const b = bird({ m: 1.8, V: 100, N: 24, rpm: 2400 }); ck('P33', 'Bird slicing', near(b.D, .106) && near(b.L, .213) && near(b.slice, .104, .006) && near(b.vrel, 247) && near(b.p / 1e6, 29, .01), `${f(b.D, 3)} / ${f(b.L, 3)} m; ${f(b.slice, 3)} m; ${f(b.vrel)} m/s; ${f(b.p / 1e6, 1)} MPa`); });
    T('P34', 'Paris', () => { const c = crack({ mat: 'ti64', ds: 500, a0: .4 }); ck('P34', 'Paris Ti at 500 MPa', near(c.ac * 1000, 7.64) && near(c.N, 30960) && Math.abs(c.share1 * 100 - 48) < 1 && Math.abs(c.share2 * 100 - 72) < 1, `${f(c.ac * 1000, 2)} mm; ${f(c.N)}; ${f(c.share1 * 100)}%; ${f(c.share2 * 100)}%`); });
    T('P35', 'Paris sensitivities', () => { const b = crack({ ds: 500, a0: .4 }).N, s = crack({ ds: 550, a0: .4 }).N / b, a = crack({ ds: 500, a0: .2 }).N, k = crack({ ds: 500, a0: .4, KIc: 110 }).N, i = crack({ mat: 'in718', ds: 500, a0: .4 }); ck('P35', 'Paris sensitivities', near(s, .73, .01) && near(a, 47600, .01) && near(k, 35500, .01) && near(i.ac * 1000, 25.3) && near(i.N, 46200, .01), `x${f(s, 3)}; ${f(a)}; ${f(k)}; IN718 ${f(i.ac * 1000, 1)} mm, ${f(i.N)}`); });
    T('P36', 'Threshold', () => { const c = crack({ ds: 100, a0: .4 }); ck('P36', 'Threshold crack size, Ti at 100 MPa', near(c.ath * 1000, 1.01) && c.below, f(c.ath * 1000, 3) + ' mm; 0.4 mm below threshold: ' + c.below); });
    T('P37', 'Monte Carlo', () => { const s = mcStats(mcSample(200000, {}, 12345)), h = mcStats(mcSample(200000, { sa: .175, sC: .15, ss: .025 }, 12345)); ck('P37', 'Monte Carlo 200,000 samples', near(s.median, 31000, .015) && near(s.b01, 8500, .05) && Math.abs(s.sdlog - .18) < .01 && near(h.b01, 16400, .05), `median ${f(s.median)}; B0.1 ${f(s.b01)}; sd log ${f(s.sdlog, 3)}; halved ${f(h.b01)}`); });
    T('P38', 'Mistuning', () => { const t = mistune({ kc: .01, zeta: .003, E: 3, s: 0 }); const sp = Math.max(...t.peak) - Math.min(...t.peak); const X = t.solveAt(t.wE); const atWE = X[0].a; const v = [.005, .01, .02, .05].map(s => mistune({ kc: .01, zeta: .003, E: 3, s }).AF), ex = [1.33, 1.45, 1.45, 1.40]; ck('P38', 'Mistuned wheel amplification', sp < 1e-6 && Math.abs(atWE - 1) < 1e-9 && v.every((x, i) => Math.abs(x - ex[i]) <= .08), `tuned spread ${sp.toExponential(1)}; at w_E ${f(atWE, 6)}; AF ${v.map(x => f(x, 2)).join(' / ')}`); });
    T('P39', 'Whitehead', () => { const w = whitehead(24); ck('P39', 'Whitehead limit, 24 blades', Math.abs(w - 2.949) < .001, f(w, 3)); });
    T('P40', 'Friction damper', () => { const v = [0, 2, 5, 20, 200].map(n => fdPeak(n).X), ex = [250, 13, 12, 36, 218]; ck('P40', 'Friction damper peaks', v.every((x, i) => near(x, ex[i], .05)), v.map(x => f(x, 1)).join(' / ')); });
    T('P41', 'Sag rule', () => { const s = sagRpm(20, 2.945e6); ck('P41', 'Sag rule 20 kg on 2.945e6 N/m', near(s.sagMM, .0666) && near(s.rpm, 3660), `${f(s.sagMM, 4)} mm; ${f(s.rpm)} rpm (rule ${f(s.rule)})`); });
    return R;
  }

  return { PI, W, RPM, MAT, MATKEYS, pull, tonnes, ringStress, ringStressR, burstRim, bladeRoot, bladeSpan, discSr, discSt, discAvg, disc, discCentreCoef, discPinholeCoef, fe, feExact, solveDense, FAT, basquinN, goodmanAllow, goodmanEq, fatigueLife, miner, lmP, lmLife, flightDamage, modeF, crossRpm, MODES, EXC, bladeResponse, jeffA, jeffPhase, jeffPeakR, unbalanceF, runUp, sagRpm, JR, wn, multiMode, sfd, damperX, damperPeak, L10, L10h, thermalGrowth, martin, oil, PHASES, gear, fanTip, CASE, bladeOff, bird, PARIS, Kfac, aCrit, parisN, parisA, crack, mulberry32, gauss, MC0, mcLife, mcSample, mcStats, quantile, POD, PAT, csolve, cabs, cdiv, mistune, whitehead, randPattern, FD, fdX, fdPeak, tests };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = PHYS;
