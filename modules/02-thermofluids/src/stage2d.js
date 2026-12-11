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
  TF.onTheme(() => wake());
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
  g.addColorStop(0, 'rgba(244,241,234,0)'); g.addColorStop(0.5, 'rgba(244,241,234,.13)'); g.addColorStop(1, 'rgba(244,241,234,0)');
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
  ctx.strokeStyle = 'rgba(244,241,234,.55)'; ctx.lineWidth = 1; wallPath(sign, x0, x1, n); ctx.stroke();
}
function streaks(scale, fam) {
  const n = sim.n, lw = Math.max(1.2, Math.min(2.4, view.sc * 0.026)), rm = view.rm, lenK = rm ? 0.18 * 1.6 : 0.18;
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineWidth = lw;
  const baseA = rm ? 0.6 : 0.75;
  for (let i = 0; i < n; i++) {
    const sp = P.sp[i];
    let len = clamp(sp * lenK, 0.04, 0.9);
    if (fam === 'box') len = clamp(0.05 + sp * 0.05, 0.05, 0.22);
    const ux = sp > 1e-6 ? P.u[i] / sp : 1, vy = sp > 1e-6 ? P.v[i] / sp : 0;
    const x = P.x[i], y = P.y[i];
    let a = baseA * Math.min(1, P.age[i] / 0.2 + (rm ? 1 : 0));
    if (fam === 'duct' && x <= 5) { const h = S.wallAt(Math.max(-5, x)); const e = Math.abs(y) / h; if (e > 0.85) a *= (1 - e) / 0.15 * 0.7 + 0.3; }
    if (fam === 'duct' && x > 5) a *= clamp(1 - (x - 5) / (sim.field.xEnd - 5), 0, 1);
    if (x < -5.1 && fam === 'duct') a *= clamp(1 + (x + 5.1) * 5, 0, 1);
    if (a <= 0.02) continue;
    TF.rampRGB(P.T[i], RGB);
    ctx.strokeStyle = 'rgba(' + RGB[0] + ',' + RGB[1] + ',' + RGB[2] + ',' + a.toFixed(3) + ')';
    ctx.beginPath(); ctx.moveTo(X(x - ux * len), Y(y - vy * len)); ctx.lineTo(X(x), Y(y)); ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
  void scale;
}
function shockLine(x0, y0, x1, y1, strength, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,241,214,' + (0.18 * (alpha || 1)).toFixed(3) + ')'; ctx.lineWidth = Math.max(8, view.sc * 0.16);
  ctx.beginPath(); ctx.moveTo(X(x0), Y(y0)); ctx.lineTo(X(x1), Y(y1)); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,241,214,' + ((0.5 + 0.3 * strength) * (alpha || 1)).toFixed(3) + ')'; ctx.lineWidth = Math.max(2, view.sc * 0.035);
  ctx.beginPath(); ctx.moveTo(X(x0), Y(y0)); ctx.lineTo(X(x1), Y(y1)); ctx.stroke();
  ctx.restore();
}

/* ---------- duct */
function drawDuct(f) {
  const p = sim.cur, fl = f.flow;
  // plume region
  if (f.plumeInfo) drawPlume(f);
  // interior
  ctx.fillStyle = 'rgba(12,15,20,.6)';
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
      const c = TF.ramp(lerp(600, Math.max(900, s.T), s.glow)), x0 = X(s.x0), x1 = X(s.x1);
      for (const sg of [1, -1]) {
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.globalAlpha = 0.35 + 0.6 * s.glow;
        ctx.beginPath(); const yy = sg * (S.wallAt(0) - 0.12);
        for (let k = 0; k <= 40; k++) { const x = lerp(s.x0, s.x1, k / 40); const y = yy + Math.sin(k * PI / 2) * 0.05 * sg; k ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); }
        ctx.stroke(); ctx.globalAlpha = 1;
      }
      const g2 = ctx.createRadialGradient((x0 + x1) / 2, Y(0), 0, (x0 + x1) / 2, Y(0), (x1 - x0) * 0.8);
      g2.addColorStop(0, TF.ramp(s.T).replace('rgb', 'rgba').replace(')', ',' + (0.18 * s.glow).toFixed(3) + ')')); g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g2; ctx.fillRect(x0 - 50, Y(1.2), x1 - x0 + 100, Y(-1.2) - Y(1.2)); ctx.globalCompositeOperation = 'source-over';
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
function drawPlume(f) {
  const pg = f.plumeInfo, He = pg.He, n = 60;
  // jet core tint
  const x0 = 5, x1 = f.xEnd;
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); const h = pg.jetH ? pg.jetH(x) : He; i ? ctx.lineTo(X(x), Y(h)) : ctx.moveTo(X(x), Y(h)); }
  for (let i = n; i >= 0; i--) { const x = lerp(x0, x1, i / n); const h = pg.jetH ? pg.jetH(x) : He; ctx.lineTo(X(x), Y(-h)); }
  ctx.closePath();
  const g = ctx.createLinearGradient(X(x0), 0, X(x1), 0); g.addColorStop(0, 'rgba(255,154,60,.08)'); g.addColorStop(1, 'rgba(255,154,60,0)');
  ctx.fillStyle = g; ctx.fill();
  ctx.restore();
  if (pg.kind === 'overexpanded' || pg.kind === 'underexpanded' || pg.kind === 'design') {
    const L = Math.max(0.25, pg.cellLen || 1);
    const angle = pg.kind === 'overexpanded' && pg.beta ? pg.beta : Math.asin(1 / Math.max(1.01, pg.Mj));
    // shock diamonds fading over 5 cells
    for (let c = 0; c < 5; c++) {
      const xa = 5 + c * L, a = Math.max(0.12, 1 - c / 5) * (pg.kind === 'design' ? 0.3 : 0.9);
      const h = pg.jetH ? pg.jetH(xa) : He;
      const reach = Math.min(L * 0.5, h / Math.tan(angle));
      shockLine(xa, h, xa + reach, 0, 0.3, a); shockLine(xa, -h, xa + reach, 0, 0.3, a);
      shockLine(xa + reach, 0, xa + L, pg.jetH ? pg.jetH(xa + L) : h, 0.2, a * 0.7); shockLine(xa + reach, 0, xa + L, -(pg.jetH ? pg.jetH(xa + L) : h), 0.2, a * 0.7);
      if (xa + L > f.xEnd) break;
    }
  }
}
function drawMesh(f) {
  const n = Math.round(clamp(sim.cur.cells, 8, 200)), fl = f.flow;
  for (let i = 0; i < n; i++) {
    const xa = -5 + 10 * i / n, xb = -5 + 10 * (i + 1) / n, xm = (xa + xb) / 2;
    const s = f.sample(xm, 0);
    TF.rampRGB(s.T, RGB);
    ctx.fillStyle = 'rgba(' + RGB.join(',') + ',.42)';
    ctx.beginPath(); ctx.moveTo(X(xa), Y(S.wallAt(xa))); ctx.lineTo(X(xb), Y(S.wallAt(xb))); ctx.lineTo(X(xb), Y(-S.wallAt(xb))); ctx.lineTo(X(xa), Y(-S.wallAt(xa))); ctx.closePath(); ctx.fill();
    if (n <= 120) { ctx.strokeStyle = 'rgba(244,241,234,.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(xa), Y(S.wallAt(xa))); ctx.lineTo(X(xa), Y(-S.wallAt(xa))); ctx.stroke(); }
  }
  void fl;
}
function drawGauges(f) {
  // three needle dials hanging under the floor of the duct, so the top wall stays free for the grip and labels
  const xs = sim.cur.shape === 'converging' ? [-4.2, 1, 4.6] : sim.cur.shape === 'straight' ? [-4, 0, 4] : [-4.2, 0, 4.4];
  const plist = xs.map(x => f.sample(x, 0).p);
  const lo = f.flow.incomp ? Math.min.apply(null, plist) - 0.004 : 0, hi = f.flow.incomp ? Math.max(1, Math.max.apply(null, plist)) : 1;
  xs.forEach((x, k) => {
    const y = -S.wallAt(x) - 0.07, cx = X(x), r = Math.max(12, Math.min(24, view.sc * 0.26)), cy = Y(y) + r + 8;
    ctx.strokeStyle = '#8f969e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, Y(y)); ctx.lineTo(cx, cy - r); ctx.stroke();
    ctx.fillStyle = '#12161c'; ctx.strokeStyle = '#b4bac2'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * PI); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(244,241,234,.45)'; ctx.lineWidth = 1;
    for (let t = 0; t <= 8; t++) { const a = PI * (0.75 + 1.5 * t / 8); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.76, cy + Math.sin(a) * r * 0.76); ctx.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92); ctx.stroke(); }
    const v = clamp((plist[k] - lo) / (hi - lo), 0, 1), a = PI * (0.75 + 1.5 * v);
    ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8); ctx.stroke();
    ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.arc(cx, cy, 2.2, 0, 2 * PI); ctx.fill();
  });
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
  if (Math.abs(Fw) > 0.02 * mx) { const xm = (x0 + x1) / 2; ctx.globalAlpha = 0.9; arrow(xm + 0.5 * L * Fw / mx, -L * Fw / mx, '#fff1d6'); ctx.globalAlpha = 1; }
  ctx.restore();
}
function drawStations(f) {
  const xs = [-4.5, -2, 0, 2.5, 4.8];
  xs.forEach((x, i) => {
    const h = S.wallAt(x);
    ctx.strokeStyle = 'rgba(244,241,234,.5)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(X(x), Y(h + 0.1)); ctx.lineTo(X(x), Y(-h - 0.1)); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '500 14px ' + TF.theme().fontMono; ctx.fillStyle = 'rgba(244,241,234,.75)'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(String(i + 1), X(x), Y(-h - 0.14));
  });
}

/* ---------- piston */
function drawPiston(f) {
  const p = sim.cur, xp = f.xMax, top = 1, bot = -1, th = 0.08;
  // interior
  ctx.fillStyle = 'rgba(12,15,20,.6)'; ctx.fillRect(X(-4), Y(top), X(xp) - X(-4), Y(bot) - Y(top));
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
    TF.rampRGB(Tj, RGB);
    const g = ctx.createLinearGradient(X(-4), 0, X(-6.2), 0); g.addColorStop(0, 'rgba(' + RGB.join(',') + ',.55)'); g.addColorStop(1, 'rgba(' + RGB.join(',') + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X(-4.1), Y(0.12)); ctx.lineTo(X(-6.2), Y(0.12 + 0.5 * p.valve)); ctx.lineTo(X(-6.2), Y(-0.12 - 0.5 * p.valve)); ctx.lineTo(X(-4.1), Y(-0.12)); ctx.closePath(); ctx.fill();
  }
  streaks(1, 'box');
  // barrel walls (glass) with metal top and bottom
  for (const sg of [1, -1]) {
    const y = sg * top;
    const g = ctx.createLinearGradient(0, Y(y), 0, Y(y + sg * th)); g.addColorStop(0, '#b4bac2'); g.addColorStop(1, '#5d636b');
    ctx.fillStyle = g; ctx.fillRect(X(-4.1), Math.min(Y(y), Y(y + sg * th)), X(4.1) - X(-4.1), th * view.sc);
    ctx.strokeStyle = 'rgba(244,241,234,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(-4.1), Y(y)); ctx.lineTo(X(4.1), Y(y)); ctx.stroke();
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
  const p = sim.cur, floor = f.floor;
  // interior between floor and roof
  ctx.fillStyle = 'rgba(12,15,20,.55)';
  ctx.beginPath(); ctx.moveTo(X(-5), Y(floor)); for (let i = 0; i <= 40; i++) { const x = -5 + 10 * i / 40; ctx.lineTo(X(x), Y(f.wallTop(x))); } ctx.lineTo(X(5), Y(floor)); ctx.closePath(); ctx.fill();
  // boundary layer edge band
  ctx.beginPath();
  for (let i = 0; i <= 96; i++) { const x = lerp(f.X0, f.X1, i / 96); const y = floor + f.deltaAt(x); i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); }
  ctx.lineTo(X(f.X1), Y(floor)); ctx.lineTo(X(f.X0), Y(floor)); ctx.closePath();
  ctx.fillStyle = 'rgba(63,156,255,.07)'; ctx.fill();
  ctx.strokeStyle = 'rgba(244,241,234,.35)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 1;
  ctx.beginPath(); for (let i = 0; i <= 96; i++) { const x = lerp(f.X0, f.X1, i / 96); const y = floor + f.deltaAt(x); i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } ctx.stroke(); ctx.setLineDash([]);
  if (p.overlay === 'mesh' || p.overlay === 'yplus') drawPlateMesh(f);
  streaks(1, 'plate');
  if (p.overlay === 'eddies') drawEddies(f);
  if (p.overlay === 'profiles') drawCombs(f);
  // separation marker
  if (f.bl.xSep !== null) { const xs = f.X0 + f.bl.xSep * f.sc; ctx.fillStyle = '#ff7a3d'; ctx.beginPath(); ctx.moveTo(X(xs), Y(floor) - 2); ctx.lineTo(X(xs) - 6, Y(floor) - 12); ctx.lineTo(X(xs) + 6, Y(floor) - 12); ctx.closePath(); ctx.fill(); }
  // plate (floor) and roof
  const g = ctx.createLinearGradient(0, Y(floor), 0, Y(floor - 0.1)); g.addColorStop(0, '#b4bac2'); g.addColorStop(1, '#5d636b');
  ctx.fillStyle = g; ctx.fillRect(X(-5), Y(floor), X(5) - X(-5), 0.1 * view.sc);
  ctx.fillStyle = '#c9ced4'; ctx.beginPath(); ctx.moveTo(X(f.X0 - 0.2), Y(floor)); ctx.lineTo(X(f.X0), Y(floor + 0.025)); ctx.lineTo(X(f.X1), Y(floor + 0.025)); ctx.lineTo(X(f.X1), Y(floor)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(244,241,234,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(f.X0), Y(floor + 0.025)); ctx.lineTo(X(f.X1), Y(floor + 0.025)); ctx.stroke();
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const x = -5 + 10 * i / 40; i ? ctx.lineTo(X(x), Y(f.wallTop(x))) : ctx.moveTo(X(x), Y(f.wallTop(x))); }
  ctx.strokeStyle = '#8f969e'; ctx.lineWidth = Math.max(3, 0.06 * view.sc); ctx.stroke();
  drawGrips(f);
  stageTag('layer height ×' + Math.round(f.ys) + (f.bl.state.indexOf(1) >= 0 && f.bl.xSep !== null && f.bl.state[f.bl.state.length - 1] === 2 ? ' · turbulent separation: simple estimate' : ''));
}
function drawCpNormals(f) {
  const ol = f.outline;
  for (let i = 0; i < ol.length; i += 3) {
    const a = ol[i], b = ol[(i + 1) % ol.length], cp = a[2];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
    const L = clamp(-cp, -1.2, 3) * 0.28;
    if (Math.abs(L) < 0.01) continue;
    ctx.strokeStyle = L > 0 ? 'rgba(255,122,61,.9)' : 'rgba(63,156,255,.9)'; ctx.lineWidth = Math.max(1.5, view.sc * 0.02);
    ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(a[0] + nx * L), Y(a[1] + ny * L)); ctx.stroke();
  }
}
function drawPlumeLines(f) {
  const pg = f.plumeInfo; if (!pg || pg.kind === 'subsonic') return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const He = pg.He, L = Math.max(0.25, pg.cellLen || 1), angle = pg.kind === 'overexpanded' && pg.beta ? pg.beta : Math.asin(1 / Math.max(1.01, pg.Mj));
  for (let c = 0; c < 5; c++) {
    const xa = 5 + c * L, a = Math.max(0.12, 1 - c / 5) * (pg.kind === 'design' ? 0.3 : 0.75), h = pg.jetH ? pg.jetH(xa) : He, reach = Math.min(L * 0.5, h / Math.tan(angle));
    ctx.strokeStyle = 'rgba(255,241,214,' + a.toFixed(3) + ')'; ctx.lineWidth = Math.max(2, view.sc * 0.03);
    ctx.beginPath(); ctx.moveTo(X(xa), Y(h)); ctx.lineTo(X(xa + reach), Y(0)); ctx.lineTo(X(xa), Y(-h)); ctx.moveTo(X(xa + reach), Y(0)); ctx.lineTo(X(xa + L), Y(pg.jetH ? pg.jetH(xa + L) : h)); ctx.moveTo(X(xa + reach), Y(0)); ctx.lineTo(X(xa + L), Y(-(pg.jetH ? pg.jetH(xa + L) : h))); ctx.stroke();
    if (xa + L > f.xEnd) break;
  }
  ctx.restore();
}
function drawEngineTint(f) {
  const zone = f.ZONES[f.focus || 'all'], dimA = (f.focus || 'all') === 'all' ? 1 : 0.42;
  for (const sg of [1, -1]) for (let i = 0; i < 90; i++) {
    const xa = lerp(-4.4, 4.5, i / 90), xb = lerp(-4.4, 4.5, (i + 1) / 90), xm = (xa + xb) / 2, cb = f.coreBounds(xm);
    TF.rampRGB(f.coreT(xm), RGB); const on = !zone || (xm >= zone[0] && xm <= zone[1]);
    ctx.fillStyle = 'rgba(' + RGB.join(',') + ',' + (on ? 0.3 : 0.3 * dimA) + ')';
    ctx.fillRect(X(xa), Math.min(Y(sg * cb[0]), Y(sg * cb[1])), X(xb) - X(xa) + 0.5, Math.abs(Y(sg * cb[1]) - Y(sg * cb[0])));
  }
}
function drawEngineMarks(f) {
  const zone = f.ZONES[f.focus];
  if (zone) { const isBy = f.focus === 'bypass' || f.focus === 'fan-nozzle'; const top = isBy ? 2.05 : f.focus === 'fan' || f.focus === 'inlet' ? 2.1 : 1.42; ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = Math.max(2, view.sc * 0.025); ctx.setLineDash([12, 9]); ctx.strokeRect(X(zone[0]), Y(top), X(zone[1]) - X(zone[0]), Y(-top) - Y(top)); ctx.setLineDash([]); }
  if (f.stations) {
    const fs = Math.max(14, Math.round(view.sc * 0.2));
    ctx.font = '500 ' + fs + 'px ' + TF.theme().fontMono; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillStyle = 'rgba(244,241,234,.85)';
    f.STATIONS.forEach(([n, x]) => { const y = n === '13' || n === '19' || n === '0' ? 2.36 : (x > 3.3 ? 1.2 : f.coreBounds(x)[1] + 0.12); ctx.fillText(n, X(x), Y(y) - 2); });
  }
}
function drawPistonMarks(f) {
  const p = sim.cur, top = 1, th = 0.08;
  if (p.valve > 0) {
    const Tj = p.T * Math.pow(1 / Math.max(1, p.p), 0.2857);
    TF.rampRGB(Tj, RGB);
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
function drawCombs(f) {
  const xs = [0.1, 0.3, 0.5, 0.7, 0.9].map(t => lerp(f.X0, f.X1, t));
  xs.forEach(x => {
    const d = Math.max(0.12, f.deltaAt(x) * 1.15), ue = f.UeAt(x) / 340.3, k = 0.55 / Math.max(1e-6, f.U / 340.3);
    ctx.strokeStyle = 'rgba(244,241,234,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(x), Y(f.floor)); ctx.lineTo(X(x), Y(f.floor + d)); ctx.stroke();
    ctx.strokeStyle = '#ff7a3d'; ctx.fillStyle = '#ff7a3d'; ctx.lineWidth = 1.5;
    ctx.beginPath(); let first = true;
    for (let j = 0; j <= 12; j++) { const y = f.floor + d * j / 12, s = f.sample(x, y), L = s.u * k; const px = X(x + L), py = Y(y); if (first) { ctx.moveTo(px, py); first = false; } else ctx.lineTo(px, py); }
    ctx.stroke();
    for (let j = 1; j <= 12; j += 2) { const y = f.floor + d * j / 12, s = f.sample(x, y), L = s.u * k; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(X(x), Y(y)); ctx.lineTo(X(x + L), Y(y)); ctx.stroke(); ctx.globalAlpha = 1; }
    void ue;
  });
}
function drawEddies(f) {
  const p = sim.cur, rs = p.resolve, n = 70;
  if (rs === 'rans') return;
  const rng = mul(11);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = lerp(f.X0, f.X1, rng()); if (f.stateAt(x) < 1) continue;
    const d = f.deltaAt(x); if (d < 0.02) continue;
    // sizes from delta down to a cut-off: dns reaches small, les stops at cut*delta
    const minFrac = rs === 'les' ? clamp(p.cut, 0.02, 1) : Math.max(0.02, 0.6 * Math.pow(f.U / 100, 0.75) * 0.05);
    const frac = Math.exp(lerp(Math.log(1), Math.log(minFrac), rng()));
    const r = d * frac * 0.45, y = f.floor + r + rng() * Math.max(0, d - 2 * r);
    const ang = sim.time * (2 + 3 / frac) * (rng() < 0.5 ? 1 : 1) + rng() * 6;
    ctx.strokeStyle = 'rgba(143,208,255,' + (0.22 + 0.3 * (1 - frac)).toFixed(2) + ')'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(X(x), Y(y), Math.max(1.5, r * view.sc), ang, ang + 4.4); ctx.stroke();
  }
  ctx.restore();
}
function mul(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function drawPlateMesh(f) {
  const p = sim.cur, rs = p.resolve;
  ctx.strokeStyle = 'rgba(244,241,234,.18)'; ctx.lineWidth = 1;
  const nx = rs === 'dns' ? 80 : rs === 'les' ? Math.round(clamp(24 / p.cut / 6, 10, 60)) : 16;
  for (let i = 0; i <= nx; i++) { const x = lerp(f.X0, f.X1, i / nx); ctx.beginPath(); ctx.moveTo(X(x), Y(f.floor)); ctx.lineTo(X(x), Y(f.wallTop(x))); ctx.stroke(); }
  const ny = rs === 'dns' ? 18 : rs === 'les' ? 12 : 8, top = 1;
  for (let j = 1; j <= ny; j++) { const t = Math.pow(j / ny, rs === 'rans' ? 1.6 : 2.4), y = f.floor + t * (top - f.floor); ctx.beginPath(); ctx.moveTo(X(-5), Y(y)); ctx.lineTo(X(5), Y(y)); ctx.stroke(); }
}

/* ---------- cascade */
function drawCascade(f) {
  const p = sim.cur;
  if (!f.row) {
    // pressure overlay: suction side orange normals (length -Cp), pressure side blue
    streaks(1, 'free');
    const ol = f.outline;
    if (p.overlay === 'pressure') {
      for (let i = 0; i < ol.length; i += 3) {
        const a = ol[i], b = ol[(i + 1) % ol.length], cp = a[2];
        let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
        const L = clamp(-cp, -1.2, 3) * 0.28;
        if (Math.abs(L) < 0.01) continue;
        ctx.strokeStyle = L > 0 ? 'rgba(255,122,61,.85)' : 'rgba(63,156,255,.85)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(a[0] + nx * L), Y(a[1] + ny * L)); ctx.stroke();
      }
    }
    ctx.beginPath(); ol.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1]))); ctx.closePath();
    const g = ctx.createLinearGradient(0, Y(0.5), 0, Y(-0.5)); g.addColorStop(0, '#c9ced4'); g.addColorStop(1, '#6b7179');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(244,241,234,.6)'; ctx.lineWidth = 1; ctx.stroke();
    if (f.stalled) stageTag('stalled · illustrative stall model'); else stageTag(null);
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
      ctx.closePath(); ctx.fillStyle = f.stalled ? '#8a7a70' : '#9aa1a9'; ctx.fill(); ctx.strokeStyle = 'rgba(244,241,234,.5)'; ctx.lineWidth = 1; ctx.stroke();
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
    ctx.strokeStyle = 'rgba(244,241,234,.12)'; ctx.lineWidth = 1;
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
  ctx.strokeStyle = 'rgba(244,241,234,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(-6), Y(fl)); ctx.lineTo(X(xc), Y(fl)); ctx.lineTo(X(6), Y(f.wallBot(6))); ctx.stroke();
  stageTag(f.detached ? 'detached bow shock' : null);
  drawGrips(f);
}

/* ---------- engine (the tree's 2D section built from the same profile table) */
function drawEngine(f) {
  const PR = f.PROFILE, R = f.radiusAt, focus = f.focus || 'all';
  const dimA = focus === 'all' ? 1 : 0.42;
  const zone = f.ZONES[focus];
  for (const sg of [1, -1]) {
    // gas path tint by temperature
    for (let i = 0; i < 90; i++) {
      const xa = lerp(-4.4, 4.5, i / 90), xb = lerp(-4.4, 4.5, (i + 1) / 90), xm = (xa + xb) / 2, cb = f.coreBounds(xm);
      TF.rampRGB(f.coreT(xm), RGB);
      const on = !zone || (xm >= zone[0] && xm <= zone[1]);
      ctx.fillStyle = 'rgba(' + RGB.join(',') + ',' + (on ? 0.24 : 0.24 * dimA) + ')';
      ctx.fillRect(X(xa), Math.min(Y(sg * cb[0]), Y(sg * cb[1])), X(xb) - X(xa) + 0.5, Math.abs(Y(sg * cb[1]) - Y(sg * cb[0])));
    }
  }
  if (f.ghost === 'duct' && zone) drawGhost(f, zone);
  streaks(1, 'engine');
  const shell = (line, sg, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); line.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(sg * q[1])) : ctx.moveTo(X(q[0]), Y(sg * q[1]))); ctx.stroke(); };
  ctx.globalAlpha = focus === 'all' ? 1 : 0.6;
  for (const sg of [1, -1]) {
    ctx.fillStyle = '#5d636b';
    // nacelle as a filled band between fanCaseIn and cowlOut
    ctx.beginPath(); PR.fanCaseIn.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(sg * q[1])) : ctx.moveTo(X(q[0]), Y(sg * q[1]))); for (let i = PR.cowlOut.length - 1; i >= 0; i--) ctx.lineTo(X(PR.cowlOut[i][0]), Y(sg * PR.cowlOut[i][1])); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9ced4'; ctx.beginPath(); PR.lip.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(sg * q[1])) : ctx.moveTo(X(q[0]), Y(sg * q[1]))); ctx.closePath(); ctx.fill();
    // core cowl band between coreOuter and coreCowlOut
    ctx.fillStyle = '#4a5059'; ctx.beginPath(); PR.coreCowlOut.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(sg * q[1])) : ctx.moveTo(X(q[0]), Y(sg * q[1]))); for (let i = PR.coreOuter.length - 1; i >= 0; i--) ctx.lineTo(X(PR.coreOuter[i][0]), Y(sg * PR.coreOuter[i][1])); ctx.closePath(); ctx.fill();
    // hub: spinner + fan hub + core inner + plug down to the axis
    ctx.fillStyle = '#3a3f47'; ctx.beginPath(); ctx.moveTo(X(-4.45), Y(0));
    [].concat(PR.spinner, PR.fanHub, PR.coreInner.filter(q => q[0] > -3.25), PR.plug).forEach(q => ctx.lineTo(X(q[0]), Y(sg * q[1]))); ctx.lineTo(X(4.5), Y(0)); ctx.closePath(); ctx.fill();
    shell(PR.coreOuter, sg, 'rgba(244,241,234,.45)', 1); shell(PR.coreInner, sg, 'rgba(244,241,234,.35)', 1); shell(PR.fanCaseIn, sg, 'rgba(244,241,234,.45)', 1);
    shell(PR.linerOuter, sg, 'rgba(255,154,60,.7)', 1.5); shell(PR.linerInner, sg, 'rgba(255,154,60,.7)', 1.5);
    // blade rows as translucent bands with tick lines
    f.ROWS.forEach(r => {
      const isFan = r.zone === 'fan';
      const lo = isFan ? R(PR.fanHub, r.x) : f.coreBounds(r.x)[0], hi = isFan ? R(PR.fanCaseIn, r.x) : f.coreBounds(r.x)[1];
      const on = focus === 'all' || r.zone === focus || (focus === 'compressor' && r.zone === 'compressor');
      ctx.fillStyle = on ? 'rgba(201,206,212,.42)' : 'rgba(201,206,212,.16)';
      ctx.fillRect(X(r.x - r.w / 2), Math.min(Y(sg * lo), Y(sg * hi)), r.w * view.sc, Math.abs(Y(sg * hi) - Y(sg * lo)));
    });
  }
  ctx.globalAlpha = 1;
  // focused zone outline
  if (zone) {
    const isBy = focus === 'bypass' || focus === 'fan-nozzle';
    ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    const top = isBy ? 2.05 : focus === 'fan' || focus === 'inlet' ? 2.1 : 1.42;
    const bot = isBy ? 0.9 : 0;
    ctx.strokeRect(X(zone[0]), Y(top), X(zone[1]) - X(zone[0]), Y(-top) - Y(top)); ctx.setLineDash([]);
    void bot;
  }
  if (f.stations) {
    ctx.font = '500 14px ' + TF.theme().fontMono; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    f.STATIONS.forEach(([n, x]) => { const isBy = n === '13' || n === '19'; const y = isBy ? 2.0 : (x > 3.3 ? 1.2 : f.coreBounds(x)[1] + 0.12); ctx.fillStyle = 'rgba(244,241,234,.8)'; if (!isBy || n === '13') ctx.fillText(n, X(x), Y(n === '13' ? 2.36 : n === '0' ? 2.36 : y) - 2); if (n === '19') ctx.fillText(n, X(x), Y(2.36) - 2); });
  }
  if (f.bars && f.bars.length) drawBars(f);
}
function drawGhost(f, zone) {
  const cx = (zone[0] + zone[1]) / 2, w = 2.2, h = 0.5, oy = -2.75 + 0.15, ox = clamp(cx, -3.5, 3.5);
  ctx.save();
  ctx.strokeStyle = '#ff7a3d'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
  ctx.beginPath(); ctx.moveTo(X(cx), Y(-1.45)); ctx.lineTo(X(ox), Y(oy + h + 0.1)); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#b4bac2'; ctx.lineWidth = 1.5;
  for (const sg of [1, -1]) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const x = -5 + 10 * i / 40; const y = sg * S.wallAt(x) * h; i ? ctx.lineTo(X(ox + x * w / 10), Y(oy + y)) : ctx.moveTo(X(ox + x * w / 10), Y(oy + y)); } ctx.stroke(); }
  ctx.restore();
}
function drawBars(f) {
  const map = { inlet: -4.6, fan: -3.55, compressor: -1.5, combustor: 0.5, turbines: 1.85 };
  const lab = { inlet: 'inlet', fan: 'fan', compressor: 'compressor', combustor: 'combustor', turbines: 'turbines' };
  const scale = 0.06;
  ctx.font = '500 14px ' + TF.theme().fontMono; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  f.bars.forEach(b => {
    if (map[b.key] !== undefined) {
      const x = map[b.key], hgt = Math.max(0.04, b.pct * scale), y0 = 2.35;
      ctx.fillStyle = '#ff7a2e'; ctx.fillRect(X(x) - 0.16 * view.sc, Y(y0 + hgt), 0.32 * view.sc, hgt * view.sc);
      ctx.fillStyle = 'rgba(244,241,234,.85)'; ctx.fillText(b.pct.toFixed(1) + '%', X(x), Y(y0 + hgt) - 3);
      void lab;
    }
  });
  const th = f.bars.find(b => b.key === 'thrust');
  if (th) { const L = 0.5 + th.pct * 0.04; ctx.strokeStyle = '#ff4f00'; ctx.fillStyle = '#ff4f00'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X(-5.4), Y(-2.5)); ctx.lineTo(X(-5.4 - L), Y(-2.5)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(-5.4 - L) - 12, Y(-2.5)); ctx.lineTo(X(-5.4 - L) + 4, Y(-2.5) - 9); ctx.lineTo(X(-5.4 - L) + 4, Y(-2.5) + 9); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(244,241,234,.9)'; ctx.textAlign = 'left'; ctx.fillText('thrust ' + th.pct.toFixed(1) + '%', X(-5.4 - L), Y(-2.5) - 12); }
  ['exhaustHeat', 'jetKE'].forEach((k, i) => { const b = f.bars.find(q => q.key === k); if (!b) return; const w = Math.max(3, b.pct * 0.6); const y = (i ? -0.3 : 0.3); ctx.strokeStyle = i ? 'rgba(255,154,60,.6)' : 'rgba(255,79,0,.5)'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X(4.5), Y(y)); ctx.bezierCurveTo(X(5.2), Y(y), X(5.6), Y(y * 3), X(6.3), Y(y * 4)); ctx.stroke(); });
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
  ctx.strokeStyle = 'rgba(244,241,234,.55)'; ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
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
      if (id === 'plate') {
        ctx.strokeStyle = 'rgba(244,241,234,.45)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
        ctx.beginPath(); for (let i = 0; i <= 96; i++) { const x = lerp(f.X0, f.X1, i / 96); const y = f.floor + f.deltaAt(x); i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } ctx.stroke(); ctx.setLineDash([]);
      }
      if (id === 'engine') drawEngineTint(f);
    } else {
      if (id === 'duct') { if (p.overlay === 'gauges') drawGauges(f); if (p.overlay === 'cv') drawCV(f); if (p.overlay === 'stations') drawStations(f); }
      if (id === 'plate') { if (p.overlay === 'profiles') drawCombs(f); if (p.overlay === 'eddies') drawEddies(f); if (f.bl.xSep !== null) { const xs = f.X0 + f.bl.xSep * f.sc; ctx.fillStyle = '#ff7a3d'; ctx.beginPath(); ctx.moveTo(X(xs), Y(f.floor) - 2); ctx.lineTo(X(xs) - 9, Y(f.floor) - 18); ctx.lineTo(X(xs) + 9, Y(f.floor) - 18); ctx.closePath(); ctx.fill(); } }
      if (id === 'cascade' && f.row && p.overlay === 'triangles') drawTriangles(f);
      if (id === 'cascade' && !f.row && p.overlay === 'pressure') drawCpNormals(f);
      if (id === 'engine') { if (f.ghost === 'duct' && f.ZONES[f.focus]) drawGhost(f, f.ZONES[f.focus]); if (f.bars && f.bars.length) drawBars(f); drawEngineMarks(f); }
      if (id === 'wedge' && f.machLines) { const mu = Math.asin(1 / f.M1); ctx.strokeStyle = 'rgba(244,241,234,.16)'; ctx.lineWidth = 1.5; for (let x = -6; x < f.corner[0]; x += 0.5) { ctx.beginPath(); ctx.moveTo(X(x), Y(f.floorY)); ctx.lineTo(X(x + 3.6 / Math.tan(mu)), Y(f.floorY + 3.6)); ctx.stroke(); } }
      if (id === 'piston') drawPistonMarks(f);
      drawProbe(f);
    }
  } finally { ctx = sv.ctx; view.cx = sv.cx; view.cy = sv.cy; view.sc = sv.sc; }
};
S.setTag = t => { view.extTag = t || null; wake(); };

/* ------------------------------------------------------------------ DOM overlay: grips, probe, labels, tag */
const overEls = { grips: {}, labels: [], probe: null, tag: null };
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
    overEls.probe.style.transform = 'translate(' + Math.round(pt[0]) + 'px,' + Math.round(pt[1]) + 'px)';
    overEls.probe.hidden = false;
    overEls.probe.setAttribute('aria-valuetext', (S.probeReadouts() || []).map(r => r.label + ' ' + r.value + (r.unit ? ' ' + r.unit : '')).join(', '));
  } else if (overEls.probe) overEls.probe.hidden = true;
  // labels: at most three, mono 14 px with a 1 px leader
  const L = sim.labels || [];
  if (rebuildAll || overEls.labels.length !== L.length) {
    overEls.labels.forEach(e => e.remove()); overEls.labels = [];
    L.forEach(l => { const e = TF.el('div', { class: 'st-label' }, TF.el('span', null, l.text)); over.append(e); overEls.labels.push(e); });
  }
  L.forEach((l, i) => {
    const e = overEls.labels[i]; if (!e) return;
    const pt = S.project(l.x, l.y, 0), anchor = S.project(l.x, l.ay !== undefined ? l.ay : (sim.sceneId === 'duct' ? S.wallAt(clamp(l.x, -5, 5)) * (l.y >= 0 ? 1 : -1) : l.y), 0);
    const above = l.y >= 0;
    const ly = Math.min(pt[1], anchor[1]) - (above ? 36 : -36);
    e.style.transform = 'translate(' + Math.round(pt[0]) + 'px,' + Math.round(above ? Math.min(anchor[1] - 34, ly) : Math.max(anchor[1] + 34, ly)) + 'px)';
    e.style.setProperty('--lead', Math.max(8, Math.abs((above ? anchor[1] - Math.min(anchor[1] - 34, ly) : Math.max(anchor[1] + 34, ly) - anchor[1]))) + 'px');
    e.classList.toggle('below', !above);
  });
  // corner tag
  if (!overEls.tag) { overEls.tag = TF.el('div', { class: 'st-tag' }); over.append(overEls.tag); }
  view.tag = sceneTag();
  overEls.tag.textContent = view.tag || ''; overEls.tag.hidden = !view.tag;
  const r = view.rect; overEls.tag.style.transform = 'translate(' + Math.round(r.x + 4) + 'px,' + Math.round(r.y + 4) + 'px)';
}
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
    e.preventDefault(); view.zoom = clamp((view.zoom || 1) * Math.exp(-e.deltaY * 0.0015), 0.6, 2.2); fit2D(); syncOverlay(true); wake();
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
