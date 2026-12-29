/* b1 pictures · the design task's live model (index.html, part 4): the combustor with the front's share of the air, and φ of the front against the limit.
   Not used by the Watch. known: how many hand steps are done (-1: no prediction yet). until the third is done the picture is the old combustor of the brief, which smokes, and φ of its front is a question; from then on it is the learner's own share */
(function () {
'use strict';
const B = window.B1, P = window.B1P, { txt, svg, comb, f } = P;
P.doModel = (own, known = 9) => {
  const pc = known > 2 ? own : B.A.FRONT0, p = B.front(pc), all = known > 2, ok = p <= B.A.LIMIT, n = f(pc, pc % 1 ? 1 : 0), a = Math.max(1, Math.min(5, Math.round(pc / 13))), X = v => 20 + 440 * Math.min(v, 2.4) / 2.4, lim = X(B.A.LIMIT);
  return svg(480, 372, `The combustor cut open. ${all ? '' : 'The old one: it smokes. '}${n} percent of the air goes in at the front, the rest joins later. ${all ? `The front’s phi is ${f(p, 2)}, ${ok ? 'at or below' : 'above'} the limit of ${f(B.A.LIMIT, 2)}: ${ok ? 'no smoke' : 'smoke'}.` : 'The front’s phi is still a question.'}`,
    `${comb(94, 104, 2.6, a, 6 - a, all ? !ok : 1)}${txt(94, 222, `front: ${n} %`, 'b')}${txt(460, 222, `later: ${f(100 - pc, pc % 1 ? 1 : 0)} %`, '', 'end')}
    ${txt(20, 268, all ? `φ in the front: ${f(p, 2)} ${ok ? '✓' : '✗'}` : 'φ in the front: ?', 'b')}<rect class="ni" x="20" y="282" width="440" height="26"/>${all ? `<rect class="${ok ? 'fuel' : 'soot'}" x="20" y="282" width="${(X(p) - 20).toFixed(1)}" height="26"/>` : ''}<rect class="ln2" x="20" y="282" width="440" height="26"/>
    <path class="ln" d="M${lim.toFixed(1)} 272V318"/>${txt(lim, 346, `limit ${f(B.A.LIMIT, 2)}`, '', 'middle')}`, { css: DOCSS });
};
/* the Do sits on the sheet, which follows the theme: sheet ink and halo. On the unit's Stage page the model moves onto the dark stage, where the same tokens are the stage's */
const DOCSS = '.item .dpic svg.b1.b1 text{fill:var(--s-ink,var(--ink));stroke:var(--surface)}.item .dpic svg.b1.b1 text.k{fill:var(--s-ink-2,var(--ink-2))}.item .dpic svg.b1.b1 :is(.ln,.air){stroke:var(--s-ink,var(--ink))}.item .dpic svg.b1.b1 :is(.ln2,.wall){stroke:var(--s-ink-2,var(--ink-2))}.item .dpic svg.b1.b1 :is(.fuel,.soot,.ni,.zone,.zone2){fill:var(--s-ink,var(--ink))}';
})();
