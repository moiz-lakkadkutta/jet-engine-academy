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
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {}, JP = window.JetPics;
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
const tri = t => JP.triGeom({ le: LE, te: TE, Cx, s, U: t.U, Vt: t.Vt, Wt: t.Wt });   // JetPics: q, qu, ex, h, k, a2
const G = tri(T);
/* the exit's U, twice: a bracket just right of the Wθ₂ and Vθ₂ arrows, from W₂'s head (h) to V₂'s (k), that reads as
   their sum (both are lengths along U), and beside it U itself as a blue arrow pointing the way the blade moves, from h
   down to k. So U = Wθ₂ + Vθ₂ is there to be seen with its signs clear, and Wθ₂ = U − Vθ₂ is written under the column.
   UX: the U arrow; LX: where the exit's labels start, right of it. */
const BX = G.ex + 10, UX = BX + 14, LX = UX + 12;
const brk = g => { const m = (g.h[1] + g.k[1]) / 2; return `M${n1(BX - 6)} ${n1(g.h[1])}H${n1(BX)}V${n1(m - 6)}L${n1(BX + 6)} ${n1(m)}L${n1(BX)} ${n1(m + 6)}V${n1(g.k[1])}H${n1(BX - 6)}`; };

/* parts */
/* the parts, from JetPics: a keyed vector (the arrowhead cah), a keyed text, a part's cue, an angle arc at the vertex v
   from the direction a0 to a1 (degrees, screen: 0 = right, 90 = down; lp: the label's place, when the middle of the arc
   is too tight) */
const ln = (k, q, p1, p2, ex = '') => JP.vec(p1, p2, { k, q, marker: 'cah', ex });
const tx = (k, q, x, y, t, ex = '') => JP.label(x, y, t, { k, q, ex });
const cue = (o, k, h) => JP.cue(h, { at: o.at && o.at[k], hi: o.hi && o.hi[k] });
const arc = (k, q, v, r, a0, a1, lab, lp) => JP.angle(v, r, a0, a1, { k, q, label: lab, lp });
const UBR = () => `<path data-k="ubr" data-q="blade" class="ubr" d="${brk(G)}"/>${ln('ue', 'blade', [UX, G.h[1]], [UX, G.k[1]])}`;
/* the exit's labels, one column right of U, top to bottom: W₂ at its head, a free line for β₂'s value (step 11 fills it
   once answered), Wθ₂, U, Vθ₂ at its head; Wθ₂ = U − Vθ₂ under the column, its symbols in their quantities' colours */
const EL = { w2: G.h[1] + 6, b2: G.h[1] + 33, wt: G.h[1] + 58, u: G.h[1] + 88, vt: G.k[1] + 14, eq: G.k[1] + 45 };
const qs = (q, t) => `<tspan data-q="${q}">${t}</tspan>`;
const WTEQ = (k = 'wteq') => `<text data-k="${k}" class="cap" x="${n1(G.ex - 14)}" y="${n1(EL.eq)}">${qs('rel', 'Wθ₂')} = ${qs('blade', 'U')} − ${qs('swirl', 'Vθ₂')}</text>`;
/* an answer landing in the picture (the player's DONE hook: the ask's Continue shows once it is answered): the question
   part (.q0) goes, the answer (.q1) swells in. Reduced motion: it is simply there. */
const DONE = JP.ANSWERED + ' .cas';
const ANSCSS = JP.revealCss('.cas', 'casswell');   // the JetPics q1 contract: .q0 until the answer, .q1 after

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
const ROW = [128, 34, 74, 272], UP = [4, 34, 132, 156], DN = [206, 198, 178, 84];   // the blade row, the air upstream, the air downstream: x y w h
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
@keyframes caszr{50%{opacity:1}to{opacity:0}}@keyframes caszi{0%,60%{opacity:0}78%,to{opacity:1}}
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
.cas text[data-q],.cas tspan[data-q]{stroke:var(--stage)}.cas tspan[data-q=blade]{fill:var(--q-blade)}.cas tspan[data-q=swirl]{fill:var(--q-swirl)}.cas tspan[data-q=rel]{fill:var(--q-rel)}.cas .ax{stroke:var(--line);stroke-dasharray:4 5;stroke-width:1.5}.cas .lead{stroke:var(--ink-3);stroke-width:1.2}.cas .ubr{fill:none;stroke-width:1.5;stroke-linejoin:round}
.cas .cap{fill:var(--ink-2)}.cas:has(.bf.at) .gf{opacity:0;transition:opacity .6s}.cas .frw{display:none}${LAPTOP}{.cas .frw{display:inline}.pic svg.cas text:not(.sw *),.pic svg.cas.c12 text:not(.sw *){font-size:${FSL}px!important}.cas :is([data-k=cap],.gf > .cap){transform:translateX(-60px)}}
${UNROLLCSS}${ANSCSS}</style>`;
/* the arrowhead: steps 1-7's, the shared one (JetPics: marker 6 × 6 in stroke widths, vectors at stroke 3, so every
   head is 18 px) */
const DEFS = `<defs>${JP.ARROWM('cah')}${rowPat('cblg', true)}${rowPat('cbl', false)}${dots('cdg', 'axial', 0, true)}${dots('cdb', 'rel', T.U / Cx, true)}${dots('cdx', 'rel', T.Wt / Cx, true)}</defs>`;

/* the inlet triangle on the leading edge. U's words stack left of its arrow (the blade's speed, in m/s, the way it moves);
   W₁'s run under its tail, and beside them the relative Mach number: W₁ over the speed of sound in the incoming air (calc:
   T.Mrel, at the static temperature after the intake), so the tip meets the air faster than sound */
const W1LEAD = `<line class="lead" x1="${n1(G.qu[0] + 10)}" y1="${n1(G.qu[1] - 6)}" x2="${n1(G.qu[0] + 22)}" y2="${n1(G.qu[1] + 12)}"/>`;
const UM = (LE[1] + G.qu[1]) / 2, MACH = [LE[0] + 10, ROW[1] + ROW[3] + 2];   // U's middle; the Mach words: right of W₁'s tail, under the row
const INLET = o => `<line class="ax" x1="${n1(G.q[0] - 8)}" y1="${LE[1]}" x2="${LE[0] + 4}" y2="${LE[1]}"/>
  ${cue(o, 'Cx', ln('cx1', 'axial', G.q, LE) + tx('cx1t', 'axial', G.q[0] - 8, LE[1] + 6, `Cx ${F(Cx)}`, ' text-anchor="end"'))}
  ${cue(o, 'U', U1 + tx('u1b', 'blade', G.q[0] - 8, UM - 24, 'blade', ' text-anchor="end"') + tx('u1t', 'blade', G.q[0] - 8, UM + 4, `U ${F(T.U)}`, ' text-anchor="end"') + tx('u1d', 'blade', G.q[0] - 8, UM + 32, 'm/s ↓', ' text-anchor="end"'))}
  ${cue(o, 'W1', ln('w1', 'rel', G.qu, LE) + arc('b1a', 'rel', LE, 26, 180, 180 - T.b1, 'β₁') + W1LEAD + tx('w1t', 'rel', G.qu[0] + 24, G.qu[1] + 24, `W₁ ${F(T.W1)} m/s at β₁ ${F(T.b1)}°`) + tx('mach', 'rel', MACH[0], MACH[1], `relative Mach ${f(T.Mrel, 2)}`))}`;

/* the air's dots, named: seen from the ground the air (green) comes straight in; seen from the blade the same air (yellow)
   comes on the slant. The words sit inside the upstream grid, on a halo, clear of the blades. */
const AIRG = `<text x="8" y="132" data-q="axial">air</text>`;
const AIR = `${tx('air1', 'rel', 8, 120, 'air, as the')}${tx('air2', 'rel', 8, 144, 'blade sees it')}`;
/* step 8: ground frame (blades sliding, the air straight in), then seen from the blade (still blades, the air on the slant) */
const CAP = 'Seen from the blade';
const SCENE = o => `<svg viewBox="0 0 392 346" data-stage="fan"${o.unroll ? ` data-mo="${MOMS + MOHOLD}" data-mo-hold="${MOHOLD}"` : ''} class="cas" role="img" aria-label="${o.label}">${DEFS}${STYLE}${FRAME}
  ${o.ground ? `<g class="gf">
    <g class="gfrow">${rect('rowg', ROW, 'cblg')}</g>${cue(o, 'Cx', rect('upg', UP, 'cdg') + AIRG)}
    <text x="4" y="22" class="cap">Seen from the ground</text></g>${o.unroll ? UNROLL : ''}
  <g class="bf"${o.ground ? ` data-at="${o.ground}"` : ''}>${rect('row', ROW, 'cbl')}${rect('up', UP, 'cdb')}${AIR}${tx('cap', '', 4, 22, CAP, ' class="cap"')}</g>` :
  `<g class="bf">${rect('row', ROW, 'cbl')}${rect('up', UP, 'cdb')}${AIR}${tx('cap', '', 4, 22, CAP, ' class="cap"')}</g>`}
  ${INLET(o)}${o.exit ? o.exit : ''}</svg>`;

/* step 9: the swirl the blade must leave, asked: a stub at the trailing edge. Answered, the stub grows to the full Vθ₂ and
   the question mark becomes its value (.q0 / .q1, the DONE hook). */
const ASK = `<g data-at="1"><line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>${JP.asked(ln('vt2', 'swirl', [G.ex, TE[1]], [G.ex, TE[1] + 22]) + tx('vt2t', 'swirl', G.ex + 12, TE[1] + 24, 'Vθ₂ = ?'))}
  ${JP.revealed(JP.vec([G.ex, TE[1]], G.k, { q: 'swirl', marker: 'cah' }) + JP.label(G.ex + 12, G.k[1] + 5, `Vθ₂ ${F(T.Vt)} m/s`, { q: 'swirl' }))}</g>`;
/* steps 10-11: the exit triangle on the trailing edge, β₂ still unknown (step 11 asks it); V₂ comes at step 12. Wθ₂ is a
   full arrow up from the axis line to W₂'s head; beside it and Vθ₂, the bracket (their sum) and U (UBR). One short label
   per part in the column right of U (EL), and Wθ₂ = U − Vθ₂ under it. Answered (step 11), β₂'s question mark goes and
   its value swells into the free line under W₂.
   Vθ₂ builds in with the triangle (o.at), not at the cut: step 9's "Vθ₂ = ?" stub is keyed vt2, and a part that arrives
   by morph is shown at once whatever its data-at says (player.js morph()), so here it is a new part, vt2x, that the
   voice brings in on the exit; it is keyed vt2x again in step 12, so it carries on there. */
const EXIT = o => `<g${o.at == null ? '' : ` data-at="${o.at}"`}><line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>
  ${ln('w2', 'rel', TE, G.h)}${arc('b2a', 'rel', TE, 24, 0, -T.b2, 'β₂<tspan class="q0">?</tspan>', [TE[0] + 34, TE[1] - 10])}
  ${ln('wt2', 'rel', [G.ex, TE[1]], G.h)}${UBR()}
  ${tx('w2t', 'rel', LX, EL.w2, `W₂ ${F(T.W2)}`)}<text class="q1" data-q="rel" x="${n1(LX)}" y="${n1(EL.b2)}">at β₂ ${F(T.b2)}°</text>${tx('wt2t', 'rel', LX, EL.wt, `Wθ₂ ${F(T.Wt)}`)}${tx('uet', 'blade', LX, EL.u, `U ${F(T.U)}`)}
  ${rect('dn', DN, 'cdx')}
  ${ln('vt2x', 'swirl', [G.ex, TE[1]], G.k)}${tx('vt2xt', 'swirl', LX, EL.vt, `Vθ₂ ${F(T.Vt)}`)}${WTEQ()}</g>`;

P._cas = { LE, pitch, bladeAt, q: G.q };   // for pics/fan.js: the unroll's anchor (the middle blade's leading edge), the blade spacing, a blade, U's tail
P.cas8 = SCENE({ ground: 2, unroll: true, at: { U: 0, Cx: 1, W1: 2 },
  label: `The fan tip unrolled: a row of blades sliding down the page at U, ${F(T.U)} m/s. Seen from the ground, the air comes straight along the axis at Cx, ${F(Cx)} m/s. Seen from the blade, the same air arrives on a slant: W₁, ${F(T.W1)} m/s at β₁ ${F(T.b1)}° from the axis, lined up with the blades’ leading edges. That is relative Mach ${f(T.Mrel, 2)}: the blade tip meets the air faster than sound.` });
P.cas9 = SCENE({ exit: ASK,
  label: `Seen from the blade: the inlet triangle on a leading edge, Cx ${F(Cx)} m/s, U ${F(T.U)} m/s and W₁ ${F(T.W1)} m/s at β₁ ${F(T.b1)}°. At the trailing edge, the swirl Vθ₂ the blade must leave is the unknown.` });
P.cas10 = SCENE({ exit: EXIT({ at: 1 }), hi: { U: 0 },
  label: `Seen from the blade. Inlet: W₁ ${F(T.W1)} m/s; the blade overtakes the air by the full U, ${F(T.U)} m/s. Exit, on the trailing edge: the air leaves with swirl Vθ₂ ${F(T.Vt)} m/s, so the blade overtakes it by only Wθ₂ = U − Vθ₂ = ${F(T.Wt)} m/s. Beside them, a bracket and a blue arrow show U, the sum of Wθ₂ and Vθ₂. W₂ ${F(T.W2)} m/s leaves at β₂, unknown.` });

/* ---- steps 12-13: what the blade feels. The passage between two blades, the gauge, the stator. ----
   Laid out in zones, so nothing old competes with the new: the caption top left where steps 8-11 have it, the gauge
   under it and the shock's word under that; the passage in the middle with its words just downstream of its exit (one
   slot of words at a time: each sentence's words take the place of the last one's); V₂ above them; the stator on the
   right. The triangles of steps 8-11 stay in place (they morph in) with bare symbols, their strokes dimmed. */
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
/* the passage's words, downstream of its exit: "pressure ↑" (PL), and under it one slot (PS) that each sentence's words
   take in turn: "widens" (2), the what-if of separation (3), the stator's name (4) */
const PL = [TE[0] + 14, BB.te[1] + 7], PS = [PL[0], PL[1] + 34];   // a wider gap under "pressure ↑", so the slot's words never read on from it
const CAP12 = [-6, 8];   // steps 12-13's title: up and left of steps 8-11's (4, 22), clear of W₂'s head
/* the passage shock. W₁ is faster than sound to the blade (calc T.Mrel), so much of the slowing happens at once, across a
   shock standing in the passage entry: drawn normal to W₁ from A's pressure side just behind its leading edge to where it
   meets B's suction side. Its word sits left of the passage, under the gauge, with a leader. */
const SHK = (() => { const p0 = BA.lo[1], d = [Math.sin(T.b1 * R), Math.cos(T.b1 * R)];
  for (let i = 0; i < BB.up.length - 1; i++) { const a = BB.up[i], b = BB.up[i + 1], e = [b[0] - a[0], b[1] - a[1]], den = d[0] * e[1] - d[1] * e[0];
    const t = ((a[0] - p0[0]) * e[1] - (a[1] - p0[1]) * e[0]) / den, u = ((a[0] - p0[0]) * d[1] - (a[1] - p0[1]) * d[0]) / den;
    if (t > 0 && u >= 0 && u <= 1) return [p0, [p0[0] + t * d[0], p0[1] + t * d[1]]]; }
  return [p0, BB.up[BB.up.length - 1]]; })();
const SHL = [LE[0] - 10, LE[1] - 20];   // the shock's word: end-anchored, left of A's leading edge
const SHOCK = `<line class="shk" x1="${pt(SHK[0]).replace(' ', '" y1="')}" x2="${pt(SHK[1]).replace(' ', '" y2="')}"/><line class="lead" x1="${n1(SHL[0] + 2)}" y1="${n1(SHL[1] - 4)}" x2="${pt(mid(SHK[0], SHK[1])).replace(' ', '" y2="')}"/>${tx('shkt', '', SHL[0], SHL[1], 'shock', ' text-anchor="end"')}`;
/* "slowed": a dashed ghost of W₁'s length laid along W₂ from the trailing edge, so the part W₂ lost sticks out past its
   head. It comes in when W₁ has slid into W₂'s place. */
const GH = along(TE, T.b2, T.W1 * s);
const GHOST = `<g class="ghost"><line data-q="rel" class="gh" x1="${pt(TE).replace(' ', '" y1="')}" x2="${pt(GH).replace(' ', '" y2="')}"/>${tx('slow', 'rel', GH[0] + 10, GH[1] + 6, 'slowed')}</g>`;
/* the gauge (o.hi: the sentence that says 0.77 and 0.72 aloud swells the gauge and the limit): W₂/W₁ from 0.6 (left) to 1
   (right) on the upper half circle; the limit at de Haller's DH_MIN, in the warning tone, named as the rule of thumb it
   is. Its readout comes on the sentence that says the number (o.readAt), under the hub, clear of the "1". */
const GC = [80, 118], GR = 48, GMIN = 0.6, GMAX = 1, gA = r => JP.gaugeAngle(r, { min: GMIN, max: GMAX });
const GREAD = [GC[0], GC[1] + 34];   // the readout, under the hub
const GAUGE = o => JP.gauge({ ...o, c: GC, r: GR, min: GMIN, max: GMAX, ticks: [0.7, 0.8, 0.9], value: T.DH, limit: M.A.DH_MIN, readPos: GREAD,
  readText: `W₂/W₁ = ${f(T.DH, 2)}`, text: ['rule of thumb', `≈ ${f(M.A.DH_MIN, 2)}`], limitX: 4 });   // JetPics: the limit's words above and left of its tick
/* the stator (OGV): vanes standing still, their leading edges on V₂'s angle α₂ (the camber line starts along V₂), turning
   the air back to the axis; its name, when it has one, between its vanes, right-aligned to them */
const SX = 346, SY = [196, 280];
const STATOR = (named = true) => SY.map((y, i) => `<path data-k="st${i}" class="bl" d="${blade({ b1: -G.a2, b2: 0 }, SX, y, 40).d}"/>`).join('') +
  (named ? `<g class="s4w">${tx('stt', '', SX - 8, PS[1], 'stator (OGV)', ' class="cap" text-anchor="end"')}${tx('stt2', '', SX - 8, PS[1] + 24, 'fixed vanes', ' class="cap" text-anchor="end"')}</g>` : '');
/* V₂ from the trailing edge to Vθ₂'s head; α₂ between the axis and V₂ (the angle is too narrow to hold its name, so the
   arc is bare); its words under the arc, off the arrows, above the passage's words */
const V2 = `${ln('v2', '', TE, G.k, ' class="v"')}${arc('a2a', '', TE, 26, 0, G.a2, '', [TE[0] + 21, TE[1] + 42])}${tx('v2t', '', TE[0] + 6, PL[1] - 30, `V₂ at α₂ ${F(G.a2)}°`)}`;
/* steps 8-11's triangles with bare symbols and dimmed strokes (the labels keep their full colour); W₁ and W₂, which the
   voice names, stay at full strength and light up on that sentence. The labels stay where step 11 had them, but W₁,
   which moves up beside its arrow's tail, clear of U's head. The Mach words stay too, unlit: the voice does not name them (owner, 2026-12-19). */
const OLD12 = `<g class="old"><line class="ax" x1="${n1(G.q[0] - 8)}" y1="${LE[1]}" x2="${LE[0] + 4}" y2="${LE[1]}"/>
  ${ln('cx1', 'axial', G.q, LE)}${tx('cx1t', 'axial', G.q[0] - 8, LE[1] + 6, 'Cx', ' text-anchor="end"')}
  ${U1}${tx('u1t', 'blade', G.q[0] - 8, UM + 4, 'U', ' text-anchor="end"')}
  <g data-hi="1">${ln('w1', 'rel', G.qu, LE)}${tx('w1t', 'rel', G.qu[0] + 22, G.qu[1] - 14, 'W₁')}</g>${tx('mach', 'rel', MACH[0], MACH[1], `relative Mach ${f(T.Mrel, 2)}`)}
  <line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>
  <g data-hi="1">${ln('w2', 'rel', TE, G.h)}${tx('w2t', 'rel', LX, EL.w2 + 8, 'W₂')}</g>
  ${ln('wt2', 'rel', [G.ex, TE[1]], G.h)}${ln('vt2x', 'swirl', [G.ex, TE[1]], G.k)}${UBR()}</g>`;
/* a velocity arrow drawn by CSS transforms only (a moving group, a bar scaled in x, a head moved in x), so it can morph
   in a CSS animation with its head keeping its size; a rect and a polygon, so the cue build leaves them alone. The head
   is the marker's at stroke 3 (6 × 3 px), so these match the marker arrows. */
const tf = (p0, p1) => { const dx = p1[0] - p0[0], dy = p1[1] - p0[1]; return { g: `translate(${n1(p0[0])}px,${n1(p0[1])}px) rotate(${n1(Math.atan2(dy, dx) / R)}deg)`, L: Math.hypot(dx, dy) }; };
const HEAD = 16.2, HW = 9, TIP = 1.8;   // the marker at stroke 3: 18 px long and wide, its tip 1.8 px past the line's end
const HEADP = `-${HEAD},-${HW} ${TIP},0 -${HEAD},${HW}`;
const TA = (cls, q, p0, p1) => { const a = tf(p0, p1); return `<g class="ta ${cls}" data-q="${q}" style="transform:${a.g}"><rect class="${cls}s" x="0" y="-1.5" width="1" height="3" style="transform:scaleX(${n1(a.L - HEAD + 4)})"/><polygon class="${cls}h" points="${HEADP}" style="transform:translateX(${n1(a.L)}px)"/></g>`; };
/* step 12, on the voice: W₁ slides through the passage and becomes W₂, leaving a ghost of its length ("slowed"), and the
   shock appears in the passage entry, the Mach words swelling (1); the passage, its two widths and the pressure rising
   along it (2); the gauge, its rule-of-thumb limit, and what would happen past it (3); V₂, α₂ and the stator (4); the
   gauge's readout, with the limit swelling, when the voice says 0.77 and 0.72 (5).
   Separation is a "what if": our tip is above the limit, so it does not happen here. Sentence 3 draws it dashed, its words
   saying the condition; the stator's name takes their place at 4, and when the readout says 0.77 (5) the streak fades to
   a ghost. Only the drawing fades: words are either there at full strength or gone. Step 13 draws it for real, only when
   the slowing shaft brings the needle down to the limit. */
/* the separation: a streak lifting off B's suction side into the passage over B's rear half, an eddy curled under it.
   Its words in the passage's word slot, their leader to the streak's root */
const SEP = (() => { const i = 9, p0 = BB.up[i], b = (T.b1 + (T.b2 - T.b1) * i / 14) * R, d = [Math.cos(b), -Math.sin(b)], nm = [-Math.sin(b), -Math.cos(b)];
  const p = (t, o) => pt([p0[0] + t * d[0] + o * nm[0], p0[1] + t * d[1] + o * nm[1]]);   // t along the blade, o off its surface into the passage
  return `M${pt(p0)}C${p(12, 1)} ${p(26, 5)} ${p(42, 13)}M${p(14, 2)}C${p(24, 1)} ${p(28, 8)} ${p(21, 8)}C${p(15, 8)} ${p(17, 3)} ${p(22, 4)}`; })();
const SEPL = (cls, lines, wcls = '', W = PS) => `<g class="${cls}"><path class="sep" d="${SEP}"/><g class="${wcls}"><line class="lead sepl" x1="${n1(W[0] - 4)}" y1="${n1(W[1] - 12)}" x2="${pt(BB.up[9]).replace(' ', '" y2="')}"/>${lines.map((t, i) => `<text x="${n1(W[0])}" y="${n1(W[1] + 24 * i)}" class="warn">${t}</text>`).join('')}</g></g>`;
const w12 = (p0, p1, q0, q1) => { const a = tf(p0, p1), b = tf(q0, q1), sh = L => `scaleX(${n1(L - HEAD + 4)})`, hd = L => `translateX(${n1(L)}px)`;
  return `@keyframes c12g{0%,15%{transform:${a.g};opacity:1}85%{transform:${b.g};opacity:1}100%{transform:${b.g};opacity:0}}@keyframes c12s{0%,15%{transform:${sh(a.L)}}85%,100%{transform:${sh(b.L)}}}@keyframes c12h{0%,15%{transform:${hd(a.L)}}85%,100%{transform:${hd(b.L)}}}
.cas .at > .wm{animation:c12g 2.6s ease-in-out both}.cas .at > .wm .wms{animation:c12s 2.6s ease-in-out both}.cas .at > .wm .wmh{animation:c12h 2.6s ease-in-out both}
@media (prefers-reduced-motion:no-preference){.cas .at > .ghost{animation:casgh 3.2s both}}@keyframes casgh{0%,75%{opacity:0}}`; }, W12 = w12(G.qu, LE, TE, G.h);
const STYLE12 = `<style>.cas .wif .sep{stroke-dasharray:5 5}.cas .wif .sep,.cas .s2w,.cas .s3w{transition:opacity .6s}.cas:has(.rd.at) .wif .sep{opacity:.3}
.cas:has(.s3.at) .s2w,.cas:has(.s4.at) .s3w{opacity:0}@media (prefers-reduced-motion:reduce){.cas .wif .sep,.cas .s2w,.cas .s3w{transition:none}}
.pic svg.cas.c12 text{font-size:${FS12}px!important}.cas .old > line,.cas .old > [data-k=u1g] > line,.cas .old > path:not(.ubr){opacity:.4;animation:casdim .8s ease-out both}@keyframes casdim{from{opacity:1}}
.cas .wb{fill:none;stroke:var(--ink-3);stroke-width:1.5;stroke-linecap:round}.cas .pass{fill:url(#cpg)}.cas .pline{fill:none;stroke:var(--ink-2);stroke-width:1.5;stroke-dasharray:3 4}.cas text.prs{fill:var(--cas-p)}
.cas .shk{stroke:var(--ink);stroke-width:5;stroke-linecap:round}.cas .gh{stroke-dasharray:6 5;opacity:.6}
.cas .gtrack{fill:none;stroke:var(--ink-3);stroke-width:6}.cas .gtick{stroke:var(--ink-3);stroke-width:2}.cas .gneedle{stroke:var(--ink);stroke-width:3.5;stroke-linecap:round}.cas .ghub{fill:var(--ink)}
.cas .gzone{fill:none;stroke:var(--cas-warn);stroke-width:6;opacity:.5}.cas .glim{stroke:var(--cas-warn);stroke-width:4}.cas text.lim,.cas text.warn{fill:var(--cas-warn)}.cas .sepl{stroke:var(--cas-warn)}.cas .sep{fill:none;stroke:var(--cas-warn);stroke-width:2.5;stroke-linecap:round}
.cas line.v{stroke:var(--ink-2)}.cas .ta rect,.cas .ta polygon{stroke:none}.cas .ta[data-q=blade] *{fill:var(--q-blade)}.cas .ta[data-q=swirl] *{fill:var(--q-swirl)}.cas .ta[data-q=rel] *{fill:var(--q-rel)}.cas .ta.v2 *{fill:var(--ink-2)}.cas .arc:not([data-q]){stroke:var(--ink-2)}.cas .ta.wm rect{height:5px;y:-2.5px}
${W12}</style>`;
/* o.alt: [before, after] the ask is answered, when the picture would otherwise give the answer away. The svg is then a
   group holding two labelled images, one shown at a time (the DONE hook), and the drawing, hidden from screen readers. */
/* step 12's pressure gradient along the passage, for the full drawing and the phone's */
const CPG = `<defs><linearGradient id="cpg" gradientUnits="userSpaceOnUse" x1="${pt(PIN).replace(' ', '" y1="')}" x2="${pt(POUT).replace(' ', '" y2="')}"><stop offset="0" style="stop-color:var(--cas-p);stop-opacity:.04"/><stop offset="1" style="stop-color:var(--cas-p);stop-opacity:.38"/></linearGradient></defs>`;
const PASSAGE = o => `<svg viewBox="0 0 392 346" data-stage="fan" class="cas c12" ${o.alt ? 'role="group"' : `role="img" aria-label="${o.label}"`}>${o.alt ? `<g class="q0" role="img" aria-label="${o.alt[0]}"></g><g class="q1" role="img" aria-label="${o.alt[1]}"></g>` : ''}${DEFS}${STYLE}${STYLE12}${CPG}${FRAME12}<g${o.alt ? ' aria-hidden="true"' : ''}>
  <g class="bf">${rect('row', ROW12, 'cbl')}${tx('cap', '', CAP12[0], CAP12[1], o.cap, ' class="cap"')}</g>
  <g class="pp"${o.pass == null ? '' : ` data-at="${o.pass}"`}><path data-k="pass" class="pass" d="${PASS}"/>${o.pass == null ? '' : `<path data-k="pline" class="pline" d="${PASS}"/>${wbar('wbi', WBI, T.b1, pitch * Math.cos(T.b1 * R))}${wbar('wbo', WBO, T.b2 + 180, pitch * Math.cos(T.b2 * R))}
    <g class="s2w">${tx('pwt', '', PS[0], PS[1], 'widens', ' class="cap"')}</g>`}${o.prs === false ? '' : tx('passt', '', PL[0], PL[1], 'pressure ↑', ' class="prs"')}</g>
  ${o.body}</g></svg>`;
const PASS = `M${BA.lo.map(pt).join('L')}L${[...BB.up].reverse().map(pt).join('L')}Z`;
P.cas12 = PASSAGE({ pass: 2, cap: CAP,
  body: `${OLD12}<g data-at="1">${TA('wm', 'rel', G.qu, LE)}${GHOST}${SHOCK}</g>
  ${GAUGE({ at: 3, readAt: 5, limAt: 3, hi: 5 })}<g data-at="3" class="s3">${SEPL('wif', ['below the limit:', 'tends to separate'], 's3w')}</g>
  <g data-at="4" class="s4">${V2}${STATOR()}</g>`,
  label: `Seen from the blade, the passage between two blades. The relative flow slows from W₁, ${F(T.W1)} m/s, to W₂, ${F(T.W2)} m/s. W₁ is relative Mach ${f(T.Mrel, 2)}, faster than sound, so much of the slowing happens across a shock standing in the passage entry; the passage also widens, and the static pressure rises along it. A gauge reads W₂/W₁ = ${f(T.DH, 2)}, above de Haller's rule of thumb of about ${f(M.A.DH_MIN, 2)}, below which the flow tends to separate from the blade surface; a faint dashed streak shows where it would. Behind the row, the stator (outlet guide vanes) stands still: it sees the exit air as V₂, at α₂ ${F(G.a2)}° from the axis.` });

/* step 13: after the answer, the shaft slows to the slowest speed that still passes (calc M.Nmin) doing the same work.
   Every frame is a calc state M.tip(N); CSS keyframes run through them once the answer is given (Continue shows). The
   needle comes down to the rule-of-thumb limit and stops there: "at the limit", the separation streak dashed (a risk,
   not yet a fact). The same zones as step 12, the stator unnamed and the passage's "pressure ↑" gone (their slot holds
   "at the limit", which must not read on from them), and the shaft-speed bar
   at the bottom: a bar shrinking inside the outline of its take-off length, so the slowing shows.
   Its alt text gives nothing away until the answer is in (o.alt). */
const K = 6, S = Array.from({ length: K }, (_, i) => M.tip(M.N1 + (M.Nmin - M.N1) * i / (K - 1)));
const geo = t => ({ t, ...tri(t) });
const SG = S.map(geo);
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
  TA13('ue', 'blade', g => [UX, g.h[1]], g => [UX, g.k[1]]),
  LAB('u1t', 'blade', g => [g.q[0], (LE[1] + g.qu[1]) / 2], -8, 4, 'U', ' text-anchor="end"'), LAB('w1t', 'rel', g => g.qu, 22, -14, 'W₁'),
  LAB('w2t', 'rel', g => g.h, LX - G.ex, 6, 'W₂'), LAB('ubt', 'blade', g => [UX, (g.h[1] + g.k[1]) / 2], LX - UX, 7, 'U'), LAB('vtt', 'swirl', g => g.k, LX - G.ex, 14, 'Vθ₂'), LAB('v2t', '', g => g.k, -2, 30, 'V₂')
].join('');
anim('c13n', g => `rotate(${n1(gA(g.t.DH) - gA(T.DH))}deg)`);
const READ = `<text x="${GREAD[0]}" y="${GREAD[1]}" text-anchor="middle" class="c13r0">W₂/W₁ = ${f(T.DH, 2)}</text><text x="${GREAD[0]}" y="${GREAD[1]}" text-anchor="middle" class="c13r1 lim" style="opacity:0">W₂/W₁ = ${f(S[K - 1].DH, 2)}</text>`;
/* the shaft-speed bar, between the stator's vanes, under "at the limit": its outline is the take-off N1, the bar inside it shrinks to the
   slower shaft's speed, to scale */
const NB = [PL[0] - 14, PS[1] + 24], NBW = 140;
const NBAR = `<g class="c13nb"><text x="${NB[0]}" y="${NB[1] - 8}" class="cap">shaft speed N1</text><rect x="${NB[0]}" y="${NB[1]}" width="${NBW}" height="10" class="nbt"/><rect x="${NB[0]}" y="${NB[1]}" width="${NBW}" height="10" class="nb c13b" ${anim('c13b', g => `scaleX(${(g.t.N / M.N1).toFixed(4)})`)}/></g>`;
P.cas13 = PASSAGE({ cap: 'Same work, slower shaft', prs: false,
  body: `<line class="ax" x1="${n1(G.q[0] - 8)}" y1="${LE[1]}" x2="${LE[0] + 4}" y2="${LE[1]}"/>${ln('cx1', 'axial', G.q, LE)}${tx('cx1t', 'axial', G.q[0] - 8, LE[1] + 6, 'Cx', ' text-anchor="end"')}
  <line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>${BODY13}
  ${GAUGE({ needle: 'c13n', read: READ })}${STATOR(false)}${NBAR}${SEPL('sep13', ['at the limit'], '', PL)}
  <style>.cas .nb{fill:var(--q-blade);transform-origin:${NB[0]}px 0}.cas .nbt{fill:none;stroke:var(--ink-3);stroke-width:1.5;stroke-dasharray:4 3}.cas .c13ubg *{fill:var(--q-blade)}.cas .sep13 .sep{stroke-dasharray:5 5}${css13}${DONE} .c13r0{animation:c13o 4s linear .6s both}${DONE} .c13r1{animation:c13i 4s linear .6s both}.cas .sep13{opacity:0}${DONE} .sep13{animation:c13i 4s linear .6s both}@keyframes c13o{0%,85%{opacity:1}100%{opacity:0}}@keyframes c13i{0%,85%{opacity:0}100%{opacity:1}}
  @media (prefers-reduced-motion: reduce){${rm13}${DONE} .c13r0{opacity:0}${DONE} .c13r1{opacity:1!important}${DONE} .sep13{opacity:1!important}}</style>`,
  alt: [`The same passage, gauge and stator, with a bar for the shaft speed N1. Answer the question, and the picture shows what happens to the triangles and the gauge when the shaft slows but does the same work.`,
    `The shaft slows to the slowest speed that still does the same work: U shrinks, so the swirl Vθ₂ must grow, W₂ swings round and shrinks faster than W₁, and the gauge needle falls from ${f(T.DH, 2)} to de Haller's rule-of-thumb limit, ${f(M.A.DH_MIN, 2)}: at the limit, where the flow is at risk of separating from the blade.`] });

/* ---- steps 8-12 on a phone (lesson.js picNarrow): the stage under the board and over the captions is short and wide, so
   each step draws only what its line is about, at the same scale and from the same parts, spread sideways: the inlet at
   the front edges (8), the blade and its swirl (9), the two triangles side by side (10-11), the passage with the gauge on
   its left and the stator on its right (12). No label sits on an arrow, a blade, the dots, the gauge or another label. */
const NFS = 17, NFS12 = 26;
const NMO = 500;   // ms: a phone's unroll, short, with no hold; its words keep their final size while the frame lands (player.js morph())
const nstyle = fs => `<style>${unrollCss(`${NMO / 1000}s ${EASE}`, `[dur="${NMO}ms"]`).replace('caszi', 'caszj')}@keyframes caszj{0%,66%{opacity:0}88%,to{opacity:1}}.pic svg.cas.nar text{font-size:${fs}px!important}</style>`;
const NAR = (label, frame4, fs, body, ex = '', mo = 0) => `<svg viewBox="0 0 392 346" data-stage="fan"${mo ? ` data-mo="${mo}"` : ''} class="cas nar${ex}" role="img" aria-label="${label}">${DEFS}${STYLE}${ex ? STYLE12 + CPG : ''}${nstyle(fs)}<rect data-k="frm" x="${frame4[0]}" y="${frame4[1]}" width="${frame4[2]}" height="${frame4[3]}" fill="none"/>${body}</svg>`;
const lab8 = P.cas8.match(/aria-label="([^"]*)"/)[1], lab9 = P.cas9.match(/aria-label="([^"]*)"/)[1], lab10 = P.cas10.match(/aria-label="([^"]*)"/)[1], lab12 = P.cas12.match(/aria-label="([^"]*)"/)[1];
const end = ' text-anchor="end"';
{ const row = [ROW[0], 146, ROW[2], 178], up = [-14, 158, 138, 28], ql = G.q[0] - 10, rx = 212;
  P.cas8n = NAR(lab8, [-58, 128, 400, 198], NFS, `
  <g class="gf"><g class="gfrow">${rect('rowg', row, 'cblg')}</g>${cue({ at: { Cx: 1 } }, 'Cx', rect('upg', up, 'cdg') + `<text x="-22" y="182" data-q="axial"${end}>air</text>`)}
    <text x="-58" y="144" class="cap">Seen from the ground</text></g>${UNROLL.replace(/cunr/g, 'cunrn').replace(/y="[^"]*" width="4000" height="[^"]*"/, `y="${row[1]}" width="4000" height="${row[3]}"`)}
  <g class="bf" data-at="2">${rect('row', row, 'cbl')}${rect('up', up, 'cdb')}${tx('air1', 'rel', -22, 182, 'air', end)}${tx('cap', '', -58, 144, CAP, ' class="cap"')}</g>
  <g data-at="1">${ln('cx1', 'axial', G.q, LE)}${tx('cx1t', 'axial', ql, 210, `Cx ${F(Cx)}`, end)}</g>
  <g data-at="0">${U1}${tx('u1b', 'blade', ql, 240, 'blade', end)}${tx('u1t', 'blade', ql, 262, `U ${F(T.U)}`, end)}${tx('u1d', 'blade', ql, 284, 'm/s ↓', end)}</g>
  <g data-at="2">${ln('w1', 'rel', G.qu, LE)}${arc('b1a', 'rel', LE, 26, 180, 180 - T.b1, 'β₁', [LE[0] - 38, LE[1] + 26])}${tx('w1s', 'rel', 107, 300, 'W₁')}${tx('w1t', 'rel', rx, 226, `W₁ ${F(T.W1)} m/s`)}${tx('w1u', 'rel', rx, 250, `at β₁ ${F(T.b1)}°`)}${tx('mach', 'rel', rx, 280, `relative Mach ${f(T.Mrel, 2)}`)}</g>`, '', NMO); }
{ const y0 = TE[1] - 10, dx = 6;   // step 9: one blade, its speed on the left, the swirl it must leave at its trailing edge
  P.cas9n = NAR(lab9, [-20, y0 - 22, 364, 132], NFS, `<path data-k="b2" class="bl" d="${B0.d}"/>
  <text data-k="cap" x="-20" y="${n1(y0 - 6)}" class="cap">${CAP}</text>
  <g data-k="u1g" transform="rotate(0 ${pt(G.q)})">${ln('u1', 'blade', [G.q[0] + dx, y0 + 4], [G.q[0] + dx, y0 + 4 + T.U * s])}</g>${tx('u1b', 'blade', 84, y0 + 42, 'blade', end)}${tx('u1t', 'blade', 84, y0 + 64, `U ${F(T.U)}`, end)}${tx('u1d', 'blade', 84, y0 + 86, 'm/s ↓', end)}
  ${ASK}`); }
{ const dx = -34, dy = TE[1] - T.Wt * s - LE[1], mv = ([x, y]) => [x + dx, y + dy], q = mv(G.q), le = mv(LE), qu = mv(G.qu), y = G.h[1];   // steps 10-11: the inlet triangle beside the exit's, their U's level
  P.cas10n = NAR(lab10, [-24, y - 26, 380, 148], NFS, `${tx('cap', '', -24, y - 14, CAP, ' class="cap"')}
  <g data-hi="0">${ln('u1', 'blade', q, qu)}${tx('u1t', 'blade', q[0] - 9, (q[1] + qu[1]) / 2 + 6, `U ${F(T.U)}`, end)}</g>
  ${ln('cx1', 'axial', q, le)}${tx('cx1t', 'axial', q[0] - 9, q[1] + 8, 'Cx', end)}${ln('w1', 'rel', qu, le)}${arc('b1a', 'rel', le, 26, 180, 180 - T.b1, '')}${tx('w1t', 'rel', q[0] + 32, qu[1] - 12, 'W₁')}
  <g data-at="1"><line class="ax" x1="${n1(TE[0] - 4)}" y1="${n1(TE[1])}" x2="${n1(G.ex + 14)}" y2="${n1(TE[1])}"/>${ln('w2', 'rel', TE, G.h)}${arc('b2a', 'rel', TE, 24, 0, -T.b2, '')}<text class="q0" data-q="rel" x="${n1(TE[0] + 2)}" y="${n1(TE[1] - 36)}"${end}>β₂?</text><text class="q1" data-q="rel" x="${n1(TE[0] + 14)}" y="${n1(TE[1] - 40)}"${end}>β₂ ${F(T.b2)}°</text>
  ${ln('wt2', 'rel', [G.ex, TE[1]], G.h)}${UBR()}${ln('vt2x', 'swirl', [G.ex, TE[1]], G.k)}
  ${tx('w2t', 'rel', LX, y + 8, 'W₂')}${tx('wt2t', 'rel', LX, y + 40, `Wθ₂ ${F(T.Wt)}`)}${tx('uet', 'blade', LX, y + 72, `U ${F(T.U)}`)}${tx('vt2xt', 'swirl', LX, G.k[1], `Vθ₂ ${F(T.Vt)}`)}</g>`); }
{ const te = BB.te, h = [te[0] + G.h[0] - TE[0], te[1] + G.h[1] - TE[1]], k = [te[0] + G.k[0] - TE[0], te[1] + G.k[1] - TE[1]], gh = along(te, T.b2, T.W1 * s), gc = [-40, 211], L = 262, sl = [LE[0] - 16, LE[1] - 28], sx = 430;
  P.cas12n = NAR(lab12, [-150, 76, 640, 242], NFS12, `<style>${w12(G.qu, LE, te, h)}</style><g class="bf">${rect('row', [ROW12[0], 102, ROW12[2], 206], 'cbl')}${tx('cap', '', -150, 95, CAP, ' class="cap"')}</g>
  <g class="pp" data-at="2"><path data-k="pass" class="pass" d="${PASS}"/><path data-k="pline" class="pline" d="${PASS}"/>${wbar('wbi', WBI, T.b1, pitch * Math.cos(T.b1 * R))}${wbar('wbo', WBO, T.b2 + 180, pitch * Math.cos(T.b2 * R))}${tx('passt', '', L - 48, 284, 'pressure ↑', ' class="prs"')}</g>
  <g data-hi="1">${ln('w1', 'rel', G.qu, LE)}${tx('w1t', 'rel', 98, 264, 'W₁', end)}</g>${tx('mach', 'rel', -150, 313, `relative Mach ${f(T.Mrel, 2)}`)}
  <g data-hi="1">${ln('w2', 'rel', te, h)}${tx('w2t', 'rel', L, h[1] + 24, 'W₂')}</g>
  <g data-at="1">${TA('wm', 'rel', G.qu, LE)}<g class="ghost"><line data-q="rel" class="gh" x1="${n1(te[0])}" y1="${n1(te[1])}" x2="${n1(gh[0])}" y2="${n1(gh[1])}"/>${tx('slow', 'rel', gh[0] + 12, gh[1] + 8, 'slowed')}</g>
    <line class="shk" x1="${n1(SHK[0][0])}" y1="${n1(SHK[0][1])}" x2="${n1(SHK[1][0])}" y2="${n1(SHK[1][1])}"/><line class="lead" x1="${n1(sl[0] + 3)}" y1="${n1(sl[1] - 2)}" x2="${n1(mid(SHK[0], SHK[1])[0])}" y2="${n1(mid(SHK[0], SHK[1])[1])}"/>${tx('shkt', '', sl[0], sl[1], 'shock', end)}</g>
  ${JP.gauge({ at: 3, readAt: 5, limAt: 3, hi: 5, c: gc, r: GR, min: GMIN, max: GMAX, ticks: [0.7, 0.8, 0.9], value: T.DH, limit: M.A.DH_MIN, readPos: [gc[0], gc[1] + 34], readText: `W₂/W₁ = ${f(T.DH, 2)}`, text: ['rule of thumb', `≈ ${f(M.A.DH_MIN, 2)}`], limitX: -150 })}
  <g data-at="3" class="s3"><g class="wif"><path class="sep" d="${SEP}"/><g class="s3w">${tx('sept', '', L - 48, 314, 'tends to separate', ' class="warn"')}</g></g></g>
  <g data-at="4" class="s4">${ln('v2', '', te, k, ' class="v"')}${arc('a2a', '', te, 26, 0, G.a2, '')}${tx('v2t', '', L, k[1] + 8, `V₂ at α₂ ${F(G.a2)}°`)}
    ${[128, 196].map((y, i) => `<path data-k="st${i}" class="bl" d="${blade({ b1: -G.a2, b2: 0 }, sx, y, 40).d}"/>`).join('')}${tx('stt', '', 490, 286, 'stator (OGV)', ' class="cap"' + end)}${tx('stt2', '', 490, 314, 'fixed vanes', ' class="cap"' + end)}</g>`, ' c12'); }
})();

