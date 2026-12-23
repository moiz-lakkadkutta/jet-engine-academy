/* t3 pictures · the design task's live model (index.html, part 4): air passes rows of cold tubes. Left and right, one kilogram of air:
   denser air has the smaller box. The change in size is drawn three times too large (BIG), and the picture says so: to scale, the
   best row hardly stands out. It sits on the sheet, which follows the
   theme, so it takes the sheet's tokens. Every number from calc.js. Not used by the Watch. */
(function () {
'use strict';
const T = window.T3, f = window.LP.f, P = window.T3P, { tx, rect, svg, gas } = P;
const SHEET = [['text', 'fill:var(--s-ink);stroke:var(--surface);font-size:23px'], ['text.k', 'fill:var(--s-ink-2)'], ['.ln', 'stroke:var(--s-ink)'], ['.ln2', 'stroke:var(--s-ink-2)'], ['.dash', 'stroke:var(--s-ink-2)'], ['.ink', 'fill:var(--s-ink)'], ['.box', 'fill:var(--tile);stroke:var(--s-ink)'], ['.tube', 'fill:var(--surface);stroke:var(--s-ink);stroke-width:3']].map(([x, d]) => `.dpic svg.t3 ${x}{${d}}`).join('');
const W0 = 100, BIG = 3;
/* start: before the prediction, so no reading of the air is shown */
P.doModel = (n, ask, start) => { const w = W0 * (1 - BIG * (1 - T.rho(0) / T.rho(n))), tubes = Array.from({ length: n }, (_, i) => [86, 118, 150].map(y => `<circle cx="${134 + i * 23}" cy="${y + (i % 2 ? 8 : -8)}" r="8" class="tube"/>`).join('')).join('');
  return svg('cooler', 430, 264, `${f(n)} row${n === 1 ? '' : 's'} of cold tubes. ${start ? 'Air goes in on the left and comes out on the right.' : `Air goes in at ${f(T.A.TIN)} kelvin and ${f(T.A.PIN)} kilopascals. It comes out at ${f(T.gaugeT(n), 1)} kelvin and ${f(T.coolP(n))} kilopascals.`} ${ask ? 'Its density is covered.' : `Its density is ${f(T.rho(n), 3)} kilograms per cubic metre. The change in the size of the box is drawn ${BIG} times too large.`}`, `
  <path d="M2 66H428M2 170H428" class="ln2"/>${rect(6, 76, W0, 84, 'box')}${gas(6, 76, W0, 84, 14)}${tubes}
  ${ask ? `${rect(324, 76, W0, 84, 'dash')}${tx(374, 128, '?', 'big', 'middle')}` : `${rect(324, 76, w, 84, 'box')}${gas(324, 76, w, 84, 14)}`}
  ${start ? tx(4, 52, 'air in') + tx(426, 52, 'air out', '', 'end') : `${tx(4, 24, `in: ${f(T.A.TIN, 1)} K`)}${tx(4, 52, `${f(T.A.PIN)} kPa`)}${tx(426, 24, `out: ${f(T.gaugeT(n), 1)} K`, '', 'end')}${tx(426, 52, `${f(T.coolP(n))} kPa`, '', 'end')}`}${tx(4, 200, '1 kg of air', 'k')}${tx(426, 200, 'the same 1 kg', 'k', 'end')}${tx(207, 200, `${f(n)} row${n === 1 ? '' : 's'}`, '', 'middle')}${ask ? '' : tx(426, 228, `${f(T.rho(n), 3)} kg/m³`, 'b', 'end') + tx(426, 257, `change in size drawn ${BIG} × too large`, 'k', 'end')}`, { css: SHEET }); };
})();
