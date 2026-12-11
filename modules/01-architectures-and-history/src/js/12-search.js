/* ================================================================
   12 search (§2.3): lessons, architectures, terms, engines, timeline
   ================================================================ */
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const words = s => norm(s).split(' ').filter(Boolean);
function lev1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++e > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return e + (a.length - i) + (b.length - j) <= 1;
}
const tokMatch = (t, ws) => ws.some(w => w.startsWith(t) || (t.length >= 4 && (lev1(t, w) || (w.length > t.length && lev1(t, w.slice(0, t.length))))));
/* which lesson defines a glossary term: the first whose text mentions it */
function termLesson(term) {
  const w = norm(term.replace(/\(.*\)/, '')).split(' ')[0];
  for (const id of PATH) { const T = LT(id); if (norm(T.title + ' ' + T.intu.join(' ')).includes(norm(term.replace(/\(.*\)/, '')))) return id; }
  for (const id of PATH) { const T = LT(id); if (norm(T.intu.join(' ') + strip(T.engine)).split(' ').includes(w)) return id; }
  return 'a1';
}
let SIDX = null;
function buildIndex() {
  const out = [];
  PATH.forEach((id, i) => { const T = LT(id), A = TREE_A[id] || ['', '', '']; out.push({ type: 'Lesson', id, i, n: T.title, s: A[0] || T.hook, f: [words(T.title + ' ' + (TBY[id] ? TBY[id].name : '')), words(A[0] + ' ' + A[1] + ' ' + T.hook), words(strip(T.intu.join(' ')))] }); });
  KNAME.forEach((n, k) => out.push({ type: 'Architecture', id: 'k' + k, k, n, s: GLOSS1[k] || '', f: [words(n + ' ' + KSHORT[k] + (k === 4 ? ' high bypass turbofan' : '') + (k === 5 ? ' low bypass afterburner' : '')), words(GLOSS1[k] || ''), []] }));
  GLOSSARY.forEach(([t, d]) => out.push({ type: 'Term', id: 't:' + t, term: t, n: t, s: d, f: [words(t), words(d), []] }));
  Object.values(ENG).forEach(e => out.push({ type: 'Engine', id: e.id, n: e.name, s: `${e.maker} · ${e.layout} · ${e.flies}`, f: [words(e.name + ' ' + e.id), words(e.maker + ' ' + e.layout), words(e.flies)] }));
  TIMELINE_ROWS.forEach((r, i) => out.push({ type: 'Timeline', id: 'y' + i, i, n: `${r[0]} · ${r[1]}`, s: r[2], f: [words(r[0] + ' ' + r[1]), words(r[2]), words(r[3])] }));
  return out;
}
function searchRun(q) {
  if (!SIDX) SIDX = buildIndex();
  const toks = words(q); if (!toks.length) return [];
  const res = [];
  SIDX.forEach(e => {
    const all = e.f[0].concat(e.f[1], e.f[2]);
    if (!toks.every(t => tokMatch(t, all))) return;
    const score = toks.every(t => tokMatch(t, e.f[0])) ? 0 : toks.every(t => tokMatch(t, e.f[0].concat(e.f[1]))) ? 1 : 2;
    res.push(Object.assign({ score }, e));
  });
  const order = ['Lesson', 'Architecture', 'Engine', 'Term', 'Timeline'];
  res.sort((a, b) => a.score - b.score || order.indexOf(a.type) - order.indexOf(b.type));
  return res.slice(0, 10);
}
const SR = { sel: 0, list: [], opener: null };
function renderSearch(q) {
  const box = $('#qres');
  if (!norm(q)) { box.innerHTML = `<div class="try"><span>Try</span>${['bypass', 'skateboard', 'GE9X', 'afterburner', 'Whittle'].map(t => `<button class="chip" type="button" data-q="${t}">${t}</button>`).join('')}</div>`; SR.list = []; return; }
  const list = searchRun(q); SR.list = list; SR.sel = 0;
  if (!list.length) { box.innerHTML = `<p class="nores">Nothing for "${esc(q)}" in this module. It may live elsewhere in the course: <a href="${esc(treeLink())}" target="_blank" rel="noopener">search the knowledge tree</a>.</p>`; return; }
  box.innerHTML = list.map((r, i) => `<div class="opt" role="option" id="qo${i}" data-i="${i}" aria-selected="${i === 0}"><span class="ty">${r.type}</span><span class="tx"><span class="n">${esc(r.n)}</span><span class="s">${esc(r.s)}</span></span></div>`).join('');
  $('#q').setAttribute('aria-activedescendant', 'qo0');
}
function openSearch() {
  if (S.search) return; S.search = true; SR.opener = D_.activeElement;
  $('#srch').classList.add('open'); paintIcons($('#srch'));
  const q = $('#q'); q.value = ''; renderSearch(''); setTimeout(() => q.focus(), 30);
}
function closeSearch() { if (!S.search) return; S.search = false; $('#srch').classList.remove('open'); const o = SR.opener; o && o.isConnected && o.focus && o.focus({ preventScroll: true }); }
function searchKeys(e) {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!SR.list.length) return; SR.sel = (SR.sel + (e.key === 'ArrowDown' ? 1 : SR.list.length - 1)) % SR.list.length; $$('#qres .opt').forEach((o, i) => o.setAttribute('aria-selected', i === SR.sel)); $('#q').setAttribute('aria-activedescendant', 'qo' + SR.sel); }
  else if (e.key === 'Enter') { e.preventDefault(); chooseResult(SR.list[SR.sel]); }
}
function chooseResult(r) {
  if (!r) return;
  closeSearch();
  if (r.type === 'Lesson') { if (LAY.cls !== 'wide') closeNotebook(); go(r.i); }
  else if (r.type === 'Architecture') { closeNotebook(); if (S.stage === 'intro') endIntro(); if (S.stage === 'intro') S.stage = 'free'; userDial(r.k, { animate: 900 }); renderCaption(); }
  else if (r.type === 'Engine') { CMP.sel = r.id; CMP.grp = 'All'; openNotebook({ view: 'compare' }); }
  else if (r.type === 'Term') { const id = termLesson(r.term); NB.hl = r.term; openNotebook({ view: 'lesson', id, part: 'intuition' }); }
  else if (r.type === 'Timeline') { go('a9', { step: r.i }); }
}
