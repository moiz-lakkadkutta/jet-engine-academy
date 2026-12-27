/* c1 · "Throw and swallow", something in 3D to play with (window.C1Throw3D). A panel over the Watch (kit/fun/view3d.js).
   ESN 011 flies through thin cloud. We follow ONE kilogram of air each second: it comes in at the flight speed V0 and leaves at the jet
   speed Vj. Throwing it pushes Vj newtons forward, swallowing it costs V0 newtons, and Vj − V0 is left (1 kg/s × 1 m/s = 1 N).
   Equal speeds leave no push at all; flying faster than the jet leaves a push backward, less than zero.
   Two levers, three things to find, and a rocket to compare with: it carries what it throws, so it swallows nothing.
   Where: step 5 (P.names) once its question is answered (kit/fun/find.js), and the step that explains P.streams; never at a question.
   Only newtons for one kilogram: the engine's own forces in kN are asked for in later steps, so none is shown here.
   Assumptions, said on the panel: one jet, and only the push that comes from speed. The three arrows are to one scale; the engine is not.
   The rules without a screen are pure functions, for test/throw3d.mjs. */
(function (root) {
'use strict';
const C = root.C1;

/* ---------- the rules ---------- */
const STEP = { v0: 5, vj: 10 };                          // m/s. Half of any jet speed is then a flight speed the lever can reach
const V0_MAX = Math.ceil(C.V0 / 10) * 10;                // 240: ESN 011's cruise speed (237.2), rounded up to a ten
const VJ_MAX = Math.ceil(C.A.V9 / 10) * 10;              // 430: its faster jet, the core's (429.4), rounded up to a ten
const VJ_MIN = 200;                                      // chosen: below the fastest flight, so that the push can run out and turn round
const VJ_START = Math.round(C.A.V19 / 10) * 10;          // 300: its larger jet, the bypass (303.0), to the nearest ten
const CRUISE = Math.round(C.V0 / STEP.v0) * STEP.v0;     // 235: the lever's step nearest to the cruise speed
const FINDS = ['Swallow nothing', 'Lose half the push', 'Lose all of it'];
const fresh = () => ({ v0: 0, vj: VJ_START, rocket: false, moved: false, found: [false, false, false], just: -1, tried: false });
/* newtons for one kilogram each second; forward counts as plus */
const forces = s => { const swallow = s.rocket ? 0 : s.v0; return { thrown: s.vj, swallow, left: s.vj - swallow }; };
const all = s => s.found.every(Boolean), snap = (v, step, a, b) => Math.min(b, Math.max(a, Math.round(v / step) * step));
/* a lever or the switch has moved */
function set(s, n) {
  if (n.v0 != null) s.v0 = snap(n.v0, STEP.v0, 0, V0_MAX); if (n.vj != null) s.vj = snap(n.vj, STEP.vj, VJ_MIN, VJ_MAX);
  if (n.rocket != null) { s.rocket = n.rocket; if (s.rocket && all(s)) s.tried = true; }
  if (!s.rocket && s.v0 > 0) s.moved = true; s.just = -1; return s;
}
/* which of the three this is, or -1. Standing still counts only after a flight; a rocket finds nothing */
const spot = s => s.rocket ? -1 : s.v0 === 0 ? (s.moved ? 0 : -1) : 2 * s.v0 === s.vj ? 1 : s.v0 === s.vj ? 2 : -1;
/* the lever has been let go: a find counts now, not while a finger slides past it */
const rest = s => { const i = spot(s); if (i >= 0 && !s.found[i]) { s.found[i] = true; s.just = i; } return s; };
/* the next thing to find, and the moves that lead there: [find, moves, and?] */
function advice(s) {
  const { v0, vj, found } = s;
  if (!found[1]) return 2 * v0 < vj ? [1, 2 * v0 >= VJ_MIN ? ['v0+', 'vj-'] : ['v0+']] : [1, 2 * v0 <= VJ_MAX ? ['v0-', 'vj+'] : ['v0-']];
  if (!found[2]) { if (v0 > vj) return [2, v0 % STEP.vj ? ['v0-'] : ['v0-', 'vj+']];
    const a = vj <= V0_MAX, b = v0 >= VJ_MIN; return a || b ? [2, [a && 'v0+', b && 'vj-'].filter(Boolean)] : [2, ['v0+', 'vj-'], true]; }
  return found[0] ? null : [0, ['stop']];
}
const MOVE = { 'v0+': 'fly faster', 'v0-': 'fly slower', 'vj+': 'speed up the jet', 'vj-': 'slow the jet' }, cap = t => t[0].toUpperCase() + t.slice(1);
/* the one line: what is true now, then what to do next */
function say(s) {
  const { v0, vj } = s;
  if (s.rocket) return v0 === 0 ? 'A rocket carries all it throws, so it swallows nothing. Fly faster: does its push fade?'
    : `Flying fast costs the rocket nothing: all of its push is left. ${all(s) ? 'Go back to the jet engine and compare.' : 'The three things to find wait at the jet engine.'}`;
  if (!s.moved) return 'The aircraft stands still, and its engine throws air. Now fly faster: what happens to the push?';
  const is = v0 === 0 ? 'Standing still, swallowing costs nothing: all of the push is left.' : 2 * v0 === vj ? 'Half of the push is gone: the air comes in half as fast as it leaves.'
    : v0 === vj ? 'No push is left: the air leaves only as fast as it came in.' : v0 > vj ? 'Now the push points backward and brakes: the air leaves slower than it came in.'
    : 2 * v0 < vj ? 'Some of the push is gone: the air was already moving when it came in.' : 'More than half of the push is gone: the air comes in fast.';
  const a = advice(s), next = !a ? (s.tried ? 'Try any speeds you like.' : 'Now try a rocket.') : a[0] === 0 ? 'Now stand still: what does swallowing cost then?'
    : `${cap(a[1].map(m => MOVE[m]).join(a[2] ? ' and ' : ' or '))}, until ${a[0] === 1 ? 'half of it' : 'nothing'} is left.`;
  return `${s.just >= 0 ? 'Found it! ' : ''}${is} ${next}`;
}
/* the step on the screen has the panel: after the answer at P.names, and where P.streams is explained, not asked about */
const formOf = (step, P, told) => !step ? null : step.pic === P.names ? (told ? 'names' : null) : step.pic === P.streams && !step.ask ? 'streams' : null;
const PURE = { STEP, V0_MAX, VJ_MIN, VJ_MAX, VJ_START, CRUISE, FINDS, fresh, forces, set, spot, rest, advice, say, formOf };
if (typeof document === 'undefined') { root.C1Throw3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.C1P, icon = V && V.icon;
if (!V || !root.Jet3D || !root.JetESN011) return;
const HOME = { az: -22, pol: 78, zoom: 1 };
const css = (k, or) => getComputedStyle(D.body).getPropertyValue(k).trim() || or;
const LOW = V0_MAX - VJ_MIN, WIDE = VJ_MAX + LOW, pc = v => `${100 * v / WIDE}%`;   // the bars' paper: from the strongest braking to the strongest throw, forward to the left as in the scene
const CSS = `
.c3d{--c-throw:var(--fun-comb,#ff9a4a);--c-swallow:var(--fun-fan,#6db8ff);--c-left:var(--fun-paper,#fff0cf)}
.c3d .jv-top{padding-top:0}
@media (max-width:599.98px) and (min-height:560px){.c3d .jv-view{flex-basis:auto;min-height:clamp(170px,calc(100dvh - 442px),400px)}.c3d.jv{scroll-padding-top:calc(100dvh - 330px)}}
.c3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.c3d-tag.air{font-weight:500;font-style:italic}
.jv button.c3d-hold{position:absolute;right:4px;top:4px;z-index:1;border:0}
.c3d-hold::before{content:"";position:absolute;inset:5px;z-index:-1;border-radius:50%;background:var(--stage);opacity:.72}
.c3d-say{display:grid;align-items:center;min-height:64px;margin:0;padding:0 var(--sp-3);text-align:center;font-size:15px;line-height:1.35}.c3d-say p{margin:0;text-wrap:balance}
.c3d-low{width:100%;max-width:760px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3);display:grid;gap:var(--sp-1)}
.c3d-low p{margin:0;font-size:14px;line-height:20px}
.c3d-kg{color:var(--ink-2)}
.c3d-r{display:grid;grid-template-columns:7.8em 5.8em minmax(0,1fr);align-items:center;white-space:nowrap}
.c3d-r b{font-weight:600}.c3d-r i{font-style:normal;color:var(--ink-2)}
.c3d-r .tr{position:relative;height:14px}.c3d-r .tr::after{content:"";position:absolute;top:-3px;bottom:-3px;right:${pc(LOW)};width:2px;margin-right:-1px;background:var(--ink-2)}
.c3d-r s{position:absolute;top:0;bottom:0;box-sizing:border-box;border-radius:2px}
[data-r=throws] s{background:var(--c-throw)}[data-r=left] s{background:var(--c-left)}
[data-r=swallows] s{border:1.5px dashed var(--c-swallow);background:repeating-linear-gradient(115deg,var(--c-swallow) 0 3px,transparent 3px 7px)}
.c3d-ls{display:grid;gap:0 var(--sp-5)}
.c3d-l{display:grid;grid-template-columns:7.8em minmax(0,1fr);align-items:center;font-size:14px;line-height:18px;border-radius:var(--r-s)}
.c3d-l label{display:grid;font-weight:500}.c3d-l label b{font:500 15px/18px var(--f-mono)}
.c3d-l input{width:100%;height:var(--ctl-h);margin:0;cursor:pointer;touch-action:pan-y}.c3d-l input[id=c3d-v0]{accent-color:var(--c-swallow)}.c3d-l input[id=c3d-vj]{accent-color:var(--c-throw)}
.c3d .c3d-l input:focus-visible{outline:none;box-shadow:none}.c3d-l:has(input:focus-visible){outline:3px solid var(--focus);outline-offset:0}
.c3d-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px}.c3d-row>div{display:flex;flex:1 1 auto;gap:6px}.c3d-row button{flex:1 1 auto;padding:0 10px;white-space:nowrap}
.c3d-row .c3d-kind{gap:0}.c3d-kind button:first-child{border-radius:var(--r-pill) 0 0 var(--r-pill);border-right:0}.c3d-kind button:last-child{border-radius:0 var(--r-pill) var(--r-pill) 0}
.c3d-row button[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--stage);font-weight:600}
.c3d-f{list-style:none;display:flex;flex-wrap:wrap;gap:0 var(--sp-3);margin:0;padding:0;font-size:14px;line-height:22px}
.c3d-f li{display:flex;align-items:center;gap:5px;color:var(--ink)}.c3d-f svg{width:16px;height:16px;fill:none;stroke:var(--ink-2);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.c3d-f li.got{font-weight:600}.c3d-f li.got svg{stroke:var(--fun-flow,#5fd6c0);stroke-width:3}
.c3d-note{margin:0;padding:var(--sp-2) var(--sp-4) 0;text-align:center;font-size:14px;color:var(--ink-2)}
@media (max-width:340px){.c3d-r{grid-template-columns:7.8em minmax(0,1fr)}.c3d-r i{display:none}}
@media (min-width:600px) and (min-height:600px){.c3d-say{font-size:17px;min-height:58px}.c3d-low{gap:var(--sp-2)}.c3d-ls{grid-template-columns:1fr 1fr}.c3d-r .tr{height:16px}}`;
const SAY = '<div class="c3d-say"><p role="status"></p></div>';
const row = (k, term) => `<p class="c3d-r" data-r="${k}"><b></b><i>${term}</i><span class="tr" aria-hidden="true"><s></s></span></p>`;
const lever = (k, name, a, b) => `<div class="c3d-l"><label for="c3d-${k}">${name}<b></b></label><input id="c3d-${k}" type="range" min="${a}" max="${b}" step="${STEP[k]}"></div>`;
const SIDE = `<div class="c3d-low"><div><p class="c3d-kg"></p>${row('throws', 'gross thrust')}${row('swallows', 'ram drag')}${row('left', 'net thrust')}</div>
<div class="c3d-ls">${lever('v0', 'Flight speed', 0, V0_MAX)}${lever('vj', 'Jet speed', VJ_MIN, VJ_MAX)}</div>
<div class="c3d-row"><div><button type="button" data-v="0">Runway</button><button type="button" data-v="${CRUISE}">Cruise</button></div><div class="c3d-kind" role="group" aria-label="What flies"><button type="button" data-k="jet">Jet engine</button><button type="button" data-k="rocket">Rocket</button></div></div>
<ul class="c3d-f" aria-label="Three things to find">${FINDS.map(() => '<li></li>').join('')}</ul></div>
<p class="c3d-note"></p>`;

/* ---------- what is going on ---------- */
let box, panel = null, s = fresh(), held = false, B = null;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)], put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const num = v => (v < 0 ? '−' : '') + Math.abs(v), still = () => held || V.RM();
function show() {
  const f = forces(s), bar = (k, v, a, b) => { put($(`[data-r=${k}] b`), `${k} ${num(v)} N`); const e = $(`[data-r=${k}] s`); e.style.right = pc(LOW + Math.min(a, b)); e.style.width = pc(Math.abs(b - a)); e.style.visibility = a === b ? 'hidden' : ''; };
  bar('throws', f.thrown, 0, f.thrown); bar('swallows', f.swallow, f.thrown, f.thrown - f.swallow); bar('left', f.left, 0, f.left);
  put($('.c3d-kg'), s.rocket ? 'For each kilogram it throws, each second:' : 'For each kilogram of air, each second:');
  for (const [k, v] of [['v0', s.v0], ['vj', s.vj]]) { const r = $('#c3d-' + k); if (+r.value !== v) r.value = v; r.setAttribute('aria-valuetext', `${v} metres per second`); put($(`label[for=c3d-${k}] b`), `${v} m/s`); }
  $$('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === s.v0))); $$('[data-k]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.k === 'rocket') === s.rocket)));
  $('[data-k=rocket]').classList.toggle('go', all(s) && !s.tried);
  $$('.c3d-f li').forEach((e, i) => { const got = s.found[i]; if (e.dataset.got === String(got)) return; e.dataset.got = got; e.className = got ? 'got' : ''; e.innerHTML = `${icon(got ? 'M4 12l6 6L20 6' : 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16')}<span>${FINDS[i]}${got ? '<span class="vh">, found</span>' : ''}</span>`; });
  put($('.c3d-note'), (s.rocket ? 'Real rockets throw much faster. Here both throw equally, to compare.' : 'ESN 011 really has two jets. Here they are one.') + ' One newton (N) is the push that makes one kilogram 1 m/s faster each second. Only the push from speed is counted.');
  const h = $('.c3d-hold'); h.hidden = V.RM(); if (h.dataset.on !== String(held)) { h.dataset.on = held; h.setAttribute('aria-label', held ? 'Let it move' : 'Hold it still'); h.innerHTML = icon(held ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14'); }
  put($('.c3d-say p'), say(s)); if (panel) panel.ask();
}
const move = (n, done) => { set(s, n); if (done) rest(s); show(); };

/* ---------- the scene ---------- */
const K = .3, ENG_Y = .56, U = 2.75 / VJ_MAX, X0 = .78, ROWS = [-.42, -.76, -1.1], Z = .62, HEAD = .24;   // the engine's size and height; units per newton; the arrows' zero, their rows, and how far in front they lie
const RATE = 3.4, PACE = 2.6 / VJ_MAX, RING = 6, NEAR = .15, INS = 14 * RING, OUTS = 9 * RING, STREAKS = 34, DASHES = 16;   // bunches of air each second; units per m/s; blobs in a bunch; the closest two bunches come; how many of each at most
const chance = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function build(c) {
  const { T, J, scene, view } = c, lin = h => new T.Color(h).convertSRGBToLinear(), std = (h, m, r, o) => new T.MeshStandardMaterial({ color: lin(h), metalness: m, roughness: r, ...o });
  const mesh = (g, m, to = scene, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; };
  const sun = new T.DirectionalLight(0xfff0dc, 1.05); sun.position.set(-4, 6, 6); const rim = new T.DirectionalLight(0x9cc4ff, .8); rim.position.set(4, 3, -7); scene.add(sun, rim, new T.HemisphereLight(0xcfe0f6, 0x2a1a18, .4));
  /* the sky at cruise height: night above, the last light far below */
  scene.background = J.canvasTex(512, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, css('--fun-sky', '#0b1526')); q.addColorStop(.62, css('--fun-sky-3', '#2a4a78')); q.addColorStop(1, css('--fun-dusk', '#5a2f22')); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(11,21,38,.34)'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(244,241,234,${.15 + .45 * chance(i)})`; g.fillRect(chance(i + 90) * w, chance(i + 180) ** 1.6 * h * .55, 1.2, 1.2); } }, true);

  /* the engine: the course's own ESN 011, its intake to the left */
  const jet = new T.Group(), eng = root.JetESN011.make({ T, J, blades: root.LP.ref('esn011.design.fanBlades') }); eng.group.scale.setScalar(K); jet.add(eng.group); jet.position.set(0, ENG_Y, 0); scene.add(jet);

  /* the rocket, as long as the engine: nose, a skin cut open like the engine's, the two tanks with all it throws, a bell, fins, a flame */
  const rocket = new T.Group(); rocket.position.set(0, ENG_Y, 0); scene.add(rocket);
  const white = std('#eceae4', .05, .38, { side: T.DoubleSide }), steel = std('#aeb6bf', .75, .34, { side: T.DoubleSide }), trim = std('#c9532a', .1, .45, { side: T.DoubleSide }), edge = std('#7db4ea', .1, .5);
  const turned = (pts, m, a = 0, b = 360) => mesh(new T.LatheGeometry(pts.map(([x, r]) => new T.Vector2(r, -x)), 48, a * Math.PI / 180, (b - a) * Math.PI / 180).rotateZ(Math.PI / 2), m, rocket);   // 0° looks to the reader, 90° up
  const nose = []; for (let i = 0; i <= 14; i++) { const u = i / 14; nose.push([-1.5 + .72 * u, .4 * Math.sin(Math.PI / 2 * u) ** .82]); }
  const CUT = [72, 338]; turned(nose, trim); turned([[-.78, .4], [-.7, .405]], steel); turned([[-.7, .4], [.62, .4]], white, ...CUT); turned([[.62, .405], [.7, .4]], steel); turned([[.7, .4], [.8, .34], [.84, .16]], white);
  for (const d of CUT) { const a = d * Math.PI / 180, e = mesh(new T.BoxGeometry(1.32, .034, .02), edge, rocket, -.04, .4 * Math.sin(a), .4 * Math.cos(a)); e.rotation.x = Math.PI / 2 - a; }
  const tank = (x, l, m) => { mesh(new T.CapsuleGeometry(.3, l, 10, 32).rotateZ(Math.PI / 2), m, rocket, x); for (const d of [-l / 2, l / 2]) mesh(new T.TorusGeometry(.302, .012, 8, 40).rotateY(Math.PI / 2), steel, rocket, x + d); };
  tank(-.36, .1, std('#e9a23b', .15, .4, { emissive: lin('#ffc02e'), emissiveIntensity: .12 })); tank(.28, .12, std('#a9c9ec', .15, .35, { emissive: lin('#2f78c8'), emissiveIntensity: .12 }));
  turned([[.82, .16], [.88, .12], [.94, .13], [1.02, .19], [1.12, .25], [1.24, .29]], steel); for (const [x, r] of [[1.02, .195], [1.12, .255], [1.23, .29]]) mesh(new T.TorusGeometry(r, .009, 6, 36).rotateY(Math.PI / 2), trim, rocket, x);
  const fg = new T.ExtrudeGeometry(new T.Shape([[.3, 0], [.78, 0], [.92, .3], [.74, .3]].map(p => new T.Vector2(...p))), { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 1 }).translate(0, .385, -.015); for (let i = 0; i < 4; i++) mesh(fg, trim, rocket).rotation.x = Math.PI / 4 + i * Math.PI / 2;
  const glow = (r0, r1, l, h, o) => { const g = new T.CylinderGeometry(r0, r1, l, 32, 8, true).rotateZ(-Math.PI / 2).translate(l / 2, 0, 0), q = g.attributes.position, k = []; for (let i = 0; i < q.count; i++) { const v = Math.max(0, 1 - q.getX(i) / l) ** 1.5; k.push(v, v, v); } g.setAttribute('color', new T.Float32BufferAttribute(k, 3)); return mesh(g, new T.MeshBasicMaterial({ color: lin(h), vertexColors: true, transparent: true, opacity: o, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, side: T.DoubleSide }), rocket, 1.2); };
  const flames = [glow(.4, .27, 1.05, '#ff7a2e', .55), glow(.12, .2, .7, '#ffd9a0', .8)];

  /* the air: pale, soft blobs in bunches, each bunch a ring, always turned to the reader; and the thin cloud it all flies through */
  const inst = (g, m, n) => { const o = new T.InstancedMesh(g, m, n); o.frustumCulled = false; scene.add(o); return o; }, blob = new T.PlaneGeometry(2, 2), puff = J.canvasTex(64, 64, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, '#fff'); q.addColorStop(.45, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); }), AIR = lin('#dcebff'), GAS = lin('#ffcf9a');
  const airM = () => new T.MeshBasicMaterial({ color: AIR.clone(), map: puff, transparent: true, opacity: .8, depthWrite: false, toneMapped: false }), airIn = inst(blob, airM(), INS), airOut = inst(blob, airM(), OUTS);
  const streaks = inst(new T.IcosahedronGeometry(1, 2), new T.MeshBasicMaterial({ color: lin(css('--fun-cloud', '#a9c8f2')), transparent: true, opacity: .2, depthWrite: false, toneMapped: false }), STREAKS), cloud = Array.from({ length: STREAKS }, (_, i) => { const front = i < 5, a = chance(i + 7); return { x: chance(i + 30) * 9, y: front ? 1.25 + .3 * chance(i + 60) : -1.7 + 4 * chance(i + 60), z: front ? 1.2 + .5 * a : -1 - 2.4 * a, l: .5 + .7 * chance(i + 99), r: .014 + .02 * chance(i + 140) }; });

  /* the three arrows, broad, to one scale: solid, dashed, solid. A thin line for zero, two more that carry the tips down */
  const tri = new T.Shape([[0, 0], [HEAD, .19], [HEAD, -.19]].map(p => new T.Vector2(...p))), head = new T.ExtrudeGeometry(tri, { depth: .14, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }).translate(0, 0, -.07), bar = new T.BoxGeometry(1, .19, .16).translate(.5, 0, 0);
  for (const g of [head, bar]) { const n = g.attributes.normal, k = []; for (let i = 0; i < n.count; i++) { const v = Math.abs(n.getZ(i)) > .7 ? 1 : n.getY(i) > .3 ? .8 : .42; k.push(v, v, v); } g.setAttribute('color', new T.Float32BufferAttribute(k, 3)); }   // the lesson's colours as they are in front, darker above and darkest below: light and tone would make them pale
  const arrow = (h, y, dashed) => { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: lin(h), vertexColors: true, toneMapped: false }); g.position.set(0, y, Z); scene.add(g); const body = dashed ? new T.InstancedMesh(bar, m, DASHES) : new T.Mesh(bar, m); body.frustumCulled = false; g.add(body); return { g, body, dashed, tip: mesh(head, m, g) }; };
  const arrows = [arrow(css('--fun-comb', '#ff9a4a'), ROWS[0]), arrow(css('--fun-fan', '#6db8ff'), ROWS[1], true), arrow(css('--fun-paper', '#fff0cf'), ROWS[2])];
  const thin = new T.MeshBasicMaterial({ color: lin('#dbe6f5'), transparent: true, opacity: .6, toneMapped: false }), line = (a, b) => mesh(new T.BoxGeometry(.014, a - b, .014), thin, scene, X0, (a + b) / 2, Z), lines = [line(ROWS[0] + .18, ROWS[2] - .18), line(ROWS[0], ROWS[1]), line(ROWS[1], ROWS[2])];

  view.querySelectorAll('.c3d-tag').forEach(t => t.remove());
  const tag = (x, y, z, k = '', side = 0) => { const el = D.createElement('span'); el.className = 'c3d-tag ' + k; el.setAttribute('aria-hidden', 'true'); view.append(el); return { el, p: new T.Vector3(x, y, z), side }; };
  B = { T, eng, jet, rocket, flames, airIn, airOut, AIR, GAS, streaks, cloud, arrows, lines, tags: { t: tag(X0 + .1, ROWS[0], Z, '', 1), sw: tag(X0 + .1, ROWS[1], Z, '', 1), l: tag(X0 + .1, ROWS[2], Z, '', 1), i: tag(-2.05, ENG_Y - .66, 0, 'air'), o: tag(1.8, ENG_Y + .68, 0, 'air'), n: tag(-.35, ENG_Y + .8, 0) },
    now: null, spun: 0, inP: .3, outP: .1, far: 0, m4: new T.Matrix4(), q: c.cam.quaternion, v3: new T.Vector3(), z3: new T.Vector3(), at: new T.Vector3() };
}
/* the engine and the three arrows fit from every side */
function place(c, v) { const { cam } = c, a = v.az * Math.PI / 180, p = v.pol * Math.PI / 180, q = [.1, -.03, .2], r = V.fit(2.2, 1.44, cam.aspect, cam.fov) + .6; B.at.set(...q);
  cam.position.set(q[0] + r * Math.sin(p) * Math.sin(a), q[1] + r * Math.cos(p), q[2] + r * Math.sin(p) * Math.cos(a)); cam.lookAt(B.at); }
/* an arrow from its tail at x, len units long: minus runs forward (to the left), plus runs back */
function lay({ g, body, dashed, tip }, x, len) {
  const L = Math.abs(len), h = Math.min(HEAD, L), shaft = L - h; g.visible = L > 1e-3; if (!g.visible) return;
  g.position.x = x + len; g.rotation.y = len > 0 ? Math.PI : 0; tip.scale.set(h / HEAD, Math.max(.45, h / HEAD), 1);   // drawn from its tip, which looks to the left
  if (!dashed) { body.visible = shaft > 1e-3; body.position.x = h; body.scale.x = Math.max(1e-3, shaft); return; }
  let n = 0; for (let at = .03; at < shaft && n < DASHES; at += .135) body.setMatrixAt(n++, B.m4.makeScale(Math.min(.09, shaft - at), 1, 1).setPosition(h + at, 0, 0)); body.count = n; body.visible = n > 0; body.instanceMatrix.needsUpdate = true;
}
function frame(c, dt) {
  const calm = still(), want = { v0: s.v0, vj: s.vj, sw: forces(s).swallow }, k = calm || !B.now ? 1 : 1 - Math.exp(-dt / 80); let going = false;
  if (!B.now) B.now = { ...want }; for (const n in want) { const d = want[n] - B.now[n]; if (Math.abs(d) < .4 || k === 1) B.now[n] = want[n]; else { B.now[n] += d * k; going = true; } }
  const { v0, vj, sw } = B.now, sec = calm ? 0 : dt / 1000, { m4, q, v3, z3 } = B, full = (vj - VJ_MIN) / (VJ_MAX - VJ_MIN);
  /* the arrows */
  const T0 = X0 - vj * U, S1 = T0 + sw * U; lay(B.arrows[0], X0, -vj * U); lay(B.arrows[1], T0, sw * U); lay(B.arrows[2], X0, S1 - X0); B.lines[1].position.x = T0; B.lines[2].position.x = S1; B.lines[1].visible = B.lines[2].visible = sw > 0; B.tags.l.p.x = B.tags.sw.p.x = Math.max(X0, S1) + .1;
  /* what flies */
  B.jet.visible = !s.rocket; B.rocket.visible = s.rocket; B.spun += sec * (3 + 6 * full); B.eng.turn(B.spun); B.eng.burn(.2 + .8 * full); B.flames.forEach((f, i) => f.scale.set(.75 + .75 * full + (calm ? 0 : .04 * Math.sin(B.spun * (5 + 3 * i))), 1, 1));
  /* the air: as many bunches come in as go out, so the fast ones are further apart. Air that stands still waits, close together */
  const ring = (o, i, x, r, size, turn) => { for (let j = 0; j < RING; j++) { const a = (j + turn) / RING * 2 * Math.PI, w = r * (1 + .12 * Math.sin(j * 2.4 + turn * 9)); o.setMatrixAt(i * RING + j, m4.compose(v3.set(x, ENG_Y + w * Math.cos(a), w * Math.sin(a)), q, z3.set(size, size, 1))); } };
  const gapI = Math.max(NEAR, v0 * PACE / RATE), gapO = vj * PACE / RATE; B.inP += v0 * PACE / gapI * sec; B.outP += RATE * sec;
  const inF = B.inP % 1, inN = Math.floor(B.inP), IN0 = -2.75, IN1 = -1.12; let n = 0; if (!s.rocket) for (let i = 0; n < INS / RING; i++) { const x = IN1 - (i + 1 - inF) * gapI; if (x < IN0) break; ring(B.airIn, n++, x, .3 + .12 * soft((-1.5 - x) / 1.2), .085 * soft((x - IN0) / .3) * soft((IN1 - x) / .16), ((i + inN) % 2) * .5); } B.airIn.count = n * RING;
  const outF = B.outP % 1, outN = Math.floor(B.outP), O0 = s.rocket ? 1.3 : .26, O1 = 2.75; n = 0; for (let i = 0; n < OUTS / RING; i++) { const x = O0 + (i + outF) * gapO; if (x > O1) break; ring(B.airOut, n++, x, s.rocket ? .15 + .16 * (x - O0) : .46 + .05 * (x - O0), .085 * soft((x - O0) / .16) * soft((O1 - x) / .5), (Math.abs(i - outN) % 2) * .5); } B.airOut.count = n * RING;
  B.airOut.material.color.copy(s.rocket ? B.GAS : B.AIR);
  B.far += v0 * PACE * sec; B.cloud.forEach((d, i) => { const x = (d.x + B.far) % 9 - 4.5, e = soft((4.5 - Math.abs(x)) / .9), l = d.l * (.35 + 1.1 * v0 / V0_MAX); B.streaks.setMatrixAt(i, m4.makeScale(l * e + 1e-4, d.r * e + 1e-4, d.r * e + 1e-4).setPosition(x, d.y, d.z)); });
  for (const o of [B.airIn, B.airOut, B.streaks]) o.instanceMatrix.needsUpdate = true;
  return going || !calm;
}
/* the names, where the things are on the screen. One that would leave the view or touch another waits; the arrows' names come first */
function drawn(c) {
  const w = c.view.clientWidth, h = c.view.clientHeight, { t, sw, l, i, o, n } = B.tags, f = forces(s), up = [], front = Math.cos(panel.view().az * Math.PI / 180) >= 0;
  put(t.el, 'throwing pushes'); put(sw.el, f.swallow ? 'swallowing pulls' : 'no pull'); put(l.el, f.left > 0 ? 'push left over' : f.left ? 'now it brakes' : 'no push left'); put(i.el, s.rocket ? '' : s.v0 ? 'air comes in' : 'still air'); put(o.el, s.rocket ? 'gas goes out' : 'air goes out'); put(n.el, s.rocket ? 'rocket' : 'ESN 011');
  if (!c.view.querySelector('.c3d-hold').hidden) up.push({ x: w - 26, y: 26, w: 44, h: 44 });
  for (const g of [t, sw, l, o, i, n]) { const txt = g.el.textContent; if (g.was !== txt) { g.was = txt; g.wide = g.el.offsetWidth; } const p = B.v3.copy(g.p).project(c.cam), tw = g.wide, at = (p.x + 1) * w / 2, edge = tw / 2 + 4, mid = g.side ? at + (front ? 1 : -1) * tw / 2 : at, x = mid > edge - (g.side ? 14 : edge) && mid < w - edge + (g.side ? 14 : edge) ? Math.min(w - edge, Math.max(edge, mid)) : mid, y = (1 - p.y) * h / 2;
    const ok = !!txt && p.z < 1 && x > tw / 2 + 3 && x < w - tw / 2 - 3 && y > 9 && y < h - 9 && !up.some(q => Math.abs(q.x - x) < (q.w + tw) / 2 + 5 && Math.abs(q.y - y) < (q.h + 14) / 2 + 1);
    g.el.style.visibility = ok ? '' : 'hidden'; if (ok) up.push({ x, y, w: tw, h: 14 }); g.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
}

/* ---------- the panel ---------- */
function made(b) { box = b;
  const hold = D.createElement('button'); hold.type = 'button'; hold.className = 'ic c3d-hold'; hold.onclick = () => { held = !held; show(); }; $('.jv-view').append(hold);
  for (const k of ['v0', 'vj']) { const r = $('#c3d-' + k); r.oninput = () => move({ [k]: +r.value }); r.onchange = () => { rest(s); show(); }; }
  $$('[data-v]').forEach(x => x.onclick = () => move({ v0: +x.dataset.v }, true)); $$('[data-k]').forEach(x => x.onclick = () => move({ rocket: x.dataset.k === 'rocket' }, true)); }
const told = () => !!root.JetFind && root.JetFind.told();
const when = () => { const l = root.__lesson, on = V.step(); if (!l || !on) return null; const k = formOf({ pic: on, ask: l.B[l.idx()].ask }, P, told()); return k && `${k} ${l.idx()}`; };
V.start(() => { panel = V.panel({ id: 'c3d', title: 'Throw and swallow', label: '3D engine in flight, with three arrows for its forces.', closeLabel: 'Close Throw and swallow', css: CSS, say: SAY, side: SIDE,
  button: () => 'Throw and swallow', when, home: () => HOME, build, place, frame, drawn, made, opened: show });
  /* the panel's button listens to the picture and the address. The answer at step 5 changes neither, and steps 6, 7 and 8 share one picture.
     Each of them draws the question's box again, though. So when that has changed when(), the page's route is written again, as it is: that
     wakes the button and changes nothing */
  const ask = D.querySelector('.ask:not(#u-mirror)'); let was = when(); if (ask) new MutationObserver(() => { const now = when(); if (now !== was) { was = now; D.body.dataset.route = D.body.dataset.route; } }).observe(ask, { childList: true, attributes: true, attributeFilter: ['hidden'] }); });
root.C1Throw3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(),
  state: () => ({ ...(panel ? panel.state() : {}), s: { ...s, found: s.found.slice() }, held, said: box ? $('.c3d-say p').textContent : '', blades: B && B.eng.blades,   /* for the tests: what is drawn, in newtons, forward as plus */
    drawn: B && B.now && { ...B.now, thrown: (X0 - B.arrows[0].g.position.x) / U, back: B.arrows[1].g.visible ? (B.arrows[1].g.position.x - B.arrows[0].g.position.x) / U : 0, left: B.arrows[2].g.visible ? (X0 - B.arrows[2].g.position.x) / U : 0, looks: B.arrows[2].g.rotation.y ? 'back' : 'forward', in: B.airIn.count, inP: B.inP, outP: B.outP, far: B.far, spun: B.spun, rocket: B.rocket.visible, jet: B.jet.visible } }) };
})(typeof window !== 'undefined' ? window : globalThis);
