/* t2 pictures · entropy: the same heat at two temperatures (step 4), the cooler (step 5), and the heat engine with its
   entropy account (steps 6 to 9). */
(function () {
'use strict';
const T = window.T2, f = window.LP.f, P = window.T2P, { tx, at, arrow, dots, rect, svg, ANS } = P;

/* SPLIT. 0: heat moves from the tea to the room. 2: the tea's loss, a bar down. 3: the room's gain, a taller bar up.
   4: what is left over, the entropy made. Bars to scale. The rule itself is on the board. */
const k = 14, b0 = 134;
P.split = svg(460, 208, `One thousand joules of heat leave the tea at ${f(T.A.TEA)} kelvin and enter the room at ${f(T.A.ROOM)} kelvin. The tea loses ${f(T.sTea, 2)} joules per kelvin of entropy; the room gains ${f(T.sRoom, 2)}. The total rises by ${f(T.sMade, 2)}.`, `
  ${at(0, `${tx(66, 20, `tea, ${f(T.A.TEA - T.K0)} °C`, '', 'middle')}${tx(66, 46, `${f(T.A.TEA)} K`, 'k', 'middle')}${tx(394, 20, `room, ${f(T.A.ROOM - T.K0)} °C`, '', 'middle')}${tx(394, 46, `${f(T.A.ROOM)} K`, 'k', 'middle')}
    ${arrow(116, 38, 340, 38, 'a')}${tx(228, 20, `${f(T.A.QTEA)} J`, '', 'middle')}`)}
  ${at(2, `<line x1="2" y1="${b0}" x2="458" y2="${b0}" class="ln2"/>${rect(42, b0, 48, T.sTea * k, 'ink2')}${tx(66, 200, `−${f(T.sTea, 2)}`, '', 'middle')}`)}
  ${at(3, `${rect(370, b0 - T.sRoom * k, 48, T.sRoom * k, 'ink')}${tx(394, 162, `+${f(T.sRoom, 2)}`, '', 'middle')}`)}
  ${at(4, `${rect(206, b0 - T.sMade * k, 48, T.sMade * k, 'ink')}${tx(230, 162, `made: +${f(T.sMade, 2)} J/K`, 'b', 'middle')}`)}`,
  { css: '@media(max-width:600px){main:has(.pic:not([hidden]) svg[aria-label^="One thousand joules"]) .board :is(#eq,#ghosts){font-size:21px!important}}' });   /* four words on one line: a phone needs them smaller */

{ const k = 9, b0 = 74;   // bars to scale
P.splitNarrow = P.flat(P.split, 480, 110, `
  ${at(0, `${tx(0, 22, `tea, ${f(T.A.TEA)} K`)}${tx(480, 22, `room, ${f(T.A.ROOM)} K`, '', 'end')}${tx(230, 20, `${f(T.A.QTEA)} J`, '', 'middle')}${arrow(128, 34, 332, 34, 'a')}`)}
  ${at(2, `<line x1="2" y1="${b0}" x2="478" y2="${b0}" class="ln2"/>${rect(12, b0, 44, T.sTea * k, 'ink2')}${tx(64, 101, `−${f(T.sTea, 2)}`)}`)}
  ${at(3, `${rect(424, b0 - T.sRoom * k, 44, T.sRoom * k, 'ink')}${tx(446, 101, `+${f(T.sRoom, 2)}`, '', 'middle')}`)}
  ${at(4, `${rect(224, b0 - T.sMade * k, 44, T.sMade * k, 'ink')}${tx(246, 101, `made: +${f(T.sMade, 2)} J/K`, 'b', 'middle')}`)}`); }

/* COOLER. Hot air crosses a cooler, its heat goes down into the water. The water's entropy bar shows once answered. */
P.cooler = svg(460, 250, 'A cooler. Hot air flows through and leaves cooler; its heat goes down into cold water. The air’s entropy falls. What happens to the water’s?', at(0, `
  ${tx(2, 24, 'hot air')}${rect(2, 36, 290, 52, 'box', ' rx="6"')}${arrow(20, 62, 274, 62)}
  ${[70, 147, 224].map(x => arrow(x, 92, x, 126, 'a')).join('')}
  ${rect(2, 132, 290, 52, 'box', ' rx="6"')}${arrow(274, 158, 20, 158)}${tx(2, 210, 'cold water')}
  ${tx(390, 24, 'entropy', 'k', 'middle')}<line x1="322" y1="120" x2="458" y2="120" class="ln2"/>${rect(332, 120, 44, 54, 'ink2')}${tx(354, 200, 'air', '', 'middle')}
  <g class="q">${tx(426, 106, '?', 'big', 'middle')}</g><g class="q1">${rect(404, 44, 44, 76, 'ink')}${tx(424, 146, 'water', '', 'middle')}</g>`),
  { css: ANS, done: 'A cooler. The air’s entropy falls, and the colder water’s entropy rises by more, so the total rises.' });

/* THE HEAT ENGINE. Heat is a band (its width is the amount), entropy is the dots on it, work an arrow with no dots. The
   band out is thinner but holds the same five dots: less heat carries the same entropy because it leaves colder. */
/* the five dots of a band from x to x + 98: each travels its whole length and fades at both ends (in step 6), a fifth of the loop behind the next. As many go in as come out */
const flow = (x, y, dy, move) => move ? [0, 1, 2, 3, 4].map(i => `<circle cx="${x + 8}" cy="${y + (i % 2 ? dy : -dy)}" r="6" class="dot fl" style="--i:${i}"/>`).join('') : '';
const heat = o => { const A = (n, h) => at(o.cue ? n : 0, h), five = [0, 1, 2, 3, 4], y = o.cue ? 138 : 104, h = o.cue ? 54 : 40;   // y: the middle; h: half a block (shorter under an equation)
  return `${A(0, `<circle cx="230" cy="${y}" r="${o.cue ? 44 : 38}" class="box"/>${o.cue ? tx(230, 208, 'engine', 'k', 'middle') : ''}`)}
  ${A(1, `${rect(2, y - h, 74, 2 * h, 'hot', ' rx="8"')}<path d="M80 ${y - 28}h98v56h-98z" class="band"/>${flow(80, y, 12, o.cue) || dots(five.map(i => [94 + i * 15, y + (i % 2 ? 12 : -12)]))}${tx(2, y - h - 12, o.hot)}${o.qh ? tx(2, y + h + 26, o.qh) : ''}`)}
  ${A(2, `${arrow(230, y - (o.cue ? 48 : 42), 230, o.cue ? 30 : 10, 'a')}${tx(254, o.cue ? 50 : 30, o.w)}`)}
  ${A(4, `${rect(384, y - h, 74, 2 * h, 'cold', ' rx="8"')}<path d="M282 ${y - 8}h98v16h-98z" class="band"/>${flow(282, y, 0, o.cue) || dots(five.map(i => [298 + i * 16, y]))}${tx(458, y - h - 12, o.cold, '', 'end')}${o.qc || ''}`)}
  ${o.cue ? A(1, `${dots([[10, 22]])}${tx(24, 29, 'entropy', 'k')}`) : o.foot || ''}`; };
const HCSS = '.band{fill:var(--tri-3,var(--ink-3));fill-opacity:.45}.fl{transform:translateX(calc((var(--i) + .5) * 16.4px));animation:t2fl 5s linear infinite;animation-delay:calc((var(--i) + .5) * -1s)}@keyframes t2fl{0%{transform:translateX(0);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translateX(82px);opacity:0}}html.rm .fl{animation:none}@media (prefers-reduced-motion:reduce){.fl{animation:none}}';
P.engine = svg(460, 250, 'A heat engine. Heat flows in from hot gas, carrying entropy, drawn as five dots. Work leaves by a shaft and carries no dots. The same five dots leave with a thinner stream of heat, into the cold air.',
  heat({ cue: true, hot: 'hot gas', w: 'work: no dots', cold: 'cold air' }), { css: HCSS });
P.derive = svg(460, 208, 'A perfect heat engine: heat Qh in at temperature Th, work W out, heat Qc out at temperature Tc. The same entropy goes in and out. The share W over Qh is the unknown.',
  heat({ hot: 'Th', qh: 'Qh', w: 'W', cold: 'Tc', qc: tx(458, 170, 'Qc', '', 'end'), foot: at(0, `<g class="q">${tx(230, 200, 'W/Qh = ?', 'mid', 'middle')}</g>`) }),
  { css: HCSS + ANS + P.boardAns('a7', 'W/Qh = 1 − Tc/Th'), done: 'A perfect heat engine: the share of heat that becomes work is 1 minus Tc over Th.' });
P.least = svg(460, 208, `A perfect engine at ESN 011’s cruise temperatures: ${f(T.fuel, 1)} megawatts of heat in from gas at ${f(T.Th)} kelvin, air outside at ${f(T.Tc, 1)} kelvin. The heat that must leave is the unknown.`,
  heat({ hot: `${f(T.Th)} K`, qh: `${f(T.fuel, 1)} MW`, w: 'work', cold: `${f(T.Tc, 1)} K`, qc: `<g class="q">${tx(458, 170, '? MW', 'b', 'end')}</g><g class="q1">${tx(458, 170, 'Qc', 'b', 'end')}</g>` }),
  { css: HCSS + ANS + P.boardAns('a8', `Qc = ${f(T.least, 2)} MW`), done: `A perfect engine at ESN 011’s cruise temperatures must still throw away ${f(T.least, 2)} megawatts.` });

/* THE BILLS. The fuel power as one bar, to scale. 0: the part that must go. 2: the thrust, and the rest of the bill.
   3: what it is made of (three parts, in words: the lesson puts no numbers on the split). */
const s = 456 / T.fuel, wT = T.thrust * s, wO = T.other * s, wL = T.least * s, y = 92, h = 66;
P.bills = svg(460, 250, `ESN 011 at cruise. The fuel’s ${f(T.fuel, 1)} megawatts as one bar: ${f(T.thrust, 1)} for thrust power; about ${f(T.other)} more, in the wake, in exhaust that is still hot, and in losses inside the engine; ${f(T.least, 1)} that must go, even from a perfect engine at these temperatures.`, `
  <rect x="2" y="${y}" width="456" height="${h}" class="ln2"/>
  ${at(0, `${rect(2 + wT + wO, y, wL, h, 'ink2')}<path d="M${(2 + wT + wO + wL / 2).toFixed(1)} ${y + h}v14" class="ln2"/>${tx(458, 208, `must go: ${f(T.least, 1)} MW`, 'b', 'end')}`)}
  ${at(2, `${rect(2, y, wT, h, 'ink')}${tx(2, 50, 'thrust power', 'k')}${tx(2, 78, `${f(T.thrust, 1)} MW`)}`)}
  ${at(2, `<rect x="${(2 + wT).toFixed(1)}" y="${y}" width="${wO.toFixed(1)}" height="${h}" fill="url(#t2-hat)"/>${tx((48 + wT).toFixed(1), 78, `${f(T.other)} MW more`)}`)}
  ${at(3, tx((48 + wT).toFixed(1), 50, 'wake, hot exhaust, losses', 'k'))}`);
})();
