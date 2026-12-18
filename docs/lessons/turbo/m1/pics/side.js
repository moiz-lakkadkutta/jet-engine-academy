/* m1 pictures · the fan from the side, beside a front ring (lane B). Step pictures: P.torque, P.power, P.noSwirl.
   They share the swirl stage of pics/fan.js (P._sw, data-stage "fan"): the front fan of steps 3 and 6 shrinks to the ring. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
const { SVG, CORE, OMEGA, TIPU, RING, R, TURN, AT, pt, arc, cue, n1, dg } = P._sw;
const PI = Math.PI, MW = M.P / 1e6;
/* SIDE: the fan from the side, to the front ring's scale of time. Air comes in straight along the axis at Cx (axial colour)
   and leaves corkscrewing round it (swirl colour). A parcel at radius r and angle φ (from straight up, turning the same
   way as the fan) is drawn at height r·cos φ; its depth, r·sin φ, sets its size and brightness, so the far side is smaller
   and dimmer. Behind the fan φ grows by Vθ₂/(r·Cx) per metre: the helix pitch is 2πr·Cx/Vθ₂ (the air turns as one, so
   Vθ grows with r and the pitch is the same at every radius). One parcel, the hero, is shown in the ring as well: it
   enters with no swirl and leaves orbiting, on the same clock. */
const X0 = 170, XF = 262, X1 = 470, TIP = 86, AX = 186, RT = 100, HUB = AX - RT * M.rh / M.rt;
const K = T.Vt / (M.Cx * RT);                                 // radians of swirl per px downstream
const V = 2 * PI * RT / TURN * M.Cx / T.U, DUR = (X1 - X0) / V;   // px/s downstream (Cx on the fan's clock); s to cross the view
const phi = (x, p0) => p0 + K * Math.max(0, x - XF);
const at = (x, r, p0) => { const p = phi(x, p0); return { x, y: AX - RT * r * Math.cos(p), z: -Math.sin(p) }; };   // z > 0: towards the viewer
const N = 20, XS = Array.from({ length: N + 1 }, (_, i) => X0 + (X1 - X0) * i / N);
const LINES = [[.92, -.5], [.75, -1], [.6, -.6]], HERO = [.82, -.75];
const guide = ([r, p0]) => { const s = XS.filter(x => x >= XF).map(x => at(x, r, p0)); return `<path d="M${X0} ${n1(at(X0, r, p0).y)}L${XF} ${n1(s[0].y)}" class="guide" data-q="axial"/><path d="M${s.map(q => `${n1(q.x)} ${n1(q.y)}`).join('L')}" class="guide sw2" data-q="swirl"/>`; };
const parcel = ([r, p0], lag, hero) => {
  const s = XS.map(x => at(x, r, p0)), sz = q => n1(hero ? 7.5 + 2.5 * q.z : 4.5 + 2.5 * q.z), op = q => (.55 + .4 * q.z).toFixed(2);
  const x = X0 + (X1 - X0) * lag, q0 = at(x, r, p0), b = `begin="${n1(-lag * DUR)}s" dur="${n1(DUR)}s" repeatCount="indefinite"`;
  return `<circle cx="${n1(x)}" cy="${n1(q0.y)}" r="${sz(q0)}" opacity="${op(q0)}"${hero ? ' class="hero" data-q="swirl"' : ' class="k" style="fill:var(--tri-1,var(--ink));stroke:none"'}><animate attributeName="cx" from="${X0}" to="${X1}" ${b}/><animate attributeName="cy" values="${s.map(q => n1(q.y)).join(';')}" ${b}/><animate attributeName="r" values="${s.map(sz).join(';')}" ${b}/><animate attributeName="opacity" values="${s.map(op).join(';')}" ${b}/></circle>`;
};
/* the hero in the front ring: still while it comes in (no swirl), then orbiting with its Vθ, synced with the side view */
const ringHero = () => {
  const [r, p0] = HERO, a = PI / 2 + p0, c = [RING.s * r * R * Math.cos(a), -RING.s * r * R * Math.sin(a)], e = [c[0] - 30 * Math.sin(a), c[1] - 30 * Math.cos(a)];
  const fx = ((XF - X0) / (X1 - X0)).toFixed(3), b = `dur="${n1(DUR)}s" repeatCount="indefinite"`;
  return `<g transform="translate(${RING.x} ${RING.y})"><g><animateTransform attributeName="transform" type="rotate" values="0 0 0;0 0 0;${dg(-K * (X1 - XF))} 0 0" keyTimes="0;${fx};1" ${b}/>
    <g data-q="swirl"><line x1="${n1(c[0])}" y1="${n1(c[1])}" x2="${n1(e[0])}" y2="${n1(e[1])}" stroke-width="3" marker-end="url(#ahB)" opacity="0"><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;${fx};${(+fx + .04).toFixed(3)};1" ${b}/></line><circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="7" class="hero"/></g></g></g>`;
};
const SIDE = (o = {}) => `<text x="76" y="40" text-anchor="middle" class="k">from the front</text><text x="325" y="40" text-anchor="middle" class="k">from the side</text>
  <line data-k="sTip" x1="${X0}" y1="${TIP}" x2="${X1}" y2="${TIP}" class="case"/><line data-k="sHub" x1="${X0}" y1="${n1(HUB)}" x2="${X1}" y2="${n1(HUB)}" class="case" style="stroke-width:2"/><line data-k="sAx" x1="${X0}" y1="${AX}" x2="${X1}" y2="${AX}" class="ax"/><text data-k="sAxT" x="${X0 + 2}" y="${AX + 24}" class="k">axis</text>
  <g class="sq"><rect data-k="sBl" x="${XF - 9}" y="${TIP + 3}" width="18" height="${n1(HUB - TIP - 6)}" rx="6" class="blade"/></g>
  ${LINES.map(guide).join('')}${guide(HERO)}${LINES.map(l => parcel(l, 0) + parcel(l, .5)).join('')}${cue(o.hero, parcel(HERO, 0, true))}
  <text data-k="sIn" x="${X0 + 2}" y="${AX + 50}" data-q="axial">straight in</text><text data-k="sOut" x="${X1}" y="${AX + 50}" text-anchor="end" data-q="swirl">swirling out</text>${ringHero()}`;
const TORQUE = (cls, c) => cue(c, `<path data-k="tq" d="${arc(RING, R + 20, -2.45, -.7)}" class="${cls}" stroke-width="3" marker-end="url(#ahB)"/><text data-k="tqT" x="${RING.x}" y="${RING.y + 92}" text-anchor="middle" class="${cls}">torque</text>`);
const SW = (q, s) => `<tspan data-q="${q}">${s}</tspan>`;

/* Step 4: torque. Sentence 0: the torque arc, in the front plane. Sentence 1: the spin each kilogram brings in and takes out;
   the hero parcel comes in straight and leaves orbiting. Sentence 2: the torque is ṁ times that change. */
P.torque = SVG('ESN 011’s fan from the front, small, beside the same fan from the side. In the side view the air comes in straight along the axis and leaves corkscrewing round it; in the front view the same air turns round the axis. One highlighted parcel enters with no swirl and leaves orbiting. The torque on the air, drawn round the front view, is the rate the blades change its spin: in, r1 times V theta 1; out, r2 times V theta 2.',
  `${CORE(RING)}${SIDE({ hero: { hi: 1 } })}${TORQUE('a', { at: 0, hi: 2 })}
  ${cue({ at: 1 }, `<text x="${X0}" y="70" class="k">in: r₁${SW('swirl', 'Vθ₁')}</text><text x="${X1}" y="70" text-anchor="end" class="k">out: r₂${SW('swirl', 'Vθ₂')}</text>`)}`);

/* Step 5: power = torque × ω. Sentence 1: ω round the ring, and a bar fills to the fan's bypass power (calc.js). The bar,
   not a counting number: check.mjs binds every number a picture shows to the lesson's calc, so in-between values can't show. */
P.power = SVG(`ESN 011’s fan from the front, small, turning at omega, beside the same fan from the side, the air leaving it swirling. Power is the torque times omega: a bar fills to ${f(MW, 1)} megawatts into the bypass air.`,
  `${CORE(RING)}${SIDE()}${TORQUE('k')}${OMEGA(RING, { at: 1 })}
  ${cue({ at: 1 }, `<text x="325" y="266" text-anchor="middle" class="k">power = torque × ${SW('blade', 'ω')}</text><rect x="200" y="280" width="170" height="14" rx="3" class="bar"/><text x="380" y="294" class="a big">${f(MW, 1)} MW</text>`)}`);

/* Step 7: no swirl in, one radius. Sentence 0: U₁Vθ₁ is struck out, the air comes in straight. Sentence 1: in and out are
   at the same radius, so U₁ and U₂ slide together into one U. */
P.noSwirl = (() => {
  const { e, h } = TIPU(RING, 50), xa = 196, xb = 444, xm = 300;
  const mark = (x, lab, anchor) => `<line x1="${x}" y1="${AX}" x2="${x}" y2="${TIP + 3}" stroke-width="3"/><text x="${anchor === 'end' ? x - 8 : x + 8}" y="128"${anchor === 'end' ? ' text-anchor="end"' : ''}>${lab}</text>`;
  const fly = dx => `<g class="fly" style="--dx:${dx}px"><line x1="${xm}" y1="${AX}" x2="${xm}" y2="${TIP + 3}" stroke-width="3"/></g>`;
  return SVG('ESN 011’s fan from the front, small, with the blade tip moving at U, beside the same fan from the side. The air arrives straight, with no swirl, so the inlet term U1 times V theta 1 is zero. At the tip the air enters and leaves at the same radius, so U1 and U2 are one U. It leaves swirling.',
    `${CORE(RING)}${SIDE()}${OMEGA(RING)}${h}<text data-k="UT" x="${n1(e[0] + 6)}" y="${n1(e[1] - 8)}" data-q="blade">U</text>
    <text x="${X0}" y="70" class="k">in:</text><text x="${X0 + 28}" y="70">${SW('blade', 'U₁')}${SW('swirl', 'Vθ₁')}</text><text x="${X1}" y="70" text-anchor="end" class="k">out: ${SW('blade', 'U₂')}${SW('swirl', 'Vθ₂')}</text>
    ${cue({ at: 0, hi: 0 }, `<line x1="${X0 + 24}" y1="63" x2="${X0 + 81}" y2="63" class="a" stroke-width="3"/><text x="${X0 + 88}" y="70" class="a">= 0</text>`)}
    <g class="sep" data-q="blade">${mark(xa, 'U₁')}${mark(xb, 'U₂', 'end')}</g>
    ${cue({ at: 1, hi: 1 }, `<g data-q="blade">${fly(xa - xm)}${fly(xb - xm)}<text x="${xm}" y="${AX + 24}" text-anchor="middle">U₁ = U₂ = U</text></g>`, 'merge')}`);
})();
})();
