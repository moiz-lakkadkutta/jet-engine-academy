/* t2 pictures · the opening: ESN 011's power at cruise as one stream that splits (steps 1 and 2), and one cup of tea filmed
   forwards and backwards (step 3). */
(function () {
'use strict';
const T = window.T2, f = window.LP.f, P = window.T2P, { tx, at, arrow, rect, svg } = P;

/* BILL. One stream, 4 px for each MW, so the widths are to scale. 0: fuel power flows into the engine. 1: the thrust's
   share leaves. 3: the rest leaves too, as warm, stirred air. The guess (step 2) adds that it can never all be work.
   It moves by its own CSS (the unit home plays it with no voice): dashes run along each stream, fast and straight in the fuel
   and the thrust, slow and winding in the warm air. Each loop shifts its dashes by exactly one dash and gap, so it has no
   jump; nothing leaves its band, so the widths stay to scale. Reduced motion: the same dashes, still. */
const run = (d, cls) => `<path d="${d}" class="fl ${cls}"/>`;
const by = (o, t) => t.replace('<text ', `<text data-by="${o}" `);   // the label stands beside this object: the player leaves it there, and layout.mjs L10 checks it
const S = 4, hF = T.fuel * S, hT = T.thrust * S, y0 = 62;
P.bill = svg(460, 250, `ESN 011’s power at cruise, drawn as a stream. Fuel worth ${f(T.fuel, 1)} megawatts goes into the engine. ${f(T.thrust, 1)} megawatts come out as thrust. The other ${f(T.rest)} megawatts still exist, in the air behind.`, `
  ${at(0, `${rect(0, y0, 150, hF, 'ink2', ' data-obj="fuel"')}${[0.2, 0.5, 0.8].map((k, i) => run(`M${6 + 9 * (i % 2)} ${(y0 + hF * k).toFixed(1)}H144`, 'f1')).join('')}${by('fuel', tx(0, 18, 'fuel', 'k'))}${by('fuel', tx(0, 47, `${f(T.fuel, 1)} MW`, 'mid'))}`)}
  <path d="M150 ${y0 - 14}h70q22 4 30 14v${(hF + 16).toFixed(1)}q-8 10 -30 14h-70z" class="box" data-obj="engine"/>${by('engine', tx(196, 226, 'engine', 'k', 'middle'))}
  ${at(1, `<path d="M250 ${y0}H416V${y0 - 9}L452 ${(y0 + hT / 2).toFixed(1)}L416 ${(y0 + hT + 9).toFixed(1)}V${(y0 + hT).toFixed(1)}H250Z" class="ink" data-obj="thrust"/>${[0.3, 0.7].map(k => run(`M256 ${(y0 + hT * k).toFixed(1)}H414`, 'f2')).join('')}${by('thrust', tx(294, 18, 'thrust', 'k'))}${by('thrust', tx(294, 47, `${f(T.thrust, 1)} MW`, 'mid'))}`)}
  ${at(3, `<path d="M250 ${(y0 + hT + 16).toFixed(1)}H452V${(y0 + hF + 16).toFixed(1)}H250Z" class="rest" data-obj="rest"/>${[0.2, 0.5, 0.8].map((k, i) => run(`M${258 + 8 * (i % 2)} ${(y0 + hT + 16 + (hF - hT) * k).toFixed(1)}q11 -17 22 0${'t22 0'.repeat(7)}`, 'f3')).join('')}<g class="q">${by('rest', tx(294, 212, 'still exists', 'k'))}</g><g class="q1">${by('rest', tx(294, 212, 'never all work', 'b'))}</g>${by('rest', tx(294, 240, `${f(T.rest)} MW`, 'mid'))}`)}`,
  { css: `.rest{fill:var(--stage-raise,var(--tile));stroke:var(--tri-2,var(--ink-2));stroke-width:2}.fl{fill:none;stroke-linecap:round}
  .f1,.f2{stroke:var(--stage,var(--surface));stroke-width:4}.f1{stroke-dasharray:14 22;animation:t2flow1 1.8s linear infinite}.f2{stroke-dasharray:26 18;animation:t2flow2 1.4s linear infinite}
  .f3{stroke:var(--tri-1,var(--ink));stroke-width:3;stroke-dasharray:30 14;animation:t2flow2 4.4s linear infinite}
  @keyframes t2flow1{to{stroke-dashoffset:-36px}}@keyframes t2flow2{to{stroke-dashoffset:-44px}}html.rm .fl{animation:none}@media (prefers-reduced-motion:reduce){.fl{animation:none}}` + P.ANS, done: `ESN 011’s power at cruise. The other ${f(T.rest)} megawatts still exist, but heat can never all become work.` });

{ const S = 3.4, hF = T.fuel * S, hT = T.thrust * S, y0 = 28, y1 = y0 + hT + 14;   // widths to scale here too
P.billNarrow = P.flat(P.bill, 500, 168, `
  ${at(0, `${rect(112, y0, 100, hF, 'ink2', ' data-obj="fuel"')}${[0.2, 0.5, 0.8].map((k, i) => run(`M${118 + 9 * (i % 2)} ${(y0 + hF * k).toFixed(1)}H206`, 'f1')).join('')}${by('fuel', tx(104, 66, 'fuel', 'k', 'end'))}${by('fuel', tx(104, 95, `${f(T.fuel, 1)} MW`, 'mid', 'end'))}`)}
  <path d="M212 ${y0 - 10}h48q16 4 22 10v${(hF + 14).toFixed(1)}q-6 8 -22 10h-48z" class="box" data-obj="engine"/>${by('engine', tx(246, 164, 'engine', 'k', 'middle'))}
  ${at(1, `<path d="M282 ${y0}H318V${y0 - 7}L342 ${(y0 + hT / 2).toFixed(1)}L318 ${(y0 + hT + 7).toFixed(1)}V${(y0 + hT).toFixed(1)}H282Z" class="ink" data-obj="thrust"/>${[0.3, 0.7].map(k => run(`M288 ${(y0 + hT * k).toFixed(1)}H320`, 'f2')).join('')}${by('thrust', tx(352, 34, 'thrust', 'k'))}${by('thrust', tx(352, 63, `${f(T.thrust, 1)} MW`, 'mid'))}`)}
  ${at(3, `<path d="M282 ${y1.toFixed(1)}H342V${(y1 + hF - hT).toFixed(1)}H282Z" class="rest" data-obj="rest"/>${[0.22, 0.5, 0.78].map((k, i) => run(`M${287 + 4 * (i % 2)} ${(y1 + (hF - hT) * k + 3).toFixed(1)}q6 -11 12 0t12 0t12 0t12 0`, 'f3')).join('')}<g class="q">${by('rest', tx(352, 102, 'still exists', 'k'))}</g><g class="q1">${by('rest', tx(352, 102, 'never all work', 'b'))}</g>${by('rest', tx(352, 131, `${f(T.rest)} MW`, 'mid'))}`)}`); }

/* FILM. One cup of tea cools; the same animation runs backwards beside it (animation-direction: reverse), so the two films are the
   same film. 0: the hot cup. 1: its steam goes and the heat moves out. 2: the film backwards. 4: the energy adds up in both.
   5: only one is real. Reduced motion: two still cups, the arrows show which way the heat goes. */
const FILM = (() => {
  const cup = (x, back) => { const c = back ? ' tb' : '', out = [[x + 34, 118, x + 10, 118], [x + 156, 118, x + 180, 118]];
    return `${rect(x, 36, 190, 126, 'box')}<g class="ts${c}">${[0, 1, 2].map(i => `<path d="M${x + 70 + i * 24} 84q-10 -9 0 -17t0 -17" class="ln2"/>`).join('')}</g><path d="M${x + 48} 94h84v34q0 26 -26 26h-32q-26 0 -26 -26z" class="ln"/><path d="M${x + 132} 102q20 0 20 14t-22 14" class="ln"/><g class="th${c}">${out.map(([a, y, b, z]) => back ? arrow(b, z, a, y, 'ln2') : arrow(a, y, b, z, 'ln2')).join('')}</g>`; };
  const mark = x => `<path d="M${x} 10v16l-13 -8zM${x + 15} 10v16l-13 -8z" fill="currentColor"/>`, small = (x, back) => `<g transform="translate(${x} 5) scale(.72)">${cup(0, back)}</g>`;
  return { wide: `${at(0, tx(4, 24, 'forwards', 'k') + cup(4))}${at(2, mark(271) + tx(294, 24, 'backwards', 'k') + cup(256, true))}
    ${at(4, tx(4, 195, 'energy: ✓') + tx(256, 195, 'energy: ✓'))}${at(5, tx(4, 236, 'real', 'mid') + tx(256, 236, 'never', 'mid'))}`,
    flat: `${at(0, tx(2, 22, 'forwards', 'k') + small(2))}${at(2, mark(266) + tx(290, 22, 'backwards', 'k') + small(252, true))}
    ${at(4, tx(148, 72, 'energy: ✓') + tx(398, 72, 'energy: ✓'))}${at(5, tx(148, 104, 'real', 'mid') + tx(398, 104, 'never', 'mid'))}` };
})();
P.film = svg(460, 250, 'Two films of a cup of tea. Forwards: a steaming cup cools as its heat spreads into the room. Backwards: the same film in reverse, so a cold cup heats itself from the room. The energy adds up in both films, but only the first ever happens.', FILM.wide, { css: `.ts{animation:t2cool 6s linear infinite}.th{animation:t2heat 6s linear infinite}.tb{animation-direction:reverse}
  @keyframes t2cool{0%,12%{opacity:1}70%,100%{opacity:0}}@keyframes t2heat{0%,8%{opacity:0}25%,55%{opacity:1}75%,100%{opacity:0}}html.rm .ts,html.rm .th{animation:none}@media (prefers-reduced-motion:reduce){.ts,.th{animation:none}}` });
P.filmNarrow = P.flat(P.film, 498, 126, FILM.flat);
})();
