# Handoff: Build one connected course hub

Branch: `claude/project-thread-j2ddrr` (no PR yet, nothing to review).
Full design, agreed contracts and all hosted artifact URLs: [`kit/course/PLAN.md`](../kit/course/PLAN.md).

## Done
- Surveyed the repo, merged kit (PR 19), module 10 (PR 3) and the 19 open module/simulator PRs.
- Agreed with sibling threads: where the code lives (kit/course/, kit/ui/coursebar.*), tokens to use,
  progress via JetProgress only, theme toggle moves into the bar.
- Got the story order (Prologue + Acts I to VII + Finale) from the "Weave all modules into one story" thread.
- Wrote PLAN.md with the design.

## Not done (next steps, in order)
1. `tools/course.mjs`: generate `kit/course/concepts.js` from `knowledge-tree/tree.json`; add a sync check to `tools/test.mjs`.
2. `kit/course/course.js` (JetCourse): page registry with repo paths and artifact URLs, story order (import from
   `kit/story/story.js` on branch `claude/project-thread-m4v82r` once it lands), next/prev, related simulator,
   `conceptURL(id)`, progress hash encode/decode (`#jp=`). Node tests with JetTest.
3. `kit/ui/coursebar.js` + `coursebar.css`: load in `<head>`, merge `#jp=` into `jet-tree-learned` before the page
   reads it, render hub / prev / next / related simulator / theme toggle; compact mode at 390 px; opt-in via
   `data-coursebar` mount or floating default; fill `<a data-concept>` hrefs; handle `#c=<id>` arrivals.
4. Hub page `hub/src/index.html` -> built root `index.html`; add to `tools/pages.json`; acts, per-module progress,
   ESN 011 "traveller" card, Continue button, simulators as proving grounds, progress code copy/paste.
5. Wire the bar into `knowledge-tree/src/index.html` and `modules/10-controls-sensors-systems` (check its own build
   in `tools/build.js`). Other modules and simulators adopt after their PRs merge; send each thread the 2-line snippet.
6. Before/after screenshots at 390, 820, 1280 in dark and light for every page touched; `node tools/build.mjs` and
   `node tools/test.mjs`; open the PR; publish the hub as an artifact.

## Known risks / open questions
- Untested whether claude.ai passes a URL hash into the artifact frame; if not, cross-artifact progress needs the
  copy/paste code in the hub.
- Links out of a hosted artifact probably need `target="_blank"`.
- Unify-look thread's new tokens are not merged yet; reference them with fallbacks.

## How to run
- `python3 -m http.server` from the repo root, open `knowledge-tree/index.html`.
- `node tools/build.mjs` then `node tools/test.mjs`.
- If cdn.jsdelivr.net is blocked, `npm pack three@0.147.0` and serve it to Playwright with `page.route`.
