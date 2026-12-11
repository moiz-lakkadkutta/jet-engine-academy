/* ================================================================
   08 search (§2.11)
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
const tokMatch = (t, ws) => ws.some(w => w.startsWith(t) || (t.length >= 5 && (lev1(t, w) || (w.length > t.length && lev1(t, w.slice(0, t.length))))));
const SIDX = (() => {
  const out = [];
  STOPS.forEach((s, i) => out.push({ type: 'part', i, n: s.name, s: s.title, f: [words(s.name + ' ' + s.title), words(s.like), words(s.body + ' ' + s.tryIt)], l: 0 }));
  MODS.forEach(([k]) => { const m = MOD[k]; out.push({ type: 'mod', k, n: m.tag, s: m.name, f: [words(m.tag + ' ' + m.name), words(m.hook), []], l: 0 }); });
  NODES.forEach(n => out.push({ type: 'idea', id: n.id, n: n.name, s: n.an, l: n.l, f: [words(n.name), words(n.an), words(n.sum + ' ' + MOD[n.m].name + ' ' + MOD[n.m].tag)] }));
  return out;
})();
/* the physics cards' surprises and the guided experiments (physics.md 5), added once the model is up */
function sidxPhys() {
  if (SIDX.phys || !PH.ref) return; SIDX.phys = true;
  const pt = PH.atCond('takeoff', 1);
  PCARDS.forEach((c, i) => { let sur = ''; try { sur = c.sur(pt); } catch (e) {} SIDX.push({ type: 'physics', i, n: `The physics of the ${STOPS[i].name.toLowerCase()}`, s: sur.split(/(?<=\.)\s/)[0], f: [words('physics ' + STOPS[i].name), words(sur + ' ' + c.like), []], l: 0 }); });
  EXPS.forEach(x => SIDX.push({ type: 'physics', x: x.id, n: x.title, s: `Experiment: ${x.q}`, f: [words(x.title + ' experiment physics'), words(x.q), words(x.truth || '')], l: 0 }));
}
function searchRun(q) {
  const toks = words(q);
  if (!toks.length) return [];
  sidxPhys();
  const res = [];
  SIDX.forEach(e => {
    const all = e.f[0].concat(e.f[1], e.f[2]);
    if (!toks.every(t => tokMatch(t, all))) return;
    const score = toks.every(t => tokMatch(t, e.f[0])) ? 0 : toks.every(t => tokMatch(t, e.f[0].concat(e.f[1]))) ? 1 : 2;
    res.push(Object.assign({ score }, e));
  });
  const by = t => res.filter(r => r.type === t).sort((a, b) => a.score - b.score || a.l - b.l);
  const parts = by('part'), mods = by('mod'), ideas = by('idea'), phys = by('physics');
  const nx = Math.min(phys.length, phys.length && phys[0].score === 0 ? 3 : 2);
  let np = Math.min(parts.length, 3), nm = Math.min(mods.length, 2), ni = Math.min(ideas.length, 8 - np - nm - nx);
  let spare = 8 - np - nm - ni - nx;
  if (spare > 0) { const a = Math.min(spare, parts.length - np); np += a; spare -= a; const b = Math.min(spare, mods.length - nm); nm += b; }
  return parts.slice(0, np).concat(mods.slice(0, nm), ideas.slice(0, ni), phys.slice(0, nx));
}
const SR = { sel: 0, list: [], t: 0, opener: null };
function renderSearch(q) {
  const box = $('#qres');
  if (!norm(q)) {
    box.innerHTML = `<div class="try"><span>Try</span>${['bicycle pump', 'surge', 'film cooling', 'two shafts', 'balloon'].map(t => `<button class="chip" type="button" data-q="${t}">${t}</button>`).join('')}</div><button class="kbl" type="button" data-act="keysOpen"><kbd>?</kbd><span>Keyboard shortcuts</span></button>`;
    SR.list = []; return;
  }
  const list = searchRun(q); SR.list = list; SR.sel = 0;
  if (!list.length) {
    box.innerHTML = `<p class="nores">Nothing matches "${esc(q)}". Try a part (<button type="button" data-q="fan">fan</button>, <button type="button" data-q="turbine">turbine</button>), an everyday thing (<button type="button" data-q="balloon">balloon</button>, <button type="button" data-q="oven glove">oven glove</button>) or a topic (<button type="button" data-q="surge">surge</button>, <button type="button" data-q="creep">creep</button>).</p>`;
    return;
  }
  let html = '', last = '';
  const label = { part: 'Engine parts', mod: 'Modules', idea: 'Ideas', physics: 'Physics' };
  list.forEach((r, i) => {
    if (r.type !== last) { html += `<div class="gl" role="presentation">${label[r.type]}</div>`; last = r.type; }
    html += `<div class="opt" role="option" id="opt${i}" data-i="${i}" aria-selected="${i === 0}"><span class="tx"><span class="n">${esc(r.n)}</span><span class="s${r.type === 'idea' ? ' an' : ''}">${esc(r.s)}</span></span>${r.type === 'idea' ? lpill(r.l) : ''}</div>`;
  });
  box.innerHTML = html;
  $('#q').setAttribute('aria-activedescendant', 'opt0');
}
function moveSel(d) {
  if (!SR.list.length) return;
  SR.sel = (SR.sel + d + SR.list.length) % SR.list.length;
  $$('#qres .opt').forEach((o, i) => o.setAttribute('aria-selected', i === SR.sel));
  const el = $('#opt' + SR.sel); if (el) { el.scrollIntoView && el.scrollIntoView({ block: 'nearest' }); $('#q').setAttribute('aria-activedescendant', 'opt' + SR.sel); }
}
