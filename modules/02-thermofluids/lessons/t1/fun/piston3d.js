/* t1 · a glass fire piston in 3D to push (window.T1Piston3D). A panel over the Watch (kit/fun/view3d.js), in two forms:
     squeeze   steps 4 and 5: push, and the air glows; then wait: still squeezed, but it cools. Doing the squeezing heats; being
               squeezed does not. At step 4 only once its question is answered (T1Find.told()). The piston stays in here: air
               that spreads out cools, a hint at step 9's question.
     spark     the last step: tinder at the tip. A slow push leaks its heat, a fast one lights it. The piston comes out too: at once, and
               the air ends near the room; after it has cooled, and it ends far colder.
   Air and room come from calc.js (window.T1). Made up, and said on the panel: 12 to 1, the leak, when tinder glows.
   No energy in numbers: trapped air goes by cv, the lesson teaches cp. The bars show shares: put in = still in the air + gone.
   The air has JetTemp's colour. The rules are pure functions, for test/piston3d.mjs. */
(function (root) {
'use strict';
const A = root.T1, T0 = A.A.T0;

/* ---------- the rules ---------- */
const RATIO = 12, TAU = 2, GLOW = 300;                  // made up: squeezed 12 to 1; the leak's time constant, s; assumed: tinder glows from here, °C
const FAST = .25, SLOW = 4, STEP = 1 / 480, REST = .5, NEAR = 45;    // seconds for a whole push; the longest piece of time worked at once, s; this near is the room, K; out again less than this below it: let go at once, K
const X1 = 1 / RATIO, xOf = v => v < 100 ? 1 - v / 100 * (1 - X1) : X1, inOf = x => (1 - x) / (1 - X1) * 100;   // the slider, 0 to 100 % in, to the air's share of the tube
const fresh = () => ({ x: 1, T: T0, in: 0, gone: 0, goal: 1, rate: 0, peak: T0, lit: false, out: false, end: T0 });
const aim = (s, x, sec = FAST) => { const out = x > s.x; if (out !== s.out) s.peak = s.T; s.out = out; s.goal = x; s.rate = Math.log(RATIO) / sec; return s; };   // peak: the hottest since it last turned round
const squeeze = (s, x) => { const T = s.T * Math.pow(s.x / x, A.g - 1); s.in += A.cv * (T - s.T); s.T = T; s.x = x; };   // work
const leak = (s, T) => { s.gone += A.cv * (s.T - T); s.T = T; };   // heat
/* on by dt seconds, in small pieces: the same air on slow and quick screens */
function run(s, dt, tinder) {
  for (let left = dt; left > 1e-9;) { const h = Math.min(STEP, left), k = Math.exp(s.rate * h); left -= h;
    if (s.x !== s.goal) { squeeze(s, s.goal < s.x ? Math.max(s.goal, s.x / k) : Math.min(s.goal, s.x * k)); s.peak = Math.max(s.peak, s.T); if (s.x === 1) s.end = s.T; if (tinder && s.T - A.K0 >= GLOW) s.lit = true; }
    leak(s, T0 + (s.T - T0) * Math.exp(-h / TAU)); if (s.x === s.goal && Math.abs(s.T - T0) < REST) { leak(s, T0); break; } }
  return s;
}
const busy = s => s.x !== s.goal || s.T !== T0, press = s => s.T / T0 / s.x, kept = s => s.in - s.gone;
const quick = s => T0 - s.end < NEAR;   // it came out before much heat had leaked away
const formOf = (p, P, told) => p && (p === P.myth ? (told ? 'squeeze' : null) : p === P.books ? 'squeeze' : p === P.end ? 'spark' : null) || null;
const PURE = { RATIO, TAU, GLOW, FAST, SLOW, X1, xOf, inOf, fresh, aim, run, busy, press, kept, quick, formOf };
if (typeof document === 'undefined') { root.T1Piston3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.T1P, f = root.LP.f, icon = V && V.icon;
if (!V || !root.Jet3D || !root.JetTemp) return;
const HOME = { az: -16, pol: 76, zoom: 1 }, told = () => !!(root.T1Find && root.T1Find.told());
const tok = (k, or) => getComputedStyle(D.body).getPropertyValue(k).trim() || or;
const CSS = `
.p3d{--p-in:var(--fun-go,#ffb443);--p-gone:var(--fun-plan,#8fbcf0)}
.p3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.p3d-say{display:grid;align-items:center;min-height:62px;margin:0;padding:0 var(--sp-4);text-align:center;font-size:15px;line-height:1.35}.p3d-say p{margin:0}
.p3d-box{width:100%;max-width:560px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-4)}
.p3d-read{display:flex;justify-content:space-between;gap:var(--sp-3);font-size:14px;line-height:1.3}.p3d-read p{margin:0;white-space:nowrap}
.p3d-read span{display:block;color:var(--ink-2)}.p3d-read b{font:500 20px/1.25 var(--f-mono);font-variant-numeric:tabular-nums}
.p3d-read i{display:inline-block;width:14px;height:14px;margin-right:6px;border-radius:50%;border:1px solid var(--ink)}
.p3d-bars{display:grid;grid-template-columns:auto 1fr;gap:1px var(--sp-3);margin-top:var(--sp-1);font-size:14px;line-height:19px}
.p3d-bars div{position:relative;border-left:1px solid transparent}.p3d-bars div::before{content:"";position:absolute;left:var(--z);top:-1px;bottom:-1px;border-left:1.5px solid var(--ink-2)}
.p3d-bars i{position:absolute;top:4px;height:11px;border-radius:2px;background:var(--p-in)}
.p3d-bars [data-b=gone] i{background:repeating-linear-gradient(115deg,var(--p-gone) 0 4px,transparent 4px 7px);box-shadow:inset 0 0 0 1px var(--p-gone)}
.p3d-low{display:grid;gap:var(--sp-1);padding-top:var(--sp-1)}
.p3d-low label{display:flex;justify-content:space-between;font-weight:500;line-height:20px}.p3d-low label b{font:500 15px/20px var(--f-mono)}
.p3d-low input{display:block;width:100%;height:var(--ctl-h);margin:-6px 0 -4px;accent-color:var(--p-in);cursor:pointer;touch-action:pan-y}
.p3d-low div>#p3d-x:focus-visible{outline:none!important;box-shadow:none!important}.p3d-low div:has(>#p3d-x:focus-visible){outline:3px solid var(--focus);outline-offset:3px;border-radius:var(--r-sm,8px)}
.p3d-row{display:flex;gap:6px}.p3d-row button{flex:1 1 auto;padding:0 9px;white-space:nowrap}
.p3d-note{margin:0 auto;max-width:560px;padding:var(--sp-2) var(--sp-4) 0;text-align:center;font-size:14px;color:var(--ink-2)}
@media (max-width:599.98px) and (min-height:600px){.p3d .jv-view{flex-basis:clamp(170px,calc(100dvh - 384px),440px)}}
@media (min-width:600px) and (min-height:600px){.p3d .jv-view{flex-basis:230px}}
@media (max-width:460px){.p3d[data-form=spark] .p3d-new{flex:0 0 44px;padding:0}.p3d[data-form=spark] .p3d-new span{display:none}}
@media (max-width:330px){.p3d-row,.p3d-read{flex-wrap:wrap;row-gap:4px}}
@media (min-width:600px) and (min-height:700px){.p3d-say{font-size:16px;min-height:54px}.p3d-read b{font-size:24px}}`;
const SAY = '<div class="p3d-say"><p role="status"></p></div>';
const SIDE = `<div class="p3d-box"><div class="p3d-read"><p><span>Temperature</span><i></i><b class="p3d-t"></b> °C</p><p><span>Pressure</span><b class="p3d-p"></b> times the air outside</p></div>
<div class="p3d-bars" role="img">${[['in', 'put in'], ['kept', 'still in the air'], ['gone', 'gone to the tube']].map(([k, t]) => `<span>${t}</span><div data-b="${k}"><i></i></div>`).join('')}</div></div>
<div class="p3d-box p3d-low"><div><label for="p3d-x"><span>Piston</span><b class="p3d-in"></b></label><input id="p3d-x" type="range" min="0" max="100" step="5" value="0"></div>
<div class="p3d-row"><button type="button" class="go" data-p="fast">Push fast</button><button type="button" data-p="slow">Push slowly</button><button type="button" data-p="out">Pull out</button><button type="button" class="p3d-new" aria-label="New air">${icon('M4 5v5h5M4.6 10A8 8 0 1 1 4 13')}<span>New air</span></button></div></div>
<p class="p3d-note"></p>`;

/* ---------- what is going on ---------- */
let box, panel = null, form = 'squeeze', s = fresh(), key = '', said = '', base = '', hint = '', lead = '', used = false, mine = false, span = 1.75, ph = 0;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)];
const tell = t => { if (t !== said) { said = t; $('.p3d-say p').textContent = t; } };
/* the bars in words, for a screen reader: true while the air moves or cools, and at rest. At rest it is as warm as the room, so nothing put in is left in it */
const books = () => 'Energy: ' + (s.goal < s.x ? 'your push is putting energy into the air.' : s.goal > s.x ? 'the air is pushing the piston out, and pays for it.' : s.T > T0 ? 'what you put in is leaking out of the air, to the tube.'
  : s.T < T0 ? 'the air has less than it started with. Heat is coming back from the tube.' : s.in ? 'nothing of what you put in is still in the air. All of it has gone to the tube.' : 'nothing put in yet.');
/* one line for the air as it is now, true as long as it stands */
function line() {
  const d = s.T - T0, inn = s.x === X1, out = s.x === 1, hot = d > 3, cold = d < -3, spark = form === 'spark';
  if (s.goal < s.x) return s.rate > 2 || d < 0 ? 'In it goes! Your push puts energy into the air.' : 'Slowly, slowly. Your push puts energy in, and heat leaks out through the glass.';
  if (s.goal > s.x) return 'Out it comes! Now the air does the pushing, and pays for it with its own warmth.';
  if (!spark) {
    if (out) return 'Just air in a glass tube, as warm as the room. Give it one hard push!';
    if (hot) return s.T - A.K0 > 100 ? 'Hot! And nothing burned: your push did that. Now wait, and watch. The piston stays in.' : 'It is cooling. The piston has not moved, but the heat leaks out through the glass.';
    return inn ? `As cool as the room again, and still squeezed: about ${RATIO} times the air outside. Squeezing heats air. Staying squeezed does not.` : 'As cool as the room again, and still squeezed. Only more pushing can heat it now.';
  }
  if (cold) return !s.out ? 'Still colder than the room, because it started so cold. Let it warm up, or take new air.' : out && quick(s) ? 'Out before the heat leaked away: the air paid your push back, and ends only a bit colder than it began. Now hold it in until it cools, then pull.' : 'Brr! Colder than the room: its heat had leaked away. Then the air pushed the piston out, and paid with its own warmth.';
  if (out) return s.lit ? 'And out comes a glowing ember. Long ago, people really lit fires like this.' : used ? 'Back at the start, as warm as the room. Now try one really fast push.' : `A pinch of dry tinder sits at the tip. It glows from about ${GLOW} °C. Can you light it with nothing but air?`;
  if (s.lit) return hot ? 'It glows! No match, no spark. You squeezed the air so fast that it lit the tinder.' : 'The ember glows, but the air is as cool as the room again. Now pull the piston out. What will the air do?';
  if (inn) return hot ? `No glow. ${f(s.peak - A.K0)} °C was the hottest it got: too much heat leaked out on the way. Try faster!` : 'No glow, and the air is as cool as the room again. Pull the piston out. What will the air do?';
  return hot ? 'Warmer! But when you stop, the heat leaks away. Do it in one fast push.' : 'As cool as the room again. The tinder needs one fast push, all the way in.';
}
const speak = () => { const l = line(); if (l !== base) { base = l; hint = lead = ''; } tell(hint || (s.x === s.goal ? lead : '') + l); };
const thumb = () => { const e = $('#p3d-x'); e.step = s.x === s.goal ? 5 : 1; e.value = Math.round(inOf(s.x)); };   // it stands where the piston is, also between its marks
const text = (q, t) => { const e = $(q); if (e.textContent !== t) e.textContent = t; };
function words() {
  const n = Math.round(inOf(s.x)), t = `${f(Math.round(s.T - A.K0) || 0).replace('-', '−')}`, u = A.cv * T0, k = kept(s) / u, i = s.in / u, z = form === 'spark' ? .26 : 0; span = Math.max(span, i);
  if (s.x === s.goal || mine) thumb();
  text('.p3d-t', t); text('.p3d-p', f(press(s), 1)); text('.p3d-in', `${n} % in`); $('#p3d-x').setAttribute('aria-valuetext', `${n} percent in`); $('.p3d-read i').style.background = root.JetTemp.css(s.T);
  /* put in is as long as the two under it, end to end; air colder than the room: its bar goes the other way */
  const w = (1 - z) / span, bar = (b, a, c) => { const e = $(`[data-b=${b}] i`); e.style.left = `${100 * (z + Math.min(a, c) * w)}%`; e.style.width = `${100 * Math.abs(c - a) * w}%`; };
  $('.p3d-bars').style.setProperty('--z', `${100 * z}%`); bar('in', 0, i); bar('kept', 0, k); bar('gone', k, i); $('[data-b=kept] i').style.background = root.JetTemp.css(s.T);
  const a = books(), e = $('.p3d-bars'); if (e.getAttribute('aria-label') !== a) e.setAttribute('aria-label', a);
}
const all = () => { speak(); words(); if (panel) panel.ask(); };
/* less motion: the piston is there at once, and the line says so */
function go(x, sec, button) { used = true; mine = button; hint = lead = ''; aim(s, x, sec);
  if (V.RM() && s.x !== s.goal) { lead = x > s.x ? 'Pulled out. ' : sec === SLOW ? `Pushed in, over ${SLOW} slow seconds. ` : 'Pushed in. '; while (s.x !== s.goal) run(s, STEP, form === 'spark'); base = line(); } all(); }
function push(sec) { if (s.x === X1) { base = line(); hint = form === 'spark' ? 'It is all the way in. Pull it out, or take new air.' : 'It is all the way in. Take new air to push again.'; all(); return; } go(X1, sec, true); }
const pull = () => { if (s.x < 1) go(1, FAST, true); else { base = line(); hint = 'It is all the way out already. Push!'; all(); } };
function slide(v) { let x = xOf(Math.round(v / 5) * 5);
  if (form === 'squeeze' && x > s.x) { x = xOf(Math.min(100, Math.ceil(inOf(s.x) / 5 - 1e-6) * 5)); if (x > s.x) x = s.x; go(x, FAST, true); base = line(); hint = 'Here the piston stays in: a catch holds it. Take new air to start again.'; all(); return; }
  go(x, FAST, false); }
function again() { s = fresh(); used = mine = false; span = 1.75; hint = lead = said = ''; all(); }

/* ---------- the scene ---------- */
const L = 2.4, RI = .4, RO = .6, TILT = 64 * Math.PI / 180, DOTS = 72, AT = [2.05, -.62];   // air's length, bore, glass, lean, closed end
let B = null;
const tri = v => Math.abs((v % 2 + 2) % 2 - 1);
function build(c) {
  const { T, J, scene, view } = c, lib = J.materials(), M = k => { const m = lib.make(k, k, 't1'); m.userData = {}; return m; }, C = h => new T.Color(h).convertSRGBToLinear();
  const add = (g, m, x = 0, y = 0, z = 0, to = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; }, tube = (r, l, n = 48, r2 = r) => new T.CylinderGeometry(r2, r, l, n), lathe = p => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 48);
  const std = (col, metalness, roughness) => new T.MeshStandardMaterial({ color: C(col), metalness, roughness }), wood = std('#5a2e15', 0, .42), brass = std('#c98f3c', 1, .24), dark = M('fadec');
  const sun = new T.DirectionalLight(0xfff0dc, .85); sun.position.set(-3, 7, 6); const rim = new T.DirectionalLight(0x9cc2ff, .9); rim.position.set(4, 4, -7); scene.add(sun, rim, new T.HemisphereLight(0xcfd8e6, 0x1a1410, .4));
  const soft = J.canvasTex(128, 128, (g, W) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, W, W); });
  /* the table, a soft shadow, two rings on posts that hold the tube */
  const y0 = AT[1] - .74, st = Math.sin(TILT), ct = Math.cos(TILT), on = y => [AT[0] - y * st, AT[1] + y * ct];
  add(tube(2.2, .1, 96), new T.MeshStandardMaterial({ color: C('#101f3a'), roughness: 1, envMapIntensity: .25 }), .7, y0 - .05, 0);
  const shade = add(new T.PlaneGeometry(4.6, 2.1), new T.MeshBasicMaterial({ map: soft, color: 0x000000, transparent: true, opacity: .55, depthWrite: false }), .95, y0 + .006, 0); shade.rotation.x = -Math.PI / 2;
  const O = new T.Group(); O.position.set(...AT, 0); O.rotation.z = TILT; scene.add(O);
  for (const y of [.62, 2.2]) { const [x, h] = on(y), top = h - RO / st - .02; add(new T.BoxGeometry(.24, top - y0, .5), wood, x, (top + y0) / 2, 0); add(new T.BoxGeometry(.5, .08, .8), wood, x, y0 + .04, 0); add(lathe([[RO, -.09], [RO + .07, -.09], [RO + .07, .09], [RO, .09]]), brass, 0, y, 0, O); }
  add(lathe([[RI, L + .3], [RI, L + .46], [RO + .06, L + .46], [RO + .06, L + .26], [RO, L + .26]]), brass, 0, 0, 0, O);
  /* the trapped air: a glowing volume, dots, a halo and a light */
  const airM = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), air = add(tube(RI - .005, 1).translate(0, .5, 0), airM, 0, 0, 0, O); air.renderOrder = 1;
  const dotM = new T.MeshBasicMaterial({ toneMapped: false }), dots = new T.InstancedMesh(new T.SphereGeometry(.034, 10, 8), dotM, DOTS); dots.frustumCulled = false; O.add(dots);
  const halo = (r) => { const o = new T.Sprite(new T.SpriteMaterial({ map: soft, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, toneMapped: false })); o.scale.set(r, r, 1); o.renderOrder = 6; O.add(o); return o; }, glow = halo(2.7), lamp = new T.PointLight(0xffffff, 0, 5, 1.6); O.add(lamp);
  /* the piston: a head, hollow at its tip for the tinder, a stick and a knob */
  const R = new T.Group(); O.add(R); const end = L * (1 - X1) + .62;
  add(lathe([[.2, .1], [.24, 0], [RI - .03, .04], [RI - .03, .34], [.16, .42], [0, .42]]), dark, 0, 0, 0, R); for (const y of [.13, .25]) add(tube(RI - .008, .06), brass, 0, y, 0, R); add(tube(.2, .02), dark, 0, .1, 0, R);
  add(tube(.12, end - .4), wood, 0, (end + .4) / 2, 0, R); add(tube(.17, .12), brass, 0, end, 0, R); add(new T.SphereGeometry(.4, 48, 32), wood, 0, end + .36, 0, R).scale.y = .86;
  const fluff = new T.MeshStandardMaterial({ color: C('#b98d55'), roughness: 1 }), fire = new T.MeshBasicMaterial({ color: C(tok('--fun-comb', '#ff9a4a')), toneMapped: false }), tinder = new T.InstancedMesh(new T.IcosahedronGeometry(.075, 0), fluff, 16); { const o = new T.Object3D(); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .13 * Math.sqrt(i / 16); o.position.set(r * Math.cos(a), .05 - .06 * tri(i * .37), r * Math.sin(a)); o.rotation.set(i, i * 2, i * 3); o.scale.setScalar(.7 + .5 * tri(i * .61)); o.updateMatrix(); tinder.setMatrixAt(i, o.matrix); } } R.add(tinder);
  const ember = halo(2.1); ember.material.color.copy(C(tok('--fun-comb', '#ff9a4a')));
  /* the glass: a clear body, and light along its edges */
  const body = add(tube(RO, L + .5, 64).translate(0, (L + .1) / 2, 0), new T.MeshStandardMaterial({ color: 0xcfe2ff, metalness: 0, roughness: .06, envMapIntensity: 1.3, transparent: true, opacity: .1, depthWrite: false }), 0, 0, 0, O); body.renderOrder = 3;
  const edge = (r, l, y, k) => { const o = add(new T.CylinderGeometry(r, r, l, 64, 1, true), new T.ShaderMaterial({ uniforms: { c: { value: C('#bcd8ff') }, k: { value: k } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform vec3 c;uniform float k;varying vec3 n,v;void main(){vec3 m=normalize(n);float e=pow(1.-abs(dot(m,normalize(v))),3.),h=pow(max(dot(m,normalize(vec3(.1,.75,.66))),0.),90.);gl_FragColor=vec4(c*(e*k+h*.55*k),1.);}' }), 0, y, 0, O); o.renderOrder = 4; };
  edge(RO, L + .5, (L + .1) / 2, .75); edge(RI, L + .3, (L + .3) / 2, .5);
  view.querySelectorAll('.p3d-tag').forEach(t => t.remove());
  const tags = ['trapped air', 'piston', 'tinder'].map(t => { const el = D.createElement('span'); el.className = 'p3d-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { t, el, p: new T.Vector3() }; });
  B = { O, R, air, dots, glow, lamp, tinder, fluff, fire, ember, tags, end, col: new T.Color(), m4: new T.Matrix4(), v3: new T.Vector3() };
}
/* the camera: all of it fits; nearer, it looks at the trapped air */
function place(c, v) { const { cam } = c, a = v.az * Math.PI / 180, p = v.pol * Math.PI / 180, k = Math.min(1, v.zoom - 1), q = [-.45 + k * 2.25, .24 - k * .7, 0], r = V.fit(3.3, 2.15, cam.aspect, cam.fov) + .3;
  cam.position.set(q[0] + r * Math.sin(p) * Math.sin(a), q[1] + r * Math.cos(p), r * Math.sin(p) * Math.cos(a)); cam.lookAt(...q); }
function frame(c, dt) {
  const calm = V.RM(), was = busy(s); if (was) { run(s, dt / 1000, form === 'spark'); speak(); words(); }
  const { m4, col } = B, y = s.x * L, h = Math.min(1, Math.max(0, (s.T - T0) / 420)); root.JetTemp.color(s.T, col);
  B.R.position.y = y; B.air.scale.y = y; B.air.material.color.copy(col); B.air.material.opacity = .5 - .3 * s.x + .4 * h; B.dots.material.color.copy(col).lerp(new c.T.Color(1, 1, 1), .25);
  B.glow.position.y = B.lamp.position.y = y / 2; B.glow.material.color.copy(col); B.glow.material.opacity = (s.lit ? .4 : .9) * h; B.glow.visible = h > .01; B.lamp.color.copy(col); B.lamp.intensity = 3.2 * h;
  const spark = form === 'spark'; B.tinder.visible = spark; B.tinder.material = s.lit ? B.fire : B.fluff; B.ember.visible = spark && s.lit; B.ember.position.y = y; if (spark && s.lit && h < .3) { B.lamp.color.copy(B.fire.color); B.lamp.intensity = 1.1; B.lamp.position.y = y; }
  if (!calm && was) ph += dt / 1000 * Math.sqrt(s.T / T0) * Math.min(1, .15 + Math.abs(s.T - T0) / 40 + (s.x !== s.goal ? 1 : 0));
  for (let i = 0; i < DOTS; i++) { const a = i * 2.4 + ph * (tri(i * .37) - .5) * 5, r = (RI - .05) * Math.sqrt(tri(i * .618 + ph * (.5 + tri(i * .23)))); B.dots.setMatrixAt(i, m4.makeTranslation(r * Math.cos(a), .04 + (y - .08) * tri(i * .7549 + ph * (.6 + tri(i * .41) * .9)), r * Math.sin(a))); } B.dots.instanceMatrix.needsUpdate = true;
  return busy(s);
}
/* the names, where the parts are; one with no room waits */
function drawn(c) { const w = c.view.clientWidth, h = c.view.clientHeight, y = s.x * L, put = [], at = { 'trapped air': [1.08, y / 2], piston: [.75, y + B.end - .1], tinder: [-1, y + .1] };
  for (const t of B.tags) { const p = B.O.localToWorld(B.v3.set(...at[t.t], 0)).project(c.cam), tw = t.w || (t.w = t.el.offsetWidth), x = (p.x + 1) * w / 2, yy = (1 - p.y) * h / 2, ok = (t.t !== 'tinder' || form === 'spark') && x > tw / 2 + 2 && x < w - tw / 2 - 2 && yy > 9 && yy < h - 9 && !put.some(q => Math.abs(q.x - x) < (q.w + tw) / 2 + 6 && Math.abs(q.y - yy) < 18);
    t.el.style.visibility = ok ? '' : 'hidden'; if (ok) put.push({ x, y: yy, w: tw }); t.el.style.transform = `translate(${x.toFixed(1)}px,${yy.toFixed(1)}px) translate(-50%,-50%)`; } }
/* a tap on the stick pushes it, and in the last step pulls it out again */
const tap = (c, ray) => { if (ray.intersectObject(B.R, true)[0]) { if (form === 'spark' && s.goal === X1) pull(); else push(FAST); } };

/* ---------- the panel ---------- */
const TITLE = { squeeze: 'Push, then wait', spark: 'Light the tinder' };
function made(b) { box = b; $('#p3d-x').oninput = e => slide(+e.target.value); $$('[data-p]').forEach(e => { e.onclick = { fast: () => push(FAST), slow: () => push(SLOW), out: pull }[e.dataset.p]; }); $('.p3d-new').onclick = again; }
function opened(k) { if (k === key) { all(); return; } key = k; form = k.split(' ')[0]; const spark = form === 'spark'; box.dataset.form = form; $('h2').textContent = TITLE[form]; $('[data-p=out]').hidden = !spark; $('.p3d-new').setAttribute('aria-label', spark ? 'New air and new tinder' : 'New air');
  $('.p3d-note').textContent = `Made up for this toy: the air is squeezed ${RATIO} to 1, and every ${TAU} seconds about two thirds of the extra heat leaks out. ${spark ? `Assumed: tinder glows from ${GLOW} °C. The ember’s own heat is not counted. ` : ''}The dots rest when nothing changes. Not to scale.`; again(); }
V.start(() => { panel = V.panel({ id: 'p3d', title: TITLE.squeeze, label: '3D glass tube with a piston in it, and air trapped under the piston.', closeLabel: 'Close the fire piston', css: CSS, say: SAY, side: SIDE,
  button: k => k.startsWith('spark') ? 'Light the tinder' : 'Try the fire piston', when: () => { const k = formOf(V.step(), P, told()); return k && `${k} ${root.__lesson.idx()}`; }, home: () => HOME, build, place, frame, drawn, tap, made, opened });
  /* step 4's answer changes nothing that view3d.js watches: a comment put into the picture and taken out makes it look */
  let knew = told(); const look = () => { if (knew === told()) return; knew = told(); const p = D.querySelector('#u-ws .pic'); if (p) { const n = D.createComment(''); p.append(n); n.remove(); } };
  D.addEventListener('click', () => setTimeout(look, 0)); });
root.T1Piston3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(), skip: sec => { run(s, sec, form === 'spark'); all(); },   /* for the tests: the clock */
  state: () => ({ ...(panel ? panel.state() : {}), form, s: { ...s }, said, ph, ember: !!B && B.ember.visible, head: B && B.R.position.y / L }) };
})(typeof window !== 'undefined' ? window : globalThis);
