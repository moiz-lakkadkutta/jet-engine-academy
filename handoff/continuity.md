# Handoff: Check continuity across all content

Branch: `claude/project-thread-1bfwli` (no PR opened yet). No artifacts.

## What's done
- Audited main (knowledge tree, module 10 controls, kit) and the open PRs 1, 2, 4–18, 20 for reference numbers, notation, station numbering, units, constants and spool names. This was done with grep-based scans of each PR branch's sources.
- Findings and the proposed canon are in `kit/reference/CONTINUITY-AUDIT-WIP.md`. It lists 9 inconsistencies, with the pages each one affects.
- No page has been changed yet.

## What's left (next steps)
1. Create `kit/reference/`:
   - `GLOSSARY.md`: terms, symbols (Tt/Pt for totals, T/P for statics), ARP 755 stations (including the stage-station note for turbomachinery and where EGT is measured), units (TSFC in g/(kN·s) with lb/(lbf·h) in brackets), and N1/N2 with NL/NH as aliases.
   - `reference-engine.json` and `reference.js` (`JetRef`): the One Breath numbers, taken from `knowledge-tree/src/physics-model.js` (run `node knowledge-tree/src/physics-model.js` for the station tables), plus the CFM56-7B comparator and the constants from `kit/physics/gas.js`.
   - A test in `tools/test.mjs` that fails if JetRef drifts from the tree model.
2. Fix pages on main: the tree should label stations 8 and 18 as throat/exit consistently. Then check module 10's wording against the glossary.
3. For each open PR, send its owning thread (or fix after merge) its list from the audit file. The big ones are:
   - PR 9 (02) and PR 8 (05): T0x notation becomes Tt, and the 1,600 K cruise point needs labelling.
   - PR 11 (01): its "today" T4 of 1,700 K conflicts with 1,600 °C (1,873 K).
   - PR 4 (08): "about 1,700 °C" should be about 1,600 °C.
   - PR 20 (Shape Lab): default engine BPR 5.5 / OPR 30 / T4 1,400 °C, and its slider is in °C.
   - PR 5 (12): 1,700 K.
   - PR 2 (06): LHV 43.2.
   - PR 12 (sim core): NL/NH.
4. Not audited yet: terminology (combustor/burner, NGV…), analogies across pages, difficulty-level labels.
5. Report the short list of the biggest inconsistencies to Moiz. The draft is the "Biggest inconsistencies" section of the audit file.

## Known bugs
None introduced. The audit was done with scans, not a full read, so check each finding in context before you edit.

## How to run / test
- `node knowledge-tree/src/physics-model.js` prints the reference engine numbers.
- `node tools/test.mjs` runs the kit and page tests.
- To get a PR's files: `git fetch origin pull/N/head:prN`, then `git show prN:<path>`.
