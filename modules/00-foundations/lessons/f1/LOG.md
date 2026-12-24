- 19:07 start: reading brief, plan, m1
- 19:50 brief done, sent to conductor (brief ≈ 43 min incl. reading)
- 19:20 first build done (calc, lesson, pics, skills, index, watch); check.mjs run
- 19:24 unit-page test (practise, keyboard-only Do and Watch) green
- 19:35 cues test green (186)
- 19:37 tools/test.mjs 36/36 ok; shooting frames
- 19:38 panel round 1 started (P1 gate, P2, P4 opus, P5, P6, P10, P13; sonnet unless noted)
- 19:46 panel round 1 reports in (7/7): 1 blocker, 4 high; fixing
- 19:59 round-1 fixes done (blocker f1.solve one-step type; Do fresh numbers; hook/Gimli pictures; N1 %; answers hidden until answered; traps; facts); gate green
- 20:15 round 2 reports in (5/5): 0 blocker, 2 high (skill-2 pool, Do short message); fixed with mediums; gate green
- 20:16 panel round 3 started (P6, P2: verify the two round-2 highs)
- 20:17 PR opened early at the conductor's request (copy table for the owner); rebase pending P1a-gate (#48)

Time per step (shell clock). The first two lines were written before a session restart, from a clock that does not
line up with the later lines. Read the brief's time as "about 43 min incl. reading". The build's start time was not logged.
- Brief: about 43 min.
- Build: ends 19:20; its start time was not logged.
- Gate (tests, frames, keyboard, tools/test.mjs): 19:20–19:38, 18 min.
- Panel round 1, run and fix: 19:38–19:59, 21 min.
- Panel round 2, run and fix: 19:59–20:15, 16 min.
- Panel round 3: from 20:16, see below.
- 20:28 round 3 (P6, P2): 0 blocker, 0 high: PANEL PASS. Design review 1: hierarchy 6, consistency 5, polish 5, states 4, motion 7; unit-side fixes done; state frames added; re-score started
- 20:40 design review 2 (unit's own): 7/6/6/8/7. Root cause found: player.css '.pic svg text' overrode every f1 picture style (size 15px, UI font, ink fill); f1's picture CSS now scoped under .pic svg. Units neutral, fuel bars neutral, accent only on the sentence being spoken, layouts fixed; frames with real fonts
- 20:48 design review 3 (unit's own): 8/7/7/7/8; pass 3 fixes (phone text floor, step 6 callout, duplicate board equations, storage notice per §13, W1 font, dead accent stroke); final score started
- 20:59 design review 4 (unit's own): 8/8/6/8/8; polish pass (text halo removed, label collisions on steps 5, 6, 7, 11, 13, step-14 labels to 18 px); final re-score started
- 21:06 design review 5 (unit's own): 8/7/7/8/8; fixes: board word labels in the unit face, home buttons aligned, step 6/7/1 label fixes; final score started
- 22:58 design review 6 (unit's own): 7/7/7/8/7; its unit-side list fixed (step 6, dripstick, beta label, reveal motion). Scores recorded in panel.md; stopping the design loop at 6 reviews
- 23:25 rebased on main a7820b1 (P1a-gate). qa lessons --unit f1: fixed M1C-01 (answers in pictures, steps 5, 7, 13), M1C-05 (draws widened: factor, spin, angle), M1C-06 (guess whyNot), M1C-07 (ρ, ω, formula letters in the key), M1C-12 (upside down, sideways, slip). Left: REVIEW_SKILLS_MISSING (docs/lessons/review/index.html, conductor's file)
- 23:48 owner sign-off relayed: copy frozen at 9c05b4d (1 keep, 2 yes, 3 keep, 4 yes). Holding for voice.
- 24 Dec 2026, sample branch only: Watch's 14 lines are the script for Hope (`~/jet/swarm/f1-fun/script/f1-hope.md`), with figures and symbols in the captions. `voice.js` holds the finished recordings (Opus, 24 kbps, 1.07 MB), made by `~/jet/swarm/f1-fun/script/hope-voice.mjs`, which stops when a caption and a recording differ in one word. `moves` in lesson.js ties each old picture move to its new sentence. `copy.md` still lists the old lines, as signed off. Do not run build-voice.mjs on this branch: it would record another voice.
