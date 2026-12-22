/* t2 pictures · entropy: the same heat at two temperatures (step 4), the cooler (step 5), and the heat engine with its
   entropy account (steps 6 to 9). */
(function () {
'use strict';
const T = window.T2, f = window.LP.f, P = window.T2P, { tx, at, arrow, dots, rect, svg, ANS } = P;

/* SPLIT. 0: heat moves from the tea to the room. 1: divide it by the temperature. 2: the tea's loss, a bar down.
   3: the room's gain, a taller bar up. 4: what is left over: entropy made. 5: it is never below the line. Bars to scale. */
const k = 18, b0 = 178;
P.split = svg(460, 262, `One thousand joules of heat leave the tea at ${f(T.A.TEA)} kelvin and enter the room at ${f(T.A.ROOM)} kelvin. The tea loses ${f(T.sTea, 2)} joules per kelvin of entropy; the room gains ${f(T.sRoom, 2)}. The total rises by ${f(T.sMade, 2)}.`, `
  ${at(0, `${rect(2, 4, 128, 62, 'box', ' rx="8"')}${tx(66, 30, 'tea', '', 'middle')}${tx(66, 56, `${f(T.A.TEA)} K`, 'k', 'middle')}${rect(330, 4, 128, 62, 'box', ' rx="8"')}${tx(394, 30, 'room', '', 'middle')}${tx(394, 56, `${f(T.A.ROOM)} K`, 'k', 'middle')}
    ${arrow(138, 44, 322, 44, 'a')}${tx(228, 28, `${f(T.A.QTEA)} J`, '', 'middle')}`)}
  ${at(1, `${tx(230, 92, 'heat ÷ temperature', 'k', 'middle')}<line x1="2" y1="${b0}" x2="458" y2="${b0}" class="ln2"/>`)}
  ${at(2, `${rect(42, b0, 48, T.sTea * k, 'ink2')}${tx(66, 256, `−${f(T.sTea, 2)}`, '', 'middle')}`)}
  ${at(3, `${rect(370, b0 - T.sRoom * k, 48, T.sRoom * k, 'ink')}${tx(394, 204, `+${f(T.sRoom, 2)}`, '', 'middle')}`)}
  ${at(4, `${rect(206, b0 - T.sMade * k, 48, T.sMade * k, 'ink')}${tx(230, 154, 'total', 'k', 'middle')}${tx(230, 206, `+${f(T.sMade, 2)} J/K`, 'b', 'middle')}`)}
  ${at(5, tx(230, 240, 'never below the line', 'k', 'middle'))}`);

/* COOLER. 0: hot air crosses a cooler, its heat goes down into the water. The two entropy bars show once answered. */
P.cooler = svg(460, 262, 'A cooler. Hot air flows through and leaves cooler; its heat goes down into cold water. The air’s entropy falls. What happens to the water’s?', `
  ${at(0, `${rect(2, 40, 300, 62, 'box', ' rx="6"')}${rect(2, 140, 300, 62, 'box', ' rx="6"')}${tx(14, 79, 'hot air')}${arrow(108, 71, 290, 71)}${tx(172, 180, 'cold water')}${arrow(160, 171, 16, 171)}
    ${[70, 150, 230].map(x => arrow(x, 104, x, 136, 'a')).join('')}${tx(2, 236, 'heat moves down', 'k')}`)}
  ${at(1, `<line x1="322" y1="120" x2="458" y2="120" class="ln2"/>${tx(390, 28, 'entropy', 'k', 'middle')}${rect(332, 120, 44, 54, 'ink2')}${tx(354, 200, 'air', '', 'middle')}<g class="q">${tx(426, 108, '?', 'big', 'middle')}</g>`)}
  <g class="q1">${rect(404, 50, 44, 70, 'ink')}${tx(424, 146, 'water', '', 'middle')}</g>`,
  { css: ANS, done: 'A cooler. The air’s entropy falls, and the colder water’s entropy rises by more, so the total rises.' });

/* THE HEAT ENGINE. Heat is a band (its width is the amount), entropy is the dots on it, work an arrow with no dots. The
   band out is thinner but holds the same five dots: less heat carries the same entropy because it leaves colder. */
const heat = o => { const c = o.cue, A = (n, h) => c ? at(n, h) : at(0, h), five = [0, 1, 2, 3, 4];
  return `${A(0, `<circle cx="230" cy="150" r="46" class="box"/>${tx(230, 157, 'engine', 'k', 'middle')}`)}
  ${A(1, `${rect(2, 96, 74, 108, 'hot', ' rx="8"')}<path d="M80 122h${o.wide ? 96 : 96}v56h-96z" class="band"/><g class="${c ? 'fl' : ''}">${dots(five.map(i => [94 + i * 15, i % 2 ? 162 : 138]))}</g>${tx(2, 84, o.hot)}${tx(2, 232, o.qh)}`)}
  ${A(2, `${arrow(230, 100, 230, 40, 'a')}${tx(252, 60, o.w)}${c ? tx(252, 86, 'no dots', 'k') : ''}`)}
  ${A(c ? 4 : 0, `${rect(384, 96, 74, 108, 'cold', ' rx="8"')}<path d="M284 142h96v16h-96z" class="band"/><g class="${c ? 'fl' : ''}">${dots(five.map(i => [298 + i * 16, 150]))}</g>${tx(458, 84, o.cold, '', 'end')}${o.qc}`)}
  ${c ? at(1, `${dots([[10, 22]])}${tx(24, 29, 'entropy', 'k')}`) + at(5, tx(230, 258, 'some heat must always go', 'k', 'middle')) : o.foot}`; };
const HCSS = '.band{fill:var(--tri-3,var(--ink-3));fill-opacity:.45}.fl{animation:t2fl 1.6s linear 5}@keyframes t2fl{from{transform:translateX(-10px)}to{transform:translateX(8px)}}';
P.engine = svg(460, 268, 'A heat engine. Heat flows in from hot gas, carrying entropy, drawn as five dots. Work leaves by a shaft and carries no dots. The same five dots leave with a thinner stream of heat, into the cold air.',
  heat({ cue: true, hot: 'hot gas', qh: 'heat in', w: 'work', cold: 'cold air', qc: tx(458, 232, 'heat out', '', 'end') }), { css: HCSS });
P.derive = svg(460, 268, 'A perfect heat engine: heat Qh in at temperature Th, work W out, heat Qc out at temperature Tc. The same entropy goes in and out. The share W over Qh is the unknown.',
  heat({ hot: 'Th', qh: 'Qh in', w: 'W', cold: 'Tc', qc: tx(458, 232, 'Qc out', '', 'end'), foot: `<g class="q">${tx(230, 260, 'W/Qh = ?', 'mid', 'middle')}</g><g class="q1">${tx(230, 260, 'W/Qh = 1 − Tc/Th', 'mid', 'middle')}</g>` }),
  { css: HCSS + ANS, done: 'A perfect heat engine: the share of heat that becomes work is 1 minus Tc over Th.' });
P.least = svg(460, 268, `A perfect engine at ESN 011’s cruise temperatures: ${f(T.fuel, 1)} megawatts of heat in from gas at ${f(T.Th)} kelvin, air outside at ${f(T.Tc, 1)} kelvin. The heat that must leave is the unknown.`,
  heat({ hot: `${f(T.Th)} K`, qh: `${f(T.fuel, 1)} MW`, w: 'work', cold: `${f(T.Tc, 1)} K`, qc: `<g class="q">${tx(458, 232, '? MW', 'b', 'end')}</g><g class="q1">${tx(458, 232, `${f(T.least, 2)} MW`, 'b', 'end')}</g>`, foot: '' }),
  { css: HCSS + ANS, done: `A perfect engine at ESN 011’s cruise temperatures must still throw away ${f(T.least, 2)} megawatts.` });

/* THE BILLS. The fuel power as one bar, to scale. 0: the part no engine can win. 1: what sets it. 2: the thrust.
   3: the rest of the bill. 4: the wake. 5: the engine's own entropy. */
const s = 456 / T.fuel, wT = T.thrust * s, wO = T.other * s, wL = T.least * s, y = 96, h = 66;
P.bills = svg(460, 262, `The fuel’s ${f(T.fuel, 1)} megawatts as one bar: ${f(T.thrust, 1)} for thrust; about ${f(T.other)} lost to the wake and to entropy the engine makes; ${f(T.least, 1)} that no engine can ever win.`, `
  <rect x="2" y="${y}" width="456" height="${h}" class="ln2"/>
  ${at(0, `${rect(2 + wT + wO, y, wL, h, 'ink2')}<path d="M${(2 + wT + wO + wL / 2).toFixed(1)} ${y + h}v22" class="ln2"/>${tx(458, 210, `never: ${f(T.least, 1)} MW`, 'b', 'end')}`)}
  ${at(1, tx(458, 240, 'set by two temperatures', 'k', 'end'))}
  ${at(2, `${rect(2, y, wT, h, 'ink')}${tx(2, 54, 'thrust', 'k')}${tx(2, 82, `${f(T.thrust, 1)} MW`)}`)}
  ${at(3, `<rect x="${(2 + wT).toFixed(1)}" y="${y}" width="${wO.toFixed(1)}" height="${h}" fill="url(#t2hat)"/>${tx((8 + wT).toFixed(1), 82, `${f(T.other)} MW more`)}`)}
  ${at(4, tx((8 + wT).toFixed(1), 26, 'the wake,', 'k'))}${at(5, tx((8 + wT).toFixed(1), 54, 'and entropy it makes', 'k'))}`);
})();
