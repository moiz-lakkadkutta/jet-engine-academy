/* t5 · bend the jet, in 3D (window.T5Bend3D). A panel over the Watch (kit/fun/view3d.js), at step 8, once its question is answered: before that it would show the rule.
   One jet, one vane held still. The learner bends the vane from 0° to 180°. What arrives, what leaves along the jet and the push follow. Three things to find: no push,
   the push of a flat plate, the most push there is. Then half the jet each way: the two pushes to the side cancel, as in the bucket of the opening.
   The jet is the Watch's, 10 kg/s at 40 m/s. No angle of the design task's is named. The rules are pure functions, for test/bend3d.mjs. */
(function (root) {
'use strict';
const A = root.T5, MV = A.flat, RAD = Math.PI / 180;

/* ---------- the rules ---------- */
const STEP = 5, tidy = v => Math.abs(v) < 1e-9 ? 0 : v;
const along = d => tidy(MV * Math.cos(d * RAD)), push = d => tidy(MV - along(d)), side = (d, split) => split ? 0 : tidy(MV * Math.sin(d * RAD));   // N, on the vane: along the jet, and to the side away from where the water goes
const FIND = [['none', 0, 'no push'], ['plate', 90, 'a flat plate’s push'], ['most', 180, 'the most push']];
const start = () => ({ d: 40, split: false, got: {} });
const bend = (s, d) => { s.d = Math.min(180, Math.max(0, Math.round(d / STEP) * STEP)); for (const [k, v] of FIND) if (v === s.d) s.got[k] = true; return s; };
/* the middle of the water, from where it meets the vane: q runs from -1 (far left) over 0..1 (round the bend) to 2. Radius R, then straight on */
const R = .62, IN = 2.3, OUT = 1.55;
const at = (q, d) => { const t = d * RAD; if (q <= 0) return [q * IN, 0]; const a = t * Math.min(q, 1), x = t ? R * Math.sin(a) : 0, y = t ? R * (1 - Math.cos(a)) : 0, l = q > 1 ? (q - 1) * OUT : 0; return [x + l * Math.cos(t), y + l * Math.sin(t)]; };
const formOf = (p, P, answered) => p && p === P.bend && answered ? 'bend' : null;
const PURE = { MV, STEP, FIND, along, push, side, start, bend, at, formOf };
if (typeof document === 'undefined') { root.T5Bend3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.T5P, f = root.LP.f, icon = V && V.icon;
if (!V || !root.Jet3D) return;
const HOME = { az: -18, pol: 72, zoom: 1 }, answered = () => !!D.querySelector('.ask .go:not([hidden])');
const n = v => f(v).replace('-', '−');
const CSS = `
@media (max-width:599.98px){html.u-asks .u-page .u-stage:has(> .jv-open:not([hidden])){padding-top:30px}}
@media (max-width:359.98px){html.u-asks .u-page .u-stage:has(> .jv-open:not([hidden])){padding-top:44px}}
.n3d{--n-line:var(--fun-go,#ffb443);--n-water:var(--fun-fan,#7cc4ff)}
.n3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.n3d-say{display:grid;align-items:center;min-height:62px;margin:0;padding:0 var(--sp-4);text-align:center;font-size:15px;line-height:1.35}.n3d-say p{margin:0 auto;max-width:36em}
.n3d-box{width:100%;max-width:560px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-4)}
.n3d-read{display:flex;justify-content:space-between;gap:var(--sp-2);font-size:14px;line-height:1.3}.n3d-read p{margin:0;white-space:nowrap}
.n3d-read span{display:block;color:var(--ink-2)}.n3d-read b{font:500 20px/1.25 var(--f-mono);font-variant-numeric:tabular-nums}
.n3d-low{padding-top:var(--sp-2)}.n3d-low label{display:flex;justify-content:space-between;font-weight:500;line-height:20px}.n3d-low label b{font:500 15px/20px var(--f-mono)}
.n3d-low input{position:relative;display:block;width:100%;height:var(--ctl-h);margin:-6px 0 -4px;accent-color:var(--n-line);cursor:pointer;touch-action:pan-y}
.n3d-row{display:flex;gap:6px}.n3d-row button{flex:1 1 auto;padding:0 9px}.n3d-row button[aria-pressed=true]{background:var(--stage-raise);border:2px solid var(--n-line)}
.n3d-find{display:flex;flex-wrap:wrap;gap:2px var(--sp-4);margin:var(--sp-2) 0 0;padding:0;list-style:none;font-size:14px;line-height:20px;color:var(--ink-2)}.n3d-find li::before{content:"○ "}.n3d-find li.on{color:var(--ink)}.n3d-find li.on::before{content:"✓ ";color:var(--n-line)}
.n3d-note{margin:0 auto;max-width:560px;padding:var(--sp-2) var(--sp-4) 0;text-align:center;font-size:14px;color:var(--ink-2)}
@media (max-width:599.98px) and (min-height:600px){.n3d .jv-view{flex-basis:clamp(170px,calc(100dvh - 398px),440px)}}
@media (min-width:600px) and (min-height:600px){.n3d .jv-view{flex-basis:230px}}
@media (min-width:600px) and (min-height:700px){.n3d-say{font-size:16px;min-height:54px}.n3d-read b{font-size:24px}}`;
const SAY = '<div class="n3d-say"><p role="status"></p></div>';
const SIDE = `<div class="n3d-box"><div class="n3d-read"><p><span>Arrives</span><b class="n3d-a"></b> N</p><p><span>Leaves, along</span><b class="n3d-l"></b> N</p><p><span>Push, along</span><b class="n3d-p"></b> N</p></div></div>
<div class="n3d-box n3d-low"><label for="n3d-d"><span>Turn of the water</span><b></b></label><input id="n3d-d" type="range" min="0" max="180" step="${STEP}"><div class="n3d-row"><button type="button" data-n="one">All one way</button><button type="button" data-n="two">Half each way</button><button type="button" data-n="new" aria-label="Start again" style="flex:0 0 44px;padding:0">${icon('M4 5v5h5M4.6 10A8 8 0 1 1 4 13')}</button></div>
<ul class="n3d-find" aria-label="Three things to find">${FIND.map(([k, , t]) => `<li data-f="${k}">${t}</li>`).join('')}</ul></div>
<p class="n3d-note">The vane is held still, and there is no friction: the water leaves as fast as it came. The jet is the one from the lesson, ${f(A.A.MW_)} kg/s at ${f(A.A.VW)} m/s.</p>`;

/* ---------- what is going on ---------- */
let box, panel = null, s = start(), said = '', now = null, stir = 0, ph = 0, fresh = true;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)], text = (e, t) => { if (e.textContent !== t) e.textContent = t; };
/* one line, true for the water as it is now */
function line() {
  const d = s.d, p = push(d), w = s.split;
  if (fresh) return 'Bend the water with the slider. Find the three pushes below.';
  if (d === 0) return 'The water goes straight on. All that arrives also leaves, so there is no push.';
  if (d === 90) return `To the side: nothing is left along the jet. The push is ${f(p)} N, as on a flat plate.${w ? ' Up and down cancel.' : ''}`;
  if (d === 180) return `Straight back: ${f(MV)} − (−${f(MV)}) = ${f(p)} N. More is not possible with this jet.`;
  if (w) return `Half goes up, half goes down. The two pushes to the side cancel. ${f(p)} N along the jet stay.`;
  return d < 90 ? `Part of the water’s push goes on with it. The vane gets ${f(p)} N along the jet.` : `The water now leaves partly backwards, and that counts as minus. The push is more than ${f(MV)} N.`;
}
function words() {
  text($('.n3d-a'), n(MV)); text($('.n3d-l'), n(along(s.d))); text($('.n3d-p'), n(push(s.d))); const e = $('#n3d-d'); e.value = s.d; text($('.n3d-low label b'), `${s.d}°`); e.setAttribute('aria-valuetext', `${s.d} degrees, push ${f(push(s.d))} newtons`);
  $('[data-n=one]').setAttribute('aria-pressed', String(!s.split)); $('[data-n=two]').setAttribute('aria-pressed', String(s.split)); $$('[data-f]').forEach(l => { const on = !!s.got[l.dataset.f]; l.classList.toggle('on', on); l.setAttribute('aria-label', `${l.textContent}: ${on ? 'found' : 'not found yet'}`); });
}
const all = () => { const t = line(); if (t !== said) { said = t; $('.n3d-say p').textContent = t; } words(); stir = 5; if (panel) panel.ask(); };

/* ---------- the scene ---------- */
const DROPS = 120, W2 = .5, SEG = 24;
let B = null;
function build(c) {
  const { T, J, scene, view } = c, C = h => new T.Color(h).convertSRGBToLinear(), css = getComputedStyle(box), tint = (k, d) => C(css.getPropertyValue(k).trim().startsWith('#') ? css.getPropertyValue(k).trim() : d);
  const add = (g, m, x = 0, y = 0, z = 0, to = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; };
  const sun = new T.DirectionalLight(0xfff0dc, .9); sun.position.set(-3, 7, 6); const rim = new T.DirectionalLight(0x9cc2ff, .8); rim.position.set(4, 4, -7); scene.add(sun, rim, new T.HemisphereLight(0xcfd8e6, 0x1a1410, .5));
  const steel = new T.MeshStandardMaterial({ color: C('#aab6c8'), metalness: 1, roughness: .3, side: T.DoubleSide }), brass = new T.MeshStandardMaterial({ color: C('#c98f3c'), metalness: 1, roughness: .28 });
  const noz = add(new T.CylinderGeometry(.2, .32, .7, 40), brass, -IN - .15, 0, 0); noz.rotation.z = -Math.PI / 2;
  const water = new T.MeshStandardMaterial({ color: tint('--n-water', '#7cc4ff'), metalness: 0, roughness: .12, transparent: true, opacity: .5, depthWrite: false });
  const tube = () => add(new T.BufferGeometry(), water), vane = () => add(new T.BufferGeometry(), steel);
  const drops = new T.InstancedMesh(new T.SphereGeometry(.035, 10, 8), new T.MeshBasicMaterial({ color: C('#f2f8ff'), toneMapped: false }), DROPS); drops.frustumCulled = false; scene.add(drops);
  const ink = new T.MeshBasicMaterial({ color: C('#f4f1ea'), toneMapped: false }), grey = new T.MeshBasicMaterial({ color: C('#9aa4b4'), toneMapped: false }), hot = new T.MeshBasicMaterial({ color: tint('--n-line', '#ffb443'), toneMapped: false });
  const arrow = m => { const g = new T.Group(); add(new T.CylinderGeometry(.035, .035, 1, 12).rotateZ(-Math.PI / 2).translate(.5, 0, 0), m, 0, 0, 0, g).name = 'rod'; add(new T.ConeGeometry(.11, .24, 20).rotateZ(-Math.PI / 2), m, 0, 0, 0, g).name = 'tip'; scene.add(g); return g; };
  view.querySelectorAll('.n3d-tag').forEach(t => t.remove());
  const tags = ['arrives', 'leaves', 'push'].map(t => { const el = D.createElement('span'); el.className = 'n3d-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { t, el }; });
  B = { T, tubes: [tube(), tube()], vanes: [vane(), vane()], drops, in: arrow(ink), out: [arrow(ink), arrow(ink)], push: arrow(hot), side: arrow(grey), tags, m4: new T.Matrix4(), v3: new T.Vector3(), drawn: '' }; now = null;
}
/* the arrow from (x, y), len long, at the angle a (radians). A short one is smaller all over, so that its length stays true */
const aim = (g, x, y, len, a) => { g.visible = len > .03; g.position.set(x, y, g.position.z); g.rotation.z = a; const k = Math.min(1, len / .45), L = Math.max(.001, len - .22 * k), rod = g.getObjectByName('rod'), tip = g.getObjectByName('tip'); rod.scale.set(L, k, k); tip.scale.setScalar(k); tip.position.x = L + .1 * k; };
/* the arrow of the water that leaves runs beside its last piece, on the inside of the bend: GAP from the middle, and its end is the water's end */
const GAP = .34, beside = (d, l, gap) => { const t = d * RAD, [x, y] = at(2, d); return [x - l * Math.cos(t) - gap * Math.sin(t), y - l * Math.sin(t) + gap * Math.cos(t)]; };
function shapes(d, w) {
  const { T } = B, key = `${d.toFixed(2)} ${w}`; if (key === B.drawn) return; B.drawn = key;
  [1, -1].forEach((s, i) => { const on = i === 0 || w; B.tubes[i].visible = B.vanes[i].visible = on; if (!on) return;
    const off = w ? .075 * s : 0, pts = []; for (let k = 0; k <= 60; k++) { const [x, y] = at(-1 + 3 * k / 60, d); pts.push(new T.Vector3(x, s * y + off, 0)); }
    B.tubes[i].geometry.dispose(); B.tubes[i].geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 90, w ? .085 : .13, 14, false);
    /* the vane: a curved plate on the outside of the bend */
    const pos = [], idx = [], g = (w ? .1 : .145), t = d * RAD; for (let k = 0; k <= SEG; k++) { const a = t * k / SEG, l = -.12 + .24 * k / SEG, r = R + g, x = t ? r * Math.sin(a) + (k === 0 ? -.1 : 0) : l * 4, y = t ? R - r * Math.cos(a) : -g; for (const z of [-W2, W2]) pos.push(x, s * y + off, z); if (k < SEG) idx.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 1, 2 * k + 3, 2 * k + 2); }
    const v = new T.BufferGeometry(); v.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); v.setIndex(idx); v.computeVertexNormals(); B.vanes[i].geometry.dispose(); B.vanes[i].geometry = v; });
}
const CX = .1, CY = .35, HW = 3, HH = 2.15;
function place(c, v) { const { cam } = c, a = v.az * RAD, p = v.pol * RAD, r = V.fit(HW, HH, cam.aspect, cam.fov) + .6; cam.position.set(CX + r * Math.sin(p) * Math.sin(a), CY + r * Math.cos(p), r * Math.sin(p) * Math.cos(a)); cam.lookAt(CX, CY, 0); }
const K = 1.1 / MV;   // metres of arrow for each newton
function frame(c, dt) {
  const calm = V.RM(), k = calm || !now ? 1 : 1 - Math.exp(-dt / 140); now = now || { d: s.d }; now.d += (s.d - now.d) * k; if (Math.abs(now.d - s.d) < .05) now.d = s.d; const off = now.d !== s.d;
  if (!calm && stir > 0) { stir -= dt / 1000; ph += dt / 1000 * .55 * Math.min(1, stir); }
  const d = now.d, w = s.split, t = d * RAD; shapes(d, w);
  for (let i = 0; i < DROPS; i++) { const q = -1 + 3 * ((i / DROPS + ph / 3) % 1), [x, y] = at(q, d), g = w && i % 2 ? -1 : 1, a = i * 2.4, r = (w ? .05 : .085) * Math.sqrt((i * .618) % 1); B.drops.setMatrixAt(i, B.m4.makeTranslation(x - r * Math.sin(a) * Math.sin(t * Math.min(1, Math.max(0, q))), g * (y + r * Math.sin(a)) + (w ? .075 * g : 0), r * Math.cos(a))); }
  B.drops.instanceMatrix.needsUpdate = true;
  const len = MV * K * (w ? .5 : 1), [ox, oy] = beside(d, len, GAP); aim(B.in, -IN + .35, -GAP, MV * K, 0); B.out.forEach((g, i) => { const z = i ? -1 : 1; if (i && !w) { g.visible = false; return; } aim(g, ox, z * oy + (w ? .075 * z : 0), len, z * t); });
  const vx = R + .2, vy = w ? 0 : -.55; aim(B.push, vx, vy, push(d) * K, 0); aim(B.side, vx, vy, side(d, w) * K, -Math.PI / 2);
  B.push.position.z = B.side.position.z = W2 + .1; return off || (!calm && stir > 0);
}
/* the words stand clear of their arrows: "arrives" under its own, "leaves" on the far side of its own from the water, "push" past its tip while it is short, then under it */
function drawn(c) { const w = c.view.clientWidth, h = c.view.clientHeight, d = now ? now.d : s.d, t_ = d * RAD, P_ = push(d) * K, py = s.split ? 0 : -.55;
  const spot = { arrives: [-IN + .9, -GAP - .28, 0], leaves: [...beside(d, MV * K * (s.split ? .25 : .5), GAP + .26 + .24 * Math.sin(t_)), 0], push: P_ < .9 ? [R + .64 + P_, py, W2] : [R + .3 + P_ / 2, py - .28, W2] };
  for (const t of B.tags) { const p = B.v3.set(...spot[t.t]).project(c.cam), tw = t.w || (t.w = t.el.offsetWidth), x = Math.min(w - tw / 2 - 4, Math.max(tw / 2 + 4, (p.x + 1) * w / 2)), y = (1 - p.y) * h / 2, ok = y > 9 && y < h - 9 && (t.t !== 'push' || P_ > .12);
    t.el.style.visibility = ok ? '' : 'hidden'; t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }

/* ---------- the panel ---------- */
function made(b) { box = b; $('#n3d-d').oninput = e => { fresh = false; bend(s, +e.target.value); all(); }; $('[data-n=one]').onclick = () => { fresh = false; s.split = false; B && (B.drawn = ''); all(); }; $('[data-n=two]').onclick = () => { fresh = false; s.split = true; B && (B.drawn = ''); all(); }; $('[data-n=new]').onclick = () => { s = start(); fresh = true; if (B) B.drawn = ''; all(); }; }
function opened() { now = null; if (B) B.drawn = ''; all(); }
V.start(() => { panel = V.panel({ id: 'n3d', title: 'Bend the jet', label: '3D view: a jet of water meets a curved vane and leaves in another direction.', closeLabel: 'Close the 3D view', css: CSS, say: SAY, side: SIDE,
  button: () => 'Bend the jet', when: () => { const k = formOf(V.step(), P, answered()); return k && `${k} ${root.__lesson.idx()}`; }, home: () => HOME, build, place, frame, drawn, made, opened });
  /* the answer changes nothing that view3d.js watches: a comment put into the picture and taken out makes it look (as t3 does) */
  let knew = answered(); const peek = () => { if (knew === answered()) return; knew = answered(); const p = D.querySelector('#u-ws .pic'); if (p) { const x = D.createComment(''); p.append(x); x.remove(); } };
  for (const e of ['click', 'submit', 'keyup']) D.addEventListener(e, () => setTimeout(peek, 0)); });
root.T5Bend3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(), state: () => ({ ...(panel ? panel.state() : {}), s: { ...s, got: { ...s.got } }, said, shown: now && { ...now } }) };
})(typeof window !== 'undefined' ? window : globalThis);
