# Mechanical design, structures & rotordynamics

Status: **built**. Open `index.html` in any modern browser (it loads three.js r147 and fonts from CDNs; without them it falls back to a full 2D drawing).

## How to use

- **First visit:** a 30-second intro hands you the speed lever. Drag it (or press the arrow keys on it) and watch a fan blade's pull grow from a piano to a locomotive.
- **One lever, one rig.** Every concept uses the same spin rig and the same speed lever on the right. The scope (chart panel) appears on "Try it".
- **Seven steps per concept:** Hook, Intuition (feel it), In the engine, The maths, Try it, Go deeper, Check. `[` and `]` step through them; `{` and `}` change concept; `/` searches; `E` explodes the rig; `S` strobes; `L` marks a concept learned.
- **Level filter** (the dots button): hides steps above your level behind a "Show" fold. Nothing is removed.
- **Progress** is saved in your browser and shared with the knowledge tree (`jet-tree-learned`).
- **Hash links:** `#concept=s6&step=try` opens a step directly; `#nogl` forces the 2D drawing; `#rm` reduces motion; `#proof` renders the 3D scene with a Canvas-2D painter for GPU-less screenshots.
- **Self-test:** open the console and run `await __mods.selfTest()` (physics, behaviour and layout checks).
- **Exercises:** `exercises/README.md` (ten Python exercises with solutions, a CalculiX disc, six kitchen-table experiments).
- **Editing:** the page is built from `src/` by `node src/build.js` (see `models/README.md`).

## Scope

Keeping a 10,000 rpm machine in one piece for tens of thousands of hours: centrifugal stress in blades and discs, finite elements, low- and high-cycle fatigue, creep and lifing, fracture mechanics and damage tolerance, blade vibration and Campbell diagrams, rotordynamics, bearings, seals and squeeze-film dampers, lubrication, gearboxes, containment and bird strike, plus probabilistic lifing and mistuning research. 3D: whirling rotor mode shapes and a blade-off event. Practical: CalculiX disc stress and a critical-speed code.

## Concepts (from the knowledge tree)

| Id | Concept | Level | Learn first | Hands-on |
|---|---|---|---|---|
| s1 | Centrifugal stress in blades & discs | Intermediate | f5, x2 | yes |
| s2 | Finite element analysis | Advanced | s1, f8 | yes |
| s3 | Fatigue: LCF & HCF | Advanced | x2 |  |
| s5 | Blade vibration & Campbell diagrams | Advanced | f6, s1 | yes |
| s7 | Bearings, seals & dampers | Advanced | f6 |  |
| s8 | Lubrication & oil system | Advanced | s7 |  |
| s9 | Gearboxes | Advanced | s7 |  |
| s4 | Creep & lifing | Graduate | s3, x3 |  |
| s6 | Rotordynamics | Graduate | f6, s2 | yes |
| s10 | Containment, bird strike & FOD | Graduate | s2, x8 |  |
| s11 | Fracture mechanics & damage tolerance | Graduate | s3 |  |
| s12 | Probabilistic design & lifing | PhD / research | s11, f7 |  |
| s13 | Mistuning & nonlinear dynamics | PhD / research | s5, s6 |  |

## Everyday hooks

| Id | Concept | Everyday hook | The surprise |
|---|---|---|---|
| s1 | Centrifugal stress | Swinging a bucket of water round your head | A thicker ring is no stronger; a pinhole doubles a disc's centre stress |
| s2 | Finite elements | Building a curve out of Lego bricks | One element gets the tip movement exactly right and the root stress 41% wrong |
| s3 | Fatigue: LCF and HCF | Bending a paperclip until it snaps | Ten million vibration cycles take just over two hours |
| s5 | Blade vibration, Campbell diagrams | A singing wine glass; pushing a swing in rhythm | A stiffer blade can be the more dangerous one |
| s7 | Bearings, seals and dampers | Skateboard wheel bearings; a hand pressed into honey | Bearings are deliberately left to float; too much damping is as bad as too little |
| s8 | Lubrication and oil system | Engine oil in a car | Oil is mostly a coolant; its hardest moment is idling down from cruise |
| s9 | Gearboxes | Bicycle gears | Hold a different part still and the same gears give a different ratio and direction; the hard problem is 55 kettles of heat |
| s4 | Creep and lifing | A bookshelf sagging over the years | 15 C hotter halves the life; two minutes of take-off cost more than two hours of cruise |
| s11 | Fracture and damage tolerance | Watching a chip in a windscreen | A cracked disc can be safe; better eyesight beats tougher metal |
| s6 | Rotordynamics | A washing machine walking, then calming, on spin | Above the critical speed the rotor runs smoother; one gram pulls like a grown adult |
| s10 | Containment, bird strike, FOD | A hammer thrower's cage | The blade leaves along the tangent, not outward; a bird is a splash, not a rock |
| s12 | Probabilistic lifing | Light bulbs that "last 10,000 hours" | 999 of 1,000 retired discs were healthy; average inputs fail half the fleet |
| s13 | Mistuning, nonlinear dynamics | A choir a hair out of tune | 1% differences make one blade work up to half as hard again; a tighter clamp damps less |

The page teaches them in this order (it respects every prerequisite).

## Folder layout

- `index.html`: the module's learning page (self-contained, opens in any browser)
- `src/`: the page's sources (CSS, HTML body, JS modules) and `build.js`
- `models/`: how the procedural 3D spin rig is built (no model files: it is generated in code)
- `exercises/`: ten Python exercises and solutions, a CalculiX disc, kitchen-table experiments, data
- `assets/`: images, data files (empty: the page needs none)

Follow the course style guide in the root README.
