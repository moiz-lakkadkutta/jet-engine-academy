/* m3 · one blade passage and a stack of stages, in 3D (window.M3Stack3D). A panel over the Watch (kit/fun/view3d.js), in four forms:
     pass    step 3, once its question is answered: turn the blades until the passage is so wide that the slow air at the blade turns back. No numbers.
     rule    step 4: the same passage, with the share of its speed that the air keeps, and de Haller's line.
     stack   step 11: add stages and set how hard each one works. Bring the air the whole work with no stage's air turning back.
     ratio   step 13: the lesson's own stages, one after another, with what each does to the pressure. Only their number can be set.
   Never at a step that asks (2, 5, 6, 8, 9, 10, 12), and at step 3 only after the answer, so it gives nothing away: ten stages failing and eleven being
   enough come after step 10 has asked for the count, and the pressures after step 12 has asked for the first one. It never names the Do's work or its φ.
   The passage is the lesson's own: air comes in at the angle of φ and ψ in calc.js (window.M3), the axial speed stays the same, and the blades turn it by what
   the slider says, so its speed is the cosine rule's. The stack's work, limit, pressure ratios and blade heights are calc.js's too. Assumed for the picture:
   where the slow air starts, how far it lifts, how many blades stand in a row, and that every stage gives up at the same work, as the lesson's rule says.
   Blue air goes on, orange air (--fun-warn) turns back: its way and the words say so too. The rules without a screen are pure functions, for test/stack3d.mjs. */
(function (root) {
'use strict';
const M = root.M3, A = M.A, R = Math.PI / 180, kJ = v => v / 1000;

/* ---------- the rules ---------- */
const IN = Math.atan((1 + A.PSI) / 2 / A.PHI) / R, LIMIT = A.DH_MIN, TURN = [0, 48], WORK = [20, 65], NMAX = 14, NEED = kJ(A.HPC_DH), MAX = kJ(M.psiMax(A.PHI) * M.U2);   // degrees; the blades' turning; kJ/kg for one stage
/* a passage that turns the air by d degrees: the share of its speed that is left, and what the pressure gains, as a share of the highest gain a limit allows */
const pass = d => { const keep = Math.cos(IN * R) / Math.cos((IN - d) * R), holds = keep >= LIMIT, gain = (1 - keep * keep) / (1 - LIMIT * LIMIT); return { d, keep, holds, gain: holds ? gain : Math.max(.22, .62 - (LIMIT - keep) * 5) }; };
const turnMax = (() => { let d = 0; while (pass(d + 1).holds) d++; return d; })();
/* the air's temperature once it has w kJ/kg in it, from calc.js's table with real air (equal steps of the whole work), and past its end by the last step */
const T = [...A.T_IN, M.T3], tempAt = w => { const x = w / NEED * (T.length - 1), i = Math.min(T.length - 2, Math.floor(x)); return T[i] + (x - i) * (T[i + 1] - T[i]); };
const H = M.stages.map(s => s.h), highAt = w => { const x = Math.min(H.length - 1, w / NEED * H.length), i = Math.min(H.length - 2, Math.floor(x)); return Math.exp(Math.log(H[i]) + (x - i) * (Math.log(H[i + 1]) - Math.log(H[i]))); };
/* n stages of w kJ/kg each: does the air hold on, is it enough, the pressure ratio of each stage and of all */
const stack = (n, w) => { const holds = w <= MAX, sum = n * w, r = Array.from({ length: n }, (_, i) => M.pr(w * 1000, tempAt(i * w))); return { n, w, sum, holds, enough: sum >= NEED - 1e-6, ok: holds && sum >= NEED - 1e-6, r, all: r.reduce((a, b) => a * b, 1), h: Array.from({ length: n }, (_, i) => highAt(i * w)) }; };
const fewest = Math.ceil(NEED / Math.floor(MAX)), EACH = NEED / M.N;   // EACH: what one of the lesson's own stages does
const formOf = (p, P, told) => p && (p === P.hill ? told ? 'pass' : null : p === P.rule ? 'rule' : p === P.why ? 'stack' : p === P.ratios ? 'ratio' : null) || null;
const PURE = { IN, LIMIT, TURN, WORK, NMAX, NEED, MAX, pass, turnMax, tempAt, highAt, stack, fewest, EACH, formOf };
if (typeof document === 'undefined') { root.M3Stack3D = PURE; return; }

const D = document, V = root.JetView3D, f = root.LP.f, P = root.M3P, icon = V && V.icon;
if (!V || !root.Jet3D) return;
const css = (n, or) => getComputedStyle(D.body).getPropertyValue(n).trim() || or;
const CSS = `
.k3d{--t-air:var(--fun-air,#7cc4ff);--t-back:var(--fun-warn,#ff9d5c)}
.k3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.k3d-say{display:grid;align-items:center;min-height:64px;margin:0 auto;max-width:44em;padding:0 var(--sp-4);text-align:center;font-size:15px;line-height:1.35}.k3d-say p{margin:0;text-wrap:balance}
.k3d-bars{display:grid;gap:6px;width:100%;max-width:620px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3)}
.k3d-b{display:grid;grid-template-columns:112px minmax(0,1fr) auto;align-items:center;gap:var(--sp-2);font-size:14px;line-height:1.3}
.k3d-b b{font:500 14px var(--f-mono);min-width:58px;text-align:right}
.k3d-t{position:relative;height:16px;border-radius:8px;background:var(--stage-raise);border:1px solid var(--ink-2)}.k3d-t i{position:absolute;left:0;top:0;bottom:0;border-radius:7px;background:var(--t-air)}.k3d-b.no .k3d-t i{background:repeating-linear-gradient(115deg,var(--t-back) 0 7px,transparent 7px 11px)}
.k3d-t u{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1px;background:var(--ink)}
.k3d-low{width:100%;max-width:620px;margin:0 auto;box-sizing:border-box;padding:var(--sp-2) var(--sp-3) 0;display:grid;gap:var(--sp-1)}
.k3d-low label{display:flex;justify-content:space-between;font-weight:500}.k3d-low label b{font:500 16px var(--f-mono)}
.k3d-low input{width:100%;height:var(--ctl-h);margin:-8px 0 0;accent-color:var(--fun-go,var(--t-air));cursor:pointer;touch-action:pan-y}
.k3d-low div>#k3d-s:focus-visible{outline:none!important;box-shadow:none!important}.k3d-low div:has(>#k3d-s:focus-visible){outline:3px solid var(--focus);outline-offset:3px;border-radius:var(--r-sm,8px)}
.k3d button:disabled{opacity:.4;cursor:default}
.k3d-n{display:flex;align-items:center;justify-content:center;gap:var(--sp-3)}.k3d-n b{min-width:92px;text-align:center;font:600 17px var(--f-ui)}
.k3d-note{margin:0;padding:var(--sp-2) var(--sp-4) 0;text-align:center;font-size:14px;color:var(--ink-2)}
@media (max-width:599px) and (min-height:640px){.k3d .jv-view{flex-basis:216px}}
@media (min-width:600px) and (min-height:700px){.k3d-say{font-size:16px;min-height:56px}}`;
const SAY = '<div class="k3d-say"><p role="status"></p></div>';
const bar = k => `<div class="k3d-b k3d-${k}"><span></span><div class="k3d-t" aria-hidden="true"><i></i><u></u></div><b></b></div>`;
const SIDE = `<div class="k3d-bars">${bar('one')}${bar('two')}</div><div class="k3d-low"><div class="k3d-n" role="group" aria-label="Number of stages"><button type="button" class="ic" data-n="-1" aria-label="One stage less">${icon('M5 12h14')}</button><b></b><button type="button" class="ic go" data-n="1" aria-label="One stage more">${icon('M5 12h14M12 5v14')}</button></div>
<div class="k3d-w"><label for="k3d-s"><span></span><b class="k3d-now"></b></label><input id="k3d-s" type="range" step="1"></div></div><p class="k3d-note"></p>`;

/* ---------- what is going on ---------- */
let box, B = null, panel = null, key = '', form = 'pass', told = '', deg = 8, n = 2, w = 40, was = null, lost = 0, clock = 0;
const $ = q => box.querySelector(q), passing = () => form === 'pass' || form === 'rule', now = () => passing() ? pass(deg) : stack(n, w);
const tell = t => { if (t !== told) { told = t; $('.k3d-say p').textContent = t; } };
const most = () => form === 'ratio' ? M.N : NMAX, pc = v => `${f(v * 100)} %`, p1 = v => `${f(v * 100, 1)} %`;
function answer() { const s = now();
  if (form === 'ratio') return n === M.N ? `Done! The last stage only makes it ${f(s.r[n - 1], 2)} times as high. But all ${f(n)} together: about ${f(s.all)} times!` : n === 1 ? `One stage makes the pressure ${f(s.r[0], 2)} times as high. Add one more.` : `Stage ${f(n)} makes the pressure ${f(s.r[n - 1], 2)} times as high. All ${f(n)} together: ${f(s.all, 1)} times.`;
  if (form === 'pass') return !s.holds ? 'Too much! The slow air at the blade turns back, and the flow breaks away. The pressure rises less. Bend the blades less.' : deg === turnMax ? 'As far as it goes! One small step more, and the slow air turns back.' : deg < 4 ? 'The passage hardly gets wider. The air goes on as fast as it came, and the pressure stays low.' : 'The passage gets wider. The air slows down, and its pressure rises. How far can you go?';
  if (form === 'rule') return !s.holds ? `The air keeps only ${p1(s.keep)} of its speed. That is below ${pc(LIMIT)}, and it turns back at the blade.` : deg === turnMax ? `The air keeps ${p1(s.keep)} of its speed. You are right at de Haller’s limit.` : `The air keeps ${p1(s.keep)} of its speed. The rule asks for ${pc(LIMIT)} or more, so the air holds on.`;
  if (!s.holds) return `Too hard! One stage can’t do ${f(w)} kJ. The air turns back at the blades. Let each stage do less.`;
  if (s.ok) return n === fewest ? `You did it! ${f(n)} stages, and the air holds on in every one.` : `That works. But it is longer than it has to be. Can you do it with ${f(n - 1)}?`;
  const max = n * Math.floor(MAX); return max < NEED && w >= Math.floor(MAX) ? `${f(n)} stage${n > 1 ? 's' : ''} can’t do it, even as hard as the air allows. Add one more.` : `The air holds on. But ${f(n)} stage${n > 1 ? 's' : ''} × ${f(w)} kJ is only ${f(s.sum)} kJ. The engine needs ${f(NEED)}.`; }
const START = { pass: 'Air flows between two blades. Bend the blades with the slider, and the passage gets wider at the back. Watch the air!', rule: 'The same passage. Now read how much of its speed the air keeps.', stack: 'You have two stages. The engine needs much more work than that. Add stages, or let each one work harder.', ratio: 'One stage of our compressor. Add the next one, and see what it does to the pressure. How far do all eleven get?' };
function words() { const s = now(), set = (q, t) => { const e = $(q); if (e.textContent !== t) e.textContent = t; }, put = (k, name, v, text, no, mark) => { set(`.k3d-${k} span`, name); set(`.k3d-${k} b`, text); $(`.k3d-${k}`).classList.toggle('no', !!no); $(`.k3d-${k} i`).style.width = `${Math.max(2, Math.min(100, v * 100)).toFixed(1)}%`; const u = $(`.k3d-${k} u`); u.hidden = mark == null; if (mark != null) u.style.left = `${mark * 100}%`; };
  if (passing()) { put('one', 'Speed at the end', s.keep, form === 'rule' ? p1(s.keep) : s.keep > .97 ? 'fast' : s.holds ? 'slower' : 'too slow', !s.holds, form === 'rule' ? LIMIT : null); put('two', 'Pressure gain', s.gain * .9, s.holds ? s.gain > .75 ? 'high' : s.gain > .3 ? 'rising' : 'low' : 'less', !s.holds, null); }
  else { const top = NEED * 1.3; put('one', 'All the work', s.sum / top, `${f(s.sum)} kJ`, !s.holds, NEED / top); if (form === 'stack') put('two', 'One stage', w / WORK[1], `${f(w)} kJ`, !s.holds, MAX / WORK[1]); else put('two', 'Pressure', s.holds ? Math.log(s.all) / Math.log(30) : .12, s.holds ? `× ${f(s.all, s.all < 10 ? 1 : 0)}` : 'drops', !s.holds, null); }
  $('.k3d-n').hidden = passing(); set('.k3d-n b', `${n} stage${n > 1 ? 's' : ''}`); $('[data-n="-1"]').disabled = n <= 1; $('[data-n="1"]').disabled = n >= most(); $('.k3d-w').hidden = form === 'ratio';
  set('.k3d-low label span', passing() ? 'How much the blades turn the air' : 'Work of each stage, for 1 kg of air'); set('.k3d-now', passing() ? form === 'rule' ? `${deg}°` : '' : `${w} kJ`);
  const r = $('#k3d-s'); r.setAttribute('aria-valuetext', passing() ? form === 'rule' ? `${deg} degrees, the air keeps ${p1(s.keep)} of its speed${s.holds ? '' : ', it turns back'}` : s.holds ? deg === turnMax ? 'the most the air allows' : 'the air holds on' : 'the air turns back' : `${w} kilojoules, ${s.holds ? 'the air holds on' : 'the air turns back'}`);
  set('.k3d-note', passing() ? 'You ride along with the blades. Blue air goes on, orange air turns back.' : form === 'stack' ? `The white marks: ${f(NEED)} kJ in all, and the most one stage can do. A real row has more blades.` : `Each stage does ${f(EACH, 1)} kJ on every kilogram. A real row has more blades.`); }
const range = () => { const r = $('#k3d-s'), [a, b] = passing() ? TURN : WORK; r.min = a; r.max = b; r.value = passing() ? deg : w; };
const all = () => { words(); if (B) shape(); if (panel) panel.ask(); };
function change() { tell(answer()); all(); }
function again() { deg = 8; [n, w] = form === 'ratio' ? [1, EACH] : [2, 40]; told = ''; lost = 0; range(); tell(START[form]); all(); }

/* ---------- the scene ---------- */
/* the passage: x along the machine, z across it the way the blades stand (their hollow side looks to −z), y up along the blade. One chord is 2 long */
const L = 2, S = 1.15, HB = 1.25, NB = 4, NP = 40, BACK = 22;
/* the middle line of a blade: its angle goes evenly from IN to IN − d, so z is the sum of the slopes */
const camber = d => { const z = [0], N = 48; for (let i = 0; i < N; i++) z.push(z[i] + Math.tan((IN - d * Math.min(1, Math.max(0, ((i + .5) / N)))) * R) * L / N); return { N, z, at: x => { if (x <= 0) return x * Math.tan(IN * R); if (x >= L) return z[N] + (x - L) * Math.tan((IN - d) * R); const t = x / L * N, i = Math.floor(t); return z[i] + (t - i) * (z[Math.min(N, i + 1)] - z[i]); }, slope: x => Math.tan((IN - d * Math.min(1, Math.max(0, x / L))) * R) }; };
const thick = t => .115 * Math.sqrt(Math.max(0, t)) * (1 - t) * 2.2 + .012;
function bladeGeo(T3, c) { const N = c.N, ring = []; for (let i = 0; i <= N; i++) { const x = i / N * L, h = thick(i / N) / 2 * Math.hypot(1, c.slope(x)); ring.push([x, c.z[i] + h]); } for (let i = N; i >= 0; i--) { const x = i / N * L, h = thick(i / N) / 2 * Math.hypot(1, c.slope(x)); ring.push([x, c.z[i] - h]); }
  const p = [], ix = [], K = ring.length; for (const y of [0, HB]) for (const [x, z] of ring) p.push(x, y, z); for (let i = 0; i < K; i++) { const j = (i + 1) % K; ix.push(i, j, K + j, i, K + j, K + i); }
  const q = p.length / 3; for (const [x, z] of ring) p.push(x, HB, z); for (let i = 0; i < N; i++) ix.push(q + i, q + i + 1, q + K - 2 - i, q + i, q + K - 2 - i, q + K - 1 - i); const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
/* where the slow air has lifted off: from here on along the blade, and how far across the passage (0 to 1) at x */
const FROM = .42, lift = (x, k) => k <= 0 ? 0 : k * .5 * Math.max(0, Math.min(1, (x / L - FROM) / (1.15 - FROM)));

/* the stack: x along the shaft; two units are the length of eleven stages. Blade heights are calc.js's, 1.6 times too long */
const PX = .3, RM = 1, LONG = 1.6, NR = 26, NV = 26, long = h => h / A.RM * RM * LONG, x0 = N => -(N * PX) / 2;
function build(c) { const { T: T3, J, scene, view } = c, lib = J.materials(), Mt = k => { const m = lib.make(k, k, 'm3'); m.userData = {}; return m; }, flat = (name, or, o = {}) => new T3.MeshBasicMaterial({ color: new T3.Color(css(name, or)).convertSRGBToLinear(), toneMapped: false, ...o });
  const add = (g, m, to = scene) => { const o = new T3.Mesh(g, m); to.add(o); return o; }, many = (g, m, k, to = scene) => { const o = new T3.InstancedMesh(g, m, k); o.frustumCulled = false; to.add(o); return o; };
  const sun = new T3.DirectionalLight(0xfff4e6, 1); sun.position.set(-3, 7, 5); const rim = new T3.DirectionalLight(0xa9c8ff, .7); rim.position.set(5, 3, -4); scene.add(sun, rim, new T3.HemisphereLight(0xcfd8e6, 0x1a1410, .5));
  const steel = Mt('steel'), plate = new T3.MeshStandardMaterial({ color: new T3.Color('#10203a').convertSRGBToLinear(), metalness: 0, roughness: 1, envMapIntensity: .35 }), dark = new T3.MeshStandardMaterial({ color: new T3.Color('#26364f').convertSRGBToLinear(), metalness: .2, roughness: .75, envMapIntensity: .45 }), ti = Mt('ti'), blue = flat('--fun-air', '#7cc4ff'), warm = flat('--fun-warn', '#ff9d5c');
  /* a streak of air: a thin box, one long, its nose at the front */
  const streak = () => new T3.BoxGeometry(1, .03, .03);
  const one = new T3.Group(), floor = add(new T3.BoxGeometry(7, .1, 8), plate, one); floor.position.set(1, -.05, 1.6); const blades = Array.from({ length: NB }, () => add(new T3.BufferGeometry(), ti, one)), go = many(streak(), blue, NP * (NB - 1), one), turn = many(streak(), warm, BACK * (NB - 1), one);
  const row = new T3.Group(), rot = new T3.Group(); row.add(rot); scene.add(one, row);
  const drum = add(new T3.CylinderGeometry(1, 1, 1, 64, 1, false).rotateZ(-Math.PI / 2), dark, rot), rim2 = add(new T3.CylinderGeometry(.3, .3, 1, 32).rotateZ(-Math.PI / 2), steel, rot);
  /* one blade of the stack, 1 high, twisted: rotor blades lean one way, vanes the other */
  const twist = s => { const g = new T3.BoxGeometry(.13, 1, .022, 3, 3, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + .5, a = s * (30 + 18 * y) * R, x = p.getX(i), z = p.getZ(i) + s * .02 * Math.cos(x / .13 * Math.PI); p.setXYZ(i, x * Math.cos(a) - z * Math.sin(a), y, x * Math.sin(a) + z * Math.cos(a)); } g.computeVertexNormals(); return g; };
  const rotor = many(twist(1), ti, NR * NMAX, rot), vane = many(twist(-1), Mt('paint'), NV * NMAX, row), shell = add(new T3.BufferGeometry(), new T3.MeshStandardMaterial({ color: new T3.Color('#5c7ea8').convertSRGBToLinear(), metalness: .5, roughness: .5, side: T3.DoubleSide, envMapIntensity: .7 }), row), ring = add(new T3.BufferGeometry(), flat('--fun-text', '#f4f1ea', { side: T3.DoubleSide }), row);
  const air = many(streak(), blue, 150, row), bad = many(streak(), warm, 110, row);
  view.querySelectorAll('.k3d-tag').forEach(t => t.remove()); const tags = ['air in', 'air out', 'moving blades', 'still vanes', 'blade', 'turns back'].map(t => { const el = D.createElement('span'); el.className = 'k3d-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { t, el, p: new T3.Vector3() }; });
  B = { T3, one, row, rot, blades, go, turn, drum, rim2, rotor, vane, shell, ring, air, bad, tags, m: new T3.Matrix4(), q: new T3.Quaternion(), e: new T3.Euler(), a: new T3.Vector3(), s: new T3.Vector3(), v: new T3.Vector3(), sig: '', spin: 0 }; shape(); }
const put = (mesh, i, x, y, z, rx, ry, rz, sx, sy, sz) => { B.e.set(rx, ry, rz); B.q.setFromEuler(B.e); B.m.compose(B.a.set(x, y, z), B.q, B.s.set(sx, sy, sz)); mesh.setMatrixAt(i, B.m); };
/* the blades and rows for what the controls say now */
function shape() { const sig = passing() ? 'p' + deg : 's' + n + ' ' + w; if (sig === B.sig) return; B.sig = sig; const { T3 } = B; B.one.visible = passing(); B.row.visible = !passing();
  if (passing()) { B.c = camber(deg); const g = bladeGeo(T3, B.c); B.blades[0].geometry.dispose(); B.blades.forEach((b, k) => { b.geometry = g; b.position.z = k * S; }); return; }
  const s = stack(n, Math.min(w, WORK[1])), hs = s.h.map(long), X = x0(n), len = n * PX, hubEnd = i => RM - hs[Math.min(n - 1, i)] / 2;
  /* the drum: a wall through the blades' feet, widening towards the back as the blades get shorter */
  const line = [[X - .12, .3], [X - .1, hubEnd(0)], ...hs.map((h, i) => [X + (i + .5) * PX, RM - h / 2]), [X + len + .04, hubEnd(n - 1)], [X + len + .05, .3]], top = [...hs.map((h, i) => [X + (i + .5) * PX, RM + h / 2 + .02])]; top.unshift([X - .12, top[0][1] + .04]); top.push([X + len + .06, top[top.length - 1][1]]);
  const turnG = (pts, a, b, seg) => { const p = [], ix = []; for (let j = 0; j <= seg; j++) { const t = a + (b - a) * j / seg; for (const [x, r] of pts) p.push(x, r * Math.cos(t), r * Math.sin(t)); } const K = pts.length; for (let j = 0; j < seg; j++) for (let i = 0; i < K - 1; i++) { const q = j * K + i; ix.push(q, q + K, q + 1, q + 1, q + K, q + K + 1); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  for (const [o, g] of [[B.drum, turnG(line, 2 * Math.PI, 0, 72)], [B.shell, turnG(top, CUT[0], CUT[1], 48)], [B.ring, turnG([[X + len + .055, top[top.length - 1][1]], [X + len + .055, top[top.length - 1][1] + .03]], CUT[0], CUT[1], 48)]]) { o.geometry.dispose(); o.geometry = g; }
  B.drum.material.side = T3.DoubleSide; B.rim2.scale.set(len + .9, 1, 1);
  let k = 0, v = 0; for (let i = 0; i < NMAX; i++) for (let j = 0; j < NR; j++) { if (i >= n) break; const h = hs[i], a = (j + i * .37) / NR * 2 * Math.PI, r = RM - h / 2; put(B.rotor, k++, X + (i + .27) * PX, r * Math.cos(a), r * Math.sin(a), a, 0, 0, 1, h, 1);
    const b = (j + i * .37 + .5) / NV * 2 * Math.PI, seen = b > CUT[0] && b < CUT[1]; if (seen) put(B.vane, v++, X + (i + .75) * PX, r * Math.cos(b), r * Math.sin(b), b, 0, 0, 1, h + .02, 1); }
  B.rotor.count = k; B.vane.count = v; B.rotor.instanceMatrix.needsUpdate = B.vane.instanceMatrix.needsUpdate = true; B.hs = hs; }
const CUT = [100 * R, 345 * R];   // what is left of the casing, from the top round the far side and the bottom: open towards you

const HOME = { pass: { az: -14, pol: 42, zoom: 1 }, stack: { az: -24, pol: 66, zoom: 1 } };
function place(c, v) { const { cam } = c, a = v.az * R, p = v.pol * R; let r, m; if (passing()) { r = V.fit(1.85, 1.6, cam.aspect, cam.fov) + 1.2; m = [L / 2, .3, S * 1.5 + B.c.at(L / 2)]; } else { v.az = Math.max(-75, Math.min(75, v.az)); r = V.fit(Math.max(1.5, n * PX / 2 + .55), 1.3, cam.aspect, cam.fov) + 1.2; m = [0, 0, 0]; }
  cam.position.set(m[0] + r * Math.sin(p) * Math.sin(a), m[1] + r * Math.cos(p), m[2] + r * Math.sin(p) * Math.cos(a)); cam.lookAt(...m); }
/* reproducible scatter for streak i */
const h1 = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
function frame(c, dt) { const calm = V.RM(), s = now(), to = s.holds ? 0 : 1; lost = calm ? to : lost + (to - lost) * (1 - Math.exp(-dt / 220)); if (Math.abs(lost - to) < .004) lost = to; if (!calm) clock += dt / 1000; const t = calm ? 1.7 : clock;
  if (passing()) { const cl = B.c, span = L + 1.7, X = -.75; let i = 0, j = 0;
    /* the axial speed is the same everywhere, so x runs evenly and the streak's length is the air's speed; where the slow air has lifted, the rest is squeezed over it */
    for (let k = 0; k < NB - 1; k++) { for (let q = 0; q < NP; q++) { const x = X + ((h1(q + k * 61) + t * .38) % 1) * span, v0 = .1 + .8 * h1(q * 3 + k * 7 + 1), b = lift(x, lost), v = b + v0 * (1 - b), z = cl.at(x) + v * S, sl = cl.slope(x), len = .17 * Math.hypot(1, sl) / Math.max(.6, 1 - b * .55), y = .12 + (HB - .24) * h1(q * 5 + k + 2); put(B.go, i++, x, y, z + k * S, 0, -Math.atan(sl), 0, len, 1, 1); }
      for (let q = 0; q < BACK; q++) { const u = 1 - (h1(q * 9 + k * 5) + t * .16) % 1, x = L * (FROM + .06 + u * (1.02 - FROM)), b = lift(x, lost), z = cl.at(x) + (.07 + (b - .07) * (.15 + .7 * h1(q * 11 + k))) * S; if (lost < .05 || b < .08) put(B.turn, j++, 0, 0, 0, 0, 0, 0, 0, 0, 0); else put(B.turn, j++, x, .12 + (HB - .24) * h1(q * 13 + k), z + k * S, 0, -Math.atan(cl.slope(x)), 0, .12, 1.5, 1.5); } }
    B.go.instanceMatrix.needsUpdate = B.turn.instanceMatrix.needsUpdate = true; return !calm; }
  if (!calm) B.spin = (B.spin + dt * .0011) % (2 * Math.PI); B.rot.rotation.x = -B.spin; const X = x0(n), len = n * PX, hs = B.hs;
  for (let q = 0; q < 150; q++) { const u = (h1(q) + t * .3) % 1, x = X - .8 + u * (len + 1.5), i = Math.min(n - 1, Math.max(0, Math.floor((x - X) / PX))), r = RM + hs[i] * (h1(q * 3 + 1) - .5) * .8, a = h1(q * 7 + 2) * 2 * Math.PI - .5 * (x - X), gone = lost > .5 && h1(q + 400) < .7; put(B.air, q, x, r * Math.cos(a), r * Math.sin(a), a, 0, 0, gone ? 0 : .12, gone ? 0 : 1, gone ? 0 : 1); }
  for (let q = 0; q < 110; q++) { const u = 1 - (h1(q + 50) + t * .22) % 1, x = X - .45 + u * (len + .5), i = Math.min(n - 1, Math.max(0, Math.floor((x - X) / PX))), r = RM + hs[i] * (h1(q * 3 + 90) - .3) * .9, a = h1(q * 7 + 70) * 2 * Math.PI + .5 * x, k = lost > .05 ? 1 : 0; put(B.bad, q, x, r * Math.cos(a), r * Math.sin(a), a, 0, 0, .1 * k, 1.6 * k, 1.6 * k); }
  B.air.instanceMatrix.needsUpdate = B.bad.instanceMatrix.needsUpdate = true; return !calm; }
/* the names of the parts; a name that would touch the one before it waits */
function drawn(c) { const W = c.view.clientWidth, H2 = c.view.clientHeight, had = [], at = passing() ? { 'air in': [-.8, .2, B.c.at(-.8) + S * 1.5], 'air out': [L + .8, .2, B.c.at(L + .8) + S * 1.5], blade: [L * .5, HB, B.c.at(L * .5) + S * 2], 'turns back': !now().holds && [L * .95, HB, B.c.at(L * .95) + S * 1.3] } : { 'air in': [x0(n) - .75, RM * .95, .3], 'air out': [-x0(n) + .6, RM * .95, .3], 'moving blades': [x0(n) + .1, .2, RM + .35], 'still vanes': [x0(n) + n * PX * .8, -RM - .32, .55], 'turns back': !now().holds && [0, RM + .3, .3] };
  const order = ['turns back', 'air in', 'air out', 'blade', 'moving blades', 'still vanes']; for (const k of order) { const t = B.tags.find(x => x.t === k), q = at[k]; let ok = !!q; if (q) { const p = B.v.set(...q).project(c.cam), tw = t.wide || (t.wide = t.el.offsetWidth), x = Math.min(W - tw / 2 - 4, Math.max(tw / 2 + 4, (p.x + 1) * W / 2)), y = Math.min(H2 - 10, Math.max(10, (1 - p.y) * H2 / 2)); ok = !had.some(o => Math.abs(o.x - x) < (o.w + tw) / 2 + 6 && Math.abs(o.y - y) < 18); if (ok) had.push({ x, y, w: tw }); t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } t.el.style.visibility = ok ? '' : 'hidden'; } }

/* ---------- the panel ---------- */
const TITLE = { pass: 'How far can the air go?', rule: 'De Haller’s rule, in the passage', stack: 'Stack the stages', ratio: 'Pressure, stage by stage' };
function made(b) { box = b; $('#k3d-s').oninput = e => { if (passing()) deg = +e.target.value; else w = +e.target.value; change(); }; box.querySelectorAll('[data-n]').forEach(x => { x.onclick = () => { n = Math.min(most(), Math.max(1, n + +x.dataset.n)); change(); if (x.disabled) box.querySelector(`[data-n="${-x.dataset.n}"]`).focus({ preventScroll: true }); }; }); }
function opened(k) { if (k !== key) { key = k; form = k.split(' ')[0]; $('h2').textContent = TITLE[form]; $('.jv-view').setAttribute('aria-label', `3D ${passing() ? 'passage between compressor blades, with air streaming through' : 'compressor, its casing cut open'}. Arrow keys turn it, plus and minus zoom, Home goes back to the first view.`); again(); } else all(); }
V.start(() => { panel = V.panel({ id: 'k3d', title: TITLE.pass, label: '3D compressor.', closeLabel: 'Close the 3D view', css: CSS, say: SAY, side: SIDE,
  button: k => ({ pass: 'Bend the blades', rule: 'Test the rule', stack: 'Stack the stages', ratio: 'Stack the pressure' }[k.split(' ')[0]]), when: () => { const k = formOf(V.step(), P, !root.JetFind || root.JetFind.told()); return k && `${k} ${root.__lesson.idx()}`; }, home: k => HOME[/^(pass|rule)/.test(k) ? 'pass' : 'stack'], build, place, frame, drawn, made, opened }); });
/* step 3 keeps its picture when it is answered, so the view, which looks again when the picture changes, gets an empty comment in it to look at */
{ let seen = false; D.addEventListener('click', () => { if (seen || !root.JetFind || !root.JetFind.told()) return; seen = true; const pic = D.querySelector('#u-ws .pic'); if (pic) pic.append(D.createComment('')); }); }
root.M3Stack3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(), look: v => panel && panel.look(v),
  scene: () => { if (!B) return null; const M4 = new B.T3.Matrix4(), xs = (mesh, k) => Array.from({ length: k }, (_, i) => { mesh.getMatrixAt(i, M4); const e = M4.elements; return Math.hypot(e[0], e[1], e[2]) > 1e-6 ? [e[12], e[13], e[14], Math.hypot(e[0], e[1], e[2])] : null; }); return passing() ? { go: xs(B.go, B.go.count), back: xs(B.turn, B.turn.count).filter(Boolean), end: B.c.at(L), slopes: [B.c.slope(0), B.c.slope(L)] } : { rotor: xs(B.rotor, B.rotor.count).filter(Boolean).length / NR, back: xs(B.bad, B.bad.count).filter(Boolean), air: xs(B.air, B.air.count).filter(Boolean), hs: B.hs.slice() }; },   // what is drawn, and where, for the tests
  state: () => ({ ...(panel ? panel.state() : {}), form, deg, n, w, lost, said: told, ...now() }) };
})(typeof window !== 'undefined' ? window : globalThis);
