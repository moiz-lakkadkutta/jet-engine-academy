# Writing, marking and drawing a lesson

## Content
- The hook is a moment in ESN 011's story that asks a question the calculation answers. Watch has at most 4 minutes of listening; 3 to 6 skills; one design task. Spoken sentences have at most 20 words. One idea per step, about 45 words, and a question.
- Every ESN 011 number comes from JetRef or a declared assumption. Say which model a number comes from, and never mix two models in one explanation.
- **Never test what Watch hasn't taught.** After a tester round, fix; don't add.
- Ask for the wrong belief before the lesson gives the answer away. Test it again in Practise, with a number the learner doesn't need, in a problem they meet on their own.
- A picture or label must not answer the question beside it. The opening picture also stands beside Review, Practise and Do.
- **Do:** ask for the hand-worked values first, then open the model. If moving the slider alone can pass the task, it teaches nothing.
- Put the total time first on the card, with "min" right after the number.
- In a lesson about units, one stray unit reads as the mistake the learner is meant to find.

## Marking
- **A right answer is never marked wrong.** Test at least 20,000 random draws per skill, by every taught route, step boxes and formula skills included. Each named slip is rejected with its own message.
- Full precision and 4-figure working always pass. 3-figure working passes too, unless a slip would fall inside the tolerance; then keep the tolerance and give that miss its own message.
- No draw where the wrong method gives the right answer: redraw. Test the generator before its results are filtered.
- "Keep at least 4 figures" is a soft message: it may only replace a plain miss.
- A highest value is rounded down, a lowest value up.
- Values shown in a worked step must lead to an answer the page accepts.
- Random draws need physical limits. f1 once asked with fan speeds up to about twice what an engine can do.

## Pictures
- The picture moves with the words. After a right answer the board shows the value: no "?" and no empty "=" left, and never the answer early.
- An angle that carries a label is drawn at that angle.
- Few labels on a phone. No label on an arrow, a blade or another label; one size through a morph; text at least 14 px.
- Choose the layout by the picture's own column (container query), never by the window or with JavaScript.
- Give SVG ids a lesson prefix (`f2-ah`). Two copies with the same ids lose arrowheads and glows.
- Hide an answer with `display:none` or `visibility:hidden`, not `opacity:0`: a screen reader reads that aloud.
- Moving parts need a resting transform in their base style. Paused pictures don't show every fault: `kit/lesson/test/tools/fan-frames.mjs` reads running frames.
- Physics first: thrust points forward.

## Opening pictures
1. **Real objects.** A learner names the thing at a glance: metal, rubber, glass, soft gradients, one light from the upper left.
2. **It works mechanically.** Parts fit, slide and connect as in the real thing.
3. **One clear action**, seen within 2 seconds, that shows the lesson's idea. Slow, no flashing, a loop without a jump.
4. **Labels are true at every moment.** If the picture changes state, its label changes with it.
5. **Colour has meaning.** Temperatures come from the JetTemp tokens, flows from their quantity tokens, the rest is neutral metal grey.
6. **Technique.** Inline SVG with CSS animation, no scripts or image files, under about 15 KB, whole from the first frame. With reduced motion, a still frame that tells the story.

## Look at it yourself
- Start at the lesson's home and click through; don't open `#watch` directly. After a wrong answer on a phone, look for the message as well as the box.
- Sizes: 390x844, 390x664 (an iPhone with Safari's bars), 375x667, 360x640; 900, 960, 1024, 1100 and 1280 wide; low windows such as 932x370. Light and dark, reduced motion, keyboard only, and 200 % zoom (640x400).
