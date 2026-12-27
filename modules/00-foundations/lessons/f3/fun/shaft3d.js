/* f3 · the end of ESN 011's fan shaft in its bearing, in 3D, and a jack to push it with (window.F3Shaft3D). A panel over the Watch (kit/fun/view3d.js), in four forms:
     gauge   step 8: push straight down or straight across and read the two gauges. With 1 kN they read one column of the matrix.
     turn    step 10: turn the push all the way round. The movement draws its ellipse; find the two lines on which both point the same way.
     hunt    step 14: a new support behind a cover. Aim, push, see where the shaft goes; find a push that it follows, then its partner at right angles.
     search  steps 17 and 18: the same hunt with the two factors, and the rule of step 16: across bigger, push down less; down bigger, push down more.
   Never at a step that asks a question (2, 4, 5, 9, 11, 12, 16), so it gives nothing away there: step 8 pushes along one line only (step 9 asks for a push
   with two parts), step 10 shows no factor (steps 11 and 12 ask for them), and no hidden support has its line near that of step 16 or of the Do.
   The lesson's support and the jack's push are calc.js's (window.F3). The hidden supports are made up here, and the panel says so. Assumed: slow pushes, small
   movements. The movement is drawn far larger than life; the arrows of push and movement have a scale each, the same in every form.
   Gold is the push, green-blue the movement; the push is the thin arrow and the movement the wide one. The rules without a screen are pure functions, for test/shaft3d.mjs. */
(function (root) {
'use strict';
const F = root.F3, A = F.A;

/* ---------- the rules ---------- */
const PUSH = A.PUSH, NEAR = .5;                     // kN; a push this close to a line, in degrees, counts as on it: every line lies on a whole degree, and the slider moves by 1
const HIDDEN = [18, 34, 56, 72], BIG = 8, SMALL = 3;   // made up: where the soft line lies, in degrees, and the factors along it and at right angles to it, µm/kN
const table = d => { const [c, s] = F.dir(d); return [BIG * c * c + SMALL * s * s, (BIG - SMALL) * c * s, (BIG - SMALL) * c * s, BIG * s * s + SMALL * c * c]; };
const line = d => ((d % 180) + 180) % 180, off = (a, b) => { const d = Math.abs(line(a) - line(b)); return Math.min(d, 180 - d); };
/* a push of kN at d degrees on a support: the movement in µm, where it points, how far it is turned from the push, and the two factors (null for a part that is zero) */
const push = (m, d, kN = PUSH) => { const p = F.dir(d).map(v => +(v * kN).toFixed(9)), out = F.mul(m, p), at = (F.angle(out) + 360) % 360; return { p, out, at, turn: ((at - d) % 360 + 540) % 360 - 180, k: p.map((v, i) => Math.abs(v) < 1e-6 ? null : out[i] / v) }; };
const soft = m => F.favourite(m).at, lines = m => [soft(m), soft(m) + 90], onLine = (m, d) => lines(m).findIndex(a => off(a, d) <= NEAR);   // 0: the soft line, 1: its partner, −1: neither
const deal = (rnd, was) => { let i = Math.floor(rnd() * HIDDEN.length); return i === was ? (i + 1) % HIDDEN.length : i; };
/* the panel's form at a step, by the step's picture */
const formOf = (p, P) => p && (p === P.table ? 'gauge' : p === P.turn ? 'turn' : p === P.second ? 'hunt' : [P.fix, P.end].includes(p) ? 'search' : null) || null;
const PURE = { PUSH, NEAR, HIDDEN, BIG, SMALL, table, line, off, push, soft, lines, onLine, deal, formOf };
if (typeof document === 'undefined') { root.F3Shaft3D = PURE; return; }

const D = document, V = root.JetView3D, f = root.LP.f, P = root.F3P, icon = V && V.icon;
if (!V || !root.Jet3D || !root.JetESN011) return;
const HOME = { az: -17, pol: 80, zoom: 1 };
const css = (n, or) => getComputedStyle(D.body).getPropertyValue(n).trim() || or;
const CSS = `
.s3d{--t-push:var(--fun-fuel,#ffc02e);--t-move:var(--fun-flow,#5fd6c0)}
.s3d .jv-view{cursor:grab}
.s3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.s3d-say{display:grid;align-items:center;min-height:64px;margin:0 auto;max-width:44em;padding:0 var(--sp-4);text-align:center;font-size:15px;line-height:1.35}.s3d-say p{margin:0;text-wrap:balance}
.s3d-gs{display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-3);width:100%;max-width:620px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3)}
.s3d-g{min-width:0;padding:6px var(--sp-3);border-radius:var(--r-m);background:var(--stage-raise);border-left:4px solid var(--t-push);font-size:14px;line-height:1.35}.s3d-g.mv{border-left-width:9px;border-color:var(--t-move)}
.s3d-g p{margin:0;display:flex;justify-content:space-between;gap:var(--sp-2);white-space:nowrap}.s3d-g b{font:500 16px/1.35 var(--f-mono)}.s3d-g .s3d-h{font-weight:600}
.s3d-low{width:100%;max-width:620px;margin:0 auto;box-sizing:border-box;padding:var(--sp-2) var(--sp-3) 0;display:grid;gap:var(--sp-1)}
.s3d-low label{display:flex;justify-content:space-between;font-weight:500}.s3d-low label b{font:500 16px var(--f-mono)}
.s3d-low input{width:100%;height:var(--ctl-h);margin:-8px 0 0;accent-color:var(--t-push);cursor:pointer;touch-action:pan-y}
.s3d-low div>#s3d-d:focus-visible{outline:none!important;box-shadow:none!important}.s3d-low div:has(>#s3d-d:focus-visible){outline:3px solid var(--focus);outline-offset:3px;border-radius:var(--r-sm,8px)}
.s3d-row{display:flex;gap:6px}.s3d-row>button{flex:1 1 auto;padding:0 8px}.s3d-row>button[data-by]{flex:1 1 44px;padding:0;font-family:var(--f-mono)}
.s3d-row button[aria-pressed=true]{border:2px solid var(--accent);font-weight:600}
.s3d-f{grid-column:1/3;margin:0;text-align:center;font-size:15px;line-height:1.3}.s3d-f b{font:500 16px var(--f-mono)}
.s3d-found{margin:0;display:flex;justify-content:center;gap:var(--sp-4);font-size:14px;min-height:20px}
.s3d-note{margin:0;padding:var(--sp-2) var(--sp-4) 0;text-align:center;font-size:14px;color:var(--ink-2)}
@media (max-width:599px) and (min-height:640px){.s3d .jv-view{flex-basis:216px}}
@media (min-width:600px) and (min-height:700px){.s3d-say{font-size:16px;min-height:56px}}`;
const SAY = '<div class="s3d-say"><p role="status"></p></div>';
const SIDE = `<div class="s3d-gs"><div class="s3d-g"><p class="s3d-h">Push, thin arrow</p><p><span class="s3d-p1"></span><b class="s3d-v1"></b></p></div>
<div class="s3d-g mv"><p class="s3d-h">Movement, wide</p><p class="s3d-r1"><span></span><b></b></p><p class="s3d-r2"><span></span><b></b></p></div><p class="s3d-f">factor across <b class="s3d-k0"></b> · factor down <b class="s3d-k1"></b></p></div>
<div class="s3d-low"><div class="s3d-row s3d-ways"><button type="button" data-way="90">Push down</button><button type="button" data-way="0">Push across</button></div>
<div><label for="s3d-d"><span></span><b class="s3d-now"></b></label><input id="s3d-d" type="range" min="0" max="360" step="1" value="90"></div>
<div class="s3d-row s3d-by"><button type="button" data-by="-5">−5</button><button type="button" data-by="-1">−1</button><button type="button" class="go s3d-go"></button><button type="button" data-by="1">+1</button><button type="button" data-by="5">+5</button></div>
<p class="s3d-found"></p></div><p class="s3d-note"></p>`;

/* ---------- what is going on ---------- */
let box, panel = null, B = null, key = '', form = 'gauge', told = '', deg = 90, kN = PUSH, done = false, tries = 0, found = [], seen = new Set(), hid = -1, open = 0, round = false, rnd = Math.random, cur = [0, 0];
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)], hunting = () => form === 'hunt' || form === 'search';
const M = () => hunting() ? table(HIDDEN[hid]) : A.SUP, now = () => push(M(), deg, kN), um = v => `${f(v, 1).replace(/\.0$/, '')} µm`, whole = v => `${Math.round(v) % 360}°`, k1 = v => v == null ? 'none' : f(v, 1);
const tell = t => { if (t !== told) { told = t; $('.s3d-say p').textContent = t; } };
const range = () => { const r = $('#s3d-d'), [a, b, v] = form === 'gauge' ? [1, PUSH, kN] : form === 'turn' ? [0, 360, deg] : [0, 180, deg]; r.min = a; r.max = b; r.value = v; };
/* words for the push that has just been made */
function answer() {
  const r = now(), t = Math.abs(r.turn), i = onLine(M(), deg);
  if (form === 'gauge') { const down = deg === 90, col = down ? 'second' : 'first', way = down ? 'down' : 'across'; return kN === 1 ? `1 kN ${way}: ${f(r.out[0])} across and ${f(r.out[1])} down. That is the ${col} column of the matrix.` : `Both gauges move! Across ${um(r.out[0])}, down ${um(r.out[1])}. ${kN === PUSH ? 'Now try it with only 1 kN.' : `That is ${kN} times the ${col} column.`}`; }
  if (form === 'turn') return i >= 0 ? found.length === 2 ? 'Same way! That is both lines. A push along them is not turned at all.' : 'Same way! The support does not turn this push. One more line hides somewhere. Find it.' : `Turned: the movement points ${f(t)}° away from your push. ${found.length === 2 ? 'Only the two lines are not turned.' : 'Keep turning until both arrows point the same way.'}`;
  if (i >= 0) return found.length === 2 ? 'Same way again! The two lines stand at right angles, one along each strut.' : `Same way, after ${tries} push${tries > 1 ? 'es' : ''}! The ${i ? 'stiff' : 'soft'} strut hides here. A second line is not turned either. Where?`;
  if (found.length) return `Turned by ${f(t)}°. Your first line is at ${whole(lines(M())[found[0]])}. What is at right angles to it?`;
  if (deg > 90 || deg === 0) return `Turned by ${f(t)}°. What happens if you push the way it went?`;
  if (form === 'search' && r.k.every(v => v != null)) { const [a, b] = r.k; return f(a, 1) === f(b, 1) ? `The factors are almost equal. Very close: ${r.turn > 0 ? 'push down a little more.' : 'push down a little less.'}` : `Across × ${k1(a)}, down × ${k1(b)}. ${a > b ? 'Across is bigger: push down less.' : 'Down is bigger: push down more.'}`; }
  return `Turned by ${f(t, t < 1 ? 1 : 0)}°: it went ${r.turn > 0 ? 'further down' : 'further across'} than you pushed. What if you push the way it went?`;
}
const START = { gauge: 'Two gauges touch the bearing: one across, one down. Push straight down. Which one moves?', turn: 'The push stays the same size. Turn it with the slider. Where does the shaft go?', hunt: 'A made-up support, with its struts hidden. Aim, then push. Can you find a push that the shaft follows?', search: 'A made-up support, with its struts hidden. Aim, push, and compare the two factors. Equal? Then you have it.' };
function words() {
  const r = now(), show = done, set = (q, t) => { const e = $(q); if (e.textContent !== t) e.textContent = t; }, g = form === 'gauge';
  set('.s3d-p1', g ? !done ? 'none yet' : deg === 90 ? 'straight down' : 'straight across' : 'points at'); set('.s3d-v1', g ? done ? `${kN} kN` : '' : whole(deg));
  set('.s3d-r1 span', g ? 'across' : 'goes to'); set('.s3d-r1 b', g ? show ? um(r.out[0]) : '0 µm' : show ? whole(r.at) : '?'); $('.s3d-r2').hidden = !g; set('.s3d-r2 span', 'down'); set('.s3d-r2 b', show ? um(r.out[1]) : '0 µm');
  const fac = form === 'search'; $('.s3d-f').hidden = !fac; if (fac) { set('.s3d-k0', show ? k1(r.k[0]) : '?'); set('.s3d-k1', show ? k1(r.k[1]) : '?'); }
  $('.s3d-ways').hidden = !g; $$('[data-way]').forEach(b => b.setAttribute('aria-pressed', String(done && +b.dataset.way === deg))); $('.s3d-by').hidden = g;
  set('.s3d-low label span', g ? 'Size of the push' : 'Direction of the push'); set('.s3d-now', g ? `${kN} kN` : whole(deg)); $('#s3d-d').setAttribute('aria-valuetext', g ? `${kN} kilonewtons` : `${Math.round(deg) % 360} degrees from straight across, turning towards straight down`);
  const over = hunting() && found.length === 2, go = $('.s3d-go'); set('.s3d-go', form === 'turn' ? round ? 'Stop' : 'Go round' : over ? 'New support' : 'Push!'); go.hidden = form === 'turn' && V.RM(); $$('[data-by]').forEach(b => { b.disabled = over; b.setAttribute('aria-label', `${Math.abs(b.dataset.by)} degree${Math.abs(b.dataset.by) > 1 ? 's' : ''} ${b.dataset.by < 0 ? 'less' : 'more'}`); }); $('#s3d-d').disabled = over;
  const F2 = $('.s3d-found'); F2.hidden = g; const h = g ? '' : [0, 1].map(i => `<span>${found.includes(i) ? `✓ line at ${whole(lines(M())[i])}` : `line ${i + 1}: not yet`}</span>`).join(''); if (F2.innerHTML !== h) F2.innerHTML = h;
  set('.s3d-note', g ? 'The movement is drawn far larger than life.' : '0° is across, 90° is down. Movement drawn far larger.');
}
const all = () => { words(); if (panel) panel.ask(); };
function mark(d) { for (let a = Math.ceil(d / 5) * 5 - 5; a <= d + 2.5; a += 5) if (Math.abs(a - d) <= 2.5) seen.add(((a % 360) + 360) % 360); }
/* the push is made (or, while it turns, is on all the time) */
function act() { done = true; const i = onLine(M(), deg); if (form !== 'gauge' && i >= 0 && !found.includes(i) && !round) { found.push(i); if (hunting() && found.length === 2) open = .001; } tell(round ? 'Round it goes. The tip of the movement draws an ellipse.' : answer()); all(); }
function aim(d) { const was = deg; deg = form === 'turn' ? ((d % 360) + 360) % 360 : Math.min(+$('#s3d-d').max, Math.max(+$('#s3d-d').min, d)); if (form === 'turn') { const jump = Math.abs(d - was) <= 30 ? Math.sign(d - was) : 0; if (jump) for (let a = was; jump * (d - a) > 0; a += jump) mark(a); mark(deg); act(); return; } done = false; all(); }
function press() { if (form === 'turn') { round = !round; if (!round) tell(answer()); all(); return; } if (found.length === 2) { again(); return; } tries++; act(); }
function again() { done = false; found = []; seen = new Set(); tries = 0; open = 0; round = false; told = ''; kN = PUSH; deg = form === 'search' ? 45 : 90; if (hunting()) { hid = deal(rnd, hid); if (B) dress(); } range(); if (form === 'turn') { mark(90); done = true; } tell(START[form]); all(); }

/* ---------- the scene: across is to the right and down is down, as in the drawings ---------- */
const RING = 1.42, UM = .0029, PL = .94 / PUSH, ML = .0152, W = d => { const [x, y] = F.dir(d); return [x, -y]; };   // the frame's radius; a µm of the shaft; a kN of the gold arrow; a µm of the green one
function build(c) {
  const { T, J, scene, view } = c, lib = J.materials(), Mt = k => { const m = lib.make(k, k, 'f3'); m.userData = {}; return m; }, flat = (n, or, o = {}) => new T.MeshBasicMaterial({ color: new T.Color(css(n, or)).convertSRGBToLinear(), toneMapped: false, ...o });
  const add = (g, m, x = 0, y = 0, z = 0, to = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; }, boxG = (w, h, d) => new T.BoxGeometry(w, h, d), tube = (r, l, axis, n = 32) => { const g = new T.CylinderGeometry(r, r, l, n); if (axis === 'x') g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2); return g; };
  const sun = new T.DirectionalLight(0xfff4e6, .95); sun.position.set(-4, 6, 7); const rim = new T.DirectionalLight(0xa9c8ff, .6); rim.position.set(5, 4, 3); scene.add(sun, rim, new T.HemisphereLight(0xcfd8e6, 0x1a1410, .45));
  const steel = Mt('steel'), dark = Mt('fadec'), ti = Mt('ti'), pale = Mt('paint'), gold = flat('--fun-fuel', '#ffc02e'), green = flat('--fun-flow', '#5fd6c0');
  /* ESN 011 behind the test, its intake towards you; a veil keeps it quiet behind the arrows */
  const eng = root.JetESN011.make({ T, J, blades: root.LP.ref('esn011.design.fanBlades') }), k = .7; eng.group.scale.setScalar(k); eng.group.rotation.y = Math.PI / 2; scene.add(eng.group); eng.burn(0); const bb = new T.Box3().setFromObject(eng.group); eng.group.position.z = -.62 - bb.max.z;
  const veil = add(new T.CircleGeometry(RING, 64), new T.MeshBasicMaterial({ color: new T.Color(css('--fun-sky', '#0b1526')).convertSRGBToLinear(), transparent: true, opacity: .62, depthWrite: false, toneMapped: false }), 0, 0, -.4);
  /* the round frame, on two feet */
  add(new T.TorusGeometry(RING, .085, 20, 90), ti); for (const s of [-1, 1]) add(boxG(.2, .34, .3), dark, s * .72, -RING + .02, 0); add(boxG(1.9, .08, .5), dark, 0, -RING - .19, 0);
  /* the two struts, each one long along x from its pin on the frame; dress() turns them to the support's two lines */
  class Coil extends T.Curve { getPoint(t, v = new T.Vector3()) { const a = t * 2 * Math.PI * 7, w = Math.min(1, t * 9, (1 - t) * 9); return v.set(.12 + t * .76, .12 * w * Math.sin(a), .12 * w * Math.cos(a)); } }
  const stiff = new T.Group(), softS = new T.Group(); add(tube(.115, .62, 'x').translate(.31, 0, 0), dark, 0, 0, 0, stiff); add(tube(.075, .5, 'x').translate(.75, 0, 0), steel, 0, 0, 0, stiff); add(tube(.03, 1, 'x').translate(.5, 0, 0), steel, 0, 0, 0, softS); add(new T.TubeGeometry(new Coil(), 160, .026, 8), pale, 0, 0, 0, softS);
  const pins = [0, 1].map(() => add(new T.SphereGeometry(.115, 20, 14), steel)); scene.add(stiff, softS);
  /* the bearing and the shaft's end */
  const bear = new T.Group(); scene.add(bear); add(boxG(.56, .56, .26), dark, 0, 0, 0, bear); add(new T.TorusGeometry(.215, .035, 14, 48), steel, 0, 0, .13, bear); add(tube(.18, 1.1, 'z', 48), steel, 0, 0, -.36, bear); add(new T.CircleGeometry(.045, 24), dark, 0, 0, .195, bear);
  /* the cover: a plate with question marks, in front of the struts */
  const face = J.canvasTex(512, 512, (g, w) => { g.fillStyle = '#27466e'; g.fillRect(0, 0, w, w); g.fillStyle = '#f4f1ea'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 92px sans-serif'; for (const a of [45, 135, 225, 315]) g.fillText('?', w / 2 + 160 * Math.cos(a * Math.PI / 180), w / 2 + 160 * Math.sin(a * Math.PI / 180)); }, true);
  const cover = add(new T.CylinderGeometry(RING - .07, RING - .07, .02, 64), [flat('--fun-sky-3', '#2a4a78'), new T.MeshBasicMaterial({ map: face, toneMapped: false }), flat('--fun-sky-3', '#2a4a78')], 0, 0, .125); cover.rotation.set(Math.PI / 2, Math.PI / 2, 0);
  /* the jack rides on the frame and always pushes at the shaft's middle */
  const jack = new T.Group(); scene.add(jack); add(boxG(.34, .3, .26), dark, -RING + .02, 0, .22, jack); const ram = add(tube(.06, .72, 'x'), steel, -.82, 0, .22, jack), pad = add(boxG(.06, .22, .2), pale, -.46, 0, .22, jack);
  /* the arrows: a rod and a head, along x. The wide one is the movement */
  const arrowOf = (m, r, z) => { const g = new T.Group(), rod = add(tube(r, 1, 'x', 20).translate(.5, 0, 0), m, 0, 0, 0, g), head = add(new T.ConeGeometry(r * 2.5, r * 5, 28).rotateZ(-Math.PI / 2).translate(-r * 2.5, 0, 0), m, 0, 0, 0, g); g.position.z = z; scene.add(g); return { g, set(d, l) { const [x, y] = W(d); g.rotation.z = Math.atan2(y, x); rod.scale.x = Math.max(.01, l - r * 4.9); head.position.x = l; } }; };
  const mv = arrowOf(green, .062, .36), pu = arrowOf(gold, .032, .5); add(new T.SphereGeometry(.055, 16, 12), gold, 0, 0, .5, scene);
  const ringP = add(new T.TorusGeometry(PL * PUSH, .009, 8, 90), gold, 0, 0, .5), dots = new T.InstancedMesh(new T.SphereGeometry(.036, 10, 8), green, 72); dots.frustumCulled = false; scene.add(dots);
  /* the lines that are found */
  const found2 = [0, 1].map(() => add(boxG(2.6, .014, .014), flat('--fun-text', '#f4f1ea'), 0, 0, .3));
  /* two dial gauges on the frame, each with its probe on the bearing */
  const dial = J.canvasTex(256, 256, g => { const at = v => (-120 + 240 * v / 60 - 90) * Math.PI / 180; g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#14233b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 38px sans-serif'; for (let i = 0; i <= 12; i++) { const a = at(i * 5), big = i % 4 === 0; g.lineWidth = big ? 8 : 4; g.beginPath(); g.moveTo(128 + (big ? 90 : 100) * Math.cos(a), 128 + (big ? 90 : 100) * Math.sin(a)); g.lineTo(128 + 114 * Math.cos(a), 128 + 114 * Math.sin(a)); g.stroke(); if (big) g.fillText(String(i * 5), 128 + 64 * Math.cos(a), 128 + 64 * Math.sin(a)); } g.font = '500 28px sans-serif'; g.fillText('µm', 128, 196); }, true);
  const gauges = [[RING, 0], [0, -RING]].map(([x, y]) => { const g = new T.Group(); scene.add(g); add(tube(.3, .1, 'z', 48), dark, x, y, .16, g); add(new T.CircleGeometry(.265, 48), new T.MeshBasicMaterial({ map: dial, toneMapped: false }), x, y, .215, g); const n = new T.Group(); n.position.set(x, y, .23); g.add(n); add(boxG(.024, .2, .01), new T.MeshBasicMaterial({ color: new T.Color('#c4320a').convertSRGBToLinear(), toneMapped: false }), 0, .07, 0, n); add(x ? tube(.022, .9, 'x').translate(.72, 0, 0) : tube(.022, .9, 'y').translate(0, -.72, 0), pale, 0, 0, .1, bear).userData.probe = g; return { g, n }; });
  const probes = bear.children.filter(o => o.userData.probe);
  view.querySelectorAll('.s3d-tag').forEach(t => t.remove());
  const tags = [['jack', null], ['across', [RING + .02, .4, .2]], ['down', [.72, -RING + .02, .2]], ['stiff strut', null], ['soft strut', null]].map(([t, p]) => { const el = D.createElement('span'); el.className = 's3d-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { t, el, p: new T.Vector3(...(p || [0, 0, 0])) }; });
  B = { T, stiff, softS, pins, bear, cover, jack, ram, pad, mv, pu, ringP, dots, found2, gauges, probes, tags, eng, veil, m4: new T.Matrix4(), v3: new T.Vector3() }; cur = [0, 0]; dress();
}
/* the struts stand on the support's two lines */
function dress() { const [a, b] = lines(M()); B.at = [a, b]; [a, b].forEach((d, i) => { const [x, y] = W(d); B.pins[i].position.set(x * (RING - .04), y * (RING - .04), 0); }); B.found2.forEach((o, i) => { const [x, y] = W(B.at[i]); o.rotation.z = Math.atan2(y, x); }); }
function place(c, v) { v.az = Math.max(-68, Math.min(68, v.az)); v.pol = Math.max(48, v.pol);   // from the front only: behind stands the engine
  const { cam } = c, a = v.az * Math.PI / 180, p = v.pol * Math.PI / 180, r = V.fit(1.78, 1.66, cam.aspect, cam.fov) + .1; cam.position.set(r * Math.sin(p) * Math.sin(a), -.03 + r * Math.cos(p), r * Math.sin(p) * Math.cos(a)); cam.lookAt(0, -.03, 0); }
function frame(c, dt) {
  const calm = V.RM(); if (round) { const was = deg, d = was + dt * .045, end = was < 90 && d >= 90; aim(end ? 90 : d); if (end) { round = false; tell('That is the whole ellipse. On two lines both arrows point the same way. Where?'); words(); } range(); }
  const r = now(), g = form === 'gauge', to = done ? r.out : [0, 0], q = calm ? 1 : 1 - Math.exp(-dt / 90); let moving = round;
  cur = cur.map((v, i) => { const n = v + (to[i] - v) * q; if (Math.abs(to[i] - n) > .05) { moving = true; return n; } return to[i]; });
  const x = cur[0] * UM, y = -cur[1] * UM; B.bear.position.set(x, y, 0);
  [B.softS, B.stiff].forEach((s, i) => { const p = B.pins[i].position, dx = x - p.x, dy = y - p.y, L = Math.hypot(dx, dy); s.position.copy(p); s.rotation.z = Math.atan2(dy, dx); s.scale.x = L - .24; });
  const [wx, wy] = W(deg), press = done ? (cur[0] * F.dir(deg)[0] + cur[1] * F.dir(deg)[1]) * UM : -.12; B.jack.rotation.z = Math.atan2(wy, wx); B.ram.position.x = -.82 + press; B.pad.position.x = -.46 + press; B.jack.visible = true;
  B.pu.g.visible = !g || done; B.pu.set(deg, Math.max(.24, PL * kN)); const len = Math.hypot(...r.out) * ML * (calm ? 1 : Math.min(1, Math.hypot(...cur) / Math.max(1e-6, Math.hypot(...r.out)))); B.mv.g.visible = done && len > .12; B.mv.set(r.at, Math.max(.33, len));
  B.ringP.visible = !g; B.dots.visible = form === 'turn'; if (form === 'turn') for (let i = 0; i < 72; i++) { const s = seen.has(i * 5), o = push(M(), i * 5).out; B.dots.setMatrixAt(i, s ? B.m4.makeTranslation(o[0] * ML, -o[1] * ML, .36) : B.m4.makeScale(0, 0, 0)); } B.dots.instanceMatrix.needsUpdate = true;
  B.found2.forEach((o, i) => { o.visible = !g && found.includes(i); });
  B.gauges.forEach((o, i) => { o.g.visible = g; o.n.rotation.z = (120 - 240 * Math.min(60, cur[i]) / 60) * Math.PI / 180; }); B.probes.forEach(o => { o.visible = g; });
  if (open > 0 && open < 1) { open = calm ? 1 : Math.min(1, open + dt / 700); moving = moving || open < 1; } const bare = !hunting() || open > 0; B.stiff.visible = B.softS.visible = bare; B.pins.forEach(o => { o.visible = bare; });   /* under the cover there is nothing to peep at */
  B.cover.visible = hunting() && open < 1; B.cover.scale.setScalar(Math.max(.02, 1 - open));
  return moving;
}
/* the names of the parts; a name that would touch the one before it, or leave the view, waits */
function drawn(c) { const w = c.view.clientWidth, h = c.view.clientHeight, put = [], [jx, jy] = W(deg + 180), bare = !hunting() || open >= 1; const at = { jack: [jx * (RING + .5), jy * (RING + .3), .3], 'soft strut': B.at && [W(B.at[0])[0] * 1.12 + .42, W(B.at[0])[1] * 1.12, .1], 'stiff strut': B.at && [W(B.at[1])[0] * 1.12 - .42, W(B.at[1])[1] * 1.12, .1] };
  for (const t of B.tags) { if (at[t.t]) t.p.set(...at[t.t]); const want = t.t === 'jack' ? true : /strut/.test(t.t) ? bare && form !== 'turn' : form === 'gauge', p = B.v3.copy(t.p).project(c.cam), tw = t.wide || (t.wide = t.el.offsetWidth), x = Math.min(w - tw / 2 - 3, Math.max(tw / 2 + 3, (p.x + 1) * w / 2)), y = Math.min(h - 9, Math.max(9, (1 - p.y) * h / 2)), ok = want && !put.some(q => Math.abs(q.x - x) < (q.w + tw) / 2 + 4 && Math.abs(q.y - y) < 17);
    t.el.style.visibility = ok ? '' : 'hidden'; if (ok) put.push({ x, y, w: tw }); t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }

/* ---------- the panel ---------- */
const TITLE = { gauge: 'Push it, read the gauges', turn: 'Turn the push all the way round', hunt: 'Find the push it follows', search: 'Hunt with the two factors' };
function made(b) { box = b;
  $('#s3d-d').oninput = e => { round = false; const v = +e.target.value; if (form === 'gauge') { kN = v; if (done) tell(answer()); all(); } else aim(v); };
  $$('[data-way]').forEach(x => x.onclick = () => { deg = +x.dataset.way; act(); }); $$('[data-by]').forEach(x => x.onclick = () => { round = false; aim(deg + +x.dataset.by); range(); }); $('.s3d-go').onclick = press; }
function opened(k) { if (k !== key) { key = k; form = k.split(' ')[0]; $('h2').textContent = TITLE[form]; again(); if (B) dress(); } else all(); }
V.start(() => { panel = V.panel({ id: 's3d', title: TITLE.gauge, label: '3D end of the engine’s shaft in its bearing, with two struts and a jack. The engine stands behind it.', closeLabel: 'Close the shaft test', css: CSS, say: SAY, side: SIDE,
  button: k => ({ gauge: 'Push the shaft', turn: 'Turn the push', hunt: 'Hunt for the line', search: 'Hunt for the line' }[k.split(' ')[0]]), when: () => { const k = formOf(V.step(), P); return k && `${k} ${root.__lesson.idx()}`; }, home: () => HOME, build, place, frame, drawn, made, opened, closed: () => { round = false; } }); });
root.F3Shaft3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(), seed: r => { rnd = r; }, look: v => panel && panel.look(v),   /* for the tests: chance, and the camera */
  scene: () => B && { bear: [B.bear.position.x, B.bear.position.y], pu: B.pu.g.rotation.z, mv: B.mv.g.rotation.z, soft: Math.atan2(B.pins[0].position.y, B.pins[0].position.x) * 180 / Math.PI, stiff: Math.atan2(B.pins[1].position.y, B.pins[1].position.x) * 180 / Math.PI, struts: B.stiff.visible || B.softS.visible, cover: B.cover.visible },   // what is drawn, and where
  state: () => ({ ...(panel ? panel.state() : {}), form, deg, kN, done, tries, found: found.slice(), seen: seen.size, hid, m: form && (hunting() ? hid >= 0 : true) ? M() : null, lid: open, round, said: told, cur: cur.slice(), blades: B && B.eng.blades }) };
})(typeof window !== 'undefined' ? window : globalThis);
