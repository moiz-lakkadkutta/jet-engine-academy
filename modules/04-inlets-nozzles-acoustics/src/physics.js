/* ================================================================
   01 physics: every formula the page uses (interactives, fallback, self-test)
   ================================================================ */
const PH = (() => {
  const RG = 287, C0 = 340, RHO0 = 1.225, CL = 343;
  const AAs = (M, g = 1.4) => (1 / M) * Math.pow((2 / (g + 1)) * (1 + (g - 1) / 2 * M * M), (g + 1) / (2 * (g - 1)));
  const p_pt = (M, g = 1.4) => Math.pow(1 + (g - 1) / 2 * M * M, -g / (g - 1));
  const T_Tt = (M, g = 1.4) => 1 / (1 + (g - 1) / 2 * M * M);
  const bisect = (f, a, b, n = 80) => { let fa = f(a); for (let i = 0; i < n; i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
  const MfromAAs = (r, sup, g = 1.4) => { if (r <= 1) return 1; return sup ? bisect(M => AAs(M, g) - r, 1, 60) : bisect(M => AAs(M, g) - r, 1e-7, 1); };
  const MfromPpt = (pr, g = 1.4) => Math.sqrt(Math.max(0, (Math.pow(pr, -(g - 1) / g) - 1) * 2 / (g - 1)));
  function NS(M, g = 1.4) {
    if (M <= 1) return { M2: M, p21: 1, pt21: 1 };
    const M2 = Math.sqrt((1 + (g - 1) / 2 * M * M) / (g * M * M - (g - 1) / 2));
    const p21 = 1 + 2 * g / (g + 1) * (M * M - 1);
    const pt21 = Math.pow(((g + 1) / 2 * M * M) / (1 + (g - 1) / 2 * M * M), g / (g - 1)) * Math.pow(p21, -1 / (g - 1));
    return { M2, p21, pt21 };
  }
  const thetaOf = (M, b, g = 1.4) => Math.atan(2 / Math.tan(b) * (M * M * Math.sin(b) ** 2 - 1) / (M * M * (g + Math.cos(2 * b)) + 2));
  function betaMax(M, g = 1.4) { let a = Math.asin(1 / M), b = Math.PI / 2; for (let i = 0; i < 100; i++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (thetaOf(M, m1, g) < thetaOf(M, m2, g)) a = m1; else b = m2; } return (a + b) / 2; }
  const thetaMax = (M, g = 1.4) => M <= 1 ? 0 : thetaOf(M, betaMax(M, g), g) * 180 / Math.PI;
  function OS(M, thDeg, g = 1.4) {
    if (M <= 1) return null;
    const th = thDeg * Math.PI / 180;
    if (thDeg <= 1e-9) { const mu = Math.asin(1 / M); return { beta: mu * 180 / Math.PI, Mn: 1, M2: M, pt: 1, p21: 1 }; }
    const bm = betaMax(M, g);
    if (thetaOf(M, bm, g) < th) return null;
    const b = bisect(x => thetaOf(M, x, g) - th, Math.asin(1 / M) + 1e-9, bm);
    const Mn = M * Math.sin(b), n = NS(Mn, g);
    return { beta: b * 180 / Math.PI, Mn, M2: n.M2 / Math.sin(b - th), pt: n.pt21, p21: n.p21 };
  }
  const Gam = (g = 1.4) => Math.sqrt(g) * Math.pow(2 / (g + 1), (g + 1) / (2 * (g - 1)));
  const critNPR = (g = 1.4) => Math.pow((g + 1) / 2, g / (g - 1));
  const cpOf = g => g * RG / (g - 1);
  const mChoked = (pt, A, Tt, g = 1.4) => Gam(g) * pt * A / Math.sqrt(RG * Tt);
  const Videal = (Tt, NPR, g = 1.4) => Math.sqrt(Math.max(0, 2 * cpOf(g) * Tt * (1 - Math.pow(1 / NPR, (g - 1) / g))));

  /* quasi-1D nozzle with throat At = 1, exit Ae/At = ar; returns the state at a given NPR */
  function nozzleBounds(ar, g = 1.4) {
    if (ar <= 1.0001) { const c = critNPR(g); return { n1: c, n2: c, nd: c, Msub: 1, Msup: 1 }; }
    const Msub = MfromAAs(ar, false, g), Msup = MfromAAs(ar, true, g);
    const n1 = 1 / p_pt(Msub, g), nd = 1 / p_pt(Msup, g), n2 = 1 / (p_pt(Msup, g) * NS(Msup, g).p21);
    return { n1, n2, nd, Msub, Msup };
  }
  function nozzle(NPR, ar, g = 1.4) {
    const B = nozzleBounds(ar, g), pa = 1 / NPR;
    const r = { NPR, ar, g, B, shock: null, Ms: null, As: null };
    if (NPR <= B.n1) {
      /* subsonic everywhere: exit at pa */
      const Me = MfromPpt(pa, g);
      r.regime = 'sub'; r.Me = Me; r.pe = pa; r.choked = ar <= 1.0001 ? NPR >= critNPR(g) : false;
      /* throat Mach from mass flow: A-star over At = AAs(Me) over ar */
      r.Mth = ar <= 1.0001 ? Me : MfromAAs(AAs(Me, g) / ar, false, g);
      r.mdot = Math.sqrt(g) * r.Mth * Math.pow(1 + (g - 1) / 2 * r.Mth * r.Mth, -(g + 1) / (2 * (g - 1))); /* per pt*At/sqrt(R Tt) */
      r.ptExit = 1;
    } else if (ar <= 1.0001) {
      r.regime = 'conv'; r.Me = 1; r.pe = 1 / critNPR(g); r.choked = true; r.Mth = 1; r.mdot = Gam(g); r.ptExit = 1;
    } else if (NPR < B.n2) {
      /* normal shock in the divergent part */
      const Ms = bisect(Ms => { const ptr = NS(Ms, g).pt21; const Me = MfromAAs(ar * ptr, false, g); return ptr * p_pt(Me, g) - pa; }, 1 + 1e-9, B.Msup);
      const ptr = NS(Ms, g).pt21;
      r.regime = 'shock'; r.Ms = Ms; r.As = AAs(Ms, g); r.Me = MfromAAs(ar * ptr, false, g); r.pe = pa; r.choked = true; r.Mth = 1; r.mdot = Gam(g); r.ptExit = ptr;
    } else {
      r.Me = B.Msup; r.pe = p_pt(B.Msup, g); r.choked = true; r.Mth = 1; r.mdot = Gam(g); r.ptExit = 1;
      r.regime = Math.abs(NPR - B.nd) / B.nd < 0.004 ? 'ideal' : NPR < B.nd ? 'over' : 'under';
    }
    /* thrust coefficient: F / (mdot * V_ideal) with Tt = 1 (scale-free) */
    const Te = T_Tt(r.Me, g) / (r.ptExit === 1 ? 1 : 1); /* Tt conserved through a shock */
    const Ve = r.Me * Math.sqrt(g * RG * Te);
    const mdotA = r.mdot / Math.sqrt(RG); /* kg/s per (pt=1 Pa, At=1 m2, Tt=1 K) */
    const F = mdotA * Ve + (r.pe - pa) * ar;
    r.Ve1 = Ve; /* at Tt = 1 K */
    r.Cfg = F / (mdotA * Videal(1, NPR, g));
    r.Fn = F; /* per pt*At */
    r.Fmom = mdotA * Ve; r.Fp = (r.pe - pa) * ar;
    return r;
  }
  const Cfg = (NPR, ar, g = 1.4) => nozzle(NPR, ar, g).Cfg;
  function cdCrossing(ar, g = 1.4) { /* NPR above which the fixed C-D beats the convergent */
    const f = n => Cfg(n, ar, g) - Cfg(n, 1, g);
    const lo = nozzleBounds(ar, g).n2 + 1e-3; return bisect(f, lo, nozzleBounds(ar, g).nd);
  }
  /* Prandtl-Pack shock-cell length */
  /* Prandtl-Pack: L = (pi/2.405)·Dj·sqrt(Mj² − 1), Dj = fully expanded jet diameter */
  const jetDia = (De, Mj, Me, g = 1.4) => De * Math.sqrt(AAs(Math.max(1, Mj), g) / AAs(Math.max(1, Me || 1), g));
  const cellLen = (Dj, Mj) => (Math.PI / 2.405) * Dj * Math.sqrt(Math.max(0, Mj * Mj - 1));

  /* sizing (design challenge) */
  function sizeNozzle(mdot, Tt, pt, pa, g) {
    const A8 = mdot * Math.sqrt(RG * Tt) / (Gam(g) * pt);
    const NPR = pt / pa, Me = MfromPpt(pa / pt, g), ar = AAs(Me, g), Ve = Videal(Tt, NPR, g);
    const F = mdot * Ve;
    /* convergent: exit Mach 1 */
    const Tex = Tt * T_Tt(1, g), Vc = Math.sqrt(g * RG * Tex), pe = pt / critNPR(g);
    const Fc = NPR > critNPR(g) ? mdot * Vc + (pe - pa) * A8 : F;
    return { A8, D8: Math.sqrt(4 * A8 / Math.PI), NPR, Me, ar, Ae: ar * A8, Ve, F, Fc, loss: 1 - Fc / F };
  }

  /* inlets */
  const MFR = (M0, Mth, CR) => AAs(M0) / (AAs(Mth) * CR);
  /* lip peak speed (illustrative closed form; constants tuned, not data). V0 flight speed, Vc crosswind, m/s */
  function lipPeak(Mth, CR, M0, Vc) {
    const Vth = Mth * C0 / Math.sqrt(1 + 0.2 * Mth * Mth);
    const mfr = M0 < .005 ? Infinity : MFR(M0, Mth, CR);
    const Ks0 = 1.35 + 0.045 / (CR - 1), Ks = 1 + (Ks0 - 1) * Math.max(0, 1 - 1 / mfr), Kc = 2 + 0.45 / (CR - 1);
    const Vpk = Ks * Vth + Kc * (Vc || 0), Mpk = Vpk / Math.sqrt(Math.max(1, C0 * C0 - 0.2 * Vpk * Vpk));
    return { Vth, Vpk, Mpk, ratio: Vth / Vpk, shock: Mpk > 1.45, diff: Vth / Vpk < 0.5 };
  }
  const milSpec = M => M <= 1 ? 1 : 1 - 0.075 * Math.pow(M - 1, 1.35);
  const kantrowitz = (M, g = 1.4) => 1 / (AAs(M, g) * NS(M, g).pt21);
  const runningCR = (M, g = 1.4) => 1 / AAs(M, g);
  /* external-compression ramp train: returns shocks, recovery, zone Mach */
  function rampInlet(M0, angles) {
    let M = M0, pt = 1, defl = 0; const shocks = []; let detached = false;
    for (let idx = 0; idx < angles.length; idx++) {
      const th = angles[idx];
      if (th <= 0.01) { continue; }
      const o = OS(M, th);
      if (!o) { detached = true; break; }
      shocks.push({ idx, th, beta: o.beta, abs: defl + o.beta, pt: o.pt, Min: M, Mout: o.M2, Mn: o.Mn });
      pt *= o.pt; M = o.M2; defl += th;
    }
    if (detached) {
      /* bow shock: treat as a normal shock at the incoming Mach */
      const n = NS(M);
      return { shocks, detached: true, Mbeforeterm: M, term: n, rec: pt * n.pt21, zones: shocks.map(s => s.Mout).concat([n.M2]), defl };
    }
    const n = NS(M);
    return { shocks, detached: false, Mbeforeterm: M, term: n, rec: pt * n.pt21, zones: [M0].concat(shocks.map(s => s.Mout), [n.M2]), defl };
  }

  /* fan-face flux */
  const fluxM = (M, pt, Tt, g = 1.4) => pt / Math.sqrt(RG * Tt) * Math.sqrt(g) * M * Math.pow(1 + (g - 1) / 2 * M * M, -(g + 1) / (2 * (g - 1)));

  /* installation trade (i7) */
  function fanTrade(FPR, tech, posMul) {
    const T0 = 216.65, p0 = 22632, V0 = 230.1, Tt0 = 243.0, pt0 = 33827, M = 0.78, cp = 1004.5;
    const q = 0.7 * p0 * M * M;
    const ptj = pt0 * 0.995 * FPR * 0.985;
    const Ttj = Tt0 * (1 + (Math.pow(FPR, 2 / 7) - 1) / 0.92);
    const Vj = Math.sqrt(2 * cp * Ttj * (1 - Math.pow(p0 / ptj, 2 / 7)));
    const Wk = tech === 'slim' ? 2800 : 4000; posMul = posMul || 1;
    const flux = fluxM(0.65, pt0, Tt0);
    let D = 2, Dn = 0, Wd = 0, F = 0, md = 0;
    for (let i = 0; i < 60; i++) {
      const Ln = 1.2 + 1.65 * D, Re = 0.3639 * V0 * Ln / 1.4216e-5;
      const Cf = 0.455 / Math.pow(Math.log10(Re), 2.58) / Math.pow(1 + 0.144 * M * M, 0.65);
      Dn = q * Cf * 1.25 * (Math.PI * 1.25 * D * Ln * 0.9) * posMul;
      Wd = Wk * Math.pow(D / 2, 2.4) * 9.81 / 17;
      F = 18000 + Dn + Wd;
      md = F / (Vj - V0);
      const A = md / flux;
      const Dn2 = Math.sqrt(4 * A / (0.91 * Math.PI));
      if (Math.abs(Dn2 - D) < 1e-7) { D = Dn2; break; }
      D = Dn2;
    }
    const P = md * cp * (Ttj - Tt0), fuel = P / (0.50 * 43e6);
    return { FPR, D, Vj, etaP: 2 / (1 + Vj / V0), Dnac: Dn, Wdrag: Wd, F, mdot: md, P, fuel };
  }
  function fanTradeMin(tech, posMul) { let best = null; for (let f = 1.15; f <= 1.9001; f += 0.005) { const r = fanTrade(f, tech, posMul); if (!best || r.fuel < best.fuel) best = r; } return best; }

  /* distortion (i3): parallel-compressor sketch */
  /* the fraction of a sector's deficit a blade feels: a first-order lag (Reid's critical angle, theta_c about 25 deg) */
  const sectorK = ang => 1 - Math.exp(-ang / 25);
  function distortion(d, ang) {
    /* parallel compressor (Pearson & McKenzie 1959) with a throttle match: the sectors share one exit
       pressure pe, and the nozzle downstream passes a corrected flow pe/1.5 (design: W 1 at PR 1.5) */
    const phi = ang / 360, deff = d * sectorK(ang), lo = 1 - deff;
    const Wof = PR => PR >= 1.62 ? 0.88 : 0.88 + Math.sqrt((1.62 - PR) / 8.33);
    const f = pe => (1 - phi) * Wof(pe) + phi * lo * Wof(pe / lo) - pe / 1.5;
    const peMax = 1.62 * lo, stall = f(peMax) > 0;
    const pe = stall ? peMax : bisect(f, 1.2, peMax, 50);
    const PRhigh = pe, PRlow = pe / lo, PRmean = pe / (1 - phi * deff);
    const Whigh = Wof(PRhigh), Wlow = Wof(PRlow), Wmean = (1 - phi) * Whigh + phi * lo * Wlow;
    const qpt = 0.7 * 0.36 * p_pt(0.6);
    return { deff, k: sectorK(ang), PRlow, PRhigh, PRmean, Wlow, Whigh, Wmean, stall, used: (PRlow - 1.5) / 0.12, dPRS: (1 - phi) * deff, DC60: (d * Math.min(1, ang / 60) - d * phi) / qpt, qpt };
  }
  const speedLine = W => 1.62 - 8.33 * (W - 0.88) * (W - 0.88);

  /* mixers and reheat (i5) */
  const mixGain = (BPR, Tc, Tb) => (1 + BPR) * Math.sqrt((Tc + BPR * Tb) / (1 + BPR)) / (Math.sqrt(Tc) + BPR * Math.sqrt(Tb));

  /* acoustics */
  const dBsum = arr => 10 * Math.log10(arr.reduce((s, L) => s + Math.pow(10, L / 10), 0));
  const Lp = prms => 20 * Math.log10(prms / 20e-6);
  function Aweight(f) {
    const f2 = f * f;
    const RA = 12194 ** 2 * f2 * f2 / ((f2 + 20.6 ** 2) * Math.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2));
    return 20 * Math.log10(RA) + 2.00;
  }
  const hookArea = (F, U) => F / (RHO0 * U * U);
  const hookD = (F, U) => Math.sqrt(4 * hookArea(F, U) / Math.PI);
  const lighthill = (U, D) => 4e-5 * RHO0 * Math.pow(U, 8) * D * D / Math.pow(C0, 5);
  const hookDL = U => 10 * Math.log10(lighthill(U, hookD(120000, U)) / lighthill(600, hookD(120000, 600)));
  const LwOf = P => 10 * Math.log10(P / 1e-12);
  const LatR = (Lw, r) => Lw - 20 * Math.log10(r) - 11;
  /* jet-noise directivity index: Ffowcs Williams (1963) convective factor without the singularity,
     a refraction roll-off inside the cone of silence (width illustrative), normalised so it adds no power */
  const dirCache = {};
  const dirRaw = (Mc, th) => { const C = Math.pow(Math.pow(1 - Mc * Math.cos(th), 2) + Math.pow(0.3 * Mc, 2), -2.5), tc = Math.acos(1 / (1 + Mc)); return C * (th < tc ? Math.exp(-Math.pow((tc - th) / (18 * Math.PI / 180), 2)) : 1); };
  const directivity = (U, thDeg) => {
    const Mc = 0.65 * U / C0, key = Mc.toFixed(4);
    let mean = dirCache[key];
    if (mean == null) { mean = 0; const n = 60; for (let i = 0; i < n; i++) { const th = Math.PI * (i + .5) / n; mean += dirRaw(Mc, th) * Math.sin(th) * Math.PI / n; } mean /= 2; dirCache[key] = mean; }
    return 10 * Math.log10(dirRaw(Mc, thDeg * Math.PI / 180) / mean);
  };
  const BPF = (B, rpm) => B * rpm / 60;
  /* Tyler-Sofrin: lowest-|m| interaction mode (k != 0) for harmonic n */
  function tyler(n, B, V, Mtip) {
    let best = null;
    for (let k = -8; k <= 8; k++) { if (k === 0) continue; const m = n * B - k * V; if (m === 0) { best = { m, k }; break; } if (!best || Math.abs(m) < Math.abs(best.m)) best = { m, k }; }
    const m = best.m;
    const spin = m === 0 ? Infinity : n * B / m;
    const pm = Math.abs(spin) * Mtip;
    return { n, m, k: best.k, spin, patternMach: pm, cutOn: pm > 1 };
  }
  const minVanesCutoff = (B, Mtip) => { for (let V = 2; V < 400; V++) if (!tyler(1, B, V, Mtip).cutOn) return V; return null; };
  /* liners (c = 343 m/s, 20 C) */
  function linerLumped(sigma, h, t, dHole) { const L = t + 1.7 * dHole / 2; return CL / (2 * Math.PI) * Math.sqrt(sigma / (h * L)); }
  function linerExact(sigma, h, t, dHole) {
    const L = t + 1.7 * dHole / 2;
    const f = fr => { const k = 2 * Math.PI * fr / CL; return k * L / sigma - 1 / Math.tan(k * h); };
    const fmax = CL / (4 * h) * 0.999; /* first quarter-wave: cot goes to 0 at kh = pi/2 */
    return bisect(f, 5, fmax);
  }
  function linerAlpha(f, sigma, h, t, dHole, theta) { const L = t + 1.7 * dHole / 2, k = 2 * Math.PI * f / CL; const chi = k * L / sigma - 1 / Math.tan(k * h); return 4 * theta / ((1 + theta) ** 2 + chi * chi); }
  const bottle = (V, dNeck, Lneck) => { const r = dNeck / 2, A = Math.PI * r * r, L = Lneck + 1.46 * r; return CL / (2 * Math.PI) * Math.sqrt(A / (V * L)); };
  /* certification */
  function ch3(M, eng) {
    const lg = Math.log10(M);
    const lat = M <= 35 ? 94 : M >= 400 ? 103 : 80.87 + 8.51 * lg;
    const app = M <= 35 ? 98 : M >= 280 ? 105 : 86.03 + 7.75 * lg;
    const fo = { 2: [66.65, 48.1, 89, 101], 3: [69.65, 28.6, 89, 104], 4: [71.65, 20.2, 89, 106] }[eng];
    const fly = M <= fo[1] ? fo[2] : M >= 385 ? fo[3] : fo[0] + 13.29 * lg;
    return { lat, fly, app, sum: lat + fly + app };
  }
  function certify(M, eng, L) {
    const lim = ch3(M, eng);
    const m = { lat: lim.lat - L.lat, fly: lim.fly - L.fly, app: lim.app - L.app };
    const cum = m.lat + m.fly + m.app;
    const ms = [m.lat, m.fly, m.app].sort((a, b) => b - a);
    const c3 = m.lat >= 0 && m.fly >= 0 && m.app >= 0; /* trade-offs ignored in this sketch */
    const c4 = c3 && cum >= 10 && (ms[1] + ms[2]) >= 2; /* the two smallest margins: any two points */
    const c14 = c3 && cum >= 17 && Math.min(m.lat, m.fly, m.app) >= 1;
    return { lim, m, cum, c3, c4, c14 };
  }
  function epnl(PNLTM, t10, tone) {
    const a = t10 / 2, dt = 0.5; let s = 0;
    for (let t = -a; t <= a + 1e-9; t += dt) s += Math.pow(10, (PNLTM - 10 * (t / a) ** 2) / 10) * dt;
    const D = 10 * Math.log10(s / 10) - PNLTM;
    return { D, EPNL: PNLTM + (tone || 0) + D, rule: 10 * Math.log10(t10 / 17.7) };
  }
  /* reverser (i6) */
  function reverser(o) {
    const eta = 0.9, th = o.theta * Math.PI / 180;
    const fan = eta * o.mf * o.vf * Math.cos(th), ram = (o.mf + o.mc) * o.v0, core = o.mc * o.vc;
    return { fan, ram, core, total: fan + ram - core };
  }
  /* BLI (i12) */
  function bli(Vinf, Dv, f, d) { const Vin = Vinf * (1 - f * d); const ratio = (2 * Vin + Dv) / (2 * Vinf + Dv); const Vj = Vin + Dv; return { Vin, Vj, ratio, PSC: 1 - ratio, etaClassic: Vinf / ((Vj + Vin) / 2) }; }

  /* signal processing */
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let j = 0; j < len / 2; j++) { const a = i + j, b = a + len / 2; const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
    }
  }
  function welch(x, fs, N = 8192) {
    const hop = N / 2, w = new Float64Array(N); for (let i = 0; i < N; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    const psd = new Float64Array(N / 2 + 1); let segs = 0;
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let s = 0; s + N <= x.length; s += hop) {
      for (let i = 0; i < N; i++) { re[i] = x[s + i] * w[i]; im[i] = 0; }
      fft(re, im);
      for (let k = 0; k <= N / 2; k++) psd[k] += re[k] * re[k] + im[k] * im[k];
      segs++;
    }
    if (!segs) return null;
    for (let k = 0; k <= N / 2; k++) psd[k] /= segs;
    return { psd, df: fs / N, N };
  }
  function demoSignal(fs = 44100, dur = 12, kind = 'fan') {
    const n = Math.round(fs * dur), x = new Float32Array(n);
    let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 - 0.5; };
    if (kind === 'bottle') {
      let lp = 0, ph = 0;
      for (let i = 0; i < n; i++) { const t = i / fs; const env = Math.min(1, t / 0.4) * Math.min(1, (dur - t) / 0.6); ph += 2 * Math.PI * 200 * (1 + 0.003 * Math.sin(2 * Math.PI * 4 * t)) / fs; lp += 0.05 * (rnd() - lp); x[i] = env * (0.6 * Math.sin(ph) + 0.08 * Math.sin(2 * ph) + 0.4 * lp) + 0.01 * rnd(); }
      return x;
    }
    const f0 = 1157; let ph = 0, lp1 = 0, lp2 = 0;
    const a = 2 * Math.PI * 800 / fs, alpha = a / (a + 1);
    for (let i = 0; i < n; i++) {
      const t = i / fs;
      /* Doppler glide: +6% on approach to -6% after passing, overhead at t = dur/2 */
      const s = Math.tanh((t - dur / 2) / 2.5);
      const f = f0 * (1 + 0.06 * (-s));
      ph += 2 * Math.PI * f / fs;
      const env = 0.35 + 0.65 * Math.exp(-Math.pow((t - dur / 2) / 3.2, 2));
      const tone = Math.sin(ph) + 0.5 * Math.sin(2 * ph + 0.3) + 0.25 * Math.sin(3 * ph + 1.1);
      const wn = rnd();
      lp1 += alpha * (wn - lp1); lp2 += alpha * (lp1 - lp2);
      x[i] = env * (0.22 * tone + 2.2 * lp2 + 0.1 * rnd());
    }
    let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(x[i])); for (let i = 0; i < n; i++) x[i] *= 0.8 / m;
    return x;
  }
  /* tones: floor = running median over +-1/6 octave; tones >= 10 dB above floor; harmonic comb for f0 */
  /* start index of a `sec`-long window centred on the loud part of the clip: the energy-weighted
     centre of 0.25 s blocks within 3 dB of the loudest (an overhead pass has no Doppler shift) */
  function loudest(x, fs, sec) {
    const n = Math.round(sec * fs); if (x.length <= n) return 0;
    const b = Math.round(fs * .25), E = [];
    for (let s = 0; s + b <= x.length; s += b) { let e = 0; for (let i = s; i < s + b; i += 2) e += x[i] * x[i]; E.push(e); }
    const mx = Math.max(...E); let sw = 0, st = 0;
    E.forEach((e, i) => { if (e >= .5 * mx) { sw += e; st += e * (i * b + b / 2); } });
    return Math.round(clampN(st / sw - n / 2, 0, x.length - n));
  }
  const clampN = (v, a, b) => v < a ? a : v > b ? b : v;
  function analyse(x, fs, opts) {
    opts = opts || {};
    if (opts.win) { const n = Math.round(opts.win * fs); const s0 = opts.start != null ? opts.start : loudest(x, fs, opts.win); x = x.subarray(Math.max(0, Math.min(s0, x.length - n)), Math.max(0, Math.min(s0, x.length - n)) + Math.min(n, x.length)); }
    const W = welch(x, fs, opts.N || 8192); if (!W) return null;
    const { psd, df } = W, K = psd.length;
    let mx = 0; for (let k = 1; k < K; k++) mx = Math.max(mx, psd[k]);
    const dB = new Float64Array(K); for (let k = 0; k < K; k++) dB[k] = 10 * Math.log10(psd[k] / mx + 1e-14);
    const floor = new Float64Array(K);
    const step = 2;
    for (let k = 1; k < K; k++) {
      if (k % step && k > 40) { floor[k] = floor[k - 1]; continue; }
      const f = k * df, lo = Math.max(1, Math.floor(f / Math.pow(2, 1 / 6) / df)), hi = Math.min(K - 1, Math.ceil(f * Math.pow(2, 1 / 6) / df));
      const arr = []; const st = Math.max(1, Math.floor((hi - lo) / 60));
      for (let j = lo; j <= hi; j += st) arr.push(dB[j]);
      arr.sort((a, b) => a - b); floor[k] = arr[arr.length >> 1];
    }
    const prom = new Float64Array(K); for (let k = 0; k < K; k++) prom[k] = Math.max(0, dB[k] - floor[k]);
    const peaks = [];
    const kmin = Math.ceil(30 / df), kmax = Math.min(K - 2, Math.floor(16000 / df));
    for (let k = kmin; k <= kmax; k++) if (prom[k] >= 10 && dB[k] >= dB[k - 1] && dB[k] > dB[k + 1]) {
      let isMax = true; for (let j = Math.max(1, k - 4); j <= Math.min(K - 1, k + 4); j++) if (dB[j] > dB[k]) { isMax = false; break; }
      if (isMax) peaks.push({ f: k * df, dB: dB[k], prom: prom[k] });
    }
    /* harmonic comb */
    const pAt = f => { const k = Math.round(f / df); let m = 0; for (let j = Math.max(1, k - 2); j <= Math.min(K - 1, k + 2); j++) m = Math.max(m, prom[j]); return m; };
    let best = null;
    for (let f0 = 50; f0 <= 5000; f0 *= 1.0015) {
      const p1 = pAt(f0); if (p1 < 10) continue;
      const sc = p1 + pAt(2 * f0) + pAt(3 * f0) + pAt(4 * f0);
      if (!best || sc > best.sc + 0.5) best = { f0, sc };
    }
    let f0 = null, harm = [];
    if (best) {
      /* refine to the local peak */
      const k = Math.round(best.f0 / df); let kb = k; for (let j = k - 3; j <= k + 3; j++) if (j > 0 && j < K && dB[j] > dB[kb]) kb = j;
      /* power-weighted centre of the (possibly Doppler-smeared) peak */
      const half = Math.max(0.015 * best.f0, 1.5 * df); let sw = 0, sf = 0;
      for (let j = Math.max(1, Math.floor((best.f0 - half) / df)); j <= Math.min(K - 1, Math.ceil((best.f0 + half) / df)); j++) { const w = Math.pow(10, prom[j] / 10); sw += w; sf += w * j * df; }
      f0 = sw ? sf / sw : kb * df;
      for (let h = 2; h <= 6; h++) if (pAt(h * f0) >= 10) harm.push(h);
    }
    return { dB, floor, prom, df, peaks, f0, harm };
  }
  function spectrogram(x, fs, N = 2048, hop = 512, maxCols = 600) {
    const cols = Math.max(1, Math.floor((x.length - N) / hop) + 1), every = Math.max(1, Math.ceil(cols / maxCols));
    const w = new Float64Array(N); for (let i = 0; i < N; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    const re = new Float64Array(N), im = new Float64Array(N); const out = [];
    for (let c = 0; c < cols; c += every) {
      const s = c * hop; for (let i = 0; i < N; i++) { re[i] = (x[s + i] || 0) * w[i]; im[i] = 0; }
      fft(re, im); const col = new Float32Array(N / 2); for (let k = 0; k < N / 2; k++) col[k] = 10 * Math.log10(re[k] * re[k] + im[k] * im[k] + 1e-12); out.push({ t: (s + N / 2) / fs, col });
    }
    return { cols: out, df: fs / N };
  }
  return { RG, C0, RHO0, CL, AAs, p_pt, T_Tt, MfromAAs, MfromPpt, NS, OS, thetaOf, thetaMax, Gam, critNPR, cpOf, mChoked, Videal, nozzleBounds, nozzle, Cfg, cdCrossing, cellLen, jetDia, sizeNozzle, MFR, lipPeak, milSpec, kantrowitz, runningCR, rampInlet, fluxM, fanTrade, fanTradeMin, distortion, sectorK, speedLine, mixGain, dBsum, Lp, Aweight, hookArea, hookD, lighthill, hookDL, LwOf, LatR, directivity, BPF, tyler, minVanesCutoff, linerLumped, linerExact, linerAlpha, bottle, ch3, certify, epnl, reverser, bli, fft, welch, demoSignal, analyse, loudest, spectrogram, bisect };
})();
