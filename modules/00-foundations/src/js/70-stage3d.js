/* ================================================================
   70 the stage: one facade (STAGE) over the 3D renderer (three.js r147)
   and the 2D drawing. Every lesson talks only to STAGE.
   ================================================================ */
let T3 = null;
const G = { ok: false, find: null, props: {}, labels: [], anchors: {}, flight: null, pose: null, userMoved: false, tris: 0, calls: 0, explode: 0, explodeT: 0, spin: { lp: 0, hp: 0 }, last: 0 };
const AXY = 2.4; /* engine axis height (m) */
const RR = () => (S.route === 'capstone' && STAGE.st.capRoute) || (G.find === S.route && S.beat === 2 ? 'home' : S.route); /* 'Find it on me' on a prop route shows the engine */
const EX = u => (u - 200) / 100; /* 2D centimetres -> 3D metres along the axis */
const POSES = {
  home: { t: [1.05, AXY + .35, 0], az: 34, el: 11, w: 8.6, h: 5.4 },
  f1: { t: [-1.5, AXY, 0], az: 74, el: 6, w: 3.6, h: 3.6 },
  f2: { t: [2.2, 2.1, .6], az: 10, el: 9, w: 10.4, h: 5.6 },
  f5: { t: [1.2, 2.7, 0], az: 0, el: 4, w: 8.6, h: 5.2 },
  f3: { t: [-1.0, AXY + .9, .45], az: 68, el: 50, w: 3.8, h: 3.6 },
  f4: { t: [1.2, AXY, 0], az: 6, el: 6, w: 8.4, h: 4.4 },
  f6: { t: [0, .68, 4.0], az: 36, el: 14, w: 1.9, h: 1.75 },
  f7: { t: [0, 0, 18], az: 20, el: 40, w: 18.4, h: 10.2 },
  f9: { t: [-7.4, 3.2, 0], az: 24, el: 6, w: 3.6, h: 6.6 },
  f10: { t: [0, .78, -7], az: 40, el: 16, w: 2.6, h: 1.95 },
  f8: { t: [0, .5, -12], az: 14, el: 34, w: 3.4, h: 2.0 },
  f13: { t: [.45, .5, 10], az: 18, el: 40, w: 8.4, h: 5.4 },
  f11: { t: [6.1, .74, 0], az: 14, el: 9, w: 2.6, h: 1.8 },
  f12: { t: [-6, .8, -6], az: 12, el: 10, w: 1.4, h: .9 },
  homeFan: { t: [FANX + .2, AXY + .1, 0], az: 66, el: 8, w: 3.9, h: 3.7 },
  capstone: { t: [1.2, AXY * 1.133 + .3, 0], az: 34, el: 11, w: 10.8, h: 6.8 }, lab: { t: [1.05, AXY + .35, 0], az: 34, el: 11, w: 8.6, h: 5.4 }
};
/* home hotspots: 3D anchors (§5.5), each on the part that asks the question */
const ANCH3 = { f1: [FANX, AXY + RT3 - .04, .26], f2: [.85, AXY + 2.0, .14], f5: [.2, AXY + 2.55, 0], f3: [FANX, AXY + .26, .97], f4: [1.9, AXY + .12, .18], f6: [-.63, AXY + 1.12, .62], f7: [.22, AXY + .26, .22], f9: [KX(-3.0), AXY - 1.62, .52], f10: [.1, AXY + .52, .3], f8: [3.55, AXY + .72, .3], f13: [KX(-4.62), AXY - 1.0, 1.32], f11: [FANX, AXY + .48, .28], f12: [2.25, AXY + .62, .26] };
const HSPART = { f1: 'fantip', f2: 'pipe', f5: 'pylon', f3: 'fan', f4: 'lpshaft', f6: 'ogv', f7: 'disc', f9: 'fadec', f10: 'lip', f8: 'nozzle', f13: 'nacelle', f11: 'fan', f12: 'turbine' };
const PART3 = {};
function col(h) { return new T3.Color(h).convertSRGBToLinear(); }
function stdMat(c, o = {}) { return new T3.MeshStandardMaterial(Object.assign({ color: col(c), metalness: .55, roughness: .42 }, o)); }
function lathe(pts, seg, phi0, phiL) { const g = new T3.LatheGeometry(pts.map(([x, r]) => new T3.Vector2(Math.max(r, 1e-4), x)), seg, phi0 || 0, phiL || 2 * PI); g.rotateZ(-PI / 2); return g; }
function tagPart(o, part) { o.traverse(c => { if (c.isMesh) { c.userData.part = part; PART3[part] = PART3[part] || []; PART3[part].push(c); } }); return o; }
/* ---------- props ---------- */
function buildTank() {
  const g = new T3.Group(); const glass = new T3.Mesh(new T3.CylinderGeometry(.6, .6, 1.2, 48, 1, true), new T3.MeshPhysicalMaterial({ color: col('#ffffff'), transparent: true, opacity: .18, roughness: .05, metalness: 0, side: T3.DoubleSide })); glass.position.y = .62; g.add(tagPart(glass, 'tank'));
  [.02, 1.22].forEach(y => { const c = new T3.Mesh(new T3.CylinderGeometry(.63, .63, .05, 48), mat3('steel')); c.position.y = y; g.add(tagPart(c, 'tank')); });
  const fl = new T3.Mesh(new T3.CylinderGeometry(.57, .57, 1, 48), new T3.MeshStandardMaterial({ color: col('#3f9cff'), transparent: true, opacity: .62, roughness: .25, emissive: col('#0c2a55'), emissiveIntensity: .5 })); fl.position.y = .55; g.add(fl); g.userData.fluid = fl;
  g.add(contactShadow(1.8, 1.8, .8)); g.position.set(5.9, 0, 1.7); return g;
}
function buildBlade6() { const g = bladeOnDisc({ n: 1, own: true }); const m = g.userData.blades[0]; m.material = new T3.MeshStandardMaterial({ color: col('#b8bec6'), metalness: .9, roughness: .33, side: T3.DoubleSide }); g.userData.mesh = m; g.userData.base = Float32Array.from(m.geometry.attributes.position.array); g.position.set(0, -.19, 4.0); const sh = contactShadow(1.4, 1.0, .8); sh.position.y = .194; g.add(sh); return g; }
function buildRotor() {
  const g = new T3.Group(); g.position.set(0, -.17, -7);
  const r = bladeOnDisc({ n: 3 }); g.add(r); g.userData.r = r;
  G.rotorMat = new T3.MeshStandardMaterial({ color: col('#c9ced4'), metalness: .85, roughness: .3, side: T3.DoubleSide, clippingPlanes: [] });
  const mid = r.userData.blades[1]; mid.material = G.rotorMat; g.userData.blade = mid.parent; g.userData.mid = mid;
  /* the casing segment over the tips (glass, so the gap shows) */
  const cas = new T3.Mesh(lathe([[-.3, 1.505 * FS3], [.3, 1.505 * FS3], [.3, 1.56 * FS3], [-.3, 1.56 * FS3], [-.3, 1.505 * FS3]], 24, -PI / 2 - .5, 1.0), new T3.MeshStandardMaterial({ color: col('#f4f1ea'), transparent: true, opacity: .28, side: T3.DoubleSide, depthWrite: false })); cas.rotation.x = 0; g.add(cas); g.userData.casing = cas;
  /* the section at the slice: a filled accent cap with an outline */
  const capM = new T3.Mesh(new T3.BufferGeometry(), new T3.MeshBasicMaterial({ color: col('#ff4f00'), side: T3.DoubleSide })); const capL = new T3.LineLoop(new T3.BufferGeometry(), new T3.LineBasicMaterial({ color: col('#fff1d6') }));
  g.userData.capM = capM; g.userData.capL = capL; mid.parent.add(capM); mid.parent.add(capL);
  const sh = contactShadow(1.6, 1.2, .8); sh.position.y = .174; g.add(sh);
  return g;
}
function sectionAt(s) { /* the fan blade's section at span fraction s, in the blade frame (a, r, b) */
  const K = FAN_SECS3.length, f = clamp(s, 0, 1) * (K - 1), i = Math.min(K - 2, Math.floor(f)), t = f - i; const v = {}; ['r', 'chord', 'stagger', 'camber', 'tc', 'sweep'].forEach(k => { const g = j => (FAN_SECS3[clamp(j, 0, K - 1)][k] || 0); const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); v[k] = .5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t); });
  return { r: v.r, pts: section(v.chord, v.stagger, v.camber, v.tc, 16).map(([a, b]) => [a + v.sweep, b]) };
}
function buildCube() {
  const g = new T3.Group(); g.position.set(6.55, 1.0, 0);
  const c = new T3.Mesh(new T3.BoxGeometry(.5, .5, .5), new T3.MeshStandardMaterial({ color: col('#a7adb5'), metalness: .75, roughness: .32, transparent: true, opacity: .9 })); g.add(tagPart(c, 'disc')); g.userData.cube = c;
  const ed = new T3.LineSegments(new T3.EdgesGeometry(c.geometry), new T3.LineBasicMaterial({ color: col('#f4f1ea') })); c.add(ed);
  /* where the cube comes from: the root of the engine's fan blade, in its disc slot */
  const bd = bladeOnDisc({ n: 1 }); (bd.userData.blades || []).forEach(b => tagPart(b, 'fan')); bd.scale.setScalar(.82); bd.position.set(-.95, -1.0 - .16, 0); g.add(bd);
  const mk = new T3.Mesh(new T3.BoxGeometry(.06, .06, .06), new T3.MeshBasicMaterial({ color: col('#ff4f00') })); mk.position.set(-.95, -1.0 - .16 + .5 * .82, 0); g.add(mk);
  const ld = new T3.Line(new T3.BufferGeometry().setFromPoints([mk.position.clone(), new T3.Vector3(-.3, -.12, 0)]), new T3.LineDashedMaterial({ color: col('#ff7a3d'), dashSize: .04, gapSize: .03 })); ld.computeLineDistances(); g.add(ld);
  const sh = contactShadow(1.8, 1.0, .7); sh.position.set(-.7, -.996, 0); g.add(sh);
  return g;
}
function buildTerrain() {
  const g = new T3.Group(); g.position.set(0, 0, 10); const N = G.tier === 'low' ? 80 : 128, W = 6, Hh = 4.5;
  const geo = new T3.PlaneGeometry(W, Hh, N, N); geo.rotateX(-PI / 2); const p = geo.attributes.position, hv = [];
  for (let i = 0; i < p.count; i++) { const x = (p.getX(i) + W / 2) / W, y = 1 - (p.getZ(i) + Hh / 2) / Hh, f = land(x, y); p.setY(i, Math.min(1.6, (f - 99) * .03)); hv.push(f); }
  geo.setAttribute('fval', new T3.Float32BufferAttribute(hv, 1)); geo.computeVertexNormals();
  /* colour ramp and iso-lines in the fragment shader: no banding */
  const mt = new T3.MeshStandardMaterial({ roughness: .85, metalness: 0, transparent: true, opacity: 1 });
  mt.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, mt.userData.u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float fval; varying float vF; varying vec2 vXY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = fval; vXY = vec2((position.x + 3.) / 6., 1. - (position.z + 2.25) / 4.5);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying float vF; varying vec2 vXY; uniform float uFog; uniform int uN; uniform vec3 uSeen[24];
vec3 rampC(float t){ t=clamp(t,0.,1.); vec3 a=vec3(.247,.612,1.),b=vec3(.561,.816,1.),c=vec3(1.,.851,.627),d=vec3(1.,.604,.235),e=vec3(1.,.31,0.);
 if(t<.25) return mix(a,b,t/.25); if(t<.5) return mix(b,c,(t-.25)/.25); if(t<.75) return mix(c,d,(t-.5)/.25); return mix(d,e,(t-.75)/.25); }`).replace('vec4 diffuseColor = vec4( diffuse, opacity );', `float tt = clamp((vF - 99.) / 60., 0., 1.); vec3 rc = rampC(.05 + tt * .9); rc = pow(rc, vec3(2.2)) * .62;
 float lv = (vF - 96.) / 2.; float fw = fwidth(lv); float iso = 1. - smoothstep(0., fw * 1.2, abs(fract(lv + .5) - .5)); rc = mix(rc, vec3(.03, .035, .045), iso * .55);
 float clr = 0.; for (int i = 0; i < 24; i++) { if (i >= uN) break; vec3 q = uSeen[i]; clr = max(clr, 1. - smoothstep(q.z * .45, q.z, distance(vXY, q.xy))); }
 rc = mix(rc, vec3(.012, .014, .018), uFog * (1. - clr));
 vec4 diffuseColor = vec4( rc, opacity );`);
  };
  mt.userData.u = { uFog: { value: 0 }, uN: { value: 0 }, uSeen: { value: Array.from({ length: 24 }, () => new T3.Vector3()) } };
  mt.extensions = { derivatives: true };
  G.terrMat = mt; g.add(new T3.Mesh(geo, mt));
  const ball = new T3.Mesh(new T3.SphereGeometry(.09, 24, 16), new T3.MeshStandardMaterial({ color: col('#ff4f00'), emissive: col('#ff4f00'), emissiveIntensity: .5 })); g.add(ball); g.userData.ball = ball;
  const wall = new T3.Mesh(new T3.PlaneGeometry(Hh, 1.8), new T3.MeshBasicMaterial({ color: col('#ff4f00'), transparent: true, opacity: .25, side: T3.DoubleSide, depthWrite: false })); wall.rotation.y = PI / 2; wall.position.set(-W / 2 + .7 * W, .9, 0); g.add(wall); g.userData.wall = wall;
  /* the design itself, floating above the map: fan diameter grows with D, the core lengthens with pressure ratio */
  const eng = new T3.Group(); const nl = wallLoop([[-.8, .95], [-.3, 1.0], [.5, .96], [.8, .86]], .07, 1); eng.add(tagPart(new T3.Mesh(revolveLoop(nl, 0, 360, 40, true), mat3('composite')), 'nacelle')); const fd = new T3.Mesh(new T3.CircleGeometry(.93, 36), mat3('tiDark')); fd.rotation.y = -PI / 2; fd.position.x = -.3; eng.add(fd);
  const bl = new T3.InstancedMesh(new T3.BoxGeometry(.03, .7, .2), mat3('ti'), 16), M4 = new T3.Matrix4(), Q = new T3.Quaternion(); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; Q.setFromEuler(new T3.Euler(a, .5, 0, 'XYZ')); M4.compose(new T3.Vector3(-.42, Math.cos(a) * .55, Math.sin(a) * .55), Q, new T3.Vector3(1, 1, 1)); bl.setMatrixAt(i, M4); } eng.add(bl);
  const sp = new T3.Mesh(new T3.ConeGeometry(.2, .4, 24), mat3('spinner')); sp.rotation.z = PI / 2; sp.position.x = -.6; eng.add(sp);
  const core = new T3.Mesh(new T3.CylinderGeometry(.42, .3, 1, 28, 1, true), mat3('nickel')); core.rotation.z = PI / 2; core.position.x = 1.1; eng.add(core); g.userData.core = core;
  eng.rotation.y = .8; eng.scale.setScalar(.5); eng.position.set(3.6, 1.1, -1.2); g.add(eng); g.userData.eng = eng;
  /* the run itself, drawn on the ground: a downhill path, or the swarm's dots */
  const tg = new T3.BufferGeometry(); tg.setAttribute('position', new T3.Float32BufferAttribute(new Float32Array(2500 * 3), 3)); const trail = new T3.Line(tg, new T3.LineBasicMaterial({ color: col('#f4f1ea'), toneMapped: false })); trail.renderOrder = 2; g.add(trail);
  const sg = new T3.BufferGeometry(); sg.setAttribute('position', new T3.Float32BufferAttribute(new Float32Array(24 * 3), 3)); const dots = new T3.Points(sg, new T3.PointsMaterial({ color: col('#f4f1ea'), size: .16, toneMapped: false })); g.add(dots);
  g.userData.trail = trail; g.userData.dots = dots;
  g.userData.W = W; g.userData.H = Hh; return g;
}
function miniEngineGeo() { const nl = wallLoop([[-.5, .3], [-.2, .33], [.3, .31], [.5, .26]], .035, 1); return revolveLoop(nl, 0, 360, 18, true); }
function buildFleet() { const g = new T3.Group(); g.position.set(0, 0, 18); const geo = miniEngineGeo(); const m = new T3.InstancedMesh(geo, new T3.MeshStandardMaterial({ color: col('#ffffff'), metalness: .3, roughness: .5, side: T3.DoubleSide }), 100); const fan = new T3.InstancedMesh(new T3.CircleGeometry(.3, 16).rotateY(-PI / 2), mat3('tiDark'), 100); const M4 = new T3.Matrix4(); for (let i = 0; i < 100; i++) { M4.makeTranslation(((i % 10) - 4.5) * 1.3, .36, (Math.floor(i / 10) - 4.5) * 1.0); m.setMatrixAt(i, M4); m.setColorAt(i, col('#c9ced4')); M4.makeTranslation(((i % 10) - 4.5) * 1.3 - .3, .36, (Math.floor(i / 10) - 4.5) * 1.0); fan.setMatrixAt(i, M4); } g.add(tagPart(m, 'nacelle')); g.add(fan); const sh = contactShadow(14, 11, .7); g.add(sh); g.userData.m = m; return g; }
function buildNozzle() { const g = new T3.Group(); g.position.set(0, .6, -12); const pts = []; for (let i = 0; i <= 40; i++) { const x = i / 40 * 3, A = 1 + 1.4 * Math.pow(x - 1, 2) * (x > 1 ? 1 : 2.2); pts.push([x - 1.5, .28 * Math.sqrt(A)]); } const geo = lathe(pts, 48, 0, PI); const cols = new Float32Array(geo.attributes.position.count * 3).fill(.6); geo.setAttribute('color', new T3.BufferAttribute(cols, 3)); const m = new T3.Mesh(geo, new T3.MeshStandardMaterial({ vertexColors: true, side: T3.DoubleSide, roughness: .5, metalness: .2 })); g.add(tagPart(m, 'nozzle')); g.userData.m = m; const ring = new T3.Mesh(new T3.TorusGeometry(.4, .02, 8, 48), new T3.MeshBasicMaterial({ color: col('#ff4f00') })); ring.rotation.y = PI / 2; g.add(ring); g.userData.ring = ring; const sh = contactShadow(3.6, 1.4, .7); sh.position.y = -.596; g.add(sh); return g; }
function buildTurb() { const g = new T3.Group(); g.position.set(-6, .8, -6); const geo = new T3.BoxGeometry(1.2, .6, .2, 48, 1, 1); const cols = new Float32Array(geo.attributes.position.count * 3).fill(.5); geo.setAttribute('color', new T3.BufferAttribute(cols, 3)); const m = new T3.Mesh(geo, new T3.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); m.add(new T3.LineSegments(new T3.EdgesGeometry(geo), new T3.LineBasicMaterial({ color: col('#f4f1ea'), transparent: true, opacity: .5 }))); g.add(tagPart(m, 'turbine')); g.userData.m = m; const sh = contactShadow(1.6, .7, .6); sh.position.y = -.796; g.add(sh);
  /* the hook's two steaks, 2 cm and 4 cm, heated through their thickness (vertical) */
  g.userData.steaks = [[.15, -.36], [.3, .36]].map(([h, x]) => { const sg = new T3.BoxGeometry(.6, h, .4, 1, 24, 1); sg.setAttribute('color', new T3.BufferAttribute(new Float32Array(sg.attributes.position.count * 3).fill(.5), 3)); const sm2 = new T3.Mesh(sg, m.material); sm2.add(new T3.LineSegments(new T3.EdgesGeometry(sg), m.children[0].material)); sm2.position.set(x, -.3 + h / 2, 0); sm2.userData.h = h; g.add(sm2); return sm2; });
  return g; }
/* temperature → linear vertex colour on the learner's own scale: 20 °C cold blue to 600 °C hot orange */
const heatCol = (ca, i, T) => { const c = rampRGB(.02 + .8 * clamp((T - 20) / 580, 0, 1)); ca.setXYZ(i, Math.pow(c[0] / 255, 2.2), Math.pow(c[1] / 255, 2.2), Math.pow(c[2] / 255, 2.2)); };
const STEAKB = sineCoeffs(SHAPES.hotfaces, 30); const steakU = (y, tt) => { if (tt <= 0) return y <= .02 || y >= .98 ? 600 : 20; let s = 0; for (let k = 1; k <= 30; k += 2) s += STEAKB[k - 1] * Math.sin(k * PI * y) * Math.exp(-k * k * tt); return 600 + 580 * s; };
function buildAtmos() {
  const g = new T3.Group(); g.position.set(-7.5, 0, 0); const r = rng(5), pos = []; for (let i = 0; i < 420; i++) { const u = r(); const h = -Math.log(1 - u * (1 - Math.exp(-15 / 7))) * 7; pos.push((r() - .5) * 1.4, h * .4, (r() - .5) * 1.4); }
  const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.add(new T3.Points(geo, new T3.PointsMaterial({ color: col('#3f9cff'), size: .05, transparent: true, opacity: .85 })));
  /* the altitude scale: a ruler with a tick every kilometre, the tropopause as a plane at 11 km */
  const pole = new T3.Mesh(new T3.CylinderGeometry(.012, .012, 6, 6), new T3.MeshBasicMaterial({ color: col('#f4f1ea'), transparent: true, opacity: .7 })); pole.position.set(-.95, 3, 0); g.add(pole);
  const tk = []; for (let k = 0; k <= 15; k++) { const y = k * .4, w = k % 5 ? .06 : .14; tk.push(new T3.Vector3(-.95, y, 0), new T3.Vector3(-.95 + w, y, 0)); } g.add(new T3.LineSegments(new T3.BufferGeometry().setFromPoints(tk), new T3.LineBasicMaterial({ color: col('#f4f1ea') })));
  const tp = new T3.Mesh(new T3.PlaneGeometry(1.8, 1.8), new T3.MeshBasicMaterial({ color: col('#ff9a3c'), transparent: true, opacity: .14, side: T3.DoubleSide, depthWrite: false })); tp.rotation.x = -PI / 2; tp.position.y = 4.4; g.add(tp);
  const eg = new T3.Group(); const e = new T3.Mesh(miniEngineGeo(), mat3('composite')); eg.add(e); const fd = new T3.Mesh(new T3.CircleGeometry(.3, 16), mat3('tiDark')); fd.rotation.y = -PI / 2; fd.position.x = -.3; eg.add(fd); eg.scale.setScalar(.45); g.add(eg); g.userData.eng = eg;
  g.add(contactShadow(1.8, 1.8, .6)); return g;
}
const PROPS = { tank: buildTank, blade6: buildBlade6, rotor: buildRotor, cube: buildCube, terrain: buildTerrain, fleet: buildFleet, nozzle: buildNozzle, turb: buildTurb, atmos: buildAtmos };
const ROUTE_PROPS = { f2: ['tank'], f6: ['blade6'], f10: ['rotor'], f11: ['cube'], f13: ['terrain'], f7: ['fleet'], f8: ['nozzle'], f12: ['turb'], f9: ['atmos'] };
const PROP_ONLY = ['f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'f12', 'f13'];
function prop(k) { if (!G.props[k]) { G.props[k] = PROPS[k](); G.scene.add(G.props[k]); } return G.props[k]; }
/* arrows pool with DOM labels */
function mkArrow() { const g = new T3.Group(); const m = new T3.MeshBasicMaterial({ color: col('#ffffff'), depthTest: true }); const sh = new T3.Mesh(new T3.CylinderGeometry(.025, .025, 1, 10), m); sh.position.y = .5; const hd = new T3.Mesh(new T3.ConeGeometry(.07, .18, 14), m); g.add(sh); g.add(hd); g.userData = { sh, hd, m }; g.visible = false; G.scene.add(g); return g; }
function setArrow(i, from, vec, color, label, cls) {
  const a = G.arrows[i] || (G.arrows[i] = mkArrow()); const L = Math.hypot(vec[0], vec[1], vec[2]); a.visible = L > 1e-4; if (!a.visible) { G.alab[i] = null; return; }
  a.position.set(from[0], from[1], from[2]); a.userData.m.color.set(color); const hl = Math.min(.18, L * .4); a.userData.sh.scale.y = Math.max(1e-3, L - hl); a.userData.sh.position.y = (L - hl) / 2; a.userData.hd.position.y = L - hl / 2; a.userData.hd.scale.setScalar(hl / .18);
  const dir = new T3.Vector3(vec[0], vec[1], vec[2]).normalize(); a.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), dir);
  G.alab[i] = label ? { p: [from[0] + vec[0] * .6, from[1] + vec[1] * .6, from[2] + vec[2] * .6], t: label, cls: cls || '' } : null;
}
function hideArrows(from = 0) { for (let i = from; i < G.arrows.length; i++) { if (G.arrows[i]) G.arrows[i].visible = false; G.alab[i] = null; } }

/* ---------- renderer ---------- */
function init3D() {
  T3 = W_.THREE; if (!T3 || !T3.WebGLRenderer) throw new Error('THREE missing');
  const cv = D_.createElement('canvas'); cv.id = 'gl'; cv.setAttribute('aria-hidden', 'true'); $('#stage').insertBefore(cv, $('#s2d'));
  const r = new T3.WebGLRenderer({ canvas: cv, antialias: G.tier !== 'low', alpha: true, powerPreference: 'high-performance' });
  if (!r.getContext()) throw new Error('no context');
  r.setPixelRatio(Math.min(W_.devicePixelRatio || 1, G.tier === 'high' ? 2 : 1.5)); r.outputEncoding = T3.sRGBEncoding; r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1.0; r.localClippingEnabled = true; r.setClearColor(0x000000, 0);
  G.r = r; G.cv = cv;
  const sc = new T3.Scene(); G.scene = sc;
  try { const pm = new T3.PMREMGenerator(r); sc.environment = pm.fromScene(new T3.RoomEnvironment(), .04).texture; pm.dispose(); } catch (e) { errlog.push('env: ' + e.message); }
  /* one key light, a cool rim and a little sky: the room environment does the rest */
  const key = new T3.DirectionalLight(0xfff4e6, 1.6); key.position.set(-6, 9, 7); sc.add(key); const rim = new T3.DirectionalLight(0xa9c8ff, 1.1); rim.position.set(7, 4, -8); sc.add(rim); sc.add(new T3.HemisphereLight(0xcfd8e6, 0x1a1410, .3));
  /* a ground disc that catches a soft floor glow (no grid) */
  G.floor = new T3.Mesh(new T3.CircleGeometry(9, 64), new T3.MeshBasicMaterial({ map: floorTex(), transparent: true, depthWrite: false })); G.floor.rotation.x = -PI / 2; G.floor.position.y = .001; G.floor.renderOrder = -2; sc.add(G.floor);
  G.cam = new T3.PerspectiveCamera(30, 1, .05, 200);
  G.ctl = new T3.OrbitControls(G.cam, cv); G.ctl.enableDamping = true; G.ctl.dampingFactor = .12; G.ctl.enablePan = false; G.ctl.minDistance = .4; G.ctl.maxDistance = 60;
  G.ctl.addEventListener('start', () => { G.userMoved = true; G.flight = null; app().classList.add('dragging'); });
  G.ctl.addEventListener('end', () => app().classList.remove('dragging'));
  G.engine = buildEngine(); sc.add(G.engine); G.arrows = []; G.alab = [];
  G.ring = new T3.Mesh(new T3.TorusGeometry(1, .015, 8, 96), new T3.MeshBasicMaterial({ color: col('#ff4f00'), transparent: true, toneMapped: false })); G.ring.rotation.y = PI / 2; sc.add(G.ring); G.ring.visible = false;
  G.sonic = new T3.Mesh(new T3.RingGeometry(1, 1.5, 96), new T3.MeshBasicMaterial({ color: col('#ff9a3c'), transparent: true, opacity: .28, side: T3.DoubleSide, depthWrite: false })); G.sonic.rotation.y = PI / 2; sc.add(G.sonic); G.sonic.visible = false;
  cv.addEventListener('pointerdown', e => { G.down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => { if (!G.down || Math.hypot(e.clientX - G.down[0], e.clientY - G.down[1]) > 6) return; const part = pick3(e.clientX, e.clientY); if (part && STAGE.st.pick) STAGE.st.pick(part); });
  G.ok = true;
}
function pick3(cx, cy) {
  const rc = G.cv.getBoundingClientRect(); const v = new T3.Vector2((cx - rc.left) / rc.width * 2 - 1, -(cy - rc.top) / rc.height * 2 + 1);
  const ray = new T3.Raycaster(); ray.setFromCamera(v, G.cam); const list = []; Object.values(PART3).forEach(a => a.forEach(m => { let vis = true; m.traverseAncestors(p => { if (!p.visible) vis = false; }); if (vis && m.visible !== false) list.push(m); }));
  const hits = ray.intersectObjects(list, false); if (!hits.length) return null; const tip = hits.find(h => h.object.userData.part === 'fantip'); if (tip) return 'fantip'; return hits[0].object.userData.part;
}
const TAN15 = Math.tan(15 * DEG);
function camFor(route) {
  let P = POSES[route] || POSES.home; const sf = LAY.safe, W = LAY.W, H = LAY.H, portrait = sf.w / sf.h < 1;
  if (S.route === 'capstone' && route !== 'capstone' && !PROP_ONLY.includes(route)) { const k = VAR.D / ENG.D; P = { t: P.t.map(v => v * k), az: P.az, el: P.el, w: P.w * k, h: P.h * k }; }
  const pw = portrait && route === 'home' ? P.w * .62 : P.w;
  const dist = Math.max(P.h * H / (2 * sf.h * TAN15), pw * H / (2 * sf.w * TAN15));
  return { t: P.t.slice(), az: P.az + (portrait && route === 'home' ? 30 : 0), el: P.el, dist, cx: sf.x + sf.w / 2, cy: sf.y + sf.h / 2 };
}
const dirOf = (az, el) => [-Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG)];
function applyCam(P) { const c = G.cam, d = dirOf(P.az, P.el); c.position.set(P.t[0] + d[0] * P.dist, P.t[1] + d[1] * P.dist, P.t[2] + d[2] * P.dist); c.up.set(0, 1, 0); c.lookAt(P.t[0], P.t[1], P.t[2]); G.ctl.target.set(P.t[0], P.t[1], P.t[2]); offset(P.cx, P.cy); }
function offset(cx, cy) { const c = G.cam, W = LAY.W, H = LAY.H; c.aspect = W / H; c.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H); c.updateProjectionMatrix(); }
function readCam() { const c = G.cam, t = G.ctl.target, v = c.position.clone().sub(t), d = v.length(); return { t: [t.x, t.y, t.z], az: Math.atan2(-v.x, v.z) / DEG, el: Math.asin(clamp(v.y / d, -1, 1)) / DEG, dist: d, cx: G.pose ? G.pose.cx : LAY.W / 2, cy: G.pose ? G.pose.cy : LAY.H / 2 }; }
function interp(a, b, k) { let da = b.az - a.az; while (da > 180) da -= 360; while (da < -180) da += 360; return { t: a.t.map((v, i) => lerp(v, b.t[i], k)), az: a.az + da * k, el: lerp(a.el, b.el, k), dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)), cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k) }; }
function flyTo(route, ms) { G.poseRoute = route; const to = camFor(route); G.pose = to; G.userMoved = false; if (S.rm || !G.started || ms === 0) { G.flight = null; applyCam(to); return; } G.flight = { from: readCam(), to, t0: now(), ms }; }
function project3(p) { const v = new T3.Vector3(p[0], p[1], p[2]).project(G.cam); return { x: (v.x + 1) / 2 * LAY.W, y: (1 - v.y) / 2 * LAY.H, ok: v.z > -1 && v.z < 1 }; }

/* ---------- per-frame scene state from the SIMs ---------- */
const sm = { lp: .5, ex: 0, f5T: 20, bend: 0, N4: 25, dim: 0 };
/* highlight shells: an unlit accent copy of a part, drawn over it (shared materials stay untouched) */
const HI = {};
const CUEPROP = { f6: 'blade6', f7: 'fleet', f8: 'nozzle', f9: 'atmos', f10: 'rotor', f11: 'cube', f12: 'turb', f13: 'terrain' };
function stepTitle(id, i) { try { const m = (L[id].maths || []).find(b => b[0] === 'steps'); return m && m[2][i] ? m[2][i][1] : ''; } catch (e) { return ''; } }
function cueUpdate(R, t, ph) {
  const cu = G.cue; if (!cu || cu.r !== R || (cu.beat !== 3 && cu.beat !== 4)) return;
  const pk = .14 + .1 * Math.sin(t * 3), part = HSPART[R], eng = !PROP_ONLY.includes(R); let A = ANCH3[R];
  if (!eng && CUEPROP[R]) { const o = prop(CUEPROP[R]); if (o) { if (!o.userData.top) { const b = new T3.Box3().setFromObject(o); o.userData.top = [(b.min.x + b.max.x) / 2, b.max.y + .15, (b.min.z + b.max.z) / 2]; } A = o.userData.top; } }
  if (cu.beat === 3) {
    if (eng && part) hiPart(part === 'fantip' ? 'fan' : part, pk);
    if (R === 'f1' && cu.step >= 0) { const fx = FANX + .08, s = cu.step; G.ring.visible = true; G.ring.scale.setScalar(s === 5 ? 1.7 : RT3); G.ring.position.set(fx, AXY, 0);
      if (s === 0) G.alab.push({ p: [fx, AXY - 1.7, 0], t: '43.3 turns every second', cls: 'acc' });
      else if (s === 1) G.alab.push({ p: [fx, AXY - 1.7, 0], t: 'ω = 272 rad/s: 2π every turn', cls: 'acc' });
      else if (s === 5) G.alab.push({ p: [fx, AXY - 1.85, 0], t: '3.4 m fan: 2,528 rpm keeps 450 m/s', cls: 'acc' });
      if (s >= 2 && s !== 5) { setArrow(9, [fx, AXY, .02], [0, RT3, 0], '#f4f1ea', `r = ${NUM.rTip} m`); setArrow(10, [fx, AXY + RT3, 0], [0, 0, -VTIP / 200], '#ff4f00', s === 4 ? `${NUM.vtip} m/s = Mach ${NUM.mach}` : `v = ω r = ${NUM.vtip} m/s`, 'acc'); }
      return; }
    if (cu.title && A) G.alab.push({ p: A, t: (cu.step >= 0 ? 'step ' + (cu.step + 1) + ' · ' : '') + cu.title, cls: 'acc' });
  }
  const gh = G.ghost; if (cu.beat === 4 && gh && gh.r === R) {
    if (R === 'f1' && gh.k === 0 && gh.v != null) { const fx = FANX + .08, r = .775 / ENG.rTip * RT3; G.ring.visible = true; G.ring.scale.setScalar(r); G.ring.position.set(fx, AXY, 0); setArrow(9, [fx, AXY + r, 0], [0, 0, -Math.min(2.4, Math.max(.05, gh.v / 200))], gh.right ? '#ff4f00' : '#8a93a0', 'yours ' + fmt(gh.v) + ' m/s', gh.right ? 'acc' : ''); if (!gh.right) setArrow(10, [fx, AXY + r, .05], [0, 0, -2.1], '#ff4f00', '', ''); return; }
    if (A) G.alab.push({ p: A, t: 'your answer ' + gh.txt + (gh.right ? ' · right' : ' · not yet'), cls: gh.right ? 'acc' : '' });
  }
}
function hiPart(part, k) {
  if (!part || !PART3[part]) return; let h = HI[part];
  if (!h) { const mt = new T3.MeshBasicMaterial({ color: col('#ff4f00'), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: T3.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }); h = HI[part] = { mt, list: [] };
    PART3[part].forEach(m => { if (!m.geometry || (m.material && m.material.visible === false && part !== 'fantip')) return; const c = m.isInstancedMesh ? new T3.InstancedMesh(m.geometry, mt, m.count) : new T3.Mesh(m.geometry, mt); if (m.isInstancedMesh) { c.instanceMatrix = m.instanceMatrix; c.count = m.count; } c.userData.hi = 1; c.renderOrder = 3; m.add(c); h.list.push(c); }); }
  h.mt.opacity = k; h.list.forEach(c => { c.visible = k > .01; if (c.isInstancedMesh && c.parent) c.count = c.parent.count; });
}
function sceneUpdate(dt, t) {
  const R = RR(), E = G.engine, ghost = ['f5', 'f4', 'f2'].includes(R), ph = LAY.cls === 'phone';
  /* f3: only the fan, seen from in front and above, so nothing sits between the camera and the velocity triangle on the 12 o'clock blade */
  const solo = R === 'f3'; if (G.solo !== solo) { G.solo = solo; E.children.forEach(c => { if (c !== G.fan) c.visible = !solo; }); G.floor.visible = !solo; }
  Object.keys(PROPS).forEach(k => { if (G.props[k]) G.props[k].visible = (ROUTE_PROPS[R] || []).includes(k); });
  (ROUTE_PROPS[R] || []).forEach(prop);
  E.visible = !PROP_ONLY.includes(R);
  G.ghostables.forEach(m => { const mats = Array.isArray(m.material) ? m.material : [m.material]; mats.forEach(mt => { if (mt.transparent !== ghost) { mt.transparent = ghost; mt.needsUpdate = true; } mt.opacity = ghost ? .16 : 1; mt.depthWrite = !ghost; }); });
  let lpRate = .5, hpRate = .8; G.ring.visible = false; G.sonic.visible = false; hideArrows(0); G.alab.length = 0; G.pipeMat.emissiveIntensity = 0; G.comb.material.emissiveIntensity = 1.3;
  /* the floor follows the subject */
  if (G.pose) { G.floor.position.x = lerp(G.floor.position.x, G.pose.t[0], .1); G.floor.position.z = lerp(G.floor.position.z, G.pose.t[2], .1); }
  /* the capstone variant: 3.4 m, sixteen blades, its two flagged items in accent */
  const cap = S.route === 'capstone', scale = cap ? VAR.D / ENG.D : 1; E.scale.setScalar(S.rm ? scale : lerp(E.scale.x, scale, cap ? 1 - Math.exp(-Math.min(dt, .1) * 2) : .08));
  if (G.fanN !== (cap ? VAR.n : ENG.nFan)) layFan(cap ? VAR.n : ENG.nFan);
  const pulse = S.rm ? .5 : .35 + .25 * Math.sin(t * 3);
  const hov = G.hover ? HSPART[G.hover] : null; sm.dim = lerp(sm.dim, hov ? 1 : 0, .15); G.r.toneMappingExposure = 1 - .5 * sm.dim;
  ['fan', 'lpshaft', 'fantip', 'pipe', 'pylon', 'ogv', 'disc', 'fadec', 'lip', 'nozzle', 'nacelle', 'turbine'].forEach(pt => { if (!HI[pt] && !(hov === pt || (cap && (pt === 'fan' || pt === 'lpshaft')) || G.flashP === pt)) return; hiPart(pt === 'fantip' ? 'fan' : pt, 0); });
  if (hov) hiPart(hov === 'fantip' ? 'fan' : hov, .55 * sm.dim + .05);
  if (G.flashP) hiPart(G.flashP === 'fantip' ? 'fan' : G.flashP, .6);
  /* the review's two failed items glow once the learner has found them (cards 5 and 6), and both at sign-off */
  if (cap && !hov) { if (capDone(4) || STAGE.st.capRoute === 'f6') hiPart('fan', pulse); if (capDone(5) || STAGE.st.capRoute === 'f4') hiPart('lpshaft', pulse + .2); }
  if (R === 'f1' || R === 'home') {
    const x = SIM.f1.get(), p = SIM.f1.params; lpRate = R === 'home' ? (G.spinUp ? 2 : .5) : Math.min(p.rpm / 60, 2);
    if (R === 'f1') { const fx = FANX + .08; G.ring.visible = true; G.ring.scale.setScalar(Math.max(.05, p.r)); G.ring.position.set(fx, AXY, 0); setArrow(0, [fx, AXY + p.r, 0], [0, 0, -Math.min(2.2, x.v / 200)], '#ff4f00', `${fmt(x.v, 1)} m/s`, 'acc'); if (x.rSonic < ENG.rTip) { G.sonic.visible = true; G.sonic.geometry.dispose(); G.sonic.geometry = new T3.RingGeometry(Math.min(RT3, x.rSonic), ENG.rTip, 72); G.sonic.position.set(fx + .02, AXY, 0); if (!ph) G.alab.push({ p: [fx, AXY + 1.62, 0], t: 'faster than sound', cls: 'warm' }); } if (p.rpm / 60 > 2) G.alab.push({ p: [fx, AXY - 1.75, 0], t: `${fmt(p.rpm)} rpm · shown slowed down`, cls: '' }); }
    if (R === 'home' && G.tipArc > 0) { G.ring.visible = true; G.ring.scale.setScalar(RT3); G.ring.position.set(FANX + .1, AXY, 0); G.ring.material.opacity = G.tipArc; }
  }
  if (G.ring.material.opacity !== 1 && !(R === 'home' && G.tipArc > 0)) G.ring.material.opacity = 1;
  if (R === 'f2') { const x = SIM.f2.get(); G.pipeMat.emissiveIntensity = x.now / 2.5 * 1.6; const tk = prop('tank'); tk.userData.fluid.scale.y = Math.max(.01, 1 - x.usedNow / 22000); tk.userData.fluid.position.y = .5 * tk.userData.fluid.scale.y; G.alab[0] = { p: [5.9, 1.5, 1.7], t: `tank ${fmt(Math.max(0, 22000 - x.usedNow))} kg`, cls: '' }; G.alab[1] = { p: [.85, AXY + 1.6, .2], t: `flow ${fmt(x.now, 2)} kg/s`, cls: 'cold' }; }
  /* f5 hook reveal: where the push actually lands, module by module (forward in orange, backward in blue) */
  if (R === 'f5' && G.f5where === 'f5' + S.beat) { const s5 = 1 / 200; [[FANX + .1, .8 * FKN, `fan: forward, about ${fmt(Math.round(.8 * FKN / 5) * 5)} kN`, AXY + 1.6], [2.39, -190, 'turbine: backward', AXY - .55], [.58, 120, 'compressor: forward', AXY + .95], [1.6, 170, 'combustor: forward', AXY + .45], [3.4, -60, 'nozzle: backward', AXY - .95]].forEach(([x0, F, t, yy], i) => setArrow(i, [x0, yy, 0], [-F * s5, 0, 0], F > 0 ? '#ff4f00' : '#3f9cff', t, F > 0 ? 'acc' : 'cold')); }
  else if (R === 'f5') { const x = SIM.f5.get(); sm.f5T = lerp(sm.f5T, x.T, .25); const m = mounts(sm.f5T); setArrow(0, [-.35, AXY + 1.85, 0], [0, m.A / 100 + Math.sign(m.A) * .15, 0], m.A >= 0 ? '#3f9cff' : '#ff9a3c', `front ${fmt(m.A, 1)} kN`, m.A >= 0 ? 'cold' : 'warm'); setArrow(1, [1.75, AXY + 1.4, 0], [0, m.B / 100 + .15, 0], '#3f9cff', `rear ${fmt(m.B, 1)} kN`, 'cold'); setArrow(2, [.9, AXY - .2, 0], [0, -WKN / 100 - .15, 0], '#f4f1ea', `weight ${NUM.W1} kN`); setArrow(3, [-2.7, AXY, 0], [-(sm.f5T / 100 + .15), 0, 0], '#ff4f00', `thrust ${fmt(sm.f5T, 1)} kN`, 'acc'); }
  if (R === 'f3') { const x = SIM.f3.get(), p = SIM.f3.params, P0 = [-1.47, AXY + p.r, -.05], s = 1 / 250; lpRate = .05; G.ring.visible = true; G.ring.scale.setScalar(p.r); G.ring.position.set(FANX + .02, AXY, 0); setArrow(1, P0, [x.c * s, 0, 0], '#3f9cff', 'air, c', 'cold'); setArrow(2, [P0[0] + x.c * s, P0[1], P0[2]], [0, 0, x.U * s], '#f4f1ea', '−U, my speed flipped'); setArrow(0, P0, [x.c * s, 0, x.U * s], '#ff9a3c', `w ${fmt(x.w, 0)} m/s, β ${fmt(x.beta, 1)}°`, 'warm'); const pit = 2 * PI / 18; G.spin.lp = lerp(G.spin.lp, Math.round(G.spin.lp / pit) * pit, .1); lpRate = 0; G.ring.visible = false; }
  G.arrows.slice(0, 3).forEach(a => { if (a) { a.userData.m.depthTest = !solo; a.renderOrder = solo ? 5 : 0; } });
  if (R === 'f4') { const x = SIM.f4.get(); sm.N4 = lerp(sm.N4, x.N, .2); lpRate = sm.N4 / 100 * 2; hpRate = sm.N4 / 100 * 3; G.comb.material.emissiveIntensity = .3 + 1.6 * Math.pow(sm.N4 / 100, 3); G.alab[0] = { p: [FANX, AXY + 1.95, .3], t: `fan ${fmt(x.N, 1)}%`, cls: '' }; G.alab[1] = { p: [1.6, AXY + .95, .3], t: `thrust ${fmt(x.thrust, 1)}%`, cls: 'warm' }; }
  if (R === 'f6') { const b = prop('blade6'), x = SIM.f6.get(), p = SIM.f6.params, tipmm = Math.min(2 * x.M, 250), amp = tipmm / 1000, ph2 = t * 2 * PI * Math.min(3, .8 + p.r * 1.5); const tip = amp * Math.sin(ph2) * (S.rm ? 0 : 1) + (S.rm ? amp : 0); const g2 = b.userData.mesh.geometry, pos = g2.attributes.position, base = b.userData.base, sp = g2.attributes.span; for (let i = 0; i < pos.count; i++) { const u = sp.getX(i); pos.setZ(i, base[i * 3 + 2] + tip * u * u * (3 - u) / 2 * 4); } pos.needsUpdate = true; g2.computeVertexNormals(); G.alab.push({ p: [0, 1.42, 4.0], t: `tip travel ${fmt(tipmm)} mm${tipmm > 20 ? ' · drawn 4× and slowed' : ''}`, cls: '' }); if (2 * x.M > 250) G.alab.push({ p: [0, 1.62, 4.0], t: 'it would have broken', cls: 'acc' }); lpRate = 0; }
  if (R === 'f7') { const f = prop('fleet'), x = SIM.f7.get(), p = SIM.f7.params; const cA = col('#6c7480'), cW = col('#ff6a1a').multiplyScalar(.75); x.lives.forEach((l, i) => f.userData.m.setColorAt(i, l <= p.age ? cW : cA)); f.userData.m.instanceColor.needsUpdate = true; G.alab[0] = { p: [0, 1.6, 12.5], t: `${x.failed} of 100 failed by ${fmt(p.age)} flights`, cls: '' }; }
  if (R === 'f9') { const a = prop('atmos'), x = SIM.f9.get(); const ey = clamp(SIM.f9.params.h, 0, 15000) / 1000 * .4; a.userData.eng.position.y = lerp(a.userData.eng.position.y, ey, .2); G.alab.push({ p: [-6.65, 4.62, -.6], t: 'tropopause, 11 km', cls: '' }); G.alab.push({ p: [-7.1, a.userData.eng.position.y + .1, 0], t: `you · ${fmt(SIM.f9.params.h)} m · tip Mach ${fmt(x.tipMach, 2)}`, cls: 'warm' }); if (!ph) { G.alab.push({ p: [-8.45, 6.0, 0], t: '15 km', cls: '' }); G.alab.push({ p: [-8.45, .05, 0], t: 'sea level', cls: '' }); } }
  if (R === 'f10') { const ro = prop('rotor'), p = SIM.f10.params, x = SIM.f10.get(); const bl = ro.userData.blade, ex = p.explode; bl.position.set(Math.min(ex, .5) * 2 * .32, Math.max(0, ex - .5) * 2 * .45, 0);
    const sl = clamp(p.slice, 0, 1), sec = sectionAt(sl); if (ro.userData.sl !== sl) { ro.userData.sl = sl; const shp = new T3.Shape(sec.pts.map(([a2, b2]) => new T3.Vector2(a2, b2))); const cg = new T3.ShapeGeometry(shp); cg.rotateX(PI / 2); cg.translate(0, sec.r + .001, 0); ro.userData.capM.geometry.dispose(); ro.userData.capM.geometry = cg; ro.userData.capL.geometry.dispose(); ro.userData.capL.geometry = new T3.BufferGeometry().setFromPoints(sec.pts.map(([a2, b2]) => new T3.Vector3(a2, sec.r + .004, b2))); }
    const on = sl > .01 && sl < .99; ro.userData.capM.visible = on; ro.userData.capL.visible = on; G.rotorMat.clippingPlanes = on ? [new T3.Plane(new T3.Vector3(0, -1, 0), ro.position.y + sec.r + bl.position.y)] : [];
    G.alab.push({ p: [bl.position.x + .2, ro.position.y + sec.r + bl.position.y + .02, ro.position.z + .35], t: `slice ${fmt(sl * 100)}% · t ${fmt(x.tmax, 1)} mm`, cls: 'acc' }); G.alab.push({ p: [0, ro.position.y + 1.6, ro.position.z - .3], t: x.gap <= 0 ? 'RUB' : `gap ${fmt(x.gap, 2)} mm`, cls: x.gap <= 0 ? 'acc' : '' }); }
  if (R === 'f8') { const nz = prop('nozzle'), x = SIM.f8.get(), M = x.cur > 0 && isFinite(x.cur) ? x.cur : .05; const geo = nz.userData.m.geometry, pa = geo.attributes.position, ca = geo.attributes.color; for (let i = 0; i < pa.count; i++) { const xx = pa.getX(i) + 1.5, loc = xx < 1 ? Math.min(M, 1) * (.4 + .6 * xx) : (M > 1 ? 1 + (M - 1) * (xx - 1) / 2 : M * (1 - .3 * (xx - 1))); const [r, g2, b] = rampRGB(clamp(.08 + .22 * loc, 0, 1)); ca.setXYZ(i, r / 255, g2 / 255, b / 255); } ca.needsUpdate = true; const p = SIM.f8.params, xs = M > 1 ? 1 + Math.sqrt(Math.max(0, p.target - 1) / 1.4) : 1 - Math.sqrt(Math.max(0, p.target - 1) / 3.08); nz.userData.ring.position.x = xs - 1.5; const A = 1 + 1.4 * Math.pow(xs - 1, 2) * (xs > 1 ? 1 : 2.2); nz.userData.ring.scale.setScalar(.28 * Math.sqrt(A) / .4); G.alab[0] = { p: [nz.position.x + xs - 1.5, nz.position.y + .7, nz.position.z], t: `guess Mach ${isFinite(x.cur) && x.cur > 0 ? fmt(x.cur, 4) : 'invalid'}`, cls: 'acc' }; }
  if (R === 'f13') { const tr = prop('terrain'), p = SIM.f13.params, W = tr.userData.W, Hh = tr.userData.H, U = G.terrMat.userData.u, hy = (x, y) => Math.min(1.6, (land(x, y) - 99) * .03); const bx = -W / 2 + p.x * W, bz = Hh / 2 - p.y * Hh, by = hy(p.x, p.y) + .09; const b = tr.userData.ball; b.position.set(lerp(b.position.x, bx, .25), lerp(b.position.y, by, .25), lerp(b.position.z, bz, .25)); tr.userData.wall.visible = !!p.wall; const D = TD(p.x), DS = 4.4 * TD(1) / 4;
    /* fog over the map while the learner is the optimiser; it lifts over about a second when they commit */
    const fog = S.beat === 0 && !FS.fog && !cap, seen = p.seen || [[p.x, p.y]]; U.uFog.value = S.rm ? +fog : lerp(U.uFog.value, +fog, .06); const sn = seen.slice(-24); U.uN.value = sn.length; sn.forEach((q, i) => U.uSeen.value[i].set(q[0], q[1], i === sn.length - 1 ? .075 : .055)); G.terrMat.opacity = 1;
    const tl = tr.userData.trail, dt2 = tr.userData.dots, list = fog || S.beat === 0 ? seen : (p.trail || []), sw = !fog && S.beat !== 0 && p.tmode === 'swarm';
    if (tl.userData.v !== p.tv + ':' + list.length + ':' + S.beat) { tl.userData.v = p.tv + ':' + list.length + ':' + S.beat; const pa = (sw ? dt2 : tl).geometry.attributes.position, K = sw ? 1 : 6; let n = 0; const put = (x, y) => { if (n < pa.count) pa.setXYZ(n++, -W / 2 + x * W, hy(x, y) + .03, Hh / 2 - y * Hh); }; list.forEach((q, i) => { if (!i || sw) return put(q[0], q[1]); const o = list[i - 1]; for (let k = 1; k <= K; k++) put(lerp(o[0], q[0], k / K), lerp(o[1], q[1], k / K)); }); pa.needsUpdate = true; (sw ? dt2 : tl).geometry.setDrawRange(0, n); tl.visible = !sw && n > 1; dt2.visible = sw; }
    const e = tr.userData.eng; e.scale.setScalar(lerp(e.scale.x, D / DS, .2)); const cl = .5 + 1.1 * p.y; tr.userData.core.scale.y = lerp(tr.userData.core.scale.y, cl, .2); tr.userData.core.position.x = .55 + tr.userData.core.scale.y / 2;
    G.alab[0] = { p: [e.position.x, e.position.y + D / DS * 1.15 + .15, e.position.z + tr.position.z], t: `D ${fmt(D, 2)} m · OPR ${fmt(20 + 50 * p.y)} · index ${fmt(land(p.x, p.y), 2)}`, cls: 'acc' };
    if (!ph) { G.alab.push({ p: [0, -.05, tr.position.z + Hh / 2 + .35], t: `fan diameter ${fmt(TD(0), 1)} → ${fmt(TD(1), 1)} m`, cls: '' }); G.alab.push({ p: [-W / 2 - .35, -.05, tr.position.z], t: 'pressure ratio 20 → 70', cls: '' }); }
    if (p.wall && !ph) G.alab.push({ p: [-W / 2 + .7 * W, 1.9, tr.position.z - Hh / 2 + .3], t: `wing limit · D ${fmt(F13.WING, 1)} m`, cls: 'acc' }); }
  if (R === 'f11') { const c = prop('cube'), x = SIM.f11.get(), p = SIM.f11.params; c.userData.cube.rotation.z = lerp(c.userData.cube.rotation.z, p.th * DEG, .3); const a = c.userData.cube.rotation.z, o = c.position, h = .25, s = 1 / 600, cs = Math.cos(a), sn = Math.sin(a); const n = (k, ux, uy, sig, lab) => { if (Math.abs(sig) < 1) return; const out = sig >= 0, L = Math.max(.05, Math.abs(sig) * s), dx = ux * cs - uy * sn, dy = ux * sn + uy * cs; const f = [o.x + dx * h, o.y + dy * h, o.z]; if (out) setArrow(k, f, [dx * L, dy * L, 0], '#ff9a3c', lab, 'warm'); else setArrow(k, [f[0] + dx * L, f[1] + dy * L, f[2]], [-dx * L, -dy * L, 0], '#3f9cff', lab, 'cold'); }; n(0, 1, 0, x.sxp, `σ ${fmt(x.sxp, 1)} MPa`); n(1, -1, 0, x.sxp, ''); n(2, 0, 1, x.syp, `σ ${fmt(x.syp, 1)}`); n(3, 0, -1, x.syp, '');
    /* shear drawn twice as long as pull, so 60 MPa reads; it vanishes on the principal faces, and the stage says so */
    const L = x.txy / 400; if (Math.abs(x.txy) >= 1.5) { const sh = (k, px, py, vx, vy, lab) => setArrow(k, [o.x + (px * cs - py * sn), o.y + (px * sn + py * cs), o.z + .27], [vx * cs - vy * sn, vx * sn + vy * cs, 0], '#f4f1ea', lab); sh(4, h + .05, -L / 2, 0, L, `τ ${fmt(x.txy, 1)}`); sh(5, -h - .05, L / 2, 0, -L, ''); sh(6, -L / 2, h + .05, L, 0, ''); sh(7, L / 2, -h - .05, -L, 0, ''); } else if (x.R > 1) G.alab.push({ p: [o.x, o.y - .5, o.z], t: `no shear at ${fmt(p.th, 1)}°: principal faces`, cls: 'acc' }); else G.alab.push({ p: [o.x, o.y - .5, o.z], t: 'same squeeze on every face', cls: 'cold' }); }
  if (R === 'f12') { const tb = prop('turb'), x = SIM.f12.get(), p = SIM.f12.params, [Ts, dT] = SHAPE_T[p.shape] || SHAPE_T.hotfaces, hook = S.beat === 0; tb.userData.m.visible = !hook; tb.userData.steaks.forEach(m2 => { m2.visible = hook; });
    if (hook) { /* 4 min heats the thin centre half-way (tt = 0.9345); the thick one needs four times as long */ const tm = p.steak ? Math.min(18, (now() - p.steak) / 1000 * 3) : 0; tb.userData.steaks.forEach((m2, j) => { const pa = m2.geometry.attributes.position, ca = m2.geometry.attributes.color, tt = .9345 * tm / (j ? 16 : 4); for (let i = 0; i < pa.count; i++) heatCol(ca, i, steakU(clamp(pa.getY(i) / m2.userData.h + .5, 0, 1), tt)); ca.needsUpdate = true; const done = tm >= (j ? 16 : 4); G.alab.push({ p: [tb.position.x + m2.position.x, tb.position.y + m2.position.y + m2.userData.h / 2 + .12, tb.position.z], t: `${j ? 4 : 2} cm · ${p.steak ? done ? `centre done at ${j ? 16 : 4} min` : 'cooking…' : '?'}`, cls: done ? 'acc' : '' }); }); if (p.steak) G.alab.push({ p: [tb.position.x, tb.position.y + .55, tb.position.z], t: `clock ${fmt(tm, 1)} min`, cls: 'warm' }); }
    else { const geo = tb.userData.m.geometry, pa = geo.attributes.position, ca = geo.attributes.color; for (let i = 0; i < pa.count; i++) heatCol(ca, i, Ts + dT * x.prof(clamp(pa.getX(i) / 1.2 + .5, 0, 1))); ca.needsUpdate = true; const T0 = Ts + dT * x.prof(0); G.alab[0] = { p: [tb.position.x, tb.position.y + .42, tb.position.z], t: `centre ${fmt(Ts + dT * x.centre)} °C · t = ${fmtS(x.time, 3)} s`, cls: 'warm' }; if (!ph) { G.alab.push({ p: [tb.position.x - .66, tb.position.y - .42, tb.position.z], t: `face ${fmt(T0)} °C`, cls: '' }); G.alab.push({ p: [tb.position.x + .5, tb.position.y - .42, tb.position.z], t: `${fmtS(p.L, 2)} mm of ${p.mat === 'coat' ? 'coating' : 'nickel alloy'}`, cls: '' }); } } }
  if (!cap) cueUpdate(R, t, ph);
  capStage(cap, E.scale.x, ph);
  /* explode on home and f5 */
  G.explode = lerp(G.explode, G.explodeT, S.rm ? 1 : .08);
  if (G.fan) { G.fan.position.x = FANX - G.explode * 1.6; G.lp.position.x = G.explode * .8; G.hp.position.x = G.explode * .3; }
  G.spin.lp += lpRate * 2 * PI * dt * (S.rm ? 0 : 1); G.spin.hp += hpRate * 2 * PI * dt * (S.rm ? 0 : 1);
  if (G.fan) { G.fan.rotation.x = -G.spin.lp; G.lp.rotation.x = -G.spin.lp; G.hp.rotation.x = -G.spin.hp; } /* negative: the top of the fan moves towards −z, the way its blades are pitched */
}
function labelsUpdate() {
  const host = $('#labels'); let items = G.alab.filter(Boolean); if (LAY.cls === 'phone') items = items.slice(0, 2);
  while (G.labels.length < items.length) { const d = el('div', 'lb'); host.appendChild(d); G.labels.push(d); }
  const boxes = [], sf = LAY.safe;
  G.labels.forEach((d, i) => { const a = items[i]; if (!a) { d.style.display = 'none'; return; } const p = project3(a.p); if (!p.ok) { d.style.display = 'none'; return; } d.style.display = ''; if (d.textContent !== a.t) d.textContent = a.t; d.className = 'lb ' + a.cls; const w = d.offsetWidth || 80, h = 26; let x = p.x + 10, y = p.y - h / 2; for (let k = 0; k < 10; k++) { const hit = boxes.find(b => x < b[0] + b[2] + 4 && x + w + 4 > b[0] && y < b[1] + b[3] + 4 && y + h + 4 > b[1]); if (!hit) break; y = hit[1] + hit[3] + 6; } x = clamp(x, sf.x, Math.max(sf.x, sf.x + sf.w - w)); y = clamp(y, sf.y, Math.max(sf.y, sf.y + sf.h - h)); for (let k = 0; k < 10; k++) { const hit = boxes.find(b => x < b[0] + b[2] + 4 && x + w + 4 > b[0] && y < b[1] + b[3] + 4 && y + h + 4 > b[1]); if (!hit) break; y = hit[1] - h - 6; } boxes.push([x, y, w, h]); d.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; });
  G.lbBoxes = boxes;
}
function frame() {
  if (!G.ok) return; const t = now(), dt = Math.min(.05, (t - (G.last || t)) / 1000); G.last = t;
  try {
    if (G.flight) { const k = clamp((t - G.flight.t0) / G.flight.ms, 0, 1); applyCam(interp(G.flight.from, G.flight.to, easeIO(k))); if (k >= 1) G.flight = null; }
    else { G.ctl.update(); if (G.pose) offset(G.pose.cx, G.pose.cy); }
    sceneUpdate(dt, t / 1000); G.r.render(G.scene, G.cam); labelsUpdate(); hsUpdate(); G.calls = G.r.info.render.calls; G.tris = G.r.info.render.triangles;
  } catch (e) { if (!G.loopErr) { G.loopErr = 1; errlog.push('loop: ' + e.message); try { console.error(e); } catch (_) {} } }
  if (!D_.hidden && !(LAY.cls === 'phone' && S.snap === 'full' && !S.focus) && !(S.overlay === 'map' && LAY.cls !== 'wide') && !S.focusV) G.raf = requestAnimationFrame(frame); else G.raf = setTimeout(() => requestAnimationFrame(frame), 250);
}
function resize3() { if (!G.ok) return; G.r.setSize(LAY.W, LAY.H, false); G.cv.style.width = '100%'; G.cv.style.height = '100%'; }
/* home hotspots (§5.5), shared by 2D and 3D; kept at least 36 px apart on screen */
function hsUpdate() {
  if (!STAGE.st.hs) return; const host = $('#labels'); const P = [];
  ORDER.forEach((id, i) => {
    let b = $('#hs-' + id); if (!b) { b = el('button', 'hs', `<i>${i + 1}</i>`); b.id = 'hs-' + id; b.type = 'button'; b.setAttribute('aria-label', `Tool ${i + 1}: ${C[id].q}`); b.dataset.tip = C[id].q; b.addEventListener('click', () => go(id)); b.addEventListener('pointerenter', () => { G.hover = id; }); b.addEventListener('pointerleave', () => { if (G.hover === id) G.hover = null; }); b.addEventListener('focus', () => { G.hover = id; }); b.addEventListener('blur', () => { if (G.hover === id) G.hover = null; }); host.appendChild(b); }
    b.classList.toggle('ok', learned.has(id)); b.classList.add('on'); b.classList.toggle('hov', G.hover === id);
    let p; if (STAGE.st.mode === 'gl') { const a = ANCH3[id], sc = G.engine.scale.x; p = project3([a[0] * sc, (a[1] - AXY) * sc + AXY + G.engine.position.y, a[2] * sc]); } else { const d = STAGE.st.d2; if (!d) return; const [u, v] = HS2D[id]; p = { x: d.box.x + (u - d.vb[0]) / d.k, y: d.box.y + (v - d.vb[1]) / d.k, ok: true }; }
    P.push([b, p.x, p.y]);
  });
  const MIN = LAY.cls === 'phone' ? 40 : 36;
  for (let it = 0; it < 6; it++) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const dx = P[j][1] - P[i][1], dy = P[j][2] - P[i][2], d = Math.hypot(dx, dy); if (d < MIN) { const push = (MIN - d) / 2 + .5, ux = d ? dx / d : 1, uy = d ? dy / d : 0; P[i][1] -= ux * push; P[i][2] -= uy * push; P[j][1] += ux * push; P[j][2] += uy * push; } }
  P.forEach(([b, x, y]) => { b.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; });
  G.hsPts = P.map(([b, x, y]) => [b.id, x, y]);
}

/* ================= the facade ================= */
const STAGE = (() => {
  const st = { mode: 'boot', pick: null, targets: null, hs: false, d2: null, anim: 0 };
  const s2d = () => $('#s2d');
  function render2D() {
    if (st.mode === 'gl') return;
    const t = (now() - (st.t0 || (st.t0 = now()))) / 1000;
    const d = draw2D(RR(), { t: S.rm ? 0 : t, fog: S.route === 'f13' && S.beat === 0 && !FS.fog }); st.d2 = d;
    s2d().innerHTML = `<svg role="img" aria-label="${esc(ariaText())}" viewBox="${d.vb.join(' ')}" preserveAspectRatio="xMidYMid meet" style="left:${d.box.x}px;top:${d.box.y}px;width:${d.box.w}px;height:${d.box.h}px">${d.svg}</svg>`;
    if (st.pick) $$('.pt', s2d()).forEach(p => { p.style.cursor = 'pointer'; p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.setAttribute('aria-label', PARTNAMES[p.dataset.part] || p.dataset.part); p.style.pointerEvents = 'all'; });
    if (st.hs) hsUpdate();
  }
  function loop2D() { if (st.mode === 'gl') { st.anim = 0; return; } if (['f1', 'f6'].includes(S.route) && !S.rm && !D_.hidden) { render2D(); st.anim = requestAnimationFrame(loop2D); } else st.anim = 0; }
  let pokeQ = false;
  function poke() { if (st.mode === 'gl') return; if (pokeQ) return; pokeQ = true; requestAnimationFrame(() => { pokeQ = false; render2D(); }); }
  function ariaText() { const r = S.route; if (r === 'home' || r === 'capstone' || r === 'lab') return 'The engine, cut away: fan, compressor, combustor, turbine and nozzle.'; const c = C[r]; return c ? `Stage for ${c.short}: ${c.q}` : 'The engine'; }
  s2d().addEventListener('click', e => { const p = e.target.closest('[data-part]'); if (p && st.pick) st.pick(p.dataset.part); });
  s2d().addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.part && st.pick) { e.preventDefault(); st.pick(e.target.dataset.part); } });
  return {
    st,
    poke,
    route(route, beat, changed) {
      $$('.hs').forEach(h => h.classList.remove('on')); st.hs = false; st.capRoute = null; G.hover = null; G.tipArc = 0; G.stepK = null; G.poseRoute = null; if (G.find !== route || beat !== 2) G.find = null; if (G.cue && G.cue.r !== route) G.cue = null;
      if (st.mode === 'gl') { if (changed) flyTo(RR(), 1200); G.spinUp = false; }
      else { render2D(); if (!st.anim) loop2D(); }
    },
    refit() { if (st.mode === 'gl') { resize3(); const to = camFor(G.poseRoute && POSES[G.poseRoute] ? G.poseRoute : RR()); if (G.userMoved) { G.pose = Object.assign(G.pose || to, { cx: to.cx, cy: to.cy }); } else { G.pose = to; if (!G.flight) applyCam(to); else G.flight.to = to; } } else render2D(); },
    act(key) {
      if (key === 'f5where') G.f5where = S.route + S.beat;
      if (key === 'homeReveal' || key === 'f1core') { G.spinUp = true; setTimeout(() => { G.spinUp = false; }, 2400); }
      if (key === 'homeReveal' && st.mode === 'gl' && S.route === 'home') {
        /* push in to the fan and draw the tip's circle, then step back so the twelve other questions show */
        flyTo('homeFan', 900); G.tipArc = 1; const t0 = now(); clearTimeout(G.revT);
        const drawArc = () => { if (S.route !== 'home') { G.tipArc = 0; return; } const k = S.rm ? 1 : clamp((now() - t0 - 500) / 1100, 0, 1); G.ring.geometry.dispose(); G.ring.geometry = new T3.TorusGeometry(1, .012, 8, 96, Math.max(.01, 2 * PI * easeIO(k))); if (k < 1) requestAnimationFrame(drawArc); };
        drawArc(); G.revT = setTimeout(() => { if (S.route !== 'home') return; flyTo('home', 1100); const f0 = now(); const fade = () => { const k = clamp((now() - f0) / 900, 0, 1); G.tipArc = 1 - k; if (k < 1 && S.route === 'home') requestAnimationFrame(fade); else { G.tipArc = 0; G.ring.geometry.dispose(); G.ring.geometry = new T3.TorusGeometry(1, .015, 8, 96); } }; fade(); }, S.rm ? 1500 : 3600);
      }
      poke();
    },
    highlight(key) { st.hl = key; },
    stepLight(id, i) { G.cue = Object.assign(G.cue && G.cue.r === id ? G.cue : { r: id }, { beat: 3, step: i, title: stepTitle(id, i) }); },
    page(id, beat, i, vis) { const has = c => (vis || []).some(n => n && n.querySelector && (n.matches(c) || n.querySelector(c))); const wk = (vis || []).map(n => n && n.querySelector && n.querySelector('.wk h3')).find(Boolean);
      const fnd = has('.find') && PROP_ONLY.includes(id) ? id : null; if (fnd !== G.find) { G.find = fnd; if (st.mode === 'gl') flyTo(RR(), 900); else render2D(); }
      G.cue = { r: id, beat, page: i, step: has('.steps') ? ((G.cue && G.cue.r === id && G.cue.step) || 0) : -1, title: has('.steps') ? stepTitle(id, (G.cue && G.cue.step) || 0) : (wk ? wk.textContent.replace(/^Worked example:\s*/, '') : (has('.qz') ? 'check yourself' : '')), tryk: has('.try') ? 1 : 0 }; },
    tryAns(id, k, val, right) { const v = typeof val === 'number' ? val : parseFloat(String(val).replace(/,/g, '')); G.ghost = { r: id, k, v: isFinite(v) ? v : null, txt: Array.isArray(val) ? val.join(', ') : String(val == null ? '' : val), right: !!right, t0: now() }; },
    pickMode(targets, cb) { st.targets = targets; st.pick = targets ? cb : null; if (st.mode !== 'gl') render2D(); },
    flash(part) { if (st.mode !== 'gl') { const el2 = $(`[data-part="${part}"]`, s2d()); if (el2) { el2.style.transition = 'opacity .2s'; let n = 0; const iv = setInterval(() => { el2.style.opacity = n % 2 ? '1' : '.2'; if (++n > 5) { clearInterval(iv); el2.style.opacity = ''; } }, 180); } return; } G.flashP = part; clearTimeout(G.flashT); G.flashT = setTimeout(() => { G.flashP = null; }, 1100); },
    hotspots(on) { st.hs = !!on; if (!on) { $$('.hs').forEach(h => h.classList.remove('on')); G.hover = null; } else hsUpdate(); },
    aria() { if (G.cv) G.cv.setAttribute('aria-label', ariaText()); },
    setTier(v) { if (v === '2d') { this.use2D('setting'); } else { FS.tier = v === 'auto' ? null : v; saveFS(); if (st.mode !== 'gl' && st.reason === 'setting') { st.reason = null; this.start3D(); } } },
    resetView() { if (st.mode === 'gl') flyTo(RR(), 700); },
    toggleExplode() { if (!(S.route === 'home' || S.route === 'f5')) return; G.explodeT = G.explodeT ? 0 : 1; if (st.mode !== 'gl') say('Exploded view needs the 3D engine.'); },
    use2D(reason) { st.mode = '2d'; st.reason = reason; S.mode = reason === 'wait' ? 'boot' : '2d'; s2d().classList.remove('off'); if (G.cv) G.cv.classList.remove('on'); if (G.raf) { cancelAnimationFrame(G.raf); clearTimeout(G.raf); } G.ok = false; $$('.lb').forEach(l => l.remove()); G.labels = []; render2D(); loop2D(); },
    start3D() {
      try { G.tier = FS.tier === 'low' || LAY.W < 600 ? 'low' : 'medium'; if (!G.r) init3D(); else G.ok = true; S.tier = G.tier; resize3(); G.started = false; flyTo(S.route, 0); G.started = true;
        G.r.compile(G.scene, G.cam); G.r.render(G.scene, G.cam); const gl = G.r.getContext(); if (gl.isContextLost && gl.isContextLost()) throw new Error('context lost');
        st.mode = 'gl'; S.mode = 'gl'; G.cv.classList.add('on'); s2d().classList.add('off'); s2d().innerHTML = ''; G.last = now(); frame(); if (st.hs) hsUpdate(); return true; }
      catch (e) { errlog.push('3d: ' + e.message); this.use2D('fail'); return false; }
    },
    report() { return { mode: st.mode, tier: G.tier || null, triangles: G.tris, drawCalls: G.calls, props: Object.keys(G.props), safe: Object.assign({}, LAY.safe), pose: G.pose, labels: (G.lbBoxes || []).length, errors: errlog.slice() }; }
  };
})();
