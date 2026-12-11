/* ================================================================
   APP: intro sequence, the main loop, boot, fallback, test hooks.
   ================================================================ */
ENG.reset(.6);
/* ---------- intro ---------- */
function introLever(v, fast) {
  const ph = APP.introPhase;
  if ((ph === 'wait' || ph === 'demo') && v >= .9) { ENG.slam(v); APP.slamFast = !!fast; APP.introPhase = 'slam'; APP.slamT = null; capIntro(); }
}
function endIntro() {
  if (APP.introPhase === 'ended') return;
  APP.introPhase = 'ended'; APP.demoLever = false; ENG.p.limiter = true; PROG.introSeen = true; saveProg();
}
function introSurge() {
  APP.introPhase = 'surge'; ENG.p.limiter = false; ENG.reset(.6); ENG.lever = 0; world.lever = 0; setLeverUI(0); APP.surgeArm = now() + 700; APP.surgeSeen = false; capIntro();
}
function demoTick(t) {
  const D = APP.demo; if (!D) return; const u = (t - D.t0) / 1000;
  const v = u < .35 ? u / .35 : u < 1.0 ? 1 : u < 1.8 ? 1 - (u - 1) / .8 : 0;
  ENG.lever = v; world.lever = v; setLeverUI(v);
  if (u >= 1.8) { APP.demo = null; APP.demoLever = false; APP.lastLeverMove = t; }
}
function introTick(t) {
  const ph = APP.introPhase; if (S.stage !== 'intro') return;
  if (ph === 'wait' && APP.introT0 && !APP.hinted && t > APP.introT0) { APP.hinted = 1; const lv = $('#lever'); lv.classList.add('hint'); setTimeout(() => lv.classList.remove('hint'), 2400); }
  /* P1-2: the 8 s idle timer starts when the engine has finished appearing (first frame + 3 s) */
  if (ph === 'wait' && APP.introT0 && !APP.demoDone && t - Math.max(APP.lastLeverMove || 0, APP.introT0) > 8000 && !APP.demoLever) { APP.demoDone = true; APP.demoLever = true; APP.demo = { t0: t }; APP.introPhase = 'demo'; capIntro(); }
  if (APP.demo) demoTick(t);
  if (ph === 'slam' && ENG.t95 != null) { APP.slamT = ENG.t95; APP.introPhase = 'done'; PROG.introSeen = true; saveProg(); capIntro(); }
  if (ph === 'surge') {
    if (APP.surgeArm && t > APP.surgeArm) { APP.surgeArm = 0; ENG.slam(1); setLeverUI(1); world.lever = 1; }
    if (ENG.surging && !APP.surgeSeen) { APP.surgeSeen = true; APP.surgeFx = now(); world.bang = 1; APP.surgeEnd = t + 5000; }
    if (APP.surgeEnd && t > APP.surgeEnd) { APP.surgeEnd = 0; ENG.p.limiter = true; }
  }
}
/* ---------- world defaults each frame (benches override) ---------- */
function baseWorld() {
  const w = world, E0 = ENG;
  w.n1 = E0.n1; w.n2 = E0.n2; w.wf = E0.wf; w.egt = E0.egt; w.p3 = E0.p3; w.thrust = E0.thrust; w.mode = E0.mode; w.lit = E0.lit; w.lever = E0.lever; w.surging = E0.surging;
  const f = w.fuel; f.fmv = clamp(E0.wf / 1.2, .02, 1); f.mdotPump = .5 + 1.1 * clamp(E0.n2, 0, 1.05); f.mdotEngine = E0.wf; f.servo = .05; f.mdotBypass = Math.max(0, f.mdotPump - f.servo - f.mdotEngine); f.pHP = 22 + 40 * clamp(sOf(E0.n2), 0, 1); f.pBoost = 2.5 + 2 * clamp(E0.n2, 0, 1); f.pNozzle = 4.3 + 40 * Math.pow(E0.wf / 1.2, 2);
  Object.assign(w.start, { sav: 0, ign: 0, fuelOn: 1, lit: E0.lit ? 1 : 0, spark: 0, air: 0 });
  w.vg.vsv = vgSim.betaIdeal(E0.n2); w.vg.vbv = vgSim.vbvIdeal(E0.n2) * .8; w.vg.stall = E0.surging ? 1 : 0;
  Object.assign(w.bleed, { frac: S.stage === 'stop' ? .02 : 0, stage: 5, shaftKW: 75, antiIce: 0, packs: 0 });
  Object.assign(w.ice, { thick: 0, on: 0, cloud: 0, shed: 0 }); Object.assign(w.vib, { u: 0, orbit: 0, chips: 0, trim: 0 });
  w.fadec.inControl = 'A'; w.fadec.faults = {}; w.fadec.dead = { A: 0, B: 0 }; w.fadec.link = 1;
  w.est.residual = 0; w.sel = null; w.tests = 0; w.codeLit = 0;
  if (S.stage === 'finish') { ENG.lever = 0; }
}
/* ---------- main loop ---------- */
let lastT = now(), accT = 0, fpsA = [];
function frame() {
  requestAnimationFrame(frame);
  const t = now(); const raw = Math.max(0, (t - lastT) / 1000); let dt = Math.min(.1, raw); lastT = t;
  if (D_.hidden) return;
  try {
    APP.t += dt; tickTweens(t);
    introTick(t);
    /* P1-11: fixed 5 ms steps, up to 40 a frame (0.2 s), then drop the remainder, so seven seconds stay seven seconds */
    accT += Math.min(raw, 1); let n = 0; while (accT >= .005 && n < 40) { ENG.step(.005); accT -= .005; n++; } if (n >= 40) accT = 0;
    baseWorld(); world.t = APP.t;
    const B = APP.bench; if (B) { if (B.tick && B.visible !== false && !(APP.lay !== 'wide' && S.sheet === 'peek')) B.tick(dt); else if (B.tick && B.alwaysTick) B.tick(dt); if (B.world) B.world(world); }
    if (APP.patch) Object.entries(APP.patch).forEach(([k, v]) => { if (v && typeof v === 'object' && world[k] && typeof world[k] === 'object') Object.assign(world[k], v); else world[k] = v; });
    if (APP.annText != null && APP.annUntil && t > APP.annUntil) { APP.annText = null; APP.annUntil = 0; }
    if (APP.surgeFx && APP.surgeFx !== APP.surgeShown) { APP.surgeShown = APP.surgeFx; const fl = $('#flash'); const p = W_.SCN && SCN.ready && S.view === '3d' ? SCN.project('vsv') : null; if (p) { fl.style.setProperty('--fx', (p.x / APP.W * 100).toFixed(1) + '%'); fl.style.setProperty('--fy', (p.y / APP.H * 100).toFixed(1) + '%'); } fl.classList.add('on'); setTimeout(() => fl.classList.remove('on'), S.rm ? 120 : 300); }
    if (APP.fr % 12 === 0) benchMode();
    updateReadouts(); tapeSample(t); if ((APP.fr = (APP.fr || 0) + 1) % 2 === 0) drawTape();
    if (W_.SCN && SCN.ready) SCN.step(dt);
    SCH.update(dt);
    if (APP.fr % 30 === 0 && W_.SCN && SCN.ready) $('#bReset').classList.toggle('show', S.view === '3d' && SCN.offPose());
    if (SW.debug) { fpsA.push(dt); if (fpsA.length > 60) fpsA.shift(); if (APP.fr % 15 === 0) { const fps = 1 / (fpsA.reduce((a, b) => a + b, 0) / fpsA.length); const inf = W_.SCN && SCN.info ? SCN.info() : null; $('#dbg').textContent = `fps ${fmt(fps, 0)}\nstate ${S.stage} ${S.stop != null ? STOPS[S.stop].id : ''} sheet ${S.sheet}\nlayout ${APP.lay} ${APP.W}x${APP.H}\nsafe ${Object.values(APP.safe).map(v => Math.round(v)).join(',')}\n${inf ? `tier ${inf.tier} calls ${inf.calls} tris ${fmt(inf.tris)}` : 'no GL'}\nerrors ${errlog.length}`; } }
  } catch (e) { if (errlog.length < 50) errlog.push('frame: ' + e.message); if (!APP.frameErr) { APP.frameErr = 1; console.error(e); } }
}
/* ---------- fallback ---------- */
function useFallback(why) {
  APP.gl = false; APP.glFail = true; errlog.push('fallback: ' + why);
  app().classList.add('nogl', 'schem'); S.view = 'schematic'; SCH.layout(); if (!APP.introT0) APP.introT0 = now() + 3000;
  if (S.stage === 'intro') capIntro(); else if (S.stage === 'overview') capOverview();
}
function webglOK() { try { const c = D_.createElement('canvas'); return !!(W_.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
async function start3D() {
  if (SW.nogl) return useFallback('nogl switch');
  const t0 = now();
  while (!W_.THREE && !W_.__jetCdnFail && now() - t0 < 6000) await new Promise(r => setTimeout(r, 50));
  if (!W_.THREE) return useFallback(W_.__jetCdnFail ? 'cdn failed' : 'three missing after 6 s');
  /* the extras load after three; wait briefly for them */
  const t1 = now(); while (!(W_.THREE.OrbitControls && W_.THREE.UnrealBloomPass) && !W_.__jetCdnFail && now() - t1 < 3000) await new Promise(r => setTimeout(r, 30));
  if (!webglOK()) return useFallback('no webgl');
  try { await SCN.init(); APP.introT0 = now() + 3000; if (S.view === 'schematic') setView('schematic'); }
  catch (e) { console.error(e); errlog.push('3d init: ' + e.message); const cv = $('#gl'); if (cv) cv.remove(); SCN.ready = false; useFallback('init error'); }
}
/* ---------- boot ---------- */
function boot() {
  applyTheme(); if (S.rm) app().classList.add('rm');
  if (SW.debug) app().classList.add('debug');
  buildRail(); bindLever(); bindSearch(); bindKeys(); bindSheet(); bindLinks(); bindBenchMode();
  $('#bDepth').addEventListener('click', depthPop); $('#bProg').addEventListener('click', progPop); $('#bSearch').addEventListener('click', openSearch);
  $('#bView').addEventListener('click', () => setView(S.view === '3d' ? 'schematic' : '3d'));
  $('#bReset').addEventListener('click', () => { if (W_.SCN && SCN.ready) SCN.resetView(); });
  $('#bPlay').addEventListener('click', () => { S.rm = !S.rm; app().classList.toggle('rm', S.rm); const b = $('#bPlay'); b.setAttribute('aria-pressed', String(!S.rm)); b.setAttribute('aria-label', S.rm ? 'Play motion' : 'Pause motion'); $('use', b).setAttribute('href', S.rm ? '#i-play' : '#i-pause'); app().classList.add('rmctl'); });
  updateDepthPill(); updateProgress();
  [app(), $('#sheet'), $('#stage')].forEach(el => el && el.addEventListener('scroll', () => { if (el.scrollTop || el.scrollLeft) { el.scrollTop = 0; el.scrollLeft = 0; } }));
  let rz = 0; W_.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { layout(); drawLeaders(); }); });
  D_.addEventListener('visibilitychange', () => { lastT = now(); });
  W_.addEventListener('hashchange', () => { if (!hashLock) readHash(); });
  if (S.view === 'schematic') app().classList.add('schem');
  layout(); setLeverUI(0);
  APP.introT0 = 0; APP.lastLeverMove = 0;
  const deep = SW.k || /k=|finish|flight/.test(location.hash);
  if (deep) { if (SW.k && !location.hash) { const s = STOPBY[SW.k]; if (s) go(s.i, { part: SW.part || null, open: !!SW.part }); else goOverview("I couldn't find that stop. Here's the whole flight."); } else readHash(); }
  else if (SW.intro === '0' || PROG.introSeen) goOverview();
  else { S.stage = 'intro'; setStageClass(); capIntro(); stagePreset(); }
  if (S.view === 'schematic' || SW.nogl) SCH.layout();
  requestAnimationFrame(frame);
  start3D().then(() => { layout(); drawLeaders(); app().removeAttribute('aria-busy'); app().classList.remove('booting'); });
}

/* ---------- test hooks (spec 9.5) ---------- */
function selfTest() {
  const R = []; const ok = (name, pass, detail) => R.push({ name, pass: !!pass, detail: detail == null ? '' : String(detail) });
  try { const ids = STOPS.map(s => s.id); const want = ['k6', 'k4', 'k8', 'k1', 'k13', 'k2', 'k5', 'k3', 'k9', 'k12', 'k7', 'k11', 'k10'];
    const bad = STOPS.filter(s => !s.hook || !s.surprise || !s.intuition || !s.maths || !s.deeper || !(s.quiz && s.quiz.length >= 3) || s.quiz.some(q => typeof q.a !== 'number' || q.o.some(o => !o[1])));
    ok('Data', ids.join() === want.join() && !bad.length, bad.map(s => s.id).join() || '13 stops, quizzes complete'); } catch (e) { ok('Data', false, e.message); }
  try { const E1 = makeEngine(); const r = E1.run({ acc: 1.38 }); ok('Engine model: slam to 95% N1', Math.abs(r.t95 - 7) < .7, fmt(r.t95, 2) + ' s'); } catch (e) { ok('Engine model', false, e.message); }
  try { const s3 = makeStart(); const r = s3.run({ auto: 1 }); ok('Start: normal auto start', r.idleT != null && !r.aborted && r.peak > 500 && r.peak < 610, 'peak ' + fmt(r.peak, 0) + ' °C, idle at ' + fmt(r.idleT, 1) + ' s'); } catch (e) { ok('Start', false, e.message); }
  try { fuelSim.reset(); const a = fuelSim.calc({ fmv: .72, n2: .7 }), b = fuelSim.calc({ fmv: .72, n2: 1 }); ok('Fuel: regulated flow at 72%', Math.abs(a.mE - 1.19) < .02 && Math.abs(b.mE - 1.19) < .02, fmt(a.mE, 3) + ' / ' + fmt(b.mE, 3) + ' kg/s'); } catch (e) { ok('Fuel', false, e.message); }
  try { const d = tcE(900) - tcE(60); ok('Thermocouple E(900) - E(60)', Math.abs(d - 34.89) < .03, fmt(d, 3) + ' mV'); } catch (e) { ok('Thermocouple', false, e.message); }
  try { const x = []; for (let i = 0; i < 256; i++) x.push(Math.sin(2 * Math.PI * 50 * i / 256)); const im0 = new Array(256).fill(0); fft(x, im0); let mi = 0, mv = 0; for (let i = 1; i < 128; i++) { const m = Math.hypot(x[i], im0[i]); if (m > mv) { mv = m; mi = i; } } const a1 = vibSim.a1(1200, 4600); ok('Vibration: FFT peak and response', mi === 50 && Math.abs(a1 - 3.9) < .2, 'bin ' + mi + ', a1 ' + fmt(a1, 2)); } catch (e) { ok('Vibration', false, e.message); }
  try { const K = kalmanRun({ scen: 'bird', qh: 1e-4 }); const K2 = kalmanRun({ scen: 'bias', qh: 1e-4, speedSensor: false }); const K3 = kalmanRun({ scen: 'bias', qh: 1e-4, speedSensor: true }); ok('Kalman: bird, bias, observability', K.maxErrAfter < .3 && Math.abs(K2.hEnd + 2.8) < .3 && Math.abs(K2.bEnd) < 2 && K3.rank === 3 && K2.rank === 2, `err ${fmt(K.maxErrAfter, 2)}, split ${fmt(K2.hEnd, 2)}/${fmt(K2.bEnd, 1)}, ranks ${K3.rank}/${K2.rank}`); } catch (e) { ok('Kalman', false, e.message); }
  try { const rows = mcdc.rows(3); const set = [[1, 0, 0], [0, 0, 0], [1, 1, 0], [1, 1, 1]].map(r => r.map(Boolean)); const all = mcdc.covered(set, mcdc.cut, 3).every(Boolean); let any3 = false; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) for (let c = b + 1; c < 8; c++) if (mcdc.covered([rows[a], rows[b], rows[c]], mcdc.cut, 3).every(Boolean)) any3 = true; ok('MC/DC checker', all && !any3, 'reference set ' + all + ', any 3-set ' + any3); } catch (e) { ok('MC/DC', false, e.message); }
  try { if (SCN.ready) { const missing = CDEF.map(c => c[0]).filter(id => !SYSM.comps[id] || !SYSM.proxies.some(p => p.userData.comp === id)); let nan = 0; scene.traverse(o => { if (o.geometry && o.geometry.attributes && o.geometry.attributes.position) { const a = o.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 7) if (!isFinite(a[i])) { nan++; break; } } }); ok('Geometry', !missing.length && !nan, missing.length ? 'missing ' + missing.join(',') : nan ? nan + ' meshes with NaN' : CDEF.length + ' components, pickable'); } else ok('Geometry', true, 'no WebGL: schematic only'); } catch (e) { ok('Geometry', false, e.message); }
  try { let small = []; $$('body *').forEach(el => { if (!el.offsetParent && el.tagName !== 'BODY') return; const t = Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim()); if (!t) return; if (el.closest('svg')) return; const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 14) small.push(el.tagName + '.' + el.className); }); ok('Text size', !small.length, small.slice(0, 5).join(' ') || 'all ≥ 14 px'); } catch (e) { ok('Text size', false, e.message); }
  try { let tiny = []; $$('button,a,input,[role=button]').forEach(el => { if (!el.offsetParent || el.classList.contains('glink') || el.classList.contains('gt-term') && el.closest('p,li,td,.l')) return; const r = el.getBoundingClientRect(); if (r.width < 1) return; const c = getComputedStyle(el); if (c.visibility === 'hidden') return; let w = r.width, hh = r.height; const af = getComputedStyle(el, '::after'); if (af.content !== 'none' && af.position === 'absolute') hh = Math.max(hh, parseFloat(af.height) || 0); if (el.type === 'radio' || el.type === 'checkbox') { const l = el.closest('label'); if (l) { const q = l.getBoundingClientRect(); w = q.width; hh = q.height; } } if (el.type === 'range') return; if (w < 43.5 || hh < 43.5) tiny.push((el.id || el.className || el.tagName) + '[' + (el.textContent || '').trim().slice(0, 18) + '] ' + Math.round(w) + 'x' + Math.round(hh)); }); ok('Targets', !tiny.length, tiny.slice(0, 6).join('; ') || 'all ≥ 44 px'); } catch (e) { ok('Targets', false, e.message); }
  ok('Runtime errors', !errlog.length, errlog.slice(0, 4).join(' | ') || 'none');
  return { pass: R.every(r => r.pass), results: R };
}
W_.__k10 = {
  state: () => ({ stage: S.stage, stop: S.stop != null ? STOPS[S.stop].id : null, sheet: S.sheet, part: S.part, depth: S.depth, view: S.view, layout: APP.lay, safe: APP.safe, gl: APP.gl, intro: APP.introPhase, bench: APP.bench ? APP.bench.stop.bench : null, errors: errlog.slice() }),
  go: k => { const i = typeof k === 'number' ? k : (STOPBY[k] || {}).i; if (i != null) go(i); },
  next: () => { if (S.stage === 'stop' && S.stop < 12) go(S.stop + 1); else if (S.stage === 'stop') goFinish(); else go(0); },
  prev: () => { if (S.stage === 'stop' && S.stop > 0) go(S.stop - 1); },
  open: part => { if (S.stage === 'stop') { setSheet(APP.lay === 'wide' ? 'docked' : 'half'); scrollToPart(part, true); } },
  close: () => setSheet('closed'), sheet: d => setSheet(d), depth: n => setDepth(n), view: v => setView(v),
  lever: v => { APP.lastLeverMove = now(); const li = $('#leverIn'); const old = ENG.lever; leverSet(clamp(v, 0, 1), Math.abs(v - old) > .5); },
  search: q => { openSearch(); $('#sq').value = q; $('#sq').dispatchEvent(new Event('input')); return $$('#sres .sr-i').length; },
  overview: () => goOverview(), finish: () => goFinish(), bench: () => { if (S.stage === 'stop') { setSheet(APP.lay === 'wide' ? 'docked' : 'half'); scrollToBench(true); } },
  world, sims, errlog,
  /* test hook: hold world keys at given values (after the bench), e.g. patch({ vg: { vsv: 0 } }); patch(null) clears */
  patch: o => { APP.patch = o || null; },
  report: () => ({ gl: SCN.ready ? SCN.info() : null, comps: SCN.ready ? Object.keys(SYSM.comps).map(id => { const C = SYSM.comps[id]; return [id, C.center ? [C.center.x, C.center.y, C.center.z].map(v => +v.toFixed(2)) : null]; }) : null, cam: SCN.ready ? { az: camS.az, el: camS.el, d: camS.d } : null }),
  selfTest
};
if (D_.readyState === 'loading') D_.addEventListener('DOMContentLoaded', boot); else boot();
