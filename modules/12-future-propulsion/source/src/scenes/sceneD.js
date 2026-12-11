/* =====================================================================
   Scene D: the combined-cycle flow path (n10)                 spec §5.6
   A side section given 1.2 m of depth, 12 m long, seen from the side
   and a little below. Two ramps focus their shocks on the cowl lip at
   the design Mach number (5); a flap sends the captured air either up
   to a turbojet (upper duct) or straight on to the ram duct (lower).
   The near side wall is glass, so the inside is the picture.
   state = { mach 0..8, precooler, fuel 'kerosene'|'H2', mode null|'turbojet'|'both'|'ramjet'|'scramjet' }
   (mode null = automatic from Mach, §6.10; the Try it sets it by hand)
   ===================================================================== */
(function () {
  const P = window.PHYS, P3 = window.P3, H = P.hyper, clamp = P.clamp, lerp = P.lerp, ss = P.smoothstep, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const MD = 5, D1 = 6 * DEG, D2 = 8 * DEG, XL = 4.2, ZH = .6;
  /* shock-on-lip geometry: the lip sits on the first shock at Mach 5, and the ramp corner is placed so the second shock lands there too */
  const geom = (() => {
    const b1 = H.shockBeta(MD, D1), M1 = P3.hyp.after(MD, b1, D1), b2 = H.shockBeta(M1, D2);
    const yL = -XL * Math.tan(b1), t2 = Math.tan(b2 + D1), xc = (XL * t2 + yL) / (t2 - Math.tan(D1));
    const yc = -xc * Math.tan(D1), xr = 4.3, yr = yc - (xr - xc) * Math.tan(D1 + D2);
    return { yL, xc, yc, xr, yr };
  })();
  const { yL, xc, yc, xr, yr } = geom;
  const PIV = [6, -.45];
  const HINGE = [4.75, -.66], FLAP_L = .64;
  const A_LOW = Math.atan2(yL + .04 - HINGE[1], 4.3 - HINGE[0]), A_UP = Math.atan2(yr + .02 - HINGE[1], xr - .02 - HINGE[0]);
  /* duct stations [x, yc, half-height] */
  const LOWER = [[-1.6, (yL) / 2 - .02, -yL / 2 * .82], [0, yL / 2, -yL / 2 * .82], [xc, (yc + yL) / 2, (yc - yL) / 2 * .8], [4.25, (yr + yL) / 2, (yr - yL) / 2 * .7], [5.0, -1.03, .26], [6.4, -1.05, .28], [9.0, -1.05, .28], [10.2, -.98, .36], [12, -.8, .55], [13.8, -.85, .75]];
  const UPPER = [[-1.6, (yL) / 2 - .02, -yL / 2 * .82], [0, yL / 2, -yL / 2 * .82], [xc, (yc + yL) / 2, (yc - yL) / 2 * .8], [4.25, (yr + yL) / 2, (yr - yL) / 2 * .7], [4.8, -.8, .14], [5.25, -.32, .3], [5.6, -.16, .33], [7.8, -.16, .31], [8.5, -.42, .18], [9.1, -.88, .22], [10.2, -.92, .36], [12, -.8, .55], [13.8, -.85, .75]];
  const TOP = [[-1.6, .55, .45], [1.5, .95, .3], [4, 1.2, .3], [8, 1.25, .3], [12, 1.0, .3], [13.8, .95, .35]];
  const BOT = [[-1.6, yL - .55, .35], [4.2, yL - .55, .35], [10.2, -1.95, .3], [13.8, -1.95, .3]];
  const at = (st, x) => { for (let i = 1; i < st.length; i++) if (x <= st[i][0]) { const a = st[i - 1], b = st[i], k = (x - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; } const l = st[st.length - 1]; return [l[1], l[2]]; };
  const D = { built: false, tilt: 0 };

  function portrait() { const L = window.__m12 && window.__m12.layout; return M12.layout() === 'phone' && !!(L && L.safe && L.safe.w / L.safe.h < 1.1); }
  /* model → world (portrait tilt about the pivot) */
  function W(x, y, z) { const c = Math.cos(D.tilt), s = Math.sin(D.tilt), dx = x - PIV[0], dy = y - PIV[1]; return [PIV[0] + c * dx - s * dy, PIV[1] + s * dx + c * dy, z || 0]; }
  const modeOf = st => st.mode || H.mode(st.mach);
  /* lower-duct open fraction: the automatic schedule, or the learner's mode */
  function lowerOpen(st) { const m = st.mode; if (!m) return H.lowerOpen(st.mach); return m === 'turbojet' ? 0 : m === 'both' ? .5 : 1; }

  function build(ctx, st) {
    const T3 = ctx.T3, M = ctx.mats, hi = ctx.tier === 'high', tk = ctx.tk;
    const root = new T3.Group(); root.name = 'sceneD'; root.position.set(PIV[0], PIV[1], 0);
    const inner = new T3.Group(); inner.position.set(-PIV[0], -PIV[1], 0); root.add(inner);
    D.T3 = T3; D.root = root; D.inner = inner;
    const mat = {
      body: M.std(0x3b4048, .6, .5, { side: T3.DoubleSide, envMapIntensity: .7 }),
      bodyDark: M.std(0x3a3f47, .6, .5, { side: T3.DoubleSide }),
      cowl: M.std(0xb3aca0, .8, .34, { side: T3.DoubleSide }),
      edge: new T3.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: .5 }),
      back: new T3.MeshBasicMaterial({ color: 0x10141a, side: T3.DoubleSide }),
      glass: new T3.MeshStandardMaterial({ color: 0xbfd6ff, metalness: .1, roughness: .12, transparent: true, opacity: .06, depthWrite: false, side: T3.DoubleSide }),
      flap: M.std(0xff7a3d, .2, .5, { emissive: 0x7a2400, emissiveIntensity: .5, side: T3.DoubleSide }),
      tj: M.std(0x9aa0a8, .85, .3, { side: T3.DoubleSide }),
      tjBlade: M.std(0xc9ccd2, .85, .3, { side: T3.DoubleSide }),
      tjHot: M.std(0xc9b79c, .8, .34, { emissive: 0x6a2200, emissiveIntensity: .4, side: T3.DoubleSide }),
      burner: new T3.MeshBasicMaterial({ color: 0xff7a2e, toneMapped: false, transparent: true, opacity: 1 }),
      shock: new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .32, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, toneMapped: false }),
      train: new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, toneMapped: false }),
      flame: new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .85, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, toneMapped: false }),
      fin: M.std(0x8fb0c8, .6, .35, { side: T3.DoubleSide }),
      pipe: M.std(0x9fe8dc, .3, .4, { emissive: 0x0f4f46, emissiveIntensity: .6 }),
      bead: new T3.MeshBasicMaterial({ color: 0x8ff0e0, toneMapped: false }),
      strut: M.std(0xb3aca0, .8, .34),
      streak: new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false })
    };
    D.mat = mat;
    const ext = (pts, m, z0, depth) => { const sh = new T3.Shape(pts.map(p => new T3.Vector2(p[0], p[1]))); const g = new T3.ExtrudeGeometry(sh, { depth: depth || 2 * ZH, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, z0 == null ? -ZH : z0); const mesh = new T3.Mesh(g, m); inner.add(mesh); const e = new T3.LineSegments(new T3.EdgesGeometry(g, 25), mat.edge); e.position.copy(mesh.position); inner.add(e); return mesh; };
    /* body: nose, top, tail, then the underside back to the nose (nozzle ramp, turbojet bay ceiling, ramps) */
    const body = [[0, 0], [.6, .42], [1.5, .66], [3, .84], [4.5, .92], [8, .94], [10.5, .84], [12, .62], [12, .3], [11.2, .02], [10.4, -.28], [9.6, -.5], [8.9, -.6], [8.4, -.2], [8.0, .3], [7.8, .34], [5.5, .34], [5.2, .24], [4.95, -.12], [4.62, -.52], [xr, yr], [xc, yc]];
    D.body = ext(body, mat.body);
    /* splitter (a thin wedge) and cowl */
    ext([[4.75, -.66], [5.25, -.625], [8.9, -.625], [8.9, -.695], [5.25, -.695]], mat.bodyDark);
    ext([[XL, yL], [5.2, -1.28], [6.4, -1.36], [10.2, -1.36], [10.2, -1.44], [6.2, -1.5], [5.0, -1.44], [XL + .04, yL - .05]], mat.cowl);
    /* dark far wall behind the flow path and a glass near wall */
    const backShape = [[xr - .1, yr + .05], [4.95, -.12], [5.2, .3], [8.0, .3], [8.6, -.2], [12.2, .3], [12.2, -1.6], [XL - .05, yL - .1]];
    { const sh = new T3.Shape(backShape.map(p => new T3.Vector2(p[0], p[1]))); const g = new T3.ShapeGeometry(sh); const m = new T3.Mesh(g, mat.back); m.position.z = -ZH + .005; inner.add(m); D.backWall = m; }
    /* flap on a hinge at the splitter leading edge */
    const flap = new T3.Group(); flap.position.set(HINGE[0], HINGE[1], 0); inner.add(flap);
    const fm = new T3.Mesh(new T3.BoxGeometry(FLAP_L, .045, 2 * ZH - .02), mat.flap); fm.position.x = FLAP_L / 2; flap.add(fm); D.flap = flap;
    /* the turbojet in the upper duct */
    const tj = new T3.Group(); tj.position.set(0, -.16, 0); inner.add(tj); D.tj = tj;
    const lathe = (prof, m, seg) => { const g = new T3.LatheGeometry(prof.map(p => new T3.Vector2(p[1], p[0])), seg || 40); g.rotateZ(-Math.PI / 2); return new T3.Mesh(g, m); };
    tj.add(lathe([[5.55, .4], [5.7, .42], [7.6, .42], [7.85, .34]], mat.tj, 48)); /* casing (open lathe, seen through the glass) */
    const rot = new T3.Group(); tj.add(rot); D.tjRot = rot;
    rot.add(lathe([[5.5, .0], [5.55, .13], [5.8, .16], [6.6, .2], [6.8, .2], [7.3, .2], [7.6, .16], [7.9, .05], [8.0, 0]], mat.tj, 32));
    const nBl = hi ? 22 : 14, bl = new T3.InstancedMesh(new T3.BoxGeometry(.05, 1, .012), mat.tjBlade, nBl * 7);
    { const m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(); let k = 0; const rows = [[5.75, .17, .4], [5.95, .17, .38], [6.15, .18, .36], [6.35, .19, .34], [6.55, .2, .32], [7.15, .2, .36], [7.4, .18, .38]];
      rows.forEach(([x, rh, rt]) => { for (let i = 0; i < nBl; i++) { e.set(i / nBl * TAU, 0, 0); q.setFromEuler(e); m.compose(new T3.Vector3(x, 0, 0), q, new T3.Vector3(1, rt - rh, 1)); m.multiply(new T3.Matrix4().makeTranslation(0, rh / (rt - rh) + .5, 0)); bl.setMatrixAt(k++, m); } }); }
    bl.instanceMatrix.needsUpdate = true; rot.add(bl);
    const burn = new T3.Mesh(new T3.TorusGeometry(.27, .05, 8, 32), mat.burner); burn.rotation.y = Math.PI / 2; burn.position.x = 6.9; tj.add(burn); D.burn = burn;
    if (hi) { D.tjLight = new T3.PointLight(0xff8a3a, 1.5, 2.2, 2); D.tjLight.position.set(6.9, 0, .3); tj.add(D.tjLight); }
    /* precooler: a finned matrix in front of the turbojet and its coolant loop */
    const pc = new T3.Group(); inner.add(pc); D.pc = pc;
    { const n = 14, fins = new T3.InstancedMesh(new T3.BoxGeometry(.012, .78, 2 * ZH - .1), mat.fin, n); const m = new T3.Matrix4(); for (let i = 0; i < n; i++) { m.makeTranslation(5.02 + i * .026, -.18 + i * .012, 0); fins.setMatrixAt(i, m); } fins.instanceMatrix.needsUpdate = true; pc.add(fins); }
    { const path = new T3.CatmullRomCurve3([new T3.Vector3(5.2, .25, .35), new T3.Vector3(5.6, .7, .35), new T3.Vector3(6.6, .75, .35), new T3.Vector3(6.9, .55, .35), new T3.Vector3(6.6, .45, .35), new T3.Vector3(5.6, .5, .35), new T3.Vector3(5.15, -.5, .35)]); D.pcPath = path;
      pc.add(new T3.Mesh(new T3.TubeGeometry(path, 48, .025, 6, false), mat.pipe));
      D.pcBeads = new T3.InstancedMesh(new T3.SphereGeometry(.035, 6, 4), mat.bead, 16); pc.add(D.pcBeads); }
    /* fuel struts in the ram duct, with bead streams */
    D.struts = new T3.Group(); inner.add(D.struts);
    [-.32, 0, .32].forEach(z => { const s = new T3.Mesh(new T3.BoxGeometry(.16, .5, .03), mat.strut); s.position.set(6.4, -1.03, z); D.struts.add(s); });
    D.fuelBeads = new T3.InstancedMesh(new T3.SphereGeometry(.026, 6, 4), mat.bead, 36); inner.add(D.fuelBeads);
    /* flames: vertex-coloured sheets in the ram duct (length and place change with the mode) */
    const fg = new T3.PlaneGeometry(1, 1, 16, 1); fg.translate(.5, 0, 0); const fc = []; const pa = fg.attributes.position.array;
    for (let i = 0; i < pa.length; i += 3) { const u = pa[i]; const c = P3.ramp(lerp(.95, .55, u)); const a = Math.pow(1 - u, .6) * (u < .04 ? u / .04 : 1); fc.push(c[0] * a, c[1] * a, c[2] * a); }
    fg.setAttribute('color', new T3.Float32BufferAttribute(fc, 3));
    D.flames = []; for (let k = 0; k < 4; k++) { const f = new T3.Mesh(fg, mat.flame); f.position.z = -.36 + k * .24; inner.add(f); D.flames.push(f); }
    D.tjPlume = new T3.Mesh(fg, mat.flame); inner.add(D.tjPlume);
    /* shocks: unit planes along +x, scaled and rotated per Mach */
    /* a shock is a faint sheet across the duct plus three glowing lines (so it reads edge-on from the side) */
    const shockLine = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false });
    D.mat.shockLine = shockLine;
    const mkShock = () => { const g = new T3.Group(); const sg = new T3.PlaneGeometry(1, 2 * ZH + .3); sg.translate(.5, 0, 0); sg.rotateX(Math.PI / 2); g.add(new T3.Mesh(sg, mat.shock));
      const cg = new T3.CylinderGeometry(.014, .014, 1, 6, 1, true); cg.rotateZ(-Math.PI / 2); cg.translate(.5, 0, 0);
      [-ZH + .02, 0, ZH - .02].forEach(z => { const c = new T3.Mesh(cg, shockLine); c.position.z = z; g.add(c); }); inner.add(g); return g; };
    D.sh1 = mkShock(); D.sh2 = mkShock();
    { const bow = new T3.Group(); inner.add(bow); D.bow = bow; bow.visible = false;
      /* build the bow as a proper curved strip instead */
      const pts = []; for (let i = 0; i <= 24; i++) { const y = lerp(-1.5, 1.0, i / 24); pts.push([-.28 - .22 * (y + .25) * (y + .25), y]); }
      const geo = new T3.BufferGeometry(), pos = [], idx = []; pts.forEach(([x, y], i) => { pos.push(x, y, -ZH - .15, x, y, ZH + .15); if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } });
      geo.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); bow.add(new T3.Mesh(geo, mat.shock));
      const curve = new T3.CatmullRomCurve3(pts.map(([x, y]) => new T3.Vector3(x, y, 0))); [-ZH + .02, 0, ZH - .02].forEach(z => { const tb = new T3.Mesh(new T3.TubeGeometry(curve, 40, .014, 5, false), shockLine); tb.position.z = z; bow.add(tb); }); }
    /* shock train in the isolator: crossed oblique planes */
    D.train = new T3.Group(); inner.add(D.train);
    { const cg = new T3.CylinderGeometry(.012, .012, 1, 5, 1, true); const tm = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false }); D.mat.trainLine = tm;
      for (let i = 0; i < 4; i++) { const x0 = 5.05 + i * .33, hgt = .58 * (1 - i * .1); [1, -1].forEach(sgn => [-ZH + .03, 0, ZH - .03].forEach(z => { const c = new T3.Mesh(cg, tm); c.position.set(x0 + .15, -1.03, z); c.rotation.z = sgn * .5; c.scale.y = hgt / Math.cos(.5); D.train.add(c); })); } }
    /* streaks */
    D.nS = Math.round(260 * Math.max(.5, tk));
    const stg = new T3.BoxGeometry(1, 1, 1); stg.translate(.5, 0, 0);
    D.streaks = new T3.InstancedMesh(stg, mat.streak, D.nS); D.streaks.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(D.nS * 3), 3); inner.add(D.streaks);
    D.sp = []; for (let i = 0; i < D.nS; i++) D.sp.push(newStreak(Math.random() * 15 - 1.6, i));
    D.frame = new T3.Mesh(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ visible: false })); root.add(D.frame); root.userData.frame = D.frame;
    D.frame.scale.set(13, 3.2, 1.2); D.frame.position.set(6.1 - PIV[0], -.3 - PIV[1], 0);
    D.built = true;
    return root;
  }
  function newStreak(x, i) { const r = Math.random(); return { x, u: Math.random() * 2 - 1, z: (Math.random() * 2 - 1) * .5, kind: r < .14 ? 'top' : r < .24 ? 'bot' : 'in', duct: Math.random(), v: .85 + Math.random() * .3 }; }

  function apply(st, prev, ctx) {
    if (!D.built) return;
    const m = modeOf(st), f = lowerOpen(st);
    D.flap.rotation.z = lerp(A_LOW, A_UP, f);
    D.pc.visible = !!st.precooler;
    /* shocks */
    const ch = P3.hyp.chain(st.mach, D1, D2);
    D.sh1.visible = D.sh2.visible = false; D.bow.visible = false;
    if (ch && ch.b1) {
      const a1 = ch.b1, L1 = (-yL + (st.mach < MD - .05 ? .35 : 0)) / Math.sin(a1);
      D.sh1.position.set(0, 0, 0); D.sh1.rotation.z = -a1; D.sh1.scale.x = Math.min(L1, 6.5); D.sh1.visible = true;
      if (ch.b2) { const a2 = ch.b2 + D1, L2 = Math.min(6, (yc - yL + (st.mach < MD ? .35 : 0)) / Math.sin(a2)); D.sh2.position.set(xc, yc, 0); D.sh2.rotation.z = -a2; D.sh2.scale.x = Math.max(.2, L2); D.sh2.visible = true; }
      const o = clamp((st.mach - 1) / .6, 0, 1); D.mat.shock.opacity = o * .14; D.mat.shockLine.opacity = o * .8;
    } else if (ch && ch.detached) { D.bow.visible = true; const o = clamp((st.mach - 1) / .2, 0, 1); D.mat.shock.opacity = o * .14; D.mat.shockLine.opacity = o * .8; }
    D.train.visible = m === 'ramjet' || (m === 'transition' && st.mach > 3.0) || (m === 'both' && st.mach > 2.6);
    D.struts.visible = true;
    /* label positions depend on the flap */
    D.flapTip = [HINGE[0] + FLAP_L * Math.cos(D.flap.rotation.z), HINGE[1] + FLAP_L * Math.sin(D.flap.rotation.z)];
  }

  function update(dt, t, st, ctx) {
    if (!D.built) return false;
    const T3 = D.T3, rm = ctx.rm, Mn = st.mach, m = modeOf(st), f = lowerOpen(st);
    let busy = false;
    /* portrait tilt (20°) so the long section fills a tall screen */
    const tiltT = portrait() ? 18 * DEG : 0;
    if (Math.abs(D.tilt - tiltT) > 1e-4) { D.tilt = rm ? tiltT : D.tilt + clamp(tiltT - D.tilt, -dt * .8, dt * .8); busy = true; }
    D.root.rotation.z = D.tilt;
    /* turbojet: spins and glows while its duct is open; cocooned (dark, still) when it is shut */
    const tjOn = 1 - f, tjAlive = tjOn > .05 && !(m === 'ramjet' || m === 'scramjet');
    if (!rm && tjAlive) D.tjRot.rotation.x += dt * 9 * tjOn;
    D.mat.burner.opacity = tjAlive ? .35 + .65 * tjOn : 0; D.burn.visible = tjAlive;
    D.mat.tjHot.emissiveIntensity = tjAlive ? .6 : 0;
    if (D.tjLight) D.tjLight.intensity = tjAlive ? 1.6 * tjOn : 0;
    D.tjPlume.visible = tjAlive; if (tjAlive) { D.tjPlume.position.set(7.85, -.16, 0); D.tjPlume.scale.set(1.2 + .3 * tjOn, .38 * tjOn + .05, 1); D.tjPlume.rotation.set(Math.PI / 2 * 0, 0, -.35); }
    /* flames in the ram duct */
    const ram = f > .05 && (m === 'ramjet' || m === 'both' || m === 'transition') && Mn >= 2.3, scram = m === 'scramjet' || (!st.mode && Mn >= 5.5);
    const flick = rm ? 1 : 1 + .06 * Math.sin(t * 23) * Math.sin(t * 7.1);
    D.flames.forEach((fl, k) => {
      fl.visible = (ram || scram) && f > .05;
      if (!fl.visible) return;
      if (scram && !(st.mode && st.mode !== 'scramjet')) { fl.position.set(7.4 + k * .05, -1.05, -.36 + k * .24); fl.scale.set(1.5 * flick, .14, 1); fl.rotation.set(Math.PI / 2 * 0, 0, 0); }
      else { const L = clamp(1.2 + (Mn - 2.3) * .7, 1.0, 2.6) * f; fl.position.set(6.5, -1.05, -.36 + k * .24); fl.scale.set(L * flick, .5, 1); fl.rotation.set(0, 0, 0); }
    });
    D.mat.flame.opacity = .85;
    /* fuel beads at the struts while the ram duct burns */
    { const mm = new T3.Matrix4(); D.bt = (D.bt || 0) + (rm ? 0 : dt); const on = (ram || scram) && f > .05; let k = 0;
      for (let s = 0; s < 3; s++) for (let j = 0; j < 12; j++) { const u = ((D.bt * 1.3 + j / 12) % 1); const z = -.32 + s * .32; mm.makeScale(on ? 1 : .001, on ? 1 : .001, on ? 1 : .001); mm.setPosition(6.48 + u * .7, -1.03 + (j % 3 - 1) * .14 + Math.sin(u * 9 + j) * .02, z + (j % 2 ? .05 : -.05)); D.fuelBeads.setMatrixAt(k++, mm); }
      D.fuelBeads.instanceMatrix.needsUpdate = true;
      const fuelC = st.fuel === 'H2' ? 0x8ff0e0 : 0xe8c26a; if (D.mat.bead.color.getHex() !== fuelC) D.mat.bead.color.setHex(fuelC); }
    /* precooler coolant beads */
    if (st.precooler) { const mm = new T3.Matrix4(); for (let i = 0; i < 16; i++) { const u = ((D.bt * .25 + i / 16) % 1); const p = D.pcPath.getPointAt(u); mm.makeTranslation(p.x, p.y, p.z); D.pcBeads.setMatrixAt(i, mm); } D.pcBeads.instanceMatrix.needsUpdate = true; }
    /* streaks: through whichever duct is open; colour = temperature on the ramp */
    {
      const mm = new T3.Matrix4(), q = new T3.Quaternion(), v = new T3.Vector3(), s = new T3.Vector3(), col = D.streaks.instanceColor.array;
      const Tt = H.Tt(Mn), Ts = 216.65, sub = Mn < 1;
      const spd = rm ? 0 : (1.2 + .9 * Math.min(Mn, 6)) * dt;
      for (let i = 0; i < D.nS; i++) {
        const p = D.sp[i];
        let st0, kind = p.kind;
        if (kind === 'top') st0 = TOP; else if (kind === 'bot') st0 = BOT; else st0 = p.duct < f ? LOWER : UPPER;
        const lower = st0 === LOWER, inside = kind === 'in' && p.x > XL;
        /* speed: slower in a subsonic burner (ramjet), fast in a scramjet */
        let sl = 1;
        if (inside) { if (lower) sl = scram ? .8 : (Mn > 2.3 ? .35 : .5); else sl = .45; if (p.x > 9.2) sl = 1.1; }
        p.x += spd * sl * p.v;
        if (p.x > 13.8) { Object.assign(p, newStreak(-1.6 - Math.random() * .6, i)); }
        const [y0, hh] = at(st0, p.x), [y1] = at(st0, p.x + .08);
        const y = y0 + p.u * hh;
        /* temperature along the path */
        let T;
        if (kind !== 'in') T = Ts * (1 + .2 * Mn * Mn * .05);
        else if (p.x < 0) T = Ts;
        else if (p.x < XL) T = lerp(Ts, Tt * .92, ss(0, XL, p.x));
        else if (lower) { const burn = (ram || scram) && p.x > 6.5 ? ss(6.5, 7.6, p.x) : 0; T = (scram ? Ts * (1 + .2 * 9) * .6 + .4 * Tt : Tt) + burn * (scram ? 900 : 1100); if (p.x > 9.2) T -= ss(9.2, 13, p.x) * T * .45; }
        else { T = p.x < 5.6 ? Tt * (st.precooler ? lerp(1, .32, ss(5.0, 5.35, p.x)) : 1) : p.x < 6.7 ? lerp(st.precooler ? Tt * .32 : Tt, (st.precooler ? Tt * .32 : Tt) * 2.1, ss(5.6, 6.7, p.x)) : p.x < 7.1 ? 1900 : p.x < 7.8 ? lerp(1900, 1250, ss(7.1, 7.8, p.x)) : lerp(1250, 800, ss(7.8, 12, p.x)); if (!tjAlive && p.x > 5.5) T = Tt * .8; }
        const c = P3.rampK(T);
        const br = kind === 'in' ? .95 : .35;
        col[i * 3] = c[0] * br; col[i * 3 + 1] = c[1] * br; col[i * 3 + 2] = c[2] * br;
        const len = (.12 + .05 * Math.min(Mn, 6)) * (inside ? (sl < .5 ? .5 : 1) : 1);
        const ang = Math.atan2(y1 - y0, .08);
        q.setFromAxisAngle(v.set(0, 0, 1), ang); s.set(len, .016, .016);
        mm.compose(v.set(p.x, y, p.z), q, s); D.streaks.setMatrixAt(i, mm);
      }
      D.streaks.instanceMatrix.needsUpdate = true; D.streaks.instanceColor.needsUpdate = true;
    }
    return busy || !rm;
  }

  /* ---------- poses ---------- */
  const poses = {
    side: { az: 90, el: -8, w: 13.2, h: 4.2, t: [6.1, -.35, 0], p: { az: 90, el: -6, w: 13.0, h: 6.6, t: [6, -.45, 0] } },
    inlet: { az: 72, el: -10, w: 5.4, h: 2.8, t: [3.9, -.45, 0], p: { w: 5.6, h: 4.2, t: [4.1, -.5, 0] } },
    burner: { az: 104, el: -10, w: 5.6, h: 2.4, t: [7.2, -.75, 0], p: { w: 5.8, h: 4.0, t: [7.2, -.6, 0] } },
    three: { az: 58, el: 14, w: 13.6, h: 5.4, t: [6.1, -.2, 0], p: { w: 12.4, h: 7.6, t: [6, -.3, 0] } }
  };
  function poseFor(name, st) {
    const b = poses[name] || poses.side; if (!portrait() || !b.p) return b;
    /* the tilted model's targets move with the tilt */
    const p = Object.assign({}, b.p); const tt = W(p.t[0], p.t[1], p.t[2]); D.tilt = D.tilt || 0; p.t = [tt[0], tt[1], tt[2]];
    return Object.assign({}, b, { p });
  }

  /* ---------- labels ---------- */
  function labels(st) {
    const m = modeOf(st), f = lowerOpen(st), out = [];
    const L = (id, text, x, y, z, prio, side, extra) => out.push(Object.assign({ id, text, at: W(x, y, z == null ? ZH : z), prio, side }, extra || {}));
    L('ramps', 'Ramps: shock waves do the first squeeze', 1.6, -.17, ZH, 6, 'left');
    const ft = D.flapTip || [4.4, -.9];
    L('flap', f < .5 ? 'Flap: air goes to the turbojet' : 'Flap: air goes past the turbojet', (ft[0] + HINGE[0]) / 2, (ft[1] + HINGE[1]) / 2, ZH, 8, 'below');
    L('isolator', 'Isolator: stops an “unstart”', 5.6, -1.05, ZH, 6, 'below');
    L('struts', 'Fuel struts', 6.4, -.82, ZH, 5);
    L('nozzle', 'The whole underside is the nozzle', 10.6, -.32, ZH, 6);
    L('turbojet', f > .9 ? 'Turbojet: cocooned' : 'Turbojet', 6.6, .2, ZH, 7);
    if (st.precooler) L('precooler', 'Precooler: −150 °C air', 5.15, .2, ZH, 8, 'left');
    L('lip', 'Cowl lip', XL, yL - .04, ZH, 4, 'below');
    const ch = P3.hyp.chain(st.mach, D1, D2);
    if (ch && ch.b1) L('shock', st.mach < MD - .15 ? 'Shocks miss the lip: air spills' : st.mach > MD + .15 ? 'Shocks swallowed' : 'Shock on lip: design point', 1.4, -1.4 * Math.tan(ch.b1) - .02, ZH, 5, 'below');
    if (m === 'ramjet' || m === 'scramjet' || (m === 'transition' && f > .4) || m === 'both') L('flame', m === 'scramjet' ? 'Supersonic burning: about 1 ms inside' : 'Flame: subsonic burning', m === 'scramjet' ? 8.1 : 7.4, -1.05, ZH, 7, 'below');
    if (m === 'transition' || m === 'both') L('pinch', 'Thrust pinch', 4.9, .9, ZH, 9, undefined, { hot: true });
    return out;
  }
  function describe(st) {
    const m = modeOf(st), Tt = H.Tt(st.mach);
    const words = { turbojet: 'The turbojet is doing the work', transition: 'Changeover: the flap is moving and both ducts flow', both: 'Both ducts flow', ramjet: 'Ramjet: the turbojet is shut away and the air burns slowed to below the speed of sound', scramjet: 'Scramjet: the air stays supersonic through the burner' };
    return `Mach ${st.mach.toFixed(1)}. ${words[m] || ''}. Air stopped at the inlet reaches ${Math.round(Tt - 273.15)} degrees Celsius.`;
  }

  /* ---------- 2D fallback: the natural section; shocks as lines; the flap rotates ---------- */
  function box2D(st, pose) { return pose === 'inlet' ? [1.2, -2, 5.4, 3] : pose === 'burner' ? [4.6, -2, 5.6, 2.8] : [-.6, -2.3, 13.4, 3.6]; }
  function draw2D(G, st, info) {
    const ns = 'http://www.w3.org/2000/svg', add = (tag, a, par) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); (par || G).appendChild(e); return e; };
    const px = 1 / info.k, path = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(3) + ',' + p[1].toFixed(3)).join('') + 'Z';
    const f = lowerOpen(st), m = modeOf(st);
    add('path', { d: path([[0, 0], [.6, .42], [1.5, .66], [3, .84], [4.5, .92], [8, .94], [10.5, .84], [12, .62], [12, .3], [11.2, .02], [10.4, -.28], [9.6, -.5], [8.9, -.6], [8.4, -.2], [8.0, .3], [7.8, .34], [5.5, .34], [5.2, .24], [4.95, -.12], [4.62, -.52], [xr, yr], [xc, yc]]), fill: '#8a8f98' });
    add('path', { d: path([[4.75, -.66], [5.25, -.625], [8.9, -.625], [8.9, -.695], [5.25, -.695]]), fill: '#3a3f47' });
    add('path', { d: path([[XL, yL], [5.2, -1.28], [6.4, -1.36], [10.2, -1.36], [10.2, -1.44], [6.2, -1.5], [5.0, -1.44], [XL + .04, yL - .05]]), fill: '#b3aca0' });
    const a = lerp(A_LOW, A_UP, f); add('line', { x1: HINGE[0], y1: HINGE[1], x2: HINGE[0] + FLAP_L * Math.cos(a), y2: HINGE[1] + FLAP_L * Math.sin(a), stroke: '#ff7a3d', 'stroke-width': 5 * px, 'stroke-linecap': 'round' });
    const tjOn = f < .95 && !(m === 'ramjet' || m === 'scramjet');
    add('rect', { x: 5.55, y: -.58, width: 2.3, height: .84, rx: .1, fill: tjOn ? '#5b6068' : '#2b2f36', stroke: '#9aa0a8', 'stroke-width': px });
    if (tjOn) add('rect', { x: 6.8, y: -.45, width: .22, height: .58, fill: '#ff7a2e' });
    if (st.precooler) for (let i = 0; i < 8; i++) add('line', { x1: 5.03 + i * .04, y1: -.55, x2: 5.03 + i * .04, y2: .2, stroke: '#8fb0c8', 'stroke-width': 1.5 * px });
    const ch = P3.hyp.chain(st.mach, D1, D2);
    if (ch && ch.b1) { const L1 = (-yL + .3) / Math.sin(ch.b1); add('line', { x1: 0, y1: 0, x2: L1 * Math.cos(ch.b1), y2: -L1 * Math.sin(ch.b1), stroke: '#ffffffaa', 'stroke-width': 1.5 * px }); if (ch.b2) { const a2 = ch.b2 + D1, L2 = (yc - yL + .3) / Math.sin(a2); add('line', { x1: xc, y1: yc, x2: xc + L2 * Math.cos(a2), y2: yc - L2 * Math.sin(a2), stroke: '#ffffffaa', 'stroke-width': 1.5 * px }); } }
    const ram = f > .05 && st.mach >= 2.3;
    if (ram) add('rect', { x: m === 'scramjet' ? 7.4 : 6.5, y: -1.25, width: m === 'scramjet' ? 1.5 : 2.2, height: m === 'scramjet' ? .14 : .45, rx: .08, fill: '#ff9a3c', opacity: .8 });
    const c = P3.css(P3.rampK(H.Tt(st.mach))), off = info.rm ? 0 : -(info.t * (1 + st.mach) % 1);
    const line = (st0, col, op) => add('path', { d: st0.map((p, i) => (i ? 'L' : 'M') + p[0] + ',' + p[1]).join(''), fill: 'none', stroke: col, 'stroke-width': 2.2 * px, 'stroke-dasharray': '.25 .2', 'stroke-dashoffset': off.toFixed(3), opacity: op });
    line(f > .5 ? LOWER : UPPER, c, .9); line(TOP, '#3f9cff', .45);
  }

  M12.scene('D', {
    title: 'The combined-cycle flow path',
    defaults: { mach: .8, precooler: false, fuel: 'kerosene', mode: null },
    build, apply, update, poses, poseFor, labels, describe, box2D, draw2D,
    animates2D: () => true,
    geom,
    parts: [['Inlet ramps', 'n10', 'engine'], ['Flap (mode switch)', 'n10', 'engine'], ['Isolator', 'n10', 'engine'], ['Fuel struts', 'n10', 'engine'], ['Turbojet (combined cycle)', 'n10', 'intuition'], ['Precooler', 'n10', 'engine'], ['Scramjet burner', 'n10', 'intuition'], ['Expansion-ramp nozzle', 'n10', 'engine']]
  });
})();
