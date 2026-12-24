/* t2 pictures · ts: exam depth's one T-s diagram (index.html, #deep), drawn from the course's formula, T = T₁ × (p/p₁)^(R/cp) × e^(Δs/cp).
   P.ts, a compressor: 1 → 2s with no losses, straight up; 1 → 2 with losses, up and to the right, to the same pressure line. P.tsTurb, a turbine: the same two
   lines from the top one down; losses again end further right and hotter than 2s. */
(function () {
'use strict';
const { svg, tx, dots } = window.T2P, T = window.T2, k = T.R / T.cp, T1 = 330, PR = 2.2, ETA = 0.68;
const T2s = T1 * PR ** k, T2 = T1 + (T2s - T1) / ETA, ds = T.cp * Math.log(T2 / T2s), X = s => 165 + 1.5 * s, Y = t => 505 - t;
const line = (t, a, b) => 'M' + [...Array(21).keys()].map(i => { const s = a + (b - a) * i / 20; return `${X(s).toFixed(1)} ${Y(t * Math.exp(s / T.cp)).toFixed(1)}`; }).join('L');
window.T2P.ts = svg(460, 250, 'Temperature against entropy for a compressor. Two rising lines, one for each pressure. From point 1 on the lower line, a perfect compressor goes straight up to point 2s on the upper line. A real one ends at point 2 on the same upper line: hotter, and further right, because it made entropy.',
  `<path d="M40 26V222H452" class="ln2"/><path d="${line(T1, -60, 165)}" class="ln2"/><path d="${line(T2s, -60, 130)}" class="ln2"/>
  <path d="M${X(0)} ${Y(T1)}V${Y(T2s).toFixed(1)}" class="a"/><path d="M${X(0)} ${Y(T1)}L${X(ds).toFixed(1)} ${Y(T2).toFixed(1)}" class="a" style="stroke-dasharray:9 7"/>${dots([[X(0), Y(T1)], [X(0), Y(T2s).toFixed(1)], [X(ds).toFixed(1), Y(T2).toFixed(1)]])}
  ${tx(48, 20, 'temperature', 'k')}${tx(452, 246, 'entropy', 'k', 'end')}${tx(178, 204, '1 in', 'b')}${tx(152, 76, '2s perfect', 'b', 'end')}${tx(284, 40, '2 real', 'b', 'end')}${tx(420, 112, 'p₁', 'k')}${tx(368, 36, 'p₂', 'k')}`);
const T4 = T2s - (T2s - T1) * ETA, dt = T.cp * Math.log(T4 / T1);
window.T2P.tsTurb = svg(460, 250, 'Temperature against entropy for a turbine. Two rising lines, one for each pressure. From point 1 on the upper line, a perfect turbine goes straight down to point 2s on the lower line. A real one ends at point 2 on the same lower line: hotter than 2s, and further right, because it made entropy.',
  `<path d="M40 26V222H452" class="ln2"/><path d="${line(T1, -60, 165)}" class="ln2"/><path d="${line(T2s, -60, 130)}" class="ln2"/>
  <path d="M${X(0)} ${Y(T2s).toFixed(1)}V${Y(T1)}" class="a"/><path d="M${X(0)} ${Y(T2s).toFixed(1)}L${X(dt).toFixed(1)} ${Y(T4).toFixed(1)}" class="a" style="stroke-dasharray:9 7"/>${dots([[X(0), Y(T2s).toFixed(1)], [X(0), Y(T1)], [X(dt).toFixed(1), Y(T4).toFixed(1)]])}
  ${tx(48, 20, 'temperature', 'k')}${tx(452, 246, 'entropy', 'k', 'end')}${tx(152, 76, '1 in', 'b', 'end')}${tx(178, 204, '2s perfect', 'b')}${tx(X(dt) + 14, Y(T4) + 26, '2 real', 'b')}${tx(420, 112, 'p₂', 'k')}${tx(368, 36, 'p₁', 'k')}`);
})();
