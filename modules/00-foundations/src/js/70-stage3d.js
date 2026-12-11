/* ================================================================
   70 the stage: one facade (STAGE) over the 3D renderer (three.js r147)
   and the 2D drawing. Every lesson talks only to STAGE.
   ================================================================ */
let T3 = null;
const G = { ok: false, props: {}, labels: [], anchors: {}, flight: null, pose: null, userMoved: false, tris: 0, calls: 0, explode: 0, explodeT: 0, spin: { lp: 0, hp: 0 }, last: 0 };
const AXY = 2.4; /* engine axis height (m) */
const RR = () => (S.route === 'capstone' && STAGE.st.capRoute) || S.route;
const EX = u => (u - 200) / 100; /* 2D centimetres -> 3D metres along the axis */
/* engine profiles in metres: [x, r] (from the 2D drawing, revolved) */
const PROF = {
  nacOut: [[0, 1.58], [.12, 1.70], [.6, 1.76], [2.0, 1.76], [3.0, 1.70], [3.7, 1.50]],
  nacIn: [[0, 1.52], [.3, 1.56], [1.5, 1.56], [3.0, 1.50], [3.7, 1.42]],
  coreOut: [[.95, .82], [2.0, .86], [3.3, .80], [4.3, .62], [5.0, .50]],
  coreIn: [[.95, .74], [2.0, .70], [3.3, .66], [4.3, .54], [5.0, .44]],
  spinner: [[-.08, 0], [-.04, .18], [.1, .36], [.3, .44], [.4, .46]],
  plug: [[4.1, .36], [4.6, .3], [5.0, .18], [5.4, 0]]
};
const POSES = {
  home: { t: [.6, AXY, 0], az: 32, el: 10, w: 7.6, h: 4.6 },
  f1: { t: [-1.5, AXY, 0], az: 78, el: 4, w: 3.6, h: 3.6 },
  f2: { t: [1.6, 2.0, .4], az: 8, el: 8, w: 8.4, h: 5.0 },
  f5: { t: [.9, 2.6, 0], az: 0, el: 4, w: 7.2, h: 4.6 },
  f3: { t: [-1.5, AXY + 1.0, .2], az: 58, el: 14, w: 2.0, h: 1.8 },
  f4: { t: [1.0, AXY, 0], az: 6, el: 6, w: 7.4, h: 4.2 },
  f6: { t: [0, .9, 4.0], az: 84, el: 12, w: 2.2, h: 1.9 },
  f7: { t: [0, 0, 18], az: 20, el: 42, w: 14, h: 10 },
  f9: { t: [-7.5, 3.2, 0], az: 30, el: 8, w: 3.4, h: 6.2 },
  f10: { t: [0, .5, -7], az: 38, el: 20, w: 1.5, h: 1.0 },
  f8: { t: [0, .6, -12], az: 12, el: 16, w: 3.2, h: 1.9 },
  f13: { t: [.45, .5, 10], az: 18, el: 40, w: 8.4, h: 5.4 },
  f11: { t: [6, 1.0, 0], az: 30, el: 18, w: 1.4, h: 1.3 },
  f12: { t: [-6, .8, -6], az: 12, el: 10, w: 1.4, h: .9 },
  capstone: { t: [.6, AXY, 0], az: 32, el: 10, w: 7.6, h: 4.6 }, lab: { t: [.6, AXY, 0], az: 32, el: 10, w: 7.6, h: 4.6 }
};
/* home hotspots: 3D anchors (§5.5) */
const ANCH3 = { f1: [-1.47, AXY + 1.46, .2], f2: [1.0, AXY + 2.05, 0], f5: [-.5, AXY + 1.78, 0], f3: [-1.47, AXY + .95, .35], f4: [2.6, AXY, .02], f6: [-1.5, AXY - 1.3, .5], f7: [.35, AXY - .8, 1.55], f9: [-.3, AXY - 1.25, 1.18], f10: [0, AXY + .5, .45], f8: [3.0, AXY + .45, .2], f13: [-2.02, AXY + 1.1, 1.1], f11: [1.25, AXY + .25, .2], f12: [1.42, AXY + .55, .25] };
const PART3 = {};
function col(h) { return new T3.Color(h).convertSRGBToLinear(); }
function stdMat(c, o = {}) { return new T3.MeshStandardMaterial(Object.assign({ color: col(c), metalness: .55, roughness: .42 }, o)); }
function lathe(pts, seg, phi0, phiL) { const g = new T3.LatheGeometry(pts.map(([x, r]) => new T3.Vector2(Math.max(r, 1e-4), x)), seg, phi0 || 0, phiL || 2 * PI); g.rotateZ(-PI / 2); return g; }
function shellPts(out, inn) { return out.concat(inn.slice().reverse()).concat([out[0]]); }
/* a twisted fan blade: span from rHub to rTip, chord, stagger hub -> tip */
function bladeGeom(o) {
  const J = o.J || 12, n = o.n || 14, pos = [], idx = [], span = [];
  for (let j = 0; j <= J; j++) {
    const u = j / J, r = lerp(o.r0, o.r1, u), ch = lerp(o.c0, o.c1, u), st = lerp(o.s0, o.s1, u) * DEG, tc = lerp(o.t0, o.t1, u); const { up, lo } = secPts(tc, n, .05);
    const ring = up.concat(lo.slice(1, -1).reverse());
    ring.forEach(([s, y]) => { const a = (s - .5) * ch, b = y * ch; const ax = a * Math.cos(st) - b * Math.sin(st), tg = a * Math.sin(st) + b * Math.cos(st); pos.push(ax, r, tg); span.push(u); });
  }
  const m = (n + 1) + (n - 1);
  for (let j = 0; j < J; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m, c = a + m, d = b + m; idx.push(a, c, b, b, c, d); }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('span', new T3.Float32BufferAttribute(span, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function tagPart(o, part) { o.traverse(c => { if (c.isMesh) { c.userData.part = part; PART3[part] = PART3[part] || []; PART3[part].push(c); } }); return o; }
/* ---------- the hero engine ---------- */
function buildEngine() {
  const E = new T3.Group(); E.name = 'ENGINE';
  const cutA = .25 * PI, cutL = 1.5 * PI; /* a quarter opened towards the viewer */
  const shell = stdMat('#2a313c', { metalness: .35, roughness: .55, side: T3.DoubleSide });
  const cutFace = stdMat('#d4c7b0', { metalness: .1, roughness: .8, side: T3.DoubleSide });
  const addLathe = (pts, mat, part, cut) => { const m = new T3.Mesh(lathe(pts, 72, cut ? cutA : 0, cut ? cutL : 2 * PI), mat); m.position.y = AXY; E.add(tagPart(m, part)); if (cut) [cutA, cutA + cutL].forEach(ph => { const sh = new T3.Shape(pts.map(([x, r]) => new T3.Vector2(x, r))); const f = new T3.Mesh(new T3.ShapeGeometry(sh), cutFace); f.rotation.x = -ph + PI / 2; f.position.y = AXY; E.add(tagPart(f, part)); }); return m; };
  const off = p => p.map(([x, r]) => [x - 2, r]);
  G.nacelle = addLathe(shellPts(off(PROF.nacOut), off(PROF.nacIn)), shell, 'nacelle', true);
  G.core = addLathe(shellPts(off(PROF.coreOut), off(PROF.coreIn)), stdMat('#3a414d', { side: T3.DoubleSide }), 'core', true);
  addLathe(off(PROF.spinner).concat([[-1.6, 0]]), stdMat('#2f353f', { metalness: .7 }), 'spinner');
  addLathe(off(PROF.plug).concat([[2.1, 0]]), stdMat('#4a4f58'), 'nozzle');
  /* lip ring highlight */
  const lip = new T3.Mesh(new T3.TorusGeometry(1.55, .045, 10, 96), stdMat('#c9ced4', { metalness: .8, roughness: .3 })); lip.rotation.y = PI / 2; lip.position.set(-2, AXY, 0); E.add(tagPart(lip, 'lip'));
  /* fan: 18 twisted blades, instanced; tips tagged separately for picking */
  const fan = new T3.Group(); fan.position.set(-1.47, AXY, 0); E.add(fan); G.fan = fan;
  const bg = bladeGeom({ r0: .45, r1: 1.49, c0: .26, c1: .40, s0: 36, s1: 67, t0: .10, t1: .035, J: 14, n: 12 });
  const fanMat = stdMat('#a7adb5', { metalness: .75, roughness: .3, side: T3.DoubleSide });
  const im = new T3.InstancedMesh(bg, fanMat, 18); const M4 = new T3.Matrix4();
  for (let i = 0; i < 18; i++) { M4.makeRotationX(i * 2 * PI / 18); im.setMatrixAt(i, M4); } fan.add(tagPart(im, 'fan'));
  const tipProxy = new T3.Mesh(new T3.TorusGeometry(1.32, .17, 6, 48), new T3.MeshBasicMaterial({ visible: false })); tipProxy.rotation.y = PI / 2; fan.add(tagPart(tipProxy, 'fantip'));
  const hub = new T3.Mesh(new T3.CylinderGeometry(.46, .46, .3, 48), stdMat('#5b616b')); hub.rotation.z = PI / 2; fan.add(hub);
  /* outlet guide vanes */
  const ogv = new T3.InstancedMesh(new T3.BoxGeometry(.1, .6, .02), stdMat('#7a808a'), 40); for (let i = 0; i < 40; i++) { const a = i * 2 * PI / 40; M4.makeRotationX(a).multiply(new T3.Matrix4().makeTranslation(0, 1.18, 0)); ogv.setMatrixAt(i, M4); } ogv.position.set(-.93, AXY, 0); E.add(tagPart(ogv, 'ogv'));
  /* compressor, turbine rows (on spools) */
  const lp = new T3.Group(), hp = new T3.Group(); lp.position.set(0, AXY, 0); hp.position.set(0, AXY, 0); E.add(lp); E.add(hp); G.lp = lp; G.hp = hp;
  const row = (x, r0, r1, n, c, part, grp) => { const m = new T3.InstancedMesh(new T3.BoxGeometry(.07, r1 - r0, .03), stdMat(c, { metalness: .7 }), n); for (let i = 0; i < n; i++) { M4.makeRotationX(i * 2 * PI / n).multiply(new T3.Matrix4().makeTranslation(0, (r0 + r1) / 2, 0).multiply(new T3.Matrix4().makeRotationY(.5))); m.setMatrixAt(i, M4); } m.position.x = x; grp.add(tagPart(m, part)); return m; };
  for (let i = 0; i < 6; i++) row(-.62 + i * .19, .42, .72 - i * .035, 32, '#8a909a', 'compressor', hp);
  for (let i = 0; i < 2; i++) row(1.16 + i * .18, .38, .62 + i * .04, 36, '#b09a7a', 'turbine', hp);
  for (let i = 0; i < 3; i++) row(1.52 + i * .18, .4, .7 + i * .04, 40, '#9a8c7a', 'turbine', lp);
  const disc = new T3.Mesh(new T3.CylinderGeometry(.38, .38, .2, 40), stdMat('#6e6a66')); disc.rotation.z = PI / 2; disc.position.x = 1.25; hp.add(tagPart(disc, 'disc'));
  const comb = new T3.Mesh(new T3.TorusGeometry(.58, .1, 12, 64), new T3.MeshStandardMaterial({ color: col('#5a2a10'), emissive: col('#ff6a1a'), emissiveIntensity: .9, roughness: .6 })); comb.rotation.y = PI / 2; comb.position.set(.78, AXY, 0); E.add(tagPart(comb, 'combustor')); G.comb = comb;
  const shaftL = new T3.Mesh(new T3.CylinderGeometry(.06, .06, 4.6, 16), stdMat('#3f9cff', { metalness: .3, emissive: col('#0c2a55'), emissiveIntensity: .6 })); shaftL.rotation.z = PI / 2; shaftL.position.set(.7, AXY, 0); E.add(tagPart(shaftL, 'lpshaft'));
  const shaftH = new T3.Mesh(new T3.CylinderGeometry(.14, .14, 2.0, 20), stdMat('#ff9a3c', { metalness: .3, emissive: col('#4a2200'), emissiveIntensity: .5 })); shaftH.rotation.z = PI / 2; shaftH.position.set(.3, AXY, 0); E.add(shaftH);
  /* core nozzle ring */
  const noz = new T3.Mesh(new T3.CylinderGeometry(.5, .62, .7, 48, 1, true), stdMat('#3a3f48', { side: T3.DoubleSide })); noz.rotation.z = PI / 2; noz.position.set(2.65, AXY, 0); E.add(tagPart(noz, 'nozzle'));
  /* pylon, wing, FADEC, data plate, fuel pipe */
  const pyl = new T3.Mesh(new T3.BoxGeometry(2.6, .9, .3), stdMat('#2a313c')); pyl.position.set(.6, AXY + 2.15, 0); E.add(tagPart(pyl, 'pylon'));
  const wing = new T3.Mesh(new T3.BoxGeometry(3.2, .22, 4.0), stdMat('#232933', { metalness: .3 })); wing.position.set(1.0, AXY + 2.7, 0); wing.rotation.y = -.12; E.add(wing);
  const fadec = new T3.Mesh(new T3.BoxGeometry(.4, .14, .26), stdMat('#3d4450')); fadec.position.set(-.3, AXY - 1.2, 1.2); fadec.lookAt(-.3, AXY, 0); E.add(tagPart(fadec, 'fadec'));
  const plate = new T3.Mesh(new T3.PlaneGeometry(.3, .12), stdMat('#c9ced4', { metalness: .9 })); plate.position.set(.35, AXY - .78, 1.58); plate.lookAt(.35, AXY - 2, 5); E.add(plate);
  const pipeCurve = new T3.CatmullRomCurve3([new T3.Vector3(1.0, AXY + 2.6, .1), new T3.Vector3(1.0, AXY + 1.8, .1), new T3.Vector3(.9, AXY + 1.2, .2), new T3.Vector3(.8, AXY + .85, .2)]);
  G.pipeMat = new T3.MeshStandardMaterial({ color: col('#6b7480'), emissive: col('#3f9cff'), emissiveIntensity: 0, metalness: .6, roughness: .4 });
  const pipe = new T3.Mesh(new T3.TubeGeometry(pipeCurve, 24, .05, 8), G.pipeMat); E.add(tagPart(pipe, 'pipe'));
  G.ghostables = [G.nacelle, G.core, pyl, wing];
  return E;
}
/* ---------- props ---------- */
function buildTank() { const g = new T3.Group(); const glass = new T3.Mesh(new T3.CylinderGeometry(.6, .6, 1.2, 40, 1, true), new T3.MeshStandardMaterial({ color: col('#ffffff'), transparent: true, opacity: .14, roughness: .1, side: T3.DoubleSide })); glass.position.y = .6; g.add(tagPart(glass, 'tank')); const fl = new T3.Mesh(new T3.CylinderGeometry(.57, .57, 1, 40), new T3.MeshStandardMaterial({ color: col('#3f9cff'), transparent: true, opacity: .55, roughness: .3 })); fl.position.y = .5; g.add(fl); g.userData.fluid = fl; g.position.set(3.4, 0, 1.2); return g; }
function buildBlade6() { const g = new T3.Group(); const geo = bladeGeom({ r0: 0, r1: 1.2, c0: .3, c1: .26, s0: 10, s1: 20, t0: .1, t1: .05, J: 24, n: 10 }); const m = new T3.Mesh(geo, stdMat('#c9ced4', { metalness: .75, roughness: .28, side: T3.DoubleSide })); g.add(tagPart(m, 'fan')); g.userData.base = Float32Array.from(geo.attributes.position.array); g.userData.mesh = m; const clamp3 = new T3.Mesh(new T3.BoxGeometry(.36, .26, .4), stdMat('#2a2f38', { metalness: .3, roughness: .85 })); clamp3.position.y = -.08; g.add(clamp3); g.position.set(0, .3, 4.0); return g; }
function buildRotor() {
  const g = new T3.Group(); g.position.set(0, .2, -7);
  const plate = new T3.Mesh(new T3.BoxGeometry(1.0, .06, .7), stdMat('#2a2f38', { metalness: .2, roughness: .85 })); plate.position.y = -.03; g.add(plate);
  const sc = 4; /* 4x scale so the 56 mm chord reads */
  const disc = new T3.Mesh(lathe([[-.025 * sc, .13 * sc], [-.025 * sc, .1764 * sc], [.025 * sc, .1764 * sc], [.025 * sc, .13 * sc]].concat([[-.025 * sc, .13 * sc]]), 24, -PI / 2 - .17, .34), stdMat('#6f7680', { side: T3.DoubleSide, roughness: .5 })); disc.position.y = -.13 * sc + .02; g.add(tagPart(disc, 'disc'));
  const bl = new T3.Group(); const geo = bladeGeom({ r0: .1764 * sc, r1: .252 * sc, c0: .056 * sc, c1: .056 * sc, s0: 35, s1: 60, t0: .10, t1: .05, J: 16, n: 14 });
  G.rotorMat = stdMat('#c9ced4', { metalness: .75, roughness: .3, side: T3.DoubleSide, clippingPlanes: [] });
  const mid = new T3.Mesh(geo, G.rotorMat); bl.add(tagPart(mid, 'compressor')); bl.position.y = -.13 * sc + .02; g.add(bl); g.userData.blade = bl;
  [-1, 1].forEach(sg => { const n = new T3.Mesh(geo, stdMat('#a7adb5', { metalness: .7, side: T3.DoubleSide })); n.position.y = -.13 * sc + .02; n.rotation.x = sg * 2 * PI / 36; g.add(n); });
  const cas = new T3.Mesh(lathe([[-.05 * sc, .25425 * sc], [.05 * sc, .25425 * sc], [.05 * sc, .262 * sc], [-.05 * sc, .262 * sc], [-.05 * sc, .25425 * sc]], 16, -PI / 2 - .2, .4), new T3.MeshStandardMaterial({ color: col('#f4f1ea'), transparent: true, opacity: .35, side: T3.DoubleSide })); cas.position.y = -.13 * sc + .02; g.add(cas); g.userData.casing = cas; g.userData.sc = sc; g.userData.y0 = -.13 * sc + .02;
  const secLine = new T3.LineLoop(new T3.BufferGeometry(), new T3.LineBasicMaterial({ color: col('#ff4f00') })); g.add(secLine); g.userData.sec = secLine;
  return g;
}
function buildCube() { const g = new T3.Group(); g.position.set(6, 1.0, 0); const c = new T3.Mesh(new T3.BoxGeometry(.5, .5, .5), new T3.MeshStandardMaterial({ color: col('#a7adb5'), metalness: .6, roughness: .35, transparent: true, opacity: .85 })); g.add(tagPart(c, 'disc')); g.userData.cube = c; const ed = new T3.LineSegments(new T3.EdgesGeometry(c.geometry), new T3.LineBasicMaterial({ color: col('#f4f1ea') })); c.add(ed); return g; }
function buildTerrain() {
  const g = new T3.Group(); g.position.set(0, 0, 10); const N = G.tier === 'low' ? 32 : 64, W = 6, Hh = 4.5;
  const geo = new T3.PlaneGeometry(W, Hh, N, N); geo.rotateX(-PI / 2); const p = geo.attributes.position, cols = [];
  for (let i = 0; i < p.count; i++) { const x = (p.getX(i) + W / 2) / W, y = 1 - (p.getZ(i) + Hh / 2) / Hh, f = land(x, y); p.setY(i, Math.min(1.6, (f - 99) * .03)); const t = clamp((f - 99) / 60, 0, 1); const [r, gg, b] = rampRGB(.05 + t * .6); const band = Math.floor((f - 96) / 2) % 2 ? 1 : .82; const cc = new T3.Color(r / 255 * band * .7, gg / 255 * band * .7, b / 255 * band * .7).convertSRGBToLinear(); cols.push(cc.r, cc.g, cc.b); }
  geo.setAttribute('color', new T3.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  G.terrMat = new T3.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0, transparent: true, opacity: 1 });
  g.add(new T3.Mesh(geo, G.terrMat));
  const ball = new T3.Mesh(new T3.SphereGeometry(.09, 20, 14), new T3.MeshStandardMaterial({ color: col('#ff4f00'), emissive: col('#ff4f00'), emissiveIntensity: .4 })); g.add(ball); g.userData.ball = ball;
  const wall = new T3.Mesh(new T3.PlaneGeometry(Hh, 1.8), new T3.MeshBasicMaterial({ color: col('#ff4f00'), transparent: true, opacity: .25, side: T3.DoubleSide })); wall.rotation.y = PI / 2; wall.position.set(-W / 2 + .7 * W, .9, 0); g.add(wall); g.userData.wall = wall;
  const eng = new T3.Group(); const nac = new T3.Mesh(new T3.CylinderGeometry(1, 1, 1.6, 40, 1, true), stdMat('#2a313c', { side: T3.DoubleSide })); nac.rotation.z = PI / 2; eng.add(nac); const fanD = new T3.Mesh(new T3.CircleGeometry(.95, 40), stdMat('#a7adb5', { side: T3.DoubleSide })); fanD.rotation.y = PI / 2; fanD.position.x = -.6; eng.add(fanD); eng.scale.setScalar(.5); eng.position.set(3.9, .9, -1.4); g.add(eng); g.userData.eng = eng;
  g.userData.W = W; g.userData.H = Hh; return g;
}
function buildFleet() { const g = new T3.Group(); g.position.set(0, 0, 18); const geo = new T3.CylinderGeometry(.32, .3, 1.0, 14); geo.rotateZ(PI / 2); const m = new T3.InstancedMesh(geo, new T3.MeshStandardMaterial({ color: col('#ffffff'), metalness: .5, roughness: .45 }), 100); const M4 = new T3.Matrix4(); for (let i = 0; i < 100; i++) { M4.makeTranslation(((i % 10) - 4.5) * 1.3, .35, (Math.floor(i / 10) - 4.5) * 1.0); m.setMatrixAt(i, M4); m.setColorAt(i, col('#a7adb5')); } g.add(tagPart(m, 'nacelle')); g.userData.m = m; return g; }
function buildNozzle() { const g = new T3.Group(); g.position.set(0, .6, -12); const pts = []; for (let i = 0; i <= 40; i++) { const x = i / 40 * 3, A = 1 + 1.4 * Math.pow(x - 1, 2) * (x > 1 ? 1 : 2.2); pts.push([x - 1.5, .28 * Math.sqrt(A)]); } const geo = lathe(pts, 48, 0, PI); const cols = new Float32Array(geo.attributes.position.count * 3).fill(.6); geo.setAttribute('color', new T3.BufferAttribute(cols, 3)); const m = new T3.Mesh(geo, new T3.MeshStandardMaterial({ vertexColors: true, side: T3.DoubleSide, roughness: .5, metalness: .2 })); g.add(tagPart(m, 'nozzle')); g.userData.m = m; const ring = new T3.Mesh(new T3.TorusGeometry(.4, .02, 8, 48), new T3.MeshBasicMaterial({ color: col('#ff4f00') })); ring.rotation.y = PI / 2; g.add(ring); g.userData.ring = ring; return g; }
function buildTurb() { const g = new T3.Group(); g.position.set(-6, .8, -6); const geo = new T3.BoxGeometry(1.2, .6, .2, 48, 1, 1); const cols = new Float32Array(geo.attributes.position.count * 3).fill(.5); geo.setAttribute('color', new T3.BufferAttribute(cols, 3)); const m = new T3.Mesh(geo, new T3.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .1 })); g.add(tagPart(m, 'turbine')); g.userData.m = m; return g; }
function buildAtmos() { const g = new T3.Group(); g.position.set(-7.5, 0, 0); const r = rng(5), pos = []; for (let i = 0; i < 300; i++) { const u = r(); const h = -Math.log(1 - u * (1 - Math.exp(-15 / 7))) * 7; pos.push((r() - .5) * 1.4, h * .4, (r() - .5) * 1.4); } const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.add(new T3.Points(geo, new T3.PointsMaterial({ color: col('#3f9cff'), size: .05 }))); const pole = new T3.Mesh(new T3.CylinderGeometry(.01, .01, 6, 6), new T3.MeshBasicMaterial({ color: col('#f4f1ea'), transparent: true, opacity: .4 })); pole.position.set(-.9, 3, 0); g.add(pole); const e = new T3.Mesh(new T3.CylinderGeometry(.15, .13, .4, 20), stdMat('#c9ced4')); e.rotation.z = PI / 2; g.add(e); g.userData.eng = e; return g; }
const PROPS = { tank: buildTank, blade6: buildBlade6, rotor: buildRotor, cube: buildCube, terrain: buildTerrain, fleet: buildFleet, nozzle: buildNozzle, turb: buildTurb, atmos: buildAtmos };
const ROUTE_PROPS = { f2: ['tank'], f6: ['blade6'], f10: ['rotor'], f11: ['cube'], f13: ['terrain'], f7: ['fleet'], f8: ['nozzle'], f12: ['turb'], f9: ['atmos'] };
function prop(k) { if (!G.props[k]) { G.props[k] = PROPS[k](); G.scene.add(G.props[k]); } return G.props[k]; }
/* arrows pool with DOM labels */
function mkArrow() { const g = new T3.Group(); const m = new T3.MeshBasicMaterial({ color: col('#ffffff'), depthTest: true }); const sh = new T3.Mesh(new T3.CylinderGeometry(.025, .025, 1, 10), m); sh.position.y = .5; const hd = new T3.Mesh(new T3.ConeGeometry(.07, .18, 14), m); g.add(sh); g.add(hd); g.userData = { sh, hd, m }; g.visible = false; G.scene.add(g); return g; }
function setArrow(i, from, vec, color, label, cls) {
  const a = G.arrows[i] || (G.arrows[i] = mkArrow()); const L = Math.hypot(vec[0], vec[1], vec[2]); a.visible = L > 1e-4; if (!a.visible) { G.alab[i] = null; return; }
  a.position.set(from[0], from[1], from[2]); a.userData.m.color.set(color); const hl = Math.min(.18, L * .4); a.userData.sh.scale.y = Math.max(1e-3, L - hl); a.userData.sh.position.y = (L - hl) / 2; a.userData.hd.position.y = L - hl / 2; a.userData.hd.scale.setScalar(hl / .18);
  const dir = new T3.Vector3(vec[0], vec[1], vec[2]).normalize(); a.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), dir);
  G.alab[i] = label ? { p: [from[0] + vec[0] * .6, from[1] + vec[1] * .6, from[2] + vec[2] * .6], t: label, cls: cls || '' } : null;
}
function hideArrows(from = 0) { for (let i = from; i < G.arrows.length; i++) { G.arrows[i].visible = false; G.alab[i] = null; } }

/* ---------- renderer ---------- */
function init3D() {
  T3 = W_.THREE; if (!T3 || !T3.WebGLRenderer) throw new Error('THREE missing');
  const cv = D_.createElement('canvas'); cv.id = 'gl'; cv.setAttribute('aria-hidden', 'true'); $('#stage').insertBefore(cv, $('#s2d'));
  const r = new T3.WebGLRenderer({ canvas: cv, antialias: G.tier !== 'low', alpha: true, powerPreference: 'high-performance' });
  if (!r.getContext()) throw new Error('no context');
  r.setPixelRatio(Math.min(W_.devicePixelRatio || 1, G.tier === 'high' ? 2 : 1.5)); r.outputEncoding = T3.sRGBEncoding; r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.localClippingEnabled = true; r.setClearColor(0x000000, 0);
  G.r = r; G.cv = cv;
  const sc = new T3.Scene(); G.scene = sc;
  try { const pm = new T3.PMREMGenerator(r); sc.environment = pm.fromScene(new T3.RoomEnvironment(), .04).texture; pm.dispose(); } catch (e) { errlog.push('env: ' + e.message); }
  sc.add(new T3.HemisphereLight(0xdfe6f0, 0x1a1d22, .7)); const dl = new T3.DirectionalLight(0xffffff, 1.2); dl.position.set(-4, 8, 6); sc.add(dl);
  const grid = new T3.GridHelper(60, 60, 0x3a414d, 0x232933); grid.material.transparent = true; grid.material.opacity = .55; sc.add(grid);
  G.cam = new T3.PerspectiveCamera(30, 1, .05, 200);
  G.ctl = new T3.OrbitControls(G.cam, cv); G.ctl.enableDamping = true; G.ctl.dampingFactor = .12; G.ctl.enablePan = false; G.ctl.minDistance = .4; G.ctl.maxDistance = 60;
  G.ctl.addEventListener('start', () => { G.userMoved = true; G.flight = null; app().classList.add('dragging'); });
  G.ctl.addEventListener('end', () => app().classList.remove('dragging'));
  G.engine = buildEngine(); sc.add(G.engine); G.arrows = []; G.alab = [];
  G.ring = new T3.Mesh(new T3.TorusGeometry(1, .015, 8, 96), new T3.MeshBasicMaterial({ color: col('#ff4f00') })); G.ring.rotation.y = PI / 2; sc.add(G.ring); G.ring.visible = false;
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
  const P = POSES[route] || POSES.home, sf = LAY.safe, W = LAY.W, H = LAY.H, portrait = sf.w / sf.h < 1;
  const pw = portrait && route === 'home' ? P.w * .62 : P.w;
  const dist = Math.max(P.h * H / (2 * sf.h * TAN15), pw * H / (2 * sf.w * TAN15));
  return { t: P.t.slice(), az: P.az + (portrait && route === 'home' ? 30 : 0), el: P.el, dist, cx: sf.x + sf.w / 2, cy: sf.y + sf.h / 2 };
}
const dirOf = (az, el) => [-Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG)];
function applyCam(P) { const c = G.cam, d = dirOf(P.az, P.el); c.position.set(P.t[0] + d[0] * P.dist, P.t[1] + d[1] * P.dist, P.t[2] + d[2] * P.dist); c.up.set(0, 1, 0); c.lookAt(P.t[0], P.t[1], P.t[2]); G.ctl.target.set(P.t[0], P.t[1], P.t[2]); offset(P.cx, P.cy); }
function offset(cx, cy) { const c = G.cam, W = LAY.W, H = LAY.H; c.aspect = W / H; c.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H); c.updateProjectionMatrix(); }
function readCam() { const c = G.cam, t = G.ctl.target, v = c.position.clone().sub(t), d = v.length(); return { t: [t.x, t.y, t.z], az: Math.atan2(-v.x, v.z) / DEG, el: Math.asin(clamp(v.y / d, -1, 1)) / DEG, dist: d, cx: G.pose ? G.pose.cx : LAY.W / 2, cy: G.pose ? G.pose.cy : LAY.H / 2 }; }
function interp(a, b, k) { let da = b.az - a.az; while (da > 180) da -= 360; while (da < -180) da += 360; return { t: a.t.map((v, i) => lerp(v, b.t[i], k)), az: a.az + da * k, el: lerp(a.el, b.el, k), dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)), cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k) }; }
function flyTo(route, ms) { const to = camFor(route); G.pose = to; G.userMoved = false; if (S.rm || !G.started || ms === 0) { G.flight = null; applyCam(to); return; } G.flight = { from: readCam(), to, t0: now(), ms }; }
function project3(p) { const v = new T3.Vector3(p[0], p[1], p[2]).project(G.cam); return { x: (v.x + 1) / 2 * LAY.W, y: (1 - v.y) / 2 * LAY.H, ok: v.z > -1 && v.z < 1 }; }

/* ---------- per-frame scene state from the SIMs ---------- */
const sm = { lp: .5, ex: 0, f5T: 20, bend: 0, N4: 25 };
function sceneUpdate(dt, t) {
  const R = RR(), E = G.engine, ghost = ['f5', 'f4', 'f3', 'f2'].includes(R);
  Object.keys(PROPS).forEach(k => { if (G.props[k]) G.props[k].visible = (ROUTE_PROPS[R] || []).includes(k) || (R === 'capstone' && false); });
  (ROUTE_PROPS[R] || []).forEach(prop);
  const farProps = ['f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'f12', 'f13'].includes(R);
  E.visible = !['f7', 'f8', 'f12', 'f10', 'f11'].includes(R) || true;
  G.ghostables.forEach(m => { const mats = Array.isArray(m.material) ? m.material : [m.material]; mats.forEach(mt => { mt.transparent = ghost; mt.opacity = ghost ? .16 : 1; mt.depthWrite = !ghost; }); });
  let lpRate = .5, hpRate = .8; G.ring.visible = false; G.sonic.visible = false; hideArrows(0); G.pipeMat.emissiveIntensity = 0; G.comb.material.emissiveIntensity = .9;
  const scale = S.route === 'capstone' ? 3.4 / 3 : 1; E.scale.setScalar(lerp(E.scale.x, scale, .08)); E.position.y = (1 - E.scale.x) * AXY;
  if (R === 'f1' || R === 'home') {
    const x = SIM.f1.get(), p = SIM.f1.params; lpRate = R === 'home' ? (G.spinUp ? 2 : .5) : Math.min(p.rpm / 60, 2);
    if (R === 'f1') { G.ring.visible = true; G.ring.scale.setScalar(Math.max(.05, p.r)); G.ring.position.set(-1.4, AXY, 0); setArrow(0, [-1.4, AXY + p.r, 0], [0, 0, -Math.min(2.2, x.v / 200)], '#ff4f00', `${fmt(x.v, 1)} m/s`, 'acc'); if (x.rSonic < 1.5) { G.sonic.visible = true; G.sonic.geometry.dispose(); G.sonic.geometry = new T3.RingGeometry(Math.min(1.49, x.rSonic), 1.5, 72); G.sonic.position.set(-1.38, AXY, 0); G.alab[1] = { p: [-1.38, AXY + 1.62, 0], t: 'faster than sound', cls: 'warm' }; } if (p.rpm / 60 > 2) G.alab[2] = { p: [-1.4, AXY - 1.75, 0], t: `${fmt(p.rpm)} rpm · shown slowed down`, cls: '' }; }
  }
  if (R === 'f2') { const x = SIM.f2.get(); G.pipeMat.emissiveIntensity = x.now / 2.5 * 1.6; const tk = prop('tank'); tk.userData.fluid.scale.y = Math.max(.01, 1 - x.usedNow / 22000); tk.userData.fluid.position.y = .5 * tk.userData.fluid.scale.y; G.alab[0] = { p: [3.4, 1.45, 1.2], t: `tank ${fmt(Math.max(0, 22000 - x.usedNow))} kg`, cls: '' }; G.alab[1] = { p: [1.0, AXY + 1.75, .2], t: `flow ${fmt(x.now, 2)} kg/s`, cls: 'cold' }; }
  if (R === 'f5') { const x = SIM.f5.get(); sm.f5T = lerp(sm.f5T, x.T, .25); const m = mounts(sm.f5T); setArrow(0, [-.6, AXY + 1.2, 0], [0, m.A / 100 + Math.sign(m.A) * .15, 0], m.A >= 0 ? '#3f9cff' : '#ff9a3c', `front ${fmt(m.A, 1)} kN`, m.A >= 0 ? 'cold' : 'warm'); setArrow(1, [1.9, AXY + 1.2, 0], [0, m.B / 100 + .15, 0], '#3f9cff', `rear ${fmt(m.B, 1)} kN`, 'cold'); setArrow(2, [.4, AXY, 0], [0, -.589 - .15, 0], '#f4f1ea', 'weight 58.9 kN'); setArrow(3, [-1.9, AXY, 0], [-(sm.f5T / 100 + .15), 0, 0], '#ff4f00', `thrust ${fmt(sm.f5T, 1)} kN`, 'acc'); }
  if (R === 'f3') { const x = SIM.f3.get(), p = SIM.f3.params, P0 = [-1.47, AXY + p.r, .05], s = 1 / 220; lpRate = .05; G.ring.visible = true; G.ring.scale.setScalar(p.r); G.ring.position.set(-1.47, AXY, 0); setArrow(0, P0, [x.c * s, 0, 0], '#3f9cff', 'air, c', 'cold'); setArrow(1, [P0[0] + x.c * s, P0[1], P0[2]], [0, 0, -x.U * s], '#f4f1ea', 'blade, U'); setArrow(2, P0, [x.c * s, 0, -x.U * s], '#ff9a3c', `w ${fmt(x.w, 0)} m/s, β ${fmt(x.beta, 1)}°`, 'warm'); }
  if (R === 'f4') { const x = SIM.f4.get(); sm.N4 = lerp(sm.N4, x.N, .2); lpRate = sm.N4 / 100 * 2; hpRate = sm.N4 / 100 * 3; G.comb.material.emissiveIntensity = .3 + 1.6 * Math.pow(sm.N4 / 100, 3); G.alab[0] = { p: [-1.47, AXY + 1.7, 0], t: `fan ${fmt(x.N, 1)}%`, cls: '' }; G.alab[1] = { p: [.78, AXY + .9, 0], t: `thrust ${fmt(x.thrust, 1)}%`, cls: 'warm' }; }
  if (R === 'f6') { const b = prop('blade6'), x = SIM.f6.get(), p = SIM.f6.params, amp = Math.min(2 * x.M, 250) / 1000, ph = t * 2 * PI * Math.min(3, .8 + p.r * 1.5); const tip = amp * Math.sin(ph) * (S.rm ? 0 : 1) + (S.rm ? amp : 0); const pos = b.userData.mesh.geometry.attributes.position, base = b.userData.base, sp = b.userData.mesh.geometry.attributes.span; for (let i = 0; i < pos.count; i++) { const u = sp.getX(i); pos.setZ(i, base[i * 3 + 2] + tip * u * u * (3 - u) / 2); } pos.needsUpdate = true; G.alab[0] = { p: [0, 1.75, 4.0], t: `tip travel ${fmt(Math.min(2 * x.M, 250))} mm · shown slowed down`, cls: '' }; if (2 * x.M > 250) G.alab[1] = { p: [0, 2.0, 4.0], t: 'it would have broken', cls: 'acc' }; lpRate = p.N / 60 / 30; }
  if (R === 'f7') { const f = prop('fleet'), x = SIM.f7.get(), p = SIM.f7.params; const cA = col('#a7adb5'), cW = col('#ff9a3c').multiplyScalar(.55); x.lives.forEach((l, i) => f.userData.m.setColorAt(i, l <= p.age ? cW : cA)); f.userData.m.instanceColor.needsUpdate = true; G.alab[0] = { p: [0, 1.6, 12.5], t: `${x.failed} of 100 failed by ${fmt(p.age)} flights`, cls: '' }; }
  if (R === 'f9') { const a = prop('atmos'), x = SIM.f9.get(); a.userData.eng.position.y = lerp(a.userData.eng.position.y, clamp(SIM.f9.params.h, 0, 15000) / 1000 * .4, .2); G.alab[0] = { p: [-7.1, a.userData.eng.position.y + .1, 0], t: `${fmt(SIM.f9.params.h)} m · tip Mach ${fmt(x.tipMach, 2)}`, cls: 'warm' }; }
  if (R === 'f10') { const ro = prop('rotor'), p = SIM.f10.params, x = SIM.f10.get(), sc = ro.userData.sc; const bl = ro.userData.blade; const ex = p.explode; bl.position.x = Math.min(ex, .5) * 2 * .08 * sc; bl.position.y = ro.userData.y0 + Math.max(0, ex - .5) * 2 * .25; const grow = (1.25 - x.gap) * .02; ro.userData.casing.scale.setScalar(1); const hy = (.1764 + p.slice * (.252 - .1764)) * sc + ro.userData.y0; G.rotorMat.clippingPlanes = p.slice > .01 && p.slice < .99 ? [new T3.Plane(new T3.Vector3(0, -1, 0), hy + bl.position.y - ro.userData.y0 + ro.position.y)] : []; G.alab[0] = { p: [0, ro.position.y + hy + .1, ro.position.z], t: `slice ${fmt(p.slice * 100)}% · t ${fmt(x.tmax, 1)} mm`, cls: 'acc' }; G.alab[1] = { p: [0, ro.position.y + .252 * sc + ro.userData.y0 + .06, ro.position.z + .2], t: x.gap <= 0 ? 'RUB' : `gap ${fmt(x.gap, 2)} mm`, cls: x.gap <= 0 ? 'acc' : '' }; }
  if (R === 'f8') { const nz = prop('nozzle'), x = SIM.f8.get(), M = x.cur > 0 && isFinite(x.cur) ? x.cur : .05; const geo = nz.userData.m.geometry, pa = geo.attributes.position, ca = geo.attributes.color; for (let i = 0; i < pa.count; i++) { const xx = pa.getX(i) + 1.5, loc = xx < 1 ? Math.min(M, 1) * (.4 + .6 * xx) : (M > 1 ? 1 + (M - 1) * (xx - 1) / 2 : M * (1 - .3 * (xx - 1))); const [r, g2, b] = rampRGB(clamp(.08 + .22 * loc, 0, 1)); ca.setXYZ(i, r / 255, g2 / 255, b / 255); } ca.needsUpdate = true; const p = SIM.f8.params, xs = M > 1 ? 1 + Math.sqrt(Math.max(0, p.target - 1) / 1.4) : 1 - Math.sqrt(Math.max(0, p.target - 1) / 3.08); nz.userData.ring.position.x = xs - 1.5; const A = 1 + 1.4 * Math.pow(xs - 1, 2) * (xs > 1 ? 1 : 2.2); nz.userData.ring.scale.setScalar(.28 * Math.sqrt(A) / .4); G.alab[0] = { p: [nz.position.x + xs - 1.5, nz.position.y + .7, nz.position.z], t: `guess Mach ${isFinite(x.cur) && x.cur > 0 ? fmt(x.cur, 4) : 'invalid'}`, cls: 'acc' }; }
  if (R === 'f13') { const tr = prop('terrain'), p = SIM.f13.params, W = tr.userData.W, Hh = tr.userData.H; const bx = -W / 2 + p.x * W, bz = Hh / 2 - p.y * Hh, by = Math.min(1.6, (land(p.x, p.y) - 99) * .03) + .09; const b = tr.userData.ball; b.position.set(lerp(b.position.x, bx, .25), lerp(b.position.y, by, .25), lerp(b.position.z, bz, .25)); tr.userData.wall.visible = !!p.wall; const D = 2 + 2 * p.x; tr.userData.eng.scale.set((1 + p.y * .4) * .5, D / 6, D / 6); G.terrMat.opacity = FS.fog || S.beat !== 0 ? 1 : .25; G.alab[0] = { p: [3.9, 1.75, tr.position.z - 1.4], t: `D ${fmt(D, 2)} m · fuel-burn ${fmt(land(p.x, p.y), 2)}`, cls: '' }; }
  if (R === 'f11') { const c = prop('cube'), x = SIM.f11.get(), p = SIM.f11.params; c.userData.cube.rotation.z = lerp(c.userData.cube.rotation.z, p.th * DEG, .3); const a = c.userData.cube.rotation.z, o = c.position, h = .25, s = 1 / 600, cs = Math.cos(a), sn = Math.sin(a); const n = (k, ux, uy, sig, lab) => { const out = sig >= 0, L = Math.max(.05, Math.abs(sig) * s), dx = ux * cs - uy * sn, dy = ux * sn + uy * cs; const f = [o.x + dx * h, o.y + dy * h, o.z]; if (out) setArrow(k, f, [dx * L, dy * L, 0], '#ff9a3c', lab, 'warm'); else setArrow(k, [f[0] + dx * L, f[1] + dy * L, f[2]], [-dx * L, -dy * L, 0], '#3f9cff', lab, 'cold'); }; n(0, 1, 0, x.sxp, `${fmt(x.sxp, 0)} MPa`); n(1, -1, 0, x.sxp, ''); n(2, 0, 1, x.syp, `${fmt(x.syp, 0)}`); n(3, 0, -1, x.syp, ''); const L = x.txy * s; if (Math.abs(L) > .01) { const sh = (k, px, py, vx, vy, lab) => setArrow(k, [o.x + (px * cs - py * sn), o.y + (px * sn + py * cs), o.z + .26], [vx * cs - vy * sn, vx * sn + vy * cs, 0], '#f4f1ea', lab); sh(4, h + .04, -L / 2, 0, L, `shear ${fmt(x.txy, 0)}`); sh(5, -h - .04, L / 2, 0, -L, ''); sh(6, -L / 2, h + .04, L, 0, ''); sh(7, L / 2, -h - .04, -L, 0, ''); } }
  if (R === 'f12') { const tb = prop('turb'), x = SIM.f12.get(), p = SIM.f12.params, [Ts, dT] = SHAPE_T[p.shape] || SHAPE_T.hotfaces; const geo = tb.userData.m.geometry, pa = geo.attributes.position, ca = geo.attributes.color; for (let i = 0; i < pa.count; i++) { const u = clamp(pa.getX(i) / 1.2 + .5, 0, 1); const [r, g2, b] = rampRGB(tOfT(Ts + dT * x.prof(u))); ca.setXYZ(i, r / 255, g2 / 255, b / 255); } ca.needsUpdate = true; G.alab[0] = { p: [-6, 1.25, -6], t: `centre ${fmt(Ts + dT * x.centre)} °C`, cls: 'warm' }; }
  /* explode on home and f5 */
  G.explode = lerp(G.explode, G.explodeT, S.rm ? 1 : .08);
  if (G.fan) { G.fan.position.x = -1.47 - G.explode * 1.6; G.lp.position.x = G.explode * .8; G.hp.position.x = G.explode * .3; }
  G.spin.lp += lpRate * 2 * PI * dt * (S.rm ? 0 : 1); G.spin.hp += hpRate * 2 * PI * dt * (S.rm ? 0 : 1);
  if (G.fan) { G.fan.rotation.x = G.spin.lp; G.lp.rotation.x = G.spin.lp; G.hp.rotation.x = G.spin.hp; }
}
function labelsUpdate() {
  const host = $('#labels'); const items = G.alab.map((a, i) => a).filter(Boolean);
  while (G.labels.length < items.length) { const d = el('div', 'lb'); host.appendChild(d); G.labels.push(d); }
  const boxes = [];
  G.labels.forEach((d, i) => { const a = items[i]; if (!a) { d.style.display = 'none'; return; } const p = project3(a.p); if (!p.ok) { d.style.display = 'none'; return; } d.style.display = ''; if (d.textContent !== a.t) d.textContent = a.t; d.className = 'lb ' + a.cls; const w = d.offsetWidth || 80, h = 24; let x = p.x + 10, y = p.y - h / 2; for (let k = 0; k < 8; k++) { const hit = boxes.find(b => x < b[0] + b[2] && x + w > b[0] && y < b[1] + b[3] && y + h > b[1]); if (!hit) break; y = hit[1] + hit[3] + 2; } x = clamp(x, 4, LAY.W - w - 4); y = clamp(y, 52, LAY.H - h - 4); boxes.push([x, y, w, h]); d.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; });
  G.lbBoxes = boxes;
}
function frame() {
  if (!G.ok) return; const t = now(), dt = Math.min(.05, (t - (G.last || t)) / 1000); G.last = t;
  try {
    if (G.flight) { const k = clamp((t - G.flight.t0) / G.flight.ms, 0, 1); applyCam(interp(G.flight.from, G.flight.to, easeIO(k))); if (k >= 1) G.flight = null; }
    else { G.ctl.update(); if (G.pose) offset(G.pose.cx, G.pose.cy); }
    sceneUpdate(dt, t / 1000); G.r.render(G.scene, G.cam); labelsUpdate(); hsUpdate(); G.calls = G.r.info.render.calls; G.tris = G.r.info.render.triangles;
  } catch (e) { if (!G.loopErr) { G.loopErr = 1; errlog.push('loop: ' + e.message); try { console.error(e); } catch (_) {} } }
  if (!D_.hidden && !(LAY.cls === 'phone' && S.snap === 'full' && !S.focus) && !(S.overlay === 'map' && LAY.cls !== 'wide')) G.raf = requestAnimationFrame(frame); else G.raf = setTimeout(() => requestAnimationFrame(frame), 250);
}
function resize3() { if (!G.ok) return; G.r.setSize(LAY.W, LAY.H, false); G.cv.style.width = '100%'; G.cv.style.height = '100%'; }
/* home hotspots (§5.5), shared by 2D and 3D */
function hsUpdate() {
  if (!STAGE.st.hs) return; const host = $('#labels');
  ORDER.forEach((id, i) => {
    let b = $('#hs-' + id); if (!b) { b = el('button', 'hs', `<i>${i + 1}</i>`); b.id = 'hs-' + id; b.type = 'button'; b.setAttribute('aria-label', `Tool ${i + 1}: ${C[id].q}`); b.dataset.tip = C[id].q; b.addEventListener('click', () => go(id)); host.appendChild(b); }
    b.classList.toggle('ok', learned.has(id)); b.classList.add('on');
    let p; if (STAGE.st.mode === 'gl') { const a = ANCH3[id]; p = project3([a[0] * G.engine.scale.x, a[1] * G.engine.scale.y + G.engine.position.y, a[2] * G.engine.scale.z]); } else { const d = STAGE.st.d2; if (!d) return; const [u, v] = HS2D[id]; p = { x: d.box.x + (u - d.vb[0]) / d.k, y: d.box.y + (v - d.vb[1]) / d.k, ok: true }; }
    b.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px)`;
  });
  if (LAY.cls === 'phone') { const bs = ORDER.map(id => $('#hs-' + id)).filter(Boolean); for (let it = 0; it < 4; it++) for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const pa = bs[i].style.transform.match(/-?\d+/g).map(Number), pb = bs[j].style.transform.match(/-?\d+/g).map(Number); const dx = pb[0] - pa[0], dy = pb[1] - pa[1], d = Math.hypot(dx, dy); if (d < 44) { const push = (44 - d) / 2 + 1, ux = d ? dx / d : 1, uy = d ? dy / d : 0; bs[i].style.transform = `translate(${Math.round(pa[0] - ux * push)}px,${Math.round(pa[1] - uy * push)}px)`; bs[j].style.transform = `translate(${Math.round(pb[0] + ux * push)}px,${Math.round(pb[1] + uy * push)}px)`; } } }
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
    if (st.pick) $$('.pt', s2d()).forEach(p => { p.classList.add('hit'); p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.setAttribute('aria-label', PARTNAMES[p.dataset.part] || p.dataset.part); p.style.pointerEvents = 'all'; });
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
      $$('.hs').forEach(h => h.classList.remove('on')); st.hs = false; st.capRoute = null;
      if (st.mode === 'gl') { if (changed) flyTo(route, 1200); G.spinUp = false; }
      else { render2D(); if (!st.anim) loop2D(); }
    },
    refit() { if (st.mode === 'gl') { resize3(); const to = camFor(RR()); if (G.userMoved) { G.pose = Object.assign(G.pose || to, { cx: to.cx, cy: to.cy }); } else { G.pose = to; if (!G.flight) applyCam(to); else G.flight.to = to; } } else render2D(); },
    act(key) { if (key === 'homeReveal' || key === 'f1core') { G.spinUp = true; setTimeout(() => { G.spinUp = false; }, 2400); } poke(); },
    highlight(key) { st.hl = key; },
    stepLight() {},
    pickMode(targets, cb) { st.targets = targets; st.pick = targets ? cb : null; if (st.mode !== 'gl') render2D(); },
    flash(part) { if (st.mode !== 'gl') { const el2 = $(`[data-part="${part}"]`, s2d()); if (el2) { el2.style.transition = 'opacity .2s'; let n = 0; const iv = setInterval(() => { el2.style.opacity = n % 2 ? '1' : '.2'; if (++n > 5) { clearInterval(iv); el2.style.opacity = ''; } }, 180); } return; } const ms = PART3[part] || []; ms.forEach(m => { const mt = m.material; if (!mt || !mt.emissive) return; const e0 = mt.emissive.clone(), i0 = mt.emissiveIntensity; mt.emissive.set('#ff4f00'); mt.emissiveIntensity = 1; setTimeout(() => { mt.emissive.copy(e0); mt.emissiveIntensity = i0; }, 900); }); },
    hotspots(on) { st.hs = !!on; if (!on) $$('.hs').forEach(h => h.classList.remove('on')); else hsUpdate(); },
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
