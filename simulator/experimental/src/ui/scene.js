/* Experimental engines lab · 3D stage.  Procedural three.js models built from each engine's live result.
   Axis convention: engine axis along +x, air enters at -x.  1 unit = 1 m for engines (vehicles are scaled). */
var XScene = (function () {
  'use strict';
  var T = null, R, scene, cam, ctl, composer, bloom, root, clock, envTex, raf = 0, running = false;
  var power = 1, current = null, flow = null, spinners = [], animFns = [], safe = { x: 0, y: 0, w: 1, h: 1 }, reduced = false, fitInfo = null;
  var M = {};

  /* ---------------- colour: temperature to colour (cold air blue -> white -> orange -> red) ---------------- */
  var STOPS = [[220, [0.25, 0.55, 1.0]], [300, [0.35, 0.68, 1.0]], [450, [0.75, 0.86, 1.0]], [700, [1.0, 0.85, 0.55]], [1100, [1.0, 0.55, 0.15]], [1600, [1.0, 0.27, 0.05]], [2400, [1.0, 0.12, 0.12]], [3200, [1.0, 0.45, 0.7]]];
  function tcol(Tk) {
    if (Tk <= STOPS[0][0]) return STOPS[0][1];
    for (var i = 1; i < STOPS.length; i++) if (Tk <= STOPS[i][0]) { var a = STOPS[i - 1], b = STOPS[i], u = (Tk - a[0]) / (b[0] - a[0]); return [a[1][0] + (b[1][0] - a[1][0]) * u, a[1][1] + (b[1][1] - a[1][1]) * u, a[1][2] + (b[1][2] - a[1][2]) * u]; }
    return STOPS[STOPS.length - 1][1];
  }
  function tcss(Tk) { var c = tcol(Tk); return 'rgb(' + Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255) + ')'; }

  /* ---------------- set up ---------------- */
  function init(canvas, opts) {
    T = window.THREE; if (!T) throw new Error('three.js not loaded');
    if (T.ColorManagement) T.ColorManagement.legacyMode = false; // treat hex colours as sRGB
    reduced = !!(opts && opts.reduced);
    R = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
    scene = new T.Scene();
    cam = new T.PerspectiveCamera(32, 1, 0.05, 400);
    cam.position.set(4, 2, 9);
    if (T.RoomEnvironment) { var pm = new T.PMREMGenerator(R); envTex = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; scene.environment = envTex; }
    scene.userData.envI = 0.55;
    scene.add(new T.HemisphereLight(0xdfe8ff, 0x2a2520, 0.55));
    var key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(4, 8, 6); scene.add(key);
    var rim = new T.DirectionalLight(0x8fb8ff, 0.7); rim.position.set(-6, 2, -5); scene.add(rim);
    root = new T.Group(); scene.add(root);
    ctl = new T.OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.enablePan = false; ctl.minDistance = 1; ctl.maxDistance = 80;
    ctl.addEventListener('start', function () { if (opts && opts.onInteract) opts.onInteract(); });
    clock = new T.Clock();
    materials(); tameEnv();
    return true;
  }
  function materials() {
    M.metal = new T.MeshStandardMaterial({ color: 0xb9b4ac, metalness: 0.85, roughness: 0.32 });
    M.dark = new T.MeshStandardMaterial({ color: 0x5c5a57, metalness: 0.8, roughness: 0.45 });
    M.ti = new T.MeshStandardMaterial({ color: 0x9da3aa, metalness: 0.9, roughness: 0.28 });
    M.hot = new T.MeshStandardMaterial({ color: 0x8a6d55, metalness: 0.75, roughness: 0.4, emissive: 0x3a1203, emissiveIntensity: 0.6 });
    M.nacelle = new T.MeshStandardMaterial({ color: 0xc9c6c0, metalness: 0.25, roughness: 0.42, side: T.DoubleSide });
    M.cut = new T.MeshStandardMaterial({ color: 0xff4f00, metalness: 0.1, roughness: 0.6, side: T.DoubleSide });
    M.inner = new T.MeshStandardMaterial({ color: 0x6f747b, metalness: 0.6, roughness: 0.5, side: T.DoubleSide });
    M.composite = new T.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.3, roughness: 0.35 });
    M.blueComp = new T.MeshStandardMaterial({ color: 0x2a3a55, metalness: 0.5, roughness: 0.32, side: T.DoubleSide });
    M.copper = new T.MeshStandardMaterial({ color: 0xc8743c, metalness: 0.9, roughness: 0.3, emissive: 0x2a0d00, emissiveIntensity: 0.4 });
    M.frost = new T.MeshStandardMaterial({ color: 0xdff4ff, metalness: 0.2, roughness: 0.25, emissive: 0x0a2a40, emissiveIntensity: 0.5 });
    M.battery = new T.MeshStandardMaterial({ color: 0x2f3a2c, metalness: 0.3, roughness: 0.5 });
    M.body = new T.MeshStandardMaterial({ color: 0x3a3f47, metalness: 0.55, roughness: 0.42, side: T.DoubleSide });
    M.bodyLight = new T.MeshStandardMaterial({ color: 0x8f8c86, metalness: 0.25, roughness: 0.5, side: T.DoubleSide });
    M._glassTmp = 0;
    M.glass = new T.MeshPhysicalMaterial({ color: 0x9fd0ff, metalness: 0, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.25, side: T.DoubleSide, depthWrite: false });
  }
  function tameEnv() { for (var k in M) if (M[k] && M[k].isMeshStandardMaterial) M[k].envMapIntensity = 0.6; }
  function glow(color, op) { return new T.MeshBasicMaterial({ color: color, transparent: true, opacity: op == null ? 0.85 : op, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }); }

  /* ---------------- geometry helpers ---------------- */
  var CUT = 0.62 * Math.PI, CUTC = -0.5; // angle removed for the cutaway, centred toward the camera (+z, a little +y)
  var CSTART = CUTC + CUT / 2;
  // revolve a profile [[x, r], ...] around the x axis
  function lathe(pts, mat, o) {
    o = o || {};
    var v = pts.map(function (p) { return new T.Vector2(Math.max(0.0005, p[1]), p[0]); });
    var full = o.full, start = full ? 0 : (o.start != null ? o.start : CSTART), len = full ? Math.PI * 2 : Math.PI * 2 - CUT;
    var g = new T.LatheGeometry(v, o.seg || 72, start, len);
    var m = new T.Mesh(g, mat); m.rotation.z = -Math.PI / 2; return m;
  }
  // thick shell (nacelle / casing): outer profile front->back, inner profile front->back
  function shell(outer, inner, mat, o) {
    var pts = outer.slice(); for (var i = inner.length - 1; i >= 0; i--) pts.push(inner[i]); pts.push(outer[0]);
    var g = new T.Group(), m = lathe(pts, mat, o); g.add(m);
    if (!(o && o.full)) { // paint the cut faces orange (two flat caps)
      var shape = new T.Shape(); shape.moveTo(outer[0][0], outer[0][1]);
      for (var a = 1; a < outer.length; a++) shape.lineTo(outer[a][0], outer[a][1]);
      for (var b = inner.length - 1; b >= 0; b--) shape.lineTo(inner[b][0], inner[b][1]);
      var sg = new T.ShapeGeometry(shape);
      [0, 1].forEach(function (k) {
        var cap = new T.Mesh(sg, M.cut), ang = (o && o.start != null ? o.start : CSTART) + (k ? Math.PI * 2 - CUT : 0);
        // a lathe vertex at angle phi lands at (y, z) = r(-sin phi, cos phi), i.e. rotation about x by phi + 90 degrees
        cap.rotation.x = ang + Math.PI / 2; g.add(cap);
      });
    }
    return g;
  }
  function cyl(x0, x1, r0, r1, mat, o) { return lathe([[x0, r0], [x1, r1]], mat, o); }
  // blade row: n blades between rHub and rTip, axial chord c at x
  function blades(n, x, rHub, rTip, c, mat, o) {
    o = o || {}; var span = rTip - rHub, segY = 8, th = o.t || Math.max(0.006, c * 0.06);
    var g = new T.BoxGeometry(c, span, th, 2, segY, 1), pos = g.attributes.position, v = new T.Vector3();
    var stag0 = o.stagger == null ? 0.6 : o.stagger, tw = o.twist == null ? 0.5 : o.twist, sw = o.sweep || 0, camb = o.camber == null ? 0.25 : o.camber;
    for (var i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); var s = (v.y + span / 2) / span; // 0 hub -> 1 tip
      var ang = stag0 + tw * s, cx = v.x * (1 - 0.35 * s * (o.taper || 0)), cz = v.z + camb * c * (0.25 - Math.pow(v.x / c, 2)) * (o.dir || 1);
      var x2 = cx * Math.cos(ang) - cz * Math.sin(ang), z2 = cx * Math.sin(ang) + cz * Math.cos(ang);
      pos.setXYZ(i, x2 + sw * s * s, v.y + span / 2 + rHub, z2 * (o.dir || 1));
    }
    g.computeVertexNormals();
    var im = new T.InstancedMesh(g, mat, n), m4 = new T.Matrix4(), q = new T.Quaternion(), ax = new T.Vector3(1, 0, 0);
    for (var k = 0; k < n; k++) { q.setFromAxisAngle(ax, k * Math.PI * 2 / n); m4.compose(new T.Vector3(x, 0, 0), q, new T.Vector3(1, 1, 1)); im.setMatrixAt(k, m4); }
    var grp = new T.Group(); grp.add(im); grp.userData.isRotor = true; return grp;
  }
  function spin(obj, rate) { spinners.push({ o: obj, w: rate }); return obj; }
  function torus(x, r, tube, mat, arc) { var m = new T.Mesh(new T.TorusGeometry(r, tube, 10, 64, arc || Math.PI * 2), mat); m.rotation.y = Math.PI / 2; m.position.x = x; return m; }
  function box(x, y, z, sx, sy, sz, mat) { var m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); return m; }

  /* ---------------- flow particles ---------------- */
  // paths: [{ pts: [[x, r], ...], T: [temps per point], n: particles, speed, spread: radial half-width, z2d: for flat vehicles }]
  function Flow(paths) {
    var N = 0; paths.forEach(function (p) { N += p.n; });
    var geo = new T.BufferGeometry(), pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
    var mat = new T.PointsMaterial({ size: 0.045, vertexColors: true, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true, map: dotTex() });
    var pts = new T.Points(geo, mat), P = [], idx = 0;
    paths.forEach(function (p) {
      // cumulative length
      var L = [0]; for (var i = 1; i < p.pts.length; i++) L.push(L[i - 1] + Math.hypot(p.pts[i][0] - p.pts[i - 1][0], p.pts[i][1] - p.pts[i - 1][1]));
      for (var k = 0; k < p.n; k++) P.push({ path: p, L: L, u: Math.random(), th: p.flat ? 0 : (p.thMin || 0) + Math.random() * ((p.thMax == null ? Math.PI * 2 : p.thMax) - (p.thMin || 0)), dr: (Math.random() - 0.5) * 2 * (p.spread || 0), dz: (Math.random() - 0.5) * (p.width || 0), i: idx++ });
    });
    function at(p, u) {
      var L = p.L, s = u * L[L.length - 1], j = 1; while (j < L.length - 1 && L[j] < s) j++;
      var a = p.path.pts[j - 1], b = p.path.pts[j], f = (s - L[j - 1]) / Math.max(1e-9, L[j] - L[j - 1]);
      var Ta = p.path.T[j - 1], Tb = p.path.T[j];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Ta + (Tb - Ta) * f, j];
    }
    function step(dt) {
      for (var i = 0; i < P.length; i++) {
        var q = P[i], sp = q.path.speed || 0.25; q.u += dt * sp * (0.8 + 0.4 * ((q.i * 7919) % 100) / 100); if (q.u > 1) q.u -= 1;
        var a = at(q, q.u), r = a[1] + q.dr, c = tcol(a[2]), o = q.i * 3;
        if (q.path.flat) { pos[o] = a[0]; pos[o + 1] = a[1] + q.dr; pos[o + 2] = q.dz + (q.path.z || 0); }
        else { pos[o] = a[0]; pos[o + 1] = r * Math.cos(q.th) + (q.path.y || 0); pos[o + 2] = r * Math.sin(q.th) + (q.path.zc || 0); }
        var fade = Math.min(1, q.u * 8, (1 - q.u) * 6);
        col[o] = c[0] * fade; col[o + 1] = c[1] * fade; col[o + 2] = c[2] * fade;
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    }
    step(0);
    return { obj: pts, step: step };
  }
  var _dot = null;
  function dotTex() {
    if (_dot) return _dot; var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    _dot = new T.CanvasTexture(c); return _dot;
  }
  // station temperature lookup by id from a result
  function stT(r, id, dflt) { if (!r || !r.stations) return dflt; for (var i = 0; i < r.stations.length; i++) if (r.stations[i].id === id) return r.stations[i].Tt; return dflt; }

  /* =====================================================================
     Model builders.  Each returns { g: Group, flow: [paths], spin: [], anim: fn(t) }
     ===================================================================== */
  var B = {};

  // generic separate-flow turbofan; o: { D, coreR, geared, motor, ic, rec, pgc, h2, bli, third, slim }
  function turbofanModel(r, o) {
    var g = new T.Group(), D = clampN(o.D || 2, 0.8, 4.2), Rf = D / 2, Rc = clampN(o.coreR || Rf * 0.42, 0.22, 0.7), L = 2.2 + Rf * 1.3, x0 = -L * 0.45;
    var xFan = x0 + Rf * 0.55, xNacEnd = x0 + L * (o.slim ? 0.98 : 0.62), xCoreEnd = x0 + L, rHubFan = Rf * 0.3;
    // nacelle
    var lip = Rf * 1.06;
    var outer = [[x0, lip], [x0 + 0.12, lip + 0.06], [x0 + L * 0.25, lip + 0.08], [xNacEnd - 0.3, lip * 0.95], [xNacEnd, lip * 0.86]];
    var inner = [[x0, lip - 0.02], [x0 + 0.15, Rf * 1.01], [xFan + 0.3, Rf * 1.0], [xNacEnd - 0.2, Rc * 1.55], [xNacEnd, Rc * 1.45]];
    g.add(shell(outer, inner, M.nacelle));
    // spinner + fan
    g.add(lathe([[x0 + 0.05, 0.001], [xFan - 0.15, rHubFan * 0.7], [xFan + 0.08, rHubFan]], M.metal, { full: true }));
    var fanBl = blades(o.fanBlades || 18, xFan, rHubFan, Rf * 0.995, Math.min(0.6, Rf * 0.38), M.ti, { stagger: 0.75, twist: 0.65, sweep: 0.08, camber: 0.18, t: 0.012 });
    g.add(spin(fanBl, o.geared ? 2.4 : 4.2));
    // OGVs
    g.add(blades(36, xFan + Rf * 0.42 + 0.15, Rc * 1.45, Rf * 0.99, 0.12, M.dark, { stagger: 0.12, twist: 0.0, camber: 0.1, t: 0.008 }));
    // core casing (cut)
    var xc0 = xFan + 0.2, coreOuter = [[xc0, Rc * 1.35], [xc0 + 0.8, Rc * 1.3], [xCoreEnd - 0.7, Rc * 1.25], [xCoreEnd - 0.1, Rc * 0.95]];
    var coreInner = [[xc0, Rc * 1.2], [xc0 + 0.8, Rc * 1.1], [xCoreEnd - 0.7, Rc * 1.1], [xCoreEnd - 0.1, Rc * 0.86]];
    g.add(shell(coreOuter, coreInner, M.inner));
    // spool drum
    var xb = xc0 + 0.25, xhpc0 = xc0 + 0.75, xhpc1 = xhpc0 + 0.75 + Rc * 0.4, xcomb0 = xhpc1 + 0.05, xcomb1 = xcomb0 + 0.42, xhpt = xcomb1 + 0.08, xlpt0 = xhpt + 0.25, xlpt1 = Math.min(xCoreEnd - 0.4, xlpt0 + 0.85);
    g.add(lathe([[xFan + 0.05, rHubFan], [xb, Rc * 0.75], [xhpc0, Rc * 0.7], [xhpc1, Rc * 0.82], [xcomb0, Rc * 0.55], [xcomb1, Rc * 0.55], [xhpt, Rc * 0.75], [xlpt1, Rc * 0.62], [xCoreEnd + 0.3, 0.02]], M.dark, { full: false }));
    // booster stages
    for (var i = 0; i < 3; i++) g.add(spin(blades(40, xb + i * 0.13, Rc * 0.75, Rc * 1.08, 0.07, M.ti, { stagger: 0.6, twist: 0.2, camber: 0.15 }), o.geared ? 7 : 4.2));
    // HPC: n stages tapering
    var nH = 8; for (var h = 0; h < nH; h++) { var u = h / (nH - 1), xh = xhpc0 + u * (xhpc1 - xhpc0), rin = Rc * (0.72 + 0.12 * u), rout = Rc * (1.05 - 0.08 * u); g.add(spin(blades(48, xh, rin, rout, 0.06, M.ti, { stagger: 0.7, twist: 0.15, camber: 0.12 }), 9)); }
    // combustor
    if (o.pgc) {
      // rotating detonation annulus: dark ring with a glowing wave that runs round it
      g.add(cyl(xcomb0, xcomb1, Rc * 1.02, Rc * 1.02, M.hot)); g.add(cyl(xcomb0, xcomb1, Rc * 0.62, Rc * 0.62, M.hot));
      var wave = new T.Mesh(new T.BoxGeometry((xcomb1 - xcomb0) * 1.05, Rc * 0.42, 0.12), glow(0xffd27a, 1)); var wg = new T.Group(); wave.position.set((xcomb0 + xcomb1) / 2, Rc * 0.82, 0); wg.add(wave);
      if (o.pgc === 'pde') { wg.visible = false; for (var tb = 0; tb < 8; tb++) { var tube = new T.Mesh(new T.CylinderGeometry(Rc * 0.1, Rc * 0.1, xcomb1 - xcomb0, 16), M.hot); tube.rotation.z = Math.PI / 2; var a8 = tb * Math.PI / 4; tube.position.set((xcomb0 + xcomb1) / 2, Rc * 0.82 * Math.cos(a8), Rc * 0.82 * Math.sin(a8)); g.add(tube); var fl = new T.Mesh(new T.CylinderGeometry(Rc * 0.09, Rc * 0.09, (xcomb1 - xcomb0) * 0.9, 12), glow(0xff8a30, 0)); fl.rotation.z = Math.PI / 2; fl.position.copy(tube.position); fl.userData.k = tb; g.add(fl); animFns.push((function (f) { return function (t) { var ph = (t * 6 + f.userData.k / 8) % 1; f.material.opacity = ph < 0.25 ? 1 - ph * 4 : 0; }; })(fl)); } }
      g.add(wg); spinners.push({ o: wg, w: reduced ? 0 : 22 });
      var ring = new T.Mesh(new T.CylinderGeometry(Rc * 0.84, Rc * 0.84, xcomb1 - xcomb0, 48, 1, true), glow(0xff6a20, 0.22)); ring.rotation.z = Math.PI / 2; ring.position.x = (xcomb0 + xcomb1) / 2; g.add(ring);
    } else {
      g.add(lathe([[xcomb0, Rc * 0.98], [xcomb0 + 0.1, Rc * 1.02], [xcomb1, Rc * 0.95]], M.hot));
      var fx = new T.Mesh(new T.CylinderGeometry(Rc * 0.84, Rc * 0.84, xcomb1 - xcomb0, 48, 1, true), glow(o.h2 ? 0x8fd8ff : 0xff7a2a, 0.55)); fx.rotation.z = Math.PI / 2; fx.position.x = (xcomb0 + xcomb1) / 2; g.add(fx);
      animFns.push(function (t) { fx.material.opacity = (0.15 + 0.4 * power) + 0.12 * Math.sin(t * 17) * Math.sin(t * 5.3); });
    }
    // turbines
    g.add(spin(blades(60, xhpt, Rc * 0.7, Rc * 0.98, 0.08, M.hot, { stagger: -0.8, twist: -0.1, camber: 0.3, dir: -1 }), 9));
    var nL = o.geared ? 3 : 5; for (var l = 0; l < nL; l++) { var xl = xlpt0 + l * (xlpt1 - xlpt0) / Math.max(1, nL - 1), rl1 = Rc * (0.98 + 0.14 * l / nL); g.add(spin(blades(72, xl, Rc * 0.62, rl1, 0.07, M.hot, { stagger: -0.7, twist: -0.2, camber: 0.25, dir: -1 }), o.geared ? 7 : 4.2)); }
    // exhaust plug
    g.add(lathe([[xlpt1, Rc * 0.6], [xCoreEnd - 0.1, Rc * 0.45], [xCoreEnd + 0.45, 0.01]], M.dark, { full: true }));
    // gearbox (planetary) behind the fan
    if (o.geared) {
      var xg = xFan + 0.35, gg = new T.Group();
      gg.add(torus(xg, Rc * 0.55, 0.035, M.copper));
      for (var pl = 0; pl < 5; pl++) { var gear = new T.Mesh(new T.CylinderGeometry(Rc * 0.16, Rc * 0.16, 0.12, 20), M.copper); gear.rotation.z = Math.PI / 2; var ap = pl * Math.PI * 2 / 5; gear.position.set(xg, Rc * 0.36 * Math.cos(ap), Rc * 0.36 * Math.sin(ap)); gg.add(gear); }
      var sun = new T.Mesh(new T.CylinderGeometry(Rc * 0.18, Rc * 0.18, 0.14, 24), M.metal); sun.rotation.z = Math.PI / 2; sun.position.x = xg; gg.add(sun);
      g.add(spin(gg, 1.2));
    }
    if (o.motor) { // electric motor ring on the LP shaft + cable to a battery pack
      var mr = torus(xb - 0.05, Rc * 0.55, 0.07, M.copper); g.add(mr);
      var coil = torus(xb - 0.05, Rc * 0.55, 0.075, glow(0xffd166, 0.25 + 0.6 * o.motor)); g.add(coil);
      animFns.push(function (t) { coil.material.opacity = (0.2 + 0.6 * o.motor) * (0.75 + 0.25 * Math.sin(t * 9)); });
      var pack = new T.Group(); for (var c = 0; c < 6; c++) pack.add(box(xb + 0.2 * c - 0.3, -lip - 0.75, 0.0, 0.17, 0.32, 0.5, M.battery)); g.add(pack);
      var cab = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(xb, -lip - 0.55, 0), new T.Vector3(xb, -lip * 0.6, 0.2), new T.Vector3(xb - 0.05, -Rc * 0.6, 0.05)]), 20, 0.025, 6), glow(0xffd166, 0.9)); g.add(cab);
    }
    if (o.ic) { var icx = xhpc0 - 0.12; for (var f = 0; f < 10; f++) g.add(torus(icx - f * 0.02, Rc * 1.42 + f * 0.012, 0.012, M.copper)); }
    if (o.rec) { var rx = xCoreEnd - 0.25; for (var f2 = 0; f2 < 14; f2++) g.add(torus(rx - f2 * 0.03, Rc * 1.12, 0.014, M.hot)); }
    if (o.h2) { // insulated fuel line, frosty blue
      var line = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(x0 + L * 0.3, lip + 0.45, -0.1), new T.Vector3(xcomb0 - 0.2, lip * 0.6, -0.1), new T.Vector3(xcomb0, Rc * 1.1, -0.05)]), 30, 0.04, 8), M.frost); g.add(line);
      if (o.h2 > 1) { var lc = torus(xhpc0 - 0.1, Rc * 1.38, 0.05, M.frost); g.add(lc); }
    }
    // flow
    var T0 = stT(r, '0', 250), T2 = stT(r, '2', T0), T13 = stT(r, '13', T2 + 30), T25 = stT(r, '25', T2 + 70), T3 = stT(r, '3', 800), T4 = stT(r, '4', 1600), T45 = stT(r, '45', 1200), T5 = stT(r, '5', 850), T35 = stT(r, '35', T3), T26 = stT(r, '26', T25);
    var by = { pts: [[x0 - 1.2, Rf * 0.75], [x0, Rf * 0.75], [xFan, Rf * 0.72], [xNacEnd - 0.3, (Rf * 0.8 + Rc * 1.4) / 2], [xNacEnd, Rc * 1.55], [xCoreEnd + 1.5, Rc * 1.6]], T: [T0, T0, T13, T13, T13, T13], n: 520, speed: 0.22, spread: Rf * 0.18 };
    var core = { pts: [[x0 - 1.2, Rc * 0.5], [xFan, rHubFan * 1.1], [xb, Rc * 0.92], [xhpc0, Rc * 0.9], [xhpc1, Rc * 0.94], [xcomb0, Rc * 0.82], [xcomb1, Rc * 0.82], [xhpt, Rc * 0.85], [xlpt1, Rc * 0.85], [xCoreEnd, Rc * 0.6], [xCoreEnd + 1.8, Rc * 0.5]],
      T: [T0, T2, T25, T26, T3, o.rec ? T35 : T3, T4, T45, T5, T5, T5], n: 300, speed: 0.17, spread: Rc * 0.08 };
    var flows = [by, core];
    if (o.third) { flows.push({ pts: [[x0 - 1.2, Rf * 0.98], [x0, Rf * 0.98], [xNacEnd, lip * 0.95], [xNacEnd + 1.5, lip * 0.95]], T: [T0, T0, stT(r, '3S', T13), stT(r, '3S', T13)], n: Math.round(260 * o.third), speed: 0.2, spread: Rf * 0.03 }); }
    if (o.bli) { flows.push({ pts: [[x0 - 4, -Rf * 0.6], [x0 - 1, -Rf * 0.6], [x0, -Rf * 0.5]], T: [T0, T0, T0], n: 120, speed: 0.07, spread: Rf * 0.15, flat: true, width: Rf * 1.5 }); }
    // hot core plume: grows and brightens with the power lever
    var plume = new T.Mesh(new T.ConeGeometry(Rc * 0.42, 1, 32, 1, true), glow(o.h2 ? 0x9fdcff : 0xffa060, 0.0)); plume.rotation.z = Math.PI / 2; plume.position.x = xCoreEnd + 0.45 + 0.5; g.add(plume);
    animFns.push(function (t) { var pw = power; plume.scale.set(1, 0.6 + 2.6 * pw, 1); plume.position.x = xCoreEnd + 0.4 + (0.6 + 2.6 * pw) / 2; plume.material.opacity = (0.05 + 0.22 * pw) * (0.9 + 0.1 * Math.sin(t * 23)); });
    // station hotspots: points inside the cutaway, facing the camera
    var tags = [{ id: '2', x: xFan, r: rHubFan * 1.6, label: 'Fan' }, { id: '3', x: xhpc1, r: Rc * 0.9, label: 'Compressor exit' }, { id: '4', x: (xcomb0 + xcomb1) / 2, r: Rc * 0.82, label: o.pgc ? 'Detonation combustor' : 'Combustor' }, { id: '5', x: xlpt1, r: Rc * 0.85, label: 'Turbine exit' }];
    return { g: g, flows: flows, box: [x0 - 0.4, xCoreEnd + 0.6, lip + 0.1], tags: tags };
  }
  function clampN(v, a, b) { return v < a ? a : v > b ? b : v; }

  B.baseline = function (r) { return turbofanModel(r, { D: r.geo && r.geo.fanD }); };
  B.gtf = function (r, p) { return turbofanModel(r, { D: r.geo && r.geo.fanD, geared: p.geared, fanBlades: p.geared ? 16 : 22 }); };
  B.hybrid = function (r, p) { return turbofanModel(r, { D: r.geo && r.geo.fanD, motor: Math.max(0.05, p.H) }); };
  B.hydrogen = function (r, p) { return turbofanModel(r, { D: r.geo && r.geo.fanD, h2: p.fuel === 'H2' ? (p.precool > 0 ? 2 : 1) : 0 }); };
  B.icr = function (r, p) { return turbofanModel(r, { D: r.geo && r.geo.fanD, ic: p.ic, rec: p.rec }); };
  B.detonation = function (r, p) { return turbofanModel(r, { D: r.geo && r.geo.fanD, pgc: p.on ? p.mode : null }); };
  B.bli = function (r, p) {
    var m = turbofanModel(r, { D: r.geo && r.geo.fanD, bli: p.on });
    // a fuselage tail ahead and below the engine, so the swallowed boundary layer has somewhere to come from
    var Rf = (r.geo ? r.geo.fanD : 2) / 2, fus = new T.Group(), x0 = m.box[0] + 0.4;
    fus.add(lathe([[x0 - 7, 1.9], [x0 - 2.5, 1.9], [x0 - 0.2, Rf * 0.55]], M.bodyLight, { full: false }));
    fus.position.y = -Rf * 0.25; fus.scale.set(1, 1, 1); m.g.add(fus);
    if (p.on) { var sheet = new T.Mesh(new T.PlaneGeometry(6.5, Rf * 0.6), glow(0x5aa9ff, 0.12)); sheet.position.set(x0 - 3.4, -Rf * 0.55, 0); sheet.rotation.x = -Math.PI / 2; m.g.add(sheet); }
    m.box[0] = x0 - 7.2; return m;
  };
  B.adaptive = function (r, p) {
    var m = turbofanModel(r, { D: Math.max(1.0, (r.geo && r.geo.fanD) || 1.1), coreR: 0.32, slim: true, third: p.mode, fanBlades: 26 });
    // variable nozzle petals
    var xe = m.box[1] - 0.6, pet = new T.Group(); for (var i = 0; i < 16; i++) { var b = box(xe + 0.3, 0, 0, 0.6, 0.02, 0.16, M.dark); var a = i * Math.PI / 8; var hold = new T.Group(); b.position.set(0.3, 0.52 + 0.08 * p.mode, 0); b.rotation.z = -0.12 + 0.1 * p.mode; hold.add(b); hold.rotation.x = a; hold.position.x = xe; pet.add(hold); }
    m.g.add(pet); return m;
  };

  B.openRotor = function (r, p) {
    var g = new T.Group(), Rp = clampN(p.D / 2, 1.2, 2.6), Rc = 0.5, x0 = -2.2, L = 5.2;
    g.add(lathe([[x0, 0.25], [x0 + 0.3, Rc * 0.95], [x0 + 1.2, Rc * 1.1], [x0 + 3.2, Rc * 1.15], [x0 + 4.2, Rc * 0.9], [x0 + L, 0.2]], M.nacelle, { full: false }));
    g.add(lathe([[x0 - 0.5, 0.001], [x0 + 0.05, 0.3], [x0 + 0.3, 0.42]], M.metal, { full: true }));
    // core inside
    g.add(lathe([[x0 + 1.4, 0.2], [x0 + 2.4, 0.3], [x0 + 3.5, 0.25]], M.dark));
    var fx = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.4, 32, 1, true), glow(0xff7a2a, 0.3)); fx.rotation.z = Math.PI / 2; fx.position.x = x0 + 2.6; g.add(fx);
    var xr = x0 + 0.9, n = p.blades || 12, ch = 0.42;
    g.add(spin(blades(n, xr, Rc * 1.08, Rp, ch, M.blueComp, { stagger: 0.75, twist: 0.6, sweep: 0.55, camber: 0.05, taper: 1.7, t: 0.018 }), reduced ? 0 : 3.2));
    if (p.contra) g.add(spin(blades(Math.max(6, n - 2), xr + 0.8, Rc * 1.1, Rp * 0.9, ch * 0.85, M.blueComp, { stagger: -0.75, twist: -0.6, sweep: 0.45, camber: 0.05, taper: 1.7, dir: -1, t: 0.018 }), reduced ? 0 : -3.2));
    else g.add(blades(14, xr + 0.85, Rc * 1.1, Rp * 0.7, ch * 0.7, M.composite, { stagger: 0.15, twist: 0.05, sweep: 0.2, camber: 0.15 }));
    var T0 = stT(r, '0', 250), Tj = stT(r, '5', 800);
    var flows = [{ pts: [[x0 - 2, Rp * 0.65], [xr, Rp * 0.63], [xr + 2, Rp * 0.55], [x0 + L + 2.5, Rp * 0.5]], T: [T0, T0, T0 + 8, T0 + 8], n: 700, speed: 0.2, spread: Rp * 0.33 },
      { pts: [[x0 + 3.9, 0.25], [x0 + L + 2, 0.3]], T: [Tj, Tj * 0.9], n: 120, speed: 0.4, spread: 0.06 }];
    return { g: g, flows: flows, box: [x0 - 0.6, x0 + L + 0.2, Rp * 1.3], tags: [{ id: '3', x: x0 + 2.3, r: 0.3, label: 'Compressor exit' }, { id: '4', x: x0 + 2.65, r: 0.22, label: 'Combustor' }, { id: '5', x: x0 + 3.9, r: 0.25, label: 'Power turbine exit' }] };
  };

  B.turboelectric = function (r, p) {
    var g = new T.Group(), n = Math.round(p.nFans), Df = clampN(p.Dfan, 0.4, 2), span = Math.max(6, n * Df * 1.12 + 1), chord = 2.6;
    // wing slab (airfoil extruded along z)
    var sh = new T.Shape(); var pts = []; for (var i = 0; i <= 30; i++) { var t = i / 30, x = t, yt = 0.12 * 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1015 * x * x * x * x); pts.push([x, yt]); }
    sh.moveTo(0, 0); pts.forEach(function (q) { sh.lineTo(q[0] * chord, q[1] * chord + 0.03 * chord * Math.sin(Math.PI * q[0])); }); for (var j = pts.length - 1; j >= 0; j--) sh.lineTo(pts[j][0] * chord, -pts[j][1] * chord * 0.6);
    var wing = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: span, bevelEnabled: false, curveSegments: 4 }), M.bodyLight); wing.position.set(-chord * 0.6, -0.1, -span / 2); g.add(wing);
    var yF = 0.17 * chord + Df / 2 * 0.85, xF = chord * 0.25;
    for (var k = 0; k < n; k++) {
      var z = -span / 2 + 0.5 + (k + 0.5) * (span - 1) / n, fg = new T.Group();
      fg.add(shell([[-0.25, Df / 2 + 0.05], [0.35, Df / 2 + 0.07], [0.7, Df / 2]], [[-0.25, Df / 2 + 0.01], [0.35, Df / 2], [0.7, Df / 2 * 0.95]], M.nacelle, { full: true }));
      fg.add(spin(blades(14, 0.05, Df * 0.14, Df / 2 * 0.98, Df * 0.18, M.ti, { stagger: 0.7, twist: 0.5, camber: 0.15 }), 5 + (k % 3)));
      fg.add(lathe([[-0.15, 0.001], [0.0, Df * 0.12], [0.5, Df * 0.12], [0.75, 0.01]], M.copper, { full: true }));
      fg.position.set(xF, yF, z); g.add(fg);
    }
    // turbogenerator pod at the wing root with glowing cables
    var tg = new T.Group(); tg.add(lathe([[-1.4, 0.2], [-1.1, 0.5], [1.2, 0.5], [1.6, 0.25]], M.nacelle)); tg.add(cyl(-0.6, 0.4, 0.32, 0.32, M.dark));
    var gen = torus(0.8, 0.33, 0.07, M.copper); tg.add(gen); var fx = new T.Mesh(new T.CylinderGeometry(0.26, 0.26, 0.5, 24, 1, true), glow(0xff7a2a, 0.55)); fx.rotation.z = Math.PI / 2; fx.position.x = 0; tg.add(fx);
    tg.position.set(-1.0, -0.9, -span / 2 - 1.0); g.add(tg);
    var cable = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-0.2, -0.8, -span / 2 - 1.0), new T.Vector3(xF, yF - Df / 2, -span / 2 + 0.3), new T.Vector3(xF, yF - Df / 2, span / 2 - 0.3)]), 60, 0.03, 6), glow(0xffd166, 0.85)); g.add(cable);
    animFns.push(function (t) { cable.material.opacity = 0.6 + 0.3 * Math.sin(t * 6); });
    var T0 = stT(r, '0', 250), flows = [];
    for (var q = 0; q < n; q++) { var zz = -span / 2 + 0.5 + (q + 0.5) * (span - 1) / n; flows.push({ pts: [[xF - 3, yF + (p.bli ? -Df * 0.25 : 0)], [xF, yF], [xF + 3.5, yF + 0.05]], T: [T0, T0 + 5, T0 + 5], n: 40, speed: p.bli ? 0.16 : 0.22, spread: Df * 0.3, flat: true, z: zz, width: Df * 0.6 }); }
    flows.push({ pts: [[-4, 0.5], [3.5, 0.45]], T: [T0, T0], n: 220, speed: 0.12, spread: 0.6, flat: true, z: 0, width: span });
    return { g: g, flows: flows, box: [-4.2, 4.2, span / 2 + 1.5], wide: true };
  };

  B.ramjet = function (r, p, flt) {
    var g = new T.Group(), M0 = flt.M || 3, Rb = 0.55, x0 = -3.4, L = 7.0;
    var cone = Math.max(0.12, Math.asin(Math.min(0.99, 1 / Math.max(1.05, M0)))); // Mach angle for the shock-cone drawing
    g.add(lathe([[x0 - 0.9, 0.001], [x0 + 0.4, Rb * 0.55], [x0 + 1.0, Rb * 0.5]], M.metal, { full: true }));     // spike
    g.add(shell([[x0 + 0.25, Rb * 0.98], [x0 + 1.5, Rb * 1.12], [x0 + L - 1.0, Rb * 1.12], [x0 + L, Rb * 1.05]], [[x0 + 0.25, Rb * 0.95], [x0 + 1.5, Rb * 0.88], [x0 + 3.4, Rb], [x0 + L - 1.3, Rb], [x0 + L - 0.9, Rb * 0.72], [x0 + L, Rb * 0.98]], M.body));
    // flame holders + glow
    for (var i = 0; i < 2; i++) g.add(torus(x0 + 3.3 + i * 0.12, Rb * (0.45 + 0.3 * i), 0.02, M.hot));
    var T4 = stT(r, '4', 2000), fl = new T.Mesh(new T.CylinderGeometry(Rb * 0.85, Rb * 0.55, 2.0, 40, 1, true), glow(0xff6a20, 0.5)); fl.rotation.z = Math.PI / 2; fl.position.x = x0 + 4.4; g.add(fl);
    animFns.push(function (t) { fl.material.opacity = 0.42 + 0.1 * Math.sin(t * 21) + 0.05 * Math.sin(t * 7); });
    // conical shock (translucent)
    var sc = new T.Mesh(new T.ConeGeometry(Math.tan(cone) * 1.3, 1.3, 48, 1, true), glow(0x9fd0ff, 0.12)); sc.rotation.z = Math.PI / 2; sc.position.x = x0 - 0.9 + 0.65; g.add(sc);
    var T0 = stT(r, '0', 220), T2 = stT(r, '2', 600);
    var flows = [{ pts: [[x0 - 2.5, Rb * 0.7], [x0 + 0.5, Rb * 0.75], [x0 + 1.6, Rb * 0.6], [x0 + 3.3, Rb * 0.6], [x0 + 5.4, Rb * 0.55], [x0 + L, Rb * 0.7], [x0 + L + 2.5, Rb * 0.85]], T: [T0, T0, T2, T2, T4, T4 * 0.8, T4 * 0.7], n: 600, speed: 0.3, spread: Rb * 0.25 }];
    return { g: g, flows: flows, box: [x0 - 1.4, x0 + L + 0.5, Rb * 1.4] };
  };

  B.scramjet = function (r, p, flt) {
    // generic lifting-body vehicle: flat underside forms intake ramps, combustor box and expansion ramp
    var g = new T.Group(), W = 1.6, L = 8, x0 = -4.2;
    var side = new T.Shape(); side.moveTo(0, 0); side.lineTo(3.2, -0.42); side.lineTo(4.4, -0.62); side.lineTo(6.0, -0.62); side.lineTo(L, -0.1); side.lineTo(L, 0.18); side.lineTo(4.0, 0.42); side.lineTo(0.3, 0.06); side.lineTo(0, 0);
    var bg = new T.ExtrudeGeometry(side, { depth: W, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 2 });
    bg.translate(0, 0, -W / 2); var bp = bg.attributes.position; // taper the planform: a narrow nose widening to the tail
    for (var vi = 0; vi < bp.count; vi++) { var xx = bp.getX(vi), f = 0.3 + 0.7 * Math.min(1, xx / (L * 0.75)); bp.setZ(vi, bp.getZ(vi) * f); }
    bg.computeVertexNormals();
    var body = new T.Mesh(bg, M.body); body.position.set(x0, 0, 0); g.add(body);
    [-1, 1].forEach(function (sd) { var fin = new T.Mesh(new T.BoxGeometry(1.2, 0.7, 0.03), M.body); fin.position.set(x0 + L - 0.8, 0.5, sd * W * 0.42); fin.rotation.x = sd * 0.25; g.add(fin); });
    // cowl (engine box under the body)
    var cowl = new T.Mesh(new T.BoxGeometry(2.4, 0.08, W * 0.8), M.dark); cowl.position.set(x0 + 5.0, -0.98, 0); g.add(cowl);
    var cside1 = box(x0 + 5.0, -0.8, W * 0.4, 2.4, 0.36, 0.04, M.dark), cside2 = box(x0 + 5.0, -0.8, -W * 0.4, 2.4, 0.36, 0.04, M.dark); cside1.material = M.glass; g.add(cside1); g.add(cside2);
    var comb = new T.Mesh(new T.BoxGeometry(1.5, 0.28, W * 0.76), glow(0xff5a2a, 0.55)); comb.position.set(x0 + 5.1, -0.79, 0); g.add(comb);
    animFns.push(function (t) { comb.material.opacity = 0.45 + 0.12 * Math.sin(t * 31) * Math.sin(t * 3.1); });
    // oblique shock sheets
    var M0 = flt.M || 8, mu = Math.asin(1 / M0) + 0.06;
    [[x0, 0, 3.4], [x0 + 3.2, -0.42, 1.6]].forEach(function (s) { var pl = new T.Mesh(new T.PlaneGeometry(s[2], W), glow(0x9fd0ff, 0.14)); pl.position.set(s[0] + s[2] / 2 * Math.cos(mu), s[1] - s[2] / 2 * Math.sin(mu + 0.12), 0); pl.rotation.x = -Math.PI / 2; pl.rotation.y = -(mu + 0.12); g.add(pl); });
    var T0 = stT(r, '0', 230), T3 = r && r.T3 || 1200, T4 = r && r.T4 || 2500;
    var flows = [{ pts: [[x0 - 3, -0.75], [x0, -0.75], [x0 + 3.2, -0.72], [x0 + 4.4, -0.8], [x0 + 5.8, -0.8], [x0 + L, -0.45], [x0 + L + 3, -0.1]], T: [T0, T0, T3 * 0.8, T3, T4, T4 * 0.6, T4 * 0.45], n: 700, speed: 0.45, spread: 0.12, flat: true, width: W * 0.75 },
      { pts: [[x0 - 3, 0.6], [x0 + L + 3, 0.65]], T: [T0, T0], n: 160, speed: 0.4, spread: 0.3, flat: true, width: W * 1.3 }];
    return { g: g, flows: flows, box: [x0 - 0.5, x0 + L + 0.5, 1.3], flat: true };
  };

  B.tbcc = function (r, p, flt) {
    var g = new T.Group(), x0 = -3.6, L = 7.4, mode = (r && r.mode) || 'turbo';
    // shared rectangular intake splitting over-under
    var outer = new T.Mesh(new T.BoxGeometry(L, 1.6, 1.3), M.glass); outer.position.set(x0 + L / 2, 0, 0); g.add(outer);
    var ramp = new T.Mesh(new T.BoxGeometry(2.0, 0.05, 1.2), M.dark); ramp.position.set(x0 + 1.0, 0.0, 0); ramp.rotation.z = mode === 'turbo' ? 0.18 : -0.18; g.add(ramp);
    // upper: turbojet
    var tj = new T.Group(); tj.add(lathe([[0, 0.34], [3.0, 0.36], [4.0, 0.3]], M.inner)); for (var i = 0; i < 7; i++) tj.add(spin(blades(30, 0.3 + i * 0.22, 0.12, 0.32, 0.08, M.ti, { stagger: 0.7, twist: 0.2 }), mode === 'turbo' ? 9 : 0.4));
    var tf = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.6, 24, 1, true), glow(0xff7a2a, mode === 'turbo' ? 0.55 : 0.04)); tf.rotation.z = Math.PI / 2; tf.position.x = 2.3; tj.add(tf);
    tj.position.set(x0 + 2.4, 0.38, 0); g.add(tj);
    // lower: ramjet duct
    var rj = new T.Group(); rj.add(lathe([[0, 0.3], [4.0, 0.34], [5.0, 0.28]], M.hot)); var rf = new T.Mesh(new T.CylinderGeometry(0.26, 0.22, 2.4, 24, 1, true), glow(0xff6a20, mode === 'ram' ? 0.55 : 0.03)); rf.rotation.z = Math.PI / 2; rf.position.x = 3.0; rj.add(rf);
    rj.position.set(x0 + 2.4, -0.4, 0); g.add(rj);
    var T0 = stT(r, '0', 230), Th = r && r.T4 || 1800;
    var yy = mode === 'turbo' ? 0.38 : -0.4;
    var flows = [{ pts: [[x0 - 2, 0.0], [x0 + 1, yy * 0.5], [x0 + 2.4, yy], [x0 + 5.5, yy], [x0 + L, yy], [x0 + L + 2.5, yy]], T: [T0, T0 + 50, stT(r, '2', 400), Th, Th * 0.75, Th * 0.6], n: 600, speed: 0.3, spread: 0.18, flat: true, width: 0.9 }];
    return { g: g, flows: flows, box: [x0 - 0.5, x0 + L + 0.5, 1.2] };
  };

  B.precooled = function (r, p, flt) {
    var g = new T.Group(), x0 = -3.6, L = 7.6, Rn = 0.75;
    g.add(lathe([[x0 - 1.0, 0.001], [x0 + 0.5, Rn * 0.45], [x0 + 1.2, Rn * 0.4]], M.metal, { full: true }));
    g.add(shell([[x0 + 0.2, Rn * 0.95], [x0 + 1.5, Rn * 1.1], [x0 + L - 1.2, Rn * 1.1], [x0 + L, Rn * 0.95]], [[x0 + 0.2, Rn * 0.9], [x0 + 1.5, Rn * 0.9], [x0 + L - 1.2, Rn * 0.95], [x0 + L, Rn * 0.9]], M.body));
    // precooler: many frosty rings
    var pc = new T.Group(); for (var i = 0; i < 26; i++) pc.add(torus(x0 + 1.6 + i * 0.045, Rn * (0.55 + 0.012 * (i % 3)), 0.018, M.frost)); g.add(pc);
    var frost = new T.Mesh(new T.CylinderGeometry(Rn * 0.86, Rn * 0.86, 1.25, 48, 1, true), glow(0x8fe0ff, 0.12)); frost.rotation.z = Math.PI / 2; frost.position.x = x0 + 2.2; g.add(frost);
    for (var s = 0; s < 6; s++) g.add(spin(blades(36, x0 + 3.2 + s * 0.16, Rn * 0.25, Rn * 0.6, 0.08, M.ti, { stagger: 0.7, twist: 0.2 }), 10));
    // rocket-like chamber + bell
    g.add(lathe([[x0 + 4.6, Rn * 0.32], [x0 + 5.2, Rn * 0.32], [x0 + 5.5, Rn * 0.15], [x0 + 6.8, Rn * 0.85]], M.hot, { full: false }));
    var fl = new T.Mesh(new T.CylinderGeometry(Rn * 0.2, Rn * 0.75, 1.4, 32, 1, true), glow(0x9ad6ff, 0.5)); fl.rotation.z = -Math.PI / 2; fl.position.x = x0 + 6.1; g.add(fl);
    animFns.push(function (t) { fl.material.opacity = 0.42 + 0.1 * Math.sin(t * 23); });
    // spill ramjets ring
    if (p.spill !== false) for (var k = 0; k < 6; k++) { var a = k * Math.PI / 3 + 0.3, sr = new T.Group(); sr.add(lathe([[0, 0.12], [1.6, 0.14], [2.0, 0.1]], M.dark, { full: true })); sr.position.set(x0 + 1.4, (Rn * 1.25) * Math.cos(a), (Rn * 1.25) * Math.sin(a)); g.add(sr); }
    var T0 = stT(r, '0', 220), T1 = stT(r, '1', 1200), T2 = stT(r, '2', 150), T3 = stT(r, '3', 500), T4 = stT(r, '4', 2200);
    var flows = [{ pts: [[x0 - 2.5, Rn * 0.6], [x0 + 0.6, Rn * 0.62], [x0 + 1.5, Rn * 0.62], [x0 + 2.9, Rn * 0.58], [x0 + 4.2, Rn * 0.45], [x0 + 5.0, Rn * 0.22], [x0 + 6.8, Rn * 0.5], [x0 + L + 2.5, Rn * 0.7]], T: [T0, T1, T1, T2, T3, T4, T4 * 0.6, T4 * 0.45], n: 650, speed: 0.28, spread: Rn * 0.1 }];
    return { g: g, flows: flows, box: [x0 - 1.2, x0 + L + 0.5, Rn * 1.5] };
  };

  /* ---------------- build / frame / render ---------------- */
  function clear() {
    spinners = []; animFns = [];
    while (root.children.length) { var c = root.children.pop(); c.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); }
    flow = null;
  }
  function show(id, r, p, flt, keepView) {
    if (!R) return;
    clear();
    var b = B[id] || B.baseline, m = b(r || {}, p || {}, flt || {});
    root.add(m.g);
    flow = Flow(m.flows); root.add(flow.obj);
    current = { id: id, box: m.box, wide: m.wide, flat: m.flat, tags: m.tags || [] };
    if (!keepView) frame(true);
    kick();
  }
  function frame(snap) {
    if (!current) return;
    var b = current.box, cx = (b[0] + b[1]) / 2, len = b[1] - b[0], rad = Math.max(len / 2, b[2] * 1.2);
    // the frustum spans the whole window (setViewOffset only shifts it), so fit the model into the safe rectangle in pixels
    var fov = cam.fov * Math.PI / 180, tn = Math.tan(fov / 2), Hpx = winH || safe.h;
    var dW = rad * (safe.w < 600 ? 1.32 : 1.04) * Hpx / (tn * Math.max(1, safe.w)), dH = (Math.max(b[2], rad * 0.55)) * (safe.w < 600 ? 1.3 : 1.15) * Hpx / (tn * Math.max(1, safe.h));
    var d = Math.max(dW, dH) * (current.wide ? 0.8 : 1);
    var az = current.wide ? 0.55 : 0.62, el = current.wide ? 0.55 : current.flat ? -0.28 : 0.32;
    var target = new T.Vector3(cx, 0, 0), pos = current.wide ? new T.Vector3(cx - d * 0.78, d * 0.5, d * 0.38) : new T.Vector3(cx + d * Math.sin(az) * Math.cos(el) * -0.55, d * Math.sin(el), d * Math.cos(az) * Math.cos(el));
    ctl.target.copy(target); cam.position.copy(pos); cam.lookAt(target); ctl.update();
    fitInfo = { d: d };
  }
  var winH = 0;
  function setSafe(rect, W, H) {
    safe = rect; winH = H; if (!R) return;
    R.setSize(W, H, false);
    cam.aspect = W / H;
    cam.setViewOffset(W, H, W / 2 - (rect.x + rect.w / 2), H / 2 - (rect.y + rect.h / 2), W, H);
    cam.updateProjectionMatrix();
    kick();
  }
  function update(r, flt) { /* temperatures for the particles change with results: rebuild flows cheaply */ }
  function kick() { if (!running) { running = true; raf = requestAnimationFrame(loop); } }
  var tAcc = 0;
  function loop() {
    raf = 0; var dt = Math.min(0.05, clock.getDelta()); tAcc += dt;
    var pw = 0.18 + 0.82 * power;
    if (!reduced) { spinners.forEach(function (s) { s.o.rotation.x += s.w * dt * pw; }); animFns.forEach(function (f) { f(tAcc); }); if (flow) flow.step(dt * (0.35 + 0.65 * power)); }
    if (onFrame) onFrame();
    ctl.update();
    R.render(scene, cam);
    if (document.hidden) { running = false; return; }
    raf = requestAnimationFrame(loop);
  }
  var lowPower = false, onFrame = null;
  function setPower(v) { power = Math.max(0, Math.min(1, v)); kick(); }
  // screen positions (CSS px of the full-window canvas) of the current model's station hotspots
  function tagPos(W, H) {
    if (!current || !current.tags) return [];
    return current.tags.map(function (t) { var v = new T.Vector3(t.x, t.r * Math.sin(0.5), t.r * Math.cos(0.5)).project(cam); return { id: t.id, label: t.label, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, vis: v.z < 1 }; });
  }
  function setReduced(v) { reduced = v; kick(); }
  function setLowPower(v) { lowPower = v; }
  function stats() { var tri = 0, draws = 0; scene.traverse(function (o) { if (o.isMesh) { draws++; var g = o.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.count || 1); } }); return { triangles: Math.round(tri), meshes: draws, camera: cam.position.toArray().map(function (v) { return +v.toFixed(2); }) }; }
  function project(v3) { var v = new T.Vector3(v3[0], v3[1], v3[2]).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; }
  function zoom(f) { var dir = cam.position.clone().sub(ctl.target); dir.multiplyScalar(f); cam.position.copy(ctl.target.clone().add(dir)); ctl.update(); kick(); }
  return { setPower: setPower, tagPos: tagPos, set onFrame(f) { onFrame = f; }, init: init, show: show, frame: frame, setSafe: setSafe, setReduced: setReduced, setLowPower: setLowPower, tcol: tcol, tcss: tcss, stats: stats, project: project, zoom: zoom, builders: B, get ready() { return !!R; } };
})();
