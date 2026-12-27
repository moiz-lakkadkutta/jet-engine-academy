/* f2 · a tank in 3D and a lever to push (window.F2Tank3D). A panel over the Watch (kit/fun/view3d.js), in three forms:
     slope   steps 5 to 7: push the lever; the tank's line falls as steeply as the flow dial says. No area yet: it is not taught yet.
     area    steps 11 and 13: the same, and the area under the flow fills in. It is the fuel that has gone.
     leak    steps 16 and 18: a leak starts at a hidden time in a hidden place, before the flow meter. The two graphs stop
             agreeing; the learner says when, then turns the tank and finds it.
   Never at a step that asks for a number or a formula (4, 10, 12, 14, 15, 17), so it gives nothing away there.
   The engine's numbers are calc.js's (window.F2): the fuel at the start, the take-off flow at the end of the lever, the cruise flow.
   Assumptions made here, and said on the panel: the flow follows the lever at once, the clock runs RATE times faster than life,
   and the leak's size is made up. Sizes in the scene are not to scale, except the level: it falls in step with the fuel left.
   Fuel is gold: in the tank, in its line and as the area. A flow is green-blue: its line, and the dashed line whose slope it is. The rules without a screen are pure functions, for test/tank3d.mjs. */
(function (root) {
'use strict';
const F = root.F2, A = F.A;

/* ---------- the rules ---------- */
const RATE = 120, END = 7200, MARK = 30, TOP = 3;        // seconds of flight in one second here; the length of the paper, s; a point on the curve every MARK s; the flow graph's top, kg/s (as on the lesson's own dial)
const LEAKS = [1.4, 1.9, 2.4], WHEN = [1080, 2880];       // kg/s, made up; the leak starts between these two times, s
const SPOTS = [['Behind the tank', 'behind the tank'], ['Behind the pump', 'behind the pump'], ['Behind the pipe', 'behind the pipe']];
const fresh = (W = 0) => ({ t: 0, m: A.FUEL, W, used: 0, lost: 0, dry: false, pts: [{ t: 0, m: A.FUEL, W }] });
const lever = x => x / 100 * F.Wto;                      // the lever, 0 to 100, to a flow
const outflow = (s, leak) => s.dry ? 0 : s.W + (leak && !leak.shut && s.t >= leak.at ? leak.rate : 0);   // what leaves the tank, kg/s: the size of its line's slope
const last = a => a[a.length - 1], point = s => { const p = last(s.pts), n = { t: s.t, m: s.m, W: s.W }; if (p.t === n.t) Object.assign(p, n); else s.pts.push(n); };
/* a new flow: the old one holds to this moment */
const setFlow = (s, W) => { if (s.dry || W === s.W) return s; if (s.t > last(s.pts).t) point(s); s.W = W; if (last(s.pts).t === s.t) last(s.pts).W = W; return s; };
/* on by dt seconds of flight: in pieces, so that the leak, the empty tank and the end of the paper fall on their own moments */
function run(s, dt, leak) {
  let left = Math.min(dt, END - s.t);
  while (left > 1e-9) {
    const out = outflow(s, leak), next = MARK - s.t % MARK; let h = Math.min(left, next < 1e-6 ? MARK : next);
    if (leak && !leak.shut && s.t < leak.at) h = Math.min(h, leak.at - s.t);
    if (out > 0) h = Math.min(h, s.m / out);
    s.t += h; s.used += s.W * h; s.lost += (out - s.W) * h * (s.dry ? 0 : 1); s.m = Math.max(0, s.m - out * h); left -= h;
    if (!s.dry && s.m < 1e-6) { s.m = 0; point(s); s.dry = true; s.W = 0; last(s.pts).W = 0; }
    else if (Math.abs(s.t / MARK - Math.round(s.t / MARK)) < 1e-6 || leak && s.t === leak.at) point(s);
  }
  return s;
}
const agree = (s, leak) => Math.abs(outflow(s, leak) - s.W) < 1e-9;
const deal = (rnd, was) => { let spot = Math.floor(rnd() * SPOTS.length); if (spot === was) spot = (spot + 1) % SPOTS.length; return { spot, rate: LEAKS[Math.floor(rnd() * LEAKS.length)], at: Math.round(WHEN[0] + rnd() * (WHEN[1] - WHEN[0])), shut: false }; };
/* the line through (t, m) with the slope of this moment, cut to the paper */
const tangent = (s, leak, back = 600, on = 1800) => { const r = outflow(s, leak), a = Math.max(0, s.t - back, r ? s.t - (A.FUEL - s.m) / r : 0), b = Math.min(END, s.t + on, r ? s.t + s.m / r : END); return [[a, s.m - r * (a - s.t)], [b, s.m - r * (b - s.t)]]; };
/* the panel's form at a step, by the step's picture */
const formOf = (p, P) => p && ([P.flip, P.chord, P.lens].includes(p) ? 'slope' : [P.rect, P.slices].includes(p) ? 'area' : [P.loop, P.end].includes(p) ? 'leak' : null) || null;
const PURE = { RATE, END, MARK, TOP, LEAKS, WHEN, SPOTS, fresh, lever, outflow, setFlow, run, agree, deal, tangent, formOf };
if (typeof document === 'undefined') { root.F2Tank3D = PURE; return; }

const D = document, V = root.JetView3D, f = root.LP.f, P = root.F2P, icon = V && V.icon;
if (!V || !root.Jet3D) return;
const HOME = { az: -14, pol: 74, zoom: 1 };
const css = (n, or) => { const c = getComputedStyle(D.body); for (const k of n) { const v = c.getPropertyValue(k).trim(); if (v) return v; } return or; };
const CSS = `
.t3d{--t-fuel:var(--fun-fuel,var(--fun-truck,#ffc02e));--t-flow:var(--fun-flow,#5fd6c0);--t-warn:var(--fun-warn,#ff8f73)}
.t3d .jv-view{cursor:grab}
.t3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.t3d-say{display:grid;align-items:center;min-height:62px;margin:0;padding:0 var(--sp-4);text-align:center;font-size:15px;line-height:1.35}.t3d-say p{margin:0}
.t3d-gs{display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-4);width:100%;max-width:760px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3)}
.t3d-g{min-width:0;font-size:14px;line-height:1.3}.t3d-g p{display:flex;justify-content:space-between;gap:var(--sp-1);margin:0;white-space:nowrap}
.t3d-g b{font:500 15px/1.3 var(--f-mono)}.t3d-g .t3d-foot{color:var(--ink);min-height:1.3em}.t3d-g .t3d-foot.rate{color:var(--t-flow)}.t3d-g .t3d-foot.amount{color:var(--t-fuel)}.t3d-g .t3d-foot.wrong{color:var(--t-warn);font-weight:600}
.t3d-g svg{display:block;width:100%;height:84px;overflow:visible}
.t3d-g text{font:14px var(--f-ui);fill:var(--ink-2)}.t3d-g .ax{stroke:var(--ink-2);stroke-width:1.5;fill:none}
.t3d-g .cv{fill:none;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}.t3d-g .tk{stroke:var(--t-fuel)}.t3d-g .fl{stroke:var(--t-flow)}
.t3d-g .tan{stroke:var(--t-flow);stroke-width:2;stroke-dasharray:6 4;fill:none}.t3d-g .ar{fill:var(--t-fuel);fill-opacity:.55;stroke:none}
.t3d-g circle{fill:var(--ink);stroke:var(--stage);stroke-width:2}
.t3d-low{width:100%;max-width:620px;margin:0 auto;box-sizing:border-box;padding:var(--sp-1) var(--sp-3) 0;display:grid;gap:var(--sp-1)}
.t3d-low label{display:flex;justify-content:space-between;font-weight:500}.t3d-low label b{font:500 16px var(--f-mono)}
.t3d-low input{width:100%;height:var(--ctl-h);margin:-8px 0 0;accent-color:var(--t-flow);cursor:pointer;touch-action:pan-y}
.t3d-row{display:flex;flex-wrap:nowrap;gap:6px}.t3d-row>button{flex:1 1 auto;padding:0 10px}.t3d-row>button.ic{flex:0 0 44px;padding:0}
.t3d-row button[aria-pressed=true]{border:2px solid var(--accent);font-weight:600}
.t3d-note{margin:0;padding:var(--sp-2) var(--sp-4) 0;text-align:center;font-size:14px;color:var(--ink-2)}
.t3d-go{width:100%}
@media (max-width:340px){.t3d-row{flex-wrap:wrap}.t3d-gs{grid-template-columns:1fr}}
@media (min-width:600px) and (min-height:700px){.t3d-g svg{height:130px}.t3d-say{font-size:16px;min-height:54px}}`;
const SAY = `<div class="t3d-say"><p role="status"></p></div>`;
const graph = (k, name) => `<div class="t3d-g" data-g="${k}"><p><span>${name}</span><b></b></p><svg aria-hidden="true"></svg><p class="t3d-foot"></p></div>`;
const SIDE = `<div class="t3d-gs">${graph('tank', 'Fuel left')}${graph('flow', 'Flow')}</div>
<div class="t3d-low"><div class="t3d-row t3d-hunt"><button type="button" class="go t3d-go"></button>${SPOTS.map((s, i) => `<button type="button" data-spot="${i}">${s[0].replace('Behind the', 'Behind')}</button>`).join('')}</div>
<div><label for="t3d-w"><span>Throttle lever</span><b class="t3d-w"></b></label><input id="t3d-w" type="range" min="0" max="100" step="5" value="0"></div>
<div class="t3d-row"><button type="button" data-w="off">Off</button><button type="button" data-w="cruise">Cruise</button><button type="button" data-w="takeoff">Take-off</button><button type="button" class="ic t3d-run"></button><button type="button" class="ic t3d-new" aria-label="Start again with a full tank">${icon('M4 5v5h5M4.6 10A8 8 0 1 1 4 13')}</button></div></div>
<p class="t3d-note"></p>`;

/* ---------- what is going on ---------- */
let box, form = 'slope', s = fresh(), leak = null, phase = 'play', going = false, told = '', aim = null, spun = 0, wet = 0, key = '';
const thumb = () => { $('#t3d-w').value = Math.round(s.W / F.Wto * 20) * 5; };   // the lever stands where the flow is
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)];
const kgs = v => `${f(v, 2)} kg/s`, minus = v => (v < .005 ? '' : '−') + kgs(v), kg = v => `${f(Math.round(v))} kg`;
const tell = t => { if (t !== told) { told = t; $('.t3d-say p').textContent = t; } };
const nowSay = () => { const w = s.W / F.Wto;
  if (s.dry) return 'The tank is dry, and the engine stops. Start again fills it up.';
  if (s.t >= END) return 'Two hours are up, and the paper is full. Start again with a full tank?';
  if (s.t === 0 && !going) return form === 'slope' ? 'Push the lever, and the engine drinks. What does the line of the tank do?' : 'Push the lever. Every second of flow adds a thin slice of colour.';
  if (form === 'slope') return w === 0 ? 'Lever off: no flow, so the line runs flat.' : w < .4 ? 'A small flow, a gentle slope. Now push harder.' : w < .8 ? 'More flow, and the line gets steeper.' : 'Full thirst! The line is as steep as it gets.';
  return w === 0 ? 'No flow, no new colour. What has gone stays gone.' : w < .4 ? 'A low flow adds a thin strip. Compare the two numbers under the graphs.' : 'A high flow, so the colour grows fast. The coloured area is the fuel that has gone.'; };

/* ---------- the two graphs ---------- */
const PAD = { l: 2, r: 6, t: 6, b: 18 };
let G2 = null;
function paper() { G2 = {}; for (const k of ['tank', 'flow']) { const g = $(`[data-g=${k}] svg`), w = g.clientWidth || 150, h = g.clientHeight || 84, top = k === 'tank' ? A.FUEL : TOP, x0 = PAD.l, y0 = h - PAD.b;
  const X = t => x0 + t / END * (w - PAD.l - PAD.r), Y = v => y0 - v / top * (y0 - PAD.t); G2[k] = { X, Y, w, h };
  g.setAttribute('viewBox', `0 0 ${w} ${h}`);
  g.innerHTML = `${k === 'flow' ? '<path class="ar"/>' : ''}<path class="ax" d="M${x0} ${PAD.t}V${y0}H${w - PAD.r}"/><text x="${x0}" y="${h - 3}">0</text><text x="${X(END / 2)}" y="${h - 3}" text-anchor="middle">1 h</text><text x="${w}" y="${h - 3}" text-anchor="end">2 h</text><path class="cv ${k === 'tank' ? 'tk' : 'fl'}"/>${k === 'tank' ? '<path class="tan"/>' : ''}<circle r="5"/>`;
  G2[k].cv = g.querySelector('.cv'); G2[k].ar = g.querySelector('.ar'); G2[k].tan = g.querySelector('.tan'); G2[k].dot = g.querySelector('circle'); } }
function draw() {
  if (!G2) paper(); const { tank, flow } = G2, n = v => v.toFixed(1), all = [...s.pts, { t: s.t, m: s.m, W: s.W }];
  tank.cv.setAttribute('d', all.map((p, i) => `${i ? 'L' : 'M'}${n(tank.X(p.t))} ${n(tank.Y(p.m))}`).join(''));
  const steps = all.map((p, i) => i ? `H${n(flow.X(p.t))}V${n(flow.Y(p.W))}` : `M${n(flow.X(0))} ${n(flow.Y(p.W))}`).join(''); flow.cv.setAttribute('d', steps);
  flow.ar.setAttribute('d', form === 'slope' || phase === 'watch' ? '' : `${steps}V${n(flow.Y(0))}H${n(flow.X(0))}Z`);
  const [a, b] = tangent(s, leak); tank.tan.setAttribute('d', `M${n(tank.X(a[0]))} ${n(tank.Y(a[1]))}L${n(tank.X(b[0]))} ${n(tank.Y(b[1]))}`);
  tank.dot.setAttribute('cx', n(tank.X(s.t))); tank.dot.setAttribute('cy', n(tank.Y(s.m))); flow.dot.setAttribute('cx', n(flow.X(s.t))); flow.dot.setAttribute('cy', n(flow.Y(s.W)));
}
/* the numbers. While the leak hides, the panel does not compare for you: the feet ask */
function words() {
  const out = outflow(s, leak), set = (q, t) => { const e = $(q); if (e.textContent !== t) e.textContent = t; }, foot = (a, b, ka = '', kb = ka) => { for (const [g, t, k] of [['tank', a, ka], ['flow', b, kb]]) { set(`[data-g=${g}] .t3d-foot`, t); $(`[data-g=${g}] .t3d-foot`).className = 't3d-foot ' + k; } };
  set('[data-g=tank] b', kg(s.m)); set('[data-g=flow] b', kgs(s.W)); set('.t3d-w', `${Math.round(100 * s.W / F.Wto)} %`);
  if (form === 'slope') foot(`slope ${minus(out)}`, 'same size, no minus', 'rate'); else if (form === 'area') foot(`gone ${kg(A.FUEL - s.m)}`, `area ${kg(s.used)}`, 'amount');
  else if (phase === 'ready' || phase === 'watch') foot('Does this line…', '…fit this one?'); else if (phase === 'where') foot(`slope ${minus(out)}`, `missing ${kgs(out - s.W)}`, 'rate', 'wrong'); else foot(`slope ${minus(out)}`, 'they agree again', 'rate');
  const r = $('#t3d-w'); r.setAttribute('aria-valuetext', `flow ${f(s.W, 2)} kilograms per second`);
  const w = s.dry ? '' : s.W === 0 ? 'off' : s.W === F.Wcr ? 'cruise' : s.W === F.Wto ? 'takeoff' : ''; $$('[data-w]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.w === w)));
}
function controls() {
  const hunt = form === 'leak', b = $('.t3d-run'), what = going ? 'Pause' : 'Run'; $('.t3d-hunt').hidden = !hunt; b.hidden = $('.t3d-new').hidden = hunt && phase !== 'watch' && phase !== 'found'; b.setAttribute('aria-label', what); b.innerHTML = icon(going ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z');
  $('.t3d-go').hidden = phase === 'where'; $$('[data-spot]').forEach(x => x.hidden = phase !== 'where');
  $('.t3d-go').textContent = { ready: 'Start the engine', watch: 'They don’t agree!', found: 'Hide a new leak' }[phase] || '';
  $('.t3d-note').textContent = `The clock runs ${RATE} times faster than life. The tank starts with ${kg(A.FUEL)}, as in the lesson.${hunt ? ' The leak is made up.' : ''} The engine is drawn small.`;
}
const all = () => { controls(); words(); draw(); panel && panel.ask(); };
function go(on) { going = on && !s.dry && s.t < END; if (form !== 'leak') tell(nowSay()); all(); }
function flowTo(W, from) { if (s.dry || s.t >= END) { if (form !== 'leak') again(); else { thumb(); return; } }
  const first = s.t === 0 && !going && form !== 'leak' && W > 0; setFlow(s, W); if (from !== 'lever') thumb(); if (first && !V.RM()) going = true; if (form !== 'leak') tell(nowSay()); all(); }
function again() { s = fresh(form === 'leak' ? F.Wcr : 0); going = false; aim = null; thumb(); if (form === 'leak') ready(); else { leak = null; phase = 'play'; tell(nowSay()); } all(); }

/* ---------- the hidden leak ---------- */
let rnd = Math.random;
function ready() { leak = deal(rnd, leak ? leak.spot : -1); phase = 'ready'; tell('A leak will start somewhere, some time. Your two graphs will know first. Ready?'); }
const leaking = () => !!leak && !leak.shut && s.t >= leak.at;
function press() {
  if (phase === 'ready') { phase = 'watch'; tell('Tap the button when the two graphs stop telling the same story.'); go(true); return; }
  if (phase === 'found') { again(); if (panel) panel.look(HOME); return; }
  if (!leaking()) { tell(`Not yet: the tank loses ${kgs(outflow(s, leak))}, and the meter counts ${kgs(s.W)}. Same story. Keep watching.`); if (!going) go(true); return; }
  phase = 'where'; going = false; tell(s.dry ? 'Yes! The tank ran dry, and the meter never saw why. Turn the tank: where did the fuel get out?' : `Yes! The tank loses ${kgs(outflow(s, leak))}, but the meter counts only ${kgs(s.W)}. Turn the tank: where does the rest get out?`); all();
}
function lookAt(i) { if (panel) { aim = i; panel.look({ az: [-160, 178, 160][i], pol: 72, zoom: 1.7 }); } if (i === leak.spot) found(); else tell(`Dry ${SPOTS[i][1]}. Try the next place.`); }
function found() { const r = leak.rate; phase = 'found'; leak.shut = true; wet = 1; tell(`Found it, ${SPOTS[leak.spot][1]}! ${kgs(r)} got out before the meter could count it. Valve shut: the graphs agree again.`); going = !s.dry && s.t < END && !V.RM(); all(); if (box.contains(D.activeElement) && D.activeElement.matches('[data-spot]') || D.activeElement === D.body) $('.t3d-go').focus({ preventScroll: true }); }

/* ---------- the scene ---------- */
const TK = { x: -1.3, y: .82, w: 1.9, h: 1.15, d: 1.0 }, PIPE = .3, PUMP = .3, METER = 1.05, ENG = 2.05, BEADS = 26, DROPS = 36;
const HOLE = [[-1.55, .42, -.55, -1], [PUMP, PIPE, -.27, -1], [.7, PIPE, -.11, -1]];
let B = null;
function build(c) {
  const { T, J, scene, view } = c, lib = J.materials(), M = k => { const m = lib.make(k, k, 'f2'); m.userData = {}; return m; }, fuelC = new T.Color(css(['--fun-fuel', '--fun-truck'], '#ffc02e')).convertSRGBToLinear();
  const add = (g, m, x = 0, y = 0, z = 0, to = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; }, boxG = (w, h, d) => new T.BoxGeometry(w, h, d), tube = (r, l, axis, n = 32) => { const g = new T.CylinderGeometry(r, r, l, n); if (axis === 'x') g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2); return g; };
  const sun = new T.DirectionalLight(0xfff4e6, .9); sun.position.set(-4, 7, 6); const rim = new T.DirectionalLight(0xa9c8ff, .7); rim.position.set(5, 4, -7); scene.add(sun, rim, new T.HemisphereLight(0xcfd8e6, 0x1a1410, .45));
  const metal = M('ti'), dark = M('fadec'), pale = M('paint'), glass = new T.MeshStandardMaterial({ color: 0xbfd6f2, metalness: 0, roughness: .08, transparent: true, opacity: .16, depthWrite: false });
  const fuel = new T.MeshStandardMaterial({ color: fuelC, metalness: 0, roughness: .4, envMapIntensity: .25, emissive: fuelC, emissiveIntensity: .12 });
  /* the floor and the stand */
  add(new T.CylinderGeometry(3.1, 3.1, .06, 80), new T.MeshStandardMaterial({ color: new T.Color('#1b2b45').convertSRGBToLinear(), roughness: 1, envMapIntensity: .5 }), .3, -.09, 0); add(boxG(TK.w + .1, .2, TK.d + .1), dark, TK.x, .05, 0);
  /* the tank: metal behind, at the sides, above and below; a window in front, with marks at every quarter */
  const { x, y, w, h, d } = TK, e = .05; add(boxG(w, h, e), metal, x, y, -d / 2); for (const k of [-1, 1]) add(boxG(e, h, d), metal, x + k * w / 2, y, 0); for (const k of [-1, 1]) add(boxG(w + e, e, d + e), metal, x, y + k * h / 2, 0);
  for (const k of [-1, 1]) { add(boxG(.09, h, .05), metal, x + k * (w / 2 - .03), y, d / 2); add(boxG(w, .07, .05), metal, x, y + k * (h / 2 - .02), d / 2); }
  add(tube(.12, .09), M('steel'), x - .5, y + h / 2 + .06, 0);
  const full = h - .1, foot = y - h / 2 + .04, body = add(boxG(w - .08, 1, d - .1).translate(0, .5, 0), fuel, x, foot, -.01), skin = add(boxG(w - .08, .02, d - .1), new T.MeshStandardMaterial({ color: fuelC.clone().lerp(new T.Color(1, 1, 1), .25), roughness: .3, envMapIntensity: .4 }), x, foot, -.01);
  const win = add(boxG(w - .1, h - .08, .02), glass, x, y, d / 2 - .01); win.renderOrder = 3;
  for (let i = 1; i < 4; i++) add(boxG(i === 2 ? .3 : .18, .018, .012), pale, x + w / 2 - .22 - (i === 2 ? .06 : 0), foot + full * i / 4, d / 2 + .012);
  /* the pipe: glass, with the fuel running through it, then the pump, the meter and the engine */
  const x0 = x + w / 2, x1 = ENG - .1; const pipe = add(tube(.085, x1 - x0, 'x'), glass, (x0 + x1) / 2, PIPE, 0); pipe.renderOrder = 3; for (const p of [x0 + .05, .7, METER - .28, METER + .28, x1 - .02]) add(tube(.125, .07, 'x'), M('steel'), p, PIPE, 0);
  add(tube(.24, .34, 'x'), dark, PUMP, PIPE, 0); add(tube(.17, .46, 'x'), M('steel'), PUMP, PIPE, 0); add(boxG(.3, .25, .3), dark, PUMP, .1, 0); add(tube(.1, .22), pale, PUMP, PIPE + .3, 0);
  const beads = new T.InstancedMesh(new T.SphereGeometry(.055, 12, 8), fuel, BEADS); scene.add(beads);
  add(tube(.14, .3, 'x'), M('steel'), METER, PIPE, 0); add(tube(.05, .3), M('steel'), METER, PIPE + .2, 0); add(tube(.4, .12, 'z', 48), dark, METER, PIPE + .62, 0);
  const face = J.canvasTex(256, 256, (g, W) => { const at = v => (-120 + 240 * v / TOP - 90) * Math.PI / 180; g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, W, W); g.strokeStyle = g.fillStyle = '#14233b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 40px sans-serif';
    for (let i = 0; i <= 15; i++) { const a = at(i / 5), big = i % 5 === 0, r = big ? 88 : 98; g.lineWidth = big ? 8 : 4; g.beginPath(); g.moveTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); g.lineTo(128 + 112 * Math.cos(a), 128 + 112 * Math.sin(a)); g.stroke(); if (big) g.fillText(String(i / 5), 128 + 64 * Math.cos(a), 128 + 64 * Math.sin(a)); } g.font = '500 28px sans-serif'; g.fillText('kg/s', 128, 200); }, true);
  add(new T.CircleGeometry(.36, 48), new T.MeshBasicMaterial({ map: face, toneMapped: false }), METER, PIPE + .62, .065);
  const needle = new T.Group(); needle.position.set(METER, PIPE + .62, .08); scene.add(needle); add(boxG(.03, .3, .012), new T.MeshBasicMaterial({ color: new T.Color('#c4320a').convertSRGBToLinear(), toneMapped: false }), 0, .11, 0, needle); add(tube(.035, .02, 'z', 20), dark, 0, 0, .005, needle);
  /* the engine, small: air goes in at the left, the hot jet comes out at the right */
  const eng = new T.Group(); eng.position.set(ENG, PIPE + .5, 0); scene.add(eng); const lathe = (pts, m) => { const g = new T.LatheGeometry(pts.map(([a, r]) => new T.Vector2(r, a)), 56); g.rotateZ(-Math.PI / 2); m = m.clone(); m.side = T.DoubleSide; return add(g, m, 0, 0, 0, eng); };
  lathe([[-.42, .36], [-.47, .39], [-.45, .43], [-.3, .47], [.1, .46], [.42, .33], [.42, .3], [.1, .4], [-.3, .4], [-.42, .36]], pale); lathe([[.2, .27], [.45, .22], [.6, .16], [.58, .13], [.2, .2]], M('nickel')); add(boxG(.16, .5, .16), dark, 0, -.52, 0, eng); lathe([[.45, .1], [.72, 0]], dark);
  const fan = new T.Group(); fan.position.x = -.3; eng.add(fan); const blade = boxG(.03, .27, .1); for (let i = 0; i < 14; i++) { const p = new T.Group(); p.rotation.x = i / 14 * Math.PI * 2; const b = add(blade, M('alu'), 0, .24, 0, p); b.rotation.y = .7; fan.add(p); } const nose = new T.Mesh(new T.ConeGeometry(.11, .2, 28), dark); nose.rotation.z = Math.PI / 2; nose.position.x = -.08; fan.add(nose);
  const jet = add(new T.ConeGeometry(.13, 1, 28, 1, true).rotateZ(-Math.PI / 2).translate(.5, 0, 0), new T.MeshBasicMaterial({ color: new T.Color('#ff9a4a').convertSRGBToLinear(), transparent: true, opacity: .75, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, side: T.DoubleSide }), .56, 0, 0, eng);
  /* the leak: drops in an arc, and the wet floor under them */
  const drops = new T.InstancedMesh(new T.SphereGeometry(.036, 10, 8), fuel, DROPS), pool = add(new T.CylinderGeometry(.36, .36, .012, 40), fuel, 0, -.05, 0), hit = add(new T.SphereGeometry(.34, 12, 8), new T.MeshBasicMaterial({ visible: false })); drops.frustumCulled = beads.frustumCulled = false; scene.add(drops);
  view.querySelectorAll('.t3d-tag').forEach(t => t.remove());
  const tags = [['tank', x, y + h / 2 + .3], ['pump', PUMP, -.2], ['flow meter', METER, PIPE + 1.2], ['engine', ENG + .1, -.12]].map(([t, a, b]) => { const el = D.createElement('span'); el.className = 't3d-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { el, p: new T.Vector3(a, b, 0) }; });
  B = { T, body, skin, full, foot, beads, needle, fan, jet, drops, pool, hit, tags, x0, x1, run: 0, m4: new T.Matrix4(), v3: new T.Vector3(), at: new T.Vector3(.3, .72, 0), to: new T.Vector3() };
}
/* the camera: the whole row fits from every side; when you look behind a part, it moves there */
function place(c, v) { const { cam } = c, a = v.az * Math.PI / 180, p = v.pol * Math.PI / 180, q = aim == null ? [.3, .72, 0] : [HOLE[aim][0], HOLE[aim][1] + .2, HOLE[aim][2]]; B.at.set(...q);
  const r = V.fit(2.72, 1.12, cam.aspect, cam.fov) + .7; cam.position.set(q[0] + r * Math.sin(p) * Math.sin(a), q[1] + r * Math.cos(p), q[2] + r * Math.sin(p) * Math.cos(a)); cam.lookAt(B.at); }
const skip = sec => { run(s, sec, leak); };
function frame(c, dt) {
  const calm = V.RM(); if (going) { skip(dt / 1000 * RATE); if (s.dry || s.t >= END) { going = false; controls(); if (form !== 'leak') tell(nowSay()); else if (phase === 'watch') tell('The paper is full, or the tank is dry. Look back: where does the tank’s line bend? Then tap the button.'); } words(); draw(); }
  const k = s.m / A.FUEL, W = going ? s.W : 0, { m4, v3 } = B; B.body.visible = k > .002; B.body.scale.y = Math.max(.002, k * B.full); B.skin.position.y = B.foot + k * B.full; B.skin.visible = k > .002;
  B.needle.rotation.z = (120 - 240 * s.W / TOP) * Math.PI / 180; B.jet.visible = s.W > 0; B.jet.scale.set(.15 + .75 * s.W / F.Wto, .7 + .4 * s.W / F.Wto, .7 + .4 * s.W / F.Wto);
  if (!calm) { spun += W / F.Wto * dt / 1000; B.fan.rotation.x = -spun * 14; }
  const L = B.x1 - B.x0; for (let i = 0; i < BEADS; i++) B.beads.setMatrixAt(i, m4.makeTranslation(B.x0 + (i / BEADS * L + spun * 1.6) % L, PIPE, 0)); B.beads.visible = k > .002; B.beads.instanceMatrix.needsUpdate = true;
  const on = leaking() && !s.dry, spill = leaking() || wet > 0 && phase === 'found'; B.drops.visible = on; B.pool.visible = spill && phase !== 'watch';   /* from the front the wet floor would tell before the graphs do */
  if (spill) { const [x, y, z, dir] = HOLE[leak.spot]; B.pool.position.set(x, -.05, z + dir * .42); B.hit.position.set(x, y - .1, z + dir * .2);
    if (on) { if (!calm) B.run += dt / 1000; const fall = Math.sqrt(2 * (y + .05) / 2.2); for (let i = 0; i < DROPS; i++) { const u = (i / DROPS * fall + B.run * .8) % fall; B.drops.setMatrixAt(i, m4.makeTranslation(x + Math.sin(i * 7.3) * .09 * u, y - 1.1 * u * u, z + dir * (.42 / fall) * u)); } B.drops.instanceMatrix.needsUpdate = true; } }
  return going || on && !calm;
}
/* the parts' names, where they are on the screen; a name that would touch the one before it, or leave the view, waits */
function drawn(c) { const w = c.view.clientWidth, h = c.view.clientHeight, put = []; for (const t of B.tags) { const p = B.v3.copy(t.p).project(c.cam), tw = t.wide || (t.wide = t.el.offsetWidth), x = (p.x + 1) * w / 2, y = Math.max(10, (1 - p.y) * h / 2), ok = aim == null && !(t.el.textContent === 'pump' && leak && leak.spot === 1 && Math.abs(panel.view().az) > 90) && p.z < 1 && x > tw / 2 + 2 && x < w - tw / 2 - 2 && y < h - 8 && !put.some(q => Math.abs(q.x - x) < (q.w + tw) / 2 + 6 && Math.abs(q.y - y) < 18);
  t.el.style.visibility = ok ? '' : 'hidden'; if (ok) put.push({ x, y, w: tw }); t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }
function tap(c, ray) { if (form !== 'leak' || !leaking() || phase === 'found') return; const h = ray.intersectObject(B.hit)[0]; if (!h) return;
  const wall = ray.intersectObjects(c.scene.children, true).find(o => ![B.hit, B.drops, B.pool, B.beads].includes(o.object) && !o.object.material.transparent); if (wall && wall.distance < h.distance) return; found(); }

/* ---------- the panel ---------- */
const TITLE = { slope: 'Push the lever, watch the line', area: 'Fill the area', leak: 'Catch the hidden leak' };
let panel = null;
function made(b) { box = b;
  $('#t3d-w').oninput = e => flowTo(lever(+e.target.value), 'lever'); $$('[data-w]').forEach(x => x.onclick = () => flowTo({ off: 0, cruise: F.Wcr, takeoff: F.Wto }[x.dataset.w]));
  $('.t3d-run').onclick = () => { if (s.dry || s.t >= END) again(); else go(!going); }; $('.t3d-new').onclick = () => { again(); };
  $('.t3d-go').onclick = press; $$('[data-spot]').forEach(x => x.onclick = () => lookAt(+x.dataset.spot));
  new ResizeObserver(() => { if (box.hidden) return; paper(); draw(); }).observe($('.t3d-gs')); }
function opened(k) { if (k !== key) { key = k; form = k.split(' ')[0]; leak = null; told = ''; $('h2').textContent = TITLE[form]; again(); } else all(); }
V.start(() => { panel = V.panel({ id: 't3d', title: TITLE.slope, label: '3D fuel tank with its pump, flow meter and engine.', closeLabel: 'Close the tank', css: CSS, say: SAY, side: SIDE,
  button: k => k.startsWith('leak') ? 'Find the leak' : 'Try the tank', when: () => { const k = formOf(V.step(), P); return k && `${k} ${root.__lesson.idx()}`; }, home: () => HOME, reset: () => { aim = null; }, build, place, frame, drawn, tap, made, opened, closed: () => { going = false; } }); });
root.F2Tank3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(), seed: r => { rnd = r; }, skip: sec => { if (going) skip(sec); panel.ask(); },   /* for the tests: chance, and the clock */
  state: () => ({ ...(panel ? panel.state() : {}), form, phase, going, s: { ...s, pts: s.pts.slice() }, leak: leak && { ...leak }, aim, said: told, wet: !!B && B.pool.visible }) };
})(typeof window !== 'undefined' ? window : globalThis);
