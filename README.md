# Jet Engine Academy

A from-scratch-to-PhD course on jet engines: theory, practice, interactive 3D models and hands-on exercises, organised as a knowledge tree of 171 concepts in 13 modules.

- **Start here:** open [`knowledge-tree/index.html`](knowledge-tree/index.html) in a browser. It is the guided map of the whole course: a clickable engine cutaway, a "next up" suggestion, a six-leg route through the modules, and a concept map and step-by-step list for each module. Tick concepts off as you learn; progress is remembered in your browser.
- **Machine-readable tree:** [`knowledge-tree/tree.json`](knowledge-tree/tree.json) (every concept with id, level, prerequisites, summary, everyday analogy and hands-on exercise) and [`knowledge-tree/modules.md`](knowledge-tree/modules.md).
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

## The quality gate (Moiz's standing rule)

> **Anything that is not up to the standard of a highly interactive, world's-best learning experience and world's-best UI/UX gets rebuilt, rethought, reimagined, even reinvented.**

This gate applies to every page, 3D model, exercise and diagram in this repo, including ones already shipped. "Good enough" is a fail. Before anything is published, review it honestly against these questions. Any "no" means it goes back for a rebuild, not a patch:

1. **Does it teach something in the first 30 seconds?** A newcomer should learn a real idea (not just see a menu) before scrolling. The knowledge tree does this with a guided "follow the air" tour of an engine, showing temperature and pressure as you go.
2. **Is it something you do, not just read?** Every concept has something to drag, play, step through, predict or calculate, with instant feedback.
3. **Is the next step always obvious?** There is a clear "Start here", "Next" and "Go deeper" everywhere, plus a nudge after each thing learned.
4. **Would a 14-year-old and a PhD student both stay?** Everyday analogies up front, rigour one tap away, and levels you can filter.
5. **Is it beautiful and calm?** Consistent colour language, generous space, readable type, smooth purposeful motion, light and dark themes, no clutter.
6. **Does it work perfectly on a phone?** Checked at about 390 px as carefully as on a laptop.
7. **Has it been seen?** Screenshots at desktop and phone widths, in light and dark, of the first screen, a deep section and an open detail view, reviewed and fixed before publishing.
8. **Is it fully immersive?** The subject fills the screen as a living 3D world you can explore (orbit, zoom, explode, throttle), with the lessons floating over it rather than beside it. A flat fallback exists for devices without 3D, but it is the backup, not the experience.
9. **Would you be proud to show it next to the best learning products in the world?** If you hesitate, rebuild it.

Every module page in this repo follows these rules. They exist so that a learner who opens any module feels taught by the same brilliant, passionate teacher.

## 0. The bar: a first-time learner must feel at home in five seconds

The first version of the knowledge tree was a dense radial graph of 171 dots, and it failed this bar. It was rebuilt around the rules below, which every module page must meet before it ships.

- **One obvious first step.** The first screen shows a "Start here" action and a picture of the real thing. A learner never has to work out where to begin.
- **Progressive disclosure.** Show the few things that matter now and reveal the rest on demand. Advanced and PhD material is folded under "Show more" for beginners and open by default for researchers. Never put more than about 15 items in one view.
- **Readable at every size.** All text 14 px or larger, labels never overlapping, nothing that needs zooming to read. On a phone, diagrams either stay legible or switch to a list.
- **Explain, don't just name.** Every concept shows a plain one-line meaning and an everyday analogy ("Think of it like: ...") before any jargon.
- **Two ways in.** A visual map for explorers and a simple step-by-step list for people who want to be told what to do next.
- **Progress you can see.** Learners can tick concepts off; the page remembers (localStorage) and suggests what to do next.
- **Search that forgives.** Search names, meanings and analogies, and say something helpful when nothing matches.
- **Polish is part of teaching.** Smooth, purposeful motion (none under reduced-motion), one colour language, no clutter, light and dark themes both checked.
- **Check before publishing.** Screenshot at desktop (about 1280 px) and phone (about 390 px) widths, in light and dark: the first screen, a deep section and an open detail view. Fix anything cramped, overlapping or confusing before anyone sees it.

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
