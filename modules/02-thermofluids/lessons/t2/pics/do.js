/* t2 pictures · the design task's live model (index.html, part 4). A rectangle whose width is the heat the boiler catches
   and whose height is the share the ceiling lets it keep: its area is the work. The dashed line is where the rectangle's
   corner goes for every boiler temperature. Every number from calc.js. Not used by the Watch. It sits on the sheet, which
   follows the theme, so it takes the sheet's tokens. */
(function () {
'use strict';
const T = window.T2, f = window.LP.f, P = window.T2P, { tx, rect, svg } = P;
const SHEET = [['text', 'fill:var(--s-ink);stroke:var(--surface);font-size:23px'], ['text.k', 'fill:var(--s-ink-2)'], ['.ln2', 'stroke:var(--s-ink-2)'], ['.dash', 'stroke:var(--s-ink-2)'], ['.area', 'fill:var(--s-ink);fill-opacity:.2;stroke:var(--s-ink);stroke-width:3'], ['.dot', 'fill:var(--s-ink);stroke:var(--surface)']].map(([x, d]) => `.dpic svg.t2 ${x}{${d}}`).join('');
const X0 = 8, Y0 = 232, kx = 400 / T.all, ky = 180 / 0.66, X = t => X0 + T.caught(t) * kx, Y = t => Y0 - T.share(t) * ky;
const curve = Array.from({ length: 101 }, (_, i) => { const t = T.A.TOUT + (T.A.TEXH - T.A.TOUT) * i / 100; return `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(t).toFixed(1)}`; }).join('');
P.doModel = (t, ask) => svg(430, 272, ask ? `A boiler at ${f(t)} kelvin. The area of the rectangle is the work. You work out its numbers by hand.` : `A boiler at ${f(t)} kelvin catches ${f(T.caught(t))} kilojoules of heat per kilogram and may turn ${f(100 * T.share(t))} percent of it into work: ${f(T.won(t), 1)} kilojoules per kilogram, the area of the rectangle.`, `
  <path d="M${X0} 24V${Y0}H424" class="ln2"/><path d="${curve}" class="dash"/>
  ${rect(X0, Y(t), T.caught(t) * kx, T.share(t) * ky, 'area')}<circle cx="${X(t).toFixed(1)}" cy="${Y(t).toFixed(1)}" r="7" class="dot"/>
  ${tx(424, 262, 'width: heat caught', 'k', 'end')}${tx(424, 26, 'height: share kept', 'k', 'end')}${tx(424, 58, 'area: work', '', 'end')}`, { css: SHEET });
})();
