# Testing, certification, operations & MRO

Status: **first version shipped** (polish in progress).

**Open [`index.html`](index.html) in a browser.** You adopt engine ESN 011 and follow it through its whole life: its first run in the test cell, certification (bird, ice and blade-off), years on the wing, a borescope look inside, an overhaul shop visit, and finally a micro turbojet you run yourself. The rail along the bottom is the engine's life line: EGT margin over about 20,000 flights, with the 14 concepts as stops. Each stop has a hook, the intuition, where it lives in the engine, a hands-on toy, then the maths, a "go deeper" research view and a quiz.

Hands-on exercises (C-MAPSS trend and remaining-life model, gas path solver, engine economics, borescope grading, test cell uncertainty, reliability and ETOPS, and the micro turbojet capstone) are in [`exercises/`](exercises/). The page is whitespace-compacted to stay small; the readable source is `src/index.src.html`, rebuilt with `node src/min.js src/index.src.html index.html`.

## Scope

An engine's life after design: test cells and correlation, the certification basis (EASA CS-E, FAA Part 33), blade-off, bird, ice and endurance tests, reliability and safety analysis, operations and EGT margin, maintenance philosophy and life-limited parts, borescope inspection, shop visits, engine economics, health monitoring, gas path diagnostics, prognostics with machine learning and digital twins. 3D: a test cell walk-through and a borescope view. Practical: NASA C-MAPSS trend analysis, and the capstone of instrumenting a model turbojet.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| o5 | Maintenance philosophy | Intermediate | a2 |  |
| o6 | Borescope inspection | Intermediate | o5 | yes |
| o1 | Test cells & correlation | Advanced | c4, k6 |  |
| o2 | Certification basis | Advanced | a2 |  |
| o7 | Shop visits & overhaul | Advanced | o5 |  |
| o8 | Engine health monitoring | Advanced | k6, o5 | yes |
| o12 | Engine economics | Advanced | o5 |  |
| o13 | Operations & EGT margin | Advanced | c4 |  |
| o3 | Certification tests | Graduate | o2, s10 |  |
| o4 | Reliability & safety analysis | Graduate | f7, o2 |  |
| o9 | Gas path diagnostics | Graduate | o8, c11 |  |
| o14 | Capstone: run a model turbojet | Graduate | o1, k13, c6 | yes |
| o10 | Prognostics & machine learning | PhD / research | o9, f7 | yes |
| o11 | Digital twins | PhD / research | o10, c10 |  |

## Folder layout

- `index.html`: the module's learning page (self-contained, opens in any browser)
- `models/`: 3D model scripts or glTF files
- `exercises/`: notebooks, worksheets and solutions
- `assets/`: images, data files

Follow the course style guide in the root README.
