/* m1 pictures · the fan tip unrolled into a row of blades (lane C). Step pictures: P.cas8, P.cas9, P.cas10 (steps 10-11), P.cas12, P.cas13.
   The tip ring is cut and laid flat: a row of aerofoils, the axis to the right, the blades sliding down the page at U.
   Everything is drawn to one scale from calc (M.T, M.Cx): the blade angles are the flow angles β₁ and β₂, the velocity
   triangles are pinned to the leading and trailing edges, and the air dots move at Cx (seen from the ground) or at W
   (riding with the blades) with the speeds in the ratio calc gives. All one data-stage and one frame (FR), so
   neighbouring steps morph and the picture never changes size between them.
   The stage is the fan's (data-stage "fan", pics/fan.js), so step 7 -> 8 morphs too: the camera zooms into the front
   ring's tip and the tip unrolls into this row (UNROLL below). The swirl stage is drawn in this picture's units, scaled
   about the tip, so the two share one set of coordinates; P._cas hands pics/fan.js what it needs. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
const R = Math.PI / 180, s = 0.3, pitch = 100, LE = [140, 200], Cx = M.Cx;   // s: px per m/s; one blade's axial chord and the pitch, px
const F = v => f(v, 1), n1 = v => +v.toFixed(1), pt = ([x, y]) => `${n1(x)} ${n1(y)}`;

/* one blade: a filled aerofoil whose camber line turns linearly from β₁ at the leading edge to β₂ at the trailing edge
   (no incidence, no deviation), so tan β integrates to a log; a NACA-style thickness (about 10 % of the chord) on top.
   At ESN 011's tip the turn is small (β₁ − β₂, calc T.turn), so the rotor blade is only gently curved; the stator, which
   turns the air from α₂ back to the axis, is visibly bent. Returns the outline and the camber points. */
const blade = (t, x0, y0, cax = 50) => {
  const a = t.b1 * R, k = (t.b2 - t.b1) * R / cax, cam = [], up = [], lo = [], N = 14;
  for (let i = 0; i <= N; i++) {
    const xi = i / N, x = xi * cax, b = a + k * x, y = (Math.log(Math.cos(b)) - Math.log(Math.cos(a))) / k;
    const th = 11 * (2.969 * Math.sqrt(xi) - 1.26 * xi - 3.516 * xi * xi + 2.843 * xi ** 3 - 1.036 * xi ** 4) / 2, nx = Math.sin(b), ny = Math.cos(b);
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
/* the exit's U: a bracket just right of the Wθ₂ and Vθ₂ arrows, from W₂'s head (h) to V₂'s (k), with a nub at its middle
   for the label. Wθ₂ + Vθ₂ = U, so Wθ₂ = U − Vθ₂ is there to be seen. LX: where the exit's labels start. */
const BX = G.ex + 10, LX = BX + 14;
const brk = g => { const m = (g.h[1] + g.k[1]) / 2; return `M${n1(BX - 6)} ${n1(g.h[1])}H${n1(BX)}V${n1(m - 6)}L${n1(BX + 6)} ${n1(m)}L${n1(BX)} ${n1(m + 6)}V${n1(g.k[1])}H${n1(BX - 6)}`; };

/* parts */
const ln = (k, q, [x1, y1], [x2, y2], ex = '') => `<line data-k="${k}"${q ? ` data-q="${q}"` : ''} x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" marker-end="url(#cah)"${ex}/>`;
const tx = (k, q, x, y, t, ex = '') => `<text data-k="${k}"${q ? ` data-q="${q}"` : ''} x="${n1(x)}" y="${n1(y)}"${ex}>${t}</text>`;
const cue = (o, k, h) => { const at = o.at && o.at[k], hi = o.hi && o.hi[k]; return at == null && hi == null ? h : `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}>${h}</g>`; };
/* an angle arc at the vertex v from the direction a0 to a1 (degrees, screen: 0 = right, 90 = down) */
const arc = (k, q, v, r, a0, a1, lab, lp) => { const p = (a, rr = r) => [v[0] + rr * Math.cos(a * R), v[1] + rr * Math.sin(a * R)], m = lp || p((a0 + a1) / 2, r + 13);   // lp: the label's place, when the middle of the arc is too tight
  return `<path data-k="${k}"${q ? ` data-q="${q}"` : ''} class="arc" d="M${pt(p(a0))}A${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${pt(p(a1))}"/>${tx(k + 't', q, m[0], m[1] + 6, lab, ' text-anchor="middle"')}`; };
const UBR = (lab = 'U') => `<path data-k="ubr" data-q="blade" class="ubr" d="${brk(G)}"/>${tx('ubrt', 'blade', BX + 11, (G.h[1] + G.k[1]) / 2 + 7, lab)}`;

/* the moving things: SMIL patterns, so a loop is one animation and the frame never outgrows its picture.
   vU px/s on screen for the blade speed; the air at the same scale (Cx, W). */
const vU = 45, vC = vU * Cx / T.U, da = 30;
const dots = (id, q, slope, anim) => {   // a lattice of dots that is periodic under the move (da, −da·slope): one tile
  const h = slope ? da * slope : da, m = Math.max(1, Math.round(h / da)), dur = n1(da / vC);   // about one dot per da x da/2
  const pts = Array.from({ length: 2 * m }, (_, j) => `<circle cx="${da / 4 + (j % 2) * da / 2}" cy="${n1((j + 0.5) * h / (2 * m))}" r="2.5" data-q="${q}" class="dot"/>`).join('');
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${da}" height="${n1(h)}">${pts}${anim ? `<animateTransform attributeName="patternTransform" type="translate" from="0 0" to="${da} ${n1(-da * slope)}" dur="${dur}s" repeatCount="indefinite"/>` : ''}</pattern>`;
};
const rowPat = (id, move) => { const b = blade(T, LE[0], 0).d, b2 = blade(T, LE[0], pitch).d;   // the blade drawn twice so the tile wraps
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="400" height="${pitch}"><path d="${b}" class="bl"/><path d="${b2}" class="bl"/>${move ? `<animateTransform attributeName="patternTransform" type="translate" from="0 0" to="0 ${pitch}" begin="${HOLD}s" dur="${n1(pitch / vU)}s" repeatCount="indefinite"/>` : ''}</pattern>`; };
const ROW = [128, 34, 74, 272], UP = [4, 34, 132, 156], DN = [206, 182, 178, 128];   // the blade row, the air upstream, the air downstream: x y w h
const rect = (k, [x, y, w, h], fill, ex = '') => `<rect data-k="${k}" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${fill})"${ex}/>`;
/* the frame every step 8-13 shares: LP.crop fits each picture to what is drawn, and this empty rectangle is the largest
   of them, so all six crop to one viewBox, the morphs never glide the frame, and the drawing is as large as it can be */
/* A laptop screen (wide, under 900 px tall) leaves the picture less height than its column has width: there step 7's
   front-and-side picture fills the height and is wider than this one, so at the cut the box would change shape and step
   7's drawing would shrink. There a second, wider frame (frw, shown by the media rule in STYLE) gives these pictures the
   shape of steps 4-7 (WIDE: their width over height, as LP.crop fits them), and player.css lets the fan stage's pictures
   grow wider (up to 900 px) to fill the same height: the box keeps its size through 7 -> 8, the rows are drawn as large
   as the height allows (as before), with room either side. A phone, a tablet and a tall screen keep the narrow frame:
   there both pictures are as wide as the column, and the cut keeps their width. */
const WIDE = 1.93, MARGIN = 12;   // MARGIN: LP.crop's, in the picture's units
const frame = ([x, y, w, h]) => { const W = WIDE * (h + 2 * MARGIN) - 2 * MARGIN;
  return `<rect data-k="frm" x="${x}" y="${y}" width="${w}" height="${h}" fill="none"/><rect data-k="frw" class="frw" x="${n1(x + w / 2 - W / 2)}" y="${y}" width="${n1(W)}" height="${h}" fill="none"/>`; };
const FRAME = frame([1, 1, 390, 346]);
/* steps 12-13 crop 28 px off the bottom (no long W₁ label there) and set their type larger (FS12): their six-sentence line
   and their board leave the picture the least height on a phone (about 205 px with the system font), and every word
   must still be 14 px there. Their title sits higher and further left (CAP12), clear of W₂'s head, so their frame
   starts a little higher. Same width, so 11 -> 12 glides only the top and bottom edges. */
const FRAME12 = frame([1, -14, 390, 334]), FS12 = 24;

/* ---- step 7 -> 8: unroll the tip ----
   The morph (player.js morph(), on Next from step 7) zooms from the front-and-side picture into the front ring's tip, and
   the tip unrolls into this row. pics/fan.js draws the swirl stage in this picture's units, scaled about the tip, so the
   carried parts share coordinates (P._cas):
   - b1-b3: three blade sections standing on the ring's tip circle around the tip dot (step 7, not drawn there) straighten
     into the three blades of the row. Here they show only while the morph moves them (the player's .lp-mo tweens are
     their children); then the row's own pattern takes over at the same place, and starts sliding after HOLD seconds.
   - The sections are cut to the row's height (cunr) all the way, so they hand over to the row without a change.
   - tipD: step 7's tip dot comes to rest on the middle blade's leading edge (where the triangles sit), then fades.
   - u1g + u1: the blade speed U turns from the ring's tangent to the row's "down" and moves onto the inlet triangle.
   - rim: the ring itself opens out and lies flat (drawn by pics/fan.js, which knows the ring).
   Parts cued later (Cx, the air, riding with the blades) wait for the zoom: shown at once when the step is not playing,
   they would print small over the tip at the cut, so during the morph they come in over its second half.
   During the zoom a part's stroke is held near its step-7 width on screen (--unroll: step 7's px per px of this picture,
   set by pics/fan.js), so nothing thins or thickens at the cut. Reduced motion, a jump or step 9 -> 8: no morph, no
   .lp-mo; these parts stay hidden and the row is simply there.
   Timing: step 8 asks the player for a slow morph (data-mo, data-mo-hold on its <svg>: MOH, a hold on step 7, then the
   unroll), so the key shot reads as a move, not a blink. A player without that hook tweens at its own 750 ms (its SMIL
   tweens say dur="750ms"): the rules for MO0 below, more specific, take over, and the unroll is simply quicker.
   No text zooms with the camera: step 8's words and the parts the voice cues later fade in over the last 30 % of the
   morph, when the frame has nearly landed (the ghosts of step 7's words fade out in its first 250 ms). */
const MOMS = 1800, MOHOLD = 300;   // ms: the unroll, and the hold on step 7 before it. The player's data-mo is the whole morph, hold included (lane R1), so the svg says MOMS + MOHOLD
const HOLD = (MOMS + MOHOLD + 200) / 1000;   // s: the row holds still until the morph has landed, then slides at U
const bladeAt = (x0, y0, deg = 0) => { const b = blade(T, 0, 0), c = Math.cos(deg * R), sn = Math.sin(deg * R), m = ([x, y]) => pt([x0 + x * c - y * sn, y0 + x * sn + y * c]);
  return `M${b.up.map(m).join('L')}L${[...b.lo].reverse().map(m).join('L')}Z`; };   // blade().d's commands, turned deg (screen, clockwise) about its leading edge
const U1 = `<g data-k="u1g" transform="rotate(0 ${pt(G.q)})">${ln('u1', 'blade', G.q, G.qu, ' class="zk"')}</g>`;   // the turning group: identity from here on
const UNROLL = `<clipPath id="cunr"><rect x="-2000" y="${ROW[1]}" width="4000" height="${ROW[3]}"/></clipPath><g class="unroll" clip-path="url(#cunr)">${[-1, 0, 1].map(i => `<path data-k="b${i + 2}" class="bl bk" d="${bladeAt(LE[0], LE[1] + i * pitch)}"/>`).join('')}<circle data-k="tipD" class="tipd" data-q="blade" cx="${LE[0]}" cy="${LE[1]}" r="5"/></g>`;
const EASE = 'cubic-bezier(.65,0,.35,1)', MOH = `${MOMS / 1000}s ${EASE} ${MOHOLD / 1000}s`, MO0 = `.75s ${EASE}`;
const unrollCss = (mo, x) => `.cas .bk:has(> .lp-mo${x}){display:inline;animation:caszb ${mo} both}.cas .tipd:has(> .lp-mo${x}){display:inline;animation:caszd ${mo} both}
.cas .zk:has(> .lp-mo${x}){animation:caszu ${mo} backwards}.cas .rim:has(> .lp-mo${x}){display:inline;animation:caszr ${mo} both}
.cas:has(.bk > .lp-mo${x}) :is([data-at]:not(:has(.zk)),text:not(.sw *)){animation:caszi ${mo} both}`;
const UNROLLCSS = `.cas .bk,.cas .tipd{display:none}.cas .tipd{fill:var(--q-blade);stroke:none}.cas:has(.bk > .lp-mo) .gfrow{opacity:0}
.cas .rim{display:none;fill:none;stroke:var(--ink-2);stroke-width:3px;vector-effect:non-scaling-stroke}
@keyframes caszb{from{stroke-width:calc(1.5px / var(--unroll,1));fill-opacity:.35}}@keyframes caszd{60%{opacity:1}to{opacity:0}}@keyframes caszu{from{stroke-width:calc(3px / var(--unroll,1))}}
@keyframes caszr{50%{opacity:1}to{opacity:0}}@keyframes caszi{0%,70%{opacity:0}}
${unrollCss(MOH, '')}${unrollCss(MO0, '[dur="750ms"]')}`;

/* FS: one type size for steps 8-13, at least 14 px on a 390 px phone in every step (step 13 is the tightest: its long
   line and its board leave the picture the least height); the !important also sizes the outgoing parts of a morph.
   --cas-warn: the de Haller limit and separation. No warning token exists in the kit; the amber of --temp-5 is the
   nearest existing tone that is not the accent (the accent means "now"). --cas-p: the static pressure in the passage, a
   pale warm tone (--temp-3), so the passage stands apart from the neutral blades. */
const FS = 21;
/* FSL: the type on a laptop screen (the wide frame frw), steps 8-13 alike. There the picture gets the height left under
   the board (about 236 px at 1280 x 800), not the column's width, so cropping the sides would not make it any larger:
   the type is set larger instead, to about 16.5 px on screen, with room to spare either side in the wide frame. The
   longer title moves left into that room, clear of W₂'s head. */
const FSL = 26, LAPTOP = '@media (min-width:1100px) and (max-height:899px)';
const STYLE = `<style>.cas{--cas-warn:var(--temp-5);--cas-p:var(--temp-3)}.pic svg.cas text,.cas text{font:${FS}px var(--f-ui)!important;paint-order:stroke;stroke:var(--stage);stroke-width:5px;stroke-linejoin:round}
.cas line{stroke-width:3}.cas .arc{fill:none;stroke-width:2}.cas .bl{fill:var(--ink);fill-opacity:.2;stroke:var(--ink-2);stroke-width:1.5;stroke-linejoin:round}.cas .dot{opacity:.7}.cas .dot{stroke:none}
.cas [data-q=blade]{stroke:var(--q-blade)}.cas [data-q=swirl]{stroke:var(--q-swirl)}.cas [data-q=axial]{stroke:var(--q-axial)}.cas [data-q=rel]{stroke:var(--q-rel)}
.cas text[data-q=blade],.cas .dot[data-q=blade]{fill:var(--q-blade)}.cas text[data-q=swirl]{fill:var(--q-swirl)}.cas text[data-q=axial],.cas .dot[data-q=axial]{fill:var(--q-axial)}.cas text[data-q=rel],.cas .dot[data-q=rel]{fill:var(--q-rel)}
.cas text[data-q]{stroke:var(--stage)}.cas .ax{stroke:var(--line);stroke-dasharray:4 5;stroke-width:1.5}.cas .lead{stroke:var(--ink-3);stroke-width:1.2}.cas .ubr{fill:none;stroke-width:1.5;stroke-linejoin:round}
.cas .cap{fill:var(--ink-2)}.cas:has(.bf.at) .gf{opacity:0;transition:opacity .6s}.cas .frw{display:none}${LAPTOP}{.cas .frw{display:inline}.pic svg.cas text:not(.sw *),.pic svg.cas.c12 text:not(.sw *){font-size:${FSL}px!important}.cas :is([data-k=cap],.gf > .cap){transform:translateX(-60px)}}
${UNROLLCSS}</style>`;
/* the arrowhead: steps 1-7's (marker 6 × 6 in stroke widths, vectors at stroke 3, so every head is 18 px), kept here
   until the conductor's shared helper lands */
const DEFS = `<defs><marker id="cah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>${rowPat('cblg', true)}${rowPat('cbl', false)}${dots('cdg', 'axial', 0, true)}${dots('cdb', 'rel', T.U / Cx, true)}${dots('cdx', 'rel', T.Wt / Cx, true)}</defs>`;

/* the inlet triangle on the leading edge */
const W1LEAD = `<line class="lead" x1="${n1(G.qu[0] + 10)}" y1="${n1(G.qu[1] - 6)}" x2="${n1(G.qu[0] + 22)}" y2="${n1(G.qu[1] + 12)}"/>`;
const INLET = o => `<line class="ax" x1="${n1(G.q[0] - 8)}" y1="${LE[1]}" x2="${LE[0] + 4}" y2="${LE[1]}"/>
  ${cue(o, 'Cx', ln('cx1', 'axial', G.q, LE) + tx('cx1t', 'axial', G.q[0] - 8, LE[1] + 6, `Cx ${F(Cx)}`, ' text-anchor="end"'))}
  ${cue(o, 'U', U1 + tx('u1t', 'blade', G.q[0] - 8, (LE[1] + G.qu[1]) / 2 + 12, `U ${F(T.U)}`, ' text-anchor="end"') + tx('u1d', 'blade', G.q[0] - 8, (LE[1] + G.qu[1]) / 2 + 36, '↓ blade', ' text-anchor="end"'))}
  ${cue(o, 'W1', ln('w1', 'rel', G.qu, LE) + arc('b1a', 'rel', LE, 26, 180, 180 - T.b1, 'β₁') + W1LEAD + tx('w1t', 'rel', G.qu[0] + 24, G.qu[1] + 24, o.w1 || `W₁ ${F(T.W1)} at β₁ ${F(T.b1)}°`))}`;

/* step 8: ground frame (blades sliding, the air straight in), then riding with the blades (still blades, the air on the slant) */
const SCENE = o => `<svg viewBox="0 0 392 346" data-stage="fan"${o.unroll ? ` data-mo="${MOMS + MOHOLD}" data-mo-hold="${MOHOLD}"` : ''} class="cas" role="img" aria-label="${o.label}">${DEFS}${STYLE}${FRAME}
  ${o.ground ? `<g class="gf">
    <g class="gfrow">${rect('rowg', ROW, 'cblg')}</g>${cue(o, 'Cx', rect('upg', UP, 'cdg'))}
    <text x="4" y="22" class="cap">Seen from the ground</text></g>${o.unroll ? UNROLL : ''}
  <g class="bf"${o.ground ? ` data-at="${o.ground}"` : ''}>${rect('row', ROW, 'cbl')}${rect('up', UP, 'cdb')}${tx('cap', '', 4, 22, 'Riding with the blades', ' class="cap"')}</g>` :
  `<g class="bf">${rect('row', ROW, 'cbl')}${rect('up', UP, 'cdb')}${tx('cap', '', 4, 22, 'Riding with the blades', ' class="cap"')}</g>`}
  ${INLET(o)}${o.exit ? o.exit : ''}</svg>`;

/* step 9: the swirl the blade must leave, asked: a stub at the trailing edge */
const ASK = `<g data-at="1"><line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>${ln('vt2', 'swirl', [G.ex, TE[1]], [G.ex, TE[1] + 22])}${tx('vt2t', 'swirl', G.ex + 12, TE[1] + 24, 'Vθ₂ = ?')}</g>`;
/* steps 10-11: the exit triangle on the trailing edge, β₂ still unknown (step 11 asks it); V₂ comes at step 12. Wθ₂ is a
   full arrow up from the axis line to W₂'s head; the bracket beside it and Vθ₂ is U. One short label per part, to the
   right of the bracket, each at its own part's height.
   Vθ₂ builds in with the triangle (o.at), not at the cut: step 9's "Vθ₂ = ?" stub is keyed vt2, and a part that arrives
   by morph is shown at once whatever its data-at says (player.js morph()), so here it is a new part, vt2x, that the
   voice brings in on the exit; it is keyed vt2x again in step 12, so it carries on there. */
const EXIT = o => `<g${o.at == null ? '' : ` data-at="${o.at}"`}><line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>
  ${ln('w2', 'rel', TE, G.h)}${arc('b2a', 'rel', TE, 24, 0, -T.b2, 'β₂?', [TE[0] + 37, TE[1] - 16])}
  ${ln('wt2', 'rel', [G.ex, TE[1]], G.h)}${UBR()}
  ${tx('w2t', 'rel', LX, G.h[1] + 6, `W₂ ${F(T.W2)}`)}${tx('wt2t', 'rel', LX, (G.h[1] + TE[1]) / 2 - 2, `Wθ₂ ${F(T.Wt)}`)}
  ${rect('dn', DN, 'cdx')}
  ${ln('vt2x', 'swirl', [G.ex, TE[1]], G.k)}${tx('vt2xt', 'swirl', LX, G.k[1] + 2, `Vθ₂ ${F(T.Vt)} ↓`)}</g>`;

P._cas = { LE, pitch, bladeAt, q: G.q };   // for pics/fan.js: the unroll's anchor (the middle blade's leading edge), the blade spacing, a blade, U's tail
P.cas8 = SCENE({ ground: 2, unroll: true, at: { U: 0, Cx: 1, W1: 2 },
  label: `The fan tip unrolled: a row of blades sliding down the page at U, ${F(T.U)} m/s. Seen from the ground, the air comes straight along the axis at Cx, ${F(Cx)} m/s. Riding with the blades, the same air arrives on a slant: W₁, ${F(T.W1)} m/s at β₁ ${F(T.b1)}° from the axis, lined up with the blades’ leading edges.` });
P.cas9 = SCENE({ exit: ASK,
  label: `Riding with the blades: the inlet triangle on a leading edge, Cx ${F(Cx)} m/s, U ${F(T.U)} m/s and W₁ ${F(T.W1)} m/s at β₁ ${F(T.b1)}°. At the trailing edge, the swirl Vθ₂ the blade must leave is the unknown.` });
P.cas10 = SCENE({ exit: EXIT({ at: 1 }), hi: { U: 0 },
  label: `Riding with the blades. Inlet: W₁ ${F(T.W1)} m/s; the blade overtakes the air by the full U, ${F(T.U)} m/s. Exit, on the trailing edge: the air leaves with swirl Vθ₂ ${F(T.Vt)} m/s, so the blade overtakes it by only Wθ₂ = U − Vθ₂ = ${F(T.Wt)} m/s: a bracket shows U split into Wθ₂ and Vθ₂. W₂ ${F(T.W2)} m/s leaves at β₂, unknown.` });

/* ---- steps 12-13: what the blade feels. The passage between two blades, the gauge, the stator. ----
   Laid out in zones, so nothing old competes with the new: the caption top left where steps 8-11 have it, the gauge
   under it; the passage in the middle with its words just downstream of its exit; V₂, α₂ and the stator on the right.
   The triangles of steps 8-11 stay in place (they morph in) with bare symbols, their strokes dimmed. */
const BA = B0, BB = blade(T, LE[0], LE[1] + pitch);   // A, the blade the triangles sit on; B, the one below
const ROW12 = [ROW[0], LE[1] - pitch, ROW[2], ROW[1] + ROW[3] - LE[1] + pitch];   // the row cut down to A and B
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], PIN = mid(LE, [LE[0], LE[1] + pitch]), POUT = mid(TE, BB.te);
/* the passage between A's pressure side and B's suction side. Its width across the flow is pitch·cos β: narrow at the
   inlet, wide at the exit, in the ratio cos β₂ / cos β₁ = W₁/W₂. So the relative flow slows: a diffuser. The two widths
   are drawn across the stream, the inlet one a little upstream of the leading edges and the exit one a little downstream
   of the trailing edges, so they stand apart instead of crossing inside the passage; each has end ticks. */
const wbar = (k, p0, deg, len) => {   // from p0, across the flow at β = deg (+180: up to the blade above), len px, ticked
  const d = [Math.sin(deg * R), Math.cos(deg * R)], p1 = [p0[0] + len * d[0], p0[1] + len * d[1]], tk = p => { const u = [-d[1] * 5, d[0] * 5]; return `M${pt([p[0] - u[0], p[1] - u[1]])}L${pt([p[0] + u[0], p[1] + u[1]])}`; };
  return `<path data-k="${k}" class="wb" d="M${pt(p0)}L${pt(p1)}${tk(p0)}${tk(p1)}"/>`; };
const along = (p, deg, t) => [p[0] + t * Math.cos(deg * R), p[1] - t * Math.sin(deg * R)];   // t px downstream along β = deg
const WBI = along(LE, T.b1, -30), WBO = along(BB.te, T.b2, 14);   // the inlet width starts on W₁'s line, the exit width on B's wake line
const PL = [TE[0] + 16, POUT[1] + 44];   // the passage's words ("widens", "pressure ↑"): just downstream of its exit
const CAP12 = [-6, 8];   // steps 12-13's title: up and left of steps 8-11's (4, 22), clear of W₂'s head
/* the gauge (o.hi: the sentence that says 0.77 and 0.72 aloud swells the gauge and the limit): W₂/W₁ from 0.6 (left) to 1
   (right) on the upper half circle; the limit at de Haller's DH_MIN, in the warning tone. Its readout comes on the
   sentence that says the number (o.readAt). */
const GC = [80, 118], GR = 48, gA = r => 180 + (r - 0.6) / 0.4 * 180, gP = (r, rr) => [GC[0] + rr * Math.cos(gA(r) * R), GC[1] + rr * Math.sin(gA(r) * R)];
const GREAD = [GC[0], GC[1] + 32];   // the readout, under the hub
const GAUGE = o => `<g${o.at == null ? '' : ` data-at="${o.at}"`}${o.hi == null ? '' : ` data-hi="${o.hi}"`}><path class="gtrack" d="M${pt(gP(0.6, GR))}A${GR} ${GR} 0 0 1 ${pt(gP(1, GR))}"/>
  ${[0.7, 0.8, 0.9].map(r => `<line class="gtick" x1="${pt(gP(r, GR - 6)).replace(' ', '" y1="')}" x2="${pt(gP(r, GR + 4)).replace(' ', '" y2="')}"/>`).join('')}
  <text x="${n1(gP(1, GR)[0] + 10)}" y="${GC[1] + 7}" class="cap">1</text>
  <g data-k="needle" transform="rotate(${n1(gA(T.DH))} ${GC[0]} ${GC[1]})"><g class="${o.needle || ''}" style="transform-origin:${GC[0]}px ${GC[1]}px"><line class="gneedle" x1="${GC[0]}" y1="${GC[1]}" x2="${GC[0] + GR - 4}" y2="${GC[1]}"/></g></g><circle cx="${GC[0]}" cy="${GC[1]}" r="4" class="ghub"/>
  ${o.read || `<g class="rd"${o.readAt == null ? '' : ` data-at="${o.readAt}"`}>${tx('gread', '', GREAD[0], GREAD[1], `W₂/W₁ = ${f(T.DH, 2)}`, ' text-anchor="middle"')}</g>`}</g>
  <g${o.limAt == null ? '' : ` data-at="${o.limAt}"`}${o.hi == null ? '' : ` data-hi="${o.hi}"`}><path data-k="gzone" class="gzone" d="M${pt(gP(0.6, GR))}A${GR} ${GR} 0 0 1 ${pt(gP(M.A.DH_MIN, GR))}"/><line data-k="glim" class="glim" x1="${pt(gP(M.A.DH_MIN, GR - 12)).replace(' ', '" y1="')}" x2="${pt(gP(M.A.DH_MIN, GR + 8)).replace(' ', '" y2="')}"/>
  ${tx('glimt', '', 4, n1(gP(M.A.DH_MIN, GR + 8)[1] - 14), `limit ${f(M.A.DH_MIN, 2)}`, ' class="lim"')}</g>`;
/* the stator: vanes standing still, their leading edges on V₂'s angle α₂ (the camber line starts along V₂), turning the
   air back to the axis */
const STATOR = [192, 272].map((y, i) => `<path data-k="st${i}" class="bl" d="${blade({ b1: -G.a2, b2: 0 }, 322, y, 50).d}"/>`).join('') + tx('stt', '', 330, 252, 'stator', ' class="cap"');
/* V₂ from the trailing edge to Vθ₂'s head; α₂ between the axis and V₂, its label below and outside V₂ (the angle is too
   narrow to hold it), clear of V₂ and of the heads at k */
const V2 = `${ln('v2', '', TE, G.k, ' class="v"')}${arc('a2a', '', TE, 26, 0, G.a2, 'α₂', [TE[0] + 21, TE[1] + 42])}${tx('v2t', '', G.ex - 2, G.k[1] + 30, `V₂ at α₂ ${F(G.a2)}°`)}`;
/* steps 8-11's triangles with bare symbols and dimmed strokes (the labels keep their full colour); W₁ and W₂, which the
   voice names, stay at full strength and light up on that sentence. The labels stay where step 11 had them, but W₁,
   which moves up beside its arrow's tail, clear of U's head. */
const OLD12 = `<g class="old"><line class="ax" x1="${n1(G.q[0] - 8)}" y1="${LE[1]}" x2="${LE[0] + 4}" y2="${LE[1]}"/>
  ${ln('cx1', 'axial', G.q, LE)}${tx('cx1t', 'axial', G.q[0] - 8, LE[1] + 6, 'Cx', ' text-anchor="end"')}
  ${U1}${tx('u1t', 'blade', G.q[0] - 8, (LE[1] + G.qu[1]) / 2 + 12, 'U', ' text-anchor="end"')}
  <g data-hi="1">${ln('w1', 'rel', G.qu, LE)}${tx('w1t', 'rel', G.qu[0] + 22, G.qu[1] - 14, 'W₁')}</g>
  <line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>
  <g data-hi="1">${ln('w2', 'rel', TE, G.h)}${tx('w2t', 'rel', LX, G.h[1] + 6, 'W₂')}</g>
  ${ln('wt2', 'rel', [G.ex, TE[1]], G.h)}${ln('vt2x', 'swirl', [G.ex, TE[1]], G.k)}${UBR()}</g>`;
/* a velocity arrow drawn by CSS transforms only (a moving group, a bar scaled in x, a head moved in x), so it can morph
   in a CSS animation with its head keeping its size; a rect and a polygon, so the cue build leaves them alone. The head
   is the marker's at stroke 3 (6 × 3 px), so these match the marker arrows. */
const tf = (p0, p1) => { const dx = p1[0] - p0[0], dy = p1[1] - p0[1]; return { g: `translate(${n1(p0[0])}px,${n1(p0[1])}px) rotate(${n1(Math.atan2(dy, dx) / R)}deg)`, L: Math.hypot(dx, dy) }; };
const HEAD = 16.2, HW = 9, TIP = 1.8;   // the marker at stroke 3: 18 px long and wide, its tip 1.8 px past the line's end
const HEADP = `-${HEAD},-${HW} ${TIP},0 -${HEAD},${HW}`;
const TA = (cls, q, p0, p1) => { const a = tf(p0, p1); return `<g class="ta ${cls}" data-q="${q}" style="transform:${a.g}"><rect class="${cls}s" x="0" y="-1.5" width="1" height="3" style="transform:scaleX(${n1(a.L - HEAD + 4)})"/><polygon class="${cls}h" points="${HEADP}" style="transform:translateX(${n1(a.L)}px)"/></g>`; };
/* step 12, on the voice: W₁ slides through the passage and becomes W₂, the gauge's needle shows W₂/W₁ (1); the passage,
   its two widths and the pressure rising along it (2); the limit, and what would happen past it (3); V₂, α₂ and the
   stator (4); the gauge's readout, with the limit swelling, when the voice says 0.77 and 0.72 (5).
   Separation is a "what if": our tip is above the limit, so it does not happen here. Sentence 3 draws it dashed, labelled
   with its condition; when the readout says 0.77, above the limit (5), it fades back to a ghost. Step 13 draws it for real,
   only when the slowing shaft brings the needle down to the limit. */
/* the separation: a streak lifting off B's suction side into the passage over B's rear half, an eddy curled under it.
   Its words below "pressure ↑", their leader to the streak's root; SEPW: the label's left end, clear of the stator */
const SEP = (() => { const i = 9, p0 = BB.up[i], b = (T.b1 + (T.b2 - T.b1) * i / 14) * R, d = [Math.cos(b), -Math.sin(b)], nm = [-Math.sin(b), -Math.cos(b)];
  const p = (t, o) => pt([p0[0] + t * d[0] + o * nm[0], p0[1] + t * d[1] + o * nm[1]]);   // t along the blade, o off its surface into the passage
  return `M${pt(p0)}C${p(12, 1)} ${p(26, 5)} ${p(42, 13)}M${p(14, 2)}C${p(24, 1)} ${p(28, 8)} ${p(21, 8)}C${p(15, 8)} ${p(17, 3)} ${p(22, 4)}`; })();
const SEPW = [PL[0] - 20, PL[1] + 74];
const SEPL = (cls, lines) => `<g class="${cls}"><path class="sep" d="${SEP}"/><line class="lead sepl" x1="${n1(SEPW[0] - 4)}" y1="${n1(SEPW[1] - 14)}" x2="${pt(BB.up[9]).replace(' ', '" y2="')}"/>${lines.map((t, i) => `<text x="${n1(SEPW[0])}" y="${n1(SEPW[1] + 26 * i)}" class="warn">${t}</text>`).join('')}</g>`;
const W12 = (() => { const a = tf(G.qu, LE), b = tf(TE, G.h), sh = L => `scaleX(${n1(L - HEAD + 4)})`, hd = L => `translateX(${n1(L)}px)`;
  return `@keyframes c12g{0%,15%{transform:${a.g};opacity:1}85%{transform:${b.g};opacity:1}100%{transform:${b.g};opacity:0}}@keyframes c12s{0%,15%{transform:${sh(a.L)}}85%,100%{transform:${sh(b.L)}}}@keyframes c12h{0%,15%{transform:${hd(a.L)}}85%,100%{transform:${hd(b.L)}}}
.cas .at > .wm{animation:c12g 2.6s ease-in-out both}.cas .at > .wm .wms{animation:c12s 2.6s ease-in-out both}.cas .at > .wm .wmh{animation:c12h 2.6s ease-in-out both}`; })();
const STYLE12 = `<style>.cas .wif .sep{stroke-dasharray:5 5}.cas .wif{transition:opacity .8s}.cas:has(.rd.at) .wif{opacity:.3}
.pic svg.cas.c12 text{font-size:${FS12}px!important}.cas .old > line,.cas .old > [data-k=u1g] > line,.cas .old > path:not(.ubr){opacity:.4;animation:casdim .8s ease-out both}@keyframes casdim{from{opacity:1}}
.cas .wb{fill:none;stroke:var(--ink);stroke-width:2;stroke-linecap:round}.cas .pass{fill:url(#cpg)}.cas .pline{fill:none;stroke:var(--ink-2);stroke-width:1.5;stroke-dasharray:3 4}.cas text.prs{fill:var(--cas-p)}
.cas .gtrack{fill:none;stroke:var(--ink-3);stroke-width:6}.cas .gtick{stroke:var(--ink-3);stroke-width:2}.cas .gneedle{stroke:var(--ink);stroke-width:3.5;stroke-linecap:round}.cas .ghub{fill:var(--ink)}
.cas .gzone{fill:none;stroke:var(--cas-warn);stroke-width:6;opacity:.5}.cas .glim{stroke:var(--cas-warn);stroke-width:4}.cas text.lim,.cas text.warn{fill:var(--cas-warn)}.cas .sepl{stroke:var(--cas-warn)}.cas .sep{fill:none;stroke:var(--cas-warn);stroke-width:2.5;stroke-linecap:round}
.cas line.v{stroke:var(--ink-2)}.cas .ta rect,.cas .ta polygon{stroke:none}.cas .ta[data-q=blade] *{fill:var(--q-blade)}.cas .ta[data-q=swirl] *{fill:var(--q-swirl)}.cas .ta[data-q=rel] *{fill:var(--q-rel)}.cas .ta.v2 *{fill:var(--ink-2)}.cas .arc:not([data-q]){stroke:var(--ink-2)}.cas .ta.wm rect{height:5px;y:-2.5px}
${W12}</style>`;
const PASSAGE = o => `<svg viewBox="0 0 392 346" data-stage="fan" class="cas c12" role="img" aria-label="${o.label}">${DEFS}${STYLE}${STYLE12}<defs><linearGradient id="cpg" gradientUnits="userSpaceOnUse" x1="${pt(PIN).replace(' ', '" y1="')}" x2="${pt(POUT).replace(' ', '" y2="')}"><stop offset="0" style="stop-color:var(--cas-p);stop-opacity:.04"/><stop offset="1" style="stop-color:var(--cas-p);stop-opacity:.38"/></linearGradient></defs>${FRAME12}
  <g class="bf">${rect('row', ROW12, 'cbl')}${tx('cap', '', CAP12[0], CAP12[1], o.cap, ' class="cap"')}</g>
  <g class="pp"${o.pass == null ? '' : ` data-at="${o.pass}"`}><path data-k="pass" class="pass" d="${PASS}"/>${o.pass == null ? '' : `<path data-k="pline" class="pline" d="${PASS}"/>${wbar('wbi', WBI, T.b1, pitch * Math.cos(T.b1 * R))}${wbar('wbo', WBO, T.b2 + 180, pitch * Math.cos(T.b2 * R))}
    ${tx('pwt', '', PL[0], PL[1], 'widens', ' class="cap"')}`}${tx('passt', '', PL[0], PL[1] + 26, 'pressure ↑', ' class="prs"')}</g>
  ${o.body}</svg>`;
const PASS = `M${BA.lo.map(pt).join('L')}L${[...BB.up].reverse().map(pt).join('L')}Z`;
P.cas12 = PASSAGE({ pass: 2, cap: 'Riding with the blades',
  body: `${OLD12}<g data-at="1">${TA('wm', 'rel', G.qu, LE)}</g>
  ${GAUGE({ at: 1, readAt: 5, limAt: 3, hi: 5 })}<g data-at="3">${SEPL('wif', [`below ${f(M.A.DH_MIN, 2)}:`, 'separates'])}</g>
  <g data-at="4">${V2}${STATOR}</g>`,
  label: `Riding with the blades, the passage between two blades. It is narrow where the air comes in and wider where it leaves, so the relative flow slows from W₁, ${F(T.W1)} m/s, to W₂, ${F(T.W2)} m/s, and the static pressure rises along it. A gauge reads W₂/W₁ = ${f(T.DH, 2)}, above the limit of ${f(M.A.DH_MIN, 2)} below which the flow tends to separate from the blade surface; a faint dashed streak shows where it would. Behind the row, the stator stands still: it sees the exit air as V₂, at α₂ ${F(G.a2)}° from the axis.` });

/* step 13: after the answer, the shaft slows to the slowest speed that still passes (calc M.Nmin) doing the same work.
   Every frame is a calc state M.tip(N); CSS keyframes run through them once the answer is given (Continue shows). The
   separation streak (solid now) comes in over the last part of the fall, as the needle reaches the limit.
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
const TA13 = (cls, q, P0, P1) => {   // a TA whose ends move through the states
  const g = anim(`c13${cls}g`, s => tf(P0(s), P1(s)).g), b = anim(`c13${cls}s`, s => `scaleX(${n1(tf(P0(s), P1(s)).L - HEAD + 4)})`), h = anim(`c13${cls}h`, s => `translateX(${n1(tf(P0(s), P1(s)).L)}px)`);
  return `<g class="ta c13${cls}g ${cls}"${q ? ` data-q="${q}"` : ''} ${g}><rect class="c13${cls}s" x="0" y="-1.5" width="1" height="3" ${b}/><polygon class="c13${cls}h" points="${HEADP}" ${h}/></g>`;
};
const LAB = (cls, q, P0, dx, dy, t, ex = '') => `<text class="c13${cls}" x="0" y="0"${q ? ` data-q="${q}"` : ''} ${anim(`c13${cls}`, s => `translate(${n1(P0(s)[0] + dx)}px,${n1(P0(s)[1] + dy)}px)`)}${ex}>${t}</text>`;
/* the exit's U bracket, shrinking with U: a group at W₂'s head, its spine scaled to U, its bottom tick and nub moved */
const UB13 = `<g class="ta c13ubg" data-q="blade" ${anim('c13ubg', g => `translate(${n1(BX)}px,${n1(g.h[1])}px)`)}><rect x="-0.75" y="0" width="1.5" height="1" class="c13ubs" ${anim('c13ubs', g => `scaleY(${n1(g.k[1] - g.h[1])})`)}/><rect x="-6" y="-0.75" width="6" height="1.5"/>
  <rect x="-6" y="-0.75" width="6" height="1.5" class="c13ubb" ${anim('c13ubb', g => `translateY(${n1(g.k[1] - g.h[1])}px)`)}/><polygon points="0,-6 6,0 0,6 0,4 4,0 0,-4" class="c13ubn" ${anim('c13ubn', g => `translateY(${n1((g.k[1] - g.h[1]) / 2)}px)`)}/></g>`;
const BODY13 = [
  TA13('u1', 'blade', g => g.q, g => g.qu), TA13('w1', 'rel', g => g.qu, () => LE),
  TA13('wt', 'rel', g => [g.ex, TE[1]], g => g.h), TA13('w2', 'rel', () => TE, g => g.h), TA13('vt', 'swirl', g => [g.ex, TE[1]], g => g.k), TA13('v2', '', () => TE, g => g.k), UB13,
  LAB('u1t', 'blade', g => [g.q[0], (LE[1] + g.qu[1]) / 2], -8, 12, 'U', ' text-anchor="end"'), LAB('w1t', 'rel', g => g.qu, 22, -14, 'W₁'),
  LAB('w2t', 'rel', g => g.h, LX - G.ex, 6, 'W₂'), LAB('ubt', 'blade', g => mid(g.h, g.k), BX + 11 - G.ex, 7, 'U'), LAB('vtt', 'swirl', g => g.k, LX - G.ex, 2, 'Vθ₂ ↓'), LAB('v2t', '', g => g.k, -2, 30, 'V₂')
].join('');
anim('c13n', g => `rotate(${n1(gA(g.t.DH) - gA(T.DH))}deg)`);
const READ = `<text x="${GREAD[0]}" y="${GREAD[1]}" text-anchor="middle" class="c13r0">W₂/W₁ = ${f(T.DH, 2)}</text><text x="${GREAD[0]}" y="${GREAD[1]}" text-anchor="middle" class="c13r1 lim" style="opacity:0">W₂/W₁ = ${f(S[K - 1].DH, 2)}</text>`;
const NB = [290, LE[1] + pitch + 2];   // the shaft-speed bar, bottom right, under the stator (its word to its left)
const NBAR = `<g class="c13nb"><text x="${NB[0] - 8}" y="${NB[1] + 10}" text-anchor="end" class="cap">shaft speed</text><rect x="${NB[0]}" y="${NB[1]}" width="84" height="8" class="nb c13b" ${anim('c13b', g => `scaleX(${(g.t.N / M.N1).toFixed(4)})`)}/></g>`;
P.cas13 = PASSAGE({ cap: 'Same work, slower shaft',
  body: `<line class="ax" x1="${n1(G.q[0] - 8)}" y1="${LE[1]}" x2="${LE[0] + 4}" y2="${LE[1]}"/>${ln('cx1', 'axial', G.q, LE)}${tx('cx1t', 'axial', G.q[0] - 8, LE[1] + 6, 'Cx', ' text-anchor="end"')}
  <line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>${BODY13}
  ${GAUGE({ needle: 'c13n', read: READ })}${STATOR}${NBAR}${SEPL('sep13', ['separates'])}
  <style>.cas .nb{fill:var(--q-blade);transform-origin:${NB[0]}px 0}.cas .c13ubg *{fill:var(--q-blade)}${css13}${DONE} .c13r0{animation:c13o 4s linear .6s both}${DONE} .c13r1{animation:c13i 4s linear .6s both}.cas .sep13{opacity:0}${DONE} .sep13{animation:c13i 4s linear .6s both}@keyframes c13o{0%,85%{opacity:1}100%{opacity:0}}@keyframes c13i{0%,85%{opacity:0}100%{opacity:1}}
  @media (prefers-reduced-motion: reduce){${rm13}${DONE} .c13r0{opacity:0}${DONE} .c13r1{opacity:1!important}${DONE} .sep13{opacity:1!important}}</style>`,
  label: `The same passage, gauge and stator. Answer the question, and the shaft slows to the slowest speed that still does the same work: U shrinks, so the swirl Vθ₂ must grow, W₂ swings round and shrinks faster than W₁, and the gauge needle falls from ${f(T.DH, 2)} to the limit, ${f(M.A.DH_MIN, 2)}, where the flow starts to separate from the blade.` });
})();
