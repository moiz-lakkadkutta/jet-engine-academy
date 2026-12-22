/* t2 pictures · the opening: ESN 011's power at cruise as one stream that splits (steps 1 and 2), and the cup of tea filmed
   forwards and backwards (step 3). */
(function () {
'use strict';
const T = window.T2, f = window.LP.f, P = window.T2P, { tx, at, arrow, rect, svg } = P;

/* BILL. One stream, 4 px for each MW, so the widths are to scale. 0: fuel power flows into the engine. 1: the thrust's
   share leaves. 3: the rest leaves too, as warm, stirred air. The guess (step 2) adds that it can never all be work. */
const S = 4, hF = T.fuel * S, hT = T.thrust * S, y0 = 62;
P.bill = svg(460, 250, `ESN 011’s power at cruise, drawn as a stream. Fuel worth ${f(T.fuel, 1)} megawatts goes into the engine. ${f(T.thrust, 1)} megawatts come out as thrust. The other ${f(T.rest)} megawatts still exist, in the air behind.`, `
  ${at(0, `${rect(0, y0, 150, hF, 'ink2')}${tx(0, 20, 'fuel', 'k')}${tx(0, 47, `${f(T.fuel, 1)} MW`, 'mid')}`)}
  <path d="M150 ${y0 - 14}h70q22 4 30 14v${(hF + 16).toFixed(1)}q-8 10 -30 14h-70z" class="box"/>${tx(196, 226, 'engine', 'k', 'middle')}
  ${at(1, `<path d="M250 ${y0}H416V${y0 - 9}L452 ${(y0 + hT / 2).toFixed(1)}L416 ${(y0 + hT + 9).toFixed(1)}V${(y0 + hT).toFixed(1)}H250Z" class="ink"/>${tx(260, 20, 'thrust', 'k')}${tx(260, 47, `${f(T.thrust, 1)} MW`, 'mid')}`)}
  ${at(3, `<path d="M250 ${(y0 + hT + 16).toFixed(1)}H452V${(y0 + hF + 16).toFixed(1)}H250Z" fill="url(#t2hat)" class="rest"/><g class="q">${tx(260, 212, 'still exists', 'k')}</g><g class="q1">${tx(260, 212, 'never all work', 'b')}</g>${tx(260, 240, `${f(T.rest)} MW`, 'mid')}`)}`,
  { css: '.rest{stroke:var(--tri-2,var(--ink-2));stroke-width:2}' + P.ANS, done: `ESN 011’s power at cruise. The other ${f(T.rest)} megawatts still exist, but heat can never all become work.` });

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
