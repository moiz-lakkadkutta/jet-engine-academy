/* c4 · "Try the trade", in 3D (window.C4Trade3D). A panel over the Watch (kit/fun/view3d.js).
   Always the same thrust. Lever 1: the engine, by the speed it adds to the air (specific thrust). Lever 2: hours of flight. To one scale: the
   engine, its fan as wide as calc.js says, and a tank with the fuel both engines burn.
   Where: step 10 (P.wind) once its question is answered (kit/fun/find.js), and step 11 (P.trade); never at a question.
   Gives nothing away: no efficiency (step 12 asks), no TSFC, and steps of 50 m/s, too coarse for the Do.
   Assumptions, said on the panel: calc.js's simple model, cruise only, jet fuel of 800 kg/m³ (RHO), ESN 011's shape at every size; the limits
   1.5 m and 40 t are made up. The rules without a screen are pure functions, for test/trade3d.mjs. */
(function (root) {
'use strict';
const C = root.C4;

/* ---------- the rules ---------- */
const TICK = 'M4 12l6 6L20 6', X = { min: 100, max: 500, step: 50 }, H = { min: 1, max: 10, step: 1 };   // m/s added to the air; hours
const FAN = 1.5, FUEL = 40, LONG = 8, RHO = .8;   // m, t and h: the limits of the game; t in each cubic metre: jet fuel, assumed
const FINDS = ['Fighter fan', `${LONG} h on ${FUEL} t`, 'How far?'];
const NAMES = ['big and gentle', 'quite big', 'quite big', 'medium', 'medium', 'medium', 'small, strong', 'small, strong', 'small and fierce'];
const fresh = () => ({ x: 250, h: LONG, found: [false, false, false], just: 0 });   // the start finds nothing: too wide, and over 40 t
const snap = (v, r) => Math.min(r.max, Math.max(r.min, Math.round(v / r.step) * r.step));
const model = (x, h) => { const o = C.one(x); return { d: o.d, t: o.t / C.A.HOURS * h, w: o.w }; };   // fan in m; tonnes for both; kg/s of air
const name = x => NAMES[(x - X.min) / X.step], hrs = h => h === 1 ? '1 hour' : `${h} hours`;
const facts = ({ x, h }) => { const { d, t } = model(x, h); return { small: d < FAN, ok: t <= FUEL, long: h >= LONG, last: t <= FUEL && model(x, h + 1).t > FUEL }; };
const set = (s, n) => { if (n.x != null) s.x = snap(n.x, X); if (n.h != null) s.h = snap(n.h, H); s.just = 0; return s; };
const spot = s => { const q = facts(s); return [q.small, q.ok && q.long, q.small && q.last]; };
/* a lever let go: finds count now, not while a finger slides past */
const rest = s => { spot(s).forEach((y, i) => { if (y && !s.found[i]) { s.found[i] = true; s.just++; } }); return s; };
function say(s) {
  const q = facts(s), [a, b] = s.found;
  const is = q.small ? q.last ? `On ${FUEL} tonnes this small fan flies ${s.h} full hours, no more.` : q.ok ? `A fan for a fighter, and ${FUEL} tonnes are enough for ${hrs(s.h)}.` : `A fan for a fighter, but this flight needs over ${FUEL} tonnes.`
    : q.ok ? q.long ? `${hrs(s.h)} on ${FUEL} tonnes or less: an airliner’s flight. But the fan is wide!` : `${FUEL} tonnes are enough for ${hrs(s.h)}, but the fan is too wide for a fighter.` : `Too wide for a fighter, and this flight needs over ${FUEL} tonnes.`;
  const next = s.found.every(Boolean) ? 'No engine does both jobs, so the job decides.' : !a ? `Find a fan under ${FAN} metres.` : !b ? `Now fly ${LONG} hours or more on ${FUEL} tonnes or less.`
    : !q.small ? `Back to the small fan: how long do ${FUEL} tonnes last?` : q.ok ? 'Can it fly longer?' : `How many hours do ${FUEL} tonnes last?`;
  return `${s.just > 1 ? 'Two at once! ' : s.just ? 'Found it! ' : ''}${is} ${next}`;
}
const label = s => { const { d, t } = model(s.x, s.h), q = facts(s); return `3D view, all to one scale. A jet engine, ${name(s.x)}, its fan ${d.toFixed(2)} metres across. Beside it a clear tank with ${t.toFixed(1)} tonnes of fuel for ${hrs(s.h)}, ${q.ok ? 'not over' : 'over'} the ${FUEL} tonne mark. The air leaves ${s.x} metres per second faster than it came.`; };
const formOf = (b, P, told) => !b ? null : b.pic === P.wind ? (told ? 'wind' : null) : b.pic === P.trade && !b.ask ? 'trade' : null;
const PURE = { X, H, FAN, FUEL, LONG, RHO, FINDS, fresh, model, name, set, spot, rest, say, label, formOf };
if (typeof document === 'undefined') { root.C4Trade3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.C4P, icon = V && V.icon;
if (!V || !root.Jet3D || !root.JetESN011) return;
const HOME = { az: -38, pol: 78, zoom: 1 }, RAD = Math.PI / 180;
const css = k => getComputedStyle(D.body).getPropertyValue(k).trim();
/* step 10 on a phone: once it is answered the button stands in the corner of the low drawing, so the drawing starts under it */
const CSS = `
@media (max-width:599.98px){html.u-asks .u-page .u-stage:has(> .jv-open:not([hidden])){padding-top:30px}}
.t3d .jv-top{padding-top:0}
@media (max-width:599.98px) and (min-height:560px){.t3d .jv-view{flex-basis:auto;min-height:clamp(170px,calc(100dvh - 432px),420px)}}
.t3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 5px var(--stage)}
.jv button.t3d-hold{position:absolute;right:4px;top:4px;border:0;background:var(--stage)}
.t3d-say{display:grid;align-items:center;min-height:64px;margin:0;padding:0 var(--sp-3);text-align:center;font-size:15px;line-height:1.35}.t3d-say p{margin:0;text-wrap:balance}
.t3d-low{width:100%;max-width:760px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3);display:grid;gap:6px}
.t3d-gs{display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-2)}
.t3d-g{margin:0;padding:3px 0 3px 10px;border-left:4px solid var(--fun-fan);border-radius:var(--r-s);background:var(--stage-raise);font-size:14px;line-height:20px;white-space:nowrap}
.t3d-g.fu{border-color:var(--fun-fuel)}.t3d-g b{display:block;font:600 17px/22px var(--f-ui)}.t3d-g.yes span{font-weight:600}
.t3d-low li svg,.t3d-g svg{width:16px;height:16px;margin-right:4px;vertical-align:-3px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.t3d-ls{display:grid;gap:4px var(--sp-5)}
.t3d-l{display:grid;grid-template-columns:7.9em 44px minmax(0,1fr) 44px;align-items:center;gap:0 4px;font-size:14px;line-height:18px;border-radius:var(--r-s)}
.t3d-l label b{display:block;white-space:nowrap;font-weight:600;font-size:15px}.t3d-l button{padding:0;font-size:20px}
.t3d-l input{width:100%;height:var(--ctl-h);margin:0;cursor:pointer;touch-action:pan-y;accent-color:var(--fun-fan)}.t3d-l input[id=t3d-lh]{accent-color:var(--fun-fuel)}
.t3d .t3d-l input:focus-visible{outline:none;box-shadow:none}.t3d-l:has(input:focus-visible){outline:3px solid var(--focus)}
.t3d-f{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:0 var(--sp-4);margin:0;padding:0;font-size:14px;line-height:22px}
.t3d-f.t3d-f svg{stroke:var(--ink-2)}
.t3d-f li.got{font-weight:600}.t3d-f.t3d-f .got svg{stroke:var(--fun-flow);stroke-width:3}
.t3d .jv-turn{padding:6px 8px}
.t3d-note{order:1;max-width:46em;margin:0 auto;padding:0 var(--sp-4) var(--sp-4);text-align:center;font-size:14px;color:var(--ink-2)}
@media (min-width:600px) and (min-height:600px){.t3d-say{font-size:17px}.t3d-ls{grid-template-columns:1fr 1fr}}`;
const SAY = '<div class="t3d-say"><p role="status"></p></div>';
const lever = (k, title, r, less, more) => `<div class="t3d-l"><label for="t3d-l${k}">${title}<b></b></label><button type="button" data-by="${k}-" aria-label="${less}">−</button><input id="t3d-l${k}" type="range" min="${r.min}" max="${r.max}" step="${r.step}"><button type="button" data-by="${k}+" aria-label="${more}">+</button></div>`;
const SIDE = `<div class="t3d-low"><div class="t3d-gs"><p class="t3d-g"><b></b><span></span></p><p class="t3d-g fu"><b></b><span></span></p></div>
<div class="t3d-ls">${lever('x', 'Engine', X, 'Bigger, gentler engine', 'Smaller, fiercer engine')}${lever('h', 'Flight', H, 'One hour less', 'One hour more')}</div>
<ul class="t3d-f" aria-label="Three things to find">${FINDS.map(() => '<li></li>').join('')}</ul></div>
<p class="t3d-note">The thrust never changes: ${C.F.toFixed(2)} kN from each of two engines, as for ESN 011 at cruise. All is to one scale: a floor square is 1 metre. The tank holds what both engines burn at cruise. We assume that a cubic metre of fuel weighs ${RHO * 1000} kg. Simple model: one jet from each engine. Every engine here has ESN 011’s shape; a real fighter’s is slimmer. The limits, ${FAN} metres and ${FUEL} tonnes, are made up for this game.</p>`;

/* ---------- what is going on ---------- */
let box, panel = null, s = fresh(), held = false, B = null;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)], put = (e, t) => { if (e.textContent !== t) e.textContent = t; }, still = () => held || V.RM();
function show() {
  const { d, t } = model(s.x, s.h), q = facts(s), view = $('.jv-view');
  $$('.t3d-g').forEach((g, i) => { const yes = i ? q.ok : q.small; put(g.firstChild, i ? `Fuel ${t.toFixed(1)} t` : `Fan ${d.toFixed(2)} m`); g.classList.toggle('yes', yes); const h = icon(yes ? TICK : 'M6 6l12 12M18 6L6 18') + (i ? yes ? `within ${FUEL} tonnes` : `over ${FUEL} tonnes` : yes ? 'fits a fighter' : 'too wide for a fighter'); if (g.was !== h) g.lastChild.innerHTML = g.was = h; });
  for (const [k, is, long] of [['x', name(s.x), `${name(s.x)}, adds ${s.x} metres per second to the air`], ['h', hrs(s.h), hrs(s.h)]]) { const e = $('#t3d-l' + k); if (+e.value !== s[k]) e.value = s[k]; e.setAttribute('aria-valuetext', long); put($(`label[for=t3d-l${k}] b`), is);; }
  $$('.t3d-f li').forEach((e, i) => { const got = s.found[i]; if (e.was === got) return; e.was = got; e.className = got ? 'got' : ''; e.innerHTML = `${icon(got ? TICK : 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16')}<span>${FINDS[i]}${got ? '<span class="vh">, found</span>' : ''}</span>`; });
  const b = $('.t3d-hold'); b.hidden = V.RM(); if (b.was !== held) { b.was = held; b.setAttribute('aria-label', held ? 'Let it move' : 'Hold it still'); b.innerHTML = icon(held ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14'); }
  view.keys = view.keys || view.getAttribute('aria-label').trim(); view.setAttribute('aria-label', `${label(s)} ${view.keys}`);
  put($('.t3d-say p'), say(s)); if (panel) panel.ask();
}
const move = (n, done) => { set(s, n); if (done) rest(s); show(); };

/* ---------- the scene, 1 unit = 1 metre ---------- */
const TIP = root.JetESN011.FAN.radius[4], LOW = 2.86;   // the fan's radius and the floor under its axis, in the engine model's units
const W = 3.8, TALL = 6.6, level = t => t / RHO / (W * W);   // the tank in m; how high t tonnes stand in it
const [SI, CO] = [Math.sin(HOME.az * RAD), Math.cos(HOME.az * RAD)], along = (r, y = 0) => [CO * r, y, -SI * r];   // r metres to the right, as first seen
const TANK = -6.7, MID = -2.8, LANES = 44, PACE = 1 / 95;   // the tank's place, the view's middle; streams of air at most; metres shown for each of air
const chance = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function build(c) {
  const { T, J, scene, view } = c, lin = h => new T.Color(h).convertSRGBToLinear(), std = (h, m, r, o) => new T.MeshStandardMaterial({ color: lin(h), metalness: m, roughness: r, ...o });
  const mesh = (g, m, to = scene, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; }, cube = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
  const sun = new T.DirectionalLight(0xfff0dc, 1.1); sun.position.set(-5, 9, 7); scene.add(sun, new T.HemisphereLight(0xcfe0f6, 0x1a2030, .4));
  scene.background = J.canvasTex(4, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); ['--fun-sky', '--fun-sky-2', '--fun-sky'].forEach((k, i) => q.addColorStop(i / 2, css(k))); g.fillStyle = q; g.fillRect(0, 0, w, h); }, true);
  /* the floor in squares of 1 m, and a soft shadow under each thing */
  const flat = (map, w, d, to, x, y) => mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }), to, x, y), glow = (g, w, r, a, b) => { const q = g.createRadialGradient(w / 2, w / 2, w * r, w / 2, w / 2, w / 2); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, w, w); };
  const tiles = J.canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#2b3d59'; g.fillRect(0, 0, w, w); g.fillStyle = '#5f7a9f'; for (let i = 0; i <= 32; i++) { g.fillRect(i * 32 - 1, 0, 2, w); g.fillRect(0, i * 32 - 1, w, 2); } g.globalCompositeOperation = 'destination-in'; glow(g, w, .2, '#000', 'rgba(0,0,0,0)'); }, true);
  tiles.anisotropy = 8; flat(tiles, 32, 32).position.set(...along(MID)); const dark = J.canvasTex(64, 64, (g, w) => glow(g, w, .1, 'rgba(3,8,18,.85)', 'rgba(3,8,18,0)'));

  /* ESN 011 on a steel stand, and a measure as tall as its fan */
  const jet = new T.Group(), eng = root.JetESN011.make({ T, J, blades: root.LP.ref('esn011.design.fanBlades') }), steel = std('#8794a5', .75, .42); jet.name = 'engine'; jet.add(eng.group); scene.add(jet);
  const saddle = (x, r) => new T.TorusGeometry(r, .09, 8, 28, 1.5).rotateZ(-Math.PI / 2 - .75).rotateY(Math.PI / 2).translate(x, 0, 0), legs = [saddle(-3.1, 2.4), saddle(-.7, 2.28), saddle(2.1, 1.42)];
  for (const z of [-1.3, 1.3]) { legs.push(cube(6.6, .2, .24, -.5, -LOW + .1, z)); for (const [x, h] of [[-3.1, .92], [-.7, .98]]) legs.push(cube(.2, h, .2, x, -LOW + h / 2, z)); legs.push(cube(.18, 1.75, .18, 2.1, -LOW + .87, z * .72)); } for (const x of [-3.1, -.7, 2.1]) legs.push(cube(.24, .2, 2.7, x, -LOW + .1, 0)); mesh(J.concatGeos(legs), steel, jet);
  flat(dark, 11, 6.4, jet, -.3, -LOW + .03);
  const pale = new T.MeshBasicMaterial({ color: lin('#f4f1ea'), toneMapped: false }); mesh(J.concatGeos([cube(.035, 2 * TIP, .035, 0, 0, 0), cube(.05, .035, .5, 0, TIP, 0), cube(.05, .035, .5, 0, -TIP, 0)]), pale, jet, -4.4, 0, -2.75);

  /* the tank: a steel frame, clear walls, a line all round at the limit, and the fuel */
  const tank = new T.Group(); tank.position.set(...along(TANK)); tank.rotation.y = (HOME.az + 26) * RAD; scene.add(tank); const bars = [], a = W / 2 + .07;
  for (const x of [-a, a]) for (const z of [-a, a]) bars.push(cube(.14, TALL + .1, .14, x, TALL / 2 + .05, z)); for (const y of [.03, TALL + .08]) { for (const z of [-a, a]) bars.push(cube(2 * a, .13, .14, 0, y, z)); for (const x of [-a, a]) bars.push(cube(.14, .13, 2 * a, x, y, 0)); } mesh(J.concatGeos(bars), steel, tank);
  const mark = level(FUEL), lines = []; for (const z of [-a, a]) lines.push(cube(2 * a + .16, .055, .05, 0, mark, z + .09 * Math.sign(z))); for (const x of [-a, a]) lines.push(cube(.05, .055, 2 * a + .16, x + .09 * Math.sign(x), mark, 0)); mesh(J.concatGeos(lines), pale, tank);
  const amber = lin(css('--fun-fuel')), body = cube(W, 1, W, 0, .5, 0), n = body.attributes, tint = []; for (let i = 0; i < n.position.count; i++) { const v = n.normal.getY(i) > .5 ? 1 : (n.position.getY(i) > .5 ? .8 : .36) * (Math.abs(n.normal.getX(i)) > .5 ? .62 : 1); tint.push(v, v * .86, v * .6); } body.setAttribute('color', new T.Float32BufferAttribute(tint, 3));
  const fuel = mesh(body, new T.MeshBasicMaterial({ color: amber, vertexColors: true, toneMapped: false, transparent: true, opacity: .94 }), tank); fuel.name = 'fuel'; fuel.position.y = .05;
  const glass = mesh(cube(W + .06, TALL, W + .06, 0, TALL / 2 + .05, 0), std('#cfe4ff', 0, .06, { transparent: true, opacity: .1, depthWrite: false }), tank); glass.renderOrder = 3; flat(dark, 8, 8, tank, 0, .02);

  /* the air: streaks, and a soft glow as wide as the stream that goes out */
  const air = lin(css('--fun-fan')), streaks = new T.InstancedMesh(new T.OctahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: air.clone().lerp(lin('#ffffff'), .35), transparent: true, opacity: .75, depthWrite: false, toneMapped: false }), LANES * 9); streaks.frustumCulled = false; scene.add(streaks);
  const tube = new T.CylinderGeometry(1, 1, 1, 40, 8, true).rotateZ(-Math.PI / 2).translate(.5, 0, 0), k = []; for (let i = 0, p = tube.attributes.position; i < p.count; i++) { const v = soft(p.getX(i) / .2) * (1 - p.getX(i)) ** 1.2; k.push(v, v, v); } tube.setAttribute('color', new T.Float32BufferAttribute(k, 3));
  const wake = mesh(tube, new T.MeshBasicMaterial({ color: air, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, side: T.DoubleSide })); wake.name = 'wake';

  view.querySelectorAll('.t3d-tag').forEach(t => t.remove());
  const tag = (to, x, y, z) => { const el = D.createElement('span'); el.className = 't3d-tag'; el.setAttribute('aria-hidden', 'true'); view.append(el); return { el, to, p: new T.Vector3(x, y, z) }; };
  B = { eng, jet, fuel, streaks, wake, tags: { fan: tag(jet, -4.4, TIP + .62, -2.75), limit: tag(tank, -a + .75, mark + .36, a + .1), both: tag(tank, .1, .7, a), out: tag(scene, 0, 0, 0), kind: tag(jet, 0, -LOW - .5, 1.5) }, now: null, run: 0, m4: new T.Matrix4(), v3: new T.Vector3(), at: new T.Vector3(...along(MID, 3)) };
}
function place(c, v) { const { cam } = c, a = v.az * RAD, p = v.pol * RAD, r = V.fit(6.5, 3.8, cam.aspect, cam.fov) + 1.5, q = B.at;
  cam.position.set(q.x + r * Math.sin(p) * Math.sin(a), q.y + r * Math.cos(p), q.z + r * Math.sin(p) * Math.cos(a)); cam.lookAt(q); }
function frame(c, dt) {
  const calm = still(), want = { x: s.x, t: model(s.x, s.h).t }, k = calm || !B.now ? 1 : 1 - Math.exp(-dt / 110); let going = false;
  if (!B.now) B.now = { ...want }; for (const n in want) { const d = want[n] - B.now[n]; if (Math.abs(d) < .05 || k === 1) B.now[n] = want[n]; else { B.now[n] += d * k; going = true; } }
  const { x, t } = B.now, { d, w } = model(x, 1), z = d / 2 / TIP, y = LOW * z, sec = calm ? 0 : dt / 1000, fierce = (x - X.min) / (X.max - X.min), { m4 } = B; B.run += sec;
  B.jet.scale.setScalar(z); B.jet.position.y = y; B.eng.turn(B.run * 4 / Math.sqrt(z)); B.eng.burn(.15 + .5 * fierce);
  B.fuel.scale.y = level(t); 
  /* as much air goes out as comes in, so the faster stream is thinner */
  const rIn = d / 2 * .9, vOut = C.V0 + x, rOut = rIn * Math.sqrt(C.V0 / vOut), n = w / model(X.min, 1).w * LANES; let i = 0;
  const stream = (x0, x1, v, r, wide) => { const pace = v * PACE, gap = pace * .75, len = gap * .27; for (let j = 0; j < Math.min(LANES, n); j++) { const a = j * 2.39996, q = r * Math.sqrt((j + .5) / Math.max(n, 1)), full = Math.min(1, n - j); for (let g = (chance(j) * gap + B.run * pace) % gap; g < x1 - x0; g += gap) { const at = x0 + g, e = full * soft(g / (.25 * gap)) * soft((x1 - at) / 1.6), o = wide ? q + Math.max(0, 1.5 * z - q) * (1 - soft((at - 2 * z) / (4 * z))) : q; if (i < LANES * 9) B.streaks.setMatrixAt(i++, m4.makeScale(len * e + 1e-4, .022 * e + 1e-4, .022 * e + 1e-4).setPosition(at, y + o * Math.sin(a), o * Math.cos(a))); } } };
  stream(-5 * z - 2.6, -3.9 * z, C.V0, rIn); stream(.7 * z, 4.5 * z + 7, vOut, rOut, true); B.streaks.count = i; B.streaks.instanceMatrix.needsUpdate = true;
  B.wake.position.set(3 * z, y, 0); B.wake.scale.set(1.5 * z + 7, rOut, rOut); B.wake.material.opacity = .3 + .35 * fierce; B.tags.out.p.set(3.4 * z + 2.1, y + rOut + .45, 0);
  return going || !calm;
}
/* the names. One that would leave the view or touch another waits */
function drawn(c) {
  const w = c.view.clientWidth, h = c.view.clientHeight, g = B.tags, up = [], { d } = model(s.x, s.h);
  put(g.fan.el, d.toFixed(2) + ' m'); put(g.limit.el, `${FUEL} t`); put(g.both.el, 'for both engines'); put(g.out.el, `air ${s.x} m/s faster`); put(g.kind.el, s.x === X.min ? 'like ESN 011' : s.x === X.max ? 'fighter-class' : '');
  if (!$('.t3d-hold').hidden) up.push({ x: w - 26, y: 26, w: 44, h: 44 });
  for (const q of [g.fan, g.limit, g.both, g.out, g.kind]) { const e = q.el, txt = e.textContent; if (q.was !== txt) { q.was = txt; q.wide = e.offsetWidth; } const p = q.to.localToWorld(B.v3.copy(q.p)).project(c.cam), tw = q.wide, half = tw / 2, at = (p.x + 1) * w / 2, x = at > 0 && at < w ? Math.min(w - half - 4, Math.max(half + 4, at)) : at, y = (1 - p.y) * h / 2;
    const ok = !!txt && p.z < 1 && x > half + 2 && x < w - half - 2 && y > 9 && y < h - 9 && !up.some(o => Math.abs(o.x - x) < (o.w + tw) / 2 + 5 && Math.abs(o.y - y) < (o.h + 14) / 2 + 1);
    e.style.visibility = ok ? '' : 'hidden'; if (ok) up.push({ x, y, w: tw, h: 14 }); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
}

/* ---------- the panel ---------- */
function made(b) { box = b;
  const hold = D.createElement('button'); hold.type = 'button'; hold.className = 'ic t3d-hold'; hold.onclick = () => { held = !held; show(); }; $('.jv-view').append(hold);
  for (const k of ['x', 'h']) { const r = $('#t3d-l' + k); r.oninput = () => move({ [k]: +r.value }); r.onchange = () => { rest(s); show(); }; }
  $$('[data-by]').forEach(e => e.onclick = () => { const [k, c] = e.dataset.by; move({ [k]: s[k] + (c === '+' ? 1 : -1) * (k === 'x' ? X : H).step }, true); }); }
const when = () => { const l = root.__lesson; if (!l || !V.step()) return null; const k = formOf(l.B[l.idx()], P, !!root.JetFind && root.JetFind.told()); return k && `${k} ${l.idx()}`; };
V.start(() => { panel = V.panel({ id: 't3d', title: 'Try the trade', label: '', closeLabel: 'Close Try the trade', css: CSS, say: SAY, side: SIDE,
  button: () => 'Try the trade', when, home: () => HOME, build, place, frame, drawn, made, opened: show });
  /* the answer at step 10 changes only the question's box, which the button does not watch: so the route is written again, as it is */
  const ask = D.querySelector('.ask:not(#u-mirror)'); let was = when(); if (panel && ask) new MutationObserver(() => { const now = when(); if (now !== was) { was = now; D.body.dataset.route = D.body.dataset.route; } }).observe(ask, { childList: true, attributes: true, attributeFilter: ['hidden'] }); });
root.C4Trade3D = { ...PURE, scene: () => panel && panel.ctx() && panel.ctx().scene,   // for the tests: they measure what is drawn
  state: () => ({ ...(panel ? panel.state() : {}), s: { ...s, found: s.found.slice() }, held, said: box ? $('.t3d-say p').textContent : '', now: B && B.now && { ...B.now, run: B.run, streaks: B.streaks.count } }) };
})(typeof window !== 'undefined' ? window : globalThis);
