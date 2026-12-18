/* m1 pictures · the fan tip unrolled into a row of blades (lane C). Step pictures: P.cas8, P.cas9, P.cas10 (steps 10-11).
   The tip ring is cut and laid flat: a row of aerofoils, the axis to the right, the blades sliding down the page at U.
   Everything is drawn to one scale from calc (M.T, M.Cx): the blade angles are the flow angles β₁ and β₂, the velocity
   triangles are pinned to the leading and trailing edges, and the air dots move at Cx (seen from the ground) or at W
   (riding with the blades) with the speeds in the ratio calc gives. All one data-stage, so neighbouring steps morph. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
const R = Math.PI / 180, s = 0.3, cax = 50, pitch = 100, LE = [140, 200], Cx = M.Cx;   // s: px per m/s; one blade's axial chord and the pitch, px
const F = v => f(v, 1), n1 = v => +v.toFixed(1), pt = ([x, y]) => `${n1(x)} ${n1(y)}`;

/* one blade: the camber line turns linearly from β₁ at the leading edge to β₂ at the trailing edge (no incidence, no
   deviation), so tan β integrates to a log; a NACA-style thickness on top. Returns the outline and the camber points. */
const blade = (t, x0, y0) => {
  const a = t.b1 * R, k = (t.b2 - t.b1) * R / cax, cam = [], up = [], lo = [], N = 14;
  for (let i = 0; i <= N; i++) {
    const xi = i / N, x = xi * cax, b = a + k * x, y = (Math.log(Math.cos(b)) - Math.log(Math.cos(a))) / k;
    const th = 7 * (2.969 * Math.sqrt(xi) - 1.26 * xi - 3.516 * xi * xi + 2.843 * xi ** 3 - 1.036 * xi ** 4) / 2, nx = Math.sin(b), ny = Math.cos(b);
    cam.push([x0 + x, y0 + y]); up.push([x0 + x - nx * th, y0 + y - ny * th]); lo.push([x0 + x + nx * th, y0 + y + ny * th]);
  }
  return { d: `M${up.map(pt).join('L')}L${lo.reverse().map(pt).join('L')}Z`, cam, te: cam[N] };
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
const arc = (k, q, v, r, a0, a1, lab) => { const p = (a, rr = r) => [v[0] + rr * Math.cos(a * R), v[1] + rr * Math.sin(a * R)], m = p((a0 + a1) / 2, r + 13);
  return `<path data-k="${k}" data-q="${q}" class="arc" d="M${pt(p(a0))}A${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${pt(p(a1))}"/>${tx(k + 't', q, m[0], m[1] + 6, lab, ' text-anchor="middle" style="font-size:18px"')}`; };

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
  <g class="bf"${o.ground ? ` data-at="${o.ground}"` : ''}>${rect('row', ROW, 'cbl')}${rect('up', UP, 'cdb')}<text x="4" y="22" class="cap">Riding with the blades</text></g>` :
  `<g class="bf">${rect('row', ROW, 'cbl')}${rect('up', UP, 'cdb')}<text x="4" y="22" class="cap">Riding with the blades</text></g>`}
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
P.triOut = M.svg(T, { out: true, at: { V2: 4 }, hi: { W1: 1, W2: 1 } });   // step 12, until the passage picture
})();
