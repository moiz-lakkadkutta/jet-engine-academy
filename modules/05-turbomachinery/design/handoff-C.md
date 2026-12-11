# Handoff from builder C (m7–m13, lab, analogies)

Changes I need in files I do not own. Each item says what is wrong, where, and what "fixed" looks like.

## 1. Shared `h()` drops boolean ARIA values (40-ui.js, line 5). Owner: shell
`h()` writes `aria-pressed=""` for `true` and leaves the attribute out for `false`. So every segmented control (`seg()`, line 239) opens with **no option highlighted** until the learner taps one. This affects every lesson: "Free vortex", "Mixing plane", "Textbook 7-stage", "Pressure vs flow", "1 (blade-passing)", the map speed lines, and others. The same bug hits `aria-checked` in the level, mode and profile popovers (lines 178, 200 to 205), so screen readers announce no state.

Fix: in `h()`, write ARIA values as strings:
```js
else e.setAttribute(k, (k.startsWith('aria-')&&typeof v==='boolean') ? String(v) : (v===true?'':v))
```
and move the `v===false` skip so that it only applies to attributes that are not `aria-*`.

Until then, `C-aria.js` (mine) uses a MutationObserver on `#sin` to fix the `.seg` buttons inside widgets. It does nothing once `h()` is fixed, so you can leave it in or delete it after your fix.

## 2. W7a / W7as "The loss budget" (51-widgets-b.js, lossWidget). Owner: m1–m6 builder
This is the only interactive picture in m7, and it is the weakest widget in my cluster. Seen at 390 and 1280, dark and light:
- The "surfaces" and "tip gap" labels overlap each other on the left wall of the bucket (both phone and desktop).
- The jets are short dashed arcs. They do not read as water leaving the bucket, and their thickness hardly changes when you drag the sliders.
- The water level only moves between 0.7 and 1.0 of the bucket, so going from 90.7% to 92% is not visible.
- The tip cross-section (a grey box under a bar) is too small to show a gap or a jet.
- The legend lines ("surfaces: 4.3 points") repeat the chips underneath, so the same numbers appear three times.

What fixed looks like (keep `PHY.lossBudget` and the slider set as they are):
- **A leaky pipe, drawn as a Sankey.** One band labelled "shaft work 100%" flows left to right. Four streams peel downward at four labelled holes (surfaces, end walls, tip gap, shock), each as thick as its loss (scale about 6 px per point). Whatever is left at the right edge is labelled "useful pressure 90.7%". Every label sits at its own hole with a leader line, so nothing can collide. It keeps the bucket analogy and answers "which hole leaks most" at a glance.
- **A tip-gap zoom in its own panel**, at least 120 px tall: casing, blade tip, a gap that scales with the slider, and a leakage jet that curls into a vortex, drawn thicker as the gap grows.
- **Drop the coloured text list.** Keep the chips. Add a "biggest hole: end walls + tip (5.0 points) vs surfaces (4.3)" line, so the "Wait, what?" surprise is read straight off the picture.
- Check at 358 px wide: both panels stacked, no label overlap, no text under 14 px.

## 3. Analogies page: add "Where it breaks" (40-ui.js, renderAnalogies). Owner: shell
I added `ANALOGY_LIMITS` to 31-content-b.js: a map from each `ANALOGIES[i][0]` to one sentence saying where the analogy stops working (all 42 entries are covered). A great teacher always says this, and it is what turns an analogy into real understanding. Suggested rendering: one card per row, not a table. Show the idea name (small caps), the hook in large serif, then "Where it breaks:" in muted text, then the "Idea N · short ›" link. On phone the current table turns into right-aligned label/value pairs, which read badly for sentences.
```js
const lim=(typeof ANALOGY_LIMITS!=='undefined'&&ANALOGY_LIMITS[i])||'';
// inside the row/card: lim ? h('p',{class:'alim'},h('b',{},'Where it breaks: '),lim) : null
```

## 4. Phone equations wrap (CSS in C-turbo.css, affects m1–m6 too)
`.phone .eqt pre{white-space:pre-wrap;overflow-wrap:anywhere}`. Before this, long equation lines in "The maths" were cut off at the right edge, with no sign that they scroll (for example the m11 three-state model). Lines now wrap. If you prefer horizontal scroll for m1–m6, scope it with an id. I could not find a lesson-level class to do that myself.

## 5. Scenes m7 and m9 (70-stage3d.js). Owner: shell or hero
Critique item 24 still applies in the flat view I saw at 390 px: m9 "train" reads as a dense blade field. For m7, the tip gap and the leakage ribbon should be the subject: a close-up on two or three blade tips with the gap exaggerated and a red jet.
