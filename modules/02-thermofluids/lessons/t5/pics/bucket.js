/* t5 pictures · bucket: two buckets (steps 1, 2), the box (3), the flat bucket (6), the round one (7), a stream turned by an angle (8),
   pressure on an opening (9), the fire-hose nozzle (10). Where the water goes after the hit stays covered until step 6: steps 1 to 3 would
   give their question away. */
(function () {
'use strict';
const T = window.T5, A = T.A, f = window.LP.f, P = window.T5P, { tx, at, arrow, rect, svg, ANS } = P;
const nozzle = (y, x = 2) => `<path d="M${x} ${y - 17}h28l16 8v18l-16 8h-28z" class="steel"/>`, jet = (y, x1, x2) => `<path d="M${x1} ${y}H${x2}" class="water"/>`;
const flat = (x, y, h = 44) => `<rect x="${x}" y="${y - h}" width="11" height="${2 * h}" rx="3" class="steel"/>`, cup = (x, y, h = 44) => `<path d="M${x} ${y - h}C${x + 66} ${y - h} ${x + 66} ${y + h} ${x} ${y + h}L${x} ${y + h - 11}C${x + 48} ${y + h - 13} ${x + 48} ${y - h + 13} ${x} ${y - h + 11}Z" class="steel"/>`;
P.parts = { nozzle, jet, flat, cup };

/* HOOK. Each bucket pushes on a dial without numbers; the two needles are to one scale: a quarter turn and half a turn. */
const guard = (x, y) => [-46, 13].map(d => `<rect x="${x}" y="${y + d}" width="62" height="33" style="fill:var(--stage-raise,var(--tile))"/><rect x="${x}" y="${y + d}" width="62" height="33" fill="url(#t5-hat)" class="ln2" style="fill:url(#t5-hook-hat)"/>`).join('');
const dial = (y, turn) => { const a = (-90 + turn) * Math.PI / 180; return `<circle cx="404" cy="${y}" r="42" class="steel"/><path d="M404 ${y - 41}v10" class="ln"/><circle cx="404" cy="${y}" r="5" class="ink"/>${at(4, `<path d="M404 ${y}L${(404 + 31 * Math.cos(a)).toFixed(1)} ${(y + 31 * Math.sin(a)).toFixed(1)}" class="a" stroke-linecap="round"/>`)}`; };
/* tags for the shared layout check (kit/lesson/test/layout.mjs, L10): data-obj names an object, here each bucket with all it hangs on, and in it its dial; a label says data-by for the object it stands beside */
const by = (o, h) => h.replace('<text ', `<text data-by="${o}" `);
/* the picture's own gentle loop (kit/DESIGN.md §13): light dashes run along the jet. Still, they stand on it */
const RUN = 'svg.t5.t5 .run{fill:none;stroke:var(--ink);stroke-width:3;stroke-linecap:round;stroke-dasharray:9 21;opacity:.6}@media (prefers-reduced-motion:no-preference){svg.t5.t5 .run{animation:t5run .9s linear infinite}}@keyframes t5run{to{stroke-dashoffset:-30}}';
const rig = (y, b, x, turn, name) => `<g data-obj="${name}">${jet(y, 46, 232)}<path d="M52 ${y}H222" class="run"/>${nozzle(y)}${guard(164, y)}${b}<path d="M${x} ${y}H362" class="ln" style="stroke-width:6"/><g data-obj="dial">${dial(y, turn)}</g></g>`;
P.hook = svg('hook', 460, 250, 'Two buckets are held still in front of the same jet of water. One is flat, one is deep and round. Behind each a dial shows the push. The round bucket’s needle turns much further. Covers hide where the water goes.',
  `${at(0, rig(72, flat(228, 72), 239, 90, 'flat') + rig(196, cup(228, 196), 276, 180, 'round'))}${at(1, by('flat', tx(2, 36, 'flat')))}${at(2, by('round', tx(2, 160, 'round')))}${at(4, by('dial', tx(300, 134, 'push', 'k', 'middle')))}`, { css: RUN });

/* BOX. The line; what is inside is covered. */
P.box = svg('box', 460, 250, 'A dashed line runs around a bucket. What happens inside is covered. A jet crosses the line. Three things are counted there: kilograms, push and energy.', `
  ${at(0, `${jet(124, 46, 128)}${nozzle(124)}<rect x="104" y="34" width="176" height="180" rx="10" class="cv"/>${cup(186, 124, 58)}`)}
  ${at(1, `<rect x="126" y="52" width="136" height="144" rx="8" class="steel"/><rect x="126" y="52" width="136" height="144" rx="8" style="fill:url(#t5-box-hat);opacity:.5"/>${tx(194, 137, '?', 'big', 'middle')}`)}
  ${at(3, `${arrow(56, 88, 112, 88, 'a')}${tx(4, 240, 'crosses the line', 'k')}`)}
  ${at(4, [['kilograms', 78], ['push', 130], ['energy', 182]].map(([w, y]) => `<circle cx="308" cy="${y - 7}" r="7" class="ink"/>${tx(326, y, w)}`).join(''))}`);

/* FLAT. All the water leaves to the side. */
P.flat = svg('flat', 460, 208, `A jet of ${f(A.MW_)} kilograms per second at ${f(A.VW)} metres per second hits a flat bucket. The water leaves up and down along it. The push is ${f(T.flat)} newtons.`, `
  ${at(0, `${jet(92, 46, 216)}${nozzle(92)}${flat(222, 92, 62)}<rect x="126" y="14" width="124" height="156" rx="10" class="cv"/>`)}
  ${at(1, `${tx(4, 58, 'ṁV', 'b')}${arrow(52, 66, 116, 66, 'a')}`)}
  ${at(3, `<path d="M212 92V22M212 92V162" class="water" style="stroke-width:9"/>${arrow(212, 26, 212, 3)}${arrow(212, 158, 212, 184)}`)}
  ${at(4, tx(276, 40, 'along the jet: 0', 'k'))}${at(5, `${arrow(262, 92, 326, 92, 'a')}${tx(338, 100, `${f(T.flat)} N`, 'mid')}${tx(4, 200, `${f(A.MW_)} kg/s × ${f(A.VW)} m/s`)}`)}`);

/* ROUND. Straight back; covered until the learner has said it. */
P.round = svg('round', 460, 208, `The same jet hits a round bucket, which sends the water straight back. How large is the push?`, `
  ${at(0, `${jet(92, 46, 236)}${nozzle(92)}<g class="q1"><path d="M232 92C262 92 262 42 226 42H150M232 92C262 92 262 142 226 142H150" class="water" style="stroke-width:9"/>${arrow(152, 42, 96, 42)}${arrow(152, 142, 96, 142)}</g>${cup(222, 92, 64)}<rect x="126" y="14" width="156" height="156" rx="10" class="cv"/>
  <g class="q">${tx(338, 102, '?', 'big')}</g><g class="q1">${arrow(292, 92, 352, 92, 'a')}${tx(364, 100, `${f(T.back)} N`, 'mid')}${tx(4, 200, `${f(T.flat)} − (−${f(T.flat)}) = ${f(T.back)} N`)}</g>`)}`, { css: ANS, done: `The round bucket sends the water straight back. The push is ${f(T.back)} newtons: twice that of the flat one.` });

/* BEND. The arrow that leaves, split along the jet. */
const th = 58 * T.D, L = 124, x0 = 214, y0 = 62, ex = x0 + L * Math.cos(th), ey = y0 + L * Math.sin(th);
P.bend = svg('bend', 460, 208, 'A stream is turned by the angle theta, counted from straight on. It leaves with the same speed V. Its part along the jet is V cosine theta.', `
  ${at(0, `<path d="M46 ${y0}H${x0}L${ex.toFixed(1)} ${ey.toFixed(1)}" class="water"/>${nozzle(y0)}${tx(74, y0 - 20, 'ṁ, V')}`)}
  ${at(1, `<path d="M${x0} ${y0}H${x0 + 168}" class="dash"/>${tx(x0 + 174, y0 + 7, 'straight', 'k')}<path d="M${x0 + 58} ${y0}A58 58 0 0 1 ${(x0 + 58 * Math.cos(th)).toFixed(1)} ${(y0 + 58 * Math.sin(th)).toFixed(1)}" class="ln"/>${tx(x0 + 60, y0 + 42, 'θ', 'mid')}`)}
  ${at(2, `<path d="M${ex.toFixed(1)} ${ey.toFixed(1)}V${y0}" class="dash"/>${arrow(x0, y0 - 24, ex, y0 - 24, 'a')}${tx(x0 + 82, y0 - 22, 'V cos θ')}`)}${at(3, tx(ex + 16, ey - 2, 'still V'))}`);

/* PRESS. Outside air all round; the pressure above it at two openings, always inwards. */
const outs = [[150, 14, 150, 40], [230, 14, 230, 40], [310, 14, 310, 40], [150, 186, 150, 160], [230, 186, 230, 160], [310, 186, 310, 160]];
P.press = svg('press', 460, 208, 'A pipe crosses the dashed line at two openings. The outside air presses from every side and cancels. The pressure above it pushes into the box at both openings.', `
  ${at(0, `<path d="M4 62H456M4 138H456" class="ln"/><rect x="112" y="46" width="236" height="108" rx="10" class="cv"/>`)}
  ${at(1, `${outs.map(a => arrow(...a)).join('')}${tx(456, 200, 'outside air', 'k', 'end')}`)}
  ${at(2, `${[80, 100, 120].map(y => arrow(52, y, 104, y, 'a')).join('')}${tx(6, 108, 'pA', 'b')}`)}${at(3, `${[80, 100, 120].map(y => arrow(408, y, 356, y, 'a')).join('')}${tx(418, 108, 'pA', 'b')}${tx(230, 108, 'the box', 'k', 'middle')}`)}`);

/* HOSE. The nozzle alone; the line cuts the threads. */
P.hose = svg('hose', 460, 208, 'A nozzle is screwed onto a fire hose. Water shoots out of it to the right. The dashed line runs around the nozzle and cuts the threads. Which way is the nozzle pushed?', `
  ${at(0, `<path d="M2 58H128V122H2Z" class="wet" style="opacity:.55"/><path d="M128 58L292 78V102L128 122Z" class="wet" style="opacity:.55"/><path d="M292 90H452" class="water" style="stroke-width:22"/><path d="M2 52H132M2 128H132" class="ln" style="stroke-width:9"/><path d="M114 40L292 72V78L128 60H114ZM114 140L292 108V102L128 120H114Z" class="steel"/><path d="M116 45v13M123 46v13M130 47v13M116 122v13M123 121v13M130 120v13" class="ln2"/><rect x="104" y="26" width="206" height="128" rx="10" class="cv"/>${tx(6, 34, 'hose', 'k')}${tx(206, 20, 'nozzle', 'k', 'middle')}`)}
  ${at(2, `<g class="q">${tx(206, 198, '← ? →', 'mid', 'middle')}</g>`)}<g class="q1">${arrow(30, 90, 96, 90, 'a')}${tx(4, 180, `pA: ${f(T.push1, 1)} N forwards`)}${tx(4, 205, `ṁV: ${f(T.mom, 1)} N back`, 'k')}${tx(456, 192, `${f(T.hold)} N →`, 'mid', 'end')}</g>`, { css: ANS, done: `The pressure pushes the nozzle forwards with ${f(T.push1)} newtons, the change in momentum takes ${f(T.mom)} away. The nozzle is pushed off the hose with ${f(T.hold)} newtons.` });
})();
