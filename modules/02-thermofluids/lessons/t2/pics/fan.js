/* t2 pictures · the fan: warming against squeezing (step 10), the learner's fan (step 11), the perfect fan (step 12), the
   lost work (step 13) and the close (step 14). */
(function () {
'use strict';
const T = window.T2, f = window.LP.f, J = window.JetPics, P = window.T2P, { tx, at, arrow, dots, rect, svg, ANS } = P;
const air = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="6" class="box"/>${[[.28, .3], [.7, .28], [.5, .55], [.26, .76], [.74, .76]].map(([a, b]) => `<circle cx="${(x + a * w).toFixed(1)}" cy="${(y + b * w).toFixed(1)}" r="3.5" class="ink2"/>`).join('')}`;
const blades = (x, y0, y1) => [0, 14, 28].map(d => `<path d="M${x + d} ${y0}q12 ${(y1 - y0) / 2} 0 ${y1 - y0}" class="ln"/>`).join('');

/* SQUEEZE. 1: one kilogram goes through the fan: the same air in less room. 2: warming, a bar up. 3: squeezing, a bar
   down. 4: in a perfect fan they are equal. 5: a real fan warms the air more. 6: the extra is entropy made. The extra is
   drawn larger than it is, so that it can be seen. */
P.squeeze = svg(460, 270, 'One kilogram of air passes through a fan. Warming raises its entropy, squeezing lowers it. In a perfect fan the two bars are equal. A real fan warms the air a little too much, and the extra is entropy made.', `
  ${at(0, tx(2, 26, 'air through a fan', 'k'))}
  ${at(1, `${air(4, 52, 66)}${blades(96, 44, 126)}${air(146, 62, 46)}`)}
  <line x1="222" y1="140" x2="458" y2="140" class="ln2"/>
  ${at(2, `${rect(238, 66, 52, 74, 'ink')}${tx(264, 166, 'warming', '', 'middle')}`)}
  ${at(3, `${rect(328, 140, 52, 74, 'ink2')}${tx(354, 240, 'squeezing', '', 'middle')}`)}
  ${at(4, `<path d="M228 66H300" class="dash"/>${tx(2, 178, 'perfect:', 'k')}${tx(2, 206, 'they cancel', 'k')}`)}
  ${at(5, `${rect(238, 40, 52, 24, 'xtra')}${tx(300, 48, 'too warm', '')}`)}
  ${at(6, `${rect(404, 116, 44, 24, 'xtra')}${tx(458, 100, 'made', 'b', 'end')}`)}`,
  { css: '.xtra{fill:url(#t2hat);stroke:var(--tri-1,var(--ink));stroke-width:2.5}' });

/* FAN. 0: the air's temperatures in and out, and the pressure ratio. 1: the unknown. */
P.fan = svg(460, 240, `ESN 011’s fan at take-off: air in at ${f(T.T1, 2)} kelvin, out at ${f(T.T2, 2)} kelvin with ${f(T.FPR, 2)} times the pressure. The entropy made in each kilogram is the unknown.`, `
  ${at(0, `<path d="M2 58H458M2 158H458" class="ln2"/>${air(30, 74, 68)}${arrow(106, 108, 176, 108)}${blades(200, 64, 152)}${arrow(248, 108, 318, 108)}${air(336, 84, 48)}
    ${tx(2, 40, `${f(T.T1, 2)} K`)}${tx(458, 40, `${f(T.T2, 2)} K`, '', 'end')}${tx(230, 40, 'fan', 'k', 'middle')}${tx(458, 186, `${f(T.FPR, 2)} × pressure`, 'k', 'end')}`)}
  ${at(1, `<g class="q">${tx(2, 226, 'Δs = ?', 'mid')}</g><g class="q1">${tx(2, 226, `Δs = ${f(T.ds, 1)} J/(kg·K)`, 'mid')}</g>`)}`,
  { css: ANS + '@media(min-width:900px){main:has(>.ask:not([hidden]))>.board :is(#eq,#ghosts){font-size:clamp(26px,3.4vw,44px)!important}}',   /* the longest equation, beside a question */
    done: `ESN 011’s fan makes ${f(T.ds, 1)} joules per kilogram per kelvin of entropy at take-off.` });

/* PERFECT. Two thermometers behind two fans with the same pressure ratio: ESN 011's, and a perfect one (hidden). */
const th = (x, K, id) => J.thermometer({ x, y: 44, h: 128, w: 16, T: K, min: T.T1, max: T.HI, unit: 'K', ticks: [NaN], text: '', id });
P.perfect = svg(460, 250, `Two fans with the same pressure ratio. Behind ESN 011’s fan the air is at ${f(T.T2, 1)} kelvin. Behind a perfect fan: warmer or cooler?`, `
  ${at(0, `${tx(230, 24, 'same pressure', 'k', 'middle')}${th(100, T.T2, 't2ta')}${tx(108, 218, 'ESN 011', '', 'middle')}${tx(108, 244, `${f(T.T2, 1)} K`, 'b', 'middle')}${tx(342, 218, 'perfect', '', 'middle')}<g class="q"><rect x="334" y="44" width="16" height="142" rx="8" class="ln2"/></g>`)}
  ${at(1, `<g class="q">${tx(342, 244, '?', 'mid', 'middle')}</g>`)}
  <g class="q1">${th(334, T.T2p, 't2tb')}${tx(342, 244, `${f(T.T2p, 1)} K`, 'b', 'middle')}${tx(228, 104, `${f(T.extra, 1)} K`, 'mid', 'middle')}${tx(228, 132, 'extra', 'k', 'middle')}</g>`,
  { css: ANS, done: `Same pressure: ESN 011’s fan leaves the air at ${f(T.T2, 1)} kelvin, a perfect fan at ${f(T.T2p, 1)}. The extra ${f(T.extra, 1)} kelvin marks the losses.` });

/* LOST. The fan's power as one bar, to scale. 1: outside temperature × entropy made. 2: the slice that is lost for good.
   3: it is still there, as slightly warmer air. 4 and 5: energy stays, the chance goes. */
const s = 456 / T.fanMW, wl = T.lost * s;
P.lost = svg(460, 250, `The fan’s ${f(T.fanMW, 1)} megawatts as one bar. A slice of ${f(T.lost, 1)} megawatts is lost for good: the outside temperature times the entropy made. The energy is still there, in warmer air.`, `
  ${at(0, `${rect(2, 66, 456, 60, 'box')}${tx(2, 50, `fan: ${f(T.fanMW, 1)} MW`)}`)}
  ${at(1, tx(2, 24, 'outside temperature × entropy made', 'k'))}
  ${at(2, `${rect(458 - wl, 66, wl, 60, 'ink')}${tx(458, 50, `lost: ${f(T.lost, 1)} MW`, 'b', 'end')}`)}
  ${at(3, `<path d="M${(458 - wl / 2).toFixed(1)} 132v26" class="ln2" marker-end="url(#t2ah)"/>${tx(458, 184, 'warmer air', '', 'end')}`)}
  ${at(4, tx(2, 184, 'the energy stays', ''))}
  ${at(5, tx(2, 226, 'the chance to use it goes', 'b'))}`);

/* END. The two laws in a line each, and the exhaust of the design task. It sits under a card, so it is short and its text large. */
P.end = svg(460, 176, 'Summary. First law: energy is never lost. Second law: it never all comes back as work. Next: win back work from a hot exhaust.', `
  ${at(0, tx(2, 30, '1 · energy: never lost'))}
  ${at(1, tx(2, 74, '2 · as work: never all back'))}
  ${at(3, `${rect(2, 104, 146, 62, 'box')}${tx(75, 145, 'exhaust', '', 'middle')}${arrow(156, 135, 232, 135, 'a')}<circle cx="272" cy="135" r="31" class="box"/>${tx(272, 145, '?', '', 'middle')}${arrow(312, 135, 372, 135, 'a')}${tx(382, 145, 'work')}`)}`,
  { css: 'svg.t2 text,.pic svg.t2 text{font-size:30px}' });
})();
