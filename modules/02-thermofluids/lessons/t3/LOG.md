# t3 · log

| Step | When (2026-12-22, CET) | Notes |
|---|---|---|
| Brief | before 21:05 | Approved by the track lead with eight changes; all in brief.md. |
| Skeleton | about 21:05 | Factory, `--force` because brief.md was there. |
| Build and unit checks | from 21:05, end not recorded | Numbers, 6 skills, 16 Watch steps, 16 pictures with the model, own design-task flow, tests. The split was not timed. |

Listening time is an estimate: 528 spoken words at about 138 words a minute is just under 4 minutes. No voice was made. The page then said 12 min for the Watch, 15 min a skill and 8 min for the Do: estimates, replaced on 28 December (below).

## Changes from the approved brief

- The Watch has 16 steps, not 13: the gas law and the sealed bag are two steps, and so are γ and helium, and the climb in cp and its question. No new ideas; the words stay under 545.
- t3.state: the tank that is partly emptied became a tank in the sun with a safety valve. The chained problem already lets gas out.
- t3.state, chained problem: Bridgestone says to set tyre pressure only when tyres are cold. So the problem says someone "wrongly" lets nitrogen out of the hot tyre.
- t3.rho: the "helium-cooled duct" is a leak-test chamber filled with helium. A plain, common use.
- t3.meancp: the recuperator became a steam boiler on a power station's exhaust, as in t2's Do.
- t3.derive has nine forms, not five: check.mjs asks for at least eight.
- The Do has a small link, "Only here for the story? Show the densities". It opens the densities without passing the task; the row to be checked stays covered.

## Where each practised method is taught (Practise and the Do never test what Watch hasn't shown)

"Intro" is the text above the skill's worked example.

| Method | Used in | Taught on screen in |
|---|---|---|
| m = pV ÷ (RT), in Pa, m³ and K | t3.mass (all), t3.state brakes, t3.derive | Watch step 5, with a worked line |
| Gauge reading + outside pressure | t3.mass, t3.state | Watch step 4 (the column) |
| °C + 273.15; litres to m³; kPa to Pa | all | unit f1; t3.mass intro |
| p₁V₁/T₁ = p₂V₂/T₂ for a sealed gas | t3.state (all), t3.derive | Watch step 6 |
| Same temperature: V₂ = V₁ × p₁/p₂ | t3.state bag | Watch step 6, on the board |
| Rigid tank: p₂ = p₁ × T₂/T₁ | t3.state tyre, tank, brakes; t3.derive | t3.state intro (also Watch step 6, "Explain again") |
| ρ = p ÷ (RT) | t3.rho, the Do, t3.derive | Watch steps 7 and 9 |
| Density ratio = pressure ratio × temperature ratio turned over | t3.rho two heights, t3.derive | Watch step 10 (the bars) |
| cp − cv = R; cv for a rigid box | t3.gamma, t3.derive | Watch step 11 |
| γ = cp ÷ cv | t3.gamma, t3.derive | Watch steps 12 (worked line) and 13 |
| cp = γR ÷ (γ − 1) | t3.gamma, t3.derive | Watch step 12, on the board |
| Heat = m × cp (or cv) × ΔT; power = ṁ × cp ΔT | t3.gamma, t3.meancp | unit t1; t3.meancp intro |
| Mean cp = average of the two ends | t3.meancp | Watch steps 14 and 15 |
| How many times as dense: divide two densities | Do | Watch step 10 |

## Found by the shared Stage check, fixed in the unit

- On the old player `multi` showed every step in the last stage, and the flag was taken off. On the player of 2068ef4 `multi` means one answer box, with the named steps back after a miss, so all eleven multi-step problems carry it again. No question in t3 asks for more than one result, so no step is marked `key`: the tyre problem asks only for the mass let out, and its masses and hot gauge reading are steps on the way.
- The Do's hand steps now follow the shared pattern: a miss gets the boxed ✗ message, two misses offer "Show me this step".
- The density row in the Do carries the shared pass/fail mark, against the learner's own prediction.

## Referee round 1 (track-b/t3-referee.md): all 6 Medium and 11 Low fixed

- M3 is fixed by drawing again, not by a soft message: none of the 3-figure routes in test/routes.mjs is refused any more. Brakes: the tolerance went from 3 to 1.5 %, so that air's R (3.4 % away) is refused and named.
- M1: nitrogen is out of t3.gamma. Half of the γ and cp problems are named gases, mostly carbon dioxide at 300 to 900 K (its cp climbs, so the problems differ; NIST WebBook, Shomate coefficients checked 2026-12-23), then helium and argon.
- The exit question is Watch step 9: the air density at ESN 011's cruise altitude, 0.380 kg/m³. The Do's closing question ("why does the air get thinner after row 3?") has no other name.

## Tolerances against 3-figure working (track-b/t3-tolerance.mjs, 2026-12-23)

12,000 draws of each skill. "Used" is the worst right answer as a part of the tolerance: above 1 it is refused. "Mixed" puts full, 4-figure and 3-figure values in one sum. "Slip" is the nearest named slip, in tolerances: above 1 it is outside.

| Type | Tolerance, % of the answer (median / most) | Used, 3 figures | Used, mixed | Slip | Note |
|---|---|---|---|---|---|
| t3.gamma:0 | 0.70 / 0.70 | 0.96 | 0.96 | 14.80 |  |
| t3.gamma:1 | 1.00 / 1.00 | 0.55 | 0.55 | 15.32 |  |
| t3.gamma:2 | 1.00 / 1.00 | 0.40 | 0.40 | 5.98 |  |
| t3.gamma:3 | 1.00 / 1.00 | 0.79 | 0.79 | 39.38 |  |
| t3.mass:0 | 1.00 / 1.00 | 0.77 | 0.81 | 9.03 |  |
| t3.mass:1 | 1.00 / 1.00 | 0.76 | 0.76 | 99.90 |  |
| t3.mass:2 | 1.00 / 1.00 | 0.84 | 0.84 | 99.90 |  |
| t3.mass:3 | 1.00 / 1.00 | 0.69 | 0.76 | 1.60 |  |
| t3.mass:4 | 1.00 / 1.00 | 0.86 | 0.87 | 27.73 |  |
| t3.meancp:0 | 1.00 / 1.00 | 0.88 | 0.88 | 1.55 | was 1.1 % |
| t3.meancp:1 | 1.00 / 1.00 | 0.60 | 0.60 | 1.56 | was 1.1 % |
| t3.meancp:2 | 1.00 / 1.00 | 0.49 | 0.49 | 2.66 | was 1.1 % |
| t3.meancp:3 | 1.00 / 1.00 | 0.79 | 0.79 | 3.52 | was 1.1 % |
| t3.rho:0 | 1.00 / 1.00 | 0.55 | 0.55 | 19.12 |  |
| t3.rho:1 | 1.00 / 1.00 | 0.55 | 0.55 | 1.57 |  |
| t3.rho:2 | 1.00 / 1.00 | 0.80 | 0.80 | 42.38 |  |
| t3.rho:3 | 1.00 / 1.00 | 0.62 | 0.62 | 99.90 |  |
| t3.rho:4 | 1.00 / 1.00 | 0.58 | 0.58 | 8.19 |  |
| t3.state:0 | 1.00 / 1.00 | 0.84 | 0.84 | 16.33 |  |
| t3.state:1 | 1.00 / 1.00 | 0.95 | 0.95 | 25.68 |  |
| t3.state:2 | 1.10 / 1.10 | 0.98 | 0.98 | 3.13 | 1.1 % (was 1.3 %; the answer is a difference) |
| t3.state:3 | 2.66 / 4.33 | 0.99 | 0.99 | 1.55 | 1.5 °C (was 2.2 °C; as kelvin it is about 0.5 %) |
| t3.state:4 | 1.50 / 1.50 | 1.00 | 1.00 | 1.94 | 1.5 % (was 3 %, then 2.1 %; a small difference of two masses) |

- No right working in the table is refused, however the rounding is mixed. Where one mix would miss, the problem is drawn again: about 6 in 10 brakes draws, 3 in 10 of the tank in the sun, few of the airship and the cold tyre.

## Referee recheck of c47783e: one Medium and four Low, fixed

- The dots fill the whole swollen bag. The sense line of the hot-gas problems says that burnt gas has almost the same R as air. "With no heat in or out" is in Watch step 11. R and cv are printed as 287.05 and 717.45, so the figures add up. The brakes range starts at 0.26 kg, and real air at the compressor's exit is "up to about 1.5 %" less dense.
- The formula keys of Watch step 7 were looked at again on the merged player: p, R, T, π and the signs only. No request needed.

## Points from t2's panel, round 3, checked in t3 (2026-12-23)

- Fixed: a line for story readers at Watch step 7; every line of the working after steps 7, 9, 13 and 15; the cooler is in the picture before the prediction; in the Do the pass message comes first, then two sentences, the rest under "Read more"; no message asks for the best number of rows once it is right; t3.derive has one move per line, a real first step, and more named slips; the Do's boxes have their unit in their names.
- Already right: the box of Watch step 7 has the focus and is on screen at 720 × 450. The Do's explanation does not refer to the prediction; the line above it does, by its number.
- The cooler before the prediction first showed 1 row's temperature and pressure; the shared Stage check (D5) caught it. It now shows no readings.
- Opening picture: "sealed: no air gets in" stands on two lines, clear of the window on a 360 px phone, and the objects and labels carry data-obj and data-by for the coming layout check.
- copy.md now lists every reply of the Do. Before, it had only the task text.

## Panel round 1 (Sonnet, c1a1eef): fixes (2026-12-23)

- 61 findings: every row has a status in panel.md. The larger changes: the Do's goal is the most air in each cubic metre, with no claim about compressor size; steps 1 and 3 no longer give step 8 away; the story ends at step 10; the algebra of step 12 is on the picture; the last picture is the bag and the two cubic metres.
- New: optional exam depth, skill t3.exam, two problem types (a chemical works' compressor, an engine compressor on test). It is not part of mastery. γ is drawn near its real value (Shomate equations of the NIST WebBook, test/referee.mjs). R cancels out of the power, so the density is asked as well: without it a wrong R would not show.
- "Divide by 1,000, not by cp" is not a named mistake in the total temperature: cp is close to 1,000, so it gives the right number.
- Tolerance of t3.gamma:2 and t3.meancp:2 is 0.7 %. Working to 3 figures needs at most 0.53 % and 0.65 % of it.

## Referee, second report (49f30c6): 0 High, 2 Medium, 11 Low, all fixed

- The test bed's air has the room's total pressure, 96 to 101 kPa; the static pressure follows from the speed. Four more slips have their own message. Every number drawn is rounded, so none prints as 0.10500000000000001.

## Panel round 2 (Opus, 771dcfc): 0 Blocker, 2 High, 27 Medium, 24 Low

- Every row has a status in panel.md. New: 2 or 3 stories for each type of problem, so the worked example, the guided problem and the one on your own never tell the same story twice running (`tell` in skills.js counts finished problems). A third exam problem uses an enthalpy table and a heat loss. The table is the course’s engine model (knowledge-tree/src/physics-model.js), within 0.05 % of the climb of the cp table; the average of the two end cps gives a rise 0.6 to 0.9 % higher, so the answer is accepted within 1.6 % (with 3-figure working too). The Do shows the density of the printed temperature and pressure, so the model and the hand check agree to the last digit; what is accepted is as wide as before, and 2.430 and 2.431 both pass.
- For the referee: t3.exam:2 and its table HAIR; burnt gas in t3.gamma:0 and :1 (cp from BURNT at the temperature given, 900 to 1,700 K; R is JetRef’s 287.05 for air and burnt gas; γ is worked out from the two); t3.meancp draws only even sums, so the mean is a whole number; t3.state:4 has three steps now; the Do's densities (row 5: 2.430, was 2.431).
- Referee 3 (a471018): 0 High, 1 Medium, 6 Low, all fixed. The second story of the cold tyre stays at one height; the power station’s turbine is its first stages; one cold cp has its own message; in the enthalpy problem, two slips together no longer cancel (3,000 draws, none accepted).
- Steps 6 and 11 are redrawn for 360x640: fewer rows of text, no label on an arrow or a heat mark. The dashed line of step 6 is named in "Explain again" and in the picture's description.

### Open when this session ended (23 Dec, 10:00)

- Not run on the last version: test/routes.mjs (7 to 12 min; run it first), ids, do, labels, loop, home, cues, and every shared test. No full gate since round 2.
- Then: the referee's short recheck, merge main ab2b08e, mark rows 5 and 48 as solved on main after a look, the gate once. Keep "one" for t3.state:1.
- shared-seq.sh does not yet run links.mjs, contrast.mjs and unfinished.mjs (new in ab2b08e).
- Traps: after a submit in the Do, the unit page's shell scrolls to the box's own message (unit.js), so a message elsewhere must be scrolled to in a setTimeout. The Do's end card pushes the explanation down: stage.mjs wants its top at least 60 px above the window's foot at 390. A single R for burnt gas needs temperatures in steps of 1 K, or check.mjs reports repeated problems. In the enthalpy problem, a wider tolerance leaves fewer exit temperatures (35 temperature pairs now).

### After the board opened (23 Dec, from 12:37)

- test/routes.mjs: 5,069,757 checks, 0 failures. Its loader is about four times faster: the scripts run in the process's own context and one number formatter is kept for each setting. With a fixed random seed the old and the new loader print the same 32 lines.
- Steps 5 and 6 looked at again at 360x640, merged with bef615d: clear, no label on a line or an arrow.
- Rows 5 and 48 of panel round 2 are solved by #85, looked at in the browser.
- Open until the new Watch layout for phones is merged here, then look again: at 360x640 a line runs through "288 K" in step 14, and the curve touches the "0" of "cp axis does not start at 0" in step 15. Not redrawn, because that layout changes the picture's size.

### Full run (23 Dec, evening)

- Main merged twice (b2c9f503, then 1054122b with shared update 7).
- layout.mjs L11 failed: on short phones the answer boxes of steps 7, 8, 9, 13 and 15 were out of view. The story line now moves below the answer box (t2's pattern, pics/common.js), and the given numbers of steps 9 and 15 are chips. Step 15 asks for "3 figures" inside the empty box. New wording for the wording review: the questions of steps 9 and 15.
- Still open at 360x640, step 15, while the question is open: the curve touches the "0" of "cp axis does not start at 0". Look again when shared update 8 gives the picture more room.

### Fixes from the three reviews (23 Dec, night)

- Fourth referee check (a77127ed): 0 High, 0 Medium, 1 Low, nothing to change. The heat loss in the enthalpy problem is larger than in a real engine, so that it counts.
- Design (7, 7, 7, 8, 8; not scored again): the Do's picture shows the density under the right-hand box once it is open, and both temperatures with one decimal. Formulas in the pictures have one lettering and "/", like the board. There is room above the Do's readings. "on the ground" is clear of the bag.
- Wording: 17 of 18 rows changed. Step 10 no longer speaks about the engine's own share, so its fourth bar is gone too; "Explain again" has it in full. Step 4 is shorter: that nothing hits in empty space moved to "Explain again".
- Waiting for shared update 8: "Keep full precision, or at least 4 figures, until the last step." leaves the questions once the line under the answer box says it (skills.js KEEP, the Do's first hand step, test/routes.mjs (d)). Then look at step 15 at 360x640 again (shared row 92).
- test/do.mjs: the pass message has new words; the rule √T ÷ p is now looked for under "Read more".

### Independent review of ac3e7c57: F1 to F4 (23 Dec, night)

- F1: the note "Mean cp, three ways" now teaches how to find h between two rows, and the first line of the enthalpy problem's solution gives the share, then the step. The note's example is 740 K, not the review's 735 K: 735 K can be drawn as an exit temperature (14 to 17 or 33 to 36 K above a row), 740 K cannot.
- F2: the last step of the tank in the sun names its rule before the numbers. F3: "insulated" for the two casings. F4: "2 rows also give the smallest compressor inlet".
- test/do.mjs looks for F4's new words. No number, answer, tolerance or named mistake changed. copy.md is made again.

## Kit change requests

1. JetRef has no booster-exit (station 25) entries. The Do's 378 K and 233 kPa are typed in calc.js as assumptions and refereed against the model.
2. check.mjs's MODEL has no cruise entries, so the unit referees its numbers in test/referee.mjs.
3. JetPractice.design() words its slider and prediction for a speed; this unit runs its own flow, like t1 and t2.
4. The module page 02 says air at 40 bar and 900 K is within about 1 % of the gas law. Published values give about 1.3 to 1.5 %.
5. t1's skills have no link back to their lesson (`back` in t1/skills.js). The check's end screen promises one (#30). The conductor fixes it in the shared code.
6. Panel #1, #35: finished guided problems leave the circles empty. A learner who had finished six problems saw 0 of 6 mastered. Wanted: a count that moves with every finished problem.
7. Panel #7, the tester's words: "Start the unit opens a Review of a km/h conversion and a turbocharger work sum before any story, and I could not do the second one; the crisp bag hook is lost at once". Wanted: "Open on Watch for first-time learners, or offer 'Story first' beside the check".
8. Shared causes, checked in the code: captions show 2 to 4 lines on phones (unit.css, --capl; #15, #20, #32); 2-figure answers must be typed again (LP.fewFigures; #12) while 300 for 298.8 counts as 3 figures (#39); the pinned answer row covers the question (#16); no h3 for skill, problem or Watch question (#21); units are printed beside every box (#23); "right on a later try" also for a problem opened with the worked solution (practice.js, check; #29); opening pictures loop with no pause button (#47); the step number's colour (unit.css, .u-seg a .n; #48).

9. Panel round 2, not ours, by row: story route from the first screen (#2); missing link to t1 (#5, #48); caption height on phones and at 200 % zoom (#8, #43); skill, method and problem as headings, and focus on them (#11); a pause button, or one loop only, for the opening picture (#12, #30); focus under the sticky bar after a wrong choice (#13); exam depth is narrow beside a wide picture (#19); try a skill without the guided round (#21); a count beside the circles that moves (#26, see 6); "Done for today" on the mastered card (#31); the calculator's equals key on phones (#34); 0.38 for 0.380 (#35, #51); the sense check after the Next button (#44).
10. Panel #18: after a guess that missed, the player says "Here is what actually happens" and does not show the choice's own `whyNot` (player.js, guess). Here `why` now answers all three guesses.
11. Panel #36: "From now on you work on your own" is followed by a guided problem of a new type (practice.js, the note after a clean guided answer).
12. Panel #42, #49, #52: "keep full precision until the last step" is in practice.js. Ours, and fixed: our line said "Keep 4 figures in every step"; it now says "Keep full precision, or at least 4 figures, until the last step".
13. The review page needs t3's Practise link (docs/lessons/review/index.html, `units:`) when t3 is registered: kit/course/test.js fails without it.

## Player update (not built here)

- Merged at 2068ef4. The formula keys now come from the question, and the Do's hand steps use the player's reminder for too few figures instead of our own.
- A miss caused by early rounding has no message of its own in Practise. Every taught route passes with 3 figures on the way (test/routes.mjs), so no "Keep 4 figures" trap was needed.

## Not verified

- Textbook chapter numbers (Çengel, Boles & Kanoğlu): not confirmed, so the page names headings only.
- Bottle, tank and airship sizes are typical values, not taken from one source.

## 28 December 2026: opening, missions, a question first, 3D

- Added: the Phoenix opening, eight missions, three right answers to finish one, the question before step 11, the glass box at steps 6, 10 and 11. Every step, problem, skill and stored progress stays.
- A second reader found that a lid freed after a locked warm-up stayed still, though the warmer air would push it up at once. Now changing the lid brings new air. "The two cancel" was said when only one thing had changed; a slider beside a place took its name but not its numbers; "flights are cancelled" sounded like all flights. All repaired.
- Found by the tests and repaired: at 390 to 430 px a long part name ("Builds the control computer") lay on the heading of Practise. It takes two lines now.
- Found by looking at every reply on phones and repaired: at 390x664 and 360x640 the replies of step 3 (a wrong guess, an old fault) and step 7 (the right answer) ended below the screen. Both are shorter. Step 7's "V is gone" stands under "Explain again". test/visitor.mjs looked at every reply to a first answer. The reviewer found what it could not see: after two wrong taps in one visit the page joins the last reply and the whole "why", and at steps 8 and 11 that ended up to 142 px below the screen (step 8 on main too). Those replies are shorter now, and the test also misses twice in one visit, in both orders: 54 replies. It failed on the old words at exactly the reviewer's six places.
- Also repaired: on a phone on its side the opening's words stood white on orange sky (contrast 1.8) and have a dark panel now; the opening's card gave away what a cooler does to air. test/box3d.mjs now also sees the picture jump, not only the readings.
- The gate found that the board of step 11 went back to "1 kg, 1 degree" after the right tap. It now shows cp − cv = R at once and then builds up with the voice. Below 380 px the 3D button has no icon, so it stays off the chapter's name and the formula.
- In the Do, the last question stood about 800 px below the reply that leads to it, with nothing pointing there. It now stands right under that reply, beside the slider it asks for. test/do.mjs checks it (9 of 9 predictions failed before). All other messages of the Do were measured at 390x664 and 360x640: each can be read whole.
- test/short.mjs: one planted fault was caught only by chance (about 15 times in 16). It is certain now; the check itself is unchanged.
- test/open.mjs: the planted clock fault went unseen when the first frame after Play came more than 40 ms late (8 of 8 with a frame held back 80 ms). The frames now say 400 ms, and it is seen 8 of 8. The check itself is unchanged.
- skills.js: only the choice of the next problem type asks the running mission first. Without missions (review page, other lessons) it works as before.

### The time: about 70 minutes

Counted the way f1's, f2's, f3's and t1's were: every part once, with three right answers for each skill.

| Part | Counted | Minutes |
|---|---|---|
| Check | 2 questions | 4 |
| Watch | 4 min to listen, 7 questions | 15 |
| Practise | 6 skills × 3 right answers = 18 problems, about 2½ min each | 45 |
| Do | a prediction, the live model, one cooler by hand | 8 |

- Together 72, said as "about 70". It is an estimate: nobody has been timed on t3. 2½ minutes a problem is an assumption, longer than the 2 minutes of f3 and t1, because most of these problems have two or three steps with units to change.
- The page said 90 before, for mastering all six skills. **Not counted:** the opening (half a minute), the glass box, practising until it sticks, and exam depth (30 min, optional).

## The recorded voice (28 December 2026)

- Hope speaks the opening (28.5 s) and the 16 Watch lines (211.9 s): 22 kbps, 862 kB, page 1.87 MB. `voice.js` and `fun/open-voice.js` are written by a script that refuses a caption whose words are not the recorded ones. Do not run `build-voice.mjs` on this unit: it would record another voice.
- Captions follow the recording, with figures and short forms on the screen. The opening's times and moves are the recording's: each thing on the drawing comes with its spoken word, and a visitor without sound sees it at the same pace.
- Replies, hints and "Explain again" are text only; step 11's prompt has its clip of silence. Without the two files the lesson is whole, with the browser's voice.
- `test/visitor.mjs` looks at every reply at 375x667 too, after one and after two wrong answers.
