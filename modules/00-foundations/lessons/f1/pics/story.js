/* f1 pictures · chapters 0 and 1: ESN 011's three meters, Flight 143's dipstick, units as letters, the factor equal to
   one, the fuel sum done right and the 1983 sum, and ESN 011's fuel flow in lb/h. Every number from calc (window.F1).
   The idea made visible: each unit is a token of its own colour beside its number, and a stroke cancels it at the
   sentence that says so. Answer reward: a .rev label replaces the .unrev "?" once the step's question is answered. */
(function () {
'use strict';
const F = window.F1, G0 = F.G, P = window.F1P, { T, G, chain, svg, f } = P;
const W = 460, H = 260;

/* step 1 · the hook. Sentence 0: ESN 011's fuel meter, in kg/s. 1: the truck in litres, the plan in pounds.
   2: Flight 143 at 41,000 ft, both engines stopped, the glide. 3: the empty tanks. 4: the three units blink. */
const meter = (y, title, val, unit, at) => G(`<rect x="8" y="${y}" width="206" height="62" rx="8" class="box"/>${T(20, y + 22, title, 'k sm')}${G(`<text x="20" y="${y + 50}" class="${val ? 'big' : ''}">${val ? `<tspan class="n">${val}</tspan> ` : ''}<tspan class="u">${unit}</tspan></text>`, null, 4)}`, at);
/* a side view of a twin-engine airliner, nose to the right, about 190 px long; its engine pod lit (running) */
const plane = (x, y) => `<g transform="translate(${x} ${y}) scale(1.5)"><path d="M-72 0C-72-7-64-10-54-10L48-10C62-10 72-5 78 0C72 4 62 6 48 6L-54 6C-64 6-72 4-72 0Z" class="box"/><path d="M-62-10L-76-38L-62-38L-42-10Z" class="box"/><path d="M-14 0L22 0L4 12L-22 12Z" class="box"/>${[...Array(9)].map((_, i) => `<circle cx="${-40 + i * 10}" cy="-3" r="1.6" fill="var(--tri-2,var(--ink-2))"/>`).join('')}<rect x="0" y="9" width="26" height="11" rx="5" fill="var(--tri-1,var(--ink))"/></g>`;
const pod = (x, y) => `<g transform="translate(${x} ${y}) scale(1.5)"><rect x="0" y="9" width="26" height="11" rx="5" fill="var(--stage)" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="3 2"/></g>`;
/* a fuel line under a gauge, the fuel running through it from left to right (a loop; still with reduced motion) */
const line = (y, at) => G(`<path d="M12 ${y - 6}H210M12 ${y + 6}H210" class="ln" style="stroke-width:1.5;opacity:.6"/><line x1="16" y1="${y}" x2="208" y2="${y}" class="fuel"/>`, at);
const FLOW = '<style>.fuel{stroke:var(--tri-1,var(--ink));stroke-width:5;stroke-linecap:round;stroke-dasharray:0 16;opacity:.85;animation:f1fuel 1s linear infinite}@keyframes f1fuel{from{stroke-dashoffset:16}to{stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){.fuel{animation:none}}</style>';
const PX = 336, PY = 96;
P.hook = svg(W, H, `ESN 011's fuel meter reads ${f(F.Wf, 3)} kg/s; a fuel truck counts litres, a flight plan pounds. Flight 143, a Boeing 767 at ${f(G0.alt)} ft: both engines stopped, the tanks empty, and it glides down.`,
  FLOW + line(87, 0) + line(171, 1) + meter(14, 'ESN 011 fuel meter', f(F.Wf, 3), 'kg/s', 0) + meter(98, 'fuel truck', '', 'litres, L', 1) + meter(182, 'flight plan', '', 'pounds, lb', 1)
  + G(`${T(236, 26, `Flight ${G0.flight} · ${G0.year}`, 'k sm')}${T(236, 160, `${f(G0.alt)} ft`, 'big')}${plane(PX, PY)}${T(236, 190, 'both engines stopped', 'a')}`, 2)
  + G(`${pod(PX, PY)}<path d="M${PX + 112} ${PY + 8}Q${PX + 118} ${PY + 80} ${PX + 120} ${PY + 140}" class="ax" fill="none" stroke-dasharray="6 6"/><line x1="400" y1="240" x2="440" y2="240" class="ln"/>${T(236, 222, 'the tanks were empty', 'n')}`, 3));

/* step 2 · the dipstick and the plan; the question: litres to add. Guess, then the answer shows. */
const tankH = 170, full = G0.needKg / G0.rho, fillH = tankH * G0.onL / full;
P.dip = svg(W, H, `A fuel tank measured with dripsticks: ${f(G0.onL)} L on board. The flight plan needs ${f(G0.needKg)} kg. How many litres to add?`,
  `<rect x="30" y="50" width="150" height="${tankH}" rx="10" class="box"/>`
  + G(`<rect x="31" y="${50 + tankH - fillH}" width="148" height="${fillH - 1}" rx="8" class="bar" opacity=".75"/><line x1="160" y1="30" x2="160" y2="${50 + tankH - 4}" class="ln"/>${T(30, 34, 'dripstick', 'k sm')}${T(40, 50 + tankH - fillH - 10, `${f(G0.onL)} L`, 'big')}`, 0)
  + G(`<rect x="250" y="40" width="196" height="76" rx="8" class="box"/>${T(262, 64, 'flight plan needs', 'k sm')}<text x="262" y="98" class="big"><tspan class="n">${f(G0.needKg)}</tspan> <tspan class="u">kg</tspan></text>`, 1)
  + G(`<line x1="254" y1="170" x2="196" y2="150" class="ln" marker-end="url(#f1ah)"/>${T(262, 190, 'fuel truck adds', 'k sm')}<g class="unrev">${T(262, 226, '? L', 'big')}</g><g class="rev">${T(262, 226, `about ${f(20000)} L`, 'big a')}</g>`, 2));

/* step 3 · a unit behaves like a letter. 0: the heading. 1: like terms add. 2: a unit over itself cancels, like x/x. */
const two = (y, l, r, at) => G(chain(20, y, l).h + chain(250, y, r).h, at);
P.letters = svg(W, H, 'Units behave like letters: 3 L + 2 L = 5 L, like 3x + 2x = 5x; L ÷ L = 1, like x ÷ x = 1.',
  G(`${T(20, 34, 'units', 'k')}${T(250, 34, 'letters', 'k')}<line x1="232" y1="16" x2="232" y2="240" class="ax"/>`, 0)
  + two(96, [{ n: '3', u: 'L' }, '+', { n: '2', u: 'L' }, '=', { n: '5', u: 'L' }], [{ n: '3', u: 'x' }, '+', { n: '2', u: 'x' }, '=', { n: '5', u: 'x' }], 1)
  + two(186, [{ t: ['', 'L'], b: ['', 'L'], cut: { t: 2, b: 2 } }, '=', { n: '1', u: '' }], [{ t: ['', 'x'], b: ['', 'x'], cut: { t: 2, b: 2 } }, '=', { n: '1', u: '' }], 2));

/* step 4 · one mass, two names: a level balance. 1: the fraction equal to one. 2: multiplying by it. */
const LB = F.A.LB_PER_KG;
P.balance = svg(W, H, `A level balance: 1 kg on one pan, ${f(LB, 4)} lb on the other. So ${f(LB, 4)} lb ÷ 1 kg = 1.`,
  G(`<path d="M230 120L214 150L246 150Z" class="box"/><line x1="70" y1="120" x2="390" y2="120" class="ln" stroke-width="4"/>
  <line x1="110" y1="120" x2="110" y2="96" class="ln"/><rect x="72" y="60" width="76" height="36" rx="6" class="box"/>${T(110, 85, '1 kg', 'n', 'middle')}
  <line x1="350" y1="120" x2="350" y2="96" class="ln"/><rect x="292" y="60" width="116" height="36" rx="6" class="box"/>${T(350, 85, `${f(LB, 4)} lb`, 'n', 'middle')}
  ${T(230, 40, 'level: the same mass', 'k sm', 'middle')}`, 0)
  + G(chain(120, 196, [{ t: [f(LB, 4), 'lb'], b: ['1', 'kg'] }, '=', { n: '1', u: '', cls: 'big' }]).h, 1)
  + G(T(230, 252, '× 1: a new unit, the same fuel', 'a', 'middle'), 2));

/* a bar chart of fuel mass against the plan, from x0, 360 px for the plan's mass */
const BX = 20, BW = 330, bx = kg => BX + BW * kg / G0.needKg;
const need = (at, side) => G(`<line x1="${bx(G0.needKg)}" y1="122" x2="${bx(G0.needKg)}" y2="226" class="need"/>${side ? `${T(bx(G0.needKg) + 8, 140, 'plan', 'k sm')}${T(bx(G0.needKg) + 8, 162, `${f(G0.needKg)} kg`, 'k sm')}` : T(W - 6, 114, `plan ${f(G0.needKg)} kg`, 'k sm', 'end')}`, at);

/* step 5 · the sum done right. 1: litres × kg/L. 2: litres cancel, 6,169 kg on board. 3: the gap still needed. */
P.right = svg(W, H, `${f(G0.onL)} L × ${f(G0.rho, 3)} kg/L = ${f(G0.onKg)} kg on board, against a plan of ${f(G0.needKg)} kg. How many litres to add?`,
  G(T(20, 26, 'units on every line', 'k sm'), 0)
  + G(chain(20, 64, [{ n: f(G0.onL), u: 'L', cut: 2 }, '×', { t: [f(G0.rho, 3), 'kg'], b: ['1', 'L'], cut: { b: 2 } }, '=']).h, 1)
  + G(chain(chain(20, 64, [{ n: f(G0.onL), u: 'L' }, '×', { t: [f(G0.rho, 3), 'kg'], b: ['1', 'L'] }, '=']).x, 64, [{ n: f(G0.onKg), u: 'kg' }]).h, 2)
  + need(0)
  + G(`<rect x="${BX}" y="130" width="${bx(G0.onKg) - BX}" height="30" rx="4" class="bar"/>${T(BX, 186, `on board ${f(G0.onKg)} kg`, 'n sm')}`, 2)
  + G(`<rect x="${bx(G0.onKg)}" y="130" width="${bx(G0.needKg) - bx(G0.onKg)}" height="30" rx="4" class="ghost"/><g class="unrev">${T(bx(G0.onKg) + 10, 210, 'still needed: ? L', 'a sm')}</g><g class="rev q1">${T(bx(G0.onKg) + 10, 210, `${f(G0.moreKg)} kg = ${f(G0.addL)} L`, 'a sm')}</g>`, 3));

/* step 6 · the 1983 sum. 1: the factor 1.77. 2: its real unit, lb/L: the line says pounds. 3: what they really had.
   4: the glide to Gimli. */
P.wrong = svg(W, H, `The 1983 sum: ${f(G0.onL)} L × ${f(G0.wrong, 2)}, a pounds-per-litre factor used as kilograms per litre. They took off with ${f(G0.loadedKg)} kg, less than half the ${f(G0.needKg)} kg planned.`,
  G(T(20, 20, `the ${G0.year} sum`, 'k sm'), 0)
  + G(chain(20, 86, [{ n: f(G0.onL), u: 'L' }, '×', { t: [f(G0.wrong, 2), 'kg'], b: ['1', 'L'], cut: { t: 2, rt: { s: 'lb', at: 2 } } }]).h, 1)
  + G(T(250, 92, 'pounds, not kilograms', 'a'), 2)
  + need(1, true)
  + G(`${T(BX, 136, 'what the sum said:', 'k sm')}<rect x="${BX}" y="144" width="${BW - 4}" height="26" rx="4" class="ghost"/><rect x="${BX}" y="144" width="${BW - 4}" height="26" rx="4" fill="url(#f1hatch)" opacity=".5"/>${T(BX + 10, 163, `${f(G0.wOnKg)} + uplift = ${f(G0.needKg)} “kg”`, 'n sm')}`, 1)
  + G(`<rect x="${BX}" y="182" width="${bx(G0.loadedKg) - BX}" height="24" rx="4" class="bar"/>${T(BX, 226, `really on board ${f(G0.loadedKg)} kg`, 'n sm')}`, 3)
  + G(T(20, 254, `→ glided to Gimli: all ${G0.people} survived`, 'a'), 4));

/* step 7 · ESN 011's fuel flow to lb/h. 1: kg/s. 3: the two factors, each equal to one; s and kg cancel. */
const EQX = chain(111, 110, ['×', { t: ['?', 's'], b: ['?', 'h'] }, '×', { t: ['?', 'lb'], b: ['?', 'kg'] }, '=']).x - 4;   // the answer slot, right after the unanswered chain's "="
P.esn = svg(W, H, `ESN 011 burns ${f(F.Wf, 3)} kg/s at take-off. × 3,600 s/h × ${f(LB, 4)} lb/kg: seconds and kilograms cancel, leaving lb/h.`,
  G(T(20, 30, 'ESN 011 at take-off', 'k sm'), 0)
  + G(chain(14, 110, [{ t: [f(F.Wf, 3), 'kg'], b: ['1', 's'], cut: { t: 3, b: 3 } }]).h, 1)
  + G(T(W - 6, 30, 'the planner wants lb/h', 'k sm', 'end'), 2)
  + G(`<g class="unrev">${chain(111, 110, ['×', { t: ['?', 's'], b: ['?', 'h'], cut: { t: 3 } }, '×', { t: ['?', 'lb'], b: ['?', 'kg'], cut: { b: 3 } }, '=']).h}</g><g class="rev">${chain(111, 110, ['×', { t: [f(F.A.S_PER_H), 's'], b: ['1', 'h'], cut: { t: 3 } }, '×', { t: [f(LB, 4), 'lb'], b: ['1', 'kg'], cut: { b: 3 } }, '=']).h}</g>`, 3)
  + G(`<g class="unrev">${T(EQX, 116, '?', 'big')}</g><g class="rev q1">${T(200, 186, `= ${f(F.WfLb)} lb/h`, 'big a')}</g>`, 3));
})();
