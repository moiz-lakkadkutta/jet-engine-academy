/* ================================================================
   08 the caption: intro, home card, lesson caption, finish card
   ================================================================ */
const INTRO = { t: 0, line3: false, prim: false };
function nextLessonIdx() {
  const dep = Math.max(S.depth, 1);
  for (let i = 0; i < 13; i++) { const id = PATH[i]; if (!isLearned(id) && LT(id).level <= dep + 1) return i; }
  for (let i = 0; i < 13; i++) if (!isLearned(PATH[i])) return i;
  return studioDone() ? 14 : 13;
}
const nextLesson = () => { const i = nextLessonIdx(); return i < 13 ? PATH[i] : i === 13 ? 'studio' : 'tree'; };
function titleOf(i) { return i === 13 ? 'The Studio' : i >= 0 && i < 13 ? LT(PATH[i]).title : ''; }
function homeKind() {
  if (learnedCount() === 13 && studioDone()) return 'done';
  if (learnedCount() === 13) return 'studio';
  if (POS != null || learnedCount() > 0) return 'back';
  return 'first';
}
function introValues(t) {
  /* §2.4: 0–5 s turbojet; 5–9.5 s morph to turbofan; 9.5 line 3; 11 primary */
  const k = clamp((t - 5) / 4.5, 0, 1);
  return { s: lerp(6, 4, easeIO(k)), line3: t >= 9.5, prim: t >= 11, cnt: t >= 2.5 };
}
function introReadouts(t) {
  const M = .8, s = S.s, p = perfAt(s, M), j = perfKey(KEYS_PHYS[6], M);
  const show = t >= 2.5 || t < 0;
  return [{ l: 'Jet speed', v: show ? p.Vj * 3.6 : 0, u: 'km/h', r10: 1 }, { l: 'Fuel for this push', v: show ? 100 * p.tsfc / j.tsfc : 0, u: '%' }];
}
function capIntro() {
  const t = INTRO.t, v = introValues(t), rm = S.reducedMotion;
  const mini = rm ? `<div class="mini"><div>${silhouetteSVG(6, 96, 48)}<span>Turbojet</span></div><div>${silhouetteSVG(4, 96, 48)}<span>Turbofan</span></div></div>` : '';
  return `<div class="capbody ci" id="capbody"><p class="eyebrow">One fire</p><h1 class="h1s" id="introH">${v.line3 || rm ? 'Same fire. Bigger, slower push. 42% less fuel.' : 'This engine throws air backwards at 3,800 km/h.'}</h1>
    <div class="nums" id="nums"></div><p class="thr">Thrust: unchanged</p>
    <p class="line3${v.line3 || rm ? ' on' : ''}" id="line3">Same fire, same push, <b>42% less fuel</b> and a fraction of the noise. The slower jet wins.</p>
    ${mini}<p class="body">That's all thrust is: push air back, get pushed forward. But watch what happens when the same fire gets a bigger fan.</p></div>
    <div class="navrow homeacts" id="introActs" style="${v.prim || rm ? '' : 'visibility:hidden'}"><button class="btn-p" type="button" data-act="start" id="primary"><span>Why? Start here</span> ${ico('chev')}</button><button class="lnk2" type="button" data-act="play">Let me play first</button></div>`;
}
const USE1 = ['What it is for: helicopters, ships and power stations. All shaft, no jet.', 'What it is for: short, slow routes, where a big gentle propeller is unbeatable.', 'What it is for: tomorrow\'s thriftiest airliners, if the noise can be tamed.', 'What it is for: today\'s newest airliners. A gearbox lets the fan turn slowly.', 'What it is for: nearly every airliner flying. Most of the push is cold air.', 'What it is for: fighters. A slim fan that still pushes at supersonic speed.', 'What it is for: Concorde-era speed. Fast, loud and thirsty when slow.', 'What it is for: Mach 3 to 5. Speed itself squeezes the air.', 'What it is for: Mach 5 and beyond. The air never slows below the speed of sound.'];
function capHome() {
  const k = homeKind(), ni = nextLessonIdx(), fb = !S.webgl ? `<p class="fbnote">Showing the flat view: this browser can't draw the 3D engine.</p>` : '';
  let eb, ti, bo, pr, li;
  const atHome = Math.abs(S.s - 4) < .02 && Math.abs(S.mach - .8) < .02;
  if (k === 'first' && atHome) { eb = 'One fire'; ti = 'Same fire. Bigger, slower push. 42% less fuel.'; bo = `<p class="body hb">Every engine you'll ever meet is this one, reshaped. Drag the dial to reshape it yourself, or let me show you why it works.</p>`; pr = ['start', 'Why? Start here']; li = ['path', 'Open the lesson list']; }
  else if (k === 'first') { const kk = Math.round(S.s); eb = 'Free play · ' + detentName(S.mach); ti = Math.abs(S.s - kk) < .05 ? KNAME[kk] : curName(S.s); bo = `<p class="body hb">${esc(USE1[kk])}</p>`; pr = ['start', 'Why? Start here']; li = ['path', 'Open the lesson list']; }
  else if (k === 'back') { const id = PATH[Math.min(ni, 12)]; eb = 'Welcome back'; ti = ni < 13 ? LT(id).title : 'The Studio'; bo = ni < 13 ? `<p class="like hb" style="margin:0 0 14px">${esc(TREE_A[id] ? TREE_A[id][1] : LT(id).hook)}</p>` : `<p class="body hb">Seven missions, from a rescue helicopter to Mach 6.</p>`; pr = ['carry', 'Carry on']; li = ['path', 'Open the lesson list']; }
  else if (k === 'studio') { eb = 'The Studio is open'; ti = 'Choose an engine. Defend it.'; bo = `<p class="body hb">Seven missions, from a rescue helicopter to Mach 6. You know enough now.</p>`; pr = ['studio', 'Open the Studio']; li = ['play', 'Play with the engine']; }
  else { eb = 'Module complete'; ti = 'You can read any engine now'; bo = `<p class="body hb">Next on the map: how air and heat really behave.</p>`; pr = ['tree', 'Back to the knowledge tree']; li = ['play', 'Play with the engine']; }
  const prim = pr[0] === 'tree' ? `<a class="btn-p" id="primary" href="${esc(treeLink('t1'))}" target="_blank" rel="noopener"><span>${pr[1]}</span> ${ico('chev')}</a>` : `<button class="btn-p" type="button" data-act="${pr[0]}" id="primary"><span>${pr[1]}</span> ${ico('chev')}</button>`;
  return `<div class="capbody" id="capbody"><p class="eyebrow">${eb}</p><h1 class="h1s">${esc(ti)}</h1><div class="nums" id="nums"></div>${scoreHTML()}${bo}${fb}</div><div class="navrow homeacts">${prim}<button class="lnk2" type="button" data-act="${li[0]}">${li[1]}</button></div>`;
}
function capFinish() {
  const pts = studioPoints();
  return `<div class="capbody" id="capbody"><p class="eyebrow">${pts >= 14 ? 'One fire · chief engineer' : 'One fire'}</p><h1 class="h1s">Same fire. Nine engines. You know why.</h1><div class="nums" id="nums"></div>
  <p class="body">Thrust is air thrown backwards. It is cheapest when the jet leaves only a little faster than you fly. So slow aircraft want vast, gentle propulsors; fast ones want slim, fierce ones; and the fastest need no machinery at all. Everything else in this module was a consequence.</p>
  </div><div class="navrow homeacts"><a class="btn-p" id="primary" href="${esc(treeLink('t1'))}" target="_blank" rel="noopener"><span>Next: how air and heat behave</span> ${ico('chev')}</a><button class="lnk2" type="button" data-act="play">Keep playing</button></div>`;
}
/* ---------- round 2: the lesson caption is rebuilt so the Try-it card is always whole and in view (P0-5, P0-6) ----------
   Order: eyebrow, title, hook (clamped, "more"), two readouts, the Try-it card with its own controls, the nav row.
   The long body and the scorecard live in the Notebook ("Open the full lesson"). No scroll box on the stage. */
function stepTitle(i, k) { const L = LES[PATH[i]] || {}; return L.steps ? L.steps[k] : ''; }
function capLesson() {
  const i = S.lesson, id = PATH[i], T = LT(id), L = LES[id] || {}, steps = L.steps;
  const lev = LV[T.level].toUpperCase(), act = actOf(i);
  const isLastStep = !steps || S.step >= steps.length - 1;
  const cp = curPart();
  const stepNeeded = cp && (cp.step === S.step || (cp.step == null && cp.minStep == null && isLastStep) || (cp.minStep != null && S.step >= cp.minStep && isLastStep));
  const nextLabel = !isLastStep ? `Next step: ${steps[S.step + 1]}` : `Next: ${titleOf(i + 1)}`;
  const filled = CH.done || (!isLastStep && !stepNeeded);
  const ph = LAY.cls === 'phone';
  const story = (L.body && S.step > 0 && L.body(S.step)) || esc(T.hook);
  const hookCls = L.body && S.step > 0 ? 'hook step' : 'hook';
  const hook = `<div class="${hookCls}" id="hook"><p class="htx" id="htx">${story}</p><button class="hmore" type="button" data-act="hookmore" aria-expanded="false">more</button></div>`;
  const dots = steps && steps.length > 8 ? `<div class="dots many" aria-live="polite"><span class="stepn">${S.step + 1} of ${steps.length}</span><span class="stepbar"><i style="width:${((S.step + 1) / steps.length * 100).toFixed(1)}%"></i></span></div>` : steps ? `<div class="dots" role="group" aria-label="Steps">${steps.map((st, k) => `<button type="button" data-act="step" data-v="${k}" aria-label="Step ${k + 1}: ${esc(st)}"${k === S.step ? ' aria-current="step"' : ''} class="${k < S.step ? 'd' : ''}"><i></i></button>`).join('')}</div>` : '';
  const nq = T.quiz.length;
  const pulse = id === 'a7' && LT('a7').pulse ? `<button class="lnk" type="button" data-act="pulse">${S.swap === 'pulsejet' ? 'Back to the ramjet' : 'Meet the pulse jet'} ${ico('chev')}</button>` : '';
  const full = `<button class="ib fullb" type="button" data-act="openLesson" aria-label="Full lesson: the why, the maths, ${nq} questions" data-tip="Full lesson: the why, the maths, ${nq} questions">${ico('book')}</button>`;
  return `<div class="capbody lesson" id="capbody"><p class="eyebrow">Lesson ${i + 1} of 13${ph ? '' : ' · ' + act} · ${lev}</p><h1 class="h1s">${esc(T.title)}</h1>
    ${hook}${ph ? '' : '<div class="nums" id="nums"></div>'}${chalHTML()}${pulse ? `<div class="deeper">${pulse}</div>` : ''}</div>
    <div class="navrow${steps ? ' hasdots' : ''}"><button class="ib" type="button" data-act="prev" aria-label="Previous" data-tip="Previous">${ico('chevL')}</button>${full}${dots}<button class="${filled ? 'btn-p' : 'btn-o'} nextb" type="button" data-act="next" id="primary"><span>${esc(nextLabel)}</span> ${ico('chev')}</button></div>`;
}
/* fit the caption without a scroll box: collapse the story first, then compact the numbers, then the title.
   The Try-it card is never hidden. On a phone the sheet may grow (up to 66% of the height) to keep it whole. */
/* fit as if the storage-off notice were not there, so it never costs the lesson a line; then give it its room */
function fitCaption() {
  const nt = $('#cap>.stoff'); if (nt) nt.hidden = true;
  fitCap();
  if (nt) { nt.hidden = false; computeLayout(); positionCtx(); }
}
function fitCap() {
  const cap = $('#cap'), cb = $('#capbody'); if (!cap || !cb) return;
  const lv = ['f1', 'f2', 'f3', 'f4', 'f5'];
  cap.classList.remove(...lv);
  if (cap.classList.contains('hookopen')) return;
  const over = () => cb.scrollHeight - cb.clientHeight > 1 || (LAY.cls !== 'phone' && cap.scrollHeight - cap.clientHeight > 1);
  const hk = $('#hook'), ht = $('#htx');
  const clampTest = () => { if (hk && ht) hk.classList.toggle('long', ht.scrollHeight - ht.clientHeight > 2); };
  clampTest();
  if (LAY.cls === 'phone') {
    cap.classList.add('fitting'); APP.sheetGrow = 0; computeLayout();
    for (let k = 0; k < 2 && over(); k++) { cap.classList.add(lv[k]); clampTest(); }
    if (over()) cap.classList.add('f3');
    let tries = 0;
    while (over() && tries < 8) { tries++; APP.sheetGrow = Math.min(LAY.sheetMax, LAY.sheetH + (cb.scrollHeight - cb.clientHeight) + 6) - LAY.sheetBase; computeLayout(); if (LAY.sheetH >= LAY.sheetMax - 1) break; }
    if (over()) {   /* f5 hides the story: shrink the sheet back to the smallest height that still holds the rest */
      cap.classList.add('f5'); APP.sheetGrow = 0; computeLayout(); tries = 0;
      while (over() && tries < 8) { tries++; APP.sheetGrow = Math.min(LAY.sheetMax, LAY.sheetH + (cb.scrollHeight - cb.clientHeight) + 6) - LAY.sheetBase; computeLayout(); if (LAY.sheetH >= LAY.sheetMax - 1) break; }
    }
    clampTest(); void cap.offsetHeight; cap.classList.remove('fitting');
    if (APP.sheetGrowLast !== APP.sheetGrow) { APP.sheetGrowLast = APP.sheetGrow; computeSafe(); }
    return;
  }
  for (let k = 0; k < lv.length && over(); k++) { cap.classList.add(lv[k]); clampTest(); }
}
function renderCaption() {
  const ci = $('#capin'); if (!ci) return;
  if (LAY.cls === 'phone' && APP.lastStage !== S.stage) { APP.lastStage = S.stage; computeLayout(); }
  let html;
  const sc = ($('#capbody') || {}).scrollTop || 0;
  if (S.stage === 'intro') html = capIntro();
  else if (S.stage === 'finish') html = capFinish();
  else if (S.stage === 'lesson' && S.lesson === 13) html = studioCaption();
  else if (S.stage === 'lesson') html = capLesson();
  else html = capHome();
  const key = LAY.cls + (LAY.narrow ? 'n' : '') + html;
  if (ci.dataset.k === key) return;
  ci.dataset.k = key; RO.list = []; ci.innerHTML = html;
  $('#cap').classList.toggle('lescap', S.stage === 'lesson' && S.lesson < 13);
  if (LAY.cls === 'pane' && !LAY.narrow) splitPane();
  $('#cap').classList.remove('hookopen');
  const cb = $('#capbody'); if (cb && APP.keepCapScroll) cb.scrollTop = sc; APP.keepCapScroll = false;
  updateReadoutsNow(true); updateScore();
  bindWidgets();
  ctxPill();
  fitCaption();
  fitDots();
  computeSafe();
  chromeLevel();
}
/* 44 px step dots sit inline between Book and Next. When that cuts the Next label short they move to a row of their own,
   as long as the caption overflows no further and keeps its story (the last fit level hides it); otherwise they stay inline on a tighter pitch */
const capOver = () => { const cb = $('#capbody'), cap = $('#cap'); return cb ? Math.max(0, cb.scrollHeight - cb.clientHeight, cap.scrollHeight - cap.clientHeight) : 0; };
function fitDots() {
  const nr = $('.navrow.hasdots'), cap = $('#cap'), cb = $('#capbody');
  if (!nr || !cap || !cb || LAY.cls === 'phone' || nr.querySelector('.dots.many')) return;
  const sp = nr.querySelector('.nextb span'); if (!sp || sp.scrollWidth <= sp.clientWidth + 1) return;
  const was = capOver(), hid = cap.classList.contains('f5');
  const worse = () => { fitCaption(); return capOver() > was + 1 || (!hid && cap.classList.contains('f5')); };
  nr.classList.add('dotrow');
  if (worse()) { tightDots(nr); return; }
  /* the Try-it card can grow and the window can shrink after this: give the row back before the card covers the dots */
  if (!W_.ResizeObserver) return;
  const ro = new ResizeObserver(() => { if (!nr.isConnected) ro.disconnect(); else if (capOver() > was + 1 && worse()) { ro.disconnect(); tightDots(nr); } });
  ro.observe(cap); ro.observe(cb); const tr = $('.try', cb); if (tr) ro.observe(tr);
}
function tightDots(nr) { nr.classList.remove('dotrow'); nr.classList.add('tight'); fitCaption(); }
function splitPane() {
  const cb = $('#capbody'); if (!cb) return;
  const h = D_.createElement('div'), a = D_.createElement('div'), b = D_.createElement('div'); h.className = 'c0'; a.className = 'c1'; b.className = 'c2';
  if (cb.classList.contains('lesson') && cb.querySelector('.try')) {   /* round 2: story and numbers on the left, the Try-it card on the right */
    Array.from(cb.children).forEach(el => { if (el.matches('.try')) b.appendChild(el); else a.appendChild(el); });
    cb.classList.add('split', 'les'); cb.append(a, b); return;
  }
  Array.from(cb.children).forEach(el => { if (el.matches('.eyebrow, .h1s')) h.appendChild(el); else if (el.matches('.nums, .mini, .line3, .thr, .reqs, .chal, .try, .wg, .flyl, .opts')) a.appendChild(el); else b.appendChild(el); });
  cb.classList.add('split'); cb.append(h, a, b);
  const ha = cb.parentElement && cb.parentElement.querySelector(':scope > .navrow.homeacts'); if (ha && S.stage !== 'intro') { ha.classList.add('inpane'); a.appendChild(ha); }
}
function readoutsFor() {
  if (S.stage === 'intro') return introReadouts(INTRO.t);
  if (S.stage === 'lesson' && S.lesson < 13) { const L = LES[PATH[S.lesson]]; if (L && L.ro) { try { const r = L.ro(CH.d); return LAY.cls === 'phone' ? r : r.slice(0, 2).map(x => Object.assign({}, x, { sm: 0 })); } catch (e) { return []; } } }
  if (S.stage === 'lesson' && S.lesson === 13) return studioReadouts();
  const p = APP.perf || perfAt(S.s, S.mach, { core: S.core }), j = perfKey(KEYS_PHYS[6], S.mach, { core: S.core });
  if (S.s < .5) return [{ l: 'Shaft power', v: (p.shaftkW || 0) * coreFlow(S.mach) / 1000, u: 'MW', dec: 1 }, { l: 'Fuel energy reaching the shaft', v: p.f > 0 ? p.shaftkW * 1000 / (p.f * 43e6) * 100 : 0, u: '%' }];
  return [{ l: 'Jet speed', v: p.Fs > 0 ? p.Vj * 3.6 : 0, u: 'km/h', r10: 1 }, p.Fs > 0 && !(j.Fs > 0) ? { l: 'Push per kg of fuel (a turbojet: none)', txt: fmtN(p.ppf / 1000), u: '' } : { l: 'Fuel per push', txt: p.Fs > 0 ? String(pct(p.tsfc / j.tsfc)) : 'no push', u: p.Fs > 0 ? '% of a turbojet' : '' }];
}
function updateReadoutsNow(force) {
  const list = readoutsFor().map(r => r.r10 && r.v != null ? Object.assign({}, r, { v: r10(r.v) }) : r);
  if (force) RO.list = [];
  setReadouts(list);
}
/* context pill (§3.1 E) */
function ctxPill() {
  const c = $('#ctx'); let html = '';
  const s = S.s, inStudio = S.stage === 'lesson' && S.lesson === 13;
  if (S.rail === 'time') html = `<button type="button" data-act="family">Family line</button>`;
  else if (inStudio) html = studioPills();
  else if (S.stage === 'lesson') html = '';
  else if (S.stage === 'lesson' && PATH[S.lesson] === 'a7' && S.step === 0 && Math.abs(s - 7) < .3) html = `<button type="button" data-act="ignite" aria-pressed="${S.ignite}">Ignite</button>`;
  else if (s >= 4.6 && s <= 5.4) html = `<button type="button" data-act="reheat" aria-pressed="${S.reheat}">Reheat: ${S.reheat ? 'on' : 'off'}</button>`;
  else if (s <= .4) html = `<button type="button" data-act="load">Driving: ${S.load === 'none' ? 'nothing' : S.load}</button>`;
  if (c.dataset.k !== html) { c.dataset.k = html; c.innerHTML = html; }
  c.classList.toggle('on', !!html && S.stage !== 'intro');
  positionCtx();
}
function positionCtx() {
  const c = $('#ctx'); if (!c.classList.contains('on')) return;
  const rail = $('#rail').getBoundingClientRect(), app = $('#app').getBoundingClientRect();
  const hx = S.rail === 'time' ? xOfYear(S.year) : xOfS(S.s);
  let x = clamp(rail.left - app.left + hx, 90, LAY.W - 90);
  if (S.rail === 'time') x = LAY.cls === 'phone' ? (c.offsetWidth || 110) / 2 + 12 : LAY.W - (c.offsetWidth || 130) / 2 - 16;   /* round 2: a fixed home, clear of the handle's label */
  let y = rail.top - app.top - 44 - 4;
  if (LAY.cls === 'phone' && $('#cap>.stoff')) y = LAY.H - LAY.sheetH - 30;   /* the notice sits between the sheet's edge and the rail: stay above the sheet */
  /* never over the peak label: step to its side, or above it */
  const pb = RAIL.pkBox, cw = c.offsetWidth || 160;
  if (pb && LAY.cls !== 'phone' && !$('#app').classList.contains('no-chart')) {
    const L = rail.left - app.left + pb.x0 - 8, R = rail.left - app.left + pb.x1 + 8;
    if (x + cw / 2 > L && x - cw / 2 < R) { const toL = L - cw / 2, toR = R + cw / 2; if (Math.abs(toL - x) <= Math.abs(toR - x) && toL > cw / 2 + 8) x = toL; else if (toR < LAY.W - cw / 2 - 8) x = toR; else y -= 30; }
  }
  if (S.rail === 'time' && LAY.cls === 'pane') { x = (c.offsetWidth || 130) / 2 + 24; y = LAY.safe.y + 54; }   /* pane: the caption fills the space above the rail */
  /* centred by hand on whole pixels: a translate(-50%) of a fractional width put the label on a sub-pixel phase that
     changed from run to run; a ResizeObserver re-centres it when its width changes (a web font arriving, new pill text) */
  c.style.left = Math.round(x - c.getBoundingClientRect().width / 2) + 'px'; c.style.top = Math.round(y - (LAY.cls === 'phone' ? 24 : 8)) + 'px';
  if (!APP.ctxRO && W_.ResizeObserver) { APP.ctxRO = new ResizeObserver(() => positionCtx()); APP.ctxRO.observe(c); }
}
function bindWidgets() {
  const on = (sel, f) => { const el = $(sel); if (el) el.addEventListener('input', f); };
  on('#w_m', e => { CH.d.m = +e.target.value; $('#w_mo').textContent = fmtN(CH.d.m) + ' kg/s'; updateReadoutsNow(); updateChal(); });
  on('#w_v', e => { CH.d.v = +e.target.value / 3.6; $('#w_vo').textContent = kmhOf(CH.d.v) + ' km/h'; updateReadoutsNow(); updateChal(); });
  on('#w_mach', e => { if (LESSON_LOCK()) { syncLever(); return; } setMach(machOfU(+e.target.value / 1000)); syncLever(); });
  on('#w_thr', e => { CH.d.thr = +e.target.value; $('#w_thro').textContent = CH.d.thr + '%'; updateChal(); });
  on('#w_opr', e => { A8W.opr = +e.target.value; $('#w_opro').textContent = A8W.opr; const c = a8Calc(); CH.d.eta = c.eta; CH.d.Tex = c.Tex; updateChal(); });
  ['n1', 'nA', 'nB', 'nM'].forEach(k => on('#w_' + k, e => { A11W[k] = +e.target.value; $('#w_' + k + 'o').textContent = fmtN(A11W[k]) + ' rpm'; a11Update(); }));
}
