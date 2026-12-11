# Kitchen-table experiments

Six small experiments, one for each of six tools. Each takes under an hour with things you already have. Record your numbers; the notebooks show you what to do with them.

> **Under 16? Do these with an adult.**

---

## 1. The ruler's note (tool f6: vibration)

**You need:** a 30 cm steel or plastic ruler, a table and a heavy book or clamp, a phone (slow-motion video at 240 frames a second, or a sound-spectrum app such as phyphox).

**Steps (method A).**
1. Clamp the ruler firmly to the table edge with **25 cm** overhanging.
2. Twang the free end. Film it in slow motion, or record the sound with the spectrum app.
3. Count the frequency: frames per full swing in the video (f = 240 / frames), or read the peak in the app.
4. Repeat at **20 cm** and **15 cm**.

**Method B (a lower note you can feel).** Tape a phone to the end of a metre rule with 80 cm overhanging. First measure how far the phone makes the rule sag, δ. Record with an accelerometer app (phyphox "Acceleration with g") and twang gently.

**Record:** overhang L, frequency f; for method B, the sag δ and f.

**Theory to compare with:** f = 0.162 (t / L²) √(E / ρ). Steel 1 mm thick at 25 cm: about **13 Hz**; plastic 2.5 mm: about **10 Hz**. Plot f against 1/L²: a straight line through the origin. Method B: f = (1/2π) √(g/δ); 6 cm of sag gives **2.0 Hz**. Notebook F05 has an FFT cell for your recording.

**Why it matters in the engine:** a fan blade is a ruler clamped at its root. Its note, and where that note meets the engine's rhythms, decides whether it lives or snaps.

> **Safety.** Clamp firmly. Tape the phone well and work over a cushion or carpet. Keep faces away from the springing end.

---

## 2. Tea and milk (tool f4: ODEs)

**You need:** two identical mugs, a kitchen thermometer, a timer, milk from the fridge.

**Steps.**
1. Pour the same amount of just-boiled water (or tea) into both mugs.
2. Mug A: add the milk now. Mug B: leave it.
3. Log both temperatures every minute for ten minutes.
4. At ten minutes add the same milk to mug B; stir; measure both.

**Record:** time, temperature A, temperature B.

**Theory to compare with:** each cup obeys dT/dt = −(T − T_room)/τ. Fit τ from mug B (plot ln(T − T_room) against time: the slope is −1/τ). Milk first should win by about half a degree to a degree. Notebook F04 has the model.

**Why it matters in the engine:** a spool chasing the throttle, a disc warming up, and a sensor's lag are all the same first-order equation.

> **Safety.** Hot water scalds. Adult help for pouring; keep mugs away from the table edge.

---

## 3. Weigh a jet (tool f5: forces)

**You need:** a hair-dryer with a cool setting, a kitchen scale.

**Steps.**
1. Stand the hair-dryer on the scale, nozzle pointing **up**, held upright by its own stand or a mug. Zero the scale.
2. Switch on (cool setting) and read the scale.

**Record:** the reading with the dryer off and on. The change (expect roughly 20 to 60 g) times 9.81 / 1000 is the thrust in newtons. The scale reads *heavier*: the air is pushed up, so the dryer is pushed down.

**Theory to compare with:** thrust = mass flow × exit speed. Measure the nozzle area; with ρ = 1.2 kg/m³, thrust = ρ A V², so V = √(thrust / (ρ A)). A typical dryer gives about 10 to 20 m/s.

**Why it matters in the engine:** exactly the same sum, with 1,200 kg/s of air instead of 20 g/s, gives 300 kN.

> **Safety.** Cool setting only. Keep it dry and do not block the air intake. Switch off after 30 seconds.

---

## 4. Paperclip lives (tool f7: probability)

**You need:** 20 identical paperclips from the same box.

**Steps.** Straighten one end of each clip. Bend it 90° one way and back, then 90° the other way and back: that is one cycle. Count cycles until it breaks. Repeat for all 20.

**Record:** cycles to failure for every clip.

**Theory to compare with:** draw the Weibull plot in notebook F06 (median ranks), and read off β (the slope). Fatigue lives usually give β between 2 and 4: they wear out. Also note how widely "identical" clips scatter.

**Why it matters in the engine:** discs and blades are lifed exactly like this, from scattered test data, to a 1-in-1,000 or tighter target.

> **Safety.** The bend gets hot and the broken ends are sharp. Wear glasses or safety specs.

---

## 5. Chalk in torsion (tool f11: stress)

**You need:** two sticks of blackboard chalk, a tray.

**Steps.**
1. Hold one stick at both ends and **twist** until it breaks.
2. Snap the other by **bending**.
3. Look at the two broken faces.

**Record:** a photo or sketch of each fracture surface.

**Theory to compare with:** twisting puts pure shear on the stick's surface. Turn the little cube by 45° (Mohr's circle, tool f11) and the shear becomes a pure pull and a pure push. Chalk is brittle, so it breaks where the *pull* is largest: along a **45° helix**. Bending gives a flat break across the stick.

**Why it matters in the engine:** a brittle coating or a ceramic part fails along the principal stress, not along the load you thought you applied.

> **Safety.** Small fragments fly: wear glasses, and do it over a tray.

---

## 6. Ink in still water (tool f12: PDEs)

**You need:** two clear glasses, cold water and warm (not hot) water, food colouring, a phone, a ruler.

**Steps.**
1. Fill one glass with cold water and one with warm water; let them stand for 5 minutes to go still.
2. Put one drop of colouring in each, gently, near the bottom.
3. Photograph from the side every 30 seconds for 10 minutes, with the ruler in view.

**Record:** time and the blob's width in each glass.

**Theory to compare with:** pure diffusion makes width² grow in proportion to time (twice as far takes four times as long). Plot width² against time. You will probably find the warm glass far faster and lumpy: that is **convection** (moving fluid) beating diffusion.

**Why it matters in the engine:** heat soaking into a turbine disc follows the same equation; cooling air moving past it is the convection that wins.

> **Safety.** Food colouring stains. Warm, not boiling, water.
