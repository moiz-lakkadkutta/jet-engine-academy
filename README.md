# Jet Engine Academy

Learn how jet engines work, from your first sum to PhD research, by following one engine through its whole life.

**▶ Start now: https://moiz-lakkadkutta.github.io/jet-engine-academy/**

It's free, runs in your browser and needs no account or install.

[![Watch the 55-second film: go through a jet engine as the air](docs/film/poster.jpg)](https://moiz-lakkadkutta.github.io/jet-engine-academy/docs/film/breathe-in-16x9.mp4)

**Watch the film** (55 seconds, sound on): [wide](https://moiz-lakkadkutta.github.io/jet-engine-academy/docs/film/breathe-in-16x9.mp4) · [vertical, for phones](https://moiz-lakkadkutta.github.io/jet-engine-academy/docs/film/breathe-in-9x16.mp4)

---

## Your first 10 minutes

1. **Open the course hub** (the link above). It shows the whole journey and where you are on it.
2. **Press the big orange button** ("Start: Knowledge tree" on your first visit, "Continue: …" after that). It opens the knowledge tree, a 3D engine you can spin, zoom and take apart.
3. **Follow one breath of air** through the engine on the guided tour. You'll see the air get squeezed, burned and thrown out the back, with its temperature and pressure at every step.
4. **Press "Next ›"** in the bar at the top of the page. It takes you to the next chapter in order.

The bar has **Hub**, **‹ Prev**, **Next ›**, a shortcut to the simulator that goes with the chapter, and your **Progress code**.

> **The course is being joined up.** The knowledge tree, Cycle & performance (chapter 4), Controls (chapter 11), the Engine Lab and the Engine Workbench already have the bar and show up as links on the hub. The other chapters work fully but don't have the bar yet, and the hub lists them as "Not yet in the new course". Until they move over, open them from **The route** table below.

## The story you're in

You join the team that builds one jet engine, serial number **ESN 011**, a big two-spool airliner turbofan. Each chapter gives you a job on that team, from apprentice to chief engineer. When you finish a chapter you sign one line of the engine's **traveller**, the build card real engines carry through the factory. The hub shows your traveller, so you can see how far you've come.

At the end you stop working on someone else's engine and design your own.

## The route

Thirteen chapters in seven acts, plus a simulator at the end of most acts where you try out what you just learned. Do them in this order. Some advanced ideas link forward to a later chapter; those links say so, and nothing is locked.

| Act | Chapter | You become | Then try it in |
|---|---|---|---|
| Prologue | [Knowledge tree](knowledge-tree/index.html): one breath of air through the engine | Visitor | |
| I · Meet the engine | 1. [Foundations](modules/00-foundations/index.html): the maths, physics and computing you need | Apprentice | |
| | 2. [Architectures & history](modules/01-architectures-and-history/index.html): why engines look the way they do | Architect | |
| II · Learn its language | 3. [Thermofluids](modules/02-thermofluids/index.html): gas laws, flow and shocks in one duct | Flow physicist | |
| | 4. [Cycle & performance](modules/03-cycle-and-performance/index.html): where the fuel goes; you freeze ESN 011's design | Performance engineer | **Engine Lab**: match your cycle to a real engine |
| III · Follow the breath | 5. [Turbomachinery](modules/05-turbomachinery/index.html): fans, compressors and turbines | Blade aerodynamicist | |
| | 6. [Combustion](modules/06-combustion-fuels-emissions/index.html): fire in a hurricane, fuels and emissions | Flame keeper | |
| | 7. [Inlets, nozzles & acoustics](modules/04-inlets-nozzles-acoustics/index.html): the doorways, and the noise | Integration engineer | **[Shape Lab](simulator/shape-lab/index.html)** |
| IV · Survive the fire | 8. [Materials](modules/08-materials-and-manufacturing/index.html): what it's made of and how | Metallurgist | |
| | 9. [Heat transfer & cooling](modules/07-heat-transfer-and-cooling/index.html): how metal survives gas hotter than its melting point | Thermal engineer | |
| | 10. [Structures](modules/09-structures-and-rotordynamics/index.html): stress, vibration and spinning rotors | Stress engineer | **[Life Lab](simulator/life/index.html)** |
| V · Give it a brain | 11. [Controls](modules/10-controls-sensors-systems/index.html): you are the engine's computer for one flight | The FADEC | **[Transients Lab](simulator/transients/index.html)** |
| VI · Live a life | 12. [Testing, certification & MRO](modules/11-testing-certification-mro/index.html): test cell, certification, 20,000 flights, overhaul | Test and fleet engineer | **[Engine Workbench](simulator/workbench/index.html)** |
| VII · What comes next | 13. [Future propulsion](modules/12-future-propulsion/index.html): what replaces ESN 011 | Futurist | **[Experimental Lab](simulator/experimental/index.html)** |
| Finale | [Engine Workshop](simulator/sandbox/index.html): build your own engine, ESN 001 | Chief engineer | |

The Engine Lab opens from chapter 4 (press **Freeze your cycle**, or **Engine Lab** in the top bar).

## How a chapter works

Chapters share one shape, so once you've done one you know the rest:

- **A 3D stage fills the screen** and the lesson floats over it. Drag to spin, scroll or pinch to zoom, and use the controls to explode parts or change the throttle.
- **Each idea starts from everyday life** (a bicycle pump getting hot, a spray can going cold), then shows it in the engine, then gives you the maths.
- **You do something for every idea**: drag a slider, make a prediction, run a calculation, with instant feedback.
- **Levels run from Beginner to PhD.** Filter by level if you want. Beginners can read only the Beginner and Intermediate parts and still understand the engine; the deeper parts are there when you want them.
- **Check yourself** at the end with a short quiz that explains wrong answers.

### Which level am I?

| Level | Roughly |
|---|---|
| Beginner | School maths and curiosity |
| Intermediate | Core undergraduate |
| Advanced | Final year and MSc |
| Graduate | MSc and early PhD |
| PhD / research | Open questions and frontier methods |

If you're new, start at the beginning and stay on Beginner and Intermediate. If you already know thermodynamics, you can still start at the beginning: the story carries through, and you can skim.

## Your progress

- **It saves itself** in your browser as you tick off concepts. Come back any time on the same browser and pick up where you left off.
- **Moving to another device or browser?** Press **Progress code** in the top bar, copy the line of text, and paste it into the same box on the other device. Progress from both is combined; nothing is lost.
- **Clearing your browser data clears your progress**, so copy your progress code first if you want to keep it.
- **Your engine travels too.** When you freeze a cycle or lock a design, links between pages carry it along, so the simulator opens on *your* engine.

## Hands-on work beyond the browser

Each module folder has an `exercises/` folder with worksheets, Python starters, data and worked solutions (open the solutions only after you've tried). For example, [module 03's exercises](modules/03-cycle-and-performance/exercises/) have you build a turbofan model, rebuild it in NASA's pyCycle, and do kitchen-table experiments. Anything involving heat, pressure, fuel or spinning parts says so plainly: do those with supervision.

## Run it on your own computer (optional)

You only need this if you want to work offline or change the course.

1. Download the repository: **Code → Download ZIP** on GitHub, then unzip it. Or run `git clone https://github.com/moiz-lakkadkutta/jet-engine-academy.git`.
2. In a terminal, go into the folder and run `python3 -m http.server 8000`.
3. Open **http://localhost:8000/** in your browser.

Double-clicking `index.html` also works for most pages, but a local server is more reliable, and progress saved through a server stays separate from progress on the public site. The 3D pages load one library ([three.js](https://threejs.org)) from the internet the first time, so go online once.

## Troubleshooting

| Problem | Fix |
|---|---|
| The 3D engine doesn't appear | Use a recent Chrome, Edge, Firefox or Safari with hardware acceleration on. Pages fall back to flat pictures on devices without 3D. |
| My progress is gone | Progress lives in one browser on one device. Paste your progress code there, or open the course in the browser you used before. |
| A page is slow on my phone | Chapters are big because everything is in one file. Wait for the first load; after that it's fast. A laptop gives the best 3D. |
| A number looks wrong | Tell us (below). The course uses real numbers from real engines and fixes errors quickly. |

## Found a mistake or have an idea?

Open an issue at https://github.com/moiz-lakkadkutta/jet-engine-academy/issues and say which page, what you saw and what you expected. Screenshots help.

---

# For course authors

Everything below is for people who write or change the course. Learners can stop here.

- **Start with [`CLAUDE.md`](CLAUDE.md).** It lists what to read first, the lane rules, and how to build and test (`node tools/test.mjs` must pass before and after every change).
- **The story:** [`design/story.md`](design/story.md) (ESN 011, the acts, each chapter's copy).
- **Shared code:** [`kit/`](kit/README.md) (physics, design system, course bar, reference numbers) and [`simulator/core/`](simulator/README.md) (the engine model every simulator shares).
- **The concept tree:** [`knowledge-tree/tree.json`](knowledge-tree/tree.json) has all 171 concepts with id, level, prerequisites, summary, analogy and exercise; [`knowledge-tree/modules.md`](knowledge-tree/modules.md) lists them by module; [`modules.json`](modules.json) lists the modules.

## Repository layout

```
index.html             the course hub (built from hub/src)
hub/                   hub sources
knowledge-tree/        the 3D knowledge tree, tree.json, modules.md
modules/NN-name/
  index.html           the chapter page, one self-contained file
  README.md            scope, concept list, status
  models/              3D model code or glTF files
  exercises/           worksheets, notebooks, data, solutions
  assets/              images and data
simulator/             Engine Workbench (and Engine Lab view), Shape Lab, Life Lab,
                       Transients Lab, Experimental Lab, Workshop (sandbox), core
kit/                   shared physics, design system, course bar, reference numbers
design/                story bible and design notes
tools/                 build, test and page registry
modules.json           module list
```

## Modules by folder

| Module | Concepts |
|---|---|
| [Foundations: maths, physics & computing](modules/00-foundations/) | 13 |
| [How jet engines work: architectures & history](modules/01-architectures-and-history/) | 13 |
| [Thermofluids: thermodynamics, fluids & gas dynamics](modules/02-thermofluids/) | 14 |
| [Cycle analysis & engine performance](modules/03-cycle-and-performance/) | 13 |
| [Inlets, nozzles, installation & acoustics](modules/04-inlets-nozzles-acoustics/) | 12 |
| [Turbomachinery aerodynamics](modules/05-turbomachinery/) | 13 |
| [Combustion, fuels & emissions](modules/06-combustion-fuels-emissions/) | 14 |
| [Heat transfer, cooling & secondary air](modules/07-heat-transfer-and-cooling/) | 12 |
| [Materials & manufacturing](modules/08-materials-and-manufacturing/) | 14 |
| [Mechanical design, structures & rotordynamics](modules/09-structures-and-rotordynamics/) | 13 |
| [Controls, sensors & engine systems](modules/10-controls-sensors-systems/) | 13 |
| [Testing, certification, operations & MRO](modules/11-testing-certification-mro/) | 14 |
| [Future propulsion](modules/12-future-propulsion/) | 13 |

Folder numbers are the original module numbers; the learning order is the route above (Inlets, nozzles & acoustics comes after Combustion, and Materials before Heat transfer).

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
