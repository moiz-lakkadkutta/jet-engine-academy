/* Jet Engine Academy · Experimental engines lab · pluggable parts for the "Build your own engine" sandbox.

   Load after kit/physics/gas.js (JetGas), then src/xthermo.js (and src/models.js for the ramjet / scramjet parts).  In the browser each part registers
   itself into window.SandboxComponents if it exists; in Node, require() returns { parts, registerAll }.

   Interface (draft agreed with the sandbox thread; sign conventions: power INTO this part is positive):
     { id, name, category, status, ports: { gasIn: n, gasOut: n, shaft: 'in'|'out'|null, elec: 'in'|'out'|null, heat: 'in'|'out'|null },
       params: [{ key, label, unit, min, max, step, default, help }],
       solve(io, params, ctx) -> { out: gasState | gasState[], shaftPower_W, elecPower_W, heat_W, thrust_N, fuel_kgps, fuelPower_W, notes: [] } }
   io: { gas: [gasState...], shaft_W, elec_W, heat_W }  (a bare gasState is accepted too)
   gasState: { W, Tt, Pt, FAR, Y?, fuel?, Vdef? }   SI units.   ctx: { alt_m, mach, dT_K, V0, ambient: { T, P, rho, a } }
   Every part says how sure we are (status) and what it leaves out (help). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./src/xthermo.js'), require('./src/models.js'));
  else { var api = factory(root.XThermo, root.XModels); root.XLabParts = api; if (root.SandboxComponents && root.SandboxComponents.register) api.registerAll(root.SandboxComponents); }
})(typeof self !== 'undefined' ? self : this, function (X, M) {
  'use strict';
  function norm(io) { if (io && io.Tt != null) return { gas: [io] }; io = io || {}; io.gas = io.gas || []; return io; }
  function gs(s) { // fill composition if a plain core-style state arrives (kerosene products by FAR)
    if (s.Y) return X.clone(s);
    var a = X.airState(s.W / (1 + (s.FAR || 0)), s.Tt, s.Pt);
    if (s.FAR > 0) { var b = X.burntY(a, a.W * s.FAR, s.fuel || 'jetA'); a.Y = b.Y; a.W = s.W; a.FAR = s.FAR; a.fuel = s.fuel || 'jetA'; }
    return a;
  }
  function P(key, label, unit, min, max, step, def, help) { return { key: key, label: label, unit: unit, min: min, max: max, step: step, default: def, help: help || '' }; }
  // exit temperature: follows the sandbox throttle off-design when the host offers ctx.burnerT
  function T4of(p, ctx, io) { var t = ctx && typeof ctx.burnerT === 'function' ? ctx.burnerT(p.T4, null, io.gas[0]) : p.T4; return t > 0 ? t : p.T4; }
  var parts = [];
  var DESC = {
    propfan: 'Like rowing with a giant oar instead of a teaspoon: huge open blades push lots of air gently. Without a nacelle the blades can be far larger, so propulsive efficiency rises, until the helical tip Mach number nears 1 and shock losses bite.',
    gearbox: 'Like bicycle gears, it lets the fan turn slowly while the turbine spins fast. A planetary gearbox at about 3:1 loses around half a percent of the power as heat in the oil.',
    thirdStream: "Like a car's gearbox for air: a valve chooses whether outer air is pushed hard or gently. An extra low-pressure stream trades thrust for efficiency in flight and also gives a cool air source for heat loads.",
    motor: 'Like the motor in an electric scooter, it turns electricity into shaft power. Modern aircraft motors convert about 95 to 98 percent; the rest is heat that must be carried away.',
    generator: 'A motor run backwards: the shaft spins it and electricity comes out. About 95 to 98 percent efficient, it lets one turbine feed many fans through cables.',
    powerElectronics: 'Like the charger brick for a laptop, it shapes electricity for the motor. Inverters and cables lose a few percent as heat and add weight that grows with power.',
    battery: "Like a phone battery scaled up to a car or a truck. Today's cells store about 0.25 kWh per kg, roughly fifty times less than kerosene, which is why batteries help with boost rather than whole flights.",
    h2burner: 'Burns hydrogen instead of kerosene: the same heat comes from about a third of the fuel mass, and the exhaust is water vapour instead of carbon dioxide. Cryogenic hydrogen is also a heat sink before it burns.',
    intercooler: "Like a car turbo's intercooler: cooling air between compressors makes the second one's job easier. Less compressor work per kilogram, but extra fuel is needed to heat the cooler air back up.",
    recuperator: 'Like a heat-recovery fan in a house, it passes exhaust heat back to the air going into the burner. Less fuel is needed for the same turbine temperature, at the cost of weight and pressure loss.',
    pressureGainCombustor: 'Like a pressure cooker that bangs instead of simmers: detonation burns so fast that pressure rises instead of falling. The ideal gain follows the Humphrey cycle; real exit flow is unsteady and hard on turbines.',
    ramBurner: 'Like blowing on a campfire at supersonic speed: the intake squeezes the air, so no compressor is needed. Combustion is subsonic, and above about 2200 K dissociation starts to hold back heat.',
    scramjet: 'Like lighting a match in a hurricane: the air never slows below supersonic while fuel burns. It works from about Mach 5, where slowing the air fully would make it too hot to add more heat.',
    precooler: 'Like breath on a frosty window: liquid hydrogen chills the incoming air before the compressor. Cooler air is far easier to compress, so the engine keeps working at very high Mach, if frost can be prevented.',
    bliIntake: 'Like a swimmer drafting behind another: the engine swallows the slow air next to the fuselage. Re-energising that wake saves propulsive power, but the uneven inflow costs fan efficiency.',
    ductedFanArray: 'Like replacing one big shower head with a row of garden sprinklers: many small electric fans push air more gently over a wider span. Higher propulsive efficiency and wing integration, minus electrical losses and duct drag.'
  };
  function add(o) { if (!o.desc) o.desc = DESC[o.id.replace('xlab.', '')] || ''; parts.push(o); return o; }

  add({ id: 'xlab.propfan', name: 'Open rotor / propfan', category: 'Propulsors', status: 'ground', ports: { gasIn: 0, gasOut: 0, shaft: 'in' },
    params: [P('D', 'Diameter', 'm', 1, 6, 0.1, 4.2), P('contra', 'Counter-rotating (1 = yes)', '', 0, 1, 1, 1), P('tipSpeed', 'Tip speed', 'm/s', 150, 280, 5, 225), P('gearEta', 'Gearbox efficiency', '', 0.97, 0.998, 0.001, 0.99)],
    solve: function (io, p, ctx) {
      io = norm(io); var Pin = Math.max(0, io.shaft_W || 0) * p.gearEta, a = ctx.ambient, Mh = Math.sqrt(ctx.mach * ctx.mach + Math.pow(p.tipSpeed / a.a, 2));
      var comp = Math.min(0.5, 1.4 * Math.pow(Math.max(0, Mh - 0.95), 2));
      var ad = X.actuatorDisk(Pin, ctx.V0, a.rho, p.D, { hub: 0.3, etaProfile: 0.93 - comp, swirlLoss: p.contra ? 0.01 : 0.07 });
      return { out: [], shaftPower_W: io.shaft_W || 0, thrust_N: ad.T, heat_W: (io.shaft_W || 0) * (1 - p.gearEta), notes: ['Propfan efficiency ' + (ad.eta * 100).toFixed(1) + ' %, helical tip Mach ' + Mh.toFixed(2)] };
    } });

  add({ id: 'xlab.gearbox', name: 'Planetary gearbox', category: 'Shafts', status: 'flying', ports: { shaft: 'in', shaftOut: 'out' },
    params: [P('ratio', 'Speed ratio', ':1', 1, 6, 0.1, 3.1), P('eta', 'Efficiency', '', 0.97, 0.998, 0.001, 0.995)],
    solve: function (io, p) { io = norm(io); var Pin = io.shaft_W || 0; return { out: [], shaftPower_W: Pin * p.eta, heat_W: Pin * (1 - p.eta), notes: ['Heat to the oil: ' + (Pin * (1 - p.eta) / 1000).toFixed(0) + ' kW'] }; } });

  add({ id: 'xlab.thirdStream', name: 'Adaptive third stream (fan tip + valve)', category: 'Ducts', status: 'ground', ports: { gasIn: 1, gasOut: 1, shaft: 'in' },
    params: [P('PR', 'Pressure ratio', '', 1.05, 2.5, 0.05, 1.6), P('eta', 'Polytropic efficiency', '', 0.8, 0.94, 0.01, 0.9), P('open', 'Valve open (0 to 1)', '', 0, 1, 0.05, 1)],
    solve: function (io, p) { io = norm(io); var s = gs(io.gas[0]); s.W *= p.open; var c = X.compress(s, p.PR, p.eta), o = X.duct(c.out, 0.02); return { out: o, shaftPower_W: c.power, heat_W: 0, notes: ['Valve closed air must spill or go elsewhere'] }; } });

  add({ id: 'xlab.motor', name: 'Electric motor', category: 'Electric', status: 'flying', ports: { elec: 'in', shaft: 'out' },
    params: [P('eta', 'Efficiency', '', 0.85, 0.995, 0.005, 0.97), P('Pmax', 'Rated power', 'MW', 0.1, 20, 0.1, 2)],
    solve: function (io, p) { io = norm(io); var Pe = Math.min(io.elec_W || 0, p.Pmax * 1e6 / p.eta); return { out: [], shaftPower_W: -Pe * p.eta, elecPower_W: Pe, heat_W: Pe * (1 - p.eta), notes: [] }; } });

  add({ id: 'xlab.generator', name: 'Generator', category: 'Electric', status: 'flying', ports: { shaft: 'in', elec: 'out' },
    params: [P('eta', 'Efficiency', '', 0.85, 0.995, 0.005, 0.97)],
    solve: function (io, p) { io = norm(io); var Ps = io.shaft_W || 0; return { out: [], shaftPower_W: Ps, elecPower_W: -Ps * p.eta, heat_W: Ps * (1 - p.eta), notes: [] }; } });

  add({ id: 'xlab.powerElectronics', name: 'Inverter + cables', category: 'Electric', status: 'flying', ports: { elec: 'in', elecOut: 'out' },
    params: [P('eta', 'Efficiency', '', 0.9, 0.995, 0.005, 0.97)],
    solve: function (io, p) { io = norm(io); var Pe = io.elec_W || 0; return { out: [], elecPower_W: -Pe * p.eta, heat_W: Pe * (1 - p.eta), notes: [] }; } });

  add({ id: 'xlab.battery', name: 'Battery pack', category: 'Electric', status: 'flying', ports: { elec: 'out' },
    params: [P('P', 'Power drawn', 'MW', 0, 10, 0.05, 1), P('Wh', 'Specific energy (pack)', 'Wh/kg', 150, 1000, 10, 250), P('min', 'Minutes at this power', 'min', 1, 120, 1, 10), P('eta', 'Discharge efficiency', '', 0.85, 0.99, 0.01, 0.95)],
    solve: function (io, p) { var Pout = p.P * 1e6, E = Pout / p.eta * p.min * 60, m = E / 3600 / p.Wh; return { out: [], elecPower_W: -Pout, energyIn_W: Pout / p.eta, heat_W: Pout * (1 / p.eta - 1), mass_kg: m, notes: ['Battery mass ' + m.toFixed(0) + ' kg (kerosene with the same energy: ' + (E / 43.1e6).toFixed(0) + ' kg)'] }; } });

  add({ id: 'xlab.h2burner', name: 'Hydrogen combustor', category: 'Combustion', status: 'ground', ports: { gasIn: 1, gasOut: 1, heat: 'in' },
    params: [P('T4', 'Exit temperature', 'K', 900, 2200, 10, 1650), P('dP', 'Pressure loss', '', 0, 0.08, 0.005, 0.04), P('Tfuel', 'Fuel delivery temperature', 'K', 40, 600, 10, 250)],
    solve: function (io, p, ctx) { io = norm(io); var s = gs(io.gas[0]), b = X.burn(s, { T4: T4of(p, ctx, io), fuel: 'H2', dPqP: p.dP, Tfuel: p.Tfuel });
      return { out: b.out, fuel_kgps: b.Wf, fuelPower_W: b.fuelPower, heatSinkAvailable_W: b.Wf * X.h2HeatSink(p.Tfuel), notes: ['Water vapour made: ' + (b.Wf * X.FUELS.H2.dm.H2O).toFixed(3) + ' kg/s; no CO2'] }; } });

  add({ id: 'xlab.intercooler', name: 'Intercooler (two-stream heat exchanger)', category: 'Heat exchangers', status: 'ground', ports: { gasIn: 2, gasOut: 2 },
    params: [P('eff', 'Effectiveness', '', 0.2, 0.95, 0.05, 0.65), P('dPh', 'Hot-side pressure loss', '', 0, 0.08, 0.005, 0.03), P('dPc', 'Cold-side pressure loss', '', 0, 0.08, 0.005, 0.01)],
    solve: function (io, p) { io = norm(io); var h = gs(io.gas[0]), c = gs(io.gas[1]); if (h.Tt < c.Tt) { var t = h; h = c; c = t; }
      var Cm = Math.min(h.W * X.cp(h.Tt, h.Y), c.W * X.cp(c.Tt, c.Y)), Q = p.eff * Cm * (h.Tt - c.Tt);
      return { out: [X.heat(h, -Q, p.dPh), X.heat(c, Q, p.dPc)], heat_W: 0, notes: ['Heat moved: ' + (Q / 1e6).toFixed(2) + ' MW'] }; } });

  add({ id: 'xlab.recuperator', name: 'Recuperator (exhaust heat back to the burner air)', category: 'Heat exchangers', status: 'ground', ports: { gasIn: 2, gasOut: 2 },
    params: [P('eff', 'Effectiveness', '', 0.2, 0.95, 0.05, 0.6), P('dPh', 'Hot-side pressure loss', '', 0, 0.08, 0.005, 0.04), P('dPc', 'Cold-side pressure loss', '', 0, 0.08, 0.005, 0.03)],
    solve: function (io, p) { io = norm(io); var a = gs(io.gas[0]), b = gs(io.gas[1]), swap = a.Tt < b.Tt, h = swap ? b : a, c = swap ? a : b;
      var Cm = Math.min(h.W * X.cp(h.Tt, h.Y), c.W * X.cp(c.Tt, c.Y)), Q = Math.max(0, p.eff * Cm * (h.Tt - c.Tt)), ho = X.heat(h, -Q, p.dPh), co = X.heat(c, Q, p.dPc);
      return { out: swap ? [co, ho] : [ho, co], notes: ['Heat recycled: ' + (Q / 1e6).toFixed(2) + ' MW'] }; } });

  add({ id: 'xlab.pressureGainCombustor', name: 'Detonation combustor (RDE / PDE)', category: 'Combustion', status: 'ground', ports: { gasIn: 1, gasOut: 1 },
    params: [P('T4', 'Exit temperature', 'K', 900, 2200, 10, 1650), P('ratio', 'Total-pressure ratio (0.96 = normal burner)', '', 0.85, 1.4, 0.005, 1.05), P('fuelIsH2', 'Hydrogen fuel (1 = yes)', '', 0, 1, 1, 0)],
    solve: function (io, p, ctx) { io = norm(io); var T4 = T4of(p, ctx, io), s = gs(io.gas[0]), b = X.burn(s, { T4: T4, fuel: p.fuelIsH2 ? 'H2' : 'jetA', dPqP: 0 }), ideal = M.humphreyGain(s.Tt, T4, 1.33);
      var o = X.clone(b.out, { Pt: s.Pt * Math.min(p.ratio, ideal) }); return { out: o, fuel_kgps: b.Wf, fuelPower_W: b.fuelPower, notes: ['Ideal constant-volume limit here: ' + ideal.toFixed(2) + (p.ratio > ideal ? ' (your ratio was capped at it)' : ''), 'Speculative: unsteady exit flow and turbine losses not modelled'] }; } });

  add({ id: 'xlab.ramBurner', name: 'Ramjet burner (subsonic)', category: 'High speed', status: 'flying', ports: { gasIn: 1, gasOut: 1 },
    params: [P('phi', 'Equivalence ratio', '', 0.2, 1, 0.01, 0.8), P('fuelIsH2', 'Hydrogen fuel (1 = yes)', '', 0, 1, 1, 0), P('eta', 'Combustion efficiency', '', 0.8, 1, 0.01, 0.97)],
    solve: function (io, p) { io = norm(io); var s = gs(io.gas[0]), f = p.fuelIsH2 ? 'H2' : 'jetA', Wf = p.phi * X.FUELS[f].FARst * s.W, b = X.burn(s, { Wf: Wf, fuel: f, dPqP: 0.05, eta: p.eta });
      return { out: b.out, fuel_kgps: Wf, fuelPower_W: b.fuelPower, notes: b.out.Tt > 2200 ? ['Above about 2200 K dissociation (ignored here) would hold back some heat'] : [] }; } });

  add({ id: 'xlab.scramjet', name: 'Scramjet flowpath (intake + supersonic combustor + nozzle)', category: 'High speed', status: 'flown', ports: { gasIn: 1, gasOut: 0 },
    params: [P('psi', 'Intake temperature ratio T3/T0', '', 3, 12, 0.1, 6.5), P('phi', 'Equivalence ratio', '', 0.2, 1.2, 0.01, 1), P('fuelIsH2', 'Hydrogen fuel (1 = yes)', '', 0, 1, 1, 1)],
    solve: function (io, p, ctx) { io = norm(io); var W = io.gas[0] ? io.gas[0].W : 10;
      var r = M.engines.scramjet({ psi: p.psi, phi: p.phi, fuel: p.fuelIsH2 ? 'H2' : 'jetA', etaC: 0.9, etaB: 0.9, etaE: 0.9, friction: 0.03, pExit: 1 }, { alt: ctx.alt_m, M: ctx.mach, dT: ctx.dT_K });
      var k = W / 10; return { out: [], thrust_N: (r.Fg || 0) * k, fuel_kgps: r.Wf * k, fuelPower_W: r.fuelPower * k, notes: r.warnings.map(function (w) { return w.text; }).concat(['Gross thrust: ram drag is charged by the sandbox inlet']) }; } });

  add({ id: 'xlab.precooler', name: 'Precooler (cryogenic hydrogen heat sink)', category: 'Heat exchangers', status: 'concept', ports: { gasIn: 1, gasOut: 1, heat: 'out' },
    params: [P('Tout', 'Air exit temperature', 'K', 100, 600, 5, 150), P('dP', 'Pressure loss', '', 0, 0.1, 0.005, 0.05), P('TH2', 'Hydrogen exit temperature', 'K', 200, 1100, 10, 900)],
    solve: function (io, p) { io = norm(io); var s = gs(io.gas[0]), Q = Math.max(0, s.W * (X.h(s.Tt, s.Y) - X.h(p.Tout, s.Y))), o = X.heat(s, -Q, p.dP), WH2 = Q / X.h2HeatSink(p.TH2);
      return { out: o, heat_W: -Q, h2Needed_kgps: WH2, notes: ['Needs at least ' + WH2.toFixed(3) + ' kg/s of liquid hydrogen as coolant', 'Frost control assumed; concept-level model'] }; } });

  add({ id: 'xlab.bliIntake', name: 'Boundary-layer-ingesting intake', category: 'Intakes', status: 'ground', ports: { gasIn: 0, gasOut: 1 },
    params: [P('W', 'Air swallowed', 'kg/s', 1, 800, 1, 100), P('frac', 'Share that is boundary layer', '', 0, 1, 0.01, 0.4), P('deficit', 'Velocity deficit of that air', '', 0, 0.6, 0.01, 0.3)],
    solve: function (io, p, ctx) { var a = ctx.ambient, V0 = ctx.V0, Wb = p.W * p.frac, Vb = V0 * (1 - p.deficit);
      var Ttb = X.TofH(X.h(a.T) + 0.5 * Vb * Vb), Ptb = a.P * Math.exp((X.phi(Ttb) - X.phi(a.T)) / X.Rmix(X.AIR_Y)), fs = X.freestream(ctx.alt_m, ctx.mach, ctx.dT_K);
      var o = X.mix(X.airState(Wb, Ttb, Ptb), X.airState(p.W - Wb, fs.Tt, fs.Pt), 0); o.Vdef = p.deficit * p.frac;
      return { out: o, thrust_N: -(Wb * Vb + (p.W - Wb) * V0), notes: ['This intake charges its own (reduced) ram drag; ram drag saved: ' + ((p.W * V0 - (Wb * Vb + (p.W - Wb) * V0)) / 1000).toFixed(2) + ' kN', 'Fan efficiency should be lowered about 1 to 2 points for distortion'] }; } });

  add({ id: 'xlab.ductedFanArray', name: 'Distributed electric fan array', category: 'Propulsors', status: 'ground', ports: { elec: 'in' },
    params: [P('n', 'Number of fans', '', 1, 40, 1, 12), P('D', 'Fan diameter', 'm', 0.3, 2.5, 0.05, 1.1), P('motorEta', 'Motor efficiency', '', 0.85, 0.995, 0.005, 0.97), P('deficit', 'Inflow velocity deficit (BLI)', '', 0, 0.4, 0.01, 0)],
    solve: function (io, p, ctx) { io = norm(io); var Pe = Math.max(0, io.elec_W || 0), per = Pe * p.motorEta / p.n, Vin = ctx.V0 * (1 - p.deficit), ad = X.actuatorDisk(per, Vin, ctx.ambient.rho, p.D, { hub: 0.3, etaProfile: 0.93, swirlLoss: 0 });
      return { out: [], elecPower_W: Pe, thrust_N: ad.T * p.n, heat_W: Pe * (1 - p.motorEta), notes: ['Disk loading ' + ad.diskLoading.toFixed(0) + ' N/m2'] }; } });

  function registerAll(reg) { parts.forEach(function (c) { try { reg.register(c); } catch (e) { if (typeof console !== 'undefined') console.warn('xlab part', c.id, e); } }); return parts.length; }
  return { parts: parts, registerAll: registerAll };
});
