# Exercise 3: kitchen-table experiments

Concepts c1, c2, c3, c5, c10 · Level: Intermediate · About 1 hour each · Things you probably have at home

Two experiments with something to measure, a prediction to compare with, and a data sheet.
Read the safety notes first. Children work with an adult.

---

## Experiment A: the balloon on a string (c1, c3)

### Safety first

- Wear glasses or safety glasses: balloons can burst and snap.
- Latex allergy: use latex-free balloons if anyone present is allergic.
- Keep the string above head height, or tie a strip of cloth on it so nobody walks into it.

### You need

5 m of smooth string, a drinking straw, tape, round balloons, a phone that films slow motion, a kitchen scale, a tape measure, a marker,
some extra straws to make nozzles.

### Steps

1. Thread the straw on the string and tie the string tight between two chairs or door handles. Mark 0 and 3 m.
2. Blow the balloon up to a set size (measure its diameter, D). Hold the neck shut and tape it under the straw.
3. Film from the side in slow motion. Let go. Read the time between the 0 and 3 m marks from the video.
4. Time how long the balloon takes to empty (t_empty), from the video.
5. Thrust by momentum: the air inside is about (4/3)·π·(D/2)³ of volume at roughly 1.2 kg/m³ (a slight underestimate: the air inside
   is a little compressed). Mass flow m_dot ≈ mass / t_empty. Jet speed V ≈ m_dot / (1.2 · A_neck), with A_neck the neck's opening area.
   **Predict:** F ≈ m_dot · V.
6. Measure it: blow the balloon to the same size, hold it neck down above the kitchen scale (set to zero with nothing on it) and let the
   jet blow onto the scale pan from about 2 cm. Read the grams; F ≈ grams / 1000 × 9.81 N.
7. Change the nozzle: tape a short piece of straw in the neck (smaller hole), repeat. Then a wider cut straw.

### What to compare

- Predicted F against the scale reading. Expect the same order of magnitude, not the same number: the balloon's pressure falls as it empties.
- Small nozzle (fast, little air) against large nozzle (slower, more air) for the same balloon. Which empties faster? Which gets further
  along the string? This is c3 by hand: the same energy in the balloon, used to throw a little air fast or a lot of air slowly.

### Data sheet

| Run | Nozzle | D (cm) | t_empty (s) | m_dot (g/s) | V (m/s) | F predicted (N) | Scale (g) | F measured (N) | Time 0 to 3 m (s) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | neck only | | | | | | | | |
| 2 | small straw | | | | | | | | |
| 3 | wide straw | | | | | | | | |

---

## Experiment B: the bicycle pump gets hot (c2, c5, c10)

### Safety first

- Never pump beyond the pressure written on the pump or the tyre.
- The bottom of the barrel can get hot enough to hurt: touch it briefly with the back of a finger.
- For part 3, compressed-air dusters contain refrigerant, not air. Use them outdoors, upright, in short bursts, never toward skin or
  eyes. Never heat, puncture or burn a pressurised can.

### You need

A track pump with a gauge, a football needle (or a closed valve) to seal the outlet, an infrared thermometer if you have one,
a kitchen thermometer, a compressed-air duster (optional).

### Steps

1. Seal the outlet: thumb firmly over the football needle adaptor, or pump into a closed valve.
2. Note the starting barrel temperature T1 (in kelvin: °C + 273).
3. Do ten fast full strokes. Read the gauge peak (gauge pressure + 1 bar = absolute pressure ratio PR, roughly).
4. Feel or measure the barrel base right away. Log temperature against number of strokes if you have the infrared thermometer.

### Predict

For one quick compression with no heat loss, T2 = T1 · PR^0.286 (the same law as the engine's compressor, with gamma 1.4).
At 4 bar absolute from 293 K that is about 435 K, over 140 °C.

### Compare and explain

The barrel will be warm, not at 140 °C. Where did the heat go? Into the metal: the air is a few grams, the barrel a few hundred.
This is heat soakage, the same effect that makes a cold engine accelerate differently from a warm one (c10). The real compression is
also not adiabatic: some heat leaks out during every stroke, which is the idea behind efficiency (c5).

### Part 3 (optional, outdoors): expansion cools

Give a thermometer a one-second burst from the duster at 20 cm. The temperature drops. Expansion does the opposite of compression,
which is what the turbine and nozzle use (c2).

### Data sheet

| Strokes | Gauge (bar) | PR (absolute) | T predicted (K) | T measured (K) |
|---|---|---|---|---|
| 0 | | 1.0 | | |
| 5 | | | | |
| 10 | | | | |

Back to the page: c1 (thrust), c3 (the boat), c2 (Brayton), c10 (heat soakage).
