/* =====================================================================
   Scene D: the combined-cycle flow path (n10)                 spec §5.6
   A cutaway of the belly of an X-43-like hypersonic aircraft: the
   near half of the body is sliced away (pearl skin, hatched section
   face with an orange cut line, a faint ghost of the rest of the
   aircraft: body, delta wing and twin fins), so the duct is the
   picture. Two ramps focus their shocks on the cowl lip at the design
   Mach number (5); a flap sends the captured air either up to a
   half-cut turbojet (upper duct) or on to the ram duct (lower). The
   gas inside is a filled ribbon coloured by temperature (blue cold →
   orange → white hot); the shut duct fades to a ghost.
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
  /* duct stations [x, y centre, half-height] */
  const INLET = [[0, yL / 2 * .15, .02], [1.2, (-1.2 * Math.tan(D1) + yL * 1.2 / XL) / 2, (-1.2 * Math.tan(D1) - yL * 1.2 / XL) / 2 * .92], [xc, (yc + yL * xc / XL) / 2, (yc - yL * xc / XL) / 2 * .92], [4.25, (yr + yL) / 2, (yr - yL) / 2 * .8]];
  const LOWER = [[-1.6, (yL) / 2 - .02, -yL / 2 * .82], [0, yL / 2, -yL / 2 * .82], [xc, (yc + yL) / 2, (yc - yL) / 2 * .8], [4.25, (yr + yL) / 2, (yr - yL) / 2 * .7], [5.0, -1.03, .26], [6.4, -1.05, .28], [9.0, -1.05, .28], [10.2, -.98, .36], [12, -.8, .55], [13.8, -.85, .75]];
  const UPPER = [[-1.6, (yL) / 2 - .02, -yL / 2 * .82], [0, yL / 2, -yL / 2 * .82], [xc, (yc + yL) / 2, (yc - yL) / 2 * .8], [4.25, (yr + yL) / 2, (yr - yL) / 2 * .7], [4.8, -.8, .14], [5.25, -.32, .3], [5.6, -.16, .33], [7.8, -.16, .31], [8.5, -.42, .18], [9.1, -.88, .22], [10.2, -.92, .36], [12, -.8, .55], [13.8, -.85, .75]];
  /* ribbon stations: duct walls only (inside the cut) */
  const R_LOW = [[4.25, (yr + yL) / 2, (yr - yL) / 2 * .92], [5.0, -1.0, .31], [6.4, -1.0, .33], [9.0, -1.0, .33]];
  const R_UP = [[4.25, (yr + yL) / 2, (yr - yL) / 2 * .92], [4.8, -.78, .17], [5.25, -.3, .36], [5.6, -.16, .44], [7.8, -.16, .44], [8.5, -.4, .22], [9.0, -.8, .2]];
  const R_NOZ = [[9.0, -.97, .37], [10.2, -.95, .42], [11.2, -.88, .52], [12.0, -.8, .62], [13.6, -.92, .95]];
  const TOP = [[-1.6, .55, .45], [1.5, .95, .3], [4, 1.2, .3], [8, 1.25, .3], [12, 1.0, .3], [13.8, .95, .35]];
  const BOT = [[-1.6, yL - .55, .35], [4.2, yL - .55, .35], [10.2, -1.95, .3], [13.8, -1.95, .3]];
  const BODY = [[0, 0], [.6, .42], [1.5, .66], [3, .84], [4.5, .92], [8, .94], [10.5, .84], [12, .62], [12, .3], [11.2, .02], [10.4, -.28], [9.6, -.5], [8.9, -.6], [8.4, -.2], [8.0, .3], [7.8, .34], [5.5, .34], [5.2, .24], [4.95, -.12], [4.62, -.52], [xr, yr], [xc, yc]];
  const SPLIT = [[4.75, -.66], [5.25, -.625], [8.9, -.625], [8.9, -.695], [5.25, -.695]];
  const COWL = [[XL, yL], [5.2, -1.28], [6.4, -1.36], [10.2, -1.36], [10.2, -1.44], [6.2, -1.5], [5.0, -1.44], [XL + .04, yL - .05]];
  const at = (st, x) => { if (x <= st[0][0]) return [st[0][1], st[0][2]]; for (let i = 1; i < st.length; i++) if (x <= st[i][0]) { const a = st[i - 1], b = st[i], k = (x - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; } const l = st[st.length - 1]; return [l[1], l[2]]; };
  const D = { built: false, tilt: 0 };
  const MODE_NAME = { turbojet: 'Turbojet', transition: 'Changeover', both: 'Turbojet + ramjet', ramjet: 'Ramjet', scramjet: 'Scramjet' };

  /* tall safe rectangles (phone portrait) get the model tilted so the long section fills the height */
  function tall() { const L = window.__m12 && window.__m12.layout; return !!(L && L.safe && L.safe.w / L.safe.h < 1.1); }
  function portrait() { return M12.layout() === 'phone' && tall(); }
  function tiltFor() { return !tall() ? 0 : M12.layout() === 'phone' ? -18 * DEG : -22 * DEG; }
  /* model → world (portrait tilt about the pivot) */
  function W(x, y, z) { const c = Math.cos(D.tilt), s = Math.sin(D.tilt), dx = x - PIV[0], dy = y - PIV[1]; return [PIV[0] + c * dx - s * dy, PIV[1] + s * dx + c * dy, z || 0]; }
  const modeOf = st => st.mode || H.mode(st.mach);
  /* lower-duct open fraction: the automatic schedule, or the learner's mode */
  function lowerOpen(st) { const m = st.mode; if (!m) return H.lowerOpen(st.mach); return m === 'turbojet' ? 0 : m === 'both' ? .5 : 1; }
  /* what is running, from the state */
  function running(st) {
    const Mn = st.mach, m = modeOf(st), f = lowerOpen(st);
    const tjOn = 1 - f, tjAlive = tjOn > .05 && !(m === 'ramjet' || m === 'scramjet');
    const ram = f > .05 && (m === 'ramjet' || m === 'both' || m === 'transition') && Mn >= 2.3;
    const scram = (m === 'scramjet' || (!st.mode && Mn >= 5.5)) && !(st.mode && st.mode !== 'scramjet');
    return { Mn, m, f, tjOn, tjAlive, ram, scram };
  }
  /* gas temperature (K) along each path: the colour of the ribbon and the streaks */
  function tempAt(x, path, R, st) {
    const Mn = R.Mn, Tt = H.Tt(Mn), Ts = 216.65, pc = !!st.precooler;
    if (path === 'free') return Ts;
    if (x < XL) return lerp(Ts, Tt * .93, ss(-.2, XL, x));
    const burnL = R.ram || R.scram;
    const lowT = xx => { let T = R.scram ? Ts * (1 + .2 * Math.max(0, Mn * Mn - Math.pow(Math.max(1.5, .38 * Mn), 2))) : Tt; if (burnL && xx > 6.45) T += ss(6.45, R.scram ? 7.3 : 7.8, xx) * (R.scram ? 950 : 1150); return T; };
    const upT = xx => {
      if (!R.tjAlive) return Tt * .85;
      const T2 = pc ? Math.min(Tt, 420) : Tt, Tc = T2 * 2.1;
      if (xx < 5.0) return Tt; if (xx < 5.35) return lerp(Tt, T2, ss(5.0, 5.35, xx));
      if (xx < 5.6) return T2; if (xx < 6.7) return lerp(T2, Tc, ss(5.6, 6.7, xx));
      if (xx < 7.0) return lerp(Tc, 1900, ss(6.7, 7.0, xx)); if (xx < 7.8) return lerp(1900, 1180, ss(7.0, 7.8, xx)); return lerp(1180, 980, ss(7.8, 9, xx));
    };
    if (path === 'lower') return lowT(x);
    if (path === 'upper') return upT(x);
    /* nozzle: whichever duct carries more air, expanding and cooling */
    const T0 = R.f >= .5 ? lowT(9) : upT(9), Tm = R.f > .05 && R.f < .95 ? lerp(upT(9), lowT(9), R.f) : T0;
    return Tm * (1 - .45 * ss(9.1, 13.4, x));
  }

  /* a hatch texture for the section (cut) faces */
  function hatchTex(T3) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#3a4048'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#4d545e'; g.lineWidth = 3;
    for (let i = -64; i < 128; i += 16) { g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 64, 0); g.stroke(); }
    const t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(3.2, 3.2); t.anisotropy = 4; if (T3.sRGBEncoding) t.encoding = T3.sRGBEncoding; return t;
  }

  function build(ctx, st) {
    const T3 = ctx.T3, M = ctx.mats, hi = ctx.tier === 'high', tk = ctx.tk;
    const root = new T3.Group(); root.name = 'sceneD'; root.position.set(PIV[0], PIV[1], 0);
    const inner = new T3.Group(); inner.position.set(-PIV[0], -PIV[1], 0); root.add(inner);
    D.T3 = T3; D.root = root; D.inner = inner;
    const Phys = T3.MeshPhysicalMaterial || T3.MeshStandardMaterial;
    const add = (c, o) => new T3.MeshBasicMaterial(Object.assign({ color: c, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false, side: T3.DoubleSide }, o || {}));
    const mat = {
      skin: new Phys({ color: 0xb9c0c9, metalness: .45, roughness: .34, clearcoat: .5, clearcoatRoughness: .25, envMapIntensity: .95 }),
      skinIn: M.std(0xaab1b9, .9, .32, { side: T3.DoubleSide, envMapIntensity: 1.1 }),
      section: M.std(0xffffff, .1, .82, { map: hatchTex(T3), envMapIntensity: .5 }),
      cut: new T3.LineBasicMaterial({ color: 0xff6a26, transparent: true, opacity: .8 }),
      back: M.std(0x1b2027, .3, .8, { side: T3.DoubleSide }),
      ghost: new T3.MeshBasicMaterial({ color: 0xa9c8ff, transparent: true, opacity: .05, depthWrite: false, side: T3.DoubleSide }),
      ghostLine: new T3.LineBasicMaterial({ color: 0xa9c8ff, transparent: true, opacity: .26, depthWrite: false }),
      flap: M.std(0xff6a26, .2, .45, { emissive: 0xff4f00, emissiveIntensity: .55, side: T3.DoubleSide }),
      tj: M.std(0x8f969e, 1, .34, { side: T3.DoubleSide, envMapIntensity: 1.1 }),
      tjIn: M.std(0x5b6068, .8, .45, { side: T3.DoubleSide }),
      tjBlade: M.std(0xdfe3e8, 1, .2, { side: T3.DoubleSide }),
      tjHot: M.std(0x6e6a66, 1, .45, { emissive: 0xff3d00, emissiveIntensity: .6, side: T3.DoubleSide }),
      burner: add(0xff7a2e, { opacity: 1 }),
      ribbon: new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false, side: T3.DoubleSide }),
      ribbonMid: new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .14, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false, side: T3.DoubleSide }),
      shock: add(0xdbe8ff, { opacity: .3 }),
      shockEdge: add(0xffffff, { opacity: .95 }),
      shockBack: add(0xdbe8ff, { opacity: .3 }),
      flame: new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .5, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, toneMapped: false }),
      fin: M.std(0x7fd4ff, .7, .28, { side: T3.DoubleSide, emissive: 0x0b3550, emissiveIntensity: .5 }),
      pipe: M.std(0x9fe8dc, .3, .4, { emissive: 0x0f4f46, emissiveIntensity: .6 }),
      bead: new T3.MeshBasicMaterial({ color: 0x8ff0e0, toneMapped: false }),
      strut: M.std(0xc9ced6, .9, .3),
      streak: new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false })
    };
    D.mat = mat;
    /* an extruded section: skin on the sides, hatched section on the cut face, an orange cut line round it */
    const ext = (pts, sideMat) => {
      const sh = new T3.Shape(pts.map(p => new T3.Vector2(p[0], p[1])));
      const g = new T3.ExtrudeGeometry(sh, { depth: 2 * ZH, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -ZH);
      const mesh = new T3.Mesh(g, [mat.section, sideMat || mat.skin]); inner.add(mesh);
      const lp = pts.concat([pts[0]]).map(p => new T3.Vector3(p[0], p[1], ZH + .004));
      inner.add(new T3.Line(new T3.BufferGeometry().setFromPoints(lp), mat.cut));
      return mesh;
    };
    D.body = ext(BODY);
    ext(SPLIT, mat.skinIn);
    ext(COWL);
    /* the far wall of the duct (the near one is cut away) */
    const backShape = [[xc - .2, yc - .02], [xr - .1, yr + .05], [4.95, -.12], [5.2, .3], [8.0, .3], [8.6, -.2], [12.2, .3], [12.2, -1.6], [XL - .05, yL - .1], [XL - 1.2, yL * .72]];
    { const sh = new T3.Shape(backShape.map(p => new T3.Vector2(p[0], p[1]))); const m = new T3.Mesh(new T3.ShapeGeometry(sh), mat.back); m.position.z = -ZH + .004; inner.add(m); D.backWall = m; }
    /* ghost of the rest of the aircraft: the near half of the body we cut away, a delta wing and twin fins */
    {
      const gh = new T3.Group(); inner.add(gh); D.ghost = gh;
      [1, -1].forEach(sgn => {
        const s = new T3.Shape([[5.6, ZH], [11.3, ZH + 3.3], [12.3, ZH + 3.3], [12.3, ZH]].map(p => new T3.Vector2(p[0], p[1])));
        const g = new T3.ShapeGeometry(s); g.rotateX(Math.PI / 2); if (sgn < 0) g.scale(1, 1, -1); g.translate(0, .45, 0);
        const m = new T3.Mesh(g, mat.ghost); gh.add(m); gh.add(new T3.LineSegments(new T3.EdgesGeometry(g), mat.ghostLine));
        const fz = sgn * (ZH + 2.1);
        const fs = new T3.Shape([[10.5, .45], [11.6, 1.75], [12.25, 1.75], [12.3, .45]].map(p => new T3.Vector2(p[0], p[1])));
        const fg = new T3.ShapeGeometry(fs); fg.translate(0, 0, fz);
        gh.add(new T3.Mesh(fg, mat.ghost)); gh.add(new T3.LineSegments(new T3.EdgesGeometry(fg), mat.ghostLine));
      });
    }
    /* flap on a hinge at the splitter leading edge */
    const flap = new T3.Group(); flap.position.set(HINGE[0], HINGE[1], 0); inner.add(flap);
    const fm = new T3.Mesh(new T3.BoxGeometry(FLAP_L, .05, 2 * ZH - .02), mat.flap); fm.position.x = FLAP_L / 2; flap.add(fm); D.flap = flap;
    /* the turbojet in the upper duct, cut in half like the body */
    const tj = new T3.Group(); tj.position.set(0, -.16, 0); inner.add(tj); D.tj = tj;
    const lathe = (prof, m, seg, half) => { const g = new T3.LatheGeometry(prof.map(p => new T3.Vector2(p[1], p[0])), seg || 40, half ? Math.PI / 2 : 0, half ? Math.PI : TAU); g.rotateZ(-Math.PI / 2); return new T3.Mesh(g, m); };
    tj.add(lathe([[5.55, .36], [5.62, .41], [7.6, .41], [7.9, .3]], mat.tj, 24, true));
    tj.add(lathe([[5.57, .34], [7.62, .39], [7.88, .28]], mat.tjIn, 24, true));
    const rot = new T3.Group(); tj.add(rot); D.tjRot = rot;
    rot.add(lathe([[5.45, .0], [5.52, .1], [5.75, .15], [6.55, .2], [6.8, .2], [7.3, .2], [7.6, .16], [7.9, .05], [8.0, 0]], mat.tj, 28));
    const nBl = hi ? 20 : 14, rows = [[5.75, .15, .34, 1], [5.95, .16, .33, 1], [6.15, .17, .32, 1], [6.35, .18, .31, 1], [6.55, .19, .3, 1], [7.15, .2, .34, 0], [7.4, .18, .36, 0]];
    const bladeG = new T3.BoxGeometry(.06, 1, .014);
    const blC = new T3.InstancedMesh(bladeG, mat.tjBlade, nBl * 5), blT = new T3.InstancedMesh(bladeG, mat.tjHot, nBl * 2);
    { const m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(); let kc = 0, kt = 0;
      rows.forEach(([x, rh, rt, cold]) => { for (let i = 0; i < nBl; i++) { e.set(i / nBl * TAU, 0, .5 * (cold ? 1 : -1)); q.setFromEuler(e); m.compose(new T3.Vector3(x, 0, 0), q, new T3.Vector3(1, rt - rh, 1)); m.multiply(new T3.Matrix4().makeTranslation(0, rh / (rt - rh) + .5, 0)); (cold ? blC : blT).setMatrixAt(cold ? kc++ : kt++, m); } }); }
    blC.instanceMatrix.needsUpdate = blT.instanceMatrix.needsUpdate = true; rot.add(blC, blT);
    const burn = new T3.Mesh(new T3.TorusGeometry(.27, .045, 8, 32), mat.burner); burn.rotation.y = Math.PI / 2; burn.position.x = 6.9; tj.add(burn); D.burn = burn;
    D.tjLight = new T3.PointLight(0xff8a3a, 1.2, 2.4, 2); D.tjLight.position.set(6.9, 0, .4); tj.add(D.tjLight);
    D.ramLight = new T3.PointLight(0xff9a4a, 0, 3.2, 2); D.ramLight.position.set(7.6, -1.0, .5); inner.add(D.ramLight);
    /* precooler: a finned matrix in front of the turbojet and its coolant loop */
    const pc = new T3.Group(); inner.add(pc); D.pc = pc;
    { const n = 14, fins = new T3.InstancedMesh(new T3.BoxGeometry(.014, .74, 2 * ZH - .1), mat.fin, n); const m = new T3.Matrix4(); for (let i = 0; i < n; i++) { m.makeTranslation(5.04 + i * .026, -.2 + i * .012, 0); fins.setMatrixAt(i, m); } fins.instanceMatrix.needsUpdate = true; pc.add(fins); }
    { const path = new T3.CatmullRomCurve3([new T3.Vector3(5.2, .25, .35), new T3.Vector3(5.6, .7, .35), new T3.Vector3(6.6, .75, .35), new T3.Vector3(6.9, .55, .35), new T3.Vector3(6.6, .45, .35), new T3.Vector3(5.6, .5, .35), new T3.Vector3(5.15, -.5, .35)]); D.pcPath = path;
      pc.add(new T3.Mesh(new T3.TubeGeometry(path, 48, .025, 6, false), mat.pipe));
      D.pcBeads = new T3.InstancedMesh(new T3.SphereGeometry(.035, 6, 4), mat.bead, 16); pc.add(D.pcBeads); }
    /* fuel struts in the ram duct, with bead streams */
    D.struts = new T3.Group(); inner.add(D.struts);
    [-.32, 0, .32].forEach(z => { const s = new T3.Mesh(new T3.BoxGeometry(.16, .5, .03), mat.strut); s.position.set(6.4, -1.03, z); D.struts.add(s); });
    D.fuelBeads = new T3.InstancedMesh(new T3.SphereGeometry(.026, 6, 4), mat.bead, 36); inner.add(D.fuelBeads);
    /* the gas: a filled ribbon per path on the far wall, plus a faint one mid-duct, vertex-coloured by temperature */
    const ribbon = (stations, n, z, m) => {
      const x0 = stations[0][0], x1 = stations[stations.length - 1][0], pos = [], col = [], idx = [];
      for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), [y, hh] = at(stations, x); pos.push(x, y - hh, z, x, y + hh, z); col.push(0, 0, 0, 0, 0, 0); if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } }
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(col, 3)); g.setIndex(idx);
      const mesh = new T3.Mesh(g, m); mesh.userData.xs = Array.from({ length: n + 1 }, (_, i) => lerp(x0, x1, i / n)); mesh.renderOrder = 1; inner.add(mesh); return mesh;
    };
    D.rib = { inlet: ribbon(INLET, 40, -ZH + .03, mat.ribbon), lower: ribbon(R_LOW, 60, -ZH + .03, mat.ribbon), upper: ribbon(R_UP, 60, -ZH + .03, mat.ribbon), noz: ribbon(R_NOZ, 50, -ZH + .03, mat.ribbon) };
    D.ribM = { inlet: ribbon(INLET, 40, 0, mat.ribbonMid), lower: ribbon(R_LOW, 60, 0, mat.ribbonMid), upper: ribbon(R_UP, 60, 0, mat.ribbonMid), noz: ribbon(R_NOZ, 50, 0, mat.ribbonMid) };
    /* flames: vertex-coloured sheets in the ram duct */
    const fg = new T3.PlaneGeometry(1, 1, 16, 1); fg.translate(.5, 0, 0); const fc = []; const pa = fg.attributes.position.array;
    for (let i = 0; i < pa.length; i += 3) { const u = pa[i]; const c = P3.ramp(lerp(.95, .55, u)); const a = Math.pow(1 - u, .6) * (u < .04 ? u / .04 : 1); fc.push(c[0] * a, c[1] * a, c[2] * a); }
    fg.setAttribute('color', new T3.Float32BufferAttribute(fc, 3));
    D.flames = []; for (let k = 0; k < 4; k++) { const f = new T3.Mesh(fg, mat.flame); f.position.z = -.36 + k * .24; inner.add(f); D.flames.push(f); }
    D.tjPlume = new T3.Mesh(fg, mat.flame); inner.add(D.tjPlume);
    /* shocks: a faint sheet across the duct, a crisp bright edge on the cut face and a dim one on the far wall */
    const sheetG = new T3.PlaneGeometry(1, 2 * ZH); sheetG.translate(.5, 0, 0); sheetG.rotateX(Math.PI / 2);
    const edgeG = new T3.BufferGeometry().setFromPoints([new T3.Vector3(0, 0, 0), new T3.Vector3(1, 0, 0)]);
    mat.shockLine = new T3.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false });
    mat.shockLineBack = new T3.LineBasicMaterial({ color: 0xdbe8ff, transparent: true, opacity: .35, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false });
    const mkShock = () => { const g = new T3.Group(); g.add(new T3.Mesh(sheetG, mat.shock)); const e1 = new T3.Line(edgeG, mat.shockLine); e1.position.z = ZH + .01; const e0 = new T3.Line(edgeG, mat.shockLine); e0.position.z = ZH + .01; e0.position.y = .006; const e2 = new T3.Line(edgeG, mat.shockLineBack); e2.position.z = -ZH + .02; g.add(e1, e0, e2); inner.add(g); return g; };
    D.sh1 = mkShock(); D.sh2 = mkShock();
    { const bow = new T3.Group(); inner.add(bow); D.bow = bow; bow.visible = false;
      const pts = []; for (let i = 0; i <= 24; i++) { const y = lerp(-1.5, 1.0, i / 24); pts.push([-.28 - .22 * (y + .25) * (y + .25), y]); }
      const geo = new T3.BufferGeometry(), pos = [], idx = []; pts.forEach(([x, y], i) => { pos.push(x, y, -ZH, x, y, ZH); if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } });
      geo.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); bow.add(new T3.Mesh(geo, mat.shock));
      const curve = new T3.CatmullRomCurve3(pts.map(([x, y]) => new T3.Vector3(x, y, 0))); const tb = new T3.Mesh(new T3.TubeGeometry(curve, 40, .012, 5, false), mat.shockEdge); tb.position.z = ZH + .01; bow.add(tb); }
    /* shock train in the isolator: crossed oblique edges */
    D.train = new T3.Group(); inner.add(D.train);
    { const tg = new T3.PlaneGeometry(.014, 1); D.mat.trainLine = mat.shockEdge;
      for (let i = 0; i < 4; i++) { const x0 = 5.05 + i * .33, hgt = .56 * (1 - i * .1); [1, -1].forEach(sgn => { const c = new T3.Mesh(tg, mat.shockEdge); c.position.set(x0 + .15, -1.03, ZH + .01); c.rotation.z = sgn * .5; c.scale.y = hgt / Math.cos(.5); D.train.add(c); }); } }
    /* streaks */
    D.nS = Math.round(220 * Math.max(.55, tk));
    const stg = new T3.BoxGeometry(1, 1, 1); stg.translate(.5, 0, 0);
    D.streaks = new T3.InstancedMesh(stg, mat.streak, D.nS); D.streaks.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(D.nS * 3), 3); inner.add(D.streaks);
    D.sp = []; for (let i = 0; i < D.nS; i++) D.sp.push(newStreak(Math.random() * 15 - 1.6, i));
    D.frame = new T3.Mesh(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ visible: false })); root.add(D.frame); root.userData.frame = D.frame;
    D.frame.scale.set(12.6, 2.9, 1.2); D.frame.position.set(6.1 - PIV[0], -.28 - PIV[1], 0);
    D.built = true;
    return root;
  }
  function newStreak(x, i) { const r = Math.random(); return { x, u: Math.random() * 2 - 1, z: r < .3 ? (Math.random() < .5 ? -1 : 1) * (ZH + .15 + Math.random() * .6) : (Math.random() * 2 - 1) * .45, kind: r < .16 ? 'top' : r < .3 ? 'bot' : 'in', duct: Math.random(), v: .85 + Math.random() * .3 }; }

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
      const o = clamp((st.mach - 1) / .6, 0, 1); D.mat.shock.opacity = o * .2; D.mat.shockEdge.opacity = o * .95; D.mat.shockLine.opacity = o * .95; D.mat.shockLineBack.opacity = o * .35;
    } else if (ch && ch.detached) { D.bow.visible = true; const o = clamp((st.mach - 1) / .2, 0, 1); D.mat.shock.opacity = o * .2; D.mat.shockEdge.opacity = o * .95; D.mat.shockLine.opacity = o * .95; D.mat.shockLineBack.opacity = o * .35; }
    D.train.visible = m === 'ramjet' || (m === 'transition' && st.mach > 3.0) || (m === 'both' && st.mach > 2.6);
    D.flapTip = [HINGE[0] + FLAP_L * Math.cos(D.flap.rotation.z), HINGE[1] + FLAP_L * Math.sin(D.flap.rotation.z)];
    paintRibbons(st);
  }
  /* ribbon colours: temperature ramp, faded where the duct is shut */
  function paintRibbons(st) {
    const R = running(st);
    const wLow = Math.max(.1, R.f), wUp = Math.max(.1, 1 - R.f);
    const paint = (mesh, path, w) => { const xs = mesh.userData.xs, c = mesh.geometry.attributes.color.array;
      for (let i = 0; i < xs.length; i++) { const T = tempAt(xs[i], path, R, st), k = P3.rampK(T), b = w * (.36 + .26 * clamp((T - 216) / 1400, 0, 1)); const lo = b * .45;
        c[i * 6] = k[0] * lo; c[i * 6 + 1] = k[1] * lo; c[i * 6 + 2] = k[2] * lo; c[i * 6 + 3] = k[0] * b; c[i * 6 + 4] = k[1] * b; c[i * 6 + 5] = k[2] * b; }
      mesh.geometry.attributes.color.needsUpdate = true; };
    [D.rib, D.ribM].forEach(S => { paint(S.inlet, 'inlet', .9); paint(S.lower, 'lower', wLow); paint(S.upper, 'upper', wUp); paint(S.noz, 'noz', .9); });
  }

  function update(dt, t, st, ctx) {
    if (!D.built) return false;
    const T3 = D.T3, rm = ctx.rm, R = running(st), Mn = R.Mn, m = R.m, f = R.f;
    let busy = false;
    /* portrait tilt so the long section fills a tall screen */
    const tiltT = tiltFor();
    if (Math.abs(D.tilt - tiltT) > 1e-4) { D.tilt = rm ? tiltT : D.tilt + clamp(tiltT - D.tilt, -dt * .8, dt * .8); busy = true; }
    D.root.rotation.z = D.tilt;
    /* turbojet: spins and glows while its duct is open; cocooned (dark, still) when it is shut */
    const tjOn = R.tjOn, tjAlive = R.tjAlive;
    if (!rm && tjAlive) D.tjRot.rotation.x += dt * 9 * tjOn;
    D.mat.burner.opacity = tjAlive ? .35 + .65 * tjOn : 0; D.burn.visible = tjAlive;
    D.mat.tjHot.emissiveIntensity = tjAlive ? .7 * tjOn : 0;
    D.tjLight.intensity = tjAlive ? 1.4 * tjOn : 0;
    D.tjPlume.visible = tjAlive; if (tjAlive) { D.tjPlume.position.set(7.85, -.16, 0); D.tjPlume.scale.set(1.2 + .3 * tjOn, .34 * tjOn + .05, 1); D.tjPlume.rotation.set(0, 0, -.35); }
    /* flames in the ram duct */
    const ram = R.ram, scram = R.scram;
    const flick = rm ? 1 : 1 + .06 * Math.sin(t * 23) * Math.sin(t * 7.1);
    D.flames.forEach((fl, k) => {
      fl.visible = (ram || scram) && f > .05;
      if (!fl.visible) return;
      if (scram) { fl.position.set(7.0 + k * .05, -1.0, -.36 + k * .24); fl.scale.set(1.9 * flick, .12, 1); }
      else { const L = clamp(1.2 + (Mn - 2.3) * .7, 1.0, 2.5) * f; fl.position.set(6.5, -1.0, -.36 + k * .24); fl.scale.set(L * flick, .52, 1); }
    });
    D.ramLight.intensity = (ram || scram) && f > .05 ? 1.6 * f : 0;
    /* fuel beads at the struts while the ram duct burns */
    { const mm = new T3.Matrix4(); D.bt = (D.bt || 0) + (rm ? 0 : dt); const on = (ram || scram) && f > .05; let k = 0;
      for (let s = 0; s < 3; s++) for (let j = 0; j < 12; j++) { const u = ((D.bt * 1.3 + j / 12) % 1); const z = -.32 + s * .32; mm.makeScale(on ? 1 : .001, on ? 1 : .001, on ? 1 : .001); mm.setPosition(6.48 + u * .7, -1.03 + (j % 3 - 1) * .14 + Math.sin(u * 9 + j) * .02, z + (j % 2 ? .05 : -.05)); D.fuelBeads.setMatrixAt(k++, mm); }
      D.fuelBeads.instanceMatrix.needsUpdate = true;
      const fuelC = st.fuel === 'H2' ? 0x8ff0e0 : 0xe8c26a; if (D.mat.bead.color.getHex() !== fuelC) D.mat.bead.color.setHex(fuelC); }
    /* precooler coolant beads */
    if (st.precooler) { const mm = new T3.Matrix4(); for (let i = 0; i < 16; i++) { const u = ((D.bt * .25 + i / 16) % 1); const p = D.pcPath.getPointAt(u); mm.makeTranslation(p.x, p.y, p.z); D.pcBeads.setMatrixAt(i, mm); } D.pcBeads.instanceMatrix.needsUpdate = true; }
    /* ribbon shimmer: a slow pulse so the gas reads as moving */
    if (!rm) { const s = 1 + .05 * Math.sin(t * 3.1); D.mat.ribbon.opacity = .92 * s; D.mat.ribbonMid.opacity = .14 * s; }
    /* streaks: through whichever duct is open; colour = temperature */
    {
      const mm = new T3.Matrix4(), q = new T3.Quaternion(), v = new T3.Vector3(), s = new T3.Vector3(), col = D.streaks.instanceColor.array;
      const spd = rm ? 0 : (1.2 + .9 * Math.min(Mn, 6)) * dt;
      for (let i = 0; i < D.nS; i++) {
        const p = D.sp[i];
        let st0, kind = p.kind;
        if (kind === 'top') st0 = TOP; else if (kind === 'bot') st0 = BOT; else st0 = p.duct < f ? LOWER : UPPER;
        const lower = st0 === LOWER, inside = kind === 'in' && p.x > XL;
        let sl = 1;
        if (inside) { if (lower) sl = scram ? .8 : (Mn > 2.3 ? .35 : .5); else sl = .45; if (p.x > 9.2) sl = 1.1; }
        p.x += spd * sl * p.v;
        if (p.x > 13.8) { Object.assign(p, newStreak(-1.6 - Math.random() * .6, i)); }
        const [y0, hh] = at(st0, p.x), [y1] = at(st0, p.x + .08);
        const y = y0 + p.u * hh * (kind === 'in' ? .85 : 1);
        const T = kind !== 'in' ? 216.65 : p.x < 0 ? 216.65 : p.x < XL ? tempAt(p.x, 'inlet', R, st) : p.x > 9.1 ? tempAt(p.x, 'noz', R, st) : tempAt(p.x, lower ? 'lower' : 'upper', R, st);
        const c = P3.rampK(T);
        const br = kind === 'in' ? .8 : .3;
        col[i * 3] = c[0] * br; col[i * 3 + 1] = c[1] * br; col[i * 3 + 2] = c[2] * br;
        const len = (.12 + .05 * Math.min(Mn, 6)) * (inside ? (sl < .5 ? .5 : 1) : 1);
        const ang = Math.atan2(y1 - y0, .08);
        q.setFromAxisAngle(v.set(0, 0, 1), ang); s.set(len, .013, .013);
        mm.compose(v.set(p.x, y, kind === 'in' ? p.z * .9 : p.z), q, s); D.streaks.setMatrixAt(i, mm);
      }
      D.streaks.instanceMatrix.needsUpdate = true; D.streaks.instanceColor.needsUpdate = true;
    }
    return busy || !rm;
  }

  /* ---------- poses ---------- */
  const poses = {
    side: { az: 76, el: 2, w: 14.2, h: 4.8, t: [6.5, -.15, 0], p: { az: 62, el: -4, w: 11.2, h: 7, t: [6.1, -.3, 0] } },
    inlet: { az: 62, el: 6, w: 5.6, h: 3.0, t: [3.7, -.45, 0], p: { az: 60, el: 8, w: 5.4, h: 4.6, t: [3.9, -.5, 0] } },
    burner: { az: 104, el: 8, w: 5.4, h: 2.6, t: [7.2, -.62, 0], p: { w: 5.4, h: 4.2, t: [7.2, -.6, 0] } },
    three: { az: 40, el: 24, w: 13.2, h: 6.2, t: [6.4, -.1, 0], p: { w: 11, h: 9, t: [6.2, -.2, 0] } }
  };
  D.poses = poses; window.__m12D = D; /* debug: tune poses live */
  function poseFor(name, st) {
    const b = poses[name] || poses.side; if (!tall() || !b.p) return b;
    /* tall safe rectangles: the model climbs (tilt), targets move with the tilt; phone is square-on so the tilt reads */
    D.tilt = tiltFor();
    const ph = portrait(), p = Object.assign({}, b.p, ph ? { az: name === 'burner' ? 98 : 84, el: 4 } : {}); const tt = W(p.t[0], p.t[1], p.t[2]); p.t = [tt[0], tt[1], tt[2]];
    if (name === 'side' && ph) Object.assign(p, { w: 12.6, h: 6.6 });
    return Object.assign({}, b, { p });
  }

  /* ---------- labels ---------- */
  function labels(st) {
    const m = modeOf(st), f = lowerOpen(st), out = [];
    const L = (id, text, x, y, z, prio, side, extra) => out.push(Object.assign({ id, text, at: W(x, y, z == null ? ZH : z), prio, side }, extra || {}));
    L('mode', 'Mode: ' + (MODE_NAME[m] || m), 6.3, .94, 0, 10, undefined, { hot: true, sub: 'Mach ' + st.mach.toFixed(1) });
    L('ramps', 'Ramps: shock waves do the first squeeze', 1.6, -.17, ZH, 6, 'left');
    const ft = D.flapTip || [4.4, -.9];
    L('flap', f < .5 ? 'Flap: air goes to the turbojet' : 'Flap: air goes past the turbojet', (ft[0] + HINGE[0]) / 2, (ft[1] + HINGE[1]) / 2, ZH, 8, 'below');
    L('isolator', 'Isolator: stops an “unstart”', 5.6, -1.05, ZH, 6, 'below');
    L('struts', 'Fuel struts', 6.4, -.82, ZH, 5);
    L('nozzle', 'The whole underside is the nozzle', 10.6, -.32, ZH, 6);
    L('turbojet', f > .9 ? 'Turbojet: cocooned' : 'Turbojet', 6.6, .2, ZH, 7);
    if (st.precooler) L('precooler', 'Precooler: chills the air', 5.15, .2, ZH, 8, 'left');
    L('lip', 'Cowl lip', XL, yL - .04, ZH, 4, 'below');
    const ch = P3.hyp.chain(st.mach, D1, D2);
    if (ch && ch.b1) L('shock', st.mach < MD - .15 ? 'Shocks miss the lip: air spills' : st.mach > MD + .15 ? 'Shocks swallowed' : 'Shock on lip: design point', 1.4, -1.4 * Math.tan(ch.b1) - .02, ZH, 5, 'below');
    else if (ch && ch.detached) L('shock', 'Bow shock stands off the nose', -.35, -.4, ZH, 5, 'left');
    if (m === 'ramjet' || m === 'scramjet' || (m === 'transition' && f > .4) || m === 'both') L('flame', m === 'scramjet' ? 'Supersonic burning: about 1 ms inside' : 'Flame: subsonic burning', m === 'scramjet' ? 8.1 : 7.4, -1.05, ZH, 7, 'below');
    if (m === 'transition' || m === 'both') L('pinch', 'Thrust pinch', 4.9, .9, ZH, 9, undefined, { hot: true });
    return out;
  }
  function describe(st) {
    const m = modeOf(st), Tt = H.Tt(st.mach);
    const words = { turbojet: 'The turbojet is doing the work', transition: 'Changeover: the flap is moving and both ducts flow', both: 'Both ducts flow', ramjet: 'Ramjet: the turbojet is shut away and the air burns slowed to below the speed of sound', scramjet: 'Scramjet: the air stays supersonic through the burner' };
    return `Mach ${st.mach.toFixed(1)}. ${words[m] || ''}. Air stopped at the inlet reaches ${Math.round(Tt - 273.15)} degrees Celsius.`;
  }

  /* ---------- 2D fallback: the natural section; shocks as lines; the flap rotates; gas coloured by temperature ---------- */
  function box2D(st, pose) { return pose === 'inlet' ? [1.2, -2, 5.4, 3] : pose === 'burner' ? [4.6, -2, 5.6, 2.8] : [-.6, -2.3, 13.4, 3.6]; }
  function draw2D(G, st, info) {
    const ns = 'http://www.w3.org/2000/svg', add = (tag, a, par) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); (par || G).appendChild(e); return e; };
    const px = 1 / info.k, path = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(3) + ',' + p[1].toFixed(3)).join('') + 'Z';
    const R = running(st), f = R.f, m = R.m;
    const band = (stations, pth, w) => { const xs = []; const x0 = stations[0][0], x1 = stations[stations.length - 1][0]; for (let i = 0; i <= 24; i++) xs.push(lerp(x0, x1, i / 24));
      for (let i = 0; i < 24; i++) { const a = xs[i], b = xs[i + 1], [ya, ha] = at(stations, a), [yb, hb] = at(stations, b); add('path', { d: path([[a, ya - ha], [b, yb - hb], [b, yb + hb], [a, ya + ha]]), fill: P3.css(P3.rampK(tempAt((a + b) / 2, pth, R, st))), opacity: (.75 * w).toFixed(2) }); } };
    band(INLET, 'inlet', 1); band(R_LOW, 'lower', Math.max(.15, f)); band(R_UP, 'upper', Math.max(.15, 1 - f)); band(R_NOZ, 'noz', 1);
    add('path', { d: path(BODY), fill: '#c9ced6', stroke: '#ff6a26', 'stroke-width': px });
    add('path', { d: path(SPLIT), fill: '#8a929c' });
    add('path', { d: path(COWL), fill: '#c9ced6', stroke: '#ff6a26', 'stroke-width': px });
    const a = lerp(A_LOW, A_UP, f); add('line', { x1: HINGE[0], y1: HINGE[1], x2: HINGE[0] + FLAP_L * Math.cos(a), y2: HINGE[1] + FLAP_L * Math.sin(a), stroke: '#ff6a26', 'stroke-width': 5 * px, 'stroke-linecap': 'round' });
    add('rect', { x: 5.55, y: -.58, width: 2.3, height: .84, rx: .1, fill: R.tjAlive ? '#5b6068' : '#2b2f36', stroke: '#9aa0a8', 'stroke-width': px });
    if (R.tjAlive) add('rect', { x: 6.8, y: -.45, width: .22, height: .58, fill: '#ff7a2e' });
    if (st.precooler) for (let i = 0; i < 8; i++) add('line', { x1: 5.03 + i * .04, y1: -.55, x2: 5.03 + i * .04, y2: .2, stroke: '#7fd4ff', 'stroke-width': 1.5 * px });
    const ch = P3.hyp.chain(st.mach, D1, D2);
    if (ch && ch.b1) { const L1 = (-yL + .3) / Math.sin(ch.b1); add('line', { x1: 0, y1: 0, x2: L1 * Math.cos(ch.b1), y2: -L1 * Math.sin(ch.b1), stroke: '#ffffffcc', 'stroke-width': 1.5 * px }); if (ch.b2) { const a2 = ch.b2 + D1, L2 = (yc - yL + .3) / Math.sin(a2); add('line', { x1: xc, y1: yc, x2: xc + L2 * Math.cos(a2), y2: yc - L2 * Math.sin(a2), stroke: '#ffffffcc', 'stroke-width': 1.5 * px }); } }
    if ((R.ram || R.scram) && f > .05) add('rect', { x: R.scram ? 7.0 : 6.5, y: R.scram ? -1.06 : -1.25, width: R.scram ? 1.9 : 2.2, height: R.scram ? .12 : .45, rx: .06, fill: '#fff1d6', opacity: .55 });
    const off = info.rm ? 0 : -(info.t * (1 + st.mach) % 1);
    add('path', { d: TOP.map((p, i) => (i ? 'L' : 'M') + p[0] + ',' + p[1]).join(''), fill: 'none', stroke: '#3f9cff', 'stroke-width': 2 * px, 'stroke-dasharray': '.25 .2', 'stroke-dashoffset': off.toFixed(3), opacity: .45 });
    void m;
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
