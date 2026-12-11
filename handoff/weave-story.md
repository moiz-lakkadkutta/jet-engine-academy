# Handoff · Weave all modules into one story

Branch: `claude/project-thread-m4v82r` (no PR opened yet).

## Done
- Story bible drafted: [`design/story.md`](../design/story.md). Through-line "One Engine": you join the team building ESN 011 (the reference two-spool high-bypass turbofan), work every job on it, then design your own (ESN 001). Prologue + 7 acts + finale, role per chapter, a 13-line "traveller" build card as progress, final bridge copy (Last time / ESN 011 asks / You signed / What you now hold / Next / Proving ground) for every chapter and banner copy for every simulator.
- Story order (sent to the "Build one connected course hub" thread): tree → F, A → T, C → Engine Lab → M, B, I → Shape Lab → X, H, S → Life Lab → K → Transients → O → Workbench → N → Experimental → Workshop (finale). Checked against `knowledge-tree/tree.json`: only 4 deep prereqs point forward (c7→m4, m12→s5, b10→i8, h6→s7), handled as forward links, not locks.

## Left (concrete next steps)
1. Build `kit/story/story.js` (global `JetStory`: order, roles, traveller lines, all copy from story.md §5; `opener(el,key)`, `closer(el,key)`, `chapter(key)`, relative hrefs that work from file://; chapter signed when all its concepts are in `jet-tree-learned`) plus `kit/story/story.css` on kit tokens and `kit/story/test.js` that checks keys/concepts against tree.json.
2. Wire it into pages already on main: `knowledge-tree/src/index.html` (prologue closer) and `modules/10-controls-sensors-systems` (opener/closer, via its own `tools/build.js`). Rebuild with `node tools/build.mjs`, run `node tools/test.mjs`, screenshot 390/1280 light/dark.
3. For each module/simulator on an open PR (#1,2,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,20): wire the opener/closer after merge, or ask its thread to. Don't replace any page's own hook; the opener sits under it.
4. Get the canonical ESN 011 numbers from the "Check continuity across all content" thread; bridge copy uses no other figures. Agree card styling with "Unify look and feel across modules".
5. Update README.md "Modules" table order to the story order and link design/story.md.
6. Open a PR (body starts with the project attribution lines), assign moiz-lakkadkutta.
