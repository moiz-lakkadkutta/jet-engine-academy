# c5 · brief: "The price of every squeeze"

Unit id `c5` · module `03-cycle-and-performance` · exit level **L2**. Topic bank row c5 (narrated-lessons §9): component losses and polytropic efficiency.

## Story

- **Chapter:** Ch 4 · Cycle & performance · *Where the fuel goes* · role: performance engineer (`design/story.md` §5).
- **Act beat:** Act II, *Learn its language*. The cycle in c2 used perfect parts. ESN 011's parts are real, and each one takes a little extra.
- **Callbacks:** c2 (the ideal squeeze: T₂ ÷ T₁ = the pressure ratio to a power), t1 (work = cp × temperature rise). Forward: c6 (the whole engine with real parts), m1 and m3 (both already use the small-step efficiency for blades).

## Hook

At take-off, ESN 011's high-pressure compressor squeezes air to 17.31 times its pressure. A perfect compressor would heat it to 853 K. The real air comes out hotter. How much, and where does the extra heat come from? The calculation answers it (938.3 K, so 85.5 K more): every small step wastes a little, and the waste makes the air hotter for the next step, which then costs more.

## Watch (≤ 4 min to listen, about 14 with the questions)

| Step | Ch | What happens | Asks |
|---|---|---|---|
| 0 | opening | Elling, 1903 (below) | |
| 1 | 0 · Hotter than perfect | The perfect exit, 853 K. The real air comes out hotter: by how much, the page doesn't say yet | |
| 2 | 0 | Many good steps in a row, each 90 %. How good is the whole? | guess: better, the same, worse (never marked) |
| 3 | 1 · One number for the loss | Efficiency of a compressor = perfect rise ÷ real rise. Engineers call it isentropic: perfect means no entropy made | |
| 4 | 1 | Air at 300 K is squeezed 4 times. A perfect squeeze ends at 445.8 K; this one is 90 % efficient. The real exit? | number: 462.0 K |
| 5 | 2 · Add the steps up | A second step, the same: 4 times, 90 %. It starts at 462.0 K. How many kelvin does it add? | number: 249.5 K (wrong belief: 162.0 again) |
| 6 | 2 | Now the whole: perfect 362.5 K, real 411.5 K. Its efficiency? | number: 88.1 %, below both steps |
| 7 | 2 | **Asks first, silent prompt:** the same 16 times, in more and smaller steps, each still 90 %. What happens to the whole? | choice: falls and then settles (85.6 %), falls to nothing, goes back up to 90 % |
| 8 | 2 | Very small steps: small-step efficiency, called polytropic. The loss goes into the power. The learner writes T₂ ÷ T₁ | formula: PR^(k ÷ e), k = 0.2857 for air |
| 9 | 3 · Why engineers use it | Back to ESN 011: 377.6 K, 17.31 times, small steps 89.5 % efficient. The exit? | number: 938.3 K; then the page says 85.5 K hotter than perfect |
| 10 | 3 | Turn the rule round: how hard may you squeeze, if the metal sets the temperature? PR = (T₂/T₁)^(e ÷ k). The board works step 9 backwards: 938.3 ÷ 377.6 = 2.485, and that gives 17.31 again | |
| 11 | 3 | Two compressors: A squeezes 4 times and is 87.3 % as a whole, B squeezes 17.31 times and is 84.7 %. Whose blades are better? | choice: the same (wrong belief: A) |
| 12 | 3 | A turbine turns the fraction over: real fall ÷ perfect fall; in small steps e multiplies the power. Each step's waste is heat that the next step can still use. So the whole turbine is ... than its steps | choice: better |
| 13 | 3 | Close: name the price of every squeeze; go and practise | |

Every number from calc.js (JetRef + declared assumptions). Spoken sentences ≤ 20 words, `data-at` / `data-hi` cues on every picture.

- **Order of the giveaways:** step 1 gives neither the real exit nor an efficiency; step 6 is the first to show that the whole is below its steps; step 7's curve waits for the tap; 84.7 % first stands in step 11, whose question is about the blades.
- **More steps is not a reason to build fewer** (step 7's answer says so): one step of 16 could never be 90 % efficient. The step efficiency is what stays the same in this thought experiment.

## Skills (5)

| Id | Kind | Skill | Three types (one mission) | Machines (rule 7) |
|---|---|---|---|---|
| `c5.exit` | number | Exit temperature of a real compressor | exit from isentropic efficiency; work per kilogram; two steps in a row | airliner HP compressor, turbocharger, industrial gas turbine, helicopter engine |
| `c5.meas` | number | Efficiency from measured temperatures | compressor efficiency; extra heat above perfect; turbine efficiency | test-rig compressor, turbocharger, fan, test turbine |
| `c5.poly` | number | From small-step efficiency to the whole | exit temperature; whole efficiency; highest pressure ratio for a given exit temperature | airliner HP compressor, booster, industrial compressor |
| `c5.turb` | number | Turbine exit temperature with losses | exit from isentropic efficiency; exit from small-step efficiency; work per kilogram | HP turbine, power turbine, turbocharger turbine |
| `c5.derive` | formula | Rearrange and derive | real exit from T₁, T₂s and η; T₂/T₁ with e; the turbine's exit | compressor and turbine |

Everything asked is taught in Watch: ratio of rises (3), work = cp × rise (t1, repeated in 3), steps (5, 6), power with e (8), the same turned round (10), turbine, both efficiencies (12). No type needs a logarithm: "small-step efficiency from a measured exit" was dropped for that reason.

## Do: design task "Hot day, same metal"

A runway at 35 °C. The air reaches the high-pressure compressor at 403.8 K instead of 377.6 K. The last disc may see at most 900 K (declared assumption for the task, not a real ESN 011 limit). Small steps 89.5 %. Find the highest pressure ratio, rounded down to one decimal.

By hand first, graded: the temperature ratio allowed (2.229); the pressure ratio (12.31, the exact limit); the whole efficiency there (85.4 %). Rounding it down to **12.3** is the learner's own last step. Then the live model: exit temperature against pressure ratio, with the perfect line beside it. The why: hot air in means less squeeze for the same metal, and better blades buy squeeze back.

**Deck:** none (one compressor, constant properties; the Do stays in the unit page).

- Changed from the first draft (377.1 K, 940 K, answer 17.4): Watch says 17.31 times gives 937 K, so that answer could be guessed.
- Checked: at 12.3 the exit is 899.7 K, at 12.4 it is 902.0 K. With 3 figures (2.23) 12.33, still 12.3. Slips: perfect formula 16.5, 0.895 used as isentropic 13.4, e on the wrong side 23.0. All far away.
- Also declared: inlet temperature scales with the outside temperature, 308.15 ÷ 288.15, at the same fan and booster pressure ratios.

## Exit level

L2: find exit temperature and work with either efficiency, convert one to the other, and explain why the whole differs from its steps.

## Review

`c2.squeeze`, `t1.work`

## Personas

Core P1, P2, P4, P5, P6, plus:

- **P3** second-year aerospace undergraduate: exam depth against Saravanamuttoo ch. 2 (polytropic efficiency, compressor and turbine).
- **P7** engineer who is not a native English speaker: "isentropic", "polytropic" as technical words, and the spoken form.

## Pictures

- All in `pics/squeeze.js` (bars, curves, the compressor) and `pics/do.js`.
- Hook: compressor drum and casing cut open, air in cool, out hot (JetTemp). The drum turns and the colour warms along it. Tagged `data-obj`, `data-on`, `data-by`. It must not show 84.7 %, 938 K or 85 K.
- Bars of heat on one scale: ink is what a perfect squeeze needs, orange with an edge is the extra.
- The whole against the number of steps (step 7), and against pressure ratio: compressor falling, turbine rising (step 13).
- Do: the real and the perfect exit temperature against the metal's limit.

**New pics primitives:** none

## The opening, fact by fact

Ægidius Elling, Norway, 1903. No live lesson tells it.

- **A:** L. E. Bakken and others, "Centenary of the First Gas Turbine to Give Net Power Output: A Tribute to Ægidius Elling", ASME GT2004-53211, 2004. **Only the abstract read** (publisher's record at Crossref); the paper is behind a paywall.
- **B:** *Store norske leksikon*, the Norwegian encyclopedia, "Ægidius Elling", https://snl.no/Ægidius_Elling (text read in Norwegian).
- **C:** *Teknisk Ukeblad*, "Gassturbinen 100 år", 19 February 2003, https://www.tu.no/energi/gassturbinen-100-ar/517988.
- **D:** NTNU, the Norwegian University of Science and Technology, https://ntnu.edu/nfts/about.

| Said or drawn | The source |
|---|---|
| Norway, 1903; an engineer, Ægidius Elling | A, B, C |
| The compressor wanted more power than the turbine could give | B ("krevde mer effekt enn det turbinen kunne yte"); C says it of many others too |
| So he changes both | B: "Altså måtte kompressor og turbin forandres. Han lyktes med begge deler" |
| Six wheels, one after the other, squeeze the air | D (six radial stages); *Teknisk Ukeblad*, undated page (six compressor wheels) |
| 27 June 1903, in the morning, in his workshop | C; the date also in B, from his diary |
| Something is left over: 11 horsepower, taken as compressed air | A (11 hp, compressed air); B, C |

**Words, first version (about 32 s):** "Norway, 1903. A Norwegian engineer wants an engine without pistons. A compressor squeezes air, fire heats it, and a turbine turns. But the turbine must drive the compressor. And the compressor wants more than the turbine can give! So he changes both. Then, one morning in June, the engine runs, and something is left over. Eleven horsepower. Every squeeze has its price. What makes it so high?"

- **Not said:** "the first gas turbine" (older ideas and machines existed; it was the first known to give power beyond its own needs); that it lifted an aircraft; how efficient his compressor was. B gives 0.85 to 0.87, but water was sprayed in between the stages (D), so it isn't this lesson's efficiency.
- **Sources disagree** on the shape of the turbine (B and D inward, C axial), on the temperature (400 °C in D, under 500 °C in C) and on the year of the 44 hp (1904 in A, 1906 in B). None of these is said, and the turbine is drawn as a plain wheel.
- **A trap that stays closed:** the opening never says that later steps cost more, or that many steps are worse or better. Step 2 asks that.

## Missions: build Elling's engine

| Mission | Part |
|---|---|
| Watch | the bench and the shaft |
| c5.exit | the first compressor wheel |
| c5.meas | thermometers |
| c5.poly | the other five wheels |
| c5.turb | the turbine wheel |
| c5.derive | the fire |
| Do | the air hose: 11 horsepower left over |

## To play with, in 3D: "Stack the squeezes" (steps 10 and 13, which ask nothing; never at an open question)

A drum of up to 14 equal steps, each the pressure ratio 17.31^(1/11). Lever 1: how many steps. Lever 2: blades (poor 80 %, good 89.5 %, excellent 95 %). Behind each step stands a bar: perfect work, with the extra on top. No numbers on it.

| To find | Answer (computed) |
|---|---|
| the step that costs twice as much as the first | step 10 with good blades, step 9 with poor ones |
| blades that make the last bars shorter although the squeeze is the same | excellent: step 11 costs 2.18 times step 1, not 2.28 |
| the whole gets worse while every step stays as good | add steps with any blades |

Eleven equal steps are the lesson's, not ESN 011's real stages (m3's do equal work, with falling pressure ratios). The panel says so.

## Numbers, and the model each comes from

- **One model in the whole lesson:** constant cp 1004.5 J/(kg·K), γ 1.4, exponent 1/3.5 for air; for hot gas cp 1148, γ 1.333 (JetRef const). All temperatures are total temperatures.
- **Inlet at take-off 377.6 K, the engine model's number**, as in m3 and m4: one place, one number. Declared in calc.js like m3's, checked against the engine model in test/referee.mjs. (Constant cp all the way from the fan would give 377.1 K.) Exit 938.3 K, perfect 852.8 K, extra 85.5 K, whole 0.8475. Rounded values from the page must pass everywhere.
- **JetRef's own T3 at take-off is 899.6 K**, because in the engine model cp rises with temperature. Said once, in step 9's "Explain again", never beside 938 in one calculation.
- Example: 300 K, two steps of 4, each 0.90: 462.0 K, 711.5 K; perfect 662.5 K; whole 0.8809. In 4 steps 0.869, 8 steps 0.863, 16 steps 0.860, without end 0.856.
- Turbine with small steps 0.90 and exponent 0.25: pressure ratio 4 gives 0.915 for the whole, 16 gives 0.928.
- Slips to name: ideal rise × η; the turbine's fraction for a compressor; celsius in a ratio; 1/3.5 rounded to 0.29; hot gas γ for air; polytropic in the place of isentropic; the second step's rise copied from the first.
- `c5.meas` subtracts two temperatures: it asks for the extra only where it is large, with a tolerance of 2 %, and reminds of 4 figures. The kit needed no change.
- **One symbol for the exponent: k = (γ − 1)/γ.** A rounded 1/3.5 would fail the formula check, a letter does not.

- 3D: eleven steps of 89.5 % each are not small-step 89.5 % (933.5 against 937.0 K by ant-22's sum). No number is shown there, and none may be added.

## What it leaves out

Why blades lose (m7), mechanical losses and burner and duct pressure losses (c6), cp that changes with temperature (only named), cooling between the steps (named only as something else), the reheat factor as a word.

## Minutes, first guess

Check 3, Watch 14, 15 problems 30, Do 10: about 55 to 60. Counted at the end, in one commit.

## Voice

Opening + 13 steps, at most 4,000 characters. Step 7's prompt silent. Hope says "a Norwegian engineer"; the name stands on the screen only, because its pronunciation is unchecked.
