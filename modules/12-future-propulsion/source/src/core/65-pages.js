/* ================================================================
   65 pages: hook host, contents, analogies, sources, stubs, search,
   settings popover, theme, keyboard, tooltips, phone sheet drags
   ================================================================ */
const APPS = { hookOn: false };
const KBD = { on: false };

/* ---------- the hook (a "special": one beat with several steps) ---------- */
function startHook(step) {
  const def = SPECIALS.hook; if (!def) return;
  leaveBeat(); if (S.sheet) closeSheet(true);
  S.view = 'hook'; S.c = null; S.b = 0;
  const { ctx, cleanups } = makeCtx('hook', 0, def);
  const st = typeof step === 'string' ? def.steps.findIndex(s => s.id === step) : step || 0;
  CUR = { c: 'hook', b: 0, step: Math.max(0, st), def, ctx, cleanups, primaryOverride: null };
  S.step = CUR.step;
  APPS.hookOn = true; app().classList.add('hookmode');
  STAGE.use(def.scene || 'A', def.pose || 'hero', { dur: 0 });
  if (def.state) STAGE.set(def.state);
  STAGE.labels(null);
  safe('hook enter', () => def.enter && def.enter(ctx));
  const s0 = def.steps[CUR.step]; if (s0) { if (s0.state) STAGE.set(s0.state); if (s0.pose) STAGE.pose(s0.pose, { dur: 0 }); safe('step', () => s0.enter && s0.enter(ctx)); }
  capKey = null; renderCaption(true); updateChrome(); setHash('');
}
function hookNext() { if (!CUR) return; if (CUR.step < CUR.def.steps.length - 1) setStep(CUR.step + 1); else endHookChrome(); }
function endHookChrome() { APPS.hookOn = false; app().classList.remove('hookmode'); store.set('jet-m12-intro', '1'); }
M12.hook = { start: startHook, next: hookNext, end: endHookChrome };

/* ---------- sheet pages ---------- */
const PAGES = {};
const hdr = (shh, title) => { shh.innerHTML = `<div class="sgrab" aria-hidden="true"><i></i></div><div class="r1"><div class="crumb"><b>${esc(title)}</b></div><button type="button" class="sib" data-a="close" aria-label="Close">${ico('close')}</button></div>`; };
PAGES.contents = (pg, shh, col) => {
  hdr(shh, 'Future propulsion');
  const n = PROG.count();
  col.innerHTML = `<h1 class="h1x" tabindex="-1">The next engine: 13 ideas</h1><p class="sub">Aviation has three levers for its carbon. Every idea here pulls one of them. ${n ? `You have learned ${n} of 13.` : 'Start at the top, or jump to anything that catches your eye. Nothing is locked.'}</p>
  <div class="lvfilter" role="group" aria-label="Show a lever">${[['all', 'All'], ['less', 'Burn less'], ['else', 'Burn something else'], ['none', 'Don’t burn']].map(([k, l]) => `<button type="button" data-lev="${k}" aria-pressed="${(pg.lever || 'all') === k}">${l}</button>`).join('')}</div>
  <div class="acts-list"></div>
  <p class="slabel">More</p><div class="chips"><button type="button" class="btn-os" data-p="analogies">${ico('book')}Everyday analogies</button><button type="button" class="btn-os" data-p="sources">${ico('list')}Facts and sources</button><button type="button" class="btn-os" data-p="hook">${ico('replay')}Replay intro</button><a class="btn-os" href="../../knowledge-tree/index.html#module-n">${ico('chevL')}Knowledge tree</a></div>`;
  const list = $('.acts-list', col), lev = pg.lever && pg.lever !== 'all' ? LEVERS[pg.lever].ids : null;
  ACTS.forEach(a => {
    const ids = a.ids.filter(id => !lev || lev.includes(id)); if (!ids.length) return;
    const g = el('section', { cls: 'actg' });
    g.innerHTML = `<h2>${esc(a.name)}<b>${a.ids.filter(id => PROG.has(id)).length} of ${a.ids.length}</b></h2><p class="ap">${esc(a.blurb)}</p>` + ids.map(id => { const m = BYID[id], d = isDone(id);
      return `<div class="crow${PROG.has(id) ? ' done' : ''}${S.c === id ? ' cur' : ''}" data-id="${id}"><div style="display:flex;align-items:center"><button type="button" class="cg" data-go="${id}"><span class="st">${PROG.has(id) ? ico('tick') : m.step}</span><span class="tx"><span class="n">${esc(m.title)} ${UI.lvb(m.level)}${d ? '' : '<span class="soon">· being built</span>'}</span><span class="mn">${esc(m.meaning)}</span><span class="an">${esc(m.analogy)}</span></span></button>${d ? `<button type="button" class="xp" aria-expanded="false" aria-label="Show the seven parts of ${esc(m.title)}">${ico('chev')}</button>` : ''}</div>${d ? `<div class="parts">${PARTS.map(p => `<button type="button" data-go="${id}" data-part="${p}">${PART_FULL[p]}</button>`).join('')}</div>` : ''}</div>`; }).join('');
    list.appendChild(g);
  });
  $$('[data-go]', col).forEach(b => b.addEventListener('click', () => { closeSheet(true); go(b.dataset.go, b.dataset.part || 0); }));
  $$('.xp', col).forEach(b => b.addEventListener('click', () => { const r = b.closest('.crow'), o = !r.classList.contains('open'); r.classList.toggle('open', o); b.setAttribute('aria-expanded', o); }));
  $$('[data-lev]', col).forEach(b => b.addEventListener('click', () => { S.sheet.lever = b.dataset.lev; renderSheet(); }));
  $$('[data-p]', col).forEach(b => b.addEventListener('click', () => { if (b.dataset.p === 'hook') { closeSheet(true); startHook(0); } else openPage({ page: b.dataset.p }); }));
};
PAGES.analogies = (pg, shh, col) => {
  hdr(shh, 'Everyday analogies');
  col.innerHTML = `<h1 class="h1x" tabindex="-1">Everyday analogies</h1><p class="sub">Every idea starts with something you have already felt. Tap a row to open that idea.</p><table class="tbl cards"><thead><tr><th>Idea</th><th>First image</th><th>Second image</th></tr></thead><tbody>${ROUTE.map(c => `<tr><td data-l="Idea"><button type="button" class="lnk" data-go="${c.id}">${esc(c.title)}</button></td><td data-l="First image"><i class="serif" style="font-size:17px">${esc(c.analogy)}</i></td><td data-l="Inside the lesson">${esc(c.an2)}</td></tr>`).join('')}</tbody></table>`;
  $$('[data-go]', col).forEach(b => b.addEventListener('click', () => { closeSheet(true); go(b.dataset.go); }));
};
PAGES.sources = (pg, shh, col) => {
  hdr(shh, 'Facts and sources');
  col.innerHTML = `<h1 class="h1x" tabindex="-1">Facts and sources</h1><p class="sub">Status facts checked ${esc(STATUS.checked)}. Numbers marked “about” are typical rather than exact. Every model on this page is a simple model for learning: real design tools add many more effects.</p>` + SOURCES.map(([g, rows]) => `<p class="slabel">${esc(g)}</p><ul class="refs">${rows.map(r => `<li>${esc(r[0])}. <i>${esc(r[1])}</i>${r[2] ? ` <a class="lnk" style="min-height:0" href="${esc(r[2])}" target="_blank" rel="noopener">link</a>` : ''}</li>`).join('')}</ul>`).join('');
};
PAGES.stub = (pg, shh, col) => {
  const m = BYID[pg.c], a = ACT[m.act], d = m.hook || {};
  hdr(shh, `${m.step}/13 · ${a.name}`);
  col.innerHTML = `<p class="slabel">${UI.lvb(m.level)}<span>${esc(a.name)}</span></p><h1 class="h1x" tabindex="-1">${esc(m.title)}</h1><p class="sub">${esc(m.meaning)}</p>
  <div class="soonband">${ico('flask')}<span>This lesson is being built. Here is how it will start.</span></div>
  <div class="stubhero"><p class="slabel" style="margin:0 0 10px">Hook</p><h2 class="h2x" style="margin-top:0">${esc(d.h1 || '')}</h2><p class="like2">${esc(d.like || m.analogy)}</p>${d.body ? `<p class="sbody">${esc(d.body)}</p>` : ''}${m.safety ? `<p class="model-note">${ico('info')}${esc(m.safety)}</p>` : ''}</div>
  ${m.wait ? `<div class="wait"><p class="we">Wait, really?</p><p class="wq">${esc(m.wait.q)}</p><p class="wp">${esc(m.wait.p)}</p></div>` : ''}
  <p class="slabel">Builds on</p><div class="chips">${m.pre.map(id => BYID[id] ? `<button type="button" class="chip" data-go="${id}">${PROG.has(id) ? ico('tick') : ''}${esc(BYID[id].title)}</button>` : `<a class="chip" href="../../knowledge-tree/index.html#concept-${id}">${PROG.has(id) ? ico('tick') : ''}${esc(PREREQ[id] || id)}</a>`).join('')}</div>
  <p class="slabel">Meanwhile</p><div class="chips">${(() => { const r = ROUTE.filter(c => isDone(c.id) && !PROG.has(c.id))[0] || ROUTE.find(c => isDone(c.id)); return r ? `<button type="button" class="btn-os" data-go="${r.id}">Try a finished one: ${esc(r.title)}</button>` : ''; })()}<a class="btn-os" href="../../knowledge-tree/index.html#concept-${m.id}">Open in the tree</a></div>`;
  $$('[data-go]', col).forEach(b => b.addEventListener('click', () => { closeSheet(true); go(b.dataset.go); }));
};
PAGES.capstone = (pg, shh, col) => {
  /* phase 2: a capstone file may register M12.special(id, { page(pg, shh, col, hdr) }) to replace this placeholder */
  if (SPECIALS[pg.id] && SPECIALS[pg.id].page) return SPECIALS[pg.id].page(pg, shh, col, hdr);
  const m = pg.id === 'capstone-hybrid' ? BYID.n4 : BYID.n13;
  hdr(shh, 'Capstone');
  col.innerHTML = `<p class="slabel">${UI.lvb(m.level)}<span>Capstone</span></p><h1 class="h1x" tabindex="-1">${pg.id === 'capstone-hybrid' ? 'Hybrid-electric regional aircraft trade study' : 'Find the minimum-fuel bypass ratio, then make it robust'}</h1><div class="soonband">${ico('flask')}<span>This tool is being built, together with “${esc(m.title)}”.</span></div><p class="sbody">${pg.id === 'capstone-hybrid' ? 'Size a parallel-hybrid power train for a 50-seat regional aircraft, find the range where the battery stops paying for itself, and see what the electricity grid decides.' : 'Drag your design across a fuel map, roll downhill with an optimiser, then shake the world with 400 uncertain futures and choose a design that shrugs them off.'}</p>`;
};
PAGES.finish = (pg, shh, col) => {
  hdr(shh, 'All 13 learned');
  col.innerHTML = `<div class="finish"><h1 class="h1x" tabindex="-1">You can now read a propulsion roadmap and argue with it.</h1><p class="sub">All thirteen ideas learned. Take it further in the notebooks, or go back to the whole engine.</p><div class="chips"><a class="btn-os" href="exercises/hybrid_trade_study.ipynb">Hybrid trade study notebook</a><a class="btn-os" href="exercises/mdo_bypass_ratio.ipynb">MDO notebook</a><a class="btn-os" href="../../knowledge-tree/index.html#module-n">Back to the tree</a></div></div>`;
};
M12.on('progress', () => { if (PROG.count() === 13 && !store.get('jet-m12-finished')) { store.set('jet-m12-finished', '1'); openPage({ page: 'finish' }); } });

/* ---------- search (§2.7) ---------- */
const SR = { list: [], sel: 0, opener: null, t: 0 };
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
function dl(a, b) { const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9; const d = []; for (let i = 0; i <= m; i++) { d[i] = [i]; } for (let j = 0; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) { const c = a[i - 1] === b[j - 1] ? 0 : 1; d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[m][n]; }
function scoreText(q, text) {
  const t = norm(text); if (!t) return 0; if (t === q) return 100; if (t.startsWith(q)) return 80; if (t.includes(q)) return 60;
  const qw = q.split(' '), tw = t.split(' '); let s = 0;
  for (const w of qw) { let best = 0; for (const x of tw) { if (x.startsWith(w)) best = Math.max(best, 30); else if (w.length >= 5 && x.length >= 4 && dl(w, x.slice(0, Math.max(w.length, Math.min(x.length, w.length + 1)))) <= 2) best = Math.max(best, 18); else if (w.length >= 5 && dl(w, x) <= 2) best = Math.max(best, 18); } if (!best) return 0; s += best; }
  return s / qw.length;
}
function searchIndex() {
  const out = [];
  ROUTE.forEach(c => out.push({ g: 'Ideas', id: c.id, n: c.title, s: c.meaning, an: c.analogy, txt: [c.title, c.meaning, c.analogy, c.an2, c.hook && c.hook.h1, c.wait && c.wait.q].join(' | '), go: () => go(c.id), tag: c.step }));
  ROUTE.forEach(c => c.wait && out.push({ g: 'Ideas', id: c.id + 'w', n: c.wait.q, s: 'Wait, really? · ' + c.title, txt: c.wait.q, go: () => go(c.id), tag: '!' , weak: true }));
  PARTLABELS.forEach(([lab, cid, part]) => out.push({ g: 'Parts', id: 'p' + lab, n: lab, s: 'On the model · ' + BYID[cid].title, txt: lab, go: () => go(cid, part || 0), tag: '◎' }));
  GLOSSARY.forEach(([t, m, cid]) => out.push({ g: 'Words', id: 'w' + t, n: t, s: m, txt: t, go: () => go(cid), tag: 'Aa' }));
  return out;
}
function renderSearch(q0) {
  const q = norm(q0), res = $('#qres');
  let list = [];
  if (q) {
    const idx = searchIndex();
    idx.forEach(r => { const sc = Math.max(scoreText(q, r.n) * 1.2, scoreText(q, r.txt) * (r.weak ? .7 : 1)); if (sc > 0) list.push(Object.assign({ sc }, r)); });
    list.sort((a, b) => b.sc - a.sc);
    const seen = new Set(); list = list.filter(r => { const k = r.g + r.n; if (seen.has(k)) return false; seen.add(k); return true; });
    const groups = ['Ideas', 'Parts', 'Words'].map(g => list.filter(r => r.g === g).slice(0, g === 'Ideas' ? 6 : 5));
    list = groups.flat();
  }
  SR.list = list; SR.sel = 0;
  if (!q) { res.innerHTML = `<p class="gl">Try</p><div class="try" style="padding:4px 16px 14px;display:flex;flex-wrap:wrap;gap:8px">${['fan', 'gearbox', 'contrail', 'recuperator', 'hydrogen', 'battery'].map(w => `<button type="button" class="chip" data-q="${w}">${w}</button>`).join('')}</div>`; $$('[data-q]', res).forEach(b => b.addEventListener('click', () => { $('#q').value = b.dataset.q; renderSearch(b.dataset.q); })); return; }
  if (!list.length) {
    const pop = ['n2', 'n1', 'n3'].map(id => BYID[id]);
    res.innerHTML = `<p class="nores">Nothing for ‘${esc(q0)}’. Try a simpler word like <button type="button" data-q="battery">battery</button>, <button type="button" data-q="hydrogen">hydrogen</button> or <button type="button" data-q="fan">fan</button>.</p><p class="gl">Popular</p>` + pop.map((c, i) => `<div class="opt" role="option" id="qo${i}" data-i="${i}"><span class="gt">${c.step}</span><span class="tx"><span class="n">${esc(c.title)}</span><span class="s an">${esc(c.analogy)}</span></span></div>`).join('');
    SR.list = pop.map(c => ({ go: () => go(c.id) }));
    $$('[data-q]', res).forEach(b => b.addEventListener('click', () => { $('#q').value = b.dataset.q; renderSearch(b.dataset.q); }));
  } else {
    let html = '', g0 = null;
    list.forEach((r, i) => { if (r.g !== g0) { html += `<p class="gl">${r.g}</p>`; g0 = r.g; } html += `<div class="opt" role="option" id="qo${i}" data-i="${i}" aria-selected="${i === 0}"><span class="gt">${esc(String(r.tag))}</span><span class="tx"><span class="n">${esc(r.n)}</span><span class="s${r.an ? ' an' : ''}">${esc(r.an || r.s)}</span></span></div>`; });
    res.innerHTML = html;
  }
  $$('.opt', res).forEach(o => o.addEventListener('click', () => choose(SR.list[+o.dataset.i])));
  markSel();
}
function markSel() { $$('#qres .opt').forEach((o, i) => o.setAttribute('aria-selected', i === SR.sel)); const s = $(`#qo${SR.sel}`); $('#q').setAttribute('aria-activedescendant', s ? s.id : ''); s && s.scrollIntoView && s.scrollIntoView({ block: 'nearest' }); }
function choose(r) { if (!r) return; closeSearch(); if (S.sheet && S.sheet.page !== 'beat') closeSheet(true); r.go(); }
function openSearch() { SR.opener = D_.activeElement; S.search = true; $('#srch').classList.add('open'); const q = $('#q'); q.value = ''; renderSearch(''); setTimeout(() => q.focus(), 20); }
function closeSearch() { if (!S.search) return; S.search = false; $('#srch').classList.remove('open'); const o = SR.opener; o && o.isConnected && o.focus && o.focus({ preventScroll: true }); }
M12.search = { open: openSearch, close: closeSearch, render: renderSearch };

/* ---------- theme ---------- */
function effectiveLight() { const r = D_.documentElement; if (r.classList.contains('theme-light')) return true; if (r.classList.contains('theme-dark')) return false; try { return matchMedia('(prefers-color-scheme: light)').matches; } catch (e) { return false; } }
function applyTheme(t) {
  const r = D_.documentElement; r.classList.remove('theme-light', 'theme-dark');
  if (t === 'light' || t === 'dark') r.classList.add('theme-' + t);
  S.theme = t || null; M12.emit('theme'); STAGE.kick(); renderPop();
}
function toggleTheme() { const t = effectiveLight() ? 'dark' : 'light'; applyTheme(t); store.set('jet-m12-theme', t); M12.toast(t === 'light' ? 'Paper is now light.' : 'Paper is now dark.'); }

/* ---------- phone settings popover ---------- */
function renderPop() {
  const p = $('#pop'); if (!p) return;
  p.innerHTML = `<h2>Show material up to</h2><div class="lvlist" role="radiogroup" aria-label="Level">${[1, 2, 3, 4, 5].map(l => `<button type="button" role="radio" aria-checked="${l === S.level}" data-l="${l}">${LV_SHORT[l]}</button>`).join('')}</div><p class="lvcap">${esc(LEVELS[S.level])}: ${['', 'school maths and curiosity', 'core undergraduate', 'final year and MSc', 'MSc and early PhD', 'open questions and frontier methods'][S.level]}.</p>
  <button type="button" class="row" data-a="theme" aria-pressed="${effectiveLight()}"><span>Light paper</span><span class="tg"></span></button>
  <button type="button" class="row" data-a="motion" aria-pressed="${!S.rm}"><span>Motion</span><span class="tg"></span></button>
  <button type="button" class="row" data-a="replay"><span>Replay intro</span>${ico('replay')}</button>
  <button type="button" class="row" data-a="analogies"><span>Everyday analogies</span>${ico('chev')}</button>`;
  $$('[data-l]', p).forEach(b => b.addEventListener('click', () => { setLevel(+b.dataset.l); renderPop(); }));
  $$('[data-a]', p).forEach(b => b.addEventListener('click', () => { const a = b.dataset.a; if (a === 'theme') toggleTheme(); else if (a === 'motion') setMotion(S.rm); else if (a === 'replay') { togglePop(false); startHook(0); } else if (a === 'analogies') { togglePop(false); openPage({ page: 'analogies' }); } renderPop(); }));
}
function togglePop(on) { const p = $('#pop'), b = $('#ctlBtn'); on = on == null ? !p.classList.contains('open') : on; if (on) renderPop(); p.classList.toggle('open', on); b.setAttribute('aria-expanded', on); }
function setMotion(on) { S.rm = !on; store.set('jet-m12-motion', on ? 'on' : 'off'); app().classList.toggle('rm', S.rm); M12.emit('motion'); STAGE.kick(); if (CUR) rerender(); }

/* ---------- keyboard (§4.5) ---------- */
function showKeys() {
  const k = $('#keys'); k.hidden = false;
  k.innerHTML = `<h2>Keyboard</h2><dl><dt>← →</dt><dd>Previous / next part</dd><dt>[ ]</dt><dd>Previous / next idea</dd><dt>/</dt><dd>Search</dd><dt>c</dt><dd>Contents</dd><dt>g</dt><dd>Go deeper</dd><dt>Esc</dt><dd>Close the sheet or a popup</dd><dt>↑ ↓</dt><dd>On a slider: change it</dd><dt>On the model</dt><dd>Arrows orbit, + − zoom, 0 resets</dd></dl><button type="button" class="btn-os">Close</button>`;
  const b = $('button', k); b.focus(); b.addEventListener('click', () => { k.hidden = true; });
}
function onKey(e) {
  KBD.on = true;
  const tg = e.target, inText = tg && ((tg.tagName === 'INPUT' && tg.type !== 'range') || tg.tagName === 'TEXTAREA');
  if (S.search) { if (e.key === 'Escape') { e.preventDefault(); closeSearch(); } else if (e.key === 'ArrowDown') { e.preventDefault(); SR.sel = Math.min(SR.list.length - 1, SR.sel + 1); markSel(); } else if (e.key === 'ArrowUp') { e.preventDefault(); SR.sel = Math.max(0, SR.sel - 1); markSel(); } else if (e.key === 'Enter') { e.preventDefault(); choose(SR.list[SR.sel]); } return; }
  if (e.key === 'Escape') { if (!$('#keys').hidden) { $('#keys').hidden = true; return; } if ($('#pop').classList.contains('open')) return togglePop(false); if (S.sheet) { e.preventDefault(); return sheetAct('close'); } return; }
  if (inText || e.metaKey || e.ctrlKey || e.altKey) return;
  const role = tg && tg.getAttribute && tg.getAttribute('role');
  if (role === 'slider' || tg === ST.canvas || (tg && tg.tagName === 'CANVAS')) return;
  if (e.key === '/') { e.preventDefault(); return openSearch(); }
  if (e.key === '?') { e.preventDefault(); return showKeys(); }
  if (e.key === 'c') return S.sheet && S.sheet.page === 'contents' ? closeSheet() : openPage({ page: 'contents' });
  if (e.key === 'g' && S.view === 'concept') return goBeat(5);
  if (e.key === '[' && S.c) { const p = prevConcept(S.c); return p && go(p.id); }
  if (e.key === ']') { const n = S.c ? nextConcept(S.c) : ROUTE[0]; return n && go(n.id); }
  if (role === 'radio' || role === 'tab') return;
  if (e.key === 'ArrowRight') { e.preventDefault(); return primaryNext(); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); if (S.view === 'hook') return CUR && CUR.step > 0 && setStep(CUR.step - 1); return goBack(); }
}

/* ---------- binding ---------- */
function bindUI() {
  paintIcons(D_);
  $('#searchBtn').addEventListener('click', openSearch);
  $('#qClose').addEventListener('click', closeSearch);
  $('#srch .dim').addEventListener('click', closeSearch);
  $('#q').addEventListener('input', () => { clearTimeout(SR.t); SR.t = setTimeout(() => renderSearch($('#q').value), 80); });
  $('#contentsBtn').addEventListener('click', () => S.sheet && S.sheet.page === 'contents' ? closeSheet() : openPage({ page: 'contents' }));
  $('#titleBtn').addEventListener('click', () => openPage({ page: 'contents' }));
  $('#phChip').addEventListener('click', () => openPage({ page: 'contents' }));
  $('#themeBtn').addEventListener('click', toggleTheme);
  $('#replayBtn').addEventListener('click', () => startHook(0));
  $('#ctlBtn').addEventListener('click', () => togglePop());
  $('#resetView').addEventListener('click', () => STAGE.reset());
  D_.addEventListener('pointerdown', e => { KBD.on = false; if ($('#pop').classList.contains('open') && !e.target.closest('#pop') && !e.target.closest('#ctlBtn')) togglePop(false); }, true);
  D_.addEventListener('keydown', onKey);
  /* tooltips */
  let tipT = 0;
  const showTip = elx => { clearTimeout(tipT); tipT = setTimeout(() => { const t = elx.getAttribute('data-tip'); if (!t || !elx.isConnected) return; const tip = $('#tip'); tip.textContent = t; tip.classList.add('on'); const r = elx.getBoundingClientRect(), tw = tip.offsetWidth; tip.style.left = clamp(r.left + r.width / 2 - tw / 2, 8, LAY.W - tw - 8) + 'px'; tip.style.top = (r.bottom + 8) + 'px'; }, 380); };
  const hideTip = () => { clearTimeout(tipT); $('#tip').classList.remove('on'); };
  D_.addEventListener('mouseover', e => { const x = e.target.closest && e.target.closest('[data-tip]'); x ? showTip(x) : hideTip(); });
  D_.addEventListener('focusout', hideTip);
  /* phone caption sheet: drag the grab between peek / mid / full */
  D_.addEventListener('pointerdown', e => {
    const g = e.target.closest && e.target.closest('#cap .grab'); if (!g || LAY.cls !== 'phone') return;
    const cap = $('#cap'), y0 = e.clientY, h0 = cap.offsetHeight; cap.classList.add('dragging');
    const mv = ev => { const hh = clamp(h0 + (y0 - ev.clientY), LAY.H * .22, LAY.H * .94); app().style.setProperty('--phH', hh + 'px'); };
    const up = ev => { W_.removeEventListener('pointermove', mv); W_.removeEventListener('pointerup', up); cap.classList.remove('dragging'); const hh = h0 + (y0 - ev.clientY); const k = hh / LAY.H; LAY.phSnap = Math.abs(hh - h0) < 6 ? (LAY.phSnap === 'mid' ? 'full' : 'mid') : k < .41 ? 'peek' : k < .73 ? 'mid' : 'full'; applySheetSizes(); computeSafe(); STAGE.refit(350); };
    W_.addEventListener('pointermove', mv); W_.addEventListener('pointerup', up);
  });
  /* pane / phone lesson sheet: drag its grab between low / mid / full */
  D_.addEventListener('pointerdown', e => {
    const g = e.target.closest && e.target.closest('#sheet .sgrab'); if (!g || LAY.cls === 'wide') return;
    const sh = $('#sheet'), y0 = e.clientY, h0 = sh.offsetHeight; sh.classList.add('dragging');
    const mv = ev => { app().style.setProperty('--sheetH', clamp(h0 + (y0 - ev.clientY), LAY.H * .2, LAY.H * .94) + 'px'); };
    const up = ev => { W_.removeEventListener('pointermove', mv); W_.removeEventListener('pointerup', up); sh.classList.remove('dragging'); const k = (h0 + (y0 - ev.clientY)) / LAY.H; LAY.shSnap = Math.abs(ev.clientY - y0) < 6 ? (LAY.shSnap === 'full' ? 'mid' : 'full') : k < .45 ? 'low' : k < .8 ? 'mid' : 'full'; applySheetSizes(); computeSafe(); STAGE.refit(350); };
    W_.addEventListener('pointermove', mv); W_.addEventListener('pointerup', up);
  });
  /* resize */
  let rt = 0;
  W_.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const c0 = LAY.cls; computeLayout(); if (c0 !== LAY.cls && CUR) rerender(); else computeSafe(); STAGE.onResize(); renderNav(); }, 60); });
  if (W_.ResizeObserver) new ResizeObserver(() => { if (LAY.cls === 'pane' && !S.sheet) { const s0 = LAY.safe.h; computeSafe(); if (Math.abs(s0 - LAY.safe.h) > 2) STAGE.refit(250); } }).observe($('#cap'));
  M12.on('layout', () => { computeSafe(); STAGE.refit(LAY.peek ? 280 : 450); });
}
