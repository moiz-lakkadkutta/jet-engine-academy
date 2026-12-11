# How jet engines work: architectures & history

Status: **built**. The module page is `index.html` ("One Fire"); design and specification in `design/spec.md`; build record in `BUILD-NOTES.md`.

## How to open it

Open `index.html` in any modern browser: double-click it, or serve the repository and visit `modules/01-architectures-and-history/index.html`. It is one self-contained file. It loads three.js (0.147.0) from `cdn.jsdelivr.net` and fonts from Google Fonts. Without a network, or without WebGL, it switches to a full 2D cutaway and stays fully usable. Progress is saved in the browser. When the page is opened from inside this repository, lessons you mark as learned also tick in the knowledge tree (`../../knowledge-tree/index.html`), and the tree's ticks show here.

## What's inside

- **One engine, nine shapes.** A live 3D cutaway that you reshape with the Dial: turboshaft, turboprop, open fan, geared fan, turbofan, low-bypass, turbojet, ramjet, scramjet. A Speed lever sets the flight Mach number. The readouts come from a small cycle model ("napkin model", right to about 10 to 15%, and right about which engine wins).
- **Thirteen lessons in three acts** (one per concept below), then **The Studio**. Each has a hook, intuition, "in the engine", maths, a hands-on "Try it", check-yourself questions, and Graduate / PhD "go deeper" notes, at four depths (Beginner to Graduate).
- **Engine families explorer:** 26 real engines on charts, a size line-up with a human figure, and "Your five".
- **Time rail:** ninety years of engines, from Whittle's W.1 to the GE9X.
- **The Studio (capstone):** seven missions, from a rescue helicopter to Mach 6. Choose an engine, size it, defend your choice, and fly it.
- **Search, keyboard control, reduced motion, light and dark themes, phone layout.**
- **Offline exercises** in `exercises/`: a balloon-rocket experiment, a printable cutaway-labelling worksheet, and a Python notebook (`napkin-engine.ipynb`) with `engines.csv`. See `exercises/README.md`.

## Scope

The orientation module. Thrust from momentum, the five-part gas turbine, station numbering, and every architecture: turbojet, turbofan, turboprop, turboshaft, ramjet and scramjet, APU, multi-spool and geared layouts, afterburning military engines. History from Whittle and von Ohain to the GE9X and geared turbofans, with a comparative tour of today's engine families. Signature 3D model: an explodable turbofan cutaway with animated flow. Practical: identify every module on cutaways and teardown photos.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| a1 | Newton's third law & thrust | Beginner | f5 | yes |
| a2 | Anatomy of a gas turbine | Beginner | a1 |  |
| a4 | Turbojet | Beginner | a2 |  |
| a5 | Turbofan & bypass ratio | Beginner | a4 |  |
| a6 | Turboprop & turboshaft | Beginner | a4 |  |
| a9 | History: Whittle to the high-bypass era | Beginner | a2 |  |
| a3 | Engine station numbering | Intermediate | a2 |  |
| a7 | Ramjets, scramjets & pulse jets | Intermediate | a4 |  |
| a8 | APUs & industrial derivatives | Intermediate | a6 |  |
| a10 | Engine families compared | Intermediate | a5, a9 | yes |
| a11 | Multi-spool & geared architectures | Intermediate | a5 |  |
| a13 | Cutaway & teardown study | Intermediate | a3 | yes |
| a12 | Military engines & afterburning | Advanced | a11 |  |

## Folder layout

- `index.html`: the module's learning page (self-contained, opens in any browser)
- `design/spec.md`: the design specification the page was built from
- `BUILD-NOTES.md`: what was built, deviations from the spec, test results
- `models/`: 3D model scripts or glTF files (the engine is generated in code inside `index.html`, so this is empty)
- `exercises/`: the offline exercises, notebook and data
- `assets/`: images, data files (none needed: the page draws everything itself)

Follow the course style guide in the root README.
