/* ===== 3D stage: shared colour language, renderer, zoom transitions ===== */
/* material families: colour, metalness, roughness (the module's colour language, also the chip legend) */
const FAMC = { comp: ['#23272e', .1, .66], al: ['#aab3bd', .85, .42], ti: ['#8fa3b8', .85, .38], steel: ['#6b7480', .9, .3], ni: ['#c08a4a', .85, .32], cer: ['#efe6d2', 0, .8] };
const PROCC = { forge: ['#5d8ccf', 'Forged and machined'], cast: ['#d9a441', 'Cast'], powder: ['#a46ad1', 'Powder metal'], sheet: ['#57b38a', 'Sheet, formed and welded'], lay: ['#c9707e', 'Composite lay-up'], am: ['#ececec', '3D printed'] };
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
  /* quality tier: software rasterisers (SwiftShader, llvmpipe) get a gentler bloom and a lower pixel ratio. #fx=hi or #fx=lo forces one. */
  const GPU = (() => { try { const gl = R.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return String(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); } catch (e) { return ''; } })();
  const soft = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(GPU), tier = SW.fx === 'hi' ? 'hi' : SW.fx === 'lo' ? 'lo' : soft ? 'lo' : 'hi';
  STG.gpu = GPU; STG.tier = tier;
  /* pixel ratio: capped (phones 1.5, desktops 2, software 1), then lowered by the frame-time governor if frames run long */
  let qDpr = 1;
  const dprOf = () => Math.max(1, Math.min(tier === 'lo' ? 1 : phone() ? 1.5 : 2, W_.devicePixelRatio || 1) * qDpr); // never below one pixel per CSS pixel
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
      bloom = new T3.UnrealBloomPass(new T3.Vector2(256, 256), tier === 'hi' ? .75 : .42, tier === 'hi' ? .55 : .4, .16); comp.addPass(bloom);
      /* selective bloom without a second pass: every opaque surface writes 1 + its glow into alpha (the half-float target keeps values
         over 1). Glow = emissive light for lit materials, saturated colour for unlit ones (dislocations, drips, wrong bonds). The bloom's
         high-pass keys on that, so only things that are meant to glow bloom: no haze off white ceramic or bright highlights. */
      bloom.materialHighPassFilter.fragmentShader = 'uniform sampler2D tDiffuse;uniform vec3 defaultColor;uniform float defaultOpacity;uniform float luminosityThreshold;uniform float smoothWidth;varying vec2 vUv;void main(){vec4 t=texture2D(tDiffuse,vUv);float a=smoothstep(luminosityThreshold,luminosityThreshold+smoothWidth,t.a-1.);gl_FragColor=vec4(max(t.rgb,vec3(0.))*a,1.);}';
      bloom.highPassUniforms.smoothWidth.value = .28; bloom.materialHighPassFilter.needsUpdate = true;
      if (type === T3.UnsignedByteType) bloom.enabled = false;
      glowKey();
      { const bm = bloom.materialCopy; bm.blending = T3.CustomBlending; bm.blendEquation = T3.AddEquation; bm.blendSrc = T3.SrcAlphaFactor; bm.blendDst = T3.OneFactor; bm.blendSrcAlpha = T3.ZeroFactor; bm.blendDstAlpha = T3.OneFactor; bm.blendEquationAlpha = T3.AddEquation; }
      fin = new T3.ShaderPass(FinalShader); comp.addPass(fin);
    } catch (e) { errlog.push('composer: ' + e.message); comp = null; R.toneMapping = T3.ACESFilmicToneMapping; }
  }

  function glowKey() {
    const STDK = 'if(gl_FragColor.a>.999)gl_FragColor.a=1.+dot(max(totalEmissiveRadiance,vec3(0.)),vec3(.2126,.7152,.0722));';
    const BASK = '{vec3 oc=max(outgoingLight,vec3(0.));float mx=max(oc.r,max(oc.g,oc.b)),mn=min(oc.r,min(oc.g,oc.b));float sg=mx>1e-4?(mx-mn)/mx:0.;if(gl_FragColor.a>.999)gl_FragColor.a=1.+dot(oc,vec3(.2126,.7152,.0722))*sg*sg;}';
    const done = new Set();
    scene.traverse(o => [].concat(o.material || []).forEach(m => {
      if (done.has(m) || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial)) return; done.add(m);
      const prev = m.onBeforeCompile, code = m.isMeshStandardMaterial ? STDK : BASK;
      m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + code); };
      const k0 = m.customProgramCacheKey && m.hasOwnProperty('customProgramCacheKey') ? m.customProgramCacheKey() : 'std'; m.customProgramCacheKey = () => k0 + '|glow';
    }));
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

  /* ---------- overlays: leaders, reticle, legend, zoom box, breadcrumb ---------- */
  const leader = $('#leader');
  let leg = $('#stLeg'); if (!leg) { leg = h('div', { id: 'stLeg', 'aria-hidden': 'true' }); $('#stage').appendChild(leg); }
  leg.addEventListener('click', () => { if (isPhone()) leg.classList.toggle('open'); });
  let crumb = $('#crumb'); if (!crumb) { crumb = h('button', { id: 'crumb', 'aria-label': 'Zoom back out' }); $('#stage').appendChild(crumb); }
  crumb.addEventListener('click', () => { const k = Math.round(STG.z); if (k > 0) goStop(k - 1); });
  let legKey = '', crumbKey = '';
  const toScreen = (wp) => { const p = wp.clone().project(cam), r = cv.getBoundingClientRect(); return [(p.x + 1) / 2 * r.width, (1 - p.y) / 2 * r.height, p.z]; };
  /* things a label must not sit on: chrome over the stage, re-measured a few times a second */
  let obsT = 0, OBS = [];
  function obstacles() {
    const t = now(); if (t - obsT < 250) return OBS; obsT = t; OBS = [];
    const add = (el, pad) => { if (!el) return; const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; const cs = getComputedStyle(el); if (cs.display === 'none' || +cs.opacity < .05) return; OBS.push([r.left - pad, r.top - pad, r.right + pad, r.bottom + pad]); };
    ['#scalebar .bar', '#scalebar .len', '#scalebar .cmp'].forEach(s => { const e = $(s); if (e && e.textContent !== '' || s.endsWith('bar')) add(e, 4); });
    const sb = $('#scalebar'); if (sb && +getComputedStyle(sb).opacity < .05) OBS = [];
    if (leg.classList.contains('on')) add(leg, 6);
    if (crumb.classList.contains('on')) add(crumb, 6);
    add($('#top .top-l'), 4); add($('#top .top-r'), 4);
    return OBS;
  }
  const ovl = (r, list) => { let s = 0; for (const o of list) s += Math.max(0, Math.min(r[2], o[2]) - Math.max(r[0], o[0])) * Math.max(0, Math.min(r[3], o[3]) - Math.max(r[1], o[1])); return s; };
  /* place a w x hh box near (X,Y): try above, below, either side, stepping away; first clean spot wins */
  function place(X, Y, w, hh, side, sr, busy) {
    let best = null;
    for (const dy of [-46, 16, -72, 42, -98, 68, -124, 94, -150, 120]) for (const sd of [side, -side]) {
      let lx = sd > 0 ? X + 26 : X - 26 - w; lx = clamp(lx, sr.x + 6, sr.x + sr.w - w - 6);
      const ty = Y + dy, r = [lx, ty, lx + w, ty + hh];
      const out = Math.max(0, sr.y + 2 - ty) + Math.max(0, ty + hh - (sr.y + sr.h)) ;
      const sc = ovl(r, busy) + out * w * 4 + Math.abs(dy) * .5;
      if (!best || sc < best.sc) best = { r, sc };
      if (sc <= Math.abs(dy) * .5) return r;
    }
    return best.r;
  }
  const snaps = [];
  let settleT = 0, lastK = -1;
  function snap(k) {
    /* breadcrumb: a small crop of this level around the spot the next zoom dives into */
    if (k >= 5 || !L[k].A || STG.intro) return;
    try {
      const sr = safeRect(), [X, Y] = toScreen(L[k].A), dpr = R.getPixelRatio(), cw = Math.min(sr.w, sr.h * 1.6) * .8, ch = cw / 1.6;
      const x0 = clamp(X - cw / 2, 0, LAY.w - cw), y0 = clamp(Y - ch / 2, 0, LAY.h - ch);
      const c = snap.c || (snap.c = h('canvas')); c.width = 192; c.height = 120; const x = c.getContext('2d');
      x.fillStyle = '#12161c'; x.fillRect(0, 0, 192, 120); x.drawImage(cv, x0 * dpr, y0 * dpr, cw * dpr, ch * dpr, 0, 0, 192, 120);
      snaps[k] = { url: c.toDataURL('image/jpeg', .8), u: (X - x0) / cw, v: (Y - y0) / ch };
    } catch (e) {}
  }
  function drawCrumb(k, settled) {
    const s = snaps[k - 1], on = settled && k > 0 && !!s && S.mode === 'zoom' && !$('#app').classList.contains('intro');
    const key = on ? k + s.url.length + s.url.slice(-24) : '';
    if (key !== crumbKey) {
      crumbKey = key;
      if (on) { crumb.innerHTML = `<span class="ci" style="background-image:url(${s.url})"><i style="left:${(s.u * 100).toFixed(1)}%;top:${(s.v * 100).toFixed(1)}%"></i></span><span class="ct"><b>You are here</b><span>inside the ${ZN[k - 1].n.toLowerCase()}, ×${fmt(SCL[k - 1] / SCL[k])} closer</span></span>`; crumb.setAttribute('aria-label', 'Zoom back out to the ' + ZN[k - 1].n.toLowerCase()); }
      crumb.classList.toggle('on', on);
    }
  }
  function drawOverlays(z, settled) {
    const k = Math.round(z), sr = safeRect(), intro = $('#app').classList.contains('intro'); let out = '';
    const busy = obstacles().slice(), phoneSheet = isPhone() && S.mode === 'lesson' && S.detent > 0;
    const lab = settled && !phoneSheet ? (L[k].labels ? L[k].labels() : []) : [];
    const fs = isPhone() ? 12 : 14, cw = fs * .6;
    /* zoom box: a frame round the landing spot that swells to fill the screen as you dive in */
    if (!settled && !intro && z < 5) {
      const k0 = Math.min(4, Math.floor(z)), f = z - k0, A = L[k0].A;
      if (A) {
        const [X, Y] = toScreen(A.clone().multiplyScalar(1 - f)), side = Math.min(sr.w, sr.h) * .9 * Math.pow(L[k0].r || 10, f - 1);
        const al = sstep(0, .08, f) * (1 - sstep(.55, .9, f)) * (side < 6 ? 0 : 1);
        if (al > .01) { const hs = side / 2, c = Math.min(18, hs * .5); out += `<g class="zbox" style="opacity:${al.toFixed(3)}"><path d="M${X - hs},${Y - hs + c}V${Y - hs}H${X - hs + c}M${X + hs - c},${Y - hs}H${X + hs}V${Y - hs + c}M${X + hs},${Y + hs - c}V${Y + hs}H${X + hs - c}M${X - hs + c},${Y + hs}H${X - hs}V${Y + hs - c}"/>${hs > 30 ? `<text x="${X - hs}" y="${Y - hs - 8}">${ZN[k0 + 1].n.toLowerCase()} · ×${fmt(SCL[k0] / SCL[k0 + 1])}</text>` : ''}</g>`; }
      }
    }
    let ret = null, retBox = null;
    if (settled && S.mode === 'zoom' && k < 5 && !intro && L[k].A) {
      const a = L[k].reticle ? L[k].reticle() : null;
      if (a) { const [X, Y] = toScreen(a); if (X > sr.x && X < sr.x + sr.w && Y > sr.y && Y < sr.y + sr.h) { ret = [X, Y]; retBox = [X - 24, Y - 24, X + 24, Y + 24]; busy.push(retBox); } }
    }
    const items = lab.map(o => { const [X, Y, d] = toScreen(o.p); return { X, Y, t: isPhone() && o.ts ? o.ts : o.t, d, side: o.side || 1, kind: o.kind || '' }; }).filter(o => o.d < 1 && o.X > -50 && o.X < LAY.w + 50);
    items.forEach(o => busy.push([o.X - 6, o.Y - 6, o.X + 6, o.Y + 6]));
    items.sort((a, b) => a.Y - b.Y);
    items.forEach(o => {
      const maxW = Math.min(sr.w - 24, 340);
      let t = o.t; if (t.length * cw + 14 > maxW) t = t.split(':')[0];
      const w = Math.min(t.length * cw + 14, maxW), hh = fs + 9, r = place(o.X, o.Y, w, hh, o.side, sr, busy); busy.push([r[0] - 3, r[1] - 3, r[2] + 3, r[3] + 3]);
      const cy = (r[1] + r[3]) / 2, ex = o.X < r[0] ? r[0] : o.X > r[2] ? r[2] : o.X, ey = o.X < r[0] || o.X > r[2] ? cy : (o.Y < r[1] ? r[1] : r[3]);
      const mx = ex === o.X ? o.X : (o.X + ex) / 2;
      out += `<g class="ld ${o.kind}"><polyline points="${o.X.toFixed(1)},${o.Y.toFixed(1)} ${mx.toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}"/><circle cx="${o.X.toFixed(1)}" cy="${o.Y.toFixed(1)}" r="3.5"/><rect x="${r[0].toFixed(1)}" y="${r[1].toFixed(1)}" width="${w.toFixed(1)}" height="${hh}" rx="5"/><text x="${(r[0] + 7).toFixed(1)}" y="${(r[3] - 6).toFixed(1)}" style="font-size:${fs}px">${esc(t)}</text></g>`;
    });
    if (ret) {
      const [X, Y] = ret, t = 'next: ' + ZN[k + 1].n.toLowerCase(), w = t.length * 7.2 + 4, busy2 = busy.filter(b => b !== retBox);
      let best = null; for (const [dx, dy] of [[26, 14], [26, -30], [-26 - w, 14], [-26 - w, -30], [-w / 2, 30], [-w / 2, -46]]) { const r = [X + dx, Y + dy, X + dx + w, Y + dy + 16], sc = ovl(r, busy2) + (r[0] < sr.x || r[2] > sr.x + sr.w || r[1] < sr.y || r[3] > sr.y + sr.h ? 1e5 : 0); if (!best || sc < best.sc) best = { r, sc }; if (!sc) break; }
      out += `<g class="ret"><circle cx="${X}" cy="${Y}" r="14"/><path d="M${X - 22},${Y}h6M${X + 16},${Y}h6M${X},${Y - 22}v6M${X},${Y + 16}v6"/><text x="${best.r[0].toFixed(1)}" y="${(best.r[3] - 3).toFixed(1)}">${t}</text></g>`;
    }
    leader.innerHTML = out;
    const lg = settled && !intro && L[k].legend ? L[k].legend() : '';
    if (lg !== legKey) { legKey = lg; leg.innerHTML = lg; leg.classList.toggle('on', !!lg); obsT = 0; }
    if (L[k].legendLive && lg) L[k].legendLive(leg);
    drawCrumb(k, settled);
  }

  /* ---------- frame-time governor: drop the pixel ratio a step if frames keep running long ---------- */
  let ema = 16, slowT = 0, lastPerf = 0;
  function perf(t) {
    const d = t - (lastPerf || t); lastPerf = t; if (d <= 0 || d > 200) return;
    ema = ema * .94 + d * .06;
    if (ema > 30) { if (!slowT) slowT = t; else if (t - slowT > 2500 && qDpr > .55 && Math.min(phone() ? 1.5 : 2, W_.devicePixelRatio || 1) * qDpr > 1.01) { qDpr = Math.max(.5, qDpr - .2); lastSafe = ''; slowT = 0; ema = 18; } } else slowT = 0;
  }
  STG.perf = () => ({ ema, qDpr, dpr: R.getPixelRatio(), tier, GPU, tris: geoInfo[0], calls: geoInfo[1] });
  /* reduced motion can change while the page is open */
  try { const mq = W_.matchMedia('(prefers-reduced-motion: reduce)'); const on = () => { S.rm = mq.matches || SW.rm === '1'; $('#app').classList.toggle('rm', S.rm); }; mq.addEventListener ? mq.addEventListener('change', on) : mq.addListener(on); } catch (e) {}

  /* ---------- frame ---------- */
  let lastT = now(), lastSync = '', vis = true, lastSafe = '', T0 = now();
  D_.addEventListener('visibilitychange', () => { vis = !D_.hidden; lastPerf = 0; lastT = now(); });
  function fitDist() { const sr = safeRect(), H = LAY.h, t = Math.tan(cam.fov * Math.PI / 360); return Math.max(11 / (2 * t * (sr.w / H) * 0.92), 6.6 / (2 * t * (sr.h / H) * 0.92)); }
  function resize() {
    const sr = safeRect(), W = LAY.w, H = LAY.h, key = [W, H, sr.x, sr.y, sr.w, sr.h].join();
    if (key === lastSafe) return; lastSafe = key;
    const dpr = dprOf(); R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H;
    cam.setViewOffset(W, H, W / 2 - (sr.x + sr.w / 2), H / 2 - (sr.y + sr.h / 2), W, H); cam.updateProjectionMatrix();
    if (comp) { comp.setPixelRatio(dpr); comp.setSize(W, H); bloom.resolution.set(Math.round(W * dpr / 2), Math.round(H * dpr / 2)); fin.uniforms.uRes.value.set(W * dpr, H * dpr); }
  }
  function sync() {
    const key = [S.hi.join(), S.fam, S.mode, S.cool, S.coat, S.grain, S.weak, S.tbc, S.gpf, S.order, S.colBy, S.proc, S.aged, S.l4slice, S.l5cell, S.xray, S.cue, S.raft, S.slip, S.procSel, S.cast].join('|');
    if (key === lastSync) return; lastSync = key;
    L.forEach(l => l.sync && safe('sync', l.sync));
  }
  STG.listeners.push(() => { lastSync = ''; sync(); });
  const spin = { on: true };
  R.info.autoReset = false; let geoInfo = [0, 0];
  function drawLevels() {
    R.info.reset(); R.autoClear = false; R.setClearColor(0x000000, 0); R.clear(); // autoClear off: the incoming level is drawn over the outgoing one, not instead of it
    const z = STG.z, k = Math.min(4, Math.floor(z));
    const vis2 = L.map(l => l.outer.visible), inc = z >= 5 - 1e-6 ? -1 : k + 1;
    if (inc > 0 && vis2[inc]) { L[inc].outer.visible = false; R.render(scene, cam); R.clearDepth(); L.forEach((l, i) => l.outer.visible = i === inc); R.render(scene, cam); L.forEach((l, i) => l.outer.visible = vis2[i]); }
    else R.render(scene, cam);
    geoInfo = [R.info.render.triangles, R.info.render.calls];
  }
  function frame() {
    const t = now(), dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
    const covered = S.labOpen || (S.mode === 'lesson' && LAY.cls !== 'wide' && S.detent === 2);
    if (!vis || covered) { lastPerf = 0; return; }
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
    /* reduced motion: the camera, lens and dim jump to their targets instead of easing (DESIGN.md: nothing moves on its own) */
    const ek = S.rm ? 1 : 0;
    const fov = lerp(cam.fov, D.fov || 32, ek || (settled ? 0.12 : 0.08));
    if (Math.abs(fov - cam.fov) > 1e-3) { cam.fov = fov; cam.updateProjectionMatrix(); }
    dist = fitDist() * (D.zoom || 1);
    const dkey = dk + '|' + D.az.toFixed(2) + D.el.toFixed(2);
    if (dkey !== lastDefKey) { lastDefKey = dkey; userT = 0; }
    ctl.enabled = settled && S.mode !== 'lab' && !$('#app').classList.contains('intro');
    const sph = new T3.Spherical().setFromVector3(cam.position);
    if (!settled || userT === 0) {
      const tTh = D.az, tPh = Math.PI / 2 - D.el; let dTh = tTh - sph.theta; dTh = Math.atan2(Math.sin(dTh), Math.cos(dTh));
      sph.theta += dTh * (ek || 0.08); sph.phi = lerp(sph.phi, tPh, ek || 0.08); sph.radius = lerp(sph.radius, dist, ek || 0.15); cam.position.setFromSpherical(sph); cam.lookAt(0, 0, 0);
      ctl.update();
    } else { if (Math.abs(sph.radius - dist) > 1e-3) { sph.radius = lerp(sph.radius, dist, ek || 0.15); cam.position.setFromSpherical(sph); } ctl.update(); }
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
    if (fin) { fin.uniforms.uCx.value = LAY.cls === 'wide' && S.mode === 'zoom' ? .62 : .5; fin.uniforms.uDim.value = lerp(fin.uniforms.uDim.value, S.stageDim ? .32 : 1, ek || .1); }
    if (comp) comp.render(dt); else drawLevels();
    /* breadcrumb snapshot: once the view has rested on a level for a moment (same task as the render, so the buffer is still there) */
    if (settled && S.mode === 'zoom' && userT === 0) { if (kk !== lastK) { lastK = kk; settleT = t; } else if (settleT && t - settleT > 900) { settleT = 0; snap(kk); } } else if (!settled) lastK = -1;
    drawOverlays(z, settled);
    perf(t);
  }
  try { R.compile(scene, cam); } catch (e) { return null; }
  sync();
  return { frame, R, scene, cam, L, get comp() { return comp; }, get bloom() { return bloom; } };
}
