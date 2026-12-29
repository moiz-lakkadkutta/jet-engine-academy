# Foundations: maths, physics & computing

**Status: built (v1).** `index.html` is the full learning page: 13 lessons, a live 3D engine with a complete 2D fallback, 25 instruments and mini-interactives, predicts, try-it tasks with specific feedback, quizzes, a nine-check capstone design review, and a lab of 11 executed notebooks, a CAD worksheet and six kitchen-table experiments. Build notes, deviations and test results: `design/BUILD-NOTES.md`. Design spec: `design/spec.md`.

## How to use it

- **Open `index.html`** in any modern browser (it is one self-contained file; it fetches three.js from a CDN and falls back to flat drawings if it cannot). Start at the home screen's question, or press **Tools** to pick any of the 13 tools. Progress is shared with the knowledge tree (`jet-tree-learned` in local storage).
- **Pick who you are** in the Tools sheet ("New to this", "Student", "Researcher"): it folds or unfolds the deeper blocks in every lesson. "I know this: test me" jumps straight to the check.
- **Each lesson has seven beats:** Hook, Intuition, In the engine, The maths, Try it, Go deeper, Check. The first four sit over the live engine; the reading beats open a calm desk page.
- **Then apply it:** `#capstone` is the fan-blade design review (nine checks, a sign-off sheet). `#lab` lists the notebooks, CAD and experiments with copyable first cells.
- **Practical work** is in `exercises/` (see its README): `pip install -r exercises/requirements.txt`, then `jupyter lab`.
- **Rebuilding the page:** edit `src/` (`src/js/*.js`, `src/style.css`, `src/page.html`) and run `python build.py`. The page's own self-test runs from the browser console with `__jet.selfTest()`.

## Scope

The toolkit every later module leans on: algebra and units, calculus, linear algebra, ODEs and PDEs, Newtonian mechanics and vibration, probability, numerical methods, optimisation and scientific Python, plus CAD. Taught "just enough, just in time" with jet-engine examples (blade-tip speed, spool inertia, thrust unit conversions), climbing to continuum mechanics and spectral methods needed for PhD-level CFD and structures. Practical: a set of Python notebooks that become the computing backbone for every other module.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| f1 | Algebra, trigonometry & units | Beginner | none | yes |
| f2 | Calculus | Beginner | f1 |  |
| f5 | Newtonian mechanics & statics | Beginner | f1 |  |
| f3 | Vectors & linear algebra | Intermediate | f2 |  |
| f4 | Ordinary differential equations | Intermediate | f2 |  |
| f6 | Dynamics & vibration basics | Intermediate | f5, f4 | yes |
| f7 | Probability & statistics | Intermediate | f2 |  |
| f9 | Scientific programming in Python | Intermediate | f2 | yes |
| f10 | Engineering drawing & CAD | Intermediate | f1 | yes |
| f8 | Numerical methods | Advanced | f3, f4 | yes |
| f13 | Optimisation methods | Advanced | f3, f8 |  |
| f11 | Tensor calculus & continuum mechanics | Graduate | f3, f4 |  |
| f12 | PDEs & spectral methods | Graduate | f4, f8 |  |

## What's inside

- `index.html`: the module's learning page (self-contained, about 520 KB, opens in any browser)
- `src/`, `build.py`: the page's source, concatenated into `index.html`
- `models/`: notes on the procedural 3D models (the code is inline in the page)
- `exercises/`: 11 notebooks (F01 to F11) with hidden worked solutions and a `solutions/` folder, the `jetlab` library and its tests, synthetic data with generators, the CAD worksheet (`cad/`), kitchen-table experiments (`experiments/`)
- `design/`: `spec.md` (the binding design spec) and `BUILD-NOTES.md`
- `assets/`: empty (no remote or bundled images are needed)

## Everyday ideas in this module

| Tool | Everyday hook | The surprise |
|---|---|---|
| f1 Units & angles | A recipe that mixes cups and grams | Fan and core spin at very different rpm, yet their tips move at about the same speed |
| f2 Calculus | Speedometer and odometer | Take-off, the thirstiest moment, burns under 2% of the fuel |
| f5 Forces | A shopping trolley pushing back; a balloon let go | The nozzle is pushed backwards; at full thrust the front mount pulls the engine down |
| f3 Vectors | Rain hitting your face when you run | A parked engine's blade tips feel Mach 1.3 |
| f4 ODEs | A cup of tea cooling | Add the milk now for hotter tea later; 80% fan speed is only about 59% of the thrust |
| f6 Vibration | A child on a swing | Spin faster, past resonance, and the shaking calms down |
| f7 Probability | A weather forecast | Armour the places with no bullet holes; a 99% accurate alarm is wrong 10 times in 11 |
| f9 Python | A calculator that remembers every step | 0.1 + 0.2 is not 0.3 |
| f10 Drawing & CAD | Lego instructions | The tightest gap comes after a throttle chop and re-slam, not at full power |
| f8 Numerical methods | Tuning a guitar | Two right answers; a smaller step can give a worse derivative |
| f13 Optimisation | Walking downhill in fog | Steepest is not fastest; the best design sits on a limit; ten million gradients for the price of one |
| f11 Tensors | Sand that looks smooth from afar | Twisted chalk breaks in a 45° spiral; ring stress ignores size |
| f12 PDEs | Ink spreading in water | Twice as thick takes four times as long; the 9% overshoot never goes away |

Follow the course style guide in the root README.
