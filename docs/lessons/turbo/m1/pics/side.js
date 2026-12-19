/* m1 pictures · the fan from the side, beside a front ring (lane B). Step pictures: P.torque, P.power, P.noSwirl.
   They share the swirl stage of pics/fan.js (P._sw, data-stage "fan"): the front fan of steps 3 and 6 shrinks to the ring. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
const { SVG, VB, CORE, OMEGA, TIPU, TIPS, RING, R, TURN, AT, pt, arc, cue, n1, dg } = P._sw, { ASTROKE } = P;
const PI = Math.PI, MW = M.P / 1e6;
/* SIDE: the fan from the side, to the front ring's scale of time, drawn as a meridional view: every parcel at its own
   radius, whatever its angle round the axis, so a streamline is a straight line at constant height (the same radius in and
   out, which step 7 says aloud). Air comes in straight along the axis at Cx (axial colour, solid strands) and leaves
   swirling (swirl colour, dashed strands). The swirl is round the axis, across this page: on the top half, the side
   facing us, the fan (clockwise from the front) carries the air towards us, so the swirling strands carry ⊙ marks, "out
   of the page" (the legend says so). One parcel, the hero, is shown in the front ring as well: it enters with no swirl
   (axial colour) and leaves orbiting (swirl colour), on the same clock. */
const X0 = 170, XF = 262, X1 = 470, TIP = 86, AX = 186, RT = 100, RHH = M.rh / M.rt, HUB = AX - RT * RHH;
const K = T.Vt / (M.Cx * RT);                                 // radians of swirl per px downstream (the ring's hero turns this much)
const V = 2 * PI * RT / TURN * M.Cx / T.U, DUR = (X1 - X0) / V;   // px/s downstream (Cx on the fan's clock); s to cross the view
const ht = r => AX - RT * r;                                   // a radius (share of the tip's) -> its height in the side view
const LINES = [[.9], [.76], [.5]], HERO = [.63, -.75];               // the guide strands' radii, spread from tip to hub; the hero's radius and angle
const FX = (XF - X0) / (X1 - X0);                              // the share of the crossing spent upstream of the fan
const OUT = (x, y) => `<g class="od" data-q="swirl"><circle cx="${n1(x)}" cy="${n1(y)}" r="6.5" class="ring"/><circle cx="${n1(x)}" cy="${n1(y)}" r="2.2"/></g>`;   // ⊙: coming out of the page
/* a guide strand: straight in (axial, solid), straight out at the same height (swirl, dashed), with ⊙ marks on the way out,
   staggered between neighbouring strands */
const guide = ([r], j) => { const y = ht(r), xs = j % 2 ? [355, 425] : [320, 390, 455];
  return `<path d="M${X0} ${n1(y)}L${XF} ${n1(y)}" class="guide" data-q="axial"/><path d="M${XF} ${n1(y)}L${X1} ${n1(y)}" class="guide sw2" data-q="swirl"/>${j < 0 ? '' : xs.map(x => OUT(x, y)).join('')}`; };
const parcel = ([r], lag, hero) => {
  const x = X0 + (X1 - X0) * lag, y = ht(r), b = `begin="${n1(-lag * DUR)}s" dur="${n1(DUR)}s" repeatCount="indefinite"`;
  return `<circle cx="${n1(x)}" cy="${n1(y)}" r="${hero ? 8 : 4.5}"${hero ? ' class="hero hin" data-q="swirl"' : ' class="k pc" style="fill:var(--tri-1,var(--ink));stroke:none;opacity:.7"'}><animate attributeName="cx" from="${X0}" to="${X1}" ${b}/>${hero ? `<animate attributeName="class" values="hero hin;hero hout" keyTimes="0;${FX.toFixed(3)}" calcMode="discrete" ${b}/>` : ''}</circle>`;
};
/* the hero in the front ring: still while it comes in (no swirl, axial colour), then orbiting clockwise with its Vθ (swirl
   colour), synced with the side view */
const ringHero = () => {
  const [r, p0] = HERO, a = PI / 2 - p0, c = [RING.s * r * R * Math.cos(a), -RING.s * r * R * Math.sin(a)], e = [c[0] + 30 * Math.sin(a), c[1] + 30 * Math.cos(a)];
  const fx = FX.toFixed(3), b = `dur="${n1(DUR)}s" repeatCount="indefinite"`;
  return `<g class="rh" transform="translate(${RING.x} ${RING.y})"><g><animateTransform attributeName="transform" type="rotate" values="0 0 0;0 0 0;${dg(K * (X1 - XF))} 0 0" keyTimes="0;${fx};1" ${b}/>
    <g data-q="swirl"><line x1="${n1(c[0])}" y1="${n1(c[1])}" x2="${n1(e[0])}" y2="${n1(e[1])}" stroke-width="${ASTROKE}" marker-end="url(#ahB)" opacity="0"><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;${fx};${(+fx + .04).toFixed(3)};1" ${b}/></line><circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="7" class="hero hin"><animate attributeName="class" values="hero hin;hero hout" keyTimes="0;${fx}" calcMode="discrete" ${b}/></circle></g></g></g>`;
};
const SIDE = (o = {}) => `<text x="76" y="40" text-anchor="middle" class="k">from the front</text><text x="325" y="40" text-anchor="middle" class="k">from the side</text>
  <line data-k="sTip" x1="${X0}" y1="${TIP}" x2="${X1}" y2="${TIP}" class="case"/><line data-k="sHub" x1="${X0}" y1="${n1(HUB)}" x2="${X1}" y2="${n1(HUB)}" class="case" style="stroke-width:2"/><line data-k="sAx" x1="${X0}" y1="${AX}" x2="${X1}" y2="${AX}" class="ax"/><text data-k="sAxT" x="${X0 + 2}" y="${AX + 24}" class="k">axis</text>
  <g class="sq"><rect data-k="sBl" x="${XF - 9}" y="${TIP + 3}" width="18" height="${n1(HUB - TIP - 6)}" rx="6" class="blade"/></g>
  ${LINES.map(guide).join('')}${guide(HERO, -1)}${LINES.map(l => parcel(l, 0) + parcel(l, .5)).join('')}${cue(o.hero, parcel(HERO, 0, true))}
  <text data-k="sLeg" x="${X1}" y="${AX + 24}" text-anchor="end" data-q="swirl">⊙ = out of the page</text>
  <text data-k="sIn" x="${X0 + 2}" y="${AX + 54}" data-q="axial">straight in</text><text data-k="sOut" x="${X1}" y="${AX + 54}" text-anchor="end" data-q="swirl">swirling out</text>${ringHero()}`;
const TORQUE = c => cue(c, `<path data-k="tq" d="${arc(RING, R + 20, -.7, -2.45)}" class="n" stroke-width="${ASTROKE}" marker-end="url(#ahB)"/><text data-k="tqT" x="${RING.x}" y="${RING.y + 92}" text-anchor="middle" class="n">torque</text>`);   // neutral ink in steps 4 and 5: the voice's highlight says when it is "now"
const SW = (q, s) => `<tspan data-q="${q}">${s}</tspan>`;

/* Step 4: torque. Sentence 0: the torque arc, in the front plane. Sentence 1: the spin each kilogram brings in and takes out;
   the hero parcel comes in straight and leaves orbiting. Sentence 2: the torque is ṁ times that change. */
P.torque = SVG('ESN 011’s fan from the front, small, beside the same fan from the side. In the side view the air comes in straight along the axis and leaves at the same radius, swirling round the axis: marked as coming out of the page; in the front view the same air turns round the axis, clockwise. One highlighted parcel enters with no swirl and leaves orbiting. The torque on the air, drawn round the front view, is the rate the blades change its spin: in, r1 times V theta 1; out, r2 times V theta 2.',
  `${CORE(RING)}${SIDE({ hero: { hi: 1 } })}${TORQUE({ at: 0, hi: 2 })}
  ${cue({ at: 1 }, `<text x="${X0}" y="70" class="k">in: r₁${SW('swirl', 'Vθ₁')}</text><text x="${X1}" y="70" text-anchor="end" class="k">out: r₂${SW('swirl', 'Vθ₂')}</text>`)}`, VB.torque);

/* Step 5: power = torque × ω. Sentence 1: ω round the ring, and a bar fills to the fan's bypass power (calc.js), in ink,
   labelled as the bypass air's share (calc's M.P is the bypass mass flow times the work per kilogram).
   The bar, not a counting number: check.mjs binds every number a picture shows to the lesson's calc, so in-between values
   can't show. */
P.power = SVG(`ESN 011’s fan from the front, small, turning at omega, beside the same fan from the side, the air leaving it swirling. Power is the torque times omega: a bar fills to ${f(MW, 1)} megawatts into the bypass air.`,
  `${CORE(RING)}${SIDE()}${TORQUE()}${OMEGA(RING, { at: 1 })}
  ${cue({ at: 1 }, `<text x="325" y="266" text-anchor="middle" class="k">power = torque × ${SW('blade', 'ω')}</text><rect x="190" y="280" width="170" height="14" rx="3" class="bar"/><text x="370" y="295" class="n big">${f(MW, 1)} MW</text><text x="190" y="322" class="k">into the bypass air</text>`)}`, VB.power);

/* Step 7: no swirl in, one radius. Sentence 0: U₁Vθ₁ is struck out (a thin ink-3 strike, the term dimmed) and is 0: the
   air comes in straight. Sentence 1, which names the radii: the inlet and exit radii, r₁ and r₂, the blade's two edges at
   the tip, come in and hold a moment (fan.js: .late), then slide together into one radius, and "r₁ = r₂, so U₁ = U₂ = U"
   follows, on its own line under the labels. U itself is drawn at the tip in the front ring, labelled at its arrowhead. */
P.noSwirl = (() => {
  const { e, h } = TIPU(RING, 50), xa = XF - 9, xb = XF + 9, xm = XF, TW = 62;   // TW: the struck term's drawn width
  const mark = (x, lab, anchor) => `<line x1="${x}" y1="${AX}" x2="${x}" y2="${TIP + 3}" class="ink" stroke-width="3"/><text x="${anchor === 'end' ? x - 10 : x + 10}" y="128" class="k"${anchor === 'end' ? ' text-anchor="end"' : ''}>${lab}</text>`;
  const fly = dx => `<g class="fly late" style="--dx:${dx}px"><line x1="${xm}" y1="${AX}" x2="${xm}" y2="${TIP + 3}" class="ink" stroke-width="3"/></g>`;
  return SVG('ESN 011’s fan from the front, small, with the blade tip moving at U, beside the same fan from the side. The air arrives straight, with no swirl, so the inlet term U1 times V theta 1 is zero. At the tip the air enters and leaves the blade at the same radius, r1 equal to r2, so U1 and U2 are one U. It leaves swirling.',
    `${CORE(RING)}${SIDE()}${OMEGA(RING)}<text data-k="UT" x="${n1(e[0] + 15)}" y="${n1(e[1] + 2)}" text-anchor="middle" data-q="blade">U</text>
    <text x="${X0}" y="70" class="k">in:</text><text x="${X0 + 34}" y="70" class="t1" textLength="${TW}" lengthAdjust="spacingAndGlyphs">${SW('blade', 'U₁')}${SW('swirl', 'Vθ₁')}</text><text x="${X1}" y="70" text-anchor="end" class="k">out: ${SW('blade', 'U₂')}${SW('swirl', 'Vθ₂')}</text>
    ${cue({ at: 0, hi: 0 }, `<line x1="${X0 + 31}" y1="62" x2="${X0 + 37 + TW}" y2="62" class="strike"/><text x="${X0 + 44 + TW}" y="70" class="n">= 0</text>`, 'strk')}
    <g class="sep" data-at="1">${mark(xa, 'r₁', 'end')}${mark(xb, 'r₂')}</g>
    ${cue({ at: 1, hi: 1 }, `${fly(xa - xm)}${fly(xb - xm)}<text x="${X0}" y="${AX + 82}" class="late"><tspan class="k">r₁ = r₂, so </tspan>${SW('blade', 'U₁ = U₂ = U')}</text>`, 'merge')}`, VB.noSwirl, h + TIPS());
})();
})();
