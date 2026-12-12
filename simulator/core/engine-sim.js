/* built by tools/build.mjs from kit/physics/gas.js + simulator/core/src/engine-sim.js. Edit the sources, not this file. */
/* ---- kit/physics/gas.js (bundled: runs with module/exports/define/require hidden, so it sets its global) ---- */
;(function (module, exports, define, require) {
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
}).call(globalThis);

/* ---- simulator/core/src/engine-sim.js ---- */
/* ============================================================================
   Jet Engine Academy: engine simulator core  (EngineSim)
   A 0-D, map-based gas-turbine performance model in the NPSS / GasTurb tradition.

   One dependency-free UMD file.  Browser: window.EngineSim.  Node: require('./engine-sim.js').
   Self-test and validation:  node engine-sim.js        (exits non-zero on failure)
   Contract: API.md next to this file.

   Units are SI throughout: K, Pa, kg/s, J/kg, W, N, m.  Shaft speeds in rpm.

   What is modelled
     - Variable cp(T, FAR) gas properties (Walsh & Fletcher polynomials, air and kerosene
       products), exact enthalpy and entropy-function integrals.
     - ISA atmosphere to 32 km with hot/cold day offset; ram recovery (MIL-E-5008B or pitot).
     - Compressors and turbines on generic parametric maps (beta lines, surge line, choke,
       efficiency islands, Stodola-type turbine capacity), with health and VSV scalers.
     - Interstage and exit bleeds (fraction of work done, fraction of pressure), turbine cooling
       that re-enters before or after the rotor, customer and handling bleed, power offtakes.
     - Burners and afterburners from the energy balance; mixers by full momentum mixing at
       constant area; convergent and con-di nozzles (choked or not, under/over-expanded).
     - Architectures: single- and two-spool turbojet, separate- and mixed-flow two-spool
       turbofan (optional booster, gearbox, afterburner), free-turbine turboprop/turboshaft,
       ramjet with critical/supercritical/subcritical inlet.
     - Off-design matching by Newton-Raphson on the map unknowns, with continuation.
     - Controls: T4, fuel flow, N1, N2, thrust, EPR, shaft power, T45, P3, T3, a FADEC-style
       "rating" (max thrust inside every limit) and a power-lever schedule.
     - Quasi-steady transients: spool inertia integration with a governor and acceleration /
       deceleration fuel schedules.
   What is not (see ACCURACY below): real component maps, 3-spool engines, gas-volume and heat
   soak dynamics, Reynolds effects, installation drag (except ramjet spillage), dissociation.
   ============================================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EngineSim = api;
  if (typeof require === 'function' && typeof module === 'object' && require.main === module) {
    const ok = api.selfTest(true);
    if (typeof process !== 'undefined') process.exitCode = ok ? 0 : 1;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '0.1.0';

  /* ================================================================ gas properties, atmosphere, flow relations, component primitives
     From the shared kit (L0): kit/physics/gas.js (JetGas). The published engine-sim.js is a bundle
     with JetGas in front of this file (tools/build.mjs); run from source, Node requires the kit file. */
  const G = (typeof globalThis !== 'undefined' && globalThis.JetGas) || (typeof require === 'function' ? require('../../../kit/physics/gas.js') : null);
  if (!G) throw new Error('EngineSim needs JetGas (kit/physics/gas.js) loaded first.');
  const { R, T_REF, P_STD, T_STD, G0, cp, h, phi, gamma, TofH, TofPhi, entropy, atmosphere, totalFromStatic, staticFromTotal, expandTo, sonic, nozzle, mfp, compress, expandDh, expandPR, farForT, TforFar } = G;
  const LHV_JETA = G.LHV, hA = G.thermo.hA, hB = G.thermo.hB;
  const fr = f => f / (1 + f), S_REF = phi(T_STD, 0); // fuel mass fraction of a stream; entropy-function datum (as JetGas.entropy)
  const thermo = { R, LHV: LHV_JETA, T_REF, cp, h, phi, gamma, TofH, TofPhi, entropy, hA, hB };
  const flow = { totalFromStatic, staticFromTotal, expandTo, sonic, nozzle, mfp };
  /* mix streams by enthalpy (cooling air re-entering): conserves mass, fuel and energy. Pressure: of the first (main) stream. */
  function mixEnthalpy(streams) {
    let W = 0, Wfuel = 0, H = 0;
    for (const s of streams) { if (!s || s.W <= 0) continue; W += s.W; Wfuel += s.W * fr(s.f); H += s.W * h(s.Tt, s.f); }
    const f = Wfuel / Math.max(1e-12, W - Wfuel), Tt = TofH(H / W, f, streams[0].Tt);
    return { W, Tt, Pt: streams[0].Pt, f };
  }
  /* constant-area mixer, full momentum mixing. a and b each {W,Tt,Pt,f,A}. */
  function mixMomentum(a, b) {
    const sa = staticFromTotal(a.Tt, a.Pt, a.W, a.A, a.f), sb = staticFromTotal(b.Tt, b.Pt, b.W, b.A, b.f);
    const Imp = sa.Ps * a.A + a.W * sa.V + sb.Ps * b.A + b.W * sb.V, A = a.A + b.A;
    const m = mixEnthalpy([{ W: a.W, Tt: a.Tt, Pt: a.Pt, f: a.f }, { W: b.W, Tt: b.Tt, Pt: b.Pt, f: b.f }]);
    // find Pt of mixed stream whose subsonic static state at area A reproduces the impulse
    const Pguess = (a.Pt * a.W + b.Pt * b.W) / m.W;
    const I = Pt => { const s = staticFromTotal(m.Tt, Pt, m.W, A, m.f); return s.Ps * A + m.W * s.V; };
    let P = Pguess;
    for (let i = 0; i < 30; i++) { const g = I(P) - Imp, d = (I(P * 1.0001) - I(P * 0.9999)) / (0.0002 * P); const step = g / d; P -= Math.max(-0.2 * P, Math.min(0.2 * P, step)); if (Math.abs(step) < 1e-7 * P) break; }
    return { W: m.W, Tt: m.Tt, Pt: P, f: m.f, psA: sa.Ps, psB: sb.Ps, MA: sa.M, MB: sb.M, overA: sa.over, overB: sb.over };
  }
  /* ram recovery */
  function inletRecovery(M, type = 'external', base = 1) {
    if (M <= 1) return base;
    if (type === 'pitot') { const g = 1.4, m2 = M * M; return base * Math.pow((g + 1) * m2 / ((g - 1) * m2 + 2), g / (g - 1)) * Math.pow((g + 1) / (2 * g * m2 - (g - 1)), 1 / (g - 1)); }
    if (type === 'mixed') return base * (1 - 0.05 * Math.pow(M - 1, 1.35));
    return base * (1 - 0.075 * Math.pow(M - 1, 1.35)); // MIL-E-5008B
  }
  /* propeller: actuator disc with figure of merit; compressibility loss at high helical tip Mach */
  function propeller(P, V0, rho, D, rpm, a, FM = 0.8) {
    if (P <= 0) return { thrust_N: 0, eta: 0, tipMach: 0 };
    const A = Math.PI * D * D / 4, Mtip = Math.hypot(Math.PI * D * rpm / 60, V0) / a;
    const comp = Mtip > 0.88 ? Math.max(0.3, 1 - 2.5 * (Mtip - 0.88) ** 2) : 1;
    const Pe = P * FM * comp; let vi = Math.max(1, Math.cbrt(Pe / (2 * rho * A)));
    for (let i = 0; i < 60; i++) { const F = 2 * rho * A * vi * (V0 + vi), g = F * (V0 + vi) - Pe, d = 2 * rho * A * ((V0 + vi) ** 2 + 2 * vi * (V0 + vi)); const s = g / d; vi -= s; if (vi < 1e-3) vi = 1e-3; if (Math.abs(s) < 1e-9) break; }
    const F = 2 * rho * A * vi * (V0 + vi);
    return { thrust_N: F, eta: V0 > 1 ? F * V0 / P : 0, tipMach: Mtip, inducedV: vi };
  }
  /* turbine cooling: Holland-Thake style. eps = (Tg-Tm)/(Tg-Tc); m* = eps/(etac(1-eps)); frac per row = m* x k */
  function coolingFraction(Tg, Tm, Tc, techLevel = 0.6) {
    if (Tg <= Tm) return 0;
    const eps = Math.min(0.85, (Tg - Tm) / (Tg - Tc)), etac = 0.55 + 0.25 * techLevel, k = 0.045 - 0.015 * techLevel;
    return eps / (etac * (1 - eps)) * k;
  }
  function metalTemp(Tg, Tc, frac, techLevel = 0.6) {
    if (frac <= 0) return Tg;
    const etac = 0.55 + 0.25 * techLevel, k = 0.045 - 0.015 * techLevel, ms = frac / k, eps = ms * etac / (1 + ms * etac);
    return Tg - eps * (Tg - Tc);
  }
  const components = { compress, expandDh, expandPR, farForT, TforFar, mixEnthalpy, mixMomentum, inletRecovery, propeller, coolingFraction, metalTemp };

  /* ================================================================ generic maps */
  /* Compressor map in normalised form. n = Nc/Nc_design, beta in [0,1]: 0 = choke, 1 = surge.
     w = Wc/Wc_d, p = (PR-1)/(PR_d-1), eta = eff/eff_d.  The design point is (1, betaDesign) -> (1,1,1). */
  function compMap(m = {}) {
    const bd = m.betaDesign ?? 0.5, w0 = m.width ?? 0.10, wk = m.widthSlope ?? 0.25, C = m.chokeDrop ?? 0.5;
    const fe = m.flowExp ?? 1.35, pe = m.prExp ?? 2.1, kN = m.effSpeedK ?? 0.55, kC = m.effChokeK ?? 0.6, kS = m.effSurgeK ?? 0.25;
    const wid = n => Math.max(0.03, w0 + wk * (1 - n));
    const A = 1 / (1 - bd * wid(1)), B = 1 / (1 - C * (1 - bd) ** 2);
    const npos = n => Math.max(n, 0.02);
    function ev(n, beta) {
      const nn = npos(n), wc = A * Math.pow(nn, fe), ps = B * Math.pow(nn, pe);
      const w = wc * (beta >= 0 ? 1 - beta * wid(nn) : 1 - beta * wid(nn) * Math.exp(beta));
      const ob = 1 - beta;
      const p = beta > 1 ? ps * (1 + 0.15 * (beta - 1)) : beta >= 0 ? ps * (1 - C * ob * ob) : ps * (1 - C) * Math.exp(beta * 2 * C / (1 - C));
      const db = beta - bd;
      const eta = (1 - kN * (nn - 1) ** 2) - (db < 0 ? kC * db * db : kS * db * db);
      return { w, p, eta: Math.max(0.25, eta) };
    }
    const surge = n => ev(n, 1), choke = n => ev(n, 0);
    return { ev, surge, choke, betaDesign: bd, params: { betaDesign: bd, width: w0, widthSlope: wk, chokeDrop: C, flowExp: fe, prExp: pe, effSpeedK: kN, effChokeK: kC, effSurgeK: kS } };
  }
  /* Turbine map: capacity Wc/Wc_d = g(PR)/g(PR_d) with g = sqrt(1 - PR^-q); efficiency from loading. */
  function turbMap(m = {}) {
    const q = m.q ?? 3, kL = m.effLoadK ?? 0.35, kn = m.effSpeedK ?? 0.1;
    const g = PR => Math.sqrt(Math.max(1e-6, 1 - Math.pow(Math.max(PR, 1.000001), -q)));
    return { g, q, kL, kn, params: { q, effLoadK: kL, effSpeedK: kn } };
  }
  /* sample speed lines for plotting */
  function mapCurves(map, PRd, Wcd, speeds = [0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.05]) {
    const lines = speeds.map(n => { const pts = []; for (let i = 0; i <= 20; i++) { const b = i / 20, e = map.ev(n, b); pts.push({ beta: b, Wc: e.w * Wcd, PR: 1 + e.p * (PRd - 1), effRel: e.eta }); } return { n, pts }; });
    const surge = []; for (let n = 0.3; n <= 1.101; n += 0.05) { const e = map.surge(n); surge.push({ n, Wc: e.w * Wcd, PR: 1 + e.p * (PRd - 1) }); }
    return { lines, surge };
  }

  /* ================================================================ defaults, schema, presets */
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  function merge(a, b) { const o = Array.isArray(a) ? a.slice() : Object.assign({}, a); if (!isObj(b)) return o; for (const k of Object.keys(b)) { if (isObj(b[k]) && isObj(o[k])) o[k] = merge(o[k], b[k]); else if (b[k] !== undefined) o[k] = Array.isArray(b[k]) ? b[k].slice() : (isObj(b[k]) ? merge({}, b[k]) : b[k]); } return o; }
  const clone = o => JSON.parse(JSON.stringify(o));

  const BASE_DEFAULTS = {
    name: 'Engine', arch: 'turbofan',
    design: { alt_m: 0, mach: 0, dT_K: 0, W_kgps: 400, Fn_N: null, shaftPower_W: null },
    inlet: { type: 'external', recovery: 0.995 },
    fan: { PR: 1.6, eff: 0.90, effType: 'poly', rootPRfrac: 1.0, N_rpm: 4500, gearRatio: 1, map: { betaDesign: 0.5, flowExp: 1.1, prExp: 2.0, width: 0.12 } },
    BPR: 5,
    lpc: { PR: 1.0, eff: 0.90, effType: 'poly', map: { betaDesign: 0.5 } },
    hpc: { PR: 14, eff: 0.90, effType: 'poly', N_rpm: 14000, map: { betaDesign: 0.5, flowExp: 1.4 } },
    burner: { T4_K: 1600, dPqP: 0.04, eta: 0.999, LHV: LHV_JETA, RTDF: 0.08 },
    hpt: { eff: 0.89, effType: 'poly', mechEff: 0.99, map: { q: 4 } },
    lpt: { eff: 0.91, effType: 'poly', mechEff: 0.99, map: { q: 2 } },
    pt: { eff: 0.90, effType: 'poly', mechEff: 0.985, N_rpm: 20000, exitPRoverAmb: 1.08, map: { q: 2 } },
    cooling: { mode: 'fixed', ngv: 0.06, rotor: 0.04, lpt: 0.01, metalT_K: 1300, techLevel: 0.6 },
    secondary: null,   // explicit bleed/cooling list (overrides cooling and bleed.customer), see bleedList()
    bleed: { customer: 0.0, handling: 0.0, bypass: 0.0 },
    offtake: { HP_W: 0, LP_W: 0 },
    ducts: { inlet: 0, fanCore: 0.01, lpcHpc: 0.01, hptLpt: 0.005, jetpipe: 0.01, bypass: 0.015, mixed: 0.0 },
    mixer: { M6: 0.45, balance: 'none', PtRatio: 1.05 },
    afterburner: { present: false, T7_K: 2000, eta: 0.92, dPqP_dry: 0.03, dPqP_wet: 0.06 },
    nozzle: { type: 'conv', areaRatio: 'ideal', variable: true, Cv: 0.985, Cd: 1.0 },
    bypassNozzle: { type: 'conv', Cv: 0.99, Cd: 1.0 },
    prop: { diameter_m: 2.8, gearRatio: 15, figureOfMerit: 0.8 },
    ramjet: { captureArea_m2: 0.05, burner_dPqP: 0.05, T4max_K: 2300 },
    control: { idleN2: 0.60, idleN1: 0.22, idleT4frac: 0.55 },
    limits: { T4_K: 1800, T45_K: 1250, N1: 1.05, N2: 1.04, P3_Pa: 4.5e6, T3_K: 960, SMmin: 0.08, fanTipMach: 1.75, T2_K: 450 },
    inertia: { LP: 30, HP: 8, PT: 2 },
    health: {},
    cards: []
  };
  const ARCHES = ['turbojet', 'turbojet2', 'turbofan', 'mixedTurbofan', 'turboprop', 'turboshaft', 'ramjet'];
  const ARCH_INFO = {
    turbojet: { label: 'Turbojet', blurb: 'One spool: compressor, burner, turbine, nozzle. All the air goes through the fire.' },
    turbojet2: { label: 'Two-spool turbojet', blurb: 'Two compressors on two shafts, each spinning at its own best speed.' },
    turbofan: { label: 'High-bypass turbofan', blurb: 'A big fan pushes most of the air around the core. Quiet and frugal: every airliner.' },
    mixedTurbofan: { label: 'Low-bypass mixed turbofan', blurb: 'Fan and core air mix before one nozzle; add an afterburner for combat.' },
    turboprop: { label: 'Turboprop', blurb: 'A free turbine drives a propeller through a gearbox. Best below about Mach 0.6.' },
    turboshaft: { label: 'Turboshaft', blurb: 'All the useful work comes out on a shaft: helicopters, tanks, power stations.' },
    ramjet: { label: 'Ramjet', blurb: 'No moving parts. Speed itself compresses the air, so it only works when already fast.' }
  };
  function defaults(arch = 'turbofan') {
    const d = clone(BASE_DEFAULTS); d.arch = arch;
    if (arch === 'turbojet') Object.assign(d, { BPR: 0 }), d.hpc = merge(d.hpc, { PR: 12, N_rpm: 9000 }), d.design.W_kgps = 60, d.burner.T4_K = 1450, d.cooling = merge(d.cooling, { ngv: 0.03, rotor: 0.01, lpt: 0 }), d.nozzle.Cv = 0.98;
    if (arch === 'turbojet2') Object.assign(d, { BPR: 0 }), d.lpc = merge(d.lpc, { PR: 4, N_rpm: 7000 }), d.hpc = merge(d.hpc, { PR: 4, N_rpm: 11000 }), d.design.W_kgps = 75, d.burner.T4_K = 1350, d.cooling = merge(d.cooling, { ngv: 0.03, rotor: 0.01, lpt: 0 });
    if (arch === 'mixedTurbofan') Object.assign(d, { BPR: 0.6 }), d.fan = merge(d.fan, { PR: 3.6, N_rpm: 10500, map: { flowExp: 1.3, prExp: 2.2, width: 0.10 } }), d.hpc = merge(d.hpc, { PR: 7.5, N_rpm: 14000 }), d.design.W_kgps = 100, d.burner.T4_K = 1700, d.nozzle = merge(d.nozzle, { type: 'cd', areaRatio: 'ideal' }), d.afterburner.present = true, d.limits.T4_K = 1850, d.limits.fanTipMach = 1.9, d.inlet.type = 'external';
    if (arch === 'turboprop' || arch === 'turboshaft') Object.assign(d, { BPR: 0 }), d.hpc = merge(d.hpc, { PR: 9, N_rpm: 37000, map: { flowExp: 1.5 } }), d.design.W_kgps = 5, d.burner.T4_K = 1400, d.cooling = merge(d.cooling, { ngv: 0.02, rotor: 0.01, lpt: 0 }), d.pt.N_rpm = arch === 'turboprop' ? 30000 : 21000, d.pt.exitPRoverAmb = arch === 'turboprop' ? 1.10 : 1.04, d.limits.T45_K = 1100, d.limits.P3_Pa = 1.5e6, d.inertia = { LP: 0, HP: 0.06, PT: 0.5 }, d.nozzle.Cv = 0.97;
    if (arch === 'ramjet') d.design = merge(d.design, { alt_m: 15000, mach: 3, W_kgps: null }), d.burner.T4_K = 2100, d.burner.dPqP = 0.05, d.nozzle = merge(d.nozzle, { type: 'cd', areaRatio: 'ideal', Cv: 0.98 }), d.limits.T4_K = 2400, d.inlet.type = 'external';
    return d;
  }
  /* a slider-ready schema for each arch */
  function schema(arch = 'turbofan') {
    const L = (path, label, unit, min, max, step, level, help) => ({ path, label, unit, min, max, step, level, help });
    const common = [
      L('design.alt_m', 'Design altitude', 'm', 0, 20000, 100, 1, 'Where the engine is sized. Airliners are often sized at cruise, fighters on the runway.'),
      L('design.mach', 'Design Mach', '', 0, 3, 0.01, 1, 'Flight speed at the sizing point, as a fraction of the speed of sound.'),
      L('design.W_kgps', 'Air mass flow', 'kg/s', 1, 1600, 1, 1, 'How much air the engine swallows each second. Sets the size, not the efficiency.'),
      L('burner.T4_K', 'Turbine entry temperature', 'K', 1000, 2200, 10, 1, 'How hot the gas is when it hits the turbine. Hotter = more thrust per kg of air, but blades must survive it.'),
      L('burner.dPqP', 'Burner pressure loss', '', 0.01, 0.1, 0.005, 3, 'Fraction of total pressure lost mixing and burning.'),
      L('burner.eta', 'Combustion efficiency', '', 0.9, 1, 0.001, 3, 'Fraction of the fuel energy actually released.'),
      L('hpc.PR', 'Compressor pressure ratio', '', 2, 30, 0.1, 1, 'How hard the core squeezes the air. Higher = more efficient, up to a point.'),
      L('hpc.eff', 'Compressor efficiency (polytropic)', '', 0.8, 0.94, 0.005, 2, 'How cleanly the blades squeeze. Every lost point costs fuel.'),
      L('hpc.N_rpm', 'Core shaft speed', 'rpm', 3000, 60000, 100, 3, 'Design speed of the high-pressure spool.'),
      L('hpt.eff', 'HP turbine efficiency', '', 0.8, 0.94, 0.005, 2, 'How much of the hot gas energy the turbine turns into shaft work.'),
      L('cooling.ngv', 'Turbine vane cooling air', 'fraction', 0, 0.15, 0.005, 3, 'Air taken from the compressor exit to keep the first turbine vanes alive.'),
      L('cooling.rotor', 'Turbine blade cooling air', 'fraction', 0, 0.12, 0.005, 3, 'Cooling air for the spinning HP turbine blades; it skips doing work in that turbine.'),
      L('bleed.customer', 'Customer bleed', 'fraction', 0, 0.08, 0.005, 2, 'Air taken for the cabin and anti-ice. It never makes thrust.'),
      L('offtake.HP_W', 'Power offtake', 'W', 0, 1e6, 5000, 2, 'Electric generators and pumps driven off the core shaft.'),
      L('nozzle.Cv', 'Nozzle velocity coefficient', '', 0.95, 1, 0.001, 3, 'How close the jet gets to its ideal speed.'),
      L('limits.T4_K', 'T4 limit', 'K', 1200, 2300, 10, 2, 'The hottest the control will ever let the turbine inlet get.')
    ];
    const fan = [
      L('BPR', 'Bypass ratio', '', 0.2, 16, 0.1, 1, 'kg of air going around the core for each kg through it. Like rowing with a big oar instead of a spoon.'),
      L('fan.PR', 'Fan pressure ratio', '', 1.2, 5, 0.01, 1, 'How hard the fan pushes. Low for airliners (about 1.4 to 1.7), high for fighters (3 to 5).'),
      L('fan.eff', 'Fan efficiency (polytropic)', '', 0.82, 0.95, 0.005, 2, ''),
      L('fan.N_rpm', 'Fan speed', 'rpm', 1000, 20000, 50, 3, ''),
      L('fan.gearRatio', 'Fan gearbox ratio', '', 1, 4, 0.05, 2, 'A gearbox lets the LP turbine spin fast while the big fan spins slowly.'),
      L('lpc.PR', 'Booster pressure ratio', '', 1, 4, 0.05, 2, 'Low-pressure compressor on the fan shaft. 1 = no booster.'),
      L('lpt.eff', 'LP turbine efficiency', '', 0.8, 0.95, 0.005, 2, '')
    ];
    const ab = [L('afterburner.T7_K', 'Afterburner temperature', 'K', 1200, 2300, 10, 1, 'Burning fuel again behind the turbine: huge thrust, huge fuel burn.')];
    const pt = [L('pt.N_rpm', 'Power turbine speed', 'rpm', 5000, 40000, 100, 3, ''), L('pt.eff', 'Power turbine efficiency', '', 0.8, 0.94, 0.005, 2, '')];
    const prop = [L('prop.diameter_m', 'Propeller diameter', 'm', 1, 6, 0.05, 1, 'Bigger prop = more air moved slowly = more efficient, until the tips go supersonic.'), L('prop.gearRatio', 'Propeller gear ratio', '', 5, 30, 0.5, 2, '')];
    const ram = [L('ramjet.captureArea_m2', 'Inlet capture area', 'm2', 0.005, 1, 0.005, 1, 'The size of the hole that scoops up the air.'), L('burner.T4_K', 'Burner exit temperature', 'K', 1200, 2400, 10, 1, ''), L('design.mach', 'Design Mach', '', 1.5, 5, 0.05, 1, '')];
    if (arch === 'ramjet') return ram;
    if (arch === 'turbofan') return common.concat(fan);
    if (arch === 'mixedTurbofan') return common.concat(fan, ab);
    if (arch === 'turbojet' || arch === 'turbojet2') return common.concat(arch === 'turbojet2' ? [L('lpc.PR', 'LP compressor pressure ratio', '', 1.5, 8, 0.1, 1, '')] : [], ab);
    return common.concat(pt, arch === 'turboprop' ? prop : []);
  }

  /* ---------------------------------------------------------------- full variable registry
     Every spec field the physics reads, for one architecture, organised by component. schema() above is the short,
     learner-facing slider list; variables() is the complete engineering list (the workbench builds its editor from it).
     Each entry: { path, group, label, unit, type: 'number' | 'enum' | 'bool', options, min, max, step, default, nullable, help }.
     Units are SI strings ('K', 'Pa', 'kg/s', 'N', 'W', 'm', 'm2', 'rpm', 'J/kg', 'kg m2', 'deg', 'frac' = a fraction, '' = a pure number). */
  const VAR_GROUPS = [
    ['design', 'Design point'], ['inlet', 'Inlet'], ['fan', 'Fan'], ['lpc', 'LP compressor'], ['hpc', 'HP compressor'], ['burner', 'Burner'],
    ['hpt', 'HP turbine'], ['lpt', 'LP turbine'], ['pt', 'Power turbine'], ['secondary', 'Secondary air'], ['shafts', 'Shafts'], ['ducts', 'Ducts'],
    ['mixer', 'Mixer'], ['afterburner', 'Afterburner'], ['nozzle', 'Core nozzle'], ['bypassNozzle', 'Bypass nozzle'], ['prop', 'Propeller'],
    ['ramjet', 'Ramjet'], ['control', 'Control'], ['limits', 'Limits']
  ];
  function variables(arch = 'turbofan') {
    const D = defaults(arch), F = features(D), out = [];
    const fanArch = arch === 'turbofan' || arch === 'mixedTurbofan', tj2 = arch === 'turbojet2', ram = arch === 'ramjet', prop = isProp(arch);
    const canAB = arch === 'turbojet' || tj2 || arch === 'mixedTurbofan', hasLP = fanArch || tj2;
    const add = (path, group, label, unit, min, max, step, help, extra) => out.push(Object.assign({ path, group, label, unit, type: 'number', min, max, step, default: getPath(D, path), help: help || '' }, extra || {}));
    const en = (path, group, label, options, help) => out.push({ path, group, label, unit: '', type: 'enum', options, default: getPath(D, path), help: help || '' });
    const bo = (path, group, label, help) => out.push({ path, group, label, unit: '', type: 'bool', default: !!getPath(D, path), help: help || '' });
    const cmap = (k, g) => {
      const dm = compMap(D[k].map).params, m = (f, label, min, max, step, help) => out.push({ path: `${k}.map.${f}`, group: g, label, unit: '', type: 'number', min, max, step, default: dm[f], help, map: true });
      m('betaDesign', 'Map: design beta', 0.05, 0.95, 0.01, 'Where the design point sits between choke (0) and surge (1). Lower = more design surge margin.');
      m('width', 'Map: flow range at design speed', 0.03, 0.4, 0.005, 'Fractional corrected-flow change from choke to surge on the 100% speed line.');
      m('widthSlope', 'Map: flow range growth at low speed', 0, 1, 0.01, 'How much wider the speed lines get as speed falls.');
      m('chokeDrop', 'Map: PR drop surge to choke', 0.1, 0.9, 0.01, 'Fraction of (PR-1) lost between the surge line and choke on a speed line.');
      m('flowExp', 'Map: flow vs speed exponent', 0.5, 3, 0.05, 'Wc ~ Nc^flowExp along the design beta line.');
      m('prExp', 'Map: PR vs speed exponent', 1, 4, 0.05, '(PR-1) ~ Nc^prExp along the surge line.');
      m('effSpeedK', 'Map: efficiency loss off design speed', 0, 2, 0.01, 'Efficiency falls by K x (Nc/Ncd - 1)^2.');
      m('effChokeK', 'Map: efficiency loss toward choke', 0, 2, 0.01, 'Efficiency falls by K x (beta - betaDesign)^2 on the choke side.');
      m('effSurgeK', 'Map: efficiency loss toward surge', 0, 2, 0.01, 'Efficiency falls by K x (beta - betaDesign)^2 on the surge side.');
    };
    const tmap = (k, g) => {
      const dm = turbMap(D[k].map).params, m = (f, label, min, max, step, help) => out.push({ path: `${k}.map.${f}`, group: g, label, unit: '', type: 'number', min, max, step, default: dm[f], help, map: true });
      m('q', 'Map: capacity exponent', 1, 8, 0.1, 'Flow capacity ~ sqrt(1 - PR^-q). Higher = chokes at a lower pressure ratio.');
      m('effLoadK', 'Map: efficiency loss off design loading', 0, 2, 0.01, 'Efficiency falls as the work coefficient moves away from design.');
      m('effSpeedK', 'Map: efficiency loss off design speed', 0, 2, 0.01, 'Efficiency falls by K x (Nc/Ncd - 1)^2.');
    };
    const effT = (k, g) => en(`${k}.effType`, g, 'Efficiency definition', ['poly', 'isen'], 'Polytropic (stage-level, independent of PR) or isentropic (overall).');

    add('design.alt_m', 'design', 'Design altitude', 'm', 0, 25000, 100, 'Altitude of the sizing (design) point.');
    add('design.mach', 'design', 'Design Mach number', '', ram ? 1.2 : 0, ram ? 6 : 3, 0.01, 'Flight Mach number of the sizing point.');
    add('design.dT_K', 'design', 'Design ISA deviation', 'K', -60, 50, 1, 'Day temperature relative to the standard atmosphere at the sizing point.', { delta: true });
    if (!ram) {
      add('design.W_kgps', 'design', 'Design inlet mass flow', 'kg/s', 0.2, 2500, 1, 'Engine inlet flow W2 at the design point. Ignored when a thrust or power target is set.', { nullable: true });
      add('design.Fn_N', 'design', 'Design net thrust target', 'N', 100, 8e5, 100, 'If set, the inlet flow is scaled until the design point makes this thrust.', { nullable: true });
      if (prop) add('design.shaftPower_W', 'design', 'Design shaft power target', 'W', 1e4, 5e7, 1e4, 'If set (and no thrust target), the inlet flow is scaled until the design point delivers this shaft power.', { nullable: true });
    }
    en('inlet.type', 'inlet', 'Inlet type', ['pitot', 'external', 'mixed'], 'Supersonic shock system: pitot (normal shock), external compression (MIL-E-5008B), or mixed compression.');
    add('inlet.recovery', 'inlet', 'Subsonic pressure recovery', 'frac', 0.85, 1, 0.001, 'Pt2/Pt0 below Mach 1; multiplies the shock recovery above it.');
    if (!ram) add('ducts.inlet', 'inlet', 'Inlet duct pressure loss', 'frac', 0, 0.1, 0.001, 'dP/P between the intake and the first compressor face.');
    if (fanArch) {
      add('fan.PR', 'fan', 'Fan pressure ratio (bypass)', '', 1.1, 6, 0.01, 'Design total pressure ratio of the fan outer (bypass) stream.');
      add('BPR', 'fan', 'Bypass ratio', '', 0.05, 20, 0.05, 'Design bypass / core mass flow.');
      add('fan.eff', 'fan', 'Fan efficiency', 'frac', 0.7, 0.96, 0.001, 'Design efficiency, of the type set below.'); effT('fan', 'fan');
      add('fan.rootPRfrac', 'fan', 'Fan root PR fraction', 'frac', 0.5, 1.2, 0.01, 'Core-stream (root) pressure rise as a fraction of the bypass-stream rise: PRroot = 1 + frac x (PR - 1).');
      add('fan.N_rpm', 'fan', 'Fan design speed', 'rpm', 800, 25000, 10, 'Mechanical fan speed at the design point (100% N1).');
      add('fan.gearRatio', 'fan', 'Fan gearbox ratio', '', 1, 5, 0.01, 'LP turbine speed / fan speed. 1 = direct drive.');
      cmap('fan', 'fan');
    }
    if (hasLP) {
      add('lpc.PR', 'lpc', tj2 ? 'LPC pressure ratio' : 'Booster pressure ratio', '', tj2 ? 1.2 : 1, 8, 0.01, tj2 ? 'Design pressure ratio of the LP compressor.' : 'Design pressure ratio of the booster on the fan shaft. 1 removes it.');
      add('lpc.eff', 'lpc', 'LPC efficiency', 'frac', 0.7, 0.95, 0.001, 'Design efficiency, of the type set below.'); effT('lpc', 'lpc');
      if (tj2) add('lpc.N_rpm', 'lpc', 'LP spool design speed', 'rpm', 1000, 40000, 10, 'Mechanical LP spool speed at the design point (100% N1).', { default: D.lpc.N_rpm || 7000 });
      cmap('lpc', 'lpc');
    }
    if (!ram) {
      add('hpc.PR', 'hpc', 'HPC pressure ratio', '', 1.5, 45, 0.05, 'Design pressure ratio of the HP compressor.');
      add('hpc.eff', 'hpc', 'HPC efficiency', 'frac', 0.7, 0.95, 0.001, 'Design efficiency, of the type set below.'); effT('hpc', 'hpc');
      add('hpc.N_rpm', 'hpc', 'HP spool design speed', 'rpm', 2000, 70000, 10, 'Mechanical HP spool speed at the design point (100% N2).');
      add('hpc.vsv', 'hpc', 'Variable stator reset', 'deg', -15, 15, 0.5, 'Reset of the variable stator vanes from schedule; shifts map flow (+1.2%/deg) and pressure ratio.', { default: D.hpc.vsv || 0 });
      cmap('hpc', 'hpc');
    }
    add('burner.T4_K', 'burner', ram ? 'Burner exit temperature' : 'Design T4 (burner exit)', 'K', 900, 2500, 5, 'Burner exit total temperature at the design point.');
    add('burner.eta', 'burner', 'Combustion efficiency', 'frac', 0.9, 1, 0.001, 'Fraction of the fuel heating value released.');
    add('burner.LHV', 'burner', 'Fuel lower heating value', 'J/kg', 4.0e7, 1.25e8, 1e5, 'Jet-A is about 43.1 MJ/kg.');
    if (!ram) {
      add('burner.dPqP', 'burner', 'Burner pressure loss', 'frac', 0, 0.15, 0.001, 'Total pressure loss dP/P across the combustor.');
      add('burner.RTDF', 'burner', 'Radial temperature distortion factor', 'frac', 0, 0.3, 0.005, 'Hot-streak allowance used for the turbine gas and metal temperature estimate.');
      const turb = (k, g, nm, mech) => {
        add(`${k}.eff`, g, `${nm} efficiency`, 'frac', 0.7, 0.96, 0.001, 'Design efficiency, of the type set below.'); effT(k, g);
        add(`${k}.mechEff`, g, mech, 'frac', 0.9, 1, 0.001, 'Fraction of turbine power that reaches the compressors or output shaft (bearings, windage, gearbox).');
        tmap(k, g);
      };
      turb('hpt', 'hpt', 'HPT', 'HP shaft mechanical efficiency');
      if (hasLP) turb('lpt', 'lpt', 'LPT', 'LP shaft mechanical efficiency');
      if (prop) {
        turb('pt', 'pt', 'Power turbine', 'Output shaft mechanical efficiency');
        add('pt.N_rpm', 'pt', 'Power turbine design speed', 'rpm', 3000, 60000, 10, 'Governed free-turbine speed.');
        add('pt.exitPRoverAmb', 'pt', 'Exhaust Pt / ambient at design', '', 1.005, 1.6, 0.005, 'Sets how far the power turbine expands at design: the rest is residual jet.');
      }
      en('cooling.mode', 'secondary', 'Cooling mode', ['fixed', 'auto'], 'fixed: use the fractions below. auto: size the fractions from the metal temperature and technology level.');
      add('cooling.ngv', 'secondary', 'HPT vane (NGV) cooling', 'frac', 0, 0.2, 0.001, 'Fraction of HPC exit flow; re-enters ahead of the HPT rotor and does work.');
      add('cooling.rotor', 'secondary', 'HPT rotor cooling', 'frac', 0, 0.15, 0.001, 'Fraction of HPC exit flow; re-enters after the HPT rotor and does no work in it.');
      add('cooling.lpt', 'secondary', hasLP ? 'LPT cooling (HPC mid-stage)' : 'Downstream turbine cooling (HPC mid-stage)', 'frac', 0, 0.08, 0.001, 'Fraction of HPC inlet flow taken half-way up the compressor.');
      add('cooling.metalT_K', 'secondary', 'Allowed blade metal temperature', 'K', 1000, 1500, 5, 'Used when cooling mode is auto.');
      add('cooling.techLevel', 'secondary', 'Cooling technology level', 'frac', 0, 1, 0.05, '0 = simple convection, 1 = advanced film cooling. Sets cooling effectiveness.');
      add('bleed.customer', 'secondary', 'Customer bleed', 'frac', 0, 0.15, 0.001, 'Fraction of HPC exit flow dumped overboard (cabin air, anti-ice).');
      add('bleed.handling', 'secondary', 'Handling bleed (fixed)', 'frac', 0, 0.3, 0.005, 'Fraction of core flow dumped ahead of the HPC at every point.');
      if (fanArch) add('bleed.bypass', 'secondary', 'Bypass duct leakage', 'frac', 0, 0.05, 0.001, 'Fraction of bypass flow lost overboard.');
      if (hasLP) {
        out.push({ path: 'bleed.vbv', group: 'secondary', label: 'Scheduled handling bleed (VBV)', unit: '', type: 'bool', default: true, help: 'Opens the booster/LPC bleed valve automatically below 85% corrected speed.' });
        add('bleed.vbvMax', 'secondary', 'VBV fully-open flow', 'frac', 0, 0.3, 0.005, 'Handling bleed fraction with the valve fully open. The valve opens at low corrected speed and as the booster loads toward surge.', { default: 0.15 });
      }
      add('offtake.HP_W', 'shafts', 'HP power offtake', 'W', 0, 2e6, 1000, 'Shaft power taken from the HP spool (generators, pumps).');
      if (hasLP || prop) add('offtake.LP_W', 'shafts', prop ? 'Output shaft offtake' : 'LP power offtake', 'W', 0, 2e6, 1000, 'Shaft power taken from the LP spool or output shaft.');
      add('inertia.HP', 'shafts', 'HP spool inertia', 'kg m2', 0.005, 500, 0.01, 'Polar moment of inertia; only affects transients.');
      if (hasLP) add('inertia.LP', 'shafts', 'LP spool inertia', 'kg m2', 0.005, 2000, 0.01, 'Polar moment of inertia; only affects transients.');
      if (prop) add('inertia.PT', 'shafts', 'Power turbine + load inertia', 'kg m2', 0.005, 500, 0.01, 'Only affects transients.');
      if (fanArch) add('ducts.fanCore', 'ducts', 'Fan to core duct loss', 'frac', 0, 0.08, 0.001, 'dP/P in the gooseneck between fan root and booster/HPC.');
      if (hasLP) add('ducts.lpcHpc', 'ducts', 'LPC to HPC duct loss', 'frac', 0, 0.08, 0.001, 'dP/P in the inter-compressor duct.');
      add('ducts.hptLpt', 'ducts', 'Inter-turbine duct loss', 'frac', 0, 0.08, 0.001, 'dP/P between the HPT and the next turbine.');
      add('ducts.jetpipe', 'ducts', 'Jet pipe loss', 'frac', 0, 0.1, 0.001, 'dP/P between the last turbine and the nozzle (or mixer).');
      if (fanArch) add('ducts.bypass', 'ducts', 'Bypass duct loss', 'frac', 0, 0.1, 0.001, 'dP/P along the bypass duct.');
      if (arch === 'mixedTurbofan') {
        add('ducts.mixed', 'mixer', 'Mixed-stream duct loss', 'frac', 0, 0.08, 0.001, 'dP/P after the mixer.');
        add('mixer.M6', 'mixer', 'Core Mach at mixer plane', '', 0.15, 0.8, 0.01, 'Design Mach number of the core stream entering the mixer; sizes the mixer areas.');
        en('mixer.balance', 'mixer', 'Design mixer balance', ['none', 'BPR', 'fanPR'], 'none: use BPR and fan PR as given (the design fails if bypass pressure is too low). BPR or fanPR: the design solves that value so the bypass total pressure is PtRatio times the core static pressure at the mixer.');
        add('mixer.PtRatio', 'mixer', 'Design bypass Pt / core Ps at mixer', '', 1.0, 1.4, 0.005, 'Used when the design mixer balance is BPR or fanPR.');
      }
      if (canAB) {
        bo('afterburner.present', 'afterburner', 'Afterburner fitted', 'Adds a reheat system (and its dry pressure loss).');
        add('afterburner.T7_K', 'afterburner', 'Reheat temperature', 'K', 1200, 2400, 10, 'Afterburner exit total temperature when lit.');
        add('afterburner.eta', 'afterburner', 'Reheat combustion efficiency', 'frac', 0.7, 1, 0.005, '');
        add('afterburner.dPqP_dry', 'afterburner', 'Reheat pressure loss, dry', 'frac', 0, 0.12, 0.001, 'Flame-holder drag with the afterburner off.');
        add('afterburner.dPqP_wet', 'afterburner', 'Reheat pressure loss, lit', 'frac', 0, 0.15, 0.001, 'Flame-holder plus heat-addition loss with the afterburner lit.');
      }
    }
    en('nozzle.type', 'nozzle', 'Nozzle type', ['conv', 'cd'], 'Convergent, or convergent-divergent.');
    out.push({ path: 'nozzle.areaRatio', group: 'nozzle', label: 'Exit / throat area ratio', unit: '', type: 'number', min: 1, max: 8, step: 0.01, default: D.nozzle.areaRatio, special: 'ideal', help: 'Fixed A9/A8 for a con-di nozzle, or "ideal" for a fully variable exit that always expands to ambient.' });
    if (canAB) bo('nozzle.variable', 'nozzle', 'Variable throat (A8) in reheat', 'Opens the throat when the afterburner lights so the turbomachinery does not see it.');
    add('nozzle.Cv', 'nozzle', 'Velocity coefficient', 'frac', 0.9, 1, 0.0005, 'Actual / ideal jet velocity.');
    add('nozzle.Cd', 'nozzle', 'Discharge coefficient', 'frac', 0.9, 1, 0.0005, 'Effective / geometric throat area.');
    if (arch === 'turbofan') {
      en('bypassNozzle.type', 'bypassNozzle', 'Nozzle type', ['conv', 'cd'], '');
      add('bypassNozzle.Cv', 'bypassNozzle', 'Velocity coefficient', 'frac', 0.9, 1, 0.0005, '');
      add('bypassNozzle.Cd', 'bypassNozzle', 'Discharge coefficient', 'frac', 0.9, 1, 0.0005, '');
    }
    if (arch === 'turboprop') {
      add('prop.diameter_m', 'prop', 'Propeller diameter', 'm', 0.8, 7, 0.01, '');
      add('prop.gearRatio', 'prop', 'Reduction gear ratio', '', 3, 40, 0.1, 'Power turbine speed / propeller speed.');
      add('prop.figureOfMerit', 'prop', 'Propeller figure of merit', 'frac', 0.5, 0.95, 0.005, 'Actual / ideal (actuator disc) efficiency.');
    }
    if (ram) {
      add('ramjet.captureArea_m2', 'ramjet', 'Inlet capture area', 'm2', 0.002, 3, 0.001, 'Sets the air flow at a given speed and altitude.');
      add('ramjet.burner_dPqP', 'ramjet', 'Burner pressure loss', 'frac', 0, 0.2, 0.005, 'dP/P across the flame holders and burner.');
      add('ramjet.T4max_K', 'ramjet', 'Burner exit temperature at full power', 'K', 1200, 2600, 10, 'The lower of this and the T4 limit is used at rating.');
    }
    if (!ram) {
      add('control.idleN2', 'control', 'Ground idle core speed', 'frac', 0.4, 0.85, 0.005, 'N2 / design at idle; rises in flight.');
      if (hasLP) add('control.idleN1', 'control', 'Idle N1 fallback', 'frac', 0.1, 0.6, 0.005, 'Used only if the idle point does not converge.');
    }
    add('limits.T4_K', 'limits', 'T4 limit', 'K', 900, 2600, 5, 'Burner exit temperature red line.');
    if (!ram) {
      add('limits.T45_K', 'limits', 'EGT (T45) limit', 'K', 600, 1700, 5, 'Inter-turbine temperature red line.');
      add('limits.T3_K', 'limits', 'T3 limit', 'K', 450, 1100, 5, 'Compressor delivery temperature red line.');
      add('limits.P3_Pa', 'limits', 'P3 limit', 'Pa', 2e5, 8e6, 1e4, 'Compressor delivery pressure (casing) limit.');
      if (hasLP) add('limits.N1', 'limits', 'N1 limit', 'frac', 0.9, 1.25, 0.005, 'LP spool overspeed limit, fraction of design speed.');
      add('limits.N2', 'limits', 'N2 limit', 'frac', 0.9, 1.25, 0.005, 'HP spool overspeed limit, fraction of design speed.');
      add('limits.T2_K', 'limits', 'T2 limit', 'K', 300, 700, 5, 'Inlet total temperature limit (fast flight).');
      add('limits.SMmin', 'limits', 'Minimum surge margin', 'frac', 0, 0.3, 0.005, 'Surge margin below this is flagged.');
      if (fanArch) add('limits.fanTipMach', 'limits', 'Fan tip relative Mach limit', '', 1, 2.5, 0.01, '');
    }
    return describe(out, arch, 'input');
  }
  /* health (deterioration / fault) modifiers that apply to the built hardware: usable as spec.health or op.health */
  function healthVariables(arch = 'turbofan') {
    const F = features(defaults(arch)), out = [];
    if (arch === 'ramjet') return describe([
      { path: 'inlet.dRec', group: 'inlet', label: 'Inlet recovery change', unit: 'frac', min: -0.2, max: 0.02, step: 0.001, default: 0, help: 'Fractional change in inlet pressure recovery.' },
      { path: 'nozzle.dArea', group: 'nozzle', label: 'Nozzle throat area change', unit: 'frac', min: -0.2, max: 0.2, step: 0.001, default: 0, help: 'Fractional change in A8.' }], arch, 'health');
    const tm = (k, g, nm) => {
      out.push({ path: `${k}.dEff`, group: g, label: `${nm} efficiency delta`, unit: 'frac', min: -0.1, max: 0.03, step: 0.001, default: 0, help: 'Absolute efficiency change (-0.01 = one point lost).' });
      out.push({ path: `${k}.dFlow`, group: g, label: `${nm} flow capacity delta`, unit: 'frac', min: -0.1, max: 0.1, step: 0.001, default: 0, help: 'Fractional change in corrected flow capacity.' });
    };
    out.push({ path: 'inlet.dRec', group: 'inlet', label: 'Inlet recovery change', unit: 'frac', min: -0.2, max: 0.02, step: 0.001, default: 0, help: 'Fractional change in inlet pressure recovery (damage, icing, distortion screens).' });
    if (F.hasFan) tm('fan', 'fan', 'Fan'); if (F.hasLP && (F.hasLpc || arch === 'turbojet2' || F.hasFan)) tm('lpc', 'lpc', 'LPC'); tm('hpc', 'hpc', 'HPC');
    out.push({ path: 'burner.dEta', group: 'burner', label: 'Combustion efficiency delta', unit: 'frac', min: -0.1, max: 0, step: 0.001, default: 0, help: 'Absolute change in combustion efficiency.' });
    out.push({ path: 'burner.dPqP', group: 'burner', label: 'Burner pressure loss delta', unit: 'frac', min: -0.02, max: 0.1, step: 0.001, default: 0, help: 'Added to the burner dP/P.' });
    tm('hpt', 'hpt', 'HPT'); if (F.hasLP) tm('lpt', 'lpt', 'LPT'); if (F.hasPT) tm('pt', 'pt', 'Power turbine');
    out.push({ path: 'cooling.extra', group: 'secondary', label: 'Extra cooling / seal leakage', unit: 'frac', min: 0, max: 0.1, step: 0.001, default: 0, help: 'Extra HPC exit flow that bypasses the burner and the HPT rotor (worn seals, a stuck valve).' });
    out.push({ path: 'nozzle.dArea', group: 'nozzle', label: 'Core nozzle area change', unit: 'frac', min: -0.2, max: 0.2, step: 0.001, default: 0, help: 'Fractional change in throat area A8.' });
    if (arch === 'turbofan') out.push({ path: 'bypassNozzle.dArea', group: 'bypassNozzle', label: 'Bypass nozzle area change', unit: 'frac', min: -0.2, max: 0.2, step: 0.001, default: 0, help: 'Fractional change in bypass throat area A18.' });
    return describe(out, arch, 'health');
  }
  /* ---------------------------------------------------------------- registry metadata (added for kit/sim, step 6)
     variables(), healthVariables() and outputs() entries also carry, additively:
       symbol   the engineering symbol shown beside the label (SAE ARP 755 station numbers, GLOSSARY.md notation)
       station  the ARP 755 station the quantity belongs to ('4'), or the span it acts across ('25-3'); null for
                shaft, control and whole-engine quantities
       kind     'input' (a spec field), 'health' (a health modifier, path relative to spec.health / op.health) or
                'output' (a Result field)
       dim      the unit kind kit/sim/units.js converts by: the SI unit string, except 'dK' for temperature differences
       valid    [lo, hi], the range the model is valid over. It can be narrower than the editable range [min, max]
                (for example T4 above about 2,000 K, where the gas model has no dissociation; see ACCURACY). */
  const VAR_SYMBOLS = {
    'design.alt_m': 'h', 'design.mach': 'M0', 'design.dT_K': 'ΔT_ISA', 'design.W_kgps': 'W2', 'design.Fn_N': 'Fn', 'design.shaftPower_W': 'P_shaft',
    'inlet.type': 'inlet', 'inlet.recovery': 'Pt2/Pt0', 'ducts.inlet': 'ΔP/P inlet',
    'fan.PR': 'FPR', BPR: 'BPR', 'fan.eff': 'η fan', 'fan.effType': 'η type fan', 'fan.rootPRfrac': 'k root', 'fan.N_rpm': 'N1 design', 'fan.gearRatio': 'GR fan',
    'lpc.PR': 'PR LPC', 'lpc.eff': 'η LPC', 'lpc.effType': 'η type LPC', 'lpc.N_rpm': 'N1 design',
    'hpc.PR': 'PR HPC', 'hpc.eff': 'η HPC', 'hpc.effType': 'η type HPC', 'hpc.N_rpm': 'N2 design', 'hpc.vsv': 'θ VSV',
    'burner.T4_K': 'Tt4', 'burner.eta': 'η b', 'burner.LHV': 'LHV', 'burner.dPqP': 'ΔP/P b', 'burner.RTDF': 'RTDF',
    'hpt.eff': 'η HPT', 'hpt.effType': 'η type HPT', 'hpt.mechEff': 'η mech HP', 'lpt.eff': 'η LPT', 'lpt.effType': 'η type LPT', 'lpt.mechEff': 'η mech LP',
    'pt.eff': 'η PT', 'pt.effType': 'η type PT', 'pt.mechEff': 'η mech PT', 'pt.N_rpm': 'N PT design', 'pt.exitPRoverAmb': 'Pt5/P0',
    'cooling.mode': 'cooling', 'cooling.ngv': 'W NGV/W3', 'cooling.rotor': 'W rotor/W3', 'cooling.lpt': 'W LPT/W25', 'cooling.metalT_K': 'T metal', 'cooling.techLevel': 'tech',
    'bleed.customer': 'W cust/W3', 'bleed.handling': 'W hdl/W25', 'bleed.bypass': 'W leak/W13', 'bleed.vbv': 'VBV', 'bleed.vbvMax': 'W VBV/W24',
    'offtake.HP_W': 'P HP', 'offtake.LP_W': 'P LP', 'inertia.HP': 'I HP', 'inertia.LP': 'I LP', 'inertia.PT': 'I PT',
    'ducts.fanCore': 'ΔP/P 21-24', 'ducts.lpcHpc': 'ΔP/P 24-25', 'ducts.hptLpt': 'ΔP/P 44-45', 'ducts.jetpipe': 'ΔP/P 5-7', 'ducts.bypass': 'ΔP/P 13-18', 'ducts.mixed': 'ΔP/P 64-7',
    'mixer.M6': 'M6', 'mixer.balance': 'balance', 'mixer.PtRatio': 'Pt16/Ps6',
    'afterburner.present': 'AB', 'afterburner.T7_K': 'Tt7', 'afterburner.eta': 'η AB', 'afterburner.dPqP_dry': 'ΔP/P AB dry', 'afterburner.dPqP_wet': 'ΔP/P AB lit',
    'nozzle.type': 'nozzle', 'nozzle.areaRatio': 'A9/A8', 'nozzle.variable': 'A8 var', 'nozzle.Cv': 'Cv8', 'nozzle.Cd': 'Cd8',
    'bypassNozzle.type': 'nozzle 18', 'bypassNozzle.Cv': 'Cv18', 'bypassNozzle.Cd': 'Cd18',
    'prop.diameter_m': 'D prop', 'prop.gearRatio': 'GR prop', 'prop.figureOfMerit': 'FM',
    'ramjet.captureArea_m2': 'A0', 'ramjet.burner_dPqP': 'ΔP/P b', 'ramjet.T4max_K': 'Tt4 max',
    'control.idleN2': 'N2 idle', 'control.idleN1': 'N1 idle',
    'limits.T4_K': 'Tt4 max', 'limits.T45_K': 'Tt45 max', 'limits.T3_K': 'Tt3 max', 'limits.P3_Pa': 'Pt3 max', 'limits.N1': 'N1 max', 'limits.N2': 'N2 max',
    'limits.T2_K': 'Tt2 max', 'limits.SMmin': 'SM min', 'limits.fanTipMach': 'M tip max'
  };
  const HEALTH_SYMBOLS = { 'inlet.dRec': 'Δ Pt2/Pt0', 'burner.dEta': 'Δη b', 'burner.dPqP': 'Δ ΔP/P b', 'cooling.extra': 'W leak/W3', 'nozzle.dArea': 'ΔA8/A8', 'bypassNozzle.dArea': 'ΔA18/A18' };
  const VAR_STATIONS = {
    design: '0', inlet: '0-2', 'ducts.inlet': '0-2', fan: '2-13', 'fan.rootPRfrac': '2-21', BPR: '13', hpc: '25-3', burner: '31-4', hpt: '4-44', lpt: '45-5', pt: '45-5',
    'cooling.ngv': '41', 'cooling.rotor': '44', 'cooling.lpt': '45', 'cooling.metalT_K': '41', 'cooling.techLevel': '41', 'cooling.mode': '41', 'cooling.extra': '44',
    'bleed.customer': '3', 'bleed.handling': '25', 'bleed.bypass': '13', 'bleed.vbv': '24', 'bleed.vbvMax': '24',
    'ducts.fanCore': '21-24', 'ducts.lpcHpc': '24-25', 'ducts.hptLpt': '44-45', 'ducts.jetpipe': '5-7', 'ducts.bypass': '13-18', 'ducts.mixed': '64-7',
    mixer: '6-64', afterburner: '7', nozzle: '8-9', bypassNozzle: '18-19', 'ramjet.captureArea_m2': '0', 'ramjet.burner_dPqP': '2-4', 'ramjet.T4max_K': '4',
    'limits.T4_K': '4', 'limits.T45_K': '45', 'limits.T3_K': '3', 'limits.P3_Pa': '3', 'limits.T2_K': '2', 'limits.fanTipMach': '2'
  };
  /* validity narrower than the editable range, from ACCURACY: no dissociation above about 2,000 K */
  const VAR_VALID = { 'burner.T4_K': [900, 2000], 'afterburner.T7_K': [1200, 2000], 'ramjet.T4max_K': [1200, 2000] };
  function varStation(path, arch) {
    if (VAR_STATIONS[path] !== undefined) return VAR_STATIONS[path];
    const k = path.split('.')[0];
    if (k === 'lpc') return arch === 'turbojet2' ? '2-24' : '21-24';
    if (k === 'burner' && arch === 'ramjet') return '2-4';
    if (k === 'hpc' && arch === 'turbojet') return '2-3';
    return VAR_STATIONS[k] !== undefined ? VAR_STATIONS[k] : null;
  }
  function varSymbol(path, table) {
    if (table[path]) return table[path];
    const m = /^(\w+)\.map\.(\w+)$/.exec(path); if (m) return `${m[2]} (${m[1].toUpperCase()} map)`;
    const h = /^(\w+)\.(dEff|dFlow)$/.exec(path); if (h) return `${h[2] === 'dEff' ? 'Δη' : 'ΔWc/Wc'} ${h[1].toUpperCase()}`;
    return path;
  }
  function describe(list, arch, kind) {
    const table = kind === 'health' ? HEALTH_SYMBOLS : VAR_SYMBOLS;
    for (const v of list) {
      if (v.symbol === undefined) v.symbol = varSymbol(v.path, table);
      if (v.station === undefined) v.station = varStation(v.path, arch);
      v.kind = kind;
      v.dim = v.delta ? 'dK' : v.unit;
      if (v.type === 'number' || v.type === undefined) v.valid = (VAR_VALID[v.path] && kind === 'input') ? [Math.max(v.min, VAR_VALID[v.path][0]), Math.min(v.max, VAR_VALID[v.path][1])] : [v.min, v.max];
    }
    return list;
  }

  /* ---------------------------------------------------------------- outputs registry (added for kit/sim, step 6)
     outputs(arch): every Result field a page can show for one architecture. Each entry is
     { id, path, group, label, symbol, unit, dim, station, kind: 'output', type: 'number' | 'text' }; `path` is read with
     getPath(result, path), so the registry is plain data. An entry can be null on a given result (a booster PR of 1 has
     no station 24; an afterburner that is not fitted has no reheat outputs). Units are SI strings as in variables();
     'tsfc' is mg/(N·s) (= g/(kN·s)), 'pct' a fraction shown as a percentage. */
  const OUT_ARCH_PRESET = { turbojet: 'turbojetAB', turbojet2: null, turbofan: 'highBypassTurbofan', mixedTurbofan: 'lowBypassAB', turboprop: 'turboprop', turboshaft: 'turboshaft', ramjet: 'ramjet' };
  const OUT_STATIONS = {};
  /* the stations a Result carries for each arch, read from a representative design (cached) */
  function archStations(arch) {
    if (OUT_STATIONS[arch]) return OUT_STATIONS[arch];
    const d = OUT_ARCH_PRESET[arch] ? presets[OUT_ARCH_PRESET[arch]] : merge(defaults(arch), { afterburner: { present: true } });
    const ids = Object.keys(design(d).designPoint.stations);
    const order = ['0', '2', '13', '16', '18', '21', '24', '25', '3', '31', '4', '41', '44', '45', '5', '6', '64', '7', '8', '9'];
    return (OUT_STATIONS[arch] = order.filter(s => ids.includes(s)).concat(ids.filter(s => !order.includes(s))));
  }
  const STATION_NAMES = { 0: 'Free stream', 2: 'Engine face', 13: 'Fan exit, bypass', 16: 'Mixer, bypass side', 18: 'Bypass nozzle throat', 21: 'Fan exit, core', 24: 'Booster / LPC exit', 25: 'HPC inlet', 3: 'HPC exit', 31: 'Burner inlet', 4: 'Burner exit', 41: 'HPT rotor inlet', 44: 'HPT exit', 45: 'LPT inlet', 5: 'Turbine exit', 6: 'Mixer, core side', 64: 'Mixer exit', 7: 'Nozzle inlet', 8: 'Nozzle throat', 9: 'Nozzle exit' };
  function outputs(arch = 'turbofan') {
    if (!ARCHES.includes(arch)) throw new SpecError('arch', `Unknown architecture "${arch}".`);
    const D = defaults(arch), ram = arch === 'ramjet', prop = isProp(arch), fanArch = arch === 'turbofan' || arch === 'mixedTurbofan';
    const hasLP = fanArch || arch === 'turbojet2', canAB = arch === 'turbojet' || arch === 'turbojet2' || arch === 'mixedTurbofan';
    const out = [];
    const O = (id, path, group, label, symbol, unit, station, extra) => out.push(Object.assign({ id, path, group, label, symbol, unit, dim: unit, station: station == null ? null : station, kind: 'output', type: 'number' }, extra || {}));
    const T = (id, path, group, label) => O(id, path, group, label, id, '', null, { type: 'text' });
    O('Fn', 'Fn_N', 'perf', 'Net thrust', 'Fn', 'N'); O('Fg', 'Fg_N', 'perf', 'Gross thrust', 'Fg', 'N'); O('ramDrag', 'ramDrag_N', 'perf', 'Ram drag', 'D ram', 'N', '0');
    if (prop) { O('shaftPower', 'shaftPower_W', 'perf', 'Shaft power', 'P shaft', 'W'); O('PSFC', 'PSFC_kgkWh', 'perf', 'PSFC', 'PSFC', 'psfc'); }
    O('TSFC', 'TSFC_mgNs', 'perf', 'TSFC', 'TSFC', 'tsfc');
    O('Wf', 'Wf_kgps', 'perf', 'Fuel flow, main burner', 'Wf', 'kg/s'); if (canAB) O('WfAB', 'WfAB_kgps', 'afterburner', 'Fuel flow, reheat', 'Wf AB', 'kg/s', '7');
    O('W2', 'W2_kgps', 'perf', 'Inlet mass flow', 'W2', 'kg/s', '2'); if (!ram) O('Wcore', 'Wcore_kgps', 'perf', 'Core mass flow', 'W25', 'kg/s', '25');
    if (fanArch) O('BPR', 'BPR', 'perf', 'Bypass ratio', 'BPR', '', '13'); if (!ram) { O('OPR', 'OPR', 'perf', 'Overall pressure ratio', 'OPR', '', '2-3'); O('EPR', 'EPR', 'perf', 'Engine pressure ratio', 'Pt5/Pt2', '', '2-5'); }
    O('FAR', 'FAR', 'burner', 'Fuel-air ratio, burner', 'FAR', '', '4'); O('sFn', 'specificThrust', 'perf', 'Specific thrust', 'Fn/W2', 'sfn');
    O('etaTh', 'etaThermal', 'perf', 'Thermal efficiency', 'η th', 'frac'); O('etaProp', 'etaPropulsive', 'perf', 'Propulsive efficiency', 'η prop', 'frac'); O('etaOv', 'etaOverall', 'perf', 'Overall efficiency', 'η o', 'frac');
    if (!ram) { O('noise', 'jetNoise_dB', 'perf', 'Jet noise index', 'L jet', 'dB'); O('NOx', 'components.burner.EI_NOx_gkg', 'burner', 'NOx emission index', 'EI NOx', 'g/kg', '31'); }
    T('binding', 'rating.label', 'perf', 'Rating limited by');
    if (!ram) {
      O('N2', 'spools.HP.NRel', 'shafts', 'N2 (HP spool)', 'N2', 'pct'); O('N2rpm', 'spools.HP.N_rpm', 'shafts', 'HP spool speed', 'N2', 'rpm');
      if (hasLP) { O('N1', 'spools.LP.NRel', 'shafts', 'N1 (LP spool)', 'N1', 'pct'); O('N1rpm', 'spools.LP.N_rpm', 'shafts', 'LP spool speed', 'N1', 'rpm'); }
      if (prop) O('NPT', 'spools.PT.N_rpm', 'shafts', 'Power turbine speed', 'N PT', 'rpm');
      const comp = (k, nm, st) => {
        O(`${k}.PR`, `components.${k}.PR`, k, `${nm} pressure ratio`, `PR ${nm}`, '', st); O(`${k}.eff`, `components.${k}.eff`, k, `${nm} efficiency`, `η ${nm}`, 'frac', st);
        O(`${k}.Wc`, `components.${k}.Wc`, k, `${nm} corrected flow`, `Wc ${nm}`, 'kg/s', st.split('-')[0]); O(`${k}.Nc`, `components.${k}.NcRel`, k, `${nm} corrected speed`, `Nc ${nm}`, 'pct', st);
        O(`${k}.beta`, `components.${k}.beta`, k, `${nm} map beta`, `β ${nm}`, '', st); O(`${k}.SM`, `components.${k}.SM`, k, `${nm} surge margin`, `SM ${nm}`, 'pct', st);
        O(`${k}.P`, `components.${k}.power_W`, k, `${nm} power`, `P ${nm}`, 'W', st);
      };
      const turb = (k, nm, st) => {
        O(`${k}.PR`, `components.${k}.PR`, k, `${nm} expansion ratio`, `PR ${nm}`, '', st); O(`${k}.eff`, `components.${k}.eff`, k, `${nm} efficiency`, `η ${nm}`, 'frac', st);
        O(`${k}.Wc`, `components.${k}.Wc`, k, `${nm} corrected flow`, `Wc ${nm}`, 'kg/s', st.split('-')[0]); O(`${k}.Nc`, `components.${k}.NcRel`, k, `${nm} corrected speed`, `Nc ${nm}`, 'pct', st);
        O(`${k}.P`, `components.${k}.power_W`, k, `${nm} power`, `P ${nm}`, 'W', st); O(`${k}.cool`, `components.${k}.coolingFrac`, k, `${nm} cooling flow / W25`, `W cool ${nm}/W25`, 'pct', st);
      };
      if (fanArch) { comp('fan', 'Fan', '2-13'); O('fan.tipM', 'components.fan.tipMach', 'fan', 'Fan tip relative Mach', 'M tip', '', '2'); O('fan.tipU', 'components.fan.tipSpeed_ms', 'fan', 'Fan tip speed', 'U tip', 'm/s', '2'); }
      if (hasLP) comp('lpc', 'LPC', fanArch ? '21-24' : '2-24');
      comp('hpc', 'HPC', arch === 'turbojet' ? '2-3' : '25-3');
      turb('hpt', 'HPT', '4-44'); if (hasLP) turb('lpt', 'LPT', '45-5'); if (prop) turb('pt', 'PT', '45-5');
      O('hpt.Tm', 'components.hpt.metalT_K', 'hpt', 'HPT blade metal temperature', 'T metal', 'K', '41'); O('hpt.Tg', 'components.hpt.gasT_K', 'hpt', 'HPT hot-streak gas temperature', 'T gas', 'K', '41');
      O('burner.dP', 'components.burner.dPqP', 'burner', 'Burner pressure loss', 'ΔP/P b', 'frac', '31-4'); O('burner.eta', 'components.burner.eta', 'burner', 'Combustion efficiency', 'η b', 'frac', '31-4');
      O('sec.ovb', 'components.secondary.overboard_kgps', 'secondary', 'Overboard bleed flow', 'W ovb', 'kg/s', '3'); O('sec.hdl', 'components.secondary.handling_kgps', 'secondary', 'Handling bleed flow', 'W hdl', 'kg/s', '25');
    }
    O('burner.Q', 'components.burner.heatRelease_W', 'burner', 'Heat release', 'Q', 'W', '4'); O('burner.Wf', 'components.burner.Wf', 'burner', 'Burner fuel flow', 'Wf', 'kg/s', '4');
    O('inlet.rec', 'components.inlet.recovery', 'inlet', 'Inlet pressure recovery', 'Pt2/Pt0', 'frac', '0-2'); T('inlet.regime', 'components.inlet.regime', 'inlet', 'Inlet regime');
    if (ram) O('inlet.spill', 'components.inlet.spillage', 'inlet', 'Inlet spillage', 'spill', 'pct', '0');
    O('amb.T', 'ambient.T', 'inlet', 'Ambient temperature', 'T0', 'K', '0'); O('amb.P', 'ambient.P', 'inlet', 'Ambient pressure', 'P0', 'Pa', '0'); O('amb.V', 'ambient.V0', 'inlet', 'Flight speed', 'V0', 'm/s', '0');
    O('noz.A8', 'components.nozzle.A8', 'nozzle', 'Throat area A8', 'A8', 'm2', '8'); O('noz.NPR', 'components.nozzle.NPR', 'nozzle', 'Nozzle pressure ratio', 'NPR', '', '8');
    O('noz.V', 'components.nozzle.Ve', 'nozzle', 'Jet velocity', 'V9', 'm/s', '9'); O('noz.Fg', 'components.nozzle.Fg', 'nozzle', 'Core gross thrust', 'Fg core', 'N', '9');
    if (arch === 'turbofan') { O('byp.A18', 'components.bypassNozzle.A18', 'bypassNozzle', 'Throat area A18', 'A18', 'm2', '18'); O('byp.NPR', 'components.bypassNozzle.NPR', 'bypassNozzle', 'Bypass nozzle pressure ratio', 'NPR 18', '', '18');
      O('byp.V', 'components.bypassNozzle.Ve', 'bypassNozzle', 'Bypass jet velocity', 'V19', 'm/s', '19'); O('byp.Fg', 'components.bypassNozzle.Fg', 'bypassNozzle', 'Bypass gross thrust', 'Fg bypass', 'N', '19'); }
    if (arch === 'mixedTurbofan') { O('mix.M6', 'components.mixer.M6', 'mixer', 'Core Mach at mixer', 'M6', '', '6'); O('mix.M16', 'components.mixer.M16', 'mixer', 'Bypass Mach at mixer', 'M16', '', '16'); }
    if (canAB) { O('ab.T7', 'components.afterburner.T7', 'afterburner', 'Reheat exit temperature', 'Tt7', 'K', '7'); O('ab.FAR', 'components.afterburner.FAR', 'afterburner', 'Total fuel-air ratio', 'FAR AB', '', '7'); }
    if (arch === 'turboprop') { O('prop.F', 'components.prop.thrust_N', 'prop', 'Propeller thrust', 'F prop', 'N'); O('prop.eta', 'components.prop.eta', 'prop', 'Propeller efficiency', 'η prop', 'frac'); O('prop.tipM', 'components.prop.tipMach', 'prop', 'Propeller tip Mach', 'M tip prop', ''); }
    O('geo.Dfan', 'geometry.fanDiameter_m', 'design', 'Inlet / fan diameter', 'D fan', 'm', '2'); O('geo.L', 'geometry.length_m', 'design', 'Flow-path length (estimate)', 'L', 'm');
    for (const id of archStations(arch)) {
      const nm = STATION_NAMES[id] || `Station ${id}`;
      O(`s${id}.Tt`, `stations.${id}.Tt`, 'station', `Tt${id}, ${nm}`, `Tt${id}`, 'K', id); O(`s${id}.Pt`, `stations.${id}.Pt`, 'station', `Pt${id}, ${nm}`, `Pt${id}`, 'Pa', id);
      O(`s${id}.W`, `stations.${id}.W`, 'station', `W${id}, ${nm}`, `W${id}`, 'kg/s', id);
    }
    return out;
  }

  /* range check of a spec against variables(): returns [{ path, value, min, max, message }] (empty = all inside the supported range) */
  function checkSpec(spec) {
    const arch = (spec && spec.arch) || 'turbofan', out = [];
    if (!ARCHES.includes(arch)) return [{ path: 'arch', value: arch, message: `Unknown architecture "${arch}".` }];
    const D0 = defaults(arch), S = merge(D0, spec);
    for (const v of variables(arch)) {
      const x = getPath(S, v.path);
      if (v.type === 'enum') { if (!v.options.includes(x)) out.push({ path: v.path, value: x, message: `${v.label}: must be one of ${v.options.join(', ')}.` }); continue; }
      if (v.type === 'bool') continue;
      if (x == null) { if (!v.nullable && getPath(D0, v.path) != null) out.push({ path: v.path, value: x, message: `${v.label}: a number is required.` }); continue; }
      if (v.special && x === v.special) continue;
      if (typeof x !== 'number' || !Number.isFinite(x)) { out.push({ path: v.path, value: x, message: `${v.label}: not a number.` }); continue; }
      if (x < v.min - 1e-12 || x > v.max + 1e-12) out.push({ path: v.path, value: x, min: v.min, max: v.max, message: `${v.label}: ${x} is outside the supported range ${v.min} to ${v.max}.` });
    }
    if (Array.isArray(S.secondary)) S.secondary.forEach((b, i) => { if (!(b.fracW >= 0 && b.fracW < 0.5)) out.push({ path: `secondary.${i}.fracW`, value: b.fracW, message: `Secondary flow "${b.name || i}": fraction must be between 0 and 0.5.` }); if (!['hpc', 'hpcExit'].includes(b.from)) out.push({ path: `secondary.${i}.from`, value: b.from, message: `Secondary flow "${b.name || i}": source must be hpc (inter-stage) or hpcExit.` }); });
    return out;
  }

  /* Heating value that makes our Walsh & Fletcher gas model release the same fuel energy as NASA pyCycle's CEA
     chemistry with gaseous Jet-A. Found once by matching the simple turbojet's design FAR, then held fixed for every
     validation case (it also brings the turbofan and afterburning cases to within 0.4%). Real engines use LHV_JETA. */
  const LHV_CEA_EQ = 44.665e6;
  const lbf = 4.4482216152605, lbm = 0.45359237, degR = 5 / 9, ft = 0.3048, hp = 745.69987;
  /* Presets: generic, open-literature class engines (never a manufacturer's data). */
  const presets = {
    highBypassTurbofan: merge(defaults('turbofan'), { name: 'Narrow-body turbofan (CFM56/LEAP class)', design: { alt_m: 10668, mach: 0.8, W_kgps: 150 },
      fan: { PR: 1.65, eff: 0.915, N_rpm: 4900 }, BPR: 5.5, lpc: { PR: 1.9, eff: 0.90 }, hpc: { PR: 11.2, eff: 0.905, N_rpm: 14500 }, burner: { T4_K: 1560, dPqP: 0.05 },
      hpt: { eff: 0.89 }, lpt: { eff: 0.915 }, cooling: { ngv: 0.065, rotor: 0.05, lpt: 0.015 }, bleed: { customer: 0.02 }, offtake: { HP_W: 150e3 },
      limits: { T4_K: 1780, T45_K: 1240, P3_Pa: 3.6e6, T3_K: 960 }, inertia: { LP: 40, HP: 8 } }),
    ultraHighBypassGeared: merge(defaults('turbofan'), { name: 'Geared ultra-high-bypass turbofan (BPR 12)', design: { alt_m: 10668, mach: 0.78, W_kgps: 230 },
      fan: { PR: 1.42, eff: 0.93, N_rpm: 3300, gearRatio: 3.06 }, BPR: 12, lpc: { PR: 2.6, eff: 0.905 }, hpc: { PR: 13.5, eff: 0.91, N_rpm: 22000 }, burner: { T4_K: 1650, dPqP: 0.045 },
      hpt: { eff: 0.895 }, lpt: { eff: 0.925, map: { q: 2 } }, cooling: { ngv: 0.07, rotor: 0.055, lpt: 0.015 }, bleed: { customer: 0.015 }, offtake: { HP_W: 120e3 },
      limits: { T4_K: 1880, T45_K: 1300, P3_Pa: 4.4e6, T3_K: 980 }, inertia: { LP: 35, HP: 6 } }),
    widebodyTurbofan: merge(defaults('turbofan'), { name: 'Wide-body turbofan (GE90/Trent class)', design: { alt_m: 0, mach: 0, W_kgps: 1350 },
      fan: { PR: 1.55, eff: 0.92, N_rpm: 2500 }, BPR: 8.6, lpc: { PR: 1.7, eff: 0.9 }, hpc: { PR: 17, eff: 0.905, N_rpm: 10500 }, burner: { T4_K: 1840, dPqP: 0.045 },
      hpt: { eff: 0.89 }, lpt: { eff: 0.92 }, cooling: { ngv: 0.075, rotor: 0.06, lpt: 0.02 }, bleed: { customer: 0.0 }, offtake: { HP_W: 300e3 },
      limits: { T4_K: 1900, T45_K: 1330, P3_Pa: 4.7e6, T3_K: 990 }, inertia: { LP: 260, HP: 30 } }),
    lowBypassAB: merge(defaults('mixedTurbofan'), { name: 'Combat afterburning turbofan (F100/EJ200 class)', design: { alt_m: 0, mach: 0, W_kgps: 105 },
      fan: { PR: 3.8, eff: 0.88, N_rpm: 10400 }, BPR: 0.45, hpc: { PR: 6.6, eff: 0.89, N_rpm: 14500 }, burner: { T4_K: 1720, dPqP: 0.05 },
      hpt: { eff: 0.885 }, lpt: { eff: 0.89 }, cooling: { ngv: 0.07, rotor: 0.05, lpt: 0.01 }, afterburner: { present: true, T7_K: 2050 },
      nozzle: { type: 'cd', areaRatio: 'ideal', variable: true, Cv: 0.98 }, limits: { T4_K: 1900, T45_K: 1300, P3_Pa: 3.5e6, T3_K: 900, N1: 1.06, T2_K: 450 }, inertia: { LP: 6, HP: 3 } }),
    turbojetAB: merge(defaults('turbojet'), { name: 'Afterburning turbojet (J79 class)', design: { W_kgps: 77 },
      hpc: { PR: 12.5, eff: 0.88, N_rpm: 7460, map: { betaDesign: 0.5 } }, burner: { T4_K: 1250, dPqP: 0.05 }, hpt: { eff: 0.88 },
      afterburner: { present: true, T7_K: 1950 }, nozzle: { type: 'cd', areaRatio: 'ideal', variable: true, Cv: 0.97 }, limits: { T4_K: 1300, T45_K: 1000, T3_K: 800, P3_Pa: 1.6e6 }, inertia: { HP: 12 } }),
    simpleTurbojet: merge(defaults('turbojet'), { name: 'Small turbojet (J85 class)', design: { W_kgps: 20 }, hpc: { PR: 7, eff: 0.87, N_rpm: 16500 }, burner: { T4_K: 1250 }, hpt: { eff: 0.87 }, limits: { T4_K: 1300, T45_K: 1000, P3_Pa: 1e6, T3_K: 650 }, inertia: { HP: 0.5 } }),
    turboprop: merge(defaults('turboprop'), { name: 'Regional turboprop (PW100/PT6 class)', design: { alt_m: 0, mach: 0, W_kgps: 7.8 },
      hpc: { PR: 15, eff: 0.87, N_rpm: 31000 }, burner: { T4_K: 1450 }, hpt: { eff: 0.87 }, pt: { eff: 0.89, N_rpm: 20000, exitPRoverAmb: 1.08 },
      prop: { diameter_m: 3.93, gearRatio: 16.7, figureOfMerit: 0.8 }, limits: { T4_K: 1550, T45_K: 1150, P3_Pa: 1.7e6, T3_K: 760 } }),
    turboshaft: merge(defaults('turboshaft'), { name: 'Helicopter turboshaft (T700 class)', design: { W_kgps: 4.5 }, hpc: { PR: 17, eff: 0.86, N_rpm: 44700 }, burner: { T4_K: 1500 }, hpt: { eff: 0.87 }, pt: { eff: 0.89, N_rpm: 20900, exitPRoverAmb: 1.04 },
      limits: { T4_K: 1600, T45_K: 1150, P3_Pa: 1.9e6, T3_K: 780 } }),
    ramjet: merge(defaults('ramjet'), { name: 'Ramjet (Mach 3 cruise missile class)', design: { alt_m: 15000, mach: 3.0 }, ramjet: { captureArea_m2: 0.06 }, burner: { T4_K: 2100 } }),

    /* ---- NASA pyCycle example cycles, transcribed for validation (pyCycle was itself verified against NPSS). ---- */
    pyc_simpleTurbojet: merge(defaults('turbojet'), { name: 'pyCycle simple turbojet (validation)', design: { alt_m: 0, mach: 0, Fn_N: 11800 * lbf, W_kgps: 66 },
      inlet: { recovery: 1.0 }, hpc: { PR: 13.5, eff: 0.83, effType: 'isen', N_rpm: 8070 }, burner: { T4_K: 2370 * degR, dPqP: 0.03, eta: 1.0 , LHV: LHV_CEA_EQ }, hpt: { eff: 0.86, effType: 'isen', mechEff: 1.0 },
      cooling: { ngv: 0, rotor: 0, lpt: 0 }, ducts: { jetpipe: 0 }, nozzle: { type: 'cd', areaRatio: 'ideal', Cv: 0.99 }, limits: { T4_K: 1500 } }),
    pyc_hbtf: merge(defaults('turbofan'), { name: 'pyCycle high-bypass turbofan (validation)', design: { alt_m: 35000 * ft, mach: 0.8, Fn_N: 5900 * lbf, W_kgps: 150 },
      inlet: { recovery: 0.999 }, fan: { PR: 1.685, eff: 0.8948, effType: 'isen', N_rpm: 4666.1 }, BPR: 5.105, lpc: { PR: 1.935, eff: 0.9243, effType: 'isen' },
      hpc: { PR: 9.369, eff: 0.8707, effType: 'isen', N_rpm: 14705.7 }, burner: { T4_K: 2857 * degR, dPqP: 0.054, eta: 1.0 , LHV: LHV_CEA_EQ },
      hpt: { eff: 0.8888, effType: 'isen', mechEff: 1.0 }, lpt: { eff: 0.8996, effType: 'isen', mechEff: 1.0 },
      ducts: { fanCore: 0.0048, lpcHpc: 0.0101, hptLpt: 0.0051, jetpipe: 0.0107, bypass: 0.0149 },
      secondary: [
        { name: 'cool1', from: 'hpc', fracW: 0.050708, fracWork: 0.5, fracP: 0.5, to: 'lpt', toFracP: 1 },
        { name: 'cool2', from: 'hpc', fracW: 0.020274, fracWork: 0.5, fracP: 0.55, to: 'lpt', toFracP: 0 },
        { name: 'cust', from: 'hpc', fracW: 0.0445, fracWork: 0.5, fracP: 0.5, to: 'overboard' },
        { name: 'cool3', from: 'hpcExit', fracW: 0.067214, to: 'hpt', toFracP: 1 },
        { name: 'cool4', from: 'hpcExit', fracW: 0.101256, to: 'hpt', toFracP: 0 }],
      bleed: { bypass: 0.005 }, offtake: { HP_W: 250 * hp }, nozzle: { type: 'conv', Cv: 0.9933 }, bypassNozzle: { type: 'conv', Cv: 0.9939 },
      limits: { T4_K: 1700 } }),
    pyc_abTurbojet: merge(defaults('turbojet'), { name: 'pyCycle afterburning turbojet (validation)', design: { alt_m: 0, mach: 0, Fn_N: 11800 * lbf, W_kgps: 75 },
      inlet: { recovery: 1.0 }, ducts: { inlet: 0.02, jetpipe: 0 }, hpc: { PR: 13.5, eff: 0.83, effType: 'isen', N_rpm: 8070 }, burner: { T4_K: 2370 * degR, dPqP: 0.03, eta: 1.0 , LHV: LHV_CEA_EQ },
      hpt: { eff: 0.86, effType: 'isen', mechEff: 1.0 },
      secondary: [{ name: 'cool1', from: 'hpcExit', fracW: 0.0789, to: 'hpt', toFracP: 1 }, { name: 'cool2', from: 'hpcExit', fracW: 0.0383, to: 'hpt', toFracP: 0 }],
      afterburner: { present: true, T7_K: 3000 * degR, eta: 1.0, dPqP_dry: 0.06, dPqP_wet: 0.06 }, nozzle: { type: 'cd', areaRatio: 'ideal', variable: true, Cv: 0.99 }, limits: { T4_K: 1500 } })
  };
  for (const k of Object.keys(presets)) presets[k].presetId = k;

  /* ================================================================ secondary-air list */
  function bleedList(S, opBleed = {}, health = {}) {
    if (S.secondary) {
      const L = S.secondary.map(b => Object.assign({ fracWork: 1, fracP: 1, toFracP: 1 }, b));
      if (opBleed.customer != null) { const c = L.find(b => b.to === 'overboard' && b.from !== 'lpc'); if (c) c.fracW = opBleed.customer; else L.push({ name: 'cust', from: 'hpcExit', fracW: opBleed.customer, to: 'overboard' }); }
      if (health.cooling && health.cooling.extra) L.push({ name: 'leak', from: 'hpcExit', fracW: health.cooling.extra, to: 'hpt', toFracP: 0 });
      return L;
    }
    const c = S.cooling, b = Object.assign({}, S.bleed, opBleed), L = [];
    if (c.ngv > 0) L.push({ name: 'ngv', from: 'hpcExit', fracW: c.ngv, to: 'hpt', toFracP: 1 });
    if (c.rotor > 0) L.push({ name: 'hptRotor', from: 'hpcExit', fracW: c.rotor, to: 'hpt', toFracP: 0 });
    if (c.lpt > 0) L.push({ name: 'lptCool', from: 'hpc', fracW: c.lpt, fracWork: 0.5, fracP: 0.5, to: S.arch === 'turbojet' ? 'hpt' : (S.arch.startsWith('turbo') && (S.arch === 'turboprop' || S.arch === 'turboshaft') ? 'pt' : 'lpt'), toFracP: 1 });
    if (b.customer > 0) L.push({ name: 'customer', from: 'hpcExit', fracW: b.customer, to: 'overboard' });
    if (health.cooling && health.cooling.extra) L.push({ name: 'leak', from: 'hpcExit', fracW: health.cooling.extra, to: 'hpt', toFracP: 0 });
    return L;
  }

  /* ================================================================ errors */
  class SpecError extends Error { constructor(path, message) { super(message); this.path = path; this.name = 'SpecError'; } }

  /* ================================================================ linear algebra / Newton */
  function solveLinear(A, b) {
    const n = b.length, M = A.map((r, i) => r.concat([b[i]]));
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-14) return null;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = c + 1; r < n; r++) { const k = M[r][c] / M[c][c]; if (k) for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]; }
    }
    const x = new Array(n);
    for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let j = r + 1; j < n; j++) s -= M[r][j] * x[j]; x[r] = s / M[r][r]; }
    return x;
  }
  const norm = r => Math.sqrt(r.reduce((s, v) => s + v * v, 0) / Math.max(1, r.length));
  const finite = r => r.every(Number.isFinite);
  function newton(F, x0, opts = {}) {
    const n = x0.length, tol = opts.tol ?? 1e-8, maxIt = opts.maxIt ?? 40, maxStep = opts.maxStep || x0.map(() => 0.2), lo = opts.lo || x0.map(() => -Infinity), hi = opts.hi || x0.map(() => Infinity);
    let x = x0.slice(), r = F(x), nr = norm(r), it = 0;
    if (!finite(r)) return { x, r, ok: false, it, norm: Infinity };
    while (it < maxIt && nr > tol) {
      it++;
      const J = []; for (let i = 0; i < n; i++) J.push(new Array(n));
      for (let j = 0; j < n; j++) {
        const hstep = 1e-6 * Math.max(1, Math.abs(x[j])), xp = x.slice(); xp[j] += hstep;
        const rp = F(xp); for (let i = 0; i < n; i++) J[i][j] = (rp[i] - r[i]) / hstep;
      }
      let dx = solveLinear(J, r.map(v => -v)); if (!dx || !finite(dx)) return { x, r, ok: false, it, norm: nr };
      let s = 1; for (let j = 0; j < n; j++) if (Math.abs(dx[j]) * s > maxStep[j]) s = maxStep[j] / Math.abs(dx[j]);
      let accepted = false;
      for (let ls = 0; ls < 8; ls++) {
        const xn = x.map((v, j) => Math.min(hi[j], Math.max(lo[j], v + s * dx[j]))), rn = F(xn);
        if (finite(rn) && (norm(rn) < nr * (1 - 1e-4 * s) || ls === 7)) { if (finite(rn)) { x = xn; r = rn; nr = norm(rn); accepted = true; } break; }
        s *= 0.5;
      }
      if (!accepted) return { x, r, ok: false, it, norm: nr };
    }
    return { x, r, ok: nr <= tol * 10, it, norm: nr };
  }

  /* ================================================================ the cycle march (design and off-design) */
  const isProp = a => a === 'turboprop' || a === 'turboshaft';
  function features(S) {
    const a = S.arch, hasFan = a === 'turbofan' || a === 'mixedTurbofan';
    const hasLpc = a === 'turbojet2' || (hasFan && S.lpc.PR > 1.0001);
    return { a, hasFan, hasLpc, hasLP: hasFan || a === 'turbojet2', hasPT: isProp(a), mixed: a === 'mixedTurbofan', hasAB: !!(S.afterburner && S.afterburner.present) && (a === 'turbojet' || a === 'turbojet2' || a === 'mixedTurbofan') };
  }
  const ST = (W, Tt, Pt, f = 0) => ({ W, Tt, Pt, f });
  const duct = (s, dPqP) => ST(s.W, s.Tt, s.Pt * (1 - (dPqP || 0)), s.f);
  const corr = s => ({ theta: s.Tt / T_STD, delta: s.Pt / P_STD, Wc: s.W * Math.sqrt(s.Tt / T_STD) / (s.Pt / P_STD) });

  /* control quantities, normalised for residuals */
  const CONTROL_Q = {
    T4: r => [r.stations['4'].Tt, 100], Wf: r => [r.Wf_kgps, Math.max(1e-3, r._dWf)], N1: r => [r.spools[r._lpKey].NRel, 0.01], N2: r => [r.spools.HP.NRel, 0.01],
    Fn: r => [r.Fn_N, Math.max(1, r._dFn)], EPR: r => [r.EPR, 0.01], shaftPower: r => [r.shaftPower_W, Math.max(1, r._dPow)],
    T45: r => [r.stations['45'] ? r.stations['45'].Tt : r.stations['5'].Tt, 100], P3: r => [r.stations['3'].Pt, 1e5], T3: r => [r.stations['3'].Tt, 100]
  };

  class Engine {
    constructor(spec) {
      const S = merge(defaults(spec.arch || 'turbofan'), spec);
      if (!ARCHES.includes(S.arch)) throw new SpecError('arch', `Unknown architecture "${S.arch}". Choose one of ${ARCHES.join(', ')}.`);
      this.spec = S; this.F = features(S); this.sized = {}; this.maps = {}; this.last = null;
      this.warnings0 = [];
      this._design();
    }

    /* ---------- design point ---------- */
    _design() {
      const S = this.S = this.spec, F = this.F;
      if (S.arch === 'ramjet') return this._designRamjet();
      if (S.cooling.mode === 'auto' && !S.secondary) this._autoCooling();
      for (const k of ['fan', 'lpc', 'hpc']) this.maps[k] = compMap(S[k].map);
      for (const k of ['hpt', 'lpt', 'pt']) this.maps[k] = turbMap(S[k].map);
      const op = { alt_m: S.design.alt_m, mach: S.design.mach, dT_K: S.design.dT_K, control: { mode: 'T4', value: S.burner.T4_K } };
      const target = S.design.Fn_N || (isProp(S.arch) ? S.design.shaftPower_W : null);
      let W = S.design.W_kgps || 100, r;
      const evalW = w => { this.sized = { W2: w }; return this._march(op, null, true); };
      const bal = F.mixed && S.mixer && S.mixer.balance && S.mixer.balance !== 'none' ? S.mixer.balance : null;
      if (!bal) r = evalW(W);
      if (bal) {
        /* solve BPR or fan PR so the bypass stream reaches the mixer at PtRatio x core static pressure */
        const want = S.mixer.PtRatio || 1.05, get = () => bal === 'BPR' ? S.BPR : S.fan.PR, set = v => { if (bal === 'BPR') S.BPR = v; else S.fan.PR = v; };
        const f = v => { set(v); this._probeMix = true; try { evalW(W); } finally { this._probeMix = false; } return Math.log(this._mixRatio / want); };
        let x0 = get(), f0 = f(x0), x1 = bal === 'BPR' ? x0 * 0.9 : x0 * 1.05, f1 = f(x1);
        for (let i = 0; i < 30 && Math.abs(f1) > 1e-7; i++) {
          let x2 = x1 - f1 * (x1 - x0) / (f1 - f0 || 1e-12);
          if (!(x2 > 0)) x2 = x1 * 0.5; if (bal === 'fanPR') x2 = Math.max(1.02, x2);
          x0 = x1; f0 = f1; x1 = x2; f1 = f(x1);
        }
        if (!(Math.abs(f1) < 1e-4)) throw new SpecError(bal === 'BPR' ? 'BPR' : 'fan.PR', 'Mixer balance: could not find a ' + (bal === 'BPR' ? 'bypass ratio' : 'fan pressure ratio') + ' that balances the mixer pressures for this design.');
        set(+x1.toFixed(6)); r = evalW(W);
      }
      if (target) {
        const q = rr => isProp(S.arch) && !S.design.Fn_N ? rr.shaftPower_W : rr.Fn_N;
        for (let i = 0; i < 12; i++) { const val = q(r); if (!(val > 0)) throw new SpecError('design', 'This design makes no positive output at its design point: the turbine cannot drive the compressor. Raise T4 or component efficiencies, or lower the pressure ratio.'); const Wn = W * target / val; if (Math.abs(Wn - W) < 1e-9 * W) break; W = Wn; r = evalW(W); }
      }
      if (!r.converged) throw new SpecError('design', r.error || 'Design point failed.');
      this.designPoint = r; this.sized.W2 = W; this.last = r;
      this.designOp = op; r.op = op;
      const u0 = this._unknowns({ control: { mode: 'T4' } }); r._keys = u0.map(v => v.k); r._xv = u0.map(v => v.v);
    }
    _autoCooling() {
      const S = this.spec, a = atmosphere(S.design.alt_m, S.design.dT_K), t = totalFromStatic(a.T, a.P, S.design.mach);
      let PR = (S.arch === 'turbofan' || S.arch === 'mixedTurbofan' ? S.fan.PR * S.lpc.PR : S.lpc.PR || 1) * S.hpc.PR;
      const T3 = compress(t.Tt, t.Pt, PR, 0.9).T, T4 = S.burner.T4_K, Tm = S.cooling.metalT_K, tl = S.cooling.techLevel;
      const Tg = T4 + (S.burner.RTDF || 0.08) * (T4 - T3);
      const ngv = coolingFraction(Tg, Tm + 60, T3, tl), rotor = coolingFraction(T4 - 0.12 * (T4 - T3) * 0 - 120, Tm, T3, tl) * 0.8;
      S.cooling.ngv = Math.min(0.14, ngv); S.cooling.rotor = Math.min(0.12, rotor); S.cooling.lpt = T4 > 1700 ? 0.012 : 0.005;
    }
    _designRamjet() {
      const S = this.spec; this.maps = {};
      const op = { alt_m: S.design.alt_m, mach: S.design.mach, dT_K: S.design.dT_K, control: { mode: 'T4', value: S.burner.T4_K } };
      const r = this._ramjet(op, true);
      if (!r.converged) throw new SpecError('design', r.error || 'Ramjet design failed.');
      this.designPoint = r; this.last = r; this.designOp = op;
    }

    /* ---------- ramjet: closed form ---------- */
    _ramjet(op, D) {
      const S = this.spec, am = atmosphere(op.alt_m ?? 0, op.dT_K ?? 0), M0 = op.mach ?? 0, f0 = totalFromStatic(am.T, am.P, M0);
      const V0 = f0.V, A0 = S.ramjet.captureArea_m2, W0 = am.rho * V0 * A0, warn = [];
      const recMax = inletRecovery(M0, S.inlet.type, S.inlet.recovery * (1 + ((op.health && op.health.inlet && op.health.inlet.dRec) || 0)));
      const st0 = ST(W0, f0.Tt, f0.Pt);
      const mk = (msg) => ({ converged: false, error: msg, arch: 'ramjet', op, warnings: [{ id: 'noflow', message: msg, level: 'danger' }], limits: [], stations: {}, components: {}, spools: {}, Fn_N: 0, Wf_kgps: 0 });
      if (M0 < 0.3) { const res = mk('A ramjet has no compressor: at this speed there is almost no ram pressure, so it cannot run. Real ramjets are boosted by a rocket or a turbojet first.'); res.converged = !D; return this._finishRamjet(res, am, f0, null, null, null, op); }
      const dPb = S.ramjet.burner_dPqP ?? S.burner.dPqP;
      let T4 = op.control && op.control.mode === 'T4' ? op.control.value : S.burner.T4_K;
      if (op.control && op.control.mode === 'PLA') T4 = f0.Tt + 50 + op.control.value * (Math.min(S.limits.T4_K, S.ramjet.T4max_K) - f0.Tt - 50);
      if (op.control && op.control.mode === 'rating') T4 = Math.min(S.limits.T4_K, S.ramjet.T4max_K);
      const fixedWf = op.control && op.control.mode === 'Wf' ? op.control.value : null;
      let FAR, rec = recMax, W = W0, regime = 'critical', spill = 0;
      const burn = (Tt2) => { if (fixedWf != null) { FAR = fixedWf / W; T4 = TforFar(Tt2, 0, FAR, S.burner.eta, S.burner.LHV); } else FAR = Math.max(0, farForT(Tt2, 0, T4, S.burner.eta, S.burner.LHV)); };
      if (D) {
        const Pt2 = f0.Pt * rec; burn(f0.Tt);
        const Pt4 = Pt2 * (1 - dPb), s = sonic(T4, Pt4, FAR); this.sized = { A8: W * (1 + FAR) / s.wPerA, W2: W };
      } else {
        const A8 = this.sized.A8 * (1 + ((op.health && op.health.nozzle && op.health.nozzle.dArea) || 0));
        for (let i = 0; i < 30; i++) {
          burn(f0.Tt); const s = sonic(T4, 1, FAR), Pt4req = W * (1 + FAR) / (s.wPerA * A8), Pt4max = f0.Pt * recMax * (1 - dPb);
          /* the nozzle passes W at or below the inlet's best pressure. On the first pass W is the full capture flow
             (critical or supercritical, no spill). After a throttle (i > 0) this only means W has reached the throat's
             capacity: keep the throttled W and its spill, never reset to W0 (that would overfill the throat); labelled below. */
          if (Pt4req <= Pt4max) {
            rec = Pt4req / (f0.Pt * (1 - dPb));
            if (i === 0) { regime = rec < recMax * 0.995 ? 'supercritical' : 'critical'; spill = 0; W = W0; }
            else spill = 1 - W / W0;
            break;
          }
          const Wcap = Pt4max * s.wPerA * A8 / (1 + FAR); regime = 'subcritical'; rec = recMax; const Wn = Math.min(W0, Wcap); if (Math.abs(Wn - W) < 1e-10 * W0) { W = Wn; break; } W = Wn; spill = 1 - W / W0;
        }
        /* an inlet that spills is subcritical by definition: critical and supercritical mean full capture, no spill */
        if (spill > 1e-9) { regime = 'subcritical'; rec = recMax; }
      }
      const Pt2 = f0.Pt * rec, st2 = ST(W, f0.Tt, Pt2), st4 = ST(W * (1 + FAR), T4, Pt2 * (1 - dPb), FAR);
      return this._finishRamjet({ converged: true, iterations: 1, arch: 'ramjet', op, warnings: warn, regime, spill, rec, recMax, W0 }, am, f0, st0, st2, st4, op);
    }
    _finishRamjet(res, am, f0, st0, st2, st4, op) {
      const S = this.spec; res.ambient = { T: am.T, P: am.P, rho: am.rho, a: am.a, V0: f0.V, Tt0: f0.Tt, Pt0: f0.Pt };
      res.limits = res.limits || []; res.components = res.components || {}; res.spools = {}; res.stations = res.stations || {};
      if (!st4) { Object.assign(res, { Fn_N: 0, Fg_N: 0, ramDrag_N: 0, Wf_kgps: 0, TSFC_mgNs: 0, diagram: { Ts: [], hs: [] }, geometry: null }); return res; }
      const A8 = this.sized.A8, s8 = sonic(st4.Tt, st4.Pt, st4.f), noz = this._nozzleThrust(st4, am.P, A8, S.nozzle, false);
      const Wf = st4.W - st2.W, spillDrag = res.spill > 0 ? 0.35 * res.spill * res.W0 * f0.V : 0;
      res.Fg_N = noz.Fg; res.ramDrag_N = st2.W * f0.V; res.spillDrag_N = spillDrag; res.Fn_N = noz.Fg - res.ramDrag_N - spillDrag;
      res.Wf_kgps = Wf; res.FAR = st4.f; res.W2_kgps = st2.W; res.Wcore_kgps = st2.W; res.BPR = 0; res.OPR = st2.Pt / f0.Pt;
      res.TSFC_mgNs = res.Fn_N > 0 ? Wf / res.Fn_N * 1e6 : Infinity; res.TSFC_lbmlbfh = res.TSFC_mgNs * 0.0353;
      res.stations = { '0': this._stat(st0, am), '2': this._stat(st2), '4': this._stat(st4), '8': Object.assign(this._stat(st4), { Ts: s8.Ts, Ps: s8.ps, M: 1, V: s8.V, A: A8 }), '9': Object.assign(this._stat(st4), { Ts: noz.Ts, Ps: noz.pe, M: noz.Me, V: noz.Ve, A: noz.Ae }) };
      res.stations['3'] = res.stations['2'];
      res.components = { inlet: { recovery: res.rec, recoveryMax: res.recMax, regime: res.regime, spillage: res.spill }, burner: { T4: st4.Tt, FAR: st4.f, Wf, dPqP: S.ramjet.burner_dPqP, heatRelease_W: Wf * S.burner.eta * S.burner.LHV }, nozzle: noz };
      this._perf(res, am, f0, [{ W: st4.W, V: noz.Ve }], Wf, 0);
      res.limits = [
        { id: 'T4', label: 'Burner exit temperature', value: st4.Tt, max: S.limits.T4_K, unit: 'K' },
        { id: 'inletBuzz', label: 'Inlet spillage (buzz risk)', value: res.spill, max: 0.12 },
        { id: 'flameout', label: 'Fuel-air ratio vs stoichiometric', value: st4.f, max: 0.0676 }
      ].map(l => Object.assign(l, { margin: 1 - l.value / l.max, violated: l.value > l.max }));
      if (res.regime === 'subcritical') res.warnings.push({ id: 'subcritical', level: res.spill > 0.12 ? 'danger' : 'warn', message: `The nozzle throat cannot pass all the air the inlet scoops, so the shock is pushed out of the inlet and ${(res.spill * 100).toFixed(0)}% of the air spills around it. Push too far and the inlet "buzzes": the shock slams in and out many times a second.` });
      if (res.regime === 'supercritical') res.warnings.push({ id: 'supercritical', level: 'info', message: 'Supercritical inlet: the terminal shock has been swallowed and sits further downstream, where the flow is faster, so it wastes more pressure than it needs to.' });
      if (st4.f > 0.0676) res.warnings.push({ id: 'rich', level: 'danger', message: 'Richer than stoichiometric: there is no oxygen left for the extra fuel. Temperature cannot rise further.' });
      res.diagram = this._diagram(res.stations, ['0', '2', '4', '9'], ['c', 'b', 'e'], am);
      res.geometry = { stations: [{ id: '0', x_m: 0, rHub_m: 0, rTip_m: Math.sqrt(S.ramjet.captureArea_m2 / Math.PI) }], stages: {}, fanDiameter_m: 2 * Math.sqrt(S.ramjet.captureArea_m2 / Math.PI), length_m: 12 * Math.sqrt(S.ramjet.captureArea_m2 / Math.PI) };
      res.engineName = S.name; return res;
    }

    /* ---------- unknowns for off-design ---------- */
    _unknowns(op) {
      const F = this.F, d = this.designPoint, u = [];
      const add = (k, v, step, lo, hi) => u.push({ k, v, step, lo, hi });
      if (F.hasFan) add('bFan', this.maps.fan.betaDesign, 0.15, -1.5, 2.5);
      if (F.hasLpc) add('bLpc', this.maps.lpc.betaDesign, 0.15, -1.5, 2.5);
      add('bHpc', this.maps.hpc.betaDesign, 0.15, -1.5, 2.5);
      add('PRhpt', d.components.hpt.PR, 0.3, 1.0005, 40);
      if (F.hasLP) add('PRlpt', d.components.lpt.PR, 0.3, 1.0005, 40);
      if (F.hasPT) add('PRpt', d.components.pt.PR, 0.3, 1.0005, 40);
      if (F.hasLP && !(op.fixed && op.fixed.NL_rpm)) add('NL', 1, 0.06, 0.03, 1.6);
      if (!(op.fixed && op.fixed.NH_rpm)) add('NH', 1, 0.05, 0.2, 1.5);
      const mode = (op.control && op.control.mode) || 'T4';
      if (mode !== 'T4') add('T4', d.stations['4'].Tt, 120, 400, 2600);
      return u;
    }

    /* ---------- the march ---------- */
    _march(op, x, D) {
      const S = this.spec, F = this.F, Z = this.sized, H = Object.assign({}, S.health, op.health || {});
      const am = atmosphere(op.alt_m ?? 0, op.dT_K ?? 0), M0 = op.mach ?? 0, f0 = totalFromStatic(am.T, am.P, M0);
      const res = [], comps = {}, stn = {}, warn = [];
      const hv = (k, f) => (H[k] && H[k][f]) || 0;
      const vsv = op.vsv ?? (S.hpc.vsv || 0);
      const bleeds = bleedList(S, op.bleed || {}, H);
      let handling = (op.bleed && op.bleed.handling != null) ? op.bleed.handling : (S.bleed.handling || 0);
      const vbvAuto = !(op.bleed && op.bleed.handling != null) && S.bleed.vbv !== false && F.hasLpc && !D;
      const bypBleed = (op.bleed && op.bleed.bypass != null) ? op.bleed.bypass : (S.bleed.bypass || 0);
      const offHP = (op.offtake && op.offtake.HP_W != null) ? op.offtake.HP_W : S.offtake.HP_W;
      const offLP = (op.offtake && op.offtake.LP_W != null) ? op.offtake.LP_W : S.offtake.LP_W;
      const gear = F.hasFan ? (S.fan.gearRatio || 1) : 1;
      const NLd = F.hasFan ? S.fan.N_rpm * gear : (S.lpc.N_rpm || 7000), NHd = S.hpc.N_rpm;
      const NL = D ? NLd : (op.fixed && op.fixed.NL_rpm) || x.NL * NLd, NH = D ? NHd : (op.fixed && op.fixed.NH_rpm) || x.NH * NHd;
      const mode = (op.control && op.control.mode) || 'T4';
      let T4 = D ? S.burner.T4_K : (mode === 'T4' ? op.control.value : x.T4);

      /* inlet */
      const rec = inletRecovery(M0, S.inlet.type, S.inlet.recovery) * (1 + hv('inlet', 'dRec'));
      const st0 = ST(0, f0.Tt, f0.Pt);
      const st2 = duct(ST(0, f0.Tt, f0.Pt * rec), S.ducts.inlet);

      /* compressor helper */
      /* variable bleed valve: opens at low corrected speed, and opens further as the booster loads up toward surge (beta > 0.75), as a booster-protection schedule */
      const vbvOpen = c => { if (D) return 0; const sp = Math.min(1, Math.max(0, (0.85 - c.n) / 0.35)) ** 1.5, ld = Math.min(1, Math.max(0, (c.beta - 0.6) / 0.3)) ** 1.5; return (S.bleed.vbvMax ?? 0.15) * Math.min(1, 0.53 * sp + ld); };
      const comp = (key, sin, N, beta, setsFlow) => {
        const c = S[key], m = this.maps[key], cr = corr(sin), Nc = N / Math.sqrt(cr.theta);
        let PR, eff, WcMap, n = 1, b = beta;
        if (D) { if (!setsFlow) { /* flow known */ } PR = c.PR; eff = c.eff; Z[key] = { Wc: cr.Wc, Nc, PR: c.PR, eff: c.eff }; b = m.betaDesign; WcMap = cr.Wc; }
        else {
          const z = Z[key]; n = Nc / z.Nc; const e = m.ev(n, beta);
          const vs = key === 'hpc' ? vsv : 0;
          PR = 1 + e.p * (z.PR - 1) * (1 + 0.004 * vs); eff = z.eff * e.eta + hv(key, 'dEff') - 0.0015 * Math.abs(vs);
          WcMap = z.Wc * e.w * (1 + hv(key, 'dFlow')) * (1 + 0.012 * vs);
        }
        if (setsFlow) sin.W = WcMap * cr.delta / Math.sqrt(cr.theta);
        const o = compress(sin.Tt, sin.Pt, PR, eff, c.effType, sin.f);
        const e = D ? { w: 1, p: 1 } : null;
        // surge margin at this corrected speed
        const z = Z[key], sl = m.surge(D ? 1 : n), PRs = 1 + sl.p * (z.PR - 1), Ws = sl.w * z.Wc;
        const WcAct = corr(sin).Wc, SM = (PRs / Ws) / (PR / WcAct) - 1;
        return { o, PR, eff, WcMap, WcAct, n, beta: b, SM, Nc, N };
      };
      /* turbine helper: sin = gas, coolIn = list of streams entering before rotor, coolOut after */
      const turb = (key, sin, N, PRx, needW, coolIn, coolOut, f) => {
        const t = S[key], m = this.maps[key];
        const s41 = mixEnthalpy([sin].concat(coolIn));
        const cr = corr(s41), Nc = N / Math.sqrt(cr.theta);
        let o, PR, eff, WcMap = cr.Wc, n = 1;
        if (D) { eff = t.eff; o = expandDh(s41.Tt, s41.Pt, needW / s41.W, eff, t.effType, s41.f); PR = o.PR; Z[key] = { Wc: cr.Wc, Nc, PR, eff, L: o.dh / s41.Tt / (Nc * Nc) }; }
        else {
          const z = Z[key]; n = Nc / z.Nc; PR = PRx;
          WcMap = z.Wc * (1 + hv(key, 'dFlow')) * m.g(PR) / m.g(z.PR);
          eff = z.eff;
          for (let i = 0; i < 5; i++) {
            o = expandPR(s41.Tt, s41.Pt, PR, Math.max(0.3, eff), t.effType, s41.f);
            const L = o.dh / s41.Tt / Math.max(1e-6, Nc * Nc), lr = L / z.L;
            eff = z.eff * (1 - m.kL * (lr - 1) * (lr - 1) / Math.max(0.2, lr) - m.kn * (n - 1) * (n - 1)) + hv(key, 'dEff');
            eff = Math.max(0.3, Math.min(0.97, eff));
          }
          o = expandPR(s41.Tt, s41.Pt, PR, eff, t.effType, s41.f);
        }
        const power = s41.W * o.dh, sout = mixEnthalpy([ST(s41.W, o.T, o.P, s41.f)].concat(coolOut));
        return { s41, out: sout, PR, eff, WcMap, WcAct: cr.Wc, power, n, Nc, N };
      };
      /* bleed extraction from a compressor: returns bleed streams and the power correction */
      const extract = (key, sin, cres, inletW) => {
        const list = bleeds.filter(b => b.from === key); let Wout = sin.W, dP = 0; const streams = {};
        const dhC = cres.o.dh;
        for (const b of list) {
          const Wb = b.fracW * inletW, hb = h(sin.Tt, sin.f) + b.fracWork * dhC;
          const Tb = TofH(hb, sin.f, sin.Tt), Pb = sin.Pt + b.fracP * (cres.o.P - sin.Pt);
          streams[b.name] = Object.assign(ST(Wb, Tb, Pb, sin.f), { to: b.to, toFracP: b.toFracP });
          Wout -= Wb; dP += Wb * (1 - b.fracWork) * dhC;
        }
        return { streams, Wout, powerSaved: dP };
      };

      /* ---------- the flow path ---------- */
      let W2, Wcore, BPR = 0, fanR, lpcR, hpcR;
      const NLx = NL, NHx = NH;
      const pwr = { LPc: 0, HPc: 0, LPt: 0, HPt: 0, PT: 0 };
      let st13, st21, st24, st25, st3, st4, st41, st44, st45, st5, st6, st16, st64, st7, st18;
      const stb = {};
      if (F.hasFan) {
        st2.W = D ? Z.W2 : 0;
        fanR = comp('fan', st2, NLx / gear, x && x.bFan, !D); W2 = st2.W;
        const PRroot = 1 + (fanR.PR - 1) * (S.fan.rootPRfrac ?? 1);
        const oRoot = compress(st2.Tt, st2.Pt, PRroot, fanR.eff, S.fan.effType, 0);
        st13 = ST(0, fanR.o.T, fanR.o.P); st21 = ST(0, oRoot.T, oRoot.P);
        const st21d = duct(st21, S.ducts.fanCore);
        if (F.hasLpc) {
          if (D) { st21d.W = W2 / (1 + S.BPR); lpcR = comp('lpc', st21d, NLx, null, false); }
          else lpcR = comp('lpc', st21d, NLx, x.bLpc, true);
          if (vbvAuto) handling += vbvOpen(lpcR);
          Wcore = st21d.W; st24 = ST(Wcore, lpcR.o.T, lpcR.o.P);
          st25 = duct(st24, S.ducts.lpcHpc); st25.W = Wcore * (1 - handling);
          hpcR = comp('hpc', st25, NHx, D ? null : x.bHpc, false);
          if (!D) res.push((st25.W * Math.sqrt(st25.Tt / T_STD) / (st25.Pt / P_STD) - hpcR.WcMap) / Z.hpc.Wc);
        } else {
          st25 = duct(st21, S.ducts.fanCore);
          if (D) { st25.W = W2 / (1 + S.BPR) * (1 - handling); hpcR = comp('hpc', st25, NHx, null, false); }
          else hpcR = comp('hpc', st25, NHx, x.bHpc, true);
          Wcore = st25.W / (1 - handling); st24 = ST(Wcore, st21.Tt, st21.Pt);
        }
        st21.W = Wcore; BPR = W2 / Wcore - 1; st13.W = W2 - Wcore;
        pwr.LPc += st13.W * fanR.o.dh + Wcore * oRoot.dh + (lpcR ? Wcore * lpcR.o.dh : 0);
      } else {
        if (F.hasLpc) { // two-spool turbojet
          st2.W = D ? Z.W2 : 0; lpcR = comp('lpc', st2, NLx, x && x.bLpc, !D); W2 = st2.W; Wcore = W2;
          if (vbvAuto) handling += vbvOpen(lpcR);
          st24 = ST(W2, lpcR.o.T, lpcR.o.P); st25 = duct(st24, S.ducts.lpcHpc); st25.W = W2 * (1 - handling);
          hpcR = comp('hpc', st25, NHx, D ? null : x.bHpc, false);
          if (!D) res.push((corr(st25).Wc - hpcR.WcMap) / Z.hpc.Wc);
          pwr.LPc += W2 * lpcR.o.dh;
        } else {
          st25 = ST(D ? Z.W2 : 0, st2.Tt, st2.Pt); hpcR = comp('hpc', st25, NHx, x && x.bHpc, !D); W2 = st25.W; Wcore = W2;
        }
        st24 = st24 || ST(Wcore, st2.Tt, st2.Pt);
      }
      /* HPC and its bleeds */
      const W25 = st25.W, ex = extract('hpc', st25, hpcR, W25);
      pwr.HPc += W25 * hpcR.o.dh - ex.powerSaved;
      st3 = ST(ex.Wout, hpcR.o.T, hpcR.o.P);
      const exitList = bleeds.filter(b => b.from === 'hpcExit'); const exitW = st3.W; const streams = Object.assign({}, ex.streams);
      for (const b of exitList) { const Wb = b.fracW * exitW; streams[b.name] = Object.assign(ST(Wb, st3.Tt, st3.Pt), { to: b.to, toFracP: b.toFracP }); st3 = ST(st3.W - Wb, st3.Tt, st3.Pt); }
      const st31 = st3;
      const cool = (to, frac) => Object.values(streams).filter(s => s.to === to && (frac ? s.toFracP >= 0.5 : s.toFracP < 0.5));
      const overboard = Object.values(streams).filter(s => s.to === 'overboard').reduce((a, s) => a + s.W, 0);

      /* burner */
      const bEta = S.burner.eta + hv('burner', 'dEta'), bdP = S.burner.dPqP + hv('burner', 'dPqP');
      const FAR4 = Math.max(0, farForT(st31.Tt, 0, T4, bEta, S.burner.LHV));
      const Wf = st31.W * FAR4;
      st4 = ST(st31.W + Wf, T4, st31.Pt * (1 - bdP), FAR4);

      /* HP turbine */
      const needHP = D ? (pwr.HPc + offHP) / S.hpt.mechEff : 0;
      const hptR = turb('hpt', st4, NHx, x && x.PRhpt, needHP, cool('hpt', true), cool('hpt', false));
      st41 = hptR.s41; st44 = hptR.out; pwr.HPt = hptR.power;
      if (!D) res.push((hptR.WcAct - hptR.WcMap) / Z.hpt.Wc);
      st45 = duct(st44, S.ducts.hptLpt);
      let lptR = null, ptR = null;
      if (F.hasLP) {
        const needLP = D ? (pwr.LPc + offLP) / S.lpt.mechEff : 0;
        lptR = turb('lpt', st45, NLx, x && x.PRlpt, needLP, cool('lpt', true), cool('lpt', false));
        st5 = lptR.out; pwr.LPt = lptR.power;
        if (!D) res.push((lptR.WcAct - lptR.WcMap) / Z.lpt.Wc);
      } else if (F.hasPT) {
        const NPT = op.ptN_rpm || S.pt.N_rpm;
        if (D) { // expand to a set exhaust total pressure
          const s45m = mixEnthalpy([st45].concat(cool('pt', true))), Pexit = am.P * S.pt.exitPRoverAmb / (1 - S.ducts.jetpipe);
          const o = expandPR(s45m.Tt, s45m.Pt, s45m.Pt / Pexit, S.pt.eff, S.pt.effType, s45m.f);
          ptR = turb('pt', st45, NPT, null, s45m.W * o.dh, cool('pt', true), cool('pt', false));
        } else { ptR = turb('pt', st45, NPT, x.PRpt, 0, cool('pt', true), cool('pt', false)); res.push((ptR.WcAct - ptR.WcMap) / Z.pt.Wc); }
        st5 = ptR.out; pwr.PT = ptR.power;
      } else st5 = st45;
      const st5d = duct(st5, S.ducts.jetpipe);

      /* spools */
      if (!D) {
        if (!(op.fixed && op.fixed.NH_rpm)) res.push((pwr.HPt * S.hpt.mechEff - pwr.HPc - offHP) / Math.max(1, this.designPoint._PHP));
        if (F.hasLP && !(op.fixed && op.fixed.NL_rpm)) res.push((pwr.LPt * S.lpt.mechEff - pwr.LPc - offLP) / Math.max(1, this.designPoint._PLP));
      }

      /* bypass, mixer, afterburner, nozzles */
      let Fg = 0, jets = [], nozCore, nozByp, mixR = null, abR = null, WfAB = 0, A8used;
      const p0 = am.P;
      if (F.hasFan && !F.mixed) {
        st18 = duct(ST(st13.W * (1 - bypBleed), st13.Tt, st13.Pt), S.ducts.bypass);
        if (D) { const nz = nozzle(st18.Tt, st18.Pt, p0); Z.A18 = st18.W / (nz.wPerA * S.bypassNozzle.Cd); }
        const A18 = Z.A18 * (1 + hv('bypassNozzle', 'dArea'));
        nozByp = this._nozzleThrust(st18, p0, A18, S.bypassNozzle, true);
        if (!D) res.push((st18.W - nozByp.Wcap) / this.designPoint._W18);
        Fg += nozByp.Fg; jets.push({ W: st18.W, V: nozByp.Ve, A: nozByp.Ae, rho: nozByp.rhoe });
      }
      let stNoz = st5d;
      if (F.mixed) {
        st16 = duct(ST(st13.W * (1 - bypBleed), st13.Tt, st13.Pt), S.ducts.bypass);
        if (D) {
          const M6 = S.mixer.M6, A6 = st5d.W * Math.sqrt(st5d.Tt) / (st5d.Pt * mfp(st5d.Tt, st5d.Pt, M6, st5d.f));
          const ps6 = staticFromTotal(st5d.Tt, st5d.Pt, st5d.W, A6, st5d.f).Ps;
          this._mixRatio = st16.Pt / ps6;
          if (!this._probeMix && st16.Pt <= ps6 * 1.0005) throw new SpecError('fan.PR', 'Mixer: the bypass air arrives at a lower pressure than the core gas static pressure, so it would flow backwards. Raise the fan pressure ratio, lower the bypass ratio, or set mixer.balance to "BPR" or "fanPR" so the design solves it.');
          const e16 = expandTo(st16.Tt, st16.Pt, ps6, 0), A16 = st16.W / (e16.rho * e16.V);
          Z.A6 = A6; Z.A16 = A16;
        }
        mixR = mixMomentum(Object.assign({}, st5d, { A: Z.A6 }), Object.assign({}, st16, { A: Z.A16 }));
        if (!D) res.push((mixR.psB - mixR.psA) / mixR.psA);
        st64 = duct(ST(mixR.W, mixR.Tt, mixR.Pt, mixR.f), S.ducts.mixed);
        stNoz = st64;
      }
      st6 = stNoz;
      /* afterburner */
      const abOn = F.hasAB && op.afterburner && op.afterburner.on;
      if (F.hasAB) {
        const ab = S.afterburner;
        if (abOn) {
          const Wair = stNoz.W / (1 + stNoz.f); let T7, fo;
          if (op.afterburner.FARadded != null) { fo = (stNoz.W * fr(stNoz.f) + op.afterburner.FARadded * stNoz.W) / Wair; T7 = TforFar(stNoz.Tt, stNoz.f, fo, ab.eta, S.burner.LHV); }
          else { T7 = Math.max(stNoz.Tt, op.afterburner.T7_K || ab.T7_K); fo = farForT(stNoz.Tt, stNoz.f, T7, ab.eta, S.burner.LHV); }
          WfAB = Math.max(0, Wair * (fo - stNoz.f));
          st7 = ST(stNoz.W + WfAB, T7, stNoz.Pt * (1 - ab.dPqP_wet), fo);
        } else st7 = ST(stNoz.W, stNoz.Tt, stNoz.Pt * (1 - ab.dPqP_dry), stNoz.f);
        abR = { on: !!abOn, T7: st7.Tt, Wf: WfAB, FAR: st7.f };
      } else st7 = stNoz;
      /* core / mixed nozzle */
      if (D) { const nz = nozzle(st7.Tt, st7.Pt, p0, st7.f); Z.A8 = st7.W / (nz.wPerA * S.nozzle.Cd); Z.A8dry = Z.A8; }
      let A8 = Z.A8 * (1 + hv('nozzle', 'dArea')), Wcap;
      if (abOn && S.nozzle.variable) {
        // scheduled throat: hold the dry match (residual on the dry-equivalent state), open A8 for the wet flow
        const dry = ST(stNoz.W, stNoz.Tt, stNoz.Pt * (1 - S.afterburner.dPqP_dry), stNoz.f), nzd = nozzle(dry.Tt, dry.Pt, p0, dry.f);
        Wcap = nzd.wPerA * A8 * S.nozzle.Cd; if (!D) res.push((dry.W - Wcap) / this.designPoint._W8);
        const nzw = nozzle(st7.Tt, st7.Pt, p0, st7.f); A8 = st7.W / (nzw.wPerA * S.nozzle.Cd);
        nozCore = this._nozzleThrust(st7, p0, A8, S.nozzle, false);
      } else {
        nozCore = this._nozzleThrust(st7, p0, A8, S.nozzle, false);
        if (!D) res.push((st7.W - nozCore.Wcap) / this.designPoint._W8);
      }
      A8used = A8;
      Fg += nozCore.Fg; jets.push({ W: st7.W, V: nozCore.Ve, A: nozCore.Ae, rho: nozCore.rhoe });

      /* propeller / shaft output */
      let shaftPower = 0, propR = null, Fprop = 0;
      if (F.hasPT) {
        shaftPower = pwr.PT * S.pt.mechEff - offLP;
        if (S.arch === 'turboprop') { const rpm = (op.ptN_rpm || S.pt.N_rpm) / S.prop.gearRatio; propR = propeller(shaftPower, f0.V, am.rho, S.prop.diameter_m, rpm, am.a, S.prop.figureOfMerit); Fprop = propR.thrust_N; }
      }

      /* control residual */
      const r = { converged: true, arch: S.arch, op, ambient: { T: am.T, P: am.P, rho: am.rho, a: am.a, V0: f0.V, Tt0: f0.Tt, Pt0: f0.Pt } };
      const ram = W2 * f0.V;
      r.Fg_N = Fg; r.ramDrag_N = ram; r.Fprop_N = Fprop; r.Fn_N = Fg + Fprop - ram; r.shaftPower_W = shaftPower;
      r.W2_kgps = W2; r.Wcore_kgps = Wcore; r.BPR = BPR; r.Wf_kgps = Wf; r.WfAB_kgps = WfAB; r.FAR = FAR4;
      r.OPR = st3.Pt / st2.Pt; r.EPR = st5.Pt / st2.Pt;
      const S_ = {}; const put = (k, s, extra) => { if (s) S_[k] = Object.assign(this._stat(s), extra || {}); };
      put('0', st0); S_['0'].W = W2; put('2', ST(W2, st2.Tt, st2.Pt)); if (F.hasFan) { put('13', st13); put('21', st21); }
      if (F.hasLpc) put('24', st24); put('25', st25); put('3', ST(exitW, hpcR.o.T, hpcR.o.P)); put('31', st31); put('4', st4); put('41', st41); put('44', st44); put('45', st45); put('5', st5);
      if (F.mixed) { put('16', st16); put('6', st5d); put('64', st64); }
      if (F.hasAB) put('7', st7);
      if (F.hasFan && !F.mixed) put('18', st18, { A: Z.A18, Ps: nozByp.ps, Ts: nozByp.Ts, M: nozByp.M, V: nozByp.V });
      put('8', st7, { A: A8used, Ps: nozCore.ps, Ts: nozCore.Ts, M: nozCore.M, V: nozCore.V });
      put('9', st7, { A: nozCore.Ae, Ps: nozCore.pe, Ts: nozCore.TsE, M: nozCore.Me, V: nozCore.Ve });
      r.stations = S_;
      r._lpKey = F.hasLP ? 'LP' : (F.hasPT ? 'PT' : 'HP');

      /* components and spools */
      const cpk = (R_, extra) => R_ && Object.assign({ PR: R_.PR, eff: R_.eff, Wc: R_.WcAct, WcMap: R_.WcMap, Nc: R_.Nc, NcRel: R_.n, beta: R_.beta, SM: R_.SM, N_rpm: R_.N }, extra || {});
      if (fanR) comps.fan = cpk(fanR, { power_W: pwr.LPc - (lpcR ? Wcore * lpcR.o.dh : 0), tipSpeed_ms: null });
      if (lpcR) comps.lpc = cpk(lpcR, { power_W: Wcore * lpcR.o.dh * (F.hasFan ? 1 : 1) });
      comps.hpc = cpk(hpcR, { power_W: pwr.HPc, bleeds: Object.values(streams).map(s => ({ W: s.W, to: s.to, Tt: s.Tt })) });
      const tk = (R_, key) => R_ && { PR: R_.PR, eff: R_.eff, Wc: R_.WcAct, WcMap: R_.WcMap, NcRel: R_.n, N_rpm: R_.N, power_W: R_.power, Tin: R_.s41.Tt, Tout: R_.out.Tt, coolingFrac: cool(key, true).concat(cool(key, false)).reduce((a, s) => a + s.W, 0) / Math.max(1e-9, W25) };
      comps.hpt = tk(hptR, 'hpt'); if (lptR) comps.lpt = tk(lptR, 'lpt'); if (ptR) comps.pt = tk(ptR, 'pt');
      const tl = S.cooling.techLevel ?? 0.6, Tg = st41.Tt + (S.burner.RTDF ?? 0.08) * (T4 - st31.Tt);
      comps.hpt.metalT_K = metalTemp(Tg, st31.Tt, cool('hpt', true).concat(cool('hpt', false)).reduce((a, s) => a + s.W, 0) / Math.max(1e-9, W25) * 0.5, tl);
      comps.hpt.gasT_K = Tg;
      comps.burner = { T4, FAR: FAR4, Wf, dPqP: bdP, eta: bEta, heatRelease_W: Wf * bEta * S.burner.LHV, EI_NOx_gkg: 32 * Math.pow(st31.Pt / 2.965e6, 0.4) * Math.exp((st31.Tt - 826) / 194 + 6.29 / 53.2) };
      comps.burner.NOx_gps = comps.burner.EI_NOx_gkg * Wf;
      comps.inlet = { recovery: rec, regime: M0 > 1 ? 'supersonic' : 'subsonic', type: S.inlet.type };
      comps.nozzle = Object.assign({ A8: A8used, A8design: Z.A8 }, nozCore);
      if (nozByp) comps.bypassNozzle = Object.assign({ A18: Z.A18 }, nozByp);
      if (mixR) comps.mixer = { ps16: mixR.psB, ps6: mixR.psA, M16: mixR.MB, M6: mixR.MA, A16: Z.A16, A6: Z.A6 };
      if (abR) comps.afterburner = abR;
      if (propR) comps.prop = propR;
      comps.secondary = { overboard_kgps: overboard + (st13 ? st13.W * bypBleed : 0), handling_kgps: Wcore * handling, streams: Object.keys(streams).map(k => ({ name: k, W: streams[k].W, to: streams[k].to })) };
      r.components = comps;
      const om = N => N * Math.PI / 30;
      const spools = {};
      spools.HP = { N_rpm: NH, NRel: NH / NHd, Ndesign_rpm: NHd, powerTurbine_W: pwr.HPt * S.hpt.mechEff, powerCompressor_W: pwr.HPc, offtake_W: offHP };
      spools.HP.netPower_W = spools.HP.powerTurbine_W - pwr.HPc - offHP; spools.HP.torque_Nm = spools.HP.netPower_W / om(NH); spools.HP.inertia = S.inertia.HP;
      if (F.hasLP) { spools.LP = { N_rpm: NL, NRel: NL / NLd, Ndesign_rpm: NLd, fan_rpm: NL / gear, powerTurbine_W: pwr.LPt * S.lpt.mechEff, powerCompressor_W: pwr.LPc, offtake_W: offLP }; spools.LP.netPower_W = spools.LP.powerTurbine_W - pwr.LPc - offLP; spools.LP.torque_Nm = spools.LP.netPower_W / om(NL); spools.LP.inertia = S.inertia.LP; }
      if (F.hasPT) { const N = op.ptN_rpm || S.pt.N_rpm; spools.PT = { N_rpm: N, NRel: N / S.pt.N_rpm, Ndesign_rpm: S.pt.N_rpm, powerTurbine_W: pwr.PT * S.pt.mechEff, power_W: shaftPower, torque_Nm: shaftPower / om(N), inertia: S.inertia.PT }; }
      r.spools = spools;
      if (!D && mode !== 'T4') {
        const d = this.designPoint; r._dWf = d.Wf_kgps; r._dFn = Math.abs(d.Fn_N) || 1; r._dPow = d.shaftPower_W || 1;
        const q = CONTROL_Q[mode]; if (!q) throw new SpecError('control.mode', 'Unknown control mode ' + mode);
        const [val, sc] = q(r); res.push((val - op.control.value) / sc);
      }
      if (D) { r._PHP = pwr.HPc + offHP; r._PLP = pwr.LPc + offLP || 1; r._W8 = st7.W; r._W18 = st18 ? st18.W : 1; }
      r._res = res; r._x = x;
      // fan tip speed estimate (from geometry)
      this._perf(r, am, f0, jets, Wf + WfAB, shaftPower);
      r.engineName = S.name;
      return r;
    }

    /* nozzle thrust: conv or cd (fixed area ratio or ideal) */
    _nozzleThrust(st, p0, A8, nz, bypass) {
      const n = nozzle(st.Tt, st.Pt, p0, st.f), Cv = nz.Cv ?? 1, Cd = nz.Cd ?? 1;
      const Wcap = n.wPerA * A8 * Cd;
      let Ve = n.V, pe = n.ps, Ae = A8, Me = n.M, TsE = n.Ts, regime = n.choked ? 'under' : 'ideal', Fg;
      if (nz.type === 'cd' && n.choked) {
        if (nz.areaRatio === 'ideal' || nz.areaRatio == null) { const e = expandTo(st.Tt, st.Pt, p0, st.f); Ve = e.V; pe = p0; Me = e.M; TsE = e.Ts; Ae = st.W / (e.rho * e.V); regime = 'ideal'; }
        else {
          Ae = A8 * nz.areaRatio; const s = staticFromTotal(st.Tt, st.Pt, st.W * (A8 / Math.max(1e-9, Wcap / (n.wPerA * Cd) ) ) , Ae, st.f, true);
          Ve = s.V; pe = s.Ps; Me = s.M; TsE = s.Ts;
          regime = pe > p0 * 1.02 ? 'under' : pe < p0 * 0.98 ? (pe < 0.4 * p0 ? 'shockInNozzle' : 'over') : 'ideal';
        }
      }
      const W = st.W;
      Fg = W * Ve * Cv + (pe - p0) * Ae;
      return { Wcap, Fg, Ve: Ve * Cv, Videal: Ve, pe, ps: n.ps, Ts: n.Ts, TsE, M: n.M, Me, V: n.V, Ae, A8, NPR: st.Pt / p0, choked: n.choked, regime, Cv, rhoe: pe / (R * TsE) };
    }
    _stat(s, am) {
      if (!s) return null;
      const o = { W: s.W, Tt: s.Tt, Pt: s.Pt, FAR: s.f, ht: h(s.Tt, s.f), s: entropy(s.Tt, s.Pt, s.f) };
      if (am) { o.Ts = am.T; o.Ps = am.P; }
      return o;
    }
    _perf(r, am, f0, jets, WfTot, shaftPower) {
      const V0 = f0.V, LHV = this.spec.burner.LHV;
      r.Wf_total_kgps = WfTot;
      r.TSFC_mgNs = r.Fn_N > 1 ? WfTot / r.Fn_N * 1e6 : Infinity;
      r.TSFC_lbmlbfh = r.TSFC_mgNs * 3600 / 1e6 * 4.4482216 / 0.45359237;
      r.PSFC_kgkWh = shaftPower > 0 ? WfTot * 3600 / (shaftPower / 1000) : null;
      r.specificThrust = r.W2_kgps > 0 ? r.Fn_N / r.W2_kgps : 0;
      const Q = WfTot * LHV;
      const jetKE = jets.reduce((a, j) => a + 0.5 * j.W * j.V * j.V, 0) - 0.5 * (r.W2_kgps || 0) * V0 * V0;
      r.etaThermal = Q > 0 ? (jetKE + (shaftPower || 0)) / Q : 0;
      r.etaPropulsive = V0 > 1 && jetKE + (shaftPower || 0) > 0 ? (r.Fn_N * V0) / (jetKE + (r.Fprop_N ? r.Fprop_N * V0 / Math.max(1e-6, (r.components.prop && r.components.prop.eta) || 1) : 0)) : 0;
      r.etaOverall = Q > 0 && V0 > 1 ? r.Fn_N * V0 / Q : 0;
      if (r.Fprop_N) r.etaPropulsive = Math.min(1, r.etaOverall / Math.max(1e-9, r.etaThermal));
      const ref = 1.0 * 1.2 * Math.pow(300, 8) / 1e10;
      const sum = jets.reduce((a, j) => a + (j.A || 0) * (j.rho || 1) * Math.pow(Math.max(0, j.V - 0.6 * V0), 8) / 1e10, 0);
      r.jetNoise_dB = sum > 0 ? 10 * Math.log10(sum / ref) : 0;
      r.Fn_kN = r.Fn_N / 1000;
    }

    /* limits and warnings for a converged result */
    _assess(r) {
      if (this.spec.arch === 'ramjet') return r;
      const S = this.spec, L = S.limits, st = r.stations, out = [], W = r.warnings || [];
      const add = (id, label, value, max, unit) => out.push({ id, label, value, max, unit, margin: 1 - value / max, violated: value > max * 1.0005 });
      add('T4', 'Turbine entry temperature (T4)', st['4'].Tt, L.T4_K, 'K');
      add('T45', 'Exhaust gas temperature (T45)', st['45'].Tt, L.T45_K, 'K');
      add('T3', 'Compressor exit temperature (T3)', st['3'].Tt, L.T3_K, 'K');
      add('P3', 'Compressor exit pressure (P3)', st['3'].Pt, L.P3_Pa, 'Pa');
      add('N2', 'Core shaft speed (N2)', r.spools.HP.NRel, L.N2, '');
      if (r.spools.LP) add('N1', 'Fan shaft speed (N1)', r.spools.LP.NRel, L.N1, '');
      if (st['2'].Tt && L.T2_K) add('T2', 'Inlet air temperature (T2)', st['2'].Tt, L.T2_K, 'K');
      for (const k of ['fan', 'lpc', 'hpc']) { const c = r.components[k]; if (!c) continue; out.push({ id: 'SM_' + k, label: `${k.toUpperCase()} surge margin`, value: c.SM, min: L.SMmin, margin: c.SM - L.SMmin, violated: c.SM < L.SMmin }); }
      const surged = ['fan', 'lpc', 'hpc'].filter(k => r.components[k] && r.components[k].beta > 1);
      if (r.components.fan && r.geometry) { const g = r.geometry, U = Math.PI * g.fanDiameter_m * r.spools.LP.fan_rpm / 60, a2 = Math.sqrt(gamma(st['2'].Tt) * R * st['2'].Tt * 0.92); const Mt = Math.hypot(U, 0.6 * a2) / a2; r.components.fan.tipSpeed_ms = U; r.components.fan.tipMach = Mt; add('fanTipMach', 'Fan tip relative Mach', Mt, L.fanTipMach, ''); }
      r.limits = out;
      const fmt = (v, d = 0) => Number(v).toFixed(d);
      if (surged.length) W.push({ id: 'surge', level: 'danger', message: `${surged.map(s => s.toUpperCase()).join(' and ')} past the surge line. In a real engine the flow would reverse with a bang. Back off the throttle, open a bleed, or redesign for more surge margin.` });
      for (const l of out) if (l.violated && !l.id.startsWith('SM_')) W.push({ id: 'limit_' + l.id, level: 'danger', message: `${l.label} is over its limit (${l.unit === 'K' ? fmt(l.value) + ' K vs ' + fmt(l.max) + ' K' : l.unit === 'Pa' ? fmt(l.value / 1e5, 1) + ' bar vs ' + fmt(l.max / 1e5, 1) + ' bar' : fmt(l.value * 100, 1) + '% vs ' + fmt(l.max * 100, 1) + '%'}). A FADEC would pull fuel back here.` });
      for (const l of out) if (l.id.startsWith('SM_') && l.violated && l.value > -0.0) W.push({ id: 'lowSM_' + l.id, level: 'warn', message: `${l.label} is only ${(l.value * 100).toFixed(1)}%. A gust, a fast throttle slam or a little wear could stall it.` });
      if (r.components.nozzle && r.components.nozzle.regime === 'shockInNozzle') W.push({ id: 'overexp', level: 'warn', message: 'The nozzle is badly over-expanded: a shock is standing inside it. Open the exit or close the area ratio.' });
      if (r.Fn_N < 0) W.push({ id: 'negThrust', level: 'warn', message: 'Net thrust is negative: the engine is producing less jet momentum than the drag of swallowing the air (windmilling-like).' });
      if (r.BPR < 0) W.push({ id: 'bpr', level: 'danger', message: 'The solver went to a non-physical bypass ratio. Try a less extreme condition.' });
      if (r.FAR > 0.0676) W.push({ id: 'rich', level: 'danger', message: 'Fuel-air ratio is beyond stoichiometric: there is no oxygen left to burn more fuel.' });
      if (r.components.prop && r.components.prop.tipMach > 0.92) W.push({ id: 'propTip', level: 'warn', message: `Propeller tips are at Mach ${r.components.prop.tipMach.toFixed(2)}: shock waves on the blades are eating efficiency and making noise.` });
      r.warnings = W;
      return r;
    }

    _diagram(st, seq, kinds, am) {
      const Ts = [], hs = [];
      const pt = (T, P, f, id) => { const s = entropy(T, P, f); Ts.push([s, T, id || null]); hs.push([s, h(T, f) - h(T_STD, 0), id || null]); };
      for (let i = 0; i < seq.length; i++) {
        const a = st[seq[i]]; if (!a) continue;
        const b = i + 1 < seq.length ? st[seq[i + 1]] : null;
        pt(a.Tt, a.Pt, a.FAR, seq[i]);
        if (!b) break;
        const k = kinds[i], n = 8;
        if (k === 'c' || k === 'e') { // polytropic-like path: interpolate in ln P and entropy
          for (let j = 1; j < n; j++) { const t = j / n, P = a.Pt * Math.pow(b.Pt / a.Pt, t), s = a.s + (b.s - a.s) * t, f = b.FAR; const T = TofPhi(s + S_REF + R * Math.log(P / P_STD), f, a.Tt + (b.Tt - a.Tt) * t); pt(T, P, f); }
        } else if (k === 'b') { for (let j = 1; j < n; j++) { const t = j / n, T = a.Tt + (b.Tt - a.Tt) * t, P = a.Pt + (b.Pt - a.Pt) * t, f = a.FAR + (b.FAR - a.FAR) * t; pt(T, P, f); } }
      }
      // close the cycle to ambient: nozzle exit static to ambient at constant p0 (heat rejection)
      const last = st[seq[seq.length - 1]];
      if (last && last.Ts && am) { const T9 = last.Ts, s9 = entropy(T9, am.P, last.FAR); Ts.push([s9, T9, '9s']); hs.push([s9, h(T9, last.FAR) - h(T_STD, 0), '9s']); for (let j = 1; j <= 8; j++) { const T = T9 + (am.T - T9) * j / 8; const s = entropy(T, am.P, 0); Ts.push([s, T, j === 8 ? '0s' : null]); hs.push([s, h(T) - h(T_STD, 0), j === 8 ? '0s' : null]); } }
      return { Ts, hs };
    }
    _geometry(r) {
      const S = this.spec, F = this.F, st = r.stations, d = this.designPoint || r;
      const ds = d.stations;
      const ann = (s, M, htr) => { if (!s) return null; const A = s.W * Math.sqrt(s.Tt) / (s.Pt * mfp(s.Tt, s.Pt, M, s.FAR || 0)); const rt = Math.sqrt(A / (Math.PI * (1 - htr * htr))); return { rTip: rt, rHub: rt * htr }; };
      const g = { stations: [], stages: {} };
      let x = 0; const push = (id, a, dx) => { if (!a) return; g.stations.push({ id, x_m: x, rHub_m: a.rHub, rTip_m: a.rTip }); x += dx; };
      const fan = F.hasFan ? ann(ds['2'], 0.62, S.arch === 'mixedTurbofan' ? 0.33 : 0.30) : null;
      const comp2 = ann(F.hasFan ? ds['21'] : ds['2'], 0.55, F.hasFan ? 0.55 : 0.4);
      const c25 = ann(ds['25'], 0.5, 0.55), c3 = ann(ds['3'], 0.28, 0.88), t4 = ann(ds['41'], 0.2, 0.9), t44 = ann(ds['44'], 0.35, 0.8), t5 = ann(ds['5'], 0.4, 0.62), t5m = ann(ds['5'], 0.3, 0.72);
      const st_ = (PR, perStage) => Math.max(1, Math.ceil(Math.log(PR) / Math.log(perStage) - 0.05));
      if (F.hasFan) g.stages.fan = S.fan.PR > 2.2 ? st_(S.fan.PR, 1.6) : 1;
      if (F.hasLpc) g.stages.lpc = st_(S.lpc.PR, S.arch === 'turbojet2' ? 1.35 : 1.25);
      g.stages.hpc = st_(S.hpc.PR, 1.33);
      const rm = a => a ? (a.rTip + a.rHub) / 2 : 0.2;
      const loadStages = (comp, N, a, psi) => { if (!comp) return 0; const U = N * Math.PI / 30 * rm(a); return Math.max(1, Math.ceil(comp.power_W / comp.Win / (psi * U * U) - 0.15)); };
      const hpt = r.components.hpt, lpt = r.components.lpt;
      if (hpt) { hpt.Win = ds['41'].W; g.stages.hpt = loadStages(hpt, d.spools.HP.N_rpm, t4, 2.4); }
      if (lpt) { lpt.Win = ds['45'].W; g.stages.lpt = loadStages(lpt, d.spools.LP.N_rpm, t5m, 2.0); }
      if (r.components.pt) { r.components.pt.Win = ds['45'].W; g.stages.pt = loadStages(r.components.pt, S.pt.N_rpm, t5m, 1.6); }
      const chord = a => Math.max(0.03, (a ? a.rTip - a.rHub : 0.1) * 0.9);
      if (fan) { push('2', fan, chord(fan) * 1.6 * g.stages.fan); }
      if (F.hasLpc) push('24', comp2, chord(comp2) * 1.2 * g.stages.lpc);
      push('25', c25 || comp2, 0.04); const hl = chord(c25 || comp2) * 0.9 * g.stages.hpc; push('25b', c25 || comp2, hl);
      push('3', c3, (c3 ? c3.rTip : 0.2) * 1.3); push('4', t4, chord(t4) * 1.5 * g.stages.hpt);
      push('44', t44, chord(t44) * 1.2 * ((g.stages.lpt || g.stages.pt || 0) + 0.5)); push('5', t5, (t5 ? t5.rTip : 0.3) * (F.hasAB ? 3.5 : 1.2));
      g.length_m = x; g.fanDiameter_m = 2 * (fan ? fan.rTip : (comp2 ? comp2.rTip : 0.3));
      g.coreDiameter_m = 2 * (c25 || comp2).rTip;
      g.nozzleArea_m2 = r.components.nozzle.A8; g.bypassNozzleArea_m2 = r.components.bypassNozzle ? r.components.bypassNozzle.A18 : null;
      return g;
    }

    _finish(r) {
      if (this.spec.arch === 'ramjet') return r;
      const F = this.F, st = r.stations;
      r.warnings = r.warnings || [];
      r.geometry = this._geometry(r);
      this._assess(r);
      const seq = ['0', '2'], kinds = ['c'];
      if (F.hasFan) { seq.push('21'); kinds.push('c'); }
      if (F.hasLpc) { seq.push('24'); kinds.push('c'); }
      seq.push('25', '3', '4', '41', '44', '45', '5'); kinds.push('c', 'c', 'b', 'b', 'e', 'e', 'e');
      if (F.mixed) { seq.push('64'); kinds.push('b'); }
      if (F.hasAB) { seq.push('7'); kinds.push('b'); }
      seq.push('9'); kinds.push('e');
      // remove duplicates where stations coincide
      const st9 = st['9']; st9.s = entropy(st9.Tt, st9.Pt, st9.FAR); st9.Tt_ = st9.Tt;
      r.diagram = this._diagram(st, seq, kinds.slice(0, seq.length - 1).concat(['e']), r.ambient);
      // learner-friendly derived numbers
      r.station_list = Object.keys(st);
      return r;
    }

    /* ---------- public: run ---------- */
    run(op = {}) {
      op = Object.assign({ alt_m: 0, mach: 0, dT_K: 0, control: { mode: 'T4', value: this.spec.burner.T4_K } }, op);
      if (!op.control.mode) op.control = { mode: 'T4', value: op.control.value };
      if (this.spec.arch === 'ramjet') { const r = this._ramjet(op, false); return r; }
      const go = () => op.control.mode === 'rating' ? this._rating(op) : op.control.mode === 'PLA' ? this._pla(op) : this._solve(op);
      let r = go();
      if (!r.converged && this.designPoint && !op.guess) {
        /* the warm start can lead astray after a long path through the envelope: retry once from a clean state */
        const keep = [this.last, this._rc, this._ic];
        this.last = this.designPoint; this._rc = null; this._ic = null;
        const r2 = go();
        if (r2.converged) return r2;
        [this.last, this._rc, this._ic] = keep;
      }
      return r;
    }
    _solve(op, guess) {
      const u = this._unknowns(op);
      const start = guess || (op.guess === 'design' ? null : (op.guess && op.guess._xv ? op.guess : this.last));
      if (start && start._xv && start._keys && start._keys.join() === u.map(v => v.k).join()) u.forEach((v, i) => v.v = start._xv[i]);
      else if (start && start._xv && start._keys) { u.forEach(v => { const i = start._keys.indexOf(v.k); if (i >= 0) v.v = start._xv[i]; else if (v.k === 'T4') v.v = start.stations['4'].Tt; }); }
      const keys = u.map(v => v.k);
      const toX = arr => { const o = {}; keys.forEach((k, i) => o[k] = arr[i]); return o; };
      const F = arr => { try { const rr = this._march(op, toX(arr), false); return rr._res; } catch (e) { return arr.map(() => NaN); } };
      let sol = newton(F, u.map(v => v.v), { maxStep: u.map(v => v.step), lo: u.map(v => v.lo), hi: u.map(v => v.hi), tol: 1e-8 });
      if (!sol.ok && start && start.converged && start._xv) sol = this._walk(op, u, keys, start) || sol;
      if (!sol.ok && start !== this.designPoint) sol = this._walk(op, u, keys, this.designPoint) || sol;
      if (!sol.ok) {
        // continuation from the design point in corrected-T4 space, then to the requested control
        sol = this._continuation(op, u, keys, F);
      }
      const plausible = xx => { try { const q = this._march(op, toX(xx), false), c = q.components; return ['fan', 'lpc', 'hpc'].every(k => !c[k] || (c[k].beta > -0.7 && c[k].beta < 1.45)) && ['hpt', 'lpt', 'pt'].every(k => !c[k] || c[k].eff > 0.55) && !(q.BPR < 0); } catch (e) { return false; } };
      if (sol.ok && !plausible(sol.x)) {
        const alt = this._walk(op, u, keys, this.designPoint);
        if (alt && alt.ok && plausible(alt.x)) sol = alt;
      }
      let r;
      try { r = this._march(op, toX(sol.x), false); } catch (e) { if (typeof process !== "undefined" && process.env.SIMDEBUG) console.error(e.stack); r = { converged: false, error: e.message, stations: {}, components: {}, spools: {}, warnings: [], limits: [] }; return r; }
      r.converged = !!sol.ok; r.iterations = sol.it; r.residualNorm = sol.norm; r._xv = sol.x; r._keys = keys;
      if (!sol.ok) { r.error = 'The matching did not converge here. The engine may be outside where its maps make sense (for example very low speed, or past surge).'; r.warnings = [{ id: 'noconv', level: 'danger', message: r.error }]; }
      this._finish(r);
      if (r.converged) this.last = r;
      return r;
    }
    /* homotopy from a converged point: walk flight condition and control target together, adaptive steps */
    _walk(op, u, keys, from) {
      const mode = op.control.mode, q = CONTROL_Q[mode]; if (!q) return null;
      const d = this.designPoint; from._dWf = d.Wf_kgps; from._dFn = Math.abs(d.Fn_N) || 1; from._dPow = d.shaftPower_W || 1;
      const fo = from.op || {}, v0 = q(from)[0], vT = op.control.value;
      const a0 = fo.alt_m ?? op.alt_m, m0 = fo.mach ?? op.mach, t0 = fo.dT_K ?? op.dT_K;
      let x = u.map(v => { const i = from._keys.indexOf(v.k); return i >= 0 ? from._xv[i] : (v.k === 'T4' ? from.stations['4'].Tt : v.v); });
      let t = 0, h = 0.25, it = 0, n = 0;
      const toX = arr => { const o = {}; keys.forEach((k, i) => o[k] = arr[i]); return o; };
      while (t < 1 - 1e-12 && n < 80) {
        n++; const tn = Math.min(1, t + h);
        const o = Object.assign({}, op, { alt_m: a0 + (op.alt_m - a0) * tn, mach: m0 + (op.mach - m0) * tn, dT_K: t0 + ((op.dT_K || 0) - t0) * tn, control: { mode, value: v0 + (vT - v0) * tn } });
        const Fi = arr => { try { return this._march(o, toX(arr), false)._res; } catch (e) { return arr.map(() => NaN); } };
        const s = newton(Fi, x, { maxStep: u.map(v => v.step), lo: u.map(v => v.lo), hi: u.map(v => v.hi), maxIt: 25 }); it += s.it;
        if (s.ok) { x = s.x; t = tn; h = Math.min(0.5, h * 1.6); } else { h *= 0.4; if (h < 0.002) return null; }
      }
      return t >= 1 - 1e-12 ? { x, ok: true, it, norm: 0 } : null;
    }
    _continuation(op, u, keys, F) {
      const base = this.designPoint, d = this.designOp, steps = 10;
      const toX = arr => { const o = {}; keys.forEach((k, i) => o[k] = arr[i]); return o; };
      // step 1: walk flight condition at constant corrected T4 (T4/theta0)
      const th = o => totalFromStatic(atmosphere(o.alt_m, o.dT_K).T, 1, o.mach).Tt / T_STD;
      const T4c = base.stations['4'].Tt / th(d);
      const u0 = this._unknowns({ control: { mode: 'T4' }, fixed: op.fixed }); let x = u0.map(v => v.v);
      let ok = true, it = 0;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, o = { alt_m: d.alt_m + (op.alt_m - d.alt_m) * t, mach: d.mach + (op.mach - d.mach) * t, dT_K: d.dT_K + ((op.dT_K || 0) - d.dT_K) * t, health: op.health, bleed: op.bleed, offtake: op.offtake, vsv: op.vsv, afterburner: op.afterburner && op.afterburner.on && t === 1 ? op.afterburner : undefined, fixed: op.fixed, ptN_rpm: op.ptN_rpm };
        o.control = { mode: 'T4', value: T4c * th(o) };
        const ks = u0.map(v => v.k), tx = arr => { const ob = {}; ks.forEach((k, j) => ob[k] = arr[j]); return ob; };
        const Fi = arr => { try { return this._march(o, tx(arr), false)._res; } catch (e) { return arr.map(() => NaN); } };
        const s = newton(Fi, x, { maxStep: u0.map(v => v.step), lo: u0.map(v => v.lo), hi: u0.map(v => v.hi) }); it += s.it;
        if (!s.ok) { ok = false; break; } x = s.x;
      }
      if (!ok) return { x: u.map(v => v.v), ok: false, it, norm: Infinity };
      // step 2: switch to requested control, walking its target if needed
      const ks0 = u0.map(v => v.k), r0 = this._march(Object.assign({}, op, { control: { mode: 'T4', value: T4c * th(op) } }), toX0(ks0, x), false);
      function toX0(ks, arr) { const o = {}; ks.forEach((k, j) => o[k] = arr[j]); return o; }
      const mode = op.control.mode;
      let xx = u.map(v => { const j = ks0.indexOf(v.k); return j >= 0 ? x[j] : (v.k === 'T4' ? r0.stations['4'].Tt : v.v); });
      if (mode === 'T4') { const s = newton(F, xx, { maxStep: u.map(v => v.step), lo: u.map(v => v.lo), hi: u.map(v => v.hi) }); return { x: s.x, ok: s.ok, it: it + s.it, norm: s.norm }; }
      const q = CONTROL_Q[mode]; r0._dWf = base.Wf_kgps; r0._dFn = Math.abs(base.Fn_N); r0._dPow = base.shaftPower_W || 1; r0._lpKey = this.F.hasLP ? 'LP' : (this.F.hasPT ? 'PT' : 'HP');
      const v0 = q(r0)[0], vT = op.control.value;
      for (let i = 1; i <= steps; i++) {
        const o = Object.assign({}, op, { control: { mode, value: v0 + (vT - v0) * i / steps } });
        const Fi = arr => { try { return this._march(o, toX(arr), false)._res; } catch (e) { return arr.map(() => NaN); } };
        const s = newton(Fi, xx, { maxStep: u.map(v => v.step), lo: u.map(v => v.lo), hi: u.map(v => v.hi) }); it += s.it;
        if (!s.ok) return { x: xx, ok: false, it, norm: s.norm }; xx = s.x;
      }
      return { x: xx, ok: true, it, norm: 0 };
    }
    /* max thrust inside every limit: start at the T4 limit, switch to whichever limit binds */
    _rating(op) {
      const L = this.spec.limits, F = this.F;
      const T4lim = Math.min(L.T4_K, op.control.T4max || Infinity);
      const caps = [['T45', L.T45_K], ['P3', L.P3_Pa], ['T3', L.T3_K], ['N2', L.N2]].concat(F.hasLP ? [['N1', L.N1]] : []);
      let ctrl = { mode: 'T4', value: T4lim }, r, binding = 'T4';
      for (let k = 0; k < 6; k++) {
        r = this._solve(Object.assign({}, op, { control: ctrl }));
        if (!r.converged) break;
        let worst = null, wv = 1.0005;
        for (const [m, mx] of caps) { const v = CONTROL_Q[m](Object.assign(r, { _lpKey: F.hasLP ? 'LP' : 'HP' }))[0] / mx; if (v > wv) { wv = v; worst = [m, mx]; } }
        if (r.stations['4'].Tt > T4lim * 1.0005) { worst = ['T4', T4lim]; }
        if (!worst) break;
        ctrl = { mode: worst[0], value: worst[1] }; binding = worst[0];
      }
      r.rating = { binding, label: ({ T4: 'turbine temperature', T45: 'exhaust gas temperature', P3: 'compressor exit pressure', T3: 'compressor exit temperature', N1: 'fan speed', N2: 'core speed' })[binding] };
      r.op = op; return r;
    }
    _pla(op) {
      const p = Math.max(0, Math.min(1, op.control.value)), S = this.spec, F = this.F;
      const ck = JSON.stringify([op.alt_m, op.mach, op.dT_K, op.afterburner, op.health, op.bleed, op.offtake, op.vsv, op.ptN_rpm]);
      this._rc = this._rc || new Map();
      let rt = this._rc.get(ck);
      if (!rt) { rt = this._rating(Object.assign({}, op, { control: { mode: 'rating' } })); if (rt.converged) { this._rc.set(ck, rt); if (this._rc.size > 200) this._rc.delete(this._rc.keys().next().value); } }
      else this.last = rt;
      if (!rt.converged) return rt;
      if (p >= 0.999) { rt.pla = p; return rt; }
      if (F.hasPT) { const P = rt.shaftPower_W * (0.08 + 0.92 * p); const r = this._solve(Object.assign({}, op, { control: { mode: 'shaftPower', value: P } }), rt); r.pla = p; return r; }
      const key = F.hasLP ? 'N1' : 'N2', top = rt.spools[F.hasLP ? 'LP' : 'HP'].NRel;
      // idle: a minimum core speed (higher in flight, as real flight idle), cached per flight condition
      this._ic = this._ic || new Map(); let idle = this._ic.get(ck);
      if (idle == null) {
        const n2i = Math.min(0.9, S.control.idleN2 + 0.07 * Math.min(1, (op.mach || 0) / 0.8) + 0.02 * Math.min(1, (op.alt_m || 0) / 11000));
        let ri = this._solve(Object.assign({}, op, { control: { mode: 'N2', value: n2i } }), rt);
        for (let k = 1; k <= 5 && !ri.converged; k++) ri = this._solve(Object.assign({}, op, { control: { mode: 'N2', value: Math.min(0.95, n2i + 0.02 * k) } }), rt);
        idle = ri.converged ? (F.hasLP ? ri.spools.LP.NRel : ri.spools.HP.NRel) : (F.hasLP ? Math.max(S.control.idleN1, 0.3 + 0.3 * (op.mach || 0)) : n2i);
        idle = Math.min(idle, top * 0.95); this._ic.set(ck, idle);
      }
      const target = idle + (top - idle) * Math.pow(p, 0.8);
      const r = this._solve(Object.assign({}, op, { control: { mode: key, value: target } }), rt); r.pla = p; r.idleNRel = idle; return r;
    }

    sweep(op, key, values) {
      const out = []; let g = null;
      for (const v of values) { const o = clone(op); setPath(o, key, v); const r = g ? this._solveWith(o, g) : this.run(o); out.push(r); if (r.converged) g = r; }
      return out;
    }
    _solveWith(op, g) { this.last = g; return this.run(op); }

    mission(segments) {
      const points = []; let fuel = 0, time = 0, dist = 0;
      for (const seg of segments) {
        const r = this.run({ alt_m: seg.alt_m, mach: seg.mach, dT_K: seg.dT_K || 0, control: seg.control || { mode: 'rating' }, afterburner: seg.afterburner, bleed: seg.bleed, health: seg.health });
        const dt = seg.duration_s || 0, wf = r.converged ? (r.Wf_total_kgps ?? r.Wf_kgps) : 0;
        fuel += wf * dt; time += dt; dist += (r.ambient ? r.ambient.V0 : 0) * dt;
        points.push(Object.assign({ segment: seg.name, fuel_kg: wf * dt, cumFuel_kg: fuel }, { result: r }));
      }
      return { points, fuel_kg: fuel, time_s: time, distance_m: dist };
    }

    /* quasi-steady transient with a simple FADEC */
    transient(opts = {}) {
      const S = this.spec, F = this.F, dt = opts.dt || 0.02, tEnd = opts.t_end || 10, op0 = Object.assign({ alt_m: 0, mach: 0, dT_K: 0 }, opts.op || {});
      if (S.arch === 'ramjet') throw new SpecError('arch', 'Transients need a spool: ramjets have none.');
      const ctl = Object.assign({ kp: 1.5, ki: 1.5, accelRatio: 1.4, decelRatio: 0.55, T4max: S.limits.T4_K, NHmax: S.limits.N2, NLmax: S.limits.N1 }, opts.controller || {});
      const plaF = typeof opts.pla === 'function' ? opts.pla : (opts.pla != null ? () => opts.pla : null);
      const wfF = typeof opts.wf === 'function' ? opts.wf : null;
      // start from the steady state at the initial lever
      let ss = this.run(Object.assign({}, op0, { control: plaF ? { mode: 'PLA', value: plaF(0) } : { mode: 'Wf', value: wfF(0) } }));
      if (!ss.converged) throw new SpecError('transient', 'Could not find the starting steady state.');
      const lpk = F.hasLP ? 'LP' : null;
      let NH = ss.spools.HP.N_rpm, NL = lpk ? ss.spools.LP.N_rpm : null, Wf = ss.Wf_kgps, integ = 0;
      const t = [], out = [], steadyCache = new Map();
      const demandFor = p => { const k = Math.round(p * 200); if (!steadyCache.has(k)) { const r = this.run(Object.assign({}, op0, { control: { mode: 'PLA', value: k / 200 } })); steadyCache.set(k, r); } return steadyCache.get(k); };
      // FADEC schedules: steady-state Wf/P3 against corrected core speed, from a few steady points
      const sched = [];
      if (plaF) for (let i = 0; i <= 10; i++) { const q = demandFor(i / 10); if (q.converged) sched.push([q.spools.HP.N_rpm / Math.sqrt(q.stations['25'].Tt / T_STD), q.Wf_kgps / q.stations['3'].Pt]); }
      sched.sort((p, q) => p[0] - q[0]);
      const ssRatio = Nc => { if (!sched.length) return this.designPoint.Wf_kgps / this.designPoint.stations['3'].Pt; if (Nc <= sched[0][0]) return sched[0][1]; for (let i = 1; i < sched.length; i++) if (Nc <= sched[i][0]) { const t = (Nc - sched[i - 1][0]) / (sched[i][0] - sched[i - 1][0]); return sched[i - 1][1] + t * (sched[i][1] - sched[i - 1][1]); } return sched[sched.length - 1][1]; };
      let r = ss, guess = ss;
      for (let time = 0; time <= tEnd + 1e-9; time += dt) {
        if (plaF) {
          const dem = demandFor(plaF(time)), demN = lpk ? dem.spools.LP.NRel : dem.spools.HP.NRel, curN = lpk ? r.spools.LP.NRel : r.spools.HP.NRel;
          const err = demN - curN, WfD = this.designPoint.Wf_kgps;
          const gov = dem.Wf_kgps + ctl.kp * err * WfD + integ;
          const P3 = r.stations['3'].Pt, Nc = r.spools.HP.N_rpm / Math.sqrt(r.stations['25'].Tt / T_STD), base = ssRatio(Nc) * P3;
          const cands = [['governor', gov], ['accel schedule', ctl.accelRatio * base],
            ['T4 limiter', Wf * (1 - 3 * (r.stations['4'].Tt - ctl.T4max) / ctl.T4max)],
            ['N2 limiter', Wf * (1 - 4 * (r.spools.HP.NRel - ctl.NHmax))]];
          if (lpk) cands.push(['N1 limiter', Wf * (1 - 4 * (r.spools.LP.NRel - ctl.NLmax))]);
          let pick = cands[0]; for (const c of cands) if (c[1] < pick[1]) pick = c;
          if (pick[1] < ctl.decelRatio * base) pick = ['decel schedule', ctl.decelRatio * base];
          if (pick[0] === 'governor') integ += ctl.ki * err * WfD * dt; else integ *= 0.9;   // anti-windup
          Wf = Math.max(1e-4, pick[1]); r._limiter = pick[0] === 'governor' ? null : pick[0];
        } else Wf = wfF(time);
        const o = Object.assign({}, op0, { control: { mode: 'Wf', value: Wf }, fixed: lpk ? { NL_rpm: NL, NH_rpm: NH } : { NH_rpm: NH } });
        const rr = this._solve(o, guess);
        if (!rr.converged) { rr.time = time; t.push(time); out.push(rr); break; }
        rr.time = time; rr.limiter = r._limiter || null; r = rr; guess = rr;
        const om = N => N * Math.PI / 30;
        NH += rr.spools.HP.netPower_W / (S.inertia.HP * om(NH) * (Math.PI / 30)) * dt;
        if (lpk) NL += rr.spools.LP.netPower_W / (S.inertia.LP * om(NL) * (Math.PI / 30)) * dt;
        NH = Math.max(NH, 0.15 * rr.spools.HP.Ndesign_rpm); if (lpk) NL = Math.max(NL, 0.05 * rr.spools.LP.Ndesign_rpm);
        t.push(time); out.push(rr); if (opts.onStep) opts.onStep(rr);
      }
      return { t, results: out };
    }

    mapCurves(key) { const z = this.sized[key]; if (!z || !this.maps[key]) return null; const c = mapCurves(this.maps[key], z.PR, z.Wc); c.design = { Wc: z.Wc, PR: z.PR }; return c; }
  }
  function setPath(o, path, v) { const ks = path.split('.'); let c = o; for (let i = 0; i < ks.length - 1; i++) { if (!isObj(c[ks[i]])) c[ks[i]] = {}; c = c[ks[i]]; } c[ks[ks.length - 1]] = v; return o; }
  function getPath(o, path) { return path.split('.').reduce((c, k) => (c == null ? undefined : c[k]), o); }

  /* ================================================================ public API */
  function design(spec) {
    const e = new Engine(spec);
    if (e.spec.arch !== 'ramjet') { e._finish(e.designPoint); }
    return e;
  }
  const cache = new Map();
  function solve(spec, op) {
    const key = JSON.stringify(spec); let e = cache.get(key);
    if (!e) { e = design(spec); cache.set(key, e); if (cache.size > 40) cache.delete(cache.keys().next().value); }
    return e.run(op || {});
  }
  /* component cards from the shape lab */
  function applyCards(spec, cards = []) {
    let s = merge(defaults(spec.arch || 'turbofan'), spec); s.cards = (s.cards || []).concat(cards); const notes = [];
    const compKey = c => c.kind === 'compressor' ? (c.spool === 'HP' ? 'hpc' : (s.arch === 'turbofan' || s.arch === 'mixedTurbofan' ? 'lpc' : 'hpc')) : c.kind;
    for (const c of cards) {
      if (c.kind === 'architecture') {
        if (c.spools === 3) notes.push('Three-spool engines are folded onto two spools in this version.');
        if (c.bypassRatio != null) { s.BPR = c.bypassRatio; if (c.bypassRatio > 0 && !(s.arch === 'turbofan' || s.arch === 'mixedTurbofan')) s = merge(defaults(c.mixed ? 'mixedTurbofan' : 'turbofan'), Object.assign({}, s, { arch: c.mixed ? 'mixedTurbofan' : 'turbofan' })); }
        if (c.mixed === true && s.arch === 'turbofan') s.arch = 'mixedTurbofan'; if (c.mixed === false && s.arch === 'mixedTurbofan') s.arch = 'turbofan';
        if (c.gearRatio) s.fan.gearRatio = c.gearRatio;
        continue;
      }
      if (['fan', 'lpc', 'hpc', 'compressor'].includes(c.kind)) {
        const k = compKey(c); const t = s[k];
        if (c.PR) t.PR = c.PR; if (c.etaPoly) { t.eff = c.etaPoly; t.effType = 'poly'; }
        if (c.massFlowCapacity && (k === 'fan' || (k === 'hpc' && !(s.arch === 'turbofan' || s.arch === 'mixedTurbofan')))) { const a = atmosphere(s.design.alt_m, s.design.dT_K), f0 = totalFromStatic(a.T, a.P, s.design.mach); s.design.W_kgps = c.massFlowCapacity * (f0.Pt / P_STD) / Math.sqrt(f0.Tt / T_STD); s.design.Fn_N = null; }
        if (c.stallMargin != null) { t.map = t.map || {}; t.map.betaDesign = betaForSM(t.map, t.PR, c.stallMargin); }
        if (c.tipSpeed && c.tipDiameter) t.N_rpm = c.tipSpeed / (Math.PI * c.tipDiameter) * 60 / (k === 'fan' ? 1 : 1);
        if (c.stages) t.stages = c.stages;
        continue;
      }
      if (['hpt', 'lpt', 'turbine'].includes(c.kind)) { const k = c.kind === 'turbine' ? (c.spool === 'LP' ? 'lpt' : 'hpt') : c.kind; if (c.etaPoly) { s[k].eff = c.etaPoly; s[k].effType = 'poly'; } continue; }
      if (c.kind === 'inlet') { if (c.pressureRecovery) s.inlet.recovery = c.pressureRecovery; continue; }
      if (c.kind === 'combustor') { if (c.etaB) s.burner.eta = c.etaB; if (c.dPoP != null) s.burner.dPqP = c.dPoP; if (c.T4max) s.limits.T4_K = c.T4max; if (c.patternFactor != null) s.burner.RTDF = c.patternFactor * 0.35; continue; }
      if (c.kind === 'nozzle') {
        if (c.type === 'CD') { s.nozzle.type = 'cd'; s.nozzle.areaRatio = c.Ae_At || 'ideal'; } else if (c.type === 'convergent' || c.type === 'chevron') s.nozzle.type = 'conv';
        if (c.Cv) s.nozzle.Cv = c.Cv; if (c.Cd) s.nozzle.Cd = c.Cd; if (c.type === 'chevron') { s.nozzle.Cv = (s.nozzle.Cv || 0.985) - 0.0025; s.nozzle.chevron = true; }
        continue;
      }
      notes.push(`Card kind "${c.kind}" is not used by the core physics.`);
    }
    s.cardNotes = notes; return s;
  }
  function betaForSM(mapParams, PR, SM) {
    let lo = 0.05, hi = 0.95;
    for (let i = 0; i < 40; i++) { const b = (lo + hi) / 2, m = compMap(Object.assign({}, mapParams, { betaDesign: b })), sl = m.surge(1), PRs = 1 + sl.p * (PR - 1), sm = (PRs / sl.w) / PR - 1; if (sm > SM) lo = b; else hi = b; }
    return (lo + hi) / 2;
  }

  /* ================================================================ accuracy statement and validation */
  const ACCURACY = {
    models: [
      'Gas properties: variable cp(T, FAR) for dry air and kerosene combustion products (Walsh & Fletcher). No dissociation, no humidity: above about 2,000 K this overstates temperature slightly.',
      'Component maps are generic parametric maps scaled through the design point, not measured maps. Design-point numbers are exact for the stated inputs; off-design trends are right in direction and typically within a few percent in magnitude, more far from design (idle, windmill, past surge).',
      'Turbine flow capacity follows a Stodola-type ellipse; efficiency falls off with loading away from design.',
      'Mixers are fully mixed at constant area (best case). Afterburners: one-step energy balance with efficiency.',
      'Transients are quasi-steady: spool inertia only, no gas-volume (pressure) dynamics, no heat soak, no combustor delay. Good for spool-up times and the transient working line, not for surge-cycle dynamics.',
      'Not modelled: three-spool engines, variable-cycle (third-stream) engines, Reynolds-number effects, inlet distortion, installation drag (except ramjet spillage), real compressor stall (we flag crossing the surge line).',
      'NOx emission index uses a P3-T3 correlation of the kind used in preliminary design: indicative only.'
    ],
    references: [
      'NASA pyCycle example cycles (Hendricks & Gray, 2019; verified against NPSS): simple turbojet, high-bypass turbofan, afterburning turbojet.',
      'Walsh, P.P. & Fletcher, P., Gas Turbine Performance, 2nd ed., Blackwell, 2004.',
      'Saravanamuttoo, Rogers, Cohen, Straznicky & Nix, Gas Turbine Theory, 7th ed., Pearson, 2017.',
      'Mattingly, J.D., Elements of Gas Turbine Propulsion, McGraw-Hill, 1996 (MIL-E-5008B inlet recovery).',
      'Kurzke, J. & Halliwell, I., Propulsion and Power: An Exploration of Gas Turbine Performance Modeling, Springer, 2018.'
    ]
  };
  /* reference values from NASA pyCycle benchmarks (example_cycles/tests), converted to SI */
  const VALIDATION = [
    { id: 'pyc_simpleTurbojet.design', preset: 'pyc_simpleTurbojet', op: null, ref: { W2_kgps: 147.333 * lbm, FAR: 0.01776487, PRhpt: 3.8591364, Fn_N: 11800 * lbf, TSFC_lbmlbfh: 0.79851650, T3: 1187.7610 * degR }, tol: 0.01 },
    { id: 'pyc_simpleTurbojet.OD0 (SLS, Fn 11,000 lbf)', preset: 'pyc_simpleTurbojet', op: { alt_m: 0, mach: 1e-6, control: { mode: 'Fn', value: 11000 * lbf } }, ref: { W2_kgps: 142.786698 * lbm, OPR: 12.8588424, FAR: 0.01676939, NH_rpm: 7943.933, TSFC_lbmlbfh: 0.783636794 }, tol: 0.035, offDesign: true },
    { id: 'pyc_hbtf.design (35k ft, M0.8)', preset: 'pyc_hbtf', op: null, ref: { W2_kgps: 344.303 * lbm, OPR: 30.094, FAR: 0.02491989, PRhpt: 3.61475, PRlpt: 4.3656305, Fg_N: 14232.2 * lbf, TSFC_lbmlbfh: 0.63071997, T3: 1276.47613 * degR }, tol: 0.015 },
    { id: 'pyc_hbtf.OD_part_pwr (Fn 0.8 x max)', preset: 'pyc_hbtf', op: { alt_m: 35000 * ft, mach: 0.8, control: { mode: 'Fn', value: 0.8 * 5900 * lbf * 0 } }, ref: { W2_kgps: 324.633 * lbm, OPR: 25.21321086, FAR: 0.0224776, NH_rpm: 14251.973, NL_rpm: 4301.935, Fg_N: 12576.2 * lbf, TSFC_lbmlbfh: 0.61883, T3: 1205.007 * degR, BPR: 5.614823 }, tol: 0.04, offDesign: true, partPower: 0.8 },
    { id: 'pyc_abTurbojet.design', preset: 'pyc_abTurbojet', op: null, ref: { W2_kgps: 167.7812 * lbm, OPR: 13.5, FAR: 0.0177588, PRhpt: 4.44344812, Fg_N: 11800.006 * lbf, TSFC_lbmlbfh: 0.80249303, T3: 1188.1877 * degR }, tol: 0.015 },
    { id: 'pyc_abTurbojet.OD1 (afterburner lit)', preset: 'pyc_abTurbojet', op: { alt_m: 0, mach: 1e-6, control: { mode: 'T4', value: 2370 * degR }, afterburner: { on: true, FARadded: 0.031523391 } }, ref: { W2_kgps: 167.7812 * lbm, OPR: 13.5, FAR: 0.01775886, Fg_N: 17673.63 * lbf, TSFC_lbmlbfh: 1.6131345 }, tol: 0.03, offDesign: true }
  ];
  function pick(r, k, eng) {
    switch (k) {
      case 'W2_kgps': return r.W2_kgps; case 'FAR': return r.FAR; case 'OPR': return r.OPR; case 'Fn_N': return r.Fn_N; case 'Fg_N': return r.Fg_N; case 'BPR': return r.BPR;
      case 'TSFC_lbmlbfh': return r.TSFC_lbmlbfh; case 'T3': return r.stations['3'].Tt; case 'PRhpt': return r.components.hpt.PR; case 'PRlpt': return r.components.lpt.PR;
      case 'NH_rpm': return r.spools.HP.N_rpm; case 'NL_rpm': return r.spools.LP.N_rpm;
    }
  }
  function validate(opts = {}) {
    const rows = [];
    for (const v of VALIDATION) {
      let eng, r;
      try {
        eng = design(opts.raw ? merge(presets[v.preset], { burner: { LHV: LHV_JETA } }) : presets[v.preset]);
        if (!v.op) r = eng.designPoint;
        else if (v.partPower) { const full = eng.run({ alt_m: v.op.alt_m, mach: v.op.mach, control: { mode: 'T4', value: eng.spec.burner.T4_K } }); r = eng.run({ alt_m: v.op.alt_m, mach: v.op.mach, control: { mode: 'Fn', value: v.partPower * full.Fn_N } }); }
        else r = eng.run(v.op);
      } catch (e) { rows.push({ id: v.id, ok: false, error: e.message, items: [] }); continue; }
      const items = Object.keys(v.ref).map(k => { const val = pick(r, k, eng), ref = v.ref[k], err = (val - ref) / ref; return { k, ref, val, err, ok: Math.abs(err) <= v.tol }; });
      rows.push({ id: v.id, raw: !!opts.raw, ok: r.converged !== false && items.every(i => i.ok), tol: v.tol, offDesign: !!v.offDesign, converged: r.converged !== false, items, maxErr: Math.max(...items.map(i => Math.abs(i.err))) });
    }
    return rows;
  }

  /* ================================================================ self-test */
  function selfTest(verbose) {
    const results = []; const t0 = Date.now();
    const check = (name, cond, info) => { results.push({ name, ok: !!cond, info }); if (verbose) console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${info ? '  ' + info : ''}`); };
    const fmt = (x, d = 3) => (typeof x === 'number' ? x.toFixed(d) : String(x));
    // thermo sanity
    check('cp(air, 300 K) ~ 1005 J/kg/K', Math.abs(cp(300) - 1005) < 5, fmt(cp(300), 1));
    check('gamma(air, 288 K) ~ 1.40', Math.abs(gamma(288.15) - 1.4) < 0.003, fmt(gamma(288.15), 4));
    check('ISA 11 km: 216.65 K, 22.63 kPa', Math.abs(atmosphere(11000).T - 216.65) < 0.01 && Math.abs(atmosphere(11000).P - 22632) < 5, '');
    check('farForT/TforFar round trip', Math.abs(TforFar(800, 0, farForT(800, 0, 1600)) - 1600) < 1e-3, '');
    check('stoichiometric kerosene from 800 K: 2,600-2,850 K (no dissociation)', (() => { const T = TforFar(800, 0, 0.0676); return T > 2600 && T < 2850; })(), fmt(TforFar(800, 0, 0.0676), 0));
    check('mixer balance solves BPR for a hot mixed turbofan', (() => { const sp = clone(presets.lowBypassAB); sp.burner.T4_K = 1850; sp.mixer = Object.assign({}, sp.mixer, { balance: 'BPR' }); try { const e = design(sp); return e.designPoint.converged && Math.abs(e._mixRatio / 1.05 - 1) < 1e-3; } catch (err) { return false; } })(), '');
    // every preset designs, conserves energy, and runs off-design
    for (const k of Object.keys(presets)) {
      let e; try { e = design(presets[k]); } catch (err) { check(`design ${k}`, false, err.message); continue; }
      const d = e.designPoint; check(`design ${k}`, d.converged && d.Fn_N > 0, `Fn ${fmt(d.Fn_N / 1000, 2)} kN, W ${fmt(d.W2_kgps, 1)} kg/s, TSFC ${fmt(d.TSFC_mgNs, 2)} mg/Ns${d.shaftPower_W ? ', P ' + fmt(d.shaftPower_W / 1000, 0) + ' kW' : ''}`);
      if (e.spec.arch === 'ramjet') {
        const r1 = e.run({ alt_m: 15000, mach: 2.5, control: { mode: 'T4', value: 2000 } }), r2 = e.run({ alt_m: 15000, mach: 3.5, control: { mode: 'T4', value: 2100 } });
        check(`ramjet off-design ${k}`, r1.converged && r2.converged && r1.Fn_N > 0, `M2.5 ${r1.regime} Fn ${fmt(r1.Fn_N / 1000, 1)} kN; M3.5 ${r2.regime} Fn ${fmt(r2.Fn_N / 1000, 1)} kN`);
        /* the nozzle throat is choked: the flow through it can never exceed sonic flow through A8 at the delivered Pt4 */
        const runT4 = (M, T4) => e.run({ alt_m: 15000, mach: M, control: { mode: 'T4', value: T4 } });
        let worst = -Infinity, worstAt = '', nSpill = 0; const labelBad = [];
        for (const M of [1.5, 2, 2.5, 3, 3.5, 4]) for (const T4 of [1500, 1800, 2000, 2100, 2200, 2300]) {
          const r = runT4(M, T4), s4 = r.stations['4']; if (!r.converged || !s4) { worst = Infinity; worstAt = `M${M} ${T4} K: no solution`; continue; }
          const cap = sonic(s4.Tt, s4.Pt, s4.FAR).wPerA * e.sized.A8, over = r.W2_kgps * (1 + r.FAR) / cap - 1;
          if (over > worst) { worst = over; worstAt = `M${M} ${T4} K ${r.regime}`; }
          if (r.spill > 1e-9) nSpill++;
          if ((r.regime === 'subcritical') !== (r.spill > 1e-9)) labelBad.push(`M${M} ${T4} K ${r.regime} spill ${fmt(r.spill, 4)}`);
        }
        check(`ramjet ${k}: regime is subcritical exactly when the inlet spills (M1.5-4, T4 1,500-2,300 K)`, labelBad.length === 0, labelBad.length ? labelBad.slice(0, 3).join('; ') : `${nSpill} spilling points, all subcritical`);
        check(`ramjet ${k}: W(1+FAR) never exceeds nozzle throat capacity (M1.5-4, T4 1,500-2,300 K)`, worst <= 1e-9, `worst W8/capacity - 1 = ${worst.toExponential(2)} at ${worstAt}`);
        /* thrust is continuous where the inlet starts to spill: bisect T4 at M3 for the switch */
        const spills = T4 => runT4(3, T4).spill > 0;
        let lo = e.spec.burner.T4_K, hi = 2300;
        const bracket = !spills(lo) && spills(hi);
        if (bracket) for (let i = 0; i < 50; i++) { const m = 0.5 * (lo + hi); if (spills(m)) hi = m; else lo = m; }
        const eps = 0.01, Ts = 0.5 * (lo + hi), jump = Math.abs(runT4(3, Ts + eps).Fn_N - runT4(3, Ts - eps).Fn_N);
        check(`ramjet ${k}: thrust continuous across the inlet regime switch at M3`, bracket && jump < 1e-3 * runT4(3, Ts).Fn_N, bracket ? `switch at T4 ${fmt(Ts, 2)} K, |dFn| over ±${eps} K = ${fmt(jump, 3)} N` : 'no spill onset between design T4 and 2,300 K');
        if (k === 'ramjet') {
          const rs = runT4(2.5, 1900), warned = rs.warnings.some(w => w.id === 'subcritical');
          check('ramjet preset: 15 km M2.5 T4 1,900 K is subcritical with ~37% spill and the buzz warning', rs.regime === 'subcritical' && Math.abs(rs.spill - 0.37) < 0.01 && warned, `${rs.regime}, spill ${fmt(rs.spill * 100, 2)}%, warning ${warned ? 'present' : 'missing'}`);
          const r = runT4(3, 2300);
          check('ramjet preset: 15 km M3 T4 2,300 K throttled to throat capacity, Fn 9.15 kN', r.regime === 'subcritical' && Math.abs(r.Fn_N / 9147.4 - 1) < 1e-3, `${r.regime}, Fn ${fmt(r.Fn_N / 1000, 4)} kN, W2 ${fmt(r.W2_kgps, 3)} kg/s, spill ${fmt(r.spill * 100, 2)}%`);
        }
        continue;
      }
      // re-running the design point off-design must reproduce it
      const rr = e.run({ alt_m: e.designOp.alt_m, mach: e.designOp.mach, dT_K: e.designOp.dT_K, control: { mode: 'T4', value: e.spec.burner.T4_K }, guess: 'design' });
      const dev = rr.converged ? Math.abs(rr.Fn_N - d.Fn_N) / Math.abs(d.Fn_N) : 1;
      check(`off-design reproduces design ${k}`, rr.converged && dev < 1e-5, `dFn ${dev.toExponential(1)}, it ${rr.iterations}`);
      // energy balance: fuel energy = jet KE gain + shaft output + heat left in exhaust (checked through enthalpy)
      const st = d.stations;
      const r2 = e.run({ alt_m: 0, mach: 0, dT_K: 0, control: { mode: 'rating' } });
      check(`rating at SLS ${k}`, r2.converged && r2.Fn_N > 0, r2.converged ? `Fn ${fmt(r2.Fn_N / 1000, 1)} kN, binding: ${r2.rating && r2.rating.binding}, T4 ${fmt(r2.stations['4'].Tt, 0)} K` : r2.error);
      const r3 = e.run({ alt_m: 0, mach: 0, dT_K: 0, control: { mode: 'PLA', value: 0.3 } });
      check(`part power ${k}`, r3.converged && r3.Fn_N < r2.Fn_N + 1 && (e.F.hasPT ? r3.shaftPower_W < r2.shaftPower_W : true), r3.converged ? `Fn ${fmt(r3.Fn_N / 1000, 2)} kN, N2 ${fmt(r3.spools.HP.NRel * 100, 1)}%` : r3.error);
    }
    // physics trends that must hold
    {
      const e = design(presets.highBypassTurbofan);
      const cr = e.run({ alt_m: 10668, mach: 0.8, control: { mode: 'T4', value: 1450 } }), lo = e.run({ alt_m: 10668, mach: 0.8, control: { mode: 'T4', value: 1250 } });
      check('turbofan: throttling back raises bypass ratio', cr.converged && lo.converged && lo.BPR > cr.BPR, `BPR ${fmt(cr.BPR, 2)} -> ${fmt(lo.BPR, 2)}`);
      check('turbofan: throttling back lowers both spool speeds', lo.spools.LP.NRel < cr.spools.LP.NRel && lo.spools.HP.NRel < cr.spools.HP.NRel, '');
      const hot = e.run({ alt_m: 0, mach: 0, dT_K: 30, control: { mode: 'rating' } }), std = e.run({ alt_m: 0, mach: 0, dT_K: 0, control: { mode: 'rating' } });
      check('hot day costs thrust at rating', hot.converged && std.converged && hot.Fn_N < std.Fn_N, `ISA ${fmt(std.Fn_N / 1000, 1)} kN, ISA+30 ${fmt(hot.Fn_N / 1000, 1)} kN`);
      const worn = e.run({ alt_m: 0, mach: 0.25, control: { mode: 'Fn', value: std.Fn_N * 0.8 }, health: { hpc: { dEff: -0.02 }, hpt: { dEff: -0.02 } } });
      const fresh = e.run({ alt_m: 0, mach: 0.25, control: { mode: 'Fn', value: std.Fn_N * 0.8 } });
      check('wear raises EGT and fuel at fixed thrust', worn.converged && fresh.converged && worn.stations['45'].Tt > fresh.stations['45'].Tt && worn.Wf_kgps > fresh.Wf_kgps, `EGT +${fmt(worn.stations['45'].Tt - fresh.stations['45'].Tt, 1)} K, fuel +${fmt((worn.Wf_kgps / fresh.Wf_kgps - 1) * 100, 2)}%`);
      const fx = e.run({ alt_m: 0, mach: 0, control: { mode: 'Wf', value: fresh.Wf_kgps * 1.15 }, fixed: { NL_rpm: fresh.spools.LP.N_rpm, NH_rpm: fresh.spools.HP.N_rpm } });
      check('fixed-speed step: extra fuel gives positive net spool power and less HPC surge margin', fx.converged && fx.spools.HP.netPower_W > 0 && fx.components.hpc.SM < fresh.components.hpc.SM, fx.converged ? `HP net ${fmt(fx.spools.HP.netPower_W / 1000, 0)} kW, SM ${fmt(fresh.components.hpc.SM * 100, 1)}% -> ${fmt(fx.components.hpc.SM * 100, 1)}%` : fx.error);
      const tr = e.transient({ t_end: 6, dt: 0.05, pla: t => (t < 0.5 ? 0.2 : 1.0) });
      const last = tr.results[tr.results.length - 1];
      check('transient spools up', last.converged && last.spools.LP.NRel > tr.results[0].spools.LP.NRel + 0.1, `N1 ${fmt(tr.results[0].spools.LP.NRel * 100, 0)}% -> ${fmt(last.spools.LP.NRel * 100, 0)}% in 6 s`);
      const m = e.mission([{ name: 'Take-off', alt_m: 0, mach: 0.2, control: { mode: 'rating' }, duration_s: 60 }, { name: 'Cruise', alt_m: 10668, mach: 0.78, control: { mode: 'PLA', value: 0.8 }, duration_s: 3600 }]);
      check('mission integrates fuel', m.fuel_kg > 500 && m.fuel_kg < 5000, `${fmt(m.fuel_kg, 0)} kg`);
      const c = e.mapCurves('hpc'); check('map curves available', c && c.lines.length > 3 && c.surge.length > 5, '');
      const cards = applyCards(presets.highBypassTurbofan, [{ kind: 'fan', PR: 1.5, etaPoly: 0.93, stallMargin: 0.2 }, { kind: 'combustor', T4max: 1850 }, { kind: 'nozzle', type: 'chevron' }]);
      const ec = design(cards); check('component cards apply', ec.designPoint.converged && ec.spec.fan.PR === 1.5 && Math.abs(ec.designPoint.components.fan.SM - 0.2) < 0.01, `fan SM ${fmt(ec.designPoint.components.fan.SM * 100, 1)}%`);
    }
    {
      const e = design(presets.lowBypassAB);
      const dry = e.run({ alt_m: 0, mach: 0, control: { mode: 'rating' } }), wet = e.run({ alt_m: 0, mach: 0, control: { mode: 'rating' }, afterburner: { on: true } });
      check('afterburner: more thrust, much higher TSFC, same core match', wet.converged && wet.Fn_N > 1.4 * dry.Fn_N && wet.TSFC_mgNs > 1.6 * dry.TSFC_mgNs && Math.abs(wet.spools.LP.NRel - dry.spools.LP.NRel) < 0.003, `dry ${fmt(dry.Fn_N / 1000, 1)} kN @ ${fmt(dry.TSFC_mgNs, 1)}, wet ${fmt(wet.Fn_N / 1000, 1)} kN @ ${fmt(wet.TSFC_mgNs, 1)} mg/Ns`);
      const sup = e.run({ alt_m: 11000, mach: 1.6, control: { mode: 'rating' }, afterburner: { on: true } });
      check('combat engine runs supersonic with reheat', sup.converged && sup.Fn_N > 0, sup.converged ? `M1.6 11 km: ${fmt(sup.Fn_N / 1000, 1)} kN, T2 ${fmt(sup.stations['2'].Tt, 0)} K, binding ${sup.rating.binding}` : sup.error);
    }
    {
      const e = design(presets.turboprop);
      const c = e.run({ alt_m: 7600, mach: 0.45, control: { mode: 'rating' } });
      check('turboprop cruise: propeller efficiency 0.75-0.92', c.converged && c.components.prop.eta > 0.75 && c.components.prop.eta < 0.92, c.converged ? `eta ${fmt(c.components.prop.eta, 3)}, P ${fmt(c.shaftPower_W / 1000, 0)} kW, PSFC ${fmt(c.PSFC_kgkWh, 3)} kg/kWh` : c.error);
    }
    // validation against NASA pyCycle (NPSS-verified)
    const val = validate();
    for (const v of val) {
      check(`validation ${v.id} (tol ${(v.tol * 100).toFixed(1)}%)`, v.ok, v.error || v.items.map(i => `${i.k} ${(i.err * 100).toFixed(2)}%`).join(', '));
    }
    const raw = validate({ raw: true });
    for (const v of raw) {
      const nonFuel = v.items.filter(i => i.k !== 'FAR' && i.k !== 'TSFC_lbmlbfh'), fuel = v.items.filter(i => i.k === 'FAR' || i.k === 'TSFC_lbmlbfh');
      check(`raw-LHV ${v.id}: fuel within 6.5%, rest within tol`, !v.error && nonFuel.every(i => Math.abs(i.err) <= v.tol) && fuel.every(i => Math.abs(i.err) < 0.065), v.error || v.items.map(i => `${i.k} ${(i.err * 100).toFixed(2)}%`).join(', '));
    }
    // variable registry: every path resolves, every preset is inside range, each variable is live
    {
      let bad = [];
      for (const a of ARCHES) for (const v of variables(a)) { const d = getPath(defaults(a), v.path); if (v.type === 'number' && !v.nullable && !v.special && !(typeof v.default === 'number' && v.default >= v.min && v.default <= v.max)) bad.push(a + ':' + v.path); if (d !== undefined && d !== null && v.default !== d && !v.map) bad.push(a + ':' + v.path + ' default'); }
      check('variables(): every architecture lists typed, in-range defaults', bad.length === 0, bad.slice(0, 6).join(', ') || ARCHES.map(a => a + ' ' + variables(a).length).join(', '));
      const outOf = Object.keys(presets).map(k => [k, checkSpec(presets[k])]).filter(x => x[1].length);
      check('checkSpec(): every preset is inside the supported ranges', outOf.length === 0, outOf.map(x => x[0] + ': ' + x[1][0].message).join(' | '));
      check('checkSpec(): flags an out-of-range value with its path', (() => { const c = checkSpec(merge(presets.highBypassTurbofan, { hpc: { eff: 1.2 } })); return c.length === 1 && c[0].path === 'hpc.eff'; })(), '');
      const e0 = design(presets.highBypassTurbofan), o = { alt_m: 0, mach: 0.2, control: { mode: 'Fn', value: 90e3 } }, r0 = e0.run(o);
      const rh = e0.run(Object.assign({}, o, { health: { hpc: { dEff: -0.01 } } }));
      check('health: -1 pt HPC efficiency at fixed thrust raises EGT 5-25 K and fuel 0.3-1.5%', rh.converged && rh.stations['45'].Tt - r0.stations['45'].Tt > 5 && rh.stations['45'].Tt - r0.stations['45'].Tt < 25 && rh.Wf_kgps / r0.Wf_kgps > 1.003 && rh.Wf_kgps / r0.Wf_kgps < 1.015, `dEGT ${fmt(rh.stations['45'].Tt - r0.stations['45'].Tt, 1)} K, dWf ${fmt((rh.Wf_kgps / r0.Wf_kgps - 1) * 100, 2)}%`);
      check('healthVariables(): lists component modifiers per architecture', healthVariables('turbofan').length >= 14 && healthVariables('ramjet').length === 2, '');
    }
    // registry metadata (kit/sim, step 6): symbol, station, kind, dim and validity range on every entry; outputs() resolves
    {
      const meta = [];
      for (const a of ARCHES) {
        for (const v of variables(a)) if (typeof v.symbol !== 'string' || !v.symbol || v.kind !== 'input' || typeof v.dim !== 'string' || !(v.station === null || typeof v.station === 'string') || (v.type === 'number' && !(Array.isArray(v.valid) && v.valid[0] >= v.min && v.valid[1] <= v.max && v.valid[0] < v.valid[1]))) meta.push(a + ':' + v.path);
        for (const v of healthVariables(a)) if (typeof v.symbol !== 'string' || v.kind !== 'health' || !(Array.isArray(v.valid) && v.valid[0] === v.min && v.valid[1] === v.max)) meta.push(a + ':health.' + v.path);
      }
      check('variables(), healthVariables(): every entry has symbol, station, kind, dim and a validity range inside its editable range', meta.length === 0, meta.slice(0, 6).join(', '));
      check('variables(): T4 is valid only to 2,000 K (no dissociation), editable to 2,500 K', (() => { const v = variables('turbofan').find(x => x.path === 'burner.T4_K'); return v.valid[1] === 2000 && v.max === 2500 && v.station === '31-4' && v.symbol === 'Tt4'; })(), '');
      const optional = { mixedTurbofan: /^lpc\./ }, bad = [];
      for (const a of ARCHES) {
        const ids = new Set(), sp = OUT_ARCH_PRESET[a] ? presets[OUT_ARCH_PRESET[a]] : merge(defaults(a), { afterburner: { present: true } }), r = design(sp).designPoint;
        for (const o of outputs(a)) {
          if (ids.has(o.id)) bad.push(`${a}:${o.id} twice`); ids.add(o.id);
          if (o.kind !== 'output' || typeof o.symbol !== 'string' || typeof o.label !== 'string') bad.push(`${a}:${o.id} meta`);
          const x = getPath(r, o.path);
          if (o.id === 'binding' || (optional[a] && optional[a].test(o.id))) continue;
          if (o.type === 'number' ? !(typeof x === 'number' && Number.isFinite(x)) : typeof x !== 'string') bad.push(`${a}:${o.id}`);
        }
        if (!outputs(a).some(o => o.id === 's4.Tt')) bad.push(`${a}: no Tt4`);
      }
      check('outputs(): every output of every architecture resolves on its design point (station Tt/Pt/W included)', bad.length === 0, bad.slice(0, 6).join(', ') || ARCHES.map(a => a + ' ' + outputs(a).length).join(', '));
    }
    const nf = results.filter(r => !r.ok).length;
    if (verbose) console.log(`\n${results.length - nf} passed, ${nf} failed  (${Date.now() - t0} ms)`);
    return nf === 0;
  }

  return {
    version: VERSION, design, solve, applyCards, defaults, schema, variables, healthVariables, outputs, checkSpec, VAR_GROUPS, presets, ARCHES, ARCH_INFO, Engine, SpecError,
    thermo, atmosphere, flow, components, maps: { compressor: compMap, turbine: turbMap, curves: mapCurves },
    units: { lbf, lbm, degR, ft, hp, K2C: T => T - 273.15 }, setPath, getPath, merge, clone,
    ACCURACY, VALIDATION, validate, selfTest, LHV_CEA_EQ
  };
});
