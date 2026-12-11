/* ---------------- Stop 6 · k2 ---------------- */
addStop({
  id: 'k2', clock: '00:00', moment: 'Take‑off', short: 'Take‑off', concept: 'Engine control laws & limiters', level: 3, needs: ['k1', 'c4'], comp: 'sPS3',
  job: "Give everything, but not faster than the compressor can take.",
  title: 'Take‑off. Give everything, but not faster than the compressor can take.',
  hook: "Cruise control doesn't floor the pedal when you ask for 70. It speeds up as fast as is sensible and it will not pass the limit, however hard you press. I'm that, with five limits at once.",
  surprise: "Nobody on this aircraft knows how much thrust the engine is making. There's no thrust sensor. I control fan speed (or a pressure ratio) because it tracks thrust closely, and I work out in advance what fan speed today's take-off thrust needs. And the fastest way to speed up isn't the most fuel. Past a certain amount, more fuel stops the engine accelerating at all.",
  intuition: `<p>The pilot's lever asks for a thrust. I turn that into a target fan speed for today's air temperature and pressure. Then I have one handle to get there: fuel.</p>
<p>If I only had the speed loop from Stop 4, a slam would throw the fuel valve wide open. Here's what that does. Extra fuel means hotter, puffier gas that can't squeeze through the turbine fast enough. Pressure backs up against the compressor. The compressor is already working as hard as its blades can manage at that speed. Push its back-pressure higher and the flow breaks down and reverses: a bang, flame out of the front, and no thrust. That's a surge.</p>
<p>So I carry a ceiling: the most fuel the compressor can stand at each speed. And a floor, because cutting fuel too fast on the way down blows the flame out.</p>
<p>Every moment, several rules each tell me how much fuel they'd allow: the speed loop, the acceleration ceiling, the maximum core speed, the maximum pressure, sometimes the maximum temperature. I take the <b>lowest</b> of those. Then I compare with the floors (deceleration, minimum flow) and take the <b>highest</b>. Lowest of the ceilings, highest of the floors. That one line is the heart of nearly every engine control ever flown.</p>`,
  bench: 'slam', benchTitle: 'The slam',
  chips: [
    ['sPS3', 'Compressor delivery pressure tap (PS3)', 'My acceleration ceiling is written as fuel divided by this pressure. If the compressor surges, this pressure collapses and my ceiling collapses with it: the fuel cut is automatic.'],
    ['vsv', 'HP compressor', 'Where surge happens. Its map, and why it has a surge line, is in ' + xl('m4') + '.'],
    ['tla', 'Thrust lever signal', "Two angle sensors on the lever, one for each of my channels. The lever isn't connected to the engine by anything but wire."],
    ['sN1', 'Fan speed sensor', 'My stand-in for thrust.']
  ],
  maths: {
    steps: [
      ['The target.', EQ('<var>N1</var><sub>target</sub> = <var>f</var>(lever angle, <var>T</var><sub>inlet</sub>, <var>P</var><sub>ambient</sub>, Mach, bleed state)', 'N1 target is a function of lever angle, inlet temperature, ambient pressure, Mach number and bleed state'), 'A table worked out by the performance engineers (' + xl('c4') + '). Engines from Pratt &amp; Whitney and Rolls-Royce often use engine pressure ratio, EPR = P_exhaust / P_inlet, or a related ratio, instead of N1.'],
      ['Why fuel is scheduled against pressure. The turbine inlet nozzle is choked, so the flow it passes obeys a fixed law, with P4 ≈ P3.', EQ(Fr('<var>ṁ</var><sub>air</sub> ' + Rt('<var>T</var><sub>4</sub>'), '<var>P</var><sub>4</sub>') + ' = const &nbsp;⇒&nbsp; ' + Fr('<var>ṁ</var><sub>f</sub>', '<var>P</var><sub>3</sub>') + ' ∝ ' + Fr('<var>ṁ</var><sub>f</sub> / <var>ṁ</var><sub>air</sub>', Rt('<var>T</var><sub>4</sub>')), 'm dot air root T4 over P4 is constant, so fuel over P3 is proportional to fuel-air ratio over root T4'), 'Fuel divided by P3 is a measure of fuel-air ratio that I can compute from two things I can measure. Limit it, and I limit how hot and how back-pressured the engine gets, at any altitude, without needing an airflow sensor.'],
      ['Correcting for the day.', EQ('<var>N</var><sub>2</sub>/' + Rt('<var>θ</var>') + ', &nbsp; ' + Fr('<var>ṁ</var><sub>f</sub>', '<var>P</var><sub>3</sub> ' + Rt('<var>θ</var>')) + ', &nbsp; <var>θ</var> = <var>T</var><sub>inlet</sub> / 288.15 K', 'corrected speed N2 over root theta, corrected fuel over P3 root theta, theta equals inlet temperature over 288.15 kelvin'), 'Use these on the axes and one curve serves all conditions (' + xl('m4') + ').'],
      ['The selection.', EQ('<var>ṁ</var><sub>f</sub> = max( min( gov, accel, N2max, P3max, Tmax ), decel, min-flow )', 'fuel equals the max of: the min of the governor, acceleration, N2 max, P3 max and T max limits; the deceleration limit; and minimum flow'), 'Lowest of the ceilings, highest of the floors.'],
      ['Acceleration.', EQ(Fr('d<var>N</var><sub>2</sub>', 'd<var>t</var>') + ' ∝ <var>ṁ</var><sub>f</sub> − <var>ṁ</var><sub>f, steady</sub>(<var>N</var><sub>2</sub>)', 'd N2 by d t is proportional to fuel minus steady fuel at N2'), 'Excess fuel over what holds the speed is what accelerates. The local time constant is 1/(K_A dṁ_f,ss/dN₂): about 2.7 s at idle and 0.35 s at take-off. The engine is sluggish at idle and sharp at high power.']
    ],
    worked: [
      '<code>P3 = 12.6 bar</code> at N2 = 80%. Steady fuel there: <code>0.445 kg/s</code>. So the running line is at <code>0.445 / 12.6 = 0.0354 kg/s per bar</code>.',
      'The pilot has slammed: the speed loop is asking for more than the valve can pass, over 1.5 kg/s.',
      'Acceleration ceiling at 1.38 times the running line: <code>1.38 × 0.0354 × 12.6 = 0.614 kg/s</code>. Surge would begin at about <code>0.0491 × 12.6 = 0.618 kg/s</code>.',
      'Lowest ceiling wins: I deliver 0.614 kg/s. The speed loop wanted two and a half times that. The excess over steady, <code>0.614 − 0.445 = 0.169 kg/s</code>, is what\'s spinning the engine up: <code>dN2/dt = 0.6 × 0.169 ≈ 10% per second</code>.',
      'Notice how close 0.614 is to 0.618. That default schedule only works on a brand-new engine. Try the worn one.'
    ]
  },
  tries: [
    { id: 'predict', tier: 'basic', title: 'Predict first: to accelerate fastest I should add...', how: 'Answer in the bench before your first slam.', done: 'As much as keeps me just clear of the surge line.' },
    { id: 'both', tier: 'basic', title: 'Slam it with the limiters on. Then switch them off and slam again.', how: 'Two slams from ground idle, one with Limiters on, one with them off.', done: 'With me: about 7 s to 95%. Without me: a surge within a second and you never got there.' },
    { id: 'chop', tier: 'basic', title: 'Chop to idle with the limiters off.', how: 'From take-off power, Limiters off, press "Chop to idle".', done: 'Flame-out. The flame needs a minimum richness. I ease the fuel down so it keeps burning.' },
    { id: 'draw', tier: 'challenge', title: 'Draw a better schedule.', how: 'Drag the five handles. Then press "Test new and worn": I slam both and report the slower time. Under 8.0 s on both is success; under 7.5 s is Expert.', done: 'Real schedules leave margin for wear, gusty crosswinds distorting the intake air, cold-soaked engines and engine-to-engine scatter. That stack of margins is why engines feel slow at the bottom.' },
    { id: 'fidle', tier: 'challenge', title: 'From flight idle.', how: 'Choose "From flight idle" and slam. About 4 s.', done: "The rule book asks for 95% thrust within 5 s from flight idle. That's why idle in the air is kept higher than idle on the ground: so a go-around is never more than a few seconds away." }
  ],
  deeper: `<ul><li><i>N-dot control.</i> Many modern controls schedule the acceleration itself, dN2/dt against corrected speed, and close a loop on it, keeping fuel/P3 as a back-up ceiling. Acceleration times then stay consistent as the engine wears; the price is that a worn engine is driven closer to surge to keep the promise.</li>
<li><i>Integrator management.</i> Seven loops share one valve; only one is in charge. Each of the others must be kept from winding up (Stop 4) so hand-overs are smooth.</li>
<li><i>Ratings and derate.</i> Take-off, maximum continuous, climb and idle are "ratings": tables of thrust against conditions. Airlines usually take off at reduced thrust (assumed-temperature or fixed derate) to save turbine life.</li>
<li><i>Rules.</i> 14 CFR 33.73 / CS-E 745 (power or thrust response), 14 CFR 25.119 (go-around: thrust available 8 s after moving the levers from flight idle), 14 CFR 33.28 / CS-E 50 (control systems), overspeed protection independent of the normal control.</li>
<li><i>Whether I limit temperature myself</i> differs between engines: some controls protect speeds and pressures automatically and leave the in-flight temperature red line to the crew, with automatic protection only during ground starts.</li>
<li><i>Beyond min-max.</i> The selector lets only one limit act at a time and is conservative near several limits at once. Research alternatives: model predictive control with explicit constraints, and conditionally active limit regulators (Stop 13).</li></ul>`,
  read: 'L. C. Jaw &amp; J. D. Mattingly, <i>Aircraft Engine Controls: Design, System Analysis, and Health Monitoring</i> (AIAA, 2009), ch. 3 to 5; H. A. Spang III &amp; H. Brown, "Control of jet engines", <i>Control Engineering Practice</i> 7 (1999) 1043-1059; J. Csank, R. D. May, J. S. Litt &amp; T.-H. Guo, "Control design for a generic commercial aircraft engine", AIAA 2010-6629 (NASA TM-2010-216811); Walsh &amp; Fletcher, ch. 8 "Transient performance"; H. Richter, <i>Advanced Control of Turbofan Engines</i> (Springer, 2012), chapter on limit protection.',
  sources: 'Thrust response: 95% of rated thrust within 5 s from flight idle, 14 CFR 33.73(b) / CS-E 745. Go-around: 14 CFR 25.119. EGT red line 950 °C: CFM56-7B type-certificate data sheet. Schedule, map and acceleration times are our model\'s.',
  quiz: [
    { q: 'What does the thrust lever command?', a: 1, o: [
      ['Fuel flow directly', 'The lever never touches fuel. I decide fuel.'],
      ['A thrust rating that I translate into a fan speed or pressure-ratio target', 'Yes. The lever is a request.'],
      ['Turbine temperature', 'Temperature is a limit I watch, not the target.'],
      ['The metering valve position', 'The valve is my output, not the pilot\'s.']] },
    { q: 'Why not simply measure thrust and control it?', a: 1, o: [
      ['It would be too slow', 'Speed isn\'t the problem; there\'s nothing to measure it with.'],
      ["There's no practical thrust sensor on a flying engine, so a measurable stand-in is used", 'Yes: fan speed or a pressure ratio.'],
      ['Regulations', 'No rule forbids it. Physics and practicality do.'],
      ["Thrust doesn't matter", "It's the whole point; we just can't measure it in flight."]] },
    { q: 'During a slam, the fuel is set by...', a: 1, o: [
      ['the speed governor', 'It asks for far more, but it isn\'t the lowest ceiling.'],
      ['the acceleration schedule, because it\'s the lowest of the ceilings', 'Yes. Watch "Who\'s driving?" during a slam.'],
      ['the deceleration schedule', "That's a floor for chops, not a ceiling for slams."],
      ['the pilot', 'The pilot only asked. I decide how fast to grant it.']] },
    { q: 'The acceleration ceiling is written as fuel/P3 rather than plain fuel flow because...', a: 1, o: [
      ['P3 is easy to display', 'Display has nothing to do with it.'],
      ['it tracks fuel-air ratio at any altitude, and it cuts fuel by itself if the compressor surges and P3 collapses', 'Yes. Self-protection built into the arithmetic.'],
      ['it saves fuel', 'It limits fuel; savings aren\'t the aim.'],
      ['P3 never changes', 'P3 changes a lot, which is exactly why it\'s useful.']] },
    { q: 'A schedule tuned to the edge on a new engine is a bad idea because...', a: 1, o: [
      ['new engines are weaker', 'New engines have the most margin, not the least.'],
      ['wear, intake distortion and engine-to-engine scatter all lower the surge line', 'Yes. Try the worn engine.'],
      ['fuel is denser when cold', 'True but small; it\'s not the reason.'],
      ['the pilot may not slam', 'The schedule must be safe for the slam that does come.']] }
  ],
  cando: 'Read a fuel/P3 map, explain each limiter, and predict what a control will do in a slam or a chop.',
  ex: ['ex02']
});

/* ---------------- Stop 7 · k5 ---------------- */
addStop({
  id: 'k5', clock: '00:20', moment: 'Rotation', short: 'Rotation', concept: 'Variable geometry & actuators', level: 3, needs: ['k4', 'm4'], comp: 'vsv',
  job: 'Re-shape the compressor as it speeds up.',
  title: 'Rotation. Re-shape the compressor while it speeds up.',
  hook: "Venetian blinds. You don't open them the same amount at noon and at dusk. A compressor's front rows of vanes are blinds, and I tilt them all the way from idle to take-off.",
  surprise: 'To help the compressor at low speed I partly close its front end, and I throw away air it has just compressed. A ten-stage compressor is designed for one speed. At any other speed its front and back disagree about how much air there should be, and my job is to keep the peace.',
  intuition: `<p>A compressor squeezes air in many small steps. At full speed each row is shaped to hand the next one exactly the right flow. Air leaving the back is squeezed to a fraction of the volume it had at the front, so the back passage is narrow.</p>
<p>Now run it at 60% speed. It compresses far less, so the air at the back is nowhere near as dense. It's bulky, and it jams in that narrow back passage like ten lanes of traffic meeting a two-lane tunnel. The jam backs up to the front rows. Air there slows right down, meets the spinning blades at too steep an angle, and they stall, the same way a wing stalls.</p>
<p>Two cures, and I use both. <b>Turn the front vanes</b> (the variable stator vanes) more closed, so the slow air is steered to meet the blades at a kinder angle. And <b>open doors</b> behind the low-pressure compressor (variable bleed valves) to let the surplus spill into the bypass duct, clearing the jam.</p>
<p>As speed rises I open the vanes and shut the doors, following a schedule against speed. I move them with fuel pressure, steered by a tiny electric valve, and I measure where they actually are.</p>`,
  bench: 'vg', benchTitle: 'Bend the compressor',
  chips: [
    ['vsv', 'Variable vanes', 'The inlet guide vanes and the first three or so stator rows of the HP compressor. Each vane has a little lever arm.'],
    ['vsv', 'Unison rings', 'One ring per row links every lever, so about a hundred vanes move as one.'],
    ['vsvram', 'Actuator', 'A fuel-pressure ram. Inside it a sensor measures the rod position, twice, once for each of my channels.'],
    ['vbv', 'Bleed doors', 'A ring of doors between the two compressors.'],
    ['hmu', 'Servo valve', "A few thousandths of an amp move a tiny jet that steers 60 bar of fuel. That's my power steering."]
  ],
  maths: {
    steps: [
      ['Incidence is the angle between where the air is going and where the blade points (like rain hitting you at an angle when you run).', EQ('tan <var>β</var><sub>1</sub> = ' + Fr('<var>U</var> − <var>V</var><sub>x</sub> tan <var>α</var><sub>1</sub>', '<var>V</var><sub>x</sub>'), 'tan beta 1 equals U minus V x tan alpha 1, over V x'), 'At low speed the jam makes V_x fall faster than U. β₁ grows. Turning the vane (raising α₁) brings it back.'],
      ['Corrected speed is what the compressor\'s aerodynamics feel.', EQ('<var>N</var><sub>c</sub> = ' + Fr('<var>N</var>', Rt('<var>T</var><sub>in</sub> / <var>T</var><sub>ref</sub>')), 'N corrected equals N over root of T in over T ref'), 'Hot inlet air has a higher speed of sound, so the same rpm is a lower Mach number. I schedule vanes on corrected speed, not rpm.'],
      ['The actuator is its own small control loop.', EQ(Fr('d<var>x</var>', 'd<var>t</var>') + ' = <var>K</var> (<var>x</var><sub>cmd</sub> − <var>x</var>), rate-limited', 'd x by d t equals K times x command minus x, rate limited'), 'Position is measured by an LVDT (a transformer whose output changes as an iron core slides in it).']
    ],
    worked: [
      'Hot day, +30 °C at the intake. <code>T25 = 376 × 318/288 = 415 K</code>.',
      'At 100% rpm: <code>N_c = 100% × √(376/415) = 95.2%</code>. On our schedule the vanes are just reaching fully open there.',
      'On a +35 °C day (<code>N_c = 94.4%</code>) they sit about 1° short of open. Same rpm on the gauge, different compressor underneath. That\'s also why a hot-day take-off has less airflow and less thrust.'
    ]
  },
  tries: [
    { id: 'hand', tier: 'basic', title: 'By hand.', how: 'Choose "By hand", press Accelerate and work the vane slider to keep the incidence arc from turning orange for the whole 7 s.', done: 'You just flew a schedule. Mine is that curve, stored as a table.' },
    { id: 'jamopen', tier: 'basic', title: 'Vanes jammed open at idle. Accelerate.', how: 'Under More to try, press "Vanes jammed open", then Accelerate.', done: 'Front rows stalled. The engine hangs or surges.' },
    { id: 'jamclosed', tier: 'challenge', title: 'Vanes jammed closed. How much take‑off thrust is left?', how: 'Under More to try, press "Vanes jammed closed", accelerate to 100% and read the thrust.', done: "About 70%, and hot. Closed is the safer direction for surge, costly for thrust. That's why on many engines the linkage is designed to drift towards closed if it loses pressure." },
    { id: 'doors', tier: 'challenge', title: 'Chop to idle with the bleed doors stuck shut.', how: 'Under More to try, press "Bleed doors stuck shut", then "Chop to idle".', done: "On the way down it's the low-pressure compressor that's in trouble: the core slows quickly, swallows less, and the booster is left pushing against a closed door." },
    { id: 'design', tier: 'challenge', title: 'Design for hot and cold.', how: 'Drag the three schedule handles, then "Test hot and cold" under More to try: at least 10 points of margin through a 7 s acceleration on a +35 °C day and a −30 °C day.', done: 'A schedule on corrected speed, with margin both ways.' }
  ],
  deeper: `<ul><li><i>Rotating stall and hysteresis:</i> once stalled, a compressor may not un-stall until speed or back-pressure has changed a lot; start schedules are designed around it (${xl('m4')}).</li>
<li><i>Schedule biasing:</i> transient resets (more closed during a fast acceleration), rain and hail ingestion logic, and corrections for the temperature the metal has actually reached (a cold engine has bigger tip clearances and less margin).</li>
<li><i>Other things I move:</i> transient bleed valves; turbine case cooling valves for <b>active clearance control</b> (I blow cool air on the outside of the turbine case to shrink it on to the blade tips and save about 1% fuel at cruise: cooling the engine to make it more efficient); on military engines, the nozzle area.</li>
<li><i>Failure accommodation:</i> dual-coil servo valves, dual position sensors, and a defined fail-safe drift direction.</li>
<li><i>Research:</i> active stall control (sensing the precursors of stall and acting within a few rotor turns), electric actuators replacing fuel-draulics.</li></ul>`,
  read: 'N. A. Cumpsty, <i>Compressor Aerodynamics</i> (Krieger, 2004), chapter on off-design and stall; Linke-Diesinger, "Compressor airflow control"; Jaw &amp; Mattingly ch. 2; J. D. Paduano, E. M. Greitzer &amp; A. H. Epstein, "Compression system stability and active control", <i>Annu. Rev. Fluid Mech.</i> 33 (2001).',
  sources: 'Number of variable rows and fail-safe direction vary by engine. Active clearance control saving of about 1% is a typical textbook figure. Schedule, incidence and margin numbers are our model\'s.',
  quiz: [
    { q: 'At low speed the front stages tend to stall because...', a: 1, o: [
      ['they spin too fast', 'They spin slower, not faster.'],
      ["the rear stages can't pass the bulky, barely-compressed air, so flow at the front slows and meets the blades too steeply", 'Yes. Ten lanes into a two-lane tunnel.'],
      ['the fuel is cold', 'Fuel temperature doesn\'t reach the compressor.'],
      ['the vanes are closed', 'Closing the vanes is the cure, not the cause.']] },
    { q: 'Closing the variable vanes at low speed...', a: 1, o: [
      ['blocks the engine', 'It reduces flow a little, on purpose, but it doesn\'t block it.'],
      ['steers the slow air on to the blades at a better angle', 'Yes. Like tilting a blind to meet the light.'],
      ['raises pressure ratio', 'At low speed it trades a little pressure ratio for stability.'],
      ['saves fuel directly', 'Any saving is indirect; the purpose is stall margin.']] },
    { q: 'Vanes are scheduled on corrected speed because...', a: 1, o: [
      ["it's easier to measure", 'It needs two measurements instead of one.'],
      ['blade aerodynamics depend on Mach number, which depends on speed and inlet temperature together', 'Yes. Same rpm, different compressor on a hot day.'],
      ['rpm sensors drift', 'They don\'t; speed is measured very precisely.'],
      ['tradition', 'It\'s physics.']] },
    { q: 'In a rapid deceleration, which compressor is at risk and what helps?', a: 1, o: [
      ['HP; close vanes', 'On the way down the HP spool slows and swallows less; it\'s the booster upstream that gets squeezed.'],
      ['The low-pressure booster; open the bleed doors', 'Yes. Let the surplus spill into the bypass.'],
      ['The fan; more fuel', 'Fuel won\'t help a compressor that\'s being back-pressured.'],
      ['None', 'The booster is genuinely at risk.']] },
    { q: "Bleeding away air you've paid to compress is worth it when...", a: 1, o: [
      ['never', 'Sometimes it\'s the cheapest way to keep the engine running.'],
      ['the alternative is a stalled compressor', 'Yes.'],
      ['at take-off', 'At take-off the doors are shut: every kilogram is wanted.'],
      ['to cool the cabin', 'Cabin air is a different bleed (Stop 9).']] }
  ],
  cando: 'Explain and sketch a vane and bleed schedule, and predict the symptoms of each actuator failure.',
  ex: []
});

/* ---------------- Stop 8 · k3 ---------------- */
addStop({
  id: 'k3', clock: '01:10', moment: 'Bird, 1,500 ft', short: 'Bird', concept: 'FADEC architecture', level: 3, needs: ['k2'], comp: 'eec',
  job: 'A sensor is lying. Decide which.',
  title: 'A thump. One of my sensors is lying. Decide which.',
  hook: "An airliner has two pilots so one can catch the other's mistake. But when two pilots disagree, who's right? Someone with one watch knows the time. Someone with two is never sure.",
  surprise: "Two computers aren't automatically safer than one. Two channels that disagree tell you something is wrong, not which one. And two identical channels share everything identical: the same software, the same design, the same bird. Doubling protects you from random failures. It does nothing against a mistake you made twice.",
  intuition: `<p>"Full authority" means there's no mechanical back-up behind me. No cable from the lever, no spare hydraulic brain. If I stop, the engine stops being controlled. So I'm built not to stop.</p>
<p>Inside this box there are two of me: channel A and channel B. Each has its own processor, its own power supply, its own wires to its own half of every important sensor, and its own coil in every valve. One of us is in control. The other runs the same sums in step, ready to take over within one tick, about a fiftieth of a second. We swap who leads on every start so a hidden fault in either gets found.</p>
<p>A link between us lets each see the other's sensor readings. Now I can compare. And comparing is where it gets interesting, because every reading has to pass three questions before I believe it:</p>
<p><b>Is it possible?</b> An intake temperature of 300 °C isn't. (Range check.)<br><b>Could it have changed that fast?</b> Fan speed can't fall from 90% to zero in a fiftieth of a second. (Rate check.)<br><b>Does it agree with its twin, and with what the rest of the engine implies?</b> (Cross-check, and a check against a model.)</p>
<p>If one channel loses too much, the other takes over. If both lose the same sensor, I fall back on an estimate. The aim: any single failure, and many double ones, and the pilot notices nothing but a message.</p>`,
  bench: 'fadec', benchTitle: 'Who do you believe?',
  chips: [
    ['eec', 'The box', 'On the fan case: the coolest, calmest place on the engine, on rubber mounts, cooled by air. Built to shrug off lightning.'],
    ['eec', 'Two boards', 'Channel A and channel B, side by side with a wall between them. Each could run the engine alone.'],
    ['eec', 'The link', 'The cross-channel data link: how my two halves compare notes.'],
    ['sT12', 'Double sensors', 'One probe, two separate windings.'],
    ['hmu', 'Double coils', 'The metering valve\'s torque motor has a coil for each channel.'],
    ['pma', 'My own generator', 'Each channel has its own winding in it.']
  ],
  maths: {
    steps: [
      ['Chance of failing in a flight. For a constant failure rate λ:', EQ('<var>P</var> = 1 − <var>e</var><sup>−<var>λt</var></sup> ≈ <var>λt</var>', 'P equals one minus e to the minus lambda t, approximately lambda t'), 'when λt is small.'],
      ['Two independent channels both failing.', EQ('<var>P</var> ≈ (<var>λt</var>)<sup>2</sup>', 'P is approximately lambda t squared'), 'Squaring a small number makes it very small. That\'s the appeal.'],
      ["But they're never fully independent. With a fraction β of failures hitting both:", EQ('<var>P</var> ≈ (<var>λt</var>)<sup>2</sup> + <var>β</var><var>λt</var>', 'P is approximately lambda t squared plus beta lambda t'), 'The second term is not squared. It usually wins.'],
      ["And a fault I don't notice is as bad as having no spare. With coverage c:", EQ('+ (1 − <var>c</var>) <var>λt</var>', 'plus one minus c, times lambda t'), 'Detection matters as much as duplication.']
    ],
    worked: [
      'λ = 100 per million hours per channel, 5 h flight. One channel: <code>λt = 5×10⁻⁴</code>: one flight in 2,000. Nowhere near good enough.',
      'Two, independent: <code>(5×10⁻⁴)² = 2.5×10⁻⁷</code>: one in 4 million.',
      'Let just 2% of failures be common: <code>0.02 × 5×10⁻⁴ = 1×10⁻⁵</code>: one in 100,000. Forty times worse than the independent sum, from a 2% leak. Common causes, not random double failures, decide how safe a redundant system really is.',
      'With 99% coverage: <code>0.01 × 5×10⁻⁴ = 5×10⁻⁶</code>. Also bigger than the double failure. Detecting faults matters as much as having spares.'
    ]
  },
  tries: [
    { id: 'voter', tier: 'basic', title: 'Be the voter.', how: 'Press "Thump: fly through the bird", then play the six cases. Pass with 5 of 6.', done: 'You think like a voter now.' },
    { id: 'break', tier: 'basic', title: 'Break me.', how: 'Under More to try, inject single faults (one at a time, Reset between) until the pilot would notice a thrust change. Try at least three.', done: 'One failure, no effect. That\'s the design target.' },
    { id: 'lotc', tier: 'challenge', title: 'Find a combination that loses thrust control with the model on.', how: 'Then find a single button that does it by itself.', done: "The dangerous faults aren't the ones that break one of me. They're the ones that break both the same way." },
    { id: 'hidden', tier: 'challenge', title: 'The hidden one.', how: 'Under More to try, with "Pressure line A freezes" active, expose it by moving the lever.', done: 'A frozen sensor passes range and rate checks. Only a change in conditions, compared against a twin or a model, reveals it.' }
  ],
  deeper: `<ul><li><i>Time-limited dispatch.</i> An aircraft may depart with certain FADEC faults present for a limited time (a "short time" of the order of a hundred-odd flight hours and a "long time" of a few hundred), justified by a reliability analysis of the degraded system. See SAE ARP5107 and FAA guidance on time-limited dispatch.</li>
<li><i>Targets.</i> Loss of thrust control is typically required to be rarer than about 10 events per million engine flight hours for this class, in typical regulatory guidance.</li>
<li><i>Architectures.</i> Dual-channel active/standby is the norm for engines; flight controls often use three or four lanes with voting, and sometimes dissimilar hardware or software. Why engines don't: two engines already give the aircraft a second, independent thrust source.</li>
<li><i>Analytical redundancy.</i> Using a model as a third "sensor" is the bridge to Stop 13.</li>
<li><i>Environment.</i> Lightning, high-intensity radio fields and vibration qualification follow RTCA DO-160.</li>
<li><i>Distributed control.</i> Research aims to replace the one big box and its heavy harness with smart sensors and actuators on a data bus, which needs electronics that survive 200 °C or more.</li></ul>`,
  read: 'Jaw &amp; Mattingly ch. 6; Linke-Diesinger, "FADEC"; 14 CFR 33.28 and FAA AC 33.28-3; EASA CS-E 50 with its AMC; SAE ARP5107 (time-limited dispatch); SAE ARP4761 (safety assessment); D. E. Culley et al., "Concepts for distributed engine control", AIAA 2007-5709 (NASA TM-2007-214994).',
  sources: 'Dispatch intervals and loss-of-thrust-control targets are described generally; check the current FAA AC 33.28 series and SAE ARP5107 for figures. Signal values, tolerances and health scores are our model\'s.',
  quiz: [
    { q: '"Full authority" means...', a: 1, o: [
      ['the pilot has no say', 'The pilot still commands; I decide how.'],
      ['there is no mechanical back-up control behind the electronic one', 'Yes. So I\'m built not to stop.'],
      ['it controls the whole aircraft', 'Only its engine.'],
      ['it can exceed limits', 'It does the opposite: it enforces them.']] },
    { q: "A and B disagree about EGT by 35 °C and there's no model. The sensible choice is...", a: 2, o: [
      ['average them', 'The average of a right and a wrong number is a wrong number.'],
      ["trust A, it's in control", 'Being in control doesn\'t make A\'s sensor right.'],
      ['assume the higher one, the safe side for the turbine', 'Yes. Better to give up a little thrust than cook the turbine.'],
      ['ignore both', 'Then I\'m blind to the turbine. Safe side is better.']] },
    { q: 'Why do the channels swap the lead on every start?', a: 1, o: [
      ['Even wear', 'Electronics don\'t wear that way.'],
      ['So a fault in the standby channel is exposed instead of lying hidden until it\'s needed', 'Yes.'],
      ['To save power', 'Both run all the time anyway.'],
      ['Pilots request it', 'It\'s automatic.']] },
    { q: 'Which threat does a second identical channel NOT reduce?', a: 2, o: [
      ['A broken wire', 'Each channel has its own wires; a second channel covers this.'],
      ['A failed power supply', 'Each channel has its own supply.'],
      ['An error in the software both run', 'Yes: both would make the same mistake at the same moment.'],
      ['A failed processor chip', 'Each channel has its own processor.']] },
    { q: 'A sensor frozen at a believable value is caught by...', a: 2, o: [
      ['the range check', 'A believable value is in range.'],
      ['the rate check', 'A frozen value doesn\'t change at all, so no rate limit is broken.'],
      ['a cross-check against its twin or a model, and only once conditions change', 'Yes. Until then it looks perfect.'],
      ['nothing, ever', 'A model or twin catches it once the engine moves.']] }
  ],
  cando: 'Reason through a FADEC fault: which checks catch it, what the control falls back to, and whether the pilot notices.',
  ex: []
});

/* ---------------- Stop 9 · k9 ---------------- */
addStop({
  id: 'k9', clock: '06:00', moment: 'Climb', short: 'Climb', concept: 'Bleed & electrical power extraction', level: 3, needs: ['k8'], comp: 'bleed9',
  job: 'The aircraft wants its cut.',
  title: 'Climb. The aircraft wants its cut.',
  hook: "Switch on a car's air conditioning on a hill and you feel the engine sag. An airliner's cabin air, lights, ovens and hydraulics all come out of the engines the same way: borrowed.",
  surprise: "There are two ways to borrow from a jet engine, and they push it in opposite directions. Tapping compressed air moves the compressor away from surge. Loading the shaft with a generator moves it towards surge. And the same generator that's a rounding error at take-off is a serious burden at idle.",
  intuition: `<p>The air you breathe in an airliner cabin was, a few seconds earlier, part-way through an engine's compressor. It's tapped off, hot and squeezed, cooled, and fed to the cabin. That's <b>bleed air</b>. It also warms the wing and engine lips against ice.</p>
<p>The electricity comes from a generator on the gearbox, turned by the core shaft. So do the hydraulic pumps.</p>
<p>Both are taxes on the engine. Air I've spent fuel compressing and then give away never reaches the turbine to pay that work back, so I burn more and run hotter for the same thrust. Shaft power the generator takes is power the turbine must make on top of driving the compressor: more fuel again.</p>
<p>On a cool day at cruise nobody notices. On a hot day at a high airport, with the turbine already at its temperature limit, the difference decides whether the aircraft can take off with a full load.</p>`,
  bench: 'bleed', benchTitle: "The aircraft's cut",
  chips: [
    ['bleed9', 'Stage 5 and stage 9 ports', 'Two taps on the HP compressor. I use the lower, cooler one when it has enough pressure, and switch to the higher one at low power. CFM56-7B: 5th and 9th stages.'],
    ['prsov', 'Pressure regulating and shut-off valve', 'Holds the bleed pressure the aircraft wants, and shuts it off on command or on a fault.'],
    ['prsov', 'Precooler', 'Bleed air leaves the compressor at several hundred degrees. Fan air cools it to about 200 °C before it goes into the wing.'],
    ['gen', 'Generator', 'About 90 kVA on a 737. On a 787, which takes almost no bleed air, each engine drives two machines of about 250 kVA.'],
    ['rds', 'Radial drive shaft', 'Everything on the gearbox is a load on the core spool. That matters at idle.']
  ],
  maths: {
    steps: [
      ['What bleed air cost to make. Compressor work put into each kilogram up to the tap:', EQ('<var>w</var> = <var>c</var><sub>p</sub> (<var>T</var><sub>bleed</sub> − <var>T</var><sub>inlet</sub>), &nbsp; <var>P</var> = <var>ṁ</var><sub>bleed</sub> <var>w</var>', 'w equals c p times T bleed minus T inlet; power thrown away equals bleed flow times w'), 'That power was paid for with fuel and is given away.'],
      ['Why bleed raises turbine temperature.', '', 'The turbine still has to drive the whole compressor, with less gas passing through it: each kilogram must give up more energy, so it must arrive hotter.'],
      ['Why the two taxes move surge margin opposite ways.', '', '<i>Bleed</i>: the turbine inlet is a choked throat that passes a fixed corrected flow. With bleed, the compressor delivers more air than the throat has to swallow: the compressor is relieved; its working line drops, away from surge. <i>Shaft load</i>: the turbine needs hotter gas to make the extra power; hotter gas is bulkier; the throat passes less mass; the compressor is throttled; its working line rises towards surge.'],
      ['Why idle is the hard case.', EQ(Fr('<var>P</var><sub>load</sub>', '<var>P</var><sub>turbine</sub>'), 'P load over P turbine'), 'Same load, much smaller turbine power at idle, much bigger share.']
    ],
    worked: [
      'Cabin air. Rules call for about 0.25 kg of fresh air per person per minute (0.55 lb/min). 180 people: <code>45 kg/min = 0.75 kg/s</code>, so about 0.375 kg/s per engine. Core airflow at cruise is about 20 kg/s: a bleed of nearly 2%.',
      'Its cost: tapped at about 200 K above intake temperature: <code>P = 0.375 × 1005 × 200 ≈ 75 kW</code> per engine of compressor work, given to the cabin.',
      'The generator: 75 kW. At take-off the HP turbine makes about 25 MW: the load is 0.3%. At idle the same turbine makes about 1 MW: now it\'s 7.5%. Same toaster, twenty-five times the burden.'
    ]
  },
  tries: [
    { id: 'predict', tier: 'basic', title: 'Predict first: taking air out of the compressor makes surge...', how: 'Answer in the bench.', done: 'Less likely. The working line drops.' },
    { id: 'hot', tier: 'basic', title: 'Hot-day take‑off, two packs on stage 5. Get under the EGT limit without giving up thrust.', how: 'Set Bleed to two packs (3.5%): you go over the limit by about 5 °C. Get back under it without giving up thrust.', done: 'A real procedure: the bleeds-off take-off.' },
    { id: 'cost', tier: 'basic', title: 'At cruise, which costs more fuel: 2% bleed from stage 9, or 150 kW of shaft power?', how: 'Try each and answer below.', done: 'Bleed: about 3.0%. Shaft: about 1.5%. That gap is the argument for the more-electric aircraft; the 787\'s makers claimed a few percent of fuel from it.', ask: { q: 'At cruise, which costs more fuel?', a: 0, o: [['2% bleed from stage 9 (about +3.0%)', 'Yes: 1.5% per 1% of bleed, so 3.0%.'], ['150 kW of shaft power (about +1.5%)', 'Shaft power costs about 1.0% per 100 kW at cruise: 1.5%. Bleed costs twice that.'], ['They cost the same', 'Try each on the bench: one is twice the other.'], ['Neither costs anything at cruise', 'Both cost fuel; it\'s just less noticeable than on a hot day.']] } },
    { id: 'icing', tier: 'challenge', title: 'Idle descent into icing: 3% bleed for anti-ice plus 300 kW electrical. Keep surge margin above 8 points.', how: 'Choose Idle descent, set Bleed to 3% and the generator to 300 kW (under More to try). Read the margin, and fix it.', done: "This is why idle isn't one number. I raise it when the aircraft's demands need it, and descent then burns more fuel." }
  ],
  deeper: `<ul><li><i>Handling bleeds are the same physics used on purpose</i> (Stop 7): open a bleed, lower the working line.</li>
<li><i>More-electric and hybrid engines.</i> Large electrical offtakes, especially from the HP spool at low power, squeeze surge margin and raise idle. Proposed answers: generators on the LP spool, power transfer between spools, energy storage to cover transients, and control laws that coordinate the electrical system with the engine ("turbine electrified energy management").</li>
<li><i>Installation accounting.</i> Thrust and fuel-burn figures are quoted "uninstalled" or "installed" with stated bleed and power offtakes; comparing engines without checking this is a classic mistake (${xl('c4')}).</li>
<li><i>Air quality.</i> Bleed air shares the compressor with oil-lubricated bearings behind seals; seal design and monitoring are an active topic.</li></ul>`,
  read: 'Walsh &amp; Fletcher, ch. 5 to 7 (off-design, bleed and power offtake effects); Moir &amp; Seabridge, <i>Aircraft Systems</i>, pneumatic and electrical chapters; M. Sinnett, "787 no-bleed systems", <i>Boeing AERO</i> Q4 2007; NASA Glenn Research Center work on control of advanced geared turbofans and turbine electrified energy management (2017 onwards).',
  sources: 'Fresh air per occupant 0.55 lb/min: 14 CFR 25.831. Bleed ports 5th and 9th stage on the CFM56-7B: Boeing 737NG systems descriptions; Linke-Diesinger. Generators 90 kVA (737NG IDG) and 2 × 250 kVA per engine (787): Boeing; Sinnett, <i>AERO</i> Q4 2007. The 787 fuel saving is a manufacturer claim. All exchange rates are our model\'s, illustrative.',
  quiz: [
    { q: 'Cabin air on most airliners comes from...', a: 1, o: [
      ['a separate compressor in the tail', 'That\'s the APU, used on the ground. In flight it\'s the engines.'],
      ['the engine\'s compressor, tapped part-way along', 'Yes: bleed air.'],
      ['the exhaust', 'Far too hot and dirty.'],
      ['ram air only', 'Ram air at altitude is far too thin to breathe without compression.']] },
    { q: 'For the same thrust, taking bleed air makes turbine temperature...', a: 1, o: [
      ['fall', 'Less gas must do the same compressor work, so it must be hotter.'],
      ['rise', 'Yes.'],
      ['stay the same', 'The turbine has to work harder per kilogram.'],
      ['oscillate', 'It settles at a new, higher value.']] },
    { q: 'A generator load matters most at idle because...', a: 1, o: [
      ['the generator spins slowest', 'Its electrical load is the same; that\'s not the point.'],
      ["the turbine's own power is smallest there, so the same load is a far bigger share", 'Yes. Same toaster, twenty-five times the burden.'],
      ['fuel is coldest', 'Fuel temperature isn\'t involved.'],
      ['bleed is off', 'Bleed is often on at idle.']] },
    { q: 'Which lowers compressor surge margin?', a: 1, o: [
      ['Opening a bleed', 'Bleed relieves the compressor: margin rises.'],
      ['Adding shaft load', 'Yes. Hotter, bulkier gas throttles the compressor.'],
      ['Both', 'They push in opposite directions.'],
      ['Neither', 'Shaft load does.']] },
    { q: 'A "bleeds-off" take‑off is used on hot days at high airports to...', a: 1, o: [
      ['cool the cabin', 'The cabin gets warmer for a minute, if anything.'],
      ['recover the thrust that the temperature limit would otherwise take away', 'Yes.'],
      ['reduce noise', 'Noise isn\'t the reason.'],
      ['protect the generator', 'The generator is unaffected.']] }
  ],
  cando: 'Estimate what a given bleed or electrical load costs in fuel and temperature, and say which way it moves surge margin.',
  ex: ['ex08']
});
