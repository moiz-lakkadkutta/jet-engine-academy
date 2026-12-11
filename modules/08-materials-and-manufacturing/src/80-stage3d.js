/* ===== 3D stage: shared colour language, renderer, zoom transitions ===== */
/* material families: colour, metalness, roughness (the module's colour language, also the chip legend) */
const FAMC = { comp: ['#23272e', .1, .66], al: ['#aab3bd', .85, .42], ti: ['#8fa3b8', .85, .38], steel: ['#6b7480', .9, .3], ni: ['#c08a4a', .85, .32], cer: ['#efe6d2', 0, .8] };
const PROCC = { forge: ['#5d8ccf', 'Forged and machined'], cast: ['#d9a441', 'Cast'], powder: ['#a46ad1', 'Powder metal'], sheet: ['#57b38a', 'Sheet, formed and welded'], lay: ['#e0707b', 'Composite lay-up'], am: ['#ececec', '3D printed'] };
/* part id -> family, process, metal temperature at take-off (°C) */
const PARTMAT = {
  lip: ['al', 'sheet', 20], cowl: ['comp', 'lay', 20], coreCowl: ['comp', 'lay', 60], spinner: ['al', 'sheet', 20], fanBlades: ['comp', 'lay', 25], fanCase: ['comp', 'lay', 20], ogv: ['comp', 'lay', 40],
  fanDisc: ['ti', 'forge', 40], booster: ['ti', 'forge', 100], hpcFront: ['ti', 'forge', 330], hpcRear: ['ni', 'forge', 600], combCase: ['ni', 'forge', 620], combLiner: ['cer', 'sheet', 1050],
  fuelNozzles: ['steel', 'am', 300], hptVane: ['ni', 'cast', 1100], hptBlade: ['ni', 'cast', 1000], hptShroud: ['cer', 'lay', 1200], hptDisc: ['ni', 'powder', 650], hptCase: ['ni', 'forge', 700],
  lptBlades: ['ni', 'cast', 820], lptLast: ['ti', 'cast', 680], lptDisc: ['ni', 'forge', 600], lptCase: ['ni', 'forge', 650], lpShaft: ['steel', 'forge', 150], hpShaft: ['ni', 'forge', 350], bearings: ['steel', 'forge', 120], exhaust: ['ni', 'sheet', 560]
};
/* semantic tokens used by the stage */
const TOK = { gp: '#e8c98a', gam: '#1f6f78', apb: '#d14bd1', cool: '#7fd0ff', air: '#5db7ff', disl: '#ff4f00', al: '#f2b441', ni: '#9fb1c4', heavy: '#5b4b8a' };
/* incandescence ramp: dark metal, dull red, orange, yellow-orange, yellow-white (linear RGB x intensity) */
const INC = [[700, [0, 0, 0]], [900, [.451 * .6, .019 * .6, .013 * .6]], [1000, [1, .102, .014]], [1200, [1.6, .6, .067]], [1330, [2.4, 2.11, 1.29]]];
function incJS(T) { if (T <= 700) return [0, 0, 0]; for (let i = 1; i < INC.length; i++) if (T <= INC[i][0]) { const a = INC[i - 1], b = INC[i], u = (T - a[0]) / (b[0] - a[0]); return [0, 1, 2].map(k => lerp(a[1][k], b[1][k], u)); } const k = 1 + Math.min(T - 1330, 400) / 800; return INC[4][1].map(v => v * k); }
const GLSL_INC = `vec3 incand(float T){vec3 c1=vec3(.2706,.0114,.0078),c2=vec3(1.,.102,.014),c3=vec3(1.6,.6,.067),c4=vec3(2.4,2.11,1.29);
if(T<700.)return vec3(0.);if(T<900.)return c1*smoothstep(700.,900.,T);if(T<1000.)return mix(c1,c2,(T-900.)/100.);if(T<1200.)return mix(c2,c3,(T-1000.)/200.);if(T<1330.)return mix(c3,c4,(T-1200.)/130.);return c4*(1.+min(T-1330.,400.)/800.);}`;
/* CSS colour of the incandescence ramp, for 2D drawings (sims) */
function incCSS(T, base) { const c = incJS(T), b = base || [90, 81, 72], m = Math.max(c[0], c[1], c[2], 1e-6), k = Math.min(1, m); const s = c.map(v => Math.pow(Math.min(1, v / Math.max(1, m)), 1 / 2.2) * 255); return `rgb(${s.map((v, i) => Math.round(lerp(b[i], v, k))).join(',')})`; }

function init3D() {
  const T3 = W_.THREE, cv = $('#gl');
  if (T3.ColorManagement) T3.ColorManagement.legacyMode = false;
  const useFX = !!(T3.EffectComposer && T3.RenderPass && T3.UnrealBloomPass && T3.ShaderPass) && !SW.nofx;
  let R; try { R = new T3.WebGLRenderer({ canvas: cv, antialias: !useFX, alpha: !useFX, powerPreference: 'high-performance' }); } catch (e) { return null; }
  if (!R.getContext()) return null;
  const isGL2 = !!(R.capabilities && R.capabilities.isWebGL2);
  const phone = () => LAY.cls === 'phone';
  const dprOf = () => Math.min(phone() ? 1.5 : 2, W_.devicePixelRatio || 1);
  R.setPixelRatio(dprOf());
  R.outputEncoding = T3.sRGBEncoding; R.localClippingEnabled = true;
  R.toneMapping = useFX ? T3.NoToneMapping : T3.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.setClearColor(0x000000, 0);
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(32, 1, 0.01, 4000);
  try { const pm = new T3.PMREMGenerator(R); scene.environment = pm.fromScene(new T3.RoomEnvironment(), 0.04).texture; pm.dispose(); } catch (e) {}
  scene.add(new T3.HemisphereLight(0xcfd8e6, 0x1a1410, 0.18));
  const key = new T3.DirectionalLight(0xfff4e6, 0.95); key.position.set(-6, 8, 7); scene.add(key);
  const rim = new T3.DirectionalLight(0xa9c8ff, 0.55); rim.position.set(6, 4, -8); scene.add(rim);
  const world = new T3.Group(); scene.add(world);
  const V = (x, y, z) => new T3.Vector3(x, y, z);
  const C3 = c => new T3.Color(c);
  const lin = arr => new T3.Color(arr[0], arr[1], arr[2]);
  const std = o => new T3.MeshStandardMaterial(Object.assign({ color: 0xb5aea3, metalness: .75, roughness: .4, envMapIntensity: .65 }, o));
  /* shader patch helper: inject GLSL into a standard material */
  const patch = (m, o) => {
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, o.u || {});
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (o.vh || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vm || ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_INC + (o.fh || ''));
      if (o.nocol) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '');
      if (o.fc) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', (o.nocol ? '' : '#include <color_fragment>\n') + o.fc);
      if (o.fr) sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + o.fr);
      if (o.fe) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + o.fe);
    };
    m.customProgramCacheKey = () => o.k; return m;
  };
  const canvasTex = (w, hh, draw, srgb) => { const c = h('canvas'); c.width = w; c.height = hh; const x = c.getContext('2d'); try { draw(x, w, hh); } catch (e) {} const t = new T3.CanvasTexture(c); if (srgb) t.encoding = T3.sRGBEncoding; t.wrapS = t.wrapT = T3.RepeatWrapping; t.anisotropy = 4; return t; };
  const ctx = { T3, R, V, C3, lin, std, patch, canvasTex, scene };

  /* ---------- levels ---------- */
  const L = [buildL0(ctx), buildL1(ctx), buildL2(ctx), buildL3(ctx), buildL4(ctx), buildL5(ctx)];
  L.forEach(l => { l.outer = new T3.Group(); l.outer.add(l.g); world.add(l.outer); });
  world.updateMatrixWorld(true);
  L.forEach((l, i) => { if (l.anchor) l.A = l.anchor(); if (!l.r && L[i + 1]) l.r = L[i + 1].u / l.u; });
  L.forEach(l => { const s = new Set(); l.outer.traverse(o => { if (o.material) [].concat(o.material).forEach(m => s.add(m)); }); l.mats = [...s].map(m => [m, m.transparent, m.opacity, m.depthWrite]); });
  function setAlpha(l, al) {
    l.mats.forEach(([m, tr, op, dw]) => {
      const base = m.userData.op != null ? m.userData.op : op, v = base * al; m.opacity = v;
      const t = tr || m.userData.tr || al < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; }
      m.depthWrite = dw && !m.userData.tr && al > 0.6;
    });
  }

  /* ---------- composer: render pass, bloom, final tone map over the stage gradient ---------- */
  let comp = null, fin = null, bloom = null;
  const FinalShader = {
    uniforms: { tDiffuse: { value: null }, uRes: { value: new T3.Vector2(1, 1) }, uCx: { value: .55 }, uDim: { value: 1 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 uRes;uniform float uCx;uniform float uDim;varying vec2 vUv;
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
vec3 toSRGB(vec3 c){vec3 lo=c*12.92;vec3 hi=1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055;return mix(lo,hi,step(vec3(0.0031308),c));}
void main(){vec4 t=texture2D(tDiffuse,vUv);vec3 c=toSRGB(aces(t.rgb*1.05));
 vec2 q=(vUv-vec2(uCx,0.58))/vec2(0.70,0.62);float d=length(q);
 vec3 b0=vec3(0.149,0.176,0.22),b1=vec3(0.086,0.102,0.129),b2=vec3(0.047,0.059,0.078);
 vec3 bg=d<0.46?mix(b0,b1,d/0.46):mix(b1,b2,clamp((d-0.46)/0.32,0.,1.));
 float a=clamp(t.a,0.,1.);gl_FragColor=vec4(bg*(1.0-a)+c*uDim,1.0);}`
  };
  if (useFX) {
    try {
      let type = T3.HalfFloatType;
      if (!isGL2 && !(R.extensions.has('OES_texture_half_float') && R.extensions.has('EXT_color_buffer_half_float'))) type = T3.UnsignedByteType;
      if (isGL2 && !R.extensions.has('EXT_color_buffer_float') && !R.extensions.has('EXT_color_buffer_half_float')) type = T3.UnsignedByteType;
      const rt = new T3.WebGLRenderTarget(4, 4, { type, samples: isGL2 ? 4 : 0 });
      comp = new T3.EffectComposer(R, rt);
      comp.addPass({ enabled: true, needsSwap: false, clear: false, renderToScreen: false, setSize() {}, dispose() {}, render(r, wb, rb) { r.setRenderTarget(rb); drawLevels(); } });
      bloom = new T3.UnrealBloomPass(new T3.Vector2(256, 256), .45, .5, 1.5); comp.addPass(bloom);
      { const bm = bloom.materialCopy; bm.blending = T3.CustomBlending; bm.blendEquation = T3.AddEquation; bm.blendSrc = T3.SrcAlphaFactor; bm.blendDst = T3.OneFactor; bm.blendSrcAlpha = T3.ZeroFactor; bm.blendDstAlpha = T3.OneFactor; bm.blendEquationAlpha = T3.AddEquation; }
      fin = new T3.ShaderPass(FinalShader); comp.addPass(fin);
    } catch (e) { errlog.push('composer: ' + e.message); comp = null; R.toneMapping = T3.ACESFilmicToneMapping; }
  }

  /* ---------- camera, controls, input ---------- */
  const ctl = new T3.OrbitControls(cam, cv); ctl.enableZoom = false; ctl.enablePan = false; ctl.enableDamping = true; ctl.dampingFactor = .08; ctl.minPolarAngle = Math.PI / 2 - 1.2; ctl.maxPolarAngle = Math.PI / 2 + 0.87; ctl.rotateSpeed = .6;
  let dist = 20, userT = 0, lastDefKey = '';
  ctl.addEventListener('start', () => { userT = now(); });
  const defOf = k => L[k].def();
  cv.addEventListener('wheel', e => { e.preventDefault(); endIntro(); STG.tw = null; STG.z = clamp(STG.z + e.deltaY * 0.0018, 0, 5); S.zT = STG.z; if (S.mode === 'zoom') S.cap = 'stop'; snapLater(); }, { passive: false });
  const ptrs = new Map(); let pinch0 = null;
  cv.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 2) { const [p, q] = [...ptrs.values()]; pinch0 = [Math.hypot(p[0] - q[0], p[1] - q[1]), STG.z]; } });
  cv.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 2 && pinch0) { const [p, q] = [...ptrs.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); STG.tw = null; STG.z = clamp(pinch0[1] + Math.log(d / pinch0[0]) * 1.2, 0, 5); S.zT = STG.z; if (S.mode === 'zoom') S.cap = 'stop'; } });
  const pu = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2 && pinch0) { pinch0 = null; snapLater(); } };
  cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu);
  let snapT = 0; function snapLater() { clearTimeout(snapT); snapT = setTimeout(() => { const k = Math.round(STG.z); if (Math.abs(STG.z - k) < 0.15) flyTo(k, 350); }, 450); }
  cv.addEventListener('keydown', e => { if (e.key === '+' || e.key === '=') flyTo(Math.floor(STG.z + 1.01)); if (e.key === '-') flyTo(Math.ceil(STG.z - 1.01)); });

  /* ---------- overlays: leaders, reticle, legend ---------- */
  const leader = $('#leader');
  let leg = $('#stLeg'); if (!leg) { leg = h('div', { id: 'stLeg', 'aria-hidden': 'true' }); $('#stage').appendChild(leg); }
  let legKey = '';
  const toScreen = (wp) => { const p = wp.clone().project(cam), r = cv.getBoundingClientRect(); return [(p.x + 1) / 2 * r.width, (1 - p.y) / 2 * r.height, p.z]; };
  function drawOverlays(z, settled) {
    const k = Math.round(z), sr = safeRect(); let out = '';
    const lab = settled && !(isPhone() && S.mode === 'lesson' && S.detent > 0) ? (L[k].labels ? L[k].labels() : []) : [];
    if (settled && S.mode === 'zoom' && k < 5 && !$('#app').classList.contains('intro') && L[k].A) {
      const a = L[k].reticle ? L[k].reticle() : null;
      if (a) { const [X, Y] = toScreen(a); if (X > sr.x && X < sr.x + sr.w && Y > sr.y && Y < sr.y + sr.h) out += `<g class="ret"><circle cx="${X}" cy="${Y}" r="14"/><path d="M${X - 22},${Y}h6M${X + 16},${Y}h6M${X},${Y - 22}v6M${X},${Y + 16}v6"/><text x="${X + 24}" y="${Y + 30}">next: ${ZN[k + 1].n.toLowerCase()}</text></g>`; }
    }
    const items = lab.map(o => { const [X, Y, d] = toScreen(o.p); return { X, Y, t: o.t, d, side: o.side || 1, kind: o.kind || '' }; }).filter(o => o.d < 1 && o.X > -50 && o.X < LAY.w + 50);
    items.sort((a, b) => a.Y - b.Y); let lastY = -1e9;
    items.forEach(o => {
      const fs = isPhone() ? 12.5 : 14, cw = fs * .6, maxW = Math.min(sr.w - 24, 340);
      let t = o.t; if (t.length * cw + 14 > maxW) t = t.split(':')[0];
      const w = Math.min(t.length * cw + 14, maxW);
      let lx = o.side > 0 ? o.X + 34 : o.X - 34 - w; lx = clamp(lx, sr.x + 8, sr.x + sr.w - w - 8);
      let ly = clamp(o.Y - 30, sr.y + 26, sr.y + sr.h - 8); if (ly < lastY + 26) ly = lastY + 26; lastY = ly;
      const ex = o.side > 0 ? lx - 2 : lx + w + 2;
      out += `<g class="ld ${o.kind}"><polyline points="${o.X},${o.Y} ${(o.X + ex) / 2},${ly - 7} ${ex},${ly - 7}"/><circle cx="${o.X}" cy="${o.Y}" r="4"/><rect x="${lx}" y="${ly - 18}" width="${w}" height="22" rx="5"/><text x="${lx + 7}" y="${ly - 2}" style="font-size:${fs}px">${esc(t)}</text></g>`;
    });
    leader.innerHTML = out;
    const lg = settled && L[k].legend ? L[k].legend() : '';
    if (lg !== legKey) { legKey = lg; leg.innerHTML = lg; leg.classList.toggle('on', !!lg); }
    if (L[k].legendLive && lg) L[k].legendLive(leg);
  }

  /* ---------- frame ---------- */
  let lastT = now(), lastSync = '', vis = true, lastSafe = '', T0 = now();
  D_.addEventListener('visibilitychange', () => vis = !D_.hidden);
  function fitDist() { const sr = safeRect(), H = LAY.h, t = Math.tan(cam.fov * Math.PI / 360); return Math.max(11 / (2 * t * (sr.w / H) * 0.92), 6.6 / (2 * t * (sr.h / H) * 0.92)); }
  function resize() {
    const sr = safeRect(), W = LAY.w, H = LAY.h, key = [W, H, sr.x, sr.y, sr.w, sr.h].join();
    if (key === lastSafe) return; lastSafe = key;
    const dpr = dprOf(); R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H;
    cam.setViewOffset(W, H, W / 2 - (sr.x + sr.w / 2), H / 2 - (sr.y + sr.h / 2), W, H); cam.updateProjectionMatrix();
    if (comp) { comp.setPixelRatio(dpr); comp.setSize(W, H); bloom.resolution.set(Math.round(W * dpr / 2), Math.round(H * dpr / 2)); fin.uniforms.uRes.value.set(W * dpr, H * dpr); }
  }
  function sync() {
    const key = [S.hi.join(), S.fam, S.mode, S.cool, S.coat, S.grain, S.weak, S.tbc, S.gpf, S.order, S.colBy, S.proc, S.aged, S.l4slice, S.l5cell, S.xray, S.cue, S.raft, S.slip].join('|');
    if (key === lastSync) return; lastSync = key;
    L.forEach(l => l.sync && safe('sync', l.sync));
  }
  STG.listeners.push(() => { lastSync = ''; sync(); });
  const spin = { on: true };
  function drawLevels() {
    R.setClearColor(0x000000, 0); R.clear();
    const z = STG.z, k = Math.min(4, Math.floor(z));
    const vis2 = L.map(l => l.outer.visible), inc = z >= 5 - 1e-6 ? -1 : k + 1;
    if (inc > 0 && vis2[inc]) { L[inc].outer.visible = false; R.render(scene, cam); R.clearDepth(); L.forEach((l, i) => l.outer.visible = i === inc); R.render(scene, cam); L.forEach((l, i) => l.outer.visible = vis2[i]); }
    else R.render(scene, cam);
  }
  function frame() {
    const t = now(), dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
    const covered = S.labOpen || (S.mode === 'lesson' && LAY.cls !== 'wide' && S.detent === 2);
    if (!vis || covered) return;
    resize(); sync();
    const z = STG.z, k = Math.min(4, Math.floor(z)), f = z - k, kk = Math.round(z);
    const settled = Math.abs(z - kk) < 0.02;
    /* level transforms: level k grows about its anchor, level k+1 fades in at the anchor */
    L.forEach(l => { l.outer.visible = false; });
    const show = (i, s, pos, al) => { const l = L[i]; l.outer.visible = al > 0.003; l.outer.scale.setScalar(s); l.outer.position.copy(pos); setAlpha(l, al); l.w = al; };
    let ppmLog;
    if (z >= 5 - 1e-6) { show(5, 1, V(0, 0, 0), 1); ppmLog = Math.log(L[5].u); }
    else {
      const r = L[k].r, A = L[k].A, pan = A.clone().multiplyScalar(-f);
      const s1 = Math.pow(r, f), p1 = A.clone().multiplyScalar(1 - s1).add(pan);
      show(k, s1, p1, 1 - sstep(0.12, 0.5, f));
      const s2 = Math.pow(r, f - 1); show(k + 1, s2, A.clone().add(pan), sstep(0.06, 0.4, f));
      ppmLog = lerp(Math.log(L[k].u * s1), Math.log(L[k + 1].u * s2), sstep(0, 1, f));
    }
    /* camera: per-level default view and lens; orbit only when settled */
    const dk = settled ? kk : Math.min(5, k + (f > 0.5 ? 1 : 0)), D = defOf(dk);
    const fov = lerp(cam.fov, D.fov || 32, settled ? 0.12 : 0.08);
    if (Math.abs(fov - cam.fov) > 1e-3) { cam.fov = fov; cam.updateProjectionMatrix(); }
    dist = fitDist() * (D.zoom || 1);
    const dkey = dk + '|' + D.az.toFixed(2) + D.el.toFixed(2);
    if (dkey !== lastDefKey) { lastDefKey = dkey; userT = 0; }
    ctl.enabled = settled && S.mode !== 'lab' && !$('#app').classList.contains('intro');
    const sph = new T3.Spherical().setFromVector3(cam.position);
    if (!settled || userT === 0) {
      const tTh = D.az, tPh = Math.PI / 2 - D.el; let dTh = tTh - sph.theta; dTh = Math.atan2(Math.sin(dTh), Math.cos(dTh));
      sph.theta += dTh * 0.08; sph.phi = lerp(sph.phi, tPh, 0.08); sph.radius = lerp(sph.radius, dist, 0.15); cam.position.setFromSpherical(sph); cam.lookAt(0, 0, 0);
      ctl.update();
    } else { if (Math.abs(sph.radius - dist) > 1e-3) { sph.radius = lerp(sph.radius, dist, 0.15); cam.position.setFromSpherical(sph); } ctl.update(); }
    /* per-level animation */
    const tt = (t - T0) / 1000;
    L.forEach((l, i) => { if (l.outer.visible && l.tick) safe('tick' + i, () => l.tick(dt, tt, settled && kk === i)); });
    /* depth fog only for the cube block */
    const w4 = L[4].outer.visible ? L[4].w : 0;
    if (w4 > 0.01) { if (!scene.fog) scene.fog = new T3.Fog(0x10141a, 1, 2); scene.fog.near = cam.position.length() - 1.5 * L[4].outer.scale.x; scene.fog.far = cam.position.length() + 6 * L[4].outer.scale.x; } else if (scene.fog) { scene.fog.near = 1e5; scene.fog.far = 1e6; }
    /* scale bar: pixels per metre at the anchor depth, projected through the camera */
    const rect = cv.getBoundingClientRect(), right = V(1, 0, 0).applyQuaternion(cam.quaternion), p0 = V(0, 0, 0).project(cam), p1 = right.clone().project(cam);
    const pxPerWorld = Math.hypot((p1.x - p0.x) * rect.width / 2, (p1.y - p0.y) * rect.height / 2);
    STG.ppm = Math.exp(ppmLog) * pxPerWorld; STG.settled = settled;
    if (fin) { fin.uniforms.uCx.value = LAY.cls === 'wide' && S.mode === 'zoom' ? .62 : .5; fin.uniforms.uDim.value = lerp(fin.uniforms.uDim.value, S.stageDim ? .32 : 1, .1); }
    if (comp) comp.render(dt); else drawLevels();
    drawOverlays(z, settled);
  }
  try { R.compile(scene, cam); } catch (e) { return null; }
  sync();
  return { frame, R, scene, cam, L, get comp() { return comp; }, get bloom() { return bloom; } };
}
