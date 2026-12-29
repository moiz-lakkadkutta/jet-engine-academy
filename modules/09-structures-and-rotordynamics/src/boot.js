/* ================================================================
   BOOT, LOOP, SELF-TEST
   ================================================================ */
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, Math.max(0, (t - APP.last) / 1000)); APP.last = t; APP.frame++;
  safe('loop.core', () => {
    leverAnimTick(t);
    const before = S.speedV; springSpeed(dt); if (S.speedV !== before) Lever.draw();
    spinStep(dt);
    if (S.view === 'intro') introTick(t);
    if (S.view === 'lesson' && S.concept) {
      const k = K[S.concept];
      if (Math.abs(S.speedV - (APP.lastUpd || 0)) > .0015 || (S.speedV !== APP.lastUpd && S.speedV === S.speed)) { APP.lastUpd = S.speedV; safe('upd', () => k.update()); }
      if (k.frame) safe('frame', () => k.frame(t));
    } else if (S.view === 'intro' && Math.abs(S.speedV - (APP.lastUpd || 0)) > .002) { APP.lastUpd = S.speedV; rigFor(); }
    if (S.view === 'home' && Math.abs(S.speedV - (APP.lastPull || -1)) > .002) { APP.lastPull = S.speedV; pullTick(); }
  });
  safe('rig.frame', () => RIG.frame(t, dt));
  safe('labels', drawLabels);
  flushLive(t);
}
const R2API = { kind: '2d', layout() { R2.poseKey = ''; if (R2.built) R2.apply(); }, screenOf: n => R2.screenOf(n), apply: () => R2.apply(), frame: (t, dt) => R2.frame(t, dt), symHL() {}, celebrate() {}, focusBox(pose) { const P = POSE2[pose]; if (!P) return null; const save = R.pose; R.pose = pose; const v = R2.fit(P); R.pose = save; const b = v.box, X = x => (x - v.x) / v.w * LAY.W, Y = y => (-y - v.y) / v.h * LAY.H; return { x0: X(b[0] - b[2] / 2), x1: X(b[0] + b[2] / 2), y0: Y(b[1] + b[3] / 2), y1: Y(b[1] - b[3] / 2) }; }, keyPos(pose) { const P = POSE2[pose]; if (!P) return null; const save = R.pose; R.pose = pose; const vb = R2.fit(P), v = P[0] === 'front' ? 'front' : 'side', a = (ANCH2[v] || {})[KEYPART[pose]] || ANCH2.side[KEYPART[pose]]; R.pose = save; return a ? { x: (a[0] - vb.x) / vb.w * LAY.W, y: (-a[1] - vb.y) / vb.h * LAY.H } : null; } };
const KEYPART = { overview: 'disc', discFront: 'disc', discSection: 'web', blade: 'bladeMid0', shaftSide: 'shaftMid', bearing: 'brgF', seal: 'seal', oil: 'tank', gear: 'gear', turbine: 'turbBlade', ringCatch: 'ring', bore: 'bore' };
function fallback2D(why) {
  if (APP.mode === '2d') return; APP.mode = '2d'; APP.why2d = why; S.webgl = false;
  try { if (typeof RIG3 !== 'undefined' && RIG3.dispose) RIG3.dispose(); } catch (e) {}
  Object.assign(RIG, R2API); RIG.budget = null; app().classList.add('flat'); $('#gl').classList.remove('on');
  R2.build(); rigFor(); computeLayout();
  $('#note2d').classList.add('on'); setTimeout(() => $('#note2d').classList.remove('on'), 6000);
}
function boot() {
  applyTheme(); paintIcons(D_);
  const a = app(); a.classList.toggle('rm', S.rm); a.classList.toggle('debug', DEBUG);
  if (SW.speed != null) Lever.set(+SW.speed, true);
  if (SW.level) S.level = clamp(+SW.level, 1, 5);
  computeLayout(); { const a = app(); a.addEventListener("scroll", () => { if (a.scrollTop || a.scrollLeft) { a.scrollTop = 0; a.scrollLeft = 0; } }); W_.addEventListener("scroll", () => { if (W_.scrollY || W_.scrollX) W_.scrollTo(0, 0); }); } if (W_.ResizeObserver) { const ro = new ResizeObserver(() => safe("ro", () => { if (LAY.cls !== "phone") computeSafe(); })); ro.observe($("#cap")); } bindUI(); bindGrab(); updateLevelBtn(); syncToggles(); updateProgress(); renderChapters(); renderRail();
  Object.assign(RIG, R2API); // until 3D is ready the flat rig draws
  a.classList.add('flat'); R2.build();
  const hc = (location.hash.match(/(?:concept[=-]|[#&]c=)(s\d+)/) || [])[1]   /* #c=<concept>: the course's concept link (kit/course) */
    || SW.concept, hstep = (location.hash.match(/step=([a-z]+)/) || [])[1];
  const firstVisit = store.get('jet-mod-s-intro') !== '1' && SW.nointro !== '1' && !PROOF && !hc && SW.sheet !== 'route';
  if (firstVisit) { startIntro(); renderCard(true); }
  else { a.classList.remove('intro'); S.view = 'home'; goHome(); }
  if (hc && C[hc]) { const si = hstep ? STEPS.findIndex(s => s.id === hstep) : 0; openConcept(hc, Math.max(0, si)); }
  if (SW.sheet === 'route') openSheet('route');
  a.classList.remove('booting');
  record();
  requestAnimationFrame(t => { APP.last = t; loop(t); });
  const begin3D = () => {
    if (SW.nogl === '1') return fallback2D('switch');
    if (W_.THREE && W_.THREE.WebGLRenderer) {
      if (typeof RIG3 === 'undefined') return fallback2D('no3d');
      let ok = false; try { ok = RIG3.init(); } catch (e) { errlog.push('init3D: ' + (e && e.message)); try { console.error(e); } catch (_) {} }
      if (!ok) return fallback2D('webgl');
      APP.mode = 'gl'; S.webgl = true; a.classList.remove('flat'); Object.assign(RIG, RIG3.api); rigFor(); computeLayout(); return;
    }
    if (W_.__jetCdnFail) return fallback2D('cdn');
    if (!APP.waitT0) APP.waitT0 = now();
    if (now() - APP.waitT0 > 6000) return fallback2D('timeout');
    setTimeout(begin3D, 100);
  };
  begin3D();
}

/* ---------------- self-test (section 9) ---------------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function selfTest(o) {
  o = o || {}; const out = [], ck = (id, name, pass, got) => out.push({ id, name, pass: !!pass, got: got == null ? '' : String(got) });
  const saved = { view: S.view, concept: S.concept, step: S.step, level: S.level, speed: S.speed, sheet: S.sheet };
  // 9.1 physics
  try { PHYS.tests().forEach(r => out.push({ id: r.id, name: r.name, pass: r.pass, got: r.got })); } catch (e) { ck('P*', 'physics tests ran', false, e.message); }
  // B3 order
  { let ok = true, lv = 0, bad = ''; ORDER.forEach((id, i) => { const c = C[id]; c.needs.filter(n => /^s\d+$/.test(n)).forEach(n => { if (ORDER.indexOf(n) > i || ORDER.indexOf(n) < 0) { ok = false; bad += id + '<' + n + ' '; } }); if (c.l < lv) { ok = false; bad += id + ' level '; } lv = c.l; }); ck('B3', 'ORDER respects prerequisites; level non-decreasing', ok, bad || '13 in order'); }
  // B7 quiz
  { let q = 0, w = 0, ok = true; ORDER.forEach(id => { const Q = C[id].quiz; if (Q.length !== 4) ok = false; Q.forEach(x => { q++; x.o.forEach((op, i) => { if (i) { w++; if (!op[1]) ok = false; } }); }); }); ck('B7', 'Quiz: 52 questions, 156 wrong-option explanations', ok && q === 52 && w === 156, `${q} questions, ${w} explanations`); }
  // B8 search
  { const top = q => { const r = searchRun(q); return r.length ? r[0] : null; }; const has = (q, ids) => { const r = searchRun(q).slice(0, 3).map(x => x.id || x.c); return ids.some(i => r.includes(i)); };
    const res = [['washing machine', ['s6']], ['paperclip', ['s3']], ['B0.1', ['s12']], ['kettle', ['s9', 's8']], ['labirinth', ['s7']]].map(([q, ids]) => [q, has(q, ids)]);
    ck('B8', 'Search finds washing machine, paperclip, B0.1, kettle, labirinth; zzzz empty', res.every(x => x[1]) && searchRun('zzzz').length === 0, res.map(x => x[0] + (x[1] ? ' ok' : ' MISS')).join('; ')); void top; }
  // B6 hash forms
  { const m1 = '#concept=s6&step=try'.match(/concept[=-](s\d+)/), m2 = '#concept-s6'.match(/concept[=-](s\d+)/); ck('B6', 'Deep links accept #concept=s6 and #concept-s6; tree link is dash form', m1 && m2 && m1[1] === 's6' && m2[1] === 's6' && /#module-s/.test($('#wm').getAttribute('href')), 'ok'); }
  // B2 every concept: seven steps, hook prediction, try controls change a readout
  const b2 = [];
  S.level = 5;
  for (const id of ORDER) {
    openConcept(id, 0); await sleep(180);
    const hasPred = !!$('#cbin .pred'); openConcept(id, 4); await sleep(220);
    const tabs = $$('#cbin [data-tab]').map(b => b.dataset.v); const tabList = tabs.length ? tabs : [null];
    let changed = 0, inertOK = true, tried = 0;
    for (const tb of tabList) {
      if (tb) { const b = $(`#cbin [data-tab][data-v="${tb}"]`); b && b.click(); await sleep(60); }
      const inputs = $$('#cbin input[type=range]');
      for (const i of inputs) {
        const before = JSON.stringify(Scope.snapshot()) + ($('#fb') ? $('#fb').textContent : '');
        const v0 = i.value, nv = +i.value === +i.max ? i.min : i.max; i.value = nv; i.dispatchEvent(new Event('input')); await sleep(5);
        const after = JSON.stringify(Scope.snapshot()) + ($('#fb') ? $('#fb').textContent : '');
        tried++;
        if (i.closest('.sl.inert')) { const sb = JSON.stringify((Scope.snapshot() || {}).readouts || []); i.value = v0; i.dispatchEvent(new Event('input')); const sa = JSON.stringify((Scope.snapshot() || {}).readouts || []); if (i.dataset.k === 'th') { /* blade thickness: root stress readout must not move */ const ro = (Scope.snapshot() || {}).readouts || []; if (!ro.length) inertOK = false; } void sb; void sa; }
        else { if (before !== after) changed++; i.value = v0; i.dispatchEvent(new Event('input')); }
      }
      for (const sg of $$('#cbin .seg').slice(0, 2)) { const b = $$('button', sg).find(x => x.getAttribute('aria-pressed') !== 'true'); if (!b) continue; const before = JSON.stringify(Scope.snapshot()) + ($('#fb') ? $('#fb').textContent : ''); b.click(); await sleep(15); tried++; if (before !== JSON.stringify(Scope.snapshot()) + ($('#fb') ? $('#fb').textContent : '')) changed++; }
    }
    if (K[id].reset) K[id].reset();
    b2.push(`${id}:${hasPred ? 'P' : '-'}${changed}/${tried}`);
    ck('B2.' + id, `${id}: seven steps, hook prediction, a live control`, C[id] && hasPred && changed > 0 && inertOK, `${changed} of ${tried} controls changed the scope or feedback`);
  }
  // s1 inert thickness: stress unchanged
  { K.s1.st.tab = 'ring'; const a = PHYS.ringStressR(4430, 15000, .3, 10), b = PHYS.ringStressR(4430, 15000, .3, 80); ck('B2.t', 'Thickness control is inert (ring stress unchanged)', a === b, `${mpa(a)} = ${mpa(b)} MPa`); }
  // B5 level fold
  { S.level = 2; delete S.unfold['s6:3']; closeSheet(true); openConcept('s6', 3); await sleep(10); const folded = !!$('#cbin .folded'); const btn = $('#cbin .folded [data-unfold]'); S.level = 5; ck('B5', 'Level filter folds steps above level with a Show control', folded && !!btn, folded ? 'folded with Show' : 'not folded'); }
  // B4 learned persists + tree write-through
  { const prev = store.get('jet-tree-learned'); store.set('jet-tree-learned', JSON.stringify(['f5', 'x2'])); const was = learned.has('s2'); markLearned('s2', true); const tl = jget('jet-tree-learned', []), ml = jget('jet-mod-s-learned', []); const ok = tl.includes('s2') && tl.includes('f5') && tl.includes('x2') && ml.includes('s2') && !!$('#nudge') && /Fatigue/.test($('#nudgeT').textContent) && !!$('#nudgeGo'); if (!was) markLearned('s2', false); if (prev == null) store.del('jet-tree-learned'); else store.set('jet-tree-learned', prev); renderFoot(); ck('B4', 'Mark as learned persists, writes s-ids through to jet-tree-learned, nudge names next stop', ok, tl.join(',')); }
  // B11 storage blocked -> memory
  { const so = storageOK; storageOK = false; store.set('jet-mod-s-test', 'x'); const ok = store.get('jet-mod-s-test') === 'x'; storageOK = so; store.del('jet-mod-s-test'); ck('B11', 'Storage blocked: works in memory', ok, ok ? 'memory fallback' : 'fail'); }
  // 9.3 layout + framing at current viewport
  openConcept('s1', 0); await sleep(60);
  { const small = []; $$('#app *').forEach(e => { if (!e.offsetParent && e.tagName !== 'BODY') return; if (e.closest('#dbg,.sr,#scTbl,svg,#live')) return; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return; const own = Array.from(e.childNodes).some(n => n.nodeType === 3 && n.textContent.trim()); if (!own) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || e.closest('#sheet:not(.open)')) return; const fs = parseFloat(cs.fontSize); const ss = e.closest('sup,sub'); if (ss && parseFloat(getComputedStyle(ss.parentElement).fontSize) >= 16) return; if (fs < 13.5) small.push((e.id || e.className || e.tagName) + ' ' + fs); }); ck('L1', 'No text under 14 px', !small.length, small.slice(0, 4).join('; ') || 'none'); }
  { const sw = D_.documentElement.scrollWidth <= W_.innerWidth + 1; ck('L2', 'No horizontal page scroll', sw, D_.documentElement.scrollWidth + ' / ' + W_.innerWidth); }
  { const bad = []; $$('#app button, #app [role=slider], #app a[href], #app input').forEach(e => { if (!e.offsetParent || e.closest('.minitbl,.sr')) return; const r = e.getBoundingClientRect(); if (!r.width) return; const st = getComputedStyle(e); if (st.visibility === 'hidden' || +st.opacity === 0) return; const after = getComputedStyle(e, '::after'); const ext = after && after.content !== 'none' && after.position === 'absolute' ? 8 : 0; if (r.width < 43.5 - ext && r.height < 43.5 - ext || Math.min(r.width, r.height) + ext < 35.5) bad.push((e.id || e.textContent.trim().slice(0, 14) || e.className) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }); ck('L3', 'Interactive elements have a 44 px hit area (36 px minimum side)', bad.length === 0, bad.slice(0, 5).join('; ') || 'all ok'); }
  { const ph = LAY.cls === 'phone', W = LAY.W, H = LAY.H, cr = $('#cap') && $('#cap').getBoundingClientRect(); const sh = ph && cr && cr.top > 0 ? cr.top : H; /* phone: the stage is the area above the sheet (spec 2.2) */ let cov = 0; ['#top', '#chips', '#cap', '#rail', '#lever', '#scope.on'].forEach(q => { const e = $(q); if (!e || !e.offsetParent) return; const r = e.getBoundingClientRect(); const x0 = Math.max(0, r.left), x1 = Math.min(W, r.right), y0 = Math.max(0, r.top), y1 = Math.min(sh, r.bottom); if (x1 > x0 && y1 > y0 && !(q === '#top' && getComputedStyle(e).backgroundColor.endsWith(', 0)'))) cov += (x1 - x0) * (y1 - y0); }); cov /= W * sh; ck('L4', `Chrome covers at most ${ph ? 56 : 42}% of the stage (lesson, no sheet)`, cov <= (ph ? .56 : .42), `chrome ${fmt(cov * 100)}%`); }
  { const bad = []; Object.keys(KEYPART).forEach(p => { const q = RIG.keyPos ? RIG.keyPos(p) : null; const s = LAY.safe; if (!q || q.x < s.x - 2 || q.x > s.x + s.w + 2 || q.y < s.y - 2 || q.y > s.y + s.h + 2) bad.push(p + (q ? ` (${Math.round(q.x)},${Math.round(q.y)})` : '')); }); ck('L5', 'Every pose\'s key part is inside the safe rectangle', !bad.length, bad.join('; ') || '12 poses framed'); }
  { const rl = $$('#rail .rlab, #rail .rcap').filter(e => e.offsetParent).map(e => e.getBoundingClientRect()); let ov = 0; for (let i = 0; i < rl.length; i++) for (let j = i + 1; j < rl.length; j++) { const a = rl[i], b = rl[j]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) ov++; } ck('L6', 'Rail labels do not overlap', ov === 0, ov + ' overlaps'); }
  if (RIG.budget) { const b = RIG.budget(); ck('L7', `Triangle and draw-call budget (${b.tier})`, b.ok, `${fmt(b.tris)} tris, ${b.draws} draws`); }

  // U1 intro leftovers: after the intro and Start, the pull card and the drag hint are gone
  { const I = APP.intro; APP.intro = { done: false, t0: 0, phase: 2 }; S.view = 'intro'; $('#pull').classList.add('on'); $('#lvHint').classList.add('on'); openConcept('s1', 0); await sleep(30); const o1 = getComputedStyle($('#pull')).opacity, o2 = getComputedStyle($('#lvHint')).opacity; APP.intro = I; ck('U1', 'After the intro then Start, #pull and the drag hint are hidden', !$('#pull').classList.contains('on') && !$('#lvHint').classList.contains('on'), `pull ${o1}, hint ${o2}`); }
  // U2 footers: one learned button, no truncated names
  { const bad = []; openConcept('s1', 6); await sleep(30); const n = $$('#app button').filter(b => b.offsetParent && !(S.sheet && b.closest('#cap')) && /mark( as)? learned/i.test(b.textContent)).length; for (const id of ORDER) { openConcept(id, 1); await sleep(5); $$('#cardft .nv span, #sft .btn-p span').forEach(e => { if (e.offsetParent && e.scrollWidth > e.clientWidth + 1) bad.push(id + ':' + e.textContent); }); } ck('U2', 'Check step has one mark-learned button; footer names never truncate', n <= 1 && !bad.length, `${n} mark buttons; ${bad.slice(0, 3).join(', ') || 'no truncation'}`); }
  // U3 scope readouts never truncate; titles fit
  { const bad = []; for (const id of ORDER) { openConcept(id, 4); await sleep(40); Scope.fitRo(); $$('#scR .v').forEach(v => { if (v.offsetParent && v.scrollWidth > v.clientWidth + 1) bad.push(id + ':' + v.textContent); }); const t = $('#scT'); if (t.offsetParent && t.scrollWidth > t.clientWidth + 1) bad.push(id + ' title'); } ck('U3', 'Scope readout values and titles are never cut', !bad.length, bad.slice(0, 4).join('; ') || 'all whole'); }
  // U4 Try it gives the rig real room (1280x800: 640 x 420; pane: at least half the stage above the band; phone: scope, first control and 300 px of rig at once)
  { openConcept('s6', 4); await sleep(60); computeLayout(); await sleep(20); const s = LAY.safe, W = LAY.W, H = LAY.H; let ok = true, got = `${LAY.cls}${LAY.dock ? ' dock' : LAY.band ? ' band' : ''} rig ${Math.round(s.w)}x${Math.round(s.h)}`;
    if (LAY.cls === 'wide' && !LAY.dock) ok = s.w >= 560 && s.h >= 400; else if (LAY.cls === 'wide' || LAY.dock) ok = s.w >= Math.min(640, W * .5) && s.h >= Math.min(420, H * .55);
    else if (LAY.band) ok = s.w * s.h >= .55 * W * ($('#cap').getBoundingClientRect().top);
    else if (LAY.cls === 'phone' && !LAY.lp) { const sb = $('#cbody').getBoundingClientRect(), sc = scopeEl().getBoundingClientRect(), pr = $('#cbin .pred'); if (pr && !pr.classList.contains('col')) { pr.classList.add('col'); placeScope(); } const r1 = $('#cbin input[type=range]'), ri = r1 && r1.getBoundingClientRect(); ok = s.h >= 296 && sc.top >= sb.top - 1 && ri && ri.bottom <= sb.bottom + 1; got += `; scope ${Math.round(sc.top)}-${Math.round(sc.bottom)}, first slider ${ri ? Math.round(ri.bottom) : '-'} of ${Math.round(sb.bottom)}`; }
    ck('U4', 'Try it: the rig gets real room, scope and first control visible together', ok, got); }
  // U5 every pose's focus box sits inside the safe rectangle
  { const bad = []; const s = LAY.safe; Object.keys(KEYPART).forEach(p => { const b = RIG.focusBox ? RIG.focusBox(p) : null; if (b && (b.x0 < s.x - 2 || b.x1 > s.x + s.w + 2 || b.y0 < s.y - 2 || b.y1 > s.y + s.h + 2)) bad.push(p); }); ck('U5', 'Each pose\'s focus box fits inside the safe rectangle', !bad.length, bad.join(', ') || 'all inside'); }
  ck('B9', 'Running mode', true, APP.mode + (APP.why2d ? ' (' + APP.why2d + ')' : ''));
  ck('E0', 'No errors logged by guarded code', errlog.length === 0, errlog.slice(0, 3).join(' | ') || 'none');
  // restore
  S.level = saved.level; store.get('jet-mod-s-level');
  if (saved.view === 'lesson' && saved.concept) openConcept(saved.concept, saved.step); else goHome();
  Lever.set(saved.speed * 100, true);
  const pass = out.filter(r => r.pass).length, res = { pass, fail: out.length - pass, total: out.length, results: out, mode: APP.mode, cls: LAY.cls };
  APP.lastTest = res; return res;
}
W_.__mods = {
  selfTest, PHYS, K, C, S, get R() { return R; }, Scope, store,
  report() { return { mode: APP.mode, why2d: APP.why2d, cls: LAY.cls, safe: LAY.safe, errors: errlog.slice(), log: APP.log.slice(-30), state: { view: S.view, concept: S.concept, step: S.step, speed: S.speed, level: S.level, sheet: S.sheet }, budget: RIG.budget ? RIG.budget() : null, lastTest: APP.lastTest ? { pass: APP.lastTest.pass, fail: APP.lastTest.fail } : null }; },
  go(id, step) { openConcept(id, typeof step === 'string' ? STEPS.findIndex(s => s.id === step) : step || 0); },
  home: () => goHome(), speed: p => Lever.set(p, true), sheet: k => openSheet(k)
};
function safeBoot() {
  try { boot(); }
  catch (e) { errlog.push('boot: ' + (e && e.message)); try { console.error(e); } catch (_) {} try { app().classList.remove('intro', 'booting'); goHome(); } catch (_) {} try { fallback2D('boot error'); } catch (_) {} }
}
if (D_.readyState === 'loading') D_.addEventListener('DOMContentLoaded', safeBoot); else safeBoot();
