# Jet Engine Academy

A from-scratch-to-PhD course on jet engines, told as the story of one engine, ESN 011. It has 22 learner pages: the knowledge tree, 13 modules and 7 simulators (Engine Lab, Workbench, Experimental, Life, Transients, Shape Lab, Workshop), plus the course hub (`hub/src`, built to the root `index.html`; progress and course links in `kit/course`). Each page is published as one self-contained HTML file. Shared physics, tokens and test code live in `kit/`; the shared engine model lives in `simulator/core/`.

## Read first

- `docs/AUTHORS.md`: the quality gate and the course style guide (`README.md` is the front page for learners). Anything below the gate gets rebuilt, not patched.
- `design/story.md`: the story bible (ESN 011, the acts, each chapter's copy).
- `kit/README.md`: what the kit holds and how a page uses it.
- `kit/DESIGN.md`: the design system every page follows: tokens, the one theme mechanism and its pre-paint snippet, the JetTemp temperature scale and legend, the lesson step, phone and desktop layout, the course bar, the hub, simulator states, the Engine Lab view and the 3D stage contract.
- `kit/sim/README.md`: the simulator standard every simulator meets (variable and output registries, units, save/load/share JSON, the all-variables panel, assumptions and validation) and the engine deck (`#deck=`, stored as `jet-deck` and `jet-deck-previous`; load order fragment, then stored, then the standard ESN 011).
- `kit/reference/GLOSSARY.md`: the course's words, notation, stations and units, and ESN 011's reference numbers. The numbers themselves live in JetRef (`kit/reference/reference.js`, data in `reference-engine.json`).
- `tools/pages.json` and `<page folder>/page.json`: the page registry. page.json says how the page is built today (`build`), whether it is still on its own build (`legacy`), its sources, what it loads from outside its folder (`deps`, `cdn`) and the recorded hashes.
- `CREW.md`: the lane contract, for anyone working on one page in a lane.
- `docs/learnings/`: what building the first 13 lessons taught us: writing and marking, testers, voice, testing and merging, and the open faults.

## Lane rules

1. **Write only in your folder.** A lane edits its own page folder and nothing else. Shared files (`kit/`, `simulator/core/`, `tools/`, `tools/pages.json`, other pages) belong to the conductor; ask through a kit change request (see `CREW.md`).
2. **Keep the hook, the lessons and the interactions.** Every concept, step, control and piece of copy a learner has today is still there after your change unless the owner agreed to remove it.
3. **No copied kit code, no private colour scales, no ESN 011 numbers outside the shared reference once it exists.** Use the kit by `data-inline`; never paste it. Temperature and other colours come from the kit's tokens. ESN 011's numbers come from JetRef (`kit/reference/`), not typed into a page.
4. **Never weaken a test.** Don't delete, loosen, skip or re-baseline a check to make it pass. If a check is wrong, say so in the PR and let the conductor decide.

## Build and test

- `node tools/test.mjs`: every check (kit physics, the core, page self-tests that run in node, built pages fresh, page registry complete, page hashes current, the core consumers' tests). It must be green before and after every change. `--jobs 2` runs it side by side; `--reuse` leaves out the steps whose inputs have not changed since they passed, and lists them.
- `node tools/build.mjs`: builds the pages migrated to the kit build (entries with `src` in `tools/pages.json`). `--check` fails on any stale page.
- A legacy page builds with the command in its page.json `build` field (`null` means its `index.html` is the authored file). Its `preflight` field names the tools the build needs and which were missing when it was registered.
- After changing a page's sources or rebuilding it, record its hashes: `node tools/page-hash.mjs <page folder>`. The test names any page whose sources, published file or deps (core bundle, kit files) changed since then.
- Once per clone: `cd tools/qa && npm ci`. In a worktree, link tools/qa/node_modules from the main checkout.

gstack:verify: node tools/test.mjs
