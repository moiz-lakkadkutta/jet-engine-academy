/* =====================================================================
   Scene F: the electric motor (n5)                          spec §5.8
   A 1 MW-class permanent-magnet machine at 6× scale (0.35 m → 2.1 units).
   Axis +x. Stator: 24 teeth and 24 coils whose violet glow is the
   instantaneous phase current I_k = cos(p(θ_f − θ_k)), p = 4 pole pairs,
   so the eye sees a magnetic wave sweeping round. Rotor: 8 surface
   magnets (N/S), carbon sleeve, shaft. Violet arrow = field axis,
   orange arrow = rotor axis; the gap between them is the load angle.
   Inverter beside it: six switches that blink in the phase sequence.
   state = { f (Hz), load 0..1, explode 0..1, slow, spin 0..1, run, wave }
   ===================================================================== */
(function () {
  const P = window.PHYS, clamp = P.clamp, lerp = P.lerp, TAU = Math.PI * 2;
  const F = { built: false };
  const NS = 24, POLES = 8, PP = 4, CUT0 = -.49 + Math.PI / 4;

  function build(ctx, st) {
    const T3 = ctx.T3, M = ctx.mats;
    const root = new T3.Group(); root.name = 'sceneF'; F.T3 = T3;
    const add = c => new T3.MeshBasicMaterial({ color: c, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false });
    const cyl = (r0, r1, len, seg, open, ts, tl) => { const g = new T3.CylinderGeometry(r0, r1, len, seg || 48, 1, !!open, ts || 0, tl || TAU); g.rotateZ(-Math.PI / 2); return g; };
    /* housing (quarter cut toward the camera), end bell at the back, cooling helix */
    const hous = new T3.Group(); root.add(hous); F.hous = hous;
    const hm = M.std(0x8a8f98, .85, .32, { side: T3.DoubleSide });
    hous.add(new T3.Mesh(cyl(1.02, 1.02, 2.1, 64, true, CUT0, Math.PI * 1.5), hm));
    hous.add(new T3.Mesh(cyl(.95, .95, 2.1, 64, true, CUT0, Math.PI * 1.5), M.std(0x5b6068, .7, .4, { side: T3.DoubleSide })));
    const bell = new T3.Mesh(new T3.CircleGeometry(1.02, 48), hm); bell.rotation.y = -Math.PI / 2; bell.position.x = 1.05; hous.add(bell);
    { /* cooling jacket helix with coolant beads */
      const pts = []; for (let i = 0; i <= 200; i++) { const u = i / 200, a = u * 5 * TAU; pts.push(new T3.Vector3(-.95 + 1.9 * u, Math.cos(a) * 1.04, Math.sin(a) * 1.04)); }
      F.helix = new T3.CatmullRomCurve3(pts);
      hous.add(new T3.Mesh(new T3.TubeGeometry(F.helix, 300, .025, 6, false), new T3.MeshStandardMaterial({ color: 0x3f9cff, transparent: true, opacity: .35, depthWrite: false })));
      F.cool = new T3.InstancedMesh(new T3.SphereGeometry(.035, 6, 5), add(0x3f9cff), 70); F.cool.frustumCulled = false; hous.add(F.cool);
    }
    /* stator */
    const stat = new T3.Group(); root.add(stat); F.stat = stat;
    stat.add(new T3.Mesh(cyl(.9, .9, 1.4, 64, true), M.std(0x5b6068, .75, .4, { side: T3.DoubleSide })));
    { const ring = new T3.RingGeometry(.78, .9, 64); const a = new T3.Mesh(ring, M.std(0x6b7078, .7, .4, { side: T3.DoubleSide })); a.rotation.y = -Math.PI / 2; a.position.x = -.7; stat.add(a); const b = a.clone(); b.position.x = .7; stat.add(b); }
    const tooth = new T3.BoxGeometry(1.4, .2, .07); tooth.translate(0, .7, 0);
    F.teeth = new T3.InstancedMesh(tooth, M.std(0x8a8f98, .8, .35), NS); stat.add(F.teeth);
    const coil = new T3.BoxGeometry(1.56, .15, .13); coil.translate(0, .69, 0);
    F.coils = new T3.InstancedMesh(coil, new T3.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NS); stat.add(F.coils);
    F.glow = F.coils; F.cCu = new T3.Color(0x7a4326); F.cCu2 = new T3.Color(0xc77b4a);
    { const m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(), v = new T3.Vector3(), s = new T3.Vector3(1, 1, 1);
      for (let k = 0; k < NS; k++) { const a = k / NS * TAU; e.set(a, 0, 0); q.setFromEuler(e); m.compose(v, q, s); F.teeth.setMatrixAt(k, m); e.set(a + Math.PI / NS, 0, 0); q.setFromEuler(e); m.compose(v, q, s); F.coils.setMatrixAt(k, m); F.coils.setColorAt(k, new T3.Color(0xc77b4a)); } }
    F.thetaK = Array.from({ length: NS }, (_, k) => k / NS * TAU + Math.PI / NS);
    /* rotor */
    const rot = new T3.Group(); root.add(rot); F.rotG = rot; F.rot = new T3.Group(); rot.add(F.rot);
    { const g = cyl(.575, .575, 1.4, 64); const col = [], pa = g.attributes.position.array; const c1 = new T3.Color(0x9a90c8), c2 = new T3.Color(0x3d3a52);
      for (let i = 0; i < pa.length; i += 3) { const a = Math.atan2(pa[i + 2], pa[i + 1]); const sec = Math.floor(((a / TAU * POLES) % POLES + POLES) % POLES); const c = sec % 2 ? c2 : c1; col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new T3.Float32BufferAttribute(col, 3));
      F.rot.add(new T3.Mesh(g, new T3.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .5 }))); }
    F.rot.add(new T3.Mesh(cyl(.6, .6, 1.42, 48, true), new T3.MeshStandardMaterial({ color: 0x2b2f36, transparent: true, opacity: .28, roughness: .2, metalness: .2, depthWrite: false, side: T3.DoubleSide })));
    F.rot.add(new T3.Mesh(cyl(.12, .12, 3.4, 20), M.std(0xb3aca0, .85, .3)));
    { /* N / S letters on the front face of each magnet */
      const mk = t => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c2 = cv.getContext('2d'); c2.fillStyle = '#fff'; c2.font = '600 46px Inter Tight, sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(t, 32, 35); return new T3.MeshBasicMaterial({ map: new T3.CanvasTexture(cv), transparent: true, depthWrite: false }); };
      const mn = mk('N'), ms = mk('S'); F.glyphs = [];
      for (let k = 0; k < POLES; k++) { const a = (k + .5) / POLES * TAU; const pl = new T3.Mesh(new T3.PlaneGeometry(.22, .22), k % 2 ? ms : mn); pl.position.set(-.715, Math.cos(a) * .42, Math.sin(a) * .42); pl.rotation.z = 0; pl.rotation.y = -Math.PI / 2; F.rot.add(pl); F.glyphs.push(pl); }
      /* the front face: 8 sectors, N light and S dark, so the poles read from the axial view */
      const sg = new T3.CircleGeometry(.575, 12, 0, TAU / POLES); const face = new T3.InstancedMesh(sg, new T3.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), POLES);
      { const m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(); for (let k = 0; k < POLES; k++) { /* local circle angle ψ maps to stator angle a = π/2 − ψ after the yaw */ e.set(0, -Math.PI / 2, Math.PI / 2 - (k + 1) / POLES * TAU, 'YXZ'); q.setFromEuler(e); m.compose(new T3.Vector3(-.706, 0, 0), q, new T3.Vector3(1, 1, 1)); face.setMatrixAt(k, m); face.setColorAt(k, new T3.Color(k % 2 ? 0x2c2840 : 0x8f86c4)); } }
      F.rot.add(face);
    }
    /* field arrow (violet) and rotor arrow (orange) in the front plane */
    const arrow = (len, w, col) => { const s = new T3.Shape(); s.moveTo(0, -w / 2); s.lineTo(len - w * 1.6, -w / 2); s.lineTo(len - w * 1.6, -w * 1.3); s.lineTo(len, 0); s.lineTo(len - w * 1.6, w * 1.3); s.lineTo(len - w * 1.6, w / 2); s.lineTo(0, w / 2); s.closePath(); const g = new T3.ShapeGeometry(s); g.translate(.13, 0, 0); const m = new T3.Mesh(g, new T3.MeshBasicMaterial({ color: col, side: T3.DoubleSide, toneMapped: false, transparent: true, opacity: .95, depthTest: false })); m.renderOrder = 5; return m; };
    F.fArrowG = new T3.Group(); F.fArrowG.position.x = -.8; root.add(F.fArrowG);
    F.fArrow = arrow(.86, .075, 0xb79cff); F.fArrowG.add(F.fArrow);
    F.rArrowG = new T3.Group(); F.rArrowG.position.x = -.79; root.add(F.rArrowG);
    F.rArrow = arrow(.42, .075, 0xff7a3d); F.rArrowG.add(F.rArrow);
    F.arcMat = add(0xff7a3d); F.arcMat.opacity = .35; F.arcMat.side = T3.DoubleSide;
    F.arc = new T3.Mesh(new T3.RingGeometry(.2, .5, 24, 1, 0, .5), F.arcMat); F.arcG = new T3.Group(); F.arcG.position.x = -.785; F.arcG.add(F.arc); root.add(F.arcG);
    [F.fArrowG, F.rArrowG, F.arcG].forEach(g => { g.rotation.y = -Math.PI / 2; });
    /* inverter + battery block + cables */
    const inv = new T3.Group(); inv.position.set(.3, -1.75, .2); root.add(inv); F.inv = inv;
    inv.add(new T3.Mesh(new T3.BoxGeometry(1.5, .22, .9), M.std(0x2b2f36, .4, .5)));
    { const e = new T3.LineSegments(new T3.EdgesGeometry(new T3.BoxGeometry(1.5, .22, .9)), new T3.LineBasicMaterial({ color: 0xb79cff, transparent: true, opacity: .8 })); inv.add(e); }
    F.sw = new T3.InstancedMesh(new T3.BoxGeometry(.32, .05, .24), new T3.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 6); inv.add(F.sw);
    { const m = new T3.Matrix4(); for (let i = 0; i < 6; i++) { m.makeTranslation(-.48 + (i % 3) * .48, .13, i < 3 ? -.2 : .2); F.sw.setMatrixAt(i, m); F.sw.setColorAt(i, new T3.Color(0x333333)); } }
    const bat = new T3.Mesh(new T3.BoxGeometry(.7, .4, .9), new T3.MeshStandardMaterial({ color: 0x5a4a8f, emissive: 0x3b2f6e, emissiveIntensity: .25, roughness: .5, metalness: .2 })); bat.position.set(-1.55, -1.66, .2); root.add(bat); F.bat = bat;
    const cm = new T3.MeshStandardMaterial({ color: 0xb79cff, emissive: 0xb79cff, emissiveIntensity: .3, transparent: true, opacity: .55, depthWrite: false });
    F.cables = []; F.cableM = []; F.dash = new T3.InstancedMesh(new T3.BoxGeometry(.11, .025, .025), add(0xb79cff), 80); F.dash.frustumCulled = false; root.add(F.dash);
    [[[-1.2, -1.55, .05], [-.7, -1.6, .05], [-.45, -1.75, .05]], [[-1.2, -1.55, .35], [-.7, -1.6, .35], [-.45, -1.75, .35]],
     [[.0, -1.64, .0], [-.15, -1.25, .0], [-.2, -1.0, .0]], [[.3, -1.64, .2], [.3, -1.25, .2], [.3, -1.0, .2]], [[.6, -1.64, .4], [.75, -1.25, .4], [.8, -1.0, .35]]].forEach(p => {
      const c = new T3.CatmullRomCurve3(p.map(q => new T3.Vector3(...q))); const cmesh = new T3.Mesh(new T3.TubeGeometry(c, 16, .03, 6, false), cm); root.add(cmesh); F.cableM.push(cmesh); F.cables.push({ c, len: c.getLength(), ph: Math.random() }); });
    F.frame = new T3.Mesh(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ visible: false })); F.frame.scale.set(3.4, 3.0, 2.2); F.frame.position.set(0, -.45, 0); root.add(F.frame); root.userData.frame = F.frame;
    root.userData.framePts = pn => { const st = M12.stage.state || F.st || {}, e = clamp(st.explode || 0, 0, 1), inv = st.inv !== false && pn !== 'axial';
      const b = pn === 'inv' ? [-1.95, -1.95, -.3, 1.1, -.85, .7] : [-1.05 - 1.5 * e, inv ? -1.95 : -1.05, -1.05, 1.1 + 1.7 * e, 1.05, 1.05];
      if (pn !== 'inv' && inv) b[0] = Math.min(b[0], -1.95);
      const out = []; for (let i = 0; i < 8; i++) out.push([i & 1 ? b[3] : b[0], i & 2 ? b[4] : b[1], i & 4 ? b[5] : b[2]]); return out; };
    F.m = new T3.Matrix4(); F.q = new T3.Quaternion(); F.v = new T3.Vector3(); F.s = new T3.Vector3(1, 1, 1); F.e = new T3.Euler(); F.c = new T3.Color(); F.cv = new T3.Color(0xb79cff); F.cn = new T3.Color(0x2f7bd6);
    F.th = 0; F.t = 0; F.built = true;
    return root;
  }
  function apply(st) {
    if (!F.built) return;
    const e = clamp(st.explode || 0, 0, 1);
    F.hous.position.x = -1.5 * e; F.rotG.position.x = 1.7 * e; F.stat.position.x = 0;
    F.inv.visible = F.bat.visible = st.inv !== false; F.dash.visible = st.inv !== false; F.cableM.forEach(c => { c.visible = st.inv !== false; });
    F.frame.scale.x = 3.4 + 3.2 * e; /* the camera refits when this changes (frame-fitted poses) */
    F.st = st; draw(0);
  }
  function draw(dt, st, anim) {
    st = st || F.st || {}; F.st = st;
    const f = st.f == null ? 1333 : st.f, load = clamp(st.load == null ? .7 : st.load, 0, 1), spin = st.spin == null ? 1 : st.spin;
    /* visual mechanical rate: slowed so the wave is followable; 'slow' is the one-cycle step mode */
    const rate = (st.slow ? .12 : .55) * Math.max(.05, f / 1333) * spin * (f > 0 ? 1 : 0);
    if (anim) F.th += dt * rate;
    if (st.step != null) F.th = st.step / 12 * TAU / PP; /* step mode: 12 steps per electrical cycle */
    const delta = Math.asin(load); /* electrical */
    const thF = F.th, thR = thF - delta / PP;
    /* coils glow with the phase current; negative half shown in deep blue so the two poles of the wave read */
    for (let k = 0; k < NS; k++) { const I = st.wave === false ? 0 : Math.cos(PP * (thF + TAU / 16 - F.thetaK[k])); F.c.copy(F.cCu); if (I > 0) F.c.lerp(F.cv, Math.pow(I, 1.3)); else F.c.lerp(F.cn, Math.pow(-I, 1.3) * .75); F.glow.setColorAt(k, F.c); }
    F.glow.instanceColor.needsUpdate = true;
    /* rotor and arrows. Angle convention: a point at angle a sits at (y, z) = (cos a, sin a); magnet 0 is centred at a = π/8.
       Arrow groups are yawed −90°, so a local in-plane angle ψ points along a = π/2 − ψ. */
    const o = TAU / 16, aF = thF + o, aR = thR + o, d = delta / PP;
    F.aF = aF;
    F.rot.rotation.x = thR; for (const g of F.glyphs) g.rotation.z = thR; /* letters stay upright as the rotor turns */
    F.fArrow.rotation.z = Math.PI / 2 - aF; F.rArrow.rotation.z = Math.PI / 2 - aR;
    if (Math.abs((F.arcD || -1) - d) > .002) { F.arcD = d; F.arc.geometry.dispose(); F.arc.geometry = new F.T3.RingGeometry(.22, .52, 20, 1, 0, Math.max(.005, d)); }
    F.arc.rotation.z = Math.PI / 2 - aF; F.arcMat.opacity = load > .02 ? .4 : 0;
    F.rArrowG.position.x = -.79 + F.rotG.position.x; F.arcG.position.x = -.785 + F.rotG.position.x;
    /* inverter switches: phase a, b, c high (top row) or low (bottom row) */
    for (let i = 0; i < 3; i++) { const s = Math.cos(PP * thF - i * TAU / 3); const on = s > 0; F.sw.setColorAt(i, F.c.setHex(on ? 0xd9c8ff : 0x2a2533)); F.sw.setColorAt(i + 3, F.c.setHex(!on ? 0xd9c8ff : 0x2a2533)); }
    F.sw.instanceColor.needsUpdate = true;
    /* cable dashes and coolant beads */
    if (anim) F.t += dt;
    let n = 0; const cur = clamp(load * spin * Math.min(1, f / 600), 0, 1);
    F.cables.forEach((c, j) => { if (anim) c.ph = (c.ph + dt * (.3 + 1.4 * cur) / c.len) % 1; const k = Math.round(4 + 10 * cur); for (let i = 0; i < k && n < 80; i++) { const u = ((i / k) + c.ph) % 1; const p = c.c.getPointAt(u), tg = c.c.getTangentAt(u); F.q.setFromUnitVectors(F.v.set(1, 0, 0), tg); F.m.compose(p, F.q, F.s.set(1, 1, 1)); F.dash.setMatrixAt(n++, F.m); } });
    F.dash.count = cur > .01 ? n : 0; F.dash.instanceMatrix.needsUpdate = true;
    const heat = clamp(st.heat == null ? .5 : st.heat, 0, 1);
    for (let i = 0; i < 70; i++) { const u = ((i / 70) + F.t * (.02 + .05 * heat)) % 1; const p = F.helix.getPointAt(u); F.m.makeTranslation(p.x, p.y, p.z); F.cool.setMatrixAt(i, F.m); }
    F.cool.instanceMatrix.needsUpdate = true;
  }
  function update(dt, t, st, ctx) { if (!F.built) return false; const anim = !ctx.rm && st.step == null; draw(dt, st, anim); return anim; }

  const poses = {
    three: { fit: 'frame', az: 38, el: 20, w: 3.9, h: 3.3, t: [.1, -.45, 0], p: { w: 3.3, h: 3.6, t: [.1, -.45, 0] } },
    axial: { fit: 'frame', az: 0, el: 0, w: 2.4, h: 2.4, t: [0, 0, 0] },
    explode: { fit: 'frame', az: 32, el: 16, w: 6.4, h: 3.4, t: [.1, -.4, 0], p: { az: 40, el: 22, w: 4.6, h: 5.0 } },
    inv: { fit: 'frame', az: 30, el: 38, w: 3.6, h: 2.2, t: [-.4, -1.5, .2] }
  };
  function labels(st) {
    const e = clamp(st.explode || 0, 0, 1), lt = st.lt || {};
    return [
      { id: 'stator', text: lt.stator || 'Stator: copper coils', at: [-.2, .72, .25], prio: 8 },
      { id: 'rotor', text: lt.rotor || 'Rotor: magnets', at: [1.7 * e - .4, -.3, .45], prio: 8, side: 'below' },
      { id: 'field', text: 'Field', at: [-.8, Math.cos(F.aF || .4) * 1.0, Math.sin(F.aF || .4) * 1.0], prio: 9 },
      { id: 'lag', text: 'Load angle', at: [-.8, -.2, .3], prio: 6, side: 'below' },
      { id: 'sleeve', text: 'Carbon sleeve', at: [1.7 * e + .3, .55, .3], prio: 5 },
      { id: 'inverter', text: lt.inverter || 'Inverter: six switches', at: [.3, -1.6, .2], prio: 9, side: 'below' },
      { id: 'battery', text: 'Battery (DC)', at: [-1.55, -1.5, .2], prio: 6, side: 'left' },
      { id: 'cooling', text: 'Coolant jacket', at: [-1.5 * e + .5, .9, .6], prio: 6 },
      { id: 'housing', text: 'Housing', at: [-1.5 * e - .9, -.6, .8], prio: 4, side: 'left' }
    ];
  }
  function describe(st) { return `An electric motor${st.explode > .1 ? ', pulled apart along its shaft' : ''}. A violet magnetic wave sweeps round the copper coils at ${Math.round(P.motor.syncRpm(st.f || 0, 8)).toLocaleString('en-GB')} rpm and the magnet rotor follows it, lagging by a load angle of ${Math.round(Math.asin(clamp(st.load || 0, 0, 1)) * 180 / Math.PI)} degrees.`; }
  function box2D(st, pose) { return pose === 'axial' ? [-1.2, -1.2, 2.4, 2.4] : [-1.5, -1.5, 3, 3]; }
  function draw2D(G, st, info) {
    /* axial cross-section: stator slots lit by phase, magnet ring, field and rotor arrows */
    const ns = 'http://www.w3.org/2000/svg', add = (tag, a) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); G.appendChild(e); return e; };
    const f = st.f == null ? 1333 : st.f, load = clamp(st.load == null ? .7 : st.load, 0, 1);
    const th = info.rm ? 0 : info.t * .55 * Math.max(.05, f / 1333) * (st.spin == null ? 1 : st.spin), d = Math.asin(load) / PP;
    add('circle', { r: 1.0, fill: 'none', stroke: '#8a8f98', 'stroke-width': .08 });
    for (let k = 0; k < NS; k++) { const a = k / NS * TAU + Math.PI / NS, I = Math.cos(PP * (th - a)); const x = Math.cos(a) * .7, y = Math.sin(a) * .7; add('circle', { cx: x, cy: y, r: .07, fill: I > 0 ? '#b79cff' : '#2f7bd6', opacity: (.15 + .85 * Math.abs(I)).toFixed(2) }); }
    for (let k = 0; k < POLES; k++) { const a0 = k / POLES * TAU + th - d, a1 = (k + 1) / POLES * TAU + th - d; add('path', { d: `M0,0 L${Math.cos(a0) * .57},${Math.sin(a0) * .57} A.57,.57 0 0 1 ${Math.cos(a1) * .57},${Math.sin(a1) * .57}Z`, fill: k % 2 ? '#3d3a52' : '#9a90c8' }); }
    add('line', { x1: 0, y1: 0, x2: Math.cos(th) * 1.0, y2: Math.sin(th) * 1.0, stroke: '#b79cff', 'stroke-width': .06 });
    add('line', { x1: 0, y1: 0, x2: Math.cos(th - d) * .6, y2: Math.sin(th - d) * .6, stroke: '#ff7a3d', 'stroke-width': .06 });
  }
  M12.scene('F', {
    title: 'The electric motor',
    defaults: { f: 1333, load: .7, explode: 0, slow: false, spin: 1, step: null, wave: true, inv: true, heat: .5, lt: null },
    build, apply, update, poses, labels, describe, draw2D, box2D,
    animates2D: () => true,
    parts: [['Stator', 'n5', 'intuition'], ['Rotor magnets', 'n5', 'intuition'], ['Inverter switches', 'n5', 'intuition'], ['Rotating magnetic field', 'n5', 'intuition'], ['Load angle', 'n5', 'intuition'], ['Carbon sleeve', 'n5', 'maths']]
  });
})();
