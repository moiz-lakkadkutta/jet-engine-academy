/* b1 · feed the flame, in 3D (window.B1Feed3D). A panel over the Watch (kit/fun/view3d.js) from step 12 on, once both questions about smoke are answered.
   Two valves: methane and the oxygen of the air. One puff burns, and what comes out hangs above the flame, atom for atom. Three things to find: nothing left over, half of
   the oxygen left over, smoke. It shows no φ and no heat: those are the lesson's and the task's. The nitrogen is left out, and the panel says so.
   The rules are pure functions, for test/feed3d.mjs. */
(function (root) {
'use strict';
/* ---------- the rules ---------- */
const LIM = { fuel: [1, 4], ox: [0, 16] }, NEED = 2, SOOT = 1.25;   // O₂ for one CH₄; from this φ on some carbon misses all oxygen: the drawing's own limit, and the note says it is simple
const clamp = (v, [a, b]) => Math.min(b, Math.max(a, Math.round(v)));
/* m methane and n O₂: every atom that goes in comes out. short: oxygen atoms missing for a complete fire. A soot carbon saves two, a CO one, an H₂ one */
function burn(m, n) {
  if (!n) return { fire: false, co2: 0, h2o: 0, o2: 0, co: 0, h2: 0, soot: 0, ch4: m };
  const short = Math.max(0, 2 * (NEED * m - n)), soot = NEED * m / n > SOOT ? Math.min(m, Math.floor(short / 4)) : 0, co = Math.min(m - soot, short - 2 * soot), h2 = short - 2 * soot - co;
  return { fire: true, co2: m - soot - co, h2o: 2 * m - h2, o2: Math.max(0, n - NEED * m), co, h2, soot, ch4: 0 };
}
const found = (m, n) => { const b = burn(m, n); return !b.fire ? '' : n === NEED * m ? 'even' : n === 2 * NEED * m ? 'half' : b.soot ? 'smoke' : ''; };
const FINDS = [['even', 'Nothing left over'], ['half', 'Half the oxygen left'], ['smoke', 'Smoke']];
const PURE = { LIM, NEED, SOOT, burn, found, FINDS };
if (typeof document === 'undefined') { root.B1Feed3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.B1P;
if (!V || !root.Jet3D) return;
const HOME = { az: -14, pol: 82, zoom: 1 };
const CSS = `
.f3d{--b-fuel:var(--fun-fuel,#ffb443);--b-ox:var(--fun-fan,#8fbcf0)}
.f3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.f3d-say{display:grid;align-items:center;min-height:62px;margin:0;padding:0 var(--sp-4);text-align:center;font-size:15px;line-height:1.35}.f3d-say p{margin:0 auto;max-width:36em}
.f3d-box{width:100%;max-width:560px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-4)}
.f3d-sum{margin:0;font-size:15px;line-height:21px;min-height:42px;text-align:center}
.f3d-low{display:grid;gap:var(--sp-1);padding-top:var(--sp-1)}
.f3d-low label{display:flex;justify-content:space-between;font-weight:500;line-height:20px}.f3d-low label b{font:500 15px/20px var(--f-mono)}
.f3d-set{display:grid;grid-template-columns:44px 1fr 44px;gap:var(--sp-2);align-items:center}.f3d-set button{min-width:44px;padding:0;font-size:20px}
.f3d-set input{display:block;width:100%;height:var(--ctl-h);margin:0;cursor:pointer;touch-action:pan-y}.f3d-fuel input{accent-color:var(--b-fuel)}.f3d-ox input{accent-color:var(--b-ox)}
.f3d-finds{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:4px var(--sp-3);margin:var(--sp-2) 0 0;padding:0;font-size:14px;line-height:20px;color:var(--ink-2)}.f3d-finds .on{color:var(--ink);font-weight:600}
.f3d-note{margin:0 auto;max-width:560px;padding:var(--sp-2) var(--sp-4) var(--sp-3);text-align:center;font-size:14px;color:var(--ink-2)}
@media (max-width:599.98px) and (min-height:600px){.f3d .jv-view{flex-basis:clamp(170px,calc(100dvh - 420px),440px)}}
@media (min-width:600px) and (min-height:600px){.f3d .jv-view{flex-basis:250px}}
@media (min-width:600px) and (min-height:700px){.f3d-say{font-size:16px;min-height:54px}}`;
const valve = (k, id, t) => `<div class="f3d-${k}"><label for="${id}"><span>${t}</span><b></b></label><div class="f3d-set"><button type="button" data-k="${k}" data-d="-1" aria-label="Less ${k === 'fuel' ? 'methane' : 'air'}">−</button><input id="${id}" type="range" step="1" min="${LIM[k][0]}" max="${LIM[k][1]}"><button type="button" data-k="${k}" data-d="1" aria-label="More ${k === 'fuel' ? 'methane' : 'air'}">+</button></div></div>`;
const SAY = '<div class="f3d-say"><p role="status"></p></div>';
const SIDE = `<div class="f3d-box"><p class="f3d-sum"></p></div><div class="f3d-box f3d-low">${valve('fuel', 'f3d-f', 'Fuel: methane, CH₄')}${valve('ox', 'f3d-o', 'Air: its oxygen, O₂')}<ul class="f3d-finds" aria-label="Can you find these three?">${FINDS.map(([k, t]) => `<li data-f="${k}"></li>`).join('')}</ul></div>
<p class="f3d-note">A picture, not a measurement: the colours are chosen, and the smoke is drawn by a simple rule. The nitrogen of the air is left out: it goes through unchanged.</p>`;

/* ---------- what is going on ---------- */
let box, panel = null, s = { fuel: 1, ox: 0 }, got = {}, key = '', said = '', clock = 1, B = null;
const $ = q => box.querySelector(q), text = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const all3 = () => FINDS.every(([k]) => got[k]);
function line() {
  const b = burn(s.fuel, s.ox), w = found(s.fuel, s.ox), end = all3() ? ' You have found all three!' : '';
  if (!b.fire) return 'No air, no fire. Open the air valve.';
  if (w === 'even') return `Nothing is left over: every atom has found its place.${end}`;
  if (w === 'half') return `Half of the oxygen is left over: lean. ESN 011 as a whole is leaner still.${end}`;
  if (b.o2) return `Lean: ${b.o2} of the ${s.ox} O₂ ${b.o2 === 1 ? 'is' : 'are'} left over.`;
  if (b.soot) return `Smoke! ${b.soot === 1 ? 'One carbon has' : `${b.soot} carbons have`} found no oxygen at all.${end}`;
  return `Rich: ${b.co === 1 ? 'one carbon has' : `${b.co} carbons have`} only one oxygen. That is carbon monoxide.`;
}
const list = b => [['ch4', 'CH₄'], ['co2', 'CO₂'], ['h2o', 'H₂O'], ['o2', 'O₂'], ['co', 'CO'], ['h2', 'H₂'], ['soot', 'C']].filter(([k]) => b[k]).map(([k, t]) => `${b[k]} ${t}`).join(' + ');
function words() {
  const w = found(s.fuel, s.ox); if (w) got[w] = true;
  const t = line(); if (t !== said) { said = t; $('.f3d-say p').textContent = t; }
  text($('.f3d-sum'), `In: ${s.fuel} CH₄${s.ox ? ` + ${s.ox} O₂` : ''}. Out: ${list(burn(s.fuel, s.ox))}.`);
  for (const [k, u, q] of [['fuel', 'CH₄', '#f3d-f'], ['ox', 'O₂', '#f3d-o']]) { $(q).value = s[k]; text($(`.f3d-${k} label b`), `${s[k]} ${u}`); $(q).setAttribute('aria-valuetext', `${s[k]} molecules`);
    box.querySelectorAll(`[data-k=${k}]`).forEach(e => { const off = s[k] === LIM[k][e.dataset.d > 0 ? 1 : 0]; e.setAttribute('aria-disabled', String(off)); e.style.opacity = off ? .45 : ''; }); }
  FINDS.forEach(([k, name]) => { const e = $(`[data-f=${k}]`); text(e, `${got[k] ? '✓' : '○'} ${name}`); e.classList.toggle('on', !!got[k]); });
}
const all = () => { words(); clock = V.RM() ? 1 : 0; if (panel) panel.ask(); };
const set = (k, v) => { const n = clamp(+v, LIM[k]); if (n === s[k]) return; s[k] = n; all(); };

/* ---------- the scene: a burner with two pipes; what comes out hangs in rows above the flame ---------- */
const FY = .62, R = { C: .105, H: .062, O: .09 }, COL = { C: '#e79a2b', H: '#f7e3bd', O: '#6fa8f5', X: '#5d5d63' };
/* a molecule's atoms: [kind, x, y] around its middle */
const MOL = { ch4: [['C', 0, 0], ['H', -.12, .09], ['H', .12, .09], ['H', -.12, -.09], ['H', .12, -.09]], co2: [['C', 0, 0], ['O', -.145, 0], ['O', .145, 0]], h2o: [['O', 0, .02], ['H', -.1, -.07], ['H', .1, -.07]], o2: [['O', -.08, 0], ['O', .08, 0]], co: [['C', -.08, 0], ['O', .09, 0]], h2: [['H', -.055, 0], ['H', .055, 0]], soot: [['X', 0, 0]] };
const MOST = 16 + 32 + 4, ROW = 5;
function build(c) {
  const { T, J, scene, view } = c, C = h => new T.Color(h).convertSRGBToLinear(), add = (g, m, x = 0, y = 0, z = 0, to = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; }, std = (col, metalness, roughness) => new T.MeshStandardMaterial({ color: C(col), metalness, roughness });
  const sun = new T.DirectionalLight(0xfff0dc, .9); sun.position.set(-3, 7, 6); const rim = new T.DirectionalLight(0x9cc2ff, .9); rim.position.set(4, 4, -7); scene.add(sun, rim, new T.HemisphereLight(0xcfd8e6, 0x1a1410, .45));
  const soft = J.canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  add(new T.CylinderGeometry(1.75, 1.75, .1, 96), new T.MeshStandardMaterial({ color: C('#101f3a'), roughness: 1, envMapIntensity: .25 }), 0, -.05, 0);
  const steel = std('#aab6c8', 1, .32), brass = std('#c98f3c', 1, .26), blue = std('#5b8fdc', .7, .35);
  add(new T.CylinderGeometry(.2, .27, .5, 48), steel, 0, .25, 0); add(new T.TorusGeometry(.2, .035, 16, 48), steel, 0, .5, 0).rotation.x = Math.PI / 2;
  const wheels = [[-1, brass], [1, blue]].map(([d, m]) => { const p = add(new T.CylinderGeometry(.075, .075, 1.2, 24), steel, d * .8, .2, 0); p.rotation.z = Math.PI / 2; add(new T.SphereGeometry(.13, 24, 16), m, d * .95, .2, 0); add(new T.CylinderGeometry(.03, .03, .24, 12), m, d * .95, .38, 0); const w = add(new T.TorusGeometry(.16, .03, 12, 32), m, d * .95, .5, 0); w.rotation.x = Math.PI / 2; const bar = add(new T.BoxGeometry(.3, .03, .03), m, 0, 0, 0, w); bar.rotation.z = .4; return w; });
  const lathe = (r, h) => new T.LatheGeometry([0, .1, .25, .45, .7, .88, 1].map((t, i) => new T.Vector2(r * [.45, .8, 1, .9, .5, .2, 0][i], h * t)), 40), fm = o => new T.MeshBasicMaterial({ transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
  const flame = new T.Group(); flame.position.y = .5; scene.add(flame); const outer = add(lathe(.23, .8), fm(.55), 0, 0, 0, flame), inner = add(lathe(.12, .42), fm(.8), 0, .02, 0, flame);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: soft, color: C('#ff9a3c'), transparent: true, opacity: .4, depthWrite: false, blending: T.AdditiveBlending })); glow.position.y = .4; glow.scale.set(1.5, 1.7, 1); flame.add(glow);
  const smoke = new T.Group(); scene.add(smoke); for (let i = 0; i < 7; i++) { const p = new T.Sprite(new T.SpriteMaterial({ map: soft, color: C('#77777d'), transparent: true, opacity: .5, depthWrite: false })); smoke.add(p); }
  const atoms = new T.InstancedMesh(new T.SphereGeometry(1, 20, 14), new T.MeshStandardMaterial({ roughness: .45, metalness: 0 }), MOST); atoms.frustumCulled = false; const col = {}; for (const k in COL) col[k] = C(COL[k]); for (let i = 0; i < MOST; i++) atoms.setColorAt(i, col.C); scene.add(atoms);
  view.querySelectorAll('.f3d-tag').forEach(t => t.remove());
  const tags = [['methane', -.95, -.0], ['air', .95, -.0], ['smoke', 1, 1.5]].map(([t, x, y]) => { const el = D.createElement('span'); el.className = 'f3d-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { t, x, y, el }; });
  B = { wheels, flame, outer, inner, glow, smoke, atoms, col, tags, C, m4: new T.Matrix4(), v3: new T.Vector3(), q: new T.Quaternion(), sc: new T.Vector3(), t: 0 };
}
function place(c, v) { const { cam } = c, a = v.az * Math.PI / 180, p = v.pol * Math.PI / 180, y = 1.36, r = V.fit(1.45, 1.62, cam.aspect, cam.fov) + .6; cam.position.set(r * Math.sin(p) * Math.sin(a), y + r * Math.cos(p), r * Math.sin(p) * Math.cos(a)); cam.lookAt(0, y, 0); }
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
function frame(c, dt) {
  const b = burn(s.fuel, s.ox), calm = V.RM(); if (calm) clock = 1; else if (clock < 1) { clock = Math.min(1, clock + dt / 2600); B.t += dt / 1000; }
  const lit = b.fire ? 1 : 0, rich = b.co || b.soot, k = .8 + s.fuel * .08, w = Math.sin(B.t * 19) * .03 + Math.sin(B.t * 31) * .02;
  B.flame.visible = !!lit; B.flame.scale.set(k, k * (1 + w), k); B.outer.material.color.copy(B.C(rich ? '#ff8a1e' : '#3f7dff')); B.inner.material.color.copy(B.C(rich ? '#ffd27a' : '#a9ccff')); B.glow.material.color.copy(B.C(rich ? '#ff8a1e' : '#4f86ff'));
  B.wheels[0].rotation.z = s.fuel * .8; B.wheels[1].rotation.z = s.ox * .4;
  let i = 0; const one = (kind, x, y, z) => { for (const [a, dx, dy] of MOL[kind]) { const r = a === 'X' ? .12 : R[a]; B.atoms.setMatrixAt(i, B.m4.compose(B.v3.set(x + dx, y + dy, z), B.q, B.sc.set(r, r, r))); B.atoms.setColorAt(i++, B.col[a]); } };
  const go = ease(clock / .45), up = ease((clock - .42) / .58);
  if (clock < .45 && lit) { for (let j = 0; j < s.fuel; j++) one('ch4', -1.35 + go * 1.35, FY + (1 - go) * (.35 + j * .3), 0); for (let j = 0; j < s.ox; j++) one('o2', (1.15 + (j % 3) * .24) * (1 - go), FY + (1 - go) * (.3 + Math.floor(j / 3) * .2), ((j % 2) - .5) * .2 * (1 - go)); }
  else { const out = ['co2', 'h2o', 'o2', 'co', 'h2', 'soot', 'ch4'].flatMap(q => Array(b[q]).fill(q)), n = out.length, rows = Math.ceil(n / ROW); out.forEach((q, j) => { const r = Math.floor(j / ROW), len = Math.min(ROW, n - r * ROW), x = (j % ROW - (len - 1) / 2) * .56, y = (lit ? 1.62 : 1.1) + (rows - 1 - r) * .34, e = lit ? up : 1; one(q, x * e, FY + (y - FY) * e, 0); }); }
  for (let j = i; j < MOST; j++) B.atoms.setMatrixAt(j, B.m4.makeScale(0, 0, 0)); B.atoms.instanceMatrix.needsUpdate = true; B.atoms.instanceColor.needsUpdate = true;
  B.smoke.visible = b.soot > 0 && up > .3; B.smoke.children.forEach((p, j) => { const t = j / 6; p.position.set(.18 * Math.sin(j * 2.1 + B.t * .8) + .1 * t, 1.25 + t * 1.5, -.45); const z = (.5 + t * .75) * (.7 + b.soot * .1); p.scale.set(z, z, 1); p.material.opacity = (.62 - t * .3) * up; });
  return clock < 1;
}
function drawn(c) { const w = c.view.clientWidth, h = c.view.clientHeight; for (const t of B.tags) { const p = B.v3.set(t.x, t.y, 0).project(c.cam), tw = t.w || (t.w = t.el.offsetWidth), x = (p.x + 1) * w / 2, y = (1 - p.y) * h / 2, ok = (t.t !== 'smoke' || B.smoke.visible) && x > tw / 2 + 2 && x < w - tw / 2 - 2 && y > 9 && y < h - 9; t.el.style.visibility = ok ? '' : 'hidden'; t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }

/* ---------- the panel ---------- */
function made(b) { box = b; $('#f3d-f').oninput = e => set('fuel', e.target.value); $('#f3d-o').oninput = e => set('ox', e.target.value); box.querySelectorAll('[data-k]').forEach(e => { e.onclick = () => set(e.dataset.k, s[e.dataset.k] + +e.dataset.d); }); }
function opened(k) { if (k !== key) { key = k; s = { fuel: 2, ox: 1 }; got = {}; said = ''; } all(); }
V.start(() => { panel = V.panel({ id: 'f3d', title: 'Feed the flame', label: '3D burner with a flame. The molecules that come out hang above it.', closeLabel: 'Close the burner', css: CSS, say: SAY, side: SIDE,
  button: () => 'Feed the flame', when: () => { const p = V.step(); return p && (p === P.front || p === P.end) ? 'feed' : null; }, home: () => HOME, build, place, frame, drawn, made, opened }); });
root.B1Feed3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(), state: () => ({ ...(panel ? panel.state() : {}), s: { ...s }, got: { ...got }, said, clock }) };
})(typeof window !== 'undefined' ? window : globalThis);
