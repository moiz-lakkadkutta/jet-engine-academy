/* =====================================================================
   Scene E: two flames (n6)                                  spec §5.7
   A glass combustor can (r 0.5 m, 1.6 m, axis +x) with a swappable dome:
   one long sooty kerosene flame from a swirl injector, or a micromix
   plate with 169 tiny, nearly invisible hydrogen flamelets. 'h2' blends
   between them (the copy says a blend is not a real combustor). A
   thermal camera recolours the flames by temperature and adds a NOx
   haze sized by the relative-NOx index. Premix mode adds an injector
   tube: the flame sits at its exit when safe and creeps up the tube,
   with an orange alarm ring, when the flashback condition holds.
   state = { h2 0..1, thermal, premix, pfuel 'kerosene'|'H2', flash,
             U (m/s), nox (relative), water (relative), phi }
   ===================================================================== */
(function () {
  const P = window.PHYS, clamp = P.clamp, lerp = P.lerp, ss = P.smoothstep, TAU = Math.PI * 2;
  const E = { built: false };
  const RAMP = [[0, 0x3f9cff], [.15, 0x8fd0ff], [.37, 0xffd9a0], [.6, 0xff9a3c], [.82, 0xff4f00], [1, 0xfff1d6]];
  function ramp(T3, t, out) { t = clamp(t, 0, 1); for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) { const a = RAMP[i - 1], b = RAMP[i], k = (t - a[0]) / (b[0] - a[0]); return out.setHex(a[1]).lerp(new T3.Color(b[1]), k); } return out.setHex(RAMP[RAMP.length - 1][1]); }

  function build(ctx, st) {
    const T3 = ctx.T3, M = ctx.mats, tk = ctx.tk;
    const root = new T3.Group(); root.name = 'sceneE'; E.T3 = T3;
    const add = (c, o) => { const m = new T3.MeshBasicMaterial({ color: c, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false, side: T3.DoubleSide }); if (o != null) m.opacity = o; return m; };
    /* the can */
    const cg = new T3.CylinderGeometry(.5, .5, 1.6, 56, 1, true); cg.rotateZ(-Math.PI / 2); cg.translate(.8, 0, 0);
    root.add(new T3.Mesh(cg, new T3.MeshStandardMaterial({ color: 0xbfd6ff, metalness: .1, roughness: .1, transparent: true, opacity: .1, depthWrite: false, side: T3.DoubleSide })));
    { const pts = []; [0, .4, .8, 1.2, 1.6].forEach(x => { for (let i = 0; i < 56; i++) { const a = i / 56 * TAU, b = (i + 1) / 56 * TAU; pts.push(x, Math.cos(a) * .5, Math.sin(a) * .5, x, Math.cos(b) * .5, Math.sin(b) * .5); } }); [0, 1, 2, 3].forEach(k => { const a = k / 4 * TAU; pts.push(0, Math.cos(a) * .5, Math.sin(a) * .5, 1.6, Math.cos(a) * .5, Math.sin(a) * .5); });
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pts, 3)); root.add(new T3.LineSegments(g, new T3.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: .22 }))); }
    /* kerosene dome: swirler + teardrop flame (3 nested copies) + droplets */
    const kd = new T3.Group(); root.add(kd); E.kd = kd;
    { const g = new T3.CylinderGeometry(.5, .5, .03, 48); g.rotateZ(Math.PI / 2); g.translate(-.015, 0, 0); kd.add(new T3.Mesh(g, M.std(0x8a8f98, .85, .35))); const s = new T3.CylinderGeometry(.09, .12, .12, 24); s.rotateZ(-Math.PI / 2); s.translate(-.02, 0, 0); kd.add(new T3.Mesh(s, M.std(0xb3aca0, .85, .3))); }
    const prof = []; for (let i = 0; i <= 28; i++) { const u = i / 28; prof.push(new T3.Vector2(Math.max(.002, .28 * Math.pow(Math.sin(Math.PI * Math.pow(u, .62)), 1.1) * (1 - .25 * u)), .9 * u)); }
    const fg = new T3.LatheGeometry(prof, 40); fg.rotateZ(-Math.PI / 2); fg.translate(.05, 0, 0);
    { const pa = fg.attributes.position.array, col = []; const c = new T3.Color(); const stops = [[0, 0xfff1d6], [.25, 0xffd9a0], [.55, 0xff9a3c], [.8, 0xc43c00], [1, 0x3a1206]];
      for (let i = 0; i < pa.length; i += 3) { const u = clamp((pa[i] - .05) / .9, 0, 1); let j = 1; while (j < stops.length - 1 && u > stops[j][0]) j++; const a = stops[j - 1], b = stops[j]; c.setHex(a[1]).lerp(new T3.Color(b[1]), (u - a[0]) / (b[0] - a[0])); col.push(c.r, c.g, c.b); }
      fg.setAttribute('color', new T3.Float32BufferAttribute(col, 3)); }
    E.kfl = [1, .78, .55].map((s, i) => { const m = new T3.Mesh(fg, new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: [.3, .45, .7][i], blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false, side: T3.DoubleSide })); m.scale.set(s, s, s); m.position.x = (1 - s) * .05; kd.add(m); return m; });
    E.kThermal = new T3.Mesh(fg, new T3.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: T3.DoubleSide })); kd.add(E.kThermal);
    E.drops = new T3.InstancedMesh(new T3.SphereGeometry(.012, 6, 5), add(0xe8c26a), 40); E.drops.frustumCulled = false; kd.add(E.drops);
    E.dseed = Array.from({ length: 40 }, () => [Math.random(), Math.random() * TAU, Math.random()]);
    /* micromix plate: 169 holes in 7 rings (1 + 6 + 12 + … + 42), a flamelet on each */
    const md = new T3.Group(); root.add(md); E.md = md;
    { const g = new T3.CylinderGeometry(.5, .5, .04, 56); g.rotateZ(Math.PI / 2); g.translate(-.02, 0, 0); md.add(new T3.Mesh(g, M.std(0x5b6068, .8, .35))); }
    E.holes = []; E.holes.push([0, 0]); for (let k = 1; k <= 7; k++) for (let j = 0; j < 6 * k; j++) { const a = j / (6 * k) * TAU + k * .3, r = k * .062; E.holes.push([Math.cos(a) * r, Math.sin(a) * r]); }
    E.NH = E.holes.length;
    const hm = new T3.InstancedMesh(new T3.CircleGeometry(.011, 10), new T3.MeshBasicMaterial({ color: 0x0b0d10 }), E.NH); md.add(hm);
    const cone = new T3.ConeGeometry(.014, .07, 10, 1, true); cone.rotateZ(-Math.PI / 2); cone.translate(.035, 0, 0);
    E.mf = new T3.InstancedMesh(cone, add(0xbfe6ff, .35), E.NH); E.mf.frustumCulled = false; md.add(E.mf);
    { const m = new T3.Matrix4(), q = new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0, 1, 0), -Math.PI / 2); E.holes.forEach((h, i) => { m.compose(new T3.Vector3(.001, h[0], h[1]), q, new T3.Vector3(1, 1, 1)); hm.setMatrixAt(i, m); }); }
    E.hb = new T3.InstancedMesh(new T3.SphereGeometry(.008, 6, 5), add(0x8ff0e0, .9), Math.round(120 * tk + 40)); E.hb.frustumCulled = false; md.add(E.hb);
    /* NOx haze (thermal camera only) */
    E.haze = new T3.Mesh(new T3.SphereGeometry(1, 32, 20), new T3.MeshBasicMaterial({ color: 0xb4651e, transparent: true, opacity: 0, depthWrite: false, side: T3.DoubleSide })); root.add(E.haze);
    /* exhaust streaks and water dots */
    E.NS = Math.round(70 + 60 * tk);
    E.str = new T3.InstancedMesh(new T3.BoxGeometry(1, .006, .006), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: .8 }), E.NS); E.str.frustumCulled = false; root.add(E.str);
    E.sseed = Array.from({ length: E.NS }, () => [Math.random(), Math.random() * TAU, Math.sqrt(Math.random())]);
    E.wat = new T3.InstancedMesh(new T3.SphereGeometry(.012, 6, 5), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75, depthWrite: false }), 160); E.wat.frustumCulled = false; root.add(E.wat);
    { const c = new T3.Color(); for (let i = 0; i < E.NS; i++) E.str.setColorAt(i, ramp(T3, .55 + .35 * Math.random(), c)); }
    /* premix tube, its mixture beads, the anchored / flashing flame and the alarm ring */
    const pm = new T3.Group(); root.add(pm); E.pm = pm;
    { const g = new T3.CylinderGeometry(.065, .065, 1.1, 28, 1, true); g.rotateZ(-Math.PI / 2); g.translate(-.55, 0, 0); pm.add(new T3.Mesh(g, new T3.MeshStandardMaterial({ color: 0xbfd6ff, transparent: true, opacity: .18, depthWrite: false, side: T3.DoubleSide, roughness: .1 })));
      const l = []; [-1.1, 0].forEach(x => { for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, b = (i + 1) / 28 * TAU; l.push(x, Math.cos(a) * .065, Math.sin(a) * .065, x, Math.cos(b) * .065, Math.sin(b) * .065); } }); const lg = new T3.BufferGeometry(); lg.setAttribute('position', new T3.Float32BufferAttribute(l, 3)); pm.add(new T3.LineSegments(lg, new T3.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: .4 }))); }
    E.mix = new T3.InstancedMesh(new T3.SphereGeometry(.011, 6, 5), add(0x8ff0e0, .9), 70); E.mix.frustumCulled = false; pm.add(E.mix);
    E.mseed = Array.from({ length: 70 }, () => [Math.random(), Math.random() * TAU, Math.sqrt(Math.random()) * .052]);
    const pf = new T3.ConeGeometry(.064, .16, 24, 1, true); pf.rotateZ(Math.PI / 2); pf.translate(.08, 0, 0);
    E.pflame = new T3.Mesh(pf, add(0x9fd0ff, .6)); pm.add(E.pflame);
    E.ring = new T3.Mesh(new T3.TorusGeometry(.1, .012, 8, 32), ctx.mats.orange); E.ring.rotation.y = Math.PI / 2; pm.add(E.ring);
    E.xf = 0;
    E.frame = new T3.Mesh(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ visible: false })); E.frame.scale.set(1.7, 1.0, 1.0); E.frame.position.set(.8, 0, 0); root.add(E.frame); root.userData.frame = E.frame;
    E.m = new T3.Matrix4(); E.q = new T3.Quaternion(); E.v = new T3.Vector3(); E.s = new T3.Vector3(); E.c = new T3.Color();
    E.t = 0; E.built = true;
    return root;
  }
  function apply(st) {
    if (!E.built) return;
    const h = clamp(st.h2 || 0, 0, 1), th = !!st.thermal;
    const kS = 1 - ss(0, .6, h), mS = ss(.4, 1, h);
    E.kS = kS; E.mS = mS;
    E.kd.visible = !st.premix && kS > .002; E.md.visible = !st.premix && mS > .002;
    E.kfl.forEach(m => m.visible = !th); E.kThermal.visible = th; E.kThermal.material.opacity = th ? .85 : 0;
    if (th) ramp(E.T3, .92, E.kThermal.material.color);
    E.mf.material.opacity = th ? .95 : .35; if (th) ramp(E.T3, .86, E.mf.material.color); else E.mf.material.color.setHex(0xbfe6ff);
    /* NOx haze: radius ~ cube root of relative NOx, blended between the two flames */
    const nox = st.nox == null ? lerp(100, 20, h) : st.nox;
    E.haze.material.opacity = th && !st.premix ? .1 + .12 * clamp(nox / 100, 0, 1.4) : 0;
    const r = .12 + .22 * Math.cbrt(clamp(nox, 0, 200) / 100);
    E.haze.scale.set(r * (kS > .3 ? 2.4 : .7), r, r); E.haze.position.set(kS > .3 ? .45 : .12, 0, 0);
    E.pm.visible = !!st.premix;
    E.mix.material.color.setHex(st.pfuel === 'kerosene' ? 0xe8c26a : 0x8ff0e0);
    E.pflame.material.color.setHex(st.pfuel === 'kerosene' ? 0x6fa8ff : 0xbfe6ff); E.pflame.material.opacity = st.pfuel === 'kerosene' ? .75 : .45;
  }
  function update(dt, t, st, ctx) {
    if (!E.built) return false;
    const T3 = E.T3, anim = !ctx.rm; if (anim) E.t += dt;
    const tt = E.t, m = E.m, q = E.q, v = E.v, s = E.s, h = clamp(st.h2 || 0, 0, 1);
    /* kerosene flame wobble */
    if (E.kd.visible) {
      E.kfl.forEach((f, i) => { const base = [1, .78, .55][i] * E.kS, w = anim ? 1 + .04 * Math.sin(tt * (7 + i * 3) + i) : 1; f.scale.set(base * w, base * (anim ? 1 + .04 * Math.sin(tt * 9 + i * 2) : 1), base * (anim ? 1 + .04 * Math.cos(tt * 8 + i) : 1)); });
      E.kThermal.scale.setScalar(E.kS);
      for (let i = 0; i < 40; i++) { const [a, b, c] = E.dseed[i]; const u = (a + tt * .9) % 1; const r = u * .16 * (.6 + .4 * c); v.set(.03 + u * .2, Math.cos(b) * r, Math.sin(b) * r); s.setScalar(E.kS * (1 - u * .7)); q.identity(); m.compose(v, q, s); E.drops.setMatrixAt(i, m); }
      E.drops.instanceMatrix.needsUpdate = true;
    }
    if (E.md.visible) {
      for (let i = 0; i < E.NH; i++) { const hh = E.holes[i]; const fl = anim ? 1 + .12 * Math.sin(tt * 23 + i * 1.7) : 1; v.set(0, hh[0], hh[1]); q.identity(); s.set(E.mS * fl, E.mS, E.mS); m.compose(v, q, s); E.mf.setMatrixAt(i, m); }
      E.mf.instanceMatrix.needsUpdate = true;
      /* hydrogen beads entering through the holes */
      const nb = E.hb.count; for (let i = 0; i < nb; i++) { const hh = E.holes[(i * 7) % E.NH]; const u = ((i * .137) + tt * 1.4) % 1; v.set(-.1 + u * .12, hh[0], hh[1]); s.setScalar(E.mS); q.identity(); m.compose(v, q, s); E.hb.setMatrixAt(i, m); }
      E.hb.instanceMatrix.needsUpdate = true;
    }
    /* exhaust: hot streaks plus water dots (density ∝ water per unit heat: ×2.6 for hydrogen) */
    const water = st.water == null ? lerp(1, 2.6, h) : st.water;
    for (let i = 0; i < E.NS; i++) { const [a, b, r] = E.sseed[i]; const u = (a + tt * .55) % 1; const x = .9 + u * 1.9; const rr = r * .42 * (1 + u * .2); v.set(x, Math.cos(b) * rr, Math.sin(b) * rr); s.set(.12 + .18 * u, 1, 1); q.identity(); m.compose(v, q, s); E.str.setMatrixAt(i, m); }
    E.str.instanceMatrix.needsUpdate = true; E.str.visible = st.exhaust !== false;
    const nw = Math.round(clamp(water / 2.6, 0, 1) * 150);
    for (let i = 0; i < 160; i++) { if (i >= nw || st.premix || st.exhaust === false) { m.makeScale(0, 0, 0); E.wat.setMatrixAt(i, m); continue; } const [a, b, r] = E.sseed[i % E.NS]; const u = (a * .7 + .3 * r + tt * .35) % 1; const rr = r * .45; m.makeTranslation(1.3 + u * 1.6, Math.cos(b + i) * rr, Math.sin(b + i) * rr); E.wat.setMatrixAt(i, m); }
    E.wat.instanceMatrix.needsUpdate = true;
    /* premix tube: mixture flows +x at a speed ∝ U; the flame sits at the exit or creeps upstream */
    if (st.premix) {
      const U = clamp(st.U == null ? 60 : st.U, 5, 150), vis = .15 + U / 150 * .9;
      const target = st.flash ? -1.0 : 0;
      if (anim) E.xf += (target - E.xf) * Math.min(1, dt * (st.flash ? .7 : 3)); else E.xf = target;
      for (let i = 0; i < 70; i++) { const [a, b, r] = E.mseed[i]; const u = (a + tt * vis * .5) % 1; const x = -1.1 + u * 1.1; if (x > E.xf - .01) { m.makeScale(0, 0, 0); } else m.makeTranslation(x, Math.cos(b) * r, Math.sin(b) * r); E.mix.setMatrixAt(i, m); }
      E.mix.instanceMatrix.needsUpdate = true;
      E.pflame.position.x = E.xf; E.pflame.scale.set(anim ? 1 + .1 * Math.sin(tt * 20) : 1, 1, 1);
      E.ring.visible = !!st.flash; E.ring.position.x = E.xf + .02; if (st.flash && anim) E.ring.scale.setScalar(1 + .15 * Math.sin(tt * 9));
    }
    return anim;
  }
  const poses = {
    can: { az: 104, el: 16, w: 2.9, h: 1.3, t: [1.05, 0, 0], p: { az: 110, el: 20, w: 2.0, h: 1.9, t: [.85, 0, 0] } },
    dome: { az: 150, el: 12, w: 1.15, h: 1.15, t: [.06, 0, 0] },
    tube: { az: 96, el: 14, w: 1.95, h: .95, t: [-.42, 0, 0], p: { w: 1.6, h: 1.4, t: [-.45, 0, 0] } }
  };
  function labels(st) {
    const h = clamp(st.h2 || 0, 0, 1), lt = st.lt || {};
    return [
      { id: 'kflame', text: lt.kflame || 'Kerosene flame: long, bright, sooty', at: [.6, .22, .1], prio: 8 },
      { id: 'micro', text: lt.micro || '169 tiny hydrogen flames', at: [.06, .3, .2], prio: 8 },
      { id: 'plate', text: lt.plate || 'Injector plate', at: [0, -.42, .12], prio: 6, side: 'below' },
      { id: 'jets', text: 'Hydrogen jets cross air jets', at: [-.05, .15, .25], prio: 5, side: 'left' },
      { id: 'water', text: h > .5 ? 'Water vapour: 2.6× more' : 'Exhaust: CO₂ + water', at: [2.2, .25, 0], prio: 6 },
      { id: 'haze', text: 'NOx haze', at: [.45, -.3, .2], prio: 7, side: 'below' },
      { id: 'tube', text: st.flash ? 'Flashback! Flame inside the injector' : 'Premixer tube', at: [-.7, .07, 0], prio: 9 },
      { id: 'pflame', text: 'Flame holds at the exit', at: [.06, .08, 0], prio: 7 },
      { id: 'can', text: 'Combustor can', at: [1.4, .5, 0], prio: 3 }
    ];
  }
  function describe(st) { const h = st.h2 || 0; if (st.premix) return `A premixing tube feeding the combustor. ${st.flash ? 'The flame has run back up inside the tube: flashback.' : 'The flame sits safely at the tube exit.'}`; return `A combustor can. ${h < .5 ? 'One long, bright, sooty kerosene flame.' : '169 tiny, nearly invisible hydrogen flames on an injector plate.'}${st.thermal ? ' Thermal camera on: colour shows temperature, and an orange haze shows NOx.' : ''}`; }
  function box2D(st, pose) { return pose === 'tube' ? [-1.2, -.5, 2.6, 1] : [-.2, -.6, 3.2, 1.2]; }
  function draw2D(G, st, info) {
    const ns = 'http://www.w3.org/2000/svg', add = (tag, a) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); G.appendChild(e); return e; };
    const px = 1 / info.k, h = clamp(st.h2 || 0, 0, 1);
    add('rect', { x: 0, y: -.5, width: 1.6, height: 1, fill: '#bfd6ff', opacity: .08, stroke: '#f4f1ea', 'stroke-width': px });
    const k = 1 - ss(0, .6, h); if (k > .01 && !st.premix) add('path', { d: `M.05,0 C.25,${.28 * k} ${.9 * k},${.12 * k} ${.95 * k},0 C${.9 * k},${-.12 * k} .25,${-.28 * k} .05,0Z`, fill: st.thermal ? '#ff9a3c' : '#ffb35a', opacity: .85 });
    const mS = ss(.4, 1, h); if (mS > .01 && !st.premix) for (let i = 0; i < 15; i++) add('path', { d: `M0,${-.45 + i * .064} l${.07 * mS},.006 l${-.07 * mS},.006Z`, fill: st.thermal ? '#ff9a3c' : '#bfe6ff', opacity: .8 });
    if (st.premix) { add('rect', { x: -1.1, y: -.065, width: 1.1, height: .13, fill: '#bfd6ff', opacity: .15, stroke: '#f4f1ea', 'stroke-width': px }); const xf = st.flash ? -.8 : 0; add('path', { d: `M${xf},-.06 L${xf + .16},0 L${xf},.06Z`, fill: st.flash ? '#ff4f00' : '#9fd0ff' }); }
  }
  M12.scene('E', {
    title: 'Two flames',
    defaults: { h2: 0, thermal: false, exhaust: true, premix: false, pfuel: 'H2', flash: false, U: 60, nox: null, water: null, lt: null },
    build, apply, update, poses, labels, describe, draw2D, box2D,
    animates2D: () => false,
    parts: [['Kerosene flame', 'n6', 'hook'], ['Micromix injector plate', 'n6', 'engine'], ['Flashback', 'n6', 'intuition'], ['NOx haze (thermal camera)', 'n6', 'intuition']]
  });
})();
