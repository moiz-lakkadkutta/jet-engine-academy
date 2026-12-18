/* m1 pictures · the fan tip unrolled into a row of blades (lane C). Step pictures: P.cas8, P.cas9, P.cas10 (steps 10-11), P.cas12, P.cas13.
   The tip ring is cut and laid flat: a row of aerofoils, the axis to the right, the blades sliding down the page at U.
   Everything is drawn to one scale from calc (M.T, M.Cx): the blade angles are the flow angles β₁ and β₂, the velocity
   triangles are pinned to the leading and trailing edges, and the air dots move at Cx (seen from the ground) or at W
   (riding with the blades) with the speeds in the ratio calc gives. All one data-stage, so neighbouring steps morph. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
const R = Math.PI / 180, s = 0.3, pitch = 100, LE = [140, 200], Cx = M.Cx;   // s: px per m/s; one blade's axial chord and the pitch, px
const F = v => f(v, 1), n1 = v => +v.toFixed(1), pt = ([x, y]) => `${n1(x)} ${n1(y)}`;

/* one blade: the camber line turns linearly from β₁ at the leading edge to β₂ at the trailing edge (no incidence, no
   deviation), so tan β integrates to a log; a NACA-style thickness on top. Returns the outline and the camber points. */
const blade = (t, x0, y0, cax = 50) => {
  const a = t.b1 * R, k = (t.b2 - t.b1) * R / cax, cam = [], up = [], lo = [], N = 14;
  for (let i = 0; i <= N; i++) {
    const xi = i / N, x = xi * cax, b = a + k * x, y = (Math.log(Math.cos(b)) - Math.log(Math.cos(a))) / k;
    const th = 7 * (2.969 * Math.sqrt(xi) - 1.26 * xi - 3.516 * xi * xi + 2.843 * xi ** 3 - 1.036 * xi ** 4) / 2, nx = Math.sin(b), ny = Math.cos(b);
    cam.push([x0 + x, y0 + y]); up.push([x0 + x - nx * th, y0 + y - ny * th]); lo.push([x0 + x + nx * th, y0 + y + ny * th]);
  }
  return { d: `M${up.map(pt).join('L')}L${[...lo].reverse().map(pt).join('L')}Z`, cam, up, lo, te: cam[N] };
};
const B0 = blade(T, LE[0], LE[1]), TE = B0.te;   // the blade the triangles sit on
/* the triangles, to scale. Inlet: Cx along the axis into the leading edge, U down from its tail, W₁ from U's head up
   into the leading edge (U + W₁ = V₁ = Cx). Exit: W₂ leaves the trailing edge at β₂; from its head U runs down, split by
   the axis line into the relative swirl Wθ₂ (above) and the swirl Vθ₂ (below); V₂ = W₂ + U. */
const tri = t => {
  const q = [LE[0] - Cx * s, LE[1]], qu = [q[0], LE[1] + t.U * s], ex = TE[0] + Cx * s;
  return { q, qu, ex, h: [ex, TE[1] - t.Wt * s], k: [ex, TE[1] + t.Vt * s], a2: Math.atan(t.Vt / Cx) / R };
};
const G = tri(T);

/* parts */
const ln = (k, q, [x1, y1], [x2, y2], ex = '') => `<line data-k="${k}"${q ? ` data-q="${q}"` : ''} x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" marker-end="url(#cah)"${ex}/>`;
const tx = (k, q, x, y, t, ex = '') => `<text data-k="${k}"${q ? ` data-q="${q}"` : ''} x="${n1(x)}" y="${n1(y)}"${ex}>${t}</text>`;
const cue = (o, k, h) => { const at = o.at && o.at[k], hi = o.hi && o.hi[k]; return at == null && hi == null ? h : `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}>${h}</g>`; };
/* an angle arc at the vertex v from the direction a0 to a1 (degrees, screen: 0 = right, 90 = down) */
const arc = (k, q, v, r, a0, a1, lab, lp) => { const p = (a, rr = r) => [v[0] + rr * Math.cos(a * R), v[1] + rr * Math.sin(a * R)], m = lp || p((a0 + a1) / 2, r + 13);   // lp: the label's place, when the middle of the arc is too tight
  return `<path data-k="${k}"${q ? ` data-q="${q}"` : ''} class="arc" d="M${pt(p(a0))}A${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${pt(p(a1))}"/>${tx(k + 't', q, m[0], m[1] + 6, lab, ' text-anchor="middle" style="font-size:18px"')}`; };

/* the moving things: SMIL patterns, so a loop is one animation and the frame never outgrows its picture.
   vU px/s on screen for the blade speed; the air at the same scale (Cx, W). */
const vU = 45, vC = vU * Cx / T.U, da = 30;
const dots = (id, q, slope, anim) => {   // a lattice of dots that is periodic under the move (da, −da·slope): one tile
  const h = slope ? da * slope : da, m = Math.max(1, Math.round(h / da)), dur = n1(da / vC);   // about one dot per da x da/2
  const pts = Array.from({ length: 2 * m }, (_, j) => `<circle cx="${da / 4 + (j % 2) * da / 2}" cy="${n1((j + 0.5) * h / (2 * m))}" r="2.5" data-q="${q}" class="dot"/>`).join('');
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${da}" height="${n1(h)}">${pts}${anim ? `<animateTransform attributeName="patternTransform" type="translate" from="0 0" to="${da} ${n1(-da * slope)}" dur="${dur}s" repeatCount="indefinite"/>` : ''}</pattern>`;
};
const rowPat = (id, move) => { const b = blade(T, LE[0], 0).d, b2 = blade(T, LE[0], pitch).d;   // the blade drawn twice so the tile wraps
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="400" height="${pitch}"><path d="${b}" class="bl"/><path d="${b2}" class="bl"/>${move ? `<animateTransform attributeName="patternTransform" type="translate" from="0 0" to="0 ${pitch}" dur="${n1(pitch / vU)}s" repeatCount="indefinite"/>` : ''}</pattern>`; };
const ROW = [128, 34, 74, 272], UP = [4, 34, 132, 156], DN = [206, 182, 190, 128];   // the blade row, the air upstream, the air downstream: x y w h
const rect = (k, [x, y, w, h], fill, ex = '') => `<rect data-k="${k}" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${fill})"${ex}/>`;

const STYLE = `<style>.cas text,.pic svg.cas text{font:19px var(--f-ui);paint-order:stroke;stroke:var(--stage);stroke-width:5px;stroke-linejoin:round}
.cas line{stroke-width:3}.cas .arc{fill:none;stroke-width:2}.cas .bl{fill:var(--stage-glow);stroke:var(--ink-2);stroke-width:1.5}.cas .dot{opacity:.7}.cas .dot{stroke:none}
.cas [data-q=blade]{stroke:var(--q-blade)}.cas [data-q=swirl]{stroke:var(--q-swirl)}.cas [data-q=axial]{stroke:var(--q-axial)}.cas [data-q=rel]{stroke:var(--q-rel)}
.cas text[data-q=blade],.cas .dot[data-q=blade]{fill:var(--q-blade)}.cas text[data-q=swirl]{fill:var(--q-swirl)}.cas text[data-q=axial],.cas .dot[data-q=axial]{fill:var(--q-axial)}.cas text[data-q=rel],.cas .dot[data-q=rel]{fill:var(--q-rel)}
.cas text[data-q]{stroke:var(--stage)}.cas .ax{stroke:var(--line);stroke-dasharray:4 5;stroke-width:1.5}.cas .lead{stroke:var(--ink-3);stroke-width:1.2}.cas .br{stroke-width:7;opacity:.45}
.cas .cap{fill:var(--ink-2)}.cas:has(.bf.at) .gf{opacity:0;transition:opacity .6s}.cas .gfrow{animation:casin .5s linear 1.4s both}@keyframes casin{from{opacity:0}}
@media (prefers-reduced-motion: reduce){.cas .intro{display:none}}</style>`;
const DEFS = `<defs><marker id="cah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>
${rowPat('cblg', true)}${rowPat('cbl', false)}${dots('cdg', 'axial', 0, true)}${dots('cdb', 'rel', T.U / Cx, true)}${dots('cdx', 'rel', T.Wt / Cx, true)}</defs>`;

/* the inlet triangle on the leading edge */
const INLET = o => `<line class="ax" x1="${n1(G.q[0] - 8)}" y1="${LE[1]}" x2="${LE[0] + 4}" y2="${LE[1]}"/>
  ${cue(o, 'Cx', ln('cx1', 'axial', G.q, LE) + tx('cx1t', 'axial', G.q[0] - 8, LE[1] + 6, `Cx ${F(Cx)}`, ' text-anchor="end"'))}
  ${cue(o, 'U', ln('u1', 'blade', G.q, G.qu) + tx('u1t', 'blade', G.q[0] - 8, (LE[1] + G.qu[1]) / 2 + 12, `U ${F(T.U)}`, ' text-anchor="end"') + tx('u1d', 'blade', G.q[0] - 8, (LE[1] + G.qu[1]) / 2 + 34, '↓ blade', ' text-anchor="end"'))}
  ${cue(o, 'W1', ln('w1', 'rel', G.qu, LE) + arc('b1a', 'rel', LE, 26, 180, 180 - T.b1, 'β₁')
    + `<line class="lead" x1="${n1(G.qu[0] + 10)}" y1="${n1(G.qu[1] - 6)}" x2="${n1(G.qu[0] + 22)}" y2="${n1(G.qu[1] + 12)}"/>` + tx('w1t', 'rel', G.qu[0] + 24, G.qu[1] + 24, o.w1 || `W₁ ${F(T.W1)} at β₁ ${F(T.b1)}°`))}`;

/* the tip ring cut and laid flat: three blades on an arc of the ring straighten into the row (SMIL, once, then gone;
   reduced motion never shows it) */
const INTRO = (() => {
  const Rr = 240, c = [LE[0] + Rr, LE[1]], b = blade(T, 0, 0).d, sp = 'calcMode="spline" keyTimes="0;1" keySplines=".65 0 .35 1" begin="0.2s" dur="1.2s" fill="freeze"';
  const ring = ph => [c[0] - Rr * Math.cos(ph), c[1] + Rr * Math.sin(ph)], e0 = ring(-0.6), e1 = ring(0.6);
  const bl = [-1, 0, 1].map(i => { const ph = i * pitch / Rr, p0 = ring(ph), r0 = n1(-ph / R);
    return `<g transform="translate(${pt(p0)})"><animateTransform attributeName="transform" type="translate" from="${pt(p0)}" to="${LE[0]} ${LE[1] + i * pitch}" ${sp}/><path d="${b}" class="bl" transform="rotate(${r0})"><animateTransform attributeName="transform" type="rotate" from="${r0}" to="0" ${sp}/></path></g>`; }).join('');
  return `<g class="intro"><animate attributeName="opacity" from="1" to="0" begin="1.4s" dur="0.5s" fill="freeze"/><path d="M${pt(e0)}A${Rr} ${Rr} 0 0 0 ${pt(e1)}" fill="none" class="lead"><animate attributeName="d" to="M${LE[0]} ${n1(e0[1])}A100000 100000 0 0 0 ${LE[0]} ${n1(e1[1])}" ${sp}/></path>${bl}</g>`;
})();
/* step 8: ground frame (blades sliding, the air straight in), then riding with the blades (still blades, the air on the slant) */
const SCENE = o => `<svg viewBox="0 0 400 340" data-stage="cascade" class="cas" role="img" aria-label="${o.label}">${DEFS}${STYLE}
  ${o.ground ? `<g class="gf">${o.intro ? INTRO : ''}
    <g class="gfrow">${rect('rowg', ROW, 'cblg')}</g>${cue(o, 'Cx', rect('upg', UP, 'cdg'))}
    <text x="4" y="22" class="cap">Seen from the ground</text></g>
  <g class="bf"${o.ground ? ` data-at="${o.ground}"` : ''}>${rect('row', ROW, 'cbl')}${rect('up', UP, 'cdb')}${tx('cap', '', 4, 22, 'Riding with the blades', ' class="cap"')}</g>` :
  `<g class="bf">${rect('row', ROW, 'cbl')}${rect('up', UP, 'cdb')}${tx('cap', '', 4, 22, 'Riding with the blades', ' class="cap"')}</g>`}
  ${INLET(o)}${o.exit ? o.exit : ''}</svg>`;

/* step 9: the swirl the blade must leave, asked: a stub at the trailing edge */
const ASK = `<g data-at="1"><line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>${ln('vt2', 'swirl', [G.ex, TE[1]], [G.ex, TE[1] + 22])}${tx('vt2t', 'swirl', G.ex + 12, TE[1] + 24, 'Vθ₂ = ?')}</g>`;
/* steps 10-11: the exit triangle on the trailing edge, β₂ still unknown (step 11 asks it); V₂ comes at step 12 */
const EXIT = o => `<g${o.at == null ? '' : ` data-at="${o.at}"`}><line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>
  ${ln('w2', 'rel', TE, G.h)}${arc('b2a', 'rel', TE, 24, 0, -T.b2, 'β₂')}
  <line data-k="wt2" data-q="rel" class="br" x1="${n1(G.ex)}" y1="${n1(G.h[1])}" x2="${n1(G.ex)}" y2="${n1(TE[1])}"/>
  ${tx('w2t', 'rel', G.ex + 14, G.h[1] + 6, `W₂ ${F(T.W2)}`)}${tx('w2b', 'rel', G.ex + 14, G.h[1] + 28, 'at β₂ = ?')}
  ${tx('wt2t', 'rel', G.ex + 14, TE[1] - 30, 'Wθ₂ = U − Vθ₂')}${tx('wt2v', 'rel', G.ex + 14, TE[1] - 8, `= ${F(T.Wt)}`)}
  ${rect('dn', DN, 'cdx')}</g>
  ${ln('vt2', 'swirl', [G.ex, TE[1]], G.k)}${tx('vt2t', 'swirl', G.ex + 14, G.k[1] + 2, `Vθ₂ ${F(T.Vt)} ↓`)}`;

P.cas8 = SCENE({ ground: 2, intro: true, at: { U: 0, Cx: 1, W1: 2 },
  label: `The fan tip unrolled: a row of blades sliding down the page at U, ${F(T.U)} m/s. Seen from the ground, the air comes straight along the axis at Cx, ${F(Cx)} m/s. Riding with the blades, the same air arrives on a slant: W₁, ${F(T.W1)} m/s at β₁ ${F(T.b1)}° from the axis, lined up with the blades’ leading edges.` });
P.cas9 = SCENE({ exit: ASK,
  label: `Riding with the blades: the inlet triangle on a leading edge, Cx ${F(Cx)} m/s, U ${F(T.U)} m/s and W₁ ${F(T.W1)} m/s at β₁ ${F(T.b1)}°. At the trailing edge, the swirl Vθ₂ the blade must leave is the unknown.` });
P.cas10 = SCENE({ exit: EXIT({ at: 1 }), hi: { U: 0 },
  label: `Riding with the blades. Inlet: W₁ ${F(T.W1)} m/s; the blade overtakes the air by the full U, ${F(T.U)} m/s. Exit, on the trailing edge: the air leaves with swirl Vθ₂ ${F(T.Vt)} m/s, so the blade overtakes it by only Wθ₂ = U − Vθ₂ = ${F(T.Wt)} m/s; W₂ ${F(T.W2)} m/s leaves at β₂, unknown.` });

/* ---- steps 12-13: what the blade feels. The passage between two blades, the gauge, the stator. ----
   Laid out in zones, so nothing old competes with the new: the gauge top left, clear of the inlet; the passage in the
   middle with its labels just downstream of its exit; V₂, α₂ and the stator on the right; the caption top right. The
   triangles of steps 8-11 stay in place (they morph in) but dimmed, with bare symbols. The frame stays the size of
   steps 10-11's, and the type is set larger (FS) because the long line and the board leave this picture less room. */
const BA = B0, BB = blade(T, LE[0], LE[1] + pitch), TEB = BB.te;   // A, the blade the triangles sit on; B, the one below
const ROW12 = [ROW[0], LE[1] - pitch, ROW[2], ROW[1] + ROW[3] - LE[1] + pitch];   // the row cut down to A and B
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], PIN = mid(LE, [LE[0], LE[1] + pitch]), POUT = mid(TE, TEB);
/* the passage between A's pressure side and B's suction side. Its width across the flow is pitch·cos β: narrow at the
   inlet, wide at the exit, in the ratio cos β₂ / cos β₁ = W₁/W₂. So the relative flow slows: a diffuser. */
const PASS = `M${BA.lo.map(pt).join('L')}L${[...BB.up].reverse().map(pt).join('L')}Z`;
const wbar = (k, p0, deg, len) => { const p1 = [p0[0] + len * Math.sin(deg * R), p0[1] + len * Math.cos(deg * R)]; return `<line data-k="${k}" class="wb" x1="${pt(p0).replace(' ', '" y1="')}" x2="${pt(p1).replace(' ', '" y2="')}"/>`; };
const PL = [TE[0] + 8, POUT[1] + 27];   // the passage's word ("widens", then "pressure ↑"): just downstream of its exit
const CAPXY = [G.ex + 14, 30];   // the caption, top right, beside the exit triangle
const CAP = t => t.map((l, i) => tx(i ? 'cap2' : 'cap', '', CAPXY[0], CAPXY[1] + 26 * i, l, ' class="cap"')).join('');
/* the gauge (o.hi: the sentence that says 0.77 and 0.72 aloud swells the readout and the limit): W₂/W₁ from 0.6 (left) to 1 (right) on the upper half circle; the limit at de Haller's DH_MIN */
const GC = [78, 108], GR = 50, gA = r => 180 + (r - 0.6) / 0.4 * 180, gP = (r, rr) => [GC[0] + rr * Math.cos(gA(r) * R), GC[1] + rr * Math.sin(gA(r) * R)];
const GREAD = [GC[0], GC[1] + 30];   // the readout, under the hub
const GAUGE = o => `<g${o.at == null ? '' : ` data-at="${o.at}"`}${o.hi == null ? '' : ` data-hi="${o.hi}"`}><path class="gtrack" d="M${pt(gP(0.6, GR))}A${GR} ${GR} 0 0 1 ${pt(gP(1, GR))}"/>
  ${[0.7, 0.8, 0.9].map(r => `<line class="gtick" x1="${pt(gP(r, GR - 6)).replace(' ', '" y1="')}" x2="${pt(gP(r, GR + 4)).replace(' ', '" y2="')}"/>`).join('')}
  <text x="${n1(gP(1, GR)[0] + 6)}" y="${GC[1] + 6}" class="cap">1</text>
  <g data-k="needle" transform="rotate(${n1(gA(T.DH))} ${GC[0]} ${GC[1]})"><g class="${o.needle || ''}" style="transform-origin:${GC[0]}px ${GC[1]}px"><line class="gneedle" x1="${GC[0]}" y1="${GC[1]}" x2="${GC[0] + GR - 4}" y2="${GC[1]}"/></g></g><circle cx="${GC[0]}" cy="${GC[1]}" r="4" class="ghub"/>
  ${o.read || tx('gread', '', GREAD[0], GREAD[1], `W₂/W₁ = ${f(T.DH, 2)}`, ' text-anchor="middle"')}</g>
  <g${o.limAt == null ? '' : ` data-at="${o.limAt}"`}${o.hi == null ? '' : ` data-hi="${o.hi}"`}><path data-k="gzone" class="gzone" d="M${pt(gP(0.6, GR))}A${GR} ${GR} 0 0 1 ${pt(gP(M.A.DH_MIN, GR))}"/><line data-k="glim" class="glim" x1="${pt(gP(M.A.DH_MIN, GR - 12)).replace(' ', '" y1="')}" x2="${pt(gP(M.A.DH_MIN, GR + 8)).replace(' ', '" y2="')}"/>
  ${tx('glimt', '', 0, n1(gP(M.A.DH_MIN, GR + 8)[1] - 20), `limit ${f(M.A.DH_MIN, 2)}`, ' class="lim"')}</g>`;
/* the stator: vanes standing still, their leading edges on V₂'s angle α₂, turning the air back to the axis */
const STATOR = [192, 272].map(y => `<path class="bl" d="${blade({ b1: -G.a2, b2: 0 }, 326, y, 50).d}"/>`).join('') + `<text x="334" y="250" class="cap">stator</text>`;
const V2 = `${ln('v2', '', TE, G.k, ' class="v"')}${arc('a2a', '', TE, 24, 0, G.a2, 'α₂', [TE[0] + 38, TE[1] + 10])}${tx('v2t', '', G.ex + 10, G.k[1] + 16, `V₂ at α₂ ${F(G.a2)}°`)}`;
/* steps 8-11's triangles, dimmed, with bare symbols; W₁ and W₂ light up on the sentence that names them */
const OLD12 = `<g class="old"><line class="ax" x1="${n1(G.q[0] - 8)}" y1="${LE[1]}" x2="${LE[0] + 4}" y2="${LE[1]}"/>
  ${ln('cx1', 'axial', G.q, LE)}${tx('cx1t', 'axial', G.q[0] - 8, LE[1] + 6, 'Cx', ' text-anchor="end"')}
  ${ln('u1', 'blade', G.q, G.qu)}${tx('u1t', 'blade', G.q[0] - 8, (LE[1] + G.qu[1]) / 2 + 8, 'U', ' text-anchor="end"')}
  <g data-hi="1">${ln('w1', 'rel', G.qu, LE)}${tx('w1t', 'rel', G.qu[0] + 12, G.qu[1] - 1, 'W₁')}</g>
  <line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>
  <g data-hi="1">${ln('w2', 'rel', TE, G.h)}${tx('w2t', 'rel', (TE[0] + G.h[0]) / 2 - 14, (TE[1] + G.h[1]) / 2 + 6, 'W₂', ' text-anchor="end"')}</g>
  <line data-k="wt2" data-q="rel" class="br" x1="${n1(G.ex)}" y1="${n1(G.h[1])}" x2="${n1(G.ex)}" y2="${n1(TE[1])}"/>${ln('vt2', 'swirl', [G.ex, TE[1]], G.k)}</g>`;
/* a velocity arrow drawn by CSS transforms only (a moving group, a bar scaled in x, a head moved in x), so it can morph
   in a CSS animation with its head keeping its size; a rect and a polygon, so the cue build leaves them alone */
const tf = (p0, p1) => { const dx = p1[0] - p0[0], dy = p1[1] - p0[1]; return { g: `translate(${n1(p0[0])}px,${n1(p0[1])}px) rotate(${n1(Math.atan2(dy, dx) / R)}deg)`, L: Math.hypot(dx, dy) }; };
const HEAD = 13;
const TA = (cls, q, p0, p1, head = true) => { const a = tf(p0, p1); return `<g class="ta ${cls}" data-q="${q}" style="transform:${a.g}"><rect class="${cls}s" x="0" y="-1.5" width="1" height="3" style="transform:scaleX(${n1(a.L - (head ? HEAD - 2 : 0))})"/>${head ? `<polygon class="${cls}h" points="-${HEAD},-6 0,0 -${HEAD},6" style="transform:translateX(${n1(a.L)}px)"/>` : ''}</g>`; };
/* step 12, on the voice: the passage widens (0); W₁ slides through it and becomes W₂, the gauge reads W₂/W₁ (1); the
   pressure rises along it (2); the limit, and a streak lifting off B's suction side (3); V₂, α₂ and the stator (4) */
const SEP = (() => { const p0 = BB.up[8], d = 34; return `M${pt(p0)}C${pt([p0[0] + 10, p0[1] - 14])} ${pt([p0[0] + 26, p0[1] - 30])} ${pt([p0[0] + d, p0[1] - 44])}S${pt([p0[0] + 64, p0[1] - 40])} ${pt([p0[0] + 58, p0[1] - 24])}S${pt([p0[0] + 40, p0[1] - 22])} ${pt([p0[0] + 50, p0[1] - 38])}`; })();
const W12 = (() => { const a = tf(G.qu, LE), b = tf(TE, G.h), sh = L => `scaleX(${n1(L - HEAD + 2)})`, hd = L => `translateX(${n1(L)}px)`;
  return `@keyframes c12g{0%,15%{transform:${a.g};opacity:1}85%{transform:${b.g};opacity:1}100%{transform:${b.g};opacity:0}}@keyframes c12s{0%,15%{transform:${sh(a.L)}}85%,100%{transform:${sh(b.L)}}}@keyframes c12h{0%,15%{transform:${hd(a.L)}}85%,100%{transform:${hd(b.L)}}}
.cas .at > .wm{animation:c12g 2.6s ease-in-out both}.cas .at > .wm .wms{animation:c12s 2.6s ease-in-out both}.cas .at > .wm .wmh{animation:c12h 2.6s ease-in-out both}`; })();
/* FS: every word here at least 14 px on a 390 px phone, where this step's long line and its board leave the picture
   about 225 px of height (and the frame glides in from step 11's taller one); the !important also sizes the outgoing
   parts that fade during the morph */
const FS = 23;
const STYLE12 = `<style>.pic svg.cas.c12 text{font-size:${FS}px!important}.cas .old{opacity:.4;animation:casdim .8s ease-out both}@keyframes casdim{from{opacity:1}}
.cas .wb{stroke:var(--ink);stroke-width:2}.cas .pass{fill:url(#cpg)}.cas .pline{fill:none;stroke:var(--ink-2);stroke-width:1.5;stroke-dasharray:3 4}
.cas .gtrack{fill:none;stroke:var(--ink-3);stroke-width:6}.cas .gtick{stroke:var(--ink-3);stroke-width:2}.cas .gneedle{stroke:var(--ink);stroke-width:3.5;stroke-linecap:round}.cas .ghub{fill:var(--ink)}
.cas .gzone{fill:none;stroke:var(--accent);stroke-width:6;opacity:.45}.cas .glim{stroke:var(--accent);stroke-width:4}.cas text.lim,.cas text.acc{fill:var(--accent-text)}.cas .sep{fill:none;stroke:var(--accent-text);stroke-width:2.5;stroke-linecap:round}
.cas line.v{stroke:var(--ink-2)}.cas:has(.pp.at) .pw{opacity:0;transition:opacity .4s}.cas .ta rect,.cas .ta polygon{stroke:none}.cas .ta[data-q=blade] *{fill:var(--q-blade)}.cas .ta[data-q=swirl] *{fill:var(--q-swirl)}.cas .ta[data-q=rel] *{fill:var(--q-rel)}.cas .ta.v2 *{fill:var(--ink-2)}.cas .arc:not([data-q]){stroke:var(--ink-2)}.cas .ta.wt *{opacity:.45}.cas .ta.wt rect{height:7px;y:-3.5px}.cas .ta.wm rect{height:5px;y:-2.5px}
${W12}</style>`;
const PASSAGE = o => `<svg viewBox="0 0 420 330" data-stage="cascade" class="cas c12" role="img" aria-label="${o.label}">${DEFS}${STYLE}${STYLE12}<defs><linearGradient id="cpg" gradientUnits="userSpaceOnUse" x1="${pt(PIN).replace(' ', '" y1="')}" x2="${pt(POUT).replace(' ', '" y2="')}"><stop offset="0" style="stop-color:var(--accent);stop-opacity:.04"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:.5"/></linearGradient></defs>
  <g class="bf">${rect('row', ROW12, 'cbl')}${CAP(o.cap)}</g>
  ${o.a == null ? '' : `<g data-at="${o.a.pass}"><path data-k="pline" class="pline" d="${PASS}"/>${wbar('wbi', LE, T.b1, pitch * Math.cos(T.b1 * R))}${wbar('wbo', TEB, T.b2 + 180, pitch * Math.cos(T.b2 * R))}
    <text x="${PL[0]}" y="${n1(PL[1])}" class="cap pw">widens</text></g>`}
  <g class="pp"${o.a == null ? '' : ` data-at="${o.a.p}"`}><path data-k="pass" class="pass" d="${PASS}"/>${tx('passt', '', PL[0], PL[1], 'pressure ↑', ' class="acc"')}</g>
  ${o.body}</svg>`;
P.cas12 = PASSAGE({ a: { pass: 0, p: 2 }, cap: ['Riding with', 'the blades'],
  body: `${OLD12}<g data-at="1">${TA('wm', 'rel', G.qu, LE)}</g>
  ${GAUGE({ at: 1, limAt: 3, hi: 5 })}<g data-at="3"><path class="sep" d="${SEP}"/>${tx('sept', '', BB.up[8][0] + 18, BB.up[8][1] + 22, 'separates', ' class="acc"')}</g>
  <g data-at="4">${V2}${STATOR}</g>`,
  label: `Riding with the blades, the passage between two blades. It is narrow where the air comes in and wider where it leaves, so the relative flow slows from W₁, ${F(T.W1)} m/s, to W₂, ${F(T.W2)} m/s, and the static pressure rises along it. A gauge reads W₂/W₁ = ${f(T.DH, 2)}, above the limit of ${f(M.A.DH_MIN, 2)} below which the flow tends to separate from the blade surface. Behind the row, the stator stands still: it sees the exit air as V₂, at α₂ ${F(G.a2)}° from the axis.` });

/* step 13: after the answer, the shaft slows to the slowest speed that still passes (calc M.Nmin) doing the same work.
   Every frame is a calc state M.tip(N); CSS keyframes run through them once the answer is given (Continue shows).
   The same zones as step 12, and the shaft-speed bar bottom right. */
const K = 6, S = Array.from({ length: K }, (_, i) => M.tip(M.N1 + (M.Nmin - M.N1) * i / (K - 1)));
const geo = t => ({ t, ...tri(t) });
const SG = S.map(geo), DONE = '.pic:has(~ .ask .go:not([hidden])) .cas';
let css13 = '', rm13 = '';
const anim = (name, fn) => {   // fn(state) -> transform; keyframes through the K states, the end state for reduced motion
  css13 += `@keyframes ${name}{${SG.map((g, i) => `${n1(100 * i / (K - 1))}%{transform:${fn(g)}}`).join('')}}${DONE} .${name}{animation:${name} 4s linear .6s both}`;
  rm13 += `${DONE} .${name}{transform:${fn(SG[K - 1])}!important}`;
  return `style="transform:${fn(SG[0])}"`;
};
const TA13 = (cls, q, P0, P1, head = true) => {   // a TA whose ends move through the states
  const g = anim(`c13${cls}g`, s => tf(P0(s), P1(s)).g), b = anim(`c13${cls}s`, s => `scaleX(${n1(tf(P0(s), P1(s)).L - (head ? HEAD - 2 : 0))})`), h = head ? anim(`c13${cls}h`, s => `translateX(${n1(tf(P0(s), P1(s)).L)}px)`) : '';
  return `<g class="ta c13${cls}g ${cls}"${q ? ` data-q="${q}"` : ''} ${g}><rect class="c13${cls}s" x="0" y="-1.5" width="1" height="3" ${b}/>${head ? `<polygon class="c13${cls}h" points="-${HEAD},-6 0,0 -${HEAD},6" ${h}/>` : ''}</g>`;
};
const LAB = (cls, q, P0, dx, dy, t, ex = '') => `<text class="c13${cls}" x="0" y="0"${q ? ` data-q="${q}"` : ''} ${anim(`c13${cls}`, s => `translate(${n1(P0(s)[0] + dx)}px,${n1(P0(s)[1] + dy)}px)`)}${ex}>${t}</text>`;
const BODY13 = [
  TA13('u1', 'blade', g => g.q, g => g.qu), TA13('w1', 'rel', g => g.qu, () => LE),
  TA13('wt', 'rel', g => g.h, g => [g.ex, TE[1]], false), TA13('w2', 'rel', () => TE, g => g.h), TA13('vt', 'swirl', g => [g.ex, TE[1]], g => g.k), TA13('v2', '', () => TE, g => g.k),
  LAB('u1t', 'blade', g => [g.q[0], (LE[1] + g.qu[1]) / 2], -8, 8, 'U', ' text-anchor="end"'), LAB('w1t', 'rel', g => g.qu, 12, -1, 'W₁'),
  LAB('w2t', 'rel', g => mid(TE, g.h), -14, 6, 'W₂', ' text-anchor="end"'), LAB('vtt', 'swirl', g => g.k, 10, -6, 'Vθ₂ ↓'), LAB('v2t', '', g => mid(TE, g.k), -4, 30, 'V₂', ' text-anchor="end"')
].join('');
anim('c13n', g => `rotate(${n1(gA(g.t.DH) - gA(T.DH))}deg)`);
const READ = `<text x="${GREAD[0]}" y="${GREAD[1]}" text-anchor="middle" class="c13r0">W₂/W₁ = ${f(T.DH, 2)}</text><text x="${GREAD[0]}" y="${GREAD[1]}" text-anchor="middle" class="c13r1 lim" style="opacity:0">W₂/W₁ = ${f(S[K - 1].DH, 2)}</text>`;
const NB = [300, LE[1] + pitch + 2];   // the shaft-speed bar, bottom right, under the stator (its word to its left)
const NBAR = `<g class="c13nb"><text x="${NB[0] - 8}" y="${NB[1] + 10}" text-anchor="end" class="cap">shaft speed</text><rect x="${NB[0]}" y="${NB[1]}" width="100" height="8" class="nb c13b" ${anim('c13b', g => `scaleX(${(g.t.N / M.N1).toFixed(4)})`)}/></g>`;
P.cas13 = PASSAGE({ cap: ['Same work,', 'slower shaft'],
  body: `<line class="ax" x1="${n1(G.q[0] - 8)}" y1="${LE[1]}" x2="${LE[0] + 4}" y2="${LE[1]}"/>${ln('cx1', 'axial', G.q, LE)}${tx('cx1t', 'axial', G.q[0] - 8, LE[1] + 6, 'Cx', ' text-anchor="end"')}
  <line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>${BODY13}
  ${GAUGE({ needle: 'c13n', read: READ })}${STATOR}${NBAR}
  <style>.cas .nb{fill:var(--q-blade);transform-origin:${NB[0]}px 0}${css13}${DONE} .c13r0{animation:c13o 4s linear .6s both}${DONE} .c13r1{animation:c13i 4s linear .6s both}@keyframes c13o{0%,85%{opacity:1}100%{opacity:0}}@keyframes c13i{0%,85%{opacity:0}100%{opacity:1}}
  @media (prefers-reduced-motion: reduce){${rm13}${DONE} .c13r0{opacity:0}${DONE} .c13r1{opacity:1!important}}</style>`,
  label: `The same passage, gauge and stator. Answer the question, and the shaft slows to the slowest speed that still does the same work: U shrinks, so the swirl Vθ₂ must grow, W₂ swings round and shrinks faster than W₁, and the gauge needle falls from ${f(T.DH, 2)} to the limit, ${f(M.A.DH_MIN, 2)}.` });
})();
