/* f4 pictures · the design task's live model (index.html, part 4): fan speed against time from the speed the learner chooses, with the
   5-second line. known: how many hand steps are done (-1: no prediction yet; 1: where the last stretch begins; 3: the whole curve).
   What is not known yet is a question. Not used by the Watch. */
(function () {
'use strict';
const M = window.F4, A = M.A, P = window.F4P, { txt, svg, chart, f } = P;
P.doModel = (n0, known = 9) => {
  const C = chart(250, 8, 100, 'seconds', '% speed', [0, 2, 4, 5, 8], [25, 50, 75, 100]), T = M.time(n0), ok = T <= A.RULE, all = known > 2, y = C.Y(100 - M.hand);
  return svg(250, known < 0 ? `A chart of fan speed against time, with a line at ${A.RULE} seconds. You choose the speed at the start.` : `The fan starts at ${f(n0)} percent. ${all ? `It makes ${A.GOAL} percent thrust after ${f(T, 2)} seconds, ${ok ? 'inside' : 'outside'} the ${A.RULE} seconds.` : 'How long it takes is for you to work out.'}`,
    `${C.axes}<path class="dash" d="M52 ${C.Y(A.N95).toFixed(1)}H346"/><path class="ln" d="M${C.X(A.RULE).toFixed(1)} 34V210"/>${txt(C.X(A.RULE) + 8, C.Y(24), `limit ${A.RULE} s`, 'k')}
    ${known > 0 && !all ? `<path class="dash" d="M52 ${y.toFixed(1)}H346"/>${txt(344, y + 20, 'last stretch', 'k', 'end')}` : ''}${all ? C.line(t => M.speed(n0, t), 0, 8) + C.dot(T, A.N95) : ''}${known < 0 ? txt(66, C.Y(45), 'start = ?', 'b') : C.dot(0, n0) + txt(66, C.Y(n0) + 24, `${f(n0, n0 % 1 ? 1 : 0)} %`, 'b')}
    ${all ? txt(C.X(A.RULE) + 8, C.Y(48), `${f(T, 2)} s ${ok ? '✓' : '✗'}`, 'b') : ''}<style>${DOCSS}</style>`);
};
/* the Do sits on the sheet, which follows the theme: sheet ink and halo. On the unit's Stage page the same tokens are the stage's */
const DOCSS = '.item .dpic svg.f4.f4 text{fill:var(--s-ink,var(--ink));stroke:var(--surface)}.item .dpic svg.f4.f4 text.k{fill:var(--s-ink-2,var(--ink-2))}.item .dpic svg.f4.f4 .ln{stroke:var(--s-ink,var(--ink))}.item .dpic svg.f4.f4 :is(.dash,.ax){stroke:var(--s-ink-2,var(--ink-2))}.item .dpic svg.f4.f4 .pt{fill:var(--surface);stroke:var(--s-ink,var(--ink))}';
})();
