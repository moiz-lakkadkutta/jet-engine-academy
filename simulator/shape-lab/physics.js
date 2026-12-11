/* ============================================================================
   Shape Lab physics: reduced-order component models for the jet-engine "Shape Lab".

   Plain JS, no dependencies, pure functions, SI units (K, Pa, kg/s, m, m/s, N, J/kg, rad/s,
   rpm where named). Angles are in DEGREES at the API (inputs and outputs), radians inside.

     Browser:   window.ShapeLabPhysics     (load cycle-fallback.js first for engine())
     Node:      require('./physics.js')
     Self-test: node simulator/shape-lab/physics.js     (exit code 1 on any failure)

   Every module takes ONE plain design object. Missing fields are filled from that module's
   DEFAULTS. Every result carries
       model: { name, assumptions: [...], valid: { field: [lo, hi] }, warnings: [...] }
   so the UI can say honestly what is approximate and warn when a learner leaves the range
   in which the correlation was fitted.

   Every correlation constant lives in CONSTANTS (exported). Override it globally with
   setConstants({ blade: { DFlimit: 0.55 } }) or per call with design.constants = { ... }
   (same shape, deep-merged for that call only).

   Sources (cited at each use):
     [DH]   Dixon & Hall, Fluid Mechanics and Thermodynamics of Turbomachinery, 7th ed., 2014
     [SCR]  Saravanamuttoo, Rogers, Cohen, Straznicky, Nix, Gas Turbine Theory, 7th ed., 2017
     [LB]   Lefebvre & Ballal, Gas Turbine Combustion, 3rd ed., 2010
     [MAT]  Mattingly, Elements of Propulsion: Gas Turbines and Rockets, 2nd ed., 2006
     [AND]  Anderson, Modern Compressible Flow, 3rd ed., 2003
     [WF]   Walsh & Fletcher, Gas Turbine Performance, 2nd ed., 2004
     [LIEB] Lieblein in NASA SP-36, Aerodynamic Design of Axial-Flow Compressors, 1965
     [MIL]  MIL-E-5008B (1959) inlet total-pressure recovery reference
     [TAM]  Tam & Tanna 1982 / Pack 1950 shock-cell spacing
   ============================================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShapeLabPhysics = api;
  if (typeof require === 'function' && typeof module === 'object' && require.main === module) {
    const r = api.selfTest(true);
    if (typeof process !== 'undefined') process.exitCode = r.fail ? 1 : 0;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  /* ================================================================== 0. constants */
  const DEFAULT_CONSTANTS = {
    gas: {
      R: 287.05,                 // J/kg/K, air and combustion products (changes < 0.1% with FAR) [WF]
      LHV: 43.1e6,               // J/kg, Jet A-1 lower heating value [WF]
      FARstoich: 0.0676,         // kerosene stoichiometric fuel-air ratio, about [LB]
      T_REF: 298.15
    },
    blade: {
      sectionSpans: [0.1, 0.5, 0.9],   // hub / mid / tip sections as span fractions (endwalls avoided)
      sectionBands: [0.3, 0.4, 0.3],   // span fraction each section represents (for mass averaging)
      /* Carter's rule  delta = m * camber / solidity^n ,  m = 0.23 (2a/c)^2 + beta2'/500  [DH 3.6, SCR 5.?]
         a/c = 0.5 (circular-arc camber line). n = 0.5 compressor cascades, 1 for accelerating (turbine) rows. */
      carterA: 0.23, carterAoC: 0.5, carterB: 1 / 500, carterN: 0.5, carterNTurbine: 1.0, carterMTurbine: 0.19,
      devIncidenceSlope: 0.10,          // d(deviation)/d(incidence), about 0.1 for moderate solidity [LIEB]
      designIncidence: 0,               // deg, incidence the auto-designer aims for (min-loss is near 0 for thin blades) [LIEB]
      /* Profile loss vs diffusion factor, fitted to the band of Lieblein's cascade data [LIEB fig. 7.?, DH 3.?]:
         omega * cos(beta2) / (2 sigma) = profA + profB * DF^4 */
      profA: 0.0045, profB: 0.060,
      /* Howell annulus + secondary drag, CD = 0.020 s/H + 0.018 CL^2 [SCR 5.?, DH 3.?] */
      howellAnnulus: 0.020, howellSecondary: 0.018,
      /* Incidence loss: omega_inc = incLossAtLimit * (i / range)^2. Range is about +7/-10 deg subsonic and
         narrows towards about half that as the relative Mach number rises from 0.7 to 1.3 [LIEB, DH] */
      incRangePos: 7, incRangeNeg: 10, incLossAtLimit: 0.05, incRangeMachNarrowing: 0.5,
      /* Shock loss: a single normal shock at an effective Mach number between inlet and passage values
         (Miller, Lewis & Hartmann 1961 model, simplified): Ms = 1 + shockMachFactor * (Mn - 1),
         Mn = Mrel * cos(sweep) (sweep reduces the Mach number normal to the leading edge). */
      shockMachFactor: 0.8, shockLossFactor: 1.0,
      sweepPenalty: 0.010,              // eta lost ~ sweepPenalty * sin^2(sweep): endwall, radial migration, structural compromises (about)
      clearanceDeta: 2.0,               // eta points lost per point of tip gap / span, compressors, about 1.5-2.5 [DH, Freeman 1985]
      clearanceDetaTurbine: 1.8,        // about 1.5-2.0 for unshrouded turbines [DH]
      clearanceSMPerPct: 3.0,           // stall-margin points lost per point of gap / span, about [Cumpsty]
      /* stall indicators */
      DFlimit: 0.60, DFcomfort: 0.45,   // Lieblein: losses climb steeply above about 0.6 (tips about 0.4-0.5) [LIEB]
      deHallerLimit: 0.72,              // W2/W1 >= 0.72 design guideline [SCR, DH]
      deHallerStall: 0.60,              // W2/W1 at which a row is taken to stall, about (used for the margin indicator)
      smScale: 0.80, smRef: 25,         // stall margin % = 100 smScale * (smallest normalised headroom); risk = 1 - SM/smRef
      throatAngleFactor: 0.15,          // throat sits at metal angle beta1' - k * camber (choke check)
      throatThicknessFraction: 0.5,     // blade thickness at the throat / max thickness (throat is near the leading edge)
      thicknessSpanFactors: [1.5, 1.0, 0.6], // t/c at hub, mid, tip relative to the input (thicker roots)
      /* Turbine: Soderberg loss zeta = 0.04 (1 + 1.5 (eps/100)^2) per row (eps = deflection, deg) [DH 4.?],
         scaled so the optimum matches the Smith (1965) chart peak of about 94% (zero tip clearance). */
      soderbergBase: 0.04, soderbergScale: 0.75,
      zweifelOpt: 0.80, zweifelPenalty: 0.5,   // Zweifel loading coefficient, best about 0.8 [Zweifel 1945, DH]
      turbineOverloadPsi: 2.8,
      taperFactor: 0.60,                // root stress of a tapered blade / untapered, about 0.5-0.7 [SCR 7.?]
      materials: {                      // density kg/m3, allowable root stress Pa (life- and temperature-limited, about)
        aluminium: { rho: 2800, allow: 150e6, note: 'early fans, low-temperature stages' },
        titanium: { rho: 4430, allow: 400e6, note: 'Ti-6Al-4V fan and front compressor' },
        'titanium-hollow': { rho: 2900, allow: 380e6, note: 'hollow titanium wide-chord fan, effective density about 65%' },
        composite: { rho: 1600, allow: 250e6, note: 'carbon-fibre fan blade with titanium edge' },
        steel: { rho: 7850, allow: 350e6, note: 'early compressors' },
        'nickel-disk': { rho: 8200, allow: 450e6, note: 'rear compressor (hot)' },
        'nickel-sx': { rho: 8700, allow: 350e6, note: 'single-crystal turbine blade; root at about 850-950 C, creep-limited with margin' },
        'nickel-eq': { rho: 8300, allow: 280e6, note: 'equiaxed nickel, cooler LP turbine' }
      },
      centrifugalWorkFactor: 1.04, centrifugalEtaPoly: 0.84
    },
    map: {
      speeds: [0.7, 0.8, 0.9, 1.0, 1.05], flowExp: 1.4, prExp: 2.2, surgeFlowFraction: 0.90,
      chokeSharpness: 4, lowSpeedPinch: 0.12, etaSpeedDroop: 0.5, etaFlowDroop: 0.6, points: 15
    },
    inlet: {
      ductLoss: 0.0020,          // dPt/Pt of a subsonic intake duct at cruise, about 0.2-0.3% [MAT, SCR]
      lipLossCoeff: 0.0040,      // static/low-speed lip loss = k * Mt^2 * (0.25/(CR-1)), fades by about M0 = 0.3
      lipFadeMach: 0.3,
      diffuserLossCoeff: 0.25,   // dPt = k (1 - 1/ADR)^2 * q_throat, about [MAT]
      buzzMFR: 0.6               // subcritical mass-flow ratio below which buzz is likely (Ferri), about
    },
    nozzle: {
      cvFriction: 0.995,         // velocity coefficient (friction), about 0.99-0.997 [MAT, WF]
      separationPressureRatio: 0.40, // Summerfield: overexpanded flow separates where p/pa < about 0.4
      shockCellCoeff: 1.31,      // L = 1.31 Dj sqrt(Mj^2 - 1) [TAM, Pack]
      chevronThrustPenalty: 0.0025,   // about 0.25% gross thrust for a typical 12-lobe, ~10 deg set (NASA SMC tests)
      chevronNoise_dB: 2.5,      // about 2-3 dB peak jet-noise benefit for that set
      chevronRefCount: 12, chevronRefPenetration: 10,
      ideallyExpandedTol: 0.02
    },
    combustor: {
      /* Lefebvre theta parameter: theta = P3^1.75 Aref Dref^0.75 exp(T3/b) / W3 [LB eq. 2.?],
         b = 245 (1.39 + ln phi) for phi < 1.03, 170 (2 - ln phi) above. eta = 1 - exp(-k (theta/theta99)^n),
         k = ln(100), anchored so eta = 99% at theta99 (P3 in Pa). */
      theta99: 1.5e8, thetaExp: 0.36, etaMax: 0.9995,
      pfCoeff: { annular: 0.050, 'can-annular': 0.060, can: 0.070 }, // PF = 1 - exp(-1/(A L/D dPL/q)) [LB ch. 9]
      plf: { annular: 20, 'can-annular': 28, can: 37 },             // typical dPL/q_ref [LB table 2.?]
      linerAreaFraction: 0.70, pzVolumeFraction: 0.30,
      /* NOx: P3-T3 form EINOx = a (P3/101325)^0.4 exp(T3/194) sqrt(tau/tauRef) x concept factor
         (Lefebvre & Ballal ch. 9 style, about +/-30%). Calibrated to about 28 g/kg at P3 = 29 bar, T3 = 800 K. */
      noxA: 0.118, noxPexp: 0.4, noxTdiv: 194, noxTauRef: 3.0e-3,
      noxConcept: { conventional: 1.0, rql: 0.55, 'lean-premix': 0.30 },
      leanPremixTempScale: 110,  // K: lean-premix NOx rises about e-fold per 110 K of flame temperature
      /* Lean blow-out: phiLBO = max(floor, c * W3 / (Vpz (P3/kPa)^1.3 exp(T3/300))) [LB ch. 5 loading form] */
      lboC: 1.5, lboFloor: { conventional: 0.10, rql: 0.10, 'lean-premix': 0.42 },
      cpFlameEff: 1600,          // J/kg/K effective, gives about 2,600 K stoichiometric at T3 = 900 K (dissociation folded in)
      richDrop: 0.45,            // rich side: T falls about 45% of (Tst - T3) per unit phi above 1
      wallAllow: 1200, wallAllowTBC: 1300, // K liner wall limits, about
      coolK: { film: 0.07, effusion: 0.045 } // cooling-air fraction = k * eps/(1-eps), eps = (Tg-Tw)/(Tg-T3), about
    },
    engine: {
      hptCoolingPenalty: 0.035,  // polytropic points lost to cooling-air mixing in a cooled HP turbine (scaled by coolant), about [WF]
      coolT4Start: 1250, coolT4Ref: 1873.15, coolFracRef: 0.20, // cooling air vs T4 (fraction of core flow), about
      singleSpoolEtaPenalty: 0.010, singleSpoolSMPerPR: 0.8, // points of SM lost per unit OPR above 6 on one shaft, about
      threeSpoolBonus: 0.004,
      gearEfficiency: 0.992,     // planetary/star gearbox, about 99-99.5%
      mixerLoss: 0.99,           // total-pressure kept by a forced mixer, about
      piICD: 0.985,
      flowSpeedExp: 1.1,         // corrected flow ~ corrected speed^1.1 along a fan working line, about
      NphysMax: 1.0              // physical shaft speed limit as a fraction of the take-off speed
    }
  };
  const clone = o => JSON.parse(JSON.stringify(o));
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  function deepMerge(a, b) {
    if (!isObj(b)) return a;
    const out = Object.assign({}, a);
    for (const k of Object.keys(b)) out[k] = isObj(b[k]) && isObj(a[k]) ? deepMerge(a[k], b[k]) : b[k];
    return out;
  }
  let CONSTANTS = clone(DEFAULT_CONSTANTS);
  const api = {};
  function setConstants(partial) { CONSTANTS = deepMerge(CONSTANTS, partial); api.CONSTANTS = CONSTANTS; return CONSTANTS; }
  function resetConstants() { CONSTANTS = clone(DEFAULT_CONSTANTS); api.CONSTANTS = CONSTANTS; return CONSTANTS; }
  const K = (group, over) => (over && over[group]) ? deepMerge(CONSTANTS[group], over[group]) : CONSTANTS[group];

  /* ------------------------------------------------------------------ small helpers */
  const d2r = Math.PI / 180, r2d = 180 / Math.PI;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const sq = x => x * x;
  const rpm2w = n => n * 2 * Math.PI / 60;
  function model(name, assumptions, valid, warnings) { return { name, assumptions, valid, warnings: warnings || [] }; }
  /* push a warning when value is outside [lo, hi] */
  function rangeCheck(w, label, v, range, unit = '') {
    if (!range || !isFinite(v)) return;
    if (v < range[0] || v > range[1]) w.push(`${label} = ${fmt(v)}${unit} is outside the range this model was fitted for (${range[0]} to ${range[1]}${unit}); treat the result as a rough trend.`);
  }
  const fmt = v => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 1 ? v.toFixed(2) : v.toPrecision(3));
  function bisect(f, a, b, n = 80) {
    let fa = f(a);
    for (let i = 0; i < n; i++) { const m = 0.5 * (a + b), fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; }
    return 0.5 * (a + b);
  }

  /* ------------------------------------------------------------------ real-gas cp (Walsh & Fletcher polynomials) [WF]
     Same fit as cycle-fallback.js: cp(T, far) = cpA(T) + far/(1+far) cpB(T), z = T/1000, valid 200-2,000 K. */
  const CA = [0.992313, 0.236688, -1.852148, 6.083152, -8.893933, 7.097112, -3.234725, 0.794571, -0.081873];
  const CB = [-0.718874, 8.747481, -15.863157, 17.254096, -10.233795, 3.081778, -0.361112, -0.003919];
  const pv = (c, z) => { let s = 0; for (let i = c.length - 1; i >= 0; i--) s = s * z + c[i]; return s; };
  const pH = (c, z) => { let s = 0; for (let i = c.length - 1; i >= 0; i--) s = s * z + c[i] / (i + 1); return s * z; };
  const fr = f => f / (1 + f);
  function cpGas(T, far = 0) { const z = clamp(T, 200, 2000) / 1000; return 1000 * (pv(CA, z) + fr(far) * pv(CB, z)); }
  function gammaGas(T, far = 0) { const c = cpGas(T, far); return c / (c - CONSTANTS.gas.R); }
  function hGas(T, far = 0) { const z = T / 1000; return 1e6 * (pH(CA, z) + fr(far) * pH(CB, z)); }
  function TofH(hh, far = 0, T = 800) { for (let i = 0; i < 40; i++) { const d = (hGas(T, far) - hh) / cpGas(T, far); T -= d; if (Math.abs(d) < 1e-6) break; } return T; }
  /* ISA atmosphere to 20 km */
  function atmosphere(alt = 0, dT = 0) {
    const R = CONSTANTS.gas.R, g = 9.80665, L = 0.0065, T0 = 288.15, P0 = 101325;
    let T, P;
    if (alt <= 11000) { T = T0 - L * alt; P = P0 * Math.pow(T / T0, g / (L * R)); }
    else { T = 216.65; P = 22632.06 * Math.exp(-g * (alt - 11000) / (R * 216.65)); }
    return { T: T + dT, P, rho: P / (R * (T + dT)), a: Math.sqrt(1.4 * R * (T + dT)), alt, dT };
  }
  const FLIGHTS = {
    takeoff: { id: 'takeoff', name: 'Take-off, sea level, standing still', alt: 0, M: 0, dT: 0 },
    climb: { id: 'climb', name: 'Climb, 10,000 ft, Mach 0.45', alt: 3048, M: 0.45, dT: 0 },
    cruise: { id: 'cruise', name: 'Cruise, 35,000 ft, Mach 0.8', alt: 10668, M: 0.8, dT: 0 },
    supersonic: { id: 'supersonic', name: 'Supersonic dash, 36,000 ft, Mach 2.0', alt: 10973, M: 2.0, dT: 0 }
  };
  function flightState(flight) {
    const f = typeof flight === 'string' ? FLIGHTS[flight] : Object.assign({ alt: 0, M: 0, dT: 0 }, flight || {});
    const amb = atmosphere(f.alt || 0, f.dT || 0), M = f.M || 0;
    const Tt = amb.T * (1 + 0.2 * M * M), Pt = amb.P * Math.pow(1 + 0.2 * M * M, 3.5);
    return Object.assign({}, f, { amb, Tt, Pt, V: M * amb.a });
  }

  /* ================================================================== 1. gas dynamics (calorically perfect gas) [AND ch. 3-5, 10] */
  const GD_MODEL = () => model('Perfect-gas gas dynamics', ['Calorically perfect gas, constant gamma', 'Steady, adiabatic, inviscid between shocks'], { M: [0, 20], gamma: [1.1, 1.67] });
  function isentropic(M, g = 1.4) {
    const t = 1 + (g - 1) / 2 * M * M;
    return { M, T_Tt: 1 / t, p_pt: Math.pow(t, -g / (g - 1)), rho_rhot: Math.pow(t, -1 / (g - 1)), A_Astar: areaRatio(M, g), model: GD_MODEL() };
  }
  const T_Tt = (M, g = 1.4) => 1 / (1 + (g - 1) / 2 * M * M);
  const p_pt = (M, g = 1.4) => Math.pow(1 + (g - 1) / 2 * M * M, -g / (g - 1));
  function areaRatio(M, g = 1.4) { return (1 / M) * Math.pow((2 / (g + 1)) * (1 + (g - 1) / 2 * M * M), (g + 1) / (2 * (g - 1))); }
  /* inverse of A/A*: subsonic or supersonic branch (bisection on a monotonic branch) */
  function machFromAreaRatio(AR, supersonic = false, g = 1.4) {
    if (!(AR >= 1)) return NaN;
    if (AR - 1 < 1e-12) return 1;
    return supersonic ? bisect(M => areaRatio(M, g) - AR, 1, 60, 70) : bisect(M => AR - areaRatio(M, g), 1e-7, 1, 70);
  }
  function machFromPressureRatio(p_over_pt, g = 1.4) { return Math.sqrt(Math.max(0, 2 / (g - 1) * (Math.pow(p_over_pt, -(g - 1) / g) - 1))); }
  /* mass-flow parameter W sqrt(Tt) / (A pt) */
  function massFlowParameter(M, g = 1.4, R = CONSTANTS.gas.R) { return Math.sqrt(g / R) * M * Math.pow(1 + (g - 1) / 2 * M * M, -(g + 1) / (2 * (g - 1))); }
  function normalShock(M1, g = 1.4) {
    if (M1 <= 1) return { M1, M2: M1, p2_p1: 1, T2_T1: 1, rho2_rho1: 1, pt2_pt1: 1, model: GD_MODEL() };
    const m2 = M1 * M1;
    const M2 = Math.sqrt((1 + (g - 1) / 2 * m2) / (g * m2 - (g - 1) / 2));
    const p = 1 + 2 * g / (g + 1) * (m2 - 1), rho = (g + 1) * m2 / ((g - 1) * m2 + 2);
    const pt = Math.pow(rho, g / (g - 1)) * Math.pow(1 / p, 1 / (g - 1));
    return { M1, M2, p2_p1: p, T2_T1: p / rho, rho2_rho1: rho, pt2_pt1: pt, model: GD_MODEL() };
  }
  /* theta-beta-M relation [AND eq. 4.17] */
  const thetaOfBeta = (M, b, g) => Math.atan(2 / Math.tan(b) * (M * M * sq(Math.sin(b)) - 1) / (M * M * (g + Math.cos(2 * b)) + 2));
  function maxDeflection(M, g = 1.4) {
    const mu = Math.asin(1 / M); let a = mu, b = Math.PI / 2;
    const gr = (Math.sqrt(5) - 1) / 2;
    for (let i = 0; i < 80; i++) { const c = b - gr * (b - a), d = a + gr * (b - a); if (thetaOfBeta(M, c, g) > thetaOfBeta(M, d, g)) b = d; else a = c; }
    const beta = (a + b) / 2;
    return { thetaMax: thetaOfBeta(M, beta, g) * r2d, betaAtMax: beta * r2d };
  }
  function obliqueShock(M1, thetaDeg, g = 1.4, strong = false) {
    const mdl = GD_MODEL();
    if (M1 <= 1) return { M1, theta: thetaDeg, detached: true, subsonic: true, model: mdl };
    const th = thetaDeg * d2r, mx = maxDeflection(M1, g), mu = Math.asin(1 / M1);
    if (thetaDeg > mx.thetaMax) {
      mdl.warnings.push(`Deflection ${fmt(thetaDeg)} deg exceeds the maximum ${fmt(mx.thetaMax)} deg at M ${fmt(M1)}: the shock detaches and stands off as a curved bow shock (treated as a normal shock).`);
      const ns = normalShock(M1, g);
      return { M1, theta: thetaDeg, beta: 90, M2: ns.M2, Mn1: M1, p2_p1: ns.p2_p1, T2_T1: ns.T2_T1, pt2_pt1: ns.pt2_pt1, detached: true, thetaMax: mx.thetaMax, model: mdl };
    }
    if (thetaDeg <= 0) return { M1, theta: 0, beta: mu * r2d, M2: M1, Mn1: 1, p2_p1: 1, T2_T1: 1, pt2_pt1: 1, detached: false, thetaMax: mx.thetaMax, model: mdl };
    const bm = mx.betaAtMax * d2r;
    const beta = strong ? bisect(b => th - thetaOfBeta(M1, b, g), bm, Math.PI / 2) : bisect(b => thetaOfBeta(M1, b, g) - th, mu + 1e-9, bm);
    const Mn1 = M1 * Math.sin(beta), ns = normalShock(Mn1, g);
    const M2 = ns.M2 / Math.sin(beta - th);
    return { M1, theta: thetaDeg, beta: beta * r2d, M2, Mn1, p2_p1: ns.p2_p1, T2_T1: ns.T2_T1, pt2_pt1: ns.pt2_pt1, detached: false, thetaMax: mx.thetaMax, weak: !strong, model: mdl };
  }
  function prandtlMeyer(M, g = 1.4) {
    if (M <= 1) return 0;
    const k = Math.sqrt((g + 1) / (g - 1));
    return (k * Math.atan(Math.sqrt((M * M - 1) / (k * k))) - Math.atan(Math.sqrt(M * M - 1))) * r2d;
  }
  function machFromPrandtlMeyer(nuDeg, g = 1.4) { return nuDeg <= 0 ? 1 : bisect(M => prandtlMeyer(M, g) - nuDeg, 1, 60, 70); }

  /* ================================================================== 2. blade rows [DH ch. 3, 5, 6; SCR ch. 5, 7; LIEB] */
  const BLADE_DEFAULTS = {
    /* A modern high-bypass fan at take-off, about GEnx / Trent 1000 size (matches cycle-fallback BASE) */
    fan: {
      kind: 'fan', rpm: 2800, hubR: 0.423, tipR: 1.41, axialVelocity: null, flowCoefficient: null, massFlow: 1060,
      inletSwirlDeg: 0, exitSwirlDeg: 0, Tt: 288.15, Pt: 101325, far: 0,
      psiDesign: null, designPR: 1.55, vortexExponent: -0.6, designRpm: null, designAxialVelocity: null, designSwirlDeg: null,
      stagger: null, camber: null, staggerDelta: 0, camberDelta: 0, twistFactor: 1.0, staggerOffsetHub: 0, staggerOffsetTip: 0,
      chord: 0.45, bladeCount: 22, statorSolidity: 1.4, thicknessRatio: 0.05, sweepDeg: 0, tipClearance: 0.0015,
      material: 'titanium-hollow', taperFactor: null
    },
    compressor: {
      kind: 'compressor', rpm: 10500, hubR: 0.30, tipR: 0.38, axialVelocity: null, flowCoefficient: 0.60, massFlow: null,
      inletSwirlDeg: 23, exitSwirlDeg: null, Tt: 380, Pt: 235000, far: 0,
      psiDesign: 0.38, designPR: null, vortexExponent: -1, designRpm: null, designAxialVelocity: null, designSwirlDeg: null,
      stagger: null, camber: null, staggerDelta: 0, camberDelta: 0, twistFactor: 1.0, staggerOffsetHub: 0, staggerOffsetTip: 0,
      chord: 0.045, bladeCount: 54, statorSolidity: 1.3, thicknessRatio: 0.06, sweepDeg: 0, tipClearance: 0.0004,
      material: 'titanium', taperFactor: null
    },
    turbine: {
      kind: 'turbine', rpm: 10500, hubR: 0.37, tipR: 0.45, axialVelocity: null, flowCoefficient: 0.60, loading: 1.5, reaction: 0.5, dh: null,
      inletSwirlDeg: null, Tt: 1750, Pt: 3.8e6, far: 0.025,
      chord: 0.040, bladeCount: null, vaneChord: 0.050, vaneCount: null, tipClearance: 0.0004, material: 'nickel-sx', taperFactor: null
    }
  };
  const BLADE_VALID = {
    compressor: { flowCoefficient: [0.35, 0.9], psi: [0.2, 0.55], DF: [0.2, 0.65], MrelTip: [0.3, 1.7], solidity: [0.5, 3.5], sweepDeg: [0, 35], incidence: [-12, 10], clearanceOverSpan: [0, 0.04] },
    fan: { flowCoefficient: [0.35, 1.2], psi: [0.15, 2.0], DF: [0.2, 0.65], MrelTip: [0.5, 1.75], solidity: [0.5, 3.5], sweepDeg: [0, 35], incidence: [-12, 10], clearanceOverSpan: [0, 0.03] },
    turbine: { flowCoefficient: [0.3, 1.2], psi: [0.8, 3.0], reaction: [0, 0.7], zweifel: [0.5, 1.3], clearanceOverSpan: [0, 0.04] }
  };
  /* Carter's rule for deviation [DH eq. 3.?, SCR]; camber, beta2' in degrees */
  function carterDeviation(camberDeg, beta2MetalDeg, solidity, turbine = false, Kb) {
    Kb = Kb || CONSTANTS.blade;
    const m = turbine ? Kb.carterMTurbine : Kb.carterA * sq(2 * Kb.carterAoC) + Kb.carterB * beta2MetalDeg;
    return m * camberDeg / Math.pow(solidity, turbine ? Kb.carterNTurbine : Kb.carterN);
  }
  /* Lieblein diffusion factor [LIEB]: DF = 1 - W2/W1 + |dWtheta| / (2 sigma W1) */
  const diffusionFactor = (W1, W2, dWt, sigma) => 1 - W2 / W1 + Math.abs(dWt) / (2 * sigma * W1);
  /* metal angles that give the wanted flow angles at design incidence, iterating Carter's rule */
  function designMetal(beta1, beta2, sigma, Kb) {
    const b1m = beta1 - Kb.designIncidence; let b2m = beta2;
    for (let i = 0; i < 30; i++) { const dev = carterDeviation(b1m - b2m, b2m, sigma, false, Kb); b2m = beta2 - dev; }
    return { b1m, b2m, stagger: (b1m + b2m) / 2, camber: b1m - b2m };
  }
  function material(name, Kb) { return Kb.materials[name] || Kb.materials.titanium; }
  /* centrifugal blade-root stress: sigma = rho omega^2 (rt^2 - rh^2)/2 x taper = rho omega^2 A/(2 pi) x taper [SCR 7.?] */
  function rootStress(d, Kb, omega) {
    const A = Math.PI * (sq(d.tipR) - sq(d.hubR)), m = material(d.material, Kb), taper = d.taperFactor == null ? Kb.taperFactor : d.taperFactor;
    const sigma = m.rho * omega * omega * A / (2 * Math.PI) * taper, N = omega * 60 / (2 * Math.PI);
    return { sigma, allow: m.allow, ratio: sigma / m.allow, material: d.material, rho: m.rho, annulusArea: A, AN2: A * N * N, AN2_in2rpm2: A / 0.00064516 * N * N, taper };
  }
  /* axial velocity from continuity: W = rho Cx A with swirl angle alpha (constant over the annulus) */
  function axialFromMassFlow(W, A, Tt, Pt, alphaDeg, g, R) {
    const ca = Math.cos(alphaDeg * d2r);
    const flux = M => Pt * massFlowParameter(M, g, R) / Math.sqrt(Tt) * ca;   // per unit annulus area, axial
    const fmax = flux(1);
    if (W / A > fmax) return { Cx: NaN, M: 1, choked: true };
    const M = bisect(m => flux(m) - W / A, 1e-6, 1, 60);
    const Ts = Tt * T_Tt(M, g);
    return { Cx: M * Math.sqrt(g * R * Ts) * ca, M, choked: false };
  }

  function bladeRow(input) {
    const kind = (input && input.kind) || 'compressor';
    const d = Object.assign({}, BLADE_DEFAULTS[kind === 'fan' ? 'fan' : kind === 'turbine' ? 'turbine' : 'compressor'], input || {});
    const Kb = K('blade', d.constants);
    return kind === 'turbine' ? turbineStage(d, Kb) : compressorStage(d, Kb);
  }

  function compressorStage(d, Kb) {
    const R = CONSTANTS.gas.R, w = [];
    const cp = cpGas(d.Tt, d.far), g = cp / (cp - R);
    const omega = rpm2w(d.rpm), span = d.tipR - d.hubR;
    const spans = Kb.sectionSpans, rs = spans.map(s => d.hubR + s * span), rm = rs[1], Um = omega * rm;
    const Aann = Math.PI * (sq(d.tipR) - sq(d.hubR));
    /* axial velocity: explicit > continuity > flow coefficient */
    let Cx, choked = false, Mx = null;
    if (d.axialVelocity != null) Cx = d.axialVelocity;
    else if (d.massFlow != null && d.flowCoefficient == null) { const c = axialFromMassFlow(d.massFlow, Aann, d.Tt, d.Pt, d.inletSwirlDeg, g, R); Cx = c.Cx; Mx = c.M; choked = c.choked; if (choked) { w.push('The annulus is too small for this mass flow: the inlet chokes (axial Mach 1). Enlarge the annulus or reduce the flow.'); Cx = 0.98 * Math.sqrt(g * R * d.Tt * 2 / (g + 1)); } }
    else Cx = (d.flowCoefficient == null ? 0.6 : d.flowCoefficient) * Um;
    /* design point that fixes the metal angles (defaults to the operating point: zero incidence) */
    const dRpm = d.designRpm == null ? d.rpm : d.designRpm, dCx = d.designAxialVelocity == null ? Cx : d.designAxialVelocity;
    const dSw = d.designSwirlDeg == null ? d.inletSwirlDeg : d.designSwirlDeg, dUm = rpm2w(dRpm) * rm;
    const n = d.vortexExponent == null ? -1 : d.vortexExponent;
    let psiD = d.psiDesign;
    if (d.designPR != null) {
      /* designPR is the mass-averaged target (bypass side for a fan): undo the spanwise work distribution dh ~ r^(1+n) */
      const idx = d.kind === 'fan' ? [1, 2] : [0, 1, 2];
      const fw = idx.reduce((a, j) => a + rs[j] * Kb.sectionBands[j] * Math.pow(rs[j] / rm, 1 + n), 0) / idx.reduce((a, j) => a + rs[j] * Kb.sectionBands[j], 0);
      psiD = cp * d.Tt * (Math.pow(d.designPR, (g - 1) / g) - 1) / (0.90 * dUm * dUm) / fw;
    }
    if (psiD == null) psiD = 0.4;
    const sol = r => d.chord * d.bladeCount / (2 * Math.PI * r);
    const exitSwirl = r => d.exitSwirlDeg == null ? Math.atan(d.inletSwirlDeg === 0 ? 0 : Math.tan(d.inletSwirlDeg * d2r) * rm / r) * r2d : d.exitSwirlDeg; // repeating stage by default
    /* ideal (vortex-design) geometry at every section */
    const ideal = rs.map(r => {
      const U = rpm2w(dRpm) * r, Ct1 = dCx * Math.tan(dSw * d2r) * rm / r, dCt = psiD * dUm * Math.pow(r / rm, n);
      const b1 = Math.atan((U - Ct1) / dCx) * r2d, b2 = Math.atan((U - Ct1 - dCt) / dCx) * r2d;
      return designMetal(b1, b2, sol(r), Kb);
    });
    const mid = ideal[1];
    const stagM = (d.stagger == null ? mid.stagger : d.stagger) + (d.staggerDelta || 0);
    const camM = (d.camber == null ? mid.camber : d.camber) + (d.camberDelta || 0);
    const kT = d.twistFactor == null ? 1 : d.twistFactor;
    const offs = [d.staggerOffsetHub || 0, 0, d.staggerOffsetTip || 0];
    const sweep = (d.sweepDeg || 0) * d2r;
    const sections = rs.map((r, j) => {
      const sig = sol(r), U = omega * r;
      const stagger = stagM + kT * (ideal[j].stagger - mid.stagger) + offs[j];
      const camber = camM + kT * (ideal[j].camber - mid.camber);
      const b1m = stagger + camber / 2, b2m = stagger - camber / 2;
      const Ct1 = Cx * Math.tan(d.inletSwirlDeg * d2r) * rm / r, Wt1 = U - Ct1;
      const C1 = Math.hypot(Cx, Ct1), W1 = Math.hypot(Cx, Wt1), beta1 = Math.atan2(Wt1, Cx) * r2d, alpha1 = Math.atan2(Ct1, Cx) * r2d;
      const Ts1 = d.Tt - C1 * C1 / (2 * cp), a1 = Math.sqrt(g * R * Ts1), M1 = C1 / a1, Mrel = W1 / a1;
      const inc = beta1 - b1m;
      const dev = carterDeviation(camber, b2m, sig, false, Kb) + Kb.devIncidenceSlope * inc;
      const beta2 = b2m + dev, Wt2 = Cx * Math.tan(beta2 * d2r), Ct2 = U - Wt2;
      const W2 = Math.hypot(Cx, Wt2), C2 = Math.hypot(Cx, Ct2), alpha2 = Math.atan2(Ct2, Cx) * r2d;
      const dh = U * (Ct2 - Ct1);
      const DF = diffusionFactor(W1, W2, Wt1 - Wt2, sig), deHaller = W2 / W1;
      const reaction = dh !== 0 ? (W1 * W1 - W2 * W2) / (2 * dh) : NaN;
      const Tt2 = d.Tt + dh / cp, Ts2 = Tt2 - C2 * C2 / (2 * cp), a2 = Math.sqrt(g * R * Math.max(50, Ts2));
      /* rotor loss: profile (Lieblein DF) + Howell annulus/secondary + incidence + shock */
      const b1r = beta1 * d2r, b2r = beta2 * d2r, bmr = Math.atan((Math.tan(b1r) + Math.tan(b2r)) / 2);
      const wProf = (Kb.profA + Kb.profB * Math.pow(Math.max(0, DF), 4)) * 2 * sig / Math.cos(b2r);
      const CL = 2 / sig * Math.cos(bmr) * Math.abs(Math.tan(b1r) - Math.tan(b2r));
      const CD = Kb.howellAnnulus * (d.chord / sig) / span + Kb.howellSecondary * CL * CL;
      const wSec = sig * CD * sq(Math.cos(b1r)) / Math.pow(Math.cos(bmr), 3);
      const narrow = 1 - Kb.incRangeMachNarrowing * clamp((Mrel - 0.7) / 0.6, 0, 1);
      const iPos = Kb.incRangePos * narrow, iNeg = Kb.incRangeNeg * narrow;
      const wInc = Kb.incLossAtLimit * sq(inc / (inc >= 0 ? iPos : iNeg));
      const wRot = wProf + wSec + wInc;
      const ptRel_p = Math.pow(1 + (g - 1) / 2 * Mrel * Mrel, g / (g - 1));
      let dsR = -R * Math.log(Math.max(1e-3, 1 - wRot * (1 - 1 / ptRel_p)));
      const Mn = Mrel * Math.cos(sweep), Ms = Mn > 1 ? 1 + Kb.shockMachFactor * (Mn - 1) : 0;
      const shockPt = Ms > 1 ? normalShock(Ms, g).pt2_pt1 : 1;
      const dsShock = -R * Math.log(shockPt) * Kb.shockLossFactor; dsR += dsShock;
      /* stator: turn back to the exit swirl, same correlations on absolute velocities */
      const a3 = exitSwirl(r) * d2r, Ct3 = Cx * Math.tan(a3), C3 = Math.hypot(Cx, Ct3);
      const sigS = d.statorSolidity, DFs = diffusionFactor(C2, C3, Ct2 - Ct3, sigS), M2 = C2 / a2;
      const a2r = Math.atan2(Ct2, Cx), amr = Math.atan((Math.tan(a2r) + Math.tan(a3)) / 2);
      const wProfS = (Kb.profA + Kb.profB * Math.pow(Math.max(0, DFs), 4)) * 2 * sigS / Math.cos(a3);
      const CLs = 2 / sigS * Math.cos(amr) * Math.abs(Math.tan(a2r) - Math.tan(a3));
      const wSecS = sigS * (Kb.howellAnnulus * (d.chord / sigS) / span + Kb.howellSecondary * CLs * CLs) * sq(Math.cos(a2r)) / Math.pow(Math.cos(amr), 3);
      const pt_pS = Math.pow(1 + (g - 1) / 2 * M2 * M2, g / (g - 1));
      let dsS = -R * Math.log(Math.max(1e-3, 1 - (wProfS + wSecS) * (1 - 1 / pt_pS)));
      if (M2 > 1) dsS += -R * Math.log(normalShock(1 + Kb.shockMachFactor * (M2 - 1), g).pt2_pt1);
      const Ts3 = Tt2 - C3 * C3 / (2 * cp);
      const dhLoss = Ts2 * dsR + Ts3 * dsS;
      const eta = dh > 0 ? 1 - dhLoss / dh : NaN;
      const PR = dh > 0 ? Math.pow(1 + eta * dh / (cp * d.Tt), g / (g - 1)) : Math.pow(1 + (dh - dhLoss) / (cp * d.Tt), g / (g - 1));
      /* choke: throat opening o = s cos(beta_throat) - t vs capture s cos(beta1); needs A_throat >= A* */
      const s = 2 * Math.PI * r / d.bladeCount, t = Kb.throatThicknessFraction * d.thicknessRatio * Kb.thicknessSpanFactors[j] * d.chord;
      const bTh = (b1m - Kb.throatAngleFactor * camber) * d2r;
      const thr = (s * Math.cos(bTh) - t) / (s * Math.cos(b1r));
      const chokeMargin = thr * areaRatio(Math.max(0.05, Mrel), g) - 1;
      return {
        span: spans[j], r, U, Cx, solidity: sig, stagger, camber, metalIn: b1m, metalOut: b2m,
        alpha1, beta1, beta2, alpha2, alpha3: a3 * r2d, C1, W1, C2, W2, C3, Ctheta1: Ct1, Ctheta2: Ct2,
        incidence: inc, deviation: dev, deflection: beta1 - beta2, DF, deHaller, DFstator: DFs, reaction,
        M1, Mrel, Mnormal: Mn, M2abs: M2, dh, psi: dh / (U * U), phi: Cx / U,
        loss: { profile: wProf, secondary: wSec, incidence: wInc, shockPtRatio: shockPt, dsRotor: dsR, dsStator: dsS },
        eta, PR, dhLoss, incidenceRange: [-iNeg, iPos], chokeMargin,
        idealStagger: ideal[j].stagger, idealCamber: ideal[j].camber
      };
    });
    /* mass-weighted stage numbers (uniform Cx; weight = r x band) */
    const wts = sections.map((s, j) => s.r * Kb.sectionBands[j]), ws = wts.reduce((a, b) => a + b, 0);
    const dh = sections.reduce((a, s, j) => a + s.dh * wts[j], 0) / ws;
    const clearOverSpan = (d.tipClearance || 0) / span;
    /* stage efficiency = 1 - (sum of loss enthalpy) / (sum of work): stays defined when one section windmills */
    const etaSec = dh > 0 ? 1 - sections.reduce((a, s, j) => a + s.dhLoss * wts[j], 0) / (dh * ws) : NaN;
    const dEtaClear = Kb.clearanceDeta * clearOverSpan, dEtaSweep = Kb.sweepPenalty * sq(Math.sin(sweep));
    const eta = etaSec - dEtaClear - dEtaSweep;
    const dT = dh / cp, PR = dh > 0 ? Math.pow(1 + eta * dh / (cp * d.Tt), g / (g - 1)) : 1;
    const etaPoly = dh > 0 ? ((g - 1) / g) * Math.log(PR) / Math.log(1 + dT / d.Tt) : NaN;
    /* fan: bypass side = mid + tip, core side = hub */
    const prOf = (s) => s.dh > 0 ? Math.pow(1 + (s.eta - dEtaClear * 0.5 - dEtaSweep) * s.dh / (cp * d.Tt), g / (g - 1)) : 1;
    const wB = wts[1] + wts[2];
    const dhBypass = (sections[1].dh * wts[1] + sections[2].dh * wts[2]) / wB;
    const etaBypass = 1 - (sections[1].dhLoss * wts[1] + sections[2].dhLoss * wts[2]) / (dhBypass * wB) - dEtaClear * 1.2 - dEtaSweep;
    const prBypass = dhBypass > 0 ? Math.pow(1 + etaBypass * dhBypass / (cp * d.Tt), g / (g - 1)) : 1;
    const prCore = prOf(sections[0]);
    const ePoly = (pr, dhx) => dhx > 0 && pr > 1 ? ((g - 1) / g) * Math.log(pr) / Math.log(1 + dhx / (cp * d.Tt)) : NaN;
    /* stall margin: smallest normalised headroom of DF, de Haller and positive incidence */
    const maxDF = Math.max(...sections.map(s => s.DF), sections[1].DFstator);
    const minDH = Math.min(...sections.map(s => s.deHaller));
    const incHead = Math.min(...sections.map(s => (s.incidenceRange[1] - s.incidence) / (s.incidenceRange[1] - s.incidenceRange[0])));
    const hDF = (Kb.DFlimit - maxDF) / Kb.DFlimit, hDH = (minDH - Kb.deHallerStall) / (1 - Kb.deHallerStall);
    const head = { DF: hDF, deHaller: hDH, incidence: incHead };
    const limiting = Object.keys(head).reduce((a, b) => head[a] <= head[b] ? a : b);
    const stallMargin = 100 * Kb.smScale * head[limiting] - Kb.clearanceSMPerPct * clearOverSpan * 100;
    const stallRisk = clamp(1 - stallMargin / Kb.smRef, 0, 1);
    const chokeMin = Math.min(...sections.map(s => s.chokeMargin));
    const stress = rootStress(d, Kb, omega);
    const tipU = omega * d.tipR, s0 = sections[0];
    const Ct1t = Cx * Math.tan(d.inletSwirlDeg * d2r) * rm / d.tipR, W1t = Math.hypot(Cx, tipU - Ct1t);
    const Ts1t = d.Tt - (Cx * Cx + Ct1t * Ct1t) / (2 * cp), MrelTip = W1t / Math.sqrt(g * R * Ts1t);
    const flags = {
      stall: stallMargin <= 0,
      choke: choked || chokeMin < 0,
      inletChoke: choked,
      overstress: stress.ratio > 1,
      supersonicTip: MrelTip > 1,
      unloaded: !(dh > 0)
    };
    /* warnings in plain words */
    if (flags.stall) w.push(`Stall: ${limiting === 'DF' ? 'the diffusion factor (' + fmt(maxDF) + ') is past about ' + Kb.DFlimit : limiting === 'deHaller' ? 'the de Haller ratio (' + fmt(minDH) + ') is below about ' + Kb.deHallerStall : 'incidence is beyond the stalling incidence'}. The blade is asked to slow the flow too much.`);
    /* de Haller is a subsonic-cascade meanline rule: applied to compressor stages, not to transonic fans (judged by DF) */
    else if (d.kind !== 'fan' && sections[1].deHaller < Kb.deHallerLimit) w.push(`Mid-span de Haller ratio ${fmt(sections[1].deHaller)} is below the usual meanline design guideline of ${Kb.deHallerLimit}: the row diffuses hard and will be short of stall margin.`);
    if (flags.choke) w.push('Choke: at least one section has a throat smaller than the sonic area, so it cannot pass more flow; losses climb steeply.');
    if (flags.overstress) w.push(`Root stress ${fmt(stress.sigma / 1e6)} MPa is above the ${stress.material} limit of about ${fmt(stress.allow / 1e6)} MPa: slow it down, shorten the blade or pick a lighter material.`);
    if (s0.reaction < 0) w.push('Negative reaction at the hub: the rotor hub accelerates the flow; the stator does all the diffusing.');
    if (flags.unloaded) w.push('The blade does no work at this setting (flow arrives too steeply): it is windmilling.');
    sections.forEach(s => { if (s.incidence > s.incidenceRange[1]) w.push(`Positive incidence of ${fmt(s.incidence)} deg at the ${s.span < 0.3 ? 'hub' : s.span > 0.7 ? 'tip' : 'mid'} section is past the stalling incidence (about +${fmt(s.incidenceRange[1])} deg).`); if (s.incidence < s.incidenceRange[0]) w.push(`Negative incidence of ${fmt(s.incidence)} deg at the ${s.span < 0.3 ? 'hub' : s.span > 0.7 ? 'tip' : 'mid'} section: towards choke.`); });
    const V = BLADE_VALID[d.kind === 'fan' ? 'fan' : 'compressor'];
    rangeCheck(w, 'flow coefficient', Cx / Um, V.flowCoefficient);
    rangeCheck(w, 'mid-span work coefficient', sections[1].psi, V.psi);
    rangeCheck(w, 'tip relative Mach number', MrelTip, V.MrelTip);
    rangeCheck(w, 'sweep', d.sweepDeg || 0, V.sweepDeg, ' deg');
    rangeCheck(w, 'tip clearance / span', clearOverSpan, V.clearanceOverSpan);
    sections.forEach(s => rangeCheck(w, `solidity at ${fmt(s.span)} span`, s.solidity, V.solidity));
    return {
      kind: d.kind, design: d, sections, hub: sections[0], mid: sections[1], tip: sections[2],
      stage: {
        U: Um, Utip: tipU, Cx, Mx, phi: Cx / Um, psi: dh / (Um * Um), reaction: sections[1].reaction,
        dh, dT, Tt_out: d.Tt + dT, PR, eta, etaPoly, etaSections: etaSec, dEtaClearance: dEtaClear, dEtaSweep,
        PRbypass: prBypass, PRcore: prCore, etaPolyBypass: ePoly(prBypass, dhBypass), etaPolyCore: ePoly(prCore, sections[0].dh),
        MrelTip, maxDF, minDeHaller: minDH, stallMargin, stallRisk, stallLimiter: limiting, headroom: head, chokeMargin: chokeMin,
        stress, cp, gamma: g, clearanceOverSpan: clearOverSpan
      },
      geometry: { stagger: stagM, camber: camM, twistFactor: kT, sections: sections.map(s => ({ span: s.span, stagger: s.stagger, camber: s.camber, metalIn: s.metalIn, metalOut: s.metalOut, idealStagger: s.idealStagger, idealCamber: s.idealCamber })) },
      flags,
      model: model(d.kind === 'fan' ? 'Fan stage meanline (rotor + OGV), three sections' : 'Axial compressor stage meanline, three sections', [
        'Constant axial velocity across the stage and the span; inlet swirl follows a free vortex',
        'Exit angles from Carter\'s deviation rule, so changing the blade shape changes the work (analysis mode)',
        'Losses: Lieblein DF profile loss, Howell annulus + secondary loss, parabolic incidence loss, one normal shock at an effective Mach number, tip-clearance and sweep penalties',
        'Stall margin is an indicator built from DF, de Haller and incidence headroom, not a map: about +/-5 points',
        'No radial equilibrium solve, no blockage, no Reynolds effects'
      ], V, w)
    };
  }

  /* turbine stage, design mode: the learner chooses loading psi, flow coefficient phi and reaction;
     the blade angles follow (free vortex). Loss: Soderberg (scaled to Smith's chart) with Zweifel loading and
     aspect-ratio corrections, plus tip clearance [DH ch. 4; SCR ch. 7]. */
  function turbineStage(d, Kb) {
    const R = CONSTANTS.gas.R, w = [];
    const cp = cpGas(d.Tt, d.far), g = cp / (cp - R);
    const omega = rpm2w(d.rpm), span = d.tipR - d.hubR, spans = Kb.sectionSpans;
    const rs = spans.map(s => d.hubR + s * span), rm = rs[1], Um = omega * rm;
    const psi = d.dh != null ? d.dh / (Um * Um) : d.loading, Rx = d.reaction;
    const Cx = d.axialVelocity != null ? d.axialVelocity : d.flowCoefficient * Um;
    const Ct2m = Um * (1 - Rx + psi / 2), Ct3m = Um * (1 - Rx - psi / 2);
    const sod = eps => Kb.soderbergBase * (1 + 1.5 * sq(eps / 100)) * Kb.soderbergScale;
    const zw = (s, b, aIn, aOut) => 2 * (s / b) * sq(Math.cos(aOut)) * Math.abs(Math.tan(aOut) - Math.tan(aIn));
    /* blade counts left null are chosen to put the mid-span Zweifel coefficient at its optimum */
    const autoCount = (chord, aIn, aOut) => {
      const st = Math.atan((Math.tan(aIn) + Math.tan(aOut)) / 2), b = chord * Math.abs(Math.cos(st));
      const s = Kb.zweifelOpt * b / (2 * sq(Math.cos(aOut)) * Math.abs(Math.tan(aOut) - Math.tan(aIn)));
      return Math.max(8, Math.round(2 * Math.PI * rm / s));
    };
    {
      const Ct1m = d.inletSwirlDeg == null ? Ct3m : Cx * Math.tan(d.inletSwirlDeg * d2r);
      if (d.vaneCount == null) d.vaneCount = autoCount(d.vaneChord, Math.atan2(Ct1m, Cx), Math.atan2(Ct2m, Cx));
      if (d.bladeCount == null) d.bladeCount = autoCount(d.chord, Math.atan2(Ct2m - Um, Cx), Math.atan2(Ct3m - Um, Cx));
    }
    const sections = rs.map((r, j) => {
      const U = omega * r, Ct2 = Ct2m * rm / r, Ct3 = Ct3m * rm / r;
      const Ct1 = d.inletSwirlDeg == null ? Ct3 : Cx * Math.tan(d.inletSwirlDeg * d2r);
      const a1 = Math.atan2(Ct1, Cx), a2 = Math.atan2(Ct2, Cx), a3 = Math.atan2(Ct3, Cx);
      const b2 = Math.atan2(Ct2 - U, Cx), b3 = Math.atan2(Ct3 - U, Cx);
      const C1 = Math.hypot(Cx, Ct1), C2 = Math.hypot(Cx, Ct2), C3 = Math.hypot(Cx, Ct3), W2 = Math.hypot(Cx, Ct2 - U), W3 = Math.hypot(Cx, Ct3 - U);
      const dh = U * (Ct2 - Ct3);
      const epsN = Math.abs(a2 - a1) * r2d, epsR = Math.abs(b3 - b2) * r2d;
      const sN = 2 * Math.PI * r / d.vaneCount, sR = 2 * Math.PI * r / d.bladeCount;
      const stN = Math.atan((Math.tan(a1) + Math.tan(a2)) / 2), stR = Math.atan((Math.tan(b2) + Math.tan(b3)) / 2);
      const bN = d.vaneChord * Math.abs(Math.cos(stN)), bR = d.chord * Math.abs(Math.cos(stR));
      const ZN = zw(sN, bN, a1, a2), ZR = zw(sR, bR, b2, b3);
      const zf = Z => 1 + Kb.zweifelPenalty * sq((Z - Kb.zweifelOpt) / Kb.zweifelOpt);
      const zN = ((1 + sod(epsN)) * (0.975 + 0.075 * bN / span) - 1) * zf(ZN);
      const zR = ((1 + sod(epsR)) * (0.993 + 0.021 * bR / span) - 1) * zf(ZR);
      const eta = dh > 0 ? 1 / (1 + (zN * C2 * C2 / 2 + zR * W3 * W3 / 2) / dh) : NaN;
      const T2 = d.Tt - C2 * C2 / (2 * cp), M2 = C2 / Math.sqrt(g * R * T2), Mrel2 = W2 / Math.sqrt(g * R * T2);
      const reaction = 1 - (Ct2 + Ct3) / (2 * U);
      const devR = carterDeviation(epsR, Math.abs(b3) * r2d, d.chord / sR, true, Kb);
      return {
        span: spans[j], r, U, Cx, alpha1: a1 * r2d, alpha2: a2 * r2d, alpha3: a3 * r2d, beta2: b2 * r2d, beta3: b3 * r2d,
        C1, C2, C3, W2, W3, dh, psi: dh / (U * U), phi: Cx / U, reaction, deflectionVane: epsN, deflectionRotor: epsR,
        deviation: devR, incidence: 0, zweifelVane: ZN, zweifelRotor: ZR, zetaVane: zN, zetaRotor: zR, solidityVane: d.vaneChord / sN, solidityRotor: d.chord / sR,
        Mvane: M2, Mrel: Mrel2, eta
      };
    });
    const wts = sections.map((s, j) => s.r * Kb.sectionBands[j]), ws = wts.reduce((a, b) => a + b, 0);
    const dh = sections.reduce((a, s, j) => a + s.dh * wts[j], 0) / ws;
    const etaSec = sections.reduce((a, s, j) => a + s.eta * s.dh * wts[j], 0) / (dh * ws);
    const clearOverSpan = (d.tipClearance || 0) / span, dEtaClear = Kb.clearanceDetaTurbine * clearOverSpan;
    const eta = etaSec - dEtaClear, dT = dh / cp;
    const PR = Math.pow(1 - dT / (eta * d.Tt), -g / (g - 1));
    const etaPoly = Math.log(d.Tt / (d.Tt - dT)) / (((g - 1) / g) * Math.log(PR));
    const stress = rootStress(d, Kb, omega);
    const flags = { stall: false, choke: sections[1].Mvane >= 1, overstress: stress.ratio > 1, supersonicTip: sections[2].Mrel > 1, overloaded: psi > Kb.turbineOverloadPsi, unloaded: !(dh > 0) };
    const notes = [];
    if (flags.choke) notes.push('The nozzle guide vanes are choked (exit Mach >= 1). That is normal for an HP turbine: it fixes the core\'s flow capacity.');
    if (flags.overstress) w.push(`Root stress ${fmt(stress.sigma / 1e6)} MPa is above the ${stress.material} limit of about ${fmt(stress.allow / 1e6)} MPa at this temperature: creep life would be short.`);
    if (flags.overloaded) w.push(`Stage loading psi = ${fmt(psi)} is very high: efficiency falls fast. Add a stage or raise blade speed.`);
    if (sections[0].reaction < 0) w.push('Negative reaction at the hub: the hub section is compressing in the rotor; raise mean reaction or reduce loading.');
    if (sections[1].Mvane > 1.25) w.push('Vane exit Mach well above 1: trailing-edge shock losses are not modelled here.');
    const V = BLADE_VALID.turbine;
    rangeCheck(w, 'flow coefficient', Cx / Um, V.flowCoefficient);
    rangeCheck(w, 'stage loading psi', psi, V.psi);
    rangeCheck(w, 'reaction', Rx, V.reaction);
    rangeCheck(w, 'mid rotor Zweifel coefficient', sections[1].zweifelRotor, V.zweifel);
    rangeCheck(w, 'mid vane Zweifel coefficient', sections[1].zweifelVane, V.zweifel);
    return {
      kind: 'turbine', design: d, sections, hub: sections[0], mid: sections[1], tip: sections[2],
      stage: {
        U: Um, Utip: omega * d.tipR, Cx, phi: Cx / Um, psi, reaction: Rx, dh, dT, Tt_out: d.Tt - dT, PR, eta, etaPoly, etaSections: etaSec, dEtaClearance: dEtaClear,
        stallMargin: null, stallRisk: 0, MvaneExit: sections[1].Mvane, MrelTip: sections[2].Mrel, zweifelRotor: sections[1].zweifelRotor, zweifelVane: sections[1].zweifelVane,
        stress, cp, gamma: g, clearanceOverSpan: clearOverSpan
      },
      flags, notes,
      model: model('Axial turbine stage meanline (design mode), three sections', [
        'You choose loading, flow coefficient and reaction; the velocity triangles and blade angles follow (free vortex)',
        'Soderberg\'s loss correlation, scaled so its optimum matches Smith\'s chart (about 94% with zero tip gap), with Zweifel and aspect-ratio corrections',
        'Tip-clearance penalty about 1.8 points per 1% gap/span; no cooling-air losses here (the engine model adds those)',
        'Turbines do not stall; stall risk is reported as 0'
      ], V, w)
    };
  }

  /* simple centrifugal stage (last HP stage of small engines) [SCR ch. 4, DH ch. 7] */
  function centrifugalStage(input) {
    const d = Object.assign({ rpm: 30000, tipR: 0.16, bladeCount: 20, backsweepDeg: 30, flowCoefficient: 0.25, Tt: 600, Pt: 1.5e6, far: 0, material: 'titanium', etaPoly: null }, input || {});
    const Kb = K('blade', d.constants), R = CONSTANTS.gas.R, w = [];
    const cp = cpGas(d.Tt, d.far), g = cp / (cp - R), U = rpm2w(d.rpm) * d.tipR;
    const slip = 1 - 0.63 * Math.PI / d.bladeCount;                                     // Stanitz slip factor [DH 7.?]
    const mu = slip * (1 - d.flowCoefficient * Math.tan(d.backsweepDeg * d2r));
    const dh = Kb.centrifugalWorkFactor * mu * U * U;
    const Mtip = U / Math.sqrt(g * R * d.Tt);
    const etaPoly = d.etaPoly != null ? d.etaPoly : Kb.centrifugalEtaPoly - 0.03 * Math.max(0, Mtip - 1.3) + 0.01 * Math.sin(d.backsweepDeg * d2r);
    const Tout = d.Tt + dh / cp, PR = Math.pow(Tout / d.Tt, etaPoly * g / (g - 1));
    const stress = { sigma: material(d.material, Kb).rho * U * U * 0.6, allow: material(d.material, Kb).allow };
    stress.ratio = stress.sigma / stress.allow;
    if (stress.ratio > 1) w.push(`Impeller rim stress about ${fmt(stress.sigma / 1e6)} MPa exceeds the ${d.material} limit: tip speed too high.`);
    rangeCheck(w, 'tip speed', U, [250, 600], ' m/s');
    return {
      kind: 'centrifugal', design: d, stage: { U, slip, workInputFactor: mu, dh, dT: dh / cp, PR, etaPoly, Mtip, stress, stallMargin: 18 - 4 * Math.max(0, PR - 4), stallRisk: clamp(1 - (18 - 4 * Math.max(0, PR - 4)) / 25, 0, 1) },
      flags: { overstress: stress.ratio > 1 },
      model: model('Centrifugal stage (slip + backsweep, fixed polytropic efficiency)', ['Stanitz slip factor', 'Polytropic efficiency about 0.84, falling with tip Mach above 1.3', 'Rim stress about 0.6 rho U^2'], { tipSpeed: [250, 600], backsweepDeg: [0, 50] }, w)
    };
  }

  /* multistage compressor: stack a repeating stage, then draw a simplified generic map anchored on it.
     input: { stage: bladeRow design (or result), nStages, speed (operating corrected speed, 1 = design) } */
  function compressorMap(input) {
    const d = Object.assign({ stage: {}, nStages: 10, speed: 1.0, Tt: null, Pt: null, centrifugalLast: null }, input || {});
    const Km = K('map', d.constants), R = CONSTANTS.gas.R, w = [];
    const st = d.stage && d.stage.stage ? d.stage : bladeRow(Object.assign({ kind: 'compressor' }, d.stage, d.Tt ? { Tt: d.Tt } : {}, d.Pt ? { Pt: d.Pt } : {}));
    const s = st.stage, T0 = st.design.Tt, P0 = st.design.Pt;
    /* every stage does the same work (same blades, same U); its pressure ratio falls as the air heats up */
    let T = T0; const stages = [];
    const nAx = d.centrifugalLast ? d.nStages - 1 : d.nStages;
    for (let i = 0; i < nAx; i++) {
      const cp = cpGas(T + s.dT / 2), g = cp / (cp - R), dTi = s.dh / cp;
      const pr = Math.pow(1 + s.eta * dTi / T, g / (g - 1));
      stages.push({ i: i + 1, Tin: T, PR: pr, dT: dTi }); T += dTi;
    }
    let cen = null;
    if (d.centrifugalLast) { cen = centrifugalStage(Object.assign({}, d.centrifugalLast, { Tt: T })); stages.push({ i: d.nStages, Tin: T, PR: cen.stage.PR, dT: cen.stage.dT, centrifugal: true }); T += cen.stage.dT; }
    const PR = stages.reduce((a, x) => a * x.PR, 1);
    const cpm = cpGas((T + T0) / 2), gm = cpm / (cpm - R), km = (gm - 1) / gm;
    const etaPoly = km * Math.log(PR) / Math.log(T / T0);
    const etaIs = (Math.pow(PR, km) - 1) / (T / T0 - 1);
    /* surge margin: the stage indicator, shrunk at part speed for long machines (front stages stall) */
    const SMd = cen ? Math.min(s.stallMargin, cen.stage.stallMargin) : s.stallMargin;
    const PRd = PR, PRs = PRd * (1 + Math.max(0.5, SMd) / 100);
    const PRmin = 1 + 0.35 * (PRs - 1);
    const xd = Math.pow((PRs - PRd) / (PRs - PRmin), 1 / Km.chokeSharpness);
    const ms1 = Km.surgeFlowFraction, mc1 = ms1 + (1 - ms1) / Math.max(0.05, xd);
    const speedLines = Km.speeds.map(N => {
      const fN = Math.pow(N, Km.flowExp), pN = Math.pow(N, Km.prExp);
      const pinch = 1 - Km.lowSpeedPinch * Math.max(0, d.nStages - 3) / 7 * sq(Math.max(0, 1 - N)) / 0.09;
      const prS = 1 + (PRs - 1) * pN * pinch, prMin = 1 + (PRmin - 1) * pN;
      const ms = ms1 * fN, mc = mc1 * fN, pts = [];
      for (let k = 0; k < Km.points; k++) {
        const x = k / (Km.points - 1), m = ms + (mc - ms) * x;
        const pr = prS - (prS - prMin) * Math.pow(x, Km.chokeSharpness);
        const eta = etaIs * (1 - Km.etaSpeedDroop * sq(1 - N) - Km.etaFlowDroop * sq(x - xd));
        pts.push({ flow: m, PR: Math.max(1, pr), eta });
      }
      return { N, points: pts, surge: { flow: ms, PR: prS }, choke: { flow: mc, PR: Math.max(1, prMin) } };
    });
    const surgeLine = speedLines.map(l => l.surge);
    /* working line: (PR - 1) grows like flow^2 through the design point (choked turbine downstream) */
    const wl = [];
    for (const l of speedLines) {
      /* intersect (PR-1) = (PRd-1) m^2 with this speed line */
      let best = null;
      for (let k = 0; k < l.points.length - 1; k++) {
        const a = l.points[k], b = l.points[k + 1];
        const fa = a.PR - 1 - (PRd - 1) * a.flow * a.flow, fb = b.PR - 1 - (PRd - 1) * b.flow * b.flow;
        if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); best = { N: l.N, flow: a.flow + t * (b.flow - a.flow), PR: a.PR + t * (b.PR - a.PR), eta: a.eta + t * (b.eta - a.eta) }; break; }
      }
      if (best) { const sm = (l.surge.PR / best.PR) * (best.flow / l.surge.flow) - 1; best.surgeMargin = 100 * sm; wl.push(best); }
    }
    const opN = d.speed;
    const op = wl.reduce((a, b) => Math.abs(b.N - opN) < Math.abs(a.N - opN) ? b : a, wl[0] || { N: 1, flow: 1, PR: PRd, eta: etaIs, surgeMargin: SMd });
    const minSM = Math.min(...wl.map(p => p.surgeMargin));
    if (minSM < 5) w.push(`Surge margin along the working line falls to about ${fmt(minSM)}% at part speed: a machine this long needs variable stator vanes or bleed valves to start.`);
    if (s.flags && s.flags.stall) w.push('The design stage itself is stalled: the map is drawn for illustration only.');
    if (d.nStages > 12 && st.design.kind !== 'fan') w.push('More than about 12 stages on one spool: part-speed matching is very hard (real engines split the compressor or add variable geometry).');
    return {
      nStages: d.nStages, stages, PR, etaPoly, etaIs, Tt_out: T, Pt_out: P0 * PR, stage: st, centrifugal: cen,
      surgeMarginDesign: SMd, map: { speedLines, surgeLine, workingLine: wl, operatingPoint: op, design: { flow: 1, PR: PRd, eta: etaIs } },
      model: model('Repeating-stage compressor + generic map shape', [
        'Every stage does the same work; its pressure ratio falls as the air warms (so stage count and loading set the overall ratio)',
        'The map is a generic, illustrative shape anchored at the computed design point and stall margin; it is not a computed map',
        'Long machines lose surge margin at part speed (front stages stall): modelled as a pinch that grows with stage count'
      ], { nStages: [1, 18] }, w.concat(st.model.warnings))
    };
  }

  /* ================================================================== 3. inlet [MAT ch. 10, SCR ch. 3, AND ch. 4-5, MIL] */
  const INLET_DEFAULTS = {
    type: 'pitot',               // 'pitot' | 'ramp'
    contractionRatio: 1.25,      // highlight area / throat area (lip thickness)
    diffuserAreaRatio: 1.15,     // fan-face area / throat area
    throatMach: 0.6,             // used when massFlow / throatArea are not given
    captureArea: null,           // m2 (highlight); with massFlow gives the mass-flow ratio
    throatArea: null,            // m2
    massFlow: null,              // kg/s demanded by the engine
    ramps: [8, 8],               // deg, each ramp's added turning (1 or 2 ramps)
    designMach: null             // shock-on-lip Mach for ramp inlets (default: the flight Mach)
  };
  function milSpecRecovery(M) { return M <= 1 ? 1 : M <= 5 ? 1 - 0.075 * Math.pow(M - 1, 1.35) : 800 / (Math.pow(M, 4) + 935); }
  function inlet(input, flight) {
    const d = Object.assign({}, INLET_DEFAULTS, input || {}), Ki = K('inlet', d.constants), w = [];
    const fs = flightState(flight || { M: (d.type === 'ramp' ? 2.0 : 0) }), M0 = fs.M || 0, g = 1.4, R = CONSTANTS.gas.R;
    /* throat Mach from the demanded flow if given */
    let Mt = d.throatMach, throatChoked = false;
    if (d.massFlow && d.throatArea) {
      const need = d.massFlow * Math.sqrt(fs.Tt) / (fs.Pt * d.throatArea), mx = massFlowParameter(1, g, R);
      if (need >= mx) { Mt = 1; throatChoked = true; w.push('The inlet throat is choked: it cannot swallow the flow the engine demands. Enlarge the throat.'); }
      else Mt = bisect(m => massFlowParameter(m, g, R) - need, 1e-4, 1, 60);
    }
    /* subsonic part: lip loss (fades with flight speed), duct friction, diffuser loss */
    const lip = Ki.lipLossCoeff * Mt * Mt * (0.25 / Math.max(0.02, d.contractionRatio - 1)) * sq(Math.max(0, 1 - M0 / Ki.lipFadeMach));
    const qOverPt = (1 - p_pt(Mt, g)) ;
    const diff = Ki.diffuserLossCoeff * sq(1 - 1 / d.diffuserAreaRatio) * qOverPt;
    const piSub = 1 - Ki.ductLoss - lip - diff;
    const shocks = [];
    let piShock = 1, Mafter = M0, detached = false;
    if (M0 > 1) {
      if (d.type === 'ramp') {
        let M = M0;
        for (const th of d.ramps.slice(0, 2)) {
          const o = obliqueShock(M, th, g);
          shocks.push({ kind: 'oblique', theta: th, beta: o.beta, Mbefore: M, Mafter: o.M2, ptRatio: o.pt2_pt1, detached: o.detached });
          if (o.detached) { if (shocks.length === 1) detached = true; /* first ramp detached: no shock-on-lip spill estimate */ w.push(`Ramp of ${th} deg detaches the shock at M ${fmt(M)} (max about ${fmt(o.thetaMax)} deg).`); }
          piShock *= o.pt2_pt1; M = o.M2;
          if (M <= 1) break;
        }
        if (M > 1) { const ns = normalShock(M, g); shocks.push({ kind: 'normal', Mbefore: M, Mafter: ns.M2, ptRatio: ns.pt2_pt1 }); piShock *= ns.pt2_pt1; M = ns.M2; }
        Mafter = M;
      } else {
        const ns = normalShock(M0, g); shocks.push({ kind: 'normal', Mbefore: M0, Mafter: ns.M2, ptRatio: ns.pt2_pt1 }); piShock = ns.pt2_pt1; Mafter = ns.M2;
        if (M0 > 1.6) w.push('A pitot (normal-shock) intake above about Mach 1.6 throws away a lot of pressure: use ramps.');
      }
    }
    const recovery = piShock * piSub;
    const ref = milSpecRecovery(M0);
    /* mass-flow ratio and spillage */
    let MFR = null, MFRmax = 1, spillage = 0, A0 = null;
    if (M0 > 0 && d.massFlow && d.captureArea) { A0 = d.massFlow / (fs.amb.rho * fs.V); MFR = A0 / d.captureArea; }
    if (d.type === 'ramp' && M0 > 1 && !detached) {
      /* shock-on-lip at the design Mach: below it the first shock stands off the lip and spills [MAT 10.?] */
      const Md = d.designMach || M0, th = d.ramps[0] * d2r;
      const bd = obliqueShock(Md, d.ramps[0], g).beta * d2r, b = obliqueShock(M0, d.ramps[0], g).beta * d2r;
      MFRmax = M0 >= Md ? 1 : Math.tan(b) * (Math.tan(bd) - Math.tan(th)) / (Math.tan(bd) * (Math.tan(b) - Math.tan(th)));
      if (M0 > Md * 1.02) w.push('Above the design Mach the ramp shock enters the cowl lip and reflects inside: extra loss, not modelled.');
    }
    if (MFR != null) { spillage = Math.max(0, Math.min(MFRmax, 1) - MFR); if (MFR > MFRmax) MFR = MFRmax; }
    else { spillage = 1 - MFRmax; MFR = MFRmax; }
    if (M0 > 1 && MFR != null && MFR < Ki.buzzMFR) w.push('Mass-flow ratio is low for a supersonic intake: subcritical operation, risk of inlet buzz.');
    rangeCheck(w, 'contraction ratio', d.contractionRatio, [1.05, 1.6]);
    rangeCheck(w, 'flight Mach number', M0, d.type === 'ramp' ? [0, 3.5] : [0, 2.0]);
    return {
      type: d.type, M0, recovery, pressureRecovery: recovery, piSubsonic: piSub, piShocks: piShock, milSpec: ref, vsMilSpec: recovery - ref,
      shocks, MafterShocks: Mafter, throatMach: Mt, throatChoked, lipLoss: lip, diffuserLoss: diff, ductLoss: Ki.ductLoss,
      massFlowRatio: MFR, massFlowRatioMax: MFRmax, spillage, captureStreamArea: A0, Tt: fs.Tt, Pt_out: fs.Pt * recovery,
      model: model(d.type === 'ramp' ? 'External-compression ramp intake (2-D)' : 'Pitot intake', [
        'Subsonic recovery = 1 - duct loss - lip loss (low speed, thin lip) - diffuser loss: about 0.995-0.998',
        'Supersonic: exact oblique and normal shock relations for a 2-D ramp system; no boundary-layer bleed, no shock/boundary-layer interaction',
        'Spillage from shock-on-lip geometry (first ramp only); compared with the MIL-E-5008B reference curve'
      ], { contractionRatio: [1.05, 1.6], M0: [0, 3.5], ramps: [0, 25] }, w)
    };
  }

  /* ================================================================== 4. nozzle (quasi-1D) [AND ch. 5, MAT ch. 10, SCR] */
  const NOZZLE_DEFAULTS = {
    type: 'convergent',          // 'convergent' | 'cd'
    AeAt: 1.5,                   // exit / throat area (cd only)
    throatArea: 0.25,            // m2
    inletAreaRatio: 2.0,         // nozzle entry area / throat area
    convergentHalfAngleDeg: 20, divergentHalfAngleDeg: 10,
    Tt: 800, gamma: 1.4, far: null,  // far given -> gamma from the real-gas fit at Tt
    chevrons: { count: 0, penetrationDeg: 0 },
    points: 60
  };
  function nozzle(input, NPR, ambient) {
    const d = Object.assign({}, NOZZLE_DEFAULTS, input || {}); d.chevrons = Object.assign({ count: 0, penetrationDeg: 0 }, d.chevrons || {});
    const Kn = K('nozzle', d.constants), w = [], R = CONSTANTS.gas.R;
    const amb = Object.assign({ p: 101325, T: 288.15 }, ambient || {});
    const g = d.far != null ? gammaGas(d.Tt * 0.85, d.far) : d.gamma, cp = g * R / (g - 1);
    NPR = Math.max(1.0000001, NPR || 1.0000001);
    const pt = NPR * amb.p, Tt = d.Tt, At = d.throatArea, cd = d.type === 'cd';
    const eps = cd ? Math.max(1, d.AeAt) : 1, Ae = At * eps;
    const crit = 1 / p_pt(1, g);
    const MeSub = cd ? machFromAreaRatio(eps, false, g) : 1, MeSup = cd ? machFromAreaRatio(eps, true, g) : 1;
    const NPR1 = cd ? 1 / p_pt(MeSub, g) : crit, NPR3 = cd ? 1 / p_pt(MeSup, g) : crit;
    const NPR2 = cd ? NPR3 / normalShock(MeSup, g).p2_p1 : crit;
    let regime, Me, pe, ptExit = pt, choked = true, shock = null;
    if (!cd) {
      if (NPR < crit) { regime = 'unchoked'; choked = false; Me = machFromPressureRatio(1 / NPR, g); pe = amb.p; }
      else { regime = Math.abs(NPR / crit - 1) < Kn.ideallyExpandedTol ? 'ideal' : 'underexpanded'; Me = 1; pe = pt * p_pt(1, g); }
    } else if (NPR < NPR1) { regime = 'unchoked'; choked = false; Me = machFromPressureRatio(1 / NPR, g); pe = amb.p; }
    else if (NPR < NPR2) {
      regime = 'shock-in-divergent';
      /* exit is subsonic at pe = pa: solve pe Ae / (pt At) = p/pt(Me) A/A*(Me) on the subsonic branch [AND 5.?] */
      const Kx = eps / NPR;
      Me = bisect(M => p_pt(M, g) * areaRatio(M, g) - Kx, 1e-6, 1, 70);
      const ptRatio = (1 / NPR) / p_pt(Me, g); ptExit = pt * ptRatio; pe = amb.p;
      const Ms = bisect(M => normalShock(M, g).pt2_pt1 - ptRatio, 1, MeSup, 70);
      shock = { M1: Ms, M2: normalShock(Ms, g).M2, ptRatio, areaRatio: areaRatio(Ms, g) };
    } else {
      Me = MeSup; pe = pt * p_pt(Me, g);
      const r = pe / amb.p;
      regime = Math.abs(r - 1) < Kn.ideallyExpandedTol ? 'ideal' : r < 1 ? 'overexpanded' : 'underexpanded';
    }
    const Te = Tt * T_Tt(Me, g), Ve = Me * Math.sqrt(g * R * Te);
    const mdot = choked ? At * pt * massFlowParameter(1, g, R) / Math.sqrt(Tt) : Ae * pt * massFlowParameter(Me, g, R) / Math.sqrt(Tt);
    const Videal = Math.sqrt(2 * cp * Tt * (1 - Math.pow(NPR, -(g - 1) / g)));
    const lambda = cd ? (1 + Math.cos(d.divergentHalfAngleDeg * d2r)) / 2 : 1;   // conical divergence factor (Malina)
    /* flow separation for strongly overexpanded nozzles (Summerfield): the jet leaves the wall where p ~ 0.4 pa */
    let sep = null, F;
    if (cd && (regime === 'overexpanded' || regime === 'shock-in-divergent')) {
      const pSep = Kn.separationPressureRatio * amb.p;
      const Msep = machFromPressureRatio(pSep / pt, g), Asep = areaRatio(Msep, g);
      if (Msep > 1 && Asep < eps && (regime === 'overexpanded' || (shock && Asep < shock.areaRatio))) {
        sep = { areaRatio: Asep, M: Msep, p_pa: Kn.separationPressureRatio };
        const Vs = Msep * Math.sqrt(g * R * Tt * T_Tt(Msep, g));
        F = lambda * Kn.cvFriction * mdot * Vs + (pSep - amb.p) * At * Asep;
        w.push('Strongly overexpanded: the flow separates from the nozzle wall (Summerfield criterion, p about 0.4 x ambient); the textbook shock position is not reached in practice.');
      }
    }
    if (F == null) F = lambda * Kn.cvFriction * mdot * Ve + (pe - amb.p) * Ae;
    const Fideal = mdot * Videal;
    let Cfg = F / Fideal;
    /* chevrons: thrust penalty and noise benefit, scaled from typical sets (approximate) */
    const ch = d.chevrons, chOn = ch.count > 0 && ch.penetrationDeg > 0;
    const chPen = chOn ? Kn.chevronThrustPenalty * (ch.penetrationDeg / Kn.chevronRefPenetration) * Math.sqrt(ch.count / Kn.chevronRefCount) : 0;
    const chNoise = chOn ? Math.min(4, Kn.chevronNoise_dB * Math.pow(ch.penetrationDeg / Kn.chevronRefPenetration, 0.6) * Math.pow(ch.count / Kn.chevronRefCount, 0.3)) : 0;
    Cfg *= (1 - chPen);
    if (chOn && ch.penetrationDeg > 20) w.push('Chevron penetration above about 20 deg: the thrust penalty grows faster than the noise benefit.');
    /* shock cells (plume diamonds) */
    const Mj = machFromPressureRatio(1 / NPR, g);
    let cells = null;
    if (Mj > 1 && regime !== 'ideal' && regime !== 'shock-in-divergent') {
      const Aj = At * areaRatio(Mj, g), Dj = Math.sqrt(4 * Aj / Math.PI);
      cells = { Mj, Dj, spacing: Kn.shockCellCoeff * Dj * Math.sqrt(Mj * Mj - 1), visible: true };
    }
    /* distribution along x */
    const rt = Math.sqrt(At / Math.PI), rin = rt * Math.sqrt(d.inletAreaRatio), re = rt * Math.sqrt(eps);
    const Lc = (rin - rt) / Math.tan(d.convergentHalfAngleDeg * d2r), Ld = cd ? (re - rt) / Math.tan(d.divergentHalfAngleDeg * d2r) : 0;
    const L = Lc + Ld, dist = [];
    const n = d.points | 0;
    const Astar = choked ? At : Ae / areaRatio(Me, g);
    for (let i = 0; i < n; i++) {
      const x = L * i / (n - 1);
      const r = x <= Lc ? rin + (rt - rin) * x / Lc : rt + (re - rt) * (x - Lc) / Math.max(1e-9, Ld);
      const AR = sq(r / rt);
      let M, ptl = 1;
      if (!choked) M = machFromAreaRatio(AR * At / Astar, false, g);
      else if (x <= Lc || !cd) M = machFromAreaRatio(AR, false, g);
      else if (regime === 'shock-in-divergent' && AR > shock.areaRatio) { ptl = shock.ptRatio; M = machFromAreaRatio(AR * shock.ptRatio, false, g); }
      else M = machFromAreaRatio(AR, true, g);
      const pp = p_pt(M, g) * ptl;
      dist.push({ x, A_At: AR, r, M, p_pt: pp, T_Tt: T_Tt(M, g), p_pa: pp * NPR, separated: !!(sep && x > Lc && AR > sep.areaRatio) });
    }
    const words = {
      unchoked: 'Unchoked: the pressure ratio is too low to reach Mach 1; the jet leaves subsonic at ambient pressure.',
      'shock-in-divergent': 'A normal shock stands inside the divergent section; the flow behind it is subsonic and leaves at ambient pressure.',
      overexpanded: 'Overexpanded: the jet leaves below ambient pressure; oblique shocks at the lip squeeze it back.',
      ideal: 'Ideally expanded: exit pressure equals ambient, the best thrust for this pressure ratio.',
      underexpanded: cd ? 'Underexpanded: the jet leaves above ambient pressure and keeps expanding outside through fans at the lip.' : 'Choked and underexpanded: Mach 1 at the exit, the jet keeps expanding outside (shock diamonds).'
    };
    rangeCheck(w, 'nozzle pressure ratio', NPR, [1, 40]);
    if (cd) rangeCheck(w, 'area ratio Ae/At', eps, [1, 4]);
    return {
      type: d.type, NPR, regime, regimeText: words[regime], choked, AeAt: eps,
      NPRunchoke: NPR1, NPRshockAtExit: NPR2, designNPR: NPR3, criticalNPR: crit,
      Me, pe, pe_pa: pe / amb.p, Te, Ve, ptExit_pt: ptExit / pt, mdot, Fg: F * (1 - chPen), Fg_ideal: Fideal, Videal, Cfg, Cv: Kn.cvFriction, divergenceFactor: lambda,
      shock, separation: sep, shockCells: cells, chevrons: { count: ch.count, penetrationDeg: ch.penetrationDeg, thrustPenalty: chPen, noiseBenefit_dB: chNoise },
      geometry: { length: L, convergentLength: Lc, divergentLength: Ld, throatRadius: rt, exitRadius: re }, distribution: dist, gamma: g,
      model: model(cd ? 'Convergent-divergent nozzle, quasi-1-D' : 'Convergent nozzle, quasi-1-D', [
        'Quasi-one-dimensional isentropic flow with normal shocks; perfect gas at the exhaust gamma',
        'Friction as a velocity coefficient (about 0.995); conical divergence factor (1 + cos a)/2',
        'Overexpanded separation by the Summerfield criterion (about 0.4 x ambient); no plume-afterbody interaction',
        'Chevron numbers are typical scaled values (about 0.25% thrust, about 2-3 dB): trends, not predictions'
      ], { NPR: [1, 40], AeAt: [1, 4], divergentHalfAngleDeg: [0, 20] }, w)
    };
  }

  /* ================================================================== 5. combustor [LB] */
  const COMBUSTOR_DEFAULTS = {
    type: 'annular', concept: 'conventional',   // 'annular' | 'can-annular' | 'can' ;  'conventional' | 'rql' | 'lean-premix'
    T3: 900, P3: 4.0e6, W3: 85, T4: 1873, far: null,
    linerDpP: 0.03, diffuserDpP: 0.015,         // liner and pre-diffuser/dump total-pressure losses (fractions of P3)
    pressureLossFactor: null,                    // dPL/q_ref, default by type
    meanDiameter: 0.75, nCans: 10, linerLD: 3.0, // annular: mean diameter of the annulus (m); cans: count; liner length / height
    phiPZ: null,                                 // primary-zone equivalence ratio (default by concept)
    cooling: 'film', tbc: true, coolingFraction: null
  };
  const PHI_PZ = { conventional: 1.0, rql: 1.8, 'lean-premix': 0.6 };
  function combustor(input, state) {
    const d = Object.assign({}, COMBUSTOR_DEFAULTS, input || {}, state || {}), Kc = K('combustor', d.constants), Kg = CONSTANTS.gas, w = [];
    const R = Kg.R, type = d.type in Kc.pfCoeff ? d.type : 'annular', concept = d.concept in Kc.noxConcept ? d.concept : 'conventional';
    const phiPZ = d.phiPZ == null ? PHI_PZ[concept] : d.phiPZ;
    const plf = d.pressureLossFactor == null ? Kc.plf[type] : d.pressureLossFactor;
    /* size the casing from the pressure-loss factor: q_ref = dPL / PLF, Aref = W3 / sqrt(2 rho3 q_ref) [LB 2.?] */
    const rho3 = d.P3 / (R * d.T3), dPL = d.linerDpP * d.P3, qref = dPL / plf, Aref = d.W3 / Math.sqrt(2 * rho3 * qref);
    const Dref = type === 'annular' ? Aref / (Math.PI * d.meanDiameter) : Math.sqrt(4 * Aref / (Math.PI * d.nCans));
    const AL = Kc.linerAreaFraction * Aref, DL = type === 'annular' ? Kc.linerAreaFraction * Dref : Math.sqrt(Kc.linerAreaFraction) * Dref;
    const LL = d.linerLD * DL, VL = AL * LL;
    /* fuel-air ratio from the energy balance (same real-gas fit as the cycle) */
    const hA = T => hGas(T) - hGas(Kg.T_REF), hB = T => 1e6 * (pH(CB, T / 1000) - pH(CB, Kg.T_REF / 1000));
    const farOf = (T4, eta) => (hA(T4) - hA(d.T3)) / (eta * Kg.LHV - hA(T4) - hB(T4));
    /* Lefebvre theta and combustion efficiency */
    const b = phiPZ < 1.03 ? 245 * (1.39 + Math.log(phiPZ)) : 170 * (2 - Math.log(phiPZ));
    const theta = Math.pow(d.P3, 1.75) * Aref * Math.pow(Dref, 0.75) * Math.exp(d.T3 / b) / d.W3;
    const etaB = Math.min(Kc.etaMax, 1 - Math.exp(-Math.log(100) * Math.pow(theta / Kc.theta99, Kc.thetaExp)));
    let far = d.far, T4 = d.T4;
    if (far == null) far = farOf(T4, etaB);
    else T4 = bisect(T => farOf(T, etaB) - far, d.T3 + 1, 2600, 60);   // invert the same energy balance
    const phiOverall = far / Kg.FARstoich;
    /* residence time at the mean liner density */
    const Tm = (d.T3 + T4) / 2, rhoM = d.P3 / (R * Tm), tau = rhoM * VL / d.W3;
    /* pattern factor (Lefebvre) */
    const pfA = Kc.pfCoeff[type], PF = 1 - Math.exp(-1 / (pfA * d.linerLD * plf));
    /* flame temperatures */
    const dTst = Kg.LHV * Kg.FARstoich / (1 + Kg.FARstoich) / Kc.cpFlameEff;
    const Tpz = phiPZ <= 1 ? d.T3 + phiPZ * dTst : d.T3 + dTst * Math.max(0.2, 1 - Kc.richDrop * (phiPZ - 1));
    /* NOx */
    let noxMult = Kc.noxConcept[concept];
    if (concept === 'lean-premix') noxMult *= Math.exp((Tpz - (d.T3 + 0.6 * dTst)) / Kc.leanPremixTempScale);
    const EINOx = Kc.noxA * Math.pow(d.P3 / 101325, Kc.noxPexp) * Math.exp(d.T3 / Kc.noxTdiv) * Math.sqrt(tau / Kc.noxTauRef) * noxMult;
    /* lean blow-out */
    const Vpz = Kc.pzVolumeFraction * VL;
    const load = d.W3 / (Vpz * Math.pow(d.P3 / 1000, 1.3) * Math.exp(d.T3 / 300));
    const phiLBO = Math.max(Kc.lboFloor[concept], Kc.lboC * load);
    const lboMargin = phiPZ / phiLBO;
    /* liner wall cooling */
    const Tw = d.tbc ? Kc.wallAllowTBC : Kc.wallAllow, kc = Kc.coolK[d.cooling] || Kc.coolK.film;
    const epsReq = clamp((Tpz - Tw) / (Tpz - d.T3), 0, 0.98);
    const coolNeeded = clamp(kc * epsReq / (1 - epsReq), 0, 0.6);
    let wallT = Tw, coolUsed = coolNeeded;
    if (d.coolingFraction != null) { coolUsed = d.coolingFraction; const e = coolUsed / (coolUsed + kc); wallT = Tpz - e * (Tpz - d.T3); }
    const dPoP = d.linerDpP + d.diffuserDpP;
    if (etaB < 0.99) w.push(`Combustion efficiency ${fmt(etaB * 100)}%: the combustor is too heavily loaded at this pressure/temperature (low P3, small volume or high flow). Expect smoke and CO.`);
    if (lboMargin < 1.25) w.push(`Lean blow-out margin is thin (phi_pz / phi_LBO = ${fmt(lboMargin)}): a throttle chop could blow the flame out.`);
    if (PF > 0.35) w.push(`Pattern factor ${fmt(PF)}: hot streaks will hit the turbine vanes. Lengthen the liner or raise the liner pressure drop.`);
    if (wallT > Tw + 1) w.push(`Liner wall about ${fmt(wallT)} K is above the ${fmt(Tw)} K limit: give it more cooling air.`);
    if (concept === 'rql' && phiPZ < 1.4) w.push('An RQL primary zone below about phi 1.4 is not really rich: NOx rises towards conventional levels (not captured by the concept multiplier).');
    if (concept === 'lean-premix' && phiPZ > 0.8) w.push('A lean-premix zone above about phi 0.8 runs hot: NOx climbs fast and flashback risk rises.');
    if (phiPZ < phiOverall) w.push('Primary zone is leaner than the overall mixture: impossible as specified.');
    rangeCheck(w, 'liner pressure drop', d.linerDpP, [0.015, 0.06]);
    rangeCheck(w, 'liner L/D', d.linerLD, [1.5, 5]);
    rangeCheck(w, 'P3', d.P3, [0.5e5, 6e6], ' Pa');
    rangeCheck(w, 'T3', d.T3, [300, 1000], ' K');
    return {
      type, concept, etaB, dPoP, piBurner: 1 - dPoP, far, T4, phiOverall, phiPZ, theta, b,
      residenceTime: tau, patternFactor: PF, EINOx, NOx_gps: EINOx * far * d.W3, phiLBO, lboMargin,
      Tprimary: Tpz, linerWallT: wallT, coolingAirFraction: coolUsed, coolingAirNeeded: coolNeeded,
      geometry: { Aref, Dref, linerArea: AL, linerHeight: DL, linerLength: LL, linerVolume: VL, qref, pressureLossFactor: plf, Vref: d.W3 / (rho3 * Aref) },
      model: model('Combustor correlations (Lefebvre)', [
        'Combustion efficiency from Lefebvre\'s theta loading parameter, calibrated to about 99% at idle-like loading',
        'Pattern factor from Lefebvre\'s L/D x dPL/q correlation',
        'EINOx from a P3-T3 correlation with concept multipliers (RQL about 0.55, lean premix about 0.3 x conventional): about +/-30%',
        'Lean blow-out from a primary-zone loading parameter; liner cooling from a film-effectiveness estimate',
        'Casing sized from the pressure-loss factor; no spray, chemistry or CFD'
      ], { P3: [0.5e5, 6e6], T3: [300, 1000], linerDpP: [0.015, 0.06], linerLD: [1.5, 5], phiPZ: [0.4, 2.2] }, w)
    };
  }

  /* ================================================================== 6. architecture -> component cards -> engine */
  const ARCH_DEFAULTS = {
    name: 'custom', spools: 2, gearedFan: false, gearRatio: 3.0, bypassRatio: 9, mixedExhaust: false,
    W2: 1060, T4: 1873.15,       // W2: sea-level-static take-off airflow, kg/s, or 'auto' = sized from the fan (or compressor) face at faceMach
    faceMach: 0.60,              // axial Mach number at the fan face used by W2: 'auto' (about 0.55-0.65 at take-off)
    stages: { fan: 1, booster: 3, hpc: 10, hpt: 2, lpt: 7, ipt: 0 },
    lastStageCentrifugal: false,
    N2: 10500, ipRpm: null,
    hpcStage: {}, boosterStage: {}, fan: {}, hpt: {}, lpt: {}, ipt: {}, centrifugal: {},
    hptMeanR: 0.41, lptMeanR: 0.62, iptMeanR: 0.45,
    inlet: { type: 'pitot', captureArea: null },
    combustor: {},
    nozzle: { core: { type: 'convergent' }, bypass: { type: 'convergent' }, mixed: { type: 'convergent' } },
    coolingTech: 1.0,
    cycle: {}            // raw overrides passed to the cycle core (expert use)
  };
  function mergeArch(a) {
    const out = deepMerge(ARCH_DEFAULTS, a || {});
    out.stages = Object.assign({}, ARCH_DEFAULTS.stages, (a && a.stages) || {});
    return out;
  }
  /* estimate per-kg works before the cycle runs (refined after the first cycle pass) */
  function buildCards(archIn, flight, refine) {
    const A = mergeArch(archIn), Ke = K('engine', A.constants), fs = flightState(flight || 'takeoff'), w = [];
    /* Operating point. arch.W2, rpms and T4 are sea-level-static take-off values. Elsewhere the engine runs at the
       same corrected (non-dimensional) point: rpm ~ sqrt(theta), W2 ~ delta/sqrt(theta), T4 ~ theta, capped at
       100% physical speed and the take-off T4 (above the "theta break" corrected speed falls instead). */
    const theta = fs.Tt / 288.15, delta = fs.Pt / 101325;
    if (A.W2 == null || A.W2 === 'auto') {
      const face = (A.stages.fan | 0) > 0 ? Object.assign({}, BLADE_DEFAULTS.fan, A.fan) : Object.assign({}, BLADE_DEFAULTS.compressor, A.hpcStage);
      A.W2 = massFlowParameter(A.faceMach, 1.4, CONSTANTS.gas.R) * 101325 * Math.PI * (sq(face.tipR) - sq(face.hubR)) / Math.sqrt(288.15);
    }
    const Nc = fs.Nc != null ? fs.Nc : Math.min(1, Ke.NphysMax / Math.sqrt(theta));
    const rpmScale = Math.sqrt(theta) * Nc;
    const W2op = A.W2 * delta / Math.sqrt(theta) * Math.pow(Nc, Ke.flowSpeedExp);
    const T4op = fs.T4 != null ? fs.T4 : Math.min(A.T4, A.T4 * theta * Nc * Nc);
    A.fan = Object.assign({}, A.fan, { rpm: (A.fan.rpm != null ? A.fan.rpm : BLADE_DEFAULTS.fan.rpm) * rpmScale });
    A.N2 = A.N2 * rpmScale; if (A.ipRpm) A.ipRpm *= rpmScale;
    A.W2 = W2op; A.T4 = T4op;
    if (Nc < 0.999) w.push(`Ram heating (inlet total temperature ${fmt(fs.Tt)} K) holds the shafts at their physical speed limit: corrected speed falls to ${fmt(Nc * 100)}% (the "theta break").`);
    const st = A.stages, nFan = Math.max(0, st.fan | 0), nBoost = Math.max(0, st.booster | 0), nHPC = Math.max(1, st.hpc | 0);
    const BPR = A.spools === 1 && nFan === 0 ? 0 : A.bypassRatio;
    /* inlet */
    const inl = inlet(Object.assign({ massFlow: A.W2 }, A.inlet), fs);
    const T2 = fs.Tt, P2 = fs.Pt * inl.recovery;
    /* fan */
    const fanRpm = A.fan.rpm != null ? A.fan.rpm : BLADE_DEFAULTS.fan.rpm;
    const lpRpm = A.spools === 1 ? A.N2 : A.gearedFan ? fanRpm * A.gearRatio : fanRpm;
    let fanCard = null, fanRes = null, FPR = 1.02, FPRroot = 1.02, eFan = 0.9, eFanRoot = 0.9;
    if (nFan > 0) {
      fanRes = bladeRow(Object.assign({}, A.fan, { kind: 'fan', Tt: T2, Pt: P2, massFlow: A.W2, rpm: A.spools === 1 ? A.N2 : fanRpm, constants: A.constants }));
      const s = fanRes.stage;
      /* multi-stage fans: repeat the stage (same work), pressure ratio from the stacked temperatures */
      const stack = (pr1, e) => { let T = T2, pr = 1; const dT = s.dT; for (let i = 0; i < nFan; i++) { const cp = cpGas(T + dT / 2), g = cp / (cp - CONSTANTS.gas.R); pr *= i === 0 ? pr1 : Math.pow(1 + e * dT / T, g / (g - 1)); T += dT; } return pr; };
      FPR = stack(s.PRbypass, s.eta); FPRroot = stack(s.PRcore, s.eta);
      eFan = s.etaPolyBypass; eFanRoot = s.etaPolyCore;
      if (A.spools === 1) { eFan -= Ke.singleSpoolEtaPenalty; eFanRoot -= Ke.singleSpoolEtaPenalty; }
      fanCard = { kind: 'fan', spool: A.spools === 1 ? 'single' : 'LP', stages: nFan, rpm: A.spools === 1 ? A.N2 : fanRpm, PR: FPR, PRcore: FPRroot, etaPoly: eFan, etaPolyCore: eFanRoot, stallMargin: s.stallMargin, stallRisk: s.stallRisk, MrelTip: s.MrelTip, Utip: s.Utip, tipR: fanRes.design.tipR, hubTip: fanRes.design.hubR / fanRes.design.tipR, flags: fanRes.flags, warnings: fanRes.model.warnings };
    }
    /* booster / IP compressor */
    const T21 = T2 * Math.pow(FPRroot, 0.2857 / Math.max(0.5, eFanRoot)), P21 = P2 * FPRroot;
    let BoostPR = 1, eBoost = 0.9, boostCard = null, T24 = T21, dhBoost = 0;
    if (nBoost > 0) {
      const bRpm = A.spools === 3 ? (A.ipRpm || A.N2 * 0.7) : A.spools === 1 ? A.N2 : lpRpm;
      const cm = compressorMap({ stage: Object.assign({ kind: 'compressor', hubR: 0.42, tipR: 0.52 }, A.boosterStage, { rpm: bRpm, Tt: T21, Pt: P21, constants: A.constants }), nStages: nBoost, constants: A.constants });
      BoostPR = cm.PR; eBoost = cm.etaPoly; T24 = cm.Tt_out; dhBoost = cm.stages.reduce((a, x) => a + x.dT * cpGas(x.Tin), 0);
      if (A.spools === 3) eBoost += Ke.threeSpoolBonus;
      boostCard = { kind: 'compressor', name: A.spools === 3 ? 'IP compressor' : 'booster', spool: A.spools === 3 ? 'IP' : A.spools === 1 ? 'single' : 'LP', stages: nBoost, rpm: bRpm, PR: BoostPR, etaPoly: eBoost, stallMargin: cm.stage.stage.stallMargin, stallRisk: cm.stage.stage.stallRisk, surgeMarginMin: Math.min(...cm.map.workingLine.map(p => p.surgeMargin)), MrelTip: cm.stage.stage.MrelTip, flags: cm.stage.flags, warnings: cm.model.warnings };
    }
    /* HP compressor */
    const T25 = T24, P25 = P21 * BoostPR * Ke.piICD;
    const cen = A.lastStageCentrifugal ? Object.assign({ rpm: A.N2 }, A.centrifugal) : null;
    const hcm = compressorMap({ stage: Object.assign({ kind: 'compressor' }, A.hpcStage, { rpm: A.N2, Tt: T25, Pt: P25, constants: A.constants }), nStages: nHPC, centrifugalLast: cen, constants: A.constants });
    let eHPC = hcm.etaPoly, smHPC = Math.min(hcm.stage.stage.stallMargin, cen ? hcm.centrifugal.stage.stallMargin : 1e9);
    const OPR = FPRroot * BoostPR * Ke.piICD * hcm.PR;
    if (A.spools === 1) { eHPC -= Ke.singleSpoolEtaPenalty; smHPC -= Ke.singleSpoolSMPerPR * Math.max(0, OPR - 6); w.push('Single spool: every compressor stage turns at one speed, so front and rear stages cannot both be at their best; efficiency and part-speed stall margin suffer (approximate penalty).'); }
    if (A.spools === 3) { eHPC += Ke.threeSpoolBonus; smHPC += 2; }
    const hpcCard = { kind: 'compressor', name: 'HP compressor', spool: A.spools === 1 ? 'single' : 'HP', stages: nHPC, rpm: A.N2, PR: hcm.PR, etaPoly: eHPC, stallMargin: smHPC, stallRisk: clamp(1 - smHPC / CONSTANTS.blade.smRef, 0, 1), surgeMarginMin: Math.min(...hcm.map.workingLine.map(p => p.surgeMargin)), centrifugalLastStage: !!cen, MrelTip: hcm.stage.stage.MrelTip, stagePR: hcm.stages.map(s => s.PR), flags: hcm.stage.flags, warnings: hcm.model.warnings };
    /* works for turbine loading (estimates, or exact from a previous cycle pass) */
    const dhHPC = hcm.stages.reduce((a, x) => a + x.dT * cpGas(x.Tin + x.dT / 2), 0);
    const T3est = hcm.Tt_out, P3est = P25 * hcm.PR;
    const coolFrac = A.T4 < Ke.coolT4Start ? 0 : clamp((A.T4 - Ke.coolT4Start) / (Ke.coolT4Ref - Ke.coolT4Start) * Ke.coolFracRef * A.coolingTech, 0, 0.3);
    const dhFanB = fanRes ? fanRes.stage.dh * nFan : 0;
    const dhFanCore = fanRes ? fanRes.sections[0].dh * nFan : 0;
    let dhHPT = refine ? refine.dhHPT : dhHPC / (1 - coolFrac * 0.475 + 0.02);
    let dhLPT = refine ? refine.dhLPT : (BPR * dhFanB + dhFanCore + dhBoost) / (1 + 0.02);
    /* turbines */
    const turb = (name, spool, n, rpm, meanR, dhTot, Tin, extra) => {
      if (n <= 0 || !(dhTot > 1)) {
        if (n <= 0 && dhTot > 5000) w.push(`The ${name} has no stages but must deliver ${fmt(dhTot / 1000)} kJ/kg: add stages.`);
        return { res: null, card: { kind: 'turbine', name, spool, stages: n, rpm, psi: 0, phi: null, reaction: null, etaStage: 0.9, etaPoly: 0.9, dhPerStage: 0, flags: {}, warnings: [] } };
      }
      const span = (extra && extra.span) || (name === 'HPT' ? 0.08 : 0.16);
      const res = bladeRow(Object.assign({ kind: 'turbine', hubR: meanR - span / 2, tipR: meanR + span / 2, Tt: Tin, far: 0.025, flowCoefficient: name === 'HPT' ? 0.55 : 0.85, reaction: name === 'HPT' ? 0.42 : 0.5, material: name === 'HPT' ? 'nickel-sx' : 'nickel-eq' }, extra || {}, { rpm, dh: dhTot / n, constants: A.constants }));
      return { res, card: { kind: 'turbine', name, spool, stages: n, rpm, psi: res.stage.psi, phi: res.stage.phi, reaction: res.stage.reaction, etaStage: res.stage.eta, etaPoly: res.stage.etaPoly, dhPerStage: dhTot / n, Utip: res.stage.Utip, stressRatio: res.stage.stress.ratio, flags: res.flags, warnings: res.model.warnings } };
    };
    const T4 = A.T4, T41est = T4 - 80;
    const nHPT = Math.max(1, st.hpt | 0), nLPT = Math.max(0, st.lpt | 0), nIPT = Math.max(0, st.ipt | 0);
    const hpt = turb('HPT', A.spools === 1 ? 'single' : 'HP', nHPT, A.N2, A.hptMeanR, dhHPT, T41est, A.hpt);
    let eHPT = hpt.card.etaPoly - Ke.hptCoolingPenalty * (coolFrac / Ke.coolFracRef);
    hpt.card.etaPolyCooled = eHPT;
    const T45est = refine ? refine.T45 : T41est - dhHPT / 1200;
    let lpt = null, ipt = null, eLPT = 0.9;
    if (A.spools === 3 && nIPT > 0 && dhBoost > 0) {
      const dhIPT = refine ? refine.dhLPT * (dhBoost / Math.max(1, dhBoost + BPR * dhFanB + dhFanCore)) : dhBoost / 1.02;
      ipt = turb('IPT', 'IP', nIPT, A.ipRpm || A.N2 * 0.7, A.iptMeanR, dhIPT, T45est, A.ipt);
      lpt = turb('LPT', 'LP', Math.max(1, nLPT), lpRpm, A.lptMeanR, dhLPT - dhIPT, T45est - dhIPT / 1200, A.lpt);
      eLPT = lpt && ipt ? (lpt.card.etaPoly * (dhLPT - dhIPT) + ipt.card.etaPoly * dhIPT) / dhLPT : (lpt || ipt).card.etaPoly;
    } else if (nLPT > 0 && dhLPT > 1) {
      lpt = turb('LPT', A.spools === 1 ? 'single' : 'LP', nLPT, lpRpm, A.lptMeanR, dhLPT, T45est, A.lpt);
      eLPT = lpt.card.etaPoly;
    } else if (dhLPT > 5000 && A.spools !== 1) {
      w.push('There is no LP turbine but the fan/booster need power: add LP turbine stages.');
    }
    if (A.spools === 1 && nFan > 0) {
      /* single shaft: all turbine stages drive everything; pool them */
      const all = turb('turbine', 'single', nHPT + nLPT, A.N2, A.hptMeanR, dhHPT + dhLPT, T41est, A.hpt);
      eHPT = all.card.etaPoly - Ke.hptCoolingPenalty * (coolFrac / Ke.coolFracRef); eLPT = all.card.etaPoly;
    }
    let etaMechLP = 0.995;
    if (A.gearedFan) { etaMechLP *= Ke.gearEfficiency; }
    /* combustor (refined with the cycle's T3/P3/W3 on the second pass) */
    const comb = combustor(Object.assign({}, A.combustor, { T3: refine ? refine.T3 : T3est, P3: refine ? refine.P3 : P3est, W3: refine ? refine.W31 : A.W2 / (1 + BPR) * (1 - coolFrac), T4, constants: A.constants }));
    const cards = {
      architecture: { name: A.name, spools: A.spools, gearedFan: A.gearedFan, gearRatio: A.gearedFan ? A.gearRatio : 1, bypassRatio: BPR, mixedExhaust: A.mixedExhaust, stages: Object.assign({}, st), lastStageCentrifugal: A.lastStageCentrifugal },
      cycle: { W2: A.W2, T4, BPR, Nc, theta, delta, rpmScale, N1: fanRpm, N2: A.N2, lpTurbineRpm: lpRpm, coolFrac, etaMechLP, fanTipR: fanRes ? fanRes.design.tipR : 0.5, fanHubTip: fanRes ? fanRes.design.hubR / fanRes.design.tipR : 0.3, hptMeanR: A.hptMeanR, overrides: A.cycle },
      inlet: { kind: 'inlet', type: inl.type, pressureRecovery: inl.recovery, massFlowRatio: inl.massFlowRatio, spillage: inl.spillage, warnings: inl.model.warnings },
      fan: fanCard || { kind: 'fan', stages: 0, PR: FPR, PRcore: FPRroot, etaPoly: eFan, etaPolyCore: eFanRoot, stallMargin: null, stallRisk: 0 },
      booster: boostCard || { kind: 'compressor', name: 'booster', stages: 0, PR: 1, etaPoly: eBoost, stallMargin: null, stallRisk: 0 },
      hpc: hpcCard,
      combustor: { kind: 'combustor', type: comb.type, concept: comb.concept, etaB: comb.etaB, dPoP: comb.dPoP, patternFactor: comb.patternFactor, EINOx: comb.EINOx, lboMargin: comb.lboMargin, residenceTime: comb.residenceTime, linerWallT: comb.linerWallT, coolingAirFraction: comb.coolingAirFraction, warnings: comb.model.warnings, design: Object.assign({}, A.combustor) },
      hpt: Object.assign(hpt.card, { etaPolyUsed: eHPT }),
      ipt: ipt ? ipt.card : null,
      lpt: lpt ? Object.assign(lpt.card, { etaPolyUsed: eLPT }) : { kind: 'turbine', name: 'LPT', stages: 0, etaPoly: eLPT, etaPolyUsed: eLPT },
      nozzle: { mixed: !!A.mixedExhaust, core: nozzleCard(A.mixedExhaust ? A.nozzle.mixed : A.nozzle.core), bypass: A.mixedExhaust ? null : nozzleCard(A.nozzle.bypass) },
      warnings: w,
      _detail: { fan: fanRes, hpc: hcm, combustor: comb, hpt: hpt.res, lpt: lpt && lpt.res, ipt: ipt && ipt.res }
    };
    return cards;
  }
  function nozzleCard(nd) { nd = Object.assign({}, NOZZLE_DEFAULTS, { points: 0 }, nd || {}); return { kind: 'nozzle', type: nd.type, Ae_At: nd.type === 'cd' ? nd.AeAt : 1, Cfg: null, Cv: CONSTANTS.nozzle.cvFriction, design: nd }; }

  /* ------------------------------------------------------------------ the cycle-core adapter
     engineFromCards(cards, flight, core) maps component cards onto a whole-engine core.
     core must offer design(params, cond) -> { p, st, perf, ok, cyc } (cycle-fallback.js / window.JetPhysics).
     Keep this the only place that knows the core's parameter names, so another core can be swapped in. */
  function getCore(core) {
    if (core) return core;
    if (root && root.JetPhysics) return root.JetPhysics;
    if (typeof require === 'function') { try { return require('./cycle-fallback.js'); } catch (e) { /* fallthrough */ } }
    throw new Error('ShapeLabPhysics.engineFromCards needs a cycle core: load cycle-fallback.js (window.JetPhysics) first.');
  }
  function cardsToCycleParams(cards) {
    const c = cards.cycle, f = cards.fan, b = cards.booster, h = cards.hpc;
    const BPR = Math.max(0.001, c.BPR);
    const coolNGV = c.coolFrac * 0.525, coolRotor = c.coolFrac * 0.475;
    const p = {
      W2: c.W2, BPR, FPR: Math.max(1.02, f.PR), FPRroot: Math.max(1.02, f.PRcore), BoostPR: Math.max(1, b.PR),
      OPR: Math.max(1.02, f.PRcore) * Math.max(1, b.PR) * CONSTANTS.engine.piICD * h.PR,
      T4: c.T4, eFan: f.etaPoly, eFanRoot: f.etaPolyCore, eBooster: b.etaPoly, eHPC: h.etaPoly,
      eHPT: cards.hpt.etaPolyUsed, eLPT: cards.lpt.etaPolyUsed,
      piInlet: cards.inlet.pressureRecovery, piBurner: 1 - cards.combustor.dPoP, etaBurner: cards.combustor.etaB,
      piICD: CONSTANTS.engine.piICD, coolNGV, coolRotor, etaMechLP: c.etaMechLP,
      cvCore: 1, cvBypass: 1,                 // nozzle losses applied afterwards through Cfg
      N1des: c.N1, N2des: c.N2, fanTipR: c.fanTipR, fanHubTip: c.fanHubTip, hptMeanR: c.hptMeanR, hptStages: cards.hpt.stages
    };
    if (c.BPR < 0.01) p.piBypass = 1;
    return Object.assign(p, c.overrides || {});
  }
  function engineFromCards(cards, flight, core) {
    const t0 = now();
    const J = getCore(core), fs = flightState(flight || 'takeoff'), w = [].concat(cards.warnings || []);
    const params = cardsToCycleParams(cards);
    const cond = { id: fs.id || 'custom', alt: fs.alt || 0, M: fs.M || 0, dT: fs.dT || 0 };
    /* component cards that cannot work stop here, with the reason in plain words */
    const why0 = cardProblem(cards);
    if (why0) return stubResult(cards, params, why0, w, t0);
    const d = J.design(params, cond);
    const pf = d.perf, s = d.st, p0 = s['0'].P;
    const feasible = !!(d.ok && pf.F > 0 && pf.nprCore > 1.05 && isFinite(pf.F));
    const why = feasible ? null : (!d.ok || !(pf.nprCore > 1.05)) ? 'The core runs out of energy: the turbines cannot drive this fan and compressor and still leave pressure for the core jet.' : 'Net thrust is not positive at this flight condition.';
    /* ideal (fully expanded) jet velocity of each stream, then the nozzle's Cfg at its own NPR */
    const R = CONSTANTS.gas.R;
    const vIdeal = (Tt, Pt, f) => { const g = gammaGas(Tt * 0.85, f), cp = g * R / (g - 1); return Math.sqrt(Math.max(0, 2 * cp * Tt * (1 - Math.pow(p0 / Pt, (g - 1) / g)))); };
    const streams = [];
    if (cards.nozzle.mixed) {
      const W8 = s['8'].W, W18 = s['18'].W, Wm = W8 + W18, fm = s['8'].f * W8 / Wm;
      const hm = (W8 * hGas(s['8'].T, s['8'].f) + W18 * hGas(s['18'].T, 0)) / Wm, Tm = TofH(hm, fm, s['8'].T);
      const Pm = Math.exp((W8 * Math.log(s['8'].P) + W18 * Math.log(s['18'].P)) / Wm) * CONSTANTS.engine.mixerLoss;
      const ratio = s['8'].P / s['18'].P;
      if (ratio < 0.75 || ratio > 1.35) w.push(`Mixer total-pressure ratio core/bypass = ${fmt(ratio)}: a real mixer needs the two streams near equal static pressure (ratio about 1); rematch fan pressure ratio or bypass ratio.`);
      streams.push({ name: 'mixed', W: Wm, Tt: Tm, Pt: Pm, f: fm, card: cards.nozzle.core });
    } else {
      streams.push({ name: 'core', W: s['8'].W, Tt: s['8'].T, Pt: s['8'].P, f: s['8'].f, card: cards.nozzle.core });
      if (cards.cycle.BPR >= 0.01) streams.push({ name: 'bypass', W: s['18'].W, Tt: s['18'].T, Pt: s['18'].P, f: 0, card: cards.nozzle.bypass });
    }
    let Fg = 0, FgIdeal = 0;
    const nozzles = streams.map(st => {
      const NPR = st.Pt / p0, Vi = vIdeal(st.Tt, st.Pt, st.f), Fi = st.W * Vi;
      const nz = nozzle(Object.assign({}, st.card.design, { Tt: st.Tt, far: st.f, points: 0 }), NPR, { p: p0, T: s['0'].T });
      const Cfg = isFinite(nz.Cfg) ? nz.Cfg : 0.98;
      st.card.Cfg = Cfg; st.card.NPR = NPR; st.card.regime = nz.regime;
      Fg += Cfg * Fi; FgIdeal += Fi;
      return { stream: st.name, NPR, Cfg, regime: nz.regime, regimeText: nz.regimeText, Fg: Cfg * Fi, Fg_ideal: Fi, Videal: Vi, W: st.W, Tt: st.Tt, designNPR: nz.designNPR, shockCells: nz.shockCells, warnings: nz.model.warnings };
    });
    const F = Fg - pf.ram, Wf = pf.Wf, TSFC = Wf / F;
    if (feasible && pf.T4 > 2000) w.push('T4 above about 2,000 K: beyond today\'s turbine materials and cooling.');
    if (cards.hpt.psi > CONSTANTS.blade.turbineOverloadPsi) w.push(`HP turbine stage loading ${fmt(cards.hpt.psi)} is too high: add a stage or spin faster.`);
    if (cards.lpt && cards.lpt.psi > CONSTANTS.blade.turbineOverloadPsi) w.push(`LP turbine stage loading ${fmt(cards.lpt.psi)} is too high: add stages, a bigger radius or a gearbox.`);
    const stations = {};
    for (const k of Object.keys(s)) stations[k] = { T: s[k].T, P: s[k].P, W: s[k].W, far: s[k].f };
    return {
      feasible, why, thrust_N: feasible ? F : 0, thrustCycle_N: pf.F, Fg, Fg_ideal: FgIdeal, ramDrag_N: pf.ram,
      fuelFlow_kgps: Wf, TSFC: feasible ? TSFC : NaN, TSFC_gPerkNs: feasible ? TSFC * 1e6 : NaN, TSFC_lbPerLbfh: feasible ? TSFC * 3600 * 9.80665 : NaN,
      specificThrust: feasible ? F / pf.W2 : 0, BPR: pf.bpr, FPR: pf.fpr, OPR: pf.opr, W2: pf.W2,
      T2: s['2'].T, T3: s['3'].T, P3: s['3'].P, T4: pf.T4, T41: pf.T41, T45: pf.T45, EGT: pf.egt,
      etaThermal: pf.etaThermal, etaPropulsive: pf.etaProp, etaOverall: pf.etaOverall,
      dhHPT: d.cyc.dhHPT, dhLPT: d.cyc.dhLPT, W31: d.cyc.W31,
      nozzles, stations, params, cards, warnings: w, evalMs: now() - t0,
      model: model('Component cards -> 0-D design-point cycle (cycle-fallback.js)', [
        'Each evaluation is a design-point calculation at the chosen flight condition: cards are fixed numbers, not maps',
        'Separate-flow two-spool cycle with real-gas properties; three-spool and single-spool are mapped onto it (IP lumped with LP; single spool lumps all stages)',
        'Mixed exhaust: ideal mixing of the two streams (mass-weighted enthalpy, log-averaged total pressure, about 1% mixer loss)',
        'Gross thrust = sum of nozzle Cfg x ideal fully expanded thrust; no installation drag, no afterburner',
        'Turbine efficiencies come from stage loading (Soderberg / Smith), with a cooling-air penalty that scales with T4'
      ], { T4: [900, 2100], OPR: [2, 70], BPR: [0, 20], M0: [0, 2.5] }, w)
    };
  }
  function cardProblem(c) {
    const ok = v => typeof v === 'number' && isFinite(v);
    if (c.fan.stages > 0 && c.fan.flags && c.fan.flags.inletChoke) return 'The fan annulus is too small for this mass flow: the fan face chokes (axial Mach 1). Enlarge the fan, lower the hub-tip ratio or reduce the flow.';
    if (c.fan.stages > 0 && (!ok(c.fan.PR) || c.fan.PR <= 1.0001 || !ok(c.fan.etaPoly) || !ok(c.fan.etaPolyCore))) return 'The fan does no useful work at this setting: the flow meets the blades so steeply that they windmill (or the annulus chokes). Re-shape the blades or change speed.';
    if (c.booster.stages > 0 && (!ok(c.booster.PR) || c.booster.PR <= 1.0001 || !ok(c.booster.etaPoly))) return 'The booster / IP compressor does no useful work at this setting: its blades windmill. Re-shape them or change speed.';
    if (!ok(c.hpc.PR) || c.hpc.PR <= 1.0001 || !ok(c.hpc.etaPoly)) return 'The HP compressor does no useful work at this setting: its blades windmill. Re-shape them or change speed.';
    if (!ok(c.hpt.etaPolyUsed) || c.hpt.etaPolyUsed <= 0.3) return `The HP turbine cannot deliver that much work in ${c.hpt.stages} stage(s) at this blade speed: add a stage or spin faster.`;
    if (!ok(c.lpt.etaPolyUsed) || c.lpt.etaPolyUsed <= 0.3) return `The LP turbine cannot deliver that much work in ${c.lpt.stages} stage(s) at this blade speed: add stages, a bigger radius or a gearbox.`;
    if (!ok(c.combustor.etaB) || c.combustor.etaB < 0.5) return 'The combustor cannot hold a flame here (efficiency below 50%): too little pressure or far too much flow for its size.';
    if (!ok(c.inlet.pressureRecovery) || c.inlet.pressureRecovery <= 0) return 'The intake cannot deliver air at this condition.';
    return null;
  }
  function stubResult(cards, params, why, w, t0) {
    return {
      feasible: false, why, thrust_N: 0, thrustCycle_N: NaN, Fg: NaN, Fg_ideal: NaN, ramDrag_N: NaN, fuelFlow_kgps: NaN, TSFC: NaN, TSFC_gPerkNs: NaN, TSFC_lbPerLbfh: NaN,
      specificThrust: 0, BPR: params.BPR, FPR: params.FPR, OPR: params.OPR, W2: params.W2, T2: NaN, T3: NaN, P3: NaN, T4: params.T4, T41: NaN, T45: NaN, EGT: NaN,
      etaThermal: NaN, etaPropulsive: NaN, etaOverall: NaN, dhHPT: NaN, dhLPT: NaN, W31: NaN, nozzles: [], stations: {}, params, cards, warnings: w.concat([why]), evalMs: now() - t0,
      model: model('Component cards -> 0-D design-point cycle (not run: a component card is unworkable)', [], {}, w.concat([why]))
    };
  }
  const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

  /* whole-engine evaluation: cards -> cycle -> refine turbine/combustor cards with the cycle's works -> cycle */
  function engine(arch, flight, core) {
    const t0 = now(), fs = flightState(flight || 'takeoff');
    const c1 = buildCards(arch, fs);
    const r1 = engineFromCards(c1, fs, core);
    if (!r1.feasible) { r1.evalMs = now() - t0; return r1; }
    const c2 = buildCards(arch, fs, { dhHPT: r1.dhHPT, dhLPT: r1.dhLPT, T3: r1.T3, P3: r1.P3, W31: r1.W31, T45: r1.T45 });
    const r2 = engineFromCards(c2, fs, core);
    r2.evalMs = now() - t0;
    return r2;
  }

  /* ================================================================== 7. presets (generic, no brand recreations) */
  const PRESETS = {
    'high-bypass-airliner': {
      /* about like a GEnx / Trent 1000-class engine; same size as cycle-fallback BASE */
      name: 'High-bypass airliner', spools: 2, gearedFan: false, bypassRatio: 9, mixedExhaust: false, W2: 1060, T4: 1873.15,
      stages: { fan: 1, booster: 4, hpc: 10, hpt: 2, lpt: 7 }, N2: 10500, hptMeanR: 0.41, lptMeanR: 0.62,
      fan: { rpm: 2800, hubR: 0.423, tipR: 1.41, designPR: 1.55, chord: 0.45, bladeCount: 22, sweepDeg: 15, tipClearance: 0.0015, material: 'composite' },
      boosterStage: { hubR: 0.50, tipR: 0.62, psiDesign: 0.38, flowCoefficient: 0.6, inletSwirlDeg: 20, chord: 0.06, bladeCount: 64 },
      hpcStage: { hubR: 0.30, tipR: 0.38, psiDesign: 0.38, flowCoefficient: 0.6, inletSwirlDeg: 23, chord: 0.045, bladeCount: 54 },
      inlet: { type: 'pitot', contractionRatio: 1.25 },
      combustor: { type: 'annular', concept: 'lean-premix', meanDiameter: 0.8, linerLD: 3.0 },
      nozzle: { core: { type: 'convergent' }, bypass: { type: 'convergent' } }
    },
    'three-spool-airliner': {
      /* about like a Trent-class layout: fan, IP and HP spools each at their own speed; IP turbine 1 stage */
      name: 'Three-spool airliner', spools: 3, gearedFan: false, bypassRatio: 9, mixedExhaust: false, W2: 1060, T4: 1873.15,
      stages: { fan: 1, booster: 6, hpc: 6, hpt: 1, ipt: 1, lpt: 6 }, N2: 10500, ipRpm: 7500, hptMeanR: 0.41, iptMeanR: 0.45, lptMeanR: 0.62,
      fan: { rpm: 2800, hubR: 0.423, tipR: 1.41, designPR: 1.55, chord: 0.45, bladeCount: 22, sweepDeg: 15, tipClearance: 0.0015, material: 'titanium-hollow' },
      boosterStage: { hubR: 0.40, tipR: 0.48, psiDesign: 0.38, flowCoefficient: 0.6, inletSwirlDeg: 23, chord: 0.05, bladeCount: 60 },
      hpcStage: { hubR: 0.30, tipR: 0.38, psiDesign: 0.38, flowCoefficient: 0.6, inletSwirlDeg: 23, chord: 0.045, bladeCount: 54 },
      combustor: { type: 'annular', concept: 'rql', meanDiameter: 0.8, linerLD: 3.0 },
      nozzle: { core: { type: 'convergent' }, bypass: { type: 'convergent' } }
    },
    'geared-airliner': {
      /* about like a 2010s geared turbofan: slow fan, fast LP turbine with few stages */
      name: 'Geared high-bypass airliner', spools: 2, gearedFan: true, gearRatio: 3.0, bypassRatio: 12, mixedExhaust: false, W2: 600, T4: 1900,
      stages: { fan: 1, booster: 3, hpc: 8, hpt: 2, lpt: 3 }, N2: 20000, hptMeanR: 0.23, lptMeanR: 0.36,
      fan: { rpm: 3200, hubR: 0.30, tipR: 1.03, designPR: 1.42, chord: 0.30, bladeCount: 20, sweepDeg: 15, tipClearance: 0.0012, material: 'titanium-hollow' },
      boosterStage: { hubR: 0.27, tipR: 0.33, psiDesign: 0.40, flowCoefficient: 0.6, inletSwirlDeg: 20, chord: 0.04, bladeCount: 60 },
      hpcStage: { hubR: 0.17, tipR: 0.215, psiDesign: 0.38, flowCoefficient: 0.6, inletSwirlDeg: 23, chord: 0.028, bladeCount: 54, tipClearance: 0.0003 },
      hpt: { span: 0.05 }, lpt: { span: 0.12 },
      combustor: { type: 'annular', concept: 'rql', meanDiameter: 0.55 },
      nozzle: { core: { type: 'convergent' }, bypass: { type: 'convergent' } }
    },
    'low-bypass-fighter': {
      /* about like an F100 / EJ200-class core, dry (no afterburner): mixed exhaust, CD nozzle */
      name: 'Low-bypass fighter (mixed, CD nozzle)', spools: 2, gearedFan: false, bypassRatio: 0.7, mixedExhaust: true, W2: 110, T4: 1850,
      stages: { fan: 3, booster: 0, hpc: 9, hpt: 1, lpt: 1 }, N2: 15000, hptMeanR: 0.32, lptMeanR: 0.33,
      fan: { rpm: 10000, hubR: 0.16, tipR: 0.44, designPR: 1.58, chord: 0.10, bladeCount: 30, sweepDeg: 0, tipClearance: 0.0006, material: 'titanium', vortexExponent: -0.8 },
      hpcStage: { hubR: 0.20, tipR: 0.26, psiDesign: 0.36, flowCoefficient: 0.55, inletSwirlDeg: 23, chord: 0.035, bladeCount: 50 },
      hpt: { span: 0.05 }, lpt: { span: 0.09 },
      inlet: { type: 'ramp', ramps: [8, 6], designMach: 2.0 },
      combustor: { type: 'annular', concept: 'conventional', meanDiameter: 0.5, linerLD: 2.5 },
      nozzle: { mixed: { type: 'cd', AeAt: 1.3, divergentHalfAngleDeg: 8 } }
    },
    'business-jet': {
      /* about like a 30 kN business-jet turbofan with an axial + centrifugal HP compressor */
      name: 'Business jet', spools: 2, gearedFan: false, bypassRatio: 4.2, mixedExhaust: true, W2: 110, T4: 1600,
      stages: { fan: 1, booster: 0, hpc: 5, hpt: 1, lpt: 3 }, N2: 26000, hptMeanR: 0.19, lptMeanR: 0.24, lastStageCentrifugal: true,
      centrifugal: { tipR: 0.18, backsweepDeg: 30, bladeCount: 20, flowCoefficient: 0.25 },
      fan: { rpm: 9800, hubR: 0.16, tipR: 0.46, designPR: 1.7, chord: 0.14, bladeCount: 24, sweepDeg: 10, tipClearance: 0.0006, material: 'titanium' },
      hpcStage: { hubR: 0.12, tipR: 0.165, psiDesign: 0.40, flowCoefficient: 0.6, inletSwirlDeg: 23, chord: 0.025, bladeCount: 40, tipClearance: 0.0003 },
      hpt: { span: 0.04 }, lpt: { span: 0.07 },
      combustor: { type: 'annular', concept: 'conventional', meanDiameter: 0.40, linerLD: 2.5 },
      nozzle: { mixed: { type: 'convergent' } }
    },
    'early-turbojet': {
      /* about like a 1950s axial turbojet (J47 / Avon class): single spool, uncooled turbine, convergent nozzle */
      name: 'Early turbojet', spools: 1, gearedFan: false, bypassRatio: 0, mixedExhaust: false, W2: 45, T4: 1150,
      stages: { fan: 0, booster: 0, hpc: 12, hpt: 1, lpt: 0 }, N2: 7950, hptMeanR: 0.33,
      hpcStage: { hubR: 0.22, tipR: 0.34, psiDesign: 0.30, flowCoefficient: 0.55, inletSwirlDeg: 20, chord: 0.06, bladeCount: 30, tipClearance: 0.0008, material: 'steel' },
      hpt: { span: 0.12, flowCoefficient: 0.7, reaction: 0.4, material: 'nickel-eq' },
      combustor: { type: 'can', concept: 'conventional', nCans: 8, linerLD: 3.5 },
      nozzle: { core: { type: 'convergent' } }
    }
  };
  function preset(id) { const p = PRESETS[id]; if (!p) throw new Error('Unknown preset: ' + id); return clone(p); }

  /* ================================================================== self-test */
  function selfTest(verbose) {
    const out = []; let pass = 0, fail = 0;
    const log = s => { if (verbose) console.log(s); };
    const chk = (name, v, lo, hi) => {
      const ok = isFinite(v) && v >= lo && v <= hi; ok ? pass++ : fail++;
      out.push({ name, v, lo, hi, ok });
      log(`${ok ? 'ok  ' : 'FAIL'}  ${name.padEnd(74)} ${(isFinite(v) ? (Math.abs(v) >= 1000 ? v.toFixed(0) : v.toPrecision(5)) : String(v)).padStart(10)}   [${lo}, ${hi}]`);
    };
    const near = (name, v, ref, tol) => chk(name, v, ref - tol, ref + tol);
    resetConstants();
    log('-- gas dynamics (textbook anchors, Anderson tables)');
    near('A/A* at M = 2', areaRatio(2), 1.6875, 5e-4);
    near('M from A/A* = 1.6875 (supersonic)', machFromAreaRatio(1.6875, true), 2, 1e-4);
    near('M from A/A* = 1.6875 (subsonic)', machFromAreaRatio(1.6875, false), 0.3722, 5e-4);
    near('p/pt at M = 2', p_pt(2), 0.1278, 2e-4);
    const ns = normalShock(2);
    near('normal shock M = 2: pt2/pt1', ns.pt2_pt1, 0.7209, 2e-4);
    near('normal shock M = 2: M2', ns.M2, 0.5774, 2e-4);
    near('normal shock M = 2: p2/p1', ns.p2_p1, 4.5, 1e-6);
    const ob = obliqueShock(2, 10);
    near('oblique shock M = 2, theta = 10 deg: beta (weak)', ob.beta, 39.31, 0.1);
    near('oblique shock M = 2: max deflection (deg)', maxDeflection(2).thetaMax, 22.97, 0.05);
    chk('oblique shock M = 2, theta = 25 deg detaches', obliqueShock(2, 25).detached ? 1 : 0, 1, 1);
    near('Prandtl-Meyer nu(M = 2) (deg)', prandtlMeyer(2), 26.38, 0.02);
    near('inverse Prandtl-Meyer of 26.38 deg', machFromPrandtlMeyer(26.38), 2, 2e-3);

    log('-- blade rows');
    near('Carter: camber 30, beta2\' 30, sigma 1 -> deviation (deg)', carterDeviation(30, 30, 1), 8.7, 0.05);
    near('Carter: doubling solidity divides deviation by sqrt(2)', carterDeviation(30, 30, 1) / carterDeviation(30, 30, 2), Math.SQRT2, 1e-9);
    const fan = bladeRow({ kind: 'fan' });
    chk('modern airliner fan, take-off: tip relative Mach', fan.stage.MrelTip, 1.3, 1.6);
    chk('fan bypass pressure ratio', fan.stage.PRbypass, 1.45, 1.65);
    chk('fan core-side (hub) pressure ratio below bypass', fan.stage.PRbypass - fan.stage.PRcore, 0.02, 0.4);
    chk('fan bypass polytropic efficiency', fan.stage.etaPolyBypass, 0.88, 0.95);
    chk('fan root stress / allowable', fan.stage.stress.ratio, 0.2, 1.0);
    const sweptFan = bladeRow({ kind: 'fan', sweepDeg: 25 });
    chk('25 deg sweep cuts the tip normal Mach and raises fan efficiency', sweptFan.stage.eta - fan.stage.eta, 0.001, 0.05);
    const cs = bladeRow({ kind: 'compressor' });
    chk('reasonable compressor stage: mid-span DF', cs.mid.DF, 0.35, 0.5);
    chk('compressor stage: de Haller W2/W1 (mid)', cs.mid.deHaller, 0.72, 0.85);
    chk('compressor stage: isentropic efficiency', cs.stage.eta, 0.86, 0.93);
    chk('compressor stage: pressure ratio', cs.stage.PR, 1.25, 1.55);
    chk('compressor stage: zero incidence at design (deg, max abs)', Math.max(...cs.sections.map(s => Math.abs(s.incidence))), 0, 0.01);
    chk('compressor stage: stall margin (%)', cs.stage.stallMargin, 10, 30);
    const more = bladeRow({ kind: 'compressor', bladeCount: 70 });
    chk('more blades (54 -> 70) lowers DF', cs.mid.DF - more.mid.DF, 0.01, 0.2);
    const open = bladeRow({ kind: 'compressor', staggerDelta: -4 });
    chk('opening stagger by 4 deg raises incidence (deg)', open.mid.incidence - cs.mid.incidence, 3.5, 4.5);
    chk('... and raises stall risk', open.stage.stallRisk - cs.stage.stallRisk, 0.05, 1);
    const overc = bladeRow({ kind: 'compressor', camberDelta: 6 });
    chk('overcambering by 6 deg raises DF', overc.mid.DF - cs.mid.DF, 0.02, 0.3);
    chk('... and raises stall risk', overc.stage.stallRisk - cs.stage.stallRisk, 0.05, 1);
    const untw = bladeRow({ kind: 'fan', twistFactor: 0 });
    chk('untwisted fan blade: tip incidence positive (deg)', untw.tip.incidence, 3, 40);
    chk('untwisted fan blade: hub incidence negative (deg)', untw.hub.incidence, -60, -3);
    chk('untwisted fan blade: stall risk higher than twisted', untw.stage.stallRisk - fan.stage.stallRisk, 0.05, 1);
    const slow = bladeRow({ kind: 'compressor', designAxialVelocity: bladeRow({ kind: 'compressor' }).stage.Cx, flowCoefficient: 0.5 });
    chk('throttling (phi 0.6 -> 0.5, fixed blades) raises incidence (deg)', slow.mid.incidence, 2, 10);
    const gap = bladeRow({ kind: 'compressor', tipClearance: 0.0016 });
    chk('4x tip clearance costs efficiency (points)', (cs.stage.eta - gap.stage.eta) * 100, 2, 6);
    const ts = bladeRow({ kind: 'turbine', loading: 1.5, flowCoefficient: 0.6 });
    chk('turbine stage psi 1.5, phi 0.6: total-to-total efficiency', ts.stage.eta, 0.90, 0.92);
    const ts2 = bladeRow({ kind: 'turbine', loading: 2.6, flowCoefficient: 0.6 });
    chk('turbine stage efficiency falls with loading (psi 1.5 -> 2.6, points)', (ts.stage.eta - ts2.stage.eta) * 100, 1, 8);
    chk('turbine mid rotor Zweifel coefficient', ts.mid.zweifelRotor, 0.6, 1.2);
    const cm = compressorMap({ stage: {}, nStages: 10 });
    chk('10-stage HPC from the default stage: overall PR', cm.PR, 10, 25);
    chk('10-stage HPC: polytropic efficiency', cm.etaPoly, 0.88, 0.93);
    chk('compressor map: 5 speed lines, surge line above working line at design', cm.map.speedLines.length === 5 && cm.map.workingLine.find(p => p.N === 1).surgeMargin > 0 ? 1 : 0, 1, 1);
    const cm14 = compressorMap({ stage: {}, nStages: 14 }), cm6 = compressorMap({ stage: {}, nStages: 6 });
    chk('more stages, more pressure ratio (14 vs 6 stages)', cm14.PR / cm6.PR, 2, 6);
    chk('long machine loses more surge margin at 70% speed (points, 6 vs 14 stages)', cm6.map.workingLine[0].surgeMargin - cm14.map.workingLine[0].surgeMargin, 3, 40);

    log('-- inlets');
    const pit = inlet({ type: 'pitot' }, { M: 0.8, alt: 10668 });
    chk('pitot intake at cruise: recovery', pit.recovery, 0.995, 0.999);
    const pitTO = inlet({ type: 'pitot', contractionRatio: 1.1 }, 'takeoff');
    chk('thin-lip pitot at take-off loses more than at cruise', pit.recovery - pitTO.recovery, 0.0005, 0.02);
    const pit2 = inlet({ type: 'pitot' }, { M: 2, alt: 11000 });
    near('pitot at M 2: recovery ~ normal shock x subsonic', pit2.recovery / pit2.piSubsonic, 0.7209, 1e-3);
    const r2 = inlet({ type: 'ramp', ramps: [8, 8] }, { M: 2, alt: 11000 });
    chk('two-ramp intake at M 2 beats the pitot', r2.recovery - pit2.recovery, 0.1, 0.3);
    chk('two-ramp intake at M 2 vs MIL-E-5008B (within)', r2.recovery - r2.milSpec, -0.04, 0.04);
    const r2low = inlet({ type: 'ramp', ramps: [8, 8], designMach: 2.0 }, { M: 1.7, alt: 11000 });
    chk('below design Mach the ramp intake spills (MFR max)', r2low.massFlowRatioMax, 0.7, 0.99);

    log('-- nozzles');
    const ideal = nozzle({ type: 'cd', AeAt: 1.6875 }, 7.824);
    near('C-D nozzle Ae/At 1.6875: design NPR', ideal.designNPR, 7.824, 0.01);
    chk('... at NPR 7.82 the regime is ideally expanded', ideal.regime === 'ideal' ? 1 : 0, 1, 1);
    near('... exit Mach', ideal.Me, 2, 1e-3);
    const sh = nozzle({ type: 'cd', AeAt: 2 }, 1.5);
    chk('C-D Ae/At 2 at NPR 1.5: normal shock inside the divergent section', sh.regime === 'shock-in-divergent' ? 1 : 0, 1, 1);
    chk('... shock sits between throat and exit (A/At)', sh.shock.areaRatio, 1, 2);
    chk('... distribution has 60 points, M = 1 near the throat', sh.distribution.length === 60 && Math.max(...sh.distribution.map(p => p.M)) > 1 ? 1 : 0, 1, 1);
    const conv8 = nozzle({ type: 'convergent' }, 8), cd8 = nozzle({ type: 'cd', AeAt: 1.6875 }, 8);
    chk('NPR 8: C-D beats convergent (Cfg difference)', cd8.Cfg - conv8.Cfg, 0.01, 0.15);
    const conv2 = nozzle({ type: 'convergent' }, 2), cd2 = nozzle({ type: 'cd', AeAt: 1.6875 }, 2);
    chk('NPR 2: convergent beats an overexpanded C-D (Cfg difference)', conv2.Cfg - cd2.Cfg, 0.01, 0.3);
    chk('convergent nozzle NPR 1.5: unchoked', nozzle({ type: 'convergent' }, 1.5).regime === 'unchoked' ? 1 : 0, 1, 1);
    chk('convergent nozzle, NPR 4: shock-cell spacing / Dj (= 1.31 sqrt(Mj^2-1))', conv8.shockCells && nozzle({ type: 'convergent' }, 4).shockCells.spacing / nozzle({ type: 'convergent' }, 4).shockCells.Dj, 1.0, 1.6);
    const chev = nozzle({ type: 'convergent', chevrons: { count: 12, penetrationDeg: 10 } }, 1.6);
    near('chevrons 12 x 10 deg: thrust penalty (%)', chev.chevrons.thrustPenalty * 100, 0.25, 0.01);
    chk('chevrons: noise benefit (dB)', chev.chevrons.noiseBenefit_dB, 2, 3);

    log('-- combustor');
    const cTO = combustor({});
    chk('combustion efficiency at take-off (%)', cTO.etaB * 100, 99, 100);
    const cAlt = combustor({ P3: 0.4e5, T3: 400, W3: 8 });
    chk('combustion efficiency drops at low P3 (altitude relight-like) (%)', cAlt.etaB * 100, 50, 98.5);
    chk('combustor total pressure loss (dP/P)', cTO.dPoP, 0.03, 0.06);
    chk('pattern factor, annular', cTO.patternFactor, 0.15, 0.35);
    chk('residence time (ms)', cTO.residenceTime * 1e3, 1, 8);
    const nC = combustor({ concept: 'conventional', T3: 800, P3: 2.94e6, W3: 50 });
    chk('EINOx conventional, P3 29 bar, T3 800 K (g/kg)', nC.EINOx, 18, 40);
    const nR = combustor({ concept: 'rql' }), nL = combustor({ concept: 'lean-premix' }), nCv = combustor({ concept: 'conventional' });
    chk('RQL NOx below conventional (ratio)', nR.EINOx / nCv.EINOx, 0.3, 0.8);
    chk('lean premix NOx below conventional (ratio)', nL.EINOx / nCv.EINOx, 0.1, 0.5);
    chk('lean premix: LBO margin thinner than conventional', nCv.lboMargin - nL.lboMargin, 0.1, 100);
    chk('conventional liner needs more cooling air than lean premix', nCv.coolingAirNeeded - nL.coolingAirNeeded, 0.05, 0.4);
    near('combustor(design, state) form matches the merged form', combustor({}, { P3: 3e6, T3: 800, W3: 60 }).EINOx, combustor({ P3: 3e6, T3: 800, W3: 60 }).EINOx, 1e-12);
    chk('far given -> T4 inverts the same energy balance (K)', combustor({ far: combustor({ T4: 1700 }).far }).T4, 1699, 1701);

    log('-- whole engine (cards -> cycle-fallback)');
    let J = null; try { J = getCore(); } catch (e) { /* no core */ }
    if (J) {
      const base = J.design({}, J.CONDS.takeoff);
      const air = engine(preset('high-bypass-airliner'), 'takeoff');
      chk('airliner preset: feasible', air.feasible ? 1 : 0, 1, 1);
      chk('airliner preset: take-off thrust / cycle-fallback baseline', air.thrust_N / base.perf.F, 0.9, 1.1);
      chk('airliner preset: take-off TSFC (g/kN/s)', air.TSFC_gPerkNs, 7, 11);
      chk('airliner preset: OPR', air.OPR, 30, 50);
      chk('airliner preset: EGT (K)', air.EGT, 1000, 1400);
      chk('airliner preset: HPT stage loading psi', air.cards.hpt.psi, 1.0, 2.4);
      chk('airliner preset: LPT stage loading psi', air.cards.lpt.psi, 1.2, 3.0);
      chk('airliner preset: HPT polytropic eta used (cooled)', air.cards.hpt.etaPolyUsed, 0.83, 0.91);
      const airCr = engine(preset('high-bypass-airliner'), 'cruise');
      chk('airliner preset at cruise: TSFC (g/kN/s)', airCr.TSFC_gPerkNs, 13, 19);
      const worse = preset('high-bypass-airliner'); worse.fan.tipClearance = 0.008;
      const aw = engine(worse, 'takeoff');
      chk('bigger fan tip gap lowers fan efficiency (points)', (air.cards.fan.etaPoly - aw.cards.fan.etaPoly) * 100, 0.5, 5);
      chk('... and raises TSFC (%)', (aw.TSFC / air.TSFC - 1) * 100, 0.2, 6);
      const cards = buildCards(preset('high-bypass-airliner'), 'takeoff'); cards.fan.etaPoly -= 0.03;
      const ac = engineFromCards(cards, 'takeoff');
      chk('card override: fan etaPoly -3 points raises TSFC (%)', (ac.TSFC / engineFromCards(buildCards(preset('high-bypass-airliner'), 'takeoff'), 'takeoff').TSFC - 1) * 100, 0.5, 6);
      const moreHPC = preset('high-bypass-airliner'); moreHPC.stages.hpc = 12;
      chk('two more HPC stages raise OPR', engine(moreHPC, 'takeoff').OPR - air.OPR, 3, 30);
      const fewLPT = preset('high-bypass-airliner'); fewLPT.stages.lpt = 4;
      const fl = engine(fewLPT, 'takeoff');
      chk('fewer LPT stages (7 -> 4): higher loading, lower LPT efficiency', air.cards.lpt.etaPolyUsed - fl.cards.lpt.etaPolyUsed, 0.005, 0.1);
      const tsp = engine(preset('three-spool-airliner'), 'takeoff');
      chk('three-spool airliner: feasible, thrust within 10% of the two-spool one', tsp.feasible ? tsp.thrust_N / air.thrust_N : 0, 0.9, 1.1);
      chk('three-spool airliner: IP compressor PR (6 stages)', tsp.cards.booster.PR, 4, 9);
      const auto = preset('high-bypass-airliner'); auto.W2 = 'auto';
      chk('W2 auto (fan face Mach 0.6) sizes the airliner airflow (kg/s)', engine(auto, 'takeoff').W2, 950, 1250);
      const ged = engine(preset('geared-airliner'), 'takeoff');
      chk('geared airliner: feasible', ged.feasible ? 1 : 0, 1, 1);
      chk('geared airliner: 3 fast LPT stages, loading psi', ged.cards.lpt.psi, 1.0, 2.6);
      chk('geared airliner: cruise TSFC better than direct-drive (ratio)', engine(preset('geared-airliner'), 'cruise').TSFC / airCr.TSFC, 0.85, 1.0);
      const ftr = engine(preset('low-bypass-fighter'), 'takeoff');
      chk('fighter (mixed, CD): feasible, dry take-off thrust (kN)', ftr.feasible ? ftr.thrust_N / 1e3 : 0, 50, 110);
      chk('fighter: specific thrust (N per kg/s)', ftr.specificThrust, 550, 950);
      const fSS = engine(preset('low-bypass-fighter'), 'supersonic');
      chk('fighter at M 2: still feasible with ramp intake', fSS.feasible ? 1 : 0, 1, 1);
      const bj = engine(preset('business-jet'), 'takeoff');
      chk('business jet: feasible, take-off thrust (kN)', bj.feasible ? bj.thrust_N / 1e3 : 0, 20, 45);
      const tj = engine(preset('early-turbojet'), 'takeoff');
      chk('early turbojet: feasible, thrust (kN)', tj.feasible ? tj.thrust_N / 1e3 : 0, 20, 40);
      chk('early turbojet: TSFC (g/kN/s), about 1.0-1.1 lb/lbf/h', tj.TSFC_gPerkNs, 24, 36);
      const ccd = preset('low-bypass-fighter'), ccv = preset('low-bypass-fighter');
      ccv.nozzle.mixed = { type: 'convergent' };
      ccd.nozzle.mixed = { type: 'cd', AeAt: 2.2 };
      const fCD = engine(ccd, 'supersonic'), fCV = engine(ccv, 'supersonic');
      chk('fighter at M 2 (high NPR): CD nozzle gives more thrust than convergent (%)', (fCD.thrust_N / fCV.thrust_N - 1) * 100, 2, 40);
      const sTO = engine(ccd, 'takeoff'), cTO2 = engine(ccv, 'takeoff');
      chk('fighter at take-off (low NPR): a big CD nozzle loses to convergent (%)', (cTO2.thrust_N / sTO.thrust_N - 1) * 100, 0.5, 30);
      const bad = preset('high-bypass-airliner'); bad.bypassRatio = 25;
      const bd = engine(bad, 'takeoff');
      chk('BPR 25 with this core: infeasible, with a reason', !bd.feasible && bd.why ? 1 : 0, 1, 1);
      /* speed */
      const N = 40, t0 = now(); for (let i = 0; i < N; i++) engine(preset('high-bypass-airliner'), 'takeoff');
      chk('one full engine evaluation (ms)', (now() - t0) / N, 0, 5);
      const t1 = now(); for (let i = 0; i < N; i++) bladeRow({ kind: 'fan', camberDelta: i / 10 }); chk('one fan blade-row evaluation (ms)', (now() - t1) / N, 0, 1);
      const t2 = now(); for (let i = 0; i < N; i++) nozzle({ type: 'cd', AeAt: 1.8 }, 2 + i / 10); chk('one nozzle evaluation with 60-point distribution (ms)', (now() - t2) / N, 0, 2);
    } else log('(cycle core not found: engine tests skipped)');

    log('-- model metadata and constants');
    const all = [fan, cs, ts, cm, pit, r2, ideal, cTO];
    chk('every result carries model {name, assumptions, valid, warnings}', all.every(r => r.model && r.model.name && Array.isArray(r.model.assumptions) && r.model.valid && Array.isArray(r.model.warnings)) ? 1 : 0, 1, 1);
    chk('leaving the validity range raises a warning', bladeRow({ kind: 'compressor', sweepDeg: 50 }).model.warnings.some(s => /sweep/.test(s)) ? 1 : 0, 1, 1);
    const df1 = bladeRow({ kind: 'compressor' }).stage.stallMargin;
    const df2 = bladeRow({ kind: 'compressor', constants: { blade: { DFlimit: 0.5 } } }).stage.stallMargin;
    chk('per-call CONSTANTS override changes the result (lower DF limit, less margin)', df1 - df2, 0.5, 30);
    chk('per-call override leaves global CONSTANTS untouched', CONSTANTS.blade.DFlimit, 0.6, 0.6);
    log(`\n${pass} passed, ${fail} failed`);
    return { pass, fail, results: out };
  }

  Object.assign(api, {
    CONSTANTS, DEFAULT_CONSTANTS, setConstants, resetConstants,
    /* gas + atmosphere */
    cpGas, gammaGas, hGas, atmosphere, FLIGHTS, flightState,
    /* 1. gas dynamics */
    isentropic, areaRatio, machFromAreaRatio, machFromPressureRatio, massFlowParameter, T_Tt, p_pt,
    normalShock, obliqueShock, maxDeflection, prandtlMeyer, machFromPrandtlMeyer,
    /* 2. turbomachinery */
    BLADE_DEFAULTS, bladeRow, carterDeviation, diffusionFactor, centrifugalStage, compressorMap,
    /* 3-5 */
    INLET_DEFAULTS, inlet, milSpecRecovery, NOZZLE_DEFAULTS, nozzle, COMBUSTOR_DEFAULTS, combustor,
    /* 6. engine */
    ARCH_DEFAULTS, buildCards, cardsToCycleParams, engineFromCards, engine,
    /* 7. presets */
    PRESETS, preset,
    selfTest
  });
  return api;
});
