/* stage3d.js: the three.js renderer for the Rig (4.7). Owner: Builder A.
   One simulation (stage-sim.js), two renderers: this one draws the same state in real 3D (metal, glass, glowing streaks,
   shock sheets, bloom) and hands over to the flat renderer if three.js never arrives. It reuses the flat painter for the
   overlays (gauges, control volume, combs...) by painting them into textures that sit on planes inside the rig. */
const TF = window.TF, S = TF && TF.stage;

(async function () {
  if (!S || !S.wantGL || !S.wantGL()) return;
  let THREE, mods;
  try {
    THREE = await import('three');
    mods = await Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'), import('three/addons/postprocessing/OutputPass.js'),
      import('three/addons/environments/RoomEnvironment.js'), import('three/addons/postprocessing/ShaderPass.js')
    ]);
  } catch (e) { console.warn('[TF] three.js did not load; the stage stays flat.', e && e.message); return; }
  if (!S.wantGL()) return;
  let api;
  try { api = build(THREE, mods); }
  catch (e) { console.warn('[TF] 3D stage failed to start; the stage stays flat.', e && e.message); return; }
  if (!S.attachGL(api)) api.dispose();
})();

function build(THREE, mods) {
  const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }, { RoomEnvironment }, { ShaderPass }] = mods;
  const D = document, W = window, sim = S.sim, P = S.P, view = S.view;
  const clamp = TF.clamp, lerp = TF.lerp, PI = Math.PI, DEG = PI / 180;
  const DEP = 0.6;                                   // half-depth of the rig (glass to glass)
  const canvas = D.getElementById('gl');

  /* ---------------------------------------------------------------- renderer */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', premultipliedAlpha: true });
  let shaderError = null;
  renderer.debug.onShaderError = function (gl, program) { shaderError = 'shader compile failed'; void program; };
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // no tone mapping: the streak colours are the temperature legend and must match it exactly (and the backdrop must
  // match the page); the lights are set so metal highlights only just clip
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.localClippingEnabled = true;                 // the engine's blades spin through the cut plane and are cut by it
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1.6, 0.1, 400);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  scene.environment = envTex;

  // lights: a warm key from the front left, a cool rim from behind, a soft sky
  const hemi = new THREE.HemisphereLight(0xc8d4e6, 0x101318, 0.55); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff1e0, 1.15); key.position.set(-5, 8, 7); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fb8ff, 0.8); rim.position.set(6, 3, -8); scene.add(rim);
  const heatLight = new THREE.PointLight(0xff7a2e, 0, 6, 1.6); heatLight.position.set(0, 0, 0.2); scene.add(heatLight);

  /* ---------------------------------------------------------------- materials */
  const M = {
    metal: new THREE.MeshStandardMaterial({ color: 0x9aa1a9, metalness: 0.75, roughness: 0.48, envMapIntensity: 0.3 }),
    metalBright: new THREE.MeshStandardMaterial({ color: 0xb4bac2, metalness: 0.8, roughness: 0.4, envMapIntensity: 0.38 }),
    metalDark: new THREE.MeshStandardMaterial({ color: 0x5d636b, metalness: 0.8, roughness: 0.42, envMapIntensity: 0.8 }),
    stand: new THREE.MeshStandardMaterial({ color: 0x3a3f47, metalness: 0.6, roughness: 0.55, envMapIntensity: 0.6 }),
    glassBack: new THREE.MeshBasicMaterial({ color: 0x07090c, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide }),
    glassFront: new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 0, roughness: 0.15, transparent: true, opacity: 0.035, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 0.3 }),
    edge: new THREE.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.32 }),
    lagging: new THREE.MeshStandardMaterial({ color: 0xb9a88c, metalness: 0, roughness: 0.9, transparent: true, opacity: 0.32, depthWrite: false }),
    cut: new THREE.MeshStandardMaterial({ color: 0x8a9098, metalness: 0.3, roughness: 0.7, side: THREE.DoubleSide, envMapIntensity: 0.35 }),
    nacelle: new THREE.MeshStandardMaterial({ color: 0x6b7179, metalness: 0.8, roughness: 0.48, side: THREE.DoubleSide, envMapIntensity: 0.4 }),
    core: new THREE.MeshStandardMaterial({ color: 0x5d636b, metalness: 0.8, roughness: 0.48, side: THREE.DoubleSide, envMapIntensity: 0.4 }),
    hub: new THREE.MeshStandardMaterial({ color: 0x454a52, metalness: 0.8, roughness: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.4 }),
    blades: new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }),
    liner: new THREE.LineBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0.85 }),
    heater: new THREE.MeshStandardMaterial({ color: 0x3a2a20, emissive: 0xff7a2e, emissiveIntensity: 0, metalness: 0.4, roughness: 0.5 })
  };

  /* ---------------------------------------------------------------- the night backdrop (same gradient as the page's #stage) */
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { uRes: { value: new THREE.Vector2(1, 1) }, uC: { value: new THREE.Vector2(0.4, 0.42) }, uA: { value: new THREE.Vector3(38, 45, 56) }, uB: { value: new THREE.Vector3(22, 26, 33) }, uK: { value: new THREE.Vector3(12, 15, 20) } },
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.9999, 1.0); }',
    fragmentShader: `uniform vec2 uRes; uniform vec2 uC; uniform vec3 uA; uniform vec3 uB; uniform vec3 uK;
      vec3 lin(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
      void main(){
        vec2 p = gl_FragCoord.xy / uRes; p.y = 1.0 - p.y;
        float t = length((p - uC) / vec2(0.7, 0.62));
        vec3 a = uA / 255.0, b = uB / 255.0, c = uK / 255.0;
        vec3 col = t < 0.46 ? mix(a, b, t / 0.46) : mix(b, c, clamp((t - 0.46) / 0.32, 0.0, 1.0));
        col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
        gl_FragColor = vec4(lin(col), 1.0);
        #include <colorspace_fragment>
      }`
  }));
  backdrop.frustumCulled = false; backdrop.renderOrder = -100; scene.add(backdrop);

  /* ---------------------------------------------------------------- the floor: a fading grid under a pool of light */
  const floorMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uA: { value: 1 }, uInk: { value: new THREE.Color(0.93, 0.9, 0.85) } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW; uniform float uA; uniform vec3 uInk;
      void main(){
        vec2 g = vW.xz * 2.0; vec2 w = fwidth(g); vec2 l = abs(fract(g - 0.5) - 0.5) / max(w, vec2(1e-4));
        float line = 1.0 - min(min(l.x, l.y), 1.0);
        vec2 g2 = vW.xz * 0.5; vec2 w2 = fwidth(g2); vec2 l2 = abs(fract(g2 - 0.5) - 0.5) / max(w2, vec2(1e-4));
        float major = 1.0 - min(min(l2.x, l2.y), 1.0);
        float r = length(vec2(vW.x * 0.085, vW.z * 0.2));
        float fade = smoothstep(1.0, 0.15, r);
        float a = (line * 0.07 + major * 0.1) * fade + 0.07 * smoothstep(0.75, 0.0, r);
        gl_FragColor = vec4(uInk, a * uA);
        #include <colorspace_fragment>
      }`
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(48, 22), floorMat);
  floor.rotation.x = -PI / 2; floor.renderOrder = -2; scene.add(floor);

  /* ---------------------------------------------------------------- particles: instanced streaks, constant pixel width */
  const MAXP = P.x.length;
  const quad = new THREE.InstancedBufferGeometry();
  quad.setAttribute('corner', new THREE.BufferAttribute(new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), 2));
  quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  quad.setIndex([0, 1, 2, 2, 1, 3]);
  const aPos = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const aDir = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4).setUsage(THREE.DynamicDrawUsage);
  const aCol = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4).setUsage(THREE.DynamicDrawUsage);
  quad.setAttribute('iPos', aPos); quad.setAttribute('iDir', aDir); quad.setAttribute('iCol', aCol);
  quad.instanceCount = 0;
  const streakMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uRes: { value: new THREE.Vector2(1, 1) }, uWidth: { value: 2 } },
    vertexShader: `attribute vec2 corner; attribute vec3 iPos; attribute vec4 iDir; attribute vec4 iCol;
      uniform vec2 uRes; uniform float uWidth; varying vec4 vCol; varying vec2 vUv;
      void main(){
        vec3 head = iPos; vec3 tail = iPos - iDir.xyz * iDir.w;
        vec4 c0 = projectionMatrix * modelViewMatrix * vec4(tail, 1.0);
        vec4 c1 = projectionMatrix * modelViewMatrix * vec4(head, 1.0);
        vec2 s0 = c0.xy / c0.w * uRes * 0.5, s1 = c1.xy / c1.w * uRes * 0.5;
        vec2 d = s1 - s0; float L = length(d); vec2 dn = L > 1e-3 ? d / L : vec2(1.0, 0.0);
        vec2 nrm = vec2(-dn.y, dn.x);
        vec4 c = mix(c0, c1, corner.x);
        vec2 off = nrm * corner.y * uWidth * 0.5 + dn * (corner.x * 2.0 - 1.0) * uWidth * 0.5;
        c.xy += off / (uRes * 0.5) * c.w;
        gl_Position = c; vCol = iCol; vUv = corner;
      }`,
    fragmentShader: `varying vec4 vCol; varying vec2 vUv;
      void main(){
        float a = vCol.a * exp(-vUv.y * vUv.y * 2.4) * (0.2 + 0.8 * vUv.x);
        gl_FragColor = vec4(vCol.rgb, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const streaks = new THREE.Mesh(quad, streakMat); streaks.frustumCulled = false; streaks.renderOrder = 3; scene.add(streaks);

  // the temperature ramp in linear light, looked up per particle
  const LUT_T0 = 50, LUT_DT = 5, LUT_N = 640, LUT = new Float32Array(LUT_N * 3);
  const toLin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  { const rgb = [0, 0, 0]; for (let i = 0; i < LUT_N; i++) { TF.rampRGB(LUT_T0 + i * LUT_DT, rgb); LUT[i * 3] = toLin(rgb[0]); LUT[i * 3 + 1] = toLin(rgb[1]); LUT[i * 3 + 2] = toLin(rgb[2]); } }

  /* ---------------------------------------------------------------- shock sheets, glow bands and the jet's diamond glows */
  const MAXSEG = 96;
  const shGeo = new THREE.BufferGeometry();
  const shPos = new Float32Array(MAXSEG * 8 * 3), shAtt = new Float32Array(MAXSEG * 8 * 4), shIdx = [];
  for (let s = 0; s < MAXSEG * 2; s++) { const b = s * 4; shIdx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  shGeo.setAttribute('position', new THREE.BufferAttribute(shPos, 3).setUsage(THREE.DynamicDrawUsage));
  shGeo.setAttribute('sh', new THREE.BufferAttribute(shAtt, 4).setUsage(THREE.DynamicDrawUsage));
  shGeo.setIndex(shIdx);
  const shockMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uCol: { value: new THREE.Vector3(1.6, 1.41, 1.07) }, uK: { value: 1 }, uMax: { value: 1e3 } },
    vertexShader: 'attribute vec4 sh; varying vec4 vS; void main(){ vS = sh; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec4 vS; uniform vec3 uCol; uniform float uK; uniform float uMax;
      void main(){
        float v = vS.x, u = vS.y, a;
        if (vS.w < 0.5) a = vS.z * (exp(-v * v * 9.0) * 1.4 + exp(-v * v * 1.6) * 0.35);
        else if (vS.w < 1.5) a = vS.z * 0.3 * smoothstep(1.0, 0.6, abs(v));
        else a = vS.z * exp(-(u * u + v * v) * 3.2);
        gl_FragColor = vec4(uCol, min(a * uK, uMax));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const shocks = new THREE.Mesh(shGeo, shockMat); shocks.frustumCulled = false; shocks.renderOrder = 4; scene.add(shocks);
  let nSeg = 0;
  const putV = (o4, x, y, z, a0, a1, al, kind) => { const o3 = o4 / 4 * 3; shPos[o3] = x; shPos[o3 + 1] = y; shPos[o3 + 2] = z; shAtt[o4] = a0; shAtt[o4 + 1] = a1; shAtt[o4 + 2] = al; shAtt[o4 + 3] = kind; };
  function seg(x0, y0, x1, y1, strength, alpha, depth, width) {
    if (nSeg >= MAXSEG) return;
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = width || (0.09 + 0.05 * strength), a = (0.55 + 0.35 * strength) * (alpha === undefined ? 1 : alpha), dz = depth === undefined ? DEP : depth;
    let o = nSeg * 32;
    // band in the x-y plane (reads from the side), then a sheet across the depth (reads at an angle)
    [[x0 - nx * w, y0 - ny * w, 0, -1], [x1 - nx * w, y1 - ny * w, 0, -1], [x0 + nx * w, y0 + ny * w, 0, 1], [x1 + nx * w, y1 + ny * w, 0, 1]].forEach(q => { putV(o, q[0], q[1], q[2], q[3], 0, a, 0); o += 4; });
    [[x0, y0, -dz, -1], [x1, y1, -dz, -1], [x0, y0, dz, 1], [x1, y1, dz, 1]].forEach(q => { putV(o, q[0], q[1], q[2], q[3], 0, a * (dz > 0.05 ? 1 : 0), 1); o += 4; });
    nSeg++;
  }
  function glow(x, y, rx, ry, a) {
    if (nSeg >= MAXSEG) return;
    let o = nSeg * 32;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => { putV(o, x + q[0] * rx * 1.6, y + q[1] * ry * 1.6, 0, q[1] * 1.6, q[0] * 1.6, a, 2); o += 4; });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => { putV(o, x + q[0] * rx * 1.6, y, q[1] * ry * 1.6, q[1] * 1.6, q[0] * 1.6, a * 0.6, 2); o += 4; });
    nSeg++;
  }

  /* ---------------------------------------------------------------- overlay planes (painted by the flat painter) */
  function overlayLayer(order) {
    const c = D.createElement('canvas'); c.width = 4; c.height = 4;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); mesh.renderOrder = order; mesh.frustumCulled = false;
    scene.add(mesh);
    return { c, c2: c.getContext('2d'), tex, mesh, key: '' };
  }
  const back = overlayLayer(1), front = overlayLayer(5);

  /* ---------------------------------------------------------------- scene hardware */
  let rig = new THREE.Group(); scene.add(rig);
  let hw = {};
  const disposeGroup = g => g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  function box(w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z || 0); rig.add(m); return m; }
  function stands(xs, topFn, yb) {
    xs.forEach(sx => {
      const top = topFn(sx);
      box(0.1, top - yb, 0.1, M.stand, sx, (top + yb) / 2, -DEP * 0.5);
      box(0.1, top - yb, 0.1, M.stand, sx, (top + yb) / 2, DEP * 0.5);
      box(0.12, 0.06, DEP * 1.3, M.stand, sx, top - 0.03, 0);
      box(0.5, 0.05, DEP * 1.6, M.stand, sx, yb + 0.025, 0);
    });
  }
  // a wall ribbon set (inner face, outer face, front and back edges) following y = sign * h(x)
  function wallMesh(n, mat) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 8 * 3), idx = [];
    for (let r = 0; r < 4; r++) for (let i = 0; i < n - 1; i++) { const a = r * n * 2 + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    const m = new THREE.Mesh(g, mat); rig.add(m); m.userData.n = n; return m;
  }
  function setWall(m, xs, hs, sign, th) {
    const n = m.userData.n, pos = m.geometry.attributes.position.array;
    const put = (r, i, k, x, y, z) => { const o = ((r * n + i) * 2 + k) * 3; pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; };
    for (let i = 0; i < n; i++) {
      const x = xs[i], yi = sign * hs[i], yo = sign * (hs[i] + th);
      // winding so that faces point out of the metal: inner face toward the gas
      const s = sign > 0;
      put(0, i, s ? 0 : 1, x, yi, DEP); put(0, i, s ? 1 : 0, x, yi, -DEP);
      put(1, i, s ? 1 : 0, x, yo, DEP); put(1, i, s ? 0 : 1, x, yo, -DEP);
      put(2, i, s ? 1 : 0, x, yi, DEP); put(2, i, s ? 0 : 1, x, yo, DEP);
      put(3, i, s ? 0 : 1, x, yi, -DEP); put(3, i, s ? 1 : 0, x, yo, -DEP);
    }
    m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
  }
  function panel(n, mat, z, order) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 2 * 3), idx = [];
    for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    const m = new THREE.Mesh(g, mat); m.renderOrder = order; m.userData = { n, z }; rig.add(m); return m;
  }
  function setPanel(m, xs, lo, hi) {
    const pos = m.geometry.attributes.position.array, z = m.userData.z;
    for (let i = 0; i < m.userData.n; i++) { pos[i * 6] = xs[i]; pos[i * 6 + 1] = lo[i]; pos[i * 6 + 2] = z; pos[i * 6 + 3] = xs[i]; pos[i * 6 + 4] = hi[i]; pos[i * 6 + 5] = z; }
    m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
  }
  function edgeLine(n) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const l = new THREE.Line(g, M.edge); rig.add(l); return l;
  }
  function setLine(l, xs, ys, z) {
    const a = l.geometry.attributes.position.array; for (let i = 0; i < xs.length; i++) { a[i * 3] = xs[i]; a[i * 3 + 1] = ys[i]; a[i * 3 + 2] = z; }
    l.geometry.attributes.position.needsUpdate = true; l.geometry.computeBoundingSphere();
  }
  function extrudePoly(pts, mat, depth) {
    const sh = new THREE.Shape(pts.map(q => new THREE.Vector2(q[0], q[1])));
    const g = new THREE.ExtrudeGeometry(sh, { depth: depth * 2, bevelEnabled: false, curveSegments: 1 });
    g.translate(0, 0, -depth);
    const m = new THREE.Mesh(g, mat); rig.add(m); return m;
  }

  const floorY = id => id === 'engine' ? -2.75 : id === 'wedge' ? -1.6 : id === 'cascade' ? -2.9 : -1.75;
  let builtFor = '', builtKey = '';
  function rebuildHardware() {
    scene.remove(rig); disposeGroup(rig); rig = new THREE.Group(); scene.add(rig); hw = {};
    const id = sim.sceneId, f = sim.field; if (!f) return;
    floor.position.y = floorY(id);
    heatLight.intensity = 0;
    if (id === 'duct') buildDuct(f);
    else if (id === 'piston') buildPiston(f);
    else if (id === 'plate') buildPlate(f);
    else if (id === 'cascade') buildCascade(f);
    else if (id === 'wedge') buildWedge(f);
    else if (id === 'engine') buildEngine(f);
    builtFor = id; builtKey = shapeKey();
  }
  // things whose geometry depends on parameters (not just on wall heights)
  function shapeKey() {
    const id = sim.sceneId, p = sim.cur, f = sim.field;
    if (id === 'duct') return (f.solids || []).map(s => s.kind).join(',');
    if (id === 'cascade') return p.mode + ':' + (f.row ? [p.stagger, p.solidity, p.thick, p.camber, p.kind].map(v => (+v).toFixed ? (+v).toFixed(3) : v).join(',') : sim.fieldKey) + (S.pal().light ? 'L' : '');
    if (id === 'engine') return 'engine:' + Math.round((p.T04 || 1600) / 50) + (S.pal().light ? 'L' : '') + tier;
    if (id === 'wedge') return (+p.theta).toFixed(3);
    if (id === 'plate') return (+p.dpdx).toFixed(3) + ':' + f.floor.toFixed(3);
    if (id === 'piston') return String(!!p.insulated);
    return id;
  }

  /* duct: two metal walls with a bellmouth, glass sides, stands, heater rods, roughness ribs */
  const NF = 8, NST = S.NST;
  const ductXs = new Float32Array(NF + NST), ductHs = new Float32Array(NF + NST), lo = new Float32Array(NST), hi = new Float32Array(NST), pxs = new Float32Array(NST);
  function buildDuct(f) {
    stands([-2.7, 2.7], sx => -S.wallAt(sx) - 0.08, floorY('duct'));
    hw.top = wallMesh(NF + NST, M.metal); hw.bot = wallMesh(NF + NST, M.metal);
    hw.back = panel(NST, M.glassBack, -DEP, 0); hw.front = panel(NST, M.glassFront, DEP, 6);
    hw.lines = [edgeLine(NST), edgeLine(NST), edgeLine(NST), edgeLine(NST)];
    hw.flange = [box(0.06, 0.16, DEP * 2 + 0.02, M.metalDark, 4.98, 0, 0), box(0.06, 0.16, DEP * 2 + 0.02, M.metalDark, 4.98, 0, 0)];
    const heater = (f.solids || []).find(s => s.kind === 'heater');
    if (heater) {
      hw.rods = [];
      for (let k = 0; k < 9; k++) for (const sg of [1, -1]) {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, DEP * 2, 8), M.heater); m.rotation.x = PI / 2; m.userData = { k, sg }; rig.add(m); hw.rods.push(m);
      }
    }
    const rough = (f.solids || []).find(s => s.kind === 'rough');
    if (rough) {
      const cnt = Math.ceil(9.8 / 0.22) * 2;
      hw.ribs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 1, DEP * 2), M.metalDark, cnt); rig.add(hw.ribs);
    }
    hw.sig = -1;
  }
  function updateDuct(f) {
    const Wt = sim.walls; let sig = Wt.morph * 7.1; for (let i = 0; i < NST; i += 5) sig += Wt.top[i] * (i + 1);
    if (sig !== hw.sig) {
      hw.sig = sig;
      const h0 = S.wallAt(-5);
      for (let i = 0; i < NF; i++) { const t = 1 - i / NF, x = -5 - 0.42 * t; ductXs[i] = x; ductHs[i] = h0 + 0.34 * t * t; }
      for (let i = 0; i < NST; i++) { const x = -5 + 10 * i / (NST - 1); ductXs[NF + i] = x; ductHs[NF + i] = Wt.top[i]; pxs[i] = x; hi[i] = Wt.top[i]; lo[i] = -Wt.top[i]; }
      setWall(hw.top, ductXs, ductHs, 1, 0.07); setWall(hw.bot, ductXs, ductHs, -1, 0.07);
      setPanel(hw.back, pxs, lo, hi); setPanel(hw.front, pxs, lo, hi);
      setLine(hw.lines[0], pxs, hi, DEP); setLine(hw.lines[1], pxs, lo, DEP); setLine(hw.lines[2], pxs, hi, -DEP); setLine(hw.lines[3], pxs, lo, -DEP);
      const he = S.wallAt(5);
      hw.flange[0].position.y = he + 0.08; hw.flange[1].position.y = -he - 0.08;
      if (hw.ribs) {
        const amount = ((f.solids || []).find(s => s.kind === 'rough') || { amount: 0.5 }).amount, hh = 0.03 + 0.06 * amount, m4 = new THREE.Matrix4();
        let k = 0;
        for (let x = -4.8; x < 5; x += 0.22) for (const sg of [1, -1]) { const y = sg * (S.wallAt(x) - hh / 2); m4.makeScale(1, hh, 1).setPosition(x, y, 0); if (k < hw.ribs.count) hw.ribs.setMatrixAt(k++, m4); }
        hw.ribs.count = k; hw.ribs.instanceMatrix.needsUpdate = true;
      }
    }
    if (hw.rods) {
      const s = (f.solids || []).find(q => q.kind === 'heater');
      if (s) {
        const T = lerp(600, Math.max(900, s.T), s.glow), k = (T - LUT_T0) / LUT_DT | 0, j = clamp(k, 0, LUT_N - 1) * 3;
        M.heater.emissive.setRGB(LUT[j], LUT[j + 1], LUT[j + 2]); M.heater.emissiveIntensity = 0.4 + 3.2 * s.glow;
        hw.rods.forEach(m => { const x = lerp(s.x0, s.x1, (m.userData.k + 0.5) / 9); m.position.set(x, m.userData.sg * (S.wallAt(x) - 0.1), 0); });
        heatLight.color.setRGB(LUT[j], LUT[j + 1], LUT[j + 2]); heatLight.intensity = 4 * s.glow; heatLight.position.set((s.x0 + s.x1) / 2, 0, 0.3);
      }
    }
  }

  /* piston: a glass barrel between metal plates, an end cap, the piston on its rod */
  function buildPiston(f) {
    const th = 0.08;
    stands([-3.5, 3.5], () => -1 - th - 0.02, floorY('piston'));
    box(8.2, th, DEP * 2, M.metal, 0, 1 + th / 2, 0); box(8.2, th, DEP * 2, M.metal, 0, -1 - th / 2, 0);
    box(0.12, 2 + 2 * th, DEP * 2 + 0.04, M.metalDark, -4.06, 0, 0);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(8.1, 2), M.glassBack); back.position.set(0, 0, -DEP); back.renderOrder = 0; rig.add(back);
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(8.1, 2), M.glassFront); fr.position.set(0, 0, DEP); fr.renderOrder = 6; rig.add(fr);
    if (sim.cur.insulated) { box(8.2, 0.22, DEP * 2 + 0.1, M.lagging, 0, 1 + th + 0.11, 0); box(8.2, 0.22, DEP * 2 + 0.1, M.lagging, 0, -1 - th - 0.11, 0); }
    hw.piston = box(0.22, 1.98, DEP * 2 - 0.02, M.metalBright, 0, 0, 0);
    hw.rod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 16), M.metal); hw.rod.rotation.z = PI / 2; rig.add(hw.rod);
    hw.handle = box(0.14, 0.76, 0.5, M.metalDark, 6.27, 0, 0);
  }
  function updatePiston(f) {
    const xp = f.xMax;
    hw.piston.position.x = xp + 0.11;
    const r0 = xp + 0.22, r1 = 6.2; hw.rod.scale.y = Math.max(0.01, r1 - r0); hw.rod.position.x = (r0 + r1) / 2;
  }

  /* plate: the polished plate as the floor of a glass tunnel, the roof that can tilt */
  function buildPlate(f) {
    const fl = f.floor;
    stands([-3.5, 3.5], () => fl - 0.12, floorY('plate'));
    box(10, 0.1, DEP * 2, M.metalDark, 0, fl - 0.05, 0);
    box(f.X1 - f.X0, 0.025, DEP * 2, M.metalBright, (f.X0 + f.X1) / 2, fl + 0.0125, 0);
    const n = 48, xs = new Float32Array(n), hs = new Float32Array(n), lw = new Float32Array(n);
    for (let i = 0; i < n; i++) { xs[i] = -5 + 10 * i / (n - 1); hs[i] = f.wallTop(xs[i]); lw[i] = fl; }
    const roof = wallMesh(n, M.metal); setWall(roof, xs, hs, 1, 0.06);
    const bk = panel(n, M.glassBack, -DEP, 0); setPanel(bk, xs, lw, hs);
    const fr = panel(n, M.glassFront, DEP, 6); setPanel(fr, xs, lw, hs);
    const l1 = edgeLine(n), l2 = edgeLine(n); setLine(l1, xs, hs, DEP); setLine(l2, xs, hs, -DEP);
    // the boundary layer as a tinted slab with crisp edges on both glass faces
    const N = 97, sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6 * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const si = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; si.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); const b = N * 2 + i * 2; si.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); const c = N * 4 + i * 2; si.push(c, c + 1, c + 2, c + 1, c + 3, c + 2); }
    sg.setIndex(si);
    hw.slab = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0x3f9cff, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: S.pal().light ? THREE.NormalBlending : THREE.AdditiveBlending }));
    hw.slab.renderOrder = 2; rig.add(hw.slab);
    hw.slabEdge = [0, 1].map(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.95 })); l.renderOrder = 7; rig.add(l); return l; });
    hw.slabKey = '';
  }
  function updatePlate(f) {
    if (!hw.slab || hw.slabKey === sim.fieldKey) return;
    hw.slabKey = sim.fieldKey;
    const N = 97, a = hw.slab.geometry.attributes.position.array, fl = f.floor + 0.004;
    for (let i = 0; i < N; i++) {
      const x = lerp(f.X0, f.X1, i / (N - 1)), y = fl + f.deltaAt(x);
      // top surface (z from -DEP to DEP), front face and back face (floor to the edge)
      let o = i * 6; a[o] = x; a[o + 1] = y; a[o + 2] = -DEP; a[o + 3] = x; a[o + 4] = y; a[o + 5] = DEP;
      o = (N * 2 + i * 2) * 3; a[o] = x; a[o + 1] = fl; a[o + 2] = DEP - 0.002; a[o + 3] = x; a[o + 4] = y; a[o + 5] = DEP - 0.002;
      o = (N * 4 + i * 2) * 3; a[o] = x; a[o + 1] = fl; a[o + 2] = -DEP + 0.002; a[o + 3] = x; a[o + 4] = y; a[o + 5] = -DEP + 0.002;
      hw.slabEdge.forEach((l, k) => { const e = l.geometry.attributes.position.array; e[i * 3] = x; e[i * 3 + 1] = y; e[i * 3 + 2] = k ? -DEP + 0.003 : DEP - 0.003; });
    }
    hw.slab.geometry.attributes.position.needsUpdate = true; hw.slab.geometry.computeBoundingSphere();
    hw.slabEdge.forEach(l => { l.geometry.attributes.position.needsUpdate = true; l.geometry.computeBoundingSphere(); });
  }

  /* cascade: an extruded aerofoil, or a row of them that can move */
  function bladePoly(s) {
    const n = 28, pts = [];
    for (let i = 0; i <= n; i++) { const x = lerp(s.x0, s.x1, i / n), c = s.camberY(x), t = s.thick * Math.sin(PI * Math.pow(i / n, 0.8)) * 0.5; pts.push([x, c + t]); }
    for (let i = n - 1; i >= 1; i--) { const x = lerp(s.x0, s.x1, i / n), c = s.camberY(x), t = s.thick * Math.sin(PI * Math.pow(i / n, 0.8)) * 0.5; pts.push([x, c - t]); }
    return pts;
  }
  function buildCascade(f) {
    if (!f.row) { buildFoil(f); return; }
    const s = f.solids[0]; hw.s = s;
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(bladePoly(s).map(q => new THREE.Vector2(q[0], q[1]))), { depth: DEP * 2, bevelEnabled: false, curveSegments: 1 });
    g.translate(0, 0, -DEP);
    hw.blades = s.blades.map(y0 => { const m = new THREE.Mesh(g, f.stalled ? M.metalDark : M.metalBright); m.userData.y0 = y0; rig.add(m); return m; });
  }
  // one wing: side walls and caps coloured by the pressure coefficient (suction orange, pressure blue)
  const foilMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.42, envMapIntensity: 0.6 });
  const smokeMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uPeriod: { value: 1.1 }, uInk: { value: new THREE.Vector3(0.9, 0.88, 0.84) }, uA: { value: 1 } },
    vertexShader: 'attribute float aT; attribute float aE; varying float vT; varying float vE; void main(){ vT = aT; vE = aE; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying float vT; varying float vE; uniform float uTime; uniform float uPeriod; uniform vec3 uInk; uniform float uA;
      void main(){
        float ph = fract((vT - uTime) / uPeriod), d = min(ph, 1.0 - ph);
        float mk = 1.0 - smoothstep(0.0, 0.07, d);
        float a = (0.2 + 0.8 * mk) * exp(-vE * vE * 2.5) * uA;
        gl_FragColor = vec4(uInk, a);
        #include <colorspace_fragment>
      }`
  });
  const liftMat = new THREE.MeshStandardMaterial({ color: 0xff4f00, emissive: 0xff4f00, emissiveIntensity: 0.55, metalness: 0.1, roughness: 0.4 });
  function buildFoil(f) {
    const ol = f.outline, n = ol.length, colOn = sim.cur.overlay !== 'none', pos = [], col = [], idx = [];
    const cOf = cp => { const c = colOn && S.cpColour ? S.cpColour(cp) : [150, 156, 164]; return [lin(c[0]), lin(c[1]), lin(c[2])]; };
    for (let i = 0; i < n; i++) { const q = ol[i], c = cOf(q[2]); pos.push(q[0], q[1], DEP, q[0], q[1], -DEP); col.push(...c, ...c); const a = i * 2, b = ((i + 1) % n) * 2; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    rig.add(new THREE.Mesh(g, foilMat));
    for (const z of [DEP, -DEP]) {
      const cg = new THREE.ShapeGeometry(new THREE.Shape(ol.map(q => new THREE.Vector2(q[0], q[1]))));
      const p2 = cg.attributes.position, cc = new Float32Array(p2.count * 3);
      for (let i = 0; i < p2.count; i++) { let best = 0, bd = 1e9; for (let j = 0; j < n; j++) { const d = (ol[j][0] - p2.getX(i)) ** 2 + (ol[j][1] - p2.getY(i)) ** 2; if (d < bd) { bd = d; best = j; } } const c = cOf(ol[best][2]); cc[i * 3] = c[0] * 0.8; cc[i * 3 + 1] = c[1] * 0.8; cc[i * 3 + 2] = c[2] * 0.8; }
      cg.setAttribute('color', new THREE.BufferAttribute(cc, 3)); if (z < 0) cg.scale(1, 1, -1);
      const m = new THREE.Mesh(cg, foilMat); m.position.z = z; rig.add(m);
    }
    // smoke lines on the near face of the air, with pulses released together upstream
    const L = f.streamlines ? f.streamlines() : [], sp = [], st = [], se = [], si = [], w = 0.016;
    L.forEach(pts => {
      const base = sp.length / 3;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m * w, ny = dx / m * w;
        sp.push(pts[i][0] + nx, pts[i][1] + ny, DEP + 0.03, pts[i][0] - nx, pts[i][1] - ny, DEP + 0.03); st.push(pts[i][2], pts[i][2]); se.push(1, -1);
        if (i) { const o = base + (i - 1) * 2; si.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
      }
    });
    if (sp.length) {
      const sg2 = new THREE.BufferGeometry(); sg2.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg2.setAttribute('aT', new THREE.Float32BufferAttribute(st, 1)); sg2.setAttribute('aE', new THREE.Float32BufferAttribute(se, 1)); sg2.setIndex(si);
      const sm = new THREE.Mesh(sg2, smokeMat); sm.renderOrder = 5; sm.frustumCulled = false; rig.add(sm);
    }
    // the lift arrow, on the near face so the wing never hides it
    hw.lift = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 12), liftMat); shaft.position.y = 0.5;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 16), liftMat);
    hw.lift.add(shaft, head); hw.lift.userData = { shaft, head }; rig.add(hw.lift);
  }
  function updateCascade(f) {
    if (!f.row && hw.lift && f.lift) {
      const L = f.lift, len = Math.max(0.05, L.len - 0.2);
      hw.lift.position.set(L.x, L.y, DEP + 0.06); hw.lift.userData.shaft.scale.y = len; hw.lift.userData.shaft.position.y = len / 2; hw.lift.userData.head.position.y = len + 0.1;
      smokeMat.uniforms.uTime.value = sim.time * 0.5;
      const ink = S.pal().ink; smokeMat.uniforms.uInk.value.set(lin(ink[0]), lin(ink[1]), lin(ink[2])); smokeMat.uniforms.uA.value = S.pal().light ? 1.1 : 0.85;
    }
    if (f.row && hw.blades) {
      const s = f.solids[0], off = f.moving ? ((sim.time * f.U * f.timeScale) % s.pitch) : 0;
      hw.blades.forEach(m => { const yy = m.userData.y0 + off; m.position.y = yy; m.visible = yy > -3.4 && yy < 3.4; });
    }
  }

  /* wedge: a supersonic floor with a ramp you can turn */
  function buildWedge(f) {
    const fl = f.floorY, xc = f.corner[0];
    extrudePoly([[-6, fl], [xc, fl], [6, f.wallBot(6)], [6, fl - 0.6], [-6, fl - 0.6]], M.metal, DEP);
    const l = edgeLine(3); setLine(l, [-6, xc, 6], [fl, fl, f.wallBot(6)], DEP + 0.002);
  }

  /* engine: the profile table revolved into a half cut-away (the near half removed), with real blade rows that spin through
     the cut, a hollow rotor (drum, discs, two shafts), a burning combustor, cut faces lit and warmed by the gas temperature,
     and, for t13, the exergy ribbon as solid bands above it. */
  const focusU = { uZ0: { value: -99 }, uZ1: { value: 99 }, uDim: { value: 1 } };
  function focusable(mat) {
    // everything outside the focused zone dims (by axial position, so long shells dim in part)
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, focusU);
      sh.vertexShader = 'varying float vWX;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 twx = vec4(transformed, 1.0);\n #ifdef USE_INSTANCING\n twx = instanceMatrix * twx;\n #endif\n vWX = (modelMatrix * twx).x;');
      sh.fragmentShader = 'varying float vWX; uniform float uZ0; uniform float uZ1; uniform float uDim;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n float inZ = smoothstep(uZ0 - 0.08, uZ0 + 0.08, vWX) * (1.0 - smoothstep(uZ1 - 0.08, uZ1 + 0.08, vWX));\n gl_FragColor.rgb *= mix(uDim, 1.0, inZ);');
    };
    mat.customProgramCacheKey = () => 'focus';
    return mat;
  }
  const clipZ = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.002)];
  const EM = {
    paint: focusable(new THREE.MeshStandardMaterial({ color: 0xbdbab3, metalness: 0.05, roughness: 0.55, envMapIntensity: 0.4, side: THREE.DoubleSide })),
    acoustic: focusable(new THREE.MeshStandardMaterial({ color: 0x3b4048, metalness: 0.3, roughness: 0.75, envMapIntensity: 0.3, side: THREE.DoubleSide })),
    ti: focusable(new THREE.MeshStandardMaterial({ color: 0x8f969e, metalness: 0.7, roughness: 0.4, envMapIntensity: 0.45, side: THREE.DoubleSide })),
    steel: focusable(new THREE.MeshStandardMaterial({ color: 0x7c838b, metalness: 0.85, roughness: 0.42, envMapIntensity: 0.6, side: THREE.DoubleSide })),
    dark: focusable(new THREE.MeshStandardMaterial({ color: 0x4a5059, metalness: 0.8, roughness: 0.48, envMapIntensity: 0.5, side: THREE.DoubleSide })),
    nickel: focusable(new THREE.MeshStandardMaterial({ color: 0x857a72, metalness: 0.82, roughness: 0.46, envMapIntensity: 0.55, emissive: 0xff5a1f, emissiveIntensity: 0.05, side: THREE.DoubleSide })),
    cut: focusable(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.18, roughness: 0.62, envMapIntensity: 0.4, side: THREE.DoubleSide })),
    fan: focusable(new THREE.MeshStandardMaterial({ color: 0xb9bfc7, metalness: 0.6, roughness: 0.32, envMapIntensity: 0.8, side: THREE.DoubleSide, clippingPlanes: clipZ })),
    bladeC: focusable(new THREE.MeshStandardMaterial({ color: 0xa9b0b8, metalness: 0.55, roughness: 0.38, envMapIntensity: 0.7, side: THREE.DoubleSide, clippingPlanes: clipZ })),
    bladeS: focusable(new THREE.MeshStandardMaterial({ color: 0x8a9199, metalness: 0.55, roughness: 0.42, envMapIntensity: 0.6, side: THREE.DoubleSide, clippingPlanes: clipZ })),
    bladeH: focusable(new THREE.MeshStandardMaterial({ color: 0x8a7a6e, metalness: 0.8, roughness: 0.45, envMapIntensity: 0.55, emissive: 0xff4f00, emissiveIntensity: 0.22, side: THREE.DoubleSide, clippingPlanes: clipZ })),
    bladeL: focusable(new THREE.MeshStandardMaterial({ color: 0x7d746d, metalness: 0.8, roughness: 0.46, envMapIntensity: 0.55, emissive: 0xff4f00, emissiveIntensity: 0.07, side: THREE.DoubleSide, clippingPlanes: clipZ })),
    liner: focusable(new THREE.MeshStandardMaterial({ color: 0x5a4436, metalness: 0.5, roughness: 0.6, emissive: 0xff6a1f, emissiveIntensity: 0.9, side: THREE.DoubleSide })),
    flame: new THREE.MeshBasicMaterial({ color: 0xff7a2e, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }),
    gas: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }),
    edge: new THREE.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.38 }),
    rib: {}
  };
  const RC = S.RIB_COL || { main: [255, 154, 60], d: [232, 67, 42], t: [125, 135, 148], u: [255, 217, 160] };
  ['main', 'd', 't', 'u'].forEach(k => { const c = RC[k]; EM.rib[k] = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(lin(c[0]), lin(c[1]), lin(c[2])), emissive: new THREE.Color().setRGB(lin(c[0]), lin(c[1]), lin(c[2])), emissiveIntensity: k === 't' ? 0.06 : 0.17, metalness: 0.1, roughness: 0.5 }); });
  function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  // resample a polyline so long straight runs still carry enough vertices for smooth colour along x
  function dense(pts, step) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length]; out.push(a);
      if (i === pts.length - 1) break;
      const n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / step);
      for (let k = 1; k < n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
    }
    return out;
  }
  function latheHalf(pts, mat, segs, order) {
    const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(Math.max(0.0005, q[1]), q[0])), segs || 72, PI / 2, PI);
    g.rotateZ(-PI / 2);
    const m = new THREE.Mesh(g, mat); if (order !== undefined) m.renderOrder = order; rig.add(m); return m;
  }
  // a part: revolved solid from a closed section, its two cut faces coloured by the local gas temperature, and outlines
  function part(loop, mat, tone, f, heat, noLathe) {
    const pts = dense(loop, 0.08), hk = heat === undefined ? 1 : heat;
    if (!noLathe) latheHalf(pts.concat([pts[0]]), mat);
    for (const sg of [1, -1]) {
      const shp = new THREE.Shape(pts.map(q => new THREE.Vector2(q[0], sg * q[1])));
      const g = new THREE.ShapeGeometry(shp);
      const pos = g.attributes.position, col = new Float32Array(pos.count * 3), rgb = [0, 0, 0];
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), T = f.coreT(clamp(x, -5, 4.5)), k = clamp((T - 330) / 1300, 0, 1);
        S.pal().streakRGB(T, rgb);
        for (let j = 0; j < 3; j++) col[i * 3 + j] = lin(lerp(tone[j], rgb[j], hk * (0.1 + 0.5 * k)));
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const m = new THREE.Mesh(g, EM.cut); m.position.z = 0.001; rig.add(m);
      const lg = new THREE.BufferGeometry().setFromPoints(pts.map(q => new THREE.Vector3(q[0], sg * q[1], 0.004)));
      rig.add(new THREE.LineLoop(lg, EM.edge));
    }
  }
  /* one unit blade: hub at y = 0, tip at y = 1, chord along x (-0.5..0.5), thickness and camber along z, stagger twisting
     with span. Instances scale it to each row and turn it round the axis. */
  function bladeGeo(o) {
    const nc = o.nc || 8, ns = o.ns || 5, pos = [], idx = [];
    for (let side = 0; side < 2; side++) for (let j = 0; j <= ns; j++) {
      const s = j / ns, st = (o.st0 + (o.st1 - o.st0) * s) * DEG, cw = lerp(1, o.tipChord || 1, s), sweep = (o.sweep || 0) * s * s;
      for (let i = 0; i <= nc; i++) {
        const t = i / nc, xc = t - 0.5, th = o.thick * 4 * t * (1 - t) * (1 - 0.5 * s) * (side ? -1 : 1) * 0.5, zc = o.camber * 4 * t * (1 - t) + th;
        const X0 = xc * cw, Z0 = zc * cw;
        pos.push(X0 * Math.cos(st) - Z0 * Math.sin(st) + sweep, s, X0 * Math.sin(st) + Z0 * Math.cos(st));
      }
    }
    const row = nc + 1, sideOff = (ns + 1) * row;
    for (let side = 0; side < 2; side++) for (let j = 0; j < ns; j++) for (let i = 0; i < nc; i++) {
      const a = side * sideOff + j * row + i, b = a + 1, c = a + row, d = c + 1;
      if (side) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const spin = { LP: null, HP: null, w: { LP: 2.2, HP: 4.1 } };
  function buildEngine(f) {
    const PR = f.PROFILE, R = f.radiusAt, low = tier === 'low';
    const loop = (a, b) => a.concat(b.slice().reverse());
    const tPaint = [222, 218, 210], tMetal = [143, 150, 158], tDark = [96, 102, 110];
    // shells
    // nacelle: painted cowl outside, dark acoustic lining inside, a bright lip
    latheHalf(dense(PR.cowlOut, 0.08), EM.paint); latheHalf(dense(PR.fanCaseIn, 0.08), EM.acoustic);
    part(loop(PR.fanCaseIn, PR.cowlOut), EM.paint, tPaint, f, 0, true);
    part(PR.lip, EM.ti, [205, 210, 216], f, 0);
    latheHalf(dense(PR.coreCowlOut, 0.08), EM.paint); latheHalf(dense(PR.coreOuter, 0.08), EM.steel);
    part(loop(PR.coreCowlOut, PR.coreOuter), EM.steel, [170, 174, 180], f, 0.45, true);
    const drum = []; for (let i = 0; i <= 50; i++) { const x = lerp(-3.25, 2.7, i / 50); drum.push([x, f.coreBounds(x)[0]]); }
    part(drum.concat(drum.map(q => [q[0], Math.max(0.06, q[1] - 0.07)]).reverse()), EM.steel, tMetal, f);
    part([[-4.45, 0.0005]].concat(PR.spinner, PR.fanHub, [[-3.25, 0.58], [-3.9, 0.45], [-4.2, 0.22], [-4.33, 0.0005]]), EM.dark, tDark, f, 0);
    part(PR.plug.concat([[4.3, 0.0005], [3.75, 0.24], [3.3, 0.44], [2.95, 0.52], [2.7, 0.52]]), EM.nickel, tMetal, f);
    part([[-3.6, 0.13], [2.9, 0.13], [2.9, 0.09], [-3.6, 0.09]], EM.dark, tDark, f);
    part([[-2.3, 0.23], [1.4, 0.23], [1.4, 0.19], [-2.3, 0.19]], EM.steel, tMetal, f);
    // discs under the rotor rows
    const rows = []; let last = null, k = 0;
    f.ROWS.forEach(r => { if (r.zone !== last) { k = 0; last = r.zone; } rows.push(Object.assign({ rotor: r.zone === 'fan' ? true : (r.zone === 'hpt' || r.zone === 'lpt') ? k % 2 === 1 : k % 2 === 0 }, r)); k++; });
    rows.filter(r => r.rotor && r.zone !== 'fan').forEach(r => {
      const rim = f.coreBounds(r.x)[0] - 0.05, bore = r.zone === 'compressor' && r.x > -2.2 ? 0.28 : r.zone === 'hpt' ? 0.3 : 0.19, w = r.w * 0.8;
      part([[r.x - 0.025, rim], [r.x + 0.025, rim], [r.x + 0.02, bore + 0.09], [r.x + w / 2, bore + 0.05], [r.x + w / 2, bore], [r.x - w / 2, bore], [r.x - w / 2, bore + 0.05], [r.x - 0.02, bore + 0.09]], r.zone === 'compressor' ? EM.steel : EM.nickel, tMetal, f);
    });
    // each blade row cut by the section plane: its meridional outline, so the rows read even where the spinning blades are edge-on
    const silPos = [], silCol = [], rgbS = [0, 0, 0];
    const silhouette = (pts, c) => { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(q[0], q[1])))); const pa = g.attributes.position; for (let i = 0; i < (g.index ? g.index.count : pa.count); i++) { const vi = g.index ? g.index.getX(i) : i; silPos.push(pa.getX(vi), pa.getY(vi), 0.0015); silCol.push(c[0], c[1], c[2]); } g.dispose(); };
    rows.forEach(r => {
      const isFan = r.zone === 'fan', hot = r.zone === 'hpt' || r.zone === 'lpt';
      S.pal().streakRGB(f.coreT(r.x), rgbS);
      const base = isFan ? [214, 218, 223] : hot ? [0, 1, 2].map(j => lerp(150, rgbS[j], r.zone === 'hpt' ? 0.45 : 0.25)) : r.rotor ? [205, 210, 216] : [160, 167, 175];
      const c = base.map(lin);
      for (const sg of [1, -1]) {
        const lo = isFan ? R(PR.fanHub, r.x) + 0.02 : f.coreBounds(r.x)[0] + 0.01, hi = isFan ? R(PR.fanCaseIn, r.x) - 0.025 : f.coreBounds(r.x)[1] - 0.012, w = r.w, sweep = isFan ? 0.1 : 0.02, pts = [];
        for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([r.x - w / 2 + sweep * t * t, sg * lerp(lo, hi, t)]); }
        for (let i = 10; i >= 0; i--) { const t = i / 10; pts.push([r.x + w / 2 - (isFan ? 0.06 : 0.015) * t, sg * lerp(lo, hi, t)]); }
        silhouette(pts, c);
      }
    });
    for (const sg of [1, -1]) { const x = -2.62, b = f.bypassBounds(x); silhouette([[x - 0.09, sg * b[0]], [x + 0.09, sg * b[0]], [x + 0.06, sg * b[1]], [x - 0.07, sg * b[1]]], [160, 167, 175].map(lin)); }
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(silPos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(silCol, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(silPos.length).map((v, i) => i % 3 === 2 ? 1 : 0), 3)); const m = new THREE.Mesh(g, EM.cut); rig.add(m); }
    // combustor: liner walls glowing, a flame volume between them
    [PR.linerOuter, PR.linerInner].forEach(line => latheHalf(dense(line, 0.05), EM.liner, 48));
    const flameLoop = dense(PR.linerOuter.concat(PR.linerInner.slice().reverse()), 0.05);
    latheHalf(flameLoop.concat([flameLoop[0]]), EM.flame, 48, 3);
    for (const sg of [1, -1]) { const g = new THREE.ShapeGeometry(new THREE.Shape(flameLoop.map(q => new THREE.Vector2(q[0], sg * q[1])))); const m = new THREE.Mesh(g, EM.flame); m.position.z = 0.003; m.renderOrder = 3; rig.add(m); }
    // gas in the cut plane: core by temperature, bypass a cool wash (sits just behind the air)
    const gasStrip = (lo, hi, x0, x1, colFn, z) => {
      const n = 120, pos = [], col = [], idx = [], rgb = [0, 0, 0];
      for (const sg of [1, -1]) {
        const base = pos.length / 3;
        for (let i = 0; i <= n; i++) {
          const x = lerp(x0, x1, i / n); colFn(x, rgb);
          pos.push(x, sg * lo(x), z, x, sg * hi(x), z);
          for (let r = 0; r < 2; r++) col.push(rgb[0], rgb[1], rgb[2]);
          if (i) { const a = base + (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
      const m = new THREE.Mesh(g, EM.gas); m.renderOrder = 2; rig.add(m); return m;
    };
    // night: an additive glow (colour x alpha); daylight: a multiply wash (1 - a(1 - colour)), like tinted glass in a lit cell
    const dayL = S.pal().light;
    gasStrip(x => f.coreBounds(x)[0], x => f.coreBounds(x)[1], -4.4, 4.5, (x, out) => { S.pal().streakRGB(f.coreT(x), out); const fade = clamp((4.5 - x) / 1.1, 0, 1), a = 0.2 * fade * fade * (0.55 + 0.45 * clamp((f.coreT(x) - 288) / 900, 0, 1)); for (let j = 0; j < 3; j++) out[j] = dayL ? 1 - a * 1.9 * (1 - lin(out[j])) : lin(out[j]) * a; }, -0.36);
    gasStrip(x => f.bypassBounds(x)[0], x => f.bypassBounds(x)[1], -4.4, 0.6, (x, out) => { if (dayL) { out[0] = 0.86; out[1] = 0.89; out[2] = 0.97; } else { out[0] = 0.012; out[1] = 0.05; out[2] = 0.14; } }, -0.36);
    // blade rows, instanced; rotors on two spinning spools, stators fixed
    spin.LP = new THREE.Group(); spin.HP = new THREE.Group(); const fixed = new THREE.Group(); rig.add(spin.LP, spin.HP, fixed);
    const geos = {
      fan: bladeGeo({ st0: 22, st1: 62, camber: 0.09, thick: 0.05, tipChord: 1.25, sweep: 0.12, nc: 10, ns: 8 }),
      comp: bladeGeo({ st0: 32, st1: 52, camber: 0.08, thick: 0.09, tipChord: 0.9 }),
      turb: bladeGeo({ st0: 18, st1: 30, camber: 0.22, thick: 0.16, tipChord: 1 })
    };
    const M4 = new THREE.Matrix4(), Rx = new THREE.Matrix4(), T4 = new THREE.Matrix4(), S4 = new THREE.Matrix4();
    const addRow = (geo, mat, list, group) => {
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((o, i) => { Rx.makeRotationX(o.phi); T4.makeTranslation(o.x, o.r0, 0); S4.makeScale(o.c, o.r1 - o.r0, o.c * o.flip); M4.copy(Rx).multiply(T4).multiply(S4); im.setMatrixAt(i, M4); });
      im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; group.add(im); return im;
    };
    const fanList = [], byMat = {};
    const nFan = low ? 14 : 20;
    for (let i = 0; i < nFan; i++) fanList.push({ phi: 2 * PI * i / nFan, x: -3.55, r0: R(PR.fanHub, -3.55), r1: R(PR.fanCaseIn, -3.55) - 0.025, c: 0.3, flip: 1 });
    addRow(geos.fan, EM.fan, fanList, spin.LP);
    rows.filter(r => r.zone !== 'fan').forEach(r => {
      const cb = f.coreBounds(r.x), hot = r.zone === 'hpt' || r.zone === 'lpt';
      const n = Math.round((hot ? (r.zone === 'hpt' ? 40 : 48) : 36) * (low ? 0.5 : 1)), group = r.rotor ? (r.zone === 'hpt' || (r.zone === 'compressor' && r.x > -2.2) ? spin.HP : spin.LP) : fixed;
      const mat = r.zone === 'hpt' ? EM.bladeH : r.zone === 'lpt' ? EM.bladeL : r.rotor ? EM.bladeC : EM.bladeS;
      const key = (hot ? 'turb' : 'comp') + '|' + (group === fixed ? 'S' : group === spin.HP ? 'H' : 'L') + '|' + mat.uuid;
      (byMat[key] = byMat[key] || { geo: hot ? geos.turb : geos.comp, mat, group, list: [] }).list;
      for (let i = 0; i < n; i++) byMat[key].list.push({ phi: 2 * PI * (i + (r.rotor ? 0 : 0.5)) / n, x: r.x, r0: cb[0] + 0.005, r1: cb[1] - 0.008, c: r.w * 0.95, flip: r.rotor ? 1 : -1 });
    });
    Object.keys(byMat).forEach(k2 => { const b = byMat[k2]; addRow(b.geo, b.mat, b.list, b.group); });
    // fan outlet guide vanes across the bypass
    const ogv = []; const nO = low ? 16 : 28;
    for (let i = 0; i < nO; i++) { const b = f.bypassBounds(-2.62); ogv.push({ phi: 2 * PI * (i + 0.5) / nO, x: -2.62, r0: b[0], r1: b[1], c: 0.2, flip: -1 }); }
    addRow(geos.comp, EM.bladeS, ogv, fixed);
    hw.rows = true;
    hw.ribKey = null;
  }
  function buildRibbon(f) {
    if (hw.rib) { hw.rib.forEach(m => { rig.remove(m); m.geometry.dispose(); }); }
    hw.rib = [];
    const rb = f.ribbon; if (!rb) return;
    const solid = (poly, mat, d) => {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(poly.map(q => new THREE.Vector2(q[0], q[1]))), { depth: d * 2, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 1, curveSegments: 1 });
      g.translate(0, 0, -d); const m = new THREE.Mesh(g, mat); rig.add(m); hw.rib.push(m);
    };
    solid(rb.main, EM.rib.main, 0.12);
    rb.strands.forEach(s => {
      solid(s.poly, EM.rib[s.kind], 0.1);
      if (s.arrow) { const t = s.tip, w = s.w; solid([[t[0] - 0.02, t[1] + w * 0.9], [t[0] + 0.24, t[1]], [t[0] - 0.02, t[1] - w * 0.9]], EM.rib.u, 0.1); }
    });
  }
  function updateEngine(f, dt) {
    const focus = f.focus || 'all', z = f.ZONES[focus];
    focusU.uZ0.value = z ? z[0] : -99; focusU.uZ1.value = z ? z[1] : 99; focusU.uDim.value = z ? 0.34 : 1;
    const key = f.ribbon ? JSON.stringify(f.bars.map(b => b.pct.toFixed(2))) : '';
    if (key !== hw.ribKey) { hw.ribKey = key; buildRibbon(f); }
    if (spin.LP && !view.rm && !view.userPaused) { spin.LP.rotation.x += spin.w.LP * dt; spin.HP.rotation.x += spin.w.HP * dt; }
  }

  /* ---------------------------------------------------------------- camera: poses, a slow breathing drift, and the user's orbit */
  const cam = { az: 0, el: 0, dist: 20, t: [0, 0, 0], ox: 0, oy: 0, fov: 28 };
  let from = null, tw0 = 0, tweening = false, lastPose = null, lastScene = null;
  const user = { az: 0, el: 0, zoom: 1, taz: 0, tel: 0, tzoom: 1 };
  let vw = 1, vh = 1, rect = { x: 0, y: 0, w: 1, h: 1 };
  function goal() {
    const g = S.poseCamera(sim.pose, rect, vw, vh, TF.layout(), null, S.sceneFrame(sim.pose));
    return { az: g.az, el: g.el, dist: g.dist, t: g.target, ox: g.offsetX, oy: g.offsetY, fov: g.fov };
  }
  function applyCamera(now) {
    const g = goal();
    let c = g;
    if (tweening) {
      const k = clamp((now - tw0) / 1100, 0, 1), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      c = { az: lerp(from.az, g.az, e), el: lerp(from.el, g.el, e), dist: Math.exp(lerp(Math.log(from.dist), Math.log(g.dist), e)), t: [0, 1, 2].map(i => lerp(from.t[i], g.t[i], e)), ox: lerp(from.ox, g.ox, e), oy: lerp(from.oy, g.oy, e), fov: lerp(from.fov, g.fov, e) };
      if (k >= 1) tweening = false;
    }
    Object.assign(cam, c);
    // the user's orbit eases toward its target (damping 0.08 per frame at 60 fps)
    user.az += (user.taz - user.az) * 0.16; user.el += (user.tel - user.el) * 0.16; user.zoom += (user.tzoom - user.zoom) * 0.16;
    const drift = view.rm || view.userPaused ? 0 : Math.sin(now / 1000 * 2 * PI / 26) * 1.4;
    const az = clamp(cam.az + user.az + drift, -80, 80) * DEG, el = clamp(cam.el + user.el, -5, 50) * DEG, dist = cam.dist / user.zoom;
    camera.fov = cam.fov;
    camera.position.set(cam.t[0] + dist * Math.cos(el) * Math.sin(az), cam.t[1] + dist * Math.sin(el), cam.t[2] + dist * Math.cos(el) * Math.cos(az));
    camera.up.set(0, 1, 0); camera.lookAt(cam.t[0], cam.t[1], cam.t[2]);
    camera.setViewOffset(vw, vh, cam.ox, cam.oy, vw, vh);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    return dist;
  }
  function startTween() { from = { az: cam.az, el: cam.el, dist: cam.dist, t: cam.t.slice(), ox: cam.ox, oy: cam.oy, fov: cam.fov }; tw0 = performance.now(); tweening = true; }
  // orbit by dragging the stage; wheel or pinch to zoom; double-click to reset
  let drag = null;
  canvas.addEventListener('pointerdown', e => { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId, az: user.taz, el: user.tel }; try { canvas.setPointerCapture(e.pointerId); } catch (er) { } });
  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    user.taz = clamp(drag.az - (e.clientX - drag.x) * 0.25, -80 - cam.az, 80 - cam.az);
    user.tel = clamp(drag.el + (e.clientY - drag.y) * 0.2, -5 - cam.el, 50 - cam.el);
    view.wake();
  });
  const endDrag = e => { if (drag && e.pointerId === drag.id) drag = null; };
  canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('wheel', e => { e.preventDefault(); user.tzoom = clamp(user.tzoom * Math.exp(-e.deltaY * 0.0015), 0.8, 1.8); view.wake(); }, { passive: false });
  canvas.addEventListener('dblclick', () => resetView());
  function resetView() { user.taz = 0; user.tel = 0; user.tzoom = 1; view.wake(); }

  /* ---------------------------------------------------------------- post-processing per tier */
  let tier = 'high', composer = null, bloom = null;
  function setupPost() {
    if (composer) { composer.dispose && composer.dispose(); composer = null; bloom = null; }
    const pr = Math.min(W.devicePixelRatio || 1, tier === 'high' ? 2 : tier === 'medium' ? 1.5 : 1);
    renderer.setPixelRatio(pr);
    renderer.setSize(vw, vh, false);
    if (tier === 'low') return;
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(pr); composer.setSize(vw, vh);
    composer.addPass(new RenderPass(scene, camera));
    const bw = tier === 'high' ? vw : vw / 2, bh = tier === 'high' ? vh : vh / 2;
    // a tight bloom on the brightest things only (shock glows, the flame), so there is no soft blocky halo round the rig
    bloom = new UnrealBloomPass(new THREE.Vector2(bw, bh), S.pal().light ? 0.18 : 0.34, 0.18, 0.96);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    // the composer works in half floats and its last pass would quantise to 8 bits with no dither: the dark gradient
    // would band. Add a final triangular-noise dither of one step.
    composer.addPass(new ShaderPass({
      uniforms: { tDiffuse: { value: null } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){ vec4 c = texture2D(tDiffuse, vUv); float n = h(gl_FragCoord.xy) + h(gl_FragCoord.xy + 17.31) - 1.0; gl_FragColor = vec4(c.rgb + n / 255.0, c.a); }`
    }));
  }

  /* ---------------------------------------------------------------- the stand's palette (night by default, daylight if the page asks) */
  function applyPalette() {
    const pl = S.pal();
    backdrop.material.uniforms.uA.value.set(...pl.glow); backdrop.material.uniforms.uB.value.set(...pl.mid); backdrop.material.uniforms.uK.value.set(...pl.base);
    floorMat.uniforms.uInk.value.setRGB(lin(pl.ink[0]), lin(pl.ink[1]), lin(pl.ink[2])); floorMat.uniforms.uA.value = pl.light ? 1.4 : 1;
    streakMat.blending = pl.light ? THREE.NormalBlending : THREE.AdditiveBlending; streakMat.needsUpdate = true;
    // shocks: a pale cream glow at night, a burnt-orange line in daylight (S.pal().shock, the same colour the flat stage uses)
    const sc = pl.shock.split(',').map(Number);
    shockMat.uniforms.uCol.value.set(...(pl.light ? sc.map(lin) : [1.6, 1.41, 1.07])); shockMat.uniforms.uK.value = pl.light ? 3 : 1; shockMat.uniforms.uMax.value = pl.light ? 0.92 : 1e3; shockMat.blending = pl.light ? THREE.NormalBlending : THREE.AdditiveBlending; shockMat.needsUpdate = true;
    EM.acoustic.color.set(pl.light ? 0xa9adb3 : 0x3b4048);
    EM.gas.blending = pl.light ? THREE.MultiplyBlending : THREE.AdditiveBlending; EM.gas.premultipliedAlpha = !!pl.light; EM.gas.opacity = 1; EM.gas.needsUpdate = true;
    EM.edge.color.setRGB(lin(pl.ink[0]), lin(pl.ink[1]), lin(pl.ink[2]));
    // the glass: a dark smoked back pane at night, a pale frosted one in daylight; edges in the stand's ink
    M.glassBack.color.set(pl.light ? 0xf4f6f8 : 0x07090c); M.glassBack.opacity = pl.light ? 0.5 : 0.4;
    M.edge.color.setRGB(lin(pl.ink[0]), lin(pl.ink[1]), lin(pl.ink[2])); M.edge.opacity = pl.light ? 0.28 : 0.32;
    // daylight fills the shadows from the floor
    hemi.groundColor.set(pl.light ? 0x8d939a : 0x101318); hemi.intensity = pl.light ? 0.75 : 0.55;
    streakA = pl.light ? 1.7 : 1;
    const rgb = [0, 0, 0]; for (let i = 0; i < LUT_N; i++) { pl.streakRGB(LUT_T0 + i * LUT_DT, rgb); LUT[i * 3] = toLin(rgb[0]); LUT[i * 3 + 1] = toLin(rgb[1]); LUT[i * 3 + 2] = toLin(rgb[2]); }
    builtKey = '';
  }

  /* ---------------------------------------------------------------- per-frame */
  let streakA = 1;
  function fillParticles(id, fam, f, pxPerUnit) {
    const n = sim.n, rm = view.rm, lenK = rm ? 0.18 * 1.6 : 0.18;
    const dens = Math.min(1, Math.pow(900 / Math.max(1, n), 0.6)), baseA = (rm ? 0.6 : 0.85) * dens * streakA;
    const pa = aPos.array, da = aDir.array, ca = aCol.array;
    const zK = fam === 'box' ? DEP / 0.55 * 0.92 : 1;
    let m = 0;
    for (let i = 0; i < n; i++) {
      const sp = P.sp[i], x = P.x[i], y = P.y[i];
      let len = clamp(sp * lenK, 0.04, 0.9);
      if (fam === 'box') len = clamp(0.05 + sp * 0.05, 0.05, 0.22);
      let a = baseA * Math.min(1, P.age[i] / 0.2 + (rm ? 1 : 0));
      if (fam === 'duct' && x <= 5) { const h = S.wallAt(Math.max(-5, x)), e = Math.abs(y) / h; if (e > 0.85) a *= (1 - e) / 0.15 * 0.7 + 0.3; }
      if (fam === 'duct' && x > 5) a *= clamp(1 - (x - 5) / (f.xEnd - 5), 0, 1);
      if (fam === 'duct' && x < -5.1) a *= clamp(1 + (x + 5.1) * 5, 0, 1);
      if (a <= 0.01) continue;
      const ux = sp > 1e-6 ? P.u[i] / sp : 1, vy = sp > 1e-6 ? P.v[i] / sp : 0;
      let z = P.z[i] * zK;
      if (fam === 'engine') z = -0.04 - ((i * 0.6180339) % 1) * 0.3;
      else if (fam === 'duct' && x > 5) z *= clamp(S.wallAt(5) * 1.2, 0.3, 1);
      const o3 = m * 3, o4 = m * 4;
      pa[o3] = x; pa[o3 + 1] = y; pa[o3 + 2] = z;
      da[o4] = ux; da[o4 + 1] = vy; da[o4 + 2] = 0; da[o4 + 3] = len;
      const j = clamp((P.T[i] - LUT_T0) / LUT_DT | 0, 0, LUT_N - 1) * 3;
      ca[o4] = LUT[j]; ca[o4 + 1] = LUT[j + 1]; ca[o4 + 2] = LUT[j + 2]; ca[o4 + 3] = Math.min(1, a);
      m++;
    }
    quad.instanceCount = m;
    aPos.needsUpdate = true; aDir.needsUpdate = true; aCol.needsUpdate = true;
    [[aPos, 3], [aDir, 4], [aCol, 4]].forEach(([at, w]) => { at.clearUpdateRanges(); at.addUpdateRange(0, Math.max(1, m) * w); });
    streakMat.uniforms.uWidth.value = clamp(pxPerUnit * 0.026, 1.5, 2.6) * renderer.getPixelRatio();
    void id;
  }
  function fillShocks(id, f) {
    nSeg = 0;
    (f.shocks || []).forEach(s => seg(s.x0, s.y0 * (id === 'duct' ? 0.985 : 1), s.x1, s.y1 * (id === 'duct' ? 0.985 : 1), s.strength || 0.5, 1, DEP));
    (f.fans || []).forEach(fn => { for (let k = 0; k <= 6; k++) { const a = lerp(fn.a0, fn.a1, k / 6), L = 4; seg(fn.x, fn.y, fn.x + L * Math.cos(a), fn.y + L * Math.sin(a), 0.05, 0.22, DEP); } });
    const pg = id === 'duct' && f.plumeInfo;
    if (pg && pg.kind !== 'subsonic') {
      // thin shock lines confined to the jet, the bright lozenges behind each crossing doing the glowing
      (pg.diamonds || []).forEach(d => seg(d.x0, d.y0, d.x1, d.y1, 0.1, d.a * (d.k ? 0.3 : 0.42), 0, 0.028));
      (pg.glows || []).forEach(g => glow(g.x, g.y, g.rx, g.ry, 0.3 * g.a * (S.pal().light ? 0.4 : 1)));   // daylight: shock alpha is tripled, glows want less
    }
    shGeo.setDrawRange(0, nSeg * 12);
    shGeo.attributes.position.needsUpdate = true; shGeo.attributes.sh.needsUpdate = true;
  }
  // overlays: repaint when what they show changes (or every frame for the animated ones)
  function paintLayers(id, f, pxPerUnit) {
    const xa = -7.5, xb = Math.min(14, Math.max(8, (f.xEnd || f.xMax || 6) + 0.6)), ya = -3.5, yb = 3.3;
    let k = Math.min(2, W.devicePixelRatio || 1);
    const sc = Math.max(30, Math.round(pxPerUnit / 4) * 4);
    while ((xb - xa) * sc * k > 3000 && k > 0.6) k *= 0.8;
    const cw = Math.round((xb - xa) * sc * k), ch = Math.round((yb - ya) * sc * k);
    const p = sim.cur;
    const animated = (id === 'plate' && p.overlay === 'eddies') || (id === 'piston' && !p.insulated && Math.abs(p.q) > 0.02);
    const keyBase = id + '|' + sim.fieldKey + '|' + sc + '|' + cw + '|' + sim.probeX.toFixed(3) + ',' + sim.probeY.toFixed(3) + '|' + (animated ? (sim.time * 30 | 0) : '');
    const zFront = id === 'cascade' ? DEP + 0.01 : id === 'wedge' ? DEP + 0.01 : id === 'engine' ? 0.02 : 0;
    const zBack = id === 'engine' ? 0.012 : -DEP + 0.01;
    [[back, 'back', zBack], [front, 'front', zFront]].forEach(([L, layer, z]) => {
      L.mesh.position.set((xa + xb) / 2, (ya + yb) / 2, z); L.mesh.scale.set(xb - xa, yb - ya, 1);
      if (L.key === keyBase) return;
      L.key = keyBase;
      if (L.c.width !== cw || L.c.height !== ch) { L.c.width = cw; L.c.height = ch; L.tex.dispose(); L.tex = new THREE.CanvasTexture(L.c); L.tex.colorSpace = THREE.SRGBColorSpace; L.tex.minFilter = THREE.LinearFilter; L.tex.generateMipmaps = false; L.mesh.material.map = L.tex; L.mesh.material.needsUpdate = true; }
      S.paintOverlay(L.c2, { xa, yb, sc, k }, layer);
      L.tex.needsUpdate = true;
    });
  }

  let lastRender = performance.now();
  function render(dt, simArg, viewArg) {
    void simArg; void viewArg;
    const now = performance.now(); lastRender = now;
    const id = sim.sceneId, f = sim.field; if (!f) return;
    if (id !== builtFor || shapeKey() !== builtKey) rebuildHardware();
    if (id !== lastScene) { lastScene = id; lastPose = sim.pose; tweening = false; }
    if (sim.pose !== lastPose) { lastPose = sim.pose; if (view.rm) tweening = false; else startTween(); }
    const dist = applyCamera(now);
    const pxPerUnit = vh / (2 * dist * Math.tan(camera.fov * DEG / 2));
    if (id === 'duct') updateDuct(f); else if (id === 'plate') updatePlate(f); else if (id === 'piston') updatePiston(f); else if (id === 'cascade') updateCascade(f); else if (id === 'engine') updateEngine(f, Math.min(0.05, dt || 0.016));
    fillParticles(id, sim.scene.family, f, pxPerUnit);
    fillShocks(id, f);
    paintLayers(id, f, pxPerUnit);
    const pr = renderer.getPixelRatio();
    streakMat.uniforms.uRes.value.set(vw * pr, vh * pr);
    backdrop.material.uniforms.uRes.value.set(vw * pr, vh * pr);
    backdrop.material.uniforms.uC.value.set((rect.x + rect.w / 2) / vw, (rect.y + rect.h / 2) / vh);
    if (composer) composer.render(); else renderer.render(scene, camera);
    if (tweening || Math.abs(user.taz - user.az) + Math.abs(user.tel - user.el) + Math.abs(user.tzoom - user.zoom) > 1e-3) view.wake();
  }
  function resize(w, h, r) {
    vw = Math.max(1, w); vh = Math.max(1, h); rect = r || rect;
    setupPost();
    applyCamera(performance.now());
  }
  const v3 = new THREE.Vector3(), ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function project(x, y, z) { v3.set(x, y, z || 0).project(camera); return [(v3.x + 1) / 2 * vw, (1 - v3.y) / 2 * vh]; }
  function unproject(px, py, zp) {
    ndc.set(px / vw * 2 - 1, -(py / vh * 2 - 1)); ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction, t = Math.abs(d.z) < 1e-6 ? 0 : ((zp || 0) - o.z) / d.z;
    return [o.x + d.x * t, o.y + d.y * t];
  }

  // first build, compile, one test frame; any shader error means flat
  vw = W.innerWidth; vh = W.innerHeight; rect = view.rect || rect;
  applyPalette();
  setupPost();
  rebuildHardware();
  applyCamera(performance.now());
  renderer.compile(scene, camera);
  render(0, sim, view);
  if (shaderError) { renderer.dispose(); throw new Error(shaderError); }

  if (TF._debugStage) TF._gl = { THREE, renderer, scene, camera, get composer() { return composer; }, get bloom() { return bloom; } };
  return {
    render, resize, project, unproject,
    setPose(pose, cut) { if (cut || view.rm) { tweening = false; lastPose = sim.pose; } },
    onScene() { lastScene = null; },
    setTier(t) { if (t === tier) return; tier = t; setupPost(); },
    onTheme() { applyPalette(); setupPost(); },
    resetView,
    dispose() { try { renderer.dispose(); renderer.forceContextLoss(); pmrem.dispose(); envTex.dispose(); } catch (e) { } },
    get lastRender() { return lastRender; }
  };
}
