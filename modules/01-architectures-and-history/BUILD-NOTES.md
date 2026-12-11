# Build notes: module 01, "One Fire"

Built from `design/spec.md`, following the course README's quality gate and reusing the knowledge tree's tokens, `store` helper, progress key and look.

## What was built

- **`index.html`** (548,362 bytes; the limit is 600 KB). One self-contained file.
  - Scripts come only from `cdn.jsdelivr.net/npm/three@0.147.0` (UMD build plus `examples/js` add-ons: OrbitControls, RoomEnvironment, EffectComposer, RenderPass, ShaderPass, UnrealBloomPass). Fonts come from Google Fonts.
  - No remote images, `fetch`, iframes, `alert`/`confirm` or downloads.
  - Routing is a plain `#name` hash. Every storage access is in try/catch (`jet-tree-learned` is shared with the tree; the page's own keys are `jet-arch-*`).
  - The whole script is wrapped in `{ }` with a guarded boot. Without WebGL, or without the CDN, the page falls back to a full 2D/SVG section.
- **3D engine:** one procedural model that morphs across nine key shapes (turboshaft to scramjet) on the Dial, with:
  - the Speed lever;
  - cutaway, explode, heat, stations and spools views;
  - reheat;
  - the Whittle and pulse-jet swap models;
  - flow ribbons, bloom and a tone-mapping finish;
  - three quality tiers (high/medium/low), chosen automatically or with `--tier-x`.
- **Napkin model:** §6.2, copied exactly. All 28 rows of the §6.5 check table are reproduced (selfTest 14).
- **Learning content:**
  - 13 lessons in three acts, each with hook, intuition, in the engine, maths, try it, check yourself and go deeper, at four depths;
  - the intro sequence; the Notebook (path, lesson, compare and table views); the time rail; search;
  - the Studio capstone (7 missions, scoring per §9.3); the finish card.
- **Layouts:** wide (≥ 1100), pane (760 to 1099), phone (< 760). Light and dark themes, reduced motion, keyboard control.
- **`window.__arch`:** the API of §10.2, plus a `selfTest()` with 32 checks.
- **`exercises/`:**
  - `balloon-thrust.md`: the §9.5(a) copy.
  - `cutaway-labelling.html`: a printable worksheet. The K4 and K5 sections are drawn from the page's own profile tables.
  - `napkin-engine.ipynb`: parts 0 to 9, each with a self-check and a hidden solution. The solutions were extracted and executed with nbclient, and all 15 checks pass. The student version runs top to bottom without errors.
  - `engines.csv`: the 26 engines of §8.11, with an `approx` column.
  - `README.md`.

## selfTest results (Playwright + Chromium, SwiftShader GL)

| Viewport | Tier | Mode | Result |
|---|---|---|---|
| 1280 × 800 | medium | WebGL | 32/32 |
| 1280 × 800 | high | WebGL | 32/32 (on one earlier run, check 7 "Morph cost" measured 2.54 ms against 2.5 ms; software GL, noisy) |
| 820 × 900 | medium | WebGL | 32/32 |
| 820 × 900 | low | WebGL | 32/32 |
| 390 × 844 | low | WebGL | 32/32 |
| 390 × 844 | high | WebGL | 32/32 |
| 1280 × 800 | – | no WebGL (`nogl`) | 28/28, 4 skipped (3D-only checks) |
| 390 × 844 | – | `nogl` + reduced motion | 28/28, 4 skipped |

- **Console:** no errors in any run. The only messages are SwiftShader "GPU stall due to ReadPixels" warnings.
- **Text and layout (check 30):** no text under 14 px, and no horizontal overflow at 390 px.
- **Triangle budget:** high about 400k, medium about 234k, low about 115k.

## Screenshots reviewed

All of §10.3, desktop 1280 × 800 at tier medium and phone 390 × 844 (×2) at tier low, light and dark, plus extras:

- the pane at 820 × 900;
- the 2D fallback (free and stations);
- the Studio board, the path view and the time rail;
- the Whittle swap model;
- reduced motion;
- search with a typo ("bypas") and with no results.

The files are in `/tmp/arch-shots/` (outside the repository), named `{nn}-{name}-{desktop|phone|pane}-{light|dark}.png`.

Fixes made after review:
- the bloom was too strong;
- the jet pipe was cut off in the intro;
- station pins collided on the phone;
- the context pill overlapped the rail title on the phone;
- the caption covered too much of the screen in the pane layout;
- the lever thumb overlapped the explode button;
- the primary button was hidden in the phone's sticky row.

## Deviations from the spec

1. **Exploded labels in lesson a13** are hidden until the naming game is complete, because they would give away the answers. In free play they show as specified. Screenshot 10 is taken during a13, so it shows no labels.
2. **selfTest 15 (crossovers).** The spec's wording "no turbomachine thrust above Mach 3.5" conflicts with the verbatim model: the turbojet still makes some thrust up to about Mach 4.5. The check tests that no turbomachine *wins* above Mach 3.5.
3. **selfTest 20** excludes the Pioneers group from the thrust-to-weight range check. The W.1 (1.5) and Jumo 004B (1.2) values are real.
4. **The lesson titles in the UI** are the spec's lesson titles, not the tree's concept names (selfTest 19 notes this). The ids and order agree with `tree.json`.
5. **"Simplified: the real engine has more stages here"** is shown in the a13 feedback when the learner taps the low-pressure turbine, the only thinned row. There is no separate part card in free play.
6. **Balloon sheet:** "foil-free non-latex balloons" became "latex-free balloons", because foil balloons are themselves the usual latex-free option.
7. **Notebook part 1:** the spec's outline says "half the power for the gentle one". The lesson a1 figures it reproduces give about 3.5 times less (21 MW against 73 MW), and the notebook follows the lesson.
8. **Notebook part 8:** the optimum pressure ratio for 1,700 K comes out at about 47 at sea-level static (35 at 1,500 K, 65 at 1,900 K) and about 74 at cruise. The text says "about 47, call it 50".
9. **Notebook part 9:** the ICAO databank could not be fetched (no network access to it here, and no figures were invented). The fit instead uses the spec's rounded published static and cruise TSFC values, and the notebook tells the learner how to repeat it with the databank's four points per engine. The conclusion the spec expects still holds: T4 and k trade along a valley and cannot be separated. The best fits for the GE90 and LEAP also come out at unphysical T4, which the notebook explains.
10. **Size** is 548 KB: under the 600 KB limit, but over the 520 KB target.

## Known risks and weaknesses

- **Performance on real phones is untested.** All GL testing used SwiftShader on a CPU. The acceptance item "30 fps Dial drag on a mid-range phone" needs a real device.
- **Visual quality** is good at the key shapes. Mid-morph frames show some dissolve speckle where the shells cross-fade.
- **Weak views:** the Whittle swap model is crude, and the heat view reads mostly blue except around the combustor and in reheat.
- **The time rail** labels only the handle's year, not every tick.
- **Unverified facts:** the §12 "re-check" items (GE9X service date, PW1100G pressure ratio, RISE figures, F119 dry thrust, Harrier hover wording, Olympus efficiency) are displayed with "about" or the spec's softer wording, but have not been checked against primary sources.
- **Not walked cold:** no new user has walked through the page at 390 px yet (§10.5).
- **Tree ticks:** the round-trip through `jet-tree-learned` is tested inside the page (selfTest 22), but not with the tree open on the same origin.
