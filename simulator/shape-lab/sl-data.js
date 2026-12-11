/* Shape Lab data: controls, presets, missions, copy, analogies and model-card text.
   Data only (plus a few tiny pure functions that read a result). Every control row, chart tab, mission and
   preset in the page is generated from this file, so the lab can be customised here without touching the UI code.
   UMD: window.ShapeLabData / require('./sl-data.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ShapeLabData = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const LEVELS = [
    { id: 1, key: 'B', name: 'Beginner' },
    { id: 2, key: 'I', name: 'Intermediate' },
    { id: 3, key: 'A', name: 'Advanced' },
    { id: 4, key: 'G', name: 'Graduate' },
    { id: 5, key: 'P', name: 'PhD / research' }
  ];

  const WORKBENCHES = [
    { id: 'blade', name: 'Blades', parts: [{ id: 'fan', name: 'Fan' }, { id: 'comp', name: 'Compressor' }, { id: 'turb', name: 'Turbine' }], key: '1' },
    { id: 'duct', name: 'Inlet & nozzle', parts: [{ id: 'inlet', name: 'Inlet' }, { id: 'nozzle', name: 'Nozzle' }], key: '2' },
    { id: 'comb', name: 'Combustor', parts: [{ id: 'comb', name: 'Combustor' }], key: '3' },
    { id: 'engine', name: 'Engine', parts: [{ id: 'engine', name: 'Engine' }], key: '4' }
  ];

  /* knowledge-tree concepts used by "Go deeper" links (../../knowledge-tree/index.html#concept-<id>) */
  const CONCEPTS = {
    a1: "Newton's third law & thrust", a2: 'Anatomy of a gas turbine', a5: 'Turbofan & bypass ratio', a9: 'History: Whittle to the high-bypass era',
    a11: 'Multi-spool & geared architectures', a12: 'Military engines & afterburning', t9: 'Shocks & expansion waves',
    c1: 'The thrust equation', c2: 'Ideal Brayton cycle', c3: 'Thermal, propulsive & overall efficiency', c4: 'Specific thrust & TSFC',
    c5: 'Component losses & polytropic efficiency', c6: 'Parametric on-design cycle analysis', c8: 'Ratings & performance maps', c13: 'Adaptive cycles & cycle optimisation',
    i1: 'Subsonic inlets & lip design', i2: 'Supersonic inlets', i3: 'Inlet distortion & fan coupling', i4: 'Nozzles: convergent & C-D', i5: 'Mixers, afterburners & vectoring', i9: "Jet noise & Lighthill's analogy",
    m1: 'Euler equation & velocity triangles', m2: 'Flow coefficient, loading & reaction', m3: 'Axial compressors & fans', m4: 'Compressor maps, stall & surge',
    m5: 'Centrifugal compressors', m6: 'Axial turbines', m8: '3D blade design', m11: 'Stall inception & stability control',
    b1: 'Combustion chemistry basics', b2: 'Flame temperature & equilibrium', b3: 'Combustor architecture', b7: 'Ignition, relight & lean blowout',
    b8: 'Emissions: NOx, CO, UHC & soot', b9: 'Low-emission combustors', b11: 'Turbulent combustion modelling',
    h3: 'Internal blade cooling', h4: 'Film cooling', h7: 'Combustor liner cooling', h12: 'Blade cooling design model',
    x8: 'Polymer composite fan blades & cases', s1: 'Centrifugal stress in blades & discs', s9: 'Gearboxes', n2: 'Geared & ultra-high-bypass fans', n6: 'Hydrogen combustion'
  };
  const COURSE_URL = '../../knowledge-tree/index.html';

  /* flight-condition chips (design.cond: alt in m, M, dT in K, throttle 0..1) */
  const CONDITIONS = [
    { id: 'takeoff', name: 'Take-off, sea level', cond: { alt: 0, M: 0, dT: 0, throttle: 1 } },
    { id: 'cruise', name: 'Cruise, Mach 0.8, 11 km', cond: { alt: 11000, M: 0.8, dT: 0, throttle: 1 } },
    { id: 'super', name: 'Supersonic, Mach 2.0, 15 km', cond: { alt: 15000, M: 2.0, dT: 0, throttle: 1 } }
  ];

  /* ------------------------------------------------------------------ controls (DESIGN.md 5.1 to 5.4)
     path: '{part}' is replaced by the selected part. mult: shown value = stored value x mult.
     drawnOnly: the physics models do not use it (the row says so); it shapes the 3D drawing only.
     when(d, ui) false removes the row; disabled(d) returns a reason string to grey it with that reason. */
  const MATERIALS = {
    fan: [['composite', 'Composite'], ['titanium-hollow', 'Hollow titanium'], ['titanium', 'Titanium'], ['aluminium', 'Aluminium']],
    comp: [['titanium', 'Titanium'], ['steel', 'Steel'], ['nickel-disk', 'Nickel alloy'], ['aluminium', 'Aluminium']],
    turb: [['nickel-sx', 'Single-crystal nickel'], ['nickel-eq', 'Cast nickel']]
  };
  const notTurb = (d, ui) => ui.part !== 'turb';
  const isTurb = (d, ui) => ui.part === 'turb';

  const CONTROLS = {
    blade: [
      { id: 'stagger', path: 'rows.{part}.stagger', label: 'Blade angle', unit: '°', min: { fan: 30, comp: 30, turb: 30 }, max: { fan: 62, comp: 66, turb: 66 }, step: 1, group: 'basic', level: 1, hero: true, when: notTurb,
        meaning: 'How steeply the blade is set against the way it spins: a bigger angle takes a bigger bite of air.',
        analogy: 'Your hand out of a car window: tilt it a little and it lifts, tilt it too far and it just shudders.',
        real: 'An airliner fan blade is set at about 45° at mid-height, flatter near the tip and steeper near the root.',
        maths: 'Incidence i = β₁ − κ₁: the angle between the air the blade feels (β₁) and the blade nose (κ₁). Raise the blade angle and κ₁ swings toward the flow, so i grows; past about +5° to +7° the air cannot follow the back of the blade.',
        deeper: ['m1', 'm4'], ariaUnit: 'degrees' },
      { id: 'camber', path: 'rows.{part}.camber', label: 'Blade bend', unit: '°', min: 0, max: 70, step: 1, group: 'basic', level: 1, when: notTurb,
        meaning: 'How much the blade curves, so how hard it turns the air.',
        analogy: 'A cupped hand in a stream throws more water sideways than a flat one.',
        real: 'Fan blades have about 10° to 30° of camber near the tip and much more near the root.',
        maths: 'Turning Δβ = β₁ − β₂ ≈ camber − deviation (Carter: δ ≈ m·θ/√σ). Work per kilogram Δh = U·ΔCθ, so more turning means more pressure, until the diffusion factor runs out.',
        deeper: ['m1', 'm3'], ariaUnit: 'degrees' },
      { id: 'twist', path: 'rows.{part}.twist', label: 'Twist, root to tip', unit: '°', min: 0, max: 60, step: 1, group: 'basic', level: 1, when: notTurb,
        meaning: 'How much the blade angle changes from the root to the tip.',
        analogy: 'A playground roundabout: the child at the rim moves far faster than the one at the centre.',
        real: 'Airliner fan blades twist by about 40° to 60°; early propellers by about 30°.',
        maths: 'Blade speed U = Ωr grows with radius while the axial speed Cx stays about the same, so the air arrives at β₁ = atan(U/Cx), steeper at the tip. Twist matches the blade to that angle at every radius.',
        deeper: ['m1', 'm8'], ariaUnit: 'degrees' },
      { id: 'tipSpeedT', path: 'rows.{part}.tipSpeed', label: 'Blade speed', unit: 'm/s', min: 300, max: 650, step: 5, group: 'basic', level: 1, hero: true, when: isTurb,
        meaning: 'How fast the turbine blade tips move. Faster blades take the same work with less turning.',
        analogy: 'A water wheel: a faster wheel takes the stream\'s energy with gentler buckets.',
        real: 'HP turbine tips move at about 450 to 550 m/s.',
        maths: 'Stage loading ψ = Δh / U². Doubling U quarters the loading. Efficiency is best near ψ ≈ 1.5 to 2 and falls fast above about 2.8; stress grows with U².',
        deeper: ['m6', 's1'], ariaUnit: 'metres per second' },
      { id: 'hptStages', path: 'arch.stages.hpt', label: 'Stages sharing the work', unit: '', min: 1, max: 2, step: 1, group: 'basic', level: 1, when: isTurb,
        meaning: 'How many turbine stages split the work of driving the compressor.',
        analogy: 'Two people carrying a sofa up the stairs: each does half the lifting.',
        real: 'Most airliner HP turbines have 1 or 2 stages.',
        maths: 'Each stage does Δh/n, so the loading per stage ψ = Δh/(n·U²) halves with a second stage.',
        deeper: ['m6'] },
      { id: 'count', path: 'rows.{part}.count', label: 'Number of blades', unit: '', min: { fan: 12, comp: 20, turb: 30 }, max: { fan: 40, comp: 90, turb: 110 }, step: 1, group: 'basic', level: 1,
        meaning: 'More blades share the work, but block and rub more air.',
        analogy: 'Oars on a boat: more share the work, but each gets in the next one\'s wash.',
        real: 'An airliner fan has about 18 to 24 blades; a compressor row about 40 to 80.',
        maths: 'Solidity σ = c/s (chord over spacing). Higher σ lowers the diffusion factor DF = 1 − W₂/W₁ + ΔWθ/(2σW₁), so the blade is less likely to stall, at the cost of more friction loss.',
        deeper: ['m3'] },
      { id: 'reaction', path: 'rows.{part}.reaction', label: 'Reaction', unit: '', min: 0, max: 0.7, step: 0.01, group: 'basic', level: 2, when: isTurb,
        meaning: 'How the pressure drop is shared between the fixed vanes and the spinning blades.',
        analogy: 'A garden sprinkler (all reaction) against a water wheel hit by a jet (no reaction).',
        real: 'About 0.3 to 0.5 at mid-height in an HP turbine.',
        maths: 'R = Δh(rotor) / Δh(stage). R = 0.5 makes the vane and blade triangles mirror images.',
        deeper: ['m2', 'm6'] },
      { id: 'phi', path: 'rows.{part}.phi', label: 'Through-flow speed', unit: '', min: 0.3, max: 1.2, step: 0.01, group: 'more', section: 'Shape', level: 2, when: isTurb,
        meaning: 'Axial gas speed compared with blade speed (flow coefficient).',
        analogy: 'How fast the river runs past a mill wheel compared with how fast the wheel turns.',
        real: 'About 0.5 to 0.7 in an HP turbine.',
        maths: 'φ = Cx / U. With ψ and R it fixes every angle in the velocity triangles (Smith chart).',
        deeper: ['m2'] },
      { id: 'rigSpeed', path: 'rig.blade.speed', label: 'Speed', unit: '%', min: 40, max: 115, step: 1, group: 'basic', section: 'Test rig', level: 1, rig: true,
        meaning: 'How fast the wheel spins, as a share of its design speed.',
        analogy: 'Pedalling faster in the same gear.',
        real: 'Engines idle at about 25 % fan speed and take off at about 100 %.',
        maths: 'U = Ωr. At fixed flow, a faster blade meets the air at a steeper angle: β₁ = atan(U/Cx).',
        deeper: ['m4'] },
      { id: 'rigFlow', path: 'rig.blade.flow', label: 'Airflow', unit: '%', min: 60, max: 110, step: 1, group: 'basic', section: 'Test rig', level: 2, rig: true,
        meaning: 'How much air is let through. Less air at the same speed means a steeper bite.',
        analogy: 'Cycling uphill in too high a gear: it works until, suddenly, it does not.',
        real: 'Throttling a compressor rig toward stall is how its stall line is found.',
        maths: 'Less flow lowers Cx, so β₁ = atan(U/Cx) rises and incidence grows. The operating point climbs its speed line toward the stall line.',
        deeper: ['m4'] },
      { id: 'chord', path: 'rows.{part}.chord', label: 'Blade width', unit: '% span', min: 20, max: 120, step: 1, group: 'more', section: 'Shape', level: 2,
        meaning: 'Chord: how long the blade is front to back.',
        analogy: 'A wide paddle against a narrow one.',
        real: 'Modern wide-chord fan blades are about 45 % of their span.',
        maths: 'Chord sets solidity σ = c/s and aspect ratio h/c; both enter the loss and diffusion correlations.',
        deeper: ['m3'] },
      { id: 'taper', path: 'rows.{part}.taper', label: 'Taper', unit: '×', min: 0.6, max: 1.4, step: 0.05, group: 'more', section: 'Shape', level: 3,
        meaning: 'Tip width compared with root width. A tapered blade pulls less on its root.',
        analogy: 'A fishing rod, thick at the handle and thin at the tip.',
        real: 'Most rotor blades taper to about 0.6 to 0.9.',
        maths: 'Root stress σ = ρΩ²A/(2π) × k, with k ≈ 0.6 × (1 + 2·taper)/2.8 for a linear taper in this lab.',
        deeper: ['s1'] },
      { id: 'tc', path: 'rows.{part}.tc', label: 'Thickness', unit: '%', min: 3, max: 14, step: 0.5, group: 'more', section: 'Shape', level: 2, when: notTurb,
        meaning: 'How fat the blade section is.',
        analogy: 'A thin knife slices, a thick one pushes.',
        real: 'About 3 to 5 % for a transonic fan tip, 10 % or more for an early blade.',
        maths: 't/c sets the throat area between blades and the strength of the shock at a supersonic tip.',
        deeper: ['m3'] },
      { id: 'sweep', path: 'rows.{part}.sweep', label: 'Sweep', unit: '°', min: -20, max: 35, step: 1, group: 'more', section: 'Shape', level: 3, when: notTurb,
        meaning: 'Leaning the blade back like a jet\'s wing, to soften shocks.',
        analogy: 'A boat\'s bow wave: meet it at a slant and it hits softer.',
        real: 'Modern fans are swept by about 10° to 20° near the tip.',
        maths: 'The shock sees only the Mach number normal to the edge: M_n = M_rel · cos(Λ). A small penalty of about sin²Λ is charged for the 3D effects.',
        deeper: ['m8', 't9'], ariaUnit: 'degrees' },
      { id: 'lean', path: 'rows.{part}.lean', label: 'Lean', unit: '°', min: -15, max: 15, step: 1, group: 'more', section: 'Shape', level: 4, drawnOnly: true, when: notTurb,
        meaning: 'Tilting the blade sideways, to steer flow off the walls.',
        analogy: 'Tilting a broom so the dust rolls away from the wall.',
        real: 'Lean of a few degrees is common in modern compressors.',
        maths: 'Lean adds a radial blade force that moves loading away from the end walls; a meanline model cannot see it.',
        deeper: ['m8'], ariaUnit: 'degrees' },
      { id: 'hubTip', path: 'rows.{part}.hubTip', label: 'Hub size', unit: '', min: 0.25, max: 0.92, step: 0.01, group: 'more', section: 'Wheel', level: 2,
        meaning: 'Hub radius divided by tip radius.',
        analogy: 'A bike wheel with a big hub has less room for spokes.',
        real: 'About 0.3 for a fan, 0.7 to 0.9 for the back of a compressor.',
        maths: 'Annulus area A = π r_t² (1 − (r_h/r_t)²); a bigger hub squeezes the same air faster through a smaller ring.',
        deeper: ['m3'] },
      { id: 'clearance', path: 'rows.{part}.clearance', label: 'Tip gap', unit: '% span', min: 0.2, max: 3, step: 0.1, group: 'more', section: 'Wheel', level: 3,
        meaning: 'The leak path over the blade tip.',
        analogy: 'A door that does not quite reach the floor lets a draught through.',
        real: 'About 0.5 to 1 % of the blade height when new; it grows with wear.',
        maths: 'In this lab each 1 % gap/span costs about 2 points of efficiency and about 3 points of stall margin.',
        deeper: ['m3'] },
      { id: 'tipSpeed', path: 'rows.{part}.tipSpeed', label: 'Design tip speed', unit: 'm/s', min: 250, max: 560, step: 5, group: 'more', section: 'Wheel', level: 3, when: notTurb,
        meaning: 'How fast the tip moves at 100 % speed.',
        analogy: 'Swinging a bucket on a rope: spin faster and the rope pulls much harder.',
        real: 'About 400 to 460 m/s for a direct-drive fan; about 330 m/s for a geared fan.',
        maths: 'Tip relative Mach M_rel = √(U² + Cx²)/a. Above about 1.2 a shock stands in the passage. Stress grows with U².',
        deeper: ['m3', 's1'], ariaUnit: 'metres per second' },
      { id: 'material', path: 'rows.{part}.material', label: 'Material', type: 'enum', options: MATERIALS, group: 'more', section: 'Wheel', level: 2,
        meaning: 'What the blade is made of (sets the stress limit).',
        analogy: 'Rope, steel cable or carbon fibre: each can hold a different pull for its weight.',
        real: 'Fans: hollow titanium or carbon composite. Turbines: single-crystal nickel alloy.',
        maths: 'Stress margin = 1 − σ/σ_allow, with σ_allow at temperature for the material.',
        deeper: ['s1', 'x8'] }
    ],
    inlet: [
      { id: 'inletType', path: 'inlet.type', label: 'Type', type: 'enum', options: [['pitot', 'Pitot'], ['ramp1', 'One ramp'], ['ramp2', 'Two ramps']], group: 'basic', level: 1,
        meaning: 'An open mouth, or wedges that slow supersonic air in steps.',
        analogy: 'Coming down stairs instead of jumping off the landing.',
        real: 'Airliners use pitot inlets; Mach 2 aircraft use ramps or cones.',
        maths: 'A pitot inlet at supersonic speed has one normal shock: p_t2/p_t1 falls fast with Mach. Ramps make weaker oblique shocks first.',
        deeper: ['i1', 'i2'] },
      { id: 'flightM', path: 'cond.M', label: 'Flight speed', unit: 'Mach', min: 0, max: 3, step: 0.05, group: 'basic', level: 1, hero: true, prefixUnit: true,
        meaning: 'How fast the aircraft flies, as a multiple of the speed of sound.',
        analogy: 'Walking into a crowd against running into it: the faster you go, the harder it pushes back.',
        real: 'Airliners cruise at about Mach 0.8; Concorde at Mach 2.0.',
        maths: 'Ram compression: p_t/p = (1 + (γ−1)/2 · M²)^(γ/(γ−1)), about 7.8 at Mach 2.',
        deeper: ['i2', 't9'] },
      { id: 'ramp1', path: 'inlet.ramp1', label: 'Ramp angle', unit: '°', min: 0, max: 25, step: 0.5, group: 'basic', level: 2, when: d => d.inlet.type !== 'pitot',
        meaning: 'How sharply the first wedge turns the air.',
        analogy: 'A gentle slope on a skate ramp against a steep one.',
        real: 'About 7° to 12° per ramp on a Mach 2 inlet.',
        maths: 'Oblique shock θ-β-M relation: tan θ = 2 cot β (M₁² sin²β − 1)/(M₁²(γ + cos 2β) + 2). Past θ_max the shock detaches.',
        deeper: ['i2', 't9'], ariaUnit: 'degrees' },
      { id: 'throat', path: 'inlet.throat', label: 'Throat size', unit: '% of mouth', min: 60, max: 100, step: 1, group: 'basic', level: 2,
        meaning: 'How hard the inlet squeezes the air before the engine.',
        analogy: 'A crowd squeezing through a stadium gate.',
        real: 'Throat Mach is about 0.6 to 0.75 in cruise.',
        maths: 'The throat Mach follows from A/A* = (1/M)·[(2/(γ+1))(1 + (γ−1)/2 M²)]^((γ+1)/(2(γ−1))); squeeze to A/A* = 1 and it chokes.',
        deeper: ['i1'] },
      { id: 'demand', path: 'inlet.demand', label: 'Engine demand', unit: '%', min: 60, max: 110, step: 1, group: 'basic', level: 2,
        meaning: 'How much air the engine is asking for. Moves the shock.',
        analogy: 'Sucking harder on a straw.',
        real: 'At part throttle the engine wants less air and the inlet spills the rest around the lip.',
        maths: 'Mass flow ratio = A₀/A_capture. Below 1 the extra air spills, costing spill drag.',
        deeper: ['i1', 'i3'] },
      { id: 'ramp2', path: 'inlet.ramp2', label: 'Second ramp angle', unit: '°', min: 0, max: 20, step: 0.5, group: 'more', section: 'Shape', level: 3, when: d => d.inlet.type === 'ramp2',
        meaning: 'The second wedge.', analogy: 'One more stair down.', real: 'About 8° to 14° on a two-ramp inlet.',
        maths: 'Each oblique shock multiplies total-pressure recovery; equal-strength shocks waste least (Oswatitsch).', deeper: ['i2'], ariaUnit: 'degrees' },
      { id: 'lip', path: 'inlet.lip', label: 'Lip', unit: '%', min: 1, max: 8, step: 0.5, group: 'more', section: 'Shape', level: 3,
        meaning: 'Sharp lips suit supersonic flight; blunt lips suit take-off.',
        analogy: 'A sharp knife edge against a rounded bottle neck.',
        real: 'Airliner nacelle lips are thick and round; fighter inlet lips are sharp.',
        maths: 'Lip thickness sets the contraction ratio A_highlight/A_throat (1.05 sharp to 1.6 blunt in this lab). Thicker lips lose less at take-off and more in fast flight.',
        deeper: ['i1'] },
      { id: 'ld', path: 'inlet.ld', label: 'Diffuser length', unit: 'D', min: 0.5, max: 4, step: 0.1, group: 'more', section: 'Shape', level: 3, drawnOnly: true,
        meaning: 'Room to slow the air gently before the fan.', analogy: 'A long gentle ramp against a short steep one.', real: 'About 1 to 2 diameters on an airliner, longer on fighters with buried engines.',
        maths: 'Diffuser loss depends on wall angle and boundary-layer growth; this lab uses a fixed diffuser loss and draws the length only.', deeper: ['i1'] },
      { id: 'bleed', path: 'inlet.bleed', label: 'Bleed', unit: '%', min: 0, max: 8, step: 0.5, group: 'more', section: 'Shape', level: 4, drawnOnly: true, when: d => d.inlet.type !== 'pitot',
        meaning: 'Air thrown away at the throat to keep the shock steady.', analogy: 'Skimming the scum off a pot so it does not boil over.', real: 'Mach 2 inlets bleed a few percent of their air.',
        maths: 'Bleed removes the low-energy boundary layer under the shock; the inlet model here has no boundary layer, so it draws the slot only.', deeper: ['i2'] }
    ],
    nozzle: [
      { id: 'nozzleType', path: 'nozzle.type', label: 'Type', type: 'enum', options: [['conv', 'Convergent'], ['cd', 'Con-di']], group: 'basic', level: 1,
        meaning: 'A simple squeeze, or squeeze then flare (convergent-divergent).',
        analogy: 'A thumb over a garden hose, then a funnel that lets the jet keep speeding up.',
        real: 'Airliners use convergent nozzles; fighters and Concorde use con-di.',
        maths: 'Subsonic gas speeds up in a narrowing duct; supersonic gas speeds up in a widening one. The throat is where Mach 1 can happen.',
        deeper: ['i4'] },
      { id: 'ar', path: 'nozzle.ar', label: 'Exit size', unit: '× throat', min: 1, max: 6, step: 0.02, group: 'basic', level: 1, hero: true, when: d => d.nozzle.type === 'cd',
        meaning: 'Exit area divided by throat area.',
        analogy: 'A fizzy bottle opened too soon sprays; a balloon let go too late just sighs.',
        real: 'About 1.2 to 1.6 on a fighter in dry thrust, about 2 for Concorde at Mach 2.',
        maths: 'A_e/A* fixes the exit Mach on the supersonic branch; perfect expansion when the exit pressure equals the outside pressure (p_e/p_a = 1).',
        deeper: ['i4'] },
      { id: 'throttle', path: 'cond.throttle', label: 'Throttle', unit: '%', mult: 100, min: 20, max: 100, step: 1, group: 'basic', level: 1, heroWhen: d => d.nozzle.type !== 'cd',
        meaning: 'The power lever. It sets the pressure pushing gas through the nozzle. Throttle sets the power lever, not a share of thrust: 80 % throttle gives less than 80 % thrust.',
        analogy: 'Opening a tap further.',
        real: 'Take-off at 100 %; cruise at about 85 to 90 % of take-off fan speed. The lever runs from this model\'s idle (0 %: the lowest steady point its generic maps reach, with every compressor clear of surge) to full power. That idle still gives a good share of take-off thrust; a real engine idles nearer 5 to 8 %. Full throttle in flight is the max-continuous rating, about 80 °C cooler at the turbine than take-off.',
        maths: 'Nozzle pressure ratio NPR = p_t/p_a. Above about 1.89 a convergent nozzle chokes: Mach 1 at the exit and the flow per area stops rising.',
        deeper: ['i4', 'c8'] },
      { id: 'nozM', path: 'cond.M', label: 'Flight speed', unit: 'Mach', min: 0, max: 3, step: 0.05, group: 'basic', level: 1, prefixUnit: true,
        meaning: 'With altitude, sets the outside pressure the jet meets.', analogy: 'A fast stream pushing back on a hose.', real: 'Mach 0.8 for airliners, Mach 2 for Concorde.',
        maths: 'Ram compression raises the nozzle pressure ratio at speed.', deeper: ['i4'] },
      { id: 'alt', path: 'cond.alt', label: 'Altitude', unit: 'km', mult: 0.001, min: 0, max: 20, step: 0.5, group: 'basic', level: 1,
        meaning: 'Higher means thinner air outside the jet.', analogy: 'A crisp packet puffs up on a mountain.', real: 'Airliners cruise at about 11 km.',
        maths: 'ISA: pressure falls to about 23 % of sea level at 11 km.', deeper: ['i4'] },
      { id: 'nozThroat', path: 'nozzle.throat', label: 'Throat size', unit: '% of design', min: 70, max: 130, step: 1, group: 'basic', level: 2,
        meaning: 'The narrowest point. It sets how much gas the nozzle can pass.', analogy: 'The narrowest door in a building sets how fast it can empty.', real: 'Fighter nozzles open the throat wide when the afterburner lights.',
        maths: 'Choked flow: W = A* p_t / √T_t × √(γ/R) (2/(γ+1))^((γ+1)/(2(γ−1))). In this lab it scales the nozzle\'s own flow; the engine is not re-matched to it.', deeper: ['i4'] },
      { id: 'half', path: 'nozzle.half', label: 'Flare angle', unit: '°', min: 2, max: 25, step: 1, group: 'more', section: 'Shape', level: 3, when: d => d.nozzle.type === 'cd',
        meaning: 'How fast the bell opens. Steep is short and light but wastes thrust sideways.', analogy: 'A trumpet bell against a megaphone.', real: 'About 8° to 15°.',
        maths: 'Divergence loss factor λ = (1 + cos α)/2: about 0.8 % lost at 10°.', deeper: ['i4'], ariaUnit: 'degrees' },
      { id: 'chev', path: 'nozzle.chev', label: 'Chevrons', unit: '', min: 0, max: 24, step: 2, group: 'more', section: 'Noise', level: 2,
        meaning: 'Saw teeth on the lip that mix the jet sooner and quieten it.', analogy: 'Stirring cream into coffee with a fork instead of a spoon.', real: 'About 12 to 20 chevrons on the 787\'s engines.',
        maths: 'Chevrons trade about 0.25 % thrust for about 2 to 3 dB of jet noise (scaled typical values).', deeper: ['i9'] },
      { id: 'chevDepth', path: 'nozzle.chevDepth', label: 'Chevron bend', unit: '°', min: 0, max: 20, step: 1, group: 'more', section: 'Noise', level: 3, when: d => d.nozzle.chev > 0,
        meaning: 'How far the teeth bend into the jet.', analogy: 'Pressing the fork deeper into the coffee.', real: 'About 5° to 10°.',
        maths: 'Benefit and penalty both scale with count and penetration in this lab\'s scaling law.', deeper: ['i9'], ariaUnit: 'degrees' }
    ],
    comb: [
      { id: 'layout', path: 'comb.layout', label: 'Layout', type: 'enum', options: [['annular', 'Annular'], ['can-annular', 'Can-annular'], ['can', 'Can']], group: 'basic', level: 1,
        meaning: 'One ring of flame, a ring of separate cans, or a single can.', analogy: 'One long barbecue grill, or a ring of camping stoves.', real: 'Modern engines are annular; early jets used cans.',
        maths: 'Layout sets the pressure-loss factor (about 20, 28, 37 dynamic heads) and the size of the casing.', deeper: ['b3'] },
      { id: 'strategy', path: 'comb.strategy', label: 'Burn strategy', type: 'enum', options: [['conventional', 'Conventional'], ['rql', 'Rich-quench-lean'], ['lean-premix', 'Lean premixed']], group: 'basic', level: 2,
        meaning: 'Where and how the fuel meets its air.', analogy: 'Searing a steak, then straight off the heat: skip the temperature that burns it.', real: 'Airbus and Boeing engines use rich-quench-lean or lean-burn designs.',
        maths: 'NOx forms fastest near φ = 1 (the hottest mixture). RQL burns rich, quenches fast, finishes lean; lean premix never gets near φ = 1.', deeper: ['b8', 'b9'] },
      { id: 'primaryAir', path: 'comb.primaryAir', label: 'Front air share', unit: '%', min: 15, max: 85, step: 1, group: 'basic', level: 1, hero: true,
        meaning: 'How much of the air goes in at the front with the fuel. Sets rich or lean.', analogy: 'A recipe: too much flour or too little egg ruins the cake.', real: 'About 20 to 40 % in a conventional combustor; more in lean premixed.',
        maths: 'Front-zone equivalence ratio φ_pz = φ_overall / (front air share). φ = 1 is the chemically exact mixture.', deeper: ['b2', 'b7'] },
      { id: 'length', path: 'comb.length', label: 'Length', unit: '× height', min: 1.5, max: 5, step: 0.1, group: 'basic', level: 1,
        meaning: 'Longer gives time to finish burning, and more wall to cool.', analogy: 'An oven with hot spots: more time in the oven evens them out.', real: 'About 2 to 3 liner heights.',
        maths: 'Pattern factor ≈ 1 − exp(−k / (L/D · ΔP_L/q)) (Lefebvre): longer and harder-mixed liners even out the hot streaks.', deeper: ['b3'] },
      { id: 'dp', path: 'comb.dp', label: 'Liner pressure drop', unit: '%', min: 2, max: 8, step: 0.1, group: 'basic', level: 2,
        meaning: 'The pressure spent on stirring air into the flame.', analogy: 'Whisking takes effort: no effort, no mixing.', real: 'About 3 to 5 % of compressor delivery pressure.',
        maths: 'ΔP/P is lost from the cycle; the jets it drives mix the gas and shrink the pattern factor.', deeper: ['b3'] },
      { id: 'nozzles', path: 'comb.nozzles', label: 'Fuel nozzles', unit: '', min: { annular: 8, 'can-annular': 6, can: 1 }, max: { annular: 30, 'can-annular': 14, can: 14 }, step: 1, group: 'basic', level: 1,
        meaning: 'How many points the fuel is sprayed from.', analogy: 'More burners on a hob give a more even pan.', real: 'About 18 to 24 nozzles in an airliner annular combustor.',
        maths: 'In this lab the count sets the number of cans (can-annular) and the number of hot lobes drawn in the exit pattern; the pattern factor itself comes from the Lefebvre correlation.', deeper: ['b3'] },
      { id: 'coolAir', path: 'comb.coolAir', label: 'Wall cooling air', unit: '%', min: 10, max: 45, step: 1, group: 'more', section: 'Air', level: 2,
        meaning: 'Air kept back to protect the liner.', analogy: 'Blowing on hot soup.', real: 'About 20 to 30 % of combustor air in older designs, less with effusion cooling.',
        maths: 'Film-cooling estimate: the wall stays below its limit only if enough of the air films the liner.', deeper: ['h7'] },
      { id: 'swirl', path: 'comb.swirl', label: 'Swirl', unit: '', min: 0.4, max: 1.2, step: 0.05, group: 'more', section: 'Air', level: 3, drawnOnly: true,
        meaning: 'How hard the incoming air spins. Spin anchors the flame.', analogy: 'Stirring a pot makes a whirlpool that holds the middle still.', real: 'Swirl numbers of about 0.6 to 1.0.',
        maths: 'Above a swirl number of about 0.6 a recirculation bubble forms that holds the flame; this lab draws it but the zone model does not use it.', deeper: ['b5'] },
      { id: 'fuel', path: 'comb.fuel', label: 'Fuel', type: 'enum', options: [['jetA', 'Jet A'], ['saf50', '50 % SAF'], ['h2', 'Hydrogen']], group: 'more', section: 'Fuel', level: 2, drawnOnly: true,
        meaning: 'What is burned.', analogy: 'Wood, charcoal or gas on a barbecue.', real: 'Blends up to 50 % SAF are certified today; hydrogen is in research.',
        maths: 'The correlations here are calibrated for kerosene; changing the fuel is drawn and noted but not burned differently.', deeper: ['n6'] },
      { id: 'rigP3', path: 'rig.comb.p3', label: 'Test rig: inlet pressure', unit: 'bar', min: 3, max: 50, step: 0.5, group: 'more', section: 'Test rig', level: 3, rig: true,
        meaning: 'Unlinks from the engine to test this combustor alone.', analogy: 'A test kitchen.', real: 'About 30 to 50 bar at airliner take-off.', maths: 'NOx grows about as P3^0.4; combustion efficiency falls at low P3 (Lefebvre θ).', deeper: ['b8'] },
      { id: 'rigT3', path: 'rig.comb.t3', label: 'Test rig: inlet temperature', unit: '°C', min: 150, max: 700, step: 5, group: 'more', section: 'Test rig', level: 3, rig: true,
        meaning: 'As above.', analogy: 'Preheating the oven.', real: 'About 550 to 650 °C at take-off.', maths: 'NOx rises steeply with T3: about exp(T3/194).', deeper: ['b8'] },
      { id: 'rigFar', path: 'rig.comb.far', label: 'Test rig: fuel-air ratio', unit: '', min: 0.005, max: 0.035, step: 0.0005, group: 'more', section: 'Test rig', level: 3, rig: true,
        meaning: 'As above. Low values find lean blowout.', analogy: 'Turning a gas ring down until it goes out.', real: 'About 0.025 to 0.03 at take-off; about 0.01 at idle.', maths: 'φ = FAR / FAR_stoich, with FAR_stoich ≈ 0.068 for kerosene.', deeper: ['b7'] }
    ],
    engine: [
      { id: 'preset', path: 'preset', label: 'Starting point', type: 'preset', group: 'basic', level: 1,
        meaning: 'A known engine to change.', analogy: 'Starting a recipe from a classic, then making it yours.', real: 'Every engine here is generic; the description says what it is about like.', deeper: ['a2'] },
      { id: 'bpr', path: 'arch.bpr', label: 'Bypass ratio', unit: '', min: 0, max: 15, step: 0.1, group: 'basic', level: 1, hero: true,
        meaning: 'Air going around the core for each part going through it. 0 is a turbojet.', analogy: 'Rowing: many slow strokes with a big oar beat frantic splashing with a spoon.', real: 'About 5 on 1990s airliners, 9 to 12 today. This is the take-off value; in flight the bypass ratio drifts a little as the fan and core rematch.',
        maths: 'Propulsive efficiency η_p ≈ 2/(1 + V_jet/V_flight): a big slow jet wastes less kinetic energy than a small fast one.', deeper: ['a5', 'c3'] },
      { id: 'opr', path: 'arch.opr', label: 'Pressure ratio', unit: '', min: 4, max: 60, step: 0.5, group: 'basic', level: 1,
        meaning: 'How hard the compressors squeeze the air in total.', analogy: 'A bicycle pump: squeeze harder and the air gets hotter before you even burn anything.', real: 'About 4 for a 1940s engine, about 40 to 50 today.',
        maths: 'Ideal Brayton thermal efficiency η_th = 1 − 1/OPR^((γ−1)/γ). This is the take-off (design point) value: fan root × booster × HP compressor. In cold cruise air the same engine squeezes harder; the row shows the value now. The lab reaches your pressure ratio by setting the HP compressor stage loading.', deeper: ['c2', 'c6'] },
      { id: 't4', path: 'arch.t4', label: 'Turbine entry temperature', unit: '°C', min: 700, max: 1750, step: 10, group: 'basic', level: 1,
        meaning: 'How hot the gas is allowed to be leaving the combustor.', analogy: 'A pan on the hob: hotter cooks faster until the pan itself gives up.', real: 'About 800 °C in 1945, about 1,600 °C today.',
        maths: 'Specific thrust grows with T4; the turbine metal survives only with cooling air and coatings. This is the take-off value; full throttle in flight runs about 80 °C cooler (max continuous).', deeper: ['c4', 'h3'] },
      { id: 'spools', path: 'arch.spools', label: 'Spools', type: 'enum', options: [[1, '1'], [2, '2'], [3, '3']], group: 'basic', level: 1,
        meaning: 'How many independent shafts.', analogy: 'Runners in a relay each running at their own best pace, not tied together.', real: 'Most airliner engines have 2; Rolls-Royce uses 3.',
        maths: 'Each spool balances its own turbine work against its compressor work; more spools let each compressor run at its best speed.', deeper: ['a11'] },
      { id: 'geared', path: 'arch.geared', label: 'Fan drive', type: 'enum', options: [[false, 'Direct'], [true, 'Geared']], group: 'basic', level: 2,
        disabled: d => d.arch.bpr < 0.05 ? 'A gearbox needs a fan. Raise the bypass ratio first.' : null,
        meaning: 'A gearbox lets the fan turn slowly while its turbine turns fast.', analogy: 'Bicycle gears letting your legs and wheels turn at different speeds.', real: 'Geared fans use a ratio of about 3.',
        maths: 'LP turbine loading ψ = Δh/U²: spinning the turbine 3× faster cuts its loading 9×, so it needs far fewer stages.', deeper: ['n2', 's9'] },
      { id: 'gearRatio', path: 'arch.gearRatio', label: 'Gear ratio', unit: ':1', min: 2, max: 4.5, step: 0.1, group: 'basic', level: 2, when: d => !!d.arch.geared,
        meaning: 'How many turns the turbine makes for each turn of the fan.', analogy: 'A lower bike gear.', real: 'About 3.1 on today\'s geared fans.', maths: 'N_LPT = ratio × N_fan.', deeper: ['s9'] },
      { id: 'exhaust', path: 'arch.exhaust', label: 'Exhaust', type: 'enum', options: [['separate', 'Separate'], ['mixed', 'Mixed']], group: 'basic', level: 2,
        disabled: d => d.arch.bpr < 0.05 ? 'Mixing needs bypass air. Raise the bypass ratio first.' : null,
        meaning: 'Two jets, or core and bypass blended into one.', analogy: 'Pouring hot and cold water into the bath together.', real: 'Fighters and business jets mix; big airliners keep them separate.',
        maths: 'Mixing two streams at equal static pressure gains a little thrust; it needs the two to arrive with about equal total pressure.', deeper: ['i5'] },
      { id: 'fpr', path: 'arch.fpr', label: 'Fan pressure ratio', unit: '', min: 1.2, max: 5, step: 0.01, group: 'more', section: 'Compressors', level: 2, when: d => d.arch.bpr >= 0.05,
        disabled: d => d.arch.exhaust === 'mixed' ? 'Set by the mixer: the fan must deliver the bypass air at the core gas pressure, so the lab solves it for your bypass ratio.' : null,
        auto: 'arch.fprAuto', autoLabel: 'Best for this bypass',
        meaning: 'How hard the fan squeezes the bypass air.', analogy: 'How hard each oar stroke pulls.', real: 'About 1.4 to 1.7 on airliners; 3 or more on fighters.',
        maths: 'For a given bypass ratio there is a fan pressure ratio that gives the lowest fuel per thrust; "Best for this bypass" searches for it.', deeper: ['c6'] },
      { id: 'lpc', path: 'arch.stages.lpc', label: 'Booster stages', unit: '', min: 0, max: 6, step: 1, group: 'more', section: 'Compressors', level: 2, when: d => d.arch.spools === 2,
        meaning: 'Low-pressure compressor stages behind the fan.', analogy: 'A second, smaller pump in a line.', real: 'About 3 or 4 on an airliner.', maths: 'Booster PR multiplies into OPR.', deeper: ['m3'] },
      { id: 'ipc', path: 'arch.stages.ipc', label: 'IP compressor stages', unit: '', min: 1, max: 8, step: 1, group: 'more', section: 'Compressors', level: 3, when: d => d.arch.spools === 3,
        meaning: 'Middle-shaft compressor stages.', analogy: 'The middle runner in the relay.', real: 'About 6 to 8 on a three-spool engine.', maths: 'Driven by the IP turbine on its own shaft.', deeper: ['a11'] },
      { id: 'hpc', path: 'arch.stages.hpc', label: 'HP compressor stages', unit: '', min: 1, max: 14, step: 1, group: 'more', section: 'Compressors', level: 2,
        meaning: 'Many small steps for the core compressor.', analogy: 'Climbing a hill in many small steps.', real: 'About 9 to 11 on an airliner.', maths: 'The more stages, the less loading each one needs for the same pressure ratio, so the more stall margin.', deeper: ['m3'] },
      { id: 'hpcType', path: 'arch.hpcType', label: 'Last HP stage', type: 'enum', options: [['axial', 'Axial'], ['centrifugal', 'Centrifugal']], group: 'more', section: 'Compressors', level: 2,
        meaning: 'Many small steps, or one big fling outward at the end.', analogy: 'A salad spinner flinging water to the rim.', real: 'Business jets and helicopters often end with a centrifugal stage; 1940s jets had only that.', maths: 'A centrifugal impeller makes a pressure ratio of about 4 in one stage, from U²·slip.', deeper: ['m5'] },
      { id: 'hpt', path: 'arch.stages.hpt', label: 'HP turbine stages', unit: '', min: 1, max: 2, step: 1, group: 'more', section: 'Turbines', level: 2,
        meaning: 'Stages sharing the HP turbine\'s work.', analogy: 'Two people sharing a load.', real: '1 or 2.', maths: 'Loading per stage ψ = Δh/(n U²).', deeper: ['m6'] },
      { id: 'ipt', path: 'arch.stages.ipt', label: 'IP turbine stages', unit: '', min: 1, max: 2, step: 1, group: 'more', section: 'Turbines', level: 3, when: d => d.arch.spools === 3,
        meaning: 'Stages driving the IP compressor.', analogy: 'The middle runner\'s legs.', real: 'Usually 1.', maths: 'Loading per stage ψ = Δh/(n U²).', deeper: ['m6'] },
      { id: 'lpt', path: 'arch.stages.lpt', label: 'LP turbine stages', unit: '', min: 0, max: 7, step: 1, group: 'more', section: 'Turbines', level: 2,
        meaning: 'Stages driving the fan.', analogy: 'A slow wheel needs many buckets to take the same energy.', real: 'About 4 to 7 on direct-drive fans, 3 on geared fans.', maths: 'Slow fan, slow turbine: low U, so high loading unless you add stages or a gearbox.', deeper: ['m6', 'n2'] },
      { id: 'cooling', path: 'arch.cooling', label: 'Turbine cooling air', unit: '%', min: 0, max: 30, step: 1, group: 'more', section: 'Turbines', level: 3,
        disabled: d => d.arch.t4 < 977 ? 'Below about 980 °C turbine blades need no cooling air in this model.' : null,
        meaning: 'Compressor air diverted to keep the turbine alive.', analogy: 'Sweat cooling skin.', real: 'About 15 to 25 % of core air on a modern engine.',
        maths: 'Cooling air skips the combustor and costs turbine efficiency (about 3.5 points at 20 %), but without enough of it the blades melt.', deeper: ['h3', 'h4'] },
      { id: 'engInlet', path: 'inlet.type', label: 'Inlet', type: 'enum', options: [['pitot', 'Pitot'], ['ramp1', 'One ramp'], ['ramp2', 'Two ramps']], group: 'more', section: 'Ends', level: 2,
        meaning: 'Swap the front end.', analogy: 'A different mouth for a different speed.', real: 'Pitot for subsonic, ramps for Mach 2.', maths: 'See the Inlet & nozzle bench.', deeper: ['i2'] },
      { id: 'engNozzle', path: 'nozzle.type', label: 'Nozzle', type: 'enum', options: [['conv', 'Convergent'], ['cd', 'Con-di']], group: 'more', section: 'Ends', level: 2,
        meaning: 'Swap the back end.', analogy: 'A different hose end.', real: 'Con-di for supersonic flight.', maths: 'See the Inlet & nozzle bench.', deeper: ['i4'] },
      { id: 'afterburner', path: 'arch.afterburner', label: 'Afterburner', type: 'enum', options: [[false, 'Off'], [true, 'On']], group: 'more', section: 'Ends', level: 2,
        disabled: d => d.arch.bpr >= 0.05 && d.arch.exhaust !== 'mixed' ? 'An afterburner needs one hot exhaust: a turbojet, or a turbofan with a mixed exhaust.' : null,
        meaning: 'Burn more fuel in the exhaust for a burst of thrust.', analogy: 'Throwing petrol on a bonfire: a huge burst, and a terrible use of fuel.', real: 'About +50 % thrust for about 2 to 3× the fuel per thrust.',
        maths: 'Fuel burned again behind the turbine heats the jet to the afterburner temperature: jet speed rises with √T, so thrust rises about 50 %, but the heat is added at low pressure, so fuel per thrust roughly doubles. The nozzle throat opens so the engine behind it runs as before.', deeper: ['a12', 'i5'] },
      { id: 'abT', path: 'arch.abT', label: 'Afterburner temperature', unit: '°C', min: 1300, max: 1900, step: 20, group: 'more', section: 'Ends', level: 3, when: d => !!d.arch.afterburner,
        meaning: 'How hot the afterburner runs.', analogy: 'How much petrol you throw.', real: 'About 1,700 to 1,900 °C.', maths: 'Jet speed ∝ √T₇: hotter gives more thrust for much more fuel.', deeper: ['a12'] },
      { id: 'flow', path: 'arch.flow', label: 'Size (airflow)', unit: 'kg/s', min: 20, max: 1500, step: 5, group: 'more', section: 'Size & technology', level: 2,
        meaning: 'Air swallowed each second at take-off. Every part scales with it.', analogy: 'The same recipe for 4 people or for 40.', real: 'About 25 kg/s for a 1940s jet, over 1,000 kg/s for the biggest fans.',
        maths: 'Thrust = airflow × specific thrust. Radii scale with √airflow and shaft speeds with 1/√airflow, so tip speeds stay the same.', deeper: ['c4'] },
      { id: 'tech', path: 'arch.tech', label: 'Technology year', type: 'enum', options: [[1945, '1945'], [1970, '1970'], [2000, '2000'], [2025, '2025']], group: 'more', section: 'Size & technology', level: 1,
        meaning: 'Sets how good the turbine cooling is and how hot the metal may run.', analogy: 'Cooking with a 1940s stove or a modern one.', real: 'Allowed turbine entry went from about 800 °C to about 1,600 °C in 80 years.',
        maths: 'In this lab the year scales the cooling-air need (better film cooling and coatings need less) and sets the turbine-temperature limit used for warnings. Component losses still come from the blade shapes.', deeper: ['a9', 'h12'] }
    ]
  };

  /* technology year: cooling need multiplier and the turbine entry temperature metal can take (about), °C */
  const TECH = {
    1945: { coolFactor: 1.8, t4Max: 850, name: '1945' },
    1970: { coolFactor: 1.35, t4Max: 1200, name: '1970' },
    2000: { coolFactor: 1.0, t4Max: 1450, name: '2000' },
    2025: { coolFactor: 0.8, t4Max: 1650, name: '2025' }
  };

  /* ------------------------------------------------------------------ presets (DESIGN.md 5.5)
     Engine presets start from a physics.js preset (P.PRESETS) plus overrides in physics units; the adapter turns
     each one into a full lab design (so the defaults are the physics library's own, not copied numbers). */
  const ENGINE_PRESETS = [
    { id: 'airliner', name: 'Airliner turbofan', desc: 'Two spools, bypass 9, direct-drive fan. About like a GEnx-class engine.', physics: 'high-bypass-airliner', tech: 2025, cond: 'takeoff' },
    { id: 'geared', name: 'Geared airliner turbofan', desc: 'Geared fan, bypass 12, three-stage LP turbine. About like a PW1100G-class engine.', physics: 'geared-airliner', tech: 2025, cond: 'takeoff' },
    { id: 'threeSpool', name: 'Big twin three-spool', desc: 'Three spools, bypass 9, very high pressure ratio. About like a Trent-class engine.', physics: 'three-spool-airliner', tech: 2025, cond: 'takeoff' },
    { id: 'bizjet', name: 'Business-jet turbofan', desc: 'Small two-spool, bypass 4, centrifugal last stage, mixed exhaust.', physics: 'business-jet', tech: 2000, cond: 'takeoff' },
    { id: 'fighter', name: 'Fighter turbofan', desc: 'Bypass 0.7, mixed exhaust, con-di nozzle, ramp inlet. About like an F100-class engine (dry).', physics: 'low-bypass-fighter', tech: 2025, cond: 'takeoff' },
    { id: 'supersonic', name: 'Supersonic turbojet', desc: 'No bypass, two spools, two-ramp inlet, con-di nozzle, cruise at Mach 2. About like an Olympus 593-class engine (dry).', physics: 'early-turbojet', tech: 1970, cond: 'super', lab: { 'arch.opr': 15.5, 'nozzle.ar': 1.5 },
      override: { name: 'Supersonic turbojet', spools: 2, W2: 186, T4: 1450, stages: { fan: 0, booster: 7, hpc: 7, hpt: 1, lpt: 1 }, N2: 8800, hptMeanR: 0.36, lptMeanR: 0.38,
        boosterStage: { hubR: 0.26, tipR: 0.52, psiDesign: 0.3, flowCoefficient: 0.55, inletSwirlDeg: 15, chord: 0.07, bladeCount: 36, material: 'titanium' },
        hpcStage: { hubR: 0.28, tipR: 0.38, psiDesign: 0.3, flowCoefficient: 0.55, inletSwirlDeg: 20, chord: 0.05, bladeCount: 50, tipClearance: 0.0006, material: 'nickel-disk' },
        hpt: { span: 0.1, flowCoefficient: 0.6, reaction: 0.4, material: 'nickel-eq' }, lpt: { span: 0.13 },
        inlet: { type: 'ramp', ramps: [9, 11], designMach: 2 }, combustor: { type: 'can-annular', concept: 'conventional', nCans: 8, linerLD: 3 },
        nozzle: { core: { type: 'cd', AeAt: 1.9, divergentHalfAngleDeg: 10 } } } },
    { id: 'early', name: '1940s centrifugal turbojet', desc: 'One spool, one impeller, separate cans, 1945 technology. About like a Derwent-class engine.', physics: 'early-turbojet', tech: 1945, cond: 'takeoff',
      override: { name: '1940s centrifugal turbojet', W2: 27, T4: 1080, stages: { fan: 0, booster: 0, hpc: 1, hpt: 1, lpt: 0 }, N2: 14700, hptMeanR: 0.24,
        lastStageCentrifugal: true, centrifugal: { tipR: 0.27, backsweepDeg: 0, bladeCount: 29, flowCoefficient: 0.25, material: 'aluminium' },
        hpcStage: { hubR: 0.1, tipR: 0.2, psiDesign: 0.05, flowCoefficient: 0.5, inletSwirlDeg: 0, chord: 0.05, bladeCount: 20, material: 'aluminium' },
        hpt: { span: 0.09, flowCoefficient: 0.7, reaction: 0.4, material: 'nickel-eq' }, combustor: { type: 'can', concept: 'conventional', nCans: 9, linerLD: 3.5 }, nozzle: { core: { type: 'convergent' } } } }
  ];

  /* component presets: a patch in lab units on the current part. 'reset' returns that part to the engine preset. */
  const PART_PRESETS = {
    fan: [
      { id: 'reset', name: 'Airliner fan', desc: 'The fan of the current engine, as designed.', patch: 'reset' },
      { id: 'fighterFan', name: 'Fighter fan', desc: 'Small, fast, thin and supersonic at the tip.', patch: { count: 30, chord: 30, tc: 3.5, sweep: 0, hubTip: 0.36, tipSpeed: 480, material: 'titanium' } },
      { id: 'slowFan', name: 'Geared slow fan', desc: 'Big, slow and swept: quiet and efficient.', patch: { tipSpeed: 330, count: 18, sweep: 18, hubTip: 0.28, material: 'composite' } },
      { id: 'oldBlade', name: '1940s-style blade', desc: 'Untwisted and thick, like the first axial blades.', patch: { twist: 0, tc: 12, sweep: 0, chord: 30, material: 'aluminium' } }
    ],
    comp: [
      { id: 'reset', name: 'HP compressor stage', desc: 'The HP compressor stage of the current engine.', patch: 'reset' },
      { id: 'oldBlade', name: '1940s-style blade', desc: 'Untwisted and thick.', patch: { twist: 0, tc: 12, sweep: 0, material: 'aluminium' } }
    ],
    turb: [
      { id: 'reset', name: 'HP turbine stage', desc: 'The HP turbine of the current engine.', patch: 'reset' },
      { id: 'slowTurb', name: 'Slow, heavily loaded', desc: 'Low blade speed: lots of turning per stage.', patch: { tipSpeed: 360 } },
      { id: 'fastTurb', name: 'Fast, lightly loaded', desc: 'High blade speed: gentle turning, high stress.', patch: { tipSpeed: 600 } }
    ],
    inlet: [
      { id: 'reset', name: 'Airliner pitot', desc: 'A round open mouth for subsonic flight.', patch: { type: 'pitot', throat: 80, demand: 100, lip: 4 } },
      { id: 'mach2', name: 'Mach 2 two-ramp', desc: 'Two wedges that slow the air in three gentle shocks.', patch: { type: 'ramp2', ramp1: 9, ramp2: 11, throat: 80, demand: 100, lip: 1.5 }, cond: { M: 2, alt: 15000 } }
    ],
    nozzle: [
      { id: 'reset', name: 'Airliner convergent', desc: 'A simple squeeze.', patch: { type: 'conv', ar: 1, throat: 100, chev: 0 } },
      { id: 'fighterCd', name: 'Fighter con-di', desc: 'Squeeze then flare, for supersonic jets.', patch: { type: 'cd', ar: 1.6, throat: 100, half: 10, chev: 0 } },
      { id: 'chevron', name: 'Chevron nozzle', desc: 'Saw teeth for a quieter jet.', patch: { type: 'conv', ar: 1, chev: 16, chevDepth: 8 } }
    ],
    comb: [
      { id: 'rql', name: 'Modern annular rich-quench-lean', desc: 'Burn rich, quench fast, finish lean.', patch: { layout: 'annular', strategy: 'rql', primaryAir: 'auto', length: 2.5, dp: 4, nozzles: 20 } },
      { id: 'lean', name: 'Lean premixed', desc: 'Never near the hottest mixture.', patch: { layout: 'annular', strategy: 'lean-premix', primaryAir: 'auto', length: 2.8, dp: 4, nozzles: 20 } },
      { id: 'can1940', name: '1940s can', desc: 'Separate tubes, simple and robust.', patch: { layout: 'can', strategy: 'conventional', primaryAir: 'auto', length: 3.5, dp: 5, nozzles: 1 } }
    ]
  };

  /* ------------------------------------------------------------------ local readouts (DESIGN.md 5) */
  const READOUTS = {
    fan: [
      { key: 'pr', label: 'Pressure ratio', tech: '', fmt: 'pr', unit: '', meaning: 'How much this blade row squeezes the air.', deeper: ['m3'], analogy: 'How hard one pump stroke pushes.', maths: 'PR = p_t,out / p_t,in = (1 + η Δh / (c_p T_t,in))^(γ/(γ−1)).', real: 'About 1.4 to 1.7 for an airliner fan.' },
      { key: 'eta', label: 'Efficiency', tech: 'isentropic', fmt: 'pct1', unit: '%', meaning: 'How much of the work becomes pressure rather than heat.', deeper: ['c5'], analogy: 'How much of your pedalling moves the bike rather than warming you up.', maths: 'η = ideal Δh / actual Δh. Losses: profile (Lieblein), annulus and secondary (Howell), incidence, shock, tip gap.', real: 'About 90 to 93 % for a modern fan.' },
      { key: 'stallMargin', label: 'Stall margin', tech: '', fmt: 'int', unit: '%', meaning: 'How much more the blade can be loaded before the air gives up.', deeper: ['m4', 'm11'], analogy: 'Cycling uphill in too high a gear: it works until, suddenly, it does not.', maths: 'SM = 100 × 0.8 × the smallest headroom of: diffusion factor against 0.6, de Haller number against 0.6, and incidence against the stalling incidence (which narrows from +7° to +3.5° as the relative Mach rises). Minus 3 points per 1 % tip gap. An indicator, about ±5 points.', real: 'Designers keep about 15 to 25 % on a fan.' },
      { key: 'mrelTip', label: 'Tip Mach', tech: 'relative', fmt: 'm2', unit: '', meaning: 'How fast the air meets the blade tip, against the speed of sound.', deeper: ['m3', 't9'], analogy: 'A boat\'s bow wave: past a speed, the water piles up into a wave.', maths: 'M_rel = √(U_tip² + C_x²)/a. Above 1, a shock stands in the passage.', real: 'About 1.3 to 1.6 on a big fan at take-off.' }
    ],
    turb: [
      { key: 'work', label: 'Work', tech: 'loading ψ', fmt: 'm2', unit: '', meaning: 'How much work each stage takes, compared with blade speed squared.', deeper: ['m6', 'm2'], analogy: 'How heavy each bucket\'s load is on a water wheel.', maths: 'ψ = Δh/U². Best efficiency near 1.5 to 2; above about 2.8 the stage is overloaded.', real: 'About 1.5 to 2.2 for an HP turbine.' },
      { key: 'eta', label: 'Efficiency', tech: 'total-to-total', fmt: 'pct1', unit: '%', meaning: 'How much of the gas energy becomes shaft work.', deeper: ['m6'], analogy: 'How much of the river turns the wheel.', maths: 'Soderberg loss scaled to Smith\'s chart, with Zweifel, aspect-ratio and tip-gap corrections.', real: 'About 89 to 92 %.' },
      { key: 'exitSwirl', label: 'Exit swirl', tech: 'α₃', fmt: 'int', unit: '°', meaning: 'How much the gas still spins as it leaves. Spin left over is work not taken.', deeper: ['m6'], analogy: 'Water still swirling after the wheel.', maths: 'α₃ from the stage triangles; for a repeating stage it equals the inlet swirl.', real: 'Designers aim for under about 20°.' },
      { key: 'stressMargin', label: 'Stress margin', tech: '', fmt: 'int', unit: '%', meaning: 'How far the blade root stress is below the material\'s limit.', deeper: ['s1'], analogy: 'Swinging a bucket on a rope: spin faster and the rope pulls much harder.', maths: 'Margin = 1 − σ/σ_allow with σ = ρΩ²A k/(2π).', real: 'About 20 to 40 % at the hot root.' }
    ],
    inlet: [
      { key: 'recovery', label: 'Pressure kept', tech: 'recovery', fmt: 'pct1', unit: '%', meaning: 'How much of the ram pressure reaches the engine.', deeper: ['i1', 'i2'], analogy: 'How much of your run-up you keep after stopping at the wall.', maths: 'π_d = p_t2 / p_t0, the product of each shock\'s p_t ratio and the subsonic duct loss.', real: 'About 99.5 % subsonic; about 92 to 95 % for a good Mach 2 inlet; 72 % for a pitot at Mach 2.' },
      { key: 'mfr', label: 'Air captured', tech: 'mass flow ratio', fmt: 'pct0', unit: '%', meaning: 'How much of the stream in front of the mouth goes in.', deeper: ['i1'], analogy: 'A bucket under a tap: some water splashes past.', maths: 'MFR = A₀/A_capture.', real: 'Near 100 % at cruise.' },
      { key: 'shock', label: 'Shock', tech: '', fmt: 'word', unit: '', meaning: 'Where the strong shock stands.', deeper: ['i2'], analogy: 'A motorway traffic jam: fast cars pile into slow ones along a sharp line.', maths: 'A normal shock stands where the downstream pressure the engine asks for matches the shock pressure jump.', real: 'Designers aim for just inside the throat.' },
      { key: 'spillDrag', label: 'Spill drag', tech: '', fmt: 'kn2', unit: 'kN', meaning: 'Drag from air pushed aside at the mouth.', deeper: ['i1'], analogy: 'A snowplough pushing snow aside.', maths: 'Additive drag ≈ q₀ A_capture (1 − MFR) × C_D, here with a simple drag coefficient.', real: 'Small at cruise; larger when the engine is throttled back.' }
    ],
    nozzle: [
      { key: 'me', label: 'Exit Mach', tech: '', fmt: 'm2', unit: '', meaning: 'How fast the jet leaves, against the local speed of sound.', deeper: ['i4'], analogy: 'A thumb over the hose.', maths: 'From A_e/A* on the supersonic branch, or from the pressure ratio if unchoked.', real: 'Just under 1 for an airliner core nozzle at take-off (its pressure ratio sits near the 1.89 needed to choke); about 2 for Concorde.' },
      { key: 'cfg', label: 'Thrust coefficient', tech: 'C_fg', fmt: 'pct1', unit: '%', meaning: 'Thrust as a share of the ideal perfectly expanded jet.', deeper: ['i4'], analogy: 'How much of the hose\'s push you keep.', maths: 'C_fg = F_g / (W V_ideal). Losses: friction, divergence, wrong expansion.', real: 'About 98 to 99.5 %.' },
      { key: 'expansion', label: 'Expansion', tech: '', fmt: 'word', unit: '', meaning: 'Whether the jet leaves at the outside pressure.', deeper: ['i4'], analogy: 'A fizzy bottle opened too soon sprays; a balloon let go too late just sighs.', maths: 'p_e/p_a > 1 under-expanded, = 1 perfect, < 1 over-expanded.', real: 'Fixed nozzles are perfectly expanded at one condition only. A big-fan airliner\'s core nozzle is often not choked even at take-off: the turbines take so much of the core gas\'s energy to drive the fan that the nozzle pressure ratio stays near 1.9, right at the edge of choking.' },
      { key: 'noise', label: 'Jet noise vs standard', tech: 'hint', fmt: 'db', unit: 'dB', meaning: 'Change in jet noise against this engine\'s standard nozzle at the same condition (0 dB = no change, not silence). A scaling-law hint.', deeper: ['i9'], analogy: 'Faster jets roar much louder: noise grows as speed to the eighth power.', maths: 'Lighthill: acoustic power ∝ ρ V⁸ D²/a⁵, so ΔdB ≈ 80 log₁₀(V/V_ref), minus the chevron benefit.', real: 'Bypass ratio is what made airliners quiet.' }
    ],
    comb: [
      { key: 'eta', label: 'Burned', tech: 'combustion efficiency', fmt: 'pct2', unit: '%', meaning: 'How much of the fuel actually burns.', deeper: ['b3'], analogy: 'A good barbecue leaves no unburned charcoal.', maths: 'Lefebvre θ = P3^1.75 A_ref D_ref^0.75 exp(T3/300)/W3; efficiency rises with θ.', real: 'Above 99.9 % at take-off; lower at idle.' },
      { key: 'pf', label: 'Hot streaks', tech: 'pattern factor', fmt: 'm2', unit: '', meaning: 'How uneven the gas is when it reaches the turbine.', deeper: ['b3'], analogy: 'An oven with hot spots: the tray\'s average is fine, one corner is burnt.', maths: 'PF = (T_max − T₄)/(T₄ − T₃).', real: 'About 0.15 to 0.3.' },
      { key: 'nox', label: 'NOx', tech: 'emission index', fmt: 'sig2', unit: 'g/kg', meaning: 'Nitrogen oxides made per kilogram of fuel.', deeper: ['b8'], analogy: 'A pan left too hot too long starts to smoke.', maths: 'EI_NOx ∝ P3^0.4 exp(T3/194) τ, with concept factors (RQL ≈ 0.55, lean premix ≈ 0.3). About ±30 %.', real: 'About 10 to 50 g/kg at take-off.' },
      { key: 'blowoutMargin', label: 'Blowout margin', tech: '', fmt: 'int', unit: '%', meaning: 'How far the front zone is from going out.', deeper: ['b7'], analogy: 'Blowing on a candle: a little air feeds it, too much puts it out.', maths: 'Margin = 1 − φ_LBO/φ_pz, with φ_LBO from a primary-zone loading parameter.', real: 'Designers keep plenty at idle and in rain.' }
    ],
    engine: [
      { key: 'etaThermal', label: 'Thermal efficiency', tech: 'η_th', fmt: 'pct1', unit: '%', meaning: 'How much of the fuel\'s energy the core turns into jet kinetic energy.', deeper: ['c3'], analogy: 'How much of the petrol\'s energy reaches the wheels, before any is wasted on wheelspin.', maths: 'η_th = Δ(½ W V²) / (W_f LHV): set by pressure ratio and turbine temperature. Overall efficiency η₀ = η_th × η_p is zero when standing still, so the lab shows η_th here and η₀ under All engine numbers.', real: 'About 50 % for a modern airliner core.' },
      { key: 'vjCore', label: 'Core jet speed', tech: 'V_j', fmt: 'int', unit: 'm/s', meaning: 'How fast the hot core jet leaves (the mixed jet if the exhaust is mixed), counting its pressure push as speed.', deeper: ['c1'], analogy: 'A garden hose with your thumb over it.', maths: 'Effective jet speed V_j = F_gross / W_jet, so F = W_j V_j − W₀ V₀ exactly.', real: 'About 400 to 600 m/s for an airliner core at take-off.' },
      { key: 'vjBypass', label: 'Bypass jet speed', tech: 'V_19', fmt: 'int', unit: 'm/s', meaning: 'How fast the cool bypass jet leaves.', deeper: ['c1', 'a5'], analogy: 'The big oar: lots of air, gently.', maths: 'Effective jet speed V = F_gross / W of the bypass stream.', real: 'About 250 to 300 m/s for a big fan at take-off.' },
      { key: 'airflow', label: 'Airflow', tech: 'W2', fmt: 'int', unit: 'kg/s', meaning: 'Air swallowed each second at this flight condition.', deeper: ['c4'], analogy: 'Breaths per second.', maths: 'W ∝ δ/√θ at the same corrected point.', real: 'About 1,000 kg/s at take-off for a big fan.' },
      { key: 'fanDia', label: 'Fan diameter', tech: '', fmt: 'm2', unit: 'm', meaning: 'Tip-to-tip size of the fan (or the first compressor).', deeper: ['a5'], analogy: 'The size of the oar.', maths: 'Annulus area sized for the airflow at a fan-face Mach of about 0.6.', real: 'About 2.8 m for a GEnx; 3.4 m for a GE9X.' }
    ]
  };
  READOUTS.comp = READOUTS.fan;

  /* the three engine readouts (DESIGN.md 2.3) */
  const ENGINE_READOUTS = [
    { key: 'thrust', label: 'Thrust', short: 'Thrust', unit: 'kN', words: 'kilonewtons', meaning: 'How hard the engine pushes.', analogy: 'Letting go of an untied balloon.', maths: 'F = W_j V_j − W₀ V₀ + (p_e − p_a) A_e, summed over each nozzle.', real: 'About 120 kN for a CFM56; about 500 kN for a GE9X.', deeper: ['a1', 'c1'] },
    { key: 'tsfc', label: 'Fuel per thrust', short: 'Fuel use', unit: 'g/(kN s)', words: 'grams per kilonewton second', meaning: 'Fuel burned each second for each kilonewton. Lower is better.', analogy: 'Litres per 100 km for an engine.', maths: 'TSFC = W_f / F. It is ∝ 1/(η_th η_p) at a given flight speed.', real: 'About 8 at take-off and 15 in cruise for a modern airliner engine.', deeper: ['c4', 'c3'] },
    { key: 't4', label: 'Turbine entry', short: 'Turbine', unit: '°C', words: 'degrees Celsius', meaning: 'How hot the gas is when it hits the first turbine blades.', analogy: 'A pan on the hob: hotter cooks faster until the pan itself gives up.', maths: 'Set by the fuel flow: W_f LHV η_b = W₄ h₄ − W₃ h₃.', real: 'About 1,500 to 1,700 °C at take-off today.', deeper: ['c2', 'h3'] }
  ];

  /* ------------------------------------------------------------------ charts per part (DESIGN.md 5) */
  const CHARTS = {
    fan: [
      { id: 'triangles', label: 'Triangles', beginner: 'What the blade feels', level: 1 },
      { id: 'span', label: 'Along the blade', level: 2 },
      { id: 'map', label: 'Map', level: 1 },
      { id: 'stress', label: 'Stress', level: 3 }
    ],
    turb: [
      { id: 'triangles', label: 'Triangles', beginner: 'What the blade feels', level: 1 },
      { id: 'stress', label: 'Stress', level: 2 }
    ],
    inlet: [
      { id: 'duct', label: 'Along the duct', level: 1 },
      { id: 'recovery', label: 'Recovery vs Mach', level: 1 },
      { id: 'shockAngles', label: 'Shock angles', level: 3 }
    ],
    nozzle: [
      { id: 'nozzle', label: 'Along the nozzle', level: 1 },
      { id: 'cfg', label: 'Thrust vs exit size', level: 1 },
      { id: 'areaRule', label: 'Area rule', level: 3 }
    ],
    comb: [
      { id: 'flame', label: 'Flame map', level: 1 },
      { id: 'exit', label: 'Exit pattern', level: 1 }
    ],
    engine: [
      { id: 'rail', label: 'Along the engine', level: 1 },
      { id: 'space', label: 'Design space', level: 1 },
      { id: 'fuel', label: 'Where the fuel goes', level: 1 },
      { id: 'ts', label: 'T-s diagram', level: 3 }
    ]
  };
  CHARTS.comp = CHARTS.fan;

  /* ------------------------------------------------------------------ model cards (DESIGN.md 8.3) */
  const MODELS = {
    blade: { chip: 'meanline', name: 'Meanline blade row', what: 'Velocity triangles at three radii with standard loss and stall correlations.',
      assumes: ['Constant axial speed across the span; free-vortex inlet swirl.', 'Exit angle from Carter\'s deviation rule, so blade shape sets the work.', 'Stall margin is an indicator from diffusion, de Haller and incidence headroom.'],
      leaves: ['3D flow, secondary flows and radial equilibrium.', 'Unsteady stall: a stalled number is a guess at a moving target.', 'Lean (drawn only) and real shock structure.'],
      trust: 'Trends with angle, count and speed. Efficiency within about 2 points near design.', distrust: 'Exact stall points, deep-stall numbers, or anything near choke.',
      research: 'Researchers use 3D RANS and unsteady CFD, and rig tests, to find real stall inception (spikes and modal waves).', deeper: ['m1', 'm4', 'm11'] },
    turb: { chip: 'meanline', name: 'Meanline turbine stage (design mode)', what: 'You choose the speed, reaction and flow; the triangles and losses follow (Soderberg / Smith).',
      assumes: ['Repeating stage at mid-height; free-vortex twist.', 'Loss from Soderberg scaled to Smith\'s chart, with Zweifel and tip-gap corrections.', 'Cooling is one efficiency penalty that grows with turbine temperature.'],
      leaves: ['Blade-by-blade cooling holes and film effectiveness.', 'Shock losses in transonic vanes.', 'Unsteady wakes and hot streaks moving through the rotor.'],
      trust: 'Efficiency trends with loading and flow coefficient, within about 2 points.', distrust: 'Loading above about 2.8 or flow coefficient outside 0.3 to 1.2.',
      research: 'Unsteady CFD with conjugate heat transfer predicts real cooled turbine losses.', deeper: ['m6', 'h3'] },
    duct: { chip: 'quasi-1D', name: 'Quasi-1D duct', what: 'Flow that varies only along the duct, with ideal-gas shock relations.',
      assumes: ['One-dimensional isentropic flow between shocks.', 'Exact oblique and normal shock relations.', 'Friction as a velocity coefficient.'],
      leaves: ['Boundary layers, bleed and shock/boundary-layer interaction.', '3D shock structure and real plume mixing.', 'Noise is a scaling-law hint, not a prediction.'],
      trust: 'Shock positions, expansion state, thrust coefficient within about 1 to 2 %.', distrust: 'Separated nozzle flow, inlet buzz and unstart dynamics.',
      research: 'RANS/LES with shock-boundary-layer interaction and acoustic analogies (FW-H) are used in research.', deeper: ['i2', 'i4', 'i9'] },
    comb: { chip: 'zones + correlations', name: 'Zone model with correlations', what: 'A few stirred zones with fitted emissions and stability correlations (Lefebvre).',
      assumes: ['Front zone mixture from the front air share.', 'NOx from a P3-T3 correlation with strategy factors (about ±30 %).', 'Pattern factor from liner length and pressure drop.'],
      leaves: ['Detailed chemistry, sprays and turbulence.', 'Swirl and fuel type (drawn only).', 'Acoustics and combustion instability.'],
      trust: 'Directions and rough size of change. NOx within about a factor of 1.5.', distrust: 'Absolute NOx for certification, or anything near rich blowout.',
      research: 'Large-eddy simulation with finite-rate chemistry and spray models (see b11).', deeper: ['b3', 'b8', 'b11'] },
    cycle: { chip: '0-D cycle', name: 'Whole-engine cycle', what: 'Energy and mass balance station by station, matched to fixed nozzles and turbines.',
      assumes: ['Components from the benches feed the cycle as cards.', 'Real-gas properties; cooling air bypasses the combustor.', 'Throttle and flight condition move the engine along its working line (with the matched core).'],
      leaves: ['Transients, installation drag and weight.', 'A third spool: three-spool engines are drawn with three shafts, but the numbers use a two-shaft model.', 'Rematching the engine to a changed nozzle throat.', 'Fuel staging in lean-burn combustors beyond a simple pilot rule.'],
      trust: 'Thrust and fuel trends; absolute values within about 5 %. The matched core reproduces six NASA pyCycle reference cases: design points within 0.7 %, off-design within 2.2 %.', distrust: 'Very low throttle, deep stall, or far outside today\'s engines.',
      answer: { core: 'Whole-engine core (matched)', fallback: 'Simple 0-D cycle (fallback)' },
      research: 'NPSS and pyCycle with measured maps and multi-fidelity zooming (see c12 and c13).', deeper: ['c6', 'c8', 'c13'] }
  };

  /* ------------------------------------------------------------------ teaching copy */
  const COPY = {
    intro: {
      eyebrow: 'Shape Lab',
      title: 'Tilt one blade. The whole engine answers.',
      analogy: 'Your hand out of a car window. Tilt it a little and it lifts. Tilt it too far and it just shudders.',
      hint: 'Drag the blade angle.',
      stallTitle: 'That shudder is a stall.',
      stallBody: 'The air could not follow the blade, so the fan stopped pushing. Thrust fell {dropPct} %.',
      stallBodyFail: 'The air could not follow the blade, so the fan stopped pushing. Stalled this hard, the engine cannot run at all.',
      flatBody: 'Too flat and the blade barely pushes. Thrust fell {dropPct} %. Now try the other way.',
      fixAction: 'Fix it',
      fixedTitle: 'There is a best angle, and it is narrow.',
      fixedBody: 'Next: why the tip is set flatter than the root.',
      nextAction: 'Next: twist',
      skip: 'Skip the intro'
    },
    benchCaption: {
      blade: { eyebrow: 'Blades', title: { fan: 'A fan blade is a wing that spins.', comp: 'Each compressor stage squeezes a little.', turb: 'A turbine blade is a windmill for hot gas.' } },
      duct: { eyebrow: 'Inlet & nozzle', title: { inlet: 'Slow the air down without wasting it.', nozzle: 'Let the jet leave at exactly the outside pressure.' } },
      comb: { eyebrow: 'Combustor', title: { comb: 'Burn it all, evenly, without making NOx.' } },
      engine: { eyebrow: 'Engine', title: { engine: 'Combine the parts. Every choice costs something.' } }
    },
    benchAnalogy: {
      fan: 'Your hand out of a car window: tilt it a little and it lifts, too far and it shudders.',
      comp: 'Climbing stairs: many small steps go higher than one big jump.',
      turb: 'A water wheel: faster wheels take the same energy with gentler buckets.',
      inlet: 'Coming down stairs instead of jumping off the landing.',
      nozzle: 'A fizzy bottle opened too soon sprays; a balloon let go too late just sighs.',
      comb: 'A recipe: too much flour or too little egg ruins the cake.',
      engine: 'Rowing: many slow strokes with a big oar beat frantic splashing with a spoon.'
    },
    failTitle: 'This engine will not run.',
    failThrow: 'The model could not find a steady answer here.',
    failUndo: 'Undo last change',
    failShow: 'Show me what to fix',
    lastRunning: 'Last running design',
    presetRunning: 'Preset (your design will not run)',
    rigNote: 'Rig test. Engine numbers show this blade at the engine\'s own operating point.',
    relink: 'Back to the engine\'s operating point',
    copied: 'Link copied. Anyone who opens it gets this exact engine.',
    resetToast: 'Reset.',
    adjustedToast: 'This link was made for a newer or different lab; {n} settings were adjusted.',
    saveFail: 'Could not save on this device. Use Share to keep the link.',
    outLine: 'Past what this model can trust: {reason}. Treat the trend as a guess.',
    noMissions: 'You have run out of our missions. Set your own: pin a design and try to beat it.',
    flatView: 'Showing the flat view on this device.',
    predictQ: 'Before you move it: will {qty} go up, go down, or stay about the same?',
    predictRight: 'You called it. {why}',
    predictWrong: 'Not this time, and that is where the learning is. {why}',
    shortcuts: [['1 to 4', 'Switch workbench'], ['[ and ]', 'Previous or next part'], ['M', 'Missions'], ['A', 'Pin as A, or open compare'], ['Ctrl/Cmd + Z', 'Undo (add Shift to redo)'], ['R', 'Reset view'], ['?', 'This list'], ['Esc', 'Close the top-most panel']]
  };

  /* "Why did this change?" templates (DESIGN.md 2.4), gas-path order. {d} = signed change text */
  const CHAIN = {
    fanEta: 'Fan efficiency {dir} {abs} points',
    fanPr: 'fan pressure ratio {dir} {abs}',
    compEta: 'compressor efficiency {dir} {abs} points',
    opr: 'overall pressure ratio {dir} {abs}',
    t3: 'the air leaves the compressor {abs} °C {hotter}',
    inletRec: 'the inlet keeps {abs} points {more} pressure',
    combEta: 'combustion efficiency {dir} {abs} points',
    t4: 'turbine entry {dir} {abs} °C',
    turbWork: 'the turbines must give {abs} % {more} work',
    egt: 'the exhaust is {abs} °C {hotter}',
    cfg: 'the nozzle keeps {abs} points {more} of the ideal thrust',
    flow: 'airflow {dir} {abs} %',
    fuel: 'fuel flow {dir} {abs} %',
    thrust: 'thrust {dir} {abs} %',
    tsfc: 'fuel per thrust {dir} {abs} %',
    jet: 'the average jet speed {dir} {abs} %',
    etaTh: 'the core turns {abs} points {more} of the fuel\'s energy into jet power',
    etaP: 'propulsive efficiency {dir} {abs} points',
    /* the "why" chain leads with the control you moved and how it acts, then the one or two numbers it moves, then
       the result (DESIGN.md 2.4). Mechanisms by control family, for the direction you moved it. */
    cause: {
      bpr: { up: 'More air goes round the core: the same core energy pushes more air, more gently', down: 'Less air goes round the core: the same core energy pushes less air, harder' },
      fpr: { up: 'The fan pushes the bypass air harder', down: 'The fan pushes the bypass air more gently' },
      opr: { up: 'The compressors squeeze harder before the fuel burns', down: 'The compressors squeeze less before the fuel burns' },
      t4: { up: 'The gas leaves the combustor hotter, so each kilogram carries more energy', down: 'The gas leaves the combustor cooler, so each kilogram carries less energy' },
      flow: { up: 'A bigger engine swallows more air', down: 'A smaller engine swallows less air' },
      throttle: { up: 'More fuel: the turbines spin the compressors faster', down: 'Less fuel: the turbines spin the compressors slower' },
      afterburner: { up: 'Fuel burns again behind the turbine, heating the jet', down: 'The afterburner goes out' },
      abT: { up: 'The afterburner burns hotter', down: 'The afterburner burns cooler' },
      cooling: { up: 'More compressor air cools the turbine instead of burning', down: 'Less compressor air is spent on cooling' },
      tech: { up: 'Later materials need less cooling air', down: 'Earlier materials need more cooling air' },
      geared: { up: 'A gearbox lets the fan turn slowly and its turbine fast', down: 'Without a gearbox the fan and its turbine turn together' },
      exhaust: { up: 'The two streams mix before the nozzle', down: 'The two streams leave separately' },
      stages: { up: 'More stages share the work', down: 'Fewer stages share the work' },
      fanRow: { up: 'The fan blade\'s shape changes how it turns the air', down: 'The fan blade\'s shape changes how it turns the air' },
      compRow: { up: 'The compressor blades\' shape changes how they turn the air', down: 'The compressor blades\' shape changes how they turn the air' },
      turbRow: { up: 'The turbine blades\' shape changes how they take work', down: 'The turbine blades\' shape changes how they take work' },
      comb: { up: 'The combustor\'s shape changes how fully and evenly it burns', down: 'The combustor\'s shape changes how fully and evenly it burns' },
      inlet: { up: 'The inlet\'s shape changes how much pressure it keeps', down: 'The inlet\'s shape changes how much pressure it keeps' },
      nozzle: { up: 'The nozzle\'s shape changes how well it turns pressure into jet speed', down: 'The nozzle\'s shape changes how well it turns pressure into jet speed' },
      cond: { up: 'The flight condition changes the air the engine meets', down: 'The flight condition changes the air the engine meets' },
      preset: { up: 'A different engine', down: 'A different engine' }
    }
  };

  /* Plain words for the models' own messages (DESIGN.md 8.4). Each warning shows a title of at most five words, one
     plain sentence, and the model's original line under "Detail". kind: 'physics' (the engine says no), 'model' (the
     model is unsure) or 'note' (true, worth knowing, not a problem: it goes to the model card, not the warning count).
     coreOnly / localOnly: shown only when that model answers (the other one has its own version of the check). */
  const WARN_PLAIN = [
    { re: /^Single spool/, kind: 'note', text: 'One shaft turns every compressor stage at one speed, so front and rear stages cannot all run at their best.' },
    { re: /^Ram heating/, kind: 'note', skipWhenCore: true, text: 'Fast flight heats the air before it reaches the engine, so the shafts reach their speed limit with less corrected speed.' },
    { re: /^Three-spool engines are folded/, kind: 'note', text: 'Drawn with three shafts; the whole-engine numbers use a two-shaft model.' },
    { re: /^Mixer total-pressure ratio/, kind: 'physics', skipWhenCore: true, title: 'Mixer streams mismatched', part: 'engine', text: 'The bypass air and the core gas reach the mixer at very different pressures, so one would push back into the other.', fix: 'Try: change the bypass ratio or use separate exhausts.' },
    { re: /^Mixer: the bypass air arrives/, kind: 'physics', title: 'Bypass air flows backwards', part: 'engine', text: 'The bypass air reaches the mixer weaker than the core gas, so it would flow backwards.', fix: 'Try: a lower bypass ratio.' },
    { re: /^Liner wall about/, kind: 'physics', title: 'Combustor wall too hot', part: 'comb', text: 'The combustor liner is hotter than its metal can take.', fix: 'Try: more wall cooling air.' },
    { re: /^Lean blow-out margin is thin/, kind: 'physics', title: 'Close to blow-out', part: 'comb', id: 'nearBlowout', text: 'The front of the combustor is so lean that a quick throttle chop could put the flame out.', fix: 'Try: a smaller front air share, or more throttle.' },
    { re: /^Combustion efficiency/, kind: 'physics', title: 'Combustor overloaded', part: 'comb', text: 'Too little pressure or room for this much flow: some fuel leaves unburned, as smoke and CO.', fix: 'Try: a longer liner, or a higher pressure ratio.' },
    { re: /^Pattern factor/, kind: 'physics', title: 'Hot streaks at the turbine', part: 'comb', text: 'The gas leaves the combustor unevenly, so hot streaks hit the turbine vanes.', fix: 'Try: a longer liner or a bigger pressure drop.' },
    { re: /^An RQL primary zone below/, kind: 'model', title: 'Rich zone not rich', part: 'comb', text: 'A rich-quench-lean front zone this lean is not really rich, so the NOx number is optimistic.', fix: 'Try: a smaller front air share.' },
    { re: /^A lean-premix zone above/, kind: 'physics', title: 'Lean zone runs hot', part: 'comb', text: 'A lean-premixed front zone this rich runs hot: NOx climbs and the flame can creep upstream.', fix: 'Try: a bigger front air share.' },
    { re: /^Primary zone is leaner than the overall/, kind: 'model', title: 'Front air share impossible', part: 'comb', text: 'The front zone cannot be leaner than the whole combustor.', fix: 'Try: a smaller front air share.' },
    { re: /^A pitot \(normal-shock\) intake/, kind: 'physics', title: 'Wrong inlet for Mach 2', part: 'inlet', text: 'A plain round inlet meets supersonic air with one strong shock and throws away much of its pressure.', fix: 'Try: a ramp inlet (Engine bench, More, Ends).' },
    { re: /^Above the design Mach the ramp shock/, kind: 'model', title: 'Shock inside the cowl', part: 'inlet', text: 'Faster than its design speed, the ramp shock slips inside the lip; the extra loss is not modelled.', fix: 'Treat the recovery as optimistic.' },
    { re: /^Mass-flow ratio is low for a supersonic intake/, kind: 'physics', title: 'Inlet may buzz', part: 'inlet', text: 'The inlet captures so little air that its shock could start to oscillate.', fix: 'Try: more engine airflow, or a smaller inlet.' },
    { re: /^The inlet throat is choked/, kind: 'physics', title: 'Inlet throat choked', part: 'inlet', text: 'The inlet throat is too small to pass the air the engine wants.', fix: 'Try: a bigger throat.' },
    { re: /^Ramp of .* detaches the shock/, kind: 'physics', title: 'Ramp too steep', part: 'inlet', text: 'The ramp turns the air more than an attached shock can, so the shock stands off in front.', fix: 'Try: a smaller ramp angle.' },
    { re: /^Strongly overexpanded/, kind: 'physics', title: 'Jet leaves the nozzle wall', part: 'nozzle', text: 'The nozzle opens far too wide for this pressure, so the jet separates from its walls.', fix: 'Try: a smaller exit size.' },
    { re: /^The nozzle is badly over-expanded/, kind: 'physics', title: 'Shock inside the nozzle', part: 'nozzle', id: 'shockInside', text: 'The nozzle is too big for this pressure: a shock stands inside it and wastes thrust.', fix: 'Try: a smaller exit size or more throttle.' },
    { re: /^Chevron penetration above/, kind: 'physics', title: 'Chevrons cost too much', part: 'nozzle', text: 'Chevrons this deep lose thrust faster than they cut noise.', fix: 'Try: shallower chevrons.' },
    { re: /^Choke:/, kind: 'model', title: 'Row near choke', text: 'The blade model finds a passage at its sonic limit here. The whole-engine model still runs it: read it as a row working hard.', fix: 'Treat this as a trend.' },
    { re: /^Stall:/, kind: 'physics', title: 'Blade row stalled', text: 'The air cannot follow these blades.', fix: 'Try: a smaller blade angle, or less work per stage.' },
    { re: /de Haller ratio .* below/, kind: 'model', title: 'Blades slow air hard', text: 'The blades slow the air more than designers usually allow, so the loss numbers are less certain.', fix: 'Try: less work per stage.' },
    { re: /^Negative reaction at the hub/, kind: 'model', title: 'Hub section works backwards', text: 'At the hub the rotor speeds the air up and the stator does all the slowing; the model is less sure here.', fix: 'Try: a lower hub-to-tip ratio or less work.' },
    { re: /^The blade does no work at this setting/, kind: 'physics', title: 'Blades windmilling', text: 'The air arrives so steeply that the blades take energy out instead of putting it in.', fix: 'Try: a bigger blade angle.' },
    { re: /^Positive incidence of/, kind: 'physics', title: 'Blade angle too steep', text: 'Part of the blade meets the air at a steeper angle than it can take.', fix: 'Try: a smaller blade angle or more twist.' },
    { re: /^Root stress|^Impeller rim stress/, kind: 'physics', title: 'Blade stress over limit', text: 'The spinning blade pulls on its root harder than its material can take.', fix: 'Try: a lower tip speed, a lighter material, or more taper.' },
    { re: /^Stage loading psi = .* is very high/, kind: 'physics', title: 'Turbine stage overloaded', part: 'turb', text: 'Each turbine stage must turn the gas so hard that losses soar.', fix: 'Try: another stage or a higher blade speed.' },
    { re: /^Vane exit Mach well above 1/, kind: 'model', title: 'Supersonic turbine vane', part: 'turb', text: 'The gas leaves the turbine vanes faster than sound; the shock losses this makes are not modelled.', fix: 'Treat the efficiency as optimistic.' },
    { re: /^Surge margin along the working line falls/, kind: 'physics', title: 'Hard to start', part: 'comp', text: 'At part speed this long compressor runs close to surge; real engines add variable vanes or bleed valves.', fix: 'Try: fewer stages on this spool, or more spools.' },
    { re: /^The design stage itself is stalled/, kind: 'model', title: 'Map drawn for a stall', text: 'The design point is already stalled, so the map is only an illustration.', fix: 'Fix the stall first.' },
    { re: /^More than about 12 stages on one spool/, kind: 'physics', title: 'Too many stages, one shaft', part: 'comp', text: 'With this many stages on one shaft, front and rear cannot both work well at part speed.', fix: 'Try: split the compressor across two spools.' },
    { re: /^HP turbine stage loading .* is too high/, kind: 'physics', title: 'HP turbine overloaded', part: 'turb', id: 'hptLoad', text: 'Each HP turbine stage must turn the gas so hard that losses soar.', fix: 'Try: another stage or a higher blade speed.' },
    { re: /^LP turbine stage loading .* is too high/, kind: 'physics', title: 'LP turbine overloaded', part: 'engine', id: 'lptLoad', text: 'The slow LP turbine must take so much work per stage that losses soar.', fix: 'Try: more LP turbine stages, or a geared fan.' },
    { re: /has no stages but must deliver/, kind: 'physics', title: 'Turbine stage missing', part: 'engine', text: 'A turbine with no stages is asked to drive a compressor.', fix: 'Try: add turbine stages.' },
    { re: /^There is no LP turbine but the fan/, kind: 'physics', title: 'Nothing drives the fan', part: 'engine', text: 'The fan needs power but there is no LP turbine to give it.', fix: 'Try: add LP turbine stages.' },
    { re: /^T4 above about 2,000 K/, kind: 'physics', title: 'Beyond any turbine metal', part: 'engine', text: 'No turbine material or cooling today survives gas this hot.', fix: 'Try: a lower turbine entry temperature.' },
    { re: /past the surge line/, kind: 'physics', title: 'Compressor surging', part: 'comp', text: 'A compressor is past its surge line: in a real engine the flow would reverse with a bang.', fix: 'Try: a lower pressure ratio, or more stall margin.' },
    { re: /^Net thrust is negative/, kind: 'physics', title: 'No net thrust', part: 'engine', text: 'The jet pushes less than the drag of swallowing the air.', fix: 'Try: more throttle, or a lower flight speed.' },
    { re: /^Fuel-air ratio is beyond stoichiometric/, kind: 'physics', title: 'No oxygen left', part: 'comb', text: 'There is no oxygen left to burn more fuel.', fix: 'Try: a lower turbine entry or afterburner temperature.' },
    { re: /^The solver went to a non-physical bypass/, kind: 'model', title: 'Solver lost the bypass', part: 'engine', text: 'The matching found a bypass ratio that cannot exist; the numbers are not to be trusted.', fix: 'Try: a less extreme flight condition.' },
    { re: /^The matching did not converge/, kind: 'model', title: 'No steady running point', part: 'engine', text: 'The matched model found no steady running point here.', fix: 'Try: a less extreme setting.' },
    { re: /is outside the range this model was fitted for/, kind: 'model', title: 'Outside the model\'s range', text: 'An input is outside the range this model was fitted on, so treat the result as a rough trend.', fix: 'Treat the trend as a guess.' }
  ];

  /* fix suggestions for physical warnings, by id */
  const FIXES = {
    fanStall: 'Try: a smaller blade angle, more twist, or more airflow.',
    compStall: 'Try: more HP compressor stages, a smaller blade angle, or a lower pressure ratio.',
    overstress: 'Try: a lower tip speed, a lighter material, or more taper.',
    turbOverload: 'Try: another stage, a higher blade speed, or a gearbox.',
    t4: 'Try: a lower turbine entry temperature, more cooling air, or a later technology year.',
    cooling: 'Try: more cooling air or a later technology year.',
    blowout: 'Try: a smaller front air share (richer front zone) or a lower test-rig fuel-air ratio limit.',
    unstart: 'Try: a smaller ramp angle, a bigger throat, or a lower flight speed.',
    shockInside: 'Try: a smaller exit size or more throttle.',
    choke: 'Try: a bigger throat or less airflow.',
    fail: 'Try: Undo, or lower the pressure ratio or raise the turbine entry temperature.',
    limit: 'Try: a lower throttle or turbine entry temperature.',
    generic: 'Try: Undo the last change, or reset this part.'
  };

  /* ------------------------------------------------------------------ missions (DESIGN.md 6)
     check(r, d, s) -> true on success. progress(r, d, s) -> { text, frac }. s is mission scratch (start values, stage).
     setup: a patch applied (undoably) when the mission starts. */
  const pct = (a, b) => b ? (a / b - 1) * 100 : 0;
  const MISSIONS = [
    { id: 'B1', bench: 'blade', part: 'fan', level: 1, title: 'Make the fan stall.', goal: 'Then bring it back.',
      start: (r, d, s) => { s.stage = 0; },
      progress: (r, d, s) => { const p = r && r.parts && r.parts.fan; if (!p) return { text: '', frac: 0 }; if (p.stalled) s.stage = 1; return s.stage ? { text: p.stalled ? 'Stalled. Now bring it back.' : 'Back to smooth flow.', frac: p.stalled ? 0.5 : 1 } : { text: `Stall margin ${Math.round(p.stallMargin)} %`, frac: Math.max(0, Math.min(0.5, 0.5 * (1 - p.stallMargin / 25))) }; },
      check: (r, d, s) => !!(s.stage && r.parts.fan && !r.parts.fan.stalled),
      hints: ['Drag Blade angle up until the ribbons break.', 'Then drag it back down until stall margin is positive.'],
      lesson: 'Stall is the air refusing to follow the blade.', analogy: 'Your hand out of a car window, tilted too far.', deeper: ['m4'] },
    { id: 'B2', bench: 'blade', part: 'fan', level: 1, predict: { qty: 'the tip incidence', answer: 'up', why: 'Untwisting the blade sets the tip as steep as the middle, so the fast-moving tip meets the air at a much bigger angle.', path: 'rows.fan.twist' },
      title: 'Why blades twist.', goal: 'Set Twist to 0, read hub and tip, then find the twist where all three stations are "good".',
      progress: (r) => { const sp = r.parts.fan && r.parts.fan.span; if (!sp) return { text: '', frac: 0 }; const n = sp.filter(x => Math.abs(x.incidence) <= 3).length; return { text: `${n} of 3 stations good (hub ${sp[0].incidence.toFixed(1)}°, mid ${sp[1].incidence.toFixed(1)}°, tip ${sp[2].incidence.toFixed(1)}°)`, frac: n / 3 }; },
      check: (r, d) => d.rows.fan.twist > 5 && r.parts.fan.span.every(x => Math.abs(x.incidence) <= 3),
      hints: ['Watch the hub and tip triangles as you add twist.', 'The good twist is close to what the designers chose.'],
      lesson: 'The tip moves faster than the root, so it meets the air at a different angle.', analogy: 'A playground roundabout: the child at the rim moves far faster than the one at the centre.', deeper: ['m1', 'm8'] },
    { id: 'B3', bench: 'blade', part: 'fan', level: 2, title: 'Fewer blades, same push.', goal: 'Cut the blade count by 30 % and keep pressure ratio within 2 % and stall margin above 10 %.',
      start: (r, d, s) => { s.count = d.rows.fan.count; s.pr = r.parts.fan.pr; },
      progress: (r, d, s) => { const c = d.rows.fan.count, need = Math.floor(s.count * 0.7); const ok1 = c <= need, ok2 = Math.abs(pct(r.parts.fan.pr, s.pr)) <= 2, ok3 = r.parts.fan.stallMargin > 10; return { text: `Blades ${c} (target ${need} or fewer) · PR ${pct(r.parts.fan.pr, s.pr).toFixed(1)} % · margin ${Math.round(r.parts.fan.stallMargin)} %`, frac: (ok1 + ok2 + ok3) / 3 }; },
      check: (r, d, s) => d.rows.fan.count <= Math.floor(s.count * 0.7) && Math.abs(pct(r.parts.fan.pr, s.pr)) <= 2 && r.parts.fan.stallMargin > 10,
      hints: ['Fewer blades means each one works harder: give them a wider chord.', 'Blade width is under More, Shape.'],
      lesson: 'Solidity trades weight and drag against loading.', analogy: 'Oars on a boat: fewer, bigger oars can pull just as hard.', deeper: ['m3'] },
    { id: 'B4', bench: 'blade', part: 'fan', level: 3, title: 'Tame the tip shock.', goal: 'This fan spins faster. Bring the shock loss under 2 % at 100 % speed without losing more than 1 % airflow.',
      setup: { 'rows.fan.tipSpeed': 480, 'rows.fan.sweep': 0, 'rig.blade.speed': 100 },
      start: (r, d, s) => { s.flow = r.parts.fan.flow; },
      progress: (r, d, s) => { const sl = r.parts.fan.shockLoss * 100; return { text: `Shock loss ${sl.toFixed(1)} % (target under 2 %)`, frac: Math.max(0, Math.min(1, 1 - (sl - 2) / 6)) }; },
      check: (r, d, s) => r.parts.fan.shockLoss < 0.02 && d.rig.blade.speed >= 99 && r.parts.fan.flow >= s.flow * 0.99,
      hints: ['Sweep and Thickness are under More, Shape.', 'The shock only feels the Mach number normal to the leading edge.'],
      lesson: 'Sweep and thin tips, the same trick as a swept wing.', analogy: 'A boat\'s bow wave met at a slant.', deeper: ['m8', 't9'] },
    { id: 'N1', bench: 'duct', part: 'nozzle', level: 1, predict: { qty: 'the jet\'s exit Mach number', answer: 'up', why: 'More pressure behind the nozzle pushes the gas out faster, until the throat reaches Mach 1. From then on the exit Mach stays at 1: that is choking.', path: 'cond.throttle' },
      title: 'Choke it.', goal: 'Raise Throttle until the Mach number at the throat stops rising.',
      setup: { 'nozzle.type': 'conv', 'cond.throttle': 0.6, 'cond.M': 0.8, 'cond.alt': 11000 },
      progress: (r) => { const n = r.parts.nozzle; return n ? { text: `Exit Mach ${n.me.toFixed(2)} · pressure ratio ${n.npr.toFixed(2)} (chokes near 1.89)`, frac: Math.min(1, n.npr / 1.9) } : { text: '', frac: 0 }; },
      check: (r) => !!(r.parts.nozzle && r.parts.nozzle.choked),
      hints: ['Throttle is the second slider.', 'Watch the exit Mach stop at 1.00.'],
      lesson: 'A crowd at a gate: past a point, pushing harder does not get more through faster.', analogy: 'A crowd squeezing through a stadium gate.', deeper: ['i4'] },
    { id: 'N2', bench: 'duct', part: 'nozzle', level: 2, title: 'Perfect expansion at Mach 2.', goal: 'Find the exit size where the shock diamonds vanish.',
      setup: { preset: 'supersonic', 'nozzle.type': 'cd', 'cond.M': 2, 'cond.alt': 15000, 'cond.throttle': 1, 'nozzle.ar': 1.2 },
      progress: (r, d) => { const n = r.parts.nozzle; if (!n) return { text: '', frac: 0 }; const e = Math.abs(n.pe_pa - 1); return { text: `Exit pressure ${n.pe_pa.toFixed(2)} × outside (target 1.00 ± 0.03)`, frac: Math.max(0, 1 - e) }; },
      check: (r, d) => Math.abs(d.cond.M - 2) <= 0.05 && r.parts.nozzle && Math.abs(r.parts.nozzle.pe_pa - 1) < 0.03,
      hints: ['Too small an exit leaves pressure in the jet (under-expanded).', 'Use "Thrust vs exit size": you are hunting the summit.'],
      lesson: 'The best nozzle lets the jet leave at exactly outside pressure.', analogy: 'Not too fizzy, not too flat.', deeper: ['i4'] },
    { id: 'N3', bench: 'duct', part: 'inlet', level: 2, title: 'Swallow the shock.', goal: 'At Mach 2 with a pitot inlet, read the pressure kept. Now beat it by 15 points.',
      setup: { 'inlet.type': 'pitot', 'cond.M': 2, 'cond.alt': 15000 },
      start: (r, d, s) => { s.base = r.parts.inlet ? r.parts.inlet.recovery : 0.72; },
      progress: (r, d, s) => { const g = (r.parts.inlet.recovery - s.base) * 100; return { text: `Pressure kept ${(r.parts.inlet.recovery * 100).toFixed(1)} % (pitot ${(s.base * 100).toFixed(1)} %, gain ${g.toFixed(1)} of 15 points)`, frac: Math.max(0, Math.min(1, g / 15)) }; },
      check: (r, d, s) => Math.abs(d.cond.M - 2) <= 0.05 && r.parts.inlet.recovery >= s.base + 0.15,
      hints: ['Change the type to One ramp or Two ramps.', 'Equal-strength shocks waste least: try ramps of about 9° and 11°.'],
      lesson: 'Several weak shocks waste less than one strong one.', analogy: 'Coming down stairs instead of jumping off the landing.', deeper: ['i2'] },
    { id: 'N4', bench: 'duct', part: 'nozzle', level: 3, title: 'Quieter for free?', goal: 'Cut jet noise by 3 dB and lose less than 0.5 % thrust.',
      start: (r, d, s) => { s.thrust = r.engine ? r.engine.thrust : 0; s.noise = r.parts.nozzle ? r.parts.nozzle.noise : 0; },
      progress: (r, d, s) => { const dn = r.parts.nozzle.noise - s.noise, dt = r.engine ? pct(r.engine.thrust, s.thrust) : 0; return { text: `Noise ${dn.toFixed(1)} dB · thrust ${dt.toFixed(2)} %`, frac: Math.max(0, Math.min(1, -dn / 3)) }; },
      check: (r, d, s) => r.engine && r.parts.nozzle.noise - s.noise <= -3 && pct(r.engine.thrust, s.thrust) > -0.5,
      hints: ['Chevrons are under More, Noise.', 'Lower jet speed is quieter too.'],
      lesson: 'Chevrons trade a sliver of thrust for mixing.', analogy: 'Stirring cream into coffee with a fork.', deeper: ['i9'] },
    { id: 'C1', bench: 'comb', part: 'comb', level: 1, title: 'Blow it out.', goal: 'Lean the flame until it goes out, then find the margin that keeps it lit.',
      start: (r, d, s) => { s.stage = 0; },
      progress: (r, d, s) => { const c = r.parts.comb; if (!c) return { text: '', frac: 0 }; if (c.blownOut) s.stage = 1; return s.stage ? { text: c.blownOut ? 'Out. Now relight with 20 % margin.' : `Lit, margin ${Math.round(c.blowoutMargin)} % (target 20 %)`, frac: c.blownOut ? 0.5 : 0.5 + 0.5 * Math.min(1, c.blowoutMargin / 20) } : { text: `Blowout margin ${Math.round(c.blowoutMargin)} %`, frac: 0.5 * Math.max(0, 1 - c.blowoutMargin / 60) }; },
      check: (r, d, s) => !!(s.stage && r.parts.comb && !r.parts.comb.blownOut && r.parts.comb.blowoutMargin >= 20),
      hints: ['More front air makes the front zone leaner.', 'Or unlink the test rig and turn the fuel-air ratio right down.'],
      lesson: 'A flame needs its recipe within limits, like any fire.', analogy: 'Blowing on a candle.', deeper: ['b7'] },
    { id: 'C2', bench: 'comb', part: 'comb', level: 2, predict: { qty: 'NOx', answer: 'down', why: 'Moving air to the front makes it leaner and cooler, away from the hottest mixture where NOx is made.', path: 'comb.primaryAir' },
      title: 'Cut NOx by 30 %', goal: 'without dropping efficiency below 99.5 %.',
      start: (r, d, s) => { s.nox = r.parts.comb.nox; },
      progress: (r, d, s) => { const c = r.parts.comb, dn = pct(c.nox, s.nox); return { text: `NOx ${dn.toFixed(0)} % · burned ${(c.eta * 100).toFixed(2)} %`, frac: Math.max(0, Math.min(1, -dn / 30)) }; },
      check: (r, d, s) => r.parts.comb.nox <= 0.7 * s.nox && r.parts.comb.eta >= 0.995,
      hints: ['Try Burn strategy: Rich-quench-lean or Lean premixed.', 'Shorter residence time helps too.'],
      lesson: 'NOx is made where it is hottest and longest. Avoid the middle of the flame map.', analogy: 'Searing a steak, then straight off the heat.', deeper: ['b8', 'b9'] },
    { id: 'C3', bench: 'comb', part: 'comb', level: 3, title: 'Smooth the hot streaks.', goal: 'Get the pattern factor under 0.25 with no more than 5 % pressure drop.',
      progress: (r, d) => { const c = r.parts.comb; return { text: `Pattern factor ${c.pf.toFixed(2)} (target under 0.25) · drop ${d.comb.dp.toFixed(1)} %`, frac: Math.max(0, Math.min(1, 1 - (c.pf - 0.25) / 0.2)) }; },
      check: (r, d) => r.parts.comb.pf < 0.25 && d.comb.dp <= 5,
      hints: ['Length gives time to mix.', 'Mixing costs pressure: find the balance.'],
      lesson: 'Mixing costs pressure; the turbine pays for streaks in life.', analogy: 'An oven with hot spots.', deeper: ['b3'] },
    { id: 'E1', bench: 'engine', part: 'engine', level: 1, predict: { qty: 'fuel per thrust', answer: 'down', why: 'A bigger, slower jet wastes less kinetic energy, so each kilonewton costs less fuel.', path: 'arch.bpr' },
      title: 'The big-fan effect.', goal: 'Take bypass ratio from 1 to 10 and watch fuel per thrust.',
      setup: { 'arch.bpr': 1 },
      start: (r, d, s) => { s.tsfc = r.engine ? r.engine.tsfc : null; },
      progress: (r, d, s) => { if (!r.engine || !s.tsfc) return { text: '', frac: 0 }; const dt = pct(r.engine.tsfc, s.tsfc); return { text: `Bypass ${d.arch.bpr.toFixed(1)} · fuel per thrust ${dt.toFixed(0)} % (target −15 %)`, frac: Math.max(0, Math.min(1, Math.min(d.arch.bpr / 10, -dt / 15))) }; },
      check: (r, d, s) => d.arch.bpr >= 10 && r.engine && s.tsfc && r.engine.tsfc <= s.tsfc * 0.85,
      hints: ['Drag Bypass ratio, the first slider.', 'Watch Fuel per thrust in the engine bar.'],
      lesson: 'Many slow strokes with a big oar beat frantic splashing.', analogy: 'Rowing.', deeper: ['a5', 'c3'] },
    { id: 'E2', bench: 'engine', part: 'engine', level: 2, title: 'Why gear the fan.', goal: 'At bypass 12, get the LP turbine under 4 stages with no LP loading warning.',
      setup: { 'arch.bpr': 12, 'arch.geared': false },
      progress: (r, d) => { const lw = (r.warnings || []).some(w => w.id === 'lptLoad'); return { text: `${d.arch.geared ? 'Geared' : 'Direct'} · LP turbine ${d.arch.stages.lpt} stages${lw ? ' · overloaded' : ''}`, frac: ((d.arch.geared ? 1 : 0) + (d.arch.stages.lpt <= 3 ? 1 : 0) + (lw ? 0 : 1)) / 3 }; },
      check: (r, d) => d.arch.geared && d.arch.stages.lpt <= 3 && r.ok && !(r.warnings || []).some(w => w.id === 'lptLoad'),
      hints: ['Fan drive is in the basic controls.', 'LP turbine stages are under More, Turbines.'],
      lesson: 'The fan wants slow, the turbine wants fast. A gearbox lets both win.', analogy: 'Bicycle gears.', deeper: ['n2', 's9'] },
    { id: 'E3', bench: 'engine', part: 'engine', level: 2, title: 'Go supersonic.', goal: 'Make an engine that gives positive net thrust at Mach 2 and 15 km with no warnings.',
      setup: { 'cond.M': 2, 'cond.alt': 15000, 'cond.throttle': 1 },
      progress: (r, d) => { const n = (r.warnings || []).filter(w => w.kind === 'physics').length; return { text: `${r.ok && r.engine ? `Thrust ${(r.engine.thrust).toFixed(1)} kN` : 'Not running'} · ${n} warning${n === 1 ? '' : 's'}`, frac: ((r.ok && r.engine && r.engine.thrust > 0 ? 1 : 0) + (n === 0 ? 1 : 0)) / 2 }; },
      check: (r, d) => Math.abs(d.cond.M - 2) <= 0.05 && Math.abs(d.cond.alt - 15000) <= 600 && r.ok && r.engine && r.engine.thrust > 0 && !(r.warnings || []).some(w => w.kind === 'physics'),
      hints: ['Start from the Supersonic turbojet, or lower the bypass ratio a lot.', 'Ramp inlets and con-di nozzles are under More, Ends.'],
      lesson: 'Fast engines need low bypass, ramp inlets and con-di nozzles.', analogy: 'A sprinter, not a rower.', deeper: ['i2', 'a12'] },
    { id: 'E4', bench: 'engine', part: 'engine', level: 3, title: '1945 to 2025.', goal: 'Start from the 1940s turbojet; cut fuel per thrust by 40 % with no warnings, changing at most six controls.',
      setup: { preset: 'early' },
      start: (r, d, s) => { s.tsfc = r.engine ? r.engine.tsfc : null; s.design = JSON.parse(JSON.stringify(d)); },
      progress: (r, d, s, ctx) => { if (!r.engine || !s.tsfc) return { text: '', frac: 0 }; const n = ctx && ctx.changedCount ? ctx.changedCount(s.design, d) : 0, dt = pct(r.engine.tsfc, s.tsfc); const w = (r.warnings || []).filter(x => x.kind === 'physics').length; return { text: `Fuel per thrust ${dt.toFixed(0)} % (target −40 %) · ${n} of 6 controls changed · ${w} warning${w === 1 ? '' : 's'}`, frac: Math.max(0, Math.min(1, -dt / 40)) * (w ? 0.9 : 1) }; },
      check: (r, d, s, ctx) => r.engine && s.tsfc && r.engine.tsfc <= 0.6 * s.tsfc && !(r.warnings || []).some(w => w.kind === 'physics') && (!ctx || !ctx.changedCount || ctx.changedCount(s.design, d) <= 6),
      hints: ['Pressure ratio, turbine temperature and bypass are the big three.', 'A fan needs its own turbine: two spools and one LP turbine stage.', 'One centrifugal stage tops out near pressure ratio 8; technology year lets the turbine run hotter.'],
      lesson: 'Eighty years of progress is mostly pressure ratio, temperature and bypass.', analogy: 'A 1940s stove against an induction hob.', deeper: ['a9', 'c2'] },
    { id: 'E5', bench: 'engine', part: 'engine', level: 4, title: 'Beat the preset.', goal: 'Lower cruise fuel per thrust of the Airliner turbofan by 5 % with every warning clear.',
      setup: { preset: 'airliner', 'cond.alt': 11000, 'cond.M': 0.8, 'cond.throttle': 1 },
      start: (r, d, s) => { s.tsfc = r.engine ? r.engine.tsfc : null; },
      progress: (r, d, s) => { if (!r.engine || !s.tsfc) return { text: '', frac: 0 }; const dt = pct(r.engine.tsfc, s.tsfc), n = (r.warnings || []).filter(w => w.kind === 'physics').length; return { text: `Fuel per thrust ${dt.toFixed(1)} % (target −5 %) · ${n} warning${n === 1 ? '' : 's'}`, frac: Math.max(0, Math.min(1, -dt / 5)) }; },
      check: (r, d, s) => r.engine && s.tsfc && r.engine.tsfc <= 0.95 * s.tsfc && !(r.warnings || []).some(w => w.kind === 'physics'),
      hints: ['Every gain costs margin somewhere.', 'Try bypass, fan pressure ratio and turbine temperature together.'],
      lesson: 'Every gain costs margin somewhere. Find where.', analogy: 'Tuning a racing bike: lighter, until it breaks.', deeper: ['c6', 'c13'] }
  ];

  /* strip layout: x (0..1) of each zone and station along the engine strip */
  const STRIP = {
    zones: [
      { id: 'inlet', bench: 'duct', part: 'inlet', x0: 0.00, x1: 0.08, label: 'Inlet' },
      { id: 'fan', bench: 'blade', part: 'fan', x0: 0.08, x1: 0.18, label: 'Fan' },
      { id: 'comp', bench: 'blade', part: 'comp', x0: 0.18, x1: 0.46, label: 'Compressor' },
      { id: 'comb', bench: 'comb', part: 'comb', x0: 0.46, x1: 0.58, label: 'Combustor' },
      { id: 'turb', bench: 'blade', part: 'turb', x0: 0.58, x1: 0.80, label: 'Turbine' },
      { id: 'nozzle', bench: 'duct', part: 'nozzle', x0: 0.80, x1: 0.95, label: 'Nozzle' },
      { id: 'engine', bench: 'engine', part: 'engine', x0: 0.95, x1: 1.00, label: 'Engine' }
    ],
    stations: { '0': 0.0, '2': 0.08, '21': 0.18, '24': 0.27, '25': 0.30, '3': 0.46, '4': 0.58, '41': 0.62, '45': 0.68, '5': 0.80, '8': 0.92, '9': 0.95 }
  };

  return { LEVELS, WORKBENCHES, CONCEPTS, COURSE_URL, CONDITIONS, CONTROLS, MATERIALS, TECH, ENGINE_PRESETS, PART_PRESETS, READOUTS, ENGINE_READOUTS, CHARTS, MODELS, COPY, CHAIN, FIXES, WARN_PLAIN, MISSIONS, STRIP };
});
