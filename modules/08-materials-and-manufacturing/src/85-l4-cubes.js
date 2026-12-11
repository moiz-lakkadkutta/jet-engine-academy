/* ===== stage level 4: γ′ cubes in γ lanes, and dislocations squeezing through ===== */
function buildL4(ctx) {
  const { T3, V, C3, lin, std, canvasTex } = ctx, SC = 2.4, NX = 5, NY = 4, NZ = 5, PER = 0.5;
  const g = new T3.Group(); g.scale.setScalar(SC);
  const clipW = new T3.Plane(V(0, -1, 0), 0), clipL = new T3.Plane(V(0, -1, 0), 0);
  /* γ′: warm ivory-gold rounded cubes, dotted to hint at the ordered lattice inside */
  const dots = canvasTex(64, 64, (x, w) => { x.fillStyle = '#e8c98a'; x.fillRect(0, 0, w, w); x.fillStyle = '#c9a463'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.beginPath(); x.arc(4 + i * 8, 4 + j * 8, 1.4, 0, 7); x.fill(); } }, true);
  const rbox = (() => { const gg = new T3.BoxGeometry(1, 1, 1, 6, 6, 6), p = gg.attributes.position, rr = 0.06, v = V(0, 0, 0), c = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)); c.set(clamp(v.x, -.5 + rr, .5 - rr), clamp(v.y, -.5 + rr, .5 - rr), clamp(v.z, -.5 + rr, .5 - rr)); v.sub(c); if (v.length() > 1e-6) v.normalize().multiplyScalar(rr); v.add(c); p.setXYZ(i, v.x, v.y, v.z); } gg.computeVertexNormals(); return gg; })();
  const cubeM = std({ color: 0xc8bca8, map: dots, metalness: .2, roughness: .5, envMapIntensity: .45, clippingPlanes: [clipW], clipShadows: false, side: T3.DoubleSide });
  const cubes = new T3.InstancedMesh(rbox, cubeM, NX * NY * NZ); g.add(cubes);
  /* γ: a translucent deep-teal sea */
  const W = NX * PER + .04, Hh = NY * PER + .04, D = NZ * PER + .04;
  const seaB = new T3.Mesh(new T3.BoxGeometry(W, Hh, D), new T3.MeshStandardMaterial({ color: C3(TOK.gam), emissive: C3(TOK.gam), emissiveIntensity: .55, transparent: true, opacity: .55, depthWrite: false, metalness: 0, roughness: .8, side: T3.BackSide, clippingPlanes: [clipW] }));
  const seaF = new T3.Mesh(new T3.BoxGeometry(W, Hh, D), new T3.MeshStandardMaterial({ color: C3(TOK.gam), emissive: C3(TOK.gam), emissiveIntensity: .25, transparent: true, opacity: .2, depthWrite: false, metalness: 0, roughness: .3, clippingPlanes: [clipW] }));
  seaB.material.userData.tr = seaF.material.userData.tr = true; g.add(seaB, seaF);
  /* the slice: teal lanes and gold cube sections on the slip plane */
  const laneM = new T3.MeshStandardMaterial({ color: C3(TOK.gam), emissive: C3('#1f8f98'), emissiveIntensity: .5, metalness: 0, roughness: .6, side: T3.DoubleSide });
  const lane = new T3.Mesh(new T3.PlaneGeometry(W - .04, D - .04), laneM); lane.rotation.x = -Math.PI / 2; g.add(lane);
  const capG = new T3.PlaneGeometry(1, 1); capG.rotateX(-Math.PI / 2);
  const caps = new T3.InstancedMesh(capG, std({ color: 0xc9a35a, map: dots, metalness: .1, roughness: .55, emissive: C3('#5a4520'), emissiveIntensity: .12, polygonOffset: true, polygonOffsetFactor: -2 }), NX * NZ); g.add(caps);
  const sheet = new T3.Mesh(new T3.PlaneGeometry(W + .3, D + .3), new T3.MeshBasicMaterial({ color: lin([.5, .8, .85]), transparent: true, opacity: .12, depthWrite: false, side: T3.DoubleSide })); sheet.rotation.x = -Math.PI / 2; sheet.material.userData.tr = true; g.add(sheet);
  /* dislocations: glowing lines that bow in the lanes, pin at the cubes, leave loops, and cut in pairs */
  const NS = 72, cyl = new T3.CylinderGeometry(1, 1, 1, 6, 1, true);
  const dM = new T3.MeshBasicMaterial({ color: lin([2.8, .3, 0]) }), loopM = new T3.MeshBasicMaterial({ color: lin([1.0, .16, 0]) }), apbM = new T3.MeshBasicMaterial({ color: C3(TOK.apb).multiplyScalar(1.3), transparent: true, opacity: .45, depthWrite: false, side: T3.DoubleSide });
  apbM.userData.tr = true;
  const lines = new T3.InstancedMesh(cyl, dM, 4 * (NS - 1)); lines.frustumCulled = false; g.add(lines);
  const loops = new T3.InstancedMesh(cyl, loopM, NX * NZ * 4 * 2); loops.frustumCulled = false; g.add(loops);
  const apb = new T3.InstancedMesh(capG, apbM, NX); apb.frustumCulled = false; g.add(apb);
  const arrows = new T3.Group(); { const m = new T3.MeshBasicMaterial({ color: lin([1.3, 1.25, 1.15]) }); [1, -1].forEach(sg => { const a = new T3.Group(), s = new T3.Mesh(new T3.CylinderGeometry(.03, .03, .45, 10), m), hd = new T3.Mesh(new T3.ConeGeometry(.09, .2, 14), m); s.position.y = .225; hd.position.y = .55; a.add(s, hd); a.position.y = sg * (Hh / 2 + .12); if (sg < 0) a.rotation.z = Math.PI; arrows.add(a); }); g.add(arrows); }
  const st = { raft: 0, ys: .25, pass: 0, P: [{ X: -1.7, rel: new Set() }, { X: -1.7 - .14, rel: new Set() }, { X: -.05, rel: new Set() }, { X: -.05 - .14, rel: new Set() }], loops: [], e: .44 };
  const zs = Array.from({ length: NS }, (_, i) => -D / 2 + .02 + i * (D - .04) / (NS - 1));
  const xc = i => (i - (NX - 1) / 2) * PER, zc = k => (k - (NZ - 1) / 2) * PER, yc = j => (j - (NY - 1) / 2) * PER;
  const M4 = new T3.Matrix4(), qq = new T3.Quaternion(), UP = V(0, 1, 0), tmp = V(0, 0, 0);
  const seg = (im, i, a, b, r) => { tmp.subVectors(b, a); const l = tmp.length(); qq.setFromUnitVectors(UP, tmp.normalize()); M4.compose(a.clone().add(b).multiplyScalar(.5), qq, V(r, Math.max(1e-4, l), r)); im.setMatrixAt(i, M4); };
  function sizes() { const f = S.gpf, e = PER * Math.cbrt(Math.max(1e-4, f)), rf = st.raft, sxz = lerp(e, PER * .985, rf), sy = lerp(e, Math.max(.02, e * e * e / (sxz * sxz)), rf); return { e, sxz, sy }; }
  function layCubes() {
    const { sxz, sy } = sizes(); let k = 0;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let kz = 0; kz < NZ; kz++) { M4.compose(V(xc(i), yc(j), zc(kz)), qq.identity(), V(sxz, sy, sxz)); cubes.setMatrixAt(k++, M4); }
    cubes.instanceMatrix.needsUpdate = true; cubes.visible = S.gpf > .005;
    st.ys = lerp(yc(2), yc(2) + PER / 2, sstep(.3, .9, st.raft));
    const inCube = Math.abs(st.ys - yc(2)) < sy / 2;
    k = 0; for (let i = 0; i < NX; i++) for (let kz = 0; kz < NZ; kz++) { M4.compose(V(xc(i), st.ys + .002, zc(kz)), qq.identity(), inCube && S.gpf > .005 ? V(sxz * .995, 1, sxz * .995) : V(0, 0, 0)); caps.setMatrixAt(k++, M4); }
    caps.instanceMatrix.needsUpdate = true;
  }
  /* where a line sits at depth z, given its free front X */
  function lineX(L, cut) {
    const { sxz, sy } = sizes(), hx = sxz / 2, inPlane = S.gpf > .005 && Math.abs(st.ys - yc(2)) < sy / 2;
    const xs = zs.map(z => {
      if (!inPlane) return L.X;
      let kz = -1; for (let k = 0; k < NZ; k++) if (Math.abs(z - zc(k)) < hx) kz = k;
      if (kz < 0) return L.X;
      if (cut && kz === 2) return L.X;
      let x = L.X; for (let i = 0; i < NX; i++) { const f = xc(i) - hx; if (f < L.X && !L.rel.has(i * 10 + kz)) { x = Math.min(x, f - .012); break; } } return x;
    });
    for (let pass = 0; pass < 4; pass++) for (let i = 1; i < NS - 1; i++) xs[i] = (xs[i - 1] + 2 * xs[i] + xs[i + 1]) / 4;
    if (inPlane) zs.forEach((z, s) => { for (let k = 0; k < NZ; k++) if (Math.abs(z - zc(k)) < hx && !(cut && k === 2)) for (let i = 0; i < NX; i++) { const f = xc(i) - hx; if (f < L.X && !L.rel.has(i * 10 + k)) { xs[s] = Math.min(xs[s], f - .012); break; } } });
    return xs;
  }
  function advance(L, dt, lead, cut) {
    const { sxz } = sizes(), hx = sxz / 2, margin = .16;
    const held = S.gpf > .005; L.X += dt * .3 * (1.12 - S.gpf) * (S.rm ? 0 : 1) * (held ? 1 : 1.4);
    for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const key = i * 10 + k; if (!L.rel.has(key) && L.X > xc(i) + hx + margin) { L.rel.add(key); if (lead && held && !(cut && k === 2) && st.loops.length < NX * NZ) st.loops.push([i, k]); } }
    if (L.X > W / 2 + .35) { L.X = -W / 2 - .35; L.rel.clear(); if (lead) { st.loops = []; st.pass++; } }
  }
  let lastK = '';
  return {
    g, u: SC * 1e6,
    def: () => ({ az: 0.55, el: S.l4slice ? .9 : .42, fov: 32, zoom: (S.l4slice ? 1.32 : 1.12) * (LAY.cls === 'pane' ? 1.12 : 1) }),
    anchor: () => g.localToWorld(V(xc(4) - .22, yc(2), zc(4) + .22)),
    reticle: () => g.localToWorld(V(xc(4) - .22, st.ys, zc(4) + .22)),
    sync() { const k = S.gpf + '|' + S.raft; if (k !== lastK) { lastK = k; layCubes(); } },
    tick(dt, t, active) {
      const rt = S.raft ? 1 : 0; if (st.raft !== rt) { st.raft = S.rm ? rt : clamp(st.raft + Math.sign(rt - st.raft) * dt / .8, 0, 1); layCubes(); }
      g.updateMatrixWorld(true);
      const lp = new T3.Plane(V(0, -1, 0), st.ys + .003); clipW.copy(lp).applyMatrix4(g.matrixWorld);
      if (!S.l4slice) clipW.set(V(0, -1, 0), 1e6);
      lane.visible = !!S.l4slice; lane.position.y = st.ys - .002; sheet.visible = !S.l4slice; sheet.position.y = st.ys; arrows.visible = st.raft > .02; arrows.children.forEach(a => a.scale.setScalar(.6 + .4 * st.raft));
      const cut = S.gpf > .45 && st.pass % 3 === 2 && !S.raft;
      let n = 0;
      st.P.forEach((L, li) => {
        advance(L, dt, li % 2 === 0, cut && li < 2);
        const xs = lineX(L, cut && li < 2), r = li % 2 ? .014 : .018;
        const vis = L.X > -W / 2 - .02 && L.X < W / 2 + .3; for (let i = 0; i < NS - 1; i++) seg(lines, n++, V(Math.min(xs[i], W / 2), st.ys + .004, zs[i]), V(Math.min(xs[i + 1], W / 2), st.ys + .004, zs[i + 1]), vis ? r : 0);
      });
      lines.instanceMatrix.needsUpdate = true;
      const { sxz } = sizes(), hx = sxz / 2 + .02; let m = 0;
      st.loops.forEach(([i, k]) => { const x0 = xc(i), z0 = zc(k), y = st.ys + .004, c = [V(x0 - hx, y, z0 - hx), V(x0 + hx, y, z0 - hx), V(x0 + hx, y, z0 + hx), V(x0 - hx, y, z0 + hx)]; for (let e = 0; e < 4; e++) seg(loops, m++, c[e], c[(e + 1) % 4], .006); });
      loops.count = m; loops.instanceMatrix.needsUpdate = true;
      let a = 0; if (cut) { const L0 = st.P[0], L1 = st.P[1]; for (let i = 0; i < NX; i++) { const x0 = Math.max(xc(i) - sxz / 2, L1.X), x1 = Math.min(xc(i) + sxz / 2, L0.X); if (x1 > x0) { M4.compose(V((x0 + x1) / 2, st.ys + .006, zc(2)), qq.identity(), V(x1 - x0, 1, sxz)); apb.setMatrixAt(a++, M4); } } }
      apb.count = a; apb.instanceMatrix.needsUpdate = true; st.apb = a;
    },
    labels() {
      const out = [];
      if (st.raft > .5) out.push({ p: g.localToWorld(V(0, Hh / 2 + .6, 0)), t: 'load: the lanes along it close', side: 1 });
      if (st.apb) out.push({ p: g.localToWorld(V(xc(2), st.ys, zc(2))), t: 'cut: anti-phase boundary', side: 1, kind: 'apb' });
      else if (!S.l4slice && !S.raft) out.push({ p: g.localToWorld(V(-W / 2 - .1, st.ys, D / 2)), t: 'slip plane', side: -1 });
      return out;
    },
    legend: () => `<span class="lgi"><i style="background:${TOK.gp}"></i>γ′ cubes: ordered Ni₃Al</span><span class="lgi"><i style="background:${TOK.gam}"></i>γ lanes: nickel sea</span><span class="lgi"><i class="ln" style="background:${TOK.disl}"></i>dislocations</span>${S.gpf > .45 ? `<span class="lgi"><i style="background:${TOK.apb}"></i>anti-phase boundary</span>` : ''}`
  };
}
