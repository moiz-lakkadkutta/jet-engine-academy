/* =====================================================================
   Scene A: the propulsor (hook, n2, n3, n11, n13)          spec §5.3
   One state object; everything on screen is a pure function of it,
   so scrubbing the bypass ratio is always consistent.
   state = { bpr, gearOpen, gearType:'star'|'planetary', Zs, Zr, pitch,
             flow, heat, ic, recup, cut, showScale, swirl, sweep, trace,
             rpmScale, labels }
   ===================================================================== */
(function () {
  const P = window.PHYS, C = P.C;
  const clamp = P.clamp, lerp = P.lerp, ss = P.smoothstep;
  const TAU = Math.PI * 2;
  const NACELLE_GLASS0 = 20.5, NACELLE_GLASS1 = 24, NACELLE_GONE = 26.5;
  /* derived geometry from bpr (pure) */
  function geo(st) {
    const p = P.propulsor(st.bpr), D = p.D, R = D / 2;
    const k = clamp((st.bpr - 5) / 15, 0, 1);
    const Ln = D * lerp(1.9, 1.1, k);
    const xl = -lerp(.5, .3, k) * D;
    const glass = ss(NACELLE_GLASS0, NACELLE_GLASS1, st.bpr), gone = ss(NACELLE_GLASS1, NACELLE_GONE, st.bpr);
    const gear = ss(11.6, 12.6, st.bpr);
    const lptN = lerp(7, 3, gear);
    const core = st.bpr >= 28 ? lerp(1, .85, ss(28, 32, st.bpr)) : 1;
    const u1 = clamp((st.bpr - 11) / 2, 0, 1), u2 = clamp((st.bpr - 26) / 2.2, 0, 1);
    const setT = clamp(1 - 2 * u1, 0, 1), setG = clamp(2 * u1 - 1, 0, 1) * clamp(1 - 2 * u2, 0, 1), setO = clamp(2 * u2 - 1, 0, 1);
    return { p, D, R, Ln, xl, xe: xl + Ln, glass, gone, gear, lptN, core, setT, setG, setO, open: st.bpr >= 28 };
  }

  /* ---------- geometry helpers ---------- */
  /* revolve a profile [[x, r], ...] around +x; phi from phi0 over phiLen. Supports in-place update. */
  function revolve(T3, prof, segs, phi0, phiLen, geo0) {
    const n = prof.length, cols = segs + 1;
    const g = geo0 || new T3.BufferGeometry();
    let pos = g.getAttribute && g.getAttribute('position');
    if (!pos || pos.count !== n * cols) {
      pos = new T3.BufferAttribute(new Float32Array(n * cols * 3), 3);
      const idx = [];
      for (let i = 0; i < segs; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = (i + 1) * n + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      g.setIndex(idx); g.setAttribute('position', pos);
    }
    const A = pos.array;
    for (let i = 0; i <= segs; i++) { const ph = phi0 + phiLen * i / segs, c = Math.cos(ph), s = Math.sin(ph); for (let j = 0; j < n; j++) { const o = (i * n + j) * 3; A[o] = prof[j][0]; A[o + 1] = prof[j][1] * c; A[o + 2] = prof[j][1] * s; } }
    pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    return g;
  }
  /* a flat cap of the profile loop at angle phi (the painted cut face) */
  function capGeo(T3, prof, phi, geo0) {
    const shape = new T3.Shape(prof.map(p => new T3.Vector2(p[0], p[1])));
    const sg = new T3.ShapeGeometry(shape);
    const a = sg.attributes.position.array, c = Math.cos(phi), s = Math.sin(phi);
    for (let i = 0; i < a.length; i += 3) { const x = a[i], r = a[i + 1]; a[i] = x; a[i + 1] = r * c; a[i + 2] = r * s; }
    sg.computeVertexNormals();
    if (geo0) { geo0.dispose(); }
    return sg;
  }
  /* lofted blade, radial = +y (hub..tip in unit radius), axial = +x, tangential = +z */
  function bladeGeo(T3, o) {
    const ns = o.ns, np = o.np, pts = [], cols = [], idx = [];
    const ring = np * 2;
    for (let i = 0; i < ns; i++) {
      const t = i / (ns - 1), r = lerp(o.hub, 1, t);
      const c = o.chord(t), tw = o.twist(t) * Math.PI / 180, sw = o.sweep ? o.sweep(t) : 0, ln = o.lean ? o.lean(t) : 0, th = o.thick(t);
      const ca = Math.sin(tw), cz = Math.cos(tw); /* chord direction: axial share sin(angle from rotation plane) */
      for (let k = 0; k < ring; k++) {
        const up = k < np; const u = up ? k / (np - 1) : 1 - (k - np) / (np - 1);
        const half = th * c * 5 * (.2969 * Math.sqrt(u) - .126 * u - .3516 * u * u + .2843 * u * u * u - .1036 * u ** 4) * (up ? 1 : -1);
        const cc = (u - .5) * c; // along chord
        const x = cc * ca - half * cz + sw, z = -cc * cz - half * ca + ln;
        pts.push(x, r, z);
        const le = u < .1 ? 1 : 0;
        const base = o.color(t, le); cols.push(base[0], base[1], base[2]);
      }
    }
    for (let i = 0; i < ns - 1; i++) for (let k = 0; k < ring; k++) { const a = i * ring + k, b = i * ring + (k + 1) % ring, c2 = a + ring, d = b + ring; idx.push(a, c2, b, b, c2, d); }
    /* tip cap */
    const t0 = (ns - 1) * ring; for (let k = 1; k < np - 1; k++) idx.push(t0 + k, t0 + ring - 1 - k, t0 + k + 1);
    const g = new T3.BufferGeometry();
    g.setAttribute('position', new T3.Float32BufferAttribute(pts, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  /* spur gear outline: tooth centred at angle 0; internal = teeth point inward */
  function gearShape(T3, Z, rp, m, internal, outerR) {
    const ra = internal ? rp - m : rp + m, rf = internal ? rp + 1.25 * m : rp - 1.25 * m;
    const pts = [], pitch = TAU / Z;
    for (let i = 0; i < Z; i++) {
      const a0 = i * pitch;
      const tip = .17 * pitch, root = .3 * pitch;
      [[-pitch / 2, rf], [-root, rf], [-tip, ra], [tip, ra], [root, rf]].forEach(([da, r]) => pts.push(new T3.Vector2(Math.cos(a0 + da) * r, Math.sin(a0 + da) * r)));
    }
    if (!internal) return new T3.Shape(pts);
    const s = new T3.Shape(); s.absarc(0, 0, outerR, 0, TAU, false);
    const hole = new T3.Path(pts.reverse()); s.holes.push(hole);
    return s;
  }

  /* ---------- build ---------- */
  const A = { built: false };
  function build(ctx, st) {
    const T3 = ctx.T3, M = ctx.mats, tk = ctx.tk, hi = ctx.tier === 'high';
    const root = new T3.Group(); root.name = 'sceneA';
    A.T3 = T3; A.root = root; A.ctx = ctx;
    /* materials (own copies where opacity animates) */
    const mat = {
      nac: M.std(0xc6cbd2, .55, .32, { side: T3.DoubleSide }),
      nacIn: M.std(0x7b8089, .6, .45, { side: T3.BackSide }),
      cut: M.std(0x4f8fd6, .05, .55, { emissive: 0x0e3a78, emissiveIntensity: .6, side: T3.DoubleSide }),
      cutHot: M.std(0xff7a3d, .05, .6, { emissive: 0x7a2400, emissiveIntensity: .55, side: T3.DoubleSide }),
      core: M.std(0xaeb3ba, .8, .3, { side: T3.DoubleSide }),
      coreIn: M.std(0x5b6068, .7, .5, { side: T3.DoubleSide }),
      drum: M.std(0x8a8f98, .85, .32),
      bladeT: M.std(0xffffff, .85, .3, { vertexColors: true, side: T3.DoubleSide }),
      bladeC: M.std(0xffffff, .55, .42, { vertexColors: true, side: T3.DoubleSide }),
      comp: M.std(0xa7adb6, .85, .3, { side: T3.DoubleSide }),
      turb: M.std(0xc9b79c, .8, .34, { side: T3.DoubleSide, emissive: 0x6a2200, emissiveIntensity: .35 }),
      gear: M.std(0xc9ccd2, .9, .26), gearRing: M.std(0x9aa0a8, .9, .3),
      gearHot: M.std(0xff4f00, .3, .4, { emissive: 0xff4f00, emissiveIntensity: 0, transparent: true, opacity: 0, depthWrite: false }),
      spin: M.std(0xffffff, .7, .3, { vertexColors: true }),
      ogv: M.std(0x9aa0a8, .8, .35, { side: T3.DoubleSide }),
      vane: M.std(0x6b737d, .55, .4, { side: T3.DoubleSide }),
      rotorO: M.std(0xffffff, .5, .3, { vertexColors: true, side: T3.DoubleSide }),
      wing: M.std(0xc9ced6, .25, .45, { side: T3.DoubleSide }),
      pylon: M.std(0xb7bcc4, .45, .38, { side: T3.DoubleSide }),
      swirl: new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, toneMapped: false }),
      comb: new T3.MeshBasicMaterial({ color: 0xff7a2e, toneMapped: false }),
      streak: new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false }),
      wake: new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .5, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, toneMapped: false }),
      hx: M.std(0x2f7fd8, .5, .35, { transparent: true, opacity: 0, emissive: 0x0b3c80, emissiveIntensity: .5 }),
      hxFin: M.std(0x8cc2ff, .4, .4, { transparent: true, opacity: 0, side: T3.DoubleSide, emissive: 0x1d5fb0, emissiveIntensity: .35 }),
      rec: M.std(0xff8a3d, .5, .38, { transparent: true, opacity: 0, emissive: 0x8a2a00, emissiveIntensity: .7 }),
      pipe: M.std(0xa39a8f, .7, .36, { transparent: true, opacity: 0 }),
      bead: new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false }),
      floor: new T3.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: .07 }),
      ground: new T3.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0 }),
      person: new T3.MeshBasicMaterial({ color: 0xaeb4bd, transparent: true, opacity: 0, side: T3.DoubleSide }),
      personEdge: new T3.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0 }),
      trace: new T3.LineBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: 0 })
    };
    A.mat = mat;
    /* --- fan rotor: three instanced blade sets --- */
    const rotor = new T3.Group(); rotor.name = 'rotor';
    const fanG = new T3.Group(); fanG.add(rotor); root.add(fanG); A.fanG = fanG; A.rotor = rotor;
    const ns = hi ? 12 : 8, np = hi ? 12 : 8;
    const ti = (t, le) => le ? [.9, .9, .92] : [.62, .64, .68];
    const cf = (t, le) => le ? [.92, .93, .95] : [.52, .55, .6]; /* composite blades with a titanium leading edge */
    const gT = bladeGeo(T3, { ns, np, hub: .3, chord: t => lerp(.32, .42, t) / .945, twist: t => lerp(55, 22, t), thick: t => lerp(.1, .045, t), sweep: t => .04 * t * t, color: ti });
    const gG = bladeGeo(T3, { ns, np, hub: .3, chord: t => lerp(.34, .5, t) / .945, twist: t => lerp(50, 20, t), thick: t => lerp(.1, .04, t), sweep: t => .1 * t * t, lean: t => -.04 * t * t, color: cf });
    /* open fan (§ polish): long, slim scimitar blades. Chord 0.16 R at the root to 0.08 R at the tip, about 35° of tip sweep
       (the blade curves against the rotation), twist 55° to 20°, 4% thick. Pale composite with a bright titanium leading edge
       and a dark tip band so each blade reads on its own against the graphite vanes behind. */
    const ofc = (t, le) => le ? [.96, .97, 1] : t > .9 ? [.32, .35, .4] : [.8, .83, .87];
    const nsO = hi ? 20 : 14;
    const chordO = t => lerp(.17, .085, Math.pow(t, .9)) * (1 + .25 * Math.sin(Math.PI * Math.min(1, t * 1.6)) * (1 - t));
    const gO = bladeGeo(T3, { ns: nsO, np, hub: .28, chord: chordO, twist: t => lerp(55, 20, t), thick: t => lerp(.06, .035, t), sweep: t => .07 * t * t, lean: t => -.36 * Math.pow(t, 2.1), color: ofc });
    /* straight (unswept) open-fan blades, for n3's "Sweep the blades" comparison */
    const gS = bladeGeo(T3, { ns: nsO, np, hub: .28, chord: chordO, twist: t => lerp(55, 20, t), thick: t => lerp(.06, .035, t), color: ofc });
    A.sets = {
      T: new T3.InstancedMesh(gT, mat.bladeT, 18), G: new T3.InstancedMesh(gG, mat.bladeC, 16), O: new T3.InstancedMesh(gO, mat.rotorO, 16), S: new T3.InstancedMesh(gS, mat.rotorO, 16)
    };
    for (const k in A.sets) { A.sets[k].frustumCulled = false; rotor.add(A.sets[k]); }
    /* spinner with a spiral stripe so slow rotation is visible */
    {
      const prof = []; for (let i = 0; i <= 16; i++) { const t = i / 16; prof.push([-.45 + .45 * t, Math.pow(Math.sin(t * Math.PI / 2), 1.5)]); }
      const g = revolve(T3, prof, 48, 0, TAU);
      const pa = g.attributes.position.array, col = [];
      for (let i = 0; i < pa.length; i += 3) { const x = pa[i], ang = Math.atan2(pa[i + 2], pa[i + 1]); const sp = Math.sin(ang * 2 + x * 9) > .55; col.push(...(sp ? [.95, .5, .2] : [.78, .79, .82])); }
      g.setAttribute('color', new T3.Float32BufferAttribute(col, 3));
      A.spinner = new T3.Mesh(g, mat.spin); rotor.add(A.spinner);
    }
    /* fan hub disc */
    A.hub = new T3.Mesh(revolve(T3, [[-.02, 0], [-.02, 1], [.2, 1], [.2, .3]], 40, 0, TAU), mat.drum); rotor.add(A.hub);
    /* --- outlet guide vanes (ducted) and open-fan vanes --- */
    {
      const g = new T3.BoxGeometry(.18, 1, .012); g.translate(0, .5, 0);
      A.ogv = new T3.InstancedMesh(g, mat.ogv, 40); root.add(A.ogv);
      const gv = bladeGeo(T3, { ns: hi ? 10 : 7, np: hi ? 8 : 6, hub: .36, chord: t => lerp(.2, .13, t), twist: t => lerp(72, 66, t), thick: t => .07, sweep: t => .1 * t, lean: t => .05 * t, color: (t, le) => le ? [.62, .66, .72] : [.36, .39, .43] });
      A.vanes = new T3.InstancedMesh(gv, mat.vane, 10); root.add(A.vanes);
    }
    /* --- nacelle (in-place revolve) with painted cut faces --- */
    A.nacG = new T3.Group(); root.add(A.nacG);
    A.nacOuter = new T3.Mesh(new T3.BufferGeometry(), mat.nac); A.nacG.add(A.nacOuter);
    /* glass casing: a fresnel shell (clear face-on, bright at grazing angles) instead of a flat grey slab */
    mat.fres = new T3.ShaderMaterial({ uniforms: { uK: { value: 0 } }, transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.AdditiveBlending,
      vertexShader: 'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform float uK;varying vec3 vN;varying vec3 vV;void main(){float f=1.0-abs(dot(normalize(vN),normalize(vV)));float a=mix(0.035,0.55,pow(f,2.6));gl_FragColor=vec4(vec3(0.62,0.78,1.0)*a*uK,1.0);}' });
    A.nacFres = new T3.Mesh(A.nacOuter.geometry, mat.fres); A.nacFres.visible = false; A.nacFres.renderOrder = 2; A.nacG.add(A.nacFres);
    A.nacCut1 = new T3.Mesh(new T3.BufferGeometry(), mat.cut); A.nacCut2 = new T3.Mesh(new T3.BufferGeometry(), mat.cut); A.nacG.add(A.nacCut1, A.nacCut2);
    /* open fan: a slender cowl from the rotor hub back over the compact core */
    mat.cowl = M.std(0xd9d6cf, .35, .38, { side: T3.DoubleSide, transparent: true, opacity: 0 });
    A.cowl = new T3.Mesh(new T3.BufferGeometry(), mat.cowl); A.cowl.visible = false; root.add(A.cowl);
    /* open fan only: a swept pylon up to a cut-away wing section, so the fan reads as "a big propeller on an aircraft" */
    {
      const af = []; const NA = 18; /* airfoil, chord 1, thickness 12% */
      for (let i = 0; i <= NA; i++) { const u = 1 - i / NA; af.push([u, .6 * (.2969 * Math.sqrt(u) - .126 * u - .3516 * u * u + .2843 * u ** 3 - .1036 * u ** 4)]); }
      for (let i = 1; i < NA; i++) { const u = i / NA; af.push([u, -.35 * (.2969 * Math.sqrt(u) - .126 * u - .3516 * u * u + .2843 * u ** 3 - .1036 * u ** 4)]); }
      const sh = new T3.Shape(af.map(p => new T3.Vector2(p[0], p[1])));
      const wg = new T3.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 4 }); wg.translate(0, 0, -.5);
      A.wing = new T3.Mesh(wg, mat.wing);
      const cg = new T3.ShapeGeometry(sh); A.wingCut1 = new T3.Mesh(cg, mat.cut); A.wingCut2 = new T3.Mesh(cg, mat.cut);
      const pg = new T3.ExtrudeGeometry(new T3.Shape([[0, 0], [1, 0], [1.25, 1], [.42, 1]].map(p => new T3.Vector2(p[0], p[1]))), { depth: .05, bevelEnabled: false }); pg.translate(0, 0, -.025);
      A.pylon = new T3.Mesh(pg, mat.pylon);
      A.wingG = new T3.Group(); A.wingG.add(A.wing, A.wingCut1, A.wingCut2, A.pylon); A.wingG.visible = false; root.add(A.wingG);
    }
    /* swirl ribbons (n3): helical behind the rotor (orange, still spinning), straight after the vanes (blue) */
    {
      const NR = hi ? 10 : 8, NS = 90; A.swirlN = NR; A.swirlNS = NS;
      const g = new T3.BufferGeometry();
      g.setAttribute('position', new T3.BufferAttribute(new Float32Array(NR * NS * 2 * 3), 3));
      g.setAttribute('color', new T3.BufferAttribute(new Float32Array(NR * NS * 2 * 3), 3));
      const idx = []; for (let r = 0; r < NR; r++) for (let i = 0; i < NS - 1; i++) { const a = (r * NS + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      g.setIndex(idx);
      A.swirl = new T3.Mesh(g, mat.swirl); A.swirl.frustumCulled = false; A.swirl.visible = false; root.add(A.swirl);
      A.swirlT = 0;
    }
    /* --- core: casing, drum, rows --- */
    A.coreG = new T3.Group(); root.add(A.coreG);
    const cprof = [[.42, .29], [.62, .37], [1.0, .41], [1.6, .42], [2.3, .42], [2.9, .39], [3.4, .3], [3.4, .27], [2.9, .345], [2.3, .37], [1.9, .36], [1.6, .27], [1.0, .30], [.62, .32], [.44, .285]];
    A.cprof = cprof;
    const phi0 = Math.PI / 2, phiL = Math.PI * 1.5;
    A.coreCase = new T3.Mesh(revolve(T3, cprof, 72, phi0, phiL), mat.core); A.coreG.add(A.coreCase);
    A.coreCut1 = new T3.Mesh(capGeo(T3, cprof, phi0), mat.cutHot); A.coreCut2 = new T3.Mesh(capGeo(T3, cprof, phi0 + phiL), mat.cutHot); A.coreG.add(A.coreCut1, A.coreCut2);
    A.drum = new T3.Mesh(revolve(T3, [[.2, .1], [.45, .16], [.62, .2], [1.0, .19], [1.6, .17], [1.75, .14], [2.2, .14], [2.35, .19], [2.6, .2], [3.0, .2], [3.05, .18], [3.95, .02]], 48, 0, TAU), mat.drum); A.coreG.add(A.drum);
    /* combustor annulus (emissive, ramp colour) + flame light */
    A.comb = new T3.Mesh(revolve(T3, [[1.72, .2], [1.8, .31], [2.12, .33], [2.22, .28], [2.12, .22], [1.86, .19]], 48, 0, TAU), mat.comb); A.coreG.add(A.comb);
    if (hi) { A.combLight = new T3.PointLight(0xff7a2e, 2.4, 2.6, 2); A.combLight.position.set(1.95, .25, .2); A.coreG.add(A.combLight); }
    /* core blade rows: one instanced mesh for compressors, one for turbines */
    const cb = bladeGeo(T3, { ns: 3, np: hi ? 5 : 4, hub: 0, chord: () => 1, twist: t => lerp(45, 30, t), thick: () => .09, color: () => [1, 1, 1] });
    A.rowsC = []; A.rowsT = [];
    const row = (arr, x, rh, rt, n, c) => arr.push({ x, rh, rt, n: Math.max(12, Math.round(n * (hi ? 1 : .6))), c });
    [[.66, .2, .33, 36], [.78, .2, .325, 38], [.9, .2, .32, 40]].forEach(r => row(A.rowsC, r[0], r[1], r[2], r[3], .07));
    for (let i = 0; i < 9; i++) { const t = i / 8; row(A.rowsC, 1.02 + i * .075, lerp(.19, .17, t), lerp(.3, .2, t), lerp(44, 64, t), lerp(.06, .035, t)); }
    row(A.rowsT, 2.28, .19, .29, 56, .05); row(A.rowsT, 2.4, .19, .3, 60, .05);
    for (let i = 0; i < 7; i++) row(A.rowsT, 2.55 + i * .11, .2, lerp(.31, .36, i / 6), 64, .055);
    const nC = A.rowsC.reduce((a, r) => a + r.n, 0), nT = A.rowsT.reduce((a, r) => a + r.n, 0);
    A.cBlades = new T3.InstancedMesh(cb, mat.comp, nC); A.tBlades = new T3.InstancedMesh(cb, mat.turb, nT);
    A.coreRot = new T3.Group(); A.coreRot.add(A.cBlades, A.tBlades); A.coreG.add(A.coreRot);
    /* --- gearbox (rebuilt when teeth change) --- */
    A.gearG = new T3.Group(); A.gearG.position.x = .35; root.add(A.gearG);
    A.gearHalo = new T3.Mesh(new T3.TorusGeometry(.25, .012, 8, 64), mat.gearHot); A.gearHalo.rotation.y = Math.PI / 2; A.gearG.add(A.gearHalo);
    buildGears(st.Zs || 32, st.Zr || 98);
    /* --- streaks: bypass/fan stream + core + free stream --- */
    const N = Math.round((hi ? 600 : ctx.tier === 'medium' ? 420 : 220));
    const sg = new T3.BoxGeometry(1, 1, 1);
    { const pa = sg.attributes.position.array, col = []; for (let i = 0; i < pa.length; i += 3) { const k = pa[i] + .5; const a = Math.pow(k, 1.6); col.push(a, a, a); } sg.setAttribute('color', new T3.Float32BufferAttribute(col, 3)); mat.streak.vertexColors = true; }
    A.streaks = new T3.InstancedMesh(sg, mat.streak, N); A.streaks.frustumCulled = false; root.add(A.streaks);
    A.streaks.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(N * 3), 3);
    A.sp = [];
    const rnd = P.mulberry32(7);
    for (let i = 0; i < N; i++) {
      const kind = i < N * .15 ? 'core' : i < N * .25 ? 'free' : 'fan';
      /* free-stream streaks only on the far side of the model, so none crosses in front of it */
      const ph = kind === 'free' ? Math.PI * (1.08 + .84 * rnd()) : rnd() * TAU;
      A.sp.push({ kind, u: rnd(), ph, x: -2.5 + rnd() * 9.5, sw: 0 });
    }
    /* --- wake "waste" glow --- */
    {
      const g = new T3.CylinderGeometry(1, 1, 1, 48, 12, true); g.rotateZ(-Math.PI / 2); g.translate(.5, 0, 0);
      const pa = g.attributes.position.array, col = [];
      for (let i = 0; i < pa.length; i += 3) { const x = pa[i]; const a = Math.pow(1 - x, 1.6) * Math.min(1, x * 8); col.push(.35 * a, .62 * a, 1 * a); }
      g.setAttribute('color', new T3.Float32BufferAttribute(col, 3));
      A.wake = new T3.Mesh(g, mat.wake); root.add(A.wake);
    }
    /* --- intercooler ring (n11) --- */
    A.icG = new T3.Group(); A.icG.position.x = 1.0; A.coreG.add(A.icG);
    {
      const blk = new T3.BoxGeometry(.22, .16, .2); blk.translate(0, .54, 0);
      A.icBlocks = new T3.InstancedMesh(blk, mat.hx, 16);
      const fin = new T3.BoxGeometry(.22, .17, .006); fin.translate(0, .54, 0);
      A.icFins = new T3.InstancedMesh(fin, mat.hxFin, 16 * 12);
      const m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler();
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; e.set(a, 0, 0); q.setFromEuler(e); m.compose(new T3.Vector3(), q, new T3.Vector3(1, 1, 1)); A.icBlocks.setMatrixAt(i, m);
        for (let j = 0; j < 12; j++) { const z = (j / 11 - .5) * .19; const m2 = new T3.Matrix4().makeRotationX(a).multiply(new T3.Matrix4().makeTranslation(0, 0, z)); A.icFins.setMatrixAt(i * 12 + j, m2); } }
      A.icG.add(A.icBlocks, A.icFins);
      /* pipes: from the booster exit up into the ring and back into the HPC */
      const pipes = [];
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; const c = (x, r) => new T3.Vector3(x, Math.cos(a) * r, Math.sin(a) * r);
        pipes.push(new T3.TubeGeometry(new T3.CatmullRomCurve3([c(-.12, .3), c(-.1, .44), c(-.02, .5)]), 12, .018, 6));
        pipes.push(new T3.TubeGeometry(new T3.CatmullRomCurve3([c(.02, .5), c(.1, .44), c(.14, .29)]), 12, .018, 6)); }
      A.icPipes = new T3.Mesh(mergeGeos(T3, pipes), mat.pipe); A.icG.add(A.icPipes);
    }
    /* --- recuperator bank (n11) --- */
    A.recG = new T3.Group(); A.coreG.add(A.recG);
    {
      const cyl = new T3.CylinderGeometry(.012, .012, .5, 6); cyl.rotateZ(Math.PI / 2); cyl.translate(3.25, 0, 0);
      A.recTubes = new T3.InstancedMesh(cyl, mat.rec, 24 * 8);
      const m = new T3.Matrix4();
      for (let i = 0; i < 24; i++) for (let j = 0; j < 8; j++) { const a = i / 24 * TAU + (j % 2) * .06, r = .24 + j * .012; m.makeTranslation(0, Math.cos(a) * r, Math.sin(a) * r); A.recTubes.setMatrixAt(i * 8 + j, m); }
      A.recG.add(A.recTubes);
      const pipes = []; A.recCurves = [];
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; const c = (x, r) => new T3.Vector3(x, Math.cos(a) * r, Math.sin(a) * r);
        const out = new T3.CatmullRomCurve3([c(1.68, .3), c(1.8, .47), c(2.6, .47), c(3.15, .44), c(3.25, .33)]);
        const back = new T3.CatmullRomCurve3([c(3.35, .33), c(3.45, .5), c(2.6, .52), c(1.9, .5), c(1.78, .33)]);
        A.recCurves.push(out, back);
        pipes.push(new T3.TubeGeometry(out, 32, .022, 6), new T3.TubeGeometry(back, 32, .022, 6)); }
      A.recPipes = new T3.Mesh(mergeGeos(T3, pipes), mat.pipe); A.recG.add(A.recPipes);
      const bg = new T3.SphereGeometry(.022, 8, 6);
      A.beads = new T3.InstancedMesh(bg, mat.bead, 96); A.beads.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(96 * 3), 3); A.beads.frustumCulled = false; A.coreG.add(A.beads);
      A.icCurves = [];
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; const c = (x, r) => new T3.Vector3(x, Math.cos(a) * r, Math.sin(a) * r); A.icCurves.push(new T3.CatmullRomCurve3([c(.88, .3), c(.9, .44), c(.98, .5), c(1.02, .5), c(1.1, .44), c(1.14, .29)])); }
    }
    /* --- floor grid and the person --- */
    {
      const pts = []; for (let i = -6; i <= 12; i++) pts.push(i, 0, -6, i, 0, 6); for (let j = -6; j <= 6; j++) pts.push(-6, 0, j, 12, 0, j);
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
      A.floor = new T3.LineSegments(g, mat.floor); root.add(A.floor);
      const s = new T3.Shape(); /* 1.75 m person, flat card */
      const body = [[-.2, 0], [-.12, 0], [-.1, .8], [-.06, .8], [-.05, 0], [.05, 0], [.06, .8], [.1, .8], [.12, 0], [.2, 0], [.2, .02], [.19, .86], [.24, 1.42], [.21, 1.46], [.15, 1.45], [.14, 1.5], [.08, 1.5], [.07, 1.5], [-.07, 1.5], [-.14, 1.5], [-.15, 1.45], [-.21, 1.46], [-.24, 1.42], [-.19, .86], [-.2, .02]];
      body.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]));
      const hd = new T3.Shape(); hd.absarc(0, 1.63, .11, 0, TAU);
      const pg = new T3.ShapeGeometry([s, hd]);
      A.person = new T3.Group(); A.person.add(new T3.Mesh(pg, mat.person));
      A.person.add(new T3.LineSegments(new T3.EdgesGeometry(pg), mat.personEdge));
      const tk = new T3.BufferGeometry(); tk.setAttribute('position', new T3.Float32BufferAttribute([.34, 0, 0, .34, 1.75, 0, .28, 1.75, 0, .4, 1.75, 0, .28, 0, 0, .4, 0, 0], 3));
      A.person.add(new T3.LineSegments(tk, mat.personEdge));
      A.person.rotation.y = -Math.PI / 2 + .9; root.add(A.person);
      const gl = new T3.BufferGeometry(); gl.setAttribute('position', new T3.Float32BufferAttribute([-6, 0, 0, 12, 0, 0], 3));
      A.ground = new T3.LineSegments(gl, mat.ground); root.add(A.ground);
    }
    /* --- tip helix trace (n3) --- */
    { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(new Float32Array(300 * 3), 3)); A.trace = new T3.Line(g, mat.trace); A.trace.frustumCulled = false; root.add(A.trace); }
    /* framing helper for selfTest: an invisible box that follows the engine size */
    A.frame = new T3.Mesh(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ visible: false })); root.add(A.frame); root.userData.frame = A.frame;
    /* the points that must be in view, tighter than the box for oblique poses (stage fit: 'frame') */
    root.userData.framePts = pose => {
      const g = A.g, st = A.st; if (!g) return null; const R = g.R, pts = [];
      const ring = (x, r, n) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; pts.push([x, Math.cos(a) * r, Math.sin(a) * r]); } };
      if (pose === 'core') { ring(.05, R * .92, 12); ring(1.0, st && st.ic > .01 ? .64 : .45, 8); ring(3.5, st && st.recup > .01 ? .55 : .36, 8); pts.push([4.1, 0, 0]); return pts; }
      if (g.open) {
        pts.push([-.45 * R * .62, 0, 0]); ring(0, R, 16); ring(A.cowlEnd || 2.3 * R, .35 * R, 6);
        if (A.wingG.visible) { const wx = .75 * R + .5, wy = R * 1.12, wc = 2.6 * R, sp = 1.2 * R; [[wx, wy + .1 * wc, sp], [wx, wy + .1 * wc, -sp], [wx + wc, wy - .05 * wc, sp], [wx + wc, wy - .05 * wc, -sp]].forEach(p => pts.push(p)); }
      } else { ring(g.xl, 1.22 * R, 16); ring(g.xe, R, 12); pts.push([4.0, 0, 0]); }
      if (st && st.showScale && A.personAt) { const p = A.personAt; pts.push([p[0], p[1], p[2]], [p[0], p[1] + 1.9, p[2]]); }
      return pts;
    };
    A.rotAng = 0; A.coreAng = 0; A.sunAng = 0; A.carAng = 0; A.t = 0; A.lastBpr = null; A.lastTeeth = '';
    A.built = true;
    return root;
  }
  function mergeGeos(T3, list) {
    let n = 0, ni = 0; list.forEach(g => { n += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = []; let o = 0;
    list.forEach(g => { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.index) for (const i of g.index.array) idx.push(i + o); o += g.attributes.position.count; g.dispose(); });
    const out = new T3.BufferGeometry(); out.setAttribute('position', new T3.BufferAttribute(pos, 3)); out.setAttribute('normal', new T3.BufferAttribute(nor, 3)); out.setIndex(idx); return out;
  }
  function buildGears(Zs, Zr) {
    const T3 = A.T3, mat = A.mat;
    if (A.gears) { A.gears.forEach(m => { A.gearG.remove(m); m.geometry.dispose(); }); }
    const Zp = Math.round((Zr - Zs) / 2), Rr = .2, m = 2 * Rr / Zr, rs = m * Zs / 2, rp = m * Zp / 2;
    const ex = { depth: .1, bevelEnabled: false, curveSegments: 4 };
    const mk = (shape, material) => { const g = new T3.ExtrudeGeometry(shape, ex); g.translate(0, 0, -.05); g.rotateY(Math.PI / 2); return new T3.Mesh(g, material); };
    A.sun = mk(gearShape(T3, Zs, rs, m, false), mat.sun || (mat.sun = A.ctx.mats.std(0xe0a46a, .85, .3)));
    A.ring = new T3.Mesh(new T3.ExtrudeGeometry(gearShape(T3, Zr, Rr, m, true, Rr + .035), { depth: .1, bevelEnabled: false, curveSegments: 72 }).translate(0, 0, -.05).rotateY(Math.PI / 2), mat.gearRing);
    A.planets = []; for (let i = 0; i < 5; i++) { const pl = mk(gearShape(T3, Zp, rp, m, false), mat.gear); A.planets.push(pl); }
    const cs = new T3.Shape(); cs.absarc(0, 0, rs + 2 * rp - .006, 0, TAU); const hole = new T3.Path(); hole.absarc(0, 0, rs * .55, 0, TAU, true); cs.holes.push(hole);
    const cg = new T3.ExtrudeGeometry(cs, { depth: .015, bevelEnabled: false, curveSegments: 24 }); cg.rotateY(Math.PI / 2); cg.translate(.06, 0, 0);
    A.carrier = new T3.Mesh(cg, A.mat.drum);
    A.gears = [A.sun, A.ring, A.carrier].concat(A.planets);
    A.gears.forEach(g => A.gearG.add(g));
    A.gearDims = { Zs, Zr, Zp, rs, rp, Rr };
  }

  /* ---------- apply state ---------- */
  const tmpM = () => new A.T3.Matrix4();
  function placeBlades(st, g) {
    const T3 = A.T3, m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(), v = new T3.Vector3(), s = new T3.Vector3();
    const R = g.R;
    const put = (mesh, n, k, extra) => {
      mesh.visible = k > .001;
      if (!mesh.visible) return;
      /* sets never overlap: the outgoing set thins to nothing before the incoming one grows (see geo) */
      const kc = Math.pow(k, .7), kl = lerp(.82, 1, k);
      mesh.count = n;
      for (let i = 0; i < n; i++) { e.set(i / n * TAU, extra || 0, 0, 'XYZ'); q.setFromEuler(e); s.set(R * kc, R * kl, R * kc); m.compose(v.set(0, 0, 0), q, s); mesh.setMatrixAt(i, m); }
      mesh.instanceMatrix.needsUpdate = true;
    };
    const straight = st.sweep === false, nb = clamp(Math.round(st.blades || 12), 6, 16);
    put(A.sets.T, 18, g.setT); put(A.sets.G, 16, g.setG); put(A.sets.O, nb, straight ? 0 : g.setO, (st.pitch || 0) * Math.PI / 180); put(A.sets.S, nb, straight ? g.setO : 0, (st.pitch || 0) * Math.PI / 180);
    /* spinner: a slim pointed cone on the open fan, the familiar round nose on a ducted fan */
    if (g.open) A.spinner.scale.set(R * .62, R * .29, R * .29); else A.spinner.scale.set(Math.max(1, R * .9), R * .3, R * .3);
    A.hub.scale.set(1, R * (g.open ? .29 : .3), R * (g.open ? .29 : .3));
  }
  function nacelleProfile(g) {
    const R = g.R, xl = g.xl, xe = g.xe, L = g.Ln, rhi = 1.13 * R, rmax = 1.22 * R, th = lerp(.09, .05, clamp((g.p.bpr - 5) / 15, 0, 1));
    const re = .9 * R;
    const pr = [];
    /* outer surface from exit forward to the lip, then the lip round, then the inner surface back to the exit */
    const No = 14; for (let i = 0; i <= No; i++) { const t = i / No; const x = lerp(xe, xl + .04 * R, t); const k2 = Math.sin(Math.min(1, t * 1.15) * Math.PI / 2); pr.push([x, lerp(re + th * R * .4, rmax, Math.pow(k2, .7)) - (t > .85 ? (t - .85) / .15 * (rmax - rhi - .02 * R) * .5 : 0)]); }
    for (let i = 1; i <= 6; i++) { const a = Math.PI / 2 + i / 6 * Math.PI; pr.push([xl + .04 * R + Math.cos(a) * .045 * R, rhi + .01 * R + Math.sin(a) * .045 * R * (1 + th)]); }
    const inner = [[xl + .06 * R, rhi - .03 * R], [xl * .55, 1.045 * R], [xl * .15, 1.012 * R], [.05 * R, 1.008 * R], [.3 * L, 1.0 * R], [.55 * L + xl * .2, .98 * R], [xe - .02, re]];
    inner.forEach(p => pr.push(p));
    return pr;
  }
  function apply(st, prev, ctx) {
    if (!A.built) return;
    A.st = st;
    const T3 = A.T3, g = geo(st), R = g.R;
    if (st.Zs + ':' + st.Zr !== A.lastTeeth) { A.lastTeeth = st.Zs + ':' + st.Zr; if (prev && prev.Zs != null) buildGears(st.Zs, st.Zr); }
    if (A.lastBpr !== st.bpr || prev.pitch !== st.pitch || prev.cut !== st.cut || prev.sweep !== st.sweep || prev.nacGlass !== st.nacGlass || prev.blades !== st.blades || prev.showScale !== st.showScale) {
      A.lastBpr = st.bpr;
      placeBlades(st, g);
      /* nacelle */
      const pr = nacelleProfile(g);
      const phi0 = st.cut === false ? 0 : Math.PI / 2, phiL = st.cut === false ? TAU : Math.PI * 1.5;
      revolve(T3, pr, 72, phi0, phiL, A.nacOuter.geometry);
      A.nacCut1.geometry.dispose(); A.nacCut2.geometry.dispose();
      A.nacCut1.geometry = capGeo(T3, pr, phi0); A.nacCut2.geometry = capGeo(T3, pr, phi0 + phiL);
      A.nacCut1.visible = A.nacCut2.visible = st.cut !== false;
      const nacVis = g.gone < .999;
      A.nacG.visible = nacVis;
      A.nacG.position.y = 0; A.nacG.position.x = 0;
      const op = (g.glass > 0 ? lerp(1, .14, g.glass) * (1 - g.gone) : 1) * (st.nacGlass ? .12 : 1); A.nacOp = op;
      const tr = op < .999;
      [A.mat.nac, A.mat.cut].forEach(mm => { if (mm.transparent !== tr) { mm.transparent = tr; mm.depthWrite = !tr; mm.needsUpdate = true; } mm.opacity = mm === A.mat.cut ? op * op : op * op; });
      { const k = (1 - op) * (1 - g.gone); A.nacFres.visible = k > .02; A.mat.fres.uniforms.uK.value = Math.min(1, k * 1.3); }
      /* turning to glass: paint fades to a pale blue tint, the surface goes glossy */
      A.mat.nac.color.setHex(0xc6cbd2).lerp(new T3.Color(0xcfe2ff), g.glass); A.mat.nac.metalness = lerp(.55, .05, g.glass); A.mat.nac.roughness = lerp(.32, .1, g.glass);
      A.mat.nac.emissive.setHex(0x1b3a66); A.mat.nac.emissiveIntensity = .5 * g.glass;
      /* open-fan cowl */
      A.cowl.visible = g.setO > .01;
      if (A.cowl.visible) {
        const r0 = .29 * R * 1.02, xe2 = 2.3 * R + .4, re2 = .3, cp = [];
        for (let i = 0; i <= 20; i++) { const t = i / 20, x = lerp(.05, xe2, t); const bul = Math.sin(Math.min(1, t * 2.2) * Math.PI / 2); cp.push([x, lerp(r0, r0 * 1.12, bul) * (1 - ss(.5, 1, t)) + lerp(r0 * 1.12, re2, ss(.5, 1, t)) * ss(.5, 1, t)]); }
        A.cowlEnd = xe2;
        const ph0 = st.cut === false ? 0 : Math.PI / 2, phL = st.cut === false ? TAU : Math.PI * 1.5;
        revolve(T3, cp, 64, ph0, phL, A.cowl.geometry);
        A.mat.cowl.opacity = g.setO; A.mat.cowl.transparent = g.setO < .999; A.mat.cowl.depthWrite = g.setO >= .999;
      }
      /* pylon: on the nacelle top (ducted) or on the core (open) */
      /* pylon and wing section (open fan only) */
      A.wingG.visible = g.setO > .5;
      if (A.wingG.visible) {
        const cr = .3 * R * 1.12, wy = R * 1.12, wc = 2.6 * R, wx = .75 * R + .5, span = 2.4 * R, x0p = .95 * R + .3;
        A.wing.scale.set(wc, wc, span); A.wing.position.set(wx, wy, 0); A.wing.rotation.z = -.035;
        [A.wingCut1, A.wingCut2].forEach((c, i) => { c.scale.set(wc, wc, 1); c.position.set(wx, wy, (i ? -1 : 1) * span / 2 * 1.0005); c.rotation.set(0, 0, -.035); });
        A.pylon.scale.set(1.25 * R, wy - cr + .02 * R, 1); A.pylon.position.set(x0p, cr - .02, 0);
      }
      /* ducted OGVs between core cowl and nacelle; open-fan vanes behind the rotor */
      A.ogv.visible = g.gone < .6;
      if (A.ogv.visible) { const m = new T3.Matrix4(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; m.makeRotationX(a).multiply(new T3.Matrix4().makeTranslation(.55 * Math.min(1.4, R / .95), .36, 0)).multiply(new T3.Matrix4().makeScale(1, R * 1.0 - .36, 1)).multiply(new T3.Matrix4().makeRotationY(.35)); A.ogv.setMatrixAt(i, m); } A.ogv.instanceMatrix.needsUpdate = true; }
      const vk = g.setO;
      A.vanes.visible = vk > .01;
      if (A.vanes.visible) { const m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(); const xv = .55 * R + .2; const sc = .8 * R; for (let i = 0; i < 10; i++) { e.set(i / 10 * TAU + .15, 0, 0); q.setFromEuler(e); m.compose(new T3.Vector3(xv, 0, 0), q, new T3.Vector3(sc * vk, sc * lerp(.85, 1, vk), sc * vk)); A.vanes.setMatrixAt(i, m); } A.vanes.instanceMatrix.needsUpdate = true; A.vaneX = xv; }
      /* core: compact core for open fan; LPT stages scale out when the gearbox appears */
      A.coreG.scale.setScalar(g.core); A.coreG.position.x = (1 - g.core) * .4;
      layoutRows(g);
      /* gearbox appears */
      A.gearG.visible = g.gear > .01 || st.gearOpen;
      A.gearG.scale.setScalar(Math.max(.001, g.gear || (st.gearOpen ? 1 : 0)) * Math.min(1.25, .9 + R * .1));
      if (prev.bpr != null && prev.bpr < 12 && st.bpr >= 12 && !A.glowT) A.glowT = 1;
      /* wake glow ∝ (Vj − V0)², normalised at bpr 5 */
      const w5 = Math.pow(P.propulsor(5).Vj - C.V0, 2), w = Math.pow(g.p.Vj - C.V0, 2) / w5;
      A.wake.material.opacity = .55 * w + .02;
      const wx = g.open ? .6 : g.xe; const wr = g.open ? R * .95 : .9 * R;
      A.wake.position.set(wx, 0, 0); A.wake.scale.set(4.2, wr, wr);
      /* floor and person */
      const fy = -(g.open ? R * 1.04 : 1.22 * R) - .35;
      A.floor.position.y = fy; A.ground.position.set(0, fy, 0);
      /* the person stands beside the engine, on the ground, whole body in view */
      const px = g.open ? .9 * R + .6 : g.xl + g.Ln * .45, pz = (g.open ? 1.05 : 1.3) * R + .55;
      A.person.position.set(px, fy, pz); A.personAt = [px, fy, pz];
      /* framing box: what must be in view (fan, body, wing; the person when shown) */
      const sx = g.open ? -.45 * R * .62 - .05 : g.xl, x1 = g.open ? Math.max(2.3 * R + .4, .75 * R + .5 + 2.6 * R) : 4.0;
      const yTop = g.open ? R * 1.12 + .14 * R : 1.22 * R, yBot = st.showScale ? fy : -(g.open ? R : 1.22 * R);
      const zz = (g.open ? 1.2 * R : 1.22 * R);
      A.frame.scale.set(x1 - sx, yTop - yBot, 2 * zz); A.frame.position.set((sx + x1) / 2, (yTop + yBot) / 2, 0);
      A.g = g;
    }
    /* gear open: the fan slides forward, the ring a little */
    const go = st.gearOpen ? 1 : 0;
    A.gearOpenT = A.gearOpenT == null ? go : A.gearOpenT;
    A.gearTarget = go;
    /* heat exchangers */
    A.mat.hx.opacity = A.mat.hxFin.opacity = st.ic; A.icG.visible = st.ic > .01;
    A.mat.rec.opacity = st.recup; A.recG.visible = st.recup > .01;
    A.mat.pipe.opacity = Math.max(st.ic, st.recup); A.mat.pipe.transparent = A.mat.pipe.opacity < 1;
    A.beads.visible = st.ic > .01 || st.recup > .01;
    A.icG.scale.setScalar(.6 + .4 * st.ic);
    /* scale cue */
    A.mat.person.opacity = st.showScale ? .92 : 0; A.mat.personEdge.opacity = st.showScale ? .7 : 0; A.person.visible = !!st.showScale;
    A.mat.ground.opacity = st.showScale ? .35 : 0; A.ground.visible = !!st.showScale;
    A.swirl.visible = !!st.swirl && A.g && A.g.setO > .5;
    A.floor.visible = st.showScale !== false;
    A.mat.floor.opacity = st.showScale ? .12 : .06;
    /* heat view tints */
    A.mat.turb.emissiveIntensity = st.heat ? .9 : .35;
    A.mat.trace.opacity = st.trace ? .9 : 0; A.trace.visible = !!st.trace;
    A.streaks.visible = st.flow !== false && !st.gearOpen; A.wake.visible = !st.gearOpen && !st.heat;
  }
  function layoutRows(g) {
    const T3 = A.T3, m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(), v = new T3.Vector3(), s = new T3.Vector3();
    let k = 0;
    for (const r of A.rowsC) for (let i = 0; i < r.n; i++) { e.set(i / r.n * TAU, 0, 0); q.setFromEuler(e); s.set(r.c, r.rt - r.rh, r.c); m.compose(v.set(r.x, 0, 0), q, s); m.multiply(new T3.Matrix4().makeTranslation(0, r.rh / (r.rt - r.rh), 0)); A.cBlades.setMatrixAt(k++, m); }
    A.cBlades.instanceMatrix.needsUpdate = true;
    k = 0;
    const lpt = g.lptN;
    A.rowsT.forEach((r, j) => {
      const stg = j - 2; /* 0..6 = LPT stages */
      let sc = 1, x = r.x;
      if (stg >= 0) { sc = clamp(lpt - stg, 0, 1); /* stages beyond the count scale out */ if (lpt < 7) x = 2.55 + stg * .11 * lerp(1.2, 1, (lpt - 3) / 4); }
      for (let i = 0; i < r.n; i++) { e.set(i / r.n * TAU, 0, 0); q.setFromEuler(e); s.set(r.c, Math.max(.0001, (r.rt - r.rh) * sc), r.c); m.compose(v.set(x, 0, 0), q, s); m.multiply(new T3.Matrix4().makeTranslation(0, r.rh / Math.max(.0001, (r.rt - r.rh) * sc) * 1, 0)); A.tBlades.setMatrixAt(k++, m); }
    });
    A.tBlades.instanceMatrix.needsUpdate = true;
  }

  /* ---------- per-frame ---------- */
  const sigma = x => 1 / (1 + Math.exp(-x));
  function update(dt, t, st, ctx) {
    if (!A.built || !A.g) return false;
    const T3 = A.T3, g = A.g, R = g.R, rm = ctx.rm;
    let busy = false;
    /* gear open tween */
    if (A.gearOpenT !== A.gearTarget) { A.gearOpenT = rm ? A.gearTarget : clamp(A.gearOpenT + Math.sign(A.gearTarget - A.gearOpenT) * dt / .7, 0, 1); busy = true; }
    const go = P.smoothstep(0, 1, A.gearOpenT);
    A.fanG.position.x = -1.15 * go - 2.2 * ss(.35, 1, A.gearOpenT); A.fanG.visible = A.gearOpenT < .98; A.gearG.position.x = .35 - .6 * go;
    /* opening the gearbox: the nacelle and the guide vanes step out of the way */
    if (A.gearOpenT > 0 || A.lastGo > 0) { const base = A.nacOp == null ? 1 : A.nacOp, op = lerp(base, Math.min(base, .06), go); const tr = op < .999;
      [A.mat.nac, A.mat.cut].forEach(mm => { if (mm.transparent !== tr) { mm.transparent = tr; mm.depthWrite = !tr; mm.needsUpdate = true; } mm.opacity = op * op; });
      { const k = (1 - op) * (1 - A.g.gone) * (1 - .65 * go); A.nacFres.visible = k > .02; A.mat.fres.uniforms.uK.value = Math.min(1, k * 1.3); }
      A.ogv.visible = A.g.gone < .6 && go < .5; A.lastGo = A.gearOpenT; }
    /* gearbox glow once when it first appears */
    if (A.glowT) { A.glowT = Math.max(0, A.glowT - dt / 1.6); const k = Math.sin(A.glowT * Math.PI); A.mat.gearHot.opacity = .85 * k; A.mat.gearHot.emissiveIntensity = 2 * k; busy = true; }
    const hot = st.gearHot ? (.55 + .35 * Math.sin(t * 3)) : 0; if (!A.glowT) { A.mat.gearHot.opacity = hot; A.mat.gearHot.emissiveIntensity = hot * 2; if (st.gearHot) busy = true; }
    const anim = !rm && st.flow !== false;
    /* rotation: true rpm slowed by 1/40, capped so blades never strobe */
    const rpm = g.p.rpm * (st.rpmScale || 1);
    const w = Math.min(rpm / 60 * TAU / 40, 2.6);
    if (anim) { A.rotAng += w * dt; A.rotor.rotation.x = A.rotAng; }
    const ratio = st.gearType === 'planetary' ? 1 + st.Zr / st.Zs : st.Zr / st.Zs;
    const gearOn = g.gear > .5 || st.gearOpen;
    const wSun = gearOn ? w * ratio : w * 2.5;
    if (anim) { A.coreAng += Math.min(wSun, 7) * dt; A.coreRot.rotation.x = A.coreAng * .9; }
    /* gear kinematics: phases derived so the teeth always mesh (see BUILD-NOTES) */
    if (A.gearG.visible) {
      const d = A.gearDims; const N = 5;
      const ws = Math.min(wSun, 6);
      if (anim) { A.sunAng += ws * dt; if (st.gearType === 'planetary') A.carAng += ws / (1 + d.Zr / d.Zs) * dt; }
      if (st.gearType !== 'planetary') A.carAng = 0;
      A.sun.rotation.x = A.sunAng; A.carrier.rotation.x = A.carAng;
      let p0 = 0;
      A.planets.forEach((pl, k) => {
        const th = A.carAng + k / N * TAU, r = d.rs + d.rp;
        pl.position.set(0, Math.cos(th) * r, Math.sin(th) * r);
        const s = (((th - A.sunAng) * d.Zs / TAU) % 1 + 1) % 1, q = ((.5 - s) % 1 + 1) % 1;
        const rot = th + Math.PI - q * TAU / d.Zp; pl.rotation.x = rot;
        if (k === 0) { const pp = (((th - rot) * d.Zp / TAU) % 1 + 1) % 1; p0 = pp; A.ring.rotation.x = th - ((p0 + .5) % 1) * TAU / d.Zr; }
      });
      if (st.gearType === 'planetary') { /* ring is fixed: show it fixed, the fan follows the carrier */ }
      if (anim && gearOn && !(st.gearType === 'planetary')) { /* star: fan follows the ring, opposite sense */ }
      busy = busy || anim;
    }
    /* streaks */
    if (st.flow !== false) {
      const Vj = g.p.Vj, V0 = C.V0, Vc = 450, vk = 1 / 60;
      const m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(), v = new T3.Vector3(), s = new T3.Vector3();
      const col = A.streaks.instanceColor.array, coreS = A.coreG.scale.x;
      const xf = g.open ? 0 : g.xe; /* where the fan stream reaches jet speed */
      const tubeR = g.open ? R * .97 : R * .98;
      const sw = st.swirl && g.open, xv = A.vaneX || 1.2;
      const recCool = st.recup || 0;
      A.sp.forEach((p, i) => {
        let V, r, len, c;
        if (p.kind === 'fan') {
          V = V0 + (Vj - V0) * sigma((p.x - xf * .5) / .4);
          const r0 = lerp(.36, 1, Math.sqrt(p.u)) * tubeR;
          r = r0 * Math.sqrt(V0 / V) * (g.open ? 1 : clamp(1 - (p.x - g.xe) * 0, .8, 1));
          if (!g.open && p.x > -.3 && p.x < g.xe) r = Math.min(r, R * .99);
          r = Math.max(r, .44 * coreS);
          const b = (.55 + .45 * (V - V0) / 135) * (st.heat ? .3 : 1); /* heat view: the cold bypass stream steps back so the hot core jet reads */
          c = [.25 * b, .61 * b, 1 * b];
          if (!g.open && p.x > g.xl - .25 && p.x < .05) { const k = .3; c = [c[0] * k, c[1] * k, c[2] * k]; } /* inside the intake: quiet, so they never read as scratches on the fan */
          if (sw) { c = [c[0] * .45, c[1] * .45, c[2] * .45]; p.sw = 0; }
        } else if (p.kind === 'core') {
          const xx = p.x;
          V = xx < 0 ? V0 : xx < 1.6 ? lerp(V0, 160, xx / 1.6) : xx < 2.2 ? 140 : xx < 3.4 ? lerp(220, Vc, (xx - 2.2) / 1.2) : Vc;
          r = (xx < .4 ? lerp(.5, .3, clamp((xx + 1) / 1.4, 0, 1)) : xx < 3.4 ? lerp(.29, .22, clamp((xx - .4) / 1.5, 0, 1)) : .22 + (xx - 3.4) * .03) * (.35 + .65 * p.u) * coreS;
          let T = xx < .5 ? -30 : xx < 1.7 ? lerp(-30, 520, (xx - .5) / 1.2) : xx < 2.2 ? lerp(520, 1500, (xx - 1.7) / .5) : xx < 3.0 ? lerp(1500, 600, (xx - 2.2) / .8) : lerp(600, 420, clamp((xx - 3) / 4, 0, 1));
          if (recCool > 0 && xx > 3.4) T -= 200 * recCool;
          if (st.heat && xx > 3.4) T = Math.max(T, 470);
          const k = 1 + (st.heat ? .3 : 0);
          const rr = rampRGBn((T - 15) / 1585); c = [rr[0] * k, rr[1] * k, rr[2] * k];
          len = .08 + V / V0 * .14;
        } else {
          V = V0; r = (g.open ? R * 1.35 : R * 1.45) + p.u * R * .9; c = [.14, .22, .34];
        }
        if (anim) p.x += (V0 + (V - V0) * 2.2) * vk * dt;
        if (p.x > 7) { p.x = -2.5 - Math.random() * .4; p.sw = 0; }
        /* streak length shows the speed the jet keeps above flight speed: the waste, exaggerated so 336 vs 252 m/s reads */
        if (p.kind !== 'core') len = .1 + Math.max(0, V - V0) / V0 * 1.6 + (p.kind === 'free' ? .1 : 0);
        const ang = p.ph + (p.sw || 0);
        e.set(ang, 0, 0); q.setFromEuler(e);
        const th = p.kind === 'core' ? (st.heat ? .022 : .011) : .009 * (1 + R * .25);
        s.set(len, th, th);
        v.set(p.x, Math.cos(ang) * r, Math.sin(ang) * r);
        m.compose(v, q, s); A.streaks.setMatrixAt(i, m);
        col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
      });
      A.streaks.instanceMatrix.needsUpdate = true; A.streaks.instanceColor.needsUpdate = true;
      busy = busy || anim;
    }
    /* swirl ribbons: a helix from the rotor to the vanes (air still spinning, orange), straight and blue after them */
    if (A.swirl.visible) {
      const NR = A.swirlN, NS = A.swirlNS, pos = A.swirl.geometry.attributes.position.array, col = A.swirl.geometry.attributes.color.array;
      const xv = A.vaneX || 1, xs = -1.6 * R, x0 = .1 * R, x1 = xv + 3.2 * R, rr = .7 * R, w = .022 * R + .012, turns = .3;
      if (!rm) A.swirlT = (A.swirlT + dt * .55) % 1;
      const rot = A.rotAng;
      for (let r = 0; r < NR; r++) {
        const th0 = r / NR * TAU + rot * .15;
        for (let i = 0; i < NS; i++) {
          const u = i / (NS - 1), x = lerp(xs, x1, u);
          const a = x < x0 ? th0 : x < xv ? th0 + turns * TAU * (x - x0) / (xv - x0) : th0 + turns * TAU;
          const rad = rr * (x < xv ? 1 : lerp(1, .93, clamp((x - xv) / (2 * R), 0, 1)));
          /* direction along the path and the in-surface normal (radial x tangent) for the ribbon width */
          const dadx = x >= x0 && x < xv ? turns * TAU / (xv - x0) : 0;
          const ty = -Math.sin(a) * rad * dadx, tz = Math.cos(a) * rad * dadx, tl = Math.hypot(1, ty, tz);
          const tx_ = 1 / tl, ty_ = ty / tl, tz_ = tz / tl;
          const ry = Math.cos(a), rz = Math.sin(a);
          let bx = ry * tz_ - rz * ty_, by = rz * tx_, bz = -ry * tx_; const bl = Math.hypot(bx, by, bz) || 1; bx /= bl; by /= bl; bz /= bl;
          const cx = x, cy = Math.cos(a) * rad, cz = Math.sin(a) * rad, o = (r * NS + i) * 6;
          pos[o] = cx + bx * w; pos[o + 1] = cy + by * w; pos[o + 2] = cz + bz * w; pos[o + 3] = cx - bx * w; pos[o + 4] = cy - by * w; pos[o + 5] = cz - bz * w;
          /* pulses travel downstream; colour orange while spinning, blue once straightened */
          const ph = ((u * 5 - A.swirlT * 5 + r * .37) % 1 + 1) % 1, pulse = .35 + .65 * Math.pow(Math.sin(Math.PI * ph), 6);
          const sp = x < x0 ? 0 : clamp((xv + .12 * R - x) / (.25 * R), 0, 1) * clamp((x - x0) / (.12 * R), 0, 1), fade = clamp(u * 10, 0, 1) * clamp((1 - u) * 5, 0, 1) * pulse * (x < x0 ? .55 : 1);
          const kk = lerp(.6, 1.1, sp), cr = lerp(.25, 1, sp) * kk, cg = lerp(.62, .5, sp) * kk, cb = lerp(1, .16, sp) * kk;
          col[o] = col[o + 3] = cr * fade; col[o + 1] = col[o + 4] = cg * fade; col[o + 2] = col[o + 5] = cb * fade;
        }
      }
      A.swirl.geometry.attributes.position.needsUpdate = true; A.swirl.geometry.attributes.color.needsUpdate = true;
      A.mat.swirl.opacity = .95; busy = busy || !rm;
    }
    /* heat-exchanger beads */
    if (A.beads.visible) {
      const m = new A.T3.Matrix4(), col = A.beads.instanceColor.array; let k = 0;
      A.bt = (A.bt || 0) + (rm ? 0 : dt * .25);
      if (st.ic > .01) for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const u = ((A.bt + j / 4 + i * .13) % 1); const p = A.icCurves[i].getPointAt(u); m.makeTranslation(p.x + 1.0 - 1.0, p.y, p.z); m.setPosition(p.x, p.y, p.z); A.beads.setMatrixAt(k, m); const T = u < .45 ? 230 : u < .6 ? lerp(230, 80, (u - .45) / .15) : 80; const rr = rampRGBn((T - 15) / 1585); col[k * 3] = rr[0]; col[k * 3 + 1] = rr[1]; col[k * 3 + 2] = rr[2]; k++; }
      if (st.recup > .01) for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) { const u = ((A.bt * .7 + j / 7 + i * .09) % 1); const p = A.recCurves[i].getPointAt(u); m.makeTranslation(p.x, p.y, p.z); A.beads.setMatrixAt(k, m); const out = i % 2 === 0; const T = out ? lerp(330, 360, u) : lerp(600, 700, u); const rr = rampRGBn((T - 15) / 1585); col[k * 3] = rr[0]; col[k * 3 + 1] = rr[1]; col[k * 3 + 2] = rr[2]; k++; }
      A.beads.count = k; A.mat.bead.opacity = Math.max(st.ic, st.recup);
      A.beads.instanceMatrix.needsUpdate = true; A.beads.instanceColor.needsUpdate = true;
      busy = busy || !rm;
    }
    /* tip helix (n3): the path one blade tip paints through the air */
    if (st.trace) {
      const pa = A.trace.geometry.attributes.position.array; const N = 300;
      const V = C.V0, turns = 1.25, Lx = turns * V / (rpm / 60) * .5; /* true pitch, drawn at half length */
      for (let i = 0; i < N; i++) { const u = i / (N - 1); const a = A.rotAng - u * turns * TAU; const x = u * Math.min(Lx, 9) * (9 / Math.max(9, Lx)) * (Lx / Math.min(Lx, 9)); pa[i * 3] = u * Lx; pa[i * 3 + 1] = Math.cos(a) * R; pa[i * 3 + 2] = Math.sin(a) * R; }
      A.trace.geometry.attributes.position.needsUpdate = true; A.trace.position.x = A.fanG.position.x; busy = busy || anim;
    }
    if (A.combLight) A.combLight.intensity = 2.2 + (st.heat ? 1.2 : 0) + (anim ? .25 * Math.sin(t * 13) * Math.sin(t * 7.3) : 0);
    return busy;
  }
  function rampRGBn(t) {
    const R = [[0, 63, 156, 255], [.15, 143, 208, 255], [.37, 255, 217, 160], [.6, 255, 154, 60], [.82, 255, 79, 0], [1, 255, 241, 214]];
    t = clamp(t, 0, 1);
    for (let i = 1; i < R.length; i++) if (t <= R[i][0]) { const a = R[i - 1], b = R[i], k = (t - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], k) / 255, lerp(a[2], b[2], k) / 255, lerp(a[3], b[3], k) / 255]; }
    return [1, .945, .84];
  }

  /* ---------- poses (§5.3) ---------- */
  const poses = {
    hero: { az: 32, el: 12, w: 7.0, h: 3.6, t: [1.6, 0, 0], fit: 'frame', p: { az: 28, el: 14, w: 4.2, h: 4.2, t: [1.0, 0, 0] } },
    open: { az: 48, el: 13, w: 8.6, h: 4.8, t: [1.9, 0, 0], fit: 'frame', p: { az: 40, el: 12, w: 5.6, h: 5.4, t: [1.0, 0, 0] } },
    side: { az: 80, el: 7, w: 8.8, h: 4.2, t: [2.2, 0, 0], fit: 'frame', p: { w: 5.6, h: 4.6, t: [1.6, 0, 0] } },
    gear: { az: 52, el: 16, w: .78, h: .6, t: [-.22, 0, 0], p: { w: .62, h: .62 } },
    core: { az: 68, el: 16, w: 5.2, h: 2.3, t: [1.9, 0, 0], fit: 'frame', p: { w: 3.6, h: 2.8, t: [2.0, 0, 0] } },
    rear: { az: 150, el: 10, w: 8, h: 4, t: [3, 0, 0], fit: 'frame', p: { w: 5, h: 5 } },
    far: { az: 26, el: 14, w: 11, h: 6, t: [2.2, 0, 0], fit: 'frame', p: { az: 28, el: 16, w: 6.5, h: 6.5, t: [1.4, 0, 0] } }
  };
  /* sizes grow with the fan: scale the box with D so the engine fills the safe rectangle */
  function poseFor(name, st) {
    const b = poses[name] || poses.hero; const D = P.propulsor(st.bpr).D;
    if (name === 'side' && st.bpr >= 28) { /* open fan from the side: frame rotor + cowl, not the long ducted layout */
      const R = D / 2, L = 2.2 * R + 1.2; return Object.assign({}, b, { w: Math.max(7, L * 1.25), h: D * 1.35, t: [L / 2 - .6, 0, 0], p: { w: Math.max(5, L), h: D * 1.6, t: [L / 2 - .6, 0, 0] } });
    }
    if (name === 'hero' || name === 'open' || name === 'side' || name === 'far' || name === 'rear') {
      const k = name === 'open' ? clamp(D / 3.95, .75, 1.12) : clamp(D / 1.89, .9, 2.1) * (name === 'side' ? .9 : 1);
      const kk = name === 'open' ? k : (1 + (k - 1) * .75);
      const sc = o => Object.assign({}, o, { w: o.w * kk, h: o.h * kk });
      return Object.assign(sc(b), { p: b.p ? sc(Object.assign({}, b, b.p)) : null });
    }
    return b;
  }
  function autoPose(name, st, prev) {
    if (name === 'hero' && st.bpr > 28) return 'open';
    if (name === 'open' && st.bpr < 26 && prev && prev.bpr >= 26 && st.autoHero !== false) return 'hero';
    return null;
  }

  /* ---------- labels (real buttons, §5.2) ---------- */
  function labels(st) {
    const g = geo(st), R = g.R, out = [];
    const gearX = .35 - (st.gearOpen ? .6 : 0);
    out.push({ id: 'fan', text: g.open ? `Fan: ${clamp(Math.round(st.blades || 12), 6, 16)} spinning blades` : 'Fan', sub: `about ${g.D.toFixed(1)} m`, at: g.open ? [0, R * .62, -R * .45] : [st.gearOpen ? -1.15 : .02, R * .78, R * .5], prio: 5 });
    out.push({ id: 'gearbox', text: 'Gearbox', sub: (st.gearType === 'planetary' ? 'planetary ' : 'star ') + (st.gearType === 'planetary' ? (1 + st.Zr / st.Zs) : st.Zr / st.Zs).toFixed(2) + ' : 1', at: [gearX, .2, .14], prio: 9, hot: st.gearHot });
    out.push({ id: 'nacelle', text: 'Nacelle (casing)', at: [g.xl + g.Ln * .45, 1.2 * R, -.25 * R], prio: 4 });
    out.push({ id: 'vanes', text: 'Vanes that do not spin', at: [(A.vaneX || 1.2) + .05, -.62 * R, .3 * R], prio: 8, side: 'below' });
    out.push({ id: 'wing', text: 'Wing and pylon', at: [.75 * R + .5 + 1.4 * R, R * 1.2, .9 * R], prio: 2 });
    out.push({ id: 'ogv', text: 'Guide vanes', at: [.55, .75 * R, .5 * R], prio: 3 });
    out.push({ id: 'core', text: g.open ? 'Core: small, hot, geared' : 'Core', at: [1.6, .42, .2], prio: 6 });
    out.push({ id: 'lpt', text: g.gear > .5 ? 'LP turbine: 3 stages' : 'LP turbine: 7 stages', at: [2.9, .36, .12], prio: 7 });
    out.push({ id: 'wake', text: 'Energy left behind in the air', at: [(g.open ? 1.8 : g.xe + 1.6), -R * .55, 0], prio: 6, side: 'below' });
    out.push({ id: 'jet', text: 'Jet', sub: Math.round(g.p.Vj) + ' m/s', at: [(g.open ? 2.6 : g.xe + 1.2), R * .6, 0], prio: 6 });
    out.push({ id: 'ic', text: 'Intercooler: in the cold bypass stream', at: [1.0, .62, .1], prio: 9 });
    out.push({ id: 'recup', text: 'Recuperator: in the hot exhaust', at: [3.3, -.32, .1], prio: 9, side: 'below' });
    out.push({ id: 'pipes', text: 'Return pipes: the long way round', at: [2.6, .5, .1], prio: 7 });
    { const pa = A.personAt || [0, -R - .35, R]; out.push({ id: 'person', text: '1.75 m person', at: [pa[0], pa[1] + 1.85, pa[2]], prio: 5 }); }
    out.push({ id: 'comb', text: 'Combustor', sub: 'about 1,500 °C', at: [1.95, .3, .1], prio: 5 });
    out.push({ id: 'sun', text: 'Sun: from the turbine', at: [gearX - .05, 0, .02], prio: 6 });
    out.push({ id: 'ring', text: st.gearType === 'planetary' ? 'Ring: held still' : 'Ring: drives the fan', at: [gearX - .05, -.2, .06], prio: 6, side: 'below' });
    out.push({ id: 'planet', text: st.gearType === 'planetary' ? 'Planets: carrier drives the fan' : 'Planets: carrier held still', at: [gearX - .05, .12, .08], prio: 5, side: 'left' });
    return out;
  }
  function describe(st) {
    const g = geo(st);
    return `Bypass ratio ${Math.round(st.bpr)}. ${g.gone > .9 ? 'The casing is gone. ' : g.glass > .5 ? 'The casing is turning to glass. ' : ''}${g.gear > .5 ? 'A gearbox drives the fan. ' : ''}Jet speed ${Math.round(g.p.Vj)} metres per second, propulsive efficiency ${Math.round(g.p.etaP * 100)} percent.`;
  }

  /* ---------- 2D fallback: side section (§5.9) ---------- */
  function box2D(st, pose) {
    const g = geo(st);
    if (pose === 'gear') return [-.5, -.4, 1.4, .8];
    if (pose === 'core') return [.2, -.7, 4.2, 1.4];
    const x0 = g.open ? -.8 : g.xl - .3; return [x0, -1.3 * g.R - .1, 7.2 - x0, 2.6 * g.R + .2];
  }
  function draw2D(G, st, info) {
    const g = geo(st), R = g.R, ns = 'http://www.w3.org/2000/svg';
    const add = (tag, a, parent) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); (parent || G).appendChild(e); return e; };
    const k = info.k, px = 1 / k; /* one screen pixel in metres */
    const t = info.t;
    /* jet wedge: length ∝ Vj, opacity ∝ (Vj − V0)² */
    const w5 = Math.pow(P.propulsor(5).Vj - C.V0, 2), w = Math.pow(g.p.Vj - C.V0, 2) / w5;
    const xj = g.open ? .4 : g.xe, jl = g.p.Vj / 60;
    add('path', { d: `M${xj},${R * .95} L${xj + jl},${R * .8} L${xj + jl},${-R * .8} L${xj},${-R * .95}Z`, fill: '#3f9cff', opacity: (.08 + .35 * w).toFixed(3) });
    /* streamlines */
    for (let i = 0; i < 9; i++) {
      const r0 = lerp(.45, .95, i / 8) * R * (i % 2 ? 1 : -1), r1 = r0 * Math.sqrt(C.V0 / g.p.Vj);
      const dash = (.06 + g.p.Vj / 2000).toFixed(3), off = info.rm ? 0 : (-(t * g.p.Vj / 60) % 1).toFixed(3);
      add('path', { d: `M-2.5,${r0} L-.2,${r0} C${xj * .5},${r0} ${xj},${r1} ${xj + .5},${r1} L7,${r1}`, fill: 'none', stroke: '#3f9cff', 'stroke-width': 2 * px, 'stroke-dasharray': `${dash} ${(.12).toFixed(3)}`, 'stroke-dashoffset': off, opacity: .75 });
    }
    /* core blocks */
    const cs = g.core;
    const blk = (x0, x1, r0, r1, fill, op) => add('path', { d: `M${x0},${r0 * cs} L${x1},${r1 * cs} L${x1},${-r1 * cs} L${x0},${-r0 * cs}Z`, fill, opacity: op || 1 });
    blk(.45, 3.4, .42, .32, '#5b6068');
    blk(.6, .95, .32, .31, '#8a8f98'); blk(1.0, 1.7, .3, .2, '#a7adb6'); blk(1.72, 2.2, .3, .3, '#ff7a2e'); blk(2.22, 2.5, .29, .3, '#c9b79c');
    blk(2.52, 2.52 + .11 * g.lptN, .31, .36, '#b3aca0');
    add('path', { d: `M3.0,${.18 * cs} L3.9,0 L3.0,${-.18 * cs}Z`, fill: '#8a8f98' });
    /* intercooler / recuperator: hatched blocks */
    if (st.ic > .01) { add('rect', { x: .89, y: .46, width: .22, height: .16, fill: '#8fb0c8', opacity: st.ic }); add('rect', { x: .89, y: -.62, width: .22, height: .16, fill: '#8fb0c8', opacity: st.ic }); }
    if (st.recup > .01) { add('rect', { x: 3.0, y: -.3, width: .5, height: .6, fill: 'none', stroke: '#d8b48a', 'stroke-width': 3 * px, 'stroke-dasharray': `${4 * px} ${3 * px}`, opacity: st.recup }); }
    /* gearbox */
    if (g.gear > .1) add('circle', { cx: .35, cy: 0, r: .22, fill: 'none', stroke: '#ff4f00', 'stroke-width': 2.5 * px });
    /* fan: tall thin rounded rectangle of height D */
    const fx = st.gearOpen ? -1.15 : 0;
    add('rect', { x: fx - .12, y: -R, width: .24, height: 2 * R, rx: .1, fill: '#9aa0a8' });
    add('path', { d: `M${fx - .45},0 Q${fx - .4},${.3 * R} ${fx},${.3 * R} L${fx},${-.3 * R} Q${fx - .4},${-.3 * R} ${fx - .45},0Z`, fill: '#c9ccd2' });
    if (A.vaneX || g.open) { const xv = .9 * .45 * R * 1.1 + .25; if (g.open) { add('rect', { x: xv - .08, y: .45, width: .16, height: .92 * R - .45, fill: '#7d838c' }); add('rect', { x: xv - .08, y: -.92 * R, width: .16, height: .92 * R - .45, fill: '#7d838c' }); } }
    /* nacelle outline (solid, then dashed glass, then gone) */
    if (g.gone < .95) {
      const pr = nacelleProfile(g); const d = pr.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(3) + ',' + p[1].toFixed(3)).join('') + 'Z';
      const dd = pr.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(3) + ',' + (-p[1]).toFixed(3)).join('') + 'Z';
      const sty = g.glass > .5 ? { fill: 'none', stroke: '#bfd6ff', 'stroke-width': 1.5 * px, 'stroke-dasharray': `${6 * px} ${4 * px}`, opacity: 1 - g.gone } : { fill: '#d9d6cf', opacity: 1 };
      const gg = add('g', { transform: `translate(0,${(.6 * g.D * g.gone).toFixed(3)})` });
      add('path', Object.assign({ d }, sty), gg); add('path', Object.assign({ d: dd }, sty), gg);
    }
    /* gearbox front view when open */
    if (st.gearOpen && info.pose === 'gear') {
      const tg = info.tg; const c = info.P(-.2, 0);
      const d = { Zs: st.Zs, Zr: st.Zr }; const Zp = (d.Zr - d.Zs) / 2, Rr = .2, m = 2 * Rr / d.Zr, rs = m * d.Zs / 2, rp = m * Zp / 2;
      const S2 = (r) => r * info.k;
      const grp = add('g', { transform: `translate(${c[0]},${c[1]})` }, tg);
      add('circle', { r: S2(Rr + .03), fill: 'none', stroke: '#9aa0a8', 'stroke-width': S2(.04) }, grp);
      add('circle', { r: S2(rs), fill: '#c9ccd2' }, grp);
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + (st.gearType === 'planetary' ? t * .3 : 0); add('circle', { cx: Math.cos(a) * S2(rs + rp), cy: Math.sin(a) * S2(rs + rp), r: S2(rp) * .96, fill: 'none', stroke: '#c9ccd2', 'stroke-width': 2 }, grp); }
    }
    /* scale person */
    if (st.showScale) { const fy = -(g.open ? R * 1.06 : 1.22 * R) - .35; add('rect', { x: -1.6 - R * .5, y: fy, width: .4, height: 1.75, rx: .12, fill: '#2c323c', stroke: '#f4f1ea55', 'stroke-width': px }); }
  }

  M12.scene('A', {
    title: 'The propulsor',
    defaults: { bpr: 11, blades: 12, gearOpen: false, gearType: 'star', Zs: 32, Zr: 98, pitch: 0, flow: true, heat: false, ic: 0, recup: 0, cut: true, showScale: false, swirl: false, trace: false, rpmScale: 1, gearHot: false, sweep: true, nacGlass: false },
    build, apply, update, poses, poseFor, autoPose, labels, describe, draw2D, box2D,
    animates2D: st => st.flow !== false,
    geo,
    parts: [['Fan', 'n2', 'intuition'], ['Gearbox', 'n2', 'intuition'], ['Nacelle', 'n2', 'engine'], ['Vanes that do not spin', 'n3', 'engine'], ['Open fan', 'n3', 'hook'], ['Low-pressure turbine', 'n2', 'engine'], ['Intercooler', 'n11', 'intuition'], ['Recuperator', 'n11', 'intuition'], ['Core', 'n11', 'hook'], ['Wake', 'n2', 'intuition']]
  });
})();
