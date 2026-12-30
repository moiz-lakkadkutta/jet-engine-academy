/* c5 · "Stack the squeezes", in 3D (window.C5Stack3D). A panel over the Watch (kit/fun/view3d.js).
   Up to 14 compressor steps on one shaft, every one with the same pressure ratio, 17.31^(1/11). Lever 1: how many steps. Lever 2: how good the blades are (80, 89.5
   or 95 %). Behind each step stands a bar: the work a perfect step would need on the same air, and on top, in orange, the extra. Computed from calc.js, to one scale.
   Where: steps 10 and 13 (P.turn, P.end), which ask nothing; never at a question. No number is shown and none may be added: eleven equal steps are not exactly
   the small steps of the lesson, so their sums differ a little. The rules without a screen are pure functions, for test/stack3d.mjs. */
(function (root) {
'use strict';
const C = root.C5, TOY = C.A.TOY;

/* ---------- the rules ---------- */
const TICK = 'M4 12l6 6L20 6', N = { min: 1, max: TOY.max, step: 1 }, B3 = { min: 0, max: 2, step: 1 };
const BLADES = ['poor', 'good', 'excellent'], GAP = .05;   // the whole is "far below" its steps when it is 5 points worse
const FINDS = ['Twice the first', 'Shorter last bars', 'Far below its steps'];
const R1 = Math.pow(C.PR, 1 / TOY.n), P1 = Math.pow(R1, C.k) - 1;   // each step's pressure ratio, and its perfect rise for each kelvin going in
const fresh = () => ({ n: 4, b: 1, seen: 0, found: [false, false, false], just: 0 });   // seen: the tallest eleventh bar so far, with poorer blades
const snap = (v, r) => Math.min(r.max, Math.max(r.min, Math.round(v)));
const cost = (i, b) => Math.pow(1 + P1 / TOY.eta[b], i) / TOY.eta[b];   // work of step i (from 0), in perfect first steps
const model = (n, b) => { const eta = TOY.eta[b], q = 1 + P1 / eta, bars = Array.from({ length: n }, (_, i) => { const all = cost(i, b); return { perfect: all * eta, extra: all * (1 - eta), T: C.A.T25 * Math.pow(q, i + 1) }; }), sum = bars.reduce((a, x) => a + x.perfect + x.extra, 0);
  return { eta, bars, times: Math.pow(q, n - 1), whole: (Math.pow(R1, C.k * n) - 1) / P1 / sum }; };
const facts = s => { const m = model(s.n, s.b); return { twice: m.times >= 2, first: m.times >= 2 && (s.n === 1 || model(s.n - 1, s.b).times < 2), gap: m.eta - m.whole, far: m.eta - m.whole >= GAP, last: cost(s.n - 1, s.b) }; };
const set = (s, c) => { if (c.n != null) s.n = snap(c.n, N); if (c.b != null) s.b = snap(c.b, B3); s.just = 0; return s; };
const spot = s => { const q = facts(s); return [q.first, s.b === 2 && s.n >= 11 && s.seen > cost(10, s.b), q.far]; };
/* a lever let go: finds count now, not while a finger slides past */
const rest = s => { spot(s).forEach((y, i) => { if (y && !s.found[i]) { s.found[i] = true; s.just++; } }); if (s.n >= 11 && s.b < 2) s.seen = Math.max(s.seen, cost(10, s.b)); return s; };
const steps = n => n === 1 ? 'One step' : `${n} steps`;
function say(s) {
  const q = facts(s), [a, b, c] = s.found;
  const is = s.n === 1 ? 'One step: the whole is just as good as its step.' : q.far ? 'The whole is now far worse than its steps, and no step got worse!' : q.first ? `Step ${s.n} costs twice as much as the first, for the same squeeze.` : q.twice ? 'The last step costs more than twice the first.' : 'Each step costs more than the one before it.';
  const next = s.found.every(Boolean) ? 'Now you have seen the price of every squeeze.' : !a ? 'Which step costs twice as much as the first?' : !b ? s.n < 11 ? 'Go to 11 steps or more.' : s.b < 2 ? 'Can better blades make the last bars shorter?' : 'Try poorer blades first, then these again.' : 'Now make the whole far worse than its steps.';
  return `${s.just > 1 ? 'Two at once! ' : s.just ? 'Found it! ' : ''}${is} ${next}`;
}
const label = s => { const q = facts(s); return `3D view. ${steps(s.n)} on one shaft, cold at the left and hot at the right, with ${BLADES[s.b]} blades. Behind each step stands a bar for its work: the perfect part, and the extra on top in orange. ${s.n > 1 ? `The last bar is ${q.twice ? 'more than twice' : 'less than twice'} as tall as the first.` : ''}`; };
const formOf = (b, P) => !b || b.ask ? null : b.pic === P.turn ? 'turn' : b.pic === P.end ? 'end' : null;
const PURE = { N, B3, GAP, FINDS, R1, fresh, cost, model, facts, set, spot, rest, say, label, formOf };
if (typeof document === 'undefined') { root.C5Stack3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.C5P, icon = V && V.icon;
if (!V || !root.Jet3D) return;
const HOME = { az: 22, pol: 74, zoom: 1 }, TURNED = { az: 40, pol: 70, zoom: 1 }, RAD = Math.PI / 180, css = k => getComputedStyle(D.body).getPropertyValue(k).trim();
const CSS = `
.s3d .jv-top{padding-top:0}
@media (max-width:599.98px) and (min-height:560px){.s3d .jv-view{flex-basis:auto;min-height:clamp(170px,calc(100dvh - 432px),420px)}}
.s3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 5px var(--stage)}
.jv button.s3d-hold{position:absolute;right:4px;top:4px;border:0;background:var(--stage)}
.s3d-say{display:grid;align-items:center;min-height:64px;margin:0;padding:0 var(--sp-3);text-align:center;font-size:15px;line-height:1.35}.s3d-say p{margin:0;text-wrap:balance}
.s3d-low{width:100%;max-width:760px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3);display:grid;gap:6px}
.s3d-gs{display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-2)}
.s3d-g{margin:0;padding:3px 0 3px 10px;border-left:4px solid var(--fun-fan);border-radius:var(--r-s);background:var(--stage-raise);font-size:14px;line-height:20px;white-space:nowrap}
.s3d-g.fu{border-color:var(--fun-fuel)}.s3d-g b{display:block;font:600 17px/22px var(--f-ui)}.s3d-g.yes span{font-weight:600}
.s3d-low li svg,.s3d-g svg{width:16px;height:16px;margin-right:4px;vertical-align:-3px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.s3d-ls{display:grid;gap:4px var(--sp-5)}
.s3d-l{display:grid;grid-template-columns:7.9em 44px minmax(0,1fr) 44px;align-items:center;gap:0 4px;font-size:14px;line-height:18px;border-radius:var(--r-s)}
.s3d-l label b{display:block;white-space:nowrap;font-weight:600;font-size:15px}.s3d-l button{padding:0;font-size:20px}
.s3d-l input{width:100%;height:var(--ctl-h);margin:0;cursor:pointer;touch-action:pan-y;accent-color:var(--fun-fan)}.s3d-l input[id=s3d-lh]{accent-color:var(--fun-fuel)}
.s3d .s3d-l input:focus-visible{outline:none;box-shadow:none}.s3d-l:has(input:focus-visible){outline:3px solid var(--focus)}
.s3d-f{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:0 var(--sp-4);margin:0;padding:0;font-size:14px;line-height:22px}
.s3d-f.s3d-f svg{stroke:var(--ink-2)}
.s3d-f li.got{font-weight:600}.s3d-f.s3d-f .got svg{stroke:var(--fun-flow);stroke-width:3}
.s3d .jv-turn{padding:6px 8px}
.s3d-note{order:1;max-width:46em;margin:0 auto;padding:0 var(--sp-4) var(--sp-4);text-align:center;font-size:14px;color:var(--ink-2)}
@media (min-width:600px) and (min-height:600px){.s3d-say{font-size:17px}.s3d-ls{grid-template-columns:1fr 1fr}}
`;
const SAY = '<div class="s3d-say"><p role="status"></p></div>';
const lever = (k, title, r, less, more) => `<div class="s3d-l"><label for="s3d-l${k}">${title}<b></b></label><button type="button" data-by="${k}-" aria-label="${less}">−</button><input id="s3d-l${k}" type="range" min="${r.min}" max="${r.max}" step="1"><button type="button" data-by="${k}+" aria-label="${more}">+</button></div>`;
const SIDE = `<div class="s3d-low"><div class="s3d-gs"><p class="s3d-g"><b>Last bar</b><span></span></p><p class="s3d-g fu"><b>The whole</b><span></span></p></div>
<div class="s3d-ls">${lever('n', 'Steps', N, 'One step less', 'One step more')}${lever('b', 'Blades', B3, 'Poorer blades', 'Better blades')}</div>
<ul class="s3d-f" aria-label="Three things to find">${FINDS.map(() => '<li></li>').join('')}</ul></div>
<p class="s3d-note">Every step raises the pressure by the same factor. Eleven of them reach the ${C.PR.toFixed(2)} of ESN 011’s high-pressure compressor. A bar is the work for each kilogram of air: the pale part is what a perfect step would need on the same air, the orange part is the extra. All bars are to one scale. ESN 011’s real stages are not equal like these. The wheels are drawn alike; only their colour shows how hot the air is.</p>`;

/* ---------- what is going on ---------- */
let box, panel = null, s = fresh(), held = false, B = null;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)], put = (e, t) => { if (e.textContent !== t) e.textContent = t; }, still = () => held || V.RM();
function show() {
  const q = facts(s), view = $('.jv-view'), words = [s.n === 1 ? 'the first is the last' : q.first ? 'twice the first' : q.twice ? 'over twice the first' : 'under twice the first', s.n === 1 ? 'as good as its step' : q.far ? 'far below its steps' : 'a little below its steps'];
  $$('.s3d-g').forEach((g, i) => { const yes = i ? q.far : q.first, h = (yes ? icon(TICK) : '') + words[i]; g.classList.toggle('yes', yes); if (g.was !== h) g.lastChild.innerHTML = g.was = h; });
  for (const [k, is, long] of [['n', String(s.n), steps(s.n)], ['b', BLADES[s.b], `${BLADES[s.b]} blades`]]) { const e = $('#s3d-l' + k); if (+e.value !== s[k]) e.value = s[k]; e.setAttribute('aria-valuetext', long); put($(`label[for=s3d-l${k}] b`), is); }
  $$('.s3d-f li').forEach((e, i) => { const got = s.found[i]; if (e.was === got) return; e.was = got; e.className = got ? 'got' : ''; e.innerHTML = `${icon(got ? TICK : 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16')}<span>${FINDS[i]}${got ? '<span class="vh">, found</span>' : ''}</span>`; });
  const b = $('.s3d-hold'); b.hidden = V.RM(); if (b.was !== held) { b.was = held; b.setAttribute('aria-label', held ? 'Let it move' : 'Hold it still'); b.innerHTML = icon(held ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14'); }
  view.keys = view.keys || view.getAttribute('aria-label').trim(); view.setAttribute('aria-label', `${label(s)} ${view.keys}`);
  put($('.s3d-say p'), say(s)); if (panel) panel.ask();
}
const move = (n, done) => { set(s, n); if (done) rest(s); show(); };

/* ---------- the scene ---------- */
const DX = .6, X0 = -(TOY.max - 1) / 2 * DX, x = i => X0 + i * DX, TALL = 1.5, BACK = -1.25, FLOOR = -.95, BLADE = 22, FLOW = 60, soft = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const chance = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
function build(c) {
  const { T, J, scene, view } = c, lin = h => new T.Color(h).convertSRGBToLinear(), std = (h, m, r, o) => new T.MeshStandardMaterial({ color: lin(h), metalness: m, roughness: r, ...o });
  const mesh = (g, m, to = scene) => { const o = new T.Mesh(g, m); to.add(o); return o; }, cube = (w, h, d, a = 0, b = 0, e = 0) => new T.BoxGeometry(w, h, d).translate(a, b, e);
  const sun = new T.DirectionalLight(0xfff0dc, 1.15); sun.position.set(-4, 8, 7); scene.add(sun, new T.HemisphereLight(0xcfe0f6, 0x1a2030, .5));
  scene.background = J.canvasTex(4, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); ['--fun-sky', '--fun-sky-2', '--fun-sky'].forEach((k, i) => q.addColorStop(i / 2, css(k))); g.fillStyle = q; g.fillRect(0, 0, w, h); }, true);
  const floor = J.canvasTex(512, 512, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, '#33496b'); q.addColorStop(1, 'rgba(20,35,59,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); }, true);
  const ground = mesh(new T.PlaneGeometry(16, 11).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: floor, transparent: true, depthWrite: false, toneMapped: false })); ground.position.set(0, FLOOR - .01, -.4);
  /* the shaft and the wheels: one disc and its blades for each step */
  const steel = std('#8794a5', .8, .4), spin = new T.Group(); scene.add(spin); const shaft = mesh(new T.CylinderGeometry(.17, .17, 1, 24).rotateZ(Math.PI / 2), steel, spin);
  const disc = new T.CylinderGeometry(1, 1, .3, 40).rotateZ(Math.PI / 2), vane = []; for (let j = 0; j < BLADE; j++) vane.push(cube(.34, .42, .035).rotateY(.6).translate(0, 1.19, 0).rotateX(j / BLADE * 2 * Math.PI)); const vanes = J.concatGeos(vane);
  const wheels = Array.from({ length: TOY.max }, (_, i) => { const g = new T.Group(), size = 1 - .032 * i, m = std('#ffffff', .55, .38), v = std('#ffffff', .6, .32); mesh(disc, m, g).scale.set(.8, .56, .56); mesh(vanes, v, g).scale.set(.8, .56, .56); g.position.x = x(i); g.scale.set(1, size, size); spin.add(g); return { g, m, v, on: 0 }; });
  /* the bars behind them, on one floor */
  const pale = std(css('--fun-case'), .1, .55), more = new T.MeshLambertMaterial({ color: lin(css('--fun-comb')).multiplyScalar(.62) });
  const bars = wheels.map((_, i) => { const a = mesh(cube(.42, 1, .42, 0, .5), pale), b = mesh(cube(.42, 1, .42, 0, .5), more); a.position.set(x(i), FLOOR, BACK); b.position.set(x(i), FLOOR, BACK); return { a, b, p: 0, e: 0 }; });
  const line = new T.MeshBasicMaterial({ color: lin('#f4f1ea'), toneMapped: false }), marks = [1, 2].map(() => mesh(cube(TOY.max * DX + .3, .03, .03), line)); marks.forEach(m => m.position.set(0, 0, BACK + .3));
  const air = new T.InstancedMesh(new T.OctahedronGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, opacity: .8, depthWrite: false, toneMapped: false }), FLOW); air.frustumCulled = false; scene.add(air); air.setColorAt(0, lin('#ffffff'));
  view.querySelectorAll('.s3d-tag').forEach(t => t.remove());
  const tag = t => { const el = D.createElement('span'); el.className = 's3d-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { el, p: new T.Vector3() }; };
  B = { lin, spin, shaft, wheels, bars, marks, air, tags: { one: tag('the first step'), two: tag('twice the first'), extra: tag('extra') }, now: null, run: 0, m4: new T.Matrix4(), v3: new T.Vector3(), col: new T.Color(), at: new T.Vector3(0, 1.65, -.5), hue: '' };
}
function place(c, v) { const { cam } = c, a = v.az * RAD, p = v.pol * RAD, r = V.fit(4.3 * Math.cos(Math.min(1, Math.abs(a))) + 1.1, 3.9, cam.aspect, cam.fov) + 1.4, q = B.at; cam.position.set(q.x + r * Math.sin(p) * Math.sin(a), q.y + r * Math.cos(p), q.z + r * Math.sin(p) * Math.cos(a)); cam.lookAt(q); }
function frame(c, dt) {
  const calm = still(), m = model(s.n, s.b), first = !B.now, k = calm || first ? 1 : 1 - Math.exp(-dt / 120); let going = false; B.now = m; B.run += calm ? 0 : dt / 1000;
  const to = (v, w) => { const d = w - v; if (Math.abs(d) < .002 || k === 1) return w; going = true; return v + d * k; };
  B.wheels.forEach((w, i) => { const on = i < s.n; w.on = to(w.on, +on); w.g.visible = w.on > .02; w.g.scale.x = Math.max(.02, w.on); const b = B.bars[i], bar = m.bars[i] || { perfect: 0, extra: 0 }; b.p = to(b.p, bar.perfect * TALL); b.e = to(b.e, bar.extra * TALL); b.a.visible = b.p > .004; b.b.visible = b.e > .004; b.a.scale.y = Math.max(.001, b.p); b.b.scale.y = Math.max(.001, b.e); b.b.position.y = FLOOR + b.p; });
  const hue = `${s.n} ${s.b}`; if (B.hue !== hue) { B.hue = hue; m.bars.forEach((b, i) => { const h = B.lin(root.JetTemp.css(b.T)); B.wheels[i].m.color.copy(h).lerp(B.lin('#93a1b5'), .45); B.wheels[i].v.color.copy(h).lerp(B.lin('#ffffff'), .25); }); }
  const x1 = x(s.n - 1) + .7, xa = X0 - .7; B.shaft.scale.x = x1 - xa; B.shaft.position.x = (x1 + xa) / 2; B.spin.rotation.x = -B.run * 1.5;
  const one = cost(0, s.b) * TALL; B.marks[0].position.y = FLOOR + one; B.marks[1].position.y = FLOOR + 2 * one;
  /* the air: streaks from the left to the last step, in the colour of their temperature */
  const from = xa - 1.3, long = x1 + 1.5 - from; for (let i = 0; i < FLOW; i++) { const t = (chance(i) + B.run * .16) % 1, at = from + t * long, e = soft(t / .08) * soft((1 - t) / .1), a = i * 2.39996, r = .84 - .02 * Math.max(0, Math.min(s.n, (at - X0) / DX)) - .12 * chance(i + 99), step = Math.max(0, Math.min(s.n, (at - X0) / DX + .5));
    B.air.setMatrixAt(i, B.m4.makeScale(.17 * e + 1e-4, .018 * e + 1e-4, .018 * e + 1e-4).setPosition(at, r * Math.sin(a), r * Math.cos(a))); B.air.setColorAt(i, B.col.set(root.JetTemp.css(C.A.T25 * Math.pow(1 + P1 / m.eta, step))).convertSRGBToLinear()); }
  B.air.instanceMatrix.needsUpdate = true; B.air.instanceColor.needsUpdate = true;
  const lb = m.bars[s.n - 1]; B.tags.one.p.set(X0 + TOY.max * DX - .4, FLOOR + one + .24, BACK + .3); B.tags.two.p.set(X0 + TOY.max * DX - .4, FLOOR + 2 * one + .24, BACK + .3); B.tags.extra.p.set(x(s.n - 1), FLOOR + (lb.perfect + lb.extra) * TALL + .3, BACK);
  return going || !calm;
}
/* the names. One that would leave the view or touch another waits */
function drawn(c) { const w = c.view.clientWidth, h = c.view.clientHeight, up = [], g = B.tags; if (!$('.s3d-hold').hidden) up.push({ x: w - 26, y: 26, w: 44, h: 44 });
  for (const q of [g.two, g.one, g.extra]) { const e = q.el; if (!q.wide) q.wide = e.offsetWidth; const p = B.v3.copy(q.p).project(c.cam), half = q.wide / 2, at = (p.x + 1) * w / 2, X = at > 0 && at < w ? Math.min(w - half - 4, Math.max(half + 4, at)) : at, y = (1 - p.y) * h / 2, ok = p.z < 1 && X > half + 2 && X < w - half - 2 && y > 9 && y < h - 9 && !up.some(o => Math.abs(o.x - X) < (o.w + q.wide) / 2 + 5 && Math.abs(o.y - y) < (o.h + 14) / 2 + 1);
    e.style.visibility = ok ? '' : 'hidden'; if (ok) up.push({ x: X, y, w: q.wide, h: 14 }); e.style.transform = `translate(${X.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }

/* ---------- the panel ---------- */
function made(b) { box = b;
  const hold = D.createElement('button'); hold.type = 'button'; hold.className = 'ic s3d-hold'; hold.onclick = () => { held = !held; show(); }; $('.jv-view').append(hold);
  for (const k of ['n', 'b']) { const r = $('#s3d-l' + k); r.oninput = () => move({ [k]: +r.value }); r.onchange = () => { rest(s); show(); }; }
  $$('[data-by]').forEach(e => { e.onclick = () => { const [k, d] = e.dataset.by; move({ [k]: s[k] + (d === '+' ? 1 : -1) }, true); }; }); }
const when = () => { const l = root.__lesson; if (!l || !V.step()) return null; const k = formOf(l.B[l.idx()], P); return k && `${k} ${l.idx()}`; };
V.start(() => { panel = V.panel({ id: 's3d', title: 'Stack the squeezes', label: '', closeLabel: 'Close Stack the squeezes', css: CSS, say: SAY, side: SIDE, button: () => 'Stack the squeezes', when, home: () => V.phone() ? TURNED : HOME, build, place, frame, drawn, made, opened: show }); });
root.C5Stack3D = { ...PURE, scene: () => panel && panel.ctx() && panel.ctx().scene,   // for the tests: they measure what is drawn
  state: () => ({ ...(panel ? panel.state() : {}), s: { ...s, found: s.found.slice() }, held, said: box ? $('.s3d-say p').textContent : '', bars: B && B.bars.map(b => [b.a.visible ? b.p : 0, b.b.visible ? b.e : 0]) }) };
})(typeof window !== 'undefined' ? window : globalThis);
