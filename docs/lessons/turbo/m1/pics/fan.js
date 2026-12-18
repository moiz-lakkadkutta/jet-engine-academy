/* m1 pictures · fan from the front (lane B). FAN builds P.slow (step 13, lane C). The swirl stage SW builds P.front, P.spin and
   P.tip here, and hands its parts to pics/side.js (P._sw) for P.torque, P.power and P.noSwirl. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
const { ARROW, PICSTYLE } = P;
/* Engine pictures (owner, 2026-12-18: tie every idea to the engine, animate torque and power too).
   FAN: ESN 011's fan from the front, turning. SIDE: the same fan from the side, air flowing through it.
   Hub-to-tip ratio from calc.js; the blade count is drawn, not ESN 011's. Parts marked data-at / data-hi build with the
   narration (player cuePic). */
const FAN = (o = {}) => {
  const cx = 130, cy = 148, R = 112, rh = R * M.rh / M.rt, nB = 18, P = (r, a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)], S = (r, a) => P(r, a).map(v => v.toFixed(1)).join(' ');
  const blades = Array.from({ length: nB }, (_, i) => { const a = i * 2 * Math.PI / nB; return `<path d="M${S(rh, a)}Q${S((rh + R) / 2, a + 0.10)} ${S(R - 4, a + 0.26)}"/>`; }).join('');
  const air = [[62, 0.6], [62, 2.7], [62, 4.8], [92, 1.4], [92, 3.5], [92, 5.6], [102, 0.2], [102, 2.3], [102, 4.4]].map(([r, a]) => `<circle cx="${P(r, a)[0].toFixed(1)}" cy="${P(r, a)[1].toFixed(1)}" r="4" class="air"/>`).join('');
  const turn = o.slow ? 4.8 : 1.6, px = cx + 86, tip = P(R - 4, 0.26);
  const om = `<path d="M${S(rh + 14, -0.5)}A${(rh + 14).toFixed(1)} ${(rh + 14).toFixed(1)} 0 0 0 ${S(rh + 14, 1.3)}" class="a" stroke-width="3" marker-end="url(#ahF)"/>`;
  return `<svg viewBox="0 0 360 275" role="img" aria-label="${o.label}">${ARROW('ahF')}
  <style>.fan ${PICSTYLE.replace(/}(?=.)/g, '}.fan ')}.fan .bl path{fill:none;stroke:var(--tri-3,var(--ink-3));stroke-width:8;stroke-linecap:round;opacity:.5}.fan .bl,.fan .orb{transform-origin:${cx}px ${cy}px;animation:fanturn ${turn}s linear infinite}.fan .orb{animation-duration:6s}@keyframes fanturn{to{transform:rotate(-360deg)}}</style>
  <g class="fan"><text x="${cx}" y="18" text-anchor="middle" class="k">${o.title || 'ESN 011’s fan, from the front'}</text>
  <circle cx="${cx}" cy="${cy}" r="${R + 4}" class="case"/><g class="bl">${blades}${o.tip ? `<g${o.tip.at == null ? '' : ` data-at="${o.tip.at}"`}><line x1="${cx}" y1="${cy}" x2="${tip[0].toFixed(1)}" y2="${tip[1].toFixed(1)}" class="k" stroke-width="2.5"/><circle cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="7" class="a"/><line x1="${tip[0].toFixed(1)}" y1="${tip[1].toFixed(1)}" x2="${(tip[0] - 70 * Math.sin(0.26)).toFixed(1)}" y2="${(tip[1] - 70 * Math.cos(0.26)).toFixed(1)}" class="a" stroke-width="3" marker-end="url(#ahF)"/></g>` : ''}</g>
  <circle cx="${cx}" cy="${cy}" r="${rh.toFixed(1)}" class="hub"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" class="k" style="stroke:none">axis</text>
  ${o.air ? `<g data-at="${o.air.at}"><g class="orb">${air}</g></g>` : ''}
  ${o.omega ? `<g${o.omega.at == null ? '' : ` data-at="${o.omega.at}"`}${o.omega.hi == null ? '' : ` data-hi="${o.omega.hi}"`}>${om}<text x="${cx + rh + 6}" y="${cy - rh - 10}" class="a">ω</text></g>` : ''}
  ${o.parcel ? `<g data-at="${o.parcel.r}"><line x1="${cx}" y1="${cy}" x2="${px}" y2="${cy}" class="k" stroke-width="2.5"/><text x="${cx + 52}" y="${cy + 20}" class="k">r</text></g>
  <g data-at="${o.parcel.at}" data-hi="${o.parcel.r}"><circle cx="${px}" cy="${cy}" r="9" class="a"/><line x1="${px}" y1="${cy}" x2="${px}" y2="${cy - 78}" class="a" stroke-width="3" marker-end="url(#ahF)"/><text x="${px + 10}" y="${cy - 60}" class="a">Vθ, the swirl</text>
  <text x="${px + 14}" y="${cy + 6}" class="k">a parcel of air</text><text x="${px + 14}" y="${cy + 26}" class="k">leaving the fan</text></g>` : ''}
  ${(o.notes || []).map(([at, y, t, c]) => `<text x="252" y="${y}" class="${c || 'k'}"${at == null ? '' : ` data-at="${at}"`}>${t}</text>`).join('')}</g></svg>`;
};
P.slow = FAN({ slow: true, title: 'The same fan, turning slower', label: 'ESN 011’s fan from the front, turning more slowly.' });
/* ---- The swirl stage, steps 2–7 (docs/plans/m1-visuals-2026-12-18.md, lane B) ----
   One stage, data-stage="fan". The fan sits big in the middle (steps 2, 3, 6) or shrinks to a front ring beside the side
   view (steps 4, 5, 7: pics/side.js). Its groups fanT and fanS carry the move, so the fan glides between steps.
   One slowed clock sets every speed, to scale: the fan turns once in TURN seconds, the air leaving it turns the same way at
   Vθ₂/U of that rate, and in the side view the air drifts downstream at Cx (all from calc.js). Colours: data-q, one per
   quantity (U and ω blade, Vθ swirl, Cx axial); the accent is only what the voice is on now. */
const PI = Math.PI, n1 = v => (+v).toFixed(1), dg = a => n1(a * 180 / PI), xy = p => `${n1(p[0])} ${n1(p[1])}`;
const TURN = 3, AIR = TURN * T.U / T.Vt;            // seconds per turn: the fan, and the air leaving it (Vθ₂/U as fast)
const R = 112, RH = R * M.rh / M.rt;                 // tip and hub radius, px, front view at full size
const BIG = { x: 150, y: 172, s: 1 }, RING = { x: 76, y: 166, s: .5 };
const pt = (L, r, a) => [L.x + L.s * r * Math.cos(a), L.y - L.s * r * Math.sin(a)];   // a: radians, anticlockwise from 3 o'clock
const arc = (L, r, a0, a1) => `M${xy(pt(L, r, a0))}A${n1(L.s * r)} ${n1(L.s * r)} 0 ${a1 - a0 > PI ? 1 : 0} 0 ${xy(pt(L, r, a1))}`;   // anticlockwise
const tan = (p, a, len) => [p[0] - len * Math.sin(a), p[1] - len * Math.cos(a)];   // len along the anticlockwise tangent at angle a
const cue = (c, h, cls) => c == null && !cls ? h : `<g${cls ? ` class="${cls}"` : ''}${c && c.at != null ? ` data-at="${c.at}"` : ''}${c && c.hi != null ? ` data-hi="${c.hi}"` : ''}>${h}</g>`;
const spin = (dur, h, cls = '') => `<g${cls ? ` class="${cls}"` : ''}><animateTransform attributeName="transform" type="rotate" from="0 0 0" to="-360 0 0" dur="${n1(dur)}s" repeatCount="indefinite"/>${h}</g>`;
const upright = (x, y, t, attrs = '') => `<text x="${n1(x)}" y="${n1(y + 7)}" text-anchor="middle"${attrs}>${t}<animateTransform attributeName="transform" type="rotate" from="0 ${n1(x)} ${n1(y)}" to="360 ${n1(x)} ${n1(y)}" dur="${n1(AIR)}s" repeatCount="indefinite"/></text>`;   // rides an orbit, stays level
const scope = (css, pre) => css.replace(/([^{}]+)\{/g, (m, sel) => sel.split(',').map(s => `${pre} ${s.trim()}`).join(',') + '{');
const CSS = scope(PICSTYLE, '.sw') + `.pic svg.m1b text,svg.m1b text{font-size:21px}.pic svg.m1b text.big,svg.m1b text.big{font-size:23px}.sw line.ink{stroke:var(--tri-1,var(--ink))}
.sw [data-q=blade]{--q:var(--q-blade)}.sw [data-q=swirl]{--q:var(--q-swirl)}.sw [data-q=axial]{--q:var(--q-axial)}.sw [data-q=rel]{--q:var(--q-rel)}
.sw [data-q] :is(line,path),.sw :is(line,path)[data-q]{stroke:var(--q);fill:none}.sw [data-q] :is(text,tspan),.sw :is(text,tspan)[data-q]{fill:var(--q)}.sw [data-q] circle,.sw circle[data-q]{fill:var(--q)}
.sw .bl path{fill:none;stroke:var(--tri-3,var(--ink-3));stroke-width:8;stroke-linecap:round;opacity:.5}.sw .air{opacity:.85}.sw circle.hero{stroke:var(--tri-1,var(--ink));stroke-width:2.5}
.sw .guide{stroke-width:2;opacity:.5}.sw .guide.sw2{stroke-dasharray:3 5}.sw .blade{fill:var(--tri-3,var(--ink-3));opacity:.55}.sw .sq{transform-box:fill-box;transform-origin:center;animation:m1bsq ${TURN / 2}s linear infinite}@keyframes m1bsq{50%{transform:scaleX(.35)}}
.sw .pre,.sw .post,.sw .sep{transition:opacity .7s}.sw .post{opacity:0}main:has(.ask .go:not([hidden])) .sw .post{opacity:1}main:has(.ask .go:not([hidden])) .sw .pre{opacity:0}
.sw .bar{fill:var(--accent);transform-box:fill-box;transform-origin:left center}.sw .at .bar{animation:m1bbar 1.6s cubic-bezier(.3,0,.2,1) .3s backwards}@keyframes m1bbar{from{transform:scaleX(0)}}
.sw .at .fly{animation:m1bfly 1.2s cubic-bezier(.65,0,.35,1) .15s backwards}@keyframes m1bfly{from{transform:translate(var(--dx,0px),var(--dy,0px))}}
svg.m1b:has(.merge.at) .sep{opacity:0}@media (prefers-reduced-motion:reduce){.sw *{transition:none!important}}`;
const SVG = (label, body) => `<svg class="m1b" data-stage="fan" viewBox="0 0 490 310" role="img" aria-label="${label}">${ARROW('ahB')}<style>${CSS}</style><g class="sw">${body}</g></svg>`;
const BLADES = Array.from({ length: 18 }, (_, i) => { const a = i * 2 * PI / 18, S = (r, b) => `${n1(r * Math.cos(b))} ${n1(-r * Math.sin(b))}`; return `<path d="M${S(RH, a)}Q${S((RH + R) / 2, a + .10)} ${S(R - 4, a + .26)}"/>`; }).join('');
const DOTS = q => [[.55, .6], [.55, 2.7], [.55, 4.8], [.8, 1.5], [.8, 3.6], [.8, 5.7], [.93, .2], [.93, 2.3], [.93, 4.4]].map(([k, a]) => `<circle cx="${n1(k * R * Math.cos(a))}" cy="${n1(-k * R * Math.sin(a))}" r="5" class="air" data-q="${q}"/>`).join('');
/* the fan from the front: blades turning, the air behind them orbiting the same way, more slowly. o.gate (step 2): until the
   guess is answered the air sits still, straight on (axial colour); the answer sets it turning. */
const CORE = (L, o = {}) => `<g data-k="fanT" transform="translate(${L.x} ${L.y})"><g data-k="fanS" transform="scale(${L.s})">
  <circle r="${R + 4}" class="case" vector-effect="non-scaling-stroke"/>${spin(TURN, BLADES, 'bl')}
  ${o.gate ? `<g class="pre">${DOTS('axial')}</g>${spin(AIR, DOTS('swirl'), 'post')}` : spin(AIR, DOTS('swirl'))}
  <circle r="${n1(RH)}" class="hub" vector-effect="non-scaling-stroke"/></g></g>`;
const TITLE = `<text x="150" y="32" text-anchor="middle" class="k">ESN 011’s fan, from the front</text>`, AXIS = `<text x="150" y="179" text-anchor="middle" class="k">axis</text>`;
/* ω round the hub, and the tip: a dot on the blade tip circle, U along the tangent (steps 5–7, keyed) */
const AT = -.35;
const OMEGA = (L, c) => cue(c, `<g data-q="blade"><path data-k="om" d="${arc(L, RH + 16, 3.4, 4.85)}" stroke-width="3" marker-end="url(#ahB)"/>${(p => `<text data-k="omT" x="${n1(p[0])}" y="${n1(p[1] + 7)}" text-anchor="middle">ω</text>`)(pt(L, RH + 36, 4.15))}</g>`);
const TIPU = (L, len) => { const p = pt(L, R - 4, AT), e = tan(p, AT, len); return { p, e, h: `<g data-q="blade"><circle data-k="tipD" cx="${n1(p[0])}" cy="${n1(p[1])}" r="7"/><line data-k="U" x1="${n1(p[0])}" y1="${n1(p[1])}" x2="${n1(e[0])}" y2="${n1(e[1])}" stroke-width="3.5" marker-end="url(#ahB)"/></g>` }; };
P._sw = { SVG, CORE, OMEGA, TIPU, RING, BIG, R, RH, TURN, AIR, AT, pt, arc, tan, cue, n1, dg, xy };

/* Step 2: the guess. Until it is answered the air just sits in front of the fan; the answer sets it turning with the
   blades, at Vθ₂/U of their rate. */
P.front = SVG(`ESN 011’s fan seen from the front, turning. Once you answer: the air leaving it turns the same way, more slowly, at ${f(T.Vt / T.U, 2)} of the blade speed.`,
  `${TITLE}${CORE(BIG, { gate: true })}${AXIS}<g class="post"><text x="284" y="112" class="k">The air leaving</text><text x="284" y="138" class="k">turns the same way</text><text x="284" y="164" class="k">as the blades,</text><text x="284" y="190" class="k">more slowly:</text>
  <text x="284" y="222"><tspan data-q="swirl">Vθ₂</tspan><tspan class="k"> = ${f(T.Vt / T.U, 2)} × </tspan><tspan data-q="blade">U</tspan></text></g>`);

/* Step 3: the parcel is the hero. Sentence 1: it orbits with its swirl Vθ. Sentence 2: ṁ is air crossing a plane, counted
   against a clock. Sentence 3: its radius r sweeps round with it, and a parcel further out swirls faster (the air turns as one, so
   Vθ grows with r). */
P.spin = (() => {
  const a0 = -.3, rA = .72 * R, rB = .93 * R, kV = .72, pA = [rA * Math.cos(a0), -rA * Math.sin(a0)], pB = [rB * Math.cos(a0), -rB * Math.sin(a0)];
  const eA = tan(pA, a0, kV * rA), eB = tan(pB, a0, kV * rB), out = (p, d) => [p[0] + d * Math.cos(a0), p[1] - d * Math.sin(a0)];
  const vA = out(eA, -22), mid = [.62 * pA[0] - 15 * Math.sin(a0), .62 * pA[1] - 15 * Math.cos(a0)];
  const orbit = spin(AIR, `${cue({ at: 3 }, `<line x1="0" y1="0" x2="${n1(pA[0])}" y2="${n1(pA[1])}" class="ink" stroke-width="3"/>${upright(mid[0], mid[1], 'r', ' class="k"')}`)}
    ${cue({ at: 3 }, `<g data-q="swirl"><circle cx="${n1(pB[0])}" cy="${n1(pB[1])}" r="7"/><line x1="${n1(pB[0])}" y1="${n1(pB[1])}" x2="${n1(eB[0])}" y2="${n1(eB[1])}" stroke-width="3" marker-end="url(#ahB)"/></g>`)}
    ${cue({ at: 1, hi: 1 }, `<g data-q="swirl"><line x1="${n1(pA[0])}" y1="${n1(pA[1])}" x2="${n1(eA[0])}" y2="${n1(eA[1])}" stroke-width="3.5" marker-end="url(#ahB)"/><circle cx="${n1(pA[0])}" cy="${n1(pA[1])}" r="9" class="hero"/>${upright(vA[0], vA[1], 'Vθ')}</g>`)}`);
  const cl = [312, 254], rows = [148, 172, 196];
  const train = Array.from({ length: 8 }, (_, i) => { const j = i - 2; return `<circle cx="${392 - 40 * j}" cy="${rows[(j % 3 + 3) % 3]}" r="6"/>`; }).join('');
  const tally = Array.from({ length: 6 }, (_, k) => `<circle cx="${342 + 20 * k}" cy="282" r="6" opacity="${k ? 0 : 1}"><animate attributeName="opacity" values="${k ? '0;1' : '1;1'}" keyTimes="0;${(k / 6).toFixed(4)}" calcMode="discrete" dur="6s" repeatCount="indefinite"/></circle>`).join('');   // one dot per parcel that has crossed, this second
  const mdot = `<text x="290" y="88" class="k">ṁ: kilograms of air</text><text x="290" y="112" class="k">crossing each second</text>
    <clipPath id="swGate"><rect x="292" y="132" width="190" height="80"/></clipPath><g clip-path="url(#swGate)" data-q="axial"><g><animateTransform attributeName="transform" type="translate" from="0 0" to="120 0" dur="3s" repeatCount="indefinite"/>${train}</g></g>
    <line x1="392" y1="130" x2="392" y2="214" class="k" stroke-width="2" stroke-dasharray="5 4"/>
    <circle cx="${cl[0]}" cy="${cl[1]}" r="18" class="k" stroke-width="2.5"/><g><animateTransform attributeName="transform" type="rotate" from="0 ${cl[0]} ${cl[1]}" to="360 ${cl[0]} ${cl[1]}" dur="6s" repeatCount="indefinite"/><line x1="${cl[0]}" y1="${cl[1]}" x2="${cl[0]}" y2="${cl[1] - 14}" class="k" stroke-width="2.5"/></g>
    <text x="340" y="260" class="k">one turn = 1 s</text><g data-q="axial">${tally}</g>`;
  return SVG(`ESN 011’s fan seen from the front, turning, with the air behind it orbiting the same way, more slowly. A highlighted parcel of air orbits at swirl speed V theta; the line from the axis to it is its radius r, and it sweeps round with it. A second parcel further out swirls faster. Beside the fan, parcels of air cross a plane and are counted against a clock: the kilograms crossing each second are the mass flow, m dot.`,
    `${TITLE}${CORE(BIG)}<g transform="translate(${BIG.x} ${BIG.y})">${orbit}</g>${AXIS}${cue({ at: 2 }, mdot)}`);
})();

/* Step 6: omega times radius is the blade speed. Sentence 0: ω and r slide together into U at the tip. Sentence 2: the
   swirl Vθ₂ the blade leaves, drawn beside U to the same scale. */
P.tip = (() => {
  const { p, e, h } = TIPU(BIG, 100), mid = [(BIG.x + p[0]) / 2 + 16 * Math.sin(AT), (BIG.y + p[1]) / 2 + 16 * Math.cos(AT) + 7];
  const om = pt(BIG, RH + 36, 4.15), x0 = e[0] + 16, y0 = e[1] + 7;
  const fly = (t, x, y, from) => `<text class="fly" x="${n1(x)}" y="${n1(y)}" text-anchor="middle" style="--dx:${n1(from[0] - x)}px;--dy:${n1(from[1] - y)}px">${t}</text>`;
  const s0 = pt(BIG, R + 12, AT), s1 = tan(s0, AT, 100 * T.Vt / T.U);
  return SVG(`ESN 011’s fan from the front, turning at omega. A point on the blade tip, at radius r from the axis, moves at U, omega times r: the blade speed. Beside it, to the same scale, the swirl V theta 2 the blade leaves in the air, ${f(T.Vt / T.U, 2)} of U.`,
    `${TITLE}${CORE(BIG)}<line data-k="rL" x1="${BIG.x}" y1="${BIG.y}" x2="${n1(p[0])}" y2="${n1(p[1])}" class="ink" stroke-width="3"/>${AXIS}<text data-k="rT" x="${n1(mid[0])}" y="${n1(mid[1])}" text-anchor="middle" class="k">r</text>${OMEGA(BIG)}
    ${cue({ at: 0 }, `${h}<g data-q="blade"><text data-k="UT" x="${n1(x0)}" y="${n1(y0)}" text-anchor="middle">U</text><text x="${n1(x0 + 21)}" y="${n1(y0)}" text-anchor="middle" class="k">=</text>${fly('ω', x0 + 40, y0, [om[0], om[1] + 7])}${fly('r', x0 + 54, y0, mid)}</g><text x="${n1(x0 - 6)}" y="${n1(y0 + 26)}" class="k">the blade speed</text>`)}
    ${cue({ at: 2 }, `<g data-q="swirl"><line x1="${n1(s0[0])}" y1="${n1(s0[1])}" x2="${n1(s1[0])}" y2="${n1(s1[1])}" stroke-width="3" marker-end="url(#ahB)"/><text x="${n1(s1[0] + 12)}" y="${n1(s1[1] + 18)}">Vθ₂</text></g>`)}`);
})();
})();
