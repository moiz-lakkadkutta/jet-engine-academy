/* t2 pictures · the opening: ESN 011's power at cruise as one stream that splits (steps 1 and 2), and the cup of tea filmed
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
  ${at(0, `${rect(0, y0, 150, hF, 'ink2', ' data-obj="fuel"')}${[0.2, 0.5, 0.8].map((k, i) => run(`M${6 + 9 * (i % 2)} ${(y0 + hF * k).toFixed(1)}H144`, 'f1')).join('')}${by('fuel', tx(0, 20, 'fuel', 'k'))}${by('fuel', tx(0, 47, `${f(T.fuel, 1)} MW`, 'mid'))}`)}
  <path d="M150 ${y0 - 14}h70q22 4 30 14v${(hF + 16).toFixed(1)}q-8 10 -30 14h-70z" class="box" data-obj="engine"/>${by('engine', tx(196, 226, 'engine', 'k', 'middle'))}
  ${at(1, `<path d="M250 ${y0}H416V${y0 - 9}L452 ${(y0 + hT / 2).toFixed(1)}L416 ${(y0 + hT + 9).toFixed(1)}V${(y0 + hT).toFixed(1)}H250Z" class="ink" data-obj="thrust"/>${[0.3, 0.7].map(k => run(`M256 ${(y0 + hT * k).toFixed(1)}H414`, 'f2')).join('')}${by('thrust', tx(260, 20, 'thrust', 'k'))}${by('thrust', tx(260, 47, `${f(T.thrust, 1)} MW`, 'mid'))}`)}
  ${at(3, `<path d="M250 ${(y0 + hT + 16).toFixed(1)}H452V${(y0 + hF + 16).toFixed(1)}H250Z" class="rest" data-obj="rest"/>${[0.2, 0.5, 0.8].map((k, i) => run(`M${258 + 8 * (i % 2)} ${(y0 + hT + 16 + (hF - hT) * k).toFixed(1)}q11 -17 22 0${'t22 0'.repeat(7)}`, 'f3')).join('')}<g class="q">${by('rest', tx(260, 212, 'still exists', 'k'))}</g><g class="q1">${by('rest', tx(260, 212, 'never all work', 'b'))}</g>${by('rest', tx(260, 240, `${f(T.rest)} MW`, 'mid'))}`)}`,
  { css: `.rest{fill:var(--stage-raise,var(--tile));stroke:var(--tri-2,var(--ink-2));stroke-width:2}.fl{fill:none;stroke-linecap:round}
  .f1,.f2{stroke:var(--stage,var(--surface));stroke-width:4}.f1{stroke-dasharray:14 22;animation:t2flow1 1.8s linear infinite}.f2{stroke-dasharray:26 18;animation:t2flow2 1.4s linear infinite}
  .f3{stroke:var(--tri-1,var(--ink));stroke-width:3;stroke-dasharray:30 14;animation:t2flow2 4.4s linear infinite}
  @keyframes t2flow1{to{stroke-dashoffset:-36px}}@keyframes t2flow2{to{stroke-dashoffset:-44px}}html.rm .fl{animation:none}@media (prefers-reduced-motion:reduce){.fl{animation:none}}` + P.ANS, done: `ESN 011’s power at cruise. The other ${f(T.rest)} megawatts still exist, but heat can never all become work.` });

/* FILM. Two film strips of the same cup. 0: a hot cup (steam). 1: the steam thins as the heat leaves. 2: the strip run
   backwards starts from the cold cup. 3: the heat comes back. 4: the energy adds up in both. 5: only one is real. */
const FILM = (() => {
  const cup = (x, y, steam, inn) => { const st = Array.from({ length: steam }, (_, i) => `<path d="M${x + 32 + i * 13} ${y + 30}q-6 -6 0 -11t0 -11" class="ln2"/>`).join('');
    const go = inn === 0 ? '' : inn > 0 ? arrow(x + 86, y + 50, x + 72, y + 50, 'ln2') : arrow(x + 70, y + 50, x + 88, y + 50, 'ln2');
    return `<rect x="${x}" y="${y}" width="92" height="78" rx="4" class="box"/>${st}<path d="M${x + 22} ${y + 36}h42v18q0 14 -14 14h-14q-14 0 -14 -14z" class="ln"/>${go}`; };
  const strip = (y, seq, a, dir) => at(a, cup(4, y, seq[0], dir)) + at(a + 1, cup(102, y, seq[1], dir) + cup(200, y, seq[2], 0));
  return `${at(0, tx(4, 24, 'forwards', 'k'))}${strip(34, [3, 1, 0], 0, -1)}
    ${at(2, tx(4, 152, 'backwards', 'k'))}${strip(162, [0, 1, 3], 2, 1)}
    ${at(4, tx(306, 66, 'energy: ✓') + tx(306, 194, 'energy: ✓'))}
    ${at(5, tx(306, 100, 'real', 'mid') + tx(306, 228, 'never', 'mid'))}`;
})();
P.film = svg(460, 250, 'Two film strips of a cup of tea. Forwards: a steaming cup cools as its heat spreads into the room. Backwards: a cold cup heats itself from the room. The energy adds up in both films, but only the first ever happens.', FILM);
})();
