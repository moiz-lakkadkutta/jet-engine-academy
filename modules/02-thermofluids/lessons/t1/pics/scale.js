/* t1 pictures · the engine scale: the core's share of the air and the power it takes (step 10), the cars (step 11),
   the hot day (step 12) and the close (step 13). */
(function () {
'use strict';
const LP = window.LP, T = window.T1, f = LP.f, P = window.T1P;
const KJ = T.w / 1000, T3hotC = T.T3C + T.dDay;

/* POWER. 0: ten kilograms arrive; nine go around the core (bypass), one goes through it (bypass ratio from calc).
   1: the core stream, in kg/s, each kilogram taking its work. 2: the power, unknown until answered. */
const POWER = (() => {
  const n = Math.round(T.BPR) + 1, dots = Array.from({ length: n }, (_, i) => `<circle cx="40" cy="${60 + i * 20}" r="7" class="${i === n - 1 ? 'warm' : 'cold'}"/>`).join('');
  return `<g data-at="0">${dots}<path d="M60 70C120 40 300 40 440 50" class="ln2" marker-end="url(#t1ah)"/><text x="150" y="36" class="k sm">${f(T.BPR)} go around the core</text>
    <rect x="160" y="190" width="160" height="50" rx="8" class="ln"/><text x="196" y="222" class="sm">core</text><path d="M50 240L156 220" class="ln" marker-end="url(#t1ah)"/></g>
  <g data-at="1"><text x="140" y="276" class="mid">${f(T.mc)} kg/s</text><text x="330" y="190" class="a sm">× ${f(KJ, 1)} kJ</text><text x="330" y="210" class="a sm">each kilogram</text></g>
  <g data-at="2"><text x="170" y="140" class="big q">P = ?</text><text x="150" y="140" class="big ans q1">${f(T.MW, 1)} MW</text></g>`;
})();
P.power = P.svg(460, 300, `Ten kilograms of air arrive at the fan: ${f(T.BPR)} go around the core, one goes through it. The core takes ${f(T.mc)} kg/s, each kilogram taking ${f(KJ, 1)} kJ of work. The power is the unknown.`, POWER,
  { done: `The core takes ${f(T.mc)} kg/s at ${f(KJ, 1)} kJ per kilogram: ${f(T.MW, 1)} MW.`, css: `.ans{display:none}main:has(.ask .go:not([hidden])) .ans{display:inline}main:has(.ask .go:not([hidden])) .q{display:none}` });

/* CARS. 0: the power as car engines, one icon for every ten (calc's count, rounded to tens), landing row by row.
   1: the turbines behind the fire pay for it: an arrow from the turbine back to the compressor. 2: the work arrives in
   the air as temperature: the exit reading again. */
const CARS = (() => {
  const n = Math.round(T.cars / 10), per = 13, car = (x, y) => `<path d="M${x} ${y + 9}h20v-5l-4-4h-11l-4 4h-1z" class="carp"/><circle cx="${x + 5}" cy="${y + 10}" r="2.2" class="ln2"/><circle cx="${x + 15}" cy="${y + 10}" r="2.2" class="ln2"/>`;
  const icons = Array.from({ length: n }, (_, i) => `<g class="cr r${Math.floor(i / per)}">${car(30 + (i % per) * 26, 60 + Math.floor(i / per) * 24)}</g>`).join('');
  return `<g data-at="0"><text x="30" y="36" class="mid">${f(T.MW, 1)} MW ≈ ${f(T.cars10)} cars</text>${icons}<text x="30" y="186" class="k sm">each icon: 10 car engines at full power</text></g>
  <g data-at="1"><rect x="300" y="222" width="70" height="40" rx="6" class="metal"/>${[314, 328, 342, 356].map(x => `<line x1="${x}" y1="228" x2="${x - 6}" y2="256" class="ln2"/>`).join('')}<text x="306" y="290" class="sm">turbines</text><path d="M296 242H150" class="a" marker-end="url(#t1ah)"/><text x="120" y="218" class="a sm">pay for the squeezing</text></g>
  <g data-at="2"><text x="30" y="250" class="hot">→ ${f(T.T3C)} °C</text></g>`;
})();
P.cars = P.svg(460, 300, `${f(T.MW, 1)} megawatts is about ${f(T.cars10)} family car engines at full power. The turbines, behind the fire, pay for it; the work shows up in the air as ${f(T.T3C)} °C.`, CARS,
  { css: `.carp{fill:var(--tri-2,var(--ink-2))}${[0, 1, 2, 3, 4].map(i => `svg:has([data-at="0"].at) .r${i}{animation:t1land .5s ${(i * .35).toFixed(2)}s both}`).join('')}@keyframes t1land{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}` });

/* HOT DAY. Two thermometers, to scale in °C: a standard day and a hot day, each with the same rise (the same work).
   0: the two days. 1: the hot day's exit, unknown until answered. */
const HOT = (() => {
  const y0 = 250, k = 190 / 700, Y = c => (y0 - c * k).toFixed(1);
  const col = (x, inC, outC, lab, q) => `<rect x="${x - 7}" y="${Y(700)}" width="14" height="${190}" rx="7" class="metal"/><rect x="${x - 3.5}" y="${Y(outC)}" width="7" height="${(outC * k).toFixed(1)}" style="fill:var(--temp-3)"/><rect x="${x - 3.5}" y="${Y(inC)}" width="7" height="${(inC * k).toFixed(1)}" style="fill:var(--temp-1)"/>
    <line x1="${x + 14}" y1="${Y(inC)}" x2="${x + 14}" y2="${Y(outC)}" class="a" marker-end="url(#t1ah)"/><text x="${x + 22}" y="${(+Y((inC + outC) / 2) + 6).toFixed(1)}" class="a sm">same rise</text>
    <text x="${x - 30}" y="${y0 + 32}" class="sm">${lab}</text><text x="${x - 36}" y="${(+Y(inC) + 6).toFixed(1)}" class="cold sm" text-anchor="end">${f(inC)} °C in</text>${q}`;
  return `<g data-at="0">${col(110, T.T2C, T.T3C, `${f(T.T2C)} °C day`, `<text x="${110 - 36}" y="${(+Y(T.T3C) + 6).toFixed(1)}" class="hot sm" text-anchor="end">${f(T.T3C)} °C</text>`)}
    ${col(330, T.hotC, T3hotC, `${f(T.hotC)} °C day`, '')}</g>
  <g data-at="1"><text x="${330 - 36}" y="${(+Y(T3hotC) + 6).toFixed(1)}" class="hot sm q" text-anchor="end">?</text><text x="${330 - 36}" y="${(+Y(T3hotC) + 6).toFixed(1)}" class="hot sm ans q1" text-anchor="end">${f(T3hotC)} °C</text></g>`;
})();
P.hotday = P.svg(460, 300, `Two thermometers: a ${f(T.T2C)} °C day and a ${f(T.hotC)} °C day. The compressor adds the same rise on both. The standard day leaves at ${f(T.T3C)} °C; the hot day’s exit is the question.`, HOT,
  { done: `Same rise on both days: the ${f(T.T2C)} °C day leaves at ${f(T.T3C)} °C, the ${f(T.hotC)} °C day at ${f(T3hotC)} °C.`, css: `.ans{display:none}main:has(.ask .go:not([hidden])) .ans{display:inline}main:has(.ask .go:not([hidden])) .q{display:none}` });

/* END. 0: the rule: work in, temperature up. 1: the machines practice uses. 2: the design task: a hot day, and a limit. */
P.end = P.svg(460, 300, 'Summary: work in, temperature up, about one kelvin for each kilojoule per kilogram. Next: practise on turbochargers, pipeline compressors, nozzles and heaters, then design for a hot day under a temperature limit.', `
  <g data-at="0"><line x1="40" y1="70" x2="170" y2="70" class="a" style="stroke-width:6" marker-end="url(#t1ah)"/><text x="40" y="50" class="a">work in</text>${P.thermo(220, 110, 80, T.T3)}<text x="250" y="70" class="mid">≈ 1 K per kJ/kg</text></g>
  <g data-at="1"><text x="40" y="184" class="k">turbochargers · pipelines</text><text x="40" y="212" class="k">nozzles · heaters · turbines</text></g>
  <g data-at="2"><line x1="330" y1="168" x2="430" y2="168" class="dash"/><text x="300" y="158">limit</text>${P.thermo(380, 262, 90, T.A.T3MAX)}<text x="250" y="296">hot day</text></g>`);
})();
