/* ================================================================
   10 registry: module data (route, acts, prerequisites, glossary,
   status facts, sources) and the public registration API.

   PUBLIC API (window.M12) used by files in src/scenes and src/concepts:
     M12.scene(id, def)       register a stage scene        (see BUILD-NOTES.md "Adding a scene")
     M12.concept(id, def)     register a finished concept   (see BUILD-NOTES.md "Adding a concept")
     M12.special(id, def)     register a special page (the hook, a capstone) with the same beat shape
     M12.glossary(list)       add [term, meaning, conceptId] rows to search
     M12.ui / M12.chart       widget factories, available at concept build time
     M12.physics              = window.PHYS
   ================================================================ */
const LEVELS = ['', 'Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD / research'];
const LV_SHORT = ['', 'Beg', 'Int', 'Adv', 'Grad', 'PhD'];
const PARTS = ['hook', 'intuition', 'engine', 'maths', 'try', 'deeper', 'check'];
const PART_NAME = { hook: 'Hook', intuition: 'Intuition', engine: 'In the engine', maths: 'Maths', try: 'Try it', deeper: 'Deeper', check: 'Check' };
const PART_FULL = { hook: 'Hook', intuition: 'Intuition', engine: 'In the engine', maths: 'The maths', try: 'Try it', deeper: 'Go deeper', check: 'Check yourself' };
const NEXT_LABEL = { intuition: 'Next: feel it', engine: 'Next: find it in the engine', maths: 'Next: the maths', try: 'Next: try it', deeper: 'Next: go deeper', check: 'Next: check yourself' };
const PART_LEVEL = { hook: 1, intuition: 1, engine: 2, try: 2, deeper: 4 };

const ACTS = [
  { id: 'target', name: 'The target', short: 'Target', lever: null, blurb: 'Why any of this matters, and how big the gap is.' },
  { id: 'less', name: 'Burn less', short: 'Burn less', lever: 'less', blurb: 'Waste less of each kilogram of fuel.' },
  { id: 'elec', name: 'Add electrons', short: 'Electrons', lever: 'none', blurb: 'Make thrust from electrons.' },
  { id: 'fuel', name: 'Change the fuel', short: 'Fuel', lever: 'else', blurb: 'Keep the engine, change what goes in.' },
  { id: 'fire', name: 'Change the fire', short: 'Fire', lever: 'less', blurb: 'Burn in a completely different way.' },
  { id: 'speed', name: 'Change the speed', short: 'Speed', lever: null, blurb: 'Not cleaner: faster.' },
  { id: 'whole', name: 'Put it together', short: 'Together', lever: null, blurb: 'Choose between levers when everything affects everything.' }
];
const LEVERS = {
  less: { name: 'Burn less', ico: 'less', plain: 'Waste less of each kilogram of fuel', ids: ['n2', 'n3', 'n11', 'n12', 'n9'] },
  else: { name: 'Burn something else', ico: 'swap', plain: 'Keep the engine, change what goes in', ids: ['n1', 'n6', 'n7'] },
  none: { name: "Don't burn", ico: 'bolt', plain: 'Make thrust from electrons', ids: ['n5', 'n4', 'n8'] }
};
/* tree ids for "Builds on" chips */
const PREREQ = { b1: 'Combustion chemistry basics', a11: 'Multi-spool & geared architectures', c6: 'Parametric on-design cycle analysis', i10: 'Fan noise & acoustic liners', k9: 'Bleed & electrical power extraction', c9: 'Mission analysis & engine sizing', f4: 'ODEs', b9: 'Low-emission combustors', h2: 'Convective correlations', b2: 'Flame temperature & equilibrium', b5: 'Premixed & diffusion flames', t9: 'Shocks & expansion waves', a7: 'Ramjets, scramjets & pulse jets', i2: 'Supersonic inlets', i7: 'Nacelle & pylon integration', f13: 'Optimisation methods', f7: 'Probability & statistics' };

/* The route (§2.4). Every concept's meta lives here so unfinished ones can show as stubs.
   hook/wait copy is spec §7 text; finished concept files override nothing here except by adding parts. */
const ROUTE = [
  { id: 'n1', act: 'target', title: 'Climate targets & roadmaps', level: 2, scene: 'B', pre: ['b1'], meaning: 'The numbers aviation has promised to hit, and the plans for hitting them.', analogy: "A diet plan for aviation's carbon footprint.", an2: 'A coat hanger that comes back with two heavy coats on it (carbon picking up oxygen)',
    hook: { h1: 'Every plan starts with a scale.', like: 'A diet only works if you know three numbers: what you weigh now, what you want to weigh, and by when.', body: 'Aviation’s “weight” is about 950 million tonnes of CO₂ a year, about 2.5% of what humanity emits. Its promise is net zero by 2050. And its appetite is growing: the world is on course to fly about twice as much by then.' },
    wait: { q: 'The white lines may warm the planet about as much as all the CO₂.', p: 'The best estimate so far (Lee and colleagues, 2021) puts the warming effect of contrail clouds at about 57 units against about 34 for all the CO₂ aviation has ever emitted, with large error bars.' } },
  { id: 'n2', act: 'less', title: 'Geared & ultra-high-bypass fans', level: 3, scene: 'A', pre: ['a11', 'c6'], meaning: 'Bigger, slower fans, and the gearbox that makes them possible.', analogy: 'An even bigger, slower oar for rowing.', an2: 'Low gear on a bicycle: legs fast and easy, wheel slow and strong',
    hook: { h1: 'Why do new engines look so fat?', like: 'Low gear on a bicycle: your legs spin fast and easy while the wheel turns slowly and strongly. Each is happy at its own speed.', body: 'Park a 1970s jet next to a new one and the first thing you notice is the engines.' },
    wait: { q: 'A better engine can make a worse aircraft.', p: 'Past bypass ratio 13 or so, this engine keeps getting more efficient, and the aircraft keeps burning more fuel.' } },
  { id: 'n3', act: 'less', title: 'Open rotor & open fan', level: 4, scene: 'A', pre: ['n2', 'i10'], meaning: 'A fan with no casing, so it can be bigger than any casing could be.', analogy: 'Taking the casing off a fan so it can be bigger still.', an2: 'A swept wing “fools” the air; so does a swept blade',
    hook: { h1: 'What if the engine had no walls?', like: 'A desk fan in a cage moves a little air. A ceiling fan with no cage moves the whole room, slowly, on less power.', body: '' },
    wait: { q: 'The most efficient engine is the one that struggles most to be quiet.', p: 'A turbofan’s casing is also a silencer. Take it off and there is nowhere to put a liner.' } },
  { id: 'n11', act: 'less', title: 'Intercooled & recuperated cycles', level: 4, scene: 'A', pre: ['c6', 'h2'], meaning: 'Heat exchangers inside the engine that recycle heat or save compression work.', analogy: 'Cooling the air between squeezes so the next squeeze takes less effort.', an2: 'A bicycle pump: let it cool halfway and the rest is easier',
    hook: { h1: 'An engine’s exhaust is a bonfire you paid for.', like: 'A car heater is free warmth: it borrows heat the engine was throwing away.', body: '' },
    wait: { q: 'Add a recuperator and the best pressure ratio drops from 50 or more to about 8.', p: 'A high-pressure engine’s exhaust is too cool, and its compressed air too hot, for any heat to be handed over.' } },
  { id: 'n5', act: 'elec', title: 'Electric machines & power electronics', level: 3, scene: 'F', pre: ['f4'], meaning: 'The motors, generators, inverters and batteries that turn electricity into thrust.', analogy: 'The motor and battery in an electric car.', an2: 'A dog chasing a ball on a string (rotor chasing the field); a suitcase that weighs the same on the way home (battery)',
    hook: { h1: 'A megawatt in a carry-on bag.', like: 'A kitchen blender and a jet engine’s starter do the same job: electricity in, spin out. The aircraft version does it at a thousand times the power.', body: 'The best aircraft motors now make about 1,000 kW, as much as ten family cars flat out, from a machine you could lift into an overhead locker with a friend. The motor is not the problem with electric flight. So what is?' },
    wait: { q: 'A battery weighs the same empty as full.', p: 'A jet burns its fuel and gets lighter all flight. A battery aircraft carries every kilogram of battery from gate to gate, and per kilogram today’s packs hold about one fiftieth of the energy of kerosene.' } },
  { id: 'n4', act: 'elec', title: 'Hybrid-electric propulsion', level: 4, scene: 'B', pre: ['k9', 'c9', 'n5'], meaning: 'Sharing the work between a fuel-burning engine and electric motors.', analogy: 'A hybrid car, but flying.', an2: 'A sprinter and a marathon runner sharing one race', capstone: 'capstone-hybrid',
    hook: { h1: 'Your engine is the wrong size for most of the trip.', like: 'A hybrid car’s small engine hums along at its happiest speed while the battery handles the sprints.', body: 'An airliner needs full power for about two minutes at take-off. To have it, it carries engines more than twice as big as cruise needs, and then flies for hours with them throttled back. What if a motor and a battery covered the sprint, and the engine could be sized for the marathon?' },
    wait: { q: 'More electric can mean more fuel.', p: 'Past the crossover range, adding battery makes the aircraft burn more kerosene than if you had left the battery at home. The crossover depends on the battery: about 2 km of range for every Wh/kg.' } },
  { id: 'n12', act: 'elec', title: 'Distributed propulsion', level: 4, scene: 'B', pre: ['i7', 'n4'], meaning: 'Many small propulsors spread across the airframe instead of two big ones.', analogy: 'Many small fans along the wing instead of two big ones.', an2: 'Blowing over a strip of paper to make it rise',
    hook: { h1: 'What would you build if engines could be any size?', like: 'One big showerhead or a row of small ones along the ceiling: the same water, but now it lands exactly where you want it.', body: 'For a century the engine decided the aeroplane: two or four big lumps, hung where they do least harm. Electric motors change the rules. They are small, simple, and joined only by a cable. Put them anywhere. Put twelve of them along the wing.' },
    wait: { q: 'Jet engines could never do this, and the reason is size.', p: 'Shrink a gas turbine and it gets worse. Shrink an electric motor and it stays about as efficient: a 50 kW motor and a 5 MW motor both turn about 95% of their electricity into shaft power.' } },
  { id: 'n6', act: 'fuel', title: 'Hydrogen combustion', level: 4, scene: 'E', pre: ['b9'], meaning: 'Burning a fuel with no carbon in it: fast, hot, and keen to burn backwards.', analogy: 'Burning hydrogen: a fast, hot flame that likes to flash backwards.', an2: 'A flame as a sheet eating its way upstream against the flow, like walking up a down escalator',
    hook: { h1: 'A fuel whose only exhaust is water.', like: 'Light a gas hob a second too late and it goes “whoomph”: the flame races through the gas that got ahead of it. Hydrogen does that about six times faster.', body: 'Kerosene is carbon and hydrogen. Burn it and the carbon leaves as CO₂. Hydrogen is just hydrogen. Burn it and you get water, and nothing with carbon in it. Same engine, new fuel, no CO₂. It sounds too easy. The catch is in how hydrogen burns.' },
    safety: 'Hydrogen is flammable over a very wide range and its flame is hard to see. Nothing on this page is a home experiment.',
    wait: { q: 'The carbon-free fuel still makes NOx, because NOx is made from air.', p: 'Nitrogen oxides form when air itself gets hotter than about 1,800 K. A stoichiometric hydrogen flame is hotter than a kerosene one, so a badly designed hydrogen burner makes more NOx, not less.' } },
  { id: 'n7', act: 'fuel', title: 'Cryogenic hydrogen systems', level: 4, scene: 'B', pre: ['h2'], meaning: 'Storing hydrogen as a liquid at −253 °C and getting it to the engine.', analogy: 'A super-cold flask holding liquid hydrogen at −253 °C.', an2: 'A vacuum flask; crushed ice melting faster than one block',
    hook: { h1: 'The lightest fuel, and the bulkiest.', like: 'Pack for a trip with a duvet instead of a brick. The duvet weighs almost nothing. It also fills the whole suitcase.', body: 'Per kilogram, hydrogen holds almost three times the energy of jet fuel. Wonderful. Per litre, even as a liquid colder than Pluto, it holds a quarter. So a hydrogen aircraft’s fuel is light and enormous, and it must be kept at −253 °C, twenty degrees above absolute zero.' },
    safety: 'Nothing on this page is a home experiment: no hydrogen, flames or pressure vessels.',
    wait: { q: 'With today’s tanks, hydrogen’s weight advantage disappears.', p: 'A flight-weight cryogenic tank today weighs roughly twice as much as the hydrogen inside it. Fuel plus tank comes out about as heavy as the kerosene you replaced, and four times the size.' } },
  { id: 'n8', act: 'fuel', title: 'Fuel cells', level: 4, scene: 'G', pre: ['b2', 'n5'], meaning: 'Making electricity directly from hydrogen and air, with no flame and no moving parts.', analogy: 'A battery you refuel instead of recharge.', an2: 'A wall with two doors: protons through one, electrons the long way round',
    hook: { h1: 'Burning, without the fire.', like: 'Water falling over a cliff makes noise and spray. Send the same water through a water wheel on the way down and it does work. Same drop, different path.', body: 'Hydrogen and oxygen badly want to become water. In a flame they do it in a rush and you get heat. A fuel cell makes them do it through a detour: the electrons have to walk round a wire to get to the other side. Electrons walking round a wire is an electric current.' },
    wait: { q: 'A fuel cell wastes less heat than a jet engine and is far harder to cool.', p: 'A turbine throws its waste heat out of the tailpipe at 500 °C, for free. A fuel cell’s waste heat sits at 80 °C and must be pushed out through radiators into air that may be 30 °C on a hot runway.' } },
  { id: 'n9', act: 'fire', title: 'Pressure-gain & detonation combustion', level: 5, scene: 'C', pre: ['b5', 't9'], meaning: 'Burning fuel with a supersonic shock-flame, so that combustion raises the pressure instead of losing it.', analogy: 'A chain of tiny explosions chasing each other round a ring.', an2: 'Thunder: the bang is the air being shoved faster than it can step aside',
    hook: { h1: 'A flame that arrives before its own sound.', like: 'A stadium wave. Nobody runs round the stadium, yet the wave does, lap after lap, fed by the people standing up in front of it.', body: 'A candle flame creeps forward at less than a metre a second. Hit the mixture with a shock strong enough to light it, and the burning keeps the shock going. Shock and flame lock together and travel at about two kilometres a second. That is a detonation. Now bend the tube into a ring and let it chase its own tail.' },
    wait: { q: 'An ordinary burner loses pressure. This one makes it, with no blades.', p: 'Every jet engine today pays a pressure toll in the combustor, about 4 to 6%. A detonation is its own compressor. On test stands the net gain after injector losses is still close to zero. Closing that gap is the research.' } },
  { id: 'n10', act: 'speed', title: 'Hypersonic & combined cycles', level: 5, scene: 'D', pre: ['a7', 'i2'], meaning: 'Engines for flight so fast that the air compresses itself, and how to switch between engine types on the way there.', analogy: 'Flying so fast that the air does all the squeezing for you.', an2: 'Keeping a match alight in a hurricane (scramjet)',
    hook: { h1: 'At Mach 3, the sky is your compressor.', like: 'Hold your hand out of a car window: the air pushes back. Double the speed and it pushes four times as hard.', body: 'A jet engine spends half its length squeezing air before it can burn fuel. But air that hits an inlet at three times the speed of sound has nowhere to go. It piles up and squeezes itself, about 30 times over: as much as a whole modern compressor, from a shaped hole with no moving parts.' },
    wait: { q: 'At Mach 3.2, the SR-71’s engines made less than a fifth of its thrust.', p: 'By its designers’ own account, about 54% of the push came from the inlet, about 29% from the exhaust ejector, and only about 17% from the turbojet in the middle.' } },
  { id: 'n13', act: 'whole', title: 'MDO & uncertainty quantification', level: 5, scene: 'A', pre: ['f13', 'c9', 'f7'], meaning: 'Optimising the engine and the aircraft together, and admitting what you don’t know while you do it.', analogy: 'Designing the whole car at once instead of each part on its own.', an2: 'Leaving for the airport: plan for a bad traffic day, not the average', capstone: 'capstone-mdo',
    hook: { h1: 'The best parts do not make the best machine.', like: 'Ask five brilliant musicians each to play their best solo, all at once. You do not get the best song.', body: 'Give the fan team a free hand and they build a huge, superb fan. The nacelle team inherits a huge, draggy casing. The wing team has to lift it all. Each part is the best it can be and the aircraft burns more fuel than before. The cure is to design everything at once, with one score that everyone shares.' },
    wait: { q: 'The best design sits on a plateau, and what you don’t know is bigger than the plateau.', p: 'Any bypass ratio from 11 to 16 is within half a percent of the optimum. Yet a half-percent error in one assumption moves the fuel bill by a full percent.' } }
];
const BYID = {}; ROUTE.forEach((c, i) => { c.step = i + 1; c.i = i; BYID[c.id] = c; });
const ACT = {}; ACTS.forEach(a => { a.ids = ROUTE.filter(c => c.act === a.id).map(c => c.id); ACT[a.id] = a; });

/* Status facts live in one dated object (spec §11 weakness 2). */
const STATUS = {
  checked: 'December 2026',
  gtf: { date: 'Jul 2026', text: 'About 2,100 aircraft fly with the Pratt & Whitney GTF; the upgraded GTF Advantage was certified in 2025 and enters service in 2026.', src: 'https://leehamnews.com/2026/07/23/rtx-posts-strong-quarter-as-pws-geared-turbofan-saga-continues/' },
  ultrafan: { date: '2023–2026', text: 'Rolls-Royce UltraFan demonstrator: 3.56 m (140 inch) fan, the largest ever built; its gearbox has carried 64 MW (87,000 hp) on test, an aerospace record.', src: 'https://www.rolls-royce.com/innovation/ultrafan.aspx' },
  rise: { date: 'Jul 2026', text: 'CFM’s RISE programme: about 500 test campaigns since 2021; aims for more than 20% lower fuel burn than today’s engines; open fan to fly on an Airbus A380 test aircraft by the end of the decade. Not yet a product.', src: 'https://www.cfmaeroengines.com/press-articles/open-fan-advances-toward-flight-test-demonstration' },
  saf: { date: 'Dec 2026', text: 'SAF production about 1 Mt in 2024, 1.9 Mt in 2025, about 2.4 Mt in 2026 (0.8% of jet fuel); forecast about 3.2 Mt in 2027. Roadmaps need about 500 Mt by 2050.', src: 'https://www.iata.org/en/programs/sustainability/sustainable-aviation-fuel-saf/' },
  contrails: { date: '2023–2025', text: 'Contrail-avoidance trials: in 2023, about 54% fewer contrails for about 2% more fuel on the flights treated; in a 2025 North Atlantic trial, about 62% fewer with no statistically significant fuel increase.', src: 'https://www.blue-lines.org/trials' },
  wr21: { date: '', text: 'Where has this flown? Nowhere yet in airliners. At sea: the Rolls-Royce WR-21 in Royal Navy Type 45 destroyers, intercooled and recuperated.', src: '' }
};
const SOURCES = [
  ['Climate, policy, fuels (n1)', [
    ['SAF output 2024–2026, SAF cost', 'IATA, 9 Dec 2025', 'https://www.iata.org/en/pressroom/2025-releases/2025-12-09-04/'],
    ['2.4 Mt = 0.8% of jet fuel; ~500 Mt needed by 2050; SAF up to 65% of the cut', 'IATA SAF programme', 'https://www.iata.org/en/programs/sustainability/sustainable-aviation-fuel-saf/'],
    ['Forecast 3.2 Mt in 2027', 'IATA, 8 Dec 2026', 'https://www.iata.org/en/pressroom/2026-releases/12-08-saf-production-grow-below-potential-in-2027/'],
    ['ReFuelEU Aviation mandate', 'European Commission', 'https://transport.ec.europa.eu/transport-modes/air/environment/refueleu-aviation_en'],
    ['UK SAF mandate', 'UK government', 'https://www.gov.uk/government/publications/about-the-saf-mandate/the-saf-mandate-an-essential-guide'],
    ['CORSIA baseline 85% of 2019', 'ATAG / ICAO', 'https://aviationbenefits.org/other-environmental-challenges/climate-action/market-based-measures/corsia/corsia-explained/'],
    ['Contrail vs CO₂ forcing', 'Lee et al., Atmospheric Environment (2021)', 'https://doi.org/10.1016/j.atmosenv.2020.117834'],
    ['Contrail-avoidance trials', 'Blue Lines', 'https://www.blue-lines.org/trials']]],
  ['Fans (n2, n3)', [
    ['CFM RISE status', 'CFM, 18 Jul 2026', 'https://www.cfmaeroengines.com/press-articles/open-fan-advances-toward-flight-test-demonstration'],
    ['Open fan on the A380 flight lab', 'CFM / Airbus, 21 Jul 2026', 'https://www.cfmaeroengines.com/press-articles/photo-release----airbus-and-cfm-international-unveil-the-new-a380-flight-lab-livery-for-the-cfm-rise-open-fan-program'],
    ['Open-fan bypass ratio', 'GE Aerospace', 'https://www.ge.com/news/reports/gaining-altitude-airbus-a380-to-test-cfms-open-fan-architecture-in-flight'],
    ['GTF Advantage certification', 'RTX, 16 Oct 2025', 'https://www.rtx.com/news/news-center/2025/10/16/type-certification-for-rtxs-pratt-whitney-gtf-advantage-engine-validated-by-e'],
    ['GTF fleet size', 'Leeham News, Jul 2026', 'https://leehamnews.com/2026/07/23/rtx-posts-strong-quarter-as-pws-geared-turbofan-saga-continues/'],
    ['GTF powder-metal groundings', 'Reuters, 11 Sep 2023', 'https://www.reuters.com/business/aerospace-defense/rtx-expects-3-bln-hit-q3-pratt-whitney-gtf-engine-issues-2023-09-11/'],
    ['UltraFan demonstrator and 64 MW gearbox', 'Rolls-Royce', 'https://www.rolls-royce.com/innovation/ultrafan.aspx'],
    ['GE36 and the Advanced Turboprop Project', 'Hager and Vrabel, NASA SP-495 (1988)', '']]],
  ['Cycles (n11)', [
    ['Gas turbine theory', 'Saravanamuttoo et al., 7th ed. (2017)', ''],
    ['Intercooled recuperated aero-engines', 'Kyprianidis et al., J. Eng. Gas Turbines Power (2011)', '']]]
];

/* Glossary: terms defined on first use (§7). Concept files may add more with M12.glossary(). */
const GLOSSARY = [
  ['bypass ratio', 'How many kilograms of air go around the core for each kilogram that goes through it.', 'n2'],
  ['propulsive efficiency', 'The share of the jet’s energy that actually pushes the aircraft.', 'n2'],
  ['fan pressure ratio', 'How hard the fan squeezes the air (FPR).', 'n2'],
  ['gearbox', 'A reduction gear between the fast turbine and the slow fan, about 3 : 1.', 'n2'],
  ['star gearbox', 'Carrier fixed, ring drives the fan; the fan turns the opposite way (Pratt & Whitney GTF).', 'n2'],
  ['planetary gearbox', 'Ring fixed, carrier drives the fan; same direction (Rolls-Royce UltraFan).', 'n2'],
  ['nacelle', 'The casing around the fan: drag, weight, and a silencer.', 'n2'],
  ['open fan', 'A fan with no casing, followed by a row of fixed vanes.', 'n3'],
  ['thrust loading', 'Thrust compared with what the oncoming air could give the disc area (C_T).', 'n3'],
  ['tip Mach number', 'How fast a blade tip moves through the air, as a multiple of the speed of sound.', 'n3'],
  ['swirl', 'Spin left in the air behind a fan; spin is not thrust.', 'n3'],
  ['outlet guide vanes', 'Fixed vanes behind a fan that take the twist out of the air.', 'n3'],
  ['SAF', 'Sustainable aviation fuel: jet fuel made from waste, plants or captured CO₂.', 'n1'],
  ['contrail', 'A line of ice cloud made by an engine’s water and soot in cold, humid air.', 'n1'],
  ['CORSIA', 'ICAO scheme: airlines offset or use cleaner fuel for growth above 85% of 2019 emissions.', 'n1'],
  ['net zero', 'Whatever CO₂ is still emitted is removed again.', 'n1'],
  ['life-cycle saving', 'How much less CO₂ a fuel adds over its whole life, from field or factory to tailpipe.', 'n1'],
  ['intercooler', 'A radiator between two compressors that cools the air between squeezes.', 'n11'],
  ['recuperator', 'A heat exchanger that pre-warms compressed air with exhaust heat.', 'n11'],
  ['effectiveness', 'How close a heat exchanger gets to the ideal temperature change (ε).', 'n11'],
  ['T–s diagram', 'A map of the cycle: height is temperature, the enclosed area is the work.', 'n11'],
  ['thermal efficiency', 'Useful work out per unit of fuel heat in.', 'n11']
];
const PARTLABELS = []; /* filled by scenes: [label, conceptId, part] for search */

/* ---------- registration ---------- */
const SCENES = {};    // id -> def (see stage)
const CONCEPTS = {};  // id -> def with .parts
const SPECIALS = {};  // hook, capstones
const M12 = W_.M12 = W_.M12 || {};
Object.assign(M12, {
  version: '1.0-phase1',
  LEVELS, PARTS, ROUTE, ACTS, BYID, STATUS, GLOSSARY, PREREQ,
  scene(id, def) { def.id = id; SCENES[id] = def; (def.parts || []).forEach(p => PARTLABELS.push(p)); return def; },
  concept(id, def) { if (!BYID[id]) { errlog.push('unknown concept ' + id); return; } def.id = id; CONCEPTS[id] = def; return def; },
  special(id, def) { def.id = id; SPECIALS[id] = def; return def; },
  glossary(rows) { rows.forEach(r => GLOSSARY.push(r)); },
  physics: W_.PHYS
});
