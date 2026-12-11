/* ================================================================
   09 controller: state transitions, render loop, intro, input
   ================================================================ */
const APP = { keysOn: store.get('jet-tree-keys') !== '0', mode: 'boot', condK: S.cond === 'cruise' ? 1 : 0, thS: S.throttle, thV: 0, glow: 1, light: 1, breathX: null, breathVis: false, breath: null, hoverStop: null, hoverPart: null,
  dragging: false, introActive: false, intro: null, playMotion: false, capMore: false, fbNoteShown: false, capTop: null, paused: false, proofDirty: true, frames: [], lastT: 0, uTime: 0, log: [] };
const UI = {};
UI.afterCaption = () => {
  const cb = $('#cap .capbody'); if (cb) cb.classList.toggle('scrolls', cb.scrollHeight > cb.clientHeight + 1);
  if (LAY.cls === 'phone') { if (phoneSheetH() !== LAY.sheetH) refit(); capEnd(); }
  const nr = $('#cap .navrow'); if (nr && nr.scrollWidth > nr.clientWidth + 1) { const k = $('.khint', nr); if (k) k.remove(); }
};
const SC = { scene: null, cam: null, controls: null, canvas: null, ctx: null, lights: {} };
const record = () => APP.log.push(S.stage + (S.stop != null ? ':' + S.stop : '') + (S.layer === 'course' ? '/' + (S.course ? S.course.view : '') : ''));

/* ---------- transitions ---------- */
function stationOf(i) { return i != null && i <= 5 ? STOPS[i].x : null; }
function startBreath(fromStop, toStop) {
  const to = stationOf(toStop);
  if (to == null) { APP.breath = null; APP.breathX = null; APP.breathFree = false; return; }
  let from = stationOf(fromStop);
  if (from == null) from = toStop === 0 ? -5.6 : STOPS[Math.max(0, toStop - 1)].x;
  APP.breathFree = false;
  APP.breath = { from, to, t0: now(), dur: (S.reducedMotion || PROOF) ? 0 : 1100 };
}
function setTour(i) { if (tourMax === 'done') return; if (tourMax == null || i > tourMax) { tourMax = i; store.set('jet-tree-tour', String(i)); } }
function go(i, o) {
  o = o || {};
  if (i == null) return toOverview();
  i = clamp(i | 0, 0, 7);
  if (S.exploded) setExploded(false, { noFollow: true, noFocus: true, dur: 1100 });
  if (APP.noteOpen != null) toggleNote(false, true); hidePinCard();
  if (PC.open != null) togglePCard(false, true);
  if (S.layer === 'course' && LAY.cls !== 'wide' && !o.keepSheet) closeCourse(true);
  const prev = S.stage === 'stop' ? S.stop : null;
  const firstTour = tourMax == null;
  S.stage = 'stop'; S.stop = i; APP.capMore = false;
  setTour(i);
  cancelIdleFx();
  say(`Stop ${i + 1} of 8, ${STOPS[i].name}. ${STOPS[i].title}.`);
  if (firstTour && i === 0 && LAY.cls === 'phone' && !S.reducedMotion && !APP.helloDone) { APP.helloDone = true; setTimeout(() => { const c = $('#cap'); c.classList.remove('hello'); void c.offsetWidth; c.classList.add('hello'); }, 450); }
  startBreath(prev, i);
  refresh({ fly: prev == null ? 1400 : 1100 });
  record();
  if (o.focusNext) setTimeout(() => { const p = $('#primary'); p && p.focus({ preventScroll: true }); }, 60);
}
function toOverview() { if (S.exploded) return setExploded(false); if (S.stage === 'overview' && S.stop == null) { refresh({}); return record(); } S.stage = 'overview'; S.stop = null; APP.breath = null; say('The whole engine.'); refresh({ fly: 1400 }); record(); }
function finish() { S.stage = 'finish'; S.stop = null; tourMax = 'done'; store.set('jet-tree-tour', 'done'); APP.breath = null; APP.finishT0 = now(); say("That's a jet engine: suck, squeeze, burn, blow."); refresh({ fly: 1400 }); record(); if (!S.reducedMotion) setTimeout(updateRail, 720); setTimeout(() => { const p = $('#primary'); p && p.focus({ preventScroll: true }); }, 60); }
/* ---------- the teardown (Part B): k is the one number everything follows ---------- */
const XSTORY = [[0, 0], [700, .18], [950, .18], [2250, .55], [2600, .55], [4200, 1]];
const XDET = [0, .18, .55, 1];
const xInstant = () => S.reducedMotion || PROOF;
function setXk(k) {
  k = clamp(+k || 0, 0, 1);
  if (k === S.xk) return;
  S.xk = k; APP.proofDirty = true;
  if (S.exploded) {
    const n = k >= .18 - 1e-6 ? xHeadChap(k) : 0;
    if (n !== APP.xChap) { const was = APP.xChap; APP.xChap = n; if (n && was != null) { APP.xSentT = now(); if (now() - (APP.xOpenT || 0) > 900) say(XCHAP[n].title + '.'); } }
  } else if (k === 0) endAssemble();
}
/* a timeline is a list of [ms, k] keys, linear in k: each part's own window supplies the easing */
function startXTl(keys, o) {
  o = o || {};
  APP.xtl = { keys, t0: now(), play: !!o.play, auto: o.auto !== false, onEnd: o.onEnd || null };
}
function tickX() {
  const T = APP.xtl; if (!T) return;
  const e = now() - T.t0, K = T.keys;
  if (e >= K[K.length - 1][0]) { APP.xtl = null; setXk(K[K.length - 1][1]); if (T.onEnd) T.onEnd(); return; }
  let j = 0; while (j < K.length - 2 && e >= K[j + 1][0]) j++;
  const a = K[j], b = K[j + 1];
  setXk(lerp(a[1], b[1], clamp((e - a[0]) / Math.max(1, b[0] - a[0]), 0, 1)));
}
function stopXTl() { if (APP.xtl) { APP.xtl = null; APP.proofDirty = true; } }
/* the full story from k0: the part of XSTORY that lies after k0 */
function storyFrom(k0) {
  const K = XSTORY; let t0 = 0;
  for (let j = 0; j < K.length - 1; j++) { const a = K[j], b = K[j + 1]; if (k0 >= a[1] && k0 < b[1]) { t0 = a[0] + (b[0] - a[0]) * (k0 - a[1]) / (b[1] - a[1]); break; } if (k0 >= b[1]) t0 = b[0]; }
  const out = [[0, k0]]; K.forEach(([t, k]) => { if (t > t0) out.push([t - t0, k]); });
  return out.length > 1 ? out : [[0, k0], [1, k0]];
}
/* animate k to a value (ms, or a jump with the canvas dip under reduced motion and in proof) */
function xGoK(k, ms, o) {
  o = o || {};
  stopXTl();
  if (xInstant() || !ms || Math.abs(k - S.xk) < 1e-4) { setXk(k); if (Math.abs(k - S.xk) < 1e-4 && o.dip !== false) dipCanvas(); if (o.onEnd) o.onEnd(); return; }
  startXTl([[0, S.xk], [ms, k]], { auto: o.auto, onEnd: o.onEnd });
}
function xDetent(d) {
  const k = S.xk;
  const t = d > 0 ? XDET.find(v => v > k + .001) : XDET.slice().reverse().find(v => v < k - .001);
  if (t == null) return;
  xGoK(t, 600);
}
function xPlay() {
  if (APP.xtl && APP.xtl.play) { stopXTl(); return updateXBar(); }
  if (xInstant()) { xGoK(1, 0); return; }
  const k0 = S.xk >= .999 ? 0 : S.xk;
  if (k0 === 0 && S.xsel) xDeselect(true);
  startXTl(storyFrom(k0), { play: true });
}
function setExploded(b, o) {
  o = o || {}; b = !!b;
  if (S.exploded === b) return;
  if (b) {
    if (APP.introActive) endIntro(true);
    if (S.stage === 'stop') APP.xFrom = S.stop;
    if (S.stage !== 'overview') { S.stage = 'overview'; S.stop = null; APP.breath = null; }
    if (S.heat) { S.heat = false; app().classList.remove('heat'); }
    toggleNote(false); hidePinCard(); toggleGMenu(false);
    APP.xHome0 = SC.cam && CAM.cur && !CAM.flight ? Object.assign(readCamera(SC.cam, SC.controls ? SC.controls.target : new T3.Vector3(...CAM.cur.t)), { cx: CAM.cur.cx, cy: CAM.cur.cy }) : null;
    if (APP.xHome0 && !camDeviated()) APP.xHome0 = null;
    S.exploded = true; S.xsel = null; APP.xfocus = null; APP.xhover = null; CAM.userMoved = false; CAM.flight = null; APP.xFollow = true; APP.xChap = null; APP.xOpenT = now();
    buildXLabels(); buildXBar(); XL.headKey = null; XL.key = '';
    app().classList.add('teardown');
    computeXSafe(); renderXHead(true);
    const target = o.k != null ? clamp(o.k, 0, 1) : 1;
    if (xInstant() || o.instant) { setXk(target); dipCanvas(); }
    else if (store.get('jet-tree-xpl') !== '1' && target === 1) { store.set('jet-tree-xpl', '1'); startXTl(storyFrom(S.xk), { play: true }); }
    else startXTl([[0, S.xk], [2200 * Math.max(.05, target - S.xk), target]]);
    APP.xChap = S.xk >= .18 ? xHeadChap(S.xk) : 0;
    say('Taken apart. Eleven parts. Use the list of parts or the slider.');
    refresh({});
    if (!o.noFocus) setTimeout(() => { const h = $('#xTitle'); h && h.focus({ preventScroll: true }); }, 80);
  } else {
    stopXTl(); closeXCard();
    S.exploded = false; S.xsel = null; APP.xfocus = null; APP.xhover = null;
    APP.xFollow = !o.noFollow; CAM.userMoved = false; CAM.flight = null;
    app().classList.remove('teardown');
    $('#xbTitle') && ($('#xbTitle').innerHTML = '');
    say('Engine assembled.');
    const k0 = S.xk;
    if (xInstant() || o.instant || k0 === 0) { setXk(0); endAssemble(); if (k0 > 0) dipCanvas(); }
    else startXTl([[0, k0], [(o.dur || 1600) * Math.max(.2, k0), 0]], { auto: false });
    refresh({ noFly: true });
    if (!o.noFocus) setTimeout(() => { const p = $(LAY.cls === 'phone' || app().classList.contains('slim') ? '#ctlBtn' : '#xplBtn'); p && p.offsetParent && p.focus({ preventScroll: true }); }, 60);
  }
}
/* the engine is whole again: hand the camera back to the stage */
function endAssemble() {
  APP.xFollow = false; APP.xHome0 = null; CAM.userMoved = false;
  if (E.built) applyTeardown(0, 'bench');
  if (SC.cam && E.built && !S.exploded && !CAM.flight && S.stage === 'overview') { CAM.home = homeParams(); CAM.cur = CAM.home; setCamera(SC.cam, CAM.cur); syncControls(CAM.home); }
  else if (SC.cam && E.built && !CAM.flight) syncControls(CAM.home || homeParams());
  APP.proofDirty = true;
}
function refitX() {
  if (!S.exploded) return;
  computeXSafe(); APP.xHome0 = null; XL.key = '';
  if (APP.mode === '2d' || !SEC.hidden) setSecView(S, true);
  if (S.xsel && SC.cam && E.built) xFlyToSel(300);
  APP.proofDirty = true;
}
/* selection */
function xSelParams(id) {
  const xs = LAY.x || computeXSafe();
  applyTeardown(S.xk, xs.orient);
  return xSelCam(id, xs.orient, LAY.W, LAY.H, LAY.cls).P;
}
function xFlyToSel(dur) {
  if (!S.xsel || !SC.cam || !E.built) return;
  const to = xSelParams(S.xsel);
  if (xInstant() || !CAM.cur || !dur) { CAM.flight = null; CAM.cur = to; CAM.home = to; setCamera(SC.cam, to); syncControls(to); APP.proofDirty = true; return; }
  const from = Object.assign(readCamera(SC.cam, SC.controls ? SC.controls.target : new T3.Vector3(...CAM.cur.t)), { cx: CAM.cur.cx, cy: CAM.cur.cy });
  CAM.flight = { from, to, t0: now(), dur, x: 1 }; CAM.home = to;
  if (SC.controls) SC.controls.enabled = false;
}
function xSelect(id, o) {
  o = o || {};
  if (!S.exploded || !XP[id]) return;
  const p = XP[id];
  S.xsel = id; APP.xfocus = id; CAM.userMoved = false; XL.key = '';
  openXCard(id);
  const fly = () => { if (S.xsel === id) xFlyToSel(900); };
  if (S.xk < .74) xGoK(1, 600, { onEnd: fly, dip: false, auto: false }); else { stopXTl(); fly(); }
  say(`${p.name}. ${p.role}. Part ${p.i + 1} of 11. ${p.shaft === 'fixed' ? 'Stays still.' : p.shaft === 'both' ? 'Both shafts.' : 'Turns with the ' + SHAFTCHIP[p.shaft][1].toLowerCase() + '.'}`);
  $$('#xlabs .xlab').forEach(b => b.setAttribute('tabindex', b.getAttribute('data-xp') === id ? '0' : '-1'));
  if (!o.noFocus) setTimeout(() => { const h = $('#xcName'); h && h.focus({ preventScroll: true }); }, 60);
  APP.proofDirty = true;
}
function xDeselect(silent) {
  if (!S.xsel) return;
  const id = S.xsel; S.xsel = null; XL.key = '';
  closeXCard();
  /* fly back to the k pose, then follow k again */
  if (SC.cam && E.built) {
    const xs = LAY.x || computeXSafe();
    const to = xCamParams(S.reducedMotion ? xSnapK(S.xk) : S.xk, xs.orient, xs, APP.xHome0 || homeParams(), LAY.W, LAY.H);
    if (xInstant()) { CAM.flight = null; CAM.cur = to; setCamera(SC.cam, to); syncControls(to); }
    else { const from = Object.assign(readCamera(SC.cam, SC.controls ? SC.controls.target : new T3.Vector3(...CAM.cur.t)), { cx: CAM.cur.cx, cy: CAM.cur.cy }); CAM.flight = { from, to, t0: now(), dur: 700, x: 1 }; if (SC.controls) SC.controls.enabled = false; }
  }
  CAM.userMoved = false; APP.proofDirty = true;
  if (!silent) setTimeout(() => { const b = $(`#xlabs .xlab[data-xp="${id}"]`); b && b.focus({ preventScroll: true }); }, 60);
}
function xStep(d, keepFocus) {
  if (!S.exploded) return;
  const i = S.xsel ? XP[S.xsel].i + d : (d > 0 ? 0 : XPARTS.length - 1);
  if (i < 0 || i >= XPARTS.length) return;
  xSelect(XPARTS[i].id, { noFocus: !!keepFocus });
}
const xSnapK = k => k < .09 ? 0 : k < .775 ? .55 : 1;
function openXCard(id) {
  const c = $('#xcard'); if (!c) return;
  c.innerHTML = xCardHTML(id); c.classList.add('open'); c.scrollTop = 0;
  app().classList.add('xsel');
}
function closeXCard() { const c = $('#xcard'); if (!c) return; c.classList.remove('open'); c.innerHTML = ''; app().classList.remove('xsel'); }
function setXSpool(b) { S.xspool = !!b; store.set('jet-tree-xspool', S.xspool ? '1' : '0'); APP.proofDirty = true; updateXBar(); }
function setXHover(id) { if (APP.xhover === id) return; APP.xhover = id; APP.proofDirty = true; XL.key = ''; }

/* ---------- engineering detail (A4) ---------- */
function syncDetail() {
  const on = S.detail && !S.heat;
  (E.detail || []).forEach(m => { m.visible = on; });
  if (E.built) { setVSV(APP.thS, S.detail); setVBV(S.detail ? APP.thS : 1); }
  ['#detBtn', '#det2'].forEach(s => { const b = $(s); if (b) b.setAttribute('aria-pressed', S.detail ? 'true' : 'false'); });
  renderPins(); APP.proofDirty = true;
}
function setDetail(b) {
  b = !!b; if (S.detail === b) return;
  S.detail = b; store.set('jet-tree-detail', b ? '1' : '0');
  syncDetail(); dipCanvas();
  say(b ? 'Engineering detail on. Extra parts and numbered pins added.' : 'Engineering detail off.');
  if (b && store.get('jet-tree-dtoast') !== '1') { store.set('jet-tree-dtoast', '1'); toast(S.tier === 'low' || !(TIERS[S.tier] || {}).details ? 'Detail on. This device shows the labels; the extra 3D parts need a faster one.' : (S.stage === 'stop' ? 'Detail on. Tap a numbered pin to see what it marks.' : 'Detail on. Go to any stop to see the extra parts labelled.')); }
}
function toast(t, ms) { const e = $('#toast'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(APP.toastT); APP.toastT = setTimeout(() => e.classList.remove('on'), ms || 4000); }
function showPin(id) {
  const p = pinById(id); if (!p) return;
  toggleNote(false, true);
  if (!S.detail) setDetail(true);
  if (S.stage !== 'stop' || S.stop !== p.stop) go(p.stop);
  renderPins();
  setTimeout(() => { const b = $(`#pins .dpin[data-pin="${id}"]`); if (!b) return; b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); setTimeout(() => b.classList.remove('pulse'), 1100); b.focus({ preventScroll: true }); showPinCard(b); }, S.stage === 'stop' && S.stop === p.stop ? 40 : 1200);
}

/* ---------- "Real vs simplified" (A6) ---------- */
function toggleNote(on, noFocus) {
  const i = S.stage === 'stop' ? S.stop : null;
  on = on == null ? (i != null && APP.noteOpen !== i) : (on && i != null);
  const was = APP.noteOpen != null;
  if (on && PC.open != null) togglePCard(false, true);
  APP.noteOpen = on ? i : null;
  const btn = $('#cap .rvs'); if (btn) btn.setAttribute('aria-expanded', on ? 'true' : 'false');
  const n = $('#rnote');
  if (LAY.cls === 'phone') {
    n && n.classList.remove('open');
    const d = $('#rnoteIn'); if (!d) return;
    d.hidden = !on; d.innerHTML = on ? noteHTML(i) : '';
    if (on) setTimeout(() => { const sc = $('#cap .capscroll'); if (sc) { const top = sc.scrollTop + d.getBoundingClientRect().top - sc.getBoundingClientRect().top - 8; try { sc.scrollTo({ top, behavior: S.reducedMotion ? 'auto' : 'smooth' }); } catch (e) { sc.scrollTop = top; } } capEnd(); }, 30);
    return;
  }
  if (!n) return;
  if (!on) { const had = n.contains(D_.activeElement); n.classList.remove('open'); n.innerHTML = ''; if (was && had && !noFocus && btn) btn.focus({ preventScroll: true }); return; }
  n.innerHTML = noteHTML(i); n.setAttribute('tabindex', '-1'); n.classList.add('open'); positionNote();
  if (!noFocus) setTimeout(() => n.focus({ preventScroll: true }), 30);
}
function positionNote() {
  const n = $('#rnote'), b = $('#cap .rvs'); if (!n || !n.classList.contains('open')) return;
  if (!b || !b.offsetParent) return toggleNote(false, true);
  const r = b.getBoundingClientRect(), w = Math.min(360, LAY.W - 24);
  n.style.width = w + 'px';
  const x = clamp(r.right - w, 12, LAY.W - w - 12);
  const below = LAY.H - r.bottom - 18, above = r.top - 64;
  n.style.left = x + 'px';
  if (below >= 320 || below >= above) { n.style.top = (r.bottom + 6) + 'px'; n.style.bottom = ''; n.style.maxHeight = Math.max(160, below) + 'px'; }
  else { n.style.top = ''; n.style.bottom = (LAY.H - r.top + 6) + 'px'; n.style.maxHeight = Math.max(160, above) + 'px'; }
}
function setHeat(b) { if (b && S.exploded) { say('Heat view needs a running engine.'); return; } S.heat = !!b; app().classList.toggle('heat', S.heat); syncDetail(); refresh({}); }
function setThrottle(v) { S.throttle = clamp(v, 0, 1); syncLever(); APP.proofDirty = true; APP.curveHi = now(); }
/* write the shader uniforms from the solved point; knots only when one moves by more than 1 °C */
function physFrame() {
  const pt = PH.at(APP.thS), v = pt.view, q = pt.perf;
  const kn = U.kn.value, by = U.by.value; let moved = false;
  v.coreKnots.forEach((T, i) => { if (Math.abs(kn[i] - T) > 1) moved = true; }); v.bypassKnots.forEach((T, i) => { if (Math.abs(by[i] - T) > 1) moved = true; });
  if (moved) { v.coreKnots.forEach((T, i) => kn[i] = T); v.bypassKnots.forEach((T, i) => by[i] = T); APP.knVer = (APP.knVer || 0) + 1; }
  U.flameT.value = tOfT(v.stops[3].T);
  const fx = E.fx || {};
  [[fx.plumeCore, q.V9, q.coreChoked], [fx.plumeBy, q.V19, q.bypChoked]].forEach(([m, V, ch]) => { if (!m || !m.material || !m.material.uniforms) return; const u = m.material.uniforms; u.uX.value.y = m.userData.x0 + m.userData.L * clamp(V / 430, .15, 1.2); u.uChoke.value = ch ? 1 : 0; });
  if (APP.cueOn != null) cruiseCue();
}
/* the flight-condition switch (physics.md D7): Runway or 35,000 ft, with the lever */
function setCond(c, o) {
  o = o || {};
  c = c === 'cruise' ? 'cruise' : 'takeoff';
  if (c === 'cruise') PH.warm();
  const was = S.cond;
  S.cond = c; store.set('jet-tree-cond', c);
  if (S.reducedMotion || PROOF || o.instant) APP.condK = c === 'cruise' ? 1 : 0;
  if (was !== c && !o.keepLever) { stopSweep(false); setThrottle(c === 'cruise' ? .6 : 1); }
  syncCond(); APP.proofDirty = true;
  if (was !== c && !o.silent) {
    const p = PH.atCond(c, c === 'cruise' ? .6 : 1), out = p.view.outsideC;
    const t = c === 'cruise' ? `35,000 ft, Mach 0.8. Outside it is ${fmtInt(out)} °C and the air is a quarter as dense.` : `Back on the runway. ${fmtInt(out)} °C, standing still.`;
    toast(t, 4200); say(t);
  }
  if (UI.physCond) UI.physCond();
}
function syncCond() {
  const cr = S.cond === 'cruise';
  $$('[data-cond]').forEach(b => b.setAttribute('aria-pressed', b.getAttribute('data-cond') === S.cond ? 'true' : 'false'));
  const cb = $('#condBtn'); if (cb) { cb.querySelector('span').textContent = cr ? '35,000 ft' : 'Runway'; cb.setAttribute('aria-label', cr ? 'Flight condition: cruising at 35,000 feet, Mach 0.8. Switch to the runway' : 'Flight condition: on the runway, standing still. Switch to 35,000 feet'); cb.setAttribute('aria-pressed', cr ? 'true' : 'false'); }
  app().classList.toggle('cruise', cr);
  cruiseCue();
}
/* stage cue at altitude: the backdrop cools by 8% (no new objects) */
function cruiseCue() {
  const k = APP.condK == null ? (S.cond === 'cruise' ? 1 : 0) : APP.condK; APP.cueOn = k;
  const bd = E.fx && E.fx.backdrop; if (!bd) return;
  const u = bd.material.uniforms; if (!u.uG0) { u.uG0 = u.uG.value.clone(); u.uS0 = u.uS.value.clone(); }
  const cool = new T3.Color('#1f2a3a');
  u.uG.value.copy(u.uG0).lerp(cool, .45 * k); u.uS.value.copy(u.uS0).lerp(new T3.Color('#0a0f17'), .5 * k);
}
function say(t) { const e = $('#say'); if (!e) return; e.textContent = ''; setTimeout(() => { e.textContent = t; }, 30); }
function sayThrottle() {
  const v = Math.round(S.throttle * 100), n = detentName(v);
  if (S.stage === 'stop' && S.stop <= 5) { const r = readouts(S.stop, S.throttle); say(`Thrust: ${n}. Air temperature about ${fmtInt(r[0].v)} degrees, pressure ${r[1].v} times.`); }
  else say(`Thrust: ${n}, ${v} percent.`);
}
/* lever sweeps: try-it pills, the first-visit demo (keys are [ms, throttle]) */
function startSweep(keys, o) {
  o = o || {};
  APP.sweep = { keys, t0: now(), demo: !!o.demo, th0: S.throttle };
  $('#lever').classList.add('sweeping');
}
function stopSweep(restore) {
  const W = APP.sweep; if (!W) return;
  APP.sweep = null; $('#lever').classList.remove('sweeping');
  if (restore) setThrottle(W.th0);
}
function tickSweep() {
  const W = APP.sweep; if (!W) return;
  const e = now() - W.t0, K = W.keys;
  if (e >= K[K.length - 1][0]) { setThrottle(K[K.length - 1][1]); stopSweep(false); if (W.demo) afterDemo(); return; }
  let j = 0; while (j < K.length - 2 && e >= K[j + 1][0]) j++;
  const a = K[j], b = K[j + 1];
  const v = S.reducedMotion ? a[1] : lerp(a[1], b[1], easeIO(clamp((e - a[0]) / Math.max(1, b[0] - a[0]), 0, 1)));
  if (Math.abs(v - S.throttle) > .001) setThrottle(v);
}
function sweepFor(kind) {
  const th0 = S.throttle, back = th0 < .1 ? 1 : th0;
  if (kind === 'takeoff') return [[0, th0], [600, 0], [1500, 1]];
  return [[0, th0], [900, 0], [2100, 0], [3000, back]];
}
/* camera "look" for the try-it pills */
function camLook(az, el) {
  if (!SC.cam || !CAM.home) return;
  const from = Object.assign(readCamera(SC.cam, SC.controls ? SC.controls.target : new T3.Vector3(...CAM.cur.t)), { cx: CAM.cur.cx, cy: CAM.cur.cy });
  const to = Object.assign({}, CAM.home, { az, el });
  if (S.reducedMotion || PROOF) { CAM.flight = null; CAM.cur = to; setCamera(SC.cam, to); syncControls(to); APP.proofDirty = true; if (S.reducedMotion && !PROOF) dipCanvas(); return; }
  CAM.flight = { from, to, t0: now(), dur: 900, look: true }; if (SC.controls) SC.controls.enabled = false; CAM.drift.on = false;
}
function doTry() {
  const s = STOPS[S.stop], a = s && s.tryAct; if (!a) return;
  if (a.kind === 'heat') { setHeat(!S.heat); return; }
  if (a.kind === 'look') return camLook(a.az, a.el);
  if (a.kind === 'sweep') return startSweep(sweepFor(a.sweep));
}
/* first visit: the lever moves by itself once, then the rail nodes wave (items 8, 12) */
function cancelIdleFx() {
  if (APP.sweep && APP.sweep.demo) stopSweep(true);
  APP.fxCancelled = true; clearTimeout(APP.demoT); clearTimeout(APP.waveT); (APP.waveTs || []).forEach(clearTimeout); APP.waveTs = [];
  $$('#rail .rn.wv').forEach(b => b.classList.remove('wv'));
  if (APP.waveHover) { APP.waveHover = false; APP.hoverPart = null; APP.proofDirty = true; }
}
function scheduleDemo() {
  if (S.reducedMotion || tourMax != null || store.get('jet-tree-demo') === '1' || APP.demoDone) return;
  APP.demoDone = true; APP.fxCancelled = false;
  APP.demoT = setTimeout(() => { if (APP.fxCancelled || S.stage !== 'overview') return; store.set('jet-tree-demo', '1'); const th = S.throttle; startSweep([[0, th], [700, .6], [1200, .6], [1900, th]], { demo: true }); }, 850);
}
function afterDemo() { if (!APP.fxCancelled) runWave(); }
function scheduleWave(ms) { clearTimeout(APP.waveT); APP.waveT = setTimeout(() => { if (!APP.fxCancelled && S.stage === 'overview') runWave(); }, ms); }
function runWave() {
  if (APP.waveDone || S.reducedMotion || S.stage !== 'overview') return;
  APP.waveDone = true; APP.waveTs = [];
  const order = [0, 1, 2, 3, 4, 5, null, 6, 7]; let t = 0;
  order.forEach(i => {
    if (i == null) { t += 200; return; }
    const b = $$('#rail .rn')[i];
    APP.waveTs.push(setTimeout(() => { if (APP.fxCancelled) return; b && b.classList.add('wv'); APP.waveHover = true; APP.hoverPart = PARTS[i]; APP.proofDirty = true; }, t));
    APP.waveTs.push(setTimeout(() => { b && b.classList.remove('wv'); if (i === 7 || APP.fxCancelled) { APP.waveHover = false; APP.hoverPart = null; APP.proofDirty = true; } }, t + 220));
    t += 110;
  });
}
function dipCanvas() { const c = SC.canvas; if (!c || PROOF) return; c.classList.add('dip'); setTimeout(() => c.classList.remove('dip'), 200); }
function refresh(o) {
  o = o || {};
  const a = app();
  a.classList.toggle('exploded', S.exploded); a.classList.toggle('teardown', S.exploded); a.classList.toggle('course-open', S.layer === 'course'); topClasses();
  syncTeardownChrome();
  if (APP.noteOpen != null && (S.stage !== 'stop' || S.stop !== APP.noteOpen)) toggleNote(false, true);
  if (PC.open != null && (S.stage !== 'stop' || S.stop !== PC.open)) togglePCard(false, true);
  renderCaption();
  if (BN.open) { if (BN.tab === 'cycle' || LAY.cls === 'phone') BN.key = ''; const bc = $('#bcap'); if (bc) bc.textContent = S.stage === 'stop' ? `${S.stop + 1} of 8 · ${STOPS[S.stop].name}` : 'The whole engine'; } updateRail(); syncLever();
  computeSafe(); if (S.exploded) computeXSafe();
  if (APP.mode === '2d' || !SEC.hidden) setSecView(viewState(), false);
  if (SC.cam && E.built && !o.noFly && !S.exploded) flyToState(o.fly || 1100);
  renderPins();
  APP.proofDirty = true;
  const cv = SC.canvas; if (cv) cv.setAttribute('aria-label', S.exploded ? '3D turbofan engine taken apart into eleven labelled parts. Use the list of parts that follows.' : S.stage === 'stop' ? `3D cutaway of a turbofan engine, showing the ${STOPS[S.stop].name.toLowerCase()}. Use the stop list below to move through the engine.` : '3D cutaway of a turbofan engine. Use the stop list below to move through it.');
}
/* top-bar pills in the teardown: "Exploded view" reads "Assemble", heat is disabled */
function syncTeardownChrome() {
  const ex = S.exploded;
  ['#xplBtn', '#xpl2'].forEach(sel => { const b = $(sel); if (!b) return; const sp = b.querySelector('span'); const t = ex ? 'Assemble' : 'Exploded view'; if (sp && sp.textContent !== t) sp.textContent = t; b.setAttribute('aria-pressed', ex ? 'true' : 'false'); });
  ['#physBtn', '#physTop', '#phys2'].forEach(sel => { const b = $(sel); if (!b) return; if (ex) { b.setAttribute('aria-disabled', 'true'); b.setAttribute('data-tip', 'Physics needs a running engine'); } else { b.removeAttribute('aria-disabled'); b.setAttribute('data-tip', sel === '#physBtn' ? 'The Physics bench: the cycle, thrust, energy and blades, live' : 'Physics'); } });
  if (ex && BN.open) setPhys(null, { noFocus: true });
  ['#heatBtn', '#heat2'].forEach(sel => { const b = $(sel); if (!b) return; if (ex) { b.setAttribute('aria-disabled', 'true'); b.setAttribute('data-tip', 'Heat view needs a running engine'); } else { b.removeAttribute('aria-disabled'); if (sel === '#heatBtn') b.removeAttribute('data-tip'); else b.removeAttribute('data-tip'); } });
  ['#detBtn', '#det2'].forEach(sel => { const b = $(sel); if (b) b.setAttribute('aria-pressed', S.detail ? 'true' : 'false'); });
}
const viewState = () => APP.introActive && APP.intro && APP.intro.phase0 ? Object.assign({}, S, { stage: 'intro0' }) : S;

/* ---------- camera ---------- */
function homeParams() { return camParams(poseFor(S, LAY.safe), LAY.safe, LAY.W, LAY.H); }
function flyToState(dur) {
  if (APP.introActive) return;
  const to = homeParams(); CAM.home = to;
  const tgt = SC.controls ? SC.controls.target : new T3.Vector3(...(CAM.cur ? CAM.cur.t : to.t));
  const from = CAM.cur ? Object.assign(readCamera(SC.cam, tgt), { cx: CAM.cur.cx, cy: CAM.cur.cy }) : to;
  if (S.reducedMotion || PROOF || !CAM.cur || dur === 0) { if (S.reducedMotion && CAM.cur && !PROOF) dipCanvas(); CAM.flight = null; CAM.cur = to; setCamera(SC.cam, to); syncControls(to); if (S.stage === 'stop') APP.pulse = { i: S.stop, t0: now() }; return; }
  CAM.flight = { from, to, t0: now(), dur };
  if (SC.controls) SC.controls.enabled = false;
  CAM.drift.on = false;
}
function syncControls(P) {
  const c = SC.controls; if (!c) return;
  c.target.set(P.t[0], P.t[1], P.t[2]); c.minDistance = P.dist * .5; c.maxDistance = P.dist * 1.6; c.enabled = true; c.update();
}
function refit() {
  computeSafe();
  if (S.exploded) return refitX();
  if (APP.mode === '2d' || !SEC.hidden) setSecView(viewState(), true);
  if (!SC.cam || !E.built || APP.introActive) return;
  const to = homeParams();
  const dev = camDeviated();
  CAM.home = to;
  if (!dev && !CAM.flight) { CAM.flight = { from: Object.assign({}, CAM.cur), to, t0: now(), dur: S.reducedMotion ? 0 : 400 }; if (SC.controls) SC.controls.enabled = false; }
  else if (CAM.flight) CAM.flight.to = to;
  else { CAM.cur.cx = to.cx; CAM.cur.cy = to.cy; applyOffset(SC.cam, to.cx, to.cy); }
  APP.proofDirty = true;
}
function camDeviated() {
  if (!CAM.home || !SC.cam || CAM.flight) return false;
  const c = readCamera(SC.cam, SC.controls ? SC.controls.target : new T3.Vector3(...CAM.home.t));
  let daz = Math.abs(c.az - CAM.home.az) % 360; if (daz > 180) daz = 360 - daz;
  return daz > 5 || Math.abs(c.el - CAM.home.el) > 5 || Math.abs(c.dist / CAM.home.dist - 1) > .1;
}
function resetView() { if (!SC.cam) return; if (S.exploded) { const xs = LAY.x || computeXSafe(); const to = S.xsel ? xSelParams(S.xsel) : xCamParams(S.reducedMotion ? xSnapK(S.xk) : S.xk, xs.orient, xs, APP.xHome0 || homeParams(), LAY.W, LAY.H); CAM.flight = { from: Object.assign(readCamera(SC.cam, SC.controls.target), { cx: CAM.cur.cx, cy: CAM.cur.cy }), to, t0: now(), dur: S.reducedMotion ? 0 : 900, reset: 1 }; SC.controls.enabled = false; return; } CAM.flight = { from: Object.assign(readCamera(SC.cam, SC.controls.target), { cx: CAM.cur.cx, cy: CAM.cur.cy }), to: homeParams(), t0: now(), dur: S.reducedMotion ? 0 : 900 }; SC.controls.enabled = false; }

/* ---------- intro (§2.6) ---------- */
const INTRO_LINES = ['Every second, this engine swallows over a tonne of air.', "Let's follow one breath of it, all the way through."];
function startIntro() {
  APP.introActive = true; S.stage = 'intro'; app().classList.add('intro');
  APP.intro = { t0: now(), line: -1, phase0: true };
  APP.light = 0; U.reveal.value = 0;
  S.throttle = .15; APP.thS = .15; syncLever();
  setSecView(viewState(), true);
}
function introTick(t) {
  const I = APP.intro; if (!I) return;
  const s = (t - I.t0) / 1000;
  const line = s >= .4 && s < 2.4 ? 0 : s >= 2.6 && s < 4.6 ? 1 : -1;
  if (line !== I.line) { const el = $('#introLine'); if (line >= 0) { el.textContent = INTRO_LINES[line]; el.classList.add('on'); } else el.classList.remove('on'); I.line = line; }
  if (s >= 1.6 && I.phase0) { I.phase0 = false; if (APP.mode === '2d' || !SEC.hidden) { SEC.anim = { from: SEC.vb, to: vbFor(sec2DBox(S.stage === 'intro' ? Object.assign({}, S, { stage: 'overview' }) : S)), t0: now(), dur: 2800 }; } }
  U.reveal.value = clamp((s - 3.4) / 1.2, 0, 1);
  APP.light = clamp((s - 3.8) / .8, 0, 1);
  if (s >= 3.8 && S.throttle < 1) setThrottle(1);
  if (SC.cam && E.built) {
    const A = camParams(Object.assign({}, POSE.intro, { az: 80 - 6 * clamp((s - .4) / 2, 0, 1) }), LAY.safe, LAY.W, LAY.H);
    const B = camParams(poseFor({ stage: 'overview', exploded: false }, LAY.safe), LAY.safe, LAY.W, LAY.H);
    CAM.cur = interpCam(A, B, easeIO(clamp((s - 1.6) / 2.8, 0, 1))); setCamera(SC.cam, CAM.cur);
  }
  if (s >= 4.4 && app().classList.contains('intro')) { app().classList.remove('intro'); S.stage = 'overview'; renderCaption(true); updateRail(); }
  if (s >= 5.2) endIntro(false);
}
function endIntro(skipped) {
  if (!APP.introActive) return;
  APP.introActive = false; APP.intro = null; S.stage = S.stage === 'intro' ? 'overview' : S.stage;
  $('#introLine').classList.remove('on');
  app().classList.remove('intro');
  APP.light = 1; U.reveal.value = 1; setThrottle(1);
  store.set('jet-tree-intro', '1');
  renderCaption(true); updateRail(); computeSafe();
  setSecView(S, !!skipped);
  if (SC.cam && E.built) { CAM.home = homeParams(); if (skipped || !CAM.cur) { CAM.cur = CAM.home; setCamera(SC.cam, CAM.cur); } else { CAM.flight = { from: CAM.cur, to: CAM.home, t0: now(), dur: 300 }; } syncControls(CAM.home); if (CAM.flight) SC.controls && (SC.controls.enabled = false); }
  CAM.lastInput = now();
  APP.proofDirty = true;
  record();
  setTimeout(() => { if (APP.kbd && S.layer === 'stage' && D_.activeElement === D_.body) { const p = $('#primary'); p && p.focus({ preventScroll: true }); } }, 80);
  if (!skipped) scheduleDemo();
}

/* ---------- course sheet ---------- */
function applyModHome(k) {
  const h = MODHOME[k];
  if (h.exploded !== undefined || S.exploded) setExploded(!!h.exploded, { noFocus: true });
  if (!!h.heat !== S.heat) setHeat(!!h.heat);
  if (h.stop != null) go(h.stop, { keepSheet: LAY.cls === 'wide' }); else if (!S.exploded) toOverview();
}
UI.openCourse = function (view, dir) {
  if (BN.open) setPhys(null, { noFocus: true });
  view = view || S.course || COURSE.remember || { view: 'home' };
  const wasOpen = S.layer === 'course';
  if (!wasOpen) COURSE.opener = D_.activeElement;
  S.layer = 'course'; S.course = view; COURSE.remember = view;
  const sh = $('#sheet');
  sh.classList.add('open');
  if (LAY.cls === 'wide') { sh.setAttribute('role', 'complementary'); sh.removeAttribute('aria-modal'); }
  else { sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); }
  renderSheet(dir || (wasOpen ? 'fwd' : 'none'));
  $('#nudge').classList.remove('on');
  app().classList.add('course-open'); topClasses(); cancelIdleFx();
  if (LAY.cls !== 'wide') { clearTimeout(APP.pauseT); APP.pauseT = setTimeout(() => { if (S.layer === 'course') APP.paused = true; }, 440); }
  else {
    if (!wasOpen) refit();
    if (view.view === 'module' && !COURSE.autoShown[view.k]) { COURSE.autoShown[view.k] = true; applyModHome(view.k); }
  }
  setTimeout(() => { const h = $('#shTitle'); h && h.focus({ preventScroll: true }); }, wasOpen ? 30 : 60);
  record();
};
function closeCourse(silent) {
  if (S.layer !== 'course') return;
  S.layer = 'stage'; APP.paused = false; clearTimeout(APP.pauseT);
  $('#sheet').classList.remove('open'); app().classList.remove('course-open'); topClasses();
  $('#nudge').classList.remove('on');
  refit(); renderCaption(true);
  if (!silent) { const o = COURSE.opener; setTimeout(() => (o && o.isConnected && o.focus ? o : $('#courseBtn')).focus({ preventScroll: true }), 40); }
  record();
}
function sheetBack() {
  const v = S.course || { view: 'home' };
  if (v.view === 'concept') UI.openCourse({ view: 'module', k: BY[v.id].m }, 'back');
  else if (v.view === 'module') UI.openCourse({ view: 'home' }, 'back');
  else closeCourse();
}
function seeInEngine(k) {
  if (LAY.cls !== 'wide') closeCourse(true);
  COURSE.autoShown[k] = true;
  applyModHome(k);
  if (LAY.cls === 'wide' && S.course && S.course.view === 'module') renderSheet('none', $('#shb').scrollTop);
}
function setLearned(id, on) {
  if (!BY[id]) return;
  on ? learned.add(id) : learned.delete(id);
  const n0 = learned.size - (on ? 1 : -1);
  saveLearned(); updateProgressUI(on ? n0 : null);
  if (on && LAY.cls === 'wide' && !S.reducedMotion) APP.blipT = now();
  if (S.layer === 'course') renderSheet('none', $('#shb').scrollTop);
  if (S.stage === 'overview') renderCaption(true);
  if (on) afterLearn(id);
}

/* ---------- actions (event delegation) ---------- */
function act(a, el, ev) {
  const id = el.getAttribute('data-id'), k = el.getAttribute('data-k');
  if (BENCH_ACTS.includes(a)) return benchAct(a, el);
  switch (a) {
    case 'start': return go(0, { focusNext: true });
    case 'carry': return go(typeof tourMax === 'number' ? tourMax : 0, { focusNext: true });
    case 'next': return go(S.stop + 1, { focusNext: true });
    case 'prev': return go(S.stop - 1);
    case 'finish': return finish();
    case 'overview': return toOverview();
    case 'course': return UI.openCourse({ view: 'home' });
    case 'openNext': return UI.openCourse({ view: 'concept', id });
    case 'startCourse': { const n = nextUp(1)[0]; return UI.openCourse(n ? { view: 'concept', id: n.id } : { view: 'home' }); }
    case 'mod': toggleGMenu(false); return UI.openCourse({ view: 'module', k }, S.layer === 'course' ? (S.course && S.course.view === 'concept' ? 'back' : 'fwd') : 'none');
    case 'concept': return UI.openCourse({ view: 'concept', id }, S.course && S.course.view === 'concept' ? 'swap' : 'fwd');
    case 'crumbHome': return UI.openCourse({ view: 'home' }, 'back');
    case 'sheetBack': return sheetBack();
    case 'prof': S.profile = el.getAttribute('data-p'); store.set('jet-tree-prof', S.profile); renderSheet('none', $('#shb').scrollTop); if (S.stage === 'overview') renderCaption(true); return;
    case 'toggle': return setLearned(id, !learned.has(id));
    case 'learn': return setLearned(id, true);
    case 'undo': return setLearned(id, false);
    case 'expand': { COURSE.expanded[k] = true; renderSheet('none', $('#shb').scrollTop); const ceil = PROFS[S.profile][3]; const f = trailOrder(k).find(n => n.l > ceil && !learned.has(n.id)) || trailOrder(k).find(n => n.l > ceil); const row = f && $(`#shb .crow[data-id="${f.id}"]`); if (row) setTimeout(() => { row.scrollIntoView({ behavior: S.reducedMotion ? 'auto' : 'smooth', block: 'center' }); const b = row.querySelector('.go'); b && b.focus({ preventScroll: true }); }, 30); return; }
    case 'moreU': COURSE.expanded['u' + id] = true; return renderSheet('none', $('#shb').scrollTop);
    case 'see': return seeInEngine(k);
    case 'more': APP.capMore = true; return renderCaption(true);
    case 'try': return doTry();
    case 'ctl': return toggleCtl();
    case 'gmenu': return toggleGMenu();
    case 'keysClose': return toggleKeys(false);
    case 'keySw': APP.keysOn = !APP.keysOn; store.set('jet-tree-keys', APP.keysOn ? '1' : '0'); $('#keySw').setAttribute('aria-pressed', APP.keysOn); return;
    case 'keysOpen': closeSearch(); return toggleKeys(true);
    case 'assemble': return setExploded(false);
    case 'xsee': { const st = +el.getAttribute('data-stop'); setExploded(false, { noFollow: true, noFocus: true, dur: 1100 }); return go(st, { focusNext: true }); }
    case 'xclose': return xDeselect();
    case 'rvs': if (PC.open != null) togglePCard(false, true); return toggleNote();
    case 'pcard': return togglePCard();
    case 'showpin': return showPin(el.getAttribute('data-pin'));
  }
}

/* ---------- search ---------- */
function openSearch() {
  if (S.search) return;
  S.search = true; SR.opener = D_.activeElement;
  $('#srch').classList.add('open'); const q = $('#q'); q.value = ''; renderSearch('');
  setTimeout(() => q.focus(), 20);
}
function closeSearch() { if (!S.search) return; S.search = false; $('#srch').classList.remove('open'); const o = SR.opener; o && o.isConnected && o.focus && o.focus({ preventScroll: true }); }
function chooseResult(r) {
  if (!r) return;
  closeSearch();
  if (r.type === 'part') { if (S.layer === 'course' && LAY.cls !== 'wide') closeCourse(true); go(r.i); }
  else if (r.type === 'physics') {
    if (S.layer === 'course') closeCourse(true);
    if (S.exploded) setExploded(false);
    if (r.x) { setPhys('whatif'); startExp(r.x); }
    else { if (S.stage !== 'stop' || S.stop !== r.i) go(r.i); const t0 = now(), open = () => { if (S.stage !== 'stop' || S.stop !== r.i) return; if ($('#cap .pchip')) return togglePCard(true); if (now() - t0 < 2000) setTimeout(open, 50); }; setTimeout(open, 50); }
  }
  else if (r.type === 'mod') UI.openCourse({ view: 'module', k: r.k });
  else UI.openCourse({ view: 'concept', id: r.id });
}

/* ---------- 3D setup ---------- */
function detectTier() {
  if (SW.tier && TIERS[SW.tier]) return SW.tier;
  const st = store.get('jet-tree-tier'); if (st && TIERS[st]) return st;
  let fine = false, coarse = false; try { fine = matchMedia('(pointer: fine)').matches; coarse = matchMedia('(pointer: coarse)').matches; } catch (e) {}
  const hc = navigator.hardwareConcurrency, dm = navigator.deviceMemory;
  if ((coarse && ((dm && dm <= 4) || (hc && hc <= 4))) || LAY.W < 600) return 'low';
  if (fine && (!hc || hc >= 8)) return 'high';
  return 'medium';
}
async function init3D() {
  T3 = W_.THREE;
  if (T3.ColorManagement) T3.ColorManagement.legacyMode = false;
  S.tier = PROOF ? (SW.tier && TIERS[SW.tier] ? SW.tier : 'medium') : detectTier();
  const stage = $('#stage');
  const cv = D_.createElement('canvas'); cv.id = 'gl'; cv.setAttribute('tabindex', '0'); cv.setAttribute('role', 'img');
  stage.insertBefore(cv, $('.scrim-top'));
  SC.canvas = cv;
  const scene = new T3.Scene(); SC.scene = scene;
  const cam = new T3.PerspectiveCamera(30, LAY.W / LAY.H, .1, 200); SC.cam = cam;
  CAM.W = LAY.W; CAM.H = LAY.H;
  let gl = null;
  if (!PROOF) {
    try { gl = makeRenderer(cv, S.tier); } catch (e) { gl = null; errlog.push('webgl: ' + (e && e.message)); }
    if (!gl) { cv.remove(); SC.canvas = null; SC.cam = null; return fallback2D('no webgl'); }
  } else { SC.ctx = cv.getContext('2d'); }
  const root = await buildEngine(S.tier, true);
  scene.add(root);
  /* lights */
  const key = new T3.DirectionalLight(0xfff4e6, 2.2); key.position.set(-6, 8, 7); scene.add(key);
  const rim = new T3.DirectionalLight(0xa9c8ff, 1.5); rim.position.set(6, 4, -8); scene.add(rim);
  scene.add(new T3.HemisphereLight(0xcfd8e6, 0x1a1410, .35));
  const f1 = new T3.PointLight(0xff7a2e, 3.2, 3.2, 2); f1.position.set(.5, .72 * Math.cos(40 * DEG), .72 * Math.sin(40 * DEG)); E.groups.gComb.add(f1);
  const f2 = new T3.PointLight(0xff7a2e, 2.0, 3.2, 2); f2.position.set(.5, .72, .05); E.groups.gComb.add(f2);
  SC.lights = { key, rim, f1, f2 };
  buildStageExtras(scene, E.tier);
  if (gl) {
    const r = gl.r;
    try { const pm = new T3.PMREMGenerator(r); scene.environment = pm.fromScene(new T3.RoomEnvironment(), .04).texture; pm.dispose(); } catch (e) { errlog.push('env: ' + e.message); }
    sizeRenderer();
    if (gl.useComposer) { try { setupComposer(scene, cam, S.tier, LAY.W, LAY.H, APP.dpr); } catch (e) { errlog.push('composer: ' + e.message); disposeComposer(); } }
    else { r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; }
    try { const bad = checkShaders(cam); if (bad.length) errlog.push('shaders hidden: ' + bad.join(',')); } catch (e) { errlog.push('shadercheck: ' + e.message); }
    cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); GL.lost = true; showSec(true); setTimeout(() => { try { if (GL.lost) GL.r.forceContextRestore(); } catch (e) {} }, 400); }, false);
    cv.addEventListener('webglcontextrestored', () => { GL.lost = false; showSec(false); APP.proofDirty = true; }, false);
    S.webgl = true; APP.mode = 'gl';
  } else { sizeRenderer(); S.webgl = false; APP.mode = 'proof'; }
  if (T3.OrbitControls) {
    const c = new T3.OrbitControls(cam, cv);
    c.enablePan = false; c.enableDamping = true; c.dampingFactor = .08; c.rotateSpeed = .6; c.zoomToCursor = false;
    c.minPolarAngle = 38 * DEG; c.maxPolarAngle = 122 * DEG;
    c.addEventListener('start', () => { if (S.exploded || S.xk > 0) { CAM.userMoved = true; stopXTl(); } cancelIdleFx(); CAM.flight = null; CAM.drift.on = false; CAM.lastInput = now(); APP.dragT0 = now(); clearTimeout(APP.dragOffT); });
    c.addEventListener('change', () => { APP.proofDirty = true; });
    c.addEventListener('end', () => { APP.dragT0 = 0; CAM.lastInput = now(); APP.dragOffT = setTimeout(() => { APP.dragging = false; app().classList.remove('dragging'); }, 200); });
    SC.controls = c;
  }
  computeSafe();
  CAM.home = homeParams();
  if (APP.introActive) { CAM.cur = camParams(POSE.intro, LAY.safe, LAY.W, LAY.H); setCamera(cam, CAM.cur); syncControls(CAM.cur); SC.controls && (SC.controls.enabled = false); }
  else { CAM.cur = CAM.home; setCamera(cam, CAM.cur); syncControls(CAM.home); }
  applyTeardown(S.xk, S.exploded || S.xk > 0 ? (LAY.x || computeXSafe()).orient : 'bench'); syncDetail();
  updateMaterials(1, S, null, APP.glow, true);
  requestAnimationFrame(() => { cv.classList.add('on'); showSec(false); });
  bindCanvas(cv);
  refresh({ fly: 0 });
}
function sizeRenderer() {
  const W = LAY.W, H = LAY.H; CAM.W = W; CAM.H = H;
  const tier = TIERS[S.tier];
  let dpr = Math.min(W_.devicePixelRatio || 1, tier.dpr);
  if (S.tier === 'low' && W * H > 400000) dpr = Math.min(dpr, 1.25);
  APP.dpr = dpr;
  if (GL.r) { GL.r.setPixelRatio(dpr); GL.r.setSize(W, H, false); if (GL.composer) { GL.composer.setSize(Math.round(W * dpr), Math.round(H * dpr)); GL.final.uniforms.uRes.value.set(W * dpr, H * dpr); } }
  if (SC.ctx) { SC.canvas.width = Math.round(W * dpr); SC.canvas.height = Math.round(H * dpr); }
  if (E.fx.backdrop) E.fx.backdrop.material.uniforms.uRes.value.set(W * dpr, H * dpr);
}
function showSec(on) { const s = $('#sec'); SEC.hidden = !on; s.style.opacity = on ? '' : '0'; if (on && APP.mode !== '2d') { s.classList.remove('bp'); SEC.mode = 'fb'; } }
function fallback2D(why) {
  APP.mode = '2d'; S.webgl = false; SEC.mode = 'fb';
  const s = $('#sec'); s.classList.remove('bp'); s.style.opacity = '';
  $$('#sec .hit').forEach(h => { if (h.getAttribute('role') === 'button') h.setAttribute('tabindex', '0'); });
  s.setAttribute('aria-hidden', 'false');
  APP.fbWhy = why;
  renderCaption(true); refresh({});
}

/* ---------- canvas input ---------- */
function bindCanvas(cv) {
  let down = null, lastMove = null;
  cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: now() }; CAM.lastInput = now(); if (APP.introActive) endIntro(true); });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') lastMove = e; CAM.lastInput = now(); });
  cv.addEventListener('pointerleave', () => { lastMove = null; setHover(null); });
  cv.addEventListener('pointerup', e => {
    if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
    if (moved > 6) return;
    const p = pickAtClient(e.clientX, e.clientY);
    if (S.exploded) { if (p && p.indexOf('x:') === 0) xSelect(p.slice(2)); else if (!p && S.xsel) xDeselect(true); return; }
    if (p && p.indexOf('x:') !== 0) go(PARTS.indexOf(p));
  });
  cv.addEventListener('dblclick', e => { if (!S.exploded && !pickAtClient(e.clientX, e.clientY)) resetView(); });
  cv.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && S.stage === 'overview') { e.preventDefault(); go(0, { focusNext: true }); }
    if (e.shiftKey && /^Arrow/.test(e.key) && SC.controls) { e.preventDefault(); orbitStep(e.key); }
  });
  APP.hoverPoll = () => { if (lastMove && !APP.dragT0) { const p = pickAtClient(lastMove.clientX, lastMove.clientY); setHover(p); cv.style.cursor = p ? 'pointer' : 'grab'; lastMove = null; } };
}
function pickAtClient(x, y) { if (!SC.cam) return null; const r = SC.canvas.getBoundingClientRect(); return pickNDC((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1, SC.cam, S); }
function setHover(part) { if (S.exploded || (part && part.indexOf('x:') === 0)) { setXHover(S.exploded && part && part.indexOf('x:') === 0 ? part.slice(2) : null); part = null; } const i = part ? PARTS.indexOf(part) : null; if (APP.hoverPart === part) return; APP.hoverPart = part; APP.hoverStop = i; updateRail(); APP.proofDirty = true; }
function orbitStep(key) {
  const c = readCamera(SC.cam, SC.controls.target);
  if (key === 'ArrowLeft') c.az += 10; if (key === 'ArrowRight') c.az -= 10;
  if (key === 'ArrowUp') c.el = clamp(c.el + 10, -32, 52); if (key === 'ArrowDown') c.el = clamp(c.el - 10, -32, 52);
  c.cx = CAM.cur.cx; c.cy = CAM.cur.cy; setCamera(SC.cam, c); SC.controls.update(); APP.proofDirty = true;
}
function zoomStep(f) { if (!SC.controls) return; const c = readCamera(SC.cam, SC.controls.target); c.dist = clamp(c.dist * f, SC.controls.minDistance, SC.controls.maxDistance); c.cx = CAM.cur.cx; c.cy = CAM.cur.cy; setCamera(SC.cam, c); SC.controls.update(); }

/* ---------- the frame loop ---------- */
function step(t) {
  const dt = Math.min(.05, Math.max(0, (t - (APP.lastT || t)) / 1000)); APP.lastT = t;
  if (D_.hidden) return;
  tickSweep(); tickX();
  if (APP.curveHi && now() - APP.curveHi > 320) { APP.curveHi = 0; updateRail(); }
  if (S.stage === 'overview' && !APP.fxCancelled && !APP.waveDone && !APP.sweep && APP.demoDone !== true && tourMax == null && !APP.introActive && now() - CAM.lastInput > 2500 && !S.reducedMotion && APP.mode !== 'boot') runWave();
  /* throttle spring, time constant 0.5 s */
  const w = 4, x = APP.thS, v = APP.thV, tgt = S.throttle;
  const acc = w * w * (tgt - x) - 2 * w * v; APP.thV = v + acc * dt; APP.thS = x + APP.thV * dt;
  if (Math.abs(APP.thS - tgt) < .0005 && Math.abs(APP.thV) < .001) { APP.thS = tgt; APP.thV = 0; }
  if (PROOF) { APP.thS = S.throttle; APP.thV = 0; }
  /* flight condition: the switch blends the two solved points over 400 ms (reduced motion: cut) */
  const kT = S.cond === 'cruise' ? 1 : 0;
  if (APP.condK !== kT) { APP.condK = S.reducedMotion || PROOF ? kT : (kT > APP.condK ? Math.min(kT, APP.condK + dt / .4) : Math.max(kT, APP.condK - dt / .4)); }
  PH.k = APP.condK;
  const thChanged = Math.abs((APP.lastTh == null ? -1 : APP.lastTh) - APP.thS) > .002 || APP.lastK !== APP.condK || APP.lastVer !== PH.ver;
  if (thChanged) { APP.lastTh = APP.thS; APP.lastK = APP.condK; APP.lastVer = PH.ver; updateRail(); if (S.stage === 'stop') setReadoutTargets(readouts(S.stop, APP.thS), false); APP.proofDirty = true; physFrame(); }
  tickReadouts();
  pcardTick(); benchTick();
  const pt = PH.at(APP.thS);
  APP.glow = lerp(.12 + .88 * Math.sqrt(Math.max(0, pt.perf.Wf / PH.WfRef)), .12, clamp(S.xk / .08, 0, 1)) * (APP.introActive ? lerp(.15, 1, APP.light) : 1);
  const animate = !S.reducedMotion || APP.playMotion;
  if (animate && !PROOF) APP.uTime += dt;
  const blip = APP.blipT ? Math.max(0, Math.sin(Math.PI * clamp((now() - APP.blipT) / 500, 0, 1))) * .08 : 0; if (APP.blipT && now() - APP.blipT > 500) APP.blipT = 0;
  U.time.value = APP.uTime; U.th.value = Math.min(1.08, APP.thS + blip); U.glow.value = APP.glow;
  /* ribbon phases accumulate at the model's air speeds: inflow, fan stream and core jet (V / 430 m/s) */
  if (animate && !PROOF) { const q = pt.perf, sp = v => (0.10 + 0.42 * clamp(v / 430, 0, 1.3)) * (1 + blip); U.phIn.value = (U.phIn.value + dt * sp(q.Cx)) % 1000; U.phBy.value = (U.phBy.value + dt * sp(q.V19)) % 1000; U.phCo.value = (U.phCo.value + dt * sp(q.V9)) % 1000; }
  if (APP.introActive) introTick(t);
  /* breath */
  if (APP.breath) {
    const B = APP.breath, p = B.dur ? clamp((t - B.t0) / B.dur, 0, 1) : 1;
    APP.breathX = lerp(B.from, B.to, easeIO(p));
  } else APP.breathX = null;
  APP.breathVis = APP.breathX != null && ((S.stage === 'stop' && S.stop <= 5) || APP.breathFree) && !S.exploded && !(S.xk > 0);
  if (APP.breathFree && APP.breath && now() - APP.breath.t0 > APP.breath.dur) { APP.breathFree = false; APP.breath = null; }
  tickSec(t);
  if (APP.mode === '2d' || !SEC.hidden) updateSec2D(dt);
  if (S.exploded) { renderXHead(); updateXBar(); }
  if (APP.mode === 'gl' || APP.mode === 'proof') step3D(t, dt, animate);
  else { if (S.exploded) placeXLabels(); drawLeader(); }
  if (DEBUG && (!APP.dbgT || t - APP.dbgT > 500)) { APP.dbgT = t; debugReadout(); }
  if (APP.mode === 'gl' && !APP.introActive && !APP.tierChecked) tierWatch(dt);
}
function step3D(t, dt, animate) {
  if (!E.built || !SC.cam) return;
  if (APP.paused && LAY.cls !== 'wide') return;
  APP.hoverPoll && APP.hoverPoll();
  const xk = S.xk, xon = S.exploded || xk > 0;
  /* spin: rotors slow to 15% over k = 0 to 0.15 so moving parts can still be told from fixed ones */
  if (animate && !PROOF) {
    /* spin from the model: LP 0.55 n1 rev/s, HP 1.7 n2 rev/s (slowed for the eye; the true ratio is 4, drawn 3.1) */
    const k = lerp(1, .15, clamp(xk / .15, 0, 1)), q = PH.at(APP.thS).perf;
    APP.lpA = (APP.lpA || 0) + 2 * Math.PI * .55 * q.n1 * k * dt; APP.hpA = (APP.hpA || 0) + 2 * Math.PI * 1.7 * q.n2 * k * dt;
  } else if (PROOF) { APP.lpA = .07; APP.hpA = .03; }
  E.spinNodes.LP.forEach(n => n.rotation.x = -(APP.lpA || 0)); E.spinNodes.HP.forEach(n => n.rotation.x = -(APP.hpA || 0));
  /* teardown: group positions, the stack's tip-up and the fades are a pure function of k and the layout */
  const orient = xon ? (LAY.x || computeXSafe()).orient : 'bench';
  if (XS.k !== xk || (xon && XS.orient !== orient)) { applyTeardown(xk, orient); APP.proofDirty = true; }
  /* detail parts that move with thrust */
  if (S.detail && Math.abs((APP.detTh == null ? -1 : APP.detTh) - APP.thS) > .01) { APP.detTh = APP.thS; setVSV(APP.thS, true); setVBV(APP.thS); APP.proofDirty = true; }
  /* camera */
  const follow = xon && !S.xsel && !CAM.userMoved && (S.exploded || APP.xFollow) && !APP.introActive;
  if (CAM.flight) {
    const F = CAM.flight, p = F.dur ? clamp((t - F.t0) / F.dur, 0, 1) : 1;
    CAM.cur = interpCam(F.from, F.to, easeIO(p)); setCamera(SC.cam, CAM.cur); APP.proofDirty = true;
    if (p >= 1) { CAM.flight = null; syncControls(F.to); CAM.lastInput = now(); if (F.x || F.reset) CAM.userMoved = false; if (S.stage === 'stop' && !F.look) APP.pulse = { i: S.stop, t0: now() }; }
  } else if (follow) {
    const xs = LAY.x || computeXSafe();
    const P = xCamParams(S.reducedMotion ? xSnapK(xk) : xk, xs.orient, xs, APP.xHome0 || homeParams(), LAY.W, LAY.H);
    const key = P.t.map(v => v.toFixed(4)).join() + P.az.toFixed(3) + P.el.toFixed(3) + P.dist.toFixed(4) + P.cx.toFixed(1) + P.cy.toFixed(1);
    if (key !== APP.xCamKey) { APP.xCamKey = key; CAM.cur = P; CAM.home = P; setCamera(SC.cam, P); if (SC.controls) { SC.controls.target.set(P.t[0], P.t[1], P.t[2]); SC.controls.minDistance = P.dist * .5; SC.controls.maxDistance = P.dist * 1.6; } APP.proofDirty = true; }
  } else if (!APP.introActive) {
    APP.xCamKey = null;
    if (SC.controls && SC.controls.enabled) SC.controls.update();
    /* idle drift in overview */
    const idle = now() - CAM.lastInput > 6000;
    if (S.stage === 'overview' && !xon && idle && animate && !PROOF && !camDevDrift()) {
      if (!CAM.drift.on) { CAM.drift = { on: true, t0: t, base: Object.assign({}, CAM.home) }; }
      const P = Object.assign({}, CAM.drift.base, { az: CAM.drift.base.az + 4 * Math.sin(2 * Math.PI * (t - CAM.drift.t0) / 24000) });
      setCamera(SC.cam, P); SC.controls && SC.controls.target.set(P.t[0], P.t[1], P.t[2]);
    } else if (!idle) CAM.drift.on = false;
  }
  /* drag-to-hide chrome after 600 ms */
  if (APP.dragT0 && now() - APP.dragT0 > 600 && !APP.dragging && LAY.cls !== 'phone') { APP.dragging = true; app().classList.add('dragging'); }
  /* fx visibility and uniforms: flow, flame and plume fade out over k = 0 to 0.08 */
  const fx = E.fx, fxA = syncFx(xk);
  if (fx.breath && !fx.breath.userData.broken) {
    fx.breath.visible = APP.breathVis;
    if (APP.breathVis) {
      const x = APP.breathX, R = breathRings(x); fx.breath.position.x = x;
      const u = fx.breath.material.uniforms; u.uR.value.set(R[0], R[1], R[2], R[3]); u.uT.value.set(tOfT(coreTempAt(x, APP.thS)), tOfT(bypassTempAt(x, APP.thS)));
      u.uA.value = S.reducedMotion && !APP.playMotion ? .5 : .5 + .1 * Math.sin(t / 2400 * 2 * Math.PI);
    }
  }
  if (fx.backdrop) { const u = fx.backdrop.material.uniforms; u.uC.value.set((CAM.cur ? CAM.cur.cx : LAY.W / 2) * APP.dpr, (LAY.H - (CAM.cur ? CAM.cur.cy : LAY.H / 2)) * APP.dpr); }
  if (SC.lights.f1) { SC.lights.f1.intensity = 3.2 * APP.glow * fxA; SC.lights.f2.intensity = 2.0 * APP.glow * fxA; }
  updateMaterials(dt, S, APP.hoverPart, APP.glow, false);
  updateBladeHeat(S, APP.thS);
  /* labels, pins, leader */
  if (S.exploded) placeXLabels();
  renderPins(); if (pinsOn()) placePins();
  drawLeader();
  $('#rst').classList.toggle('show', S.exploded ? CAM.userMoved : camDeviated());
  /* render */
  if (APP.mode === 'gl' && !GL.lost) {
    if (GL.composer) { GL.final.uniforms.uFrame.value = (GL.final.uniforms.uFrame.value + 1) % 1000; GL.final.uniforms.uGrain.value = S.reducedMotion ? 0 : 1; GL.final.uniforms.uCenter.value.set((CAM.cur ? CAM.cur.cx : LAY.W / 2) * APP.dpr, (LAY.H - (CAM.cur ? CAM.cur.cy : LAY.H / 2)) * APP.dpr); GL.composer.render(dt); }
    else GL.r.render(SC.scene, SC.cam);
  } else if (APP.mode === 'proof') {
    const busy = CAM.flight || APP.xtl || E.matBusy;
    if (APP.proofDirty && !busy) { APP.proofDirty = false; proofRender(SC.ctx, LAY.W, LAY.H, APP.dpr, SC.cam); }
  }
}
/* flow, flame and plume fade out over k = 0 to 0.08; the floor shadow and ruler over 0.05 to 0.15 */
function syncFx(xk) {
  const fx = E.fx, st6 = S.stage === 'stop' && S.stop === 6, fxA = 1 - clamp(xk / .08, 0, 1);
  U.fx.value = fxA;
  if (fx.ribbons && !fx.ribbons.userData.broken) fx.ribbons.visible = fxA > 0 && !st6;
  if (fx.flame && !fx.flame.userData.broken) fx.flame.visible = fxA > 0 && !st6;
  [fx.plumeCore, fx.plumeBy].forEach(p => { if (p && !p.userData.broken) { p.visible = fxA > 0 && !st6; p.material.uniforms.uBoost.value = S.stage === 'stop' && S.stop === 5 ? 1.5 : 1; } });
  if (fx.floor) { const a = 1 - clamp((xk - .05) / .1, 0, 1); fx.floor.material.opacity = a; fx.floor.visible = a > .005; }
  return fxA;
}
const camDevDrift = () => SC.controls && !CAM.drift.on && camDeviated();
function tierWatch(dt) {
  APP.frames.push(dt);
  if (APP.frames.length < 90) return;
  const avg = APP.frames.reduce((a, b) => a + b, 0) / APP.frames.length * 1000; APP.frames = [];
  if (avg > 24 && S.tier !== 'low') stepDownTier(); else if (APP.windows = (APP.windows || 0) + 1, APP.windows > 6) APP.tierChecked = true;
}
async function stepDownTier() {
  const nt = S.tier === 'high' ? 'medium' : 'low';
  APP.tierChecked = APP.rebuilding = true;
  try {
    SC.scene.remove(E.root);
    E.root.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    S.tier = nt; store.set('jet-tree-tier', nt);
    const root = await buildEngine(nt, true);
    SC.scene.add(root);
    SC.lights.f1 && E.groups.gComb.add(SC.lights.f1); SC.lights.f2 && E.groups.gComb.add(SC.lights.f2);
    if (nt === 'low') disposeComposer(); else setupComposer(SC.scene, SC.cam, nt, LAY.W, LAY.H, APP.dpr);
    sizeRenderer(); heatOn = false; XS.k = -1; E.vsvSet = false; applyTeardown(S.xk, S.exploded || S.xk > 0 ? (LAY.x || computeXSafe()).orient : 'bench'); syncDetail(); updateMaterials(1, S, null, APP.glow, true);
    APP.tierChecked = false;
  } catch (e) { errlog.push('tier: ' + e.message); }
  APP.rebuilding = false;
}
function debugReadout() {
  const r = E.built ? countBudget() : { tris: 0, draws: 0 };
  const c = SC.cam ? SC.cam.position : null;
  $('#dbg').textContent = `tier ${S.tier}  mode ${APP.mode}\nfps ${APP.lastDt ? Math.round(1 / APP.lastDt) : '-'}\ntriangles ${r.tris}  draws ${r.draws}\nstate ${S.stage} stop ${S.stop}\ncam ${c ? [c.x, c.y, c.z].map(v => v.toFixed(2)).join(' ') : '-'}\ntarget ${CAM.cur ? CAM.cur.t.map(v => v.toFixed(2)).join(' ') : '-'} dist ${CAM.cur ? CAM.cur.dist.toFixed(2) : '-'}\nthrottle ${APP.thS.toFixed(2)}`;
  if (CAM.cur && SC.cam) {
    const P = poseFor(S, LAY.safe), s = LAY.safe, k = Math.min(s.w / P.w, s.h / P.h), fw = P.w * k, fh = P.h * k;
    Object.assign($('#dbgfit').style, { left: (CAM.cur.cx - fw / 2) + 'px', top: (CAM.cur.cy - fh / 2) + 'px', width: fw + 'px', height: fh + 'px' });
  }
}
function loop(t) { try { step(t); } catch (e) { if (!APP.loopErr) { APP.loopErr = 1; errlog.push('loop: ' + e.message); try { console.error(e); } catch (_) {} } } requestAnimationFrame(loop); }

/* ---------- binding ---------- */
function bindUI() {
  D_.addEventListener('click', e => {
    const q = e.target.closest && e.target.closest('[data-q]');
    if (q && $('#srch').contains(q)) { const i = $('#q'); i.value = q.getAttribute('data-q'); renderSearch(i.value); i.focus(); return; }
    const o = e.target.closest && e.target.closest('#qres .opt'); if (o) return chooseResult(SR.list[+o.getAttribute('data-i')]);
    if (e.target.classList && e.target.classList.contains('dim')) return closeSearch();
    const r = e.target.closest && e.target.closest('[data-stop]:not([data-act])'); if (r) { if (APP.introActive) endIntro(true); return go(+r.getAttribute('data-stop')); }
    const b = e.target.closest && e.target.closest('[data-act]');
    if (b) { if (b.getAttribute('aria-disabled') === 'true') return; e.preventDefault(); return act(b.getAttribute('data-act'), b, e); }
  });
  $('#home').addEventListener('click', () => { if (S.layer === 'course' && LAY.cls !== 'wide') closeCourse(true); toOverview(); });
  $('#searchBtn').addEventListener('click', openSearch); $('#shSearch').addEventListener('click', openSearch);
  $('#courseBtn').addEventListener('click', () => S.layer === 'course' ? closeCourse() : UI.openCourse());
  $('#shClose').addEventListener('click', () => closeCourse());
  $('#nudgeGo').addEventListener('click', () => { $('#nudge').classList.remove('on'); COURSE.nudgeGo && COURSE.nudgeGo(); });
  const thr = $('#thr'), thr2 = $('#thr2');
  const onThr = el => () => { if (APP.sweep) stopSweep(false); cancelIdleFx(); setThrottle(+el.value / 100); };
  const snap = el => () => {
    const v = +el.value; const d = [0, 60, 85, 100].find(x => Math.abs(x - v) <= 4);
    if (d != null) { if (d !== v) { el.value = d; setThrottle(d / 100); } if (!S.reducedMotion) { const n = $('#leverName'); n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); } try { if (W_.matchMedia && matchMedia('(pointer: coarse)').matches && navigator.vibrate) navigator.vibrate(8); } catch (e) {} }
    sayThrottle();
  };
  [thr, thr2].forEach(el => { el.addEventListener('input', onThr(el)); el.addEventListener('change', snap(el)); el.addEventListener('keydown', e => { let v = +el.value; if (e.key === 'ArrowUp' || e.key === 'ArrowRight') v += 5; else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') v -= 5; else if (e.key === 'Home') v = 0; else if (e.key === 'End') v = 100; else return; e.preventDefault(); e.stopPropagation(); el.value = clamp(v, 0, 100); setThrottle(+el.value / 100); }); });
  thr.addEventListener('focus', () => $('#lever').classList.add('kfocus', 'show')); thr.addEventListener('blur', () => $('#lever').classList.remove('kfocus', 'show'));
  const lv = $('#lever');
  lv.addEventListener('pointerenter', () => lv.classList.add('show')); lv.addEventListener('pointerleave', () => { if (!lv.classList.contains('kfocus') && !APP.leverDrag) lv.classList.remove('show'); });
  thr.addEventListener('pointerdown', () => { APP.leverDrag = true; lv.classList.add('show'); });
  W_.addEventListener('pointerup', () => { if (APP.leverDrag) { APP.leverDrag = false; if (!lv.matches(':hover') && !lv.classList.contains('kfocus')) lv.classList.remove('show'); } });
  $('#xplBtn').addEventListener('click', () => setExploded(!S.exploded)); $('#xpl2').addEventListener('click', () => { setExploded(!S.exploded); toggleCtl(false); });
  $('#detBtn').addEventListener('click', () => setDetail(!S.detail)); $('#det2').addEventListener('click', () => setDetail(!S.detail));
  bindTeardown();
  $('#heatBtn').addEventListener('click', () => setHeat(!S.heat)); $('#heat2').addEventListener('click', () => setHeat(!S.heat));
  const physT = el => () => { if (el.getAttribute('aria-disabled') === 'true') return say('Physics needs a running engine.'); if (el.id === 'phys2') toggleCtl(false); setPhys(BN.open ? null : true, { opener: el.id === 'phys2' ? $('#ctlBtn') : el }); };
  ['#physBtn', '#physTop', '#phys2'].forEach(sl => { const b = $(sl); if (b) b.addEventListener('click', physT(b)); });
  $('#condBtn').addEventListener('click', () => setCond(S.cond === 'cruise' ? 'takeoff' : 'cruise'));
  D_.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cond]'); if (b) setCond(b.getAttribute('data-cond')); });
  /* the Physics card closes on an outside press (wide and pane) */
  D_.addEventListener('pointerdown', e => { if (PC.open == null || LAY.cls === 'phone') return; const t = e.target; if (t.closest && (t.closest('#pnote') || t.closest('.pchip') || t.closest('#instr') || t.closest('#ctlPop'))) return; togglePCard(false, true); });
  $('#rst').addEventListener('click', resetView); $('#rst2').addEventListener('click', () => { resetView(); toggleCtl(false); });
  const play = () => { APP.playMotion = !APP.playMotion; syncLever(); };
  $('#playBtn').addEventListener('click', play); $('#play2').addEventListener('click', play);
  /* rail: hover and arrow keys */
  const rail = $('#rail');
  const railHover = i => { APP.hoverStop = i; APP.hoverPart = i == null ? null : PARTS[i]; showRailTip(i); updateRail(); APP.proofDirty = true; };
  rail.addEventListener('pointerover', e => { const b = e.target.closest('.rn'); if (b && e.pointerType === 'mouse') railHover(+b.getAttribute('data-stop')); });
  rail.addEventListener('pointerout', e => { const b = e.target.closest('.rn'); if (b && APP.hoverStop != null) railHover(null); });
  rail.addEventListener('focusin', e => { const b = e.target.closest('.rn'); if (b && b.matches(':focus-visible')) railHover(+b.getAttribute('data-stop')); });
  rail.addEventListener('focusout', e => { if (APP.hoverStop != null) railHover(null); });
  /* phone sheet: fade until scrolled to the end */
  D_.addEventListener('scroll', e => { const t = e.target; if (t && t.classList && t.classList.contains('capscroll')) capEnd(); }, true);
  /* go-deeper menu closes on outside click */
  D_.addEventListener('pointerdown', e => { if (!e.target.closest || !e.target.closest('.gdw')) toggleGMenu(false); });
  /* nudge waits while you look at it */
  const nd = $('#nudge');
  ['pointerenter', 'focusin'].forEach(ev => nd.addEventListener(ev, () => { clearTimeout(COURSE.nudgeT); }));
  ['pointerleave', 'focusout'].forEach(ev => nd.addEventListener(ev, () => { if (nd.classList.contains('on')) { clearTimeout(COURSE.nudgeT); COURSE.nudgeT = setTimeout(() => nd.classList.remove('on'), 8000); } }));
  $('#keySw').setAttribute('data-act', 'keySw'); $('#keySw').setAttribute('aria-pressed', APP.keysOn);
  rail.addEventListener('keydown', e => { const b = e.target.closest('.rn'); if (!b || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return; e.preventDefault(); e.stopPropagation(); const i = clamp(+b.getAttribute('data-stop') + (e.key === 'ArrowRight' ? 1 : -1), 0, 7); $$('#rail .rn')[i].focus(); });
  /* search box */
  const q = $('#q');
  q.addEventListener('input', () => { clearTimeout(SR.t); SR.t = setTimeout(() => renderSearch(q.value), 80); });
  q.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); moveSel(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); } else if (e.key === 'Enter') { e.preventDefault(); renderSearch(q.value); chooseResult(SR.list[SR.sel]); } });
  /* 2D hit areas by keyboard */
  $('#sec').addEventListener('keydown', e => { const h = e.target.closest && e.target.closest('.hit'); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(+h.getAttribute('data-stop')); } });
  /* global keys */
  D_.addEventListener('keydown', onKey);
  /* intro skip on any input */
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => W_.addEventListener(ev, e => { if (APP.xtl && APP.xtl.auto && !(e && e.target && e.target.closest && e.target.closest('#xplay'))) stopXTl(); CAM.lastInput = now(); APP.kbd = ev === 'keydown'; if (APP.introActive && ev !== 'keydown') endIntro(true); if (!APP.introActive && !(e && e.target && e.target.closest && e.target.closest('#lever'))) cancelIdleFx(); }, { passive: true, capture: true }));
  /* tooltips */
  let tipT = 0;
  const showTip = el => { clearTimeout(tipT); tipT = setTimeout(() => { const t = el.getAttribute('data-tip'); if (!t || !el.isConnected) return; const tip = $('#tip'); tip.textContent = t; tip.classList.add('on'); const r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight; let x, y; if (el.closest('#instr')) { x = r.left - tw - 10; y = r.top + r.height / 2 - th / 2; } else if (el.closest('#top') || el.closest('.shh')) { x = r.left + r.width / 2 - tw / 2; y = r.bottom + 8; } else { x = r.left + r.width / 2 - tw / 2; y = r.top - th - 8; } tip.style.left = clamp(x, 6, LAY.W - tw - 6) + 'px'; tip.style.top = clamp(y, 6, LAY.H - th - 6) + 'px'; }, 400); };
  const hideTip = () => { clearTimeout(tipT); $('#tip').classList.remove('on'); };
  D_.addEventListener('mouseover', e => { const el = e.target.closest && e.target.closest('[data-tip]'); el ? showTip(el) : hideTip(); });
  D_.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el && el.matches(':focus-visible')) showTip(el); else hideTip(); });
  D_.addEventListener('focusout', hideTip);
  /* phone caption sheet drag */
  D_.addEventListener('pointerdown', e => {
    const g = e.target.closest && e.target.closest('#cap .grab'); if (!g || LAY.cls !== 'phone') return;
    const cap = $('#cap'), y0 = e.clientY, h0 = cap.offsetHeight; cap.classList.add('dragging');
    if (S.stage !== 'stop') { cap.classList.remove('dragging'); return; }
    const mv = ev => { const h = clamp(h0 + (y0 - ev.clientY), 132, LAY.H * .78); app().style.setProperty('--sheetH', h + 'px'); };
    const up = ev => { W_.removeEventListener('pointermove', mv); W_.removeEventListener('pointerup', up); cap.classList.remove('dragging'); const h = clamp(h0 + (y0 - ev.clientY), 132, LAY.H * .78); const opts = [132, Math.round(Math.min(LAY.H * .5, 400)), Math.round(LAY.H * .78)]; const best = opts.reduce((a, b) => Math.abs(b - h) < Math.abs(a - h) ? b : a); LAY.sheetH = best; LAY.sheetUser = best; refit(); };
    W_.addEventListener('pointermove', mv); W_.addEventListener('pointerup', up);
  });
  /* resize */
  const onResize = () => { const c0 = LAY.cls; computeLayout(); if (c0 !== LAY.cls && PC.open != null) togglePCard(false, true); if (BN.open) app().style.setProperty('--benchH', benchH() + 'px'); if (LAY.sheetUser && LAY.cls === 'phone') LAY.sheetH = Math.min(LAY.sheetUser, LAY.H * .78); if (c0 !== LAY.cls) { capKey = null; $('#cap').innerHTML = ''; renderCaption(true); if (S.layer === 'course') renderSheet('none', $('#shb').scrollTop); } renderRail(); sizeRenderer(); refit(); positionPCard(); benchResize(); };
  W_.addEventListener('resize', onResize);
  if (W_.ResizeObserver) { const ro = new ResizeObserver(() => { const r = $('#cap').getBoundingClientRect(); if (LAY.cls === 'pane' && Math.abs((APP.capTop || 0) - r.top) > 1) { APP.capTop = r.top; refit(); } }); ro.observe($('#cap')); }
  D_.addEventListener('visibilitychange', () => { APP.lastT = 0; });
  W_.addEventListener('hashchange', () => routeHash());
}
/* hash switches explode=1, xk=0..100, part=<id> */
function applyXSwitches(sw) {
  if (sw.explode !== '1') return;
  const k = sw.xk != null && sw.xk !== '' ? clamp(+sw.xk / 100, 0, 1) : 1;
  setExploded(true, { k, instant: sw.xk != null || !!sw.part, noFocus: true });
  if (sw.part && XP[sw.part]) xSelect(sw.part, { noFocus: true });
}
/* teardown controls: scrubber, play, detents, spool switch, stepper, labels, card; pins and the note */
function bindTeardown() {
  const inp = $('#xk');
  if (inp) {
    inp.addEventListener('input', () => { stopXTl(); APP.xDrag = true; setXk(+inp.value / 100); });
    inp.addEventListener('change', () => { APP.xDrag = false; });
    inp.addEventListener('keydown', e => { if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); e.stopPropagation(); xDetent(e.key === 'PageUp' ? 1 : -1); } });
  }
  const on = (sel, ev, fn) => { const el = $(sel); if (el) el.addEventListener(ev, fn); };
  on('#xplay', 'click', () => xPlay());
  on('#xbar .xdets', 'click', e => { const b = e.target.closest('[data-xdet]'); if (!b) return; xGoK(XCHAP[+b.getAttribute('data-xdet')].k, 600); });
  on('#xspool', 'click', () => setXSpool(!S.xspool));
  on('#xprev', 'click', () => xStep(-1, true)); on('#xnext', 'click', () => xStep(1, true));
  const labClick = e => { const b = e.target.closest('.xlab'); if (!b) return; const id = b.getAttribute('data-xp'); if (S.xsel === id) return xDeselect(); xSelect(id); };
  on('#xlabs', 'click', labClick); on('#xmods', 'click', labClick);
  on('#xlabs', 'keydown', e => {
    const b = e.target.closest('.xlab'); if (!b) return;
    const all = $$('#xlabs .xlab'), i = all.indexOf(b);
    let j = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = Math.min(all.length - 1, i + 1);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = Math.max(0, i - 1);
    else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = all.length - 1;
    if (j == null) return;
    e.preventDefault(); e.stopPropagation();
    all.forEach((x, k) => x.setAttribute('tabindex', k === j ? '0' : '-1')); all[j].focus(); APP.xfocus = all[j].getAttribute('data-xp');
  });
  const hov = (sel) => {
    on(sel, 'pointerover', e => { const b = e.target.closest('.xlab'); if (b && e.pointerType === 'mouse') setXHover(b.getAttribute('data-xp')); });
    on(sel, 'pointerout', e => { const b = e.target.closest('.xlab'); if (b) setXHover(null); });
    on(sel, 'focusin', e => { const b = e.target.closest('.xlab'); if (b) { APP.xfocus = b.getAttribute('data-xp'); if (b.matches(':focus-visible')) setXHover(b.getAttribute('data-xp')); } });
    on(sel, 'focusout', () => setXHover(null));
  };
  hov('#xlabs'); hov('#xmods');
  on('#xcard', 'click', e => { const b = e.target.closest('[data-xstep]'); if (b && !b.disabled) xStep(+b.getAttribute('data-xstep')); });
  /* pins: press, hover or focus opens the small card */
  on('#pins', 'click', e => { const b = e.target.closest('.dpin'); if (!b) return; PIN.open === b ? hidePinCard() : showPinCard(b); });
  on('#pins', 'pointerover', e => { const b = e.target.closest('.dpin'); if (b && e.pointerType === 'mouse') showPinCard(b); });
  on('#pins', 'pointerout', e => { const b = e.target.closest('.dpin'); if (b && e.pointerType === 'mouse' && D_.activeElement !== b) hidePinCard(); });
  on('#pins', 'focusin', e => { const b = e.target.closest('.dpin'); if (b) showPinCard(b); });
  on('#pins', 'focusout', () => hidePinCard());
  /* the note closes on an outside press */
  D_.addEventListener('pointerdown', e => {
    if (APP.noteOpen == null || LAY.cls === 'phone') return;
    const t = e.target; if (t.closest && (t.closest('#rnote') || t.closest('.rvs'))) return;
    toggleNote(false, true);
  });
  W_.addEventListener('resize', () => positionNote());
}
function toggleCtl(on) { const p = $('#ctlPop'); on = on == null ? !p.classList.contains('open') : on; APP.ctlOpen = on; p.classList.toggle('open', on); ['#ctlBtn', '#ctlTop'].forEach(s => { const b = $(s); if (b) b.setAttribute('aria-expanded', on); }); }
function toggleGMenu(on) { const m = $('#gmenu'), b = $('#cap [data-act=gmenu]'); if (!m || !b) return; on = on == null ? !m.classList.contains('open') : on; m.classList.toggle('open', on); b.setAttribute('aria-expanded', on); if (on) setTimeout(() => { const f = m.querySelector('button,a'); f && f.focus({ preventScroll: true }); }, 30); }
function capEnd() { const c = $('#cap .capscroll'); if (!c) return; c.classList.toggle('end', c.scrollTop + c.clientHeight >= c.scrollHeight - 2); }
const KEYLIST = [['→', 'Next stop'], ['←', 'Previous stop'], ['Esc', 'Back, or close'], ['c', 'Open or close the course'], ['e', 'Exploded view'], ['h', 'Heat view'], ['d', 'Engineering detail'], ['0', 'Reset the view'], ['+ / −', 'Zoom in or out'], ['/', 'Search'], ['?', 'This list'], [null, 'Physics'], ['p', 'Open or close the Physics bench'], ['1 – 5', 'Bench tabs, while it is open'], ['f', 'Runway or 35,000 ft'], [null, 'Taken apart'], ['[ / ]', 'Previous or next chapter'], ['← / →', 'Previous or next part'], ['Esc', 'Close the part, then assemble'], ['e', 'Assemble']];
function toggleKeys(on) {
  const k = $('#keys'); on = on == null ? !k.classList.contains('open') : on;
  if (on === k.classList.contains('open')) return;
  if (on) { APP.keysOpener = D_.activeElement; $('#kgrid').innerHTML = KEYLIST.map(([a, b]) => a == null ? `<p class="kh">${esc(b)}</p>` : `<div><kbd>${esc(a)}</kbd><span>${esc(b)}</span></div>`).join(''); k.classList.add('open'); setTimeout(() => $('#keySw').focus(), 20); }
  else { k.classList.remove('open'); const o = APP.keysOpener; o && o.isConnected && o.focus && o.focus({ preventScroll: true }); }
}
function onKey(e) {
  const tg = e.target, inText = tg && (tg.tagName === 'INPUT' && tg.type !== 'range' || tg.tagName === 'TEXTAREA');
  if (APP.introActive) { endIntro(true); if (e.key !== 'Tab') return; }
  if ($('#keys').classList.contains('open')) { if (e.key === 'Escape') { e.preventDefault(); toggleKeys(false); } else if (e.key === 'Tab') trap(e, $('#keys .panel')); return; }
  if (S.search) { if (e.key === 'Escape') { e.preventDefault(); closeSearch(); } else if (e.key === 'Tab') trap(e, $('#srch .panel')); return; }
  if (e.key === 'Escape') {
    if ($('#gmenu.open')) { toggleGMenu(false); const b = $('#cap [data-act=gmenu]'); b && b.focus(); return; }
    if ($('#ctlPop').classList.contains('open')) return toggleCtl(false);
    if (PIN.open) { const b = PIN.open; hidePinCard(); b.focus && b.focus({ preventScroll: true }); return; }
    if (PC.open != null) { e.preventDefault(); return togglePCard(false); }
    if (APP.noteOpen != null) { e.preventDefault(); return toggleNote(false); }
    const inSh = tg && tg.closest && tg.closest('#sheet');
    if (BN.open && !inSh) { e.preventDefault(); return setPhys(null); }
    if (S.layer === 'course' && (!S.exploded || LAY.cls !== 'wide' || inSh)) { e.preventDefault(); return sheetBack(); }
    if (S.exploded) { e.preventDefault(); return S.xsel ? xDeselect() : setExploded(false); }
    if (S.stage !== 'overview') return toOverview();
    return;
  }
  if (inText) return;
  if (e.key === '?' && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); return toggleKeys(true); }
  if (!APP.keysOn && /^[cehdpf0-5+=\/\[\]-]$/.test(e.key)) return;
  if (e.key === '/') { e.preventDefault(); return openSearch(); }
  const inSheet = tg && tg.closest && tg.closest('#sheet');
  if (S.layer === 'course' && LAY.cls !== 'wide') { if (e.key === 'Tab') trap(e, $('#sheet')); if (inSheet || e.key !== 'c') return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const onSlider = tg && tg.type === 'range', onRail = tg && tg.closest && tg.closest('#rail'), onCanvas = tg === SC.canvas;
  if (e.key === 'c') return S.layer === 'course' ? closeCourse() : UI.openCourse();
  if (inSheet) return;
  if (e.key === 'p') { e.preventDefault(); return setPhys(BN.open ? null : true); }
  if (e.key === 'f') { e.preventDefault(); return setCond(S.cond === 'cruise' ? 'takeoff' : 'cruise'); }
  if (BN.open && /^[1-5]$/.test(e.key) && !onSlider) { e.preventDefault(); return benchTab(BTABS[+e.key - 1], true); }
  if (e.key === 'e') return setExploded(!S.exploded);
  if (e.key === 'h') return S.exploded ? toast('Heat view needs a running engine.', 2500) : setHeat(!S.heat);
  if (e.key === 'd') return setDetail(!S.detail);
  if (S.exploded && (e.key === '[' || e.key === ']')) { e.preventDefault(); return xDetent(e.key === ']' ? 1 : -1); }
  if (e.key === '0') return resetView();
  if (e.key === '+' || e.key === '=') return zoomStep(1 / 1.15);
  if (e.key === '-') return zoomStep(1.15);
  if (onSlider || onRail || e.shiftKey) return;
  if (S.exploded) { if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !(tg && tg.closest && tg.closest('#xlabs'))) { e.preventDefault(); xStep(e.key === 'ArrowRight' ? 1 : -1, true); } return; }
  if (e.key === 'ArrowRight') { e.preventDefault(); APP.usedArrow = true; if (S.stage === 'stop') return S.stop < 7 ? go(S.stop + 1) : finish(); return go(0); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); if (S.stage === 'stop') return S.stop > 0 ? go(S.stop - 1) : toOverview(); }
}
function trap(e, root) {
  const f = $$('button:not([disabled]),[href],input,[tabindex]:not([tabindex="-1"])', root).filter(x => x.offsetParent !== null || x === D_.activeElement);
  if (!f.length) return; const a = f[0], z = f[f.length - 1];
  if (e.shiftKey && D_.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D_.activeElement === z) { e.preventDefault(); a.focus(); }
}
function routeHash() {
  let h = ''; try { h = location.hash.replace(/^#/, ''); } catch (e) {}
  if (!h) return;
  let m;
  if (h === 'course') UI.openCourse({ view: 'home' });
  else if ((m = h.match(/^module-([a-z])$/i)) && MOD[m[1].toUpperCase()]) UI.openCourse({ view: 'module', k: m[1].toUpperCase() });
  else if ((m = h.match(/^concept-([a-z]\d+)$/i)) && BY[m[1].toLowerCase()]) UI.openCourse({ view: 'concept', id: m[1].toLowerCase() });
  else if ((m = h.match(/^stop-(\d)$/))) { if (APP.introActive) endIntro(true); go(+m[1] - 1); }
}

/* ---------- boot ---------- */
function boot() {
  if (SW.theme === 'light' || SW.theme === 'dark') D_.documentElement.classList.add('theme-' + SW.theme);
  paintIcons(D_);
  const a = app();
  a.classList.toggle('rm', S.reducedMotion); a.classList.toggle('debug', DEBUG);
  computeLayout();
  safe('section', buildSection2D);
  renderRail(); syncLever(); updateProgressUI();
  renderCaption(true);
  computeSafe();
  setSecView(S, true);
  bindUI();
  const firstVisit = !introSeen && SW.nointro !== '1' && SW.intro !== '0' && !PROOF && !S.reducedMotion;
  if (firstVisit) startIntro(); else { a.classList.remove('intro'); }
  a.classList.remove('booting');
  record();
  /* start states from switches */
  if (SW.th != null) setThrottle(clamp(+SW.th / 100, 0, 1)), APP.thS = S.throttle;
  requestAnimationFrame(loop);
  const begin3D = () => {
    if (SW.nogl === '1') return fallback2D('switch');
    if (W_.THREE && W_.THREE.WebGLRenderer) { init3D().then(afterInit).catch(e => { errlog.push('init3D: ' + (e && e.message)); try { console.error(e); } catch (_) {} if (APP.mode !== 'gl' && APP.mode !== 'proof') fallback2D('error'); else afterInit(); }); return; }
    if (W_.__jetCdnFail) return fallback2D('cdn');
    if (!APP.waitT0) APP.waitT0 = now();
    if (now() - APP.waitT0 > 6000) return fallback2D('timeout');
    setTimeout(begin3D, 120);
  };
  const afterInit = () => {
    applyXSwitches(SW);
    if (SW.heat === '1') setHeat(true);
    if (SW.stop != null) { if (APP.introActive) endIntro(true); go(+SW.stop); }
    routeHash();
    physSwitches();
  };
  begin3D();
  if (SW.nogl === '1' || !W_.THREE) { if (SW.stop != null) { if (APP.introActive) endIntro(true); go(+SW.stop); } routeHash(); physSwitches(); }
  syncCond();
  const idle = W_.requestIdleCallback || (f => setTimeout(f, 600));
  idle(() => { PH.warm(); });
}
/* hash switches for the physics pass: cond=cruise, phys=<tab>, pcard=1, units=eng, dt=<K>, exp=<id> */
function physSwitches() {
  if (APP.physSw) return; APP.physSw = true;
  if (SW.dt != null && SW.dt !== '') setDay(+SW.dt);
  if (SW.cond === 'cruise' || SW.cond === 'takeoff') setCond(SW.cond, { silent: true, instant: true, keepLever: SW.th != null });
  if (SW.th != null) { setThrottle(clamp(+SW.th / 100, 0, 1)); APP.thS = S.throttle; }
  if (SW.pcard === '1' && S.stage === 'stop') togglePCard(true, true);
  if (SW.phys) setPhys(SW.phys === '1' ? 'cycle' : SW.phys, { noFocus: true });
  if (SW.exp && EXPS.find(x => x.id === SW.exp.toUpperCase())) startExp(SW.exp.toUpperCase());
}
UI.physCond = () => { BN.key = ''; PC.key = ''; benchTick(true); pcardTick(true); };
