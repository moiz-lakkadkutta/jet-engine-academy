/* t2 pictures · the fan: warming against squeezing (step 10), the learner's fan (step 11), the perfect fan (step 12), the
   lost work (step 13) and the close (step 14). */
(function () {
'use strict';
const T = window.T2, f = window.LP.f, J = window.JetPics, P = window.T2P, { tx, at, arrow, dots, rect, svg, ANS } = P;
const air = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="6" class="box"/>${[[.28, .3], [.7, .28], [.5, .55], [.26, .76], [.74, .76]].map(([a, b]) => `<circle cx="${(x + a * w).toFixed(1)}" cy="${(y + b * w).toFixed(1)}" r="3.5" class="ink2"/>`).join('')}`;
const blades = (x, y0, y1) => [0, 14, 28].map(d => `<path d="M${x + d} ${y0}q12 ${(y1 - y0) / 2} 0 ${y1 - y0}" class="ln"/>`).join('');

/* SQUEEZE. 0: one kilogram goes through the fan, the same air in less room. 2: warming, a bar up. 3: squeezing, a bar
   down. 4: in a perfect fan they are equal (the dashed line). 5: a real fan warms the air more. 6: the extra is entropy
   made. The extra is drawn larger than it is, so that it can be seen. */
P.squeeze = svg(460, 208, 'One kilogram of air passes through a fan. Warming raises its entropy, squeezing lowers it. In a perfect fan the two bars are equal. A real fan warms the air a little too much, and the extra is entropy made.', `
  ${at(0, `${air(4, 66, 66)}${blades(96, 58, 140)}${air(146, 76, 46)}<line x1="222" y1="112" x2="458" y2="112" class="ln2"/>`)}
  ${at(2, `${rect(238, 48, 52, 64, 'ink')}${tx(264, 140, 'warming', '', 'middle')}`)}
  ${at(3, `${rect(328, 112, 52, 64, 'ink2')}${tx(354, 202, 'squeezing', '', 'middle')}`)}
  ${at(4, '<path d="M228 48H300" class="dash"/>')}
  ${at(5, rect(238, 22, 52, 24, 'xtra'))}
  ${at(6, `${rect(404, 88, 44, 24, 'xtra')}${tx(458, 76, 'made', 'b', 'end')}`)}`,
  { css: '.xtra{fill:url(#t2hat);stroke:var(--tri-1,var(--ink));stroke-width:2.5}' });

/* FAN. The air's temperatures in and out, the pressure ratio, and the unknown. */
P.fan = svg(460, 208, `ESN 011’s fan at take-off: air in at ${f(T.T1, 2)} kelvin, out at ${f(T.T2, 2)} kelvin with ${f(T.FPR, 2)} times the pressure. The entropy made in each kilogram is the unknown.`, at(0, `
  <path d="M2 38H458M2 126H458" class="ln2"/>${air(30, 48, 68)}${arrow(106, 82, 176, 82)}${blades(200, 44, 120)}${arrow(248, 82, 318, 82)}${air(336, 58, 48)}
  ${tx(2, 22, `${f(T.T1, 2)} K`)}${tx(458, 22, `${f(T.T2, 2)} K`, '', 'end')}${tx(458, 154, `${f(T.FPR, 2)} × pressure`, 'k', 'end')}
  <g class="q">${tx(2, 198, 'Δs = ?', 'mid')}</g><g class="q1">${tx(2, 198, `Δs = ${f(T.ds, 1)} J/(kg·K)`, 'mid')}</g>`),
  { css: ANS + P.boardAns('a11', `Δs = ${f(T.ds, 1)} J/(kg·K)`) + '@media(min-width:900px){main:has(>.ask:not([hidden]))>.board :is(#eq,#ghosts){font-size:clamp(26px,3.4vw,44px)!important}}',   /* the longest equation, beside a question */
    done: `ESN 011’s fan makes ${f(T.ds, 1)} joules per kilogram per kelvin of entropy at take-off.` });

/* PERFECT. Two thermometers behind two fans with the same pressure ratio: ESN 011's, and a perfect one (hidden). */
const th = (x, K, id) => J.thermometer({ x, y: 8, h: 98, w: 16, T: K, min: T.T1, max: T.HI, unit: 'K', ticks: [NaN], text: '', id });
P.perfect = svg(460, 208, `Two fans with the same pressure ratio, at take-off. Behind ESN 011’s fan the air is at ${f(T.T2, 1)} kelvin. Behind a perfect fan: warmer or cooler?`, at(0, `
  ${th(100, T.T2, 't2ta')}${tx(108, 172, 'ESN 011', '', 'middle')}${tx(108, 200, `${f(T.T2, 1)} K`, 'b', 'middle')}${tx(342, 172, 'perfect', '', 'middle')}
  <g class="q"><rect x="334" y="8" width="16" height="112" rx="8" class="ln2"/>${tx(342, 200, '? K', 'b', 'middle')}</g>
  <g class="q1">${th(334, T.T2p, 't2tb')}${tx(342, 200, `${f(T.T2p, 1)} K`, 'b', 'middle')}${tx(228, 74, `${f(T.extra, 1)} K extra`, 'b', 'middle')}</g>`),
  { css: ANS + ['T', '2', ' = T', '1', ' × (p', '2', '/p', '1', ')', 'R/cp'].map((t, i) => P.boardAns('b' + i, t.replace(/ /g, '\\00a0 '))).join('') + 'main:has(.ask .go:not([hidden])) #eq:has(.b0){gap:0}#eq .sb{align-self:flex-end;font:.5em var(--f-ui);margin:0 -.2em -.35em -.1em}#eq .sp{align-self:flex-start;font-size:.58em;margin:-.35em 0 0 .1em}', done: `Same pressure: ESN 011’s fan leaves the air at ${f(T.T2, 1)} kelvin, a perfect fan at ${f(T.T2p, 1)}. The extra ${f(T.extra, 1)} kelvin marks the losses.` });

/* LOST. The fan's power as one bar, to scale. 2: the slice that is lost for good. 3: it is still there, as slightly warmer
   air. The rule, outside temperature × entropy made, is on the board. */
const s = 456 / T.fanMW, wl = T.lost * s;
P.lost = svg(460, 208, `The fan’s ${f(T.fanMW, 1)} megawatts at take-off as one bar. A slice of ${f(T.lost, 1)} megawatts is lost for good: the outside temperature times the entropy made. The energy is still there, in warmer air.`, `
  ${at(0, `${rect(2, 70, 456, 66, 'box')}${tx(2, 54, `fan: ${f(T.fanMW, 1)} MW`)}`)}
  ${at(2, `${rect(458 - wl, 70, wl, 66, 'ink')}${tx(458, 54, `lost: ${f(T.lost, 1)} MW`, 'b', 'end')}`)}
  ${at(3, `<path d="M${(458 - wl / 2).toFixed(1)} 142v24" class="ln2" marker-end="url(#t2ah)"/>${tx(458, 196, 'warmer air', '', 'end')}`)}`);

/* END. The two laws in a line each. It sits under a card on the authored page, so it is short. */
P.end = svg(460, 186, 'Summary. First law: energy is never lost. Second law: it never all comes back as work. Next: win back work from a hot exhaust.', `
  ${at(0, tx(2, 28, '1 · energy: never lost'))}
  ${at(1, tx(2, 64, '2 · as work: never all back'))}
  ${at(3, `${arrow(2, 118, 130, 118, 'a')}${tx(2, 154, 'hot exhaust', 'k')}<circle cx="190" cy="118" r="31" class="box"/>${arrow(230, 118, 300, 118, 'a')}${tx(314, 126, 'work?')}`)}`);
})();
