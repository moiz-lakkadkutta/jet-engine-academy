/* ================================================================
   13 switches, routes, window.__arch, boot
   ================================================================ */
const PROF_DEPTH = { new: 2, student: 3, research: 5 };
function applyTheme(t) { const h = D_.documentElement; h.classList.remove('theme-light', 'theme-dark'); if (t === 'light' || t === 'dark') h.classList.add('theme-' + t); }
function applySwitches(o, runtime) {
  if (o.theme) applyTheme(o.theme);
  if (o.rm) { S.reducedMotion = true; $('#app').classList.add('rm'); }
  if (o.depth) { S.depth = clamp(+o.depth || 2, 1, 5); }
  if (o.debug) $('#app').classList.add('debug');
  const id = typeof o.lesson === 'string' ? o.lesson : null;
  if (o.studio || o.route === 'studio') {
    const m = typeof o.studio === 'string' && MISSIONS[o.studio] ? o.studio : null;
    studioEnter(m);
    if (m && o.verdict) {
      const k = KEYS_PHYS.findIndex(K => K.id === o.verdict);
      if (k >= 0) {
        ST.opts = { core: o.core === 'simple' ? 'simple' : 'today', reheat: !!o.reheat, booster: !!o.booster, steam: !!o.steam };
        if (o.reheat) { S.reheat = true; APP_RH.target = APP_RH.k = 1; }
        ST.s = k; S.s = k; APP.dial = null; ST.reason = 0;
        ST.res = flyChoice(m, k, ST.opts); ST.state = 'verdict'; APP.predict = false;
        ST.score = scoreChoice(m, k, ST.opts, 0); if (ST.res.cannot && classOf(m, k, ST.opts) === 'cannot') ST.score = 0;
        saveStudio(); openNotebook({ view: 'studio' }); renderCaption();
      }
    }
  } else if (id && PATH.includes(id)) {
    go(PATH.indexOf(id), { step: o.step ? +o.step : 0, openCompare: !o.part });
    if (o.part) openNotebook({ view: 'lesson', id, part: String(o.part) });
  } else if (o.compare || o.route === 'compare') { if (S.stage === 'intro') { endIntro(); S.stage = 'free'; } if (typeof o.compare === 'string' && ENG[o.compare]) CMP.sel = o.compare; openNotebook({ view: 'compare' }); }
  else if (o.path || o.route === 'path') { if (S.stage === 'intro') { endIntro(); S.stage = 'free'; } openNotebook({ view: 'path' }); }
  else if (o.free || o.route === 'free') { endIntro(); S.stage = 'free'; }
  if (o.load && ['rotor', 'generator', 'ship', 'none'].includes(o.load)) S.load = o.load;
  if (o.swap === 'whittle' || o.swap === 'pulsejet') S.swap = o.swap;
  if (o.year) { S.rail = 'time'; renderRailNodes(); setYear(+o.year, false); if (typeof o.year === 'string' && S.stage === 'intro') { endIntro(); S.stage = 'free'; } }
  ['reheat', 'explode', 'heat', 'stations', 'spools'].forEach(k => { if (o[k] === true || o[k] === 'on' || o[k] === 1) { if (k === 'reheat' && S.reheat) return; toggle(k, true); if (k === 'reheat') APP_RH.k = 1; if (k === 'explode') EXPL.k = 1; } });
  if (o.s != null && o.s !== true) { S.s = clamp(+o.s / 100, 0, 8); APP.dial = null; }
  if (o.mach != null && o.mach !== true) { S.mach = clamp(+o.mach / 100, 0, 8); APP.machA = null; }
  if (o.core && !o.verdict && CORES[o.core]) S.core = o.core;
  markDirty(); FR.railKey = ''; FR.roKey = ''; syncButtons(); syncLever(); renderCaption(); ctxPill(); flyTo(0);
}
function firstState() {
  const routed = SW.lesson || SW.studio || SW.compare || SW.path || SW.free || SW.route === 'studio' || SW.route === 'path' || SW.route === 'compare' || SW.year;
  const wantIntro = SW.intro != null || (!SW.nointro && !routed && !store.get('jet-arch-intro'));
  if (wantIntro && !routed) introStart();
  else { S.stage = 'free'; S.s = 4; S.mach = .8; $('#app').classList.remove('intro'); }
}

/* ---------- window.__arch (§10.2) ---------- */
const MSTAT = [];
const settle = () => new Promise(r => { const chk = () => { if (!APP.dial && !APP.machA) requestAnimationFrame(() => requestAnimationFrame(() => r(api.state()))); else setTimeout(chk, 30); }; chk(); });
const api = {
  state() { return JSON.parse(JSON.stringify(Object.assign({}, S, { dim: undefined }))); },
  set(o) { applySwitches(Object.assign({}, o), true); return api.state(); },
  go(x) { go(x == null ? null : x); return api.state(); },
  next() { next(); return api.state(); }, prev() { prev(); return api.state(); },
  dial(s, o) { o = o || {}; endIntro(); if (S.stage === 'intro') S.stage = 'free'; setDial(s, { animate: o.animate === false || o.animate == null ? 0 : (o.animate === true ? 900 : o.animate) }); return settle(); },
  mach(M) { setMach(M); return api.state(); },
  reheat(b) { toggle('reheat', !!b); return api.state(); }, load(x) { S.load = x; markDirty(); ctxPill(); return api.state(); },
  core(x) { S.core = x; markDirty(); return api.state(); }, explode(b) { toggle('explode', !!b); return api.state(); }, heat(b) { toggle('heat', !!b); return api.state(); },
  stations(b) { toggle('stations', !!b); return api.state(); }, spools(b) { toggle('spools', !!b); return api.state(); },
  swap(x) { S.swap = x || null; markDirty(); flyTo(600); return api.state(); }, year(y) { S.rail = 'time'; renderRailNodes(); setYear(y, false); return api.state(); },
  open(v) { if (S.stage === 'intro') { endIntro(); S.stage = 'free'; renderCaption(); } openRoute(v); return api.state(); }, close() { closeNotebook(); return api.state(); },
  search(t) { return searchRun(t).map(r => ({ type: r.type, id: r.id, title: r.n })); },
  perf: (s, M, o) => perfAt(s, M, o),
  mission(id, s, o) { o = o || {}; const res = flyChoice(id, s, o); return Object.assign({}, res, { class: classOf(id, s, o), score: scoreChoice(id, s, o, o.reason) }); },
  answer(id, q, k) { const r = answerQ(id, q, k); if (S.notebook) renderSheet(true); return r; },
  complete(id) { if (!LES[id]) return false; markTry(id); if (CH.id === id) { CH.done = true; CH.part = LES[id].parts.length; CH.fb = 'Done.'; renderCaption(); } return true; },
  learned() { readLearned(); return PROG.learnedRaw.filter(x => PATH.includes(x)); },
  markLearned(id, on) { return setLearned(id, on !== false); },
  report() {
    const i = GL.r ? GL.r.info.render : { triangles: 0, calls: 0 };
    const parts = [];
    if (E.built) GROUPS.forEach(g => { let tris = 0; E.groups[g].traverse(o => { if (o.isMesh && o.geometry) { const ix = o.geometry.index, n = ix ? ix.count / 3 : (o.geometry.attributes.position ? o.geometry.attributes.position.count / 3 : 0); tris += n * (o.isInstancedMesh ? o.count : 1); } }); parts.push({ name: g, tris: Math.round(tris), visible: E.groups[g].visible }); });
    const ms = MSTAT.length ? { mean: MSTAT.reduce((a, b) => a + b, 0) / MSTAT.length, max: Math.max(...MSTAT) } : { mean: 0, max: 0 };
    return { tier: S.tier, webgl: S.webgl, mode: APP.mode, triangles: i.triangles, drawCalls: i.calls, morphMs: ms, fps: APP.fps, bytes: { html: (D_.documentElement.outerHTML || '').length }, parts, errors: errlog.slice(), safe: Object.assign({}, LAY.safe), poses: poseReport() };
  },
  selfTest: () => selfTest(),
  _internal: { S, APP, E, CAM, LAY, CH, ST, SC, GL, U, P, nextLesson, nextLessonIdx, partAt, partAnchor, projectC, morphUpdate }
};
function poseReport() {
  const p = poseFor(S, LAY.safe), C = CAM.cur || homeParams();
  const box = fitBox(p, C);
  return [{ name: S.exploded ? 'exploded' : S.pose, fitBox: box, safeRect: Object.assign({}, LAY.safe), fill: box ? Math.max(box.w / LAY.safe.w, box.h / LAY.safe.h) : 0 }];
}
/* the projected box of a pose: the pose's w x h rectangle in the plane facing the camera through t */
function fitBox(p, C) {
  C = C || camParams(p, LAY.safe, LAY.W, LAY.H);
  const d = dirOf(C.az, C.el); let rx = d[2], rz = -d[0]; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
  const f = [-d[0], -d[1], -d[2]], ux = 0 * f[2] - rz * f[1], uy = rz * f[0] - rx * f[2], uz = rx * f[1] - 0 * f[0];
  const pts = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) pts.push(projectC(C, [p.t[0] + a * p.w / 2 * rx + b * p.h / 2 * ux, p.t[1] + b * p.h / 2 * uy, p.t[2] + a * p.w / 2 * rz + b * p.h / 2 * uz], LAY.W, LAY.H));
  const xs = pts.map(q => q.x), ys = pts.map(q => q.y);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}
W_.__arch = api;

/* ---------- boot ---------- */
function boot() {
  try { S.reducedMotion = !!SW.rm || !!(W_.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  if (S.reducedMotion) $('#app').classList.add('rm');
  if (SW.theme) applyTheme(SW.theme);
  const prof = store.get('jet-tree-prof'); S.profile = PROF_DEPTH[prof] ? prof : 'new';
  const dep = +store.get('jet-arch-depth'); S.depth = SW.depth ? clamp(+SW.depth, 1, 5) : dep >= 1 && dep <= 5 ? dep : PROF_DEPTH[S.profile];
  if (SW.seed === 'done') PATH.forEach(id => { if (!PROG.learnedRaw.includes(id)) PROG.learnedRaw.push(id); });
  if (DEBUG) $('#app').classList.add('debug');
  $('#cap').innerHTML = '<div class="grab" aria-hidden="true"><i></i></div><div class="capin" id="capin"></div>';
  if (!storageOK) {   /* storage off: everything still works for this visit; say so once, in the top bar, or at the top of the sheet on narrow screens (computeLayout places it) */
    const n = D_.createElement('div'); n.className = 'stoff'; n.setAttribute('role', 'status');
    n.innerHTML = `<span>Your progress can't be saved in this browser, so it lasts until you close this page.</span><button type="button" class="stoffX" aria-label="Dismiss">${ico('close')}</button>`;
    $('#cap').insertBefore(n, $('#capin'));
    $('.stoffX', n).addEventListener('click', () => { $('#cap').classList.add('fitting'); n.remove(); computeLayout(); $('#capin').dataset.k = ''; renderCaption(); $('#cap').classList.remove('fitting'); const f = $('#primary') || $('#capin button'); if (f) f.focus(); });
  }
  computeLayout();
  paintIcons(); buildTicks();
  $('#treeLink').href = treeLink();
  updateProgressUI();
  bindRail(); bindLever(); bindGrab(); bindKeys(); bindClicks();
  renderRailNodes();
  firstState();
  applySwitches(Object.assign({}, SW), false);
  syncLever(); syncButtons(); renderCaption(); ctxPill();
  $('#app').classList.remove('booting');
  APP.loopOn = true; requestAnimationFrame(loop);
  const haveThree = W_.THREE && W_.THREE.WebGLRenderer && !W_.__archCdnFail;
  if (SW.nogl || !haveThree) { if (!haveThree && !SW.nogl) errlog.push('three.js not available'); fallback2D(SW.nogl ? 'nogl' : 'no three'); }
  else init3D().catch(e => { errlog.push('init3D: ' + (e && e.message)); try { console.error(e); } catch (_) {} fallback2D('init error'); });
}
function safeBoot() {
  try { boot(); }
  catch (e) {
    errlog.push('boot: ' + (e && e.message)); try { console.error(e); } catch (_) {}
    try { $('#app').classList.remove('intro', 'booting'); renderCaption(); } catch (_) {}
    try { if (APP.mode === 'boot') fallback2D('boot error'); } catch (_) {}
    try { if (!APP.loopOn) { APP.loopOn = true; requestAnimationFrame(loop); } } catch (_) {}   /* boot may throw after it queued the loop: never queue it twice */
  }
}
if (D_.readyState === 'loading') D_.addEventListener('DOMContentLoaded', safeBoot); else safeBoot();
