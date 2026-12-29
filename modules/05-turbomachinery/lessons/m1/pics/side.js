/* m1 pictures · the fan from the side, beside a front ring (lane B). Step pictures: P.torque, P.power, P.noSwirl.
   They share the swirl stage of pics/fan.js (P._sw, data-stage "fan"): the front fan of steps 3 and 6 shrinks to the ring. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
const { SVG, VB, CORE, OMEGA, TIPU, TIPS, RING, R, TURN, AT, pt, arc, cue, n1, dg } = P._sw, { ASTROKE } = P;
const PI = Math.PI, MW = M.P / 1e6;
/* SIDE: the fan from the side, to the front ring's scale of time, the whole duct: casing top and bottom, the hub a faint
   band round the axis in the middle. Upstream of the fan the air comes in straight along the axis at Cx (axial colour):
   every strand a straight line. Past the fan it also turns round the axis, so it spirals: each strand is a helix on one
   cylinder, the hero's radius, seen from the side, like a spring. A parcel at angle θ round the axis (clockwise seen from
   the front, 0 at the top) is drawn at y = AX - RS·cos θ, and θ grows downstream by K radians per px.
   The turn is EXAGGERATED (the owner's decision, 2026-12-19): to scale (Vθ/Cx, from calc.js) the air turns only about a
   quarter of a turn across the view, which reads as air diving towards the hub, not as a spiral; so K is set to make
   TURNS whole turns past the fan, a drawing constant, about seven times the real rate, and the picture says "turns drawn
   tighter than real". Direction: the side view looks at the engine from the front ring's right-hand side, so the top of a
   clockwise turn (seen from the front) moves towards us, out of the page: the near half of each helix runs DOWN the page as
   it goes downstream, over the top, down the near side, under, and back up behind. Near is drawn solid and bright, far
   faint and dashed, and the far side is hidden where the hub covers it. Two helices, half a turn apart: they come in as the
   two straight strands at the cylinder's top and bottom edges. The radius never changes: a faint line at those two edges,
   the inlet strands' heights, runs the whole way (the same radius in and out, which step 7 says aloud). Parcels nearer us
   are drawn a little bigger. One parcel, the hero, is shown in the front ring as well: it enters on top with no swirl
   (axial colour) and leaves orbiting (swirl colour), clockwise, on the same clock and turned the same (exaggerated) amount. */
const X0 = 170, XF = 262, X1 = 470, TIP = 86, RT = 80, AX = TIP + RT, BOT = AX + RT, RHH = M.rh / M.rt, RHP = RT * RHH, HUB = AX - RHP, HUBB = AX + RHP;
const TURNS = 1.5;                                             // a drawing constant, not a physics number: whole turns drawn past the fan (exaggerated)
const K = TURNS * 2 * PI / (X1 - XF);                          // radians of swirl per px downstream, as drawn (the ring's hero turns this much)
const V = 2 * PI * RT / TURN * M.Cx / T.U, DUR = (X1 - X0) / V;   // px/s downstream (Cx on the fan's clock); s to cross the view
const HERO = [.76, 0];                                         // the cylinder's radius (share of the tip's) and the hero's angle at the fan: on top
const RS = RT * HERO[0], QH = Math.asin(RHP / RS);             // the cylinder's radius, px; the far side is behind the hub within QH of 3 o'clock behind
const FX = (XF - X0) / (X1 - X0);                              // the share of the crossing spent upstream of the fan
const th = (a0, x) => a0 + K * Math.max(0, x - XF), yA = a => AX - RS * Math.cos(a);   // angle round the axis at x; its height on the page
/* where a strand is: u upstream, n near half, f far half, h hidden (far, behind the hub) */
const where = (a0, x) => { if (x <= XF) return 'u'; const a = th(a0, x); return Math.sin(a) >= 0 ? 'n' : Math.abs(RS * Math.cos(a)) < RHP ? 'h' : 'f'; };
const STR = [0, PI];                                           // the helices' angles at the fan: on top (the hero's) and underneath
const NEAR = ' class="guide" data-q="swirl" style="opacity:1;stroke-width:3.5"', FAR = ' class="guide sw2" data-q="swirl" style="opacity:.6;stroke-width:2;stroke-dasharray:6 5"';
/* one helix past the fan, cut into its near and far runs (sampled every 4 px, plus the exact edges: the top and bottom,
   where it changes side, and the hub's edges behind) */
const spiral = a0 => { const cuts = []; for (let k = -1; k <= 2 * TURNS + 2; k++) cuts.push(k * PI, (k * 2 + 1.5) * PI - QH, (k * 2 + 1.5) * PI + QH);
  const xs = [...new Set([...Array.from({ length: 53 }, (_, i) => XF + 4 * i), ...cuts.map(c => XF + (c - a0) / K)].map(x => +x.toFixed(3)))].filter(x => x >= XF && x <= X1).sort((p, q) => p - q);
  const runs = []; let run = null;
  for (let i = 1; i < xs.length; i++) { const s = where(a0, (xs[i - 1] + xs[i]) / 2);
    if (s === 'h') { run = null; continue; }
    if (!run || run.s !== s) runs.push(run = { s, p: [xs[i - 1]] }); run.p.push(xs[i]); }
  return runs; };
const runPath = r => `<path d="${r.p.map((x, j) => `${j ? 'L' : 'M'}${n1(x)} ${n1(yA(th(r.a0, x)))}`).join('')}"${r.s === 'n' ? NEAR : FAR}/>`;
const helix = s => STR.map(a0 => spiral(a0).filter(r => r.s === s).map(r => runPath({ ...r, a0 })).join('')).join('');
const inlet = STR.map(a => `<path d="M${X0} ${n1(yA(a))}L${XF} ${n1(yA(a))}" class="guide" data-q="axial"/>`).join('');
const ENVP = `<path data-k="sEnv" d="M${XF} ${n1(yA(0))}L${X1} ${n1(yA(0))}M${XF} ${n1(yA(PI))}L${X1} ${n1(yA(PI))}" style="fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:1.5;stroke-dasharray:2 6"/>`;
/* a moving parcel: x at Cx on the clock, its height following its helix (sampled), its size its depth (nearer, bigger),
   its opacity its side (near, far, hidden behind the hub); the hero changes colour at the fan */
const parcel = (a0, lag, hero) => {
  const xAt = k => X0 + (X1 - X0) * k, b = `begin="${n1(-lag * DUR)}s" dur="${n1(DUR)}s" repeatCount="indefinite"`, N = 72, r0 = hero ? 8 : 4.5;
  const ks = [0, FX, ...Array.from({ length: N }, (_, i) => FX + (1 - FX) * (i + 1) / N)], fk = k => k.toFixed(4), kt = `keyTimes="${ks.map(fk).join(';')}"`;
  const cy = `<animate attributeName="cy" values="${ks.map(k => n1(yA(th(a0, xAt(k))))).join(';')}" ${kt} ${b}/>`;
  const rr = `<animate attributeName="r" values="${ks.map(k => n1(r0 * (1 + .3 * Math.sin(th(a0, xAt(k)))))).join(';')}" ${kt} ${b}/>`;
  const OP = hero ? { u: 1, n: 1, f: .45, h: 0 } : { u: .7, n: .8, f: .3, h: 0 }, ops = [], ko = [];
  for (let i = 0; i <= 400; i++) { const k = i / 400, o = OP[where(a0, xAt(k) + (i < 400 ? 1e-6 : 0))]; if (!ops.length || ops[ops.length - 1] !== o) { ops.push(o); ko.push(fk(k)); } }
  const op = ops.length < 2 ? '' : `<animate attributeName="opacity" values="${ops.join(';')}" keyTimes="${ko.join(';')}" calcMode="discrete" ${b}/>`;
  return `<circle cx="${n1(xAt(lag))}" cy="${n1(yA(th(a0, xAt(lag))))}" r="${r0}"${hero ? ' class="hero hin" data-q="swirl"' : ' class="k pc" style="fill:var(--tri-1,var(--ink));stroke:none;opacity:.7"'}><animate attributeName="cx" from="${X0}" to="${X1}" ${b}/>${cy}${rr}${op}${hero ? `<animate attributeName="class" values="hero hin;hero hout" keyTimes="0;${FX.toFixed(3)}" calcMode="discrete" ${b}/>` : ''}</circle>`;
};
const PARCELS = [[PI, .12], [0, .5], [PI, .62], [0, .82]];   // [angle at the fan, share of the crossing at the clock's 0]
/* the hero in the front ring: still while it comes in (no swirl, axial colour), then orbiting clockwise with its Vθ (swirl
   colour), synced with the side view: the same clock, turned the same TURNS (exaggerated, like the side view's; the ring's
   other air keeps its true rate) */
const ringHero = () => {
  const [r, p0] = HERO, a = PI / 2 - p0, c = [RING.s * r * R * Math.cos(a), -RING.s * r * R * Math.sin(a)], e = [c[0] + 30 * Math.sin(a), c[1] + 30 * Math.cos(a)];
  const fx = FX.toFixed(3), b = `dur="${n1(DUR)}s" repeatCount="indefinite"`;
  return `<g class="rh" transform="translate(${RING.x} ${RING.y})"><g><animateTransform attributeName="transform" type="rotate" values="0 0 0;0 0 0;${dg(K * (X1 - XF))} 0 0" keyTimes="0;${fx};1" ${b}/>
    <g data-q="swirl"><line x1="${n1(c[0])}" y1="${n1(c[1])}" x2="${n1(e[0])}" y2="${n1(e[1])}" stroke-width="${ASTROKE}" marker-end="url(#ahB)" opacity="0"><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;${fx};${(+fx + .04).toFixed(3)};1" ${b}/></line><circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="7" class="hero hin"><animate attributeName="class" values="hero hin;hero hout" keyTimes="0;${fx}" calcMode="discrete" ${b}/></circle></g></g></g>`;
};
const L1 = BOT + 30, L2 = BOT + 58, L3 = BOT + 86;              // the label rows under the side view
const SIDE = (o = {}) => `<text x="76" y="40" text-anchor="middle" class="k">from the front</text><text x="325" y="40" text-anchor="middle" class="k">from the side</text>
  ${helix('f')}<rect data-k="sHubF" x="${X0}" y="${n1(HUB)}" width="${X1 - X0}" height="${n1(HUBB - HUB)}" style="fill:var(--tri-3,var(--ink-3));opacity:.18;stroke:none"/>
  <line data-k="sTip" x1="${X0}" y1="${TIP}" x2="${X1}" y2="${TIP}" class="case"/><line data-k="sTip2" x1="${X0}" y1="${BOT}" x2="${X1}" y2="${BOT}" class="case"/><line data-k="sHub" x1="${X0}" y1="${n1(HUB)}" x2="${X1}" y2="${n1(HUB)}" class="case" style="stroke-width:2"/><line data-k="sHub2" x1="${X0}" y1="${n1(HUBB)}" x2="${X1}" y2="${n1(HUBB)}" class="case" style="stroke-width:2"/><line data-k="sAx" x1="${X0}" y1="${AX}" x2="${X1}" y2="${AX}" class="ax"/><text data-k="sAxT" x="${X0 + 4}" y="${AX + 8}" class="k">axis</text>
  <g class="sq"><rect data-k="sBl" x="${XF - 9}" y="${TIP + 3}" width="18" height="${n1(HUB - TIP - 6)}" rx="6" class="blade"/><rect data-k="sBl2" x="${XF - 9}" y="${n1(HUBB + 3)}" width="18" height="${n1(BOT - HUBB - 6)}" rx="6" class="blade"/></g>
  ${inlet}${ENVP}${helix('n')}${PARCELS.map(([a, l]) => parcel(a, l)).join('')}${cue(o.hero, parcel(HERO[1], 0, true))}
  <text data-k="sIn" x="${X0 + 2}" y="${L1}" data-q="axial">straight in</text><text data-k="sOut" x="${X1}" y="${L1}" text-anchor="end" data-q="swirl">swirling out</text>
  <text data-k="sLeg" x="${X1}" y="${L2}" text-anchor="end" data-q="swirl">spiralling round the axis</text>
  ${(o.lines || [[10, 'turns drawn'], [34, 'tighter than real']]).map(([y, t]) => `<text x="${RING.x}" y="${L1 + y}" text-anchor="middle" class="k" style="font-size:20px">${t}</text>`).join('')}${ringHero()}`;
const TORQUE = c => cue(c, `<path data-k="tq" d="${arc(RING, R + 20, -.7, -2.45)}" class="n" stroke-width="${ASTROKE}" marker-end="url(#ahB)"/><text data-k="tqT" x="${RING.x}" y="${RING.y + 92}" text-anchor="middle" class="n">torque</text>`);   // neutral ink in steps 4 and 5: the voice's highlight says when it is "now"
const SW = (q, s) => `<tspan data-q="${q}">${s}</tspan>`;

/* Step 4: torque. Sentence 0: the torque arc, in the front plane. Sentence 1: the spin each kilogram brings in and takes out;
   the hero parcel comes in straight and leaves orbiting. Sentence 2: the torque is ṁ times that change. */
P.torque = SVG('ESN 011’s fan from the front, small, beside the same fan from the side. The side view shows the whole duct, with the hub round the axis in the middle. The air comes in straight along the axis; past the fan it spirals round the axis at the same radius, like a spring seen from the side: on the near side, bright, it comes over the top towards us and down; underneath and up the far side, faint, it goes behind the hub. The turns are drawn tighter than real, about one and a half turns across the view, so the spiral shows; a note says so. In the front view the same air turns round the axis, clockwise. One highlighted parcel enters on top with no swirl and leaves orbiting, round and round, in both views at once. The torque on the air, drawn round the front view, is the rate the blades change its spin: in, r1 times V theta 1; out, r2 times V theta 2.',
  `${CORE(RING)}${SIDE({ hero: { hi: 1 } })}${TORQUE({ at: 0, hi: 2 })}
  ${cue({ at: 1 }, `<text x="${X0}" y="70" class="k">in: r₁${SW('swirl', 'Vθ₁')}</text><text x="${X1}" y="70" text-anchor="end" class="k">out: r₂${SW('swirl', 'Vθ₂')}</text>`)}`, VB.torque);

/* Step 5: power = torque × ω. Sentence 1: ω round the ring, and a bar fills to the fan's bypass power (calc.js), in ink,
   labelled as the bypass air's share (calc's M.P is the bypass mass flow times the work per kilogram).
   The bar, not a counting number: check.mjs binds every number a picture shows to the lesson's calc, so in-between values
   can't show. */
P.power = SVG(`ESN 011’s fan from the front, small, turning at omega, beside the same fan from the side, the air leaving it spiralling round the axis, its turns drawn tighter than real. Power is the torque times omega: a bar fills to ${f(MW, 1)} megawatts into the bypass air.`,
  `${CORE(RING)}${SIDE()}${TORQUE()}${OMEGA(RING, { at: 1 })}
  ${cue({ at: 1 }, `<text x="325" y="${L3}" text-anchor="middle" class="k">power = torque × ${SW('blade', 'ω')}</text><rect x="190" y="${L3 + 14}" width="170" height="14" rx="3" class="bar"/><text x="370" y="${L3 + 29}" class="n big">${f(MW, 1)} MW</text><text x="190" y="${L3 + 56}" class="k">into the bypass air</text>`)}`, VB.power);

/* Step 7: no swirl in, one radius. Sentence 0: U₁Vθ₁ is struck out (a thin ink-3 strike, the term dimmed) and is 0: the
   air comes in straight. Sentence 1, which names the radii: the inlet and exit radii, r₁ and r₂, the blade's two edges at
   the tip, come in and hold a moment (fan.js: .late), then slide together into one radius, and "r₁ = r₂, so U₁ = U₂ = U"
   follows, on its own line under the labels. U itself is drawn at the tip in the front ring, labelled at its arrowhead. */
P.noSwirl = (() => {
  const { e, h } = TIPU(RING, 50), xa = XF - 9, xb = XF + 9, xm = XF, TW = 62;   // TW: the struck term's drawn width
  const mark = (x, lab, anchor) => `<line x1="${x}" y1="${AX}" x2="${x}" y2="${TIP + 3}" class="ink" stroke-width="3"/><text x="${anchor === 'end' ? x - 10 : x + 10}" y="128" class="k"${anchor === 'end' ? ' text-anchor="end"' : ''}>${lab}</text>`;
  const fly = dx => `<g class="fly late" style="--dx:${dx}px"><line x1="${xm}" y1="${AX}" x2="${xm}" y2="${TIP + 3}" class="ink" stroke-width="3"/></g>`;
  /* the step asks first (find: in lesson.js): nothing is struck out or slid together until the answer is in (.post, pics/fan.js) */
  return SVG('ESN 011’s fan from the front, small, with the blade tip moving at U, beside the same fan from the side. The air arrives straight along the axis and leaves swirling. Written above it: in, U1 times V theta 1; out, U2 times V theta 2.',
    `${CORE(RING)}${SIDE({ lines: [[2, 'turns drawn'], [34, 'tighter'], [66, 'than real']] })}${OMEGA(RING)}<text data-k="UT" x="${n1(e[0] + 15)}" y="${n1(e[1] + 2)}" text-anchor="middle" data-q="blade">U</text>
    <text x="${X0}" y="70" class="k">in:</text><text x="${X0 + 34}" y="70" class="t1" textLength="${TW}" lengthAdjust="spacingAndGlyphs">${SW('blade', 'U₁')}${SW('swirl', 'Vθ₁')}</text><text x="${X1}" y="70" text-anchor="end" class="k">out: ${SW('blade', 'U₂')}${SW('swirl', 'Vθ₂')}</text>
    <style>main:not(:has(.ask .go:not([hidden]))) svg.m1b .t1{opacity:1!important}</style><g class="post">${cue({ at: 0, hi: 0 }, `<line x1="${X0 + 31}" y1="62" x2="${X0 + 37 + TW}" y2="62" class="strike"/><text x="${X0 + 44 + TW}" y="70" class="n">= 0</text>`, 'strk')}
    <g class="sep" data-at="1">${mark(xa, 'r₁', 'end')}${mark(xb, 'r₂')}</g>
    ${cue({ at: 1, hi: 1 }, `${fly(xa - xm)}${fly(xb - xm)}<text x="${X0}" y="${L3}" class="late"><tspan class="k">r₁ = r₂, so </tspan>${SW('blade', 'U₁ = U₂ = U')}</text>`, 'merge')}</g>`, VB.noSwirl, h + TIPS(), 'Your answer is in. The air arrives straight, with no swirl, so the inlet term U1 times V theta 1 is zero. At the tip the air enters and leaves the blade at the same radius, r1 equal to r2, so U1 and U2 are one U. It leaves swirling, spiralling round the axis at that same radius, its turns drawn tighter than real so the spiral shows.');
})();
})();
