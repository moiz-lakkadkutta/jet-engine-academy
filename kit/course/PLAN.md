# Course hub and course bar: work-in-progress plan

Status: design only, no code yet. Written so the work can continue elsewhere.

## Goal
One connected course: a hub page showing the path and progress, a shared course bar on every
module and simulator (hub, prev/next, related simulator, theme toggle), and deep links from a
concept in one module to where it is taught in another. Pages stay self-contained artifacts.

## Story order (from the "Weave all modules into one story" thread; data coming as kit/story/story.js
on branch claude/project-thread-m4v82r, import it from there instead of copying)
- Prologue "One Breath": knowledge-tree
- Act I "Meet the engine": 00-foundations, 01-architectures-and-history
- Act II "Learn its language": 02-thermofluids, 03-cycle-and-performance; proving ground simulator/lab (Engine Lab)
- Act III "Follow the breath": 05-turbomachinery, 06-combustion-fuels-emissions, 04-inlets-nozzles-acoustics; proving ground simulator/shape-lab
- Act IV "Survive the fire": 08-materials-and-manufacturing, 07-heat-transfer-and-cooling, 09-structures-and-rotordynamics; proving ground simulator/life
- Act V "Give it a brain": 10-controls-sensors-systems; proving ground simulator/transients
- Act VI "Live a life": 11-testing-certification-mro; proving ground simulator/workbench
- Act VII "What comes next": 12-future-propulsion; proving ground simulator/experimental
- Finale "Your engine": simulator/sandbox (Engine Workshop)
Forward prerequisites (c7->m4, m12->s5, b10->i8, h6->s7) show as "you'll meet this properly in X", never locks.

## Agreed with sibling threads
- Kit thread: course data lives in kit/course/; concept data is generated from knowledge-tree/tree.json
  (tools/course.mjs writes kit/course/concepts.js, test.mjs checks it is in sync); progress only via
  JetProgress (keys jet-tree-learned / jet-tree-prof, add fields there if needed); inline with tools/build.mjs;
  JetTest suite for the widget; opt-in per page; before/after screenshots at 390, 820, 1280 in dark and light.
- Unify-look thread: bar is kit/ui/coursebar.js + coursebar.css, styled only from kit/ui/tokens.css with new
  tokens (--sp-1..6, --r-s/m/pill, --fs-small/body/h3, --ctl-h 44px, --bar-h 52px, --z-bar 40, --z-sheet 50)
  referenced with fallbacks; floats over the stage, background var(--ctl) + blur, text var(--ink), accent only
  on Next; hosts the theme toggle (JetTheme.toggle()); pages keep content clear of var(--bar-h).

## Design
1. kit/course/course.js (JetCourse): page registry (id, kind, title, repo path, hosted artifact URL, module key),
   story order, next/prev, related simulator, conceptURL(id) -> module page + #c=<id>.
2. Cross-origin progress: hosted artifacts may not share localStorage, so every course-bar link carries progress
   in the hash (#jp=<per-module bitmask, e.g. F1fff.T3>). coursebar.js loads in <head> and merges it into
   jet-tree-learned before the page reads it (union, never removes). Hub also offers a copy/paste progress code.
   Whether claude.ai passes the hash into the artifact frame is untested.
3. Deep links: <a data-concept="t3"> gets its href filled in; on arrival #c=t3 fires a jet:concept event and
   scrolls to [data-concept-target="t3"] if the page provides it (modules adopt this contract).
4. Links: repo-relative paths when served from a file/repo host, artifact URLs (target=_blank) when hosted.
5. Hub: hub/src/index.html built to index.html at the root; acts, progress per module, ESN 011 "traveller"
   card that each module signs, continue button, simulators as proving grounds between acts.
6. Wire the bar into the knowledge tree and module 10 (the merged pages) first; module PRs adopt it after merge.

## Hosted artifact URLs (from the project)
knowledge tree https://claude.ai/artifact/P9h7Hf1opV8CstprMRf4AP
00 https://claude.ai/artifact/LnrYqU4kcfEJWEC736LpXL   01 https://claude.ai/artifact/HQbGKeiNe8YxcFdDAuYFJh
02 https://claude.ai/artifact/S96onssiNqAKM4zzNomJji   03 https://claude.ai/artifact/3DEc4zrjNwAyy2EdhU9vhh
04 https://claude.ai/artifact/L2EhbeD19cd4kZ1iHWvebz   05 https://claude.ai/artifact/3bS54Y3SN3CEfMmav8VSZi
06 https://claude.ai/artifact/EnyKccegvZKeFHBHefBduP   07 https://claude.ai/artifact/2wWE2GesKGEQQtqcrdF7yJ
08 https://claude.ai/artifact/HsWv83utqVzMenfGYkkaTB   09 https://claude.ai/artifact/EXkSXLgs5eRm79wFm6qi3j
10 https://claude.ai/artifact/3iN5itgege2BHZd3eG6B69   11 https://claude.ai/artifact/Jr7P1iMm8wqWZkEAu7TKjE
12 https://claude.ai/artifact/JnizTdShimCq28zgeK7ZJY
Engine Lab https://claude.ai/artifact/W5BTaRt48NCyfRzYyWWVa2   Shape Lab https://claude.ai/artifact/CRAX3AUW5pi9XymrNzBWsz
Life Lab https://claude.ai/artifact/Vo2K8vSdUZakAUh9uCm36D     Transients https://claude.ai/artifact/M8A6vaAE8xt5dX3oub9CbT
Workbench https://claude.ai/artifact/63kc4KNd7HxPdoHPzxYweQ    Experimental https://claude.ai/artifact/JSm527uQH8SGxWvXxRUqK6
Workshop (sandbox) https://claude.ai/artifact/9NdhoF1ntnjjb75QGbBSXo

## Local screenshot tip
cdn.jsdelivr.net may be blocked in sandboxes: npm pack three@0.147.0 and serve it with Playwright page.route.
