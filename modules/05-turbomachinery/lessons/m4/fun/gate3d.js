/* m4 · the gate behind the compressor, in 3D (window.M4Gate3D). A panel over the Watch (kit/fun/view3d.js), in three forms:
     fire    step 8, once its question is answered: more fire, and the air piles up in front of the turbine's narrow nozzles. The valve isn't there yet.
     edge    step 11: the same machine, now to push it over the edge and to bring it back.
     valve   step 13: with the bleed valve. Make a fire that is too much safe again.
   Never at a step that asks (2, 4, 6, 9, 10, 12), and at step 8 only after the answer. No kelvin, no percent and no pressure ratio on it: the lesson and the Do ask for them.
   The rule is the lesson's own (calc.js, window.M4): step() says where the point stands on its speed line for this gas temperature and this bleed, or that it is past the
   end. FIRE and OPEN are this view's steps of gas temperature and bleed, chosen for the picture. Assumed for the picture: the shape of the duct, how many blades stand in a row,
   how large the gas is drawn, and that the shaft keeps its speed all the time. Blue is air that goes on, orange (--fun-warn) turns back; the way it moves and the words say so too.
   Hot gas has the temperature scale's colour. The rules without a screen are pure functions, for test/gate3d.mjs. */
(function (root) {
'use strict';
const M = root.M4, L = M.LO, S = M.speed(L);

/* ---------- the rules ---------- */
const FMAX = 10, FIRE = i => L.T4 + 50 * i, VMAX = 4, OPEN = j => .03 * j;   // K; share of the compressor's air
/* fire i, valve j: the pressure and the flow as shares of the way between the ends of the speed line, or surge */
const at = (i, j = 0) => { const o = M.step(FIRE(i), OPEN(j)), T = FIRE(i); return o ? { surge: false, T, b: OPEN(j), p: (o.p - S.pk) / (S.pe - S.pk), w: (o.w - S.we) / (S.wk - S.we), near: (o.p - L.PR) / (S.pe - L.PR) } : { surge: true, T, b: OPEN(j), p: .16, w: 0, near: 1 }; };
const most = j => { let i = 0; while (i < FMAX && !at(i + 1, j).surge) i++; return i; };   // the most fire the valve allows
const formOf = (p, P, told) => p && (p === P.climb ? told ? 'fire' : null : p === P.stall ? 'edge' : p === P.reserve ? 'valve' : null) || null;
const PURE = { FMAX, FIRE, VMAX, OPEN, at, most, formOf };
if (typeof document === 'undefined') { root.M4Gate3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.M4P, icon = V && V.icon;
if (!V || !root.Jet3D) return;
const css = (n, or) => getComputedStyle(D.body).getPropertyValue(n).trim() || or;
const CSS = `
.g3d{--t-air:var(--fun-air,#7cc4ff);--t-back:var(--fun-warn,#ff9d5c)}
.g3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.g3d-say{display:grid;align-items:center;min-height:64px;margin:0 auto;max-width:44em;padding:0 var(--sp-4);text-align:center;font-size:15px;line-height:1.35}.g3d-say p{margin:0;text-wrap:balance}
.g3d-bars{display:grid;gap:6px;width:100%;max-width:620px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3)}
.g3d-b{display:grid;grid-template-columns:104px minmax(0,1fr) auto;align-items:center;gap:var(--sp-2);font-size:14px;line-height:1.3}.g3d-b b{font:600 14px var(--f-ui);min-width:74px;text-align:right}
.g3d-t{position:relative;height:16px;border-radius:8px;background:var(--stage-raise);border:1px solid var(--ink-2)}.g3d-t i{position:absolute;left:0;top:0;bottom:0;border-radius:7px;background:var(--t-air)}.g3d-b.no .g3d-t i{background:repeating-linear-gradient(115deg,var(--t-back) 0 7px,transparent 7px 11px)}
.g3d-t u{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1px;background:var(--ink)}
.g3d-low{width:100%;max-width:620px;margin:0 auto;box-sizing:border-box;padding:var(--sp-2) var(--sp-3) 0;display:grid;gap:var(--sp-1)}
.g3d-low label{display:flex;justify-content:space-between;font-weight:500}.g3d-low label b{font:600 16px var(--f-ui)}
.g3d-low input{width:100%;height:var(--ctl-h);margin:-8px 0 0;accent-color:var(--fun-go,var(--t-air));cursor:pointer;touch-action:pan-y}
.g3d-low div>#g3d-s:focus-visible{outline:none!important;box-shadow:none!important}.g3d-low div:has(>#g3d-s:focus-visible){outline:3px solid var(--focus);outline-offset:3px;border-radius:var(--r-sm,8px)}
.g3d button:disabled{opacity:.4;cursor:default}
.g3d-n{display:flex;align-items:center;justify-content:center;gap:var(--sp-3)}.g3d-n b{min-width:150px;text-align:center;font:600 17px var(--f-ui)}
.g3d-note{margin:0;padding:var(--sp-2) var(--sp-4) 0;text-align:center;font-size:14px;color:var(--ink-2)}
@media (max-width:599px) and (min-height:640px){.g3d .jv-view{flex-basis:216px}}
@media (min-width:600px) and (min-height:700px){.g3d-say{font-size:16px;min-height:56px}}`;
const SAY = '<div class="g3d-say"><p role="status"></p></div>';
const bar = k => `<div class="g3d-b g3d-${k}"><span></span><div class="g3d-t" aria-hidden="true"><i></i><u></u></div><b></b></div>`;
const SIDE = `<div class="g3d-bars">${bar('one')}${bar('two')}</div><div class="g3d-low"><div class="g3d-n" role="group" aria-label="Bleed valve"><button type="button" class="ic" data-n="-1" aria-label="Close the valve a little">${icon('M5 12h14')}</button><b></b><button type="button" class="ic go" data-n="1" aria-label="Open the valve a little">${icon('M5 12h14M12 5v14')}</button></div>
<div class="g3d-w"><label for="g3d-s"><span>Fire</span><b class="g3d-now"></b></label><input id="g3d-s" type="range" min="0" max="${FMAX}" step="1"></div></div><p class="g3d-note"></p>`;

/* ---------- what is going on ---------- */
let box, B = null, panel = null, key = '', form = 'fire', told = '', fire = 0, valve = 0, was = false, saved = false, lost = 0, clock = 0, full = .5, heat = 0, wind = .5;
const $ = q => box.querySelector(q), now = () => at(fire, valve), tell = t => { if (t !== told) { told = t; $('.g3d-say p').textContent = t; } };
const FW = i => i === 0 ? 'as before' : i < 4 ? 'a little more' : i < 7 ? 'much more' : i < FMAX ? 'very much' : 'the most', VW = j => ['valve shut', 'open a little', 'half open', 'wide open', 'fully open'][j];
function answer() { const s = now(), last = valve ? 'Bleed air leaves through the valve, so less piles up. ' : '';
  if (s.surge) return form === 'valve' ? 'Surge! Too much air has piled up, and it turns back. Keep this fire, and open the valve.' : 'Surge! Too much air has piled up, and it breaks out through the front. Take fire away.';
  if (was && form === 'valve' && valve && fire > most(0)) { saved = true; return 'You did it! The same fire, and the air goes on. But the air from the valve never reaches the turbine.'; }
  if (was) return 'The air goes on again. Real engines often recover like this, too.';
  if (fire === most(valve) && fire < FMAX) return `${last}Right at the edge! One small step more, and the air turns back.`;
  if (fire === 0) return valve ? 'With the valve open, air leaves before the fire. The pressure falls: the point moves away from surge.' : 'The fire is as before. All the gas fits through the nozzles.';
  return fire < 4 ? `${last}Hotter gas takes up more room. Less of it fits through the nozzles, and air piles up.` : `${last}The pressure climbs, and less air comes in. How far can you go?`; }
const START = { fire: 'Air comes in at the left. The fire heats it, and it squeezes through the narrow nozzles. Give it more fire, and watch the air!', edge: 'Now go over the edge, on purpose. How much fire does it take? Then bring the engine back.', valve: 'This fire is too much, and the valve is shut. Can you save the engine and keep the fire?' };
function words() { const s = now(), set = (q, t) => { const e = $(q); if (e.textContent !== t) e.textContent = t; }, put = (k, name, v, text, no, mark) => { set(`.g3d-${k} span`, name); set(`.g3d-${k} b`, text); $(`.g3d-${k}`).classList.toggle('no', !!no); $(`.g3d-${k} i`).style.width = `${Math.max(2, Math.min(100, v * 100)).toFixed(1)}%`; const u = $(`.g3d-${k} u`); u.hidden = mark == null; if (mark != null) u.style.left = `${mark * 100}%`; };
  put('one', 'Pressure', .9 * s.p, s.surge ? 'gone' : s.near > .8 ? 'very high' : s.near > .3 ? 'high' : s.near > -.05 ? 'as before' : 'lower', s.surge, .9); put('two', 'Air flow', s.surge ? .06 : .3 + .55 * s.w, s.surge ? 'turns back' : s.near > .8 ? 'much less' : s.near > .3 ? 'less' : s.near > -.05 ? 'as before' : 'more', s.surge, null);
  $('.g3d-n').hidden = form !== 'valve'; set('.g3d-n b', VW(valve)); $('[data-n="-1"]').disabled = valve <= 0; $('[data-n="1"]').disabled = valve >= VMAX; set('.g3d-now', FW(fire));
  $('#g3d-s').setAttribute('aria-valuetext', `${FW(fire)}, ${s.surge ? 'the air turns back' : 'the air goes on'}`);
  set('.g3d-note', 'The white mark is the end of the speed line. The shaft keeps its speed. A drawing to show how it works.'); }
const all = () => { words(); if (panel) panel.ask(); };
function change() { tell(answer()); was = now().surge; all(); }
function again() { [fire, valve] = form === 'valve' ? [FMAX - 1, 0] : [0, 0]; was = now().surge; saved = false; told = ''; $('#g3d-s').value = fire; tell(START[form]); all(); }

/* ---------- the scene: x along the shaft, air from the left. A ring-shaped duct, its casing open towards you ---------- */
const R = Math.PI / 180, CUT = [100 * R, 345 * R], NC = 4, X0 = -1.95, PX = .36, XB = [-.42, .82], XN = .98, XT = 1.36, NAIR = 120, NGAS = 210, NBACK = 90, NBLEED = 26, NFIRE = 26;
const lerp = (pts, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]], t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };
const HUB = [[-2.7, .46], [X0 - .1, .46], [-.5, .7], [XB[0] + .15, .52], [XB[1] - .25, .52], [XN - .12, .68], [XT + .2, .68], [2.3, .6]], TIP = [[-2.7, 1.06], [X0 - .1, 1.02], [-.5, .93], [XB[0] + .15, 1.13], [XB[1] - .25, 1.13], [XN - .12, .94], [XT + .2, .98], [2.3, 1.06]], hub = x => lerp(HUB, x), tip = x => lerp(TIP, x);
const h1 = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
function build(c) { const { T: T3, J, scene, view } = c, lib = J.materials(), Mt = k => { const m = lib.make(k, k, 'm4'); m.userData = {}; return m; }, flat = (col, o = {}) => new T3.MeshBasicMaterial({ color: new T3.Color(col).convertSRGBToLinear(), toneMapped: false, ...o }), std = (col, o = {}) => new T3.MeshStandardMaterial({ color: new T3.Color(col).convertSRGBToLinear(), metalness: .3, roughness: .65, envMapIntensity: .5, ...o });
  const add = (g, m, to = scene) => { const o = new T3.Mesh(g, m); to.add(o); return o; }, many = (g, m, k, to = scene) => { const o = new T3.InstancedMesh(g, m, k); o.frustumCulled = false; to.add(o); return o; };
  const sun = new T3.DirectionalLight(0xfff4e6, 1); sun.position.set(-3, 7, 5); const rim = new T3.DirectionalLight(0xa9c8ff, .7); rim.position.set(5, 3, -4); scene.add(sun, rim, new T3.HemisphereLight(0xcfd8e6, 0x1a1410, .5));
  const turned = (pts, a, b, seg) => { const p = [], ix = []; for (let j = 0; j <= seg; j++) { const t = a + (b - a) * j / seg; for (const [x, r] of pts) p.push(x, r * Math.cos(t), r * Math.sin(t)); } const K = pts.length; for (let j = 0; j < seg; j++) for (let i = 0; i < K - 1; i++) { const q = j * K + i; ix.push(q, q + K, q + 1, q + 1, q + K, q + K + 1); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const rot = new T3.Group(); scene.add(rot);
  const inner = [[X0 - .22, .02], [X0 - .1, .46], ...HUB.slice(2, 7), [XT + .34, .3], [XT + .5, .02]]; add(turned(inner, 2 * Math.PI, 0, 72), std('#26364f', { side: T3.DoubleSide }), rot);
  add(turned(TIP.slice(1, 7).map(([x, r]) => [x, r + .03]), CUT[0], CUT[1], 56), std('#5c7ea8', { metalness: .5, roughness: .5, side: T3.DoubleSide, envMapIntensity: .7 }));
  const twist = s => { const g = new T3.BoxGeometry(.14, 1, .025, 3, 3, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + .5, a = s * (32 + 16 * y) * R, x = p.getX(i), z = p.getZ(i) + s * .02 * Math.cos(x / .14 * Math.PI); p.setXYZ(i, x * Math.cos(a) - z * Math.sin(a), y, x * Math.sin(a) + z * Math.cos(a)); } g.computeVertexNormals(); return g; };
  const m4 = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(), a3 = new T3.Vector3(), s3 = new T3.Vector3(), put = (mesh, i, x, y, z, rx, ry, rz, sx, sy, sz) => { e.set(rx, ry, rz); q.setFromEuler(e); m4.compose(a3.set(x, y, z), q, s3.set(sx, sy, sz)); mesh.setMatrixAt(i, m4); };
  const ring = (mesh, x, n, k0, sc, seen) => { let k = k0; const h0 = hub(x), h = tip(x) - h0; for (let j = 0; j < n; j++) { const t = (j + .5) / n * 2 * Math.PI; if (seen && !(t > CUT[0] && t < CUT[1])) continue; put(mesh, k++, x, h0 * Math.cos(t), h0 * Math.sin(t), t, 0, 0, sc, h, sc); } return k; };
  const NR = 28, rotor = many(twist(1), Mt('ti'), NR * NC, rot), vane = many(twist(-1), Mt('paint'), NR * NC); let k = 0, v = 0; for (let i = 0; i < NC; i++) { k = ring(rotor, X0 + .08 + i * PX, NR, k, 1); v = ring(vane, X0 + .26 + i * PX, NR, v, 1, true); } rotor.count = k; vane.count = v;
  /* the nozzles: thick vanes with narrow gaps, right behind the fire; the turbine's wheel after them */
  const noz = many(twist(1.35), std('#c9a26a', { metalness: .6, roughness: .4 }), 26); noz.count = ring(noz, XN, 26, 0, 1.9, true); const wheel = many(twist(-1), Mt('steel'), 34, rot); wheel.count = ring(wheel, XT, 34, 0, 1.2);
  /* the bleed valve on top, just behind the compressor: a short pipe with a lid */
  const pipe = new T3.Group(); pipe.position.set(-.42, 0, 0); pipe.rotation.x = -8 * R; scene.add(pipe); add(new T3.CylinderGeometry(.13, .13, .3, 24, 1, true), std('#c7d0dc', { side: T3.DoubleSide, metalness: .6 }), pipe).position.y = 1.12; const lid = add(new T3.CylinderGeometry(.16, .16, .04, 24), std(css('--fun-warn', '#ff9d5c')), pipe);
  const tube = () => new T3.BoxGeometry(1, .03, .03), ball = () => new T3.SphereGeometry(1, 10, 8), blue = flat(css('--fun-air', '#7cc4ff')), warm = flat(css('--fun-warn', '#ff9d5c')), gasM = flat('#ffffff');
  const air = many(tube(), blue, NAIR), gas = many(ball(), gasM, NGAS), bad = many(tube(), warm, NBACK), out = many(tube(), blue, NBLEED), flame = many(ball(), flat(css('--fun-comb', '#ffb14a'), { transparent: true, opacity: .75 }), NFIRE);
  const cold = new T3.Color(css('--fun-air', '#7cc4ff')).convertSRGBToLinear(); for (let i = 0; i < NGAS; i++) gas.setColorAt(i, cold);
  view.querySelectorAll('.g3d-tag').forEach(t => t.remove()); const tags = ['air in', 'compressor', 'fire', 'narrow nozzles', 'turbine', 'bleed valve', 'turns back'].map(t => { const el = D.createElement('span'); el.className = 'g3d-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { t, el }; });
  B = { T3, rot, air, gas, bad, out, flame, pipe, lid, tags, put, cold, hot: new T3.Color(), mix: new T3.Color(), v: new T3.Vector3(), trip: 0, pass: 0, leak: 0 }; }
const HOME = { az: -20, pol: 68, zoom: 1 };
function place(c, v) { const { cam } = c; v.az = Math.max(-75, Math.min(75, v.az)); const a = v.az * R, p = v.pol * R, r = V.fit(2.15, 1.35, cam.aspect, cam.fov) + 1.1; cam.position.set(-.1 + r * Math.sin(p) * Math.sin(a), r * Math.cos(p), r * Math.sin(p) * Math.cos(a)); cam.lookAt(-.1, 0, 0); }
const ease = (v, to, dt, t) => { const n = v + (to - v) * (1 - Math.exp(-dt / t)); return Math.abs(n - to) < .003 ? to : n; };
/* a particle's place in the ring: x, share of the height, angle */
const spot = (x, u, a) => { const r = hub(x) + (tip(x) - hub(x)) * (.1 + .8 * u); return [x, r * Math.cos(a), r * Math.sin(a)]; };
function frame(c, dt) { const calm = V.RM(), s = now(), to = s.surge ? 1 : 0, wantFull = s.surge ? .12 : .34 + .62 * Math.max(0, Math.min(1, (s.near + .5) / 1.5)), wantWind = s.surge ? .1 : .42 + .5 * s.w, wantHeat = fire / FMAX;
  if (calm) { lost = to; full = wantFull; heat = wantHeat; wind = wantWind; } else { lost = ease(lost, to, dt, 200); full = ease(full, wantFull, dt, s.surge ? 200 : 600); heat = ease(heat, wantHeat, dt, 250); wind = ease(wind, wantWind, dt, 500); clock += dt / 1000; }
  const t = calm ? 1.7 : clock, { put } = B; if (!calm) B.rot.rotation.x -= dt * .004;   // the shaft keeps its speed
  if (!calm) B.trip = (B.trip + dt / 1000 * .5 * wind) % 1;
  for (let i = 0; i < NAIR; i++) { const on = h1(i + 300) < .35 + .65 * wind && lost < .5, [X, y, z] = spot(-2.65 + ((h1(i) + B.trip) % 1) * 2.2, h1(i * 3 + 1), h1(i * 7 + 2) * 2 * Math.PI); put(B.air, i, X, y, z, 0, 0, 0, on ? .13 : 0, on ? 1 : 0, on ? 1 : 0); }
  /* behind the compressor: how many balls there are is the pressure, how large they are is the heat. They pass the nozzles at the pace the nozzles allow */
  B.hot.set(root.JetTemp ? root.JetTemp.css(L.T4 + heat * (FIRE(FMAX) - L.T4)) : css('--temp-4', '#ff8a3c')).convertSRGBToLinear(); const n = Math.round(NGAS * full); if (!calm) B.pass = (B.pass + dt / 1000 * .34 * (.5 + .5 * wind)) % 1;
  for (let i = 0; i < NGAS; i++) { const u = (h1(i * 5 + 3) + B.pass) % 1, thru = u > .8, x = thru ? XB[1] + (u - .8) / .2 * 1.45 : XB[0] + u / .8 * (XB[1] - XB[0]), burnt = Math.max(0, Math.min(1, (x - .02) / .3)), on = i < n && (!thru || i % 2 === 0), [X, y, z] = spot(x, h1(i * 3 + 9), h1(i * 7 + 5) * 2 * Math.PI), k = on ? .028 + burnt * (.012 + .034 * heat) * (thru && x < XN + .15 ? .7 : 1) : 0; put(B.gas, i, X, y, z, 0, 0, 0, k * (thru ? 1.8 : 1), k, k); B.gas.setColorAt(i, B.mix.copy(B.cold).lerp(B.hot, burnt)); }
  B.gas.instanceColor.needsUpdate = true;
  for (let i = 0; i < NFIRE; i++) { const a = (Math.floor(i / 2) + .5) / (NFIRE / 2) * 2 * Math.PI, [X, y, z] = spot(.02 + .12 * (i % 2), .5, a), k = (.05 + .1 * heat) * (.8 + .2 * Math.sin(t * 17 + i * 2.1)) * (i % 2 ? .7 : 1) * (1 - .6 * lost); put(B.flame, i, X, y, z, 0, 0, 0, k * 1.7, k, k); }
  /* surge: air runs back out of the front, with a flame at both ends that comes and goes */
  for (let i = 0; i < NBACK; i++) { const u = 1 - (h1(i + 50) + t * .55) % 1, x = -2.7 + u * 2.7, on = lost > .05 ? 1 : 0, [X, y, z] = spot(x, h1(i * 3 + 90), h1(i * 7 + 70) * 2 * Math.PI); put(B.bad, i, X, y, z, 0, 0, 0, .15 * on, 1.7 * on, 1.7 * on); }
  const o = valve / VMAX; B.lid.position.set(o * .16, 1.29 + o * .12, 0); B.lid.rotation.z = -o * 50 * R; B.pipe.visible = form === 'valve'; if (!calm) B.leak = (B.leak + dt / 1000 * .9) % 1;
  for (let i = 0; i < NBLEED; i++) { const u = (h1(i * 9 + 4) + B.leak) % 1, on = form === 'valve' && i < NBLEED * o && lost < .5 ? 1 : 0; put(B.out, i, -.42 + (h1(i * 11) - .5) * .18 + u * u * .3, 1 + u * .8, .16 + (h1(i * 13) - .5) * .18, 0, 0, Math.PI / 2 - u * .5, .11 * on, 1.2 * on, 1.2 * on); }
  for (const k of ['air', 'gas', 'bad', 'out', 'flame']) B[k].instanceMatrix.needsUpdate = true; return !calm; }
/* the names of the parts; a name that would touch the one before it waits */
function drawn(c) { const W = c.view.clientWidth, H = c.view.clientHeight, had = [], at3 = { 'turns back': now().surge && [-2.3, 1.2, .3], 'bleed valve': form === 'valve' && [-.42, 1.62, 0], 'narrow nozzles': [XN, -1.22, .3], 'air in': [-2.45, -.9, .5], fire: [.2, 1.36, 0], compressor: [X0 + .6, -1.22, .3], turbine: [XT + .25, 1.2, 0] };
  for (const k of Object.keys(at3)) { const t = B.tags.find(x => x.t === k), q = at3[k]; let ok = !!q; if (q) { const p = B.v.set(...q).project(c.cam), tw = t.wide || (t.wide = t.el.offsetWidth), x = Math.min(W - tw / 2 - 4, Math.max(tw / 2 + 4, (p.x + 1) * W / 2)), y = Math.min(H - 10, Math.max(10, (1 - p.y) * H / 2)); ok = !had.some(o => Math.abs(o.x - x) < (o.w + tw) / 2 + 6 && Math.abs(o.y - y) < 18); if (ok) had.push({ x, y, w: tw }); t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } t.el.style.visibility = ok ? '' : 'hidden'; } }

/* ---------- the panel ---------- */
const TITLE = { fire: 'The gate behind the compressor', edge: 'Over the edge, on purpose', valve: 'Save it with the valve' };
function made(b) { box = b; $('#g3d-s').oninput = e => { fire = +e.target.value; change(); }; box.querySelectorAll('[data-n]').forEach(x => { x.onclick = () => { valve = Math.min(VMAX, Math.max(0, valve + +x.dataset.n)); change(); if (x.disabled) box.querySelector(`[data-n="${-x.dataset.n}"]`).focus({ preventScroll: true }); }; }); }
function opened(k) { if (k !== key) { key = k; form = k.split(' ')[0]; $('h2').textContent = TITLE[form]; $('.jv-view').setAttribute('aria-label', '3D engine core, its casing cut open: compressor, fire, narrow nozzles and turbine, with air streaming through. Arrow keys turn it, plus and minus zoom, Home goes back to the first view.'); again(); } else all(); }
V.start(() => { panel = V.panel({ id: 'g3d', title: TITLE.fire, label: '3D engine core.', closeLabel: 'Close the 3D view', css: CSS, say: SAY, side: SIDE,
  button: k => ({ fire: 'Give it more fire', edge: 'Make it surge', valve: 'Save the engine' }[k.split(' ')[0]]), when: () => { const k = formOf(V.step(), P, !root.JetFind || root.JetFind.told()); return k && `${k} ${root.__lesson.idx()}`; }, home: () => HOME, build, place, frame, drawn, made, opened }); });
/* step 8 keeps its picture when it is answered, so the view, which looks again when the picture changes, gets an empty comment in it to look at */
{ let seen = false; D.addEventListener('click', () => { if (seen || !root.JetFind || !root.JetFind.told()) return; seen = true; const pic = D.querySelector('#u-ws .pic'); if (pic) pic.append(D.createComment('')); }); }
root.M4Gate3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(), look: v => panel && panel.look(v),
  scene: () => { if (!B) return null; const m = new B.T3.Matrix4(), xs = mesh => Array.from({ length: mesh.count }, (_, i) => { mesh.getMatrixAt(i, m); const e = m.elements, k = Math.hypot(e[0], e[1], e[2]); return k > 1e-6 ? [e[12], e[13], e[14], k] : null; }).filter(Boolean); return { air: xs(B.air), gas: xs(B.gas), back: xs(B.bad), out: xs(B.out), spin: B.rot.rotation.x }; },   // what is drawn, and where, for the tests
  state: () => ({ ...(panel ? panel.state() : {}), form, fire, valve, lost, said: told, saved, ...now() }) };
})(typeof window !== 'undefined' ? window : globalThis);
