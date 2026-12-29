# m4 persona panel

Written by `node tools/panel.mjs --unit m4` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-29 · model: opus · prompt hash: `07ce9fc0f358` · cost this run: $25.59
- Panel: P1 P2 P4 P5 P6 P8 P10, and the learning gate (novice: P1, cold)
- Page: built, modules/05-turbomachinery/units/m4.html (8ac60ba8e12e)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Watch step 9 | The first algebra in the lesson asks for a full symbolic derivation in one go (T₄ at surge ÷ T₄ now from PR, w, PRs, ws); the now = surge equation is only in a hint, so a rusty learner is likely to give up here | Show the rule written for both points on the board and ask for one small move first (for example the root of the ratio), then the squared formula |
| 2 | High | P4 | Watch step 5 and Practise skill 5 (m4.derive) | The choked-nozzle rule is labelled as the working line ("PR = k w √(T4/T25): the working line"), but it gives one line per T₄/T₂₅ and also holds off the working line, as step 8 uses it; the turbine-compressor power balance is never named as the second condition | Say that choking gives a line for each temperature ratio and that the steady power balance picks the point on it; reword the skill 5 solution line |
| 3 | High | P6 | Practise, all five missions | A mission finishes with no unaided answer: number skills run worked, guided, guided even when every answer is clean, the worked example's printed last line counts as 1 of 3, and the formula skill always shows the first step; the home page then says "ESN 011 is running" and "You can find a surge margin" beside "0 of 5 skills mastered" | Make the third answer of each mission on your own, do not count the worked example, and keep "You can" for unaided success |
| 4 | High | P6 | Watch step 5 and Review | The choked-nozzle rule PR ÷ (w√(T₄/T₂₅)) = fixed carries three skills and the Do but is asserted without a reason, Review never checks choked flow, and "Explain again" points to "unit t2's nozzle" although t2's lesson has no choked nozzle | Build the rule in one short step from flow through a choked nozzle going with P ÷ √T, and correct the cross-reference |
| 5 | High | P10 | Watch step 11 | Surge is described as a bang and flames, and Explain again says "One surge seldom does great harm", but nothing says to report it, check engine data or inspect the engine; no borescope, inspection or EGT anywhere in the unit | Add one or two spoken lines: every surge is reported, and the engine is inspected as its manual says, often by borescope, for damaged blades and an overheated turbine |
| 6 | High | novice | Watch step 9 | A typed formula for the temperature ratio is asked with no worked rearrangement before it; I missed it, and hint 2 gives nearly the full answer, so I copied it | Show the rearrangement with numbers line by line first, or offer it as guided steps |
| 7 | Medium | P1 | Watch step 5 | Choked nozzles, the key idea, get one sentence and then a four-symbol formula; when stepping with ›, Explain again refers to "The sum on the board" but the board shows only letters, and the long text sits in a three-line scroll box | Show the worked sum on the board whenever Explain again is open, and define choked in the main caption with a simple picture |
| 8 | Medium | P1 | Review question 1 | The first action after the exciting opening is a cold multi-step efficiency problem with exponent 3.5 and no formula; I got only 1 of 3 right first time | Start with an easier recall question or show the formula, and offer a visible "Skip to Watch" button inside Review |
| 9 | Medium | P1 | Practise mission 4 (How hot before surge) | Nine lines of prose repeat the numbers shown again in six chips, and the answer box is cut off at the bottom at 1280×800 | Shorten the prose to the situation and the question, leave the numbers to the chips, and keep the answer box fully in view |
| 10 | Medium | P1 | Do end card and home page | Right after passing the Do it says "Still to master in Practise: 5 of 5 skills", and home shows 3 of 7 parts built beside 0 of 5 skills mastered, so a win reads as a failure | Lead with parts built and the next mission by name, and show mastery as a later, optional layer |
| 11 | Medium | P2 | Practise, m4.line (mission 3, third problem) | On a 390x844 phone the problem has eight givens and six answer boxes; the first screen is all text with no answer box visible, and an impatient learner stops here (p14.png) | Keep the measured-flow type out of the first mission, or show the givens as a compact two-column table and drop the repeated prose |
| 12 | Medium | P2 | Practise, guided problems (seen in m4.margin) | Typing the correct final answer 18.5 in the first box gives "That is the right answer to the last step. Type this step's own result here", so a learner who has solved it must still fill three boxes | Accept a right final answer in a guided problem and mark the remaining steps as done |
| 13 | Medium | P2 | Practise, m4.derive, bleed variant | The question opens "As before, but a bleed valve takes the share b" although the earlier surge question was never shown in this mission (p21.png) | Make it stand alone: say the nozzles are choked, more fuel comes and the shaft has not sped up yet |
| 14 | Medium | P2 | Do, hand steps 2 and 3 | The values PR, w, PRs, ws and the gas temperature scroll out of view when the T4 box appears, and the picture above does not show them (d03.png) | Print the now and surge values beside the two points on the picture, or repeat them above each box |
| 15 | Medium | P2 | Do, end card | After all five missions and the design task, "ESN 011 is running!" appears with "Still to master in Practise: 5 of 5 skills", which reads as no progress (d12.png) | Lead with what is finished, such as 7 of 7 missions, then offer mastery as an extra with the clean answers still needed |
| 16 | Medium | P4 | Watch steps 12 and 14, learning outcomes, Do and mission text | "Start a worn engine" and "quickest start" describe an acceleration from 30 % thrust; to an engineer a start means cranking and light-off | Use "acceleration" or "speed up" everywhere, for example "You can accelerate a worn engine, quickly and safely" |
| 17 | Medium | P4 | Practise skill 4 (m4.fuel) | Answers such as 2,010 K and 1,998 K appear with no comment; 259 of 1,000 generated problems exceed the 1,873 K limit used in the unit, where the turbine limit would probably come first | Cap the generated answers near the limit, or add a sense check saying the turbine limit now comes before surge |
| 18 | Medium | P4 | Watch step 12 and Do, What we assume | All bleed is taken behind the compressor at full work cost; handling bleed on real engines is often taken part-way along, costing less work and relieving the front stages, and the page does not say so | Add one sentence to Explain again and to What we assume |
| 19 | Medium | P4 | Practise skill 1 (m4.corr) sense checks | Fixed notes can contradict the answer: 550 kg/s at 256 K and 98 kPa corrects to 536, yet the note says hot or thin air makes the measured flow smaller than the corrected one; the measured-flow and high-pressure compressor notes have similar cases | Choose the note from the computed result, or limit the temperature and pressure ranges |
| 20 | Medium | P5 | Do, hand steps 2 and 3 | At 200% zoom the given numbers (PR, w, PRs, ws, 1,317 K) stand once in a paragraph and are off screen when the T₄ boxes are answered; the picture does not show them either (43-do3.png) | Repeat the givens as chips beside each hand step, as Practise does, or print them in the picture |
| 21 | Medium | P5 | Do, hand steps 2 and 3 | Both inputs have the same accessible name "T₄ at surge =", without "bleed shut", "8 % bleed" or the unit K; the surge margin box also leaves out its unit | Name them in full, for example "T₄ at surge with 8 % bleed, in K", or link the step heading and the unit with aria-labelledby |
| 22 | Medium | P5 | Do, gas and bleed sliders | Each arrow press changes the slider's aria-valuetext, a live output and the live picture caption, so the same long result is queued more than once for every press | Set aria-live="off" on the outputs and on the stage caption while a slider is in use; keep the slider's value text and the one delayed summary |
| 23 | Medium | P5 | Practise, m4.corr, measured flow from corrected flow | At 257 K and 98 kPa the right answer (712 kg/s) is larger than the corrected flow (695 kg/s), but the sense check says "Thin air means fewer kilograms for the same point on the map"; about 5% of the T and P range does this, and the fan problem's fixed sentence has the same gap | Choose the sense sentence from the result, or draw only values where the measured flow is smaller |
| 24 | Medium | P5 | Watch step 4 and formulas | W (measured) and w (corrected) differ only by case; the italic w on the board looks like a capital at "w = 37.2 kg/s" (17-w4right.png), and a screen reader usually says both the same way | Use a distinct symbol such as Wc for corrected flow, or write "corrected flow" on the board and in its text alternative |
| 25 | Medium | P6 | Practise, order of types in missions | Every problem in a mission is a new type (flow multiplies by the root, speed divides by it, then the reverse rule), so support never fades on one structure | Use the same type for worked and guided, then change the type once the learner is secure |
| 26 | Medium | P6 | Watch steps 5 and 12 | When stepping with the next button and the voice off, the worked number line never appears; "Explain again" says "The sum on the board, step by step" but the board shows only the general rule | Show the worked number line as the resting state of the board |
| 27 | Medium | P6 | Watch step 9 | The answer box placeholder "e.g. (… ÷ …)^2" gives away the squaring, the main idea of the derivation and the target of its first trap | Use a neutral placeholder such as "type a formula" |
| 28 | Medium | P6 | Unit home and Watch step 2 | The home text says "the air in the compressor turns back with a bang", so the guess "What gives up first?" is already answered | Remove the cause from the home text, for example "Too much fuel, too soon, and something gives up" |
| 29 | Medium | P6 | Watch step 12 and the Do's last question | The stem says bleed moves surge away or gives more margin, and a distractor says "closer to surge", so it can be ruled out by reading alone | Replace it with a plausible belief, such as bleed cools the gas or the valve cannot stay open at high speed |
| 30 | Medium | P6 | Do | The exit task says correct a measured flow and place the point, but the Do gives the corrected flow and draws the point, and the best design can be found by nudging sliders and following the replies | Start from measured W, T and P, let the learner place the point, and ask for a calculated bleed estimate before the sliders open |
| 31 | Medium | P6 | Practise, conceptual questions | The brief says the wrong belief "a faster shaft moves the point first" is asked again in Practise, but there it is only an unused shaft speed in a calculation, so it can be missed and still marked right | Add a short "which way does the point move, and why" item to the fuel mission |
| 32 | Medium | P6 | Practise intro | "Part 5 is exam depth: it is extra" stands above a list whose skill 5 is the required derivation skill, so a learner may skip it as optional | Write "The section Exam depth is extra; all five skills here count" |
| 33 | Medium | P6 | Watch step 4 | The narration explains the correction by "air is thinner", which suggests the plain temperature ratio, and the slip message only says "Take the square root"; the speed-of-sound reason is only in "Explain again" | Put one sentence on the speed of sound and √T in the main narration and in the slip message |
| 34 | Medium | P8 | Watch steps 1 and 10, Do closing note | Step 1 asks "how much fuel is too much?" but the unit answers only with a gas temperature (1,653 K); no fuel flow or fuel-air ratio appears, and the closing note's fuel table is not linked to that number | After step 10 convert the T4 limit into an approximate fuel flow or fuel-air ratio and show it as one point on the acceleration schedule |
| 35 | Medium | P8 | Watch step 5 | "So in steady running, they tie the pressure ratio to the flow" suggests choking applies only in steady running, yet step 9 uses the same rule in the transient; the power balance that defines the working line is missing here | Say the nozzle rule always holds while choked, and that the working line is where turbine power also equals compressor power |
| 36 | Medium | P8 | Watch step 9 and Do assumptions | T25 is held because the fan speed has not changed, but the HP compressor flow falls about 4 % towards surge, which throttles the booster; this and the booster's own surge risk are not mentioned | Add one sentence to Explain again and to What we assume: the booster feels the lower flow too and has its own surge line, left out here |
| 37 | Medium | P10 | Watch step 13 and Do | The link to shop work (clean, sharp blades and tight tip gaps keep the surge line high) is only in Explain again and in a closed fold after the Do; the worn engine has no named cause | Say it in the main narration, and name the wear in the Do brief: eroded blades, rubbed tips, dirt |
| 38 | Medium | P10 | Watch steps 1, 10 and 12 | Shop and flight-deck words are missing: shaft speed is never called N2, T4 is never tied to EGT, bleed valves and front vanes never get the names VBV and VSV | Add each trade name once beside the plain word, and in the symbols list |
| 39 | Medium | P10 | Practise skill 1, fan problem | Fan at 256 K and 97.5 kPa: measured 260 kg/s, corrected 254.7 kg/s, but the sense check says "Hot or thin air makes the measured flow smaller than the corrected one", the opposite of this result | Choose the sense check from the drawn numbers, with a separate line for cold air |
| 40 | Medium | P10 | Watch step 9 | The learner must type ((PRs/PR)*(w/ws))^2 before seeing the rule worked once with numbers; a non-mathematical practitioner is likely to stop here | Work one numeric case first, or offer a choice of three formulas before the typing |
| 41 | Medium | novice | Watch steps 6 and 10, and the Do | The same engine surges at 12.54 and then its speed line ends at 11.83 (12.10 and 11.42 in the Do), with no plain on-screen reason | Show both points on one map with the labels same flow and same shaft speed |
| 42 | Medium | novice | Watch step 5 | PR, w, T4 and T25 appear in a formula without being named on the main screen; the names are behind links | Label each symbol in words beside the formula |
| 43 | Medium | novice | Do, end screen | After all five missions and a passed design task it says Still to master in Practise: 5 of 5 skills, and Practise has no tick | Lead with what is finished, tick the missions, and present mastery as an optional next goal |
| 44 | Medium | novice | Practise mission 3, third question | Eight data chips and six steps in a narrow column beside a mostly empty picture; overload for a short attention span | Split it in two, or use the wide layout and show fewer data at a time |
| 45 | Medium | novice | Practise intro and end of mission 4 | The intro says Mission 4 leads to the Do and Part 5 is extra, but the button after mission 4 goes to mission 5, so I could not tell whether mission 5 is optional | Offer a Go to the Do button after mission 4 and say clearly whether mission 5 is optional |
| 46 | Low | P1 | Home page and Watch step 2 | The home text says the air in the compressor turns back with a bang, which gives away the answer to the guess in step 2 | Say only that something gives up with a bang, and keep what it is for the guess |
| 47 | Low | P1 | Practise intro | "Part 5 is exam depth: it is extra" stands beside five numbered missions, so mission 5 (Derive) looks optional | Write "Exam depth, after the Do, is extra" without the number |
| 48 | Low | P1 | Do hand step 2 reply | "So surge comes first: the gas may have 1,873 K" reads as permission to go to 1,873 K | Write "Surge comes at 1,540 K, before the turbine's limit of 1,873 K" |
| 49 | Low | P2 | Watch, step 4 | The italic w and W look alike at phone size, so the solved board reads like W = 37.2 kg/s although W is the measured flow (w04c.png) | Write the words corrected flow on the solved board, or use a clearly different symbol |
| 50 | Low | P2 | Watch, step 5, Explain again | When stepping through without Play, the text says "The sum on the board, step by step" but the board shows only the general rule (w05again.png) | Show the worked sum on the board whenever the step is paused or Explain again is open |
| 51 | Low | P2 | Practise, ratio steps in m4.corr and m4.fuel | The label says 4 decimals, but the reply to a rounded value says it needs 3 decimal places, and 1.094 is accepted | Use the same number of decimals in the label and the reply |
| 52 | Low | P2 | Review, check 2 | The intro promises a turbine that drives a compressor, but the question drawn was a test-cell air heater | Limit this check to the turbine type, or describe it as power, mass flow and temperature rise |
| 53 | Low | P4 | Practise skill 2 (m4.margin), fan type | A fan margin of 8.5 % is followed by "even a small gap is a useful margin", while the Watch quotes a NASA fan that needs 14 % of its 22 % | Raise the fan margin range or reword the note |
| 54 | Low | P4 | Do map and Practise sketches | The axes carry no labels, although reading a compressor map is the skill being taught | Label them corrected flow and pressure ratio |
| 55 | Low | P4 | Practise skill 5, bleed formula | The problem opens "As before, but a bleed valve…" although problem types are mixed, so the problem before it can be a different one | Make the problem text stand on its own |
| 56 | Low | P5 | Watch step 8 | The reply "Right. Up the line…" is in its live region for only about 20 ms before the step replays and empties it, so a screen reader may never say it (seen in the page, not tested with a real screen reader) | Announce the reply again after the replay, or move focus to the reply |
| 57 | Low | P5 | Watch steps 8, 11 and 13 | Without WebGL the 3D button never appears and nothing explains why, although the Watch intro promises "In 3D, you push the engine over the edge yourself" | Show a short note with a text or 2D alternative when 3D is not available |
| 58 | Low | P5 | Do, slider controls | Tab order does not match the layout: focus goes to −50 and −10 below the slider, up to the slider, then down again to +10 and +50 | Put the slider first in the page order, then the four step buttons |
| 59 | Low | P5 | Calculator at 200% zoom | The open keypad fills the screen and hides the question; the buttons that insert the given values come after the whole keypad in tab order (06-calc.png) | Put the given-value buttons directly under the calculator's input |
| 60 | Low | P5 | Watch, chapter label on the picture | "Chapter 2 of 4 · Read the map" is 14 px text at 50% opacity on dark blue; I estimate its contrast at about 4:1, below the 4.5:1 target | Raise the label's opacity to at least 70% |
| 61 | Low | P6 | Practise skill 2, guided "highest pressure ratio" | The step label "1 + margin" gives away the idea that the surge × (1 − margin) trap is meant to test | Use a neutral label such as "Surge ÷ working" |
| 62 | Low | P6 | Do, hand steps | Typing 10.5 (14 − 3.5) gets only the general method although the derive skill names this slip, and 1,424 K (not squared) gets a combined message | Add named replies for both slips |
| 63 | Low | P6 | Practise skill 1, sense check | After a problem with air at 252 K the note says "Hot or thin air makes the measured flow smaller", although this air was cold and its temperature worked the other way | Choose the note from the drawn temperature and pressure |
| 64 | Low | P6 | Exam depth, Greitzer's B | The skill is titled "stall or surge?" but the problem only asks for B, and the sense check gives the verdict | Ask for the verdict as a second short choice |
| 65 | Low | P8 | Watch step 6, Explain again | "At take-off, this map leaves 20 %. So the reserve is smaller at low power" draws a general conclusion from two margins the author chose | Say "on this map" for the conclusion, or cite a source for the general trend |
| 66 | Low | P8 | Watch step 4 and unit page | ESN 011's 47.76 kg/s is never placed in the whole engine; no bypass ratio, fan flow or fan power is given | Add one line giving the core flow as a share of total flow, with the bypass ratio |
| 67 | Low | P8 | Watch steps 1 and 14, Do closing note | The start is 30 % thrust rather than idle without a reason, and acceleration time is left to "another lesson" with no name or link | Say why 30 % was chosen and link the lesson on rotor acceleration and the chapter on engine control |
| 68 | Low | P10 | Review question 2 | The Review promises a turbine that drives a compressor, but the question drawn was a test-cell air heater | Limit this check to the turbine and compressor variant, or change the label |
| 69 | Low | P10 | Do, second hand step | The reply "So surge comes first: the gas may have 1,873 K" reads as if 1,873 K were allowed | Write: the compressor surges at 1,540 K, long before the gas reaches its own limit of 1,873 K |
| 70 | Low | P10 | Do, live map | The map in the Do has no names on its axes | Label them corrected flow and pressure ratio, as in the Watch |
| 71 | Low | novice | Review question 3 | I used the formula from question 1 (efficiency on the temperature rise), which is the wrong method here, and 1.41 was marked right | Choose numbers that separate the two methods, or note the difference in the feedback |
| 72 | Low | novice | Review intro | It promises a turbine that drives a compressor, but question 2 is about a hair dryer | Make the intro match the question |
| 73 | Low | novice | Practise mission 2, guided question | The page shows 12.27 − 11.16 = 1.1131, which does not add up as displayed | Show 11.157 or round the gap to 1.11 |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, work to pressure ratio \| wrong \| 1.10, just divided the two temperatures
  - Review 2, hair dryer power \| right \| 1.97 kW
  - Review 3, stage pressure ratio \| right \| 1.41, reached with the formula from question 1
  - Watch step 2, guess what gives up first \| right \| the air in the compressor turns back
  - Watch step 4, corrected flow \| right \| 37.2 kg/s
  - Watch step 6, surge margin \| right \| 14 %
  - Watch step 8, where the point goes \| wrong \| nowhere, until the shaft speeds up
  - Watch step 9, temperature ratio formula \| wrong \| (PRs/PR)^2, left out the flow
  - Watch step 10, gas temperature at surge \| right \| 1653 K
  - Watch step 12, why not leave bleed open \| right \| the air was squeezed with work and does no work in the turbine
  - Mission 1, corrected flow, worked example \| right \| 1331 kg/s
  - Mission 1, corrected speed, guided \| right \| 1.1347 then 11280 rpm
  - Mission 1, measured flow from corrected, guided \| wrong \| 594 kg/s, corrected the flow again instead of going backwards
  - Mission 2, surge margin, worked example \| right \| 30.1 %
  - Mission 2, margin from two probes, guided \| right \| 9.95 %
  - Mission 2, highest pressure ratio, guided \| right \| 9.90
  - Mission 3, working line, worked example \| right \| 10.05
  - Mission 3, working line from temperatures, guided \| right \| 14.57
  - Mission 3, working line from measured flow, guided \| right \| 10.42
  - Mission 4, gas temperature at surge, worked example \| right \| 1794 K
  - Mission 4, how much hotter, guided \| right \| 384 K
  - Mission 4, surge with 8 % bleed, guided \| right \| 1987 K
  - Mission 5, highest PR formula \| right \| PRs/(1+M)
  - Mission 5, new pressure ratio formula \| right \| PR × (w2/w1) × √(t2/t1)
  - Mission 5, temperature at surge formula \| right \| T4 × ((PRs/PR) × (w/ws))^2
  - Do, prediction of best bleed \| right \| somewhere in between
  - Do, worn surge margin \| right \| 10.0 %
  - Do, gas temperature at surge, bleed shut \| right \| 1540 K
  - Do, gas temperature at surge, 8 % bleed \| right \| 1820 K
  - Do, can the gas reach 1873 K with 8 % bleed \| right \| no
  - Do, best design \| right \| 12 % bleed and 1870 K, found by trying the sliders
  - Do, why 13 % is worse \| right \| the gas can't get hotter, so the lost air only costs power
- Stuck points:
  - Review 1 \| I did not know the pressure ratio formula; I opened both hints and put the numbers into the formula in hint 2
  - Watch step 8 \| I thought the point waits for the shaft; the feedback said it can move along its speed line, and I got it on the second try
  - Watch step 9 \| I could not rearrange the rule; I opened both hints and copied the expression from hint 2
  - Mission 1, measured flow from corrected \| I used the rule forwards; the feedback told me to turn it round, and I got it on the second try

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 8 | 8 | 8 | complete | 1 | $3.62 | `864f99907a64` |
| P2 | 7 | 9 | 7 | 6 | 9 | complete | 1 | $3.55 | `3643acb33e65` |
| P4 | 8 | 8 | 8 | 7 | 7 | complete | 1 | $2.73 | `13e4c6792838` |
| P5 | 8 | 9 | 8 | 8 | 8 | complete | 1 | $3.88 | `a6ae3c6c9a84` |
| P6 | 8 | 8 | 8 | 7 | 7 | complete | 1 | $4.28 | `8e095b00a0ce` |
| P8 | 8 | 8 | 7 | 7 | 8 | complete | 1 | $2.49 | `4a256d4555d0` |
| P10 | 7 | 8 | 6 | 6 | 7 | complete | 1 | $2.21 | `31686f8176da` |
| novice | 6 | 8 | 7 | 6 | 8 | complete | 1 | $2.84 | `2726f65b608f` |
