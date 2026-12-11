/* stage2d.js: the stage view (canvas sizing, the one loop, grips, probe, labels, tiers, 3D hand-over)
   and the flat renderer: a faithful side view of the Rig in Canvas 2D (4.7, 2.15). Owner: Builder A. */
const D = document, W = window, S = TF.stage, sim = S.sim, P = S.P;
const clamp = TF.clamp, lerp = TF.lerp, PI = Math.PI;
const RGB = [0, 0, 0];

const view = S.view = {
  W: 0, H: 0, dpr: 1, rect: { x: 0, y: 0, w: 100, h: 100 }, sc: 60, ox: 0, oy: 0, cx: 0, cy: 0,
  gl: null, tier: 'flat', paused: false, userPaused: false, pauseFocus: false, pauseBand: false, dirty: true,
  times: [], frameMs: 16, fps: 60, frames: 0, glDeadline: 0, glWanted: false, rm: false
};
let cv, ctx, over, flashEl, stageEl;

/* ------------------------------------------------------------------ init */
S.init = function (opts) {
  stageEl = D.getElementById('stage'); cv = D.getElementById('st2d'); ctx = cv.getContext('2d'); over = D.getElementById('stOver'); flashEl = D.getElementById('stFlash');
  view.rm = !!opts.rm; TF._debugStage = !!opts.debug;
  // tier (4.8)
  const stored = TF.store.get('jet-tf-tier');
  const coarse = W.matchMedia && W.matchMedia('(pointer: coarse)').matches, cores = navigator.hardwareConcurrency || 8, mem = navigator.deviceMemory || 8;
  let tier = W.innerWidth < 600 || (coarse && (mem <= 4 || cores <= 4)) ? 'low' : (!coarse && cores >= 8) ? 'high' : 'medium';
  if (stored && ['high', 'medium', 'low', 'flat'].indexOf(stored) >= 0) tier = rank(stored) < rank(tier) ? stored : tier;
  if (opts.tier && ['high', 'medium', 'low'].indexOf(opts.tier) >= 0) tier = opts.tier;
  view.wantTier = tier;
  view.glWanted = !opts.nogl && tier !== 'flat' && hasWebGL();
  view.tier = 'flat';
  setCount();
  if (view.glWanted) { view.glDeadline = performance.now() + 6000; S.glWanted = true; }
  else { S.flatNote = !opts.nogl || true; }
  W.addEventListener('resize', () => layout());
  D.addEventListener('visibilitychange', () => { if (!D.hidden) wake(); });
  layout();
  bindPointer();
  S.on('pulse', id => pulse(id));
  S.on('flash', t => flash(t));
  S.on('apply', () => { syncOverlay(true); wake(); if (view.gl && view.gl.setPose) view.gl.setPose(sim.pose, false); updateAria(); });
  S.on('scene', () => { syncOverlay(true); if (view.gl && view.gl.onScene) view.gl.onScene(sim.sceneId); });
  S.on('change', () => wake());
  S.on('probe', () => wake());
  S.on('field', () => { if (view.rm) S.reseed(); updateAriaSoon(); });
  TF.onTheme(() => { palCache = null; paintBackdropSoon(); if (view.gl && view.gl.onTheme) view.gl.onTheme(); wake(); });
  TF.loop.add(frame);
  // if three.js never arrives, stay flat
  if (view.glWanted) setTimeout(() => { if (!view.gl) { view.glWanted = false; S.glWanted = false; S.flatNote = true; S.emit('mode', 'flat'); } }, 6100);
};
function rank(t) { return { high: 3, medium: 2, low: 1, flat: 0 }[t] || 0; }
function hasWebGL() { try { const c = D.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
function setCount() {
  const t = view.gl ? view.tier : 'flat';
  const n = t === 'high' ? 3200 : t === 'medium' ? 2200 : t === 'low' ? 1200 : (TF.layout() === 'phone' ? 500 : 900);
  S.setParticles(n);
}
S.wantGL = () => view.glWanted && !view.gl && performance.now() < view.glDeadline;
S.canGL = () => !!view.glApi;
S.tier = () => view.gl ? view.tier : 'flat';

/* the 3D module calls this when three.js has loaded and its shaders compiled */
S.attachGL = function (api) {
  if (!view.glWanted || performance.now() > view.glDeadline + 500) { try { api.dispose(); } catch (e) { } return false; }
  view.glApi = api; view.gl = api; view.tier = view.wantTier === 'flat' ? 'low' : view.wantTier;
  api.setTier && api.setTier(view.tier);
  setCount();
  S.mode = 'gl';
  const gl = D.getElementById('gl');
  layout();
  api.setPose && api.setPose(sim.pose, true);
  requestAnimationFrame(() => { gl.classList.add('on'); D.getElementById('app').classList.remove('flat'); D.getElementById('app').classList.add('gl3d'); });
  view.times = [];
  S.emit('mode', 'gl');
  wake();
  return true;
};
S.toggleFlat = function () {
  if (!view.glApi) return;
  const gl = D.getElementById('gl');
  if (view.gl) { view.gl = null; S.mode = 'flat'; gl.classList.remove('on'); D.getElementById('app').classList.add('flat'); D.getElementById('app').classList.remove('gl3d'); }
  else { view.gl = view.glApi; S.mode = 'gl'; gl.classList.add('on'); D.getElementById('app').classList.remove('flat'); D.getElementById('app').classList.add('gl3d'); view.gl.setPose(sim.pose, true); }
  setCount(); layout(); S.emit('mode', S.mode); wake();
};
S.resetView = function () { if (view.gl && view.gl.resetView) view.gl.resetView(); view.zoom = 1; wake(); };
S.stats = () => ({ mode: S.mode, tier: S.tier(), fps: Math.round(view.fps), frameMs: +view.frameMs.toFixed(2), particles: sim.n, frames: view.frames });
S.framesDrawn = () => view.frames;

/* pausing: user, focus layer, phone read snap, reduced motion */
view.pause = function (on) {
  if (on === 'band') view.pauseBand = true; else if (on === false) { view.pauseBand = false; view.pauseFocus = false; } else view.pauseFocus = !!on;
  wake();
};
view.userPause = function (p) { view.userPaused = !!p; wake(); };
view.wake = wake;
function wake() { view.dirty = true; TF.loop.kick(); }
view.tween = function () { wake(); };

/* ------------------------------------------------------------------ layout and fitting */
function layout() {
  if (!cv) return;
  const w = W.innerWidth, h = W.innerHeight, dpr = Math.min(2, W.devicePixelRatio || 1);
  view.W = w; view.H = h; view.dpr = dpr;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  view.rect = TF.safeRect ? TF.safeRect() : { x: 24, y: 72, w: w - 48, h: h - 200 };
  stageEl.style.setProperty('--sx', ((view.rect.x + view.rect.w / 2) / w * 100).toFixed(1) + '%');
  stageEl.style.setProperty('--sy', ((view.rect.y + view.rect.h / 2) / h * 100).toFixed(1) + '%');
  fit2D();
  paintBackdropSoon();
  if (view.gl && view.gl.resize) view.gl.resize(w, h, view.rect);
  setCount();
  syncOverlay(true); wake();
}
view.layout = layout;
function fit2D() {
  const pz = S.POSES[sim.pose] || S.POSES.side, r = view.rect, fr = S.sceneFrame(sim.pose);
  let fw = pz.fit[0], fh = pz.fit[1], tx = pz.target[0], ty = pz.target[1];
  if (fr) { fw = fr.fit[0]; fh = fr.fit[1]; tx = fr.target[0]; ty = fr.target[1]; }
  const z = view.zoom || 1;
  const sc = Math.min(r.w / fw, r.h / fh) * z;
  view.sc = sc; view.cx = r.x + r.w / 2 - tx * sc; view.cy = r.y + r.h / 2 + ty * sc;
}
function X(x) { return view.cx + x * view.sc; }
function Y(y) { return view.cy - y * view.sc; }
S.project = function (x, y, z) { if (view.gl && view.gl.project) return view.gl.project(x, y, z || 0); return [X(x), Y(y)]; };
S.unproject = function (px, py, zp) { if (view.gl && view.gl.unproject) return view.gl.unproject(px, py, zp || 0); return [(px - view.cx) / view.sc, (view.cy - py) / view.sc]; };

/* ------------------------------------------------------------------ the frame */
let lastPose = null, lastFieldKey = '';
function frame(dt) {
  const hidden = D.hidden, app = D.getElementById('app');
  const pausedAll = view.pauseFocus || view.pauseBand || hidden;
  if (pausedAll) return false;
  const t0 = performance.now();
  if (lastPose !== sim.pose) { lastPose = sim.pose; fit2D(); syncOverlay(true); }
  sim.paused = view.userPaused || view.rm;
  const moved = S.tick(view.rm ? 1 / 60 : dt);
  if (sim.fieldKey !== lastFieldKey) { lastFieldKey = sim.fieldKey; if (sim.sceneId !== 'duct' || true) fit2DIfBox(); }
  const animate = !view.rm && !view.userPaused;
  if (!animate && !view.dirty && !moved) return false;
  if (view.gl) { view.gl.render(dt, sim, view); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }
  else draw2D(dt);
  syncOverlay(false);
  view.dirty = false;
  view.frames++; sim.frames = view.frames;
  // stats and watchdog (4.8)
  const ms = performance.now() - t0 + (view.gl && view.gl.lastGpuMs ? 0 : 0);
  const fdt = dt * 1000;
  view.times.push(fdt); if (view.times.length > 120) view.times.shift();
  const avg = view.times.reduce((a, b) => a + b, 0) / view.times.length;
  view.frameMs = ms; view.fps = 1000 / Math.max(1, avg);
  if (view.gl && animate && view.times.length >= (view.checked ? 120 : 90) && avg > 24 && !TF.state.flags.tier) stepDown();
  void app;
  return animate || view.dirty;
}
function fit2DIfBox() { fit2D(); }
function stepDown() {
  view.times = []; view.checked = true;
  const order = ['high', 'medium', 'low', 'flat'], i = order.indexOf(view.tier), next = order[Math.min(3, i + 1)];
  TF.store.set('jet-tf-tier', next);
  if (next === 'flat') { const api = view.glApi; view.gl = null; view.glApi = null; S.mode = 'flat'; D.getElementById('gl').classList.remove('on'); D.getElementById('app').classList.add('flat'); D.getElementById('app').classList.remove('gl3d'); try { api.dispose(); } catch (e) { } S.flatNote = true; S.emit('mode', 'flat'); }
  else { view.tier = next; view.gl.setTier && view.gl.setTier(next); }
  setCount();
}

/* ------------------------------------------------------------------ flat drawing */
function draw2D() {
  const f = sim.field; if (!f) return;
  const dpr = view.dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, view.W, view.H);
  const id = sim.sceneId;
  drawFloor(f);
  if (id === 'duct') drawDuct(f);
  else if (id === 'piston') drawPiston(f);
  else if (id === 'plate') drawPlate(f);
  else if (id === 'cascade') drawCascade(f);
  else if (id === 'wedge') drawWedge(f);
  else if (id === 'engine') drawEngine(f);
  drawProbe(f);
}
function drawFloor(f) {
  // a faint test-stand floor and two warm-grey stands under the duct
  const base = id => id === 'engine' ? -2.75 : id === 'wedge' ? -1.6 : -1.75;
  const yb = base(sim.sceneId), y = Y(yb);
  const g = ctx.createLinearGradient(X(-9), 0, X(9), 0);
  g.addColorStop(0, inkA(0)); g.addColorStop(0.5, inkA(.13)); g.addColorStop(1, inkA(0));
  ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(-9), y + 0.5); ctx.lineTo(X(9), y + 0.5); ctx.stroke();
  if (sim.sceneId === 'duct' || sim.sceneId === 'piston' || sim.sceneId === 'plate') {
    [-3.5, 3.5].forEach(sx => {
      const top = sim.sceneId === 'duct' ? -S.wallAt(sx) - 0.06 : -1.06;
      ctx.fillStyle = '#3a3f47'; ctx.fillRect(X(sx) - 0.05 * view.sc, Y(top), 0.1 * view.sc, Y(yb) - Y(top));
      ctx.fillStyle = '#4a5059'; ctx.fillRect(X(sx) - 0.22 * view.sc, Y(yb) - 0.05 * view.sc, 0.44 * view.sc, 0.05 * view.sc);
    });
  }
}
function wallPath(sign, x0, x1, n) {
  ctx.beginPath();
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = sign * S.wallAt(x); if (i) ctx.lineTo(X(x), Y(y)); else ctx.moveTo(X(x), Y(y)); }
}
function metalStrip(sign, x0, x1, thick) {
  const n = 96, th = thick || 0.07;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = sign * S.wallAt(x); if (i) ctx.lineTo(X(x), Y(y)); else ctx.moveTo(X(x), Y(y)); }
  for (let i = n; i >= 0; i--) { const x = lerp(x0, x1, i / n), y = sign * (S.wallAt(x) + th); ctx.lineTo(X(x), Y(y)); }
  ctx.closePath();
  const yA = Y(sign * S.wallAt(0)), yB = Y(sign * (S.wallAt(0) + th));
  const g = ctx.createLinearGradient(0, Math.min(yA, yB), 0, Math.max(yA, yB) + 1);
  g.addColorStop(0, '#b4bac2'); g.addColorStop(0.5, '#8f969e'); g.addColorStop(1, '#5d636b');
  ctx.fillStyle = g; ctx.fill();
  // lighter top edge (gas side)
  ctx.strokeStyle = inkA(.55); ctx.lineWidth = 1; wallPath(sign, x0, x1, n); ctx.stroke();
}
function streaks(scale, fam) {
  const n = sim.n, lw = Math.max(1.2, Math.min(2.4, view.sc * 0.026)), rm = view.rm, pl = pal(), f = sim.field;
  ctx.globalCompositeOperation = pl.blend; ctx.lineCap = 'round'; ctx.lineWidth = lw;
  const baseA = (rm ? 0.6 : 0.75) * (sim.sceneId === 'cascade' && !f.row ? 0.55 : 1) * (pl.light ? 0.95 : 1);
  const ref = streakRef();
  for (let i = 0; i < n; i++) {
    const sp = P.sp[i];
    let len = streakLen(sp, ref);
    if (fam === 'box') len = clamp(0.05 + sp * 0.05, 0.05, 0.22);
    const ux = sp > 1e-6 ? P.u[i] / sp : 1, vy = sp > 1e-6 ? P.v[i] / sp : 0;
    const x = P.x[i], y = P.y[i];
    let a = baseA * Math.min(1, P.age[i] / 0.2 + (rm ? 1 : 0));
    if (fam === 'duct' && x <= 5) { const h = S.wallAt(Math.max(-5, x)); const e = Math.abs(y) / h; if (e > 0.85) a *= (1 - e) / 0.15 * 0.7 + 0.3; }
    if (fam === 'duct' && x > 5) a *= clamp(1 - (x - 5) / (f.xEnd - 5), 0, 1);
    if (x < -5.1 && fam === 'duct') a *= clamp(1 + (x + 5.1) * 5, 0, 1);
    if (a <= 0.02) continue;
    pl.streakRGB(P.T[i], RGB);
    ctx.strokeStyle = 'rgba(' + RGB[0] + ',' + RGB[1] + ',' + RGB[2] + ',' + a.toFixed(3) + ')';
    ctx.beginPath(); ctx.moveTo(X(x - ux * len), Y(y - vy * len)); ctx.lineTo(X(x), Y(y)); ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
  void scale;
}
/* streak length: in a duct it grows faster than the speed (speed^1.7 against the inlet), so "twice as fast" reads at a glance */
function streakRef() {
  const f = sim.field; if (!f) return 0;
  if (sim.sceneId === 'duct' && f.flow && f.flow.uIn) return Math.max(0.05, Math.abs(f.flow.uIn) * f.timeScale * sim.speed);
  return 0;
}
function streakLen(sp, ref) {
  const k = view.rm ? 1.6 : 1;
  if (ref > 0) return clamp(0.2 * k * Math.min(ref, 2.6) * Math.pow(sp / ref, 1.7), 0.04, 1.25);
  return clamp(sp * 0.18 * k, 0.04, 0.9);
}
S.streakRef = streakRef; S.streakLen = streakLen;

/* ------------------------------------------------------------------ the stand's palette: the night test cell by default; a
   daylight cell when the page sets light --stage tokens (read from #stage, so the Layout's theme decides) */
let palCache = null;
function hexRGB(h) { h = (h || '').trim(); const m = /^#([0-9a-f]{3,8})$/i.exec(h); if (m) { let x = m[1]; if (x.length <= 4) x = x.split('').map(c => c + c).join(''); return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)]; } const r = /rgba?\(([^)]+)\)/.exec(h); if (r) return r[1].split(',').slice(0, 3).map(v => +v); return null; }
function pal() {
  if (palCache) return palCache;
  const cs = stageEl ? getComputedStyle(stageEl) : null, v = k => cs ? (cs.getPropertyValue(k) || '').trim() : '';
  const base = hexRGB(v('--stage-bg')) || hexRGB(v('--stage')) || [12, 15, 20], glow = hexRGB(v('--stage-glow')) || [38, 45, 56];
  const mid = hexRGB(v('--stage-mid')) || glow.map((c, i) => Math.round(c * 0.4 + base[i] * 0.6 + (glow[i] > base[i] ? 3 : -3)));
  const lum = c => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
  const light = lum(base) > 0.5;
  const ink = hexRGB(v('--stage-ink')) || (light ? [27, 31, 36] : [244, 241, 234]);
  palCache = {
    light, base, glow, mid, ink,
    blend: light ? 'source-over' : 'lighter',
    interior: light ? 'rgba(255,255,255,.42)' : 'rgba(12,15,20,.6)',
    labelBg: light ? 'rgba(255,255,255,.9)' : 'rgba(12,15,20,.8)',
    // shock lines and diamond glows: pale cream light at night; a deep burnt orange in daylight (a cream glow vanishes on white)
    shock: light ? '168,60,14' : '255,241,214',
    // on a pale stand the pale ramp stops would vanish: the daylight ramp is the same blue-to-orange-red, darker and
    // more saturated, with white-hot ending in deep red (TF.rampRGB is untouched: widgets on the paper use it)
    streakRGB: light ? dayRamp : (T, out) => TF.rampRGB(T, out)
  };
  return palCache;
}
const DAY_RAMP = [[-0.10, [0x1d, 0x4f, 0xc4]], [0, [0x1f, 0x78, 0xe0]], [0.15, [0x2a, 0x93, 0xd6]], [0.37, [0xc8, 0x8a, 0x3c]], [0.60, [0xec, 0x76, 0x18]], [0.82, [0xe2, 0x3f, 0x08]], [1.00, [0xb0, 0x1e, 0x18]]];
function dayRamp(TK, out) {
  const t = (TK - 288.15) / 1585, R = DAY_RAMP; out = out || [0, 0, 0];
  let c = R[R.length - 1][1];
  if (!(t > R[0][0])) c = R[0][1];
  else for (let i = 1; i < R.length; i++) if (t <= R[i][0]) { const a = R[i - 1], b = R[i], f = (t - a[0]) / (b[0] - a[0]); for (let k = 0; k < 3; k++) out[k] = Math.round(a[1][k] + (b[1][k] - a[1][k]) * f); return out; }
  out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; return out;
}
/* the stand's temperature colour: the night ramp, or the daylight ramp on a pale stand */
function rampS(TK, out) { return pal().streakRGB(TK, out || [0, 0, 0]); }
function rampCss(TK) { const c = rampS(TK); return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
S.rampS = rampS;
function inkA(a) { const c = pal().ink; return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (+a).toFixed(3) + ')'; }
S.pal = () => pal(); S.inkA = inkA;
/* the backdrop: the same radial gradient as the page's #stage, painted once with dithering so it shows no bands */
let bgCv = null;
function paintBackdrop() {
  if (!stageEl) return;
  if (!bgCv) { bgCv = D.createElement('canvas'); bgCv.id = 'stBg'; bgCv.setAttribute('aria-hidden', 'true'); bgCv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none'; stageEl.insertBefore(bgCv, stageEl.firstChild); }
  const pl = pal(), k = Math.min(1.5, view.dpr || 1), w = Math.max(1, Math.round(view.W * k)), h = Math.max(1, Math.round(view.H * k));
  if (bgCv.width !== w || bgCv.height !== h) { bgCv.width = w; bgCv.height = h; }
  const c2 = bgCv.getContext('2d'), img = c2.createImageData(w, h), d = img.data;
  const r = view.rect, cx = (r.x + r.w / 2) / view.W, cy = (r.y + r.h / 2) / view.H, A = pl.glow, B = pl.mid, C = pl.base;
  let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let y = 0; y < h; y++) {
    const py = (y / h - cy) / 0.62;
    for (let x = 0; x < w; x++) {
      const px = (x / w - cx) / 0.7, t = Math.sqrt(px * px + py * py);
      const u = t < 0.46 ? t / 0.46 : clamp((t - 0.46) / 0.32, 0, 1), P0 = t < 0.46 ? A : B, P1 = t < 0.46 ? B : C;
      const n = rnd() + rnd() - 1, o = (y * w + x) * 4;
      d[o] = P0[0] + (P1[0] - P0[0]) * u + n; d[o + 1] = P0[1] + (P1[1] - P0[1]) * u + n; d[o + 2] = P0[2] + (P1[2] - P0[2]) * u + n; d[o + 3] = 255;
    }
  }
  c2.putImageData(img, 0, 0);
}
S.paintBackdrop = paintBackdrop;
let bgT = 0;
function paintBackdropSoon() { clearTimeout(bgT); bgT = setTimeout(paintBackdrop, 60); }
function shockLine(x0, y0, x1, y1, strength, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = pal().blend;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(' + pal().shock + ',' + (0.18 * (alpha || 1)).toFixed(3) + ')'; ctx.lineWidth = Math.max(8, view.sc * 0.16);
  ctx.beginPath(); ctx.moveTo(X(x0), Y(y0)); ctx.lineTo(X(x1), Y(y1)); ctx.stroke();
  ctx.strokeStyle = 'rgba(' + pal().shock + ',' + ((0.5 + 0.3 * strength) * (alpha || 1)).toFixed(3) + ')'; ctx.lineWidth = Math.max(2, view.sc * 0.035);
  ctx.beginPath(); ctx.moveTo(X(x0), Y(y0)); ctx.lineTo(X(x1), Y(y1)); ctx.stroke();
  ctx.restore();
}

/* ---------- duct */
function drawDuct(f) {
  const p = sim.cur, fl = f.flow;
  // plume region
  if (f.plumeInfo) drawPlume(f);
  // interior
  ctx.fillStyle = pal().interior;
  ctx.beginPath(); for (let i = 0; i <= 96; i++) { const x = -5 + 10 * i / 96; const y = S.wallAt(x); i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); }
  for (let i = 96; i >= 0; i--) { const x = -5 + 10 * i / 96; ctx.lineTo(X(x), Y(-S.wallAt(x))); } ctx.closePath(); ctx.fill();
  // glass sheen
  const gg = ctx.createLinearGradient(0, Y(1), 0, Y(-1)); gg.addColorStop(0, 'rgba(201,206,212,.07)'); gg.addColorStop(0.5, 'rgba(201,206,212,0)'); gg.addColorStop(1, 'rgba(201,206,212,.05)');
  ctx.fillStyle = gg; ctx.fill();
  // mesh cells under the streaks
  if (p.overlay === 'mesh') drawMesh(f);
  // heater coil glow
  f.solids.forEach(s => {
    if (s.kind === 'heater') {
      const c = rampCss(lerp(600, Math.max(900, s.T), s.glow)), x0 = X(s.x0), x1 = X(s.x1);
      for (const sg of [1, -1]) {
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.globalAlpha = 0.35 + 0.6 * s.glow;
        ctx.beginPath(); const yy = sg * (S.wallAt(0) - 0.12);
        for (let k = 0; k <= 40; k++) { const x = lerp(s.x0, s.x1, k / 40); const y = yy + Math.sin(k * PI / 2) * 0.05 * sg; k ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); }
        ctx.stroke(); ctx.globalAlpha = 1;
      }
      const g2 = ctx.createRadialGradient((x0 + x1) / 2, Y(0), 0, (x0 + x1) / 2, Y(0), (x1 - x0) * 0.8);
      g2.addColorStop(0, rampCss(s.T).replace('rgb', 'rgba').replace(')', ',' + (0.18 * s.glow).toFixed(3) + ')')); g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = pal().blend; ctx.fillStyle = g2; ctx.fillRect(x0 - 50, Y(1.2), x1 - x0 + 100, Y(-1.2) - Y(1.2)); ctx.globalCompositeOperation = 'source-over';
    }
  });
  streaks(1, 'duct');
  (f.shocks || []).forEach(s => shockLine(s.x0, s.y0 * 0.985, s.x1, s.y1 * 0.985, s.strength));
  // walls
  metalStrip(1, -5, 5); metalStrip(-1, -5, 5);
  f.solids.forEach(s => {
    if (s.kind === 'rough') {
      ctx.fillStyle = '#6b7179';
      for (let x = -4.8; x < 5; x += 0.22) for (const sg of [1, -1]) { const y = sg * S.wallAt(x); const hh = 0.03 + 0.06 * s.amount; ctx.fillRect(X(x) - 1, Math.min(Y(y), Y(y - sg * hh)), Math.max(2, 0.05 * view.sc), Math.abs(Y(y - sg * hh) - Y(y))); }
    }
  });
  // bellmouth flange at the inlet, open exit
  for (const sg of [1, -1]) {
    const y = sg * S.wallAt(-5);
    ctx.fillStyle = '#9aa1a9';
    ctx.beginPath(); ctx.moveTo(X(-5), Y(y)); ctx.quadraticCurveTo(X(-5.35), Y(y), X(-5.42), Y(y + sg * 0.32)); ctx.lineTo(X(-5.32), Y(y + sg * 0.34)); ctx.quadraticCurveTo(X(-5.25), Y(y + sg * 0.08), X(-5), Y(y + sg * 0.07)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7d848c'; ctx.fillRect(X(4.95), Math.min(Y(y), Y(y + sg * 0.16)), 0.06 * view.sc, Math.abs(Y(y + sg * 0.16) - Y(y)));
  }
  if (p.overlay === 'gauges') drawGauges(f);
  if (p.overlay === 'cv') drawCV(f);
  if (p.overlay === 'stations') drawStations(f);
  drawGrips(f);
  void fl;
}
/* the jet outside the exit: a tinted body whose edge swells or necks once per cell, the diamond pattern inside it */
function drawPlume(f) {
  const pg = f.plumeInfo, n = 80, x0 = 5, x1 = f.xEnd, pl = pal();
  const Tj = sim.field.sample(5.4, 0).T; rampS(Tj, RGB);
  const col = RGB.join(',');
  ctx.save();
  // body: wide soft pass, then the core
  for (const [grow, a] of [[0.18, 0.05], [0, 0.13]]) {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), h = pg.jetH(x) + grow * (x - 5) / 4; i ? ctx.lineTo(X(x), Y(h)) : ctx.moveTo(X(x), Y(h)); }
    for (let i = n; i >= 0; i--) { const x = lerp(x0, x1, i / n), h = pg.jetH(x) + grow * (x - 5) / 4; ctx.lineTo(X(x), Y(-h)); }
    ctx.closePath();
    const g = ctx.createLinearGradient(X(x0), 0, X(x1), 0); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(0.55, 'rgba(' + col + ',' + (a * 0.55).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    ctx.fillStyle = g; ctx.fill();
  }
  // the jet edge (the shear layer)
  for (const sg of [1, -1]) {
    ctx.beginPath(); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); i ? ctx.lineTo(X(x), Y(sg * pg.jetH(x))) : ctx.moveTo(X(x), Y(sg * pg.jetH(x))); }
    const g = ctx.createLinearGradient(X(x0), 0, X(x1), 0); g.addColorStop(0, inkA(0.42)); g.addColorStop(1, inkA(0));
    ctx.strokeStyle = g; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.globalCompositeOperation = pl.blend;
  (pg.glows || []).forEach(gl => {
    const rx = gl.rx * view.sc, ry = gl.ry * view.sc; if (rx < 1 || ry < 1) return;
    ctx.save(); ctx.translate(X(gl.x), Y(gl.y)); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(' + pal().shock + ',' + ((pl.light ? 0.36 : 0.62) * gl.a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + pal().shock + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 2 * PI); ctx.fill(); ctx.restore();
  });
  (pg.diamonds || []).forEach(d => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(' + pal().shock + ',' + (0.06 * d.a).toFixed(3) + ')'; ctx.lineWidth = Math.max(3, view.sc * 0.045);
    ctx.beginPath(); ctx.moveTo(X(d.x0), Y(d.y0)); ctx.lineTo(X(d.x1), Y(d.y1)); ctx.stroke();
    ctx.strokeStyle = 'rgba(' + pal().shock + ',' + (0.48 * d.a).toFixed(3) + ')'; ctx.lineWidth = Math.max(1, view.sc * 0.011);
    ctx.beginPath(); ctx.moveTo(X(d.x0), Y(d.y0)); ctx.lineTo(X(d.x1), Y(d.y1)); ctx.stroke();
  });
  ctx.restore();
}
function drawPlumeEdge(f) {
  const pg = f.plumeInfo, n = 80, x0 = 5, x1 = f.xEnd;
  for (const sg of [1, -1]) {
    ctx.beginPath(); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); i ? ctx.lineTo(X(x), Y(sg * pg.jetH(x))) : ctx.moveTo(X(x), Y(sg * pg.jetH(x))); }
    const g = ctx.createLinearGradient(X(x0), 0, X(x1), 0); g.addColorStop(0, inkA(0.5)); g.addColorStop(1, inkA(0));
    ctx.strokeStyle = g; ctx.lineWidth = Math.max(1.5, view.sc * 0.016); ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
  }
}
/* three wall gauges: each needle swings from the inlet's reading (straight up) towards low or high pressure, and prints its value */
function drawGauges(f) {
  const xs = sim.cur.shape === 'converging' ? [-4.2, 1, 4.6] : sim.cur.shape === 'straight' ? [-4, 0, 4] : [-4.2, 0, 4.4];
  const plist = xs.map(x => f.sample(x, 0).p), p0k = sim.cur.p0 || 101.325, pl = pal();
  const ref = plist[0], span = Math.max(0.05 * ref, ...plist.map(p => Math.abs(p - ref)));
  ctx.font = '600 14px ' + TF.theme().fontMono; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  xs.forEach((x, k) => {
    const y = -S.wallAt(x) - 0.07, cx = X(x), r = Math.max(12, Math.min(22, view.sc * 0.24)), cy = Y(y) + r + 8;
    ctx.strokeStyle = '#8f969e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, Y(y)); ctx.lineTo(cx, cy - r); ctx.stroke();
    ctx.fillStyle = pl.light ? '#fbfaf7' : '#12161c'; ctx.strokeStyle = pl.light ? '#7c838b' : '#b4bac2'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * PI); ctx.fill(); ctx.stroke();
    // low side blue, high side orange
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(63,156,255,.75)'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.84, PI * 0.75, PI * 1.5); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,122,61,.75)'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.84, PI * 1.5, PI * 2.25); ctx.stroke();
    const v = clamp(0.5 + 0.5 * (plist[k] - ref) / span, 0, 1), a = PI * (0.75 + 1.5 * v);
    ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); ctx.stroke();
    ctx.fillStyle = pl.light ? '#16181d' : '#f4f1ea'; ctx.beginPath(); ctx.arc(cx, cy, 2.4, 0, 2 * PI); ctx.fill();
    const txt = TF.fmt(plist[k] * p0k, 3) + ' kPa';
    const tw = ctx.measureText(txt).width + 10;
    ctx.fillStyle = pl.light ? 'rgba(255,255,255,.85)' : 'rgba(12,15,20,.78)'; roundRect(cx - tw / 2, cy + r + 5, tw, 19, 6); ctx.fill();
    ctx.fillStyle = pl.light ? '#16181d' : '#f4f1ea'; ctx.fillText(txt, cx, cy + r + 8);
  });
}
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
/* the boundary layer: a tinted slab with a crisp edge (the 3D view builds the slab itself and only paints the edge) */
function drawLayerSlab(f, fillIt) {
  const pts = []; for (let i = 0; i <= 96; i++) { const x = lerp(f.X0, f.X1, i / 96); pts.push([x, f.floor + f.deltaAt(x)]); }
  if (fillIt) {
    polyPath(pts.concat([[f.X1, f.floor], [f.X0, f.floor]]), true);
    const g = ctx.createLinearGradient(0, Y(f.floor), 0, Y(f.floor + Math.max(0.1, f.deltaAt(f.X1)))); g.addColorStop(0, 'rgba(63,156,255,.26)'); g.addColorStop(1, 'rgba(63,156,255,.1)');
    ctx.fillStyle = g; ctx.fill();
  }
  polyPath(pts); ctx.strokeStyle = 'rgba(143,208,255,.85)'; ctx.lineWidth = Math.max(1.5, view.sc * 0.018); ctx.stroke();
  // separation: the edge lifts off and a pale bubble sits under it
  if (f.bl.xSep !== null) { const xs = f.X0 + f.bl.xSep * f.sc; ctx.fillStyle = '#ff7a3d'; ctx.beginPath(); ctx.moveTo(X(xs), Y(f.floor) - 2); ctx.lineTo(X(xs) - 7, Y(f.floor) - 14); ctx.lineTo(X(xs) + 7, Y(f.floor) - 14); ctx.closePath(); ctx.fill(); }
}
/* velocity profiles at three stations: arrows from a vertical rake, their tips joined into the profile, area tinted */
function drawCombs(f) {
  const xs = [0.18, 0.52, 0.86].map(t => lerp(f.X0, f.X1, t)), pl = pal();
  const k = 0.95 / Math.max(1e-6, f.U / 340.3);
  xs.forEach(x => {
    const d = Math.max(0.16, f.deltaAt(x) * 1.25), N = 9;
    const tip = j => { const y = f.floor + d * j / N, s = f.sample(x, y); return [x + Math.max(0, s.u) * k, y]; };
    // tinted area under the profile
    ctx.beginPath(); ctx.moveTo(X(x), Y(f.floor)); for (let j = 0; j <= 24; j++) { const y = f.floor + d * j / 24, s = f.sample(x, y); ctx.lineTo(X(x + Math.max(-0.2, s.u) * k), Y(y)); } ctx.lineTo(X(x), Y(f.floor + d)); ctx.closePath();
    ctx.fillStyle = 'rgba(255,122,61,.13)'; ctx.fill();
    ctx.strokeStyle = inkA(0.6); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(x), Y(f.floor)); ctx.lineTo(X(x), Y(f.floor + d)); ctx.stroke();
    ctx.strokeStyle = '#ff7a3d'; ctx.fillStyle = '#ff7a3d'; ctx.lineWidth = 1.6;
    for (let j = 1; j <= N; j++) {
      const [tx, ty] = tip(j); if (tx - x < 0.03) continue;
      ctx.beginPath(); ctx.moveTo(X(x), Y(ty)); ctx.lineTo(X(tx), Y(ty)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X(tx) + 1, Y(ty)); ctx.lineTo(X(tx) - 5, Y(ty) - 3.5); ctx.lineTo(X(tx) - 5, Y(ty) + 3.5); ctx.closePath(); ctx.fill();
    }
    ctx.lineWidth = 2; ctx.beginPath(); for (let j = 0; j <= 24; j++) { const y = f.floor + d * j / 24, s = f.sample(x, y); const px = X(x + Math.max(-0.2, s.u) * k), py = Y(y); j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    void pl;
  });
}
/* rolling vortices in the turbulent part: a few big ones near the edge that grow downstream as they ride along, and
   (for DNS, or LES above the filter size) smaller ones nearer the wall */
function drawEddies(f) {
  const p = sim.cur, rs = p.resolve, pl = pal();
  if (rs === 'rans') return;
  const span = f.X1 - f.X0, t = sim.time;
  const minFrac = rs === 'les' ? clamp(p.cut, 0.02, 1) : 0.08;
  const tiers = [[1, 7], [0.45, 12], [0.2, 20], [0.09, 30]].filter(q => q[0] >= minFrac * 0.999);
  ctx.save(); ctx.globalCompositeOperation = pl.blend; ctx.lineCap = 'round';
  tiers.forEach(([frac, n], ti) => {
    for (let i = 0; i < n; i++) {
      const ph = (i + 0.37 * ti) / n, x = f.X0 + ((ph * span + t * 0.55 * (0.6 + 0.4 * frac) * Math.sqrt(f.U / 20)) % span);
      if (f.stateAt(x) < 1) continue;
      const d = f.deltaAt(x); if (d < 0.03) continue;
      const r = Math.max(0.012, d * 0.36 * frac), yc = f.floor + clamp(d * (0.62 - 0.25 * (1 - frac)) + ((i * 0.618) % 1 - 0.5) * d * 0.3 * (1 - frac), r, d - r * 0.6);
      const rot = -t * (1.6 + 0.9 / frac) + i;
      const fade = Math.min(1, (x - f.X0) / 0.4, (f.X1 - x) / 0.4);
      ctx.strokeStyle = 'rgba(143,208,255,' + ((0.3 + 0.45 * frac) * fade).toFixed(3) + ')'; ctx.lineWidth = Math.max(1, (0.8 + 1.6 * frac) * Math.min(1.5, view.sc / 60));
      // a spiral: two turns tightening to the centre, rolling clockwise (flow left to right over a wall below)
      ctx.beginPath();
      for (let k = 0; k <= 36; k++) { const u = k / 36, a = rot - u * 4 * PI, rr = r * (1 - 0.82 * u); const px = X(x) + Math.cos(a) * rr * view.sc, py = Y(yc) + Math.sin(a) * rr * view.sc; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke();
    }
  });
  ctx.restore();
}
/* one wing: smoke lines with time markers, surface coloured by pressure, the lift arrow */
function cpColour(cp) {
  // suction (cp < 0) warms to orange, pressure (cp > 0) cools to blue; same convention as the pressure arrows
  const s = clamp(-cp / 1.6, -1, 1);
  const base = [150, 156, 164];
  if (s >= 0) return [0, 1, 2].map(j => Math.round(lerp(base[j], [255, 122, 61][j], Math.pow(s, 0.7))));
  return [0, 1, 2].map(j => Math.round(lerp(base[j], [63, 156, 255][j], Math.pow(-s, 0.7))));
}
S.cpColour = cpColour;
function drawSmoke(f, layerOnly) {
  const L = f.streamlines ? f.streamlines() : null; if (!L) return;
  const pl = pal(), period = 1.1, now = sim.time * 0.5;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  L.forEach(pts => {
    ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1])));
    ctx.strokeStyle = inkA(pl.light ? 0.35 : 0.28); ctx.lineWidth = Math.max(1.2, view.sc * 0.016); ctx.stroke();
    if (layerOnly) return;
    // markers released together upstream: equal time apart, so they spread where the air is fast
    ctx.fillStyle = inkA(pl.light ? 0.85 : 0.9);
    let j = 1;
    for (let m = 0; m < 40; m++) {
      const tt = ((now % period) + m * period) * 1; let found = false;
      while (j < pts.length && pts[j][2] < tt) j++;
      if (j >= pts.length) break;
      const a = pts[j - 1], b = pts[j], u = (tt - a[2]) / ((b[2] - a[2]) || 1), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u);
      ctx.beginPath(); ctx.arc(X(x), Y(y), Math.max(1.6, view.sc * 0.022), 0, 2 * PI); ctx.fill(); found = true;
      void found;
    }
  });
  ctx.restore();
}
function drawLift(f) {
  const L = f.lift; if (!L) return;
  const x = X(L.x), y0 = Y(L.y), y1 = Y(L.y + L.len), w = Math.max(3, view.sc * 0.05);
  ctx.save(); ctx.fillStyle = '#ff4f00'; ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1 + w * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y1 - 2); ctx.lineTo(x - w * 2.2, y1 + w * 3); ctx.lineTo(x + w * 2.2, y1 + w * 3); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawMesh(f) {
  const n = Math.round(clamp(sim.cur.cells, 8, 200)), fl = f.flow;
  for (let i = 0; i < n; i++) {
    const xa = -5 + 10 * i / n, xb = -5 + 10 * (i + 1) / n, xm = (xa + xb) / 2;
    const s = f.sample(xm, 0);
    rampS(s.T, RGB);
    ctx.fillStyle = 'rgba(' + RGB.join(',') + ',.42)';
    ctx.beginPath(); ctx.moveTo(X(xa), Y(S.wallAt(xa))); ctx.lineTo(X(xb), Y(S.wallAt(xb))); ctx.lineTo(X(xb), Y(-S.wallAt(xb))); ctx.lineTo(X(xa), Y(-S.wallAt(xa))); ctx.closePath(); ctx.fill();
    if (n <= 120) { ctx.strokeStyle = inkA(.22); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(xa), Y(S.wallAt(xa))); ctx.lineTo(X(xa), Y(-S.wallAt(xa))); ctx.stroke(); }
  }
  void fl;
}
function drawCV(f) {
  const p = sim.cur, x0 = p.cvX0, x1 = p.cvX1, pad = 0.16;
  const h0 = S.wallAt(x0) + pad, h1 = S.wallAt(x1) + pad, hm = Math.max(h0, h1, S.wallAt((x0 + x1) / 2) + pad);
  ctx.save();
  ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
  ctx.strokeRect(X(x0), Y(hm), X(x1) - X(x0), Y(-hm) - Y(hm));
  ctx.setLineDash([]);
  // momentum-flow arrows on the faces (length ∝ (p + rho u^2) A, illustrative)
  const flux = x => { const s = f.sample(x, 0); return (s.rho * s.u * s.u * 1.4 + s.p) * S.wallAt(x); };
  const m0 = flux(x0), m1 = flux(x1), mx = Math.max(m0, m1), L = 1.3;
  const arrow = (x, len, col) => { const yy = 0; const xa = X(x), xb = X(x + len); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xa, Y(yy)); ctx.lineTo(xb, Y(yy)); ctx.stroke(); const d = Math.sign(len) || 1; ctx.beginPath(); ctx.moveTo(xb + d * 9, Y(yy)); ctx.lineTo(xb - d * 3, Y(yy) - 7); ctx.lineTo(xb - d * 3, Y(yy) + 7); ctx.closePath(); ctx.fill(); };
  arrow(x0 - L * m0 / mx, L * m0 / mx * 0.94, '#ff7a3d'); arrow(x1, L * m1 / mx * 0.94, '#ff7a3d');
  // force on the wall inside the box: net = out - in (the duct pushes back)
  const Fw = m1 - m0;
  if (Math.abs(Fw) > 0.02 * mx) { const xm = (x0 + x1) / 2; ctx.globalAlpha = 0.9; arrow(xm + 0.5 * L * Fw / mx, -L * Fw / mx, pal().light ? '#16181d' : '#fff1d6'); ctx.globalAlpha = 1; }
  ctx.restore();
}
function drawStations(f) {
  const xs = [-4.5, -2, 0, 2.5, 4.8];
  xs.forEach((x, i) => {
    const h = S.wallAt(x);
    ctx.strokeStyle = inkA(.5); ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(X(x), Y(h + 0.1)); ctx.lineTo(X(x), Y(-h - 0.1)); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '500 14px ' + TF.theme().fontMono; ctx.fillStyle = inkA(.75); ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(String(i + 1), X(x), Y(-h - 0.14));
  });
}

/* ---------- piston */
function drawPiston(f) {
  const p = sim.cur, xp = f.xMax, top = 1, bot = -1, th = 0.08;
  // interior
  ctx.fillStyle = pal().interior; ctx.fillRect(X(-4), Y(top), X(xp) - X(-4), Y(bot) - Y(top));
  // lagging
  if (p.insulated) {
    ctx.fillStyle = 'rgba(185,168,140,.16)';
    ctx.fillRect(X(-4.1), Y(top + th + 0.22), X(4.1) - X(-4.1), (0.22) * view.sc);
    ctx.fillRect(X(-4.1), Y(bot - th), X(4.1) - X(-4.1), (0.22) * view.sc);
    ctx.strokeStyle = 'rgba(185,168,140,.35)'; ctx.lineWidth = 1;
    for (let x = -4; x < 4.1; x += 0.25) { ctx.beginPath(); ctx.moveTo(X(x), Y(top + th)); ctx.lineTo(X(x + 0.12), Y(top + th + 0.22)); ctx.moveTo(X(x), Y(bot - th)); ctx.lineTo(X(x + 0.12), Y(bot - th - 0.22)); ctx.stroke(); }
  } else if (Math.abs(p.q) > 0.02) {
    // wavy heat arrows through the wall, scaled by q (out when q < 0)
    const out = p.q < 0, mag = Math.abs(p.q);
    ctx.strokeStyle = out ? '#ff7a2e' : '#ff9a3c'; ctx.lineWidth = 2; ctx.globalAlpha = 0.4 + 0.6 * mag;
    for (let x = -3.4; x < Math.min(xp, 3.8); x += 1.1) for (const sg of [1, -1]) {
      const y0 = sg * (top + th + 0.05), len = (0.25 + 0.55 * mag) * sg * (out ? 1 : -1);
      ctx.beginPath();
      for (let k = 0; k <= 16; k++) { const t = k / 16, yy = y0 + (out ? 0 : -len * 0) + len * t, xx = x + Math.sin(t * 3 * PI + sim.time * 6) * 0.06; k ? ctx.lineTo(X(xx), Y(yy)) : ctx.moveTo(X(xx), Y(yy)); }
      ctx.stroke();
      const ye = y0 + len; ctx.beginPath(); ctx.moveTo(X(x - 0.08), Y(ye - 0.1 * Math.sign(len))); ctx.lineTo(X(x), Y(ye)); ctx.lineTo(X(x + 0.08), Y(ye - 0.1 * Math.sign(len))); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // valve jet
  if (p.valve > 0) {
    const Tj = p.T * Math.pow(1 / Math.max(1, p.p), 0.2857);
    rampS(Tj, RGB);
    const g = ctx.createLinearGradient(X(-4), 0, X(-6.2), 0); g.addColorStop(0, 'rgba(' + RGB.join(',') + ',.55)'); g.addColorStop(1, 'rgba(' + RGB.join(',') + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X(-4.1), Y(0.12)); ctx.lineTo(X(-6.2), Y(0.12 + 0.5 * p.valve)); ctx.lineTo(X(-6.2), Y(-0.12 - 0.5 * p.valve)); ctx.lineTo(X(-4.1), Y(-0.12)); ctx.closePath(); ctx.fill();
  }
  streaks(1, 'box');
  // barrel walls (glass) with metal top and bottom
  for (const sg of [1, -1]) {
    const y = sg * top;
    const g = ctx.createLinearGradient(0, Y(y), 0, Y(y + sg * th)); g.addColorStop(0, '#b4bac2'); g.addColorStop(1, '#5d636b');
    ctx.fillStyle = g; ctx.fillRect(X(-4.1), Math.min(Y(y), Y(y + sg * th)), X(4.1) - X(-4.1), th * view.sc);
    ctx.strokeStyle = inkA(.55); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(-4.1), Y(y)); ctx.lineTo(X(4.1), Y(y)); ctx.stroke();
  }
  // end cap
  ctx.fillStyle = '#8f969e'; ctx.fillRect(X(-4.12), Y(top + th), 0.12 * view.sc, (2 * top + 2 * th) * view.sc);
  if (p.valve > 0) { ctx.fillStyle = '#0c0f14'; ctx.fillRect(X(-4.13), Y(0.1), 0.14 * view.sc, 0.2 * view.sc); }
  // piston and rod
  const g2 = ctx.createLinearGradient(X(xp), 0, X(xp + 0.22), 0); g2.addColorStop(0, '#c9ced4'); g2.addColorStop(1, '#6b7179');
  ctx.fillStyle = g2; ctx.fillRect(X(xp), Y(top - 0.01), 0.22 * view.sc, (2 * top - 0.02) * view.sc);
  ctx.fillStyle = '#7d848c'; ctx.fillRect(X(xp + 0.22), Y(0.09), X(6.2) - X(xp + 0.22), 0.18 * view.sc);
  ctx.fillStyle = '#9aa1a9'; ctx.fillRect(X(6.2), Y(0.38), 0.14 * view.sc, 0.76 * view.sc);
  // pressure gauge on the barrel
  const gx = X(-3.3), r = Math.max(14, Math.min(24, view.sc * 0.26)), gy = Y(top + th) - r - 8;
  ctx.strokeStyle = '#8f969e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, Y(top + th)); ctx.lineTo(gx, gy + r); ctx.stroke();
  ctx.fillStyle = '#171b22'; ctx.strokeStyle = '#b4bac2'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(gx, gy, r, 0, 2 * PI); ctx.fill(); ctx.stroke();
  const v = clamp(Math.log(Math.max(0.2, p.p)) / Math.log(12) * 0.85 + 0.12, 0, 1), a = PI * (0.75 + 1.5 * v);
  ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(a) * r * 0.8, gy + Math.sin(a) * r * 0.8); ctx.stroke();
  drawGrips(f);
}

/* ---------- plate */
function drawPlate(f) {
  const p = sim.cur, floor = f.floor, pl = pal();
  // interior between floor and roof
  ctx.fillStyle = pl.interior;
  ctx.beginPath(); ctx.moveTo(X(-5), Y(floor)); for (let i = 0; i <= 40; i++) { const x = -5 + 10 * i / 40; ctx.lineTo(X(x), Y(f.wallTop(x))); } ctx.lineTo(X(5), Y(floor)); ctx.closePath(); ctx.fill();
  if (p.overlay === 'mesh' || p.overlay === 'yplus') drawPlateMesh(f);
  drawLayerSlab(f, true);
  streaks(1, 'plate');
  if (p.overlay === 'eddies') drawEddies(f);
  if (p.overlay === 'profiles') drawCombs(f);
  // plate (floor) and roof
  const g = ctx.createLinearGradient(0, Y(floor), 0, Y(floor - 0.1)); g.addColorStop(0, '#b4bac2'); g.addColorStop(1, '#5d636b');
  ctx.fillStyle = g; ctx.fillRect(X(-5), Y(floor), X(5) - X(-5), 0.1 * view.sc);
  ctx.fillStyle = '#c9ced4'; ctx.beginPath(); ctx.moveTo(X(f.X0 - 0.2), Y(floor)); ctx.lineTo(X(f.X0), Y(floor + 0.025)); ctx.lineTo(X(f.X1), Y(floor + 0.025)); ctx.lineTo(X(f.X1), Y(floor)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = inkA(0.6); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(f.X0), Y(floor + 0.025)); ctx.lineTo(X(f.X1), Y(floor + 0.025)); ctx.stroke();
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const x = -5 + 10 * i / 40; i ? ctx.lineTo(X(x), Y(f.wallTop(x))) : ctx.moveTo(X(x), Y(f.wallTop(x))); }
  ctx.strokeStyle = '#8f969e'; ctx.lineWidth = Math.max(3, 0.06 * view.sc); ctx.stroke();
  drawGrips(f);
}
function drawCpNormals(f) {
  const ol = f.outline;
  for (let i = 0; i < ol.length; i += 4) {
    const a = ol[i], b = ol[(i + 1) % ol.length], cp = a[2];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
    const L = clamp(-cp, -1.2, 3) * 0.26;
    if (Math.abs(L) < 0.015) continue;
    ctx.strokeStyle = L > 0 ? 'rgba(255,122,61,.7)' : 'rgba(63,156,255,.75)'; ctx.lineWidth = Math.max(1.2, view.sc * 0.014);
    ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(a[0] + nx * L), Y(a[1] + ny * L)); ctx.stroke();
  }
}
function drawPistonMarks(f) {
  const p = sim.cur, top = 1, th = 0.08;
  if (p.valve > 0) {
    const Tj = p.T * Math.pow(1 / Math.max(1, p.p), 0.2857);
    rampS(Tj, RGB);
    const g = ctx.createLinearGradient(X(-4), 0, X(-6.2), 0); g.addColorStop(0, 'rgba(' + RGB.join(',') + ',.55)'); g.addColorStop(1, 'rgba(' + RGB.join(',') + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X(-4.1), Y(0.12)); ctx.lineTo(X(-6.2), Y(0.12 + 0.5 * p.valve)); ctx.lineTo(X(-6.2), Y(-0.12 - 0.5 * p.valve)); ctx.lineTo(X(-4.1), Y(-0.12)); ctx.closePath(); ctx.fill();
  }
  const gx = X(-3.3), r = Math.max(14, Math.min(26, view.sc * 0.26)), gy = Y(top + th) - r - 8;
  ctx.strokeStyle = '#8f969e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, Y(top + th)); ctx.lineTo(gx, gy + r); ctx.stroke();
  ctx.fillStyle = '#171b22'; ctx.strokeStyle = '#b4bac2'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(gx, gy, r, 0, 2 * PI); ctx.fill(); ctx.stroke();
  const gv = clamp(Math.log(Math.max(0.2, p.p)) / Math.log(12) * 0.85 + 0.12, 0, 1), ga = PI * (0.75 + 1.5 * gv);
  ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(ga) * r * 0.8, gy + Math.sin(ga) * r * 0.8); ctx.stroke();
  if (!p.insulated && Math.abs(p.q) > 0.02) {
    const out = p.q < 0, mag = Math.abs(p.q);
    ctx.strokeStyle = '#ff9a3c'; ctx.lineWidth = Math.max(2, view.sc * 0.03); ctx.globalAlpha = 0.4 + 0.6 * mag;
    for (let x = -3.4; x < Math.min(f.xMax, 3.8); x += 1.1) for (const sg of [1, -1]) {
      const y0 = sg * 1.13, len = (0.25 + 0.55 * mag) * sg * (out ? 1 : -1);
      ctx.beginPath(); for (let k = 0; k <= 16; k++) { const t = k / 16, yy = y0 + len * t, xx = x + Math.sin(t * 3 * PI + sim.time * 6) * 0.06; k ? ctx.lineTo(X(xx), Y(yy)) : ctx.moveTo(X(xx), Y(yy)); } ctx.stroke();
      const ye = y0 + len; ctx.beginPath(); ctx.moveTo(X(x - 0.08), Y(ye - 0.1 * Math.sign(len))); ctx.lineTo(X(x), Y(ye)); ctx.lineTo(X(x + 0.08), Y(ye - 0.1 * Math.sign(len))); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}
function mul(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function drawPlateMesh(f) {
  const p = sim.cur, rs = p.resolve;
  ctx.strokeStyle = inkA(.18); ctx.lineWidth = 1;
  const nx = rs === 'dns' ? 80 : rs === 'les' ? Math.round(clamp(24 / p.cut / 6, 10, 60)) : 16;
  for (let i = 0; i <= nx; i++) { const x = lerp(f.X0, f.X1, i / nx); ctx.beginPath(); ctx.moveTo(X(x), Y(f.floor)); ctx.lineTo(X(x), Y(f.wallTop(x))); ctx.stroke(); }
  const ny = rs === 'dns' ? 18 : rs === 'les' ? 12 : 8, top = 1;
  for (let j = 1; j <= ny; j++) { const t = Math.pow(j / ny, rs === 'rans' ? 1.6 : 2.4), y = f.floor + t * (top - f.floor); ctx.beginPath(); ctx.moveTo(X(-5), Y(y)); ctx.lineTo(X(5), Y(y)); ctx.stroke(); }
}

/* ---------- cascade */
function drawCascade(f) {
  const p = sim.cur, pl = pal();
  if (!f.row) {
    drawSmoke(f);
    streaks(1, 'free');
    const ol = f.outline;
    if (p.overlay === 'pressure') drawCpNormals(f);
    // the wing, its skin coloured by the pressure on it
    ctx.beginPath(); ol.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1]))); ctx.closePath();
    ctx.fillStyle = pl.light ? '#b4bac2' : '#6b7179'; ctx.fill();
    if (p.overlay !== 'none') {
      ctx.lineWidth = Math.max(3, view.sc * 0.05); ctx.lineCap = 'round';
      for (let i = 0; i < ol.length; i++) { const a = ol[i], b = ol[(i + 1) % ol.length], c = cpColour((a[2] + b[2]) / 2); ctx.strokeStyle = 'rgb(' + c.join(',') + ')'; ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(b[0]), Y(b[1])); ctx.stroke(); }
    } else { ctx.strokeStyle = inkA(0.6); ctx.lineWidth = 1; ctx.stroke(); }
    drawLift(f);
  } else {
    const s = f.solids[0], off = f.moving ? ((sim.time * f.U * f.timeScale) % s.pitch) : 0;
    streaks(1, 'free');
    s.blades.forEach(y0 => {
      const yy = y0 + off;
      if (yy < -3 || yy > 3) return;
      ctx.beginPath();
      const n = 24;
      for (let i = 0; i <= n; i++) { const x = lerp(s.x0, s.x1, i / n), c = s.camberY(x), t = s.thick * Math.sin(PI * Math.pow(i / n, 0.8)) * 0.5; ctx[i ? 'lineTo' : 'moveTo'](X(x), Y(yy + c + t)); }
      for (let i = n; i >= 0; i--) { const x = lerp(s.x0, s.x1, i / n), c = s.camberY(x), t = s.thick * Math.sin(PI * Math.pow(i / n, 0.8)) * 0.5; ctx.lineTo(X(x), Y(yy + c - t)); }
      ctx.closePath(); ctx.fillStyle = f.stalled ? '#8a7a70' : '#9aa1a9'; ctx.fill(); ctx.strokeStyle = inkA(.5); ctx.lineWidth = 1; ctx.stroke();
    });
    if (p.overlay === 'triangles') drawTriangles(f);
    stageTag('diffusion factor ' + f.DF.toFixed(2) + (f.stalled ? ' · stalled' : ''));
  }
  drawGrips(f);
}
function drawTriangles(f) {
  const k = 3.2;
  const arrow = (x0, y0, dx, dy, col) => { ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X(x0), Y(y0)); ctx.lineTo(X(x0 + dx), Y(y0 + dy)); ctx.stroke(); const a = Math.atan2(-(dy), dx); ctx.save(); ctx.translate(X(x0 + dx), Y(y0 + dy)); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-7, -5); ctx.lineTo(-7, 5); ctx.closePath(); ctx.fill(); ctx.restore(); };
  [[-3.6, f.flowAngle(-5)], [2.8, f.flowAngle(5)]].forEach(([x, ang]) => {
    const a = ang * PI / 180, vx = f.Vx * k, vy = -f.Vx * Math.tan(a) * k;
    arrow(x, 1.3, vx, vy, '#3f9cff');
    if (f.moving) { arrow(x, 1.3, vx, vy + f.U * k, '#f4f1ea'); arrow(x + vx, 1.3 + vy, 0, f.U * k, '#ff4f00'); }
  });
}

/* ---------- wedge */
function drawWedge(f) {
  const fl = f.floorY, xc = f.corner[0];
  if (f.machLines) {
    ctx.strokeStyle = inkA(.12); ctx.lineWidth = 1;
    const mu = Math.asin(1 / f.M1);
    for (let x = -6; x < xc; x += 0.5) { ctx.beginPath(); ctx.moveTo(X(x), Y(fl)); ctx.lineTo(X(x + 3.6 / Math.tan(mu)), Y(fl + 3.6)); ctx.stroke(); }
  }
  streaks(1, 'free');
  (f.shocks || []).forEach(s => shockLine(s.x0, s.y0, s.x1, s.y1, s.strength));
  (f.fans || []).forEach(fn => { for (let k = 0; k <= 6; k++) { const a = lerp(fn.a0, fn.a1, k / 6), L = 4; ctx.save(); ctx.globalAlpha = 0.5; shockLine(fn.x, fn.y, fn.x + L * Math.cos(a), fn.y + L * Math.sin(a), 0.05, 0.35); ctx.restore(); } });
  // solid floor and ramp
  ctx.beginPath(); ctx.moveTo(X(-6), Y(fl)); ctx.lineTo(X(xc), Y(fl)); ctx.lineTo(X(6), Y(f.wallBot(6))); ctx.lineTo(X(6), Y(fl - 0.6)); ctx.lineTo(X(-6), Y(fl - 0.6)); ctx.closePath();
  const g = ctx.createLinearGradient(0, Y(fl + 0.4), 0, Y(fl - 0.6)); g.addColorStop(0, '#b4bac2'); g.addColorStop(1, '#3a3f47');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = inkA(.6); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(-6), Y(fl)); ctx.lineTo(X(xc), Y(fl)); ctx.lineTo(X(6), Y(f.wallBot(6))); ctx.stroke();
  stageTag(f.detached ? 'detached bow shock' : null);
  drawGrips(f);
}

/* ---------- engine (the tree's 2D section built from the same profile table) */
/* ---------- engine: a clean section of the turbofan from the same profile table as the tree and the 3D cut-away.
   Gas path tinted by temperature, metal cut faces warming towards the hot end, blade rows as aerofoil shapes, the exergy
   ribbon above, station numbers on a lane below. */
const RIB_COL = { main: [255, 154, 60], d: [232, 67, 42], t: [125, 135, 148], u: [255, 217, 160] };
S.RIB_COL = RIB_COL;
function enginePaths(f) {
  const PR = f.PROFILE;
  const coreLine = (k, sg) => { const pts = []; for (let i = 0; i <= 120; i++) { const x = lerp(-4.42, 4.5, i / 120), b = f.coreBounds(x); pts.push([x, sg * b[k]]); } return pts; };
  const byLine = (k, sg) => { const pts = []; for (let i = 0; i <= 90; i++) { const x = lerp(-4.42, 0.6, i / 90), b = f.bypassBounds(x); pts.push([x, sg * b[k]]); } return pts; };
  return { PR, coreLine, byLine };
}
function polyPath(pts, close) { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1]))); if (close) ctx.closePath(); }
function heatGradient(f, mixK, alpha) {
  // a horizontal gradient that warms metal (or gas) with the local gas temperature
  const g = ctx.createLinearGradient(X(-5.2), 0, X(4.6), 0), base = [143, 150, 158];
  for (let i = 0; i <= 24; i++) {
    const x = lerp(-5.2, 4.6, i / 24); rampS(f.coreT(clamp(x, -5, 4.5)), RGB);
    const k = mixK === 1 ? 1 : mixK * clamp((f.coreT(clamp(x, -5, 4.5)) - 300) / 900, 0.12, 1);
    g.addColorStop(i / 24, 'rgba(' + [0, 1, 2].map(j => Math.round(lerp(base[j], RGB[j], k))).join(',') + ',' + alpha + ')');
  }
  return g;
}
function drawEngine(f) {
  const PR = f.PROFILE, focus = f.focus || 'all', zone = f.ZONES[focus];
  const { coreLine, byLine } = enginePaths(f);
  const pl = pal();
  // gas: bypass a cool wash, core by temperature
  for (const sg of [1, -1]) {
    polyPath(byLine(0, sg).concat(byLine(1, sg).reverse()), true); ctx.fillStyle = pl.light ? 'rgba(63,156,255,.10)' : 'rgba(63,156,255,.09)'; ctx.fill();
    polyPath(coreLine(0, sg).concat(coreLine(1, sg).reverse()), true); ctx.fillStyle = heatGradient(f, 1, pl.light ? 0.3 : 0.26); ctx.fill();
  }
  if (f.ghost === 'duct' && zone) drawGhost(f, zone);
  drawEngineBlades(f, 'all');
  streaks(1, 'engine');
  drawEngineMetal(f);
  // focus: veil everything outside the zone, outline the zone's gas path
  if (zone) {
    ctx.fillStyle = pl.light ? 'rgba(247,245,240,.62)' : 'rgba(12,15,20,.5)';
    ctx.fillRect(X(-6), Y(2.45), X(zone[0]) - X(-6), Y(-2.45) - Y(2.45));
    ctx.fillRect(X(zone[1]), Y(2.45), X(6) - X(zone[1]), Y(-2.45) - Y(2.45));
  }
  drawEngineFront(f);
  if (f.ribbon) drawRibbon(f.ribbon);
}
function drawEngineMetal(f) {
  const PR = f.PROFILE, pl = pal(), edge = inkA(pl.light ? 0.5 : 0.32);
  const metal = heatGradient(f, 0.55, 1);
  const shape = (pts, fill) => { for (const sg of [1, -1]) { polyPath(pts.map(q => [q[0], sg * q[1]]), true); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.stroke(); } };
  const loop = (a, b) => a.concat(b.slice().reverse());
  // nacelle: painted outside, titanium inside, lip
  shape(loop(PR.fanCaseIn, PR.cowlOut), pl.light ? '#c7ccd2' : '#7d848c');
  shape(PR.lip, pl.light ? '#e9e6df' : '#c9ced4');
  shape(loop(PR.coreCowlOut, PR.coreOuter), metal);
  // the rotor: a thin drum under the gas path, discs under the rotor rows, two shafts and the plug
  const drum = []; for (let i = 0; i <= 60; i++) { const x = lerp(-3.25, 2.7, i / 60); drum.push([x, f.coreBounds(x)[0]]); }
  const drumIn = drum.map(q => [q[0], Math.max(0.06, q[1] - 0.07)]).reverse();
  shape(drum.concat(drumIn), metal);
  ROWS2D(f).filter(r => r.rotor && r.zone !== 'fan').forEach(r => {
    const rim = f.coreBounds(r.x)[0] - 0.05, bore = r.zone === 'compressor' && r.x > -2.2 ? 0.28 : r.zone === 'hpt' ? 0.3 : 0.19, w = r.w * 0.8;
    shape([[r.x - 0.025, rim], [r.x + 0.025, rim], [r.x + 0.02, bore + 0.09], [r.x + w / 2, bore + 0.05], [r.x + w / 2, bore], [r.x - w / 2, bore], [r.x - w / 2, bore + 0.05], [r.x - 0.02, bore + 0.09]], metal);
  });
  shape([[-3.6, 0.13], [2.9, 0.13], [2.9, 0.09], [-3.6, 0.09]], pl.light ? '#9aa1a9' : '#5d636b');
  shape([[-2.3, 0.23], [1.4, 0.23], [1.4, 0.19], [-2.3, 0.19]], pl.light ? '#9aa1a9' : '#6b7179');
  shape([[-4.45, 0.0001]].concat(PR.spinner, PR.fanHub, [[-3.25, 0.58], [-3.9, 0.45], [-4.2, 0.22], [-4.33, 0.0001]]), pl.light ? '#b4bac2' : '#5d636b');
  shape(PR.plug.concat([[4.3, 0.0001], [3.75, 0.24], [3.3, 0.44], [2.95, 0.52], [2.7, 0.52]]), metal);
  // combustor liner and its glow
  for (const sg of [1, -1]) {
    const yi = sg * 0.72, g = ctx.createRadialGradient(X(0.5), Y(yi), 0, X(0.5), Y(yi), 0.55 * view.sc);
    g.addColorStop(0, 'rgba(255,190,110,.55)'); g.addColorStop(0.5, 'rgba(255,110,40,.22)'); g.addColorStop(1, 'rgba(255,79,0,0)');
    ctx.save(); ctx.globalCompositeOperation = pl.blend; ctx.fillStyle = g; polyPath(PR.linerOuter.concat(PR.linerInner.slice().reverse()).map(q => [q[0], sg * q[1]]), true); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,154,60,.85)'; ctx.lineWidth = 1.5;
    polyPath(PR.linerOuter.map(q => [q[0], sg * q[1]])); ctx.stroke(); polyPath(PR.linerInner.map(q => [q[0], sg * q[1]])); ctx.stroke();
  }
}
function ROWS2D(f) {
  // the profile's rows, alternately rotor and stator inside each module, plus the fan's outlet guide vanes in the bypass
  if (f._rows) return f._rows;
  const out = []; let last = null, k = 0;
  f.ROWS.forEach(r => { if (r.zone !== last) { k = 0; last = r.zone; } out.push(Object.assign({ rotor: r.zone === 'fan' ? true : (r.zone === 'hpt' || r.zone === 'lpt') ? k % 2 === 1 : k % 2 === 0 }, r)); k++; });
  f._rows = out; return out;
}
function drawEngineBlades(f) {
  const PR = f.PROFILE, R = f.radiusAt, pl = pal();
  ROWS2D(f).forEach(r => {
    const isFan = r.zone === 'fan';
    for (const sg of [1, -1]) {
      const lo = isFan ? R(PR.fanHub, r.x) + 0.02 : f.coreBounds(r.x)[0] + 0.01, hi = isFan ? R(PR.fanCaseIn, r.x) - 0.02 : f.coreBounds(r.x)[1] - 0.012;
      const w = r.w, sweep = isFan ? 0.1 : 0.02, pts = [];
      // meridional view of a blade: leading edge swept back towards the tip, a little narrower at the tip
      for (let i = 0; i <= 10; i++) { const t = i / 10, y = lerp(lo, hi, t); pts.push([r.x - w / 2 + sweep * t * t, y]); }
      for (let i = 10; i >= 0; i--) { const t = i / 10, y = lerp(lo, hi, t); pts.push([r.x + w / 2 - (isFan ? 0.06 : 0.015) * t, y]); }
      polyPath(pts.map(q => [q[0], sg * q[1]]), true);
      const hot = r.zone === 'hpt' || r.zone === 'lpt';
      rampS(f.coreT(r.x), RGB);
      const c = hot ? [0, 1, 2].map(j => Math.round(lerp(150, RGB[j], r.zone === 'hpt' ? 0.4 : 0.22))) : r.rotor ? [201, 206, 212] : [158, 165, 173];
      ctx.fillStyle = 'rgba(' + c.join(',') + ',' + (pl.light ? 0.9 : 0.78) + ')'; ctx.fill();
      ctx.strokeStyle = inkA(pl.light ? 0.4 : 0.25); ctx.lineWidth = 1; ctx.stroke();
    }
  });
  // fan outlet guide vanes across the bypass
  for (const sg of [1, -1]) { const x = -2.62, b = f.bypassBounds(x); polyPath([[x - 0.09, b[0]], [x + 0.09, b[0]], [x + 0.06, b[1]], [x - 0.07, b[1]]].map(q => [q[0], sg * q[1]]), true); ctx.fillStyle = 'rgba(158,165,173,.6)'; ctx.fill(); }
}
/* everything drawn in the cut plane in front of the gas (the 3D view paints this onto its overlay plane) */
function drawEngineFront(f) {
  const focus = f.focus || 'all', zone = f.ZONES[focus], pl = pal();
  if (zone) {
    const by = focus === 'bypass' || focus === 'fan-nozzle', wide = focus === 'fan' || focus === 'inlet';
    for (const sg of [1, -1]) {
      const top = [], bot = [];
      for (let i = 0; i <= 30; i++) {
        const x = lerp(zone[0], zone[1], i / 30), cb = f.coreBounds(x), bb = f.bypassBounds(x);
        const lo = wide ? cb[0] : by ? bb[0] : cb[0], hi = wide ? (x < -4.25 ? 1.95 : f.radiusAt(f.PROFILE.fanCaseIn, x)) : by ? bb[1] : cb[1];
        top.push([x, sg * hi]); bot.push([x, sg * lo]);
      }
      polyPath(top.concat(bot.reverse()), true);
      ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = Math.max(2, view.sc * 0.028); ctx.setLineDash([]); ctx.stroke();
      ctx.fillStyle = 'rgba(255,79,0,.07)'; ctx.fill();
    }
  }
  if (f.ghost === 'duct' && zone && view.gl) drawGhost(f, zone);
}
function drawGhost(f, zone) {
  const cx = clamp((zone[0] + zone[1]) / 2, -3.5, 3.5), w = 2.2, h = 0.42, oy = -2.48, pl = pal();
  ctx.save();
  ctx.strokeStyle = '#ff7a3d'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]);
  ctx.beginPath(); ctx.moveTo(X(cx), Y(-1.3)); ctx.lineTo(X(cx), Y(oy + h + 0.08)); ctx.stroke(); ctx.setLineDash([]);
  for (const sg of [1, -1]) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const x = -5 + 10 * i / 40; const y = sg * S.wallAt(x) * h; i ? ctx.lineTo(X(cx + x * w / 10), Y(oy + y)) : ctx.moveTo(X(cx + x * w / 10), Y(oy + y)); } ctx.strokeStyle = pl.light ? '#5d636b' : '#c9ced4'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.restore();
}
function drawRibbon(rb) {
  const pl = pal();
  const fill = (poly, c, a) => { polyPath(poly, true); ctx.fillStyle = 'rgba(' + c.join(',') + ',' + a + ')'; ctx.fill(); };
  const g = ctx.createLinearGradient(X(rb.x0), 0, X(rb.xs), 0); g.addColorStop(0, 'rgba(255,180,90,.95)'); g.addColorStop(1, 'rgba(255,154,60,.9)');
  polyPath(rb.main, true); ctx.fillStyle = g; ctx.fill();
  rb.strands.forEach(s => {
    fill(s.poly, RIB_COL[s.kind], s.kind === 't' ? (pl.light ? 0.75 : 0.85) : 0.95);
    if (s.arrow) { const t = s.tip, w = s.w; polyPath([[t[0] - 0.02, t[1] + w * 0.9], [t[0] + 0.22, t[1]], [t[0] - 0.02, t[1] - w * 0.9]], true); ctx.fillStyle = 'rgba(' + RIB_COL.u.join(',') + ',.95)'; ctx.fill(); }
  });
  ctx.strokeStyle = inkA(0.25); ctx.lineWidth = 1; polyPath(rb.main, true); ctx.stroke();
}

/* ---------- grips and probe drawn on the canvas (hit proxies are DOM) */
let pulseT = 0, pulseId = null;
function pulse(id) { pulseId = id; pulseT = performance.now(); wake(); const e = over && over.querySelector('[data-grip="' + id + '"]'); if (e) { e.classList.remove('pulse'); void e.offsetWidth; e.classList.add('pulse'); } }
function drawGrips() {
  S.grips().forEach(g => {
    const [px, py] = [X(g.at[0]), Y(g.at[1])];
    const r = Math.max(7, Math.min(12, 0.16 * view.sc));
    const glow = ctx.createRadialGradient(px, py, 0, px, py, r * 3);
    glow.addColorStop(0, 'rgba(255,79,0,.45)'); glow.addColorStop(1, 'rgba(255,79,0,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(px, py, r * 3, 0, 2 * PI); ctx.fill();
    ctx.fillStyle = '#ff4f00'; ctx.beginPath(); ctx.arc(px, py, r, 0, 2 * PI); ctx.fill();
    ctx.strokeStyle = 'rgba(26,11,3,.65)'; ctx.lineWidth = 1.5;
    // grip ridges show the drag axis
    ctx.beginPath();
    if (g.axis === 'x') { ctx.moveTo(px - 3, py - r * 0.5); ctx.lineTo(px - 3, py + r * 0.5); ctx.moveTo(px + 3, py - r * 0.5); ctx.lineTo(px + 3, py + r * 0.5); }
    else { ctx.moveTo(px - r * 0.5, py - 3); ctx.lineTo(px + r * 0.5, py - 3); ctx.moveTo(px - r * 0.5, py + 3); ctx.lineTo(px + r * 0.5, py + 3); }
    ctx.stroke();
  });
}
function drawProbe(f) {
  if (!sim.scene.probes || sim.sceneId === 'engine') return;
  const x = sim.probeX, top = sim.sceneId === 'duct' ? S.wallAt(clamp(x, -5, 5)) : f.wallTop ? f.wallTop(x) : 1;
  const bot = sim.sceneId === 'duct' ? -top : f.wallBot ? f.wallBot(x) : -1;
  ctx.strokeStyle = inkA(.55); ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
  ctx.beginPath(); ctx.moveTo(X(x), Y(Math.min(top, 2.4))); ctx.lineTo(X(x), Y(Math.max(bot, -2.4))); ctx.stroke(); ctx.setLineDash([]);
  const py = sim.sceneId === 'duct' ? 0 : sim.probeY;
  ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.arc(X(x), Y(py), Math.max(4, 0.07 * view.sc), 0, 2 * PI); ctx.fill();
  ctx.strokeStyle = '#0c0f14'; ctx.lineWidth = 2; ctx.stroke();
}
function stageTag() { }
/* the corner tag says when the picture bends the truth (exaggerated scale, simple models) */
function sceneTag() {
  const f = sim.field, id = sim.sceneId; if (!f) return null;
  if (view.extTag) return view.extTag;
  if (id === 'plate') return 'layer height ×' + Math.round(f.ys) + (f.bl.state.indexOf(1) >= 0 && f.bl.xSep !== null && f.bl.state[f.bl.state.length - 1] === 2 ? ' · turbulent separation: simple estimate' : '');
  if (id === 'cascade') return f.row ? 'diffusion factor ' + f.DF.toFixed(2) + (f.stalled ? ' · stalled' : '') : f.stalled ? 'stalled · illustrative stall model' : null;
  if (id === 'wedge') return f.detached ? 'detached bow shock' : null;
  return null;
}
S.sceneTag = sceneTag;

/* ------------------------------------------------------------------ overlay painter for the 3D renderer
   Paints the same overlays the flat renderer draws (gauges, control volume, mesh cells, stations, velocity combs, eddies,
   blade triangles, exergy bars, the duct ghost) into a 2D canvas laid out in rig units, which the 3D stage maps onto a plane.
   layer 'back' = things behind the air (mesh cells, plate mesh); 'front' = everything else. */
S.paintOverlay = function (c2, map, layer) {
  const f = sim.field; if (!f) return;
  const sv = { ctx, cx: view.cx, cy: view.cy, sc: view.sc };
  ctx = c2; view.sc = map.sc; view.cx = -map.xa * map.sc; view.cy = map.yb * map.sc;
  try {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c2.canvas.width, c2.canvas.height);
    const k = map.k || 1; ctx.setTransform(k, 0, 0, k, 0, 0);
    const p = sim.cur, id = sim.sceneId;
    if (layer === 'back') {
      if (id === 'duct' && p.overlay === 'mesh') drawMesh(f);
      if (id === 'plate' && (p.overlay === 'mesh' || p.overlay === 'yplus')) drawPlateMesh(f);
    } else {
      if (id === 'duct') { if (p.overlay === 'gauges') drawGauges(f); if (p.overlay === 'cv') drawCV(f); if (p.overlay === 'stations') drawStations(f); }
      if (id === 'plate') { if (p.overlay === 'profiles') drawCombs(f); if (p.overlay === 'eddies') drawEddies(f); if (f.bl.xSep !== null) { const xs = f.X0 + f.bl.xSep * f.sc; ctx.fillStyle = '#ff7a3d'; ctx.beginPath(); ctx.moveTo(X(xs), Y(f.floor) - 2); ctx.lineTo(X(xs) - 9, Y(f.floor) - 18); ctx.lineTo(X(xs) + 9, Y(f.floor) - 18); ctx.closePath(); ctx.fill(); } }
      if (id === 'duct' && f.plumeInfo && f.plumeInfo.kind !== 'subsonic') drawPlumeEdge(f);
      if (id === 'cascade' && f.row && p.overlay === 'triangles') drawTriangles(f);
      if (id === 'cascade' && !f.row && p.overlay === 'pressure') drawCpNormals(f);
      if (id === 'engine') drawEngineFront(f);
      if (id === 'wedge' && f.machLines) { const mu = Math.asin(1 / f.M1); ctx.strokeStyle = inkA(.16); ctx.lineWidth = 1.5; for (let x = -6; x < f.corner[0]; x += 0.5) { ctx.beginPath(); ctx.moveTo(X(x), Y(f.floorY)); ctx.lineTo(X(x + 3.6 / Math.tan(mu)), Y(f.floorY + 3.6)); ctx.stroke(); } }
      if (id === 'piston') drawPistonMarks(f);
      drawProbe(f);
    }
  } finally { ctx = sv.ctx; view.cx = sv.cx; view.cy = sv.cy; view.sc = sv.sc; }
};
S.setTag = t => { view.extTag = t || null; wake(); };

/* ------------------------------------------------------------------ DOM overlay: grips, probe, labels, tag */
const overEls = { grips: {}, labels: [], probe: null, tag: null, labelKey: '' };
function syncOverlay(rebuildAll) {
  if (!over) return;
  const grips = S.grips(), want = new Set(grips.map(g => g.id));
  Object.keys(overEls.grips).forEach(id => { if (!want.has(id)) { overEls.grips[id].remove(); delete overEls.grips[id]; } });
  grips.forEach(g => {
    let e = overEls.grips[g.id];
    if (!e) {
      e = TF.el('button', { class: 'grip', 'data-grip': g.id, 'data-axis': g.axis, role: 'slider', type: 'button', 'aria-label': g.label, title: g.label }, TF.el('span', { class: 'grip-tip' }, g.label));
      e.addEventListener('pointerdown', ev => startGrip(ev, g.id));
      e.addEventListener('keydown', ev => {
        const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[ev.key]; if (!d) return;
        ev.preventDefault(); S.nudgeGrip(g.id, (g.id === 'cv0' || g.id === 'cv1' || g.id === 'piston') ? d : d, ev.shiftKey);
        e.setAttribute('aria-valuetext', S.gripValueText(g.id));
      });
      over.append(e); overEls.grips[g.id] = e;
    }
    const pt = S.project(g.at[0], g.at[1], sim.sceneId === 'duct' || sim.sceneId === 'piston' || sim.sceneId === 'plate' ? 0.6 : 0);
    e.style.transform = 'translate(' + Math.round(pt[0]) + 'px,' + Math.round(pt[1]) + 'px)';
    e._at = pt; if (!e._tip) e._tip = e.querySelector('.grip-tip');
    e.setAttribute('aria-valuetext', S.gripValueText(g.id));
  });
  // probe handle
  if (sim.scene && sim.scene.probes && sim.sceneId !== 'engine') {
    if (!overEls.probe) {
      overEls.probe = TF.el('button', { class: 'probe-h', type: 'button', role: 'slider', 'aria-label': 'Probe: drag along the flow to read the air here' }, TF.el('span', { class: 'grip-tip' }, 'Drag the probe'));
      overEls.probe.addEventListener('pointerdown', ev => startGrip(ev, '__probe'));
      overEls.probe.addEventListener('keydown', ev => { const d = { ArrowRight: 0.1, ArrowLeft: -0.1, ArrowUp: 0.02, ArrowDown: -0.02 }[ev.key]; if (d === undefined) return; ev.preventDefault(); const k = ev.shiftKey ? 10 : 1; if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') S.setProbe(sim.probeX, sim.probeY + d * k); else S.setProbe(clamp(sim.probeX + d * k, -5, 5)); });
      over.append(overEls.probe);
    }
    const py = sim.sceneId === 'duct' ? 0 : sim.probeY;
    const pt = S.project(sim.probeX, py, 0);
    overEls.probe.style.transform = 'translate(' + Math.round(pt[0]) + 'px,' + Math.round(pt[1]) + 'px)'; overEls.probe._at = pt;
    overEls.probe.hidden = false;
    overEls.probe.setAttribute('aria-valuetext', (S.probeReadouts() || []).map(r => r.label + ' ' + r.value + (r.unit ? ' ' + r.unit : '')).join(', '));
  } else if (overEls.probe) overEls.probe.hidden = true;
  placeLabels(rebuildAll);
  // corner tag
  if (!overEls.tag) { overEls.tag = TF.el('div', { class: 'st-tag' }); over.append(overEls.tag); }
  view.tag = sceneTag();
  overEls.tag.textContent = view.tag || ''; overEls.tag.hidden = !view.tag;
  const r = view.rect; overEls.tag.style.transform = 'translate(' + Math.round(r.x + 4) + 'px,' + Math.round(r.y + 4) + 'px)';
}
/* Labels: the beat's own (at most three) plus the scene's (one per component, e.g. the exergy strands). Each sits above,
   below or right of its anchor with a leader; they are kept apart from each other and from the grips, and inside the
   stage's safe rectangle. A grip's hint hides when a label would cover it. */
function allLabels() {
  const out = [], f = sim.field, p = sim.cur, id = sim.sceneId; out.hint = null;
  (sim.labels || []).forEach(l => {
    // "fastest here" pointing at a waist that is not squeezed would be wrong: hand over to the grip's own hint instead
    if (id === 'duct' && l.y >= 0 && Math.abs(l.x) < 0.8 && (p.shape === 'venturi' || p.shape === 'cd') && p.throat > 0.9) { out.hint = 'throat'; return; }
    out.push(Object.assign({ beat: true }, l));
  });
  ((f && f.autoLabels) || []).forEach(l => out.push(l));
  return out;
}
const KIND_CHIP = { d: [232, 67, 42], t: [125, 135, 148], u: [255, 217, 160], fuel: [255, 154, 60] };
function placeLabels(rebuild) {
  const L = allLabels(), pl = pal(), key = L.map(l => l.text + '|' + (l.kind || '')).join('§') + (pl.light ? 'L' : 'D');
  if (rebuild || key !== overEls.labelKey) {
    overEls.labels.forEach(e => e.remove()); overEls.labels = []; overEls.labelKey = key;
    L.forEach(l => {
      const chip = KIND_CHIP[l.kind] ? TF.el('i', { 'aria-hidden': 'true', style: 'display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:7px;vertical-align:0;background:rgb(' + KIND_CHIP[l.kind].join(',') + ')' }) : null;
      const span = TF.el('span', null, chip, l.text);
      span.style.cssText = 'left:0;top:0;bottom:auto' + (pl.light ? ';background:' + pl.labelBg + ';color:#16181d;border-color:#16181d22' : '') + (l.kind === 'focus' ? ';border-color:#ff4f00aa' : '');
      const lead = TF.el('i', { 'aria-hidden': 'true' }), dot = TF.el('i', { 'aria-hidden': 'true' });
      lead.style.cssText = 'position:absolute;left:0;top:0;width:1px;transform-origin:0 0;background:' + inkA(0.5);
      dot.style.cssText = 'position:absolute;left:-2.5px;top:-2.5px;width:5px;height:5px;border-radius:50%;background:' + inkA(0.75);
      const e = TF.el('div', { class: 'st-label' + (l.kind ? ' k-' + l.kind : '') }, lead, dot, span);
      e.style.setProperty('--lead', '0px'); e.style.transform = 'none';
      e._span = span; e._lead = lead; e._dot = dot;
      over.append(e); overEls.labels.push(e);
    });
  }
  const r = view.rect, placed = [], obst = [], id = sim.sceneId;
  const gripPts = [];
  Object.keys(overEls.grips).forEach(k => { const g = overEls.grips[k]; if (g._at) { gripPts.push([k, g]); obst.push({ x: g._at[0] - 20, y: g._at[1] - 20, w: 40, h: 40 }); } });
  if (overEls.probe && !overEls.probe.hidden && overEls.probe._at) obst.push({ x: overEls.probe._at[0] - 9, y: overEls.probe._at[1] - 9, w: 18, h: 18 });
  // live readout cards float over the stage: keep labels and tips off them too
  { const ob = over.getBoundingClientRect(); D.querySelectorAll('#dkRo .rd').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && q.height && q.bottom > ob.top && q.top < ob.bottom) obst.push({ x: q.left - ob.left, y: q.top - ob.top, w: q.width, h: q.height }); }); }
  placeStations(r, obst).forEach(b => obst.push(b));
  const hit = (b, pad) => placed.concat(obst).find(o => b.x < o.x + o.w + pad && b.x + b.w + pad > o.x && b.y < o.y + o.h + pad && b.y + b.h + pad > o.y);
  const order = L.map((l, i) => i).sort((a, b) => (L[b].beat ? 1 : 0) - (L[a].beat ? 1 : 0) || L[a].x - L[b].x);
  order.forEach(i => {
    const l = L[i], e = overEls.labels[i]; if (!e) return;
    const ay = l.ay !== undefined ? l.ay : (id === 'duct' && l.x >= -5 && l.x <= 5 ? S.wallAt(clamp(l.x, -5, 5)) * (l.y >= 0 ? 1 : -1) : l.y);
    const A = S.project(l.x, ay, 0);
    const dir = l.dir || (l.y >= 0 ? 'up' : 'down');
    if (!e._w || rebuild) { e._w = e._span.offsetWidth || 120; e._h = e._span.offsetHeight || 26; }
    const w = e._w, h = e._h, lead = l.beat ? 30 : l.kind === 'd' || l.kind === 'fuel' ? 8 : 14;
    const b = { x: 0, y: 0, w, h };
    if (l.ly !== undefined) { const B = S.project(l.x, l.ly, 0); b.x = B[0] - w / 2; b.y = dir === 'down' ? B[1] : B[1] - h; }
    else if (dir === 'up') { b.x = A[0] - w / 2; b.y = A[1] - lead - h; }
    else if (dir === 'down') { b.x = A[0] - w / 2; b.y = A[1] + lead; }
    else { b.x = A[0] + 10; b.y = A[1] - h / 2; }
    const fit = () => { b.x = clamp(b.x, r.x + 2, Math.max(r.x + 2, r.x + r.w - w - 2)); b.y = clamp(b.y, Math.max(56, r.y - 18), Math.max(r.y, r.y + r.h - h + 6)); };
    fit();
    for (let it = 0; it < 14; it++) {
      const o = hit(b, 4); if (!o) break;
      if (dir === 'down' || (dir === 'right' && it % 2 === 0)) b.y = o.y + o.h + 5; else b.y = o.y - h - 5;
      const before = b.y; fit(); if (Math.abs(before - b.y) > 1 && it > 6) { b.x += (it % 2 ? -1 : 1) * (w / 2 + 6); fit(); }
    }
    // still on top of something (a narrow stage clamps labels back onto each other): scan nearby slots for a free one
    if (hit(b, 4)) {
      const x0 = b.x, y0 = b.y, step = h + 5;
      scan: for (let k = 1; k <= 6; k++) for (const dy of [-k * step, k * step]) for (const dx of [0, -w / 2, w / 2, -w]) {
        b.x = x0 + dx; b.y = y0 + dy; const bx = b.x, by = b.y; fit();
        if (Math.abs(bx - b.x) < 1 && Math.abs(by - b.y) < 1 && !hit(b, 4)) break scan;
        b.x = x0; b.y = y0;
      }
    }
    placed.push({ x: b.x, y: b.y, w, h });
    const nx = clamp(A[0], b.x + 8, b.x + w - 8), ny = clamp(A[1], b.y, b.y + h), dx = nx - A[0], dy = ny - A[1], dist = Math.hypot(dx, dy);
    e._span.style.transform = 'translate(' + Math.round(b.x) + 'px,' + Math.round(b.y) + 'px)';
    e._lead.style.transform = 'translate(' + Math.round(A[0]) + 'px,' + Math.round(A[1]) + 'px) rotate(' + Math.atan2(-dx, dy).toFixed(4) + 'rad)';
    e._lead.style.height = Math.max(0, dist - 1).toFixed(1) + 'px'; e._lead.hidden = dist < 5;
    e._dot.style.transform = 'translate(' + Math.round(A[0]) + 'px,' + Math.round(A[1]) + 'px)'; e._dot.hidden = dist < 5;
  });
  // grip hints: hidden when asked to be quiet, or when a label sits where the hint would be; shown on their own when a
  // label was withdrawn in their favour
  gripPts.forEach(([k, g]) => {
    const tip = g._tip; if (!tip) return;
    if (!g._tw) { g._tw = tip.offsetWidth || 200; g._th = tip.offsetHeight || 30; }
    const tb = { x: g._at[0] - g._tw / 2, y: g._at[1] - 22 - 4 - g._th, w: g._tw, h: g._th };
    const covered = placed.some(o => tb.x < o.x + o.w && tb.x + tb.w > o.x && tb.y < o.y + o.h && tb.y + tb.h > o.y);
    const show = L.hint === k && !view.quietTips;
    tip.style.opacity = view.quietTips || covered ? '0' : show ? '1' : '';
    tip.style.visibility = view.quietTips || covered ? 'hidden' : '';
    const shift = clamp(tb.x, r.x, r.x + r.w - tb.w) - tb.x;
    tip.style.transform = show || Math.abs(shift) > 1 ? 'translate(calc(-50% + ' + Math.round(shift) + 'px),0)' : '';
  });
}
/* engine station numbers (t13). Laid out in screen space so they never crowd at any size: every number hangs from the
   engine's lower outline on a dashed leader. The key stations (0 free stream, 2 fan face, 3 compressor exit, 4 turbine
   entry, 5 turbine exit, 9 nozzle exit) take the first row; the others (13, 25, 45, 19) a second row under them (or the
   first if that is where there is room), else they fold to a small dot that shows its number on hover, focus or tap. On a
   narrow stage, or an engine drawn small, only the key stations are printed. Each number names its station on hover. Classes are rig-stn-* (never shared with the page's views). */
const STN_KEY = { 0: 1, 2: 1, 3: 1, 4: 1, 5: 1, 9: 1 }, STN_PRI = { 3: 0, 0: 1, 9: 2, 4: 3, 2: 4, 5: 5 };   // which key numbers win a tight row
const STN_NAME = { 0: 'free stream', 2: 'fan face', 13: 'fan exit, bypass', 25: 'core compressor entry', 3: 'compressor exit, combustor entry', 4: 'turbine entry', 45: 'between the turbines', 5: 'turbine exit', 9: 'core nozzle exit', 19: 'bypass nozzle exit' };
const SVGNS = 'http://www.w3.org/2000/svg';
function placeStations(r, obst) {
  const f = sim.field, on = sim.sceneId === 'engine' && f && f.stations && f.STATIONS;
  let st = overEls.stn;
  if (!on) { if (st) { st.svg.remove(); st.items.forEach(it => it.el.remove()); overEls.stn = null; } return []; }
  const pl = pal();
  if (!st || st.light !== pl.light) {
    if (st) { st.svg.remove(); st.items.forEach(it => it.el.remove()); }
    const svg = D.createElementNS(SVGNS, 'svg'); svg.setAttribute('class', 'rig-stn-lines'); svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    over.prepend(svg);
    st = overEls.stn = { svg, light: pl.light, items: f.STATIONS.map(([n, x]) => {
      const key = !!STN_KEY[n], el = TF.el('button', { type: 'button', class: 'rig-stn' + (key ? ' rig-stn-key' : ''), 'aria-label': 'Station ' + n + ': ' + STN_NAME[n] },
        TF.el('span', { class: 'rig-stn-n' }, n), TF.el('span', { class: 'rig-stn-x' }, n + ' · ' + STN_NAME[n]));
      el.addEventListener('click', () => { const was = el.classList.contains('rig-stn-open'); st.items.forEach(o => o.el.classList.remove('rig-stn-open')); if (!was) el.classList.add('rig-stn-open'); });
      over.append(el);
      const ln = D.createElementNS(SVGNS, 'line'); ln.setAttribute('stroke-dasharray', '2 3'); ln.setAttribute('stroke-width', '1'); svg.append(ln);
      const dot = D.createElementNS(SVGNS, 'circle'); dot.setAttribute('r', '2'); svg.append(dot);
      return { n, x, key, el, ln, dot, w: 0 };
    }) };
  }
  const lane = -2.47, rowH = 22, gap = 6, boxes = [];
  const ink = pl.light ? '22,24,29' : '244,241,234';
  st.items.forEach(it => {
    if (!it.w) it.w = it.el.querySelector('.rig-stn-n').offsetWidth + 14 || 28;
    const isBy = it.n === '13' || it.n === '19', yTop = isBy ? -f.bypassBounds(it.x)[0] - 0.02 : it.x < -4.4 ? -1.9 : -f.coreBounds(Math.min(it.x, 4.4))[1];
    it.A = S.project(it.x, yTop, 0.02); it.L = S.project(it.x, lane, 0.02);
  });
  // narrow: a phone stage, or an engine drawn small (the pane layout): key stations only, on one row
  const xs = st.items.map(it => it.L[0]), narrow = r.w < 560 || Math.max(...xs) - Math.min(...xs) < 300;
  // rows: key stations first, then the others where they fit
  const rows = [[], []], fits = (row, b) => !rows[row].some(o => b.x < o.x + o.w + gap && b.x + b.w + gap > o.x) && !obst.some(o => b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y);
  const left = r.x + 2, right = r.x + r.w - 2;
  const order = st.items.slice().sort((a, b) => (b.key - a.key) || (a.key ? STN_PRI[a.n] - STN_PRI[b.n] : a.L[0] - b.L[0]));
  let base = -1e9; st.items.forEach(it => { base = Math.max(base, it.L[1]); });
  const h = 22, maxRows = narrow ? 1 : 2;
  base = Math.min(base + 4, r.y + r.h - h * (narrow ? 1 : 2) - 2);
  order.forEach(it => {
    it.row = -1;
    if (narrow && !it.key) return;
    for (const row of it.key ? [0, 1] : [1, 0]) {
      if (row >= maxRows) continue;
      const b = { x: clamp(it.L[0] - it.w / 2, left, right - it.w), y: base + row * rowH, w: it.w, h };
      if (fits(row, b)) { it.row = row; it.b = b; rows[row].push(b); break; }
    }
    if (it.row < 0 && it.key && !narrow) { const b = { x: clamp(it.L[0] - it.w / 2, left, right - it.w), y: base + rowH, w: it.w, h }; it.row = 1; it.b = b; rows[1].push(b); }
  });
  const dots = [];
  st.items.forEach(it => {
    const shown = it.row >= 0, e = it.el;
    e.classList.toggle('rig-stn-fold', !shown); e.tabIndex = shown ? -1 : 0;   // printed numbers need no tab stop; a folded one does
    let tx, ty;
    if (shown) { tx = it.b.x; ty = it.b.y; boxes.push(it.b); }
    else { tx = clamp(it.L[0], left + 8, right - 8) - 8; ty = base - 20; }   // a folded station: a small dot above the row
    // two folded dots on top of each other would read as a smudge: the later one stays out (its station is a hover away
    // once the engine is drawn larger)
    const crowd = !shown && dots.some(d => Math.abs(d - tx) < 14);
    if (!shown && !crowd) dots.push(tx);
    e.hidden = crowd; it.ln.style.display = it.dot.style.display = crowd ? 'none' : '';
    if (crowd) return;
    e.style.transform = 'translate(' + Math.round(tx) + 'px,' + Math.round(ty) + 'px)';
    const ex = shown ? tx + it.w / 2 : tx + 8, ey = shown ? ty : ty + 4;
    it.ln.setAttribute('x1', it.A[0].toFixed(1)); it.ln.setAttribute('y1', it.A[1].toFixed(1)); it.ln.setAttribute('x2', ex.toFixed(1)); it.ln.setAttribute('y2', (ey - 1).toFixed(1));
    it.ln.setAttribute('stroke', 'rgba(' + ink + ',' + (shown ? (pl.light ? 0.42 : 0.38) : 0.22) + ')');
    it.dot.setAttribute('cx', it.A[0].toFixed(1)); it.dot.setAttribute('cy', it.A[1].toFixed(1)); it.dot.setAttribute('fill', 'rgba(' + ink + ',' + (shown ? 0.7 : 0.4) + ')');
  });
  return boxes;
}
S.quietTips = on => { view.quietTips = !!on; wake(); };
let dragId = null, dragPtr = null;
function startGrip(ev, id) {
  ev.preventDefault(); ev.stopPropagation();
  dragId = id; dragPtr = ev.pointerId;
  const tgt = ev.currentTarget; try { tgt.setPointerCapture(ev.pointerId); } catch (e) { }
  tgt.classList.add('drag');
  D.getElementById('app').classList.add('dragging');
  const move = e => {
    if (e.pointerId !== dragPtr) return;
    const [x, y] = S.unproject(e.clientX, e.clientY, dragId !== '__probe' && (sim.sceneId === 'duct' || sim.sceneId === 'piston' || sim.sceneId === 'plate') ? 0.6 : 0);
    if (dragId === '__probe') { const ny = sim.sceneId === 'duct' ? 0 : clamp(y, sim.field.wallBot ? sim.field.wallBot(x) + 0.01 : -2, sim.field.wallTop ? sim.field.wallTop(x) - 0.01 : 2); S.setProbe(clamp(x, sim.sceneId === 'plate' ? -4 : -5, sim.sceneId === 'duct' ? 5 : 5.4), ny); }
    else S.dragGrip(dragId, x, y);
  };
  const up = e => {
    if (e.pointerId !== dragPtr) return;
    tgt.classList.remove('drag'); D.getElementById('app').classList.remove('dragging');
    tgt.removeEventListener('pointermove', move); tgt.removeEventListener('pointerup', up); tgt.removeEventListener('pointercancel', up);
    dragId = null;
  };
  tgt.addEventListener('pointermove', move); tgt.addEventListener('pointerup', up); tgt.addEventListener('pointercancel', up);
}
function bindPointer() {
  // flat stage: wheel zoom over the stage (not over chrome); 3D uses OrbitControls on #gl
  stageEl.addEventListener('wheel', e => {
    if (view.gl) return;
    if (e.target !== cv && e.target !== stageEl && e.target !== over) return;
    if (!e.ctrlKey && Math.abs(e.deltaY) < 1) return;
    e.preventDefault(); view.zoom = clamp((view.zoom || 1) * Math.exp(-e.deltaY * 0.0015), 0.8, 1.8); fit2D(); syncOverlay(true); wake();
  }, { passive: false });
}

/* ------------------------------------------------------------------ caption flash and aria */
let flashT = 0;
function flash(text) {
  if (!flashEl) return;
  flashEl.textContent = text; flashEl.classList.add('on');
  clearTimeout(flashT); flashT = setTimeout(() => flashEl.classList.remove('on'), 2400);
}
let ariaT = 0;
function updateAria() { if (stageEl) stageEl.setAttribute('aria-label', S.aria()); }
function updateAriaSoon() { clearTimeout(ariaT); ariaT = setTimeout(updateAria, 600); }
