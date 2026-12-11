/* ================================================================
   05 scene runtime: camera poses and framing, flights, picking,
   material state (focus, heat, tint, fades), explode, renderers
   (WebGL + composer, or the Canvas 2D proof renderer)
   ================================================================ */
const POSE = {
  over: { t: [-0.25, 0, 0], az: 22, el: 12, w: 10.4, h: 5.2 },
  overP: { t: [-0.35, 0, 0], az: 30, el: 10, w: 9.4, h: 5.2 },
  intro: { t: [-4.2, 0, 0], az: 80, el: 4, w: 5.4, h: 5.4 },
  stops: [
    { t: [-4.3, 0, 0], az: 60, el: 8, w: 5.4, h: 5.0 },
    { t: [-3.0, 0.35, 0], az: 30, el: 12, w: 4.8, h: 4.6 },
    { t: [-1.35, 0.5, 0], az: 14, el: 15, w: 4.6, h: 2.6 },
    { t: [0.5, 0.5, 0], az: 10, el: 15, w: 3.9, h: 2.7 },
    { t: [1.9, 0.55, 0], az: -14, el: 14, w: 4.3, h: 2.8 },
    { t: [3.3, 0, 0], az: -56, el: 9, w: 5.2, h: 4.4 },
    { t: [-0.5, 0, 0], az: 4, el: 16, w: 8.2, h: 3.2 },
    { t: [-2.6, -1.25, 1.55], az: 14, el: -6, w: 2.6, h: 2.0 }
  ]
};
const ANCHORS = [[-4.75, 2.00, 0], [-3.50, 1.50, .05], [-1.00, .80, 0], [.50, .92, 0], [2.00, 1.06, 0], [3.80, .34, 0], [.20, .11, 0], [-2.60, -1.36, 1.74]];
const ANCHOR_GRP = ['gInlet', 'gFan', 'gHPC', 'gComb', 'gLPT', 'gNozzle', 'gShaft', 'gCtl'];
/* teardown key poses (B4): t is in world space, after the stack's tip-up */
const XPOSE = {
  bench: { M: { t: [0.1, -0.55, 0], az: 28, el: 10, w: 20.4, h: 6.3 }, F: { t: [-0.2, -0.55, 0], az: 28, el: 10, w: 20.0, h: 6.3 } },
  stack: { M: { t: [-0.55, -0.5, 0], az: -38, el: 24, w: 5.3, h: 20.5 }, F: { t: [-0.55, -0.72, 0], az: -38, el: 24, w: 5.3, h: 20.5 } }
};
const TAN15 = Math.tan(15 * DEG);

function poseFor(st, safe) {
  const portrait = safe.w / safe.h < 1.1;
  if (st.stage === 'intro0') return POSE.intro;
  if (st.stage === 'stop' && st.stop != null) return POSE.stops[st.stop];
  return portrait ? POSE.overP : POSE.over;
}
function camParams(pose, safe, W, H) {
  const dist = Math.max(pose.h * H / (2 * safe.h * TAN15), pose.w * H / (2 * safe.w * TAN15));
  return { t: pose.t.slice(), az: pose.az, el: pose.el, dist, cx: safe.x + safe.w / 2, cy: safe.y + safe.h / 2 };
}
const dirOf = (az, el) => [-Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG)];

const CAM = { cur: null, home: null, flight: null, W: 800, H: 600, drift: { on: false, t0: 0, base: null }, lastInput: 0, userMoved: false };
function setCamera(cam, P) {
  const d = dirOf(P.az, P.el);
  cam.position.set(P.t[0] + d[0] * P.dist, P.t[1] + d[1] * P.dist, P.t[2] + d[2] * P.dist);
  cam.up.set(0, 1, 0); cam.lookAt(P.t[0], P.t[1], P.t[2]);
  applyOffset(cam, P.cx, P.cy);
}
function applyOffset(cam, cx, cy) {
  const W = CAM.W, H = CAM.H;
  cam.aspect = W / H;
  cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}
function readCamera(cam, target) {
  const v = cam.position.clone().sub(target), dist = v.length();
  return { t: [target.x, target.y, target.z], az: Math.atan2(-v.x, v.z) / DEG, el: Math.asin(clamp(v.y / dist, -1, 1)) / DEG, dist, cx: CAM.cur ? CAM.cur.cx : CAM.W / 2, cy: CAM.cur ? CAM.cur.cy : CAM.H / 2 };
}
function interpCam(a, b, k) {
  let daz = b.az - a.az; while (daz > 180) daz -= 360; while (daz < -180) daz += 360;
  return { t: [lerp(a.t[0], b.t[0], k), lerp(a.t[1], b.t[1], k), lerp(a.t[2], b.t[2], k)], az: a.az + daz * k, el: lerp(a.el, b.el, k), dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)), cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k) };
}

/* ---------- picking ---------- */
let ray = null;
function pickNDC(nx, ny, cam, st) {
  if (!E.built) return null;
  ray = ray || new T3.Raycaster();
  E.root.updateMatrixWorld(true);
  ray.setFromCamera(new T3.Vector2(nx, ny), cam);
  const st6 = st.stage === 'stop' && st.stop === 6;
  const xd = st.exploded || (st.xk || 0) > .12;
  const list = E.proxies.filter(p => (st6 ? p.userData.part === 'shafts' : true) && !(p.userData.cowl && xd) && !(p.userData.xonly && !xd));
  const hits = ray.intersectObjects(list, false);
  if (!hits.length) return null;
  if (xd) { const c = hits.find(h => h.object.userData.xpart === 'control'); if (c) return 'x:control'; const nl = hits.find(h => !h.object.userData.low); return 'x:' + (nl || hits[0]).object.userData.xpart; }
  const ctl = hits.find(h => h.object.userData.part === 'control');
  if (ctl) return 'control';
  const nonLow = hits.find(h => !h.object.userData.low);
  return nonLow ? nonLow.object.userData.part : 'shafts';
}
/* anchors are in the engine's own frame: go through the group (teardown offsets, the stack's tip-up) */
function anchorWorld(i, st) {
  const a = ANCHORS[i];
  if (!st.exploded && !(S.xk > 0) || !E.built) return a.slice();
  return localToWorldIn(ANCHOR_GRP[i], a);
}
const localToWorldIn = (g, p) => { const G = E.groups[g]; G.updateMatrixWorld(true); const v = new T3.Vector3(p[0], p[1], p[2]).applyMatrix4(G.matrixWorld); return [v.x, v.y, v.z]; };
function project(cam, p) {
  const v = new T3.Vector3(p[0], p[1], p[2]).project(cam);
  return { x: (v.x + 1) / 2 * CAM.W, y: (1 - v.y) / 2 * CAM.H, z: v.z, ok: v.z > -1 && v.z < 1 };
}

/* ---------- per-frame material state ---------- */
const HEATBASE = { c: null };
const TINT = { LP: null, HP: null };
const tmpC = { a: null, b: null };
function updateMaterials(dt, st, hoverPart, glow, force) {
  if (!HEATBASE.c) { HEATBASE.c = col('#14171c'); TINT.LP = col('#7fb2ff'); TINT.HP = col('#ffb14a'); tmpC.a = new T3.Color(); tmpC.b = new T3.Color(); E.accentC = col('#ff4f00'); }
  const inStop = st.stage === 'stop' && st.stop != null;
  const focus = inStop ? PARTS[st.stop] : null;
  const st6 = inStop && st.stop === 6, st7 = inStop && st.stop === 7;
  const rate = (ms) => force ? 1 : 1 - Math.exp(-dt * 1000 / ms * 3);
  const xk = XS.k > 0 ? XS.k : 0, xsel = st.exploded && st.xsel ? XP[st.xsel] : null;
  const xTint = st.xspool ? XWIN(xk, .12, .30) : 0, xHov = st.exploded && APP.xhover ? XP[APP.xhover] : null;
  let busy = false;
  E.mats.forEach(rec => {
    const k = rec.k, m = rec.m;
    const tDim = xsel ? (xsel.grps.includes(rec.grp) ? 1 : .3) : (inStop && !st6 && rec.part !== focus) ? .55 : 1;
    const tHeat = st.heat ? 1 : 0;
    const tHov = xk > 0 ? (xHov && xHov.grps.includes(rec.grp) && xsel !== xHov ? 1 : 0) : hoverPart && hoverPart === rec.part && !(inStop && focus === rec.part) ? 1 : 0;
    const kTint = xk > 0 && rec.spool ? xTint : null;
    const tTint = kTint != null ? kTint : st6 && rec.spool ? 1 : 0;
    const hideStatic = st6 && rec.role !== 'rotor' && rec.role !== 'bearing' && !(rec.part === 'shafts');
    /* k-driven fades follow k exactly (no smoothing), so scrubbing and the pure-function rule hold */
    const kFade = xk > 0 && rec.grp && XS.op[rec.grp] != null && XS.op[rec.grp] < 1 ? XS.op[rec.grp] : (xk > 0 && rec.grp === 'gCowls' ? 0 : null);
    const tFade = kFade != null ? kFade : hideStatic ? 0 : 1;
    const old = k.dim + k.heat * 3 + k.hov * 7 + k.tint * 11 + k.fade * 13;
    k.dim = lerp(k.dim, tDim, rate(xsel || k.dim < .5 ? 300 : 400)); k.heat = lerp(k.heat, tHeat, rate(500)); k.hov = lerp(k.hov, tHov, rate(120));
    k.tint = kTint != null ? kTint : lerp(k.tint, tTint, rate(400));
    k.fade = kFade != null ? kFade : lerp(k.fade, tFade, rate(st6 || tFade ? 400 : 300));
    [['dim', tDim], ['heat', tHeat], ['hov', tHov], ['tint', tTint], ['fade', tFade]].forEach(([n, t]) => { if (Math.abs(k[n] - t) < .004) k[n] = t; else busy = true; });
    const changed = force || Math.abs(old - (k.dim + k.heat * 3 + k.hov * 7 + k.tint * 11 + k.fade * 13)) > 1e-5 || rec.ek || rec.part === 'control';
    if (!changed) return;
    const c = tmpC.a.copy(rec.base);
    c.lerp(HEATBASE.c, k.heat);
    if (rec.spool) c.lerp(TINT[rec.spool], k.tint);
    c.multiplyScalar(k.dim);
    m.color.copy(c);
    m.metalness = lerp(rec.baseM, 0, k.heat); m.roughness = lerp(rec.baseR, .8, k.heat);
    m.envMapIntensity = rec.env * Math.max(.15, 0.5 + 0.5 * (k.dim - .55) / .45) * (1 - .7 * k.heat);
    const e = m.emissive.setRGB(0, 0, 0);
    if (rec.e) {
      let I = rec.ek * glow;
      if (rec.key === 'status') I = rec.ek * (st7 ? (0.7 + 0.5 * Math.sin(now() / 260)) : .8);
      e.add(tmpC.b.copy(rec.e).multiplyScalar(I));
    }
    if (rec.key === 'harness' && st7) e.add(tmpC.b.copy(E.accentC).multiplyScalar(.35));
    if (k.heat > 0) { const r = rampRGB(rec.heatT); e.add(tmpC.b.setRGB(...r.map(v => v / 255)).convertSRGBToLinear().multiplyScalar(.9 * k.heat)); }
    if (k.hov > 0) e.add(tmpC.b.copy(E.accentC).multiplyScalar(.10 * k.hov));
    if (k.tint > 0 && rec.spool) e.add(tmpC.b.copy(TINT[rec.spool]).multiplyScalar(.25 * k.tint * k.dim));
    m.emissiveIntensity = 1;
    const vis = k.fade > .01;
    if (m.visible !== vis) m.visible = vis;
    const tr = k.fade < .999;
    if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
    m.opacity = k.fade; m.depthWrite = k.fade > .5;
  });
  E.matBusy = busy;
}
let heatOn = false, heatTh = -1;
function updateBladeHeat(st, th) {
  const want = !!st.heat;
  const hk = th + 7 * (PH.k || 0) + 50 * (PH.ver || 0);
  if (want === heatOn && (!want || Math.abs(hk - heatTh) < .02)) return;
  E.blades.forEach(im => {
    const ud = im.userData;
    if (want) {
      if (!ud.heatMat) ud.heatMat = new T3.MeshBasicMaterial({ color: 0xffffff, toneMapped: true });
      im.material = ud.heatMat;
      const c = new T3.Color();
      ud.inst.forEach((o, i) => {
        const T = o.row ? coreTempAt(o.row.x, th) : (ud.part === 'fan' ? bypassTempAt(0, th) : 15);
        const r = rampRGB(tOfT(T)); c.setRGB(r[0] / 255, r[1] / 255, r[2] / 255).convertSRGBToLinear(); im.setColorAt(i, c);
      });
    } else {
      im.material = ud.metal;
      const w = new T3.Color(1, 1, 1); ud.inst.forEach((o, i) => im.setColorAt(i, w));
    }
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });
  heatOn = want; heatTh = hk;
}
/* ---------- the teardown (B4): every position is a pure function of k and the layout ---------- */
const XS = { k: -1, orient: null, op: {} };
function applyTeardown(k, orient) {
  if (!E.built) return;
  k = clamp(k || 0, 0, 1);
  GROUPS.forEach(g => { const G = E.groups[g]; if (!G) return; const o = xOffset(g, k, orient); G.position.set(o.p[0], o.p[1], o.p[2]); XS.op[g] = o.o; });
  E.root.rotation.z = orient === 'stack' ? -Math.PI / 2 * XWIN(k, 0, .18) : 0;
  E.root.updateMatrixWorld(true);
  XS.k = k; XS.orient = orient;
}
/* the camera as a function of k (while the user has not orbited) */
function xCamParams(k, orient, xs, home, W, H) {
  const P = XPOSE[orient], M = camParams(P.M, xs, W, H);
  if (k < .18) return home ? interpCam(home, M, easeIO(k / .18)) : M;
  if (k <= .55) return M;
  return interpCam(M, camParams(P.F, xs, W, H), easeIO((k - .55) / .45));
}
/* a selected part's close-up pose and the rectangle it is fitted into */
function xSelPose(id, orient, W, H, cls) {
  const p = XP[id], b = E.xbox[id];
  const G = E.groups[p.grps[0]]; G.updateMatrixWorld(true);
  const c = b.getCenter(new T3.Vector3()).applyMatrix4(G.matrixWorld);
  let len = p.x[1] - p.x[0], r = p.r;
  if (id === 'control') { r = .35; len = 1.9; }
  if (orient === 'stack') {
    const fit = cls === 'phone' ? { x: 8, y: 60, w: W - 16, h: .54 * H - 68 } : { x: 24, y: 72, w: W - 48 - (cls === 'wide' && S.layer === 'course' ? Math.min(600, W * .46) : 0), h: H - 72 - 350 };
    return { pose: { t: [c.x, c.y, c.z], az: -38, el: 24, w: 2 * r + .8, h: len * Math.cos(24 * DEG) + 2 * r * Math.sin(24 * DEG) + .8 }, fit };
  }
  const az = id === 'nozzle' ? -30 : 38;
  return { pose: { t: [c.x, c.y, c.z], az, el: 16, w: len * Math.cos(38 * DEG) + 2 * r * Math.sin(38 * DEG) + .6, h: 2 * r * 1.05 + .5 }, fit: { x: 24, y: 72, w: W - 472, h: H - 72 - 132 } };
}
/* the close-up camera: fit the pose, then measure the part's projected silhouette and correct scale and centre,
   since perspective makes a long part's near end bigger than the pose box assumes */
function xSelCam(id, orient, W, H, cls) {
  const sp = xSelPose(id, orient, W, H, cls), f = sp.fit;
  let P = camParams(sp.pose, f, W, H);
  const cam = new T3.PerspectiveCamera(30, W / H, .1, 200), sv = { W: CAM.W, H: CAM.H };
  CAM.W = W; CAM.H = H;
  for (let i = 0; i < 3; i++) {
    setCamera(cam, P);
    const B = partSilBox(id, cam, W, H); if (!B) break;
    const s = Math.max((B.x1 - B.x0) / f.w, (B.y1 - B.y0) / f.h);
    if (s > .92 || s < .78) P.dist *= s / .85;
    setCamera(cam, P);
    const C = partSilBox(id, cam, W, H);
    P.cx += f.x + f.w / 2 - C.cx; P.cy += f.y + f.h / 2 - C.cy;
  }
  CAM.W = sv.W; CAM.H = sv.H;
  return { P, fit: f };
}
/* projected screen box of a teardown part (uses the current group transforms) */
function partScreenBox(id, cam, W, H) {
  const p = XP[id], b = E.xbox[id]; if (!b || b.isEmpty()) return null;
  const G = E.groups[p.grps[0]]; G.updateMatrixWorld(true);
  const v = new T3.Vector3(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < 8; i++) {
    v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(G.matrixWorld).project(cam);
    const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return { x0, x1, y0, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}
/* tighter silhouette box: sample the part's revolved outline (axis and rim circles) instead of the bounding box corners */
function partSilBox(id, cam, W, H) {
  const p = XP[id], b = E.xbox[id]; if (!b || b.isEmpty()) return null;
  if (id === 'control') return partScreenBox(id, cam, W, H);
  const G = E.groups[p.grps[0]]; G.updateMatrixWorld(true);
  const v = new T3.Vector3(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const r = Math.max(Math.abs(b.max.y), Math.abs(b.min.y), Math.abs(b.max.z), Math.abs(b.min.z));
  [b.min.x, b.max.x].forEach(x => { for (let i = 0; i < 24; i++) { const ph = 2 * Math.PI * i / 24; v.set(x, r * Math.cos(ph), r * Math.sin(ph)).applyMatrix4(G.matrixWorld).project(cam); const X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } });
  return { x0, x1, y0, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

/* ---------- breath annulus at x ---------- */
function breathRings(x) {
  if (x < -3.78) { const lo = x < -4.45 ? 0 : radiusAt('spinner', x); const hi = x < -4.25 ? 1.86 : radiusAt('fanCaseIn', x); return [lo, hi, 0, 0, tOfT(15), 0]; }
  if (x < -2.98) return [x < -3.25 ? radiusAt('fanHub', x) : radiusAt('coreInner', x), radiusAt('fanCaseIn', x), 0, 0, 0, 0];
  if (x <= 0.6) return [radiusAt('coreInner', x), radiusAt('coreOuter', x), radiusAt('coreCowlOut', x), radiusAt('fanCaseIn', x), 0, 0];
  if (x <= 3.3) return [x <= 2.7 ? radiusAt('coreInner', x) : radiusAt('plug', x), radiusAt('coreOuter', x), 0, 0, 0, 0];
  return [radiusAt('plug', x), .96 + .03 * (x - 3.3), 0, 0, 0, 0];
}

/* ---------- WebGL renderer + composer ---------- */
const GL = { r: null, composer: null, bloom: null, final: null, pmrem: null, ok: false, lost: false };
const FinalShader = {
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
};
function makeRenderer(canvas, tier) {
  const useComposer = tier !== 'low' && T3.EffectComposer && T3.RenderPass && T3.UnrealBloomPass && T3.ShaderPass;
  const r = new T3.WebGLRenderer({ canvas, antialias: !useComposer, alpha: false, powerPreference: 'high-performance' });
  r.outputEncoding = T3.sRGBEncoding;
  r.physicallyCorrectLights = false;
  r.setClearColor(0x0c0f14, 1);
  GL.r = r;
  GL.isGL2 = !!(r.capabilities && r.capabilities.isWebGL2);
  return { r, useComposer };
}
function setupComposer(scene, cam, tierName, w, h, dpr) {
  disposeComposer();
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
  const fin = new T3.ShaderPass(FinalShader);
  fin.uniforms.uRes.value = new T3.Vector2(w * dpr, h * dpr); fin.uniforms.uCenter.value = new T3.Vector2(w * dpr / 2, h * dpr / 2);
  c.addPass(fin);
  r.toneMapping = T3.NoToneMapping;
  GL.composer = c; GL.bloom = bloom; GL.final = fin; GL.bloomDiv = div;
}
function disposeComposer() {
  if (!GL.composer) return;
  try { GL.composer.renderTarget1.dispose(); GL.composer.renderTarget2.dispose(); GL.bloom.dispose && GL.bloom.dispose(); } catch (e) {}
  GL.composer = null; GL.bloom = null; GL.final = null;
  if (GL.r) { GL.r.toneMapping = T3.ACESFilmicToneMapping; GL.r.toneMappingExposure = 1.05; }
}
/* compile each custom shader in isolation; hide whatever fails instead of blanking the page */
function checkShaders(cam) {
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
  const fx = E.fx;
  [['ribbons', fx.ribbons, 0], ['breath', fx.breath, 0], ['flame', fx.flame, 1], ['plumeCore', fx.plumeCore, 0], ['plumeBy', fx.plumeBy, 0], ['backdrop', fx.backdrop, 0]].forEach(([n, mesh, inst]) => {
    if (!mesh) return;
    if (!test(mesh.material, mesh.geometry, inst, n)) { mesh.visible = false; mesh.userData.broken = true; }
  });
  if (GL.final) {
    const pm = new T3.ShaderMaterial({ uniforms: T3.UniformsUtils.clone(FinalShader.uniforms), vertexShader: FinalShader.vertexShader, fragmentShader: FinalShader.fragmentShader });
    if (!test(pm, new T3.PlaneGeometry(1, 1), 0, 'final')) disposeComposer();
  }
  return bad;
}

/* ---------- the Canvas 2D proof renderer (§7.3 tool 1) ---------- */
function proofRender(ctx, W, H, dpr, cam, opts) {
  opts = opts || {};
  const t0 = now();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createRadialGradient(CAM.cur ? CAM.cur.cx : W / 2, CAM.cur ? CAM.cur.cy : H / 2, 0, W / 2, H / 2, Math.max(W, H) * .75);
  g.addColorStop(0, '#262d38'); g.addColorStop(.55, '#11151b'); g.addColorStop(1, '#0c0f14');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  cam.updateMatrixWorld(); E.root.updateMatrixWorld(true);
  const VP = new T3.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
  const Ld = new T3.Vector3(-6, 8, 7).normalize(), Rd = new T3.Vector3(6, 4, -8).normalize();
  /* taken apart, the parts face every way: a soft headlight keeps the far sides readable */
  const Cd = new T3.Vector3(); cam.getWorldDirection(Cd).negate(); const hl = S.xk > 0 ? .24 : 0;
  let cap = 600000, n = 0;
  const SX = new Float32Array(cap * 6), DZ = new Float32Array(cap), CR = new Uint32Array(cap), AL = new Float32Array(cap);
  const M = new T3.Matrix4(), IM = new T3.Matrix4();
  const visible = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const lin2s = v => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055));
  const ic = new T3.Color();
  E.root.traverse(o => {
    if (!o.isMesh || o.userData.proxy || o.userData.fx || !visible(o)) return;
    const geo = o.geometry, pos = geo.attributes.position.array, idx = geo.index ? geo.index.array : null, vcol = geo.attributes.color ? geo.attributes.color.array : null;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (mats.some(m => m.isShaderMaterial)) return;
    const groups = geo.groups.length ? geo.groups : [{ start: 0, count: idx ? idx.length : pos.length / 3, materialIndex: 0 }];
    const instN = o.isInstancedMesh ? o.count : 1;
    const nv = pos.length / 3;
    const wp = new Float32Array(nv * 3), cp = new Float32Array(nv * 4);
    for (let ii = 0; ii < instN; ii++) {
      if (o.isInstancedMesh) { o.getMatrixAt(ii, IM); M.multiplyMatrices(o.matrixWorld, IM); } else M.copy(o.matrixWorld);
      const e = M.elements;
      for (let v = 0; v < nv; v++) {
        const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
        const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
        wp[v * 3] = X; wp[v * 3 + 1] = Y; wp[v * 3 + 2] = Z;
        cp[v * 4] = VP[0] * X + VP[4] * Y + VP[8] * Z + VP[12]; cp[v * 4 + 1] = VP[1] * X + VP[5] * Y + VP[9] * Z + VP[13];
        cp[v * 4 + 2] = VP[2] * X + VP[6] * Y + VP[10] * Z + VP[14]; cp[v * 4 + 3] = VP[3] * X + VP[7] * Y + VP[11] * Z + VP[15];
      }
      let iR = 1, iG = 1, iB = 1;
      if (o.isInstancedMesh && o.instanceColor) { o.getColorAt(ii, ic); iR = ic.r; iG = ic.g; iB = ic.b; }
      groups.forEach(gr => {
        const mat = mats[gr.materialIndex] || mats[0];
        if (!mat || mat.visible === false) return;
        const em = mat.emissive ? [mat.emissive.r * (mat.emissiveIntensity || 1), mat.emissive.g * (mat.emissiveIntensity || 1), mat.emissive.b * (mat.emissiveIntensity || 1)] : [0, 0, 0];
        const basic = mat.isMeshBasicMaterial, op = mat.transparent ? mat.opacity : 1;
        for (let t = gr.start; t < gr.start + gr.count; t += 3) {
          const a = idx ? idx[t] : t, b = idx ? idx[t + 1] : t + 1, c = idx ? idx[t + 2] : t + 2;
          const wa = cp[a * 4 + 3], wb = cp[b * 4 + 3], wc = cp[c * 4 + 3];
          if (wa < .1 || wb < .1 || wc < .1) continue;
          const ax = (cp[a * 4] / wa + 1) * .5 * W, ay = (1 - cp[a * 4 + 1] / wa) * .5 * H;
          const bx = (cp[b * 4] / wb + 1) * .5 * W, by = (1 - cp[b * 4 + 1] / wb) * .5 * H;
          const cx = (cp[c * 4] / wc + 1) * .5 * W, cy = (1 - cp[c * 4 + 1] / wc) * .5 * H;
          const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
          if (area >= 0) continue; /* back face (screen y is down) */
          const ux = wp[b * 3] - wp[a * 3], uy = wp[b * 3 + 1] - wp[a * 3 + 1], uz = wp[b * 3 + 2] - wp[a * 3 + 2];
          const vx = wp[c * 3] - wp[a * 3], vy = wp[c * 3 + 1] - wp[a * 3 + 1], vz = wp[c * 3 + 2] - wp[a * 3 + 2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let sh = basic ? 1 : .30 + .70 * Math.max(0, nx * Ld.x + ny * Ld.y + nz * Ld.z) + .25 * Math.max(0, nx * Rd.x + ny * Rd.y + nz * Rd.z);
          if (hl && !basic) sh += hl * Math.max(0, nx * Cd.x + ny * Cd.y + nz * Cd.z);
          if (!basic && mat.metalness > .5) sh = .22 + .9 * Math.max(0, nx * Ld.x + ny * Ld.y + nz * Ld.z) + .35 * Math.max(0, nx * Rd.x + ny * Rd.y + nz * Rd.z) + .12 * Math.max(0, ny);
          let r = mat.color.r * iR, gg = mat.color.g * iG, bb = mat.color.b * iB;
          if (vcol && mat.vertexColors) { r *= (vcol[a * 3] + vcol[b * 3] + vcol[c * 3]) / 3; gg *= (vcol[a * 3 + 1] + vcol[b * 3 + 1] + vcol[c * 3 + 1]) / 3; bb *= (vcol[a * 3 + 2] + vcol[b * 3 + 2] + vcol[c * 3 + 2]) / 3; }
          r = Math.min(1, r * sh + em[0]); gg = Math.min(1, gg * sh + em[1]); bb = Math.min(1, bb * sh + em[2]);
          if (n >= cap) return;
          const k = n * 6; SX[k] = ax; SX[k + 1] = ay; SX[k + 2] = bx; SX[k + 3] = by; SX[k + 4] = cx; SX[k + 5] = cy;
          DZ[n] = (wa + wb + wc) / 3; CR[n] = (lin2s(r) << 16) | (lin2s(gg) << 8) | lin2s(bb); AL[n] = op; n++;
        }
      });
    }
  });
  const order = new Uint32Array(n); for (let i = 0; i < n; i++) order[i] = i;
  order.sort((a, b) => DZ[b] - DZ[a]);
  ctx.lineJoin = 'round'; ctx.lineWidth = .6;
  for (let q = 0; q < n; q++) {
    const i = order[q], k = i * 6, c = CR[i];
    const s = '#' + (c | 0x1000000).toString(16).slice(1);
    ctx.globalAlpha = AL[i];
    ctx.fillStyle = s; ctx.strokeStyle = s;
    ctx.beginPath(); ctx.moveTo(SX[k], SX[k + 1]); ctx.lineTo(SX[k + 2], SX[k + 3]); ctx.lineTo(SX[k + 4], SX[k + 5]); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  /* additive effects as simple strokes */
  ctx.globalCompositeOperation = 'lighter';
  const pj = (x, y, z) => { const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; if (w < .1) return null; return [((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w + 1) * .5 * W, (1 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w) * .5 * H]; };
  const fx = E.fx;
  if (fx.ribbons && visible(fx.ribbons) && !fx.ribbons.userData.broken) {
    const p = fx.ribbons.geometry.attributes.position.array, cr = fx.ribbons.geometry.attributes.aCore.array; const NP = 72; const NR = p.length / 3 / (NP * 2);
    ctx.lineWidth = 1.2;
    for (let i = 0; i < NR; i++) {
      for (let k = 0; k < NP - 1; k++) {
        const v = (i * NP + k) * 2, x = (p[v * 3] + p[v * 3 + 3]) / 2, y = (p[v * 3 + 1] + p[v * 3 + 4]) / 2, z = (p[v * 3 + 2] + p[v * 3 + 5]) / 2;
        const ph = (Math.atan2(z, y) / DEG + 360) % 360; const core = cr[v] > .5;
        if (ph > (core ? 102 : 148) && x > (core ? -3.2 : -4.3) && x < (core ? 3.3 : 0.6)) continue;
        const a = pj(x, y, z), b = pj((p[v * 3 + 6] + p[v * 3 + 9]) / 2, (p[v * 3 + 7] + p[v * 3 + 10]) / 2, (p[v * 3 + 8] + p[v * 3 + 11]) / 2); if (!a || !b) continue;
        const T = core ? coreTempAt(x, S.throttle) : bypassTempAt(x, S.throttle);
        if (i % 2) continue; ctx.strokeStyle = rampCSS(tOfT(T), .12); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
    }
  }
  if (fx.breath && fx.breath.visible) {
    const x = fx.breath.position.x, u = fx.breath.material.uniforms; const R = [[u.uR.value.x, u.uR.value.y, u.uT.value.x], [u.uR.value.z, u.uR.value.w, u.uT.value.y]];
    R.forEach(([a, b, t]) => { if (b <= a) return; ctx.strokeStyle = rampCSS(t, .7); ctx.lineWidth = 2; [a, b].forEach(r => { ctx.beginPath(); for (let i = 0; i <= 64; i++) { const ph = 2 * Math.PI * i / 64; const q = pj(x, r * Math.cos(ph), r * Math.sin(ph)); if (q) i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); }); });
  }
  if (fx.flame && visible(fx.flame)) {
    const gl = U.glow.value; ctx.lineWidth = 3;
    (E.fuelPhis || []).slice(0, fx.flame.count).forEach(ph => {
      const pts = []; for (let i = 0; i <= 10; i++) { const x = .2 + .5 * i / 10, rr = .72; const q = pj(x + E.groups.gComb.position.x, rr * Math.cos(ph * DEG), rr * Math.sin(ph * DEG)); /* flames only show with the engine assembled */ if (q) pts.push(q); }
      if (pts.length < 2) return; ctx.strokeStyle = `rgba(255,154,60,${.6 * gl})`; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
    });
  }
  ctx.globalCompositeOperation = 'source-over';
  E.proofStats = { tris: n, ms: Math.round(now() - t0) };
  return E.proofStats;
}
