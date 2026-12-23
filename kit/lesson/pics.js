/* Jet Engine Academy kit · lesson/pics.js  (JetPics)  — the shared lesson pictures library (plan P1b).
   Conductor-owned. A unit's pics/*.js draw their step pictures from these parts; a primitive several units need lives
   here, not copied into a unit (kit/README.md, "Pictures library (JetPics)": what is here, how to ask for a new one).

   Contract for every primitive:
   - It returns an SVG string (an element or a <g> group: compose them into one <svg>, or wrap with JetPics.svg).
   - It takes one options object. Numbers are passed in: this file holds no ESN 011 number (JetRef and the unit's calc
     own them). Cue attributes: o.at / o.hi (data-at / data-hi, the player's voice-synced build and highlight); a
     composite also takes them per part, as an object { part: n }.
   - It draws with the shared classes of PICSTYLE (.k ink-2 labels and outlines, .n the neutral ink, .a the accent: only
     what the voice is on now), the quantity colours by data-q (blade, swirl, axial, rel: --q-* tokens) and the shared
     arrowhead (ARROWM / ARROW, marker id o.marker, default 'jpah'). No colour literal lives here: colours are tokens,
     and every temperature fill comes from JetTemp (kit/ui/temp.js, DESIGN.md §3) at call time.
   - No DOM at load or at call: it runs in node vm contexts (docs/lessons/check.mjs, the voice tools, the unit tests).

   The revealed label (q1), a contract with the player (kit/lesson/player.js, "The answer reward"):
     an element with class REVEAL ('q1') inside a picture is hidden until the step's question is answered, then shows
     (swelling in, unless reduced motion); an element with class ASKED ('q0') shows until then and goes. The picture's
     root carries a scope class and its <style> holds revealCss(scope). The trigger is the player's selector ANSWERED
     ('.pic:has(~ .ask .go:not([hidden]))': the ask's Continue shows). revealed(svg) / asked(svg) wrap a part.
     A picture whose label would give the answer away also sets data-label-done on its <svg> (player.js picAlt).

   Load: <script src="../../../../kit/ui/temp.js"></script> (only for thermometer) then
         <script src="../../../../kit/lesson/pics.js"></script>, before the unit's pics/*.js. Node: kit/lesson/paths.mjs
         unitScripts() loads both in that order. window.JetPics (browser, vm), module.exports (node require).

   API (each returns an SVG string unless it says otherwise):
     AHEAD, ASTROKE, ARROWM(id, head), ARROW(id, head), PICSTYLE, PARTSTYLE   the shared arrowhead and picture style
     REVEAL, ASKED, ANSWERED, revealed(h), asked(h), revealCss(scope, name)   the q1 contract
     r1(v), f1(v)            rounding: +v.toFixed(1) (a number), (+v).toFixed(1) (a string)
     cue(h, o)               wrap h in <g class data-at data-hi> (h itself when o has none)
     vec(p1, p2, o)          a vector: a line with the arrowhead (o.k data-k, o.q data-q, o.cls, o.marker, o.ex)
     label(x, y, text, o)    a text (o.k, o.q, o.anchor, o.cls, o.ex)
     angle(v, r, a0, a1, o)  an angle arc at v from a0 to a1 (degrees, screen) and its label (o.label, o.lp)
     triGeom(o)              velocity-triangle geometry (plain data, not SVG): { q, qu, ex, h, k, a2 }
     triangle(o)             a velocity triangle pair: inlet Cx, U, W1 and (o.exit) W2, Wθ2, Vθ2, V2
     gauge(o)                a de Haller-style half-circle gauge: track, ticks, needle, limit zone and tick, readout
     counter(o), counterProps(prefix), counterCss(o)   a number that counts up in CSS (HTML in a foreignObject)
     spin(dur, h, cls), fanBlades(o), fan(o)           the fan from the front: casing, turning blades, hub
     lerp(tab, x), polyline(pts), side(ax), duct(o)    a side view cut along the axis: walls from (x, radius) tables
     metal(v), ENGINE, engineCut(o)                    ESN 011 cut open from the side, lit and shaded (the opening pictures)
     streams(o)              an engine side view: inlet, bypass and core jets, speed arrows to one scale
     cvBox(o)                a control volume: dashed box, labelled in/out arrows, work and heat arrows
     nozzleExit(o)           a nozzle's exit plane: exit pressure against ambient pressure, arrows to one scale
     thermometer(o)          a JetTemp thermometer: fill JetTemp.css(T), the JetTemp scale beside it, ticks, value
     svg(body, o)            a whole picture: <svg> with the arrowhead, PICSTYLE and PARTSTYLE */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetPics = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
'use strict';
const PI = Math.PI, RAD = PI / 180;
const r1 = v => +v.toFixed(1), f1 = v => (+v).toFixed(1);
const pt = ([x, y]) => `${r1(x)} ${r1(y)}`;
const attr = (n, v) => v == null || v === '' ? '' : ` ${n}="${v}"`;
const cues = o => attr('data-at', o.at) + attr('data-hi', o.hi);
/* a part's cue: o.at / o.hi a number (the whole) or an object { part: n } (per part) */
const partCue = (o, part) => ({ at: o.at != null && typeof o.at === 'object' ? o.at[part] : undefined, hi: o.hi != null && typeof o.hi === 'object' ? o.hi[part] : undefined });
const wholeCue = o => ({ at: typeof o.at === 'object' ? undefined : o.at, hi: typeof o.hi === 'object' ? undefined : o.hi });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/* ---- the shared arrowhead and picture style (from m1 pics/common.js) ----
   One arrow for every picture: the marker is AHEAD × the line's stroke (markerUnits strokeWidth), every vector is drawn
   at ASTROKE, so every arrowhead is AHEAD × ASTROKE = 18 px of the picture. ARROW(id) is the whole <defs>; ARROWM(id)
   the bare marker, for a picture that has its own <defs>. */
const AHEAD = 6, ASTROKE = 3;
const ARROWM = (id, head = AHEAD) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="${head}" markerHeight="${head}" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>`;
const ARROW = (id, head) => `<defs>${ARROWM(id, head)}</defs>`;
/* Classes: .k label ink-2, .n neutral ink (a quantity that is not 'now': torque, power), .a the accent: only what the
   voice is on now; .case a casing, .hub a hub, .air the air's dots, .ax a dashed axis line */
const PICSTYLE = `text{font:18px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round}.k{fill:var(--tri-2,var(--ink-2))}line.k,path.k,circle.k{stroke:var(--tri-2,var(--ink-2));fill:none}.a{stroke:var(--accent);fill:var(--tri-a,var(--accent-text))}.n{stroke:var(--tri-1,var(--ink));fill:var(--tri-1,var(--ink))}path.a,line.a,path.n,line.n{fill:none}text.a,text.k,text.n{stroke:var(--stage,var(--surface))}.case{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:3}.hub{fill:var(--stage,var(--surface));stroke:var(--tri-2,var(--ink-2));stroke-width:2}.air{fill:var(--accent);opacity:.6}.ax{stroke:var(--tri-l,var(--line));stroke-dasharray:4 5;stroke-width:1.5}`;
/* the style of the parts beyond m1's PICSTYLE (svg() carries both; a picture with its own <style> adds what it uses):
   data-q quantity colours (--q-* tokens) on lines, paths, text and dots; angle arcs; the fan's blades; the gauge */
const PARTSTYLE = `[data-q=blade]{--q:var(--q-blade)}[data-q=swirl]{--q:var(--q-swirl)}[data-q=axial]{--q:var(--q-axial)}[data-q=rel]{--q:var(--q-rel)}:is(line,path)[data-q],[data-q] :is(line,path){stroke:var(--q);fill:none}:is(text,tspan)[data-q],[data-q] :is(text,tspan){fill:var(--q)}circle[data-q]{fill:var(--q)}.jp-tri line{stroke-width:3}.arc{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2}.arc[data-q]{stroke:var(--q)}.bl path{fill:var(--tri-3,var(--ink-3));fill-opacity:.4;stroke:var(--tri-2,var(--ink-2));stroke-opacity:.55;stroke-width:1.5;stroke-linejoin:round;vector-effect:non-scaling-stroke}`;

/* ---- the revealed label (q1): see the contract above ---- */
const REVEAL = 'q1', ASKED = 'q0', ANSWERED = '.pic:has(~ .ask .go:not([hidden]))';
const revealed = h => `<g class="${REVEAL}">${h}</g>`;
const asked = h => `<g class="${ASKED}">${h}</g>`;
/* the CSS a picture's <style> carries for the contract, scoped to its root class (scope, e.g. '.cas'); name: the swell's
   keyframes (unique per picture family) */
const revealCss = (scope, name = 'jpswell') => { const DONE = `${ANSWERED} ${scope}`;
  return `${scope} .${REVEAL}{display:none}${DONE} .${ASKED}{display:none}${DONE} .${REVEAL}{display:inline}
@media (prefers-reduced-motion:no-preference){${DONE} .${REVEAL}{animation:${name} .9s cubic-bezier(.3,1.6,.5,1) both;transform-box:fill-box;transform-origin:0 50%}}
@keyframes ${name}{0%{opacity:0;transform:scale(.4)}60%{opacity:1;transform:scale(1.25)}100%{transform:scale(1)}}`; };

/* ---- cue and the drawing parts (from m1 pics/fan.js cue, pics/cascade.js ln, tx, arc) ---- */
const cue = (h, o = {}) => o.at == null && o.hi == null && !o.cls ? h : `<g${attr('class', o.cls)}${cues(o)}>${h}</g>`;
const vec = (p1, p2, o = {}) => `<line${attr('data-k', o.k)}${attr('data-q', o.q)}${attr('class', o.cls)}${cues(o)} x1="${r1(p1[0])}" y1="${r1(p1[1])}" x2="${r1(p2[0])}" y2="${r1(p2[1])}" marker-end="url(#${o.marker || 'jpah'})"${o.ex || ''}/>`;
const label = (x, y, text, o = {}) => `<text${attr('data-k', o.k)}${attr('data-q', o.q)}${cues(o)} x="${r1(x)}" y="${r1(y)}"${attr('text-anchor', o.anchor)}${attr('class', o.cls)}${o.ex || ''}>${text}</text>`;
/* an angle arc at the vertex v, radius r, from the direction a0 to a1 (degrees, screen: 0 = right, 90 = down), and its
   label (o.label) at the arc's middle, or at o.lp when the middle is too tight. Keyed o.k (the label o.k + 't') */
const angle = (v, r, a0, a1, o = {}) => { const p = (a, rr = r) => [v[0] + rr * Math.cos(a * RAD), v[1] + rr * Math.sin(a * RAD)], m = o.lp || p((a0 + a1) / 2, r + 13);
  return `<path${attr('data-k', o.k)}${attr('data-q', o.q)}${cues(o)} class="arc" d="M${pt(p(a0))}A${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${pt(p(a1))}"/>${label(m[0], m[1] + 6, o.label == null ? '' : o.label, { k: o.k ? o.k + 't' : undefined, q: o.q, ex: ' text-anchor="middle"' })}`; };

/* ---- the velocity triangles (from m1 pics/cascade.js tri) ----
   Axial to the right, the blade moving down the page; s px per m/s. Inlet on the leading edge le: Cx along the axis
   into le, U down from its tail q to qu, W₁ from qu up into le (U + W₁ = V₁ = Cx, no inlet swirl). Exit on the trailing
   edge te: W₂ leaves te to h; from h, U runs down to k, split by the axis line into Wθ₂ (above) and Vθ₂ (below);
   V₂ = W₂ + U, from te to k at α₂ (a2, degrees). */
const triGeom = o => { const LE = o.le, TE = o.te || o.le, Cx = o.Cx, s = o.s;
  const q = [LE[0] - Cx * s, LE[1]], qu = [q[0], LE[1] + o.U * s], ex = TE[0] + Cx * s;
  return { q, qu, ex, h: [ex, TE[1] - o.Wt * s], k: [ex, TE[1] + o.Vt * s], a2: Math.atan(o.Vt / Cx) / RAD }; };
/* o: Cx, U (m/s), and for o.exit Vt (Vθ₂); le, te ([x, y]; te default le + [chord, 0]); s (px per m/s, default fits U
   into 120 px); o.text { Cx, U, W1, W2, Wt, Vt, V2 }: the labels (default the symbols); o.at / o.hi per part
   { Cx, U, W1, W2, Wt, Vt, V2 } or whole. Wt = U − Vt, W1 and W2 follow. */
const triangle = (o = {}) => {
  const U = o.U, Cx = o.Cx, Vt = o.Vt || 0, Wt = U - Vt, s = o.s || 120 / Math.max(U, Cx), le = o.le || [Cx * s + 40, (o.exit ? Wt * s : 0) + 30], te = o.te || [le[0] + (o.chord || 60), le[1]];
  const G = triGeom({ le, te, Cx, s, U, Vt, Wt }), mk = o.marker || 'jpah', T = Object.assign({ Cx: 'Cx', U: 'U', W1: 'W₁', W2: 'W₂', Wt: 'Wθ₂', Vt: 'Vθ₂', V2: 'V₂' }, o.text || {});
  const P = (k, h) => cue(h, partCue(o, k));
  const b1 = Math.atan(U / Cx) / RAD, b2 = Math.atan(Wt / Cx) / RAD;
  const inlet = `<line class="ax" x1="${r1(G.q[0] - 8)}" y1="${r1(le[1])}" x2="${r1(le[0] + 4)}" y2="${r1(le[1])}"/>`
    + P('Cx', vec(G.q, le, { q: 'axial', marker: mk, ex: ` stroke-width="${ASTROKE}"` }) + label(G.q[0] - 8, le[1] - 8, T.Cx, { q: 'axial', anchor: 'end' }))
    + P('U', vec(G.q, G.qu, { q: 'blade', marker: mk, ex: ` stroke-width="${ASTROKE}"` }) + label(G.q[0] - 8, (le[1] + G.qu[1]) / 2 + 6, T.U, { q: 'blade', anchor: 'end' }))
    + P('W1', vec(G.qu, le, { q: 'rel', marker: mk, ex: ` stroke-width="${ASTROKE}"` }) + angle(le, 26, 180, 180 - b1, { q: 'rel', label: 'β₁' }) + label(G.qu[0] + 10, G.qu[1] + 22, T.W1, { q: 'rel' }));
  const exit = !o.exit ? '' : `<line class="ax" x1="${r1(te[0] - 4)}" y1="${r1(te[1])}" x2="${r1(G.ex + 14)}" y2="${r1(te[1])}"/>`
    + P('W2', vec(te, G.h, { q: 'rel', marker: mk, ex: ` stroke-width="${ASTROKE}"` }) + angle(te, 24, 0, -b2, { q: 'rel', label: 'β₂', lp: [te[0] + 34, te[1] - 10] }) + label(G.ex + 12, G.h[1] + 6, T.W2, { q: 'rel' }))
    + P('Wt', vec([G.ex, te[1]], G.h, { q: 'rel', marker: mk, ex: ` stroke-width="${ASTROKE}"` }) + label(G.ex + 12, (te[1] + G.h[1]) / 2 + 6, T.Wt, { q: 'rel' }))
    + P('Vt', vec([G.ex, te[1]], G.k, { q: 'swirl', marker: mk, ex: ` stroke-width="${ASTROKE}"` }) + label(G.ex + 12, G.k[1] + 6, T.Vt, { q: 'swirl' }))
    + P('V2', vec(te, G.k, { cls: 'n', marker: mk, ex: ` stroke-width="${ASTROKE}"` }) + angle(te, 26, 0, G.a2, { label: '' }) + label(te[0] + 6, G.k[1] + 26, T.V2, { cls: 'n' }));
  return cue(`<g class="jp-tri">${inlet}${exit}</g>`, wholeCue(o));
};

/* ---- the gauge (from m1 pics/cascade.js GAUGE) ----
   A half circle from o.min (left) to o.max (right), centre o.c, radius o.r: the track, ticks at o.ticks, the max's
   label, the needle at o.value, a hub; the zone below o.limit and the limit's tick, in the warning classes; the
   readout under the hub. o.text: the limit's words (lines, at x o.limitX, above the limit tick); o.read: a readout of
   your own (else o.readText at o.readPos, data-at o.readAt); o.needle: a class for the needle's inner group (to animate
   it); o.at / o.hi on the gauge, o.limAt on the limit (o.hi too). o.keys: the data-k of needle, zone, lim, text[], read.
   Classes: gtrack gtick gneedle ghub gzone glim lim cap rd (the picture's style sets them; gaugeCss is a default). */
const gauge = (o = {}) => {
  const GC = o.c || [60, 60], GR = o.r || 48, min = o.min == null ? .6 : o.min, max = o.max == null ? 1 : o.max, lim = o.limit;
  const K = Object.assign({ needle: 'needle', zone: 'gzone', lim: 'glim', text: ['glimt', 'glimv'], read: 'gread' }, o.keys || {});
  const gA = r => 180 + (r - min) / (max - min) * 180, gP = (r, rr) => [GC[0] + rr * Math.cos(gA(r) * RAD), GC[1] + rr * Math.sin(gA(r) * RAD)];
  const ticks = o.ticks || [.25, .5, .75].map(t => min + (max - min) * t);
  const GREAD = o.readPos || [GC[0], GC[1] + 34], GLT = gP(lim == null ? min : lim, GR + 8), lines = o.text || [];
  const xy = (a, b, p) => `${a}="${r1(p[0])}" ${b}="${r1(p[1])}"`;
  const readText = o.readText == null ? (o.value == null ? '' : o.value.toFixed(2)) : o.readText;
  const limit = lim == null ? '' : `
  <g${attr('data-at', o.limAt)}${attr('data-hi', o.hi)}><path data-k="${K.zone}" class="gzone" d="M${pt(gP(min, GR))}A${GR} ${GR} 0 0 1 ${pt(gP(lim, GR))}"/><line data-k="${K.lim}" class="glim" ${xy('x1', 'y1', gP(lim, GR - 12))} ${xy('x2', 'y2', GLT)}/>
  ${lines.map((t, i) => label(o.limitX == null ? 4 : o.limitX, r1(GLT[1] - (14 + 24 * (lines.length - 1 - i))), t, { k: K.text[i], ex: ' class="lim"' })).join('')}</g>`;
  return `<g${cues(o)}><path class="gtrack" d="M${pt(gP(min, GR))}A${GR} ${GR} 0 0 1 ${pt(gP(max, GR))}"/>
  ${ticks.map(r => `<line class="gtick" ${xy('x1', 'y1', gP(r, GR - 6))} ${xy('x2', 'y2', gP(r, GR + 4))}/>`).join('')}
  <text x="${r1(gP(max, GR)[0] + 8)}" y="${GC[1] - 4}" class="cap">${o.maxLabel == null ? max : o.maxLabel}</text>
  <g data-k="${K.needle}" transform="rotate(${r1(gA(o.value == null ? min : o.value))} ${GC[0]} ${GC[1]})"><g class="${o.needle || ''}" style="transform-origin:${GC[0]}px ${GC[1]}px"><line class="gneedle" x1="${GC[0]}" y1="${GC[1]}" x2="${GC[0] + GR - 4}" y2="${GC[1]}"/></g></g><circle cx="${GC[0]}" cy="${GC[1]}" r="4" class="ghub"/>
  ${o.read || `<g class="rd"${attr('data-at', o.readAt)}>${label(GREAD[0], GREAD[1], readText, { k: K.read, ex: ' text-anchor="middle"' })}</g>`}</g>${limit}`;
};
/* the gauge's angle for a value (degrees, screen), for a picture that animates the needle */
const gaugeAngle = (v, o = {}) => { const min = o.min == null ? .6 : o.min, max = o.max == null ? 1 : o.max; return 180 + (v - min) / (max - min) * 180; };
/* a default style for the gauge classes, scoped (the limit in --jp-warn, which a picture sets; there is no warning
   token in the kit: DESIGN.md §1) */
const gaugeCss = scope => `${scope} .gtrack{fill:none;stroke:var(--ink-3);stroke-width:6}${scope} .gtick{stroke:var(--ink-3);stroke-width:2}${scope} .gneedle{stroke:var(--ink);stroke-width:3.5;stroke-linecap:round}${scope} .ghub{fill:var(--ink)}${scope} .gzone{fill:none;stroke:var(--jp-warn,var(--ink-2));stroke-width:6;opacity:.5}${scope} .glim{stroke:var(--jp-warn,var(--ink-2));stroke-width:4}${scope} text.lim{fill:var(--jp-warn,var(--ink-2))}${scope} .cap,${scope} .rd text{fill:var(--ink-2)}`;

/* ---- the counter (from m1 pics/hook.js) ----
   A number that counts up from 0 to its value in CSS (a registered integer property and CSS counters, in HTML inside
   a foreignObject), on the player's .at (its sentence starts). Its resting value is o.text, the page's own formatting
   of o.value to o.decimals (0, 1 or 2): when the count cannot spell o.text exactly (a thousands separator, say), the
   still o.fallback (default a <text>) is drawn instead. o.prefix names its class (prefix + 'mw'), properties and
   keyframes; the picture's <style> carries counterProps(prefix) and counterCss(o). */
const counter = (o = {}) => {
  const p = o.prefix || 'jpc', d = o.decimals == null ? 1 : o.decimals, S = 10 ** d, N = Math.round(o.value * S);
  const spelt = d === 0 ? `${N}` : `${Math.floor(N / S)}.${String(N % S).padStart(d, '0')}`;
  const h = spelt === String(o.text) ? `<foreignObject x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"><div xmlns="http://www.w3.org/1999/xhtml" class="${p}mw" style="--${p}to:${N}"></div></foreignObject>`
    : (o.fallback || `<text x="${r1(o.x + o.w)}" y="${r1(o.y + o.h - 6)}" text-anchor="end" class="n">${esc(o.text)}${o.unit ? ' ' + o.unit : ''}</text>`);
  return cue(h, o);
};
const counterProps = (prefix = 'jpc') => ['n', 'i', 'd'].map(c => `@property --${prefix}${c}{syntax:'&lt;integer>';inherits:false;initial-value:0}`).join('');
const counterCss = (o = {}) => {
  const p = o.prefix || 'jpc', d = o.decimals == null ? 1 : o.decimals, S = 10 ** d, unit = o.unit ? ` "\\a0${o.unit}"` : '';
  const head = `.${p}mw{font:${o.font || '600 38px/44px var(--f-mono,var(--f-ui))'};color:${o.color || 'var(--tri-1,var(--ink))'};text-align:${o.align || 'right'};white-space:nowrap;--${p}n:var(--${p}to);`
    + (d === 0 ? `counter-reset:${p}n var(--${p}n)}` : `--${p}i:calc((var(--${p}n) - ${S / 2}) / ${S});--${p}d:calc(var(--${p}n) - var(--${p}i) * ${S});counter-reset:${p}i var(--${p}i) ${p}d var(--${p}d)}`);
  const after = `.${p}mw::after{content:${d === 0 ? `counter(${p}n)` : `counter(${p}i) "." counter(${p}d${d === 2 ? ', decimal-leading-zero' : ''})`}${unit}}`;
  return `${head}${o.sep || ''}${after}.at .${p}mw{animation:${p}count ${o.dur || '2.4s'} cubic-bezier(.2,.75,.3,1) ${o.delay || '.25s'} backwards}@keyframes ${p}count{from{--${p}n:0}}`;
};

/* ---- the fan from the front (from m1 pics/fan.js BLADES, spin, CORE) ----
   Wide-chord blades seen from the front, each a broad blade, not a stick (a stick reads as a pinwheel): the leading edge
   runs from the hub and sweeps forward, clockwise, to the tip; the trailing edge follows a chord's width behind. At the
   tip a blade covers about three quarters of the gap to the next, so the disc reads as a fan face. */
const spin = (dur, h, cls = '') => `<g${cls ? ` class="${cls}"` : ''}><animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="${f1(dur)}s" repeatCount="indefinite"/>${h}</g>`;
const fanBlades = (o = {}) => { const R = o.r, RH = o.rh, n = o.n || 18;
  return Array.from({ length: n }, (_, i) => { const a = i * 2 * PI / n, S = (r, b) => `${f1(r * Math.cos(b))} ${f1(-r * Math.sin(b))}`, m = (RH + R) / 2;
    return `<path d="M${S(RH, a)}Q${S(m, a - .10)} ${S(R - 2, a - .30)}L${S(R - 2, a - .04)}Q${S(m, a + .14)} ${S(RH, a + .17)}Z"/>`; }).join(''); };
/* o: x, y (centre), s (scale), r (tip radius), rh (hub radius), n (blades), turn (s per turn, clockwise; 0: still),
   inner (drawn between the blades and the hub: the air), keyT / keyS (data-k of the move and scale groups, for morphs).
   Classes: case (the casing ring), bl (the blades' group), hub. */
const fan = (o = {}) => { const R = o.r, blades = fanBlades(o);
  const h = `<g${attr('data-k', o.keyT)} transform="translate(${o.x || 0} ${o.y || 0})"><g${attr('data-k', o.keyS)} transform="scale(${o.s == null ? 1 : o.s})">
  <circle r="${R + 4}" class="case" vector-effect="non-scaling-stroke"/>${o.turn ? spin(o.turn, blades, 'bl') : `<g class="bl">${blades}</g>`}
  ${o.inner || ''}
  <circle r="${f1(o.rh)}" class="hub" vector-effect="non-scaling-stroke"/></g></g>`;
  return cue(h, o); };

/* ---- the side view and the duct (from m1 pics/hook.js) ----
   A machine cut along its axis, drawn from tables of (axial x, radius r) points: side(ax) maps them to the page about
   the axis line y = ax (s = 1 the top half, −1 the bottom, mirrored); lerp reads a wall's radius at any x. */
const lerp = (tab, x) => { for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const [x0, y0] = tab[i - 1], [x1, y1] = tab[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return tab[tab.length - 1][1]; };
const polyline = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r1(x)} ${r1(y)}`).join('');
const side = ax => { const P = (s, x, r) => `${r1(x)} ${r1(ax - s * r)}`;
  const D = (s, ...a) => a.map(v => typeof v === 'string' ? v : P(s, v[0], v[1])).join(' ');
  return { pt: P, D, both: (...a) => [1, -1].map(s => D(s, ...a)).join('') }; };
/* a flow path's walls: o.ax (the axis line's y), o.outer and o.inner ([[x, r], ...]), both halves (o.half: top only);
   o.fill: the annulus between them as a band (class o.bandCls, default 'air'); the walls in class o.cls (default case) */
const duct = (o = {}) => { const S = side(o.ax), halves = o.half ? [1] : [1, -1];
  const wall = tab => halves.map(s => S.D(s, 'M', ...tab.flatMap((p, i) => i ? ['L', p] : [p]))).join(' ');
  const band = !o.fill ? '' : `<path d="${halves.map(s => S.D(s, 'M', ...o.outer.flatMap((p, i) => i ? ['L', p] : [p]), ...[...o.inner].reverse().flatMap(p => ['L', p]), 'Z')).join(' ')}" class="${o.bandCls || 'air'}"/>`;
  return cue(`<g class="jp-duct">${band}<path d="${[o.outer, o.inner].filter(Boolean).map(wall).join(' ')}" class="${o.cls || 'case'}"/></g>`, o); };

/* ---- new primitives (plan P1b) ---- */
const arrow = (p1, p2, o) => vec(p1, p2, { cls: o.cls || 'n', marker: o.marker, ex: ` stroke-width="${ASTROKE}"` });
/* ---- ESN 011 cut open from the side (c1's and m1's opening pictures; owner-approved 2026-12-22) ----
   A high-bypass turbofan along its axis, flying left: nacelle, spinner, fan, booster, compressor, combustor, turbines, outlet
   guide vanes, core cowl and plug, lit from the upper left. A drawing, not to scale. Fan face at x = 0, the axis at y = 0, the
   fan's tip at radius 80; place it with a transform. ENGINE: its walls as (x, radius) tables, for a unit that runs air through it.
   engineCut(o): o.p the unit's id and class prefix (required: two units can share a page), o.spin the time a blade takes to move
   one blade pitch, o.tint a colour over the fan. Returns { defs, wall, core, front, css }: draw wall, core, front in that order, with
   the air between them. Parts a unit may point at: .bl the fan's near-side blades, .<p>lp the low-pressure turbine's rotor rows.
   The near side turns down the page and each blade's front edge is its lower one, so the fan pushes the air back.
   metal(v): the shared metal grey, v % of the stage's ink over the stage. */
const metal = v => `color-mix(in srgb,var(--tri-1,var(--ink)) ${v}%,var(--stage,var(--surface)))`;
const ENGINE = {
  Ro: [[34, 41], [44, 40], [80, 33], [88, 31], [140, 27], [146, 31], [170, 31], [175, 29], [186, 29], [222, 39], [242, 31]],   // core gas path, outer wall
  Ri: [[34, 27], [80, 25], [88, 22], [140, 21.5], [146, 20], [170, 20], [186, 21], [222, 23], [242, 19]],   // inner wall
  Rc: [[34, 42], [50, 49], [80, 54.5], [115, 56], [150, 54], [172, 51], [242, 32]],   // the core cowl's outside
  Rn: [[-30, 75], [0, 81], [60, 81], [130, 80.5], [170, 78]],   // the duct's outer wall
  OGV: 112   // the outlet guide vanes
};
const engineCut = (o = {}) => {
  const { p, spin = '.5s', tint = '' } = o, { Ro, Ri, Rc, OGV } = ENGINE;
  if (!p) throw new Error('JetPics.engineCut needs o.p, the unit\'s id prefix');
  const both = f => f(-1) + f(1), u = k => `url(#${p}${k})`, P = (s, x, r) => `${r1(x)} ${r1(s * r)}`, path = (d, a) => `<path d="${d}" ${a}/>`;
  const pts = (s, t) => t.map(([x, r]) => 'L' + P(s, x, r)).join('');
  const cyl = (id, r) => `<linearGradient id="${p}${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${-r}" y2="${r}"><stop offset="0" stop-color="${metal(45)}"/><stop offset=".25" stop-color="${metal(95)}"/><stop offset=".55" stop-color="${metal(58)}"/><stop offset="1" stop-color="${metal(16)}"/></linearGradient>`;
  const v = (id, y1, y2, ...c) => `<linearGradient id="${p}${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y1}" y2="${y2}">${c.map((k, i) => `<stop offset="${r1(i / (c.length - 1) * 100) / 100}" stop-color="${k}"/>`).join('')}</linearGradient>`;
  const defs = cyl('hb', 26) + cyl('sp', 25) + v('nt', -97, -76, metal(95), metal(69), metal(30)) + v('nb', 76, 97, metal(58), metal(37), metal(16))
    + v('ct', -56, -28, metal(82), metal(45), metal(23)) + v('cb', 28, 56, metal(45), metal(30), metal(14)) + v('wl', -81, 81, metal(3), metal(10), metal(16), metal(7))
    + `<linearGradient id="${p}bl" x1="0" x2="1"><stop offset="0" stop-color="${metal(100)}"/><stop offset=".1" stop-color="${metal(73)}"/><stop offset=".45" stop-color="${metal(45)}"/><stop offset="1" stop-color="${metal(16)}"/></linearGradient>`
    + `<linearGradient id="${p}fs" x1="0" x2="0" y1="0" y2="1"><stop offset=".45" stop-color="${metal(0)}" stop-opacity="0"/><stop offset="1" stop-color="${metal(0)}" stop-opacity=".6"/></linearGradient>`
    + `<radialGradient id="${p}fl"><stop offset="0" stop-color="var(--temp-6)"/><stop offset=".45" stop-color="var(--temp-5)"/><stop offset="1" stop-color="var(--temp-4)"/></radialGradient><radialGradient id="${p}gw"><stop offset="0" stop-color="var(--temp-4)" stop-opacity=".55"/><stop offset="1" stop-color="var(--temp-4)" stop-opacity="0"/></radialGradient>`;
  /* the far wall of the duct, seen through the cut, with its panel seams */
  const wall = path(`M-56-77L-30-75L0-81L130-80.5L170-78V78L130 80.5L0 81L-30 75L-56 77Q-64 0-56-77Z`, `fill="${u('wl')}"`) + `<path d="M-30-75V75M46-81V81M138-80V80" stroke="${metal(30)}" stroke-width=".8" opacity=".6"/>`;
  /* the core: rotor drum and plug, gas path, blade rows, combustor, cowl */
  const drum = path(`M20-26L34-27${pts(-1, Ri.slice(1))}Q262-12 288 0Q262 12 242 19${pts(1, Ri.slice(1, -1).reverse())}L34 27L20 26Z`, `fill="${u('hb')}"`) + `<path d="M80-25V25M144-20V20M188-21V21M242-19V19" stroke="${metal(8)}" stroke-width="1" opacity=".55"/>`;
  const gas = both(s => path(`M${P(s, 34, 41)}${pts(s, Ro.slice(1))}${pts(s, [...Ri].reverse())}Z`, `fill="${metal(3)}"`));
  const row = (x, w, f, c) => `<path${c ? ` class="${c}"` : ''} d="${both(s => `M${P(s, x, lerp(Ri, x))}L${P(s, x + .6, lerp(Ro, x))}L${P(s, x + w, lerp(Ro, x + w))}L${P(s, x + w - .6, lerp(Ri, x + w))}Z`)}" fill="${f}"/>`;
  const rows = [42, 50, 58, 66, 74].map((x, i) => row(x, 4.5, i % 2 ? metal(37) : metal(82))).join('') + [90, 96, 102, 108, 114, 120, 126, 132].map((x, i) => row(x, 3.6, i % 2 ? metal(37) : metal(82))).join('')
    + row(173, 4, metal(58)) + row(180, 5, 'var(--temp-4)') + [191, 198, 205, 212, 219].map((x, i) => row(x, 4.5, i % 2 ? metal(58) : 'var(--temp-3)', i % 2 ? '' : p + 'lp')).join('');
  const comb = both(s => `<ellipse cx="157" cy="${s * 25.5}" rx="26" ry="17" fill="${u('gw')}"/><rect x="146" y="${s * 25.5 - 5}" width="24" height="10" rx="5" fill="${metal(16)}" stroke="${metal(73)}" stroke-width=".9"/><ellipse cx="159" cy="${s * 25.5}" rx="9" ry="3.4" fill="${u('fl')}"/>`);
  const cowl = both(s => { const d = `M${P(s, 34, 41.5)}Q${P(s, 52, 55)} ${P(s, 110, 56)}Q${P(s, 170, 55)} ${P(s, 242, 32)}${pts(s, [...Ro].reverse())}Z`;
    return path(d, `fill="${u(s < 0 ? 'ct' : 'cb')}" stroke="${metal(8)}" stroke-width=".6"`) + path(`M${P(s, 62, 46)}Q${P(s, 90, 51)} ${P(s, 130, 50)}Q${P(s, 170, 48)} ${P(s, 212, 41)}L${P(s, 184, 34)}L${P(s, 96, 36)}Z`, `fill="${metal(8)}" opacity=".5"`); });
  const ogv = both(s => path(`M${P(s, OGV, lerp(Rc, OGV) - .5)}L${P(s, OGV - 3, 80.8)}L${P(s, OGV + 6, 80.8)}L${P(s, OGV + 11, lerp(Rc, OGV + 11) - .5)}Z`, `fill="${s < 0 ? metal(73) : metal(45)}"`) + `<path d="M${P(s, OGV + 1.5, 56)}L${P(s, OGV - 1.5, 80)}" stroke="${metal(95)}" stroke-width="1" opacity=".7"/>`);
  /* the fan: 18 wide-chord blades in true projection (10 on the near side), each turning one blade pitch per loop. The near side
     moves down, so each blade's leading edge (left) is its lower edge: it scoops the air backwards */
  const at = a => { const s = Math.max(0, Math.sin(a * Math.PI / 180));   // past the rim a blade fades out flat: it never leans the other way
    return [r1(-Math.atan(.95 * s) * 180 / Math.PI), +Math.cos(a * Math.PI / 180).toFixed(3)]; };
  /* a blade that turns past the axis changes the sign of its height. At a height of exactly 0 Chromium leaves out the whole fan, or the
     engine, for a frame or two, so such a blade gets its own keyframes: it keeps to its path, stops FLAT short of 0 and jumps across */
  const FLAT = .02, turns = [], blades = [-1, 9, 0, 8, 1, 7, 2, 6, 3, 5, 4].map(i => { const [a, b] = at(i * 20), [c, d] = at(i * 20 + 20), z = b * d < 0;
    if (z) { const s = Math.sign(b), k = h => (b - h) / (b - d), key = (t, h, ex = '') => `${+(100 * t).toFixed(2)}%{transform:skewY(${r1(lerp([[0, a], [1, c]], t))}deg) scaleY(${h})${ex}}`;
      turns.push(`.${p}b:where([data-turn="${i}"]){animation-name:${p}b${i}}@keyframes ${p}b${i}{${key(0, b)}${key(k(s * FLAT), s * FLAT, ';animation-timing-function:step-end')}${key(k(0), -s * FLAT, ';animation-timing-function:step-end')}${key(k(-s * FLAT), -s * FLAT)}${key(1, d)}}`); }
    return `<use href="#${p}bd" class="${p}b"${z ? ` data-turn="${i}"` : ''} style="--a:${a}deg;--b:${b};--c:${c}deg;--d:${d}${i < 0 ? ';--e:0' : i > 8 ? ';--f:0' : ''}"/>`; }).join('');
  const sil = 'M4-25Q-1-52 5-80.5H26Q30-52 29-25V25Q30 52 26 80.5H5Q-1 52 4 25Z';
  const fan = `${path('M3-25H32V25H3Z', `fill="${u('hb')}"`)}<path d="M3-25H32V25H3Z" fill="${metal(0)}" opacity=".45"/><g class="bl" transform="translate(15 0)">${blades}</g>${tint ? path(sil, `fill="${tint}" opacity=".3"`) : ''}${path(sil, `fill="${u('fs')}"`)}`;
  const spinner = path('M-31 0Q-27-19 5-25V25Q-27 19-31 0Z', `fill="${u('sp')}"`) + path('M-22-5Q-12-15-3-9', `fill="none" stroke="${metal(100)}" stroke-width="1.5" stroke-linecap="round" opacity=".7"`);
  /* the nacelle's cut section: skin, hollow, fan case, polished lip */
  const nac = both(s => path(`M${P(s, -62, 79)}C${P(s, -62, 88)} ${P(s, -30, 97)} ${P(s, 14, 97)}C${P(s, 70, 97)} ${P(s, 130, 90)} ${P(s, 172, 78.5)}L${P(s, 130, 80.5)}L${P(s, 0, 81)}Q${P(s, -14, 76)} ${P(s, -32, 75)}Q${P(s, -60, 73)} ${P(s, -62, 79)}Z`, `fill="${u(s < 0 ? 'nt' : 'nb')}"`)
    + path(`M${P(s, -42, 80)}Q${P(s, -20, 93.5)} ${P(s, 14, 93.5)}Q${P(s, 76, 93.5)} ${P(s, 138, 83)}L${P(s, 44, 84)}L${P(s, -2, 84)}Q${P(s, -20, 79)} ${P(s, -42, 80)}Z`, `fill="${metal(8)}" opacity=".72"`)
    + `<path d="M${P(s, -20, 80)}V${s * 91}M${P(s, 48, 84)}V${s * 92.5}M${P(s, 84, 84)}V${s * 90}" stroke="${metal(58)}" stroke-width="1.2" opacity=".7"/>` + `<rect x="-3" y="${s < 0 ? -88 : 81}" width="40" height="7" rx="1.5" fill="${metal(58)}"/>`
    + path(`M${P(s, -62, 79)}C${P(s, -62, 85)} ${P(s, -52, 90)} ${P(s, -44, 92)}L${P(s, -44, 75)}Q${P(s, -60, 73)} ${P(s, -62, 79)}Z`, `fill="${s < 0 ? metal(100) : metal(73)}"`));
  return { defs: `${defs}<path id="${p}bd" d="M-11-24C-16-45-15-65-10-80H10C14-62 15-42 13-24Z" fill="${u('bl')}" stroke="${metal(8)}" stroke-width="1" vector-effect="non-scaling-stroke"/>`,
    wall, core: drum + gas + rows + comb + cowl + ogv, front: fan + spinner + nac,
    css: `.${p}b{transform:skewY(var(--a)) scaleY(var(--b));opacity:var(--e,1);animation:${p}b ${spin} linear infinite}@keyframes ${p}b{from{transform:skewY(var(--a)) scaleY(var(--b));opacity:var(--e,1)}to{transform:skewY(var(--c)) scaleY(var(--d));opacity:var(--f,1)}}${turns.join('')}` };
};

/* streams: a turbofan from the side, cut along the axis (top half and bottom), with the inlet, bypass and core jets as
   speed arrows to one scale. o: x, y, w, h (the box), v0 (flight / inlet speed), v19 (bypass jet), v9 (core jet), all
   in one unit; s (px per unit, default fits the fastest into 30 % of w); o.text { v0, v19, v9 } the labels (default
   V₀, V₁₉, V₉); o.at / o.hi per part { engine, v0, v19, v9 } or whole. A speed of 0 draws no arrow, only its label. */
const streams = (o = {}) => {
  const x = o.x || 0, y = o.y || 0, w = o.w || 360, h = o.h || 160, ax = y + h / 2, v0 = o.v0 || 0, v19 = o.v19 || 0, v9 = o.v9 || 0;
  const s = o.s || .24 * w / Math.max(v0, v19, v9, 1e-9), T = Object.assign({ v0: 'V₀', v19: 'V₁₉', v9: 'V₉' }, o.text || {}), P = (k, hh) => cue(hh, partCue(o, k));
  const RN = .42 * h, RC = .2 * h, x0 = x + .2 * w, xN = x + .47 * w, xC = x + .56 * w, S = side(ax);
  const nac = S.both('M', [x0, RN + 6], 'L', [xN, RN - 4], 'L', [xN, RN - 8], 'L', [x0 + 8, RN - 2], 'Z');
  const core = S.both('M', [x0 + 22, 0], 'L', [x0 + 22, RC - 6], 'Q', [x0 + 40, RC + 2], [xN - 10, RC + 2], 'L', [xC, RC - 8], 'L', [xC, 0]);
  const yB = ax - (RN + RC) / 2, yC = ax - RC / 2, yI = ax - RN / 2;
  const a = (k, x1, yy, v, up) => P(k, (v > 0 ? arrow([x1, yy], [x1 + v * s, yy], o) : '') + (up ? label(x1, yy - 12, T[k], { cls: 'k' }) : label(x1 + v * s + 8, yy + 6, T[k], { cls: 'k' })));
  return cue(`<g class="jp-streams"><line class="ax" x1="${r1(x)}" y1="${r1(ax)}" x2="${r1(x + w)}" y2="${r1(ax)}"/>`
    + P('engine', `<path d="${nac}" class="k"/><path d="${core}" class="k"/>`)
    + a('v0', Math.max(x, x0 - 6 - v0 * s), yI, Math.min(v0, (x0 - 6 - x) / s), true)   // the inlet's arrow ends at the intake, its label above it
    + a('v19', xN + 4, yB, v19) + a('v9', xC + 4, yC, v9) + '</g>', wholeCue(o));
};
/* cvBox: a control volume, a dashed box, with labelled arrows crossing it. o: x, y, w, h; ins / outs: [{ label, at,
   hi }] (in on the left, out on the right, spaced down the side); work, heat: { label, dir: 'in' | 'out', at, hi } (work
   at the top, heat at the bottom); title: words inside the box; len: an arrow's length (px). For mass, momentum and
   energy flows alike: the labels say which. */
const cvBox = (o = {}) => {
  const x = o.x || 0, y = o.y || 0, w = o.w || 200, h = o.h || 140, L = o.len || 56, ins = o.ins || [], outs = o.outs || [];
  const rows = (n, i) => y + h * (i + 1) / (n + 1);
  const side1 = (list, isIn) => list.map((it, i) => { const yy = rows(list.length, i), x1 = isIn ? x - L : x + w, x2 = isIn ? x : x + w + L;
    return cue(arrow([x1, yy], [x2, yy], o) + label(isIn ? x1 - 6 : x2 + 8, yy + 6, it.label, { cls: 'k', anchor: isIn ? 'end' : undefined }), it); }).join('');
  const vert = (it, top) => { if (!it) return ''; const cx = x + w / 2, edge = top ? y : y + h, far = top ? y - L : y + h + L, inward = it.dir !== 'out';
    const p1 = [cx, inward ? far : edge], p2 = [cx, inward ? edge : far];
    return cue(arrow(p1, p2, o) + label(cx + 10, (top ? far : far) + (top ? 16 : -6), it.label, { cls: 'k' }), it); };
  return cue(`<g class="jp-cv"><path d="M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}Z" class="k" stroke-dasharray="7 5" stroke-width="2"/>`
    + (o.title ? label(x + w / 2, y + h / 2 + 6, o.title, { cls: 'k', anchor: 'middle' }) : '')
    + side1(ins, true) + side1(outs, false) + vert(o.work, true) + vert(o.heat, false) + '</g>', o);
};
/* nozzleExit: a nozzle's last stretch and its exit plane (dashed), the exit pressure pushing on the plane from inside
   and the ambient pressure from outside, arrows to one scale. o: x (the plane), y (the axis), h (exit height), pe, pa
   (one unit), s (px per unit, default fits the larger into 60 px); o.text { pe, pa, plane } (default pₑ, p₀, 'exit
   plane'); o.at / o.hi per part { nozzle, pe, pa } or whole. */
const nozzleExit = (o = {}) => {
  const x = o.x || 160, y = o.y || 90, h = o.h || 100, pe = o.pe || 0, pa = o.pa || 0, s = o.s || 60 / Math.max(pe, pa, 1e-9);
  const T = Object.assign({ pe: 'pₑ', pa: 'p₀', plane: 'exit plane' }, o.text || {}), P = (k, hh) => cue(hh, partCue(o, k)), S = side(y), r = h / 2;
  const walls = S.both('M', [x - 110, r + 26], 'Q', [x - 50, r + 4], [x, r]);
  const rowsY = [y - r / 2, y + r / 2];
  const pr = (k, dir, v) => P(k, rowsY.map(yy => v > 0 ? arrow([x + dir * (v * s + 4), yy], [x + dir * 4, yy], o) : '').join('')
    + label(x + dir * (v * s / 2 + 4), rowsY[0] - 10, T[k], { cls: 'k', anchor: 'middle' }));
  return cue(`<g class="jp-nozzle">` + P('nozzle', `<path d="${walls}" class="case"/><line class="ax" x1="${r1(x)}" y1="${r1(y - r - 14)}" x2="${r1(x)}" y2="${r1(y + r + 14)}"/>${label(x, y + r + 34, T.plane, { cls: 'k', anchor: 'middle' })}`)
    + pr('pe', -1, pe) + pr('pa', 1, pa) + '</g>', wholeCue(o));
};
/* thermometer: a tube whose column and bulb are filled JetTemp.css(T) (DESIGN.md §3: every temperature fill goes
   through JetTemp, never a private scale), beside it the JetTemp scale from o.min to o.max as a strip, its ticks from
   JetTemp.legendModel (the shared legend's ticks: o.ticks, o.unit 'K' | 'C'), and the value (JetTemp.fmt) beside the
   column's top: a temperature colour always comes with its number. The column clamps at the tube's ends.
   o: x, y (the tube's top), h (tube length), w (tube width), T (kelvin), min, max (default JetTemp's), id (the strip's
   gradient id, unique in the page), text (the value label, default JetTemp.fmt(T, unit)), at, hi.
   JetTemp is read when called (o.JetTemp, else the global): load kit/ui/temp.js first. */
const thermometer = (o = {}) => {
  const J = o.JetTemp || root.JetTemp;
  if (!J || typeof J.css !== 'function') throw new Error('JetPics.thermometer needs JetTemp: load kit/ui/temp.js before kit/lesson/pics.js');
  const x = o.x || 30, y = o.y || 20, H = o.h || 160, w = o.w || 14, unit = o.unit === 'C' ? 'C' : 'K', id = o.id || 'jptg';
  const min = o.min == null ? J.MIN : o.min, max = o.max == null ? J.MAX : o.max, T = +o.T;
  const fill = J.css(T), at = K => y + H * (1 - Math.min(1, Math.max(0, (K - min) / (max - min)))), top = at(T), br = w * .9, bc = [x + w / 2, y + H + br - 2];
  const m = J.legendModel({ min, max, unit, ticks: o.ticks });
  const stops = [min, ...J.ANCHORS.map(a => a.K).filter(K => K > min && K < max), max].map(K => `<stop offset="${r1(100 * (K - min) / (max - min))}%" style="stop-color:${J.css(K)}"/>`).join('');   // bottom (min) to top (max)
  const sx = x + w + 8;
  const ticks = m.ticks.map(t => { const ty = at(t.K); return `<line class="k" x1="${r1(sx + 6)}" y1="${r1(ty)}" x2="${r1(sx + 12)}" y2="${r1(ty)}" stroke-width="1.5"/>${label(sx + 16, ty + 6, t.primary, { cls: 'k' })}`; }).join('');
  const text = o.text == null ? J.fmt(T, unit) : o.text;
  return cue(`<g class="jp-thermo" role="img" aria-label="${esc(`${text}. ${m.aria}`)}"><defs><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0">${stops}</linearGradient></defs>`
    + `<rect x="${r1(sx)}" y="${r1(y)}" width="6" height="${r1(H)}" style="fill:url(#${id})"/>${ticks}`
    + `<path d="M${r1(x)} ${r1(y + w / 2)}A${r1(w / 2)} ${r1(w / 2)} 0 0 1 ${r1(x + w)} ${r1(y + w / 2)}V${r1(y + H)}" class="k" stroke-width="2"/><path d="M${r1(x)} ${r1(y + w / 2)}V${r1(y + H)}" class="k" stroke-width="2"/>`
    + `<rect class="jp-col" x="${r1(x + 3)}" y="${r1(top)}" width="${r1(w - 6)}" height="${r1(y + H + 2 - top)}" style="fill:${fill}"/>`
    + `<circle class="jp-bulb" cx="${r1(bc[0])}" cy="${r1(bc[1])}" r="${r1(br)}" style="fill:${fill}"/><circle cx="${r1(bc[0])}" cy="${r1(bc[1])}" r="${r1(br)}" class="k" stroke-width="2"/>`
    + `${label(x - 8, top + 6, text, { cls: 'n', anchor: 'end' })}</g>`, o);
};

/* a whole picture: o.viewBox ([x, y, w, h] or a string), o.label (its aria-label), o.cls, o.style (more CSS), o.marker */
const svg = (body, o = {}) => { const vb = Array.isArray(o.viewBox) ? o.viewBox.join(' ') : o.viewBox || '0 0 400 300';
  return `<svg viewBox="${vb}"${attr('class', o.cls)} role="img" aria-label="${esc(o.label || '')}">${ARROW(o.marker || 'jpah')}<style>${PICSTYLE}${PARTSTYLE}${o.style || ''}</style>${body}</svg>`; };

return Object.freeze({
  AHEAD, ASTROKE, ARROWM, ARROW, PICSTYLE, PARTSTYLE,
  REVEAL, ASKED, ANSWERED, revealed, asked, revealCss,
  r1, f1, cue, vec, label, angle,
  triGeom, triangle, gauge, gaugeAngle, gaugeCss,
  counter, counterProps, counterCss,
  spin, fanBlades, fan,
  lerp, polyline, side, duct, metal, ENGINE, engineCut,
  streams, cvBox, nozzleExit, thermometer, svg
});
});
