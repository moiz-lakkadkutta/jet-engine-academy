/* c3 pictures · P.eta: propulsive efficiency of one jet against the jet speed ratio, with a turbojet and ESN 011 marked.
   P.limit: fans to one scale, and what each buys. P.end: the unit in one line, and the design task. */
(function () {
'use strict';
const C = window.C3, P = window.C3P, { cue, txt, svg, hatchDef, split, d, f } = P, pc = v => `${f(100 * v)} %`;
/* one low picture for every screen: at 200 % zoom a taller one has no room for its labels. Each name and its number share a line */
{
  const X = r => 58 + 128 * (r - 1), Y = e => 176 - 140 * e, pts = Array.from({ length: 61 }, (_, i) => { const r = 1 + i / 20; return [X(r), Y(2 / (1 + r))]; });
  const mark = (r, e) => `<path class="dash" d="M${X(r).toFixed(1)} ${(Y(e) + 8).toFixed(1)}V176"/><circle class="pt" cx="${X(r).toFixed(1)}" cy="${Y(e).toFixed(1)}" r="6"/>`;
  P.eta = svg(480, 236, 'An empty chart: the share of the power that pushes, against jet speed divided by flight speed. At 1 the two speeds are equal. What happens there is the question.',
    `<path class="ax" d="M58 30V176H452"/>${[1, 2, 3, 4].map(r => `<path class="ax" d="M${X(r)} 176v6"/>${txt(X(r), 203, f(r), 'k', 'middle')}`).join('')}${[.5, 1].map(e => `<path class="ax" d="M52 ${Y(e)}h6"/>${txt(48, Y(e) + 8, f(100 * e), 'k', 'end')}`).join('')}
    ${txt(70, 20, 'share that pushes, %')}${txt(452, 230, 'jet speed ÷ flight speed', '', 'end')}<g class="q0"><path class="dash" d="M${X(1)} 34V176"/>${txt(X(1) + 14, 108, 'equal speeds: ?', 'b')}</g><g class="q1">${cue(0, `<path class="ln draw" pathLength="1" d="${d(pts)}"/>`)}
    ${cue(1, `<circle class="pt" cx="${X(1)}" cy="${Y(1)}" r="6"/>`)}${cue(2, `${mark(C.tj.x, C.tj.eta)}${txt(X(C.tj.x) + 10, Y(C.tj.eta) - 8, `turbojet: ${pc(C.tj.eta)}`, 'b')}`)}${cue(3, `${mark(C.one.x, C.pr)}${txt(X(C.one.x) + 14, Y(C.pr) - 6, `ESN 011: ${pc(C.pr)}`, 'b')}`)}</g>`,
    { done: `Propulsive efficiency against jet speed divided by flight speed. It is 100 percent when the two speeds are equal and falls as the jet gets faster. ESN 011 is at ${pc(C.pr)}. A turbojet at ${f(C.tj.x, 1)} times the flight speed is at ${pc(C.tj.eta)}.` });
}
/* a fan from the front, r px: rim, hub (ESN 011's hub-to-tip ratio) and 18 blades */
const fan = (cx, cy, r, cls = '') => { const h = r * .3; return `<g class="${cls}"><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" class="body"/>${Array.from({ length: 18 }, (_, i) => { const a = i * Math.PI / 9, b = a + .3; return `<path class="ln2" d="M${(cx + h * Math.cos(a)).toFixed(1)} ${(cy + h * Math.sin(a)).toFixed(1)}Q${(cx + .7 * r * Math.cos(a + .06)).toFixed(1)} ${(cy + .7 * r * Math.sin(a + .06)).toFixed(1)} ${(cx + (r - 2) * Math.cos(b)).toFixed(1)} ${(cy + (r - 2) * Math.sin(b)).toFixed(1)}"/>`; }).join('')}<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${h.toFixed(1)}" class="solid"/></g>`; };
P.fan = fan;
/* Practise's figure for a size problem: the old one, and a wider one that takes in more air */
P.fansStill = svg(480, 236, 'Two fans seen from the front. The old one takes in the old air flow. The new one is wider and takes in more air. Its diameter D is the question.',
  `<path class="ax" d="M4 178H476"/>${fan(110, 116, 60)}${txt(110, 208, 'old air flow', '', 'middle')}${fan(340, 88, 88)}${txt(340, 208, 'more air: D = ?', 'b', 'middle')}`);
{
  const S = 28, base = 240, all = [{ e: C.one.eta, d: C.D0 / 100 }, ...C.steps]; let x = 6;
  const one = all.map(({ e, d: D }, i) => { const r = D * S / 2, cx = x + r, w = Math.max(2 * r, 78); x += w + 48; const c = cx + (w - 2 * r) / 2;
    return cue([0, 3, 4][i], `${fan(c, base - r, r)}${txt(c, base + 32, pc(e), 'b', 'middle')}${txt(c, base + 62, `${f(D, 1)} m`, 'k', 'middle')}`); }).join('');
  P.limit = svg(480, 316, `Three fans drawn to one scale, all making the same thrust. ${all.map(a => `${f(a.d, 1)} metres for ${pc(a.e)}`).join(', ')}. Each extra step needs a much bigger fan.`,
    `<path class="ax" d="M4 ${base + 2}H476"/>${txt(8, 30, 'the same thrust from bigger fans')}${cue(5, txt(8, 62, 'heavier, more drag, nearer the runway', 'k'))}${one}`);
}
{
  /* kept to 226 high: beside the end card a phone gives the picture about 148 px, and its text must stay at 14 px or more */
  const x0 = 8, w = 464, row = (y, a, n, s, ...kind) => `${txt(x0, y, a, '')}${txt(472, y, n, 'b', 'end')}${split(x0, y + 7, w, 14, s, 'c3e', ...kind)}`;   // heat is no wake, and moving air is not yet push: only the second bar has both colours
  P.end = svg(480, 226, `The fuel’s power passes through two jobs: ${pc(C.th)} becomes moving air, and ${pc(C.pr)} of that pushes the aircraft. Multiplied, ${pc(C.ov)} of the fuel’s power pushes. The design task: the smallest fan that turns ${pc(C.A.GOAL)} of the added power into thrust power.`,
    `${cue(0, row(22, 'fuel into moving air', pc(C.th), C.th, 'tint', ''))}${cue(1, row(72, 'moving air into push', pc(C.pr), C.pr))}${cue(2, row(122, 'fuel into push', `${pc(C.th)} × ${pc(C.pr)} = ${pc(C.ov)}`, C.ov, 'solid pu', ''))}
    ${cue(3, `${fan(38, 190, 34)}${txt(88, 184, 'your design task', 'hd')}${txt(88, 214, `how big a fan for ${pc(C.A.GOAL)}?`)}`)}`, { defs: hatchDef('c3e') });
}
})();
