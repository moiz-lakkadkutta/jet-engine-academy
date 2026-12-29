/* m3 · the opening: a compressor with eight rows of blades, wrecked in a test run, and the wrong idea about why. The player is kit/fun/open.js; here are
   the words, the times, the drawings and the card. The machine is the NACA's eight-stage compressor, Langley, from 1938 on; every fact is from the two reports named in
   brief.md ("The opening"), with its page. The opening names nobody. It asks what broke the blades and does not say: the Watch's second step asks the same
   question, and its reply tells the answer. The machine is drawn after figure 2 of NACA Report 758 (upper half of the casing taken off), not to scale. */
(function () {
'use strict';
const { lin, svg, ACROSS } = window.JetOpen.draw, r1 = v => +v.toFixed(1), N = 8;

/* --- the machine from the side: drum, eight rows, casing with its bolts, the wide mouth at the left and the collector at the right --- */
const CY = 168, X0 = 96, PX = 25, TIP = 60, hub = i => 27 + i * 3, x = i => X0 + i * PX, both = f => [-1, 1].map(s => f(r => r1(CY + s * r))).join('');
const DRUM = `M58 ${CY - 9}Q70 ${CY - 24} ${X0 - 6} ${CY - hub(0)}L${x(N - 1) + 18} ${CY - hub(N - 1)}V${CY - 16}H336V${CY + 16}H${x(N - 1) + 18}V${CY + hub(N - 1)}L${X0 - 6} ${CY + hub(0)}Q70 ${CY + 24} 58 ${CY + 9}Z`;
const CASE = both(y => `M34 ${y(98)}Q56 ${y(TIP + 6)} 82 ${y(TIP + 4)}H296Q312 ${y(TIP + 4)} 322 ${y(92)}L344 ${y(92)}Q340 ${y(TIP - 14)} 344 ${y(30)}L356 ${y(30)}V${y(106)}H310Q306 ${y(TIP + 20)} 292 ${y(TIP + 18)}H84Q60 ${y(TIP + 20)} 46 ${y(104)}H34Z`);
const BOLTS = both(y => Array.from({ length: 9 }, (_, i) => `M${88 + i * 25} ${y(TIP + 18)}V${y(TIP + 25)}`).join(''));
const LEGS = `M62 ${CY + 84}V304M322 ${CY + 106}V304`;
/* one row: twisted blades that pass downwards; the drum behind them is round, so they stand closer together at its edges */
const blade = (X, y, h) => `M${r1(X - 5)} ${r1(y - h)}L${r1(X + 1)} ${r1(y - h)}L${r1(X + 7)} ${r1(y + h)}L${r1(X + 1)} ${r1(y + h)}Z`;
const row = i => { const P = 17, n = Math.ceil(2 * TIP / P) + 2; return Array.from({ length: n }, (_, k) => blade(x(i), CY - TIP - P + k * P, 6.4)).join(''); };
const stubs = i => both(y => `M${x(i) - 4} ${y(hub(i))}l3 ${0}l2 ${1}l3-1v1h-8Z`);
const rows = (from, to, cls) => Array.from({ length: to - from }, (_, k) => k + from).map(i => `<g class="${cls}" style="--i:${i}"><path class="tn" d="${row(i)}" fill="url(#jo-bl)" stroke="var(--jo-top)" stroke-width=".7"/></g>`).join('');
const clip = id => `<clipPath id="jo-${id}"><rect x="${X0 - 12}" y="${CY - TIP}" width="${N * PX + 8}" height="${2 * TIP}"/></clipPath>`;
const DEFS = id => `<defs>${lin('dr', [[0, 'metal-4'], [.28, 'metal-1'], [.6, 'metal-3'], [1, 'metal-4']])}${lin('bl', [[0, 'metal-2'], [1, 'metal-1']], ACROSS)}${lin('cs', [[0, 'metal-1'], [1, 'metal-3']])}${lin('sd', [[0, 'top', .75], [.35, 'top', 0], [.65, 'top', 0], [1, 'top', .8]])}${clip(id)}</defs>`;
const body = id => `<path d="${LEGS}" stroke="var(--jo-metal-3)" stroke-width="13" stroke-linecap="round"/><path d="M-900 306H1300" stroke="var(--jo-metal-3)" stroke-width="5"/>`;
const cas = `<path d="${BOLTS}" stroke="var(--jo-metal-2)" stroke-width="7"/><path d="${CASE}" fill="url(#jo-cs)" stroke="var(--jo-top)" stroke-width="1.5"/>`;
const drum = `<path d="${DRUM}" fill="url(#jo-dr)" stroke="var(--jo-top)" stroke-width="1"/>`, shade = `<rect x="${X0 - 12}" y="${CY - TIP}" width="${N * PX + 8}" height="${2 * TIP}" fill="url(#jo-sd)"/>`;
const air = (n, cls = '') => `<g class="${cls}">${[-34, -46, 34, 46].map((d, i) => `<path class="in" style="--i:${i % 3}" d="M8 ${CY + d}h30m-8-6l8 6l-8 6" fill="none" stroke="var(--jo-cold)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`;

/* 1 · the plan on paper: one row, then all eight */
const bp = d => `<path d="${d}" fill="none" stroke="var(--jo-plan)" stroke-width="2.2" stroke-linejoin="round"/>`, col = i => bp(both(y => `M${x(i) - 5} ${y(hub(i))}H${x(i) + 7}V${y(TIP)}H${x(i) - 5}Z`));
const PLAN = svg('plan', 'A drawing on blue paper: a compressor from the side. First it has one row of blades, then eight rows, one behind the other.',
  `<rect x="14" y="24" width="372" height="292" rx="5" fill="var(--jo-blue)" stroke="var(--jo-plan)" stroke-width="2"/><path d="${Array.from({ length: 11 }, (_, i) => `M${14 + i * 34} 24V316`).join('')}${Array.from({ length: 8 }, (_, i) => `M14 ${50 + i * 34}H386`).join('')}" stroke="var(--jo-plan)" stroke-width=".7" opacity=".28"/>
${bp(DRUM)}${bp(CASE)}${bp(BOLTS)}<path d="M24 ${CY}H376" stroke="var(--jo-plan)" stroke-width="1" stroke-dasharray="14 5 3 5"/><g class="first">${col(0)}</g>
<g class="o-on k-year"><text x="200" y="54" text-anchor="middle" style="font-size:26px">1938</text></g>
${Array.from({ length: N - 1 }, (_, k) => `<g class="o-on k-rows more" style="--i:${k}">${col(k + 1)}</g>`).join('')}<g class="o-on k-rows"><text x="184" y="304" text-anchor="middle">eight rows</text></g>`);

/* 2 · the test: it runs, then the blades fly. 4 · and it runs again */
const LOST = [2, 3, 4, 5], SH = [[150, 128, -70, 96, 200], [166, 196, -58, 62, -260], [176, 150, -20, 118, 320], [190, 118, 12, 150, -180], [196, 206, 26, 60, 240], [208, 160, 62, 108, -300], [222, 132, 80, 134, 220], [230, 190, 92, 78, -200], [204, 180, -96, 84, 280], [172, 172, 118, 94, 340]];
const RUN = svg('run', 'The compressor in its test hall, with the upper half of its casing off so that you can look in. Its eight rows of blades spin. Then blades in the middle rows break off and fly out.',
  `${DEFS('c1')}${body()}<g class="mach">${air(1, 'stopA')}${drum}<g clip-path="url(#jo-c1)">${[0, 1, 6, 7].map(i => rows(i, i + 1, 'keep')).join('')}${LOST.map(i => rows(i, i + 1, 'lost')).join('')}<g class="o-on k-bang" fill="var(--jo-metal-2)">${LOST.map(i => `<path d="${stubs(i)}"/>`).join('')}</g></g>${shade}${cas}</g>
<g class="shards">${SH.map(([a, b, dx, dy, r]) => `<path class="sh" style="--dx:${dx}px;--dy:${dy}px;--r:${r}deg" d="${blade(a, b, 8)}" fill="var(--jo-metal-1)" stroke="var(--jo-top)" stroke-width="1"/>`).join('')}</g>
<g class="o-on k-bang"><path class="burst" d="M190 96L198 122L222 110L214 136L242 142L217 154L232 178L205 170L196 198L184 171L158 182L170 156L142 146L169 138L158 112L183 122Z" fill="none" stroke="var(--jo-hot)" stroke-width="5" stroke-linejoin="round"/></g>`);

/* 3 · one broken blade, close up */
const BIT = svg('bit', 'One broken blade, close up. Its upper part is gone. Was it too weak?',
  `<defs>${lin('bb', [[0, 'metal-3'], [.45, 'metal-1'], [1, 'metal-3']], ACROSS)}</defs><path d="M-900 286H1300V900H-900Z" fill="var(--jo-metal-4)"/><path d="M118 286V262H282V286Z" fill="var(--jo-metal-3)" stroke="var(--jo-top)" stroke-width="2"/><path d="M150 262Q146 200 158 138L172 150L184 126L200 152L214 132L228 146Q240 206 244 262Z" fill="url(#jo-bb)" stroke="var(--jo-top)" stroke-width="2"/><path d="M158 138L172 150L184 126L200 152L214 132L228 146" fill="none" stroke="var(--jo-text)" stroke-width="3" stroke-linejoin="round"/>
<g class="tipoff"><path d="M160 116L174 128L186 104L202 130L216 110L228 122Q222 78 210 44Q188 34 172 48Q162 82 160 116Z" fill="url(#jo-bb)" stroke="var(--jo-top)" stroke-width="2"/></g>
<g class="o-on k-weak"><text x="304" y="150" text-anchor="middle" style="font-size:26px">too weak?</text></g>`);
const WORK = svg('work', 'The compressor again, whole, with all its eight rows of blades spinning. Air goes in at the left. A gauge on the casing shows the pressure.',
  `${DEFS('c2')}${body()}${air(2)}${drum}<g clip-path="url(#jo-c2)">${rows(0, N, 'keep')}</g>${shade}${cas}<path d="M330 62V44" stroke="var(--jo-metal-2)" stroke-width="6"/><circle cx="330" cy="26" r="23" fill="var(--jo-paper)" stroke="var(--jo-metal-3)" stroke-width="4"/><path d="M315 33A17 17 0 1 1 345 33" fill="none" stroke="var(--jo-ink)" stroke-width="2.5"/><path class="hand" d="M328.500 26L330 11L331.500 26Z" fill="var(--jo-tail)" stroke="var(--jo-tail)" stroke-width="2"/>
<g class="o-on k-works"><text x="180" y="52" text-anchor="middle">better!</text></g><g class="o-on k-what"><circle class="glow" cx="184" cy="${CY}" r="42" fill="var(--jo-top)" stroke="var(--jo-sun)" stroke-width="4"/><text x="184" y="${CY + 20}" text-anchor="middle" style="font-size:58px">?</text></g>`);

/* 5 · our own engine: the course's 3D engine, drawn once by fun/engine-picture.mjs; under it one row after the other, each squeezing the air a little more */
const E = window.M3_ENGINE, EW = 336, EH = r1(EW * E.h / E.w), BX = i => 78 + i * 42, bar = i => 16 + i * 10;
const ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open, with a ring round its compressor. Under it, rows of blades come in one after the other, and the air behind each row is squeezed a little more.',
  `<image href="${E.src}" x="32" y="-6" width="${EW}" height="${EH}"/><text x="352" y="30" text-anchor="middle" style="font-size:20px">ESN 011</text><g class="o-on k-ours"><ellipse class="glow" cx="${r1(32 + 458 / 900 * EW)}" cy="${r1(-6 + 282 / 594 * EH)}" rx="42" ry="33" fill="none" stroke="var(--jo-sun)" stroke-width="4"/></g>
<path d="M40 318H360" stroke="var(--jo-metal-3)" stroke-width="4" stroke-linecap="round"/>${Array.from({ length: 7 }, (_, i) => `<g class="o-on k-${i ? 'stack' : 'one'} pile" style="--i:${i}"><rect x="${BX(i) - 17}" y="${318 - bar(i)}" width="34" height="${bar(i)}" fill="var(--jo-cool)" opacity="${r1(.35 + i * .09)}"/><path d="${blade(BX(i) - 1, 300, 13)}" fill="var(--jo-metal-1)" stroke="var(--jo-top)" stroke-width="1.5"/></g>`).join('')}<g class="o-on k-one"><text x="60" y="262" text-anchor="middle" style="font-size:22px">one row</text></g><g class="o-on k-stack"><text x="352" y="232" text-anchor="end" style="font-size:22px">more and more</text></g>`);

const LINES = [
  { t: 0, scene: 'plan', say: 'This really happened. In 1938, two engineers want to squeeze air with spinning blades.', moves: { year: 1.86 } },
  { t: 6.27, scene: 'plan', say: 'One row isn’t enough. So they plan eight, one behind the other.', moves: { rows: 2.12 } },
  { t: 10.76, scene: 'run', say: 'The first tests go well. Then, in one run... the blades are wrecked!', moves: { bang: 3.48 } },
  { t: 16.15, scene: 'bit', say: 'Too weak? One engineer thinks so, and gives up.', moves: { weak: 0.22 } },
  { t: 19.88, scene: 'work', say: 'Others go on, and make the machine better. So what broke those blades?', moves: { works: 1.43, what: 2.68 } },
  { t: 24.67, scene: 'esn', say: 'Our engine squeezes air that way, too.', moves: { ours: 0.19 } },
  { t: 26.92, scene: 'esn', say: 'Let’s find out how much one row can do... and then stack them ourselves!', moves: { one: 0.96, stack: 2.39 } }];

const CSS = `.jo{--jo-plan:var(--fun-plan,#8fbcf0);--jo-blue:color-mix(in srgb,var(--jo-high) 62%,var(--jo-top));--jo-back:linear-gradient(var(--jo-top),color-mix(in srgb,var(--jo-metal-3) 52%,var(--jo-top)) 52%,var(--jo-top))}
.jo .tn{animation:m3o-turn .34s linear infinite}.jo .more{transition-delay:calc(var(--i)*.13s)}.jo .pile{transition-delay:calc(var(--i)*.2s)}
.jo .sh{opacity:0;transform-box:fill-box;transform-origin:center}.m-bang .sh{animation:m3o-fly 1.1s cubic-bezier(.2,.7,.5,1) both}.m-bang .lost,.m-bang .stopA{opacity:0;transition:opacity .12s}.m-bang .s-run .keep .tn{animation-play-state:paused}.m-bang .mach{animation:m3o-jolt .09s linear 7 alternate}.m-bang .burst{animation:m3o-burst .9s ease-out both;transform-origin:192px 146px}
.jo .tipoff{transform:translate(70px,150px) rotate(74deg);transform-origin:194px 90px}
.jo .hand{transform-origin:330px 26px;transform:rotate(-95deg);transition:transform 1.4s ease-out}.m-works .hand{transform:rotate(60deg)}
@keyframes m3o-turn{to{transform:translateY(17px)}}@keyframes m3o-fly{from{opacity:1;transform:none}to{opacity:1;transform:translate(var(--dx),var(--dy)) rotate(var(--r))}}@keyframes m3o-jolt{from{transform:translate(-3px,1px)}to{transform:translate(3px,-2px)}}@keyframes m3o-burst{from{opacity:1;transform:scale(.3)}60%{opacity:1}to{opacity:0;transform:scale(1.5)}}
@media (prefers-reduced-motion:reduce){.m-bang .sh{opacity:1!important;transform:translate(var(--dx),var(--dy)) rotate(var(--r))}}html.rm .m-bang .sh{opacity:1!important;transform:translate(var(--dx),var(--dy)) rotate(var(--r))}`;

window.JetOpen.make({ id: 'm3', lines: LINES, end: 30.39, css: CSS, voice: () => window.M3_OPEN_VOICE,
  scenes: { plan: PLAN, run: RUN, bit: BIT, work: WORK, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course. Its compressor squeezes the air before the fire.',
    can: 'At the end you can say how much one stage can do, count the stages a compressor needs, and find how hot the air gets and how long the blades are.' } });
})();
