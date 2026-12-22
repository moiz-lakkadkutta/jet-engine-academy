# c2 · kit change requests

1. **c2-KCR-1 · formula check draws.** `sameFormula` (player.js) draws its test values modulo 1, so a variable near a pole (1 − n) can leave its own range. c2 keeps n at 0.30 to 0.45 to stay clear.
2. **c2-KCR-2 · formula box.** Build the symbol keys from the question's own variables (the shared set has turbine angles and stops at subscript 3), and read a small t2 as T₂ when the question has T₂. c2 carries a unit-only wrapper, `formula.js`; delete it when the player does this. Seven of eight testers raised the keys.
3. **c2-KCR-3 · the board's spoken name.** `plain()` in player.js leaves `<sup>` and `<sub>` in the aria-label, so a screen reader reads markup. Also worked round in `formula.js`.
4. **c2-KCR-4 · design task runtime.** `JetPractice.design()` words everything as a speed and has no graded hand steps, calculator or worked step. t1 and c2 each carry their own (`c2/do.js` is written with no c2 wording in it, so it could move to the kit).
5. **c2-KCR-5 · captions.** Long captions are cut under a fade with no cue that they scroll, on phones and at 1280×800, though there is empty space above (6 testers).
6. **c2-KCR-6 · practice.** After a wrong answer, select the old text (typing now appends to it); show a given on its calculator chip to the same figures as in the question (0.2857 shows as 0.286); use real headings for the question and the worked example; the opened calculator hides the question at 1280×800.
7. **c2-KCR-7 · mastery.** A skill can show mastered when one problem type was only done guided. The page text says "every type done clean once". Owner's rule: change the rule or the text.
8. **c2-KCR-8 · unit page.** On return, make the next part the main button. A missed Check skill with no lesson page shows as plain text although the page promises a link.
