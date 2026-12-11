/* Jet Engine Academy · Experimental engines lab · xthermo
   A small, dependency-free gas-path toolkit that runs in the browser and in Node.

   Why our own and not only the core's?  The experimental engines need things a
   kerosene-only property set cannot do: hydrogen combustion products (lots of
   water vapour), cryogenic hydrogen used as a heat sink, and temperatures up to
   about 3500 K inside scramjets.  So gas properties here are built per species
   (N2, O2, Ar, CO2, H2O) from JANAF-style tabulated molar heat capacities with
   linear interpolation between table points; enthalpy and the entropy function
   are integrated exactly on each segment.  Accuracy: about 1 % in cp from
   200 K to 3500 K.  Dissociation is NOT modelled (it matters above ~2200 K);
   results there are flagged as approximate.

   Air-side atmosphere comes from the shared kit (JetGas); the species model here is the kit's named
   extension for hydrogen products and temperatures above JetGas's 2000 K range (see kit/physics/MODELS.md).

   Units: SI throughout (K, Pa, kg/s, J/kg, W, N, m).
   Flow state: { W, Tt, Pt, Y:[N2,O2,Ar,CO2,H2O,H2] mass fractions, FAR, fuel }
*/
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../../../kit/physics/gas.js'));
  else {
    if (!root.JetGas) throw new Error('XThermo needs the shared kit: load kit/physics/gas.js (JetGas) first');
    root.XThermo = factory(root.JetGas);
  }
})(typeof self !== 'undefined' ? self : this, function (JetGas) {
  'use strict';
  var RU = 8.314462618, G0 = 9.80665, T_REF = 298.15;

  /* ---------------- species data ---------------- */
  // knots (K) and molar cp (J/mol/K), JANAF-style values rounded; between knots cp is linear.
  var TK = [200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 3500, 4000];
  var SP = {
    N2:  { M: 0.0280134, cp: [29.11, 29.12, 29.25, 29.58, 30.11, 31.43, 32.70, 33.70, 34.85, 36.00, 36.61, 37.03, 37.35, 37.60] },
    O2:  { M: 0.0319988, cp: [29.11, 29.38, 30.11, 31.09, 32.09, 33.74, 34.88, 35.70, 36.55, 37.78, 38.86, 39.88, 40.80, 41.60] },
    Ar:  { M: 0.039948,  cp: [20.786, 20.786, 20.786, 20.786, 20.786, 20.786, 20.786, 20.786, 20.786, 20.786, 20.786, 20.786, 20.786, 20.786] },
    CO2: { M: 0.0440095, cp: [32.36, 37.22, 41.33, 44.63, 47.32, 51.43, 54.31, 56.34, 58.38, 60.35, 61.47, 62.22, 62.78, 63.20] },
    H2O: { M: 0.0180153, cp: [33.35, 33.60, 34.26, 35.23, 36.32, 38.73, 41.27, 43.77, 47.07, 51.18, 53.62, 55.24, 56.36, 57.20] },
    H2:  { M: 0.0020159, cp: [27.45, 28.85, 29.18, 29.26, 29.32, 29.62, 30.20, 30.99, 32.30, 34.28, 35.85, 37.09, 38.10, 39.00] }
  };
  var NAMES = ['N2', 'O2', 'Ar', 'CO2', 'H2O', 'H2'];
  var NS = NAMES.length;
  // dry air by mass (N2 75.52 %, O2 23.14 %, Ar 1.29 %, CO2 0.05 %)
  var AIR_Y = [0.7552, 0.2314, 0.0129, 0.0005, 0.0, 0.0];

  /* fuels: per kg of fuel, the products formed and O2 used (complete combustion). */
  var FUELS = {
    jetA: { name: 'Jet-A kerosene', formula: 'CH1.92', LHV: 43.1e6, rhoLiquid: 800, // kg/m^3
            dY: null, Tstore: 288, note: 'Typical Jet-A: LHV about 43.1 MJ/kg, density about 0.8 kg/L.' },
    H2:   { name: 'Liquid hydrogen', formula: 'H2', LHV: 120.0e6, rhoLiquid: 70.8,
            Tstore: 20.3, latent: 446e3, note: 'LH2 at 20 K: LHV 120 MJ/kg, density about 71 kg/m3, so about 4x the tank volume of kerosene for the same energy.' },
    CH4:  { name: 'Liquid methane', formula: 'CH4', LHV: 50.0e6, rhoLiquid: 422, Tstore: 112, latent: 510e3,
            note: 'Liquid methane (LNG-like) at 112 K: LHV 50 MJ/kg.' }
  };
  (function () { // products per kg fuel
    function cxhy(x, y) {
      var Mf = x * 0.012011 + y * 0.001008, n = 1 / Mf;           // mol of fuel per kg
      return { O2: -n * (x + y / 4) * SP.O2.M, CO2: n * x * SP.CO2.M, H2O: n * (y / 2) * SP.H2O.M };
    }
    var k = cxhy(1, 1.92), m = cxhy(1, 4), h = { O2: -(1 / 0.002016) * 0.5 * SP.O2.M, CO2: 0, H2O: (1 / 0.002016) * SP.H2O.M };
    FUELS.jetA.dm = k; FUELS.CH4.dm = m; FUELS.H2.dm = h;
    for (var f in FUELS) { FUELS[f].AFRst = -FUELS[f].dm.O2 / AIR_Y[1]; FUELS[f].FARst = 1 / FUELS[f].AFRst; }
  })();

  /* ---------------- per-species integrals on the knot grid ---------------- */
  // For species i: cp(T) per kg, h(T) per kg relative to 298.15 K, phi(T) = int cp/T dT relative to 298.15 K.
  function buildSpecies(sp) {
    var n = TK.length, cpk = sp.cp.map(function (c) { return c / sp.M; });
    var H = new Float64Array(n), P = new Float64Array(n); // cumulative from TK[0]
    for (var i = 1; i < n; i++) {
      var Ta = TK[i - 1], Tb = TK[i], ca = cpk[i - 1], cb = cpk[i], b = (cb - ca) / (Tb - Ta), a = ca - b * Ta;
      H[i] = H[i - 1] + a * (Tb - Ta) + 0.5 * b * (Tb * Tb - Ta * Ta);
      P[i] = P[i - 1] + a * Math.log(Tb / Ta) + b * (Tb - Ta);
    }
    var o = { cpk: cpk, H: H, P: P, M: sp.M };
    o.h0 = rawH(o, T_REF); o.p0 = rawP(o, T_REF);
    return o;
  }
  function seg(T) {
    if (T <= TK[0]) return 0;
    for (var i = 1; i < TK.length; i++) if (T <= TK[i]) return i - 1;
    return TK.length - 2;
  }
  function rawCp(o, T) {
    var i = seg(T), Ta = TK[i], Tb = TK[i + 1], b = (o.cpk[i + 1] - o.cpk[i]) / (Tb - Ta);
    if (T < TK[0]) return o.cpk[0];
    if (T > TK[TK.length - 1]) return o.cpk[TK.length - 1];
    return o.cpk[i] + b * (T - Ta);
  }
  function rawH(o, T) {
    if (T < TK[0]) return o.H[0] - o.cpk[0] * (TK[0] - T);
    var last = TK.length - 1;
    if (T > TK[last]) return o.H[last] + o.cpk[last] * (T - TK[last]);
    var i = seg(T), Ta = TK[i], Tb = TK[i + 1], b = (o.cpk[i + 1] - o.cpk[i]) / (Tb - Ta), a = o.cpk[i] - b * Ta;
    return o.H[i] + a * (T - Ta) + 0.5 * b * (T * T - Ta * Ta);
  }
  function rawP(o, T) {
    if (T < TK[0]) return o.P[0] - o.cpk[0] * Math.log(TK[0] / T);
    var last = TK.length - 1;
    if (T > TK[last]) return o.P[last] + o.cpk[last] * Math.log(T / TK[last]);
    var i = seg(T), Ta = TK[i], Tb = TK[i + 1], b = (o.cpk[i + 1] - o.cpk[i]) / (Tb - Ta), a = o.cpk[i] - b * Ta;
    return o.P[i] + a * Math.log(T / Ta) + b * (T - Ta);
  }
  var SPD = NAMES.map(function (k) { return buildSpecies(SP[k]); });

  /* ---------------- mixtures ---------------- */
  function Rmix(Y) { var s = 0; for (var i = 0; i < NS; i++) s += Y[i] / SPD[i].M; return RU * s; }
  function cp(T, Y) { Y = Y || AIR_Y; var s = 0; for (var i = 0; i < NS; i++) if (Y[i]) s += Y[i] * rawCp(SPD[i], T); return s; }
  function h(T, Y) { Y = Y || AIR_Y; var s = 0; for (var i = 0; i < NS; i++) if (Y[i]) s += Y[i] * (rawH(SPD[i], T) - SPD[i].h0); return s; }
  function phi(T, Y) { Y = Y || AIR_Y; var s = 0; for (var i = 0; i < NS; i++) if (Y[i]) s += Y[i] * (rawP(SPD[i], T) - SPD[i].p0); return s; }
  function gamma(T, Y) { var c = cp(T, Y); return c / (c - Rmix(Y || AIR_Y)); }
  function TofH(hv, Y, guess) {
    var T = guess || 1000;
    for (var k = 0; k < 40; k++) { var d = (h(T, Y) - hv) / cp(T, Y); T -= d; if (T < 15) T = 15; if (Math.abs(d) < 1e-6) break; }
    return T;
  }
  function TofPhi(pv, Y, guess) {
    var T = guess || 1000;
    for (var k = 0; k < 40; k++) { var d = (phi(T, Y) - pv) / (cp(T, Y) / T); T *= Math.exp(-d / T > 0.5 ? 0.5 : (-d / T < -0.5 ? -0.5 : -d / T)); if (Math.abs(d) < 1e-7) break; }
    return T;
  }
  function airState(W, Tt, Pt) { return { W: W, Tt: Tt, Pt: Pt, Y: AIR_Y.slice(), FAR: 0, fuel: null }; }
  function clone(s, o) { var r = { W: s.W, Tt: s.Tt, Pt: s.Pt, Y: s.Y.slice(), FAR: s.FAR || 0, fuel: s.fuel || null }; if (s.Vdef) r.Vdef = s.Vdef; if (o) for (var k in o) r[k] = o[k]; return r; }

  /* ---------------- atmosphere: the shared kit's U.S. Standard Atmosphere 1976 (JetGas, to 85 km) ----------------
     Temperature and pressure come from JetGas; density and speed of sound use this file's air mixture,
     so the free stream is consistent with every gas property below. */
  function atmosphere(alt, dT) {
    var g = JetGas.atmosphere(Math.max(0, alt || 0), dT || 0), T = g.T, P = g.P, R = Rmix(AIR_Y);
    return { T: T, P: P, rho: P / (R * T), a: Math.sqrt(gamma(T) * R * T), alt: Math.max(0, alt || 0) };
  }
  /* free stream totals from static + velocity (exact, variable cp) */
  function freestream(alt, M, dT) {
    var a = atmosphere(alt, dT), V0 = M * a.a, Tt = TofH(h(a.T) + 0.5 * V0 * V0, AIR_Y, a.T * (1 + 0.2 * M * M));
    var Pt = a.P * Math.exp((phi(Tt) - phi(a.T)) / Rmix(AIR_Y));
    return { amb: a, V0: V0, M: M, Tt: Tt, Pt: Pt };
  }

  /* ---------------- components ---------------- */
  // polytropic compression: ln(PR) = eta_p * (phi2 - phi1) / R
  function compress(s, PR, etaP) {
    var R = Rmix(s.Y), p2 = phi(s.Tt, s.Y) + R * Math.log(PR) / etaP, T2 = TofPhi(p2, s.Y, s.Tt * Math.pow(PR, 0.3));
    var dh = h(T2, s.Y) - h(s.Tt, s.Y);
    return { out: clone(s, { Tt: T2, Pt: s.Pt * PR }), dh: dh, power: s.W * dh };
  }
  // polytropic expansion for a known specific work dh (J/kg): ln(PR) = (phi1 - phi2) / (R eta_p)
  function expandWork(s, dh, etaP) {
    var h2 = h(s.Tt, s.Y) - dh, T2 = TofH(h2, s.Y, s.Tt * 0.8);
    var R = Rmix(s.Y), lnPR = (phi(s.Tt, s.Y) - phi(T2, s.Y)) / (R * etaP), PR = Math.exp(lnPR);
    return { out: clone(s, { Tt: T2, Pt: s.Pt / PR }), PR: PR, dh: dh, power: s.W * dh, ok: T2 > 0.15 * s.Tt && isFinite(PR) };
  }
  function expandPR(s, PR, etaP) {
    var R = Rmix(s.Y), p2 = phi(s.Tt, s.Y) - R * etaP * Math.log(PR), T2 = TofPhi(p2, s.Y, s.Tt * 0.8);
    var dh = h(s.Tt, s.Y) - h(T2, s.Y);
    return { out: clone(s, { Tt: T2, Pt: s.Pt / PR }), dh: dh, power: s.W * dh };
  }
  function duct(s, dPqP) { return clone(s, { Pt: s.Pt * (1 - (dPqP || 0)) }); }
  // products composition after burning Wf of fuel into a stream (lean or up to stoichiometric)
  function burntY(s, Wf, fuel) {
    var F = FUELS[fuel], Wo = s.W, Y = s.Y, m = new Array(NS);
    for (var i = 0; i < NS; i++) m[i] = Y[i] * Wo;
    var O2avail = m[1], O2need = -F.dm.O2 * Wf, burnt = Wf;
    if (O2need > O2avail) burnt = Wf * O2avail / O2need; // rich: only part of the fuel can burn
    m[1] += F.dm.O2 * burnt; m[3] += F.dm.CO2 * burnt; m[4] += F.dm.H2O * burnt;
    var unburnt = Wf - burnt; // unburnt H2 is carried as H2; unburnt hydrocarbon as N2-like inert mass (rich-burn approximation)
    if (fuel === 'H2') m[5] += unburnt; else m[0] += unburnt;
    var W = Wo + Wf, out = m.map(function (x) { return Math.max(0, x / W); });
    return { Y: out, burntFrac: burnt / Wf };
  }
  // fuel sensible enthalpy relative to 298 K (fuel delivered at Tf).  For H2 this includes boil-off from 20 K liquid.
  function fuelSensible(fuel, Tf) {
    if (fuel === 'H2') return h2Sensible(Tf);
    if (fuel === 'CH4') return 2.2e3 * (Math.max(112, Tf) - T_REF) - (Tf <= 112 ? 510e3 : 0);
    return 2.0e3 * (Tf - T_REF); // kerosene liquid cp about 2 kJ/kg/K
  }
  // gaseous normal H2, J/kg relative to 298 K; below 20.3 K we treat it as liquid (minus latent heat)
  var H2T = [20, 50, 100, 150, 200, 250, 300, 500, 800, 1000, 1500], H2CP = [10.4e3, 10.5e3, 11.2e3, 12.6e3, 13.5e3, 14.05e3, 14.3e3, 14.5e3, 14.7e3, 15.0e3, 16.0e3];
  function h2Sensible(T) {
    var s = 0, Tlo = 20, i;
    // integrate cp from 20 K to T (trapezoid on table, linear)
    function cpH2(t) { if (t <= H2T[0]) return H2CP[0]; for (i = 1; i < H2T.length; i++) if (t <= H2T[i]) return H2CP[i - 1] + (H2CP[i] - H2CP[i - 1]) * (t - H2T[i - 1]) / (H2T[i] - H2T[i - 1]); return H2CP[H2CP.length - 1]; }
    function integ(a, b) { var n = 60, d = (b - a) / n, acc = 0; for (var k = 0; k < n; k++) { var t = a + (k + 0.5) * d; acc += cpH2(t) * d; } return acc; }
    var ref = integ(Tlo, T_REF);
    if (T <= 20.3) return -ref - FUELS.H2.latent;
    s = integ(Tlo, T) - ref;
    return s; // gas at T relative to gas at 298 K
  }
  // heat that a flow of cryogenic H2 can absorb going from tank (liquid 20 K) to Tout, J/kg
  function h2HeatSink(Tout) { return FUELS.H2.latent + h2Sensible(Tout) - h2Sensible(20.31); }

  /* burner: either to a target exit temperature T4 or with a given fuel flow Wf.
     energy: W_in*h_in + Wf*(eta*LHV + h_fuel) = (W_in+Wf)*h_out(products) */
  function burn(s, opt) {
    var fuel = opt.fuel || 'jetA', F = FUELS[fuel], eta = opt.eta == null ? 0.999 : opt.eta;
    var Tf = opt.Tfuel == null ? (fuel === 'H2' ? 250 : (fuel === 'CH4' ? 200 : 300)) : opt.Tfuel;
    var hf = fuelSensible(fuel, Tf) + (opt.hfExtra || 0), hin = h(s.Tt, s.Y), Pt = s.Pt * (1 - (opt.dPqP == null ? 0.04 : opt.dPqP));
    var Wf, T4, Y, bf = 1, k;
    if (opt.Wf != null) {
      Wf = Math.max(0, opt.Wf); var b = burntY(s, Wf, fuel); Y = b.Y; bf = b.burntFrac;
      var hout = (s.W * hin + Wf * (eta * F.LHV * bf + hf)) / (s.W + Wf); T4 = TofH(hout, Y, 1500);
    } else {
      T4 = opt.T4; if (T4 <= s.Tt) return { out: clone(s, { Pt: Pt }), Wf: 0, T4: s.Tt, rich: false, burntFrac: 1 };
      // iterate on fuel flow
      Wf = s.W * cp(T4, s.Y) * (T4 - s.Tt) / (eta * F.LHV);
      for (k = 0; k < 30; k++) {
        var bb = burntY(s, Wf, fuel); Y = bb.Y; bf = bb.burntFrac;
        var need = (s.W + Wf) * h(T4, Y) - s.W * hin, per = eta * F.LHV * bf + hf - h(T4, Y); // d(need)/dWf approx
        var Wn = (s.W * (h(T4, Y) - hin)) / (eta * F.LHV * bf + hf - h(T4, Y));
        if (!(Wn > 0) || bf < 0.999) { // too rich to reach T4: clamp at stoichiometric
          Wn = s.W * s.Y[1] / (-F.dm.O2) * 0.999; var b2 = burntY(s, Wn, fuel); Y = b2.Y; bf = b2.burntFrac;
          var ho = (s.W * hin + Wn * (eta * F.LHV * bf + hf)) / (s.W + Wn); T4 = TofH(ho, Y, 2000); Wf = Wn; break;
        }
        if (Math.abs(Wn - Wf) < 1e-9 * s.W) { Wf = Wn; break; }
        Wf = Wn;
      }
      Y = burntY(s, Wf, fuel).Y;
    }
    var airW = s.W / (1 + (s.FAR || 0)), fuelTot = (s.FAR || 0) * airW + Wf;
    var o = clone(s, { W: s.W + Wf, Tt: T4, Pt: Pt, Y: Y, FAR: fuelTot / airW, fuel: fuel });
    var phiEq = (fuelTot / airW) / F.FARst;
    return { out: o, Wf: Wf, T4: T4, heat: Wf * eta * F.LHV * bf, rich: phiEq > 0.999, phi: phiEq, burntFrac: bf, fuelPower: Wf * F.LHV };
  }
  // add or remove heat Q (W) at constant composition, with a fractional total-pressure loss
  function heat(s, Q, dPqP) {
    var hn = h(s.Tt, s.Y) + Q / s.W, T = TofH(hn, s.Y, s.Tt);
    return clone(s, { Tt: T, Pt: s.Pt * (1 - (dPqP || 0)) });
  }
  function split(s, frac) { // returns [a (frac of W), b]
    return [clone(s, { W: s.W * frac }), clone(s, { W: s.W * (1 - frac) })];
  }
  // adiabatic mixing of two streams; total pressure is the mass-weighted mean times (1 - loss)
  function mix(a, b, loss) {
    var W = a.W + b.W, Y = [];
    for (var i = 0; i < NS; i++) Y[i] = (a.W * a.Y[i] + b.W * b.Y[i]) / W;
    var hm = (a.W * h(a.Tt, a.Y) + b.W * h(b.Tt, b.Y)) / W, T = TofH(hm, Y, (a.Tt + b.Tt) / 2);
    var airA = a.W / (1 + (a.FAR || 0)), airB = b.W / (1 + (b.FAR || 0)), fuelW = (a.FAR || 0) * airA + (b.FAR || 0) * airB;
    return { W: W, Tt: T, Pt: (a.W * a.Pt + b.W * b.Pt) / W * (1 - (loss || 0)), Y: Y, FAR: fuelW / (airA + airB), fuel: a.fuel || b.fuel };
  }

  /* static state from total and velocity */
  function staticOf(Tt, Y, V, guess) { return TofH(h(Tt, Y) - 0.5 * V * V, Y, guess || Tt * 0.9); }
  /* isentropic static at pressure ratio ps/Pt */
  function TsAtP(Tt, Y, ps, Pt) { return TofPhi(phi(Tt, Y) + Rmix(Y) * Math.log(ps / Pt), Y, Tt * Math.pow(ps / Pt, 0.25)); }

  /* nozzle: 'conv' (chokes, under-expanded) or 'cd' (fully expanded to pa).  Cv = velocity coefficient.
     returns gross thrust Fg = W*V + (ps - pa)*A */
  function nozzle(s, pa, type, Cv) {
    Cv = Cv == null ? 0.985 : Cv; var Y = s.Y, R = Rmix(Y), ht = h(s.Tt, Y);
    if (s.Pt <= pa * 1.0001) return { V: 0, Fg: 0, ps: pa, Ts: s.Tt, A: Infinity, choked: false, M: 0, NPR: s.Pt / pa };
    function at(ps) { var Ts = TsAtP(s.Tt, Y, ps, s.Pt), V = Math.sqrt(Math.max(0, 2 * (ht - h(Ts, Y)))); return { Ts: Ts, V: V, a: Math.sqrt(gamma(Ts, Y) * R * Ts) }; }
    var ex = at(pa), ps = pa, choked = false, st = ex;
    if (type !== 'cd' && ex.V > ex.a) { // find sonic throat pressure by bisection
      var lo = pa, hi = s.Pt;
      for (var k = 0; k < 50; k++) { var mid = 0.5 * (lo + hi), q = at(mid); if (q.V > q.a) lo = mid; else hi = mid; }
      ps = 0.5 * (lo + hi); st = at(ps); choked = true;
    }
    var V = st.V * Cv, rho = ps / (R * st.Ts), A = s.W / (rho * st.V);
    var Fg = s.W * V + (ps - pa) * A;
    return { V: V, Veff: Fg / s.W, Fg: Fg, ps: ps, Ts: st.Ts, A: A, choked: choked, M: st.V / st.a, NPR: s.Pt / pa };
  }

  /* inlet total-pressure recovery: subsonic pitot plus MIL-E-5007D style shock losses for supersonic */
  function inletRecovery(M, base) {
    base = base == null ? 0.995 : base;
    if (M <= 1) return base;
    if (M <= 5) return base * (1 - 0.075 * Math.pow(M - 1, 1.35));
    return base * 800 / (Math.pow(M, 4) + 935);
  }

  /* actuator-disk propeller / open rotor / fan with given shaft power.
     P*etaLoss = T*(V0 + vi), T = 2*rho*A*(V0+vi)*vi  -> solve vi by Newton.  Returns thrust, ideal and actual efficiency */
  function actuatorDisk(P, V0, rho, D, opt) {
    opt = opt || {}; var A = Math.PI * D * D / 4 * (1 - Math.pow(opt.hub == null ? 0.25 : opt.hub, 2));
    var etaProfile = opt.etaProfile == null ? 0.92 : opt.etaProfile; // blade drag
    var swirl = opt.swirlLoss == null ? 0.05 : opt.swirlLoss;          // swirl kinetic energy lost (contra-rotation recovers most)
    var Pa = P * etaProfile * (1 - swirl);
    if (Pa <= 0) return { T: 0, vi: 0, etaIdeal: 1, eta: 0, A: A };
    var vi = Math.max(1, Math.cbrt(Pa / (2 * rho * A))), k;
    for (k = 0; k < 60; k++) { var f = 2 * rho * A * (V0 + vi) * (V0 + vi) * vi - Pa, df = 2 * rho * A * ((V0 + vi) * (V0 + vi) + 2 * (V0 + vi) * vi); var d = f / df; vi -= d; if (vi < 1e-6) vi = 1e-6; if (Math.abs(d) < 1e-9) break; }
    var T = 2 * rho * A * (V0 + vi) * vi;
    return { T: T, vi: vi, Vjet: V0 + 2 * vi, etaIdeal: V0 > 0 ? V0 / (V0 + vi) : 0, eta: V0 > 0 ? T * V0 / P : 0, A: A, diskLoading: T / A, mdot: rho * A * (V0 + vi) };
  }

  return {
    version: '1.0.0', RU: RU, G0: G0, T_REF: T_REF, AIR_Y: AIR_Y, SPECIES: NAMES, FUELS: FUELS, TK: TK,
    Rmix: Rmix, cp: cp, h: h, phi: phi, gamma: gamma, TofH: TofH, TofPhi: TofPhi,
    airState: airState, clone: clone, atmosphere: atmosphere, freestream: freestream,
    compress: compress, expandWork: expandWork, expandPR: expandPR, duct: duct, burn: burn, burntY: burntY,
    heat: heat, split: split, mix: mix, staticOf: staticOf, TsAtP: TsAtP, nozzle: nozzle, inletRecovery: inletRecovery,
    actuatorDisk: actuatorDisk, fuelSensible: fuelSensible, h2Sensible: h2Sensible, h2HeatSink: h2HeatSink
  };
});
