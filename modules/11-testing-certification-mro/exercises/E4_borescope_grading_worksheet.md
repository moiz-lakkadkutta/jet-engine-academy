# E4 · Keyhole surgery: the borescope grading worksheet

**Level:** Intermediate · **Time:** 45 minutes for the cards, plus an optional hour for the at-home inspection ·
**Concept:** o6 Borescope inspection · **You need:** a printer, a ruler with millimetres, a pencil.
Optional: a cheap USB borescope (endoscope camera) and a lawnmower or car engine.

> **Everyday hook.** A doctor's endoscope is a tiny camera on a stalk that looks inside you without cutting you open.
> A borescope does the same for an engine: undo a plug the size of a coin, slide the camera in, turn the rotor by hand
> and look at every blade. The skill isn't *seeing* damage. It's knowing **which damage matters**.

**By the end you will** measure defects from a borescope image using a scale bar (never by eye), place them in the
right zone of the blade, and grade them against limits like a licensed inspector does at 3 a.m. on a cold apron.

---

## Part 1 · Twelve blades (about 45 minutes)

1. Print [`E4_borescope_cards.svg`](E4_borescope_cards.svg) **at 100%** (turn off "fit to page"; open it in a
   browser and print, or print from any SVG viewer). Check: each card's blade, platform to tip, should measure
   **36 mm**. If it doesn't, your printer scaled the page; you can still work, just use your measured height.
2. For each card:
   - **Where?** Measure from the platform (the grey bar) to the centre of the orange ring. Divide by the blade height.
     That fraction tells you the zone (below).
   - **How big?** In the close-up, measure the defect with your ruler, then convert with *that card's own* scale bar
     (each close-up has a different magnification, exactly like a real videoscope at different distances).
     Nicks: the depth into the edge. Cracks: the length. Patches and holes: the widest dimension. Tip wear: how far
     the tip has dropped below the dashed original line. Cooling holes: count the blocked (pale) ones side by side.
   - **Grade it:** Serviceable / Fly, but look again sooner (say when) / Reject: this blade must come out.
     Write the limit that decided it.

### The blade zones

| Zone | Where | What the metal there is doing |
|---|---|---|
| **A** (root) | inner 25% of the height | carries the pull of the whole blade above it |
| **B** (middle) | 25% to 75% | carries the outer half |
| **C** (outer) | outer 25% and the tip | carries almost nothing |

### Teaching limits

*Invented for this course. Real limits are in each engine's maintenance manual and differ by engine and by blade.*

| What you see | Zone A (root) | Zone B (middle) | Zone C (outer) |
|---|---|---|---|
| Nick on leading or trailing edge | none allowed | up to 0.5 mm deep | up to 0.8 mm deep |
| Crack | none allowed | none allowed over 1.5 mm | none allowed over 1.5 mm |
| Coating missing | none allowed | up to 12 mm across: fly, look again within 400 flights | same |
| Burn-through (a hole) | none allowed | none allowed | none allowed |
| Blocked cooling holes | — | 2 side by side: look again within 200 flights; 3 or more: reject | same |
| Tip worn away | — | — | up to 2.0 mm |
| Discolouration (staining, rainbow tint) | no limit | no limit | no limit |

### Your answers

| Card | Blade | What it is | Height fraction | Zone | Size | Grade | Deciding limit |
|---|---|---|---|---|---|---|---|
| 1 | 4 | | | | | | |
| 2 | 9 | | | | | | |
| 3 | 15 | | | | | | |
| 4 | 21 | | | | | | |
| 5 | 26 | | | | | | |
| 6 | 31 | | | | | | |
| 7 | 2 | | | | | | |
| 8 | 7 | | | | | | |
| 9 | 12 | | | | | | |
| 10 | 18 | | | | | | |
| 11 | 24 | | | | | | |
| 12 | 34 | | | | | | |

**Then answer:**

1. Two of the cards show the *same kind* of damage at nearly the same size but get different grades. Which, and why?
2. Which card looks the most dramatic? Does it matter?
3. Final verdict for the engine: can it keep flying? (Hint: one rejected blade in an HP turbine usually means a shop visit.)
4. *Why* does the root deserve stricter limits? Use the page's formula for the pull on a spinning blade,
   σ(r) = ρ·ω²·(r_tip² − r²)/2, with ρ = 8,400 kg/m³, 14,460 rpm, hub radius 0.250 m and tip radius 0.322 m.
   Work out σ at the root and at 85% of the height, then multiply both by a notch factor
   K_t ≈ 1 + 2·√(d/ρ_n) for a 0.3 mm nick with a 0.1 mm tip radius.

Worked solution: [`solutions/E4_solution.md`](solutions/E4_solution.md). Grade all twelve first!

---

## Part 2 · The kitchen-table borescope (optional, about an hour)

You can do a real borescope inspection at home on a small petrol engine (a lawnmower is ideal; a car works too).
A USB "endoscope" camera with its own light costs about as much as a pizza.

### Before anything else: safety

- **Engine cold.** Wait at least an hour after it last ran. Exhaust parts and the cylinder head burn skin.
- **It must not be able to start.** Lawnmower: pull the spark plug lead off and keep it away from the plug. Car:
  ignition off, **keys out of the car** and in your pocket. (If you're not sure how to do this safely on your car,
  ask someone who is, or use a lawnmower.)
- **Never turn the engine over with the camera inside.** The piston will crush the camera and could break off a piece
  inside the cylinder, which is a far bigger job than this exercise.
- Use the right spark-plug socket, don't force anything, and keep dirt out of the open hole (cover it when the camera
  isn't in). Refit the plug finger-tight first, then to the torque in the manual; don't cross-thread it.
- Petrol vapour is flammable: no smoking, no flames, good ventilation. Wear gloves and eye protection.
- If anything here is unfamiliar, do it with an adult or a mechanic who has done it before.

### What to do

1. Remove the spark plug. Look at it first: its colour tells a story too (light tan is healthy; black and sooty
   means rich; white and blistered means hot).
2. Feed the camera gently through the hole. Look at the piston crown, the cylinder wall and, if you can steer, the
   valves.
3. Sketch what you see, and grade it with a home-made version of the table above:
   - **Fine:** an even layer of brown or black carbon on the piston; faint vertical polishing on the wall.
   - **Keep an eye on it:** heavy carbon lumps; light scratches you can see but not feel with a fingertip.
   - **Get it checked:** deep vertical scores in the wall, a wet or oily piston crown, a chipped or burnt valve edge,
     anything metallic loose in the cylinder.
4. Compare with the jet engine: where is *your* engine's "root" (the place where damage matters most)?
   Hint: think about where the stress and the heat are highest.
5. Take the camera out **before** you touch anything that turns the engine. Refit the plug and lead.

**What you've just practised:** the real inspector's habits. Measure, don't guess; place the damage before judging it;
a stain is not a defect; and write down what you saw so the next person can tell whether it's growing.

References: W. D. Pilkey, *Peterson's Stress Concentration Factors*; C. E. Inglis (1913); MIL-HDBK-1823A (2009) on
probability of detection; FAA AC 43-204, *Visual Inspection for Aircraft*.
