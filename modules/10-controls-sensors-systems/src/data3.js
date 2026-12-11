/* ---------------- Stop 10 · k12 ---------------- */
addStop({
  id: 'k12', clock: '11:00', moment: 'Cloud, FL180', short: 'Cloud', concept: 'Anti-ice & environmental systems', level: 3, needs: ['k9'], comp: 'aiduct',
  job: 'Ice. Spend heat before it costs you a fan blade.',
  title: 'Cloud ahead. Spend heat now, or pay with a fan blade later.',
  hook: "A car's heated windscreen clears frost before you drive. My intake lip is the same idea, except the heater is air at several hundred degrees stolen from the compressor, and what I'm protecting is a fan turning 80 times a second just behind it.",
  surprise: "The worst icing isn't in the coldest air. It's between about 0 and −20 °C, where cloud droplets are still liquid though they're below freezing, and they freeze the instant they touch metal. At −40 °C the water is already ice and mostly bounces off. And stranger: engines have lost power from ice that formed deep inside the warm core, in air at −50 °C that looked clear, because tiny ice crystals partly melted on warm metal and stuck.",
  intuition: `<p>Cloud droplets can stay liquid well below 0 °C if nothing disturbs them. My intake lip disturbs them at 130 metres a second. They freeze on contact and build a rough crust. That crust spoils the airflow into the fan, and when a lump lets go it goes straight through the blades.</p>
<p>So the lip is hollow, and when the crew (or an ice detector) asks, I open a valve and fill it with hot air bled from the compressor. The skin stays warm enough that droplets stay liquid or boil off.</p>
<p>The trick is to heat <b>before</b> the ice forms. That's <i>anti</i>-icing. Melting ice that's already there (de-icing) means a slab comes off in one piece.</p>
<p>The heat isn't free: it's bleed air, the tax from the last stop. With anti-ice on I run hotter, my thrust limit drops a little, and at idle I have to speed up to supply enough heat.</p>
<p>The fan blades themselves aren't heated. They throw ice off by spinning. On the ground in freezing fog the crew runs the engine up now and then to shed it.</p>`,
  bench: 'ice', benchTitle: 'Through the cloud',
  chips: [
    ['lip', 'Hollow lip', 'The D-duct: a hollow ring inside the intake\'s nose that hot air fills and swirls round.'],
    ['aiduct', 'Anti-ice valve and duct', 'Compressor air, several hundred degrees, piped forward.'],
    ['fan', 'Fan blades', 'Not heated. Spin sheds the ice. In freezing conditions on the ground, procedures call for a periodic run-up: for example, about 70% fan speed for half a minute every half hour on some engines.'],
    ['sT12', 'Inlet temperature probe', 'Electrically heated, or it would ice over and lie to me.'],
    ['prsov', 'Cabin air packs', 'The same bleed air, cooled by squeezing it more, dumping the heat, then letting it expand through a little turbine until it\'s near freezing. A refrigerator with air as the refrigerant. Cabin pressure is held at the equivalent of about 1,800 to 2,400 m altitude.']
  ],
  maths: {
    steps: [
      ['How much water hits the lip.', EQ('<var>ṁ</var><sub>w</sub> = LWC · <var>V</var> · <var>A</var> · <var>E</var>', 'm dot w equals liquid water content times V times A times E'), 'LWC is the liquid water content of the cloud, V the speed, A the lip\'s catch area, E the fraction of droplets that actually hit.'],
      ['How fast it builds if it all freezes.', EQ(Fr('d<var>h</var>', 'd<var>t</var>') + ' = ' + Fr('<var>ṁ</var><sub>w</sub>', '<var>ρ</var><sub>ice</sub> <var>A</var><sub>ice</sub>'), 'd h by d t equals m dot w over rho ice times A ice'), 'Ice is about 900 kg/m³; the area it spreads over sets the thickness.'],
      ['Heat to stop it: warm the water and boil it off, and make up what the cold airflow carries away.', EQ('<var>Q</var> = <var>ṁ</var><sub>w</sub> [<var>c</var><sub>w</sub> (<var>T</var><sub>s</sub> − <var>T</var><sub>air</sub>) + <var>L</var><sub>v</sub>] + <var>h</var> <var>A</var><sub>s</sub> (<var>T</var><sub>s</sub> − <var>T</var><sub>aw</sub>)', 'Q equals m dot w times c w times T s minus T air plus L v, plus h A s times T s minus T aw'), 'Boiling water off (L_v, 2,500 kJ/kg) is by far the biggest term.'],
      ['Heat available from bleed.', EQ('<var>Q</var> = <var>ṁ</var><sub>b</sub> <var>c</var><sub>p</sub> (<var>T</var><sub>b</sub> − <var>T</var><sub>out</sub>)', 'Q equals bleed flow times c p times T bleed minus T out'), 'At idle both the flow and its temperature fall. That\'s the problem.']
    ],
    worked: [
      '<code>LWC = 0.5 g/m³</code>, <code>V = 130 m/s</code>, <code>A = 0.25 m²</code>, <code>E = 0.6</code>: <code>ṁ_w = 0.0005 × 130 × 0.25 × 0.6 = 0.0098 kg/s</code>: a tablespoon every second and a half.',
      'Left alone at −10 °C: <code>0.0098 / (900 × 0.5) = 2.2×10⁻⁵ m/s</code>: 1.3 mm a minute, 2 cm in a 15-minute cloud.',
      'To evaporate it from a 40 °C skin: <code>0.0098 × (4.19 × 50 + 2500) = 26.5 kW</code>, plus about 21 kW carried off by the cold airflow (<code>0.45 kW/K × 47 K</code>): about 48 kW.',
      'Bleed: <code>0.25 kg/s × 1.005 × (450 − 150) = 75 kW</code> in climb. Enough. At idle: 10 kW. Not enough. That\'s why I raise idle when anti-ice is on.'
    ]
  },
  tries: [
    { id: 'late', tier: 'basic', title: 'Fly four minutes through cloud at −10 °C, 0.5 g/m³, without anti-ice. Then switch it on.', how: 'Press "Fly 2 minutes" twice, then switch Anti-ice on and wait.', done: 'Late is worse than early. Heat first, cloud second.' },
    { id: 'sweep', tier: 'basic', title: 'Sweep the temperature. Where does ice start, where is it fastest, where does it stop?', how: 'Sweep the temperature slider, then on the "Ice vs temp" tab mark the three points (within 4 °C).', done: 'Starts a few degrees below zero, fastest from about −8 °C down to −30 °C, gone by −40 °C.' },
    { id: 'descent', tier: 'challenge', title: 'Idle descent through cloud at −8 °C, 0.6 g/m³, anti-ice on. Keep the lip clean.', how: 'Engine power is under More to try: compare Idle descent, Idle raised and Climb.', done: 'The honest answer is that at very low power you can\'t fully protect. So I raise idle, and procedures limit time at low power in icing.' },
    { id: 'crystals', tier: 'challenge', title: 'Ice crystals at altitude: keep core ice below 6 for 2 minutes at idle descent.', how: 'Under More to try, press "Ice crystals at altitude". Use "Open bleed doors" wisely.', done: 'That bleed-door logic is the real software fix that followed the ice-crystal events.' }
  ],
  deeper: `<ul><li><i>Ice-crystal icing.</i> Since the 1990s more than a hundred engine power-loss events have been linked to flight through high concentrations of ice crystals near big tropical storm systems, at altitudes and temperatures where classic icing can't happen. Crystals partly melt on warm compressor surfaces and build up; shed ice causes surge, flame-out or damage. Responses included changed bleed-door scheduling in control software and new certification conditions (14 CFR Part 33 Appendix D; Part 25 Appendix O for large droplets).</li>
<li><i>Running-wet against fully evaporative design</i>, runback ice, and electro-thermal systems (the 787 heats its wing leading edges electrically).</li>
<li><i>Certification:</i> 14 CFR 33.68 / CS-E 780 (induction system icing), Appendix C to Part 25 (the classic envelope of droplet size, water content and temperature), ice-slab ingestion tests (33.77).</li>
<li><i>Detection and modelling:</i> ice detectors (a vibrating probe whose frequency drops as ice loads it), ice-accretion codes (NASA LEWICE and GlennICE), and the collection-efficiency calculation behind our "E = 0.6".</li>
<li><i>Environmental control:</i> the air cycle machine (bootstrap cycle), ozone converters, cabin pressure schedules; electric compressors on bleedless aircraft.</li></ul>`,
  read: 'J. G. Mason, J. W. Strapp &amp; P. Chow, "The ice particle threat to engines in flight", AIAA 2006-206; FAA AC 20-147A (turbojet, turboprop and turbofan engine induction system icing and ice ingestion); SAE guidance on ice, rain, fog and frost protection; Moir &amp; Seabridge, environmental control chapter; B. L. Messinger, "Equilibrium temperature of an unheated icing surface as a function of air speed", <i>J. Aeronaut. Sci.</i> 20 (1953).',
  sources: 'Ice-crystal power-loss events, more than 100 since the 1990s: Mason, Strapp &amp; Chow, AIAA 2006-206. Fan run-up procedures vary by engine and operator. The heat balance and catch efficiency are our model\'s, illustrative.',
  quiz: [
    { q: 'Engine anti-ice heat comes from...', a: 2, o: [
      ['electric heaters', 'On some newer aircraft parts are electric, and probes are; the big intake lip on most engines uses bleed air.'],
      ['the exhaust', 'The exhaust is behind the engine; ducting it forward would be heavy and hot.'],
      ['hot air bled from the compressor', 'Yes.'],
      ['hot oil', 'Oil does warm a few small parts on some engines, such as the spinner or struts, but not the lip.']] },
    { q: 'Icing is usually worst at...', a: 1, o: [
      ['−50 °C', 'There the water is already ice and mostly bounces off (except the crystal case).'],
      ['a few degrees to about 20 degrees below zero, where droplets are liquid but supercooled', 'Yes.'],
      ['+5 °C', 'Too warm: droplets run off as water.'],
      ['any temperature equally', 'It depends strongly on temperature.']] },
    { q: 'Anti-ice should be switched on...', a: 1, o: [
      ['once ice is visible', 'Then you\'re de-icing, and a slab comes off in one piece.'],
      ['before entering icing conditions', 'Yes. Heat first, cloud second.'],
      ['only on the ground', 'It matters most in flight.'],
      ['after landing', 'Too late to help.']] },
    { q: 'Why does switching anti-ice on raise idle speed?', a: 1, o: [
      ['To warm the cabin', 'The cabin has its own supply.'],
      ["At low power there isn't enough hot bleed air to supply the heat needed", 'Yes: 10 kW at idle against about 48 kW needed.'],
      ['To shed fan ice', 'Run-ups shed fan ice; that\'s a separate procedure.'],
      ['Regulations only', 'The physics demands it.']] },
    { q: 'Ice-crystal icing surprised engineers because...', a: 1, o: [
      ['crystals are heavier', 'Weight isn\'t the surprise.'],
      ['it happens in very cold air that holds no liquid water, on warm surfaces inside the engine', 'Yes.'],
      ['it melts the lip', 'The lip stays clean in that case.'],
      ['it only affects propellers', 'It affects turbofan cores.']] }
  ],
  cando: 'Estimate ice build-up and the heat to prevent it, and explain what anti-ice costs the engine.',
  ex: []
});

/* ---------------- Stop 11 · k7 ---------------- */
addStop({
  id: 'k7', clock: '42:00', moment: 'Cruise, FL370', short: 'Cruise', concept: 'Vibration & oil debris monitoring', level: 4, needs: ['k6', 's6'], comp: 'sVib1',
  job: 'Listen. Something is out of balance.',
  title: 'Cruise. Quiet. Listen: something is out of balance.',
  hook: "A doctor's stethoscope doesn't see your heart. It hears one rhythm among all the body's noise and knows what a healthy one sounds like. I listen to my shafts the same way. And I check the oil for crumbs.",
  surprise: "The heavy side of a spinning rotor is usually not where the rotor bulges outward. Above a certain speed it's on the opposite side. So you can't find a heavy blade by looking for where it shakes hardest. And the sensor that gives the earliest warning of a failing bearing isn't the vibration pickup. It's a magnet in the oil, hundreds of hours ahead.",
  intuition: `<p>That bird at 1,500 ft took a small piece out of one fan blade. Twenty grams. The fan now has a heavy side, and a heavy side on a wheel turning 77 times a second pulls the whole engine round in a tiny circle, 77 times a second. You know this one: it's a washing machine on spin with the towels on one side.</p>
<p>A crystal pickup near the front bearing feels every shake on the engine: both shafts, the gearbox, the airflow, the airframe. It's a mess. But I know exactly how fast each shaft is turning, from the speed sensors. So I listen only at that exact rhythm and ignore everything else. That's a <b>tracking filter</b>, and it turns a roar into two clean numbers per shaft: how big, and at what angle round the wheel.</p>
<p>With size and angle, a mechanic can bolt a small weight at the right place on the spinner and cancel it. That's trim balancing.</p>
<p>Bearings and gears give a different warning. Long before they shake, they shed tiny flakes of steel into the oil. A magnet in the oil return line collects them. More flakes, bigger flakes: trouble coming.</p>`,
  bench: 'vib', benchTitle: 'Listen',
  chips: [
    ['sVib1', 'Front bearing pickup', 'A crystal accelerometer on the front bearing housing. It feels everything; I listen selectively.'],
    ['sVib2', 'Rear frame pickup', 'The second ear, closer to the turbine end.'],
    ['sN1', 'Once-per-turn marker', 'The odd tooth from Stop 1. It tells me where the shaft is in its turn, so I can give the vibration an angle.'],
    ['fan', 'Spinner balance holes', 'A ring of threaded holes on the spinner where a mechanic screws in small weights.'],
    ['chip', 'Magnetic chip detector', 'A magnet in the oil return line. Fuzz is normal; bright flakes are not.'],
    ['oil', 'Oil return line', 'Each bearing chamber has its own return, so where the chips are tells you which bearing.']
  ],
  maths: {
    steps: [
      ['Unbalance force grows with speed squared.', EQ('<var>F</var> = <var>m</var> <var>e</var> <var>ω</var><sup>2</sup> = <var>u</var> <var>ω</var><sup>2</sup>', 'F equals m e omega squared equals u omega squared'), 'u = m r is the unbalance, in g·cm or kg·m.'],
      ['How the rotor answers (the Jeffcott rotor; ' + xl('s6') + ').', EQ('<var>A</var> = ' + Fr('(<var>u</var>/<var>M</var>) <var>r</var><sup>2</sup>', Rt('(1 − <var>r</var><sup>2</sup>)<sup>2</sup> + (2<var>ζ</var><var>r</var>)<sup>2</sup>')) + ', &nbsp; <var>φ</var> = atan ' + Fr('2<var>ζ</var><var>r</var>', '1 − <var>r</var><sup>2</sup>') + ', &nbsp; <var>r</var> = <var>ω</var>/<var>ω</var><sub>crit</sub>', 'A equals u over M times r squared over root of one minus r squared all squared plus two zeta r squared; phi equals atan of two zeta r over one minus r squared'), 'Far above critical, A tends to u/M and φ to 180°: the heavy spot hides on the inside.'],
      ['Picking out one rhythm. Multiply the signal by a sine and a cosine at the shaft frequency and average: everything not at that frequency averages to zero.', EQ('<var>I</var> = ' + Fr('2', '<var>T</var>') + '∫ <var>x</var> cos <var>ωt</var> d<var>t</var>, &nbsp; <var>Q</var> = ' + Fr('2', '<var>T</var>') + '∫ <var>x</var> sin <var>ωt</var> d<var>t</var>', 'I equals two over T integral of x cos omega t; Q equals two over T integral of x sin omega t'), 'Amplitude √(I² + Q²), angle atan2(Q, I).'],
      ['The spectrum: the discrete Fourier transform.', EQ('<var>X</var><sub>k</sub> = Σ <var>x</var><sub>n</sub> <var>e</var><sup>−2π<var>i</var> <var>kn</var>/<var>N</var></sup>, &nbsp; Δ<var>f</var> = <var>f</var><sub>s</sub>/<var>N</var>', 'X k equals the sum of x n e to the minus two pi i k n over N; frequency resolution equals f s over N'), 'Highest visible frequency f_s / 2.'],
      ['Balancing with a trial weight.', EQ('<var>α</var> = ' + Fr('<var>V</var><sub>1</sub> − <var>V</var><sub>0</sub>', '<var>W</var><sub>t</sub>') + ', &nbsp; <var>W</var><sub>c</sub> = −' + Fr('<var>V</var><sub>0</sub>', '<var>α</var>'), 'alpha equals V1 minus V0 over W t; W c equals minus V0 over alpha'), 'All complex numbers: size and angle together.']
    ],
    worked: [
      '20 g lost at 0.6 m radius: <code>u = 0.020 × 0.6 = 0.012 kg·m</code> (1,200 g·cm).',
      'Fan at 4,600 rpm: <code>ω = 4600 × 2π/60 = 482 rad/s</code>. <code>F = 0.012 × 482² ≈ 2,790 N</code>: the weight of about 280 kg, swinging round 77 times a second, from a nick you could cover with a coin.',
      'Resolution: <code>2048 / 1024 = 2 Hz</code>; the fan line at 76.7 Hz lands between bins 38 and 39, which is why we use a window.'
    ]
  },
  tries: [
    { id: 'peak', tier: 'basic', title: "Find the fan's once-per-turn peak in the mess, then switch the tracking filter on.", how: 'Spectrum tab. Tap the fan peak on the spectrum, then switch the filter on.', done: 'One clean number out of a roar.' },
    { id: 'crit', tier: 'basic', title: 'Sweep the speed and find the critical speed.', how: 'Spectrum tab. Find where the fan peak swells and its angle swings through 90°, then press "Mark critical speed" (within 100 rpm).', done: 'About 2,900 rpm. Fly through it, never park on it.' },
    { id: 'heavy', tier: 'basic', title: 'Predict first: where is the heavy spot?', how: '"Balance it" tab, step 1, then tap the fan where you think the heavy spot is.', done: 'Above its critical speed a rotor spins about its centre of mass, so the heavy side sits on the inside of the whirl. That\'s why we never guess.' },
    { id: 'bal', tier: 'challenge', title: 'Balance it to under 0.5 units.', how: '"Balance it" tab: measure, trial weight, work out the fix, fit it.', done: 'One trial run, and the fan is quiet.' },
    { id: 'oil', tier: 'challenge', title: 'Judge the oil.', how: '"The oil" tab: fly 25 hours at a time; decide when to remove the engine.', done: 'Well judged. The oil spoke long before the vibration did.' }
  ],
  deeper: `<ul><li><i>Bearing diagnostics.</i> A defect on a race produces impacts at characteristic frequencies (ball pass outer/inner, set by geometry and speed) that modulate a high-frequency resonance; envelope analysis (band-pass, rectify, spectrum) reveals them. Hard on engines because the paths to the sensor are long and the background is loud.</li>
<li><i>Order tracking</i> resamples the signal at equal shaft angles so speed changes don't smear the spectrum.</li>
<li><i>Inductive oil debris sensors</i> count and size each ferrous and non-ferrous particle in the full oil flow, in flight; cumulative mass against time gives a far smoother trend than plug inspections.</li>
<li><i>Blade health:</i> tip-timing (measuring each blade's arrival time at casing probes) detects blade vibration and cracks without contact.</li>
<li><i>Aliasing:</i> the fan's blade-passing tone (18 × 77 Hz ≈ 1.4 kHz) lies above half our sampling rate; without an analogue filter before sampling it would fold down and appear as a false low-frequency peak.</li>
<li><i>From detection to prognosis:</i> turning trends into "remaining useful life" with uncertainty. Exercise 7 does this with NASA's C-MAPSS data.</li></ul>`,
  read: 'R. B. Randall, <i>Vibration-based Condition Monitoring</i> (Wiley, 2nd ed. 2021); J. M. Vance, F. Y. Zeidan &amp; B. Murphy, <i>Machinery Vibration and Rotordynamics</i> (Wiley, 2010); A. J. Volponi, "Gas turbine engine health management: past, present, and future trends", <i>J. Eng. Gas Turbines Power</i> 136 (2014) 051201; SAE aerospace guides to engine vibration monitoring and lubrication-system monitoring.',
  sources: 'The 4.0-unit line is a typical advisory level on some aircraft; levels are aircraft-specific. Critical speed, damping and vibration scaling are our model\'s, illustrative.',
  quiz: [
    { q: 'A tracking filter...', a: 1, o: [
      ['removes all vibration', 'It removes nothing from the engine; it only listens selectively.'],
      ["measures vibration only at a shaft's own rotation frequency, using the speed signal", 'Yes. Like hearing your own name across a noisy room.'],
      ['filters the oil', 'That\'s the chip detector\'s job.'],
      ['tracks the aircraft', 'It tracks shaft speed.']] },
    { q: 'Double the shaft speed, same unbalance. The unbalance force...', a: 1, o: [
      ['doubles', 'Force goes with ω², not ω.'],
      ['quadruples', 'Yes: F = u ω².'],
      ['is unchanged', 'Speed matters, squared.'],
      ['halves', 'It grows.']] },
    { q: "Well above its critical speed, a rotor's heavy spot is...", a: 2, o: [
      ['where it bulges outward', 'Only well below critical.'],
      ['90° ahead', "That's at the critical speed itself."],
      ['nearly opposite the bulge', 'Yes. The rotor spins about its centre of mass.'],
      ['impossible to locate', 'A trial weight finds it.']] },
    { q: 'Why add a trial weight instead of calculating the fix from the first measurement?', a: 1, o: [
      ['Tradition', 'It\'s necessity.'],
      ["The size and angle of the engine's response to a unit unbalance are unknown until you measure them", 'Yes: the trial weight measures α.'],
      ['To warm the bearings', 'No.'],
      ['The first reading is always wrong', 'It\'s right; it just isn\'t enough on its own.']] },
    { q: 'Bright flat flakes appear on the plug and vibration is normal.', a: 1, o: [
      ['Ignore: vibration is the better sensor', 'Vibration speaks last, near the end.'],
      ['Take it seriously: bearing fatigue sheds debris long before it shakes', 'Yes.'],
      ['Add oil', 'Oil quantity isn\'t the issue.'],
      ['Balance the fan', 'Flakes come from bearings or gears, not unbalance.']] }
  ],
  cando: 'Read a spectrum, extract a once-per-turn vector, balance a rotor with one trial run, and judge an oil-debris trend.',
  ex: ['ex05', 'ex07']
});

/* ---------------- Stop 12 · k11 ---------------- */
addStop({
  id: 'k11', clock: '1:38:00', moment: 'Descent', short: 'Descent', concept: 'Certified software & hardware', level: 4, needs: ['k3'], comp: 'eec',
  job: 'Why should 180 people trust your code?',
  title: 'Descent. A fair question: why should 180 people trust my code?',
  hook: "Imagine homework where every sentence must point to the question it answers, every question must have a sentence, a second person re-checks all of it, and you keep the receipts for forty years. That's how my software is written.",
  surprise: "The strictest software standard in aviation doesn't tell engineers how to write code, and it never claims the code has no bugs. Testing can't prove that: an engine control has more possible states than there are atoms in the engine. What the standard demands instead is evidence: that every requirement became code, that every line of code exists because of a requirement, and that both were checked by someone who didn't write them.",
  intuition: `<p>At Stop 8 you found my real weakness. Wires break at random; two channels cover that. But a mistake in my logic is in both channels at once. No amount of spare hardware helps.</p>
<p>So the defence against design errors isn't redundancy. It's process: a disciplined way of building and checking that makes mistakes hard to make and hard to miss. For software it's a document called DO-178C. For complex chips, DO-254.</p>
<p>It starts by asking: if this function went wrong, how bad could it be? Five answers, from "catastrophic" down to "no effect", give five assurance levels, A to E. Fuel control and overspeed protection are Level A.</p>
<p>Then, for Level A, 71 objectives. The flavour:</p>
<ul><li>Every requirement is written down, reviewed, and traced to the code that implements it and the tests that check it.</li>
<li>Every piece of code traces back to a requirement. Code with no reason to exist is a defect, even if it works.</li>
<li>Tests come from the requirements, not from reading the code.</li>
<li>Then you measure how much of the code those tests exercised. For Level A, every condition in every decision must be shown to matter on its own.</li>
<li>The people who verify aren't the people who wrote it.</li></ul>
<p>It's slow, and it's most of the cost. It's also a large part of why engine control software has the safety record it has.</p>`,
  bench: 'cert', benchTitle: 'Sign the release',
  chips: [
    ['eec', 'Processor boards', 'Deliberately modest chips: well understood beats fast.'],
    ['eec', 'Independent overspeed protection', 'A separate circuit that can shut fuel off without asking my main software.'],
    ['eec', 'Data-loading plug', "Each engine's own calibration and rating data. It's part of what's certified."]
  ],
  maths: {
    steps: [
      ['Severity sets the allowed probability (per flight hour, for the aircraft-level failure condition).', EQ('catastrophic 10<sup>−9</sup> · hazardous 10<sup>−7</sup> · major 10<sup>−5</sup> · minor 10<sup>−3</sup>', 'catastrophic ten to the minus nine, hazardous ten to the minus seven, major ten to the minus five, minor ten to the minus three'), 'Each step down in severity allows a hundred times more often.'],
      ["You can't test your way to 10⁻⁹.", EQ('hours needed ≈ ' + Fr('1', '<var>λ</var>') + ' = 10<sup>9</sup> h ≈ 114,000 years', 'hours needed is about one over lambda, ten to the nine hours, about 114 thousand years'), 'So the argument for software is about process and evidence, not statistics.'],
      ['Coverage counting.', EQ('exhaustive: 2<sup><var>N</var></sup> &nbsp; vs &nbsp; MC/DC: ≥ <var>N</var> + 1', 'exhaustive testing needs two to the N cases; MC/DC needs at least N plus one'), 'For a decision with N independent conditions.']
    ],
    worked: [
      'World airliner fleet: about 25,000 aircraft flying about 3,500 h a year each: roughly 10⁸ flight hours a year. A 10⁻⁹-per-hour event would then be expected about once a decade across the whole fleet, per catastrophic failure condition.',
      '<code>cut_fuel</code> below: N = 3, so 4 tests against 8. A real mode-logic decision with 12 conditions: 13 against 4,096.'
    ]
  },
  tries: [
    { id: 'classify', tier: 'basic', title: 'Round 1: How bad if it fails?', how: 'One function at a time: tap its level, A to E.', done: 'Severity, not size or language, sets the level.' },
    { id: 'trace', tier: 'basic', title: 'Round 3: Trace it.', how: 'Find the three orphans, then the data file.', done: 'Data counts too.' },
    { id: 'cover', tier: 'challenge', title: 'Round 2: Cover it, with the fewest tests, then catch the planted bug.', how: 'Light all three meters with 4 tests.', done: 'Four tests instead of eight. For a decision with 20 conditions: 21 instead of 1,048,576.' },
    { id: 'abcd', tier: 'challenge', title: 'PhD extra: write an MC/DC set for (A AND B) OR (C AND D).', how: 'Under More to try, switch on the PhD decision. Same meters, four conditions. Minimum is 5.', done: 'Five rows. N + 1 again.' }
  ],
  deeper: `<ul><li><i>A real one.</i> In May 2015 an Airbus A400M crashed after take-off from Seville on a test flight. Investigators found that calibration data for the engines' torque measurement had been wiped from three engines' control units during software installation; the engines then did not respond correctly to the thrust levers. The code did what it was written to do. The data it needed was missing. That is why configuration data is treated as seriously as code (DO-178C calls these "parameter data items").</li>
<li><i>The family of standards:</i> SAE ARP4754A/B (aircraft and system development), ARP4761 (safety assessment), RTCA DO-178C (software) with supplements DO-331 (model-based development), DO-332 (object-oriented), DO-333 (formal methods), DO-330 (tool qualification); DO-254 (complex electronic hardware such as FPGAs); DO-160 (environmental tests). FAA AC 20-115D recognises DO-178C; AC 33.28-3 covers engine controls.</li>
<li><i>Model-based development.</i> Control laws are designed as block diagrams and code is generated automatically; the generator must be qualified or its output verified.</li>
<li><i>Compilers and object code.</i> At Level A, where the compiler produces object code not directly traceable to source, that too must be verified.</li>
<li><i>Formal methods and abstract interpretation</i> can prove the absence of whole classes of error (overflow, division by zero) for all inputs, something testing never can.</li>
<li><i>Multi-core processors and machine learning</i> are the open problems: interference between cores breaks timing analysis; learned functions have no requirements to trace to in the classic sense (see EASA's AI concept papers).</li></ul>`,
  read: 'RTCA DO-178C (2011) and DO-254 (2000); L. Rierson, <i>Developing Safety-Critical Software: A Practical Guide for Aviation Software and DO-178C Compliance</i> (CRC Press, 2013); K. J. Hayhurst et al., <i>A Practical Tutorial on Modified Condition/Decision Coverage</i>, NASA/TM-2001-210876; N. Leveson, <i>Engineering a Safer World</i> (MIT Press, 2011; free online) for the systems view.',
  sources: 'DO-178C objectives A 71 (30 with independence), B 69 (18), C 62 (5), D 26 (2): RTCA DO-178C Annex A. Failure-condition probabilities: FAA AC 25.1309-1A / EASA AMC 25.1309. A400M, 9 May 2015: published summaries of the Spanish military investigation and Airbus statements.',
  quiz: [
    { q: 'A software assurance level is set by...', a: 1, o: [
      ['how big the program is', 'A tiny program can be Level A.'],
      ['how severe the consequences of its failure could be', 'Yes.'],
      ['the programming language', 'The standard doesn\'t pick languages.'],
      ['the processor', 'Hardware has its own standard (DO-254).']] },
    { q: 'DO-178C Level A proves the software has no bugs.', a: 1, o: [
      ['True', "It never claims that. Testing can't prove the absence of bugs."],
      ['False: it requires evidence of a rigorous, traceable, independently checked process', 'Yes.']] },
    { q: 'Code that works but traces to no requirement is...', a: 2, o: [
      ['a bonus', 'Unexplained code is a hazard.'],
      ['harmless', 'Nobody asked for it, so nobody checked what it might do.'],
      ['a finding: it must be removed or justified', 'Yes.'],
      ['allowed at Level A only', 'Level A is the strictest about it.']] },
    { q: "Why isn't a second identical channel a defence against software errors?", a: 1, o: [
      ['It is', 'Not against design errors.'],
      ['Both channels run the same software and would make the same mistake at the same moment', 'Yes.'],
      ['Channel B has no software', 'Both run the same software.'],
      ['Software never fails', 'It fails by design error, not by wearing out.']] },
    { q: 'MC/DC for a decision with 6 conditions needs at least...', a: 1, o: [
      ['6', 'One more than the number of conditions.'],
      ['7', 'Yes: N + 1.'],
      ['12', 'That\'s 2N, more than needed.'],
      ['64 tests', 'That\'s exhaustive, 2⁶.']] }
  ],
  cando: 'Assign a plausible assurance level, build an MC/DC test set for a decision, and audit a requirements-code-test trace.',
  ex: []
});

/* ---------------- Stop 13 · k10 ---------------- */
addStop({
  id: 'k10', clock: '2:05:00', clockLong: '2:05:00 and 5,000 flights later', moment: 'Shutdown, and 5,000 flights later', short: 'Shutdown', concept: 'Model-based & robust control', level: 5, needs: ['k2', 'f3'], comp: 'eec',
  job: 'Know yourself: carry a model of the engine in your head.',
  title: 'Shutdown. Now the deepest trick: carry a model of yourself in your head.',
  hook: 'A good thermostat learns your house. It knows that on a cold morning the heating must start 40 minutes early, and if the house warms slower than expected, it suspects an open window. It has a picture of the house in its head and keeps checking the picture against reality.',
  surprise: "My most valuable sensors don't exist. Thrust, surge margin and turbine entry temperature are the things I actually care about, and none can be measured in flight. A model running beside the engine can estimate all three. And a warning from the theory: the mathematically 'optimal' controller can be arbitrarily fragile. The paper that proved it has a three-word abstract: 'There are none.'",
  intuition: `<p>All flight I've controlled things I can measure because they stand in for things I can't. Fan speed for thrust. A fuel/pressure ratio for surge margin. Exhaust temperature for turbine temperature. Each stand-in needs a safety margin, because the link between the stand-in and the real thing drifts as the engine wears.</p>
<p>Suppose instead I carried a small simulation of this engine and ran it in step with the real one. Same fuel in, same conditions. If the real engine's readings drift from the simulation's, the difference is information. A filter nudges the simulation's "health" knobs (compressor efficiency, turbine efficiency, flow capacities) until the two agree again.</p>
<p>Now the simulation is a twin of <b>this</b> engine, today, with its wear and its bird damage. I can ask the twin things I can't ask the engine: what's your thrust? How far from surge? I can control those directly, with smaller margins. I can check each sensor against what the twin expects. And I can watch the health knobs drift across thousands of flights and say when this engine will need the workshop.</p>
<p>The nudging rule is called a Kalman filter. Its whole character is one balance: how much do I trust my model, against how much do I trust my sensors?</p>`,
  bench: 'twin', benchTitle: 'The twin',
  chips: [
    ['eec', 'Where the twin lives', 'The FADEC boards: the same processor, a few hundred lines of model.'],
    ['sEGT', 'What feeds it', 'The sensors of Stop 1: speeds, pressures, temperatures, and my own fuel command.'],
    ['eec', 'What it gives back', 'Estimated thrust, margins and temperatures; a vote on each sensor; a health report for the airline.']
  ],
  maths: {
    steps: [
      ['State-space form (' + xl('f3') + ').', EQ('<var>x</var><sub>k+1</sub> = <var>F</var> <var>x</var><sub>k</sub> + <var>B</var> <var>u</var><sub>k</sub> + <var>w</var>, &nbsp; <var>z</var><sub>k</sub> = <var>H</var> <var>x</var><sub>k</sub> + <var>D</var> <var>u</var><sub>k</sub> + <var>v</var>', 'x k plus one equals F x k plus B u k plus w; z k equals H x k plus D u k plus v'), 'w ~ N(0, Q) is how much the engine can wander; v ~ N(0, R) is sensor noise.'],
      ['Predict, then correct.', EQ('<var>P</var><sup>−</sup> = <var>F P F</var><sup>T</sup> + <var>Q</var> · <var>K</var> = <var>P</var><sup>−</sup><var>H</var><sup>T</sup>(<var>H P</var><sup>−</sup><var>H</var><sup>T</sup> + <var>R</var>)<sup>−1</sup> · <var>x</var> = <var>x</var><sup>−</sup> + <var>K</var>(<var>z</var> − <var>H x</var><sup>−</sup> − <var>D u</var>) · <var>P</var> = (<var>I</var> − <var>K H</var>) <var>P</var><sup>−</sup>', 'P minus equals F P F transpose plus Q; K equals P minus H transpose times the inverse of H P minus H transpose plus R; x equals x minus plus K times the innovation; P equals I minus K H times P minus'), 'K is a dial between 0 (ignore the sensors) and H⁻¹ (ignore the model). The filter sets it from the two uncertainties.'],
      ['Scalar case, to see it. For a slowly wandering quantity measured directly:', EQ('<var>P</var><sup>−</sup> = <var>P</var> + <var>q</var>, &nbsp; <var>K</var> = ' + Fr('<var>P</var><sup>−</sup>', '<var>P</var><sup>−</sup> + <var>r</var>') + ', &nbsp; steady: <var>P</var><sup>−</sup> = ' + Fr('<var>q</var> + ' + Rt('<var>q</var><sup>2</sup> + 4<var>qr</var>'), '2'), 'P minus equals P plus q; K equals P minus over P minus plus r; at steady state P minus equals q plus root of q squared plus four q r, over two'), 'The ratio q/r is the whole personality of the filter.'],
      ['Observability.', EQ('<var>O</var> = [<var>H</var>; <var>HF</var>; <var>HF</var><sup>2</sup>; …], full rank needed', 'O equals H, H F, H F squared and so on, stacked; it needs full rank'), 'You can recover the state from the outputs only if O has full rank. With 10 health knobs and 7 sensors it doesn\'t: the problem is under-determined. Practical filters estimate a smaller set of "tuners" chosen to capture as much as possible of what matters.'],
      ['From estimating to controlling.', EQ('<var>S</var> = (<var>I</var> + <var>GK</var>)<sup>−1</sup>, &nbsp; <var>T</var> = <var>GK</var>(<var>I</var> + <var>GK</var>)<sup>−1</sup>', 'S equals the inverse of I plus G K; T equals G K times the inverse of I plus G K'), 'LQG = Kalman filter + optimal state feedback (LQR). Each alone has excellent guaranteed margins. Together, none are guaranteed. Robust design asks instead: what\'s the worst the model could be wrong, and is the loop still stable and good enough? Shape S and T with weights and minimise the worst-case gain (H∞).']
    ],
    worked: [
      'Scalar filter, <code>q = 0.01</code>, <code>r = 1</code>. <code>P⁻ = (0.01 + √(0.0001 + 0.04))/2 = 0.105</code>. <code>K = 0.105/1.105 = 0.095</code>. Each new reading moves my estimate 9.5% of the way towards it. That\'s a memory of about 1/K ≈ 10 readings.',
      'Make q a hundred times larger: <code>P⁻ = 0.62</code>, <code>K = 0.38</code>: a memory of under three readings. Quicker, noisier.',
      'Our engine, h = −2% under speed control: fuel rises by <code>0.8 × 2 = 1.6</code> units; <code>EGT = 12 × 1.6 + 9 × 2 = +37 °C</code>. A 2% loss of turbine efficiency has cost 37 °C of margin (illustrative numbers).'
    ]
  },
  tries: [
    { id: 'bird', tier: 'basic', title: 'Bird scenario. Catch the change within 4 s with jitter under ±0.03%.', how: '"Guess" tab. Move "How fast can the engine change?" and press Run. It starts sluggish on purpose.', done: 'The sweet spot: quick enough to catch the bird, calm enough not to twitch.' },
    { id: 'wear', tier: 'challenge', title: 'Slow wear. Now which setting is best?', how: 'Switch to Slow wear and compare settings.', done: 'The calmest setting that still keeps up: fast settings only add twitch. The right filter depends on what you expect to happen.' },
    { id: 'obs', tier: 'challenge', title: 'Tired turbine or lying thermometer?', how: '"Liar?" tab: predict whether the filter can separate bias from wear without the speed sensor; then run it with the sensor on and off.', done: 'One thermometer can\'t tell wear from bias. You need a second, different view.' },
    { id: 'fleet', tier: 'challenge', title: 'Five thousand flights.', how: '"Fleet" tab: choose a threshold and wash interval that avoid any exceedance while not removing the engine more than 200 flights early.', done: 'That is prognostics: a forecast with honest error bars.' }
  ],
  deeper: `<ul><li><i>The famous abstract.</i> J. C. Doyle, "Guaranteed margins for LQG regulators", <i>IEEE Trans. Automatic Control</i> 23 (1978) 756-757. Abstract: "There are none." It launched robust control.</li>
<li><i>Engines were the test case.</i> The F100 Multivariable Control Synthesis programme (1970s) applied LQR to a real turbofan; H∞ and gain-scheduled/linear-parameter-varying designs followed; none has displaced scheduled PI with min-max selection in civil service, largely because of certification and the need to explain every behaviour.</li>
<li><i>Model-based engine control and performance-seeking control:</i> using the twin to control thrust and margins directly, and to re-optimise schedules in flight for the engine as it actually is.</li>
<li><i>The tuner problem:</i> choosing which combination of health parameters to estimate when there are fewer sensors than unknowns (optimal tuner selection minimises the error in the quantities you care about).</li>
<li><i>Constraints:</i> model predictive control handles limits explicitly instead of through min-max logic; real-time guarantees are the obstacle.</li>
<li><i>Open questions:</i> certifying adaptive and learning-based controllers; estimators that stay valid through transients and sensor faults; hybrid-electric engines with more actuators than a human can schedule by hand; distributed control architectures; prognostics with honest uncertainty.</li></ul>`,
  read: 'D. Simon, <i>Optimal State Estimation: Kalman, H∞, and Nonlinear Approaches</i> (Wiley, 2006); S. Skogestad &amp; I. Postlethwaite, <i>Multivariable Feedback Control</i> (2nd ed., Wiley, 2005); H. Richter, <i>Advanced Control of Turbofan Engines</i> (Springer, 2012); Jaw &amp; Mattingly ch. 7 to 9; S. Garg, "Aircraft turbine engine control research at NASA Glenn Research Center", NASA/TM-2013-217821; J. S. Litt et al., "A survey of intelligent control and health management technologies for aircraft propulsion systems", NASA/TM-2005-213622; D. L. Simon &amp; S. Garg, "Optimal tuner selection for Kalman filter-based aircraft engine performance estimation", <i>J. Eng. Gas Turbines Power</i> 132 (2010) 031601; A. Saxena, K. Goebel, D. Simon &amp; N. Eklund, "Damage propagation modeling for aircraft engine run-to-failure simulation", PHM 2008 (the C-MAPSS data set).',
  sources: 'Doyle\'s abstract "There are none.": IEEE TAC 23(4), 1978. The estimator coefficients, noise levels and fleet trend are our model\'s, illustrative.',
  quiz: [
    { q: 'An on-board model lets the control estimate...', a: 1, o: [
      ['only what sensors already measure', 'It can estimate what no sensor sees.'],
      ["quantities that can't be measured, like thrust and surge margin", 'Yes.'],
      ['fuel price', 'Not that.'],
      ['nothing useful', 'It gives thrust, margins and a health report.']] },
    { q: "Raising the filter's process noise for health (believing the engine can change quickly) makes the estimate...", a: 1, o: [
      ['slower and smoother', 'That\'s lowering it.'],
      ['faster and noisier', 'Yes. Shorter memory.'],
      ['biased', 'It stays unbiased; it just trusts new data more.'],
      ['unchanged', 'It changes the gain K.']] },
    { q: "With only an EGT sensor, the filter can't separate turbine wear from sensor bias because...", a: 1, o: [
      ['the filter is badly tuned', 'No tuning fixes it.'],
      ["both produce the same change in the one thing measured: the pair isn't observable", 'Yes.'],
      ['EGT is too noisy', 'Even perfect EGT couldn\'t separate them.'],
      ['wear is too slow', 'Speed isn\'t the issue.']] },
    { q: "Why can't a filter estimate 10 health parameters from 7 sensors?", a: 1, o: [
      ['Not enough processor power', 'It\'s maths, not speed.'],
      ['Fewer independent equations than unknowns: many combinations fit the data equally well', 'Yes.'],
      ['The sensors are too slow', 'Slowness isn\'t the issue.'],
      ['It can, easily', 'It can\'t without more information.']] },
    { q: '"LQG has no guaranteed margins" means...', a: 1, o: [
      ['LQG never works', 'It often works well; it just isn\'t guaranteed.'],
      ['optimal for the assumed model can still be arbitrarily sensitive to model error, so robustness must be checked or designed in', 'Yes.'],
      ['Kalman filters are unstable', 'The filter alone is fine.'],
      ["margins don't matter", 'They matter a lot.']] }
  ],
  cando: 'Write and tune a Kalman filter for a health parameter, test observability, and explain what model-based control buys and what makes it hard to certify.',
  ex: ['ex06', 'ex07']
});

/* ---------------- glossary (7.2) ---------------- */
const GLOSS = [
  ['AGB', 'Accessory gearbox', 'The box of gears on the engine that drives pumps and generators.'],
  ['APU', 'Auxiliary power unit', 'The small engine in the tail that supplies air and electricity on the ground.'],
  ['bleed air', 'Bleed air', 'Compressed air tapped from the compressor.'],
  ['bypass valve', 'Bypass valve', 'Spills spare fuel back to the pump.'],
  ['CCDL', 'Cross-channel data link', 'How my two halves compare notes.'],
  ['channel', 'Channel', 'One of my two complete computers.'],
  ['corrected speed', 'Corrected speed', 'Rpm adjusted for inlet temperature: the speed the blades "feel".'],
  ['DAL', 'Design assurance level', 'A to E, set by how bad a failure could be.'],
  ['DO-178C', 'DO-178C', 'The software assurance standard for airborne systems.'],
  ['DO-254', 'DO-254', 'The same idea for complex chips.'],
  ['EEC', 'Electronic engine control', 'The box. With its sensors and valves it makes the FADEC.'],
  ['EGT margin', 'EGT margin', 'How far below the limit the engine runs at full power; it shrinks with wear.'],
  ['EGT', 'Exhaust gas temperature', 'Measured part-way down the turbine; my stand-in for the hottest gas.'],
  ['EHSV', 'Electro-hydraulic servo valve', 'My power steering.'],
  ['EPR', 'Engine pressure ratio', 'Exhaust pressure over inlet pressure, a stand-in for thrust.'],
  ['FADEC', 'Full authority digital engine control', 'The computer that runs the engine, with no mechanical back-up behind it. Me.'],
  ['flame-out', 'Flame-out', 'The fire goes out.'],
  ['flat rating', 'Flat rating', 'Same thrust every day up to a corner temperature.'],
  ['FMV', 'Fuel metering valve', 'The hole whose size I set.'],
  ['FOHE', 'Fuel-oil heat exchanger', 'Fuel cools the oil; oil warms the fuel.'],
  ['gain', 'Gain', 'How hard a controller reacts to an error.'],
  ['HMU', 'Hydromechanical unit (also FMU)', 'The block holding the metering and bypass valves.'],
  ['HP', 'High-pressure spool', 'The core shaft: HP compressor and HP turbine. LP is the fan shaft.'],
  ['hung start', 'Hung start', 'A start stuck below idle, getting hotter.'],
  ['hot start', 'Hot start', 'Too hot during start.'],
  ['IDG', 'Integrated drive generator', 'The aircraft generator on the gearbox, with its own constant-speed drive.'],
  ['innovation', 'Innovation', 'The surprise in a new measurement: what I saw minus what I expected.'],
  ['Kalman filter', 'Kalman filter', 'The rule for blending a model and measurements.'],
  ['LOTC', 'Loss of thrust control', 'The event my whole architecture exists to make rare.'],
  ['LVDT', 'Linear variable differential transformer', 'A position sensor: a transformer with a sliding core.'],
  ['MC/DC', 'Modified condition/decision coverage', 'Tests showing each condition in a decision changes the outcome on its own.'],
  ['N1', 'Fan speed', 'In % of a reference speed (5,175 rpm on the CFM56-7B).'],
  ['N2', 'Core speed', 'In % of a reference speed (14,460 rpm on the CFM56-7B).'],
  ['observability', 'Observability', 'Whether the measurements can reveal the state.'],
  ['PID', 'Proportional, integral, derivative', 'The three classic ways to react to an error.'],
  ['PMA', 'Permanent magnet alternator', 'My own generator.'],
  ['PS3', 'Compressor delivery pressure', 'Static pressure at the compressor exit (also P3).'],
  ['RTD', 'Resistance temperature detector', 'A wire whose resistance rises with temperature.'],
  ['ratio unit', 'Ratio unit (RU)', 'Fuel flow divided by compressor pressure.'],
  ['surge margin', 'Surge margin', 'How far the compressor runs from surge.'],
  ['surge', 'Surge', 'Airflow through the compressor breaks down and reverses.'],
  ['T12', 'Fan inlet temperature', 'Measured in the intake.'],
  ['T25', 'HP compressor inlet temperature', 'Between the booster and the core compressor.'],
  ['T3', 'Compressor exit temperature', 'Air temperature leaving the compressor, entering the combustor.'],
  ['T4', 'Turbine entry temperature', 'The hottest gas, never measured directly.'],
  ['thermocouple', 'Thermocouple', 'Two metals joined; makes a voltage from a temperature difference.'],
  ['TLA', 'Thrust lever angle', 'Also TRA, thrust resolver angle.'],
  ['TLD', 'Time-limited dispatch', 'Flying on with a known fault for a limited time.'],
  ['tracking filter', 'Tracking filter', "Listens only at a shaft's own frequency."],
  ['VBV', 'Variable bleed valve', 'The doors between the booster and the core.'],
  ['VSV', 'Variable stator vane', 'Front compressor vanes I can turn.'],
  ['windup', 'Windup', 'An integrator that kept counting while the actuator was stuck at a limit.']
];

/* ---------------- analogies (7.1) ---------------- */
const ANALOGIES = [
  ['A sensor', 'A meat thermometer and a tyre gauge', 1], ['Thermocouple voltage comes from a temperature difference', 'You only feel a draught when two rooms are at different temperatures', 1],
  ['Sensor lag', 'A bathroom scale that takes a moment to settle', 1], ['Averaging probes round a ring', 'Asking eight people round a campfire how warm they are, and missing the one sitting in the smoke', 1],
  ['Speed pickup', 'A card clicking in bicycle spokes: count the clicks', 1], ['Fuel pump plus bypass', 'A heart that always pumps plenty while small valves take what each organ needs', 2],
  ['Metering valve at constant pressure drop', 'A tap on a water tower: steady pressure behind it, so the flow depends only on how far you open it', 2], ['Fuel-oil heat exchanger', 'Warming your hands on a mug: the tea cools, your hands warm, both wanted that', 2],
  ['Starting', 'A lawnmower cord: spin it first, then it catches', 3], ['Hot start', 'A barbecue lit with too little draught: all flare, no airflow', 3], ['Bowed rotor', 'A sausage left on one side of the grill: it curls', 3],
  ['Feedback', 'Adjusting a shower by hand', 4], ['Delay in a loop', 'A hotel shower with a long pipe: you over-correct both ways', 4], ['Integral action', 'A patient friend who keeps nudging until it\'s exactly right', 4],
  ['Integrator windup', 'Pushing a stuck door harder and harder, then falling through when it gives', 4], ['Gain scheduling', 'Steering gently on the motorway and briskly in a car park', 4],
  ['Calibration', 'Checking a kitchen scale with a bag of sugar', 5], ['Acceleration limiter', 'A waiter with a full tray: hurries, never runs', 6],
  ['Lowest-wins, highest-wins', 'Several cautious passengers each saying "no faster than this", and you obey the most cautious', 6], ['Flat rating and EGT margin', 'A speed limiter set below what the car could do, so it lasts', 6],
  ['Surge', 'Blowing too hard into a thin straw: it chokes and coughs back', 6], ['Variable stator vanes', 'Venetian blinds', 7], ['Compressor mismatch at low speed', 'Ten motorway lanes meeting a two-lane tunnel', 7],
  ['Bleed doors', 'An overflow slot on a sink', 7], ['Servo valve', 'Power steering: a small effort directs a big one', 7], ['Dual channel', 'Two pilots; and the person with two watches', 8],
  ['Range and rate checks', '"That can\'t be right" and "it can\'t have changed that fast"', 8], ['Common-mode failure', 'Two alarm clocks plugged into the same socket in a power cut', 8],
  ['Bleed air and power offtake', "A car's air-con sapping the engine on a hill", 9], ['Idle sensitivity to load', 'A cyclist asked to carry a bag: nothing downhill, everything on a steep climb', 9],
  ['Anti-ice', 'A heated windscreen, switched on before the frost', 10], ['Supercooled droplets', 'A bottle of water from the freezer that turns to slush when you tap it', 10], ['Air cycle cooling', 'A spray can going cold as it empties', 10],
  ['Unbalance', 'A washing machine walking on spin', 11], ['Tracking filter', 'Hearing your own name across a noisy room', 11], ['Trial-weight balancing', 'Adding a coin to a wobbly ceiling fan blade and seeing if it gets better or worse', 11],
  ['Chip detector', "Finding metal filings in a car's oil at a service", 11], ['Assurance levels', 'Checking a text message once; checking a will many times', 12],
  ['Traceability', 'A recipe where every ingredient is used and every step has a reason', 12], ['MC/DC', 'Checking that each switch in a hallway really controls the light on its own', 12],
  ['On-board model', 'A thermostat that has learned your house', 13], ['Kalman gain', 'Deciding how much to trust the sat-nav against your own eyes', 13],
  ['Observability', "You can't tell from the bathroom scale alone whether you gained weight or the scale drifted", 13], ['Robustness', 'A bridge built for lorries heavier than any expected', 13]
];

/* ---------------- exercises (8) ---------------- */
const EXERCISES = [
  { id: 'ex01', file: 'ex01_spool_pid.py', title: 'Tune the idle governor', level: 2, time: '60 min', need: 'Python with numpy, scipy, matplotlib', stop: 'k1',
    find: 'Read τ from a step, sweep Kp, find the ultimate gain two ways, add anti-windup, and build a three-point gain schedule.',
    sol: 'The solution prints a table of overshoot and settling time for each design against the values on the Stop 4 bench: P-only leftover 1/(1+Kp), ultimate gain about 27 at idle and 5.5 at take-off, windup overshoot about 33% falling to about 2.5% with clamping.' },
  { id: 'ex02', file: 'ex02_schedules.py', title: 'Slam without surge', level: 3, time: '75 min', need: 'Python with numpy, scipy, matplotlib', stop: 'k2',
    find: 'Plot the fuel/P3 map, write the min-max selector, optimise a five-point acceleration schedule against a worn engine, and compare it with N-dot control.',
    sol: 'Expected numbers are the table in the module: 7.0 s from ground idle at 1.38, 4.1 s from flight idle, a worn engine surging at 1.38 and not at 1.25.' },
  { id: 'ex03', file: 'ex03_fuel_metering.py', title: 'Size the hole', level: 2, time: '30 min', need: 'Python with numpy, matplotlib', stop: 'k4',
    find: 'Orifice areas for idle, cruise and take-off; the bypass loop and the heat in the fuel across a flight; the pump size the windmill relight demands.',
    sol: 'About 6.6 mm² at idle and 72 mm² at take-off. The fuel is hottest in the idle descent (about 97 °C from a −10 °C tank), not at take-off, because so little flow carries the heat away. The windmill relight with a worn pump needs about 26 cm³ per turn, so at cruise about 80% of the pump\'s flow goes round the loop.' },
  { id: 'ex04', file: 'ex04_start.py', title: 'The start window', level: 2, time: '45 min', need: 'Python with numpy, scipy, matplotlib', stop: 'k8',
    find: 'Torque curves, maximum motoring and self-sustaining speeds, peak EGT against fuel-on speed, the start window on bad days, and an abort state machine.',
    sol: 'Motoring settles near 28% N2; self-sustaining near 37%; peak EGT rises from about 555 °C (fuel at 25%) to about 760 °C (fuel at 12%). The start window runs from about 13% to 28% N2 and shrinks from both ends on a hot, high day or with weak starter air.' },
  { id: 'ex05', file: 'ex05_vibration_fft.py', title: 'Listen to a rotor', level: 4, time: '75 min', need: 'Python with numpy, scipy, matplotlib', stop: 'k7',
    find: 'Leakage and windows, a synchronous tracking filter, a run-up Bode plot, trial-weight balancing, envelope analysis and aliasing.',
    sol: 'The critical speed comes out at 2,900 rpm with damping ratio about 0.08 from the half-power method; balancing leaves a residual well under 0.5 units.' },
  { id: 'ex06', file: 'ex06_kalman_health.py', title: 'Build the twin', level: 5, time: '90 min', need: 'Python with numpy, scipy, matplotlib', stop: 'k10',
    find: 'A five-line Kalman filter, the detection-time versus jitter trade-off, observability rank with and without the speed sensor, and innovation tests.',
    sol: 'Detection about 9 s, 3.3 s and 1.4 s at q_h = 10⁻⁵, 10⁻⁴ and 10⁻³; rank 3 with the speed sensor and 2 without.' },
  { id: 'ex07', file: 'ex07_cmapss_health.py', title: 'When will this engine need the workshop?', level: 4, time: '120 min', need: 'Python with numpy, matplotlib; NASA C-MAPSS data or the synthetic generator', stop: 'k7',
    find: 'Real run-to-failure data: a health index from principal components, Kalman smoothing, and a remaining-useful-life model scored the PHM08 way.',
    sol: 'A simple linear model on FD001 typically lands at an RMSE of roughly 20 cycles; the solution prints the number your run actually produced.' },
  { id: 'ex08', file: 'ex08_bleed_offtake.py', title: "The aircraft's cut", level: 3, time: '30 min', need: 'Python with numpy, matplotlib', stop: 'k9',
    find: 'Fuel cost of bleed against an electric cabin over a two-hour flight, including scoop drag, and an idle surge-margin budget drawn as a waterfall.',
    sol: 'At cruise the bleed cabin costs about 1.5% fuel against about 0.8% for an electric one once the scoops\' drag is counted: about twice, or some 60 kg on a two-hour flight. At idle the bill turns round: the more-electric aircraft falls to about 3 points of surge margin and must raise idle.' },
  { id: 'rig', file: 'rig/README.md', title: 'The rig: a real thermocouple and pressure sensor on an Arduino', level: 2, time: '3 to 4 h', need: 'About £35 / US$45 of parts; hair dryer; adult help for a heat gun', stop: 'k13',
    find: 'Noise floor, two-point calibration, time constants, an EGT-style rake, lead compensation, Boyle\'s law, and a closed heater loop.',
    sol: 'The worked analysis runs on the bundled sample log: calibration, time constants (bare bead in boiling water about 0.1 to 0.3 s; in a hair-dryer jet 1 to 3 s; a 3 mm sheath in air 15 to 40 s, typical) and the Boyle\'s-law fit.' }
];
const EXBY = {}; EXERCISES.forEach(e => EXBY[e.id] = e);
const STOPBY = {}; STOPS.forEach(s => STOPBY[s.id] = s);
