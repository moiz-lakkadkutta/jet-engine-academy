/* Jet Engine Academy · Experimental engines lab · catalogue
   For each engine: what it is, how sure we are it works (status), the knobs a learner can turn,
   the story (hook, analogy, how it works), challenges with automatic checks, and open-literature sources.
   Pure data + small check functions; browser and Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.XCatalog = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function ts(r) { return r.TSFCinst != null ? r.TSFCinst : r.TSFC; }   // fuel per unit of thrust the aircraft actually receives

  var STATUS = {
    flying:  { label: 'Flying today', tone: 'ok', help: 'In airline or military service now.' },
    flown:   { label: 'Flight-tested', tone: 'ok', help: 'Has flown as a demonstrator or research vehicle, not yet in service.' },
    ground:  { label: 'Ground-tested', tone: 'mid', help: 'Rig or full-scale ground tests in the open literature; not yet flown as a propulsion system.' },
    concept: { label: 'Concept', tone: 'spec', help: 'Studied on paper and in component tests; the whole engine has never run.' }
  };

  var THRUST = { key: 'Freq', label: 'Thrust the aircraft needs (cruise, per engine)', unit: 'kN', min: 15, max: 40, step: 1, def: 25, scale: 1000, help: 'About 22 to 28 kN per engine is typical for a single-aisle airliner in cruise.' };
  var T4 = function (def, min, max) { return { key: 'T4', label: 'Turbine entry temperature', unit: 'K', min: min || 1400, max: max || 2000, step: 10, def: def, help: 'How hot the gas is when it hits the first turbine blades. Hotter means more work from each kilogram of air, but needs better cooling and materials.' }; };
  var OPR = function (def, min, max) { return { key: 'OPR', label: 'Overall pressure ratio', unit: '', min: min || 20, max: max || 70, step: 1, def: def, help: 'How many times the engine squeezes the air before burning fuel. Higher squeezes give better thermal efficiency, up to the point where the compressor exit gets too hot.' }; };
  var CRUISE = { alt: 10668, M: 0.78, dT: 0 };

  var E = [
  /* ------------------------------------------------------------------ */
  { id: 'baseline', name: 'Today\'s turbofan', short: 'The reference: a 2020s single-aisle engine', status: 'flying', group: 'Reference', regime: [0, 0.9], color: '#9aa3ad',
    flight: CRUISE, flightRange: { M: [0, 0.9], alt: [0, 13000] },
    params: [THRUST, { key: 'BPR', label: 'Bypass ratio', unit: '', min: 4, max: 13, step: 0.5, def: 11, help: 'Kilograms of air that go around the core for every kilogram that goes through it.' },
      { key: 'FPR', label: 'Fan pressure ratio', unit: '', min: 1.3, max: 1.9, step: 0.01, def: 1.45 }, OPR(45), T4(1650)],
    hook: 'Every experiment in this lab is measured against this engine: a modern high-bypass turbofan like the ones on today\'s single-aisle airliners.',
    analogy: 'Think of it as the control group in an experiment. Change one idea, and see if it beats the reigning champion.',
    how: ['A big fan pushes most of the air gently around the outside: that is most of the thrust.', 'A small hot core squeezes, burns and expands the rest to drive the fan.', 'About a third of the fuel\'s energy ends up pushing the aircraft along; the rest leaves as warm, fast exhaust.'],
    model: 'Design-point ("rubber engine") cycle with variable-cp gas properties, cooled HP turbine, separate jets. Sized each time to give the thrust you ask for.',
    challenges: [
      { text: 'Get the engine\'s fuel use (TSFC) below 16.5 g/kN/s at cruise without going above 1750 K.', check: function (r, p) { return ts(r) < 16.5 && p.T4 <= 1750; } },
      { text: 'Find out what happens to fuel use if you double the bypass ratio from 6 to 12. Then open the geared turbofan to see why airlines didn\'t just keep going.', check: function (r, p) { return p.BPR >= 12; } }
    ],
    sources: [['Walsh & Fletcher, Gas Turbine Performance (2nd ed., 2004)', null], ['Saravanamuttoo et al., Gas Turbine Theory (7th ed.)', null], ['NASA Glenn: turbofan basics', 'https://www.grc.nasa.gov/www/k-12/airplane/aturbf.html']]
  },
  /* ------------------------------------------------------------------ */
  { id: 'gtf', name: 'Geared ultra-high-bypass', short: 'A gearbox lets a huge fan turn slowly', status: 'flying', group: 'Bigger, slower fans', regime: [0, 0.85], color: '#5aa9ff',
    flight: CRUISE, flightRange: { M: [0, 0.88], alt: [0, 13000] },
    params: [THRUST, { key: 'BPR', label: 'Bypass ratio', unit: '', min: 5, max: 28, step: 0.5, def: 15, help: 'Today\'s geared fans run at about 12. Studies push to 15 to 20 and beyond.' },
      { key: 'geared', label: 'Fan gearbox', type: 'toggle', def: true, help: 'With a gearbox the fan turns at about a third of the low-pressure turbine\'s speed, so both can spin at their best speed.' },
      { key: 'gearEta', label: 'Gearbox efficiency', unit: '', min: 0.98, max: 0.997, step: 0.001, def: 0.995, help: 'Even 99.5 % efficient, a gearbox carrying 20 MW at take-off turns about 100 kW into heat in the oil.', level: 2 },
      { key: 'install', label: 'Count nacelle drag and engine weight', type: 'toggle', def: true, help: 'A bigger fan needs a bigger, heavier nacelle. Turn this off to see the engine on its own.' },
      OPR(50, 30, 70), T4(1700)],
    hook: 'Why not just make the fan bigger and bigger? Bigger fans push more air more gently, and that is more efficient. But a big fan must turn slowly, and the turbine that drives it wants to spin fast.',
    analogy: 'Bicycle gears: your legs like one speed and the wheel likes another. A gearbox lets each turn at its happiest speed.',
    how: ['A planetary gearbox, about 3:1, sits between the fan and the low-pressure turbine.', 'The fan turns slowly enough for its tips to stay near the speed of sound while the turbine spins fast with fewer stages.', 'The catch: every metre of fan diameter adds nacelle drag and weight, so there is a best bypass ratio, not "as big as possible".'],
    model: 'Same cycle as the reference engine plus a gearbox loss (shown as heat), a best fan pressure ratio for each bypass ratio, nacelle drag from wetted area and engine weight converted to drag through lift-to-drag ratio 17. Approximate installation model.',
    challenges: [
      { text: 'Find the bypass ratio with the lowest installed fuel use (nacelle drag and weight on). Is it at the top of the slider?', check: function (r, p) { return p.install && p.geared && p.BPR >= 14 && p.BPR <= 24; } },
      { text: 'Switch the gearbox off at bypass ratio 16. How much worse does it get?', check: function (r, p) { return !p.geared && p.BPR >= 15; } }
    ],
    sources: [['Pratt & Whitney GTF engine overview', 'https://www.prattwhitney.com/en/products/commercial-engines/gtf'], ['Kurzke & Halliwell, Propulsion and Power (2018): optimum bypass ratio', null], ['NASA: Ultra-high bypass ratio engine studies (NASA/TM-2012-217710 and related)', 'https://ntrs.nasa.gov/']]
  },
  /* ------------------------------------------------------------------ */
  { id: 'openRotor', name: 'Open rotor (open fan)', short: 'Throw away the nacelle', status: 'ground', group: 'Bigger, slower fans', regime: [0, 0.8], color: '#45d0b4',
    flight: { alt: 10668, M: 0.75, dT: 0 }, flightRange: { M: [0, 0.86], alt: [0, 13000] },
    params: [THRUST, { key: 'D', label: 'Blade diameter', unit: 'm', min: 2.5, max: 5.0, step: 0.1, def: 4.2, help: 'Published open-fan demonstrator designs are around 4 m.' },
      { key: 'contra', label: 'Two rotors (counter-rotating)', type: 'toggle', def: true, help: 'A second row spinning the other way (or a row of fixed vanes) straightens out the swirl the first row leaves behind.' },
      { key: 'tipSpeed', label: 'Blade tip speed', unit: 'm/s', min: 180, max: 260, step: 5, def: 225 },
      { key: 'blades', label: 'Blades per rotor', unit: '', min: 6, max: 14, step: 1, def: 12, level: 2 },
      OPR(45, 25, 65), T4(1700)],
    hook: 'A turbofan\'s fan is limited by its nacelle: double the diameter and the nacelle\'s drag and weight eat the gain. So remove the nacelle and let huge blades work in the open air.',
    analogy: 'Rowing with a giant oar instead of a teaspoon: the oar moves lots of water slowly, the spoon splashes a little water fast. Same push, far less effort.',
    how: ['A gas-turbine core drives a free power turbine and a gearbox.', 'Two rows of large swept blades (or one row plus fixed vanes) push an enormous amount of air just a little faster.', 'Propulsive efficiency climbs past 85 %. The costs: noise, blade tips near the speed of sound, and a slightly slower cruise.'],
    model: 'Gas generator + free power turbine; propfan as an actuator disk with blade-drag, swirl and helical-tip-Mach losses (approximate). No ducts, so no nacelle drag over the blades. Noise is not modelled.',
    challenges: [
      { text: 'Beat today\'s turbofan fuel use by at least 15 % at Mach 0.75.', check: function (r, p, c) { return c && ts(r) < 0.85 * ts(c) && r.M <= 0.76; } },
      { text: 'Fly at Mach 0.85. Find the tip speed that keeps the blade efficiency highest.', check: function (r) { return r.M >= 0.84; } }
    ],
    sources: [['CFM RISE program (GE Aerospace & Safran)', 'https://www.geaerospace.com/cfm-rise-program'], ['Safran: Open Fan advances toward flight test (2026)', 'https://www.safran-group.com/pressroom/open-fan-advances-toward-flight-test-demonstration-decade-2026-07-18'], ['Hager & Vrabel, Advanced Turboprop Project, NASA SP-495 (1988)', 'https://ntrs.nasa.gov/citations/19890003194']]
  },
  /* ------------------------------------------------------------------ */
  { id: 'adaptive', name: 'Adaptive three-stream', short: 'One engine, two personalities', status: 'ground', group: 'New cycles', regime: [0, 2], color: '#c38bff',
    flight: { alt: 9000, M: 0.9, dT: 0 }, flightRange: { M: [0, 2.0], alt: [0, 15000] },
    params: [{ key: 'Freq', label: 'Thrust the aircraft needs', unit: 'kN', min: 15, max: 60, step: 1, def: 25, scale: 1000 },
      { key: 'mode', label: 'Mode: high thrust ↔ efficient cruise', unit: '', min: 0, max: 1, step: 0.05, def: 1, help: '0 shuts the third stream (all outer air through the high-pressure fan). 1 opens it fully (outer air pushed gently).' },
      { key: 'W', label: 'Air the intake swallows', unit: 'kg/s', min: 80, max: 200, step: 5, def: 120 },
      { key: 'f3', label: 'Share of air that can go to the third stream', unit: '', min: 0.1, max: 0.5, step: 0.01, def: 0.4, level: 2 },
      { key: 'FPR', label: 'Inner fan pressure ratio', unit: '', min: 2.2, max: 4.5, step: 0.1, def: 3.6, level: 2 },
      { key: 'PR3', label: 'Third-stream pressure ratio', unit: '', min: 1.2, max: 2.4, step: 0.05, def: 2.0, level: 2 },
      { key: 'BPR', label: 'Inner bypass ratio', unit: '', min: 0.2, max: 1.2, step: 0.05, def: 0.3, level: 2 }, OPR(30, 20, 45), T4(1900, 1600, 2150)],
    hook: 'A fighter needs a hot, fast jet for combat and a gentle, efficient one for the long trip home. Today it carries one compromise engine. An adaptive engine changes its own bypass ratio in flight.',
    analogy: 'Like a bicycle that can turn into a road bike for the motorway and a mountain bike for the hill, while you ride.',
    how: ['Air splits three ways: the hot core, an inner fan stream, and a third, outer stream.', 'Valves and variable vanes send the outer air either through the hard-working inner fan (thrust mode) or through the gentle third stream (efficiency mode).', 'The cool third-stream air is also a heat sink: a place to dump heat from radars and electronics.'],
    model: 'Fixed engine size (intake flow) with T4 throttled back to meet the thrust asked for. Third stream as a fan-tip stage with its own nozzle. Mode switching losses, variable geometry and inlet matching are not modelled.',
    challenges: [
      { text: 'At Mach 0.9 cruise, find how much fuel efficiency mode saves compared with thrust mode.', check: function (r, p) { return p.mode >= 0.95 && r.M <= 1; } },
      { text: 'Fly at Mach 1.6 and find the mode that gives the most thrust.', check: function (r, p) { return r.M >= 1.5 && p.mode <= 0.05; } }
    ],
    sources: [['GE Aerospace XA100 adaptive cycle engine', 'https://www.geaerospace.com/military/engines/xa100'], ['Simmons, Design and evaluation of dual-mode three-stream engines (AFIT thesis)', null], ['Johnson, Variable cycle engine developments at GE 1995-2008 (2008)', null]]
  },
  /* ------------------------------------------------------------------ */
  { id: 'hybrid', name: 'Hybrid-electric turbofan', short: 'A battery helps turn the fan', status: 'ground', group: 'Electric', regime: [0, 0.85], color: '#ffd166',
    flight: { alt: 3000, M: 0.45, dT: 0 }, flightRange: { M: [0, 0.85], alt: [0, 12000] },
    params: [{ key: 'Freq', label: 'Thrust needed', unit: 'kN', min: 15, max: 100, step: 1, def: 60, scale: 1000, help: 'Climb needs far more thrust than cruise.' },
      { key: 'H', label: 'Electric share of fan power', unit: '', min: 0, max: 0.6, step: 0.01, def: 0.2, help: 'Hybridisation: the fraction of the fan\'s power that comes from the battery through an electric motor.' },
      { key: 'Wh', label: 'Battery pack specific energy', unit: 'Wh/kg', min: 150, max: 1000, step: 10, def: 250, help: 'Good packs today: about 200 to 300 Wh/kg. Kerosene: about 12 000 Wh/kg.' },
      { key: 'minutes', label: 'Minutes of boost', unit: 'min', min: 1, max: 60, step: 1, def: 10 },
      { key: 'motorEta', label: 'Motor efficiency', unit: '', min: 0.9, max: 0.995, step: 0.005, def: 0.97, level: 2 },
      { key: 'invEta', label: 'Inverter & cable efficiency', unit: '', min: 0.9, max: 0.995, step: 0.005, def: 0.98, level: 2 },
      { key: 'battEta', label: 'Battery discharge efficiency', unit: '', min: 0.85, max: 0.99, step: 0.01, def: 0.95, level: 2 },
      { key: 'BPR', label: 'Bypass ratio', unit: '', min: 5, max: 14, step: 0.5, def: 11, level: 2 }, { key: 'FPR', label: 'Fan pressure ratio', unit: '', min: 1.3, max: 1.8, step: 0.01, def: 1.45, level: 2 }, OPR(45), T4(1700)],
    hook: 'Electric motors are wonderfully efficient, but batteries are heavy. A parallel hybrid adds an electric motor to the fan shaft and uses it where it pays: take-off and climb.',
    analogy: 'An e-bike: you still pedal, but the motor helps on the hills, so you can have smaller legs.',
    how: ['An electric motor sits on the low-pressure shaft next to the turbine.', 'At take-off and climb the battery helps turn the fan, so the core can be designed smaller and run cooler.', 'Every kilogram of battery is carried the whole flight, so the electric share must stay small until batteries get much better.'],
    model: 'Reference turbofan with motor power added to the LP shaft. Energy in = fuel + battery (counted through motor, inverter and battery efficiencies). Core downsizing and the full mission are not modelled; battery mass is for the boost minutes chosen.',
    challenges: [
      { text: 'Cut fuel flow by 10 % in climb. Then look at the battery mass it takes. Would it be worth carrying?', check: function (r, p, c) { return c && r.Wf < 0.9 * c.Wf; } },
      { text: 'Find the battery specific energy at which a 10-minute, 20 % boost weighs less than 500 kg.', check: function (r, p) { return p.H >= 0.19 && p.minutes >= 10 && r.battMass < 500; } }
    ],
    sources: [['NASA Electrified Aircraft Propulsion', 'https://www.nasa.gov/aeronautics/electrified-aircraft-propulsion/'], ['Pornet & Isikveren, Conceptual design of hybrid-electric transport aircraft, Prog. Aerospace Sci. 79 (2015)', null], ['Hepperle, Electric flight: potential and limitations, NATO STO-MP-AVT-209 (2012)', 'https://elib.dlr.de/78726/']]
  },
  /* ------------------------------------------------------------------ */
  { id: 'turboelectric', name: 'Turboelectric distributed fans', short: 'One turbine, many electric fans', status: 'ground', group: 'Electric', regime: [0, 0.8], color: '#ffb84d',
    flight: CRUISE, flightRange: { M: [0, 0.85], alt: [0, 13000] },
    params: [THRUST, { key: 'nFans', label: 'Number of fans', unit: '', min: 2, max: 24, step: 1, def: 12 },
      { key: 'Dfan', label: 'Fan diameter', unit: 'm', min: 0.5, max: 2.0, step: 0.05, def: 1.1 },
      { key: 'bli', label: 'Fans swallow the wing\'s boundary layer (BLI)', type: 'toggle', def: false },
      { key: 'bliDeficit', label: 'How slow that air is (velocity deficit)', unit: '', min: 0.05, max: 0.4, step: 0.01, def: 0.15, level: 2 },
      { key: 'genEta', label: 'Generator efficiency', unit: '', min: 0.9, max: 0.995, step: 0.005, def: 0.97, level: 2 },
      { key: 'pelEta', label: 'Power electronics efficiency', unit: '', min: 0.9, max: 0.995, step: 0.005, def: 0.98, level: 2 },
      { key: 'cableEta', label: 'Cables efficiency', unit: '', min: 0.95, max: 1.0, step: 0.005, def: 0.99, level: 3 },
      { key: 'motorEta', label: 'Motor efficiency', unit: '', min: 0.9, max: 0.995, step: 0.005, def: 0.97, level: 2 },
      { key: 'sysMass', label: 'Extra mass of electrical system', unit: 'kg', min: 0, max: 5000, step: 100, def: 1500, level: 2 }, OPR(40), T4(1650)],
    hook: 'Electricity lets you put fans anywhere: along the wing, around the tail, wherever they do the most good. A turbine makes the electricity; the fans can be many, small and spread out.',
    analogy: 'Like moving from one big shower head to a long row of gentle garden sprinklers: same water, pushed more gently over a wider area.',
    how: ['A gas turbine drives a generator instead of a fan.', 'Cables carry the power to many electric fans spread across the wing or fuselage.', 'Together the fans have a huge disk area, so they push lots of air gently. But each conversion (generator, electronics, cables, motor) loses a few per cent.'],
    model: 'Turboshaft gas generator + generator + electrical chain + N actuator-disk ducted fans. Duct drag scales with fan size; electrical system mass converted to drag. Thermal management of the electrics is not modelled.',
    challenges: [
      { text: 'Beat today\'s turbofan even after all the electrical losses.', check: function (r, p, c) { return c && ts(r) < ts(c); } },
      { text: 'Turn on boundary-layer ingestion and see propulsive efficiency go above 100 %. Then read why.', check: function (r, p) { return p.bli && r.etaProp > 1; } }
    ],
    sources: [['NASA N3-X turboelectric distributed propulsion (Felder et al., NASA/TM-2011-217314 and related)', 'https://ntrs.nasa.gov/'], ['Kim, Distributed propulsion vehicles, ICAS 2010', null], ['Gohardani et al., Prog. Aerospace Sci. 47 (2011)', null]]
  },
  /* ------------------------------------------------------------------ */
  { id: 'bli', name: 'Boundary-layer ingestion', short: 'Eat the slow air your plane leaves behind', status: 'ground', group: 'Airframe & engine as one', regime: [0, 0.85], color: '#7cd992',
    flight: CRUISE, flightRange: { M: [0, 0.85], alt: [0, 13000] },
    params: [THRUST, { key: 'on', label: 'Ingest the fuselage boundary layer', type: 'toggle', def: true },
      { key: 'frac', label: 'Share of engine air that is boundary layer', unit: '', min: 0, max: 0.6, step: 0.01, def: 0.4 },
      { key: 'deficit', label: 'How much slower that air moves', unit: '', min: 0.05, max: 0.5, step: 0.01, def: 0.3, help: 'A boundary layer near the tail moves, on average, perhaps 20 to 40 % slower than the plane.' },
      { key: 'distortion', label: 'Fan efficiency lost to uneven inflow', unit: '', min: 0, max: 0.05, step: 0.0025, def: 0.015, level: 2 },
      { key: 'BPR', label: 'Bypass ratio', unit: '', min: 5, max: 14, step: 0.5, def: 11, level: 2 }, { key: 'FPR', label: 'Fan pressure ratio', unit: '', min: 1.3, max: 1.8, step: 0.01, def: 1.45, level: 2 }, OPR(45), T4(1650)],
    hook: 'A plane drags a sheet of slowed-down air behind it. Normally the engine ignores it and blasts fresh air instead. What if the engine swallowed the slow air and sped it back up?',
    analogy: 'Pushing a friend on a swing who is already coming toward you is harder than pushing when they are moving away... BLI is the opposite trick: you push air that is already moving slowly relative to you, so less of your effort is wasted.',
    how: ['Engines (or an aft fan) sit where the fuselage boundary layer flows into them.', 'The fan has to push less to make the same net force, because the air it swallows was already slowed by the plane.', 'The price: the inflow is lopsided, which makes the fan less efficient and shakes its blades.'],
    model: 'Reference turbofan with a fraction of its intake air arriving at a reduced speed (lower ram drag and lower total pressure), plus a fan-efficiency penalty for distortion. Power-balance view after Smith (1993) and Drela (2009). Approximate.',
    challenges: [
      { text: 'Save at least 5 % fuel with BLI compared with the reference turbofan.', check: function (r, p, c) { return c && p.on && ts(r) < 0.95 * ts(c); } },
      { text: 'Make the distortion penalty so large that BLI stops paying.', check: function (r, p, c) { return c && p.on && ts(r) > ts(c); } }
    ],
    sources: [['Smith, Wake ingestion propulsion benefit, J. Propulsion & Power 9(1) 1993', null], ['Drela, Power balance in aerodynamic flows, AIAA J. 47(7) 2009', null], ['Hall et al., Boundary layer ingestion propulsion benefit for transport aircraft, J. Propulsion & Power 33(5) 2017', null], ['NASA STARC-ABL concept', 'https://ntrs.nasa.gov/citations/20170005612']]
  },
  /* ------------------------------------------------------------------ */
  { id: 'hydrogen', name: 'Hydrogen turbofan', short: 'Same engine, different fuel', status: 'ground', group: 'New fuels', regime: [0, 0.85], color: '#8ee3ff',
    flight: CRUISE, flightRange: { M: [0, 0.88], alt: [0, 13000] },
    params: [THRUST, { key: 'fuel', label: 'Fuel', type: 'choice', options: [['jetA', 'Kerosene'], ['H2', 'Liquid hydrogen']], def: 'H2' },
      { key: 'precool', label: 'Use the cold fuel to cool the compressor', unit: '', min: 0, max: 1, step: 0.05, def: 0, help: 'Liquid hydrogen boils at 20 K. Using it to cool the air between compressors cuts compressor work and the compressor exit temperature, and the heat goes back into the fuel. Its real prize: it lets you squeeze harder before the compressor gets too hot.' },
      { key: 'precoolT', label: 'Coolest air temperature allowed', unit: 'K', min: 150, max: 350, step: 5, def: 220, level: 2 },
      { key: 'BPR', label: 'Bypass ratio', unit: '', min: 5, max: 14, step: 0.5, def: 11, level: 2 }, { key: 'FPR', label: 'Fan pressure ratio', unit: '', min: 1.3, max: 1.8, step: 0.01, def: 1.45, level: 2 }, OPR(45, 20, 80), T4(1650)],
    hook: 'Burn hydrogen and the exhaust has no carbon dioxide at all, only water and some NOx. The engine barely changes. The aircraft changes a lot, because the fuel is so bulky.',
    analogy: 'Hydrogen is like a feather duvet: per kilogram it holds almost three times the energy of kerosene, but it needs four times the cupboard space.',
    how: ['Liquid hydrogen at 20 K is pumped, warmed and turned into gas before it reaches the burner.', 'Each kilogram releases 120 MJ, so the engine burns about 2.8 times less fuel by mass.', 'The cold fuel is a free heat sink: it can cool compressor air or turbine cooling air before it is burned.'],
    model: 'Reference turbofan with hydrogen combustion products (more water vapour, higher heat capacity). Fuel delivered as gas at 250 K. Precooling uses the fuel heat sink between compressors. Tank, insulation and aircraft changes not modelled. NOx not modelled.',
    challenges: [
      { text: 'Compare the energy efficiency (overall efficiency), not the fuel mass. Which fuel wins, and by how much?', check: function (r, p) { return p.fuel === 'H2'; } },
      { text: 'Use the cold fuel to keep the compressor exit below 820 K at an overall pressure ratio of 70. (Hotter than about 900 K and the last discs suffer.)', check: function (r, p) { return p.fuel === 'H2' && p.precool > 0 && p.OPR >= 70 && r.T3 < 820; } }
    ],
    sources: [['Airbus ZEROe programme timeline change (Aviation Week, Feb 2025)', 'https://aviationweek.com/aerospace/emerging-technologies/airbus-zeroe-plan-postponement-cools-prospects-hydrogen-propulsion'], ['Brewer, Hydrogen Aircraft Technology (CRC, 1991)', null], ['NASA CR-2006-214112: hydrogen-fuelled engine studies', 'https://ntrs.nasa.gov/']]
  },
  /* ------------------------------------------------------------------ */
  { id: 'icr', name: 'Intercooled & recuperated', short: 'Recycle the heat', status: 'ground', group: 'New cycles', regime: [0, 0.85], color: '#ff8f6b',
    flight: CRUISE, flightRange: { M: [0, 0.88], alt: [0, 13000] },
    params: [THRUST, { key: 'ic', label: 'Intercooler', type: 'toggle', def: true, help: 'Cools the air between the two compressors, dumping heat into the bypass air.' },
      { key: 'rec', label: 'Recuperator', type: 'toggle', def: true, help: 'Uses hot exhaust to pre-warm the air before it reaches the burner.' },
      { key: 'icEff', label: 'Intercooler effectiveness', unit: '', min: 0.3, max: 0.9, step: 0.05, def: 0.65, level: 2 },
      { key: 'recEff', label: 'Recuperator effectiveness', unit: '', min: 0.3, max: 0.9, step: 0.05, def: 0.6, level: 2 },
      { key: 'LPC', label: 'Booster pressure ratio', unit: '', min: 1.5, max: 5, step: 0.1, def: 2.5, level: 2 },
      { key: 'BPR', label: 'Bypass ratio', unit: '', min: 5, max: 14, step: 0.5, def: 11, level: 2 }, { key: 'FPR', label: 'Fan pressure ratio', unit: '', min: 1.3, max: 1.8, step: 0.01, def: 1.45, level: 2 }, OPR(25, 10, 80), T4(1650)],
    hook: 'A jet engine throws away a lot of heat out of its tailpipe. A recuperator catches some of it and gives it back to the air before the burner. An intercooler does the opposite trick in the compressor.',
    analogy: 'A heat-recovery shower: the warm water going down the drain pre-heats the cold water coming in, so the boiler works less.',
    how: ['The intercooler cools the air halfway through compression, so the second compressor needs less work.', 'The recuperator puts exhaust heat back into the air before the burner, so less fuel is needed to reach the same temperature.', 'Both add weight and pressure losses. Recuperators help most when the pressure ratio is low.'],
    model: 'Reference cycle with two heat exchangers (effectiveness-NTU style, fixed pressure losses), solved by iteration. Heat-exchanger weight is a rough mass factor. Approximate.',
    challenges: [
      { text: 'With only the recuperator on, find the pressure ratio below which it starts to pay.', check: function (r, p) { return p.rec && !p.ic; } },
      { text: 'Use the intercooler to reach an overall pressure ratio of 70 while keeping compressor exit below 950 K.', check: function (r, p) { return p.ic && p.OPR >= 70 && r.T3 < 950; } }
    ],
    sources: [['MTU / EU NEWAC and LEMCOTEC intercooled & recuperated engine studies', 'https://cordis.europa.eu/project/id/30876'], ['Boggia & Rüd, Intercooled recuperated gas turbine engine concept, AIAA 2005-4192', null], ['Saravanamuttoo et al., Gas Turbine Theory, ch. 2', null]]
  },
  /* ------------------------------------------------------------------ */
  { id: 'detonation', name: 'Detonation core (RDE / PDE)', short: 'Burn with a bang, gain pressure', status: 'ground', group: 'New cycles', regime: [0, 0.85], color: '#ff5d8f',
    flight: CRUISE, flightRange: { M: [0, 0.88], alt: [0, 13000] },
    params: [THRUST, { key: 'on', label: 'Pressure-gain combustor', type: 'toggle', def: true },
      { key: 'mode', label: 'Type', type: 'choice', options: [['rde', 'Rotating detonation'], ['pde', 'Pulse detonation']], def: 'rde' },
      { key: 'ratio', label: 'Combustor total-pressure ratio', unit: '', min: 0.85, max: 1.3, step: 0.005, def: 1.05, help: '0.96 is an ordinary burner (a 4 % loss). Above 1.0 is a pressure GAIN. Most rig tests so far measure somewhere around 0.9 to a little above 1.0; the ideal limit is much higher.' },
      { key: 'BPR', label: 'Bypass ratio', unit: '', min: 5, max: 14, step: 0.5, def: 11, level: 2 }, { key: 'FPR', label: 'Fan pressure ratio', unit: '', min: 1.3, max: 1.8, step: 0.01, def: 1.45, level: 2 }, OPR(45), T4(1650)],
    hook: 'Every jet engine burns fuel at roughly constant pressure, and loses a few per cent of pressure doing it. A detonation wave burns so fast that the pressure has no time to escape: the combustor gains pressure instead.',
    analogy: 'A pressure cooker versus a pan: heat the same food with the lid locked and the pressure climbs. Detonation is the locked lid, happening thousands of times a second.',
    how: ['Rotating detonation: a detonation wave spins round an annulus several thousand times per second, eating fresh mixture as it goes.', 'Pulse detonation: tubes fill, fire and empty many times per second.', 'In theory this approaches constant-volume (Humphrey) heat addition. In practice, turning that unsteady, shock-laden flow into smooth flow a turbine likes is the hard part.'],
    model: 'Reference cycle with the burner\'s pressure loss replaced by the total-pressure ratio you set. Ideal constant-volume limit computed for constant gamma. Unsteadiness, turbine interaction and cooling are not modelled; treat as speculative.',
    challenges: [
      { text: 'Find the pressure ratio at which the detonation core beats the reference engine by 3 %.', check: function (r, p, c) { return c && p.on && ts(r) < 0.97 * ts(c); } },
      { text: 'Set the ratio to what most rigs measure today (about 0.95). Is it still worth it?', check: function (r, p) { return p.on && p.ratio <= 0.96; } }
    ],
    sources: [['NASA overview of rotating detonation engine research (AIAA Aviation 2023)', 'https://ntrs.nasa.gov/api/citations/20230008544/downloads/AIAA%20Aviation%20NASA%20RDE%20Overview_V1.pdf'], ['Kaemming & Paxson, Determining the pressure gain of pressure gain combustion (2018)', 'https://ntrs.nasa.gov/citations/20180006890'], ['Heiser & Pratt, Thermodynamic cycle analysis of pulse detonation engines, J. Propulsion & Power 18(1) 2002', null]]
  },
  /* ------------------------------------------------------------------ */
  { id: 'ramjet', name: 'Ramjet', short: 'No moving parts, speed does the squeezing', status: 'flying', group: 'Faster than sound', regime: [1.5, 5.5], color: '#ff9b3d',
    flight: { alt: 20000, M: 3, dT: 0 }, flightRange: { M: [0, 7], alt: [0, 35000] },
    params: [{ key: 'phi', label: 'Fuel-to-air ratio vs. chemically correct (equivalence ratio)', unit: '', min: 0.2, max: 1.0, step: 0.01, def: 0.8 },
      { key: 'fuel', label: 'Fuel', type: 'choice', options: [['jetA', 'Kerosene (JP-type)'], ['H2', 'Hydrogen']], def: 'jetA' },
      { key: 'inletQ', label: 'Intake quality (pressure recovery multiplier)', unit: '', min: 0.85, max: 1.0, step: 0.01, def: 0.97, level: 2 }],
    hook: 'At three times the speed of sound, the air arriving at the intake is already squeezed and heated by the plane\'s speed alone. You do not need a compressor, so you do not need a turbine. A ramjet is just a carefully shaped pipe with a fire in it.',
    analogy: 'Sticking your hand out of a speeding car: the faster you go, the harder the air pushes. A ramjet harvests that push.',
    how: ['Shock waves in the intake slow the air to below the speed of sound and compress it.', 'Fuel burns in the subsonic air.', 'A converging-diverging nozzle accelerates the hot gas back out, faster than it came in. It needs a booster to reach its working speed.'],
    model: 'Inlet recovery from the MIL-E-5007D shock-loss rule, constant-pressure burner with an approximate allowance for dissociation above 2200 K, ideally expanded nozzle. Altitude follows a constant dynamic-pressure corridor when you change Mach.',
    challenges: [
      { text: 'Find the Mach number where the kerosene ramjet\'s specific impulse peaks.', check: function (r) { return r.M >= 2.5 && r.M <= 4.5; } },
      { text: 'Push past Mach 6. What happens to the temperature after the intake, and why does that kill the ramjet?', check: function (r) { return r.M >= 6; } }
    ],
    sources: [['NASA Glenn: ramjet propulsion', 'https://www.grc.nasa.gov/www/k-12/airplane/ramjet.html'], ['Heiser & Pratt, Hypersonic Airbreathing Propulsion (AIAA, 1994)', null], ['Fry, A century of ramjet propulsion technology evolution, J. Propulsion & Power 20(1) 2004', null]]
  },
  /* ------------------------------------------------------------------ */
  { id: 'scramjet', name: 'Scramjet', short: 'Burning fuel in a supersonic gale', status: 'flown', group: 'Faster than sound', regime: [5, 15], color: '#ff4f6d',
    flight: { alt: 28000, M: 8, dT: 0 }, flightRange: { M: [3, 16], alt: [15000, 45000] },
    params: [{ key: 'psi', label: 'How much the intake heats the air (T3 / T0)', unit: '×', min: 3, max: 12, step: 0.1, def: 6.5, help: 'Heiser & Pratt\'s cycle parameter. More compression gives a better cycle but a hotter combustor entry.' },
      { key: 'phi', label: 'Equivalence ratio', unit: '', min: 0.2, max: 1.2, step: 0.01, def: 1.0 },
      { key: 'fuel', label: 'Fuel', type: 'choice', options: [['H2', 'Hydrogen'], ['jetA', 'Hydrocarbon (JP-7 class)']], def: 'H2' },
      { key: 'etaC', label: 'Intake compression efficiency', unit: '', min: 0.8, max: 0.98, step: 0.01, def: 0.9, level: 2 },
      { key: 'etaB', label: 'Combustion efficiency', unit: '', min: 0.6, max: 1.0, step: 0.01, def: 0.9, level: 2 },
      { key: 'etaE', label: 'Nozzle expansion efficiency', unit: '', min: 0.8, max: 0.99, step: 0.01, def: 0.9, level: 2 },
      { key: 'friction', label: 'Wall friction loss in the combustor', unit: '', min: 0, max: 0.1, step: 0.005, def: 0.03, level: 3 },
      { key: 'pExit', label: 'Nozzle exit pressure / ambient', unit: '', min: 0.5, max: 3, step: 0.1, def: 1, level: 3 }],
    hook: 'Above about Mach 5, slowing the air to subsonic heats it so much that burning fuel adds almost nothing. The answer: leave the air supersonic and burn the fuel in it, in about a millisecond.',
    analogy: 'Lighting a match in a hurricane, and keeping it lit, while the hurricane goes faster than a rifle bullet.',
    how: ['The whole underside of the vehicle is the intake: oblique shocks compress the air, but it stays supersonic.', 'Hydrogen is injected and must mix and burn in about a millisecond before it is gone.', 'The rear of the vehicle is the nozzle. X-43A flew on scramjet power at almost Mach 10 in 2004.'],
    model: 'Heiser & Pratt closed-form stream analysis with variable-cp products: inlet set by temperature ratio and compression efficiency, constant-pressure combustor with wall friction and fuel momentum, expansion with an efficiency. No dissociation (optimistic above about 2200 K), no real-gas inlet effects. Approximate.',
    challenges: [
      { text: 'At Mach 8, find the intake compression that gives the highest specific impulse without thermal choking.', check: function (r) { return r.M >= 7.5 && r.M <= 8.5 && !r.warnings.some(function (w) { return w.level === 'danger'; }); } },
      { text: 'Fly at Mach 10 with hydrocarbon fuel. Can you make more than 1000 s of specific impulse?', check: function (r, p) { return p.fuel === 'jetA' && r.M >= 9.5 && r.Isp > 1000; } }
    ],
    sources: [['Heiser & Pratt, Hypersonic Airbreathing Propulsion (AIAA, 1994)', null], ['NASA X-43A Hyper-X fact sheet', 'https://www.nasa.gov/reference/x-43a/'], ['Curran, Scramjet engines: the first forty years, J. Propulsion & Power 17(6) 2001', null]]
  },
  /* ------------------------------------------------------------------ */
  { id: 'tbcc', name: 'Turbine-based combined cycle', short: 'A turbojet that hands over to a ramjet', status: 'flying', group: 'Faster than sound', regime: [0, 4.5], color: '#ffa94d',
    flight: { alt: 18000, M: 2.5, dT: 0 }, flightRange: { M: [0, 5], alt: [0, 30000] },
    params: [{ key: 'handover', label: 'Mach number where the ramjet takes over', unit: '', min: 1.5, max: 4, step: 0.05, def: 2.8 },
      { key: 'PR', label: 'Turbojet compressor pressure ratio (at take-off)', unit: '', min: 4, max: 25, step: 0.5, def: 12 },
      { key: 'T3max', label: 'Compressor exit temperature limit', unit: 'K', min: 800, max: 1100, step: 10, def: 950 },
      { key: 'ab', label: 'Afterburner', type: 'toggle', def: true },
      { key: 'T7', label: 'Afterburner temperature', unit: 'K', min: 1600, max: 2300, step: 10, def: 2100, level: 2 },
      { key: 'phiRam', label: 'Ramjet equivalence ratio', unit: '', min: 0.3, max: 1.0, step: 0.01, def: 0.85, level: 2 },
      { key: 'fuel', label: 'Fuel', type: 'choice', options: [['jetA', 'Kerosene'], ['H2', 'Hydrogen']], def: 'jetA', level: 2 },
      T4(1700, 1300, 2000)],
    hook: 'A turbojet works from standstill but chokes on its own heat above about Mach 3. A ramjet can\'t start from standstill but loves Mach 3. Combine them and hand over in flight. The SR-71\'s J58 engines did a version of this.',
    analogy: 'A relay race: the sprinter starts from the blocks, and hands the baton to the runner who is better over the second stretch.',
    how: ['At low speed the turbojet (with afterburner) does all the work.', 'As speed rises, the air arriving at the compressor gets hotter, so the compressor must squeeze less to keep below its temperature limit.', 'Around Mach 2.5 to 3.5 the air is routed around the turbojet into a ramjet duct.'],
    model: 'Afterburning turbojet with compressor pressure ratio cut back to respect the exit-temperature limit, plus the ramjet model. Mode transition losses and the shared intake\'s variable geometry are not modelled.',
    challenges: [
      { text: 'Fly at Mach 3. Raise the compressor temperature limit until the turbojet can keep working.', check: function (r, p) { return r.M >= 3 && r.mode === 'turbo'; } },
      { text: 'Find the handover Mach number that keeps the specific impulse from ever dipping sharply.', check: function (r, p) { return p.handover >= 2.2 && p.handover <= 3.2; } }
    ],
    sources: [['NASA Glenn: turbine-based combined cycle research', 'https://www.grc.nasa.gov/www/k-12/airplane/ramjet.html'], ['Walker et al., TBCC propulsion for hypersonic flight (NASA/TM-2008-215345 and related)', 'https://ntrs.nasa.gov/'], ['Pratt & Whitney J58 (SR-71) history', 'https://www.sr-71.org/blackbird/j-58/']]
  },
  /* ------------------------------------------------------------------ */
  { id: 'precooled', name: 'Precooled hydrogen air-breather', short: 'Freeze the air, then squeeze it', status: 'concept', group: 'Faster than sound', regime: [0, 5.5], color: '#a0e9ff',
    flight: { alt: 22000, M: 4.5, dT: 0 }, flightRange: { M: [0, 5.5], alt: [0, 30000] },
    params: [{ key: 'Tcool', label: 'Air temperature after the precooler', unit: 'K', min: 120, max: 600, step: 5, def: 150 },
      { key: 'PR', label: 'Compressor pressure ratio', unit: '', min: 5, max: 140, step: 1, def: 30 },
      { key: 'phiMin', label: 'Least hydrogen to burn (equivalence ratio)', unit: '', min: 0.5, max: 1.5, step: 0.05, def: 1.0, level: 2 },
      { key: 'spill', label: 'Burn spare hydrogen in spill ramjets', type: 'toggle', def: true, level: 2 }],
    hook: 'At Mach 5 the air reaching the engine is above 1000 °C, too hot for any compressor. So chill it to about -120 °C in a fraction of a second, using the coldest thing on board: liquid hydrogen.',
    analogy: 'Like running a marathon in the desert with an ice vest. The vest (the fuel) gets warm so you don\'t.',
    how: ['A precooler with thousands of thin tubes pulls the heat out of the incoming air (in the real concept through a helium loop).', 'The cold air is easy to compress to a very high pressure, then burned with hydrogen in a rocket-like chamber.', 'Cooling needs more hydrogen than burning does, so the engine runs fuel-rich; the spare hydrogen is burned in "spill" ramjets.'],
    model: 'Heavily simplified concept model inspired by published SABRE descriptions: direct precooling with a hydrogen heat sink (no helium loop), hydrogen expander turbine driving the compressor, spill ramjets at reduced efficiency. Frost control assumed. Speculative. The company developing SABRE entered administration in 2024.',
    challenges: [
      { text: 'At Mach 4.5, find how cold the air must be before the engine needs more hydrogen for cooling than for burning.', check: function (r) { return r.M >= 4; } },
      { text: 'Turn off the spill ramjets and see what happens to specific impulse.', check: function (r, p) { return p.spill === false; } }
    ],
    sources: [['Varvill & Bond, A comparison of propulsion concepts for SSTO reusable launchers, JBIS 56 (2003)', null], ['Reaction Engines administration (The Register, Nov 2024)', 'https://www.theregister.com/2024/11/01/reaction_engines_administration/'], ['Webber et al., SABRE engine development status (open-literature conference papers)', null]]
  }
  ];

  var byId = {}; E.forEach(function (e) { byId[e.id] = e; });
  function defaults(id) { var o = {}; byId[id].params.forEach(function (q) { o[q.key] = q.scale ? q.def * q.scale : q.def; }); return o; }
  // the reference engine to compare against for each engine (same flight condition, same thrust)
  function comparator(id) { return ({ gtf: 'baseline', openRotor: 'baseline', hybrid: 'baseline', turboelectric: 'baseline', bli: 'baseline', hydrogen: 'baseline', icr: 'baseline', detonation: 'baseline' })[id] || null; }

  return { STATUS: STATUS, engines: E, byId: byId, defaults: defaults, comparator: comparator };
});
