/* Engine Workshop: 3D bench. Builds a living engine from the graph and its design-point solution.
 * Geometry comes from the physics: every diameter is sized from the real mass flow, pressure and temperature.
 * window.SandboxScene = { init, build, update, select, slots, labels, setOptions, frame, available }
 */
(function () {
  'use strict';
  const S = window.SandboxPhysics;
  const API = { available: false };
  window.SandboxScene = API;
  if (typeof THREE === 'undefined') return;

  let renderer, scene, camera, controls, canvas, clock, root, flowPts, cutPlaneGroup, floor, envTex;
  let opts = { heat: true, flow: true, cut: true, reduced: false };
  let layout = null, groups = {}, rotors = [], flames = [], selected = null, hoverId = null, lastGraph = null, lastRes = null;
  let camTarget = new THREE.Vector3(), camGoal = null, camFrom = null, camT = 1, needsFrame = true;
  const tmpV = new THREE.Vector3();
  const CUT = Math.PI * 0.62; // removed wedge for the cutaway (radians)
  const CUT_C = -0.35;         // wedge centre: facing the camera, tilted up a little

  /* ---------- colour helpers ---------- */
  function heatColor(T) {
    // 220 K deep blue -> 300 K blue -> 700 K grey-warm -> 1100 K orange -> 1700 K red -> 2200 K white-yellow
    const stops = [[200, [0.16, 0.36, 0.85]], [300, [0.35, 0.62, 1.0]], [500, [0.62, 0.66, 0.72]], [800, [0.95, 0.62, 0.32]], [1200, [1.0, 0.42, 0.1]], [1700, [0.95, 0.16, 0.06]], [2300, [1.0, 0.85, 0.55]]];
    if (!(T > stops[0][0])) return new THREE.Color().setRGB(...stops[0][1]);
    for (let i = 1; i < stops.length; i++) if (T <= stops[i][0]) { const a = stops[i - 1], b = stops[i], f = (T - a[0]) / (b[0] - a[0]); return new THREE.Color().setRGB(a[1][0] + (b[1][0] - a[1][0]) * f, a[1][1] + (b[1][1] - a[1][1]) * f, a[1][2] + (b[1][2] - a[1][2]) * f); }
    return new THREE.Color().setRGB(...stops[stops.length - 1][1]);
  }
  const METAL = { casing: 0x6f737b, dark: 0x3d4149, blade: 0xa9adb6, hot: 0x9c7f6a, gold: 0xc9a44c, copper: 0xb8734a, cell: 0x2a3a4a, ceramic: 0xd9d3c7 };
  function mat(color, o) { return new THREE.MeshStandardMaterial(Object.assign({ color, metalness: 0.65, roughness: 0.42, side: THREE.DoubleSide, envMapIntensity: 0.5 }, o || {})); }

  /* ---------- init ---------- */
  API.init = function (cv, o) {
    canvas = cv; Object.assign(opts, o || {});
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!(o && o.preserve) });
    } catch (e) { return false; }
    if (!renderer.getContext()) return false;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(32, 1, 0.05, 400);
    camera.position.set(-6, 3.2, 9);
    try {
      const pm = new THREE.PMREMGenerator(renderer);
      envTex = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture; scene.environment = envTex;
    } catch (e) { /* lights below still work */ }
    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x2a2118, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-4, 8, 6); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffc9a0, 0.6); rim.position.set(6, 2, -6); scene.add(rim);
    root = new THREE.Group(); scene.add(root);
    // workbench floor: soft spot under the engine
    const fc = document.createElement('canvas'); fc.width = fc.height = 256; const fx = fc.getContext('2d');
    const gr = fx.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    fx.fillStyle = gr; fx.fillRect(0, 0, 256, 256);
    floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(fc), transparent: true, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2; scene.add(floor);
    controls = new THREE.OrbitControls(camera, canvas);
    controls.enableDamping = true; controls.dampingFactor = 0.08; controls.rotateSpeed = 0.7; controls.zoomSpeed = 0.8;
    controls.minDistance = 1.2; controls.maxDistance = 60; controls.maxPolarAngle = Math.PI * 0.92;
    controls.addEventListener('change', () => { needsFrame = true; });
    controls.addEventListener('start', () => { camT = 1; });
    clock = new THREE.Clock();
    API.available = true;
    resize();
    window.addEventListener('resize', resize);
    loop();
    return true;
  };
  function resize() {
    if (!renderer) return;
    const r = canvas.getBoundingClientRect(); const w = Math.max(10, r.width), h = Math.max(10, r.height);
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); needsFrame = true;
  }
  API.resize = resize;

  /* ---------- layout from graph + design solution ---------- */
  function inState(res, graph, id, port) {
    const l = graph.links.find((q) => q.to[0] === id && (!port || q.to[1] === port));
    return l ? res.links[l.from[0] + '.' + l.from[1] + '>' + l.to[0] + '.' + l.to[1]] : null;
  }
  function outState(res, id, port) { const r = res.nodes[id]; return r && r.outs ? (port ? r.outs[port] : (r.outs.out || r.outs.core || r.outs.hotOut)) : null; }
  function dia(st, M, ht) { try { return st && st.W > 1e-6 ? S.annulusDia(st, M, ht) : 0; } catch (e) { return 0; } }

  function computeLayout(graph, res) {
    const L = { nodes: {}, minX: 0, maxX: 0, maxR: 0.3, streams: [], shafts: [], extra: [] };
    if (!graph.nodes.length) return L;
    const P = {}; graph.nodes.forEach((n) => { P[n.id] = S.paramsOf(n); });
    const gasIn = {}, gasOut = {};
    graph.links.forEach((l) => {
      const a = graph.nodes.find((n) => n.id === l.from[0]); if (!a) return;
      const pt = S.LIB[a.type].ports.find((q) => q.id === l.from[1]); if (!pt || pt.type !== 'gas') return;
      (gasIn[l.to[0]] = gasIn[l.to[0]] || []).push(l); (gasOut[l.from[0]] = gasOut[l.from[0]] || []).push(l);
    });
    // size each gas-path node (metres)
    const size = {};
    graph.nodes.forEach((n) => {
      const r = res && res.nodes[n.id] || {}, p = P[n.id];
      const si = inState(res, graph, n.id) || outState(res, n.id), so = outState(res, n.id) || si;
      let R = 0.3, Rout = null, len = 0.3, Rin = null;
      switch (n.type) {
        case 'inlet': case 'inletSS': case 'inletScram': { const D = dia(so, 0.5, 0) || 0.6; R = D / 2 * (n.type === 'inlet' ? 1.12 : 1.0); len = n.type === 'inlet' ? Math.max(0.25, 0.55 * R) : Math.max(0.5, 1.8 * R); break; }
        case 'fan': { R = (r.D_m || dia(si, 0.62, 0.3) || 1) / 2; len = 0.18 * R + 0.08 + 0.18 * R * ((r.stages || 1) - 1); break; }
        case 'compressor': { Rin = (r.D_m || dia(si, 0.52, 0.5)) / 2; Rout = Math.max(Rin * 0.45, dia(so, 0.35, 0.88) / 2); R = Rin; len = Math.max(0.12, (r.stages || 1) * 0.16 * Math.max(0.12, (Rin + Rout) / 2)); break; }
        case 'centrifugal': { Rin = (r.D_m || dia(si, 0.5, 0.35)) / 2; R = Rin * 1.9; Rout = Rin * 1.2; len = Rin * 1.4 * (r.stages || 1); break; }
        case 'combustor': case 'pgc': case 'heatSource': { const Rc = dia(si, 0.12, 0.72) / 2 || 0.3; R = Rc; len = Math.max(0.2, 1.5 * Rc * 0.8); break; }
        case 'scramComb': { R = dia(si, 1.2, 0) / 2 || 0.3; len = 4 * R; break; }
        case 'turbine': { Rin = dia(si, 0.3, 0.84) / 2 || 0.3; Rout = Math.max(Rin, (dia(so, 0.42, 0.7) / 2) || Rin); R = Math.max(Rin, Rout); len = Math.max(0.1, (r.stages || 1) * 0.18 * (Rin + Rout) / 2); break; }
        case 'afterburner': { R = dia(si, 0.25, 0) / 2 || 0.4; len = 3.2 * R; break; }
        case 'nozzle': { Rin = (dia(si, 0.4, n.id && L.nodes && 0 || 0) / 2) || 0.3; const Rt = Math.sqrt((r.A8 || 0.1) / Math.PI), Re = Math.sqrt((r.A9 || r.A8 || 0.1) / Math.PI); R = Math.max(Rin, Re); Rout = Re; L.nozzleThroat = Rt; len = Math.max(0.25, 1.4 * Rin); size[n.id] = { R, Rin, Rout, len, Rt }; return; }
        case 'splitter': { R = dia(si, 0.55, 0.3) / 2 || 0.5; len = 0.08; break; }
        case 'duct': { R = dia(si, 0.45, 0) / 2 || 0.3; len = Math.max(0.2, (p.len || 1) * 0.6); break; }
        case 'bleed': { R = dia(si, 0.45, 0.5) / 2 || 0.3; len = 0.08; break; }
        case 'mixer': { R = dia(so, 0.35, 0) / 2 || 0.4; len = 1.1 * R; break; }
        case 'hx': { R = dia(si, 0.25, 0.4) / 2 || 0.3; len = 1.2 * R; break; }
        case 'precooler': { R = dia(si, 0.25, 0) / 2 || 0.4; len = 1.3 * R; break; }
        default: R = 0.2; len = 0.2;
      }
      size[n.id] = { R, Rin: Rin != null ? Rin : R, Rout: Rout != null ? Rout : R, len };
    });
    // place gas-path nodes: topological sweep, bypass outputs go up one layer
    const ord = []; { const indeg = {}; graph.nodes.forEach((n) => { indeg[n.id] = 0; }); Object.keys(gasIn).forEach((k) => { indeg[k] = gasIn[k].length; }); const q = graph.nodes.filter((n) => !indeg[n.id]).map((n) => n.id); const seen = new Set(); while (ord.length < graph.nodes.length) { while (q.length) { const id = q.shift(); if (seen.has(id)) continue; seen.add(id); ord.push(id); (gasOut[id] || []).forEach((l) => { indeg[l.to[0]]--; if (indeg[l.to[0]] <= 0) q.push(l.to[0]); }); } if (ord.length < graph.nodes.length) { const nx = graph.nodes.find((n) => !seen.has(n.id)); q.push(nx.id); } } }
    const cursor = { 0: 0 };
    const pos = {};
    const gap = 0.02;
    ord.forEach((id) => {
      const n = graph.nodes.find((q) => q.id === id), def = S.LIB[n.type];
      const isGas = def.ports.some((q) => q.type === 'gas');
      if (!isGas) return;
      let x = 0, layer = 0, any = false, layers = [];
      (gasIn[id] || []).forEach((l) => {
        const pp = pos[l.from[0]]; if (!pp) return;
        any = true; x = Math.max(x, pp.x + pp.len + gap);
        let ly = pp.layer; if (l.from[1] === 'bypass') ly = pp.layer + 1; layers.push(ly);
      });
      if (layers.length) layer = n.type === 'mixer' ? Math.min.apply(null, layers) : Math.max.apply(null, layers);
      if (!any) { x = 0; layer = 0; if (pos.__inlets) x = 0; }
      if (layer === 0) x = Math.max(x, any ? (cursor[0] || 0) : 0);
      pos[id] = { x, layer, len: size[id].len, R: size[id].R, Rin: size[id].Rin, Rout: size[id].Rout, Rt: size[id].Rt };
      if (layer === 0) cursor[0] = Math.max(cursor[0] || 0, x + size[id].len + gap);
    });
    // stack bypass layers radially: inner radius = core radius envelope at that x
    const coreR = (x) => { let r = 0.1; Object.keys(pos).forEach((id) => { const q = pos[id]; if (q.layer === 0 && x >= q.x - 0.05 && x <= q.x + q.len + 0.05) r = Math.max(r, Math.max(q.Rin, q.Rout, q.R)); }); return r; };
    let coreMax = 0.1; Object.keys(pos).forEach((id) => { const q = pos[id]; if (q.layer === 0 && graph.nodes.find((n) => n.id === id).type !== 'fan' && graph.nodes.find((n) => n.id === id).type.indexOf('inlet') !== 0) coreMax = Math.max(coreMax, q.R); });
    Object.keys(pos).forEach((id) => {
      const q = pos[id], n = graph.nodes.find((m) => m.id === id);
      if (q.layer > 0) {
        const inner = Math.max(coreMax * 1.06, coreR(q.x + q.len / 2) * 1.04) + (q.layer - 1) * 0.12;
        const A = Math.PI * q.R * q.R;
        const outer = Math.sqrt(inner * inner + A / Math.PI);
        q.inner = inner; q.outer = outer;
        if (n.type === 'nozzle') { const Ae = Math.PI * q.Rout * q.Rout; q.outerExit = Math.sqrt(inner * inner * 0.92 + Ae / Math.PI); q.innerExit = inner * 0.96; }
      }
    });
    // fans with a splitter behind them: the fan spans core + bypass; extend fan radius to bypass outer
    let maxX = 0, maxR = 0.2; Object.keys(pos).forEach((id) => { const q = pos[id]; maxX = Math.max(maxX, q.x + q.len); maxR = Math.max(maxR, q.outer || q.R); });
    // non-gas parts
    const shaftsOf = {};
    graph.nodes.forEach((n) => { const p = P[n.id]; if (p.shaft) (shaftsOf[p.shaft] = shaftsOf[p.shaft] || []).push(n.id); });
    const gears = graph.nodes.filter((n) => n.type === 'gearbox');
    let frontX = 0;
    graph.nodes.forEach((n) => {
      if (pos[n.id]) return; const p = P[n.id];
      const r = res && res.nodes[n.id] || {};
      if (n.type === 'prop') { const R = p.D / 2; frontX = Math.min(frontX, -0.25 - 0.1 * R); pos[n.id] = { x: frontX - 0.1, len: 0.15, R, layer: 'front' }; frontX -= 0.35; }
      else if (n.type === 'output') { pos[n.id] = { x: frontX - 0.45, len: 0.4, R: 0.09, layer: 'front' }; frontX -= 0.5; }
      else if (n.type === 'gearbox') {
        // between the slow-shaft part (fan or prop) and the next part
        const slow = (shaftsOf[p.to] || []).map((id) => pos[id]).filter(Boolean)[0];
        const x = slow ? (slow.layer === 'front' ? slow.x + slow.len + 0.05 : slow.x + slow.len + 0.02) : 0;
        pos[n.id] = { x, len: 0.22, R: Math.min(0.32, coreMax * 0.55), layer: 'axis' };
      } else if (n.type === 'motor') {
        const mem = (shaftsOf[p.shaft] || []).map((id) => pos[id]).filter((q) => q && q.layer !== 'axis');
        const first = mem.sort((a, b) => a.x - b.x)[0];
        const x = first ? first.x + first.len + 0.01 : 0;
        const kW = (r.power_W || p.kW * 1e3) / 1e3; const R = Math.min(coreMax * 0.6, 0.08 + 0.02 * Math.cbrt(kW));
        pos[n.id] = { x, len: Math.max(0.1, R * 1.1), R, layer: 'axis' };
      } else if (n.type === 'battery') {
        const kWh = p.kWh; const s = Math.cbrt(kWh / 1000) * 0.38 + 0.1;
        pos[n.id] = { x: maxX * 0.45, len: s * 1.6, R: s * 0.5, layer: 'below', y: -(maxR + 0.35 + s * 0.5) };
      } else pos[n.id] = { x: maxX + 0.3, len: 0.3, R: 0.2, layer: 'axis' };
    });
    let minX = 0; Object.keys(pos).forEach((id) => { minX = Math.min(minX, pos[id].x); maxX = Math.max(maxX, pos[id].x + pos[id].len); });
    L.nodes = pos; L.minX = minX; L.maxX = maxX; L.maxR = maxR; L.coreMax = coreMax;
    L.shaftsOf = shaftsOf; L.gasIn = gasIn; L.gasOut = gasOut; L.P = P;
    // shafts (gear groups merged for drawing order)
    const shaftNames = Object.keys(shaftsOf);
    shaftNames.forEach((s, i) => {
      const xs = shaftsOf[s].map((id) => pos[id]).filter(Boolean);
      gears.forEach((g) => { const gp = L.P[g.id]; if (gp.from === s || gp.to === s) xs.push(pos[g.id]); });
      if (xs.length < 1) return;
      const a = Math.min.apply(null, xs.map((q) => q.x)), b = Math.max.apply(null, xs.map((q) => q.x + q.len));
      L.shafts.push({ name: s, x0: a, x1: b, ids: shaftsOf[s] });
    });
    L.shafts.sort((a, b) => (b.x1 - b.x0) - (a.x1 - a.x0));
    L.shafts.forEach((s, i) => { s.r = 0.02 + 0.016 * (L.shafts.length - 1 - i) + 0.004; s.r = Math.max(0.012, Math.min(s.r, coreMax * 0.25)); });
    return L;
  }

  /* ---------- meshes ---------- */
  function lathe(profile, seg, cut) {
    const pts = profile.map((p) => new THREE.Vector2(Math.max(0.0005, p[1]), p[0]));
    const start = cut ? CUT_C + CUT / 2 : 0, len = cut ? Math.PI * 2 - CUT : Math.PI * 2;
    const g = new THREE.LatheGeometry(pts, seg || 64, start, len);
    g.rotateZ(-Math.PI / 2); // lathe axis y -> engine axis x
    return g;
  }
  function shell(x0, x1, r0, r1, t, cut, seg) {
    // tube wall from radius r0 (at x0) to r1 (at x1) with thickness t, as a closed profile
    return lathe([[x0, r0], [x1, r1], [x1, r1 + t], [x0, r0 + t], [x0, r0]], seg, cut);
  }
  function bladeRow(count, rHub, rTip, chord, x, twist, color, thick) {
    const geo = new THREE.BoxGeometry(chord, rTip - rHub, thick || Math.max(0.004, chord * 0.12));
    geo.translate(0, (rTip + rHub) / 2, 0);
    // twist: shear along span
    const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); const f = (y - rHub) / Math.max(1e-6, rTip - rHub); const a = (twist || 0.6) * (0.3 + 0.7 * f); const X = pos.getX(i), Z = pos.getZ(i); pos.setX(i, X * Math.cos(a) - Z * Math.sin(a)); pos.setZ(i, X * Math.sin(a) + Z * Math.cos(a)); }
    geo.computeVertexNormals();
    const m = new THREE.InstancedMesh(geo, mat(color || METAL.blade, { roughness: 0.28 }), count);
    const d = new THREE.Object3D();
    for (let i = 0; i < count; i++) { d.position.set(x, 0, 0); d.rotation.set(i / count * Math.PI * 2, 0, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }
    return m;
  }
  function cylX(r0, r1, len, seg, color, o) {
    const g = new THREE.CylinderGeometry(r1, r0, len, seg || 32, 1, false);
    g.rotateZ(-Math.PI / 2);
    return new THREE.Mesh(g, mat(color, o));
  }

  function buildNode(n, q, res, graph) {
    const g = new THREE.Group(); g.userData.id = n.id;
    const r = res && res.nodes[n.id] || {}, p = layout.P[n.id];
    const cut = opts.cut;
    const x0 = q.x, x1 = q.x + q.len, X = x0;
    const add = (m, part) => { m.userData.id = n.id; m.userData.part = part || 'body'; g.add(m); return m; };
    const tIn = (inState(res, graph, n.id) || {}).Tt || 288, tOut = (outState(res, n.id) || {}).Tt || tIn;
    g.userData.tIn = tIn; g.userData.tOut = tOut;
    const rotor = new THREE.Group(); rotor.userData.id = n.id; g.add(rotor);
    const rpm = graph.shafts && p.shaft && graph.shafts[p.shaft] ? graph.shafts[p.shaft].rpm : (p.rpm || 0);
    if (q.layer > 0) {
      // bypass stream parts: annular shells
      const inner = q.inner, outer = q.outer;
      if (n.type === 'nozzle') {
        add(new THREE.Mesh(shell(x0, x1, outer, q.outerExit, 0.025, cut), mat(METAL.casing)), 'casing');
        add(new THREE.Mesh(shell(x0, x1, inner - 0.02, q.innerExit - 0.02, 0.02, cut), mat(METAL.dark)), 'casing');
      } else {
        add(new THREE.Mesh(shell(x0, x1, outer, outer, 0.025, cut), mat(METAL.casing)), 'casing');
        add(new THREE.Mesh(shell(x0, x1, inner - 0.02, inner - 0.02, 0.02, cut), mat(METAL.dark)), 'casing');
        if (n.type === 'duct' || n.type === 'splitter') {
          // outlet guide vanes at the front of the bypass duct
          if (n.type === 'duct') add(bladeRow(36, inner, outer, Math.min(0.12, q.len * 0.3), x0 + 0.06, 0.15, METAL.dark), 'ogv');
        }
      }
      g.userData.R = outer;
      return { g, rotor: null, rpm: 0 };
    }
    switch (n.type) {
      case 'inlet': case 'inletSS': case 'inletScram': {
        const R = q.R;
        if (n.type === 'inlet') {
          add(new THREE.Mesh(lathe([[x0, R * 1.02], [x0 + q.len * 0.15, R * 1.12], [x1, R * 1.1], [x1, R * 1.0], [x0 + q.len * 0.4, R * 0.98], [x0, R * 1.02]], 72, cut), mat(METAL.casing, { metalness: 0.5, roughness: 0.4 })), 'lip');
        } else if (n.type === 'inletSS') {
          add(new THREE.Mesh(lathe([[x0, R * 0.98], [x1, R], [x1, R * 1.06], [x0, R * 1.02]], 64, cut), mat(METAL.casing)), 'casing');
          // translating spike
          add(new THREE.Mesh(lathe([[x0 - q.len * 0.35, 0.001], [x0 + q.len * 0.45, R * 0.55], [x1, R * 0.35], [x1, 0.001]], 48, false), mat(METAL.dark)), 'spike');
        } else {
          add(new THREE.Mesh(lathe([[x0, R * 1.4], [x1, R * 0.9], [x1, R * 0.98], [x0, R * 1.48]], 6, cut), mat(METAL.ceramic, { metalness: 0.2, roughness: 0.6 })), 'ramp');
          add(new THREE.Mesh(lathe([[x0 - q.len * 0.5, 0.001], [x1, R * 0.6], [x1, 0.001]], 6, false), mat(METAL.ceramic, { metalness: 0.2, roughness: 0.6 })), 'ramp');
        }
        g.userData.R = R * 1.12; break;
      }
      case 'fan': {
        const R = q.R, hub = R * 0.3, st = r.stages || 1;
        const sp = q.len / st;
        for (let i = 0; i < st; i++) rotor.add(bladeRow(st === 1 ? 22 : 30, hub, R * 0.985, Math.min(sp * 0.6, R * 0.35), x0 + sp * (i + 0.45), 0.9, METAL.blade, R * 0.012));
        rotor.add(new THREE.Mesh(lathe([[x0 - R * 0.28, 0.001], [x0, hub * 0.9], [x1, hub], [x1, 0.001]], 48, false), mat(METAL.dark, { metalness: 0.3, roughness: 0.25 })));
        add(new THREE.Mesh(shell(x0 - 0.02, x1 + 0.02, R * 1.0, R * 1.0, 0.02, cut), mat(METAL.dark)), 'casing');
        rotor.children.forEach((c) => { c.userData.id = n.id; });
        g.userData.R = R; break;
      }
      case 'compressor': case 'centrifugal': {
        const Rin = q.Rin, Rout = q.Rout, st = r.stages || 1;
        if (n.type === 'centrifugal') {
          const hub = Rin * 0.35;
          rotor.add(new THREE.Mesh(lathe([[x0, hub], [x0 + q.len * 0.5, Rin * 0.6], [x1 - q.len * 0.15, q.R * 0.95], [x1, q.R], [x1, 0.001], [x0, 0.001]], 48, false), mat(METAL.blade, { roughness: 0.25 })));
          const bl = new THREE.Group(); for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(q.len * 0.9, q.R * 0.55, 0.006), mat(METAL.blade)); b.position.set(x0 + q.len * 0.5, q.R * 0.5, 0); const w = new THREE.Group(); w.rotation.x = i / 16 * Math.PI * 2; w.add(b); bl.add(w); } rotor.add(bl);
          add(new THREE.Mesh(lathe([[x0, Rin * 1.02], [x0 + q.len * 0.5, Rin * 1.1], [x1 - 0.02, q.R * 1.05], [x1, q.R * 1.1]], 64, cut), mat(METAL.casing)), 'casing');
        } else {
          const sp = q.len / st, drum = (x) => (Rin * 0.55 + (Rout * 0.78 - Rin * 0.55) * (x - x0) / q.len);
          for (let i = 0; i < st; i++) {
            const xc = x0 + sp * (i + 0.5), f = (i + 0.5) / st, tip = Rin + (Rout - Rin) * f, hub = drum(xc);
            rotor.add(bladeRow(Math.round(30 + 40 * f), hub, tip * 0.985, sp * 0.42, xc - sp * 0.18, 0.7, METAL.blade, Math.max(0.003, sp * 0.06)));
            add(bladeRow(Math.round(34 + 40 * f), hub * 1.02, tip, sp * 0.32, xc + sp * 0.24, -0.5, METAL.dark, Math.max(0.003, sp * 0.05)), 'stator');
          }
          rotor.add(new THREE.Mesh(lathe([[x0, Rin * 0.55], [x1, Rout * 0.78], [x1, 0.001], [x0, 0.001]], 48, false), mat(METAL.dark)));
          add(new THREE.Mesh(shell(x0, x1, Rin * 1.0, Rout * 1.0, 0.018, cut), mat(METAL.casing)), 'casing');
        }
        rotor.traverse((c) => { c.userData.id = n.id; });
        g.userData.R = Math.max(Rin, Rout, q.R) + 0.02; break;
      }
      case 'combustor': case 'pgc': case 'heatSource': {
        const R = q.R, inner = R * 0.62;
        add(new THREE.Mesh(shell(x0, x1, R, R * 0.98, 0.02, cut), mat(METAL.casing)), 'casing');
        const liner = add(new THREE.Mesh(lathe([[x0 + q.len * 0.05, inner * 1.05], [x0 + q.len * 0.15, R * 0.9], [x1 - q.len * 0.05, R * 0.86], [x1, R * 0.8], [x1, inner * 1.1], [x0 + q.len * 0.15, inner * 1.0], [x0 + q.len * 0.05, inner * 1.05]], 64, cut), mat(METAL.hot, { metalness: 0.6, roughness: 0.5 })), 'liner');
        // the flame: glowing ring inside
        const fl = new THREE.Mesh(lathe([[x0 + q.len * 0.18, inner * 1.1], [x0 + q.len * 0.55, R * 0.82], [x1 - q.len * 0.1, inner * 1.15]], 48, cut), new THREE.MeshBasicMaterial({ color: n.type === 'heatSource' ? 0x7fe0ff : 0xff7a2e, transparent: true, opacity: 0.55, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
        fl.userData.id = n.id; fl.userData.flame = true; g.add(fl); flames.push({ m: fl, base: 0.55, kind: n.type });
        if (n.type === 'pgc') { const spot = new THREE.Mesh(new THREE.SphereGeometry(R * 0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })); spot.userData.id = n.id; const w = new THREE.Group(); spot.position.set(x0 + q.len * 0.5, (R + inner) / 2, 0); w.add(spot); rotor.add(w); }
        add(new THREE.Mesh(lathe([[x0, 0.001], [x0, inner], [x1, inner], [x1, 0.001]], 32, cut), mat(METAL.dark)), 'case');
        // fuel nozzles
        if (n.type !== 'heatSource') { const nz = bladeRow(18, inner * 1.1, R * 0.95, 0.02, x0 + q.len * 0.06, 0, METAL.gold, 0.02); add(nz, 'nozzles'); }
        g.userData.R = R; break;
      }
      case 'scramComb': {
        const R = q.R;
        add(new THREE.Mesh(shell(x0, x1, R, R * 1.25, 0.03, cut, 6), mat(METAL.ceramic, { metalness: 0.2, roughness: 0.55 })), 'duct');
        const fl = new THREE.Mesh(lathe([[x0 + q.len * 0.1, 0.001], [x0 + q.len * 0.3, R * 0.8], [x1, R * 1.1], [x1, 0.001]], 6, cut), new THREE.MeshBasicMaterial({ color: 0xff9a4a, transparent: true, opacity: 0.45, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
        fl.userData.id = n.id; g.add(fl); flames.push({ m: fl, base: 0.45 });
        g.userData.R = R * 1.25; break;
      }
      case 'turbine': {
        const Rin = q.Rin, Rout = q.Rout, st = r.stages || 1, sp = q.len / st;
        for (let i = 0; i < st; i++) {
          const xc = x0 + sp * (i + 0.5), f = (i + 0.5) / st, tip = Rin + (Rout - Rin) * f, hub = tip * (0.78 - 0.12 * f);
          add(bladeRow(Math.round(30 + 30 * f), hub, tip, sp * 0.32, xc - sp * 0.22, 0.6, METAL.hot, Math.max(0.004, sp * 0.06)), 'ngv');
          rotor.add(bladeRow(Math.round(50 + 40 * f), hub, tip * 0.985, sp * 0.4, xc + sp * 0.2, -0.9, 0xcfb9a0, Math.max(0.004, sp * 0.06)));
        }
        rotor.add(new THREE.Mesh(lathe([[x0, Rin * 0.72], [x1, Rout * 0.6], [x1, 0.001], [x0, 0.001]], 48, false), mat(METAL.dark)));
        add(new THREE.Mesh(shell(x0, x1, Rin * 1.02, Rout * 1.02, 0.02, cut), mat(METAL.casing)), 'casing');
        rotor.traverse((c) => { c.userData.id = n.id; });
        g.userData.R = Math.max(Rin, Rout) + 0.03; break;
      }
      case 'afterburner': {
        const R = q.R;
        add(new THREE.Mesh(shell(x0, x1, R, R, 0.022, cut), mat(METAL.casing, { color: 0x6c6258 })), 'casing');
        for (let i = 0; i < 2; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(R * (0.35 + 0.3 * i), 0.012, 6, 48), mat(METAL.dark)); t.rotation.y = Math.PI / 2; t.position.x = x0 + q.len * 0.12; add(t, 'flameholder'); }
        const fl = new THREE.Mesh(lathe([[x0 + q.len * 0.15, 0.001], [x0 + q.len * 0.25, R * 0.75], [x1, R * 0.92], [x1, 0.001]], 48, cut), new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
        fl.userData.id = n.id; g.add(fl); flames.push({ m: fl, base: 0.5, ab: true });
        g.userData.R = R; break;
      }
      case 'nozzle': {
        const Rin = q.Rin, Rt = q.Rt || q.Rout, Re = Math.min(q.Rout, Math.max(Rin, Rt) * 1.7);
        if (p.type === 'conv') {
          add(new THREE.Mesh(shell(x0, x1, Rin, Rt, 0.02, cut), mat(METAL.casing, { color: 0x7d746a })), 'petals');
          if (layout.coreMax && Rin > 0.15) add(new THREE.Mesh(lathe([[x0, Rin * 0.55], [x0 + q.len * 0.85, 0.001], [x0, 0.001]], 36, false), mat(METAL.dark)), 'plug');
        } else {
          const xt = x0 + q.len * 0.55;
          add(new THREE.Mesh(lathe([[x0, Rin], [xt, Rt], [x1, Re], [x1, Re + 0.02], [xt, Rt + 0.02], [x0, Rin + 0.02], [x0, Rin]], 56, cut), mat(METAL.casing, { color: 0x6f665c, metalness: 0.8 })), 'petals');
        }
        g.userData.R = Math.max(Rin, Re) + 0.02; break;
      }
      case 'splitter': {
        add(new THREE.Mesh(shell(x0, x1, q.R * 0.62, q.R * 0.62, 0.015, cut), mat(METAL.casing)), 'lip');
        g.userData.R = q.R; break;
      }
      case 'mixer': {
        const R = q.R; const lobes = new THREE.Group();
        for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(q.len * 0.7, R * 0.42, 0.012), mat(METAL.casing)); b.position.set(x0 + q.len * 0.4, R * 0.6, 0); const w = new THREE.Group(); w.rotation.x = i / 16 * Math.PI * 2; w.add(b); lobes.add(w); }
        lobes.traverse((c) => { c.userData.id = n.id; }); g.add(lobes);
        add(new THREE.Mesh(shell(x0, x1, R, R, 0.022, cut), mat(METAL.casing)), 'casing');
        g.userData.R = R; break;
      }
      case 'duct': case 'bleed': {
        add(new THREE.Mesh(shell(x0, x1, q.R, q.R, 0.018, cut), mat(METAL.casing)), 'casing');
        if (n.type === 'bleed') { const pipe = cylX(0.03, 0.03, q.R * 0.8, 12, METAL.casing); pipe.rotation.z = 0; pipe.position.set(x0 + q.len / 2, q.R * 1.3, 0); pipe.rotation.set(0, 0, Math.PI / 2); add(pipe, 'pipe'); }
        g.userData.R = q.R; break;
      }
      case 'hx': case 'precooler': {
        const R = q.R;
        add(new THREE.Mesh(shell(x0, x1, R, R, 0.03, cut), mat(n.type === 'precooler' ? 0x9fc6e8 : METAL.casing)), 'casing');
        const k = n.type === 'precooler' ? 10 : 7;
        for (let i = 0; i < k; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(R * (0.3 + 0.6 * ((i % 3) / 3)), R * 0.035, 6, 40), mat(n.type === 'precooler' ? 0xcde8ff : METAL.copper, { metalness: 0.9, roughness: 0.3 })); t.rotation.y = Math.PI / 2; t.position.x = x0 + q.len * (0.1 + 0.8 * i / (k - 1)); add(t, 'matrix'); }
        g.userData.R = R; break;
      }
      case 'prop': {
        const R = q.R, hub = Math.max(0.12, R * 0.09), nb = p.blades || 6;
        for (let i = 0; i < nb; i++) {
          const geo = new THREE.BoxGeometry(R * 0.16, R - hub, R * 0.018); geo.translate(0, (R + hub) / 2, 0);
          const pa = geo.attributes.position; for (let j = 0; j < pa.count; j++) { const y = pa.getY(j); const f = (y - hub) / (R - hub); const a = 0.9 - 0.7 * f; const X = pa.getX(j) * (1.1 - 0.5 * f * f), Z = pa.getZ(j); pa.setX(j, X * Math.cos(a) - Z * Math.sin(a)); pa.setZ(j, X * Math.sin(a) + Z * Math.cos(a)); }
          geo.computeVertexNormals();
          const b = new THREE.Mesh(geo, mat(0x3c4048, { metalness: 0.4, roughness: 0.45 })); const w = new THREE.Group(); w.rotation.x = i / nb * Math.PI * 2; w.position.x = x0 + q.len / 2; w.add(b); rotor.add(w);
        }
        rotor.add(new THREE.Mesh(lathe([[x0 - hub * 1.6, 0.001], [x0, hub], [x1 + 0.05, hub], [x1 + 0.05, 0.001]], 32, false), mat(METAL.dark, { metalness: 0.3 })));
        rotor.traverse((c) => { c.userData.id = n.id; });
        g.userData.R = Math.min(R, 2.2); break;
      }
      case 'output': {
        add(cylX(0.06, 0.06, q.len, 20, METAL.gold), 'shaft').position.x = x0 + q.len / 2;
        const fl = cylX(0.14, 0.14, 0.04, 24, METAL.dark); fl.position.x = x0; add(fl, 'flange');
        g.userData.R = 0.14; break;
      }
      case 'gearbox': {
        const R = q.R; const body = cylX(R, R, q.len, 40, METAL.gold, { metalness: 0.85, roughness: 0.28 }); body.position.x = x0 + q.len / 2; add(body, 'gears');
        for (let i = 0; i < 5; i++) { const pl = cylX(R * 0.28, R * 0.28, q.len * 1.05, 18, 0xe2c27a); const a = i / 5 * Math.PI * 2; pl.position.set(x0 + q.len / 2, Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6); rotor.add(pl); }
        rotor.traverse((c) => { c.userData.id = n.id; });
        g.userData.R = R; break;
      }
      case 'motor': {
        const R = q.R; const st = cylX(R, R, q.len, 36, METAL.copper, { metalness: 0.9, roughness: 0.3 }); st.position.x = x0 + q.len / 2; add(st, 'stator');
        const ro = cylX(R * 0.6, R * 0.6, q.len * 1.02, 24, METAL.dark); ro.position.x = x0 + q.len / 2; rotor.add(ro); ro.userData.id = n.id;
        g.userData.R = R; break;
      }
      case 'battery': {
        const w = q.len, hgt = q.R * 2;
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, hgt * 1.3), mat(METAL.cell, { metalness: 0.1, roughness: 0.7, envMapIntensity: 0.2 })); box.position.set(x0 + w / 2, q.y, 0); add(box, 'pack');
        for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(w / 7, hgt * 1.02, hgt * 0.06), new THREE.MeshStandardMaterial({ color: 0xffd84a, emissive: 0x403000, metalness: 0.2, roughness: 0.5 })); c.position.set(x0 + w * (i + 0.75) / 7, q.y, hgt * 0.66); add(c, 'stripe'); }
        g.userData.R = hgt; g.userData.y = q.y; break;
      }
      default: {
        const m = cylX(q.R, q.R, q.len, 24, METAL.casing); m.position.x = x0 + q.len / 2; add(m); g.userData.R = q.R;
      }
    }
    return { g, rotor, rpm };
  }

  function buildShafts() {
    const out = new THREE.Group();
    layout.shafts.forEach((s, i) => {
      const len = Math.max(0.05, s.x1 - s.x0);
      const m = cylX(s.r, s.r, len, 18, [0xc8ccd4, 0x9aa0aa, 0x7f8691, 0xb0a48a][i % 4], { metalness: 0.9, roughness: 0.22 });
      m.position.x = s.x0 + len / 2; m.userData.shaft = s.name; out.add(m);
    });
    return out;
  }
  // external pipes for gas links that run backwards or across, and electric cables
  function buildPipes(graph, res) {
    const out = new THREE.Group();
    const N = layout.nodes;
    graph.links.forEach((l) => {
      const a = N[l.from[0]], b = N[l.to[0]]; if (!a || !b) return;
      const fa = graph.nodes.find((n) => n.id === l.from[0]); const pt = S.LIB[fa.type].ports.find((q) => q.id === l.from[1]); if (!pt) return;
      if (pt.type === 'elec') {
        const pa = new THREE.Vector3(a.x + a.len / 2, (a.y || 0) + (a.R || 0.1) * 0.9, 0), pb = new THREE.Vector3(b.x + b.len / 2, 0, 0);
        const mid = new THREE.Vector3((pa.x + pb.x) / 2, (pa.y + pb.y) / 2, layout.maxR * 0.9);
        const curve = new THREE.QuadraticBezierCurve3(pa, mid, pb);
        const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.025, 8, false), new THREE.MeshStandardMaterial({ color: 0xffd84a, emissive: 0x6a5000, metalness: 0.3, roughness: 0.4 }));
        out.add(m); return;
      }
      if (pt.type !== 'gas') return;
      const back = b.x < a.x + a.len * 0.5 - 0.01;
      const cross = (typeof a.layer === 'number' && typeof b.layer === 'number' && a.layer !== b.layer && fa.type !== 'splitter' && graph.nodes.find((n) => n.id === l.to[0]).type !== 'mixer');
      if (!back && !cross) return;
      const st = res && res.links[l.from[0] + '.' + l.from[1] + '>' + l.to[0] + '.' + l.to[1]];
      const ra = (a.outer || a.R || 0.2), rb = (b.outer || b.R || 0.2);
      const pa = new THREE.Vector3(a.x + a.len * 0.8, -ra * 0.9, 0), pb = new THREE.Vector3(b.x + b.len * 0.2, -rb * 0.9, 0);
      const dip = -(layout.maxR + 0.25);
      const curve = new THREE.CubicBezierCurve3(pa, new THREE.Vector3(pa.x, dip, 0.1), new THREE.Vector3(pb.x, dip, 0.1), pb);
      const col = st ? heatColor(st.Tt) : new THREE.Color(0x888888);
      const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 50, Math.max(0.04, Math.min(0.14, Math.min(ra, rb) * 0.25)), 12, false), mat(0x8b8e94, { color: col.lerp(new THREE.Color(0x8b8e94), 0.55) }));
      out.add(m);
    });
    return out;
  }

  /* ---------- flow particles ---------- */
  function buildFlow(graph, res) {
    const N = layout.nodes;
    // one track per gas path; each track: array of segments {x0, x1, r0, r1, T0, T1, speed}
    const tracks = [];
    const M0f = res && res.op ? res.op.mach || 0 : 0, V0f = res && res.V0 || 0;
    const inlets = graph.nodes.filter((n) => res && res.nodes[n.id] && res.nodes[n.id].ramDrag_N != null);
    function walk(id, segs, seen) {
      const q = N[id]; if (!q) return;
      const outs = (layout.gasOut[id] || []);
      const node = graph.nodes.find((n) => n.id === id);
      const T0 = (inState(res, graph, id) || {}).Tt || 288, T1 = (outState(res, id) || {}).Tt || T0;
      const rr = (typeof q.layer === 'number' && q.layer > 0) ? [(q.inner + q.outer) / 2, ((q.innerExit || q.inner) + (q.outerExit || q.outer)) / 2] : [Math.max(0.03, (q.Rin || q.R) * 0.7), Math.max(0.03, (q.Rout || q.R) * 0.7)];
      const mm = FLOWM[node.type] || FLOWM[(S.LIB[node.type] || {}).mesh] || [0.4, 0.4];
      const seg = { x0: q.x, x1: q.x + q.len, r0: rr[0], r1: rr[1], T0, T1, M0: mm[0], M1: mm[1], swirl: mm[2] || 0 };
      if (node.type === 'nozzle' && res.nodes[id] && res.nodes[id].M9) seg.M1 = Math.max(0.3, res.nodes[id].M9);
      if (node.type === 'inletSS' || node.type === 'inletScram') seg.M0 = Math.max(0.5, M0f);
      if (node.type === 'inletScram') seg.M1 = Math.max(0.5, M0f * 0.35);
      const next = segs.concat([seg]);
      const fwd = outs.filter((l) => N[l.to[0]] && N[l.to[0]].x >= q.x && !seen.has(l.to[0]));
      if (!fwd.length) {
        if (node.type === 'nozzle') { const r = res.nodes[id]; next.push({ x0: q.x + q.len, x1: q.x + q.len + Math.max(1.2, q.len * 4), r0: rr[1], r1: rr[1] * 1.5, T0: T1, T1: Math.max(300, T1 * 0.85), plume: true, V: Math.max(V0f + 20, r && r.V9 || 300), Vend: V0f }); }
        tracks.push(next); return;
      }
      fwd.forEach((l) => { const s2 = new Set(seen); s2.add(l.to[0]); walk(l.to[0], next, s2); });
    }
    inlets.forEach((n) => { const q = N[n.id]; walk(n.id, [{ x0: q.x - 1.2, x1: q.x, r0: q.R * 1.3, r1: q.R * 0.8, T0: res.ambient.T, T1: res.ambient.T, M0: Math.max(0.25, M0f), M1: n.type === 'inlet' ? 0.5 : Math.max(0.5, M0f), free: true }], new Set([n.id])); });
    if (!tracks.length) return null;
    // the fastest gas anywhere sets the playback scale: it crosses the engine in about two seconds
    let vmax = 1; tracks.forEach((t) => t.forEach((g) => { vmax = Math.max(vmax, g.plume ? g.V : segV(g, 0), g.plume ? 0 : segV(g, 1)); }));
    const span = Math.max(1, layout.maxX - layout.minX);
    const count = Math.min(2400, 260 * tracks.length);
    const geo = new THREE.BufferGeometry();
    const posA = new Float32Array(count * 3), colA = new Float32Array(count * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(posA, 3)); geo.setAttribute('color', new THREE.BufferAttribute(colA, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: Math.max(0.018, layout.maxR * 0.03), vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    const parts = [];
    for (let i = 0; i < count; i++) {
      const t = tracks[i % tracks.length]; const L0 = t[0].x0, L1 = t[t.length - 1].x1;
      parts.push({ t, x: L0 + (L1 - L0) * Math.random(), L0, L1, ang: Math.random() * Math.PI * 2, rf: 0.35 + 0.65 * Math.sqrt(Math.random()), sp: 0.85 + Math.random() * 0.3 });
    }
    pts.userData.parts = parts; pts.userData.k = span * 0.5 / vmax; pts.frustumCulled = false;
    return pts;
  }
  // the Mach number each kind of part is sized for, in and out: the flow really is this fast there.
  // fans and compressors slow the air as they squeeze it, the combustor nearly stops it, the turbines and nozzle speed it up again
  const FLOWM = { inlet: [0.5, 0.5], inletSS: [1, 0.5], inletScram: [3, 1.5], fan: [0.62, 0.5, 1], compressor: [0.52, 0.35, 1.4], centrifugal: [0.5, 0.3, 2],
    combustor: [0.12, 0.12], pgc: [0.15, 0.2], heatSource: [0.12, 0.12], scramComb: [1.2, 1.2], turbine: [0.3, 0.45, -1.4], afterburner: [0.25, 0.25],
    nozzle: [0.4, 1], splitter: [0.55, 0.55], duct: [0.45, 0.45], bleed: [0.45, 0.45], mixer: [0.35, 0.35], hx: [0.25, 0.25], precooler: [0.25, 0.25] };
  function segV(g, f) {
    if (g.plume) return g.V + (g.Vend - g.V) * f * f;
    const M = g.M0 + (g.M1 - g.M0) * f, Tt = g.T0 + (g.T1 - g.T0) * f, Ts = Tt / (1 + 0.2 * M * M);
    return M * 20.05 * Math.sqrt(Ts);
  }
  function stepFlow(dt) {
    if (!flowPts) return;
    const parts = flowPts.userData.parts, k = flowPts.userData.k, pa = flowPts.geometry.attributes.position.array, ca = flowPts.geometry.attributes.color.array;
    const cutOn = opts.cut;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      let x = p.x, seg = p.t[0]; for (let j = 0; j < p.t.length; j++) if (x <= p.t[j].x1) { seg = p.t[j]; break; }
      const f = Math.max(0, Math.min(1, (x - seg.x0) / Math.max(1e-6, seg.x1 - seg.x0)));
      const r = (seg.r0 + (seg.r1 - seg.r0) * f) * p.rf;
      const T = seg.T0 + (seg.T1 - seg.T0) * f;
      // real gas speed at this point, scaled so the fastest jet crosses the engine in about two seconds
      x += dt * Math.max(5, segV(seg, f)) * k * p.sp;
      if (seg.swirl) p.ang += dt * seg.swirl * (cutOn ? 0.25 : 1);
      if (x > p.L1) { x = p.L0 + (x - p.L1) % Math.max(0.1, p.L1 - p.L0); p.ang = Math.random() * Math.PI * 2; }
      p.x = x;
      const a = cutOn ? (CUT_C + (((p.ang / (Math.PI * 2)) % 1 + 1) % 1 - 0.5) * CUT * 0.92) : p.ang;
      pa[i * 3] = x; pa[i * 3 + 1] = -Math.sin(a) * r; pa[i * 3 + 2] = Math.cos(a) * r;
      const c = heatColor(T); const fade = seg.plume ? Math.max(0, 1 - f) : seg.free ? 0.35 + 0.65 * f : 1;
      // hot gas glows brighter
      const glow = Math.min(1.6, 0.75 + T / 1600);
      ca[i * 3] = Math.min(1, c.r * fade * glow); ca[i * 3 + 1] = Math.min(1, c.g * fade * glow); ca[i * 3 + 2] = Math.min(1, c.b * fade * glow);
    }
    flowPts.geometry.attributes.position.needsUpdate = true; flowPts.geometry.attributes.color.needsUpdate = true;
  }

  /* ---------- build / update ---------- */
  API.build = function (graph, res, o) {
    if (!API.available) return;
    // parts from other labs can borrow a built-in look (def.mesh), e.g. a propfan drawn as a propeller
    if (graph.nodes.some((n) => S.LIB[n.type] && S.LIB[n.type].mesh)) graph = Object.assign({}, graph, { nodes: graph.nodes.map((n) => { const m = S.LIB[n.type] && S.LIB[n.type].mesh; return m && S.LIB[m] ? Object.assign({}, n, { type: m, params: Object.assign({}, n.params, S.LIB[n.type].meshParams || {}) }) : n; }) });
    lastGraph = graph; lastRes = res;
    // dispose
    root.traverse((c) => { if (c.geometry) c.geometry.dispose(); if (c.material) (Array.isArray(c.material) ? c.material : [c.material]).forEach((m) => m.dispose()); });
    scene.remove(root); root = new THREE.Group(); scene.add(root);
    groups = {}; rotors = []; flames = []; flowPts = null;
    layout = computeLayout(graph, res || { nodes: {}, links: {} });
    if (!graph.nodes.length) { needsFrame = true; return; }
    graph.nodes.forEach((n) => {
      const q = layout.nodes[n.id]; if (!q) return;
      const b = buildNode(n, q, res || { nodes: {}, links: {} }, graph);
      groups[n.id] = b.g; root.add(b.g);
      if (b.rotor && b.rotor.children.length) rotors.push({ g: b.rotor, rpm: b.rpm, id: n.id });
    });
    root.add(buildShafts());
    if (res && res.ok) root.add(buildPipes(graph, res));
    if (res && res.ok) { flowPts = buildFlow(graph, res); if (flowPts) { root.add(flowPts); flowPts.visible = opts.flow; } }
    // centre: engine axis at y = 0 sits above the floor
    const cx = (layout.minX + layout.maxX) / 2;
    root.position.set(-cx, layout.maxR + 0.25, 0);
    floor.position.set(0, 0, 0); floor.scale.set(Math.max(4, (layout.maxX - layout.minX) * 2.2), 1, Math.max(3, layout.maxR * 6)).multiplyScalar(1);
    floor.scale.y = 1; floor.geometry.dispose(); floor.geometry = new THREE.PlaneGeometry(1, 1);
    applyHeat(); applySelection(); updateFlames(res);
    if (!o || o.frame !== false) API.frame(o && o.instant);
    needsFrame = true;
  };
  function applyHeat() {
    Object.keys(groups).forEach((id) => {
      const g = groups[id];
      g.traverse((c) => {
        if (!c.isMesh || !c.material || c.userData.flame || c.material.type === 'MeshBasicMaterial') return;
        if (!c.userData.baseColor) c.userData.baseColor = c.material.color.clone();
        if (opts.heat && (c.userData.part === 'casing' || c.userData.part === 'liner' || c.userData.part === 'petals' || c.userData.part === 'ngv' || c.userData.part === 'stator')) {
          const T = (g.userData.tIn + g.userData.tOut) / 2;
          const k = Math.max(0, Math.min(0.8, (T - 420) / 700));
          c.material.color.copy(c.userData.baseColor).lerp(heatColor(T), k);
          c.material.emissive = c.material.emissive || new THREE.Color(); c.material.emissive.copy(heatColor(T)).multiplyScalar(T > 900 ? Math.min(0.5, (T - 900) / 2000) : 0);
        } else { c.material.color.copy(c.userData.baseColor); if (c.material.emissive) c.material.emissive.setRGB(0, 0, 0); }
      });
    });
  }
  function updateFlames(res) {
    flames.forEach((f) => { if (f.ab) { const lit = res && res.ok && res.nodes[f.m.userData.id] && res.nodes[f.m.userData.id].lit; f.on = !!lit; f.m.visible = !!lit; } else f.on = true; });
  }
  function applySelection() {
    Object.keys(groups).forEach((id) => {
      const on = !selected || selected === id;
      groups[id].traverse((c) => {
        if (!c.isMesh || !c.material || c.material.type === 'MeshBasicMaterial') return;
        c.material.transparent = !on; c.material.opacity = on ? 1 : 0.28; c.material.depthWrite = on;
        if (selected === id && c.material.emissive && !opts.heat) c.material.emissive.setHex(0x3a1200);
      });
    });
    needsFrame = true;
  }
  API.update = function (graph, res) {
    // cheap update when only the operating point changed: recolour and re-speed, rebuild flow
    if (!API.available) return;
    lastRes = res;
    if (!layout) return API.build(graph, res);
    Object.keys(groups).forEach((id) => {
      const g = groups[id]; g.userData.tIn = (inState(res, graph, id) || {}).Tt || g.userData.tIn; g.userData.tOut = (outState(res, id) || {}).Tt || g.userData.tIn;
    });
    rotors.forEach((r) => { const p = layout.P[r.id]; const k = res && res.offDesign ? Math.sqrt(Math.max(0.05, res.offDesign.k)) : 1; r.k = k; });
    applyHeat(); updateFlames(res);
    if (flowPts) { root.remove(flowPts); flowPts.geometry.dispose(); flowPts.material.dispose(); flowPts = null; }
    if (res && res.ok) { flowPts = buildFlow(graph, res); if (flowPts) { root.add(flowPts); flowPts.visible = opts.flow; } }
    needsFrame = true;
  };
  API.select = function (id) { selected = id || null; applySelection(); };
  API.setOptions = function (o) {
    const rebuild = o.cut != null && o.cut !== opts.cut;
    Object.assign(opts, o);
    if (rebuild && lastGraph) API.build(lastGraph, lastRes, { frame: false });
    else { applyHeat(); if (flowPts) flowPts.visible = opts.flow; }
    needsFrame = true;
  };
  API.frame = function (instant) {
    if (!layout) return;
    // fit the real bounding box of everything drawn (props, batteries and pipes included), not just the gas path
    const fv = flowPts ? flowPts.visible : false; if (flowPts) flowPts.visible = false;
    root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    root.children.forEach((c) => { if (c !== flowPts) box.expandByObject(c); });
    if (flowPts) flowPts.visible = fv;
    if (box.isEmpty()) return;
    const size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
    const span = Math.max(1, size.x), R = Math.max(0.3, Math.max(size.y, size.z) / 2);
    const rect = canvas.getBoundingClientRect(); const aspect = rect.width / Math.max(1, rect.height);
    const fov = camera.fov * Math.PI / 180;
    const needW = span * 1.12 + R * 0.5, needH = size.y * 1.25 + 0.4;
    const dist = Math.max(needH / (2 * Math.tan(fov / 2)), needW / (2 * Math.tan(fov / 2) * aspect)) * (aspect < 0.9 ? 1.08 : 1.0) + R * 0.6;
    const target = ctr.clone(); target.y -= size.y * 0.06;
    const dir = new THREE.Vector3(-0.2, 0.22, 1).normalize();
    const goal = target.clone().add(dir.multiplyScalar(dist));
    if (instant || opts.reduced) { camera.position.copy(goal); controls.target.copy(target); controls.update(); camT = 1; }
    else { camFrom = { p: camera.position.clone(), t: controls.target.clone() }; camGoal = { p: goal, t: target }; camT = 0; }
    needsFrame = true;
  };

  /* ---------- picking, projection ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  API.pick = function (clientX, clientY) {
    if (!API.available || !layout) return null;
    const r = canvas.getBoundingClientRect(); ndc.set((clientX - r.left) / r.width * 2 - 1, -(clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(root.children, true);
    for (const h of hits) { let o = h.object; while (o && !o.userData.id) o = o.parent; if (o && o.userData.id && (!o.material || o.material.opacity !== 0)) return o.userData.id; }
    return null;
  };
  function toScreen(v) { const r = canvas.getBoundingClientRect(); tmpV.copy(v).add(root.position).project(camera); return { x: (tmpV.x + 1) / 2 * r.width, y: (1 - tmpV.y) / 2 * r.height, z: tmpV.z }; }
  API.labelAnchors = function () {
    if (!layout) return [];
    return Object.keys(layout.nodes).map((id) => { const q = layout.nodes[id], g = groups[id]; const R = g ? (g.userData.R || q.R) : q.R; const y = q.layer === 'below' ? q.y + (q.R || 0.2) : R; return Object.assign({ id }, toScreen(new THREE.Vector3(q.x + q.len / 2, y + 0.04, 0))); });
  };
  // drop slots between gas parts (link midpoints) plus "after the last part" slots
  API.slots = function (graph) {
    if (!layout || !graph.nodes.length) { const r = canvas.getBoundingClientRect(); return [{ key: 'empty', x: r.width / 2, y: r.height / 2, label: 'Drop here to start' }]; }
    const out = [];
    graph.links.forEach((l, i) => {
      const a = layout.nodes[l.from[0]], b = layout.nodes[l.to[0]]; if (!a || !b) return;
      const fa = graph.nodes.find((n) => n.id === l.from[0]); const pt = S.LIB[fa.type].ports.find((q) => q.id === l.from[1]); if (!pt || pt.type !== 'gas') return;
      const x = (a.x + a.len + b.x) / 2; const R = typeof a.layer === 'number' && a.layer > 0 ? a.outer : Math.max(a.Rout || a.R, b.Rin || b.R);
      const s = toScreen(new THREE.Vector3(x, (typeof b.layer === 'number' && b.layer > 0 ? (b.inner + b.outer) / 2 : R * 0.5), 0));
      out.push({ key: 'link:' + i, link: i, x: s.x, y: s.y, label: 'Between ' + S.LIB[fa.type].name.toLowerCase() + ' and ' + S.LIB[graph.nodes.find((n) => n.id === l.to[0]).type].name.toLowerCase() });
    });
    // open ends: gas outputs not connected
    graph.nodes.forEach((n) => {
      const q = layout.nodes[n.id]; if (!q) return;
      S.LIB[n.type].ports.filter((p) => p.type === 'gas' && p.dir === 'out').forEach((p) => {
        if (graph.links.some((l) => l.from[0] === n.id && l.from[1] === p.id)) return;
        const s = toScreen(new THREE.Vector3(q.x + q.len + 0.15, p.id === 'bypass' ? (q.R * 0.85) : 0, 0));
        out.push({ key: 'end:' + n.id + ':' + p.id, node: n.id, port: p.id, x: s.x, y: s.y, label: 'After ' + S.LIB[n.type].name.toLowerCase() });
      });
      // empty inputs (e.g. part with nothing upstream)
      S.LIB[n.type].ports.filter((p) => p.type === 'gas' && p.dir === 'in').forEach((p) => {
        if (graph.links.some((l) => l.to[0] === n.id && l.to[1] === p.id)) return;
        const s = toScreen(new THREE.Vector3(q.x - 0.15, 0, 0));
        out.push({ key: 'start:' + n.id + ':' + p.id, node: n.id, port: p.id, x: s.x, y: s.y, label: 'In front of ' + S.LIB[n.type].name.toLowerCase() });
      });
    });
    // off-axis spot for electrical parts and shafts
    const r = canvas.getBoundingClientRect();
    out.push({ key: 'free', x: r.width * 0.5, y: r.height * 0.84, label: 'Add to the engine (wire it up in the inspector)' });
    return out;
  };

  /* ---------- loop ---------- */
  function loop() {
    requestAnimationFrame(loop);
    if (!renderer) return;
    const dt = Math.min(0.05, clock.getDelta());
    const animate = !opts.reduced && !document.hidden && opts.motion !== false;
    if (camT < 1 && camGoal) {
      camT = Math.min(1, camT + dt / 0.9); const e = 1 - Math.pow(1 - camT, 3);
      camera.position.lerpVectors(camFrom.p, camGoal.p, e); controls.target.lerpVectors(camFrom.t, camGoal.t, e); needsFrame = true;
    }
    controls.update();
    if (animate) {
      rotors.forEach((r) => { const w = Math.min(14, 0.6 + (r.rpm || 3000) / 2500) * (r.k || 1); r.g.rotation.x += w * dt; });
      const t = performance.now() / 1000;
      flames.forEach((f, i) => { if (f.on !== false) f.m.material.opacity = f.base * (0.8 + 0.2 * Math.sin(t * 13 + i * 1.7)); });
      if (flowPts && opts.flow) stepFlow(dt);
      needsFrame = true;
    }
    if (needsFrame) { renderer.render(scene, camera); needsFrame = false; if (API.onFrame) API.onFrame(); }
  }
  API.renderNow = function () { if (renderer) { controls.update(); renderer.render(scene, camera); if (API.onFrame) API.onFrame(); } };
  API.getLayout = () => layout;
  API.camera = () => camera;
})();
