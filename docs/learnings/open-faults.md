# Open faults

Faults in shared code and checks, not in one lesson. All 102 rows of the list of 25 December 2026 were gone through again on 27 December, most of them on the built pages of main (f70fb6a6). Rows found fixed, or repaired since, stand at the end (32). The severity is the worst rating a tester gave; "Now Low" or "Now Medium" in the state is our rating after the recheck. "Can't tell" and "Not seen" are not "fixed", and "(code read)" means nobody tried it. 15 rows of the first kind could not be settled. Reproduce such a fault before you repair it. No real phone and no screen reader was used. The numbers are the working list's own; missing numbers were fixed before.

## Worth repairing first
1. **98:** in t2's design task the reply to a wrong reason is out of sight on phones.
2. **22:** 68.1 % for 0.681 counts as a miss, although the value is right.
3. **100, 103, 85, 104, 28:** the page says something wrong or only half of it: the time for Watch, the number of problems left, an empty review, the button after the last skill, "Not that verdict."
4. **65:** on a phone, Watch's hint and calculator buttons stand below the window when a question opens.

## What a learner can meet (55)
| # | What goes wrong | Where | Severity | State |
|---|---|---|---|---|
| 3 | At 200 % zoom labels and axis titles disappear, picture is tiny, panes stay side by side | unit.js declutter, unit.css | High | Partly fixed. No label is lost any more; the picture is still small, because the panes stand side by side. Now Medium |
| 4 | Progress circles stay empty through guided problems; feels like no progress | practice.js, unit.js | High | Partly fixed. Three other counts now move; "Clean on your own" stays empty for the first 2 to 4 right answers. Now Low |
| 11 | Phone keyboard hides Check and the symbol keys; keys start below the screen | practice.js, unit.css | Medium | Partly fixed. Check stays, keys can be cut. Now Low |
| 13 | A reload, or changing skill and back, loses the open problem and its finished boxes | practice.js | Medium | Partly fixed. Skill change fixed, reload still loses it |
| 14 | Sticky header, pinned rows and Continue cover question text, replies or the focused item | unit.css, unit.js | Medium | Partly fixed. In Do at 390 the pinned prediction row cuts a line of the text; after a wrong answer, lines of the question go under the tabs. Now Low |
| 15 | No headings for skill, question, worked example; no cue that text sits above | practice.js, player.js | High | Partly fixed. Skill and question are headings. Exam depth opens at its own top since 27 December, and so does Practise on a short phone; on a taller screen Practise still starts at its first box (t2 at 1280: 296 px down). Open: headings in Do and for the worked example, a level-1 heading per part. Now Low |
| 18 | ³ is refused; vt1 / VT1 with a small v not read | player.js |  | Partly fixed. ³ is read, vt1 for Vθ₁ is not |
| 19 | √ key inserts no bracket | player.js keys | Medium | Still there, costs nothing. Now Low |
| 20 | x and w can't be letters in a formula (read as × and ω) | player.js |  | Partly fixed. w is read, x is not |
| 22 | A percent typed for a share (68.1 or 84 % for 0.681 / 0.84) counts as a miss | practice.js, player.js | Medium | Still there |
| 27 | A guess is always answered at once; no "noted, answered later" guess | player.js |  | Still there. A wish |
| 28 | "Not that verdict." for choices that are not verdicts | practice.js | Low | Still there |
| 30 | Bracket tip always says ÷(2U), whatever letters were typed | player.js LP.LOOSE | Low | Still there |
| 31 | Screen reader and voice mangle units, dm/dt, Δ, ², ψU², slashes | player.js SPEAK | Medium | Partly fixed. Voice fixed, screen reader not tested. Now Low |
| 32 | Answer box names: "Your formula", or "answer in (ratio, no unit)" | player.js | Low | Partly fixed. Units are named; "Your formula" and "(ratio, no unit)" remain |
| 33 | Step bar buttons and dots not reachable by Tab; repeated names | player.js | Low | Mostly fixed. Chapters are reached by Tab; two buttons are called "More" |
| 34 | Escape no longer closes the transcript panel after Tab leaves it | unit.js / player.js | Low | Still there |
| 35 | Calculator chips show givens rounded (0.087 for 0.08729); calculator can hide the question | player.js calcPanel | Medium | Partly fixed. The chips show full values; the open calculator still hides the question below 1280 |
| 37 | Board height drops, so the picture resizes mid-step | unit.css |  | Partly fixed. t2 step 13 and m1 step 1 still move by about 10 px |
| 38 | Labels revealed by an answer stay small, or get moved and never moved back | unit.js floorText, declutter; pics.js |  | Not seen in c2. Other lessons not tried |
| 39 | A highlighted part flashes orange even on temperature-coloured flow | player.js |  | Can't tell. Not tried |
| 40 | Reduced motion: the dashed frame cuts through other parts | player.css, player.js |  | Can't tell. No case found |
| 42 | Exam depth shows the opening picture and its question beside an unrelated problem | unit.js |  | Partly fixed. Still in t3, c4, m1, m2 |
| 44 | Looping pictures have no pause button | unit.js | Medium | Still there, needs a decision |
| 45 | Watch is ticked done although questions were skipped | player.js | Low | Still there. Needs a decision |
| 46 | An unrecognised miss gets only "Check your working"; steps don't open | practice.js | Low | Still there. Needs a decision |
| 47 | Mastery: guided answer finishes a type; one type can carry it; about 40 problems is a lot | practice.js (a rule of the course) | Medium | Partly fixed. One type no longer carries a skill. Needs a decision: a guided answer finishes a type, and a lesson takes 32 to 49 problems |
| 48 | Engine model's 72° nozzle gives reaction about 0.1; m2 teaches no exit swirl (0.263) | simulator/core |  | Can't tell. Needs a decision |
| 50 | Design task: shell marks and scrolls to the first box or first reply, not the right one | unit.js |  | Can't tell. Right with one open box; several not tried |
| 51 | Design task read-out: passing rows stand out; verdict under the slider is off screen on phones | unit.css |  | Can't tell. Not reached |
| 53 | "First step shown" with no step; unit can't choose the first line; no worked example for a later formula type | practice.js | Medium | Partly fixed. Label fixed, later types have no worked example. Now Low |
| 55 | A step can't take a negative angle | practice.js |  | Can't tell. The reader takes negative numbers; no such problem met |
| 56 | A problem can't hide its unit and ask the learner for it | practice.js | Medium | Still there, decided: not now. Now Low |
| 57 | Exam depth: in-between results can't be checked, so one early slip marks several boxes | practice.js |  | Still there. By design |
| 58 | Same numbers can come back after a slip; a right Watch number can still be changed; no minutes on "Unit mastered" | practice.js, player.js | Low | Partly fixed. The same numbers did not come back; a right Watch number can still be changed |
| 59 | "Pick up where you left off?" card is not announced and sits before the focused heading | unit.js | Medium | Partly fixed. Focus fixed, speech CAN'T TELL. Now Low |
| 61 | Small text and layout: board words 12 px; "Next skill: …" cut off; home shortens a bold stop line; unit blurb crowds caption | unit.css, unit.js, player.css | Medium | Partly fixed. Three of four; the bold stop line not reached. Now Low |
| 64 | t3's two lists: 2-figure answer must be retyped; unit printed beside every box; no skip of guided round; calculator = on phones; narrow exam depth; sense check after Next | player.js, practice.js, unit.css | High | Partly fixed. Open: Practise asks again for 2-figure answers; on your own the sense check comes after Next, out of sight. Needs a decision: the unit beside each box, skipping the guided round. Now Low |
| 65 | c2's lists: missed-before note on fresh numbers, no forced-colours focus, hints take back a type, hints push question out, focus lost on "Start practising", no one Continue button, more | player.js, practice.js, unit.js | High | Partly fixed, 13 of 18. Open: help buttons below the edge at 390, no heading on Watch steps, 0.38 for 0.380 the second time, long captions, five replies to a guess left out. Now Low |
| 66 | Live lesson text: c1.net unreal thrust, no kN message, "V₀ = 0= 0 m/s"; f1 "dripsticks" unexplained, 101 % vs 101.2 % | lessons c1, f1 (no one's lane) |  | Partly fixed. "dripsticks" is still not explained at first; c1.net's thrust not checked |
| 67 | m1.euler, tri, dh, pr, cont have no link back to their lesson | m1 skills.js |  | Partly fixed. tri and euler link back; dh, pr, cont not tried |
| 68 | Module 02 says air at 40 bar, 900 K is within 1 % of the gas law; published about 1.3 to 1.5 % | module 02 page |  | Still there |
| 79 | Next pressed within 150 ms leaves the new question 5 to 35 px high on a phone | practice.js:208 | Low | Not seen, at 40 to 600 ms. A slow phone was not tried |
| 81 | Next pressed within about 150 ms of the last answer (movement on): the new question sits 5 to 35 px too high on a phone, about 120 on a slow one | practice.js:208 | Low | Not seen. The same fault as 79 |
| 83 | A miss in Review is read out twice to screen readers | unit.js fixReview | Low | Still there in the check. Review not tried |
| 85 | f1's four old skills come back in Review but can't be practised in f1 | docs/lessons/foundations/skills.js, f1 | Medium | Partly fixed. Gone from Review; the homes of f1 and c2 still promise a review that will be empty. Now Low |
| 87 | On a short upright phone (390x664) Watch opens with the focus on its heading, which is off screen below Back/Play/Next | unit.css `.u-brief` block (order:6), unit.js:118 | Low | Still there |
| 93 | In the design task a hint and a worked step open with ≈. Everywhere else ≈ means "close" or "not counted". c2 (published), c3 and c4 alike | unit.css:288 (`.item .fb::before`) and each unit's do.js | Low | Still there (c3) |
| 96 | In a low window (640x360) a reply of about five lines leaves the answer box 16 px above the visible part, although box and reply fit together: showFb keeps 72 px free for the button below. f3.add:2 (6 of 27 draws of f3.add) and f3.rel:1 (5 of 27); c1.net and c1.ram 0 of 27 … | practice.js `showFb` (line 87) | Low | Not seen in 24 misses in f3. The two types of the row may not all have come up |
| 100 | The home gives two times for Watch: its row says e.g. "4 min", which is only the listening, while the Watch part itself says 10 to 13 min with the questions. f1 t1 c1 c2 c3 c4 m1. A learner plans with the short one | unit.js `minutes()` | Medium | Partly fixed. Open in t1, c1, c2, c3, c4, m1 |
| 103 | "At least N more problems" stands still or goes up after a slip, and the page does not say why: a student saw 3 after three problems in a row, and 5 become 6 after a finished problem, and felt cheated. The rise is meant (the comment above `left` says "at least" stays true). Not reproduced, only read in the code | practice.js `left`, `showLeft` (lines 54 to 60) | Medium | Still there in part. After a worked solution, 1 can become 4, and the page does not say why |
| 104 | After the last skill is mastered the main button still says "Next problem"; the link to the design task comes only after it is pressed. Not reproduced, only read in the code | practice.js:197 (`button.go`) | Low | Still there. Now seen (f2) |
| 106 | At 200 % zoom the textbook table on a lesson's home is cut off at the right edge, and nothing shows that it scrolls sideways (m3, one tester; the other lessons were not looked at) | the home's `.key` tables, unit.css | Low | Still there, in all four lessons tried |
| 111 | The voice switched off in the middle of a line does not stop the recording: it sounds on to the end of the line | player.js | Low to Medium | Still there. New, found on 27 December, on main too |
| 112 | On a phone 320 px wide the 3D button covers the last 22 px or so of the chapter's line in c1, t1 and f2, and in c3's new version; from 360 px it is clear | kit/fun/view3d.js (`.jv-open`); f3 sets its own place in fun/look.css and is clear | Low | New, found on 28 December |

## Checks, tools and documents only (17)
| # | What goes wrong | Where | Severity | State |
|---|---|---|---|---|
| 49 | No shared design-task flow (two controls, hand steps, any quantity, replies in view); each unit copies it | practice.js design, kit |  | Still there (code read) |
| 69 | JetRef lacks turbine, compressor, cruise jet and booster numbers | kit/reference |  | Still there in part (data read) |
| 70 | check.mjs lacks turbine, stage and cruise values; doesn't fail on a skill no script loads | docs/lessons/check.mjs |  | Can't tell. Not tried |
| 71 | New-unit template: old page layout, earlier skills not loaded, loads f1's old skills file | tools/new-unit.mjs, unit-template |  | Still there (code read) |
| 72 | Docs don't say a board's two lists are joined by "=" | player.js header |  | Still there (code read) |
| 73 | Tolerance helpers for 3-figure working live in each unit, not the runtime | skills-runtime.js |  | Can't tell. Not tried |
| 74 | Check trips on "sin 18°", on labels that fade in late, and on two graphs with the same words | stage-page, layout L9, check-m1c |  | Can't tell. Not tried |
| 77 | Written explanation in Do's last part can't be required: the check presses on without typing | stage-page.mjs |  | Can't tell. Not tried |
| 78 | New units need registering (pages, course list, review page link) | tools/pages.json, review page |  | Partly fixed. new-unit.mjs --steps lists what is left (code read) |
| 88 | doors.mjs doesn't say which click failed: a stopped run keeps only the first line of the error | kit/lesson/test/doors.mjs, the `jobs` line |  | Still there (code read) |
| 98 | In the design task, the reply to a wrong reason ("Not that one…") lands below the visible part on phones: 0 of 72 px seen in t2 at 390x844, 390x664 and 360x640, 0 of 48 in f3 (16 of 48 at 1280x800). Nothing scrolls to `.fbw` after a wrong choice. The shared task has the same gap by reading only, not run | practice.js:607 (`design`), and t2's and f3's own Do (`.whyq` in index.html) | Medium | Partly fixed. t2 still hides the reply. Lessons with their own Do not tried, except f3 |
| 99 | layout.mjs L11 looks 350 ms after each step, but the page puts the row of Back, Play and Next in view two screen frames after the step. On an overloaded computer (load 60) the frames came later: t2 at 360x800, steps 9 to 11, 'the row is not whole', once in all runs of 23 Dec. The page is right … | layout.mjs L11 (`go`), unit.js rowInView |  | Can't tell. Needs an overloaded computer |
| 101 | Watch's picture stays hidden for good after a quick visit to Practise or Review, when frames come very late (400 ms each in the test; at 0, 60 and 150 ms it never happened) … | unit.js, mirror(): `mirrorObs = new MutationObserver(() => requestAnimationFrame(sync))` | Low | Still there, only with frames 400 ms late |
| 105 | tests: doors.mjs c4 at 390 ran once into 30 s at a page load (24 Dec, load about 25), then passed 6 times; cause not proven. If it returns: find which request hangs | doors.mjs |  | Can't tell. Not run again |
| 108 | tests: stage-page f2 at 390, part page (line 401: the reply in view after a wrong guess, step 2) failed once (24 Dec, busy Mac), then passed 4 times. The reply had not begun to scroll 0.9 s after the click. Not reproduced in 17 repeats each on phone/scroll and main 9d14114d. Cause unknown | stage-page.mjs |  | Can't tell. Not run again |
| 109 | tests: f2's graph.mjs failed at 390 and 1280 in one run (24 Dec 16:40, load up to 234): 30 s without a number box in Practise, both times on f2.area in dark. Alone it passed 4 of 4 (main and #125). Not reproduced: page slowed 12 times, each fixed wait taken out, 723 tries of f2.area and f2.slope on both versions, 0 misses … | graph.mjs |  | Can't tell. Not run again |
| 110 | tests: check-planted.mjs copies the project while passed.test.mjs has a temporary git folder in tools/qa/test, and stops with ERR_FS_EISDIR (26 Dec, tools/test.mjs --jobs 2, all four parts). Alone it passes 77 of 77 | check-planted.mjs, passed.test.mjs |  | Can't tell. Not run again |

## Small gaps in stage-page.mjs, found in the review of #127
None has caused a failure in a run so far, and all would fail loudly: tiny answers are typed as `1e-7`, which the page refuses; a whole-number problem with no plain sum gets a decimal answer; the sum reader drops a leading minus, so "-5 + 3" reads as 8.

## Open in f1 (#120)
The unit is printed beside every answer box, also at exit level, so choosing a unit is never tested. No problem needs the cosine. Not tested on a real iPhone or with a screen reader. The opening says one engine stops at 41,000 ft, while step 1's "Explain again" has both stopping on the way down: put it right at the next recording. "About 30 min" covers the six missions, not mastery.

## Fixed, found so on 27 December 2026 (32)
| # | What went wrong |
|---|---|
| 1 | Hub, tree and modules 00/02/03 don't link the f1, t1, c1, c2 lesson pages (m1 has a card) |
| 5 | Learner can't see how many problems are left |
| 6 | "Exam depth" has no row on the unit home; testers only found it by typing #deep |
| 7 | Story reader is sent into Review by the main button |
| 8 | Worked solution offered only after a second wrong try, among the tools (repaired on 27 December: right under the reply after one miss) |
| 9 | No clear place to stop after a mastered skill or for today |
| 10 | Review/Check counts only after "Next problem" on the last answer; learner restarts it later |
| 12 | Captions cut to 2 to 4 lines, scrolling needed; box has no name and no Tab stop |
| 16 | Value above a highest value (or below a lowest) can be marked right |
| 17 | η and "eta" typed give "Unknown symbol", though pages show η |
| 21 | Trailing zero left off (47 for 46.995, 0.38 for 0.380) costs a clean answer or confuses |
| 23 | Final answer rounded and typed early in a step box counts as a miss |
| 24 | After a wrong choice the focus jumps to another choice; a second Enter answers |
| 25 | First choice looks already selected |
| 26 | Wrong last choice or missed guess: the reason for the chosen option is never shown |
| 29 | End of check: "The others were right on a later try" reads wrong when 0 of 2 |
| 36 | A long board makes the whole page wider than a phone |
| 41 | A skill's picture with cues shows parts invisible in Practise |
| 43 | Phone's full-height sheet hides a problem's own picture (a graph to read) |
| 52 | "Now on your own" is followed by a guided problem of a new type |
| 54 | A count (stages) is asked "to 3 significant figures" and printed "5.000" |
| 60 | Watch end screen can land below the window |
| 62 | Messages: "1.021" read as a thousandth with no hint; two wordings for "keep figures"; "rusty" is unclear |
| 63 | Dot of ṁ drifts right in the code font (seen in a Review question of t1) |
| 80 | exam-stage fails 31 checks on f3's new problem types |
| 82 | "No voice" notice can't be closed while the resume card shows |
| 84 | Old m1 bookmark with #key opens the home with the symbols closed |
| 86 | A lucky near miss by a wrong method is told to look for a small calculation mistake; m1's axial Euler hint never says how to get U from rpm |
| 92 | Row 2, the part #87 left: Watch steps that ask a question still have a tiny picture on short phones. m2 on main f8a1f0a9: steps 4, 5, 8, 11, 13, 16 ar |
| 97 | m1's Watch steps 5 and 13 leave labels out on phones of 390x664 and 360x640 (step 5: "swirling out", "spiralling round the axis"; step 13: "Same work, |
| 102 | exam-stage's end of check 4 (a near value, then the answer cut off) fails for a type whose answers can never be cut off (0.25, 0.5, 2, 3, 4): it draws |
| 107 | tests: stage-page (design, D3) and layout (exam, L5) type wrong values that are not whole; a question with `whole: true` gives those a free note, so b |
