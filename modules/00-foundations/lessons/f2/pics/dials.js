/* f2 pictures · the two dials: the hook (a tank gauge that falls to half while the aircraft climbs away, and a flow gauge
   nobody has read), the guess, and the end card (the slope turns the tank into the flow, the area turns it back). */
(function () {
'use strict';
const F = window.F2, P = window.F2P, { T, L, G, now, done, dial, ang, DIALCSS, plane, svg, TANK, f, r1 } = P;
const W = 440, KG = v => `${f(v)} kg`;
const FLOW = (x, y, r, value, cls) => ({ x, y, r, min: 0, max: 3, major: [[0, '0'], [1, '1'], [2, '2'], [3, '3']], minor: 5, title: 'kg/s', value, cls });

/* the opening picture's gauges are real ones: a turned metal rim with a dark lip, a face under glass, a lit needle that throws a shadow, and
   between them a glass pipe in metal collars. One light, from the upper left. Greys only (JetPics.metal): the picture gives no temperature. */
const g = window.JetPics.metal;
const real = o => { const { x, y, r } = o, c = (q, fill, ex = '') => `<circle cx="${x}" cy="${y}" r="${q}" style="fill:url(#f2-${fill})"${ex}/>`;
  return { ...o, shade: true, rim: `${c(r + 1, 'rim')}${c(r - 4, 'lip')}${c(r - 6.5, 'face')}<path d="M${x - r * .8} ${y - r * .1}A${r * .8} ${r * .8} 0 0 1 ${x + r * .3} ${r1(y - r * .74)}Q${x - r * .3} ${r1(y - r * .5)} ${x - r * .8} ${y - r * .1}Z" style="fill:url(#f2-glass)"/><circle cx="${x}" cy="${y}" r="${r - 4}" class="ax rg" style="stroke-width:3"/>`, hub: c(8, 'hub') }; };
const lin = (id, a, stops) => `<linearGradient id="f2-${id}" ${a}>${stops.map(([o, c, q]) => `<stop offset="${o}" style="stop-color:${c}${q == null ? '' : `;stop-opacity:${q}`}"/>`).join('')}</linearGradient>`;
const LIT = 'x1=".15" y1=".08" x2=".85" y2=".92"', DOWN = 'x1="0" y1="0" x2="0" y2="1"', ink = 'var(--tri-1,var(--ink))';
const PAINT = lin('rim', LIT, [[0, g(96)], [.35, g(58)], [.7, g(26)], [1, g(46)]]) + lin('lip', LIT, [[0, g(8)], [.6, g(24)], [1, g(62)]]) + lin('face', LIT, [[0, g(15)], [1, g(4)]]) + lin('glass', LIT, [[0, ink, .26], [1, ink, .03]])
  + lin('hub', LIT, [[0, g(100)], [1, g(38)]]) + lin('skin', DOWN, [[0, g(97)], [.45, g(76)], [1, g(34)]]) + lin('collar', DOWN, [[0, g(50)], [.25, g(94)], [1, g(24)]]) + lin('tube', DOWN, [[0, ink, .5], [.3, ink, .12], [1, ink, .3]]);

/* step 1 · the hook. 0: on the runway, the tank full. 1: four hours on, at cruise, the needle has swung to half.
   2: how fast at take-off? the flow gauge has no needle, only a question mark. */
/* on a small phone the page draws the labels larger to keep 14 px: "½" stands well clear of the needle, and the labels under the dials well below them */
const t1 = { ...TANK(102, 208, 76, 1, 'tk'), major: [[0, '0'], [.5, '½', -37], [1, 'full', -32, 5]], low: .7 }, half = ang(t1, F.share4), f1 = { ...FLOW(338, 208, 76), bare: true }, f9 = { ...FLOW(338, 208, 76, F.Wto, ''), bare: true };
/* on the Watch's end screen the page shows this picture again: the learner has found the flow, so the meter has its needle and its number (.e1), not the "?" (.e0) */
const END = '.u-part[data-part="watch"]:not([hidden]) .end:not([hidden])';
/* the picture's own loop, with or without a voice: cloud streaks drift back past the aircraft, which rides very gently, and
   fuel runs through the pipe from the tank to the flow meter. Each part repeats exactly (a dash pattern moved by whole
   periods), so there is no seam; stopped, it is a whole picture. The meter has no needle: the loop gives no flow away. */
const LOOP = [[12, 74, 16, 0], [30, 46, 22, 150], [58, 60, 18, 300], [71, 38, 24, 60]];   // y, length, seconds for one pass, start
const streaks = LOOP.map(([y, len, s, o]) => `<path d="M0 ${y}H${W}" class="wisp" style="stroke-dasharray:${len} ${W - len};--o:${o}px;--w:${W}px;animation-duration:${s}s"/>`).join('');
/* each object and its labels, named for layout.mjs L10: on = the label stands on it, by = beside it */
const tag = (h, how, o) => h.replace(/<text /g, `<text data-${how}="${o}" `);
P.hook = svg(W, 326, `An airliner leaves the runway with its tank gauge full, ${KG(F.A.FUEL)}. Four hours later, in cruise, the gauge reads half. A pipe takes the fuel through a flow meter that has no needle: how fast was the engine burning at take-off?`,
  `<g class="t4">${streaks}</g><g class="t0"><path d="M4 106H200" class="ln" style="stroke-width:4"/><path d="M20 106H186" class="gh" style="stroke:var(--stage)"/></g>
  <g class="pl"><g class="ride" data-obj="aircraft">${plane(.98)}</g></g>
  ${G(`<g class="t4">${tag(T(220, 104, '4 hours later', 'n b', 'middle'), 'by', 'aircraft')}</g>`, 1, 1, ' class="s1"')}
  <g data-obj="tank">${tag(dial(real(t1)), 'on', 'tank')}</g><g class="t0">${tag(T(102, 316, KG(F.A.FUEL), 'mid', 'middle'), 'by', 'tank')}</g>`
  + G(`<rect x="184" y="197" width="72" height="22" style="fill:url(#f2-tube)"/><path d="M184 208H256" class="pipe"/><path d="M184 208H256" class="fuel"/><path d="M190 200.5H250" class="glint"/><rect x="177" y="193" width="14" height="30" rx="3" style="fill:url(#f2-collar)"/><rect x="249" y="193" width="14" height="30" rx="3" style="fill:url(#f2-collar)"/><g data-obj="flow">${dial(real(f1))}<text x="338" y="228" text-anchor="middle" class="qm e0" data-on="flow">?</text></g><g class="e1">${dial(real(f9))}</g><g class="e0">${tag(T(338, 316, 'flow at take-off', 'k', 'middle'), 'by', 'flow')}</g><g class="e1">${tag(T(338, 316, `${f(F.Wto, 3)} kg/s`, 'n b', 'middle'), 'by', 'flow')}</g>`, 2),
  { defs: PAINT, css: `${DIALCSS}svg.f2p.f2p.f2p .pl .body{fill:url(#f2-skin);stroke:${g(22)};stroke-width:.8}svg.f2p.f2p.f2p .pl .ink{fill:${g(10)}}svg.f2p.f2p.f2p .shade .ink{fill:${g(0)};opacity:.6}svg.f2p .e1{display:none}body:has(${END}) svg.f2p .e1{display:inline}body:has(${END}) svg.f2p .e0{display:none}svg.f2p .pl{transform:translate(92px,82px);transition:transform 2.6s cubic-bezier(.4,0,.2,1)}svg.f2p:has(.s1.at) .pl{transform:translate(220px,46px)}svg.f2p:has(.s1.at) .nd.tk{--a:${r1(half)}deg !important}svg.f2p .t4{opacity:0}svg.f2p:has(.s1.at) .t4{opacity:1;transition:opacity .8s 1.2s}svg.f2p:has(.s1.at) .t0{opacity:0;transition:opacity .4s}svg.f2p text.qm,.pic svg.f2p text.qm{font:600 58px var(--f-mono,monospace)}
svg.f2p .wisp{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2.5;stroke-linecap:round;opacity:.45;stroke-dashoffset:var(--o)}svg.f2p .pipe{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:13;opacity:.55}svg.f2p .fuel{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:4;stroke-linecap:round;opacity:.9;stroke-dasharray:7 12}svg.f2p .glint{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:1.5;stroke-linecap:round;opacity:.6}
@media (prefers-reduced-motion:no-preference){svg.f2p .wisp{animation:f2wisp 18s linear infinite}svg.f2p .fuel{animation:f2fuel 1.9s linear infinite}svg.f2p .ride{animation:f2ride 8s ease-in-out infinite}}
@keyframes f2wisp{from{stroke-dashoffset:var(--o)}to{stroke-dashoffset:calc(var(--o) + var(--w))}}@keyframes f2fuel{from{stroke-dashoffset:0}to{stroke-dashoffset:-38px}}@keyframes f2ride{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}` });

/* step 2 · the guess. 0: what the two readings give. 1: the average on the flow gauge. 2: and take-off? */
const g1 = { ...TANK(110, 92, 80, F.share4, ''), bare: true, y: 112 }, g2 = { ...FLOW(330, 92, 80, F.avg4, ''), bare: true, y: 112 };
P.guess = svg(W, 300, `The tank gauge at half after four hours: ${KG(F.b4)} burned. The flow gauge shows the average, ${f(F.avg4, 2)} kg/s. What did it show at take-off?`,
  G(`${dial(g1)}${T(110, 166, 'tank', 'k', 'middle')}${T(110, 230, `${KG(F.b4)} in 4 h`, 'n', 'middle')}`, 0)
  + G(`${dial(g2)}${T(330, 166, 'flow', 'k', 'middle')}${T(330, 230, `average ${f(F.avg4, 2)} kg/s`, 'n', 'middle')}`, 1)
  + G(`${now(T(330, 264, 'at take-off: ?', 'n b', 'middle'))}${done(T(330, 264, 'take-off: over 3 ×', 'n b', 'middle'))}`, 2), { css: DIALCSS });

/* the end · the loop. 0: slope, tank → flow. 1: area, flow → tank. */
const e1 = { ...TANK(66, 106, 56, F.share4, ''), bare: true }, e2 = { ...FLOW(264, 106, 56, F.Wto, ''), bare: true };   // no numerals: the end card is about the two arrows
P.end = svg(330, 226, `The two gauges joined by two arrows. The slope of the tank's curve gives the flow, ${f(F.Wto, 3)} kg/s at take-off. The area under the flow's curve gives the fuel burned: half the tank.`,
  `${dial(e1)}${dial(e2)}${T(66, 146, 'tank', 'k', 'middle')}${T(264, 146, 'flow', 'k', 'middle')}${T(264, 218, `${f(F.Wto, 3)} kg/s`, 'n b', 'middle')}`
  + G(`<path d="M86 42C124 14 206 14 242 40" class="tg" marker-end="url(#f2ah)"/>${T(165, 46, 'slope', 'n b', 'middle')}`, 0, 0)
  + G(`<path d="M244 170C206 198 124 198 88 172" class="tg" marker-end="url(#f2ah)"/>${T(165, 180, 'area', 'n b', 'middle')}`, 1), { css: DIALCSS });
})();
