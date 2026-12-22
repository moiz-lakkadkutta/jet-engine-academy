/* ================================================================
   06 stage UI: state, layout, camera maths, Dial rail, Speed lever,
   readouts, scorecard, pins, popovers. No THREE needed here.
   ================================================================ */
const S = { layer: 'stage', stage: 'intro', lesson: null, step: 0, s: 4, mach: .8, reheat: false, load: 'rotor', core: 'today', exploded: false, heat: false, stations: false, spools: false, swap: null,
  rail: 'family', year: 1958, notebook: null, search: false, depth: 2, profile: 'new', webgl: false, tier: 'medium', reducedMotion: false, pose: 'whole', ghost: false, selPin: null, ignite: false };
const APP = { mode: 'boot', dpr: 1, perf: null, dial: null, machA: null, best: null, lastFrame: 0, loopErr: 0, introT0: 0, introActive: false, introFreeze: null, tip: null, sheetH: 388, nudgeT: 0, picked: null, pickT: 0, frames: 0, fps: 0, fpsT: 0, fpsN: 0 };
const ICONS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', chev: '<path d="M9.5 6l6 6-6 6"/>', chevL: '<path d="M14.5 6l-6 6 6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  explode: '<circle cx="7" cy="15.5" r="3.6"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="8.5" r="3.6"/>',
  heat: '<path d="M10 5a2 2 0 0 1 4 0v9.3a4 4 0 1 1-4 0z"/><path d="M12 10v7"/>',
  reset: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5"/>',
  controls: '<path d="M4 8h16M4 16h16"/><circle cx="9" cy="8" r="2.2"/><circle cx="15" cy="16" r="2.2"/>',
  hand: '<path d="M9 11.5V5a1.5 1.5 0 0 1 3 0v5.5M12 10V8.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a5 5 0 0 1-4-2l-2.8-3.8a1.5 1.5 0 0 1 2.3-1.9L9 15"/>',
  tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', cross: '<path d="M7 7l10 10M17 7L7 17"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>', book: '<path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z"/><path d="M12 6v13.5"/>',
  pin: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><path d="M10.4 7.6h2.6v5M13 10.6h-3.2"/>',
  tool: '<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3z"/>', tree: '<circle cx="12" cy="5.5" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M12 7.7v4.3M12 12l-5 4.2M12 12l5 4.2"/>',
  file: '<path d="M7 3.5h7l4 4V20.5H7z"/><path d="M14 3.5v4h4"/>', studio: '<path d="M4 20l5-12 4 7 3-4 4 9z"/>',
  mark: '<circle cx="12" cy="12" r="9.6"/><path d="' + (() => { let d = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2, b = a + .55, c = a + 1.0; const p = (r, t) => `${f3(12 + r * Math.cos(t))} ${f3(12 + r * Math.sin(t))}`; d += `M${p(2.6, a)}Q${p(6.4, b)} ${p(8.6, c)}`; } return d; })() + '"/>'
};
const ico = (n, cls) => `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
function paintIcons(root) { $$('svg[data-i]', root).forEach(s => { s.innerHTML = ICONS[s.getAttribute('data-i')] || ''; s.setAttribute('aria-hidden', 'true'); }); }

/* ---------- lever: track fraction u <-> Mach (§3.3) ---------- */
const LEV_U = [0, .10, .25, .45, .58, .68, .80, .90, 1.0], LEV_M = [0, .25, .45, .80, 1.6, 2.0, 3.2, 6.0, 8.0];
const LEV_N = ['Parked', 'Take-off', 'Turboprop cruise', 'Airliner cruise', 'Supercruise', 'Concorde', 'Blackbird', 'Hypersonic', 'Hypersonic'];
const pwl = (xs, ys, v) => { if (v <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (v <= xs[i]) return lerp(ys[i - 1], ys[i], (v - xs[i - 1]) / (xs[i] - xs[i - 1])); return ys[ys.length - 1]; };
const machOfU = u => pwl(LEV_U, LEV_M, u), uOfMach = M => pwl(LEV_M, LEV_U, M);
const detentName = M => { const u = uOfMach(M); let b = 0, d = 9; LEV_U.slice(0, 8).forEach((x, i) => { if (Math.abs(x - u) < d) { d = Math.abs(x - u); b = i; } }); return LEV_N[b]; };
const kmh = M => atmos(M).V0 * 3.6;

/* ---------- layout and safe rectangle (§3.4) ---------- */
const LAY = { W: 800, H: 600, cls: 'pane', short: false, narrow: false, safe: { x: 24, y: 56, w: 700, h: 400 }, capTop: 400, sheetH: 388 };
function classFor(W) { return W < 600 ? 'phone' : W < 1100 ? 'pane' : 'wide'; }
function computeLayout() {
  const a = $('#app'), W = a.clientWidth || W_.innerWidth || 800, H = a.clientHeight || W_.innerHeight || 600;
  LAY.W = W; LAY.H = H; LAY.cls = classFor(W); LAY.short = H < 620; LAY.narrow = LAY.cls === 'phone' || W < 760;
  a.classList.remove('phone', 'pane', 'wide'); a.classList.add(LAY.cls);
  a.classList.toggle('short', LAY.short); a.classList.toggle('narrowrail', LAY.narrow);
  /* phone: the rail is the sheet's top section */
  const rail = $('#rail'), cap = $('#cap');
  if (LAY.cls === 'phone') { if (rail.parentNode !== cap) cap.insertBefore(rail, $('#capin')); }
  else if (rail.parentNode !== a) a.insertBefore(rail, $('#ctx'));
  const nt = $('.stoff'); if (nt) { const top = W >= 820, host = top ? $('#top') : cap; if (nt.parentNode !== host) { if (top) host.insertBefore(nt, $('.top-r', host)); else $('.grab', cap).after(nt); } }
  const compact = LAY.cls === 'phone' && S.stage === 'lesson' && S.lesson != null && S.lesson < 13;
  rail.classList.toggle('compact', compact); const rc = LAY.railCompact !== compact; LAY.railCompact = compact;
  if (rc && $('#nodes') && $('#nodes').children.length) renderRailNodes();
  if (LAY.cls === 'phone') {
    const lsn = S.stage === 'lesson' || S.stage === 'intro';
    const nh = nt && nt.offsetHeight ? nt.offsetHeight + 8 : 0;   /* the storage-off notice: the sheet grows for it while the stage keeps 204 px for pins and the controls button; past that the lesson scrolls */
    LAY.sheetBase = Math.round(lsn ? Math.min(.52 * H, 440) : Math.min(.44 * H, 372)) + nh; LAY.sheetMax = Math.max(.7 * H, Math.min(.7 * H + nh, H - 204));
    LAY.sheetH = Math.round(LAY.sheetBase + (APP.sheetGrow || 0) + (APP.sheetMode === 'tall' ? .32 * H : APP.sheetMode === 'peek' ? -1e3 : 0));
    LAY.sheetH = clamp(LAY.sheetH, 132, APP.sheetMode === 'tall' ? .84 * H : LAY.sheetMax); a.style.setProperty('--sheetH', LAY.sheetH + 'px');
  }
  a.style.setProperty('--railH', (LAY.cls === 'phone' ? (compact ? 56 : 76) : 96) + 'px');
  computeSafe();
}
function computeSafe() {
  const W = LAY.W, H = LAY.H, nb = !!S.notebook && S.layer === 'notebook';
  let r;
  if (LAY.cls === 'wide') r = nb ? { x: 24, y: 56, r: W - 480 - 24, b: H - 120 } : { x: 448, y: 56, r: W - 88, b: H - 120 };
  else if (LAY.cls === 'pane') { const ct = capTopPx(); r = { x: 24, y: 56, r: W - 84, b: nb ? H * (APP.sheetHalf ? .48 : .22) - 16 : ct - 16 }; }
  else r = { x: 8, y: 52, r: W - 8, b: H - LAY.sheetH - 8 };
  if (LAY.cls === 'phone' && nb) { r.y = 8; r.b = 152; }
  r.b = Math.max(r.b, r.y + (LAY.cls === 'phone' && nb ? 100 : 120));
  LAY.safe = { x: r.x, y: r.y, w: r.r - r.x, h: r.b - r.y };
  const a = $('#app');
  a.style.setProperty('--sx', ((LAY.safe.x + LAY.safe.w / 2) / W * 100).toFixed(1) + '%'); a.style.setProperty('--sy', ((LAY.safe.y + LAY.safe.h / 2) / H * 100).toFixed(1) + '%');
  const ins = $('#instr'); if (ins) { const h = ins.offsetHeight || 330; ins.style.setProperty('--instrTop', Math.max(64, Math.round(LAY.safe.y + LAY.safe.h / 2 - h / 2)) + 'px'); ins.style.top = Math.max(64, Math.round(LAY.safe.y + LAY.safe.h / 2 - h / 2)) + 'px'; }
  const sd = $('#dbgsafe'); if (sd) Object.assign(sd.style, { left: LAY.safe.x + 'px', top: LAY.safe.y + 'px', width: LAY.safe.w + 'px', height: LAY.safe.h + 'px' });
}
function capTopPx() { const c = $('#cap'); if (!c || LAY.cls !== 'pane') return LAY.H - 160; const r = c.getBoundingClientRect(); return r.height ? r.top : LAY.H - 300; }

/* ---------- camera maths (tree T§4.3), pure ---------- */
const TAN15 = Math.tan(15 * DEG);
const dirOf = (az, el) => [-Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG)];
function camParams(pose, safe, W, H) {
  const dist = Math.max(pose.h * H / (2 * safe.h * TAN15), pose.w * H / (2 * safe.w * TAN15));
  return { t: pose.t.slice(), az: pose.az, el: pose.el, dist, cx: safe.x + safe.w / 2, cy: safe.y + safe.h / 2 };
}
function interpCam(a, b, k) {
  let daz = b.az - a.az; while (daz > 180) daz -= 360; while (daz < -180) daz += 360;
  return { t: [lerp(a.t[0], b.t[0], k), lerp(a.t[1], b.t[1], k), lerp(a.t[2], b.t[2], k)], az: a.az + daz * k, el: lerp(a.el, b.el, k), dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)), cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k) };
}
/* project a world point with camera params C into screen pixels (principal point at cx, cy) */
function projectC(C, p, W, H) {
  const d = dirOf(C.az, C.el), cp = [C.t[0] + d[0] * C.dist, C.t[1] + d[1] * C.dist, C.t[2] + d[2] * C.dist];
  const f = [-d[0], -d[1], -d[2]];
  let rx = f[1] * 0 - f[2] * 1, ry = f[2] * 0 - f[0] * 0, rz = f[0] * 1 - f[1] * 0; /* f x up(0,1,0) */
  rx = -f[2]; ry = 0; rz = f[0]; const rl = Math.hypot(rx, ry, rz) || 1; rx /= rl; ry /= rl; rz /= rl;
  const ux = ry * f[2] - rz * f[1], uy = rz * f[0] - rx * f[2], uz = rx * f[1] - ry * f[0];
  const v = [p[0] - cp[0], p[1] - cp[1], p[2] - cp[2]];
  const xc = v[0] * rx + v[1] * ry + v[2] * rz, yc = v[0] * ux + v[1] * uy + v[2] * uz, zc = v[0] * f[0] + v[1] * f[1] + v[2] * f[2];
  const F = H / (2 * TAN15);
  return { x: C.cx + F * xc / zc, y: C.cy - F * yc / zc, z: zc, ok: zc > .1 };
}
function rayC(C, sx, sy, W, H) {
  const d = dirOf(C.az, C.el), cp = [C.t[0] + d[0] * C.dist, C.t[1] + d[1] * C.dist, C.t[2] + d[2] * C.dist], f = [-d[0], -d[1], -d[2]];
  let rx = -f[2], ry = 0, rz = f[0]; const rl = Math.hypot(rx, ry, rz) || 1; rx /= rl; ry /= rl; rz /= rl;
  const ux = ry * f[2] - rz * f[1], uy = rz * f[0] - rx * f[2], uz = rx * f[1] - ry * f[0];
  const F = H / (2 * TAN15), a = (sx - C.cx) / F, b = -(sy - C.cy) / F;
  const dir = [f[0] + a * rx + b * ux, f[1] + a * ry + b * uy, f[2] + a * rz + b * uz], l = Math.hypot(...dir);
  return { o: cp, d: dir.map(v => v / l) };
}
const isPortrait = safe => safe.w / safe.h < 1.1;
function poseFor(st, safe) {
  const portrait = isPortrait(safe), s = st.s;
  const o = { load: s < .5 && st.load !== 'none' ? st.load : null, long: (st.reheat || (st.lesson != null && PATH[st.lesson] === 'a12')) && ab5(s) > .5 };
  if (st.swap === 'whittle') return portrait ? { t: [1.0, 0, 0], az: 34, el: 12, w: 8.0, h: 6.4 } : { t: [.9, 0, 0], az: 30, el: 12, w: 10.4, h: 6.8 };
  if (st.swap === 'pulsejet') return { t: [0, 0, 0], az: 20, el: 10, w: 9.4, h: 3.2 };
  if (st.exploded) return explodedPose(s, portrait, o);
  const p = st.pose;
  if (p && p !== 'whole') {
    if (p === 'load') { const w = wholePose(s, portrait, Object.assign({}, o, { load: o.load || st.load })); return Object.assign({}, w, { az: 30, el: 12, w: w.w * 1.04, h: Math.max(w.h, o.load === 'rotor' || st.load === 'rotor' ? 7.2 : 4.6) }); }
    if (p === 'reheat') { const w = wholePose(s, portrait, o); return Object.assign({}, w, { t: [w.t[0] + 1.3, 0, 0], w: w.w + 2.6, az: 16 }); }
    if (p === 'section') { const b = boundsAt(s, { long: ab5(s) > .5 }), L = b.xmax - b.xmin; return { t: [(b.xmin + b.xmax) / 2 - .3, .55, 0], az: 4, el: 10, w: (L + 1.3) * (portrait ? 1.0 : 1.04), h: 3.4 }; }
    if (p === 'shafts') { const b = boundsAt(s, {}), L = b.xmax - b.xmin; return { t: [(b.xmin + b.xmax) / 2, 0, 0], az: 8, el: 16, w: L * (portrait ? 1.0 : 1.08), h: Math.max(3.4, 2.3 * b.R) }; }
    if (POSES[p]) return portrait ? Object.assign({}, POSES[p], { w: POSES[p].w * .92 }) : POSES[p];
  }
  return wholePose(s, portrait, o);
}
const CAM = { cur: null, flight: null, user: false, follow: true };
function homeParams() { return camParams(poseFor(S, LAY.safe), LAY.safe, LAY.W, LAY.H); }
function flyTo(dur) {
  const to = homeParams();
  CAM.user = false;
  if (!CAM.cur || dur === 0 || S.reducedMotion) { CAM.cur = to; CAM.flight = null; return; }
  CAM.flight = { from: Object.assign({}, CAM.cur), to, t0: now(), dur: dur || 1100 };
}
function camStep(dt) {
  if (CAM.flight) {
    const f = CAM.flight, k = clamp((now() - f.t0) / f.dur, 0, 1);
    f.to = homeParams();
    CAM.cur = interpCam(f.from, f.to, easeIO(k));
    if (k >= 1) CAM.flight = null;
  } else if (!CAM.user) {
    const to = homeParams();
    const a = STILL || S.reducedMotion ? 1 : 1 - Math.exp(-dt / .35 * 2.2);
    CAM.cur = CAM.cur ? interpCam(CAM.cur, to, a) : to;
  }
}

/* ---------- the Dial rail (§3.2) ---------- */
const RAIL = { w: 800, xs: [], top: 0, nodeY: 54, chartH: 44, vals: null, ease: null, ppfMax: 1 };
function railGeom() {
  const el = $('#rail'); const w = el.clientWidth || (LAY.W - 48); RAIL.w = w;
  const ph = LAY.cls === 'phone'; RAIL.chartH = ph ? (LAY.railCompact ? 2 : 28) : 44; RAIL.nodeY = RAIL.chartH + 10;
  const a0 = 0, a1 = (ph ? .74 : .78) * w, b0 = (ph ? .78 : .83) * w, b1 = w, pad = ph ? 16 : 28;
  RAIL.xs = []; for (let k = 0; k <= 6; k++) RAIL.xs.push(a0 + pad + k * (a1 - a0 - 2 * pad) / 6);
  RAIL.xs.push(b0 + pad * .6, b1 - pad);
}
const xOfS = s => { const i = Math.min(7, Math.floor(clamp(s, 0, 8))), t = clamp(s, 0, 8) - i; return lerp(RAIL.xs[i], RAIL.xs[i + 1], t); };
const sOfX = x => { const xs = RAIL.xs; if (x <= xs[0]) return 0; for (let i = 1; i < 9; i++) if (x <= xs[i]) return i - 1 + (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return 8; };
const YEARS = TIMELINE_ROWS.map(r => r[0] === '2020s' ? 2024 : +r[0]);
const xOfYear = y => 28 + (RAIL.w - 56) * (y - 1930) / 100;
const yearOfX = x => clamp(1930 + (x - 28) / (RAIL.w - 56) * 100, 1930, 2030);
function renderRailNodes() {
  railGeom();
  const ol = $('#nodes'), time = S.rail === 'time';
  if (time) {
    ol.innerHTML = YEARS.map((y, i) => `<li class="rn" data-yi="${i}" style="left:${f3(xOfYear(y))}px;top:${RAIL.chartH}px" role="button" tabindex="-1" aria-label="${y === 2024 ? '2020s' : y}"><span class="d"></span><span class="t" style="display:none">'${String(y).slice(2)}</span></li>`).join('');
  } else {
    const ph = LAY.cls === 'phone';   /* round 2: on a phone the nine nodes are 40 px apart, so they are marks on one big drag target (the rail) rather than nine undersized buttons; the handle keeps its keyboard slider */
    ol.innerHTML = KSHORT.map((n, k) => `<li class="rn" data-k="${k}" style="left:${f3(RAIL.xs[k])}px;top:${RAIL.chartH}px">${ph ? `<span class="rnb" data-k="${k}" aria-hidden="true" style="display:flex;flex-direction:column;align-items:center;min-height:44px">` : `<button type="button" class="rnb" data-k="${k}" aria-label="${KNAME[k]}" style="display:flex;flex-direction:column;align-items:center;min-height:44px;color:inherit;font:inherit">`}<span class="d"></span><span class="t">${esc(n)}</span><span class="num">${k + 1}</span>${ph ? '</span>' : '</button>'}</li>`).join('');
  }
  $('#hitline').style.top = (RAIL.nodeY - 22) + 'px';
  $('#handle').style.top = (RAIL.nodeY - 22) + 'px';
  updateRail(true);
}
/* monotone cubic path through points */
function monoPath(P) {
  const n = P.length; if (n < 2) return '';
  const m = []; const d = [];
  for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / ((P[i + 1][0] - P[i][0]) || 1e-6));
  m.push(d[0]); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2); m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b; if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; } }
  let s = `M${f3(P[0][0])},${f3(P[0][1])}`;
  for (let i = 0; i < n - 1; i++) { const h = P[i + 1][0] - P[i][0]; s += `C${f3(P[i][0] + h / 3)},${f3(P[i][1] + m[i] * h / 3)} ${f3(P[i + 1][0] - h / 3)},${f3(P[i + 1][1] - m[i + 1] * h / 3)} ${f3(P[i + 1][0])},${f3(P[i + 1][1])}`; }
  return s;
}
function railValues(M) {
  const o = { core: S.core, reheat: false };
  return KEYS_PHYS.map((K, k) => { const p = perfKey(K, M, Object.assign({}, o, k === 0 ? { load: 'rotor' } : {})); return { ppf: p.ppf, etaO: p.etaO, Vj: p.Vj, T: p.Tjet - 273, ok: p.Fs > 0 }; });
}
function bestAt(M) { const v = railValues(M); let b = -1, bi = 0; v.forEach((x, i) => { if (x.ppf > b) { b = x.ppf; bi = i; } }); return { i: bi, v: v[bi] }; }
function updateRail(force) {
  const svg = $('#rail svg.rs'); if (!svg) return;
  const ch = RAIL.chartH, w = RAIL.w, time = S.rail === 'time', ph = LAY.cls === 'phone', narrow = LAY.narrow;
  let html = '';
  if (time) {
    const BPR = [0, 0, 0, 0, 0, 0, 0, 0, 1.4, 5, 5, 0, 6, 8.4, 12, 40], OPR = [4, 4, 4, 4, 3.1, 4.6, 12, 12.5, 13.5, 24, 25, 15.5, 30, 40, 45, 60];
    const pts = YEARS.map((y, i) => [xOfYear(y), ch - .88 * ch * Math.min(BPR[i], 13) / 13]);
    const opr = YEARS.map((y, i) => [xOfYear(y), ch - .8 * ch * OPR[i] / 60]);
    html += `<path d="${monoPath(pts)}L${f3(pts[pts.length - 1][0])},${ch}L${f3(pts[0][0])},${ch}Z" fill="#8fd0ff" opacity=".22"/><path d="${monoPath(pts)}" fill="none" stroke="#8fd0ff" stroke-width="2"/>`;
    html += `<path d="${opr.map((p, i) => (i ? 'L' : 'M') + f3(p[0]) + ',' + f3(p[1])).join('')}" fill="none" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    const yi = TL.yi != null ? TL.yi : 0, hx = xOfYear(S.year);
    if (!ph) html += `<text class="pk" x="${f3(clamp(hx, 90, w - 140))}" y="${-6}" text-anchor="middle">${esc(TL_LABEL(yi))}</text>`;
    html += `<line x1="${f3(hx)}" x2="${f3(hx)}" y1="0" y2="${ch}" stroke="var(--line)"/>`;
    $('#handle').style.left = f3(hx) + 'px';
    $('#handle').setAttribute('aria-valuetext', String(S.year)); $('#handle').setAttribute('aria-valuemin', 1930); $('#handle').setAttribute('aria-valuemax', 2030); $('#handle').setAttribute('aria-valuenow', S.year);
    $('#handle').setAttribute('aria-label', 'Year');
    $$('#nodes .rn').forEach((n, i) => n.classList.toggle('cur', i === yi));
    /* round 2 (P2-1): every decade labelled, the one under the handle gives way to the handle's own year */
    for (let d = 1930; d <= 2020; d += 10) { const x = xOfYear(d), lab = ph ? "'" + String(d).slice(2) : String(d); if (Math.abs(x - hx) < (ph ? 30 : 44)) continue; html += `<text class="yr dec" x="${f3(x)}" y="${RAIL.nodeY + 30}" text-anchor="middle">${lab}</text>`; }
    html += `<text class="yr" x="${f3(hx)}" y="${RAIL.nodeY + 30}" text-anchor="middle">${S.year >= 2020 ? '2020s' : S.year}</text>`;
    svg.innerHTML = html; return;
  }
  const M = S.mach, v = railValues(M);
  const mx = Math.max(1e-9, ...v.map(x => x.ppf));
  const pts = v.map((x, k) => [RAIL.xs[k], ch - .88 * ch * x.ppf / mx]);
  const grad = v.map((x, k) => `<stop offset="${f3(RAIL.xs[k] / w)}" stop-color="${rampCSS(tOfT(x.T))}"/>`).join('');
  html += `<defs><linearGradient id="rg" x1="0" x2="${f3(w)}" y1="0" y2="0" gradientUnits="userSpaceOnUse">${grad}</linearGradient></defs>`;
  const fam = pts.slice(0, 7), ram = pts.slice(7);
  const seg = (P, close) => `${monoPath(P)}${close ? `L${f3(P[P.length - 1][0])},${ch}L${f3(P[0][0])},${ch}Z` : ''}`;
  html += `<g class="chart">`;
  html += `<path d="${seg(fam, 1)}" fill="url(#rg)" opacity=".28"/><path d="${seg(fam)}" fill="none" stroke="url(#rg)" stroke-width="2"/>`;
  html += `<path d="${seg(ram, 1)}" fill="url(#rg)" opacity=".28"/><path d="${seg(ram)}" fill="none" stroke="url(#rg)" stroke-width="2"/>`;
  /* the gap between the segments */
  html += `<line x1="${f3(RAIL.xs[6] + 10)}" x2="${f3(RAIL.xs[7] - 10)}" y1="${RAIL.nodeY}" y2="${RAIL.nodeY}" stroke="var(--line)" stroke-dasharray="2 5"/>`;
  html += `<line x1="${f3(RAIL.xs[0])}" x2="${f3(RAIL.xs[6])}" y1="${RAIL.nodeY}" y2="${RAIL.nodeY}" stroke="var(--line)"/><line x1="${f3(RAIL.xs[7])}" x2="${f3(RAIL.xs[8])}" y1="${RAIL.nodeY}" y2="${RAIL.nodeY}" stroke="var(--line)"/>`;
  if (!narrow) {
    const jp = v.map((x, k) => [RAIL.xs[k], ch - .8 * ch * clamp(x.Vj * 3.6 / 4000, 0, 1.2)]);
    html += `<path d="${jp.slice(0, 7).map((p, i) => (i ? 'L' : 'M') + f3(p[0]) + ',' + f3(p[1])).join('')}" fill="none" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    if (v[7].ok || v[8].ok) html += `<path d="${jp.slice(7).map((p, i) => (i ? 'L' : 'M') + f3(p[0]) + ',' + f3(p[1])).join('')}" fill="none" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  }
  /* peak label */
  let bi = 0; v.forEach((x, i) => { if (x.ppf > v[bi].ppf) bi = i; });
  const pk = M < .15 ? `best standing still: ${KNAME[bi]}` : `best at Mach ${M.toFixed(2)}: ${KNAME[bi]} · ${pct(v[bi].etaO)}%`;
  const px = clamp(RAIL.xs[bi], narrow ? 0 : 150, w - (narrow ? 0 : 150));
  if (narrow) {
    const p = APP.perf; const nm = curName(S.s);
    if (!LAY.railCompact) html += `<text class="curname" x="0" y="-8">${esc(nm)}</text>`;
    if (!ph) html += `<text class="pk" x="${f3(w)}" y="-8" text-anchor="end">${esc(M < .15 ? 'best: ' + KSHORT[bi] : 'best: ' + KSHORT[bi])}</text>`;
    else if (!LAY.railCompact) html += `<text class="pk" x="${f3(w)}" y="-8" text-anchor="end">best: ${esc(KSHORT[bi])}</text>`;
    RAIL.pkBox = null;
  } else {
    /* the peak label sits on a solid plate; the jet-speed line gets a fixed legend instead of a label that chases the handle (P1-4) */
    const tw = pk.length * 8.45 + 16, py = Math.max(-8, pts[bi][1] - 8), x0 = px - tw / 2;
    html += `<rect x="${f3(x0)}" y="${f3(py - 15)}" width="${f3(tw)}" height="21" rx="6" fill="var(--stage)" opacity=".88"/><text class="pk" x="${f3(px)}" y="${f3(py)}" text-anchor="middle">${esc(pk)}</text>`;
    RAIL.pkBox = { x0, x1: x0 + tw, y: py };
    const lgRight = bi < 7, lx = lgRight ? w : RAIL.xs[0];
    html += `<g class="lg"><line x1="${f3(lgRight ? lx - 112 : lx)}" x2="${f3(lgRight ? lx - 90 : lx + 22)}" y1="-12" y2="-12" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="4 4"/><text class="jl" x="${f3(lgRight ? lx : lx + 30)}" y="-7" text-anchor="${lgRight ? 'end' : 'start'}">jet speed</text></g>`;
  }
  const hx = xOfS(S.s);
  if (!narrow && LAY.cls === 'wide') html += `<text class="segcap" x="${f3(RAIL.xs[0])}" y="${RAIL.nodeY + 46}">Spinning engines</text><text class="segcap" x="${f3(RAIL.xs[7] - 6)}" y="${RAIL.nodeY + 46}">No moving parts</text>`;
  html += `</g>`;
  svg.innerHTML = html;
  /* nodes */
  const ck = Math.round(S.s);
  $$('#nodes .rn').forEach((n, k) => { n.classList.toggle('cur', Math.abs(S.s - k) < .5); n.classList.toggle('dash', !v[k].ok && !(k === 0)); n.classList.toggle('lab', k === ck || (k === 0 && ck > 1) || (k === 8 && ck < 7)); n.classList.toggle('end', k === 8); n.classList.toggle('start', k === 0); });
  const h = $('#handle'); h.style.left = f3(hx) + 'px';
  h.setAttribute('aria-valuemin', 0); h.setAttribute('aria-valuemax', 8); h.setAttribute('aria-valuenow', S.s.toFixed(2)); h.setAttribute('aria-label', 'Engine family dial');
  h.setAttribute('aria-valuetext', curName(S.s));
  h.classList.toggle('hollow', S.exploded);
  RAIL.best = bi;
  const dn = $('#w_dialn'); if (dn) dn.textContent = curName(S.s);
}
function curName(s) {
  const k = Math.round(s), b = betaAt(s);
  if (Math.abs(s - k) < .05) return KNAME[k] + (k >= 3 && k <= 5 ? ' · bypass ' + (b >= 10 ? Math.round(b) : b.toFixed(1)) : '');
  if (s > 3 && s < 6) return 'Bypass ' + (b >= 10 ? Math.round(b) : b.toFixed(1));
  const i = Math.floor(s); return 'Between ' + KNAME[i].toLowerCase() + ' and ' + KNAME[i + 1].toLowerCase();
}
/* ---------- the lever ---------- */
function syncLever() {
  const u = uOfMach(S.mach), lt = 176;
  $('#thumb').style.top = f3((1 - u) * lt - 14) + 'px'; $('#leverFill').style.height = f3(u * 100) + '%';
  $('#mach').value = Math.round(u * 1000);
  $('#leverName').textContent = detentName(S.mach);
  $('#leverVal').textContent = 'Mach ' + S.mach.toFixed(2);
  $('#mach').setAttribute('aria-valuetext', `Mach ${S.mach.toFixed(2)}, ${detentName(S.mach).toLowerCase()}`);
  $('#mach').setAttribute('title', `${fmtN(r10(kmh(S.mach)))} km/h, about ${atmos(S.mach).altKm.toFixed(0)} km up`);
  const lk = LESSON_LOCK();
  $('#lever').classList.toggle('locked', lk);
  const wm = $('#w_mach'); if (wm && D_.activeElement !== wm) wm.value = Math.round(u * 1000); const wo = $('#w_macho'); if (wo) wo.textContent = machTxt();
  const ps = $('#popMach'); if (ps) { ps.value = Math.round(u * 1000); const o = $('#popMachO'); if (o) o.textContent = `Mach ${S.mach.toFixed(2)} · ${detentName(S.mach)}`; }
}
function buildTicks() { $('#ticks').innerHTML = LEV_U.slice(0, 8).map(u => `<i class="tick" style="top:${f3((1 - u) * 176)}px"></i>`).join(''); }

/* ---------- readouts (count over 600 ms) and the scorecard ---------- */
const RO = { list: [], shown: [], from: [], t0: 0 };
function roFmt(r, v) { if (r.txt) return r.txt; if (v == null || !isFinite(v)) return '–'; return (r.pre || '') + (r.dec != null ? fmtN(v, r.dec) : fmtN(v)); }
function renderReadouts(list) {
  const box = $('#nums'); if (!box) return;
  RO.list = list; RO.from = list.map((r, i) => RO.shown[i] != null && RO.keys && RO.keys[i] === r.l ? RO.shown[i] : r.v); RO.t0 = now(); RO.keys = list.map(r => r.l);
  box.innerHTML = list.map((r, i) => `<div class="ro${r.sm ? ' sm' : ''}"><div><span class="v" id="rov${i}">${esc(roFmt(r, RO.from[i]))}</span>${r.u ? `<span class="u">${esc(r.u)}</span>` : ''}</div><div class="l">${esc(r.l)}</div></div>`).join('');
}
function setReadouts(list) {
  const same = RO.list.length === list.length && list.every((r, i) => RO.list[i] && RO.list[i].l === r.l && RO.list[i].u === r.u && !!RO.list[i].txt === !!r.txt);
  if (!same || !$('#rov0')) { renderReadouts(list); return; }
  const changed = list.some((r, i) => RO.list[i].v !== r.v || RO.list[i].txt !== r.txt);
  if (!changed) return;
  RO.from = list.map((r, i) => RO.shown[i] != null ? RO.shown[i] : r.v); RO.list = list; RO.t0 = now();
}
function tickReadouts() {
  const k = S.reducedMotion || STILL ? 1 : clamp((now() - RO.t0) / 600, 0, 1);
  RO.list.forEach((r, i) => { const el = $('#rov' + i); if (!el) return; const v = r.v == null ? null : (RO.from[i] == null || !isFinite(RO.from[i]) ? r.v : lerp(RO.from[i], r.v, easeOut(k))); RO.shown[i] = v; const t = roFmt(r, v); if (el.textContent !== t) el.textContent = t; });
}
const SCORE = { bestPPF: 0, key: '' };
function scoreHTML(extra) {
  const ph = LAY.cls !== 'wide';
  const rows = [['ppf', 'Push per kg of fuel'], ['waste', 'Wasted in the wake']].concat(ph ? [] : [['noise', 'Take-off noise'], ['size', 'Size of the front']]);
  if (extra) rows.push(['tpa', 'Thrust per square metre of front']);
  return `<div class="score" id="score">${rows.map(([k, l]) => `<div class="meter" data-m="${k}"><span class="ml">${l}</span><span class="mv" id="mv_${k}">–</span><span class="mt"><i id="mt_${k}"></i>${k === 'ppf' ? '<b id="mb_ppf" style="display:none"></b>' : ''}</span></div>`).join('')}${ph ? `<button class="morebtn" type="button" data-act="more">More numbers</button>` : `<button class="morebtn" type="button" data-act="more">More numbers</button>`}</div>`;
}
function updateScore() {
  if (!$('#score')) return;
  const p = APP.perf, M = S.mach, best = bestAt(M);
  const set = (k, txt, f) => { const v = $('#mv_' + k), t = $('#mt_' + k); if (v && v.textContent !== txt) v.textContent = txt; if (t) t.style.width = f3(clamp(f, 0, 1) * 100) + '%'; };
  if (!p || !(p.Fs > 0)) set('ppf', S.s < .5 ? 'drives a shaft' : 'cannot push here', 0);
  else { const j = perfKey(KEYS_PHYS[6], M, { core: S.core }), tj = j.Fs > 0 && Math.abs(S.s - 6) > .3 ? ` (turbojet ${Math.round(j.ppf / 1000)})` : ''; set('ppf', `${Math.round(p.ppf / 1000)}${tj}`, p.ppf / Math.max(best.v.ppf, 1)); }
  const k = S.s.toFixed(2) + M.toFixed(2);
  if (p && p.ppf > SCORE.bestPPF) SCORE.bestPPF = p.ppf;
  const mb = $('#mb_ppf'); if (mb && SCORE.bestPPF > 0) { mb.style.display = ''; mb.style.left = f3(clamp(SCORE.bestPPF / Math.max(best.v.ppf, 1), 0, 1) * 100) + '%'; }
  set('waste', p && p.Fs > 0 && M >= .05 ? pct(1 - p.etaP) + '%' : (p && p.Fs > 0 ? 'all of it, parked' : 'no push'), p && p.Fs > 0 ? (M >= .05 ? 1 - p.etaP : 1) : 0);
  const nd = noiseDb(S.s, { core: S.core, reheat: S.reheat });
  set('noise', nd == null ? 'cannot take off' : `${nd >= 0 ? '+' : MINUS}${Math.abs(Math.round(nd))} dB vs turbojet`, nd == null ? 0 : (nd + 40) / 55);
  const dia = S.s > 6.5 ? 1.0 : diaM(S.s, 100);
  set('size', `${fmtN(dia, 1)} m across`, dia / 5);
  if ($('#mv_tpa')) { const t = thrustKN(S.s, M, { reheat: S.reheat }), a = Math.PI / 4 * Math.pow(diaM(S.s, 50), 2); set('tpa', `${fmtN(Math.round(t / a))} kN/m²`, t / a / 250); }
}
/* "More numbers" (§3.5) */
function moreHTML() {
  const p = APP.perf || {}, o = { core: S.core };
  const tk = thrustKN(S.s, S.mach, { reheat: S.reheat, core: S.core });
  const nd = noiseDb(S.s, { core: S.core, reheat: S.reheat }), dia = S.s > 6.5 ? 1.0 : diaM(S.s, 100);
  const rows = [['Thrust (50 kg/s core)', p.Fs > 0 ? fmtN(tk, 1) + ' kN' : 'none'], ['Bypass ratio', fmtN(betaAt(S.s), 1)], ['Fan share of thrust', p.share != null ? pct(p.share) + '%' : 'none'],
    ['Jet speed', p.Vj ? fmtN(r10(p.Vj * 3.6)) + ' km/h' : 'none'], ['Jet temperature', p.Tjet ? fmtN(r10(p.Tjet - 273)) + ' °C' : 'none'], ['Compressor exit T3', p.T3 ? fmtN(r10(p.T3 - 273)) + ' °C' : 'none'],
    ['Pressure ratio (effective)', p.oprEff ? fmtN(p.oprEff, 1) : 'none'], ['Altitude', 'about ' + atmos(S.mach).altKm.toFixed(0) + ' km']].concat(LAY.cls === 'wide' ? [] : [['Take-off noise', nd == null ? 'cannot take off' : `${nd >= 0 ? '+' : MINUS}${Math.abs(Math.round(nd))} dB vs turbojet`], ['Size of the front', `${fmtN(dia, 1)} m across`]]);
  return `<div class="mnum">${rows.map(([l, v]) => `<span>${esc(l)}</span><b>${esc(v)}</b>`).join('')}</div><div class="coresel" role="group" aria-label="Core">${[['today', 'Today'], ['1970', '1970'], ['1958', '1958'], ['1944', '1944']].map(([k, l]) => `<button type="button" data-act="core" data-v="${k}" aria-pressed="${S.core === k}">${l}</button>`).join('')}</div>`;
}
function openMore(btn) {
  const pop = $('#morePop');
  if (LAY.cls === 'phone') { toggleCtl(true); return; }
  if (pop.classList.contains('open')) { pop.classList.remove('open'); return; }
  pop.innerHTML = moreHTML(); pop.classList.add('open');
  const r = btn.getBoundingClientRect(); pop.style.left = Math.min(LAY.W - 316, r.left) + 'px'; pop.style.top = Math.max(60, r.top - pop.offsetHeight - 8) + 'px';
}
/* phone controls popover */
function ctlHTML() {
  const u = uOfMach(S.mach);
  const row = (act, label, on, hid) => hid ? '' : `<button class="row" type="button" data-act="${act}" aria-pressed="${!!on}"><span>${label}</span><span class="tg"></span></button>`;
  return `${chromeHas('lever') ? '' : '<!--'}<div class="hthr"><label for="popMach">Speed</label><output id="popMachO">Mach ${S.mach.toFixed(2)} · ${detentName(S.mach)}</output><input id="popMach" type="range" min="0" max="1000" value="${Math.round(u * 1000)}" aria-label="Flight speed"></div>${chromeHas('lever') ? '' : '-->'}
  ${row('explode', 'Exploded view', S.exploded, !chromeHas('explode'))}${row('heat', 'Heat view', S.heat, !chromeHas('heat'))}${row('stations', 'Station numbers', S.stations, (S.depth < 2 && !APP.a3seen) || !chromeHas('stations'))}
  <button class="row" type="button" data-act="reset"><span>Reset view</span></button><div class="mn">${moreHTML()}</div>`;
}
function toggleCtl(on) { const p = $('#ctlPop'), b = $('#ctlBtn'); on = on == null ? !p.classList.contains('open') : on; if (on) p.innerHTML = ctlHTML(); p.classList.toggle('open', on); b.setAttribute('aria-expanded', on); }

/* ---------- round 2: progressive disclosure of the chrome (P0-9) ----------
   Lesson 1 shows the engine, the dial's names and the lesson. Each instrument arrives with the lesson that needs it,
   with one 600 ms pulse and a one-line label. Free play and anyone who has passed that lesson get everything. */
const CHROME_AT = { lever: 'a4', chart: 'a5', stations: 'a3', explode: 'a13', heat: 'a12' };
const CHROME_NEW_PH = { lever: 'New in Controls: the speed lever.', chart: 'New: the curve shows who wins.', stations: 'New in Controls: station numbers.', explode: 'New in Controls: explode view.', heat: 'New in Controls: heat view.' };
const CHROME_NEW = { lever: 'New: the speed lever. Slide it to fly faster.', chart: 'New: the curve above the dial shows which engine wins at this speed.', stations: 'New: station numbers, the engine\'s postcodes.', explode: 'New: explode the engine into its modules.', heat: 'New: heat view colours every part by temperature.' };
function chromeHas(f) {
  if (S.stage !== 'lesson' || S.lesson == null || S.lesson >= 13) return true;
  const at = PATH.indexOf(CHROME_AT[f]);
  return S.lesson >= at || isLearned(PATH[at]) || TRY.has(PATH[at]);
}
function chromeLevel() {
  const a = $('#app');
  Object.keys(CHROME_AT).forEach(f => a.classList.toggle('no-' + f, !chromeHas(f)));
  if (S.stage === 'lesson' && S.lesson != null && S.lesson < 13) {
    const id = PATH[S.lesson];
    Object.keys(CHROME_AT).forEach(f => { if (CHROME_AT[f] === id && APP.chromeIntro !== id + f && !TRY.has(id)) { APP.chromeIntro = id + f; setTimeout(() => introducePulse(f), 700); } });
  }
}
function introducePulse(f, o) {
  const ph = LAY.cls === 'phone';
  const el = f === 'chart' ? $('#rail') : ph ? $('#ctlBtn') : $(f === 'lever' ? '#lever' : f === 'explode' ? '#xplBtn' : f === 'heat' ? '#heatBtn' : '#stBtn');
  if (!el || !el.offsetParent) return;
  if (!S.reducedMotion && !(o && o.again)) { el.classList.remove('newpulse'); void el.offsetWidth; el.classList.add('newpulse'); setTimeout(() => el.classList.remove('newpulse'), 700); }
  const tag = $('#newtag'); if (!tag) return;
  /* wait for the camera to land, so the engine and its pins are where they will stay */
  if (CAM.flight && !(o && o.now) && (APP.tagWait = (APP.tagWait || 0) + 1) < 20) { setTimeout(() => introducePulse(f, Object.assign({}, o, { again: 1 })), 120); return; }
  APP.tagWait = 0;
  tag.textContent = (LAY.cls === 'phone' ? CHROME_NEW_PH : CHROME_NEW)[f]; tag.classList.add('on');
  if (S.stations) layoutPins();
  placeNewTag(tag, el);
  clearTimeout(APP.newT); APP.newT = setTimeout(() => tag.classList.remove('on'), 3600);
}

/* round 3: the engine's projected screen rectangle for the pose it is heading to (3D: exploded offsets and lifts included;
   2D: the section's own bounds). Used to keep hint tags off the engine. */
function engineScreenRect() {
  const s = S.s, b = boundsAt(s, { long: (S.reheat || (S.lesson != null && PATH[S.lesson] === 'a12')) && ab5(s) > .5 });
  let x0 = b.xmin, x1 = b.xmax, yU = b.R, yD = -b.R;
  if (S.exploded && !S.swap) {
    const o = explodeOffsets(s), ly = explodeLift(s), offs = GROUPS.map(g => o[g] || 0);
    x0 += Math.min(0, ...offs); x1 += Math.max(0, ...offs); yU += Math.max(0, ly.gNacelle || 0); yD += Math.min(0, ly.gCowls || 0);
  }
  if (S.swap) { x0 = -5; x1 = 5; yU = 1.6; yD = -1.6; }
  const pts = [];
  if (S.webgl && CAM.cur && !GL.lost) {
    const C = camParams(poseFor(S, LAY.safe), LAY.safe, LAY.W, LAY.H);
    for (const x of [x0, (x0 + x1) / 2, x1]) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, c = Math.cos(a), sn = Math.sin(a); pts.push(projectC(C, [x, c > 0 ? c * yU : -c * yD, sn * b.R], LAY.W, LAY.H)); }
  } else { for (const x of [x0, x1]) for (const y of [yU, yD]) pts.push(projectWorld([x, y, 0])); }
  const xs = pts.map(q => q.x), ys = pts.map(q => q.y);
  return { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
}
/* round 3: put a hint tag as near its control as possible without covering the engine, its station pins, the caption or any control */
function newTagObstacles(el) {
  const R = [], pad = (r, p, wt) => ({ left: r.left - p, top: r.top - p, right: r.right + p, bottom: r.bottom + p, wt });
  R.push(pad(engineScreenRect(), 8, 1e6));
  $$('#pins .pin, #cap, #rail, #top .ib, #top .pill, #instr .ib, #lever, #ctlBtn, #heatlegend').forEach(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); if (r.width > 1 && r.height > 1 && cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > .05) R.push(pad(r, 6, e.classList.contains('pin') ? 1e6 : 1e3)); });
  if (el) R.push(pad(el.getBoundingClientRect(), 6, 1e4));
  return R;
}
function placeNewTag(tag, el) {
  const ph = LAY.cls === 'phone', tw = Math.min(ph ? 340 : 300, LAY.W - 24);
  tag.style.maxWidth = tw + 'px'; tag.style.left = '0px'; tag.style.top = '0px';
  const w = Math.min(tw, tag.offsetWidth || tw), h = tag.offsetHeight || 40, r = el.getBoundingClientRect();
  const obs = newTagObstacles(el), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const hit = (x, y) => { let a = 0; for (const o of obs) a += o.wt * Math.max(0, Math.min(x + w, o.right) - Math.max(x, o.left)) * Math.max(0, Math.min(y + h, o.bottom) - Math.max(y, o.top)); return a; };
  let best = null;
  const top0 = ph ? 8 : 64, x1 = LAY.W - w - 12, y1 = LAY.H - h - 8;
  for (let y = top0; y <= y1; y += 8) for (let x = 12; x <= x1; x += 8) {
    const a = hit(x, y), d = Math.hypot(x + w / 2 - cx, y + h / 2 - cy), sc = a + d;
    if (!best || sc < best.sc) best = { x, y, sc, a };
  }
  if (!best) best = { x: 12, y: top0, a: 1 };
  tag.style.left = best.x + 'px'; tag.style.top = best.y + 'px';
  tag.dataset.clear = best.a === 0 ? '1' : '0';
  return best;
}

/* ---------- station pins (§5.13) ---------- */
function stationList() {
  if (!S.stations || S.exploded || S.swap) return [];
  profileAt(S.s);
  return stationAnchors(S.s);
}
function projectWorld(p) {
  if (S.webgl && CAM.cur && !GL.lost) return projectC(CAM.cur, p, LAY.W, LAY.H);
  /* 2D: map through the section svg viewBox */
  const svg = $('#sec'); const vb = (svg.getAttribute('viewBox') || '0 0 1 1').split(' ').map(Number);
  const r = svg.getBoundingClientRect(); const sc = Math.min(r.width / vb[2], r.height / vb[3]);
  const ox = r.left + (r.width - vb[2] * sc) / 2, oy = r.top + (r.height - vb[3] * sc) / 2;
  return { x: ox + (p[0] - vb[0]) * sc, y: oy + (-p[1] - vb[1]) * sc, ok: true };
}
function layoutPins() {
  const list = stationList(), box = $('#pins'), lines = $('#pinlines');
  if (!list.length) { if (box.innerHTML) { box.innerHTML = ''; lines.innerHTML = ''; } return []; }
  const pts = list.map(a => { const q = projectWorld([a.x, a.r, 0]); return { id: a.id, ax: q.x, ay: q.y, x: q.x, y: q.y - 34 }; });
  pts.sort((a, b) => a.ax - b.ax);
  /* merge 8 and 9 when close */
  const i8 = pts.findIndex(p => p.id === '8'), i9 = pts.findIndex(p => p.id === '9');
  if (i8 >= 0 && i9 >= 0 && Math.abs(pts[i8].x - pts[i9].x) < 26) { pts[i9].id = '8·9'; pts.splice(i8, 1); }
  /* round 2 (P0-10): pins at least 48 px apart on a phone and 40 px on a desktop, centre to centre.
     When one row cannot hold them, they alternate between two rows with leader lines. */
  const ph = LAY.cls === 'phone', GAP = ph ? 48 : 40, left = LAY.safe.x + 22, right = LAY.safe.x + LAY.safe.w - 22, n = pts.length;
  const rows = (n - 1) * GAP <= right - left ? 1 : 2, RS = ph ? 48 : 42;
  const place = arr => {
    const m = arr.length, g = rows === 1 ? GAP : GAP * 2;
    for (let i = 0; i < m; i++) arr[i].x = Math.max(arr[i].ax, i ? arr[i - 1].x + g : left);
    for (let i = m - 1; i >= 0; i--) arr[i].x = Math.min(arr[i].x, i < m - 1 ? arr[i + 1].x - g : right);
    if (m > 1 && arr[0].x < left) arr.forEach((p, i) => p.x = left + i * (right - left) / (m - 1));
  };
  if (rows === 1) place(pts);
  else {
    /* even pins on the near row, odd pins on the far row, offset half a step so neighbours never meet */
    const a = pts.filter((p, i) => i % 2 === 0), b = pts.filter((p, i) => i % 2 === 1);
    place(a); b.forEach(p => p.ax2 = p.ax); place(b);
    for (let i = 0; i < b.length; i++) { const l = a[i], r = a[i + 1]; if (l && r) b[i].x = clamp(b[i].x, l.x + GAP / 2, r.x - GAP / 2); }
  }
  const topY = Math.min(...pts.map(p => p.ay));
  pts.forEach((p, i) => { const row = rows === 2 && i % 2 === 1 ? 1 : 0; p.y = topY - 34 - row * RS; p.row = row; });
  const minY = LAY.safe.y + 18, sh = pts.length ? Math.max(0, minY - Math.min(...pts.map(p => p.y))) : 0;
  pts.forEach(p => { p.y += sh; });
  const key = pts.map(p => p.id).join(',');
  if (box.dataset.k !== key) { box.dataset.k = key; box.innerHTML = pts.map(p => `<button class="pin${p.id.length > 2 ? ' pin-w' : ''}" type="button" data-pin="${p.id}" aria-label="Station ${p.id}: ${esc(ST_NAME[p.id.split('·')[0]] || '')}" aria-pressed="false"><i>${p.id}</i></button>`).join(''); }
  const els = $$('.pin', box);
  pts.forEach((p, i) => { const el = els[i]; if (!el) return; el.style.transform = `translate(${f3(p.x)}px,${f3(p.y)}px)`; el.setAttribute('aria-pressed', S.selPin === p.id ? 'true' : 'false'); });
  lines.innerHTML = pts.map(p => `<line x1="${f3(p.x)}" y1="${f3(p.y + 13)}" x2="${f3(p.ax)}" y2="${f3(p.ay)}"/>`).join('');
  APP.pins = pts;
  return pts;
}
/* ---------- tooltip, nudge ---------- */
function showTip(el) { const t = el.getAttribute('data-tip'); if (!t || LAY.cls === 'phone') return; const tip = $('#tip'); tip.textContent = t; const r = el.getBoundingClientRect(); tip.style.left = Math.max(8, Math.min(LAY.W - 200, r.left - 10)) + 'px'; tip.style.top = (r.bottom + 6) + 'px'; if (r.left > LAY.W - 140) tip.style.left = (r.left - tip.offsetWidth - 8) + 'px', tip.style.top = (r.top + 8) + 'px'; tip.classList.add('on'); }
function hideTip() { $('#tip').classList.remove('on'); }
function showNudge(html) { const n = $('#nudge'); $('#nudgeT').innerHTML = html; n.classList.add('on'); clearTimeout(APP.nudgeT); APP.nudgeT = setTimeout(() => n.classList.remove('on'), 6000); }
