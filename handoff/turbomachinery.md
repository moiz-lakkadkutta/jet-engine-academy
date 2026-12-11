# Handoff: Turbomachinery module ("Spinning blades")

- **Branch:** `claude/project-thread-yhmi3u` · **PR:** https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/8
- **Published page (artifact):** https://claude.ai/artifact/3bS54Y3SN3CEfMmav8VSZi. It shows "Polish pass 2". The last commit (short-window framing and turbine fixes) is in the repo but **not yet republished**.
- **Files:** everything lives in `modules/05-turbomachinery/`.

## Done
- A single self-contained `index.html`, about 520 KB, built from `src/`.
- **3D hero** (three.js r147): compressor, fan, centrifugal and turbine stages. Velocity triangles, flow trails, stall and surge, "riding the rotor" view, 2D Unwrapped view, and a 2D fallback when WebGL is missing.
- **13 lessons** (m1–m13, Beginner to PhD), each in 7 parts, with 61 quiz questions and about 28 widgets.
- **Lab:** meanline calculator, map exercises, Python starter with a hidden solution, Rotor 37 CFD path, design brief.
- **Analogies page:** cards with a "where it breaks" note.
- **Test hook:** `window.__turbo.selfTest()`, 61 checks. 0 failures on all 16 routes at 1280x800, 820x900 and 390x844, plus 1135x610, 1280x700, 1440x900 and 1714x913.
- **Last fixes, from the owner's real-GPU screenshots:**
  - The camera is fitted to the model's real outline, so the model no longer sits under the top bar and the empty gap is gone.
  - Short windows (under 760 px tall) get a compact mode pill and a tighter deck.
  - Turbine defaults are now 450 m/s and loading 1.4, with larger, untangled triangles.
  - The hub is lighter, and the compressor home pose is more side-on.
  - New check 61: the model sits inside the free stage area.

## Left to do
1. **Republish the artifact** from `modules/05-turbomachinery/index.html` (base version `1797015723-aba5`, slug `150103f4-4dcf-4244-9a38-fb11446efa1d`).
2. **Real-GPU and phone check:** the new hub colour and framing, frame rate on a mid-range phone, and the tier watchdog that drops to the flat view. Everything else was tested only in SwiftShader.
3. **Weaker visuals:**
   - m13 wakes show as dotted particle lanes rather than ribbons.
   - In m11 the hub is still large.
   - The m9 train is busy.
   - The m3 wedge sits under the triangles.
4. **Close-up scenes are cropped by design** (m1–m3, m6–m10, m13), and check 61 skips them. On very short windows some part tags hide.
5. **Phone layout:**
   - W2 presets push the picture down on phone.
   - The W1c triangles are narrow on phone.
   - W5 has no particles in the impeller.
   - The W4a island labels were dropped.
6. **Page weight:** about 520 KB against a 150–300 KB target. Minify, or trim the widget code.
7. **Quiz walk-through:** not every quiz was walked through by hand. Citations and real-engine figures in the spec are from memory, so check them against Dixon & Hall, Cumpsty and Saravanamuttoo.
8. **`modules.json` and the root README status table** were not updated; the module threads were told not to touch them.

## Known bugs
- No open functional bugs are known.
- The turbine deck triangle is flat by physics (about a 4:1 aspect ratio), and its U label touches the V₂ line.
- The light theme changes only the sheet; the stage stays dark.

## How to build and test
```bash
cd modules/05-turbomachinery
python3 src/build.py                     # concatenates src/ into index.html (*.css is injected into the head)
# Playwright plus Chromium with SwiftShader WebGL; three@0.147.0 installed at /tmp/three:
mkdir -p /tmp/three && (cd /tmp/three && npm i three@0.147.0)
node tools/st-all.js index.html          # selfTest on all 16 routes at 3 sizes; expect 0 failed
node tools/shot.js index.html out m1 m4  # screenshots at desktop and phone, dark and light
```
- In a browser, open `index.html` and run `__turbo.selfTest()` in the console.
- Debug hashes: `#m1`…`#m13`, `#lab`, `#analogies`.

## Where things are
- **Sources and ownership:** `src/` (shell `40-ui`, hero `41-hero`, 3D `70-stage3d`, 2D `60-stage2d`, lessons `30/31-content`, widgets `50–53`, lab `54a/b`, tests `80-selftest` and `90-boot`).
- **Design:**
  - `design/spec.md` is the full design: copy, widgets and physics.
  - `design/critique-round1.md` is the first review.
  - `design/handoff-*.md` holds notes between the parallel builders.
- **Exercises:** `exercises/meanline_solution.py` and `exercises/physics-checks/`.
