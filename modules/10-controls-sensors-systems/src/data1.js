/* ================================================================
   0 DATA: the flight plan, copy for all 13 stops, glossary,
   analogies, exercises. Copy is the spec's final text.
   ================================================================ */
const LEVELS = ['', 'Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD'];
const LEVEL_LONG = ['', 'Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD / research'];
const XNAME = { f1: 'Algebra, trigonometry & units', f3: 'Vectors & linear algebra', f4: 'Ordinary differential equations', f9: 'Scientific programming in Python', a2: 'Anatomy of a gas turbine', c4: 'Specific thrust & TSFC', m4: 'Compressor maps, stall & surge', s6: 'Rotordynamics' };
const REPO = 'https://github.com/moiz-lakkadkutta/jet-engine-academy';
const MOD = 'modules/10-controls-sensors-systems';
const IN_REPO = /\/modules\/10-controls-sensors-systems\//.test(location.pathname);
const TREE = IN_REPO ? '../../knowledge-tree/index.html' : REPO + '/tree/main/knowledge-tree';
const EX_TREE = REPO + '/tree/main/' + MOD + '/exercises';
const EX_BLOB = REPO + '/blob/main/' + MOD + '/exercises/';
/* equation helpers: fraction, square root, block equation with spoken label */
const Fr = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
const Rt = x => `<span class="sqrt"><span class="rs">√</span><span class="rx">${x}</span></span>`;
const EQ = (html, say) => `<div class="eq" role="math" aria-label="${esc(say)}">${html}</div>`;
const xl = id => `<a class="xl" href="${TREE}${IN_REPO ? '#c=' + id : ''}"${IN_REPO ? '' : ' target="_blank" rel="noopener"'}>${esc(XNAME[id] || id)}</a>`;

const STOPS = [];
const addStop = o => { o.i = STOPS.length; STOPS.push(o); };

/* ---------------- Stop 1 · k6 ---------------- */
addStop({
  id: 'k6', clock: '-14:00', moment: 'Power-up at the gate', short: 'Power-up', concept: 'Engine sensors', level: 2, needs: ['f1'], comp: 'eec',
  job: 'Wake up. What can you feel?',
  title: 'Power‑up. Wake up and feel the engine.',
  hook: 'You know dinner is done because of a meat thermometer, and that your tyre is soft because of a pressure gauge. I have about forty of those, and no eyes.',
  surprise: 'The temperature I care about most is the one I never measure. The gas leaving the burner is at about 1,400 to 1,700 °C: hotter than the melting point of the metal around it. No probe survives there for long. So I measure further back, where the gas has cooled to about 900 °C, and work out the rest.',
  intuition: `<p>I can't see flame. I can't hear a bang. Everything I know about this engine arrives as a tiny voltage down a wire. So before anything else, let's meet my four senses.</p>
<p><b>Hot.</b> Two different metal wires joined at the tip. Heat one end and a small voltage appears: about 41 millionths of a volt for every degree. That's a thermocouple. It needs no power, has no moving parts, and survives 1,000 °C.</p>
<p><b>Squeezed.</b> A thin metal skin that bulges when pressure pushes on it. Glue a hair-fine resistor to the skin and its resistance changes as it stretches.</p>
<p><b>Spinning.</b> A toothed wheel on the shaft and a magnet with a coil beside it. Each tooth that passes gives one electrical blip. Count blips, know the speed. Nothing touches anything.</p>
<p><b>Shaking and wearing.</b> A crystal that makes a voltage when squeezed (for vibration), and a magnet in the oil that catches metal crumbs. We'll use those at cruise.</p>`,
  bench: 'senses', benchTitle: 'Four senses',
  chips: [
    ['sT12', 'Inlet temperature (T12)', 'A platinum wire in the intake. Its resistance rises with temperature. I use it for cold things; thermocouples for hot things.'],
    ['sN1', 'Fan speed (N1)', 'A pickup facing a toothed ring on the fan shaft. On a CFM56-7B, 100% N1 is 5,175 rpm.'],
    ['sN2', 'Core speed (N2)', 'Measured at the gearbox, which the core spool drives. 100% N2 is 14,460 rpm on the same engine.'],
    ['sPS3', 'Compressor pressure (PS3)', "The sensor lives inside my box where it's cool. A thin tube brings the pressure to it: about 30 times outside pressure at take-off."],
    ['sEGT', 'Exhaust gas temperature (EGT)', 'Eight thermocouple probes in the turbine, wired together so I see their average. Red line on this engine class: about 950 °C. Newer engines run to about 1,060 °C.']
  ],
  chipsClose: 'Notice there are two of nearly everything. Hold that thought until the bird.',
  maths: {
    steps: [
      ['A thermocouple turns a temperature difference into a voltage.', EQ('<var>V</var> = <var>E</var>(<var>T</var><sub>hot</sub>) − <var>E</var>(<var>T</var><sub>cold</sub>) &nbsp;≈&nbsp; <var>S</var> (<var>T</var><sub>hot</sub> − <var>T</var><sub>cold</sub>)', 'V equals E of T hot minus E of T cold, approximately S times the temperature difference'), 'With S ≈ 41 µV/°C for type K. So it never tells you a temperature. It tells you a difference. You must know the cold end separately.'],
      ['A probe has thermal mass, so it lags the gas.', EQ('<var>τ</var> ' + Fr('d<var>T</var><sub>probe</sub>', 'd<var>t</var>') + ' = <var>T</var><sub>gas</sub> − <var>T</var><sub>probe</sub>', 'tau times d T probe by d t equals T gas minus T probe'), 'After one time constant τ it has covered 63% of a sudden change. (More on equations like this in ' + xl('f4') + '.)'],
      ['A toothed wheel turns speed into frequency.', EQ('<var>f</var> = ' + Fr('<var>N</var> <var>z</var>', '60'), 'f equals N times z over 60'), 'N in rpm, z the number of teeth. Frequency is something electronics can count extremely precisely.'],
      ['A pressure sensor turns force per area into stretch, and stretch into resistance.', EQ('Δ<var>R</var>/<var>R</var> = <var>G</var> <var>ε</var>, &nbsp; <var>V</var><sub>out</sub> ≈ <var>V</var><sub>ex</sub> · <var>G</var> <var>ε</var>', 'delta R over R equals G epsilon; V out is about V excitation times G epsilon'), 'G is the gauge factor (about 2 for metal foil), ε the strain. A full bridge of four gauges gives this output and cancels temperature effects on the gauges themselves.']
    ],
    worked: [
      'Fan at 100% N1 = 5,175 rpm, a toothed ring with 30 teeth in our example: <code>f = 5175 × 30 / 60 = 2,587.5 Hz</code>. I measure frequency to better than 1 part in 10,000, so I know fan speed to about half an rpm.',
      'EGT 900 °C, my box at 60 °C: <code>E(900) = 37.326 mV</code>, <code>E(60) = 2.436 mV</code>, so <code>V = 34.89 mV</code>. Thirty-five thousandths of a volt, carried 3 m through an engine bay full of sparks. That is why the wires are shielded and twisted.',
      'Turbine entry temperature from EGT: for our engine <code>T4 ≈ 1.35 × T_EGT</code> in kelvin (about). <code>EGT 900 °C = 1,173 K → T4 ≈ 1,585 K ≈ 1,310 °C</code>.'
    ]
  },
  tries: [
    { id: 'cold', tier: 'basic', title: 'Make me read 60 °C low.', how: 'Thermocouple: put my end (the cold end) at 60 °C and switch the cold-end correction off. Success: I report between 55 and 65 °C too low.', done: 'Exactly. Without knowing my own temperature, I\'m wrong about the engine\'s.' },
    { id: 'hide', tier: 'basic', title: 'Hide a hot streak from me.', how: 'Hot spots: drag the streak so the eight-probe average changes by less than 4 °C while the true peak is above 1,000 °C.', done: 'Eight probes round a ring leave gaps 45° wide. Real combustors are designed and tested so streaks can\'t get that narrow and that hot.' },
    { id: 'nozzle', tier: 'challenge', title: 'A fuel nozzle is blocked. Which one?', how: 'Hot spots: press "Blocked nozzle". A cold streak hides somewhere. Read the eight values and tap the ring where you think it is (within 22.5°).', done: 'Mechanics do exactly this with the EGT spread.' },
    { id: 'blind', tier: 'challenge', title: 'Below what fan speed am I blind?', how: 'Speed: find the slowest rpm at which I still see the blips, and type it in the answer box (within 15 rpm).', done: 'Right: below about 250 rpm each blip is under my 1 V threshold.' }
  ],
  deeper: `<ul><li><i>Radiation and conduction errors.</i> A probe in a 900 °C gas stream facing cooler walls radiates heat away and reads low; engine probes sit in a small shield with a bleed hole to speed the gas past the junction. The steady-state energy balance on the junction, <code>h(T_g − T_j) = εσ(T_j⁴ − T_w⁴)</code>, sets the error.</li>
<li><i>Lag compensation.</i> Because the probe lags (τ of a second or more), the control adds lead: <code>T_est = T_meas + τ dT_meas/dt</code>, at the cost of amplified noise. You'll try this at Stop 5.</li>
<li><i>Why EGT and not T4.</i> EGT is a proxy. The relation between EGT and turbine entry temperature shifts as the engine wears, with bleed, and with cooling flows. Stop 13 shows how an on-board model estimates the unmeasured temperature instead.</li>
<li><i>Pyrometers.</i> Some military and research engines look at the blades themselves with an optical pyrometer. Soot, flame reflection and lens fouling are the hard parts.</li>
<li><i>Smart and wireless sensors, high-temperature electronics (SiC) and fibre-optic sensing</i> are active research areas for moving electronics on to the hot core.</li></ul>`,
  read: 'A. Linke-Diesinger, <i>Systems of Commercial Turbofan Engines</i> (Springer, 2008), chapter on engine indicating; Rolls-Royce, <i>The Jet Engine</i> (5th ed.), "Instrumentation"; NIST ITS-90 Thermocouple Database (type K tables); ASTM E230 (thermocouple tables and tolerances); H. I. H. Saravanamuttoo (ed.), <i>Recommended Practices for Measurement of Gas Path Pressures and Temperatures for Performance Assessment of Aircraft Turbine Engines and Components</i>, AGARD-AR-245 (1990).',
  sources: 'CFM56-7B 100% N1 5,175 rpm and N2 14,460 rpm, EGT limits: EASA/FAA type-certificate data sheet for the CFM56-7B. LEAP-1A EGT red line about 1,060 °C: EASA TCDS E.110. Type K table: NIST ITS-90 Thermocouple Database. The tooth count (30) is our example.',
  quiz: [
    { q: "A thermocouple's voltage depends on...", a: 1, o: [
      ['the temperature at the tip only', 'Close, but it measures a difference. Heat both ends equally and you get zero.'],
      ['the difference between the hot end and the cold end', "Yes. That's why I must measure my own temperature too."],
      ['how much current flows', "Almost no current flows; it's a voltage source read by a high-resistance input."],
      ['the length of the wire', 'Length changes resistance, not the thermoelectric voltage.']] },
    { q: "Why isn't the hottest gas in the engine measured directly?", a: 1, o: [
      ['Nobody needs it', "It's the number that decides turbine life. Everyone wants it."],
      ['No long-lived probe survives there, so a cooler station is measured and the rest inferred', 'Yes. I measure where a probe can live, then work back.'],
      ['It is measured, by the EGT probes', 'EGT probes sit part-way down the turbine, several hundred degrees cooler.'],
      ['Regulations forbid it', 'No rule forbids it. Physics does.']] },
    { q: 'A 30-tooth wheel gives 1,500 blips per second. Shaft speed?', a: 2, o: [
      ['50 rpm', '1,500 / 30 = 50 turns per second. Per minute, multiply by 60.'],
      ['1,500 rpm', "That's the blip rate per second, not turns per minute. N = 60 f / z."],
      ['3,000 rpm', 'Right: N = 60 × 1,500 / 30 = 3,000 rpm.'],
      ['45,000 rpm', 'You multiplied by the teeth instead of dividing. N = 60 f / z.']] },
    { q: 'One of eight EGT probes breaks while it sat in a hot streak. The indicated EGT...', a: 1, o: [
      ['rises', 'You removed a high reading from the average.'],
      ['falls, although the engine is unchanged', 'Yes. The average lost its hottest member. The engine is exactly as hot as before.'],
      ['is unchanged', 'Only if that probe read exactly the average.'],
      ['reads zero', "The others still contribute. That's the benefit, and the trap, of averaging."]] },
    { q: 'A pressure reading that is frozen at a believable value is worse than one that reads zero because...', a: 1, o: [
      ['it uses more power', 'Power has nothing to do with it.'],
      ['simple range checks pass, so the fault hides', "Yes. Zero is obviously wrong. A believable, stale number isn't."],
      ['it damages the sensor', "The sensor isn't damaged; the line to it is blocked."],
      ["it isn't worse", "It is: a zero gets caught at once, a believable value doesn't."]] }
  ],
  cando: 'Turn a voltage, a frequency or a bridge output into a temperature, a speed or a pressure, and say what could make it lie.',
  ex: ['rig']
});

/* ---------------- Stop 2 · k4 ---------------- */
addStop({
  id: 'k4', clock: '-12:00', moment: 'Fuel on', short: 'Fuel on', concept: 'Fuel system', level: 2, needs: ['a2'], comp: 'hmu',
  job: 'Meter 1 kg/s to within 1%.',
  title: 'Fuel on. Meter one kilogram a second to within one percent.',
  hook: "Your heart doesn't decide how hard to pump by thinking about each muscle. It pumps plenty, and small valves all over your body take what they need. My fuel system works the same way.",
  surprise: "The fuel pump always pumps too much. At cruise it delivers several times what the engine burns, and I send the rest round in a circle. It sounds wasteful. It's what makes precise control possible.",
  intuition: `<p>At take-off this engine burns about 1.2 kg of kerosene every second. That's a large mug of fuel a second, releasing about 50 megawatts of heat. At idle it sips a tenth of that. My job is to deliver exactly the amount I've decided on, at any speed, any altitude, hot fuel or cold.</p>
<p>Here's the trick. A gear pump is bolted to the engine, so it spins with the core: faster engine, more flow. It's sized for its worst moment (a windmilling relight at low speed, or take-off with a worn pump), so the rest of the time it's far too big.</p>
<p>I don't control the pump. I control a hole. The metering valve is a hole whose size I set. A second valve watches the pressure drop across that hole and keeps it constant by spilling the spare fuel back to the pump inlet. Same pressure drop, so the flow depends on only one thing: the size of the hole. One valve position, one fuel flow. Every time.</p>`,
  bench: 'fuel', benchTitle: 'The heart',
  chips: [
    ['pump', 'Boost stage', 'A small spinning impeller that lifts tank pressure so the gear pump never sucks vapour.'],
    ['fohe', 'Fuel-oil heat exchanger', 'Cold fuel cools my hot oil. Hot oil warms the fuel so water in it can\'t freeze. One box, two problems solved.'],
    ['pump', 'Gear pump', 'Two meshing gears. Every turn moves a fixed gulp. Outlet pressure at take-off is tens of bar on this class of engine (our model says about 65).'],
    ['hmu', 'Metering valve and bypass valve', 'The hole and its guardian. I move the hole with a small electric torque motor that steers fuel pressure to do the heavy pushing.'],
    ['fm', 'Flow meter', 'Tells the cockpit (and me) the mass flow actually delivered.'],
    ['sov', 'Shut-off valve', 'The last word. When the pilot moves the fuel switch to off, this closes, whatever I think.'],
    ['manifold', 'Manifold and nozzles', 'A ring pipe feeding about 20 nozzles that turn the stream into a mist. (How mist burns is in the Combustion module.)'],
    ['vsv', 'Servo lines', 'Fuel is also my muscle. I use its pressure to push the vane and bleed actuators. No separate hydraulic system.']
  ],
  maths: {
    steps: [
      ['Flow through a hole depends on its area and the pressure pushing across it.', EQ('<var>ṁ</var> = <var>C</var><sub>d</sub> <var>A</var> ' + Rt('2 <var>ρ</var> Δ<var>p</var>'), 'm dot equals C d times A times the square root of two rho delta p'), 'C_d (about 0.7) says how much of the hole the jet really uses; ρ is the fuel density, about 800 kg/m³.'],
      ['Hold Δp constant and the square root is a constant. Flow becomes proportional to area.', EQ('<var>ṁ</var> = <var>k</var> <var>A</var>, &nbsp; <var>k</var> = <var>C</var><sub>d</sub> ' + Rt('2 <var>ρ</var> Δ<var>p</var>'), 'm dot equals k A, with k equal to C d times root two rho delta p'), 'That is the whole point of the pressure-drop regulator: it turns a square-root law into a straight line.'],
      ['A gear pump moves a fixed volume per turn.', EQ('<var>ṁ</var><sub>pump</sub> = <var>ρ</var> <var>D</var> <var>N</var> <var>η</var><sub>v</sub>', 'm dot pump equals rho D N eta v'), 'D is the displacement per turn, N the speed, η_v the fraction that doesn\'t leak back inside the pump.'],
      ["What isn't burned goes round again, and its pressure energy turns into heat.", EQ('<var>ṁ</var><sub>bypass</sub> = <var>ṁ</var><sub>pump</sub> − <var>ṁ</var><sub>engine</sub> − <var>ṁ</var><sub>servo</sub>, &nbsp; <var>Q</var> = ' + Fr('<var>ṁ</var><sub>bypass</sub> Δ<var>p</var><sub>pump</sub>', '<var>ρ</var>'), 'm dot bypass equals pump minus engine minus servo flow; Q equals m dot bypass times delta p pump over rho'), 'This recirculation heat is why fuel gets hottest at low power: little flow to carry heat away, lots of spill adding it.']
    ],
    worked: [
      'Take-off: <code>ṁ = 1.2 kg/s</code>, <code>ρ = 800 kg/m³</code>, <code>Δp = 3.5 bar = 3.5×10⁵ Pa</code> (our model\'s value; real ones are "a few bar"), <code>C_d = 0.7</code>. <code>√(2 × 800 × 3.5×10⁵) = 23,660</code>. <code>A = 1.2 / (0.7 × 23,660) = 7.2×10⁻⁵ m² = 72 mm²</code>.',
      'Seventy-two square millimetres: smaller than your little fingernail. Fifty megawatts of fuel power goes through it (<code>1.2 kg/s × 43 MJ/kg ≈ 52 MW</code>).',
      'Idle: <code>0.11 kg/s → A = 6.6 mm²</code>. The size of a grain of rice. To hold fuel flow within 1% there, I position the valve to a few hundredths of a millimetre.'
    ]
  },
  tries: [
    { id: 'to', tier: 'basic', title: 'Set take‑off fuel: 1.20 kg/s.', how: 'Use the metering valve. Success: 1.18 to 1.22 kg/s held for 1 second. Then I\'ll move the core speed myself: watch the engine flow, and watch the loop.', done: "Watch the engine flow. It didn't move. Watch the loop. It took up all the change." },
    { id: 'noreg', tier: 'basic', title: 'Now switch the regulator off and try to hold 0.60 kg/s while I change speed.', how: 'Switch the pressure-drop regulator off, then press "Start the sweep". Try to keep 0.60 kg/s with the valve.', done: "You can't. Nobody can. Switch it back on." },
    { id: 'relight', tier: 'challenge', title: 'Windmill relight.', how: 'The engine has flamed out at altitude and is turning at 15% N2. Set pump wear to 55% and open the valve fully. Can you get the 0.09 kg/s you need to relight? Then wear it to 45%.', done: "This is the moment that sizes the pump. It has to work on its worst day at its slowest speed. That's why at cruise it pumps far too much." },
    { id: 'diag', tier: 'challenge', title: 'Diagnose.', how: 'Press "Ice arrives at the heat exchanger" with the valve wide open at take-off speed. Flow sticks at 0.45 kg/s. Then answer below: what\'s wrong?', done: 'A blockage upstream of the valve. The valve is open and still asking; the pump is fine; the engine agrees with the low flow.', ask: { q: 'Flow is stuck at 0.45 kg/s. Most likely cause?', a: 2, o: [['Metering valve stuck', 'The valve position reads wide open and still moves when you drag it. It isn\'t stuck.'], ['Pump failed', 'Pump pressure is normal. A failed pump would show low pressure everywhere.'], ['Blockage upstream of the valve', 'Yes: the valve is open and the pump is fine, so something between them is restricting flow.'], ['Flow meter wrong', 'The engine speed agrees with the low flow, so the meter is telling the truth.']] } }
  ],
  deeper: `<ul><li><i>A real one.</i> In January 2008 a Boeing 777 (flight BA38) lost thrust on both engines on final approach to Heathrow. Ice that had formed from water in the fuel during a long, cold flight was released from the pipes and blocked the face of each engine's fuel-oil heat exchanger. The metering valves opened fully; the fuel couldn't get there. The fix was a redesigned heat-exchanger face. (UK AAIB Aircraft Accident Report 1/2010.) Notice what failed: not the computer, not the valve. Plumbing.</li>
<li><i>Heat management.</i> Fuel is the engine's main heat sink: it cools the oil and often the generator. At low power there is little fuel flow to carry heat away and lots of recirculation adding heat. The top of descent is one of the fuel system's hottest moments. Fuel much above about 120 to 150 °C starts to form gums and lacquer (coking) in nozzles.</li>
<li><i>Staging.</i> Lean-burn combustors (for example the twin-annular premixing swirler type on the GEnx and LEAP) split fuel between pilot and main circuits; the split is another thing I schedule.</li>
<li><i>Pump alternatives.</i> Variable-displacement and electrically driven pumps avoid the recirculation heat, at the cost of complexity. An active area for more-electric engines.</li>
<li><i>Fail-safe philosophy.</i> Loss of the electrical signal to the metering valve must not produce an uncommanded thrust increase. Read how 14 CFR 33.28 / EASA CS-E 50 frame "loss of thrust control" (Stop 8).</li></ul>`,
  read: 'Linke-Diesinger, <i>Systems of Commercial Turbofan Engines</i>, ch. 3 "Engine Fuel Distribution System"; I. Moir &amp; A. Seabridge, <i>Aircraft Systems</i> (3rd ed., Wiley), engine control and fuel chapters; R. Langton et al., <i>Aircraft Fuel Systems</i> (Wiley, 2009); AAIB Report 1/2010 (G-YMMM).',
  sources: 'Fuel flow about 1.2 to 1.3 kg/s at take-off, about 0.11 kg/s at idle for the CFM56-7B26/27: ICAO Aircraft Engine Emissions Databank. Jet A about 43 MJ/kg and 800 kg/m³: ASTM D1655 typical. BA38, 17 January 2008, Boeing 777-236ER G-YMMM: UK AAIB Report 1/2010. Metering head and pump numbers are our model\'s.',
  quiz: [
    { q: "The engine's fuel flow is set by...", a: 1, o: [
      ['pump speed', 'The pump follows engine speed and always delivers too much. The spare goes round the loop.'],
      ['the area of the metering valve, because the pressure drop across it is held constant', 'Yes. Constant Δp makes flow proportional to area.'],
      ['tank pressure', 'Tank pressure only has to keep the pump fed.'],
      ['how hard the nozzles spray', "Nozzles respond to the flow they're given."]] },
    { q: 'Why is the pump oversized at cruise?', a: 1, o: [
      ['A design mistake', "It's deliberate: the size is set by the hardest case, not the usual one."],
      ["It is sized for the hardest case, such as relight at very low speed, and it's geared to the engine", 'Yes. At a slow windmill it must still deliver enough; at cruise that means far too much.'],
      ['To cool the pump', 'Recirculation actually heats the fuel. It\'s a cost, not a purpose.'],
      ['So the engine can accelerate past 100%', 'Speed limits are set by the control, not by pump size.']] },
    { q: 'The fuel-oil heat exchanger...', a: 2, o: [
      ['only cools oil', 'It also warms the fuel, which stops water in it freezing.'],
      ['only warms fuel', 'It also cools the oil, which needs a heat sink.'],
      ['does both at once', 'Yes. One box, two problems solved.'],
      ['heats the cabin', 'Cabin heat comes from bleed air (Stop 9), not fuel.']] },
    { q: 'The metering valve is fully open, pump pressure is normal, but fuel flow is far below demand. Most likely?', a: 1, o: [
      ['Valve stuck closed', 'The valve reads fully open. That clue rules it out.'],
      ['A restriction between pump and valve', 'Yes. Pump fine, valve open, flow low: something in between. That was BA38.'],
      ['Too much bypass', 'With the valve fully open the regulator spills less, not more; bypass can\'t starve an open valve.'],
      ['Flame-out', 'A flame-out doesn\'t lower metered flow; the valve would still deliver.']] },
    { q: 'With Δp held at 3.5 bar, you open the metering area from 36 to 72 mm². Flow...', a: 1, o: [
      ['stays the same', 'Area changed and Δp didn\'t, so flow must change.'],
      ['doubles', 'Yes. Area is outside the square root. Pressure is inside it.'],
      ['quadruples', 'That would need area squared. Area is outside the square root, to the first power.'],
      ['rises by √2', 'That\'s what doubling the pressure drop would do. Area is outside the square root. Pressure is inside it.']] }
  ],
  cando: 'Sketch a metering system, size the hole for a given flow, and reason from flows and pressures to where a fault is.',
  ex: ['ex03']
});

/* ---------------- Stop 3 · k8 ---------------- */
addStop({
  id: 'k8', clock: '-10:00', moment: 'Engine start', short: 'Start', concept: 'Starting, ignition & accessories', level: 2, needs: ['k4'], comp: 'starter',
  job: 'Spin it, then light it, in that order.',
  title: 'Start. Spin it first. Then light it.',
  hook: 'Pull the cord of a lawnmower too gently and it coughs and dies. A jet engine is the same, only the cord is a blast of air and the penalty for getting it wrong is a melted turbine.',
  surprise: "Adding fuel earlier makes the start hotter, not faster. At low speed there's hardly any air coming through. Light a fire with too little air and the same fuel makes a far hotter flame. Patience is what protects the turbine. And on some engines I must spin the engine for a while before I'm even allowed to try: after a recent shutdown the shaft has bowed like a banana from its own heat, and it has to be turned gently until it straightens.",
  intuition: `<p>A jet engine can't start itself. The turbine drives the compressor, the compressor feeds the fire, and the fire drives the turbine. It's a circle, and at standstill the circle is dead. Something outside has to get it turning.</p>
<p>That something is the starter: a small air turbine on the gearbox, blown by compressed air from the little engine in the aircraft's tail (the APU). Through one thin shaft it spins the whole core.</p>
<p>Then three things, in order. <b>Spin</b> until enough air is flowing. <b>Spark</b>: two igniters crackle about twice a second. <b>Fuel</b>: a fine mist. It lights, the exhaust temperature jumps, and now the engine is helping the starter. At about half speed the engine can carry itself, and the starter lets go.</p>
<p>There's a window for adding fuel. Too early: not enough air, the temperature runs away (a <i>hot start</i>). And if the engine isn't strong enough to pull away, it sits at part speed getting hotter (a <i>hung start</i>). No light at all with fuel flowing is a <i>wet start</i>: you must stop and blow the fuel out before trying again.</p>`,
  bench: 'start', benchTitle: 'Start one',
  chips: [
    ['starter', 'Air starter', 'A turbine the size of a football, making roughly the power of a small car engine (about 60 kW in the worked example below) to wake a 50 MW machine.'],
    ['sav', 'Starter air valve', 'Opens to let APU air into the starter. Closes when I cut the starter out.'],
    ['rds', 'Radial drive shaft and gearbox', 'One shaft out of the core drives the fuel pump, oil pumps, generator and my own generator. The starter uses the same shaft backwards.'],
    ['ign', 'Igniters', 'Two, each a few joules per spark, one or two sparks a second. On many aircraft I alternate which one I use on each start, so a dead one is found on the ground, not in a storm.'],
    ['pma', 'My own generator', "Early in the start I begin making my own electricity. The aircraft could lose all power and I'd keep running the engine."]
  ],
  maths: {
    steps: [
      ["Speed changes when torques don't balance.", EQ('<var>J</var> ' + Fr('d<var>ω</var>', 'd<var>t</var>') + ' = <var>T</var><sub>starter</sub> + <var>T</var><sub>engine</sub>', 'J d omega by d t equals T starter plus T engine'), 'J is the spool\'s inertia. Positive net torque speeds it up.'],
      ['Unlit, the engine is a brake that grows with speed squared; the starter weakens as it speeds up. Where they meet is the fastest you can motor.', EQ('<var>T</var><sub>starter</sub>(<var>N</var>) = <var>T</var><sub>drag</sub>(<var>N</var>)', 'T starter of N equals T drag of N'), 'On our engine that is about 28% N2 with good air, 24% with weak air.'],
      ["Lit, the fire adds turbine torque. The speed where the lit engine's net torque crosses zero is where it can carry itself.", EQ('<var>T</var><sub>engine, lit</sub>(<var>N</var><sub>ss</sub>) = 0', 'T engine lit at N self-sustaining equals zero'), 'Below that speed the starter must keep helping. Our engine crosses at about 37%.'],
      ['Why early fuel is hot fuel: the temperature rise depends on fuel per kilogram of air.', EQ('Δ<var>T</var> ≈ ' + Fr('<var>ṁ</var><sub>f</sub>', '<var>ṁ</var><sub>air</sub>') + ' · ' + Fr('LHV', '<var>c</var><sub>p</sub>'), 'delta T is about fuel flow over air flow times lower heating value over c p'), 'Halve the airflow, same fuel, twice the rise.']
    ],
    worked: [
      'Starter air: 0.6 kg/s at 3 bar and 180 °C (453 K) from the APU, expanding to 1 bar, turbine efficiency 0.8 (all typical): <code>P = ṁ c_p T (1 − PR^(−0.286)) η = 0.6 × 1005 × 453 × 0.270 × 0.8 ≈ 59 kW</code>.',
      'Fuel-air: at 25% N2 the core passes roughly 3 kg/s (illustrative); start fuel 0.04 kg/s gives fuel-air 0.013, so <code>ΔT ≈ 0.013 × 43×10⁶ / 1150 ≈ 500 K</code>. At 12% N2 with about 1.4 kg/s the same fuel gives over 1,000 K. That\'s the hot start.'
    ]
  },
  tries: [
    { id: 'predict', tier: 'basic', title: 'Predict first.', how: 'Before your first start, answer the prediction in the bench. I\'ll show you your own numbers after two runs.', done: 'About the same time, and much hotter. Your own runs showed it.' },
    { id: 'normal', tier: 'basic', title: 'Start the engine yourself on a normal day. Keep EGT under 725 °C.', how: 'You mode: Starter air on, Ignition on, then Fuel when you judge there\'s enough air.', done: 'A clean start.' },
    { id: 'weak', tier: 'basic', title: 'Now do it with weak air.', how: 'Pick "Weak air supply". Notice the highest speed the starter alone can reach.', done: 'Maximum motoring speed is lower; waiting longer doesn\'t help. Accept a hotter start or call for more air.' },
    { id: 'tired', tier: 'challenge', title: 'Tired engine, You mode. Decide when to give up.', how: 'Success: fuel off before EGT reaches 725 °C, then keep motoring for 20 s to cool it.', done: "Right call. A hung start doesn't fix itself; more fuel only makes heat." },
    { id: 'bow', tier: 'challenge', title: 'Quick turnaround. The shaft is bowed. Start it without a rub.', how: 'Watch the bow gauge. Fuel too early and the blade tips touch the casing.', done: 'Patience straightened the shaft. That\'s the motoring phase newer engines add.' }
  ],
  deeper: `<ul><li><i>Bowed-rotor starts.</i> After shutdown, hot air rises inside the still engine, the top of the HP rotor stays hotter than the bottom, and the shaft bows by a fraction of a millimetre: enough to rub. Newer high-pressure-ratio engines (the PW1100G and LEAP families) add a motoring phase to the start when the engine is still warm; early in service this made some starts take minutes. Controls now estimate the bow from time since shutdown and temperatures.</li>
<li><i>Starter types.</i> Air turbine starters dominate large engines. Electric starter-generators (the Boeing 787's engines start electrically with the same machines that generate about 250 kVA each in flight) remove the air ducting. Small engines use electric starters; some military engines use cartridges or a jet-fuel starter.</li>
<li><i>Relight in flight.</i> The "windmill relight envelope" (airspeed against altitude) says where ram air alone turns the core fast enough; outside it, I engage the starter. High altitude makes ignition hard: low pressure, cold fuel, poor atomisation (Combustion module, lean blow-out and relight).</li>
<li><i>Rotating stall on start.</i> Starts run the front compressor stages in stall for a while; bleed doors open and vanes closed are what get the engine through (Stop 7).</li></ul>`,
  read: 'P. P. Walsh &amp; P. Fletcher, <i>Gas Turbine Performance</i> (2nd ed., Blackwell, 2004), ch. 9 "Starting"; Linke-Diesinger, chapter on starting and ignition; Rolls-Royce, <i>The Jet Engine</i>, "Starting and ignition"; SAE guidance on starting-system sizing (search SAE AIR documents on air turbine starters).',
  sources: 'CFM56-7B start EGT limit 725 °C: type-certificate data sheet. 787 starter-generators about 250 kVA: Sinnett, <i>AERO</i> Q4 2007. Starter power is from the worked example\'s own assumptions. All torque curves are our model\'s.',
  quiz: [
    { q: 'Order of a normal start:', a: 1, o: [
      ['fuel, spark, spin', 'Fuel into an engine with no airflow and no spark just makes a puddle.'],
      ['spin, spark, fuel', 'Yes. Air first, then a spark waiting, then fuel into it.'],
      ['spark, fuel, spin', 'Fuel with no airflow: a puddle, or a fire with nowhere to go.'],
      ['all at once', 'At zero speed there is no air to burn the fuel with.']] },
    { q: 'A hot start is most likely when...', a: 1, o: [
      ['the air is cold', 'Cold air is denser: more air per turn, which helps.'],
      ['fuel goes in at too low a speed, with too little airflow', 'Yes. Same fuel, less air, far higher temperature rise.'],
      ['the starter is too strong', 'A strong starter gives more air sooner. That makes starts cooler.'],
      ['the igniters spark too often', 'Spark rate changes when it lights, not how hot it burns.']] },
    { q: 'During a hung start the right action is...', a: 2, o: [
      ['add fuel', 'On the torque plot the engine is below the speed where it can carry itself; extra fuel mostly makes heat.'],
      ['wait', 'A hung engine sits on the torque plot where net torque is zero. Waiting changes nothing but temperature.'],
      ['cut fuel and keep motoring to cool the engine', 'Yes. Then find out why before trying again.'],
      ['switch off the starter first', 'The starter is the only thing keeping air moving through a hot engine.']] },
    { q: 'The starter cuts out at about 56% N2 rather than staying on to idle because...', a: 1, o: [
      ['it would overheat the oil', 'Oil isn\'t the reason; the torque plot is.'],
      ['by then the engine makes surplus torque by itself and the starter\'s own torque has faded to almost nothing', 'Yes. Look at the tug of war: the starter line has nearly reached zero.'],
      ['regulations', 'No rule picks the number. The torque curves do.'],
      ['the igniters need the air', 'Igniters need no air from the starter.']] },
    { q: 'Why alternate igniters between starts?', a: 1, o: [
      ['To save sparks', 'Sparks are cheap. Hidden failures aren\'t.'],
      ['So a failed igniter is discovered at the next start instead of staying hidden', 'Yes: a fault found on the ground, not in a storm.'],
      ['They overheat', 'They spark briefly; heat isn\'t the issue.'],
      ['No reason', 'There is a reason: exposing a dead one early.']] }
  ],
  cando: "Read a start trace and say whether it's normal, hot, hung or wet, and why.",
  ex: ['ex04']
});

/* ---------------- Stop 4 · k1 ---------------- */
addStop({
  id: 'k1', clock: '-08:00', moment: 'Ground idle', short: 'Idle', concept: 'Control theory', level: 2, needs: ['f4'], comp: 'sN2',
  job: 'Hold 60% without hunting.',
  title: "Idle. Hold 60% and don't hunt.",
  hook: "A hotel shower. You turn the handle, nothing happens, you turn it more, then it scalds you. You've just met the two enemies of every control system: delay, and impatience.",
  surprise: "Trying harder makes it worse. Turn up a controller's gain and at first it gets quicker and more accurate. Keep going and it starts to overshoot, then to swing, then to swing wider every time until something breaks. The limit isn't the controller. It's the delay in the thing being controlled.",
  intuition: `<p>I'm told: hold the core at 60%. A generator switches on and drags the shaft down. I notice the speed fall, add fuel, and the speed comes back. Measure, compare, correct: that's feedback, and it's the whole idea.</p>
<p>How much do I correct? Three honest answers, and I use them together.</p>
<p><b>P, proportional: "how wrong am I now?"</b> Big error, big correction. Simple, quick. But it leaves a small leftover error, because it only acts when there's an error to act on.</p>
<p><b>I, integral: "how long have I been wrong?"</b> It keeps adding while any error remains, so it removes the leftover. But it has a memory, and memory can carry you past the target.</p>
<p><b>D, derivative: "how fast is the error changing?"</b> It brakes early. Useful, but it jumps at every bit of sensor noise.</p>
<p>And the engine answers late. The valve takes time to move, the fuel takes time to burn, the shaft is heavy, the sensor is slow. I'm always steering by a picture that's slightly old. Push too hard on old news and I overshoot, see that late too, and over-correct the other way.</p>`,
  bench: 'loop', benchTitle: 'Hold idle',
  chips: [
    ['eec', 'The loop', 'Speed sensor, harness, me, the wire to the metering valve, the fuel line, the flame, the spool, and back to the sensor. One bright pulse runs round it.'],
    ['sN2', 'Core speed sensor', 'The measurement I compare with the target, every frame.'],
    ['hmu', 'Torque motor on the metering valve', 'My muscle: a few milliamps steer fuel pressure that moves the valve.'],
    ['eec', 'Frame clock', 'I recompute everything about 50 to 100 times a second on engines of this class.']
  ],
  maths: {
    steps: [
      ['The spool is a first-order lag: it closes the gap to its final speed at a rate proportional to the gap, like tea cooling.', EQ('<var>τ</var> ' + Fr('d<var>n</var>', 'd<var>t</var>') + ' + <var>n</var> = <var>K</var> <var>u</var>', 'tau d n by d t plus n equals K u'), 'More on first-order equations in ' + xl('f4') + '.'],
      ['Proportional control leaves a leftover.', EQ('At rest: <var>n</var> = <var>K</var> <var>K</var><sub>p</sub> (<var>r</var> − <var>n</var>) &nbsp;⇒&nbsp; ' + Fr('<var>n</var>', '<var>r</var>') + ' = ' + Fr('<var>K</var> <var>K</var><sub>p</sub>', '1 + <var>K</var> <var>K</var><sub>p</sub>'), 'n over r equals K K p over one plus K K p'), 'With K Kp = 5 you get 83% of what you asked for.'],
      ['Integral action removes it, because at rest the integral can only stop growing when the error is exactly zero.', EQ('<var>u</var> = <var>K</var><sub>p</sub> <var>e</var> + <var>K</var><sub>i</sub> ∫ <var>e</var> d<var>t</var>', 'u equals K p e plus K i times the integral of e d t'), 'The integral is a patient friend who keeps nudging until it\'s exactly right.'],
      ['A neat choice: set Ki = Kp/τ.', EQ('<var>K</var><sub>i</sub> = <var>K</var><sub>p</sub>/<var>τ</var> &nbsp;⇒&nbsp; <var>τ</var><sub>c</sub> = ' + Fr('<var>τ</var>', '<var>K</var> <var>K</var><sub>p</sub>'), 'K i equals K p over tau, then the closed loop time constant is tau over K K p'), "The controller's zero cancels the spool's lag and the closed loop becomes a clean first-order response.", 3],
      ['Why gain has a ceiling: every lag and delay adds phase shift. At the frequency where the total shift reaches half a cycle (180°), correction arrives exactly upside down.', EQ('<var>φ</var>(<var>ω</var>) = −atan(<var>ωτ</var>) − atan(<var>ωτ</var><sub>a</sub>) − atan(<var>ωτ</var><sub>s</sub>) − <var>ωT</var><sub>d</sub>, &nbsp; <var>K</var><sub>u</sub> = 1/|<var>G</var>(<var>jω</var><sub>180</sub>)|', 'phase equals minus the sum of arctangents of omega times each time constant, minus omega times the delay; ultimate gain is one over the loop gain at the 180 degree frequency'), 'If the loop gain there is 1 or more, the swing feeds itself.', 3],
      ['Laplace transforms turn these differential equations into algebra.', EQ('spool <span class="w">=</span> ' + Fr('<var>K</var>', '<var>τ</var><var>s</var> + 1') + ', &nbsp; delay <span class="w">=</span> <var>e</var><sup>−<var>sT</var></sup>, &nbsp; PI <span class="w">=</span> <var>K</var><sub>p</sub> + ' + Fr('<var>K</var><sub>i</sub>', '<var>s</var>'), 'the spool is K over tau s plus one; a delay is e to the minus s T; PI is K p plus K i over s'), 'Poles in the left half-plane mean stable.', 3]
    ],
    worked: [
      'Idle: τ = 2.5 s. Choose Kp = 5, Ki = Kp/τ = 2 per second. Closed-loop time constant <code>2.5/5 = 0.5 s</code>. Settles (to 2%) in about 4 time constants: 2 s on paper; the bench shows about 1 s to 2 s.',
      'Now climb to take-off: τ = 0.35 s (the engine is seven times livelier). Same Kp = 5 is now at the edge: the ultimate gain there is about 5.5. The gains that are perfect at idle shake the engine at take-off. So I don\'t have one set of gains. I have a table of them against power level. That\'s called gain scheduling.',
      'Ultimate gain at take-off: solve <code>atan(0.35ω) + atan(0.08ω) + atan(0.05ω) + 0.06ω = π</code>: <code>ω ≈ 10.7 rad/s</code>; <code>|G| = 1/(3.86 × 1.31 × 1.13) = 0.175</code>; <code>K_u ≈ 5.7</code>.'
    ]
  },
  tries: [
    { id: 'game', tier: 'basic', title: 'Be the controller.', how: 'Play mode 1 once, all 25 seconds. Then let P do it, then add I.', done: 'You felt the delay. Now you know why I need rules, not reflexes.' },
    { id: 'beat', tier: 'basic', title: 'Beat ±0.3% at idle with P and I.', how: 'Tune mode, Idle. Press "Step +10%". Success: overshoot under 5%, settling under 2 s, leftover under 0.2%.', done: 'That\'s a good idle governor.' },
    { id: 'ku', tier: 'basic', title: 'Find the gain where it never stops swinging.', how: 'Tune mode, Idle, Ki = 0. Raise Kp and press Step until the swing neither grows nor dies.', done: 'That\'s the ultimate gain, about 27 here. A rule of thumb from 1942 (Ziegler and Nichols) says: back off to about half of that.' },
    { id: 'sched', tier: 'challenge', title: 'Your idle gains, at take‑off.', how: 'Switch the operating point to Take-off without changing gains. Watch. Then retune to overshoot under 10% and settling under 2 s.', done: 'One set of gains can\'t serve the whole flight. That table of gains is gain scheduling.' },
    { id: 'wind', tier: 'challenge', title: 'The big step.', how: 'Idle, Kp 4, Ki 6, press "Big step +40%". About 33% overshoot. Then switch anti-windup on and try again.', done: 'While the fuel was pinned at its limit, the integral kept counting an error it could do nothing about. Anti-windup stops it counting.' },
    { id: 'predict', tier: 'basic', title: 'Predict first: double the gain and the response will be...', how: 'Answer in the bench before tuning.', done: 'It depends how close to the limit you already are.' }
  ],
  deeper: `<ul><li><i>Margins.</i> Designers ask for a gain margin of about 6 dB (you could double the gain before instability) and a phase margin of about 45 to 60° at every flight condition, with all tolerances. Read these off a Bode or Nichols plot.</li>
<li><i>Discrete time.</i> I'm a sampled system: a zero-order hold adds about half a frame of delay. That's why the frame-time slider hurts.</li>
<li><i>Bumpless transfer and anti-windup</i> are the same problem: a controller that isn't in charge (because a limit or another loop is) must track what the plant actually receives. Stop 6 has six loops competing for one valve.</li>
<li><i>Limits of PID.</i> One loop, one input, one output. A real engine has several inputs (fuel, vanes, bleeds, nozzle area) that interact. Stop 13.</li></ul>`,
  read: 'K. J. Åström &amp; R. M. Murray, <i>Feedback Systems</i> (Princeton; free online), ch. 1, 10, 11; G. F. Franklin, J. D. Powell &amp; A. Emami-Naeini, <i>Feedback Control of Dynamic Systems</i>; J. G. Ziegler &amp; N. B. Nichols, "Optimum settings for automatic controllers", <i>Trans. ASME</i> 64 (1942); K. J. Åström &amp; T. Hägglund, <i>Advanced PID Control</i> (ISA, 2006) for anti-windup.',
  sources: 'Frame rates of roughly 10 to 25 ms are typical for engines of this class but engine-specific. All time constants and gains are our model\'s.',
  quiz: [
    { q: 'Proportional-only control of the spool leaves...', a: 1, o: [
      ['no error', 'P acts only on an error, so at rest some error must remain to keep it acting.'],
      ['a small steady error that shrinks as gain rises', 'Yes: n/r = KKp/(1 + KKp).'],
      ['a growing error', 'Not if the loop is stable; it settles with a fixed leftover.'],
      ['an oscillation always', 'Only at high gain. Gentle P settles calmly, with a leftover.']] },
    { q: 'Integral action is added to...', a: 1, o: [
      ['speed things up', 'It usually slows the settle a little. That\'s not its job.'],
      ['remove the steady leftover error', 'Yes. It keeps adding until the error is exactly zero.'],
      ['reduce noise', 'It does smooth a little, but that\'s not why it\'s there.'],
      ['limit fuel', 'Limits are separate (Stop 6).']] },
    { q: 'A loop is stable at idle and unstable at take-off with the same gains. Why?', a: 1, o: [
      ['The sensor fails at high speed', 'The sensor is fine. The plant changed.'],
      ['The engine responds much faster at high power, so the same gain is relatively much larger against the fixed delays', 'Yes. τ fell from 2.5 s to 0.35 s; the delays didn\'t.'],
      ['Fuel is hotter', 'Fuel temperature doesn\'t change loop stability here.'],
      ['The integral saturates', 'Saturation causes windup, not this instability.']] },
    { q: 'Windup happens when...', a: 1, o: [
      ['gain is too low', 'Low gain gives sluggishness, not windup.'],
      ['the actuator is at a limit while the integral keeps accumulating', 'Yes. Like pushing a stuck door harder and harder, then falling through when it gives.'],
      ['the sensor is noisy', 'Noise troubles the derivative, not the integral.'],
      ['the frame time is short', 'Short frames help, if anything.']] },
    { q: 'What sets the ceiling on gain?', a: 1, o: [
      ['Processor speed alone', 'Frame time is one delay among several. The total is what counts.'],
      ['The total lag and delay round the loop', 'Yes. Every lag adds phase; at 180° the correction is upside down.'],
      ['Fuel pressure', 'Fuel pressure sets how fast the valve can move, one lag among many, but not the ceiling on its own.'],
      ['The size of the step', 'Step size matters for saturation, not for linear stability.']] }
  ],
  cando: "Tune a PI speed loop by reasoning, recognise windup and fix it, and explain why one set of gains can't serve the whole flight.",
  ex: ['ex01']
});

/* ---------------- Stop 5 · k13 ---------------- */
addStop({
  id: 'k13', clock: '-05:00', moment: 'Taxi', short: 'Taxi', concept: 'Instrumentation lab', level: 2, needs: ['k6', 'f9'], comp: 'sEGT',
  job: 'Build a nerve of your own.',
  title: 'Taxi. Eight quiet minutes. Build a nerve of your own.',
  hook: "A home weather station is a few cheap sensors, a tiny computer and a lot of care about where you put them. So is a jet engine's instrumentation. You can build the first on a kitchen table and learn most of what matters about the second.",
  surprise: "Every sensor lies about time. A thermometer doesn't show the temperature now. It shows a smoothed memory of the last few seconds. A thick probe in a kitchen can be 15 seconds behind. Mine in the exhaust are a second or two behind, in a machine that can overheat in less.",
  intuition: `<p>Reading about sensors is one thing. Watching your own probe crawl up to the right answer, late, is another. This stop is a lab. You can do it twice: right here with a virtual rig, and then for real with about £35 (US$45) of parts.</p>
<p>Three things every instrumentation engineer checks before trusting a number:</p>
<p><b>Is it right when nothing is changing?</b> Calibrate against things you know: melting ice is 0 °C. Boiling water is 100 °C only at sea level.</p>
<p><b>How late is it when things change?</b> Give it a sudden step and time how long it takes to get 63% of the way. That's its time constant.</p>
<p><b>How much does it wobble?</b> Log it when nothing is happening. The spread is your noise.</p>`,
  bench: 'rig', benchTitle: 'The virtual rig',
  chips: [
    ['sEGT', 'EGT probes', 'Sheathed, shielded, and a second or two slow.'],
    ['eec', 'Where the cold end is', 'Inside my box. That\'s why I measure my own temperature before I believe any thermocouple.'],
    ['sEGT', "Why they're wired in a ring", 'Eight probes joined in parallel give me their average in one voltage: smooth, and tolerant of one broken probe. The price: one hot streak gets diluted (Stop 1).']
  ],
  maths: {
    steps: [
      ['Step response of a first-order sensor.', EQ('<var>T</var>(<var>t</var>) = <var>T</var><sub>end</sub> + (<var>T</var><sub>start</sub> − <var>T</var><sub>end</sub>) <var>e</var><sup>−<var>t</var>/<var>τ</var></sup>', 'T of t equals T end plus T start minus T end times e to the minus t over tau'), 'At t = τ, e⁻¹ = 0.37 remains, so 63% is done. At 3τ, 95%. At 5τ, 99%.'],
      ['Two-point calibration: two knowns, two unknowns.', EQ('<var>a</var> = ' + Fr('<var>T</var><sub>2</sub><sup>true</sup> − <var>T</var><sub>1</sub><sup>true</sup>', '<var>T</var><sub>2</sub><sup>read</sup> − <var>T</var><sub>1</sub><sup>read</sup>') + ', &nbsp; <var>b</var> = <var>T</var><sub>1</sub><sup>true</sup> − <var>a</var> <var>T</var><sub>1</sub><sup>read</sup>', 'a equals the difference of true values over the difference of readings; b equals T1 true minus a times T1 read'), 'Then every later reading is corrected with T_true = a T_read + b.'],
      ['Averaging n independent samples shrinks random noise by √n.', EQ('<var>σ</var><sub>mean</sub> = ' + Fr('<var>σ</var>', Rt('<var>n</var>')), 'sigma of the mean equals sigma over root n'), 'It does nothing for a calibration error.'],
      ['Time constant from physics.', EQ('<var>τ</var> = ' + Fr('<var>m</var> <var>c</var>', '<var>h</var> <var>A</var>'), 'tau equals m c over h A'), 'Mass times heat capacity over how well the flow heats the surface. Faster air (bigger h) makes a probe quicker. So my EGT probes are quicker at take-off than at idle.']
    ],
    worked: [
      'Ice reads 1.4, boiling at 600 m (98.0 true) reads 97.1: <code>a = 98.0 / (97.1 − 1.4) = 1.0240</code>, <code>b = 0 − 1.0240 × 1.4 = −1.434</code>. A reading of 30.0 then means <code>30.0 × 1.0240 − 1.434 = 29.3 °C</code>.',
      'Lag: a probe with τ = 2.5 s, gas steps from 600 to 900 °C: after 1 s it reads <code>900 − 300 e^(−0.4) = 699 °C</code>. One second after the fire went up by 300 °C, I\'ve seen 99 of them.'
    ]
  },
  tries: [
    { id: 'tau', tier: 'basic', title: 'Time constant.', how: 'Switch the heat gun on. Drag the cursor on the plot to where the trace has covered 63% of the step and press "Read τ". Success within 15%. Repeat with another probe.', done: 'Ten times thicker, far more than ten times slower.' },
    { id: 'cal', tier: 'basic', title: 'Calibrate.', how: 'Plunge into ice, then into boiling water with your altitude set. Enter gain a and offset b for T_true = a T_read + b. Success: a within 1%, b within 0.3 °C.', done: 'Your rig now reads true. That\'s exactly how I trust a new probe.' },
    { id: 'lead', tier: 'challenge', title: 'Un-lie the probe.', how: 'Turn on lead compensation and set the assumed τ to your measured value. Then over-set it.', done: "This is exactly what I do with EGT. Faster, but twitchier. There's no free lunch, only a trade." },
    { id: 'noise', tier: 'challenge', title: 'Noise.', how: 'Leave everything steady for 10 s and read the spread. Is a 0.3 °C rise real?', done: 'No: it sits within the noise and the 0.25 °C steps. Average 20 samples and it becomes detectable.', ask: { q: 'Steady reading, spread about ±0.15 °C, steps of 0.25 °C. A single reading 0.3 °C higher than the last: real?', a: 1, o: [['Yes, it rose 0.3 °C', 'One sample can move a whole 0.25 °C step from noise alone.'], ['Not from one sample: it\'s within the noise. Average about 20 and it becomes detectable', 'Yes: averaging 20 shrinks the noise by about √20 ≈ 4.5.'], ['Never detectable', 'Averaging makes it detectable.'], ['Only after recalibrating', 'Calibration fixes gain and offset, not noise.']] } }
  ],
  deeper: `<ul><li><i>Uncertainty budgets</i> (Type A and Type B, root-sum-square; the ISO <i>Guide to the Expression of Uncertainty in Measurement</i>).</li>
<li><i>Thermocouple classes and tolerances</i> (IEC 60584: Class 1 type K is ±1.5 °C or 0.4%).</li>
<li><i>Recovery factor</i> of probes in high-speed flow: a probe in a fast stream reads between static and total temperature.</li>
<li><i>Sampling and aliasing:</i> sample at least 2x, in practice 5 to 10x, the highest frequency you care about, and filter before sampling.</li></ul>`,
  read: 'R. S. Figliola &amp; D. E. Beasley, <i>Theory and Design for Mechanical Measurements</i>; J. P. Holman, <i>Experimental Methods for Engineers</i>; the MAX31855 data sheet (Analog Devices/Maxim).',
  sources: 'Boiling point about 1 °C lower per 300 m: standard atmosphere and steam tables. Probe time constants are typical and will vary with your own probe and air speed.',
  rigCard: true,
  quiz: [
    { q: 'A probe with τ = 2 s sees a sudden 100 °C rise. After 2 s it shows a rise of about...', a: 1, o: [
      ['100', 'That would need about 5τ, 10 s.'],
      ['63', 'Yes: one time constant covers 63%.'],
      ['50', 'Half-way comes at about 0.69τ.'],
      ['37', '37% is what\'s left to go, not what\'s done.']] },
    { q: 'Water boils at 100 °C...', a: 1, o: [
      ['everywhere', 'Boiling point falls as air pressure falls.'],
      ['only at sea-level pressure; about 1 °C lower for every 300 m you climb', 'Yes. Set your altitude before you calibrate.'],
      ['only in clean pans', 'Clean pans can superheat a little, but the main effect is pressure.'],
      ['never exactly', 'At standard sea-level pressure it does, to within a tiny fraction.']] },
    { q: 'Averaging 100 readings fixes...', a: 1, o: [
      ['a wrong calibration', 'Averaging wrong numbers gives a precise wrong number.'],
      ['random noise, by a factor of 10', 'Yes: √100 = 10.'],
      ['lag', 'Averaging adds lag, if anything.'],
      ['all of these', 'Only the random part.']] },
    { q: 'Lead compensation makes a slow probe respond faster. The price is...', a: 1, o: [
      ['none', 'There\'s always a trade.'],
      ['amplified noise, and overshoot if you assume the wrong time constant', 'Yes. Faster, but twitchier.'],
      ['lower accuracy at steady state', 'At steady state the derivative is zero, so the reading is unchanged.'],
      ['a hotter probe', 'It\'s arithmetic; the probe doesn\'t know.']] }
  ],
  cando: 'Calibrate a temperature sensor, measure its time constant and noise, and state how far to trust a reading.',
  ex: ['rig']
});
