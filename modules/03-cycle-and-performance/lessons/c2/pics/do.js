/* c2 pictures · the design task's live model (index.html, part 4): the ideal loop at the slider's pressure ratio, to the Watch's
   scale, over the bar that says what share of the heat becomes work, with the target marked. Not used by the Watch. */
(function () {
'use strict';
const C = window.C2, P = window.C2P, { txt, svg, X, Y, heatGrad, hatchDef, f } = P;
P.doModel = r => {
  const l = C.loop(r), g = P.legs(l, 'c2Td'), ok = l.eta >= C.A.GOAL, pct = 100 * l.eta;
  const BX = 20, BW = 440, by = 352, gx = BX + BW * C.A.GOAL, XR = X(l.ds);
  /* a gentle squeeze makes a thin loop: the word then stands above its burning line, clear of it */
  const mid = Math.exp(l.ds / 2 / C.cp), yb = Y(l.T3 * mid), ys = Y(l.T2 * mid), wl = ys - yb < 50 ? [X(l.ds / 2) - 14, yb - 14] : [X(l.ds / 2) + 6, (yb + ys) / 2 + 8];
  return svg(480, 424, `The loop at pressure ratio ${f(r)}: the squeeze ends at ${f(l.T3)} K, and ${f(pct, 1)} percent of the heat becomes work, ${ok ? 'enough' : 'not enough'} for the ${f(100 * C.A.GOAL)} percent target.`,
    `<path d="${P.area.out(l)}" fill="url(#c2hd)"/><path d="${P.area.work(l)}" class="work"/><path class="ax" d="M126 ${P.G.Y0}H470"/>${g.up}${g.burn}${g.down}${g.sky}
    ${txt(138, Y(l.T3) + 2, `T₃ ${f(l.T3)} K`, 'b', 'end')}${txt(138, Y(l.T2) + 8, `${f(l.T2)} K`, '', 'end')}${txt(Math.min(XR - 12, 372), Y(l.T4) - 10, `T₄ ${f(l.T4)} K`, 'k', 'end')}
    ${txt(...wl, 'work', 'b', wl[1] < yb ? 'end' : 'middle')}
    <rect x="${BX}" y="${by}" width="${BW}" height="24" fill="url(#c2hd)"/><rect x="${BX}" y="${by}" width="${(BW * l.eta).toFixed(1)}" height="24" class="${ok ? 'solid' : 'part'}"/><rect x="${BX}" y="${by}" width="${BW}" height="24" class="ln2"/>
    <path class="ln" d="M${gx} ${by - 12}V${by + 36}"/>${txt(gx, by + 60, `target ${f(100 * C.A.GOAL)} %`, '', 'middle')}${txt(BX, by + 60, `${f(pct, 1)} % ${ok ? '✓' : '✗'}`, 'b')}`,
    { defs: heatGrad('c2Td') + hatchDef('c2hd'), css: DOCSS });
};
/* the Do sits on the sheet, which follows the theme: sheet ink and halo (this outranks the stage rules above). On the unit's
   Stage page the model moves onto the dark stage, where the same tokens are the stage's */
const DOCSS = '.item .dpic svg.c2.c2 text{fill:var(--s-ink,var(--ink));stroke:var(--surface)}.item .dpic svg.c2.c2 text.k{fill:var(--s-ink-2,var(--ink-2))}.item .dpic svg.c2.c2 :is(.ln,.ln2){stroke:var(--s-ink,var(--ink))}.item .dpic svg.c2.c2 :is(.heat,.work,.solid){fill:var(--s-ink,var(--ink))}.item .dpic svg.c2.c2 .hatch{stroke:var(--s-ink-2,var(--ink-2))}svg.c2.c2 .part{fill:var(--tri-2,var(--ink-2));fill-opacity:.55}';
})();
