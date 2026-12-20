/* t1 pictures · the bookkeeping: the energy ledger for one kilogram (step 5), flow work and enthalpy (step 6), Δh = cpΔT
   (step 7), and the compressor the learner writes the first law for (steps 8 and 9). The shaft's work is the accent:
   it is the thing the lesson is about. */
(function () {
'use strict';
const LP = window.LP, T = window.T1, f = LP.f, P = window.T1P;
const KJ = T.w / 1000;

/* BOOKS. 0: a box drawn round the compressor, and one kilogram of air passing through it. 1: "moved, never made".
   2: what comes in: the energy the air carries, and the shaft's work. 3: what goes out, bigger by the work. */
P.books = P.svg(460, 300, 'An energy ledger for one kilogram of air passing through a box drawn round the compressor: in comes the energy the air carries plus the shaft’s work; out goes the energy the air carries, larger by the work.', `
  <g data-at="0"><rect x="140" y="80" width="180" height="140" rx="8" class="dash"/><text x="150" y="104" class="k sm">compressor</text>
    <g class="pass">${P.parcel(60, 128, 44)}<text x="62" y="192" class="sm">1 kg</text></g></g>
  <g data-at="1"><text x="96" y="40" class="k">energy: moved, never made</text></g>
  <g data-at="2"><line x1="20" y1="250" x2="136" y2="250" class="ln" marker-end="url(#t1ah)"/><text x="14" y="282" class="sm">carried in</text>
    <line x1="230" y1="52" x2="230" y2="132" class="a" marker-end="url(#t1ah)"/><text x="240" y="72" class="a">work w</text></g>
  <g data-at="3"><line x1="324" y1="250" x2="446" y2="250" class="ln" style="stroke-width:6" marker-end="url(#t1ah)"/><text x="330" y="282" class="sm">carried out</text></g>`,
  { css: `.pass{animation:t1pass 4s linear infinite}@keyframes t1pass{0%{transform:translateX(0);opacity:0}10%{opacity:1}85%{opacity:1}100%{transform:translateX(320px);opacity:0}}` });

/* FLOW WORK. 0: a kilogram's internal energy u: its molecules jiggle. 1: the duct, flowing. 2: the kilogram behind pushes
   it in: work p × v. 3: the two together are the enthalpy h. */
P.flow = P.svg(460, 300, 'Inside a duct, a parcel of air whose molecules jiggle (its internal energy u), pushed along by the parcel behind it (the flow work p times v). Together: the enthalpy h = u + pv.', `
  <g data-at="0">${P.parcel(240, 120, 80, 'jig')}<text x="228" y="232" class="sm">u: molecules</text><text x="228" y="254" class="sm">jiggling</text></g>
  <g data-at="1"><line x1="20" y1="100" x2="440" y2="100" class="ln"/><line x1="20" y1="220" x2="440" y2="220" class="ln2" style="stroke-dasharray:2 0"/><line x1="350" y1="160" x2="430" y2="160" class="ln2" marker-end="url(#t1ah)"/><text x="352" y="148" class="k sm">flow</text></g>
  <g data-at="2">${P.parcel(110, 120, 80)}<line x1="192" y1="160" x2="236" y2="160" class="a" marker-end="url(#t1ah)"/><text x="90" y="88" class="a">push: p × v</text></g>
  <g data-at="3"><path d="M110 60q0-14 14-14h182q14 0 14 14" class="ln2"/><text x="150" y="34" class="mid">h = u + pv</text></g>`,
  { css: `.jig .mol{animation:t1jig .35s steps(2) infinite}.jig .mol:nth-child(odd){animation-duration:.27s}@keyframes t1jig{0%{transform:translate(0,0)}50%{transform:translate(3px,-2px)}100%{transform:translate(-2px,2px)}}` });

/* Δh = cp ΔT. 0: the work, as a stack of blocks, beside a thermometer. 1: cp is about 1 kJ per kg per K. 2: block by block,
   each kilojoule per kilogram lifts the thermometer about one kelvin (drawn as five equal steps, not to scale). */
const DH = (() => {
  const blocks = [0, 1, 2, 3, 4].map(i => `<rect x="100" y="${230 - 34 * (i + 1)}" width="70" height="30" rx="3" class="a blk b${i}"/>`).join('');
  const marks = [0, 1, 2, 3, 4].map(i => `<line x1="336" y1="${230 - 34 * (i + 1)}" x2="350" y2="${230 - 34 * (i + 1)}" class="ln2 mk m${i}"/>`).join('');
  return `<g data-at="0"><text x="70" y="262" class="a sm">work per kg</text><text x="310" y="262" class="sm">temperature</text>${P.thermo(320, 230, 190, 1, '--temp-2', { fid: 'tfill' })}</g>
  <g data-at="1"><text x="150" y="40" class="mid">cp ≈ 1 kJ/(kg·K)</text></g>
  <g data-at="2">${blocks}${marks}<text x="180" y="130" class="sm">1 kJ/kg</text><line x1="182" y1="140" x2="300" y2="140" class="ln2" marker-end="url(#t1ah)"/><text x="230" y="130" class="sm">≈ 1 K</text></g>`;
})();
P.dh = P.svg(460, 300, 'Work per kilogram as a stack of blocks beside a thermometer: each kilojoule per kilogram of work raises the air’s temperature by about one kelvin, because cp is about 1 kJ/(kg·K).', DH,
  { css: `.tfill{transform-box:fill-box;transform-origin:50% 100%}[data-at="0"].at .tfill{transform:scaleY(.08)}svg:has([data-at="2"].at) .tfill{animation:t1rise 4s steps(5,end) both}
  .blk{opacity:1}svg:has([data-at="2"].at) .blk{animation:t1blk 4s both}${[0, 1, 2, 3, 4].map(i => `svg:has([data-at="2"].at) .b${i}{animation-delay:${(i * .8).toFixed(1)}s}`).join('')}
  @keyframes t1rise{from{transform:scaleY(.08)}to{transform:scaleY(1)}}@keyframes t1blk{from{opacity:0}to{opacity:1}}
  @media (prefers-reduced-motion:reduce){svg:has([data-at="2"].at) .tfill{transform:none}}` });

/* THE COMPRESSOR, for the learner's line (step 8): air in at T₁, out at T₂, the shaft's work w. Once answered the line
   the learner wrote appears under it. */
const comp = (tl1, tl2, qa, done, label) => P.svg(460, 300, label, `
  <g data-at="0"><path d="M150 70L310 110L310 190L150 230Z" class="ln" style="fill:var(--stage-raise,var(--tile))"/>${[175, 205, 235, 265, 290].map(x => `<line x1="${x}" y1="${(70 + (x - 150) * .25 + 6).toFixed(1)}" x2="${x}" y2="${(230 - (x - 150) * .25 - 6).toFixed(1)}" class="ln2"/>`).join('')}
    <line x1="40" y1="150" x2="146" y2="150" class="ln" marker-end="url(#t1ah)"/><line x1="314" y1="150" x2="420" y2="150" class="ln" marker-end="url(#t1ah)"/>
    ${P.thermo(70, 116, 60, .25, '--temp-1')}${P.thermo(370, 116, 60, .85, '--temp-3')}<text x="20" y="196" class="cold">${tl1}</text><text x="330" y="196" class="hot">${tl2}</text>
    <line x1="230" y1="20" x2="230" y2="84" class="a" marker-end="url(#t1ah)"/><text x="240" y="38" class="a">work w</text></g>
  <g data-at="1"><text x="104" y="250" class="k sm">energy in = energy out</text></g>
  <g data-at="2"><text x="150" y="284" class="mid q">${qa[0]}</text><text x="150" y="284" class="mid ans">${qa[1]}</text></g>`,
  { done, css: `.ans{display:none}main:has(.ask .go:not([hidden])) .ans{display:inline}main:has(.ask .go:not([hidden])) .q{display:none}` });
P.comp = comp('T₁ in', 'T₂ out', ['w = ?', 'w = cp(T₂ − T₁)'], 'A compressor: air in at T₁, out at T₂, the shaft’s work w. The first law gives w = cp(T₂ − T₁).',
  'A compressor: air in at temperature T₁, out at T₂, with the shaft’s work w going in. The work is the unknown.');
P.comp2 = comp(`${f(T.T2, 2)} K`, `${f(T.T3, 1)} K`, ['w = ?', `w = ${f(KJ, 1)} kJ/kg`], `ESN 011’s core compression: air in at ${f(T.T2, 2)} K, out at ${f(T.T3, 1)} K; the shaft puts in ${f(KJ, 1)} kJ per kilogram.`,
  `ESN 011’s core compression: air in at ${f(T.T2, 2)} K, out at ${f(T.T3, 1)} K, with the shaft’s work going in. The work per kilogram is the unknown.`);

/* THE FULL BOOKS (step 8), drawn in a 380-wide box so its text renders larger. 0: the box with h₁ in, the shaft's work w,
   h₂ out. 1: heat q through the wall. 2: the speed terms, in and out. 3: in the compressor both fade (no heat; the speeds
   cancel), with the reason written, not struck through. */
P.full = P.svg(380, 260, 'The full energy books for one kilogram in steady flow: enthalpy h₁ and kinetic energy V₁²/2 in, plus heat q through the wall, plus the shaft’s work w, equal enthalpy h₂ and kinetic energy V₂²/2 out. In a compressor no heat crosses and the speeds in and out are about the same, so only the work is left.', `
  <g data-at="0"><rect x="130" y="62" width="120" height="96" rx="8" class="dash"/>
    <line x1="8" y1="110" x2="126" y2="110" class="ln" marker-end="url(#t1ah)"/><text x="12" y="96" class="lg">h₁</text>
    <line x1="254" y1="110" x2="372" y2="110" class="ln" marker-end="url(#t1ah)"/><text x="260" y="96" class="lg">h₂</text>
    <line x1="190" y1="4" x2="190" y2="58" class="a" marker-end="url(#t1ah)"/><text x="200" y="28" class="a lg">work w</text></g>
  <g data-at="1"><g class="qq"><path d="M160 214q-8-8 0-14t0-14 0-14 0-10" class="ln2" style="stroke:var(--temp-3);stroke-width:3" marker-end="url(#t1ah)"/><text x="174" y="200" class="hot lg">heat q</text></g></g>
  <g data-at="2"><g class="ke"><text x="4" y="142" class="lg">+ V₁²/2</text><text x="258" y="142" class="lg">+ V₂²/2</text>${[0, 1, 2].map(i => `<line x1="${268 + i * 34}" y1="${158 + (i % 2) * 5}" x2="${290 + i * 34}" y2="${158 + (i % 2) * 5}" class="ln2 spd"/>`).join('')}</g></g>
  <g data-at="3"><text x="4" y="238" class="lg">compressor: q = 0,</text><text x="4" y="258" class="lg">speeds cancel</text></g>`,
  { css: `.spd{animation:t1spd .9s linear infinite}@keyframes t1spd{from{transform:translateX(-8px);opacity:.3}to{transform:translateX(8px);opacity:1}}
  .qq,.ke{transition:opacity .6s}svg:has([data-at="3"].at) .qq,svg:has([data-at="3"].at) .ke{opacity:.6}` });

/* THE NOZZLE (step 9), a question: warmer or colder? 0: a big converging nozzle, slow warm air in. 1: no shaft, no heater.
   2: the air leaves much faster. The exit thermometer (colder) shows only once the question is answered. */
P.nozzle = P.svg(380, 260, 'A nozzle: slow, warm air comes in; there is no shaft and no heater; the air leaves much faster. Is it warmer or colder?', `
  <g data-at="0"><path d="M50 50L300 95L300 165L50 210Z" class="ln" style="fill:var(--stage-raise,var(--tile))"/><line x1="4" y1="130" x2="44" y2="130" class="ln" marker-end="url(#t1ah)"/>
    ${P.thermo(110, 175, 90, .8, '--temp-3')}<text x="50" y="250" class="lg">slow, warm</text></g>
  <g data-at="1"><text x="110" y="34" class="k lg">no shaft · no heater</text></g>
  <g data-at="2"><line x1="304" y1="130" x2="376" y2="130" class="a spd" style="stroke-width:5" marker-end="url(#t1ah)"/><text x="250" y="250" class="lg">fast</text></g>
  <g class="ans">${P.thermo(255, 160, 50, .4, '--temp-1')}<text x="300" y="250" class="lg">, colder</text></g>`,
  { done: 'A nozzle: slow, warm air comes in; with no shaft and no heater, the air leaves much faster and colder. The enthalpy it gives up becomes speed.',
    css: `.spd{animation:t1spd .9s linear infinite}@keyframes t1spd{from{transform:translateX(-6px)}to{transform:translateX(6px)}}.ans{display:none}main:has(.ask .go:not([hidden])) .ans{display:inline}` });
})();
