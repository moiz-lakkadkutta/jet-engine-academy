/* ================================================================
   UI: switches, storage, state, layout, top bar, rail, caption,
   readouts, lever, tape, popovers, search, routing, keyboard.
   ================================================================ */
const QS = new URLSearchParams(W_.location ? location.search : '');
const HS0 = new URLSearchParams(W_.location ? location.hash.replace(/^#/, '') : '');
const SW = {
  nogl: QS.get('nogl') === '1', debug: QS.get('debug') === '1', tier: QS.get('tier'), intro: QS.get('intro'),
  rm: QS.get('rm') === '1', theme: QS.get('theme'), view: QS.get('view'),
  k: QS.get('k') || HS0.get('k'), part: QS.get('part') || HS0.get('part'), depth: QS.get('depth') || HS0.get('depth'), sheet: QS.get('sheet') || HS0.get('sheet')
};
const PARTS = ['hook', 'intuition', 'engine', 'maths', 'try', 'deeper', 'check'];
const PART_NAME = { hook: 'Hook', intuition: 'Intuition', engine: 'In the engine', maths: 'The maths', try: 'Try it', deeper: 'Go deeper', check: 'Check yourself' };
/* P1-9: the chip row uses short names so all seven fit */
const PART_CHIP = { hook: 'Hook', intuition: 'Idea', engine: 'In the engine', maths: 'Maths', try: 'Try it', deeper: 'Deeper', check: 'Check' };
const DEPTH_CAP = ['', 'Hooks, pictures and hands-on only.', 'Plus how it\'s built and the first equations.', 'Plus the full maths.', 'Plus design practice and standards.', 'Everything, including open research questions.'];
const BRACKETS = [[0, 4, 'Intermediate'], [5, 9, 'Advanced'], [10, 11, 'Graduate'], [12, 12, 'PhD']];
const ALT = [0, 0, 0, 0, 0, 0, .1, .28, .6, .78, 1, .55, 0];

/* ---------- storage ---------- */
const PROG = Object.assign({ v: 1, introSeen: false, stop: null, depth: null, tried: {}, quiz: {}, best: {}, tier: null }, store.json('jet-k10', {}) || {});
['tried', 'quiz', 'best'].forEach(k => { if (!PROG[k] || typeof PROG[k] !== 'object') PROG[k] = {}; });
const saveProg = () => store.set('jet-k10', JSON.stringify(PROG));
function learnedArr() { const a = store.json('jet-tree-learned', []); return Array.isArray(a) ? a : []; }
let LEARNED = new Set(learnedArr().filter(id => STOPBY[id]));
function setLearned(k, on) {
  const arr = learnedArr().filter(x => x !== k); if (on) arr.push(k);
  store.set('jet-tree-learned', JSON.stringify(arr));
  if (on) LEARNED.add(k); else LEARNED.delete(k);
  updateProgress(); updateRail(); refreshTicks();
  toast(on ? 'Ticked off. ' + LEARNED.size + ' of 13 learned.' : 'Unticked.');
}
function depthDefault() {
  if (PROG.depth >= 1 && PROG.depth <= 5) return PROG.depth;
  const p = store.get('jet-tree-prof'); return p === 'student' ? 4 : p === 'researcher' ? 5 : 2;
}

/* ---------- state ---------- */
const S = { stage: 'intro', stop: null, sheet: 'closed', part: 'hook', depth: depthDefault(), view: 'schem' === SW.view ? 'schematic' : '3d', theme: SW.theme || 'auto', rm: SW.rm || !!(W_.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), mode: null };
if (SW.depth && +SW.depth >= 1 && +SW.depth <= 5) S.depth = +SW.depth;
const APP = { lay: 'wide', W: 1280, H: 800, safe: { x: 0, y: 0, w: 1, h: 1 }, peekH: 220, gl: false, glFail: false, introPhase: 'wait', bench: null, src: 'engine', t: 0, playMotion: false, focusComp: null, hoverComp: null, labels: [], introT0: 0, lastLeverMove: 0, tape: [], noteShown: false };
const app = () => $('#app');

/* ---------- theme ---------- */
function applyTheme() {
  const h = D_.documentElement; h.classList.remove('theme-light', 'theme-dark');
  if (S.theme === 'light') h.classList.add('theme-light'); if (S.theme === 'dark') h.classList.add('theme-dark');
}

/* ---------- toast ---------- */
let toastT = 0;
function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 2600); }

/* ---------- layout ---------- */
function layoutClass(W) { return W < 600 ? 'phone' : W < 1100 ? 'pane' : 'wide'; }
function layout() {
  const W = W_.innerWidth, H = W_.innerHeight; APP.W = W; APP.H = H;
  const cls = layoutClass(W); const A = app();
  if (cls !== APP.lay) { A.classList.remove('wide', 'pane', 'phone'); APP.lay = cls; placeInstruments(); }
  A.classList.add(cls);
  A.classList.toggle('short', H < 560);
  A.classList.toggle('narrowtop', cls === 'wide' && S.sheet === 'docked' && W - Math.min(580, .45 * W) < 760);
  const railH = cls === 'phone' ? 76 : H < 560 ? 48 : 112; APP.railH = railH;
  A.style.setProperty('--railH', railH + 'px');
  A.style.setProperty('--roH', (cls === 'pane' ? 100 : 112) + 'px');
  /* sheet geometry */
  if (cls !== 'wide') {
    const pb = $('.peekb', $('#shBody'));
    APP.peekH = Math.min(Math.round(H * .5), (pb ? pb.offsetHeight + 8 : 200) + 24);
    A.style.setProperty('--peekH', APP.peekH + 'px');
    const top = S.sheet === 'peek' ? H - APP.peekH : S.sheet === 'half' ? Math.round(H * (cls === 'phone' ? .44 : .46)) : S.sheet === 'full' ? 52 : H;
    APP.sheetTop = top; A.style.setProperty('--shTop', top + 'px');
  } else APP.sheetTop = H;
  computeSafe();
  layoutRail();
  benchMode();
  if (W_.SCN && SCN.ready) SCN.resize();
  if (W_.SCH) SCH.layout();
}
function shW() { return Math.min(580, APP.W * .45); }
function computeSafe() {
  const W = APP.W, H = APP.H, L = APP.lay, st = S.stage; let s;
  const railVis = st !== 'intro';
  if (L === 'wide') {
    const docked = S.sheet === 'docked';
    const bottom = H - (railVis ? APP.railH + 24 : 24) - (docked ? 0 : 84);
    if (docked) s = { x: 24, y: 64, w: W - shW() - 48 - 56, h: bottom - 64 };
    else if (st === 'stop') s = { x: 464, y: 64, w: W - 464 - 80, h: bottom - 64 };
    else s = { x: 600, y: 64, w: W - 600 - 40, h: bottom - 64 };
  } else if (L === 'pane') {
    if (st === 'stop') { const top = S.sheet === 'closed' ? H : APP.sheetTop; const b = top - (S.sheet === 'peek' ? APP.railH : 0) - 8; s = { x: 24, y: 60, w: W - 48 - 56, h: Math.max(120, b - 60) }; }
    else { const c = $('#cap'); const ct = c ? c.getBoundingClientRect().top : H * .6; s = { x: 24, y: 60, w: W - 24 - 140, h: Math.max(160, ct - 60 - 4) }; }
  } else {
    if (st === 'stop') { const top = S.sheet === 'closed' ? H : APP.sheetTop; const b = top - (S.sheet === 'peek' ? APP.railH : 0) - 6; s = { x: 8, y: 56, w: W - 16, h: Math.max(110, b - 56) }; }
    else { const c = $('#cap'); const ct = c ? Math.max(c.getBoundingClientRect().top + 24, H * .28) : H * .5; s = { x: 8, y: 56, w: W - 16, h: Math.max(140, ct - 56) }; }
  }
  s.w = Math.max(80, s.w); s.h = Math.max(80, s.h);
  APP.safe = s;
  A_setStageGlow(s);
}
function A_setStageGlow(s) { const A = app(); A.style.setProperty('--sx', ((s.x + s.w / 2) / APP.W * 100).toFixed(1) + '%'); A.style.setProperty('--sy', ((s.y + s.h / 2) / APP.H * 100).toFixed(1) + '%'); }
/* on phone the readouts and lever live inside the caption block */
function placeInstruments() {
  const A = app(), ro = $('#ro'), lv = $('#lever'), slot = $('#capSlot');
  if (APP.lay === 'phone' && slot) { slot.appendChild(lv); slot.appendChild(ro); }
  else { /* focus order (P1-12): caption, lever, readouts, rail */ if (lv.parentNode !== A || lv.nextElementSibling !== ro) A.insertBefore(lv, $('#rail')); if (ro.parentNode !== A || ro.nextElementSibling !== $('#rail')) A.insertBefore(ro, $('#rail')); }
}

/* ---------- top bar ---------- */
function updateDepthPill() {
  $$('#bDepth .dots i').forEach((d, i) => d.classList.toggle('f', i < S.depth));
  $('#bDepth .pl b').textContent = LEVELS[S.depth];
  $('#bDepth').setAttribute('aria-label', 'Depth: ' + LEVELS[S.depth] + '. Change how much detail is shown.');
}
function updateProgress() {
  const n = LEARNED.size; $('#bProg .cnt').textContent = n + '/13';
  $('#bProg .vl').setAttribute('stroke-dashoffset', (59.7 * (1 - n / 13)).toFixed(1));
  $('#bProg').setAttribute('aria-label', n + ' of 13 stops learned. Progress and settings.');
}
let popFor = null;
function closePop() { const p = $('#pop'); if (p.hidden) return; p.hidden = true; if (popFor) { popFor.setAttribute('aria-expanded', 'false'); popFor.focus(); } popFor = null; }
function openPop(btn, html, label) {
  const p = $('#pop'); if (popFor === btn && !p.hidden) { closePop(); return; }
  p.innerHTML = html; p.hidden = false; p.setAttribute('aria-label', label);
  const r = btn.getBoundingClientRect(); const w = Math.min(380, APP.W - 24);
  p.style.top = (r.bottom + 8) + 'px'; p.style.left = clamp(r.right - w, 12, APP.W - w - 12) + 'px';
  btn.setAttribute('aria-expanded', 'true'); popFor = btn;
  const f = p.querySelector('[aria-pressed=true]') || p.querySelector('button'); f && f.focus();
}
function depthPop() {
  const html = `<h2>How deep?</h2><div class="seg5" role="group" aria-label="Depth">${[1, 2, 3, 4, 5].map(d => `<button data-d="${d}" aria-pressed="${d === S.depth}">${LEVELS[d]}</button>`).join('')}</div><p id="dcap">${DEPTH_CAP[S.depth]}</p><p>Nothing is removed. Parts above your depth fold into one line you can open.</p>`;
  openPop($('#bDepth'), html, 'Depth');
  $$('#pop [data-d]').forEach(b => b.addEventListener('click', () => { setDepth(+b.dataset.d); $$('#pop [data-d]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#dcap').textContent = DEPTH_CAP[S.depth]; }));
}
function setDepth(d) {
  S.depth = clamp(d | 0, 1, 5); PROG.depth = S.depth; saveProg(); updateDepthPill(); applyDepth(); updateRail(); writeHash();
}
function progPop() {
  const n = LEARNED.size, q = quizPct();
  const html = `<h2>Your flight</h2><div class="pp"><svg class="ring" viewBox="0 0 24 24" style="width:36px;height:36px"><circle class="tr" cx="12" cy="12" r="9.5" style="stroke:var(--s-line)"/><circle class="vl" cx="12" cy="12" r="9.5" stroke-dasharray="59.7" stroke-dashoffset="${(59.7 * (1 - n / 13)).toFixed(1)}"/></svg><span><b>${n} of 13</b> stops learned${q != null ? ` · ${q}% on checks` : ''}</span></div>
  <button class="slnk" data-a="list"><svg class="ico"><use href="#i-list"/></svg>See all 13 as a list</button>
  <h2 style="margin-top:14px">Sheet theme</h2><div class="seg5" role="group" aria-label="Theme">${['auto', 'light', 'dark'].map(t => `<button data-t="${t}" aria-pressed="${S.theme === t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
  <h2 style="margin-top:14px">Keyboard</h2><div class="kbd"><kbd>/</kbd><span>Search</span><kbd>← →</kbd><span>Previous / next stop (outside the lesson)</span><kbd>L</kbd><span>Mark learned</span><kbd>V</kbd><span>3D / schematic</span><kbd>Esc</kbd><span>Close</span><kbd>0</kbd><span>Reset the 3D view (canvas focused)</span></div>
  ${storageOK ? '' : '<p>Your browser isn\'t saving progress here, but everything still works.</p>'}`;
  openPop($('#bProg'), html, 'Progress and settings');
  $$('#pop [data-t]').forEach(b => b.addEventListener('click', () => { S.theme = b.dataset.t; applyTheme(); $$('#pop [data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  $('#pop [data-a=list]').addEventListener('click', () => { closePop(); openList(); });
}
function quizPct() { let r = 0, n = 0; Object.values(PROG.quiz).forEach(a => (a || []).forEach(v => { if (v != null) { n++; r += v ? 1 : 0; } })); return n ? Math.round(100 * r / n) : null; }
function setView(v) {
  if (v === '3d' && !APP.gl) { toast('3D isn\'t available on this device.'); v = 'schematic'; }
  S.view = v; const A = app(); A.classList.toggle('schem', v === 'schematic');
  $('#bView').setAttribute('aria-pressed', v === 'schematic'); $('#bView').setAttribute('aria-label', v === 'schematic' ? 'Show the 3D engine' : 'Show the schematic');
  if (v === 'schematic' && W_.SCH) SCH.show();
  drawLeaders();
}

/* ---------- rail ---------- */
function buildRail() {
  const R = $('#rail');
  R.innerHTML = `<button class="rch l" aria-label="Previous stops"><svg class="ico"><use href="#i-chevL"/></svg></button><div class="strip"><div class="inner"><svg class="rl" aria-hidden="true"></svg><div class="nodes" role="toolbar" aria-label="Thirteen stops of the flight"></div><svg class="ico plane" aria-hidden="true"><use href="#i-plane"/></svg></div></div><button class="rch r" aria-label="Next stops"><svg class="ico"><use href="#i-chevR"/></svg></button>`;
  const nodes = $('.nodes', R);
  STOPS.forEach((s, i) => {
    const b = D_.createElement('button'); b.className = 'rn'; b.dataset.i = i; b.tabIndex = i === 0 ? 0 : -1;
    b.innerHTML = `<span class="d"></span><span class="nm">${esc(s.short)}</span>`;
    b.setAttribute('aria-label', `Stop ${i + 1}: ${s.clock} ${s.moment}. ${s.concept}. ${LEVELS[s.level]}.`);
    b.addEventListener('click', () => go(i));
    b.addEventListener('mouseenter', () => { APP.railHover = i; updateRail(); });
    b.addEventListener('mouseleave', () => { APP.railHover = null; updateRail(); });
    b.addEventListener('focus', () => { APP.railHover = i; updateRail(); });
    b.addEventListener('blur', () => { APP.railHover = null; updateRail(); });
    b.addEventListener('keydown', e => {
      let j = null; if (e.key === 'ArrowRight') j = Math.min(12, i + 1); else if (e.key === 'ArrowLeft') j = Math.max(0, i - 1); else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = 12;
      if (j != null) { e.preventDefault(); e.stopPropagation(); const nb = $$('.rn', R)[j]; $$('.rn', R).forEach(x => x.tabIndex = -1); nb.tabIndex = 0; nb.focus(); }
    });
    nodes.appendChild(b);
  });
  $('.rch.l', R).addEventListener('click', () => { const st = $('.strip', R); st.scrollBy({ left: -168, behavior: S.rm ? 'auto' : 'smooth' }); });
  $('.rch.r', R).addEventListener('click', () => { const st = $('.strip', R); st.scrollBy({ left: 168, behavior: S.rm ? 'auto' : 'smooth' }); });
}
function layoutRail() {
  const R = $('#rail'); if (!R || !$('.inner', R)) return;
  /* P1-1: a flight profile. On the phone, or when the docked sheet leaves less than 44 px per stop, it becomes a scrolling strip */
  const asStrip = APP.lay !== 'phone' && (R.clientWidth - 40) / 12 < 44; R.classList.toggle('asstrip', asStrip);
  const phone = APP.lay === 'phone' || asStrip, H = APP.railH; APP.railStrip = phone;
  const width = phone ? 56 * 13 + 24 : R.clientWidth;
  const inner = $('.inner', R); inner.style.width = phone ? width + 'px' : '100%';
  const short = H < 60;
  const pitch = phone ? 56 : (width - 40) / 12, x0 = phone ? 12 + 28 - 16 : 20;
  const baseY = short ? 30 : phone ? 44 : 64, amp = short ? 12 : phone ? 22 : 34;
  const P = STOPS.map((s, i) => [x0 + i * pitch, baseY - ALT[i] * amp]);
  APP.railP = P;
  /* profile: gate flat, climb, plateau, descent, flat; smooth through nodes */
  const pts = [[x0 - 16, baseY]].concat(P).concat([[P[12][0] + 16, baseY]]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], mx = (a[0] + b[0]) / 2; d += ` C${mx},${a[1]} ${mx},${b[1]} ${b[0]},${b[1]}`; }
  const area = d + ` L${pts[pts.length - 1][0]},${baseY + 1} L${pts[0][0]},${baseY + 1} Z`;
  const svg = $('.rl', R); svg.setAttribute('viewBox', `0 0 ${width} ${H}`); svg.style.width = width + 'px';
  const by = H - 4;
  let br = '';
  if (!short) BRACKETS.forEach(([a, b, name], bi) => { const xa = P[a][0] - (a === b ? 18 : 8), xb = P[b][0] + (a === b ? 18 : 8); br += `<path class="brk" data-b="${bi}" d="M${xa},${by - 20}v4H${xb}v-4"/><text class="brl" data-b="${bi}" x="${phone ? (xa + xb) / 2 : xa}" y="${by}"${phone ? ' text-anchor="middle"' : ''}>${name.toUpperCase()}</text>`; });
  svg.innerHTML = `<path class="profa" d="${area}"/><path class="prof" d="${d}"/><path class="profd" id="profd" d="${d}"/>${br}`;
  $$('.rn', R).forEach((b, i) => { b.style.left = P[i][0] + 'px'; b.style.top = P[i][1] + 'px'; b.classList.toggle('eR', P[i][0] > width - (phone ? 60 : 100)); b.classList.toggle('eL', P[i][0] < (phone ? 60 : 90)); });
  R.classList.toggle('tight', !phone && pitch < 66);
  updateRail();
}
function updateRail() {
  const R = $('#rail'); if (!R || !APP.railP) return;
  const cur = S.stage === 'stop' ? S.stop : null, P = APP.railP, strip = APP.railStrip;
  const nx = cur != null && cur < 12 ? cur + 1 : null;
  $$('.rn', R).forEach((b, i) => {
    const s = STOPS[i];
    b.classList.toggle('vis', !!(PROG.seen && PROG.seen[s.id]));
    b.classList.toggle('lrn', LEARNED.has(s.id));
    b.classList.toggle('deep', s.level > S.depth);
    if (i === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    /* the clock prints once: in the label above the current (or hovered) node; the next stop is named too, quieter */
    const show = i === cur || i === APP.railHover || (i === nx && APP.railHover == null && !strip);
    b.classList.toggle('shown', show); b.classList.toggle('nx', i === nx && i !== APP.railHover);
    const txt = i === nx && i !== APP.railHover ? 'Next: ' + s.short : s.clock + ' · ' + s.short;
    const nm = $('.nm', b); if (nm.textContent !== txt) nm.textContent = txt;
  });
  const pi = cur != null ? cur : (PROG.stop != null ? PROG.stop : 0);
  const pl = $('.plane', R); pl.style.left = (P[pi][0] - 22) + 'px'; pl.style.top = (P[pi][1] + 10) + 'px';
  pl.style.opacity = S.stage === 'stop' ? 0 : .55;
  /* on the strip, one level name at a time, centred on the current leg */
  if (strip) { const bi = BRACKETS.findIndex(([a, b]) => pi >= a && pi <= b); $$('.brl', R).forEach(t => { const on = +t.dataset.b === bi; t.style.display = on ? '' : 'none'; if (on) { const [a, b] = BRACKETS[bi]; t.setAttribute('x', clamp(P[pi][0], P[a][0] + 30, Math.max(P[a][0] + 30, P[b][0] - 30))); } }); }
  /* the travelled part of the profile is brighter */
  const pd = $('#profd'); if (pd) { try { const L = pd.getTotalLength(); const tx = P[pi][0]; let lo = 0, hi = L; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (pd.getPointAtLength(m).x < tx) lo = m; else hi = m; } pd.style.strokeDasharray = `${lo} ${L}`; } catch (e) {} }
  if (strip && cur != null) { const st = $('.strip', R); const target = P[cur][0] - st.clientWidth / 2; if (Math.abs(st.scrollLeft - target) > 4) st.scrollTo({ left: target, behavior: S.rm ? 'auto' : 'smooth' }); }
}

/* ---------- readouts, annunciator, lever, tape ---------- */
const RO = { last: {} };
function updateReadouts() {
  const w = world, set = (k, v) => { if (RO.last[k] === v) return; RO.last[k] = v; const el = $(`#ro .r[data-k=${k}] .n`); if (el) el.textContent = v; };
  set('n1', fmt(100 * w.n1, 0)); set('n2', fmt(100 * w.n2, 0)); set('egt', fmt(w.egt, 0)); set('wf', fmt(w.wf, 2));
  const ann = $('#ann'); const m = APP.annText != null ? APP.annText : (w.mode === 'IDLE' || w.mode === 'N1 GOVERNOR' || !w.mode ? '' : w.mode);
  if (ann.textContent !== m) { ann.textContent = m; ann.classList.toggle('hot', /SURGE|FLAME|LIMIT|LOST/.test(m)); }
}
function setLeverUI(v) { const A = app(); A.style.setProperty('--lv', clamp(v, 0, 1).toFixed(3)); const li = $('#leverIn'); if (li && +li.value !== Math.round(v * 100)) li.value = Math.round(v * 100); li && li.setAttribute('aria-valuetext', leverText(v)); }
const leverText = v => (v < .04 ? 'Idle' : v > .96 ? 'Take-off' : Math.abs(v - .8) < .04 ? 'Climb' : 'Between detents') + ', ' + Math.round(v * 100) + '%';
function bindLever() {
  const li = $('#leverIn'); const hist = [];
  const onIn = () => {
    const v = +li.value / 100; const t = now(); hist.push([t, v]); while (hist.length && t - hist[0][0] > 500) hist.shift();
    const fast = hist.length && Math.abs(v - hist[0][1]) > .5;
    APP.lastLeverMove = t;
    leverSet(v, fast);
  };
  li.addEventListener('input', onIn);
  li.addEventListener('focus', () => $('#lever').classList.add('kf')); li.addEventListener('blur', () => $('#lever').classList.remove('kf'));
  li.addEventListener('keydown', e => { if (e.key === 'PageUp') { e.preventDefault(); li.value = Math.min(100, +li.value + 10); onIn(); } if (e.key === 'PageDown') { e.preventDefault(); li.value = Math.max(0, +li.value - 10); onIn(); } });
}
function leverSet(v, fast) {
  if (APP.demoLever) { APP.demoLever = false; APP.demo = null; }
  ENG.lever = v; world.lever = v; setLeverUI(v);
  if (S.stage === 'intro') introLever(v, fast);
}
const TAPE = { buf: [], last: 0 };
function tapeSample(t) {
  if (t - TAPE.last < 50) return; TAPE.last = t;
  TAPE.buf.push({ t: t / 1000, lv: world.lever, wf: world.wf, n1: world.n1, bang: world.bang });
  world.bang = 0;
  while (TAPE.buf.length && t / 1000 - TAPE.buf[0].t > 12) TAPE.buf.shift();
}
function drawTape() {
  const cv = $('#tape'); if (!cv || !cv.offsetParent) return;
  /* P1-2: 320 x 96 with the trace names at their right-hand ends */
  const ph = APP.lay === 'phone', r = cvSetup(cv, ph ? 84 : 96, ph ? 0 : APP.lay === 'pane' ? 260 : 320), x = r.x, h = r.h, B = TAPE.buf; if (!B.length) return;
  const lw = r.w > 220 ? 74 : 0, w = r.w - lw;
  const t1 = B[B.length - 1].t, X = t => w - 4 - (t1 - t) / 12 * (w - 8), Y = (v, mx) => h - 6 - clamp(v / mx, 0, 1.05) * (h - 16);
  x.strokeStyle = CC.line; x.lineWidth = 1; x.beginPath(); x.moveTo(0, h - 5.5); x.lineTo(w, h - 5.5); x.stroke();
  const ln = (f, mx, col, dash) => { x.strokeStyle = col; x.lineWidth = dash ? 1.5 : 2; x.setLineDash(dash ? [5, 4] : []); x.beginPath(); B.forEach((p, i) => { const px = X(p.t), py = Y(f(p), mx); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); x.setLineDash([]); };
  ln(p => p.lv, 1, CC.ink2, true); ln(p => p.wf, 1.4, CC.fuel); ln(p => p.n1, 1.05, CC.ink);
  B.forEach(p => { if (p.bang) { const px = X(p.t); x.strokeStyle = CC.acc; x.lineWidth = 2; x.beginPath(); x.moveTo(px, 2); x.lineTo(px, h - 6); x.stroke(); } });
  if (!lw) return;
  const L = B[B.length - 1], labs = [['lever', Y(L.lv, 1), CC.ink2], ['fuel', Y(L.wf, 1.4), CC.fuel], ['fan speed', Y(L.n1, 1.05), CC.ink]].sort((a0, b0) => a0[1] - b0[1]);
  for (let i = 1; i < labs.length; i++) if (labs[i][1] - labs[i - 1][1] < 15) labs[i][1] = labs[i - 1][1] + 15;
  const over = labs[labs.length - 1][1] - (h - 8); if (over > 0) labs.forEach(l => l[1] -= over);
  x.font = FU6; x.textAlign = 'left'; x.textBaseline = 'middle'; labs.forEach(([t, y, c]) => { x.fillStyle = c; x.fillText(t, w + 6, Math.max(8, y)); });
}

/* ---------- caption ---------- */
const CAP = { key: '' };
function setCaption(html, key) {
  const c = $('#cap'); if (CAP.key === key && key) return; CAP.key = key;
  const ro = $('#ro'), lv = $('#lever'); const keep = APP.lay === 'phone';
  if (keep) { app().appendChild(ro); app().appendChild(lv); }
  const old = c.firstElementChild;
  const put = () => {
    c.innerHTML = `<div class="capin">${html}</div>`;
    placeInstruments(); bindCapLinks(c); computeSafe(); if (W_.SCN && SCN.ready) SCN.refit();
  };
  if (old && !S.rm) { old.classList.add('out'); setTimeout(put, 150); } else put();
}
function bindCapLinks(c) {
  $$('[data-go]', c).forEach(b => b.addEventListener('click', () => { const g = b.dataset.go; if (g === 'list') openList(); else if (g === 'over') goOverview(); else if (g === 'exercises') openList('exercises'); else if (g === 'continue') go(PROG.stop != null ? PROG.stop : 0); else go(+g); }));
  $$('[data-act]', c).forEach(b => b.addEventListener('click', () => CAPACT[b.dataset.act] && CAPACT[b.dataset.act]()));
  $$('.gt-term', c).forEach(bindTerm);
}
const CAPACT = {};
const TAPECAP = '<p class="tapecap">The gap between the dashed line and the green one is me.</p>';
const pBtn = (label, attr) => `<button class="btn-p" ${attr}>${esc(label)}<svg class="ico"><use href="#i-arrowR"/></svg></button>`;
function capIntro() {
  const ph = APP.introPhase;
  let html;
  if (ph === 'wait' || ph === 'demo') html = `<p class="eyebrow">Module 11 of 13 · Controls, sensors &amp; systems</p><h1 class="h1s">Slam the lever. See what I do with it.</h1><p class="body">${ph === 'demo' ? 'Like this. ' : ''}The engine is idling. Push the thrust lever to Take‑off as fast as you like.</p><div id="capSlot" class="capslot"></div>${TAPECAP}<div class="capacts"><button class="lnk" data-act="skip">Skip to the flight plan</button></div>`;
  else if (ph === 'slam') html = `<p class="eyebrow">Module 11 of 13 · Controls, sensors &amp; systems</p><h1 class="h1s">${APP.slamFast ? 'You slammed it.' : 'You pushed it to Take‑off.'} Now watch the fuel.</h1><p class="body">The lever is at Take‑off already. The fuel isn't. I'm feeding it in along a curve, as fast as the compressor can take.</p><div id="capSlot" class="capslot"></div>${TAPECAP}`;
  else if (ph === 'surge') html = `<p class="eyebrow">Same slam, limiter off</p><h1 class="h1s">That's what I prevent.</h1><p class="body">All the fuel at once: the compressor stalls, pressure collapses, hot gas coughs forwards and the engine stops accelerating. We'll come back to it at take-off.</p><div id="capSlot" class="capslot"></div><div class="capacts">${pBtn('Start the flight', 'data-go="0"')}</div>`;
  else html = `<p class="eyebrow">Module 11 of 13 · Controls, sensors &amp; systems</p><h1 class="h1s">You asked for everything now. I took ${APP.slamT ? (APP.slamT < 7.5 && APP.slamT > 6.5 ? 'seven seconds' : fmt(APP.slamT, 1) + ' seconds') : 'seven seconds'}.</h1><p class="like">Think of it like a good waiter with a full tray. You shout "hurry", he walks fast, but he never runs. Running spills everything.</p><p class="body">If I had obeyed you and dumped all the fuel in at once, the compressor would have choked and coughed fire out of the front. That's called a surge. Your lever isn't a tap. It's a request. I'm the computer that decides how to grant it, 50 times a second. I'm the FADEC. Today, you're me.</p><div id="capSlot" class="capslot"></div>${TAPECAP}<div class="capacts">${pBtn('Start the flight', 'data-go="0"')}<button class="btn-o" data-act="surge">Do that again without the limiter</button></div>`;
  if (APP.glFail && !APP.noteShown) html += `<p class="fbnote">Showing the flat diagram because 3D isn't available on this device.</p>`;
  setCaption(html, 'intro-' + ph + (APP.glFail ? 'f' : ''));
}
function capOverview(msg) {
  const cont = PROG.stop != null;
  let html = `<p class="eyebrow">Module 11 of 13 · ${cont ? 'Welcome back' : 'Flight plan'}</p>`;
  if (msg) html += `<h1 class="h1s">${msg}</h1>`;
  else if (cont && PROG.introSeen && !APP.sawOverviewThisVisit) html += `<h1 class="h1s">Welcome back. You were at <span style="color:var(--accent-text)">${esc(STOPS[PROG.stop].short)}</span>.</h1>`;
  else html += `<h1 class="h1s">One flight. <em>Thirteen decisions.</em></h1>`;
  html += `<p class="body">Pick up where you left off, or tap any moment of the flight. Drag the engine to look around; the lever still works.</p><div id="capSlot" class="capslot"></div><div class="capacts">${pBtn(cont ? 'Continue the flight' : 'Start the flight', 'data-go="continue"')}<button class="lnk" data-go="list">See all 13 as a list</button></div>`;
  if (APP.glFail) html += `<p class="fbnote">Showing the flat diagram because 3D isn't available on this device.</p>`;
  setCaption(html, 'over' + (msg || '') + cont);
}
/* P0-11: the back link and the next-module link work in the repo layout and standalone */
const L_INREPO = typeof IN_REPO !== 'undefined' ? IN_REPO : /\/modules\/10-controls-sensors-systems\//.test(location.pathname);
const L_REPO = typeof REPO !== 'undefined' ? REPO : 'https://github.com/moiz-lakkadkutta/jet-engine-academy';
const L_TREE = typeof TREE !== 'undefined' ? TREE : L_INREPO ? '../../knowledge-tree/index.html' : L_REPO + '/tree/main/knowledge-tree';
const L_NEXT = L_INREPO ? '../11-testing-certification-mro/' : L_REPO + '/tree/main/modules/11-testing-certification-mro';
const L_EX = (typeof EX_TREE !== 'undefined' ? EX_TREE : L_REPO + '/tree/main/modules/10-controls-sensors-systems/exercises');
const extA = L_INREPO ? '' : ' target="_blank" rel="noopener"';
function bindLinks() {
  const b = $('#backTree'); if (!b) return; b.href = L_TREE; if (!L_INREPO) { b.target = '_blank'; b.rel = 'noopener'; }
  $('.bt', b).textContent = L_INREPO ? 'Knowledge tree' : 'Course'; b.setAttribute('aria-label', L_INREPO ? 'Back to the knowledge tree' : 'The whole course, on GitHub');
}
/* P1-7: a flight log, after the engine has spooled down */
function flightLog() {
  const W0 = 320, H0 = 64, xs = i => 12 + i * (W0 - 24) / 12, ys = i => 44 - ALT[i] * 30;
  let d = `M${xs(0)},${ys(0)}`; for (let i = 1; i < 13; i++) { const mx = (xs(i - 1) + xs(i)) / 2; d += ` C${mx},${ys(i - 1)} ${mx},${ys(i)} ${xs(i)},${ys(i)}`; }
  const nodes = STOPS.map((s0, i) => { const l = LEARNED.has(s0.id), v = PROG.seen && PROG.seen[s0.id]; return `<g transform="translate(${xs(i)} ${ys(i)})"><title>${esc(s0.short)}${l ? ': learned' : v ? ': visited' : ''}</title><circle r="${l ? 6 : 4.5}" class="${l ? 'l' : v ? 'v' : ''}"/>${l ? '<path d="M-2.6 .2l1.8 1.8 3.4-3.6"/>' : ''}</g>`; }).join('');
  const q = quizPct(), b = PROG.best.slam, st = PROG.best.start, n = LEARNED.size, seen = Object.keys(PROG.seen || {}).length;
  const rows = [];
  if (n) rows.push([n + ' of 13', 'stops learned']); else if (seen) rows.push([seen + ' of 13', 'stops visited']);
  if (q != null) rows.push([q + '%', 'right on the checks']);
  if (b) rows.push([fmt(b, 1) + ' s', 'your best take-off spool-up (I took 7.0 s)']);
  if (st) rows.push([st + ' °C', 'your best start margin below the 725 °C limit']);
  return `<figure class="flog" aria-label="Flight log"><svg viewBox="0 0 ${W0} ${H0}" aria-hidden="true"><path class="fa" d="${d} L${xs(12)},${H0 - 6} L${xs(0)},${H0 - 6} Z"/><path class="fp" d="${d}"/>${nodes}</svg>${rows.length ? `<dl>${rows.map(r0 => `<div><dt>${r0[0]}</dt><dd>${r0[1]}</dd></div>`).join('')}</dl>` : ''}</figure>`;
}
function capFinish() {
  const html = `<p class="eyebrow">2:05:00 · Engines off</p><h1 class="h1s">Shutdown. <em>You flew it.</em></h1><p class="body">You sensed, metered, lit, held, limited, voted, bled, heated, listened, proved and predicted. That's the whole nervous system of a jet engine.</p>${flightLog()}<div class="capacts">${pBtn('Open the hands-on exercises', 'data-go="exercises"')}</div><div class="capacts"><a class="lnk" href="${L_NEXT}"${extA}>Next module: Testing, certification &amp; MRO</a><a class="lnk" href="${L_TREE}"${extA}>${L_INREPO ? 'Back to the knowledge tree' : 'The whole course'}</a></div><div id="capSlot" class="capslot"></div>`;
  /* the engine spools down first; the words arrive when it has */
  const wait = S.rm || ENG.n1 < .25 ? 0 : 2600; clearTimeout(APP.finT);
  if (wait) { setCaption(`<p class="eyebrow">2:05:00 · Engines off</p><p class="body spool">Fuel off. Spooling down…</p><div id="capSlot" class="capslot"></div>`, 'finish-spool'); APP.finT = setTimeout(() => { if (S.stage === 'finish') setCaption(html, 'finish'); }, wait); }
  else setCaption(html, 'finish');
}
function capStopWide() {
  /* wide, sheet collapsed: the caption column shows the stop's caption */
  const s = STOPS[S.stop];
  const html = `<p class="eyebrow">Stop ${s.i + 1} of 13 · ${esc(s.clock)} ${esc(s.short)} · ${LEVELS[s.level]}</p><h1 class="h1s">${esc(s.title)}</h1><p class="like">${esc(s.hook)}</p><div class="capacts">${pBtn('Take the controls', 'data-act="controls"')}</div><div class="capacts">${s.i > 0 ? `<button class="lnk" data-go="${s.i - 1}"><svg class="ico"><use href="#i-chevL"/></svg>Previous</button>` : ''}${s.i < 12 ? `<button class="lnk" data-go="${s.i + 1}">Next stop<svg class="ico"><use href="#i-chevR"/></svg></button>` : ''}</div><div id="capSlot"></div>`;
  setCaption(html, 'stop' + s.i);
}
CAPACT.controls = () => { setSheet(APP.lay === 'wide' ? 'docked' : 'half'); scrollToBench(); };
CAPACT.skip = () => { endIntro(); goOverview(); };
CAPACT.surge = () => introSurge();

/* ---------- P0-2: bench mode on the phone sheet, --bench-vh for the bench kit ---------- */
function benchMode() {
  const sh = $('#sheet'), body = $('#shBody'); if (!sh || !body) return;
  const host = $('#benchHost', body); let on = false;
  if ((APP.lay === 'phone' || APP.lay === 'pane') && S.sheet === 'half' && S.stage === 'stop' && host) {
    const hb = host.getBoundingClientRect(), bb = body.getBoundingClientRect(), was = sh.classList.contains('benchmode');
    on = hb.top < bb.bottom - (was ? 0 : 120) && hb.bottom > bb.top + (was ? 40 : 160);
  }
  if (sh.classList.contains('benchmode') !== on) { sh.classList.toggle('benchmode', on); app().classList.toggle('benchmode', on); }
  const vh = body.clientHeight; if (vh && vh !== APP.benchVh) { APP.benchVh = vh; body.style.setProperty('--bench-vh', String(vh)); }
  const ch = $('#shChips'); if (ch) ch.classList.toggle('ovf', ch.scrollWidth - ch.scrollLeft - ch.clientWidth > 4);
}
function bindBenchMode() {
  let q = 0; const kick = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; benchMode(); }); };
  $('#shBody').addEventListener('scroll', kick, { passive: true });
  $('#sheet').addEventListener('transitionend', kick); $('#shHead').addEventListener('transitionend', kick);
  $('#shChips').addEventListener('scroll', kick, { passive: true });
  /* short names in the chip row whatever renders it */
  const relabel = () => $$('#shChips button[data-p]').forEach(b => { const t = PART_CHIP[b.dataset.p]; if (t && b.textContent !== t) { b.textContent = t; b.setAttribute('aria-label', PART_NAME[b.dataset.p]); } });
  if (W_.MutationObserver) new MutationObserver(() => { relabel(); kick(); }).observe($('#shChips'), { childList: true });
  relabel(); kick();
}

/* ---------- glossary popovers ---------- */
const GL_BY = {}; GLOSS.forEach(g => GL_BY[g[0].toLowerCase()] = g);
let gpopFor = null;
function showGloss(el) {
  const g = GL_BY[(el.dataset.g || '').toLowerCase()]; if (!g) return;
  const p = $('#gpop'); p.innerHTML = `<b>${esc(g[0])}</b>${g[1] && g[1] !== g[0] ? `<span class="gx">${esc(g[1])}</span>` : ''}${esc(g[2])}`;
  p.hidden = false; const r = el.getBoundingClientRect(); const pw = Math.min(300, APP.W - 24);
  p.style.left = clamp(r.left, 12, APP.W - pw - 12) + 'px';
  const ph = p.offsetHeight; p.style.top = (r.bottom + 8 + ph > APP.H ? r.top - ph - 8 : r.bottom + 8) + 'px';
  gpopFor = el; el.setAttribute('aria-describedby', 'gpop');
}
function hideGloss() { const p = $('#gpop'); p.hidden = true; if (gpopFor) gpopFor.removeAttribute('aria-describedby'); gpopFor = null; }
function bindTerm(el) {
  el.addEventListener('click', e => { e.stopPropagation(); if (gpopFor === el) hideGloss(); else showGloss(el); });
  el.addEventListener('focus', () => showGloss(el)); el.addEventListener('blur', hideGloss);
  el.addEventListener('mouseenter', () => showGloss(el)); el.addEventListener('mouseleave', () => { if (D_.activeElement !== el) hideGloss(); });
}
/* wrap the first use of each glossary term inside root (text nodes only, skipping equations, code, buttons, benches) */
function glossify(root, used) {
  const keys = GLOSS.map(g => g[0]).sort((a, b) => b.length - a.length);
  const reS = keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const re = new RegExp('(^|[^A-Za-z0-9])(' + reS + ')(?![A-Za-z0-9])', 'g');
  const walker = D_.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode.closest('.eq,code,button,a,.bench,.glink,h2,h3,legend,.qo,.worked') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; let n; while ((n = walker.nextNode())) nodes.push(n);
  nodes.forEach(tn => {
    const txt = tn.nodeValue; re.lastIndex = 0; let m, out = null, last = 0;
    while ((m = re.exec(txt))) {
      const term = m[2], key = term.toLowerCase(); const g = GL_BY[key];
      const exact = GLOSS.find(q => q[0] === term) || (g && g[0].toLowerCase() === g[0] ? g : null);
      if (!g || used.has(key) || !exact) continue;
      used.add(key); out = out || D_.createDocumentFragment();
      const st = m.index + m[1].length; out.appendChild(D_.createTextNode(txt.slice(last, st)));
      const b = D_.createElement('button'); b.className = 'glink'; b.dataset.g = term; b.textContent = term; bindTerm(b); out.appendChild(b);
      last = st + term.length;
    }
    if (out) { out.appendChild(D_.createTextNode(txt.slice(last))); tn.parentNode.replaceChild(out, tn); }
  });
}

/* ---------- search ---------- */
let SIDX = null;
function buildIndex() {
  const I = [], strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
  STOPS.forEach(s => {
    I.push({ t: s.short + ': ' + s.concept, w: `Stop ${s.i + 1} · ${s.clock}`, c: s.title, k: s.i, part: 'hook', text: s.short + ' ' + s.concept + ' ' + s.moment + ' ' + s.title + ' ' + s.job + ' ' + s.id });
    I.push({ t: s.benchTitle, w: `${s.short} · Intuition (bench)`, c: 'The hands-on bench for ' + s.concept.toLowerCase(), k: s.i, part: 'intuition', text: s.benchTitle + ' bench ' + strip(s.intuition) });
    I.push({ t: 'Hook: ' + s.short, w: `${s.short} · Hook`, c: s.hook, k: s.i, part: 'hook', text: s.hook + ' ' + s.surprise });
    s.chips.forEach(c => I.push({ t: c[1], w: `${s.short} · In the engine`, c: c[2], k: s.i, part: 'engine', text: c[1] + ' ' + c[2], comp: c[0] }));
    I.push({ t: 'The maths of ' + s.concept.toLowerCase(), w: `${s.short} · The maths`, c: strip(s.maths.steps[0][0]), k: s.i, part: 'maths', text: s.maths.steps.map(q => strip(q[0] + ' ' + q[2])).join(' ') + ' ' + s.maths.worked.map(strip).join(' ') });
    s.tries.forEach(t => I.push({ t: t.title, w: `${s.short} · Try it`, c: strip(t.how), k: s.i, part: 'try', text: t.title + ' ' + strip(t.how) }));
    I.push({ t: 'Go deeper: ' + s.concept, w: `${s.short} · Go deeper`, c: strip(s.read).slice(0, 120), k: s.i, part: 'deeper', text: strip(s.deeper) + ' ' + strip(s.read) });
    I.push({ t: 'Check yourself: ' + s.short, w: `${s.short} · Check yourself`, c: s.quiz.length + ' questions', k: s.i, part: 'check', text: s.quiz.map(q => q.q).join(' ') });
  });
  ANALOGIES.forEach(a => I.push({ t: a[0], w: `Analogy · ${STOPS[a[2] - 1].short}`, c: a[1], k: a[2] - 1, part: 'hook', text: a[0] + ' ' + a[1], an: 1 }));
  GLOSS.forEach(g => I.push({ t: g[0] + (g[1] && g[1] !== g[0] ? ' (' + g[1] + ')' : ''), w: 'Glossary', c: g[2], k: null, gloss: g, text: g[0] + ' ' + g[1] + ' ' + g[2] }));
  EXERCISES.forEach(e => I.push({ t: e.title, w: 'Hands-on exercise', c: e.find, ex: e, text: e.title + ' ' + e.find + ' ' + e.file }));
  I.forEach(r => { r.words = norm(r.t + ' ' + r.text).split(' ').filter(Boolean); r.tw = norm(r.t).split(' '); });
  SIDX = I;
}
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
function ed1(a, b) { /* edit distance <= 1 */
  if (a === b) return true; const la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false;
  let i = 0, j = 0, e = 0; while (i < la && j < lb) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (la > lb) i++; else if (lb > la) j++; else { i++; j++; } }
  return e + (la - i) + (lb - j) <= 1;
}
function searchQ(q) {
  if (!SIDX) buildIndex();
  const toks = norm(q).split(' ').filter(Boolean); if (!toks.length) return [];
  const score = (r, fuzzy) => { let sc = 0; for (const t of toks) { const hitT = r.tw.some(w => w.startsWith(t)); const hit = hitT || r.words.some(w => w.startsWith(t)) || (fuzzy && t.length >= 5 && r.words.some(w => ed1(w.slice(0, Math.max(t.length, w.length)), t) || ed1(w, t))); if (!hit) return 0; sc += hitT ? 3 : 1; } return sc + (r.gloss && toks.some(t => r.gloss[0].toLowerCase() === t) ? 6 : 0); };
  let res = SIDX.map(r => [score(r, false), r]).filter(a => a[0] > 0);
  if (!res.length) res = SIDX.map(r => [score(r, true), r]).filter(a => a[0] > 0);
  return res.sort((a, b) => b[0] - a[0]).slice(0, 8).map(a => a[1]);
}
let srchSel = 0, srchRes = [], srchReturn = null;
function openSearch() { srchReturn = D_.activeElement; const s = $('#srch'); s.hidden = false; const i = $('#sq'); i.value = ''; renderSearch(); setTimeout(() => i.focus(), 30); }
function closeSearch() { $('#srch').hidden = true; if (srchReturn && srchReturn.focus) srchReturn.focus(); }
function renderSearch() {
  const q = $('#sq').value; const box = $('#sres');
  if (!q.trim()) { box.innerHTML = `<div class="nores">Try a part (<b>pump</b>), an idea (<b>surge</b>), or an abbreviation (<b>EGT</b>, <b>MC/DC</b>).</div>`; srchRes = []; return; }
  srchRes = searchQ(q); srchSel = 0;
  if (!srchRes.length) { box.innerHTML = `<div class="nores">Nothing for '${esc(q)}'. Try a part name like 'pump', or an abbreviation like 'EGT'. I know ${GLOSS.length} terms.</div>`; return; }
  box.innerHTML = srchRes.map((r, i) => `<div class="opt" role="option" id="so${i}" aria-selected="${i === 0}" data-i="${i}"><span class="n">${esc(r.t)}</span><span class="w">${esc(r.w)}</span><span class="s${r.an ? ' an' : ''}">${esc(r.c)}</span></div>`).join('');
  $('#sq').setAttribute('aria-activedescendant', 'so0');
  $$('#sres .opt').forEach(o => { o.addEventListener('click', () => pickSearch(+o.dataset.i)); o.addEventListener('mousemove', () => { srchSel = +o.dataset.i; markSel(); }); });
}
function markSel() { $$('#sres .opt').forEach((o, i) => o.setAttribute('aria-selected', i === srchSel)); $('#sq').setAttribute('aria-activedescendant', 'so' + srchSel); const el = $('#so' + srchSel); el && el.scrollIntoView({ block: 'nearest' }); }
function pickSearch(i) {
  const r = srchRes[i]; if (!r) return; closeSearch();
  if (r.ex) { openList('exercises'); return; }
  if (r.gloss) { toast(r.gloss[0] + ': ' + r.gloss[2], 5000); return; }
  go(r.k, { part: r.part, open: true, comp: r.comp });
}
function bindSearch() {
  $('#bSearch').addEventListener('click', openSearch);
  $('#sx').addEventListener('click', closeSearch);
  $('#srch .dim').addEventListener('click', closeSearch);
  $('#sq').addEventListener('input', renderSearch);
  $('#sq').addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); srchSel = Math.min(srchRes.length - 1, srchSel + 1); markSel(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); srchSel = Math.max(0, srchSel - 1); markSel(); }
    else if (e.key === 'Enter') { e.preventDefault(); pickSearch(srchSel); }
    else if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
  });
}

/* ---------- hash routing ---------- */
let hashLock = false;
function writeHash() {
  if (!W_.history || !history.replaceState) return;
  let h = '';
  if (S.stage === 'stop') h = `#k=${STOPS[S.stop].id}&part=${S.part}&depth=${S.depth}`;
  else if (S.stage === 'overview') h = `#flight&depth=${S.depth}`;
  else if (S.stage === 'finish') h = '#finish';
  hashLock = true; try { history.replaceState(null, '', location.pathname + location.search + h); } catch (e) {} setTimeout(() => hashLock = false, 0);
}
function readHash() {
  const H = new URLSearchParams(location.hash.replace(/^#/, ''));
  const k = H.get('k'); if (H.get('depth')) setDepth(+H.get('depth'));
  if (k) { const s = STOPBY[k]; if (s) go(s.i, { part: H.get('part') || null, open: !!H.get('part') }); else goOverview("I couldn't find that stop. Here's the whole flight."); }
  else if (H.has('finish')) goFinish();
  else if (H.has('flight')) goOverview();
}

/* ---------- keyboard ---------- */
function bindKeys() {
  D_.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase(), typing = tag === 'input' && e.target.type !== 'range' && e.target.type !== 'checkbox' && e.target.type !== 'radio' || tag === 'textarea';
    if (e.key === 'Escape') { if (!$('#srch').hidden) return closeSearch(); if (!$('#pop').hidden) return closePop(); if (!$('#gpop').hidden) return hideGloss(); if (S.stage === 'stop' && S.sheet !== 'closed' && S.sheet !== 'peek') { stepSheetDown(); return; } }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/') { e.preventDefault(); openSearch(); return; }
    const inSheet = e.target.closest && e.target.closest('#sheet');
    const onCanvas = e.target.id === 'gl';
    if (e.key === 'v' || e.key === 'V') { setView(S.view === '3d' ? 'schematic' : '3d'); return; }
    if ((e.key === 'l' || e.key === 'L') && S.stage === 'stop') { const k = STOPS[S.stop].id; setLearned(k, !LEARNED.has(k)); return; }
    if (inSheet || onCanvas || tag === 'input' || (e.target.closest && e.target.closest('#rail,.bench'))) return;
    if (e.key === 'ArrowRight' && S.stage === 'stop' && S.stop < 12) go(S.stop + 1);
    if (e.key === 'ArrowLeft' && S.stage === 'stop' && S.stop > 0) go(S.stop - 1);
  });
  D_.addEventListener('click', e => { if (!$('#pop').hidden && !e.target.closest('#pop') && !e.target.closest('#bDepth,#bProg')) closePop(); if (!e.target.closest('.glink,.gt-term')) hideGloss(); });
}
