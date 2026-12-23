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
4. Once per clone: `cd tools/qa && npm ci`. In a worktree, link `tools/qa/node_modules` from the main checkout. Then run `node tools/test.mjs` and tier 1 for your page. Both must be green before you edit anything. If they are not, stop and tell the conductor.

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

## U-lane quick start (lesson units)

A U-lane builds one lesson unit. It follows everything above, with these paths and this gate instead of a page folder and tier 1.

**Allowed paths** (`node tools/lane-diff.mjs --base origin/main` enforces them in the merge gate):

- your unit folder, `modules/NN-name/lessons/<unit>/`: `lesson.js`, `calc.js`, `skills.js`, `pics/`, `index.html`, `watch.html`, `voice.js`, `review.json` (your entry for the Review page: the files it loads to give your problems), `test/`, the panel report and its clips (no symlinks: `LANE_SYMLINK`);
- new voice clips in `docs/lessons/voice/cache/` (`<hash>.webm` and `<hash>.json`), add only: never change or delete one.

**Forbidden paths:** the runtime (`kit/lesson/`: `player.js`, `player.css`, `practice.js`, `skills-runtime.js`), any other unit's folder or skills file (the v1 `docs/lessons/foundations/skills.js` included), `docs/lessons/check.mjs` and `check-m1c.mjs`, `docs/lessons/skill-ids.json` and `skill-migrations.json`, the review page (written from every lesson's `review.json` by `tools/build-review.mjs`; a merge conflict there: take main's version), `kit/` (`kit/lesson/paths.js` included), `tools/`, the module's own page (`modules/NN-name/src/`, `index.html`, `page.json`) and `units/` (P2 build output). Need one of them changed? File a kit change request with the conductor.

**Unit rules:**

- Every page in the unit includes `<script src="../../../../kit/lesson/paths.js"></script>`. It loads the runtime only with `JetLessonPaths.loadRuntime(...)` and other units' files only with `JetLessonPaths.loadUnit('<address from the site root>')`. It links other units with `data-unit-href="<address>"`. No `?runtime=` or other override in page JS.
- Skill ids are `<unit>.<name>` and are frozen once merged: never rename or delete one. Your skills file registers them with `JetSkillsRT.add(S)` and uses only the frozen helpers on `window.JetSkillsRT`.
- A check that is wrong for one of your skills or steps may be waived only in your unit's `check-allow.json`, as `{ "<CODE>": { "<skill id or step N>": "<reason>" } }`, and only by the conductor: ask in your PR. A lane's own change to it fails lane-diff (`LANE_WAIVER`). Correctness codes (a broken value, a wrong last step, a trap on the answer, a failed independent check) can never be waived, and a waiver that no longer matches a failure fails as `ALLOW_STALE`. Never edit a check to make it pass.

**The gate command** (run it on the final tree; it must end `0 failed`):

```
node tools/test.mjs
node tools/qa/qa.mjs lessons --unit <unit> --viewport 390
node tools/qa/qa.mjs lessons --unit <unit> --viewport 1280
node tools/lane-diff.mjs --base origin/main --unit <unit>
```

`qa.mjs lessons` runs `docs/lessons/check.mjs` (every unit, link, skill and the M1C panel classes), the unit's goldens, `cues.mjs`, the unit's `test/unit-page.mjs` and every test the unit lists in `test/gate.json`, then prints the steps that are still manual: frames, design score, keyboard pass and the browser-only panel classes. Do those yourself and report them. Every failure line reads `FAIL [CODE] unit · file:line · what · value · tried · fix`. A missing Playwright or Chromium exits non-zero with `QA_NO_BROWSER` and the fix command; that is never green. Put the gate output in the READY block's Tests and Failed fields.

**Your unit's own tests** go in `<unit>/test/`, and `test/gate.json` names every one, or the gate fails (`OWN_TEST_UNLISTED`). A test goes under `tests` with its options; `{width}` becomes 390 or 1280. A file that is no test goes under `helpers` with the reason. Never move a test to `helpers` because it fails.

```
{ "tests":   [ { "run": "cues.mjs" }, { "run": "labels.mjs", "args": ["--width", "{width}"] } ],
  "helpers": { "serve.mjs": "the page server the tests share", "routes.mjs": "run by unit-page.mjs" } }
```

A test starts its own page server or opens the files, needs no other program, and ends with `process.exit(fails ? 1 : 0)`. To run only these tests: `node tools/qa/gates.mjs --units <unit> --own`.

**The brief and the skeleton:** the conductor writes the unit's brief from `docs/lessons/brief.template.md` (m1 is the worked example): the chapter and beat, the hook, the Watch length, 3–6 skills, the design task, the exit level, the deck, 2 extra personas and any new pics primitives. The conductor then runs `node tools/new-unit.mjs <unit> --brief <path>` and merges the skeleton it writes (calc, lesson, pics, skills file, unit page, Watch page, unit-page test and brief.md, every line marked Placeholder, already passing check.mjs and the lessons gate) before your lane starts; the factory also writes your `review.json` (the Review page lists your lesson once it is registered and built), and prints what the conductor still registers at the merge (`node tools/new-unit.mjs <unit> --steps` prints it again). You replace every Placeholder (`grep -rn Placeholder <your unit folder>`). The id's letter picks the module (kit/reference/GLOSSARY.md, "Lesson unit ids and modules").

**A new pics primitive** (a drawing helper several units need): the brief lists it under **New pics primitives:** as a `JetPics` name, and the factory refuses the brief until the library has it ("the conductor adds <name> to the pics library first"). The conductor adds it to `kit/lesson/pics.js` before your lane starts. A helper only your unit needs stays in your own `pics/`. What the library holds, how to load it and the q1 contract are in kit/README.md, "Pictures library (JetPics)".

**The panel:** before READY, run the persona panel with `node tools/panel.mjs --unit <unit> [--model opus|sonnet]` (`docs/lessons/testing/personas.md`, "Running the panel"): the core personas P1, P2, P4, P5 and P6 plus the brief's 2 extra, and the novice learning gate, each as its own tester agent in its own browser; the Fable model is refused in code. It fails closed (every persona and the novice must report, at most 2 retries each, else INCOMPLETE and a non-zero exit) and writes `<unit>/panel.md` with the model, the prompt hash and the cost of each round. PASS is no Blocker or High; the cap is 3 rounds. m1's report (`docs/lessons/testing/m1-panel.md`) shows the findings' shape. Its failure classes are now the M1C checks, so start from a green `check.mjs`.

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
