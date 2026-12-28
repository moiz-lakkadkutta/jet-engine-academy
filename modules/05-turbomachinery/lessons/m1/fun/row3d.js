/* m1 · "One row of blades", something in 3D to play with (window.M1Row3D). A panel over the Watch (kit/fun/view3d.js).
   The fan's ring of blades, cut open and laid flat, as in pics/cascade.js: the air comes from the left, straight along the axis,
   the blades sweep past towards the reader, and the air leaves with some of their motion in it: swirl.
   Euler with no swirl coming in: the work on each kilogram = blade speed × swirl. So it is drawn as a box: as wide as the blade
   speed, as tall as the swirl, and its area is the work. All boxes with one area have their corner on one curve.
   Two levers, three things to find: the work wanted (calc.js, M.dh) with a fast row, the same with a slow row, and none at all.
   Where: step 6 (P.tip), which asks nothing, and step 7 (P.noSwirl) once its question is answered (kit/fun/find.js).
   No number, no angle and no limit is shown: later steps and the design task ask for them.
   The blades are drawn for the job the levers ask of them: their mean line turns from the angle at which the air meets them to the one
   at which it leaves, as the moving blade sees it. More bend, more curved. The air never crosses a blade.
   Assumptions, said on the panel: air straight in, its speed along the axis unchanged, one distance from the axis, not to scale, and no limit to the bend (the Do asks for it).
   The rules without a screen are pure functions, for test/row3d.mjs. */
(function (root) {
'use strict';
const M = root.M1, T = M.T, Cx = M.Cx;

/* ---------- the rules ---------- */
const NOTCH = .05;                                       // one notch of a lever: a twentieth of the fan's own blade speed, or of its own swirl
const LEVER = { u: [12, 24], b: [0, 34] };               // 0.6 to 1.2 times the blade speed, 0 to 1.7 times the swirl: the work wanted is in reach at every speed
const SLOW = 15, FAST = 20, NEAR = .05;                  // chosen: slow is at most 3/4 of the fan's own speed, fast is that speed or more; "the work wanted" is within a twentieth
const FINDS = ['Fast row, full work', 'Slow row, same work', 'Spinning, no work'];
const fresh = () => ({ u: 18, b: 9, moved: false, found: [false, false, false], just: -1 });
const speed = s => s.u * NOTCH * T.U, swirl = s => s.b * NOTCH * T.Vt;   // m/s
const work = s => speed(s) * swirl(s);                                   // J/kg
const level = s => { const k = work(s) / M.dh; return s.b === 0 ? 'none' : k < 1 - NEAR - 1e-9 ? 'too little' : k > 1 + NEAR + 1e-9 ? 'too much' : 'just right'; };
const pace = s => s.u <= SLOW ? 'slow' : s.u >= FAST ? 'fast' : 'medium';
const bend = s => s.b === 0 ? 'none' : s.b <= 12 ? 'a little' : s.b <= 22 ? 'some' : 'a lot';
const all = s => s.found.every(Boolean);
function set(s, n) { for (const k of ['u', 'b']) if (n[k] != null) s[k] = Math.min(LEVER[k][1], Math.max(LEVER[k][0], Math.round(n[k]))); s.moved = true; s.just = -1; return s; }
/* which of the three this is, or -1 */
const spot = s => s.b === 0 ? 2 : level(s) !== 'just right' ? -1 : { fast: 0, slow: 1, medium: -1 }[pace(s)];
/* the lever has been let go: a find counts now, not while a finger slides past it */
const rest = s => { const i = spot(s); if (i >= 0 && !s.found[i]) { s.found[i] = true; s.just = i; } return s; };
/* the next thing to find and the move that leads there */
function advice(s) {
  const f = s.found, i = !f[0] && (f[1] || s.u > SLOW) ? 0 : !f[1] ? 1 : f[2] ? -1 : 2; if (i < 0) return null; if (i === 2) return [2, 'b0'];
  return i === 0 && s.u < FAST ? [0, 'u+'] : i === 1 && s.u > SLOW ? [1, 'u-'] : [i, work(s) < M.dh ? 'b+' : 'b-'];
}
const MOVE = { 'u+': 'Now turn the row faster.', 'u-': 'Now slow the row down. Can you still get that work?', 'b+': 'Bend it more, up to the mark on the work bar.', 'b-': 'Bend it less, down to the mark on the work bar.', b0: 'Now keep the blades spinning, but do no work at all.' };
/* the one line: what is true now, then what to do next */
function say(s) {
  if (!s.moved) return 'The blades sweep past, and the air leaves bent the way they go: that is swirl. Bend it more: what happens to the work?';
  const l = level(s), is = l === 'none' ? 'The blades slice through, and the air leaves straight. No work at all!' : l === 'too little' ? 'The air leaves bent, so work was done on it, but too little.' : l === 'too much' ? 'That is more work than we want.'
    : { fast: 'A fast row needs less bend for the work we want.', slow: 'A slow row does the same work, but needs more bend.', medium: 'Just the work we want, at a medium speed.' }[pace(s)];
  const a = advice(s); return `${s.just >= 0 ? 'Found it! ' : ''}${is} ${a ? MOVE[a[1]] : 'All three found. Play on!'}`;
}
/* the blade's mean line, and the way of the air as the blade sees it: how far across (z) it is at x behind the leading edge. U, V in m/s */
const CHORD = .66;                                       // along the axis; the blades stand 1 apart, as in the drawing
const seen = (U, V) => { const a = Math.atan(U / Cx), e = Math.atan((U - V) / Cx), k = (e - a) / CHORD, lc = Math.log(Math.cos(a)), at = x => a + k * Math.min(CHORD, Math.max(0, x)), mid = x => Math.abs(k) < 1e-6 ? -Math.tan(a) * x : (Math.log(Math.cos(a + k * x)) - lc) / k;
  return { a, e, at, z: x => x <= 0 ? -Math.tan(a) * x : x <= CHORD ? mid(x) : mid(CHORD) - Math.tan(e) * (x - CHORD), swirl: x => U - Cx * Math.tan(at(x)) }; };   // swirl: for someone standing still, plus the way the blades go
/* the step on the screen has the panel: P.tip, where nothing is asked, and P.noSwirl after the answer */
const formOf = (step, P, told) => !step ? null : step.pic === P.tip && !step.ask ? 'tip' : step.pic === P.noSwirl && told ? 'noSwirl' : null;
const PURE = { fresh, speed, swirl, work, set, spot, rest, advice, say, seen, formOf };
if (typeof document === 'undefined') { root.M1Row3D = PURE; return; }

const D = document, V = root.JetView3D;
if (!V || !root.Jet3D) return;
const icon = V.icon;
const HOME = { az: -14, pol: 46, zoom: 1 };
const css = k => getComputedStyle(D.body).getPropertyValue(k).trim();
const WANT = 1 / (NOTCH * NOTCH * LEVER.u[1] * LEVER.b[1]), pc = v => 100 * v + '%';   // the bars and the box: 100 % is the lever's end; the work wanted as a part of the most there is
const CURVE = Array.from({ length: 25 }, (_, i) => { const x = WANT + (1 - WANT) * i / 24; return [100 * x, 100 - 100 * WANT / x]; }).join('L');
const CSS = `
@media (max-width:599.98px){.r3d .jv-view{flex-basis:auto;min-height:clamp(170px,calc(100dvh - 436px),420px)}}
.r3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 4px var(--stage)}
.jv button.r3d-hold{position:absolute;right:4px;top:4px;border:0;background:var(--stage)}.jv button.r3d-hold[aria-pressed=true]{background:var(--ink);color:var(--stage)}
.r3d-say{display:grid;align-items:center;min-height:64px;padding:0 var(--sp-3);text-align:center;font-size:15px;line-height:1.35}.r3d-say p{text-wrap:balance}
.r3d-low{width:min(100% - 24px,740px);margin:0 auto;display:grid;gap:var(--sp-1);font-size:14px}.r3d p{margin:0}
.r3d-now{display:grid;grid-template-columns:minmax(0,1fr) 112px;gap:var(--sp-4)}
.r3d-now p{line-height:18px;white-space:nowrap}
.r3d-r .tr{display:block;position:relative;height:10px;margin-bottom:3px;background:var(--stage-raise)}.r3d-r s{position:absolute;inset:0 auto 0 0}
[data-r=u] s{background:var(--q-blade)}[data-r=b] s{background:repeating-linear-gradient(115deg,var(--q-swirl) 0 6px,color-mix(in srgb,var(--q-swirl) 55%,var(--stage)) 6px 9px)}[data-r=w] s{background:var(--fun-fuel)}
[data-r=w] .tr::after{content:"";position:absolute;top:-3px;bottom:-3px;left:${pc(WANT)};margin-left:-1px;border-left:2px dashed var(--ink)}
.r3d-box{display:grid;grid-template-rows:18px 1fr;text-align:center}
.r3d-box div{position:relative;background:var(--stage-raise)}
.r3d-box s{position:absolute;left:0;bottom:0;box-sizing:border-box;border-bottom:4px solid var(--q-blade);border-left:4px dashed var(--q-swirl);background:color-mix(in srgb,var(--fun-fuel) 62%,transparent)}
.r3d-box svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.r3d-box path{fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:4 3;vector-effect:non-scaling-stroke}
.r3d-ls{display:grid;gap:0 var(--sp-5)}
.r3d-l label{display:flex;justify-content:space-between;line-height:18px;font-weight:500}.r3d-l i{font-style:normal;color:var(--ink-2)}
.r3d-l input{display:block;width:100%;height:var(--ctl-h);margin:-9px 0 -3px;touch-action:pan-y}#r3d-u{accent-color:var(--q-blade)}#r3d-b{accent-color:var(--q-swirl)}
.r3d-f{list-style:none;display:flex;flex-wrap:wrap;gap:0 var(--sp-4);margin:0;padding:0;line-height:22px}
.r3d-f li{display:flex;align-items:center;gap:5px}.r3d-f svg{width:16px;fill:none;stroke:var(--ink-2);stroke-width:2}
.r3d-f .got{font-weight:600}.r3d-f .got svg{stroke:var(--fun-flow);stroke-width:3}
.r3d-note{padding:var(--sp-2) var(--sp-4) 0;text-align:center;font-size:14px;color:var(--ink-2)}
@media (min-width:600px) and (min-height:600px){.r3d-say{font-size:17px}.r3d-low{gap:var(--sp-2)}.r3d-ls{grid-template-columns:1fr 1fr}.r3d-now{grid-template-columns:minmax(0,1fr) 170px}}`;
const row = (k, name) => `<p class="r3d-r" data-r="${k}"><b>${name}:</b> <span></span><span class="tr" aria-hidden="true"><s></s></span></p>`;
const lever = (k, name, a, b) => `<div class="r3d-l"><label for="r3d-${k}"><i aria-hidden="true">${a}</i>${name}<i aria-hidden="true">${b}</i></label><input id="r3d-${k}" type="range" min="${LEVER[k][0]}" max="${LEVER[k][1]}"></div>`;
const SIDE = `<div class="r3d-low"><div class="r3d-now"><div>${row('u', 'blade speed')}${row('b', 'swirl left in the air')}${row('w', 'work on each kilogram')}</div>
<div class="r3d-box" aria-hidden="true"><p>area = work</p><div><s></s><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${CURVE}"/></svg></div></div></div>
<div class="r3d-ls">${lever('u', 'How fast the row turns', 'slow', 'fast')}${lever('b', 'How far the blades bend the air', 'none', 'far')}</div>
<ul class="r3d-f" aria-label="Three things to find"></ul></div>
<p class="r3d-note">The box is as wide as the blade speed and as tall as the swirl. If its corner touches the dashed curve, it holds the work we want. Simplified: a ring of blades, cut open and laid flat, at one distance from the middle. The air comes straight in. Not to scale. These blades bend the air as far as you ask; real ones cannot.</p>`;

/* ---------- what is going on ---------- */
let box, panel = null, s = fresh(), held = false, B = null;
const $ = q => box.querySelector(q), put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
function show() {
  const wide = pc(s.u / LEVER.u[1]), tall = pc(s.b / LEVER.b[1]), e = $('.r3d-box s').style;
  for (const [k, word, part] of [['u', pace(s), wide], ['b', bend(s), tall], ['w', level(s), pc(work(s) / M.dh * WANT)]]) { put($(`[data-r=${k}] b + span`), word); $(`[data-r=${k}] s`).style.width = part; const r = $('#r3d-' + k); if (r) { r.value = s[k]; r.setAttribute('aria-valuetext', word); } }
  e.width = wide; e.height = tall; e.visibility = s.b ? '' : 'hidden';
  $('.r3d-f').innerHTML = FINDS.map((t, i) => s.found[i] ? `<li class="got">${icon('M4 12l6 6L20 6')}<span>${t}<span class="vh">, found</span></span></li>` : `<li>${icon('M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16')}${t}</li>`).join('');
  $('.r3d-hold').hidden = V.RM(); $('.r3d-hold').ariaPressed = held;
  put($('.r3d-say p'), say(s)); if (panel) panel.ask();
}

/* ---------- the scene: x along the axis, z the way the blades go, one unit from blade to blade ---------- */
const TALL = .6, PACE = 1 / 280, N = 14, ZB = 1.75, ZA = 2, X0 = -1.5, X1 = 2.25, GAP = .34, DOTS = 420, LIFT = .7, TX = CHORD + .12, LONG = 1.05, SIZE = LONG / Cx;   // the blades' height; units a second per m/s; points along a blade; how far the blades and the air reach; the air's spacing; the arrows' height, where the exit's begin, how far they run, and units per m/s for both
const soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function build(c) {
  const { T: H, J, scene } = c, lin = h => new H.Color(h).convertSRGBToLinear(), std = (h, m, r) => new H.MeshStandardMaterial({ color: lin(h), metalness: m, roughness: r, side: H.DoubleSide }), flat = h => new H.MeshBasicMaterial({ color: lin(h), toneMapped: false, side: H.DoubleSide });
  const add = o => { o.frustumCulled = false; scene.add(o); return o; }, sun = new H.DirectionalLight(0xfff0dc, 1.8); sun.position.set(-6, 4, 3); scene.add(sun);
  scene.background = J.canvasTex(1, 256, g => { const q = g.fillStyle = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, css('--fun-sky-3')); q.addColorStop(1, css('--fun-sky')); g.fillRect(0, 0, 1, 256); }, true);
  /* the ring the blades stand on, laid flat */
  add(new H.Mesh(new H.BoxGeometry(CHORD + .5, .14, 2 * ZB + 1.3), std('#2c3d57', .6, .6))).position.set(CHORD / 2, -.07, 0);
  /* one blade, its points laid by shape(): the sides, and the cut face on top */
  const loop = 2 * N + 2, points = n => new H.BufferGeometry().setAttribute('position', new H.BufferAttribute(new Float32Array(n * 3), 3)), sides = points(2 * loop), face = points(loop), si = [], fi = [];
  for (let i = 0; i < loop; i++) { const j = (i + 1) % loop; si.push(i, j, i + loop, j, j + loop, i + loop); } for (let i = 0; i < N; i++) { const d = loop - 1 - i; fi.push(i, i + 1, d, i + 1, d - 1, d); } sides.setIndex(si); face.setIndex(fi);
  const rows = [[sides, std('#b9c6d6', .95, .24)], [face, flat(css('--fun-case'))]].map(([g, m]) => add(new H.InstancedMesh(g, m, 6)));
  /* the air: a short streak along its own way, pale as it comes, in the swirl's colour as far as it swirls */
  const air = add(new H.InstancedMesh(new H.CapsuleGeometry(.026, .11, 2, 7).rotateZ(Math.PI / 2), flat('#fff'), DOTS)); air.setColorAt(0, new H.Color());
  /* arrows along z; and behind the row where the air would go unbent, and where it goes */
  const head = new H.ConeGeometry(.15, .3, 24).rotateX(Math.PI / 2).translate(0, 0, .15), rod = new H.CylinderGeometry(.05, .05, 1, 12).rotateX(Math.PI / 2).translate(0, 0, .5);
  const arrow = h => { const g = new H.Group(), m = flat(h), body = new H.Mesh(rod, m), tip = new H.Mesh(head, m); scene.add(g.add(body, tip)); return { g, body, tip }; };
  for (let x = .05; x < LONG; x += .16) add(new H.Mesh(new H.BoxGeometry(.09, .03, .035), flat(css('--ink')))).position.set(TX + x, LIFT, 0);
  const way = add(new H.Mesh(new H.BoxGeometry(1, .04, .06).translate(.5, 0, 0), flat(css('--q-swirl')))); way.position.set(TX, LIFT, 0);
  B = { sides, face, rows, air, way, aU: arrow(css('--q-blade')), aV: arrow(css('--q-swirl')), tags: [...box.querySelectorAll('.r3d-tag')].map(el => ({ el, p: new H.Vector3() })), PALE: lin(css('--fun-text-2')), PINK: lin(css('--q-swirl')), col: new H.Color(),
    now: null, gone: 0, far: 0, m4: new H.Matrix4(), q: new H.Quaternion(), up: new H.Vector3(0, 1, 0), v3: new H.Vector3(), z3: new H.Vector3() };
}
/* row, air and arrows fit from every side */
function place(c, v) { const { cam } = c, d = Math.PI / 180;
  cam.position.setFromSphericalCoords(V.fit(2.15, 1.25, cam.aspect, cam.fov) + .3, v.pol * d, v.az * d).add(B.v3.set(.5, .15, 0)); cam.lookAt(B.v3); }
/* the blade for these speeds: the mean line, and a wing's thickness on both sides of it */
function shape(w) {
  const a = B.sides.attributes.position, f = B.face.attributes.position, n = f.count;
  for (let i = 0; i <= N; i++) { const t = i / N, x = t * CHORD, b = w.at(x), h = .056 * (2.969 * Math.sqrt(t) - 1.26 * t - 3.516 * t * t + 2.843 * t ** 3 - 1.015 * t ** 4), nx = Math.sin(b) * h, nz = Math.cos(b) * h;
    for (const [j, k] of [[i, 1], [n - 1 - i, -1]]) { const p = y => [x + k * nx, y, w.z(x) + k * nz]; a.setXYZ(j, ...p(0)); a.setXYZ(j + n, ...p(TALL)); f.setXYZ(j, ...p(TALL)); } }
  a.needsUpdate = f.needsUpdate = true; B.sides.computeVertexNormals();
}
/* an arrow the way the blades go, len long, from its middle or its tail */
function lay({ g, body, tip }, x, y, z, len) { const h = Math.min(1, len / .35), rod = len - .3 * h; g.visible = len > .01; g.position.set(x, y, z); body.scale.set(h, h, Math.max(.001, rod)); tip.position.z = rod; tip.scale.set(h, h * .4, h); }
function frame(c, dt) {
  const calm = held || V.RM(), want = { U: speed(s), V: swirl(s) }, k = calm || !B.now ? 1 : 1 - Math.exp(-dt / 90), { m4, q, up, v3, z3, col } = B; let going = false, fresh = !B.now;
  if (!B.now) B.now = { ...want }; for (const n in want) { const d = want[n] - B.now[n]; if (!d) continue; fresh = true; if (Math.abs(d) < .4 || k === 1) B.now[n] = want[n]; else { B.now[n] += d * k; going = true; } }
  const { U, V: W } = B.now, sec = calm ? 0 : dt / 1000, w = seen(U, W); if (fresh) shape(w);
  B.gone += U * PACE * sec; B.far += Cx * PACE * sec; const row = B.gone % 1;
  /* the blades: the row goes on for ever, so they rise at its far end and sink at the near one */
  const mid = w.z(CHORD) / 2; let n = 0; for (let i = -4; i < 7 && n < 6; i++) { const z = row + i, e = soft((ZB - Math.abs(z + mid)) / .3); if (e < .01) continue; m4.makeScale(1, e, 1).setPosition(0, 0, z); for (const o of B.rows) o.setMatrixAt(n, m4); n++; }
  for (const o of B.rows) { o.count = n; o.instanceMatrix.needsUpdate = true; }
  /* the air: on lines that lie still between two blades as the blade sees them, so for the reader it goes straight, then bent */
  n = 0; for (let j = 0; j < 4; j++) for (let x = X0 + ((B.far + j * GAP / 4) % GAP); x < X1; x += GAP) { const z0 = row + (j % 2 ? .3 : .7) + w.z(x), sw = w.swirl(x), e = soft((x - X0) / .35) * soft((X1 - x) / .35), y = j < 2 ? .16 : .4; q.setFromAxisAngle(up, -Math.atan2(sw, Cx)); col.copy(B.PALE).lerp(B.PINK, Math.min(1, sw / (.6 * T.Vt)));
    for (let z = z0 - Math.floor(z0 + ZA); z < ZA && n < DOTS; z++) { const r = e * soft((ZA - Math.abs(z)) / .3); B.air.setMatrixAt(n, m4.compose(v3.set(x, y, z), q, z3.setScalar(r + 1e-4))); B.air.setColorAt(n++, col); } }
  B.air.count = n; B.air.instanceMatrix.needsUpdate = B.air.instanceColor.needsUpdate = true;
  /* the arrows: blade speed and swirl to one scale */
  const over = W * SIZE, L = U * SIZE, end = TX + LONG, [u, v, a] = B.tags; lay(B.aU, -.42, .05, -L / 2, L); lay(B.aV, end, LIFT, 0, over); B.way.rotation.y = -Math.atan2(over, LONG); B.way.scale.x = Math.hypot(over, LONG);
  u.p.set(-.42, .05, L / 2 + .14); v.p.set(end, LIFT, over + .2); a.p.set(-1.1, .5, -1.5);
  return going || !calm;
}
/* the names, where the things are on the screen. One that would leave the view or touch another waits */
function drawn(c) {
  const w = c.view.clientWidth, h = c.view.clientHeight, up = [];
  ['blade speed', s.b ? 'swirl' : 'no swirl', 'air comes straight in'].forEach((t, i) => put(B.tags[i].el, t));
  if (!$('.r3d-hold').hidden) up.push({ x: w - 26, y: 26, w: 44, h: 44 });
  for (const g of B.tags) { const p = B.v3.copy(g.p).project(c.cam), tw = g.el.offsetWidth, e = tw / 2 + 4, x = Math.min(w - e, Math.max(e, (p.x + 1) * w / 2)), y = Math.min(h - 10, (1 - p.y) * h / 2);
    const ok = Math.abs(p.x) < 1 && y > 9 && !up.some(q => Math.abs(q.x - x) < (q.w + tw) / 2 + 5 && Math.abs(q.y - y) < (q.h + 14) / 2 + 1);
    g.el.style.visibility = ok ? '' : 'hidden'; if (ok) up.push({ x, y, w: tw, h: 14 }); g.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; }
}

/* ---------- the panel ---------- */
function made(b) { box = b; $('.jv-view').insertAdjacentHTML('beforeend', '<span class="r3d-tag" aria-hidden="true"></span>'.repeat(3) + '<button type="button" class="ic r3d-hold" aria-label="Hold it still">' + icon('M8 5v14M16 5v14') + '</button>'); $('.r3d-hold').onclick = () => { held = !held; show(); };
  for (const k of ['u', 'b']) { const r = $('#r3d-' + k); r.oninput = () => { set(s, { [k]: +r.value }); show(); }; r.onchange = () => { rest(s); show(); }; } }
const when = () => { const l = root.__lesson, on = V.step(); if (!l || !on) return null; const k = formOf({ pic: on, ask: l.B[l.idx()].ask }, root.M1P, !!root.JetFind && root.JetFind.told()); return k && `${k} ${l.idx()}`; };
V.start(() => { panel = V.panel({ id: 'r3d', title: 'One row of blades', label: '3D row of fan blades with air passing through.', closeLabel: 'Close One row of blades', css: CSS, say: '<div class="r3d-say"><p role="status"></p></div>', side: SIDE,
  button: () => 'Play with the blades', when, home: () => HOME, build, place, frame, drawn, made, opened: show });
  /* the panel's button listens to the picture and the address, and the answer at step 7 changes neither. It does draw the question's box
     again: when that has changed when(), the page's route is written again, as it is, which wakes the button and changes nothing. By its place, since
     step 1's picture has a part of class ask too */
  const ask = D.querySelector('#lesson-main>.ask'); let was = when(); if (ask) new MutationObserver(() => { const now = when(); if (now !== was) { was = now; D.body.dataset.route = D.body.dataset.route; } }).observe(ask, { childList: true, attributes: true, attributeFilter: ['hidden'] }); });
root.M1Row3D = { state: () => ({ ...(panel ? panel.state() : {}), s: { ...s, found: s.found.slice() }, held, said: box ? $('.r3d-say p').textContent : '' }),
  parts: () => B };   // for the tests: what is drawn
})(typeof window !== 'undefined' ? window : globalThis);
