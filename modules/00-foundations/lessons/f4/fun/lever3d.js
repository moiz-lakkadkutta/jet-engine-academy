/* f4 · "Push the lever", in 3D (window.F4Lever3D). A panel over the Watch (kit/fun/view3d.js).
   ESN 011's own fan follows a power lever by the lesson's two-part rule, in real time. Lever 1: the speed asked for. Lever 2: how heavy the
   fan is. A clock runs from the moment the lever goes to full until 95 % thrust; the trace draws the speed.
   Where: step 5 (P.limit) and step 11 (P.whole), the two without a question; never at a question.
   Gives nothing away: the start speeds are 25, 40, 60 and 80 %, too coarse for the Do (47 %), and no part of the wait has a number of its own.
   Assumptions, said on the panel: calc.js's rule; slowing down follows it too; fan and core are made heavier together, so twice the inertia takes twice the time.
   The rules without a screen are pure functions, for test/lever3d.mjs. */
(function (root) {
'use strict';
const M = root.F4, A = M.A;

/* ---------- the rules ---------- */
const TICK = 'M4 12l6 6L20 6', STOPS = [25, 40, 60, 80, 100], WEIGHT = [.5, 1, 2], KINDS = ['half as heavy', 'like ESN 011', 'twice as heavy'], SPAN = 14, LATE = 2;   // % of take-off speed; times ESN 011's inertia; s on the trace; s that a push may take
const FINDS = ['Full power from 25 %', `Under ${A.RULE} s`, `From 25 % under ${A.RULE} s`];
const fresh = () => ({ goal: 25, w: 1, n: 25, t: 0, push: null, from: null, time: null, last: null, found: [false, false, false], just: 0, trace: [] });
const rate = (n, goal, k) => { const g = goal - n; return Math.sign(g) * Math.min(A.CLIMB, Math.abs(g) / A.TAU) / k; };   // % each second: the lesson's rule, k times the inertia
/* the lever or the weight is moved. A push starts at a steady speed and may pass the stops: the clock runs from the moment the lever leaves that speed,
   and only that speed is named. Full power from a fan that is not steady has no clock: its speed is no start anyone chose */
const set = (s, o) => { s.just = 0; if (o.w != null && o.w !== s.w) { s.w = o.w; s.goal = 25; s.n = 25; s.push = s.from = s.time = null; s.trace = []; s.t = 0; }
  if (o.goal != null && o.goal !== s.goal) { const was = s.goal; s.goal = o.goal; if (o.goal < was || s.push == null && s.n !== was || s.t > LATE) s.push = null; else if (s.push == null) { s.push = was; s.t = 0; s.trace = [[0, was]]; }
    s.time = null; s.from = o.goal === 100 ? s.push : null; if (s.push == null) { s.trace = []; s.t = 0; } } return s; };
/* dt seconds later, in small steps: a slow computer gets the same time as a quick one */
const step = (s, dt) => { const k = WEIGHT[s.w]; for (let left = dt; left > 1e-9;) { const h = Math.min(.005, left), was = s.n; s.n += rate(s.n, s.goal, k) * h; left -= h;
    if (s.push != null && s.time == null) { s.t += h; if (s.from != null && s.n >= A.N95) { s.time = s.t - h * (s.n - A.N95) / Math.max(1e-9, s.n - was); s.last = s.time; done(s); } if (!s.trace.length || s.t - s.trace[s.trace.length - 1][0] >= .08 || s.time != null) s.trace.push([s.time == null ? s.t : s.time, s.n]); } }
  if (Math.abs(s.goal - s.n) < .05) { s.n = s.goal; if (s.goal < 100) { s.push = null; s.trace = []; s.t = 0; } } return s; };
const done = s => { const low = s.from < 26, quick = s.time < A.RULE; [low, quick, low && quick].forEach((y, i) => { if (y && !s.found[i]) { s.found[i] = true; s.just++; } }); };
const moving = s => s.n !== s.goal, sec = v => v.toFixed(1);
function say(s) {
  const next = s.found.every(Boolean) ? 'Less inertia, or a faster start: both make the wait shorter.' : !s.found[0] ? 'Start at 25 %. Push the lever to full, and watch the clock.' : !s.found[1] ? `Can you get there in under ${A.RULE} seconds? Try a faster start.` : `Now from 25 % in under ${A.RULE} seconds. What must change?`;
  if (s.from != null && s.time == null) return 'The lever is at full. The fan is on its way...';
  if (s.time != null) return `${s.just > 1 ? 'Two at once! ' : s.just ? 'Found it! ' : ''}From ${Math.round(s.from)} % it took ${sec(s.time)} seconds. ${next}`;
  if (moving(s)) return s.n > s.goal ? 'The fan slows down. That takes time too.' : s.goal === 100 ? 'On its way to full power. For the clock, push when the fan is steady.' : `The fan speeds up to ${s.goal} %. Wait until it is steady, then push on.`;
  return s.n > 90 ? `Full power. Pull the lever back, then try again.` : next;
}
const label = s => `3D view. ESN 011 on a stand, its fan ${KINDS[s.w]}. The lever asks for ${s.goal} percent of take-off speed${moving(s) ? ', and the fan is still on its way' : ', and the fan turns at that speed'}.`;
const formOf = (b, P) => !b || b.ask ? null : b.pic === P.limit ? 'limit' : b.pic === P.whole ? 'whole' : null;
const PURE = { STOPS, WEIGHT, KINDS, FINDS, SPAN, fresh, rate, set, step, say, label, moving, formOf };
if (typeof document === 'undefined') { root.F4Lever3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.F4P, icon = V && V.icon;
if (!V || !root.Jet3D || !root.JetESN011) return;
const HOME = { az: -52, pol: 80, zoom: 1 }, RAD = Math.PI / 180, css = k => getComputedStyle(D.body).getPropertyValue(k).trim();
const CSS = `.l3d .jv-top{padding-top:0}
@media (max-width:599.98px) and (min-height:560px){.l3d .jv-view{flex-basis:auto;min-height:clamp(160px,calc(100dvh - 452px),400px)}}
@media (max-width:359.98px){html .u-page .u-stage:has(> .jv-open:not([hidden])){padding-top:30px}}
.jv button.l3d-hold{position:absolute;right:4px;top:4px;border:0;background:var(--stage)}
.l3d-say{display:grid;align-items:center;min-height:64px;margin:0;padding:0 var(--sp-3);text-align:center;font-size:15px;line-height:1.35}.l3d-say p{margin:0;text-wrap:balance}
.l3d-low{width:100%;max-width:760px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3);display:grid;gap:6px}
.l3d-row{display:grid;grid-template-columns:7.2em minmax(0,1fr);gap:var(--sp-3);align-items:center}
.l3d-clock{margin:0;padding:3px 0 3px 10px;border-left:4px solid var(--fun-tail);border-radius:var(--r-s);background:var(--stage-raise);font-size:14px;line-height:20px}.l3d-clock b{display:block;font:600 26px/32px var(--f-ui);font-variant-numeric:tabular-nums}
.l3d-row svg.tr{display:block;width:100%;height:84px;overflow:visible}.l3d-row svg.tr text{font:14px var(--f-ui);fill:var(--ink-2)}
.l3d-ls{display:grid;gap:4px var(--sp-5)}
.l3d-l{display:grid;grid-template-columns:8.4em 44px minmax(0,1fr) 44px;align-items:center;gap:0 4px;font-size:14px;line-height:18px;border-radius:var(--r-s)}
.l3d-l label b{display:block;white-space:nowrap;font-weight:600;font-size:15px}.l3d-l button{padding:0;font-size:20px}
.l3d-l input{width:100%;height:var(--ctl-h);margin:0;cursor:pointer;touch-action:pan-y;accent-color:var(--fun-fuel)}.l3d-l input[id=l3d-lw]{accent-color:var(--fun-fan)}
.l3d .l3d-l input:focus-visible{outline:none;box-shadow:none}.l3d-l:has(input:focus-visible){outline:3px solid var(--focus)}
.l3d-f{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:0 var(--sp-4);margin:0;padding:0;font-size:14px;line-height:22px}
.l3d-low li svg{width:16px;height:16px;margin-right:4px;vertical-align:-3px;fill:none;stroke:var(--ink-2);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.l3d-f li.got{font-weight:600}.l3d-low .got svg{stroke:var(--fun-flow);stroke-width:3}
.l3d .jv-turn{padding:6px 8px}.l3d-note{order:1;max-width:46em;margin:0 auto;padding:0 var(--sp-4) var(--sp-4);text-align:center;font-size:14px;color:var(--ink-2)}
@media (min-width:600px) and (min-height:600px){.l3d-say{font-size:17px}.l3d-ls{grid-template-columns:1fr 1fr}}`;
const SAY = '<div class="l3d-say"><p role="status"></p></div>';
const lever = (k, title, max, less, more) => `<div class="l3d-l"><label for="l3d-l${k}">${title}<b></b></label><button type="button" data-by="${k}-" aria-label="${less}">−</button><input id="l3d-l${k}" type="range" min="0" max="${max}" step="1"><button type="button" data-by="${k}+" aria-label="${more}">+</button></div>`;
const X = t => 34 + t / SPAN * 260, Y = n => 66 - (n - 20) / 80 * 58;
const SIDE = `<div class="l3d-low"><div class="l3d-row"><p class="l3d-clock"><b></b><span></span></p><svg class="tr" viewBox="0 0 300 84" aria-hidden="true"><path d="M34 4V66H298" fill="none" stroke="var(--ink-3)" stroke-width="1.500"/><path d="M34 ${Y(A.N95).toFixed(1)}H298M${X(A.RULE).toFixed(1)} 4V66" fill="none" stroke="var(--ink-2)" stroke-width="1.500" stroke-dasharray="5 4"/><text x="0" y="14">full</text><text x="${X(A.RULE).toFixed(1)}" y="82" text-anchor="middle">${A.RULE} s</text><text x="298" y="82" text-anchor="end">time</text><path class="ln" fill="none" stroke="var(--fun-fan)" stroke-width="3" stroke-linejoin="round"/></svg></div>
<div class="l3d-ls">${lever('g', 'Power lever', STOPS.length - 1, 'Lever back', 'Lever forward')}${lever('w', 'Fan', 2, 'Lighter fan', 'Heavier fan')}</div>
<ul class="l3d-f" aria-label="Three things to find">${FINDS.map(() => '<li></li>').join('')}</ul></div>
<p class="l3d-note">The fan follows the lesson’s two rules, in real time: a steady climb first, then gap ÷ τ. The clock stops at ${A.GOAL} % thrust. Percentages are shares of the take-off speed. The turning you see is slower than the real fan, so that you can follow it. We assume that the fan slows down by the same rules, and that fan and core are made heavier or lighter together: then twice the inertia takes twice the time. Other fans than ESN 011’s are made up. A real engine starts more slowly still.</p>`;

/* ---------- what is going on ---------- */
let box, panel = null, s = fresh(), held = false, B = null;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)], put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
function clock() { const run = s.from != null, t = s.time != null ? s.time : run ? s.t : null; put($('.l3d-clock b'), t == null ? '–' : `${sec(t)} s`); put($('.l3d-clock span'), t == null ? 'clock' : s.time == null ? 'running' : `to ${A.GOAL} % thrust`); const pts = (run ? s.trace : []).concat(run && s.time == null ? [[s.t, s.n]] : []).filter(p => p[0] <= SPAN); $('.tr .ln').setAttribute('d', pts.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join('')); }
function show() {
  const view = $('.jv-view'), g = STOPS.indexOf(s.goal);
  for (const [k, v, is, long] of [['g', g, s.goal === 100 ? 'full' : `${s.goal} % speed`, s.goal === 100 ? 'full power' : `${s.goal} percent speed`], ['w', s.w, KINDS[s.w], KINDS[s.w]]]) { const e = $('#l3d-l' + k); if (+e.value !== v) e.value = v; e.setAttribute('aria-valuetext', long); put($(`label[for=l3d-l${k}] b`), is); }
  $$('.l3d-f li').forEach((e, i) => { const got = s.found[i]; if (e.was === got) return; e.was = got; e.className = got ? 'got' : ''; e.innerHTML = `${icon(got ? TICK : 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16')}<span>${FINDS[i]}${got ? '<span class="vh">, found</span>' : ''}</span>`; });
  const b = $('.l3d-hold'); b.hidden = V.RM(); if (b.was !== held) { b.was = held; b.setAttribute('aria-label', held ? 'Let it move' : 'Hold it still'); b.innerHTML = icon(held ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14'); }
  view.keys = view.keys || view.getAttribute('aria-label').trim(); view.setAttribute('aria-label', `${label(s)} ${view.keys}`); clock(); put($('.l3d-say p'), say(s)); if (panel) panel.ask();
}
/* reduced motion: nothing turns, and the wait is over at once: the clock and the trace show it. The stops that one push passes, by +, by arrow keys or
   by a finger, are then still that push: it goes on from where it began */
let began = null; const letGo = () => { began = null; };
const move = o => { held = false; if (V.RM()) { if (o.goal > s.goal) { if (began == null) began = s.goal; else s.goal = s.n = began; } else letGo(); } set(s, o); if (V.RM()) step(s, 60); show(); };

/* ---------- the scene, in the engine model's units ---------- */
const TIP = root.JetESN011.FAN.radius[4], LOW = 2.86, LANES = 30;
const chance = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function build(c) {
  const { T, J, scene } = c, lin = h => new T.Color(h).convertSRGBToLinear(), mesh = (g, m) => { const o = new T.Mesh(g, m); scene.add(o); return o; }, cube = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
  const sun = new T.DirectionalLight(0xfff0dc, 1.1); sun.position.set(-6, 8, 6); scene.add(sun, new T.HemisphereLight(0xcfe0f6, 0x1a2030, .45));
  scene.background = J.canvasTex(4, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); ['--fun-sky', '--fun-sky-2', '--fun-sky'].forEach((k, i) => q.addColorStop(i / 2, css(k))); g.fillStyle = q; g.fillRect(0, 0, w, h); }, true);
  const eng = root.JetESN011.make({ T, J, blades: root.LP.ref('esn011.design.fanBlades') }), jet = new T.Group(); jet.name = 'engine'; jet.add(eng.group); scene.add(jet);
  const saddle = (x, r) => new T.TorusGeometry(r, .09, 8, 28, 1.5).rotateZ(-Math.PI / 2 - .75).rotateY(Math.PI / 2).translate(x, 0, 0), legs = [saddle(-3.1, 2.4), saddle(-.7, 2.28), saddle(2.1, 1.42)];
  for (const z of [-1.3, 1.3]) { legs.push(cube(6.6, .2, .24, -.5, -LOW + .1, z)); for (const [x, h] of [[-3.1, .92], [-.7, .98]]) legs.push(cube(.2, h, .2, x, -LOW + h / 2, z)); legs.push(cube(.18, 1.75, .18, 2.1, -LOW + .87, z * .72)); } for (const x of [-3.1, -.7, 2.1]) legs.push(cube(.24, .2, 2.7, x, -LOW + .1, 0));
  mesh(J.concatGeos(legs), new T.MeshStandardMaterial({ color: lin('#8794a5'), metalness: .75, roughness: .42 }));
  const dark = J.canvasTex(64, 64, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, w * .1, w / 2, w / 2, w / 2); q.addColorStop(0, 'rgba(3,8,18,.85)'); q.addColorStop(1, 'rgba(3,8,18,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); }); mesh(new T.PlaneGeometry(12, 7).rotateX(-Math.PI / 2).translate(-.3, -LOW, 0), new T.MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false, toneMapped: false }));
  const streaks = new T.InstancedMesh(new T.OctahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: lin(css('--fun-fan')).lerp(lin('#ffffff'), .35), transparent: true, opacity: .75, depthWrite: false, toneMapped: false }), LANES * 8); streaks.frustumCulled = false; scene.add(streaks);
  B = { eng, streaks, run: 0, m4: new T.Matrix4(), at: new T.Vector3(-1, -.25, 0) };
}
function place(c, v) { const { cam } = c, a = v.az * RAD, p = v.pol * RAD, r = V.fit(4.4, 3.2, cam.aspect, cam.fov) + 1.5, q = B.at; cam.position.set(q.x + r * Math.sin(p) * Math.sin(a), q.y + r * Math.cos(p), q.z + r * Math.sin(p) * Math.cos(a)); cam.lookAt(q); }
function frame(c, dt) {
  const calm = held || V.RM(), h = calm ? 0 : dt / 1000, was = s.time, going = moving(s); if (h) { step(s, h); clock(); if (s.time !== was || going && !moving(s)) show(); }
  const n = s.n / 100; B.run += h * n; B.eng.turn(B.run * 9); B.eng.burn(.1 + .55 * n ** 2.4);
  const { m4 } = B; let i = 0; for (const [x0, x1, r, pace] of [[-8.2, -3.9, TIP * .9, 3.4], [2.6, 9, TIP * .72, 6.4]]) { const gap = 2.6, len = .28 + .5 * n; for (let j = 0; j < LANES; j++) { const a = j * 2.39996, q = r * Math.sqrt((j + .5) / LANES); for (let g = (chance(j) * gap + B.run * pace) % gap; g < x1 - x0 && i < LANES * 8; g += gap) { const e = soft(g / .8) * soft((x1 - x0 - g) / 1.2) * (.25 + .75 * n); B.streaks.setMatrixAt(i++, m4.makeScale(len * e + 1e-4, .024 * e + 1e-4, .024 * e + 1e-4).setPosition(x0 + g, q * Math.sin(a), q * Math.cos(a))); } } }
  B.streaks.count = i; B.streaks.instanceMatrix.needsUpdate = true; return !calm;
}

/* ---------- the panel ---------- */
function made(b) { box = b; const hold = D.createElement('button'); hold.type = 'button'; hold.className = 'ic l3d-hold'; hold.onclick = () => { held = !held; show(); }; $('.jv-view').append(hold);
  const to = (k, v) => move(k === 'g' ? { goal: STOPS[Math.min(STOPS.length - 1, Math.max(0, v))] } : { w: Math.min(2, Math.max(0, v)) });
  for (const k of ['g', 'w']) { const r = $('#l3d-l' + k); r.oninput = () => to(k, +r.value); let keys = false; r.onkeydown = e => { keys = /^Arrow/.test(e.key); }; r.onchange = () => { if (!keys) letGo(); keys = false; }; } $$('[data-by]').forEach(e => { e.onclick = () => { const [k, z] = e.dataset.by; to(k, (k === 'g' ? STOPS.indexOf(s.goal) : s.w) + (z === '+' ? 1 : -1)); }; }); }
const when = () => { const l = root.__lesson; if (!l || !V.step()) return null; const k = formOf(l.B[l.idx()], P); return k && `${k} ${l.idx()}`; };
V.start(() => { panel = V.panel({ id: 'l3d', title: 'Push the lever', label: '', closeLabel: 'Close Push the lever', css: CSS, say: SAY, side: SIDE, button: () => 'Push the lever', when, home: () => HOME, build, place, frame, made, opened: show }); });
root.F4Lever3D = { ...PURE, scene: () => panel && panel.ctx() && panel.ctx().scene,   // for the tests: they measure what is drawn
  state: () => ({ ...(panel ? panel.state() : {}), s: { ...s, found: s.found.slice(), trace: s.trace.length }, held, said: box ? $('.l3d-say p').textContent : '', run: B && B.run }) };
})(typeof window !== 'undefined' ? window : globalThis);
