/* ============================================================================
   Jet engine knowledge tree: "One Breath" physics model  (reference implementation)
   0-D thermodynamic cycle of a separate-flow, two-spool, high-bypass turbofan.

   Plain JS, no dependencies, pure functions, no globals except the export.
   Browser:  window.JetPhysics      Node:  require('./physics-model.js')
   Self-test:  node physics-model.js        (prints the station table, runs the tests)

   Units are SI throughout: K, Pa, kg/s, J/kg, m/s, N, W.  (The UI converts to deg C,
   "x ambient", kN, rpm, L/s.)

   Stations (ARP 755 style)
     0   free stream (static)         00  free stream (total)
     2   fan face
     13  fan exit, bypass side        18  bypass nozzle exit
     21  fan root exit, core side     24  booster exit      25  HP compressor face
     3   HP compressor exit           4   combustor exit
     41  HP turbine rotor inlet (after vane cooling air has mixed in)
     44  HP turbine rotor exit        45  LP turbine inlet (after blade/disc cooling air)
     5   LP turbine exit              8   core nozzle exit

   What is real here
     - Temperature- and composition-dependent cp (Walsh & Fletcher polynomials for dry air
       and kerosene combustion products), so enthalpy and the entropy function are exact
       integrals, not "cold gamma / hot gamma".
     - Polytropic efficiencies, duct and combustor pressure losses, cooling bleeds returned
       in two places, fuel from the combustor energy balance, both nozzles checked for
       choking, gross thrust = momentum + pressure terms, ram drag.
     - Power balance on each shaft: turbine power x mechanical efficiency = compressor power.
     - Off-design by matching the fixed hardware: both nozzle areas and both turbine flow
       capacities are frozen at the design point and the model solves for the operating
       point that satisfies them (4 equations, 4 unknowns, Newton).
   What is simplified (said out loud in the UI, see physics.md section 2.7)
     - No component maps: polytropic efficiencies are constant along the working line
       except for one labelled part-speed droop term.  No variable vanes, no bleed valves,
       no Reynolds effects, no transients, no installation effects.
     - Shaft speed comes from "work is proportional to blade speed squared".
     - The LP turbine's capacity follows Stodola's ellipse instead of a map.
   ============================================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetPhysics = api;
  if (typeof require === 'function' && typeof module === 'object' && require.main === module) api.selfTest(true);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ------------------------------------------------------------------ gas properties */
  const R = 287.05;                    // J/kg/K. Changes by < 0.1% with fuel-air ratio; held constant.
  const LHV = 43.1e6;                  // J/kg, Jet A-1
  const T_REF = 298.15;                // K, reference for the heating value
  const RHO_FUEL = 800;                // kg/m3 (0.80 kg per litre)
  /* cp in kJ/kg/K as a polynomial in z = T/1000. Valid 200 to 2,000 K.
     cp(mixture) = cpA(T) + f/(1+f) * cpB(T), where f is the fuel-air ratio of the gas. */
  const CA = [0.992313, 0.236688, -1.852148, 6.083152, -8.893933, 7.097112, -3.234725, 0.794571, -0.081873];
  const CB = [-0.718874, 8.747481, -15.863157, 17.254096, -10.233795, 3.081778, -0.361112, -0.003919];
  const pv = (c, z) => { let s = 0; for (let i = c.length - 1; i >= 0; i--) s = s * z + c[i]; return s; };
  const pH = (c, z) => { let s = 0; for (let i = c.length - 1; i >= 0; i--) s = s * z + c[i] / (i + 1); return s * z; };      // integral of cp dz
  const pS = (c, z) => { let s = 0; for (let i = c.length - 1; i >= 1; i--) s = s * z + c[i] / i; return s * z + c[0] * Math.log(z); }; // integral of cp/z dz
  const fr = f => f / (1 + f);
  const cp = (T, f = 0) => 1000 * (pv(CA, T / 1000) + fr(f) * pv(CB, T / 1000));                 // J/kg/K
  const h = (T, f = 0) => 1e6 * (pH(CA, T / 1000) + fr(f) * pH(CB, T / 1000));                   // J/kg (zero at 0 K; only differences matter)
  const phi = (T, f = 0) => 1000 * (pS(CA, T / 1000) + fr(f) * pS(CB, T / 1000));                // J/kg/K, entropy function: ds = dphi - R dlnP
  const gamma = (T, f = 0) => { const c = cp(T, f); return c / (c - R); };
  /* invert h(T) and phi(T) by Newton (cp > 0 so both are monotonic). 4 to 5 iterations. */
  function TofH(hh, f = 0, T = 800) { for (let i = 0; i < 30; i++) { const d = (h(T, f) - hh) / cp(T, f); T -= d; if (Math.abs(d) < 1e-7) break; } return T; }
  function TofPhi(p, f = 0, T = 800) { for (let i = 0; i < 30; i++) { const d = (phi(T, f) - p) * T / cp(T, f); T -= d; if (Math.abs(d) < 1e-7) break; } return T; }

  /* ------------------------------------------------------------------ atmosphere (ISA, to 20 km) */
  function atmosphere(alt_m, dT = 0) {
    const g = 9.80665, L = 0.0065, T0 = 288.15, P0 = 101325;
    let T, P;
    if (alt_m <= 11000) { T = T0 - L * alt_m; P = P0 * Math.pow(T / T0, g / (L * R)); }
    else { T = 216.65; P = 22632.06 * Math.exp(-g * (alt_m - 11000) / (R * 216.65)); }
    return { T: T + dT, P, alt: alt_m, dT };
  }
  const FT = 0.3048;

  /* ------------------------------------------------------------------ component building blocks */
  /* adiabatic compression through pressure ratio pr at polytropic efficiency ep */
  function compress(T1, P1, pr, ep, f = 0) {
    const T2 = TofPhi(phi(T1, f) + R * Math.log(pr) / ep, f, T1 * Math.pow(pr, 0.3));
    return { T: T2, P: P1 * pr, dh: h(T2, f) - h(T1, f) };
  }
  /* adiabatic expansion that extracts specific work dh (J per kg of gas) at polytropic efficiency ep */
  function expand(T1, P1, dh, ep, f) {
    const T2 = TofH(h(T1, f) - dh, f, T1 - dh / 1200);
    const P2 = P1 * Math.exp((phi(T2, f) - phi(T1, f)) / (ep * R));
    return { T: T2, P: P2, pr: P1 / P2 };
  }
  /* total -> static at a given Mach number (used for the flight condition and annulus speeds) */
  function totalFromStatic(Ts, Ps, M, f = 0) {
    if (M <= 0) return { T: Ts, P: Ps, V: 0 };
    const V = M * Math.sqrt(gamma(Ts, f) * R * Ts);
    const Tt = TofH(h(Ts, f) + V * V / 2, f, Ts * (1 + 0.2 * M * M));
    return { T: Tt, P: Ps * Math.exp((phi(Tt, f) - phi(Ts, f)) / R), V };
  }
  /* static state after an isentropic expansion from totals (Tt, Pt) to static pressure ps */
  function expandTo(Tt, Pt, ps, f) {
    const Ts = TofPhi(phi(Tt, f) - R * Math.log(Pt / ps), f, Tt * Math.pow(ps / Pt, 0.26));
    const V = Math.sqrt(Math.max(0, 2 * (h(Tt, f) - h(Ts, f))));
    return { Ts, V, M: V / Math.sqrt(gamma(Ts, f) * R * Ts) };
  }
  /* sonic (throat) state for totals Tt, Pt: solve V = a */
  function sonic(Tt, Pt, f) {
    let Ts = Tt * 2 / (gamma(Tt, f) + 1);
    for (let i = 0; i < 30; i++) {
      const F = 2 * (h(Tt, f) - h(Ts, f)) - gamma(Ts, f) * R * Ts;
      const d = F / (-2 * cp(Ts, f) - gamma(Ts, f) * R); Ts -= d; if (Math.abs(d) < 1e-7) break;
    }
    const ps = Pt * Math.exp((phi(Ts, f) - phi(Tt, f)) / R);
    return { Ts, ps, V: Math.sqrt(gamma(Ts, f) * R * Ts) };
  }
  /* convergent nozzle. Returns the exit state and the mass flow per unit area.
     If Pt < p0 (which only happens inside the solver, on the way to an answer) the flow is
     reported as negative, so Newton sees a smooth, signed residual and can climb back out. */
  function nozzle(Tt, Pt, p0, f, cv = 1) {
    if (Pt < p0) { const e = expandTo(Tt, p0, Pt, f), rho = Pt / (R * e.Ts); return { Ts: Tt, ps: p0, V: 0, Videal: 0, M: 0, choked: false, rho, wPerA: -rho * e.V, prCrit: 1.9, npr: Pt / p0, reversed: true }; }
    const s = sonic(Tt, Pt, f);
    let Ts, ps, V, M, choked;
    if (s.ps > p0) { choked = true; Ts = s.Ts; ps = s.ps; V = s.V; M = 1; }
    else { choked = false; const e = expandTo(Tt, Pt, p0, f); Ts = e.Ts; ps = p0; V = e.V; M = e.M; }
    const rho = ps / (R * Ts);
    return { Ts, ps, V: V * cv, Videal: V, M, choked, rho, wPerA: rho * V, prCrit: Pt / s.ps, npr: Pt / p0 };
  }
  /* Stodola's ellipse: how a multi-stage turbine's flow capacity falls as its pressure ratio falls */
  const stodola = pr => Math.sqrt(Math.max(1e-6, 1 - 1 / (pr * pr)));

  /* ------------------------------------------------------------------ the baseline engine */
  /* A generic ~300 kN engine (GEnx / Trent 1000 size), sized so that the page's existing copy
     stays true: fan about 3 m, more than a tonne of air a second, ~2,600 and ~10,500 rpm,
     bypass ratio 9, pressure ratio 40, ~1,600 deg C at the combustor exit, ~3 L/s of fuel.
     Set W2 to 449 for a 130 kN (LEAP-size) engine: every intensive number stays the same. */
  const BASE = Object.freeze({
    /* design point: sea level, static, ISA, take-off rating */
    W2: 1060,            // kg/s total air
    BPR: 9.0,
    FPR: 1.55,           // fan pressure ratio, bypass side (2 -> 13)
    FPRroot: 1.38,       // fan pressure ratio, core side (2 -> 21)
    BoostPR: 1.70,       // booster (21 -> 24)
    OPR: 40,             // P3 / P2. The HP compressor ratio is whatever makes this true.
    T4: 1873.15,         // K, combustor exit total temperature (1,600 deg C, the number the page already quotes)
    /* polytropic efficiencies */
    eFan: 0.915, eFanRoot: 0.90, eBooster: 0.90, eHPC: 0.895, eHPT: 0.87, eLPT: 0.91,
    /* pressure recoveries / losses (fraction of total pressure kept) */
    piInlet: 0.997, piBypass: 0.985, piICD: 0.985, piBurner: 0.95, piITD: 0.995, piTailpipe: 0.99,
    etaBurner: 0.999, etaMechHP: 0.995, etaMechLP: 0.995,
    /* cooling air, as fractions of HP compressor inlet flow W25, all taken at station 3 */
    coolNGV: 0.105,     // HP turbine vane cooling: rejoins before the rotor, so it does work
    coolRotor: 0.095,    // HP blade, disc and LP turbine cooling: rejoins after the HP rotor
    bleedCabin: 0.0,     // customer bleed, thrown overboard (off by default: test stand)
    powerOfftake: 0,     // W taken from the HP shaft (gearbox, generator)
    cvCore: 0.995, cvBypass: 0.995,
    /* part-speed droop, the one empirical term: e = e_design * (1 - droop * (1 - Nc)^2), Nc = corrected speed / design */
    droop: 0.50,
    /* size and speed anchors for rpm and velocity triangles (illustrative but self-consistent) */
    N1des: 2600, N2des: 10500,           // rpm at the design point
    fanTipR: 1.41, fanHubTip: 0.30,       // m, -
    hptMeanR: 0.41, hptStages: 2,
    /* ratings: combustor exit temperature at each lever detent, K */
    T4climb: 1720, T4cruise: 1500, idleT4overT2: 3.0, N1cMax: 1.06, T4max: 1873.15
  });

  const CONDS = Object.freeze({
    takeoff: { id: 'takeoff', name: 'Take-off, sea level, standing still', alt: 0, M: 0, dT: 0 },
    cruise: { id: 'cruise', name: 'Cruise, 35,000 ft, Mach 0.8', alt: 35000 * FT, M: 0.8, dT: 0 }
  });

  /* ------------------------------------------------------------------ one pass through the engine
     x = { FPR, BPR, piHPC, W2 } is the operating point; T4 is the control.
     ref (optional) = the frozen hardware from the design point, used for the LP work split,
     the efficiency droop and the shaft speeds. Returns every station and every residual. */
  function pass(p, cond, x, T4, ref) {
    const amb = atmosphere(cond.alt, cond.dT || 0);
    const fs = totalFromStatic(amb.T, amb.P, cond.M);
    const st = {};
    const S = (k, T, P, W, f = 0) => (st[k] = { T, P, W, f });
    const W2 = x.W2, W13 = W2 * x.BPR / (1 + x.BPR), W21 = W2 - W13;
    S('0', amb.T, amb.P, W2); S('00', fs.T, fs.P, W2);
    S('2', fs.T, fs.P * p.piInlet, W2);
    const T2 = st['2'].T, P2 = st['2'].P;
    const theta = T2 / 288.15, delta = P2 / 101325;

    /* --- LP compression. Efficiency droop needs the speeds, which need the work: one fixed-point pass is enough,
           so we evaluate with last-known speeds supplied in x (design: 1). */
    const n1c = x.n1c == null ? 1 : x.n1c, n2c = x.n2c == null ? 1 : x.n2c;
    const dr1 = 1 - p.droop * (1 - n1c) * (1 - n1c), dr2 = 1 - p.droop * (1 - n2c) * (1 - n2c);
    const fan = compress(T2, P2, x.FPR, p.eFan * dr1);
    S('13', fan.T, fan.P, W13);
    S('18', fan.T, fan.P * p.piBypass, W13);
    /* core side of the LP shaft: fan root then booster. Off-design, its work keeps a fixed ratio to the
       bypass-side fan work, because both sit on one shaft and work goes as speed squared. */
    let root, boost;
    if (!ref) {
      root = compress(T2, P2, p.FPRroot, p.eFanRoot);
      boost = compress(root.T, root.P, p.BoostPR, p.eBooster);
    } else {
      const dhR = ref.kRoot * fan.dh, dhB = ref.kBoost * fan.dh;
      const Tr = TofH(h(T2) + dhR, 0, T2 + dhR / 1005), Pr = P2 * Math.exp(p.eFanRoot * dr1 * (phi(Tr) - phi(T2)) / R);
      root = { T: Tr, P: Pr, dh: dhR };
      const Tb = TofH(h(Tr) + dhB, 0, Tr + dhB / 1005), Pb = Pr * Math.exp(p.eBooster * dr1 * (phi(Tb) - phi(Tr)) / R);
      boost = { T: Tb, P: Pb, dh: dhB };
    }
    S('21', root.T, root.P, W21); S('24', boost.T, boost.P, W21); S('25', boost.T, boost.P * p.piICD, W21);
    const PlpC = W13 * fan.dh + W21 * (root.dh + boost.dh);

    /* --- HP compressor */
    const hpc = compress(st['25'].T, st['25'].P, x.piHPC, p.eHPC * dr2);
    S('3', hpc.T, hpc.P, W21);
    const PhpC = W21 * hpc.dh;
    const Wngv = p.coolNGV * W21, Wrot = p.coolRotor * W21, Wcab = p.bleedCabin * W21;
    const W31 = W21 - Wngv - Wrot - Wcab;                  // air that goes through the flame tube

    /* --- combustor: energy balance with T-dependent cp, enthalpies referenced to 298 K */
    const T3 = hpc.T, hA = T => h(T) - h(T_REF), hB = T => 1e6 * (pH(CB, T / 1000) - pH(CB, T_REF / 1000));
    const f4 = (hA(T4) - hA(T3)) / (p.etaBurner * LHV - hA(T4) - hB(T4));
    const Wf = f4 * W31, W4 = W31 + Wf;
    S('4', T4, hpc.P * p.piBurner, W4, f4);

    /* --- HP turbine. Vane cooling air mixes in at constant pressure before the rotor. */
    const W41 = W4 + Wngv, f41 = Wf / (W41 - Wf);
    const T41 = TofH((W4 * h(T4, f4) + Wngv * h(T3)) / W41, f41, T4 - 80);
    /* (mixing enthalpies of different compositions: h(T,f) is per kg of mixture, and h is linear in f/(1+f), so the sum is exact) */
    S('41', T41, st['4'].P, W41, f41);
    const dhHPT = (PhpC + p.powerOfftake) / (p.etaMechHP * W41);
    const hpt = expand(T41, st['41'].P, dhHPT, p.eHPT, f41);
    S('44', hpt.T, hpt.P, W41, f41);
    const W45 = W41 + Wrot, f45 = Wf / (W45 - Wf);
    const T45 = TofH((W41 * h(hpt.T, f41) + Wrot * h(T3)) / W45, f45, hpt.T - 40);
    S('45', T45, hpt.P * p.piITD, W45, f45);

    /* --- LP turbine drives the fan and the booster */
    const dhLPT = PlpC / (p.etaMechLP * W45);
    const lpt = expand(T45, st['45'].P, dhLPT, p.eLPT, f45);
    S('5', lpt.T, lpt.P, W45, f45);
    S('8', lpt.T, lpt.P * p.piTailpipe, W45, f45);

    /* --- nozzles */
    const nzC = nozzle(st['8'].T, st['8'].P, amb.P, f45, p.cvCore);
    const nzB = nozzle(st['18'].T, st['18'].P, amb.P, 0, p.cvBypass);

    /* hardware numbers this pass implies (design) or must match (off-design) */
    const hw = {
      A8: W45 / nzC.wPerA, A18: W13 / nzB.wPerA, wA8: nzC.wPerA, wA18: nzB.wPerA, W8: W45, W18: W13,
      Q41: W41 * Math.sqrt(T41) / st['41'].P,
      Q45: W45 * Math.sqrt(T45) / st['45'].P, prLPT: lpt.pr, prHPT: hpt.pr,
      kRoot: root.dh / fan.dh, kBoost: boost.dh / fan.dh,
      dhFan: fan.dh, dhHPC: hpc.dh, theta, T25: st['25'].T
    };
    return { p, cond, amb, fs, st, x, T4, hw, nzC, nzB, Wf, f4, W13, W21, W31, Wngv, Wrot, PlpC, PhpC, dhHPT, dhLPT, hpt, lpt, theta, delta };
  }

  /* thrust, fuel and efficiencies from a completed pass, with the hardware areas A8, A18 */
  function performance(c, hw, ref) {
    const { st, amb, fs, nzC, nzB, Wf, p } = c;
    const V0 = fs.V, W2 = st['2'].W, W8 = st['8'].W, W18 = st['18'].W;
    const A8 = hw.A8, A18 = hw.A18;
    const core = { mom: W8 * nzC.V, pres: A8 * (nzC.ps - amb.P), ram: (W8 - Wf) * V0 };
    const byp = { mom: W18 * nzB.V, pres: A18 * (nzB.ps - amb.P), ram: W18 * V0 };
    core.gross = core.mom + core.pres; byp.gross = byp.mom + byp.pres;
    core.net = core.gross - core.ram; byp.net = byp.gross - byp.ram;
    const Fg = core.gross + byp.gross, ram = core.ram + byp.ram, F = Fg - ram;
    /* effective (fully expanded) jet speeds for the energy accounting */
    const V9e = core.gross / W8, V19e = byp.gross / W18;
    const fuelPower = Wf * LHV;
    const jetKE = 0.5 * W8 * V9e * V9e + 0.5 * W18 * V19e * V19e - 0.5 * (W2) * V0 * V0;   // power given to the air
    const thrustPower = F * V0;
    const ref1 = ref || hw;
    const n1 = Math.sqrt(c.hw.dhFan / ref1.dhFan), n2 = Math.sqrt(c.hw.dhHPC / ref1.dhHPC);    // fraction of design mechanical speed
    const n1c = n1 / Math.sqrt(c.theta / ref1.theta), n2c = n2 / Math.sqrt(c.hw.T25 / ref1.T25);
    const cool = c.Wngv + c.Wrot;
    return {
      F, Fg, ram, core, byp, V0, V9: nzC.V, V19: nzB.V, V9e, V19e,
      Wf, fuelLps: Wf / RHO_FUEL * 1000, far: c.f4,
      tsfc: Wf / F * 1e6,                              // g/(kN s)  (= mg/(N s))
      specThrust: F / W2,                              // N per kg/s
      bpr: c.x.BPR, fpr: c.x.FPR, opr: st['3'].P / st['2'].P, piHPC: c.x.piHPC, piLPC: st['24'].P / st['2'].P,
      W2, W2corr: W2 * Math.sqrt(c.theta) / c.delta,
      T4: c.T4, T41: st['41'].T, T45: st['45'].T, egt: st['45'].T,
      etaThermal: jetKE / fuelPower, etaProp: jetKE > 0 ? thrustPower / jetKE : 0, etaOverall: thrustPower / fuelPower,
      fuelPower, jetKE, thrustPower, wakeKE: jetKE - thrustPower, exhaustHeat: fuelPower - jetKE,
      powerLP: c.PlpC, powerHP: c.PhpC, powerFanBypass: c.W13 * c.hw.dhFan,
      n1, n2, n1c, n2c, N1: p.N1des * n1, N2: p.N2des * n2,
      coreChoked: nzC.choked, bypChoked: nzB.choked, nprCore: nzC.npr, nprByp: nzB.npr, prCritCore: nzC.prCrit, prCritByp: nzB.prCrit,
      M9: nzC.M, M19: nzB.M, Ts9: nzC.Ts, Ts19: nzB.Ts,
      coolFrac: cool / c.W21, velRatio: V19e / V9e
    };
  }

  /* ------------------------------------------------------------------ design point */
  function design(params, cond) {
    const p = Object.assign({}, BASE, params || {}); cond = cond || CONDS.takeoff;
    const piHPC = p.OPR / (p.FPRroot * p.BoostPR * p.piICD);
    const x = { FPR: p.FPR, BPR: p.BPR, piHPC, W2: p.W2, n1c: 1, n2c: 1 };
    const c = pass(p, cond, x, p.T4, null);
    const perf = performance(c, c.hw, null);
    return { p, cond, hw: c.hw, x, st: c.st, perf, cyc: c, ok: isFinite(perf.F) && !c.nzC.reversed && !c.nzB.reversed, iters: 0, design: true };
  }

  /* ------------------------------------------------------------------ off-design: match the fixed hardware
     Unknowns  u = ln[FPR - 1, BPR, piHPC, W2]
     Residuals r1 HP turbine capacity   W41 sqrt(T41)/P41 = Q41
               r2 LP turbine capacity   W45 sqrt(T45)/P45 = Q45 * stodola(pr)/stodola(pr_design)
               r3 core nozzle           W8  = A8  * rho V (choked or not)
               r4 bypass nozzle         W18 = A18 * rho V                                          */
  function offDesign(eng, cond, T4, guess) {
    const p = eng.p, hw = eng.hw;
    let x = Object.assign({}, guess || eng.x);
    const resid = xx => {
      const c = pass(p, cond, xx, T4, hw);
      if (!(c.st['5'].P > 0) || !isFinite(c.st['5'].T)) return null;
      const r = [
        Math.log(c.hw.Q41 / hw.Q41),
        Math.log(c.hw.Q45 / (hw.Q45 * stodola(c.hw.prLPT) / stodola(hw.prLPT))),
        1 - hw.A8 * c.hw.wA8 / c.hw.W8,
        1 - hw.A18 * c.hw.wA18 / c.hw.W18
      ];
      return r.every(isFinite) ? { r, c } : null;
    };
    const toU = xx => [Math.log(xx.FPR - 1), Math.log(xx.BPR), Math.log(xx.piHPC), Math.log(xx.W2)];
    const toX = (u, xx) => Object.assign({}, xx, { FPR: 1 + Math.exp(u[0]), BPR: Math.exp(u[1]), piHPC: Math.exp(u[2]), W2: Math.exp(u[3]) });
    let ok = false, it = 0, c = null, norm = 1;
    for (let outer = 0; outer < 6 && !ok; outer++) {          // outer loop refreshes the speeds used by the droop
      let u = toU(x);
      for (it = 0; it < 40; it++) {
        const R0 = resid(toX(u, x)); if (!R0) break;
        norm = Math.max(...R0.r.map(Math.abs)); c = R0.c;
        if (norm < 1e-9) break;
        const J = [[], [], [], []], e = 1e-6;
        for (let j = 0; j < 4; j++) { const u2 = u.slice(); u2[j] += e; const Rj = resid(toX(u2, x)); if (!Rj) { J.bad = 1; break; } for (let i = 0; i < 4; i++) J[i][j] = (Rj.r[i] - R0.r[i]) / e; }
        if (J.bad) break;
        const du = solve4(J, R0.r.map(v => -v)); if (!du) break;
        /* damped step: never move a log-variable by more than 0.25, back off until the residual is defined */
        let k = Math.min(1, 0.25 / Math.max(1e-12, ...du.map(Math.abs)));
        for (let b = 0; b < 12; b++) { const un = u.map((v, i) => v + k * du[i]); const Rn = resid(toX(un, x)); if (Rn && Math.max(...Rn.r.map(Math.abs)) < norm * (1 + 1e-9) + 1e-12) { u = un; break; } k *= 0.5; if (b === 11) u = u.map((v, i) => v + k * du[i]); }
      }
      x = toX(u, x);
      if (!c || norm > 1e-7) break;
      const perf = performance(c, hw, hw);
      const d1 = Math.abs(perf.n1c - x.n1c), d2 = Math.abs(perf.n2c - x.n2c);
      x.n1c = perf.n1c; x.n2c = perf.n2c;
      if (d1 < 2e-5 && d2 < 2e-5) ok = true;
    }
    if (!c) return { ok: false, p, cond, T4 };
    const c2 = pass(p, cond, x, T4, hw);
    const perf = performance(c2, hw, hw);
    return { p, cond, hw, x, st: c2.st, perf, cyc: c2, ok: ok && norm < 1e-7 && !c2.nzC.reversed && !c2.nzB.reversed, iters: it, resid: norm, T4 };
  }
  function solve4(A, b) {                                  // Gaussian elimination with partial pivoting
    const n = 4, M = A.map((r, i) => r.concat(b[i]));
    for (let i = 0; i < n; i++) {
      let pmax = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[pmax][i])) pmax = k;
      if (Math.abs(M[pmax][i]) < 1e-14) return null; [M[i], M[pmax]] = [M[pmax], M[i]];
      for (let k = i + 1; k < n; k++) { const q = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= q * M[i][j]; }
    }
    const xx = new Array(n);
    for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * xx[j]; xx[i] = s / M[i][i]; }
    return xx;
  }

  /* ------------------------------------------------------------------ the lever and the FADEC
     The lever asks for a combustor exit temperature (a rating); the FADEC then trims it down if a
     limit would be crossed. Detents: 0 idle, 0.60 cruise, 0.85 climb, 1 take-off. */
  function leverT4(p, cond, lever, T2) {
    const idle = p.idleT4overT2 * T2;
    const k = [[0, idle], [0.60, Math.max(idle + 50, p.T4cruise)], [0.85, p.T4climb], [1, p.T4max]];
    const L = Math.min(1, Math.max(0, lever));
    for (let i = 1; i < k.length; i++) if (L <= k[i][0]) { const a = k[i - 1], b = k[i]; return a[1] + (b[1] - a[1]) * (L - a[0]) / (b[0] - a[0]); }
    return p.T4max;
  }
  /* a sweep of operating points for one flight condition, from take-off temperature down to idle.
     Each point starts from the one before (continuation), so Newton takes 2 to 4 steps. */
  function buildTable(eng, cond, n = 49) {
    const amb = atmosphere(cond.alt, cond.dT || 0), T2 = totalFromStatic(amb.T, amb.P, cond.M).T;
    const hi = eng.p.T4max, lo = eng.p.idleT4overT2 * T2;
    const rows = []; let g = null;
    /* walk from the design point to this condition's top temperature first, in small steps of flight condition */
    const steps = 8, d = eng.cond;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, ci = { alt: d.alt + (cond.alt - d.alt) * t, M: d.M + (cond.M - d.M) * t, dT: (d.dT || 0) + ((cond.dT || 0) - (d.dT || 0)) * t };
      const a = atmosphere(ci.alt, ci.dT), T2i = totalFromStatic(a.T, a.P, ci.M).T, T2d = eng.hw.theta * 288.15;
      const r = offDesign(eng, ci, eng.p.T4 * T2i / T2d, g); if (r.ok) g = r.x;       // same corrected point while we travel
    }
    const T4start = eng.p.T4 * T2 / (eng.hw.theta * 288.15);
    const up = [], dn = [];
    let gu = g; for (let T = T4start; T < hi + 1e-6; T += 12.5) { const r = offDesign(eng, cond, Math.min(T, hi), gu); if (!r.ok) break; gu = r.x; up.push(r); }
    { const r = offDesign(eng, cond, hi, gu); if (r.ok && (!up.length || up[up.length - 1].T4 < hi - 1e-6)) up.push(r); }
    let gd = g; const stepDn = (Math.min(T4start, hi) - lo) / (n - 1);
    for (let i = 0; i < n; i++) { const T = Math.min(T4start, hi) - stepDn * i; const r = offDesign(eng, cond, T, gd); if (!r.ok) break; gd = r.x; dn.push(r); }
    dn.reverse().concat(up.filter(r => r.T4 > Math.min(T4start, hi) + 1e-6)).forEach(r => rows.push(r));
    return { eng, cond, rows, T2, T4min: rows[0].T4, T4maxSolved: rows[rows.length - 1].T4 };
  }
  /* operating point for a lever position, with the FADEC's limits applied. Interpolates the table
     for a first guess and then solves exactly. */
  function run(eng, cond, lever, table) {
    table = table || buildTable(eng, cond);
    const rows = table.rows, p = eng.p;
    let T4 = leverT4(p, cond, lever, table.T2), limit = null;
    /* limit 1: corrected fan speed */
    const over = rows.find(r => r.perf.n1c > p.N1cMax);
    if (over) {
      const i = rows.indexOf(over), a = rows[i - 1], b = over;
      const Tlim = a ? a.T4 + (b.T4 - a.T4) * (p.N1cMax - a.perf.n1c) / (b.perf.n1c - a.perf.n1c) : b.T4;
      if (T4 > Tlim) { T4 = Tlim; limit = 'fan speed'; }
    }
    if (T4 >= p.T4max - 1e-9 && !limit) { T4 = p.T4max; limit = lever >= 0.999 ? 'gas temperature' : null; }
    if (T4 < table.T4min) T4 = table.T4min;
    if (T4 > table.T4maxSolved) T4 = table.T4maxSolved;
    let near = rows[0]; for (const r of rows) if (Math.abs(r.T4 - T4) < Math.abs(near.T4 - T4)) near = r;
    const r = Math.abs(near.T4 - T4) < 1e-9 ? near : offDesign(eng, cond, T4, near.x);
    const out = r.ok ? r : near;
    return Object.assign({}, out, { lever, limit });
  }

  /* ------------------------------------------------------------------ views derived from a solved point */
  /* T-s and p-v paths for the core stream, plus the bypass loop. s is per kg of gas, relative to
     the free stream. Each leg is sampled so compression and expansion draw as true curves.
     Leg kinds: ram, compress, burn, mix (cooling air joining: drawn dotted, s per kg falls because
     colder air is added, not because anything ran backwards), expand, jet. */
  function diagram(pt, nSeg = 10) {
    const st = pt.st, s0 = st['0'];
    const sOf = (T, P, f) => phi(T, f) - phi(s0.T, 0) - R * Math.log(P / s0.P);
    const e9 = expandTo(st['8'].T, st['8'].P, Math.min(s0.P, st['8'].P), st['8'].f), e19 = expandTo(st['18'].T, st['18'].P, Math.min(s0.P, st['18'].P), 0);
    const X = Object.assign({}, st, { '9': { T: e9.Ts, P: s0.P, f: st['8'].f }, '19': { T: e19.Ts, P: s0.P, f: 0 } });
    const node = k => ({ k, T: X[k].T, P: X[k].P, f: X[k].f || 0, s: sOf(X[k].T, X[k].P, X[k].f || 0), v: R * X[k].T / X[k].P });
    const mk = (a, b, kind) => {
      const A = node(a), B = node(b), pts = [];
      for (let i = 0; i <= nSeg; i++) {
        const t = i / nSeg, P = Math.exp(Math.log(A.P) + (Math.log(B.P) - Math.log(A.P)) * t);
        const T = (kind === 'burn' || kind === 'mix') ? A.T + (B.T - A.T) * t : A.T * Math.pow(B.T / A.T, t);
        const f = A.f + (B.f - A.f) * t;
        pts.push({ T, P, s: sOf(T, P, f), v: R * T / P });
      }
      return { from: a, to: b, kind, pts };
    };
    const legs = [mk('0', '2', 'ram'), mk('2', '25', 'compress'), mk('25', '3', 'compress'), mk('3', '4', 'burn'), mk('4', '41', 'mix'), mk('41', '44', 'expand'), mk('44', '45', 'mix'), mk('45', '5', 'expand'), mk('5', '9', 'jet')];
    const bypass = [mk('0', '2', 'ram'), mk('2', '13', 'compress'), mk('13', '19', 'jet')];
    return { nodes: ['0', '2', '25', '3', '4', '41', '44', '45', '5', '9'].map(node), legs, bypass, bypassNodes: ['2', '13', '19'].map(node) };
  }
  /* velocity triangles at the fan (chosen span fraction) and at the first HP turbine rotor (mean radius) */
  function triangles(pt, span = 0.7) {
    const p = pt.p, st = pt.st, perf = pt.perf;
    /* fan: axial speed from continuity at the fan face */
    const rt = p.fanTipR, rh = rt * p.fanHubTip, A = Math.PI * (rt * rt - rh * rh);
    const W = st['2'].W, Tt = st['2'].T, Pt = st['2'].P;
    let M = 0.5; for (let i = 0; i < 40; i++) { const g = gamma(Tt), Ts = Tt / (1 + (g - 1) / 2 * M * M), Ps = Pt * Math.pow(Ts / Tt, g / (g - 1)); const Wm = Ps / (R * Ts) * M * Math.sqrt(g * R * Ts) * A; M += (W - Wm) / Wm * 0.5 * M; }
    const g = gamma(Tt), Ts = Tt / (1 + (g - 1) / 2 * M * M), a = Math.sqrt(g * R * Ts), Cx = M * a;
    const r = rh + (rt - rh) * span, om = perf.N1 * 2 * Math.PI / 60, U = om * r, Utip = om * rt;
    const dCt = pt.hw ? (perf.powerFanBypass / pt.cyc.W13) / U : 0;      // Euler: dh = U * dCtheta
    const fan = { r, U, Utip, Cx, Mx: M, a, W1: Math.hypot(Cx, U), beta1: Math.atan2(U, Cx) * 180 / Math.PI, W2: Math.hypot(Cx, U - dCt), beta2: Math.atan2(U - dCt, Cx) * 180 / Math.PI, C2: Math.hypot(Cx, dCt), alpha2: Math.atan2(dCt, Cx) * 180 / Math.PI, dCt, Mrel: Math.hypot(Cx, U) / a, MrelTip: Math.hypot(Cx, Utip) / a, psi: (perf.powerFanBypass / pt.cyc.W13) / (U * U), phi: Cx / U };
    /* HP turbine stage 1: vane exit is choked (M ~ 1) while the engine is above idle */
    const Uh = perf.N2 * 2 * Math.PI / 60 * p.hptMeanR, dh1 = pt.cyc.dhHPT / p.hptStages;
    const T41 = st['41'].T, f41 = st['41'].f, sn = sonic(T41, st['41'].P, f41), C1 = sn.V * 1.02, al1 = 72 * Math.PI / 180;
    const C1t = C1 * Math.sin(al1), C1x = C1 * Math.cos(al1), dCth = dh1 / Uh, C2t = C1t - dCth;
    const hpt = { U: Uh, C1, alpha1: 72, Cx: C1x, W1: Math.hypot(C1x, C1t - Uh), beta1: Math.atan2(C1t - Uh, C1x) * 180 / Math.PI, C2: Math.hypot(C1x, C2t), alpha2: Math.atan2(-C2t, C1x) * 180 / Math.PI, W2: Math.hypot(C1x, C2t - Uh), beta2: Math.atan2(Uh - C2t, C1x) * 180 / Math.PI, dCt: dCth, psi: dh1 / (Uh * Uh), TrelDrop: (C1 * C1 - (C1x * C1x + (C1t - Uh) * (C1t - Uh))) / (2 * cp(T41, f41)) };
    return { fan, hpt };
  }
  /* where the fuel's energy goes, as fractions of fuel power (the Sankey) */
  function energyFlow(pt) {
    const q = pt.perf, P = q.fuelPower;
    const keCore = 0.5 * pt.st['8'].W * q.V9e * q.V9e, keByp = 0.5 * pt.st['18'].W * q.V19e * q.V19e, keIn = 0.5 * pt.st['2'].W * q.V0 * q.V0;
    return {
      fuel: P, shaftHP: q.powerHP, shaftLP: q.powerLP, fanToBypass: q.powerFanBypass,
      jetKE: q.jetKE, thrustPower: q.thrustPower, wakeKE: q.wakeKE, exhaustHeat: q.exhaustHeat,
      keCore, keByp, keIn,
      frac: { thrust: q.thrustPower / P, wake: q.wakeKE / P, heat: q.exhaustHeat / P }
    };
  }
  /* best fan pressure ratio for a given design (minimum TSFC): golden-section search.
     Too high a ratio and the LP turbine cannot drive the fan (the core nozzle would run backwards):
     those designs are scored as worse the further in they are, so the search backs out of them. */
  const withFPR = (params, v) => Object.assign({}, params, { FPR: v, FPRroot: 1 + (v - 1) * 0.7 });
  function feasible(d) { return d.ok && d.perf.F > 0 && d.perf.nprCore > 1.05; }
  function bestFPR(params, cond, lo = 1.12, hi = 2.4) {
    const f = v => { const d = design(withFPR(params, v), cond); return feasible(d) ? d.perf.tsfc : 1e6 * (1 + v); };
    const gr = (Math.sqrt(5) - 1) / 2; let a = lo, b = hi, c = b - gr * (b - a), d = a + gr * (b - a);
    for (let i = 0; i < 44; i++) { if (f(c) < f(d)) b = d; else a = c; c = b - gr * (b - a); d = a + gr * (b - a); }
    return (a + b) / 2;
  }
  /* a what-if engine: a fresh design-point calculation at one flight condition. auto = pick the best fan pressure ratio. */
  function whatIf(params, cond, auto) {
    const q = Object.assign({}, params);
    if (auto) Object.assign(q, withFPR(q, bestFPR(q, cond)));
    const d = design(q, cond);
    return Object.assign(d, { feasible: feasible(d), why: feasible(d) ? null : 'The core runs out of energy: the turbine cannot drive this fan.' });
  }
  /* the parameters that make a design-point calculation reproduce a solved off-design point (the what-if baseline) */
  function asDesign(pt) {
    const s = pt.st, q = pt.perf;
    return Object.assign({}, pt.p, { BPR: q.bpr, FPR: q.fpr, OPR: q.opr, T4: q.T4, W2: q.W2, FPRroot: s['21'].P / s['2'].P, BoostPR: s['24'].P / s['21'].P, droop: 0 });
  }
  /* what the page's six air stops and its temperature knots read at a solved point.
     T in deg C, P as a multiple of outside (ambient static) pressure. */
  function view(pt) {
    const s = pt.st, q = pt.perf, P0 = s['0'].P, C = T => T - 273.15, rel = k => s[k].P / P0;
    const stops = [
      { id: 'inlet', T: C(s['2'].T), P: rel('2') },
      { id: 'fan', T: C(s['13'].T), P: rel('13') },
      { id: 'compressor', T: C(s['3'].T), P: rel('3') },
      { id: 'combustor', T: C(s['4'].T), P: rel('4') },
      { id: 'turbine', T: C(s['5'].T), P: rel('5') },
      { id: 'nozzle', T: C(q.Ts9), P: pt.cyc.nzC.ps / P0, V: q.V9 }
    ];
    /* gas temperature (deg C) at the ten axial knots of CORE_KN in src/02-geom.js, in order */
    const coreKnots = [s['2'].T, s['21'].T, s['25'].T, s['3'].T, s['3'].T, s['4'].T, s['41'].T, s['45'].T, s['5'].T, q.Ts9].map(C);
    const bypassKnots = [C(s['2'].T), C(s['13'].T), C(q.Ts19)];
    return { stops, coreKnots, bypassKnots, outsideC: C(s['0'].T) };
  }
  /* compact, rounded station table for the UI and the tests */
  function table(pt) {
    const P0 = pt.st['0'].P;
    return ['0', '2', '13', '18', '21', '25', '3', '4', '41', '45', '5', '8'].map(k => { const s = pt.st[k]; return { st: k, T: s.T, Tc: s.T - 273.15, P: s.P, Prel: s.P / P0, W: s.W, f: s.f }; });
  }

  /* ------------------------------------------------------------------ self-test */
  function selfTest(verbose) {
    const out = [], log = verbose ? console.log : () => {};
    let pass_ = 0, fail = 0;
    const chk = (name, v, lo, hi, unit = '') => { const ok = v >= lo && v <= hi; ok ? pass_++ : fail++; out.push({ name, v, lo, hi, ok }); log(`${ok ? 'ok  ' : 'FAIL'}  ${name.padEnd(58)} ${(+v).toPrecision(5).padStart(10)} ${unit.padEnd(9)} [${lo}, ${hi}]`); };
    const near = (name, v, t, tol) => chk(name, v, t - tol, t + tol);
    const eng = design();
    const tbTO = buildTable(eng, CONDS.takeoff), tbCR = buildTable(eng, CONDS.cruise);
    const to = run(eng, CONDS.takeoff, 1, tbTO), cr = run(eng, CONDS.cruise, 0.6, tbCR), idle = run(eng, CONDS.takeoff, 0, tbTO);
    const toc = run(eng, CONDS.cruise, 1, tbCR), mid = run(eng, CONDS.takeoff, 0.6, tbTO);
    const show = (title, pt) => {
      log('\n' + title + (pt.limit ? `   (limited by ${pt.limit})` : ''));
      log(' stn      T (K)   T (degC)    P (kPa)   P/P0    W (kg/s)   FAR');
      table(pt).forEach(r => log(` ${r.st.padEnd(4)} ${r.T.toFixed(1).padStart(9)} ${r.Tc.toFixed(0).padStart(9)} ${(r.P / 1000).toFixed(2).padStart(11)} ${r.Prel.toFixed(2).padStart(7)} ${r.W.toFixed(1).padStart(10)}  ${r.f.toFixed(4)}`));
      const q = pt.perf;
      log(` thrust ${(q.F / 1000).toFixed(1)} kN (bypass ${(q.byp.net / q.F * 100).toFixed(0)}%, core ${(q.core.net / q.F * 100).toFixed(0)}%)   gross ${(q.Fg / 1000).toFixed(1)} kN, ram drag ${(q.ram / 1000).toFixed(1)} kN`);
      log(` pressure thrust: core ${(q.core.pres / 1000).toFixed(1)} kN, bypass ${(q.byp.pres / 1000).toFixed(1)} kN   choked: core ${q.coreChoked}, bypass ${q.bypChoked}   NPR core ${q.nprCore.toFixed(2)}, bypass ${q.nprByp.toFixed(2)}`);
      log(` fuel ${q.Wf.toFixed(3)} kg/s (${q.fuelLps.toFixed(2)} L/s)   TSFC ${q.tsfc.toFixed(2)} g/kN/s   specific thrust ${q.specThrust.toFixed(0)} N s/kg`);
      log(` BPR ${q.bpr.toFixed(2)}  FPR ${q.fpr.toFixed(3)}  OPR ${q.opr.toFixed(1)}  T4 ${q.T4.toFixed(0)} K  T41 ${q.T41.toFixed(0)} K  EGT(T45) ${(q.T45 - 273.15).toFixed(0)} degC`);
      log(` V9 ${q.V9.toFixed(0)} m/s  V19 ${q.V19.toFixed(0)} m/s  V0 ${q.V0.toFixed(0)} m/s   N1 ${q.N1.toFixed(0)} rpm (${(q.n1 * 100).toFixed(0)}%)  N2 ${q.N2.toFixed(0)} rpm (${(q.n2 * 100).toFixed(0)}%)`);
      log(` efficiency: thermal ${(q.etaThermal * 100).toFixed(1)}%  propulsive ${(q.etaProp * 100).toFixed(1)}%  overall ${(q.etaOverall * 100).toFixed(1)}%   shaft power LP ${(q.powerLP / 1e6).toFixed(1)} MW, HP ${(q.powerHP / 1e6).toFixed(1)} MW, fuel ${(q.fuelPower / 1e6).toFixed(1)} MW`);
    };
    show('TAKE-OFF  sea level, static, ISA, lever 100', to);
    show('CRUISE    35,000 ft, Mach 0.8, ISA, lever at the Cruise detent', cr);
    show('TOP OF CLIMB  35,000 ft, Mach 0.8, lever 100', toc);
    show('GROUND IDLE  sea level, static, lever 0', idle);
    log('\nTests');
    /* gas model */
    near('cp air 288 K (J/kg/K)', cp(288.15), 1004, 3);
    near('cp air 1000 K', cp(1000), 1141, 3);
    near('cp products f=0.025 1500 K', cp(1500, 0.025), 1268, 6);
    near('gamma air 288 K', gamma(288.15), 1.400, 0.003);
    chk('gamma products 1700 K < 1.31', gamma(1700, 0.025), 1.28, 1.31);
    near('h inverse round trip (K)', TofH(h(1234.5, 0.02), 0.02), 1234.5, 1e-4);
    near('phi inverse round trip (K)', TofPhi(phi(777.7), 0), 777.7, 1e-4);
    near('ISA 35,000 ft T (K)', atmosphere(35000 * FT).T, 218.81, 0.05);
    near('ISA 35,000 ft P (Pa)', atmosphere(35000 * FT).P, 23842, 40);
    /* design point reproduces through the off-design solver */
    near('off-design at design point returns design thrust (ratio)', to.perf.F / eng.perf.F, 1, 1e-6);
    chk('take-off thrust (kN)', to.perf.F / 1000, 295, 330);
    chk('take-off TSFC (g/kN/s)', to.perf.tsfc, 7.3, 8.6);
    chk('take-off fuel (L/s)', to.perf.fuelLps, 2.7, 3.4);
    chk('take-off T3 (degC), copy says about 650', to.st['3'].T - 273.15, 610, 680);
    chk('take-off bypass share of thrust', to.perf.byp.net / to.perf.F, 0.75, 0.90);
    chk('take-off core jet (m/s), copy says about 400', to.perf.V9, 360, 450);
    chk('take-off bypass jet (m/s), copy says under 300', to.perf.V19, 230, 300);
    chk('take-off: neither nozzle choked', (to.perf.coreChoked || to.perf.bypChoked) ? 1 : 0, 0, 0);
    chk('take-off fuel-air ratio', to.perf.far, 0.024, 0.031);
    chk('take-off EGT T45 (degC)', to.perf.T45 - 273.15, 850, 1050);
    near('take-off propulsive efficiency (static = 0)', to.perf.etaProp, 0, 1e-9);
    /* cruise */
    chk('cruise TSFC (g/kN/s)', cr.perf.tsfc, 14.5, 16.2);
    chk('cruise thrust / take-off thrust', cr.perf.F / to.perf.F, 0.12, 0.20);
    chk('cruise T4 (K)', cr.perf.T4, 1480, 1520);
    chk('cruise BPR rises above design', cr.perf.bpr, 9.0, 10.5);
    chk('cruise OPR', cr.perf.opr, 30, 45);
    chk('cruise: bypass nozzle choked', cr.perf.bypChoked ? 1 : 0, 1, 1);
    chk('cruise thermal efficiency', cr.perf.etaThermal, 0.42, 0.54);
    chk('cruise propulsive efficiency', cr.perf.etaProp, 0.70, 0.82);
    chk('cruise overall efficiency', cr.perf.etaOverall, 0.33, 0.40);
    near('overall = thermal x propulsive', cr.perf.etaOverall, cr.perf.etaThermal * cr.perf.etaProp, 1e-9);
    chk('cruise mass flow / take-off mass flow', cr.perf.W2 / to.perf.W2, 0.33, 0.45);
    chk('top of climb limited by fan speed', toc.limit === 'fan speed' ? 1 : 0, 1, 1);
    /* conservation, at every solved point */
    [['take-off', to], ['cruise', cr], ['idle', idle], ['60% static', mid]].forEach(([n, pt]) => {
      const c = pt.cyc, st = pt.st;
      near(n + ': mass balance core (kg/s)', st['8'].W - (st['25'].W + c.Wf - pt.p.bleedCabin * st['25'].W), 0, 1e-6);
      near(n + ': HP shaft power balance (rel)', st['41'].W * (h(st['41'].T, st['41'].f) - h(st['44'].T, st['44'].f)) * pt.p.etaMechHP / c.PhpC, 1, 1e-6);
      near(n + ': LP shaft power balance (rel)', st['45'].W * (h(st['45'].T, st['45'].f) - h(st['5'].T, st['5'].f)) * pt.p.etaMechLP / c.PlpC, 1, 1e-6);
      /* whole-engine first law: fuel heat = rise in total enthalpy of everything that leaves, referenced to 298 K */
      const hr = (T, f) => h(T, f) - h(T_REF, f);
      const eIn = st['2'].W * hr(st['2'].T, 0) + c.Wf * pt.p.etaBurner * LHV, eOut = st['8'].W * hr(st['8'].T, st['8'].f) + st['18'].W * hr(st['18'].T, 0);
      const lost = (1 - pt.p.etaMechHP) * c.PhpC / pt.p.etaMechHP + (1 - pt.p.etaMechLP) * c.PlpC / pt.p.etaMechLP;
      near(n + ': whole-engine energy balance (rel)', (eOut + lost) / eIn, 1, 2e-4);
      chk(n + ': solver converged', pt.ok ? 1 : 0, 1, 1);
    });
    /* behaviour */
    chk('idle thrust / take-off thrust', idle.perf.F / to.perf.F, 0.02, 0.10);
    chk('idle N1 (%)', idle.perf.n1 * 100, 18, 35);
    chk('idle N2 (%)', idle.perf.n2 * 100, 55, 72);
    chk('idle fuel / take-off fuel', idle.perf.Wf / to.perf.Wf, 0.04, 0.12);
    let mono = 1; for (let i = 1; i < tbTO.rows.length; i++) if (!(tbTO.rows[i].perf.F > tbTO.rows[i - 1].perf.F && tbTO.rows[i].perf.n1 > tbTO.rows[i - 1].perf.n1 && tbTO.rows[i].perf.opr > tbTO.rows[i - 1].perf.opr)) mono = 0;
    chk('thrust, N1 and OPR rise monotonically with T4 (static)', mono, 1, 1);
    chk('core shaft leads: N2% > N1% at every part-power point', tbTO.rows.every(r => r.perf.n2 >= r.perf.n1 - 1e-9) ? 1 : 0, 1, 1);
    /* what-if truths (design-point studies at cruise) */
    const cz = CONDS.cruise, basePar = asDesign(cr);
    const d0 = whatIf(basePar, cz, false);
    near('design calc at the cruise point reproduces off-design TSFC (rel)', d0.perf.tsfc / cr.perf.tsfc, 1, 0.012);
    const wB = b => whatIf(Object.assign({}, basePar, { BPR: b }), cz, true);
    const b5 = wB(5), b9 = wB(9), b12 = wB(12);
    chk('what-if: BPR 5 -> 12 (best FPR each) cuts specific thrust', b12.perf.specThrust / b5.perf.specThrust, 0.40, 0.65);
    chk('what-if: BPR 5 -> 12 (best FPR each) cuts TSFC', b12.perf.tsfc / b5.perf.tsfc, 0.86, 0.95);
    chk('what-if: best FPR falls as BPR rises', b12.p.FPR - b5.p.FPR, -0.9, -0.3);
    chk('what-if: best velocity ratio V19/V9 is near eFan x eLPT (0.83)', b9.perf.velRatio, 0.76, 0.90);
    chk('what-if: BPR 16 at the baseline FPR is infeasible', whatIf(Object.assign({}, basePar, { BPR: 16 }), cz, false).feasible ? 1 : 0, 0, 0);
    const dT = whatIf(Object.assign({}, basePar, { T4: basePar.T4 + 200 }), cz, false);
    chk('what-if: +200 K T4 alone raises specific thrust', dT.perf.specThrust / d0.perf.specThrust, 1.1, 1.5);
    chk('what-if: +200 K T4 alone makes TSFC worse', dT.perf.tsfc / d0.perf.tsfc, 1.02, 1.15);
    const dTB = whatIf(Object.assign({}, basePar, { T4: basePar.T4 + 200, BPR: 15, OPR: 50 }), cz, true);
    chk('what-if: +200 K T4 with BPR 15 and OPR 50 beats the baseline TSFC', dTB.perf.tsfc / d0.perf.tsfc, 0.85, 0.97);
    const o20 = whatIf(Object.assign({}, basePar, { OPR: 20 }), cz, false), o60 = whatIf(Object.assign({}, basePar, { OPR: 60 }), cz, false);
    chk('what-if: OPR 20 -> baseline improves TSFC', d0.perf.tsfc / o20.perf.tsfc, 0.90, 0.97);
    chk('what-if: OPR 60 at cruise T4 is worse than baseline (too much squeeze)', o60.perf.tsfc / d0.perf.tsfc, 1.0, 1.1);
    const e1 = whatIf(Object.assign({}, basePar, { eHPC: basePar.eHPC + 0.01 }), cz, false);
    chk('what-if: +1 point HPC efficiency improves TSFC by 0.3 to 1.2%', (1 - e1.perf.tsfc / d0.perf.tsfc) * 100, 0.3, 1.2);
    /* views */
    const dg = diagram(cr), ef = energyFlow(cr), tr = triangles(to), vw = view(to);
    chk('T-s: entropy rises on every compress, burn, expand leg', dg.legs.filter(l => l.kind !== 'mix' && l.kind !== 'jet').every(l => l.pts[l.pts.length - 1].s > l.pts[0].s - 1e-6) ? 1 : 0, 1, 1);
    near('energy flow: thrust + wake + heat = fuel (rel)', (ef.thrustPower + ef.wakeKE + ef.exhaustHeat) / ef.fuel, 1, 1e-12);
    chk('fan tip relative Mach at take-off (supersonic)', tr.fan.MrelTip, 1.15, 1.45);
    chk('fan face axial Mach at take-off', tr.fan.Mx, 0.45, 0.65);
    chk('HP turbine stage loading dh/U^2', tr.hpt.psi, 1.1, 2.0);
    chk('view: six stops, ten core knots', vw.stops.length * 100 + vw.coreKnots.length, 610, 610);
    near('view: combustor stop reads T4 (degC)', vw.stops[3].T, 1600, 0.01);
    /* hot day */
    const hot = { id: 'hot', alt: 0, M: 0, dT: 25 }, tbH = buildTable(eng, hot), th = run(eng, hot, 1, tbH);
    chk('hot day (ISA+25) take-off thrust falls', th.perf.F / to.perf.F, 0.72, 0.92);
    const cold = { id: 'cold', alt: 0, M: 0, dT: -20 }, tc = run(eng, cold, 1, buildTable(eng, cold));
    chk('cold day (ISA-20) take-off is held back by the fan-speed limit', tc.limit === 'fan speed' ? 1 : 0, 1, 1);
    /* speed of the model */
    const t0 = Date.now(); for (let i = 0; i < 200; i++) run(eng, CONDS.takeoff, (i % 100) / 100, tbTO); const ms = (Date.now() - t0) / 200;
    chk('one lever evaluation (ms)', ms, 0, 2);
    const t1 = Date.now(); buildTable(eng, CONDS.cruise); chk('build one table (ms)', Date.now() - t1, 0, 120);
    log(`\n${pass_} passed, ${fail} failed`);
    return { pass: pass_, fail, results: out, points: { to, cr, toc, idle, mid } };
  }

  return {
    R, LHV, RHO_FUEL, BASE, CONDS, FT,
    cp, h, phi, gamma, TofH, TofPhi, atmosphere, compress, expand, nozzle, sonic, expandTo, totalFromStatic,
    design, offDesign, buildTable, run, leverT4, performance, pass,
    diagram, triangles, energyFlow, bestFPR, whatIf, asDesign, view, table, selfTest
  };
});
