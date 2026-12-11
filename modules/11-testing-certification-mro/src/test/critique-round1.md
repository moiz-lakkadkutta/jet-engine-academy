# Module 11 critique: "One Engine, One Life"

Reviewed: `/home/user/jet-engine-academy/modules/11-testing-certification-mro/index.html` (453 KB) against the 9-question quality gate, the spec (`o-spec.md`) and the knowledge tree page.

## Verdict

**Does not pass the gate. 8 P0 items.** The copy, the toy models and the numbers are the strong part and should be kept. What fails is everything the learner sees: the 3D world is far below the tree, the toys hide the world or hide their own controls, and the default level setting quietly removes most of the maths and quizzes.

| Gate question | Result | Why |
|---|---|---|
| 1. Teaches in 30 s | Pass (desktop), weak (phone) | Intro does teach EGT margin by doing. On phone the copy says "drag the lever up / hold the Up arrow" over a horizontal slider. |
| 2. Do, not read | Pass on desktop, fail on phone and tablet | Toys exist and work, but on phone every control starts below the fold; at 820 px the gas path cards are off-screen. |
| 3. Next step obvious | Pass | One orange button throughout. Finish card is the exception (P1-9). |
| 4. 14-year-old and PhD | Fail | First stop is tagged Advanced, default level folds the maths and cuts quizzes to "1 of 1" (P0-6). Captions are clipped walls of text (P0-4). |
| 5. Beautiful and calm | Fail | Flat, dark, placeholder-looking sets; half-empty panels; clipped text. |
| 6. Phone | Fail | P0-3, P0-5. |
| 7. Has it been seen | Fail | Stored shots cover 9 views; they miss o14, o6 beats 0 to 2, the 820 px layout, and every post-interaction state. |
| 8. Fully immersive | Fail | Bench toys cover or pause the world on 7 of 14 stops; the world itself does not read as a place. |
| 9. Proud next to the best | No | Put `out/a1280-tree.png` beside `out/1280-o8-b0.png`. |

**Some of this is the spec's fault, not the builder's.** The spec asked for capsule people, made the environment map P2, sized the bench to 64% of the stage, and set the default level to 3. Those calls were wrong; the fixes below override the spec.

## How this was checked

Driven with Playwright (Chromium, SwiftShader, three r147 served locally, fonts blocked, so type is the fallback face and is not judged). Scripts and output are in `/home/user/work/critique/`:

- `walk.js`: all 14 stops x 4 beats at 1280x800 and 390x844 (112 shots, `out/1280-oN-bN.png`, `out/390-oN-bN.png`, contact sheets `out/m1280-*.png`, `out/m390-*.png`, layout data `out/info-*.json`).
- `act.js`: the intro, step by step, both sizes, plus tree reference shots.
- `toys.js`: o1, o3 (bird and blade-off), o6 (rotate, steer, insert, flag, measure, limits, finish), o7, o9, o12, o14, then quiz, notebook, contents, search, finish, both sizes.
- `more.js`, `chk.js`, `chk2.js`: phone sheet scrolling, light theme, level 5, `#nogl`, `#rm`, 820x900, tap targets, bench clipping.

Not checked: real GPU rendering (SwiftShader only), real touch devices, screen readers, the `exercises/` files, light-theme at 820 px, and the o4/o5/o8/o10/o11/o13 toys beyond their default state and first control.

`__jetO.selfTest()` reports 21/21, but the spec lists about 30 checks, and two that report "pass" are contradicted by the page (see P1-12).

---

## P0: blocks shipping

### P0-1. The 3D world looks like a placeholder next to the tree

**Where:** `makeWorld3D`, line ~1288 on. All sets. Compare `out/a1280-tree.png` with `out/1280-o8-b0.png`, `out/1280-o4-b0.png`, `out/1280-o14-b0.png`.

**What's wrong (root causes, from the code):**
- No environment map. Every material is `MeshStandardMaterial` with `metalness .75`, which renders near-black without reflections. The tree uses `RoomEnvironment` through `PMREMGenerator` and `MeshPhysicalMaterial`.
- Lights are about half the tree's: key 1.25 against 2.2, fill 0.45 against 1.5. No hot-section point lights (the tree has two orange ones), no bloom, no shadows or contact shading.
- Sets are single-colour boxes at `#20252e` / `#1a1f27` on a `#0c0f14` stage, so walls, floor and background merge.
- The nacelle is an unbroken white lathe: no inlet lip, no cowl split lines, no pylon, no exhaust nozzle or plug detail.

**Do:**
1. Load `RoomEnvironment.js` (move it from P2 to P0), build a PMREM texture once, set `scene.environment`. Match the tree's light rig: key `0xfff4e6` 2.2, rim `0xa9c8ff` 1.5, hemisphere 0.35.
2. Add two `PointLight(0xff7a2e)` in the combustor and turbine, intensity tied to throttle, so the hot section glows when the engine runs.
3. Give each set one motivated light and one bright surface: the control-room window in the cell actually lights the floor; sodium floodlights at the stand; a horizon glow at cruise; overhead strip lights in the shop; a desk lamp on the bench.
4. Ground the engine and props with a blob shadow (a radial-gradient plane under each object is enough).
5. Ship bloom on `high` and `medium` tiers, as the tree does. Budget: the page is 453 KB of a 480 KB cap, so pay for this by trimming (see P2-8).

**Verify:** side-by-side screenshot of the tree's first screen and this page's intro and o8 at 1280x800. The engine metal must show reflections and a readable highlight; the hot section must glow at take-off; a person shown both for 2 seconds cannot say which page is the weaker one.

### P0-2. People are capsules, and one of them blocks the capstone engine

**Where:** `person()` line 1301; o14 beats 0 to 2 (`out/1280-o14-b0.png`, `out/390-o14-b0.png`); also cell, stand, shop.

**What's wrong:** a pill with a ball on top reads as a bollard, not a person. On o14 the figure stands between the camera and the micro turbojet and fills about a third of the frame, while the headline says "An engine you can hold in one hand" and the engine is a 60 px smudge behind it. The spec asked for the capsule; that was a mistake.

**Do:**
1. Replace with a low-poly standing figure, about 300 to 500 triangles: tapered legs, torso, shoulders, arms slightly out, head, hard hat, in a matte mid-grey with a hi-vis orange band. One lathe plus four boxes is enough. Keep 1.75 m.
2. o14 pose `o14a`: camera looks across the bench at the engine from about 1.2 m, engine fills at least 35% of the safe width, the person stands **behind the shield, forward and to the side** (which is also the right answer to the safety question), never between camera and engine.
3. Add a hand-scale cue on o14 beat 0: a drinks flask or a hand outline beside the engine.

**Verify:** screenshot o14 beat 0 at 1280 and 390: engine unobstructed and at least 35% of safe width; nobody describes the figure as a capsule, pill or bottle.

### P0-3. On phone, every "Try it" starts with its controls below the fold

**Where:** all 14 stops at 390x844, beat 3. See `out/390-o6-b3.png`, `out/390-o13-b3.png`, `out/p-o7-scroll2.png`.

**What's wrong:** the caption sheet's scroll area is 225 px tall and holds 600 to 1,100 px of content (o7: 1,118 px). The first 170 px are spent on eyebrow, name, title and beat dots. Measured on arrival: o6 shows zero controls; o13 shows zero; o3 shows one segmented control. The learner has to scroll a 225 px window five screens deep to reach "Build and test". Dragging the sheet up instead shrinks the borescope picture to 101 px (`out/p-o6-sheetup.png`).

**Do:**
1. On beat 3 at `phone`, collapse the caption header to one line (concept name plus the beat dots) and drop the H1 and eyebrow. That returns about 120 px.
2. Pin the toy's primary action and its feedback line directly above the "Open the maths" bar, outside the scroller, so the result is always visible.
3. Put at most three controls in view, the rest behind "More controls", as spec 4.2 already required.
4. o6 on phone: overlay rotor step (previous/next blade), tool switch and insert as thumb controls on the lower edge of the scope picture itself; the sheet keeps only the feedback and "Finish".
5. Sheet default 46% is fine for beats 0 to 2; on beat 3 use the measured content, capped at 60%.

**Verify:** at 390x844, for each stop at beat 3 with no scrolling: the first control, the main action button and the feedback line are all inside the viewport (extend `walk.js`, which already lists off-screen controls per stop; target zero off-screen primary actions).

### P0-4. Captions are clipped mid-sentence at every size

**Where:** `#capscroll`. Every Intuition beat at 1280x800 (`out/m1280-*.png`, top-right frames), the feedback line on o3, o9, o12 after an answer (`out/mt-misc.png`), and worst at 820x900 where o1 Intuition shows **one line** of body (`out/x-pane-o1.png`).

**What's wrong:** at 1280x800 the caption scroller is 468 px tall and holds 774 px on o1 beat 1. Text fades out mid-word with no scrollbar and no "more" cue. On the toys the thing cut off is the feedback line, which is the teaching moment ("...everything downstream hotter: the turbine" is hidden on o9). This breaks "one idea per screen, no walls of text".

**Do:**
1. Split each Intuition into two or three pages of at most about 60 words, stepped by the same primary button ("Next" advances pages before it advances beats). The copy already has natural paragraph breaks. Move the "Here's the odd part" surprise to its own page.
2. Toy feedback line: never inside the scroller. Pin it above the nav row and let it grow to four lines.
3. If anything still overflows, show an explicit "More" chevron button at the fade; a silent fade is not allowed.
4. At 820 px give the caption band the height it needs (the stage can go down to 40% of the viewport).

**Verify:** script: for every stop and beat at the three sizes, `capscroll.scrollHeight <= clientHeight` on beats 0 to 2, and the feedback element's bottom is inside the viewport after one interaction on beat 3.

### P0-5. Bench toys cover or pause the world; panels are half empty; at 820 px the toy is cut off

**Where:** o2, o3, o4, o5, o8, o9, o10, o11, o12, o13 at beat 3.

**What's wrong:**
- Desktop: the bench takes 476 x 612 px. The engine is pushed into a strip and shrinks to about 100 px wide (`out/1280-o9-b3.png`, `out/1280-o12-b3.png`). Nothing in the world reacts to the toy. Meanwhile the panel is mostly empty: o8, o10, o11, o5 use about a third of their height.
- o9 desktop: the seventh fingerprint card ("Bleed leak") is cut by the panel's bottom edge and needs an inner scroll.
- Phone: the bench replaces the world entirely. On **o3 this hides the bird rig**, which the spec lists as a world toy (`out/390-o3-b3.png`): you fire a bird and cannot see the engine. On o13 and o7 the gauges show through the bench title as ghost text.
- 820x900: the gas path bench is 252 px tall with 484 px of content; all seven fingerprint cards are below its fold (`out/x-pane-o9.png`).

**Do:**
1. Size the bench to its content, max 40% of the safe width on `wide`, and dock it bottom-right; the engine keeps the centre and at least 45% of the safe width.
2. Make the world answer the toy on every bench stop, in the shared orange: o9 the suspected module glows as you tap a card; o8 a pulse leaves the engine per flight and the EGT probes flash on the step; o12 the module being paid for lights up and the bill bars rise from the shop floor; o4 the failed channel/engine dims; o5 the disc rings fill as their life is spent; o10/o11 the twin wireframe drifts from the real engine as error grows.
3. o3: no bench over the rig at any size. The fan-face damage disc becomes a 120 px inset in a corner, or is drawn on the fan itself.
4. o9: lay out seven cards as 4 + 3 at a size that fits without inner scrolling; at 820 px use one row of seven compact cards or a horizontal scroller with visible edges.
5. Gauges hide whenever a bench overlaps them.

**Verify:** at each size and bench stop: engine's projected bounding box at least 45% of safe width (wide), no bench child clipped by the bench (`scrollHeight <= clientHeight`), no element under the bench shows through, and a screenshot before/after one interaction shows a visible change in the 3D canvas (pixel diff of the canvas region above a threshold).

### P0-6. The default level folds the maths and cuts quizzes to "Question 1 of 1"

**Where:** notebook at default `maxLevel` 3 (no tree profile). `out/mt-nb.png` bottom-left, `out/p-nb-o9.png`.

**What's wrong:** 9 of the 14 concepts are Advanced or above and 5 are Graduate/PhD. At the default level, o9's "The maths" tab opens onto a page with no maths at all (the section is folded away and the first thing shown is a folded "Go deeper · PhD / research · Show" row under a "Go deeper" heading that repeats it). The quiz shows "Question 1 of 1" with a single orange pager dot floating bottom-right and "1 to revisit" before anything has been answered. A learner following the life story on defaults meets an empty notebook at five stops. With `#level=5` the same quiz has four questions.

**Do:**
1. The level filter must never hide a concept's own core layers. Always show The maths and all quiz questions for the concept you are on; use the filter only to fold "Go deeper" and to dim rail nodes.
2. Where a maths section is above the learner's level, show a two-line plain-words version first with "Show the full working" under it, not an empty tab.
3. Remove the duplicate heading on folded rows (one row: "Go deeper · Graduate · Show").
4. Quiz: hide the pager when there is one question; "N to revisit" only after a wrong answer.
5. Fix the mismatch between the first stop being "Advanced" and the promise to beginners: the Hook, Intuition and Try-it of every stop are written at Beginner level already, so tag the *layers* (stage beats: Beginner; maths: the concept's level) and show the concept level as "goes up to Advanced".

**Verify:** with cleared storage, open each of the 14 notebooks: The maths has visible content, quiz shows at least 4 questions, no lone pager dot, no "to revisit" before answering.

### P0-7. The borescope does not look like a turbine blade under a lamp

**Where:** o6 beat 3 (`out/mt-o6a.png`, `out/mt-o6b.png`), and the approach on beats 0 to 2.

**What's wrong:**
- The view is two flat beige slabs and a grey band. No aerofoil curvature, no leading-edge radius, no platform or root fillet, no tip, no cooling-hole rows, no neighbouring vane, no falloff from a ring light, no lens distortion. It reads as cardboard.
- Clean blades and damaged blades are not visibly different at the default view; finding a 0.3 mm nick in a flat beige plane is guesswork.
- Withdrawn to "Insert 0 mm" the picture is half blue-grey void.
- The beats before it (0, 1, 2) are a close-up of intersecting dark geometry: a grey wedge, black boxes, a sliver of blades. You cannot tell it is an engine with its cowls open (`out/1280-o6-b0.png`).

**Do:**
1. Blade geometry: a real cambered aerofoil section lofted hub to tip with twist (reuse `bladeGeo` with more chord points and thickness), a platform, a root fillet, a squealer tip, and 3 rows of cooling holes as small dark instanced discs plus a showerhead row on the leading edge. About 1,500 triangles per blade is affordable because only about five are in view.
2. Material: nickel with a tan thermal-barrier coat as a procedural canvas texture (mottled, darker towards the leading edge, soot streaks from each hole). Roughness about 0.6, low metalness.
3. Lighting: one point light at the scope tip with inverse-square falloff so near surfaces bloom and the far vane row falls to black; a specular glint that moves as you steer. That glint is what makes it feel like a real scope.
4. Lens: circular mask with a soft edge (exists), plus mild barrel distortion and vignette in the shader or by a wide FOV; HUD in the scope's mono type (exists).
5. Defects as geometry/texture, visible to a careful eye: a notch cut into the leading-edge silhouette, a missing-coating patch showing bright metal, three holes filled, a rainbow oxide patch, a worn tip. Clean blades must vary slightly so damage is not the only variation.
6. Insert range: clamp so the view always contains blade; at minimum insert show the borescope port's rim as a dark ring, not void.
7. Beats 0 to 2: pull the camera back to a three-quarter view of the whole nacelle at the gate with the cowl doors open, the person and access stand beside it, and the orange scope cable visibly entering a port. Then fly the camera down the cable on "Next: try it".

**Verify:** show the scope view to someone without the caption: they say "turbine blade" or "inside an engine". With seed 1, each of the 6 defects is visible in a screenshot at its "Show me" pose without the flag marker. o6 beat 0 screenshot shows the whole engine and a person.

### P0-8. The "on the wing" world does not read as an aircraft, and it carries six stops

**Where:** o4, o13, o5, o8, o9, o10, o11 (`out/1280-o8-b0.png`, `out/1280-o4-b0.png`, `out/1280-o13-b0.png`).

**What's wrong:** the set is a white nacelle under a flat dark-blue slab on a two-tone blue-grey gradient. No wing shape, no fuselage, no sky, no horizon, no ground. o8, o9 and o10 are pixel-identical scenes for all four beats, so the "Watched" chapter is a third of the module looking at the same unlit nacelle. o4's "both engines in view" is two nacelles under a slab. o13's runway is two grey bars. The copy talks about cruise at night with data streaming; nothing streams.

**Do:**
1. Build a recognisable aircraft slice: swept wing with thickness and a leading-edge highlight, pylon, a fuselage section with a window row, a winglet. A few hundred triangles.
2. Sky per variant: `cruise` gets a night gradient, a horizon glow, a star field and a slow cloud deck below; `runway` gets edge lights converging to a horizon and a heat shimmer behind the nozzle; `gate` gets apron floodlight pools and a jet bridge silhouette.
3. Give each Watched stop its own picture: o8 data pulses running from the probes down the pylon to a ground station icon; o9 a ghosted cutaway where the five measured stations are labelled on the engine; o10 a fleet of small sister engines receding into the distance, some dimmed (retired); o11 the twin (already distinct, keep it, but stop it overlapping the real nacelle).
4. Rotating fan and a faint exhaust plume at cruise so the engine is alive.

**Verify:** cover the caption on beat-0 screenshots of o4, o13, o5, o8: a viewer names "aeroplane wing/engine in flight", "runway", "airport gate". o8, o9, o10 beat-0 screenshots are visibly different from one another.

---

## P1: fix before calling it finished

### P1-1. Intro composition is weak
`out/a1280-intro1.png`. The engine is about 12% of the viewport width, off-centre, with the black augmentor tube the largest object on screen and a beige rectangle (the control-room window) floating on the wall. Reframe: engine at least 45% of the safe width, three-quarter front view so the fan face reads; augmentor tube cropped by the right edge; window emissive with a visible figure and light spilling on the floor; baffles visible at left with a hint of daylight. Add the tree's cutaway (the spec's P1 cut faces) at least here: the bare engine with no section loses the tree's best trick. On step 4 the "Flights flown" panel covers the margin label it is there to show; move it below the gauges. **Verify:** intro steps 1, 3, 4 at three sizes; margin label never covered.

### P1-2. Thrust lever shows on every desktop stop
Spec: intro, o1, o13, o14 only. It is present on all 14 at 1280 (`#lever` is 48x190 on o9) and does nothing on most. Hide it elsewhere. **Verify:** `#lever` has zero size on the other ten stops.

### P1-3. o14 gauges show 120 kN for a 100 N engine
Gauge cluster on o14 reads "120.0 kN, 890 °C, 60 °C margin". Re-scale for the micro turbojet (0 to 120 N, EGT 300 to 800 °C) or hide until the run step drives them. Same check on the finish card. **Verify:** o14 at all beats shows newtons or nothing.

### P1-4. Search cannot find "compressor"
`__jetO.search('compressor')` and `'compresor'` both return "Nothing matches". The spec's own review list names "compresor". Search only indexes names, analogies and the glossary. Index hook, intuition and "in the engine" item titles, and add the missing glossary words (compressor, turbine, fan, disc, blade, load cell, bellmouth). **Verify:** compressor, compresor, turbine, disc, wash each return at least one idea.

### P1-5. o3: the hits happen but you barely see them
After "Fire", the 3D shows no bird in flight in a mid-shot and no visible damage on the fan; the only result is red spokes in a 2D disc. After "Release the blade" the fan looks unchanged. Since slow-mo was cut, at minimum: a visible projectile with a streak, a flash and debris puff at impact, struck blades tinted on the 3D fan, and for blade-off the released blade (the orange `relBlade` exists) travelling to the case with the ring flashing green (held) or the blade exiting (not contained), plus a 0.5 s camera shake unless reduced motion. The blade-off bench panel is 70% empty. **Verify:** screenshot 300 ms after each action shows the projectile; screenshot after shows marked blades on the 3D fan.

### P1-6. Shop set
`out/1280-o7-b0.png`. A beige rectangle hangs in the air (the doorway) and a capsule is cropped at the left edge. The modules sit on black cubes. Make the doorway a lit opening at floor level with the test cell visible beyond; put modules on stands with visible frames; add a parts table and blade rack that are recognisable; frame so no figure is cut by the caption scrim.

### P1-7. Certification stand set
`out/1280-o3-b0.png`. The engine is about 15% of the frame; the "cameras" are black cubes on sticks; the gun is a grey rod entering from nowhere. Add a breech and mount for the gun, tripods with lens barrels, floodlights on towers with visible cones, a dusk sky with a horizon. Frame gun and engine on one diagonal so the shot path is obvious.

### P1-8. The rail does not look like a life
The line is nearly flat with one small step; the "EGT margin spent, then bought back" story is invisible. On phone it is a thin line with six unlabeled dots and no chapter names. Use the full 108 px height for the curve (60 at top, 0 at the dotted line), fill under it, label the shop-visit jump, and on phone show the current chapter name beside its node. Rail nodes are 36 px wide on wide (ok per spec) but beat dots are 36 px tall and 20 px wide on phone: make them 44.

### P1-9. Finish card
`out/mt-misc.png` bottom-right, `out/p-finish.png`. Link rows run off the right edge and are cut ("...engine 011's grandchildr"); two of the four rows are underlined links inside pill outlines; no primary orange action; the lever and gauges are still up. Make one orange primary ("Do the exercises"), stack the rest as plain links that wrap, hide lever and gauges, and show what was achieved (14 ticks, best scores from `jet-o-toy`).

### P1-10. Charts
o8: points fall below the x-axis and over the tick labels ("100" is struck through by dots; `out/1280-o8-b3.png`). Pad the y-range to the data. o13: axis labels and "red line 950" are drawn in a condensed fallback and collide with "margin 60 °C". Bench titles truncate ("EGT AT FULL THRUST AGAINST ..."): shorten the titles.

### P1-11. 2D fallback is a diagram the size of a postage stamp
`#nogl` o7 at 1280 and o14 at 390 (`out/mx1.png`, `out/mx3.png`): the illustration fills about 15% of the stage; o14 on phone is three coloured rectangles. Fit each illustration to at least 70% of the safe rectangle and give o14 a proper bench drawing. The fallback is the backup, but it is also what loads offline.

### P1-12. The self-test is weaker than it reports
21 checks ship against about 30 specified. Missing or wrong: framing, picking, chrome area, contrast, fallback parity, state-machine walk, "no element with text is clipped". "tap targets at least 44 px" passes while beat dots are 36 px tall (and 20 px wide on phone) and toy segmented buttons are 38 px. "search is typo tolerant" passes while "compresor" fails. Add the missing checks and the overflow checks named under P0-3, P0-4, P0-5 so these regress loudly.

### P1-13. Two script errors
- `#rm&concept=o3&beat=3` (reduced motion deep link) throws `TypeError: W.toy is not a function` at line 845 during boot: the toy mounts before the world object exists. Guard or defer the mount.
- `open()` then `close()` within 60 ms throws `Cannot read properties of null (reading 'tab')` at line 619 (the focus timeout reads `S.sheet` after it was cleared). Null-check.

---

## P2: polish

1. **Phone intro copy.** Step 2 says "Drag the lever up, or hold the Up arrow" above a horizontal slider on a device with no keyboard. Phone text: "Slide the thrust lever to the right." Same for o6 "A and D keys / W and S" hints on phone. "Skip the intro" is missing on phone step 1.
2. **Doubled button names.** "FireFire", "PlayPlay", "FlyFly", "Roll the diceRoll the dice" in the accessible text: the icon label and the visible label are both read. Mark the icon `aria-hidden`.
3. **o13 readout.** "Thrust 120.0 of 102.0 kN needed" reads backwards. Use "Thrust available 120.0 kN · needed today 102.0 kN".
4. **o1 mission 1.** The scenario says "It's 30 °C" and the feedback says "Thin, warm air means less air to push. Divide by the pressure ratio". Only pressure enters the thrust correction; temperature changes the speed the engine must run at (N/√θ). Say so in one line, otherwise the learner concludes temperature was corrected for. Also the readout shows "Standard day: 116.6 kN" before the learner has switched the correction on, which gives the answer away.
5. **Notebook title truncates on phone** ("Gas path diagno..."). Let it wrap to two lines.
6. **Search ranking.** "brid" ranks Reliability above Certification tests. Rank name and glossary hits above analogy hits.
7. **Stored screenshots.** Re-shoot the full list in spec 12.3 after the fixes (o14, o6 beats 0 to 2, 820 px, post-interaction states were never shot) and record it in the module README.
8. **Size budget.** 453 KB of a 480 KB cap leaves 27 KB for P0-1, P0-7 and P0-8. Recover room by moving the long "Go deeper" reference lists into `exercises/README.md` with a link, or raise the cap; do not let the cap block the visual fixes.

---

## What is good and must survive the rebuild

- The idea (one engine, one life, EGT margin as the thread) works, and the intro teaches it by doing in under 30 seconds on desktop.
- The copy: hooks and analogies are warm and concrete, and the surprises land (smaller nick near the root is worse; a bigger smooth blend is safer; 1% fuel beats 5% off shop visits).
- Accuracy held up on every figure spot-checked: CS-E / Part 33 paragraph numbers, the §33.76 bird masses and 75% / 20-minute flock rule, the 150-hour test (25 six-hour cycles), 10⁻⁷ and 10⁻⁹ targets, ETOPS shutdown thresholds, CFM56-7B disc lives, Nowlan and Heap's percentages, C-MAPSS details, blade-off energy (191 kJ) and root pull (762 kN), the blade stress and K_t worked example, the T3 calculation.
- Toy logic and feedback sentences explain why, not just right/wrong. No console errors in a full walk at 1280 and 390.
- Light and dark notebook, contents with two orders, the "next up" card, exercise list.

## Order of work

1. P0-1 lighting and materials (lifts every screen at once).
2. P0-4 and P0-3 caption and phone control layout (one layout pass).
3. P0-5 bench sizing and world reactions.
4. P0-6 level logic.
5. P0-7 borescope, P0-8 wing set, P0-2 people.
6. P1 in the order listed, then re-run `walk.js` / `toys.js` and re-shoot.
