# Testing, merging and working in parallel

## What to run
1. Test what a change touched. Don't rerun a test that passed while nothing it reads has changed. Unsure: run it.
2. `node tools/test.mjs --jobs 2 --reuse` and `node tools/qa/gates.mjs --units all --jobs 2 --reuse` skip only what is certain and list every skip. Copy that list into the report.
3. Run everything on main once a night **without** `--reuse`. A failure stops merging until it is fixed.
4. A new or changed shared test runs on all lessons before it merges.
5. Passed only on the retry is not passed.
6. Test the exact version that gets merged, and compare main's tree with the tested tree afterwards.

## Before a joint merge
Rebuild (`node tools/build-units.mjs`, `node tools/build.mjs --check`), then record the hashes of the modules **and of every lesson page** with `node tools/page-hash.mjs <path>`. Leaving out the lesson pages once cost us about 20 minutes of testing.

## When a test fails now and then
Find the cause before changing anything, and force it: make the rare case happen every time, see the old test fail and the new one pass. Then plant the fault the test is meant to catch and see it caught. What we found:

| Looked like | Was | Repair |
|---|---|---|
| A double click ignored on a busy computer | The test's clock ran ahead of the page's: its "quick" clicks came more than 400 ms apart | Measure the time between the clicks in the page (#126) |
| Text not in view after a step | A fixed wait on the test's side | Wait on the page's own clock and two drawn frames (#126) |
| A right answer refused, once in many runs | The test typed `40` for 39.999; the page asks for 3 figures | Type `40.0`, as the page asks (#127) |
| A right answer sent as a wrong one | A fixed list of wrong values can hold the right answer | Work the wrong values out from the problem |

- Random problems hide rare faults: one good run proves little.
- A fixed wait measures the computer, not the page.
- Without the `vendor-cache` link, 3D is blocked and checks can pass while testing nothing.
- Shared tests skip or refuse a lesson that isn't registered. To confirm yours is, compare its test count with that of a made-up lesson id: yours must be higher.
- `rsync` needs `-c`, or a changed file of the same size is skipped.

## Several sessions side by side
- One gatekeeper merges and owns the shared files; everyone else writes in one folder.
- One board with one job per session. A job ends with a proof, not with "done".
- Whoever built something never checks it.
- More sessions stop helping when the computer is full: tests slow down and start to fail on time. Cut repeated tests first.
- Don't run the same long test in two places. Agree first who runs what.
- A job sent back twice stops and waits for a person.
- Watch the page size early: a voiced lesson with 3D reached 1.99 of the 2.00 MB allowed.
