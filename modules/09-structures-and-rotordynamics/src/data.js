/* ================================================================
   DATA: chapters, concepts, copy, quizzes, glossary (single source)
   Equations use a tiny markup: ~f{a}{b} fraction, ~r{x} root,
   ^{..} ^x superscript, _{..} _x subscript, ~t{..} roman text.
   ================================================================ */
const ORDER = ['s1', 's2', 's3', 's5', 's7', 's8', 's9', 's4', 's11', 's6', 's10', 's12', 's13'];
const CHAPTERS = [
  { id: 'spin', name: 'Spin', q: 'Will it burst?', ids: ['s1', 's2'] },
  { id: 'shake', name: 'Shake and wear', q: 'Will it tire?', ids: ['s3', 's5'] },
  { id: 'support', name: 'Support', q: 'What holds the shaft?', ids: ['s7', 's8', 's9'] },
  { id: 'years', name: 'Years', q: 'Will it last?', ids: ['s4', 's11'] },
  { id: 'rotor', name: 'Whole rotor', q: 'Will it shake itself apart?', ids: ['s6', 's10'] },
  { id: 'frontier', name: 'Frontier', q: 'Research questions', ids: ['s12', 's13'] }
];
const LVN = ['', 'Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD / research'];
const LVS = ['', 'Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD'];
const STEPS = [
  { id: 'hook', name: 'Hook', btn: 'Next: feel it' },
  { id: 'feel', name: 'Intuition', btn: 'Next: where it lives' },
  { id: 'engine', name: 'In the engine', btn: 'Next: the maths' },
  { id: 'maths', name: 'The maths', btn: 'Now try it' },
  { id: 'try', name: 'Try it', btn: 'Go deeper' },
  { id: 'deeper', name: 'Go deeper', btn: 'Check yourself' },
  { id: 'check', name: 'Check', btn: 'Mark as learned' }
];
const EXT = {
  f5: ['Newtonian mechanics and statics', 'Not met forces yet? Thirty-second version: a force is a push or pull in newtons. Mass times acceleration. To move in a circle, something must pull you inward.'],
  f6: ['Dynamics and vibration basics', 'Not met vibration yet? Thirty-second version: a mass on a spring bounces at its own rhythm, the natural frequency. Push at that rhythm and the swing grows. That is resonance.'],
  f7: ['Probability and statistics', 'Not met statistics yet? Thirty-second version: repeat anything and results scatter. A distribution describes the spread; the median is the middle; the tail is where the rare bad cases live.'],
  f8: ['Numerical methods', 'Not met numerical methods yet? Thirty-second version: a computer solves what pencils cannot by chopping a problem into many small, simple pieces and solving them all together.'],
  x2: ['Stress and strain', 'Not met stress and strain yet? Thirty-second version: stress is force shared over area, in MPa. Strength is the stress a material can take before it yields or breaks.'],
  x3: ['High-temperature alloys', 'Not met superalloys yet? Thirty-second version: nickel alloys keep their strength close to melting, which is why turbine blades are made of them. Hot metal still slowly stretches.'],
  x8: ['Composites', 'Not met composites yet? Thirty-second version: strong fibres such as carbon or Kevlar glued in a resin. Very strong along the fibres, weak across them, and very light.']
};
const PICS = {
  bucket: '<path d="M48 10v8"/><path d="M48 18c0 10 8 18 18 24"/><path d="M58 40h22l-4 26H62z"/><path d="M60 46h18"/><circle cx="48" cy="10" r="3"/><path d="M20 70a34 34 0 0 1 8-48" stroke-dasharray="3 5"/><path d="M70 82a34 34 0 0 1-40-6" stroke-dasharray="3 5"/>',
  lego: '<path d="M12 74h16v-10h16v-10h16v-10h16V30"/><path d="M12 74v8h72V30h-8"/><rect x="14" y="60" width="14" height="14"/><rect x="30" y="50" width="14" height="24"/><rect x="46" y="40" width="14" height="34"/><rect x="62" y="30" width="14" height="44"/><path d="M14 84c20-2 42-18 62-50" stroke-dasharray="2 4"/>',
  clip: '<path d="M30 76V28a10 10 0 0 1 20 0v40a6 6 0 0 1-12 0V34"/><path d="M50 40c6 0 14-4 18-10M50 50c8 2 16 0 22-4M56 22l8-6" stroke-dasharray="2 4"/>',
  glass: '<path d="M30 14h28c0 18-4 30-14 32-10-2-14-14-14-32z"/><path d="M44 46v26M32 74h24"/><path d="M66 24c6 4 6 12 0 16M72 18c10 7 10 21 0 28M78 12c13 10 13 30 0 40"/>',
  wheel: '<circle cx="48" cy="48" r="30"/><circle cx="48" cy="48" r="18"/><circle cx="48" cy="48" r="6"/><circle cx="48" cy="24" r="3"/><circle cx="68" cy="36" r="3"/><circle cx="68" cy="60" r="3"/><circle cx="48" cy="72" r="3"/><circle cx="28" cy="60" r="3"/><circle cx="28" cy="36" r="3"/>',
  dipstick: '<path d="M20 20h14l-4 6v52"/><path d="M30 78h4"/><path d="M26 54h8M26 60h8"/><path d="M50 70c0-8 10-14 10-22 0 8 10 14 10 22a10 10 0 0 1-20 0z"/>',
  bike: '<circle cx="28" cy="56" r="16"/><circle cx="28" cy="56" r="4"/><circle cx="72" cy="56" r="8"/><circle cx="72" cy="56" r="2"/><path d="M28 40l44 8M28 72l44-8"/><path d="M28 56l10-16"/>',
  shelf: '<path d="M10 30h76"/><path d="M14 30v50M82 30v50"/><path d="M14 52c20 10 48 10 68 0"/><rect x="22" y="38" width="8" height="15"/><rect x="32" y="36" width="8" height="19" transform="rotate(4 36 46)"/><rect x="44" y="38" width="10" height="18"/><rect x="58" y="36" width="8" height="18" transform="rotate(-4 62 45)"/>',
  screen: '<path d="M10 70l10-46h56l10 46z"/><circle cx="56" cy="44" r="3"/><path d="M56 44l-10 10M56 44l12 6M56 44l2-12" stroke-dasharray="2 3"/>',
  washer: '<rect x="20" y="14" width="56" height="66" rx="6"/><path d="M20 28h56"/><circle cx="48" cy="56" r="18"/><circle cx="48" cy="56" r="10"/><path d="M10 40v30M86 40v30M14 80h-6M88 80h-6"/>',
  hammer: '<path d="M14 84a40 40 0 1 1 52-6"/><path d="M48 50l20-24"/><circle cx="70" cy="24" r="5"/><path d="M75 19l12-12" stroke-dasharray="3 4"/><circle cx="48" cy="50" r="4"/>',
  bulbs: '<g><circle cx="20" cy="40" r="9"/><path d="M16 52h8M17 56h6"/></g><g><circle cx="48" cy="40" r="9"/><path d="M44 52h8M45 56h6"/></g><g opacity=".35"><circle cx="76" cy="40" r="9"/><path d="M72 52h8M73 56h6"/></g><path d="M8 72h80"/><path d="M20 26v-6M10 30l-4-4M30 30l4-4M48 26v-6M38 30l-4-4M58 30l4-4"/>',
  choir: '<circle cx="22" cy="40" r="8"/><circle cx="48" cy="38" r="8"/><circle cx="74" cy="40" r="8"/><path d="M12 70c0-12 20-12 20 0M38 70c0-12 20-12 20 0M64 70c0-12 20-12 20 0"/><ellipse cx="48" cy="42" rx="3" ry="4"/><path d="M58 24c4 2 6 6 6 10M62 18c6 4 10 10 10 16"/>'
};
const C = {};
const CON = [
/* ---------------------------------------------------------------- s1 */
{
  id: 's1', ch: 0, l: 2, name: 'Centrifugal stress', full: 'Centrifugal stress in blades and discs', every: 'Swinging a bucket of water round your head', surprise: 'A thicker ring is no stronger; a pinhole doubles a disc\'s centre stress', needs: ['f5', 'x2'], rpm100: 2400, pose: 'discFront', time: 14, hands: true,
  hook: { pic: 'bucket', text: 'Swing a bucket of water round your head. Feel the rope tug? Now imagine the bucket is a 15 kg fan blade, the rope is a strip of titanium, and you spin it 40 times a second. The tug is about 97 tonnes.',
    q: 'To stop a spinning ring bursting, you make it twice as thick. Its burst speed...', opts: ['doubles', 'goes up a bit', 'does not change'], ans: 2,
    reveal: 'Does not change. Twice the metal carries twice the load, but it also <em>is</em> twice the load. A spinning part is its own cargo.' },
  feel: { text: 'Every bit of metal wants to go straight. The disc keeps pulling it round in a circle. That pull is stress. It grows with the <em>square</em> of speed: the lever\'s last 10% adds as much stress as its first 44%.', aside: 'Heavier metal pulls harder on itself. What matters is not strength. It is strength <em>per kilogram</em>.' },
  engine: { pose: 'discSection', callouts: ['Blade root: carries the whole blade.', 'Rim: holds 24 blade roots (dead weight: it adds load but no hoop strength).', 'Web: thin on purpose.', 'Bore: the hole in the middle, where hoop stress is highest. That is why hubs are fat.'],
    facts: ['CFM56-7B fan: 24 titanium blades, 1.55 m across, 5,175 rpm at 100% N1, so tips run at about 420 m/s, Mach 1.2. The tips are supersonic.', 'Its core spins at about 14,460 rpm (100% N2).', 'GE90-115B fan: 3.25 m, 2,355 rpm, tips about 400 m/s.'],
    src: 'FAA/EASA type-certificate data sheets; tip speeds computed as &pi;DN/60.',
    surprise: 'Big fans turn slowly and small cores turn fast, yet rim speeds all land near 400-470 m/s, because that is where the metal runs out.' },
  maths: { steps: [
    ['A small lump <i>dm</i> at radius <i>r</i> needs an inward force to stay in its circle.', 'dF = dm · ω^2 r'],
    ['Thin ring. Cut it in half; the two cut faces hold the half-ring\'s outward pull. Hoop stress in a thin spinning ring is just density times rim speed squared. No thickness. No radius.', 'σ = ρ ω^2 r^2 = ρ v^2'],
    ['Set that stress equal to the strength and you get the burst rim speed. <i>UTS/ρ</i> is called specific strength: the true currency of rotating parts.', 'v_{burst} = ~r{~f{UTS}{ρ}}', 'Ti-6Al-4V 463 m/s · IN718 410 m/s · steel 374 m/s · aluminium 7075 450 m/s · hoop-wound carbon fibre about 970 m/s.'],
    ['A blade is a tapered bar from hub <i>r<sub>h</sub></i> to tip <i>r<sub>t</sub></i>, its area falling to a fraction <i>k</i> at the tip. With <i>k</i> = 1 there is no area in it: a fatter blade is not a safer blade. A <em>tapered</em> one is.', 'σ_{root} = ρ ω^2 L [ r_h ~f{1 + k}{2} + L ~f{1 + 2k}{6} ]', null, 'A fatter blade is not a safer blade. A tapered one is.'],
    ['A flat disc of uniform thickness, outer radius <i>b</i>, ν = 0.3. Solid: the centre carries 0.41 ρv². Drill the tiniest hole through the centre and the stress there doubles.', 'σ_{centre} = ~f{3 + ν}{8} ρ v^2 = 0.41 ρ v^2  →  σ_{bore} = ~f{3 + ν}{4} ρ v^2 = 0.83 ρ v^2', 'General annulus, bore a: σ<sub>r</sub> = (3+ν)/8 · ρω² (a² + b² − a²b²/r² − r²); σ<sub>θ</sub> = (3+ν)/8 · ρω² (a² + b² + a²b²/r² − (1+3ν)/(3+ν) r²).', 'Drill the tiniest hole through the centre and the stress there doubles.'],
    ['Burst. Ductile discs burst when the <em>average</em> hoop stress across the section reaches about the UTS (Robinson). Rules require burst above roughly 120% of the maximum permitted speed (CS-E 840, FAR 33.27; about).', 'σ_{avg} = ρ ω^2 ~f{a^2 + a b + b^2}{3}']
  ],
    example: '<p><b>Worked example A, blade.</b> Ti-6Al-4V, <i>r<sub>h</sub></i> 0.25 m, <i>r<sub>t</sub></i> 0.775 m, 5,175 rpm (CFM56-7B-like). Uniform: <b class="m">350 MPa</b>. Tapered, <i>k</i> = 0.3: <b class="m">207 MPa</b>, against a yield of about 880 MPa.</p><p><b>Worked example B, disc.</b> Flat IN718 disc, <i>a</i> 0.06 m, <i>b</i> 0.25 m, 15,000 rpm: rim speed <b class="m">393 m/s</b>, bore hoop <b class="m">1,055 MPa</b> (close to yield, 1,100), rim hoop <b class="m">281 MPa</b>, average hoop <b class="m">546 MPa</b>, burst at about <b class="m">23,800 rpm</b> (margin 1.59). A flat disc wastes metal at the rim and overloads the bore. Hence the cotton-reel shape.</p>' },
  deeper: { l: 4, secs: [
    ['Why real discs are shaped like a cotton reel', 'Stodola\'s "disc of uniform strength" has thickness <span class="eqi">t(r) = t<sub>0</sub> exp(−ρω²r²/2σ)</span>: equal stress everywhere, but it allows no bore. Real hubs thicken to shield the bore, where the annulus formula says hoop stress peaks.'],
    ['Burst is plastic', 'Elastic peak stress does not predict burst. Ductile metal redistributes load, so average hoop stress times a burst factor (0.75-1.0, from spin-pit tests) does. Over-speed proof tests and cold-spin (autofrettage of the bore) leave helpful compressive stress at the bore.'],
    ['What else loads a disc', 'Thermal gradients (rim hot, bore cold at take-off; reversed on shutdown) often equal the centrifugal stress. Blade fixings (dovetail, fir tree) bring contact stress. Bolt holes are stress raisers: that is where Fracture mechanics picks up the story.'],
    ['Composite blades and bling', 'Hoop-wound carbon rings could run near 970 m/s before burst. That is why bladed rings ("bling") with fibre hoops keep appearing in research programmes: the rim speed limit moves, so the whole machine can change.']
  ], reading: ['Timoshenko and Goodier, <i>Theory of Elasticity</i> (rotating discs)', 'Saravanamuttoo et al., <i>Gas Turbine Theory</i> (mechanical design chapter)', 'Rolls-Royce, <i>The Jet Engine</i> (5th ed., 2005)', 'Robinson, "Bursting tests of steam-turbine disk wheels", Trans. ASME 66 (1944)', 'EASA CS-E 840; FAR 33.27', 'Mattingly, Heiser and Pratt, <i>Aircraft Engine Design</i> (2nd ed., ch. 8 and app. N: rim, web, bore sizing)'] },
  quiz: [
    { l: 1, q: 'Spin a rotor twice as fast. Centrifugal stress becomes...', o: [['four times', 'Pull goes with speed squared: double speed, four times.'], ['twice', 'Pull goes with speed squared: double speed, four times.'], ['eight times', 'That is power in a fluid, not stress here.'], ['unchanged', 'Speed is the whole story.']] },
    { l: 2, q: 'Two thin rings, same titanium, same rim speed; one is 10 cm across, the other 2 m. Hoop stress?', o: [['the same', 'Only density and rim speed count: σ = ρv².'], ['higher in the big one', 'At equal rim speed the big one turns more slowly; ρv² is identical.'], ['higher in the small one', 'Same reason: only v and ρ count.'], ['depends on thickness', 'Thickness cancels: more metal carries more but weighs more.']] },
    { l: 2, q: 'Which material lets a ring spin fastest before bursting?', o: [['the highest strength-to-density ratio', 'Specific strength sets the burst rim speed.'], ['the strongest', 'Steel is stronger than aluminium but heavier; aluminium wins on rim speed.'], ['the stiffest', 'Stiffness sets stretch, not burst.'], ['the densest', 'Density is the enemy.']] },
    { l: 3, q: 'Why are disc hubs so much thicker than their webs?', o: [['hoop stress peaks at the bore, so metal is put there', 'The annulus formula peaks at the bore; the hub shields it.'], ['to balance the rotor', 'Balance is done by tiny corrections, not hub shape.'], ['to carry torque', 'Torque stress is small beside hoop stress.'], ['casting needs it', 'Discs are forged, and shape follows stress.']] }
  ]
},
/* ---------------------------------------------------------------- s2 */
{
  id: 's2', ch: 0, l: 3, name: 'Finite elements', full: 'Finite element analysis', every: 'Building a curve out of Lego bricks', surprise: 'One element gets the tip movement exactly right and the root stress 41% wrong', needs: ['s1', 'f8'], rpm100: 5175, pose: 'blade', time: 13, hands: true,
  hook: { pic: 'lego', text: 'You cannot solve a real disc with a pencil: it has bolt holes, fillets, fir-tree slots. So we cheat. Cut it into thousands of tiny bricks, each simple enough for school algebra, and let a computer do the algebra a million times.',
    q: 'A model with <em>one</em> element gets the blade\'s tip movement...', opts: ['badly wrong', 'roughly right', 'exactly right'], ans: 2, later: true,
    reveal: 'Exactly right. And its root stress is 41% too low. An FE model can be perfect where you are not looking and wrong where you are.' },
  feel: { text: 'Each brick is a spring. Each node is where springs shake hands. The computer finds the one set of node movements where every handshake balances.', aside: 'Add bricks and watch the staircase of stress climb toward the smooth truth.' },
  engine: { pose: 'discSection', callouts: ['Small elements where stress changes fast.', 'Coarse where it is calm.', 'Boundary conditions: where it is held, how it is loaded (spin, temperature, blade pull).', 'Cyclic symmetry: model one 15-degree slice of 24, not the whole wheel.'],
    facts: ['A modern disc model: 1-5 million degrees of freedom; a whole-engine model for blade-off: tens of millions (about).', 'CalculiX, the free solver you will use in the exercises, was written by engineers at MTU Aero Engines (Dhondt and Wittig).'], src: 'Typical industry practice; CalculiX documentation.' },
  maths: { steps: [
    ['A bar element of length <i>h</i>, area <i>A</i>, modulus <i>E</i> is a spring of stiffness <i>EA/h</i>.', 'k_e = ~f{E A}{h} [ 1  −1 ; −1  1 ]'],
    ['Share the spin load on an element between <i>r</i><sub>1</sub> and <i>r</i><sub>2</sub> to its two nodes with the same shape functions (a "consistent" load).', 'f_1 = ρ ω^2 A h ~f{2 r_1 + r_2}{6},  f_2 = ρ ω^2 A h ~f{r_1 + 2 r_2}{6}'],
    ['Assemble: add element matrices where they share nodes. Fix the root node, then solve.', 'K u = f,  u_0 = 0'],
    ['Stress in each element comes from the stretch between its nodes, constant in a linear element.', 'σ = E ~f{u_2 − u_1}{h}'],
    ['Verify. Reactions: root force must equal total load, always, even with one element. Refine and watch the answer stop changing. Compare with the hand result from Centrifugal stress.', 'σ_{root, exact} = ρ ω^2 ~f{r_t^2 − r_h^2}{2}'],
    ['Convergence. Linear elements: root-stress error proportional to <i>h</i> (halve the element, halve the error); displacement error proportional to <i>h</i>². Quadratic elements: stress error proportional to <i>h</i>².', 'e_σ ∝ h,  e_u ∝ h^2']
  ],
    example: '<p><b>Worked example.</b> The Centrifugal-stress blade (Ti, 0.25 to 0.775 m, 5,175 rpm, uniform). Exact root stress <b class="m">350.0 MPa</b>; tip stretch <b class="m">0.944 mm</b>.</p><table class="tbl"><tr><th>Elements</th><th>1</th><th>2</th><th>4</th><th>8</th><th>16</th><th>32</th></tr><tr><td>Linear, root error</td><td>−41.5%</td><td>−16.5%</td><td>−7.2%</td><td>−3.3%</td><td>−1.6%</td><td>−0.8%</td></tr><tr><td>Quadratic, root error</td><td>8.5%</td><td>2.1%</td><td>0.53%</td><td>0.13%</td><td>0.03%</td><td>0.008%</td></tr></table><p>Tip displacement is exact for every <i>n</i>: a 1D quirk. With consistent loads, nodal values are exact for a uniform bar.</p>' },
  deeper: { l: 4, secs: [
    ['Weak form and Galerkin in five lines', 'Multiply the equilibrium equation by any test function <i>v</i> and integrate by parts: <span class="eqi">∫ EA u′v′ dr = ∫ ρω²rA v dr</span> for all <i>v</i>. FE picks <i>u</i> and <i>v</i> from piecewise polynomials. Céa\'s lemma says the answer is the best possible in the energy norm. Nodal exactness in 1D happens because the Green\'s function of the bar is itself piecewise linear, so it lies in the FE space.'],
    ['h- versus p-refinement', 'Smaller elements (h) or higher-order elements (p). A-posteriori error estimates (Zienkiewicz-Zhu stress recovery) compare raw stresses with smoothed ones to show where to refine. Superconvergent points, such as element mid-points for linear bars, are where FE stress is most accurate.'],
    ['Singularities', '<span class="pq">At a perfectly sharp re-entrant corner the exact elastic stress is infinite. Refine forever and the number just keeps climbing. If your peak stress never converges, the model is telling you the geometry is wrong, not the mesh. Model the real fillet radius.</span>'],
    ['Pitfalls checklist', '<ul class="ticks"><li>Units: mm-tonne-s versus SI.</li><li>Rigid-body modes left unconstrained.</li><li>Over-constraint that fakes thermal stress.</li><li>Locking in low-order elements (use C3D20R or C3D10).</li><li>Contact at dovetails.</li><li>Cyclic symmetry and nodal diameters for modes.</li><li>Verification (maths solved right) versus validation (right maths), after Roache.</li></ul>']
  ], reading: ['Cook, Malkus, Plesha and Witt, <i>Concepts and Applications of Finite Element Analysis</i>', 'Zienkiewicz, Taylor and Zhu, <i>The Finite Element Method</i>', 'Hughes, <i>The Finite Element Method</i>', 'Strang and Fix, <i>An Analysis of the Finite Element Method</i>', 'NAFEMS benchmarks (LE1, LE10)', 'Dhondt, <i>The Finite Element Method for Three-Dimensional Thermomechanical Applications</i> (the CalculiX book)', 'Roache, <i>Verification and Validation in Computational Science and Engineering</i>'] },
  quiz: [
    { l: 2, q: 'You refine a mesh and the peak stress changes by 0.5%. What have you learned?', o: [['the answer has roughly converged for this model', 'Converged: the maths is solved well for these inputs.'], ['the model matches reality', 'Converged only means the maths is solved well; loads and boundary conditions can still be wrong.'], ['the mesh is too fine', 'Nothing says that; it says finer would add little.'], ['nothing', 'A small change on refinement is exactly the evidence we want.']] },
    { l: 3, q: 'With linear bar elements, which converges faster as the mesh is refined?', o: [['displacement', 'Displacement error falls with h², stress with h.'], ['stress', 'Stress is a slope of displacement; differentiating costs one order of accuracy.'], ['both equal', 'Stress lags by one order.'], ['neither converges', 'Both do, at different rates.']] },
    { l: 3, q: 'Peak stress at a sharp internal corner doubles each time you halve the mesh. Best response?', o: [['model the real fillet radius; a sharp corner is a singularity', 'The exact answer at a sharp corner is infinite.'], ['keep refining', 'It will climb forever; the exact answer is infinite.'], ['use the coarse answer', 'That number is an accident of mesh size.'], ['switch solver', 'Every correct solver shows the same thing.']] },
    { l: 4, q: 'A static model runs but the displacements are astronomically large. Likely cause?', o: [['an unconstrained rigid-body mode', 'Nothing stops the whole part sliding away.'], ['too many elements', 'Size does not cause that.'], ['wrong density', 'That scales the answer; it does not blow it up.'], ['Poisson\'s ratio 0.3', 'That is normal.']] }
  ]
},
/* ---------------------------------------------------------------- s3 */
{
  id: 's3', ch: 1, l: 3, name: 'Fatigue: LCF and HCF', full: 'Fatigue: LCF and HCF', every: 'Bending a paperclip until it snaps', surprise: 'Ten million vibration cycles take just over two hours', needs: ['x2'], rpm100: 5175, pose: 'blade', time: 13, hands: false,
  hook: { pic: 'clip', text: 'Bend a paperclip once: fine. Bend it back and forth twenty times: snap. No single bend was too much. Metal keeps count.',
    q: 'A blade vibrates gently at 1,200 Hz. Ten million cycles sounds like a lifetime. How long does that take?', opts: ['about 3 years', 'about 3 months', 'about 2 hours'], ans: 2,
    reveal: '2 hours 19 minutes. A vibrating blade uses up "ten million cycles" before lunch. So vibration stress must be low enough to last forever, not just a long time.' },
  feel: { text: 'Engines get tired two ways. <b>Low-cycle fatigue</b>: a few big squeezes, one per flight, about 20,000 in a disc\'s life. <b>High-cycle fatigue</b>: billions of tiny shivers from vibration.', aside: 'Fly a flight: one big slow cycle. Add vibration: a fast ripple rides on top.' },
  engine: { pose: 'blade', callouts: ['Disc bore and bolt holes: LCF, counted in flights.', 'Blade root and aerofoil: HCF, must be below the endurance limit.', 'Blade fixing (dovetail): fretting fatigue, both at once.', 'Hot parts add thermal cycles: thermo-mechanical fatigue.'],
    facts: ['Disc lives are declared in cycles, typically 15,000-30,000 flights (about), and the disc is scrapped at that count whatever it looks like.', 'Southwest 1380 (2018): a CFM56-7B fan blade failed from a fatigue crack at its dovetail (NTSB AAR-19/03).'], src: 'NTSB AAR-19/03; typical OEM practice.' },
  maths: { steps: [
    ['S-N curve (Basquin, 1910): each 10× in life costs a fixed percentage of stress. The illustrative Ti-6Al-4V smooth-bar curve used here passes through 800 MPa at 10⁴ and 500 MPa at 10⁷ cycles, fully reversed.', 'σ_a = A · N^b,  A = 1,497 MPa,  b = −0.068'],
    ['Mean stress (Goodman, 1899): a steady pull steals fatigue strength. Convert to an equivalent fully reversed stress, then read the life.', '~f{σ_a}{σ_e} + ~f{σ_m}{UTS} = 1,  σ_{ar} = ~f{σ_a}{1 − σ_m / UTS},  N = (σ_{ar} / A)^{1/b}'],
    ['Worked example: a blade root with a steady centrifugal stress of 400 MPa. Allowed vibration stress for 10⁷ cycles is 289 MPa. At 350 MPa instead, life is 8.5 minutes at 1,200 Hz.', '500 (1 − 400/950) = 289 MPa', 'σ<sub>ar</sub> = 605 MPa, N = 6.1 × 10⁵ cycles = 8.5 minutes at 1,200 Hz.', '20% more vibration stress takes life from "forever" to minutes.'],
    ['LCF is strain-driven (Coffin-Manson): an elastic part plus a plastic part. At a notch the metal yields a little every flight.', '~f{Δε}{2} = ~f{σ_f\'}{E} (2N)^b + ε_f\' (2N)^c'],
    ['Adding up mixed cycles (Palmgren-Miner): failure near <i>D</i> = 1. Count cycles in a real flight with rainflow counting.', 'D = Σ ~f{n_i}{N_i}']
  ], example: '<p>Fully reversed means the stress swings equally either side of zero. A real blade root swings about a high mean set by spin (Centrifugal stress). That is why the Goodman line matters so much: the mean comes for free with speed, and it eats your vibration allowance.</p>' },
  deeper: { l: 4, secs: [
    ['Why metals tire', 'Cyclic slip concentrates in persistent slip bands; they poke out of the surface as tiny steps that start cracks. Inclusions and pores do the same inside. Shot peening leaves compressive stress at the surface and fine surface finish removes starter scratches: both matter enormously.'],
    ['No true endurance limit', 'Titanium has no true endurance limit: very-high-cycle fatigue (10⁹ and beyond) starts cracks inside the metal. <span class="pq">LCF and HCF multiply each other: a tiny HCF ripple that is harmless alone can halve LCF life once a small crack exists</span> (HCF/LCF interaction, Nicholas).'],
    ['Scatter', 'Identical bars, identical load: lives spread by a factor of ten. Probabilistic lifing is built on exactly this.'],
    ['Notches and friends', 'Stress concentration <i>K<sub>t</sub></i>, notch sensitivity and Neuber\'s rule for local plasticity. Fretting at dovetails. Thermo-mechanical fatigue in-phase and out-of-phase.'],
    ['History', 'The US Air Force HCF programme (1995-2005) moved engine design from Goodman diagrams toward threshold-based design that assumes small damage is already present.']
  ], reading: ['Suresh, <i>Fatigue of Materials</i> (2nd ed.)', 'Dowling, <i>Mechanical Behavior of Materials</i>', 'Nicholas, <i>High Cycle Fatigue: A Mechanics of Materials Perspective</i> (2006)', 'Cowles, "High cycle fatigue in aircraft gas turbines: an industry perspective", Int. J. Fracture 80 (1996)', 'Basquin (1910); Coffin (1954); Manson (1953); Miner (1945)', 'MMPDS handbook for data'] },
  quiz: [
    { l: 1, q: 'What makes fatigue different from simply overloading a part?', o: [['the part fails after many loads that were each survivable', 'Metal keeps count.'], ['it only happens when hot', 'That is creep.'], ['it needs corrosion', 'Corrosion makes it worse but is not required.'], ['it bends first', 'Fatigue cracks often give no visible warning.']] },
    { l: 2, q: 'For a disc, one "cycle" of low-cycle fatigue is roughly...', o: [['one flight', 'Start, take-off, shutdown: one big squeeze.'], ['one revolution', 'Stress from spin is steady within a flight; it cycles when the engine starts and stops.'], ['one second', 'Nothing reverses each second.'], ['one overhaul', 'Far too few.']] },
    { l: 3, q: 'A blade carries a steady 400 MPa. Compared with the same blade unloaded, the vibration stress it can stand forever is...', o: [['lower', 'The Goodman line: about 290 MPa instead of 500.'], ['higher', 'A steady pull helps cracks open; it never helps.'], ['the same', 'That ignores the Goodman line.'], ['zero', 'It is reduced, here to about 290 MPa, not removed.']] },
    { l: 3, q: 'Why is HCF designed for infinite life while LCF is designed for a counted life?', o: [['HCF cycles accumulate so fast that any finite life is used up in hours', '1,200 Hz eats ten million cycles in about two hours.'], ['HCF stresses are bigger', 'They are smaller; there are just vastly more of them.'], ['LCF cannot be calculated', 'It can; that is what lifing does.'], ['regulations happen to say so', 'The rule follows from the cycle rate.']] }
  ]
},
/* ---------------------------------------------------------------- s5 */
{
  id: 's5', ch: 1, l: 3, name: 'Blade vibration and Campbell diagrams', full: 'Blade vibration and Campbell diagrams', every: 'A singing wine glass; pushing a swing in rhythm', surprise: 'A stiffer blade can be the more dangerous one', needs: ['f6', 's1'], rpm100: 5000, pose: 'blade', time: 15, hands: true, bands: [{ from: 3800, to: 4600, label: 'cruise band', tone: 'cold' }],
  hook: { pic: 'glass', text: 'Run a wet finger round a wine glass and it sings one note. Sing that note back loudly and it can shatter. A blade has notes too. And the engine is a choir that sings louder and higher as it speeds up.',
    q: 'A blade resonates dangerously at one engine speed. You make the blade stiffer. Is it safer?', opts: ['yes', 'no', 'depends where the resonance moves'], ans: 2, later: true,
    reveal: 'It depends where the resonance moves. Stiffer can move a resonance out of the start-up range and straight into cruise.' },
  feel: { text: 'Every turn of the rotor, each blade flies past the same bumps in the airflow: a strut, a patch of slow air. One bump per turn pushes once per turn. Five struts push five times per turn. Engineers call these <b>engine orders</b>: 1EO, 2EO, 5EO.', aside: 'Like pushing a child on a swing at exactly the right moment.' },
  engine: { pose: 'blade', callouts: ['Upstream struts and vanes: the bumps (their count sets the engine order).', 'Blade modes: first flap (1F), first torsion (1T), second flap (2F).', 'Blades stiffen as they spin: centrifugal pull acts like tension in a guitar string.', 'Snubbers, shrouds, wide chords and under-platform dampers are all there to move or calm notes.'],
    facts: ['Certification needs a blade vibration survey across the whole speed range (FAR 33.83 / CS-E 650).', 'Designers keep 1F clear of 1EO-2EO in the running range and pass through higher crossings quickly.'], src: '14 CFR 33.83; EASA CS-E 650.' },
  maths: { steps: [
    ['Cantilever notes (Euler-Bernoulli), λ = 1.875, 4.694, 7.855. For a flat strip, thickness goes in and width drops out.', 'f_n = ~f{λ_n^2}{2π L^2} ~r{~f{E I}{ρ A}},  f_1 = 0.162 ~f{t}{L^2} ~r{~f{E}{ρ}}', null, 'Swap a steel blade for the same shape in titanium and its note barely moves: √(E/ρ) is about 5,000 m/s for steel, titanium and aluminium.'],
    ['Spin stiffening (Southwell). <i>W</i> is rotor speed in revolutions per second.', 'f^2 = f_0^2 + S · W^2'],
    ['Engine-order lines: n pushes per turn.', 'f = n · W'],
    ['Where a mode line meets an engine-order line: the crossing speed.', 'rpm = ~f{60 f_0}{~r{n^2 − S}}'],
    ['At resonance the swing is the static deflection times <i>Q</i>. Blades have tiny damping (ζ about 0.002-0.01), so <i>Q</i> is 50-250: a feeble push makes a big swing.', 'Q = ~f{1}{2ζ}']
  ], example: '<p><b>Worked example (the rig\'s blade).</b> 1F <i>f</i><sub>0</sub> = 110 Hz, <i>S</i> = 2.5. Crossings: 4EO at <b class="m">1,796 rpm</b>, 3EO at <b class="m">2,589 rpm</b>, 2EO at <b class="m">5,389 rpm</b> (7.8% above the 5,000 rpm red line: the margin). At 5,000 rpm the 1F note has risen to <b class="m">171.6 Hz</b>.</p>' },
  deeper: { l: 4, secs: [
    ['Bladed discs vibrate as a family', 'Nodal diameters and travelling waves. An engine order <i>n</i> only excites the pattern with a matching number of nodal diameters, with aliasing: <i>n</i> = <i>kN</i> ± ND. SAFE (interference) diagrams (Singh) show this better than a Campbell diagram.'],
    ['Forced response versus flutter', 'Flutter is self-excited and sits on no engine-order line. It depends on reduced frequency and aerodynamic damping. Non-synchronous vibration is its awkward cousin.'],
    ['Measuring it', 'Strain gauges with telemetry; blade tip timing with casing probes; laser vibrometry; modal testing compared using the modal assurance criterion (MAC).'],
    ['Damping sources', 'Material (tiny), aerodynamic, friction at roots, shrouds and under-platform dampers. That is the subject of Mistuning and nonlinear dynamics.']
  ], reading: ['Campbell, "Protection of steam turbine disk wheels from axial vibration", Trans. ASME 46 (1924)', 'Srinivasan, "Flutter and resonant vibration characteristics of engine blades", J. Eng. Gas Turbines Power 119 (1997)', 'Ewins, <i>Modal Testing: Theory, Practice and Application</i>', 'Rao, <i>Turbomachine Blade Vibration</i>', 'Armstrong, "Recommended practice for the vibration analysis of turbine and compressor blading" (1967-era Rolls-Royce practice, cited in Ewins)', 'Singh et al., "SAFE diagram" (1988)', 'Rolls-Royce, <i>The Jet Engine</i>'] },
  quiz: [
    { l: 1, q: 'Resonance happens when...', o: [['the pushes arrive at the blade\'s own natural rhythm', 'Timing builds the swing.'], ['the pushes are very strong', 'Strength helps, but timing is what builds the swing.'], ['the blade is too stiff', 'Any blade has notes; stiffness only moves them.'], ['the engine is at full power', 'It can happen at any speed where lines cross.']] },
    { l: 2, q: 'Five struts sit upstream of a rotor turning at 3,000 rpm. How often is each blade pushed?', o: [['250 times a second', '3,000/60 = 50 turns a second, five pushes each.'], ['50', 'That is once per turn; there are five struts.'], ['15,000', 'That is per minute.'], ['5', 'Per turn, not per second.']] },
    { l: 3, q: 'Why do blade natural frequencies rise with engine speed?', o: [['centrifugal tension stiffens the blade', 'Like tightening a guitar string.'], ['the blade gets hotter', 'Heat lowers stiffness and frequency.'], ['air pushes harder', 'Air loading barely changes the note.'], ['they do not', 'They do: that is why mode lines slope upward.']] },
    { l: 3, q: 'On a Campbell diagram a crossing sits 3% above the red-line speed. A sensible reaction?', o: [['worry: frequency scatter between blades and temperature can close a 3% gap', 'Margins of 5-10% are common for this reason.'], ['relax, it is outside the range', 'Blade-to-blade scatter is easily a few percent.'], ['make the blade heavier at the tip', 'That lowers the note and makes it cross sooner.'], ['remove damping', 'Damping is your friend at a crossing.']] }
  ]
},
/* ---------------------------------------------------------------- s7 */
{
  id: 's7', ch: 2, l: 3, name: 'Bearings, seals and dampers', full: 'Bearings, seals and dampers', every: 'Skateboard wheel bearings; a hand pressed into honey', surprise: 'Bearings are deliberately left to float; too much damping is as bad as too little', needs: ['f6'], rpm100: 10000, pose: 'bearing', time: 15, hands: false, bands: [{ from: 3900, to: 4100, label: 'critical speed (rigid mounts)', tone: 'hot' }],
  hook: { pic: 'wheel', text: 'Flick a skateboard wheel and it spins for ages on a ring of little steel balls. A jet engine shaft rides on the same idea. Except it carries tonnes, turns 250 times a second, and sits next to a furnace.',
    q: 'To make a spinning shaft run smoother, should its bearings be held as rigidly as possible?', opts: ['yes, rigid is smooth', 'no, let them float on a cushion'], ans: 1,
    reveal: 'Float them. Engine bearings sit in a thin film of oil, a tenth of a millimetre thick, and are deliberately allowed to wobble. Rigid mounts ring like a bell.' },
  feel: { text: 'Three toys. Push the shaft along its length. Heat it. Then, with the lever near 40%, switch the mounts between rigid and floating.', aside: 'A 1.5 m steel shaft warmed by 400 C grows about 7 mm. Fix both ends and something breaks.' },
  engine: { pose: 'bearing', callouts: ['Ball bearing: takes thrust and radial load, locates the rotor.', 'Squirrel cage: a ring of slender bars, a soft spring that centres the bearing.', 'Squeeze film: oil between two non-rotating rings; the wobble squeezes it and it soaks up energy like a hand pressed into honey.', 'Labyrinth seal: fins that never touch; high-pressure air leaks inward and keeps the oil in.'],
    facts: ['Main-shaft bearings are M50 or M50NiL tool steel, running at DN (bore in mm × rpm) around 2 million; a 150 mm bearing at 15,000 rpm is 2.25 million.', 'A typical two-spool engine has about five main bearings in two or three sumps.', 'Net axial thrust on a bearing is the small difference between a huge forward pull from the compressor and a huge rearward pull from the turbine; engineers tune air pressures on disc faces to keep the bearing lightly but always loaded.'], src: 'Harris and Kotzalas; Rolls-Royce, The Jet Engine.' },
  maths: { steps: [
    ['Bearing life (Lundberg-Palmgren), in millions of revolutions; p = 3 for balls, 10/3 for rollers. Double the load, one-eighth the life. L10 is the life 90% of bearings exceed: by definition one in ten fails earlier.', 'L_{10} = (~f{C}{P})^p', 'C 150 kN, P 6 kN: 15,625 million revolutions = 17,400 hours at 15,000 rpm. At 12 kN: 2,170 hours.', 'L10 means one bearing in ten is expected to fail before it.'],
    ['Thermal growth.', 'ΔL = α L ΔT = 12×10^{−6} × 1.5 × 400 = 7.2 mm'],
    ['Squeeze-film damper (short bearing, half film, circular centred orbit). Oil μ 0.005 Pa s, R 0.08 m, L 0.03 m, ε 0.3. Clearance is cubed: 25 microns of wear or tolerance changes everything.', 'c = ~f{π μ R L^3}{2 c_l^3 (1 − ε^2)^{3/2}}', 'c<sub>l</sub> 0.10 mm: 19,500 N s/m · 0.15 mm: 5,800 · 0.25 mm: 1,250.'],
    ['Rotor on a sprung, damped support: shaft stiffness <i>k</i>, cage <i>k<sub>s</sub></i>, damper <i>c</i>. There is a best damping: too little and the cage resonance is sharp; too much and the film locks solid, so you are back on rigid mounts.', 'k_{eq} = k ~f{k_s + i ω c}{k + k_s + i ω c},  ~f{X}{e} = ~f{r^2}{| k_{eq}/k − r^2 + 2 i ζ_0 r |}', null, 'More damping is not always calmer.'],
    ['Labyrinth leak (Martin, 1908), A = πD × clearance, K about 0.7. Doubling fins from 4 to 8 saves 27%. Halving the clearance saves 50%.', 'ṁ = K A ~f{p_0}{~r{R T_0}} ~r{~f{1 − (p_n/p_0)^2}{n − ln(p_n/p_0)}}', 'D 0.3 m, clearance 0.25 mm, 10 to 5 bar, 700 K: 1 fin 0.245 kg/s, 4 fins 0.147, 8 fins 0.108, 16 fins 0.078.']
  ], example: '<p>The damper tab of Try it uses exactly step 4 with <i>m</i> 50 kg and <i>k</i> 8.773 × 10⁶ N/m, so that rigid mounts put the critical speed at 4,000 rpm. Expect the soft cage to move the peak to about 2,310 rpm, and the best film (about 0.10 mm) to cut it 13-fold.</p>' },
  deeper: { l: 4, secs: [
    ['Squeeze-film reality', 'Cavitation and air ingestion, end seals and feed grooves, a jump (bistable) response when ε exceeds about 0.4, and why dampers are designed with test data (San Andrés). A centred film gives no stiffness of its own: that is why the squirrel cage is needed.'],
    ['Rolling-element physics', 'Hertz contact at 1-3 GPa; an elastohydrodynamic oil film thinner than a micron; ball skidding and cage dynamics at high DN; hybrid ceramic (Si₃N₄) balls; life factors beyond Lundberg-Palmgren (Zaretsky; ISO 281 a-factors).'],
    ['Seals as a system', 'Labyrinth, brush, carbon face and circumferential seals; buffer air and sump pressurisation; abradable linings and honeycomb; seal rotordynamic forces (cross-coupled stiffness, Alford) and swirl brakes; clearance control.'],
    ['Inter-shaft bearings', 'A bearing between two spools couples their dynamics: each spool now feels the other\'s unbalance at two frequencies.']
  ], reading: ['Harris and Kotzalas, <i>Rolling Bearing Analysis</i> (5th ed.)', 'Vance, Zeidan and Murphy, <i>Machinery Vibration and Rotordynamics</i> (2010), SFD chapter', 'San Andrés, <i>Modern Lubrication Theory</i>, notes 13 (squeeze film dampers), Texas A&amp;M', 'Chupp, Hendricks, Lattime and Steinetz, "Sealing in turbomachinery", J. Propulsion and Power 22 (2006)', 'Childs, <i>Turbomachinery Rotordynamics</i> (1993)', 'Zaretsky, <i>STLE Life Factors for Rolling Bearings</i>', 'Rolls-Royce, <i>The Jet Engine</i>'] },
  quiz: [
    { l: 1, q: 'Why does one end of the shaft sit on a roller bearing rather than a second ball bearing?', o: [['so the shaft can grow in length as it heats', 'Rollers let it slide; the ball bearing locates.'], ['rollers are cheaper', 'Cost is not the reason.'], ['rollers take thrust better', 'Plain rollers take almost none; that is the point.'], ['to save oil', 'Unrelated.']] },
    { l: 2, q: 'Load on a ball bearing doubles. Its L10 life becomes...', o: [['one-eighth', '(1/2)³ = 1/8.'], ['half', 'Life goes with load cubed.'], ['one-quarter', 'That would be squared.'], ['unchanged', 'Load is the main driver.']] },
    { l: 3, q: 'A squeeze-film damper\'s clearance is halved. Its damping coefficient...', o: [['rises about eight times', 'Clearance is cubed: 2³ = 8.'], ['doubles', 'Clearance is cubed in the formula.'], ['halves', 'Tighter film resists more, not less.'], ['is unchanged', 'It is the most sensitive parameter.']] },
    { l: 3, q: 'Adding more and more damping at the bearing support eventually makes vibration worse because...', o: [['the support locks up and stops moving, so it cannot dissipate energy', 'No motion, no damping work.'], ['oil overheats', 'It may, but that is not the dynamic reason.'], ['damping adds unbalance', 'It does not.'], ['the critical speed disappears', 'It moves back up to the rigid-mount value.']] }
  ]
},
/* ---------------------------------------------------------------- s8 */
{
  id: 's8', ch: 2, l: 3, name: 'Lubrication and oil system', full: 'Lubrication and oil system', every: 'Engine oil in a car', surprise: 'Oil is mostly a coolant; its hardest moment is idling down from cruise', needs: ['s7'], rpm100: 15000, pose: 'oil', time: 13, hands: false,
  hook: { pic: 'dipstick', text: 'Your car\'s oil lubricates, cools and cleans. In a jet engine the surprise is which job is biggest.',
    q: 'What is the oil mostly for?', opts: ['stopping metal touching', 'carrying heat away', 'keeping dirt out'], ans: 1,
    reveal: 'Carrying heat away. A film thinner than a hair is enough to lubricate. The other 99% of the flow is a cooling stream, taking up to about 90 kW out of the bearings and gears at take-off.' },
  feel: { text: 'Follow one drop: pushed out cold and clean, sprayed onto a bearing, flung off hot and frothy with air, sucked back, de-frothed, cooled, filtered, sent round again. About every 20 seconds.', aside: 'The pump is geared to the shaft, so flow and heat both follow the lever: about 70 kW at cruise, 90 kW at take-off. Try it turns that heat into temperatures.' },
  engine: { pose: 'oil', callouts: ['Tank (about 10-20 litres) and pressure pump.', 'Filter with bypass and a clog warning.', 'Fuel-cooled oil cooler: hot oil warms cold fuel.', 'Scavenge pumps: one per sump, each with a magnetic chip detector; then the de-aerator and breather.'],
    facts: ['Oil: synthetic ester, MIL-PRF-23699, about 5 cSt at 100 C, usable from −40 C to about 200 C.', 'Consumption: a few tenths of a litre per hour.', 'British Airways 38 (2008): ice from cold fuel clogged the fuel-oil heat exchanger face on a Trent 800; the redesign changed the exchanger (AAIB report 1/2010).', 'Qantas 32 (2010): a fatigue crack in one mis-machined oil feed pipe led to an oil fire and a turbine disc burst on a Trent 900 (ATSB AO-2010-089). The oil system is a structures problem.'], src: 'AAIB 1/2010; ATSB AO-2010-089; MIL-PRF-23699.' },
  maths: { steps: [
    ['Heat carried by the oil. 0.6 kg/s of oil warming by 75 C carries 90 kW: 45 kettles, continuously.', 'Q = ṁ c_p ΔT'],
    ['Where the heat goes: into the fuel, through an exchanger of effectiveness e.', 'Q = e C_{min} (T_{oil,hot} − T_{fuel,in}),  C = ṁ c_p'],
    ['Take-off: fuel 1.2 kg/s warms by 36 C, enough to lift −30 C fuel above freezing. Descent at idle: fuel 0.12 kg/s, heat still about 37 kW.', 'T_{oil,hot} = T_f + 100 C (take-off),  T_f + 196 C (idle descent)', null, 'The hardest moment for the oil is not take-off. It is idling down from cruise, when there is almost no fuel to dump heat into.'],
    ['Scavenge pumps are sized about three times the feed flow because they swallow an oil-air froth.', 'ṁ_{scav} ≈ 3 ṁ_{feed}', null, 'Scavenge pumps are three times bigger, for the same oil.'],
    ['Filter: warning at 1.4 bar, bypass opens at 2.0 bar. Dirty oil is better than no oil.', 'Δp = Δp_0 ~f{flow}{flow_0} ~f{1}{(1 − clog)^2}']
  ], example: '<p>Model used in Try it: speed fraction <i>n</i> from the lever; oil flow 0.6<i>n</i> kg/s; heat load 10 + 80<i>n</i><sup>2.5</sup> kW; exchanger effectiveness 0.75; oil <i>c<sub>p</sub></i> 2,000 and fuel <i>c<sub>p</sub></i> 2,100 J/kg K. Toy numbers, chosen to behave like a real system.</p>' },
  deeper: { l: 4, secs: [
    ['Sump design', 'Oil jets versus under-race feed; windage and churning heat at high DN; air-oil two-phase flow in scavenge; why sump pressurisation air must be cooler than the oil coking limit; oil fires and hidden-oil-fire certification cases.'],
    ['Heat management as a system', 'Fuel is the heat sink, so fuel thermal stability matters; variable-flow and recirculation schemes; air-cooled coolers and their drag; geared-fan heat loads (see Gearboxes).'],
    ['Oil condition monitoring', 'Spectrometric analysis, inductive online debris counters and trending: the start of engine health monitoring.'],
    ['Tribology', 'Elastohydrodynamic film thickness grows roughly with (μu)<sup>0.67</sup>; the lambda ratio compares it with surface roughness; viscosity falls with temperature and rises with pressure.']
  ], reading: ['Rolls-Royce, <i>The Jet Engine</i> (lubrication chapter)', 'Linke-Diesinger, <i>Systems of Commercial Turbofan Engines</i> (2008)', 'Hamrock, Schmid and Jacobson, <i>Fundamentals of Fluid Film Lubrication</i>', 'SAE AIR4246 (contaminants) and AS5780 (oil specification)', 'AAIB Aircraft Accident Report 1/2010', 'ATSB AO-2010-089'] },
  quiz: [
    { l: 1, q: 'The oil\'s biggest job by flow rate is...', o: [['cooling', 'About 99% of the flow is a cooling stream.'], ['lubricating', 'That needs only a trace of the flow.'], ['cleaning', 'Important, but the filter handles it from the same flow.'], ['sealing', 'Air does the sealing.']] },
    { l: 2, q: 'Why are scavenge pumps much bigger than the pressure pump?', o: [['they pump oil mixed with a lot of air', 'Froth takes up about three times the volume.'], ['they pump thicker oil', 'Returning oil is hotter and thinner.'], ['there is more oil coming back than going out', 'It is the same oil.'], ['for redundancy', 'Size is about froth.']] },
    { l: 3, q: 'During an idle descent the oil temperature climbs. Most likely reason?', o: [['fuel flow is low, so the fuel-cooled cooler has little to dump heat into', 'Low fuel flow means a small heat sink.'], ['the engine is making more heat', 'It is making less.'], ['the oil pump has failed', 'Then pressure would drop first.'], ['outside air is warmer', 'At altitude it is far below zero.']] },
    { l: 3, q: 'Metal flakes appear on one chip detector only. What does that tell you?', o: [['which sump holds the distressed bearing or gear', 'Each sump has its own return line.'], ['that the oil is old', 'Old oil does not make steel flakes.'], ['that the filter has failed', 'Detectors sit upstream of the filter, in the returns.'], ['nothing until the next overhaul', 'It is the earliest warning you get.']] }
  ]
},
/* ---------------------------------------------------------------- s9 */
{
  id: 's9', ch: 2, l: 3, name: 'Gearboxes', full: 'Gearboxes', every: 'Bicycle gears', surprise: 'Hold a different part still and the same gears give a different ratio and direction; the hard problem is 55 kettles of heat', needs: ['s7'], rpm100: 10000, pose: 'gear', time: 13, hands: false,
  hook: { pic: 'bike', text: 'On a bike your legs like one rhythm and the wheel another. Gears let both be happy. A fan likes to turn slowly. A turbine likes to turn fast. For 60 years we bolted them to the same shaft and made both unhappy.',
    q: 'Same gear set, same input. Hold a different part still and the output...', opts: ['is identical', 'changes speed', 'changes speed and direction'], ans: 2, later: true,
    reveal: 'Changes speed and direction. Hold the carrier: the ring turns backwards, 3.06 times slower. Hold the ring: the carrier turns forwards, 4.06 times slower.' },
  feel: { text: 'Small sun in the middle, five planets around it, a ring round the outside. Drive the sun. Hold the planets\' carrier still. The ring turns backwards at a third of the speed, with three times the twist.', aside: 'Watch the painted marks: the fan turns the other way.' },
  engine: { pose: 'gear', callouts: ['Fan drive gear system: in the nose, between the LP shaft and the fan.', 'Accessory gearbox: under the engine, driven from the HP shaft by a tower shaft; turns the fuel, oil and hydraulic pumps and the generator, and is how the starter turns the engine.', 'Flexible mounts so the gears never feel the engine bend.'],
    facts: ['PW1100G: star gear, ratio 3.0625 to 1, about 30,000 hp class; lets the LP turbine run fast enough to need 3 stages where the direct-drive LEAP-1A uses 7.', 'Rolls-Royce UltraFan power gearbox: planetary, about 4 to 1, tested to 64 MW (87,000 hp) in 2021.', 'Efficiency about 99.5%. That lost half percent of 22 MW is 110 kW of heat: 55 kettles inside a box the size of a car wheel. The oil system grew to carry it.'], src: 'EASA TCDS IM.E.093; Rolls-Royce releases 2017-2021.',
    surprise: 'The gearbox\'s hardest problem is heat, not strength.' },
  maths: { steps: [
    ['Teeth must fit.', 'Z_{ring} = Z_{sun} + 2 Z_{planet}'],
    ['The Willis equation links the three speeds.', '~f{ω_{sun} − ω_{carrier}}{ω_{ring} − ω_{carrier}} = −~f{Z_{ring}}{Z_{sun}}'],
    ['Star (carrier fixed, ring out): reversed. Planetary (ring fixed, carrier out): same direction. Same gears: star gives 3.06, planetary gives 4.06.', 'ω_{ring} = −ω_{sun} ~f{Z_s}{Z_r},  ω_{carrier} = ~f{ω_{sun}}{1 + Z_r / Z_s}'],
    ['Torque. 22 MW at a fan speed of 3,281 rpm is 64 kN m out, 20.9 kN m in.', 'T = ~f{P}{ω}'],
    ['Assembly: N planets fit evenly only if this is a whole number, and neighbours must not clash.', '~f{Z_s + Z_r}{N} ∈ ℤ,  (Z_s + Z_p) sin(π/N) > Z_p + 2'],
    ['Mesh frequency (star): the gearbox\'s note, watched by vibration monitors.', 'f = Z_{sun} × ~t{sun rev/s} = 32 × 167.45 = 5,358 Hz']
  ], example: '<p><b>Worked example.</b> Z 32 / 33 / 98, 5 planets: 98 = 32 + 66 (fits); 130/5 = 26 (assembles); star ratio <b class="m">3.0625</b>.</p><p><b>Why bother.</b> The fan tip-speed limit from Centrifugal stress wants about 3,000 rpm for a 2 m fan. Turbine work per stage goes with blade speed squared, so a turbine at 10,000 rpm does the job in 3 stages instead of 7.</p>' },
  deeper: { l: 4, secs: [
    ['Load sharing', 'Planets never share load perfectly. Pratt &amp; Whitney uses journal bearings and flexible (Stoeckicht-style) mounts; double-helical (herringbone) teeth balance axial forces. Tooth bending (Lewis, AGMA), contact stress (Hertz), scuffing and micropitting set the size; hunting-tooth ratios (why 3.0625 and not 3) spread wear.'],
    ['Planetary versus star', 'Ratio range, ring-gear centrifugal loads on planets in a rotating carrier, and the difficulty of feeding oil to a rotating carrier.'],
    ['Dynamics', 'Mesh stiffness variation, sidebands at carrier frequency, torsional modes of the LP system with a gearbox in it: the gearbox becomes a new source of tones.'],
    ['Accessory gearbox', 'Tower-shaft bevel gears; shear necks on accessory drives (deliberate weak links); starter-generator integration and more-electric trends.']
  ], reading: ['McCune, "Initial test results of 40,000 horsepower fan drive gear system for advanced ducted propulsion systems", AIAA 93-2146', 'Kurzke, "Fundamental differences between conventional and geared turbofans", ASME GT2009-59745', 'Dudley\'s <i>Handbook of Practical Gear Design and Manufacture</i> (Radzevich ed.)', 'AGMA 6123 (epicyclic design)', 'Rolls-Royce UltraFan power gearbox releases (2017-2021)', 'EASA TCDS IM.E.093 (PW1100G)'] },
  quiz: [
    { l: 1, q: 'Why put a gearbox between turbine and fan?', o: [['so the fan can turn slowly while the turbine turns fast', 'Both run at their happy speed.'], ['to make the fan spin faster', 'The opposite: big fans must turn slowly.'], ['to reverse thrust', 'That is the thrust reverser\'s job.'], ['to start the engine', 'The accessory gearbox does that, on the other shaft.']] },
    { l: 2, q: 'Sun 30 teeth, ring 90 teeth, carrier held still. The ring turns...', o: [['at one-third of sun speed, backwards', 'Star arrangement: ratio 90/30 = 3, reversed.'], ['at one-third, same way', 'With the carrier fixed the planets act as idlers and reverse the direction.'], ['at one-quarter', 'That is the planetary arrangement, ring held.'], ['three times faster', 'The big gear is the slow one.']] },
    { l: 3, q: 'A gearbox passes 30 MW at 99.5% efficiency. Heat to remove?', o: [['150 kW', '0.5% of 30 MW.'], ['15 kW', 'That would be 99.95%.'], ['1.5 MW', 'That would be 95%.'], ['none', 'Half a percent of a huge number is still large.']] },
    { l: 3, q: 'You want 5 planets with sun 32 and ring 98. Will they assemble evenly spaced?', o: [['yes: (32 + 98)/5 = 26, a whole number', 'Sun plus ring must divide by N.'], ['no, 98 is not divisible by 5', 'The test is on sun plus ring.'], ['no, 32 is not divisible by 5', 'Same reason.'], ['only with 4 planets', '130/4 is 32.5: four would not.']] }
  ]
},
/* ---------------------------------------------------------------- s4 */
{
  id: 's4', ch: 3, l: 4, name: 'Creep and lifing', full: 'Creep and lifing', every: 'A bookshelf sagging over the years', surprise: '15 C hotter halves the life; two minutes of take-off cost more than two hours of cruise', needs: ['s3', 'x3'], rpm100: 12500, pose: 'turbine', time: 14, hands: false,
  hook: { pic: 'shelf', text: 'A shelf full of heavy books is fine today. Come back in ten years and it has sagged. Nothing broke. The wood just slowly flowed. Hot metal does the same, and a turbine blade is very hot metal with a bus hanging off it.',
    q: 'A turbine blade runs 15 C hotter than designed, about 1.2% in absolute terms. Its creep life drops by...', opts: ['1.2%', '15%', 'half'], ans: 2,
    reveal: 'Half. Creep is brutally sensitive to temperature.' },
  feel: { text: 'Below about 40% of its melting temperature (in kelvin) metal behaves like a spring. Above it, atoms can shuffle, and a steady pull makes it stretch a little every hour, forever. Turbine blades run at up to about 85% of melting.', aside: 'Scrub the years and watch the tips creep toward the casing.' },
  engine: { pose: 'turbine', callouts: ['HP turbine blade: metal about 950-1,050 C, gas hundreds of degrees hotter (module H: cooling).', 'Tip clearance: creep growth eats it until the blade rubs.', 'Single-crystal casting: no grain boundaries for atoms to slide along.', 'Discs creep too, at the rim.'],
    facts: ['A 250 g HP turbine blade at 12,500 rpm pulls about 15 tonnes; Rolls-Royce likes to say each blade carries a double-decker bus.', 'Engines usually take off below full rated thrust (derate or flex). A few tens of degrees cooler for two minutes is the cheapest life extension in aviation.'], src: 'Rolls-Royce, The Jet Engine; airline practice.' },
  maths: { steps: [
    ['Creep rate (Norton-Arrhenius): stress matters by a power; temperature matters exponentially.', '~f{dε}{dt} = A σ^n exp(−~f{Q}{R T})'],
    ['Larson-Miller (1952): one number combines temperature and time to rupture. <i>T</i> in kelvin, <i>t<sub>r</sub></i> in hours, <i>C</i> about 20. Each stress has one <i>P</i>.', 'P = T (C + log_{10} t_r)'],
    ['Illustrative single-crystal curve used here, fitted to typical published CMSX-4-class rupture points (850 C/500 MPa, 982 C/248 MPa, 1,100 C/137 MPa). Not for design.', 'P / 1000 = 46.6 − 7.7 log_{10} σ_{MPa}'],
    ['Worked example at 200 MPa: P = 28,880. At 950 C (1,223 K) about 4,100 hours; at 965 C about 2,120 hours (half); at 1,050 C, 67 hours; at 900 C, 41,600 hours. Stress up 10% at 950 C: life down 1.8 times.', 'log_{10} t = ~f{28,880}{1,223} − 20 = 3.61'],
    ['Mixed missions (Robinson\'s life-fraction rule). One flight: 2 minutes of take-off at 1,050 C costs 4.9 × 10⁻⁴; 2 hours of cruise at 900 C costs 4.8 × 10⁻⁵.', 'D = Σ ~f{t_i}{t_{r,i}}', null, 'Two minutes of take-off age the blade ten times more than two hours of cruise.'],
    ['Lifing: creep damage + fatigue damage + oxidation, added per flight, with safety factors, give the blade\'s hours and the disc\'s cycles.', 'D_{total} = D_{creep} + D_{fatigue} + D_{ox} < 1']
  ], example: '<p>The +15 C rule falls straight out of Larson-Miller: at fixed <i>P</i>, raising <i>T</i> by 1.2% cuts log t by about 0.29, a factor of 1.9 in life.</p>' },
  deeper: { l: 4, secs: [
    ['Inside the metal', 'Three stages (primary, secondary, tertiary). Dislocation climb, diffusion (Nabarro-Herring, Coble) and grain-boundary sliding, mapped on Frost and Ashby\'s deformation-mechanism maps. Removing grain boundaries (directional solidification, then single crystals) and adding rhenium bought about 30 C per alloy generation; γ′ rafting changes the microstructure under load.'],
    ['Beyond Larson-Miller', 'Manson-Haferd, Orr-Sherby-Dorn, Monkman-Grant (minimum creep rate × rupture time = constant); continuum damage (Kachanov-Rabotnov); the theta projection.'],
    ['Interactions', 'Creep-fatigue with dwell (ASME-style damage diagrams), thermo-mechanical fatigue, oxidation and coating life as co-limiters, stress relaxation in bolts and discs.'],
    ['Lifing philosophies', '<table class="tbl"><tr><th>Philosophy</th><th>Idea</th></tr><tr><td>Safe-life</td><td>Cycles to a 0.75 mm crack, 1 in 750 (Probabilistic lifing)</td></tr><tr><td>Damage tolerance</td><td>Assume a crack; inspect before it can grow (Fracture mechanics)</td></tr><tr><td>Retirement for cause</td><td>Inspect and keep good parts longer</td></tr><tr><td>On-condition</td><td>Blades replaced when inspection finds damage</td></tr></table>']
  ], reading: ['Reed, <i>The Superalloys: Fundamentals and Applications</i> (2006)', 'Larson and Miller, "A time-temperature relationship for rupture and creep stresses", Trans. ASME 74 (1952)', 'Frost and Ashby, <i>Deformation-Mechanism Maps</i>', 'Penny and Marriott, <i>Design for Creep</i>', 'Robinson (1952)', 'Viswanathan, <i>Damage Mechanisms and Life Assessment of High-Temperature Components</i>'] },
  quiz: [
    { l: 1, q: 'Creep is...', o: [['slow, permanent stretching under steady load when hot', 'Like the sagging shelf.'], ['cracking from repeated loads', 'That is fatigue.'], ['sudden snapping from overload', 'Creep is slow.'], ['rusting', 'That is oxidation.']] },
    { l: 2, q: 'Which change costs the most creep life?', o: [['15 C hotter', 'About half the life.'], ['2% more stress', 'Life drops about 12%: real, but nowhere near half.'], ['2% more speed', 'About 4% more stress, roughly 20% less life: still far from half.'], ['a longer cruise', 'Cruise is the gentle part.']] },
    { l: 4, q: 'A material lasts 1,000 hours at 1,000 K. Using Larson-Miller with C = 20, at 1,050 K and the same stress it lasts about...', o: [['80 hours', 'P = 23,000, so log t = 23,000/1,050 − 20 = 1.90: 80 hours.'], ['500 hours', 'Too gentle: P = 23,000, so log t = 23,000/1,050 − 20 = 1.90.'], ['950 hours', 'Temperature acts exponentially.'], ['8 hours', 'Too harsh: check 10^1.90.']] },
    { l: 4, q: 'Why do airlines take off at reduced thrust when the runway allows?', o: [['a slightly cooler turbine for those two minutes saves a large share of creep and fatigue damage', 'Take-off dominates the damage per flight.'], ['it is quieter only', 'A bonus, not the main reason.'], ['the engine cannot make full thrust', 'It can.'], ['to save fuel', 'Derated take-offs burn slightly more fuel overall.']] }
  ]
},
/* ---------------------------------------------------------------- s11 */
{
  id: 's11', ch: 3, l: 4, name: 'Fracture mechanics and damage tolerance', full: 'Fracture mechanics and damage tolerance', every: 'Watching a chip in a windscreen', surprise: 'A cracked disc can be safe; better eyesight beats tougher metal', needs: ['s3'], rpm100: 15000, pose: 'discSection', time: 14, hands: false,
  hook: { pic: 'screen', text: 'A stone chips your windscreen. You do not replace the car. You watch the chip, and you know roughly how long before it becomes a crack across the glass. Engine makers do exactly this with discs, with rather better maths.',
    q: 'A disc is found to have a tiny crack. It is...', opts: ['scrap: any crack is fatal', 'possibly safe for thousands more flights, if you know its growth rate'], ans: 1,
    reveal: 'Possibly safe. Modern rules go further: they <em>assume</em> every disc has a crack from day one, just too small to detect, and prove it cannot grow to failure between inspections.' },
  feel: { text: 'A crack is lazy for most of its life and frantic at the end. If you measured it at half-life you would hardly notice it had moved.', aside: 'Press "Fly 1,000 flights" again and again. Each press leaves a beach mark.' },
  engine: { pose: 'discSection', callouts: ['Bolt holes, bore, blade slots: where stress concentrates and cracks start.', 'Rare melt defects (hard alpha in titanium) can start a crack inside the metal.', 'Inspections: fluorescent penetrant, eddy current (finds about 0.4 mm), ultrasound for buried flaws.'],
    facts: ['United 232, Sioux City 1989: a titanium fan disc burst from a crack that grew from a melt defect and was missed at inspection (NTSB AAR-90/06). It led to FAA AC 33.14-1, damage tolerance for rotors.', 'Delta 1288, Pensacola 1996: a crack from a damaged bolt-hole surface (NTSB AAR-98/01); hence AC 33.70-2 for hole features.'], src: 'NTSB AAR-90/06, AAR-98/01; FAA AC 33.14-1, AC 33.70-2.' },
  maths: { steps: [
    ['Stress intensity: how hard the crack tip is being pried open, stress times root of crack size. Y is about 0.71 for a small semi-circular surface crack, 1.12 for an edge crack.', 'K = Y σ ~r{π a}  (MPa√m)'],
    ['Fast fracture when K reaches the toughness. Ti-6Al-4V, K<sub>Ic</sub> 55, 500 MPa: a<sub>c</sub> = 7.6 mm. A crack the size of a pea sets the limit for a disc holding back hundreds of tonnes.', 'a_c = ~f{1}{π} (~f{K_{Ic}}{Y σ})^2'],
    ['Growth per cycle (Paris and Erdogan, 1963). Representative values: Ti-6Al-4V C = 1.0 × 10⁻¹¹, m = 3.0, ΔK<sub>th</sub> 4, K<sub>Ic</sub> 55; IN718 C = 4.0 × 10⁻¹², m = 3.2, ΔK<sub>th</sub> 8, K<sub>Ic</sub> 100. Illustrative, not for design.', '~f{da}{dN} = C (ΔK)^m'],
    ['Integrate from the detectable size to critical.', 'N = ~f{a_c^{1−m/2} − a_0^{1−m/2}}{C (Y Δσ ~r{π})^m (1 − m/2)}'],
    ['Ti, 500 MPa per flight, a<sub>0</sub> 0.4 mm: N = 31,000 flights. The crack reaches 1 mm only after 48% of that, 2 mm after 72%. Inspect every N/2 = 15,500 flights: two chances to catch it.', 'N = 30,960,  interval = N / 2'],
    ['Sensitivities: 10% more stress, life × 0.73. Double the toughness (55 to 110): only +15% life. Halve the detectable crack (0.4 to 0.2 mm): +54% life.', 'N ∝ Δσ^{−m}', null, 'A better inspection beats a tougher metal.'],
    ['Threshold: if ΔK is below ΔK<sub>th</sub> the crack does not grow at all. At 100 MPa a 0.4 mm crack in titanium is below threshold (it needs 1.0 mm). Some cracks are safe forever.', 'ΔK < ΔK_{th}  ⇒  ~f{da}{dN} = 0']
  ], example: '<p>Why does life barely care about toughness? Because <i>a<sub>c</sub></i> enters as <i>a<sub>c</sub></i><sup>−1/2</sup>, which is already small beside <i>a</i><sub>0</sub><sup>−1/2</sup>. The crack spends almost all of its life small.</p>' },
  deeper: { l: 4, secs: [
    ['Where K comes from', 'Griffith\'s energy balance; Irwin\'s crack-tip field σ ~ K/√(2πr); plastic zone size; plane strain versus plane stress, and why thick parts are less tough.'],
    ['Beyond Paris', 'Three regimes; R-ratio effects (Walker, Forman, the NASGRO equation); crack closure (Elber); the short-crack anomaly; dwell and environment at temperature in nickel alloys; weight functions and 3D crack shapes; residual stress from peening.'],
    ['Inspection is statistics', 'Probability of detection curves and the 90/95 flaw size; why inspection reliability is a statistics problem (Probabilistic lifing). Military ENSIP (MIL-STD-3024) versus civil AC 33.70-1.'],
    ['Elastic-plastic fracture', 'J-integral and CTOD when the plastic zone is large; and why containment is the backstop.']
  ], reading: ['Anderson, <i>Fracture Mechanics: Fundamentals and Applications</i> (4th ed.)', 'Paris and Erdogan, "A critical analysis of crack propagation laws", J. Basic Eng. 85 (1963)', 'Suresh, <i>Fatigue of Materials</i>', 'Elber (1970)', 'NASGRO reference manual', 'FAA AC 33.14-1 (2001), AC 33.70-1, AC 33.70-2', 'MIL-STD-3024 (ENSIP)', 'NTSB AAR-90/06 and AAR-98/01'] },
  quiz: [
    { l: 2, q: 'Damage tolerance means...', o: [['assuming a crack exists and proving it cannot reach critical size between inspections', 'Assume the worst, then prove it is safe.'], ['making parts that never crack', 'No such part exists.'], ['adding extra thickness everywhere', 'That is just weight.'], ['replacing parts at the first sign of wear', 'That is on-condition maintenance.']] },
    { l: 4, q: 'Stress doubles. For the same crack, the stress intensity K...', o: [['doubles', 'K is linear in stress.'], ['quadruples', 'K is linear in stress; growth rate rises about 8 times, since m is about 3.'], ['is unchanged', 'K is proportional to stress.'], ['rises by root 2', 'That is what doubling the crack length does.']] },
    { l: 4, q: 'Which gives the biggest gain in inspection interval?', o: [['halving the smallest detectable crack', '+54% life in the worked example.'], ['doubling fracture toughness', 'The crack spends very little of its life near critical size.'], ['a 5% thicker rim', 'Small stress change, modest effect.'], ['inspecting twice in the same shop visit', 'It does not change the growth time.']] },
    { l: 4, q: 'A crack\'s ΔK is below the threshold. It will...', o: [['not grow under that loading', 'Below threshold the tip is not opened enough to advance.'], ['grow slowly', 'Below threshold the growth is effectively zero.'], ['grow fast', 'That is near K_Ic.'], ['heal', 'Metals do not heal.']] }
  ]
},
/* ---------------------------------------------------------------- s6 */
{
  id: 's6', ch: 4, l: 4, name: 'Rotordynamics', full: 'Rotordynamics', every: 'A washing machine walking, then calming, on spin', surprise: 'Above the critical speed the rotor runs smoother; one gram pulls like a grown adult', needs: ['f6', 's2'], rpm100: 10000, pose: 'shaftSide', time: 16, hands: true, bands: [{ from: 3900, to: 4100, label: 'critical speed', tone: 'hot' }],
  hook: { pic: 'washer', text: 'A washing machine starting its spin: it shudders, bangs, tries to walk across the floor... then, as it gets faster, goes quiet. The towels did not rearrange themselves. So why did it calm down <em>as it sped up</em>?',
    q: 'Spin an unbalanced shaft faster and faster. Its vibration...', opts: ['keeps growing', 'peaks at one speed, then gets smaller', 'stays the same'], ans: 1,
    reveal: 'It peaks at the critical speed, then calms. Above it, the shaft swings its heavy side inward and spins around its own centre of mass. Engines live up there.' },
  feel: { text: 'The disc has a heavy spot: 3 g too heavy, here. The strobe rides with the rotor, so the bow looks frozen and you can see where the heavy spot sits relative to the bow.', aside: 'One gram out of place, 30 cm from the centre, at 15,000 rpm pulls with 740 N: a grown adult, switching direction 250 times a second.', beats: ['Slow: the heavy side pulls outward and the shaft follows it.', 'At its natural rhythm: every turn pumps the swing higher. This is the critical speed.', 'Fast: the shaft cannot keep up, so it gives in and lets the <em>mass centre</em> sit still. Smooth.'] },
  engine: { pose: 'shaftSide', callouts: ['Two (or three) rotors, each with its own critical speeds.', 'Soft, damped bearing supports put the first two critical speeds low, to be passed quickly on start-up.', 'The first <em>bending</em> critical speed is kept above the red line, typically by 20% or more.', 'Every rotor is balanced in stages, to gram-millimetres.'],
    facts: ['Cockpit vibration gauges show the once-per-rev shake of each spool.', 'Bowed-rotor starts: after shutdown, hot air rises inside the engine, the top of the shaft stays hotter and it bows by a fraction of a millimetre. Start too soon and that bow is unbalance. Some engines motor slowly for a minute or two first.'], src: 'Operator manuals; Childs (2013).',
    surprise: 'A rotor can unbalance itself by sitting still.' },
  maths: { steps: [
    ['The Jeffcott rotor (1919): one disc, mass <i>m</i>, on a springy massless shaft <i>k</i>, damping <i>c</i>, mass-centre offset <i>e</i>.', 'm r̈ + c ṙ + k r = m e ω^2 e^{i ω t}'],
    ['Critical speed. Measure how far the shaft sags under its disc and you know its critical speed.', 'ω_n = ~r{k / m},  k = ~f{48 E I}{L^3},  N_{crit} = ~f{946}{~r{sag_{mm}}} rpm'],
    ['Steady whirl radius and the lag of the bow behind the heavy spot.', '~f{A}{e} = ~f{r^2}{~r{(1 − r^2)^2 + (2 ζ r)^2}},  φ = atan2(2 ζ r, 1 − r^2)'],
    ['Three facts to read off: far below, A is about e r², tiny and in phase. At r = 1, A = e/(2ζ) and the phase is exactly 90 degrees. Far above, A tends to e and the phase to 180 degrees: the disc orbits its own mass centre.', 'A(1) = ~f{e}{2ζ},  φ(1) = 90°'],
    ['The peak sits slightly above r = 1.', 'r_{peak} = ~f{1}{~r{1 − 2ζ^2}}'],
    ['Unbalance force: 1 g at 0.3 m at 15,000 rpm is 740 N.', 'F = m_u r_u ω^2']
  ], example: '<p><b>Worked example.</b> Steel shaft 50 mm diameter, 1.0 m between bearings, 20 kg disc at mid-span. <i>I</i> = πd⁴/64 = 3.07 × 10⁻⁷ m⁴; <i>k</i> = <b class="m">2.95 × 10⁶ N/m</b>; sag <b class="m">0.067 mm</b>; critical speed <b class="m">3,660 rpm</b> (massless shaft). Adding the shaft\'s own mass (Dunkerley, with the bare shaft\'s 5,950 rpm): about <b class="m">3,120 rpm</b>. Second critical of the bare shaft: <b class="m">23,800 rpm</b>, and a disc at mid-span does not lower it at all because it sits on that mode\'s node. The exercise code reproduces these.</p>' },
  deeper: { l: 4, secs: [
    ['Real rotors', 'Many discs, flexible supports, two shafts. Methods: transfer matrices (Myklestad-Prohl) and finite-element rotor models (Nelson and McVaugh); critical-speed maps (critical speed versus support stiffness); mode shapes: bounce, rock, bending.'],
    ['Gyroscopics', 'A spinning disc resists tilting, so natural frequencies split into forward and backward whirl and change with speed. For a disc\'s wobble mode: <span class="eqi">ω² − (I<sub>p</sub>/I<sub>d</sub>) Ω ω − ω<sub>0</sub>² = 0</span>. A thin disc has I<sub>p</sub>/I<sub>d</sub> = 2, so the forward root is always above the 1× line. <span class="pq">Unbalance can never excite a thin disc\'s forward wobble mode.</span><div class="figslot" data-fig="gyro"></div>'],
    ['Instability', 'Vibration that is not at 1× and grows on its own. Damping that rotates with the shaft (shrink fits, splines) is stabilising below the critical speed and <em>destabilising</em> above it; threshold Ω = ω<sub>n</sub>(1 + c<sub>external</sub>/c<sub>internal</sub>) (Kimball 1924, Newkirk 1924). <span class="pq">Some damping makes things worse.</span> Also Alford (tip-clearance) forces, seal cross-coupling, oil whirl and whip in fluid-film bearings.'],
    ['The rest of the zoo', 'Blade-loss dynamics, windmilling imbalance, rotor-to-stator rub (bouncing, backward whirl), nonlinear squeeze-film jump, bowed-rotor thermal dynamics, whole-engine models and mounts.']
  ], reading: ['Jeffcott, "The lateral vibration of loaded shafts in the neighbourhood of a whirling speed", Phil. Mag. 37 (1919)', 'Childs, <i>Turbomachinery Rotordynamics</i> (1993) and <i>Turbomachinery Rotordynamics with Case Studies</i> (2013)', 'Vance, Zeidan and Murphy, <i>Machinery Vibration and Rotordynamics</i> (2010)', 'Friswell, Penny, Garvey and Lees, <i>Dynamics of Rotating Machines</i> (2010)', 'Genta, <i>Dynamics of Rotating Systems</i> (2005)', 'Nelson and McVaugh, J. Eng. Industry 98 (1976)', 'Ehrich (ed.), <i>Handbook of Rotordynamics</i>', 'API 684 tutorial'] },
  quiz: [
    { l: 1, q: 'A washing machine calms down at high spin speed because...', o: [['the drum starts turning about its centre of mass instead of its axle', 'Above critical, the mass centre sits still.'], ['the clothes spread out evenly', 'Sometimes, but it calms even when they do not.'], ['the motor gets stronger', 'Motor strength does not remove unbalance.'], ['friction rises', 'Friction is not what quiets it.']] },
    { l: 2, q: 'At exactly the critical speed, the phase between heavy spot and bow is...', o: [['90 degrees', 'The heavy spot leads the bow by a quarter turn.'], ['0', 'That is far below critical.'], ['180', 'That is far above.'], ['random', 'It is one of the most reliable measurements in the business.']] },
    { l: 4, q: 'A Jeffcott rotor has offset e = 20 microns and ζ = 0.05. Whirl radius at the critical speed?', o: [['200 microns', 'e / (2ζ) = 20 / 0.1.'], ['20 microns', 'That is the value far above critical.'], ['1,000 microns', 'That would need ζ = 0.01.'], ['400 microns', 'e / (2ζ) = 20 / 0.1 = 200.']] },
    { l: 4, q: 'Why keep the first bending critical speed above the maximum running speed?', o: [['bending whirl flexes the rotor itself, has little damping and cannot be calmed by the bearing dampers', 'The dampers sit near the nodes of a bending mode.'], ['it saves weight', 'It usually costs weight: stiffer shafts.'], ['rules forbid any critical speed in the range', 'Rigid-body ones are routinely passed.'], ['bending modes make noise', 'The concern is rubs and fatigue.']] }
  ]
},
/* ---------------------------------------------------------------- s10 */
{
  id: 's10', ch: 4, l: 4, name: 'Containment, bird strike and FOD', full: 'Containment, bird strike and FOD', every: 'A hammer thrower\'s cage', surprise: 'The blade leaves along the tangent, not outward; a bird is a splash, not a rock', needs: ['s2', 'x8'], rpm100: 2400, pose: 'ringCatch', time: 15, hands: false,
  hook: { pic: 'hammer', text: 'Watch a hammer thrower. When they let go, the hammer does not fly outward from the circle. It leaves along a straight line, the way it was already going. That is why the cage has its opening where it does. A fan case is that cage, with no opening allowed.',
    q: 'A blade breaks off a spinning fan. Seen from outside, it travels...', opts: ['straight out along the radius', 'in a straight line along its direction of travel (the tangent)', 'in a spiral'], ans: 1, later: true,
    reveal: 'Along the tangent. Nothing is "flung outward". The blade just stops being pulled round.' },
  feel: { text: 'Energy of that one blade: about half a megajoule. As much as a 1.5 tonne car at 90 km/h, and the case has to stop it dead.', aside: 'And the wheel it left behind is now a 97 tonne washing-machine wobble.' },
  engine: { pose: 'ringCatch', callouts: ['Containment ring: thick metal ("hardwall") or a thin shell wrapped in Kevlar that catches like a net ("softwall").', 'Trailing blades: battered, but must not release more.', 'Fuse and mounts: sized for the unbalance that follows.', 'Spinner and fan blades: must swallow birds.'],
    facts: ['The blade-off test (FAR 33.94 / CS-E 810): a blade is deliberately released at full speed with an explosive charge; the engine must contain it and not catch fire or break its mounts for at least 15 seconds.', 'Bird rules (FAR 33.76): large engines must safely shut down after one bird of up to 3.65 kg, and keep producing thrust after a flock of medium birds.', 'Contained is not the same as harmless: on Southwest 1380 (2018) the case held the blade but the inlet cowl ahead of it broke up (NTSB AAR-19/03).'], src: '14 CFR 33.94, 33.76; EASA CS-E 810; NTSB AAR-19/03.' },
  maths: { steps: [
    ['Speed of the blade\'s centre of mass. 2,400 rpm, 1.0 m: 251 m/s.', 'v = ω r_{cg}'],
    ['Energy: 15 kg gives 0.47 MJ. It goes with speed squared.', 'KE = ~f{1}{2} m v^2'],
    ['Straight-line flight from r<sub>cg</sub> to the case radius R: 0.83 m in 3.3 ms, while the wheel turns 48 degrees. Only part of the energy drives <em>into</em> the wall (41% here, 0.19 MJ); the rest skids round the case and into the following blades.', 'd = ~r{R^2 − r_{cg}^2},  share = 1 − (~f{r_{cg}}{R})^2'],
    ['What the case can absorb (toy scaling after Hagg and Sankey, 1974): punching a plug through a metal wall takes energy proportional to t². Fabric wraps stretch instead: capacity roughly proportional to wrap thickness. Constants are calibrated for illustration only.', 'E_{cap} = k_{mat} t^2'],
    ['Unbalance after release: 947 kN (97 tonnes), rotating 40 times a second. Rotordynamics tells you what that does.', 'F = m r_{cg} ω^2'],
    ['Birds: at these speeds flesh behaves like water (Wilbeck, 1978). The fan slices the bird. At 100 m/s, 24 blades, 40 rev/s: 10 cm slices. Splash pressure with v<sub>rel</sub> 247 m/s: about 29 MPa.', 'slice = ~f{V}{N_{blades} × rev/s},  p ≈ ~f{1}{2} ρ v_{rel}^2', null, 'A bird is not a rock, it is a splash. And a faster fan takes thinner slices.']
  ], example: '<p>Toy containment constants used in Try it: titanium 8.6 × 10⁻⁴ MJ/mm², aluminium 4.0 × 10⁻⁴ MJ/mm²; softwall = 5 mm aluminium shell (0.01 MJ) plus 0.009 MJ per mm of Kevlar wrap. With a 15 kg blade at 100%: titanium contains from 15.0 mm (380 kg), aluminium from 22.0 mm (352 kg), softwall from 20.4 mm of wrap (248 kg). Illustrative, not for design.</p>' },
  deeper: { l: 4, secs: [
    ['Real analysis', 'Explicit finite elements (LS-DYNA, about 10⁷ elements, sub-microsecond steps), strain-rate-dependent plasticity and failure (Johnson-Cook; tabulated MAT_224 from the FAA/NASA/George Washington University programme), composite and fabric models, and a test pyramid from coupon to gas gun to full engine.'],
    ['Why discs are not contained', 'Only blade release has to be contained. <span class="pq">No practical case can contain a disc fragment, so discs are designed never to burst</span> (Centrifugal stress, Fracture mechanics, Probabilistic lifing) and aircraft are laid out assuming an uncontained fragment (AC 20-128A).'],
    ['After the event', 'Fan-blade-off loads on mounts and wing, fuse bearings, windmilling imbalance and cockpit vibration; UA328 (2021, PW4000) and inlet and cowl integrity lessons.'],
    ['Birds and other debris', 'A Hugoniot shock then steady flow (Wilbeck); SPH and ALE bird models; gelatine substitutes; core ingestion; medium and large flocking-bird rules; hail, ice slabs, sand and runway debris (FOD); blade leading-edge blending limits.']
  ], reading: ['Hagg and Sankey, "The containment of disk burst fragments by cylindrical shells", J. Eng. Power 96 (1974)', 'Carney, Pereira, Revilock and Matheny, "Jet engine fan blade containment using an alternate geometry", Int. J. Impact Eng. 36 (2009)', 'Sinha and Dorbala, "Dynamic loads in the fan containment structure of a turbofan engine", J. Aerospace Eng. 22 (2009)', 'Wilbeck, "Impact behavior of low strength projectiles", AFML-TR-77-134 (1978)', '14 CFR 33.94 and 33.76 with AC 33.76-1', 'EASA CS-E 800 and CS-E 810 with their AMC', 'FAA AC 20-128A', 'NTSB AAR-19/03'] },
  quiz: [
    { l: 1, q: 'A released blade first travels...', o: [['in a straight line along the tangent', 'It keeps going the way it was moving.'], ['straight outward along the radius', 'Nothing pushes it outward; it simply keeps going the way it was moving.'], ['in a spiral', 'Only if something keeps pulling on it.'], ['backwards', 'It keeps its forward speed.']] },
    { l: 2, q: 'Speed rises 10%. The energy the case must absorb rises about...', o: [['21%', '1.1² = 1.21.'], ['10%', 'Energy goes with speed squared.'], ['33%', 'That would be cubed.'], ['100%', 'That needs 41% more speed.']] },
    { l: 4, q: 'Why is a Kevlar-wrapped case lighter than a metal one for the same blade?', o: [['the fabric stretches and shares the load round the whole hoop, using far more of its material', 'It catches like a net.'], ['Kevlar is harder than titanium', 'It is not; it works by stretching, not resisting.'], ['it lets the blade through gently', 'It must not let it through.'], ['metal cases are thicker by regulation', 'Rules set the outcome, not the material.']] },
    { l: 4, q: 'Engines are certified to contain a released blade but not a burst disc because...', o: [['a disc fragment carries far too much energy for any practical case, so discs are designed and lifed never to burst', 'Hence the whole of this module.'], ['discs never fail', 'They have; see Sioux City.'], ['disc fragments are small', 'A third of a disc is enormous.'], ['nobody has tried', 'It has been studied for decades.']] }
  ]
},
/* ---------------------------------------------------------------- s12 */
{
  id: 's12', ch: 5, l: 5, name: 'Probabilistic design and lifing', full: 'Probabilistic design and lifing', every: 'Light bulbs that "last 10,000 hours"', surprise: '999 of 1,000 retired discs were healthy; average inputs fail half the fleet', needs: ['s11', 'f7'], rpm100: 15000, pose: 'discFront', time: 15, hands: false,
  hook: { pic: 'bulbs', text: 'A box says the bulbs last 10,000 hours. Yours died at 3,000. Nobody lied: 10,000 is the average. For bulbs, the average is fine. For a turbine disc, the only one that matters is the weakest one in the fleet.',
    q: 'A disc design is retired at its declared safe life. A typical disc at that moment has used about how much of its own real life?', opts: ['almost all', 'about half', 'under a third'], ans: 2,
    reveal: 'Under a third. We throw away 999 healthy discs to be sure of the one that was not.' },
  feel: { text: 'Same drawing. Same factory. Same engine. Different luck. Each dot is a disc with its own invisible starting flaw, its own metal, its own stress.', aside: 'Slide the flag until fewer than one disc in a thousand is on the wrong side. That is the declared life.' },
  engine: { pose: 'discFront', callouts: ['Each disc carries a serial number and a cycle count for its whole life, tracked across engines and owners.', 'Declared life: about 1 in 1,000 chance of a small crack (US "B0.1"), or 1 in 750 at 95% confidence (UK practice).', 'Then a risk check: chance of a burst below about one in a billion per flight per part (FAA AC 33.14-1 design target risk).'],
    facts: ['Titanium melt defects (hard alpha) occur at roughly one per hundred thousand to a million kilograms of metal (order of magnitude): too rare to test for, too dangerous to ignore, so they are handled with probability.', 'DARWIN, the FAA-funded code from Southwest Research Institute, does this calculation for real discs.'], src: 'FAA AC 33.14-1; Leverant et al. (2004).' },
  maths: { steps: [
    ['Each disc\'s life is the crack-growth life with its own inputs.', 'N = f(a_0, C, Δσ)'],
    ['Inputs as distributions (toy values): starting flaw lognormal, median 0.4 mm, log-sd 0.35; Paris C lognormal, median 1.0 × 10⁻¹¹, log-sd 0.30; stress normal, mean 500 MPa, sd 5%. m = 3.0, Y = 0.71, K<sub>Ic</sub> = 55.', 'ln a_0 ~ N(ln 0.4 mm, 0.35^2)'],
    ['Monte Carlo: draw inputs, compute N, repeat. Sort. The 0.1% point is the B0.1 life.', 'B_{0.1} = N_{(0.001 n)}'],
    ['Results (200,000 samples): median 31,000 flights; mean 33,600; B10 18,200; B0.1 about 8,500; spread (sd of log₁₀ N) 0.18. Median / B0.1 = 3.6. Average inputs give 31,000: the deterministic answer is the median.', '~f{N_{50}}{B_{0.1}} ≈ 3.6', null, 'The deterministic answer is the median: half the fleet fails before it.'],
    ['How many samples? To see a 1-in-1,000 event about 100 times you need 100,000 samples. To check one in a billion by brute force you would need 10¹¹. Hence importance sampling and zone-based integration.', 'n ≈ ~f{100}{p_f}'],
    ['Levers: halving every scatter nearly doubles B0.1 (about 8,500 to 16,400 flights) without moving the median; a 30% better average metal lifts it only 30%.', 'B_{0.1} ≈ N_{50} e^{−3.09 s}', null, 'Tightening the worst tail beats improving the average.']
  ], example: '<p>Toy distributions; illustrative, not for design. The exercise <code>ex09_monte_carlo_lifing.py</code> reproduces every number with a seeded generator.</p>' },
  deeper: { l: 5, secs: [
    ['Life models', 'Lognormal versus Weibull life models; weakest-link scaling with stressed volume (why big discs are harder); confidence bounds with small samples; the UK 1-in-750 at 95% confidence method and scatter factors; Bayesian updating from fleet inspection findings.'],
    ['Probabilistic fracture mechanics', 'Anomaly distributions (exceedance curve per kg), zone-based risk integration, POD curves, inspection scheduling, and the conditional probability of failure per flight (the hazard rate, not the cumulative).'],
    ['Reliability methods', 'FORM and SORM, importance sampling, subset simulation, response surfaces and Gaussian-process surrogates over FE models, global sensitivity (Sobol indices), aleatory versus epistemic uncertainty.'],
    ['Open questions', 'Probabilistics for additive-manufactured parts (porosity populations); digital-twin individual tracking ("fly each disc on its own usage"); dwell-fatigue anomalies in titanium; validating one-in-a-billion claims that can never be tested.']
  ], reading: ['Leverant, Millwater, McClung and Enright, "A new tool for design and certification of aircraft turbine rotors", J. Eng. Gas Turbines Power 126 (2004) (DARWIN)', 'FAA AC 33.14-1 and AC 33.70-1', 'FAA report DOT/FAA/AR-00/64 (turbine rotor material design)', 'Abernethy, <i>The New Weibull Handbook</i>', 'Melchers and Beck, <i>Structural Reliability Analysis and Prediction</i>', 'Boyd-Lee, Harrison and Henderson, "Evaluation of standard life assessment procedures and life extension methodologies for fracture-critical components", Int. J. Fatigue 23 (2001)', 'UK Def Stan 00-971', 'Saltelli et al., <i>Global Sensitivity Analysis: The Primer</i>'] },
  quiz: [
    { l: 2, q: '"B0.1 life" means the life by which...', o: [['0.1% of parts (1 in 1,000) are expected to have failed', 'B for "bearing life" style percentiles.'], ['10% have failed', 'That is B10, used for bearings.'], ['the average part fails', 'That is the mean.'], ['0.1% of the life is used', 'It is a fraction of parts, not of life.']] },
    { l: 4, q: 'You compute life with every input at its average value. Roughly what share of the fleet fails before that life?', o: [['about half', 'Average inputs give the median disc.'], ['almost none', 'Average inputs give a middle-of-the-pack disc.'], ['0.1%', 'That needs the tail, not the middle.'], ['all', 'Half are better than average.']] },
    { l: 5, q: 'You need to show a failure probability of 10⁻⁹ with plain Monte Carlo. Why is that impractical?', o: [['you need on the order of 10¹¹ samples to see enough failures to estimate it', 'About 100 failures for a stable estimate.'], ['random numbers run out', 'They do not.'], ['Monte Carlo is biased', 'It is unbiased, just slow for rare events.'], ['the answer is always zero', 'You would get zero failures in a small sample, which is the problem, not the answer.']] },
    { l: 5, q: 'Which change raises B0.1 life the most in the toy model?', o: [['halving the scatter in flaw size, material and load', 'Nearly doubles B0.1.'], ['raising the average life by 10%', 'That lifts B0.1 by 10%.'], ['running more samples', 'That only sharpens the estimate.'], ['using the median instead', 'That hides the tail; it does not move it.']] }
  ]
},
/* ---------------------------------------------------------------- s13 */
{
  id: 's13', ch: 5, l: 5, name: 'Mistuning and nonlinear dynamics', full: 'Mistuning and nonlinear dynamics', every: 'A choir a hair out of tune', surprise: '1% differences make one blade work up to half as hard again; a tighter clamp damps less', needs: ['s5', 's6'], rpm100: 5000, pose: 'discFront', time: 16, hands: false,
  hook: { pic: 'choir', text: 'A choir where everyone sings exactly the same note makes one smooth sound. Now let each singer be a hair flat or sharp, far too little to hear. Strangely, the sound does not just blur. A few voices come out much louder than the rest.',
    q: '24 blades, made to within 1% of each other. Compared with a perfect set, the worst blade\'s vibration is...', opts: ['about 1% bigger', 'about the same', 'tens of percent bigger, sometimes double or more'], ans: 2,
    reveal: 'Tens of percent in this model, and factors of two or more are reported on real rotors. Perfection is fragile.' },
  feel: { text: 'In a perfect wheel, vibration energy travels freely round the ring and is shared. Tiny differences act like potholes: the wave reflects and piles up on a few blades. Physicists call it localisation.', aside: 'Now go further. The worst blade gets <em>calmer</em> again. Lots of difference isolates each blade from its neighbours\' trouble.' },
  engine: { pose: 'discFront', callouts: ['Blisks (one-piece bladed discs): light, but almost no friction damping, so mistuning matters most.', 'Under-platform dampers: small loose metal wedges flung against neighbouring blade platforms; they rub and turn vibration into heat.', 'Shrouds and snubbers: blades touching their neighbours.'],
    facts: ['Blade frequencies in one wheel typically scatter by 1-3% from machining and material variation.', 'Each blisk is "fingerprinted" by measuring every blade\'s frequency; some are deliberately built with an A-B-A-B pattern to stop flutter.'], src: 'Castanier and Pierre (2006).' },
  maths: { steps: [
    ['One blade = mass on a spring, joined to its neighbours through the disc by a weak spring <i>k<sub>c</sub></i>; <i>d<sub>j</sub></i> is blade j\'s stiffness error, <i>E</i> the engine order.', 'm ẍ_j + c ẋ_j + k(1 + d_j) x_j + k_c (2x_j − x_{j−1} − x_{j+1}) = F cos(ω t − 2π E j / N)'],
    ['Tuned (d<sub>j</sub> = 0): a travelling wave, every blade the same amplitude. Only the pattern with E nodal diameters responds.', 'ω_E^2 = ~f{k + 2 k_c (1 − cos(2π E / N))}{m},  peak = ~f{F}{c ω_E}'],
    ['Mistuned: solve the N × N complex system at each frequency. The amplification factor is the worst blade\'s peak over the tuned peak.', '(K − ω^2 M + i ω C) x = f,  AF = max ~f{|x_j|}{x_{tuned}}'],
    ['Whitehead\'s limit (1966). For 24 blades: 2.95.', 'AF ≤ ~f{1 + ~r{N}}{2}'],
    ['What sets how bad it gets: the ratio of mistuning to coupling, and damping. Weak coupling + light damping + about 1% mistuning is the danger zone.', '~f{s}{k_c} ≈ 1'],
    ['Friction dampers (Griffin 1980), harmonic balance for a spring k<sub>d</sub> in series with a slider of limit μN. Stuck if X ≤ X<sub>s</sub> = μN/k<sub>d</sub>; otherwise, with θ = arccos(1 − 2X<sub>s</sub>/X):', 'k_{eq} = ~f{k_d}{π}(θ − ~f{sin 2θ}{2}),  c_{eq} ω = ~f{4 μ N}{π X}(1 − ~f{X_s}{X})', 'Then solve X √((k + k<sub>eq</sub> − mω²)² + (cω + c<sub>eq</sub>ω)²) = F for X at each frequency (bisection on a log scale).']
  ], example: '<p>Model used in Try it: 24 blades, <i>m</i> = <i>k</i> = 1 (frequency shown as % of the blade-alone frequency), <i>c</i> = 2ζ, coupling 0.01, damping 0.003, engine order 3, and a fixed unit mistuning pattern scaled by the slider.</p>' },
  deeper: { l: 5, secs: [
    ['Cyclic symmetry and veering', 'Nodal-diameter families, and frequency-veering regions (where blade-dominated and disc-dominated families approach) as the place where mistuning sensitivity peaks. Localisation as Anderson localisation in a nearly periodic chain (Hodges 1982).'],
    ['Reduced-order models', 'Component mode synthesis; SNM (subset of nominal modes); FMM (fundamental mistuning model, Feiner and Griffin); CMM (component mode mistuning, Lim et al.); mistuning identification from tests; blade tip timing on running engines.'],
    ['Statistics of the worst blade', 'Monte Carlo over patterns, extreme-value (Weibull) fits, and why the 2.95 bound is rarely approached. <span class="pq">Intentional mistuning stabilises flutter even while it worsens forced response.</span>'],
    ['Nonlinear dynamics', 'Harmonic balance and alternating frequency-time methods; contact models (macro-slip, micro-slip, Jenkins elements, Petrov-Ewins analytical interface elements); multi-harmonic and 3D contact kinematics of dampers and shrouds; nonlinear normal modes; internal resonance; fretting wear changing the dynamics over life; geometric nonlinearity in large fan blades; aeroelastic mistuned response.'],
    ['Open problems', 'Predicting damper behaviour without tuning to test; uncertainty in contact parameters; mistuning of blisks after blend repairs; digital twins per wheel.']
  ], reading: ['Whitehead, "Effect of mistuning on the vibration of turbomachine blades induced by wakes", J. Mech. Eng. Sci. 8 (1966)', 'Ewins, "The effects of detuning upon the forced vibrations of bladed disks", J. Sound Vib. 9 (1969)', 'Hodges, "Confinement of vibration by structural irregularity", J. Sound Vib. 82 (1982)', 'Castanier and Pierre, "Modeling and analysis of mistuned bladed disk vibration: status and emerging directions", J. Propulsion and Power 22 (2006)', 'Feiner and Griffin, "A fundamental model of mistuning for a single family of modes", J. Turbomachinery 124 (2002)', 'Griffin, "Friction damping of resonant stresses in gas turbine engine airfoils", J. Eng. Power 102 (1980)', 'Petrov and Ewins, "Analytical formulation of friction interface elements for analysis of nonlinear multi-harmonic vibrations of bladed disks", J. Turbomachinery 125 (2003)', 'Krack and Gross, <i>Harmonic Balance for Nonlinear Vibration Problems</i> (2019)'] },
  quiz: [
    { l: 2, q: '"Mistuning" means...', o: [['small unintended differences between nominally identical blades', 'Machining and material scatter.'], ['blades tuned to the wrong note', 'They are near the right note; the point is they differ from each other.'], ['an unbalanced rotor', 'That is mass-centre offset, a different thing.'], ['worn bearings', 'Unrelated.']] },
    { l: 4, q: 'In a perfectly tuned wheel under a single engine order, the blades vibrate...', o: [['with equal amplitude, each lagging its neighbour: a travelling wave', 'The pattern runs round the wheel.'], ['all exactly in step', 'Only for engine order zero.'], ['only one at a time', 'That is closer to the mistuned case.'], ['randomly', 'It is perfectly ordered.']] },
    { l: 5, q: 'As mistuning grows from zero, the worst blade\'s amplification typically...', o: [['rises quickly to a peak at small mistuning, then falls', 'A little mistuning is the worst case.'], ['rises forever', 'Large mistuning decouples the blades and it drops.'], ['falls steadily', 'It rises first.'], ['does not change', 'That is the surprise: it does.']] },
    { l: 5, q: 'A friction damper clamped with a very large normal force gives little damping because...', o: [['it sticks, and without slip no energy is dissipated', 'No slip, no heat.'], ['friction disappears at high force', 'Friction force is larger, but nothing slides.'], ['it overheats', 'Not the mechanism.'], ['it adds mass', 'Negligible here.']] }
  ]
}
];
CON.forEach((c, i) => { c.i = ORDER.indexOf(c.id); C[c.id] = c; });
const CHOF = {}; CHAPTERS.forEach((ch, i) => ch.ids.forEach(id => CHOF[id] = i));
const STEPLEVEL = (c, s) => [1, 1, 2, c.l, 1, c.deeper.l, 1][s];
const TRYFOOT = {
  s1: 'Bucket swing', s2: null, s3: 'Paperclip fatigue', s5: 'Ruler tap test with a phone', s6: 'Washing machine and a coin', s7: 'Honey damper', s9: 'Bike gears'
};
const EXERCISES = [
  { f: 'ex01_centrifugal_stress.py', id: 's1', l: 2, t: 'Ring, blade and disc stress; burst speed', min: 60 },
  { f: 'ex02_fe_bar_convergence.py', id: 's2', l: 3, t: 'A spinning-bar finite element code and its convergence', min: 90 },
  { f: 'calculix/disc.inp', id: 's2', l: 3, t: 'CalculiX axisymmetric disc (deck, mesher, README)', min: 120, dir: 'calculix/README.md' },
  { f: 'ex03_goodman_miner.py', id: 's3', l: 3, t: 'S-N, Goodman and Miner', min: 45 },
  { f: 'ex04_campbell_tap_test.py', id: 's5', l: 3, t: 'FFT of a ruler tap, then a Campbell diagram', min: 75 },
  { f: 'ex07_larson_miller.py', id: 's4', l: 4, t: 'Larson-Miller life and mission damage', min: 45 },
  { f: 'ex08_paris_inspection.py', id: 's11', l: 4, t: 'Paris law and inspection intervals', min: 60 },
  { f: 'ex05_jeffcott.py', id: 's6', l: 4, t: 'Jeffcott rotor and run-up simulation', min: 75 },
  { f: 'ex06_transfer_matrix.py', id: 's6', l: 4, t: 'Myklestad-Prohl critical speeds of a real shaft', min: 120 },
  { f: 'ex09_monte_carlo_lifing.py', id: 's12', l: 5, t: 'Monte Carlo lifing with a bootstrap band', min: 90 },
  { f: 'ex10_mistuning.py', id: 's13', l: 5, t: 'Mistuned 24-blade wheel and a friction damper', min: 120 },
  { f: 'kitchen-table.md', id: null, l: 1, t: 'Six kitchen-table experiments, with safety notes', min: 30 }
];
const GLOSS = [
  ['Hoop stress', 's1', 'maths', 'Stress around the circumference of a spinning ring or disc; in a thin ring it equals ρv².'],
  ['Radial stress', 's1', 'maths', 'Stress along a radius of a disc; zero at a free bore and rim.'],
  ['Burst margin', 's1', 'try', 'Burst speed divided by maximum permitted speed; rules ask for about 1.2 or more.'],
  ['Specific strength', 's1', 'maths', 'Strength divided by density; sets the burst rim speed of a ring.'],
  ['Rim speed', 's1', 'maths', 'How fast the edge of a rotor moves, ωr. Metal runs out near 400-470 m/s.'],
  ['Cotton reel', 's1', 'engine', 'The fat-hub, thin-web shape of a real disc, putting metal where hoop stress peaks.'],
  ['Stodola disc', 's1', 'deeper', 'A disc of uniform strength with exponentially tapering thickness and no bore.'],
  ['Finite element', 's2', 'feel', 'A small, simple piece of a structure; thousands solved together approximate the whole.'],
  ['Mesh', 's2', 'engine', 'The set of elements covering a part; finer where stress changes fast.'],
  ['Convergence', 's2', 'try', 'The answer stops changing as the mesh is refined.'],
  ['Singularity', 's2', 'deeper', 'A point where the exact stress is infinite, such as a sharp re-entrant corner.'],
  ['Cyclic symmetry', 's2', 'engine', 'Modelling one sector of a wheel and letting the maths repeat it.'],
  ['Boundary condition', 's2', 'engine', 'Where a model is held and how it is loaded.'],
  ['LCF', 's3', 'feel', 'Low-cycle fatigue: a few big cycles, one per flight.'],
  ['HCF', 's3', 'feel', 'High-cycle fatigue: billions of small vibration cycles.'],
  ['S-N curve', 's3', 'maths', 'Stress amplitude against cycles to failure (Basquin).'],
  ['Goodman', 's3', 'try', 'The line on which a steady mean stress reduces allowable alternating stress.'],
  ['Endurance limit', 's3', 'maths', 'The stress amplitude a part can carry for practically infinite cycles.'],
  ['Miner', 's3', 'maths', 'Palmgren-Miner rule: add damage fractions n/N until the sum reaches one.'],
  ['Fretting', 's3', 'engine', 'Fatigue driven by tiny rubbing motion at contacts such as dovetails.'],
  ['Campbell diagram', 's5', 'try', 'Blade natural frequencies and engine-order lines against rotor speed.'],
  ['Engine order', 's5', 'feel', 'Pushes per revolution from upstream obstacles; 5 struts give 5EO.'],
  ['Natural frequency', 's5', 'maths', 'The note a structure rings at when tapped.'],
  ['Resonance', 's5', 'feel', 'Pushes arriving at the natural rhythm, so the swing builds.'],
  ['Flutter', 's5', 'deeper', 'Self-excited blade vibration fed by the airflow, not tied to an engine order.'],
  ['Nodal diameter', 's5', 'deeper', 'Lines of no motion across a vibrating disc.'],
  ['Critical speed', 's6', 'feel', 'The rotor speed that matches a natural whirl frequency.'],
  ['Whirl', 's6', 'feel', 'The bowed rotor orbiting around the bearing axis.'],
  ['Jeffcott rotor', 's6', 'maths', 'One disc on a springy massless shaft: the simplest model of rotordynamics.'],
  ['Unbalance', 's6', 'feel', 'A mass-centre offset from the spin axis; the source of once-per-rev shake.'],
  ['Heavy spot', 's6', 'feel', 'Where the extra mass sits on the rotor.'],
  ['Gyroscopic', 's6', 'deeper', 'A spinning disc resisting tilt, splitting forward and backward whirl.'],
  ['Balancing', 's6', 'try', 'Adding a correction weight opposite the heavy spot.'],
  ['Bearing', 's7', 'engine', 'Balls or rollers that let the shaft turn while carrying load.'],
  ['L10 life', 's7', 'maths', 'The life that 90% of bearings exceed.'],
  ['DN', 's7', 'engine', 'Bearing bore in mm times rpm; about 2 million for engine main bearings.'],
  ['Squeeze film', 's7', 'engine', 'An oil film between two non-rotating rings that soaks up shaft wobble.'],
  ['Squirrel cage', 's7', 'engine', 'A ring of slender bars acting as a soft spring that centres a bearing.'],
  ['Labyrinth seal', 's7', 'try', 'Fins that never touch, making leaking air trip through cavities.'],
  ['Brush seal', 's7', 'try', 'Bristles touching the rotor; leaks about a fifth as much as a labyrinth.'],
  ['Scavenge pump', 's8', 'maths', 'A pump that sucks frothy oil back from a sump.'],
  ['Chip detector', 's8', 'try', 'A magnetic plug in each scavenge line that catches steel flakes.'],
  ['Fuel-oil heat exchanger', 's8', 'engine', 'Hot oil warms cold fuel; the fuel is the heat sink.'],
  ['Breather', 's8', 'engine', 'Vents the air separated from the oil.'],
  ['Kettle', 's8', 'maths', 'About 2 kW: our unit of heat. The oil carries about 45 of them.'],
  ['Star gear', 's9', 'maths', 'Epicyclic set with the carrier held; output reverses.'],
  ['Planetary gear', 's9', 'maths', 'Epicyclic set with the ring held; output turns the same way, slower.'],
  ['Sun gear', 's9', 'feel', 'The small central gear on the input shaft.'],
  ['Mesh frequency', 's9', 'maths', 'Teeth meeting per second: the gearbox\'s note.'],
  ['Accessory gearbox', 's9', 'engine', 'Drives pumps and generator from the HP shaft.'],
  ['Creep', 's4', 'feel', 'Slow, permanent stretching under steady load when hot.'],
  ['Larson-Miller', 's4', 'maths', 'A parameter combining temperature and time to rupture: P = T(C + log t).'],
  ['Single crystal', 's4', 'engine', 'A blade cast with no grain boundaries, to resist creep.'],
  ['Derate', 's4', 'engine', 'Taking off below full rated thrust to save turbine life.'],
  ['Paris law', 's11', 'maths', 'Crack growth per cycle as a power of the stress-intensity range.'],
  ['Stress intensity', 's11', 'maths', 'K = Yσ√(πa): how hard a crack tip is pried open.'],
  ['K_Ic', 's11', 'maths', 'Fracture toughness: the K at which a crack runs.'],
  ['Damage tolerance', 's11', 'hook', 'Assume a crack exists and prove it cannot grow to failure between inspections.'],
  ['Beach marks', 's11', 'feel', 'Rings left on a fatigue fracture surface by changes in loading.'],
  ['Hard alpha', 's11', 'engine', 'A rare brittle melt defect in titanium.'],
  ['Threshold', 's11', 'maths', 'The ΔK below which a crack does not grow.'],
  ['Containment', 's10', 'engine', 'The fan case catching a released blade.'],
  ['Blade-off', 's10', 'feel', 'Deliberately releasing a blade at full speed in a certification test.'],
  ['FOD', 's10', 'deeper', 'Foreign-object damage: birds, hail, sand and runway debris.'],
  ['Softwall', 's10', 'try', 'A thin case wrapped in Kevlar that catches like a net.'],
  ['Bird strike', 's10', 'try', 'Birds sliced by the fan; at these speeds they splash like water.'],
  ['B0.1', 's12', 'maths', 'The life by which 1 in 1,000 parts is expected to have failed.'],
  ['Monte Carlo', 's12', 'maths', 'Estimating a distribution by drawing many random samples.'],
  ['POD', 's12', 'try', 'Probability of detection: the chance an inspection finds a crack of a given size.'],
  ['Safe life', 's12', 'engine', 'A declared number of cycles after which a part is retired, whatever it looks like.'],
  ['Mistuning', 's13', 'hook', 'Small unintended differences between nominally identical blades.'],
  ['Localisation', 's13', 'feel', 'Vibration energy piling up on a few blades of a mistuned wheel.'],
  ['Blisk', 's13', 'engine', 'A one-piece bladed disc.'],
  ['Under-platform damper', 's13', 'engine', 'A loose wedge that rubs between blade platforms to turn vibration into heat.'],
  ['Whitehead limit', 's13', 'maths', 'The maximum amplification from mistuning: (1 + √N)/2.'],
  ['Harmonic balance', 's13', 'maths', 'Solving nonlinear vibration by assuming a sinusoidal response.']
];
const SYM = {
  'σ': 'stress (MPa)', 'ρ': 'density (kg/m³)', 'ω': 'angular speed (rad/s)', 'r': 'radius (m); or frequency ratio ω/ωn', 'v': 'rim speed (m/s)', 'F': 'force (N)', 'E': 'Young\'s modulus (stiffness); or engine order', 'ν': 'Poisson\'s ratio', 'a': 'bore radius; or crack depth', 'b': 'outer radius', 'k': 'taper ratio; or stiffness', 'L': 'length', 'A': 'area; or amplitude; or Basquin constant', 'h': 'element length', 'u': 'displacement', 'N': 'cycles, life, or count', 'ζ': 'damping ratio', 'e': 'mass-centre offset (eccentricity)', 'φ': 'phase lag', 'Q': 'heat; or activation energy; or quality factor', 'T': 'temperature (K); or torque', 't': 'time; or thickness', 'P': 'Larson-Miller parameter; or load; or power', 'C': 'constant; or rated load', 'Y': 'crack geometry factor', 'K': 'stress intensity; or stiffness matrix', 'Δ': 'change in', 'μ': 'oil viscosity; or friction coefficient', 'c': 'damping coefficient; or clearance', 'Z': 'number of teeth', 'f': 'frequency (Hz); or nodal force', 'S': 'Southwell spin-stiffening coefficient', 'W': 'rotor speed (rev/s)', 'm': 'mass; or Paris exponent', 'n': 'engine order; or number of fins', 'D': 'damage sum; or diameter', 'X': 'vibration amplitude', 'R': 'gas constant; or case radius; or damper radius', 'p': 'pressure; or life exponent', 'ε': 'strain; or orbit ratio', 'λ': 'mode eigenvalue', 'I': 'second moment of area', 'U': 'ultimate', 'x': 'displacement of a blade', 'π': 'pi, 3.14159', 'θ': 'slip angle', 'α': 'thermal expansion coefficient', 'ṁ': 'mass flow (kg/s)', 'Σ': 'sum over all', 'i': 'imaginary unit', 'g': 'gravity', 'd': 'differential; or mistuning'
};
