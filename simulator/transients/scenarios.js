/* ============================================================================
   Jet Engine Academy · Transients & failures lab · scenario library
   Each scenario is plain text in the lab's scenario language (see sim.js), so a
   learner can open it, change any line and run it again. "expect" lines turn a
   scenario into a test: the lab's self-test runs every one of them.
   Browser: window.JT.Scenarios     Node: require('./scenarios.js')
   ============================================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.JT = root.JT || {};
  root.JT.Scenarios = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const S = [];
  const add = (o) => S.push(o);

  /* ------------------------------------------------------------ airliner */
  add({
    id: 'spool-up', group: 'Start here', engine: 'airliner', level: 1, kind: 'lesson',
    title: 'Why the throttle lags',
    hook: 'Floor the pedal in a car and the engine answers at once. Slam a jet engine\'s lever and you wait about five seconds. Why?',
    watch: 'Watch the fuel flow jump first, then the core (N2) and then the big fan (N1) catch up. The FADEC rides the acceleration schedule (the purple limit) so the compressor never stalls.',
    lessonText: 'A jet engine is two heavy spinning wheels. Fuel can only speed them up as fast as the extra turbine power can fight their inertia, and the FADEC holds fuel back so the compressor keeps its stall margin. Certification asks for idle to 95% take-off thrust in 5 seconds or less.',
    tryThis: ['Open the FADEC tab and drag the acceleration schedule down: the engine gets lazier.', 'Drag it up a lot and run again: faster, until the compressor surges.'],
    script: `title Why the throttle lags
engine airliner
init idle
at 1   note Slam the lever from idle to take-off
at 1   tla 100
at 12  tla 0
at 24  end
expect reach Fn > 111 before 7.5
expect never surge
expect never flameout
expect max EGT < 950`
  });
  add({
    id: 'start', group: 'Start here', engine: 'airliner', level: 1, kind: 'lesson',
    title: 'Starting a jet engine',
    hook: 'You can\'t just light a jet engine. It has to be spinning fast enough to blow its own fire through itself first.',
    watch: 'The air starter spins the core. At about 22% N2 the igniters fire and fuel goes in. Light-off is the moment EGT leaps. The starter lets go at 50% and the engine pulls itself up to idle.',
    lessonText: 'Below about 20% speed the compressor cannot squeeze the air enough to hold a flame or to let the turbine drive it. The starter does the work until the engine is self-sustaining. Watch EGT: the start limit is 725 °C.',
    tryThis: ['Try "Hot start", "Hung start" and "Wet start" next.'],
    script: `title Normal start
engine airliner
init off
at 1  start
at 45 end
expect event lightoff before 15
expect event idle before 40
expect max EGT < 725`
  });
  add({
    id: 'hot-start', group: 'Starting faults', engine: 'airliner', level: 2, kind: 'lesson',
    title: 'Hot start',
    hook: 'Too much fuel before there is enough air: like smothering a campfire with logs. It burns hot, slow and smoky.',
    watch: 'Too rich a start fuel schedule with a weak starter. EGT races past the 725 °C start limit and the FADEC aborts.',
    lessonText: 'Starting is a race between fuel and airflow. With low airflow (weak starter, tailwind, hot day) the fuel has too little air to heat, so the gas gets very hot before the turbine can speed up. A real hot start can cost a turbine.',
    tryThis: ['Delete the "set start.fuel" line and run again.', 'Turn the start limiter back on (remove "set start.egtLimit").'],
    script: `title Hot start
engine airliner
init off
at 0  set start.fuel x1.5
at 0  set start.ruMax 3
at 0  set start.egtLimit 3000
at 0  fault starterweak factor=0.75
at 1  start
at 40 end
expect event abort before 40
expect max EGT > 725`
  });
  add({
    id: 'hung-start', group: 'Starting faults', engine: 'airliner', level: 2, kind: 'lesson',
    title: 'Hung start',
    hook: 'Like a cyclist who stops pedalling on a hill before reaching the top: not enough push to keep climbing.',
    watch: 'The starter lets go too early and is weak. N2 stalls below idle with EGT high: a hung start. The FADEC aborts.',
    lessonText: 'Between light-off and idle the turbine barely makes more power than the compressor needs. If the starter drops out too early, or the compressor and turbine are inefficient at low speed, the engine just hangs there getting hot.',
    tryThis: ['Raise start.cutoutN2 back to 50.', 'Remove the weak starter fault.'],
    script: `title Hung start
engine airliner
init off
at 0  set start.cutoutN2 30
at 0  fault starterweak factor=0.8
at 1  start
at 45 end
expect event abort before 45
expect never idle`
  });
  add({
    id: 'wet-start', group: 'Starting faults', engine: 'airliner', level: 2, kind: 'lesson',
    title: 'Wet start',
    hook: 'Fuel goes in but nothing lights. Now the engine is full of fuel waiting for a spark.',
    watch: 'Igniters off. Fuel flows, nothing lights. After 10 s the FADEC aborts and keeps motoring to blow the fuel out, so the next attempt does not torch.',
    lessonText: 'Unburnt fuel pools in the combustor. Light it later and it all goes at once: a "torching" start with a flame out of the tailpipe. Dry motoring clears it.',
    tryThis: ['Add "at 30 ign auto" and "at 32 start" to try again after clearing.'],
    script: `title Wet start
engine airliner
init off
at 0  ign off
at 1  start
at 45 end
expect event abort before 30
expect never lightoff`
  });
  add({
    id: 'surge-accel', group: 'Surge and stall', engine: 'airliner', level: 2, kind: 'lesson',
    title: 'Surge from an over-eager acceleration',
    hook: 'Blow too hard into a straw and it pushes back at you. A compressor does the same, violently.',
    watch: 'The acceleration schedule is set 60% too high. Fuel floods in, pressure behind the compressor shoots up and the operating point runs over the surge line on the map. Bang: flow reverses.',
    lessonText: 'The compressor can only push air uphill against a pressure it can hold. Extra fuel heats the gas, which chokes the turbine and raises pressure behind the compressor. Cross the surge line and the flow breaks down and reverses for a moment: a surge. The FADEC detects the pressure collapse, cuts fuel and opens bleed valves, then trims its own acceleration schedule so the second attempt clears the surge line.',
    tryThis: ['Change x1.6 to x1.2: fast and safe.', 'Turn off surge recovery: "at 0 set surge.recover off".'],
    script: `title Surge from over-fuelling
engine airliner
init idle
at 0  set accel x1.6
at 1  tla 100
at 15 end
expect event surge before 4
expect never flameout
expect at 10 Fn > 110`
  });
  add({
    id: 'vsv-misrig', group: 'Surge and stall', engine: 'airliner', level: 3, kind: 'lesson',
    title: 'Mis-rigged variable vanes',
    hook: 'Like a sail set at the wrong angle: the wind is there, but it stalls instead of pushing.',
    watch: 'The VSVs are rigged 14° too open. At low speed the front stages are overloaded, the margin vanishes and the engine surges on the first acceleration.',
    lessonText: 'Variable stator vanes close at low speed so the front stages meet the air at a gentle angle. Open them too far and the blades stall. This is a real maintenance error that has caused surges on test runs.',
    tryThis: ['Change deg=-14 to deg=-6.'],
    script: `title VSVs mis-rigged
engine airliner
init idle
at 0  fault vsvmisrig deg=-14
at 2  tla 100
at 15 end
expect event surge before 10`
  });
  add({
    id: 'rain-flameout', group: 'Flameout and relight', engine: 'airliner', level: 2, kind: 'lesson',
    title: 'Flameout in a hailstorm',
    hook: 'Throw a bucket of water on a barbecue and the flames die. At idle, a jet\'s flame is small and easy to drown.',
    watch: 'Descending at idle into heavy rain and hail. Water cools the flame below its lean blow-out limit: flameout. Auto-relight fires the igniters and the engine recovers as the rain thins.',
    lessonText: 'At idle the fuel-air ratio is low and close to the lean blow-out limit. Water evaporating in the combustor steals heat and raises that limit. Real engines raise idle in heavy rain and switch on continuous ignition.',
    tryThis: ['Add "at 5 ign on" before the rain: continuous ignition.', 'Add "at 0 set flightIdleN2 75": a higher idle.'],
    script: `title Flameout in heavy rain
engine airliner
init idle
flight alt=4000 mach=0.45
at 2   note Entering a hail core at flight idle
at 6   water 9 over 3
at 18  water 0 over 3
at 40  end
expect event flameout before 20
expect event relight before 40`
  });
  add({
    id: 'windmill', group: 'Flameout and relight', engine: 'airliner', level: 3, kind: 'lesson',
    title: 'Windmilling airstart',
    hook: 'A pinwheel spins in the wind without anyone blowing on it. A dead engine in flight does the same.',
    watch: 'At 7 km and Mach 0.65 the ram air keeps the engine windmilling. The crew selects an airstart: no starter needed, just fuel and igniters.',
    lessonText: 'Relighting needs enough pressure and slow enough air in the combustor: the relight envelope. Too high or too slow and the windmill speed and pressure are too low; then you descend or use the starter.',
    tryThis: ['Raise alt to 12000 and run: the relight fails.', 'Add starter=on to the airstart line for a starter-assisted start.'],
    script: `title Windmill relight at 7 km
engine airliner
init windmill
flight alt=7000 mach=0.65
at 2  airstart
at 60 end
expect event lightoff before 25
expect max N2 > 60`
  });
  add({
    id: 'fuel-interrupt', group: 'Flameout and relight', engine: 'airliner', level: 2, kind: 'lesson',
    title: 'Fuel interruption at cruise',
    hook: 'Pinch a garden hose for a second and the spray dies. Pinch the fuel line and so does the flame.',
    watch: 'A 3 second break in fuel supply at cruise. Flameout, run-down, then auto-relight brings the engine back.',
    lessonText: 'The FADEC spots the flameout because N2 and EGT fall while fuel is commanded. It fires the igniters so the engine relights the moment fuel returns.',
    tryThis: ['Turn auto-relight off: "at 0 set relight.auto off".'],
    script: `title Fuel interruption at cruise
engine airliner
init running
flight alt=10500 mach=0.78 tla=80
at 3  fault fuelinterrupt dur=3
at 40 end
expect event flameout before 8
expect event relight before 30`
  });
  add({
    id: 'bird', group: 'Damage', engine: 'airliner', level: 1, kind: 'lesson',
    title: 'Bird strike on take-off',
    hook: 'A 2.5 kg goose hitting a fan blade at 400 m/s carries the energy of a small car crash.',
    watch: 'At full power a large bird hits the fan. Watch the vibration jump, the fan lose efficiency and the EGT climb as the FADEC keeps N1 up.',
    lessonText: 'Fans are certified to swallow birds and keep running. The damaged blades push less air for the same speed, so the core works harder (hotter) to hold N1. Vibration comes from the bent blades unbalancing the rotor.',
    tryThis: ['Make it a flock: add more fault bird lines.', 'Try mass=4 core=0.6.'],
    script: `title Bird strike at take-off
engine airliner
init running
flight tla=100
at 3  fault bird mass=2.5 core=0.3
at 20 end
expect max vibLP > 1.5`
  });
  add({
    id: 'blade-off', group: 'Damage', engine: 'airliner', level: 2, kind: 'lesson',
    title: 'Fan blade-off',
    hook: 'A washing machine with all the clothes on one side: everything shakes.',
    watch: 'A fan blade releases at full power. The case contains it, the rotor is wildly out of balance and rubs. The crew shuts the engine down 4 s later and it windmills.',
    lessonText: 'Blade-off is the most violent event an engine is certified for: the case must contain the blade and the engine must not set the wing on fire. The out-of-balance load and rub torque slow the fan quickly.',
    tryThis: ['Remove the shutdown and watch the vibration at full power.'],
    script: `title Fan blade-off at take-off
engine airliner
init running
flight tla=100
at 3  fault bladeoff stage=fan
at 7  stop
at 25 end
expect max vibLP > 4
expect at 20 N1 < 30`
  });
  add({
    id: 'shaft-shear', group: 'Damage', engine: 'airliner', level: 3, kind: 'lesson',
    title: 'LP shaft shear',
    hook: 'Snap a bicycle chain while sprinting and your legs suddenly spin freely. A turbine with nothing to drive does the same, until it bursts.',
    watch: 'The shaft between the fan and the LP turbine breaks. The fan slows; the turbine, unloaded, races. The FADEC sees N1 collapse with fuel on and slams the shut-off valve within a few hundredths of a second. The turbine still over-speeds on the hot gas already in the engine, but far less than without protection.',
    lessonText: 'An unloaded turbine can over-speed past its burst speed in about a second. Modern FADECs detect shaft shear and cut fuel within milliseconds.',
    tryThis: ['Switch protection off: "at 0 set shaftShear.protect off" and watch NLPT.'],
    script: `title LP shaft shear at take-off
engine airliner
init running
flight tla=100
at 3  fault shaftshear
at 15 end
expect event protect before 4
expect max NLPT < 150`
  });
  add({
    id: 'sensor-n1', group: 'Sensors and control', engine: 'airliner', level: 2, kind: 'lesson',
    title: 'Lying N1 sensor',
    hook: 'If your speedometer read 20 km/h slow, you would drive too fast without knowing.',
    watch: 'Channel A of the N1 speed sensor starts reading 8% low. The FADEC compares both channels with its onboard model and ignores the liar.',
    lessonText: 'Every critical sensor has two channels. When they disagree, the FADEC needs a referee: an onboard model that predicts N1 from N2. Switch selection to "A only" and the engine over-speeds while the gauge looks normal.',
    tryThis: ['Add "at 0 set sensors.select A" and run again: true N1 runs past its limit.'],
    script: `title N1 sensor channel A reads 8% low
engine airliner
init running
flight tla=95
at 3  sensor N1 A bias -8
at 20 end
expect max N1 < 102`
  });
  add({
    id: 'hot-day', group: 'Sensors and control', engine: 'airliner', level: 2, kind: 'lesson',
    title: 'Hot day, old engine, bleed on',
    hook: 'A runner on a hot day, with a cold, carrying a backpack: same pace, much hotter.',
    watch: 'ISA+30 °C, a worn engine and 6% customer bleed. At take-off the EGT limiter takes over from the N1 governor and holds EGT at its limit, giving up thrust.',
    lessonText: 'EGT margin is how far below the red line an engine runs at take-off on a hot day. It shrinks as the engine wears, and is the main reason engines come off the wing for overhaul.',
    tryThis: ['Remove "fault deterioration": the limiter lets go.'],
    script: `title Hot day EGT limit
engine airliner
init idle
flight disa=30
at 0  fault deterioration hpc=0.03 hpt=0.03
at 0  bleed 6
at 2  tla 100
at 25 end
expect max EGT < 955`
  });
  add({
    id: 'icing', group: 'Damage', engine: 'airliner', level: 3, kind: 'lesson',
    title: 'Ice on the fan',
    hook: 'Ice on a ceiling fan blade would make it wobble. Ice on a jet fan builds up at low power, then flies off.',
    watch: 'Long idle descent through icing cloud with anti-ice off: ice builds and vibration rises. A run-up to high power sheds it into the core.',
    lessonText: 'Spinner and fan ice is shed by centrifugal force at higher speed, so crews do periodic run-ups in icing. Shed ice can hit the core: a small FOD event.',
    tryThis: ['Add "at 0 antiice on".'],
    script: `title Fan icing in descent
engine airliner
init idle
flight alt=3000 mach=0.4
at 1   fault ice rate=0.25
at 30  tla 70 over 2
at 33  fault iceshed
at 34  tla 0 over 3
at 45  end
expect max vibLP > 1`
  });

  /* ------------------------------------------------------------ fighter */
  add({
    id: 'fighter-slam', group: 'Combat engine', engine: 'fighter', level: 1, kind: 'lesson',
    title: 'Fighter slam to military power',
    hook: 'A fighter engine is a sprinter, an airliner engine a marathon runner.',
    watch: 'Idle to MIL (full dry power). The small, light spools reach full power in about four seconds.',
    lessonText: 'Low bypass ratio means a small, high-pressure fan and much less rotating mass per newton of thrust. Combat engines also carry more stall margin so they can be slammed anywhere in the sky.',
    tryThis: ['Push to 150 (full afterburner) after it settles.'],
    script: `title Fighter slam to MIL
engine fighter
init idle
at 1  tla 100
at 12 end
expect reach N1 > 95 before 6
expect never surge`
  });
  add({
    id: 'ab-light', group: 'Combat engine', engine: 'fighter', level: 2, kind: 'lesson',
    title: 'Lighting the afterburner',
    hook: 'Adding fuel behind the turbine is like blowing into a fire\'s embers: a huge, hungry flame.',
    watch: 'At MIL the lever goes into reheat. The nozzle opens as the afterburner lights so the fan does not feel the extra heat. Thrust jumps about half again.',
    lessonText: 'The afterburner burns the oxygen left in the exhaust. Hot gas needs a bigger nozzle throat to pass the same mass flow (W = A·P/√T), so the nozzle must open in step or the back-pressure stalls the fan.',
    tryThis: ['Load "Afterburner with a stuck nozzle" to see what happens if it does not open.'],
    script: `title Afterburner light-off
engine fighter
init running
flight tla=100
at 2  tla 150
at 12 tla 100
at 16 end
expect event ablight before 4
expect never surge
expect max Fn > 110`
  });
  add({
    id: 'ab-stall', group: 'Combat engine', engine: 'fighter', level: 3, kind: 'lesson',
    title: 'Afterburner with a stuck nozzle',
    hook: 'Put your thumb over a hose while someone turns the tap up: the pressure has to go somewhere.',
    watch: 'The nozzle is frozen. The afterburner lights, pressure behind the fan rises and the fan stalls: the classic afterburner "pop stall".',
    lessonText: 'This is why afterburner light-off is sequenced: nozzle pre-opens, a lean pilot zone lights first, then fuel is staged in while the nozzle tracks it.',
    tryThis: ['Change the fault line to "at 0 set ab.a8Gain 0.5": a lazy nozzle.'],
    script: `title AB light with stuck nozzle
engine fighter
init running
flight tla=100
at 0  fault a8stuck
at 2  tla 150
at 12 tla 100
at 16 end
expect event surge before 5`
  });
  add({
    id: 'unstart', group: 'Combat engine', engine: 'fighter', level: 4, kind: 'lesson',
    title: 'Inlet unstart at Mach 1.8',
    hook: 'A supersonic inlet balances a shock wave in its throat like a ball on a fountain. Starve it and the ball falls off.',
    watch: 'At Mach 1.8 the throttle is chopped. The engine suddenly wants less air than the inlet captures, the shock is spat out in front of the inlet (unstart) and recovery collapses. Buzz shakes the airflow.',
    lessonText: 'A started inlet slows the air through weak oblique shocks and one normal shock inside the duct. When the engine demands too little flow, the normal shock is expelled: pressure recovery drops, distortion soars and the fan can stall. Restart by opening bypass doors, adding flow or slowing down.',
    tryThis: ['Chop to 70 instead of 0.', 'Add "at 14 mach 1.1 over 4" to restart the inlet.'],
    script: `title Inlet unstart at Mach 1.8
engine fighter
init running
flight alt=11000 mach=1.8 tla=100
at 3  tla 0
at 10 tla 100
at 20 end
expect event unstart before 8`
  });
  add({
    id: 'high-alpha', group: 'Combat engine', engine: 'fighter', level: 3, kind: 'lesson',
    title: 'Post-stall manoeuvre: distortion stall',
    hook: 'Try drinking through a straw held sideways in a gale.',
    watch: 'Pulling to 45° angle of attack at low speed and full power. The inlet sees badly distorted air and the fan stalls.',
    lessonText: 'Distortion is uneven pressure across the fan face. Part of the fan works harder than the rest and stalls first, using up margin. Fighter engines are designed with extra fan margin and fast stall recovery for exactly this.',
    tryThis: ['Change 45 to 30.'],
    script: `title High angle of attack
engine fighter
init running
flight alt=4000 mach=0.3 tla=100
at 2  aoa 45 over 1.5
at 8  aoa 5 over 1
at 14 end
expect event surge before 8`
  });
  add({
    id: 'gun-gas', group: 'Combat engine', engine: 'fighter', level: 3, kind: 'lesson',
    title: 'Gun gas and missile plume ingestion',
    hook: 'Breathing in hot smoke makes you cough. An engine swallowing hot gas does too.',
    watch: 'A missile plume passes in front of the inlet: inlet temperature jumps 220 K in a fraction of a second. Corrected speed drops, the fan loses margin and stalls.',
    lessonText: 'Compressors respond to temperature through corrected speed N/√T. Hot gas makes the same rpm look slower to the air, sliding the fan down its map and toward stall.',
    tryThis: ['Try dt=80.'],
    script: `title Hot gas ingestion
engine fighter
init running
flight alt=6000 mach=0.7 tla=100
at 3  fault hotgas dt=220
at 12 end
expect event surge before 5`
  });

  /* ------------------------------------------------------------ challenges */
  add({
    id: 'ch-five', group: 'Challenges', engine: 'airliner', level: 2, kind: 'challenge',
    title: 'Challenge: the five-second rule',
    hook: 'This engine has a lazy FADEC. Retune it to pass certification.',
    watch: 'Make idle to 111 kN happen within 5 s of the lever moving, without a surge. Edit the acceleration schedule in the FADEC tab, or change the "set accel" line.',
    lessonText: 'Every engine must reach 95% take-off thrust within 5 s of a slam from flight idle (CS-E / 14 CFR 33.73). Too slow fails; too fast surges.',
    tryThis: ['Hint: try between x1.0 and x1.4.'],
    solution: 'at 0 set accel x1.6',
    script: `title Challenge: five-second rule
engine airliner
init idle
at 0  set accel x0.7
at 1  tla 100
at 12 end
expect reach Fn > 111 before 6
expect never surge`
  });
  add({
    id: 'ch-rain', group: 'Challenges', engine: 'airliner', level: 3, kind: 'challenge',
    title: 'Challenge: ride out the hail',
    hook: 'Keep the fire lit through the worst hail core without moving the thrust lever.',
    watch: 'Add lines before the rain starts. Ideas: continuous ignition, a higher flight idle, a richer deceleration schedule.',
    lessonText: 'Real engines use all three: higher idle in precipitation, continuous ignition, and a decel schedule with margin above lean blow-out.',
    tryThis: ['at 0 set flightIdleN2 76'],
    solution: 'at 0 ign on\nat 0 set flightIdleN2 78',
    script: `title Challenge: ride out the hail
engine airliner
init idle
flight alt=4000 mach=0.45
at 6   water 9 over 3
at 18  water 0 over 3
at 30  end
expect never flameout`
  });
  add({
    id: 'ch-sensor', group: 'Challenges', engine: 'airliner', level: 3, kind: 'challenge',
    title: 'Challenge: trust no sensor',
    hook: 'One N1 channel will lie. Choose a selection policy that keeps N1 under its limit.',
    watch: 'The script forces "A only" selection. Change the policy (A, B, avg, high, low, model) so true N1 never passes 102%.',
    lessonText: 'Analytical redundancy: a model inside the FADEC acts as a third, virtual sensor to vote out the bad channel.',
    tryThis: ['at 0 set sensors.select model'],
    solution: 'at 0 set sensors.select model',
    script: `title Challenge: trust no sensor
engine airliner
init running
flight tla=95
at 0  set sensors.select A
at 3  sensor N1 A bias -8
at 20 end
expect max N1 < 102`
  });

  function byId(id) { return S.find(s => s.id === id); }
  return { list: S, byId };
});
