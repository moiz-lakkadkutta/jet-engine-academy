/* ============================================================================
   Jet Engine Academy kit · physics/validation.js
   Checks JetGas (and FlowStation) against published reference data, not against
   itself. Every case names its source. Run:  node kit/physics/validation.js
   Writes nothing; prints a table and exits non-zero if any case is outside tolerance.

   Sources
     [ISA]  U.S. Standard Atmosphere 1976 (NOAA-S/T 76-1562), identical to the ICAO
            Standard Atmosphere (Doc 7488) below 32 km. Tabulated T, P, rho.
     [AIR]  Ideal-gas specific heat of air: Cengel & Boles, Thermodynamics, Table A-2(b)
            (from NIST/JANAF data). kJ/kg/K.
     [N1135] NACA Report 1135, "Equations, tables and charts for compressible flow"
            (Ames Research Staff, 1953), gamma = 1.4.
     [JANAF] NIST-JANAF Thermochemical Tables, 4th ed. (Chase 1998): cp of N2, O2 and Ar,
            combined as frozen dry air (78.08 / 20.95 / 0.93 mol%, 28.965 g/mol).
     [W&F]  Walsh & Fletcher, Gas Turbine Performance, 2nd ed., chapter 3 (the cp
            polynomials themselves; used here only for a combustion-products spot check).
   ============================================================================ */
(function (root, factory) {
  const G = (typeof module === 'object' && module.exports) ? require('./gas.js') : root.JetGas;
  const FS = (typeof module === 'object' && module.exports) ? require('./flowstation.js') : root.JetFlowStation;
  const api = factory(G, FS);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetGasValidation = api;
  if (typeof require === 'function' && typeof module === 'object' && require.main === module) {
    const r = api.run(true); if (r.failed) process.exitCode = 1;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (G, FS) {
  'use strict';
  /* [source, quantity, got, reference, relative tolerance] */
  function cases() {
    const out = [];
    const add = (src, what, got, ref, tol) => out.push({ src, what, got, ref, tol, err: Math.abs(got / ref - 1) });

    /* --- ISA: altitude (geopotential m), T K, P Pa, rho kg/m3 */
    const ISA = [
      [0, 288.15, 101325, 1.2250],
      [1000, 281.65, 89874.6, 1.1117],
      [5000, 255.65, 54019.9, 0.73612],
      [11000, 216.65, 22632.1, 0.36392],
      [15000, 216.65, 12044.6, 0.19367],
      [20000, 216.65, 5474.89, 0.088035],
      [25000, 221.65, 2511.02, 0.039466],
      [30000, 226.65, 1171.87, 0.018012],
      [32000, 228.65, 868.019, 0.013225],
      [40000, 251.05, 277.522, 0.0038510],
      [47000, 270.65, 110.906, 0.0014275],
      [51000, 270.65, 66.9389, 0.00086160],
      [60000, 245.45, 20.3143, 0.00028832],
      [71000, 214.65, 3.95642, 0.000064211]
    ];
    ISA.forEach(([z, T, P, rho]) => {
      const a = G.atmosphere(z);
      add('ISA', `T at ${z} m`, a.T, T, 1e-5);
      add('ISA', `P at ${z} m`, a.P, P, 2e-4);
      add('ISA', `rho at ${z} m`, a.rho, rho, 5e-4);
    });
    /* speed of sound: ISA uses a fixed gamma 1.4; the kit uses real gamma(T) (1.4010 at 216 K), so allow 0.1% */
    add('ISA', 'a at sea level', G.atmosphere(0).a, 340.294, 1e-3);
    add('ISA', 'a at 11 km', G.atmosphere(11000).a, 295.070, 1e-3);

    /* --- air cp, kJ/kg/K */
    [[250, 1.003], [300, 1.005], [400, 1.013], [500, 1.029], [600, 1.051], [800, 1.099], [1000, 1.142]]
      .forEach(([T, c]) => add('AIR', `cp air ${T} K`, G.cp(T) / 1000, c, 6e-3));
    add('AIR', 'gamma air 300 K', G.gamma(300), 1.400, 2e-3);
    add('AIR', 'gamma air 1000 K', G.gamma(1000), 1.336, 3e-3);

    /* --- NACA 1135, gamma 1.4 (textbook closed forms) */
    const I = G.ideal;
    [[0.5, 0.8430, 0.9524, 1.3398], [1.0, 0.5283, 0.8333, 1.0000], [2.0, 0.1278, 0.5556, 1.6875], [3.0, 0.02722, 0.3571, 4.2346]]
      .forEach(([M, pp0, TT0, AA]) => {
        add('N1135', `p/p0 at M ${M}`, 1 / I.p0_p(M), pp0, 5e-4);
        add('N1135', `T/T0 at M ${M}`, 1 / I.T0_T(M), TT0, 5e-4);
        add('N1135', `A/A* at M ${M}`, I.A_Astar(M), AA, 5e-4);
      });
    [[1.5, 0.7011, 2.4583, 1.3202, 0.9298], [2.0, 0.5774, 4.5000, 1.6875, 0.7209], [3.0, 0.4752, 10.333, 2.6790, 0.3283]]
      .forEach(([M1, M2, pr, Tr, p0r]) => {
        const s = I.normalShock(M1);
        add('N1135', `shock M2 (M1 ${M1})`, s.M2, M2, 5e-4);
        add('N1135', `shock p2/p1 (M1 ${M1})`, s.p2_p1, pr, 5e-4);
        add('N1135', `shock T2/T1 (M1 ${M1})`, s.T2_T1, Tr, 5e-4);
        add('N1135', `shock p02/p01 (M1 ${M1})`, s.p02_p01, p0r, 5e-4);
      });
    [[1.5, 11.905], [2.0, 26.380], [3.0, 49.757]].forEach(([M, nu]) => add('N1135', `Prandtl-Meyer nu at M ${M} (deg)`, I.prandtlMeyer(M) * 180 / Math.PI, nu, 5e-4));
    add('N1135', 'Mach from A/A* 4.2346 (supersonic)', I.machFromArea(4.2346, true), 3.0, 5e-4);

    /* --- real gas reduces to the textbook in the cold, low-speed limit */
    const t = G.totalFromStatic(288.15, 101325, 0.3), g = G.gamma(288.15);
    add('limit', 'real Tt/T vs ideal at M 0.3, 288 K', t.Tt / 288.15, I.T0_T(0.3, g), 2e-5);
    add('limit', 'real Pt/P vs ideal at M 0.3, 288 K', t.Pt / 101325, I.p0_p(0.3, g), 2e-4);
    const s = G.sonic(300, 1e5);
    add('limit', 'real critical PR vs ideal, 300 K air', 1e5 / s.ps, I.critPR(G.gamma(260)), 2e-3);

    /* --- combustion products spot check */
    /* --- above the polynomial fit: frozen air from JANAF species (N2 37.405 / 37.777, O2 39.087 / 40.050, Ar 20.786 J/mol/K at 2,500 / 3,000 K) */
    add('JANAF', 'cp air 2,500 K (frozen)', G.cp(2500) / 1000, 1.2977, 0.02);
    add('JANAF', 'cp air 3,000 K (frozen)', G.cp(3000) / 1000, 1.3147, 0.02);
    add('JANAF', 'h(3,000) − h(2,000) air (MJ/kg), cp stays positive', (G.thermo.h(3000) - G.thermo.h(2000)) / 1e6, 1.290, 0.03);
    add('W&F', 'cp kerosene products f 0.02 at 1,000 K (kJ/kg/K)', G.cp(1000, 0.02) / 1000, 1.18, 0.02);

    /* --- FlowStation consistency */
    if (FS) {
      const fs = FS.fromStatic(288.15, 101325, 0.6, 100);
      const back = FS.create({ W: 100, Tt: fs.Tt, Pt: fs.Pt }).setMach(0.6);
      add('FS', 'FlowStation static T round trip', back.Ts, 288.15, 1e-7);
      add('FS', 'FlowStation static P round trip', back.Ps, 101325, 1e-7);
      const area = back.A; const viaA = FS.create({ W: 100, Tt: fs.Tt, Pt: fs.Pt }).setArea(area);
      add('FS', 'FlowStation Mach from area', viaA.MN, 0.6, 1e-5);
      const m = FS.mix(FS.create({ W: 10, Tt: 300, Pt: 2e5 }), FS.create({ W: 30, Tt: 900, Pt: 2e5, FAR: 0.02 }));
      const hIn = 10 * G.h(300) + 30 * G.h(900, 0.02);
      add('FS', 'FlowStation mix conserves enthalpy', m.W * m.ht, hIn, 1e-9);
    }
    return out;
  }
  function run(verbose) {
    const cs = cases(), bad = cs.filter(c => !(c.err <= c.tol));
    if (verbose) {
      const pad = (s, n) => String(s).padEnd(n);
      console.log(pad('source', 7) + pad('quantity', 52) + pad('kit', 14) + pad('reference', 14) + 'error');
      cs.forEach(c => console.log(pad(c.src, 7) + pad(c.what, 52) + pad((+c.got).toPrecision(6), 14) + pad((+c.ref).toPrecision(6), 14) +
        (c.err * 100).toFixed(4) + ' %' + (c.err <= c.tol ? '' : '   FAIL (limit ' + (c.tol * 100).toFixed(3) + ' %)')));
      console.log(`\n${cs.length - bad.length} of ${cs.length} reference cases within tolerance.`);
    }
    return { cases: cs, failed: bad.length };
  }
  return { cases, run };
});
