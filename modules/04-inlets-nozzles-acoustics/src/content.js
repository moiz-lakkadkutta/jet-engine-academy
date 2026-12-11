/* ================================================================
   02 content: structure, paths, extras (concept copy comes from SPEC)
   ================================================================ */
const LVN = ['', 'Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD / research'];
const LVSHORT = ['', 'Beg', 'Int', 'Adv', 'Grad', 'PhD'];
const ACTS = [
  { k: 'catch', n: 'Catch', ids: ['i1', 'i2', 'i3', 'i7'], sub: 'Slow the air gently', set: 'A', setB: 'B' },
  { k: 'throw', n: 'Throw', ids: ['i4', 'i5', 'i6'], sub: 'Throw it wisely', set: 'C' },
  { k: 'hush', n: 'Hush', ids: ['i8', 'i9', 'i10', 'i11'], sub: 'Keep it quiet', set: 'A' },
  { k: 'blend', n: 'Blend', ids: ['i12'], sub: 'Let engine and airframe merge', set: 'E' }
];
const ORDER = ACTS.flatMap(a => a.ids);
const BEG = ['i8', 'i4', 'i1', 'i7', 'i6', 'i11'];
const ACTOF = {}; ACTS.forEach(a => a.ids.forEach(id => ACTOF[id] = a));
const META = {
  i1: { short: 'Inlet lips', lv: 3, pre: ['t6', 't8'], sum: 'Delivering uniform, low-loss air to the fan at take-off, cruise and crosswind.', why: 'it is where every breath of air first meets the engine' },
  i2: { short: 'Supersonic inlets', lv: 4, pre: ['t9', 'i1'], sum: 'Shock systems, ramps, bleed, buzz and unstart.', why: 'it is the same job as a subsonic lip, done at Mach 2 with shocks' },
  i3: { short: 'Distortion', lv: 4, pre: ['i1', 'm3'], sum: 'Non-uniform flow into the fan and its effect on stall margin and blade vibration.', why: 'you have seen what a separated lip does to the air; now see what it does to the fan' },
  i7: { short: 'Nacelle & pylon', lv: 3, pre: ['i1', 't11'], sum: 'Installed drag, interference and why engine placement matters.', why: 'the inlet lives inside a pod, and the pod has a fuel bill of its own' },
  i4: { short: 'Nozzles', lv: 3, pre: ['t8'], sum: 'Choking, under- and over-expansion, and nozzle sizing.', why: 'it is the inlet law run backwards: now we speed the air up' },
  i5: { short: 'Reheat & vectoring', lv: 4, pre: ['i4', 'b3'], sum: 'Mixing core and bypass flows, reheat systems and thrust vectoring nozzles.', why: 'a nozzle that must change size is the key to afterburning' },
  i6: { short: 'Reversers', lv: 3, pre: ['i4'], sum: 'Cascade, target and pivoting-door reversers and their loads.', why: 'once you can throw air backwards, learn to throw it forwards' },
  i8: { short: 'Decibels', lv: 2, pre: ['f2'], sum: 'Sound waves, decibels, spectra and tones versus broadband noise.', why: 'you need the decibel before any noise makes sense' },
  i9: { short: 'Jet noise', lv: 4, pre: ['i8', 't7'], sum: 'Turbulent mixing as a sound source and how bypass ratio reduces it.', why: 'it explains the eighth-power law you dragged on the first screen' },
  i10: { short: 'Fan noise', lv: 4, pre: ['i8', 'm3'], sum: 'Rotor-stator tones, buzz-saw noise and honeycomb liners that absorb them.', why: 'with the jet slowed down, the fan became the loudest thing on approach' },
  i11: { short: 'Certification', lv: 3, pre: ['i8'], sum: 'ICAO Annex 16 Volume I, EPNdB and the three certification points.', why: 'it is how all this noise gets judged, pass or fail' },
  i12: { short: 'BLI', lv: 5, pre: ['i7', 'c9'], sum: 'Swallowing the airframe\'s slow air for efficiency, and propulsion-airframe integration research.', why: 'it is where inlets, distortion and installation all merge into one design problem' }
};
const PRE = { t6: 'Viscous flow & boundary layers', t7: 'Turbulence & its modelling', t8: 'Compressible flow', t9: 'Shocks & expansion waves', t11: 'Airfoil & cascade aerodynamics', f2: 'Calculus', m3: 'Axial compressors & fans', c9: 'Mission analysis & engine sizing', b3: 'Combustor architecture' };
const UNLOCKS = [['n4', 'Future propulsion'], ['o3', 'Testing & certification'], ['k3', 'Controls & sensors']];
const TREE = '../../knowledge-tree/index.html';
const PARTS = [
  { k: 'hook', n: 'Hook', suf: '' }, { k: 'intu', n: 'Intuition', suf: '-intuition' }, { k: 'eng', n: 'In the engine', suf: '-engine' },
  { k: 'maths', n: 'The maths', suf: '-maths' }, { k: 'try', n: 'Try it', suf: '-try' }, { k: 'deeper', n: 'Go deeper', suf: '-deeper' }, { k: 'check', n: 'Check yourself', suf: '-check' }
];
const PARTLV = (cid, k) => ({ hook: 1, intu: 1, eng: 2, maths: META[cid].lv, try: 2, deeper: 4, check: 0 }[k]);
/* the maths in plain words (shown alone on the Beginner path) */
const PLAIN = {
  i8: 'Decibels count ratios, not amounts: +10 dB is ten times the power, two equal sources are only +3 dB, and the loudest source wins. Distance takes 6 dB per doubling, and A-weighting turns a meter into an ear.',
  i4: 'Below Mach 1 a narrowing pipe speeds the flow up; above Mach 1 a widening one does. Once the throat hits Mach 1 it is choked, and thrust is best when the jet leaves at exactly the outside pressure.',
  i1: 'The engine decides how much air it swallows. The inlet only decides how gently: at take-off it captures a tube of air twice its own mouth, at cruise only three-quarters, and every 1% of pressure it loses costs about 1% of thrust.',
  i7: 'A nacelle costs three ways: skin friction, interference with the wing and weight. A bigger fan saves fuel through a slower jet until those costs grow faster, so fuel burn has a bucket with a best fan in the middle.',
  i6: 'Reverse force = fan air thrown forwards at an angle + the oncoming air the engine stops anyway, minus the core jet that still pushes forwards. It is about 40 kN per engine near touchdown and fades as you slow.',
  i11: 'Three microphones, three scores in EPNdB (decibels that also punish tones and long exposure). Heavier aircraft get higher limits, and the newest rules demand a total margin of 17 dB below the 1977 line.',
  i2: 'Shocks waste pressure, and strong shocks waste far more than weak ones. A Mach 2 inlet that uses two angled ramps keeps 95% of the pressure; a plain one keeps 72%. Get the geometry wrong and the shocks pop out: unstart.',
  i3: 'Split the fan into sectors fed with good and bad air. The starved sector must climb a steeper hill to the same exit pressure, and when it reaches the top of its curve the whole engine stalls. A patch must span about 60° before the blades feel its full depth, and past that it also drags the average down, so the limit is a fixed DC60 (the worst 60° sector), not a fixed depth.',
  i5: 'Stirring the hot and cold jets together gives a few per cent more thrust for free. Burning fuel in the jet pipe gives about +50% thrust, but the hot gas needs a throat about √(T_hot/T_cold) times bigger, and the fuel bill roughly triples to quadruples.',
  i9: 'Jet noise power goes as jet speed to the eighth power and nozzle size squared. At fixed thrust that becomes speed to the sixth: halve the jet speed and you lose 18 dB.',
  i10: 'Blade-passing frequency = blades × revolutions per second. The pattern from blades meeting vanes only escapes the duct if it spins faster than sound, so vane counts are chosen to trap the first tone, and liners are tuned bottles that soak up the rest.',
  i12: 'Power = force × the average speed of the air you push on. Feed the propulsor slow wake air and that average drops, so the same push needs less power: about 5 to 13% here, and the old propulsive efficiency can exceed 100%.'
};
/* predict-first prompts (index of the correct option in a) */
const PREDICT = {
  i8: { q: 'Two engines, 100 dB each. Together they make:', o: ['200 dB', '110 dB', '103 dB'], a: 2, why: 'Two equal engines carry twice the power, and twice the power is only 10·log10(2) = +3 dB.' },
  i4: { q: 'A C-D nozzle designed for NPR 7.8 is run at NPR 3. Compared with a plain convergent nozzle it makes:', o: ['More thrust', 'The same', 'Less thrust'], a: 2, why: 'At NPR 3 it is over-expanded: the exit pressure falls below the outside air, so the pressure thrust turns negative (Cfg 0.916 against 0.994).', res: ['It makes less.', 'It makes less.', 'Right: less.'] },
  i1: { q: 'The aircraft is parked at full power. Where does the air entering the engine come from?', o: ['Straight ahead only', 'From all around, even behind the lip', 'Mostly from below'], a: 1, why: 'Standing still, the engine is a sink: it draws air from every direction, and air from behind must whip round the lip.' },
  i7: { q: 'Make the fan bigger and bigger at the same thrust. Fuel burn:', o: ['Keeps falling', 'Falls, then rises', 'Keeps rising'], a: 1, why: 'A bigger fan throws air slower, which saves fuel, but past the bottom of the bucket its nacelle drag and weight grow faster than the saving.' },
  i6: { q: 'With the reversers deployed, the core\'s hot jet:', o: ['Also reverses', 'Keeps pushing forwards', 'Stops'], a: 1, why: 'Only the fan stream is turned through the cascades; the hot core jet still leaves backwards and still pushes the aircraft forwards.' },
  i11: { q: 'Two flyovers peak at the same PNL. One has a strong fan whine and lasts twice as long. Its EPNL is:', o: ['The same', 'Higher', 'Lower'], a: 1, why: 'EPNL adds a penalty for tones and counts how long the noise lasts, so the whining, longer pass scores higher.' },
  i2: { q: 'Which loses less pressure at Mach 2?', o: ['One normal shock', 'Two oblique shocks plus a normal shock'], a: 1, why: 'Loss grows roughly as the cube of shock strength, so three weak shocks keep about 95% of the pressure where one strong shock keeps 72%.' },
  i3: { q: 'Two patches, both 10% low: one 20° wide, one 120° wide. Which takes more of the surge margin?', o: ['The 120° patch', 'The 20° patch'], a: 0, why: 'Each blade crosses a narrow patch before the flow can fully react, so only about half its depth counts; the wide patch is felt in full.' },
  i5: { q: 'You light the afterburner but the nozzle is stuck at its dry size. What happens?', o: ['More thrust anyway', 'The fan surges', 'Nothing'], a: 1, why: 'Hotter gas needs a bigger throat; with the nozzle stuck, pressure backs up through the turbine to the fan until it surges.' },
  i9: { q: 'Halve the jet speed at the same nozzle size. Sound power falls by:', o: ['Half', '16 times', '256 times'], a: 2, why: 'Sound power goes as the eighth power of jet speed at fixed size: 2⁸ = 256, or −24 dB.' },
  i10: { q: 'A fan has 18 blades. Which vane count lets the main tone escape the inlet?', o: ['16 vanes', '40 vanes', 'It makes no difference'], a: 0, why: 'With 16 vanes the main pattern has only 2 lobes and spins faster than sound, so it escapes; with 40 vanes it has 22 lobes, spins slowly and dies in the duct.' },
  i12: { q: 'A tail fan takes in the fuselage\'s slow boundary layer. For the same push it needs:', o: ['More power', 'The same power', 'Less power'], a: 2, why: 'Power = force × the average speed of the air you push on; slow ingested air lowers that average, so the same push costs less.' }
};
const GLOSS = [
  ['Highlight', 'The leading edge ring of an inlet lip: the largest inner radius at the very front.', 'i1'],
  ['Throat', 'The narrowest cross-section of a duct. In an inlet it sets how much air can enter; in a nozzle it chokes first.', 'i1'],
  ['Contraction ratio', 'Highlight area divided by throat area (about 1.2 to 1.35): how thick and round the lip is.', 'i1'],
  ['Capture streamtube', 'The tube of air, traced far upstream, that will end up inside the engine.', 'i1'],
  ['Mass-flow ratio (MFR)', 'Area of the captured free stream divided by highlight area: above 1 at take-off, below 1 at cruise.', 'i1'],
  ['Spillage', 'Air that approaches the inlet but goes round the outside because the engine does not want it.', 'i1'],
  ['Lip suction', 'The forward pull on a rounded lip as spilled air speeds round it; it cancels pre-entry drag in ideal flow.', 'i1'],
  ['Pressure recovery', 'Total pressure at the fan face divided by free-stream total pressure: the inlet\'s score.', 'i1'],
  ['Separation', 'When air can no longer follow a curved wall and tears away into a slow, swirling bubble.', 'i1'],
  ['Ground vortex', 'A tornado-like rope from the ground into an inlet at high power and low speed; it lifts grit.', 'i1'],
  ['Oblique shock', 'A slanted shock that turns supersonic flow and slows it a little, losing little pressure.', 'i2'],
  ['Normal shock', 'A shock square to the flow: supersonic to subsonic in one jump, with the largest loss.', 'i2'],
  ['Ramp', 'An angled plate ahead of a supersonic inlet that creates an oblique shock.', 'i2'],
  ['Cowl lip', 'The front edge of the inlet\'s outer wall; on design, the shocks meet exactly on it.', 'i2'],
  ['Unstart', 'A supersonic inlet expels its shock system: thrust collapses with a bang and air spills.', 'i2'],
  ['Buzz', 'A violent oscillation of the shock system when a supersonic inlet spills too much.', 'i2'],
  ['Bleed', 'Sucking tired boundary-layer air off a wall through slots so shocks do not separate it.', 'i2'],
  ['Kantrowitz limit', 'The smallest throat that can swallow a normal shock and start a mixed-compression inlet.', 'i2'],
  ['θ-β-M relation', 'Links wall deflection θ, shock angle β and Mach number M for an oblique shock.', 'i2'],
  ['Distortion', 'Non-uniform pressure, swirl or temperature at the fan face.', 'i3'],
  ['DC60', 'Distortion index: the worst 60° sector\'s total-pressure deficit over the mean dynamic pressure.', 'i3'],
  ['Parallel compressor', 'A model that treats the fan as side-by-side compressors fed different air, all exhausting to one pressure.', 'i3'],
  ['Surge margin', 'How far the operating point is from the stall line, as a fraction of pressure ratio.', 'i3'],
  ['Engine order', 'A forcing frequency counted in multiples of shaft speed; one-per-rev is engine order 1.', 'i3'],
  ['Nacelle', 'The streamlined pod around an engine: inlet, fan cowl, reverser and nozzle.', 'i7'],
  ['Pylon', 'The strut that hangs the engine from the wing and carries thrust, fuel and wiring.', 'i7'],
  ['Interference drag', 'Extra drag when the speeded-up flows of wing, pylon and nacelle overlap.', 'i7'],
  ['Gully', 'The corner between pylon, nacelle and wing where fast flows pile up, sometimes into a shock.', 'i7'],
  ['Propulsive efficiency', 'Useful thrust power over the kinetic power added to the jet: 2/(1 + Vj/V0).', 'i7'],
  ['Fan pressure ratio (FPR)', 'Total pressure behind the fan over in front of it; low FPR means a big, slow fan.', 'i7'],
  ['NPR', 'Nozzle pressure ratio: total pressure inside over ambient outside.', 'i4'],
  ['Choked', 'A throat at exactly Mach 1: lowering the outside pressure cannot pull more flow through.', 'i4'],
  ['C-D nozzle', 'Convergent-divergent (de Laval) nozzle: narrows to Mach 1 then widens to go supersonic.', 'i4'],
  ['Over-expanded', 'Exit pressure below ambient: the jet is squeezed inwards by shocks first.', 'i4'],
  ['Under-expanded', 'Exit pressure above ambient: the jet balloons outwards through expansion fans first.', 'i4'],
  ['Shock diamonds', 'The chain of bright cells in a supersonic jet where shocks and expansions cross.', 'i4'],
  ['Mach disc', 'A short normal shock in a strongly mis-expanded jet, seen as a bright bar.', 'i4'],
  ['Gross-thrust coefficient (Cfg)', 'Actual nozzle thrust over the thrust of a perfectly expanded jet with the same flow.', 'i4'],
  ['Area-Mach relation', 'A/A* as a function of Mach: the law that runs both inlets and nozzles.', 'i4'],
  ['Afterburner (reheat)', 'Burning extra fuel in the jet pipe behind the turbine for a large, thirsty thrust boost.', 'i5'],
  ['V-gutter', 'A V-shaped flame holder whose wake shelters a flame in fast flow.', 'i5'],
  ['Lobed mixer', 'A daisy-shaped ring that interleaves hot core and cold bypass streams.', 'i5'],
  ['Thrust vectoring', 'Tilting the nozzle so thrust also steers the aircraft.', 'i5'],
  ['Cascade', 'A ring of small turning vanes that sends reversed air forwards and outwards.', 'i6'],
  ['Blocker door', 'A flap that swings across the bypass duct to divert air into the cascades.', 'i6'],
  ['Translating sleeve', 'The rear part of the fan cowl that slides aft to open the cascades.', 'i6'],
  ['Ram drag', 'The drag of slowing the oncoming air to zero relative to the engine: ṁ·V0.', 'i6'],
  ['Decibel (dB)', 'Ten times the log of a power ratio; +10 dB is ten times the power.', 'i8'],
  ['A-weighting (dBA)', 'A filter that mimics the ear\'s deafness to low and very high pitch.', 'i8'],
  ['Spectrum', 'Loudness plotted against pitch: tones are spikes, broadband is a hump.', 'i8'],
  ['Tone', 'Sound at one pitch, such as a whistle or blade-passing frequency.', 'i8'],
  ['Broadband', 'Sound spread over all pitches, such as a waterfall or jet roar.', 'i8'],
  ['Wavelength', 'Distance between wave crests: λ = c/f.', 'i8'],
  ['Lighthill\'s analogy', 'Rewriting the flow equations as a wave equation driven by turbulent stresses (1952).', 'i9'],
  ['Quadrupole', 'A source made of opposing pushes that nearly cancel: how turbulence radiates sound.', 'i9'],
  ['Eighth-power law', 'Jet noise power ∝ U⁸·D²: halve the speed, lose 24 dB.', 'i9'],
  ['Strouhal number', 'St = f·D/U, about 0.2 at the jet\'s noisiest pitch.', 'i9'],
  ['Chevrons', 'Saw-tooth nozzle edges that mix the jet gently to cut rumble.', 'i9'],
  ['Blade-passing frequency (BPF)', 'Blades × revolutions per second: the fan\'s fundamental tone.', 'i10'],
  ['Tyler-Sofrin modes', 'The spinning pressure patterns with m = nB − kV lobes made by rotor-stator interaction.', 'i10'],
  ['Cut-off', 'A duct mode spinning too slowly to propagate; it decays before leaving the duct.', 'i10'],
  ['Cut-on', 'A duct mode that propagates out of the duct and radiates.', 'i10'],
  ['Buzz-saw', 'Tones at every multiple of shaft speed from unequal blade shocks at supersonic tip speed.', 'i10'],
  ['Acoustic liner', 'A perforated skin over honeycomb cells that absorbs sound like rows of tiny bottles.', 'i10'],
  ['Helmholtz resonator', 'A cavity with a neck that hums at one pitch, like blowing over a bottle.', 'i10'],
  ['EPNdB', 'Effective perceived noise decibels: the certification unit with tone and duration corrections.', 'i11'],
  ['EPNL', 'Effective perceived noise level: PNLTM + duration correction D.', 'i11'],
  ['PNL', 'Perceived noise level: each frequency band weighted by how noisy it sounds.', 'i11'],
  ['Cumulative margin', 'The sum of margins below the limits at the three certification points.', 'i11'],
  ['Chapter 14', 'The current ICAO noise standard (new types from 2017 at 55 t and above, 2020 below): 17 EPNdB cumulative margin below Chapter 3, and at least 1 at each point.', 'i11'],
  ['Boundary-layer ingestion (BLI)', 'Feeding a propulsor with the slow air the airframe drags along.', 'i12'],
  ['Power balance', 'Drela\'s accounting of mechanical power into dissipation in boundary layers, wake and jet.', 'i12'],
  ['Power-saving coefficient (PSC)', '(P_podded − P_BLI)/P_podded.', 'i12'],
  ['Wake', 'The slow air left behind a body; seen from the aircraft, air dragged along.', 'i12']
];
const FORMULAS = [
  ['Area-Mach relation', 'A/A* = (1/M)·[(2/(γ+1))(1+(γ−1)/2·M²)]^((γ+1)/(2(γ−1)))', 'i4'],
  ['Choking pressure ratio', 'NPR* = ((γ+1)/2)^(γ/(γ−1)) = 1.893', 'i4'],
  ['Choked mass flow', 'ṁ = Γ·pt·A*/√(R·Tt)', 'i4'],
  ['Nozzle thrust', 'F = ṁ·Ve + (pe − pa)·Ae', 'i4'],
  ['Ideal exit velocity', 'Ve = √(2·cp·Tt·(1 − (pa/pt)^((γ−1)/γ)))', 'i4'],
  ['Prandtl-Pack cell length', 'L = 1.306·Dj·√(Mj² − 1), Dj = fully expanded jet diameter', 'i4'],
  ['Mass-flow ratio', 'MFR = AAs(M0)/(AAs(Mth)·CR)', 'i1'],
  ['Normal shock', 'pt2/pt1, M2 from M1', 'i2'],
  ['θ-β-M relation', 'tanθ = 2cotβ·(M²sin²β − 1)/(M²(γ + cos2β) + 2)', 'i2'],
  ['Kantrowitz limit', 'At/Ac = 1/(AAs(M0)·pt2/pt1)', 'i2'],
  ['MIL-E-5008B recovery', '1 − 0.075·(M − 1)^1.35', 'i2'],
  ['DC60', '(pt,avg − pt,60)/q_avg', 'i3'],
  ['Friction drag', 'D = q·Cf·FF·S_wet', 'i7'],
  ['Propulsive efficiency', 'ηp = 2/(1 + Vj/V0)', 'i7'],
  ['Mixed temperature', 'Tt,mix = (Tt,c + BPR·Tt,b)/(1 + BPR)', 'i5'],
  ['Reverse force', 'F = η·ṁf·Vf·cosθ + (ṁf + ṁc)·V0 − ṁc·Vc', 'i6'],
  ['Sound pressure level', 'Lp = 20·log10(p_rms/20 µPa)', 'i8'],
  ['Adding decibels', 'L = 10·log10(Σ 10^(Li/10))', 'i8'],
  ['A-weighting', 'A(f) = 20·log10(R_A(f)) + 2.00', 'i8'],
  ['Lighthill scaling', 'P ≈ K·ρ0·U⁸·D²/c0⁵', 'i9'],
  ['Strouhal', 'f = St·U/D, St ≈ 0.2', 'i9'],
  ['Blade-passing frequency', 'BPF = B·N/60', 'i10'],
  ['Tyler-Sofrin', 'm = n·B − k·V', 'i10'],
  ['Helmholtz liner', 'f = (c/2π)·√(σ/(h·L\'))', 'i10'],
  ['EPNL', 'EPNL = PNLTM + D', 'i11'],
  ['BLI power ratio', 'P_BLI/P_free = (2·V_in + Δ)/(2·V∞ + Δ)', 'i12']
];
/* level pill html */
const lvDot = lv => `<i class="lv${lv}"></i>`;

/* why the right answer is right (one line each; the spec gives reasons only for the wrong options) */
const QWHY = {
  i8: ['Four engines carry four times the power: 10·log10(4) = +6 dB, so 90 becomes 96.', 'Add powers, not decibels: 10^9 + 10^9.5 gives 10·log10 of the sum, about 96.2 dB. The fan tone now sets the floor.', 'Absorption in air rises steeply with frequency, so over kilometres the highs fade and the lows arrive almost untouched.', '120 dB means 10^6 times the 20 µPa reference: 20 µPa × 10^(120/20) = 20 Pa.'],
  i4: ['A convergent nozzle cannot go supersonic: once NPR passes 1.89 it chokes at Mach 1 and the rest of the pressure is released outside.', 'Over-expanded means the exit pressure is below ambient, so the outside air squeezes the jet inward first; that pinch is the first diamond.', 'Choked mass flow goes as 1/√Tt and jet speed as √Tt, so their product, the momentum thrust, barely changes.', 'At NPR about 2.5 the ideal C-D gain over a convergent nozzle is a fraction of a percent, less than the weight and drag of the extra cone.'],
  i1: ['At cruise the captured streamtube is narrower than the lip (MFR below 1), so the air decelerates in the free stream before it ever meets metal.', 'A thick round lip gives the air a gentle curve to follow when it has to come in sideways or from behind, so it stays attached.', 'MFR is the far-upstream area of the captured air over the highlight area; 0.73 means 27% of the air the lip could swallow goes round instead.', 'Spilling air speeds up round the outside of the lip, and its low pressure on the forward-facing lip pulls forward, cancelling the pre-entry drag.'],
  i7: ['A bigger fan lifts propulsive efficiency, but nacelle drag and weight climb faster past the bottom of the fuel-burn bucket.', 'The nacelle pays skin friction on its wetted area, interference where it meets pylon and wing, and its own weight.', 'Hanging the engine forward and below the wing puts its weight against the lift that bends the wing up, and its mass ahead of the wing’s twist axis helps delay flutter.'],
  i6: ['Blocker doors swing into the bypass duct and turn the fan stream out through the cascades, which aim it forward.', 'Wheel brakes need tyre friction, which nearly vanishes on ice; a reverser pushes on the air, so its force is the same on any surface.', 'Ram drag of the swallowed air falls with speed, and at low speed the forward efflux can be re-ingested, so crews stow reversers around 60 to 80 knots.', 'Only the forward component of the efflux brakes: cos 45° ≈ 0.71 of the fan jet momentum, minus losses.'],
  i11: ['Chapter 3 and later rules measure at three points: lateral (sideline at take-off), flyover (under the climb-out) and approach.', 'EPNL adds a penalty for prominent tones, so removing a tone takes away the penalty as well as its decibels.', 'The Chapter 3 two-engine flyover limit is 89 + 13.29·log10(m/48.1), which at 79 t gives 91.9 EPNdB.', 'A heavier aircraft carries more and needs more thrust, so the rule allows somewhat more noise for the transport work done.'],
  i2: ['Loss per shock rises roughly as the cube of (Mn² − 1), so splitting one big turn into several small ones keeps far more total pressure.', 'A single normal shock at Mach 2 keeps a total-pressure ratio of 0.721: about 72%.', 'Behind the expelled shock the flow is subsonic and needs a bigger throat; the inlet must open (or slow down) past the Kantrowitz line to swallow the shock again.', 'At Mach 1.4 the largest turn an attached oblique shock can make is about 9.4°; 15° is too much, so the shock stands off as a curved bow shock.'],
  i3: ['Both sectors exhaust to the same pressure, so the starved sector must make a higher pressure ratio from its lower inlet pressure, and climbs the speed line towards stall.', 'DC60 takes the worst 60° sector, subtracts its mean total pressure from the face mean, and divides by the mean dynamic pressure.', 'A blade meets a stationary pattern once per revolution, so it is forced at the shaft frequency and its multiples (engine orders).'],
  i5: ['For a fixed kinetic energy, momentum is largest when all the mass moves at one speed (the square-root law), so mixing hot core and cool bypass gains thrust.', 'Choked flow needs throat area proportional to √Tt at fixed mass flow and pressure, so doubling Tt needs √2, about 41%, more area (more with the pressure drop).', 'Heat added at low pressure turns into little extra jet velocity per kilogram of fuel, so specific fuel consumption rises about two and a half times.', 'The axial part of a vectored jet is cos 20° = 0.94, so about 6% of the axial thrust is traded for a side force.'],
  i9: ['Lighthill showed that free turbulence radiates acoustic power proportional to ρU⁸D²/c⁵: the eighth power of jet speed.', 'At fixed thrust a slower jet needs a bigger nozzle, area as 1/U²; power ∝ U⁸ × area ∝ U⁶.', 'The quadrupole stresses come in opposing pairs that almost cancel at a distance, so only a tiny fraction of the flow energy escapes as sound.', 'Chevrons stir the shear layer early, breaking up the big low-frequency eddies that dominate the noise, for about a quarter of a percent of thrust.'],
  i10: ['BPF = blades × rev/s = 18 × 3,000/60 = 900 Hz.', 'With V a little over 2B the strongest rotor-stator mode at BPF has many lobes, so its pattern spins subsonically and the mode decays before it leaves the duct.', 'Deeper cells make a longer quarter-wave column, and a longer column resonates at a lower frequency.', 'Only at high power do the fan tips go supersonic, so only then do their shock waves spread forward as a row of uneven tones.'],
  i12: ['Power = force × the mean of inflow and outflow speeds; ingesting slower boundary-layer air lowers that mean, so the same force needs less power.', 'Classical propulsive efficiency assumes the air enters at flight speed; with slow ingested air that assumption fails, so values above 100% are an artefact, not free energy.', 'The fan sees the thick boundary layer all the time, so it must be built to live with permanent inlet distortion.', 'Engine and airframe change each other’s flow, so where thrust ends and drag begins becomes arbitrary; a power balance needs no such split.']
};
Object.keys(QWHY).forEach(c => QWHY[c].forEach((w, i) => { const q = SPEC.C[c] && SPEC.C[c].quiz[i]; const o = q && q.o.find(x => x.ok); if (o && !o.x) o.x = w; }));

/* right-option reasons for the Beginner questions (indices follow the spec) */
const BEGWHY = {
  i8: { 4: '+10 dB means ten times the sound power, although your ear hears it as only about twice as loud.', 5: '10^10 + 10^9 = 1.1 × 10^10, and 10·log10 of that is 100.4 dB: the quieter source adds only 0.4 dB.' },
  i4: { 4: 'NPR = pressure inside ÷ pressure outside. Above about 1.9 the throat chokes.', 5: 'A narrowing nozzle chokes at Mach 1 at its exit; the extra pressure is released outside the nozzle instead.', 6: 'A supersonic jet that leaves above or below the outside pressure squeezes and bulges in cells: the diamonds.' },
  i1: { 4: 'With no wind to feed it, the engine is a sink: air arrives from every direction, even from behind the lip.', 5: 'A round lip gives air coming in sideways or from behind a gentle curve to follow, so it stays attached.', 6: 'Forward speed brings the air in straight, so it has less turning to do round the windward lip.' },
  i7: { 3: 'Thrust = air flow × speed added. A bigger fan moves more air, so it can add less speed: a slower, more efficient jet.', 4: 'Past the bottom of the bucket the extra nacelle drag and weight cost more fuel than the slower jet saves.', 5: 'Plot fuel burn against fan size and you get a bucket: too small wastes energy in a fast jet, too big drags a heavy pod.' },
  i6: { 4: 'Blocker doors and cascades turn the fan stream forwards; the core jet still blows backwards.', 5: 'Brakes need grip and ice has almost none; a reverser pushes on the air, so it works the same on any surface.', 6: 'At low speed the forward-thrown air curls back into the inlet with grit and hot gas, so crews stow reversers around 60 to 80 knots.' },
  i11: { 4: 'Lateral (beside the runway at take-off), flyover (under the climb-out) and approach (under the glide path).', 5: 'EPNdB adds a penalty for strong tones and counts how long the noise lasts.', 6: 'The limits rise with maximum mass: a heavier aircraft carries more and needs more thrust.' }
};
Object.keys(BEGWHY).forEach(c => Object.keys(BEGWHY[c]).forEach(i => { const q = SPEC.C[c] && SPEC.C[c].quiz[+i]; const o = q && q.o.find(x => x.ok); if (o && !o.x) o.x = BEGWHY[c][i]; }));
/* Beginner-path names for the main controls */
const BEGLBL = { npr: 'Pressure in ÷ out (NPR)', ar: 'Exit ÷ throat area', fpr: 'Fan pressure ratio (FPR)', Mth: 'Throttle', M0: 'Flight speed (Mach)' };
