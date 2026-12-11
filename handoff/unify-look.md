# Handoff: Unify look and feel across modules

Thread: "Unify look and feel across modules". Branch: `claude/project-thread-50yppp`. No PR opened yet (work stopped at the survey stage on request).

## Done

1. **Drift survey of every page** (main + open PRs 1, 2, 4–18, 20). Script: `handoff/unify-look-tools/survey.js <dir-of-built-pages>`.
2. **Before screenshots** of the first screen of all 21 pages at 1280×800 and 390×844, light and dark, real WebGL (SwiftShader). Script: `handoff/unify-look-tools/shot.js`; page list `pages.txt` (paths assume each PR checked out as a worktree in `/tmp/wt/prN`). Shots were in the container only, not saved.
3. **Agreed with the "Build one connected course hub" thread**: it owns the shared course nav bar in `kit/ui/coursebar.js` + `coursebar.css`, styled only from `kit/ui/tokens.css`, floating over the stage (`var(--ctl)` + blur), accent only on Next, and it hosts the light/dark toggle (`JetTheme.toggle()`). Pages should drop their own theme menus once it lands. No separate shared header from this thread.

## Survey findings (what has drifted)

Shared already (good): every page uses Inter Tight / Instrument Serif / JetBrains Mono, the One Breath stage/ink/accent palette (`--stage #0c0f14`, `--ink #f4f1ea`, `--accent #ff4f00`), three.js r147 from jsDelivr.

Drifted:
- **Temperature colours**: about a dozen different cold/hot scales. Cold blue ranges `#1b62c4 #1f6fd6 #1f6fd1 #2f6fd0 #3f9cff #5aa9ff #5aa8ff #7fb2ff`; hot ranges `#ff9a3c #ff7a2e #ff5a1f #d8420a #c4472b #b93a00 #e5261f`. Names differ too (`--cold`, `--d-cold`, `--c-cold`, `--s-cold`, `--ch-cold`, `--t-cold`, `--hot1..3`, `--k-hot`, `--temp`).
- **Theme mechanism**: most use `html.theme-light/theme-dark`; m04, m05, Lab, Life, Sandbox, Shape lab, Workbench use `data-theme`; Experimental only follows the OS; m06 and Shape lab default the sheet to dark.
- **3D framing**: FOV 28/30/32/36 (m11 also 80); tone mapping ACES vs none; m02 is on three r160 ES modules (only page not on r147).
- **Fonts**: Workbench (PR 12) uses Inter instead of Inter Tight.
- **Not self-contained**: Life, Experimental, Sandbox, Shape lab, Transients load sibling files (fail as single-file artifacts); Workbench shows no canvas; m02 loads a host outside the allowlist.

## Proposed design system (draft, not yet written into the kit)

- **Tokens to add to `kit/ui/tokens.css`** (already promised to the hub thread): spacing `--sp-1..6` = 4/8/12/16/24/32px; radii `--r-s 8px`, `--r-m 12px`, `--r-pill 999px`; type `--fs-small 14px`, `--fs-body 16px`, `--fs-h3 20px`; `--ctl-h 44px` (touch target); `--bar-h 52px`; `--z-bar 40`; `--z-sheet 50`.
- **One temperature scale**: `--temp-0..--temp-5` (cold blue → white-hot) plus a `JetTemp.color(T_kelvin)` in `kit/ui/temp.js` that both CSS and three.js materials use, anchored to physical temperatures (e.g. 220 K ambient-at-altitude, 288 K, 600 K compressor exit, 900 K, 1400 K, 1900 K+ turbine inlet). Light-theme text variants for contrast. Keep the knowledge tree's current look or call any change out to Moiz.
- **Theme**: all pages use `kit/ui/theme.js` classes; remove `data-theme` variants and per-page theme menus (toggle moves to the course bar).
- **3D conventions**: three r147, FOV 30, ACES Filmic, RoomEnvironment, same stage background and engine axis left→right (air flows left to right), shared default orbit limits; a `kit/ui/stage3d.js` helper.
- **Lesson step pattern**: stage fills the screen; one floating sheet (bottom sheet on phone ≤ 600px, side sheet on desktop) with Hook → Try it → Why → Go deeper; one primary action per step.
- **Phone rules**: 390px checked first, controls ≥ 44px, no more than one sheet open, stage keeps ≥ 40% of height.

## What's left (next steps)

1. Write the design system doc (`kit/DESIGN.md`) from the draft above; add the tokens, `temp.js` and `stage3d.js` to the kit with tests in `tools/test.mjs`.
2. Apply to the merged pages first (knowledge tree, module 10) via `tools/pages.json` + build; before/after screenshots at 390, 820, 1280 in light and dark; nothing may look worse; tree changes called out to Moiz.
3. For each open module/simulator PR, after it merges (or via its owning thread), migrate: link kit tokens/theme with `data-inline`, swap local temperature colours to the shared scale, drop `data-theme`, align FOV/tone mapping, make simulators self-contained through the build.
4. Coordinate with: "Share common parts across modules and simulators" (kit migration owner), "Build one connected course hub" (course bar), "Weave all modules into one story", "Check continuity across all content".
5. Run `node tools/test.mjs` before pushing.

## Links

- Branch: https://github.com/moiz-lakkadkutta/jet-engine-academy/tree/claude/project-thread-50yppp
- Kit PR (merged): https://github.com/moiz-lakkadkutta/jet-engine-academy/pull/19
