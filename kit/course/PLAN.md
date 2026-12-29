# Course hub and course bar

Status: built in Phase 2 step 7 (see "Built" at the end). The sections before it are the original plan, kept for the record.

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

## Built (Phase 2 step 7)

Day-one probe outcome (2026-12-12): **neither** crosses on claude.ai (no shared storage between artifacts, link
fragments arrive empty). The owner chose GitHub Pages, https://moiz-lakkadkutta.github.io/jet-engine-academy/,
serving `main` from the repository root. All pages share one origin there, so localStorage `jet-tree-learned` is the
primary progress store; `#jp=…&deck=…` still travels on every course link for shared links; the copy/paste
progress code is built as well. claude.ai links are single-page previews only.

| File | What |
|---|---|
| `tools/course.mjs` | writes `kit/course/concepts.js` (JetConcepts) from tree.json; `--check` runs in tools/test.mjs |
| `kit/course/course.js` | JetCourse: registry (repo path, Pages URL, claude.ai preview, migrated flag), story order, prev/next, related simulator, acts, links, `#jp=` encode/parse, union merge, deck pass-through, wrapped storage with an in-memory fallback |
| `kit/ui/coursebar.js`, `.css` | JetCourseBar: merges the page's fragment at load (in `<head>`), mounts the bar on `<html data-course-page="<id>">`, fills `<a data-concept>`, fires `jet:concept` for `#c=`, refreshes `#jp=`/`#deck=` on every course link when followed, the progress-code dialog |
| `kit/course/test.js` | node tests: registry, links, code format and every rejection, fragment hardening, merge, deck, storage fallback, migrated pages inline the bar |
| `hub/src/` → `index.html` | the hub at the repository root (the Pages front page) |

`#jp=` version 1: `v1.F1fff.T3.E1`: a version, then one tree module key with a hex bitmask of its concepts in tree
order, then `E1` when the finale line (`jet-story-own-engine`) is signed. Signed chapter lines are not stored: they
follow from the concepts (story.md §6). A pasted code is the same text (or `jp=…`, or a whole course link).

Deck: JetCourse treats `#deck=` as opaque text (base64url-ish charset, at most 8 KB) and stores it under `jet-deck`,
keeping the replaced one under `jet-deck-prev`. Decoding, checksums and the deck messages are kit/sim/deck.js's job;
if kit/sim picks other storage keys, change `JetCourse.KEYS`.

Decisions taken here:
- d9a: the hub links only pages JetCourse marks migrated (the `MIGRATED` set in course.js, today only the hub). Every
  other page is listed in its act with "Not yet in the new course" and no link; its progress still shows. The primary
  action is shown disabled with one line of explanation until its target page has moved. The conductor adds a page
  id to `MIGRATED` when its lane ships the bar; kit/course/test.js fails if that page does not inline coursebar.js.
- Course bar on desktop also shows "Progress code", so a code can be pasted on any page at any width (DESIGN.md §6
  lists no overflow menu on desktop). On the hub the hub item is left out (the title names the page).
- The copied progress code carries lesson practice (v2, 2026-12-22, owner's request): skill records, done flags and
  simulator tasks. It leaves out act completion dates and the engine deck. Links stay v1, so a link never changes practice.
- Act completion dates are recorded under `jet-course-acts` the first time the hub sees the act complete.
- Order for previous/next: hub, prologue, chapters in story order with each proving ground after the chapter that
  leads to it, finale. Related simulator: the chapter's own proving ground, else its act's; Act I and simulators have none.
- JetStory links on a page with the bar go through JetCourse (relative, carrying the fragment). JetStory's own
  `href(…, 'hub')` still points at `hub/index.html`; with the bar loaded it resolves to the root `index.html`.
