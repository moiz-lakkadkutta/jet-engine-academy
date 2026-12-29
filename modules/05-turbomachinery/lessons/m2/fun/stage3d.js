/* m2 · one turbine stage in 3D whose three numbers you move (window.M2Stage3D): a ring of still vanes and a turning wheel of blades. Every blade takes
   the shape that the numbers ask for. A panel over the Watch (kit/fun/view3d.js), in three forms:
     flow    step 7: φ and ψ. Slow flow lays the blades flat, more work bends them more; then give it the numbers of our own stage.
     share   steps 9 and 10: R alone. Find the impulse stage, and the stage whose vanes and blades are mirror images.
     match   steps 15 and 17: a mystery stage stands over yours as a gold shape. Match it with all three numbers and learn what it is.
   Never at a step that asks a question (2, 4, 5, 8, 11, 13, 14, 16), and nothing here gives a later answer: no angle in degrees, no radius, no
   number of stages; step 7 shows no R (step 11 asks for our stage's), and step 9 keeps ψ at 1.
   The flow's directions are the lesson's own (steps 9, 12 and 13): swirl before the rotor 1 − R + ψ/2, after it 1 − R − ψ/2, both in blade speeds, over φ.
   Our stage's numbers are calc.js's; the other mystery stages are made up, inside the usual ranges Practise gives, and the panel says so.
   The rules without a screen are pure functions, for test/stage3d.mjs. */
(function (root) {
'use strict';
const M = root.M2, H = M.hpt, r2 = v => Math.round(v * 100) / 100;

/* ---------- the rules ---------- */
/* the tangents of the flow at each edge: vane in, vane out (as it stands still), blade in, blade out (as it moves). + is the way the blade moves */
const slopes = (phi, psi, R) => { const v1 = 1 - R + psi / 2, v2 = 1 - R - psi / 2; return { vane: [v2 / phi, v1 / phi], blade: [(v1 - 1) / phi, (v2 - 1) / phi], v1, v2 }; };
const deg = t => Math.atan(t) * 180 / Math.PI, bend = ([a, b]) => Math.abs(deg(a) - deg(b)), lean = ([a, b]) => Math.abs(deg((a + b) / 2));
const NUM = { phi: { l: 'φ', w: 'flow', lo: .4, hi: 1.2, by: .01 }, psi: { l: 'ψ', w: 'work', lo: .4, hi: 2.2, by: .01 }, R: { l: 'R', w: 'share', lo: 0, hi: .8, by: .01 } };
const USES = { flow: ['phi', 'psi'], share: ['R'], match: ['phi', 'psi', 'R'] }, START = { flow: { phi: .9, psi: .7 }, share: { phi: .55, psi: 1, R: .75 }, match: { phi: .8, psi: 1.2, R: .5 } };
/* in form flow the gas leaves without swirl, so R follows from ψ and stays 0 or more: ψ ends at 2 there */
const top = (form, k) => form === 'flow' && k === 'psi' ? 2 : NUM[k].hi, full = (form, n) => form === 'flow' ? { ...n, R: 1 - n.psi / 2 } : n;
const OURS = { phi: r2(H.phi), psi: r2(H.psi), R: r2(H.R) };
const MYSTERY = [{ n: { phi: .6, psi: 1, R: .5 }, is: 'a gentle stage. Its vanes and blades are mirror images.' }, { n: OURS, ours: true, is: 'our own stage, from ESN 011!' }, { n: { phi: .45, psi: 2, R: 0 }, is: 'an impulse stage, as in some steam turbines. The vanes do it all.' }, { n: { phi: 1, psi: 2, R: .5 }, is: 'a low-pressure turbine stage. Slow blades, a lot of work.' }];
const NEAR = { phi: .04, psi: .08, R: .04 }, off = (k, n, to) => { const d = n[k] - to[k]; return Math.abs(d) <= NEAR[k] + 1e-9 ? 0 : Math.sign(d); };
const goals = { flow: [{ t: 'our own stage', ok: n => !off('phi', n, OURS) && !off('psi', n, OURS) }], share: [{ t: 'impulse stage', ok: n => n.R <= .005 }, { t: 'mirror images', ok: n => Math.abs(n.R - .5) <= .015 }] };
/* the panel's form at a step, by the step's picture */
const formOf = (p, P) => p && (p === P.phi ? 'flow' : [P.react, P.fanR].includes(p) ? 'share' : [P.smith, P.end].includes(p) ? 'match' : null) || null;
const PURE = { slopes, bend, lean, NUM, USES, START, top, full, OURS, MYSTERY, NEAR, off, goals, formOf };
if (typeof document === 'undefined') { root.M2Stage3D = PURE; return; }

const D = document, V = root.JetView3D, f = root.LP.f, P = root.M2P;
if (!V || !root.Jet3D) return;
const HOME = { az: -14, pol: 56, zoom: .9 }, css = (n, or) => getComputedStyle(D.body).getPropertyValue(n).trim() || or;
const CSS = `
.g3d{--c-phi:var(--q-axial);--c-psi:var(--q-swirl);--c-R:var(--fun-violet,#bda6ff)}
.g3d .jv-view{cursor:grab}
.g3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.g3d-say{display:grid;align-items:center;min-height:64px;margin:0 auto;max-width:44em;padding:0 var(--sp-4);text-align:center;font-size:15px;line-height:1.35}.g3d-say p{margin:0;text-wrap:balance}
.g3d-low{width:100%;max-width:620px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3);display:grid;gap:var(--sp-1)}
.g3d-r{display:grid;grid-template-columns:92px 44px minmax(0,1fr) 44px;gap:6px;align-items:center;min-height:46px;padding-left:8px;border-left:5px solid var(--c)}
.g3d-r label{display:grid;font-size:14px;line-height:1.25;color:var(--ink-2)}.g3d-r label b{font:500 17px/1.25 var(--f-mono);color:var(--ink)}
.g3d-r input{width:100%;height:var(--ctl-h);margin:0;accent-color:var(--c);cursor:pointer;touch-action:pan-y}.g3d-r button{min-width:44px;padding:0;font-family:var(--f-mono);font-size:18px}
.g3d-bar{display:flex;height:26px;margin:0 0 2px;border-radius:6px;overflow:hidden;font-size:14px;line-height:26px;font-weight:600;white-space:nowrap}.g3d-bar span{flex:0 0 auto;overflow:hidden;text-align:center;box-sizing:border-box}
.g3d-bar .v{background:var(--stage-raise);color:var(--ink);border:1px solid var(--ink-2);line-height:24px}.g3d-bar .r{background:var(--c-R);color:#1a1030}
.g3d-go{width:100%}
.g3d-found{margin:0;display:flex;justify-content:center;flex-wrap:wrap;gap:2px var(--sp-4);font-size:14px;min-height:20px}
.g3d-note{margin:0;padding:var(--sp-1) var(--sp-4) 0;text-align:center;font-size:14px;line-height:1.35;color:var(--ink-2)}
@media (max-width:599px) and (min-height:640px){.g3d .jv-view{flex-basis:216px}}
@media (max-width:599px) and (min-height:640px) and (max-height:663px){body[data-g3d=match] .g3d .jv-view{flex-basis:188px}}
@media (min-width:600px) and (min-height:700px){.g3d-say{font-size:16px;min-height:56px}}`;
const SAY = '<div class="g3d-say"><p role="status"></p></div>';
const row = k => `<div class="g3d-r" data-k="${k}" style="--c:var(--c-${k})"><label for="g3d-${k}"><span>${NUM[k].l} · ${NUM[k].w}</span><b></b></label><button type="button" data-by="-1" aria-label="${NUM[k].l} a little lower">−</button><input id="g3d-${k}" type="range" min="${NUM[k].lo}" max="${NUM[k].hi}" step="${NUM[k].by}"><button type="button" data-by="1" aria-label="${NUM[k].l} a little higher">+</button></div>`;
const SIDE = `<div class="g3d-low"><div class="g3d-bar" aria-hidden="true"><span class="v">vanes</span><span class="r">blades: R</span></div>${Object.keys(NUM).map(row).join('')}<button type="button" class="go g3d-go"></button><p class="g3d-found"></p></div><p class="g3d-note"></p>`;

/* ---------- what is going on ---------- */
let box, panel = null, B = null, key = '', form = 'flow', num = { ...START.flow }, shown = null, found = [], which = 0, solved = false, told = '', tries = 0, drag = '', drag0 = 0;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)], val = v => f(v, 2);
const tell = t => { if (t !== told) { told = t; $('.g3d-say p').textContent = t; } };
const HELLO = { flow: 'Move φ and ψ, and watch the blades change shape. What makes them bend the most?', share: 'R is the moving blades’ share. Slide it all the way down. What happens to the blades?', match: 'The gold shape is a mystery stage. Move your blades until they fit, then compare.' };
/* what the last move did, in words */
function answer(k, was) {
  const g = (goals[form] || []).findIndex(x => x.ok(num));
  if (form === 'flow') { if (g === 0) return `That is our own stage: φ ${val(OURS.phi)} and ψ ${val(OURS.psi)}. Look how far its moving blades bend.`;
    if (k === 'phi') return num.phi < was ? 'Slower flow: the back edges of the blades lie flatter.' : 'Faster flow: the back edges of the blades stand up straighter.'; return num.psi > was ? 'More work: the moving blades bend more.' : 'Less work: the moving blades bend less.'; }
  if (g === 0) return 'An impulse stage! The still vanes make the whole change. The moving blades only turn the gas, like a cup.'; if (g === 1) return 'Half and half: vanes and blades are mirror images of each other.';
  return num.R < was ? num.R < .5 ? 'The vanes do more now. The moving blades look more and more like cups.' : 'The vanes take over some of the change.' : num.R > .5 ? 'The moving blades do most of it. The vanes hardly speed up the gas.' : 'The moving blades take over some of the change.';
}
const HINT = { phi: ['The mystery stage has a slower flow: lower φ.', 'The mystery stage has a faster flow: raise φ.'], psi: ['Its moving blades bend less: lower ψ.', 'Its moving blades bend more: raise ψ.'], R: ['Its vanes do more: lower R.', 'Its moving blades do more: raise R.'] };
function compare() {
  if (solved) { which = (which + 1) % MYSTERY.length; solved = false; tries = 0; num = { ...START.match }; range(); tell('A new mystery stage. Move your blades until they fit, then compare.'); shape(); return all(); }
  const to = MYSTERY[which].n, bad = USES.match.filter(k => off(k, num, to)); tries++;
  if (!bad.length) { solved = true; if (!found.includes(which)) found.push(which); num = { ...to }; range(); tell(`It fits! This is ${MYSTERY[which].is}`); shape(); }
  else { const k = bad[0]; tell(`${bad.length === 3 ? 'Not yet.' : bad.length === 2 ? 'One number fits.' : 'Two numbers fit.'} ${HINT[k][off(k, num, to) > 0 ? 0 : 1]}`); }
  all();
}
function words() {
  const set = (e, t) => { if (e.textContent !== t) e.textContent = t; }, use = USES[form];
  $$('.g3d-r').forEach(r => { const k = r.dataset.k, on = use.includes(k), i = r.querySelector('input'); r.hidden = !on; r.style.display = on ? '' : 'none'; if (!on) return; set(r.querySelector('b'), val(num[k])); i.setAttribute('aria-valuetext', `${NUM[k].w}, ${val(num[k])}`); i.disabled = solved; r.querySelectorAll('button').forEach(b => { b.disabled = solved || (+b.dataset.by < 0 ? num[k] <= NUM[k].lo + 1e-9 : num[k] >= top(form, k) - 1e-9); }); });
  const bar = $('.g3d-bar'); bar.style.display = form === 'share' ? '' : 'none'; if (form === 'share') { const r = num.R; bar.children[0].style.width = `${100 * (1 - r)}%`; bar.children[1].style.width = `${100 * r}%`; bar.children[1].style.fontSize = r < .24 ? '0' : ''; }
  const go = $('.g3d-go'); go.style.display = form === 'match' ? '' : 'none'; set(go, solved ? 'Next mystery stage' : 'Compare');
  const h = form === 'match' ? `<span>${found.length ? '✓ ' : ''}${found.length} of ${MYSTERY.length} found · all but ours are made up</span>` : goals[form].map((g, i) => `<span>${found.includes(i) ? '✓ ' : ''}${g.t}${found.includes(i) ? '' : ': not yet'}</span>`).join(''), F = $('.g3d-found'); if (F.innerHTML !== h) F.innerHTML = h;
  set($('.g3d-note'), form === 'flow' ? `Our stage: φ ${val(OURS.phi)}, ψ ${val(OURS.psi)}. The gas leaves without swirl.` : form === 'share' ? 'Here φ is 0.55 and ψ is 1. The bar is the whole change.' : ''); $('.g3d-note').style.display = form === 'match' ? 'none' : '';
}
const range = () => USES[form].forEach(k => { const i = $('#g3d-' + k); i.max = top(form, k); i.value = num[k]; });
const all = () => { words(); if (panel) panel.ask(); };
function change(k, v) { if (solved) return; const was = drag === k ? drag0 : num[k]; v = r2(Math.min(top(form, k), Math.max(NUM[k].lo, v))); if (v === num[k]) return; const from = Math.abs(v - was) < 1e-9 ? num[k] : was; num[k] = v;
  if (form !== 'match') { goals[form].forEach((g, i) => { if (g.ok(num) && !found.includes(i)) found.push(i); }); tell(answer(k, from)); } shape(); all(); }

/* ---------- the scene: the gas flows to the right, along x; the near side of the wheel moves down, as in the drawings ---------- */
const RT = 1.18, RH = .74, NV = 16, NB = 20, L = .5, GAP = .06, DOTS = 60;
/* a blade's section from its two slopes: the lesson's own shape (pics/common.js, blade), at one true length, so a flat blade is as long as a steep one */
const section = ([t0, t1], th) => { const c = L / Math.hypot(1, (t0 + t1) / 2), C = [c / 2, t0 * c / 2], E = [c, (t0 + t1) * c / 2], up = [], dn = [], n = 18;
  for (let i = 0; i <= n; i++) { const u = i / n, s = u * u * (3 - 2 * u), q = 1 - s, x = 2 * q * s * C[0] + s * s * E[0], y = 2 * q * s * C[1] + s * s * E[1], dx = q * C[0] + s * (E[0] - C[0]), dy = q * C[1] + s * (E[1] - C[1]), l = Math.hypot(dx, dy) || 1, h = th * 3 * (Math.sqrt(s) - s) + .006;
    up.push([x - dy / l * h, y + dx / l * h]); dn.unshift([x + dy / l * h, y - dx / l * h]); }
  return { c, y: E[1], loop: [...up, ...dn] }; };
/* the blade's skin between hub and tip, wrapped round the shaft; the same number of points for every shape, so it is only moved, never built again */
const ROWS = 3, skin = (sec, x0, grow = 0) => { const pos = [], n = sec.loop.length, put = (p, r) => { const a = (p[1] - sec.y / 2) / RT; pos.push(x0 + p[0], r * Math.cos(a), r * Math.sin(a)); }; for (let j = 0; j < ROWS; j++) for (const p of sec.loop) put(p, RH - .02 + (RT + grow - RH + .02) * j / (ROWS - 1)); for (const p of sec.loop) put(p, RT + grow); return { pos, n }; };
const faces = n => { const idx = []; for (let j = 0; j < ROWS - 1; j++) for (let k = 0; k < n; k++) { const a = j * n + k, b = j * n + (k + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); } const t = ROWS * n, h = n / 2; for (let k = 0; k < h - 1; k++) { const a = t + k, b = t + k + 1, c = t + n - 2 - k, d = t + n - 1 - k; idx.push(a, d, b, b, d, c); } return idx; };
function build(c) {
  const { T, scene, view } = c, tint = (n, or) => new T.Color(css(n, or)).convertSRGBToLinear(), metal = (n, or, o = {}) => new T.MeshStandardMaterial({ color: tint(n, or), metalness: .25, roughness: .42, side: T.DoubleSide, ...o });
  const sun = new T.DirectionalLight(0xfff4e6, .85); sun.position.set(-3, 5, 6); const rim = new T.DirectionalLight(0xa9c8ff, .35); rim.position.set(5, 3, -2); scene.add(sun, rim, new T.HemisphereLight(0xcfd8e6, 0x141a26, .42));
  const vaneM = metal('--fun-violet', '#bda6ff'), bladeM = metal('--q-swirl', '#e47fbd'), steel = metal('--fun-comp', '#a9c8f2', { metalness: .5, roughness: .5 }), dark = metal('--jo-metal-3', '#5b6b8a', { metalness: .5 }), pale = new T.MeshBasicMaterial({ color: tint('--fun-fuel', '#ffc02e'), transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide, toneMapped: false });
  const ringOf = (n, m, to) => { const g = new T.BufferGeometry(), k = 38, count = (ROWS + 1) * k; g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(count * 3), 3)); g.setIndex(faces(k)); const o = new T.InstancedMesh(g, m, n), q = new T.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, q.makeRotationX(i * 2 * Math.PI / n)); o.frustumCulled = false; to.add(o); return o; };
  const wheel = new T.Group(); scene.add(wheel); const vanes = ringOf(NV, vaneM, scene), blades = ringOf(NB, bladeM, wheel), gv = ringOf(NV, pale, scene), gb = ringOf(NB, pale, wheel);
  const tube = (r, l, m, to, x, n = 72) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, l, n).rotateZ(Math.PI / 2), m); o.position.x = x; to.add(o); return o; };
  const hubV = tube(RH, .56, steel, scene, -.32), hubB = tube(RH, .56, dark, wheel, .32); tube(.16, 2.6, steel, wheel, .1, 32);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, o = new T.Mesh(new T.CylinderGeometry(.055, .055, .02, 16).rotateZ(Math.PI / 2), steel); o.position.set(.61, .5 * Math.cos(a), .5 * Math.sin(a)); wheel.add(o); }
  /* the gas: short bright strokes that follow the flow */
  const gas = new T.InstancedMesh(new T.BoxGeometry(1, .022, .022), new T.MeshBasicMaterial({ color: tint('--temp-5', '#ffd9a0'), toneMapped: false, transparent: true, opacity: .9 }), DOTS); gas.frustumCulled = false; scene.add(gas);
  const seeds = Array.from({ length: DOTS }, (_, i) => ({ s: (i * .618034) % 1, a: (i * 137.5 % 360) * Math.PI / 180, r: RH + .1 + (i * .37 % 1) * (RT - RH - .14) }));
  view.querySelectorAll('.g3d-tag').forEach(t => t.remove());
  const tags = [['still vanes', [-.62, RT + .2, .1]], ['moving blades', [.74, RT + .22, .1]], ['gas', [-1, RT - .02, .3]]].map(([t, p]) => { const el = D.createElement('span'); el.className = 'g3d-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { el, p: new T.Vector3(...p) }; });
  B = { T, wheel, vanes, blades, gv, gb, gas, seeds, hubV, hubB, tags, m: new T.Matrix4(), q: new T.Quaternion(), v: new T.Vector3(), s: new T.Vector3(), x: new T.Vector3(1, 0, 0), d: new T.Vector3() }; shown = null; shape(true);
}
/* the shape on its way: the drawn numbers run after the chosen ones */
let goal = null; function shape(now) { goal = full(form, num); if (now || !shown) { shown = { ...goal }; if (B) dress(); } if (B) { const g = form === 'match' && !solved; B.gv.visible = B.gb.visible = g; if (g) { const t = slopes(MYSTERY[which].n.phi, MYSTERY[which].n.psi, MYSTERY[which].n.R); pour(B.gv, t.vane, -1, .02); pour(B.gb, t.blade, 1, .02); } } }
function pour(o, s, side, grow = 0) { const sec = section(s, .034), k = skin(sec, side < 0 ? -GAP / 2 - sec.c - .06 : GAP / 2 + .06, grow), a = o.geometry.attributes.position; a.array.set(k.pos); a.needsUpdate = true; o.geometry.computeVertexNormals(); return sec; }
function dress() { const t = slopes(shown.phi, shown.psi, shown.R); B.t = t; B.sv = pour(B.vanes, t.vane, -1); B.sb = pour(B.blades, t.blade, 1); }
function place(c, v) { const { cam } = c, a = v.az * Math.PI / 180, p = v.pol * Math.PI / 180, r = V.fit(1.34, 1.3, cam.aspect, cam.fov) / v.zoom; cam.position.set(.02 + r * Math.sin(p) * Math.sin(a), .06 + r * Math.cos(p), r * Math.sin(p) * Math.cos(a)); cam.lookAt(.02, .06, 0); }
let turn = 0, flow = 0;
/* where a stroke is, s from 0 to 1 along the axis, and how far round the gas has turned by then; the direction is the slope there */
const X0 = -1.1, X1 = 1.15, slopeAt = x => { const { vane: [a, b], v1, v2 } = B.t, p = shown.phi, l = -GAP / 2 - .06 - B.sv.c, m = -GAP / 2 - .06, n = GAP / 2 + .06, o = n + B.sb.c; return x < l ? a : x < m ? a + (b - a) * (x - l) / (m - l) : x < n ? b : x < o ? (v1 + (v2 - v1) * (x - n) / (o - n)) / p : v2 / p; };
function frame(c, dt) {
  const calm = V.RM(), q = calm ? 1 : 1 - Math.exp(-dt / 110); let moving = false;
  for (const k of ['phi', 'psi', 'R']) { const d = goal[k] - shown[k]; if (Math.abs(d) > .002) { shown[k] += d * q; moving = true; } else shown[k] = goal[k]; } dress();
  const stop = form === 'match' && !solved; if (!calm) { if (!stop) turn += dt * .00042; else turn = 0; flow += dt * .00042 * shown.phi / (X1 - X0) * RT; } B.wheel.rotation.x = turn;
  const N = 24, h = (X1 - X0) / N, sum = [0]; for (let i = 0; i < N; i++) sum.push(sum[i] + slopeAt(X0 + (i + .5) * h) * h);
  B.seeds.forEach((g, i) => { const s = (g.s + flow) % 1, u = s * N, j = Math.min(N - 1, Math.floor(u)), x = X0 + s * (X1 - X0), a = g.a + (sum[j] + (sum[j + 1] - sum[j]) * (u - j)) / RT, k = slopeAt(x), l = Math.hypot(1, k), cs = Math.cos(a), sn = Math.sin(a), r = g.r + .06;
    B.d.set(1 / l, -sn * k / l, cs * k / l); B.q.setFromUnitVectors(B.x, B.d); const fade = Math.min(1, s * 8, (1 - s) * 8); B.m.compose(B.v.set(x, r * cs, r * sn), B.q, B.s.set(Math.max(.001, .11 * Math.min(2.4, l * shown.phi + .4) * fade), 1, 1)); B.gas.setMatrixAt(i, B.m); }); B.gas.instanceMatrix.needsUpdate = true;
  return moving || !calm;
}
function drawn(c) { const w = c.view.clientWidth, h = c.view.clientHeight, put = []; for (const t of B.tags) { const p = B.v.copy(t.p).project(c.cam), tw = t.w || (t.w = t.el.offsetWidth), x = Math.min(w - tw / 2 - 4, Math.max(tw / 2 + 4, (p.x + 1) * w / 2)), y = Math.min(h - 9, Math.max(10, (1 - p.y) * h / 2)), ok = !put.some(q => Math.abs(q.x - x) < (q.w + tw) / 2 + 6 && Math.abs(q.y - y) < 18); t.el.style.visibility = ok ? '' : 'hidden'; if (ok) put.push({ x, y, w: tw }); t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }

/* ---------- the panel ---------- */
const TITLE = { flow: 'Bend the blades', share: 'Who does the work?', match: 'Match the mystery stage' };
function made(b) { box = b; $$('.g3d-r').forEach(r => { const k = r.dataset.k, i = r.querySelector('input'); i.onpointerdown = () => { drag = k; drag0 = num[k]; }; i.onchange = () => { drag = ''; }; i.oninput = e => change(k, +e.target.value); r.querySelectorAll('button').forEach(x => x.onclick = () => { change(k, num[k] + +x.dataset.by * (k === 'psi' ? .05 : .02)); i.value = num[k]; }); }); $('.g3d-go').onclick = compare; }
function again() { num = { ...START[form] }; found = []; solved = false; tries = 0; which = 0; told = ''; turn = 0; drag = ''; range(); shape(true); tell(HELLO[form]); all(); }
function opened(k) { if (k !== key) { key = k; form = k.split(' ')[0]; $('h2').textContent = TITLE[form]; again(); } else all(); }
V.start(() => { panel = V.panel({ id: 'g3d', title: TITLE.flow, label: '3D: one turbine stage. A ring of still vanes on the left, a turning wheel of blades on the right, and gas that flows through both.', closeLabel: 'Close the turbine stage', css: CSS, say: SAY, side: SIDE,
  button: k => ({ flow: 'Bend the blades', share: 'Change the share', match: 'Match a stage' }[k.split(' ')[0]]), when: () => { const k = formOf(V.step(), P); D.body.dataset.g3d = k || ''; /* fun/look.css places the button by it */ return k && `${k} ${root.__lesson.idx()}`; }, home: () => HOME, build, place, frame, drawn, made, opened }); });
root.M2Stage3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(), look: v => panel && panel.look(v),   // for the tests
  scene: () => B && { vane: B.t.vane, blade: B.t.blade, turn: B.wheel.rotation.x, ghost: B.gv.visible, shown: { ...shown }, xs: Array.from(B.blades.geometry.attributes.position.array.slice(0, 114)) }, state: () => ({ ...(panel ? panel.state() : {}), form, num: { ...num }, found: found.slice(), which, solved, tries, said: told }) };
})(typeof window !== 'undefined' ? window : globalThis);
