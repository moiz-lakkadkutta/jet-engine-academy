/* c2 · "Split the heat", something in 3D to play with (window.C2Split3D). A panel over the Watch (kit/fun/view3d.js).
   A small gas turbine with the opening's arrangement: compressor, a combustor above, turbine, generator. One kilogram of air goes round after the
   other and shows its temperature by its colour. Under it lies the heat of ONE kilogram as a stream, its width to scale: it comes in at the fire
   and splits into work and heat thrown away.
   Two levers: the squeeze and the flame. The squeeze moves the split; the flame makes the whole stream wider and leaves the split where it is.
   Three things to find: no work at all; the same share with another flame; the most work from a kilogram.
   Where: step 11 (P.curves) once its question is answered (kit/fun/find.js), and step 12 (P.past); never at a question, never in the Do.
   The share has no number and no scale, only a bar and a word: the design task asks for a share, and its answer must not be read off here.
   Every value comes from calc.js (C2.loop): perfect parts, cold-air cp. The rules without a screen are pure functions, for test/split3d.mjs. */
(function (root) {
'use strict';
const C = root.C2;

/* ---------- the rules ---------- */
const RS = [1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 35, 40, 45, 50, 60];   // the squeeze lever's stops, up to the Do's range; the task's own answer is not among them
const T_MIN = 1300, T_MAX = 2100, T_STEP = 10;          // K. Chosen: hotter than any squeezed air here (928 K at 60), and the lesson's flame plus its 200 K, rounded
const T_ESN = Math.round(C.T4 / T_STEP) * T_STEP;       // 1870: ESN 011's flame at take-off (1873.2), to the lever's step
const FLAT = .999, FAR = 100;                           // "the most": within a thousandth of the peak; "another flame": at least 100 K away
const FINDS = ['No work at all', 'Same share', 'Most work'];
const fresh = () => ({ i: RS.indexOf(10), t: 1500, from: 1500, last: '', found: [false, false, false], just: -1, was: null });
const at = s => { const l = C.loop(RS[s.i], s.t); return { r: l.r, T2: l.T2, T3: l.T3, T4: l.T4, T9: l.T9, in: l.qin, work: Math.max(0, l.w), out: l.qout, share: Math.max(0, l.w / l.qin) }; };
const peak = t => { const T3 = Math.sqrt(C.T2 * t), r = Math.pow(T3 / C.T2, 1 / C.k); return { r, w: C.loop(r, t).w }; };
const IN_MAX = C.loop(1, T_MAX).qin, W_MAX = peak(T_MAX).w;
const side = s => { const r = RS[s.i], p = peak(s.t); return at(s).work >= FLAT * p.w ? 0 : r < p.r ? -1 : 1; };   // short of the peak, at it, past it
function set(s, n) {
  const key = n.i != null ? 'r' : 't'; if (s.last !== key) { s.was = at(s); s.last = key; if (key === 't') s.from = s.t; }
  if (n.i != null) s.i = Math.min(RS.length - 1, Math.max(0, Math.round(n.i))); if (n.t != null) s.t = Math.min(T_MAX, Math.max(T_MIN, Math.round(n.t / T_STEP) * T_STEP));
  s.just = -1; return s;
}
const both = (s, i, t) => { s.was = at(s); s.i = i; s.t = t; s.from = t; s.last = ''; s.just = -1; return s; };
const spot = s => RS[s.i] === 1 ? 0 : s.last === 't' && Math.abs(s.t - s.from) >= FAR ? 1 : side(s) === 0 ? 2 : -1;
const rest = s => { const k = spot(s); if (k >= 0 && !s.found[k]) { s.found[k] = true; s.just = k; } return s; };   // the lever has been let go
const all = s => s.found.every(Boolean);
const next = s => !s.found[0] ? 'Now take the squeeze away: what is left of the work?'
  : !s.found[1] ? (RS[s.i] === 1 ? 'Squeeze again, then change only the flame.' : 'Now change only the flame, by a lot: does the split move?')
  : !s.found[2] ? `${side(s) < 0 ? 'Squeeze harder' : 'Squeeze more gently'}, until a kilogram gives the most work.` : 'Try ESN 011, or any loop you like.';
function say(s) {
  const r = RS[s.i], d = side(s), up = s.t > s.from;
  const is = !s.last && !s.was ? 'Heat goes in at the fire. Part of it becomes work, the rest is thrown away.'
    : r === 1 ? 'No squeeze, no work: all the heat is thrown away, as in the open air.'
    : s.last === 't' && s.t !== s.from ? (up ? 'A hotter flame: more heat in, more work, more thrown away. The share is the same.' : 'A cooler flame: less heat in, less work, less thrown away. The share is the same.')
    : d === 0 ? 'With this flame, a kilogram gives no more work than here.'
    : d > 0 ? 'Past the most work: a bigger share, but less heat goes in, for the air is so hot already.' : 'A harder squeeze gives a bigger share, and here more work too.';
  return `${s.just >= 0 ? 'Found it! ' : ''}${is} ${next(s)}`;
}
const word = v => v < .005 ? 'nothing' : v < .3 ? 'a small part' : v < .45 ? 'less than half' : v < .55 ? 'about half' : 'more than half';
const formOf = (step, P, told) => !step ? null : step === P.curves || step === P.curvesNarrow ? (told ? 'curves' : null) : step === P.past || step === P.pastNarrow ? 'past' : null;
const PURE = { RS, T_MIN, T_MAX, T_STEP, T_ESN, FINDS, IN_MAX, W_MAX, fresh, at, peak, side, set, both, spot, rest, next, say, word, formOf };
if (typeof document === 'undefined') { root.C2Split3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.C2P, JT = root.JetTemp, icon = V && V.icon;
if (!V || !root.Jet3D) return;
const HOME = { az: -16, pol: 76, zoom: 1 };
const css = (k, or) => getComputedStyle(D.body).getPropertyValue(k).trim() || or;
const CSS = `
.c23{--c-in:var(--fun-comb,#ff9a4a);--c-work:var(--fun-paper,#fff0cf);--c-out:var(--fun-fan,#6db8ff)}
.c23 .jv-top{padding-top:0}
@media (max-width:599.98px) and (min-height:560px){.c23 .jv-view{flex-basis:auto;min-height:clamp(190px,calc(100dvh - 418px),420px)}.c23.jv{scroll-padding-top:calc(100dvh - 310px)}}
.c23-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.c23-tag.part{font-weight:500;font-style:italic}
.jv button.c23-hold{position:absolute;right:4px;top:4px;z-index:1;border:0}
.c23-hold::before{content:"";position:absolute;inset:5px;z-index:-1;border-radius:50%;background:var(--stage);opacity:.72}
.c23-say{display:grid;align-items:center;min-height:64px;margin:0;padding:0 var(--sp-3);text-align:center;font-size:15px;line-height:1.35}.c23-say p{margin:0;text-wrap:balance}
.c23-low{width:100%;max-width:760px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3);display:grid;gap:6px}
.c23-low p{margin:0;font-size:14px;line-height:18px}
.c23-r{display:grid;gap:3px}.c23-r b{font-weight:600}
.c23-r .tr{position:relative;display:block;height:14px;border-radius:3px;overflow:hidden;background:color-mix(in srgb,var(--ink) 12%,transparent)}
.c23-r .tr s{position:absolute;top:0;bottom:0;left:0;background:var(--c-work)}
.c23-r[data-r=share] .tr{background:repeating-linear-gradient(115deg,var(--c-out) 0 3px,transparent 3px 7px)}
.c23-r .tr i{position:absolute;top:0;bottom:0;width:3px;margin-left:-1.5px;background:var(--stage);outline:1px solid var(--ink)}
.c23-ls{display:grid;gap:0 var(--sp-5)}
.c23-l{display:grid;grid-template-columns:8.2em minmax(0,1fr);align-items:center;font-size:14px;line-height:18px;border-radius:var(--r-s)}
.c23-l label{display:grid;font-weight:500}.c23-l label b{font:500 15px/18px var(--f-mono)}
.c23-l input{width:100%;height:var(--ctl-h);margin:0;cursor:pointer;touch-action:pan-y;accent-color:var(--c-in)}.c23-l input[id=c23-i]{accent-color:var(--c-work)}
.c23 .c23-l input:focus-visible{outline:none;box-shadow:none}.c23-l:has(input:focus-visible){outline:3px solid var(--focus);outline-offset:0}
.c23-row{display:flex;gap:6px}.c23-row button{flex:1 1 auto;padding:0 10px;white-space:nowrap}
.c23-row button[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--stage);font-weight:600}
.c23-f{list-style:none;display:flex;flex-wrap:wrap;gap:0 var(--sp-3);margin:0;padding:0;font-size:14px;line-height:22px}
.c23-f li{display:flex;align-items:center;gap:5px;color:var(--ink)}.c23-f svg{width:16px;height:16px;fill:none;stroke:var(--ink-2);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.c23-f li.got{font-weight:600}.c23-f li.got svg{stroke:var(--fun-flow,#5fd6c0);stroke-width:3}
.c23-note{margin:0;padding:var(--sp-2) var(--sp-4) 0;text-align:center;font-size:14px;color:var(--ink-2)}
@media (min-width:600px) and (min-height:600px){.c23-say{font-size:17px;min-height:58px}.c23-low{gap:var(--sp-2)}.c23-ls{grid-template-columns:1fr 1fr}}`;
const SAY = '<div class="c23-say"><p role="status"></p></div>';
const row = k => `<p class="c23-r" data-r="${k}"><b></b><span class="tr" aria-hidden="true"><s></s><i hidden></i></span></p>`;
const lever = (k, name, a, b, step) => `<div class="c23-l"><label for="c23-${k}">${name}<b></b></label><input id="c23-${k}" type="range" min="${a}" max="${b}" step="${step}"></div>`;
const SIDE = `<div class="c23-low">${row('share')}${row('work')}
<div class="c23-ls">${lever('i', 'Squeeze', 0, RS.length - 1, 1)}${lever('t', 'Flame', T_MIN, T_MAX, T_STEP)}</div>
<div class="c23-row"><button type="button" data-g="none">No squeeze</button><button type="button" data-g="start">Start again</button><button type="button" data-g="esn">ESN 011</button></div>
<ul class="c23-f" aria-label="Three things to find">${FINDS.map(() => '<li></li>').join('')}</ul></div>
<p class="c23-note">All for one kilogram of air, with perfect parts. The thin mark in a bar shows where it stood before you moved this lever. The machine is not to scale; the stream of heat is.</p>`;

/* ---------- what is going on ---------- */
let box, panel = null, s = fresh(), held = false, B = null;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)], put = (e, t) => { if (e.textContent !== t) e.textContent = t; }, still = () => held || V.RM(), pc = v => `${(100 * v).toFixed(2)}%`;
const GO = { none: () => set(s, { i: 0 }), start: () => { const f = s.found; s = fresh(); s.found = f; }, esn: () => both(s, RS.indexOf(C.OPR), T_ESN) };
const isAt = { none: () => RS[s.i] === 1, start: () => false, esn: () => RS[s.i] === C.OPR && s.t === T_ESN };
function show() {
  const a = at(s), bar = (k, t, v, w) => { put($(`[data-r=${k}] b`), t); $(`[data-r=${k}] s`).style.width = pc(v); const m = $(`[data-r=${k}] i`); m.hidden = w == null || Math.abs(w - v) < .004 && k !== 'share'; if (w != null) m.style.left = pc(Math.min(.995, Math.max(.005, w))); };
  bar('share', `Share that becomes work: ${word(a.share)}`, a.share, s.was && s.was.share); bar('work', `Work from the kilogram${side(s) === 0 ? ': the most this flame gives' : ''}`, a.work / W_MAX, s.was && s.was.work / W_MAX);
  const I = $('#c23-i'), T = $('#c23-t'); if (+I.value !== s.i) I.value = s.i; if (+T.value !== s.t) T.value = s.t; I.setAttribute('aria-valuetext', a.r === 1 ? 'no squeeze' : `${a.r} times the pressure`); T.setAttribute('aria-valuetext', `${s.t} kelvin`);
  put($('label[for=c23-i] b'), a.r === 1 ? 'none' : `${a.r} times`); put($('label[for=c23-t] b'), `${s.t.toLocaleString('en-US')} K`);
  $$('[data-g]').forEach(b => { if (b.dataset.g !== 'start') b.setAttribute('aria-pressed', String(isAt[b.dataset.g]())); });
  $$('.c23-f li').forEach((e, i) => { const got = s.found[i]; if (e.dataset.got === String(got)) return; e.dataset.got = got; e.className = got ? 'got' : ''; e.innerHTML = `${icon(got ? 'M4 12l6 6L20 6' : 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16')}<span>${FINDS[i]}${got ? '<span class="vh">, found</span>' : ''}</span>`; });
  const h = $('.c23-hold'); h.hidden = V.RM(); if (h.dataset.on !== String(held)) { h.dataset.on = held; h.setAttribute('aria-label', held ? 'Let it move' : 'Hold it still'); h.innerHTML = icon(held ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14'); }
  put($('.c23-say p'), say(s)); if (panel) panel.ask();
}

/* ---------- the scene ---------- */
const AX = .34, SX0 = -1.95, SX1 = 1.95, FORK = -.35, TOP = -.5, U = 1.02 / IN_MAX, GAP = .13, FZ = .3;   // the shaft's height; the stream: ends, fork, upper edge, units per kJ, the gap between its two arms, half its depth
const N = 26, WAY = [[.13, -.32], [.13, .06], [-.02, .2], [-.85, .2], [-1.12, .3], [-1.14, .9], [-.95, 1.06], [.95, 1.06], [1.42, .98], [1.44, .4], [1.2, .2], [.66, .2], [.46, .1], [.44, -.32]].map(([x, y]) => [x, y + AX - .2]);
const LEN = WAY.slice(1).map((p, i) => Math.hypot(p[0] - WAY[i][0], p[1] - WAY[i][1])), SUM = LEN.reduce((a, b) => a + b, 0);
/* where a kilogram is after the share u of its way, and how hot */
const along = u => { let d = u * SUM, i = 0; while (i < LEN.length - 1 && d > LEN[i]) d -= LEN[i++]; const f = Math.min(1, d / LEN[i]), a = WAY[i], b = WAY[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, i + f]; };
const warm = (n, a) => { const k = (x, p, q) => Math.min(1, Math.max(0, (x - p) / (q - p))); return n < 6 ? a.T2 + (a.T3 - a.T2) * k(n, 2, 3) : n < 10 ? a.T3 + (a.T4 - a.T3) * k(n, 6, 7) : a.T4 + (a.T9 - a.T4) * k(n, 10, 11); };
function build(c) {
  const { T, J, scene, view } = c, lin = h => new T.Color(h).convertSRGBToLinear(), std = (h, m, r, o) => new T.MeshStandardMaterial({ color: lin(h), metalness: m, roughness: r, ...o });
  const mesh = (g, m, to = scene, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; };
  const sun = new T.DirectionalLight(0xfff0dc, 1.1); sun.position.set(-4, 6, 6); const rim = new T.DirectionalLight(0x9cc4ff, .8); rim.position.set(4, 3, -7); scene.add(sun, rim, new T.HemisphereLight(0xcfe0f6, 0x2a1a18, .5));
  scene.background = J.canvasTex(256, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, css('--fun-sky', '#0b1526')); q.addColorStop(.55, css('--fun-sky-2', '#14233b')); q.addColorStop(1, css('--fun-dusk', '#4a3226')); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(11,21,38,.42)'; g.fillRect(0, 0, w, h); }, true);
  /* the machine: casings cut open toward the reader, blades on one shaft */
  const mach = new T.Group(); mach.position.y = AX; scene.add(mach);
  const two = { side: T.DoubleSide }, comp = std('#8fb9e6', .55, .38, two), can = std('#d98a4e', .55, .4, two), turb = std('#dcb35c', .6, .36, two), gen = std('#5fae9f', .4, .45), steel = std('#aeb6bf', .8, .32), dark = std('#3c4a60', .5, .5), blade = std('#dde5ee', .7, .3);
  const turned = (pts, m, a = 0, b = 360, to = mach) => mesh(new T.LatheGeometry(pts.map(([x, r]) => new T.Vector2(r, -x)), 56, a * Math.PI / 180, (b - a) * Math.PI / 180).rotateZ(Math.PI / 2), m, to);   // 0° looks to the reader, 90° up
  const CUT = [78, 332];
  turned([[-1.02, .3], [-.92, .27], [-.1, .4], [.0, .4]], comp, ...CUT); turned([[.0, .4], [.24, .41]], comp, ...CUT); turned([[-1.02, .3], [-1.02, .1]], comp, ...CUT);
  turned([[.36, .42], [.6, .42], [1.14, .3], [1.24, .3]], turb, ...CUT); turned([[1.24, .3], [1.24, .1]], turb, ...CUT); turned([[.24, .41], [.36, .42]], dark, ...CUT);
  const spin = new T.Group(); mach.add(spin); mesh(new T.CylinderGeometry(.045, .045, 3.5, 20).rotateZ(Math.PI / 2), steel, spin, -.2);
  mesh(new T.CylinderGeometry(.13, .13, .86, 28).rotateZ(Math.PI / 2), steel, spin, -.52); mesh(new T.CylinderGeometry(.15, .15, .56, 28).rotateZ(Math.PI / 2), steel, spin, .87);
  const bg = new T.BoxGeometry(.04, 1, .05).translate(0, .5, 0), m4 = new T.Matrix4(), q4 = new T.Quaternion(), qy = new T.Quaternion(), X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), v3 = new T.Vector3(), z3 = new T.Vector3();
  const rows = (xs, r0, tip, n, tilt) => { const o = new T.InstancedMesh(bg, blade, xs.length * n); let i = 0; for (const x of xs) for (let j = 0; j < n; j++) { q4.setFromAxisAngle(X, (j + (i % 2) * .5) / n * 2 * Math.PI).multiply(qy.setFromAxisAngle(Y, tilt)); o.setMatrixAt(i++, m4.compose(v3.set(x, 0, 0).add(z3.set(0, r0, 0).applyQuaternion(q4)), q4, z3.set(1, tip(x) - r0, 1))); } o.frustumCulled = false; spin.add(o); };
  rows([-.88, -.76, -.64, -.52, -.4, -.28, -.16], .12, x => .245 + (x + .92) * .155, 18, .6); rows([.66, .8, .94, 1.08], .14, x => .39 - (x - .6) * .2, 16, -.7);
  mesh(new T.CylinderGeometry(.33, .33, .72, 40).rotateZ(Math.PI / 2), gen, mach, -1.7); for (const x of [-2.02, -1.86, -1.7, -1.54, -1.38]) mesh(new T.TorusGeometry(.335, .018, 8, 40).rotateY(Math.PI / 2), dark, mach, x);
  /* the combustor above, cut open too, its two pipes and the flame */
  const up = new T.Group(); up.position.y = .86; mach.add(up); turned([[-1.0, .12], [-.9, .2], [1.1, .2], [1.22, .12]], can, ...CUT, up);
  const pipe = (pts, r) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 28, r, 16), can, mach); pipe([[-1.0, .2, -.08], [-1.2, .28, -.04], [-1.24, .55, 0], [-1.2, .8, 0], [-.98, .86, 0]], .085); pipe([[1.2, .86, 0], [1.42, .82, 0], [1.46, .55, 0], [1.4, .28, -.04], [1.22, .2, -.08]], .085);
  const flameM = o => new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending }), fl = (r, l, o) => { const g = new T.SphereGeometry(1, 24, 14); g.translate(1, 0, 0); const f = mesh(g, flameM(o), up, -.72); f.scale.set(l / 2, r, r); return f; }, flames = [fl(.15, 1.5, .5), fl(.09, .95, .75)];
  mesh(new T.CylinderGeometry(.05, .035, .2, 16).rotateZ(-Math.PI / 2), steel, up, -.8);
  for (const x of [-1.7, -.5, .9]) mesh(new T.BoxGeometry(.3, .2, .5), dark, mach, x, -.5); mesh(new T.BoxGeometry(3.7, .07, .66), dark, mach, -.3, -.62);

  /* the air, one soft blob for each kilogram */
  const puff = J.canvasTex(64, 64, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, '#fff'); q.addColorStop(.5, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
  const air = new T.InstancedMesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: puff, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }), N); air.frustumCulled = false; air.renderOrder = 5; air.setColorAt(0, new T.Color()); scene.add(air);

  /* the stream: three bodies whose upper and lower edge follow the numbers */
  const SEG = 24, body = h => { const g = new T.BufferGeometry(), n = SEG + 1, pos = new Float32Array(n * 8 * 3), col = new Float32Array(n * 8 * 3), idx = [];   // front, back, top and bottom have their own points: each its own shade
    const shade = [1, 1, .45, .45, .82, .82, .4, .4]; for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) col.fill(shade[k], (i * 8 + k) * 3, (i * 8 + k) * 3 + 3);
    for (let i = 0; i < SEG; i++) for (const [a, b] of [[0, 1], [3, 2], [5, 4], [6, 7]]) { const p = i * 8 + a, q = i * 8 + b; idx.push(p, q, p + 8, q, q + 8, p + 8); }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx); const o = mesh(g, new T.MeshBasicMaterial({ color: lin(h), vertexColors: true, toneMapped: false, side: T.DoubleSide })); o.frustumCulled = false; return o; };
  const heat = [body(css('--fun-comb', '#ff9a4a')), body(css('--fun-paper', '#fff0cf')), body(css('--fun-fan', '#6db8ff'))];
  const chev = new T.Shape([[-.05, .07], [.03, 0], [-.05, -.07], [-.01, -.07], [.07, 0], [-.01, .07]].map(p => new T.Vector2(...p))), marks = new T.InstancedMesh(new T.ShapeGeometry(chev), new T.MeshBasicMaterial({ color: lin(css('--fun-sky', '#0b1526')), transparent: true, opacity: .75, toneMapped: false, side: T.DoubleSide }), 36); marks.frustumCulled = false; scene.add(marks);

  view.querySelectorAll('.c23-tag').forEach(t => t.remove());
  const tag = (x, y, z, text, k = '') => { const el = D.createElement('span'); el.className = 'c23-tag ' + k; el.setAttribute('aria-hidden', 'true'); el.textContent = text; view.append(el); return { el, p: new T.Vector3(x, y, z) }; };
  B = { T, spin, flames, air, heat, marks, SEG, m4, v3, z3, q: c.cam.quaternion, q0: new T.Quaternion(), col: new T.Color(), at: new T.Vector3(), now: null, turn: 0, way: 0, run: 0,
    tags: { i: tag(0, 0, FZ, 'heat in'), w: tag(0, 0, FZ, 'work'), o: tag(0, 0, FZ, 'thrown away'), sq: tag(-.45, AX - .4, .42, 'squeeze', 'part'), f: tag(.1, AX + 1.17, .1, 'fire', 'part'), t: tag(.95, AX - .42, .42, 'turbine', 'part'), g: tag(-1.7, AX + .47, .3, 'generator', 'part') } };
}
function place(c, v) { const { cam } = c, a = v.az * Math.PI / 180, p = v.pol * Math.PI / 180, q = [-.05, -.02, 0], r = V.fit(2.2, 1.6, cam.aspect, cam.fov) + .5; B.at.set(...q);
  cam.position.set(q[0] + r * Math.sin(p) * Math.sin(a), q[1] + r * Math.cos(p), q[2] + r * Math.sin(p) * Math.cos(a)); cam.lookAt(B.at); }
const soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
/* the edges of the three bodies at x, for the heat now: in is whole up to the fork; then the work goes up a little, the rest down */
const edges = (n, k, x) => { const e = soft((x - FORK) / .7), mid = TOP - n.work * U; return k === 0 ? [TOP, TOP - n.in * U] : k === 1 ? [TOP + GAP / 2 * e, mid + GAP / 2 * e] : [mid - GAP / 2 * e, TOP - n.in * U - GAP / 2 * e]; };
function lay(o, n, k) { const [a, b] = k ? [FORK, SX1] : [SX0, FORK], p = o.geometry.attributes.position, A = p.array; for (let i = 0; i <= B.SEG; i++) { const x = a + (b - a) * i / B.SEG, [t, u] = edges(n, k, x), P8 = [[t, FZ], [u, FZ], [t, -FZ], [u, -FZ], [t, FZ], [t, -FZ], [u, FZ], [u, -FZ]]; P8.forEach(([y, z], j) => A.set([x, y, z], (i * 8 + j) * 3)); } p.needsUpdate = true; o.visible = edges(n, k, SX1)[0] - edges(n, k, SX1)[1] > 1e-3; }
function frame(c, dt) {
  const calm = still(), a = at(s), k = calm || !B.now ? 1 : 1 - Math.exp(-dt / 90), keys = ['T3', 'T4', 'T9', 'in', 'work', 'out']; let going = false;
  if (!B.now) B.now = { ...a }; for (const n of keys) { const d = a[n] - B.now[n]; if (Math.abs(d) < .3 || k === 1) B.now[n] = a[n]; else { B.now[n] += d * k; going = true; } }
  const n = B.now, sec = calm ? 0 : dt / 1000; B.heat.forEach((o, j) => lay(o, n, j));
  B.turn += sec * (n.work > 1 ? 3 + 6 * n.work / W_MAX : 0); B.spin.rotation.x = B.turn; B.way = (B.way + sec * .11) % 1; B.run = (B.run + sec * .32) % .36;
  const hot = (n.T4 - T_MIN) / (T_MAX - T_MIN); B.flames.forEach((f, i) => { const fl = calm ? 1 : 1 + .05 * Math.sin(performance.now() / (60 + 23 * i)), r = [.12, .075][i] * (1 + .45 * hot); f.scale.set([.62, .4][i] * (1 + .3 * hot) * fl, r, r); f.material.color.set(JT.css(n.T4 * (i ? 1 : .86))).convertSRGBToLinear(); });
  for (let i = 0; i < N; i++) { const u = (i / N + B.way) % 1, [x, y, seg] = along(u), z = seg > 5.6 && seg < 8 ? .12 : .3, e = soft(u / .04) * soft((1 - u) / .04), size = .075 * e; B.air.setMatrixAt(i, B.m4.compose(B.v3.set(x, y + (seg > 2 && seg < 3 || seg > 10 && seg < 11 ? .12 : 0), z), B.q, B.z3.set(size, size, 1))); B.air.setColorAt(i, B.col.set(JT.css(warm(seg, n))).convertSRGBToLinear()); }
  B.air.instanceMatrix.needsUpdate = true; B.air.instanceColor.needsUpdate = true;
  let m = 0; for (let j = 0; j < 3; j++) for (let x = (j ? FORK + .25 : SX0 + .1) + B.run; x < (j ? SX1 : FORK) - .1 && m < 36; x += .36) { const [t, u] = edges(n, j, x), h = t - u; if (h < .02) continue; const z = Math.min(1.4, h / .16); B.marks.setMatrixAt(m++, B.m4.compose(B.v3.set(x, (t + u) / 2, FZ + .004), B.q0, B.z3.set(z, z, 1))); } B.marks.count = m; B.marks.instanceMatrix.needsUpdate = true;
  const T = B.tags; T.i.p.set(-1.5, TOP + .1, FZ); { const [t] = edges(n, 1, 1.5), [, u] = edges(n, 2, 1.4); T.w.p.set(1.5, t + .11, FZ); T.o.p.set(1.35, u - .12, FZ); }
  return going || !calm;
}
/* the names, where the things are on the screen; one that would leave the view or touch another waits, the stream's names come first */
function drawn(c) {
  const w = c.view.clientWidth, h = c.view.clientHeight, up = [], T = B.tags; put(T.w.el, at(s).work > 0 ? 'work' : 'no work');
  if (!$('.c23-hold').hidden) up.push({ x: w - 26, y: 26, w: 44, h: 44 });
  for (const g of [T.i, T.w, T.o, T.sq, T.t, T.f, T.g]) { const txt = g.el.textContent; if (g.was !== txt) { g.was = txt; g.wide = g.el.offsetWidth; } const p = B.v3.copy(g.p).project(c.cam), tw = g.wide, mid = (p.x + 1) * w / 2, x = Math.min(w - tw / 2 - 4, Math.max(tw / 2 + 4, mid)), y = (1 - p.y) * h / 2;
    const ok = p.z < 1 && Math.abs(x - mid) < 30 && y > 9 && y < h - 9 && !up.some(q => Math.abs(q.x - x) < (q.w + tw) / 2 + 5 && Math.abs(q.y - y) < (q.h + 14) / 2 + 1);
    g.el.style.visibility = ok ? '' : 'hidden'; if (ok) up.push({ x, y, w: tw, h: 14 }); g.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
}

/* ---------- the panel ---------- */
function made(b) { box = b;
  const hold = D.createElement('button'); hold.type = 'button'; hold.className = 'ic c23-hold'; hold.onclick = () => { held = !held; show(); }; $('.jv-view').append(hold);
  for (const k of ['i', 't']) { const r = $('#c23-' + k); r.oninput = () => { set(s, { [k]: +r.value }); show(); }; r.onchange = () => { rest(s); show(); }; }
  $$('[data-g]').forEach(x => x.onclick = () => { GO[x.dataset.g](); if (x.dataset.g !== 'start') rest(s); show(); });
}
const told = () => !!root.JetFind && root.JetFind.told();
const when = () => { const l = root.__lesson, on = V.step(); if (!l || !on) return null; const k = formOf(on, P, told()); return k && `${k} ${l.idx()}`; };
V.start(() => { panel = V.panel({ id: 'c23', title: 'Split the heat', label: '3D gas turbine, and under it a stream of heat that splits into work and heat thrown away.', closeLabel: 'Close Split the heat', css: CSS, say: SAY, side: SIDE,
  button: () => 'Split the heat', when, home: () => HOME, build, place, frame, drawn, made, opened: show });
  /* the answer at step 11 changes neither the picture nor the address, which the panel's button listens to; it does draw the question's box again */
  const ask = D.querySelector('.ask:not(#u-mirror)'); let was = when(); if (ask) new MutationObserver(() => { const now = when(); if (now !== was) { was = now; D.body.dataset.route = D.body.dataset.route; } }).observe(ask, { childList: true, attributes: true, attributeFilter: ['hidden'] }); });
root.C2Split3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(),
  state: () => ({ ...(panel ? panel.state() : {}), s: { ...s, found: s.found.slice() }, held, said: box ? $('.c23-say p').textContent : '',   /* for the tests: what is drawn, in kJ, measured on the bodies themselves */
    drawn: B && B.now && (() => { const w = (o, i) => { const p = o.geometry.attributes.position; return (p.getY(i * 8) - p.getY(i * 8 + 1)) / U; }; return { in: w(B.heat[0], 0), work: w(B.heat[1], B.SEG), out: w(B.heat[2], B.SEG), T3: B.now.T3, T4: B.now.T4, T9: B.now.T9, turn: B.turn, way: B.way }; })() }) };
})(typeof window !== 'undefined' ? window : globalThis);
