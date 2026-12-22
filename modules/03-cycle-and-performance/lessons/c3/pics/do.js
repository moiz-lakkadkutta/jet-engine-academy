/* c3 pictures · the design task's live model (index.html, part 4): the slider's fan to scale beside ESN 011's own, the air it
   takes in, its one jet, and the bar that says what share of the added power pushes, with the target marked. Not in the Watch. */
(function () {
'use strict';
const C = window.C3, P = window.C3P, { txt, svg, hatchDef, fan, split, f } = P;
/* known: how many hand steps the learner has done. 0: only the fan. 1: its air flow. 4: all of it (the live model). */
P.doModel = (dia, known = 4) => {
  const q = C.fanOf(dia), ok = q.eta >= C.A.GOAL, S = .5, base = 210, r = dia * S / 2, r0 = C.D0 * S / 2, all = known > 3;
  const x0 = 6 + r0, x1 = 6 + 2 * r0 + 22 + r, BX = 20, BW = 440, by = 300, gx = BX + BW * C.A.GOAL, w = f(dia, dia % 1 ? 1 : 0), pct = `${f(100 * q.eta, 2)} %`;
  return svg(480, 376, all ? `A fan ${w} centimetres across beside ESN 011’s own ${f(C.DD)}. It takes in ${f(q.m)} kilograms of air a second, and its jet leaves at ${f(q.Vj)} metres per second. ${f(100 * q.eta, 2)} percent of the added power pushes, ${ok ? 'enough' : 'not enough'} for the ${f(100 * C.A.GOAL)} percent target.` : `A fan ${w} centimetres across beside ESN 011’s own ${f(C.DD)}.${known ? ` It takes in ${f(q.m)} kilograms of air a second.` : ''} The share that pushes is for you to work out.`,
    `<path class="ax" d="M4 ${base + 2}H476"/><g opacity=".5">${fan(x0, base - r0, r0)}</g>${fan(x1, base - r, r)}
    ${txt(x0, base + 30, 'ESN 011', 'k', 'middle')}${txt(x1, base + 30, `${w} cm`, 'b', 'middle')}
    ${txt(474, base - 76, 'air flow', 'k', 'end')}${txt(474, base - 46, known ? `${f(q.m)} kg/s` : '? kg/s', 'b', 'end')}${txt(BX, by - 14, all ? `jet ${f(q.Vj)} m/s` : 'jet: ? m/s')}
    ${all ? split(BX, by, BW, 24, q.eta, 'c3d') : `<rect x="${BX}" y="${by}" width="${BW}" height="24" class="tint"/><rect x="${BX}" y="${by}" width="${BW}" height="24" class="ln2"/>`}
    <path class="ln" d="M${gx} ${by - 10}V${by + 34}"/>${txt(gx, by + 60, `target ${f(100 * C.A.GOAL)} %`, '', 'middle')}${txt(BX, by + 60, all ? `${pct} ${ok ? '✓' : '✗'}` : 'pushes: ?', 'b')}`,
    { defs: hatchDef('c3d'), css: DOCSS });
};
/* the Do sits on the sheet, which follows the theme: sheet ink and halo (this outranks the stage rules above) */
const DOCSS = '.item .dpic svg.c3.c3 text{fill:var(--s-ink,var(--ink));stroke:var(--surface)}.item .dpic svg.c3.c3 text.k{fill:var(--s-ink-2,var(--ink-2))}.item .dpic svg.c3.c3 :is(.ln,.ln2){stroke:var(--s-ink,var(--ink))}.item .dpic svg.c3.c3 .body{fill:var(--tile,var(--surface));stroke:var(--s-ink,var(--ink))}.item .dpic svg.c3.c3 :is(.tint,.solid){fill:var(--s-ink,var(--ink))}.item .dpic svg.c3.c3 .hatch{stroke:var(--s-ink-2,var(--ink-2))}';
})();
