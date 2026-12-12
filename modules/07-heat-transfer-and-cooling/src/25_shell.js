/* ================================================================
   shell: layout, top bar, level filter, theme, progress, lesson list
   ================================================================ */
const app = $('#app'), lsc = $('#lsc'), lbody = $('#lbody');
const BEATS = [['hook', 'Hook'], ['intu', 'Intuition'], ['eng', 'In the engine'], ['maths', 'The maths'], ['try', 'Try it'], ['deep', 'Go deeper'], ['check', 'Check yourself']];
const BLABEL = { hook: 'HOOK', intu: 'INTUITION', eng: 'IN THE ENGINE', maths: 'THE MATHS', try: 'TRY IT', deep: 'GO DEEPER', check: 'CHECK YOURSELF' };
let CH = [], CHI = {};               // filled by chapters part
const ACTS = ['', 'The impossible blade', 'The rest of the hot engine', 'How we know'];

/* ---------- layout ---------- */
function layoutNow() {
  const w = app.clientWidth || innerWidth;
  const L = w >= 1180 ? 'wide' : w >= 720 ? 'pane' : 'phone';
  if (L !== S.layout) { app.classList.remove('wide', 'pane', 'phone'); app.classList.add(L); S.layout = L; }
  else if (!app.classList.contains(L)) app.classList.add(L);
  const colW = clamp(Math.round(w * .38), 460, 560);
  app.style.setProperty('--colW', colW + 'px'); app.style.setProperty('--sx', (24 + colW) + 'px');
  app.classList.toggle('full', L === 'phone' && S.phoneSize === 'full');
  app.classList.toggle('mini', L === 'phone' && S.phoneSize === 'mini');
  const hh = innerHeight;
  const stH = S.phoneSize === 'mini' ? .24 * hh : S.phoneSize === 'full' ? hh - 96 : .38 * hh;
  app.style.setProperty('--stH', Math.round(stH) + 'px');
  emit('resize');
}
/* the safe rectangle: where the subject must fit, in stage pixels */
function safeRect() {
  const st = $('#stage'), W = st.clientWidth, H = st.clientHeight, ro = $('#ro'), ctl = $('#ctl');
  const roOn = ro && ro.style.display !== 'none' && ro.offsetWidth > 0;
  if (S.layout === 'wide') {
    const x0 = 24 + parseFloat(getComputedStyle(app).getPropertyValue('--colW')) + 20;
    const x1 = W - (roOn ? 20 + ro.offsetWidth + 16 : 24);
    const capB = ['#scap.on', '#note2d.on'].reduce((m, q) => { const e = $(q); return e && e.offsetHeight ? Math.max(m, e.offsetTop + e.offsetHeight + 10) : m; }, 0);
    const y0 = Math.max((H <= 880 ? 48 : 56) + 12, capB), y1 = H - (ctl.offsetHeight + 30);
    return { x: x0, y: y0, w: Math.max(80, x1 - x0), h: Math.max(80, y1 - y0) };
  }
  if (S.layout === 'pane') { const x1 = W - (roOn ? 12 + ro.offsetWidth + 10 : 12); return { x: 12, y: 50, w: Math.max(80, x1 - 12), h: Math.max(60, H - 50 - 64) }; }
  const bot = ['#scap.on', '#cbar.on'].reduce((m, q) => { const e = $(q); return e && e.offsetHeight ? Math.max(m, H - e.offsetTop + 6) : m; }, S.phoneSize === 'mini' ? 56 : 96);
  return { x: 6, y: 44, w: W - (S.phoneSize === 'mini' ? 12 : 44), h: Math.max(40, H - 44 - bot) };
}
/* the rectangle a picture of this aspect is framed in (3D pose or 2D drawing): on a phone the readout card sits in the top-right corner, so the model goes beside it or below it, whichever keeps it bigger */
function fitRect(box) {
  const r = safeRect(); if (S.layout !== 'phone') return r;
  const st = $('#stage'), ro = $('#ro'); if (!ro || ro.style.display === 'none' || !ro.offsetWidth || ro.classList.contains('off')) return r;
  const sb = st.getBoundingClientRect(); let rx = 1e9, rb = 0; [...ro.children].forEach(c => { if (!c.offsetWidth) return; const b = c.getBoundingClientRect(); rx = Math.min(rx, b.left - sb.left); rb = Math.max(rb, b.bottom - sb.top); });
  if (rx > 1e8) return r;
  const sc = q => Math.min(q.w / box[0], q.h / box[1]);
  const A = { x: r.x, y: r.y, w: Math.max(80, rx - 8 - r.x), h: r.h }, yb = Math.max(r.y, rb + 6), B = { x: r.x, y: yb, w: r.w, h: Math.max(40, r.y + r.h - yb) };
  const best = sc(A) >= sc(B) ? A : B;
  return sc(best) >= 0.85 * sc(r) ? best : r;
}
function setPhoneSize(sz) { if (S.phoneSize === sz) return; S.phoneSize = sz; layoutNow(); emit('pose-refit'); $('#peekT').textContent = S.ch ? CHI[S.ch].title : 'Staying cool'; }

/* ---------- theme ---------- */
function applyTheme() {
  const r = D_.documentElement; r.classList.remove('theme-light', 'theme-dark');
  if (S.theme === 'light') r.classList.add('theme-light'); else if (S.theme === 'dark') r.classList.add('theme-dark');
  const b = $('#themeBtn'); const n = { auto: ['auto', 'Theme: automatic'], light: ['sun', 'Theme: light'], dark: ['moon', 'Theme: dark'] }[S.theme];
  b.innerHTML = ico(n[0]); b.setAttribute('aria-label', n[1] + '. Change theme'); b.dataset.tip = n[1];
  emit('theme');
}
function paintUnit() { const b = $('#unitBtn'); b.textContent = S.unit === 'C' ? '°C' : 'K'; b.setAttribute('aria-label', 'Temperatures in ' + (S.unit === 'C' ? 'degrees Celsius' : 'kelvin') + '. Switch units'); b.dataset.tip = S.unit === 'C' ? 'Showing °C. Tap for kelvin' : 'Showing kelvin. Tap for °C'; }
$('#unitBtn').addEventListener('click', () => { S.unit = S.unit === 'C' ? 'K' : 'C'; store.set('jea-h-unit', S.unit); paintUnit(); paintReadouts(); paintControls(); emit('unit'); if (S.hookStep >= 0) renderLesson(); });
['chL', 'chR'].forEach((id, k) => $('#' + id).addEventListener('click', () => { const c = $('#tchips'); c.scrollBy({ left: (k ? 1 : -1) * c.clientWidth * 0.7, behavior: S.rm ? 'auto' : 'smooth' }); }));
/* The chevrons show where the strip is (or is heading, while a centring scroll runs), so their state never depends on
   how far a smooth scroll has got. Set on every scroll, on scrollend and straight after each centring. */
let chipGoal = null;
function chipBtns() {
  const c = $('#tchips'), max = Math.max(0, c.scrollWidth - c.clientWidth);
  const x = chipGoal == null ? c.scrollLeft : chipGoal;
  $('#chL').disabled = x < 4; $('#chR').disabled = x > max - 4;
}
$('#tchips').addEventListener('scroll', () => { const c = $('#tchips'); if (chipGoal != null && Math.abs(c.scrollLeft - chipGoal) < 1) chipGoal = null; chipBtns(); }, { passive: true });
$('#tchips').addEventListener('scrollend', () => { chipGoal = null; chipBtns(); }, { passive: true });
['pointerdown', 'wheel'].forEach(ev => $('#tchips').addEventListener(ev, () => { chipGoal = null; }, { passive: true }));
$('#themeBtn').addEventListener('click', () => { S.theme = { auto: 'light', light: 'dark', dark: 'auto' }[S.theme]; store.set('jea-h-theme', S.theme); applyTheme(); });

/* ---------- progress + done (mirrored into the tree) ---------- */
function setDone(id, v) {
  if (v) S.done.add(id); else S.done.delete(id);
  store.set('jea-h-done', JSON.stringify([...S.done]));
  try {
    const t = new Set(store.json('jet-tree-learned', [])); if (v) t.add(id); else t.delete(id);
    store.set('jet-tree-learned', JSON.stringify([...t]));
  } catch (e) {}
  paintProgress(); paintChips(); $$('.learned').forEach(b => { if (b.dataset.id === id) { b.setAttribute('aria-pressed', String(v)); b.innerHTML = ico('check') + (v ? 'Learned' : 'Mark as learned'); } });
  if (!S.ch) renderLesson();
}
function paintProgress() {
  const n = S.done.size; $('#progCnt').textContent = n + '/12';
  $('#progBtn').setAttribute('aria-label', `${n} of 12 chapters learned. Open progress`);
  $('#progBtn .vl').setAttribute('stroke-dashoffset', String(65.97 * (1 - n / 12)));
}
/* ---------- level filter ---------- */
const visibleCh = L => (L || S.level) <= 1 ? CH.filter(c => c.id === 'h1') : CH.filter(c => c.lv <= (L || S.level));
function setLevel(L) { S.level = clamp(L, 1, 5); store.set('jea-h-level', String(S.level)); paintLevelBtn(); paintChips(); renderLesson(); closePops(); }
function paintLevelBtn() { $('#lvBtn').innerHTML = `<i style="width:8px;height:8px;border-radius:50%;background:${LVC[S.level]}"></i><span class="t">Level: up to&nbsp;</span><b>${S.level === 5 ? 'PhD' : LVN[S.level]}</b>${ico('down')}`; $('#lvBtn').setAttribute('aria-label', 'Level filter: up to ' + LVN[S.level]); }
function openLevel() {
  const p = $('#popLevel'); p.innerHTML = '<h4>Show chapters up to</h4>';
  for (let l = 1; l <= 5; l++) p.appendChild(h('button', { type: 'button', cls: 'lvrow', role: 'menuitemradio', 'aria-checked': String(l === S.level), html: `<span class="d" style="background:${LVC[l]}"></span><span><span class="x">${LVN[l]}</span><span class="y">Roughly: ${LVR[l]}</span></span>`, onclick: () => setLevel(l) }));
  p.appendChild(h('p', { cls: 'small', style: 'color:var(--ink-2);margin:8px 4px 2px;font-size:14px', text: 'Hidden chapters are listed at the end, one tap away.' }));
  togglePop('popLevel', $('#lvBtn'));
}
$('#lvBtn').addEventListener('click', openLevel);
function openProg() {
  const p = $('#popProg'); p.innerHTML = '<h4>Your progress</h4>';
  CH.forEach(c => p.appendChild(h('button', { type: 'button', cls: 'prow' + (S.done.has(c.id) ? ' done' : ''), html: `<span class="tk">✓</span><span style="flex:1">${c.n}. ${c.title}</span>${lvchipDark(c.lv)}`, onclick: () => { closePops(); openCh(c.id); } })));
  const r = h('div', { cls: 'brow' });
  r.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: 'The module in twelve pictures', onclick: () => { closePops(); showAnalogies(); } }));
  r.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: 'Reset my progress', onclick: () => { if (confirm('Reset your ticks, quiz scores and predictions for this module?')) { [...S.done].forEach(id => setDone(id, false)); S.quiz = {}; S.pred = {}; ['jea-h-quiz', 'jea-h-pred', 'jea-h-last', 'jea-h-model', 'jea-h-hero'].forEach(k => store.del(k)); closePops(); renderLesson(); } } }));
  p.appendChild(r);
  togglePop('popProg', $('#progBtn'));
}
const lvchipDark = l => `<span style="display:inline-flex;align-items:center;gap:6px;font:500 14px/16px var(--f-ui);color:var(--ink-2);white-space:nowrap"><i style="width:8px;height:8px;border-radius:50%;background:${LVC[l]}"></i>${l === 5 ? 'PhD' : LVN[l]}</span>`;
$('#progBtn').addEventListener('click', openProg);
function togglePop(id, btn) {
  const p = $('#' + id), open = !p.classList.contains('open'); closePops();
  if (open) { p.classList.add('open'); btn && btn.setAttribute('aria-expanded', 'true'); p._btn = btn; const f = p.querySelector('button,input'); f && f.focus({ preventScroll: true }); }
}
function closePops() { $$('.pop.open').forEach(p => { p.classList.remove('open'); p._btn && p._btn.setAttribute('aria-expanded', 'false'); }); }
D_.addEventListener('pointerdown', e => { if (!e.target.closest('.pop') && !e.target.closest('[aria-haspopup]') && !e.target.closest('#ctl')) closePops(); });
D_.addEventListener('keydown', e => { if (e.key === 'Escape') { const o = $('.pop.open'); closePops(); o && o._btn && o._btn.focus(); } });

/* ---------- chapter chips ---------- */
function paintChips() {
  const vis = new Set(visibleCh().map(c => c.id));
  ['#tchips', '#schips'].forEach(sel => {
    const box = $(sel); box.innerHTML = '';
    CH.forEach(c => {
      const b = h('button', { type: 'button', cls: 'cc' + (vis.has(c.id) ? '' : ' dim'), 'aria-current': String(S.ch === c.id), 'aria-label': `Chapter ${c.n}: ${c.title}, ${LVN[c.lv]}${S.done.has(c.id) ? ', learned' : ''}`, html: `<span class="n">${c.n}</span>${c.short}<span class="d" style="background:${LVC[c.lv]}"></span>${S.done.has(c.id) ? '<span class="tk">✓</span>' : ''}` });
      b.addEventListener('click', () => openCh(c.id));
      box.appendChild(b);
    });
    const a = box.querySelector('[aria-current=true]'), top = sel === '#tchips';
    if (a) requestAnimationFrame(() => {
      const l = a.offsetLeft - box.clientWidth / 2 + a.offsetWidth / 2, max = Math.max(0, box.scrollWidth - box.clientWidth);
      if (top) chipGoal = Math.round(Math.min(max, Math.max(0, l)));
      box.scrollTo({ left: l, behavior: S.rm ? 'auto' : 'smooth' });
      if (top) chipBtns();
    });
    else if (top) { chipGoal = null; requestAnimationFrame(chipBtns); }
  });
}

/* ---------- lesson rendering ---------- */
function chRow(c) {
  const b = h('button', { type: 'button', cls: 'crow' + (S.done.has(c.id) ? ' done' : ''), html: `<span class="n">${S.done.has(c.id) ? '✓' : c.n}</span><span class="tt"><span class="nm">${c.title}</span><span class="an">${c.an}</span></span>${lvchip(c.lv)}${ico('chev')}` });
  b.addEventListener('click', () => openCh(c.id)); return b;
}
function nextUp() {
  const vis = visibleCh(); const nx = vis.find(c => !S.done.has(c.id));
  if (nx) return { c: nx };
  if (vis.length < 12 && S.level < 5) return { more: true };
  return { all: true };
}
function homeCard() {
  const box = card('home');
  const allDone = S.done.size === 12;
  if (allDone) return finishCard();
  box.innerHTML = `<p class="eyebrow"><span class="bdot"></span>Module 07 · Heat transfer, cooling & secondary air</p><h1 class="h-ch" style="margin-top:0">Staying cool</h1>
    <p class="p ink2">How turbine blades survive gas hotter than their own melting point, and how the rest of the engine handles its heat.</p>`;
  const acts = h('div', { cls: 'acts' });
  [1, 2, 3].forEach(a => { const cs = CH.filter(c => c.act === a), d = cs.filter(c => S.done.has(c.id)).length; acts.appendChild(h('div', { cls: 'a', html: `<div class="x">Act ${['', 'I', 'II', 'III'][a]}</div><div class="y">${d}/${cs.length}</div><div class="small">${ACTS[a]}</div><div class="pb"><i style="width:${d / cs.length * 100}%"></i></div>` })); });
  box.appendChild(acts);
  const nu = nextUp(), nx = h('div', { cls: 'nextup' });
  if (nu.c) {
    nx.innerHTML = `<p class="eyebrow">Next up</p><p style="font:400 26px/30px var(--f-serif);margin:0 0 4px">${S.done.size ? '' : 'Start here: '}${nu.c.title}</p><p style="font:italic 400 18px/24px var(--f-serif);opacity:.8">Think of it like: ${nu.c.an}</p>`;
    nx.appendChild(h('button', { type: 'button', cls: 'btn p', html: 'Open chapter ' + nu.c.n + ico('next'), onclick: () => openCh(nu.c.id) }));
  } else if (nu.more) {
    nx.innerHTML = `<p class="eyebrow">Next up</p><p>You have finished everything up to ${LVN[S.level]}. Ready for the ${LVN[S.level + 1]} chapters?</p>`;
    nx.appendChild(h('button', { type: 'button', cls: 'btn p', text: 'Show ' + LVN[S.level + 1] + ' chapters', onclick: () => setLevel(S.level + 1) }));
  }
  box.appendChild(nx);
  const tr = h('div', { cls: 'brow', html: '<span class="small">or try:</span>' });
  tr.appendChild(h('button', { type: 'button', cls: 'btn o sm', html: ico('target') + 'Play with the blade', onclick: playWithBlade }));
  tr.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: 'The kitchen experiment', onclick: () => openCh('h11', 'try') }));
  tr.appendChild(h('button', { type: 'button', cls: 'btn o sm', html: ico('py') + 'Design a blade in Python', onclick: () => openCh('h12', 'try') }));
  box.appendChild(tr);
  return box;
}
function finishCard() {
  const box = card('home');
  box.innerHTML = `<p class="eyebrow"><span class="bdot"></span>All twelve chapters learned</p><h1 class="h-ch" style="margin-top:0">You can now keep a blade alive.</h1>
  <p class="p">You know why it should melt, the five tricks that stop it, what they cost, how to size them, how to measure them, and where the research frontier is.</p>
  <p class="eyebrow" style="margin-top:14px">You are able to</p>
  ${['Estimate a metal temperature from a resistance network, by hand, in two minutes.', 'Estimate a heat transfer coefficient from Reynolds and Prandtl numbers and say how far to trust it.', 'Explain why more cooling air is sometimes worse, and what it costs the engine.', 'Read a cooled-blade cross-section and name every feature and why it is there.', 'Build and use a 1D cooling design model, and measure a heat transfer coefficient at home.', 'Explain what conjugate simulation and rotating-cavity research are trying to pin down, and why 15 K matters.'].map(t => `<div class="mission done"><span class="mk">✓</span><div>${t}</div></div>`).join('')}`;
  const m = store.json('jea-h-model', null);
  if (m && m.flow) box.appendChild(h('div', { cls: 'tile hl', style: 'margin:12px 0', html: `<div class="l">Your blade</div><div class="v">${fmt(m.Tg)} K gas · ${fmt(m.flow * 1000, 1)} g/s · ${fmt(m.pct, 2)}% of core</div><div class="l">coating ${fmt(m.tbc * 1e6)} µm · ribs E ${fmt(m.E, 1)} · film ${m.film ? 'on' : 'off'}</div>` }));
  box.appendChild(h('div', { cls: 'sheetan antab', html: '<p class="eyebrow" style="margin-top:14px">The module in twelve pictures</p>' + analogyRows() }));
  box.appendChild(h('div', { html: `<p class="eyebrow" style="margin-top:14px">Where next</p>
   <p class="p"><a class="lnk" href="../09-structures-and-rotordynamics/index.html">Next module: <b>&nbsp;Mechanical design, structures & rotordynamics</b></a><br><span class="small">The blade is cool enough. Now, will it hold together at 12,000 rpm?</span></p>
   <p class="p"><a class="lnk" href="../08-materials-and-manufacturing/index.html">Related: <b>&nbsp;Materials & manufacturing</b></a><br><span class="small">How a single-crystal blade and its coating are made</span></p>
   <p class="p"><a class="lnk" href="../../knowledge-tree/index.html#module=H">Back to the course map</a></p>
   <div class="bchips">This module unlocks: <a class="bchip" href="../../knowledge-tree/index.html#concept=n7">n7 Cryogenic hydrogen systems</a><a class="bchip" href="../../knowledge-tree/index.html#concept=n11">n11 Intercooled & recuperated cycles</a></div>` }));
  wireAnalogy(box);
  return box;
}
const ANALOGY = [
  ['h1', 'Conduction, convection, radiation', 'A spoon in hot soup, wind on your face, sun on your skin', '90 °C sauna air is pleasant; 90 °C water scalds'],
  ['h1', 'Resistance network', 'A tug-of-war: the metal is the flag on the rope', 'Doubling one team does not halve anything'],
  ['h2', 'Convective correlations', 'Stirring tea; "feels like" wind chill', 'Turbine gas heats 20 times faster than a hotter blowtorch, because it is dense'],
  ['h2', 'Boundary layer', 'A blanket of lazy air stuck to every surface', 'Thin it or stir it and h soars'],
  ['h5', 'Thermal barrier coating', 'An oven glove', 'A glove only works if your hand is cooled from inside; the coated surface is hotter, not cooler'],
  ['h3', 'Internal cooling', 'Veins under the skin; water channels in a car engine', 'The passages are made rough on purpose'],
  ['h3', 'Impingement', 'A shower jet on a hot pan', 'The strongest cooling goes where the heat is worst'],
  ['h4', 'Film cooling', 'The air curtain at a shop door; blowing across soup', 'Blow harder and the blade gets hotter'],
  ['h12', 'Design model', 'Keeping milk from boiling over', 'The first 20 g/s buy 570 K, the next 20 buy 150 K'],
  ['h7', 'Liner cooling', 'Boiling water in a paper cup over a candle', 'A film of air cannot block light'],
  ['h6', 'Secondary air system', 'A building\'s hidden ventilation and pressurised stairwells', 'Throwing away a quarter of the air saves fuel; you can cool air by spinning it'],
  ['h6', 'Rim seal', 'Air blowing out through a door gap keeps smoke out', 'Half the air gives 86% of the protection'],
  ['h9', 'Thermal management', 'A car radiator, but the coolant is the fuel', 'The worst moment is idle descent, not take-off'],
  ['h11', 'Experimental methods', 'Timing how fast a spoonful of soup cools; a thermal camera', 'A shiny kettle looks cold to the camera'],
  ['h8', 'Conjugate heat transfer', 'The soup and the bowl settle together', 'Two correct solvers can have an unstable conversation'],
  ['h10', 'Rotating cavities', 'A salad spinner with a warm rim', 'Hot air "rises" inward; 33,000 g, yet ten times weaker than expected']];
const analogyRows = () => ANALOGY.map(([id, c, e, w]) => `<button type="button" class="ar" data-ch="${id}"><span class="c">${id} · ${c}</span><span class="e">${e}</span><span class="w">Twist: ${w}</span></button>`).join('');
const wireAnalogy = box => $$('.ar', box).forEach(b => b.addEventListener('click', () => { closePops(); openCh(b.dataset.ch); }));
function showAnalogies() {
  const p = $('#popProg'); p.innerHTML = '<h4>The module in twelve pictures</h4><div class="antab">' + analogyRows() + '</div>'; wireAnalogy(p);
  p.classList.add('open'); p._btn = $('#progBtn');
}

let beatObs = null;
function renderLesson(scrollTo) {
  lbody.innerHTML = '';
  if (S.hookStep >= 0) { lbody.appendChild(renderHook()); return; }
  const vis = visibleCh(), visIds = new Set(vis.map(c => c.id));
  if (S.level === 1 && !S.ch) lbody.appendChild(h('div', { cls: 'hidrow', html: 'Chapter 1 opens at Beginner level: its first two steps need only school physics. Start there.' }));
  if (!S.ch) {
    lbody.appendChild(homeCard());
    let act = 0;
    vis.forEach(c => { if (c.act !== act) { act = c.act; lbody.appendChild(h('p', { cls: 'actlbl', text: `Act ${['', 'I', 'II', 'III'][act]} · ${ACTS[act]}` })); } lbody.appendChild(chRow(c)); });
  } else {
    const cur = CHI[S.ch];
    const list = visIds.has(cur.id) ? vis : CH.filter(c => visIds.has(c.id) || c.id === cur.id);
    const i = list.indexOf(cur);
    const top = h('div', { cls: 'brow', style: 'margin:0 0 4px' });
    top.appendChild(h('button', { type: 'button', cls: 'lnk', html: ico('back') + 'Module home', onclick: () => openCh(null) }));
    lbody.appendChild(top);
    lbody.appendChild(renderChapter(cur));
  }
  const hid = CH.filter(c => !visIds.has(c.id) && c.id !== S.ch);
  if (hid.length && S.level < 5 && !S.ch) {
    const r = h('div', { cls: 'hidrow', html: `<span>${hid.length} more chapter${hid.length > 1 ? 's' : ''} at ${LVN[Math.min(...hid.map(c => c.lv))]} level and above.</span>` });
    r.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: 'Show them', onclick: () => setLevel(5) }));
    lbody.appendChild(r);
  }
  bindTips(lbody);

}
function foldState(c, b) {
  const L = S.level;
  if (b === 'maths') return L >= 4 ? 'open' : 'fold';
  if (b === 'deep') return L >= 5 ? 'open' : 'fold';
  return 'open';
}
/* ---------- one beat at a time: a paged chapter with a stepper ---------- */
const BSHORT = { hook: 'Hook', intu: 'Feel it', eng: 'Engine', maths: 'Maths', try: 'Try it', deep: 'Deeper', check: 'Check' };
/* stage reactions for each chapter's "Wait, what?" twist */
const WOW = {
  h1: () => emit('pulse', 'halo'), h2: () => { S.bl = Object.assign({ U: 5, px: 0.3 }, S.bl || {}, { U: 20 }); emit('bl'); paintReadouts(); },
  h5: () => setCtl({ tbc: !S.tbc }), h3: () => { setCtl({ ribs: true }); emit('puff', 'serpentine-side'); }, h4: () => { S.liftoff = S.liftoff ? 0 : 1; kick(2000); },
  h12: () => setCtl({ flow: S.flow > 0.03 ? 0.0223 : 0.042 }), h7: () => { S.liner.f = S.liner.f > 0.05 ? 0.02 : 0.1; emit('liner'); paintReadouts(); },
  h6: () => { S.rig.flood = S.rig.flood ? 0 : 1; emit('rig'); kick(1500); }, h9: () => { emit('tm-phase', 3); }, h11: () => { S.lcT = S.lcT ? 0 : 7.5; emit('lc'); kick(); },
  h8: () => setCtl({ view: S.view === 'heat' ? 'xray' : 'heat' }), h10: () => { if (S.rig.cav) { S.rig.cav.dT = -S.rig.cav.dT; emit('rig'); paintReadouts(); } }
};
/* progressive disclosure inside a beat: twists become tap-to-reveal, long reading folds away, deep notes become an accordion */
function disclose(cd, c, b) {
  $$(':scope > .aside', cd).forEach(a => {
    if (!/Wait, what/.test(a.querySelector('.at') ? a.querySelector('.at').textContent : '')) return;
    const body = h('div', { cls: 'twbody', hidden: true }); [...a.childNodes].filter(n => !(n.classList && n.classList.contains('at'))).forEach(n => body.appendChild(n));
    const bt = h('button', { type: 'button', cls: 'twist', 'aria-expanded': 'false', html: `<span class="at">Wait, what?</span><span class="tq">${esc((body.textContent.split(/(?<=[.?!])\s/)[0] || '').slice(0, 140))}</span><span class="tg2">Tap for the twist${WOW[c.id] ? ', and watch the stage' : ''}</span>` });
    bt.addEventListener('click', () => { const o = bt.getAttribute('aria-expanded') !== 'true'; bt.setAttribute('aria-expanded', String(o)); body.hidden = !o; if (o) safe('wow', () => WOW[c.id] && WOW[c.id]()); });
    a.classList.add('tw'); a.innerHTML = ''; a.appendChild(bt); a.appendChild(body);
  });
  if (b === 'hook') {
    /* first paragraph stays, the twist moves up to the first screen, the rest folds */
    const ps = $$(':scope > .p', cd); const tw = $(':scope > .aside.tw', cd);
    if (ps.length && tw) ps[0].after(tw);
    if (ps.length > 1) { const f = h('details', { cls: 'more' }); f.appendChild(h('summary', { html: `Keep reading <span class="small">(${ps.length - 1} more paragraph${ps.length > 2 ? 's' : ''})</span>` })); ps.slice(1).forEach(p => f.appendChild(p)); const anchor = $(':scope > .aside.tw', cd) || ps[0]; let last = anchor; $$(':scope > .aside.tw', cd).forEach(x => last = x); last.after(f); }
  }
  if (b === 'deep') {
    $$(':scope > .p', cd).forEach(p => { const em = p.firstElementChild; if (!em || em.tagName !== 'EM' || p.firstChild !== em) return; const d = h('details', { cls: 'acc' }); const sm = h('summary'); sm.appendChild(em); d.appendChild(sm); const body = h('p', { cls: 'p' }); while (p.firstChild) body.appendChild(p.firstChild); d.appendChild(body); p.replaceWith(d); });
    const refs = $(':scope > .refs', cd); if (refs) { const d = h('details', { cls: 'acc' }); d.appendChild(h('summary', { text: 'Read further: the key papers and books' })); refs.replaceWith(d); d.appendChild(refs); }
  }
}
function renderChapter(c) {
  const sec = h('article', { cls: 'chap', id: 'ch-' + c.id, 'aria-labelledby': 'cht-' + c.id });
  const b = BEATS.find(x => x[0] === S.beat) ? S.beat : 'hook', bi = BEATS.findIndex(x => x[0] === b);
  const hd = h('header', { cls: 'chead', id: 'b-' + c.id + '-top' });
  const blv = k => (c.blv && c.blv[k]) || c.lv;
  hd.innerHTML = `<div class="meta"><span class="num">Chapter ${c.n} of 12</span>${lvchip(blv(b) < c.lv ? blv(b) : c.lv)}${c.hands ? '<span class="lchip">Hands-on</span>' : ''}</div>
    <h2 class="h-ch" id="cht-${c.id}">${c.title}</h2>${b === 'hook' ? `<p class="sum">${c.sum}</p>` : ''}`;
  if (b === 'hook') { const bc = h('div', { cls: 'bchips', html: 'Builds on:' });
    c.builds.forEach(([id, nm]) => { if (/^h\d+$/.test(id)) bc.appendChild(h('button', { type: 'button', cls: 'bchip', text: `${id} ${nm}`, onclick: () => openCh(id) })); else bc.appendChild(h('a', { cls: 'bchip', href: `../../knowledge-tree/index.html#concept=${id}`, text: `${id} ${nm}` })); });
    hd.appendChild(bc); }
  sec.appendChild(hd);
  const nav = h('nav', { cls: 'beatnav', 'aria-label': 'Steps in this chapter' });
  const tabs = h('div', { cls: 'btabs', role: 'tablist' });
  BEATS.forEach(([k, l], i) => tabs.appendChild(h('button', { type: 'button', role: 'tab', 'data-b': k, 'aria-selected': String(k === b), 'aria-current': String(k === b), cls: i < bi ? 'past' : '', 'aria-label': `${i + 1} of 7: ${l}`, html: `<span class="bn">${i + 1}</span><span class="bl">${BSHORT[k]}</span>`, onclick: () => gotoBeat(c.id, k) })));
  nav.appendChild(tabs); sec.appendChild(nav);
  const lv = blv(b);
  const mk = () => { const cd = card('beat page', ''); cd.id = `b-${c.id}-${b}`; cd.dataset.b = b; cd.appendChild(h('p', { cls: 'eyebrow', html: `<span class="bdot" style="background:${b === 'check' ? 'var(--s-ok)' : b === 'try' ? 'var(--accent)' : 'var(--s-ink-3)'}"></span>${bi + 1} / 7 · ${BLABEL[b]}${lv !== c.lv ? ' ' + lvchip(lv) : ''}` })); safe('beat ' + c.id + b, () => c.build[b](cd)); safe('disclose', () => disclose(cd, c, b)); return cd; };
  const gate = (foldState(c, b) === 'fold' || lv > S.level) && !(S.open && S.open[c.id + b]);
  if (gate) {
    const g = card('beat page gate', `<p class="eyebrow"><span class="bdot"></span>${bi + 1} / 7 · ${BLABEL[b]} ${lvchip(lv)}</p><p class="p">${b === 'maths' ? 'The equations behind this chapter, each step said in words first, with a worked example on real engine numbers.' : b === 'deep' ? 'Research-level notes, a figure to play with, and the papers to read next.' : 'This step is written for a higher level than the one you picked.'}</p>`);
    g.id = `b-${c.id}-${b}`;
    g.appendChild(h('button', { type: 'button', cls: 'btn p', html: (b === 'maths' ? 'Show the maths' : b === 'deep' ? 'Go deeper' : 'Show it anyway') + ico('down'), onclick: () => { S.open = S.open || {}; S.open[c.id + b] = 1; renderLesson(); } }));
    sec.appendChild(g);
  } else sec.appendChild(mk());
  /* step footer: one obvious next move */
  const ft = h('div', { cls: 'bfoot' });
  const pb = BEATS[bi - 1], nb = BEATS[bi + 1], idx = CH.indexOf(c), prevC = CH[idx - 1], nextC = CH[idx + 1];
  ft.appendChild(pb ? h('button', { type: 'button', cls: 'btn o sm', html: ico('prev') + BSHORT[pb[0]], 'aria-label': 'Previous step: ' + pb[1], onclick: () => gotoBeat(c.id, pb[0]) }) : prevC ? h('button', { type: 'button', cls: 'btn o sm', html: ico('prev') + 'Chapter ' + prevC.n, 'aria-label': 'Previous chapter: ' + prevC.title, onclick: () => openCh(prevC.id) }) : h('span'));
  if (nb) ft.appendChild(h('button', { type: 'button', cls: 'btn p', html: 'Next: ' + nb[1] + ico('next'), onclick: () => gotoBeat(c.id, nb[0]) }));
  sec.appendChild(ft);
  if (!nb) {
    const qd = !!(S.quiz[c.id] && S.quiz[c.id].some(x => x != null));
    const lf = h('div', { cls: 'cfoot' });
    lf.appendChild(h('button', { type: 'button', cls: 'btn o sm learned', 'data-id': c.id, 'aria-pressed': String(S.done.has(c.id)), html: ico('check') + (S.done.has(c.id) ? 'Learned' : qd ? 'Mark as learned' : 'Skip the quiz and mark as learned'), onclick: () => setDone(c.id, !S.done.has(c.id)) }));
    sec.appendChild(lf);
    const nu = h('div', { cls: 'nextup', html: `<p class="eyebrow">Next up</p><p>${c.next[0]}</p>` });
    const nbx = h('div', { cls: 'brow' });
    if (c.id === 'h10') { nu.innerHTML = `<p class="eyebrow">Next up</p><p>${S.done.size >= 11 ? 'Tick this chapter and the finish card is yours.' : 'You have reached the frontier. Tick off the chapters you have learned to unlock the finish card.'}</p>`; nbx.appendChild(h('button', { type: 'button', cls: 'btn p', text: 'Module home', onclick: () => openCh(null) })); }
    else (c.next[1] || []).forEach(([l, id, bb], i) => { if (id === 'h10' && S.level < 5 && c.id === 'h6') return; nbx.appendChild(h('button', { type: 'button', cls: 'btn ' + (i ? 'o' : 'p'), html: l + ico('next'), onclick: () => openCh(id, bb) })); });
    if (!nbx.childNodes.length && nextC) nbx.appendChild(h('button', { type: 'button', cls: 'btn p', html: 'Next: ' + nextC.title + ico('next'), onclick: () => openCh(nextC.id) }));
    nu.appendChild(nbx); sec.appendChild(nu);
  }
  requestAnimationFrame(() => { const a = $('.btabs [aria-current=true]', sec), nv = a && a.parentElement; if (nv && nv.scrollWidth > nv.clientWidth) nv.scrollLeft = a.offsetLeft - nv.clientWidth / 2 + a.offsetWidth / 2; });
  return sec;
}
function observeBeats() {}
function gotoBeat(id, b) {
  if (S.ch !== id) { openCh(id, b); return; }
  S.beat = b; store.set('jea-h-last', id + ':' + b);
  /* a widget that drove the blade is gone with its beat: hand the blade back to the chapter model */
  if (S.wallMode || S.chip) setCtl({ wallMode: null, cooling: BASE.cooling, tbc: BASE.tbc, tbcT: BASE.tbcT, chip: false }, true);
  renderLesson(); emit('beat', { id, b });
  const st = lsc.style.scrollBehavior; lsc.style.scrollBehavior = 'auto'; lsc.scrollTop = 0; lsc.style.scrollBehavior = st;
  const t = $('#b-' + id + '-' + b); if (t && S.layout !== 'phone') { const f = t.querySelector('h3, .p, button'); f && f.focus && t.setAttribute('tabindex', '-1'); }
}
function openCh(id, beat) {
  if (S.hookStep >= 0) endHook(true);
  closePops();
  const same = S.ch === id;
  S.ch = id; S.beat = beat || (same ? S.beat : 'hook'); paintChips();
  if (id) { store.set('jea-h-last', id + ':' + S.beat); if (!same) emit('chapter', CHI[id]); }
  else emit('chapter', null);
  renderLesson();
  const st = lsc.style.scrollBehavior; lsc.style.scrollBehavior = 'auto'; lsc.scrollTop = 0; lsc.style.scrollBehavior = st;
  $('#peekT').textContent = id ? CHI[id].title : 'Staying cool';
  $('.mtitle').textContent = S.layout === 'phone' && id ? 'Ch ' + CHI[id].n + ' of 12' : 'Staying cool';
  if (S.layout === 'phone' && S.phoneSize === 'full') setPhoneSize('normal');
}
function playWithBlade() {
  if (S.ch) openCh(null);
  emit('play-blade');
  if (S.layout === 'phone') setPhoneSize('full');
  toast('Drag to orbit, pinch or scroll to zoom. Every control below changes the real physics.', [['Start the lesson', () => { if (S.layout === 'phone') setPhoneSize('normal'); openCh(nextUp().c ? nextUp().c.id : 'h1'); }, true]]);
}
/* phone sheet grab handle */
(() => {
  const g = $('#lgrab'); let y0 = null, h0 = 0;
  g.addEventListener('pointerdown', e => { y0 = e.clientY; h0 = $('#stage').clientHeight; g.setPointerCapture(e.pointerId); });
  g.addEventListener('pointermove', e => { if (y0 == null) return; const v = clamp(h0 + e.clientY - y0, innerHeight * .2, innerHeight - 96); app.style.setProperty('--stH', v + 'px'); });
  const end = e => { if (y0 == null) return; const v = $('#stage').clientHeight, H = innerHeight; y0 = null; const opts = [['mini', .24 * H], ['normal', .38 * H], ['full', H - 96]]; let best = opts[0]; opts.forEach(o => { if (Math.abs(o[1] - v) < Math.abs(best[1] - v)) best = o; }); S.phoneSize = ''; setPhoneSize(best[0]); };
  g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  g.addEventListener('keydown', e => { const o = ['mini', 'normal', 'full'], i = o.indexOf(S.phoneSize); if (e.key === 'ArrowDown') setPhoneSize(o[Math.min(2, i + 1)]); if (e.key === 'ArrowUp') setPhoneSize(o[Math.max(0, i - 1)]); });
  $('#peekBack').addEventListener('click', () => setPhoneSize('normal'));
})();
/* keyboard */
D_.addEventListener('keydown', e => {
  const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const i = S.ch ? CH.findIndex(c => c.id === S.ch) : -1;
  if (e.key === ']') { openCh(CH[Math.min(11, i + 1)].id); e.preventDefault(); }
  else if (e.key === '[') { if (i > 0) openCh(CH[i - 1].id); e.preventDefault(); }
  else if (/^[1-7]$/.test(e.key) && S.ch) { gotoBeat(S.ch, BEATS[+e.key - 1][0]); }
  else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && S.ch && t && t.closest && t.closest('.btabs')) { const i = BEATS.findIndex(x => x[0] === S.beat), j = clamp(i + (e.key === 'ArrowRight' ? 1 : -1), 0, 6); gotoBeat(S.ch, BEATS[j][0]); const nb = $('.btabs [aria-current=true]'); nb && nb.focus(); e.preventDefault(); }
  else if (e.key === 'c') emit('ctl', { cooling: !S.cooling });
  else if (e.key === 'x') emit('ctl', { view: S.view === 'xray' ? 'solid' : 'xray' });
  else if (e.key === 'e') emit('ctl', { explode: !S.explode });
  else if (e.key === ' ' && t && t.id === 'gl') { emit('ctl', { play: !S.play }); e.preventDefault(); }
});
