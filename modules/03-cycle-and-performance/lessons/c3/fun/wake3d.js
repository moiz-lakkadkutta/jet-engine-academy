/* c3 · "Same push, another fan", something in 3D to play with (window.C3Wake3D). A panel over the Watch (kit/fun/view3d.js).
   One lever makes the fan narrower or wider. The push and the flight speed stay the same, so a wider fan, which takes in more air, throws it less
   hard. Two bars on one scale: the power that pushes, always the same, and the power left in the wake. Three things to find: half, a quarter, a tenth.
   Where: step 6 (P.two) and step 11 (P.eta) once their question is answered, and steps 7, 8 and 13, which ask nothing. Never at an open question.
   It shows no diameter, no percentage and no speed: the design task asks for all three.
   Every number comes from calc.js (C.fanOf: one jet, the same air for each square metre). The lever's places are chosen here, and said so.
   Assumptions, said on the panel: one jet, the same push at the same flight speed. The fans are to one scale; the core inside stays as it is.
   The rules without a screen are pure functions, for test/wake3d.mjs. */
(function (root) {
'use strict';
const C = root.C3;

/* ---------- the rules ---------- */
const GOALS = [1 / 2, 1 / 4, 1 / 10], FINDS = ['Half', 'A quarter', 'A tenth'];     // the wake's power ÷ the power that pushes
const share = d => { const j = C.fanOf(d * C.D0); return j.wake / (j.add - j.wake); };                 // d: the fan's diameter ÷ ESN 011's
/* one jet: wake ÷ push = (Vj/V0 − 1)/2, and Vj/V0 − 1 falls with the air flow, so with d²: the width where the share is g */
const widthFor = g => Math.sqrt(share(1) / g);
/* the lever's places, chosen: from half as wide as ESN 011's fan to one and a half times as wide, each a twentieth further. The place nearest to a goal is moved onto it */
const PLACES = Array.from({ length: 21 }, (_, i) => .5 + .05 * i), AT = GOALS.map(g => { const w = widthFor(g), i = PLACES.reduce((b, d, k) => Math.abs(d - w) < Math.abs(PLACES[b] - w) ? k : b, 0); PLACES[i] = w; return i; });
const OWN = PLACES.indexOf(1), LAST = PLACES.length - 1;
const fresh = () => ({ i: 0, moved: false, found: [false, false, false], just: -1 });
const all = s => s.found.every(Boolean);
function set(s, i) { const n = Math.min(LAST, Math.max(0, Math.round(i))); if (n !== s.i) s.moved = true; s.i = n; s.just = -1; return s; }
/* the lever has been let go: a find counts now, not while a finger slides past it */
const rest = s => { const k = AT.indexOf(s.i); if (k >= 0 && !s.found[k]) { s.found[k] = true; s.just = k; } return s; };
/* the next thing to find, and the way there */
const advice = s => { const k = s.found.indexOf(false); return k < 0 ? null : [k, AT[k] > s.i ? 'wider' : AT[k] < s.i ? 'narrower' : 'stay']; };
const PART = ['half as much as the push', 'a quarter of the push', 'a tenth of the push'];
/* how much is left behind, in words: the same words for the bar, for the line and for a screen reader */
function left(s) { const k = AT.indexOf(s.i); if (k >= 0) return PART[k]; const v = share(PLACES[s.i]); return v > GOALS[0] ? `more than ${PART[0]}` : v > GOALS[1] ? `between a quarter and a half of the push` : v > GOALS[2] ? `between a tenth and a quarter of the push` : `less than ${PART[2]}`; }
function say(s) {
  if (!s.moved) return 'A narrow fan has little air to push on, so it throws it hard. Make the fan wider: what happens to the wake?';
  const a = advice(s), is = `${s.just >= 0 ? 'Found it! ' : ''}${s.i === OWN ? 'This fan is as wide as ESN 011’s. ' : ''}The wake costs ${left(s)}.`;
  if (!a) return s.i === LAST ? `${is} Even here some wake is left.` : `${is} Go through all the fans once more: where does one step save the most?`;
  return `${is} ${a[1] === 'stay' ? 'Let go of the lever here.' : `Go ${a[1]}, until it costs ${PART[a[0]]}.`}`;
}
const wide = s => `${s.i === OWN ? 'as wide as' : s.i < OWN ? 'narrower than' : 'wider than'} ESN 011’s fan`;
/* the step on the screen has the panel. answered: its question has been answered before */
const formOf = (step, P, answered) => !step ? null : step.pic === P.two ? (answered ? 'two' : null) : step.pic === P.eta ? (answered ? 'eta' : null) : step.ask ? null : step.pic === P.oneNum ? 'num' : step.pic === P.one ? 'one' : step.pic === P.limit ? 'limit' : null;
const PURE = { GOALS, FINDS, PLACES, AT, OWN, LAST, share, widthFor, fresh, set, rest, advice, left, say, wide, formOf };
if (typeof document === 'undefined') { root.C3Wake3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.C3P, icon = V && V.icon;
if (!V || !root.Jet3D) return;
const HOME = { az: -26, pol: 76, zoom: 1 }, css = (k, or) => getComputedStyle(D.body).getPropertyValue(k).trim() || or;
const CSS = `
.c3w{--c-push:var(--fun-fuel,#ffc02e);--c-wake:var(--fun-flow,#5fd6c0)}
.c3w .jv-top{padding-top:0}
@media (max-width:599.98px) and (min-height:560px){.c3w .jv-view{flex-basis:auto;min-height:clamp(170px,calc(100dvh - 420px),400px)}.c3w.jv{scroll-padding-top:calc(100dvh - 320px)}}
.c3w-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.jv button.c3w-hold{position:absolute;right:4px;top:4px;z-index:1;border:0}.c3w-hold::before{content:"";position:absolute;inset:5px;z-index:-1;border-radius:50%;background:var(--stage);opacity:.72}
.c3w-say{display:grid;align-items:center;min-height:64px;margin:0;padding:0 var(--sp-3);text-align:center;font-size:15px;line-height:1.35}.c3w-say p{margin:0;text-wrap:balance}
.c3w-low{width:100%;max-width:760px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3);display:grid;gap:var(--sp-2)}
.c3w-low p{margin:0;font-size:14px;line-height:20px}
.c3w-r{display:grid;grid-template-columns:6.5em minmax(0,1fr);align-items:center}.c3w-r b{font-weight:600}
.c3w-r .tr{position:relative;height:16px}.c3w-r s{position:absolute;left:0;top:0;bottom:0;box-sizing:border-box;border-radius:2px}
[data-r=push] s{width:100%;background:var(--c-push)}
[data-r=wake] s{border:1.5px solid var(--c-wake);background:repeating-linear-gradient(115deg,var(--c-wake) 0 3px,transparent 3px 7px)}
.c3w-m{position:relative;height:20px;margin-left:6.5em;font-size:14px;line-height:20px;color:var(--ink-2)}.c3w-m span{position:absolute;top:0;transform:translateX(-50%)}.c3w-m span::before{content:"";position:absolute;left:50%;top:-24px;width:2px;height:22px;margin-left:-1px;background:var(--ink)}
.c3w-l{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:var(--sp-2);align-items:center;border-radius:var(--r-s)}
.c3w-l input{width:100%;height:var(--ctl-h);margin:0;cursor:pointer;touch-action:pan-y;accent-color:var(--fun-fan,#6db8ff)}
.c3w-l label{grid-column:1/-1;font-size:14px;line-height:18px;font-weight:500}.c3w-l label i{font-style:normal;font-weight:400;color:var(--ink-2)}
.c3w .c3w-l input:focus-visible{outline:none;box-shadow:none}.c3w-l:has(input:focus-visible){outline:3px solid var(--focus)}
.c3w-f{list-style:none;display:flex;flex-wrap:wrap;align-items:center;gap:0 var(--sp-4);margin:0;padding:0;font-size:14px;line-height:22px}.c3w-f li{display:flex;align-items:center;gap:5px}.c3w-f svg{width:16px;height:16px;fill:none;stroke:var(--ink-2);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.c3w-f li.got{font-weight:600}.c3w-f li.got svg{stroke:var(--fun-flow,#5fd6c0);stroke-width:3}
.c3w-note{margin:0;padding:var(--sp-2) var(--sp-4) 0;text-align:center;font-size:14px;color:var(--ink-2)}
@media (min-width:600px) and (min-height:600px){.c3w-say{font-size:17px;min-height:58px}}`;
const SAY = '<div class="c3w-say"><p role="status"></p></div>';
const SIDE = `<div class="c3w-low"><div><p class="c3w-r" data-r="push"><b>push</b><span class="tr" aria-hidden="true"><s></s></span></p><p class="c3w-r" data-r="wake" style="margin-top:4px"><b>wake</b><span class="tr" aria-hidden="true"><s></s></span></p>
<div class="c3w-m" aria-hidden="true"><span style="left:10%">1/10</span><span style="left:25%">1/4</span><span style="left:50%">1/2</span></div></div>
<div class="c3w-l"><label for="c3w-i">The fan: <i></i></label><button type="button" data-d="-1">Narrower</button><input id="c3w-i" type="range" min="0" max="${LAST}" step="1"><button type="button" data-d="1">Wider</button></div>
<ul class="c3w-f" aria-label="Three things to find: how much the wake costs, against the push">${FINDS.map(() => '<li></li>').join('')}</ul></div>
<p class="c3w-note">The push and the flight speed stay the same. The bars are power. The longer a line in the wake, the faster that air is left moving. Here the engine has one jet, and its core never changes.</p>`;

/* ---------- what is going on ---------- */
let box, panel = null, s = fresh(), held = false, B = null;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)], put = (e, t) => { if (e.textContent !== t) e.textContent = t; }, still = () => held || V.RM();
function show() {
  $('[data-r=wake] s').style.width = `${100 * share(PLACES[s.i])}%`; const r = $('#c3w-i'); if (+r.value !== s.i) r.value = s.i; r.setAttribute('aria-valuetext', `${wide(s)}; the wake costs ${left(s)}`); put($('.c3w-l i'), wide(s));
  $$('[data-d]').forEach(b => b.setAttribute('aria-disabled', String(s.i === (+b.dataset.d < 0 ? 0 : LAST))));
  $$('.c3w-f li').forEach((e, i) => { const got = s.found[i]; if (e.dataset.got === String(got)) return; e.dataset.got = got; e.className = got ? 'got' : ''; e.innerHTML = `${icon(got ? 'M4 12l6 6L20 6' : 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16')}<span>${FINDS[i]}${got ? '<span class="vh">, found</span>' : ''}</span>`; });
  const h = $('.c3w-hold'); h.hidden = V.RM(); if (h.dataset.on !== String(held)) { h.dataset.on = held; h.setAttribute('aria-label', held ? 'Let it move' : 'Hold it still'); h.innerHTML = icon(held ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14'); }
  put($('.c3w-say p'), say(s)); if (panel) panel.ask();
}

/* ---------- the scene ---------- */
const R0 = .64, CORE = .16, TAIL = 1.12, END = 3.5, LINES = 126, PER = 14, LONG = .62, PACE = 1.15;   // ESN 011's fan radius and the core's, on this scene's scale; where the wake begins and ends; the most lines; lines at the narrowest fan; a line's length for a gain of one flight speed; scene units a second at the flight speed
const chance = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function build(c) {
  const { T, J, scene, view } = c, lin = h => new T.Color(h).convertSRGBToLinear(), std = (h, m, r, o) => new T.MeshStandardMaterial({ color: lin(h), metalness: m, roughness: r, side: T.DoubleSide, ...o }), mesh = (g, m, to) => { const o = new T.Mesh(g, m); to.add(o); return o; };
  const sun = new T.DirectionalLight(0xfff0dc, 1.05); sun.position.set(-4, 6, 6); const rim = new T.DirectionalLight(0x9cc4ff, .8); rim.position.set(4, 3, -7); scene.add(sun, rim, new T.HemisphereLight(0xcfe0f6, 0x2a1a18, .4));
  scene.background = J.canvasTex(16, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, css('--fun-sky', '#0b1526')); q.addColorStop(.7, css('--fun-sky-2', '#14233f')); q.addColorStop(1, css('--fun-dusk', '#5b3a4a')); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(11,21,38,.45)'; g.fillRect(0, 0, w, h); }, true);
  const turned = (pts, m, to, a = 0, b = 360) => mesh(new T.LatheGeometry(pts.map(([x, r]) => new T.Vector2(r, -x)), 56, a * Math.PI / 180, (b - a) * Math.PI / 180).rotateZ(Math.PI / 2), m, to), CUT = [74, 336];   // 0° looks to the reader, 90° up; the case is open between 336° and 74°
  const white = std('#eceae4', .05, .4), steel = std('#aeb6bf', .7, .35), blue = std('#3f86cf', .35, .42, { emissive: lin('#1f5fae'), emissiveIntensity: .12 }), dark = std('#2c4a72', .1, .6), hot = std('#e07a3a', .2, .45, { emissive: lin('#ff5a1f'), emissiveIntensity: .5 });
  /* the case and the fan are as wide as the lever says: drawn at radius 1 and stretched. The core stays */
  const caseG = new T.Group(), fan = new T.Group(), core = new T.Group(); scene.add(caseG, fan, core);
  turned([[-.3, 1.01], [-.36, 1.05], [-.3, 1.1], [-.1, 1.15], [.3, 1.14], [.75, 1.03]], white, caseG, ...CUT); turned([[-.3, 1.01], [0, 1.02], [.4, 1.01], [.75, 1]], dark, caseG, ...CUT); turned([[-.3, 1.01], [-.36, 1.05], [-.3, 1.1]], steel, caseG);
  const n = root.LP.ref('esn011.design.fanBlades'), bg = new T.PlaneGeometry(1, 1, 4, 10), q = bg.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getY(i) + .5, v = q.getX(i), r = .27 + .71 * u, a = (18 + 44 * u) * Math.PI / 180, w = .2 + .11 * u, t = (v * w * Math.sin(a) + .06 * u) / r; q.setXYZ(i, v * w * Math.cos(a) + .05 * u * u, r * Math.cos(t), r * Math.sin(t)); } bg.computeVertexNormals();
  for (let i = 0; i < n; i++) mesh(bg, blue, fan).rotation.x = i * 2 * Math.PI / n;
  const nose = []; for (let i = 0; i <= 12; i++) nose.push([-.34 + .38 * i / 12, .28 * Math.sin(Math.PI / 2 * i / 12) ** .8]); turned(nose, white, fan); const spiral = mesh(new T.TorusGeometry(.13, .012, 6, 24, 4.2).rotateY(Math.PI / 2), dark, fan); spiral.position.x = -.29;
  turned([[.1, .1], [.14, CORE], [.3, CORE + .03], [.8, CORE + .02], [1.02, CORE - .03]], steel, core, ...CUT); turned([[.12, .07], [.5, .09], [.95, .08], [1.25, 0]], hot, core); turned([[.4, CORE - .02], [.7, CORE - .02]], hot, core, ...CUT);
  /* the push: a gold arrow in front, always the same. Drawn flat enough to read from every side */
  const gold = new T.MeshBasicMaterial({ color: lin(css('--fun-fuel', '#ffc02e')), toneMapped: false }), push = new T.Group(); scene.add(push); const bar = mesh(new T.CylinderGeometry(.05, .05, .52, 20).rotateZ(Math.PI / 2), gold, push), tip = mesh(new T.ConeGeometry(.13, .26, 24).rotateZ(Math.PI / 2), gold, push); bar.position.x = -.74; tip.position.x = -1.12;
  const inst = (g, m, k) => { const o = new T.InstancedMesh(g, m, k); o.frustumCulled = false; scene.add(o); return o; }, flat = (h, o) => new T.MeshBasicMaterial({ color: lin(h), transparent: true, opacity: o, depthWrite: false, toneMapped: false });
  const wake = inst(new T.CylinderGeometry(1, 1, 1, 8).rotateZ(Math.PI / 2), flat(css('--fun-flow', '#5fd6c0'), .9), LINES), air = inst(new T.IcosahedronGeometry(1, 1), flat('#dcebff', .75), LINES);
  view.querySelectorAll('.c3w-tag').forEach(t => t.remove());
  const tag = (x, y, t) => { const el = D.createElement('span'); el.className = 'c3w-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { el, p: new T.Vector3(x, y, 0) }; };
  B = { T, caseG, fan, core, push, wake, air, tags: { push: tag(-1.12, .25, 'same push'), wake: tag(2.3, 0, 'the wake') }, d: null, spun: 0, out: .3, come: .1, m4: new T.Matrix4(), v3: new T.Vector3(), at: new T.Vector3() };
}
function place(c, v) { const { cam } = c, a = v.az * Math.PI / 180, p = v.pol * Math.PI / 180, q = [.86, 0, 0], r = V.fit(2.4, 1.2, cam.aspect, cam.fov) + .7; B.at.set(...q);
  cam.position.set(q[0] + r * Math.sin(p) * Math.sin(a), q[1] + r * Math.cos(p), q[2] + r * Math.sin(p) * Math.cos(a)); cam.lookAt(B.at); }
function frame(c, dt) {
  const calm = still(), want = PLACES[s.i]; let going = false; if (B.d == null || calm || Math.abs(want - B.d) < .002) B.d = want; else { B.d += (want - B.d) * (1 - Math.exp(-dt / 90)); going = true; }
  const d = B.d, j = C.fanOf(d * C.D0), gain = j.x - 1, R = R0 * d, long = LONG * gain, sec = calm ? 0 : dt / 1000, n = Math.min(LINES, Math.round(PER * (d / PLACES[0]) ** 2)), { m4 } = B;   // as many lines as there is air: with the square of the width
  B.caseG.scale.set(.75 + .25 * d, R, R); B.fan.scale.set(.6 + .4 * d, R * .98, R * .98); B.spun += sec * 5 / Math.sqrt(d); B.fan.rotation.x = B.spun;
  B.out += PACE * j.x * sec; B.come += PACE * sec; const run = END - TAIL, near = 1.1;
  for (let i = 0; i < n; i++) { const r = R * .9 * Math.sqrt((i + .6) / n), a = i * 2.39996, y = r * Math.cos(a), z = r * Math.sin(a), f = chance(i);
    const x = TAIL + (f * run + B.out) % run, a0 = Math.max(TAIL, x - long), l = Math.max(.02, x - a0), e = soft((x - TAIL) / .15) * soft((END - x) / .5), w = .014 * e + 1e-4; B.wake.setMatrixAt(i, m4.makeScale(l, w, w).setPosition((a0 + x) / 2, y, z));
    const t = (f * near + B.come) % near, k = .02 * soft(t / .3) * soft((near - t) / .2) + 1e-4; B.air.setMatrixAt(i, m4.makeScale(k, k, k).setPosition(-1.5 + t, y * 1.02, z * 1.02)); }
  B.wake.count = B.air.count = n; B.wake.instanceMatrix.needsUpdate = B.air.instanceMatrix.needsUpdate = true; B.long = long; B.tags.wake.p.y = R * .8 + .14;
  return going || !calm;
}
function drawn(c) { const w = c.view.clientWidth, h = c.view.clientHeight; for (const g of Object.values(B.tags)) { const p = B.v3.copy(g.p).project(c.cam), half = (g.w = g.w || g.el.offsetWidth) / 2, x = Math.min(w - half - 4, Math.max(half + 4, (p.x + 1) * w / 2)), y = (1 - p.y) * h / 2, ok = p.z < 1 && y > 9 && y < h - 9 && !(x + half > w - 50 && y < 52); g.el.style.visibility = ok ? '' : 'hidden'; g.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }

/* ---------- the panel ---------- */
function made(b) { box = b; const hold = D.createElement('button'); hold.type = 'button'; hold.className = 'ic c3w-hold'; hold.onclick = () => { held = !held; show(); }; $('.jv-view').append(hold);
  const r = $('#c3w-i'); r.oninput = () => { set(s, +r.value); show(); }; r.onchange = () => { rest(s); show(); }; $$('[data-d]').forEach(x => x.onclick = () => { set(s, s.i + +x.dataset.d); rest(s); show(); }); }
const past = new Set(), Q = '.ask:not(#u-mirror)';   // the questions answered so far, by step
const when = () => { const l = root.__lesson, on = V.step(); if (!l || !on) return null; const i = l.idx(), a = l.B[i].ask, go = a && D.querySelector(Q + ' .go'); if (go && !go.hidden && !go.closest('[hidden]')) past.add(i); const k = formOf({ pic: on, ask: a }, P, past.has(i)); return k && `${k} ${i}`; };
V.start(() => { panel = V.panel({ id: 'c3w', title: 'Same push, another fan', label: '3D engine in flight. Its fan can be narrower or wider; behind it is the wake.', closeLabel: 'Close Same push, another fan', css: CSS, say: SAY, side: SIDE,
  button: () => 'Try another fan', when, home: () => HOME, build, place, frame, drawn, made, opened: show });
  /* the panel's button listens to the picture and the address; an answer changes neither. So when the question's box changes what when() says, the page's
     route is written again, as it is: that wakes the button and changes nothing */
  const ask = D.querySelector(Q); let was = when(); const look = () => { const now = when(); if (now !== was) { was = now; D.body.dataset.route = D.body.dataset.route; } }; if (ask) new MutationObserver(look).observe(ask, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); });
root.C3Wake3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(),
  state: () => ({ ...(panel ? panel.state() : {}), s: { ...s, found: s.found.slice() }, held, said: box ? $('.c3w-say p').textContent : '', drawn: B && B.d != null && { d: B.d, fan: B.fan.scale.y, case: B.caseG.scale.y, lines: B.wake.count, long: B.long, out: B.out, spun: B.spun, push: B.push.scale.x, core: B.core.scale.y } }) };
})(typeof window !== 'undefined' ? window : globalThis);
