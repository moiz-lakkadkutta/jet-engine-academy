# c2 lane log

| Step | Result |
|---|---|
| Panel round 1 | FAIL: 0 Blocker, 11 High, 35 Medium, 20 Low |
| Panel round 2 | FAIL: 0 Blocker, 2 High, 34 Medium, 24 Low |
| Panel round 3 (the last) | FAIL: 0 Blocker, 4 High, 30 Medium, 24 Low |
| Referee on 7157b7f | 0 Blocker, 0 High, 2 Medium, 6 Low; both Mediums fixed |
| Independent review of 7157b7f | BLOCK; all listed items fixed in 4b965de |
| Independent re-check of 4b965de | MERGE (reported by the conductor); its Low 1 fixed after it |
| Copy review of 4b965de | 0 Blocker, 0 High, 5 Medium, 8 Low; all 13 fixed |
| Design review round 1, on 4b965de | hierarchy 8, consistency 7, polish 7, states 7, motion 7; 5 Medium and 5 Low, all changed |
| Design review round 2 (the last) | hierarchy 8, consistency 8, polish 7, states 8, motion 8. The bar of 8 is missed on polish. Its 2 Mediums and 1 Low were changed afterwards and not scored again. Left: on a phone, "60" on the graph's axis sits about 3 px above "20" and "40" |

What to know for the next unit:
- Print in-between values with enough figures for every taught route, and test every route at full, 4 and 3 figures (`test/routes.mjs`).
- Count traps on the generator's own output: the runtime drops a trap that equals the answer without a word.
- The player moves labels off drawn lines, so strike a label out with text-decoration, not with a line.
- `P.tri = true` with a skill's `pic` puts the unit's own figure on the stage in Practise.

## After the MERGE verdict on bd14706
- Independent review r3: MERGE, no Blocker, High or Medium. Its four small points are done: the Do picture no longer shows the verdict before it is answered; the practice loop says "heating" for helium and draws T3 level with T9 in skill 4; copy.md now also lists wording that only some draws show.
- Independent design check: polish 7. C1 to C4 done; not scored again. The phone drawings of steps 11 and 12 (picNarrow) need the player of 4f213de or later to show.
- Hidden answers: Chrome's raw accessibility tree listed 6 of 6 before; 0 after (KCR 13).
- The opening picture is redrawn in the VISUALS.md style. No tester or reviewer has seen it.

## After merging lane/p2a at 65daa5c
- The keep-4 message only replaces a miss: test/marking.mjs judges with the page's own marking. Before: 2,384 free notes lost in 9,600 problems, in 8 variants. After: 0 in 57,600. In `marking.mjs 300 --all`, 4,268 of 4,956 three-figure misses on the single answer are told to keep 4 figures; the other 688 get the page's general feedback (KCR 14).
- c2's own rule for hidden answers is gone; the shared one does it.
- Steps 8, 11 and 12 looked at in the new player at 390 and 1280.

Opening picture (steps 1 and 2, and the core in step 9): redrawn outside this lane from the shared engine drawing and put into `pics/hook.js` unchanged. Straight casing, larger burner flames, heat streaks into both bars, and a “?” for the share that becomes work. `test/copy.mjs` now also lists the words drawn in every picture.

After the reviews at d3a1da6 (code: MERGE; design: PASS, 8): main 1b58a89 merged. On Review the picture column can be 242 to 300 px wide: the opening picture spreads its rows there (a container query in `pics/hook.js`), so every label keeps its place; looked at from 320 to 1366 px. The copy table keeps “<” and “>” in step 12. The hint in Do’s last hand step no longer breaks inside its formula.

## Opening, missions, 3D and a shorter Practise (sample/c2-fun, 28 December 2026)

- **Time.** The course said 35 min. Counted: check 3, Watch 14 (3 to listen, 8 questions), Practise 30 (15 problems at 2 min), Do 10: 57 min. An estimate; no learner was timed. Full mastery takes at least 36 problems (counted by `test/short.mjs`).
- **A sentence gave the Do's answer away.** "Going further" said which pressure ratio the perfect loop needs. It now says real air needs more, and the number comes after the Do is solved.
- **`skills.js`** asks a running mission which problem type comes next. Without missions (the review page) nothing changes.
- **The 3D button lay on the equation at 360 px.** The equation starts at the left and a little lower, and the button drops its icon there.
- **Tests with planted faults:** missions, short, open, visitor, split3d. The one for "no WebGL" passed at first with its fault in: the test clicked the button away. It now looks before it clicks.
- **Long replies ended below a phone's screen** (step 2 after a missed guess, 9 and 10 after the right answer). They are shorter now: the note on real cores and hotter flames moved from step 10 to "Going further"; the one on real air was there already. Raising the sheet for them was tried first and was wrong: after the answer the picture has to stay in view (`visible.mjs`). `fun/rise.js` raises it only for a reply to an answer that is not right yet, and for the Do's last explanation, which the page used to scroll past. `test/visitor.mjs`, parts `long` and `task`.
- **In the Do a wrong verdict and a wrong last reason were answered below a phone's screen** (87 to 116 px under it). `do.js` brings the reply into view, as it did for typed answers already.
- **After two misses a reply was too long for a small phone** (step 10, both orders, up to 46 px below the screen at 360x640; step 2 after the first guess, 20 px). The page joins the last choice's reply and the explanation; each fitted alone. Shorter words, same facts and numbers. `test/visitor.mjs`, part `long`, had tapped only one of the two wrong choices: it now taps each, and both in one visit in both orders, at 375x667 too, with the old lengths as planted faults.
- **`test/split3d.mjs`, part `moves`, failed once on a busy computer** with "the shaft stands still (0)": no picture had been drawn in its 0.7 s. It now waits for at least 8 pictures as well (after Hold: 8 of the browser's turns to draw) and fails after 20 s without them. Proved with one picture every 1.8 s: the old check fails with that same message, the new one passes, and a shaft that turns with no work is still caught.

## The recorded voice (sample/c2-voice, 28 December 2026)

- Hope speaks the opening (30.7 s) and the 13 Watch lines (165.5 s): 22 kbps, 702 kB, page 1.71 MB. `voice.js` and `fun/open-voice.js` are written by a script that refuses a caption whose words are not the recorded ones. Do not run `build-voice.mjs` on this unit: it would record another voice.
- Captions follow the recording, with figures and short forms on the screen. The opening's times and moves are the recording's, so a visitor without sound sees it at the same pace.
- Replies, hints and "Explain again" are text only; step 11's prompt has its clip of silence. Without the two files the lesson is whole, with the browser's voice.
- Tests: `test/voiced.mjs` gives the page with and without its recording; `test/quiet.mjs` (new) watches for a second voice; `test/open.mjs` holds each move against the time its word is said, typed from the recording's word list; `test/visitor.mjs` looks at the replies on the page with the recording.
