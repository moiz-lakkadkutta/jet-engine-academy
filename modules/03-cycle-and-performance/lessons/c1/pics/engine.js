/* c1 pictures · ESN 011 at cruise from the side. Step pictures: P.hook (gross, ram drag, net as arrows added tip to tail),
   P.streams (the inlet and the two jets, speeds to one scale), P.pres (the bypass exit plane, the pressure term) and
   P.sum (the four terms added up). Every number comes from calc.js (window.C1). The cue indices name the sentences of the
   step that first shows the picture (lesson.js); check.mjs checks each one is a sentence that step says. */
(function () {
'use strict';
const C = window.C1, P = window.C1P, { cue, arr, txt, engine, G, VS, f } = P;
const kN = v => f(v / 1000, 1);
/* forces to arrow lengths: one scale in a picture (px per kN) */
const FS = 2.2;
const XR = 440;                 // the forces start at the right and the thrust points left (forward)

/* the hook: what the nozzles push (gross), what the pylon feels (net), and the gap (ram drag) */
{
  const yG = 266, yR = 296, yN = 336, xG = XR - C.Fg / 1000 * FS, xN = XR - C.Fn / 1000 * FS;
  const inlet = [112, 150, 188].map(y => arr(10, y, 10 + C.V0 * VS, y, 'air')).join('');
  const jets = arr(G.BYX + 4, 112, G.BYX + 4 + C.A.V19 * VS, 112, 'air') + arr(G.BYX + 4, 188, G.BYX + 4 + C.A.V19 * VS, 188, 'air') + arr(G.COREX + 26, G.AX, G.COREX + 26 + C.A.V9 * VS, G.AX, 'air');
  /* the air itself: dots that run in at V₀ and out at V₁₉ (bypass) and V₉ (core), each covering its own arrow's length in a
     second, so the ones leaving are faster than the ones coming in. They pass between the arrows and behind the core; the
     arrows and numbers hold still. Each dot also has a resting place on its lane (reduced motion). */
  const lane = (name, y0, y1, xIn, xOut, vOut, xEnd) => { const X0 = -4, dt = .02, pts = [], v = x => VS * (x <= xIn ? C.V0 : x >= xOut ? vOut : C.V0 + (vOut - C.V0) * (x - xIn) / (xOut - xIn));
    let t = 0, x = X0; while (x < xEnd) { pts.push([t, x]); x += v(x) * dt; t += dt; } const D = t, at = u => { const q = pts[Math.min(pts.length - 1, Math.max(0, Math.round(u * D / dt)))][1]; return `translate(${q.toFixed(1)}px,${(y0 + (y1 - y0) * Math.min(1, Math.max(0, (q - 60) / 70))).toFixed(1)}px)`; };
    const K = 24, n = Math.round(D); return `<style>@keyframes c1${name}{${Array.from({ length: K + 1 }, (_, i) => `${(100 * i / K).toFixed(1)}%{transform:${at(i / K)};opacity:${i === 0 || i === K ? 0 : .85}}`).join('')}}</style>${Array.from({ length: n }, (_, i) => `<circle r="3.5" class="dot" style="transform:${at((i + .5) / n)};animation-name:c1${name};animation-duration:${D.toFixed(2)}s;animation-delay:${(-D * (i + .5) / n).toFixed(2)}s"/>`).join('')}`; };
  const flow = `<style>svg.c1.c1 .dot{fill:var(--q-axial,var(--ink-2));stroke:none;opacity:.85;animation:c1a 6s linear infinite}@media (prefers-reduced-motion:reduce){svg.c1.c1 .dot{animation:none!important}}</style><g class="flow">${lane('a', 97, 98, 226, 266, C.A.V19, 410)}${lane('b', 203, 202, 226, 266, C.A.V19, 410)}${lane('c', 131, 136, 150, 318, C.A.V9, 470)}${lane('d', 169, 164, 150, 318, C.A.V9, 470)}</g>`;
  P.hook = P.svg(`ESN 011 at cruise, flying left at Mach ${f(C.M0, 1)}. Air comes in at ${f(C.V0, 1)} m/s; the bypass jets leave at ${f(C.A.V19, 1)} m/s and the core jet at ${f(C.A.V9, 1)} m/s. Below, three forces added tip to tail: the nozzles push forward with ${kN(C.Fg)} kN (gross thrust), something pulls back ${kN(C.ram)} kN, and the pylon feels ${kN(C.Fn)} kN forward (net thrust).`,
    `${flow}${cue(0, null, `${arr(150, 30, 70, 30, 'dir')}${txt(160, 38, `flying at Mach ${f(C.M0, 1)}`, 'k')}${inlet}${txt(10, 76, 'air in', 'air sm')}`)}
    ${engine()}
    ${cue(1, null, `${jets}${txt(G.BYX + 6, 80, 'jets out', 'air sm')}${arr(XR, yG, xG, yG, 'fwd')}${txt(xG, yG - 16, `jets give (gross): ${kN(C.Fg)} kN`, 'fwd')}`)}
    ${cue(3, 3, `${arr(xG, yR, xN, yR, 'drag')}${txt(xG + 4, yR + 26, `${kN(C.ram)} kN back: why?`, 'drag')}`)}
    ${cue(2, null, `${arr(XR, yN, xN, yN, 'net')}${txt(XR + 30, yN + 30, `pylon feels: ${kN(C.Fn)} kN`, 'net', 'end')}`)}`, { frame: true });
}

/* ESN 011's streams at cruise: what comes in, what the two nozzles throw out */
{
  const L = C.V0 * VS, LB = C.A.V19 * VS, LC = C.A.V9 * VS;
  P.streams = P.svg(`ESN 011 at cruise, flying left. In: ${f(C.W2, 1)} kg/s at ${f(C.V0, 1)} m/s. Bypass jets: ${f(C.Wb, 1)} kg/s at ${f(C.A.V19, 1)} m/s. Core jet: ${f(C.Wc, 1)} kg/s of air plus ${f(C.Wf, 2)} kg/s of fuel, ${f(C.W9, 1)} kg/s at ${f(C.A.V9, 1)} m/s. Arrow lengths are to one scale of speed.`,
    `${engine()}
    ${cue(0, null, `${[112, 150, 188].map(y => arr(8, y, 8 + L, y, 'air')).join('')}${txt(8, 36, `in: ${f(C.W2, 1)} kg/s`, 'air')}${txt(8, 62, `at V₀ ${f(C.V0, 1)} m/s`, 'air sm')}`)}
    ${cue(1, null, `<g data-hi="3">${arr(G.BYX + 4, 112, G.BYX + 4 + LB, 112, 'air')}${arr(G.BYX + 4, 188, G.BYX + 4 + LB, 188, 'air')}</g>${txt(476, 36, `bypass: ${f(C.Wb, 1)} kg/s`, 'air', 'end')}${txt(476, 62, `at V₁₉ ${f(C.A.V19, 1)} m/s`, 'air sm', 'end')}`)}
    ${cue(2, null, `<g data-hi="3">${arr(G.COREX + 26, G.AX, G.COREX + 26 + LC, G.AX, 'air')}</g><line x1="${(G.COREX + 20 + LC).toFixed(1)}" y1="${G.AX + 10}" x2="${(G.COREX + 20 + LC).toFixed(1)}" y2="226" class="ax"/>${txt(476, 250, `core: ${f(C.Wc, 1)} kg/s air + ${f(C.Wf, 2)} fuel`, 'air', 'end')}${txt(476, 276, `= ${f(C.W9, 1)} kg/s at V₉ ${f(C.A.V9, 1)} m/s`, 'air sm', 'end')}<line x1="218" y1="115" x2="218" y2="127" class="tick"/>${txt(218, 110, 'fuel', 'k sm', 'middle')}`)}`, { frame: true });
}

/* the pressure term: the bypass jet leaves its choked nozzle still squeezed. Left, the nozzle and its exit plane; right, the
   two pressures as bars to one scale (from zero): the jet's static pressure Ps19 and the outside P0. Only the small extra,
   Ps19 − P0, pushes, but it pushes on the whole exit area */
{
  const X = 190, Y0 = 70, Y1 = 230, K = 4.4, xb = 232, yP = 112, yO = 196, dP = C.A.PS19 - C.P0;   // K: px per kPa
  const LI = C.A.PS19 / 1000 * K, LO = C.P0 / 1000 * K;
  P.pres = P.svg(`The bypass nozzle's exit plane. The nozzle is choked: the jet leaves at the speed of sound. Two bars, to one scale: the jet's static pressure in the exit plane, ${f(C.A.PS19 / 1000, 1)} kPa, and the outside air's, ${f(C.P0 / 1000, 1)} kPa. The small extra, ${f(dP / 1000, 1)} kPa, acts over the exit area of ${f(C.A.A19, 2)} m².`,
    `<path d="M14 40L${X} ${Y0}M14 260L${X} ${Y1}" class="case"/>${txt(14, 28, 'bypass nozzle', 'k sm')}
    <line x1="${xb}" y1="${yP - 30}" x2="${xb}" y2="${yO + 20}" class="zero"/>
    ${cue(1, null, `${arr(40, 150, X - 8, 150, 'air')}${txt(X - 12, 132, 'Mach 1 at exit', 'air', 'end')}`)}
    ${cue(2, 2, `<rect x="${xb}" y="${yP - 14}" width="${LO.toFixed(1)}" height="28" class="bar fwd" opacity=".8"/>${txt(xb + 6, yP - 22, `Ps₁₉ ${f(C.A.PS19 / 1000, 1)} kPa`, 'fwd')}
      <rect x="${xb}" y="${yO - 14}" width="${LO.toFixed(1)}" height="28" class="bar amb"/>${txt(xb + 6, yO + 40, `P₀ ${f(C.P0 / 1000, 1)} kPa`, 'k')}
      <line x1="${xb + LO}" y1="${yP - 30}" x2="${xb + LO}" y2="${yO + 14}" class="ax"/>
      <g data-hi="3"><rect x="${(xb + LO).toFixed(1)}" y="${yP - 14}" width="${(LI - LO).toFixed(1)}" height="28" class="bar dp"/><line x1="${(xb + LI - 2).toFixed(1)}" y1="${yP + 16}" x2="${(xb + LI - 2).toFixed(1)}" y2="${yP + 34}" class="tick"/>${txt(xb + LI + 6, yP + 52, `+${f(dP / 1000, 1)} kPa`, 'n', 'end')}</g>`)}
    ${cue(3, 3, `<line x1="${X}" y1="${Y0}" x2="${X}" y2="${Y1}" class="ep"/>${txt(X + 6, Y1 + 50, `exit area A₁₉ ${f(C.A.A19, 2)} m²`, 'n', 'middle')}`)}`, { h: 290 });
}

/* the sum: a waterfall at one force scale. Each term is a labelled bar (label above, bar below, tip to tail), forward
   bars solid ink, ram drag a dashed outline running back; the last bar, the net that is left, is the question, drawn taller
   than the terms. Short stubs mark each tip, kept clear of the next row's label */
{
  const LABX = 230, S = 3.1, XR0 = 470, H = 18,   // LABX: right end of the longest row label; no stub left of it
     P0 = 52, PITCH = 58, rows = [['bypass jet', C.mom19, 'fwd'], ['core jet', C.mom9, 'fwd'], ['pressure term', C.Fp, 'fwd'], ['ram drag', -C.ram, 'drag']];
  /* a bar from x1 to x2 at row y, with a head at x2 pointing the way the force acts */
  const bar = (x1, x2, y, cls, h = H) => { const d = Math.sign(x2 - x1) || -1, xb = x2 - d * 10, l = Math.min(x1, xb), w = Math.abs(xb - x1);
    return `<rect x="${l.toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h}" class="sbar ${cls}"/><path d="M${xb.toFixed(1)} ${(y - h / 2 - 6).toFixed(1)}L${x2.toFixed(1)} ${y}L${xb.toFixed(1)} ${(y + h / 2 + 6).toFixed(1)}z" class="shead ${cls}"/>`; };
  let x = XR0; const parts = rows.map(([lab, F, cls], i) => { const y = P0 + 26 + i * PITCH, x2 = x - F / 1000 * S,
    h = `${txt(8, y - 22, `${lab} ${F > 0 ? '+' : '−'}${kN(Math.abs(F))}`, cls === 'drag' ? 'k' : 'n')}${bar(x, x2, y, cls)}${x2 > LABX ? `<line x1="${x2.toFixed(1)}" y1="${y + PITCH - H / 2 - 14}" x2="${x2.toFixed(1)}" y2="${y + PITCH - H / 2 - 4}" class="ax"/>` : ''}`; x = x2; return cue(i + 1, null, h); });
  const yN = P0 + 26 + 4 * PITCH;
  P.sum = P.svg(`ESN 011's net thrust at cruise, added up as bars tip to tail at one scale, in kN: bypass jet ${kN(C.mom19)} forward, core jet ${kN(C.mom9)} forward, pressure term ${kN(C.Fp)} forward, ram drag ${kN(C.ram)} back. What is left is the net thrust.`,
    `${txt(8, 22, 'Forces in kN (forward is to the left)', 'k sm')}${parts.join('')}${cue(5, null, `<style>.netans{display:none}main:has(.ask .go:not([hidden])) .netans{display:inline}main:has(.ask .go:not([hidden])) .netq{display:none}</style><g class="netq">${txt(8, yN - 22, 'net thrust = ?', 'n')}</g><g class="netans q1">${txt(8, yN - 22, `net thrust = ${kN(C.Fn)}`, 'n')}</g>${bar(XR0, x, yN, 'net', H + 12)}`)}`,
    { h: yN + 28, done: `ESN 011's net thrust at cruise, added up: ${kN(C.mom19)} + ${kN(C.mom9)} + ${kN(C.Fp)} − ${kN(C.ram)} = ${kN(C.Fn)} kN.` });
}
})();
