/* ============================================================================
   Jet Engine Academy kit · physics/gas.js  (JetGas)
   The shared gas-physics primitives every page and simulator builds on, so a fix
   lands once: gas properties, the standard atmosphere, flow relations, component
   building blocks, textbook ideal-gas relations and unit conversions.

   One dependency-free UMD file.  Browser: window.JetGas.  Node: require('./gas.js').
   Self-test:  node kit/physics/gas.js   (exits non-zero on failure)

   Two levels of model, so a lesson keeps teaching the equations it teaches:
     - "real":     variable cp(T, FAR) for air and kerosene products (Walsh & Fletcher
                   polynomials), exact enthalpy and entropy-function integrals.
                   Used by the knowledge tree's JetPhysics and the simulator core.
     - "textbook": calorically perfect gas, one gamma and cp per stream (cold air
                   1.4 / 1004.5, hot gas 1.333 / 1148, Saravanamuttoo et al.).
                   JetGas.ideal.* takes gamma as an argument, so a page can show
                   the textbook closed forms with exactly the numbers it prints.

   Units are SI throughout: K, Pa, kg/s, J/kg, J/kg/K, m/s, N, W, m.
   Nothing here touches the DOM. Every function is pure.

   Return shapes are supersets so older callers keep working:
     atmosphere()      -> { T, P, rho, a, alt, alt_m, dT }
     totalFromStatic() -> { Tt, Pt, T, P, V }   (T, P are the totals, kept for the tree)
   ============================================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetGas = api;
  if (typeof require === 'function' && typeof module === 'object' && require.main === module) {
    const r = api.selfTest(true); if (r.fail.length) process.exitCode = 1;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.2.0';

  /* ================================================================ constants */
  const R = 287.05;            // J/kg/K. Changes by < 0.1% with fuel-air ratio; held constant.
  const LHV = 43.1e6;          // J/kg, Jet A-1
  const T_REF = 298.15;        // K, reference for the heating value
  const RHO_FUEL = 800;        // kg/m3 (0.80 kg per litre)
  const P_STD = 101325, T_STD = 288.15, G0 = 9.80665;
  /* the textbook two-gas model */
  const COLD = Object.freeze({ gamma: 1.4, cp: 1004.5 });
  const HOT = Object.freeze({ gamma: 1.333, cp: 1148 });

  /* ================================================================ gas properties (real) */
  /* cp in kJ/kg/K as a polynomial in z = T/1000. Valid 200 to 2,000 K (usable 150 to 3,200 K).
     cp(mixture) = cpA(T) + f/(1+f) * cpB(T), where f is the fuel-air ratio of the gas. */
  const CA = [0.992313, 0.236688, -1.852148, 6.083152, -8.893933, 7.097112, -3.234725, 0.794571, -0.081873];
  const CB = [-0.718874, 8.747481, -15.863157, 17.254096, -10.233795, 3.081778, -0.361112, -0.003919];
  const pv = (c, z) => { let s = 0; for (let i = c.length - 1; i >= 0; i--) s = s * z + c[i]; return s; };
  const pH = (c, z) => { let s = 0; for (let i = c.length - 1; i >= 0; i--) s = s * z + c[i] / (i + 1); return s * z; };   // integral of cp dz
  const pS = (c, z) => { let s = 0; for (let i = c.length - 1; i >= 1; i--) s = s * z + c[i] / i; return s * z + c[0] * Math.log(z); }; // integral of cp/z dz
  const fr = f => f / (1 + f);
  /* Above T_HI = 2,000 K the polynomials leave their fitted range and turn over (cp of air
     goes negative near 2,800 K), so each species' cp continues as a straight line along its
     slope at 2,000 K, with h and phi integrated exactly. This tracks frozen-composition
     JANAF air within about 1.5% to 3,000 K (no dissociation). Added in 1.2.0; nothing at or
     below 2,000 K changes. */
  const T_HI = 2000, T_MAX = 4000, zH = T_HI / 1000;
  const dpv = (c, z) => { let s = 0; for (let i = c.length - 1; i >= 1; i--) s = s * z + i * c[i]; return s; };   // d(cp)/dz
  const ext = c => ({ c0: 1000 * pv(c, zH), s: dpv(c, zH), h0: 1e6 * pH(c, zH), p0: 1000 * pS(c, zH) });            // s in J/kg/K per K
  const XA = ext(CA), XB = ext(CB);
  const clampT = T => Math.min(Math.max(T, 150), T_MAX);
  const cpS = (c, X, T) => T <= T_HI ? 1000 * pv(c, T / 1000) : X.c0 + X.s * (T - T_HI);
  const hS = (c, X, T) => { if (T <= T_HI) return 1e6 * pH(c, T / 1000); const d = T - T_HI; return X.h0 + X.c0 * d + X.s * d * d / 2; };
  const phiS = (c, X, T) => T <= T_HI ? 1000 * pS(c, T / 1000) : X.p0 + (X.c0 - X.s * T_HI) * Math.log(T / T_HI) + X.s * (T - T_HI);
  const cp = (T, f = 0) => { T = clampT(T); return cpS(CA, XA, T) + fr(f) * cpS(CB, XB, T); };   // J/kg/K
  const hA = T => hS(CA, XA, T), hB = T => hS(CB, XB, T);
  const phiA = T => phiS(CA, XA, T), phiB = T => phiS(CB, XB, T);
  const h = (T, f = 0) => hA(T) + fr(f) * hB(T);                                   // J/kg (zero at 0 K; only differences matter)
  const phi = (T, f = 0) => phiA(T) + fr(f) * phiB(T);                             // J/kg/K, entropy function: ds = dphi - R dlnP
  const gamma = (T, f = 0) => { const c = cp(T, f); return c / (c - R); };
  /* invert h(T) and phi(T) by Newton (cp > 0 so both are monotonic). 4 to 5 iterations. */
  function TofH(hh, f = 0, T = 800) { for (let i = 0; i < 40; i++) { const d = (h(T, f) - hh) / cp(T, f); T -= d; if (T < 60) T = 60; if (Math.abs(d) < 1e-8) break; } return T; }
  function TofPhi(p, f = 0, T = 800) { for (let i = 0; i < 40; i++) { const d = (phi(T, f) - p) * T / cp(T, f); T -= d; if (T < 60) T = 60; if (Math.abs(d) < 1e-8) break; } return T; }
  const S_REF = phi(T_STD, 0);
  const entropy = (T, P, f = 0) => phi(T, f) - S_REF - R * Math.log(P / P_STD);   // J/kg/K, zero at ISA sea level
  const thermo = Object.freeze({ R, LHV, T_REF, T_HI, cp, h, phi, gamma, TofH, TofPhi, entropy, hA, hB, phiA, phiB, CA, CB, pv, pH, pS });

  /* ================================================================ atmosphere: U.S. Standard 1976 / ICAO to 71 km
     Geopotential layers: [base altitude m, base T K, lapse K/m, base P Pa]. Base pressures are the
     standard's tabulated values, so each layer starts exactly on the table. */
  const ISA_LAYERS = [
    [0, 288.15, -0.0065, 101325],
    [11000, 216.65, 0, 22632.06],
    [20000, 216.65, 0.001, 5474.889],
    [32000, 228.65, 0.0028, 868.0187],
    [47000, 270.65, 0, 110.9063],
    [51000, 270.65, -0.0028, 66.93887],
    [71000, 214.65, -0.002, 3.956420]
  ];
  const ISA_TOP = 84852;
  function atmosphere(alt_m = 0, dT = 0) {
    const z = Math.max(-1000, Math.min(alt_m, ISA_TOP));
    let i = 0; while (i < ISA_LAYERS.length - 1 && z > ISA_LAYERS[i + 1][0]) i++;
    const [zb, Tb, L, Pb] = ISA_LAYERS[i];
    const Ts = Tb + L * (z - zb);
    const P = L === 0 ? Pb * Math.exp(-G0 * (z - zb) / (R * Tb)) : Pb * Math.pow(Ts / Tb, -G0 / (L * R));
    const T = Ts + dT, rho = P / (R * T), a = Math.sqrt(gamma(T) * R * T);
    return { T, P, rho, a, alt: alt_m, alt_m: z, dT };
  }

  /* ================================================================ flow relations (real gas) */
  /* total state from a static state moving at Mach M */
  function totalFromStatic(Ts, Ps, M, f = 0) {
    if (M <= 0) return { Tt: Ts, Pt: Ps, T: Ts, P: Ps, V: 0 };
    const V = M * Math.sqrt(gamma(Ts, f) * R * Ts);
    const Tt = TofH(h(Ts, f) + V * V / 2, f, Ts * (1 + 0.2 * M * M));
    const Pt = Ps * Math.exp((phi(Tt, f) - phi(Ts, f)) / R);
    return { Tt, Pt, T: Tt, P: Pt, V };
  }
  /* static state after an isentropic expansion from totals (Tt, Pt) to static pressure ps */
  function expandTo(Tt, Pt, ps, f = 0) {
    const Ts = TofPhi(phi(Tt, f) - R * Math.log(Pt / ps), f, Tt * Math.pow(ps / Pt, 0.26));
    const V = Math.sqrt(Math.max(0, 2 * (h(Tt, f) - h(Ts, f))));
    return { Ts, ps, V, M: V / Math.sqrt(gamma(Ts, f) * R * Ts), rho: ps / (R * Ts) };
  }
  /* sonic (throat) state for totals Tt, Pt: solve V = a */
  function sonic(Tt, Pt, f = 0) {
    let Ts = Tt * 2 / (gamma(Tt, f) + 1);
    for (let i = 0; i < 40; i++) {
      const F = 2 * (h(Tt, f) - h(Ts, f)) - gamma(Ts, f) * R * Ts;
      const d = F / (-2 * cp(Ts, f) - gamma(Ts, f) * R); Ts -= d; if (Math.abs(d) < 1e-8) break;
    }
    const ps = Pt * Math.exp((phi(Ts, f) - phi(Tt, f)) / R), V = Math.sqrt(gamma(Ts, f) * R * Ts), rho = ps / (R * Ts);
    return { Ts, ps, V, rho, wPerA: rho * V };
  }
  /* static state for flow W through area A (subsonic branch unless sup = true).
     If W exceeds the choking flow, returns the sonic state with an over-flow flag and a
     smooth pressure penalty so solvers keep a signed, continuous residual. */
  function staticFromTotal(Tt, Pt, W, A, f = 0, sup = false) {
    const s = sonic(Tt, Pt, f), Wmax = s.wPerA * A;
    if (W >= Wmax) { const k = W / Wmax; return { Ts: s.Ts, Ps: s.ps / (k * k), M: 1, V: s.V, rho: s.rho, choked: true, over: k }; }
    let lo = sup ? s.ps * 1e-3 : s.ps, hi = sup ? s.ps : Pt;
    for (let i = 0; i < 80; i++) {
      const mid = 0.5 * (lo + hi), e = expandTo(Tt, Pt, mid, f), w = e.rho * e.V * A;
      if (!sup) { if (w > W) lo = mid; else hi = mid; } else { if (w > W) hi = mid; else lo = mid; }
      if (hi - lo < 1e-9 * Pt) break;
    }
    const e = expandTo(Tt, Pt, 0.5 * (lo + hi), f);
    return { Ts: e.Ts, Ps: e.ps, M: e.M, V: e.V, rho: e.rho, choked: false, over: 1 };
  }
  /* convergent nozzle: exit state and flow per unit area; cv is the velocity coefficient.
     If Pt < p0 (only inside a solver, on the way to an answer) the flow is reported as negative,
     so Newton sees a smooth, signed residual and can climb back out. */
  function nozzle(Tt, Pt, p0, f = 0, cv = 1) {
    if (Pt < p0) {
      const e = expandTo(Tt, p0, Pt, f), rho = Pt / (R * e.Ts);
      return { Ts: Tt, ps: p0, V: 0, Videal: 0, M: 0, choked: false, rho, wPerA: -rho * e.V, prCrit: 1.9, npr: Pt / p0, reversed: true };
    }
    const s = sonic(Tt, Pt, f);
    let Ts, ps, V, M, choked;
    if (s.ps > p0) { choked = true; Ts = s.Ts; ps = s.ps; V = s.V; M = 1; }
    else { choked = false; const e = expandTo(Tt, Pt, p0, f); Ts = e.Ts; ps = p0; V = e.V; M = e.M; }
    const rho = ps / (R * Ts);
    return { Ts, ps, V: V * cv, Videal: V, M, choked, rho, wPerA: rho * V, prCrit: Pt / s.ps, npr: Pt / p0 };
  }
  /* corrected mass-flow parameter W sqrt(Tt) / (A Pt) at Mach M (gamma taken at Tt) */
  const mfp = (Tt, Pt, M, f = 0) => {
    const g = gamma(Tt, f); return M * Math.sqrt(g / R) * Math.pow(1 + (g - 1) / 2 * M * M, -(g + 1) / (2 * (g - 1)));
  };
  /* Stodola's ellipse: how a multi-stage turbine's flow capacity falls as its pressure ratio falls */
  const stodola = pr => Math.sqrt(Math.max(1e-6, 1 - 1 / (pr * pr)));
  const flow = Object.freeze({ totalFromStatic, staticFromTotal, expandTo, sonic, nozzle, mfp, stodola });

  /* ================================================================ component building blocks */
  /* adiabatic compression through pressure ratio PR. effType 'poly' (default) or 'isen'. */
  function compress(T1, P1, PR, eff, effType = 'poly', f = 0) {
    if (effType === 'poly') {
      const T2 = TofPhi(phi(T1, f) + R * Math.log(PR) / eff, f, T1 * Math.pow(PR, 0.3));
      return { T: T2, P: P1 * PR, dh: h(T2, f) - h(T1, f) };
    }
    const T2s = TofPhi(phi(T1, f) + R * Math.log(PR), f, T1 * Math.pow(PR, 0.286));
    const dh = (h(T2s, f) - h(T1, f)) / eff;
    return { T: TofH(h(T1, f) + dh, f, T2s), P: P1 * PR, dh };
  }
  /* adiabatic expansion that extracts specific work dh (J per kg of gas) */
  function expandDh(T1, P1, dh, eff, effType = 'poly', f = 0) {
    const T2 = TofH(h(T1, f) - dh, f, T1 - dh / 1200);
    if (effType === 'poly') { const P2 = P1 * Math.exp((phi(T2, f) - phi(T1, f)) / (eff * R)); return { T: T2, P: P2, pr: P1 / P2, PR: P1 / P2, dh }; }
    const T2s = TofH(h(T1, f) - dh / eff, f, T2);
    const P2 = P1 * Math.exp((phi(T2s, f) - phi(T1, f)) / R);
    return { T: T2, P: P2, pr: P1 / P2, PR: P1 / P2, dh };
  }
  /* adiabatic expansion through pressure ratio PR (P1/P2 > 1) */
  function expandPR(T1, P1, PR, eff, effType = 'poly', f = 0) {
    if (effType === 'poly') {
      const T2 = TofPhi(phi(T1, f) - eff * R * Math.log(PR), f, T1 * Math.pow(PR, -0.25));
      return { T: T2, P: P1 / PR, pr: PR, PR, dh: h(T1, f) - h(T2, f) };
    }
    const T2s = TofPhi(phi(T1, f) - R * Math.log(PR), f, T1 * Math.pow(PR, -0.25));
    const dh = eff * (h(T1, f) - h(T2s, f));
    return { T: TofH(h(T1, f) - dh, f, T2s), P: P1 / PR, pr: PR, PR, dh };
  }
  /* burner energy balance: fuel-air ratio that takes gas at (Tin, fin) to Tout, and the inverse */
  function farForT(Tin, fin, Tout, eta = 1, lhv = LHV) {
    // per kg of air: (1+fin) h(Tin,fin) + df (hfuel) + eta df LHV = (1+fin+df) h(Tout, fout); fuel enthalpy at T_REF
    let fout = fin + (h(Tout, fin) - h(Tin, fin)) / (eta * lhv);
    for (let i = 0; i < 30; i++) {
      const df = fout - fin;
      const F = (1 + fout) * (h(Tout, fout) - h(T_REF, fout)) - (1 + fin) * (h(Tin, fin) - h(T_REF, fin)) - eta * df * lhv;
      const dF = (h(Tout, fout) - h(T_REF, fout)) + (1 + fout) * (hB(Tout) - hB(T_REF)) / Math.pow(1 + fout, 2) - eta * lhv;
      const d = F / dF; fout -= d; if (Math.abs(d) < 1e-12) break;
    }
    return fout;
  }
  function TforFar(Tin, fin, fout, eta = 1, lhv = LHV) {
    const df = fout - fin;
    const H = ((1 + fin) * (h(Tin, fin) - h(T_REF, fin)) + eta * df * lhv) / (1 + fout) + h(T_REF, fout);
    return TofH(H, fout, Tin + df * lhv / 1200);
  }
  const components = Object.freeze({ compress, expandDh, expandPR, farForT, TforFar });

  /* ================================================================ textbook ideal-gas relations
     Calorically perfect gas with a given gamma (default cold air 1.4). These are the closed forms
     the modules teach; they do not call the real-gas model. */
  const ideal = (() => {
    const g0 = COLD.gamma;
    const T0_T = (M, g = g0) => 1 + (g - 1) / 2 * M * M;
    const p0_p = (M, g = g0) => Math.pow(T0_T(M, g), g / (g - 1));
    const rho0_rho = (M, g = g0) => Math.pow(T0_T(M, g), 1 / (g - 1));
    const A_Astar = (M, g = g0) => (1 / M) * Math.pow((2 / (g + 1)) * T0_T(M, g), (g + 1) / (2 * (g - 1)));
    /* Mach from area ratio A/A* on the subsonic or supersonic branch (bisection, robust) */
    function machFromArea(AR, supersonic = false, g = g0) {
      if (AR <= 1) return 1;
      let lo = supersonic ? 1 : 1e-6, hi = supersonic ? 50 : 1;
      for (let i = 0; i < 200; i++) {
        const mid = 0.5 * (lo + hi), v = A_Astar(mid, g);
        if (supersonic ? v < AR : v > AR) lo = mid; else hi = mid;
        if (hi - lo < 1e-12) break;
      }
      return 0.5 * (lo + hi);
    }
    /* normal shock jump conditions for upstream Mach M1 > 1 */
    function normalShock(M1, g = g0) {
      if (M1 <= 1) return { M2: M1, p2_p1: 1, T2_T1: 1, rho2_rho1: 1, p02_p01: 1 };
      const m2 = M1 * M1;
      const M2 = Math.sqrt((1 + (g - 1) / 2 * m2) / (g * m2 - (g - 1) / 2));
      const p2_p1 = 1 + 2 * g / (g + 1) * (m2 - 1);
      const rho2_rho1 = (g + 1) * m2 / ((g - 1) * m2 + 2);
      const T2_T1 = p2_p1 / rho2_rho1;
      const p02_p01 = Math.pow(rho2_rho1, g / (g - 1)) * Math.pow(1 / p2_p1, 1 / (g - 1));
      return { M2, p2_p1, T2_T1, rho2_rho1, p02_p01 };
    }
    /* Prandtl-Meyer function nu(M), radians */
    const prandtlMeyer = (M, g = g0) => {
      if (M <= 1) return 0;
      const k = Math.sqrt((g + 1) / (g - 1)), b = Math.sqrt(M * M - 1);
      return k * Math.atan(b / k) - Math.atan(b);
    };
    /* corrected flow per unit area W sqrt(Tt) / (A Pt) */
    const mfp = (M, g = g0, r = R) => M * Math.sqrt(g / r) * Math.pow(T0_T(M, g), -(g + 1) / (2 * (g - 1)));
    const critPR = (g = g0) => Math.pow((g + 1) / 2, g / (g - 1));   // choking total-to-static ratio
    /* isentropic temperature ratio for a pressure ratio, and polytropic versions */
    const isenT = (PR, g = g0) => Math.pow(PR, (g - 1) / g);
    const polyT = (PR, ep, g = g0, compressor = true) => Math.pow(PR, compressor ? (g - 1) / (g * ep) : ep * (g - 1) / g);
    /* convergent nozzle with choking test; full = true gives a fully expanded nozzle */
    function nozzle(pt, Tt, pa, cpv = COLD.cp, g = g0, full = false, r = R) {
      const crit = critPR(g); let Ts, ps, V, choked = false;
      if (!full && pt / pa >= crit) { Ts = Tt * 2 / (g + 1); ps = pt / crit; V = Math.sqrt(g * r * Ts); choked = true; }
      else { ps = pa; Ts = Tt * Math.pow(Math.min(1, pa / pt), (g - 1) / g); V = Math.sqrt(Math.max(0, 2 * cpv * (Tt - Ts))); }
      const rho = ps / (r * Ts);
      return { V, ps, Ts, rho, choked, M: V / Math.sqrt(g * r * Ts) };
    }
    return Object.freeze({ T0_T, p0_p, rho0_rho, A_Astar, machFromArea, normalShock, prandtlMeyer, mfp, critPR, isenT, polyT, nozzle });
  })();

  /* ================================================================ performance helpers */
  /* Breguet range, m: V (m/s), TSFC (kg/N/s), L/D, start and end mass */
  const breguet = (V, tsfc, LD, m0, m1) => V / (tsfc * G0) * LD * Math.log(m0 / m1);

  /* ================================================================ units (display only; SI inside) */
  const FT = 0.3048, KT = 0.514444, LBF = 4.448222, LBM = 0.45359237, PSI = 6894.757, NMI = 1852;
  const units = Object.freeze({
    FT, KT, LBF, LBM, PSI, NMI,
    KtoC: T => T - 273.15, CtoK: c => c + 273.15,
    KtoF: T => (T - 273.15) * 9 / 5 + 32, FtoK: F => (F - 32) * 5 / 9 + 273.15,
    ftToM: x => x * FT, mToFt: x => x / FT,
    ktToMs: x => x * KT, msToKt: x => x / KT,
    NtoLbf: x => x / LBF, lbfToN: x => x * LBF,
    kgToLb: x => x / LBM, lbToKg: x => x * LBM,
    PaToPsi: x => x / PSI, psiToPa: x => x * PSI,
    /* TSFC: SI kg/N/s; display g/kN/s, mg/N/s or lb/lbf/h */
    tsfcToGkNs: x => x * 1e6, tsfcToMgNs: x => x * 1e6, tsfcToLbLbfH: x => x * 3600 * G0,
    fuelKgsToLs: x => x / RHO_FUEL * 1000
  });

  /* ================================================================ self-test */
  function selfTest(verbose) {
    const pass = [], fail = [];
    const near = (name, got, want, tol, rel = false) => {
      const err = rel ? Math.abs(got / want - 1) : Math.abs(got - want);
      (err <= tol ? pass : fail).push(name + ': ' + (+got).toPrecision(6) + ' vs ' + want + (err <= tol ? '' : '  (off by ' + err.toPrecision(3) + ')'));
    };
    near('cp air 288 K', cp(288.15), 1004, 3);
    near('gamma air 288 K', gamma(288.15), 1.400, 0.003);
    near('cp products f=0.025 at 1,600 K', cp(1600, 0.025), 1300, 40);
    near('TofH inverts h', TofH(h(1234.5, 0.02), 0.02), 1234.5, 1e-6);
    near('TofPhi inverts phi', TofPhi(phi(654.3), 0), 654.3, 1e-6);
    const sl = atmosphere(0), tr = atmosphere(11000), st = atmosphere(20000), cr = atmosphere(35000 * FT);
    near('ISA sea level T', sl.T, 288.15, 1e-9); near('ISA sea level P', sl.P, 101325, 1e-6);
    near('ISA 11 km T', tr.T, 216.65, 1e-6); near('ISA 11 km P', tr.P, 22632, 2);
    near('ISA 20 km P', st.P, 5474.9, 2); near('ISA 35,000 ft P', cr.P, 23842, 15);
    near('ISA sea level a', sl.a, 340.3, 0.3); near('ISA sea level rho', sl.rho, 1.225, 0.001);
    near('ISA hot day +15', atmosphere(0, 15).T, 303.15, 1e-9);
    const fs = totalFromStatic(216.65, 23842, 0.8);
    near('Tt at M0.8 cruise', fs.Tt, 216.65 * 1.128, 0.6); near('Pt/P at M0.8', fs.Pt / 23842, 1.524, 0.003);
    near('legacy T alias', fs.T, fs.Tt, 0);
    const s = sonic(1000, 2e5); near('sonic M', s.V / Math.sqrt(gamma(s.Ts) * R * s.Ts), 1, 1e-6);
    near('critical PR near 1.85 (hot)', 2e5 / s.ps, 1.85, 0.03);
    const nz = nozzle(800, 3e5, 1e5); near('nozzle chokes at NPR 3', nz.choked ? 1 : 0, 1, 0);
    const nu = nozzle(300, 1.2e5, 1e5); near('nozzle unchoked at NPR 1.2', nu.choked ? 1 : 0, 0, 0);
    const sf = staticFromTotal(300, 1.2e5, 0.5 * nu.wPerA * 1, 1); near('staticFromTotal subsonic', sf.M < 1 ? 1 : 0, 1, 0);
    const c = compress(288.15, 101325, 10, 0.9); near('compress PR10 ep0.9 T', c.T, 288.15 * Math.pow(10, 0.2857 / 0.9), 15);
    const ci = compress(288.15, 101325, 10, 1, 'isen'); const cp1 = compress(288.15, 101325, 10, 1, 'poly');
    near('isen = poly at eff 1', ci.T, cp1.T, 1e-4);
    const ex = expandPR(1600, 3e6, 4, 0.9); const ed = expandDh(1600, 3e6, ex.dh, 0.9);
    near('expandDh inverts expandPR', ed.pr, 4, 1e-6);
    const far = farForT(800, 0, 1700, 1); near('farForT round trip', TforFar(800, 0, far, 1), 1700, 1e-4);
    near('farForT plausible', far, 0.027, 0.004);
    // textbook
    near('ideal T0/T M1', ideal.T0_T(1), 1.2, 1e-12);
    near('ideal p0/p M1', ideal.p0_p(1), 1.89293, 1e-4);
    near('ideal A/A* M2', ideal.A_Astar(2), 1.6875, 1e-4);
    near('ideal Mach from A/A* sup', ideal.machFromArea(1.6875, true), 2, 1e-6);
    near('ideal Mach from A/A* sub', ideal.machFromArea(1.6875, false), 0.3722, 1e-3);
    const ns = ideal.normalShock(2); near('shock M2 (M1=2)', ns.M2, 0.57735, 1e-4); near('shock p02/p01 (M1=2)', ns.p02_p01, 0.72087, 1e-4);
    near('Prandtl-Meyer M2 (deg)', ideal.prandtlMeyer(2) * 180 / Math.PI, 26.3798, 1e-3);
    near('critical PR 1.4', ideal.critPR(), 1.8929, 1e-4);
    near('Breguet sanity', breguet(230, 16e-6, 18, 250e3, 180e3) / 1e3, 8667, 50);
    near('units round trip', units.lbfToN(units.NtoLbf(1234)), 1234, 1e-9);
    if (verbose) {
      pass.forEach(x => console.log('  ok   ' + x)); fail.forEach(x => console.log('  FAIL ' + x));
      console.log('JetGas ' + VERSION + ': ' + pass.length + ' passed, ' + fail.length + ' failed');
    }
    return { pass, fail };
  }

  return Object.freeze({
    VERSION, R, LHV, T_REF, RHO_FUEL, P_STD, T_STD, G0, COLD, HOT, FT,
    cp, h, phi, gamma, TofH, TofPhi, entropy, thermo,
    atmosphere, ISA_LAYERS,
    totalFromStatic, staticFromTotal, expandTo, sonic, nozzle, mfp, stodola, flow,
    compress, expandDh, expandPR, farForT, TforFar, components,
    ideal, breguet, units, selfTest
  });
});
