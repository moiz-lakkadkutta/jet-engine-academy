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
| 1 | High | P1 | Watch step 9 | The first algebra in the lesson asks for a full symbolic derivation in one go (T₄ at surge ÷ T₄ now from PR, w, PRs, ws); the now = surge equation is only in a hint, so a rusty learner is likely to give up here | Show the rule written for both points on the board and ask for one small move first (for example the root of the ratio), then the squared formula **[fixed: the board shows the rule for both points before the learner types]** |
| 2 | High | P4 | Watch step 5 and Practise skill 5 (m4.derive) | The choked-nozzle rule is labelled as the working line ("PR = k w √(T4/T25): the working line"), but it gives one line per T₄/T₂₅ and also holds off the working line, as step 8 uses it; the turbine-compressor power balance is never named as the second condition | Say that choking gives a line for each temperature ratio and that the steady power balance picks the point on it; reword the skill 5 solution line **[fixed]** |
| 3 | High | P6 | Practise, all five missions | A mission finishes with no unaided answer: number skills run worked, guided, guided even when every answer is clean, the worked example's printed last line counts as 1 of 3, and the formula skill always shows the first step; the home page then says "ESN 011 is running" and "You can find a surge margin" beside "0 of 5 skills mastered" | Make the third answer of each mission on your own, do not count the worked example, and keep "You can" for unaided success **[left: the owner chose three right answers per mission, with help at first (short Practise); shared, row 52]** |
| 4 | High | P6 | Watch step 5 and Review | The choked-nozzle rule PR ÷ (w√(T₄/T₂₅)) = fixed carries three skills and the Do but is asserted without a reason, Review never checks choked flow, and "Explain again" points to "unit t2's nozzle" although t2's lesson has no choked nozzle | Build the rule in one short step from flow through a choked nozzle going with P ÷ √T, and correct the cross-reference **[fixed: the reason stands in "Explain again", the wrong reference is gone]** |
| 5 | High | P10 | Watch step 11 | Surge is described as a bang and flames, and Explain again says "One surge seldom does great harm", but nothing says to report it, check engine data or inspect the engine; no borescope, inspection or EGT anywhere in the unit | Add one or two spoken lines: every surge is reported, and the engine is inspected as its manual says, often by borescope, for damaged blades and an overheated turbine **[fixed]** |
| 6 | High | novice | Watch step 9 | A typed formula for the temperature ratio is asked with no worked rearrangement before it; I missed it, and hint 2 gives nearly the full answer, so I copied it | Show the rearrangement with numbers line by line first, or offer it as guided steps **[fixed, with row 1]** |
| 7 | Medium | P1 | Watch step 5 | Choked nozzles, the key idea, get one sentence and then a four-symbol formula; when stepping with ›, Explain again refers to "The sum on the board" but the board shows only letters, and the long text sits in a three-line scroll box | Show the worked sum on the board whenever Explain again is open, and define choked in the main caption with a simple picture **[fixed in part: the text has the example itself and no longer points to the board]** |
| 8 | Medium | P1 | Review question 1 | The first action after the exciting opening is a cold multi-step efficiency problem with exponent 3.5 and no formula; I got only 1 of 3 right first time | Start with an easier recall question or show the formula, and offer a visible "Skip to Watch" button inside Review **[shared: the Review’s problems come from m1, t1 and m3]** |
| 9 | Medium | P1 | Practise mission 4 (How hot before surge) | Nine lines of prose repeat the numbers shown again in six chips, and the answer box is cut off at the bottom at 1280×800 | Shorten the prose to the situation and the question, leave the numbers to the chips, and keep the answer box fully in view **[fixed in part: shorter text]** |
| 10 | Medium | P1 | Do end card and home page | Right after passing the Do it says "Still to master in Practise: 5 of 5 skills", and home shows 3 of 7 parts built beside 0 of 5 skills mastered, so a win reads as a failure | Lead with parts built and the next mission by name, and show mastery as a later, optional layer **[fixed]** |
| 11 | Medium | P2 | Practise, m4.line (mission 3, third problem) | On a 390x844 phone the problem has eight givens and six answer boxes; the first screen is all text with no answer box visible, and an impatient learner stops here (p14.png) | Keep the measured-flow type out of the first mission, or show the givens as a compact two-column table and drop the repeated prose **[fixed: this type is no longer in the mission]** |
| 12 | Medium | P2 | Practise, guided problems (seen in m4.margin) | Typing the correct final answer 18.5 in the first box gives "That is the right answer to the last step. Type this step's own result here", so a learner who has solved it must still fill three boxes | Accept a right final answer in a guided problem and mark the remaining steps as done **[shared: practice.js]** |
| 13 | Medium | P2 | Practise, m4.derive, bleed variant | The question opens "As before, but a bleed valve takes the share b" although the earlier surge question was never shown in this mission (p21.png) | Make it stand alone: say the nozzles are choked, more fuel comes and the shaft has not sped up yet **[fixed]** |
| 14 | Medium | P2 | Do, hand steps 2 and 3 | The values PR, w, PRs, ws and the gas temperature scroll out of view when the T4 box appears, and the picture above does not show them (d03.png) | Print the now and surge values beside the two points on the picture, or repeat them above each box **[fixed: the numbers stand above the box]** |
| 15 | Medium | P2 | Do, end card | After all five missions and the design task, "ESN 011 is running!" appears with "Still to master in Practise: 5 of 5 skills", which reads as no progress (d12.png) | Lead with what is finished, such as 7 of 7 missions, then offer mastery as an extra with the clean answers still needed **[fixed]** |
| 16 | Medium | P4 | Watch steps 12 and 14, learning outcomes, Do and mission text | "Start a worn engine" and "quickest start" describe an acceleration from 30 % thrust; to an engineer a start means cranking and light-off | Use "acceleration" or "speed up" everywhere, for example "You can accelerate a worn engine, quickly and safely" **[fixed]** |
| 17 | Medium | P4 | Practise skill 4 (m4.fuel) | Answers such as 2,010 K and 1,998 K appear with no comment; 259 of 1,000 generated problems exceed the 1,873 K limit used in the unit, where the turbine limit would probably come first | Cap the generated answers near the limit, or add a sense check saying the turbine limit now comes before surge **[fixed: no answer above 1,870 K]** |
| 18 | Medium | P4 | Watch step 12 and Do, What we assume | All bleed is taken behind the compressor at full work cost; handling bleed on real engines is often taken part-way along, costing less work and relieving the front stages, and the page does not say so | Add one sentence to Explain again and to What we assume **[fixed]** |
| 19 | Medium | P4 | Practise skill 1 (m4.corr) sense checks | Fixed notes can contradict the answer: 550 kg/s at 256 K and 98 kPa corrects to 536, yet the note says hot or thin air makes the measured flow smaller than the corrected one; the measured-flow and high-pressure compressor notes have similar cases | Choose the note from the computed result, or limit the temperature and pressure ranges **[fixed]** |
| 20 | Medium | P5 | Do, hand steps 2 and 3 | At 200% zoom the given numbers (PR, w, PRs, ws, 1,317 K) stand once in a paragraph and are off screen when the T₄ boxes are answered; the picture does not show them either (43-do3.png) | Repeat the givens as chips beside each hand step, as Practise does, or print them in the picture **[fixed]** |
| 21 | Medium | P5 | Do, hand steps 2 and 3 | Both inputs have the same accessible name "T₄ at surge =", without "bleed shut", "8 % bleed" or the unit K; the surge margin box also leaves out its unit | Name them in full, for example "T₄ at surge with 8 % bleed, in K", or link the step heading and the unit with aria-labelledby **[fixed]** |
| 22 | Medium | P5 | Do, gas and bleed sliders | Each arrow press changes the slider's aria-valuetext, a live output and the live picture caption, so the same long result is queued more than once for every press | Set aria-live="off" on the outputs and on the stage caption while a slider is in use; keep the slider's value text and the one delayed summary **[fixed in part: the outputs are silent; the stage caption is shared]** |
| 23 | Medium | P5 | Practise, m4.corr, measured flow from corrected flow | At 257 K and 98 kPa the right answer (712 kg/s) is larger than the corrected flow (695 kg/s), but the sense check says "Thin air means fewer kilograms for the same point on the map"; about 5% of the T and P range does this, and the fan problem's fixed sentence has the same gap | Choose the sense sentence from the result, or draw only values where the measured flow is smaller **[fixed]** |
| 24 | Medium | P5 | Watch step 4 and formulas | W (measured) and w (corrected) differ only by case; the italic w on the board looks like a capital at "w = 37.2 kg/s" (17-w4right.png), and a screen reader usually says both the same way | Use a distinct symbol such as Wc for corrected flow, or write "corrected flow" on the board and in its text alternative **[fixed in part: the solved board says "corrected flow"; the symbols stay, as the unit’s key and formulas use them]** |
| 25 | Medium | P6 | Practise, order of types in missions | Every problem in a mission is a new type (flow multiplies by the root, speed divides by it, then the reverse rule), so support never fades on one structure | Use the same type for worked and guided, then change the type once the learner is secure **[left: the order easy to harder is the short Practise’s, shared]** |
| 26 | Medium | P6 | Watch steps 5 and 12 | When stepping with the next button and the voice off, the worked number line never appears; "Explain again" says "The sum on the board, step by step" but the board shows only the general rule | Show the worked number line as the resting state of the board **[fixed, with row 7]** |
| 27 | Medium | P6 | Watch step 9 | The answer box placeholder "e.g. (… ÷ …)^2" gives away the squaring, the main idea of the derivation and the target of its first trap | Use a neutral placeholder such as "type a formula" **[fixed]** |
| 28 | Medium | P6 | Unit home and Watch step 2 | The home text says "the air in the compressor turns back with a bang", so the guess "What gives up first?" is already answered | Remove the cause from the home text, for example "Too much fuel, too soon, and something gives up" **[fixed]** |
| 29 | Medium | P6 | Watch step 12 and the Do's last question | The stem says bleed moves surge away or gives more margin, and a distractor says "closer to surge", so it can be ruled out by reading alone | Replace it with a plausible belief, such as bleed cools the gas or the valve cannot stay open at high speed **[fixed]** |
| 30 | Medium | P6 | Do | The exit task says correct a measured flow and place the point, but the Do gives the corrected flow and draws the point, and the best design can be found by nudging sliders and following the replies | Start from measured W, T and P, let the learner place the point, and ask for a calculated bleed estimate before the sliders open **[left: a new task, not a repair (LATER.md)]** |
| 31 | Medium | P6 | Practise, conceptual questions | The brief says the wrong belief "a faster shaft moves the point first" is asked again in Practise, but there it is only an unused shaft speed in a calculation, so it can be missed and still marked right | Add a short "which way does the point move, and why" item to the fuel mission **[left: a new kind of question (LATER.md)]** |
| 32 | Medium | P6 | Practise intro | "Part 5 is exam depth: it is extra" stands above a list whose skill 5 is the required derivation skill, so a learner may skip it as optional | Write "The section Exam depth is extra; all five skills here count" **[fixed]** |
| 33 | Medium | P6 | Watch step 4 | The narration explains the correction by "air is thinner", which suggests the plain temperature ratio, and the slip message only says "Take the square root"; the speed-of-sound reason is only in "Explain again" | Put one sentence on the speed of sound and √T in the main narration and in the slip message **[fixed in part: the reply to that slip gives the reason; the narration stays short]** |
| 34 | Medium | P8 | Watch steps 1 and 10, Do closing note | Step 1 asks "how much fuel is too much?" but the unit answers only with a gas temperature (1,653 K); no fuel flow or fuel-air ratio appears, and the closing note's fuel table is not linked to that number | After step 10 convert the T4 limit into an approximate fuel flow or fuel-air ratio and show it as one point on the acceleration schedule **[left: a fuel flow needs a burner sum, a lesson of its own (LATER.md)]** |
| 35 | Medium | P8 | Watch step 5 | "So in steady running, they tie the pressure ratio to the flow" suggests choking applies only in steady running, yet step 9 uses the same rule in the transient; the power balance that defines the working line is missing here | Say the nozzle rule always holds while choked, and that the working line is where turbine power also equals compressor power **[fixed]** |
| 36 | Medium | P8 | Watch step 9 and Do assumptions | T25 is held because the fan speed has not changed, but the HP compressor flow falls about 4 % towards surge, which throttles the booster; this and the booster's own surge risk are not mentioned | Add one sentence to Explain again and to What we assume: the booster feels the lower flow too and has its own surge line, left out here **[fixed]** |
| 37 | Medium | P10 | Watch step 13 and Do | The link to shop work (clean, sharp blades and tight tip gaps keep the surge line high) is only in Explain again and in a closed fold after the Do; the worn engine has no named cause | Say it in the main narration, and name the wear in the Do brief: eroded blades, rubbed tips, dirt **[fixed in part: the Do names the wear; step 13 already says that worn blades lower the line]** |
| 38 | Medium | P10 | Watch steps 1, 10 and 12 | Shop and flight-deck words are missing: shaft speed is never called N2, T4 is never tied to EGT, bleed valves and front vanes never get the names VBV and VSV | Add each trade name once beside the plain word, and in the symbols list **[fixed]** |
| 39 | Medium | P10 | Practise skill 1, fan problem | Fan at 256 K and 97.5 kPa: measured 260 kg/s, corrected 254.7 kg/s, but the sense check says "Hot or thin air makes the measured flow smaller than the corrected one", the opposite of this result | Choose the sense check from the drawn numbers, with a separate line for cold air **[fixed]** |
| 40 | Medium | P10 | Watch step 9 | The learner must type ((PRs/PR)*(w/ws))^2 before seeing the rule worked once with numbers; a non-mathematical practitioner is likely to stop here | Work one numeric case first, or offer a choice of three formulas before the typing **[fixed, with row 1]** |
| 41 | Medium | novice | Watch steps 6 and 10, and the Do | The same engine surges at 12.54 and then its speed line ends at 11.83 (12.10 and 11.42 in the Do), with no plain on-screen reason | Show both points on one map with the labels same flow and same shaft speed **[fixed: step 10’s "Explain again" says why the two numbers differ]** |
| 42 | Medium | novice | Watch step 5 | PR, w, T4 and T25 appear in a formula without being named on the main screen; the names are behind links | Label each symbol in words beside the formula **[left: "Explain again" names each symbol, and the key is one tap away]** |
| 43 | Medium | novice | Do, end screen | After all five missions and a passed design task it says Still to master in Practise: 5 of 5 skills, and Practise has no tick | Lead with what is finished, tick the missions, and present mastery as an optional next goal **[fixed]** |
| 44 | Medium | novice | Practise mission 3, third question | Eight data chips and six steps in a narrow column beside a mostly empty picture; overload for a short attention span | Split it in two, or use the wide layout and show fewer data at a time **[fixed, with row 11]** |
| 45 | Medium | novice | Practise intro and end of mission 4 | The intro says Mission 4 leads to the Do and Part 5 is extra, but the button after mission 4 goes to mission 5, so I could not tell whether mission 5 is optional | Offer a Go to the Do button after mission 4 and say clearly whether mission 5 is optional **[fixed]** |
| 46 | Low | P1 | Home page and Watch step 2 | The home text says the air in the compressor turns back with a bang, which gives away the answer to the guess in step 2 | Say only that something gives up with a bang, and keep what it is for the guess **[fixed]** |
| 47 | Low | P1 | Practise intro | "Part 5 is exam depth: it is extra" stands beside five numbered missions, so mission 5 (Derive) looks optional | Write "Exam depth, after the Do, is extra" without the number **[fixed]** |
| 48 | Low | P1 | Do hand step 2 reply | "So surge comes first: the gas may have 1,873 K" reads as permission to go to 1,873 K | Write "Surge comes at 1,540 K, before the turbine's limit of 1,873 K" **[fixed]** |
| 49 | Low | P2 | Watch, step 4 | The italic w and W look alike at phone size, so the solved board reads like W = 37.2 kg/s although W is the measured flow (w04c.png) | Write the words corrected flow on the solved board, or use a clearly different symbol **[fixed in part, with row 24]** |
| 50 | Low | P2 | Watch, step 5, Explain again | When stepping through without Play, the text says "The sum on the board, step by step" but the board shows only the general rule (w05again.png) | Show the worked sum on the board whenever the step is paused or Explain again is open **[fixed, with row 7]** |
| 51 | Low | P2 | Practise, ratio steps in m4.corr and m4.fuel | The label says 4 decimals, but the reply to a rounded value says it needs 3 decimal places, and 1.094 is accepted | Use the same number of decimals in the label and the reply **[shared: practice.js gives this reply]** |
| 52 | Low | P2 | Review, check 2 | The intro promises a turbine that drives a compressor, but the question drawn was a test-cell air heater | Limit this check to the turbine type, or describe it as power, mass flow and temperature rise **[fixed]** |
| 53 | Low | P4 | Practise skill 2 (m4.margin), fan type | A fan margin of 8.5 % is followed by "even a small gap is a useful margin", while the Watch quotes a NASA fan that needs 14 % of its 22 % | Raise the fan margin range or reword the note **[fixed]** |
| 54 | Low | P4 | Do map and Practise sketches | The axes carry no labels, although reading a compressor map is the skill being taught | Label them corrected flow and pressure ratio **[fixed]** |
| 55 | Low | P4 | Practise skill 5, bleed formula | The problem opens "As before, but a bleed valve…" although problem types are mixed, so the problem before it can be a different one | Make the problem text stand on its own **[fixed]** |
| 56 | Low | P5 | Watch step 8 | The reply "Right. Up the line…" is in its live region for only about 20 ms before the step replays and empties it, so a screen reader may never say it (seen in the page, not tested with a real screen reader) | Announce the reply again after the replay, or move focus to the reply **[shared: kit/fun/find.js and player.js]** |
| 57 | Low | P5 | Watch steps 8, 11 and 13 | Without WebGL the 3D button never appears and nothing explains why, although the Watch intro promises "In 3D, you push the engine over the edge yourself" | Show a short note with a text or 2D alternative when 3D is not available **[shared: kit/fun/view3d.js]** |
| 58 | Low | P5 | Do, slider controls | Tab order does not match the layout: focus goes to −50 and −10 below the slider, up to the slider, then down again to +10 and +50 | Put the slider first in the page order, then the four step buttons **[fixed: the slider comes first]** |
| 59 | Low | P5 | Calculator at 200% zoom | The open keypad fills the screen and hides the question; the buttons that insert the given values come after the whole keypad in tab order (06-calc.png) | Put the given-value buttons directly under the calculator's input **[shared, row 35]** |
| 60 | Low | P5 | Watch, chapter label on the picture | "Chapter 2 of 4 · Read the map" is 14 px text at 50% opacity on dark blue; I estimate its contrast at about 4:1, below the 4.5:1 target | Raise the label's opacity to at least 70% **[shared: unit.css]** |
| 61 | Low | P6 | Practise skill 2, guided "highest pressure ratio" | The step label "1 + margin" gives away the idea that the surge × (1 − margin) trap is meant to test | Use a neutral label such as "Surge ÷ working" **[fixed]** |
| 62 | Low | P6 | Do, hand steps | Typing 10.5 (14 − 3.5) gets only the general method although the derive skill names this slip, and 1,424 K (not squared) gets a combined message | Add named replies for both slips **[fixed in part: 10.5 has its own reply; the two slips that give 1,424 K share one]** |
| 63 | Low | P6 | Practise skill 1, sense check | After a problem with air at 252 K the note says "Hot or thin air makes the measured flow smaller", although this air was cold and its temperature worked the other way | Choose the note from the drawn temperature and pressure **[fixed]** |
| 64 | Low | P6 | Exam depth, Greitzer's B | The skill is titled "stall or surge?" but the problem only asks for B, and the sense check gives the verdict | Ask for the verdict as a second short choice **[left: exam depth, optional; the note gives the verdict]** |
| 65 | Low | P8 | Watch step 6, Explain again | "At take-off, this map leaves 20 %. So the reserve is smaller at low power" draws a general conclusion from two margins the author chose | Say "on this map" for the conclusion, or cite a source for the general trend **[fixed]** |
| 66 | Low | P8 | Watch step 4 and unit page | ESN 011's 47.76 kg/s is never placed in the whole engine; no bypass ratio, fan flow or fan power is given | Add one line giving the core flow as a share of total flow, with the bypass ratio **[left: how the core flow sits in the whole engine belongs to the cycle lessons]** |
| 67 | Low | P8 | Watch steps 1 and 14, Do closing note | The start is 30 % thrust rather than idle without a reason, and acceleration time is left to "another lesson" with no name or link | Say why 30 % was chosen and link the lesson on rotor acceleration and the chapter on engine control **[left: the lesson on rotor speed is being written (f4)]** |
| 68 | Low | P10 | Review question 2 | The Review promises a turbine that drives a compressor, but the question drawn was a test-cell air heater | Limit this check to the turbine and compressor variant, or change the label **[fixed]** |
| 69 | Low | P10 | Do, second hand step | The reply "So surge comes first: the gas may have 1,873 K" reads as if 1,873 K were allowed | Write: the compressor surges at 1,540 K, long before the gas reaches its own limit of 1,873 K **[fixed]** |
| 70 | Low | P10 | Do, live map | The map in the Do has no names on its axes | Label them corrected flow and pressure ratio, as in the Watch **[fixed]** |
| 71 | Low | novice | Review question 3 | I used the formula from question 1 (efficiency on the temperature rise), which is the wrong method here, and 1.41 was marked right | Choose numbers that separate the two methods, or note the difference in the feedback **[shared: m3’s problem]** |
| 72 | Low | novice | Review intro | It promises a turbine that drives a compressor, but question 2 is about a hair dryer | Make the intro match the question **[fixed]** |
| 73 | Low | novice | Practise mission 2, guided question | The page shows 12.27 − 11.16 = 1.1131, which does not add up as displayed | Show 11.157 or round the gap to 1.11 **[fixed]** |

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

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-29 · model: opus · prompt hash: `07ce9fc0f358` · cost this run: $22.15
- Panel: P1 P2 P4 P5 P6 P8 P10, and the learning gate (novice: P1, cold)
- Page: built, modules/05-turbomachinery/units/m4.html (12a693d01fae)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Watch step 9 | The formula ask needs a multi-step rearrangement, but the worked solution starts at its result (root of the temperature ratio = PRs/PR times w/ws, square both sides) and Explain again goes to T25, the booster and a shortcut instead of the algebra, so a rusty learner is stuck and gives up | Show each line of the rearrangement in the worked solution and in Explain again, or split the ask into two small steps: first the root of the temperature ratio, then square it **[fixed: the solution shows every line of the rearrangement, the first hint gives its first line]** |
| 2 | High | P6 | Practise, m4.corr sense check | The feedback calls today's air thinner whenever corrected flow exceeds measured flow, which is false on cold days (251 K and 90 kPa is 2 % denser than standard); 94 of 1,566 generated fan and map-to-today problems were wrong | Decide thinner or denser from (P/101.325)/(T/288.15), and when flow and density disagree explain it with the speed of sound **[fixed: thinner or denser now comes from P/T; where the speed of sound decides, the reply says so. 20,000 draws with 7,860 such replies, none wrong (before: 459)]** |
| 3 | High | P6 | Practise, missions 1 to 3 | Each mission ran worked, guided, guided, even with no wrong answer in mission 3, so it finishes and builds its part without one unaided answer although the page promises "then on your own" | Make the third item of each mission on your own, with no rule and no step labels, and fall back to guided only after a miss **[left: the owner chose the short Practise; shared]** |
| 4 | High | novice | Review, question 1 | The first task after the film is an isentropic efficiency problem with cp, gamma and a power of 3.5; hint 1 says "as before" and the link to unit m1 only shows after a miss, so a cold beginner may quit here | Offer "New here? Go to Watch first" and the m1 link before the question, and make hint 1 explain the idea in plain words **[left: the Review’s problems are those of earlier units; shared]** |
| 5 | Medium | P1 | Watch step 10 | The formula just derived in step 9 is gone and the board shows only T4 at surge = ?, so the learner must remember it or spend a hint | Keep the step 9 formula on the board above the numbers **[fixed: the formula stands on the board]** |
| 6 | Medium | P1 | Do, end screen and finished unit page | After the win the only button is Back to Practise with 0 of 5 mastered; no next unit, teaser or small plan for tomorrow is offered | Lead with what was achieved, then offer one small dated task such as one skill tomorrow, about 5 min, plus a teaser link to the next unit **[left: end of the unit, shared, LATER.md]** |
| 7 | Medium | P1 | Do, hand step 1 surge margin | Using 11.42 (end of the speed line) instead of 12.10 gives 3.8 and only the general margin recipe, although two surge pressure ratios stand in the same paragraph | Add a named reply for 3.8: that is the end of the speed line, the margin uses the surge value at the same flow, 12.10 **[fixed: a reply of its own for 11.42]** |
| 8 | Medium | P1 | Watch step 5 | Choked nozzles, T4/T25, a square root and the working line arrive in one step, and T25 and the reason for the root are explained only in Explain again | Name T4 and T25 on the picture and give one short sentence for the root in the main narration, or split the step in two **[fixed: choked is explained in the caption, T₄ and T₂₅ are named on the picture, and the step has a question]** |
| 9 | Medium | P1 | Watch step 4 | Turning both ratios upside down (61.3 kg/s) gets only Check your working on the scratch pad | Add a named reply for the fully inverted correction: both ratios are the wrong way round, multiply by the temperature root and divide by the pressure ratio **[fixed: a reply of its own]** |
| 10 | Medium | P2 | Practise, all five missions | Every mission finished after one worked example and two guided problems (first step shown in the formula mission), so I passed all five and the Do without one solo problem, then read "0 of 5 so far" | Make the third problem of each mission an on-your-own one, or say at the finish that solo problems come next **[left: as row 3]** |
| 11 | Medium | P2 | Practise, m4.margin guided (probe type) | Steps 17.6 and 4.21 were marked right, then the 23.9 % that follows from them was marked "Not yet" for using 3-figure values | When a 3-figure step is accepted, say at once to carry on with the 4-figure value shown, or make the final miss free **[left: 3-figure values, shared, LATER.md]** |
| 12 | Medium | P2 | Practise, m4.line and m4.fuel guided | One problem shows up to seven number chips that repeat the text, then five answer boxes, and the first box starts at the bottom edge of a 390x844 screen | On phones, group the chips as first and second point in two columns, and merge the simple division steps **[left: kit]** |
| 13 | Medium | P2 | Do, live model on a phone | Only the gas slider fits under the picture; the bleed buttons are below the fold, so a two-control trade-off needs scrolling back and forth | Make both slider cards compact so gas and bleed fit together under the picture **[left: LATER.md]** |
| 14 | Medium | P2 | Practise, m4.derive | A missing bracket after a root (1-√Ts/TL) counts as a miss with a generic reply, while PRs/1+M gets a free bracket note | Give the same free bracket note for roots, and let the √ key insert √( ) **[left: root key, kit, LATER.md]** |
| 15 | Medium | P4 | Practise, m4.corr (high-pressure compressor flow and speed problems) | Inlet temperature and pressure are drawn independently, so 41 % of 2,377 sampled HP compressor problems (e.g. 346 K at 252 kPa, where lossless compression from a standard day already gives 374 K) need a fan and booster above 100 % efficiency unless the day is cold, which is never said | Draw the pressure, then compute the temperature from it with a booster efficiency of about 0.80 to 0.92 and a stated or plausible outside temperature **[fixed: the pressure is worked out from the temperature, for a booster of 86 to 92 %]** |
| 16 | Medium | P4 | Watch, step 4 | The narration justifies the correction with "On a hot day, air is thinner", but density alone gives T, not the square root of T; the true reason (same Mach numbers) is only in Explain again | Say in the main narration that the map repeats when the air and blade speeds compared with the speed of sound are the same, and that the speed of sound goes with the square root of T **[fixed: “and sound travels faster” in the caption, the full reason in “Explain again”]** |
| 17 | Medium | P5 | Watch step 4 | The board's label reads "w = W × (√(T/288.15)) / (P/101.325)": corrected and measured flow differ only in letter case, so they can sound identical in a screen reader and look alike in italics | Say "corrected flow w = measured flow W × ..." in the label and show those words on the board **[left: the first board says “corrected flow w” in words; the letters are the course’s]** |
| 18 | Medium | P5 | Do, after passing, and Watch step 14 | Focus moves to a control below the visible area at 200% zoom (y=458 and y=433 in a 400-high view), so no focus ring is visible | Scroll the focused control into view, or focus the reply or card heading first **[left: shared, LATER.md]** |
| 19 | Medium | P5 | Watch steps 1 and 2, unit page hook picture | Lever and needles loop every 7 s forever beside the text, and I found no pause control; only the reduced-motion setting stops them | Play the loop once or twice and then stop, or add a pause button **[left: shared, LATER.md]** |
| 20 | Medium | P5 | Watch step 8 | After the right choice the live region was empty 1.5 s later and focus was on Continue, so a screen reader may never say "Right"; step 12 does fill its region | Fill the live region after the step redraws, or link the reply to Continue with aria-describedby **[left: kit/fun/find.js, LATER.md]** |
| 21 | Medium | P6 | Watch step 4 | "On a hot day, air is thinner. So we correct" is a density reason that leads to T, not √T, and the Mach number reason is only in Explain again | Say in the main narration that the map depends on air speed against the speed of sound, which goes with √T **[fixed, with row 16]** |
| 22 | Medium | P6 | Do, design task | The exit task promises correcting a measured flow and placing the point, but the Do gives w and draws the point, and the final design can be found by moving sliders with directional replies | Start from a measured flow, T and P, let the learner place the point, and ask for a bleed estimate from 1 − √(Ts/TL) before the sliders open **[left: LATER.md since round 1]** |
| 23 | Medium | P6 | Practise, first-miss feedback in m4.derive and m4.corr | The first wrong try is told the full correction, for example "divide by 1 + M", and the retry then counts toward the mission | On the first miss name the mistake or ask a question, and give the operation only on the second miss **[left: the replies name the mistake, as in every lesson]** |
| 24 | Medium | P6 | Watch step 5 | Choked nozzles, the tie rule and the working line come in one step with no question, though step 9 and mission 3 depend on them | Split the step or add one short question, such as what PR must do if the flow halves at the same temperature **[fixed: one question]** |
| 25 | Medium | P8 | Do, brief and What we assume | The worn engine's surge line drops 3.5 % but its working point and 1,317 K stay at new-engine values, and this simplification is not flagged | Add to What we assume: only the surge line moves here; a real worn engine also loses efficiency, runs hotter and its working point shifts **[fixed: in “What we assume”]** |
| 26 | Medium | P8 | Watch steps 1 to 5 | 47.76 and 106 kg/s are never identified as the core stream only; bypass ratio 9, 1,060 kg/s total flow and overall pressure ratio 40 are absent | Add one sentence in Explain again: at take-off the fan takes 1,060 kg/s, one tenth goes into the core, and this map is for that part **[left: unit m3 and c4 tell the two streams apart]** |
| 27 | Medium | P8 | Watch step 10, Explain again | It says three small things are left out, but cooling air is named only in the Do and constant compressor efficiency is not stated | Name cooling air and constant efficiency here too, or say the main things left out instead of three **[fixed: cooling air is named, “three” is gone]** |
| 28 | Medium | P10 | Watch step 11 | Borescope, blade damage and heat signs appear only under "Explain again, slower"; the spoken line is just "mechanics inspect the engine" and the picture is a plain ring and arrows | Say one shop sentence in the main narration and show a damaged blade or borescope view **[partly: the spoken line names damaged blades; the borescope stays in “Explain again”]** |
| 29 | Medium | P10 | Watch step 12, Explain again | The lesson's valve bleeds behind the HP compressor, but the text says "In the shop, these are bleed valves (VBV behind the booster)"; the VBV mainly protects the booster and closes as the core speeds up | Say that the VBV guards the booster, and name HP compressor start or transient bleed valves as the match for this lesson **[fixed: the VBV guards the booster]** |
| 30 | Medium | P10 | Watch step 9 and Practise skill 5 | A practical learner must type a formula for the temperature ratio, and the formula mission counts like the others, with nothing saying the letters can wait | Offer a numbers-first route at step 9 and tell practitioners that mission 5 can come last **[left: the text above Practise says that mission 4 is enough for the Do]** |
| 31 | Medium | P10 | Do, ending | The engine is worn by dirt and rubbing but the learner only changes fuel and bleed; the point that clean blades and tight tip gaps restore the surge line sits in a closed fold after the pass | Show that text openly and add a clean-the-compressor switch that raises the surge line **[left: the Do’s end says it, one tap away; a new switch is LATER.md]** |
| 32 | Medium | novice | Watch step 5 | Choked nozzles, T4/T25, the fixed ratio, power balance and the working line come in one short caption; choked and T25 are only explained behind optional links, and no question checks it | Split into two steps, define choked and T25 on screen, and add one easy question **[fixed, with rows 8 and 24]** |
| 33 | Medium | novice | Watch step 9 | The learner must rearrange a formula with square roots in letters before seeing it done with numbers | Do the number example first, or show the first line of the rearrangement **[fixed, with row 1]** |
| 34 | Medium | novice | Watch steps 6 and 10 | Surge is at 12.54 in step 6 and at 11.83 in step 10; the reason is only in the optional slower text | Add one sentence and mark both points on the step 10 map **[fixed: “further left” is spoken; the reason stays in “Explain again”]** |
| 35 | Medium | novice | Watch intro and chapter 4 | The intro promises that you push the engine over the edge in 3D, but only flat drawings appeared, with no message; the test browser has no WebGL, so this may only affect such devices | Show a short notice and a 2D version to try when 3D is not available **[fixed: “If your browser can show 3D”]** |
| 36 | Low | P1 | Watch step 4 and symbols | Measured flow W and corrected flow w differ only by a capital letter, which is easy to misread | Label them in words on the board, or write the corrected flow with a subscript **[left: as row 17]** |
| 37 | Low | P1 | Watch intro and 3D views | The intro promises that you push the engine over the edge in 3D, but in a browser without WebGL nothing appears and no message explains it | Show a short note or a still picture when 3D is not available **[fixed, with row 35]** |
| 38 | Low | P1 | Practise skill 4 | In the narrow panel every given appears twice, in the text and as chips, which pushes the worked example's answer box to the bottom edge at 1280x800 | Shorten the problem text to the story and the question, and leave the numbers to the chips **[left: kit]** |
| 39 | Low | P2 | Practise, guided problems | Typing the correct final answer in step 1 is recognised but gives no credit, so all the boxes must still be filled in | Accept a correct final answer and fill in the steps, at least for the mission count **[left: kit]** |
| 40 | Low | P2 | Practise, guided steps | Three precision rules appear together: "(4 decimals)" on the label, "3 significant figures" under the box, and "needs 3 decimal places" in a reply | State one rule per box, next to that box **[left: kit]** |
| 41 | Low | P2 | Do, final answer | The gas temperature must be typed again after the slider is set, and typing the stated limit 1873 only gets "Give the gas temperature in steps of 10 K" | Fill the box from the slider, and say that 1,870 K is the nearest step below the limit **[partly: the reply says to take the last step under the limit]** |
| 42 | Low | P2 | Watch, captions on a phone | The caption box shows only three lines, so with the voice off most steps need an extra tap to read the rest, and the open box covers the bottom of the picture | Open captions fully by default when the voice is off, and shrink the picture to fit **[left: captions on phones, shared, LATER.md]** |
| 43 | Low | P2 | Exam depth intro | The intro promises "Four kinds of question" but the counter says "Types of problem done: 0 of 2" | Use the same count in both places **[fixed: two types]** |
| 44 | Low | P4 | Watch, step 4, Explain again | "What decides how the air meets a blade is its speed compared with the speed of sound" mixes up incidence, set by flow speed against blade speed, with Mach similarity | Say that the angle comes from air speed against blade speed, and that equal Mach numbers make the whole flow pattern repeat **[fixed: the sentence is gone, the flow pattern repeats at the same Mach numbers]** |
| 45 | Low | P4 | Watch, step 12, board formula | The board shows "T₄ at surge ÷ (1 − b)²" with no left-hand side, and the same name serves for valve shut and valve open | Write T₄ at surge, valve open = T₄ at surge, valve shut ÷ (1 − b)² **[fixed: T₄ open = T₄ shut ÷ (1 − b)²]** |
| 46 | Low | P4 | Watch, step 5 | "the turbine and the compressor need the same power" is wrong wording: a turbine delivers power | Say that in steady running the turbine gives exactly the power the compressor takes **[fixed: the turbine gives just the power the compressor takes]** |
| 47 | Low | P4 | Watch, intro text and steps 11 and 13 | Without WebGL no 3D button appears, yet the intro still promises "In 3D, you push the engine over the edge yourself", with no explanation | Show the 3D sentence only when the 3D can run, or add a short line saying this browser cannot show it **[fixed, with row 35]** |
| 48 | Low | P5 | Practise, m4.derive | 12 symbol buttons are separate Tab stops between the answer box and Scratch pad or Hint | Make the symbols one toolbar with a single Tab stop and arrow keys **[left: kit]** |
| 49 | Low | P5 | Practise, guided problems | "Show how" comes before the answer box in Tab order, and pressing Enter on it by mistake gave "Right, with a hint" | Put the answer box first in Tab order, or say in the button's label that it counts as a hint **[left: kit]** |
| 50 | Low | P5 | Do, live model | The slider section has no heading, although the hand steps above it do, so heading navigation cannot reach it | Add a level 3 heading such as "Set the fuel and the bleed" **[fixed: a heading]** |
| 51 | Low | P5 | Practise and Do, mission message | The "You built ..." message covers the top bar for a few seconds, including the focused skip link and buttons | Place it where it covers no controls, or hide it when focus enters the top bar **[left: kit]** |
| 52 | Low | P5 | Watch, choice questions | The chosen right answer gets a red-orange border that looks like an error at first | Use the neutral or "right" style with a tick on the choice itself **[left: kit]** |
| 53 | Low | P6 | Practise, guided step boxes | A correct 0.94 was sent back for a third significant figure and had to be typed as 0.9400, though it was not counted as wrong | Accept a value within tolerance when only trailing zeros are missing **[left: kit]** |
| 54 | Low | P8 | Do, end card | The fuel schedule is hidden in a closed panel, with nothing on hot re-acceleration, altitude or power offtake and no pointer to transients or control | Open the panel after the pass, add one line on these cases and link the next lessons **[left: other lessons]** |
| 55 | Low | P8 | Watch step 13 | Crosswind is charged directly to the core compressor's margin, although the fan meets that distortion first in a high-bypass engine | Add to Explain again that the fan and booster take most of the crosswind and the core compressor sees what is left **[fixed: in “Explain again”]** |
| 56 | Low | P10 | Review question 1 | The unit opens with an isentropic efficiency problem using cp and gamma, a hard start for a mechanic | Put the easiest question first or say plainly that Review can be skipped **[left: as row 4]** |
| 57 | Low | P10 | Watch steps 1, 10 and 11 | N2 and EGT are each named once inside "Explain again", I saw no N1, and nothing says what the gauges do in a surge | Add one line on what the crew sees on N1, N2 and EGT during a surge **[fixed: in “Explain again” of step 11]** |
| 58 | Low | novice | Do, end screen | After the engine runs, the page says "0 of 5 so far" and Practise has no tick although all five missions are finished | Show "5 of 5 missions finished" first and tick Practise, with mastery as a separate extra **[left: shared, LATER.md]** |
| 59 | Low | novice | Review, question 3 | Using the efficiency formula from question 1 instead of the polytropic one also rounds to 1.22 and is marked right, so the wrong method is not noticed | Choose numbers for which the two methods differ at 3 figures **[left: the problem is unit m3’s]** |
| 60 | Low | novice | Do, design step | The box "Best gas, with 0 % bleed =" does not say that it wants the temperature set on the slider, or that its label follows the bleed slider | Add a line such as "Set both sliders to your best design, then type its gas temperature" **[fixed: the line above the sliders says it]** |
| 61 | Low | novice | Watch step 13 | The label "a fast lever" touches the dashed surge line | Move the label or shorten the bar **[fixed: a shorter bar]** |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, work to pressure ratio \| wrong \| 90 kPa after two hints, left out the efficiency
  - Review 2, shaft power \| right \| 51.8 MW
  - Review 3, stage pressure ratio \| right \| 1.22, but with the wrong efficiency formula
  - Watch step 2, guess what gives up first \| wrong \| the turbine's metal gets too hot
  - Watch step 4, corrected flow \| right \| 37.2 kg/s
  - Watch step 6, surge margin \| right \| 14 %
  - Watch step 8, where the point goes \| wrong \| nowhere, until the shaft speeds up
  - Watch step 9, temperature ratio formula \| wrong \| (PRs/PR)*(w/ws), forgot to square
  - Watch step 10, gas temperature at surge \| right \| about 1,653 K
  - Watch step 12, why not leave bleed open \| right \| the air was squeezed with work and then does no work
  - Practise skill 1, corrected flow \| right \| about 361 kg/s
  - Practise skill 1, corrected speed \| right \| 1.0718 and 10,207 rpm
  - Practise skill 1, measured flow from the map \| wrong \| 1,604 kg/s, used the rule forwards
  - Practise skill 2, turbocharger margin \| right \| 18.7 %
  - Practise skill 2, margin from two probes \| right \| 14.97, 3.10 and 20.7 %
  - Practise skill 2, highest pressure ratio \| right \| 1.16 and 8.53
  - Practise skill 3, less thrust \| right \| 12.76
  - Practise skill 3, from four temperatures \| right \| 11.84
  - Practise skill 3, more thrust \| right \| 15.28
  - Practise skill 4, gas temperature at surge \| right \| 1,494 K
  - Practise skill 4, how much hotter \| right \| 501 K
  - Practise skill 4, surge with bleed \| wrong \| 1.1732 in step 3, forgot to divide by 1 − b
  - Practise skill 5, highest PR \| right \| PRs/(1+M)
  - Practise skill 5, PR from k \| right \| k*w*√(T4/T25)
  - Practise skill 5, T4 at surge \| right \| T4*((PRs/PR)*(w/ws))^2
  - Do, predict the best bleed \| right \| somewhere in between
  - Do, worn surge margin \| right \| 10.0 %
  - Do, gas temperature at surge with bleed shut \| right \| 1,540 K
  - Do, gas temperature at surge with 8 % bleed \| right \| 1,819 K
  - Do, can the gas reach 1,873 K with 8 % bleed \| right \| no
  - Do, best design \| right \| 12 % bleed and 1,870 K, after trying nine slider settings
  - Do, why is 13 % worse \| right \| the gas can't get hotter, so the lost air only costs power
- Stuck points:
  - Review 1 \| Did not know the method and hint 1 said "as before"; hint 2 gave the formula and the feedback named the missing efficiency
  - Watch step 9 \| Could not finish the rearrangement; the feedback said to square it and the two hints showed the last step
  - Practise skill 1, measured flow from the map \| Used the rule forwards; the feedback said to turn the rule round

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 8 | 7 | 8 | complete | 1 | $2.75 | `864f99907a64` |
| P2 | 8 | 8 | 7 | 6 | 9 | complete | 1 | $3.73 | `3643acb33e65` |
| P4 | 8 | 9 | 7 | 7 | 8 | complete | 1 | $2.27 | `13e4c6792838` |
| P5 | 8 | 9 | 8 | 8 | 9 | complete | 1 | $3.21 | `a6ae3c6c9a84` |
| P6 | 7 | 8 | 8 | 7 | 7 | complete | 1 | $2.99 | `8e095b00a0ce` |
| P8 | 9 | 7 | 8 | 7 | 8 | complete | 1 | $2.51 | `4a256d4555d0` |
| P10 | 7 | 9 | 7 | 7 | 8 | complete | 1 | $1.95 | `31686f8176da` |
| novice | 7 | 9 | 8 | 7 | 8 | complete | 1 | $2.73 | `2726f65b608f` |
