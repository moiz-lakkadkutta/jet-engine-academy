/* m1 pictures · fan from the front (lane B). The swirl stage SW builds P.front, P.spin and
   P.tip here, and hands its parts to pics/side.js (P._sw) for P.torque, P.power and P.noSwirl. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
const { ARROW, PICSTYLE, ASTROKE } = P;
/* ---- The swirl stage, steps 2–7 (docs/plans/m1-visuals-2026-12-18.md, lane B) ----
   One stage, data-stage="fan". The fan sits big in the middle (steps 2, 3, 6) or shrinks to a front ring beside the side
   view (steps 4, 5, 7: pics/side.js). Its groups fanT and fanS carry the move, so the fan glides between steps.
   The fan turns clockwise seen from the front (the right-hand tip moves DOWN), as ESN 011's does and as the cascade of
   steps 8-13 draws it: there the blades slide down the page, so U keeps pointing down through the 7 -> 8 unroll.
   One slowed clock sets every speed, to scale: the fan turns once in TURN seconds, the air leaving it turns the same way at
   Vθ₂/U of that rate, and in the side view the air drifts downstream at Cx (all from calc.js). Colours: data-q, one per
   quantity (U and ω blade, Vθ swirl, Cx axial); radii and other neutral things ink; the accent is only what the voice is
   on now (the player's highlight), never a part's own colour. Every vector is drawn at ASTROKE with the common ARROW. */
const PI = Math.PI, n1 = v => (+v).toFixed(1), dg = a => n1(a * 180 / PI), xy = p => `${n1(p[0])} ${n1(p[1])}`;
const TURN = 3, AIR = TURN * T.U / T.Vt;            // seconds per turn: the fan, and the air leaving it (Vθ₂/U as fast)
const R = 112, RH = R * M.rh / M.rt;                 // tip and hub radius, px, front view at full size
const BIG = { x: 150, y: 172, s: 1 }, RING = { x: 76, y: 166, s: .5 };
const pt = (L, r, a) => [L.x + L.s * r * Math.cos(a), L.y - L.s * r * Math.sin(a)];   // a: radians, anticlockwise from 3 o'clock
const arc = (L, r, a0, a1) => `M${xy(pt(L, r, a0))}A${n1(L.s * r)} ${n1(L.s * r)} 0 ${a0 - a1 > PI ? 1 : 0} 1 ${xy(pt(L, r, a1))}`;   // clockwise on screen, from a0 down to a1 (a1 < a0)
const tan = (p, a, len) => [p[0] + len * Math.sin(a), p[1] + len * Math.cos(a)];   // len along the clockwise tangent at angle a: the way the fan turns
const cue = (c, h, cls) => c == null && !cls ? h : `<g${cls ? ` class="${cls}"` : ''}${c && c.at != null ? ` data-at="${c.at}"` : ''}${c && c.hi != null ? ` data-hi="${c.hi}"` : ''}>${h}</g>`;
const spin = (dur, h, cls = '') => `<g${cls ? ` class="${cls}"` : ''}><animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="${n1(dur)}s" repeatCount="indefinite"/>${h}</g>`;
const upright = (x, y, t, attrs = '') => `<text x="${n1(x)}" y="${n1(y + 7)}" text-anchor="middle"${attrs}>${t}<animateTransform attributeName="transform" type="rotate" from="0 ${n1(x)} ${n1(y)}" to="-360 ${n1(x)} ${n1(y)}" dur="${n1(AIR)}s" repeatCount="indefinite"/></text>`;   // rides an orbit, stays level
const scope = (css, pre) => css.replace(/([^{}]+)\{/g, (m, sel) => sel.split(',').map(s => `${pre} ${s.trim()}`).join(',') + '{');
const CSS = scope(PICSTYLE, '.sw') + `.pic svg.m1b text,svg.m1b text{font-size:22.5px}.pic svg.m1b text.big,svg.m1b text.big{font-size:25px}.sw line.ink{stroke:var(--tri-1,var(--ink))}
.sw [data-q=blade]{--q:var(--q-blade)}.sw [data-q=swirl]{--q:var(--q-swirl)}.sw [data-q=axial]{--q:var(--q-axial)}.sw [data-q=rel]{--q:var(--q-rel)}
.sw [data-q] :is(line,path),.sw :is(line,path)[data-q]{stroke:var(--q);fill:none}.sw [data-q] :is(text,tspan),.sw :is(text,tspan)[data-q]{fill:var(--q)}.sw [data-q] circle,.sw circle[data-q]{fill:var(--q)}
.sw .bl path{fill:var(--tri-3,var(--ink-3));fill-opacity:.4;stroke:var(--tri-2,var(--ink-2));stroke-opacity:.55;stroke-width:1.5;stroke-linejoin:round;vector-effect:non-scaling-stroke}.sw .air{opacity:.85}.sw circle.hero{stroke:var(--tri-1,var(--ink));stroke-width:2.5}.sw circle.hero.hin{fill:var(--q-axial)}.sw circle.hero.hout{fill:var(--q-swirl)}
.sw .guide{stroke-width:2.5;opacity:.6}.sw .od circle.ring{fill:var(--stage,var(--surface));stroke:var(--q);stroke-width:2}.sw .guide.sw2{stroke-dasharray:3 5}.sw .blade{fill:var(--tri-3,var(--ink-3));opacity:.55}.sw .sq{transform-box:fill-box;transform-origin:center;animation:m1bsq ${TURN / 2}s linear infinite}@keyframes m1bsq{50%{transform:scaleX(.35)}}
.sw .postalt{visibility:hidden}main:has(.ask .go:not([hidden])) .sw .postalt{visibility:visible}.sw .pre,.sw .post,.sw .sep{transition:opacity .7s}.sw .post{opacity:0}main:has(.ask .go:not([hidden])) .sw .post{opacity:1}main:has(.ask .go:not([hidden])) .sw .pre{opacity:0}
.sw .bar{fill:var(--tri-1,var(--ink));transform-box:fill-box;transform-origin:left center}.sw .at .bar{animation:m1bbar 1.6s cubic-bezier(.3,0,.2,1) .3s backwards}@keyframes m1bbar{from{transform:scaleX(0)}}
.sw .at .fly{animation:m1bfly 1.2s cubic-bezier(.65,0,.35,1) .15s backwards}@keyframes m1bfly{from{transform:translate(var(--dx,0px),var(--dy,0px))}}
.sw .at .fly.late{animation-delay:1.3s}.sw .at .late:not(.fly){animation:m1blate .5s ease-out 2.2s backwards}@keyframes m1blate{from{opacity:0}}
svg.m1b:has(.merge.at) .sep{opacity:0}svg.m1b:has(.merge.at) .sep.at{animation:m1bsep 2s both}@keyframes m1bsep{0%,65%{opacity:1}to{opacity:0}}.sw .t1{transition:opacity .5s}svg.m1b:has(.strk.at) .t1{opacity:.45}.sw line.strike{stroke:var(--tri-3,var(--ink-3));stroke-width:1.5}
.sw path.ann{fill:var(--tri-1,var(--ink));fill-opacity:.1;stroke:none}.sw .mp circle{fill:var(--tri-1,var(--ink))}.sw line.lead{stroke:var(--tri-3,var(--ink-3));stroke-width:1.5}@media (prefers-reduced-motion:reduce){.sw *{transition:none!important}}`;
/* The stage is drawn in the units of the unrolled tip (pics/cascade.js, P._cas), so step 7 -> 8 can zoom into the tip.
   Z maps a point of this stage (px, as drawn here) to those units: the front ring's tip dot (step 7) lands on the
   cascade's middle leading edge, and the ring's blade spacing at the tip becomes the cascade's pitch (KZ: px here per
   px there, about 1/5). Everything below is still drawn in this stage's px, inside one group scaled by 1/KZ (WRAP); the
   parts that carry over to step 8 (the tip dot, U, the three tip sections) are drawn in the cascade's units, outside it
   (KEY). LP.crop's 12-unit margin is in the picture's units, so each picture also draws the frame it had at 1:1 (VB:
   the viewBox LP.crop fitted then), less that margin, and keeps its old framing to the pixel. */
/* Back from step 8: U comes from the row (stroke 3 there) and grows back to its ring width as the camera pulls out; the
   tween that starts at the row's U tail (P._cas.q) says it is that morph */
const BACK = `.sw [data-k=u1]:has(> animate.lp-mo[attributeName=x1][from="${+P._cas.q[0].toFixed(1)}"]){animation:m1bzk .75s cubic-bezier(.65,0,.35,1)}@keyframes m1bzk{from{stroke-width:${ASTROKE}px}}`;
const VB = { front: [1.9, -2.3, 482.2, 302.3], spin: [1.9, -2.3, 497.5, 318.3], tip: [1.9, -2.3, 461.5, 302.3], torque: [-2.2, 5.7, 484.2, 312.4], power: [-2.2, 5.7, 485.1, 390.4], noSwirl: [-2.2, 5.7, 484.2, 334.4] };
/* post: a picture with a question. Its label must not give the answer away, so label is what shows before the answer and
   post what the answer reveals: the svg is then a group named by label, its drawing hidden from a screen reader, and post
   is an image inside it that exists for the reader only once the answer is in (.postalt: hidden until the player shows
   its go-on button, the same cue as .post). */
const SVG = (label, body, vb, key = '', post = '') => { const m = MG * KZ, [x, y, w, h] = vb, a = Z([x, y]), hid = post ? ' aria-hidden="true"' : '';
  return `<svg class="m1b" data-stage="fan" viewBox="${n1(a[0])} ${n1(a[1])} ${n1(w / KZ)} ${n1(h / KZ)}" role="${post ? 'group' : 'img'}" aria-label="${label}">${ARROW('ahB')}<style>${CSS}${BACK}</style><g class="sw" transform="${WRAP}"><g${hid}><rect class="pad" x="${n1(x + m)}" y="${n1(y + m)}" width="${n1(w - 2 * m)}" height="${n1(h - 2 * m)}" fill="none"/>${body}</g>${post ? `<g class="postalt" role="img" aria-label="${post}"><rect x="${n1(x + m)}" y="${n1(y + m)}" width="1" height="1" fill="none"/></g>` : ''}</g>${key ? `<g class="sw"${hid}>${key}</g>` : ''}</svg>`; };
/* the blades: 18 wide-chord fan blades seen from the front, each a broad blade, not a stick (a stick reads as a pinwheel).
   The leading edge (the side that leads as the fan turns clockwise) runs from the hub and sweeps forward, clockwise, to the
   tip; the trailing edge follows it a chord's width behind. At the tip a blade covers about three quarters of the gap to
   the next, so the disc reads as a fan face, with the air's dots seen between the blades. */
const BLADES = Array.from({ length: 18 }, (_, i) => { const a = i * 2 * PI / 18, S = (r, b) => `${n1(r * Math.cos(b))} ${n1(-r * Math.sin(b))}`, m = (RH + R) / 2;
  return `<path d="M${S(RH, a)}Q${S(m, a - .10)} ${S(R - 2, a - .30)}L${S(R - 2, a - .04)}Q${S(m, a + .14)} ${S(RH, a + .17)}Z"/>`; }).join('');
const DOTS = q => [[.55, .6], [.55, 2.7], [.55, 4.8], [.8, 1.5], [.8, 3.6], [.8, 5.7], [.93, .2], [.93, 2.3], [.93, 4.4]].map(([k, a]) => `<circle cx="${n1(k * R * Math.cos(a))}" cy="${n1(-k * R * Math.sin(a))}" r="5" class="air" data-q="${q}"/>`).join('');
/* the fan from the front: blades turning, the air behind them orbiting the same way, more slowly. o.gate (step 2): until the
   guess is answered the air sits still, straight on (axial colour); the answer sets it turning. */
const CORE = (L, o = {}) => `<g data-k="fanT" transform="translate(${L.x} ${L.y})"><g data-k="fanS" transform="scale(${L.s})">
  <circle r="${R + 4}" class="case" vector-effect="non-scaling-stroke"/>${spin(TURN, BLADES, 'bl')}
  ${o.gate ? `<g class="pre">${DOTS('axial')}</g>${spin(AIR, DOTS('swirl'), 'post')}` : spin(AIR, DOTS('swirl'))}
  <circle r="${n1(RH)}" class="hub" vector-effect="non-scaling-stroke"/></g></g>`;
const TITLE = `<text x="150" y="32" text-anchor="middle" class="k">ESN 011’s fan, from the front</text>`, AXIS = `<text x="150" y="179" text-anchor="middle" class="k">axis</text>`;
/* ω round the hub, and the tip: a dot on the blade tip circle, U along the tangent (steps 5–7, keyed) */
const AT = .35;   // the tip dot: a little above 3 o'clock, so U (down the clockwise tangent) runs down and away from the ring's middle
const { LE: CLE, pitch: CP, bladeAt } = P._cas;
const KZ = 2 * PI * (R - 4) * RING.s / 18 / CP, TIPW = pt(RING, R - 4, AT), MG = 12;
const Z = p => [CLE[0] + (p[0] - TIPW[0]) / KZ, CLE[1] + (p[1] - TIPW[1]) / KZ];
const WRAP = `translate(${n1(CLE[0] - TIPW[0] / KZ)} ${n1(CLE[1] - TIPW[1] / KZ)}) scale(${(1 / KZ).toFixed(5)})`;
const OMEGA = (L, c) => cue(c, `<g data-q="blade"><path data-k="om" d="${arc(L, RH + 16, 4.85, 3.4)}" stroke-width="${ASTROKE}" marker-end="url(#ahB)"/>${(p => `<text data-k="omT" x="${n1(p[0])}" y="${n1(p[1] + 7)}" text-anchor="middle">ω</text>`)(pt(L, RH + 16 + 20 / L.s, 4.15))}</g>`);
const TIPU = (L, len) => { const p = pt(L, R - 4, AT), e = tan(p, AT, len), z = Z(p), [zx, zy] = z.map(n1), a = Math.atan2(e[1] - p[1], e[0] - p[0]) * 180 / PI - 90;
  return { p, e, a, h: `<g data-q="blade"><circle data-k="tipD" cx="${zx}" cy="${zy}" r="${n1(7 / KZ)}"/><g data-k="u1g" transform="rotate(${n1(a)} ${zx} ${zy})"><line data-k="u1" x1="${zx}" y1="${zy}" x2="${zx}" y2="${n1(z[1] + len / KZ)}" stroke-width="${n1(ASTROKE / KZ)}" marker-end="url(#ahB)"/></g></g>` }; };   // KEY units; U drawn pointing down, turned onto the tangent (u1g turns it down again in step 8)
/* step 7's three tip sections (KEY units): the cascade's blade, its leading edge on the tip circle, its chord along the
   radius, at the tip dot and one blade spacing either side. Not drawn in step 7; step 8 tweens them into its row. */
const TIPS = () => { const c = Z([RING.x, RING.y]), rho = (R - 4) * RING.s / KZ;
  return [-1, 0, 1].map(i => { const a = AT - i * 2 * PI / 18; return `<path data-k="b${i + 2}" display="none" d="${bladeAt(c[0] + rho * Math.cos(a), c[1] - rho * Math.sin(a), -a * 180 / PI)}"/>`; }).join('') + RIM(false); };
/* the ring itself (KEY units): step 7's casing circle, not drawn there (CORE draws it); in step 8 the same points lie on
   one straight line through the row's leading edges, each as far along it from the middle blade as it was round the
   tip circle from the tip dot, so the ring opens out and lies flat while the camera closes in (step 8 shows it only
   during the morph). Polylines both, the same commands. */
const RIM = flat => { const c = Z([RING.x, RING.y]), rc = (R + 4) * RING.s / KZ, rho = (R - 4) * RING.s / KZ, N = 72;
  return `<path data-k="rim"${flat ? ' class="rim"' : ' display="none"'} d="${Array.from({ length: N + 1 }, (_, j) => { const ph = PI * (2 * j / N - 1), a = AT + ph;
    return (j ? 'L' : 'M') + xy(flat ? [CLE[0], CLE[1] - rho * ph] : [c[0] + rc * Math.cos(a), c[1] - rc * Math.sin(a)]); }).join('')}"/>`; };
P._sw = { SVG, VB, CSS, KZ, CORE, OMEGA, TIPU, TIPS, RING, BIG, R, RH, TURN, AIR, AT, pt, arc, tan, cue, n1, dg, xy };

/* Step 8 (pics/cascade.js) hosts step 7's parts while they fade (player.js morph() moves them into the new picture), and
   the old picture's style goes with the old picture: so step 8 carries this stage's style for them, its type sizes made
   to win over the cascade's (!important there), and the cascade's quantity strokes kept off their text and dots. The
   parts that move on the picture's own clock (the air, the parcels) are not carried: the new picture's clock starts at
   0, so they would jump; they go at the cut, and the still parts fade. It also
   tells the unroll how much smaller its px are than this stage's (--unroll, KZ). */
const FONT = '.pic svg.m1b text,svg.m1b text{font-size:22.5px}.pic svg.m1b text.big,svg.m1b text.big{font-size:25px}';
if (!CSS.includes(FONT)) throw new Error('pics/fan.js: the type rule step 8 copies has changed');
const GHOST = CSS.replace(FONT, '.pic svg.cas .sw text{font-size:22.5px!important}.pic svg.cas .sw text.big{font-size:25px!important}').replace(/svg\.m1b/g, 'svg.cas')
  + `.cas .sw :is(.air,.pc,.rh,circle.hero){display:none}.cas .sw tspan{stroke:inherit}.cas .sw circle[data-q]:not(.hero){stroke:none}.cas{--unroll:${KZ.toFixed(5)}}`;
P.cas8 = P.cas8.replace(/<\/svg>$/, `${RIM(true)}<style>${GHOST}</style></svg>`);

/* Step 2: the guess. Until it is answered the air just sits in front of the fan; the answer sets it turning with the
   blades, at Vθ₂/U of their rate. The reveal is in words: Vθ₂ and U are named only in steps 3 and 6. */
P.front = SVG('ESN 011’s fan seen from the front, turning clockwise, with dots of air in front of it, still. Answer the question to see what the push does to them.',
  `${TITLE}${CORE(BIG, { gate: true })}${AXIS}<g class="post"><text x="284" y="112" class="k">The air leaving</text><text x="284" y="138" class="k">turns the same way</text><text x="284" y="164" class="k">as the blades,</text><text x="284" y="190" class="k">about ${f(T.Vt / T.U, 2)} ×</text>
  <text x="284" y="216" class="k">the <tspan data-q="blade">blade’s speed</tspan></text></g>`, VB.front, '', `Your answer is in. The air leaving the fan turns the same way as the blades, more slowly, at about ${f(T.Vt / T.U, 2)} of the blade speed.`);

/* Step 3: the parcel is the hero. Sentence 1: it orbits with its swirl Vθ. Sentence 2: ṁ is air crossing a plane, counted
   against a slowed clock: the plane is the fan's face (the annulus tints, in the neutral ink: ṁ is no velocity, so it takes no quantity colour), and a leader joins it to the counted train, which
   comes out of the fan's side. Sentence 3: the parcel's radius r sweeps round with it: its spin per kilogram is r × Vθ. */
P.spin = (() => {
  const a0 = -.3, rA = .72 * R, kV = .72, pA = [rA * Math.cos(a0), -rA * Math.sin(a0)];
  const eA = tan(pA, a0, kV * rA), out = (p, d) => [p[0] + d * Math.cos(a0), p[1] - d * Math.sin(a0)];
  const vA = out(eA, -22), mid = [.62 * pA[0] - 15 * Math.sin(a0), .62 * pA[1] - 15 * Math.cos(a0)];
  const orbit = spin(AIR, `${cue({ at: 3 }, `<line x1="0" y1="0" x2="${n1(pA[0])}" y2="${n1(pA[1])}" class="ink" stroke-width="3"/>${upright(mid[0], mid[1], 'r', ' class="k"')}`)}
    ${cue({ at: 1, hi: 1 }, `<g data-q="swirl"><line x1="${n1(pA[0])}" y1="${n1(pA[1])}" x2="${n1(eA[0])}" y2="${n1(eA[1])}" stroke-width="${ASTROKE}" marker-end="url(#ahB)"/><circle cx="${n1(pA[0])}" cy="${n1(pA[1])}" r="9" class="hero"/>${upright(vA[0], vA[1], 'Vθ')}</g>`)}`);
  const cl = [312, 254], rows = [148, 172, 196], X = 276;
  const train = Array.from({ length: 8 }, (_, i) => { const j = i - 2; return `<circle cx="${392 - 40 * j}" cy="${rows[(j % 3 + 3) % 3]}" r="6"/>`; }).join('');
  const tally = Array.from({ length: 6 }, (_, k) => `<circle cx="${342 + 20 * k}" cy="296" r="6" opacity="${k ? 0 : 1}"><animate attributeName="opacity" values="${k ? '0;1' : '1;1'}" keyTimes="0;${(k / 6).toFixed(4)}" calcMode="discrete" dur="6s" repeatCount="indefinite"/></circle>`).join('');   // one dot per parcel that has crossed, this second
  const ring = (r, d) => `M${BIG.x + r} ${BIG.y}A${n1(r)} ${n1(r)} 0 1 ${d} ${BIG.x - r} ${BIG.y}A${n1(r)} ${n1(r)} 0 1 ${d} ${BIG.x + r} ${BIG.y}Z`;
  const mdot = `<path d="${ring(R, 0)}${ring(RH, 1)}" class="ann"/><line x1="${BIG.x + R + 6}" y1="${rows[1]}" x2="${X + 14}" y2="${rows[1]}" class="lead"/>
    <text x="${X}" y="84" class="k">ṁ: kilograms of air</text><text x="${X}" y="108" class="k">crossing each second</text><text x="${X}" y="132" class="n">${f(M.W, 0)} kg/s at take-off</text>
    <clipPath id="swGate"><rect x="292" y="136" width="190" height="76"/></clipPath><g clip-path="url(#swGate)" class="mp"><g><animateTransform attributeName="transform" type="translate" from="0 0" to="120 0" dur="3s" repeatCount="indefinite"/>${train}</g></g>
    <line x1="392" y1="136" x2="392" y2="214" class="k" stroke-width="2" stroke-dasharray="5 4"/>
    <circle cx="${cl[0]}" cy="${cl[1]}" r="18" class="k" stroke-width="2.5"/><g><animateTransform attributeName="transform" type="rotate" from="0 ${cl[0]} ${cl[1]}" to="360 ${cl[0]} ${cl[1]}" dur="6s" repeatCount="indefinite"/><line x1="${cl[0]}" y1="${cl[1]}" x2="${cl[0]}" y2="${cl[1] - 14}" class="k" stroke-width="2.5"/></g>
    <text x="340" y="250" class="k">clock: 1 s</text><text x="340" y="274" class="k">(slowed down)</text><g class="mp">${tally}</g>`;
  return SVG(`ESN 011’s fan seen from the front, turning, with the air behind it orbiting the same way, more slowly. A highlighted parcel of air orbits at swirl speed V theta; the line from the axis to it is its radius r, and it sweeps round with it. The fan's face is the plane the air crosses: beside the fan, the parcels coming through it are counted against a clock, slowed down, and the kilograms crossing each second are the mass flow, m dot.`,
    `${TITLE}${CORE(BIG)}<g transform="translate(${BIG.x} ${BIG.y})">${orbit}</g>${AXIS}${cue({ at: 2 }, mdot)}`, VB.spin);
})();

/* Step 6: omega times radius is the blade speed. Sentence 0: ω and r slide together into U at the tip. Sentence 2: the
   swirl Vθ₂ the blade leaves, drawn beside U to the same scale. */
P.tip = (() => {
  const { p, e, h } = TIPU(BIG, 100), mid = [(BIG.x + p[0]) / 2 + 16 * Math.sin(AT), (BIG.y + p[1]) / 2 + 16 * Math.cos(AT) + 7];
  const om = pt(BIG, RH + 16 + 20 / BIG.s, 4.15), x0 = e[0] + 16, y0 = e[1] + 7;
  const fly = (t, x, y, from) => `<text class="fly" x="${n1(x)}" y="${n1(y)}" text-anchor="middle" style="--dx:${n1(from[0] - x)}px;--dy:${n1(from[1] - y)}px">${t}</text>`;
  const s0 = pt(BIG, R + 12, AT), s1 = tan(s0, AT, 100 * T.Vt / T.U);
  return SVG(`ESN 011’s fan from the front, turning at omega. A point on the blade tip, at radius r from the axis, moves at U, omega times r: the blade speed. Beside it, to the same scale, the swirl V theta 2 the blade leaves in the air, ${f(T.Vt / T.U, 2)} of U.`,
    `${TITLE}${CORE(BIG)}<line data-k="rL" x1="${BIG.x}" y1="${BIG.y}" x2="${n1(p[0])}" y2="${n1(p[1])}" class="ink" stroke-width="3"/>${AXIS}<text data-k="rT" x="${n1(mid[0])}" y="${n1(mid[1])}" text-anchor="middle" class="k">r</text>${OMEGA(BIG)}
    ${cue({ at: 0 }, `<g data-q="blade"><text data-k="UT" x="${n1(x0)}" y="${n1(y0)}" text-anchor="middle">U</text><text x="${n1(x0 + 21)}" y="${n1(y0)}" text-anchor="middle" class="k">=</text>${fly('ω', x0 + 40, y0, [om[0], om[1] + 7])}${fly('r', x0 + 54, y0, mid)}</g><text x="${n1(x0 - 6)}" y="${n1(y0 + 26)}" class="k">the blade speed</text>`)}
    ${cue({ at: 2 }, `<g data-q="swirl"><line x1="${n1(s0[0])}" y1="${n1(s0[1])}" x2="${n1(s1[0])}" y2="${n1(s1[1])}" stroke-width="${ASTROKE}" marker-end="url(#ahB)"/><text x="${n1(s1[0] + 12)}" y="${n1(s1[1] + 18)}">Vθ₂</text></g>`)}`, VB.tip, cue({ at: 0 }, h));
})();
})();
