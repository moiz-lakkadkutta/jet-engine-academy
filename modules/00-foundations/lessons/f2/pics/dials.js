/* f2 pictures · the two dials: the hook (a tank gauge that falls to half while the aircraft climbs away, and a flow gauge
   nobody has read), the guess, and the end card (the slope turns the tank into the flow, the area turns it back). */
(function () {
'use strict';
const F = window.F2, P = window.F2P, { T, L, G, mark, now, done, dial, ang, DIALCSS, plane, svg, TANK, f, r1 } = P;
const W = 440, KG = v => `${f(v)} kg`;
const FLOW = (x, y, r, value, cls) => ({ x, y, r, min: 0, max: 3, major: [[0, '0'], [1, '1'], [2, '2'], [3, '3']], minor: 5, title: 'kg/s', value, cls });

/* step 1 · the hook. 0: on the runway, the tank full. 1: four hours on, at cruise, the needle has swung to half.
   2: how fast at take-off? the flow gauge has no needle, only a question mark. */
const t1 = TANK(110, 216, 78, 1, 'tk'), half = ang(t1, F.share4), f1 = FLOW(330, 216, 78);
P.hook = svg(W, 330, `An airliner leaves the runway with its tank gauge full, ${KG(F.A.FUEL)}. Four hours later the gauge reads half. A second gauge, for the fuel flow, has no needle: how fast was it burning at take-off?`,
  `${mark(1)}<path d="M4 116H190" class="ln" style="stroke-width:4"/><path d="M20 116H176" class="gh" style="stroke:var(--stage)"/><path d="M190 108C250 102 262 58 330 52" class="gh"/>
  <g class="pl"><g class="tilt">${plane(.98)}</g></g>
  <g class="t0">${T(300, 100, 'take-off', 'k')}</g><g class="t4">${T(296, 114, '4 hours later', 'n b')}</g>
  ${dial(t1)}<g class="t0">${T(110, 320, KG(F.A.FUEL), 'mid', 'middle')}</g><g class="t4">${T(110, 320, KG(F.left(F.A.READ)), 'mid', 'middle')}</g>`
  + G(`${dial(f1)}<text x="330" y="232" text-anchor="middle" class="qm">?</text>${T(330, 320, 'at take-off', 'k', 'middle')}`, 2),
  { css: `${DIALCSS}svg.f2p .pl{transform:translate(92px,92px);transition:transform 2.6s cubic-bezier(.4,0,.2,1)}svg.f2p:has(.s1.at) .pl{transform:translate(330px,42px)}svg.f2p:has(.s1.at) .nd.tk{--a:${r1(half)}deg !important}svg.f2p .t4{opacity:0}svg.f2p:has(.s1.at) .t4{opacity:1;transition:opacity .5s 1.2s}svg.f2p:has(.s1.at) .t0{opacity:0;transition:opacity .4s}svg.f2p text.qm,.pic svg.f2p text.qm{font:600 58px var(--f-mono,monospace)}` });

/* step 2 · the guess. 0: what the two readings give. 1: the average on the flow gauge. 2: and take-off? */
const g1 = TANK(110, 104, 84, F.share4, ''), g2 = FLOW(330, 104, 84, F.avg4, '');
P.guess = svg(W, 268, `The tank gauge at half after four hours: ${KG(F.b4)} burned. The flow gauge shows the average, ${f(F.avg4, 2)} kg/s. What did it show at take-off?`,
  G(`${dial(g1)}${T(110, 218, `${KG(F.b4)} burned`, 'n', 'middle')}${T(110, 244, 'in 4 hours', 'k', 'middle')}`, 0)
  + G(`${dial(g2)}${T(330, 218, `average ${f(F.avg4, 2)} kg/s`, 'n', 'middle')}`, 1)
  + G(`${now(T(330, 244, 'at take-off: ?', 'n b', 'middle'))}${done(T(330, 244, 'at take-off: over 3 times', 'n b', 'middle'))}`, 2), { css: DIALCSS });

/* the end · the loop. 0: slope, tank → flow. 1: area, flow → tank. */
const e1 = { ...TANK(66, 106, 56, F.share4, ''), bare: true }, e2 = { ...FLOW(264, 106, 56, F.Wto, ''), bare: true };   // small beside the card: no numerals, big words
P.end = svg(330, 212, `The two gauges joined by two arrows. The slope of the tank's curve gives the flow, ${f(F.Wto, 3)} kg/s at take-off. The area under the flow's curve gives the fuel burned: half the tank.`,
  `${dial(e1)}${dial(e2)}${T(66, 146, 'tank', 'k', 'middle')}${T(264, 146, 'flow', 'k', 'middle')}`
  + G(`<path d="M86 42C124 14 206 14 242 40" class="tg" marker-end="url(#f2ah)"/>${T(165, 46, 'slope', 'n b', 'middle')}`, 0, 0)
  + G(`<path d="M244 170C206 198 124 198 88 172" class="tg" marker-end="url(#f2ah)"/>${T(165, 180, 'area', 'n b', 'middle')}`, 1), { css: DIALCSS });
})();
