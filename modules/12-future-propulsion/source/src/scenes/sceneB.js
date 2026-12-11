/* =====================================================================
   Scene B: the glass aircraft                               spec §5.4
   An x-ray regional airliner. Phase 1: airframe, cabin, wing fuel, two
   propulsors, n1 trails. Phase 2 (this file): the power trains of n4/n5/
   n8 with animated carrier beads, the battery bank that eats seat rows,
   the LH2 tank (n7) with insulation, frost and vent, distributed props
   with blown slipstreams and a shrinking wing (n12), the tail BLI fan
   with its wake, and the one-motor-out yaw arrow.
   Axes: x from the nose toward the tail, y up, z spanwise (+z = right
   wing as drawn).
   state (see defaults at the bottom): n1 { saf, co2, contrail, lower,
   fuel, trails }, power train { pt, pw, turb, motorKW, battKg, xray,
   lit }, hydrogen { h2, tankL, ins, frost, vent, slab, rows }, n12
   { N, d, blow, chord, fold, bli, slow, fail }, labels { lt, acts }.
   ===================================================================== */
(function () {
  const P = window.PHYS, clamp = P.clamp, lerp = P.lerp, ss = P.smoothstep, TAU = Math.PI * 2;
  const B = { built: false };
  const L = 27, RF = 1.45, XW = 10.6, YW = 1.35, ENG = [[9.6, 1.0, 4.1], [9.6, 1.0, -4.1]];
  const ROW0 = 5.6, PITCH = .82, NROW = 13;
  const COL = { h2: 0x8ff0e0, el: 0xb79cff, ker: 0xe8c26a, metal: 0xb3aca0, air: 0x3f9cff };
  const rFus = x => x < 4 ? RF * Math.sqrt(1 - Math.pow(1 - x / 4, 2)) : x < 20 ? RF : RF * (1 - .78 * ss(20, 27, x));
  const yFus = x => x > 20 ? .55 * ss(20, 27, x) : 0; /* tail sweeps up */
  const leX = z => XW + .8 * Math.abs(z) / 13.5; /* wing leading edge */
  const chordAt = z => lerp(3.0, 1.6, Math.abs(z) / 13.5);

  /* power-train modes: which parts are shown */
  const MODES = {
    none: [], conv: ['turb', 'gear', 'wfuel'], parallel: ['turb', 'gear', 'motor', 'inv', 'batt', 'wfuel'],
    series: ['tailT', 'gen', 'motor', 'inv', 'batt', 'wfuel'], turbo: ['tailT', 'gen', 'motor', 'inv', 'wfuel'],
    elec: ['motor', 'inv', 'batt'], fc: ['stack', 'comp', 'rad', 'motor', 'inv', 'lh2', 'batt'], h2burn: ['turb', 'gear', 'lh2', 'hx']
  };
  const PW0 = {
    none: {}, conv: { ker: 1, shaft: 1 }, parallel: { ker: .75, shaft: 1, el: .45, batt: .45 },
    series: { ker: 1, gen: 1, el: 1, batt: .25 }, turbo: { ker: 1, gen: 1, el: 1 },
    elec: { el: 1, batt: 1 }, fc: { h2: .8, fcel: 1, el: 1, batt: .15 }, h2burn: { h2: 1, shaft: 1 }
  };

  function build(ctx, st) {
    const T3 = ctx.T3, M = ctx.mats, hi = ctx.tier === 'high';
    const root = new T3.Group(); root.name = 'sceneB'; B.T3 = T3; B.root = root;
    const air = new T3.Group(); root.add(air); B.air = air;
    /* ---------------- materials: pearl paint (clear-coated, as the tree's nacelle), dark cabin, fresnel glass ---------------- */
    const paint = new T3.MeshPhysicalMaterial({ color: 0xd2d7de, metalness: .05, roughness: .42, clearcoat: .6, clearcoatRoughness: .25, envMapIntensity: 1.1 });
    const paint2 = new T3.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: .1, roughness: .45, clearcoat: .4, clearcoatRoughness: .3, envMapIntensity: 1 });
    const inner = new T3.MeshStandardMaterial({ color: 0x2a2f37, roughness: .85, metalness: 0, side: T3.BackSide });
    const cutM = new T3.MeshStandardMaterial({ color: 0xff6a26, emissive: 0xff4f00, emissiveIntensity: .35, roughness: .6, metalness: 0, side: T3.DoubleSide });
    const fres = (c, a0, a1) => new T3.ShaderMaterial({
      uniforms: { uC: { value: new T3.Color(c) }, uA0: { value: a0 }, uA1: { value: a1 }, uK: { value: 1 } },
      vertexShader: '#include <clipping_planes_pars_vertex>\nvarying vec3 vN;varying vec3 vV;void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mvPosition.xyz);gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}',
      fragmentShader: '#include <clipping_planes_pars_fragment>\nuniform vec3 uC;uniform float uA0;uniform float uA1;uniform float uK;varying vec3 vN;varying vec3 vV;void main(){\n#include <clipping_planes_fragment>\nfloat f=1.0-abs(dot(normalize(vN),normalize(vV)));f=f*f*f;gl_FragColor=vec4(uC*(0.6+0.8*f),(uA0+(uA1-uA0)*f)*uK);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}',
      transparent: true, depthWrite: false, side: T3.DoubleSide, clipping: true });
    const glass = fres(0xcfe2ff, .035, .55);
    B.mat = { paint, paint2, inner, cutM, glass, fres };
    const add = c => new T3.MeshBasicMaterial({ color: c, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false });
    const emi = (c, k, o) => new T3.MeshStandardMaterial(Object.assign({ color: c, emissive: c, emissiveIntensity: k == null ? .35 : k, roughness: .45, metalness: .15 }, o || {}));
    /* livery: windows, windscreen and a cheat line painted on a canvas mapped u = x / L, v = angle round the body */
    {
      const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 512; const c2 = cv.getContext('2d');
      c2.fillStyle = '#ffffff'; c2.fillRect(0, 0, 2048, 512);
      const X = x => x / L * 2048, V = a => ((a / TAU) + .5) * 512; /* a = 0 at the top, +π/2 on the +z side */
      [1, -1].forEach(s => {
        c2.fillStyle = '#9fb0c4'; c2.fillRect(X(2.6), V(s * 1.62) - 3, X(24) - X(2.6), 6); /* cheat line */
        c2.fillStyle = '#2b333d';
        for (let r = 0; r < 14; r++) { const x = 5.25 + r * .82; c2.beginPath(); c2.roundRect ? c2.roundRect(X(x) - 7, V(s * 1.2) - 11, 14, 22, 6) : c2.rect(X(x) - 7, V(s * 1.2) - 11, 14, 22); c2.fill(); }
        c2.fillStyle = '#8d97a3'; c2.fillRect(X(3.4), V(s * 1.25) - 22, 26, 44); /* door */
      });
      c2.fillStyle = '#232a33'; /* windscreen */
      c2.beginPath(); c2.moveTo(X(1.15), V(-.95)); c2.lineTo(X(2.35), V(-.75)); c2.lineTo(X(2.35), V(.75)); c2.lineTo(X(1.15), V(.95)); c2.closePath(); c2.fill();
      const tex = new T3.CanvasTexture(cv); tex.anisotropy = 4; if (T3.sRGBEncoding) tex.encoding = T3.sRGBEncoding;
      B.livery = paint.clone(); B.livery.map = tex;
    }
    /* ---------------- fuselage: a parametric shell with a cut-away window on the viewer's side ---------------- */
    const A0 = -.42, A1 = 2.42; /* window: from just past the crown, round the +z side, to below the floor */
    function fusGeo(x0, x1, part, k) { /* part: 'shell' (all but the window), 'win' (window only); k: radius factor */
      const xs = [], as = [];
      for (let i = 0; i <= 110; i++) { const u = i / 110, x = L * (u < .2 ? .2 * Math.pow(u / .2, 1.6) : u); xs.push(x); }
      xs.push(x0, x1); xs.sort((a, b) => a - b);
      for (let j = 0; j <= 64; j++) as.push(-Math.PI + TAU * j / 64);
      as.push(A0, A1); as.sort((a, b) => a - b);
      const pos = [], uv = [], idx = [], nx = xs.length, na = as.length;
      xs.forEach(x => as.forEach(a => { const r = Math.max(.015, rFus(x)) * k; pos.push(x, Math.cos(a) * r + yFus(x), Math.sin(a) * r); uv.push(x / L, (a / TAU) + .5); }));
      for (let i = 0; i < nx - 1; i++) for (let j = 0; j < na - 1; j++) {
        const xm = (xs[i] + xs[i + 1]) / 2, am = (as[j] + as[j + 1]) / 2, inWin = xm > x0 && xm < x1 && am > A0 && am < A1;
        if ((part === 'win') !== inWin) continue;
        const p = i * na + j; idx.push(p, p + 1, p + na, p + 1, p + na + 1, p + na);
      }
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    function cutGeo(x0, x1) { /* the cut faces: a 6 cm thick rim round the window, coloured like the tree's cut faces */
      const pos = [], idx = []; const T = .955;
      const quad = (a, b) => { const n = pos.length / 3; pos.push(...a[0], ...a[1], ...b[0], ...b[1]); idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); };
      const P = (x, a, k) => { const r = rFus(x) * k; return [x, Math.cos(a) * r + yFus(x), Math.sin(a) * r]; };
      const N = 40;
      [A0, A1].forEach(a => { for (let i = 0; i < N; i++) { const xa = lerp(x0, x1, i / N), xb = lerp(x0, x1, (i + 1) / N); quad([P(xa, a, 1), P(xa, a, T)], [P(xb, a, 1), P(xb, a, T)]); } });
      [x0, x1].forEach(x => { for (let i = 0; i < 24; i++) { const aa = lerp(A0, A1, i / 24), ab = lerp(A0, A1, (i + 1) / 24); quad([P(x, aa, 1), P(x, aa, T)], [P(x, ab, 1), P(x, ab, T)]); } });
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
    }
    B.fusGeo = fusGeo; B.cutGeo = cutGeo;
    B.shell = new T3.Mesh(new T3.BufferGeometry(), B.livery); air.add(B.shell);
    B.shellIn = new T3.Mesh(new T3.BufferGeometry(), inner); air.add(B.shellIn);
    B.winPaint = new T3.Mesh(new T3.BufferGeometry(), B.livery.clone()); B.winPaint.material.transparent = true; air.add(B.winPaint);
    B.winGlass = new T3.Mesh(new T3.BufferGeometry(), glass); B.winGlass.renderOrder = 3; air.add(B.winGlass);
    B.cut = new T3.Mesh(new T3.BufferGeometry(), cutM); air.add(B.cut);
    B.cutK = 0; B.winKey = '';
    /* aerofoil surface builder: chord along x (from 0 at the leading edge), thickness y, span z or y */
    const yt = (u, th) => th * 5 * (.2969 * Math.sqrt(u) - .126 * u - .3516 * u * u + .2843 * u ** 3 - .1036 * u ** 4);
    function surface(span, c0, c1, sweep, th, axis, mirror) {
      const s = new T3.Shape(); const n = 16;
      for (let i = 0; i <= n; i++) { const u = Math.pow(1 - i / n, 1.6); s[i ? 'lineTo' : 'moveTo'](u, yt(u, th)); }
      for (let i = 1; i <= n; i++) { const u = Math.pow(i / n, 1.6); s.lineTo(u, -yt(u, th)); }
      const g = new T3.ExtrudeGeometry(s, { depth: span, bevelEnabled: false, steps: 8, curveSegments: 4 });
      if (mirror) g.translate(0, 0, -span / 2);
      const pa = g.attributes.position.array;
      for (let i = 0; i < pa.length; i += 3) { const sp = mirror ? Math.abs(pa[i + 2]) / (span / 2) : pa[i + 2] / span; const c = lerp(c0, c1, sp); pa[i] = pa[i] * c + sweep * sp; pa[i + 1] *= c; }
      if (axis === 'y') g.rotateX(-Math.PI / 2);
      g.computeVertexNormals();
      return g;
    }
    /* ---------------- wing in a group at the root leading edge, so scale.x shrinks the chord (n12) ---------------- */
    const wingG = new T3.Group(); wingG.position.set(XW, YW, 0); air.add(wingG); B.wingG = wingG;
    const wg = surface(27, 3.0, 1.6, .8, .14, 'z', true);
    B.wingMesh = new T3.Mesh(wg, paint); wingG.add(B.wingMesh); B.wingGlass = fres(0xd6e6ff, .07, .62); B.wingGlass.depthWrite = false;
    B.ghost = new T3.LineSegments(new T3.EdgesGeometry(wg, 20), new T3.LineBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: .55 })); B.ghost.position.copy(wingG.position); B.ghost.visible = false; air.add(B.ghost);
    /* T-tail; the fin gets its own material so a failed motor can light it */
    B.finMat = paint.clone(); B.finMat.emissive = new T3.Color(0xff4f00); B.finMat.emissiveIntensity = 0;
    const fg = surface(4.0, 3.2, 1.8, 2.2, .12, 'y'); const fin = new T3.Mesh(fg, B.finMat); fin.position.set(22.6, .9, 0); air.add(fin);
    const hg = surface(9, 1.9, 1.0, .9, .1, 'z', true); const ht = new T3.Mesh(hg, paint); ht.position.set(24.4, 4.85, 0); air.add(ht);
    /* wing-to-body fairing and the belly fairing for the landing gear */
    { const g = new T3.SphereGeometry(1, 24, 12); g.scale(2.6, .55, 1.25); const m = new T3.Mesh(g, paint2); m.position.set(12.3, -1.2, 0); air.add(m); B.belly = m; }
    /* ---------------- cabin: floor, 13 rows × 4 seats, removable from the back ---------------- */
    {
      const seatG = mergeGeo(T3, [new T3.BoxGeometry(.46, .16, .44).translate(0, -.12, 0), new T3.BoxGeometry(.1, .52, .44).translate(.2, .14, 0)]);
      B.seats = new T3.InstancedMesh(seatG, new T3.MeshStandardMaterial({ color: 0x6f86a6, roughness: .6, metalness: 0 }), 52); air.add(B.seats);
      const fl = new T3.Mesh(new T3.BoxGeometry(17.2, .05, 2.75), new T3.MeshStandardMaterial({ color: 0x4a515c, roughness: .9, transparent: true, opacity: .55, depthWrite: false })); fl.position.set(12.0, -.66, 0); air.add(fl); B.floor = fl;
      B.seatK = new Float32Array(NROW).fill(1);
    }
    /* ---------------- wing fuel: a cut-away panel in the upper skin over each wing tank (inside the wing group) ---------------- */
    {
      B.fuelMat = new T3.MeshStandardMaterial({ color: 0xd8b25a, emissive: 0xd8b25a, emissiveIntensity: .45, roughness: .35, metalness: 0, transparent: true, side: T3.DoubleSide });
      const pos = [], idx = [], ln = [];
      const S = (z, u) => { const sp = Math.abs(z) / 13.5, c = lerp(3.0, 1.6, sp); return [u * c + .8 * sp, yt(u, .14) * c + .012, z]; };
      [1, -1].forEach(sd => {
        const n0 = pos.length / 3, NZ = 10, NU = 8, z0 = 1.75, z1 = 8.2, u0 = .14, u1 = .62;
        for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NU; j++) pos.push(...S(sd * lerp(z0, z1, i / NZ), lerp(u0, u1, j / NU)));
        for (let i = 0; i < NZ; i++) for (let j = 0; j < NU; j++) { const p = n0 + i * (NU + 1) + j; idx.push(p, p + 1, p + NU + 1, p + 1, p + NU + 2, p + NU + 1); }
        const ring = []; for (let j = 0; j <= NU; j++) ring.push(S(sd * z0, lerp(u0, u1, j / NU))); for (let i = 1; i <= NZ; i++) ring.push(S(sd * lerp(z0, z1, i / NZ), u1)); for (let j = NU - 1; j >= 0; j--) ring.push(S(sd * z1, lerp(u0, u1, j / NU))); for (let i = NZ - 1; i >= 0; i--) ring.push(S(sd * lerp(z0, z1, i / NZ), u0));
        for (let k = 0; k < ring.length - 1; k++) ln.push(...ring[k], ...ring[k + 1]);
      });
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      B.fuelPanel = new T3.Mesh(g, B.fuelMat); wingG.add(B.fuelPanel);
      const lg = new T3.BufferGeometry(); lg.setAttribute('position', new T3.Float32BufferAttribute(ln, 3));
      B.fuelEdge = new T3.LineSegments(lg, new T3.LineBasicMaterial({ color: 0xff4f00, transparent: true, opacity: .6 })); wingG.add(B.fuelEdge);
      B.fuel = [B.fuelPanel];
    }
    /* ---------------- two big nacelles (N = 2): paint, or fresnel glass when the power train is shown ---------------- */
    {
      const np = []; for (let i = 0; i <= 24; i++) { const t = i / 24; np.push(new T3.Vector2(Math.max(.05, .5 * Math.sin(Math.PI * Math.min(1, t * 1.6) / 2) * (1 - .6 * ss(.55, 1, t))), 3.6 * t)); }
      const ng = new T3.LatheGeometry(np, 40); ng.rotateZ(-Math.PI / 2);
      B.nacPaint = paint; B.nacGlass = fres(0xcfe2ff, .05, .6);
      B.nacs = ENG.map(p => { const n = new T3.Mesh(ng, paint); n.position.set(p[0] + .15, p[1], p[2]); air.add(n); return n; });
      /* pylon fairing from wing to nacelle */
      B.pylons = ENG.map(p => { const m = new T3.Mesh(new T3.BoxGeometry(1.6, .3, .14), paint); m.position.set(p[0] + 1.6, p[1] + .32, p[2]); air.add(m); return m; });
    }
    /* ---------------- propellers: one instanced system for 2 to 16 props (+2 wingtip cruise props) ---------------- */
    {
      const NP = 18, NB = 6; B.NP = NP; B.NB = NB;
      const bg = new T3.BoxGeometry(.035, 1, .2, 1, 6, 1); /* unit blade, hub at y = 0, tip at y = 1 */
      { const pa = bg.attributes.position.array; for (let i = 0; i < pa.length; i += 3) { const y = pa[i + 1] + .5; const c = lerp(1, .42, y), tw = lerp(.55, .15, y); const x = pa[i], z = pa[i + 2] * c; pa[i] = x * Math.cos(tw) - z * Math.sin(tw); pa[i + 2] = x * Math.sin(tw) + z * Math.cos(tw); pa[i + 1] = .12 + y * .88; } bg.computeVertexNormals(); }
      B.blades = new T3.InstancedMesh(bg, M.std(0x2b2f36, .3, .5), NP * NB); B.blades.frustumCulled = false; air.add(B.blades);
      B.spin = new T3.InstancedMesh(new T3.SphereGeometry(.22, 16, 10), B.mat.paint, NP); B.spin.frustumCulled = false; air.add(B.spin);
      const pod = new T3.CylinderGeometry(.16, .1, 1.3, 16); pod.rotateZ(Math.PI / 2); pod.translate(.6, 0, 0);
      B.pods = new T3.InstancedMesh(pod, B.mat.paint, NP); B.pods.frustumCulled = false; air.add(B.pods);
      B.propAng = new Float32Array(NP);
      B.props = []; /* [{x,y,z,d,on,fold,big}] filled in layoutProps */
    }
    /* ---------------- n12: slipstreams, lift arrows ---------------- */
    {
      const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const c2 = cv.getContext('2d');
      const gr = c2.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(143,208,255,0)'); gr.addColorStop(.5, 'rgba(190,230,255,1)'); gr.addColorStop(1, 'rgba(143,208,255,0)');
      c2.fillStyle = gr; c2.fillRect(0, 0, 64, 128);
      for (let i = 0; i < 9; i++) { c2.fillStyle = 'rgba(255,255,255,.35)'; c2.fillRect(8 + i * 6, 0, 1.5, 128); }
      const tex = new T3.CanvasTexture(cv); tex.wrapT = T3.RepeatWrapping;
      B.slipMat = new T3.MeshBasicMaterial({ map: tex, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, opacity: 0, toneMapped: false });
      const pg = new T3.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2); pg.rotateY(Math.PI / 2); pg.translate(.5, 0, 0); /* along +x, width along z */
      B.slips = new T3.InstancedMesh(pg, B.slipMat, B.NP); B.slips.frustumCulled = false; air.add(B.slips); B.slipTex = tex;
      const ag = new T3.CylinderGeometry(.035, .035, 1, 6); ag.translate(0, .5, 0); const hd = new T3.ConeGeometry(.12, .3, 8); hd.translate(0, 1.15, 0);
      B.liftN = 30; B.lift = new T3.InstancedMesh(mergeGeo(T3, [ag, hd]), add(0x9fe0a0), B.liftN); B.lift.frustumCulled = false; air.add(B.lift); B.lift.visible = false;
    }
    /* ---------------- power train ---------------- */
    {
      const pt = new T3.Group(); air.add(pt); B.pt = pt;
      const vio = emi(COL.el, .45), straw = emi(COL.ker, .35), metal = M.std(0xb3aca0, .8, .35), cyan = emi(COL.h2, .5, { transparent: true, opacity: .6, depthWrite: false });
      B.ptMats = { vio, straw, metal, cyan };
      const inst = (g, m, n) => { const o = new T3.InstancedMesh(g, m, n || 2); o.frustumCulled = false; pt.add(o); return o; };
      const tg = new T3.CylinderGeometry(.275, .22, 1.4, 20); tg.rotateZ(Math.PI / 2);
      B.turb = inst(tg, metal); /* wing turbine */
      const mg = new T3.CylinderGeometry(.25, .25, .45, 24); mg.rotateZ(Math.PI / 2);
      B.motor = inst(mg, vio);
      const gg = new T3.TorusGeometry(.26, .06, 8, 24); gg.rotateY(Math.PI / 2);
      B.gear = inst(gg, M.orange);
      B.inv = inst(new T3.BoxGeometry(.6, .15, .4), vio);
      B.shaft = inst((() => { const g = new T3.CylinderGeometry(.06, .06, 1, 8); g.rotateZ(Math.PI / 2); return g; })(), metal);
      const tt = new T3.CylinderGeometry(.3, .26, 1.6, 20); tt.rotateZ(Math.PI / 2); B.tailT = inst(tt, metal, 1);
      const ge = new T3.CylinderGeometry(.3, .3, .6, 20); ge.rotateZ(Math.PI / 2); B.gen = inst(ge, vio, 1);
      /* battery: up to 22 blocks under the floor + 22 in the cabin */
      B.battN = 44; B.batt = inst(new T3.BoxGeometry(.46, .22, 1.5), emi(0x7f63d9, .35), B.battN);
      /* fuel cell parts: stacks show their plates with a striped texture */
      { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 8; const c2 = cv.getContext('2d'); for (let i = 0; i < 32; i++) { c2.fillStyle = i % 2 ? '#e9e4d8' : '#3a3f48'; c2.fillRect(i * 4, 0, 4, 8); } const tx = new T3.CanvasTexture(cv);
        B.stack = inst(new T3.BoxGeometry(1.0, .6, .6), new T3.MeshStandardMaterial({ map: tx, roughness: .5, metalness: .2, emissive: 0x0f8f7e, emissiveIntensity: .15 })); }
      const cg = new T3.CylinderGeometry(.15, .15, .3, 16); cg.rotateZ(Math.PI / 2); B.comp = inst(cg, metal);
      { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 64; const c2 = cv.getContext('2d'); for (let i = 0; i < 16; i++) { c2.fillStyle = i % 2 ? '#c9b79c' : '#6b6258'; c2.fillRect(0, i * 4, 8, 4); } const tx = new T3.CanvasTexture(cv);
        B.radMat = new T3.MeshStandardMaterial({ map: tx, roughness: .6, metalness: .4, emissive: 0xff4f00, emissiveIntensity: 0 }); B.rad = inst(new T3.BoxGeometry(1.4, .12, .9), B.radMat); }
      B.hx = inst(new T3.TorusGeometry(.32, .05, 8, 20).rotateY(Math.PI / 2), cyan);
      /* links: one merged tube mesh per carrier + an instanced bead pool per carrier */
      B.tube = {}; B.beads = {};
      const beadG = { h2: new T3.SphereGeometry(.11, 10, 8), el: new T3.BoxGeometry(.34, .085, .085), ker: (() => { const g = new T3.SphereGeometry(.11, 10, 8); g.scale(1.8, 1, 1); return g; })() };
      const tubeM = { h2: new T3.MeshStandardMaterial({ color: COL.h2, transparent: true, opacity: .28, depthWrite: false, emissive: COL.h2, emissiveIntensity: .2 }), el: new T3.MeshStandardMaterial({ color: COL.el, transparent: true, opacity: .42, depthWrite: false, emissive: COL.el, emissiveIntensity: .45 }), ker: new T3.MeshStandardMaterial({ color: COL.ker, transparent: true, opacity: .3, depthWrite: false, emissive: COL.ker, emissiveIntensity: .2 }) };
      B.tubeM = tubeM;
      ['h2', 'el', 'ker'].forEach(c => { const m = new T3.Mesh(new T3.BufferGeometry(), tubeM[c]); m.frustumCulled = false; pt.add(m); B.tube[c] = m; const bm = new T3.InstancedMesh(beadG[c], new T3.MeshBasicMaterial({ color: COL[c], toneMapped: false }), hi ? 320 : 200); bm.frustumCulled = false; bm.count = 0; pt.add(bm); B.beads[c] = bm; });
      B.links = []; B.linkMode = null;
    }
    /* ---------------- liquid-hydrogen tank (n7, n8) ---------------- */
    {
      const g = new T3.Group(); air.add(g); B.lh2G = g;
      /* liquid (full capsule, glowing cyan), insulation shell with a wedge cut out towards the viewer, and its cut faces */
      B.lh2In = new T3.Mesh(new T3.BufferGeometry(), new T3.MeshStandardMaterial({ color: 0x7fe6d6, emissive: COL.h2, emissiveIntensity: .55, roughness: .22, metalness: .05 }));
      B.insMat = { foam: new T3.MeshStandardMaterial({ color: 0xcf9a5e, roughness: .85, metalness: 0 }), aerogel: new T3.MeshStandardMaterial({ color: 0xc9d6e4, roughness: .7, metalness: 0, emissive: 0x6f8fb0, emissiveIntensity: .1 }), vacuum: new T3.MeshStandardMaterial({ color: 0xc9ced6, roughness: .22, metalness: .9 }) };
      B.insCut = { foam: new T3.MeshStandardMaterial({ color: 0xe0ad6c, roughness: .9, side: T3.DoubleSide }), aerogel: new T3.MeshStandardMaterial({ color: 0xdfe8f2, roughness: .8, side: T3.DoubleSide }), vacuum: new T3.MeshStandardMaterial({ color: 0xd9b25a, roughness: .35, metalness: .7, emissive: 0x5a4210, emissiveIntensity: .3, side: T3.DoubleSide }) };
      B.lh2Out = new T3.Mesh(new T3.BufferGeometry(), B.insMat.foam);
      B.lh2Cut = new T3.Mesh(new T3.BufferGeometry(), B.insCut.foam);
      g.add(B.lh2In, B.lh2Out, B.lh2Cut);
      B.frost = new T3.InstancedMesh(new T3.SphereGeometry(.035, 5, 4), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, depthWrite: false }), 260); B.frost.frustumCulled = false; g.add(B.frost);
      B.frostSeed = []; for (let i = 0; i < 260; i++) B.frostSeed.push([Math.random(), Math.random() * TAU, Math.random()]);
      /* slab tanks inside the wing for the "why not the wings?" toggle */
      B.slabs = [1, -1].map(sd => { const m = new T3.Mesh(new T3.BoxGeometry(1, 1, 1), B.lh2In.material); m.visible = false; air.add(m); return m; });
      B.slabFrost = new T3.InstancedMesh(new T3.SphereGeometry(.04, 5, 4), B.frost.material, 220); B.slabFrost.frustumCulled = false; air.add(B.slabFrost); B.slabFrost.visible = false;
      /* vent line to the fin tip */
      const vp = [[19.6, 1.2, 0], [21.5, 1.7, 0], [23.6, 3.0, 0], [24.6, 4.6, 0], [24.8, 5.3, 0]].map(p => new T3.Vector3(...p));
      B.ventCurve = new T3.CatmullRomCurve3(vp);
      B.vent = new T3.Mesh(new T3.TubeGeometry(B.ventCurve, 40, .04, 6, false), new T3.MeshStandardMaterial({ color: COL.h2, transparent: true, opacity: .35, depthWrite: false })); air.add(B.vent);
      B.ventB = new T3.InstancedMesh(new T3.SphereGeometry(.07, 8, 6), add(COL.h2), 40); B.ventB.frustumCulled = false; air.add(B.ventB);
      B.tankKey = '';
    }
    /* ---------------- tail BLI fan, wake and its velocity profile ---------------- */
    {
      const g = new T3.Group(); g.position.set(26.55, yFus(26.55), 0); air.add(g); B.bliG = g;
      const duct = new T3.CylinderGeometry(.86, .82, .45, 40, 1, true); duct.rotateZ(Math.PI / 2);
      g.add(new T3.Mesh(duct, M.std(0xd9d6cf, .3, .4, { side: T3.DoubleSide })));
      const bl = new T3.BoxGeometry(.03, .5, .16); bl.translate(0, .31, 0);
      B.bliBl = new T3.InstancedMesh(bl, M.std(0x2b2f36, .3, .5), 14); g.add(B.bliBl);
      g.add(new T3.Mesh(new T3.SphereGeometry(.12, 12, 8), M.std(0xd9d6cf, .3, .4)));
      B.bliAng = 0;
      /* wake: a grey translucent plume behind the tail, plus an arrow fence that shows the velocity profile */
      const wp = []; for (let i = 0; i <= 16; i++) { const t = i / 16; wp.push(new T3.Vector2(.25 + 1.1 * Math.sqrt(t), 9 * t)); }
      const wgm = new T3.LatheGeometry(wp, 24); wgm.rotateZ(-Math.PI / 2);
      B.wakeMat = new T3.MeshBasicMaterial({ color: 0x9aa3ad, transparent: true, opacity: .2, depthWrite: false, side: T3.DoubleSide });
      B.wake = new T3.Mesh(wgm, B.wakeMat); B.wake.position.set(27, yFus(27), 0); air.add(B.wake); B.wake.visible = false;
      /* wake streaks: short blue dashes drifting downstream at the local speed (slow in the middle when the wake is not filled) */
      B.streakN = 13 * 5; B.streaks = new T3.InstancedMesh(new T3.BoxGeometry(.5, .035, .035), add(0x8fd0ff), B.streakN); B.streaks.frustumCulled = false; air.add(B.streaks); B.streakPh = new Float32Array(B.streakN).map(() => Math.random());
      const ag = new T3.CylinderGeometry(.035, .035, 1, 6); ag.rotateZ(-Math.PI / 2); ag.translate(.5, 0, 0); const hd = new T3.ConeGeometry(.1, .26, 8); hd.rotateZ(-Math.PI / 2); hd.translate(1.1, 0, 0);
      B.arrN = 13; B.arrows = new T3.InstancedMesh(mergeGeo(T3, [ag, hd]), add(0x8fd0ff), B.arrN); B.arrows.frustumCulled = false; air.add(B.arrows);
    }
    /* yaw arrow (one motor fails): an arc over the fin with a head at its end */
    {
      const R = 2.4, A = Math.PI * .9;
      const tg = new T3.TorusGeometry(R, .11, 8, 48, A); tg.rotateX(Math.PI / 2);
      B.yaw = new T3.Mesh(tg, ctx.mats.orange); B.yaw.position.set(24.2, 5.6, 0); air.add(B.yaw); B.yaw.visible = false;
      const hd = new T3.Mesh(new T3.ConeGeometry(.34, .8, 12), ctx.mats.orange);
      hd.position.set(R * Math.cos(A), 0, R * Math.sin(A));
      hd.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), new T3.Vector3(-Math.sin(A), 0, Math.cos(A)).normalize());
      B.yaw.add(hd);
    }
    /* ---------------- trails (n1) ---------------- */
    {
      const N = 80, X0 = 13.2, X1 = 120;
      B.trailX = [X0, X1];
      B.co2 = []; B.cons = [];
      const scv = document.createElement('canvas'); scv.width = 4; scv.height = 64; const sc2 = scv.getContext('2d'); for (let y = 0; y < 64; y++) { const v = (y + .5) / 64 - .5, a = Math.exp(-Math.pow(v / .28, 2)); sc2.fillStyle = `rgb(${Math.round(255 * a)},${Math.round(255 * a)},${Math.round(255 * a)})`; sc2.fillRect(0, y, 4, 1); }
      const cm = new T3.MeshBasicMaterial({ map: new T3.CanvasTexture(scv), vertexColors: true, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, toneMapped: false });
      ENG.forEach(p => {
        const pos = new Float32Array((N + 1) * 4 * 3), col = new Float32Array((N + 1) * 4 * 3), idx = [];
        for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); const b = (N + 1) * 2 + i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
        const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3)); g.setAttribute('color', new T3.BufferAttribute(col, 3)); g.setIndex(idx);
        const uvs = new Float32Array((N + 1) * 4 * 2); for (let i = 0; i <= N; i++) uvs.set([i / N, 0, i / N, 1], i * 4); g.setAttribute('uv', new T3.BufferAttribute(uvs, 2));
        const mesh = new T3.Mesh(g, cm); mesh.frustumCulled = false; root.add(mesh); B.co2.push({ mesh, p, N, X0, X1 });
        /* contrail: one soft ribbon (two crossed strips) per engine, textured with a drifting ice-cloud noise */
        const NC = 64, cp = new Float32Array((NC + 1) * 4 * 3), cc = new Float32Array((NC + 1) * 4 * 3), cu = new Float32Array((NC + 1) * 4 * 2), ci = [];
        for (let i = 0; i < NC; i++) { const a = i * 2; ci.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); const b = (NC + 1) * 2 + i * 2; ci.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
        for (let i = 0; i <= NC; i++) { const u = i / NC * 5; [0, (NC + 1) * 2].forEach(o => { cu.set([u, 0, u, 1], (o + i * 2) * 2); }); }
        const cg = new T3.BufferGeometry(); cg.setAttribute('position', new T3.BufferAttribute(cp, 3)); cg.setAttribute('color', new T3.BufferAttribute(cc, 3)); cg.setAttribute('uv', new T3.BufferAttribute(cu, 2)); cg.setIndex(ci);
        const cmesh = new T3.Mesh(cg, B.conMat || (B.conMat = conMat())); cmesh.frustumCulled = false; root.add(cmesh); B.cons.push({ mesh: cmesh, p, N: NC });
      });
      function conMat() {
        const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c2 = cv.getContext('2d'); const id = c2.createImageData(256, 64);
        const nz = []; for (let i = 0; i < 24; i++) nz.push(Math.random());
        for (let x = 0; x < 256; x++) for (let y = 0; y < 64; y++) {
          const v = (y + .5) / 64 - .5, n = .82 + .18 * Math.sin(x / 256 * TAU * 2 + nz[0] * 6 + v * 3) * Math.sin(x / 256 * TAU * 5 + nz[1] * 6);
          const a = Math.exp(-Math.pow(v / .3, 2)) * clamp(n, 0, 1);
          const o = (y * 256 + x) * 4; id.data[o] = id.data[o + 1] = id.data[o + 2] = Math.round(255 * a); id.data[o + 3] = 255;
        }
        c2.putImageData(id, 0, 0);
        const tex = new T3.CanvasTexture(cv); tex.wrapS = T3.RepeatWrapping; B.conTex = tex;
        return new T3.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, toneMapped: false });
      }
    }
    /* horizon and cloud cards (parallax motion cue) */
    {
      const hz = new T3.BufferGeometry(); hz.setAttribute('position', new T3.Float32BufferAttribute([-300, -40, -200, 400, -40, -200, -300, -40, 200, 400, -40, 200], 3));
      root.add(new T3.LineSegments(hz, new T3.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: .1 })));
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c2 = cv.getContext('2d');
      for (let i = 0; i < 18; i++) { const x = 40 + Math.random() * 176, y = 50 + Math.random() * 40, r = 18 + Math.random() * 30; const gr = c2.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(244,241,234,.07)'); gr.addColorStop(1, 'rgba(244,241,234,0)'); c2.fillStyle = gr; c2.fillRect(0, 0, 256, 128); }
      const tex = new T3.CanvasTexture(cv);
      const cmat = new T3.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: .55 });
      B.clouds = [].map(([x, y, z, s]) => { const m = new T3.Mesh(new T3.PlaneGeometry(s, s / 2), cmat); m.position.set(x, y, z); m.rotation.x = -Math.PI / 2 * .9; root.add(m); return m; });
    }
    B.frame = new T3.Mesh(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ visible: false })); B.frame.scale.set(29, 7, 27); B.frame.position.set(13.5, 1.5, 0); root.add(B.frame); root.userData.frame = B.frame; root.userData.framePts = framePts;
    B.m4 = new T3.Matrix4(); B.q = new T3.Quaternion(); B.v = new T3.Vector3(); B.s = new T3.Vector3(); B.e = new T3.Euler(); B.col = new T3.Color();
    /* section view for the tank pose: everything of the airframe outside a slice around the tank is clipped away,
       so the tank is seen in its own piece of fuselage and the rest of the aircraft never runs under the caption */
    if (ctx.renderer) ctx.renderer.localClippingEnabled = true;
    B.clipA = new T3.Plane(new T3.Vector3(1, 0, 0), 1e3); B.clipB = new T3.Plane(new T3.Vector3(-1, 0, 0), 1e3); B.clipC = new T3.Plane(new T3.Vector3(0, 0, -1), 1e3); B.clipD = new T3.Plane(new T3.Vector3(0, 0, 1), 1e3); B.secK = 0;
    { const skip = new Set(); B.lh2G.traverse(o => skip.add(o)); const mats = new Set();
      air.traverse(o => { if (!o.isMesh || skip.has(o)) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m && mats.add(m)); });
      mats.forEach(m => { m.clippingPlanes = [B.clipA, B.clipB, B.clipC, B.clipD]; }); }
    B.t = 0; B.built = true;
    return root;
  }
  /* merge non-indexed copies of simple geometries (no BufferGeometryUtils in the page) */
  function mergeGeo(T3, gs) {
    const pos = [], nor = [];
    gs.forEach(g => { const gg = g.index ? g.toNonIndexed() : g; pos.push(...gg.attributes.position.array); nor.push(...gg.attributes.normal.array); });
    const out = new T3.BufferGeometry(); out.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); return out;
  }

  /* ---------------- props layout ---------------- */
  function layoutProps(st) {
    const N = Math.round(clamp(st.N || 2, 2, 16)), out = [];
    if (N === 2) ENG.forEach(p => out.push({ x: p[0] + .1, y: p[1], z: p[2], d: 3.9, big: true, fold: false }));
    else {
      const d = st.d || window.P2.dist(N).d, ys = window.P2.propY(N);
      ys.forEach(zz => [1, -1].forEach(s => out.push({ x: leX(zz) - .45, y: YW - .02, z: s * zz, d, big: false, fold: !!st.fold })));
    }
    if (st.fold && N > 2) [1, -1].forEach(s => out.push({ x: leX(13.2) - .5, y: YW, z: s * 13.2, d: 1.6, big: false, fold: false, tip: true }));
    /* a failed motor: the outermost right-hand unit */
    if (st.fail) { let k = -1, zm = -1; out.forEach((p, i) => { if (p.z > zm && !p.tip) { zm = p.z; k = i; } }); if (k >= 0) out[k].dead = true; }
    B.props = out.slice(0, B.NP);
  }
  function writeProps(dt, anim) {
    const T3 = B.T3, m = B.m4, q = B.q, v = B.v, s = B.s, e = B.e;
    let bi = 0;
    B.props.forEach((p, i) => {
      if (anim && !p.fold && !p.dead) B.propAng[i] += dt * (p.big ? 9 : 14);
      const R = p.d / 2;
      for (let k = 0; k < B.NB; k++) {
        const a = B.propAng[i] + k / B.NB * TAU;
        e.set(a, 0, p.fold ? -1.35 : 0, 'XYZ'); q.setFromEuler(e);
        s.set(1, p.fold ? R * .55 : R, p.big ? 1.2 : 1); v.set(p.x, p.y, p.z); m.compose(v, q, s); B.blades.setMatrixAt(bi++, m);
      }
      e.set(0, 0, 0); q.setFromEuler(e); s.set(p.big ? 1.6 : 1.1, p.big ? 1 : .7, p.big ? 1 : .7); v.set(p.x, p.y, p.z); m.compose(v, q, s); B.spin.setMatrixAt(i, m);
      s.set(1, p.big ? 0 : 1, p.big ? 0 : 1); m.compose(v, q, s); B.pods.setMatrixAt(i, m);
    });
    B.blades.count = bi; B.spin.count = B.props.length; B.pods.count = B.props.length;
    B.blades.instanceMatrix.needsUpdate = true; B.spin.instanceMatrix.needsUpdate = true; B.pods.instanceMatrix.needsUpdate = true;
  }
  function writeSlips(st) {
    const m = B.m4, q = B.q, v = B.v, s = B.s; let n = 0;
    const ch = st.chord == null ? 1 : st.chord;
    if (st.blow > .01) B.props.forEach(p => { if (p.dead || p.fold || p.tip) return; const te = leX(p.z) + chordAt(p.z) * ch; const len = te - p.x + 1.2; q.identity(); s.set(len, 1, p.d * .9); v.set(p.x, YW + .2, p.z); m.compose(v, q, s); B.slips.setMatrixAt(n++, m); });
    B.slips.count = n; B.slips.instanceMatrix.needsUpdate = true; B.slipMat.opacity = .5 * clamp(st.blow || 0, 0, 1);
    /* lift arrows: local lift ∝ chord × (blown ? (Vj/V)² : 1) */
    B.lift.visible = !!st.showLift;
    if (st.showLift) {
      const VjV = st.vjv || 1.6; let k = 0;
      for (let i = 0; i < B.liftN; i++) {
        const half = B.liftN / 2, j = i % half, z = (i < half ? -1 : 1) * lerp(1.8, 13, j / (half - 1));
        let blown = false; if (st.blow > .01) B.props.forEach(p => { if (!p.dead && !p.fold && !p.tip && Math.abs(p.z - z) < p.d * .45) blown = true; });
        const lc = ch * (blown ? VjV * VjV : 1) * chordAt(z) / 3;
        q.identity(); s.set(1, .5 + 1.05 * lc, 1); v.set(leX(z) + chordAt(z) * ch * .35, YW + .2, z); m.compose(v, q, s); B.lift.setMatrixAt(k++, m);
      }
      B.lift.count = k; B.lift.instanceMatrix.needsUpdate = true;
    }
  }

  /* ---------------- power-train layout ---------------- */
  function linkDefs(mode, st) {
    const out = []; const sides = [1, -1];
    const nac = s => [11.0, 1.05, 4.1 * s];
    const toInv = s => [[11.0, -.82, .55 * s], [11.0, -.3, 1.25 * s], [11.0, .6, 1.35 * s], [11.0, 1.18, 1.2 * s]];
    const invToMotor = s => [[11.25, 1.3, 1.2 * s], [11.95, 1.32, 2.1 * s], [11.95, 1.32, 3.7 * s], [11.0, 1.1, 4.05 * s], [10.4, 1.0, 4.1 * s]];
    const fuelToTurb = s => [[11.3, 1.3, 6.8 * s], [11.4, 1.32, 5.0 * s], [11.6, 1.2, 4.3 * s], [11.7, 1.1, 4.1 * s]];
    const has = k => MODES[mode].includes(k);
    if (mode === 'conv' || mode === 'parallel') sides.forEach(s => out.push({ c: 'ker', k: 'ker', pts: fuelToTurb(s) }));
    if (has('batt')) sides.forEach(s => out.push({ c: 'el', k: 'batt', pts: toInv(s) }));
    if (has('inv')) sides.forEach(s => out.push({ c: 'el', k: 'el', pts: invToMotor(s) }));
    if (mode === 'series' || mode === 'turbo') {
      out.push({ c: 'ker', k: 'ker', pts: [[11.3, 1.3, 3.2], [11.5, 1.25, 1.0], [12.6, 1.0, .2], [17, .95, .2], [21.0, .75, .1], [21.7, .3, 0]] });
      out.push({ c: 'ker', k: 'ker', pts: [[11.3, 1.3, -3.2], [11.5, 1.25, -1.0], [12.6, 1.0, -.2], [17, .95, -.2], [21.0, .75, -.1], [21.7, .3, 0]] });
      sides.forEach(s => out.push({ c: 'el', k: 'gen', pts: [[23.6, -.12, .1 * s], [22.4, -.5, .3 * s], [17, -.85, .55 * s], [12, -.85, .6 * s], [11.0, -.3, 1.25 * s], [11.0, .6, 1.35 * s], [11.0, 1.18, 1.2 * s]] }));
    }
    if (mode === 'fc' || mode === 'h2burn') {
      const x0 = B.tankX0 || 16;
      sides.forEach(s => out.push({ c: 'h2', k: 'h2', pts: [[x0 + .6, .95, .15 * s], [x0 - 1.5, 1.15, .3 * s], [12.6, 1.2, .5 * s], [11.7, 1.3, 1.1 * s], [11.7, 1.3, 3.6 * s], mode === 'fc' ? [11.4, 1.05, 4.1 * s] : [11.6, 1.08, 4.1 * s]] }));
    }
    if (mode === 'fc') sides.forEach(s => out.push({ c: 'el', k: 'fcel', pts: [[11.0, 1.25, 3.9 * s], [11.8, 1.33, 3.2 * s], [11.8, 1.33, 1.7 * s], [11.25, 1.3, 1.2 * s]] }));
    return out;
  }
  function rebuildLinks(mode, st) {
    const T3 = B.T3;
    B.links = linkDefs(mode, st).map(l => {
      const curve = new T3.CatmullRomCurve3(l.pts.map(p => new T3.Vector3(...p)), false, 'centripetal');
      const n = 96, P = [], Tn = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push(curve.getPointAt(u)); Tn.push(curve.getTangentAt(u)); }
      return Object.assign({}, l, { curve, len: curve.getLength(), P, Tn, ph: Math.random() });
    });
    ['h2', 'el', 'ker'].forEach(c => {
      const ls = B.links.filter(l => l.c === c); const old = B.tube[c].geometry;
      if (!ls.length) { B.tube[c].visible = false; return; }
      B.tube[c].geometry = mergeGeo(T3, ls.map(l => new T3.TubeGeometry(l.curve, 64, c === 'el' ? .07 : .075, 8, false))); B.tube[c].visible = true; old.dispose();
    });
  }
  function placeInst(o, i, x, y, z, sx, sy, sz) { const m = B.m4; B.q.identity(); B.v.set(x, y, z); B.s.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); m.compose(B.v, B.q, B.s); o.setMatrixAt(i, m); }
  function layoutPT(st) {
    const mode = MODES[st.pt] ? st.pt : 'none', has = k => MODES[mode].includes(k);
    B.pt.visible = mode !== 'none';
    const tS = Math.sqrt(clamp(st.turb == null ? 1 : st.turb, .3, 1.2)), mS = Math.cbrt(clamp((st.motorKW == null ? 1000 : st.motorKW) / 1000, .15, 3));
    const sh = (o, on, n) => { o.visible = on; if (on) { o.count = n || o.count; o.instanceMatrix.needsUpdate = true; } };
    [1, -1].forEach((s, i) => {
      placeInst(B.turb, i, 11.6 + (1 - tS) * .5, 1.0, 4.1 * s, tS);
      placeInst(B.motor, i, 10.3, 1.0, 4.1 * s, mS);
      placeInst(B.gear, i, 9.98, 1.0, 4.1 * s, 1);
      placeInst(B.inv, i, 11.0, 1.3, 1.2 * s, 1);
      const xe = has('turb') ? 11.6 + (1 - tS) * .5 - .7 * tS : 10.1; placeInst(B.shaft, i, (9.75 + xe) / 2, 1.0, 4.1 * s, xe - 9.75, 1, 1);
      placeInst(B.stack, i, 11.1, 1.0, 4.1 * s, 1);
      placeInst(B.comp, i, 10.35, .72, 4.1 * s, 1);
      const ra = clamp(st.radK == null ? 1 : st.radK, .3, 2.2); placeInst(B.rad, i, 11.4, .42, 4.1 * s, Math.sqrt(ra), 1, Math.sqrt(ra));
      placeInst(B.hx, i, 11.0, 1.0, 4.1 * s, 1);
    });
    placeInst(B.tailT, 0, 22.4, .2 + yFus(22.4), 0, 1); placeInst(B.gen, 0, 23.75, .2 + yFus(23.75) * .6, 0, 1);
    sh(B.turb, has('turb'), 2); sh(B.motor, has('motor'), 2); sh(B.gear, has('gear') || has('motor'), 2); sh(B.inv, has('inv'), 2); sh(B.shaft, has('turb') || has('motor'), 2);
    sh(B.stack, has('stack'), 2); sh(B.comp, has('comp'), 2); sh(B.rad, has('rad'), 2); sh(B.hx, has('hx'), 2); sh(B.tailT, has('tailT'), 1); sh(B.gen, has('gen'), 1);
    B.radMat.emissiveIntensity = has('rad') ? .25 * clamp((st.radK || 1) - .6, 0, 1.4) : 0;
    /* battery bank: 400 kg per metre; 0.5 m blocks under the floor from x = 6 to 16; the rest stacks into the cabin from the back */
    let rowsBatt = 0;
    if (has('batt')) {
      const kg = st.battKg == null ? (mode === 'fc' ? 250 : 1200) : st.battKg; let len = kg / 400; const cap = 10; let n = 0;
      const l1 = Math.min(len, cap), l2 = Math.min(Math.max(0, len - cap), 10.5);
      for (let x = 0; x < l1 - 1e-6 && n < 22; x += .5) { const w = Math.min(.5, l1 - x); placeInst(B.batt, n++, 11.8 - l1 / 2 + x + w / 2, -.95, 0, w / .5 * .92, 1, 1); }
      for (let x = 0; x < l2 - 1e-6 && n < 44; x += .5) { const w = Math.min(.5, l2 - x); placeInst(B.batt, n++, ROW0 + (NROW - 1) * PITCH + .3 - x - w / 2, -.5, 0, w / .5 * .92, 1.6, 1.4); }
      rowsBatt = l2 > 0 ? Math.min(NROW, Math.ceil((l2 + .1) / PITCH)) : 0;
      B.batt.count = Math.max(1, n); B.batt.instanceMatrix.needsUpdate = true; B.batt.visible = true;
      B.battAt = l2 > 1 ? [ROW0 + (NROW - 1) * PITCH + .3 - l2 / 2, -.5, 0] : [11.8, -.95, 0];
    } else B.batt.visible = false;
    B.rowsBatt = rowsBatt;
    if (B.linkMode !== mode + (B.tankX0 || 0).toFixed(1)) { B.linkMode = mode + (B.tankX0 || 0).toFixed(1); rebuildLinks(mode, st); }
    B.pw = Object.assign({}, PW0[mode], st.pw || {});
    /* x-ray: the nacelles go glassy when a power train is shown */
    const xr = mode !== 'none' || st.xray;
    B.nacs.forEach(n => n.material = xr ? B.nacGlass : B.nacPaint); B.pylons.forEach(p => p.visible = !xr);
    const wgl = mode !== 'none' || !!st.slab; B.wingMesh.material = wgl ? B.wingGlass : B.mat.paint; B.wingMesh.renderOrder = wgl ? 4 : 0;
  }
  /* ---------------- LH2 tank ---------------- */
  function layoutTank(st) {
    const T3 = B.T3;
    const show = (st.pt === 'fc' || st.pt === 'h2burn' || (st.h2 || 0) > .01) && !st.slab;
    const k = st.pt === 'fc' || st.pt === 'h2burn' ? 1 : clamp(st.h2 || 0, 0, 1);
    const Lc = Math.max(.05, (st.tankL == null ? 1.6 : st.tankL) * k), t = st.ins == null ? .15 : st.ins, rows = st.rows == null ? 3 : st.rows;
    const R = 1.25 * Math.max(.05, Math.min(1, k * 1.6));
    const x0 = ROW0 + (NROW - rows) * PITCH - .3; B.tankX0 = x0;
    const tot = Lc + 2 * R + 2 * t;
    B.lh2G.visible = show; B.vent.visible = show || !!st.slab; B.ventB.visible = B.vent.visible;
    if (show) {
      const key = [Lc.toFixed(2), t.toFixed(3), R.toFixed(2)].join();
      if (key !== B.tankKey) {
        B.tankKey = key;
        const gi = new T3.CapsuleGeometry(R, Lc, 10, 40); gi.rotateZ(Math.PI / 2);
        const prof = rho => { const P = []; for (let i = 0; i <= 10; i++) { const th = -Math.PI / 2 + i / 10 * Math.PI / 2; P.push([rho * Math.cos(th), -Lc / 2 + rho * Math.sin(th)]); } for (let i = 0; i <= 10; i++) { const th = i / 10 * Math.PI / 2; P.push([rho * Math.cos(th), Lc / 2 + rho * Math.sin(th)]); } return P; };
        const PO = prof(R + t), PI = prof(R * .995), ph0 = .44, phL = TAU - 1.92;
        const go = new T3.LatheGeometry(PO.map(p => new T3.Vector2(Math.max(1e-3, p[0]), p[1])), 44, ph0, phL); go.rotateZ(-Math.PI / 2);
        const pos = [], idx = []; const V = (p, f) => [p[0] * Math.sin(f), p[1], p[0] * Math.cos(f)];
        [ph0, ph0 + phL].forEach(f => { for (let i = 0; i < PO.length - 1; i++) { const n = pos.length / 3; pos.push(...V(PI[i], f), ...V(PO[i], f), ...V(PI[i + 1], f), ...V(PO[i + 1], f)); idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); } });
        const gc = new T3.BufferGeometry(); gc.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); gc.setIndex(idx); gc.rotateZ(-Math.PI / 2); gc.computeVertexNormals();
        [B.lh2In, B.lh2Out, B.lh2Cut].forEach(m => m.geometry.dispose()); B.lh2In.geometry = gi; B.lh2Out.geometry = go; B.lh2Cut.geometry = gc;
      }
      const it = B.insMat[st.insType] ? st.insType : 'foam'; B.lh2Out.material = B.insMat[it]; B.lh2Cut.material = B.insCut[it];
      B.lh2G.position.set(x0 + tot / 2, .1, 0); B.tankEnd = x0 + tot;
      /* frost on the outer shell */
      const fr = clamp(st.frost == null ? .5 : st.frost, 0, 1), n = Math.round(260 * fr);
      for (let i = 0; i < n; i++) { const [u, a0, r] = B.frostSeed[i]; let da = ((a0 - 1.05) % TAU + TAU) % TAU; if (da > Math.PI) da -= TAU; const a = Math.abs(da) < 1 ? a0 + (da > 0 ? 1.9 : -1.9) : a0; const xx = (u - .5) * (Lc + 2 * (R + t) * .7); const rad = (R + t) * (Math.abs(xx) > Lc / 2 ? Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(xx) - Lc / 2) / (R + t), 2))) : 1) + .01; placeInst(B.frost, i, xx, Math.cos(a) * rad, Math.sin(a) * rad, .6 + r); }
      B.frost.count = n; B.frost.instanceMatrix.needsUpdate = true;
    }
    /* slab tanks in the wing */
    B.slabs.forEach((m, i) => { m.visible = !!st.slab; if (st.slab) { const V = (st.tankV || 7.7) / 2, sp = 8, h = .22, c = V / (sp * h); m.scale.set(Math.min(c, 2.2), h, sp); m.position.set(XW + .3 + Math.min(c, 2.2) / 2, YW - .02, (i ? -1 : 1) * (1.8 + sp / 2)); } });
    B.slabFrost.visible = !!st.slab;
    if (st.slab) { let n = 0; for (let i = 0; i < 220; i++) { const [u, a, r] = B.frostSeed[i]; const sd = i % 2 ? 1 : -1; placeInst(B.slabFrost, n++, XW + .3 + u * 2.1, YW + .14 * (a > Math.PI ? 1 : -1), sd * (1.8 + r * 8), 1); } B.slabFrost.count = n; B.slabFrost.instanceMatrix.needsUpdate = true; }
  }
  function layoutSeats(st) {
    const gone = Math.min(NROW, Math.max(st.rows != null && (st.pt === 'fc' || st.pt === 'h2burn' || (st.h2 || 0) > .01) && !st.slab ? Math.round(st.rows * clamp((st.h2 == null || st.pt === 'fc' || st.pt === 'h2burn') ? 1 : st.h2 * 1.3, 0, 1)) : 0, B.rowsBatt || 0));
    B.rowsGone = gone;
  }
  function writeSeats(anim, dt) {
    let k = 0; const m = B.m4;
    for (let r = 0; r < NROW; r++) {
      const want = r >= NROW - B.rowsGone ? 0 : 1;
      B.seatK[r] = anim ? B.seatK[r] + (want - B.seatK[r]) * Math.min(1, dt * 6) : want;
      const sk = B.seatK[r];
      for (let s = 0; s < 4; s++) { const z = [-1.05, -.55, .55, 1.05][s]; B.q.identity(); B.v.set(ROW0 + r * PITCH, -.42 + (1 - sk) * .25, z); B.s.set(sk, sk, sk); m.compose(B.v, B.q, B.s); B.seats.setMatrixAt(k++, m); }
    }
    B.seats.instanceMatrix.needsUpdate = true;
  }

  /* ---------------- the cut-away window: open whenever the lesson looks inside ---------------- */
  function cutWant(st) { return st.cut != null ? +st.cut : ((st.pt && st.pt !== 'none') || (st.h2 || 0) > .01 || st.xray || st.slab ? 1 : 0); }
  function layoutWin(st) {
    const x0 = 3.3, x1 = st.pt === 'series' || st.pt === 'turbo' ? 25.2 : 21.0, key = x0 + ',' + x1;
    if (key === B.winKey) return; B.winKey = key;
    const set = (m, g) => { m.geometry.dispose(); m.geometry = g; };
    set(B.shell, B.fusGeo(x0, x1, 'shell', 1)); set(B.shellIn, B.fusGeo(x0, x1, 'shell', .955));
    const wg = B.fusGeo(x0, x1, 'win', 1); set(B.winPaint, wg); B.winGlass.geometry = wg; set(B.cut, B.cutGeo(x0, x1));
  }
  function showCut() {
    const k = B.cutK, open = k > .01;
    B.winPaint.visible = k < .99; B.winPaint.material.opacity = 1 - k; B.winPaint.material.transparent = k > .001; B.winPaint.material.depthWrite = k < .5;
    B.winGlass.visible = open; B.winGlass.material.uniforms.uK.value = k;
    B.cut.visible = open; B.shellIn.visible = open;
  }
  function apply(st, prev) {
    if (!B.built) return;
    layoutWin(st);
    if (B.cutK == null || !prev || prev.pt === undefined || M12.state().rm) B.cutK = cutWant(st);
    showCut();
    const k = clamp(st.saf || 0, 0, 1);
    B.fuelMat.color.setHex(0xd8b25a).lerp(new B.T3.Color(0x52c46a), k); B.fuelMat.emissive.copy(B.fuelMat.color);
    const kerMode = !(st.pt === 'elec' || st.pt === 'fc' || st.pt === 'h2burn');
    const h2 = clamp(st.h2 || 0, 0, 1);
    const fl = clamp((st.fuel == null ? .8 : st.fuel) * (1 - h2), 0, 1);
    B.fuelMat.opacity = (.35 + .65 * Math.min(1, fl / .8)) * (st.pt && st.pt !== 'none' ? .6 : 1); B.fuelPanel.visible = B.fuelEdge.visible = kerMode && h2 < .99 && !st.slab;
    B.cons.forEach(c => c.mesh.visible = !!st.contrail && !st.lower && st.trails !== false);
    B.co2.forEach(r => r.mesh.visible = st.trails !== false);
    B.air.position.y = st.lower ? -1.2 : 0;
    /* props, wing, nacelles */
    layoutProps(st);
    const N = Math.round(clamp(st.N || 2, 2, 16));
    B.nacs.forEach(n => n.visible = N === 2);
    const ch = st.chord == null ? 1 : st.chord; B.wingG.scale.x = ch; B.ghost.visible = ch < .985;
    writeProps(0, false); writeSlips(st);
    /* power train, tank, seats */
    layoutTank(st); layoutPT(st); layoutSeats(st); writeSeats(false, 0);
    /* BLI */
    B.bliG.visible = !!st.bli; B.wake.visible = false; B.streaks.visible = !!st.wake; B.arrows.visible = !!st.wake;
    B.finMat.emissiveIntensity = st.fail ? .55 : 0;
    B.yaw.visible = !!st.fail; if (st.fail) { const y = window.P2.dist(N).yaw / 38; B.yaw.scale.setScalar(.55 + .6 * clamp(y, 0, 1.2)); }
    B.dirtyTrail = true;
  }
  function update(dt, t, st, ctx) {
    if (!B.built) return false;
    const T3 = B.T3, rm = ctx.rm, anim = !rm;
    if (anim) B.t += dt;
    const tt = B.t;
    const cw = cutWant(st); let cutMoving = false;
    if (Math.abs(B.cutK - cw) > .001) { B.cutK = rm ? cw : B.cutK + clamp(cw - B.cutK, -dt * 1.6, dt * 1.6); showCut(); cutMoving = true; }
    const pn = M12.stage.poseName ? M12.stage.poseName() : '', secTail = pn === 'tail', secW = (pn === 'tank' && !st.slab && (st.h2 || 0) > .5) || secTail ? 1 : 0; let secMoving = false;
    if (secW) B.secTail = secTail;
    if (Math.abs(B.secK - secW) > .001) { B.secK = rm ? secW : B.secK + clamp(secW - B.secK, -dt * 1.2, dt * 1.2); secMoving = true; }
    { const k = B.secK * B.secK * (3 - 2 * B.secK), xa = B.secTail ? 21.4 : (B.tankX0 || 13) - 1.1, xb = B.secTail ? 60 : (B.tankEnd || 18) + .7;
      B.clipA.constant = k < .002 ? 1e3 : -(xa - 40 * (1 - k)); B.clipB.constant = k < .002 ? 1e3 : xb + 70 * (1 - k);
      B.clipC.constant = B.clipD.constant = k < .002 || B.secTail ? 1e3 : 2.1 + 16 * (1 - k); /* and the wings, beyond the fuselage side */ }
    /* gentle bob (off while the power train is the subject, so beads read cleanly) */
    const bobK = st.pt && st.pt !== 'none' ? .35 : 1;
    const bob = anim ? .18 * bobK * Math.sin(tt * .7) : 0;
    B.air.position.y = (st.lower ? -1.2 : 0) + bob; B.air.rotation.x = anim ? .01 * bobK * Math.sin(tt * .5) : 0;
    writeProps(dt, anim);
    if (st.blow > .01 && anim) B.slipTex.offset.y = (B.slipTex.offset.y - dt * 1.4) % 1;
    writeSeats(anim, dt);
    B.clouds.forEach((c, i) => { if (anim) { c.position.x += dt * (6 + i * 3); if (c.position.x > 160) c.position.x = -90; } });
    /* beads along links: density and speed follow the power in each link */
    if (B.pt.visible) {
      const cnt = { h2: 0, el: 0, ker: 0 }, m = B.m4, q = B.q, v = B.v, s = B.s, up = B.e;
      const X = new T3.Vector3(1, 0, 0);
      B.links.forEach(l => {
        const p = clamp(B.pw[l.k] || 0, 0, 1.5); if (p < .02) return;
        const sp = { el: 3.2, h2: 1.6, ker: .9 }[l.c] * (.35 + .65 * p);
        if (anim) l.ph = (l.ph + dt * sp / l.len) % 1;
        const n = Math.max(2, Math.round(l.len * (.8 + 4.2 * p))), pool = B.beads[l.c];
        for (let i = 0; i < n && cnt[l.c] < pool.instanceMatrix.count; i++) {
          const u = ((i / n) + l.ph) % 1, f = u * 96, j = Math.min(95, Math.floor(f)), r = f - j;
          v.copy(l.P[j]).lerp(l.P[j + 1], r); q.setFromUnitVectors(X, l.Tn[j]); s.set(1, 1, 1);
          m.compose(v, q, s); pool.setMatrixAt(cnt[l.c]++, m);
        }
      });
      ['h2', 'el', 'ker'].forEach(c => { B.beads[c].count = cnt[c]; B.beads[c].instanceMatrix.needsUpdate = true; });
    }
    /* vent beads: rise with boil-off */
    if (B.vent.visible) {
      const rate = clamp(st.vent == null ? 0 : st.vent, 0, 1), n = Math.round(4 + 34 * rate);
      if (anim) B.ventPh = ((B.ventPh || 0) + dt * (.12 + .5 * rate)) % 1;
      for (let i = 0; i < 40; i++) { if (i >= n || rate < .01) { placeInst(B.ventB, i, 0, -99, 0, 0); continue; } const u = ((i / n) + (B.ventPh || 0)) % 1; const p = B.ventCurve.getPointAt(u); const k2 = u > .96 ? (1 - u) / .04 : 1; placeInst(B.ventB, i, p.x, p.y, p.z, .6 + .8 * k2); }
      B.ventB.instanceMatrix.needsUpdate = true;
    }
    /* BLI fan and wake profile */
    if (st.bli && anim) { B.bliAng += dt * 6; }
    if (st.bli) { for (let i = 0; i < 14; i++) { B.e.set(B.bliAng + i / 14 * TAU, 0, 0); B.q.setFromEuler(B.e); B.v.set(0, 0, 0); B.s.set(1, 1, 1); B.m4.compose(B.v, B.q, B.s); B.bliBl.setMatrixAt(i, B.m4); } B.bliBl.instanceMatrix.needsUpdate = true; }
    if (st.wake) {
      const slow = clamp(st.slow == null ? .85 : st.slow, .5, 1), filled = st.bli ? 1 : 0, deficit = (1 - slow) * (1 - filled);
      B.wakeMat.opacity = .05 + 1.2 * deficit;
      const y0 = yFus(27) + .0, xa = 29.5;
      for (let i = 0; i < B.arrN; i++) {
        const yy = (i - (B.arrN - 1) / 2) * .38, prof = 1 - deficit * 2.2 * Math.exp(-Math.pow(yy / .75, 2)) / 1.0;
        const w = anim ? 1 + .03 * Math.sin(tt * 3 + i) : 1;
        placeInst(B.arrows, i, xa, y0 + yy, 0, Math.max(.15, prof) * 2.2 * w, 1, 1);
      }
      B.arrows.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < B.streakN; i++) {
        const row = i % B.arrN, yy = (row - (B.arrN - 1) / 2) * .38, prof = Math.max(.15, 1 - deficit * 2.2 * Math.exp(-Math.pow(yy / .75, 2)));
        if (anim) B.streakPh[i] = (B.streakPh[i] + dt * .45 * prof) % 1;
        const u = B.streakPh[i]; placeInst(B.streaks, i, 27.4 + u * 6.5, y0 + yy, (i % 3 - 1) * .25, .6 + .8 * prof, 1, 1);
      }
      B.streaks.instanceMatrix.needsUpdate = true;
    }
    if (st.fail && anim) B.yaw.rotation.y = .15 * Math.sin(tt * 2);
    /* trails are single strips turned to face the camera (no edge-on bright lines); the second strip is collapsed */
    const cp = ctx.cam ? ctx.cam.position : null;
    const face = (pa, o, o2, x, y, z, w) => {
      let wy = 0, wz = 1; if (cp) { const dy = cp.y - y, dz = cp.z - z, l = Math.hypot(dy, dz) || 1; wy = -dz / l; wz = dy / l; }
      pa[o] = x; pa[o + 1] = y - wy * w / 2; pa[o + 2] = z - wz * w / 2; pa[o + 3] = x; pa[o + 4] = y + wy * w / 2; pa[o + 5] = z + wz * w / 2;
      pa[o2] = pa[o2 + 3] = x; pa[o2 + 1] = pa[o2 + 4] = y; pa[o2 + 2] = pa[o2 + 5] = z;
    };
    /* CO2 ribbons: width follows the remaining emissions (st.co2, 0..1.5); fade with distance */
    if (st.trails !== false) {
      const wv = clamp(st.co2 == null ? 1 : st.co2, 0, 1.6);
      B.co2.forEach(r => {
        const pa = r.mesh.geometry.attributes.position.array, ca = r.mesh.geometry.attributes.color.array;
        for (let i = 0; i <= r.N; i++) {
          const u = i / r.N, x = lerp(r.X0, r.X1, Math.pow(u, 1.3)), w = (.25 + 3.2 * Math.pow(u, .7)) * wv, y = r.p[1] + B.air.position.y * (1 - u) - u * 1.5 + (anim ? .15 * Math.sin(tt * .6 + u * 8) * u : 0);
          const o = (i * 2) * 3, o2 = ((r.N + 1) * 2 + i * 2) * 3; face(pa, o, o2, x, y, r.p[2], w * 1.1);
          const a = (1 - u) * Math.min(1, u * 12) * .7; const c = [.62 * a, .66 * a, .72 * a]; ca.set(c, o); ca.set(c, o + 3); ca.set(c, o2); ca.set(c, o2 + 3);
        }
        r.mesh.geometry.attributes.position.needsUpdate = true; r.mesh.geometry.attributes.color.needsUpdate = true; r.mesh.geometry.computeBoundingSphere();
      });
    }
    if (st.contrail && !st.lower && st.trails !== false) { if (anim) B.conTex.offset.x = (B.conTex.offset.x - dt * .35) % 1; B.cons.forEach(c => {
      const pa = c.mesh.geometry.attributes.position.array, ca = c.mesh.geometry.attributes.color.array, N = c.N;
      for (let i = 0; i <= N; i++) {
        const u = i / N, x = 13.4 + 80 * Math.pow(u, 1.15), w = .18 + 3.0 * Math.pow(u, .8), y = c.p[1] - .05 + B.air.position.y * (1 - u) - u * 1.2;
        const o = (i * 2) * 3, o2 = ((N + 1) * 2 + i * 2) * 3;
        face(pa, o, o2, x, y, c.p[2], w);
        const a = ss(0, .06, u) * Math.pow(1 - u, 1.4) * .75; const cl = [a, a, a * 1.04];
        ca.set(cl, o); ca.set(cl, o + 3); ca.set(cl, o2); ca.set(cl, o2 + 3);
      }
      c.mesh.geometry.attributes.position.needsUpdate = true; c.mesh.geometry.attributes.color.needsUpdate = true;
    }); }
    return anim || cutMoving || secMoving;
  }

  const poses = {
    cruise: { fit: 'frame', az: 55, el: 12, w: 34, h: 14, t: [16, 1.5, 0], p: { az: 40, el: 16, w: 24, h: 20, t: [14, 1.5, 0] } },
    plume: { fit: 'frame', az: 112, el: 10, w: 24, h: 8, t: [21, 1.0, 4.1], p: { w: 15, h: 13, t: [19, 1, 4.1] } },
    xray: { fit: 'frame', az: 58, el: 30, w: 19, h: 10, t: [12.6, .3, 1.9], p: { az: 50, el: 34, w: 14, h: 15, t: [12.2, .3, 1.9] } },
    pt: { fit: 'frame', az: 58, el: 26, w: 16, h: 8, t: [11.4, .3, 2.0], p: { az: 52, el: 30, w: 11.5, h: 12, t: [11.2, .3, 2.0] } },
    nac: { fit: 'frame', az: 58, el: 18, w: 9, h: 5, t: [11.2, .7, 2.6], p: { w: 7.5, h: 7, t: [11.2, .7, 2.6] } },
    tank: { fit: 'frame', az: 110, el: 16, w: 16, h: 8, t: [15.2, .2, .4], p: { az: 100, el: 10, w: 11.5, h: 11, t: [15.2, .2, .4] } },
    wing: { fit: 'frame', az: 30, el: 40, w: 25, h: 10, t: [11.5, 1.2, 1.5], p: { az: 24, el: 44, w: 22, h: 20, t: [11.5, 1.2, 1.5] } },
    plan: { fit: 'frame', az: 90, el: 86, w: 31, h: 29, t: [13.5, 1, 0] },
    tail: { fit: 'frame', az: 100, el: 6, w: 13, h: 6.5, t: [27.5, .6, 0], p: { az: 100, el: 8, w: 10, h: 10, t: [27.5, .6, 0] } },
    fail: { fit: 'frame', az: 20, el: 48, w: 30, h: 20, t: [14, 1.5, 0], p: { az: 16, el: 52, w: 28, h: 26, t: [14, 1.5, 0] } },
    far: { fit: 'frame', az: 40, el: 14, w: 80, h: 30, t: [40, 0, 0], p: { w: 46, h: 40, t: [30, 0, 0] } }
  };
  /* the subject of each pose (world box), used by the stage to fit the camera so the subject is clear of caption and instruments */
  function subject(n, st) {
    const N = Math.round(clamp(st.N || 2, 2, 16)), mode = st.pt || 'none';
    switch (n) {
      case 'plume': return [9.4, -1.2, 3.2, 30, 2.4, 5.4];
      case 'xray': {
        const tail = mode === 'series' || mode === 'turbo', tank = mode === 'fc' || mode === 'h2burn' || (st.h2 || 0) > .01;
        /* the whole fuselage (nose to tail cone) and the near nacelle: the aircraft never runs under the caption */
        return [-.2, -1.6, -6.1, 27.8, 3.2, 6.1];
      }
      case 'pt': return [-.2, -1.6, -6.1, 27.8, 3.2, 6.1];
      case 'nac': return [9.2, -1, 2.1, 13.8, 3, 6.1];
      case 'tank': return st.slab ? [9.5, -1.4, -10, 18.5, 1.7, 10] : [(B.tankX0 || 13) - 1.1, -1.6, -1.7, (B.tankEnd || 18) + .7, 1.9, 1.7]; /* the section slice */
      case 'wing': case 'cruise': case 'plan': case 'fail': case undefined: return null;
      case 'tail': return [21.4, -2.4, -1.6, 31.4, 5.6, 1.6]; /* the tail section (clipped at 21.4) with its fin */
      case 'far': return [0, -6, -14, 110, 8, 14];
      default: return [-.2, -1.6, -13.6, 27.6, 5.5, 13.6]; /* cruise, plan, fail: the whole aircraft */
    }
  }
  function framePts() {
    if (!B.built) return null;
    const st = M12.stage.state || {}, n = M12.stage.poseName ? M12.stage.poseName() : 'cruise', b = subject(n, st), ay = B.air.position.y, out = [];
    if (!b) { /* the whole aircraft: its silhouette points, not a box, so it fills the frame */
      const pr = (B.props || []).map(p => [p.x, p.y + ay, p.z + (p.z > 0 ? 1 : -1) * p.d * .3]);
      return [[0, ay, 0], [.6, ay + 1.1, 0], [.6, ay - 1.1, 0], [27.2, .55 + ay, 0], [26.8, 5.5 + ay, 0], [22.8, 1 + ay, 0], [12.3, -1.75 + ay, 0], [12, ay, 1.5], [12, ay, -1.5],
        [leX(13.5), YW + ay, 13.5], [leX(13.5) + 1.6, YW + ay, 13.5], [leX(13.5), YW + ay, -13.5], [leX(13.5) + 1.6, YW + ay, -13.5], [25.3, 4.85 + ay, 4.5], [25.3, 4.85 + ay, -4.5]].concat(pr);
    }
    if (n === 'xray' || n === 'pt') { /* the fuselage from nose to tail and the nacelles: the cabin and power train fill the frame, only the outer wings may run past it */
      const pr = (B.props || []).filter(p => Math.abs(p.z) < 7).map(p => [p.x, p.y + ay, p.z]);
      return [[0, ay, 0], [.6, ay + 1.1, 0], [.6, ay - 1.1, 0], [27.2, .55 + ay, 0], [23, 2.6 + ay, 0], [12.3, -1.75 + ay, 0], [12, ay + 1.5, 1.5], [12, ay, -1.5], [12, ay - 1.2, 1.5]].concat(pr);
    }
    for (let i = 0; i < 8; i++) out.push([i & 1 ? b[3] : b[0], (i & 2 ? b[4] : b[1]) + ay, i & 4 ? b[5] : b[2]]);
    return out;
  }
  function poseFor(n, st) {
    const p = poses[n] || poses.cruise;
    if (n === 'xray' && (st.pt === 'series' || st.pt === 'turbo')) return Object.assign({}, p, { t: [15.6, .4, 1.4], w: 25, h: 11, p: Object.assign({}, p.p, { t: [15, .4, 1.2], w: 19, h: 17 }) });
    if (n === 'tank' && st.slab) return Object.assign({}, p, { az: 70, el: 42, p: Object.assign({}, p.p, { az: 60, el: 50 }) });
    if (n === 'tank' && (st.rows || 3) > 4) return Object.assign({}, p, { t: [13.8, .2, .4], w: 19, p: Object.assign({}, p.p, { t: [13.6, .2, .4], w: 14 }) });
    return p;
  }
  function labels(st) {
    const lt = st.lt || {}, acts = st.acts || {}, T = (id, d) => lt[id] || d;
    const tl = B.tankX0 || 16, N = Math.round(clamp(st.N || 2, 2, 16));
    const outer = B.props && B.props.length ? B.props.reduce((a, p) => p.z > a.z && !p.tip ? p : a, B.props[0]) : { x: 9.7, y: 1, z: 4.1 };
    const L = [
      { id: 'co2', text: 'CO₂: stays for centuries', at: [27, -.2, 4.1], prio: 8, side: 'below' },
      { id: 'contrail', text: 'Water + soot → contrail: minutes to hours', at: [23, 1.4, 4.1], prio: 7 },
      { id: 'nox', text: 'NOx: changes ozone and methane', at: [14.2, 1.0, 4.1], prio: 6 },
      { id: 'fuel', text: st.saf > .02 ? `Wing fuel: ${Math.round(st.saf * 100)}% clean fuel` : T('fuel', 'Wing fuel: kerosene'), at: [XW + 1, YW, 6], prio: 7 },
      { id: 'engine', text: 'Engine', at: [10.6, 1.0, -4.1], prio: 5 },
      { id: 'cabin', text: T('cabin', '52 seats'), at: [8, -.2, 0], prio: 4 },
      { id: 'battery', text: T('battery', 'Battery: energy store, heavy'), at: B.battAt || [9.5, -1.0, 0], prio: 9, side: 'below' },
      { id: 'cable', text: T('cable', 'Cable'), at: [11.0, .2, 1.32], prio: 6, side: 'left' },
      { id: 'inverter', text: T('inverter', 'Inverter: DC → three-phase AC'), at: [11.0, 1.35, 1.2], prio: 7 },
      { id: 'motor', text: T('motor', 'Motor'), at: [10.3, 1.0, 4.1], prio: 8 },
      { id: 'turbine', text: T('turbine', 'Turbine'), at: [11.6, 1.0, 4.1], prio: 8 },
      { id: 'gearbox', text: T('gearbox', 'Gearbox'), at: [9.98, 1.0, -4.1], prio: 5, side: 'left' },
      { id: 'prop', text: T('prop', 'Propeller'), at: [9.7, 2.6, -4.1], prio: 4, side: 'left' },
      { id: 'tailT', text: T('tailT', 'Turbine in the tail'), at: [22.4, .2, 0], prio: 7 },
      { id: 'gen', text: T('gen', 'Generator'), at: [23.75, .2, 0], prio: 6, side: 'below' },
      { id: 'cooling', text: T('cooling', 'Cooling loop'), at: [10.3, .7, -4.1], prio: 3, side: 'below' },
      { id: 'lh2', text: T('lh2', 'Liquid hydrogen, −253 °C'), at: [tl + 2, 1.0, 0], prio: 9 },
      { id: 'ins', text: T('ins', 'Insulation'), at: [tl + 2.5, -1.2, 0], prio: 6, side: 'below' },
      { id: 'vent', text: T('vent', 'Vent mast'), at: [24.8, 5.3, 0], prio: 6 },
      { id: 'pump', text: T('pump', 'Pump, in the liquid'), at: [tl + .7, -.6, 0], prio: 5, side: 'below' },
      { id: 'hx', text: T('hx', 'Heat exchanger'), at: [11.0, 1.0, 4.1], prio: 6 },
      { id: 'h2line', text: T('h2line', 'Vacuum-jacketed line'), at: [12.6, 1.2, .5], prio: 5 },
      { id: 'stack', text: T('stack', 'Fuel-cell stack'), at: [11.1, 1.0, 4.1], prio: 8 },
      { id: 'comp', text: T('comp', 'Air compressor'), at: [10.35, .72, -4.1], prio: 6, side: 'left' },
      { id: 'rad', text: T('rad', 'Radiator'), at: [11.4, .42, 4.1], prio: 7, side: 'below' },
      { id: 'water', text: T('water', 'Water out'), at: [13.2, .6, 4.1], prio: 4 },
      { id: 'rows', text: T('rows', `Seat rows lost: ${B.rowsGone || 0} of 13`), at: [ROW0 + (NROW - Math.max(1, B.rowsGone || 1)) * PITCH, -.3, 1.3], prio: 7, side: 'left' },
      { id: 'le', text: T('le', 'Wing leading edge'), at: [leX(7), YW, 7], prio: 7 },
      { id: 'tips', text: T('tips', 'Wingtips'), at: [leX(13.2), YW, 13.2], prio: 6 },
      { id: 'tail', text: T('tail', 'Tail cone'), at: [26.4, .5, 0], prio: 7 },
      { id: 'bli', text: T('bli', 'Tail fan: swallows the slow air'), at: [26.55, 1.3, 0], prio: 8 },
      { id: 'wake', text: T('wake', st.bli ? 'Wake filled in' : 'Wake: slowed air left behind'), at: [29.5, yFus(27) - 2.4, 0], prio: 7, side: 'below' },
      { id: 'blown', text: T('blown', 'Blown wing'), at: [leX(5) + 1.2, YW + .4, 5], prio: 6 },
      { id: 'ghost', text: T('ghost', 'Original wing'), at: [XW + 2.6, YW, -9], prio: 5 },
      { id: 'yaw', text: T('yaw', 'Yaw'), at: [24.2, 6.4, -1.4], prio: 8 },
      { id: 'dead', text: T('dead', 'Failed motor'), at: [outer.x, outer.y + .4, outer.z], prio: 9 },
      { id: 'props', text: T('props', `${N} propellers`), at: [leX(9) - .5, YW + .6, -9], prio: 6, side: 'left' }
    ];
    L.forEach(l => { if (acts[l.id]) { l.act = acts[l.id]; l.hot = true; } });
    return L;
  }
  function describe(st) {
    if (st.pt && st.pt !== 'none') {
      const name = { conv: 'conventional turboprop', parallel: 'parallel hybrid', series: 'series hybrid', turbo: 'turboelectric', elec: 'all-electric', fc: 'fuel-cell electric', h2burn: 'hydrogen-burning turboprop' }[st.pt];
      return `The glass aircraft with a ${name} power train. Beads flow along the links: straw for fuel, violet dashes for electricity, cyan beads for hydrogen.${B.rowsGone ? ` ${B.rowsGone} seat rows have been removed.` : ''}`;
    }
    if (st.h2 > .01) return `The aircraft with a liquid-hydrogen tank in the rear cabin. ${B.rowsGone || 0} seat rows lost.`;
    if ((st.N || 2) > 2) return `The aircraft with ${Math.round(st.N)} small propellers along the wing${st.blow > .01 ? ', blowing fast air over it' : ''}.`;
    return `A glass regional airliner in cruise. ${st.contrail && !st.lower ? 'A white contrail streams behind each engine. ' : ''}A grey band behind each engine stands for its CO₂.${st.saf > .02 ? ` The wing fuel is ${Math.round(st.saf * 100)} percent clean fuel.` : ''}`;
  }
  /* 2D fallback: side elevation with components, links and tank; plan view for the wing poses */
  function box2D(st, pose) { if (pose === 'plume') return [8, -3, 24, 8]; if (pose === 'wing' || pose === 'plan' || pose === 'fail') return [0, -15, 32, 30]; if (pose === 'tail') return [20, -3, 14, 7]; if (pose === 'tank') return [4, -2.5, 22, 8]; if (pose === 'nac') return [8, -2, 7, 5]; return (st.trails === false ? [-1, -3, 32, 10] : [-2, -6, 60, 16]); }
  function draw2D(G, st, info) {
    const ns = 'http://www.w3.org/2000/svg', px = 1 / info.k;
    const add = (tag, a) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); G.appendChild(e); return e; };
    const pose = info.pose;
    if (pose === 'wing' || pose === 'plan' || pose === 'fail') { /* plan view: x right = along fuselage, y up = span */
      const N = Math.round(clamp(st.N || 2, 2, 16)), ch = st.chord == null ? 1 : st.chord;
      add('path', { d: `M0,0 C2,1.4 4,1.45 6,1.45 L20,1.45 L27,.3 L27,-.3 L20,-1.45 L6,-1.45 C4,-1.45 2,-1.4 0,0Z`, fill: '#bfd6ff', opacity: .15, stroke: '#f4f1ea', 'stroke-width': 1.5 * px });
      const wing = c => `M${XW},0 L${XW + .8},13.5 L${XW + .8 + 1.6 * c},13.5 L${XW + 3 * c},0 L${XW + .8 + 1.6 * c},-13.5 L${XW + .8},-13.5Z`;
      if (ch < .985) add('path', { d: wing(1), fill: 'none', stroke: '#ff7a3d', 'stroke-width': 1.5 * px, 'stroke-dasharray': `${4 * px} ${3 * px}` });
      add('path', { d: wing(ch), fill: '#bfd6ff', opacity: .2, stroke: '#f4f1ea', 'stroke-width': 1.5 * px });
      (B.props && B.props.length ? B.props : ENG.map(p => ({ x: p[0], z: p[2], d: 3.9 }))).forEach(p => {
        if (st.blow > .01 && !p.fold && !p.tip && !p.dead) add('rect', { x: p.x, y: p.z - p.d * .45, width: leX(p.z) + chordAt(p.z) * ch - p.x + 1, height: p.d * .9, fill: '#8fd0ff', opacity: .25 * st.blow });
        add('rect', { x: p.x - .08, y: p.z - p.d / 2, width: .16, height: p.d, rx: .08, fill: p.dead ? '#ff4f00' : '#d9d6cf', opacity: p.fold ? .4 : 1 });
      });
      if (!B.props || !B.props.length) layoutProps(st);
      return;
    }
    const wv = clamp(st.co2 == null ? 1 : st.co2, 0, 1.6);
    if (st.trails !== false) { add('path', { d: `M13,1 L60,${1 + 1.6 * wv} L60,${1 - 1.6 * wv - 1.5}Z`, fill: '#9aa3ad', opacity: .35 }); if (st.contrail && !st.lower) add('path', { d: 'M14,1 L58,1.4', stroke: '#fff', 'stroke-width': 6 * px, 'stroke-dasharray': `${3 * px} ${5 * px}`, opacity: .8 }); }
    let d = ''; for (let i = 0; i <= 40; i++) { const x = L * i / 40; d += (i ? 'L' : 'M') + x.toFixed(2) + ',' + (rFus(x) + yFus(x)).toFixed(2); } for (let i = 40; i >= 0; i--) { const x = L * i / 40; d += 'L' + x.toFixed(2) + ',' + (-rFus(x) + yFus(x)).toFixed(2); }
    add('path', { d: d + 'Z', fill: '#bfd6ff', opacity: .12, stroke: '#f4f1ea', 'stroke-width': 1.5 * px });
    /* seats */
    for (let r = 0; r < NROW; r++) if (r < NROW - (B.rowsGone || 0)) add('rect', { x: ROW0 + r * PITCH - .2, y: -.62, width: .4, height: .55, fill: '#f4f1ea', opacity: .3 });
    const kerMode = !(st.pt === 'elec' || st.pt === 'fc' || st.pt === 'h2burn') && (st.h2 || 0) < .99;
    if (kerMode) add('rect', { x: XW, y: YW - .1, width: 3, height: .35, fill: st.saf > .5 ? '#52c46a' : '#d8b25a' });
    add('path', { d: `M22.6,1 L24.8,5 L26.6,5 L26,1Z`, fill: '#bfd6ff', opacity: .15, stroke: st.fail ? '#ff4f00' : '#f4f1ea', 'stroke-width': 1.5 * px });
    add('rect', { x: 9.8, y: .55, width: 3.4, height: .9, rx: .4, fill: '#d9d6cf', opacity: st.pt && st.pt !== 'none' ? .25 : 1 });
    add('rect', { x: 9.6, y: -.95, width: .08, height: 3.9, fill: '#2b2f36' });
    /* power-train blocks and dashed animated links */
    const mode = MODES[st.pt] ? st.pt : 'none', has = k => MODES[mode].includes(k);
    const blk = (x, y, w, h, c, r) => add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: r == null ? .08 : r, fill: c });
    if (has('turb')) blk(11.6, 1.0, 1.4 * Math.sqrt(st.turb || 1), .55 * Math.sqrt(st.turb || 1), '#b3aca0');
    if (has('motor')) blk(10.3, 1.0, .45, .5, '#b79cff');
    if (has('inv')) blk(11.0, 1.3, .6, .15, '#b79cff');
    if (has('tailT')) blk(22.4, .2, 1.6, .6, '#b3aca0');
    if (has('gen')) blk(23.75, .2, .6, .6, '#b79cff');
    if (has('stack')) blk(11.1, 1.0, 1.0, .6, '#e9e4d8');
    if (has('rad')) blk(11.4, .42, 1.4, .12, '#c9b79c');
    if (has('batt')) { const kg = st.battKg == null ? 1200 : st.battKg; const l1 = Math.min(kg / 400, 10); blk(11.8, -.95, l1, .22, '#7f63d9', .04); const l2 = Math.min(Math.max(0, kg / 400 - 10), 10.5); if (l2 > 0) blk(ROW0 + (NROW - 1) * PITCH + .3 - l2 / 2, -.5, l2, .35, '#7f63d9', .04); }
    const showTank = (st.pt === 'fc' || st.pt === 'h2burn' || (st.h2 || 0) > .01) && !st.slab;
    if (showTank) { const t = st.ins == null ? .15 : st.ins, Lc = (st.tankL == null ? 1.6 : st.tankL), x0 = B.tankX0 || 16; add('rect', { x: x0, y: -1.25 - t + .1, width: Lc + 2.5 + 2 * t, height: 2.5 + 2 * t, rx: 1.25 + t, fill: '#f4f1ea', opacity: .15 }); add('rect', { x: x0 + t, y: -1.15, width: Lc + 2.5, height: 2.5, rx: 1.25, fill: '#8ff0e0', opacity: .55 }); }
    const off = info.rm ? 0 : -(info.t * 1.5) % 1;
    const pw = Object.assign({}, PW0[mode], st.pw || {});
    linkDefs(mode, st).forEach(l => { if ((pw[l.k] || 0) < .02 || l.pts[0][2] < 0) return; const c = { h2: '#8ff0e0', el: '#b79cff', ker: '#e8c26a' }[l.c]; add('path', { d: 'M' + l.pts.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' L'), fill: 'none', stroke: c, 'stroke-width': 3 * px, 'stroke-dasharray': l.c === 'el' ? `${.3} ${.2}` : `${.12} ${.22}`, 'stroke-dashoffset': off, 'stroke-linecap': 'round' }); });
    if (st.bli) add('rect', { x: 26.3, y: -.3, width: .5, height: 1.6, rx: .1, fill: '#d9d6cf' });
    if (st.wake) { const slow = st.slow == null ? .85 : st.slow, def = (1 - slow) * (st.bli ? 0 : 1); for (let i = 0; i < 9; i++) { const yy = (i - 4) * .38 + .5, prof = 1 - def * 2.2 * Math.exp(-Math.pow((i - 4) * .38 / .75, 2)); add('path', { d: `M28.6,${yy} L${28.6 + 2.2 * Math.max(.15, prof)},${yy}`, stroke: '#8fd0ff', 'stroke-width': 2.5 * px, 'marker-end': '' }); } }
  }

  M12.scene('B', {
    title: 'The glass aircraft',
    defaults: { saf: 0, co2: 1, contrail: false, lower: false, fuel: .8, trails: true, pt: 'none', pw: null, turb: 1, motorKW: 1000, battKg: null, xray: false, h2: 0, tankL: 1.6, ins: .15, frost: .5, vent: 0, slab: false, tankV: 7.7, rows: 3, N: 2, d: null, blow: 0, chord: 1, fold: false, showLift: false, vjv: 1.6, bli: false, wake: false, slow: .85, fail: false, radK: 1, lt: null, acts: null },
    build, apply, update, poses, poseFor, labels, describe, draw2D, box2D,
    animates2D: st => (st.pt && st.pt !== 'none') || st.trails !== false,
    parts: [['Glass aircraft', 'n1', 'hook'], ['CO₂ trail', 'n1', 'engine'], ['Contrail', 'n1', 'engine'], ['Wing fuel', 'n1', 'intuition'],
      ['Battery bank', 'n4', 'intuition'], ['Inverter', 'n5', 'engine'], ['Series hybrid', 'n4', 'intuition'], ['Parallel hybrid', 'n4', 'intuition'], ['Turboelectric', 'n4', 'intuition'],
      ['Liquid-hydrogen tank', 'n7', 'hook'], ['Boil-off vent', 'n7', 'intuition'], ['Blown wing', 'n12', 'intuition'], ['Tail fan (boundary-layer ingestion)', 'n12', 'intuition'], ['Wingtip propeller', 'n12', 'engine'], ['Radiator', 'n8', 'engine']]
  });
})();
