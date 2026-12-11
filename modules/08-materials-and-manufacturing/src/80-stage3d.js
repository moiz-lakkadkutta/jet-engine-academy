/* ===== 3D stage: six zoom levels, cross-faded ===== */
function init3D() {
  const T3 = W_.THREE, cv = $('#gl');
  let R; try { R = new T3.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  if (!R.getContext()) return null;
  const phone = () => LAY.cls === 'phone';
  R.setPixelRatio(Math.min(phone() ? 1.5 : 2, W_.devicePixelRatio || 1));
  R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = 0.9; R.setClearColor(0x000000, 0);
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(32, 1, 0.01, 4000);
  try { const pm = new T3.PMREMGenerator(R); scene.environment = pm.fromScene(new T3.RoomEnvironment(), 0.04).texture; } catch (e) {}
  scene.add(new T3.HemisphereLight(0xf4f1ea, 0x1a1d24, 0.45));
  const key = new T3.DirectionalLight(0xffffff, 1.1); key.position.set(4, 8, 6); scene.add(key);
  const rim = new T3.DirectionalLight(0x8fd0ff, 0.35); rim.position.set(-6, 2, -5); scene.add(rim);
  const world = new T3.Group(); scene.add(world);
  const V = (x, y, z) => new T3.Vector3(x, y, z), C3 = c => new T3.Color(c);
  const rampC = T => { const c = rampRGB(T); return new T3.Color(c[0] / 255, c[1] / 255, c[2] / 255).convertSRGBToLinear(); };
  const std = (o) => new T3.MeshStandardMaterial(Object.assign({ color: 0xb5aea3, metalness: .75, roughness: .4, envMapIntensity: .55 }, o));
  const emissiveVC = m => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vColor.rgb;'); }; m.customProgramCacheKey = () => 'evc'; return m; };
  const L = []; // levels: {outer, inner, A (anchor in level frame units), mats:[]}
  const mkLevel = (scale) => { const outer = new T3.Group(), inner = new T3.Group(); inner.scale.setScalar(scale); outer.add(inner); world.add(outer); const l = { outer, inner, A: V(0, 0, 0), mats: null, upd: null }; L.push(l); return l; };

  /* ---------- level 0: engine (metres, frame 4 m) ---------- */
  const l0 = mkLevel(2.5), P = {}; // part meshes
  const lathe = (pts, mat, seg) => { const g = new T3.LatheGeometry(pts.map(p => new T3.Vector2(p[1], p[0])), seg || 64, 0, Math.PI * 1.5); g.rotateZ(-Math.PI / 2); return new T3.Mesh(g, mat); };
  const shell = (prof, th) => { const o = prof.map(p => [p[0], p[1]]), i = prof.slice().reverse().map(p => [p[0], p[1] - th]); return o.concat(i, [o[0]]); };
  const stationT = { spinner: 20, fanBlades: 20, fanCase: 20, booster: 90, hpcFront: 300, hpcRear: 600, combLiner: 1000, fuelNozzles: 300, hptVane: 1100, hptBlade: 1000, hptShroud: 1200, hptDisc: 650, lptBlades: 800, lptLast: 650, lptCase: 650, lpShaft: 150, hpShaft: 350, bearings: 120, exhaust: 550 };
  const partMat = id => { const m = std({ color: 0x8f887d, side: T3.DoubleSide, roughness: .45 }); m.userData.base = m.color.clone(); m.userData.T = stationT[id] || 20; return m; };
  const add0 = (id, mesh) => { mesh.userData.id = id; (P[id] = P[id] || []).push(mesh); l0.inner.add(mesh); return mesh; };
  const ring = (id, n, x, r0, r1, chord, th, pitch, twist, mat) => {
    const g = new T3.BoxGeometry(chord, r1 - r0, th, 1, 4, 1); const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), t = (y + (r1 - r0) / 2) / (r1 - r0), a = (pitch + twist * t) * Math.PI / 180, X = pos.getX(i), Z = pos.getZ(i); pos.setXYZ(i, X * Math.cos(a) - Z * Math.sin(a), y + (r0 + r1) / 2, X * Math.sin(a) + Z * Math.cos(a)); }
    g.computeVertexNormals();
    const im = new T3.InstancedMesh(g, mat || partMat(id), n), M = new T3.Matrix4(), q = new T3.Quaternion(); let k = 0;
    for (let i = 0; i < n; i++) { const ph = i / n * Math.PI * 2; if (ph > Math.PI * 0.25 && ph < Math.PI * 0.75 && id !== 'fanBlades') { } q.setFromAxisAngle(V(1, 0, 0), ph); M.compose(V(x, 0, 0), q, V(1, 1, 1)); im.setMatrixAt(k++, M); }
    im.count = k; im.userData.anc = V(x, r1, 0); return add0(id, im);
  };
  // shells
  add0('spinner', lathe([[-1.75, 0], [-1.6, 0.14], [-1.45, 0.22], [-1.3, 0.26]], partMat('spinner')));
  add0('fanCase', lathe(shell([[-1.55, 1.22], [-1.3, 1.25], [-0.9, 1.24], [-0.4, 1.18], [0.1, 1.05]], 0.05), partMat('fanCase')));
  add0('fanCase', lathe(shell([[-1.38, 1.30], [-1.0, 1.30]], 0.07), partMat('fanCase')));
  P.containment = [P.fanCase[1]];
  add0('lptCase', lathe(shell([[-0.95, 0.62], [-0.4, 0.56], [0.3, 0.52], [0.95, 0.56], [1.55, 0.72], [1.75, 0.70]], 0.03), partMat('lptCase')));
  add0('combLiner', lathe(shell([[0.32, 0.47], [0.52, 0.49], [0.72, 0.45]], 0.015), partMat('combLiner')));
  add0('combLiner', lathe(shell([[0.32, 0.34], [0.52, 0.32], [0.72, 0.36]], 0.015), P.combLiner[0].material));
  add0('hptShroud', lathe(shell([[0.78, 0.485], [0.88, 0.49]], 0.02), partMat('hptShroud')));
  add0('exhaust', lathe([[1.6, 0.34], [1.85, 0.22], [2.1, 0.02], [2.12, 0]], partMat('exhaust')));
  add0('lpShaft', lathe([[-1.3, 0.06], [1.65, 0.06]], partMat('lpShaft'), 24));
  add0('hpShaft', lathe(shell([[-0.45, 0.15], [0.9, 0.15]], 0.025), partMat('hpShaft'), 32));
  const disc = add0('hptDisc', lathe([[0.79, 0.07], [0.79, 0.12], [0.81, 0.18], [0.81, 0.33], [0.79, 0.36], [0.87, 0.36], [0.85, 0.33], [0.85, 0.18], [0.87, 0.12], [0.87, 0.07]], partMat('hptDisc')));
  // blade rows
  ring('fanBlades', 18, -1.15, 0.26, 1.18, 0.34, 0.035, 50, -28);
  [[-0.88, 0.30, 0.50], [-0.80, 0.30, 0.49], [-0.72, 0.30, 0.48]].forEach(r => ring('booster', 40, r[0], r[1], r[2], 0.05, 0.012, 40, -10));
  const bm = P.booster[0].material; P.booster.forEach(m => m.material = bm);
  for (let i = 0; i < 9; i++) { const x = -0.40 + i * 0.075, id = i < 4 ? 'hpcFront' : 'hpcRear'; const m = ring(id, 48, x, 0.20 + i * 0.012, 0.45 - i * 0.008, 0.045, 0.01, 40, -12); if (P[id].length > 1) m.material = P[id][0].material; }
  ring('hptVane', 40, 0.75, 0.355, 0.48, 0.05, 0.02, 60, 0);
  ring('hptBlade', 60, 0.83, 0.36, 0.475, 0.04, 0.016, -50, -18);
  for (let i = 0; i < 6; i++) { const id = i < 4 ? 'lptBlades' : 'lptLast'; const m = ring(id, 70, 1.0 + i * 0.12, 0.36 + i * 0.012, 0.52 + i * 0.035, 0.06, 0.008, 45 * (i % 2 ? -1 : 1), -10); if (P[id].length > 1) m.material = P[id][0].material; }
  { const g = new T3.ConeGeometry(0.018, 0.06, 8); g.rotateZ(-Math.PI / 2); const im = new T3.InstancedMesh(g, partMat('fuelNozzles'), 18), M = new T3.Matrix4(), q = new T3.Quaternion(); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; M.compose(V(0.34, Math.cos(a) * 0.40, Math.sin(a) * 0.40), q, V(1, 1, 1)); im.setMatrixAt(i, M); } add0('fuelNozzles', im); }
  { const g = new T3.TorusGeometry(0.1, 0.018, 8, 32); g.rotateY(Math.PI / 2); const im = new T3.InstancedMesh(g, partMat('bearings'), 4), M = new T3.Matrix4(), q = new T3.Quaternion(); [-1.0, -0.42, 0.92, 1.5].forEach((x, i) => { M.compose(V(x, 0, 0), q, V(1, 1, 1)); im.setMatrixAt(i, M); }); add0('bearings', im); }
  // cut faces: dark caps behind for depth
  l0.inner.position.x = -0.15 * 2.5;
  l0.A = V((0.83 - 0.15) * 2.5, 0.42 * 2.5, 0);
  const allPartMats = () => { const s = new Set(); Object.keys(P).forEach(k => P[k].forEach(m => s.add(m.material))); return [...s]; };
  l0.upd = () => {
    const hi = new Set(S.mode === 'zoom' && S.fam ? FAM.find(f => f.id === S.fam).p : S.hi);
    if (hi.has('fanCase')) hi.add('containment');
    allPartMats().forEach(m => { m.userData.hi = false; });
    Object.keys(P).forEach(id => P[id].forEach(mesh => { if (hi.has(id)) mesh.material.userData.hi = true; }));
    if (S.mode === 'zoom' && S.fam === 'comp') { P.fanCase[0].material.userData.hi = false; }
    allPartMats().forEach(m => { const on = m.userData.hi, any = hi.size > 0; m.color.copy(on ? C3(0xff4f00) : m.userData.base).multiplyScalar(any && !on ? 0.35 : 1); const T = m.userData.T; m.emissive.copy(on ? C3(0x401000) : T > 450 ? rampC(T).multiplyScalar(any ? .05 : .22 * clamp((T - 400) / 800, 0, 1)) : C3(0)); m.metalness = on ? .2 : .75; });
  };

  /* ---------- level 1: the blade (mm, frame 100 mm) ---------- */
  const l1 = mkLevel(0.1);
  const NS = 18, NC = 56; // span sections, points per section
  function sect(s) { // returns array of [x,z] around the airfoil (closed), chord 30 mm, t/c .22, camber 35deg, twist 18deg
    const c = 30, tc = 0.22, cam = 0.12, tw = (-9 + 18 * s) * Math.PI / 180, out = [];
    for (let i = 0; i < NC; i++) {
      const th = i / NC * Math.PI * 2, xc = (1 - Math.cos(th)) / 2, up = th < Math.PI ? 1 : -1;
      const t = 5 * tc * (0.2969 * Math.sqrt(xc) - 0.126 * xc - 0.3516 * xc * xc + 0.2843 * xc * xc * xc - 0.1036 * xc * xc * xc * xc);
      const yc = cam * 4 * xc * (1 - xc), X = (xc - 0.5) * c, Z = (yc + up * t) * c;
      out.push([X * Math.cos(tw) - Z * Math.sin(tw), X * Math.sin(tw) + Z * Math.cos(tw), xc, up]);
    }
    return out;
  }
  const bladeGeo = (() => {
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= NS; j++) { const s = j / NS, sc = 1 - 0.12 * s, pts = sect(s); pts.forEach((p, i) => { pos.push(p[0] * sc, s * 50, p[1] * sc); uv.push(i / NC, s); }); }
    for (let j = 0; j < NS; j++) for (let i = 0; i < NC; i++) { const a = j * NC + i, b = j * NC + (i + 1) % NC, c = a + NC, d = b + NC; idx.push(a, c, b, b, c, d); }
    // tip cap
    const tc = pos.length / 3; pos.push(0, 50, 0); uv.push(.5, 1); for (let i = 0; i < NC; i++) idx.push(NS * NC + i, tc, NS * NC + (i + 1) % NC);
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  })();
  const bcol = new Float32Array(bladeGeo.attributes.position.count * 3); bladeGeo.setAttribute('color', new T3.BufferAttribute(bcol, 3));
  const metalTat = (s, xc, cool, coat) => { const base = cool ? (coat ? 1000 : 1050) : 1650; const le = Math.exp(-xc * 7) * 70, mid = Math.exp(-Math.pow((s - .62) / .25, 2)) * 60, tip = s > .9 ? (s - .9) * 500 : 0, root = s < .15 ? -(0.15 - s) * 900 : 0; return base + (cool ? le + mid + tip + root : (le + mid) * .3); };
  function paintBlade() { const p = bladeGeo.attributes.position; for (let i = 0; i < p.count; i++) { const s = p.getY(i) / 50, u = bladeGeo.attributes.uv.getX(i); const xc = (1 - Math.cos(u * Math.PI * 2)) / 2; const T = metalTat(s, xc, S.cool, S.coat), c = rampC(T), k = clamp((T - 450) / 700, 0, 1.3); bcol[i * 3] = c.r * k; bcol[i * 3 + 1] = c.g * k; bcol[i * 3 + 2] = c.b * k; } bladeGeo.attributes.color.needsUpdate = true; }
  const bladeMat = emissiveVC(std({ color: 0x8e877c, metalness: .7, roughness: .35, vertexColors: true, emissive: 0xffffff, emissiveIntensity: 1.0 }));
  // vertexColors also multiplies base colour: keep base neutral by a second trick: base colour is multiplied by vColor -> use onBeforeCompile to skip
  bladeMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '').replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vColor.rgb;'); };
  const blade = new T3.Mesh(bladeGeo, bladeMat); l1.inner.add(blade);
  const rootMat = std({ color: 0x9a9388 });
  { const p = new T3.Mesh(new T3.BoxGeometry(36, 3, 24), rootMat); p.position.y = -1.5; l1.inner.add(p); const sk = new T3.Mesh(new T3.BoxGeometry(22, 10, 14), rootMat); sk.position.y = -8; l1.inner.add(sk);
    const sh = new T3.Shape(); const fy = [-13, -16, -19, -22, -25, -28]; sh.moveTo(-9, -13); [[-11, -15.5], [-8, -17], [-10, -19.5], [-7, -21], [-8.5, -23.5], [-5, -26]].forEach(p => sh.lineTo(p[0], p[1])); sh.lineTo(5, -26); [[8.5, -23.5], [7, -21], [10, -19.5], [8, -17], [11, -15.5], [9, -13]].forEach(p => sh.lineTo(p[0], p[1])); sh.lineTo(-9, -13);
    const fg = new T3.ExtrudeGeometry(sh, { depth: 16, bevelEnabled: false }); fg.translate(0, 0, -8); l1.inner.add(new T3.Mesh(fg, rootMat)); }
  { const tip = sect(1).map(p => V(p[0] * 0.88, 50.6, p[1] * 0.88)); const tg = new T3.TubeGeometry(new T3.CatmullRomCurve3(tip, true), 80, 0.5, 6, true); l1.inner.add(new T3.Mesh(tg, rootMat)); }
  // surface sampler
  const surf = (s, xc, up) => { // nearest grid vertex
    const j = Math.round(s * NS), pts = sect(j / NS); let best = 0, bd = 9; pts.forEach((p, i) => { if (p[3] !== up && xc > .02) return; const d = Math.abs(p[2] - xc); if (d < bd) { bd = d; best = i; } });
    const idx = j * NC + best, p = bladeGeo.attributes.position, n = bladeGeo.attributes.normal; return { p: V(p.getX(idx), p.getY(idx), p.getZ(idx)), n: V(n.getX(idx), n.getY(idx), n.getZ(idx)).normalize(), i: best, j };
  };
  // cooling holes
  const holes = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) holes.push([0.08 + i * 0.054, 0.01 + r * 0.012, r === 1 ? 1 : r === 0 ? 1 : -1]);
  [0.35, 0.55].forEach(xc => { for (let i = 0; i < 16; i++) holes.push([0.1 + i * 0.05, xc, -1]); });
  for (let i = 0; i < 18; i++) holes.push([0.1 + i * 0.045, 0.3, 1]);
  { const g = new T3.CircleGeometry(0.45, 10), im = new T3.InstancedMesh(g, new T3.MeshBasicMaterial({ color: 0x111316 }), holes.length), M = new T3.Matrix4(), q = new T3.Quaternion();
    holes.forEach((hh, k) => { const sp = surf(hh[0], hh[1], hh[2]); q.setFromUnitVectors(V(0, 0, 1), sp.n); M.compose(sp.p.clone().addScaledVector(sp.n, 0.08), q, V(1, 1, 1)); im.setMatrixAt(k, M); }); l1.inner.add(im);
    const sg = new T3.PlaneGeometry(0.5, 2.2), sm = new T3.InstancedMesh(sg, new T3.MeshBasicMaterial({ color: 0x111316, side: T3.DoubleSide }), 12); for (let i = 0; i < 12; i++) { const sp = surf(0.1 + i * 0.07, 0.97, -1); q.setFromUnitVectors(V(0, 0, 1), sp.n); M.compose(sp.p.clone().addScaledVector(sp.n, 0.1), q, V(1, 1, 1)); sm.setMatrixAt(i, M); } l1.inner.add(sm); }
  // film ribbons
  const filmTex = (() => { const c = h('canvas'); c.width = 64; c.height = 8; const x = c.getContext('2d'); for (let i = 0; i < 64; i++) { const a = 0.25 + 0.75 * Math.pow(Math.sin(i / 64 * Math.PI * 4) * .5 + .5, 2); x.fillStyle = `rgba(255,255,255,${a})`; x.fillRect(i, 0, 1, 8); } const t = new T3.CanvasTexture(c); t.wrapS = T3.RepeatWrapping; return t; })();
  const filmMat = new T3.MeshBasicMaterial({ color: 0x3f9cff, transparent: true, opacity: 0.32, alphaMap: filmTex, depthWrite: false, side: T3.DoubleSide });
  const films = new T3.Group(); l1.inner.add(films);
  [[0.02, 0.3, 1], [0.02, 0.3, -1], [0.35, 0.65, -1], [0.55, 0.9, -1], [0.3, 0.7, 1]].forEach(([x0, x1, up]) => {
    const pos = [], uv = [], idx = [], NSp = 10, NCh = 12;
    for (let a = 0; a <= NSp; a++) for (let b = 0; b <= NCh; b++) { const s = 0.08 + a / NSp * 0.84, xc = x0 + (x1 - x0) * b / NCh, sp = surf(s, xc, up), p = sp.p.addScaledVector(sp.n, 0.35 + b / NCh * .4); pos.push(p.x, p.y, p.z); uv.push(b / NCh, a / NSp); }
    for (let a = 0; a < NSp; a++) for (let b = 0; b < NCh; b++) { const i = a * (NCh + 1) + b; idx.push(i, i + 1, i + NCh + 1, i + 1, i + NCh + 2, i + NCh + 1); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(idx); films.add(new T3.Mesh(g, filmMat));
  });
  // gas streaks
  const NG = 70, gp = new Float32Array(NG * 6), gseed = []; const rr = lnPrng(9);
  for (let i = 0; i < NG; i++) gseed.push([rr() * 80 - 40, rr() * 60 - 5, rr() * 40 - 20, 0.5 + rr()]);
  const gGeo = new T3.BufferGeometry(); gGeo.setAttribute('position', new T3.BufferAttribute(gp, 3));
  const gas = new T3.LineSegments(gGeo, new T3.LineBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: .5, blending: T3.AdditiveBlending, depthWrite: false })); l1.inner.add(gas);
  l1.inner.position.y = -20 * 0.1; l1.inner.rotation.y = -0.35;
  const sA1 = surf(0.5, 0.42, -1); l1.A = l1.inner.localToWorld ? null : null;
  l1.inner.updateMatrixWorld(); l1.A = sA1.p.clone().applyMatrix4(l1.inner.matrix);

  /* ---------- level 2: grains on the same blade (frame 17 mm) ---------- */
  const l2 = mkLevel(10 / 17);
  const gTex = {}, gcv = h('canvas'); gcv.width = gcv.height = 256; const gctx = gcv.getContext('2d'), grainTexture = new T3.CanvasTexture(gcv); grainTexture.encoding = T3.sRGBEncoding; grainTexture.anisotropy = 4;
  function makeGrain(type, weak) {
    const k = type + (weak ? 'w' : ''); if (gTex[k]) return gTex[k];
    const N = 256, c = h('canvas'); c.width = c.height = N; const x = c.getContext('2d'), img = x.createImageData(N, N), r = lnPrng(21 + type);
    const n = type === 0 ? 300 : type === 1 ? 40 : 1, sd = []; for (let i = 0; i < n; i++) sd.push([r() * N, r() * N, 90 + r() * 127]);
    const id = new Int16Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let b = 0, bd = 1e12; for (let s = 0; s < n; s++) { let dx = Math.abs(i - sd[s][0]); dx = Math.min(dx, N - dx); let dy = Math.abs(j - sd[s][1]); dy = Math.min(dy, N - dy); if (type === 1) dy /= 25; const d = dx * dx + dy * dy; if (d < bd) { bd = d; b = s; } } id[j * N + i] = b; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const p = (j * N + i) * 4, s = id[j * N + i]; let g = sd[s][2]; const e = id[j * N + (i + 1) % N] !== s || id[((j + 1) % N) * N + i] !== s; if (type === 2) g = 170 - (((i % 14 === 7) && (j % 14 > 3 && j % 14 < 11)) || ((j % 14 === 7) && (i % 14 > 3 && i % 14 < 11)) ? 22 : 0); if (e && type !== 2) { if (weak) { img.data[p] = 255; img.data[p + 1] = 79; img.data[p + 2] = 0; img.data[p + 3] = 255; continue; } g *= .55; } img.data[p] = g; img.data[p + 1] = g * .97; img.data[p + 2] = g * .91; img.data[p + 3] = 255; }
    x.putImageData(img, 0, 0); gTex[k] = c; return c;
  }
  const grainState = { cur: null, from: null, t: 1 };
  function grainBlend() { const to = makeGrain(S.grain, S.weak); if (grainState.cur !== to) { grainState.from = grainState.cur; grainState.cur = to; grainState.t = S.rm || !grainState.from ? 1 : 0; } if (grainState.t <= 1) { gctx.globalAlpha = 1; if (grainState.from) gctx.drawImage(grainState.from, 0, 0); gctx.globalAlpha = grainState.t; gctx.drawImage(grainState.cur, 0, 0); gctx.globalAlpha = 1; grainTexture.needsUpdate = true; grainState.t += 1 / 24; } }
  grainTexture.wrapS = grainTexture.wrapT = T3.RepeatWrapping; grainTexture.repeat.set(3, 1);
  const etched = std({ map: grainTexture, metalness: .55, roughness: .45, color: 0xffffff });
  const blade2 = new T3.Mesh(bladeGeo, etched); l2.inner.add(blade2);
  const r2 = new T3.Group(); l2.inner.add(r2);
  // put level-1's anchor at the level-2 origin: same geometry, same pose
  blade2.rotation.y = -0.35; blade2.updateMatrix(); const a1local = sA1.p.clone().applyMatrix4(blade2.matrix); blade2.position.copy(a1local).multiplyScalar(-1);
  l2.A = V(0, 0, 0);

  /* ---------- level 3: the coated skin (µm, frame 280 µm) ---------- */
  const l3 = mkLevel(4.6 / 280);
  const sk = { cols: null, bc: null, sa: null, tgo: null, colGeo: null };
  const vc = (g) => { const c = new Float32Array(g.attributes.position.count * 3); g.setAttribute('color', new T3.BufferAttribute(c, 3)); return c; };
  const layerMat = (col, rough) => { const m = emissiveVC(std({ color: col, metalness: rough ? 0 : .5, roughness: rough || .5, vertexColors: true, emissive: 0xffffff })); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '').replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vColor.rgb;'); }; return m; };
  const BW = 300, BD = 140;
  const saG = new T3.BoxGeometry(BW, 70, BD, 1, 6, 1); saG.translate(0, -135, 0); const saC = vc(saG); sk.sa = new T3.Mesh(saG, layerMat(0x9a9387)); l3.inner.add(sk.sa);
  const bcG = new T3.BoxGeometry(BW, 100, BD, 1, 6, 1); bcG.translate(0, -50, 0); const bcC = vc(bcG); sk.bc = new T3.Mesh(bcG, layerMat(0x8a857e)); l3.inner.add(sk.bc);
  { const sp = new T3.InstancedMesh(new T3.SphereGeometry(4, 6, 4), std({ color: 0xc9c4ba, metalness: .4 }), 90), M = new T3.Matrix4(), q = new T3.Quaternion(), r = lnPrng(4); for (let i = 0; i < 90; i++) { M.compose(V((r() - .5) * (BW - 10), -96 + r() * 92, BD / 2 + 1 - r() * 2), q, V(1, 0.6, 0.2)); sp.setMatrixAt(i, M); } l3.inner.add(sp); }
  sk.tgo = new T3.Mesh(new T3.BoxGeometry(BW, 4, BD), std({ color: 0x23252b, metalness: .1, roughness: .8 })); sk.tgo.position.y = 2; l3.inner.add(sk.tgo);
  const NCOL = 60;
  function colGeom(hgt) { const g = new T3.CylinderGeometry(2.2, 2.6, hgt, 6, 4); g.translate(0, hgt / 2, 0); const tip = new T3.ConeGeometry(2.2, 6, 6); tip.translate(0, hgt + 3, 0); const m = mergeGeo([g, tip]); return m; }
  function mergeGeo(gs) { const pos = [], nor = [], idx = []; let o = 0; gs.forEach(g => { g = g.index ? g : g; const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); } const ix = g.index ? g.index.array : [...Array(p.count).keys()]; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + o); o += p.count; }); const m = new T3.BufferGeometry(); m.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); m.setIndex(idx); return m; }
  const colMat = layerMat(0xe9e4d8, .85);
  function buildCols() {
    if (sk.cols) { l3.inner.remove(sk.cols); sk.cols.geometry.dispose(); }
    const H_ = Math.max(1, S.tbc), g = colGeom(H_); vc(g); sk.colGeo = g;
    const im = new T3.InstancedMesh(g, colMat, NCOL * 3), M = new T3.Matrix4(), q = new T3.Quaternion(), r = lnPrng(8); let k = 0;
    for (let row = 0; row < 3; row++) for (let i = 0; i < NCOL; i++) { const x = -BW / 2 + 3 + i * (BW - 6) / (NCOL - 1), s = 0.9 + r() * .2; M.compose(V(x + (r() - .5), 4, BD / 2 - 3 - row * 6), q, V(1, s, 1)); im.setMatrixAt(k++, M); }
    sk.cols = im; im.visible = S.tbc > 0; l3.inner.add(im); sk.colH = H_;
  }
  // film hole lip + blue film
  const film3 = new T3.Mesh(new T3.PlaneGeometry(BW, BD * .8), filmMat.clone()); film3.rotation.x = -Math.PI / 2; l3.inner.add(film3);
  const gp3 = new Float32Array(40 * 6), g3s = []; for (let i = 0; i < 40; i++) g3s.push([rr() * BW - BW / 2, rr() * 80, rr() * BD - BD / 2, .6 + rr()]);
  const g3Geo = new T3.BufferGeometry(); g3Geo.setAttribute('position', new T3.BufferAttribute(gp3, 3)); l3.inner.add(new T3.LineSegments(g3Geo, gas.material));
  function paintSkin() {
    if (!sk.cols || sk.colH !== Math.max(1, S.tbc)) buildCols();
    const r = XS.coatSolve({ tTBC: S.tbc * 1e-6 }), k = T => clamp((T - 500) / 1000, 0.08, 1);
    const paint = (g, arr, y0, y1, T0, T1) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = clamp((p.getY(i) - y0) / (y1 - y0), 0, 1), T = lerp(T0, T1, t), c = rampC(T), kk = k(T); arr[i * 3] = c.r * kk; arr[i * 3 + 1] = c.g * kk; arr[i * 3 + 2] = c.b * kk; } g.attributes.color.needsUpdate = true; };
    paint(saG, saC, -170, -100, r.Tcold - 30, r.Tmetal); paint(bcG, bcC, -100, 0, r.Tmetal, r.Tbc);
    paint(sk.colGeo, sk.colGeo.attributes.color.array, 0, Math.max(1, S.tbc), r.Tbc, r.Tsurf);
    film3.position.y = Math.max(8, S.tbc + 10); sk.cols.visible = S.tbc > 0;
  }
  l3.inner.position.y = 0.6; l3.A = V(0, (-130) * 4.6 / 280 + 0.6, 0);

  /* ---------- level 4: γ′ cubes (µm, frame 1.9 µm) ---------- */
  const l4 = mkLevel(3.0);
  const rbox = (() => { const g = new T3.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, r = 0.08, v = V(0, 0, 0), c = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)); c.set(clamp(v.x, -.5 + r, .5 - r), clamp(v.y, -.5 + r, .5 - r), clamp(v.z, -.5 + r, .5 - r)); v.sub(c); if (v.length() > 1e-6) v.normalize().multiplyScalar(r); v.add(c); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; })();
  const NX = 5, NY = 4, NZ = 5, PER = 0.51;
  const cubes = new T3.InstancedMesh(rbox, std({ color: 0xd9d3c7, metalness: .25, roughness: .55 }), NX * NY * NZ); l4.inner.add(cubes);
  const sea = new T3.Mesh(new T3.BoxGeometry(NX * PER + .02, NY * PER + .02, NZ * PER + .02), new T3.MeshStandardMaterial({ color: 0x2b2f36, transparent: true, opacity: .35, depthWrite: false, metalness: 0, roughness: 1, side: T3.BackSide })); l4.inner.add(sea);
  const disl = new T3.Group(); l4.inner.add(disl);
  const dMat = new T3.MeshStandardMaterial({ color: 0xff4f00, emissive: 0xff4f00, emissiveIntensity: .55, metalness: 0, roughness: .4 });
  for (let d = 0; d < 8; d++) { const j = d % (NY - 1), zc = (d % NZ - (NZ - 1) / 2) * PER, y = (j - (NY - 2) / 2) * PER, pts = []; for (let i = 0; i <= 60; i++) { const x = -1.6 + i * 3.2 / 60; pts.push(V(x, y + Math.sin(i / 60 * Math.PI * 6) * .012, zc + PER / 2 + Math.sin(i * .9) * .015)); } const t = new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 60, 0.009, 5), dMat); t.userData.ph = d * .37; disl.add(t); }
  const raftS = { v: 0 };
  function layCubes() { const f = S.gpf, e = PER * Math.cbrt(Math.max(1e-4, f)), M = new T3.Matrix4(), q = new T3.Quaternion(); let k = 0; const rf = raftS.v; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let kz = 0; kz < NZ; kz++) { const sxz = lerp(e, PER * 1.01, rf), sy = lerp(e, e * .9, rf); M.compose(V((i - (NX - 1) / 2) * PER, (j - (NY - 1) / 2) * PER, (kz - (NZ - 1) / 2) * PER), q, V(sxz, sy, sxz)); cubes.setMatrixAt(k++, M); } cubes.instanceMatrix.needsUpdate = true; cubes.visible = f > 0.005; }
  l4.A = V(0, 0, (NZ / 2) * PER * 3.0);

  /* ---------- level 5: atoms (nm, frame 2.7 nm) ---------- */
  const l5 = mkLevel(5.2);
  const a = 0.357, al = [], ni = [];
  for (let i = 0; i <= 3; i++) for (let j = 0; j <= 3; j++) for (let k = 0; k <= 3; k++) al.push([i, j, k]);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k <= 3; k++) { ni.push([i + .5, j + .5, k]); ni.push([i + .5, k, j + .5]); ni.push([k, i + .5, j + .5]); }
  const atomG = new T3.SphereGeometry(1, 16, 12);
  const alM = new T3.InstancedMesh(atomG, std({ color: 0xffffff, metalness: .3, roughness: .35 }), al.length), niM = new T3.InstancedMesh(atomG, std({ color: 0xffffff, metalness: .6, roughness: .3 }), ni.length);
  l5.inner.add(alM, niM);
  const apb = new T3.Mesh(new T3.PlaneGeometry(4.2 * a, 4.2 * a), new T3.MeshBasicMaterial({ color: 0xff4f00, transparent: true, opacity: 0, side: T3.DoubleSide, depthWrite: false })); apb.rotation.x = -Math.PI / 2; apb.position.y = 0.25 * a; l5.inner.add(apb);
  const cellLines = (() => { const pts = []; for (let i = 0; i <= 3; i++) for (let j = 0; j <= 3; j++) { pts.push(i, j, 0, i, j, 3, i, 0, j, i, 3, j, 0, i, j, 3, i, j); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pts.map(v => (v - 1.5) * a), 3)); return new T3.LineSegments(g, new T3.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: .14 })); })();
  l5.inner.add(cellLines);
  const slipS = { v: 0, to: 0 }, rnd5 = lnPrng(17), randSite = ni.map(() => rnd5()), randAl = al.map(() => rnd5());
  function layAtoms() {
    const M = new T3.Matrix4(), q = new T3.Quaternion(), sh = slipS.v * a / 2, put = (im, list, rad, rnds, isAl) => list.forEach((p, i) => { const up = p[1] > 1.6; M.compose(V((p[0] - 1.5) * a + (up ? sh : 0), (p[1] - 1.5) * a, (p[2] - 1.5) * a + (up ? sh : 0)), q, V(rad, rad, rad)); im.setMatrixAt(i, M); const c = S.order ? (isAl ? C3(0xff4f00) : C3(0xb9b3a8)) : (rnds[i] < .25 ? C3(0x6f695f) : C3(0xb9b3a8)); im.setColorAt(i, c); });
    put(alM, al, 0.14 * a * 1.6, randAl, true); put(niM, ni, 0.13 * a * 1.6, randSite, false);
    alM.instanceMatrix.needsUpdate = niM.instanceMatrix.needsUpdate = true; if (alM.instanceColor) alM.instanceColor.needsUpdate = true; if (niM.instanceColor) niM.instanceColor.needsUpdate = true;
    apb.material.opacity = S.order ? 0.38 * clamp(1 - Math.abs((slipS.v % 2) - 1), 0, 1) : 0;
  }
  l5.A = V(0, 0, 0);
  l4.inner.rotation.y = 0.5; l5.inner.rotation.y = 0.6; l3.inner.rotation.y = -0.25;

  /* ---------- materials list per level for fading ---------- */
  L.forEach(l => { const s = new Set(); l.outer.traverse(o => { if (o.material) [].concat(o.material).forEach(m => s.add(m)); }); l.mats = [...s].map(m => [m, m.transparent, m.opacity]); });
  // materials shared across levels (gas.material, film) get the max alpha
  function setAlpha(l, al) { l.mats.forEach(([m, tr, op]) => { const v = op * al; if (m.userData.aSet === FRAME) m.opacity = Math.max(m.opacity, v); else { m.opacity = v; m.userData.aSet = FRAME; } const t = tr || al < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.depthWrite = !tr && al > 0.6; }); }

  /* ---------- camera, controls, input ---------- */
  const ctl = new T3.OrbitControls(cam, cv); ctl.enableZoom = false; ctl.enablePan = false; ctl.enableDamping = true; ctl.dampingFactor = .08; ctl.minPolarAngle = Math.PI / 2 - 0.87; ctl.maxPolarAngle = Math.PI / 2 + 0.87; ctl.rotateSpeed = .6;
  const DEF = { az: 0.42, el: 0.22 }; let dist = 20;
  const setCamDir = (az, el) => { cam.position.set(Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist); cam.lookAt(0, 0, 0); };
  setCamDir(DEF.az, DEF.el);
  cv.addEventListener('wheel', e => { e.preventDefault(); endIntro(); STG.tw = null; STG.z = clamp(STG.z + e.deltaY * 0.0018, 0, 5); S.zT = STG.z; if (S.mode === 'zoom') S.cap = 'stop'; snapLater(); }, { passive: false });
  const ptrs = new Map(); let pinch0 = null;
  cv.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 2) { const [p, q] = [...ptrs.values()]; pinch0 = [Math.hypot(p[0] - q[0], p[1] - q[1]), STG.z]; } });
  cv.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 2 && pinch0) { const [p, q] = [...ptrs.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); STG.tw = null; STG.z = clamp(pinch0[1] + Math.log(d / pinch0[0]) * 1.2, 0, 5); S.zT = STG.z; if (S.mode === 'zoom') S.cap = 'stop'; } });
  const pu = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2 && pinch0) { pinch0 = null; snapLater(); } };
  cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu);
  let snapT = 0; function snapLater() { clearTimeout(snapT); snapT = setTimeout(() => { const k = Math.round(STG.z); if (Math.abs(STG.z - k) < 0.15) flyTo(k, 350); }, 450); }
  cv.addEventListener('keydown', e => { if (e.key === '+' || e.key === '=') flyTo(Math.floor(STG.z + 1.01)); if (e.key === '-') flyTo(Math.ceil(STG.z - 1.01)); });

  /* ---------- leader line ---------- */
  const leader = $('#leader');
  function drawLeader(z) {
    let txt = null, wp = null; const k = Math.round(z);
    if (Math.abs(z - k) < 0.03 && !(isPhone() && S.mode === 'lesson' && S.detent > 0)) {
      if (k === 0 && S.hi.length && S.mode === 'lesson') { const id = S.hi[0], part = PARTS.find(p => p[0] === id); const m = P[id] && P[id][0]; if (part && m) { if (m.userData.anc) { wp = m.userData.anc.clone(); m.parent.localToWorld(wp); } else { const b = new T3.Box3().setFromObject(m); wp = b.getCenter(V(0, 0, 0)); wp.y = b.max.y * .9; } txt = part[1]; } }
      if (k === 3) { wp = sk.tgo.getWorldPosition(V(0, 0, 0)); wp.x += 3; txt = 'TGO: thinner than a red blood cell, decides the coating’s life'; }
      if (k === 5 && S.slip % 2 && S.order) { wp = apb.getWorldPosition(V(0, 0, 0)); wp.x += 1.5; txt = 'wrong neighbours: anti-phase boundary'; }
    }
    if (!txt) { leader.innerHTML = ''; return; }
    const p = wp.project(cam), rect = cv.getBoundingClientRect(), X = (p.x + 1) / 2 * rect.width, Y = (1 - p.y) / 2 * rect.height;
    const sr = safeRect(), w = Math.min(txt.length * 8.6 + 12, sr.w - 24), lx = clamp(X + 40, sr.x + 12, sr.x + sr.w - w - 12), ly = clamp(Y - 70, sr.y + 30, sr.y + sr.h - 20);
    leader.innerHTML = `<polyline points="${X},${Y} ${X + 20},${ly} ${lx},${ly}"/><circle cx="${X}" cy="${Y}" r="5"/><rect x="${lx - 4}" y="${ly - 22}" width="${w}" height="20" rx="4"/><text x="${lx}" y="${ly - 7}">${esc(txt.length * 8.6 > sr.w - 36 ? txt.split(':')[0] : txt)}</text>`;
  }

  /* ---------- frame ---------- */
  let FRAME = 0, lastT = now(), lastSync = '', vis = true, lastSafe = '';
  D_.addEventListener('visibilitychange', () => vis = !D_.hidden);
  function resize() {
    const sr = safeRect(), W = LAY.w, H = LAY.h, key = [W, H, sr.x, sr.y, sr.w, sr.h].join();
    if (key === lastSafe) return; lastSafe = key;
    R.setPixelRatio(Math.min(phone() ? 1.5 : 2, W_.devicePixelRatio || 1)); R.setSize(W, H, false); cam.aspect = W / H;
    const t = Math.tan(cam.fov * Math.PI / 360); dist = Math.max(11 / (2 * t * (sr.w / H) * 0.92), 6.6 / (2 * t * (sr.h / H) * 0.92));
    cam.setViewOffset(W, H, W / 2 - (sr.x + sr.w / 2), H / 2 - (sr.y + sr.h / 2), W, H); cam.updateProjectionMatrix();
    const dir = cam.position.clone().normalize(); cam.position.copy(dir.multiplyScalar(dist));
  }
  function sync() {
    const key = [S.hi.join(), S.fam, S.mode, S.cool, S.coat, S.grain, S.weak, S.tbc, S.gpf, S.order].join('|');
    if (key === lastSync) return; lastSync = key;
    l0.upd(); paintBlade(); grainBlend(); paintSkin(); layCubes(); layAtoms();
    films.visible = S.cool; film3.visible = S.cool;
    blade.material.roughness = S.coat ? .85 : .35; blade.material.metalness = S.coat ? .05 : .7; blade.material.envMapIntensity = S.coat ? .25 : .5; blade.material.color.set(S.coat ? 0x8f897e : 0x6e685f);
    const st = $('#stage'); if (st) st.style.setProperty('--sx', LAY.cls === 'wide' && S.mode === 'zoom' ? '62%' : '50%');
  }
  STG.listeners.push(() => { lastSync = ''; sync(); });
  function frame() {
    FRAME++; const t = now(), dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
    const covered = S.labOpen || (S.mode === 'lesson' && LAY.cls !== 'wide' && S.detent === 2);
    if (!vis || covered) return;
    resize(); sync();
    const z = STG.z, k = Math.min(4, Math.floor(z)), f = z - k;
    // raft and slip animation
    const rt = S.raft ? 1 : 0; if (raftS.v !== rt) { raftS.v = S.rm ? rt : clamp(raftS.v + Math.sign(rt - raftS.v) * dt / 1.2, 0, 1); layCubes(); }
    const st = S.order ? S.slip : 0; if (slipS.v !== st) { slipS.v = S.rm ? st : (Math.abs(st - slipS.v) < dt / .35 ? st : slipS.v + Math.sign(st - slipS.v) * dt / .35); layAtoms(); }
    if (grainState.t <= 1) grainBlend();
    // level transforms
    L.forEach((l, i) => { l.outer.visible = false; });
    const show = (i, s, pos, al) => { const l = L[i]; l.outer.visible = al > 0.003; l.outer.scale.setScalar(s); l.outer.position.copy(pos); setAlpha(l, al); };
    if (z >= 5 - 1e-6) show(5, 1, V(0, 0, 0), 1);
    else {
      const r = ZR[k], A = L[k].A, pan = A.clone().multiplyScalar(-f);
      const s1 = Math.pow(r, f), p1 = A.clone().multiplyScalar(1 - s1).add(pan);
      show(k, s1, p1, 1 - sstep(0.12, 0.5, f));
      const s2 = Math.pow(r, f - 1); show(k + 1, s2, A.clone().add(pan), sstep(0.06, 0.4, f));
    }
    // camera: orbit only when settled, otherwise ease back to default view
    const settled = Math.abs(f) < 0.02 || z >= 4.98;
    ctl.enabled = settled && S.mode !== 'lab';
    if (!settled) { const sph = new T3.Spherical().setFromVector3(cam.position); const tAz = DEF.az, tEl = Math.PI / 2 - DEF.el; sph.theta = lerp(sph.theta, tAz, 0.08); sph.phi = lerp(sph.phi, tEl, 0.08); sph.radius = dist; cam.position.setFromSpherical(sph); cam.lookAt(0, 0, 0); }
    else ctl.update();
    // animated bits
    if (!S.rm) {
      filmTex.offset.x -= dt * 0.6;
      const gpA = gGeo.attributes.position; gseed.forEach((g, i) => { g[0] += dt * 40 * g[3]; if (g[0] > 40) g[0] = -40; gp.set([g[0], g[1], g[2], g[0] + 3 * g[3], g[1] + 0.2, g[2]], i * 6); }); gpA.needsUpdate = true;
      g3s.forEach((g, i) => { g[0] += dt * 120 * g[3]; if (g[0] > BW / 2) g[0] = -BW / 2; const y = Math.max(8, S.tbc + 20) + g[1]; gp3.set([g[0], y, g[2], g[0] + 14 * g[3], y, g[2]], i * 6); }); g3Geo.attributes.position.needsUpdate = true;
      const sp = 0.35 * (1.15 - S.gpf); disl.children.forEach(d => { d.userData.ph += dt * sp; d.position.x = ((d.userData.ph % 1.4) - 0.7) * (S.raft ? 0.2 : 1); });
    } else { gseed.forEach((g, i) => gp.set([g[0], g[1], g[2], g[0] + 3 * g[3], g[1] + 0.2, g[2]], i * 6)); gGeo.attributes.position.needsUpdate = true; }
    // two passes: the outgoing level, then the incoming one drawn over it (never hidden inside the bigger level)
    R.autoClear = false; R.clear();
    const vis2 = L.map(l => l.outer.visible), inc = z >= 5 - 1e-6 ? -1 : k + 1;
    if (inc > 0 && vis2[inc]) { L[inc].outer.visible = false; R.render(scene, cam); R.clearDepth(); L.forEach((l, i) => l.outer.visible = i === inc); R.render(scene, cam); L.forEach((l, i) => l.outer.visible = vis2[i]); }
    else R.render(scene, cam);
    drawLeader(z);
  }
  // shader compile check
  try { R.compile(scene, cam); } catch (e) { return null; }
  sync(); grainBlend();
  return { frame, R, scene, cam };
}
