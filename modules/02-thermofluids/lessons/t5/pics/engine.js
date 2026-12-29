/* t5 pictures · engine: the kilograms through the core (4), the heated pipe (5), ESN 011 with its fan air turned (11, 12), the energy
   (13, 14), the close (15), and the design task's live model (index.html). ESN 011 looks to the left, so forwards is left. */
(function () {
'use strict';
const T = window.T5, A = T.A, f = window.LP.f, P = window.T5P, { tx, at, arrow, rect, svg, ANS, parts } = P, n1 = v => +v.toFixed(1);
const dots = (x, y, w, h, n) => Array.from({ length: n }, (_, i) => `<circle cx="${n1(x + 8 + ((i * .618 + .37) % 1) * (w - 16))}" cy="${n1(y + 8 + (i + .5) / n * (h - 16))}" r="4" class="ink"/>`).join('');

P.core = svg('core', 460, 208, `A dashed line around ESN 011’s core. ${f(T.Wc)} kilograms of air and ${f(T.Wf, 3)} kilograms of fuel go in each second. How many come out?`, `
  ${at(0, `<rect x="150" y="62" width="160" height="104" rx="10" class="cv"/>`)}${at(1, tx(230, 124, 'steady', 'k', 'middle'))}
  ${at(2, `${arrow(56, 114, 142, 114, 'a')}${arrow(318, 114, 404, 114, 'a')}`)}${at(3, tx(230, 196, 'ESN 011’s core', '', 'middle'))}
  ${at(4, `${tx(4, 88, 'air')}${tx(4, 154, `${f(T.Wc)} kg/s`)}${arrow(230, 10, 230, 54, 'a')}${tx(244, 26, `fuel: ${f(T.Wf, 3)} kg/s`)}`)}${at(5, `<g class="q">${tx(418, 124, '?', 'big')}</g>`)}<g class="q1">${tx(456, 154, `${f(T.Wout, 1)} kg/s`, 'b', 'end')}</g>`, { css: ANS, done: `${f(T.Wc)} and ${f(T.Wf, 3)} go in, ${f(T.Wout, 1)} kilograms per second come out.` });

P.heat = svg('heat', 460, 208, 'Air flows to the right through a straight pipe with a heater in the middle. Before it, each cubic metre is full of dots. After it, there are fewer. How fast does the air leave?', `
  ${at(0, `<path d="M2 48H458M2 134H458" class="ln"/>${rect(34, 60, 84, 62, 'box')}${dots(34, 60, 84, 62, 16)}`)}${at(1, `${tx(4, 36, 'ρ')}${tx(30, 36, '× A × V')}`)}
  ${at(2, `<path d="M190 48V60L200 122M200 122L212 60L224 122L236 60L248 122L258 60V48" fill="none" style="stroke:var(--temp-3);stroke-width:5;stroke-linejoin:round"/>${tx(225, 36, 'heater', '', 'middle')}`)}
  ${at(3, `${rect(330, 60, 84, 62, 'box')}${dots(330, 60, 84, 62, 8)}${tx(456, 36, 'lighter', 'k', 'end')}`)}
  ${at(0, `${arrow(44, 160, 100, 160, 'a')}${tx(4, 200, 'speed in')}`)}${at(4, `<g class="q">${tx(372, 186, '?', 'big', 'middle')}</g>`)}<g class="q1">${arrow(316, 160, 428, 160, 'a')}${tx(456, 200, 'faster', 'b', 'end')}</g>`, { css: ANS, done: 'The air after the heater is lighter and leaves faster: the kilograms stay the same.' });

/* the engine from the side: cowl, open vanes, core. (cx, cy) is the middle of the vanes */
const side = `<path d="M74 60C62 60 58 68 58 78M74 148C62 148 58 140 58 130" class="ln"/><path d="M74 56H196V66H84C74 66 70 70 66 78L58 76C60 62 66 56 74 56ZM74 152H196V142H84C74 142 70 138 66 130L58 132C60 146 66 152 74 152Z" class="steel"/><path d="M250 56L304 70L300 77L250 66ZM250 152L304 138L300 131L250 142Z" class="steel"/><path d="M84 104C92 92 104 88 120 86H300L334 95V113L300 122H120C104 120 92 116 84 104Z" class="steel"/><path d="M92 68V140" class="ln" style="stroke-width:6"/>`;
const vanes = `${[204, 216, 228, 240].map(x => `<path d="M${x + 5} 66Q${x + 5} 58 ${x - 3} 54M${x + 5} 142Q${x + 5} 150 ${x - 3} 154" class="ln"/>`).join('')}<path d="M248 66L258 86M248 142L258 122" class="ln"/>`;   // and the two doors that shut the duct behind the vanes
const out = (deg, L, cls = 'a') => { const c = Math.cos(deg * T.D), s = Math.sin(deg * T.D); return arrow(222, 52, n1(222 + L * c), n1(52 - L * s), cls) + arrow(222, 156, n1(222 + L * c), n1(156 + L * s), cls); };
P.engineParts = { side, vanes, out };
P.engine = svg('engine', 460, 208, `ESN 011 from the side, looking left. Doors shut its fan duct, and vanes turn the fan air by ${f(A.TURN)} degrees, so it leaves up and down and partly forwards. A dashed line runs around the whole engine. The hot core jet leaves straight out of the back.`, `
  ${at(0, `${side}<rect x="52" y="36" width="300" height="134" rx="12" class="cv"/>`)}${at(1, `${vanes}${out(A.TURN, 60)}${tx(262, 26, `fan air: turned ${f(A.TURN)}°`)}`)}${at(2, `${arrow(338, 104, 402, 104, 'a')}${tx(456, 88, 'core jet', '', 'end')}`)}
  <g class="q1"><path d="M206 188H240V180L260 194L240 208V200H206Z" class="ink"/>${tx(456, 202, `${f(-T.seen, 1)} kN backwards`, 'b', 'end')}</g>${at(0, tx(4, 26, 'forwards', 'k') + arrow(48, 40, 6, 40))}`, { css: ANS, done: `With its fan air turned, ESN 011 pulls backwards with ${f(-T.seen, 1)} kilonewtons.` });
P.far = svg('far', 460, 208, 'A large dashed line around the whole engine. Far in front of it the air is at rest, so nothing arrives with speed. Only the jets cross the line with speed.', `
  ${at(0, `<g transform="translate(118 30) scale(.7)">${side}${vanes}${out(A.TURN, 80)}${arrow(338, 104, 402, 104, 'a')}</g>`)}${at(1, `<rect x="52" y="46" width="326" height="114" rx="12" class="cv"/><path d="M96 38L88 54M106 38L98 54M96 152L88 168M106 152L98 168" class="ln"/>${[[30, 74], [76, 92], [24, 118], [72, 132], [98, 68], [38, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" class="ink"/>`).join('')}${tx(4, 188, 'far in front: at rest')}`)}`);

/* ENERGY. Arrow widths are megawatts, to one scale; what the warm air carries is the question */
const kw = .5, band = (x1, x2, y, v, cls) => rect(x1, y, x2 - x1, v * kw, cls);
const flow = (id, last, o) => svg(id, 460, 208, `A dashed line around the engine. The fuel brings ${f(T.fuel)} megawatts. All of it leaves with the air.${last === 2 ? ` ${f(A.KE)} megawatts leave as speed, the rest as warmth.` : ''}`, `
  ${at(0, `<rect x="138" y="20" width="152" height="124" rx="10" class="cv"/>${band(20, 196, 52, T.fuel, 'ink')}${tx(4, 42, 'fuel')}${tx(4, 136, `${f(T.fuel)} MW`)}`)}
  ${last === 2 ? `${at(0, `${band(232, 344, 44, A.KE, 'ink2')}${tx(352, 62, `${f(A.KE)} MW`)}${tx(352, 38, 'speed', 'k')}`)}${at(1, `${band(232, 344, 80, T.warm, 'hot')}${tx(352, 98, 'warmth', 'k')}<g class="q">${tx(352, 126, '?', 'mid')}</g><g class="q1">${tx(352, 124, `${f(T.warm, 1)} MW`)}</g>`)}<g class="q1">${tx(230, 194, `all the air: ${f(T.dT, 1)} K warmer`, 'b', 'middle')}</g>`
    : `${at(1, tx(214, 174, 'no shaft, hardly any heat', 'k', 'middle'))}${at(2, `${band(232, 344, 52, T.fuel, 'hot')}${tx(352, 86, 'with')}${tx(352, 112, 'the air')}`)}`}`, o);
P.energy = flow('energy', 1); P.warm = flow('warm', 2, { css: ANS, done: `${f(T.warm, 1)} megawatts warm the air, by ${f(T.dT, 1)} kelvin on average.` });

P.end = svg('end', 460, 190, 'A bucket and an engine, each inside a dashed line. Below: kilograms in are kilograms out. Push is what arrives minus what leaves.', `
  ${at(0, `<g transform="translate(6 0) scale(.72)">${parts.jet(74, 46, 150)}${parts.nozzle(74)}${parts.cup(140, 74, 48)}<rect x="104" y="14" width="96" height="120" rx="10" class="cv"/></g><g transform="translate(214 2) scale(.5)">${side}${vanes}${out(A.TURN, 60)}${arrow(338, 104, 402, 104, 'a')}<rect x="-10" y="28" width="362" height="152" rx="12" class="cv"/></g>`)}
  ${at(1, `${tx(2, 136, 'in = out: kilograms, energy', 'b')}${tx(2, 174, 'push = arrives − leaves', 'b')}`)}`);

/* DO. On the page's own sheet; the pull is a bar with the line at NEED */
const SHEET = [['text', 'fill:var(--s-ink);stroke:var(--surface);font-size:23px'], ['text.k', 'fill:var(--s-ink-2)'], ['.ln', 'stroke:var(--s-ink)'], ['.a', 'stroke:var(--s-ink)'], ['.dash', 'stroke:var(--s-ink-2)'], ['.ink', 'fill:var(--s-ink)'], ['.steel', 'fill:var(--tile);stroke:var(--s-ink)']].map(([x, d]) => `.dpic svg.t5 ${x}{${d}}`).join('');
P.doModel = (deg, ask) => { const v = T.pull(deg), k = 1.1, x0 = 214, w = Math.max(-110, Math.min(v * k, 240)), x9 = x0 + A.NEED * k;
  return svg('do', 460, 286, `ESN 011’s fan air is turned by ${f(deg)} degrees. ${ask ? 'The pull is covered.' : v >= 0 ? `The engine pulls backwards with ${f(v, 1)} kilonewtons.` : `The engine still pushes forwards with ${f(-v, 1)} kilonewtons.`}`, `
  <g transform="translate(20 14)">${side}${vanes}${out(deg, 58)}${arrow(338, 104, 402, 104, 'a')}</g>${tx(4, 24, `turned ${f(deg)}°`)}
  <path d="M${x0} 222V262" class="ln"/><path d="M${x9} 218V266" class="dash"/>${tx(x9 + 6, 282, `${f(A.NEED)} kN`, 'k')}${ask ? tx(x0 + 14, 252, '?', 'mid') : `${rect(Math.min(x0, x0 + w), 230, Math.abs(w), 24, 'ink')}${tx(4, 282, v >= 0 ? `${f(v, 1)} kN back` : `${f(-v, 1)} kN forwards`)}`}`, { css: SHEET }); };
})();
