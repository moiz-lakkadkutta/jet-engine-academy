/* ============================================================================
   Jet Engine Academy · Transients & failures lab · dynamic engine model
   ----------------------------------------------------------------------------
   A real-time, time-marching model of a two-spool gas turbine, written so that
   surge, flameout, starting, afterburner light-off and inlet unstart all EMERGE
   from the physics instead of being scripted.

   Method: "inter-component volumes" (Fawke & Saravanamuttoo 1971; the method
   behind most real-time engine simulators).
     - Each gas volume between components holds mass m and energy (m*T):
         dm/dt = sum(W in) - sum(W out)
         d(mT)/dt = gamma * (sum(W_in*T_in) - sum(W_out*T)) + Q/cv
       Pressure follows from the gas law, P = m R T / V.
     - Each compressor has its own mass-flow STATE with duct inertia
       (Moore & Greitzer 1986):  dW/dt = (A/L) * (P_in * PR_map(W, N) - P_out).
       Because flow is a state, the operating point can run past the peak of a
       speed line, reverse, and go round a real surge cycle.
     - Turbines and nozzles pass flow algebraically (flow capacity / Stodola
       ellipse / compressible nozzle flow).
     - Each shaft:  J * dN/dt = torque(turbine)*eta_mech - torque(compressors)
                                - losses + starter.
   Maps are generic analytic shapes (a Moore-Greitzer cubic per speed line),
   scaled so the design point lands exactly where the design says. They are
   NOT any manufacturer's data. Gas properties: two-gas model (cold air
   gamma 1.4, hot gas gamma 1.333), as in Saravanamuttoo et al.
   Units: SI inside (K, Pa, kg/s, W, rad/s). The UI converts.

   Browser: window.JT.Engine     Node: require('./engine.js')
   ============================================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.JT = root.JT || {};
  root.JT.Engine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ---------------------------------------------------------------- gas */
  const R = 287.05, GC = 1.4, GH = 1.333;
  const CPC = GC * R / (GC - 1), CPH = GH * R / (GH - 1);   // 1004.7, 1149.1 J/kg/K
  const KC = (GC - 1) / GC, KH = (GH - 1) / GH;
  const LHV = 43.1e6;                                         // J/kg Jet A-1
  const TREF = 288.15, PREF = 101325;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, t) => a + (b - a) * t;
  const RPM = 60 / (2 * Math.PI);

  /* ISA to 32 km, plus a temperature offset */
  function isa(alt, dT) {
    const g = 9.80665; let T, P;
    if (alt <= 11000) { T = 288.15 - 0.0065 * alt; P = 101325 * Math.pow(T / 288.15, g / (0.0065 * R)); }
    else if (alt <= 20000) { T = 216.65; P = 22632.06 * Math.exp(-g * (alt - 11000) / (R * 216.65)); }
    else { T = 216.65 + 0.001 * (alt - 20000); P = 5474.89 * Math.pow(T / 216.65, -g / (0.001 * R)); }
    return { T: T + (dT || 0), P };
  }

  /* compressible flow through a throat: kg/s per (m^2 * Pa/sqrt(K)), and whether choked */
  const flowCache = {};
  function nozzleFn(pr, g) {
    // pr = Pt / Pstatic_downstream
    const key = g;
    let c = flowCache[key];
    if (!c) {
      const prc = Math.pow((g + 1) / 2, g / (g - 1));
      const k = Math.sqrt(2 * g / (R * (g - 1)));
      const phiC = k * Math.sqrt(Math.pow(prc, -2 / g) - Math.pow(prc, -(g + 1) / g));
      c = flowCache[key] = { prc, k, phiC };
    }
    if (pr <= 1) return 0;
    if (pr >= c.prc) return c.phiC;
    // smooth near pr = 1 (infinite slope of the exact expression makes explicit integration chatter)
    if (pr < 1.002) return c.k * Math.sqrt(Math.pow(1.002, -2 / g) - Math.pow(1.002, -(g + 1) / g)) * (pr - 1) / 0.002;
    return c.k * Math.sqrt(Math.pow(pr, -2 / g) - Math.pow(pr, -(g + 1) / g));
  }
  function nozzleExit(Pt, Tt, Pa, g, cp) {
    // returns exit velocity and exit static pressure of a convergent nozzle
    const prc = Math.pow((g + 1) / 2, g / (g - 1)), k = (g - 1) / g;
    if (Pt <= Pa) return { V: 0, Pe: Pa, choked: false, npr: Pt / Pa };
    if (Pt / Pa >= prc) { const Te = Tt * 2 / (g + 1); return { V: Math.sqrt(g * R * Te), Pe: Pt / prc, choked: true, npr: Pt / Pa }; }
    return { V: Math.sqrt(2 * cp * Tt * (1 - Math.pow(Pa / Pt, k))), Pe: Pa, choked: false, npr: Pt / Pa };
  }

  /* ---------------------------------------------------------------- compressor map
     One speed line at relative corrected speed n:
       r = Wc / Wpk(n)        (r = 1 at the peak of the line = the surge point)
       x = r                  left of the peak (positive slope: unstable side)
       x = 1 + (r-1)/(2w(n))  right of the peak (w = relative flow width of the line)
       psi = Ppk(n) * [ s + (1-s)/2 * (1 + 1.5y - 0.5y^3) ],  y = 2x - 1
     This is the Moore-Greitzer cubic: zero slope at the peak, rising again for
     reverse flow (x < 0) and falling steeply into choke. PR = 1 + psi.          */
  function shapeG(x, s) { const y = 2 * x - 1; return s + (1 - s) / 2 * (1 + 1.5 * y - 0.5 * y * y * y); }
  function calibrateComp(c) {
    // find x_d on the right branch so that stall margin = SM_d, where
    // SM = (pressure rise at the surge point) / (pressure rise now) - 1, at constant corrected speed
    const Psi = c.PR - 1, target = 1 / (1 + c.SM);
    let lo = 1, hi = 1.95;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (shapeG(m, c.s) > target) lo = m; else hi = m; }
    c.xd = (lo + hi) / 2;
    c.Ppk = Psi / shapeG(c.xd, c.s);
    c.rd = 1 + (c.xd - 1) * 2 * c.w;
    c.Wpk = c.Wd / c.rd;
    c.etaPk = c.eta / (1 - 0.35 * (c.xd - 1.25) * (c.xd - 1.25));
    return c;
  }
  /* how the surge-point flow and pressure rise fall with speed. Above half speed they follow
     the preset's exponents; below it flow goes roughly as speed and pressure rise as speed
     squared (blades just push air around), which keeps starting and windmilling sensible. */
  function flowShape(c, n) { return n >= 0.5 ? Math.pow(n, c.aW) : Math.pow(0.5, c.aW) * Math.pow(n / 0.5, 1.1); }
  function riseShape(c, n) { return n >= 0.5 ? Math.pow(n, c.aP) : Math.pow(0.5, c.aP) * Math.pow(n / 0.5, 2); }
  // mods: { flow, pr, eta, sm } multiplicative / additive health and handling effects
  function compMap(c, Wc, n, mods, out) {
    const nn = n < 0.03 ? 0.03 : n;
    const Wpk = c.Wpk * flowShape(c, nn) * mods.flow;
    const Ppk = c.Ppk * riseShape(c, nn) * mods.pr;
    const w = c.w + (c.wLo - c.w) * clamp((1 - nn) / 0.6, 0, 1.4);
    const r = Wc / Wpk;
    const x = r < 1 ? r : 1 + (r - 1) / (2 * w);
    // very low speed: speed lines flatten (no peak), so there is rotating stall but no surge
    const sEff = nn < 0.15 ? c.s + (1 - c.s) * (1 - nn / 0.15) : c.s;
    let psi = Ppk * shapeG(x, sEff);
    if (psi < -0.75) psi = -0.75 - 0.05 * Math.tanh((-0.75 - psi) * 4);
    const PR = 1 + psi;
    const d = x - 1.25;
    let eta = c.etaPk * (1 - 0.18 * (1 - nn) * (1 - nn)) * (1 - 0.35 * d * d) + mods.eta;
    if (x < 1) eta -= 0.3 * (1 - x);
    eta = clamp(eta, 0.12, 0.95);
    out.PR = PR; out.eta = eta; out.r = r; out.x = x;
    out.Wpk = Wpk; out.PRpk = 1 + Ppk;
    out.SM = psi > 1e-4 ? Ppk / psi - 1 : 9;   // stall margin on pressure rise, at constant corrected speed
    return out;
  }
  // a speed line for drawing: returns [{Wc, PR}] from near-zero flow to choke
  function speedLine(c, n, mods, pts) {
    const out = {}, res = [];
    const nn = Math.max(0.03, n);
    const Wpk = c.Wpk * flowShape(c, nn) * (mods ? mods.flow : 1);
    const w = c.w + (c.wLo - c.w) * clamp((1 - nn) / 0.6, 0, 1.4);
    const m = mods || { flow: 1, pr: 1, eta: 0 };
    pts = pts || 40;
    for (let i = 0; i <= pts; i++) {
      const r = 0.55 + i / pts * (2.5 * w + 0.45);
      compMap(c, r * Wpk, nn, m, out);
      if (out.PR < 1) break;
      res.push({ Wc: r * Wpk, PR: out.PR, eta: out.eta });
    }
    return res;
  }
  function surgeLine(c, mods, pts) {
    const res = [], out = {};
    for (let i = 0; i <= (pts || 30); i++) {
      const n = 0.25 + i / (pts || 30) * 0.9;
      const Wpk = c.Wpk * flowShape(c, n) * (mods ? mods.flow : 1);
      compMap(c, Wpk, n, mods || { flow: 1, pr: 1, eta: 0 }, out);
      res.push({ Wc: Wpk, PR: out.PR, n });
    }
    return res;
  }

  /* ---------------------------------------------------------------- presets
     Generic, open-literature-class engines. Numbers are typical, not exact. */
  const PRESETS = {
    airliner: {
      id: 'airliner', name: 'Airliner turbofan', short: 'Airliner',
      blurb: 'High-bypass, separate-flow turbofan of the 120 kN class that powers single-aisle jets (about CFM56-7 size).',
      arch: 'separate',
      W: 355, BPR: 5.1, T4: 1560, etaB: 0.999, dpB: 0.05,
      fan: { PR: 1.62, eta: 0.90, SM: 0.22, s: 0.62, w: 0.10, wLo: 0.34, aW: 1.15, aP: 1.5, LA: 2.4 },
      boost: { PR: 1.75, eta: 0.88, SM: 0.24, s: 0.62, w: 0.12, wLo: 0.36, aW: 1.4, aP: 1.6, LA: 0.9 },
      hpc: { PR: 11.2, eta: 0.86, SM: 0.24, s: 0.64, w: 0.10, wLo: 0.32, aW: 3.0, aP: 4.2, LA: 0.30 },
      hpt: { eta: 0.89, PRch: 2.1 }, lpt: { eta: 0.91 },
      etaM: 0.99, Pacc: 120e3, starterT: 300,
      N1d: 5175, N2d: 14460, J1: 32, J2: 3.6,
      V: { V13: 2.2, V25: 0.30, V3: 0.55, V45: 0.40, V5: 0.9, V6: 1.0 },
      Ufan: 470, Uhpc: 420,
      limits: { N1: 104, N2: 105, EGT: 950, EGTstart: 725, P3: 4.0e6 },
      egtStation: 'T45', ab: null, supersonic: false,
      flight: { alt: 0, mach: 0 }, maxMach: 0.9, maxAlt: 13000
    },
    fighter: {
      id: 'fighter', name: 'Combat turbofan with afterburner', short: 'Fighter',
      blurb: 'Low-bypass, mixed-flow afterburning turbofan of the 65 kN dry / 105 kN wet class (about F100 or EJ200 size), with a variable nozzle and a supersonic inlet.',
      arch: 'mixed',
      W: 100, BPR: 0.60, T4: 1780, etaB: 0.999, dpB: 0.05,
      fan: { PR: 3.9, eta: 0.85, SM: 0.17, s: 0.60, w: 0.09, wLo: 0.30, aW: 1.5, aP: 2.0, LA: 1.0 },
      boost: null,
      hpc: { PR: 6.6, eta: 0.86, SM: 0.20, s: 0.62, w: 0.10, wLo: 0.32, aW: 1.8, aP: 2.1, LA: 0.30 },
      hpt: { eta: 0.88, PRch: 2.0 }, lpt: { eta: 0.89 },
      etaM: 0.99, Pacc: 150e3, starterT: 360,
      N1d: 10400, N2d: 14200, J1: 4.0, J2: 1.3,
      V: { V13: 0.35, V25: 0.1, V3: 0.18, V45: 0.10, V5: 0.2, V6: 0.55 },
      Ufan: 470, Uhpc: 450,
      limits: { N1: 104, N2: 104, EGT: 1000, EGTstart: 800, P3: 3.4e6 },
      egtStation: 'T5',
      ab: { T7: 2050, eta: 0.92, dpDry: 0.03 },
      supersonic: true,
      flight: { alt: 0, mach: 0 }, maxMach: 2.0, maxAlt: 16000
    }
  };

  /* ---------------------------------------------------------------- design-point sizing
     Marches the gas path at sea-level static ISA take-off, solves both shaft
     power balances for the turbine pressure ratios, and sizes the fixed
     hardware (turbine flow capacities, nozzle areas, map scalers) so that the
     dynamic model sits exactly on this point at its design fuel flow.        */
  function design(p) {
    const D = JSON.parse(JSON.stringify(p));
    const a = isa(0, 0);
    const T2 = a.T, P2 = a.P * 0.995;
    const Wc = D.W / (1 + D.BPR), Wb = D.W - Wc;
    let fanPR = D.fan.PR, it, S;
    for (it = 0; it < 40; it++) {
      S = { T2, P2, Pa: a.P, Ta: a.T };
      S.T13 = T2 * (1 + (Math.pow(fanPR, KC) - 1) / D.fan.eta); S.P13 = P2 * fanPR;
      let Tin = S.T13, Pin = S.P13 * 0.98;
      if (D.boost) {
        S.T25 = Tin * (1 + (Math.pow(D.boost.PR, KC) - 1) / D.boost.eta); S.P25 = Pin * D.boost.PR;
      } else { S.T25 = Tin; S.P25 = Pin; }
      S.T3 = S.T25 * (1 + (Math.pow(D.hpc.PR, KC) - 1) / D.hpc.eta); S.P3 = S.P25 * D.hpc.PR;
      S.Wf = Wc * (D.T4 - S.T3) * CPH / (D.etaB * LHV - CPH * D.T4);
      S.W4 = Wc + S.Wf; S.P4 = S.P3 * (1 - D.dpB);
      S.Phpc = Wc * CPC * (S.T3 - S.T25);
      S.Pfan = D.W * CPC * (S.T13 - T2);
      S.Pboost = D.boost ? Wc * CPC * (S.T25 - S.T13) : 0;
      const dTh = (S.Phpc + D.Pacc) / D.etaM / (S.W4 * CPH);
      S.T45 = D.T4 - dTh;
      S.PRh = Math.pow(1 - dTh / (D.hpt.eta * D.T4), -1 / KH); S.P45 = S.P4 / S.PRh;
      const dTl = (S.Pfan + S.Pboost) / D.etaM / (S.W4 * CPH);
      S.T5 = S.T45 - dTl;
      S.PRl = Math.pow(1 - dTl / (D.lpt.eta * S.T45), -1 / KH); S.P5 = S.P45 / S.PRl;
      if (D.arch !== 'mixed') break;
      // mixed flow: fan pressure must sit a little above core exit so the bypass stream can join it
      const want = S.P5 * 0.995 / (1 - 0.035);
      const ratio = want / S.P13;
      if (Math.abs(ratio - 1) < 1e-6) break;
      fanPR = fanPR * Math.pow(ratio, 0.7);
    }
    D.fan.PR = fanPR;
    const G = { S, Wc, Wb, T2d: T2, P2d: P2 };
    // turbines
    G.FCh = S.W4 * Math.sqrt(D.T4) / S.P4;     // choked
    G.Kl = S.W4 * Math.sqrt(S.T45) / (S.P45 * Math.sqrt(1 - 1 / (S.PRl * S.PRl)));
    G.dhIsH = CPH * D.T4 * (1 - Math.pow(S.PRh, -KH));
    G.dhIsL = CPH * S.T45 * (1 - Math.pow(S.PRl, -KH));
    // nozzles
    if (D.arch === 'separate') {
      G.A18 = Wb / (S.P13 / Math.sqrt(S.T13) * nozzleFn(S.P13 / a.P, GC));
      G.A8 = S.W4 / (S.P5 / Math.sqrt(S.T5) * nozzleFn(S.P5 / a.P, GH));
    } else {
      S.P6 = S.P5 * 0.995;
      S.T6 = (Wb * S.T13 * CPC + S.W4 * S.T5 * CPH) / (Wb * CPC + S.W4 * CPH);
      G.Abp = Wb > 0 ? Wb / (S.P13 / Math.sqrt(S.T13) * nozzleFn(S.P13 / S.P6, GC)) : 0;
      G.A8d = (S.W4 + Wb) / (S.P6 / Math.sqrt(S.T6) * nozzleFn(S.P6 / a.P, GH));
      G.A8 = G.A8d;
    }
    // compressor maps (corrected to design inlet conditions)
    D.fan.Wd = D.W; calibrateComp(D.fan);
    if (D.boost) { D.boost.Wd = Wc; calibrateComp(D.boost); G.T24d = S.T13; G.P24d = S.P13 * 0.98; }
    D.hpc.Wd = Wc; calibrateComp(D.hpc);
    G.T25d = S.T25; G.P25d = S.P25;
    D.G = G;
    return D;
  }

  /* ---------------------------------------------------------------- engine object */
  function freshHealth() {
    return {
      fan: { flow: 1, pr: 1, eta: 0 }, boost: { flow: 1, pr: 1, eta: 0 }, hpc: { flow: 1, pr: 1, eta: 0 },
      hpt: { flow: 1, eta: 0 }, lpt: { flow: 1, eta: 0 },
      unbalLP: 0, unbalHP: 0, rubLP: 0, rubHP: 0,
      ice: 0,               // kg of ice on fan / booster
      shaftSheared: false,
      leak3: 0              // fraction of W3 lost through a burst duct
    };
  }

  function create(presetId, overrides) {
    const P = PRESETS[presetId] || PRESETS.airliner;
    const D = design(Object.assign({}, P, overrides || {}));
    const e = {
      D, G: D.G, id: D.id, t: 0,
      health: freshHealth(),
      // environment
      env: { alt: 0, mach: 0, dISA: 0, aoa: 0, beta: 0, water: 0, iceCond: 0, hotGas: 0, T2spike: 0, distortion: 0, birdPulse: 0 },
      // physical actuators (FADEC asks, actuators follow)
      act: { WfCmd: 0, Wf: 0, WfAB: 0, WfABCmd: 0, vsvCmd: 0, vsv: 0, vbvCmd: 1, vbv: 1, A8Cmd: 1, A8: 1,
             ign: false, abIgn: false, starter: false, custBleed: 0, antiIce: false, fuelOn: false,
             stuckFMV: false, stuckVBV: null, stuckA8: false, vsvRig: 0, starterFactor: 1, fuelInterrupt: 0 },
      s: null, out: {}
    };
    setRest(e);
    return e;
  }

  /* state at rest: everything at ambient, spools stopped */
  function setRest(e, env) {
    const D = e.D, G = e.G;
    if (env) Object.assign(e.env, env);
    const a = isa(e.env.alt, e.env.dISA);
    const M = e.env.mach;
    const Tt = a.T * (1 + 0.2 * M * M), Pt = a.P * Math.pow(1 + 0.2 * M * M, 3.5);
    const V = D.V;
    const mk = (vol, T, P) => ({ V: vol, T, m: P * vol / (R * T) });
    e.s = {
      N1: 0, N2: 0, NLPT: 0,
      W2: 0, W24: 0, W25: 0,
      v13: mk(V.V13, Tt, Pt), v25: mk(V.V25, Tt, Pt), v3: mk(V.V3, Tt, Pt),
      v45: mk(V.V45, Tt, Pt), v5: mk(D.arch === 'mixed' ? V.V6 : V.V5, Tt, Pt),
      lit: false, ignT: 0, puddle: 0, abLit: false, abIgnT: 0,
      egtProbe: Tt, Tmetal: Tt, inlet: { started: true, buzz: 0, unstartT: 0 },
      surgeFlag: 0, reverseT: 0
    };
    e.act.Wf = 0; e.act.WfCmd = 0; e.act.WfAB = 0; e.act.WfABCmd = 0;
    e.act.A8 = 1; e.act.A8Cmd = 1; e.act.vbv = 1; e.act.vbvCmd = 1;
    e.t = 0;
    computeOutputs(e, 0);
    return e;
  }

  const _m = {}, _mb = {}, _mh = {};
  const noMods = { flow: 1, pr: 1, eta: 0 };

  /* One time step. dt in seconds (0.25 to 0.5 ms recommended). */
  function step(e, dt) {
    const D = e.D, G = e.G, s = e.s, act = e.act, env = e.env, h = e.health;
    const mixed = D.arch === 'mixed';
    // ---- flight condition, inlet
    const a = isa(env.alt, env.dISA);
    const M = env.mach, Ta = a.T, Pa = a.P;
    const V0 = M * Math.sqrt(GC * R * Ta);
    const Tt0 = Ta * (1 + 0.2 * M * M), Pt0 = Pa * Math.pow(1 + 0.2 * M * M, 3.5);
    let rec = 0.995;
    const inl = s.inlet;
    if (M > 1) {
      const recStarted = 0.995 * (1 - 0.075 * Math.pow(M - 1, 1.35));          // MIL-E-5008B
      const recNormal = normalShockRecovery(M) * 0.98;                        // unstarted: one strong shock
      rec = inl.started ? recStarted : recNormal;
    }
    // buzz: unstarted, subcritical inlet oscillates (shock spits in and out), about 12 Hz here
    let buzz = 0;
    if (!inl.started && M > 1.2) buzz = 0.08 * Math.sin(2 * Math.PI * 12 * e.t) * clamp((M - 1.2) / 0.5, 0, 1);
    let T2 = Tt0 + env.T2spike, P2 = Pt0 * rec * (1 + buzz);
    // ---- volume pressures
    const v13 = s.v13, v25 = s.v25, v3 = s.v3, v45 = s.v45, v5 = s.v5;
    const P13 = v13.m * R * v13.T / v13.V, P25 = v25.m * R * v25.T / v25.V, P3 = v3.m * R * v3.T / v3.V;
    const P45 = v45.m * R * v45.T / v45.V, P5 = v5.m * R * v5.T / v5.V;
    const N1 = s.N1, N2 = s.N2;
    const n1 = N1 / (D.N1d / RPM), n2 = N2 / (D.N2d / RPM);

    // ---- distortion: angle of attack, sideslip, bird pulse, unstart, buzz -> lost stall margin on the fan
    const aoaD = Math.max(0, Math.abs(env.aoa) - (mixed ? 22 : 14)) / 30 + Math.max(0, Math.abs(env.beta) - 8) / 25;
    const distort = clamp(aoaD * 0.5 + env.distortion + env.birdPulse + (inl.started ? 0 : 0.10) + Math.abs(buzz) * 1.2, 0, 0.8);
    // hot gas ingestion lowers corrected speed and raises T2 (env.T2spike), handled through T2

    // ---- FAN
    const th2 = T2 / G.T2d, de2 = P2 / G.P2d;
    const n1c = n1 / Math.sqrt(th2);
    e.scratchN1c = n1c;
    const iceF = 1 - Math.min(0.25, h.ice * 0.02);
    _m.flow = h.fan.flow * iceF; _m.pr = h.fan.pr * (1 - distort * 0.9); _m.eta = h.fan.eta - (1 - iceF) * 0.4;
    const cf2 = Math.sqrt(th2) / de2;
    stallMods(s, 'fan', _m);
    const fan = compMap(D.fan, s.W2 * cf2, n1c, _m, {});
    stallCheck(e, 'fan', fan, dt);
    const dW2 = implicitFlow(D.fan, s.W2, cf2, n1c, _m, fan.PR, P2, P13, dt);
    let T13o;
    let Pfan;
    if (s.W2 >= 0) {
      T13o = fan.PR >= 1 ? T2 * (1 + (Math.pow(fan.PR, KC) - 1) / fan.eta) : T2 * (1 + (Math.pow(fan.PR, KC) - 1) * fan.eta);
      Pfan = s.W2 * CPC * (T13o - T2);
    } else {
      const dTc = 0.35 * Math.pow(D.Ufan * n1, 2) / CPC;
      T13o = v13.T + dTc; Pfan = -s.W2 * CPC * dTc;
    }
    // a stalled or reversed compressor still churns the air: its blades keep absorbing work
    if (s.stall.fan || s.W2 < 0) Pfan = Math.max(Pfan, 0.4 * G.S.Pfan * n1 * n1 * n1);

    // ---- BOOSTER (separate) or core inlet (mixed)
    const P24 = P13 * 0.98, T24 = v13.T;
    let boost = null, T25o = T24, Pboost = 0, dW24 = 0;
    if (D.boost) {
      const th = T24 / G.T24d, de = P24 / G.P24d, nc = n1 / Math.sqrt(T24 / G.S.T13);
      _mb.flow = h.boost.flow * iceF; _mb.pr = h.boost.pr * (1 - distort * 0.35); _mb.eta = h.boost.eta;
      const cfb = Math.sqrt(th) / de;
      stallMods(s, 'boost', _mb);
      boost = compMap(D.boost, s.W24 * cfb, nc, _mb, {});
      stallCheck(e, 'boost', boost, dt);
      dW24 = implicitFlow(D.boost, s.W24, cfb, nc, _mb, boost.PR, P24, P25, dt);
      if (s.W24 >= 0) {
        T25o = boost.PR >= 1 ? T24 * (1 + (Math.pow(boost.PR, KC) - 1) / boost.eta) : T24 * (1 + (Math.pow(boost.PR, KC) - 1) * boost.eta);
        Pboost = s.W24 * CPC * (T25o - T24);
      } else { const dTc = 0.35 * Math.pow(D.Ufan * 0.55 * n1, 2) / CPC; T25o = v25.T + dTc; Pboost = -s.W24 * CPC * dTc; }
      if (s.stall.boost || s.W24 < 0) Pboost = Math.max(Pboost, 0.4 * G.S.Pboost * n1 * n1 * n1);
    }

    // ---- HPC (inlet = v25 for separate, v13 directly for mixed)
    const vin = D.boost ? v25 : v13;
    const Phin = D.boost ? P25 : P24, Thin = vin.T;
    const thh = Thin / G.T25d, deh = Phin / G.P25d;
    const n2c = n2 / Math.sqrt(thh);
    e.scratchN2c = n2c;
    // variable stator vanes: deviation from the nominal schedule (deg, + = more closed)
    const vsvDev = act.vsv - vsvNominal(D, n2c) + act.vsvRig;
    _mh.flow = h.hpc.flow * (1 - 0.012 * vsvDev);
    _mh.pr = h.hpc.pr * (1 + 0.009 * vsvDev * (n2c < 0.9 ? 1.6 : 0.5) - Math.max(0, -vsvDev) * 0.0) * (1 - (D.boost ? 0 : distort * 0.25));
    _mh.eta = h.hpc.eta - 0.0015 * vsvDev * vsvDev * 0.3;
    const cfh = Math.sqrt(thh) / deh;
    stallMods(s, 'hpc', _mh);
    const hpc = compMap(D.hpc, s.W25 * cfh, n2c, _mh, {});
    stallCheck(e, 'hpc', hpc, dt);
    const dW25 = implicitFlow(D.hpc, s.W25, cfh, n2c, _mh, hpc.PR, Phin, P3, dt);
    let T3o, Phpc;
    if (s.W25 >= 0) {
      T3o = hpc.PR >= 1 ? Thin * (1 + (Math.pow(hpc.PR, KC) - 1) / hpc.eta) : Thin * (1 + (Math.pow(hpc.PR, KC) - 1) * hpc.eta);
      Phpc = s.W25 * CPC * (T3o - Thin);
    } else { const dTc = 0.35 * Math.pow(D.Uhpc * n2, 2) / CPC; T3o = v3.T + dTc; Phpc = -s.W25 * CPC * dTc; }
    if (s.stall.hpc || s.W25 < 0) Phpc = Math.max(Phpc, 0.4 * G.S.Phpc * n2 * n2 * n2);

    // ---- integrate compressor flow states first (symplectic Euler)
    s.W2 += dt * dW2; if (D.boost) s.W24 += dt * dW24; s.W25 += dt * dW25;
    const W2 = s.W2, W24 = D.boost ? s.W24 : 0, W25 = s.W25;

    // ---- algebraic flows
    // bypass
    let W18 = 0, Wbp = 0;
    if (!mixed) W18 = G.A18 * P13 / Math.sqrt(v13.T) * nozzleFn(P13 / Pa, GC);
    else if (G.Abp > 0) {
      const pr = P13 / P5;
      Wbp = pr >= 1 ? G.Abp * P13 / Math.sqrt(v13.T) * nozzleFn(pr, GC) : -G.Abp * P5 / Math.sqrt(v5.T) * nozzleFn(1 / pr, GC);
    }
    // variable bleed valve (booster exit -> bypass), separate-flow engine only
    let Wvbv = 0;
    if (D.boost) {
      const Av = 0.00006 * D.W * act.vbv;     // m^2: dumps roughly a quarter of core flow at low power
      Wvbv = P25 > P13 ? Av * P25 / Math.sqrt(v25.T) * nozzleFn(P25 / P13, GC) : 0;
    }
    // customer bleed, anti-ice, duct leak from station 3
    const bleedFrac = act.custBleed + (act.antiIce ? 0.015 : 0) + h.leak3;
    const Wcb = Math.max(0, W25) * bleedFrac;
    // HP turbine
    const P4 = P3 * (1 - D.dpB);
    const T4 = v3.T;
    const prh = P4 / P45;
    let fh = prh <= 1 ? 0 : Math.min(1, nozzleFn(prh, GH) / nozzleFn(D.hpt.PRch, GH));
    const W4 = G.FCh * h.hpt.flow * P4 / Math.sqrt(T4) * fh;
    let etaH = turbEta(D.hpt.eta, n2, CPH * T4 * (1 - Math.pow(Math.max(prh, 1.0001), -KH)), G.dhIsH) + h.hpt.eta;
    const T45o = T4 * (1 - etaH * (1 - Math.pow(Math.max(prh, 1), -KH)));
    const Phpt = W4 * CPH * (T4 - T45o);
    // LP turbine
    const prl = P45 / P5;
    const W45 = prl <= 1 ? 0 : G.Kl * h.lpt.flow * P45 / Math.sqrt(v45.T) * Math.sqrt(1 - 1 / (prl * prl));
    const nLPT = h.shaftSheared ? s.NLPT / (D.N1d / RPM) : n1;
    let etaL = turbEta(D.lpt.eta, nLPT, CPH * v45.T * (1 - Math.pow(Math.max(prl, 1.0001), -KH)), G.dhIsL) + h.lpt.eta;
    const T5o = v45.T * (1 - etaL * (1 - Math.pow(Math.max(prl, 1), -KH)));
    const Plpt = W45 * CPH * (v45.T - T5o);
    // core / mixed nozzle
    const A8 = mixed ? G.A8d * act.A8 : G.A8;
    const W8 = A8 * P5 / Math.sqrt(v5.T) * nozzleFn(P5 / Pa, GH);

    // ---- combustor
    let Wf = act.Wf * (act.fuelInterrupt > 0 || act.shutoff ? 0 : 1);   // shutoff = the fast-acting HP fuel shut-off valve
    const Win3 = Math.max(W25, 0);
    // the flame sees air averaged over its residence time, not every pressure wiggle
    s.W3f = s.W3f == null ? Win3 : s.W3f + (Win3 - s.W3f) * Math.min(1, dt / 0.05);
    const far = s.W3f > 0.01 ? Wf / s.W3f : (Wf > 0 ? 1 : 0);
    // combustor loading parameter (Lefebvre): high = easy burning, low = near blowout
    const P3k = P3 / 1000, T3 = T3o;
    const theta = Math.pow(Math.max(P3k, 1), 1.75) * Math.exp(Math.min(T3, 1000) / 300) / Math.max(Win3, 0.3) * (D.W / 355);
    const etaB = s.lit ? D.etaB * (1 - Math.exp(-theta / 650)) : 0;
    const waterF = 1 + 40 * env.water;     // water/hail ingestion quenches the flame
    const farLBO = 0.0021 * Math.sqrt(1 + 3500 / theta) * waterF;
    const farIgn = farLBO * 1.6;
    const loadOK = theta > 450 / waterF * 1.0;
    // flameout logic
    const out = e.out;
    out.flameoutCause = out.flameoutCause || '';
    if (s.lit) {
      let cause = '';
      if (Wf < 1e-4) cause = 'fuel';
      else if (far < farLBO) cause = env.water > 0.01 ? 'water' : 'lean';
      // at running speeds a burner rides through one short surge pop (flow re-establishes within ~0.2 s);
      // at starting speeds there is no such margin
      const running = s.N2 * RPM / D.N2d > 0.45;
      if (W25 < 0) s.lastRevT = e.t;
      if (!cause && far > 0.075 && W25 > 0 && !s.stall.hpc && !(running && e.t - (s.lastRevT || -9) < 0.6)) cause = 'rich';
      if (W25 < 0) { s.reverseT += dt; if (s.reverseT > (running ? 0.22 : 0.10)) cause = 'surge'; } else s.reverseT = Math.max(0, s.reverseT - dt);
      if (cause) { s.lit = false; s.ignT = 0; out.flameoutCause = cause; out.events.push({ t: e.t, type: 'flameout', cause }); }
    } else {
      s.reverseT = 0;
      if (act.ign && Wf > 1e-4 && far > farIgn && far < 0.07 && loadOK && W25 > 0.05) {
        s.ignT += dt;
        if (s.ignT > 1.3) { s.lit = true; out.flameoutCause = ''; out.events.push({ t: e.t, type: 'lightoff', puddle: s.puddle }); }
      } else s.ignT = Math.max(0, s.ignT - dt * 0.5);
    }
    // unburnt fuel: some vapour leaves with the gas, some pools (wet start)
    let Q = 0;
    // flame spreads round the annulus from the igniters over about a second
    s.flame = s.lit ? Math.min(1, (s.flame || 0) + dt / 0.9) : 0;
    if (s.lit) {
      Q = etaB * Wf * LHV * (0.15 + 0.85 * s.flame);
      if (s.puddle > 0) { const burn = Math.min(s.puddle, (s.puddle * dt / 1.2 + 0.02 * dt) * s.flame); s.puddle -= burn; Q += burn * LHV * 0.9; }
    } else if (Wf > 0) s.puddle += Wf * 0.35 * dt;
    if (!s.lit && Wf === 0 && s.puddle > 0) s.puddle = Math.max(0, s.puddle - dt * 0.01 * Math.max(0, W25));  // motoring blows fuel out
    // ---- afterburner (mixed engines)
    let QAB = 0, WfAB = 0;
    if (mixed && D.ab) {
      WfAB = act.WfAB;
      const W6 = Math.max(W8, 0.5);
      const farAB = WfAB / W6;
      const P6k = P5 / 1000;
      const abLoad = P6k * (v5.T / 800);
      if (s.abLit) {
        let cause = '';
        if (WfAB < 1e-3 || !act.abIgn) cause = 'off';
        else if (farAB < 0.0035 * (1 + 120 / abLoad)) cause = 'lean';
        else if (farAB > 0.06) cause = 'rich';
        else if (abLoad < 25) cause = 'pressure';
        if (cause) { s.abLit = false; s.abIgnT = 0; if (cause !== 'off') out.events.push({ t: e.t, type: 'abBlowout', cause }); }
      } else if (act.abIgn && WfAB > 1e-3 && farAB > 0.004 && abLoad > 35) {
        s.abIgnT += dt; if (s.abIgnT > 0.25) { s.abLit = true; out.events.push({ t: e.t, type: 'abLight' }); }
      } else s.abIgnT = 0;
      if (s.abLit) QAB = D.ab.eta * clamp(1 - 18 / abLoad, 0.3, 1) * WfAB * LHV;
    }

    // ---- volumes (mass and energy)
    // helper: flow W from volume A (TA) to volume B, entering B at Tin; reverse uses Trev into A
    const vol = [v13, v25, v3, v45, v5];
    const dm = [0, 0, 0, 0, 0], dE = [0, 0, 0, 0, 0];
    const gam = [GC, GC, GH, GH, GH];
    function flow(ia, ib, W, Tin, Trev) {
      if (W >= 0) {
        if (ia >= 0) { dm[ia] -= W; dE[ia] -= gam[ia] * W * vol[ia].T; }
        if (ib >= 0) { dm[ib] += W; dE[ib] += gam[ib] * W * Tin; }
      } else {
        const w = -W;
        if (ib >= 0) { dm[ib] -= w; dE[ib] -= gam[ib] * w * vol[ib].T; }
        if (ia >= 0) { dm[ia] += w; dE[ia] += gam[ia] * w * Trev; }
      }
    }
    flow(-1, 0, W2, T13o, 0);
    if (!mixed) flow(0, -1, W18, 0, 0);
    if (D.boost) { flow(0, 1, W24, T25o, T25o); flow(1, 0, Wvbv, v25.T, v13.T); flow(1, 2, W25, T3o, T3o); }
    else flow(0, 2, W25, T3o, T3o);
    flow(2, -1, Wcb, 0, 0);
    flow(2, 3, W4, T45o, 0);
    flow(3, 4, W45, T5o, 0);
    if (mixed) flow(0, 4, Wbp, v13.T, v5.T);
    flow(4, -1, W8, 0, 0);
    // fuel adds mass; heat adds energy  (d(mT) = Q / cv)
    dm[2] += Wf; dE[2] += Q / (CPH / GH);
    if (mixed) { dm[4] += WfAB; dE[4] += QAB / (CPH / GH); }
    for (let i = 0; i < 5; i++) {
      const v = vol[i];
      if (!D.boost && i === 1) continue;
      const E = v.m * v.T + dt * dE[i];
      v.m = Math.max(1e-4, v.m + dt * dm[i]);
      v.T = clamp(E / v.m, 150, 3200);
    }

    // ---- spools
    const w1 = Math.max(N1, 8), w2 = Math.max(N2, 8);
    const etaM = D.etaM;
    // losses: bearings + windage (scale with speed squared and air density), rubs
    const rho = P2 / (R * T2) / 1.225;
    const L1 = (0.004 * D.W * 1000 * Math.pow(n1, 2) * (0.3 + 0.7 * rho) + h.rubLP * 4e5 * n1) ;
    const L2 = (0.0025 * D.W * 1000 * Math.pow(n2, 2) + D.Pacc * Math.min(1, (n2 / 0.6) * (n2 / 0.6)) + h.rubHP * 3e5 * n2);
    // starter: air turbine, torque falls linearly to zero at about 75% N2
    const Tst = act.starter ? D.starterT * act.starterFactor * Math.max(0, 1 - n2 / 0.75) : 0;
    const Q2 = (Phpt * etaM - Phpc - L2) / w2 + Tst;
    s.N2 = Math.max(0, N2 + dt * Q2 / D.J2);
    if (!h.shaftSheared) {
      const Q1 = (Plpt * etaM - Pfan - Pboost - L1) / w1;
      s.N1 = Math.max(0, N1 + dt * Q1 / D.J1);
      s.NLPT = s.N1;
    } else {
      const Q1 = (-Pfan - Pboost - L1) / w1;
      s.N1 = Math.max(0, N1 + dt * Q1 / (D.J1 * 0.8));
      const wl = Math.max(s.NLPT, 8);
      // an unloaded turbine: only its own windage and disc friction hold it back
      const QL = (Plpt * etaM - 0.08 * G.S.Pfan * Math.pow(s.NLPT / (D.N1d / RPM), 3)) / wl;
      s.NLPT = Math.max(0, s.NLPT + dt * QL / (D.J1 * 0.3));
    }

    // ---- inlet unstart (supersonic): too little engine flow (subcritical) or high angle of attack
    if (D.supersonic) {
      const capDemand = W2 * Math.sqrt(T2 / G.T2d) / (P2 / G.P2d) / D.W;    // corrected flow vs design
      const need = 0.55 + 0.2 * (M - 1);                                       // inlet spills too much below this
      if (inl.started && M > 1.3 && (capDemand < need || Math.abs(env.aoa) > 18 || env.beta > 7 || env.forceUnstart)) {
        inl.started = false; inl.unstartT = e.t; out.events.push({ t: e.t, type: 'unstart' }); env.forceUnstart = false;
      } else if (!inl.started && (M < 1.15 || (capDemand > need + 0.12 && Math.abs(env.aoa) < 12 && e.t - inl.unstartT > 1.5))) {
        inl.started = true; out.events.push({ t: e.t, type: 'restart' });
      }
    } else inl.started = true;

    // ---- slow things: EGT thermocouple, metal, ice, pulses
    s.T5core = T5o;
    s.egtProbe += dt * ((D.egtStation === 'T45' ? v45.T : T5o) - s.egtProbe) / 0.9;
    s.Tmetal += dt * (T4 - s.Tmetal) / 25;
    if (env.iceCond > 0 && !act.antiIce) h.ice += env.iceCond * dt * clamp(1.2 - n1, 0.2, 1);
    env.birdPulse = Math.max(0, env.birdPulse - dt * 1.5);
    env.T2spike = Math.max(0, env.T2spike - dt * env.T2spike * 2.5);
    if (act.fuelInterrupt > 0) act.fuelInterrupt = Math.max(0, act.fuelInterrupt - dt);
    e.t += dt;

    // stash for outputs (no allocation churn: overwrite)
    const o = e.scratch || (e.scratch = {});
    o.a = a; o.V0 = V0; o.T2 = T2; o.P2 = P2; o.Pt0 = Pt0; o.rec = rec; o.buzz = buzz; o.distort = distort;
    o.fan = fan; o.boost = boost; o.hpc = hpc; o.n1c = n1c; o.n2c = n2c;
    o.W18 = W18; o.Wbp = Wbp; o.W4 = W4; o.W45 = W45; o.W8 = W8; o.Wvbv = Wvbv; o.Wcb = Wcb;
    o.P13 = P13; o.P25 = P25; o.P3 = P3; o.P45 = P45; o.P5 = P5; o.T3 = T3o; o.T13 = T13o; o.T25 = T25o;
    o.Pfan = Pfan; o.Pboost = Pboost; o.Phpc = Phpc; o.Phpt = Phpt; o.Plpt = Plpt; o.Tst = Tst;
    o.far = far; o.farLBO = farLBO; o.theta = theta; o.etaB = etaB; o.Q = Q; o.QAB = QAB; o.Wf = Wf; o.WfAB = WfAB; o.A8 = A8;
    o.vsvDev = vsvDev;
  }

  /* Stall inception and hysteresis. When a compressor's margin is used up, the flow
     breaks down (stall cells form, the blades lose their grip on the air) and the
     pressure-rise characteristic collapses. The plenum downstream is now at a higher
     pressure than the stalled compressor can hold, so the flow reverses: surge. It
     only recovers once the flow is back well to the right of the old surge point
     (this hysteresis is why the FADEC must cut fuel to clear a surge). */
  const STALL_DROP = 0.75, STALL_TRIP = 0.02, STALL_CLEAR_X = 1.35;
  function stallMods(s, k, mods) {
    const st = s.stall || (s.stall = { fan: 0, boost: 0, hpc: 0, tfan: 0, tboost: 0, thpc: 0 });
    if (st[k]) { mods.pr *= STALL_DROP; mods.eta -= 0.12; }
  }
  function stallCheck(e, k, m, dt) {
    const st = e.s.stall, tk = 't' + k;
    st[tk] = (st[tk] || 0) + dt;
    const n = k === 'hpc' ? e.scratchN2c : e.scratchN1c;
    if (!st[k]) {
      if (m.SM < STALL_TRIP && m.PR > 1.05 && (n == null || n > 0.45)) {
        st[k] = 1; st[tk] = 0; st.count = (st.count || 0) + 1;
        e.out.events.push({ t: e.t, type: 'stall', comp: k });
      }
    } else if (st[tk] > 0.12 && m.x > STALL_CLEAR_X && m.r > 1) { st[k] = 0; st[tk] = 0; e.out.events.push({ t: e.t, type: 'unstall', comp: k }); }
  }
  /* Compressor flow ODE, implicit in the map's own slope (the stiff term), explicit in
     the volume pressures. Returns dW/dt to use with W += dt * dW/dt. */
  const _tmp = {};
  function implicitFlow(c, W, cf, n, mods, PR, Pin, Pout, dt) {
    const dWp = 0.002 * c.Wd + 1e-3;
    compMap(c, (W + dWp) * cf, n, mods, _tmp);
    const slope = (_tmp.PR - PR) / dWp;                  // dPR/dW, physical flow
    const f = c.LA * (Pin * PR - Pout);
    let den = 1 - dt * c.LA * Pin * slope;
    if (den < 0.5) den = 0.5;
    return f / den;
  }
  function normalShockRecovery(M) {
    const g = 1.4, m2 = M * M;
    return Math.pow((g + 1) * m2 / ((g - 1) * m2 + 2), g / (g - 1)) * Math.pow((g + 1) / (2 * g * m2 - (g - 1)), 1 / (g - 1));
  }
  function turbEta(etaD, n, dhIs, dhIsD) {
    // efficiency vs blade-speed ratio U/sqrt(2 dh_is), parabolic about the design value
    const nu = n / Math.sqrt(Math.max(dhIs, 1) / dhIsD);
    const d = nu - 1;
    return clamp(etaD * (1 - 0.45 * d * d), 0.15, etaD);
  }
  // nominal VSV schedule the maps were built around (deg closed vs corrected N2)
  function vsvNominal(D, n2c) { return clamp((0.95 - n2c) * 80, 0, 32); }

  /* everything the UI, FADEC sensors and tests read */
  function computeOutputs(e, dtSinceLast) {
    const D = e.D, s = e.s, o = e.scratch, out = e.out;
    out.events = out.events || [];
    if (!o) {
      const a = isa(e.env.alt, e.env.dISA);
      Object.assign(out, { t: e.t, N1: 0, N2: 0, N1pct: 0, N2pct: 0, EGT: s.egtProbe, EGTtrue: s.egtProbe, T4: s.v3.T, P3: s.v3.m * R * s.v3.T / s.v3.V,
        Fn: 0, Wf: 0, WfAB: 0, W2: 0, smFan: 0.2, smBoost: 0.2, smHpc: 0.2, lit: false, abLit: false, P2: a.P, T2: a.T, Pa: a.P, Ta: a.T, vibLP: 0, vibHP: 0,
        maps: null, T3: a.T, P13: a.P, P45: a.P, P5: a.P, farLBO: 0.003, far: 0, theta: 0, T45: a.T, T5: a.T, inletStarted: true });
      return out;
    }
    const a = o.a, Pa = a.P;
    out.t = e.t;
    out.N1 = s.N1 * RPM; out.N2 = s.N2 * RPM;
    out.N1pct = out.N1 / D.N1d * 100; out.N2pct = out.N2 / D.N2d * 100;
    out.NLPTpct = s.NLPT * RPM / D.N1d * 100;
    out.EGTtrue = (D.egtStation === 'T45' ? s.v45.T : (s.T5core || s.v5.T)); out.EGT = s.egtProbe;
    out.T4 = s.v3.T; out.T45 = s.v45.T; out.T5 = s.v5.T; out.T3 = o.T3; out.T13 = s.v13.T; out.T25 = s.v25.T;
    out.P2 = o.P2; out.T2 = o.T2; out.P13 = o.P13; out.P25 = o.P25; out.P3 = o.P3; out.P45 = o.P45; out.P5 = o.P5; out.Pa = Pa; out.Ta = a.T;
    out.W2 = s.W2; out.W24 = s.W24; out.W25 = s.W25; out.W4 = o.W4; out.W8 = o.W8; out.W18 = o.W18; out.Wbp = o.Wbp; out.Wvbv = o.Wvbv;
    out.Wf = o.Wf; out.WfAB = o.WfAB;
    out.lit = s.lit; out.abLit = s.abLit; out.puddle = s.puddle;
    out.far = o.far; out.farLBO = o.farLBO; out.theta = o.theta; out.etaB = o.etaB;
    out.smFan = o.fan.SM; out.smBoost = o.boost ? o.boost.SM : null; out.smHpc = o.hpc.SM;
    out.fanX = o.fan.x; out.hpcX = o.hpc.x; out.boostX = o.boost ? o.boost.x : null;
    out.n1c = o.n1c; out.n2c = o.n2c;
    out.inletStarted = s.inlet.started; out.inletRec = o.rec; out.buzz = o.buzz; out.distortion = o.distort;
    out.Tst = o.Tst; out.A8 = o.A8; out.vsvDev = o.vsvDev;
    // thrust
    let F = 0;
    if (D.arch === 'separate') {
      const b = nozzleExit(o.P13, s.v13.T, Pa, GC, CPC), c = nozzleExit(o.P5, s.v5.T, Pa, GH, CPH);
      F = o.W18 * b.V * 0.99 + e.G.A18 * (b.Pe - Pa) + o.W8 * c.V * 0.985 + e.G.A8 * (c.Pe - Pa);
      out.V18 = b.V; out.V8 = c.V; out.npr = c.npr;
    } else {
      // con-di nozzle assumed ideally expanded when NPR is high (variable exit), small loss
      const g = GH, Tt = s.v5.T, npr = o.P5 / Pa;
      const V = npr > 1 ? Math.sqrt(2 * CPH * Tt * (1 - Math.pow(1 / npr, (g - 1) / g))) * 0.98 : 0;
      F = o.W8 * V; out.V8 = V; out.npr = npr;
    }
    F -= Math.max(o.W8 + o.W18 + Math.max(0, o.Wcb ? 0 : 0), 0) > 0 ? Math.max(s.W2, 0) * o.V0 : 0;
    out.Fn = F; out.V0 = o.V0;
    // compressor powers etc.
    out.Pfan = o.Pfan; out.Phpc = o.Phpc; out.Phpt = o.Phpt; out.Plpt = o.Plpt;
    // vibration: steady unbalance response grows with speed squared (units ~ CFM-style 0..5)
    const h = e.health;
    const surgeShake = s.W25 < 0 || s.W2 < 0 ? 2.5 : 0;
    out.vibLP = 0.3 * (out.N1pct / 100) + h.unbalLP * Math.pow(out.N1pct / 100, 2) + h.ice * 0.25 * Math.pow(out.N1pct / 100, 2) + surgeShake * 0.4;
    out.vibHP = 0.25 * (out.N2pct / 100) + h.unbalHP * Math.pow(out.N2pct / 100, 2) + surgeShake * 0.3;
    out.reverse = s.W25 < 0 || s.W2 < 0 || (s.W24 < 0 && D.boost);
    out.ice = h.ice;
    out.Tmetal = s.Tmetal;
    return out;
  }

  /* ---------------------------------------------------------------- utilities for UI / tests */
  function mapInfo(e, which) {
    const D = e.D, c = which === 'fan' ? D.fan : which === 'boost' ? D.boost : D.hpc;
    if (!c) return null;
    const h = e.health[which] || noMods;
    const speeds = which === 'hpc' ? [0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.05] : [0.3, 0.5, 0.7, 0.85, 1.0, 1.05];
    return {
      lines: speeds.map(n => ({ n, pts: speedLine(c, n, { flow: h.flow, pr: h.pr, eta: 0 }) })),
      surge: surgeLine(c, { flow: h.flow, pr: h.pr, eta: 0 }),
      design: { Wc: c.Wd, PR: c.PR }
    };
  }
  function opPoint(e, which) {
    const o = e.scratch, G = e.G, s = e.s;
    if (!o) return null;
    if (which === 'fan') return { Wc: s.W2 * Math.sqrt(o.T2 / G.T2d) / (o.P2 / G.P2d), PR: o.fan.PR, SM: o.fan.SM, n: o.n1c };
    if (which === 'boost' && o.boost) { const T24 = s.v13.T, P24 = o.P13 * 0.98; return { Wc: s.W24 * Math.sqrt(T24 / G.T24d) / (P24 / G.P24d), PR: o.boost.PR, SM: o.boost.SM }; }
    if (which === 'hpc') {
      const vin = e.D.boost ? s.v25 : s.v13, Pin = e.D.boost ? o.P25 : o.P13 * 0.98;
      return { Wc: s.W25 * Math.sqrt(vin.T / G.T25d) / (Pin / G.P25d), PR: o.hpc.PR, SM: o.hpc.SM, n: o.n2c };
    }
    return null;
  }
  function snapshot(e) {
    return JSON.parse(JSON.stringify({ s: e.s, act: e.act, env: e.env, health: e.health, t: e.t }));
  }
  function restore(e, snap) {
    const c = JSON.parse(JSON.stringify(snap));
    e.s = c.s; e.act = c.act; e.env = c.env; e.health = c.health; e.t = c.t;
  }

  return {
    PRESETS, create, design, step, computeOutputs, setRest, isa, mapInfo, opPoint, snapshot, restore,
    freshHealth, vsvNominal, compMap, nozzleFn, normalShockRecovery,
    consts: { R, GC, GH, CPC, CPH, LHV, RPM }
  };
});
