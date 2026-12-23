/* t2 pictures · the opening: ESN 011's power at cruise as one stream that splits (steps 1 and 2), and one cup of tea filmed
   forwards and backwards (step 3). */
(function () {
'use strict';
const T = window.T2, f = window.LP.f, P = window.T2P, { tx, at, arrow, rect, svg } = P;

/* BILL. ESN 011 cut open (the kit's JetPics.engineCut, as in c1 and m1) with its power at cruise as streams, S px for each MW, so the
   widths are to scale. 0: the fuel's stream comes down from the wing and goes in at the combustor. 1: the thrust's share leaves,
   straight and fast. 3: the rest leaves too, to the same scale at the engine; then it spreads out, cools and fades, but none of it is
   gone. The guess (step 2) adds that it can never all be work.
   It moves by its own CSS (the unit home plays it with no voice): dashes run along each stream, and each loop shifts them by exactly one
   dash and gap, so it has no jump; the curls of warm air grow from nothing and fade to nothing. Reduced motion: the same picture, still.
   data-obj names an object, data-by the label beside it: the player leaves it there, and layout.mjs L10 checks it. */
const J = window.JetPics, g = J.metal, n1 = v => +v.toFixed(1), by = (o, t) => t.replace('<text ', `<text data-by="${o}" `);
const run = (d, cls) => `<path d="${d}" class="fl ${cls}"/>`;
const cut = J.engineCut({ p: 't2e', spin: '.7s' });
/* o: k the engine's scale, x, y its fan face on the axis; S; top: where the fuel's stream starts; end: where the streams end */
const scene = o => { const { k, x, y, S, top, end } = o, hF = T.fuel * S, hT = T.thrust * S, hR = T.rest * S, X = v => n1(x + v * k), gap = 5 * k + 3, y0 = y - (hF + gap) / 2, y1 = y0 + hT + gap, xf = x + 104 * k, xo = x + 212 * k, xs = x + 292 * k, b = o.head;
  const engine = `translate(${x} ${y}) scale(${k})`, wave = (L, yy, h) => { let d = `M${n1(xo)} ${n1(yy)}`; const w = L / 6; for (let i = 0; i < 6; i++) d += `q${n1(w / 2)} ${n1((i % 2 ? 1 : -1) * h * (1 + i * .25))} ${n1(w)} 0`; return d; };
  const L = end - xo, wid = hR * o.spread, plume = `M${n1(xo)} ${n1(y1)}H${n1(xs)}C${n1(xs + L * .3)} ${n1(y1)} ${n1(end - L * .3)} ${n1(y1 - wid * .25)} ${n1(end)} ${n1(y1 - wid * .25)}V${n1(y1 + hR + wid)}C${n1(end - L * .3)} ${n1(y1 + hR + wid)} ${n1(xs + L * .3)} ${n1(y1 + hR)} ${n1(xs)} ${n1(y1 + hR)}H${n1(xo)}Z`;
  const curl = (i, t) => `<g class="cu" style="--x:${n1((end - xs) * .78)}px;--y:${n1([-.1, .35, .15, .5, .02][i] * wid)}px;animation-delay:${-n1(i * 1.3)}s;--s:translate(${n1((end - xs) * .78 * t)}px,${n1([-.1, .35, .15, .5, .02][i] * wid * t)}px) scale(${n1(.5 + 1.1 * t)});--o:${n1(.95 - .75 * t)}"><path transform="translate(${n1(xs + 4 * k)} ${n1(y1 + hR * [.3, .72, .5, .8, .2][i])}) scale(${n1(k * 1.1)})" d="M-14 4Q-6 9 2 5T8-5T-1-9T-5-2T1 1"/></g>`;
  return {
    fuel: `<rect x="${n1(xf - hF / 2)}" y="${top}" width="${n1(hF)}" height="${n1(y - 78 * k - top)}" fill="url(#t2-fu)" class="fuel" data-obj="fuel"/><rect x="${n1(xf - hF / 2 - 1)}" y="${top - 1}" width="${n1(hF + 2)}" height="${n1(34 * k + 9)}" fill="url(#t2-ft)"/>${[0.2, 0.5, 0.8].map((q, i) => run(`M${n1(xf - hF / 2 + hF * q)} ${n1(top + 26 * k + 6 + 7 * (i % 2))}V${n1(y - 86 * k)}`, 'f1')).join('')}`,
    wall: `<g transform="${engine}">${cut.wall}</g>`, core: `<g transform="${engine}" data-obj="engine">${cut.core}${cut.front}</g>`,
    thrust: `<path d="M${n1(xo)} ${n1(y0)}H${n1(end - b)}V${n1(y0 - b * .28)}L${end} ${n1(y0 + hT / 2)}L${n1(end - b)} ${n1(y0 + hT + b * .28)}V${n1(y0 + hT)}H${n1(xo)}Z" style="fill:url(#t2-th)" class="ink" data-obj="thrust"/>${[0.3, 0.7].map(q => run(`M${n1(xo + 40 * k)} ${n1(y0 + hT * q)}H${n1(end - b - 2)}`, 'f2')).join('')}`,
    rest: `<path d="${plume}" fill="url(#t2-wa)" class="rest" data-obj="rest"/><g mask="url(#t2-fade)">${[0.2, 0.5, 0.8].map(q => run(wave(L, y1 + hR * q, hR * .13), 'f3')).join('')}</g>${[.1, .3, .52, .74, .95].map((t, i) => curl(i, t)).join('')}`,
    defs: `<linearGradient id="t2-fu" x1="0" x2="1"><stop offset="0" stop-color="${g(48)}"/><stop offset=".22" stop-color="${g(92)}"/><stop offset=".5" stop-color="${g(70)}"/><stop offset="1" stop-color="${g(34)}"/></linearGradient><linearGradient id="t2-ft" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${g(0)}"/><stop offset="1" stop-color="${g(0)}" stop-opacity="0"/></linearGradient><linearGradient id="t2-th" gradientUnits="userSpaceOnUse" x1="${n1(xo)}" x2="${end}" y1="0" y2="0"><stop offset="0" stop-color="${g(80)}" stop-opacity="0"/><stop offset=".22" stop-color="${g(84)}"/><stop offset="1" stop-color="${g(100)}"/></linearGradient>
<linearGradient id="t2-wa" gradientUnits="userSpaceOnUse" x1="${n1(xo)}" x2="${end}" y1="0" y2="0"><stop offset="0" stop-color="var(--temp-4)" stop-opacity="0"/><stop offset=".2" stop-color="var(--temp-4)" stop-opacity=".85"/><stop offset=".5" stop-color="var(--temp-3)" stop-opacity=".55"/><stop offset="1" stop-color="var(--temp-3)" stop-opacity="0"/></linearGradient>
<linearGradient id="t2-fg" gradientUnits="userSpaceOnUse" x1="${n1(xs)}" x2="${end}" y1="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".9" stop-color="#000"/></linearGradient><mask id="t2-fade" maskUnits="userSpaceOnUse" x="${n1(xo)}" y="0" width="${n1(L + 20)}" height="400"><rect x="${n1(xo)}" width="${n1(L + 20)}" height="400" fill="url(#t2-fg)"/></mask>` }; };
const BCSS = `${cut.css}.fl{fill:none;stroke-linecap:round}.f1,.f2{stroke:var(--stage,var(--surface));stroke-width:4;opacity:.72}.f1{stroke-dasharray:14 22;animation:t2flow1 1.8s linear infinite}.f2{stroke-dasharray:26 18;animation:t2flow2 1.1s linear infinite}
  .f3{stroke:var(--temp-6);opacity:.6;stroke-width:3;stroke-dasharray:30 14;animation:t2flow2 4.4s linear infinite}
  .cu{fill:none;stroke:var(--temp-3);stroke-width:3;stroke-linecap:round;transform-box:fill-box;transform-origin:0 50%;animation:t2curl 6.5s linear infinite}
  @keyframes t2curl{0%{transform:scale(.5);opacity:0}14%{opacity:.95}100%{transform:translate(var(--x),var(--y)) scale(1.6);opacity:0}}
  @keyframes t2flow1{to{stroke-dashoffset:-36px}}@keyframes t2flow2{to{stroke-dashoffset:-44px}}
  html.rm svg.t2 :is(.fl,.cu,.t2eb){animation:none}html.rm svg.t2 .cu{transform:var(--s);opacity:var(--o)}@media (prefers-reduced-motion:reduce){svg.t2 :is(.fl,.cu,.t2eb){animation:none}svg.t2 .cu{transform:var(--s);opacity:var(--o)}}`;
const W = scene({ k: .8, x: 56, y: 206, S: 3, top: 0, end: 456, head: 34, spread: .42 });
const bill = (z, L) => `${at(0, z.fuel + L.fuel)}${z.wall}${at(3, z.rest)}${at(1, z.thrust)}${z.core}${L.engine}${at(1, L.thrust)}${at(3, L.rest)}`;
const two = (o, x, y, a, b, end = '', q = '') => `${q ? `<g class="q">${by(o, tx(x, y, a, 'k', end))}</g><g class="q1">${by(o, tx(x, y, q, 'b', end))}</g>` : by(o, tx(x, y, a, 'k', end))}${by(o, tx(x, y + 29, b, 'mid', end))}`;
const words = (F, E, H, R) => ({ fuel: two('fuel', ...F.slice(0, 2), 'fuel', `${f(T.fuel, 1)} MW`, F[2]), engine: by('engine', tx(...E, 'engine', 'k', 'middle')), thrust: two('thrust', ...H, 'thrust', `${f(T.thrust, 1)} MW`), rest: two('rest', ...R, 'still exists', `${f(T.rest)} MW`, '', 'never all work') });
P.bill = svg(460, 336, `ESN 011 cut open at cruise, with its power drawn as streams. Fuel worth ${f(T.fuel, 1)} megawatts goes into the engine. ${f(T.thrust, 1)} megawatts come out as thrust. The other ${f(T.rest)} megawatts still exist, in the air behind.`,
  bill(W, words([192, 40], [120, 312], [300, 118], [300, 300])), { defs: cut.defs + W.defs, css: BCSS + P.ANS, done: `ESN 011’s power at cruise. The other ${f(T.rest)} megawatts still exist, but heat can never all become work.` });

/* the same on a phone's short, wide stage */
{ const N = scene({ k: .43, x: 62, y: 98, S: 1.9, top: 0, end: 342, head: 22, spread: .3 });
P.billNarrow = P.flat(P.bill, 500, 168, bill(N, words([143, 20], [96, 163], [352, 40], [352, 108]))).replace(W.defs, N.defs).replace(/\bt2e(?=[a-z]{2}\b|b\b)/g, 't2n').replace(/\bt2-(fu|ft|th|wa|fg|fade)\b/g, 't2-$1n'); }   // its own ids: a page can hold both

/* FILM. One cup of tea cools; the same animation runs backwards beside it (animation-direction: reverse), so the two films are the
   same film. 0: the hot cup. 1: its steam goes and the heat moves out. 2: the film backwards. 4: the energy adds up in both.
   5: only one is real. At the restart each cup fades out and in, like a film that starts again, so the first film never shows a cold cup
   turning hot. Reduced motion: two still cups, the arrows show which way the heat goes. */
const FILM = (() => {
  const cup = (x, back) => { const c = back ? ' tb' : '', out = [[x + 34, 118, x + 10, 118], [x + 156, 118, x + 180, 118]];
    return `${rect(x, 36, 190, 126, 'box')}<g class="tw"><g class="ts${c}">${[0, 1, 2].map(i => `<path d="M${x + 70 + i * 24} 84q-10 -9 0 -17t0 -17" class="ln2"/>`).join('')}</g><path d="M${x + 48} 94h84v34q0 26 -26 26h-32q-26 0 -26 -26z" class="ln"/><path d="M${x + 132} 102q20 0 20 14t-22 14" class="ln"/><g class="th${c}">${out.map(([a, y, b, z]) => back ? arrow(b, z, a, y, 'ln2') : arrow(a, y, b, z, 'ln2')).join('')}</g></g>`; };
  const mark = x => `<path d="M${x} 10v16l-13 -8zM${x + 15} 10v16l-13 -8z" fill="currentColor"/>`, small = (x, back) => `<g transform="translate(${x} 5) scale(.72)">${cup(0, back)}</g>`;
  return { wide: `${at(0, tx(4, 24, 'forwards', 'k') + cup(4))}${at(2, mark(271) + tx(294, 24, 'backwards', 'k') + cup(256, true))}
    ${at(4, tx(4, 195, 'energy: ✓') + tx(256, 195, 'energy: ✓'))}${at(5, tx(4, 236, 'real', 'mid') + tx(256, 236, 'never', 'mid'))}`,
    flat: `${at(0, tx(2, 22, 'forwards', 'k') + small(2))}${at(2, mark(266) + tx(290, 22, 'backwards', 'k') + small(252, true))}
    ${at(4, tx(148, 72, 'energy: ✓') + tx(398, 72, 'energy: ✓'))}${at(5, tx(148, 104, 'real', 'mid') + tx(398, 104, 'never', 'mid'))}` };
})();
P.film = svg(460, 250, 'Two films of a cup of tea. Forwards: a steaming cup cools as its heat spreads into the room. Backwards: the same film in reverse, so a cold cup heats itself from the room. The energy adds up in both films, but only the first ever happens.', FILM.wide, { css: `.tw{animation:t2cut 6s linear infinite}@keyframes t2cut{0%,100%{opacity:0}3.5%,96.5%{opacity:1}}.ts{animation:t2cool 6s linear infinite}.th{animation:t2heat 6s linear infinite}.tb{animation-direction:reverse}
  @keyframes t2cool{0%,12%{opacity:1}70%,100%{opacity:0}}@keyframes t2heat{0%,8%{opacity:0}25%,55%{opacity:1}75%,100%{opacity:0}}html.rm :is(.tw,.ts,.th){animation:none}@media (prefers-reduced-motion:reduce){.tw,.ts,.th{animation:none}}` });
P.filmNarrow = P.flat(P.film, 498, 126, FILM.flat);
})();
