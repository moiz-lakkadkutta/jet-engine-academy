/* c5 pictures · the design task's live model (index.html, part 4): the air behind the compressor against what the metal allows, and what a perfect
   compressor would do. Not used by the Watch. known: how many hand steps are done (-1: no prediction yet). A number the learner has not found is a question */
(function () {
'use strict';
const C = window.C5, P = window.C5P, { txt, svg, f } = P, LIM = C.A.LIMIT, one = v => v.toFixed(1);
P.doModel = (r, known = 9) => {
  const D = C.D, T2 = C.poly(D.T1, r, C.e), Ts = C.ideal(D.T1, r), all = known > 1, ok = T2 <= LIM, lo = 300, hi = 1150, x = t => 16 + 448 * (t - lo) / (hi - lo), bar = (y, a, b, c) => `<rect x="${x(a).toFixed(1)}" y="${y}" width="${Math.max(1, x(b) - x(a)).toFixed(1)}" height="30" class="${c}"/>`;
  return svg(480, 330, all ? `At a pressure ratio of ${one(r)} the air leaves at ${one(T2)} kelvin, ${ok ? 'within' : 'over'} the ${f(LIM)} that the metal allows. A perfect compressor would reach ${one(Ts)}.` : `The compressor on a hot day. Air enters at ${one(D.T1)} kelvin, and the metal allows ${f(LIM)}. ${known < 0 ? 'You predict the pressure ratio first.' : 'The temperature it leaves at is for you to work out.'}`,
    `${txt(16, 26, 'pressure ratio', 'k')}${txt(464, 26, known < 0 ? '?' : one(r), 'big', 'end')}
    ${txt(16, 74, 'real air leaves at', 'k')}${txt(464, 74, all ? `${one(T2)} K ${ok ? '✓' : '✗'}` : '? K', 'b', 'end')}<rect x="16" y="86" width="448" height="30" class="ln2"/>${all ? bar(86, D.T1, Math.min(Ts, hi), 'pf') + bar(86, Math.min(Ts, hi), Math.min(T2, hi), 'ex') : bar(86, D.T1, D.T1 + 8, 'pf')}
    ${txt(16, 164, 'a perfect one', 'k')}${txt(464, 164, all ? `${one(Ts)} K` : '? K', 'b', 'end')}<rect x="16" y="176" width="448" height="30" class="ln2"/>${all ? bar(176, D.T1, Math.min(Ts, hi), 'pf') : bar(176, D.T1, D.T1 + 8, 'pf')}
    <path class="ln" d="M${x(LIM).toFixed(1)} 80V226"/>${txt(x(LIM), 252, `metal: ${f(LIM)} K`, 'b', 'middle')}${txt(x(D.T1), 252, `in: ${one(D.T1)} K`, 'k', 'middle')}
    ${txt(16, 304, 'efficiency of the whole', 'k')}${txt(464, 304, known > 2 ? `${f(100 * C.whole(r, C.e), 1)} %` : '? %', 'b', 'end')}`, { css: DOCSS });
};
/* the Do sits on the sheet, which follows the theme: sheet ink and halo (this outranks the stage rules). On the unit's Stage page the model moves onto the dark stage */
const DOCSS = '.item .dpic svg.c5.c5 text{fill:var(--s-ink,var(--ink));stroke:var(--surface)}.item .dpic svg.c5.c5 text.k{fill:var(--s-ink-2,var(--ink-2))}.item .dpic svg.c5.c5 .ln{stroke:var(--s-ink,var(--ink))}.item .dpic svg.c5.c5 .ln2{stroke:var(--s-ink-2,var(--ink-2))}.item .dpic svg.c5.c5 .pf{fill:var(--s-ink,var(--ink))}.item .dpic svg.c5.c5 .ex{stroke:var(--s-ink,var(--ink))}';
})();
