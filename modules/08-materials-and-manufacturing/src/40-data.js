/* ===== course data: copy, quizzes, threads ===== */
const LEVELS = [
  ['Beginner', 'School maths and curiosity'],
  ['Intermediate', 'Core undergraduate'],
  ['Advanced', 'Final year and MSc'],
  ['Graduate', 'MSc and early PhD'],
  ['PhD / research', 'Open questions and frontier methods']
];
const ACTS = [
  { id: 'start', n: 'Start' }, { id: 'metals', n: 'Metals', t: 'Metals: how they work' }, { id: 'hot', n: 'Hot', t: 'Hot: the turbine' },
  { id: 'light', n: 'Light', t: 'Light: fan and compressor' }, { id: 'making', n: 'Making', t: 'Making it' }, { id: 'trusting', n: 'Trusting', t: 'Trusting it' },
  { id: 'use', n: 'Use it' }, { id: 'practise', n: 'Practise' }
];
const ZN = [ // zoom levels
  { n: 'Engine', s: '1 m', e: '1 METRE · THE ENGINE', W: 4 },
  { n: 'Blade', s: '10 cm', e: '10 CM · THE BLADE', W: 0.10 },
  { n: 'Grains', s: '1 cm', e: '1 CM · THE GRAINS', W: 0.017 },
  { n: 'Skin', s: '0.1 mm', e: '0.1 MM · THE SKIN', W: 2.8e-4 },
  { n: 'Cubes', s: '1 µm', e: '1 MICROMETRE · THE CUBES', W: 1.9e-6 },
  { n: 'Atoms', s: '1 nm', e: '1 NANOMETRE · THE ATOMS', W: 2.7e-9 }
];
const STOPS = [
  { h: 'A different material for every job', b: 'Cold and light at the front, hot and heavy at the back. Plastic-and-carbon fan, titanium compressor, nickel turbine, ceramic where even nickel gives up. Each choice trades temperature, stress and weight.', like: 'A football team: nobody asks the goalkeeper to play striker.', tr: 'Every part is painted in its material’s colour. Tap a family to pick out its parts and read why they are there.', ls: ['x6', 'x8', 'x7'] },
  { h: 'Trick 1: it sweats', b: 'The blade is hollow. Air “only” 650 °C hot is blown through it and out of hundreds of holes, wrapping it in a cool film. Gas 1,700 °C, metal about 1,000 °C.', like: 'Blowing on hot soup, from the inside.', tr: 'Switch Cooling air off and watch the metal race towards the gas temperature. Then switch the Coating off.', ls: ['x5'] },
  { h: 'Trick 2: one crystal, no seams', b: 'Ordinary metal is a patchwork of crystals. At 1,000 °C the seams between them slide and crack. So this blade is grown as a single crystal: no seams at all.', like: 'An ice cube made of crushed ice, versus one clear block.', tr: 'Flip Equiaxed → Columnar → Single and read the extra temperature the blade can take.', ls: ['x1', 'x4'] },
  { h: 'Trick 3: an oven glove one hair thick', b: 'A ceramic coat a fraction of a millimetre thick keeps the metal about 85 °C cooler than the gas side of the coat. Under it, a metallic layer grows its own skin of alumina that stops oxygen.', like: 'An oven glove over sunscreen.', tr: 'Drag the coat thickness from 0 to 300 µm: the colours through the section shift and the metal cools.', ls: ['x5', 'x13'] },
  { h: 'Trick 4: a wall of tiny cubes', b: 'Zoom in a thousand times more and the “single crystal” is a stack of cubes, each 1/200 of a hair wide, with thin lanes between. Metal bends when line defects called dislocations glide. Here they must squeeze down the lanes or cut the cubes, and the cubes get harder to cut as they heat up.', like: 'Running through a city of tower blocks instead of an open field.', tr: 'Drag the cube fraction from 0 to 70%: the glowing dislocations slow down and the strength climbs.', ls: ['x3'] },
  { h: 'Why the cubes win: every atom has its place', b: 'In the cubes, aluminium atoms sit on the corners and nickel on the faces, in strict order. Slide one layer and the pattern is wrong; the crystal fights back. That stubborn order is where a jet engine’s heat resistance begins.', like: 'A zip: shift one side by a tooth and nothing fits.', tr: 'Press Slip it once (a fault sheet appears), then again (it heals). Dislocations must travel in pairs.', ls: ['x1', 'x3', 'x14'] }
];
const FAM = [
  { id: 'comp', n: 'Carbon composite', p: ['fanBlades', 'fanCase', 'ogv', 'cowl', 'coreCowl'], w: 'Strength and stiffness per kilogram, and it shrugs off fatigue. Fan blades, the fan case and the cowls that wrap the engine.' },
  { id: 'al', n: 'Aluminium', p: ['spinner', 'lip'], w: 'Cheap and light where it stays cool: the spinner and the intake lip (older engines also used it for the fan case).' },
  { id: 'ti', n: 'Titanium', p: ['fanBlades', 'fanDisc', 'booster', 'hpcFront', 'lptLast'], w: 'Titanium: fan, booster, front compressor: about a third of the engine’s weight. Half the density of nickel, strong to about 500 °C. (γ-TiAl in the last turbine stages.)' },
  { id: 'steel', n: 'Steel', p: ['lpShaft', 'bearings', 'fuelNozzles'], w: 'Hard, stiff and cheap where it is cool: the long shaft, bearings and fuel nozzles (now often 3D printed).' },
  { id: 'ni', n: 'Nickel', p: ['hpcRear', 'combLiner', 'hptVane', 'hptBlade', 'hptDisc', 'lptBlades', 'hpShaft', 'exhaust', 'lptCase', 'combCase', 'hptCase', 'lptDisc'], w: 'Nickel superalloys own the hot half: rear compressor, combustor, turbines, discs. About half the core’s weight.' },
  { id: 'cer', n: 'Ceramic', p: ['hptShroud', 'combLiner'], w: 'SiC/SiC ceramic composite where even nickel gives up: turbine shrouds, and liners and nozzles on the newest engines.' }
];
// Sim I part table
const PARTS = [
  ['spinner', 'Spinner', '−50 to 40 °C', 'ice, birds', 'aluminium or composite', 'light and cheap at the cold front', 5, 10, 60],
  ['fanBlades', 'Fan blades', '−50 to 60 °C', 'centrifugal pull, birds, vibration', 'carbon-fibre/epoxy with a titanium or steel leading edge, or hollow titanium', 'strength and stiffness per kg, impact', 3, 60, 95],
  ['fanCase', 'Fan case and containment', 'ambient', 'a released blade', 'aluminium or composite case with an aramid (Kevlar) wrap', 'energy absorbed per kg', 3, 30, 90],
  ['booster', 'Booster', '50–150 °C', 'centrifugal, vibration', 'Ti-6Al-4V', 'half the density of steel or nickel', 8, 55, 80],
  ['hpcFront', 'Front HP compressor', '150–450 °C', 'centrifugal, vibration', 'Ti-6Al-4V, then Ti-6242 as it warms; blisks', 'half the density of nickel', 20, 70, 75],
  ['hpcRear', 'Rear HP compressor', '450–700 °C', 'creep, titanium fire risk', 'nickel: Inconel 718, powder alloys at the back', 'titanium creeps, oxidises and can burn', 40, 80, 60],
  ['combLiner', 'Combustor liner', '850–1,100 °C wall', 'thermal fatigue, oxidation', 'nickel or cobalt sheet + TBC; CMC in GE9X', 'low stress, brutal heat cycling', 70, 20, 50],
  ['fuelNozzles', 'Fuel nozzles', 'fuel-cooled', 'coking, thermal gradients', 'cobalt-chrome, 3D-printed (LEAP)', 'complex internal passages', 45, 20, 50],
  ['hptVane', 'HP turbine vanes', '1,000–1,150 °C', 'gas bending, thermal shock', 'single-crystal or DS nickel; CMC in GE9X', 'static: heat matters more than stress', 85, 45, 55],
  ['hptBlade', 'HP turbine blades', '900–1,100 °C', 'creep, thermal-mechanical fatigue, oxidation', 'single-crystal nickel + bond coat + TBC', 'the hardest job in the engine', 80, 90, 60],
  ['hptShroud', 'HP turbine shroud', '1,100–1,300 °C', 'heat, rubbing', 'SiC/SiC ceramic matrix composite', 'a third the density of nickel, little cooling air', 92, 15, 60],
  ['hptDisc', 'HP turbine disc', 'bore about 450, rim 650–750 °C', 'burst, low-cycle fatigue, rim creep', 'powder nickel (René 88DT, RR1000) or Inconel 718', 'highest stored energy: must never fail', 50, 100, 70],
  ['lptBlades', 'LP turbine blades', '600–900 °C', 'creep, vibration', 'cast equiaxed nickel', 'cooler gas: single crystal not needed', 55, 55, 65],
  ['lptLast', 'Last LP turbine stages', '600–750 °C', 'weight', 'γ-titanium aluminide', 'half the density of nickel', 45, 45, 90],
  ['lpShaft', 'Shafts', 'below about 400 °C', 'torque, bending, whirl', 'high-strength steel or Inconel 718', 'stiffness and strength in a thin tube', 20, 85, 60],
  ['bearings', 'Bearings', 'below about 200 °C', 'rolling contact fatigue', 'M50 steel, some with silicon-nitride balls', 'hardness', 12, 75, 30],
  ['exhaust', 'Exhaust', '450–650 °C', 'acoustic fatigue', 'Inconel 625 or titanium; oxide CMC on some engines', 'weight at the back', 35, 25, 80]
];

/* ----- the 14 concepts ----- */
const C = [
{ id: 'x1', n: 'Materials science basics', l: 1, act: 'metals', z: 5, hi: [], eng: [5, 4, 2], dl: 4,
  one: 'Atoms stack in crystals; line defects let metals bend; grains and phases build the rest.',
  like: 'Oranges stacked in a crate', pre: [],
  hook: `<p class="hk">Stack oranges in a crate and you have built a metal.</p><p>Atoms in a metal pack like fruit on a market stall, row on row, in a repeating pattern called a <dfn>crystal</dfn>. How they stack decides almost everything.</p>`,
  feel: `<p>Three stackings matter in an engine: <b>FCC</b> (nickel, aluminium) and <b>HCP</b> (cold titanium). Both are as dense as spheres can pack (74%); they differ in how many easy slip systems they have: 12 in FCC, so it is ductile, against about 3 easy ones in HCP. The third, <b>BCC</b> (hot titanium, iron), is slightly looser (68%).</p><div data-mini="cells"></div><p>Metals do not bend by all atoms sliding at once. A line defect, a <dfn>dislocation</dfn>, runs through like a ruck in a carpet: push the ruck across and the carpet has moved one step.</p><div data-mini="raft"></div><p><b>Then: grains.</b> A real part is millions of crystals, <dfn>grains</dfn>, each pointing a different way, meeting at <b>grain boundaries</b>. Cold, the boundaries block dislocations (smaller grains, stronger metal). Hot, they become the weak link: atoms diffuse along them and grains slide. Remember this flip; it explains single-crystal blades. <b>Phases</b>: regions with their own crystal structure and recipe, like chocolate chips in a cookie.</p><div data-surp="1"></div>`,
  engT: 'The stage flies atoms → cubes → grains: “You have just seen all three ideas inside one blade.”',
  engB: `<p>Watch the stage: it flies from the atoms (z5) to the two phases (z4) to the grains (z2). <b>You have just seen all three ideas inside one blade.</b> The ordered atoms make the cubes; the cubes sit inside one crystal; and that crystal is grown with no boundaries at all.</p>`,
  maths: `<p>Every strengthening trick is the same idea: <b>make dislocations’ lives hard</b>. Smaller grains mean more walls in the way. That is the Hall-Petch law:</p><div class="eq">σ<sub>y</sub> = σ₀ + k / √d</div><p>σ₀ is the friction of the crystal itself, k says how good each wall is, d is the grain size.</p><div class="wk"><b>Worked.</b> A nickel disc alloy with σ₀ = 700 MPa <i class="il">illustrative</i>, k = 0.75 MPa√m.<br>Grain size 50 µm: 700 + 0.75/√(50×10⁻⁶) = <b>806 MPa</b>.<br>Grain size 10 µm: <b>937 MPa</b>.</div><p>Why do dislocations matter so much? Sliding a whole plane at once needs about G/10, roughly 8 GPa for nickel. Real crystals yield near G/1,000, because the ruck moves one row at a time.</p>`,
  tryit: `<div data-mini="hallpetch"></div>`,
  deeper: `<p>Four strengthening routes: solid solution, grain boundaries, work hardening, precipitates. Only solute and <i>stable</i> precipitates survive heat. Schmid’s law <span class="eqi">τ = σ cosφ cosλ</span> picks which slip system goes first. A polycrystal needs five independent slip systems to deform without cracking (von Mises/Taylor), which FCC has and HCP struggles to find.</p>`,
  read: ['Ashby & Jones, <i>Engineering Materials 1</i>', 'Callister, <i>Materials Science and Engineering</i>', 'Hull & Bacon, <i>Introduction to Dislocations</i>'],
  quiz: [
    ['Metals bend easily because…', ['atomic bonds are weak', 'dislocations move one row at a time', 'atoms are soft'], 1, 'Bonds in nickel are strong; the carpet-ruck trick avoids breaking them all at once.'],
    ['You shrink the grains of a disc alloy. At room temperature it gets…', ['stronger', 'weaker', 'unchanged'], 0, 'Boundaries block dislocations (Hall-Petch), so more boundaries means a stronger metal when cold.'],
    ['The same fine-grained metal at 1,000 °C under steady load…', ['lasts longer', 'creeps faster', 'no change'], 1, 'Hot boundaries slide and carry diffusion; fewer boundaries is better, none is best.']],
  skill: 'You can now explain why metals bend and what grains do.' },

{ id: 'x2', n: 'Mechanical properties', l: 2, act: 'metals', z: 2, hi: [], dl: 4, pre: ['x1'],
  one: 'Stiff, strong and tough are different; repeated loads cause fatigue; hot steady loads cause creep.',
  like: 'A rubber band, chewing gum and a biscuit',
  ch: [
    { t: 'Pull', l: 2, z: 2,
      hook: `<p class="hk">A rubber band, chewing gum and a biscuit.</p><p>One springs back, one stretches for ever, one snaps. Stiffness, strength and toughness are three different things, and engines need the right one in the right place.</p>`,
      feel: `<p><dfn>Stress</dfn> = force ÷ area: how hard each bit of metal is pulled. 1 MPa is about a 10 kg bag (10.2 kg exactly) hanging on one square centimetre. <dfn>Strain</dfn> = stretch ÷ length. <b>Elastic</b> = springs back; <b>plastic</b> = stays bent.</p><div class="three"><div><b>Stiff</b><span>steep start (E)</span></div><div><b>Strong</b><span>high curve (σ<sub>y</sub>, UTS)</span></div><div><b>Tough</b><span>big area under it</span></div></div>`,
      engB: `<p>The <b>fan blade</b> must be stiff and tough (birds). The <b>disc</b> must be strong (it must not burst). The <b>turbine shroud</b> just has to take the heat.</p>`, ez: 0, ehi: ['fanBlades', 'hptDisc', 'hptShroud'],
      maths: `<div class="eq">σ = F/A<br>ε = ΔL/L<br>E = σ/ε (elastic part)</div><p>Yield is read with the 0.2% offset line: a line of slope E starting at ε = 0.002; where it crosses the curve is the <dfn>0.2% proof stress</dfn>. Toughness is the area under the curve.</p><div class="wk"><b>Worked.</b> A Ø10 mm Ti-6Al-4V bar (A = 78.5 mm²) yields at 880 MPa → F = 880 × 78.5 = <b>69 kN</b>: about a 7-tonne lorry hanging from a pencil-thick rod. At yield it has stretched only 880/114,000 = <b>0.77%</b>.</div><p><b>Hardness</b> is a dent test, a cheap stand-in for strength: HV ≈ 3σ<sub>y</sub> in consistent units.</p>`,
      tryit: `<div data-sim="tensile"></div>` },
    { t: 'Bend back and forth', l: 2, z: 0, hi: ['hptDisc', 'fanBlades'],
      hook: `<p class="hk">You cannot pull a paperclip apart, but you can bend it to death in twenty goes.</p><p>Loads far below the breaking strength still kill, if repeated. Most mechanical failures in engines are <dfn>fatigue</dfn>.</p>`,
      feel: `<p>Each cycle, a little irreversible slip happens at a stress raiser; a crack is born, grows a hair’s width per cycle, then the remaining metal snaps. Two flavours: <b>low-cycle</b> (big strains, thousands of cycles: a disc sees one per flight as it spins up and down) and <b>high-cycle</b> (tiny vibration strains, millions of cycles: blades).</p><div data-surp="8"></div>`,
      engB: `<p>The <b>HP turbine disc</b>: one big cycle per flight. The <b>fan blades</b>: hundreds of cycles per second if they resonate (small compressor and turbine blades: thousands).</p>`, ez: 0, ehi: ['hptDisc', 'fanBlades'],
      maths: `<p>Four laws, each one line (they are all in the lab below):</p><div class="eq">Basquin: σ<sub>a</sub> = σ<sub>f</sub>′(2N)<sup>b</sup><br>Coffin-Manson: ε<sub>a</sub> = ε<sub>f</sub>′(2N)<sup>c</sup><br>Goodman: σ<sub>a</sub>/σ<sub>e</sub> + σ<sub>m</sub>/σ<sub>u</sub> = 1<br>Paris: da/dN = C·ΔK<sup>m</sup>,  ΔK = YΔσ√(πa)</div><div class="wk"><b>Worked.</b> A disc-bore crack in Inconel 718, Δσ = 800 MPa, grows from a₀ = 0.4 mm to the critical 9.9 mm in about <b>21,000 flights</b>. Closed form for m ≠ 2:<div class="eq">N = [a<sub>c</sub><sup>1−m/2</sup> − a₀<sup>1−m/2</sup>] / [C(YΔσ√π)<sup>m</sup>(1−m/2)]</div></div>`,
      tryit: `<div data-sim="fatigue"></div>` },
    { t: 'Wait', l: 3, z: 1,
      hook: `<p class="hk">A loaded bookshelf is fine today and sagging in five years.</p><p>Hot metal under steady load slowly stretches, with no extra force at all. A turbine blade may only grow about 1% in its whole life before it touches the casing.</p>`,
      feel: `<p><dfn>Creep</dfn> starts to matter above about 40% of the melting temperature in kelvin. Atoms can now move: dislocations climb round obstacles, grain boundaries slide. Three stages: primary (slowing), secondary (steady), tertiary (speeding up to rupture). Tiny temperature changes matter enormously.</p><div data-surp="7"></div>`,
      engB: `<p>Stage: the blade. Under centrifugal pull at 1,000 °C it grows, and the gap between its tip and the casing closes. That gap, not breaking, is usually the real limit.</p>`, ez: 1,
      maths: `<div class="eq">P = T (C + log₁₀ t<sub>r</sub>),  C ≈ 20,  T in kelvin, t in hours</div><p>The <dfn>Larson-Miller parameter</dfn> says: hotter for shorter or cooler for longer gives the same damage, just like a roast.</p><div class="wk"><b>Worked.</b> CMSX-4 tested at 982 °C (1,255 K), 248 MPa breaks in about 280 h → P = 1,255 × (20 + 2.45) = <b>28,170</b>. Same stress at 950 °C (1,223 K): log t = 28,170/1,223 − 20 = 3.03 → about <b>1,080 h</b>. Thirty-two degrees cooler, nearly four times the life.</div>`,
      tryit: `<div data-sim="creep"></div>` }
  ],
  deeper: `<p>Fracture mechanics: stress intensity K, fracture toughness K<sub>Ic</sub>, plastic zone <span class="eqi">r<sub>p</sub> ≈ (1/2π)(K/σ<sub>y</sub>)²</span>. Short-crack behaviour and thresholds; dwell fatigue; thermal-mechanical fatigue (in-phase versus out-of-phase); creep-fatigue interaction and linear damage summation (Miner + Robinson), and why it is only a first guess; deformation-mechanism maps (Frost & Ashby).</p>`,
  read: ['Dowling, <i>Mechanical Behavior of Materials</i>', 'Suresh, <i>Fatigue of Materials</i>', 'Larson & Miller (1952) Trans. ASME 74', 'Paris & Erdogan (1963) J. Basic Eng. 85'],
  quiz: [
    ['Which word means “resists stretching elastically”?', ['stiff', 'strong', 'tough', 'hard'], 0, 'Stiffness is the slope of the elastic start, E. Strong is how high the curve goes; tough is the area.'],
    ['A ceramic has three times the stiffness of steel but shatters when dropped. It lacks…', ['toughness', 'stiffness', 'density'], 0, 'Tough = energy absorbed = area under the curve. The ceramic’s area is about a thousand times smaller than steel’s.'],
    ['A disc alloy has UTS 1,375 MPa; the disc cycles 0–800 MPa every flight. Safe for ever?', ['yes: 800 < 1,375', 'no: cycles grow cracks below UTS'], 1, 'Fatigue cracks grow at stresses far below the breaking strength. That is why discs have lives in flights.'],
    ['Raise a blade’s metal temperature 15 °C at the same stress. Creep life…', ['roughly halves', 'drops 5%', 'unchanged'], 0, 'Creep is exponential in temperature: at 982 °C each 15–17 °C halves the life.'],
    ['On a fracture face the beach marks are arcs centred on one corner, and the rough final zone is small. So…', ['it started at that corner and the stress was low', 'it started in the rough zone', 'it was a single overload'], 0, 'Arcs ring the origin like ripples round a stone; a small final zone means the part hung on until little metal was left.']],
  pass: 4, skill: 'You can now read a stress-strain curve, a fatigue life and a creep curve.' },

{ id: 'x3', n: 'Nickel superalloys', l: 3, act: 'hot', z: 4, hi: [], ez: 0, ehi: ['hptBlade', 'hptVane', 'hptDisc', 'hpcRear'], dl: 4, pre: ['x2'],
  one: 'A nickel sea full of ordered Ni₃Al cubes that get stronger as they heat up.',
  like: 'Reinforced concrete at the atomic scale',
  hook: `<p class="hk">Reinforced concrete, shrunk a million times.</p><p>Most metals go soft long before they melt. Nickel superalloys keep their strength to within about 85–90% of their melting point (in kelvin). Nothing else structural does.</p>`,
  feel: `<p>Two phases with the same FCC skeleton: <b>γ</b> (gamma), a nickel “sea” with heavy atoms (W, Re, Mo, Cr, Co) dissolved in it to slow everything down; and <b>γ′</b> (gamma-prime), ordered Ni₃Al cubes that fill up to about 70% of a blade alloy. The cubes and the sea fit together atom for atom (misfit under about 0.5%), so the boundary has almost no energy and the cubes do not coarsen away.</p><p>A dislocation entering a cube scrambles the Ni/Al order, so dislocations must go in pairs, and that costs stress. Press <b>Slip it</b> on the stage at the atoms level to see it.</p><p><b>The surprise.</b> Heat γ′ and it gets <b>stronger</b>, up to about 800 °C: the <dfn>yield anomaly</dfn>. Hot dislocations inside the cubes keep side-stepping onto a plane where they jam.</p><div data-surp="3"></div><div data-surp="4"></div>`,
  engB: `<p>HP turbine blades, vanes, discs and the rear compressor all light up: about half the weight of a modern engine’s core is nickel alloy.</p>`,
  maths: `<p>Blade alloys are 70% cubes, so dislocations are trapped in the narrow lanes between them. The stress to bow a dislocation down a lane of width h is</p><div class="eq">τ = √(2/3) · G b / h</div><div class="wk"><b>Worked.</b> Lanes 60 nm wide: τ = 0.816 × 80×10⁹ × 0.254×10⁻⁹ / 60×10⁻⁹ ≈ <b>280 MPa</b> shear ≈ <b>680 MPa</b> tension along ⟨001⟩ (÷ Schmid factor 0.41). The narrowness of the lanes alone is worth hundreds of MPa.<br>Homologous temperature at 1,100 °C: 1,373 K / 1,603 K = <b>0.86</b>.</div>`,
  tryit: `<div data-sim="gprime"></div><div data-mini="recipe"></div>`,
  deeper: `<p>Kear-Wilsdorf locks and the cross-slip pinning models (Paidar-Pope-Vitek); misfit sign and raft direction; the rhenium effect (clusters, or just slow diffusion? Atom-probe work says mostly the latter); generations 1 to 6 (Re 0 → 3 → 6 wt%, then Ru to suppress TCP phases); TCP phases (σ, μ, P) and why “more refractory metal” eventually backfires.</p>`,
  read: ['Reed, <i>The Superalloys</i> (CUP 2006)', 'Pollock & Tin (2006) J. Propulsion & Power 22:361', 'Kear & Wilsdorf (1962) Trans. AIME 224:382'],
  quiz: [
    ['γ′ cubes strengthen mainly because…', ['dislocations disturb their atomic order and must travel in pairs', 'they are harder than diamond', 'they stop heat'], 0, 'A single dislocation leaves a sheet of wrong neighbours (an anti-phase boundary); a second must follow to heal it.'],
    ['From 20 °C to 750 °C the strength of γ′ itself…', ['rises', 'falls', 'is flat'], 0, 'The yield anomaly: hot dislocations cross-slip into locked configurations, so pure γ′ gets about four times stronger.'],
    ['At room temperature, which is stronger?', ['Inconel 718 (disc alloy)', 'CMSX-4 (blade alloy)'], 0, '718 wins cold; the blade alloy is chosen for what is left at 1,000 °C.']],
  skill: 'You can now explain why turbine alloys laugh at heat.' },

{ id: 'x4', n: 'Single-crystal & DS casting', l: 4, act: 'hot', z: 2, hi: [], dl: 5, pre: ['x3'],
  one: 'Grow the blade as one crystal so there are no boundaries to slide, crack or corrode.',
  like: 'One clear block of ice instead of crushed ice',
  hook: `<p class="hk">Crushed ice versus one clear block.</p><p>A turbine blade is one single crystal of metal, grown in a furnace like rock candy on a string. It has no grain boundaries to slide, crack or corrode.</p>`,
  feel: `<p>On the stage, flip <b>Equiaxed</b> (boundaries everywhere) → <b>Columnar</b> (directionally solidified: boundaries only along the pull direction, so none face the load) → <b>Single</b>.</p><p>Bonus: the crystal is grown with its ⟨001⟩ direction along the blade, the springiest direction (E about 125 GPa against about 210 GPa averaged), so thermal strains make lower stresses and thermal-fatigue life rises several-fold.</p><div data-surp="2"></div>`,
  engB: `<p>HP turbine blades and vanes. DS blades entered service about 1969–70 (Pratt & Whitney, military); single crystals in airliners from 1982 (JT9D-7R4), approximately.</p>`, ez: 2,
  maths: `<p>Sim B comparison at 982 °C / 248 MPa: equiaxed casting about <b>4 h</b>, single crystal about <b>280 h</b> <i class="il">illustrative</i>. In temperature terms: about +25 °C for DS and +50 °C or more for early single crystals over equiaxed, each later generation adding about 25–30 °C.</p><p>Removing boundaries also removes the need for boundary-strengthening carbon, boron and zirconium, which raises the melting point and lets heat treatment dissolve all the γ′ and re-grow it perfectly.</p>`,
  tryit: `<div data-sim="cast"></div>`,
  deeper: `<p>Competitive dendrite growth and why ⟨001⟩ wins; constitutional undercooling and the columnar-to-equiaxed transition (Hunt 1984); freckle formation (density inversion, Rayleigh-number criteria); low-angle boundary tolerance (about 6–10°); liquid-metal-cooling furnaces; recrystallisation during heat treatment from casting strains; why the yield of good castings is the real cost driver.</p>`,
  read: ['Versnyder & Shank (1970) Mater. Sci. Eng. 6:213', 'Gell, Duhl & Giamei (1980) <i>Superalloys 1980</i>', 'Reed, <i>The Superalloys</i>, ch. 3'],
  quiz: [
    ['Grain boundaries at 1,000 °C are…', ['the weak link', 'the strongest part', 'irrelevant'], 0, 'Hot boundaries slide and let atoms diffuse fast: creep and cracks start there.'],
    ['The spiral “pigtail” exists to…', ['let only one grain through', 'stir the metal', 'cool it faster'], 0, 'A spiral staircase only one person can climb at a time: its sideways steps choke off all grains but one.'],
    ['Withdraw the mould too fast and you get…', ['stray grains: the liquid ahead freezes on its own', 'a stronger blade', 'larger γ′'], 0, 'Too fast for the gradient (low G/v) undercools the liquid ahead of the front, and new grains nucleate there: scrap.']],
  skill: 'You can now explain how a single-crystal blade is grown and what ruins it.' },

{ id: 'x5', n: 'Coatings', l: 3, act: 'hot', z: 3, hi: [], ez: 0, ehi: ['hptBlade', 'hptVane', 'combLiner', 'hptShroud'], dl: 4, pre: ['x3'],
  one: 'A ceramic insulating coat, a metallic bond coat and a thin alumina skin that stops oxygen.',
  like: 'An oven glove over sunscreen',
  hook: `<p class="hk">An oven glove over sunscreen.</p><p>The ceramic coat on a turbine blade is thinner than a business card, and it lets the engine burn hotter than the metal underneath could ever stand.</p>`,
  feel: `<p>Three layers, three jobs (switch on <b>Layer roles</b> in the sim). The surprising hero is the thinnest: the alumina skin (<dfn>TGO</dfn>) that the bond coat grows by itself. It stops oxygen; when it grows too thick (about 6 µm), stresses pop the ceramic off.</p><div data-surp="9"></div><div data-surp="1"></div>`,
  engB: `<p>HP turbine blades and vanes, combustor liners, shrouds. Two ways to apply the ceramic: <b>plasma spray</b> (pancake “splats”, lowest conductivity: combustors and vanes) and <b>EB-PVD</b> (vapour-grown columns that flex like the bristles of a brush: rotating blades).</p>`,
  maths: `<p>Heat flows in series through each layer, like current through resistors:</p><div class="eq">q = (T<sub>aw</sub> − T<sub>c</sub>) / (1/h<sub>g</sub> + t<sub>TBC</sub>/k<sub>TBC</sub> + t<sub>BC</sub>/k<sub>BC</sub> + t<sub>m</sub>/k<sub>m</sub> + 1/h<sub>c</sub>)</div><div class="wk"><b>Worked.</b> Defaults give q ≈ 0.84 MW/m². ΔT across 150 µm of TBC = q·t/k = 838,000 × 150×10⁻⁶ / 1.5 = <b>84 °C</b>. The metal surface is about 45 °C cooler than uncoated; by Sim B that is about <b>six times</b> the creep life, or the same life with less cooling air.</div>`,
  tryit: `<div data-sim="coat"></div>`,
  deeper: `<p>Why zirconia needs about 7 wt% yttria (the non-transformable t′ phase and ferroelastic toughening); rumpling and ratcheting of bond coats; Pt-modified aluminides versus MCrAlY overlays; low-k and CMAS-resistant topcoats (gadolinium zirconate); EBCs for SiC (steam turns silica into volatile Si(OH)₄: recession); CMAS (see Oxidation).</p>`,
  read: ['Padture, Gell & Jordan (2002) Science 296:280', 'Clarke, Oechsner & Padture (2012) MRS Bull. 37:891', 'Evans et al. (2001) Prog. Mater. Sci. 46:505'],
  quiz: [
    ['With no internal cooling, a TBC lowers metal temperature by…', ['nothing in steady state', '100 °C', 'half'], 0, 'Insulation needs heat flow to create a drop. An oven glove does nothing if you hold the tray for ever.'],
    ['The layer that actually stops oxygen is…', ['the thin alumina TGO', 'the thick zirconia', 'the superalloy'], 0, 'Zirconia lets oxygen ions straight through. The alumina skin is the real barrier.'],
    ['Doubling TBC thickness…', ['helps less than double and risks spalling', 'doubles the benefit', 'does nothing'], 0, 'Heat flux falls as resistance rises, so returns diminish; thick coats store more strain energy and pop off sooner.']],
  skill: 'You can now size a thermal barrier coating and read its oxide clock.' },

{ id: 'x13', n: 'Oxidation, corrosion & degradation', l: 4, act: 'hot', z: 3, hi: [], eng: [3, 4], ez: 0, ehi: ['hptBlade', 'lptBlades', 'combLiner'], dl: 5, pre: ['x3'],
  one: 'Hot metal wants to become ore again; good oxides, salts, rafting and volcanic glass decide its life.',
  like: 'Rust at 1,000 °C; salt on winter roads eating a car',
  hook: `<p class="hk">Rust, but at 1,000 °C and much sneakier.</p><p>Hot metal is always trying to turn back into ore. The trick is to make it grow a skin so tight that it protects itself, like aluminium foil does in your kitchen.</p>`,
  feel: `<p>Good oxide: slow, dense, sticky (alumina, chromia). Its growth slows as it thickens: thickness ∝ √time (parabolic). Four slow killers:</p><div data-mini="killers"></div><div data-surp="11"></div>`,
  engB: `<p>HP turbine blades (all four killers), LP turbine blades (Type II corrosion), combustor liners. Engines flown in dusty or coastal regions come off wing sooner (Testing, certification &amp; MRO, module 11).</p>`,
  maths: `<div class="eq">h² = k<sub>p</sub> t,<br>k<sub>p</sub> = k₀ exp[−(Q/R)(1/T − 1/T₀)]</div><div class="wk"><b>Worked</b> (Sim F constants, Q = 300 kJ/mol <i class="il">illustrative</i>). 1,000 °C → about <b>2 µm</b> after 1,000 h; 1,100 °C → about <b>5.4 µm</b>. 100 °C costs a factor of eight in k<sub>p</sub>.</div>`,
  tryit: `<div data-mini="tgo"></div><div data-mini="diagnose"></div>`,
  deeper: `<p>Wagner theory; alumina versus chromia formers and CrO₃ volatility above about 1,000 °C; the reactive-element effect (Y, Hf, La and sulfur gettering); basic and acidic fluxing (Rapp-Goto); secondary reaction zones under coatings; rafting kinetics and the sign of misfit; TCP precipitation in service.</p>`,
  read: ['Birks, Meier & Pettit, <i>High-Temperature Oxidation of Metals</i>', 'Levi, Hutchinson, Vidal-Sétif & Johnson (2012) MRS Bull. 37:932', 'Reed, <i>The Superalloys</i>, ch. 2 and 4'],
  quiz: [
    ['A protective oxide grows…', ['ever more slowly (∝√t)', 'at constant speed', 'faster with time'], 0, 'Oxygen or metal must diffuse through the oxide; the thicker it is, the slower the next layer forms.'],
    ['Hot corrosion is usually worst…', ['at moderate metal temperatures where molten salts are stable', 'at the hottest spot', 'when cold'], 0, 'Molten sulfates exist only in a window (about 650–950 °C); hotter, they evaporate.'],
    ['Volcanic ash harms turbines mainly because it…', ['melts into glass that clogs holes and infiltrates the ceramic coat', 'is abrasive only', 'cools the flame'], 0, 'CMAS melts at about 1,200–1,250 °C, soaks into the TBC like syrup into sponge cake, and cracks it on cooling.']],
  skill: 'You can now diagnose a worn turbine blade.' },

{ id: 'x7', n: 'Ceramic matrix composites', l: 4, act: 'hot', z: 0, hi: ['hptShroud', 'combLiner', 'hptVane'], dl: 5, pre: ['x2'],
  one: 'Brittle ceramic fibres in a brittle ceramic, loosely bonded, make a tough material for 1,300 °C.',
  like: 'Straw in mud bricks; pottery that will not shatter',
  hook: `<p class="hk">Pottery that refuses to shatter.</p><p>Take a brittle ceramic, fill it with brittle ceramic fibres, and you get something tough. Brittle plus brittle equals tough, as long as the two are only loosely stuck together.</p>`,
  feel: `<div data-mini="deflect"></div><p>Mud bricks with straw; a tree branch that splinters instead of snapping clean.</p><div data-surp="5"></div>`,
  engB: `<p>SiC fibres in a SiC matrix: one third the density of nickel alloys and good for about 1,300 °C with little or no cooling air. First in airline service as the LEAP’s stage-1 turbine shrouds (2016); the GE9X uses CMC for five part types: inner and outer combustor liners, stage-1 and stage-2 nozzles, stage-1 shrouds. Not yet rotating blades in service.</p>`,
  maths: `<p>Sim A’s CMC curve: linear to about 165 MPa, where the matrix first cracks, then the fibres carry on to about 320 MPa and 0.9% strain: about ten times the strain of the plain ceramic. The energy soaked up by pull-out rises with fibre fraction, sliding friction and pull-out length.</p><p>Cooling saved: every bit of core air not spent on cooling goes back into the cycle, a meaningful slice of fuel burn.</p>`,
  tryit: `<p>Open the tensile lab, choose <b>Monolithic SiC</b>, pin it, then <b>SiC/SiC composite</b>: same family, a long tail.</p><div data-sim="tensile" data-o="cmc"></div>`,
  deeper: `<p>He-Hutchinson deflection criterion (interface toughness below about a quarter of fibre toughness); matrix-cracking stress (Aveston-Cooper-Kelly); melt infiltration versus CVI versus PIP; pesting and embrittlement at intermediate temperature when cracks let oxygen reach the BN; steam recession and EBCs; oxide-oxide CMCs for exhausts.</p>`,
  read: ['Zok (2016) Am. Ceram. Soc. Bull. 95(5):22', 'Padture (2016) Nature Materials 15:804', 'Evans & Zok (1994) J. Mater. Sci. 29:3857'],
  quiz: [
    ['CMC is tough because the fibre-matrix bond is…', ['deliberately weak', 'as strong as possible', 'absent'], 0, 'A weak interphase lets cracks deflect along fibres; then fibres bridge and pull out with friction.'],
    ['Its biggest engine benefit is…', ['less cooling air and a third of the weight', 'higher strength than nickel', 'lower cost'], 0, 'Its strength is modest; the win is temperature capability per kilogram, so less air is spent on cooling.'],
    ['SiC parts need an environmental barrier coating because…', ['steam in the exhaust carries away their silica skin', 'they melt', 'they rust'], 0, 'Water vapour turns silica into volatile Si(OH)₄: the part slowly recedes without an EBC.']],
  skill: 'You can now explain why brittle plus brittle can be tough.' },

{ id: 'x6', n: 'Titanium alloys', l: 3, act: 'light', z: 0, hi: ['fanBlades', 'booster', 'hpcFront'], dl: 5, pre: ['x2'],
  one: 'As strong as steel at a little over half the weight, up to about 500 °C.',
  like: 'Swapping a steel bike frame for one half the weight',
  hook: `<p class="hk">A bike-frame upgrade.</p><p>As strong as steel at a little over half the weight. About a third of an engine’s weight is titanium: the whole cold front end.</p>`,
  feel: `<p>Titanium has two crystal forms: <b>α</b> (HCP) when cold, <b>β</b> (BCC) above 882 °C. Aluminium keeps α, vanadium keeps β; Ti-6Al-4V (6% Al, 4% V) holds a mix of both, and heat treatment arranges them.</p><div data-mini="timicro"></div><p><b>The surprise.</b> Titanium melts about 300 °C higher than a nickel superalloy, yet is finished by about 550–600 °C. Melting point is not heat resistance: above that it soaks up oxygen, goes brittle at the surface (“alpha case”) and creeps.</p><p><b>Titanium fire.</b> In hot, dense, fast air, a hard rub can light titanium, and it burns in the compressor’s own air in seconds. So the back of the compressor is nickel or steel, and titanium blades never rub on titanium casings.</p><div data-surp="6"></div>`,
  engB: `<p>Hollow, wide-chord titanium fan blades (Rolls-Royce: sheets diffusion-bonded and blown up like a pillow, “superplastic forming”); blisks; compressor discs and casings up to about 500 °C with Ti-6242.</p>`,
  maths: `<p>Ti-6Al-4V: ρ 4.43 Mg/m³, E 114 GPa, σ<sub>y</sub> 880 MPa, β-transus about 995 °C.</p><div class="wk"><b>Specific strength</b> 880/4.43 ≈ <b>199</b> kN·m/kg, against 1,100/8.19 ≈ 134 for Inconel 718 and 345/2.78 ≈ 124 for aluminium 2024.</div><p>A blade’s own centrifugal stress is</p><div class="eq">σ = ρω²(r<sub>t</sub>² − r<sub>h</sub>²)/2</div><p>Independent of how fat the blade is (its cross-section), proportional to density; it does depend on the hub and tip radii and on the speed. Halve the density, halve the stress, and lighten the disc holding it.</p>`,
  tryit: `<div data-sim="ashby"></div><div data-sim="choose"></div>`,
  deeper: `<p>Cold dwell fatigue: hold the load at peak and some titanium alloys lose a factor of ten or more in life, driven by clusters of similarly oriented α grains (“macrozones”) and load shedding from soft to hard grains; the 2017 Air France A380 fan-hub separation over Greenland was attributed to it (BEA final report, 2020). Hard-alpha inclusions and triple vacuum-arc or cold-hearth melting after Sioux City. γ-TiAl intermetallic for low-pressure turbine blades. Burn-resistant alloys (Ti-V-Cr).</p>`,
  read: ['Lütjering & Williams, <i>Titanium</i>', 'Boyer (1996) Mater. Sci. Eng. A213:103'],
  quiz: [
    ['Titanium’s winning property is…', ['strength per kilogram', 'melting point', 'hardness'], 0, 'Its melting point is high but useless; what it sells is strength per kilogram.'],
    ['Why no titanium in the last compressor stages?', ['creep, oxygen embrittlement and fire risk', 'too expensive', 'too heavy'], 0, 'Above about 550 °C titanium creeps, grows alpha case and, if it rubs, can burn.'],
    ['Ti-6Al-4V contains both…', ['α (HCP) and β (BCC)', 'γ and γ′', 'ferrite and austenite'], 0, 'Aluminium stabilises α, vanadium stabilises β; heat treatment arranges the mix.']],
  skill: 'You can now choose between titanium, nickel and steel for a compressor.' },

{ id: 'x8', n: 'Polymer composite fan blades & cases', l: 3, act: 'light', z: 0, hi: ['fanBlades', 'fanCase'], dl: 4, pre: ['x2'],
  one: 'Point the carbon fibres where the loads go; wrap the case in aramid to catch a blade.',
  like: 'A carbon tennis racket; plywood with the grain where you need it',
  hook: `<p class="hk">A tennis racket the size of a door, spinning 40 times a second.</p><p>The biggest blades in the biggest engines are carbon fibre and epoxy, with a metal strip on the leading edge for birds.</p>`,
  feel: `<p>Fibres carry load only along their length, so the designer chooses where strength goes by choosing where fibres point.</p><div data-mini="plies"></div><p>Weakness: between the plies only resin holds, so impacts can split layers (<dfn>delamination</dfn>). LEAP’s answer: weave the fibres in 3D.</p>`,
  engB: `<p>GE90 (1995): the first composite fan blades in airline service, 22 blades; GEnx 18; GE9X only 16, with steel leading edges and glass-fibre trailing edges. Fewer, wider, lighter blades. The case: if a blade lets go, it must stay inside. Bands of woven aramid (Kevlar) or an all-composite case catch it, like a goalkeeper’s net.</p>`,
  maths: `<div class="eq">E₁ = V<sub>f</sub>E<sub>f</sub> + (1 − V<sub>f</sub>)E<sub>m</sub></div><div class="wk"><b>Worked.</b> 60% fibre at 276 GPa (IM7) + 40% epoxy at 3.5 GPa ≈ <b>167 GPa</b> along the fibres, but only about <b>9 GPa</b> across them.<br><b>Containment.</b> A released blade of about 15 kg whose centre moves at 300 m/s carries ½mv² = <b>675 kJ</b>: a 1.5-tonne car at 108 km/h, caught by a ring a few centimetres thick. Every new engine must prove it in a blade-off test (Testing, certification &amp; MRO, module 11).</div>`,
  tryit: `<div data-mini="contain"></div>`,
  deeper: `<p>Classical laminate theory (A, B, D matrices); failure criteria (Tsai-Wu, Hashin) and their limits; soft-body impact modelling (SPH birds); resin transfer moulding of 3D-woven preforms; polymer temperature limits (epoxy about 120–180 °C, bismaleimide about 250 °C, polyimide about 300 °C); moisture and erosion; repair and recycling.</p>`,
  read: ['Hull & Clyne, <i>An Introduction to Composite Materials</i>', 'Marsh (2012) Reinforced Plastics 56(6):32'],
  quiz: [
    ['A unidirectional carbon ply is strong…', ['along the fibres only', 'in all directions', 'across the fibres'], 0, 'Across the fibres only the resin carries load: about 9 GPa against 167 GPa.'],
    ['The metal leading edge is there for…', ['bird and erosion impact', 'lightning only', 'balance'], 0, 'Composite edges erode in rain and sand and split on impact; a metal sheath protects them.'],
    ['The Kevlar wrap’s job is to…', ['absorb a released blade’s energy', 'stiffen the case', 'insulate'], 0, 'A goalkeeper’s net: it stretches and soaks up the energy of a released blade.']],
  skill: 'You can now lay up a fan blade and size its containment.' },

{ id: 'x10', n: 'Forging, casting & machining', l: 3, act: 'making', z: 0, hi: [], proc: 1, dl: 4, pre: ['x2'],
  one: 'How a part is shaped is half of what it is: squeezed, poured or cut.',
  like: 'A blacksmith’s hammer, a chocolate mould and a lathe',
  hook: `<p class="hk">A blacksmith’s hammer, a chocolate mould and a lathe.</p><p>The same metal is strong or useless depending on how it was shaped. Manufacturing is not after the design; it is half of the material.</p>`,
  feel: `<div data-mini="routes"></div><p><b>Blisks.</b> A bladed disc cut from one piece or built by <dfn>linear friction welding</dfn>: rub the blade on the disc tens of times a second under load until the interface turns plastic, then stop and squeeze. Nothing melts. <span class="an2">Like rubbing your hands until they are hot, then pressing them together.</span> It saves up to about 20–30% of the stage weight by deleting the fir-tree roots, at the price of harder repair.</p>`,
  engB: `<p>The stage is coloured by process: <b>forged</b> (discs, shafts, compressor aerofoils), <b>cast</b> (turbine aerofoils, big structural casings), <b>sheet</b> (combustor), <b>composite lay-up</b> (fan), <b>printed</b> (fuel nozzles).</p>`,
  maths: `<p>A disc as a spinning ring: <span class="eqi">σ = ρv²</span> (rim speed v). A solid disc is kinder: centre stress</p><div class="eq">σ<sub>centre</sub> = (3+ν)/8 · ρv²</div><div class="wk"><b>Worked.</b> v = 400 m/s, ρ = 8,300 kg/m³, ν = 0.3: about <b>550 MPa</b>. Drill a small hole in the centre and the stress at the hole doubles to about <b>1,100 MPa</b>. That is why discs have fat hubs.</div><p>Buy-to-fly: a forged-and-machined disc may start as about ten times its finished mass. Inconel 718 disc stock is triple-melted (vacuum induction + electroslag + vacuum arc) to remove inclusions.</p>`,
  tryit: `<div data-sim="steps"></div><div data-mini="route"></div>`,
  deeper: `<p>Isothermal and hot-die forging windows (strain-rate sensitivity m, superplasticity); recrystallisation control and grain-size mapping by process modelling (DEFORM-type codes); residual stress from quenching and machining distortion; surface integrity: white layer, shot peening, laser shock peening; ECM/PECM of nickel blisks.</p>`,
  read: ['Dieter, <i>Mechanical Metallurgy</i>', 'Campbell, <i>Manufacturing Technology for Aerospace Structural Materials</i>'],
  quiz: [
    ['Forging beats casting for discs because it…', ['closes defects and refines grains', 'is cheaper', 'makes hollow parts'], 0, 'Squeezing hot solid metal closes pores and lines the grain flow along the part.'],
    ['Hollow single-crystal blades are made by…', ['investment casting', 'forging', 'milling'], 0, 'Lost-wax casting round a ceramic core is the only route to hollow single crystals.'],
    ['In linear friction welding the metal…', ['never melts', 'melts and refreezes', 'is glued'], 0, 'The interface goes plastic and is forged together: a solid-state weld, so no cast structure forms.']],
  skill: 'You can now route a part to the right process.' },

{ id: 'x9', n: 'Powder-metallurgy discs', l: 4, act: 'making', z: 0, hi: ['hptDisc', 'hpcRear'], dl: 5, pre: ['x3'],
  one: 'Rich disc alloys made from powder so every speck is perfectly mixed, then given two microstructures.',
  like: 'Cake mix instead of marble cake',
  hook: `<p class="hk">Cake mix, not a marble cake.</p><p>Pour a very rich alloy into a big ingot and it freezes streaky, like a badly mixed cake. So for the hardest-worked discs we turn the alloy into powder first: every grain of powder is a tiny, perfectly mixed ingot.</p>`,
  feel: `<div class="route6"><span>Atomise with argon</span><span>Sieve below about 50 µm</span><span>Can and HIP</span><span>Extrude</span><span>Isothermal forge</span><span>Heat treat</span></div><p>Sieving caps the size of any ceramic speck. The disc is the highest-energy part in the engine: a burst cannot be contained, so it must simply never happen.</p><p><b>The contrary thought.</b> The bore wants fine grains (cool, highly stressed: strength and fatigue). The rim wants coarse grains (hot: creep and slow crack growth). One disc, two needs → <b>dual-microstructure heat treatment</b>: heat only the rim above the γ′ solvus so only its grains grow.</p><div data-surp="10"></div>`,
  engB: `<p>HP turbine discs and the last compressor discs. Alloys: René 95 → René 88DT → René 104/ME3, RR1000, N18.</p>`,
  maths: `<p>Hall-Petch (x1) for the bore; Sim C3 for life.</p><p><b>Probabilistic view.</b> Expected number of dangerous inclusions = volume × inclusion density × probability the inclusion sits in a high-stress zone. Life is the minimum over them, so there is a size effect: bigger discs are weaker “per kilogram” in fatigue.</p>`,
  tryit: `<div data-mini="dual"></div>`,
  deeper: `<p>Prior-particle boundaries; cooling-rate control of secondary and tertiary γ′; dwell crack growth and oxygen at grain boundaries; damage-tolerant and probabilistic lifing (DARWIN); the “safe life” (1 in 1,000 discs has a 0.75 mm crack) versus “retirement for cause” philosophies.</p>`,
  read: ['Reed, <i>The Superalloys</i>, ch. 4', 'Gayda, Gabb and Kantzos, NASA technical memoranda on dual-microstructure heat treatment of powder discs (NASA NTRS)', 'Furrer & Fecht (1999) JOM 51(1):14'],
  quiz: [
    ['Powder is used because…', ['big ingots of rich alloys segregate and crack', 'powder is cheaper', 'it is lighter'], 0, 'Rich alloys freeze streaky in big ingots; each powder particle freezes fast and evenly.'],
    ['The disc rim prefers…', ['coarser grains than the bore', 'finer grains', 'no difference'], 0, 'The rim is hot: coarse grains creep less and slow crack growth. The cool bore wants fine grains for strength.'],
    ['Sieving the powder fine limits…', ['the largest possible inclusion, the fatigue starter', 'the density', 'the cost'], 0, 'A speck cannot be bigger than the sieve hole, so the worst starting flaw is capped.']],
  skill: 'You can now explain why a disc is made from powder and given two microstructures.' },

{ id: 'x11', n: 'Additive manufacturing', l: 3, act: 'making', z: 0, hi: ['fuelNozzles'], dl: 5, pre: ['x10'],
  one: 'Lasers weld powder layer by layer into parts with insides no drill could make.',
  like: 'Icing a cake one thin layer at a time, with a laser',
  hook: `<p class="hk">A printer that prints metal.</p><p>The LEAP engine’s fuel-nozzle tip used to be about 20 parts brazed together. Now it is printed as one, about 25% lighter and about five times more durable (GE figures). GE says more than 100,000 have been printed.</p>`,
  feel: `<div data-mini="printer"></div><p>What printing buys: shapes with insides, parts-count collapse, fast iteration, repair by adding metal back onto worn blade tips.</p><p><b>What it costs.</b> Each track is a tiny weld that freezes at about a million degrees per second: locked-in stress, rough surface, columnar grains, occasional pores. Printed parts are usually hot-isostatically pressed and heat treated. The best blade alloys crack when welded, so they crack when printed too (x14 shows how new alloys are designed around that).</p>`,
  engB: `<p>Fuel nozzles (cobalt-chrome, 18 or 19 per LEAP), sensor housings, heat exchangers, brackets; GE9X low-pressure turbine blades in γ-TiAl by electron-beam melting; GE Catalyst turboprop: 855 parts merged into 12 (GE says).</p>`,
  maths: `<div class="eq">E = P / (v · h · t)</div><p>Energy per cubic millimetre of metal: laser power over (scan speed × hatch spacing × layer thickness).</p><div class="wk"><b>Worked.</b> P = 285 W, v = 960 mm/s, h = 0.11 mm, t = 0.04 mm → <b>67 J/mm³</b>, a typical Inconel 718 setting.</div>`,
  tryit: `<div data-mini="ammap"></div>`,
  deeper: `<p>The Rosenthal moving-heat-source solution; solidification maps (G versus R) and epitaxial columnar growth; cracking mechanisms in γ′ alloys (solidification, liquation, strain-age); in-situ monitoring and qualification (“born qualified”); powder reuse and oxygen pickup; binder jetting and directed-energy deposition for repair.</p>`,
  read: ['DebRoy et al. (2018) Prog. Mater. Sci. 92:112', 'Gorelik (2017) Int. J. Fatigue 94:168'],
  quiz: [
    ['The LEAP nozzle tip’s big win came from…', ['merging about 20 parts into one with internal passages', 'cheaper powder', 'stronger alloy'], 0, 'Fewer joints and smarter internal passages: lighter and longer-lived.'],
    ['Too little laser energy gives…', ['lack-of-fusion voids', 'keyholes', 'balling'], 0, 'Not enough energy to melt fully through to the layer below: gaps remain between tracks.'],
    ['Printed parts are often hot-isostatically pressed to…', ['close internal pores', 'add colour', 'harden the surface only'], 0, 'High temperature and gas pressure squeeze internal pores shut.']],
  skill: 'You can now pick a safe laser setting and explain what printing buys.' },

{ id: 'x12', n: 'Non-destructive testing', l: 3, act: 'trusting', z: 1, hi: [], dl: 5, pre: ['x2'],
  one: 'Dye, eddy currents, ultrasound and X-rays find cracks without cutting the part.',
  like: 'A doctor’s X-ray, a bat’s echo, a stain that finds the crack in a mug',
  hook: `<p class="hk">An X-ray at the doctor’s, for metal.</p><p>Every critical part is assumed guilty: we assume it contains a crack just too small to detect, and prove it will not grow to failure before we look again.</p>`,
  feel: `<p>Four senses, four physics:</p><div class="four"><div><b>Dye</b><span>creeps into surface cracks by capillary action, like water rising up a paper towel, and glows under UV</span></div><div><b>Eddy currents</b><span>a coil induces swirling currents in the surface; a crack blocks them like a rock in a stream</span></div><div><b>Ultrasound</b><span>echoes, like a bat or a fish-finder</span></div><div><b>X-rays</b><span>shadows: thicker or denser is darker</span></div></div><p>No method sees everything.</p>`,
  engB: `<p>Borescope ports let inspectors look inside without dismantling; at shop visits, discs are penetrant-inspected and eddy-current scanned at bores and bolt holes; castings are X-rayed; composite blades get ultrasound.</p>`,
  maths: `<div class="eq">d = v·t/2<br>δ = 1/√(π f μ₀ σ)</div><div class="wk"><b>Worked.</b> An echo 4.1 µs after the front wall in nickel (5,800 m/s) is 5,800 × 4.1×10⁻⁶ / 2 = <b>11.9 mm</b> deep.<br>Skin depth in Ti-6Al-4V (σ = 5.8×10⁵ S/m) at 2 MHz: <b>0.47 mm</b>. Eddy currents only see the skin.</div><p>Detection is a probability: POD(a), and the size we can trust, a₉₀/₉₅ (the NDT lab shows both).</p>`,
  tryit: `<div data-sim="ndt"></div>`,
  deeper: `<p>POD estimation (hit/miss, â-versus-a, MIL-HDBK-1823A); phased-array ultrasound and full-matrix capture; computed tomography of castings and AM parts; thermography; structural-noise limits in coarse-grained and single-crystal materials; model-assisted POD; machine-learning assisted sentencing and human factors.</p>`,
  read: ['MIL-HDBK-1823A, <i>Nondestructive Evaluation System Reliability Assessment</i>', 'Achenbach (2000) Int. J. Solids Struct. 37:13', 'NTSB AAR-90/06 (United 232)'],
  quiz: [
    ['A tight crack 10 mm below the surface of a disc: use…', ['ultrasound', 'penetrant', 'eddy current'], 0, 'Penetrant needs the crack to reach the surface; eddy currents only see the top half-millimetre or so.'],
    ['Penetrant inspection cannot find…', ['flaws that do not reach the surface', 'surface cracks', 'wide cracks'], 0, 'The dye has to creep in from the surface.'],
    ['“a₉₀/₉₅ = 0.75 mm” means…', ['cracks that size are found 90% of the time, with 95% confidence', '95% of cracks are 0.75 mm', 'cracks under 0.75 mm do not exist'], 0, 'It is a detection promise, not a size distribution. Lifing assumes a crack just below it is always there.']],
  skill: 'You can now pick the right inspection for a crack.' },

{ id: 'x14', n: 'Alloy design & ICME', l: 5, act: 'trusting', z: 5, hi: [], dl: 5, pre: ['x3', 'x9'],
  one: 'Compute the alloy first, melt it second: thermodynamics and models from atoms to engine.',
  like: 'Testing a recipe on a computer before baking',
  hook: `<p class="hk">Inventing a recipe on a computer before baking it.</p><p>CMSX-4 has ten ingredients. Trying every combination in 1% steps would take billions of melts. So today alloys are computed first and melted second.</p>`,
  feel: `<p>Every atom arrangement has an energy; nature picks the lowest total (<dfn>Gibbs energy</dfn>). <b>CALPHAD</b> stores an energy curve for every phase and finds the lowest combination: the common-tangent rule.</p><p>Stack models from atoms to engine and you get <b>ICME</b>, integrated computational materials engineering:</p><div class="ladder"><span><b>Atoms</b> density-functional theory</span><span><b>Cubes</b> CALPHAD + phase-field γ′ growth</span><span><b>Skin</b> diffusion and oxidation models</span><span><b>Grains</b> crystal plasticity</span><span><b>Blade</b> finite elements</span><span><b>Engine</b> lifing</span></div><p>You have been climbing this ladder all module.</p>`,
  engB: `<p>Low-rhenium blade alloys after the rhenium price spike; René N515; printable alloys such as ABD-900AM designed by computed trade-offs; QuesTek’s Ferrium steels as the classic ICME success.</p>`,
  maths: `<p>Regular solution model of mixing A and B, fraction x:</p><div class="eq">G = Ω x(1−x) + RT[x ln x + (1−x) ln(1−x)]</div><p>Two phases coexist where one straight line touches the curve twice. The mixture un-mixes below <span class="eqi">T<sub>c</sub> = Ω/2R</span>: Ω = 20 kJ/mol → <b>1,203 K</b>.</p><p>Morinaga’s Md number for the risk of brittle TCP phases: <span class="eqi">Md = Σ x<sub>i</sub>·Md<sub>i</sub></span> (atomic fractions); risky above about 0.985–0.99.</p>`,
  tryit: `<div data-mini="calphad"></div><div data-mini="designer"></div>`,
  deeper: `<p>Sublattice (compound-energy) models and Redlich-Kister terms; DICTRA diffusion; phase-field rafting; Olson’s processing-structure-properties-performance chain; alloys-by-design (Reed, Tao & Warnken 2009, Acta Mater. 57:5898); Bayesian optimisation and ML surrogates; uncertainty quantification; high-entropy and refractory alloys as open questions.</p>`,
  read: ['Lukas, Fries & Sundman, <i>Computational Thermodynamics</i>', 'Olson (1997) Science 277:1237', 'NRC (2008) <i>Integrated Computational Materials Engineering</i>'],
  quiz: [
    ['CALPHAD predicts stable phases by…', ['minimising total Gibbs energy', 'matching colours', 'trial melts'], 0, 'Each phase has a modelled energy curve; the stable state is the lowest total.'],
    ['Adding more rhenium and tungsten forever fails because…', ['brittle TCP phases form and density and cost soar', 'they evaporate', 'they lower stiffness'], 0, 'No free lunch: the Md number climbs, the alloy gets heavy and rhenium is very expensive.'],
    ['ICME means…', ['linking models from atoms to component so processing, structure and properties are designed together', 'a casting method', 'an inspection standard'], 0, 'Integrated computational materials engineering: the whole zoom ladder, computed.']],
  skill: 'You can now explain how a new alloy is designed on a computer.' }
];
const BY = {}; C.forEach((c, i) => { c.i = i; BY[c.id] = c; });
const ORDER = C.map(c => c.id);
const STEPS = ['Hook', 'Feel it', 'In the engine', 'Maths', 'Try it', 'Deeper', 'Check'];
const SKEY = ['hook', 'feel', 'engine', 'maths', 'try', 'deeper', 'check'];

/* ----- analogies (§9.1) ----- */
const ANALOGY = [['Crystals and stacking', 'x1', 'Oranges stacked in a crate'], ['Dislocations', 'x1', 'Moving a carpet by pushing a ruck across it'], ['Grains and boundaries', 'x1', 'A drystone wall: the stones are strong, the joints decide what happens'], ['Stiffness, strength, toughness', 'x2', 'A rubber band, chewing gum and a biscuit'], ['Fatigue', 'x2', 'Bending a paperclip back and forth'], ['Crack growth and beach marks', 'x2', 'Tree rings: each band is a chapter of the part’s life'], ['Creep', 'x2', 'A bookshelf sagging over the years'], ['Larson-Miller', 'x2', 'Cooking: a hotter oven for a shorter time gives the same roast'], ['γ/γ′', 'x3', 'Reinforced concrete at the atomic scale; running through a city of tower blocks'], ['Ordered γ′ and paired dislocations', 'x3', 'A zip: one tooth out of step and nothing fits'], ['Yield anomaly', 'x3', 'Wet sand: the harder you stamp, the firmer it gets'], ['Single crystal', 'x4', 'One clear block of ice instead of crushed ice'], ['Grain selector', 'x4', 'A spiral staircase only one person can climb at a time'], ['Thermal barrier coating', 'x5', 'An oven glove'], ['Bond coat and alumina skin', 'x5', 'Sunscreen under the glove; aluminium foil’s invisible skin'], ['Titanium', 'x6', 'Swapping a steel bike frame for one half the weight'], ['CMC', 'x7', 'Straw in mud bricks; pottery that will not shatter'], ['Composite fan blade', 'x8', 'A carbon tennis racket; plywood with the grain pointed where you need it'], ['Containment', 'x8', 'A goalkeeper’s net'], ['Powder discs', 'x9', 'Cake mix instead of marble cake'], ['Forging, casting, machining', 'x10', 'A blacksmith’s hammer, a chocolate mould, a lathe'], ['Linear friction welding', 'x10', 'Rubbing your hands until they are hot, then pressing them together'], ['Additive', 'x11', 'Icing a cake one thin layer at a time, with a laser'], ['NDT', 'x12', 'A doctor’s X-ray, a bat’s echo, a stain that finds the crack in a mug'], ['Oxidation and hot corrosion', 'x13', 'Rust at 1,000 °C; salt on winter roads eating a car'], ['CMAS', 'x13', 'Melted sugar soaking into a sponge cake, then setting hard'], ['Alloy design, ICME', 'x14', 'Testing a recipe on a computer before baking']];

/* ----- surprises (§9.2): [concept, guess question, [a,b], correct, explanation] ----- */
const SURP = [null,
  ['x5', 'Can a metal blade run in gas hotter than its own melting point?', ['No, it would melt', 'Yes, for thousands of flights'], 1, 'The gas is about 1,700 °C, the alloy starts to melt at about 1,330 °C. Cooling air from inside plus a ceramic coat keep the metal about 600–700 °C below the gas.'],
  ['x4', 'Hot, which is stronger: one crystal or many small ones?', ['Many small crystals', 'One crystal'], 1, 'Grain boundaries strengthen cold metal but weaken hot metal: at 1,000 °C they slide and let atoms race along them. No boundaries is best.'],
  ['x3', 'Heat γ′ (Ni₃Al) from 20 °C to 750 °C. Its strength…', ['falls', 'rises about fourfold'], 1, 'Dislocations inside the cubes side-step onto a plane where they lock themselves (Kear-Wilsdorf locks). The hotter, the more they lock, up to about 800 °C.'],
  ['x3', 'Is the best hot alloy also the strongest cold one?', ['Yes', 'No'], 1, 'Inconel 718 beats the single crystal at 20 °C (1,100 versus 900 MPa) and is toffee at 950 °C, where the single crystal still carries about 700 MPa.'],
  ['x7', 'Brittle ceramic fibres in a brittle ceramic make…', ['something even more brittle', 'something tough'], 1, 'If the fibres are only loosely bonded, cracks wander along them and fibres pull out with friction, soaking up energy. Brittle plus brittle equals tough.'],
  ['x6', 'Titanium melts about 300 °C hotter than nickel superalloys. Which works hotter?', ['Titanium', 'Nickel superalloys'], 1, 'Titanium gives up about 500 °C sooner: it soaks up oxygen, creeps, and can even burn in hot compressor air. Melting point is not heat resistance.'],
  ['x2', 'Raise a blade’s temperature by just 15 °C. Its creep life…', ['drops a few percent', 'roughly halves'], 1, 'Creep is thermally activated: exponential in temperature. Around 1,000 °C every 15–17 °C halves the life.'],
  ['x2', 'Can a part break at half its strength?', ['No', 'Yes, if loaded a million times'], 1, 'Fatigue: each cycle grows a crack a tiny step. Ti-6Al-4V lasts about 10⁷ cycles at only 455 MPa, half its yield strength.'],
  ['x5', 'Which layer actually protects the coating system from oxygen?', ['The thick ceramic', 'A thin oxide the part grows itself'], 1, 'Zirconia lets oxygen ions straight through. The protector is a few-micrometre alumina skin (the TGO) grown by the bond coat.'],
  ['x9', 'Should a turbine disc have one grain size throughout?', ['Yes, uniform is best', 'No, it wants two'], 1, 'The cool, highly stressed bore wants fine grains for strength; the hot rim wants coarse grains for creep. So discs get a dual microstructure.'],
  ['x13', 'Where is hot corrosion worst?', ['At the hottest spot, 1,000 °C+', 'Cooler, around 700 °C'], 1, 'Molten sulfate salts are only stable in a window (about 650–950 °C). Hotter, they evaporate. So LP turbine blades can suffer more than HP ones.'],
  ['x5', 'Coat a blade that has no internal cooling. Its metal gets…', ['much cooler', 'no cooler at all'], 1, 'Insulation only creates a temperature drop if heat flows through it. No cooling air, no heat flow, no drop.'],
  ['x2', 'Where does a fatigue crack spend most of its life?', ['Large and visible', 'Too small to see'], 1, 'From 0.4 mm to 1 mm takes about half the cycles; the last half of the growth takes almost none. That is why inspection hunts tiny cracks.']
];

/* ----- glossary (§9.3) ----- */
const GLOSS = `stress|Force per unit area inside a material (MPa).
strain|Stretch divided by original length.
elastic|Deformation that springs back when the load is removed.
plastic|Permanent deformation that stays after unloading.
Young's modulus|Stiffness: stress over strain in the elastic part (E).
yield|The stress where plastic deformation begins.
0.2% proof stress|Stress that leaves 0.2% permanent strain; the practical yield point.
UTS|Ultimate tensile strength: the peak of the engineering stress-strain curve.
ductility|How much a material stretches plastically before breaking.
toughness|Energy absorbed before fracture; the area under the curve.
fracture toughness K_Ic|The stress intensity at which a crack runs unstably.
hardness|Resistance to denting; roughly three times the yield strength.
fatigue|Failure under repeated loads below the static strength.
S-N curve|Stress amplitude against cycles to failure.
endurance limit|Stress below which life is effectively infinite (about 10⁷ cycles).
LCF|Low-cycle fatigue: big plastic strains, thousands of cycles.
HCF|High-cycle fatigue: small elastic strains, millions of cycles.
Goodman diagram|Safe combinations of mean and alternating stress.
Paris law|Crack growth per cycle as a power of the stress-intensity range.
stress intensity|K = Yσ√(πa): how strongly a crack tip is loaded.
beach marks|Arc-shaped bands on a fatigue fracture marking load changes.
striations|Hair-fine lines on a fatigue fracture, one per cycle.
creep|Slow, steady stretching of hot metal under constant load.
rupture|Final fracture at the end of a creep test.
Larson-Miller parameter|P = T(C + log t): trades temperature against time.
Norton law|Creep rate proportional to stress to a power n.
Monkman-Grant|Minimum creep rate times rupture life is roughly constant.
dislocation|A line defect whose glide lets metals bend.
slip system|A plane and direction on which dislocations glide.
grain|One crystal in a polycrystalline metal.
grain boundary|The seam where two grains meet.
Hall-Petch|Yield strength rises as one over the square root of grain size.
phase|A region with its own crystal structure and composition.
FCC/HCP/BCC|Face-centred cubic, hexagonal close-packed, body-centred cubic stackings.
γ|Gamma: the nickel-rich FCC matrix of a superalloy.
γ′|Gamma-prime: ordered Ni₃Al precipitates, the main strengthener.
γ″|Gamma-double-prime: Ni₃Nb discs that harden Inconel 718.
L1₂|The ordered crystal structure of γ′ (Al at corners, Ni on faces).
anti-phase boundary|A sheet of wrong neighbours left by one dislocation in an ordered crystal.
Orowan loop|A ring left round a particle that a dislocation bowed past.
Kear-Wilsdorf lock|A cross-slipped screw dislocation in γ′ that can no longer glide.
yield anomaly|Strength rising with temperature, as in γ′ up to about 800 °C.
misfit|The small lattice mismatch between γ and γ′.
rafting|γ′ cubes merging into plates under hot stress.
TCP phase|Brittle topologically close-packed phases (σ, μ) from too much refractory metal.
solidus|The temperature where melting begins.
solvus|The temperature above which a precipitate dissolves.
equiaxed|Grains of roughly equal size in all directions.
directional solidification|Freezing from one end to make columnar grains.
single crystal|A part with no grain boundaries at all.
Bridgman|Furnace process that withdraws a mould slowly from the hot zone.
grain selector (pigtail)|A spiral passage that lets only one grain through.
freckle|A chain of stray grains from buoyant liquid channels.
stray grain|An unwanted new grain in a single-crystal casting.
investment casting|Lost-wax casting in a ceramic shell.
core|The ceramic insert that forms a blade's cooling passages.
HIP|Hot isostatic pressing: heat plus gas pressure to close pores.
forging|Squeezing hot solid metal into shape.
blisk|Blades and disc made as one piece.
linear friction welding|Joining by rubbing parts together under load; nothing melts.
shot peening|Blasting a surface with small balls to leave protective compression.
EB-PVD|Electron-beam vapour deposition: grows columnar ceramic coatings.
plasma spray|Spraying molten ceramic droplets that land as splats.
TBC|Thermal barrier coating: insulating ceramic on hot parts.
YSZ|Yttria-stabilised zirconia, the standard TBC ceramic.
TGO|Thermally grown oxide: the alumina skin under the TBC.
bond coat|Metallic layer that glues the TBC and feeds aluminium to the TGO.
MCrAlY|Overlay bond-coat family (M = Ni or Co).
aluminide|Diffusion bond coat rich in aluminium, often platinum-modified.
EBC|Environmental barrier coating protecting SiC from steam.
CMAS|Calcium-magnesium-alumino-silicate: molten sand and ash glass.
hot corrosion|Attack by molten sulfate salts.
alpha/beta titanium|HCP (α) and BCC (β) forms of titanium alloys.
beta transus|Temperature above which titanium is all β.
alpha case|Brittle oxygen-rich surface layer on hot titanium.
dwell fatigue|Life loss when a load is held at peak each cycle.
titanium fire|Self-sustaining burning of titanium after a hard rub in hot air.
CMC|Ceramic matrix composite.
SiC/SiC|Silicon carbide fibres in a silicon carbide matrix.
interphase|The thin weak coating (e.g. boron nitride) between fibre and matrix.
laminate|A stack of composite plies at chosen angles.
delamination|Splitting between plies of a laminate.
aramid|Kevlar-type fibre used in containment wraps.
containment|Keeping a released blade inside the engine.
powder metallurgy|Making parts from consolidated metal powder.
atomisation|Breaking molten metal into powder with a gas jet.
dual microstructure|Fine grains at the bore, coarse at the rim of one disc.
LPBF|Laser powder-bed fusion: metal 3D printing.
lack of fusion|Gaps from too little laser energy.
keyhole|Deep, narrow melt pools that trap pores at too much energy.
FPI|Fluorescent penetrant inspection.
eddy current|Induced surface currents used to find cracks.
skin depth|How deep eddy currents reach: δ = 1/√(πfμσ).
ultrasound A-scan/C-scan|Echo against time (A) or mapped over an area (C).
radiography|X-ray shadow imaging.
CT|Computed tomography: 3D X-ray.
POD|Probability of detection against flaw size.
a₉₀/₉₅|Crack size found 90% of the time with 95% confidence.
safe life|Retire parts after a fixed number of cycles.
damage tolerance|Assume a crack exists and inspect before it can grow to failure.
CALPHAD|Computing phase diagrams from modelled Gibbs energies.
Gibbs energy|The energy nature minimises at constant temperature and pressure.
ICME|Integrated computational materials engineering.
Md number|Average d-orbital energy level: flags TCP-phase risk.`.split('\n').map(l => l.split('|'));

/* ----- practise ----- */
const NOTEBOOKS = [
  ['01_tensile_analysis.ipynb', 'Tensile test analysis', 2, '45 min', 'Turn raw force and extension into E, proof stress, UTS, toughness and the hardening exponent, and choose a fan-blade material.'],
  ['02_larson_miller_life.ipynb', 'Larson-Miller creep life', 4, '60 min', 'Fit a creep master curve with scatter bands, find the best C, and set an allowable metal temperature for 20,000 h.'],
  ['03_materials_selection.ipynb', 'Materials selection', 3, '60 min', 'Draw Ashby charts with selection lines and redraw the materials map of the engine with a decision matrix.'],
  ['04_crack_growth.ipynb', 'Crack growth and inspection', 4, '45 min', 'Integrate Paris’ law, add a POD curve, set an inspection interval and run a Monte-Carlo on the starting flaw.']
];
const KITCHEN = [
  { t: 'Paperclip fatigue', l: 1, need: 'Ten identical steel paperclips, a protractor, safety glasses.', steps: ['Open a clip into an L. Bend one leg to +90°, back to −90°: that is one cycle.', 'Count cycles to failure. Repeat with three clips.', 'Repeat at ±45° and ±20°.', 'Enter your numbers in the paperclip lab (Mechanical properties → Bend back and forth): your dots appear on its line.', 'Feel the bend zone warm up. Look at the broken end with a phone camera magnifier.'], see: 'Halving the angle roughly triples the life. Repeats differ: fatigue always scatters.', why: 'Each bend does a little plastic work at the hinge (it warms) and grows a crack; bigger strains grow it faster (Coffin-Manson).', safe: 'Wear glasses (the end can flick), mind the sharp ends, adult help for young children.', table: ['Angle', 'Clip 1', 'Clip 2', 'Clip 3'] },
  { t: 'Dye penetrant on a cracked part', l: 2, need: 'A hobby dye-penetrant kit (cleaner, red penetrant, white developer) and a scrap part with a known crack (an old cracked bracket or a tile with a hairline crack).', steps: ['Clean and dry the part.', 'Apply penetrant; wait 10–15 min.', 'Wipe the surface clean with a cloth lightly dampened with cleaner.', 'Spray a thin, even coat of developer.', 'Photograph the indication; measure its length; compare with what your eye saw before.'], see: 'A red line much clearer, and often longer, than the crack you could see.', why: 'Capillary action pulls dye into the crack; the chalky developer draws it back out and spreads it into a visible line.', safe: 'Aerosol kits are flammable solvents: use outdoors or with windows open, gloves and glasses, no flames, adult supervision. Never test parts that will go back into safety-critical use. Child-friendly version: beetroot juice or food colouring on a cracked glazed tile or eggshell, wiped, then dusted with talc or flour as developer.', table: ['Part', 'Crack seen by eye (mm)', 'Indication (mm)'] },
  { t: 'Grow and see grains', l: 1, need: 'Salt or sugar, hot water, string, two ice trays or cups, an insulated cup, polarising sunglasses if you have them.', steps: ['Dissolve salt in hot water and hang a string in it for a few days: crystals nucleate and compete (rock candy with sugar works too).', 'Freeze one tray of ice fast and one slowly in an insulated cup (directional freezing from the top gives clear, columnar ice).', 'Crush both and compare how they break; look through crossed polarising sunglasses.', 'Find a galvanised steel bucket or lamp post: the “spangles” are zinc grains.'], see: 'Fast freezing: cloudy, many small grains. Slow, directional freezing: clear, long columns.', why: 'Grains compete as they grow, just like the furnace that grows a single-crystal blade; the best-aligned ones win.', safe: 'An adult handles the hot water.', table: ['Sample', 'Clear or cloudy?', 'Grain shape'] },
  { t: 'Creep at home', l: 1, need: 'A strip of polythene carrier bag (or solder wire), a 1 kg bag, a ruler, a pen, a hair-dryer.', steps: ['Hang the 1 kg bag from the strip; mark the length.', 'Mark the length every hour for a day.', 'Warm the strip gently with a hair-dryer and watch the rate jump.'], see: 'Fast stretching at first, then a slow steady rate, faster when warm.', why: 'Polythene at room temperature is “hot” relative to its melting point, just as a turbine blade is: its molecules slide under steady load.', safe: 'Nothing hotter than a hair-dryer; keep feet clear of the weight.', table: ['Time (h)', 'Length (mm)', 'Warm?'] }
];
const SOURCES = [
  ['Turbine entry gas about 1,700 °C; blades work in gas hotter than the alloy’s melting point', 'Rolls-Royce public material; The Engineer, “Jewel in the crown” (single-crystal foundry)'],
  ['CMSX-4-class solidus about 1,320–1,350 °C (page: “about 1,330 °C”)', 'Ramsperger et al. (2016) Metall. Mater. Trans. A; handbook values'],
  ['CMSX-4 creep rupture about 280 h at 982 °C / 248 MPa', 'Wahl & Harris, CMSX-4 Plus, <i>Superalloys 2016</i>'],
  ['CMSX-4 and PWA 1484 compositions and densities', 'Reed, <i>The Superalloys</i>, table 1.1; Cannon-Muskegon data'],
  ['LEAP fuel-nozzle tip: about 20 parts → 1, about 25% lighter, about 5× more durable', 'GE Aerospace news, “Manufacturing milestone: 30,000 additive fuel nozzles”'],
  ['GE9X: 16 composite fan blades; GE90 22; GEnx 18; five CMC part types', 'GE Aerospace press material'],
  ['LEAP stage-1 HPT shrouds in SiC/SiC CMC from 2016; one-third density; about 1,300 °C', 'GE Aerospace press material'],
  ['Ti-6Al-4V and Inconel 718 properties', 'MMPDS / ASM Handbook vol. 2, typical values'],
  ['Accident cases: United 232 (Sioux City, 1989), Delta 1288 (Pensacola, 1996), Southwest 1380 (2018), Air France 66 (2017)', 'NTSB accident reports; BEA final report (2020)'],
  ['First DS blades about 1969, first airline single crystals 1982', 'ASME Landmark brochure, “Single Crystal Turbine Blade” (Pratt & Whitney)'],
  ['Creep, S-N, Paris, POD, casting, AM and alloy-designer constants', 'Illustrative teaching models built for this page, not design data']
];
