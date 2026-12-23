/* c4 pictures · the design task's live model (index.html, part 4): the learner's fan to scale over ESN 011's own fan (dashed),
   and the flight's fuel against the airline's limit. Not used by the Watch.
   known: how many hand steps the learner has done (-1: no prediction yet, so no specific thrust; 0: nothing worked out; 1: the air flow; 4: all). The rest is a question */
(function () {
'use strict';
const C = window.C4, P = window.C4P, { txt, svg, fan, f } = P;
P.doModel = (s, known = 9) => {
  const o = C.task(s), ok = o.t <= C.A.LIMIT, K = 56, some = known > 0, cx = 138, base = 292, ref = C.D / 2 * K, r = o.d / 2 * K, BX = 20, BW = 440, by = 336, T = 40, x = t => BX + BW * t / T, n = known < 0 ? '?' : f(s, s % 1 ? 1 : 0), all = known > 3;
  return svg(480, 414, `${known < 0 ? 'An engine whose specific thrust you predict first. Its air flow and fan size are for you to work out.' : some ? `An engine with a specific thrust of ${n}: it takes ${f(o.w)} kilograms of air a second, so its fan is ${f(o.d, 2)} metres across. ESN 011’s fan, ${f(C.D, 2)} metres, is dashed.` : `An engine with a specific thrust of ${n}. Its air flow and fan size are for you to work out.`} ${all ? `The flight burns ${f(o.t, 2)} tonnes, ${ok ? 'within' : 'over'} the limit of ${f(C.A.LIMIT)}.` : 'The fuel for the flight is still a question.'}`,
    `${some ? fan(cx, base - r - 4, r) : ''}<circle cx="${cx}" cy="${(base - ref - 4).toFixed(1)}" r="${ref.toFixed(1)}" class="dash"/>
    ${txt(292, 40, 'specific thrust', 'k')}${txt(292, 70, n, 'big')}${txt(292, 114, 'air flow', 'k')}${txt(292, 142, some ? `${f(o.w)} kg/s` : '?', 'b')}${txt(292, 186, 'fan', 'k')}${txt(292, 214, some ? `${f(o.d, 2)} m` : '?', 'b')}${txt(292, 258, 'dashed: ESN 011,', 'k')}${txt(292, 286, `${f(C.D, 2)} m`, 'k')}
    <rect x="${BX}" y="${by}" width="${BW}" height="24" class="soft"/>${all ? `<rect x="${BX}" y="${by}" width="${(BW * o.t / T).toFixed(1)}" height="24" class="${ok ? 'solid' : 'mid'}"/>` : ''}<rect x="${BX}" y="${by}" width="${BW}" height="24" class="ln2"/>
    <path class="ln" d="M${x(C.A.LIMIT)} ${by - 10}V${by + 34}"/>${txt(x(C.A.LIMIT), by + 60, `limit ${f(C.A.LIMIT)} t`, '', 'middle')}${txt(BX, by + 60, all ? `fuel ${f(o.t, 2)} t ${ok ? '✓' : '✗'}` : 'fuel: ?', 'b')}`, { css: DOCSS });
};
/* the Do sits on the sheet, which follows the theme: sheet ink and halo (this outranks the stage rules). On the unit's Stage
   page the model moves onto the dark stage, where the same tokens are the stage's */
const DOCSS = '.item .dpic svg.c4.c4 text{fill:var(--s-ink,var(--ink));stroke:var(--surface)}.item .dpic svg.c4.c4 text.k{fill:var(--s-ink-2,var(--ink-2))}.item .dpic svg.c4.c4 .ln{stroke:var(--s-ink,var(--ink))}.item .dpic svg.c4.c4 :is(.ln2,.dash,.body){stroke:var(--s-ink-2,var(--ink-2))}.item .dpic svg.c4.c4 .body{fill:var(--surface)}.item .dpic svg.c4.c4 :is(.soft,.mid,.solid){fill:var(--s-ink,var(--ink))}';
})();
