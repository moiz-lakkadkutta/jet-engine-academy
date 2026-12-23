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
/* before the prediction: what heats what. No number the learner must find */
P.doStart = svg(430, 272, `Hot exhaust at ${f(T.A.TEXH)} kelvin flows through a boiler and cools to the boiler’s temperature, Tb. The boiler’s heat runs a second engine. It gives work, and its waste heat goes to the outside air at ${f(T.A.TOUT)} kelvin.`, `
  ${rect(8, 40, 132, 34, 'area')}${tx(8, 21, `exhaust, ${f(T.A.TEXH)} K`)}${rect(140, 32, 100, 50, 'box')}<path d="M240 57h52" class="ln2" marker-end="url(#t2-ah)"/>${tx(302, 65, 'cooled to Tb', 'k')}${tx(130, 112, 'boiler, Tb', '', 'end')}
  <path d="M190 84v36" class="ln2" marker-end="url(#t2-ah)"/><circle cx="190" cy="156" r="28" class="box"/>${tx(150, 164, 'second engine', '', 'end')}<path d="M220 156h70" class="ln2" marker-end="url(#t2-ah)"/>${tx(302, 164, 'work')}
  <path d="M190 186v36" class="ln2" marker-end="url(#t2-ah)"/>${tx(190, 254, `outside air, ${f(T.A.TOUT)} K`, 'k', 'middle')}`, { css: SHEET });
/* mine: the learner's prediction, outlined, so that two areas can be compared */
P.doModel = (t, ask, mine) => svg(430, 272, (ask ? `A boiler at ${f(t)} kelvin. The area of the rectangle is the work. You work out its numbers by hand.` : `A boiler at ${f(t)} kelvin catches ${f(T.caught(t))} kilojoules of heat per kilogram and may turn ${f(100 * T.share(t))} percent of it into work: ${f(T.won(t), 1)} kilojoules per kilogram, the area of the rectangle.`) + (mine ? ` Your prediction, ${f(mine)} kelvin, is outlined.` : ''), `
  <path d="M${X0} 24V${Y0}H424" class="ln2"/><path d="${curve}" class="dash"/>
  ${rect(X0, Y(t), T.caught(t) * kx, T.share(t) * ky, 'area')}<circle cx="${X(t).toFixed(1)}" cy="${Y(t).toFixed(1)}" r="7" class="dot"/>${mine ? `<path d="M${X0} ${Y(mine).toFixed(1)}H${X(mine).toFixed(1)}V${Y0}" class="dash"/>${X(mine) > 330 ? tx((X(mine) - 6).toFixed(1), Y0 - 10, 'yours', 'k', 'end') : tx((X(mine) + 6).toFixed(1), Y0 - 10, 'yours', 'k')}` : ''}
  ${tx(424, 262, 'width: heat caught', 'k', 'end')}${tx(424, 26, `Tb = ${f(t)} K`, 'b', 'end')}${tx(424, 56, 'height: share kept', 'k', 'end')}${tx(424, 86, 'area: work', '', 'end')}`, { css: SHEET });
})();
