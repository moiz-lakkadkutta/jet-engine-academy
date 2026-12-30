/* t4 · the glass duct, in 3D (window.T4Duct3D). A panel over the Watch (kit/fun/view3d.js): water runs through a glass duct, and three thin tubes on top show the
   pressure as the height of the water in them. One lever: how much of the area the narrow part keeps. From step 10, only once its question is answered
   (JetFind.told()), and at step 12. It never gives an answer: no pascals and no metres per second, only "times the entry's ½ρV²".
   The rules are pure functions, for test/duct3d.mjs. */
(function (root) {
'use strict';
/* ---------- the rules ---------- */
const S = { min: 31, max: 100, step: 1 }, FINDS = [1, 3, 8], NEAR = .042;      // percent of the area that is left; the falls to find, in the entry's ½ρV²; how near counts
const L = 3, R0 = .66, STAND = [-2.15, 0, 2.15], TOP = 2.4, UNIT = .2;           // half the duct's length, its radius, where the tubes stand, the water's height at the entry above the axis, and the height of one ½ρV²
const soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const share = (x, s) => 1 - (1 - s / 100) * soft((1.75 - Math.abs(x)) / 1.35);    // of the entry's area, at x
const speed = s => 100 / s, fall = s => speed(s) ** 2 - 1;                        // in the narrow part, in the entry's speed and the entry's ½ρV²
const level = (x, s) => TOP - UNIT * (1 / share(x, s) ** 2 - 1);                  // how high the water stands in a tube at x
/* where a drop is after the share t of its way through: the same volume passes everywhere */
const way = s => { const n = 240, v = [0]; for (let i = 0; i < n; i++) v.push(v[i] + share(-L + 2 * L * (i + .5) / n, s)); return t => { const w = (t % 1 + 1) % 1 * v[n]; let a = 0, b = n; while (b - a > 1) { const m = a + b >> 1; v[m] <= w ? a = m : b = m; } return -L + 2 * L * (a + (w - v[a]) / (v[b] - v[a])) / n; }; };
const fresh = () => ({ s: 100, found: FINDS.map(() => false), just: -1 });
const set = (st, v) => { st.s = Math.min(S.max, Math.max(S.min, Math.round(v))); st.just = -1; return st; };
const spot = s => FINDS.findIndex(k => Math.abs(fall(s) / k - 1) <= NEAR);
const rest = st => { const i = spot(st.s); if (i >= 0 && !st.found[i]) { st.found[i] = true; st.just = i; } return st; };
const x1 = v => v.toFixed(1);
function say(st) {
  const { s, found, just } = st, next = found.findIndex(f => !f), k = FINDS[next];
  const go = next < 0 ? 'Twice the speed costs 3, three times 8: the speed counts squared.' : `Now find a fall of ${k} × the entry’s ½ρV².`;
  if (s === 100) return `A straight duct: the water stands equally high in all three tubes. ${go}`;
  return `${just >= 0 ? 'Found it! ' : ''}${s} % of the area, so ${x1(speed(s))} times the speed. ${next < 0 ? '' : `The middle tube stands ${fall(s) < 1 ? 'a little' : fall(s) < 5 ? 'much' : 'far'} lower. `}${go}`;
}
const label = s => `3D view. Water runs from left to right through a glass duct whose middle keeps ${s} percent of the area. Three thin tubes stand on it. ${s === 100 ? 'The water stands equally high in all of them.' : `In the middle one the water stands lower, by ${x1(fall(s))} times the entry’s one half rho V squared.`}`;
const formOf = (b, P, told) => !b ? null : b.pic === P.duct ? (told ? 'duct' : null) : b.pic === P.limit ? 'limit' : null;
const PURE = { S, FINDS, NEAR, L, R0, STAND, TOP, UNIT, share, speed, fall, level, way, fresh, set, spot, rest, say, label, formOf };
if (typeof document === 'undefined') { root.T4Duct3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.T4P, icon = V && V.icon;
if (!V || !root.Jet3D) return;
const HOME = { az: -20, pol: 76, zoom: 1 }, RAD = Math.PI / 180, TICK = 'M4 12.500L9.500 18L20 6.500', css = k => getComputedStyle(D.body).getPropertyValue(k).trim();
const CSS = `
@media (max-width:599.98px){html.u-asks .u-page .u-stage:has(> .jv-open:not([hidden])){padding-top:30px}}
@media (max-width:379.98px){.u-page .u-stage:has(> .jv-open:not([hidden])){padding-top:28px}}   /* the chapter's name reaches the button here */
@media (max-width:599.98px) and (min-height:560px){.d3d .jv-view{flex-basis:auto;min-height:clamp(170px,calc(100dvh - 392px),440px)}}
.d3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 5px var(--stage)}
.jv button.d3d-hold{position:absolute;right:4px;top:4px;border:0;background:var(--stage)}
.d3d-say{display:grid;align-items:center;min-height:64px;margin:0;padding:0 var(--sp-3);text-align:center;font-size:15px;line-height:1.35}.d3d-say p{margin:0;text-wrap:balance}
.d3d-low{width:100%;max-width:640px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3);display:grid;gap:6px}
.d3d-gs{display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-2)}
.d3d-g{margin:0;padding:3px 0 3px 10px;border-left:4px solid var(--fun-fuel);border-radius:var(--r-s);background:var(--stage-raise);font-size:14px;line-height:20px;white-space:nowrap}.d3d-g.p{border-color:var(--fun-tail)}.d3d-g b{display:block;font:600 17px/22px var(--f-ui)}
.d3d-l{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;gap:0 6px;font-size:15px;line-height:20px}.d3d-l label{grid-column:1/-1;display:flex;justify-content:space-between;font-weight:500}.d3d-l button{padding:0;font-size:20px}
.d3d-l input{width:100%;height:var(--ctl-h);margin:0;cursor:pointer;touch-action:pan-y;accent-color:var(--fun-fan)}
.d3d-f{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:0 var(--sp-4);margin:0;padding:0;font-size:14px;line-height:24px}
.d3d-f svg{width:16px;height:16px;margin-right:4px;vertical-align:-3px;fill:none;stroke:var(--ink-2);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.d3d-f li.got{font-weight:600}.d3d-f .got svg{stroke:var(--fun-flow);stroke-width:3}
.d3d-note{order:1;max-width:44em;margin:0 auto;padding:var(--sp-1) var(--sp-4) var(--sp-4);text-align:center;font-size:14px;color:var(--ink-2)}
@media (min-width:600px) and (min-height:600px){.d3d-say{font-size:17px}}`;
const SAY = '<div class="d3d-say"><p role="status"></p></div>';
const SIDE = `<div class="d3d-low"><div class="d3d-gs"><p class="d3d-g"><b></b>speed in the middle</p><p class="d3d-g p"><b></b>fall in pressure</p></div>
<div class="d3d-l"><label for="d3d-s"><span>Area left in the middle</span><b></b></label><button type="button" data-by="-1" aria-label="Narrower">−</button><input id="d3d-s" type="range" min="${S.min}" max="${S.max}" step="${S.step}"><button type="button" data-by="1" aria-label="Wider">+</button></div>
<ul class="d3d-f" aria-label="Three falls to find">${FINDS.map(() => '<li></li>').join('')}</ul></div>
<p class="d3d-note">Water runs here, because you can see its pressure as a height. Air does the same. The speed is counted in the entry’s speed, the fall in the entry’s ½ρV². This is the rule without friction: in a real duct the third tube stands a little lower than the first.</p>`;

/* ---------- what is going on ---------- */
let box, panel = null, st = fresh(), held = false, B = null;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)], put = (e, t) => { if (e.textContent !== t) e.textContent = t; }, still = () => held || V.RM();
function show() {
  const { s } = st, view = $('.jv-view'), r = $('#d3d-s'); if (+r.value !== s) r.value = s; r.setAttribute('aria-valuetext', `${s} percent of the area, ${x1(speed(s))} times the speed`);
  put($('.d3d-l b'), `${s} %`); put($('.d3d-g b'), `${x1(speed(s))} ×`); put($('.d3d-g.p b'), `${x1(fall(s))} × ½ρV²`);
  $$('.d3d-f li').forEach((e, i) => { const got = st.found[i]; if (e.was === got) return; e.was = got; e.className = got ? 'got' : ''; e.innerHTML = `${icon(got ? TICK : 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16')}<span>fall of ${FINDS[i]} ×${got ? '<span class="vh">, found</span>' : ''}</span>`; });
  const b = $('.d3d-hold'); b.hidden = V.RM(); if (b.was !== held) { b.was = held; b.setAttribute('aria-label', held ? 'Let it run' : 'Hold it still'); b.innerHTML = icon(held ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14'); }
  view.keys = view.keys || view.getAttribute('aria-label').trim(); view.setAttribute('aria-label', `${label(s)} ${view.keys}`); put($('.d3d-say p'), say(st)); if (panel) panel.ask();
}
const move = (v, done) => { set(st, v); if (done) rest(st); show(); };

/* ---------- the scene ---------- */
const RING = 40, CUT = 72, DROPS = 230, RT = .085;   // of the duct's skin; drops in the water; a thin tube's radius
const chance = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
function skin(T, k) { const g = new T.CylinderGeometry(1, 1, 1, RING, CUT, true).rotateZ(-Math.PI / 2); g.k = k; return g; }
function shape(g, s) { const p = g.attributes.position, n = CUT + 1; for (let j = 0; j < n; j++) { const x = -L + 2 * L * j / CUT, r = R0 * Math.sqrt(share(x, s)) * g.k; for (let i = 0; i <= RING; i++) { const a = i / RING * 2 * Math.PI; p.setXYZ(j * (RING + 1) + i, x, r * Math.cos(a), r * Math.sin(a)); } } p.needsUpdate = true; g.computeVertexNormals(); }
function build(c) {
  const { T, J, scene, view } = c, C = h => new T.Color(h).convertSRGBToLinear(), add = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); scene.add(o); return o; };
  const sun = new T.DirectionalLight(0xfff0dc, 1); sun.position.set(-3, 7, 6); const rim = new T.DirectionalLight(0x9cc2ff, .8); rim.position.set(4, 4, -7); scene.add(sun, rim, new T.HemisphereLight(0xcfd8e6, 0x1a1410, .5));
  const blue = C(css('--fun-fan')), gold = C(css('--fun-fuel')), red = C(css('--fun-tail')), pale = C('#f4f1ea');
  const glass = new T.MeshStandardMaterial({ color: 0xdcebff, metalness: 0, roughness: .05, envMapIntensity: 1.3, transparent: true, opacity: .2, depthWrite: false, side: T.DoubleSide }), wet = new T.MeshBasicMaterial({ color: blue, transparent: true, opacity: .2, depthWrite: false, toneMapped: false, side: T.DoubleSide }), full = new T.MeshBasicMaterial({ color: blue, transparent: true, opacity: .8, toneMapped: false });
  const steel = new T.MeshStandardMaterial({ color: C('#aab6c8'), metalness: 1, roughness: .32 }), duct = skin(T, 1), water = skin(T, .965), hull = add(duct, glass); hull.renderOrder = 3; add(water, wet).renderOrder = 1; hull.frustumCulled = false; hull.name = 'duct';
  for (const x of [-L, L]) { const o = add(new T.TorusGeometry(R0 + .05, .07, 14, 56), steel, x); o.rotation.y = Math.PI / 2; } for (const x of [-2.75, 2.75]) add(new T.BoxGeometry(.16, .62, .9), steel, x, -R0 - .34); add(new T.BoxGeometry(6.6, .12, 1.7), new T.MeshStandardMaterial({ color: C('#1c3050'), roughness: .9 }), 0, -R0 - .7);
  const tubes = STAND.map((x, i) => { const g = add(new T.CylinderGeometry(RT + .03, RT + .03, 1, 24, 1, true).translate(0, .5, 0), glass, x), w = add(new T.CylinderGeometry(RT, RT, 1, 24).translate(0, .5, 0), full, x), top = add(new T.CylinderGeometry(RT + .012, RT + .012, .035, 24), new T.MeshBasicMaterial({ color: pale, toneMapped: false }), x); g.renderOrder = 4; w.name = 'tube' + i; return { x, g, w, top }; });
  const flat = (col, o = 1) => new T.MeshBasicMaterial({ color: col, transparent: o < 1, opacity: o, toneMapped: false }), line = add(new T.BoxGeometry(2 * STAND[2], .016, .016), flat(pale, .7), 0, TOP); line.name = 'line';
  const bar = add(new T.BoxGeometry(.05, 1, .05).translate(0, -.5, 0), flat(red), .32, TOP), foot = add(new T.BoxGeometry(.3, .025, .025), flat(red), .22), drops = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), flat(gold), DROPS); drops.frustumCulled = false; scene.add(drops); bar.name = 'fall';
  view.querySelectorAll('.d3d-tag').forEach(t => t.remove()); const tag = (t, x, y) => { const el = D.createElement('span'); el.className = 'd3d-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { el, t, x, y }; };
  B = { duct, water, tubes, bar, foot, drops, tags: { fall: tag('', .4, 1.7), fast: tag('faster', 0, -1), slow: tag('entry', -2.15, -1) }, now: null, was: null, run: 0, at: null, m4: new T.Matrix4(), v3: new T.Vector3() };
}
function place(c, v) { const { cam } = c, a = v.az * RAD, p = v.pol * RAD, y = .55, r = V.fit(3.35, 2.15, cam.aspect, cam.fov) + 1.1; cam.position.set(r * Math.sin(p) * Math.sin(a), y + r * Math.cos(p), r * Math.sin(p) * Math.cos(a)); cam.lookAt(0, y, 0); }
function frame(c, dt) {
  const calm = still(), k = calm || B.now == null ? 1 : 1 - Math.exp(-dt / 110); let going = false; if (B.now == null) B.now = st.s; const d = st.s - B.now; if (Math.abs(d) < .05 || k === 1) B.now = st.s; else { B.now += d * k; going = true; }
  const s = B.now; if (B.was !== s) { B.was = s; shape(B.duct, s); shape(B.water, s); B.at = way(s);
    for (const t of B.tubes) { const y0 = R0 * Math.sqrt(share(t.x, s)) * .97, h = level(t.x, s); t.g.position.y = y0; t.g.scale.y = TOP + .3 - y0; t.w.position.y = y0; t.w.scale.y = Math.max(.001, h - y0); t.top.position.y = h; }
    const f = TOP - level(0, s); B.bar.visible = B.foot.visible = f > .012; B.bar.scale.y = Math.max(f, .001); B.foot.position.y = TOP - f; B.tags.fall.y = TOP - Math.max(f / 2, .12); }
  B.run += calm ? 0 : dt / 1000 * .085;
  for (let i = 0; i < DROPS; i++) { const x = B.at(chance(i, 1) + B.run), a = share(x, s), r = R0 * Math.sqrt(a) * .88 * Math.sqrt(chance(i, 2)), q = 6.2832 * chance(i, 3), e = soft((L - Math.abs(x)) / .12); B.drops.setMatrixAt(i, B.m4.makeScale(.026 * e * Math.min(4.2, 1 / a) + 1e-4, .024 * e + 1e-4, .024 * e + 1e-4).setPosition(x, r * Math.cos(q), r * Math.sin(q))); }
  B.drops.instanceMatrix.needsUpdate = true; return going || !calm;
}
function drawn(c) { const w = c.view.clientWidth, h = c.view.clientHeight, g = B.tags, s = st.s; put(g.fall.el, s === 100 ? '' : `lower by ${x1(fall(s))} ×`); put(g.fast.el, s === 100 ? '' : `${x1(speed(s))} × as fast`);
  for (const t of Object.values(g)) { const e = t.el, tx = e.textContent; if (t.was !== tx) { t.was = tx; t.wide = e.offsetWidth; } const p = B.v3.set(t.x, t.y, 0).project(c.cam), x = (p.x + 1) * w / 2 + (t === g.fall ? t.wide / 2 + 6 : 0), y = (1 - p.y) * h / 2, ok = !!tx && x > t.wide / 2 + 2 && x < w - t.wide / 2 - 2 && y > 9 && y < h - 9; e.style.visibility = ok ? '' : 'hidden'; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }

/* ---------- the panel ---------- */
function made(b) { box = b; const hold = D.createElement('button'); hold.type = 'button'; hold.className = 'ic d3d-hold'; hold.onclick = () => { held = !held; show(); }; $('.jv-view').append(hold);
  const r = $('#d3d-s'); r.oninput = () => move(+r.value); r.onchange = () => { rest(st); show(); }; $$('[data-by]').forEach(e => { e.onclick = () => move(st.s + +e.dataset.by, true); }); }
const when = () => { const l = root.__lesson; if (!l || !V.step()) return null; const k = formOf(l.B[l.idx()], P, !!root.JetFind && root.JetFind.told()); return k && `${k} ${l.idx()}`; };
V.start(() => { panel = V.panel({ id: 'd3d', title: 'The glass duct', label: '', closeLabel: 'Close the glass duct', css: CSS, say: SAY, side: SIDE, button: () => 'Try the glass duct', when, home: () => HOME, build, place, frame, drawn, made, opened: show });
  /* the answer at step 10 changes only the question's box, which the button does not watch: so the route is written again, as it is */
  const ask = D.querySelector('.ask:not(#u-mirror)'); let was = when(); if (panel && ask) new MutationObserver(() => { const now = when(); if (now !== was) { was = now; D.body.dataset.route = D.body.dataset.route; } }).observe(ask, { childList: true, attributes: true, attributeFilter: ['hidden'] }); });
root.T4Duct3D = { ...PURE, scene: () => panel && panel.ctx() && panel.ctx().scene,
  state: () => ({ ...(panel ? panel.state() : {}), s: st.s, found: st.found.slice(), held, said: box ? $('.d3d-say p').textContent : '', now: B && B.now, run: B && B.run }) };
})(typeof window !== 'undefined' ? window : globalThis);
