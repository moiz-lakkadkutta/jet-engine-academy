/* =====================================================================
   Phase 2 teaching models (spec §6.5–§6.8, §6.11) built on window.PHYS.
   Everything here is a thin layer of the shared physics so the numbers
   on n4, n5, n6, n7, n8, n12 and capstone A agree with each other and
   with the notebook. window.P2.selfTest() checks the copy's numbers.
   ===================================================================== */
(function (root) {
  const P = root.PHYS, C = P.C, clamp = P.clamp, lerp = P.lerp;
  const P2 = {};

  /* ---------- n4 "Share the load": take-off 2 min 100%, climb 15 min 85%, cruise 45%, descent 10% ---------- */
  P2.PROFILE = [ { name: 'Take-off', min: 2, p: 1.00 }, { name: 'Climb', min: 15, p: .85 }, { name: 'Cruise', min: 50, p: .45 }, { name: 'Descent', min: 18, p: .10 } ];
  P2.PTO = 3700; /* kW */
  P2.shareLoad = function (turb, eb) {
    turb = clamp(turb, .45, 1); eb = eb || 250;
    let E = 0; P2.PROFILE.forEach(s => { E += Math.max(0, s.p - turb) * P2.PTO * s.min / 60; });
    const motor = (1 - turb) * P2.PTO, mass = E / .9 / (eb * .8) * 1000;
    return { turb, motor, EkWh: E, mass, cruiseLoad: .45 / turb };
  };

  /* ---------- n4 chain efficiencies ---------- */
  P2.CHAIN = {
    conv: { eff: .985, label: 'Turbine → gearbox → propeller', note: 'A shaft and gearbox lose about 1 to 2%.' },
    parallel: { eff: .90, label: 'Battery → shaft (motor path)', note: 'Inverter, motor and wiring: about 90% from battery to shaft.' },
    series: { eff: .96 * .98 * .98 * .96 * .995, label: 'Turbine output → shaft', note: 'Generator 0.96 × converter 0.98 × converter 0.98 × motor 0.96 × cable 0.995.' },
    turbo: { eff: .96 * .98 * .98 * .96 * .995, label: 'Turbine output → shaft', note: 'The same double conversion, with no battery.' },
    elec: { eff: .90, label: 'Battery → shaft', note: 'Inverter, motor and wiring.' },
    fc: { eff: .90, label: 'Fuel-cell bus → shaft', note: 'The stack’s own losses come first: about 50% from hydrogen to bus.' }
  };

  /* ---------- n5 motor readouts (rated 1 MW at 20,000 rpm, 8 poles; rated load angle at 70% of pull-out) ---------- */
  P2.MOT = { poles: 8, Prated: 1e6, Nrated: 20000, Trated: 1e6 / (20000 * 2 * Math.PI / 60), loadRated: .7 };
  P2.motorAt = function (f, load) {
    const N = P.motor.syncRpm(f, P2.MOT.poles), w = N * 2 * Math.PI / 60;
    const Tmax = P2.MOT.Trated / P2.MOT.loadRated, T = clamp(load, 0, 1) * Tmax;
    const Pw = T * w; const L = P.motor.losses(P2.MOT.Prated, T, P2.MOT.Trated, Math.max(N, 1), P2.MOT.Nrated);
    const heat = L.total * (1 / .97 - 1) / .03; /* scale so the rated point gives 1/0.97 − 1 of 1 MW = 30.9 kW */
    return { N, w, T, P: Pw, heat, delta: P.motor.loadAngle(load), eta: Pw > 0 ? Pw / (Pw + heat) : 0 };
  };
  P2.cable = function (P_W, V) { const I = P_W / V, A = I / 3, kgpm = A * 1e-6 * 8960; return { I, A, kgpm }; };
  P2.backpack = function (EkWh, eb) {
    const b = P.motor.backpack;
    return { kerosene: EkWh * 1000 / b.kerosene, h2: EkWh * 1000 / b.lh2Tank, battery: EkWh * 1000 / ((eb || 200) * .9) };
  };

  /* ---------- n12 distributed propulsion ---------- */
  P2.span = { usable: 24, inner: 2.2, outer: 11 };
  P2.propY = function (N) { /* spanwise stations (one side), N even */ if (N <= 2) return [4.1]; const n = N / 2, out = []; for (let k = 0; k < n; k++) out.push(lerp(P2.span.inner + P.distProp.dN(N) / 2 - .3, P2.span.outer, n === 1 ? 0 : k / (n - 1))); return out; };
  P2.froudeHub = function (N) { const d = P.distProp.dN(N), A = N * Math.PI / 4 * d * d * (1 - .3 * .3), q = .5 * .55 * 140 * 140, T = 2 * 9300, CT = T / (q * A); return { d, A, CT, eta: 2 / (1 + Math.sqrt(1 + CT)) }; };
  P2.blownFrac = N => N >= 8 ? .8 : .8 * N / 10;
  P2.dist = function (N, VjV) {
    VjV = VjV || 1.6; const fb = P2.blownFrac(N), boost = 1 + fb * (VjV * VjV - 1), area = 1 / boost, drag = .35 * .6 * (1 - area);
    const Tper = 2 * 9300 / N, yo = N <= 2 ? 4.1 : P2.span.outer;
    return { fb, boost, area, drag, Tper, yaw: Tper * yo / 1000, lost: 1 / N, d: P.distProp.dN(N) };
  };
  /* landing speed (m/s) for the wing you chose: baseline 45 m/s with the full wing and no blowing */
  P2.landing = function (boost, areaFrac) { return 45 * Math.sqrt(1 / (boost * areaFrac)); };
  P2.bliSaving = function (frac) { const V0 = 231.3, a = P.distProp.bli(V0), b = P.distProp.bli(V0 * frac); return { free: a, wake: b, saving: 1 - b / a, Vin: V0 * frac, Vj: V0 * frac + 60 }; };

  /* ---------- n6 helpers ---------- */
  P2.Ucrit = (fuel, phi, T, d) => P.flame.gc(fuel, phi, T) * (d || .008) / 8;

  /* ---------- n7 liquid-hydrogen tank for the 50-seat aircraft ---------- */
  P2.INS = { foam: { k: .02, name: 'Foam' }, aerogel: { k: .006, name: 'Aerogel' }, vacuum: { k: .0002, name: 'Vacuum jacket' } };
  P2.tank = function (Rkm, ins, t, etaG, slab) {
    const b = P.hybrid(0, 250, Rkm, 4750, 250);
    const ker = b.fuel + b.res, mH2 = ker * 43 / 120, V = mH2 / 70.85, d = 2.5;
    const L = V / (Math.PI * d * d / 4);
    let A = Math.PI * d * L + Math.PI * d * d / 2;
    if (slab) { const h = .22, sp = 8, c = V / 2 / (sp * h); A = 2 * (2 * sp * c + 2 * sp * h + 2 * c * h); }
    const k = (P2.INS[ins] || P2.INS.foam).k, Q = k * A * 268 / t, kgph = Q / 446000 * 3600;
    const rows = slab ? 0 : Math.round((L + 2 * t + .6) / .8);
    const tankM = mH2 * (1 / etaG - 1);
    return { ker, Vker: ker / 800, mH2, V, L, A, Q, kgph, pctDay: kgph * 24 / mH2 * 100, rows, tankM, total: mH2 + tankM, pays: mH2 + tankM < ker };
  };

  /* ---------- n8 fuel-cell system for 1 MW of stack output ---------- */
  P2.iAtV = function (V) { let lo = 0, hi = 2.2; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (P.fuelCell.V(m) > V) lo = m; else hi = m; } return (lo + hi) / 2; };
  P2.fcSystem = function (V, hours, Pel) {
    Pel = Pel || 1e6; const i = P2.iAtV(V), p = V * i; /* W/cm² */
    const area = Pel / p / 1e4; /* m² */
    const heat = Pel * (1.254 - V) / V; /* W */
    const h2 = P.fuelCell.h2Flow(Pel, V) * hours * 3600; /* kg */
    const stack = 2.2 * area, cool = .25 * heat / 1000, tank = h2 * (1 / .35 - 1);
    return { i, p, area, heat, h2, stack, cool, tank, total: stack + cool + h2 + tank, eta: V / 1.254 };
  };
  P2.fcBest = function (hours) { let best = null; for (let V = .55; V <= .8501; V += .0025) { const r = P2.fcSystem(V, hours); if (!best || r.total < best.total) best = Object.assign({ V }, r); } return best; };

  /* ---------- self-test: the numbers the copy quotes ---------- */
  P2.selfTest = function () {
    const res = []; const T = (n, got, want, tol) => res.push({ name: n, got, want, ok: got != null && Math.abs(got - want) <= Math.abs(want) * tol });
    const s = P2.shareLoad(.7); T('share motor kW', s.motor, 1110, .005); T('share battery kWh', s.EkWh, 176, .01); T('share battery kg', s.mass, 980, .01); T('share cruise load', s.cruiseLoad, .643, .01);
    T('series chain', P2.CHAIN.series.eff, .88, .01);
    const m = P2.motorAt(1333.3, .7); T('motor rpm', m.N, 20000, .002); T('motor torque', m.T, 477, .005); T('motor power kW', m.P / 1000, 1000, .005); T('motor heat kW', m.heat / 1000, 30.9, .01);
    T('cable 540 V kg/m', P2.cable(1e6, 540).kgpm, 5.5, .01); T('cable 3000 V kg/m', P2.cable(1e6, 3000).kgpm, 1.0, .01); T('cable 540 V A', P2.cable(1e6, 540).I, 1850, .005);
    const bp = P2.backpack(1700, 200); T('backpack kerosene', bp.kerosene, 410, .01); T('backpack H2', bp.h2, 420, .015); T('backpack battery', bp.battery, 9400, .01);
    T('froude 2 props', P2.froudeHub(2).eta, .963, .002); T('froude 2 CT', P2.froudeHub(2).CT, .159, .01); T('froude 12 props', P2.froudeHub(12).eta, .972, .002); T('froude 16 props', P2.froudeHub(16).eta, .963, .002); T('area 12 props', P2.froudeHub(12).A, 29.0, .01);
    const d12 = P2.dist(12); T('blown boost', d12.boost, 2.248, .005); T('wing area', d12.area, .445, .01); T('cruise drag', d12.drag, .117, .02); T('yaw 12', d12.yaw, 17, .01); T('yaw 2', P2.dist(2).yaw, 38, .01);
    T('BLI 85%', P2.bliSaving(.85).saving, .13, .03); T('BLI 80%', P2.bliSaving(.8).saving, .176, .03);
    T('Ucrit kerosene 800 K', P2.Ucrit('kerosene', 1, 800), 15.2, .01); T('Ucrit H2 φ0.5 800 K', P2.Ucrit('H2', .5, 800), 16.5, .01);
    const nx = P.flame.noxIndex('H2', 1, .15); T('micromix NOx', nx, 20, .05);
    const tk = P2.tank(1000, 'foam', .15, .35); T('tank kerosene 1000 km', tk.ker, 1530, .005); T('tank H2', tk.mH2, 548, .005); T('tank V', tk.V, 7.7, .01); T('tank L', tk.L, 1.6, .02); T('tank A', tk.A, 22, .02); T('tank Q', tk.Q, 790, .01); T('tank kg/h', tk.kgph, 6.4, .01); T('tank %/day', tk.pctDay, 28, .02); T('tank rows', tk.rows, 3, 0);
    const tv = P2.tank(1000, 'vacuum', .05, .35); T('vacuum Q', tv.Q, 24, .02); T('vacuum %/day', tv.pctDay, .8, .06);
    T('slab area', P2.tank(1000, 'foam', .15, .35, true).A, 79, .03); T('rows 2000 km', P2.tank(2000, 'foam', .15, .35).rows, 5, 0);
    const fc = P2.fcBest(2); T('FC best V 2 h', fc.V, .69, .02); T('FC best mass 2 h', fc.total, 850, .03);
    T('FC best V 6 h higher', P2.fcBest(6).V > fc.V ? 1 : 0, 1, 0);
    T('FC 2 MW 0.65 V kg/h', P.fuelCell.h2Flow(2e6, .65) * 3600, 115.7, .005);
    return { pass: res.filter(r => r.ok).length, fail: res.filter(r => !r.ok), total: res.length, all: res };
  };

  root.P2 = P2;
  if (typeof module !== 'undefined' && module.exports) module.exports = P2;
})(typeof window !== 'undefined' ? window : globalThis);
