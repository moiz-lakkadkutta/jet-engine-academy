/* f1 · ESN 011's fan in 3D: turn it, zoom in, tap a blade, set its speed (window.F1Fan3D).
   At the Watch's tip-speed steps (the pictures F1P.fan and F1P.units) a button shows on the stage and opens the fan
   large: over the whole page below the bar on a phone, over the stage on a desktop, where the sheet stays in use.
   At the last step (F1P.end, why the blades twist) it opens on one blade, cut open at a place you slide from hub to tip,
   with the air's three speeds as arrows in the lesson's own colours and triangle.
   The drawing stays the lesson. The button comes only once three.js has loaded and WebGL works, so a browser without
   them shows the step as it always was.
   Shape: kit/3d/geom.js (JetGeom), and three.js itself for the little this needs of kit/3d/stage.js (its look: field of
   view 30, ACES at 1.05, sRGB, RoomEnvironment at 0.04), which leaves 13 kB of the page to others; the blade's form is the knowledge tree's (FANP), set
   between f1's own hub and tip radii. Every number comes from calc.js (window.F1): tip speed = πDN ÷ 60.
   three.js r147 from the CDN the other pages use, asked for at the first of these steps and not before.
   Nothing is drawn while the panel is closed, scrolled away or in a hidden tab, or while nothing moves.
   The rules without a screen (speeds, limits, keys) are pure functions, tested in node by test/fan3d.mjs. */
(function (root) {
'use strict';
const F = root.F1, TAU = Math.PI * 2, DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- the rules ---------- */
const SLOW = 60;                                  // drawn this many times slower than life: at full speed a real blade is a blur
const POLAR = [38, 122], ZOOM = [1, 4], HOME = { az: -62, pol: 78, zoom: 1 }, HOME2 = { az: -30, pol: 64, zoom: 1 };   // az 0: from the side (+z); −90: from the front
const RPM = { min: 0, max: F.N1, step: 20, start: Math.round(F.N1 / 40) * 20 };   // the slider ends at take-off, the lesson's speed
const speedAt = (r, rpm) => TAU * r * rpm / F.A.S_PER_MIN;       // m/s at radius r (m)
const tipAt = rpm => speedAt(F.rt, rpm);
/* the place t from hub (0) to tip (1) at take-off: its radius, the blade's speed there, and the angle β at which the air meets it,
   from the axis, with the same speed along the axis everywhere, as the lesson takes it */
const meet = t => { const r = F.rh + t * (F.rt - F.rh), U = speedAt(r, F.N1); return { r, U, W: Math.hypot(U, F.Cx), b: Math.atan(U / F.Cx) / DEG }; };
const turnRate = rpm => TAU * rpm / F.A.S_PER_MIN / SLOW;        // rad/s as drawn
const orbit = (v, daz, dpol) => ({ ...v, az: ((v.az + daz + 180) % 360 + 360) % 360 - 180, pol: clamp(v.pol + dpol, POLAR[0], POLAR[1]) });
const zoomBy = (v, k) => ({ ...v, zoom: clamp(v.zoom * k, ZOOM[0], ZOOM[1]) });
/* one key on the fan, the way a finger would push it: the new view, or null when the key is not the fan's */
const keyView = (v, key) => ({ ArrowLeft: () => orbit(v, 5, 0), ArrowRight: () => orbit(v, -5, 0), ArrowUp: () => orbit(v, 0, 5), ArrowDown: () => orbit(v, 0, -5),
  '+': () => zoomBy(v, 1.25), '=': () => zoomBy(v, 1.25), '-': () => zoomBy(v, 1 / 1.25), Home: () => ({ ...HOME }), 0: () => ({ ...HOME }) }[key] || (() => null))();
/* the frame watchdog (kit/DESIGN.md §10): 30 slow frames in a row lower the pixel ratio, 120 quick ones raise it */
const watchdog = (s, ms, cap) => { s = ms > 33 ? { ...s, slow: s.slow + 1, fast: 0 } : ms < 20 ? { ...s, slow: 0, fast: s.fast + 1 } : { ...s, slow: 0, fast: 0 };
  if (s.slow >= 30) return { dpr: Math.max(1, s.dpr - .25), slow: 0, fast: 0 };
  if (s.fast >= 120) return { dpr: Math.min(cap, s.dpr + .25), slow: 0, fast: 0 }; return s; };
/* the knowledge tree's fan blade, its lengths scaled to f1's tip radius and its span set from f1's hub to f1's tip (m) */
const S = F.rt / 1.985, k = a => a.map(x => x * S);
const BLADE = { radius: [0, .25, .5, .75, 1].map(t => F.rh * .97 + t * (F.rt - F.rh * .97)), chord: k([.46, .58, .66, .70, .66]), stagger: [16, 30, 44, 55, 63],
  camber: [42, 28, 16, 8, 3], tc: [.10, .07, .05, .035, .025], sweep: k([0, -.035, -.06, -.02, .10]), lean: k([0, .02, .05, .09, .15]) };
const PURE = { SLOW, POLAR, ZOOM, HOME, HOME2, RPM, speedAt, tipAt, meet, turnRate, orbit, zoomBy, keyView, watchdog, BLADE };
if (typeof document === 'undefined') { root.F1Fan3D = PURE; return; }

/* ---------- three.js, on first need ---------- */
const D = document, LP = root.LP, f = LP.f, P = root.F1P, CDN = 'https://cdn.jsdelivr.net/npm/three@0.147.0/';
const LIBS = [['build/three.min.js', 'sha384-vV17nr/rMaJqmeZkFUzXLpHdQ+ME5QHKdydaqqN+3Ga39RJlNrTatJxHwGV4ml2C'],
  ['examples/js/environments/RoomEnvironment.js', 'sha384-NG9Vjao8FDKsRPhzsQGvMRSCrkgzJlysZlYZ69P52mH1tEpkurCHq0M8jbSP7/gl']];
const script = ([path, integrity]) => new Promise((res, rej) => { const s = D.createElement('script'); s.src = CDN + path; s.integrity = integrity; s.crossOrigin = 'anonymous'; s.onload = res; s.onerror = () => { s.remove(); rej(new Error('three.js did not load')); }; D.head.append(s); });
const webgl = () => { try { const g = D.createElement('canvas').getContext('webgl2'); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (e) { return false; } };
let asked = null;
const ready = () => asked = asked || (async () => { if (!webgl()) return false; try { if (!root.THREE) await script(LIBS[0]); if (!root.THREE.RoomEnvironment) await script(LIBS[1]); return true; } catch (e) { asked = null; return false; } })();

/* ---------- the panel ---------- */
const CSS = `
.f3d-open{position:absolute;top:var(--sp-2);right:var(--sp-3);z-index:var(--z-hint);display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--ctl-h);padding:0 var(--sp-3);border-radius:var(--r-pill);border:1px solid var(--fun-fan,var(--ink-2));background:var(--stage-raise);color:var(--ink);font:500 15px var(--f-ui);cursor:pointer}
.f3d-open[hidden],.f3d[hidden],.f3d [hidden]{display:none}
.f3d-open svg,.f3d svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.f3d{position:absolute;top:0;left:0;bottom:0;width:calc(100% - var(--u-sheet-w));z-index:var(--z-panel);display:flex;flex-direction:column;overflow-y:auto;overscroll-behavior:contain;background:var(--stage);color:var(--ink);font:16px/1.4 var(--f-ui)}
.f3d-top{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-2);padding:var(--sp-2) var(--sp-3) 0 var(--sp-4)}
.f3d h2{margin:0;font:600 18px/1.3 var(--f-ui);color:var(--ink)}
.f3d button{display:inline-flex;align-items:center;justify-content:center;gap:var(--sp-2);min-width:var(--ctl-h);min-height:var(--ctl-h);padding:0 var(--sp-3);border-radius:var(--r-pill);border:1px solid var(--ink-2);background:transparent;color:var(--ink);font:500 15px var(--f-ui);cursor:pointer;touch-action:manipulation}
.f3d button.ic{padding:0}
.f3d{scroll-padding-top:290px}.f3d-fix{position:sticky;top:0;z-index:1;flex:1 0 auto;display:flex;flex-direction:column;background:var(--stage)}.f3d-side{display:contents}
.f3d-view{position:relative;flex:1 0 240px;min-height:240px;margin:var(--sp-1) var(--sp-3);border-radius:var(--r-m);cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.f3d-view:active{cursor:grabbing}
.f3d-view canvas{position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:inherit}
.f3d :is(button,input,.f3d-view):focus-visible,.f3d-open:focus-visible{outline:3px solid var(--focus);outline-offset:-1px}
.f3d-lost{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:var(--sp-3);background:var(--stage)}
.f3d-say{display:grid;align-items:center;min-height:42px;text-align:center;padding:0 var(--sp-3)}.f3d-say p{margin:0;font-size:15px}.f3d-hint{color:var(--ink-2)}
.f3d-turn{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;padding:var(--sp-2) var(--sp-3)}
.f3d-low{width:100%;max-width:620px;margin:0 auto;box-sizing:border-box;padding:var(--sp-2) var(--sp-4) var(--sp-4);display:grid;gap:var(--sp-2)}
.f3d-num{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 var(--sp-4);margin:0}
.f3d-num b{font:500 26px/1.2 var(--f-mono);color:var(--q-blade)}
.f3d-low p{margin:0}.f3d-sum,.f3d-snd{color:var(--ink-2);font-size:15px}.f3d-snd b{color:var(--ink);font-weight:600}
.f3d-low label{display:flex;justify-content:space-between;font-weight:500}
.f3d-low input{width:100%;height:var(--ctl-h);margin:0;accent-color:var(--q-blade);cursor:pointer;touch-action:pan-y}
.f3d-blade{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-3);min-height:var(--ctl-h)}
.f3d-blade button{flex:none}
.f3d:not(.tw) .tw-on,.f3d.tw .tw-off{display:none}
.f3d-l{position:absolute;left:0;top:0;font:600 17px/1 var(--f-ui);pointer-events:none;text-shadow:0 0 4px var(--stage),0 0 4px var(--stage),0 0 8px var(--stage)}
.f3d-num .f3d-b{color:var(--ink)}.f3d-why{min-height:4.2em}
.f3d-key{display:grid;gap:2px;font-size:15px}.f3d-key span{display:flex;justify-content:space-between}.f3d-key b{font:500 15px var(--f-mono)}
.q-a{color:var(--q-axial)}.q-b{color:var(--q-blade)}.q-w{color:var(--q-rel)}
@media (max-width:599.98px),(max-height:520px){.f3d{width:100%}}
@media (max-width:599.98px){.f3d-open{padding:0 10px;gap:6px;font-size:14px;right:var(--sp-2)}}
@media (min-width:1100px){.f3d{display:grid;grid-template:auto minmax(240px,1fr) auto / minmax(0,1fr) 300px;grid-template-areas:"top top" "fix low" "turn low"}.f3d-top{grid-area:top}.f3d-fix{grid-area:fix;position:static}.f3d-turn{grid-area:turn;padding-bottom:var(--sp-4)}.f3d-low{grid-area:low;align-self:center}}
@media (max-height:670px){.f3d{scroll-padding-top:270px}.f3d-view{flex-basis:220px;min-height:220px}}
@media (max-height:520px){.f3d{scroll-padding-top:200px}.f3d-view{flex-basis:140px;min-height:120px}}
@media (max-height:520px) and (min-width:560px){.f3d{display:grid;overflow:hidden;grid-template:auto minmax(0,1fr) / minmax(0,1fr) minmax(0,1fr);grid-template-areas:"top top" "fix side"}.f3d-top{grid-area:top}.f3d-fix{grid-area:fix;position:static;min-height:0}.f3d-side{grid-area:side;display:flex;flex-direction:column;overflow-y:auto;overscroll-behavior:contain}.f3d-turn{order:1}.f3d-low{flex:none}.f3d-low{align-self:start}}`;
const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const TURNS = [['left', 'Turn left', 'M15 5l-7 7 7 7', 'ArrowLeft'], ['right', 'Turn right', 'M9 5l7 7-7 7', 'ArrowRight'], ['up', 'Tip up', 'M5 15l7-7 7 7', 'ArrowUp'], ['down', 'Tip down', 'M5 9l7 7 7-7', 'ArrowDown'],
  ['out', 'Zoom out', 'M5 12h14', '-'], ['in', 'Zoom in', 'M5 12h14M12 5v14', '+'], ['reset', 'Back to the first view', 'M4 5v5h5M4.6 10A8 8 0 1 1 4 13', 'Home']];
const RM = () => matchMedia('(prefers-reduced-motion:reduce)').matches || D.documentElement.classList.contains('rm');
const phone = () => matchMedia('(max-width:599.98px),(max-height:520px)').matches;

let main, openB, box, view, canvas, G = null, v = { ...HOME }, rpm = RPM.start, angle = 0, spin = true, twist = false, at = 1, blade = null, tapR = null, raf = 0, tPrev = 0, dirty = true, seen = true, dog = null, ms = [];
const FOV = 30, home = () => ({ ...(twist ? HOME2 : HOME) });
const $ = s => box.querySelector(s), isOpen = () => !!box && !box.hidden;

/* ---------- the scene ---------- */
function build() {
  const T3 = root.THREE, JG = root.JetGeom, css = getComputedStyle(D.documentElement), token = (n, or) => new T3.Color(css.getPropertyValue(n).trim() || or);
  canvas = D.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); view.prepend(canvas);
  const r = new T3.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.outputEncoding = T3.sRGBEncoding; r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.localClippingEnabled = true;
  r.setClearColor(new T3.Color(getComputedStyle(box).backgroundColor), 1);   // the stage's colour, whatever look the page wears
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(FOV, 1, .1, 60), rotor = new T3.Group(); rotor.scale.z = -1;   // turned the way the lesson's triangle has it: the near blade moves down
  try { const pm = new T3.PMREMGenerator(r); scene.environment = pm.fromScene(new T3.RoomEnvironment(), .04).texture; pm.dispose(); } catch (e) {}
  const key = new T3.DirectionalLight(0xfff4e6, .9); key.position.set(-6, 8, 7); const rim = new T3.DirectionalLight(0xa9c8ff, .7); rim.position.set(6, 4, -8);
  scene.add(key, rim, new T3.HemisphereLight(0xcfd8e6, 0x1a1410, .35), rotor);
  const metal = (color, metalness, roughness, envMapIntensity, o) => new T3.MeshStandardMaterial({ color, metalness, roughness, envMapIntensity, ...o });
  const arr = JG.loftBlade(BLADE, 15, 14, { wrap: true }), geo = new T3.BufferGeometry(), body = new T3.Color('#8f969e'), edge = new T3.Color('#c9ced4');
  geo.setAttribute('position', new T3.Float32BufferAttribute(arr.pos, 3)); geo.setIndex(arr.idx); geo.setAttribute('color', new T3.Float32BufferAttribute(arr.lead.flatMap(l => (l ? edge : body).toArray()), 3)); geo.computeVertexNormals();
  const tint = getComputedStyle(D.body).getPropertyValue('--fun-fan').trim(), plain = new T3.Color(1, 1, 1); if (tint) plain.lerp(new T3.Color(tint), 1).multiplyScalar(1.35);   // the f1 look's blue for the fan, when the page has it
  const blades = new T3.InstancedMesh(geo, metal('#ffffff', 1, .34, .55, { vertexColors: true }), F.blades), m = new T3.Matrix4();
  for (let i = 0; i < F.blades; i++) { blades.setMatrixAt(i, m.makeRotationX(TAU * i / F.blades)); blades.setColorAt(i, plain); }
  /* the nose and the disc the blades stand on: the tree's nose line, brought to f1's hub radius */
  const x0 = -.27 * S, x1 = .27 * S, nose = [[-.94, 0], [-.89, .10], [-.74, .27], [-.54, .42], [-.34, .52], [-.27, .55]].map(([x, y]) => [x * S, y / .55 * F.rh * .9]), skin = JG.smoothLine(nose, []);
  const solid = (line, mat) => { const g = new T3.LatheGeometry(line.map(([x, y]) => new T3.Vector2(y, x)), 72); g.rotateZ(-Math.PI / 2); mat.side = T3.DoubleSide; rotor.add(new T3.Mesh(g, mat)); };
  solid(skin, metal('#22262c', 0, .5, .5)); solid([[x0, F.rh * .9], [x1, F.rh * 1.02], [x1, 0]], metal('#8f969e', 1, .34, 1.1));
  /* the painted spiral on the nose: ground crew see by it that the fan is turning */
  const swirl = [...Array(41)].map((_, i) => { const t = i / 40, x = nose[0][0] + (nose[5][0] - nose[0][0]) * (.06 + .8 * t), y = JG.radiusAt(skin, x) + .004, a = -t * TAU * .8; return new T3.Vector3(x, y * Math.cos(a), y * Math.sin(a)); });
  rotor.add(new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(swirl), 80, .016, 8), metal(0xf4f1ea, 0, .5, .5)));
  rotor.add(blades);
  /* the circle a tip travels, and the dot on the chosen blade's tip: the drawing's two marks */
  const q = token('--q-blade', '#56b4e9'), on = token('--accent', '#ff4f00').multiplyScalar(1.5);
  const lap = new T3.Mesh(new T3.TorusGeometry(F.rt * 1.012, .006, 8, 160), new T3.MeshBasicMaterial({ color: 0xc9ced4 })); lap.rotation.y = Math.PI / 2; scene.add(lap);
  const dot = new T3.Mesh(new T3.SphereGeometry(.05, 20, 14), new T3.MeshBasicMaterial({ color: q })); dot.visible = false; rotor.add(dot);
  /* the one blade of the twist, pointing at you: metal up to the cut, a ghost beyond it, the cut's own shape, and the three arrows */
  const below = new T3.Plane(new T3.Vector3(0, 0, -1), 1), above = new T3.Plane(new T3.Vector3(0, 0, 1), -1);
  const whole = new T3.Mesh(geo, metal(plain, 1, .34, .55, { vertexColors: true, clippingPlanes: [below], side: T3.DoubleSide })), ghost = new T3.Mesh(geo, metal(plain, 0, .6, .4, { transparent: true, opacity: .17, depthWrite: false, clippingPlanes: [above], side: T3.DoubleSide }));
  const cut = new T3.Mesh(new T3.BufferGeometry(), new T3.MeshBasicMaterial({ color: token('--accent', '#ff4f00').convertSRGBToLinear(), side: T3.DoubleSide, toneMapped: false }));
  const arrows = [['--q-axial', '#2bc49a'], ['--q-blade', '#56b4e9'], ['--q-rel', '#f0e442']].map(([n, or]) => { const g = new T3.Group(), mat = new T3.MeshBasicMaterial({ color: token(n, or).convertSRGBToLinear(), depthTest: false, transparent: true, toneMapped: false }), rod = new T3.Mesh(new T3.CylinderGeometry(.013, .013, 1, 10), mat), tip = new T3.Mesh(new T3.ConeGeometry(.042, .12, 16), mat); rod.renderOrder = tip.renderOrder = 9; g.add(rod, tip); g.userData = { rod, tip, mid: new T3.Vector3() }; scene.add(g); return g; });
  rotor.add(whole, ghost); scene.add(cut);
  G = { r, scene, cam, rotor, blades, dot, on, plain, below, above, whole, ghost, cut, arrows, ray: new T3.Raycaster(), T3 };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (G && G.r === r) { stop(); $('.f3d-lost').hidden = false; } });
  dog = { dpr: cap(), slow: 0, fast: 0 }; choose(blade, tapR); slide(at); size();
}
function drop() { if (!G) return; stop(); const g = G; G = null; g.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); }); g.r.dispose(); canvas.remove(); }
const cap = () => Math.min(root.devicePixelRatio || 1, phone() ? 1.5 : 2);
function size() { if (!G) return; const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return; G.r.setPixelRatio(dog.dpr); G.r.setSize(w, h, false); G.cam.aspect = w / h; ask(); }
function place() {
  const c = G.cam, half = Math.tan(FOV / 2 * DEG), dist = (twist ? .92 : F.rt * 1.14) / Math.sin(Math.atan(half * Math.min(1, c.aspect)));   // the whole circle, or the whole triangle, fits from every side
  const a = v.az * DEG, p = v.pol * DEG, o = twist ? [-.1, -.42, .92 + (meet(at).r - .92) * .7] : [0, 0, 0]; c.position.set(o[0] + dist * Math.sin(p) * Math.sin(a), o[1] + dist * Math.cos(p), o[2] + dist * Math.sin(p) * Math.cos(a)); c.lookAt(...o); c.zoom = v.zoom; c.updateProjectionMatrix();
}
const moving = () => !twist && spin && rpm > 0;
function frame(t) {
  raf = 0; if (!G || !isOpen() || D.hidden || !seen) return;
  const dt = tPrev ? t - tPrev : 0; tPrev = t;
  if (moving()) angle = (angle + turnRate(rpm) * Math.min(dt, 100) / 1000) % TAU;
  if (moving() && dt) { ms.push(dt); if (ms.length > 240) ms.shift(); const was = dog.dpr; dog = watchdog(dog, dt, cap()); if (dog.dpr !== was) { console.info('f1 fan: pixel ratio ' + dog.dpr); G.r.setPixelRatio(dog.dpr); G.r.setSize(view.clientWidth, view.clientHeight, false); } }
  G.rotor.rotation.x = twist ? Math.PI / 2 : angle; place(); G.r.render(G.scene, G.cam); if (twist) tags(); dirty = false; frames++;
  if (moving()) raf = requestAnimationFrame(frame); else tPrev = 0;
}
let frames = 0, shows = null;
const ask = () => { dirty = true; if (!raf && G && isOpen() && !D.hidden && seen) raf = requestAnimationFrame(frame); };
const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; tPrev = 0; };

/* ---------- one blade, from hub to tip ---------- */
const PER = .0025;   // metres of arrow for each m/s
function slide(t) {
  at = t; const { r, U, W, b } = meet(t), n = Math.round(t * 100), s = (r - BLADE.radius[0]) / (F.rt - BLADE.radius[0]);
  $('.f3d-b').textContent = `${f(b, 1)}°`; $('.f3d-tan').textContent = `tan β = U ÷ Cx = ${f(U, 1)} ÷ ${f(F.Cx, 1)}`;
  $('.f3d-place').textContent = `${f(r, 2)} m out`; $('#f3d-t').value = n; $('#f3d-t').setAttribute('aria-valuetext', `${n === 0 ? 'hub' : n === 100 ? 'tip' : n + ' percent out'}, ${f(r, 2)} metres from the middle: the air meets the blade at ${f(b, 1)} degrees`);
  $('.f3d-key').innerHTML = [['a', 'Cx: air along the engine', F.Cx], ['b', 'U: the blade, here', U], ['w', 'W₁: air, as the blade feels it', W]].map(([c, w, x]) => `<span class="q-${c}">${w}<b>${f(x, 1)} m/s</b></span>`).join('');
  $('.f3d-why').textContent = t < .3 ? 'Near the hub the blade is slow. The air comes in fairly straight, so the blade stands fairly straight too.' : t > .7 ? 'Out at the tip the blade is fast. The air seems to come from the side, so the blade leans over to meet it.' : 'In between, a bit of both. Further out is faster, so the blade leans a little more: that is the twist.';
  if (!G) return; const { T3 } = G, q = k => root.JetGeom.spanAt(BLADE[k], s), loop = root.JetGeom.section(q('chord'), q('stagger'), q('camber'), q('tc'), 14).loop.map(([x, y]) => [x + q('sweep'), r * Math.sin((y + q('lean')) / r)]);
  G.below.constant = r; G.above.constant = -r;
  const pos = [], N = loop.length; for (let i = 0; i < N / 2; i++) for (const k of [i, i + 1, N - i - 1, i, N - i - 1, N - i]) pos.push(...loop[k % N], r + .003);   // across the section, front to back
  G.cut.geometry.dispose(); G.cut.geometry = new T3.BufferGeometry(); G.cut.geometry.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
  /* the lesson's triangle, its corner on the blade's front edge: W₁ in, U down from there, Cx along the foot */
  const [x, y] = loop[0], P1 = new T3.Vector3(x, y, r), foot = new T3.Vector3(x, y - U * PER, r), O = new T3.Vector3(x - F.Cx * PER, y - U * PER, r);
  [[O, foot], [P1, foot], [O, P1]].forEach(([A, B], i) => { const g = G.arrows[i], { rod, tip, mid } = g.userData, len = A.distanceTo(B); g.position.copy(A); g.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), B.clone().sub(A).normalize()); rod.scale.y = len - .1; rod.position.y = (len - .1) / 2; tip.position.y = len - .06; mid.copy(A).lerp(B, .5); }); ask();
}
/* the arrows' names, beside them on the screen */
function tags() { const w = view.clientWidth, h = view.clientHeight, out = [[0, 20], [20, 0], [-22, -6]]; view.querySelectorAll('.f3d-l').forEach((e, i) => { const p = G.arrows[i].userData.mid.clone().project(G.cam); e.style.transform = `translate(${((p.x + 1) * w / 2 + out[i][0]).toFixed(1)}px,${((1 - p.y) * h / 2 + out[i][1]).toFixed(1)}px) translate(-50%,-50%)`; }); }
/* which of the two the panel shows */
function mode(t) { twist = t; v = home(); box.classList.toggle('tw', t); $('#f3d-h').textContent = t ? 'Why the blades twist' : 'ESN 011’s fan'; if (!G) return; G.blades.visible = !t; G.dot.visible = !t && blade != null; for (const o of [G.whole, G.ghost, G.cut, ...G.arrows]) o.visible = t; }

/* ---------- the words ---------- */
function words() {
  const u = tipAt(rpm), fast = u > F.a0;
  $('.f3d-u').textContent = `${f(u, 1)} m/s`; $('.f3d-n').textContent = `${f(rpm)} rpm`;
  $('.f3d-low.tw-off .f3d-sum').textContent = `πD × N ÷ 60 = ${f(F.lap, 2)} m × ${f(rpm)} ÷ ${F.A.S_PER_MIN}`;
  $('.f3d-snd').innerHTML = rpm === 0 ? 'The fan stands still.' : fast ? `<b>Faster than sound</b> in the still air outside (${f(F.a0, 1)} m/s).` : `Slower than sound (${f(F.a0, 1)} m/s). Can you make the tip beat it?`;
  $('#f3d-r').setAttribute('aria-valuetext', `${f(rpm)} rpm, tip speed ${f(u, 1)} metres per second, ${fast ? 'faster' : 'slower'} than sound`);
  const at = $('.f3d-at');
  /* the answer to a tap stands right under the fan, where a small phone shows it, in the place of the hint; what the hint said goes on below */
  $('.f3d-hint').hidden = blade != null; $('.f3d-more').textContent = `${blade == null ? '' : 'Drag to turn, pinch to zoom, double tap to reset. '}Drawn ${SLOW} times slower than life.`;
  at.textContent = blade == null ? '' : `Blade ${blade + 1} of ${F.blades}: tip ${f(u, 1)} m/s.` + (tapR ? ` Where you tapped, ${f(tapR, 2)}\u00a0m from the middle: ${f(speedAt(tapR, rpm), 1)}\u00a0m/s.` : '');
}
function choose(i, r) {
  blade = i; tapR = r == null ? null : r; words(); if (!G) return;
  for (let j = 0; j < F.blades; j++) G.blades.setColorAt(j, j === i ? G.on : G.plain); G.blades.instanceColor.needsUpdate = true;
  G.dot.visible = !twist && i != null; if (i != null) { const a = TAU * i / F.blades + BLADE.lean[4] / F.rt; G.dot.position.set(BLADE.sweep[4], F.rt * Math.cos(a), F.rt * Math.sin(a)); } ask();
}
function tapAt(x, y) {
  const b = view.getBoundingClientRect(), { T3, ray } = G; place(); if (twist) G.rotor.rotation.x = Math.PI / 2; G.cam.updateMatrixWorld(); G.rotor.updateMatrixWorld();
  ray.setFromCamera(new T3.Vector2((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2), G.cam);
  if (twist) { const h = ray.intersectObject(G.whole)[0]; if (h) slide(Math.round(clamp((Math.hypot(h.point.y, h.point.z) - F.rh) / (F.rt - F.rh), 0, 1) * 100) / 100); return; }
  const hit = ray.intersectObject(G.rotor, true).find(h => ![G.dot, G.whole, G.ghost].includes(h.object)); if (!hit) {   // between two blades: the nearer one, if the tap lies in the fan's ring
    const o = G.rotor.worldToLocal(ray.ray.intersectPlane(new T3.Plane(new T3.Vector3(1, 0, 0), 0), new T3.Vector3()) || new T3.Vector3()), r = Math.hypot(o.y, o.z);
    if (r > F.rh && r < F.rt * 1.03) choose((Math.round(Math.atan2(o.z, o.y) / TAU * F.blades) + F.blades) % F.blades, Math.min(r, F.rt)); return; }
  if (hit.object !== G.blades) return;
  choose(hit.instanceId, clamp(Math.hypot(hit.point.y, hit.point.z), F.rh, F.rt));
}
const press = key => key === 'Home' || key === '0' ? home() : keyView(v, key);
const look = n => { if (n) { v = n; ask(); } };
const spinSync = () => { const b = $('.f3d-spin'); b.querySelector('span').textContent = spin ? 'Stop' : 'Spin'; b.querySelector('path').setAttribute('d', spin ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z'); };

/* ---------- fingers, mouse and keys ---------- */
function hands() {
  const on = new Map(); let start = null, moved = false, lastTap = null;
  const gap = () => { const [a, b] = [...on.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  view.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button')) return; try { view.setPointerCapture(e.pointerId); } catch (x) {} on.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (on.size === 1) { start = { x: e.clientX, y: e.clientY }; moved = false; } else moved = true; });
  view.addEventListener('pointermove', e => { const p = on.get(e.pointerId); if (!p) return; const n = { x: e.clientX, y: e.clientY };
    if (on.size === 2) { const was = gap(); on.set(e.pointerId, n); look(zoomBy(v, gap() / was)); return; }
    if (!moved && Math.hypot(n.x - start.x, n.y - start.y) < 8) return;   // a tap may tremble
    const k = 200 / Math.max(260, view.clientHeight) / v.zoom; moved = true; on.set(e.pointerId, n); look(orbit(v, -(n.x - p.x) * k, -(n.y - p.y) * k)); });
  const up = e => { if (!on.delete(e.pointerId)) return; if (e.type !== 'pointerup' || moved || on.size || !G) return;
    const n = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    if (lastTap && n.t - lastTap.t < 320 && Math.hypot(n.x - lastTap.x, n.y - lastTap.y) < 28) { lastTap = null; look(home()); return; }
    lastTap = n; tapAt(n.x, n.y); };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('dblclick', e => { if (e.target.closest('button') || !G) return; lastTap = null; look(home()); });   // Safari on a phone sends a quick double tap as one touch and this
  view.addEventListener('wheel', e => { if (!e.ctrlKey && D.activeElement !== view) return; e.preventDefault(); look(zoomBy(v, Math.exp(-e.deltaY * .003))); }, { passive: false });   // a plain wheel scrolls, until the fan is chosen
  view.addEventListener('gesturestart', e => e.preventDefault());   // Safari's own page zoom
  view.addEventListener('keydown', e => { if (e.target !== view || e.ctrlKey || e.metaKey || e.altKey) return; const n = press(e.key); if (n) { e.preventDefault(); look(n); } });
}

/* ---------- open and close ---------- */
function make() {
  box = D.createElement('section'); box.className = 'f3d'; box.id = 'f3d'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'f3d-h');
  box.innerHTML = `<div class="f3d-top"><h2 id="f3d-h" tabindex="-1">ESN 011’s fan</h2><button type="button" class="ic f3d-x" aria-label="Close the 3D fan">${I('M6 6l12 12M18 6L6 18')}</button></div>
  <div class="f3d-fix"><div class="f3d-view" tabindex="0" role="application" aria-label="3D fan. Arrow keys turn it, plus and minus zoom, Home goes back to the first view."><span class="f3d-l q-a tw-on" aria-hidden="true">Cx</span><span class="f3d-l q-b tw-on" aria-hidden="true">U</span><span class="f3d-l q-w tw-on" aria-hidden="true">W₁</span><div class="f3d-lost" hidden><p>The 3D view stopped.</p><button type="button">Reload view</button></div></div>
  <div class="f3d-say"><p class="tw-on">One blade, cut where you choose. Slide from hub to tip, or tap the blade.</p><p class="f3d-hint tw-off">Tap a blade to follow its tip. Drag to turn, pinch to zoom, double tap to reset.</p><p class="f3d-at tw-off" role="status"></p></div></div><div class="f3d-side">
  <div class="f3d-turn" role="group" aria-label="Turn and zoom">${TURNS.map(([id, name, d]) => `<button type="button" class="ic" data-t="${id}" aria-label="${name}">${I(d)}</button>`).join('')}</div>
  <div class="f3d-low tw-on"><p class="f3d-num"><span>The air meets the blade at β</span><b class="f3d-b"></b></p><p class="f3d-sum f3d-tan"></p>
  <div><label for="f3d-t"><span>From hub to tip</span><span class="f3d-place"></span></label><input id="f3d-t" type="range" min="0" max="100" step="5"></div>
  <p class="f3d-why"></p><p class="f3d-key"></p><div class="f3d-blade"><button type="button" class="f3d-hub">Hub</button><button type="button" class="f3d-tip">Tip</button></div></div>
  <div class="f3d-low tw-off"><p class="f3d-num"><span>Tip speed</span><b class="f3d-u"></b></p><p class="f3d-sum"></p>
  <div><label for="f3d-r"><span>Fan speed N</span><span class="f3d-n"></span></label><input id="f3d-r" type="range" min="${RPM.min}" max="${RPM.max}" step="${RPM.step}" value="${rpm}"></div>
  <p class="f3d-snd"></p><div class="f3d-blade"><p class="f3d-more"></p></div>
  <div class="f3d-blade"><button type="button" class="f3d-next">Next blade</button><button type="button" class="f3d-spin">${I('')}<span></span></button></div></div></div>`;
  main.append(box); view = $('.f3d-view'); hands();
  $('.f3d-x').onclick = () => close(true);
  box.querySelectorAll('[data-t]').forEach(b => { const key = TURNS.find(t => t[0] === b.dataset.t)[3]; b.onclick = () => { let n = v; for (let i = 0; i < (key.startsWith('Arrow') ? 3 : 1); i++) { v = n; n = press(key); } look(n); }; });   // a press turns 15°
  $('#f3d-t').oninput = e => slide(+e.target.value / 100); $('.f3d-hub').onclick = () => slide(0); $('.f3d-tip').onclick = () => slide(1);
  $('#f3d-r').oninput = e => { rpm = +e.target.value; words(); ask(); };
  $('.f3d-next').onclick = () => choose(blade == null ? 0 : (blade + 1) % F.blades);
  $('.f3d-spin').onclick = () => { spin = !spin; tPrev = 0; spinSync(); ask(); };
  $('.f3d-lost button').onclick = () => { drop(); $('.f3d-lost').hidden = true; build(); mode(twist); view.focus({ preventScroll: true }); };
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } });
  new ResizeObserver(() => { cover(); size(); }).observe(view);
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) ask(); else stop(); }).observe(view);
  D.addEventListener('visibilitychange', () => { if (D.hidden) stop(); else ask(); });
}
/* on a phone the panel lies over the sheet, so the sheet is out of reach until it closes; the stage under it always is */
const cover = () => { const o = isOpen(); D.getElementById('u-stage').inert = o; D.getElementById('u-sheet').inert = o && phone(); };
function open() {
  if (!box) make(); if (root.__lesson) root.__lesson.pause();
  box.hidden = false; spin = !RM(); spinSync(); words(); cover();
  shows = pic(); mode(shows === P.end); slide(at = twist ? 0 : at);
  try { if (!G) { build(); mode(twist); } else size(); ask(); } catch (e) { drop(); close(true); openB.remove(); openB = null; return; }   // the drawing is still there
  $('#f3d-h').focus({ preventScroll: true });
}
function close(back) { if (!isOpen()) return; box.hidden = true; stop(); cover(); if (back && openB && !openB.hidden) openB.focus({ preventScroll: true }); }

/* ---------- which step: the button follows the picture ---------- */
const pic = () => { const l = root.__lesson; if (!l || l.ended() || D.body.dataset.route !== 'watch') return null; const b = l.B[l.idx()] || {}; return b.drawn || b.pic; };
const here = () => { const p = pic(); return !!p && [P.fan, P.units, P.end].includes(p); };
function sync() {
  const h = here(); if (isOpen() && pic() !== shows) close(false);   // another step: the panel was the last one's
  if (!h) { if (openB) openB.hidden = true; close(false); return; }
  ready().then(ok => { if (!ok || !here()) return; if (openB === null) return;
    if (!openB) { openB = D.createElement('button'); openB.type = 'button'; openB.className = 'f3d-open'; openB.setAttribute('aria-haspopup', 'dialog'); openB.innerHTML = I('M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5') + 'Open in 3D'; openB.onclick = open; D.getElementById('u-stage').append(openB); }
    openB.hidden = false; });
}
function start() {
  main = D.getElementById('u-main'); if (!main || !root.JetGeom) return;   // the unit page only
  const st = D.createElement('style'); st.textContent = CSS; D.head.append(st);
  const pic = D.querySelector('#u-ws .pic'); if (!pic) return;
  new MutationObserver(sync).observe(pic, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(sync).observe(D.body, { attributes: true, attributeFilter: ['data-route'] });
  addEventListener('hashchange', sync); sync();
}
root.F1Fan3D = { ...PURE, open, close, state: () => ({ open: isOpen(), twist, at, v: { ...v }, rpm, angle, spin, blade, tapR, frames, running: !!raf, ms: ms.slice(), dpr: dog && dog.dpr, tris: G ? G.r.info.render.triangles : 0, calls: G ? G.r.info.render.calls : 0,
  arrows: G && twist ? G.arrows.map(g => g.updateMatrixWorld() || [g.position, g.localToWorld(new G.T3.Vector3(0, g.userData.tip.position.y + .06, 0))].map(p => p.toArray())) : null })   /* foot and point of Cx, U, W₁, as drawn */ };
if (D.readyState === 'complete') start(); else addEventListener('load', () => setTimeout(start, 0));
})(typeof window !== 'undefined' ? window : globalThis);
