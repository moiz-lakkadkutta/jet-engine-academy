# Prompt for local Claude Code: finish Jet Engine Academy as one course

How to use: open Claude Code in a fresh clone of `moiz-lakkadkutta/jet-engine-academy` on a machine with a real GPU and Chrome, then paste everything below the line. State of the repo and gstack command names were checked on 2026-12-11.

---

You are finishing Jet Engine Academy: a jet engine course from first principles to PhD level, made of a 3D knowledge tree, 13 module pages and 7 simulators. Each page was built by a separate session that could not see the others. Every page is individually strong, but together they feel scattered: 19 open PRs, a dozen temperature colour scales, three theme mechanisms, two meanings for `T0`, a different "typical turbofan" on each page, no hub, and no story joining them. Your job is to turn this into one coherent course without losing what makes each page good.

You are the conductor. You plan, write the shared contracts, hand out lanes to parallel workers, and gate every merge. You only write page code yourself during the pilot.

## What I care about

- Immersive and interactive: the engine fills the screen in 3D and the lesson floats over it. Something to do on every concept.
- Uncluttered: one idea per screen, one primary action, depth one tap away. Clutter is a failure even when everything on screen is correct.
- Simulators at engine-maker grade: every variable exposed and editable, real station numbering, assumptions and validity ranges visible, results validated against published data. The Engine Workbench is the reference for this. I rejected the Engine Lab's learner UI.
- Real engineering accuracy. A number on screen is either computed by a validated model or cited.
- Big pages are fine. Never trim content, lessons or physics to save size.
- The quality gate in `README.md` (style guide) stands. Read it in full.

## Phase 0: get oriented (no code changes)

1. Install gstack if it is missing: `git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack && cd ~/.claude/skills/gstack && ./setup`, then add the opt-in packs with `~/.claude/skills/gstack/setup --pack design,release,ops,browser`. Confirm these skills resolve: `/autoplan`, `/plan-ceo-review`, `/plan-eng-review`, `/plan-design-review`, `/review`, `/design-review`, `/qa`, `/build-check`, `/gstack-ship`, `/document-release`, `/retro`, `/careful`, `/freeze`. The ship skill is `/gstack-ship`, not `/ship`. If a name differs in your install, use the installed equivalent and tell me which.
2. Run `git fetch --all` and read, in this order:
   - `README.md` (course style guide and quality gate), `kit/README.md`, `kit/physics/MODELS.md`.
   - `handoff/README.md` on `claude/handoff-179702473926022` (index of every thread), then every `handoff/*.md` on every `claude/*` branch. PR 8 (turbomachinery) has no handoff, so read its diff.
   - Story bible: `design/story.md` on `claude/project-thread-m4v82r`.
   - Design-system draft: `handoff/unify-look.md` on `claude/project-thread-50yppp`.
   - Hub and course bar plan: `kit/course/PLAN.md` on `claude/project-thread-j2ddrr`.
   - Continuity audit: `kit/reference/CONTINUITY-AUDIT-WIP.md` on `claude/project-thread-1bfwli`.
3. Run `node tools/build.mjs` and `node tools/test.mjs` on main and record the baseline.

Current state, so you can check your reading: main holds the kit (PR 19), the knowledge tree, module 10 (PR 3) and the Engine Workshop sandbox (PR 17). Open PRs are modules 1, 2, 4 to 11, 15, 18; simulators 12 (core, Lab, Workbench), 13 (Life), 14 (Experimental), 16 (Transients), 20 (Shape Lab); docs 21 and 22. Four branches have no PR and hold only documents (story, look, hub, audit). There is no `CLAUDE.md` and no CI.

## Phase 1: one trunk

Lanes cannot work coherently against 19 stale branches, so the backlog lands first, as it is. Unifying comes after. I authorise you to squash-merge these PRs into main in this order. Tag main `pre-unify` before you start.

1. Docs: PR 21, PR 22, then the four document-only branches (open one PR that brings in `design/story.md`, the three handoffs, `kit/course/PLAN.md` and the audit file).
2. PR 12, the simulator core. Merge main into it first. It and main both changed `kit/physics/gas.js` in different lines: keep both changes as JetGas 1.2.0, run `node tools/build.mjs`, `node tools/test.mjs` and `node simulator/core/gen-validation.js`, and record in `VALIDATION.md` any numbers above 2,000 K that move.
3. Simulators 14, 13, 16, 20. PR 14 also edits `tools/pages.json` and `tools/test.mjs`, so update it from main first.
4. Modules 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 15, 18. Each touches only its own folder, so order does not matter.

Landing check for each PR: tests pass, and the page opens at 390×844 and 1280×800 with no console errors and a drawn 3D canvas. This is a smoke test. The full bar applies in Phase 3. If a PR fails the smoke test, fix it on its branch before merging; do not merge a broken page.

As each page lands, capture its baseline: screenshots of the first screen, a deep section and an open detail view at phone and desktop sizes in light and dark, its self-test result, and an inventory of every interactive control and what it does. These baselines are how you later prove nothing was lost.

## Phase 2: the single source of truth (one serial lane, before any page is touched)

Build these on one branch, in this order. Run `/autoplan` on your plan for this phase before writing code (it chains the CEO, design and eng plan reviews), and bring me its taste and scope calls in one message together with the decisions listed at the end of this prompt. Wait for my answer here.

1. **`CLAUDE.md`**: a short constitution that points to the files below, states the rules in "Rules for every lane", and declares the checks with a `gstack:verify:` line so `/build-check` and `/gstack-ship` run `node tools/test.mjs`.
2. **Reference and notation, `kit/reference/`**: `GLOSSARY.md`, `reference-engine.json` and `reference.js` (`JetRef`). ESN 011 is the tree's One Breath turbofan; its numbers come from `knowledge-tree/src/physics-model.js`, with the CFM56-7B as the narrowbody comparator. Settle all nine findings in the audit (Tt and Pt for totals, N1 and N2, SAE ARP 755 stations with a note for stage stations, where EGT is measured, TSFC in g/(kN·s) with lb/(lbf·h) in brackets, LHV 43.1, the take-off and cruise T4 statement). Add a test that fails when `JetRef` drifts from the tree model, and turn the audit's scans into `tools/continuity.mjs` so drift fails the test run from now on.
3. **Story, `kit/story/`**: `story.js` (`JetStory`), `story.css` and a test, mirroring `design/story.md` word for word. The story copy is final; do not rewrite it.
4. **Design system, `kit/DESIGN.md`** plus the code behind it: the new tokens, one physically anchored temperature scale (`kit/ui/temp.js`) used by both CSS and three.js, one theme mechanism (`JetTheme` classes), `kit/ui/stage3d.js` with the 3D conventions (three r147, one field of view, tone mapping, air flows left to right), the lesson-step pattern, and the phone rules. Run `/plan-design-review` on it and raise every dimension below 8.
5. **Shared 3D, `kit/3d/`**: extract the renderer setup and engine geometry that modules copied from the tree. This is the riskiest step for visuals, so compare against baselines closely.
6. **Simulator standard, `kit/sim/`**: one contract every simulator meets. A variable registry (name, symbol, unit, range, default, station, group) as the core's `Sim.variables()` already provides; every input editable; every station and output inspectable; SI and Imperial; save, load and share as JSON; a searchable "all variables" panel so depth never clutters the default view; an assumptions and validation view. All simulators run on `simulator/core` and the kit, and none loads sibling files at runtime.
7. **Course hub and bar, `kit/course/`, `kit/ui/coursebar.*`, `hub/`**: as planned in `PLAN.md`. The hub shows the acts, progress and ESN 011's traveller. Test early whether progress survives between hosted pages, and fall back to the progress code if not.
8. **QA harness, `tools/qa/`**: every earlier session wrote Playwright scripts in `/tmp` and lost them. Commit one harness: screenshots at 390×844, 820×900 and 1280×800 in light and dark, a pixel diff against baselines, console-error capture, a self-test runner, and the interaction inventory check. Run it headed in real Chrome on this machine's GPU and write the WebGL renderer string into each report. All earlier checks used software rendering, so the real-GPU look has never been verified.
9. **Pre-register every page** in `tools/pages.json` and `tools/test.mjs`, so that no lane ever needs to edit a shared file.
10. **Pilot**: apply all of the above to four pages yourself: the knowledge tree, module 10, one module of your choice and the Engine Workbench. Fix the contracts where the pilot shows they are wrong. Then run `/plan-eng-review` on the lane plan, show me the four pilot pages and the hub, and wait for my go. After that the kit is frozen: changes to it go through you alone.

## Phase 3: the swarm

One lane per remaining page: 11 modules and 6 simulators (Engine Lab, Life, Transients, Experimental, Shape Lab, Workshop). Each lane is a worker in its own git worktree and branch, run in waves of four to six, in story order so neighbouring chapters are reviewed together:

- Wave 1: Foundations, Architectures, Thermofluids, Cycle, Engine Lab.
- Wave 2: Turbomachinery, Combustion, Inlets and nozzles, Shape Lab, Life Lab.
- Wave 3: Materials, Heat transfer, Structures, Transients Lab.
- Wave 4: Testing and MRO, Future propulsion, Experimental Lab, Workshop.

Use Claude Code subagents with worktree isolation by default, because they can drive a browser. gstack's own local crew runner (`~/.claude/skills/gstack/crew/bin/gstack-crew`, see `docs/captain-without-capy.md`) gives spend caps and crash recovery, but its workers have no browser, web or skills, so if you use it, run all QA and gates from the conductor.

Give each worker a written brief containing: its page folder (the only place it may write), the contracts to read (`CLAUDE.md`, `kit/DESIGN.md`, `kit/reference/GLOSSARY.md`, the kit READMEs, its own handoff file), its baseline, its findings from the continuity audit, and the definition of done below. A worker that needs something from the kit writes the request to `handoff/kit-requests.md` in its branch and carries on; you batch those between waves.

### Rules for every lane

- Write only inside your page folder. The kit, tools, story copy and reference values are read-only.
- Keep the page's own hook, lessons and interactions. The story opener sits under the hook and never replaces it.
- No copied kit code, no private colour scales, no numbers for ESN 011 that are not in `JetRef`.
- Never skip, weaken or delete a test to get green.

### Definition of done for a lane

1. **On the kit**: built from `src/` through `tools/build.mjs` into one self-contained file; tokens, theme, temperature scale, 3D stage, course bar, story opener and closer all come from the kit.
2. **Continuity**: `tools/continuity.mjs` passes for the page; notation, stations, units and reference numbers match the glossary; the page names which reference engine it uses.
3. **Accuracy**: every model has reference cases with a cited source and a tolerance in its self-test. A separate referee worker, which has not seen the lane's code, independently recomputes at least ten displayed values and checks them against published sources (Walsh and Fletcher, Mattingly, Saravanamuttoo, NASA pyCycle cases, NACA 1135, type certificate data, ICAO emissions data). Disagreements are fixed or documented on the page.
4. **No loss of learning**: every control in the interaction inventory still works, the self-test passes with at least as many checks as the baseline, and no lesson, analogy or exercise was removed. Visual changes against the baseline are intended and listed.
5. **Seen on a real GPU**: the QA harness passes at phone, tablet and desktop sizes in light and dark, with zero console errors, text at 14 px or larger, controls at 44 px or larger, one sheet open at most, and reduced motion respected.
6. **Simulators only**: meets `kit/sim/` in full, with every variable reachable and the default view still calm.
7. **Gates, run by you on the lane's PR, in this order**: `/review`, then `/qa`, then `/design-review`, then `/gstack-ship`. Merge only after all four pass, one PR at a time, and rerun `node tools/test.mjs` on main after each merge.

A lane that fails the quality gate is rebuilt, not patched. Say so in your wave report.

## Phase 4: make it one course

1. Walk the whole course from the hub in story order, on phone and desktop, as a new learner: every opener, closer, proving-ground card, next link and progress signature. Fix every seam.
2. Run `/design-review` across the hub and all pages together, and `tools/continuity.mjs` across everything.
3. Run `/document-release`: README in story order, `modules.json` statuses, the kit migration table, and one fresh `handoff/README.md` that replaces the per-thread handoffs.
4. Give me the list of built files to republish as hosted pages (their URLs are in `kit/course/PLAN.md`), then run `/retro`.

## How to work with me

Ask me only at the two gates (end of Phase 2 planning, end of the pilot), and before anything that changes the knowledge tree's look, rewrites story copy or deletes a page. Otherwise decide, write down why in the PR, and keep going. After each wave send one short report: what merged, what failed its gate and why, numbers that moved, and what is next. Report failures plainly. Use `/careful` throughout.

Decisions to bring me at the first gate, each with your recommendation:

1. Engine Lab: rebuild it as the guided front door to the Workbench's engine, or retire it and let the Workbench serve Act II as well.
2. Whether any knowledge tree visuals change under the unified temperature scale.
3. The canonical take-off and cruise numbers for ESN 011, as one table.
4. Anything `/plan-ceo-review` says should be cut or added.
