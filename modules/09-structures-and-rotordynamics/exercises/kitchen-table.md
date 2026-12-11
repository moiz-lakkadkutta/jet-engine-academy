# Kitchen-table experiments

Six experiments you can do with household things. Each one is the same physics as a part of the engine,
just slower, smaller and safe. Read the safety line before you start. Younger learners: do these with an adult.

---

## 1. Bucket swing (concept s1: centrifugal stress)

**You need:** a small plastic bucket with a sound handle, water, a luggage scale (spring or digital), a stopwatch, open space outdoors.

**Steps**
1. Half-fill the bucket. Swing it in a vertical circle at arm's length. Notice the water stays in.
2. Hook the luggage scale between your hand and the handle. Swing the bucket gently side to side, then round in a horizontal circle, and read the pull.
3. Time 10 turns to get the turning rate. Measure the radius from your shoulder to the middle of the water.
4. Compare the reading with `m w^2 r + m g` (m in kg, w = 2 pi x turns per second, r in metres).
5. Swing at double the pace and read the pull again.

**Notice:** double the pace and the pull goes up four times (w squared).

**In the engine:** a 15 kg fan blade at 2,400 rpm pulls on its root with about 97 tonnes. The disc holding 24 of them is a ring of buckets.

**Safety:** outdoors only, with a clear 3 m all round. Plastic bucket only, with a sound handle. Nobody stands in the plane of the swing. An adult with younger learners.

---

## 2. Ruler tap test with a phone (concepts s5 and f6: natural frequencies)

**You need:** a steel ruler (300 mm), a table, a clamp or a heavy book, a phone with a free spectrum-analyser or voice-recorder app, a coin and tape.

**Steps**
1. Clamp the ruler to the table edge with 200 mm sticking out.
2. Pluck the free end and record the sound. Read the main note from the spectrum app (or save a WAV).
3. Repeat with 150 mm and 100 mm overhang.
4. Plot frequency against 1 / L^2. It is a straight line.
5. Feed your WAV to `ex04_campbell_tap_test.py` (pass the file name as the first argument).
6. Bonus: tape a coin to the tip and listen to the note drop.

**Notice:** halving the length quadruples the note. Adding mass at the tip lowers it.

**In the engine:** a fan blade is a ruler too. Engineers tap blades and measure their notes, then check that no engine order (an obstruction that kicks the blade n times a turn) crosses those notes at a speed where the engine spends time.

**Safety:** clamp firmly. Keep your eyes away from the tip. Do not bend the ruler too far. Steel rulers have sharp corners.

---

## 3. Paperclip fatigue (concept s3: fatigue; data for s12)

**You need:** 30 identical paperclips (10 for each test if you can), pliers, a protractor drawn on paper, eye protection, log graph paper or a spreadsheet.

**Steps**
1. Straighten one leg of a paperclip. Bend it through +/- 90 degrees and back, counting full cycles until it breaks.
2. Repeat with new clips at +/- 45 degrees and +/- 20 degrees.
3. Plot bend angle against cycles to failure on log axes. That is your own S-N curve.
4. Look at the spread for clips bent the same way. That scatter is what s12 (probabilistic lifing) is about.

**Notice:** the bend gets warm, and small bends last enormously longer than big ones. No two clips break at the same count.

**In the engine:** every flight is one big stress cycle for a disc (low-cycle fatigue). A vibrating blade does thousands of small ones a second (high-cycle fatigue).

**Safety:** wear eye protection. The broken ends are sharp and can be hot. Put the pieces in the bin.

---

## 4. A coin on a fan, a salad spinner, a washing machine (concept s6: rotordynamics)

**You need:** a salad spinner (best) or a desk fan with a guard, two small coins, strong tape. A washing machine to listen to (do not touch it).

**Steps**
1. Easier and safer version first: tape a coin inside the salad spinner's basket, near the rim. Spin up slowly, then faster. Feel the shake grow, peak and then fade as speed rises.
2. Move the coin inwards and feel the shake fall.
3. Tape a second coin opposite the first. Spin again. That is balancing.
4. Or a desk fan on its lowest speed, guard on, with one small coin taped all round to a blade tip: switch on and feel the stand shake.
5. Listen to a washing machine spinning up: it shudders as it passes a particular speed, then runs smoother.

**Notice:** there is one speed where the shake is worst (the critical speed). Above it the machine runs smoother again.

**In the engine:** a rotor with a tiny heavy spot whirls hardest at its critical speed. Engines pass through criticals quickly, use squeeze-film dampers, and are balanced to grams.

**Safety:** never open, reach into or load a running washing machine. Do not tape anything inside one. Fans on the lowest speed only, guard on, coin taped all round, and stand out of the plane of the blades. Adult supervision.

---

## 5. Honey damper (concept s7: squeeze-film dampers)

**You need:** a jar of runny honey, a spoon, two small flat plates or saucers.

**Steps**
1. Press the back of the spoon slowly into the honey, then quickly. Feel the difference.
2. Put a spoonful of honey between two plates. Try to slide one across the other. Then try to pull them straight apart.

**Notice:** slow is easy, fast is stiff. Pulling the plates apart is much harder than sliding them. That is a squeeze film.

**In the engine:** the outer race of a bearing sits in a gap a few tenths of a millimetre wide, filled with oil. When the rotor whirls it squeezes the oil, and the oil soaks up the energy.

**Safety:** none beyond sticky hands.

---

## 6. Bike gears and a hand drill (concept s9: gearboxes)

**You need:** a bicycle, a marker or tape, a hand drill or a picture of a planetary hub gear.

**Steps**
1. Turn the bike upside down. Count the teeth on the front chainring and the rear sprocket.
2. Mark the back wheel. Turn the pedals exactly one turn and count the wheel's turns. Compare with front teeth / rear teeth.
3. Find a planetary gear (a hand drill's reducer, a bike hub gear, or a picture of one). Find the sun, the planets and the ring.
4. Count their teeth if you can and check that ring = sun + 2 x planet.

**Notice:** the ratio is the tooth ratio. In a planetary set, holding a different part still gives a different ratio and can even reverse the direction.

**In the engine:** a geared turbofan's star gearbox has a 32-tooth sun, 33-tooth planets and a 98-tooth ring: a 3.06 to 1 reduction so the fan can turn slowly while the turbine turns fast.

**Safety:** bike upside down and stable. Keep fingers clear of the chain, sprockets and spokes.
