/* t3 · a glass box of air with a lid, in 3D (window.T3Box3D). A panel over the Watch (kit/fun/view3d.js), in three forms:
     sealed    step 6: no air gets in or out. Heat it, cool it, press on the lid: the dots stay the same, the room they take changes.
     open      step 10: always one cubic metre, open to the air around it. Colder or hotter, higher or lower pressure: how much air is inside?
     lid       step 11, only once its question is answered (JetFind.told()): one kilogram, one degree. Lock the lid or let it slide, and see the bill.
   Never at a question: no density before step 7 and no cruise air before step 8 has asked for it.
   Every number comes from calc.js (window.T3) by pV = mRT. The rules are pure functions, for test/box3d.mjs. */
(function (root) {
'use strict';
const A = root.T3, R = A.R, T0 = A.A.TSL, P0 = A.A.PSL / 1000, M0 = A.rho0;

/* ---------- the rules ---------- */
const HOTDAY = 48 + A.K0;                               // K: Phoenix, 20 June 2017, 119 °F (National Weather Service)
const LIM = { sealed: { T: [220, 400], p: [75, 200] }, open: { T: [210, 330], p: [20, 110] } };
const FULL = 64, MOST = 100, UP = 30, WARM = 8;         // dots in one cubic metre on the runway; the most ever needed; the lid's rise is drawn this many times too large; degrees until the box is full
const clamp = (v, [a, b]) => Math.min(b, Math.max(a, v));
const roomOf = (T, p) => M0 * R * T / (p * 1000);       // m³ that the sealed air takes
const massIn = (T, p) => p * 1000 / (R * T);            // kg in one cubic metre
const start = () => ({ T: T0, p: P0, free: false, up: 0, tried: { locked: false, sliding: false } });
const look = (form, s) => form === 'sealed' ? { h: roomOf(s.T, s.p), n: FULL } : form === 'open' ? { h: 1, n: Math.round(FULL * massIn(s.T, s.p) / M0) } : { h: .8 * (1 + s.up * UP / T0), n: FULL };
const bill = free => ({ air: A.cv, lid: free ? A.cp - A.cv : 0 });    // J for one kilogram and one degree
const warm = s => { if (s.T - T0 > WARM - .5) return false; s.T += 1; if (s.free) s.up += 1; s.tried[s.free ? 'sliding' : 'locked'] = true; return true; };
const PLACES = { sealed: { ground: [T0, P0], cabin: [T0, A.pcab], sun: [T0 + 40, P0] }, open: { runway: [T0, P0], phoenix: [HOTDAY, P0], cruise: [A.Tc, A.pc] } };
const formOf = (p, P, told) => p && (p === P.sealed ? 'sealed' : p === P.effects ? 'open' : p === P.lid ? (told ? 'lid' : null) : null) || null;
const PURE = { HOTDAY, LIM, FULL, MOST, UP, WARM, roomOf, massIn, start, look, bill, warm, PLACES, formOf };
if (typeof document === 'undefined') { root.T3Box3D = PURE; return; }

const D = document, V = root.JetView3D, P = root.T3P, f = root.LP.f, icon = V && V.icon;
if (!V || !root.Jet3D || !root.JetTemp) return;
const HOME = { az: -28, pol: 74, zoom: 1 }, told = () => !!(root.JetFind && root.JetFind.told());
const CSS = `
.b3d{--b-air:var(--fun-go,#ffb443);--b-lid:var(--fun-plan,#8fbcf0)}
.b3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.b3d-say{display:grid;align-items:center;min-height:62px;margin:0;padding:0 var(--sp-4);text-align:center;font-size:15px;line-height:1.35}.b3d-say p{margin:0 auto;max-width:36em}
.b3d-box{width:100%;max-width:560px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-4)}
.b3d-read{display:flex;justify-content:space-between;gap:var(--sp-3);font-size:14px;line-height:1.3}.b3d-read p{margin:0;white-space:nowrap}
.b3d-read span{display:block;color:var(--ink-2)}.b3d-read b{font:500 20px/1.25 var(--f-mono);font-variant-numeric:tabular-nums}
.b3d-sum{margin:2px 0 0;font-size:14px;line-height:20px;color:var(--ink)}
.b3d-low{display:grid;gap:var(--sp-1);padding-top:var(--sp-1)}
.b3d-low label{display:flex;justify-content:space-between;font-weight:500;line-height:20px}.b3d-low label b{font:500 15px/20px var(--f-mono)}
.b3d-low input{display:block;width:100%;height:var(--ctl-h);margin:-8px 0 -8px;position:relative;accent-color:var(--b-air);cursor:pointer;touch-action:pan-y}
.b3d-low div+div>input{margin-bottom:-4px}.b3d-row{display:flex;gap:6px}.b3d-row button{flex:1 1 auto;padding:0 9px;white-space:nowrap}.b3d-row button[aria-pressed=true]{background:var(--stage-raise);border:2px solid var(--b-air)}
.b3d-bill{display:grid;grid-template-columns:auto 1fr auto;gap:4px var(--sp-3);align-items:center;font-size:14px;line-height:20px}
.b3d-bill div{display:flex;height:16px;gap:2px}.b3d-bill i{display:block;height:100%;border-radius:2px}.b3d-bill i:first-child{background:var(--b-air)}
.b3d-bill i+i{background:repeating-linear-gradient(115deg,var(--b-lid) 0 4px,transparent 4px 7px);box-shadow:inset 0 0 0 1px var(--b-lid)}.b3d-bill b{font:500 15px/20px var(--f-mono)}
.b3d-key{display:flex;flex-wrap:wrap;gap:0 var(--sp-4);margin:2px 0 0;font-size:14px;line-height:20px;color:var(--ink-2)}
.b3d-key i{display:inline-block;width:14px;height:12px;margin-right:6px;border-radius:2px;background:var(--b-air);vertical-align:-1px}.b3d-key span+span i{background:repeating-linear-gradient(115deg,var(--b-lid) 0 4px,transparent 4px 7px);box-shadow:inset 0 0 0 1px var(--b-lid)}
.b3d-note{margin:0 auto;max-width:560px;padding:var(--sp-2) var(--sp-4) 0;text-align:center;font-size:14px;color:var(--ink-2)}
@media (max-width:599.98px) and (min-height:600px){.b3d .jv-view{flex-basis:clamp(170px,calc(100dvh - 398px),440px)}}
@media (min-width:600px) and (min-height:600px){.b3d .jv-view{flex-basis:230px}}
@media (max-width:350px){.b3d-row,.b3d-read{flex-wrap:wrap;row-gap:4px}}
@media (min-width:600px) and (min-height:700px){.b3d-say{font-size:16px;min-height:54px}.b3d-read b{font-size:24px}}`;
const SAY = '<div class="b3d-say"><p role="status"></p></div>';
const row = (form, bs) => `<div class="b3d-row" data-for="${form}">${bs.map(([k, t]) => `<button type="button" data-p="${k}">${t}</button>`).join('')}</div>`;
const SIDE = `<div class="b3d-box" data-for="sealed open"><div class="b3d-read"><p><span>Air inside</span><b class="b3d-m"></b> kg</p><p><span>Room it takes</span><b class="b3d-v"></b> m³</p></div><p class="b3d-sum"></p></div>
<div class="b3d-box b3d-low" data-for="sealed open"><div><label for="b3d-T"><span>Temperature</span><b></b></label><input id="b3d-T" type="range" step="1"></div><div><label for="b3d-P"><span>Pressure</span><b></b></label><input id="b3d-P" type="range" step="1"></div>
${row('sealed', [['ground', 'Ground'], ['cabin', 'High cabin'], ['sun', '40 degrees hotter']])}${row('open', [['runway', 'Runway'], ['phoenix', 'Phoenix heat'], ['cruise', 'Cruise']])}</div>
<div class="b3d-box" data-for="lid"><div class="b3d-bill" role="img">${[['locked', 'locked'], ['sliding', 'sliding']].map(([k, t]) => `<span>${t}</span><div data-b="${k}"><i></i><i></i></div><b data-j="${k}"></b>`).join('')}</div><p class="b3d-key"><span><i></i>warms the air</span><span><i></i>pushes the lid</span></p></div>
<div class="b3d-box b3d-low" data-for="lid"><div class="b3d-row"><button type="button" class="go" data-w="warm">Warm it 1 degree</button><button type="button" data-w="free"></button><button type="button" data-w="new" aria-label="New air" style="flex:0 0 44px;padding:0">${icon('M4 5v5h5M4.6 10A8 8 0 1 1 4 13')}</button></div></div>
<p class="b3d-note"></p>`;

/* ---------- what is going on ---------- */
let box, panel = null, form = 'sealed', s = start(), key = '', said = '', place_ = '', now = null, stir = 0, ph = 0;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)];
const tell = t => { if (t !== said) { said = t; $('.b3d-say p').textContent = t; } };
const text = (e, t) => { if (e.textContent !== t) e.textContent = t; };
/* one line, true for the air as it is now */
function line() {
  const hot = s.T - T0, dp = s.p - P0, near = Math.abs(hot) < .6 && Math.abs(dp) < .6;
  if (form === 'sealed') {
    const v = roomOf(s.T, s.p); if (near) return 'One cubic metre of air, sealed in. Heat it, or press on it. What happens to the dots?';
    const why = [Math.abs(hot) >= .6 ? hot > 0 ? 'hotter' : 'colder' : '', Math.abs(dp) >= .6 ? dp > 0 ? 'pressed harder' : 'pressed less' : ''].filter(Boolean).join(' and ');
    return `${why[0].toUpperCase() + why.slice(1)}. ${Math.abs(v - 1) < .005 && Math.abs(hot) >= .6 && Math.abs(dp) >= .6 ? 'The two cancel: the same room as before.' : `The same air takes ${Math.abs(v - 1) < .005 ? 'a tiny bit ' : ''}${v > 1 ? 'more' : 'less'} room.`} Not one dot got in or out.`;
  }
  if (form === 'open') {
    const q = massIn(s.T, s.p) / M0;
    if (place_ === 'runway') return `One cubic metre on the runway, on a standard day: ${f(M0, 3)} kg of air. Now take the box somewhere else.`;
    if (place_ === 'phoenix') return `As hot as Phoenix that day. The box is the same, but it holds ${f(100 * (1 - q))} % less air. Wings and engines get less, too.`;
    if (place_ === 'cruise') return `Where ESN 011 cruises: only ${f(massIn(s.T, s.p), 3)} kg. The cold packs the air. The low pressure spreads it far more.`;
    return q > 1.005 ? 'More air has come in: it is packed more tightly here.' : q < .995 ? 'Some of the air has left: it is spread out more here.' : 'As much air as on the runway.';
  }
  const t = s.tried, n = Math.round(s.T - T0); if (!n && !t.locked && !t.sliding) return `One kilogram of air, and the lid ${s.free ? 'can slide' : 'is locked'}. Warm it by one degree, and look at the bill.`;
  if (s.T - T0 > WARM - .5) return 'Warm enough. Take new air to go on.';
  if (!n) return s.free ? 'New air, and the lid can slide. Warm it.' : 'New air, and the lid is locked. Warm it.';
  if (s.free) return 'The air got one degree warmer, and it pushed the lid up. The push is on the bill, too.';
  return t.sliding ? 'Locked: the lid stays put, so all the heat stays in the air. The smaller bill.' : 'All the heat went into the air. Now let the lid slide: you get new air to warm.';
}
function words() {
  $$('[data-for]').forEach(e => { e.hidden = !e.dataset.for.split(' ').includes(form); });
  if (form === 'lid') {
    const top = A.cp, J = k => { const b = bill(k === 'sliding'); return b.air + b.lid; };
    for (const k of ['locked', 'sliding']) { const on = s.tried[k], b = bill(k === 'sliding'), [x, y] = $$(`[data-b=${k}] i`); x.style.width = on ? `${100 * b.air / top}%` : '0'; y.style.width = on ? `calc(${100 * b.lid / top}% - 2px)` : '0'; y.hidden = !on || !b.lid; text($(`[data-j=${k}]`), on ? `${f(J(k), k === 'sliding' ? 1 : 2)} J` : 'not tried'); }
    $('.b3d-bill').setAttribute('aria-label', 'The bill for one degree. ' + ['locked', 'sliding'].map(k => `${k === 'locked' ? 'Locked lid' : 'Sliding lid'}: ${s.tried[k] ? `${f(J(k), k === 'sliding' ? 1 : 2)} joules${k === 'sliding' ? `, of which ${f(A.cp - A.cv, 2)} push the lid` : ', all for the air'}` : 'not tried yet'}.`).join(' '));
    text($('[data-w=free]'), s.free ? 'Lock the lid' : 'Let the lid slide');
  } else {
    const v = form === 'sealed' ? roomOf(s.T, s.p) : 1, m = form === 'sealed' ? M0 : massIn(s.T, s.p);
    text($('.b3d-m'), f(m, 3)); text($('.b3d-v'), f(v, 2));
    text($('.b3d-sum'), form === 'sealed' ? `p × V ÷ T = ${f(s.p * v / s.T, 3)}, whatever you do (kPa, m³, K)` : `T gives × ${f(T0 / s.T, 2)}, p gives × ${f(s.p / P0, 3)}: together × ${f(m / M0, 2)}`);
    for (const [q, k, u, d] of [['#b3d-T', 'T', 'K', 0], ['#b3d-P', 'p', 'kPa', 0]]) { const e = $(q), [a, b] = LIM[form][k]; e.min = a; e.max = b; e.value = s[k]; const t = k === 'T' ? `${f(s.T, d)} K = ${f(Math.round(s.T - A.K0)).replace('-', '−')} °C` : `${f(s.p, d)} kPa`; text(e.parentElement.querySelector('b'), t); e.setAttribute('aria-valuetext', t.replace('−', 'minus ')); }
    $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === place_)));
  }
}
const all = () => { tell(line()); words(); stir = 3; if (panel) panel.ask(); };
const go = k => { [s.T, s.p] = PLACES[form][k]; place_ = k; all(); };
/* near a place it is that place, exactly */
const slide = (k, v) => { s[k] = clamp(+v, LIM[form][k]); place_ = ''; for (const [n, [T, p]] of Object.entries(PLACES[form])) if (Math.abs(T - s.T) < .6 && Math.abs(p - s.p) < .6) { place_ = n; s.T = T; s.p = p; } all(); };
const again = keep => { const t = keep ? { ...s.tried } : null, fr = keep && s.free; s = start(); if (keep) { s.tried = t; s.free = fr; } place_ = form === 'open' ? 'runway' : form === 'sealed' ? 'ground' : ''; said = ''; all(); };

/* ---------- the scene ---------- */
const W2 = .85, GL = 1.7;                               // half the box's width; the height of one cubic metre: the box is a cube then
let B = null;
const tri = v => Math.abs((v % 2 + 2) % 2 - 1);
function build(c) {
  const { T, J, scene, view } = c, C = h => new T.Color(h).convertSRGBToLinear();
  const add = (g, m, x = 0, y = 0, z = 0, to = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; }, std = (col, metalness, roughness) => new T.MeshStandardMaterial({ color: C(col), metalness, roughness });
  const sun = new T.DirectionalLight(0xfff0dc, .9); sun.position.set(-3, 7, 6); const rim = new T.DirectionalLight(0x9cc2ff, .9); rim.position.set(4, 4, -7); scene.add(sun, rim, new T.HemisphereLight(0xcfd8e6, 0x1a1410, .45));
  const soft = J.canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  add(new T.CylinderGeometry(2.1, 2.1, .1, 96), new T.MeshStandardMaterial({ color: C('#101f3a'), roughness: 1, envMapIntensity: .25 }), 0, -.2, 0);
  const shade = add(new T.PlaneGeometry(3.6, 3.6), new T.MeshBasicMaterial({ map: soft, color: 0, transparent: true, opacity: .55, depthWrite: false }), 0, -.145, 0); shade.rotation.x = -Math.PI / 2;
  const brass = std('#c98f3c', 1, .26), steel = std('#aab6c8', 1, .32);
  add(new T.BoxGeometry(W2 * 2 + .16, .12, W2 * 2 + .16), brass, 0, -.075, 0);
  const TALL = 3.35, glass = new T.MeshStandardMaterial({ color: 0xcfe2ff, metalness: 0, roughness: .06, envMapIntensity: 1.2, transparent: true, opacity: .09, depthWrite: false, side: T.DoubleSide });
  const shell = new T.Group(); scene.add(shell); const walls = add(new T.BoxGeometry(W2 * 2, 1, W2 * 2).translate(0, .5, 0), glass, 0, 0, 0, shell); walls.renderOrder = 3;
  const edges = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(W2 * 2, 1, W2 * 2).translate(0, .5, 0)), new T.LineBasicMaterial({ color: C('#bcd8ff'), transparent: true, opacity: .75 })); shell.add(edges);
  const airM = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), air = add(new T.BoxGeometry(W2 * 2 - .03, 1, W2 * 2 - .03).translate(0, .5, 0), airM); air.renderOrder = 1;
  const dotM = new T.MeshBasicMaterial({ toneMapped: false }), dots = new T.InstancedMesh(new T.SphereGeometry(.05, 12, 8), dotM, MOST); dots.frustumCulled = false; scene.add(dots);
  const lid = new T.Group(); scene.add(lid); add(new T.BoxGeometry(W2 * 2 - .04, .1, W2 * 2 - .04), steel, 0, .05, 0, lid); add(new T.CylinderGeometry(.07, .07, .3, 24), brass, 0, .23, 0, lid); add(new T.SphereGeometry(.15, 32, 20), brass, 0, .43, 0, lid);
  const bolts = new T.Group(); scene.add(bolts); for (const x of [-1, 1]) { add(new T.BoxGeometry(.34, .1, .3), brass, x * W2, .17, 0, bolts); add(new T.BoxGeometry(.08, .3, .3), brass, x * (W2 + .06), .05, 0, bolts); }
  const arrows = new T.Group(); scene.add(arrows); const am = new T.MeshBasicMaterial({ color: C('#f4f1ea'), toneMapped: false }); for (const x of [-.52, .52]) { const g = new T.Group(); g.position.x = x; add(new T.CylinderGeometry(.03, .03, 1, 12).translate(0, .5, 0), am, 0, .2, 0, g).name = 'rod'; const h = add(new T.ConeGeometry(.09, .2, 20), am, 0, .1, 0, g); h.rotation.x = Math.PI; arrows.add(g); }
  view.querySelectorAll('.b3d-tag').forEach(t => t.remove());
  const tags = ['lid', 'air'].map(t => { const el = D.createElement('span'); el.className = 'b3d-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { t, el }; });
  B = { shell, walls, edges, air, dots, lid, bolts, arrows, tags, TALL, m4: new T.Matrix4(), v3: new T.Vector3(), col: new T.Color(), white: new T.Color(1, 1, 1) }; now = null;
}
const span = () => form === 'sealed' ? 3.35 : form === 'open' ? 1.95 : 3;      // what the camera must hold, from the table up
function place(c, v) { const { cam } = c, a = v.az * Math.PI / 180, p = v.pol * Math.PI / 180, y = span() / 2 - .05, r = V.fit(1.75, span() / 2 + .3, cam.aspect, cam.fov) + 1;
  cam.position.set(r * Math.sin(p) * Math.sin(a), y + r * Math.cos(p), r * Math.sin(p) * Math.cos(a)); cam.lookAt(0, y, 0); }
function frame(c, dt) {
  const calm = V.RM(), L = look(form, s), to = { T: s.T, p: s.p, h: L.h, n: L.n }, k = calm || !now ? 1 : 1 - Math.exp(-dt / 180); now = now || { ...to }; let off = 0;
  for (const q in to) { now[q] += (to[q] - now[q]) * k; const d = Math.abs(to[q] - now[q]) / (Math.abs(to[q]) || 1); if (d < .002) now[q] = to[q]; else off = 1; }
  if (!calm && stir > 0) { stir -= dt / 1000; ph += dt / 1000 * Math.sqrt(now.T / T0) * Math.min(1, stir); }
  const H = now.h * GL, open = form === 'open', n = Math.round(now.n); root.JetTemp.color(form === 'lid' ? T0 + (now.T - T0) * 20 : now.T, B.col);
  B.shell.scale.y = open ? H : B.TALL * (form === 'lid' ? .85 : 1); B.air.scale.y = H; B.air.material.color.copy(B.col); B.air.material.opacity = .2; B.dots.material.color.copy(B.col).lerp(B.white, .35);
  B.lid.visible = !open; B.lid.position.y = H; B.bolts.visible = form === 'lid' && !s.free; B.bolts.position.y = H; B.arrows.visible = form === 'sealed'; B.arrows.position.y = H + .08;
  if (form === 'sealed') B.arrows.children.forEach(g => { g.getObjectByName('rod').scale.y = .45 * now.p / P0; });
  for (let i = 0; i < MOST; i++) { const e = W2 - .09, on = i < n; B.dots.setMatrixAt(i, on ? B.m4.makeTranslation(e * (2 * tri(i * .7549 + ph * (.35 + tri(i * .41) * .5)) - 1), .07 + (H - .14) * tri(i * .5698 + .2 + ph * (.3 + tri(i * .23) * .5)), e * (2 * tri(i * .618 + ph * (.3 + tri(i * .37) * .5)) - 1)) : B.m4.makeScale(0, 0, 0)); }
  B.dots.instanceMatrix.needsUpdate = true; return !!off || (!calm && stir > 0);
}
function drawn(c) { const w = c.view.clientWidth, h = c.view.clientHeight, H = (now ? now.h : 1) * GL, at = { lid: [W2 + .72, H + .1], air: [W2 + .78, H * .45] };
  for (const t of B.tags) { const p = B.v3.set(at[t.t][0], at[t.t][1], 0).project(c.cam), tw = t.w || (t.w = t.el.offsetWidth), x = (p.x + 1) * w / 2, y = (1 - p.y) * h / 2, ok = (t.t !== 'lid' || form !== 'open') && x > tw / 2 + 2 && x < w - tw / 2 - 2 && y > 9 && y < h - 9;
    t.el.style.visibility = ok ? '' : 'hidden'; t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }

/* ---------- the panel ---------- */
const TITLE = { sealed: 'Sealed air', open: 'One cubic metre', lid: 'What does one degree cost?' };
const NOTE = { sealed: `The picture lets the lid slide freely. The arrows are the outside pressure on it. “High cabin” is the lowest cabin pressure allowed in normal flight.`,
  open: `The cube is always one cubic metre. “Phoenix heat” is ${f(HOTDAY - A.K0)} °C at sea-level pressure. Phoenix lies higher, so its air is a little thinner still.`,
  lid: `The lid’s rise is drawn ${UP} times too large, and the colour changes too fast. Air’s cv and cp are for cool air.` };
function made(b) { box = b; $('#b3d-T').oninput = e => slide('T', e.target.value); $('#b3d-P').oninput = e => slide('p', e.target.value); $$('[data-p]').forEach(e => { e.onclick = () => go(e.dataset.p); });
  $('[data-w=warm]').onclick = () => { warm(s); all(); }; $('[data-w=free]').onclick = () => { s.free = !s.free; if (s.T > T0) again(true); else all(); }; $('[data-w=new]').onclick = () => again(true); }
function opened(k) { if (k === key) { all(); return; } key = k; form = k.split(' ')[0]; box.dataset.form = form; $('h2').textContent = TITLE[form]; $('.b3d-note').textContent = `${NOTE[form]} The dots rest when nothing changes.`; now = null; again(false); }
V.start(() => { panel = V.panel({ id: 'b3d', title: TITLE.sealed, label: '3D glass box with air in it, drawn as dots.', closeLabel: 'Close the glass box', css: CSS, say: SAY, side: SIDE,
  button: k => ({ sealed: 'Try the glass box', open: 'Fill the glass box', lid: 'Slide the lid' })[k.split(' ')[0]], when: () => { const k = formOf(V.step(), P, told()); return k && `${k} ${root.__lesson.idx()}`; }, home: () => HOME, build, place, frame, drawn, made, opened });
  /* step 11's answer changes nothing that view3d.js watches: a comment put into the picture and taken out makes it look */
  let knew = told(); const peek = () => { if (knew === told()) return; knew = told(); const p = D.querySelector('#u-ws .pic'); if (p) { const n = D.createComment(''); p.append(n); n.remove(); } };
  D.addEventListener('click', () => setTimeout(peek, 0)); });
root.T3Box3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(), state: () => ({ ...(panel ? panel.state() : {}), form, s: { ...s, tried: { ...s.tried } }, said, place: place_, shown: now && { ...now }, dots: now ? Math.round(now.n) : 0 }) };
})(typeof window !== 'undefined' ? window : globalThis);
