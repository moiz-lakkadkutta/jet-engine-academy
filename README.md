# Jet Engine Academy

A from-scratch-to-PhD course on jet engines: theory, practice, interactive 3D models and hands-on exercises, organised as a knowledge tree of 171 concepts in 13 modules.

- **Start here:** open [`knowledge-tree/index.html`](knowledge-tree/index.html) in a browser. It is the brain map of the whole course: beginner concepts at the hub, PhD topics at the rim, prerequisite links between them.
- **Machine-readable tree:** [`knowledge-tree/tree.json`](knowledge-tree/tree.json) (every concept with id, level, prerequisites, summary and hands-on exercise) and [`knowledge-tree/modules.md`](knowledge-tree/modules.md).
- **Module status:** [`modules.json`](modules.json).

## Levels

| Level | Name | Roughly |
|---|---|---|
| 1 | Beginner | School maths and curiosity |
| 2 | Intermediate | Core undergraduate |
| 3 | Advanced | Final year and MSc |
| 4 | Graduate | MSc and early PhD |
| 5 | PhD / research | Open questions and frontier methods |

## Modules

Study order runs in six waves; modules in the same wave can run side by side.

| Wave | Modules |
|---|---|
| 1. Start here | Foundations, Architectures & history |
| 2. Core science | Thermofluids, Materials & manufacturing |
| 3. Engine core | Cycle & performance, Turbomachinery, Combustion & fuels |
| 4. Hot section & structure | Heat transfer & cooling, Structures & rotordynamics |
| 5. Integration | Inlets, nozzles & acoustics, Controls & sensors |
| 6. Life & frontier | Testing, certification & MRO, Future propulsion |

| Module | Concepts | Status |
|---|---|---|
| [Foundations: maths, physics & computing](modules/00-foundations/) | 13 | not started |
| [How jet engines work: architectures & history](modules/01-architectures-and-history/) | 13 | not started |
| [Thermofluids: thermodynamics, fluids & gas dynamics](modules/02-thermofluids/) | 14 | not started |
| [Cycle analysis & engine performance](modules/03-cycle-and-performance/) | 13 | not started |
| [Inlets, nozzles, installation & acoustics](modules/04-inlets-nozzles-acoustics/) | 12 | not started |
| [Turbomachinery aerodynamics](modules/05-turbomachinery/) | 13 | not started |
| [Combustion, fuels & emissions](modules/06-combustion-fuels-emissions/) | 14 | not started |
| [Heat transfer, cooling & secondary air](modules/07-heat-transfer-and-cooling/) | 12 | not started |
| [Materials & manufacturing](modules/08-materials-and-manufacturing/) | 14 | not started |
| [Mechanical design, structures & rotordynamics](modules/09-structures-and-rotordynamics/) | 13 | not started |
| [Controls, sensors & engine systems](modules/10-controls-sensors-systems/) | 13 | not started |
| [Testing, certification, operations & MRO](modules/11-testing-certification-mro/) | 14 | not started |
| [Future propulsion](modules/12-future-propulsion/) | 13 | not started |

## Repository layout

```
knowledge-tree/        brain map (index.html), tree.json, modules.md
modules/NN-name/
  index.html           the module's learning page, self-contained
  README.md            scope, concept list, status
  models/              3D model code or glTF files
  exercises/           notebooks, worksheets, solutions
  assets/              images and data
modules.json           module list and status
```

---

# Course style guide

Every module page in this repo follows these rules. They exist so that a learner who opens any module feels taught by the same brilliant, passionate teacher.

## 1. The teacher's voice

Write as the best teacher you ever had: someone who loves jet engines and can't wait to show you why. Warm, curious, direct, never condescending. Use "you" and "we". Celebrate the beautiful ideas ("this one equation runs every fan on Earth"). Admit when something is genuinely hard and then make it easy.

- Short sentences, plain words. Introduce each technical term the first time with a one-line meaning.
- Never hide the maths, but always say in words what an equation means before and after showing it.
- One idea per screen. No walls of text.

## 2. Everyday life first, then the engine, then the maths

Every concept opens with something the learner has already felt, then shows the same physics in the engine, then formalises it. Examples of the kind of bridge we want:

| Concept | Everyday hook |
|---|---|
| Thrust and momentum | Letting go of an untied balloon; the kick of a garden hose |
| Bypass ratio and propulsive efficiency | Rowing: many slow strokes with a big oar beat frantic splashing with a spoon |
| Compression heating | A bicycle pump getting hot |
| Expansion cooling | A spray can going cold |
| Brayton cycle | A pressure cooker plus a pinwheel |
| Choked flow | A crowd squeezing through a stadium gate: past a point, pushing harder doesn't get more people through |
| Shock waves | A traffic jam forming on a motorway; a boat's bow wave |
| Boundary layer and separation | Honey sliding off a spoon; a car's dirty rear window |
| Compressor stall and surge | A cyclist trying to climb a hill in too high a gear; blowing too hard into a straw |
| Velocity triangles | Rain falling straight down but hitting you at an angle when you run |
| Combustion stoichiometry | A recipe: too much flour or too little egg ruins the cake |
| Atomisation | A perfume spray versus pouring from the bottle |
| Film cooling | Blowing on hot soup; sweat cooling skin |
| Thermal barrier coatings | An oven glove |
| Creep | A bookshelf sagging over years |
| Fatigue | Bending a paperclip back and forth until it snaps |
| Resonance and Campbell diagrams | Pushing a child on a swing at the right moment; a wine glass and a singer |
| Rotordynamics and unbalance | A washing machine walking across the floor on spin |
| Feedback control | Keeping a shower at the right temperature by hand |
| Sensors and thermocouples | A meat thermometer |
| Health monitoring | A smartwatch noticing your resting heart rate creeping up |
| Gearbox in a geared fan | Bicycle gears letting your legs and wheels turn at different speeds |

Each module page should have its own table like this for its concepts.

## 3. Show it working: 3D and interactivity

- Every major concept gets a visual: a 3D model (Three.js, pinned version from cdnjs or jsDelivr), an animated SVG, or a live chart.
- Models must be **interactive**: rotate, zoom, explode into parts, slice with a cutting plane, and switch on flow, temperature or stress colouring.
- Use **sliders that change the physics live**: bypass ratio, pressure ratio, rpm, turbine temperature. The learner should feel cause and effect.
- Colour language shared by all modules: cold air blue, hot gas orange to red, metal in warm greys, the selected or important thing in orange `#ff4f00`.
- Label parts directly on the model; avoid legends where possible.
- Respect `prefers-reduced-motion` and keep pages fast on a phone.

## 4. Structure of each concept

1. **Hook**: an everyday experience or a surprising fact (one or two sentences, plus a picture).
2. **Intuition**: the idea in words and an interactive visual, no equations yet.
3. **In the engine**: where it lives in a real engine, with a 3D model or cutaway.
4. **The maths**: derivation step by step, each step explained in words, with a worked example using real engine numbers.
5. **Try it**: a small interactive or calculation the learner does right on the page, with instant feedback.
6. **Go deeper**: the graduate and research-level view, key papers and textbooks.
7. **Check yourself**: three to five quiz questions, mixing recall and reasoning, with explanations for wrong answers.

## 5. Levels inside a page

Each module page runs from Beginner to PhD. Mark every section with its level (Beginner, Intermediate, Advanced, Graduate, PhD / research) and let the learner filter by level. A beginner should be able to read only the Beginner and Intermediate parts and come away understanding the engine; a PhD student should find the frontier.

## 6. Practical, not just theory

- Every module includes hands-on work: Python notebooks in `exercises/`, open-source tools (SU2, OpenFOAM, Cantera, CalculiX, pyCycle, OpenMDAO), kitchen-table experiments, and real data sets (e.g. NASA C-MAPSS).
- Exercises have worked solutions, hidden until the learner asks.
- Safety first: anything with heat, pressure, fuel or rotating parts says so plainly and recommends supervision.

## 7. Accuracy

Real numbers from real engines, with sources. Say "about" when a figure is typical rather than exact. Link to the knowledge tree ids (e.g. `m4`) so pages connect to the brain map.

## 8. Technical rules for pages

- One self-contained `index.html` per module that opens offline except for pinned CDN libraries.
- Works at 400 px wide and on a laptop, in light and dark themes.
- Navigation: a sticky row of section links, plus "previous / next concept" and a link back to the knowledge tree.
