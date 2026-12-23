/* t2 pictures · the fan: warming against squeezing (step 10), the formula with a worked line (step 11), the learner's fan
   (step 12), the perfect fan (step 13), the lost work (step 14) and the close (step 15). */
(function () {
'use strict';
const T = window.T2, f = window.LP.f, J = window.JetPics, P = window.T2P, { tx, at, arrow, dots, rect, svg, ANS } = P;
const air = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="6" class="box"/>${[[.28, .3], [.7, .28], [.5, .55], [.26, .76], [.74, .76]].map(([a, b]) => `<circle cx="${(x + a * w).toFixed(1)}" cy="${(y + b * w).toFixed(1)}" r="3.5" class="ink2"/>`).join('')}`;
const blades = (x, y0, y1) => [0, 14, 28].map(d => `<path d="M${x + d} ${y0}q12 ${(y1 - y0) / 2} 0 ${y1 - y0}" class="ln"/>`).join('');

/* FORMULA. The worked line of step 11, with round numbers (calc.js, EX). 1: the warming term and its bar. 4: the squeezing term
   and its bar, to the same scale. 6: what is left over. */
const E = T.EX, kE = 2.2;
P.formula = svg(460, 208, `A worked example. The gas gets ${f(E.tr, 1)} times as hot: ${f(E.cp)} times ln ${f(E.tr, 1)} is ${f(E.a)}. Its pressure rises ${f(E.pr, 1)} times: ${f(E.R)} times ln ${f(E.pr, 1)} is ${f(E.b)}. ${f(E.a)} minus ${f(E.b)} leaves ${f(E.v)} joules per kilogram per kelvin.`, `
  ${at(1, `${tx(2, 26, `temperature × ${f(E.tr, 1)}`, 'k')}${tx(458, 26, `${f(E.cp)} × ln ${f(E.tr, 1)} = ${f(E.a)}`, '', 'end')}${rect(2, 38, E.a * kE, 18, 'ink')}`)}
  ${at(4, `${tx(2, 94, `pressure × ${f(E.pr, 1)}`, 'k')}${tx(458, 94, `${f(E.R)} × ln ${f(E.pr, 1)} = ${f(E.b)}`, '', 'end')}${rect(2, 106, E.b * kE, 18, 'ink2')}`)}
  ${at(6, `${tx(2, 164, 'left over', 'k')}${tx(458, 164, `${f(E.a)} − ${f(E.b)} = ${f(E.v)}`, 'b', 'end')}${rect(2 + E.b * kE, 176, E.v * kE, 18, 'xtra')}`)}`,
  { css: '.xtra{stroke:var(--tri-1,var(--ink));stroke-width:2.5}' });

P.formulaNarrow = P.flat(P.formula, 492, 100, [[1, `temperature × ${f(E.tr, 1)}`, 0, E.a, 'ink', `${f(E.cp)} × ln ${f(E.tr, 1)} = ${f(E.a)}`, ''], [4, `pressure × ${f(E.pr, 1)}`, 0, E.b, 'ink2', `${f(E.R)} × ln ${f(E.pr, 1)} = ${f(E.b)}`, ''], [6, 'left over', E.b, E.v, 'xtra', `${f(E.a)} − ${f(E.b)} = ${f(E.v)}`, 'b']]
  .map(([n, l, from, v, c, r, b], i) => at(n, `${tx(0, 24 + 34 * i, l, 'k')}${rect(186 + from * 1.1, 8 + 34 * i, v * 1.1, 18, c)}${tx(492, 24 + 34 * i, r, b, 'end')}`)).join(''));

/* SQUEEZE. 0: one kilogram goes through the fan, the same air in less room. 2: warming, a bar up. 3: squeezing, a bar
   down. 4: in a perfect fan they are equal (the dashed line). 5: a real fan warms the air more. 6: the extra is entropy
   made. The extra is drawn larger than it is, so that it can be seen, and the picture says so. */
P.squeeze = svg(460, 208, 'One kilogram of air passes through a fan. Warming raises its entropy, squeezing lowers it. In a perfect fan the two bars are equal. A real fan warms the air a little more, and the extra is entropy made.', `
  ${at(0, `${air(4, 66, 66)}${blades(96, 58, 140)}${air(146, 76, 46)}<line x1="222" y1="112" x2="458" y2="112" class="ln2"/>`)}
  ${at(2, `${tx(2, 22, 'not to scale', 'k')}${rect(238, 48, 52, 64, 'ink')}${tx(264, 140, 'warming', '', 'middle')}`)}
  ${at(3, `${rect(328, 112, 52, 64, 'ink2')}${tx(354, 202, 'squeezing', '', 'middle')}`)}
  ${at(4, '<path d="M228 48H300" class="dash"/>')}
  ${at(5, rect(238, 22, 52, 24, 'xtra'))}
  ${at(6, `${rect(404, 88, 44, 24, 'xtra')}${tx(458, 76, 'made', 'b', 'end')}`)}`,
  { css: '.xtra{stroke:var(--tri-1,var(--ink));stroke-width:2.5}' + '@media(max-width:600px){main:has(.pic:not([hidden]) svg[aria-label^="One kilogram of air passes"]) .board :is(#eq,#ghosts){font-size:21px!important}}' });

P.squeezeNarrow = P.flat(P.squeeze, 480, 110, `
  ${at(0, `${air(2, 40, 52)}${blades(66, 34, 98)}${air(110, 48, 36)}<line x1="176" y1="66" x2="478" y2="66" class="ln2"/>`)}
  ${at(2, `${tx(0, 20, 'not to scale', 'k')}${rect(196, 26, 44, 40, 'ink')}${tx(218, 92, 'warming', '', 'middle')}`)}
  ${at(3, `${rect(296, 66, 44, 40, 'ink2')}${tx(318, 56, 'squeezing', '', 'middle')}`)}
  ${at(4, '<path d="M186 26H250" class="dash"/>')}
  ${at(5, rect(196, 6, 44, 18, 'xtra'))}
  ${at(6, `${rect(422, 48, 44, 18, 'xtra')}${tx(444, 38, 'made', 'b', 'middle')}`)}`);

/* FAN. The air's temperatures in and out, the pressure ratio, and the unknown. */
P.fan = svg(460, 208, `ESN 011’s fan at take-off: air in at ${f(T.T1, 2)} kelvin, out at ${f(T.T2, 2)} kelvin with ${f(T.FPR, 2)} times the pressure. The entropy made in each kilogram is the unknown.`, at(0, `
  <path d="M2 38H458M2 126H458" class="ln2"/>${air(30, 48, 68)}${arrow(106, 82, 176, 82)}${blades(200, 44, 120)}${arrow(248, 82, 318, 82)}${air(336, 58, 48)}
  ${tx(2, 22, `${f(T.T1, 2)} K`)}${tx(458, 22, `${f(T.T2, 2)} K`, '', 'end')}${tx(458, 154, `${f(T.FPR, 2)} × pressure`, 'k', 'end')}
  <g class="q">${tx(2, 198, 'Δs = ?', 'mid')}</g>`),
  { css: ANS + P.boardAns('a11', `Δs = ${f(T.ds, 1)} J/(kg·K)`) + '@media(min-width:900px){main:has(>.ask:not([hidden]))>.board :is(#eq,#ghosts){font-size:clamp(26px,3.4vw,44px)!important}}',   /* the longest equation, beside a question */
    done: `ESN 011’s fan makes ${f(T.ds, 1)} joules per kilogram per kelvin of entropy at take-off.` });

/* PERFECT. How far each fan warms the air, to one scale from the air going in: ESN 011's column, and a perfect fan's (hidden). Answered, a level line
   runs from the perfect column's top across ESN 011's: what stands above it is the extra, hatched as in steps 10 and 11. */
const kP = 110 / (T.T2 - T.T1), bP = 138, tE = bP - 110, tQ = bP - (T.T2p - T.T1) * kP;
P.perfect = svg(460, 208, `Two fans with the same pressure ratio, at take-off. Behind ESN 011’s fan the air is at ${f(T.T2, 1)} kelvin. Behind a perfect fan: warmer or cooler?`, at(0, `
  <line x1="14" y1="${bP}" x2="446" y2="${bP}" class="ln2"/>${rect(34, tE, 64, 110, 'cold')}${tx(230, 130, `in: ${f(T.T1, 2)} K`, 'k', 'middle')}
  ${tx(66, 170, 'ESN 011', '', 'middle')}${tx(66, 198, `${f(T.T2, 1)} K`, 'b', 'middle')}${tx(394, 170, 'perfect', '', 'middle')}
  <g class="q"><path d="M362 ${bP}V20H426V${bP}" class="dash"/>${tx(394, 198, '? K', 'b', 'middle')}</g>
  <g class="q1">${rect(362, tQ, 64, bP - tQ, 'cold')}<rect x="34" y="${tE}" width="64" height="${(tQ - tE).toFixed(1)}" style="fill:var(--stage,var(--surface))"/>${rect(34, tE, 64, tQ - tE, 'xtra')}<path d="M24 ${tQ.toFixed(1)}H426" class="dash"/>${tx(110, 28, `${f(T.extra, 1)} K extra`, 'b')}${tx(394, 198, `${f(T.T2p, 1)} K`, 'b', 'middle')}</g>`),
  { css: ANS + '.xtra{stroke:var(--tri-1,var(--ink));stroke-width:2}', done: `Same pressure: ESN 011’s fan leaves the air at ${f(T.T2, 1)} kelvin, a perfect fan at ${f(T.T2p, 1)}. The extra ${f(T.extra, 1)} kelvin marks the losses.` });

/* the same on a phone: the two columns lie down, so each name stands beside its own bar */
{ const w = 250, xP = 100, k = w / (T.T2 - T.T1), wP = (T.T2p - T.T1) * k, xE = xP + wP;
P.perfectNarrow = P.flat(P.perfect, 480, 110, at(0, `
  ${tx(0, 27, 'ESN 011')}${rect(xP, 4, w, 30, 'cold')}${tx(xP + w + 12, 27, `${f(T.T2, 1)} K`, 'b')}${tx(0, 67, 'perfect')}${tx(xP, 107, `in: ${f(T.T1, 2)} K`, 'k')}
  <g class="q"><path d="M${xP} 44H${xP + w + 40}V74H${xP}" class="dash"/>${tx(xP + w + 52, 67, '? K', 'b')}</g>
  <g class="q1">${rect(xP, 44, wP, 30, 'cold')}<rect x="${xE.toFixed(1)}" y="4" width="${(w - wP).toFixed(1)}" height="30" style="fill:var(--stage,var(--surface))"/>${rect(xE, 4, w - wP, 30, 'xtra')}<path d="M${xE.toFixed(1)} 0V78" class="dash"/>${tx(xE + 12, 67, `${f(T.T2p, 1)} K`, 'b')}${tx(478, 107, `${f(T.extra, 1)} K extra`, 'b', 'end')}</g>
  <line x1="${xP}" y1="0" x2="${xP}" y2="78" class="ln2"/>`)); }

/* LOST. The fan's power as one bar, to scale. 2: the slice that is lost for good. 3: it is still there, as slightly warmer
   air. The rule, outside temperature × entropy made, is on the board. */
const s = 456 / T.fanMW, wl = T.lost * s;
P.lost = svg(460, 208, `The fan’s ${f(T.fanMW, 1)} megawatts at take-off as one bar. A slice of ${f(T.lost, 1)} megawatts is lost for good: the outside temperature times the entropy made. The energy is still there, in warmer air.`, `
  ${at(0, `${rect(2, 70, 456, 66, 'box')}${tx(2, 54, `fan, bypass air: ${f(T.fanMW, 1)} MW`)}`)}
  ${at(3, `${rect(458 - wl, 70, wl, 66, 'ink')}${tx(458, 54, `lost: ${f(T.lost, 1)} MW`, 'b', 'end')}`)}
  ${at(4, `<path d="M${(458 - wl / 2).toFixed(1)} 142v24" class="ln2" marker-end="url(#t2-ah)"/>${tx(458, 196, 'warmer air', '', 'end')}`)}`);

{ const s = 476 / T.fanMW, wl = T.lost * s;
P.lostNarrow = P.flat(P.lost, 480, 104, `
  ${at(0, `${rect(2, 34, 476, 36, 'box')}${tx(0, 22, `fan, bypass air: ${f(T.fanMW, 1)} MW`)}`)}
  ${at(3, `${rect(478 - wl, 34, wl, 36, 'ink')}${tx(478, 22, `lost: ${f(T.lost, 1)} MW`, 'b', 'end')}`)}
  ${at(4, `<path d="M${(478 - wl / 2).toFixed(1)} 74v18" class="ln2" marker-end="url(#t2-ah)"/>${tx(438, 98, 'warmer air', '', 'end')}`)}`); }

/* END. The two laws in a line each. It sits under a card on the authored page, so it is short. */
P.end = svg(460, 186, 'Summary. First law: energy is never lost. Second law: it never all comes back as work. Next: win back work from a hot exhaust.', `
  ${at(0, tx(2, 28, '1 · energy: never lost'))}
  ${at(1, tx(2, 64, '2 · as work: never all back'))}
  ${at(3, `${arrow(2, 118, 130, 118, 'a')}${tx(2, 154, 'hot exhaust', 'k')}<circle cx="190" cy="118" r="31" class="box"/>${arrow(230, 118, 300, 118, 'a')}${tx(314, 126, 'work?')}`)}`);
})();
