# What we learned building the lessons

Written down on 25 December 2026, with 13 lessons live. These notes were working papers until then; the rules in `CLAUDE.md`, `CREW.md` and `kit/DESIGN.md` still come first.

- [Writing, marking and drawing a lesson](lesson-craft.md)
- [What testers told us](testers.md)
- [How a lesson should sound](voice.md)
- [Testing, merging and working in parallel](testing-and-merging.md)
- [Open faults](open-faults.md): known faults in shared code and checks

## The ten that matter most
1. The opening has to say who is speaking, what happened and what you will be able to do. A good puzzle with no context loses people.
2. Let the learner find the mistake before the voice explains it.
3. Practise is where people get bored: the same kind of problem twice in a row, and a "problems left" count that doesn't move.
4. Never test what Watch hasn't taught.
5. A right answer is never marked wrong. Prove it with thousands of random problems, not a few by hand.
6. A phone in a hand is not a narrow desktop window: test real swipes, short screens and Safari's engine.
7. AI testers find errors well. They can't tell you whether it is fun, and they didn't hear the voice.
8. A test that passes only on the retry has a cause. In every case we traced there was one, usually the test's own clock or its own typing.
9. Test the exact version that gets merged, and rerun only what a change can reach.
10. Check sources before a story goes in. Ours had both engines of Flight 143 stopping at 41,000 ft; the second stopped at about 35,000 ft, in the descent.
