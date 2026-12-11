/* =====================================================================
   Scene C: the detonation ring (n9)                         spec §5.5
   Built at about 20× real size: mean radius 1.5, channel 0.3, height 2.8.
   Axis +y: fresh mixture enters at the injector plate (y = 0) and the
   burned gas leaves upward. One painted canvas (P3.paintRDE) is wrapped
   on the channel surface; the same painter draws the 2D fallback.
   Everything that sits on the annulus is placed with U(θ, y, r, k), an
   arc-length-preserving unroll, so "Unroll the ring" opens the ring,
   the injector beads and the exhaust together into the classic flat x–θ picture.
   state = { waves 1|2|3, inj 0.5..1.5, fuel 'H2'|'kerosene', unroll 0|1,
             paused, lit, spark (angle), step (reduced-motion step counter) }
   ===================================================================== */
(function () {
  const P = window.PHYS, P3 = window.P3, clamp = P.clamp, lerp = P.lerp, ss = P.smoothstep, TAU = Math.PI * 2;
  const R = 1.5, RI = 1.35, RO = 1.65, HT = 2.8, NI = 96, NJ = 12, TW = 512, TH = 256;
  const C = { built: false, k: 0, th0: 0, born: 0, travelled: 99, lastPaint: -1 };
  /* camera of the ring pose sits toward θ ≈ 125°: that is where the ring faces the learner */
  const SPARK = 125 * Math.PI / 180, TH_FLAT = Math.PI + .55;

  /* ring point (θ, y, radius r) with unroll k: k = 0 ring, k = 1 flat sheet at z = R facing +z */
  function U(th, y, r, k, o) {
    o = o || [0, 0, 0];
    const s = (th - Math.PI) * R, d = r - R;
    if (k >= .999) { o[0] = s * (1 + d * 0); o[1] = y; o[2] = R + d; return o; }
    const Rc = R / (1 - k), a = s / Rc;
    o[0] = (Rc + d) * Math.sin(a); o[1] = y; o[2] = (R - Rc) + (Rc + d) * Math.cos(a);
    return o;
  }
  const wrap = th => ((th % TAU) + TAU) % TAU;

  function build(ctx, st) {
    const T3 = ctx.T3, M = ctx.mats, tk = ctx.tk, hi = ctx.tier === 'high';
    const root = new T3.Group(); root.name = 'sceneC'; C.T3 = T3; C.root = root; C.ctx = ctx;
    const mat = {
      body: M.std(0x5d636b, 1, .4, { transparent: true, opacity: 1, envMapIntensity: .9 }),
      bodyTop: M.std(0x8a8f98, .85, .32, { transparent: true, opacity: 1 }),
      glass: new T3.MeshStandardMaterial({ color: 0xbfd6ff, metalness: .1, roughness: .12, transparent: true, opacity: .1, depthWrite: false, side: T3.DoubleSide }),
      rim: M.std(0xff7a3d, .05, .6, { emissive: 0x7a2400, emissiveIntensity: .55, transparent: true, opacity: 1 }),
      plate: M.std(0x5b6068, .75, .42, { side: T3.DoubleSide, transparent: true, opacity: 1 }),
      hole: new T3.MeshBasicMaterial({ color: 0x0b0d10 }),
      back: new T3.MeshBasicMaterial({ color: 0x141920, transparent: true, opacity: 0, depthWrite: false }),
      front: new T3.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 1 }),
      bead: new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, toneMapped: false }),
      streak: new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false })
    };
    C.mat = mat;
    /* inner body: warm grey with a rounded top */
    const prof = [[0, -.06], [RI, -.06], [RI, HT - .12], [RI - .04, HT - .02], [RI - .14, HT + .07], [RI * .6, HT + .14], [0, HT + .16]].map(p => new T3.Vector2(p[0], p[1]));
    const body = new T3.Mesh(new T3.LatheGeometry(prof, hi ? 96 : 64), mat.body); root.add(body); C.body = body;
    /* heat: a soft orange glow on the inner body over the burning height (fades in when lit) */
    { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 128, 0, 0);
      gr.addColorStop(0, 'rgba(255,120,40,.0)'); gr.addColorStop(.06, 'rgba(255,140,60,.9)'); gr.addColorStop(.35, 'rgba(255,90,20,.55)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
      const t = new T3.CanvasTexture(c); mat.heat = new T3.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false, side: T3.FrontSide });
      const hb = new T3.Mesh(new T3.CylinderGeometry(RI + .006, RI + .006, HT * .75, hi ? 96 : 64, 1, true), mat.heat); hb.position.y = HT * .375; root.add(hb); C.heat = hb; }
    /* outer glass wall: a quarter cut away toward the camera, with painted rims */
    const phiCam = Math.atan2(-Math.cos(35 * Math.PI / 180), Math.sin(35 * Math.PI / 180)); /* lathe φ: x = sin φ, z = cos φ */
    const cut = 1.0, phi0 = phiCam + cut / 2 + 0, phiL = TAU - cut;
    const wallG = new T3.LatheGeometry([new T3.Vector2(RO, -.02), new T3.Vector2(RO, HT)], hi ? 96 : 64, phi0, phiL);
    const wall = new T3.Mesh(wallG, mat.glass); root.add(wall); C.wall = wall;
    const rimG = new T3.Group(); root.add(rimG); C.rimG = rimG;
    [phi0, phi0 + phiL].forEach(ph => { const b = new T3.Mesh(new T3.BoxGeometry(.024, HT + .02, .024), mat.rim); b.position.set(RO * Math.sin(ph), HT / 2 - .01, RO * Math.cos(ph)); rimG.add(b); });
    { const tg = new T3.TorusGeometry(RO, .018, 6, hi ? 96 : 64, phiL); tg.rotateX(Math.PI / 2); tg.rotateY(phi0 - Math.PI / 2); const t1 = new T3.Mesh(tg, mat.rim); t1.position.y = HT; rimG.add(t1); const t2 = t1.clone(); t2.position.y = -.02; rimG.add(t2); }
    /* the painted channel surface (own grid so the unroll is exact) */
    const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH; C.cv = cv; C.g2 = cv.getContext('2d');
    const tex = new T3.CanvasTexture(cv); tex.encoding = T3.sRGBEncoding; tex.anisotropy = 4; C.tex = tex;
    const sg = new T3.BufferGeometry();
    const pos = new Float32Array((NI + 1) * (NJ + 1) * 3), uv = new Float32Array((NI + 1) * (NJ + 1) * 2), idx = [];
    for (let i = 0; i <= NI; i++) for (let j = 0; j <= NJ; j++) { const v = i * (NJ + 1) + j; uv[v * 2] = i / NI; uv[v * 2 + 1] = j / NJ; }
    for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) { const a = i * (NJ + 1) + j, b = a + NJ + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    sg.setIndex(idx); sg.setAttribute('position', new T3.BufferAttribute(pos, 3)); sg.setAttribute('uv', new T3.BufferAttribute(uv, 2));
    const smat = new T3.MeshBasicMaterial({ map: tex, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, toneMapped: false });
    const surf = new T3.Mesh(sg, smat); surf.renderOrder = 2; root.add(surf); C.surf = surf;
    /* dark backing that fades in when flat, so the painted picture reads like a diagram */
    const back = new T3.Mesh(new T3.PlaneGeometry(TAU * R + .3, HT + .3), mat.back); back.position.set(0, HT / 2, R - .06); back.renderOrder = 1; root.add(back); C.back = back;
    /* injector plate: a strip of quads (θ × radial) so it unrolls with the rest */
    const pg = new T3.BufferGeometry(); const pp = new Float32Array((NI + 1) * 2 * 3), pidx = [];
    for (let i = 0; i < NI; i++) { const a = i * 2; pidx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); }
    pg.setIndex(pidx); pg.setAttribute('position', new T3.BufferAttribute(pp, 3)); const plate = new T3.Mesh(pg, mat.plate); root.add(plate); C.plate = plate;
    /* 72 injector holes and their bead streams (fuel + air) */
    C.nHoles = 72; C.nBead = 4;
    const holes = new T3.InstancedMesh(new T3.CircleGeometry(.03, 10), mat.hole, C.nHoles); root.add(holes); C.holes = holes;
    const beads = new T3.InstancedMesh(new T3.SphereGeometry(.026, 6, 4), mat.bead, C.nHoles * C.nBead); beads.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(C.nHoles * C.nBead * 3), 3); root.add(beads); C.beads = beads;
    /* the front marker: white-hot bars, one per wave */
    C.fronts = []; const halo = new T3.MeshBasicMaterial({ color: 0xffb070, transparent: true, opacity: .35, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false });
    for (let k = 0; k < 3; k++) { const f = new T3.Mesh(new T3.BoxGeometry(.06, 1, .06), mat.front); f.renderOrder = 3; const hl = new T3.Mesh(new T3.CylinderGeometry(.13, .13, 1.08, 12, 1, true), halo); hl.renderOrder = 3; f.add(hl); root.add(f); C.fronts.push(f); }
    if (hi) { C.light = new T3.PointLight(0xffd2a0, 0, 3.2, 2); root.add(C.light); }
    /* exhaust streaks leaving the top */
    C.nS = Math.round(110 * Math.max(.5, tk));
    const sgeo = new T3.BoxGeometry(1, 1, 1); sgeo.translate(.5, 0, 0);
    const streaks = new T3.InstancedMesh(sgeo, mat.streak, C.nS); streaks.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(C.nS * 3), 3); root.add(streaks); C.streaks = streaks;
    C.sp = []; for (let i = 0; i < C.nS; i++) C.sp.push({ th: Math.random() * TAU, y: HT + Math.random() * 1.0, r: lerp(RI + .03, RO - .03, Math.random()), v: .6 + Math.random() * .5 });
    /* framing box for the self-test */
    C.frame = new T3.Mesh(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ visible: false })); root.add(C.frame); root.userData.frame = C.frame;
    C.built = true; C.k = st.unroll ? 1 : 0; C.lastK = -1;
    placeGeometry(C.k);
    return root;
  }

  /* place every unrolling piece for unroll k */
  const tmp = [0, 0, 0];
  function placeGeometry(k) {
    if (!C.built) return; const T3 = C.T3;
    const pa = C.surf.geometry.attributes.position.array;
    for (let i = 0; i <= NI; i++) for (let j = 0; j <= NJ; j++) { const v = (i * (NJ + 1) + j) * 3; U(i / NI * TAU, j / NJ * HT, R, k, tmp); pa[v] = tmp[0]; pa[v + 1] = tmp[1]; pa[v + 2] = tmp[2]; }
    C.surf.geometry.attributes.position.needsUpdate = true; C.surf.geometry.computeBoundingSphere();
    const pp = C.plate.geometry.attributes.position.array;
    for (let i = 0; i <= NI; i++) { U(i / NI * TAU, -.012, RI, k, tmp); pp.set(tmp, i * 6); U(i / NI * TAU, -.012, RO, k, tmp); pp.set(tmp, i * 6 + 3); }
    C.plate.geometry.attributes.position.needsUpdate = true; C.plate.geometry.computeVertexNormals(); C.plate.geometry.computeBoundingSphere();
    const m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler();
    for (let i = 0; i < C.nHoles; i++) { const th = (i + .5) / C.nHoles * TAU; U(th, -.006, R, k, tmp); e.set(-Math.PI / 2, 0, 0); q.setFromEuler(e); m.compose(new T3.Vector3(tmp[0], tmp[1], tmp[2]), q, new T3.Vector3(1, 1, 1)); C.holes.setMatrixAt(i, m); }
    C.holes.instanceMatrix.needsUpdate = true;
    /* walls fade as the ring opens */
    const op = 1 - ss(.05, .55, k);
    C.body.visible = C.wall.visible = C.rimG.visible = op > .01; if (C.heat) C.heat.visible = op > .01;
    [C.mat.body, C.mat.rim].forEach(mm => { mm.opacity = op; mm.transparent = op < .999; mm.depthWrite = op >= .999; });
    C.mat.glass.opacity = .1 * op;
    C.mat.back.opacity = .92 * ss(.5, 1, k); C.back.visible = k > .5;
    /* framing box */
    if (k > .5) { C.frame.scale.set(TAU * R, HT + .3, .4); C.frame.position.set(0, HT / 2 + .1, R); }
    else { C.frame.scale.set(2 * RO, HT + .4, 2 * RO); C.frame.position.set(0, HT / 2, 0); }
    C.lastK = k;
  }

  function apply(st, prev, ctx) {
    if (!C.built) return;
    if (prev.lit === false && st.lit) { C.born = 1; C.th0 = st.spark == null ? SPARK : st.spark; C.travelled = 0; C.flash = 1; }
    if (st.lit === false) { C.travelled = 0; }
    if (prev.waves != null && prev.waves !== st.waves) C.travelled = 99;
    if (st.step != null && prev.step != null && st.step !== prev.step) { C.th0 = wrap(C.th0 + TAU / 8 * (st.step - prev.step)); C.travelled = Math.min(99, C.travelled + TAU / 8); }
    C.dirtyPaint = true;
  }

  function paint(st) {
    const r = P3.paintRDE(C.g2, TW, TH, { n: st.waves || 1, inj: st.inj, th0: C.th0, fuel: st.fuel, lit: st.lit !== false, travelled: C.travelled });
    C.tex.needsUpdate = true; C.fillFrac = r.h;
  }

  function update(dt, t, st, ctx) {
    if (!C.built) return false;
    const T3 = C.T3, rm = ctx.rm, n = st.waves || 1;
    let busy = false;
    /* unroll tween (900 ms; reduced motion: cut) */
    const kT = st.unroll ? 1 : 0;
    if (C.k !== kT) { C.k = rm ? kT : clamp(C.k + Math.sign(kT - C.k) * dt / .9, 0, 1); busy = true; }
    const k = ss(0, 1, C.k);
    if (Math.abs(k - C.lastK) > 1e-4) placeGeometry(k);
    const run = !rm && !st.paused && st.lit !== false;
    const om = TAU / P3.rde.lapScreen;
    if (run) { C.travelled = Math.min(99, C.travelled + om * dt); C.real = wrap((C.real == null ? C.th0 : C.real) + om * dt); }
    /* flat view is drawn in the wave's own frame (the classic steady picture): the wave eases to a fixed
       place while the ring opens, then stays there while the gas keeps flowing through it */
    if (kT === 1 || C.k > 0) {
      if (C.k < 1 && kT === 1 && C.ease == null) { let d = wrap(TH_FLAT - C.th0); if (d < 1.2) d += TAU; C.ease = { a: C.th0, d }; }
      if (C.ease && kT === 1) C.th0 = wrap(C.ease.a + C.ease.d * ss(0, 1, C.k));
      if (C.k >= 1) { C.th0 = TH_FLAT; C.ease = null; }
      if (kT === 0) { C.ease = null; if (run) C.th0 = wrap(C.th0 + om * dt); }
    } else if (run) C.th0 = wrap(C.th0 + om * dt);
    if (C.k === 0) C.real = C.th0;
    P3.rde.live = { th0: C.real == null ? C.th0 : C.real, n, lit: st.lit !== false, travelled: C.travelled, omega: om, t };
    if (run || C.dirtyPaint || st.lit === false) { paint(st); C.dirtyPaint = false; }
    const hF = (C.fillFrac || .32) * HT;
    /* front bars */
    const sp = TAU / n;
    C.fronts.forEach((f, i) => {
      const on = st.lit !== false && i < n && !(n === 1 && false);
      f.visible = on; if (!on) return;
      const th = wrap(C.th0 + i * sp); U(th, hF / 2, R, k, tmp); f.position.set(tmp[0], tmp[1], tmp[2]); f.scale.set(1, hF, 1);
    });
    if (C.mat.heat) { const tgt = st.lit === false ? 0 : .28 * (1 - k); C.mat.heat.opacity += (tgt - C.mat.heat.opacity) * (rm ? 1 : Math.min(1, dt * 3)); if (Math.abs(tgt - C.mat.heat.opacity) > .002) busy = true; }
    if (C.light) { const th = C.th0; U(th, hF * .6, R - .05, k, tmp); C.light.position.set(tmp[0], tmp[1], tmp[2]); C.flash = Math.max(0, (C.flash || 0) - dt * 1.5); C.light.intensity = st.lit === false ? 0 : 2.4 + 6 * C.flash; }
    /* injector beads: they only flow where the plenum pressure has recovered behind the wave */
    {
      const m = new T3.Matrix4(), col = C.beads.instanceColor.array; let b = 0;
      const fuelC = st.fuel === 'kerosene' ? [.91, .76, .42] : [.56, .94, .88], airC = [.25, .61, 1];
      C.bt = (C.bt || 0) + (rm ? 0 : dt);
      for (let i = 0; i < C.nHoles; i++) {
        const th = (i + .5) / C.nHoles * TAU;
        let f = 1;
        if (st.lit !== false) { let dmin = 9; for (let w = 0; w < n; w++) { const d = wrap(C.th0 + w * sp - th); dmin = Math.min(dmin, d); } /* dmin: how far the wave has gone past this hole */ f = ss(.04, .3, dmin / sp); }
        for (let j = 0; j < C.nBead; j++) {
          const u = ((C.bt * (.9 + .3 * (st.inj || 1)) + j / C.nBead + i * .37) % 1);
          const y = u * hF * .95 * f + .02, rr = lerp(RI + .05, RO - .05, ((i * 7 + j * 3) % 5) / 4);
          U(th + (j % 2 ? .012 : -.012), y, rr, k, tmp);
          const s = f < .05 ? 0.001 : (1 - u * .5);
          m.makeScale(s, s, s); m.setPosition(tmp[0], tmp[1], tmp[2]); C.beads.setMatrixAt(b, m);
          const c = j % 2 ? airC : fuelC; col[b * 3] = c[0]; col[b * 3 + 1] = c[1]; col[b * 3 + 2] = c[2]; b++;
        }
      }
      C.beads.instanceMatrix.needsUpdate = true; C.beads.instanceColor.needsUpdate = true;
      busy = busy || !rm;
    }
    /* exhaust: up and spinning (the oblique shock leaves a swirl) */
    {
      const m = new T3.Matrix4(), q = new T3.Quaternion(), v = new T3.Vector3(), s = new T3.Vector3(), a = [0, 0, 0], bb = [0, 0, 0], col = C.streaks.instanceColor.array;
      const lit = st.lit !== false;
      const swirl = .22;
      for (let i = 0; i < C.nS; i++) {
        const p = C.sp[i];
        if (!rm && lit) { p.y += p.v * dt * 1.6; p.th = wrap(p.th + swirl * p.v * dt * 1.6 / R); }
        if (p.y > HT + 1.0) { p.y = HT + .02; p.th = Math.random() * TAU; }
        const age = (p.y - HT) / 1.0;
        U(p.th, p.y, p.r, k, a); U(p.th + swirl * .25 / R, p.y + .25, p.r, k, bb);
        const dir = v.set(bb[0] - a[0], bb[1] - a[1], bb[2] - a[2]).normalize();
        q.setFromUnitVectors(new T3.Vector3(1, 0, 0), dir);
        const len = lit ? .05 + .09 * p.v : .001;
        s.set(len, .014, .014); m.compose(new T3.Vector3(a[0], a[1], a[2]), q, s); C.streaks.setMatrixAt(i, m);
        const c = P3.rampK(lerp(1500, 650, age)); const f = lit ? Math.pow(1 - age, 2) * .7 : 0;
        col[i * 3] = c[0] * f; col[i * 3 + 1] = c[1] * f; col[i * 3 + 2] = c[2] * f;
      }
      C.streaks.instanceMatrix.needsUpdate = true; C.streaks.instanceColor.needsUpdate = true;
    }
    return busy || run;
  }

  /* ---------- poses ---------- */
  const poses = {
    ring: { az: 35, el: 20, w: 4.8, h: 4.4, t: [0, 1.6, 0], fit: 'frame', p: { az: 35, el: 20, w: 4.0, h: 4.8, t: [0, 1.75, 0] } },
    low: { az: 35, el: 14, w: 5.4, h: 3.8, t: [0, 1.2, 0], fit: 'frame', p: { w: 4.2, h: 4.6, t: [0, 1.4, 0] } },
    top: { az: 35, el: 62, w: 4.4, h: 4.4, t: [0, 1.2, 0], fit: 'frame', p: { w: 4.2, h: 4.4 } },
    flat: { az: 90, el: 0, w: 10.4, h: 3.8, t: [0, 1.55, R], fit: 'frame', p: { w: 9.8, h: 4.2, t: [0, 1.55, R] } }
  };
  function autoPose(name, st, prev) {
    if (st.unroll && name !== 'flat') return 'flat';
    if (!st.unroll && name === 'flat' && prev && prev.unroll) return 'ring';
    return null;
  }

  /* ---------- labels ---------- */
  function labels(st) {
    const n = st.waves || 1, sp = TAU / n, k = C.built ? ss(0, 1, C.k) : (st.unroll ? 1 : 0);
    const hF = (P3.rde.fill(st.inj || 1, n)) * HT, th = C.th0, D = P3.rde.D(st.fuel), flat = k > .5;
    const at = (a, y, r) => U(wrap(a), y, r == null ? R : r, k, [0, 0, 0]);
    const lit = st.lit !== false;
    const out = [];
    if (lit) out.push({ id: 'front', text: 'Detonation front', sub: `about ${M12.fmtInt(Math.round(D / 10) * 10)} m/s`, at: at(th, hF * .55), prio: 9, hot: true });
    out.push({ id: 'fresh', text: lit ? 'Fresh fuel + air' : 'Fresh fuel + air, waiting', at: at(lit ? th + sp * .22 : SPARK + .5, hF * (lit ? .45 : .5)), prio: 8, side: flat ? 'below' : undefined });
    if (lit) out.push({ id: 'burned', text: 'Burned gas, high pressure', at: at(th - sp * .1, hF * 1.5), prio: 6, side: 'left' });
    if (lit) out.push({ id: 'shock', text: 'Trailing shock', at: at(th - .55 * Math.cos(55 * Math.PI / 180) * 1.0 / R, hF + .45), prio: 5, side: 'left' });
    if (lit) out.push({ id: 'slip', text: 'Slip line', at: at(th - sp * .3, hF * 1.25), prio: 4 });
    out.push({ id: 'exhaust', text: 'Exhaust leaves upward, spinning', at: at(th - sp * .55, HT + .6), prio: 6 });
    out.push({ id: 'inj', text: 'Injector plate: refills in a ten-thousandth of a second', at: at(SPARK + .7, 0, RO), prio: 7, side: 'below' });
    out.push({ id: 'wall', text: 'Outer wall: the hottest wall in propulsion', at: [RO * Math.sin(-1.87), HT * .8, RO * Math.cos(-1.87)], prio: 6 });
    out.push({ id: 'novalve', text: 'No valves, no spark after the first', at: [0, HT + .16, 0], prio: 5 });
    if (!lit) out.push({ id: 'spark', text: P3.lightRing ? 'Spark here: tap to light' : 'Spark here', at: at(SPARK, .25), prio: 9, hot: true, act: P3.lightRing ? () => P3.lightRing && P3.lightRing() : null });
    return out;
  }
  function describe(st) {
    const n = st.waves || 1, f = P3.rde.freq(n, st.fuel);
    if (st.lit === false) return 'The ring is filled with fresh fuel and air, waiting for a spark.';
    return `${n} detonation wave${n > 1 ? 's' : ''} racing round the ring at about ${Math.round(P3.rde.D(st.fuel))} metres per second, ${Math.round(f)} passes a second at the wall.${st.unroll ? ' The ring is unrolled flat.' : ''}`;
  }

  /* ---------- 2D fallback: the unwrapped canvas plus a small top view with a moving dot ---------- */
  function box2D(st, pose) { return pose === 'flat' || st.unroll ? [-5.0, -.6, 10.0, 4.2] : [-2.2, -.6, 4.4, 4.6]; }
  let flatCv = null;
  function draw2D(G, st, info) {
    const ns = 'http://www.w3.org/2000/svg', add = (tag, a, par) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); (par || G).appendChild(e); return e; };
    const n = st.waves || 1;
    /* time-based wave angle (the 3D update loop is not running here) */
    if (!info.rm && !st.paused && st.lit !== false) { const om = TAU / P3.rde.lapScreen; C.th0 = wrap((info.t * om) + (C.off2d || 0)); C.travelled = 99; }
    P3.rde.live = { th0: C.th0, n, lit: st.lit !== false, travelled: 99, omega: TAU / P3.rde.lapScreen, t: info.t };
    flatCv = flatCv || Object.assign(document.createElement('canvas'), { width: 512, height: 256 });
    P3.paintRDE(flatCv.getContext('2d'), 512, 256, { n, inj: st.inj, th0: C.th0, fuel: st.fuel, lit: st.lit !== false, travelled: 99 });
    const flat = st.unroll;
    const w = flat ? TAU * R : 4.0, x0 = -w / 2;
    /* the image is drawn in a flipped group so it is not upside down (the world group has y up) */
    const gimg = add('g', { transform: `translate(${x0},${HT}) scale(1,-1)` });
    add('rect', { x: 0, y: 0, width: w, height: HT, fill: '#0e1116' }, gimg);
    const img = add('image', { x: 0, y: 0, width: w, height: HT, preserveAspectRatio: 'none' }, gimg);
    img.setAttributeNS('http://www.w3.org/1999/xlink', 'href', flatCv.toDataURL());
    add('rect', { x: x0, y: -.06, width: w, height: .06, fill: '#5b6068' });
    if (!flat) { /* small top view of the ring with a dot per wave */
      const cx = 0, cy = HT + .75, rr = .55;
      add('circle', { cx, cy, r: rr, fill: 'none', stroke: '#9aa0a8', 'stroke-width': .06 });
      for (let k = 0; k < n; k++) { const a = C.th0 + k * TAU / n; add('circle', { cx: cx + rr * Math.cos(a), cy: cy + rr * Math.sin(a), r: .09, fill: '#fff1d6' }); }
    }
  }

  M12.scene('C', {
    title: 'The detonation ring',
    defaults: { waves: 1, inj: 1, fuel: 'H2', unroll: 0, paused: false, lit: true, spark: SPARK, step: 0 },
    build, apply, update, poses, autoPose, labels, describe, box2D, draw2D,
    animates2D: st => st.lit !== false && !st.paused,
    U, SPARK,
    parts: [['Detonation front', 'n9', 'intuition'], ['Injector plate', 'n9', 'engine'], ['Fresh mixture', 'n9', 'intuition'], ['Detonation ring (rotating detonation engine)', 'n9', 'hook'], ['Trailing shock', 'n9', 'intuition'], ['Outer wall', 'n9', 'engine']]
  });
})();
