/* ===== stage level 5: atoms, ball and stick, with the ordered L1₂ cell and a (111) slip ===== */
function buildL5(ctx) {
  const { T3, V, C3, lin, std } = ctx, SC = 4.2, a = 0.357, N3 = 3;
  const g = new T3.Group(); g.scale.setScalar(SC);
  const at = []; // {c:[i,j,k] cell coords, al:bool}
  for (let i = 0; i <= N3; i++) for (let j = 0; j <= N3; j++) for (let k = 0; k <= N3; k++) at.push({ c: [i, j, k], al: true });
  for (let i = 0; i < N3; i++) for (let j = 0; j < N3; j++) for (let k = 0; k <= N3; k++) { at.push({ c: [i + .5, j + .5, k], al: false }); at.push({ c: [i + .5, k, j + .5], al: false }); at.push({ c: [k, i + .5, j + .5], al: false }); }
  const PL = 4.5, up = p => p.c[0] + p.c[1] + p.c[2] > PL, B = [.5, -.5, 0]; // slip plane (111), Burgers vector a/2[1-10]
  at.forEach(p => { p.up = up(p); });
  const rnd = lnPrng(17); const heavy = new Set(); while (heavy.size < 3) heavy.add(Math.floor(rnd() * at.length));
  at.forEach((p, i) => { p.rs = heavy.has(i) ? 'h' : rnd() < .18 ? 'a' : 'n'; p.d = rnd() * .45; p.k = 0; });
  const CELL = [[1, 2], [2, 3], [2, 3]], inCell = p => p.c.every((v, d) => v >= CELL[d][0] - 1e-6 && v <= CELL[d][1] + 1e-6);
  const pos = (p, v) => { const s = p.up ? v : 0; return V((p.c[0] + B[0] * s - 1.5) * a, (p.c[1] + B[1] * s - 1.5) * a, (p.c[2] + B[2] * s - 1.5) * a); };
  /* nearest-neighbour bonds: intra-half bonds keep their partners; cross-plane bonds are recomputed for 0, 1 and 2 slips */
  const key = c => c.map(v => Math.round(v * 2)).join(',');
  const map = new Map(); at.forEach((p, i) => map.set(key(p.c), i));
  const NN = []; for (const sx of [-.5, .5]) for (const sy of [-.5, .5]) { NN.push([sx, sy, 0], [sx, 0, sy], [0, sx, sy]); }
  const intra = [], cross = [[], [], []];
  at.forEach((p, i) => NN.forEach(d => { const q = map.get(key([p.c[0] + d[0], p.c[1] + d[1], p.c[2] + d[2]])); if (q != null && q > i && at[q].up === p.up) intra.push([i, q]); }));
  [0, 1, 2].forEach(m => { const sh = new Map(); at.forEach((p, i) => { if (p.up) sh.set(key([p.c[0] + B[0] * m, p.c[1] + B[1] * m, p.c[2] + B[2] * m]), i); });
    at.forEach((p, i) => { if (p.up) return; NN.forEach(d => { const q = sh.get(key([p.c[0] + d[0], p.c[1] + d[1], p.c[2] + d[2]])); if (q != null) cross[m].push([i, q]); }); }); });
  const sph = isPhone() ? new T3.SphereGeometry(1, 14, 10) : new T3.SphereGeometry(1, 20, 14), atoms = new T3.InstancedMesh(sph, std({ color: 0xffffff, metalness: .25, roughness: .32 }), at.length); g.add(atoms);
  const cyl = new T3.CylinderGeometry(1, 1, 1, 8, 1, true);
  const sticks = new T3.InstancedMesh(cyl, std({ color: C3('#4a525e'), metalness: .3, roughness: .5 }), intra.length + 400); sticks.frustumCulled = false; g.add(sticks);
  const wrongM = new T3.MeshBasicMaterial({ color: C3(TOK.apb).multiplyScalar(2) }), wrong = new T3.InstancedMesh(cyl, wrongM, 200); wrong.frustumCulled = false; g.add(wrong);
  /* the outlined unit cell */
  const cellM = new T3.MeshBasicMaterial({ color: lin([1.2, 1.18, 1.1]) }), edges = new T3.InstancedMesh(cyl, cellM, 12); g.add(edges);
  /* slip plane: the (111) plane clipped to the block */
  const plane = (() => { const E = [], P = []; for (const ax of [0, 1, 2]) for (const u of [0, 3]) for (const v of [0, 3]) { const o = [0, 0, 0], b = (ax + 1) % 3, c = (ax + 2) % 3; o[b] = u; o[c] = v; const t = PL - u - v; if (t >= 0 && t <= 3) { o[ax] = t; P.push(o.map(x => (x - 1.5) * a)); } }
    const cen = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length, s[2] + p[2] / P.length], [0, 0, 0]), n = V(1, 1, 1).normalize(), e1 = V(1, -1, 0).normalize(), e2 = new T3.Vector3().crossVectors(n, e1);
    P.sort((p, q) => Math.atan2(V(...p).sub(V(...cen)).dot(e2), V(...p).sub(V(...cen)).dot(e1)) - Math.atan2(V(...q).sub(V(...cen)).dot(e2), V(...q).sub(V(...cen)).dot(e1)));
    const gg = new T3.BufferGeometry(), arr = []; for (let i = 1; i < P.length - 1; i++) arr.push(...P[0], ...P[i], ...P[i + 1]); gg.setAttribute('position', new T3.Float32BufferAttribute(arr, 3)); gg.computeVertexNormals();
    const m = new T3.Mesh(gg, new T3.MeshBasicMaterial({ color: lin([.45, .8, .85]), transparent: true, opacity: .16, depthWrite: false, side: T3.DoubleSide })); m.material.userData.tr = true; return m; })();
  g.add(plane);
  const M4 = new T3.Matrix4(), qq = new T3.Quaternion(), UPV = V(0, 1, 0), tmp = V(0, 0, 0), cA = C3(TOK.al), cN = C3(TOK.ni), cH = C3(TOK.heavy), cc = new T3.Color();
  const seg = (im, i, p, q, r) => { tmp.subVectors(q, p); const l = tmp.length(); qq.setFromUnitVectors(UPV, tmp.normalize()); M4.compose(p.clone().add(q).multiplyScalar(.5), qq, V(r, Math.max(1e-4, l), r)); im.setMatrixAt(i, M4); };
  const st = { v: 0, tgt: 0, slips: 0, mix: 1, wrongA: 0, nWrong: 0, cell: 0 };
  function lay(t) {
    const v = st.v, cellOnly = st.cell > .5, vis = p => !cellOnly || inCell(p);
    at.forEach((p, i) => {
      const P = pos(p, v), sc = !vis(p) ? 0 : (p.al ? .07 : .06) * (st.mix < 1 && p.rs === 'h' ? lerp(1.12, 1, st.mix) : 1);
      M4.compose(P, qq.identity(), V(sc, sc, sc)); atoms.setMatrixAt(i, M4);
      const ord = p.al ? cA : cN, rn = p.rs === 'h' ? cH : p.rs === 'a' ? cA : cN, k = clamp((st.mix - p.d) / .15, 0, 1); cc.copy(rn).lerp(ord, k); atoms.setColorAt(i, cc);
    });
    atoms.instanceMatrix.needsUpdate = true; if (atoms.instanceColor) atoms.instanceColor.needsUpdate = true;
    let n = 0; intra.forEach(([i, q]) => { if (vis(at[i]) && vis(at[q])) seg(sticks, n++, pos(at[i], v), pos(at[q], v), .012); });
    const m = Math.round(clamp(v, 0, 2)), near = 1 - sstep(.05, .3, Math.abs(v - m)); let w = 0, nw = 0;
    if (near > .01) cross[m].forEach(([i, q]) => { if (!vis(at[i]) || !vis(at[q])) return; const bad = S.order && st.mix > .5 && m === 1 && at[i].al && at[q].al; if (bad) { seg(wrong, w++, pos(at[i], v), pos(at[q], v), .03 * near); nw++; } else seg(sticks, n++, pos(at[i], v), pos(at[q], v), .016 * near); });
    sticks.count = n; wrong.count = w; sticks.instanceMatrix.needsUpdate = wrong.instanceMatrix.needsUpdate = true; st.nWrong = nw; st.wrongA = near * (m === 1 ? 1 : 0);
    const c0 = CELL.map(r => r[0]), co = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]].map(o => V((c0[0] + o[0] - 1.5) * a, (c0[1] + o[1] - 1.5) * a, (c0[2] + o[2] - 1.5) * a));
    const sh = (c0[0] + c0[1] + c0[2] + 1.5 > PL) ? V(B[0] * v * a, B[1] * v * a, 0) : V(0, 0, 0);
    [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 4], [2, 6], [3, 5], [3, 6], [4, 7], [5, 7], [6, 7]].forEach(([p, q], i) => seg(edges, i, co[p].clone().add(sh), co[q].clone().add(sh), .007));
    edges.instanceMatrix.needsUpdate = true; edges.visible = S.order;
  }
  lay(0);
  let lastSlip = 0, lastOrd = true;
  return {
    g, u: SC * 1e9,
    def: () => ({ az: 0.38, el: 0.3, fov: 18, zoom: (S.l5cell ? .62 : 1) * (isPhone() ? 1.3 : LAY.cls === 'pane' ? 1.14 : 1) }),
    sync() {
      if (S.slip !== lastSlip) { if (S.slip === 0) st.tgt = 0; else if (S.slip % 2) { if (st.v > 1.5) st.v -= 2; st.tgt = 1; } else st.tgt = 2; lastSlip = S.slip; }
      if (S.order !== lastOrd) { lastOrd = S.order; }
      plane.visible = true;
    },
    tick(dt, t, active) {
      const tm = S.order ? 1 : 0; st.mix = S.rm ? tm : clamp(st.mix + Math.sign(tm - st.mix) * dt / .6, 0, 1);
      const tv = S.order ? st.tgt : 0; if (st.v !== tv) st.v = S.rm ? tv : (Math.abs(tv - st.v) < dt / .7 ? tv : st.v + Math.sign(tv - st.v) * dt / .7);
      const tc = S.l5cell ? 1 : 0; st.cell = S.rm ? tc : clamp(st.cell + Math.sign(tc - st.cell) * dt / .4, 0, 1);
      wrongM.color.copy(C3(TOK.apb)).multiplyScalar(1.4 + 1.2 * (.5 + .5 * Math.sin(t * 5)));
      plane.material.userData.op = .1 + .12 * Math.min(1, st.v);
      lay(t);
    },
    labels() {
      const out = [], v = st.v, c0 = CELL.map(r => r[0]);
      if (st.nWrong && st.wrongA > .5) { const [i, q] = cross[1].find(([i, q]) => at[i].al && at[q].al) || []; if (i != null) out.push({ p: g.localToWorld(pos(at[i], v).add(pos(at[q], v)).multiplyScalar(.5)), t: 'wrong neighbours: Al next to Al', side: 1, kind: 'apb' }); }
      else if (S.order && st.mix > .9) { out.push({ p: g.localToWorld(V((c0[0] + 1 - 1.5) * a, (c0[1] + 1 - 1.5) * a, (c0[2] + 1 - 1.5) * a)), t: 'Al on the corners', side: 1 }); out.push({ p: g.localToWorld(V((c0[0] + .5 - 1.5) * a, (c0[1] + .5 - 1.5) * a, (c0[2] + 1 - 1.5) * a)), t: 'Ni on the faces', side: -1 }); }
      else if (!S.order && st.mix < .1) { const i = [...heavy][0]; out.push({ p: g.localToWorld(pos(at[i], 0)), t: 'heavy atoms (Re, W) slow everything down', side: 1 }); }
      return out;
    },
    legend: () => `<span class="lgi"><i class="dot" style="background:${TOK.al}"></i>${S.order ? 'Aluminium' : 'Aluminium, chromium'}</span><span class="lgi"><i class="dot" style="background:${TOK.ni}"></i>Nickel</span>${S.order ? '' : `<span class="lgi"><i class="dot" style="background:${TOK.heavy}"></i>Rhenium, tungsten</span>`}${S.order ? `<p class="lgh" style="margin-top:8px">Anti-phase boundary energy</p><div class="meter"><i id="apbM"></i></div>` : ''}`,
    legendLive(el) { const m = $('#apbM', el); if (m) m.style.width = Math.round(100 * st.wrongA * clamp(st.nWrong / 6, 0, 1)) + '%'; }
  };
}
