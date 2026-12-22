/* t1 pictures · the opening: the pump (step 1), ESN 011 on the test stand (steps 2–3) and the two myths (step 4).
   Style: Kurzgesagt-like flat shapes on the dark stage. The temperature of air is drawn only in JetTemp tokens, so the
   pump's warm foot and the compressor's hot exit are the same colours the rest of the course uses for those kelvins. */
(function () {
'use strict';
const LP = window.LP, T = window.T1, f = LP.f, P = window.T1P;

/* PUMP. A slow stroke that repeats (the home's opening picture and step 1): down, the air under the piston is squeezed and the
   glow at the bottom grows just behind it; up, the air spreads and the glow eases. The words hold still. Sentence 0: the handle strokes, the air under the piston is squeezed (the dots crowd to the bottom). Sentence 1:
   the bottom of the barrel glows warm. Sentence 2: the question, and "no flame". Reduced motion: the piston rests half
   way down, the dots still. */
P.pump = P.svg(460, 300, 'A bicycle pump connected to a tyre. The piston pushes down; the air under it is squeezed into the bottom of the barrel, which glows warm. No flame anywhere.', `
  <line x1="120" y1="262" x2="276" y2="262" class="ln"/><rect x="170" y="70" width="56" height="186" rx="4" class="ln"/>
  <path d="M226 238C268 250 300 262 328 232" class="ln2"/><circle cx="378" cy="190" r="52" class="ln2"/><circle cx="378" cy="190" r="34" class="ln2"/>
  <g data-at="0"><g class="pst"><line x1="146" y1="40" x2="250" y2="40" class="ln" stroke-linecap="round"/><line x1="198" y1="40" x2="198" y2="110" class="ln"/><rect x="173" y="108" width="50" height="9" class="metal"/></g>
    <g class="air">${[[186, 140], [208, 160], [190, 185], [212, 205], [184, 225], [204, 240], [196, 128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" class="cold" style="--sq:${((252 - y) * .55).toFixed(1)}px"/>`).join('')}</g>
    <text x="246" y="150" class="k">push</text><line x1="252" y1="160" x2="252" y2="206" class="ln2" marker-end="url(#t1ah)"/></g>
  <g data-at="1"><rect x="173" y="196" width="50" height="58" fill="url(#t1glow)" class="glo"/>
    <path d="M152 222q-8-12 0-24t0-24M244 222q8-12 0-24t0-24" class="hot" style="fill:none;stroke:var(--temp-3);stroke-width:2.5"/><text x="96" y="236" class="hot">hot</text></g>
  <g data-at="2"><text x="300" y="72" class="big">?</text><text x="282" y="104" class="k">no flame</text></g>`,
  { defs: '<linearGradient id="t1glow" x1="0" y1="1" x2="0" y2="0"><stop offset="0" style="stop-color:var(--temp-3)"/><stop offset="1" style="stop-color:var(--temp-3);stop-opacity:0"/></linearGradient>',
    css: `.pst{animation:t1pst 3.6s ease-in-out infinite}.air circle{animation:t1air 3.6s ease-in-out infinite}.glo{animation:t1glo 3.6s ease-in-out infinite}
  @keyframes t1pst{0%,100%{transform:translateY(0)}50%{transform:translateY(74px)}}@keyframes t1air{0%,100%{transform:none}50%{transform:translateY(var(--sq))}}@keyframes t1glo{0%,8%,100%{opacity:.6}56%{opacity:1}}
  @media (prefers-reduced-motion:reduce){.pst,.air circle,.glo{animation:none}.pst{transform:translateY(37px)}.air circle{transform:translateY(calc(var(--sq) / 2))}}html.rm .pst{transform:translateY(37px)}html.rm .air circle{transform:translateY(calc(var(--sq) / 2))}` });

/* ENGINE. ESN 011's core, cut along its axis (upper half: the passage the core air takes), not to scale. Sentence 0: the
   compressor, combustor and turbine. 1: the test stand, at take-off power. 2: the probe behind the last compressor blade.
   3: its reading, and the core air coloured by temperature along the compressor (JetTemp, cold to T3). 4: the flame,
   ahead of the probe: the air has not reached the fire yet. */
const ENG = (() => {
  const cas = 'M40 70L230 118', hub = 'M40 168L230 150', rows = [60, 86, 112, 138, 164, 190, 214];
  const blade = x => { const t = 70 + (x - 40) * 48 / 190, b = 168 - (x - 40) * 18 / 190; return `<line x1="${x}" y1="${(t + 3).toFixed(1)}" x2="${x}" y2="${(b - 3).toFixed(1)}" class="ln2"/>`; };
  return `<line x1="20" y1="200" x2="440" y2="200" class="dash"/><text x="22" y="222" class="k sm">axis</text>
  <g data-at="0"><path d="M40 70L40 168L230 150L230 118Z" fill="url(#t1band0)" class="bandc"/><path d="${cas}" class="ln"/><path d="${hub}" class="ln"/>${rows.map(blade).join('')}
    <path d="M230 118L320 118L320 150L230 150" class="ln"/><path d="M320 118L420 96M320 150L420 160" class="ln"/>${[340, 362, 384, 406].map(x => `<line x1="${x}" y1="${(118 - (x - 320) * .22 + 3).toFixed(1)}" x2="${x}" y2="${(150 + (x - 320) * .1 - 3).toFixed(1)}" class="ln2"/>`).join('')}
    <text x="84" y="58" class="k">compressor</text><text x="238" y="106" class="k">combustor</text><text x="356" y="88" class="k">turbine</text>
    <text x="0" y="56" class="cold">${f(T.T2C)} °C</text><line x1="0" y1="190" x2="36" y2="190" class="ln2" marker-end="url(#t1ah)"/><text x="0" y="182" class="k sm">air</text></g>
  <g data-at="1"><path d="M150 230L134 270M300 230L316 270M110 270L340 270" class="ln2"/><text x="60" y="298" class="k sm">test stand, take-off power</text></g>
  <g data-at="2"><line x1="232" y1="66" x2="232" y2="132" class="a"/><circle cx="232" cy="134" r="4.5" style="fill:var(--ink)"/><text x="222" y="80" class="a" text-anchor="end">probe</text></g>
  <g data-at="3"><path d="M40 70L40 168L230 150L230 118Z" fill="url(#t1band)" opacity=".75"/><text x="242" y="58" class="big hot">${f(T.T3C)} °C</text></g>
  <g data-at="4"><path d="M262 145c-6-10 2-16 6-24 2 8 8 10 6 18 4-4 4-8 3-12 6 6 8 14 4 18z" style="fill:var(--temp-4)"/><text x="200" y="186" class="k sm">fire: still ahead</text></g>`;
})();
P.engine = P.svg(460, 300, `ESN 011’s core cut open on the test stand: compressor, combustor, turbine. A probe behind the last compressor blade reads ${f(T.T3C)} °C; the air came in at ${f(T.T2C)} °C, and the flame is further on, in the combustor.`, ENG,
  { defs: '<linearGradient id="t1band" x1="0" x2="1"><stop offset="0" style="stop-color:var(--temp-1)"/><stop offset=".55" style="stop-color:var(--temp-2)"/><stop offset="1" style="stop-color:var(--temp-3)"/></linearGradient><linearGradient id="t1band0"><stop offset="0" style="stop-color:var(--temp-1);stop-opacity:.25"/></linearGradient>',
    css: '@media (max-width:600px){svg.t1:has(.bandc) text{font-size:25px}svg.t1:has(.bandc) text.sm{font-size:24px}svg.t1:has(.bandc) text.big{font-size:36px}}' });   /* height-bound on a phone: labels ≥ 14 px on screen */

/* MYTHS. 0: the pump again. 1: where the piston rubs (all along the barrel). 2: where it is hot (the bottom, squeezed most).
   3: a dive tank's thermometer falls from hot to room temperature while the tank stays full. 4: the line that settles it. */
P.myth = P.svg(460, 300, 'Two myths. A pump: the piston rubs all along the barrel, but only the bottom, where the air is squeezed most, is hot. A full dive tank: hot while it fills, then it cools to room temperature while still at high pressure.', `
  <g data-at="0"><rect x="70" y="60" width="56" height="180" rx="4" class="ln"/><rect x="73" y="126" width="50" height="9" class="metal"/><line x1="98" y1="40" x2="98" y2="126" class="ln"/><line x1="56" y1="40" x2="140" y2="40" class="ln"/></g>
  <g data-at="1"><path d="M140 66v168" class="dash"/><text x="148" y="100" class="k sm">piston rubs</text><text x="148" y="120" class="k sm">all along</text></g>
  <g data-at="2"><rect x="73" y="190" width="50" height="47" fill="url(#t1glow2)"/><text x="148" y="214" class="hot sm">hottest:</text><text x="148" y="234" class="hot sm">squeezed most</text></g>
  <g data-at="3"><rect x="300" y="86" width="64" height="168" rx="30" class="ln"/><rect x="322" y="66" width="20" height="22" class="ln2"/><text x="282" y="28" class="k sm">a full dive tank</text>
    <g class="th">${P.thermo(404, 230, 120, 293.15, { fid: 'tf', max: T.thWarm, ends: true })}</g><text x="292" y="52" class="k sm">still full, cools</text></g>
  <g data-at="4"><text x="20" y="290" class="a">doing the squeezing heats it</text></g>`,
  { defs: '<linearGradient id="t1glow2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" style="stop-color:var(--temp-3)"/><stop offset="1" style="stop-color:var(--temp-3);stop-opacity:0"/></linearGradient>',
    css: `.tf{transform-box:fill-box;transform-origin:50% 100%}[data-at="3"].at .tf{animation:t1cool 3.5s ease-in-out both}
  @keyframes t1cool{0%,25%{transform:scaleY(2.6);fill:var(--temp-3)}100%{transform:scaleY(1);fill:var(--temp-1)}}` });
})();
