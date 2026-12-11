# Crew rules (Jet Engine Academy)

The contract between the conductor and the page lanes. A lane is one agent working on one page folder on its own branch. The conductor owns the kit, the shared tools, the registry and every merge. Read `CLAUDE.md` first; its four lane rules apply here.

## Parameters

| Parameter | Value |
|---|---|
| Repository | this repository, base branch `main` |
| Required check | `node tools/test.mjs` green, plus tier 1 of the QA harness for the lane's page (the harness lands in `tools/qa/` before lanes start) |
| CI | none: every check runs on this machine |
| Merges | one PR at a time, by the conductor only |
| Controller | the conductor; every question, request and READY goes there, never lane to lane |

## Lane-start checklist

Before the first edit:

1. Confirm the kit-freeze SHA the conductor gave you, and that your branch starts from it (or from a later `main` the conductor named).
2. Confirm your page's `<page folder>/page.json`: `routes`, `legacy`, `build`, `sources`, `deps` and `hash`. If its `preflight` lists a missing build tool, get it before you start, or tell the conductor.
3. Re-baseline the tier-1 screenshots and the control inventory for your page at your lane's start SHA, so your inventory diff shows only your own changes.
4. Run `node tools/test.mjs` and tier 1 for your page. Both must be green before you edit anything. If they are not, stop and tell the conductor.

## Per-PR flow

1. Work only in your page folder. Build with your page's command, then run `node tools/page-hash.mjs <page folder>`.
2. Run `node tools/test.mjs` and tier 1 for your page on the final tree.
3. Get the referee report (below).
4. Push your branch and open the PR. Lanes never merge, never enable auto-merge and never push to `main`.
5. Send the conductor a READY block:

```
READY
PR: <url>
Head SHA: <full 40-character SHA>
Tests: node tools/test.mjs <steps ok>/<steps>, with each step's pass counts
QA report: <path>, renderer "<renderer string from the report>"
Referee report: <path>
Inventory diff: <path, and a one-line summary: controls added, removed, changed>
Unverified: <what you could not check, or none>
Failed or skipped: <every failing or skipped check, with the reason, or none>
Also changed: <anything outside the page's own content, or none>
```

A READY with a missing field goes back to the lane.

6. The conductor merges one PR at a time with `gh pr merge <n> --match-head-commit <sha>`, using the head SHA from the READY block, then reruns `node tools/test.mjs` on `main` before merging the next one. A push after READY means a new READY.

## Referee

Each lane gets one referee agent. It receives the lane's diff, QA report and page, and recomputes the values the page shows that come from page-local models (values from the shared reference are covered by its own drift test).

- At least 10 values, or all of them if the page shows fewer than 10.
- Tolerance: 0.5% relative or the page's displayed precision, whichever is looser.
- At least 3 rows by an independent hand calculation, not the page's own model.
- Each row records: value, what the page shows, recomputed value, tolerance, pass or fail, and a node snippet or worked arithmetic the conductor can rerun.

A merge needs every row to pass, or a written reason the conductor accepts.

## Kit changes after the freeze

After the kit freeze only the conductor edits `kit/`, `simulator/core/` and `tools/`. A lane that needs a kit change files a change request with the conductor: what, why, and which pages it touches. The conductor batches requests, bumps the kit version, and reruns `node tools/test.mjs` and tier 1 on every page.

## What tier 1 cannot catch

Tier 1 runs in headless Chrome with SwiftShader, a software renderer. It cannot catch GPU-only defects: real-GPU frame rate, driver and shader differences, bloom and material look, or a render loop that only stalls on hardware (module 07 ran at 0.3 fps on a real GPU until PR 18 fixed it). Those are caught by tier 2, the conductor's real-GPU check at the merge gate for pages with a 3D stage.
