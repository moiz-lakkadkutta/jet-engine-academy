/* ================================================================
   LESSON: the sheet, its detents, the seven parts, quizzes, tasks,
   the flight list, and navigation between states.
   ================================================================ */
if (!PROG.seen || typeof PROG.seen !== 'object') PROG.seen = {};
const partLevel = (s, p) => p === 'hook' || p === 'intuition' || p === 'check' || p === 'try' ? 1 : p === 'engine' ? 2 : p === 'deeper' ? Math.max(4, s.level) : s.level;
let SH = { mode: null, stop: null, spyLock: 0 };

/* ---------- sheet detents ---------- */
function setSheet(d, opts) {
  opts = opts || {};
  const L = APP.lay;
  if (L === 'wide' && (d === 'peek' || d === 'half' || d === 'full')) d = 'docked';
  if (L !== 'wide' && d === 'docked') d = 'half';
  S.sheet = d;
  const sh = $('#sheet'), A = app();
  ['closed', 'peek', 'half', 'full', 'docked'].forEach(k => { sh.classList.toggle('sh-' + k, k === d); A.classList.toggle('sh-' + k, k === d); });
  $('#shTab').setAttribute('aria-label', d === 'closed' ? 'Show the lesson' : 'Hide the lesson');
  $('#shTab').setAttribute('aria-expanded', d !== 'closed');
  $('#shGrab').setAttribute('aria-label', 'Lesson panel: ' + d + '. Press to change size; arrow keys up and down.');
  if (L === 'wide' && S.stage === 'stop') { if (d === 'closed') capStopWide(); }
  layout();
  if (W_.SCN && SCN.ready) SCN.refit(opts.instant);
  if (W_.SCH) SCH.layout();
  APP.paused = d === 'full';
}
function stepSheetDown() {
  if (APP.lay === 'wide') return setSheet('closed');
  if (S.sheet === 'full') setSheet('half'); else if (S.sheet === 'half') setSheet(S.stage === 'stop' ? 'peek' : 'closed'); else if (S.stage !== 'stop') setSheet('closed');
}
function stepSheetUp() { if (APP.lay === 'wide') return setSheet('docked'); if (S.sheet === 'closed' || S.sheet === 'peek') setSheet('half'); else if (S.sheet === 'half') setSheet('full'); }
function bindSheet() {
  $('#shTab').addEventListener('click', () => setSheet(S.sheet === 'closed' ? 'docked' : 'closed'));
  const g = $('#shGrab');
  g.addEventListener('keydown', e => { if (e.key === 'ArrowUp') { e.preventDefault(); stepSheetUp(); } else if (e.key === 'ArrowDown') { e.preventDefault(); stepSheetDown(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); S.sheet === 'full' ? setSheet(S.stage === 'stop' ? 'peek' : 'half') : stepSheetUp(); } });
  let drag = null;
  g.addEventListener('pointerdown', e => { drag = { y0: e.clientY, top0: APP.sheetTop, moved: false }; g.setPointerCapture(e.pointerId); $('#sheet').classList.add('drag'); });
  g.addEventListener('pointermove', e => { if (!drag) return; const dy = e.clientY - drag.y0; if (Math.abs(dy) > 4) drag.moved = true; const t = clamp(drag.top0 + dy, 52, APP.H - 120); app().style.setProperty('--shTop', t + 'px'); drag.t = t; });
  const end = () => {
    if (!drag) return; $('#sheet').classList.remove('drag'); const d = drag; drag = null;
    if (!d.moved) { S.sheet === 'full' ? setSheet(S.stage === 'stop' ? 'peek' : 'half') : stepSheetUp(); return; }
    const H = APP.H, t = d.t; const opts = [[52, 'full'], [H * (APP.lay === 'phone' ? .44 : .46), 'half']]; if (S.stage === 'stop') opts.push([H - APP.peekH, 'peek']); else opts.push([H, 'closed']);
    let best = opts[0]; opts.forEach(o => { if (Math.abs(o[0] - t) < Math.abs(best[0] - t)) best = o; }); setSheet(best[1]);
  };
  g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  $('#shBody').addEventListener('scroll', onSheetScroll, { passive: true });
}

/* ---------- navigation ---------- */
function go(i, o) {
  o = o || {};
  if (i == null || !STOPS[i]) return;
  if (S.stage === 'intro') endIntro();
  const same = S.stage === 'stop' && S.stop === i;
  S.stage = 'stop'; S.stop = i; PROG.stop = i; PROG.seen[STOPS[i].id] = 1; saveProg();
  setStageClass();
  if (!same || SH.mode !== 'stop') renderStop(i);
  const want = o.open || o.part ? (APP.lay === 'wide' ? 'docked' : (o.part && o.part !== 'hook' ? 'half' : 'peek')) : (APP.lay === 'wide' ? (S.sheet === 'docked' ? 'docked' : (SW.sheet === 'closed' ? 'closed' : 'docked')) : 'peek');
  setSheet(SW.sheet && !APP.sheetSwUsed ? (APP.sheetSwUsed = 1, SW.sheet) : want);
  if (APP.lay === 'wide' && S.sheet === 'closed') capStopWide();
  if (o.part) setTimeout(() => scrollToPart(o.part, true), 60); else { $('#shBody').scrollTop = 0; S.part = 'hook'; }
  if (o.comp) setTimeout(() => focusComp(o.comp, true), 300);
  updateRail(); writeHash();
  stagePreset();
  if (W_.SCN && SCN.ready) SCN.flyToStop(i);
  if (W_.SCH) SCH.preset();
  APP.focusComp = null; drawLeaders();
  if (STOPS[i].id === 'k3' && !PROG.birdSeen) { PROG.birdSeen = 1; saveProg(); setTimeout(() => W_.SCN && SCN.bird && SCN.bird(), 900); }
}
function goOverview(msg) {
  if (S.stage === 'intro') endIntro();
  S.stage = 'overview'; setStageClass(); setSheet('closed');
  capOverview(msg); APP.sawOverviewThisVisit = true;
  updateRail(); writeHash(); stagePreset();
  if (W_.SCN && SCN.ready) SCN.flyOverview();
  if (W_.SCH) SCH.preset();
  destroyBench(); APP.focusComp = null; drawLeaders();
}
function goFinish() {
  if (S.stage === 'intro') endIntro();
  S.stage = 'finish'; setStageClass(); setSheet('closed'); capFinish(); updateRail(); writeHash(); stagePreset();
  ENG.lever = 0; world.lever = 0; setLeverUI(0); APP.finishT = now();
  if (W_.SCN && SCN.ready) SCN.flyOverview(1400);
  if (W_.SCH) SCH.preset();
  destroyBench(); drawLeaders();
}
function openList(scrollTo) {
  if (S.stage === 'intro') { endIntro(); goOverview(); }
  if (S.stage === 'stop') { /* keep the stop; the list replaces the lesson for now */ }
  renderList();
  setSheet(APP.lay === 'wide' ? 'docked' : 'half');
  if (scrollTo) setTimeout(() => { const t = $('#' + scrollTo); t && t.scrollIntoView({ behavior: S.rm ? 'auto' : 'smooth', block: 'start' }); }, 80);
}
function setStageClass() { const A = app(); ['intro', 'overview', 'stop', 'finish'].forEach(k => A.classList.toggle('st-' + k, S.stage === k)); computeSafe(); }
function stagePreset() { APP.preset = S.stage === 'stop' ? S.stop : S.stage; }

/* ---------- rendering a stop ---------- */
function renderStop(i) {
  destroyBench();
  const s = STOPS[i]; SH.mode = 'stop'; SH.stop = i;
  const next = STOPS[i + 1];
  const head = $('#shHead');
  head.innerHTML = `<button class="sib" id="shBack" aria-label="${APP.lay === 'wide' ? 'Hide the lesson' : 'Make the lesson smaller'}"><svg class="ico"><use href="#i-chevD"/></svg></button>
    <div class="crumb"><button data-a="list">Flight</button><span class="sl">/</span><span class="cur">${s.i + 1} · ${esc(s.concept)}</span></div>
    <span class="lpill" title="${LEVELS[s.level]}"><span class="dots" aria-hidden="true">${[1, 2, 3, 4, 5].map(d => `<i class="${d <= s.level ? 'f' : ''}"></i>`).join('')}</span><span class="lt">${LEVELS[s.level]}</span></span>
    <button class="tickb" data-tick aria-pressed="${LEARNED.has(s.id)}"><svg class="ico"><use href="#i-tick"/></svg><span class="tl">${LEARNED.has(s.id) ? 'Learned' : 'Mark learned'}</span></button>`;
  $('#shBack').addEventListener('click', stepSheetDown);
  if (APP.lay === 'wide') $('#shBack use').setAttribute('href', '#i-chevR');
  $('[data-a=list]', head).addEventListener('click', () => openList());
  $('#shChips').innerHTML = PARTS.map(p => `<button data-p="${p}">${PART_NAME[p]}</button>`).join('');
  $$('#shChips button').forEach(b => b.addEventListener('click', () => { if (S.sheet === 'peek') setSheet('half'); scrollToPart(b.dataset.p, false, true); }));
  const lv = p => partLevel(s, p);
  const part = (p, inner) => `<section class="part${lv(p) > S.depth ? ' folded' : ''}" id="part-${p}" data-p="${p}" data-lv="${lv(p)}" aria-labelledby="ph-${p}"><button class="fold" data-unfold><span class="fl"><b>${PART_NAME[p]}</b> <span>· ${LEVELS[lv(p)]}</span></span><span class="sh">Show</span></button><div class="ph"><h2 id="ph-${p}">${PART_NAME[p]}</h2><span class="lv">${LEVELS[lv(p)]}</span></div><div class="pc">${inner}</div></section>`;
  const maths = s.maths.steps.map(st => {
    const tag = st[3]; const body = `<div class="mstep"><p>${st[0]}</p>${st[1] || ''}${st[2] ? `<p class="after">${st[2]}</p>` : ''}</div>`;
    return tag && tag > S.depth ? `<div class="part folded mini" data-lv="${tag}"><button class="fold" data-unfold><span class="fl"><b>A step for ${LEVELS[tag]}</b> <span>· ${esc(String(st[0]).replace(/<[^>]+>/g, '').slice(0, 60))}...</span></span><span class="sh">Show</span></button><div class="pc">${body}</div></div>` : body;
  }).join('');
  const worked = s.maths.worked.length ? `<div class="worked"><p class="eyebrow">Worked example · real numbers</p><ol>${s.maths.worked.map(w => `<li>${w}</li>`).join('')}</ol></div>` : '';
  const lvC = Math.max(2, s.level), basics = s.tries.filter(t => t.tier === 'basic'), chals = s.tries.filter(t => t.tier !== 'basic');
  const tries = `<div class="tries">${basics.map(t => tryCard(s, t)).join('')}</div>` + (chals.length ? `<div class="part mini${lvC > S.depth ? ' folded' : ''}" data-lv="${lvC}"><button class="fold" data-unfold><span class="fl"><b>${chals.length} challenge${chals.length > 1 ? 's' : ''}</b> <span>· ${LEVELS[lvC]}</span></span><span class="sh">Show</span></button><div class="pc"><div class="tries">${chals.map(t => tryCard(s, t)).join('')}</div></div></div>` : '');
  const nowTry = basics[0] ? `<p class="bk-nowtry"><svg class="ico"><use href="#i-arrowR"/></svg>Now try: <button class="slnk" data-nowtry="${basics[0].id}">${esc(basics[0].title)}</button></p>` : '';
  const quiz = `<div class="quiz">${s.quiz.map((q, qi) => quizQ(s, q, qi)).join('')}<p class="qscore" id="qscore" aria-live="polite"></p></div>`;
  const exs = s.ex && s.ex.length ? `<h3>Hands-on</h3><div class="exl">${s.ex.map(id => exCard(EXBY[id])).join('')}</div>` : '';
  const rig = s.rigCard ? rigCard() : '';
  const html = `<div class="col">
    <section class="part peekb" id="part-hook" data-p="hook" data-lv="1" style="padding-top:0">
      <p class="eyebrow">Stop ${s.i + 1} of 13 · ${esc(s.clockLong || s.clock)} ${esc(s.short)} · ${LEVELS[s.level]}</p>
      <h1 class="h1x" tabindex="-1" id="stopH">${esc(s.title)}</h1>
      <p class="hook">${esc(s.hook)}</p>
      <div class="acts"><button class="btn-p" data-controls>Take the controls<svg class="ico"><use href="#i-arrowR"/></svg></button>${s.i > 0 ? `<button class="slnk" data-go="${s.i - 1}"><svg class="ico"><use href="#i-chevL"/></svg>Previous</button>` : ''}${s.i < 12 ? `<button class="slnk" data-go="${s.i + 1}">Next stop<svg class="ico"><use href="#i-chevR"/></svg></button>` : ''}</div>
      <div class="surprise" style="margin-top:20px"><p class="sl"><svg class="ico"><use href="#i-bulb"/></svg>It's the opposite of what you'd think</p><p>${esc(s.surprise)}</p></div>
    </section>
    ${part('intuition', s.intuition + `<div id="benchHost"></div>` + nowTry)}
    ${part('engine', `<p>Tap a part: I'll fly there and point at it.</p><div class="chipz">${s.chips.map((c, ci) => `<button class="pchip" data-comp="${c[0]}" data-ci="${ci}" aria-pressed="false"><i></i>Show me: ${esc(c[1])}</button>`).join('')}</div><div class="chipnote" id="chipnote" aria-live="polite"><span style="color:var(--s-ink-2)">Each one is a real part on the engine above.</span></div>${s.chipsClose ? `<p class="closing">${esc(s.chipsClose)}</p>` : ''}`)}
    ${part('maths', maths + worked)}
    ${part('try', tries + rig + exs)}
    ${part('deeper', `<div class="deeper">${s.deeper}</div><h3>Read</h3><p class="readlist">${s.read}</p><details><summary class="slnk">Numbers and sources</summary><p class="readlist">${s.sources || ''}</p></details>`)}
    ${part('check', quiz)}
    <div class="endb"><p class="cando"><b>What you can now do</b>${esc(s.cando)}</p>
      <button class="tickb" data-tick aria-pressed="${LEARNED.has(s.id)}"><svg class="ico"><use href="#i-tick"/></svg><span class="tl">${LEARNED.has(s.id) ? 'Learned' : 'Mark learned'}</span></button>
      <p class="nudge" id="nudge">You've done the work. Tick it off?</p>
      ${next ? `<div class="nextc"><p class="eyebrow">Next · ${esc(next.clock)} ${esc(next.short)}</p><h3>${esc(next.title)}</h3><p class="hk">${esc(next.hook)}</p><div class="acts"><button class="btn-p" data-next>Next stop<svg class="ico"><use href="#i-arrowR"/></svg></button><button class="slnk" data-over>Back to the flight map</button></div></div>`
      : `<div class="nextc"><p class="eyebrow">Engines off</p><h3>Shutdown. That's the flight.</h3><p class="hk">Next: the hands-on exercises, and the next module.</p><div class="acts"><button class="btn-p" data-finish>Finish the flight<svg class="ico"><use href="#i-arrowR"/></svg></button><button class="slnk" data-over>Back to the flight map</button></div></div>`}
    </div></div>`;
  const body = $('#shBody'); body.innerHTML = html;
  /* the primary button exists once per state: the peek "Take the controls" is the primary; the end card's is the next step */
  $$('[data-go]', body).forEach(b => b.addEventListener('click', () => go(+b.dataset.go)));
  $('[data-controls]', body).addEventListener('click', () => { setSheet(APP.lay === 'wide' ? 'docked' : 'half'); scrollToBench(); });
  $$('[data-next]', body).forEach(b => b.addEventListener('click', () => go(i + 1, { open: true })));
  $$('[data-over]', body).forEach(b => b.addEventListener('click', () => goOverview()));
  $$('[data-finish]', body).forEach(b => b.addEventListener('click', goFinish));
  $$('[data-tick]').forEach(b => b.addEventListener('click', () => setLearned(s.id, !LEARNED.has(s.id))));
  $$('[data-unfold]', body).forEach(b => b.addEventListener('click', () => { const p = b.closest('.part'); p.classList.remove('folded'); p.dataset.open = '1'; const f = p.querySelector('h2,.mstep,p'); }));
  $$('.pchip', body).forEach(b => b.addEventListener('click', () => { $$('.pchip', body).forEach(x => x.setAttribute('aria-pressed', x === b)); const c = s.chips[+b.dataset.ci]; $('#chipnote').innerHTML = `<b>${esc(c[1])}</b>${esc(c[2])}`; focusComp(c[0]); if (S.sheet === 'full') setSheet('half'); }));
  bindQuiz(body, s); bindTries(body, s);
  glossify(body, new Set());
  mountBench(s, $('#benchHost'));
  updateNudge(); layout();
  onSheetScroll();
}
function tryCard(s, t) {
  const ok = (PROG.tried[s.id] || []).includes(t.id);
  const ask = t.ask ? `<div class="ask quiz">${quizQ(s, t.ask, 't-' + t.id, true)}</div>` : '';
  return `<div class="tcard${ok ? ' ok' : ''}" data-try="${t.id}"><div class="tt"><span class="tb" role="img" aria-label="${ok ? 'Done' : 'Not done yet'}"><svg class="ico"><use href="#i-tick"/></svg></span><div style="flex:1;min-width:0"><p class="tier">${t.tier === 'basic' ? 'Basic' : 'Challenge'}</p><h3>${esc(t.title)}</h3><p class="how">${t.how}</p>${ask}<div class="tact"><button class="slnk" data-tobench>Go to the bench<svg class="ico"><use href="#i-chevU"/></svg></button></div><p class="done">${esc(t.done)}</p></div></div></div>`;
}
function bindTries(body, s) { $$('[data-tobench]', body).forEach(b => b.addEventListener('click', () => scrollToBench())); $$('[data-nowtry]', body).forEach(b => b.addEventListener('click', () => scrollToTry(b.dataset.nowtry))); }
function markTried(k, id) {
  const s = STOPBY[k]; if (!s) return; PROG.tried[k] = PROG.tried[k] || [];
  if (PROG.tried[k].includes(id)) return;
  PROG.tried[k].push(id); saveProg();
  const t = s.tries.find(q => q.id === id);
  const card = $(`.tcard[data-try="${id}"]`); if (card) { card.classList.add('ok'); $('.tb', card).setAttribute('aria-label', 'Done'); }
  if (t) toast('Done: ' + t.title, 3200);
  updateNudge();
}
/* options are shown in a per-visitor shuffled order; scoring stays on the original index (data-oi / value) */
function qOrder(sid, qi, n) {
  if (!PROG.qseed) { PROG.qseed = 1 + Math.floor(Math.random() * 1e6); saveProg(); }
  let hsh = PROG.qseed >>> 0; const key = sid + '|' + qi; for (let i = 0; i < key.length; i++) hsh = Math.imul(hsh ^ key.charCodeAt(i), 2654435761) >>> 0;
  const r = rng(hsh || 1), o = []; for (let i = 0; i < n; i++) o.push(i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = o[i]; o[i] = o[j]; o[j] = t; }
  return o;
}
function quizQ(s, q, qi, isTry) {
  const name = 'q' + s.id + '-' + qi; const prev = isTry ? null : (PROG.quiz[s.id] || [])[qi];
  return `<fieldset data-q="${qi}" data-try="${isTry ? 1 : ''}"><legend>${esc(q.q)}</legend>${qOrder(s.id, qi, q.o.length).map(oi => { const o = q.o[oi]; return `<label class="qo" data-oi="${oi}"><input type="radio" name="${name}" value="${oi}"><span class="rb"><svg class="ico ok"><use href="#i-tick"/></svg><svg class="ico no"><use href="#i-cross"/></svg></span><span class="qt">${esc(o[0])}<span class="vd">${oi === q.a ? 'Right.' : 'Not quite.'}</span><span class="ex">${esc(o[1])}</span></span></label>`; }).join('')}${prev != null && !isTry ? `<p class="qscore">Earlier you answered this ${prev ? 'right' : 'wrong'} first time.</p>` : ''}</fieldset>`;
}
function bindQuiz(body, s) {
  $$('fieldset[data-q]', body).forEach(fs => {
    const qi = fs.dataset.q, isTry = !!fs.dataset.try;
    const q = isTry ? s.tries.find(t => 't-' + t.id === qi).ask : s.quiz[+qi];
    $$('input', fs).forEach(inp => inp.addEventListener('change', () => {
      const oi = +inp.value; const lab = inp.closest('.qo');
      $$('.qo', fs).forEach(l => { if (l !== lab) l.classList.remove('right', 'wrong'); });
      lab.classList.add(oi === q.a ? 'right' : 'wrong');
      if (isTry) { if (oi === q.a) markTried(s.id, qi.slice(2)); return; }
      PROG.quiz[s.id] = PROG.quiz[s.id] || [];
      if (fs.dataset.done !== '1' && PROG.quiz[s.id][+qi] == null) { PROG.quiz[s.id][+qi] = oi === q.a ? 1 : 0; saveProg(); }
      fs.dataset.done = '1';
      const arr = PROG.quiz[s.id]; const n = arr.filter(v => v != null).length, r = arr.filter(v => v === 1).length;
      $('#qscore').textContent = `First answers: ${r} of ${n} right${n === s.quiz.length ? ' (all answered).' : '.'}`;
      updateNudge();
    }));
  });
}
function updateNudge() {
  if (S.stage !== 'stop') return; const s = STOPS[S.stop]; const n = $('#nudge'); if (!n) return;
  const tried = (PROG.tried[s.id] || []).length > 0, right = (PROG.quiz[s.id] || []).filter(v => v === 1).length;
  n.classList.toggle('on', tried && right >= 2 && !LEARNED.has(s.id));
}
function refreshTicks() {
  if (S.stage !== 'stop') { if (SH.mode === 'list') renderListTicks(); return; }
  const s = STOPS[S.stop], on = LEARNED.has(s.id);
  $$('[data-tick]').forEach(b => { b.setAttribute('aria-pressed', on); $('.tl', b).textContent = on ? 'Learned' : 'Mark learned'; });
  updateNudge();
}
function applyDepth() {
  $$('#shBody .part[data-lv]').forEach(p => { if (p.dataset.open) return; p.classList.toggle('folded', +p.dataset.lv > S.depth); });
  if (APP.bench && APP.bench.depth) safe('bench depth', () => APP.bench.depth(S.depth));
  $$('#shChips button').forEach(b => { const p = $('#part-' + b.dataset.p); b.classList.toggle('fold', !!(p && p.classList.contains('folded'))); });
}
/* scroll so that el's top sits `off` px under the top of the sheet body; measured, not walked, and re-run
   when the sheet finishes changing size (transitionend, with a 450 ms fallback) */
function sheetScrollTo(getEl, off, instant) {
  const body = $('#shBody');
  const run = smooth => { const el = getEl(); if (!el) return; const top = Math.max(0, Math.round(el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - off)); if (Math.abs(body.scrollTop - top) < 2) return; if (!smooth || S.rm) body.scrollTop = top; else body.scrollTo({ top, behavior: 'smooth' }); };
  run(!instant);
  const sh = $('#sheet'); let done = false;
  const again = () => { if (done) return; done = true; sh.removeEventListener('transitionend', onEnd); SH.spyLock = now() + 700; run(false); };
  const onEnd = e => { if (e.target === sh) again(); };
  sh.addEventListener('transitionend', onEnd); setTimeout(again, 450);
}
function scrollToBench(instant) {
  const b = $('#benchHost'); if (!b) return scrollToPart('intuition', instant);
  const p = $('#part-intuition'); if (p && p.classList.contains('folded')) { p.classList.remove('folded'); p.dataset.open = '1'; }
  S.part = 'intuition'; SH.spyLock = now() + 1200;
  sheetScrollTo(() => $('#benchHost .bench') || $('#benchHost'), 8, instant); markChip('intuition'); writeHash();
}
function scrollToPart(p, instant, fromChip) {
  const el = $('#part-' + p); if (!el) return;
  if (el.classList.contains('folded') && fromChip) { el.classList.remove('folded'); el.dataset.open = '1'; }
  S.part = p; SH.spyLock = now() + 1200;
  if (p === 'hook') { const body = $('#shBody'); if (instant || S.rm) body.scrollTop = 0; else body.scrollTo({ top: 0, behavior: 'smooth' }); }
  else sheetScrollTo(() => $('#part-' + p), 4, instant);
  markChip(p); writeHash();
}
/* "Now try" and the try cards' "Go to the bench" */
function scrollToTry(id) { const c = $(`.tcard[data-try="${id}"]`); if (!c) return scrollToPart('try'); const f = c.closest('.part.folded'); if (f) { f.classList.remove('folded'); f.dataset.open = '1'; } S.part = 'try'; SH.spyLock = now() + 1200; sheetScrollTo(() => c, 8); markChip('try'); }
function markChip(p) { $$('#shChips button').forEach(b => b.classList.toggle('on', b.dataset.p === p)); const on = $(`#shChips button[data-p="${p}"]`); if (on && on.scrollIntoView) { const c = $('#shChips'); const l = on.offsetLeft - 12; if (l < c.scrollLeft || l + on.offsetWidth > c.scrollLeft + c.clientWidth) c.scrollLeft = l; } }
function onSheetScroll() {
  const b = $('#shBody'); const max = b.scrollHeight - b.clientHeight;
  $('#shPr').style.width = (max > 0 ? 100 * b.scrollTop / max : 0) + '%';
  if (SH.mode !== 'stop' || now() < SH.spyLock) return;
  let cur = 'hook'; const y = b.scrollTop + 80;
  PARTS.forEach(p => { const el = $('#part-' + p); if (el && el.offsetTop <= y) cur = p; });
  if (cur !== S.part) { S.part = cur; markChip(cur); writeHash(); }
}

/* ---------- exercises, rig card ---------- */
const exA = (href, text, cls) => `<a class="${cls || 'slnk'}" href="${href}" target="_blank" rel="noopener">${text}</a>`;
function exCard(e) {
  if (!e) return '';
  const isRig = e.id === 'rig', nb = e.file ? e.file.replace(/\.py$/, '.ipynb') : '';
  const links = isRig ? exA(EX_BLOB + 'rig/README.md', 'Open the rig guide') : exA(EX_BLOB + nb, 'Open the notebook') + ' ' + exA(EX_BLOB + e.file, 'Open ' + esc(e.file));
  const sol = isRig ? exA(EX_BLOB + 'rig/README.md', 'Open the rig guide') : exA(EX_BLOB + 'solutions/' + nb, 'Open the solution notebook') + ' ' + exA(EX_BLOB + 'solutions/' + e.file, 'Solution as .py');
  return `<div class="exc"><svg class="ico"><use href="#i-file"/></svg><div style="min-width:0"><h4>${esc(e.title)}</h4><p class="em">${LEVELS[e.level]} · ${esc(e.time)} · ${esc(e.need)}</p><p>${esc(e.find)}</p><p class="exlinks">${links}</p><details><summary>Show worked solution</summary><p>${esc(e.sol)}</p><p>${sol}</p></details></div></div>`;
}
function rigCard() {
  return `<h3>The real build</h3><div class="bench" style="margin-top:0"><svg viewBox="0 0 640 220" class="rigsvg" role="img" aria-label="Wiring: a K-type thermocouple into a MAX31855 board on an Arduino Uno over SPI, and a pressure sensor into an analogue input; USB to a laptop.">
  <rect x="20" y="70" width="150" height="100" rx="8" fill="none" stroke="#f4f1ea80"/><text x="95" y="62" text-anchor="middle">Arduino Uno</text>
  <rect x="250" y="40" width="110" height="60" rx="6" fill="none" stroke="#b58cff"/><text x="305" y="32" text-anchor="middle">MAX31855</text>
  <rect x="250" y="140" width="110" height="50" rx="6" fill="none" stroke="#ff8fcf" stroke-dasharray="5 4"/><text x="305" y="210" text-anchor="middle">Pressure sensor</text>
  <path d="M360 58 H520 L560 70" stroke="#ff9a3c" stroke-width="2" fill="none"/><path d="M360 78 H520 L560 72" stroke="#3f9cff" stroke-width="2" fill="none"/><circle cx="562" cy="71" r="5" fill="#ff9a3c"/><text x="560" y="100" text-anchor="middle">K-type probe</text>
  <path d="M170 90 H250 M170 104 H250 M170 118 C210 118 210 70 250 70" stroke="#b58cff" stroke-width="1.5" fill="none"/><text x="210" y="134" text-anchor="middle">SPI</text>
  <path d="M170 150 H250" stroke="#ff8fcf" stroke-width="1.5" fill="none" stroke-dasharray="5 4"/><text x="210" y="168" text-anchor="middle">A0</text>
  <path d="M20 120 H-0" stroke="#f4f1ea80"/><text x="95" y="196" text-anchor="middle">USB to laptop logger</text></svg>
  <div class="ctl"><details><summary>Parts and wiring</summary><div class="pre">Arduino Uno (or Nano)           about £10 / US$12
MAX31855 K-type breakout        about £8 / US$10
K-type thermocouple (bead + one sheathed)  about £6 / US$8
0 to 5 bar 5 V pressure sensor  about £8 / US$10
Breadboard, jumpers, USB cable

MAX31855: VIN 3V3 · GND GND · DO pin 12 · CS pin 10 · CLK pin 13
Pressure sensor: red 5V · black GND · yellow A0</div></details>
  <details><summary>The Arduino sketch</summary><div class="pre">#include &lt;SPI.h&gt;
#include "Adafruit_MAX31855.h"
Adafruit_MAX31855 tc(13, 10, 12);   // CLK, CS, DO
void setup() { Serial.begin(115200); delay(500); }
void loop() {
  double t = tc.readCelsius();          // cold-end corrected
  int raw = analogRead(A0);             // 0..1023
  double bar = (raw / 1023.0 * 5.0 - 0.5) / 4.0 * 5.0;
  Serial.print(millis()); Serial.print(',');
  Serial.print(t, 2); Serial.print(','); Serial.println(bar, 3);
  delay(100);                           // 10 Hz
}</div></details>
  <details><summary>The Python logger</summary><div class="pre">import serial, time, csv
s = serial.Serial('/dev/ttyACM0', 115200)   # COM3 on Windows
with open('log.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['ms', 'degC', 'bar'])
    t0 = time.time()
    while time.time() - t0 &lt; 120:
        w.writerow(s.readline().decode().strip().split(','))</div></details></div>
  <p class="safety" style="color:var(--ink)"><b>Safety.</b> A heat gun's air is 300 to 600 °C at the nozzle. It will burn skin instantly and can set paper, cloth or a plastic bench alight. Work on a non-flammable surface, clamp the gun, never leave it running unattended, keep a clear metre around it, let the probe cool before touching it, and if you're under 18, do this with an adult.</p>
  <p class="hint">Full guide, parts list and analysis: ${exA(EX_BLOB + 'rig/README.md', 'exercises/rig/README.md', 'lnk')}</p></div>`;
}

/* ---------- the flight list (second way in) ---------- */
function renderList() {
  destroyBench(); SH.mode = 'list';
  $('#shHead').innerHTML = `<button class="sib" id="shBack" aria-label="Close the list"><svg class="ico"><use href="#i-${APP.lay === 'wide' ? 'chevR' : 'chevD'}"/></svg></button><div class="crumb"><span class="cur">Flight plan · 13 stops</span></div>`;
  $('#shBack').addEventListener('click', () => { if (S.stage === 'stop') { renderStop(S.stop); setSheet(APP.lay === 'wide' ? 'docked' : 'peek'); } else setSheet('closed'); });
  $('#shChips').innerHTML = `<button data-j="lst">The flight</button><button data-j="analogies">Think of it like...</button><button data-j="exercises">Hands-on exercises</button>`;
  $$('#shChips button').forEach(b => b.addEventListener('click', () => { const t = $('#' + b.dataset.j); t && t.scrollIntoView({ behavior: S.rm ? 'auto' : 'smooth', block: 'start' }); }));
  const rows = STOPS.map(s => `<li><button class="frow" data-i="${s.i}"><span class="fc">${esc(s.clock)}</span><span class="ft"><span class="fn">${s.i + 1} · ${esc(s.short)}: ${esc(s.concept)}</span><span class="fj">${esc(s.job)}</span></span><span class="lpill"><span class="dots" aria-hidden="true">${[1, 2, 3, 4, 5].map(d => `<i class="${d <= s.level ? 'f' : ''}"></i>`).join('')}</span><span class="lt">${LEVELS[s.level]}</span></span><span class="tk${LEARNED.has(s.id) ? ' ok' : ''}" role="img" aria-label="${LEARNED.has(s.id) ? 'Learned' : 'Not yet learned'}">${LEARNED.has(s.id) ? '<svg class="ico"><use href="#i-tick"/></svg>' : ''}</span></button></li>`).join('');
  const an = ANALOGIES.map(a => `<tr><td>${esc(a[0])}</td><td>${esc(a[1])}</td><td><button data-i="${a[2] - 1}" aria-label="Go to stop ${a[2]}">${a[2]}</button></td></tr>`).join('');
  const ex = EXERCISES.map(exCard).join('');
  $('#shBody').innerHTML = `<div class="col"><h1 class="h1x" tabindex="-1" id="lst">One flight. Thirteen decisions.</h1><p class="sub">Each stop is a moment of a real flight and one idea the engine's computer needs at that moment. ${LEARNED.size} of 13 learned.</p><ol class="flist">${rows}</ol>
  <h2 class="slabel" id="analogies">Think of it like...</h2><table class="antab"><thead><tr><th>The idea</th><th>Everyday picture</th><th>Stop</th></tr></thead><tbody>${an}</tbody></table>
  <h2 class="slabel" id="exercises">Hands-on exercises</h2><p class="sub" style="margin-bottom:12px">Python notebooks and scripts that rebuild each bench from scratch, plus a real thermocouple rig. Start with ${exA(EX_BLOB + 'README.md', 'the exercises guide')}, or ${exA(EX_TREE, 'browse the folder')}.</p><div class="exl">${ex}</div></div>`;
  $$('#shBody .frow, #shBody .antab button').forEach(b => b.addEventListener('click', () => go(+b.dataset.i, { open: APP.lay === 'wide' })));
  $('#shBody').scrollTop = 0; layout();
}
function renderListTicks() { $$('#shBody .frow').forEach(b => { const s = STOPS[+b.dataset.i], on = LEARNED.has(s.id); const t = $('.tk', b); t.classList.toggle('ok', on); t.innerHTML = on ? '<svg class="ico"><use href="#i-tick"/></svg>' : ''; }); }

/* ---------- part chips: fly, pulse, label ---------- */
function focusComp(id, quiet) {
  APP.focusComp = id; APP.focusT = now();
  if (W_.SCN && SCN.ready && S.view === '3d') SCN.flyToComp(id);
  if (W_.SCH) SCH.focus(id);
  drawLeaders();
}
