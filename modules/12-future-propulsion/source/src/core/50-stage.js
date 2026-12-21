/* ================================================================
   50 stage: one WebGLRenderer, one canvas, one rAF loop (§5.2).
   Scenes register with M12.scene(id, def). The stage builds them
   lazily, keeps one state object per scene, fits poses to the safe
   rectangle with setViewOffset (as the tree), projects labels, and
   falls back to each scene's draw2D() SVG when WebGL is missing.
   ================================================================ */
let T3 = null;
const DEG = Math.PI / 180;
const FOV = 30, TANH = Math.tan(FOV / 2 * DEG);
const TIERS = { high: { dpr: 2, bloom: true, k: 1 }, medium: { dpr: 1.5, bloom: false, k: .75 }, low: { dpr: 1, bloom: false, k: .45 } };
const ST = {
  mode: 'boot', // 'gl' | 'flat'
  r: null, scene: null, cam: null, composer: null, controls: null, canvas: null,
  active: null, built: {}, states: {}, roots: {},
  poseName: null, cur: null, flight: null, userMoved: false,
  dirty: true, labelIds: null, lastT: 0, frames: [], tierLocked: false, kbd: false
};
const STAGE = M12.stage = {};

/* ---------- shared materials for procedural scenes ---------- */
function makeMats() {
  const std = (c, m, r, o) => new T3.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r, envMapIntensity: 1 }, o || {}));
  return {
    ti: std(0x8a8f98, .85, .32), ni: std(0xb3aca0, .8, .36), steel: std(0x5b6068, .75, .4), comp: std(0x2b2f36, .3, .55),
    paint: std(0xd9d6cf, .15, .45), dark: std(0x1d2128, .5, .6), cut: std(0xff6a26, .1, .55, { emissive: 0x5a1800, emissiveIntensity: .6 }),
    orange: std(0xff4f00, .2, .4, { emissive: 0xff4f00, emissiveIntensity: .65 }),
    glass: new T3.MeshStandardMaterial({ color: 0xbfd6ff, metalness: .1, roughness: .1, transparent: true, opacity: .14, depthWrite: false, side: T3.DoubleSide }),
    add: c => new T3.MeshBasicMaterial({ color: c, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false }),
    std
  };
}

/* ---------- camera maths ---------- */
const dirOf = (az, el) => [-Math.cos(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.sin(az * DEG) * Math.cos(el * DEG)];
function camFor(pose, safe, W, H) {
  const dist = Math.max(pose.h * H / (2 * safe.h * TANH), pose.w * H / (2 * safe.w * TANH));
  return { t: pose.t.slice(), az: pose.az, el: pose.el, dist, cx: safe.x + safe.w / 2, cy: safe.y + safe.h / 2 };
}
function applyCam(P) {
  const cam = ST.cam; if (!cam) return;
  const d = dirOf(P.az, P.el);
  cam.position.set(P.t[0] + d[0] * P.dist, P.t[1] + d[1] * P.dist, P.t[2] + d[2] * P.dist);
  cam.up.set(0, 1, 0); cam.lookAt(P.t[0], P.t[1], P.t[2]);
  cam.aspect = LAY.W / LAY.H;
  cam.setViewOffset(LAY.W, LAY.H, LAY.W / 2 - P.cx, LAY.H / 2 - P.cy, LAY.W, LAY.H);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (ST.controls) { const c = ST.controls; c.target.set(P.t[0], P.t[1], P.t[2]); c.minDistance = Math.min(c.minDistance, P.dist * .6); c.maxDistance = Math.max(c.maxDistance, P.dist * 2.2); }
}
function readCam() {
  const c = ST.controls, cam = ST.cam; if (!c || !cam) return ST.cur;
  const v = cam.position.clone().sub(c.target), dist = v.length();
  return { t: [c.target.x, c.target.y, c.target.z], az: Math.atan2(v.z, -v.x) / DEG, el: Math.asin(clamp(v.y / dist, -1, 1)) / DEG, dist, cx: ST.cur ? ST.cur.cx : LAY.W / 2, cy: ST.cur ? ST.cur.cy : LAY.H / 2 };
}
function interpCam(a, b, k) {
  let daz = b.az - a.az; while (daz > 180) daz -= 360; while (daz < -180) daz += 360;
  return { t: [0, 1, 2].map(i => lerp(a.t[i], b.t[i], k)), az: a.az + daz * k, el: lerp(a.el, b.el, k), dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)), cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k) };
}
function resolvePose(name) {
  const sc = SCENES[ST.active]; if (!sc || !sc.poses) return null;
  let p = typeof sc.poseFor === 'function' ? sc.poseFor(name, ST.states[ST.active]) : sc.poses[name];
  if (!p) p = sc.poses[Object.keys(sc.poses)[0]];
  const portrait = LAY.safe.w / LAY.safe.h < 1.1;
  return portrait && p.p ? Object.assign({}, p, p.p) : p;
}
function fitTarget() { const p = resolvePose(ST.poseName); if (!p) return null; const c = camFor(p, LAY.safe, LAY.W, LAY.H); return p.fit === 'frame' ? fitFrame(c) : c; }
/* pose.fit === 'frame': refine a pose so the projected box of root.userData.frame fills the safe rectangle
   (never spilling under the caption or the instruments). Distance scales the size, the view offset moves it. */
let FIT_CAM = null;
function frameCorners() {
  const root = ST.roots[ST.active]; const f = root && root.userData.frame; if (!f || !T3) return null;
  root.updateMatrixWorld(true);
  if (typeof root.userData.framePts === 'function') { const p = root.userData.framePts(ST.poseName); if (p && p.length) return p.map(a => Array.isArray(a) ? new T3.Vector3(a[0], a[1], a[2]) : a); }
  const box = new T3.Box3().setFromObject(f); if (box.isEmpty()) return null;
  const pts = []; for (let i = 0; i < 8; i++) pts.push(new T3.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
  return pts;
}
function projBox(P, pts) {
  FIT_CAM = FIT_CAM || new T3.PerspectiveCamera(FOV, 1, .05, 400);
  const cam = FIT_CAM, d = dirOf(P.az, P.el);
  cam.aspect = LAY.W / LAY.H; cam.position.set(P.t[0] + d[0] * P.dist, P.t[1] + d[1] * P.dist, P.t[2] + d[2] * P.dist);
  cam.up.set(0, 1, 0); cam.lookAt(P.t[0], P.t[1], P.t[2]);
  cam.setViewOffset(LAY.W, LAY.H, LAY.W / 2 - P.cx, LAY.H / 2 - P.cy, LAY.W, LAY.H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const v = new T3.Vector3();
  for (const p of pts) { v.copy(p).project(cam); const x = (v.x + 1) / 2 * LAY.W, y = (1 - v.y) / 2 * LAY.H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, x1, y0, y1 };
}
function fitFrame(P) {
  if (ST.mode !== 'gl') return P;
  const pts = frameCorners(); if (!pts) return P;
  const s = LAY.safe, m = .92; P = Object.assign({}, P, { t: P.t.slice() });
  for (let it = 0; it < 4; it++) {
    const b = projBox(P, pts);
    const f = Math.max((b.x1 - b.x0) / (s.w * m), (b.y1 - b.y0) / (s.h * m));
    if (!isFinite(f) || f <= 0) break;
    P.dist *= f;
    const b2 = projBox(P, pts);
    P.cx += (s.x + s.w / 2) - (b2.x0 + b2.x1) / 2; P.cy += (s.y + s.h / 2) - (b2.y0 + b2.y1) / 2;
    if (Math.abs(f - 1) < .01) break;
  }
  return P;
}
STAGE.frameBox = () => { const pts = ST.mode === 'gl' && frameCorners(); return pts && ST.cur ? projBox(ST.cur, pts) : null; };
/* the subject changed size under a frame-fitted pose (e.g. the fan grew): follow it gently */
let frameSig = '', frameT = 0;
function watchFrame() {
  const p = resolvePose(ST.poseName); if (!p || p.fit !== 'frame' || ST.userMoved || ST.flight) return;
  const root = ST.roots[ST.active], f = root && root.userData.frame; if (!f) return;
  const sig = [f.scale.x, f.scale.y, f.scale.z, f.position.x, f.position.y].map(v => v.toFixed(2)).join(',');
  if (sig === frameSig) return; const first = !frameSig; frameSig = sig;
  if (first) return; clearTimeout(frameT); frameT = setTimeout(() => flyTo(app().classList.contains('sliding') ? 260 : 500, false), app().classList.contains('sliding') ? 60 : 120);
}
/* fly to the current pose; dur 0 = cut. A user orbit is kept unless force. */
function flyTo(dur, force) {
  const target = fitTarget(); if (!target) return;
  if (ST.userMoved && !force) { /* keep the user's view; only follow the safe rectangle */ if (ST.cur) { ST.cur.cx = target.cx; ST.cur.cy = target.cy; applyCam(ST.cur); ST.dirty = true; } return; }
  ST.userMoved = false; $('#resetView').hidden = true;
  if (!ST.cur || dur <= 0 || S.rm) { ST.flight = null; ST.cur = target; applyCam(target); zoomLimits(); ST.dirty = true; return; }
  ST.flight = { a: ST.cur, b: target, t0: now(), dur }; kick();
}

/* ---------- public API ---------- */
Object.defineProperties(STAGE, {
  scene: { get: () => ST.active, enumerable: true },
  state: { get: () => ST.states[ST.active], enumerable: true },
  mode: { get: () => ST.mode, enumerable: true }
});
Object.assign(STAGE, {
  stateOf: id => ST.states[id] || (ST.states[id] = Object.assign({}, SCENES[id] && SCENES[id].defaults)),
  /* switch the active scene (lazy build); pose optional */
  use(id, pose, opts) {
    opts = opts || {};
    if (!SCENES[id]) { errlog.push('no scene ' + id); return false; }
    this.stateOf(id);
    if (ST.active !== id) {
      const prev = ST.active; ST.active = id;
      if (ST.mode === 'gl') {
        ensureBuilt(id);
        for (const k in ST.roots) ST.roots[k].visible = k === id;
        if (prev && !S.rm) { ST.canvas.classList.add('dip'); setTimeout(() => ST.canvas.classList.remove('dip'), 110); }
      }
      ST.userMoved = false;
      ST.poseName = pose || ST.poseName; flyTo(0, true); applyState(id, {});
    } else if (pose && pose !== ST.poseName) { ST.poseName = pose; flyTo(opts.dur == null ? 900 : opts.dur, opts.force !== false); }
    else if (pose && opts.force) { ST.poseName = pose; flyTo(opts.dur == null ? 700 : opts.dur, true); }
    STAGE.needFlat = true;
    return true;
  },
  pose(name, opts) { opts = opts || {}; ST.poseName = name; flyTo(opts.dur == null ? 900 : opts.dur, opts.force !== false); },
  poseName: () => ST.poseName,
  set(patch, id) { id = id || ST.active; if (!id) return; applyState(id, patch); },
  labels(ids) { ST.labelIds = ids || null; ST.dirty = true; STAGE.needFlat = true; },
  refit(dur) { computeSafe(); flyTo(dur == null ? 350 : dur, false); STAGE.needFlat = true; ST.dirty = true; },
  reset() { flyTo(700, true); },
  kick() { ST.dirty = true; kick(); },
  describe() { const sc = SCENES[ST.active]; return sc && sc.describe ? sc.describe(STAGE.state) : ''; },
  budget: () => countBudget(),
  needFlat: true
});
function applyState(id, patch) {
  const st = STAGE.stateOf(id), prev = Object.assign({}, st);
  Object.assign(st, patch);
  const sc = SCENES[id];
  if (ST.mode === 'gl' && ST.built[id] && sc.apply) safe('apply ' + id, () => sc.apply(st, prev, sceneCtx()));
  if (sc.autoPose) { const np = sc.autoPose(ST.poseName, st, prev); if (np && np !== ST.poseName) { ST.poseName = np; flyTo(600, true); } }
  ST.dirty = true; STAGE.needFlat = true; kick();
  clearTimeout(ST.liveT); ST.liveT = setTimeout(() => { const t = STAGE.describe(); if (t) $('#stageLive').textContent = t; }, 700);
}
function sceneCtx() { return { T3, tier: S.tier, tk: TIERS[S.tier].k, rm: S.rm, mats: ST.mats, stage: STAGE, cam: ST.cam, renderer: ST.r }; }
function ensureBuilt(id) {
  if (ST.built[id] || ST.mode !== 'gl') return;
  const sc = SCENES[id];
  const t0 = now();
  const root = safe('build ' + id, () => sc.build(sceneCtx(), STAGE.stateOf(id)));
  if (!root) return;
  ST.roots[id] = root; ST.scene.add(root); ST.built[id] = true;
  safe('apply ' + id, () => sc.apply && sc.apply(STAGE.stateOf(id), {}, sceneCtx()));
  ST.buildMs = ST.buildMs || {}; ST.buildMs[id] = Math.round(now() - t0);
}

/* ---------- labels: real buttons positioned from projected anchors ---------- */
const LBL = { pool: {}, v: null };
function projectPt(p) {
  if (ST.mode === 'gl') { LBL.v = LBL.v || new T3.Vector3(); LBL.v.set(p[0], p[1], p[2]).project(ST.cam); if (LBL.v.z > 1) return null; return [(LBL.v.x + 1) / 2 * LAY.W, (1 - LBL.v.y) / 2 * LAY.H]; }
  return FLAT.P ? FLAT.P(p[0], p[1]) : null;
}
STAGE.project = projectPt;
function updateLabels() {
  const sc = SCENES[ST.active], host = $('#labels'), svg = $('#leaders');
  const want = ST.labelIds && sc && sc.labels ? sc.labels(STAGE.state).filter(l => ST.labelIds === 'all' || ST.labelIds.includes(l.id)) : [];
  const max = LAY.cls === 'phone' ? 4 : 6, s = LAY.safe, placed = [], lines = [];
  const seen = new Set();
  want.sort((a, b) => (b.prio || 0) - (a.prio || 0));
  for (const L of want) {
    let b = LBL.pool[L.id];
    if (!b) { b = el('button', { type: 'button', cls: 'm12l' }); b.addEventListener('click', () => { const l = b._l; if (l && l.act) l.act(); }); host.appendChild(b); LBL.pool[L.id] = b; }
    b._l = L;
    const html = `${L.hot ? '<span class="m12l-d"></span>' : ''}${esc(L.text)}${L.sub ? ` <small>${esc(L.sub)}</small>` : ''}`;
    if (b._h !== html) { b.innerHTML = html; b._h = html; b._w = 0; }
    b.classList.toggle('m12l-hot', !!L.hot);
    b.setAttribute('aria-label', L.text + (L.sub ? ' ' + L.sub : '') + (L.act ? '' : ''));
    if (!L.act) b.setAttribute('tabindex', '-1'); else b.removeAttribute('tabindex');
    const a = projectPt(L.at);
    if (!a || placed.length >= max || a[0] < s.x - 10 || a[0] > s.x + s.w + 10 || a[1] < s.y - 10 || a[1] > s.y + s.h + 10) { b.classList.add('m12l-out'); continue; }
    if (!b._w) { b._w = b.offsetWidth || 120; b._hh = (b.offsetHeight || 44) - 12; } /* the visible pill: the label's 6 px transparent bands make the target 44 px */
    const w = b._w, hh = b._hh;
    const tries = L.side === 'left' ? [[-w - 26, -hh - 18], [-w - 26, 18], [26, -hh - 18], [26, 18]] : L.side === 'below' ? [[-w / 2, 34], [26, 18], [-w - 26, 18], [26, -hh - 18]] : [[26, -hh - 18], [-w - 26, -hh - 18], [26, 18], [-w - 26, 18], [-w / 2, -hh - 44], [-w / 2, 40]];
    let ok = null;
    for (const [dx, dy] of tries) {
      const r = { x: clamp(a[0] + dx, s.x, s.x + s.w - w), y: clamp(a[1] + dy, s.y, s.y + s.h - hh), w, h: hh };
      if (!placed.some(q => r.x < q.x + q.w + 6 && r.x + r.w + 6 > q.x && r.y < q.y + q.h + 6 && r.y + r.h + 6 > q.y)) { ok = r; break; }
    }
    if (!ok) { b.classList.add('m12l-out'); continue; }
    placed.push(ok); seen.add(L.id);
    b.classList.remove('m12l-out');
    b.style.transform = `translate(${Math.round(ok.x)}px,${Math.round(ok.y) - 6}px)`;
    const ex = clamp(a[0], ok.x, ok.x + w), ey = a[1] < ok.y ? ok.y : a[1] > ok.y + hh ? ok.y + hh : ok.y + hh / 2;
    lines.push(`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="3.5"/>`);
  }
  for (const k in LBL.pool) if (!seen.has(k)) LBL.pool[k].classList.add('m12l-out');
  const html = lines.join('');
  if (svg._h !== html) { svg.innerHTML = html; svg._h = html; }
}

/* ---------- 2D fallback (§5.9) ---------- */
const FLAT = { P: null, g: null, tg: null, t0: now() };
function drawFlat(t) {
  const sc = SCENES[ST.active]; const svg = $('#flat'); if (!sc || !sc.draw2D) return;
  const s = LAY.safe, st = STAGE.state;
  const box = sc.box2D ? sc.box2D(st, ST.poseName) : [-1, -1, 2, 2]; // x0, y0, w, h in metres (y up)
  const k = Math.min(s.w / box[2], s.h / box[3]);
  const ox = s.x + s.w / 2 - (box[0] + box[2] / 2) * k, oy = s.y + s.h / 2 + (box[1] + box[3] / 2) * k;
  FLAT.P = (x, y) => [ox + x * k, oy - y * k]; FLAT.k = k;
  svg.setAttribute('viewBox', `0 0 ${LAY.W} ${LAY.H}`);
  svg.innerHTML = `<g class="w" transform="translate(${ox.toFixed(2)},${oy.toFixed(2)}) scale(${k.toFixed(4)},${(-k).toFixed(4)})"></g><g class="t"></g>`;
  safe('draw2D', () => sc.draw2D($('g.w', svg), st, { t, rm: S.rm, k, P: FLAT.P, tg: $('g.t', svg), pose: ST.poseName }));
}

/* ---------- the loop ---------- */
let lastFlat = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  if (D_.hidden) { ST.lastT = 0; return; }
  const t = now(), dt = ST.lastT ? Math.min(.1, (t - ST.lastT) / 1000) : 1 / 60; ST.lastT = t;
  let busy = false;
  for (const f of Array.from(FRAME.cbs)) { const r = safe('frame', () => f(dt, t)); if (r) busy = true; }
  const covered = (LAY.cls !== 'wide' && sheetOpen() && LAY.shSnap === 'full') || (LAY.cls === 'phone' && LAY.phSnap === 'full' && !sheetOpen());
  if (ST.mode === 'gl') {
    if (ST.flight) { const f = ST.flight, k = clamp((t - f.t0) / f.dur, 0, 1); ST.cur = interpCam(f.a, f.b, easeIO(k)); applyCam(ST.cur); if (k >= 1) { ST.flight = null; zoomLimits(); } ST.dirty = true; }
    if (ST.controls && ST.controls.enabled) { if (ST.controls.update()) ST.dirty = true; }
    const sc = SCENES[ST.active];
    if (sc && sc.update && ST.built[ST.active] && !covered) { const anim = safe('update', () => sc.update(dt, t / 1000, STAGE.state, sceneCtx())); if (anim) ST.dirty = true; }
    if (ST.dirty && !covered) { watchFrame(); render(); updateLabels(); ST.dirty = false; watchdog(dt); }
  } else if (ST.mode === 'flat') {
    const sc = SCENES[ST.active];
    const anim = sc && sc.animates2D && sc.animates2D(STAGE.state) && !S.rm;
    if ((STAGE.needFlat || (anim && t - lastFlat > 50)) && !covered) { lastFlat = t; STAGE.needFlat = false; drawFlat(t / 1000); updateLabels(); }
  }
}
function render() {
  if (ST.composer) {
    const u = ST.final.uniforms, dpr = ST.r.getPixelRatio(), s = LAY.safe;
    u.uGlowC.value.set((s.x + s.w / 2) * dpr, (LAY.H - (s.y + s.h / 2)) * dpr);
    const light = D_.documentElement.classList.contains('theme-light') || (!D_.documentElement.classList.contains('theme-dark') && W_.matchMedia && matchMedia('(prefers-color-scheme: light)').matches);
    if (light) u.uGlow.value.set(.173, .204, .251); else u.uGlow.value.set(.149, .176, .22);
    ST.composer.render();
  } else ST.r.render(ST.scene, ST.cam);
}
function watchdog(dt) {
  if (ST.tierLocked || SW.tier) return;
  const f = ST.frames; f.push(dt); if (f.length > 120) f.shift();
  if (f.length >= 120) { const avg = f.reduce((a, b) => a + b, 0) / f.length; if (avg > .028 && S.tier !== 'low') { S.tier = S.tier === 'high' ? 'medium' : 'low'; ST.frames = []; setupPost(); sizeRenderer(); (ST.notes = ST.notes || []).push('watchdog: tier -> ' + S.tier); } }
}

/* ---------- renderer setup ---------- */
const FinalShader = {
  uniforms: { tDiffuse: { value: null }, uRes: { value: null }, uCenter: { value: null }, uGlowC: { value: null }, uGlow: { value: null } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 uRes;uniform vec2 uCenter;uniform vec2 uGlowC;uniform vec3 uGlow;varying vec2 vUv;
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
vec3 toSRGB(vec3 c){vec3 lo=c*12.92;vec3 hi=1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055;return mix(lo,hi,step(vec3(0.0031308),c));}
void main(){vec3 c=texture2D(tDiffuse,vUv).rgb*1.05;c=aces(c);float hd=0.5*length(uRes);float d=length(gl_FragCoord.xy-uCenter)/hd;c*=1.0-0.2*smoothstep(0.55,1.05,d);c=toSRGB(c);
 vec2 q=(gl_FragCoord.xy-uGlowC)/(uRes*vec2(0.7,0.62));float e=length(q);vec3 c2=vec3(0.0863,0.102,0.129);vec3 c3=vec3(0.047,0.059,0.078);
 vec3 g=e<0.46?mix(uGlow,c2,e/0.46):mix(c2,c3,clamp((e-0.46)/0.32,0.0,1.0));gl_FragColor=vec4(max(c,g),1.0);}`
};
function detectTier() {
  if (SW.tier && TIERS[SW.tier]) return SW.tier;
  const st = store.get('jet-tree-tier'); if (st && TIERS[st]) return st;
  let fine = false, coarse = false; try { fine = matchMedia('(pointer: fine)').matches; coarse = matchMedia('(pointer: coarse)').matches; } catch (e) {}
  const hc = navigator.hardwareConcurrency, dm = navigator.deviceMemory;
  if ((coarse && ((dm && dm <= 4) || (hc && hc <= 4))) || LAY.W < 600) return 'low';
  if (fine && (!hc || hc >= 8)) return 'high';
  return 'medium';
}
function sizeRenderer() {
  if (!ST.r) return;
  const dpr = Math.min(W_.devicePixelRatio || 1, TIERS[S.tier].dpr);
  ST.r.setPixelRatio(dpr); ST.r.setSize(LAY.W, LAY.H, false);
  if (ST.composer) { ST.composer.setPixelRatio(dpr); ST.composer.setSize(LAY.W, LAY.H); ST.final.uniforms.uRes.value.set(LAY.W * dpr, LAY.H * dpr); ST.final.uniforms.uCenter.value.set(LAY.W * dpr / 2, LAY.H * dpr / 2); }
  ST.dirty = true;
}
function setupPost() {
  if (ST.composer) { try { ST.composer.renderTarget1.dispose(); ST.composer.renderTarget2.dispose(); } catch (e) {} ST.composer = null; }
  const r = ST.r;
  if (TIERS[S.tier].bloom && T3.EffectComposer && T3.UnrealBloomPass && T3.ShaderPass && T3.RenderPass) {
    try {
      const dpr = Math.min(W_.devicePixelRatio || 1, TIERS[S.tier].dpr);
      const isGL2 = r.capabilities.isWebGL2;
      const rt = new T3.WebGLRenderTarget(Math.round(LAY.W * dpr), Math.round(LAY.H * dpr), { type: T3.HalfFloatType, samples: isGL2 ? 4 : 0 });
      const c = new T3.EffectComposer(r, rt);
      c.addPass(new T3.RenderPass(ST.scene, ST.cam));
      c.addPass(new T3.UnrealBloomPass(new T3.Vector2(Math.round(LAY.W * dpr / 2), Math.round(LAY.H * dpr / 2)), .5, .5, .82));
      const fin = new T3.ShaderPass(FinalShader); fin.uniforms.uRes.value = new T3.Vector2(LAY.W * dpr, LAY.H * dpr); fin.uniforms.uCenter.value = new T3.Vector2(LAY.W * dpr / 2, LAY.H * dpr / 2);
      fin.uniforms.uGlowC.value = new T3.Vector2(0, 0); fin.uniforms.uGlow.value = new T3.Vector3(.149, .176, .22);
      c.addPass(fin); ST.final = fin;
      r.toneMapping = T3.NoToneMapping; r.outputEncoding = T3.LinearEncoding;
      ST.composer = c; return;
    } catch (e) { errlog.push('composer: ' + e.message); ST.composer = null; }
  }
  r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputEncoding = T3.sRGBEncoding;
}
function init3D() {
  T3 = W_.THREE;
  if (T3.ColorManagement) T3.ColorManagement.legacyMode = false;
  S.tier = detectTier();
  const cv = el('canvas', { id: 'gl', tabindex: '0', role: 'application', 'aria-label': 'The 3D model. Arrow keys orbit, plus and minus zoom, 0 resets the view.' });
  $('#stage').insertBefore(cv, $('.scrim-top'));
  let r;
  try { r = new T3.WebGLRenderer({ canvas: cv, antialias: !TIERS[S.tier].bloom, alpha: false, powerPreference: 'high-performance' }); } catch (e) { r = null; errlog.push('webgl: ' + (e && e.message)); }
  if (!r || !r.getContext()) { cv.remove(); return false; }
  ST.r = r; ST.canvas = cv; r.setClearColor(0x0c0f14, 0); r.setClearAlpha(0);
  ST.scene = new T3.Scene(); ST.cam = new T3.PerspectiveCamera(FOV, LAY.W / LAY.H, .05, 400);
  ST.mats = makeMats();
  try { const pm = new T3.PMREMGenerator(r); ST.scene.environment = pm.fromScene(new T3.RoomEnvironment(), .04).texture; pm.dispose(); } catch (e) { errlog.push('env: ' + e.message); }
  const key = new T3.DirectionalLight(0xfff4e6, 2.0); key.position.set(-6, 8, 7); ST.scene.add(key);
  const rim = new T3.DirectionalLight(0xa9c8ff, 1.4); rim.position.set(6, 4, -8); ST.scene.add(rim);
  ST.scene.add(new T3.HemisphereLight(0xcfd8e6, 0x1a1410, .35));
  setupPost(); sizeRenderer();
  /* render to a transparent canvas so the stage's radial glow shows through (no composer) */
  if (T3.OrbitControls) {
    const c = new T3.OrbitControls(ST.cam, cv);
    c.enablePan = false; c.enableDamping = true; c.dampingFactor = .08; c.rotateSpeed = .6; c.enableKeys = false;
    c.minPolarAngle = 25 * DEG; c.maxPolarAngle = 115 * DEG;
    c.addEventListener('start', () => { ST.flight = null; ST.orbitT0 = now(); app().classList.add('orbiting'); });
    c.addEventListener('change', () => { ST.dirty = true; if (ST.orbitT0) { ST.userMoved = true; ST.cur = readCam(); } });
    c.addEventListener('end', () => { ST.orbitT0 = 0; setTimeout(() => app().classList.remove('orbiting'), 250); if (ST.userMoved) $('#resetView').hidden = false; });
    ST.controls = c;
  }
  bindCanvas(cv);
  ST.mode = 'gl'; S.webgl = true;
  /* build the active scene now; others lazily */
  if (ST.active) { ensureBuilt(ST.active); for (const k in ST.roots) ST.roots[k].visible = k === ST.active; }
  flyTo(0, true);
  requestAnimationFrame(() => cv.classList.add('on'));
  $('#flat').style.opacity = 0; setTimeout(() => { if (ST.mode === 'gl') $('#flat').innerHTML = ''; }, 500);
  cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); startFlat('context lost'); });
  return true;
}
function zoomLimits() { const t = fitTarget(); if (t && ST.controls) { ST.controls.minDistance = t.dist * .6; ST.controls.maxDistance = t.dist * 2.2; } }
function bindCanvas(cv) {
  cv.addEventListener('keydown', e => {
    if (!ST.cur) return; let P = Object.assign({}, ST.cur), hit = true;
    if (e.key === 'ArrowLeft') P.az -= 8; else if (e.key === 'ArrowRight') P.az += 8; else if (e.key === 'ArrowUp') P.el = clamp(P.el + 6, -30, 70); else if (e.key === 'ArrowDown') P.el = clamp(P.el - 6, -30, 70);
    else if (e.key === '+' || e.key === '=') P.dist *= .87; else if (e.key === '-') P.dist *= 1.15; else if (e.key === '0') { STAGE.reset(); e.preventDefault(); e.stopPropagation(); return; } else hit = false;
    if (hit) { e.preventDefault(); e.stopPropagation(); ST.userMoved = true; $('#resetView').hidden = false; ST.flight = { a: ST.cur, b: P, t0: now(), dur: S.rm ? 0 : 250 }; }
  });
  let lastTap = 0;
  cv.addEventListener('pointerup', e => { if (e.pointerType !== 'touch') return; const t = now(); if (t - lastTap < 300) STAGE.reset(); lastTap = t; });
}
function startFlat(reason) {
  if (ST.mode === 'flat') return;
  ST.mode = 'flat'; S.webgl = false; errlog.push('flat: ' + reason);
  if (ST.canvas) ST.canvas.remove();
  $('#flat').style.opacity = 1; $('#flatNote').hidden = false;
  app().classList.add('flatmode'); STAGE.needFlat = true;
}
STAGE.begin = function () {
  if (SW.nogl === '1' || SW.proof === '1') return startFlat('switch');
  const t0 = now();
  const tryInit = () => {
    if (W_.THREE && W_.THREE.WebGLRenderer) { const ok = safe('init3D', init3D); if (!ok) startFlat('no webgl'); else { STAGE.kick(); zoomLimits(); } return; }
    if (W_.__m12CdnFail) return startFlat('cdn');
    if (now() - t0 > 7000) return startFlat('timeout');
    setTimeout(tryInit, 100);
  };
  tryInit();
};
STAGE.loopStart = () => { kick = () => { ST.dirty = true; }; requestAnimationFrame(loop); };
STAGE.onResize = () => { if (ST.r) sizeRenderer(); flyTo(0, false); zoomLimits(); STAGE.needFlat = true; ST.dirty = true; };
STAGE.flyDone = () => !ST.flight;
STAGE.ST = ST;
function countBudget() {
  let tris = 0, draws = 0; if (!ST.scene) return { tris, draws };
  const vis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  ST.scene.traverse(o => { if (!o.isMesh || !vis(o)) return; const g = o.geometry, n = o.isInstancedMesh ? o.count : 1; if (!n) return; draws++; tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * n; });
  return { tris: Math.round(tris), draws };
}
