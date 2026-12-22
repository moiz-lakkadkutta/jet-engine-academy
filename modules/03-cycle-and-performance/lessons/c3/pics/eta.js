/* c3 pictures · P.eta: propulsive efficiency of one jet against the jet speed ratio, with a turbojet and ESN 011 marked.
   P.limit: fans to one scale, and what each buys. P.end: the unit in one line, and the design task. */
(function () {
'use strict';
const C = window.C3, P = window.C3P, { cue, txt, svg, hatchDef, split, d, f } = P, pc = v => `${f(100 * v)} %`;
{
  const X = r => 58 + 128 * (r - 1), Y = e => 262 - 220 * e, pts = Array.from({ length: 61 }, (_, i) => { const r = 1 + i / 20; return [X(r), Y(2 / (1 + r))]; });
  const mark = (r, e) => `<path class="dash" d="M${X(r).toFixed(1)} ${(Y(e) + 9).toFixed(1)}V262"/><circle class="pt" cx="${X(r).toFixed(1)}" cy="${Y(e).toFixed(1)}" r="7"/>`;
  P.eta = svg(480, 330, `Propulsive efficiency against jet speed divided by flight speed. It is 100 percent when the two speeds are equal and falls as the jet gets faster. ESN 011 is at ${pc(C.pr)}. A turbojet at ${f(C.tj.x, 1)} times the flight speed is at ${pc(C.tj.eta)}.`,
    `<path class="ax" d="M58 30V262H452"/>${[1, 2, 3, 4].map(r => `<path class="ax" d="M${X(r)} 262v6"/>${txt(X(r), 290, f(r), 'k', 'middle')}`).join('')}${[.5, 1].map(e => `<path class="ax" d="M52 ${Y(e)}h6"/>${txt(48, Y(e) + 8, f(100 * e), 'k', 'end')}`).join('')}
    ${txt(70, 22, 'share that pushes, %')}${txt(452, 320, 'jet speed ÷ flight speed', '', 'end')}${cue(0, `<path class="ln draw" pathLength="1" d="${d(pts)}"/>`)}
    ${cue(1, `<circle class="pt" cx="${X(1)}" cy="${Y(1)}" r="7"/>`)}${cue(2, `${mark(C.tj.x, C.tj.eta)}${txt(X(C.tj.x) + 6, Y(C.tj.eta) - 44, 'turbojet')}${txt(X(C.tj.x) + 6, Y(C.tj.eta) - 16, pc(C.tj.eta), 'b')}`)}${cue(3, `${mark(C.one.x, C.pr)}${txt(X(C.one.x) + 16, Y(C.pr) - 20, 'ESN 011', '')}${txt(X(C.one.x) + 112, Y(C.pr) - 20, pc(C.pr), 'b')}`)}`);
}
/* the same curve for a phone's short stage (lesson.js picNarrow): lower, with each name and its number on one line */
{
  const X = r => 58 + 128 * (r - 1), Y = e => 176 - 140 * e, pts = Array.from({ length: 61 }, (_, i) => { const r = 1 + i / 20; return [X(r), Y(2 / (1 + r))]; });
  const mark = (r, e) => `<path class="dash" d="M${X(r).toFixed(1)} ${(Y(e) + 8).toFixed(1)}V176"/><circle class="pt" cx="${X(r).toFixed(1)}" cy="${Y(e).toFixed(1)}" r="6"/>`;
  P.etaN = svg(480, 236, P.eta.match(/aria-label="([^"]*)"/)[1],
    `<path class="ax" d="M58 30V176H452"/>${[1, 2, 3, 4].map(r => `<path class="ax" d="M${X(r)} 176v6"/>${txt(X(r), 203, f(r), 'k', 'middle')}`).join('')}${[.5, 1].map(e => `<path class="ax" d="M52 ${Y(e)}h6"/>${txt(48, Y(e) + 8, f(100 * e), 'k', 'end')}`).join('')}
    ${txt(70, 20, 'share that pushes, %')}${txt(452, 230, 'jet speed ÷ flight speed', '', 'end')}${cue(0, `<path class="ln draw" pathLength="1" d="${d(pts)}"/>`)}
    ${cue(1, `<circle class="pt" cx="${X(1)}" cy="${Y(1)}" r="6"/>`)}${cue(2, `${mark(C.tj.x, C.tj.eta)}${txt(X(C.tj.x) + 10, Y(C.tj.eta) - 8, 'turbojet')}${txt(X(C.tj.x) + 116, Y(C.tj.eta) - 8, pc(C.tj.eta), 'b')}`)}${cue(3, `${mark(C.one.x, C.pr)}${txt(X(C.one.x) + 14, Y(C.pr) - 6, 'ESN 011')}${txt(X(C.one.x) + 122, Y(C.pr) - 6, pc(C.pr), 'b')}`)}`);
}
/* a fan from the front, r px: rim, hub (ESN 011's hub-to-tip ratio) and 18 blades */
const fan = (cx, cy, r, cls = '') => { const h = r * .3; return `<g class="${cls}"><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" class="body"/>${Array.from({ length: 18 }, (_, i) => { const a = i * Math.PI / 9, b = a + .3; return `<path class="ln2" d="M${(cx + h * Math.cos(a)).toFixed(1)} ${(cy + h * Math.sin(a)).toFixed(1)}Q${(cx + .7 * r * Math.cos(a + .06)).toFixed(1)} ${(cy + .7 * r * Math.sin(a + .06)).toFixed(1)} ${(cx + (r - 2) * Math.cos(b)).toFixed(1)} ${(cy + (r - 2) * Math.sin(b)).toFixed(1)}"/>`; }).join('')}<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${h.toFixed(1)}" class="solid"/></g>`; };
P.fan = fan;
{
  const S = 28, base = 240, all = [{ e: C.one.eta, d: C.D0 / 100 }, ...C.steps]; let x = 6;
  const one = all.map(({ e, d: D }, i) => { const r = D * S / 2, cx = x + r, w = Math.max(2 * r, 78); x += w + 48; const c = cx + (w - 2 * r) / 2;
    return cue([0, 3, 4][i], `${fan(c, base - r, r)}${txt(c, base + 32, pc(e), 'b', 'middle')}${txt(c, base + 62, `${f(D, 1)} m`, 'k', 'middle')}`); }).join('');
  P.limit = svg(480, 316, `Three fans drawn to one scale, all making the same thrust. ${all.map(a => `${f(a.d, 1)} metres for ${pc(a.e)}`).join(', ')}. Each extra step needs a much bigger fan.`,
    `<path class="ax" d="M4 ${base + 2}H476"/>${txt(8, 30, 'the same thrust from bigger fans')}${cue(5, txt(8, 62, 'heavier, more drag, nearer the runway', 'k'))}${one}`);
  /* on a phone: lower, the words over the two smaller fans */
  const T = 23, b2 = 142, at = [66, 232, 402];
  P.limitN = svg(480, 200, P.limit.match(/aria-label="([^"]*)"/)[1],
    `<path class="ax" d="M4 ${b2 + 2}H476"/>${txt(4, 20, 'the same thrust from bigger fans')}${cue(5, txt(4, 47, 'heavier, more drag', 'k'))}${all.map(({ e, d: D }, i) => cue([0, 3, 4][i], `${fan(at[i], b2 - D * T / 2, D * T / 2)}${txt(at[i], b2 + 28, pc(e), 'b', 'middle')}${txt(at[i], b2 + 54, `${f(D, 1)} m`, 'k', 'middle')}`)).join('')}`);
}
{
  /* kept to 226 high: beside the end card a phone gives the picture about 148 px, and its text must stay at 14 px or more */
  const x0 = 8, w = 464;
  P.end = svg(480, 226, `The fuel’s power passes through two jobs: ${pc(C.th)} becomes moving air, and ${pc(C.pr)} of that pushes the aircraft. Together, ${pc(C.ov)}. The design task: the smallest fan that turns ${pc(C.A.GOAL)} of the added power into thrust power.`,
    `${cue(0, `${txt(x0, 26, 'fuel into moving air', '')}${txt(472, 26, pc(C.th), 'b', 'end')}${split(x0, 36, w, 18, C.th, 'c3e')}`)}${cue(1, `${txt(x0, 86, 'moving air into push', '')}${txt(472, 86, pc(C.pr), 'b', 'end')}${split(x0, 96, w, 18, C.pr, 'c3e')}`)}
    ${cue(3, `${fan(48, 178, 40)}${txt(108, 168, 'your design task', 'hd')}${txt(108, 200, `how big a fan for ${pc(C.A.GOAL)}?`)}`)}`, { defs: hatchDef('c3e') });
}
})();
