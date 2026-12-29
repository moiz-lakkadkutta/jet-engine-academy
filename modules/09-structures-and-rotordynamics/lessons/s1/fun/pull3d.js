/* s1 · one blade on its disc in 3D, and a lever for its speed (window.S1Pull3D). A panel over the Watch (kit/fun/view3d.js): set a speed, spin the blade up,
   read how hard the root is pulled. Two things to find: half of the pull at take-off, then a quarter.
   Where: step 7 (P.speed) once its question is answered, and the end card; never at an open question, and never before step 7. It speaks of shares of the
   take-off speed and pull only: no MPa and no rpm, so no later answer stands in it.
   The colour along the blade is the pull that each place carries: all the metal further out hangs on it. For a straight blade that share is
   (tip² − x²) ÷ (tip² − hub²). Gold is the pull. The blade is a plain bar with ESN 011's hub and tip radius; its turning is slowed down for the eye.
   The rules without a screen are pure functions, for test/pull3d.mjs. */
(function (root) {
'use strict';
const C = root.S1, HUB = C.hub, TIP = C.tip;

/* ---------- the rules ---------- */
const V0 = 100, STEP = 1, NEAR = 1.5;                                      // % of the take-off speed; a found pull may be this many % off
const pullOf = n => n * n / 100;                                           // % of the take-off pull at n % of the take-off speed
const carries = x => (TIP * TIP - x * x) / (TIP * TIP - HUB * HUB);          // the share of the root's pull that the place x metres from the axis carries
const GOALS = [50, 25];
const reply = (n, found) => { const p = Math.round(pullOf(n)), goal = GOALS[found], hit = goal != null && Math.abs(pullOf(n) - goal) <= NEAR;
  if (hit) return { hit, say: found ? `A quarter of the pull, at ${n} % of the speed. Half the speed is enough for that!` : `Half the pull, at ${n} % of the speed. Not at 50! Now find a quarter of the pull.` };
  if (goal == null) return { hit, say: `${n} % of the speed: the root is pulled with ${p} % of the take-off pull.` };
  return { hit, say: `${n} % of the speed gives ${p} % of the pull. You want ${goal} %: turn it ${pullOf(n) > goal ? 'slower' : 'faster'}.` }; };
const formOf = (b, P, told) => !b ? null : b.pic === P.speed ? (told ? 'speed' : null) : b.pic === P.end ? 'end' : null;
const PURE = { V0, STEP, NEAR, GOALS, HUB, TIP, pullOf, carries, reply, formOf };
if (typeof document === 'undefined') { root.S1Pull3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.S1P;
if (!V || !root.Jet3D) return;
const HOME = { az: 18, pol: 74, zoom: 1 }, css = (n, or) => getComputedStyle(D.body).getPropertyValue(n).trim() || or;
const CSS = `
.p3d-say{display:grid;align-items:center;min-height:64px;margin:0 auto;max-width:44em;padding:0 var(--sp-4);text-align:center;font-size:15px;line-height:1.35}.p3d-say p{margin:0;text-wrap:balance}
.p3d-low{width:100%;max-width:620px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3);display:grid;gap:var(--sp-2)}
.p3d-g{margin:0;font-size:14px;line-height:20px}.p3d-g b{float:right;font:600 16px/20px var(--f-ui)}
.p3d-bar{position:relative;height:14px;margin-top:4px;border-radius:7px;background:var(--stage-raise);border:1px solid var(--ink-2)}.p3d-bar i{position:absolute;inset:0 auto 0 0;border-radius:6px;background:var(--fun-fuel,#ffc02e)}
.p3d-low label{display:flex;justify-content:space-between;font-weight:500}.p3d-low label b{font-weight:600}
.p3d-low input{width:100%;height:var(--ctl-h);margin:-6px 0 0;accent-color:var(--fun-fuel,#ffc02e);cursor:pointer;touch-action:pan-y}
.p3d-row{display:flex;gap:6px}.p3d-row>button{flex:1 1 44px;padding:0 4px}.p3d-row>.go{flex:2 1 auto;padding:0 12px}
.p3d-found{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:0 var(--sp-4);margin:0;padding:0;font-size:14px;line-height:22px}.p3d-found .got{font-weight:600}
.p3d-note{order:1;margin:0 auto;max-width:46em;padding:0 var(--sp-4) var(--sp-4);text-align:center;font-size:14px;color:var(--ink-2)}
@media (max-width:599.98px) and (min-height:560px){.p3d .jv-view{flex-basis:auto;min-height:clamp(170px,calc(100dvh - 400px),420px)}}
.p3d .jv-turn{padding:6px 8px}
@media (min-width:600px) and (min-height:600px){.p3d-say{font-size:17px}}`;
const SAY = '<div class="p3d-say"><p role="status"></p></div>';
const SIDE = `<div class="p3d-low"><p class="p3d-g">Pull on the root<b></b><span class="p3d-bar" style="display:block" aria-hidden="true"><i></i></span></p>
<div><label for="p3d-n">Speed<b></b></label><input id="p3d-n" type="range" min="0" max="100" step="${STEP}"></div>
<div class="p3d-row"><button type="button" data-by="-10">−10</button><button type="button" data-by="-1">−1</button><button type="button" class="go p3d-go">Spin it up!</button><button type="button" data-by="1">+1</button><button type="button" data-by="10">+10</button></div>
<ul class="p3d-found" aria-label="Two things to find"><li></li><li></li></ul></div>
<p class="p3d-note">100 % is take-off. The more gold, the harder that place is pulled: everything further out hangs on it. A plain straight blade, as long as ESN 011’s, turning far slower than in life.</p>`;

/* ---------- what is going on ---------- */
let box, panel = null, B = null, n = V0, spun = false, found = 0, said = '', cur = 0, ang = 0;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)], tell = t => { said = t; $('.p3d-say p').textContent = t; };
function show() {
  const p = Math.round(pullOf(n)); $('#p3d-n').value = n; $('#p3d-n').setAttribute('aria-valuetext', `${n} percent of the take-off speed`); $('.p3d-low label b').textContent = `${n} % of take-off`;
  $('.p3d-g b').textContent = spun ? `${p} % of take-off` : '?'; $('.p3d-bar i').style.width = spun ? `${p}%` : '0';
  $$('.p3d-found li').forEach((e, i) => { const got = found > i; e.classList.toggle('got', got); e.textContent = `${got ? '✓ found' : 'find'}: ${i ? 'a quarter' : 'half'} of the pull`; }); if (panel) panel.ask();
}
const aim = v => { n = Math.max(0, Math.min(100, v)); spun = false; show(); };
function spin() { spun = true; const r = reply(n, found); if (r.hit) found++; tell(r.say); show(); }

/* ---------- the scene: the axis stands at the origin along z, the blade lies in the plane of the fan ---------- */
const N = 40, K = 1.05, W = .36, H = .075;
function build(c) {
  const { T, J, scene } = c, lib = J.materials(), M = k => { const m = lib.make(k, k, 's1'); m.userData = {}; return m; }, lin = v => new T.Color(v).convertSRGBToLinear();
  const add = (g, m, to = scene) => { const o = new T.Mesh(g, m); to.add(o); return o; }, tube = (r, l, s = 64) => new T.CylinderGeometry(r, r, l, s).rotateX(Math.PI / 2);
  const sun = new T.DirectionalLight(0xfff4e6, .7); sun.position.set(-4, 5, 7); const rim = new T.DirectionalLight(0xa9c8ff, .5); rim.position.set(5, 3, 3); scene.add(sun, rim, new T.HemisphereLight(0xcfd8e6, 0x1a1410, .35));
  const g = new T.Group(), steel = M('steel'), dark = M('fadec'), r = HUB * K; scene.add(g);
  add(tube(r, .3), M('steel'), g); add(tube(r * .62, .34), dark, g); add(tube(r * .2, .9), steel, g);
  for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4, b = add(tube(.022, .37, 16), M('bolt'), g); b.position.set(Math.cos(a) * r * .8, Math.sin(a) * r * .8, 0); }
  const foot = add(new T.BoxGeometry(.13, .24, .3), dark, g); foot.position.x = r - .02;
  const L = (TIP - HUB) * K, geo = new T.BoxGeometry(L, H, W, N, 1, 1).translate(L / 2, 0, 0), pos = geo.attributes.position, col = new Float32Array(pos.count * 3); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  const bl = add(geo, new T.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: .75, envMapIntensity: .25 }), g); bl.position.x = r; bl.rotation.x = .62;
  const gold = new T.MeshBasicMaterial({ color: lin(css('--fun-fuel', '#ffc02e')), toneMapped: false }), ar = new T.Group(), rod = add(new T.CylinderGeometry(.045, .045, 1, 20).rotateZ(-Math.PI / 2).translate(.5, 0, 0), gold, ar), head = add(new T.ConeGeometry(.12, .2, 28).rotateZ(-Math.PI / 2).translate(-.1, 0, 0), gold, ar); ar.position.set(r * .2, 0, .3); g.add(ar);
  const ring = add(new T.TorusGeometry(TIP * K, .006, 8, 120), new T.MeshBasicMaterial({ color: lin(css('--ink-2', '#b9c3d4')), transparent: true, opacity: .45, toneMapped: false }));
  B = { g, pos, col, attr: geo.attributes.color, L, rod, head, ar, ring, cool: lin('#566273'), hot: lin(css('--fun-fuel', '#ffc02e')), c: new T.Color(), painted: -1 }; paint(cur);
}
/* p: the root's pull, 0 to 1 */
function paint(p) { if (B.painted === p) return; B.painted = p; for (let i = 0; i < B.pos.count; i++) { const s = p * carries(HUB + B.pos.getX(i) / K); B.c.copy(B.cool).lerp(B.hot, Math.max(0, Math.min(1, s))); B.col.set([B.c.r, B.c.g, B.c.b], i * 3); } B.attr.needsUpdate = true; const l = Math.max(.22, .22 + p * .66); B.rod.scale.x = l - .18; B.head.position.x = l; B.ar.visible = p > .004; }
function place(c, v) { v.az = Math.max(-75, Math.min(75, v.az)); const { cam } = c, a = v.az * Math.PI / 180, p = v.pol * Math.PI / 180, s = TIP * K + .06, r = V.fit(s * 1.06, s * 1.08, cam.aspect, cam.fov) + .1; cam.position.set(r * Math.sin(p) * Math.sin(a), r * Math.cos(p), r * Math.sin(p) * Math.cos(a)); cam.lookAt(0, 0, 0); }
/* it goes on until the pull is there: the first frame after a rest has dt = 0 and changes nothing yet */
function frame(c, dt) {
  const calm = V.RM(), to = spun ? pullOf(n) / 100 : 0; cur = calm || Math.abs(to - cur) < .002 ? to : cur + (to - cur) * (1 - Math.exp(-dt / 260)); paint(cur);
  const w = calm ? 0 : Math.sqrt(cur); ang = (ang + w * dt * .0042) % (2 * Math.PI); B.g.rotation.z = ang + .32; return w > .001 || cur !== to;
}

/* ---------- the panel ---------- */
function made(b) { box = b; $('#p3d-n').oninput = e => aim(+e.target.value); $('.p3d-go').onclick = spin;
  $$('[data-by]').forEach(e => { const k = +e.dataset.by; e.setAttribute('aria-label', `${Math.abs(k)} percent ${k < 0 ? 'slower' : 'faster'}`); e.onclick = () => aim(n + k); }); }
function opened() { if (!said) tell('Which speed gives half of the take-off pull? Set it, then spin it up.'); show(); }
const answered = () => { const go = D.querySelector('.ask:not(#u-mirror) .go'); return !!go && !go.hidden; };   // the player's own sign: Continue shows
const when = () => { const l = root.__lesson; if (!l || !V.step()) return null; const k = formOf(l.B[l.idx()], P, answered()); return k && `${k} ${l.idx()}`; };
V.start(() => { panel = V.panel({ id: 'p3d', title: 'Spin a blade', label: 'One blade on its disc, in 3D. The more gold a place of the blade is, the harder it is pulled.', closeLabel: 'Close Spin a blade', css: CSS, say: SAY, side: SIDE,
  button: () => 'Spin a blade', when, home: () => HOME, build, place, frame, made, opened });
  /* the answer changes only the question's box, which the button does not watch: so the route is written again, as it is (as in c4) */
  const ask = D.querySelector('.ask:not(#u-mirror)'); let was = when(); if (panel && ask) new MutationObserver(() => { const now = when(); if (now !== was) { was = now; D.body.dataset.route = D.body.dataset.route; } }).observe(ask, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); });
root.S1Pull3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(), look: v => panel && panel.look(v),
  state: () => ({ ...(panel ? panel.state() : {}), n, spun, found, said, cur, ang }) };
})(typeof window !== 'undefined' ? window : globalThis);
