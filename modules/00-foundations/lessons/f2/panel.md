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

## Round 2 · attempt 1 · FAIL

- Date: 2026-12-23 · model: opus · prompt hash: `a53b3a66a268` · cost this run: $20.14
- Panel: P1 P2 P4 P5 P6 P7 P13, and the learning gate (novice: P1, cold)
- Page: built, modules/00-foundations/units/f2.html (64abd519db5f)
- Counts toward the 3-round cap: yes

### Findings (one row per finding, most severe first)

| # | Severity | Persona | Step | What | Fix |
|---|---|---|---|---|---|
| 1 | Blocker | P2 | Practise, skill 6 Differentiate and integrate letters | The worked example and first-step-shown problems print the algebra method "do the same thing to both sides until the quantity asked for stands alone" for integrals and derivatives, and an unnamed miss says "do one thing to both sides at a time"; practice.js lines 123 and 132 ignore the method and methodMiss texts written in skills.js | Make practice.js use P.method and P.methodMiss when present, and add a test that the calculus method line is on the page |
| 2 | Blocker | P6 | Practise, skill 6 (f2.derive) | Differentiation and integration problems show the algebra method "do the same thing to both sides until the quantity asked for stands alone", in the worked example and as the only "first step shown"; an unrecognised slip gets the same wrong advice | Make kit/lesson/practice.js use each problem's own method and methodMiss lines, which skills.js already contains, and add a test that the diff and int lines appear on screen |
| 3 | High | P1 | Practise, skill 6 (f2.derive) | The method line under differentiation and integration problems is the algebra one: "do the same thing to both sides until the quantity asked for stands alone"; it showed on all three problems opened, because practice.js ignores the method text that skills.js supplies | Make practice.js print the problem's own method line, and add a test that calculus problems never show the rearranging method |
| 4 | High | P1 | Unit page, parts list | Practise is listed as "6 skills · 10 to 20 min" but the Practise intro says about 1 to 2 hours in all; a learner with ADHD plans one sitting and feels tricked | Write "6 skills · 10 to 20 min each, stop any time" |
| 5 | High | P2 | Unit start page and Practise | The start page says "6 skills · 10 to 20 min" but Practise says at least 44 problems and 1 to 2 hours, hidden behind More; five finished problems in skill 1 with one slip still showed 0 of 3 | Show the true total on the start page, and let a learner try an own-your-own problem first so a clean answer counts at once |
| 6 | High | P4 | Practise, skill 6 (differentiate and integrate letters) | The worked example and the "first step shown" stage print "Method: write what you know as an equation, then do the same thing to both sides", and an unnamed miss says "do one thing to both sides at a time"; that is rearranging, not differentiating, and the correct method text in the problem data is never displayed | Make the practice page display each problem's own method and methodMiss text, then rebuild and check it on the live page |
| 7 | High | P5 | Practise, f2.derive | The integration worked example ends with the rearranging method ("do the same thing to both sides until the quantity asked for stands alone"); the correct method text in skills.js is never read by practice.js lines 123 and 132 | Show the problem's own method text (P.method, ex.method) before falling back to METHOD.solve |
| 8 | High | P6 | Do, live model | The answer can be found by moving the slider until the tick appears: three taps of -10 and two tries gave 214 min, and the learner is never asked for the fuel free to burn or the out-and-back cost per kilometre | Ask for free fuel, cost per further kilometre and the turn-back minute by hand before the model opens, then use the model only to check |
| 9 | High | P6 | Do, exit task | The brief's exit level is a rate from a curve and a total from a rate, but the task gives the climb burn (2,049 kg) and the cruise flow, so no slope or area is needed | Give the flow graph or the climb formula and make the learner find the climb burn and one rate before using the reserve |
| 10 | High | P7 | Practise, skill 6 (f2.derive) | The worked integral is followed by an algebra method, "do the same thing to both sides until the quantity asked for stands alone", and an unrecognised wrong answer repeats it; the correct method and methodMiss lines in skills.js are never read by kit/lesson/practice.js | Make practice.js use the problem's own method and methodMiss text, with a test that the rendered page shows it |
| 11 | High | P13 | Watch steps 8 and 9 | The power rule arrives in one step (growing square, delta t, vanishing corner, n tⁿ⁻¹, five-row table, add the slopes), then step 9 asks for a typed formula in letters; a no-maths viewer bounces here | Split step 8 in two, try one number example first (slope of t² at t = 3), and offer a visible "skip the algebra, keep the story" path |
| 12 | High | novice | Unit page, Practise card | The card says "6 skills · 10 to 20 min" but Practise says at least 44 problems and about 1 to 2 hours, so a short-attention learner feels misled and quits | Show "10 to 20 min per skill, 1 to 2 hours in all" on the card and offer a one-skill first session |
| 13 | Medium | P1 | Watch step 8 | 81 spoken words and five rules on one step, the last caption sentence is hidden below the box, and "Explain again, slower" adds more rules instead of re-explaining the growing square | Split into two steps, the square giving 2t and then the rule with a number in front, and make the slower version redo the square |
| 14 | Medium | P1 | Practise, intro text | The total time and "stop after any one and carry on another day" are cut off behind More, while the visible lines explain mastery bookkeeping | Lead with one short line: progress is saved, stop after any problem; move the counting rules behind More |
| 15 | Medium | P1 | Practise, skills 1 and 2 | The dots stay empty through all the guided problems: after six finished slope problems the learner still sees three empty circles, which feels like no progress | Show a progress bar that also fills for worked, guided and new-type problems |
| 16 | Medium | P1 | Practise, skill 6 | The second problem was an integral between times b and t entirely in letters, far harder than the worked example of slopes before it | Start with one-term problems in t, then two terms, then starting values and two times |
| 17 | Medium | P1 | Practise, skill 6 | The rotor-turns problem is tagged "first step shown" but no Start from line appears, only the wrong method line | Show a real first step such as "Integral of kt: kt²/2", or change the tag when the line is left out |
| 18 | Medium | P1 | Watch step 14 | The picture shows "1,800 − 371 = 1,429" and "600 − 41 = 559" but neither voice nor picture says these come from at − ct² | Put at − ct² above the rows and say one sentence that puts the time into it |
| 19 | Medium | P1 | Do, design task | The exit goal is a rate from a curve and a total from a rate, but the climb fuel is given and the by-hand steps are one subtraction and two divisions; the final minute can be found by moving the slider | Ask for the climb fuel as an area, and add a by-hand step for the fuel free to burn before the model opens |
| 20 | Medium | P2 | Do, last safe whole minute | The slider and its reserve readout give 214 in a few taps, so the task is passed without combining the three values with the reserve, which is the exit task | Ask for the fuel free to burn or a calculated minute before the slider opens, then use the model to check it |
| 21 | Medium | P2 | Do, values 2 and 3 and Worked by hand | Printed working does not reproduce: 0.6153 ÷ 262.2 × 1,000 is 2.347 not 2.346, 0.6153 ÷ 212.2 × 1,000 is 2.900 not 2.899, and 2.346 + 2.899 is printed as 5.246 | Compute the printed results from the printed inputs, or print speeds with enough figures, and test that the sums add up |
| 22 | Medium | P2 | Watch on a phone, muted | The caption box shows 3 lines while step 12 needs 6, so key teaching is hidden in a tiny scroll box, while the same unit blurb fills the lower half on every non-question step | On phones drop the blurb after step 1 and use the space to show the full caption |
| 23 | Medium | P4 | Watch step 3, two readings | The "steeper here" arrow lands at about 41 min, on the straight cruise part, where the slope (0.615 kg/s) is shallower than the 0.70 kg/s average line; the steep part ends at 22 min | Move the arrow tip onto the curve before the bend, within the first 22 min |
| 24 | Medium | P4 | Watch steps 4, 5 and 10, and the Sources text | The 120 s at take-off flow is called the "take-off run", but an airliner is airborne in roughly 30 to 40 s and the unit's own practice uses 24 to 32 s; the static sea-level flow is also held for 120 s without saying so | Say "the first two minutes at take-off power" and list the constant static take-off flow under What is simplified |
| 25 | Medium | P4 | Watch step 4, take-off flow question | The graph shows fuel left, so its slope is -2.576 kg/s, but typing that gets only "Check your working on the scratch pad"; the sign is explained one step later | Add a trap for the negative value: right size, fuel left falls so its slope is negative, and the burn rate is given as positive |
| 26 | Medium | P4 | Do, last safe turn-back | The three hand values stop before the reserve is used, then the slider shows "reserve kept" live, so the final minute can be found by dragging and the constraint part of the exit task is not assessed by hand | Add a graded hand step for the fuel free to burn after the reserve and the first 260 km home, or hide the verdict until an answer is committed |
| 27 | Medium | P5 | Watch, end screen | Focus lands on "Next: start practising" at y 579 in a 450 px high view and stays off screen, so no focus ring is visible and a screen reader starts after the recap | Move focus to the "What you can do now" heading, or scroll the focused button into view |
| 28 | Medium | P5 | Practise, close note | After a "Close" note focus moves to the note, so the corrected value it asks for is typed into nothing; Shift+Tab twice is needed, while wrong answers keep focus in the box | Keep focus in the answer box and let the live region and aria-describedby read the note |
| 29 | Medium | P5 | Do, after the correct answer | Focus jumps to the first "Why?" choice, scrolling past the verdict, worked solution and sense check | Move focus to the verdict and let the learner read down to the question |
| 30 | Medium | P5 | Do, worked by hand | Printed working does not match its printed inputs: "2.346 + 2.899 = 5.246" adds to 5.245, and 0.6153 / 262.2 gives 2.347, not 2.346 | Compute the printed chain from the rounded values shown, or print one more figure |
| 31 | Medium | P5 | Practise, all skills | The skill name, each problem, "Worked example" and "Your turn" are plain paragraphs, so heading navigation finds only "3 · Practise" | Make the skill line an h3 and the worked example and your turn labels h4 |
| 32 | Medium | P5 | Do, hand steps 2 and 3 | Two boxes have the same label "Fuel for each kilometre =" with no unit, and out or home appears only in unlinked text above | Name them "Fuel for each kilometre going out, in kg/km" and "coming home, in kg/km" |
| 33 | Medium | P5 | Unit page and Watch opening picture | The aircraft, clouds and fuel pipe animate forever beside the text with no pause control on the page | Add a pause button or stop the loop after about 5 seconds |
| 34 | Medium | P6 | Practise, skill 6 worked example | The example drawn was m = kt giving k, followed by at - bt², so the power rule step was never modelled | Never draw a problem marked easy as the worked example; use a two-term formula with a power |
| 35 | Medium | P6 | Watch, steps 8, 9 and 11 | The board shows ct² to 2ct and at to a just before asking for the slope of at - ct², and step 11 says to use the average height before asking for the area, so the learner mostly assembles or computes | Leave one rule for the learner to produce, and move the average-height advice into the first hint |
| 36 | Medium | P6 | Watch, step 14 | The total between two times is the hardest idea in the area chapter and the base of skill 4, but it is shown fully worked with no question | Ask for the fuel burned between 5 and 15 min, with feedback for squaring the difference of the times |
| 37 | Medium | P6 | Unit page, parts list | Practise is listed as "6 skills · 10 to 20 min", while the Practise section says at least 44 problems and about 1 to 2 hours | Write "6 skills · 10 to 20 min each" or give the 1 to 2 hour total |
| 38 | Medium | P7 | Watch steps 8, 9 and 14, and Practise skill 6 | The product at looks and sounds like the English word "at" ("The slope of at is a", "The formula at − ct² counts from"), and pictures use the same plain font for "at 5 min" and "at → a" | Write a × t or a·t in sentences and labels, set variables in italics, or rename the constant |
| 39 | Medium | P7 | Watch step 7 and other steps, Explain again | The text sent to the browser voice reads "dm over dt is said d m d t", which contradicts itself, and Δ, ∫, t² and "14400 s" are sent unconverted | Add spoken forms for dm/dt, Δ, ∫, powers, products of letters and seconds, and test them on every "more" text |
| 40 | Medium | P7 | Watch step 13 | "The power goes up by one" (exponent) is followed by "the crew push the power up" (engine power), so one word has two meanings in the same narration | Say "the crew open the throttle" or "ask for more thrust", and keep "power" for the exponent |
| 41 | Medium | P7 | Do, worked solution | Printed working does not add up: "2.346 + 2.899 = 5.246", and 0.6153 ÷ 262.2 × 1,000 gives 2.347, not 2.346, although the learner is told to keep 4 figures | Calculate the printed lines from the rounded values shown, or print one more figure |
| 42 | Medium | P13 | Watch step 13 | The reverse power rule and a typed integral come in one step, and the natural mistake b + kt² gets only "Check it line by line on the scratch pad" | Add a specific message for b + k*t^2 and show one worked number example before the question |
| 43 | Medium | P13 | End of Watch and Practise intro | The only button after Watch is "Start practising", and Practise announces at least 44 problems and 1 to 2 hours, so the gripping turn-back problem looks far away | Add a second button at the end of Watch to try the turn-back now, and lead Practise with 10 minutes for one skill |
| 44 | Medium | P13 | Watch captions on a phone | Captions show only three lines, so when muted most steps hide their ending, including the end of the hook question in step 1; tapping the box did not expand it | Show the full caption when voice is off, or expand it on tap |
| 45 | Medium | P13 | Practise skill 6, worked example | The method note says to do the same thing to both sides until the quantity stands alone, which is rearranging, not differentiating or integrating | Replace it with: take each term on its own, apply the power rule, then add the terms |
| 46 | Medium | P13 | Practise skill 6, rotor turns problem | The worked example integrates from time 0 but the question asks for the total between time b and a later time t; the subtraction appears only in the hint | Pair this question with a worked example between two times |
| 47 | Medium | novice | Do task | The hand values are one subtraction and two divisions, then the slider reveals the answer; no slope from a curve or area is asked for and the full hand method appears only afterwards | Ask for one slope or area and the combined fuel per further kilometre by hand before the slider unlocks |
| 48 | Medium | novice | Watch step 8 | One caption packs in the growing square, the power rule, two more slopes and adding terms, and its last sentence is hidden below the caption box | Split it into two steps and keep the whole caption visible |
| 49 | Medium | novice | Practise skill 6 | The method line under a derivative example says to do the same thing to both sides until the quantity stands alone, which is the method for rearranging formulas | Replace it with a slope and area method: take each term, apply the power rule, add the terms, put in the start value |
| 50 | Low | P1 | Watch step 3 | The "steeper here" arrow points at about 41 min, on the straight cruise part, not at the steep first 22 min | Move the arrow tip to the first part of the curve |
| 51 | Low | P1 | Do, worked solution | It prints 2.346 + 2.899 = 5.246, but the printed numbers add to 5.245 | Print one more figure or make the shown sum add up |
| 52 | Low | P1 | Practise, after mastering a skill | The only choices are the next skill or the design task; nothing says this is a good place to stop | Add "Good place to stop: your progress is saved, one skill comes back tomorrow" |
| 53 | Low | P1 | Watch, end screen | The picture goes back to a question mark for the take-off flow although the learner found 2.576 kg/s | Show the flow dial reading 2.576 kg/s on the end screen |
| 54 | Low | P2 | Do, prediction | Typing 4 for four hours was saved and locked as 4 min with no warning, although the climb lasts until 22 min | Give the same "still climbing, give minutes or 1:40" reminder before saving, or allow one edit |
| 55 | Low | P2 | Do, after the right answer | The page scrolls past "Right: 214 min" and the worked solution start to the Why question, so the win is off screen | Keep the result in view and let the learner scroll on |
| 56 | Low | P2 | Practise, skill 1 guided problems | It says "Next: problems on your own" and the next problem is "New type of problem: guided first" | Say what really comes next |
| 57 | Low | P2 | Practise, skill 3 graph problem | Entering 8 L (lowest flow times time) for the falling part gets only "Check this step's calculation" | Add named messages for using the lowest or highest flow in that step |
| 58 | Low | P2 | Do, kg per km boxes on a phone | The unit kg/km wraps to the next line beside Check, away from its answer box | Put the label above the box, as Practise does |
| 59 | Low | P4 | Do worked solution and Watch step 9 | Printed roundings do not agree: "2.346 + 2.899 = 5.246" and c = 0.000458 with 2c = 0.000917 | Print one more figure, or build each sum from the rounded values shown |
| 60 | Low | P5 | Watch, end screen | The picture returns to the opening "?" for the take-off flow although the learner has found 2.576 kg/s | Show the solved dials with 2.576 kg/s at the end |
| 61 | Low | P5 | Watch, equation board | Word equations such as "rate = kg gone / seconds" are 12 px, much smaller than the 22 px picture labels | Set board words to at least 16 px |
| 62 | Low | P5 | Watch, step buttons | Screen-reader names repeat, for example seven steps all called "The slope", so they do not help find a step | Give each step its own short title |
| 63 | Low | P5 | Watch, full transcript on the end screen | The "Explained again" text has about 4.3:1 contrast in the light theme | Use the darker secondary ink colour |
| 64 | Low | P6 | Practise, skill 2, average-so-far type | The first time this type appears it is guided, and the label "Slope of the t² term" gives away the choice between average and instant that the problem is meant to test | Ask first which quantity is needed, or use a neutral first label |
| 65 | Low | P6 | Do, worked solution | The printed sum 2.346 + 2.899 = 5.246 does not add up as written; it gives 5.245 | Print a sum that matches the rounded values shown, or show one more figure |
| 66 | Low | P7 | Practise, number problems | Two precision instructions conflict: "Keep at least 4 figures until the last step" and "Give 3 significant figures; keep full precision until the last step" | Use one sentence: keep at least 4 figures while working, then give 3 in the answer |
| 67 | Low | P7 | Unit page, part list | Practise is listed as "6 skills · 10 to 20 min", but its own text says about 1 to 2 hours, or 10 to 20 min for each skill | Write "10 to 20 min each" in the list |
| 68 | Low | P7 | Watch step 14, board | "in between = to later − to earlier" is too compressed to read as a sentence | Write "burned between = total up to later time − total up to earlier time" |
| 69 | Low | P13 | Do, hand values and worked solution | Printed sums do not match a calculator: 0.6153 ÷ 262.2 × 1,000 is shown as 2.346 (gives 2.347), 2.899 should be 2.900, and 2.346 + 2.899 is shown as 5.246 | Compute the printed results from the printed rounded inputs so every line adds up |
| 70 | Low | novice | Practise skill 1 | After five finished problems the clean-answer circles were still empty because guided answers do not count, so progress felt stuck | Show a visible mark for each guided type completed |
| 71 | Low | novice | Do task, hand values 2 and 3 | The page shows 2.346 and 2.899 kg/km but its printed inputs give 2.347 and 2.900 | Compute the displayed results from the printed inputs |
| 72 | Low | novice | Review question 3 | The text says N1 = 101 % while the data chip says 101.2 % | Use the same figure in both places |

### Outcomes of round 2 (written by the builder)

| # | Outcome |
|---|---|
| 1, 2, 3, 6, 7, 10, 45, 49 | Fixed. The shared player now reads a problem's own method (main `32d15f9`), and f2 has one for slopes, one for integrals and one for totals between two times. `test/method.mjs` opens all 15 formulas on the built page: each shows its own line first, and its own line after a miss with no name. |
| 4, 5, 12, 37, 67 | Fixed. The card reads "About 60 to 120 min". #5, trying a problem on your own first: shared, the player sets the order. |
| 8, 9, 19, 20, 26, 47 | Fixed. Six hand steps before the model opens: the burn by minute 22 as an area, the cruise flow as a slope, kg per km out and home, the fuel free to burn, the minute. The page no longer gives the burn or the flow. The model then checks the minute. |
| 11, 13, 48 | Fixed. Two steps: the square with t = 3 and slope 6, then the rule with a number in front. "Explain again, slower" explains the square again. #11, a way to skip the algebra: not added, because skill 6 and the exit level need it. The cut caption: shared (f2-KCR-11). |
| 14 | Fixed. The first line says progress is saved and to stop after any problem; the counting rules come last. |
| 15, 70 | Shared (f2-KCR-26). Approved rule: a clean guided answer finishes a type; three clean on your own are still needed. |
| 16, 34, 46 | Fixed. The two problems with no power are gone, the worked example always has a power, and the first problem has one term. Totals between two times are a type of their own with their own method. A worked example for a type met later: shared (f2-KCR-24). |
| 17 | Fixed. Every formula's first line is now a real first step, such as "Integral of t²: t³/3". |
| 18 | Fixed. The board opens with a × t − c × t², the voice says to put each time in, and the question prints the first sum: 2.0 × 900 − 0.0004583 × 900² = 1,429 kg. |
| 21, 30, 41, 51, 59, 65, 69, 71 | Fixed. Each result is computed from the printed values. `test/sums.mjs` works every printed sum in the Watch and the Do again. |
| 22, 44 | Shared (f2-KCR-11, f2-KCR-34). |
| 23, 50 | Fixed. The arrow touches the curve before minute 22. |
| 24 | Fixed. It now says take-off, or two minutes at take-off flow; the simplifications say that the flow is held. |
| 25 | Fixed. −2.576 has its own message. |
| 27, 28 | Shared (f2-KCR-25). |
| 29, 55 | f2's own fault, fixed. Focus goes to the verdict, which is on the screen; a keyboard test checks it. |
| 31 | Shared (f2-KCR-9). |
| 32, 58 | Fixed. The labels say going out or coming home and stand above the box; a screen reader also hears the unit. |
| 33 | Shared (f2-KCR-15). |
| 35 | Partly. The voice no longer gives the start flow again, and step 9 uses 5t², not the asked c × t². The average height stays in the Watch: Practise needs it, and the unit rule is that the Watch teaches it first. |
| 36 | Fixed. Step 15 now asks for the fuel burned between 5 and 15 minutes (870 kg). Squaring the difference of the times has its own message. |
| 38 | Fixed. Sentences, labels and method lines say a × t. Answers in letters keep "at − bt²/2", as the learner types them. One hint in Practise, skill 4, still said "gives at"; found when all outcomes were checked again, and fixed. |
| 39 | Fixed for dm/dt. Symbols in the voice: shared (f2-KCR-29). |
| 40 | Fixed. The crew open the throttle, or ask for less thrust; "power" is the exponent. |
| 42 | Fixed: b + kt² has its own message. No number example added: the Watch is at its word limit, and step 9 has just shown the same rule forwards. |
| 43 | Not changed. The Do now needs an area, a slope and chained rates, so Practise comes first. The part list opens it at any time. |
| 52 | Shared (f2-KCR-28). The first line of Practise already says to stop after any problem. |
| 53, 60 | Fixed. The end screen's meter has its needle and reads 2.576 kg/s. |
| 54 | Fixed. A prediction before minute 22 gets a reminder and is not saved. |
| 56 | Shared (f2-KCR-27). |
| 57 | Fixed. The lowest flow, the first flow and the triangle alone each have a message. |
| 61 | Shared (f2-KCR-30). |
| 62 | Shared (f2-KCR-32): the player names the steps by chapter; a unit can't set a title. |
| 63 | Shared (f2-KCR-31). |
| 64 | Fixed. The first label is now "From the t² term". |
| 66 | Shared (f2-KCR-13): the second sentence is the player's. f2's own sentence stays, because 3 figures on the way can miss. |
| 68 | Fixed: "between = later total − earlier total". The longer sentence does not fit a phone; the voice and the question say it in full. |
| 72 | f1's text (f2-KCR-33): it prints 101 % in the sentence and 101.2 % in the list. |

### Learning gate (novice: P1, no prior context, Watch to Do)

- Status: complete · exit task completed: **yes**
- First-try results:
  - Review 1, convert with unit factors \| right \| 968 L
  - Review 2, turn a formula round \| wrong \| (m-m0)/Wf, sign the wrong way round
  - Review 3, tip speed \| right \| 380 m/s
  - Watch step 2, guess \| wrong \| about twice the average
  - Watch step 4, take-off flow \| right \| 2.58 kg/s
  - Watch step 9, slope formula \| wrong \| a - ct, forgot the 2
  - Watch step 11, climb fuel \| right \| 1740 kg
  - Watch step 13, integrate b + kt \| wrong \| b + kt^2/2, left b without t
  - Watch step 16, fuel per kilometre \| wrong \| 0.0026, forgot to multiply by 1,000
  - Skill 1 worked example, cruise flow \| right \| 0.838 kg/s
  - Skill 1 guided, cruise flow \| wrong \| 47 for the time, left it in minutes
  - Skill 1 guided, helicopter flow \| right \| 0.102 kg/s
  - Skill 1 guided, gas turbine speed-up \| right \| 3.83 rpm/s
  - Skill 1 guided, oil use \| right \| 0.257 L/h
  - Skill 1 own, gas generator speed-up \| right \| 2366 rpm/s
  - Skill 1 own, oil use \| right \| 0.283 L/h
  - Skill 1 own, core speed-up \| right \| 732 rpm/s
  - Skill 2 worked example, climb flow \| right \| 2.17 kg/s
  - Skill 2 guided, climb flow \| right \| 2.07 kg/s
  - Skill 2 guided, slope from a graph \| right \| 1.274 kg/s
  - Skill 2 guided, cubic speed curve \| wrong \| 407 for the t cubed term, forgot to square t
  - Skill 2 guided, business jet flow \| right \| 0.306 kg/s
  - Skill 2 own, slope from a graph \| right \| 0.127 kg/s
  - Skill 3 worked example, climb fuel \| right \| 1535 kg
  - Skill 3 guided, climb fuel \| right \| 1734 kg
  - Skill 3 guided, two rectangles \| right \| 1656 kg
  - Skill 3 guided, area from a graph \| right \| 122.3 kg
  - Skill 4 worked example, fuel between two times \| right \| 1581 kg
  - Skill 4 guided, fuel between two times \| wrong \| 1781 for the first total, forgot to divide by 2
  - Skill 4 guided again, fuel between two times \| right \| 930 kg
  - Skill 5 worked example, fuel per kilometre \| right \| 2.387 kg
  - Skill 5 guided, fuel per kilometre \| right \| 2.687 kg
  - Skill 6 worked example, dm/dt of kt \| right \| k
  - Skill 6 first step shown, metal temperature \| right \| c + at - bt^2/2
  - Do prediction \| wrong \| 240 min, a guess from the half-full gauge
  - Do hand value 1, fuel left \| right \| 18151 kg
  - Do hand value 2, fuel per kilometre out \| right \| 2.347 kg/km
  - Do hand value 3, fuel per kilometre home \| right \| 2.9 kg/km
  - Do final, last safe minute \| wrong \| 215 min, one minute too late
  - Do last question, why home costs more \| right \| each kilometre takes more seconds at the same flow
- Stuck points:
  - Watch step 9 \| Step 8 went too fast and I left out the 2; the message "the slope of t² is 2t" got me unstuck
  - Watch step 13 \| I did not see that a steady flow b also adds up over time; the wrong-answer message told me b becomes bt
  - Practise skill 2 \| The problems kept coming and I got bored, so I used Jump to skill and sampled skills 3 to 6 without mastering them
  - Do task, last safe minute \| I could not see how to combine the three hand values into a minute, so I stepped the slider and corrected 215 to 214 from the feedback

### Scores (1–10) and cost

| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |
|---|---|---|---|---|---|---|---|---|---|
| P1 | 7 | 8 | 7 | 7 | 7 | complete | 1 | $3.21 | `82245006875a` |
| P2 | 7 | 8 | 6 | 6 | 6 | complete | 1 | $2.45 | `9b4fc8f4c001` |
| P4 | 8 | 7 | 7 | 7 | 7 | complete | 1 | $2.40 | `7f65138df043` |
| P5 | 8 | 9 | 8 | 8 | 7 | complete | 1 | $3.01 | `1b8920d22376` |
| P6 | 7 | 8 | 7 | 7 | 5 | complete | 1 | $2.63 | `294206d48c6f` |
| P7 | 7 | 8 | 8 | 8 | 7 | complete | 1 | $2.39 | `98222f3e291f` |
| P13 | 6 | 8 | 7 | 6 | 8 | complete | 1 | $1.50 | `45b2ecd5bb70` |
| novice | 7 | 8 | 7 | 6 | 8 | complete | 1 | $2.55 | `e3ec37f07b0a` |
