# design/story.md numbers against JetRef

For the owner. Under gate g5a, story.md's numbers for ESN 011 follow JetRef (`kit/reference/reference-engine.json`). Story copy changes only with the owner's say-so, so nothing in `design/story.md` has been changed: `kit/story/story.js` mirrors story.md as it is today, and this list says what would have to change. Line numbers are those of `design/story.md` at the commit that added this file.

Every number in story.md was checked. Counting numbers, chapter numbers and traveller line numbers (13 chapters, "Chapter 6 of 13", "line 6") are course structure, not engine data, and are left out.

## 1. Disagrees with JetRef (1)

| Line | story.md says | JetRef says | Key(s) | Why it disagrees |
|---|---|---|---|---|
| 25 (resolved 2026-12-12: owner approved the new sentence; margin set in Testing) | "EGT margin 60 °C when new (Testing)", given as a known ESN 011 fact | ESN 011's EGT (Tt45) at take-off is 1,267.9 K = 994.7 °C. JetRef holds no ESN 011 red line or margin. The 60 °C comes from module 11: 950 − 890 °C, the CFM56-7B red line (950 °C displayed, at T49.5). The comparable red line for ESN 011's class is GEnx-1B67/P2: 1,065 °C at take-off, at T49 | `esn011.takeoff.T45`; `cfm56_7b.limit.EGT_TO` (950 °C); `genx_1b67_p2.limit.EGT_TO` (1,065 °C) | Under g5a ESN 011 is the 307 kN engine, not the ~120 kN CFM56-7B-class engine, so a margin of 60 °C below a 950 °C red line does not fit an engine whose Tt45 is already 995 °C. Options for the owner: drop the margin from the cast table until module 11 re-bases on JetRef, or have module 11 define ESN 011's red line from the cited GEnx-1B certificate (station T49, not T45) and add the resulting margin to JetRef first. |

## 2. ESN 011 numbers that JetRef does not hold (3)

story.md §4 says bridge copy uses no number that is not in the reference table. These are ESN 011 facts with no JetRef key; each needs a key (with a source) or a rewording.

| Line | story.md says | Missing key | Note |
|---|---|---|---|
| 67 | "ESN 011 is real now: first run in the test cell, certified, 20,000 flights, borescope, shop visit." | e.g. `esn011.life.flights` | The tree model has no life numbers; module 11 or the Life Lab would be the source. |
| 185 | "ESN 011 has twenty thousand ahead of it." (Ch 11, Next → Ch 12) | same key | Same number as line 67, in words. |
| 189 | "Prove I'm safe, then keep me healthy for twenty thousand flights." (Ch 12, ESN 011 asks) | same key | Same number as line 67, in words. |

## 3. Agrees with JetRef (1)

| Line | story.md says | JetRef | Key |
|---|---|---|---|
| 25 | "cruise Mach 0.80 (One Fire, tree)" | 0.8 | `esn011.cruise.M` |

Line 116, "two-spool high-bypass turbofan", and line 25, "two-spool, high-bypass airliner turbofan", carry no number and agree with the tree model (BPR 9.000 at take-off, `esn011.takeoff.BPR`).

## 4. Numbers that are not ESN 011 data (no JetRef key expected)

| Line(s) | Number | What it counts |
|---|---|---|
| 65, 176 | 25 years, 16 seconds | the Life Lab's replay of one blade's life (a simulator feature) |
| 68, 200 | fourteen candidates | the Experimental Lab's engines |
| 73 | 30 seconds | the quality gate's hook rule |
| 108, 114 | thirteen questions / tools | Foundations' structure (13 concepts) |
| 111, 121 | Ninety years; nine engines | history (One Fire's nine engine families) |
| 166 | "hundreds of degrees cooler" | qualitative; ESN 011's Tt41 (1,772.6 K, `esn011.takeoff.T41`) is in JetRef if the owner wants a figure |
| 169, 180 | "tens of thousands of hours" | qualitative |
| 58, 213 | ESN 001 | the learner's own engine's serial number |
