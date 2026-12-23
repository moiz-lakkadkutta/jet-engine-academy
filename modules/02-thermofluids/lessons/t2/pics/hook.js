/* t2 pictures · the opening: ESN 011's power at cruise as one stream that splits (steps 1 and 2), and one cup of tea filmed
   forwards and backwards (step 3). */
(function () {
'use strict';
const T = window.T2, f = window.LP.f, P = window.T2P, { tx, at, arrow, rect, svg } = P;

/* BILL. ESN 011 cut open (the kit's JetPics.engineCut, as in c1 and m1) with its power at cruise as streams, S px for each MW, so the
   widths are to scale where they meet the engine. 0: the fuel comes down from the wing and narrows to the burner. 1: the thrust's share pushes
   the engine FORWARD (to the left, as c1 teaches): its arrow starts at the mount that carries the push to the wing, clear of the inlet. 3: the
   rest leaves at the back, to the same scale; then it spreads out, cools and fades, but none of it is gone. The guess (step 2) adds that it can
   never all be work. It moves by its own CSS (the unit home plays it with no voice): soft drops run along each stream and curls of warm air grow;
   each starts and ends at nothing, so its restart is not seen. Reduced motion: the same picture, still.
   data-obj names an object, data-by the label beside it: the player leaves it there, and layout.mjs L10 checks it. */
const J = window.JetPics, g = J.metal, n1 = v => +v.toFixed(1), by = (o, t) => t.replace('<text ', `<text data-by="${o}" `);
const cut = J.engineCut({ p: 't2e', spin: '.7s' });
/* one drop: P its path as five points, i of n (its place in the loop), rx, ry its size; still: at the point it has reached at 0 s */
const drop = (c, P, i, n, rx, ry) => { const q = (i + .5) / n, u = q * 4, a = Math.min(3, Math.floor(u)), m = [0, 1].map(d => P[a][d] + (P[a + 1][d] - P[a][d]) * (u - a)), t = ([x, y]) => `translate(${n1(x)}px,${n1(y)}px)`, w = n1(rx), h = n1(ry);
  return `<${c === 'f1' ? `path d="M0 ${-h}C${n1(w * .4)} ${n1(-h * .3)} ${w} ${n1(h * .1)} ${w} ${n1(h * .5)}A${w} ${w} 0 0 1 ${-w} ${n1(h * .5)}C${-w} ${n1(h * .1)} ${n1(-w * .4)} ${n1(-h * .3)} 0 ${-h}Z"` : `ellipse rx="${w}" ry="${h}"`} class="dr ${c}" style="${P.map((v, z) => `--p${z}:${t(v)}`).join(';')};--s:${t(m)};--q:${-n1(q * 100) / 100}"/>`; };
/* o: k the engine's scale, x, y its fan face on the axis; S; end: where the warm air ends; ay: the thrust arrow's middle; tip, tail: its ends; lean: how far aft the
   fuel starts; spread: how much wider the warm air gets, on each side */
const scene = o => { const { k, x, y, S, end, ay, tip, tail, lean, spread } = o, hF = T.fuel * S, hT = T.thrust * S, hR = T.rest * S, X = v => n1(x + v * k), xf = x + 158 * k, yn = y - 97 * k, yb = y - 27 * k, xo = x + 236 * k, L = end - xo, b = hT * 1.05, wr = 9 * k;
  const engine = `translate(${x} ${y}) scale(${k})`, mid = t => [xf + lean * (1 - 3 * t * t + 2 * t * t * t), yn * (1.5 * t * (1 - t) + t * t * t)];   // the middle of the fuel's stream, from the top (t = 0) to the nacelle
  const side = s => `C${n1(xf + lean + s * hF / 2)} ${n1(yn * .5)} ${n1(xf + s * hF / 2)} ${n1(yn * .5)} ${n1(xf + s * hF / 2)} ${n1(yn)}`;
  const fuel = `M${n1(xf + lean - hF / 2)} 0${side(-1)}C${n1(xf - hF / 2)} ${n1(yn + 30 * k)} ${n1(xf - wr)} ${n1(yb - 34 * k)} ${n1(xf - wr)} ${n1(yb)}H${n1(xf + wr)}C${n1(xf + wr)} ${n1(yb - 34 * k)} ${n1(xf + hF / 2)} ${n1(yn + 30 * k)} ${n1(xf + hF / 2)} ${n1(yn)}C${n1(xf + hF / 2)} ${n1(yn * .5)} ${n1(xf + lean + hF / 2)} ${n1(yn * .5)} ${n1(xf + lean + hF / 2)} 0Z`;
  const edge = s => [`${n1(xo + L * .4)} ${n1(y + s * hR / 2)}`, `${n1(xo + L * .5)} ${n1(y + s * (hR / 2 + spread))}`, `${end} ${n1(y + s * (hR / 2 + spread))}`];
  const rest = `M${n1(xo)} ${n1(y - hR / 2)}C${edge(-1).join(' ')}V${n1(y + hR / 2 + spread)}C${edge(1).reverse().slice(1).join(' ')} ${n1(xo)} ${n1(y + hR / 2)}Z`;
  const wide = t => hR / 2 + spread * t * t * (3 - 2 * t), far = (q, t) => [xo + L * t, y + q * wide(t)], T5 = [0, .25, .5, .75, 1];
  const curl = (q, i) => { const a = far(q, .28), z = far(q * .95, .86), t = [.12, .5, .85, .3, .68][i], m = a.map((v, d) => v + (z[d] - v) * t); return `<g class="cu" style="--a:translate(${n1(a[0])}px,${n1(a[1])}px) scale(${n1(k * .5)});--z:translate(${n1(z[0])}px,${n1(z[1])}px) scale(${n1(k * 1.6)});--s:translate(${n1(m[0])}px,${n1(m[1])}px) scale(${n1(k * (.6 + .9 * t))});--o:${n1(.9 - .6 * t)};animation-delay:${n1(-1.3 * i)}s"><path d="M-14 4Q-6 9 2 5T8-5T-1-9T-5-2T1 1"/></g>`; };
  return {
    fuel: `<path d="${fuel}" class="fuel" data-obj="fuel" filter="url(#t2-so)"/>${[-.3, .12, .34, -.12, .24, -.34, 0, .3].map((q, i) => drop('f1', [...[.08, .38, .7, 1].map(t => { const m = mid(t); return [m[0] + q * hF, m[1]]; }), [xf, yb - 12 * k]], i, 8, 3.6 * k + 1, 9.5 * k + 1.5)).join('')}`,
    wall: `<g transform="${engine}">${cut.wall}</g>`, core: `<g transform="${engine}" data-obj="engine">${cut.core}${cut.front}</g>`,
    thrust: `<path d="M${n1(tail - 16 * k)} ${n1(yn + 5 * k)}L${n1(tail - 5 * k)} ${n1(ay - hT / 2 - 3 * k)}H${n1(tail + 9 * k)}L${n1(tail + 13 * k)} ${n1(yn + 5 * k)}Z" fill="url(#t2-mo)"/><path d="M${tail} ${n1(ay - hT / 2)}H${n1(tip + b)}V${n1(ay - hT * .82)}L${tip} ${ay}L${n1(tip + b)} ${n1(ay + hT * .82)}V${n1(ay + hT / 2)}H${tail}Z" style="fill:${g(74)}" class="push" data-obj="thrust"/>${[0, 0].map((q, i) => drop('f2', T5.map(t => [tail - 20 * k + (tip + b * .75 + 20 * k - tail) * t, ay + q * hT]), i, 2, 20 * k, hT * .46)).join('')}`,
    rest: `<path d="${rest}" fill="url(#t2-wa)" class="rest" data-obj="rest"/>${[-.6, .5, -.1, .7, -.4, .25].map((q, i) => drop('f3', T5.map(t => far(q, .05 + .8 * t)), i, 6, 13 * k + 1, 2.4 * k + .6)).join('')}${[-.6, .55, 0, -.25, .3].map(curl).join('')}`,
    defs: `<filter id="t2-so" x="-10%" y="-5%" width="120%" height="110%"><feGaussianBlur stdDeviation="${n1(1.2 * k)}"/></filter><linearGradient id="t2-ff" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--tri-2,var(--ink-2))" stop-opacity="0"/><stop offset=".25" stop-color="var(--tri-2,var(--ink-2))" stop-opacity=".3"/><stop offset=".8" stop-color="var(--tri-2,var(--ink-2))" stop-opacity=".36"/><stop offset="1" stop-color="var(--temp-6)" stop-opacity=".8"/></linearGradient><linearGradient id="t2-mo" x1="0" x2="1"><stop offset="0" stop-color="${g(66)}"/><stop offset="1" stop-color="${g(26)}"/></linearGradient>
<linearGradient id="t2-wa" gradientUnits="userSpaceOnUse" x1="${n1(xo)}" x2="${end}" y1="0" y2="0"><stop offset="0" stop-color="var(--temp-4)" stop-opacity=".9"/><stop offset=".45" stop-color="var(--temp-3)" stop-opacity=".55"/><stop offset="1" stop-color="var(--temp-3)" stop-opacity="0"/></linearGradient>${[['li', 'var(--tri-1,var(--ink))'], ['wm', 'var(--temp-6)']].map(([n, c]) => `<radialGradient id="t2-${n}"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}` }; };
const BCSS = `${cut.css}.fuel{fill:url(#t2-ff)}.f1{fill:var(--tri-1,var(--ink));--d:2.6s}.f2{fill:url(#t2-li);--d:1.5s}.f3{fill:url(#t2-wm);--d:4.8s}
  .dr{animation:t2drop var(--d) linear infinite;animation-delay:calc(var(--q)*var(--d))}@keyframes t2drop{0%{transform:var(--p0);opacity:0}15%{opacity:1}25%{transform:var(--p1)}50%{transform:var(--p2)}75%{transform:var(--p3)}85%{opacity:1}100%{transform:var(--p4);opacity:0}}
  .cu{fill:none;stroke:var(--temp-3);stroke-width:3;stroke-linecap:round;animation:t2curl 6.5s linear infinite}@keyframes t2curl{0%{transform:var(--a);opacity:0}15%{opacity:.95}100%{transform:var(--z);opacity:0}}
  html.rm svg.t2 :is(.dr,.cu,.t2eb){animation:none}html.rm svg.t2 .dr{transform:var(--s)}html.rm svg.t2 .cu{transform:var(--s);opacity:var(--o)}@media (prefers-reduced-motion:reduce){svg.t2 :is(.dr,.cu,.t2eb){animation:none}svg.t2 .dr{transform:var(--s)}svg.t2 .cu{transform:var(--s);opacity:var(--o)}}`;
const W = scene({ k: .86, x: 58, y: 200, S: 3, end: 418, ay: 82, tip: 4, tail: 106, lean: 24, spread: 34 });
const bill = (z, L) => `${z.wall}${at(3, z.rest)}${z.core}${at(1, z.thrust)}${at(0, z.fuel + L.fuel)}${L.engine}${at(1, L.thrust)}${at(3, L.rest)}`;
const two = (o, x, y, a, b, end = '', q = '') => `${q ? `<g class="q">${by(o, tx(x, y, a, 'k', end))}</g><g class="q1">${by(o, tx(x, y, q, 'b', end))}</g>` : by(o, tx(x, y, a, 'k', end))}${by(o, tx(x, y + 29, b, 'mid', end))}`;
const words = (F, E, H, R) => ({ fuel: two('fuel', ...F, 'fuel', `${f(T.fuel, 1)} MW`), engine: by('engine', tx(...E, 'engine', 'k', 'middle')), thrust: two('thrust', ...H.slice(0, 2), 'thrust', `${f(T.thrust, 1)} MW`, H[2]), rest: two('rest', ...R.slice(0, 2), 'still exists', `${f(T.rest)} MW`, R[2], 'never all work') });
P.bill = svg(420, 340, `ESN 011 cut open at cruise, with its power drawn as streams. Fuel worth ${f(T.fuel, 1)} megawatts goes into the engine. ${f(T.thrust, 1)} megawatts push the engine forward, as thrust. The other ${f(T.rest)} megawatts still exist, in the air behind.`,
  bill(W, words([266, 26], [120, 314], [4, 22], [266, 302])), { defs: cut.defs + W.defs, css: BCSS + P.ANS, done: `ESN 011’s power at cruise. The other ${f(T.rest)} megawatts still exist, but heat can never all become work.` });

/* the same on a phone's short, wide stage: the labels stand above the streams, so that the engine gets the width */
{ const N = scene({ k: .62, x: 135, y: 109, S: 2.35, end: 503, ay: 22, tip: 97, tail: 170, lean: 6, spread: 25 });
P.billNarrow = P.flat(P.bill, 504, 172, bill(N, words([276, 18], [52, 146], [90, 20, 'end'], [504, 18, 'end']))).replace(W.defs, N.defs).replace(/\bt2e(?=[a-z]{2}\b|b\b)/g, 't2n').replace(/\bt2-(so|ff|mo|wa|li|wm)\b/g, 't2-$1n'); }   // its own ids: a page can hold both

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
