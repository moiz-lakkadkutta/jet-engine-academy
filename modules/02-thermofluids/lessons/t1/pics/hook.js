/* t1 pictures · the opening: the pump (step 1), ESN 011 on the test stand (steps 2–3) and the two myths (step 4; until the learner has answered, only the question's own tank).
   Style of steps 2–4: Kurzgesagt-like flat shapes on the dark stage. The temperature of air is drawn only in JetTemp tokens, so the
   pump's warm foot and the compressor's hot exit are the same colours the rest of the course uses for those kelvins. */
(function () {
'use strict';
const LP = window.LP, T = window.T1, f = LP.f, P = window.T1P;

/* PUMP (owner-approved 2026-12-22; style: soft metal, rubber and glass, one light from the upper left). The home's opening
   picture and step 1, a slow stroke that repeats: down, the air under the piston is squeezed, warms and glows; up, it spreads and
   cools. The word beside it follows the air: "cold" while it is blue, "hot" while it is warm. Sentence 0: the handle strokes.
   1: the glow and the word. 2: the question, and "no flame". */
{ const g = window.JetPics.metal;
let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
const S = 95, B = 268, H0 = 122, H1 = H0 - S;                       // stroke, barrel floor, gas height before and after
const mol = Array.from({ length: 17 }, (_, i) => { const u = (i + .6) / 17.4, x = 118 + ((i * .618 + .3) % 1) * 44 + R() * 2 - 1, y = B - 5 - u * (H0 - 11);
  const dy = (u * (H0 - 11)) * (1 - (H1 - 9) / (H0 - 11)); return `<g class="sq" style="--d:${dy.toFixed(1)}px"><circle class="mo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.3" style="--jx:${(R() * 9 - 4.5).toFixed(1)}px;--jy:${(R() * 5 - 2.5).toFixed(1)}px;animation-duration:3.6s,${(.55 + R() * .5).toFixed(2)}s"/></g>`; }).join('');
const cx = 352, cy = 186, sp = Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, b = a + (i % 2 ? .42 : -.42); return `<line x1="${(cx + 9 * Math.cos(b)).toFixed(1)}" y1="${(cy + 9 * Math.sin(b)).toFixed(1)}" x2="${(cx + 65 * Math.cos(a)).toFixed(1)}" y2="${(cy + 65 * Math.sin(a)).toFixed(1)}"/>`; }).join('');
const tread = Array.from({ length: 60 }, (_, i) => { const a = i * Math.PI / 30; return `<line x1="${(cx + 83 * Math.cos(a)).toFixed(1)}" y1="${(cy + 83 * Math.sin(a)).toFixed(1)}" x2="${(cx + 87 * Math.cos(a + .03)).toFixed(1)}" y2="${(cy + 87 * Math.sin(a + .03)).toFixed(1)}"/>`; }).join('');
const CSS = `svg.t1p.t1p text{font:500 19px var(--f-ui);fill:var(--ink)}svg.t1p.t1p text.k{fill:${g(81)}}svg.t1p.t1p text.hot{fill:var(--temp-3);font-weight:600}svg.t1p.t1p text.wc{fill:var(--temp-1);font-weight:600;animation:t1pwc 3.6s linear infinite}svg.t1p.t1p text.wh{animation:t1pwh 3.6s linear infinite}@keyframes t1pwc{0%,20%{opacity:1}25%,71%{opacity:0}76%,100%{opacity:1}}@keyframes t1pwh{0%,25%{opacity:0}30%,62%{opacity:1}67%,100%{opacity:0}}svg.t1p.t1p text.big{font:700 40px var(--f-ui)}
/* each part's own style is its still picture (reduced motion): the piston pushed down, the air squeezed, warm and "hot" */
svg.t1p.t1p :is(.pst,.sq,.gas,.mo,.halo,.arr){animation:3.6s linear infinite}svg.t1p.t1p .pst{transform:translateY(${S}px);animation-name:t1pst}svg.t1p.t1p .sq{transform:translateY(var(--d));animation-name:t1psq}svg.t1p.t1p .gas{transform:scaleY(${(H1 / H0).toFixed(4)});transform-origin:0 268px;fill:var(--temp-3);fill-opacity:.62;animation-name:t1pgas}svg.t1p.t1p .mo{fill:var(--temp-6);animation-name:t1pmo,t1pji;animation-timing-function:linear,ease-in-out;animation-direction:normal,alternate}svg.t1p.t1p .halo{animation-name:t1pha}svg.t1p.t1p .arr{animation-name:t1parr}svg.t1p.t1p text.wc{opacity:0}
@keyframes t1pst{0%{transform:none;animation-timing-function:cubic-bezier(.5,0,.3,1)}40%,54%{transform:translateY(${S}px);animation-timing-function:cubic-bezier(.45,0,.4,1)}96%,100%{transform:none}}
@keyframes t1psq{0%{transform:none;animation-timing-function:cubic-bezier(.5,0,.3,1)}40%,54%{transform:translateY(var(--d));animation-timing-function:cubic-bezier(.45,0,.4,1)}96%,100%{transform:none}}
@keyframes t1pgas{0%{transform:none;fill:var(--temp-1);fill-opacity:.3;animation-timing-function:cubic-bezier(.5,0,.3,1)}40%,54%{transform:scaleY(${(H1 / H0).toFixed(4)});fill:var(--temp-3);fill-opacity:.62;animation-timing-function:cubic-bezier(.45,0,.4,1)}96%,100%{transform:none;fill:var(--temp-1);fill-opacity:.3}}
@keyframes t1pmo{0%,8%{fill:var(--temp-1)}22%{fill:var(--temp-2)}30%,62%{fill:var(--temp-6)}72%{fill:var(--temp-2)}96%,100%{fill:var(--temp-1)}}
@keyframes t1pji{from{translate:calc(var(--jx)*-1) calc(var(--jy)*-1)}to{translate:var(--jx) var(--jy)}}
@keyframes t1pha{0%,12%{opacity:.18}42%,56%{opacity:1}100%{opacity:.18}}@keyframes t1parr{0%,62%,100%{opacity:.45}8%,40%{opacity:1}}
@media (prefers-reduced-motion:reduce){svg.t1p.t1p *{animation:none!important}}html.rm svg.t1p.t1p *{animation:none!important}`;
P.pump = `<svg class="t1p" viewBox="0 0 460 300" role="img" aria-label="A bicycle pump connected to a tyre. The piston pushes down; the air under it is squeezed into the bottom of the barrel, which glows warm. No flame anywhere.">
<defs>
<linearGradient id="t1pme" x1="0" x2="1"><stop offset="0" stop-color="${g(37)}"/><stop offset=".28" stop-color="${g(95)}"/><stop offset=".5" stop-color="${g(69)}"/><stop offset="1" stop-color="${g(23)}"/></linearGradient>
<linearGradient id="t1pmv" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${g(89)}"/><stop offset=".45" stop-color="${g(58)}"/><stop offset="1" stop-color="${g(23)}"/></linearGradient>
<linearGradient id="t1pru" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${g(35)}"/><stop offset=".5" stop-color="${g(16)}"/><stop offset="1" stop-color="${g(8)}"/></linearGradient>
<linearGradient id="t1pgl" x1="0" x2="1"><stop offset="0" stop-color="${g(100)}" stop-opacity=".38"/><stop offset=".16" stop-color="${g(100)}" stop-opacity=".07"/><stop offset=".8" stop-color="${g(100)}" stop-opacity=".03"/><stop offset="1" stop-color="${g(100)}" stop-opacity=".24"/></linearGradient>
<radialGradient id="t1pha"><stop offset="0" stop-color="var(--temp-3)" stop-opacity=".6"/><stop offset=".5" stop-color="var(--temp-3)" stop-opacity=".17"/><stop offset="1" stop-color="var(--temp-3)" stop-opacity="0"/></radialGradient>
<radialGradient id="t1pfl"><stop offset="0" stop-color="${g(14)}"/><stop offset="1" stop-color="${g(14)}" stop-opacity="0"/></radialGradient>
<radialGradient id="t1pty"><stop offset=".78" stop-color="${g(7)}"/><stop offset=".89" stop-color="${g(30)}"/><stop offset="1" stop-color="${g(10)}"/></radialGradient>
<clipPath id="t1pin"><rect x="110" y="131" width="60" height="137" rx="3"/></clipPath>
<marker id="t1par" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs><style>${CSS}</style><rect width="460" height="300" fill="none"/>
<ellipse cx="238" cy="284" rx="214" ry="15" fill="url(#t1pfl)"/>
<g class="wheel"><circle cx="${cx}" cy="${cy}" r="77" fill="none" stroke="url(#t1pty)" stroke-width="20"/><g stroke="${g(45)}" stroke-width="1.6" opacity=".7">${tread}</g>
<circle cx="${cx}" cy="${cy}" r="66" fill="none" stroke="url(#t1pmv)" stroke-width="5"/><g stroke="${g(73)}" stroke-width="1" opacity=".75">${sp}</g><circle cx="${cx}" cy="${cy}" r="10" fill="url(#t1pmv)"/><circle cx="${cx}" cy="${cy}" r="4" fill="${g(8)}"/></g>
<path d="M172 262C205 262 214 283 244 279S274 236 301 217" fill="none" stroke="${g(7)}" stroke-width="9" stroke-linecap="round"/><path d="M172 262C205 262 214 283 244 279S274 236 301 217" fill="none" stroke="${g(35)}" stroke-width="6" stroke-linecap="round"/><path d="M172 260.500C205 260.500 214 281.500 244 277.500S273 234.500 300 215.500" fill="none" stroke="${g(65)}" stroke-width="1.200" opacity=".7"/>
<g transform="translate(303 215) rotate(-34)"><rect x="-6" y="-5" width="17" height="10" rx="2.500" fill="url(#t1pmv)"/><rect x="11" y="-2.500" width="7" height="5" fill="${g(82)}"/></g>
<g data-at="1"><ellipse class="halo" cx="140" cy="246" rx="84" ry="54" fill="url(#t1pha)"/></g>
<g clip-path="url(#t1pin)"><rect x="110" y="131" width="60" height="137" fill="${g(3)}"/><rect class="gas" x="110" y="146" width="60" height="122"/>${mol}</g>
<g data-at="0"><g class="pst"><rect x="136.500" y="24" width="7" height="116" fill="url(#t1pme)"/><g><rect x="110.500" y="136" width="59" height="10" rx="2" fill="url(#t1pme)"/><rect x="110" y="139.500" width="60" height="3" fill="${g(8)}"/></g>
<rect x="96" y="17" width="88" height="8" rx="4" fill="url(#t1pmv)"/><rect x="84" y="14" width="34" height="14" rx="7" fill="url(#t1pru)" stroke="${g(45)}" stroke-width=".8"/><rect x="162" y="14" width="34" height="14" rx="7" fill="url(#t1pru)" stroke="${g(45)}" stroke-width=".8"/></g></g>
<rect x="107" y="131" width="66" height="138" rx="4" data-obj="barrel" fill="url(#t1pgl)" stroke="${g(100)}" stroke-opacity=".55" stroke-width="1.500"/><rect x="113" y="136" width="4" height="126" rx="2" fill="${g(100)}" opacity=".2"/>
<rect x="102" y="123" width="76" height="11" rx="3" fill="url(#t1pme)"/><rect x="102" y="265" width="76" height="11" rx="3" fill="url(#t1pme)"/><path d="M84 284q2-9 18-9h76q16 0 18 9z" fill="url(#t1pmv)"/>
<g data-at="0"><text x="24" y="44" class="k" data-by="stroke">push</text><line class="arr" data-obj="stroke" x1="46" y1="56" x2="46" y2="104" stroke="var(--ink)" stroke-width="3" marker-end="url(#t1par)"/></g>
<g data-at="1"><text x="86" y="250" text-anchor="end" class="wc" data-by="barrel">cold</text><text x="86" y="250" text-anchor="end" class="hot wh" data-by="barrel">hot</text></g>
<g data-at="2"><text x="246" y="64" class="big">?</text><text x="280" y="59" class="k">no flame</text></g></svg>`; }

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
P.myth = P.svg(482, 300, 'A dive tank, pumped full, on a shelf. A night goes by. How warm is the air inside in the morning?', `
  <g class="ask1"><rect x="120" y="70" width="84" height="190" rx="38" class="ln"/><rect x="148" y="44" width="28" height="28" class="ln2"/><path d="M70 263H262" class="ln"/><text x="70" y="290" class="k">pumped full</text><path d="M334 62a34 34 0 1 0 30 50a28 28 0 0 1-30-50z" class="moon"/><text x="288" y="176" class="k">one night later</text><text x="322" y="240" class="big">? °C</text></g>
  <g data-at="0"><rect x="70" y="60" width="56" height="180" rx="4" class="ln"/><rect x="73" y="126" width="50" height="9" class="metal"/><line x1="98" y1="40" x2="98" y2="126" class="ln"/><line x1="56" y1="40" x2="140" y2="40" class="ln"/></g>
  <g data-at="1"><path d="M140 66v168" class="dash"/><text x="148" y="100" class="k sm">piston rubs</text><text x="148" y="120" class="k sm">all along</text></g>
  <g data-at="2"><rect x="73" y="190" width="50" height="47" fill="url(#t1glow2)"/><text x="148" y="214" class="hot sm">hottest:</text><text x="148" y="234" class="hot sm">squeezed most</text></g>
  <g data-at="3"><rect x="322" y="86" width="64" height="168" rx="30" class="ln"/><rect x="344" y="66" width="20" height="22" class="ln2"/><text x="304" y="28" class="k sm">a full dive tank</text>
    <g class="th">${P.thermo(426, 230, 120, 293.15, { fid: 'tf', max: T.thWarm, ends: true })}</g><text x="314" y="52" class="k sm">still full, cools</text></g>
  <g data-at="4"><text x="20" y="290" class="a">doing the squeezing heats it</text></g>`,
  { defs: '<linearGradient id="t1glow2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" style="stop-color:var(--temp-3)"/><stop offset="1" style="stop-color:var(--temp-3);stop-opacity:0"/></linearGradient>',
    done: 'Two myths. A pump: the piston rubs all along the barrel, but only the bottom, where the air is squeezed most, is hot. A full dive tank: hot while it fills, then it cools to room temperature while still at high pressure.',
    css: `.moon{fill:var(--tri-2,var(--ink-2))}main:has(.ask .go:not([hidden])) .ask1{display:none}main:not(:has(.ask .go:not([hidden]))) .ask1 ~ g{visibility:hidden}
  .tf{transform-box:fill-box;transform-origin:50% 100%}[data-at="3"].at .tf{animation:t1cool 3.5s ease-in-out both}
  @keyframes t1cool{0%,25%{transform:scaleY(2.6);fill:var(--temp-3)}100%{transform:scaleY(1);fill:var(--temp-1)}}` });
})();
