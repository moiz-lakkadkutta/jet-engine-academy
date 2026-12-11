/* =====================================================================
   Scene G: the fuel-cell stack (n8)                         spec §5.8
   40 cells along x (dark bipolar plates, pale membranes), end plates and
   tie rods. 'explode' opens the middle cell to show the anode channel
   (cyan hydrogen beads), the membrane (protons crossing as white dots),
   the cathode channel (blue air beads in, white water dots out), and the
   violet wire loop from anode to cathode through a small motor: the
   electrons' long way round. A radiator slab behind grows with heat.
   state = { explode 0..1, cur 0..1 (current density / 2 A cm⁻²),
             step 0..4 (0 = all; 1 H2 arrives, 2 splits, 3 cross, 4 water),
             heat (kW per kW of electricity), run }
   ===================================================================== */
(function () {
  const P = window.PHYS, clamp = P.clamp, lerp = P.lerp, TAU = Math.PI * 2;
  const G = { built: false };
  const NC = 40, PITCH = .03;

  function build(ctx, st) {
    const T3 = ctx.T3, M = ctx.mats;
    const root = new T3.Group(); root.name = 'sceneG'; G.T3 = T3;
    const add = (c, o) => { const m = new T3.MeshBasicMaterial({ color: c, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false }); if (o != null) m.opacity = o; return m; };
    const stk = new T3.Group(); root.add(stk); G.stk = stk;
    G.plates = new T3.InstancedMesh(new T3.BoxGeometry(.012, .6, .6), M.std(0x3a3f48, .6, .45), NC + 1); stk.add(G.plates);
    G.mems = new T3.InstancedMesh(new T3.BoxGeometry(.008, .56, .56), new T3.MeshStandardMaterial({ color: 0xe9e4d8, roughness: .7, metalness: 0, emissive: 0x0f8f7e, emissiveIntensity: .08 }), NC); stk.add(G.mems);
    G.ends = [-1, 1].map(s => { const m = new T3.Mesh(new T3.BoxGeometry(.06, .72, .72), M.std(0x8a8f98, .85, .32)); stk.add(m); return m; });
    G.rods = []; [[.31, .31], [.31, -.31], [-.31, .31], [-.31, -.31]].forEach(([y, z]) => { const g = new T3.CylinderGeometry(.012, .012, 1, 8); g.rotateZ(Math.PI / 2); const m = new T3.Mesh(g, M.std(0xb3aca0, .85, .3)); m.position.set(0, y, z); stk.add(m); G.rods.push(m); });
    /* inlet / outlet pipes */
    const pipe = (pts, col, op) => { const c = new T3.CatmullRomCurve3(pts.map(p => new T3.Vector3(...p))); const m = new T3.Mesh(new T3.TubeGeometry(c, 24, .022, 8, false), new T3.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .25, transparent: true, opacity: op || .55, depthWrite: false })); stk.add(m); return { c, m, len: c.getLength(), ph: 0 }; };
    G.pH2 = pipe([[-.95, .2, .18], [-.8, .2, .18], [-.68, .2, .18]], 0x8ff0e0);
    G.pAir = pipe([[.95, .2, -.18], [.8, .2, -.18], [.68, .2, -.18]], 0x3f9cff);
    G.pOut = pipe([[.68, -.24, .16], [.8, -.28, .16], [.86, -.45, .16], [.86, -.62, .16]], 0xf4f1ea, .35);
    /* the opened cell's insides (children of a group centred on the gap) */
    const cell = new T3.Group(); root.add(cell); G.cell = cell;
    G.memBig = new T3.Mesh(new T3.BoxGeometry(.012, .56, .56), new T3.MeshStandardMaterial({ color: 0xf6f1e4, emissive: 0x8ff0e0, emissiveIntensity: .12, roughness: .6, transparent: true, opacity: .85 })); cell.add(G.memBig);
    G.catA = new T3.Mesh(new T3.BoxGeometry(.006, .56, .56), new T3.MeshStandardMaterial({ color: 0x2b2f36, emissive: 0xffffff, emissiveIntensity: 0, roughness: .6 })); cell.add(G.catA);
    G.catC = G.catA.clone(); G.catC.material = G.catA.material.clone(); cell.add(G.catC);
    G.bH2 = new T3.InstancedMesh(new T3.SphereGeometry(.014, 8, 6), add(0x8ff0e0), 70); G.bAir = new T3.InstancedMesh(new T3.SphereGeometry(.013, 8, 6), add(0x5aa8ff), 70);
    G.bP = new T3.InstancedMesh(new T3.SphereGeometry(.009, 6, 5), add(0xffffff), 50); G.bW = new T3.InstancedMesh(new T3.SphereGeometry(.012, 6, 5), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthWrite: false }), 50);
    [G.bH2, G.bAir, G.bP, G.bW].forEach(b => { b.frustumCulled = false; cell.add(b); });
    G.seed = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random()]);
    /* the wire and its electrons, the motor */
    const wp = [[-.66, .3, 0], [-.66, .62, 0], [-.3, .78, 0], [0, .8, 0], [.3, .78, 0], [.66, .62, 0], [.66, .3, 0]].map(p => new T3.Vector3(...p));
    G.wire = new T3.CatmullRomCurve3(wp); G.wireLen = G.wire.getLength();
    root.add(new T3.Mesh(new T3.TubeGeometry(G.wire, 60, .012, 6, false), new T3.MeshStandardMaterial({ color: 0xb79cff, emissive: 0xb79cff, emissiveIntensity: .35, transparent: true, opacity: .6, depthWrite: false })));
    G.el = new T3.InstancedMesh(new T3.BoxGeometry(.05, .012, .012), add(0xd9c8ff), 40); G.el.frustumCulled = false; root.add(G.el);
    const mot = new T3.Group(); mot.position.set(0, .86, 0); root.add(mot); G.mot = mot;
    { const g = new T3.CylinderGeometry(.07, .07, .12, 20); g.rotateX(Math.PI / 2); mot.add(new T3.Mesh(g, new T3.MeshStandardMaterial({ color: 0xb79cff, emissive: 0xb79cff, emissiveIntensity: .3, roughness: .4 }))); }
    G.fan = new T3.Group(); G.fan.position.z = .1; mot.add(G.fan);
    for (let i = 0; i < 3; i++) { const b = new T3.Mesh(new T3.BoxGeometry(.03, .2, .01), M.std(0xd9d6cf, .3, .4)); b.position.y = .0; b.geometry.translate(0, .1, 0); b.rotation.z = i / 3 * TAU; G.fan.add(b); }
    /* water drips and the radiator */
    G.drip = new T3.InstancedMesh(new T3.SphereGeometry(.016, 6, 5), G.bW.material, 12); G.drip.frustumCulled = false; root.add(G.drip);
    { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 64; const c2 = cv.getContext('2d'); for (let i = 0; i < 16; i++) { c2.fillStyle = i % 2 ? '#c9b79c' : '#5e564d'; c2.fillRect(0, i * 4, 8, 4); }
      G.radMat = new T3.MeshStandardMaterial({ map: new T3.CanvasTexture(cv), roughness: .6, metalness: .4, emissive: 0xff4f00, emissiveIntensity: .15 });
      G.rad = new T3.Mesh(new T3.BoxGeometry(.9, .7, .05), G.radMat); G.rad.position.set(0, -.02, -.62); root.add(G.rad); }
    G.frame = new T3.Mesh(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ visible: false })); G.frame.scale.set(1.9, 1.6, 1.4); G.frame.position.set(0, .1, -.1); root.add(G.frame); root.userData.frame = G.frame;
    G.m = new T3.Matrix4(); G.q = new T3.Quaternion(); G.v = new T3.Vector3(); G.s = new T3.Vector3(1, 1, 1);
    G.t = 0; G.built = true;
    return root;
  }
  function layout(st) {
    const e = clamp(st.explode || 0, 0, 1), gap = .9 * e, m = G.m;
    const xi = i => (i - NC / 2) * PITCH + (i >= NC / 2 ? gap / 2 : -gap / 2);
    for (let i = 0; i <= NC; i++) { const x = (i - NC / 2 - .5) * PITCH + (i > NC / 2 ? gap / 2 : -gap / 2); m.makeTranslation(i === NC / 2 + 0 && e > .02 ? x : x, 0, 0); G.plates.setMatrixAt(i, m); }
    for (let i = 0; i < NC; i++) { m.makeTranslation(xi(i), 0, 0); if (i === NC / 2 && e > .02) m.makeScale(0, 0, 0); G.mems.setMatrixAt(i, m); }
    G.plates.instanceMatrix.needsUpdate = true; G.mems.instanceMatrix.needsUpdate = true;
    const half = (NC / 2 + .5) * PITCH + gap / 2 + .03;
    G.ends[0].position.x = -half; G.ends[1].position.x = half;
    G.rods.forEach(r => r.scale.x = 2 * half + .1);
    G.cell.visible = e > .05; G.cell.scale.x = Math.max(.01, gap / .25);
    G.plates.material.transparent = e > .05; G.plates.material.opacity = 1 - .7 * e; G.plates.material.depthWrite = e < .05; G.mems.material.transparent = e > .05; G.mems.material.opacity = 1 - .6 * e;
    G.memBig.position.x = 0; G.catA.position.x = -.012; G.catC.position.x = .012;
    G.pH2.m.position.x = -(gap / 2); G.pAir.m.position.x = gap / 2; G.pOut.m.position.x = gap / 2;
    const heat = clamp(st.heat == null ? .8 : st.heat, .2, 2.2);
    G.rad.scale.set(.6 + .45 * heat, .55 + .45 * heat, 1); G.radMat.emissiveIntensity = .08 + .18 * clamp(heat - .5, 0, 1.5);
    G.rad.visible = st.rad !== false;
  }
  function apply(st) { if (!G.built) return; layout(st); }
  function update(dt, t, st, ctx) {
    if (!G.built) return false;
    const anim = !ctx.rm; if (anim) G.t += dt;
    const tt = G.t, cur = clamp(st.cur == null ? .45 : st.cur, 0, 1), sp = .25 + 1.6 * cur, step = st.step || 0, e = clamp(st.explode || 0, 0, 1);
    const show = k => step === 0 || step >= k, hl = k => step === k;
    const m = G.m, v = G.v;
    /* inside the opened cell (local x is scaled by e, so use un-scaled units in [-.125, .125]) */
    const inv = 1 / Math.max(.01, G.cell.scale.x), T = (x, y, z) => m.makeScale(inv, 1, 1).setPosition(x, y, z);
    [G.bH2, G.bAir, G.bP, G.bW].forEach(b => { b.frustumCulled = false; cell.add(b); });
    G.seed = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random()]);
    /* the wire and its electrons, the motor */
    const wp = [[-.66, .3, 0], [-.66, .62, 0], [-.3, .78, 0], [0, .8, 0], [.3, .78, 0], [.66, .62, 0], [.66, .3, 0]].map(p => new T3.Vector3(...p));
    G.wire = new T3.CatmullRomCurve3(wp); G.wireLen = G.wire.getLength();
    root.add(new T3.Mesh(new T3.TubeGeometry(G.wire, 60, .012, 6, false), new T3.MeshStandardMaterial({ color: 0xb79cff, emissive: 0xb79cff, emissiveIntensity: .35, transparent: true, opacity: .6, depthWrite: false })));
    G.el = new T3.InstancedMesh(new T3.BoxGeometry(.05, .012, .012), add(0xd9c8ff), 40); G.el.frustumCulled = false; root.add(G.el);
    const mot = new T3.Group(); mot.position.set(0, .86, 0); root.add(mot); G.mot = mot;
    { const g = new T3.CylinderGeometry(.07, .07, .12, 20); g.rotateX(Math.PI / 2); mot.add(new T3.Mesh(g, new T3.MeshStandardMaterial({ color: 0xb79cff, emissive: 0xb79cff, emissiveIntensity: .3, roughness: .4 }))); }
    G.fan = new T3.Group(); G.fan.position.z = .1; mot.add(G.fan);
    for (let i = 0; i < 3; i++) { const b = new T3.Mesh(new T3.BoxGeometry(.03, .2, .01), M.std(0xd9d6cf, .3, .4)); b.position.y = .0; b.geometry.translate(0, .1, 0); b.rotation.z = i / 3 * TAU; G.fan.add(b); }
    /* water drips and the radiator */
    G.drip = new T3.InstancedMesh(new T3.SphereGeometry(.016, 6, 5), G.bW.material, 12); G.drip.frustumCulled = false; root.add(G.drip);
    { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 64; const c2 = cv.getContext('2d'); for (let i = 0; i < 16; i++) { c2.fillStyle = i % 2 ? '#c9b79c' : '#5e564d'; c2.fillRect(0, i * 4, 8, 4); }
      G.radMat = new T3.MeshStandardMaterial({ map: new T3.CanvasTexture(cv), roughness: .6, metalness: .4, emissive: 0xff4f00, emissiveIntensity: .15 });
      G.rad = new T3.Mesh(new T3.BoxGeometry(.9, .7, .05), G.radMat); G.rad.position.set(0, -.02, -.62); root.add(G.rad); }
    G.frame = new T3.Mesh(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ visible: false })); G.frame.scale.set(1.9, 1.6, 1.4); G.frame.position.set(0, .1, -.1); root.add(G.frame); root.userData.frame = G.frame;
    G.m = new T3.Matrix4(); G.q = new T3.Quaternion(); G.v = new T3.Vector3(); G.s = new T3.Vector3(1, 1, 1);
    G.t = 0; G.built = true;
    return root;
  }
  function layout(st) {
    const e = clamp(st.explode || 0, 0, 1), gap = .9 * e, m = G.m;
    const xi = i => (i - NC / 2) * PITCH + (i >= NC / 2 ? gap / 2 : -gap / 2);
    for (let i = 0; i <= NC; i++) { const x = (i - NC / 2 - .5) * PITCH + (i > NC / 2 ? gap / 2 : -gap / 2); m.makeTranslation(i === NC / 2 + 0 && e > .02 ? x : x, 0, 0); G.plates.setMatrixAt(i, m); }
    for (let i = 0; i < NC; i++) { m.makeTranslation(xi(i), 0, 0); if (i === NC / 2 && e > .02) m.makeScale(0, 0, 0); G.mems.setMatrixAt(i, m); }
    G.plates.instanceMatrix.needsUpdate = true; G.mems.instanceMatrix.needsUpdate = true;
    const half = (NC / 2 + .5) * PITCH + gap / 2 + .03;
    G.ends[0].position.x = -half; G.ends[1].position.x = half;
    G.rods.forEach(r => r.scale.x = 2 * half + .1);
    G.cell.visible = e > .05; G.cell.scale.x = Math.max(.01, gap / .25);
    G.plates.material.transparent = e > .05; G.plates.material.opacity = 1 - .7 * e; G.plates.material.depthWrite = e < .05; G.mems.material.transparent = e > .05; G.mems.material.opacity = 1 - .6 * e;
    G.memBig.position.x = 0; G.catA.position.x = -.012; G.catC.position.x = .012;
    G.pH2.m.position.x = -(gap / 2); G.pAir.m.position.x = gap / 2; G.pOut.m.position.x = gap / 2;
    const heat = clamp(st.heat == null ? .8 : st.heat, .2, 2.2);
    G.rad.scale.set(.6 + .45 * heat, .55 + .45 * heat, 1); G.radMat.emissiveIntensity = .08 + .18 * clamp(heat - .5, 0, 1.5);
    G.rad.visible = st.rad !== false;
  }
  function apply(st) { if (!G.built) return; layout(st); }
  function update(dt, t, st, ctx) {
    if (!G.built) return false;
    const anim = !ctx.rm; if (anim) G.t += dt;
    const tt = G.t, cur = clamp(st.cur == null ? .45 : st.cur, 0, 1), sp = .25 + 1.6 * cur, step = st.step || 0, e = clamp(st.explode || 0, 0, 1);
    const show = k => step === 0 || step >= k, hl = k => step === k;
    const m = G.m, v = G.v;
    /* inside the opened cell (local x is scaled by e, so use un-scaled units in [-.125, .125]) */
    const n = Math.round(14 + 50 * cur);
    for (let i = 0; i < 70; i++) {
      const [a, b, c] = G.seed[i];
      const on = i < n;
      /* hydrogen down the anode channel */
      const yH = .27 - ((a + tt * .18 * sp) % 1) * .54;
      if (on && show(1)) m.makeTranslation(-.08 + b * .055, yH, (c - .5) * .5); else m.makeScale(0, 0, 0); G.bH2.setMatrixAt(i, m);
      const yA = .27 - ((b + tt * .14 * sp) % 1) * .54;
      if (on && (show(4) || step === 0)) m.makeTranslation(.035 + a * .06, yA, (c - .5) * .5); else m.makeScale(0, 0, 0); G.bAir.setMatrixAt(i, m);
    }
    for (let i = 0; i < 50; i++) {
      const [a, b, c] = G.seed[i];
      const on = i < Math.round(8 + 40 * cur);
      const u = (a + tt * .6 * sp) % 1;
      if (on && show(3) && step !== 4) m.makeTranslation(-.02 + .04 * u, (b - .5) * .5, (c - .5) * .5); else if (on && step === 0) m.makeTranslation(-.02 + .04 * u, (b - .5) * .5, (c - .5) * .5); else m.makeScale(0, 0, 0);
      G.bP.setMatrixAt(i, m);
      const w = (c + tt * .2 * sp) % 1;
      if (on && show(4) && i < Math.round(6 + 30 * cur)) m.makeTranslation(.03 + .07 * a, .2 - .48 * w, (b - .5) * .5); else m.makeScale(0, 0, 0);
      G.bW.setMatrixAt(i, m);
    }
    [G.bH2, G.bAir, G.bP, G.bW].forEach(b => b.instanceMatrix.needsUpdate = true);
    G.catA.material.emissiveIntensity = hl(2) ? .6 + .4 * Math.sin(tt * 8) : 0;
    G.catC.material.emissiveIntensity = hl(4) ? .5 + .3 * Math.sin(tt * 6) : 0;
    G.memBig.material.emissiveIntensity = hl(3) ? .5 : .12;
    /* electrons round the wire: speed ∝ current */
    const ne = show(3) ? Math.round(10 + 28 * cur) : 0;
    if (anim) G.elPh = ((G.elPh || 0) + dt * sp * .25) % 1;
    for (let i = 0; i < 40; i++) { if (i >= ne) { m.makeScale(0, 0, 0); G.el.setMatrixAt(i, m); continue; } const u = ((i / ne) + G.elPh) % 1; const p = G.wire.getPointAt(u), tg = G.wire.getTangentAt(u); G.q.setFromUnitVectors(v.set(1, 0, 0), tg); m.compose(p, G.q, G.s.set(1, 1, 1)); G.el.setMatrixAt(i, m); }
    G.el.instanceMatrix.needsUpdate = true;
    if (anim && show(3)) G.fan.rotation.z += dt * sp * 4;
    /* drips from the outlet */
    for (let i = 0; i < 12; i++) { const u = ((i / 12) + tt * .25 * sp) % 1; if (show(4) && i < Math.round(3 + 9 * cur)) m.makeTranslation(.86 + G.pOut.m.position.x, -.62 - u * .5, .16); else m.makeScale(0, 0, 0); G.drip.setMatrixAt(i, m); }
    G.drip.instanceMatrix.needsUpdate = true;
    return anim;
  }
  const poses = {
    stack: { az: 40, el: 16, w: 2.4, h: 1.9, t: [0, .1, 0], p: { w: 2.0, h: 2.1 } },
    cell: { az: 100, el: 16, w: 2.9, h: 1.5, t: [0, .1, 0], p: { az: 100, el: 18, w: 1.4, h: 1.4, t: [0, .1, 0] } }
  };
  function labels(st) {
    const e = clamp(st.explode || 0, 0, 1), lt = st.lt || {};
    return [
      { id: 'stack', text: lt.stack || '40 cells in a stack', at: [-.3, .3, .3], prio: 7 },
      { id: 'anode', text: 'Hydrogen side (anode)', at: [-.2 * e, .25, .26], prio: 9, side: 'left' },
      { id: 'membrane', text: lt.membrane || 'Membrane: protons only', at: [0, -.26, .28], prio: 9, side: 'below' },
      { id: 'cathode', text: 'Air side (cathode)', at: [.2 * e, .25, .26], prio: 8 },
      { id: 'wire', text: lt.wire || 'Electrons: the long way round', at: [-.45, .74, 0], prio: 8, side: 'left' },
      { id: 'motor', text: 'Your motor', at: [0, .95, 0], prio: 6 },
      { id: 'water', text: 'Water out', at: [.9, -.8, .16], prio: 7, side: 'below' },
      { id: 'h2in', text: 'Hydrogen in', at: [-.95, .2, .18], prio: 6, side: 'left' },
      { id: 'airin', text: 'Air in', at: [.95, .2, -.18], prio: 6 },
      { id: 'rad', text: lt.rad || 'Radiator: the waste heat', at: [.5, .45, -.72], prio: 7 }
    ];
  }
  function describe(st) { return `A fuel-cell stack${st.explode > .1 ? ' with one cell opened' : ''}. Hydrogen enters one side, air the other; protons cross the membrane while electrons go round an outside wire through a small motor; water drips from the outlet.`; }
  function box2D() { return [-1.1, -.9, 2.2, 1.9]; }
  function draw2D(Gs, st, info) {
    const ns = 'http://www.w3.org/2000/svg', add = (tag, a) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); Gs.appendChild(e); return e; };
    const px = 1 / info.k, t = info.rm ? 0 : info.t, cur = clamp(st.cur == null ? .45 : st.cur, 0, 1);
    for (let i = 0; i < 24; i++) add('rect', { x: -.9 + i * .035, y: -.55, width: .012, height: .6, fill: '#3a3f48' });
    add('rect', { x: .05, y: -.6, width: .02, height: .7, fill: '#e9e4d8' });
    add('rect', { x: -.1, y: -.6, width: .12, height: .7, fill: '#8ff0e0', opacity: .18 }); add('rect', { x: .09, y: -.6, width: .12, height: .7, fill: '#3f9cff', opacity: .18 });
    add('path', { d: 'M-.04,.12 L-.04,.5 L.16,.5 L.16,.12', fill: 'none', stroke: '#b79cff', 'stroke-width': 3 * px, 'stroke-dasharray': `${.05} ${.04}`, 'stroke-dashoffset': -(t * (.1 + .4 * cur)) % 1 });
    for (let i = 0; i < 6; i++) { const u = (i / 6 + t * .4 * (.2 + cur)) % 1; add('circle', { cx: .0 + .1 * u, cy: -.5 + i * .1, r: .012, fill: '#fff' }); }
    add('rect', { x: .4, y: -.6, width: .5, height: .35 + .3 * (st.heat || .8), fill: '#c9b79c', opacity: .6 });
  }
  M12.scene('G', {
    title: 'The fuel-cell stack',
    defaults: { explode: 0, cur: .45, step: 0, heat: .8, rad: true, lt: null },
    build, apply, update, poses, labels, describe, draw2D, box2D,
    animates2D: () => true,
    parts: [['Membrane', 'n8', 'intuition'], ['Anode', 'n8', 'intuition'], ['Cathode', 'n8', 'intuition'], ['Fuel-cell stack', 'n8', 'hook'], ['Radiator', 'n8', 'intuition']]
  });
})();
