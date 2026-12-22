# f2 persona panel

Written by `node tools/panel.mjs --unit f2` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the 3-round cap; an INCOMPLETE round does not.

## Round 1 · attempt 1 · FAIL

- Date: 2026-12-22 · model: sonnet · prompt hash: `a53b3a66a268` · cost this run: $9.13
- Panel: P1 P2 P4 P5 P6 P7 P13, and the learning gate (novice: P1, cold)
- Page: built, modules/00-foundations/units/f2.html (d392d9570d5a)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | High | P1 | Practise, mastery ladder | Skill 1 took 11 problems with two slips, mostly guided-first rounds for each new type while the clean count stayed empty; six skills hold 24 types against a stated 35 to 45 min, and an ADHD learner would likely quit | Require fewer types for mastery or skip the guided round after a clean one, offer a clear stop point every 5 minutes and state a realistic time |
| 2 | High | P2 | Do, last safe turn-back | Passed by guessing 200, moving the slider until it showed reserve kept, then typing 214. No rate or area was calculated, yet it says Design task passed, while the exit task asks for by-hand work with a sense check | Require one or two hand-calculated values (fuel burned out, fuel needed home) before the slider verdict unlocks, or hide the live verdict until an answer is committed |
| 3 | High | P6 | Do, turn-back task | The slider shows fuel on landing and "Reserve kept" live, so 214 can be found by dragging, and no rate, total, units or sense check is ever produced, so the L2 exit task is not assessed | Ask for the working (kg per km out and home, fuel left at end of climb, the minute) with units before the slider unlocks, or hide the verdict until an answer is committed |
| 4 | High | P6 | Practise, skills 2 to 4 | The learner never reads a rate or a total off a curve or graph, although the outcome says "from a graph of its rate" and the exit task says "from a curve"; the problems seen were words and formulas only and skills.js has no drawing code | Add problem types with a plotted trace (read two points or a tangent for a slope, read heights and widths for an area) |
| 5 | High | P7 | Watch step 11, climb fuel question | Typing 1.740 (dot used as thousands separator), 5 or 9 all answer "That is the average flow, in kg/s", apparently because the answer tolerance of 8.7 kg is also used to match the 1.45 trap | Give each trap its own relative tolerance, and if the value is about 1000 times too small say that a point is read as a decimal point |
| 6 | High | P13 | Watch steps 8-9, power rule | After a gripping story and good pictures, a no-maths learner gets one square picture and four rules at once, then must type the slope of at - ct² with letters whose values appear only after answering; this is where I would quit | Show a and c as the climb's real numbers on the picture before asking, and offer a tap-to-choose version of the formula with the square picture per term |
| 7 | High | novice | Do, turn-back slider | The task was passed by sliding until the reserve readout flipped and typing 214, with no rate, total, units or sense check done by hand, and no worked solution shown afterwards (d03.png, d04.png) | Ask for the hand steps before the landing-fuel readout unlocks, and always show a worked solution after passing |
| 8 | High | novice | Do, prediction | A novice has no first step for solving for the unknown turn-back time, so guesses (225 min) and then relies on the slider | Offer a guided breakdown (usable fuel, climb distance home, fuel per minute out plus back) with hints |
| 9 | High | novice | Practise, all skills | Skill 1 took 9 problems, five types each guided first, and the mastery dots stayed empty after 6, which is where an ADHD learner quits | Count type-by-type progress visibly, shorten the path to first mastery and offer a clear stopping point |
| 10 | Medium | P1 | Do, turn-back task | Passed by moving the slider and trying 205, 215, 214, with no rate or total worked by hand, so the exit task is not really tested | Ask for the hand-worked intermediate values (fuel per km home, landing fuel) before the slider verdict is shown |
| 11 | Medium | P1 | Do, predict step | No first step, hint, calculator or scratch pad for a multi-step calculation, so I just guessed 120 | Add a first-step prompt plus the calculator and scratch pad used elsewhere |
| 12 | Medium | P1 | Practise skill 6, wrong-answer feedback | Typing the un-integrated bt - ct^2 got advice to do one thing to both sides, and the worked example's method says factorise or collect terms; neither helps with integration | Give integration-specific trap feedback and method text (power goes up by one, divide by the new power) |
| 13 | Medium | P1 | Watch step 2 | Says half the tank is 10,097 kg, but half of 20,200 is 10,100; 10,097 is the fuel burned | Say "About half is gone: 10,097 kg" or "the gauge shows 10,097 kg used" |
| 14 | Medium | P1 | Watch step 9 | a and c appear in m = at - ct² without saying what they are or their values until after answering | Say a is the flow at the start of the climb and c sets how fast it falls, with numbers on screen |
| 15 | Medium | P1 | Watch step 8 | Power rule arrives all at once: strips picture, h, t³, t, a plain number and t to the n, which was overload for me | Show t² first, then add the other rules one at a time |
| 16 | Medium | P2 | Practise skill 6, formula stage labelled first step shown | The label says first step shown but only the question and a generic Method line about factorising appear (kit/lesson/practice.js lines 118-120 drop the Start from line when it repeats the question) | Show the next real working line (for example the integral of the first term), or change the label and use a method line about integrating |
| 17 | Medium | P2 | Practise, all six skills | About 24 problem types, mostly guided once and then solo, plus repeats after each slip, is a very long grind on a phone for a bored learner; 35 to 45 min looks optimistic | Offer a short core path with fewer types per skill for first mastery and leave the other types to spaced review |
| 18 | Medium | P4 | Watch step 2 | Says "Half the tank is 10,097 kilograms", but half of 20,200 is 10,100; 10,097 is the fuel burned and 10,103 is left | Say "By then 10,097 kg are gone, half the tank" |
| 19 | Medium | P4 | Watch step 12 (area slices) | "What if the top were a curve? The corners stick out, so the total is too big" is true only for a falling rate with start-height slices; a rising rate such as W = kt² comes out too small | Say "here the flow falls, so the total is too big; for a rising flow it would be too small" |
| 20 | Medium | P4 | Do task, simplifications | The turn costs no time or fuel and this is not listed; the margin at 214 min is 51 kg while a 2 min turn at cruise flow burns about 74 kg | Add the instant turn to the simplifications, or budget fuel for it |
| 21 | Medium | P4 | Watch steps 6 to 15, time axis | Chord picture and at − ct² count time from the climb start, while area graphs (2 to 22 min) and the Do count from take-off, so "5 min" is flight minute 7 | Label the chord axis "min into the climb" and mark the climb-time origin on the formula |
| 22 | Medium | P5 | Practise, Watch, Do, Review | No level-1 heading seen past the unit home; Do has only its title as a heading; Practise skill names and the Do prediction, model and why parts are plain text, so a heading user cannot jump | Add an h1 per part and h2 or h3 headings for each skill, question and Do stage |
| 23 | Medium | P5 | Practise skill 6 (f2.derive) | A power rule question shows "Method: start from the definition, replace each symbol with what it equals, then simplify (cancel anything that appears above and below the line)", which is not how to differentiate | Replace with a calculus method line: take each term, bring the power down, lower it by one |
| 24 | Medium | P5 | Do, before the prediction is saved | The picture is still the opening take-off puzzle with "? flow at take-off", and its description and caption read that old question to a screen reader | Show the route and wind picture with its own description from the start |
| 25 | Medium | P6 | Watch step 9 | The first formula ask needs the constant-multiple and term-by-term rules, but the narration and board at step 8 show only t², t³, t and a plain number; "a number in front stays" is only in "more" | Say and show "slope of at is a, slope of ct² is 2ct, add the terms" in step 8 before asking |
| 26 | Medium | P6 | Watch step 13 | Integrating a − 2ct has the answer at − ct², which was the question at step 9, so the learner can recall it without using the backwards power rule | Ask with a different flow or different form, then show that it matches the earlier formula |
| 27 | Medium | P6 | Practise, skill 6 | The method line says to "cancel anything that appears above and below the line" (or "factorise or collect terms"), which does not fit differentiating or integrating; integrating when asked for dV/dt got only the generic "check it line by line" | Write a calculus method line (term by term, power rule, starting value) and add a trap for doing the opposite operation |
| 28 | Medium | P6 | Watch step 12 | "What if the top were a curve?" is narrated over the same straight-line climb, whose area was just found exactly, so the need for an integral is never seen | Draw the slices under a visibly curved flow |
| 29 | Medium | P6 | Practise, skill 5 worked example | Watch teaches dividing rates so the seconds cancel (kg/s ÷ m/s), but the worked example goes through "time for 1 km" and then multiplies, a second method with no link between them | Use the Watch method, or show both and say they are the same |
| 30 | Medium | P6 | Do, prediction feedback | I predicted 238, which is exactly the no-wind answer, and was told only "24 min too late"; the no-wind link appears later without reference to my prediction | Recognise common wrong predictions (238, 240) and name the slip |
| 31 | Medium | P7 | Practise skill 1 guided, Fuel gone step | Typing 1.021 for 1,021 kg gets only "Check this step's calculation", so a learner from a dot-thousands country cannot see the cause | Detect a factor of 1000 and say "a point is a decimal point here; type 1021" |
| 32 | Medium | P7 | Watch steps 9 and 13, captions | Spoken spellings appear as text: "a t, minus c t squared" and "A plain number a becomes a t", which reads as the English article "a" | Show at − ct² and at in captions and keep the spelled letters for the voice only |
| 33 | Medium | P7 | Watch step 8, power rule | The small increment is called h and the narration says "Per h, that is two t", which reads as "per hour" in a unit that uses h for hours | Use Δt or another letter, and say "divide by the extra bit" |
| 34 | Medium | P7 | Watch step 12, integral | The board shows m = ∫ W dt but the narration says neither what ∫ is nor that W is the fuel flow; only "Explain again, slower" does | Add one spoken sentence such as "W is the flow, and this stretched S means add up" |
| 35 | Medium | P7 | Practise skill 6, integration worked example | The method line says "put in the definitions, then factorise or collect terms and simplify", which does not describe integrating term by term | Give integration and differentiation their own method lines |
| 36 | Medium | P13 | Watch step 13, integrate letters | A second type-the-formula question runs the rule backwards using t²/2 and 2c, which feels like school algebra and loses the flight story | Offer choices or build the answer term by term, and keep the climb fuel number visible on the picture |
| 37 | Medium | P13 | Watch step 8 narration | "Per h, that is two t, plus an h that shrinks away" cannot be followed by ear and the picture does not show the division by h | Animate the two strips and the corner, dividing by h, with the corner visibly vanishing |
| 38 | Medium | P13 | Practise skill 6, formula worked example | The method line says "put in the definitions, then factorise or collect terms and simplify", which does not describe the integration shown above it and uses unexplained jargon | Replace with "Raise each power by one, divide by the new power, add the terms" |
| 39 | Medium | novice | Watch step 12 | The narration asks "What if the top were a curve?" while the picture and slices sit under a straight line (w12.png) | Draw a curved flow line for this step |
| 40 | Medium | novice | Watch steps 14 and 15 | 1,429 and 559 kg appear with no arithmetic, the 8,048 kg cruise fuel is only in the slower explanation, and step 14 times count from climb start without saying so | Show the substitution and the cruise multiplication on screen and label the time zero |
| 41 | Medium | novice | Practise skill 3 | The outcome says find a total from a graph of its rate, but the problems seen had no graph, only text, beside an unchanged "4 hours later" picture | Show each problem's rate graph with the area shaded |
| 42 | Low | P1 | Watch step 11 | Using minutes (answer 29) gets only "Check your working", unlike the good minutes feedback in Practise | Add a trap for the minutes answer |
| 43 | Low | P1 | Watch step 6 | The averages 1.313, 1.588, 1.698 and 1.725 have no unit on screen | Add kg/s to the column heading |
| 44 | Low | P1 | Watch step 14 | The time axis now counts from the start of the climb, unlike the 2 to 22 min axis before, and 1,429 and 559 kg show no working | Label the axis "min into the climb" and show the formula substitution |
| 45 | Low | P2 | Watch on phone, caption box | Captions are cut to three lines and need scrolling inside a small box on most steps when sound is off | Let the caption box grow or shrink the figure on narrow screens |
| 46 | Low | P2 | Watch step 12, slices picture | Narration asks what if the top were a curve but the drawn top is a straight line | Draw a curved top for this step |
| 47 | Low | P2 | Do, first view on phone | The pinned prediction bar covers the last lines of the task text before the learner has read it | Pin the bar only after the task text has been scrolled past |
| 48 | Low | P4 | Watch step 6 picture | The table of averages 1.313, 1.588, 1.698 and 1.725 shows no unit | Add "kg/s" to the column heading |
| 49 | Low | P4 | Practise, precision note | The question says "Keep at least 4 figures until the last step" and the note under the box says "Give 3 significant figures; keep full precision" | Use one wording: keep 4 or more on the way, give 3 or more in the answer |
| 50 | Low | P4 | Do task answer box | 214.6 is marked right although the question asks for the last whole minute | Accept it with a note that the whole minute is 214 |
| 51 | Low | P4 | Watch step 16, Explain again text | "Climb 2 km each minute" is 33 m/s, about twice the airliner climb rates of 8 to 16 m/s used in Practise | Use 0.6 km each minute, or say it is a fast jet |
| 52 | Low | P5 | Watch and Do at 200% zoom (640x400) | Two panes stay side by side; captions cut off mid-sentence behind a chevron, formula keys fall below the fold and chart labels crowd (step 6) | Stack the panes at short or narrow viewports and let the caption box grow |
| 53 | Low | P5 | Unit page and Do opening picture | Cloud, aircraft and fuel loop runs forever with no pause control, although reduced motion does stop it | Add a pause button or stop the loop after 5 seconds |
| 54 | Low | P5 | Watch formula questions (steps 9 and 13) | The input is named only "Your formula" and does not say whether it wants dm/dt or m | Label it "dm/dt =" or "m =" as Practise does with "dA/dr =" |
| 55 | Low | P5 | Watch step dots | All 17 step buttons have tabindex -1, so Tab never reaches them; arrow keys work only once you are there or know about them | Give the current step tabindex 0 |
| 56 | Low | P5 | Do feedback | Text reads "✓ ✓ Right", so the check mark is announced twice | Remove the tick from the bold text and keep one hidden-from-reader icon |
| 57 | Low | P5 | Part tabs, light theme | Tab numbers 1 to 4 measure 4.25:1 contrast at 14px | Darken the grey to reach 4.5:1 |
| 58 | Low | P6 | Do, "Why?" question | The two wrong options are easy to reject, so picking the right one shows little understanding | Ask for the kg per km home as a number, or offer a plausible distractor such as the ground speed changing the flow meter reading |
| 59 | Low | P6 | Watch, slope chapter | The learner only watches the shrinking averages and never computes one, so the limit idea is received, not produced | Add one ask: work out the 1-minute average, then predict where the sequence is heading |
| 60 | Low | P7 | Watch steps 6 and 11 narration | Numbers are spoken without units ("1.313", "from 2.0 to 0.9"), so a listener must take the unit from the picture | Say "kilograms per second" at least once in each step |
| 61 | Low | P7 | Watch steps 5 and 13 and Do introduction | Figurative or ambiguous phrases: "Turn it over", "Going back brings you home", "Behind it, a wind of 25 m/s helps it along" (home is also a real place in the Do) | Use literal wording such as "Use fuel burned instead" and "On the way out there is a tailwind of 25 m/s" |
| 62 | Low | P7 | Review check 1 | "Dripsticks" is not explained to a reader who does not know the aviation word | Add "(rods that measure the fuel level in the tank)" |
| 63 | Low | P13 | Do, before the prediction | The picture is still the opening take-off dials with "flow at take-off ?", while the text talks about an ocean flight and wind; the route picture appears only after saving | Show the route and wind picture as soon as the Do tab opens |
| 64 | Low | P13 | Do, slider | The slider shows fuel on landing and a reserve tick, so the last safe minute can be found by sliding with no rate or area working | Ask for the one-line working, or hide the landing figures until a first computed answer is given |
| 65 | Low | P13 | Watch captions on a 390x844 phone | With sound off only about three lines of each caption show, cut mid-sentence behind a chevron, so most steps need an extra tap or scroll | Let the caption box grow or shorten the sheet while a step is being read |
| 66 | Low | P13 | Watch step 5 picture | The dashed falling curve has no label, so I had to guess it is the fuel left | Label it "fuel left" |
| 67 | Low | P13 | Watch step 1 | "ESN 011" sounds like an aircraft or flight number; that it is an engine is only said under "Explain again, slower" | Say "engine ESN 011" in the first spoken line |
| 68 | Low | novice | Unit page and Watch step 1 | "ESN 011" reads like an aircraft name and is only explained as one of two engines in the slower explanation | Say "engine ESN 011" at first use |
| 69 | Low | novice | Practise skill 6, worked example | The method note says to cancel anything above and below the line, which does not fit differentiating a sum | Replace it with "take the terms one at a time" |
| 70 | Low | novice | Watch step 6 | The averages 1.313, 1.588, 1.698 and 1.725 are shown on screen without units | Add kg/s to the column |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, unit factors \| right \| 1110 lb/h
  - Review 2, rearrange formula \| right \| U/w
  - Review 3, rotor diameter \| wrong \| 46.4 m, gave the radius
  - Watch step 2, guess take-off flow \| wrong \| about twice the average
  - Watch step 4, rate from two readings \| right \| 2.576 kg/s
  - Watch step 9, slope formula \| right \| a - 2ct
  - Watch step 11, climb area \| right \| 1740 kg
  - Watch step 13, integrate formula \| right \| at - ct^2
  - Watch step 16, chain rates \| right \| 2.59 kg/km
  - Practise skill 1, worked example \| right \| 0.531 kg/s
  - Practise skill 1, guided fuel flow \| right \| 0.810 kg/s
  - Practise skill 1, climb rate \| right \| 21.6 m/s
  - Practise skill 1, rpm rise \| right \| 789 rpm/s
  - Practise skill 1, oil use \| right \| 0.0625 L/h
  - Practise skill 1, blade warming \| right \| 27.6 K/s
  - Practise skill 1, own climb rate \| right \| 18.1 m/s
  - Practise skill 1, own rpm rise \| right \| 4.49 rpm/s
  - Practise skill 1, own oil use \| right \| 0.109 L/h
  - Practise skill 2, worked example \| right \| 2.06 kg/s
  - Practise skill 2, guided fuel flow \| right \| 1.25 kg/s
  - Practise skill 2, fighter speed \| right \| 41.5 m/s
  - Practise skill 2, core acceleration \| right \| 587 rpm/s
  - Practise skill 2, helicopter rotor \| right \| 223 rpm
  - Practise skill 2, flow versus average \| right \| 0.345 kg/s
  - Practise skill 3, worked example \| right \| 1950 kg
  - Practise skill 3, guided area \| right \| 2400 kg
  - Practise skill 3, braking distance \| right \| 627 m
  - Practise skill 3, two rectangles \| wrong \| 4.5 kg for the second, left minutes unconverted
  - Practise skill 3, turbocharger turns \| right \| 20800 turns
  - Practise skill 4, worked example \| right \| 1300 kg
  - Practise skill 4, guided integral \| right \| 1320 kg
  - Practise skill 5, worked example \| right \| 4.37 kg
  - Practise skill 5, guided chain \| right \| 2.84 kg
  - Practise skill 6, speed formula \| right \| u + at
  - Do, prediction \| wrong \| 225 min
  - Do, last safe minute \| right \| 214 min, found with the slider
  - Do, why home costs more \| right \| more seconds per kilometre at the same flow
- Stuck points:
  - Do, prediction \| Could not set up the calculation from the facts given, guessed 225, then got unstuck by moving the slider until the reserve was kept

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 7 | 6 | 7 | complete | 1 | $1.41 | `82245006875a` |
| P2 | 8 | 7 | 7 | 5 | 7 | complete | 1 | $1.26 | `9b4fc8f4c001` |
| P4 | 8 | 7 | 8 | 6 | 7 | complete | 1 | $0.88 | `7f65138df043` |
| P5 | 8 | 8 | 8 | 8 | 8 | complete | 1 | $0.96 | `1b8920d22376` |
| P6 | 8 | 6 | 8 | 7 | 8 | complete | 1 | $1.21 | `294206d48c6f` |
| P7 | 7 | 8 | 8 | 7 | 7 | complete | 1 | $1.04 | `98222f3e291f` |
| P13 | 7 | 8 | 8 | 6 | 8 | complete | 1 | $0.83 | `45b2ecd5bb70` |
| novice | 7 | 8 | 7 | 5 | 8 | complete | 1 | $1.54 | `e3ec37f07b0a` |

### What happened to each finding (written by the builder, 2026-12-23)

**F** fixed in f2 · **P** partly · **K** shared player or kit: a kit change request in `LOG.md` · **D** decided against, reason in `LOG.md`

| # | Outcome | What was done |
|---|---|---|
| 1, 9, 17 | P | 24 types are now 21: `f2.rate` has 3 (was 5), `f2.slope` 4 (was 5). A learner who gets everything right does 44 or 45 problems (`test/ladder.mjs`). The page says "about 1 to 2 hours", that progress is saved after every problem, and to stop after any one. The rule that every type comes before mastery is shared and stays |
| 2, 3, 7, 10, 64 | F | The Do asks for three values by hand, with units, before the slider opens: fuel left when the climb ends, kg per km out, kg per km home. The verdict then stands beside the slider. A worked solution with a sense check always follows |
| 4, 41 | F | One type in `f2.slope` and one in `f2.area` are read from a graph. The words give none of the readings |
| 5 | F, K | The message is now true for any small number typed, and says that a point is a decimal point. The window itself is shared: f2-KCR-7. Every other small slip beside a large tolerance was checked, and 6 more messages were reworded |
| 6, 15, 25, 33, 37 | F | Step 8: t² first, with the corner shrinking away; then the rule; then ct², at and a sum. The step is Δt, not h. Step 9 shows a and c with their values before the question |
| 14 | F | Step 9 says what a and c are, with their values, in the voice, the picture and the question |
| 8, 11 | F | At the prediction: "Show me a first step", scratch pad and calculator |
| 12, 23, 27, 35, 38, 69 | F, K | `f2.derive` has its own method lines for differentiating and integrating, and names the opposite operation and the unchanged formula. They show once the shared player reads them (conductor's `013149d`) |
| 13, 18 | F | "About half is gone: 10,097 kilograms" |
| 16 | K | f2-KCR-8 |
| 19, 28, 39, 46 | F | Step 12 has its own flow, which falls in a curve. It says "The flow falls, so the total is too big"; the slower text gives the rising case |
| 20 | F | The instant turn is in the simplifications, with about 74 kg for a two-minute turn |
| 21, 40, 44 | F | Steps 6, 9 and 14 say "min into the climb". Step 14 shows both substitutions, step 15 the cruise multiplication |
| 22 | K, P | f2-KCR-9. The Do's stages now have headings of their own |
| 24, 63 | F | The route and the wind are the Do's picture from the start, with no turn, landing or answer |
| 26 | F | Step 13 integrates a new flow, b + kt |
| 29 | F | The worked example divides the rates, as the Watch does, then × 1,000 m/km |
| 30 | F | Predictions of 238 (no wind), 240 (half a tank) and the no-reserve minute are named |
| 31 | K | f2-KCR-10 |
| 32 | F | Captions read "a × t" and "c × t squared" |
| 34 | F | Step 12 says that the sign is a stretched S for sum, and that W is the flow |
| 36 | D | |
| 42 | F | The minutes answer, 29, is named |
| 43, 48, 70 | F | kg/s heads the column in step 6 |
| 45, 65 | K | f2-KCR-11 |
| 47 | K | f2-KCR-12 |
| 49 | K | f2-KCR-13 |
| 50 | F | 214.6 passes, with a note that the last whole minute is 214 |
| 51 | F | 0.6 km each minute |
| 52 | K | f2-KCR-14 |
| 53 | K | f2-KCR-15 |
| 54 | K | f2-KCR-16 |
| 55 | K | f2-KCR-17 |
| 56 | F | One mark; `test/stage.mjs` counts it |
| 57 | K | f2-KCR-18 |
| 58, 59 | D | |
| 60 | F | Steps 6 and 11 say "kilograms per second" |
| 61 | F | "Use fuel burned instead"; "Run the power rule backwards"; "On the way out it has a tailwind of 25 m/s" |
| 62 | K | The word is in f1's skill text: f2-KCR-19 |
| 66 | F | "fuel left" stays on the dashed curve |
| 67, 68 | F | "Engine ESN 011" at first use, on the unit page and in step 1 |
