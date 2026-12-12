/* ============================================================================
   Jet Engine Academy kit · 3d/stage.js  (Jet3D)
   The shared three.js r147 side of the engine stage: buffer geometry from the
   JetGeom arrays, blades, canvas textures, the house materials, the renderer,
   the bloom composer with the house final pass (ACES, sRGB, vignette, grain),
   the shader guard and the RoomEnvironment lighting. Lifted unchanged from the
   knowledge tree (knowledge-tree/src/index.html) so pages that copied it draw
   the same pixels.

   Needs: JetGeom (kit/3d/geom.js) loaded first, and three r147 (global build)
   when a function that makes three.js objects is called. three.js is looked up
   at call time (Jet3D.use(THREE), else globalThis.THREE), so this file can load
   before the deferred CDN scripts run.

   No module state for page objects: renderer state lives in a GL record the page
   owns (Jet3D.createGL()), and materials in a library the page owns
   (Jet3D.materials(defs)). Two stages on one page do not collide.

   Defaults (Jet3D.DEFAULTS) are the course stage: FOV 30, ACES Filmic at
   exposure 1.05, sRGB output, RoomEnvironment at 0.04, clear #0c0f14, vertical
   orbit 38–122°. kit/ui/stage3d.js (JetStage) reads them.

   Module 02 stays on three r160 ES modules and does not load this file.
   One UMD file. Browser: window.Jet3D. Node: require('./stage.js').
   ============================================================================ */
(function (root, factory) {
  const geom = (typeof module === 'object' && module.exports && typeof require === 'function') ? require('./geom.js') : root.JetGeom;
  const api = factory(root, geom);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Jet3D = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root, JetGeom) {
  'use strict';
  const VERSION = '1.0.0';
  const DEG = Math.PI / 180;
  const DEFAULTS = Object.freeze({ fov: 30, exposure: 1.05, envBlur: 0.04, clear: 0x0c0f14, polarMin: 38, polarMax: 122, dprDesktop: 2, dprPhone: 1.5, dampingFactor: 0.08, rotateSpeed: 0.6 });

  let lib = null;
  /* the three.js namespace: set with use(), else the page's global THREE */
  const three = () => { const T = lib || root.THREE; if (!T) throw new Error('Jet3D: three.js is not loaded'); return T; };
  function use(T) { lib = T; return api; }
  const col = hex => new (three().Color)(hex);

  /* ---------- buffer geometry ---------- */
  /* revolve a loop (JetGeom.revolveArrays) and pack it as one geometry with groups 0 solid, 1 cap, 2 gas */
  function revolveSolid(loop, p0, p1, segs, o) {
    const T3 = three();
    const tri = contour => T3.ShapeUtils.triangulateShape(contour.map(p => new T3.Vector2(p[0], p[1])), []);
    return packBuckets(JetGeom.revolveArrays(loop, p0, p1, segs, o, tri));
  }
  function packBuckets(B) {
    const T3 = three();
    const g = new T3.BufferGeometry();
    const pos = [], nor = [], uv = [], cl = [], idx = [];
    let off = 0; const groups = [];
    B.forEach((b, m) => {
      const vb = pos.length / 3;
      pos.push(...b.pos); nor.push(...b.nor); uv.push(...b.uv); cl.push(...b.col);
      if (b.idx.length) { groups.push([idx.length, b.idx.length, m]); for (let i = 0; i < b.idx.length; i++) idx.push(b.idx[i] + vb); }
    });
    g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new T3.Float32BufferAttribute(cl, 3));
    g.setIndex(pos.length / 3 > 65535 ? new T3.Uint32BufferAttribute(idx, 1) : new T3.Uint16BufferAttribute(idx, 1));
    groups.forEach(([s, c, m]) => g.addGroup(s, c, m));
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
  /* merge geometries (each with groups 0..2) into one, grouped by material */
  function mergeByMaterial(items) {
    const T3 = three();
    const byMat = new Map();
    items.forEach(({ geo, mats }) => geo.groups.forEach(gr => {
      const m = mats[gr.materialIndex] || mats[0];
      if (!byMat.has(m)) byMat.set(m, []);
      byMat.get(m).push([geo, gr.start, gr.count]);
    }));
    const pos = [], nor = [], uv = [], cl = [], idx = [], groups = [], mats = [];
    const vbase = new Map();
    items.forEach(({ geo }) => {
      vbase.set(geo, pos.length / 3);
      const a = geo.attributes;
      pos.push(...a.position.array); nor.push(...a.normal.array); uv.push(...a.uv.array); cl.push(...a.color.array);
    });
    byMat.forEach((list, m) => {
      const s = idx.length;
      list.forEach(([geo, st, cnt]) => { const ix = geo.index.array, vb = vbase.get(geo); for (let i = st; i < st + cnt; i++) idx.push(ix[i] + vb); });
      groups.push([s, idx.length - s, mats.length]); mats.push(m);
    });
    const g = new T3.BufferGeometry();
    g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new T3.Float32BufferAttribute(cl, 3));
    g.setIndex(pos.length / 3 > 65535 ? new T3.Uint32BufferAttribute(idx, 1) : new T3.Uint16BufferAttribute(idx, 1));
    groups.forEach(([s, c, m]) => g.addGroup(s, c, m));
    g.computeBoundingSphere(); g.computeBoundingBox();
    items.forEach(({ geo }) => geo.dispose());
    return { geo: g, mats };
  }
  function concatGeos(list) {
    const T3 = three();
    const pos = [], nor = [], idx = []; let vb = 0;
    list.forEach(g => { const p = g.attributes.position.array, nn = g.attributes.normal.array; pos.push(...p); nor.push(...nn); const n = p.length / 3; if (g.index) { const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + vb); } else for (let i = 0; i < n; i++) idx.push(vb + i); vb += n; g.dispose(); });
    const out = new T3.BufferGeometry(); out.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); out.setIndex(idx); out.computeBoundingSphere(); return out;
  }
  /* blade geometry from JetGeom.loftBlade arrays; withLead colours the leading edge lighter */
  function bladeGeo(arr, withLead) {
    const T3 = three();
    const g = new T3.BufferGeometry();
    g.setAttribute('position', new T3.Float32BufferAttribute(arr.pos, 3));
    g.setIndex(arr.idx);
    if (withLead) {
      const tiC = col('#8f969e'), le = col('#c9ced4'); const c = [];
      arr.lead.forEach(v => { const k = v ? le : tiC; c.push(k.r, k.g, k.b); });
      g.setAttribute('color', new T3.Float32BufferAttribute(c, 3));
    }
    g.computeVertexNormals(); g.computeBoundingSphere();
    return g;
  }

  /* ---------- textures (canvas) ---------- */
  function canvasTex(w, h, draw, srgb) {
    const T3 = three();
    const c = root.document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext && c.getContext('2d');
    if (x) { try { draw(x, w, h); } catch (e) {} }
    const t = new T3.CanvasTexture(c);
    if (srgb) t.encoding = T3.sRGBEncoding;
    return t;
  }
  function dotTex() {
    const T3 = three();
    const t = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#3a3f46'; x.fillRect(0, 0, w, h); x.fillStyle = '#1e2126'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(8 + i * 16 + (j % 2) * 8, 8 + j * 16, 3.2, 0, 7); x.fill(); } }, true);
    t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(4, 4); return t;
  }
  function spiralTex() {
    const t = canvasTex(256, 256, (x, w, h) => {
      x.fillStyle = '#22262c'; x.fillRect(0, 0, w, h);
      /* uv of the spinner: u = x*3 (axial), v = phi*r*3 -> draw a band that reads as a spiral on the cone */
      x.strokeStyle = '#f4f1ea'; x.lineWidth = 18; x.lineCap = 'round';
      x.beginPath(); for (let i = 0; i <= 60; i++) { const k = i / 60; x.lineTo(k * w, ((k * 1.5) % 1) * h); if (((k * 1.5) % 1) > .97) { x.stroke(); x.beginPath(); } } x.stroke();
    }, true);
    return t;
  }

  /* ---------- materials ---------- */
  /* the house material set. c colour, m metalness, r roughness, phys clearcoat paint (cc, ccr),
     env envMapIntensity, vc vertex colours, map 'dots' | 'spiral', e/ek emissive colour and strength */
  const MATDEF = Object.freeze({
    paint: { c: '#e9e6df', m: 0, r: .42, phys: 1, cc: .6, ccr: .25 },
    paintSatin: { c: '#e9e6df', m: 0, r: .55, phys: 1, cc: .3, ccr: .4 },
    alu: { c: '#dfe3e8', m: 1, r: .12, env: 1.0 },
    ti: { c: '#8f969e', m: 1, r: .34, env: 1.1 },
    steel: { c: '#7c838b', m: 1, r: .40 },
    nickel: { c: '#6e6a66', m: 1, r: .48 },
    nickelT: { c: '#ffffff', m: 1, r: .48, vc: 1 },
    linerGas: { c: '#2a2e34', m: 0, r: .85, map: 'dots' },
    composite: { c: '#ffffff', m: 0, r: .5, map: 'spiral' },
    liner: { c: '#3a2a22', m: .6, r: .6, e: '#ff5a1f', ek: 2.6 },
    cold: { c: '#3c6ea8', m: 0, r: .6 }, amber: { c: '#c9963a', m: 0, r: .6 }, red: { c: '#c4472b', m: 0, r: .6 },
    fadec: { c: '#1d2126', m: .3, r: .55 },
    bolt: { c: '#b9bec5', m: 1, r: .25 },
    groove: { c: '#5d6066', m: 0, r: .6 },
    harness: { c: '#2b3036', m: .2, r: .5 },
    status: { c: '#123322', m: 0, r: .4, e: '#6cffb0', ek: 1.6 },
    fan: { c: '#ffffff', m: 1, r: .34, vc: 1, env: 1.1 },
    bladeC: { c: '#8f969e', m: 1, r: .36 },
    bladeS: { c: '#7c838b', m: 1, r: .42 },
    hpt: { c: '#6e6a66', m: 1, r: .45, e: '#ff3d00', ek: .9 },
    lpt: { c: '#6e6a66', m: 1, r: .48, e: '#ff3d00', ek: .18 },
    dmetal: { c: '#aab1b9', m: 1, r: .3 },
    dhole: { c: '#15110f', m: 0, r: .9 }
  });
  /* a material library owned by the page: make() caches one material per (key, part, role, spool,
     heat bucket, group) and returns it; each new material's record (rec) goes to opts.onMake. */
  function materials(defs, opts) {
    defs = defs || MATDEF; opts = opts || {};
    const cache = new Map(), tex = {};
    function make(key, part, role, heatT, spool, grp) {
      const T3 = three();
      const ck = [key, part, role, spool || '', heatT == null ? '' : Math.round(heatT * 3), grp || ''].join('|');
      if (cache.has(ck)) return cache.get(ck);
      const d = defs[key];
      const P = { color: col(d.c), metalness: d.m, roughness: d.r, side: T3.FrontSide };
      const m = d.phys ? new T3.MeshPhysicalMaterial(Object.assign(P, { clearcoat: d.cc, clearcoatRoughness: d.ccr })) : new T3.MeshStandardMaterial(P);
      if (d.vc) m.vertexColors = true;
      if (d.map === 'dots') { tex.dots = tex.dots || dotTex(); m.map = tex.dots; m.roughnessMap = tex.dots; }
      if (d.map === 'spiral') { tex.spiral = tex.spiral || spiralTex(); m.map = tex.spiral; }
      m.envMapIntensity = (d.env || 0.9);
      const rec = { m, key, part, role, grp: grp || null, spool: spool || null, base: m.color.clone(), baseM: d.m, baseR: d.r, env: m.envMapIntensity, e: d.e ? col(d.e) : null, ek: d.ek || 0, heatT: heatT == null ? .1 : heatT, k: { dim: 1, heat: 0, hov: 0, tint: 0, fade: 1 } };
      m.userData.rec = rec;
      if (opts.onMake) opts.onMake(rec);
      cache.set(ck, m);
      return m;
    }
    return { make, cache, tex, defs, clear: () => cache.clear() };
  }

  /* ---------- renderer, composer, final pass ---------- */
  /* renderer state owned by the page */
  const createGL = () => ({ r: null, composer: null, bloom: null, final: null, pmrem: null, ok: false, lost: false });
  /* the house final pass: exposure 1.05, ACES Filmic, sRGB, vignette, film grain */
  const FinalShader = Object.freeze({
    uniforms: { tDiffuse: { value: null }, uRes: { value: null }, uCenter: { value: null }, uFrame: { value: 0 }, uGrain: { value: 1 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 uRes;uniform vec2 uCenter;uniform float uFrame;uniform float uGrain;varying vec2 vUv;
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
vec3 toSRGB(vec3 c){vec3 lo=c*12.92;vec3 hi=1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055;return mix(lo,hi,step(vec3(0.0031308),c));}
void main(){vec3 c=texture2D(tDiffuse,vUv).rgb*1.05;c=aces(c);
 float hd=0.5*length(uRes);float d=length(gl_FragCoord.xy-uCenter)/hd;c*=1.0-0.22*smoothstep(0.55,1.05,d);
 float n=fract(sin(dot(gl_FragCoord.xy+vec2(uFrame*0.618,uFrame*0.377),vec2(12.9898,78.233)))*43758.5453);
 c*=1.0+(n-0.5)*0.024*uGrain;
 gl_FragColor=vec4(toSRGB(c),1.0);}`
  });
  /* WebGL renderer on the page's canvas. Tier 'low' or missing post-processing scripts: no composer,
     so the caller sets ACES tone mapping on the renderer itself (toneMap). Throws without WebGL. */
  function makeRenderer(GL, canvas, tier, opts) {
    const T3 = three(); opts = opts || {};
    const useComposer = tier !== 'low' && T3.EffectComposer && T3.RenderPass && T3.UnrealBloomPass && T3.ShaderPass;
    const r = new T3.WebGLRenderer({ canvas, antialias: !useComposer, alpha: false, powerPreference: 'high-performance' });
    r.outputEncoding = T3.sRGBEncoding;
    r.physicallyCorrectLights = false;
    r.setClearColor(opts.clear != null ? opts.clear : DEFAULTS.clear, 1);
    GL.r = r;
    GL.isGL2 = !!(r.capabilities && r.capabilities.isWebGL2);
    return { r, useComposer };
  }
  /* ACES Filmic on the renderer (the no-composer path) */
  function toneMap(r, exposure) { const T3 = three(); r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = exposure != null ? exposure : DEFAULTS.exposure; }
  /* render pass -> bloom (half-float when the GPU allows it) -> the final pass. The final pass does the
     tone mapping, so the renderer's own is off while the composer is on. */
  function setupComposer(GL, scene, cam, tierName, w, h, dpr, opts) {
    const T3 = three(); opts = opts || {};
    disposeComposer(GL);
    const r = GL.r;
    let type = T3.HalfFloatType;
    if (!GL.isGL2 && !(r.extensions.has('OES_texture_half_float') && r.extensions.has('EXT_color_buffer_half_float'))) type = T3.UnsignedByteType;
    if (GL.isGL2 && !r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) type = T3.UnsignedByteType;
    const rt = new T3.WebGLRenderTarget(Math.round(w * dpr), Math.round(h * dpr), { type, samples: GL.isGL2 ? 4 : 0 });
    const c = new T3.EffectComposer(r, rt);
    c.addPass(new T3.RenderPass(scene, cam));
    const div = tierName === 'high' ? 2 : 4;
    const bloom = new T3.UnrealBloomPass(new T3.Vector2(Math.round(w * dpr / div), Math.round(h * dpr / div)), tierName === 'high' ? .55 : .45, .65, .92);
    c.addPass(bloom);
    const fin = new T3.ShaderPass(opts.final || FinalShader);
    fin.uniforms.uRes.value = new T3.Vector2(w * dpr, h * dpr); fin.uniforms.uCenter.value = new T3.Vector2(w * dpr / 2, h * dpr / 2);
    c.addPass(fin);
    r.toneMapping = T3.NoToneMapping;
    GL.composer = c; GL.bloom = bloom; GL.final = fin; GL.bloomDiv = div; GL.finalShader = opts.final || FinalShader;
  }
  function disposeComposer(GL) {
    if (!GL.composer) return;
    try { GL.composer.renderTarget1.dispose(); GL.composer.renderTarget2.dispose(); GL.bloom.dispose && GL.bloom.dispose(); } catch (e) {}
    GL.composer = null; GL.bloom = null; GL.final = null;
    if (GL.r) toneMap(GL.r);
  }
  /* compile each custom shader in isolation; hide whatever fails instead of blanking the page.
     list: [[name, mesh, instanced], ...] (missing meshes are skipped). A failing final pass drops the
     composer. Returns the names that failed. */
  function checkShaders(GL, cam, list) {
    const T3 = three();
    const r = GL.r; if (!r || !r.info || !r.info.programs) return [];
    const bad = [];
    const test = (mat, geo, inst, name) => {
      const before = r.info.programs.length;
      const sc = new T3.Scene();
      const m = inst ? new T3.InstancedMesh(geo, mat, 1) : new T3.Mesh(geo, mat);
      sc.add(m);
      try { r.compile(sc, cam); } catch (e) { bad.push(name); return false; }
      const progs = r.info.programs.slice(before);
      const fail = progs.some(p => p.diagnostics && p.diagnostics.runnable === false);
      if (fail) bad.push(name);
      return !fail;
    };
    (list || []).forEach(([n, mesh, inst]) => {
      if (!mesh) return;
      if (!test(mesh.material, mesh.geometry, inst, n)) { mesh.visible = false; mesh.userData.broken = true; }
    });
    if (GL.final) {
      const FS = GL.finalShader || FinalShader;
      const pm = new T3.ShaderMaterial({ uniforms: T3.UniformsUtils.clone(FS.uniforms), vertexShader: FS.vertexShader, fragmentShader: FS.fragmentShader });
      if (!test(pm, new T3.PlaneGeometry(1, 1), 0, 'final')) disposeComposer(GL);
    }
    return bad;
  }
  /* image-based lighting from three's RoomEnvironment, prefiltered at blur 0.04. opts.gl: keep the
     PMREM generator in GL.pmrem (else it is disposed); opts.onError(e). Returns the texture or null. */
  function environment(r, scene, opts) {
    const T3 = three(); opts = opts || {};
    try {
      const pm = new T3.PMREMGenerator(r);
      const tex = pm.fromScene(new T3.RoomEnvironment(), opts.blur != null ? opts.blur : DEFAULTS.envBlur).texture;
      scene.environment = tex;
      if (opts.gl) opts.gl.pmrem = pm; else pm.dispose();
      return tex;
    } catch (e) { if (opts.onError) opts.onError(e); return null; }
  }

  const api = Object.freeze({
    VERSION, DEG, DEFAULTS, use, three,
    revolveSolid, packBuckets, mergeByMaterial, concatGeos, bladeGeo,
    canvasTex, dotTex, spiralTex, MATDEF, materials,
    createGL, FinalShader, makeRenderer, toneMap, setupComposer, disposeComposer, checkShaders, environment
  });
  return api;
});
