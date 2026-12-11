# Handoff: Architectures & history module ("One Fire")

- Branch: `claude/project-thread-xz2zw4` · PR: https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/11 (clean, no CI, ready to merge)
- Published page: https://claude.ai/artifact/HQbGKeiNe8YxcFdDAuYFJh (artifact slug 84dd70f9-cc5c-4213-ad0a-265fc4deb5b2)
- Folder: `modules/01-architectures-and-history/`

## Done
- `index.html` (489 KB, minified, self-contained): one 3D engine that morphs through nine architectures (turboshaft → prop → open fan → geared → turbofan → low-bypass → turbojet, plus ramjet and scramjet) with a Mach lever and live physics; 13 lessons a1–a13 (hook, intuition, maths, try-it, go deeper, quiz); station pins, exploded and heat views, history timeline, engine families comparison, seven-mission design studio; 2D SVG fallback; progress syncs with the knowledge tree (`jet-tree-learned`).
- `exercises/`: Python notebook with hidden solutions (15 checks pass), balloon thrust sheet, cutaway worksheet, `engines.csv`.
- `design/spec.md` (Fable spec), `design/critique-1.md` (review of build 1), `BUILD-NOTES.md` (rounds 1–3: every critique item, source checks, selfTest results).
- `src/` + `tools/build.js`: the page is generated from src; rebuild is byte-identical.

## How to build and test
```
cd modules/01-architectures-and-history
npm install --no-save terser clean-css
node tools/build.js          # writes index.html
```
Open `index.html` in a browser. In the console: `__arch.selfTest()` (34 checks). Hash switches are listed in BUILD-NOTES (e.g. `#nogl` for the 2D fallback).
Headless real-WebGL testing: Playwright Chromium with args `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. If cdn.jsdelivr.net is blocked, route `https://cdn.jsdelivr.net/npm/three@0.147.0/**` to a local `npm pack three@0.147.0` unpack.

Last results: selfTest 34/34 at 1280×800, 820×900, 390×844; 30/30 (4 GL-only skipped) in fallback; no console errors; no overflow at 390 px.

## Left to do (next steps)
1. Open on a real phone (iOS Safari + Android Chrome): check frame rate (target 30 fps), touch on dial/lever/pins, sheet sizing.
2. Scramjet shock lines are hairline-thin on phone: thicken or add glow at narrow widths.
3. Lesson a3 station "New:" hint doesn't show on desktop.
4. Morph-cost selfTest check (2.5 ms limit) can fail when several browsers run at once on software GL; consider a looser limit for SwiftShader.
5. Light theme keeps the 3D stage dark by design (matches the tree); confirm Moiz is happy with that.
6. After merge: set this module's status to "built" in root `README.md` and `modules.json` (left untouched here because other threads edit them), and link the page from the knowledge tree.
7. Notebook part 9 uses rounded fuel-consumption figures from the spec, not the ICAO emissions databank (blocked here); swap in databank values.

## Known bugs / risks
- Never run on a real GPU outside SwiftShader; bloom was removed, materials tuned on SwiftShader only.
- Depends on cdn.jsdelivr.net for three.js; falls back to 2D if blocked.
