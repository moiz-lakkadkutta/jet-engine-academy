# UX and learning review: Module 04, Inlets, nozzles and acoustics

Reviewed build: `/home/user/jet-engine-academy/modules/04-inlets-nozzles-acoustics/index.html` (sources in `/home/user/work/src/`).
Method: walked the Beginner path end to end at 390x844 and 1280x800 in the swiftshader harness, tapped every control in the six Beginner labs, ran the six "Later" labs, the quizzes, the noise lab (demo clip), the design challenge, the menu, sheet detents, orbit, cutaway and collapsed "Explore the model" mode. No console errors in any run. Evidence screenshots: `/home/user/work/shots/ux-review/` (`p-` = phone, `d-` = desktop).

Not tested: real touch gestures on a device, real audio output, a real microphone recording, the light theme beyond the existing `-v2` shots, and the no-WebGL fallback.

## Verdict against the quality gate

The foundation is strong: a calm visual system, a real 3D stage, predict-first labs, honest physics models, no small text, no unlabeled buttons. It does not yet pass the gate on four counts:

- **Gate 2 (do, not read):** Hook, Intuition and In the engine are three text pages over a stage that does not change. The first thing a learner can manipulate in a concept is step 5 of 7.
- **Gate 6 (phone):** during a lab the lesson is read through a 212 px window onto 1,400 to 1,850 px of content.
- **Gate 8 (immersive):** the stage is orbit-only. Every physical quantity is changed with a slider in a side panel; nothing on the model can be grabbed. One third of the module is about sound and the only audio is one toggle on the home screen.
- **Gate 4 (14-year-old):** the Beginner path shows "Advanced" badges, "Builds on: f2 Calculus", and quizzes that use terms the Beginner path folded away.

Fixing P0 gets it through the gate. The signature interactions are what make it memorable.

---

## P0: must fix

### 1. Phone: the lesson is read through a keyhole
- **Where:** `app.js` `function computeLayout` (`DETENT`, `Math.round(Hh * .48)`), `function renderConcept` (the `shh` header), `head.html` `.stp`.
- **Seen:** at 390x844 the scrollable lesson area is 280 px on reading pages and 212 px in a lab with the dock on. Lab content is 1,307 to 1,854 px tall, so a learner scrolls 6 to 9 screens with the controls, chart and stage never visible together. Above the text sit five rows of chrome: top bar, concept row, crumb, title, step tabs, then the part heading and "Builds on". Lesson text starts at y = 600 of 844 (`p-i4-hook.png`).
- **Change:**
  - Phone header becomes one row: `2/6 · Nozzles` with a 7-segment progress bar underneath (tap opens the part list). Drop the separate crumb, level pill and part heading rows. This recovers about 110 px.
  - In a lab, switch the sheet to a "lab layout": a pinned one-line status sentence plus the two most important readouts, then three tabs (`Controls`, `Chart`, `Goals`) instead of one long scroll.
  - Hide the concept row while inside a concept on phone (it is in the menu already).
- **Why:** cause and effect only teaches when the control, the model and the number are on screen at the same moment.

### 2. Predict-first never pays off
- **Where:** `app.js` `function renderTry`, `function predictVerdict`; each `this.stat.innerHTML` in `tries.js`.
- **Seen:**
  - After tapping an option nothing says right or wrong. Options get no `right`/`wrong` class, only `sel`. The sheet scrolls back to the top, so the learner stares at the question they just answered (`d-i4-try1.png`).
  - The verdict is one sentence inside the status box further down, and only while the state matches a narrow window (i4: `st.npr >= 2.9 && st.npr <= 3.2`). Move a slider and it is gone.
  - i8 (Decibels) and i11 (Certification) have no `predictVerdict` call at all. i8 asks "two engines, 100 dB each" and the mixer has no way to add a second engine. i11 asks about tone and duration, which sit under a closed "Expert" toggle.
  - i10 shows "Your prediction was right: 16 vanes" while the model is set to 40 vanes and the tone is trapped.
- **Change:** make prediction a three-beat moment. (a) Tap an option. (b) The stage runs the experiment itself for 3 to 4 s: give each `TRY` a `demo(st)` that tweens state to the scenario in the question (i4: NPR to 3 with a ghost convergent nozzle beside it; i1: Mach to 0; i8: a second engine fades in; i6: lever to deployed; i11: tone on, duration doubled). (c) The predict box collapses to a chip (`You said: More thrust. It makes less.`) coloured green or amber, with a one-line reason, and the controls unlock. Keep the chip pinned for the rest of the lab.
- **Why:** prediction only improves learning when the learner sees their guess confirmed or broken. At the moment the most valuable ten seconds of each lab are silent.

### 3. The acoustics act is silent
- **Where:** `tries.js` `const AUD = {` (pink noise, used only by `HOOK`); `i8`, `i9`, `i10`, `i11` labs; `labs.js`.
- **Seen:** four of twelve concepts are about sound. The decibel mixer has faders for a fan tone, a jet roar and an airframe hiss, and makes no sound. On phone the home "Listen" toggle is below the fold.
- **Change:** grow `AUD` into a small shared engine (spec in Signature 1). Add a persistent speaker button in the top bar next to `#motionBtn`, off by default, state remembered in `localStorage`. Every sound has a visible twin (rings, level bar) so nothing depends on hearing.
- **Why:** "+3 dB is barely louder, −10 dB is half as loud" cannot be learned from a number. It takes two seconds to learn by ear.

### 4. Controls that disagree with the model, or do nothing on it
- **Where and what:**
  - `scene.js` `{ t: 'Fan (18)'` and `{ t: 'Vanes (40)'`: labels are hardcoded. With the sliders at 26 blades and 48 vanes the model still says 18 and 40 and still draws 18 blades (`d-i10-try2.png`). Pass `B` and `V` in the i10 `STAGE.set`, make the labels functions, rebuild the `instRing` counts.
  - `tries.js` i6 `push` (`mode: 'i6'`): `kt` and `rwy` are not sent to the stage, yet Ground speed is one of the two docked sliders. Send them: scroll the ground grid at `kt`, scale the ram-air particle speed, add wet sheen or ice tint, and draw the brake, reverse and drag forces as arrows on the model.
  - i7 `push` (`mode: 'i7'`): `tech` (Slim and light) changes nothing visible. Thin the cowl profile and shorten the inlet.
  - i8: Tone pitch has no stage effect. Tie ring spacing to wavelength (λ = c/f) so a higher pitch draws tighter rings.
  - i8: the microphone at "300 m" and at "3,200 m" both sit a few metres from the engine. Show a distance ruler on the ground with a log scale and say so, or move the camera out as the distance grows.
- **Why:** a slider that changes a number but not the world teaches that the world and the numbers are separate. A model that contradicts its own slider is an accuracy bug.

### 5. The Beginner path does not look or read like a beginner path
- **Where:** `app.js` `renderConcept` (`lvpill`, `Builds on:`), `renderQuiz` (`q.lv <= 3`), `content.js` `META`, quiz copy in `i-spec.md`.
- **Seen:** the header reads "Beginner path · 2 of 6" beside an "Advanced" pill; the Try-it tab says "Intermediate"; the hook opens with a chip "f2 Calculus" or "t8 Compressible flow". The i4 Beginner quiz asks about "NPR 3.0" and "doubling the total temperature at fixed NPR and throat area", labelled "Advanced", while the Beginner path folded the maths that defines NPR.
- **Change:**
  - On the Beginner path show one badge only: `Beginner path`. Move the concept's level and prerequisites into "Go deeper".
  - Give each of the six Beginner concepts two or three plain-word questions answerable from the hook, intuition and lab alone. Filter on a new `beg: true` flag rather than `lv <= 3`.
  - Introduce NPR in the i4 intuition in one line ("how many times higher the pressure is inside than outside") since the lab's main slider is labelled `NPR`. Relabel the slider `Pressure inside ÷ outside (NPR)` on the Beginner path. Do the same for `Exit / throat`, `MFR`, `FPR`, `EPNdB`.
- **Why:** a 14-year-old who sees "Advanced" and "Calculus" on screen one leaves.

### 6. Hook, Intuition and In the engine are pages of text over a frozen stage
- **Where:** `app.js` `applyStage` and `renderConcept` (`p === 'hook'`, `'intu'`, `'eng'`); `tries.js` each `push(st, part)` and `pose(st, part)`.
- **Seen:** stepping i4 from Hook to Intuition to In the engine changes nothing on stage: same camera, same three labels. The hook talks about a thumb over a garden hose while the stage shows a C-D nozzle with shock diamonds. The "You already know this" box on these pages holds a five-word fragment ("Thumb over a garden hose") that repeats the paragraph above it.
- **Change:** give every concept a `beats` table: for each of hook, intu and eng, a camera pose, a state patch and one highlighted label. Examples for i4:
  - Hook: a plain convergent nozzle, a slow blue stream, and one draggable handle that squeezes the exit ("be the thumb"). Jet speed readout rises, then sticks at Mach 1.
  - Intuition: the divergent cone grows on; particles thin out visibly past the throat (spacing ∝ 1/ρ).
  - In the engine: fly the camera from the test rig to the turbofan's bypass nozzle; flip take-off/cruise and watch "choked" light up at cruise.
  Replace the analogy fragment with a 3-second looping micro-animation of the everyday thing (SVG is enough): hose and thumb, hand out of a car window, pebble in a pond.
- **Why:** this is gate rule 2 and style guide section 4 ("Intuition: the idea in words and an interactive visual"). Today the learner reads three screens before touching anything.

### 7. The home hook says things that are not true for the slider position
- **Where:** `tries.js` `HOOK.render`, `const won = st.U <= 310`, `id="hookNudge"`.
- **Seen:** at 235 m/s the readout says −24 dB (251 times less power) while the sentence says "Half the jet speed, same thrust: 64 times less sound power". 235 is not half of 600, and 64 is not 251. The nudge says "You just used Lighthill's eighth-power law", but at locked thrust the slider follows the sixth-power law. On phone the Sound tile, which is the point of the whole screen, is cut off below the fold (`p-home-slow.png`).
- **Change:** compute the sentence live: `${(600/U).toFixed(1)}× slower, same thrust: ${Math.round(10**(-dL/10))} times less sound power`, with a special celebratory line when U crosses 300. Reword the nudge: "Eighth power of speed, sixth once the nozzle grows to keep the thrust. We'll build up to it." On phone, put Sound first and largest in `#hookRO`, and make the stage itself show the result (see Signature 1).
- **Why:** the first 30 seconds must be exactly right. A learner who checks the arithmetic should find it holds.

### 8. Path order and row order fight each other
- **Where:** `app.js` `function renderRow`; `content.js` `BEG`, `ACTS`.
- **Seen:** the Beginner path is Decibels, Nozzles, Inlet lips, Nacelle, Reversers, Certification. The concept row is in act order, so it reads `3 Inlet lips · Later · Later · 4 Nacelle | 2 Nozzles · Later · 5 Reversers | 1 Decibels…`. On phone the first thing under the title is "CATCH 3 Inlet lips"; step 1 is two swipes off screen. The home footer says "Start the module" even when "Continue: Thrust reversers, Hook" is offered above it. Desktop home shows two identical "Start the module" buttons.
- **Change:** on the Beginner path render the row in `BEG` order (1 to 6) with the six "Later" ideas collapsed into one `+6 more` chip. Footer button reads `Continue: <name>` whenever `jet-mod-I-last` exists. Remove the duplicate in-sheet CTA on desktop.
- **Why:** gate rule 3: the next step must always be obvious.

### 9. Quizzes give the answer away and never use the model
- **Where:** `app.js` `function renderQuiz`, string `Try this one again`.
- **Seen:** a wrong tap immediately prints "The answer: exactly 1", highlights the right option, then offers "Try this one again". There is nothing left to try.
- **Change:** first miss: show only why that option is wrong, plus a "Show me on the model" button that sets the stage to the question's scenario. Second miss: reveal. Add one "do it" question per concept that is answered on the model, checked by a `test(st)` like the existing `goals`: "Make the jet over-expanded", "Make the lip separate, then fix it", "Get the total under 97 dB".
- **Why:** retrieval with feedback works; being told the answer and asked to click it does not. Answering on the model is the difference between a quiz and a simulator check-ride.

---

## P1: big wins

### 10. Add a direct-manipulation layer to the stage
- **Where:** `scene.js` `GLR.init` (`new T3.OrbitControls`), new `HANDLES` helper; `sceneB.js` `SETB`, `SETC`, `SETD`.
- **Change:** one small shared helper used by all signature interactions:
  - `HANDLES.add({ id, mesh, plane, toState(pt), fromState(st), cursor })`. Each handle is a small emissive sphere or ring plus an invisible 3x larger hit mesh (44 px minimum on phone).
  - On `pointerdown`, raycast the hit meshes first (`T3.Raycaster.setFromCamera`). On a hit set `controls.enabled = false`, capture the pointer, and on move intersect the ray with the handle's drag plane (`ray.intersectPlane`), call `toState`, then `CT.sync(k)` and `T.update()`. Re-enable controls on `pointerup`.
  - Handles pulse for 2 s on first show, and each has a matching slider so keyboard and screen-reader users lose nothing.
- **Why:** dragging the wall and watching the shock move is a different kind of knowing than moving a slider called `Exit / throat`.

### 11. Remove duplicated controls
- **Where:** `app.js` `function setDock`; `tries.js` each `build` and `dock: [`.
- **Seen:** on desktop NPR and Exit/throat appear twice, in the dock and at the top of the panel, 400 px apart. Screen readers hear two sliders named "NPR".
- **Change:** when a control is docked, omit it from the panel (`build` skips keys in `T.dock` when `LAY.cls !== 'phone'`, or always). Give the dock a visible caption: "Main controls".

### 12. Step navigation people can read and swipe
- **Where:** `app.js` `renderConcept` (`class="steps"`), `bindUI` keydown.
- **Seen:** inactive steps are bare numbers 1 to 7. A learner cannot tell that 4 is "The maths" without tapping it. The primary button on phone says only "Next". There are no arrow-key shortcuts.
- **Change:** segmented progress bar with the current part's name; phone "Next" button names the destination ("Next: Try it"); swipe left/right on the sheet header changes part; `→` and `←` keys do the same when focus is not in an input. On the Beginner path the flow is Hook, Intuition, Try it, In the engine, Check: skip the folded Maths and Go deeper pages rather than showing two near-empty screens ("This part is for graduate study…").
- **Why:** two dead screens in a seven-step flow cost momentum at exactly the point where the lab should start.

### 13. First-run coaching on the stage
- **Where:** `app.js` `route` (first concept visit), `head.html` `#stage`.
- **Seen:** nothing tells a newcomer the model can be turned, that the sheet can be dragged, or what the two round buttons do (`#resetBtn`, `#cutBtn` are icon-only with tooltips on mouse only).
- **Change:** one-time, three-step coach marks stored in `localStorage`: a ghost finger orbits the model 20°, "Drag to look around"; the dock slider thumb pulses, "Change it and watch"; the grab handle nudges, "Pull up to read, down to explore". Add text labels under the stage buttons on first visit ("Reset view", "Cutaway").

### 14. Label what the model is showing
- **Where:** `sceneB.js` `SETC` (thrust arrows), `scene.js` `LBL`, `MACHC`.
- **Seen:** the nozzle rig has an orange arrow and a small blue arrow with no labels. Mach colouring has no key. At high NPR the plume texture is visibly blocky (`d-i4-try2.png`), and the blue arrow renders as a blob when orbited (`d-i4-collapsed.png`).
- **Change:** label arrows live ("Momentum thrust 46 kN", "Pressure thrust −13 kN", the second turning red and pointing backwards when negative). Add a slim Mach colour bar at the stage edge with a moving tick for exit Mach. Double the plume canvas texture resolution and use `LinearFilter`.
- **Why:** negative pressure thrust is the whole reason over-expansion costs thrust. It is on screen already and nobody can tell.

### 15. Phone stage framing and label collisions
- **Where:** `scene.js` `PHONE_POSE`, `fitPose`, `LBLS.place`.
- **Seen:** on phone the nozzle occupies about a quarter of the stage with the top 40% empty, and "Shock diamond" sits on top of "Throat" (`p-i4-hook.png`). In the i8 pose the engine is small and the wing dominates.
- **Change:** fit the subject's bounding box to `LAY.safe` with 8% margin for each phone pose. In `LBLS.place` hide the lower-priority label of any overlapping pair rather than only nudging. For Set C on phone use a 3/4 view so the nozzle fills the width.

### 16. Turn "Goals" into missions
- **Where:** `tries.js` `function goals(`, `function checkGoals`.
- **Seen:** goals are grey chips at the very bottom of the panel, below the chart. On phone they are 7 screens down. Reaching one shows a toast and nothing else.
- **Change:** show one mission at a time in the pinned status line ("Mission 1 of 3: make a shock stand halfway down the cone"), with a live "warmer/colder" hint derived from the test's error. On success: `STAGE.burst`, a short chime, a one-line "what you just proved", then the next mission. Completing the first mission counts as the lab done and lights step 5.
- **Why:** a free sandbox loses most beginners in 20 seconds. One clear target at a time keeps them experimenting.

### 17. Noise lab: live microphone and a stage that listens
- **Where:** `labs.js` (`labFile`, `id="labPlay"`, `drawSG`), `app.js` `applyStage` (`S.view === 'lab'`).
- **Seen:** the lab only accepts a file. The stage shows a decorative engine and microphone that react to nothing. The page opens with a safety box and an upload button: nothing is learned before scrolling.
- **Change:** add "Use the microphone" (`navigator.mediaDevices.getUserMedia({ audio: true })`, `AnalyserNode` with `fftSize 8192`), drawing a live scrolling spectrogram and peak marker. First task is instant: "Whistle. Now whistle higher. Watch the line climb." Then "Hum next to a desk fan; type its blade count" gives rpm live. Drive the stage: ring spacing from the detected fundamental, ring brightness from level, and spin the 3D fan at the inferred rpm. Keep the file path and the demo clips. Move safety to a collapsed line that expands before the aircraft task.
- **Why:** finding a fan's speed from its sound, live, with your own voice as calibration, is the "aha" the page is named after.

### 18. Charts you can grab
- **Where:** `app.js` `function chartSVG`; chart code in each `render`.
- **Change:** make the orange dot draggable along the x axis (pointer events on the SVG, invert `c.X` to the control value, `CT.sync`). Leave a faint trail of visited points (i9 already does). Tap anywhere on a curve for a readout. Add the learner's prediction as a dashed marker where it applies (i7: where they guessed the minimum).

### 19. Maths that points at the model
- **Where:** `app.js` `renderConcept` (`p === 'maths'`), maths copy in `i-spec.md`.
- **Seen:** the maths page is a bullet list of formulas beside an unchanged stage (`d-i8-maths.png`).
- **Change:** wrap each symbol in a span (`data-sym="At"`); hover or tap highlights the matching part on the stage (reuse label anchors) and the matching readout. Put the learner's own lab numbers into the worked example ("with your NPR of 3.00…"). Reveal a derivation one step per tap with a one-line "in words" before each line.

### 20. Real engines as presets, with sources
- **Where:** `tries.js` each lab `build`; style guide section 7.
- **Change:** a row of chips in each lab that snap the controls to a real case, each with "about" and a source line: i7 "CFM56-7B (FPR about 1.65)", "LEAP-1A (about 1.5)", "GE9X (about 1.4)"; i4 "Airliner bypass nozzle at cruise (NPR about 2.4)", "J79 with reheat", "Olympus 593 at Mach 2"; i11 already has three era presets, so add real type names with EASA database values and links. Hook: tick marks on the jet-speed slider for "1960s turbojet", "1990s turbofan", "today".
- **Why:** it answers "is this real?" and gives the PhD reader numbers to check.

### 21. Inline glossary
- **Where:** `content.js` `GLOSS`; `renderConcept`.
- **Change:** auto-wrap the first use of each glossary term in lesson text with a dotted underline; tap shows the one-line meaning in a popover and pulses the matching stage label. 76 definitions already exist and are only reachable from a separate page.

### 22. A finale for the path
- **Where:** `app.js` `renderEnd` ("You finished the path").
- **Change:** after the sixth idea, a two-minute capstone on the hook stage: "Quiet this 1970s jet by 20 dB without losing thrust or the fuel bucket" using three controls the learner has now earned (jet speed, liner, chevrons), with the certification table from i11 as the scoreboard. Then the progress ring fills and the next module is offered.

---

## P2: nice to have

23. **Keyboard and focus.** Tab order starts inside the sheet and reaches the top bar last; put the top bar first. Make `#gl` focusable with arrow keys to orbit and `+`/`-` to zoom, and change `role="img"` to a labelled group with a text description of the current state (reuse the status sentence).
24. **Reduced motion and sound captions.** Under `S.rm`, replace the auto-demos in item 2 with before/after stills and a "Show result" button. Every sound gets a level bar and a text caption ("fan tone, 1,157 Hz").
25. **Haptics.** `navigator.vibrate(30)` on choke, unstart, surge and mission complete, where supported.
26. **Touch targets.** Segmented buttons are 32 to 34 px tall (`Sea level`, `11 km`, `Dry`, `Wet`); raise to 44 px on phone.
27. **Active "Later" chip.** When a Later concept is open on the Beginner path its chip is dim orange with "Later" still showing (`d-i10-try2.png`). Use the normal active style and drop the word.
28. **Reverser landing run.** `Run landing` animates a small strip chart inside the panel. Move it to the stage (Signature 4). Also check the 499 m stop from 140 kt: it assumes full μ = 0.4 braking on the full weight from touchdown with no delay; add a 2 s transition and say "maximum braking" in the caption.
29. **Hook model caption.** The 120 kN / 600 m/s / 0.59 m hook uses sea-level air density for the jet. Say "cold-jet sketch" in a caption so an engineer does not trip on it.
30. **Units toggle.** kt, m/s and Mach, and K and °C, in the menu.

---

## Signature interactions

All assume the `HANDLES` helper from item 10 and three.js r147 with plain JS. Each keeps the existing slider as the accessible twin.

### S1. "Hear the trade": the hook you play like an instrument
- **Scene:** existing Set A hook pose. Add a ring handle on the nozzle rim (drag radially: wider means slower, thrust locked) and a small listener figure on the ground you can drag nearer or farther.
- **Audio engine** (extend `AUD`): one `AudioContext` created on first gesture; master chain `GainNode` (max 0.25) into `DynamicsCompressorNode` into destination. Sources:
  - `jet`: looping 2 s pink-noise buffer into a `BiquadFilter` bandpass, centre `f = 0.2·U/D` (Strouhal), Q 0.7; gain `10^(dL/20)`.
  - `tone(f, level)`: `OscillatorNode` sawtooth into a lowpass at 4f.
  - `hiss`: white noise through a bandpass at 1.5 kHz.
  All parameter changes use `setTargetAtTime(…, 0.05)`.
- **Behaviour:** dragging the rim fattens the engine (`fat`), slows the plume particles, spreads the rings, drops the roar in level and in pitch. At 300 m/s the stage pauses for a beat: old engine ghosted beside the new one, "−18 dB: 64 times less sound power", and an A/B button plays 1 s of each.
- **Teaches:** the module's thesis in ten seconds, by ear, eye and hand.

### S2. "Sculpt the nozzle"
- **Scene:** Set C (`sceneB.js` `SETC`). Three handles:
  - Exit lip (drag vertically): sets `ar` from 1 to 3. The wall mesh is rebuilt from `PROF.noz` as now.
  - Plenum pressure gauge (a dial on the plenum, drag around): sets `npr` on the log scale.
  - The shock itself: when `regime === 'shock'`, the white shock sheet is a handle. Dragging it along x inverts to NPR: for the dragged area ratio `As` compute `Ms = MfromAAs(As, true)`, total-pressure ratio `NS(Ms).pt21`, exit Mach from `Ae/A*₂ = (ar/As)·AAs(M2)`, then `NPR = 1 / (pt21 · p_pt(Me))`. All functions exist in `physics.js`.
- **Add:** a pressure ribbon under the nozzle (a `T3.Line` of p/pt against x, same x scale as the model), with the ambient pressure as a dashed line you can also drag (altitude). When the ribbon's end meets the dashed line: perfect expansion, the diamonds vanish, a chime, the pressure-thrust arrow shrinks to zero.
- **Audio:** jet roar from S1, plus a narrow "screech" tone that fades in when the jet is imperfectly expanded and supersonic, pitch ∝ `Uj / L_cell` with `L = 1.306·De·√(Mj² − 1)` (already in `FORMULAS`).
- **Teaches:** choking, the area rule, and why a fixed nozzle is only right at one pressure. The learner finds the design point by feel before reading that it exists.

### S3. "Smoke wand" at the inlet
- **Scene:** Set A i1 pose. The pointer becomes a smoke wand: press and hold anywhere in front of, beside or behind the lip to release a streak of particles from that point (ray-plane hit on the meridional plane, spawn into the existing particle pool via `SETA.spawn`, advect with `SETA.vel`). Captured streaks turn blue; spilled streaks turn grey.
- **Second handle:** an airspeed arrow ahead of the inlet; drag its length to set flight Mach from 0 to 0.85. At Mach 0 a streak released behind the lip curls round and goes in, which answers the predict question with the learner's own finger. A translucent capture streamtube narrows as speed rises, and a ring marks the stagnation point sliding from outside the lip to inside.
- **Crosswind:** drag the arrow sideways. At the separation limit the inner-lip streaks tear off into a red bubble, the fan face shows a pressure patch, and a rumble starts. Mission: "fix it without touching the throttle" (thicker lip, or roll forward).
- **Teaches:** the capture streamtube, which is invisible in real life and the single hardest idea in inlet aerodynamics.

### S4. "Grab the sleeve, land the aircraft"
- **Scene:** Set A reverser (`SETA.buildReverser`). The translating sleeve is the handle: pull it aft along x and the blocker doors swing in, the cascades appear, bypass particles turn forwards at the efflux angle. The core jet keeps going aft and gets its own label "still pushing forwards".
- **Then:** a `Land it` button switches to a chase camera on a runway strip with distance boards every 500 m. A time scrubber (the dock slider becomes time) replays the stop. A ghost aircraft with brakes only runs alongside and overshoots. Dry/Wet/Icy changes the ground material; on ice the ghost slides far past, which is the point of reversers. Force arrows on the aircraft scale live (brakes, reverse, drag, core).
- **Below 60 kt:** reversed particles curl into the inlet with a warning tone. Mission: "stow before you eat your own exhaust".
- **Audio:** engine spools up on reverse, tyre rumble scaled by speed.
- **Teaches:** what a reverser physically does, why the core still pushes, and why crews care on a slippery runway.

### S5. "Clone the engine": the decibel mixer you can hear
- **Scene:** Set A i8 pose with three visible sources coloured as in the spectrum (fan tone violet, jet orange, airframe grey), each emitting its own rings. Tap a source to mute or solo it. A `+ engine` button fades in a second, third and fourth identical engine.
- **Handle:** the microphone is draggable along a ground ruler (log scale, 50 m to 3.2 km). Rings thin with distance and high-pitched rings fade first (air absorption).
- **Audio:** fan `tone(fanF)`, jet noise band at 200 Hz, hiss at 1.5 kHz, each with gain `10^((L − 100)/20)`. Extra engines use decorrelated buffers so two engines sound +3 dB, not +6. A large level meter shows the total and a "how loud it feels" bar (doubling per 10 dB).
- **Aha moments, scripted as missions:** (1) add a second engine: +3 dB, barely louder; (2) pull the jet fader down 10 dB: the total hardly moves, because the fan now sets the floor; (3) walk the mic to 3 km: the whine is gone, the rumble remains.
- **Teaches:** logarithmic addition, "the loudest source wins", and why distant aircraft rumble.

### S6. "Fly the flyover"
- **Scene:** Set D (`SETD`). The aircraft is a handle on its flight path: drag it from brake release through lift-off and over the three microphones, or press play. Each microphone draws its level trace in real time as the aircraft passes; the 10 dB-down window fills in as a shaded band; when the pass ends the three EPNL values drop into the certification table and the margin bars animate.
- **Audio:** what the selected microphone hears: fan tone with Doppler shift `f' = f / (1 − M·cos θ)`, jet roar, gain from the trace. Tap a microphone to listen from it. A "cutback" lever on the flight path can be dragged earlier or later.
- **Predict tie-in:** a toggle adds a fan whine and stretches the pass; the peak stays the same and the EPNL rises, which resolves the i11 prediction that currently never resolves.
- **Teaches:** why certification uses three points, what EPNL adds over a peak reading, and why operators cut back thrust.

### S7. "Trap the tone" (Fan noise, for the Show-all path)
- **Scene:** Set A i10 pose, looking into the inlet. Blade and vane counts are steppers on the model (tap + or − on the fan and the vane ring; geometry rebuilds). A `Strobe` toggle freezes the fan visually (render blades at `angle mod 2π/B`) so the spinning pressure pattern is visible: `m = B − V` lobes drawn as a coloured shader band on the duct wall, rotating at `B/m` times shaft speed.
- **Behaviour:** when the pattern's tip speed is supersonic the lobes spiral out of the inlet and rings radiate; when subsonic they fade within one duct radius. A speed readout on the pattern shows "Mach 0.97: trapped".
- **Audio:** `tone(BPF)` with harmonics. When cut-off the fundamental fades over 300 ms and only the 2·BPF remains. Past tip Mach 1 add shaft-order partials for buzz-saw.
- **Liner panel:** drag the honeycomb depth; the absorbed band on the spectrum slides, and a bottle tone at the liner's tuned frequency plays when you tap a cell.
- **Teaches:** Tyler-Sofrin cut-off, normally a page of algebra, as something you can see and hear disappear.

### S8. "Unstart" (Supersonic inlets, for the Show-all path)
- **Scene:** Set B (`SETB`). Handles on each ramp hinge (drag to change the angle; the oblique shock swings, Mach labels update) and on the normal shock (drag it downstream or upstream, which sets engine demand).
- **Behaviour:** pull the normal shock ahead of the cowl lip in mixed-compression mode and it snaps out: `STAGE.shake()`, a low thump, recovery collapses on the chart, spilled streamlines turn grey. Getting it back requires opening the throat past the Kantrowitz line, which is the restart mission. The "shock-on-lip" condition glows when both obliques meet the cowl lip.
- **Teaches:** why supersonic inlets are variable, and what "unstart" feels like, which no static diagram conveys.

---

## Accuracy notes collected along the way

| Where | Issue | Fix |
|---|---|---|
| `tries.js` `HOOK`, `won = st.U <= 310` | "Half… 64 times" shown for any speed at or below 310 m/s | Compute from the slider (item 7) |
| `tries.js` `id="hookNudge"` | Calls the locked-thrust result the eighth-power law; it is the sixth-power corollary | Reword (item 7) |
| `scene.js` `'Fan (18)'`, `'Vanes (40)'` | Labels and blade geometry ignore the sliders | Item 4 |
| `tries.js` i10 status | "Your prediction was right: 16 vanes" appears while 40 vanes are set | Show the verdict only after the demo sets 16 vanes (item 2) |
| `tries.js` i8, i11 | Predictions are never resolved | Item 2, S5, S6 |
| `tries.js` i8 `push`, `micDist` | Microphone position is not to scale and not marked as such | Ruler with log scale (item 4) |
| `tries.js` i6 `stop` | 499 m stop from 140 kt reads short; no transition delay, full braking on full weight | Item 28 |
| i4 Beginner copy | `NPR` used on the main slider and in the quiz without a Beginner-level definition | Item 5 |

Checked and found correct: choking ratio 1.893; ram ratio 1.52 at Mach 0.8; design NPR 7.82 for area ratio 1.6875; 20 Pa at 120 dB; Chapter 3 limits at 79 t (97.0, 91.9, 100.7); BPF 1,157 Hz for 18 blades at 3,856 rpm; Tyler-Sofrin m = −22 spinning at 0.82 times shaft speed; −24 dB for halving speed at fixed nozzle and −18 dB at fixed thrust; brake force 235 kN for μ 0.4 at 60 t.

## Suggested build order for one pass

1. `HANDLES` helper and the `AUD` engine (items 3 and 10): everything else leans on them.
2. Phone lab layout and compact header (item 1), predict three-beat (item 2), Beginner cleanup (items 5, 8, 12).
3. Stage truth fixes (items 4, 7, 14, 15).
4. Beats for Hook, Intuition and In the engine on the six Beginner concepts (item 6).
5. Signature S1, S2, S3, S4, S5, S6 (the six Beginner concepts), then S7 and S8.
6. Quiz rework and missions (items 9, 16), then the P1 remainder.
