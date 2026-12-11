/* ================================================================
   60 shell: the beat state machine, caption, instruments, lesson
   sheet, route rail, progress strip, hash routes (§2)
   ================================================================ */
const partLevel = (c, p) => p === 'maths' ? BYID[c].level : p === 'check' ? 1 : (CONCEPTS[c] && CONCEPTS[c].parts[p] && CONCEPTS[c].parts[p].level) || PART_LEVEL[p];
const folded = (c, b) => partLevel(c, PARTS[b]) > S.level;
const isDone = c => !!CONCEPTS[c];
function nextVisible(c, b) { for (let i = b + 1; i < 7; i++) if (!folded(c, i)) return i; return null; }
function prevVisible(c, b) { for (let i = b - 1; i >= 0; i--) if (!folded(c, i)) return i; return null; }
function nextConcept(c) { const i = BYID[c].i; return ROUTE[i + 1] || null; }
function prevConcept(c) { const i = BYID[c].i; return ROUTE[i - 1] || null; }
function whereOf(c, b) { const p = PARTS[b], d = CONCEPTS[c].parts[p] || {}; if (d.where) return d.where; return (p === 'maths' || p === 'deeper' || p === 'check') ? 'sheet' : 'stage'; }

/* ---------- beat context handed to concept code ---------- */
let CUR = null; // { c, b, step, def, ctx, cleanups }
function makeCtx(c, b, def) {
  const cleanups = [];
  const mem = (CONCEPTS[c] || SPECIALS[c]) ? ((CONCEPTS[c] || SPECIALS[c]).mem = (CONCEPTS[c] || SPECIALS[c]).mem || {}) : {};
  const ctx = {
    c, b, part: PARTS[b], def, mem, P: W_.PHYS, ui: UI, chart: UI.chart, stage: STAGE, S, LAY,
    get step() { return CUR ? CUR.step : 0; },
    onLeave(f) { cleanups.push(f); },
    frame(f) { const off = FRAME.add(f); cleanups.push(off); return off; },
    after(ms, f) { const t = setTimeout(() => safe('after', f), ms); cleanups.push(() => clearTimeout(t)); return t; },
    every(ms, f) { const t = setInterval(() => safe('every', f), ms); cleanups.push(() => clearInterval(t)); return t; },
    next() { primaryNext(); }, back() { goBack(); }, goPart(p) { goBeat(PARTS.indexOf(p)); }, nextStep() { setStep(CUR.step + 1); }, setStep: i => setStep(i),
    go: (cid, part) => go(cid, part), sheet: openPage,
    markTry(id) { PROG.tryDone(id); },
    live(t) { $('#stageLive').textContent = t; },
    instr: null, el: null, wide: () => LAY.cls === 'wide', phone: () => LAY.cls === 'phone',
    setPrimary(label, fn) { CUR.primaryOverride = label ? { label, fn } : null; renderNav(); },
    refresh() { rerender(); }
  };
  return { ctx, cleanups };
}
function leaveBeat() {
  if (!CUR) return;
  const { def, ctx, cleanups } = CUR;
  safe('leave', () => def && def.leave && def.leave(ctx));
  cleanups.splice(0).forEach(f => safe('cleanup', f));
  RO_ACTIVE = [];
  STAGE.labels(null);
  CUR = null;
}

/* ---------- navigation ---------- */
function go(cid, part, opts) {
  opts = opts || {};
  if (cid === 'hook' || cid === 'home') return startHook(cid === 'home' ? 'home' : 0);
  if (!BYID[cid]) return;
  if (!isDone(cid)) { leaveBeat(); S.view = 'stub'; S.c = cid; S.b = 0; updateChrome(); openPage({ page: 'stub', c: cid }); setHash(cid); return; }
  let b = typeof part === 'number' ? part : part ? PARTS.indexOf(part) : 0; if (b < 0) b = 0;
  enterBeat(cid, b, opts.step || 0, opts);
}
function goBeat(b) { if (S.view !== 'concept' || b == null || b < 0 || b > 6) return; enterBeat(S.c, b, 0); }
function enterBeat(c, b, step, opts) {
  opts = opts || {};
  leaveBeat();
  const prevView = S.view, prevC = S.c;
  S.view = 'concept'; S.c = c; S.b = b; S.step = step || 0;
  const meta = BYID[c], def = CONCEPTS[c].parts[PARTS[b]] || {};
  const { ctx, cleanups } = makeCtx(c, b, def);
  CUR = { c, b, step: S.step, def, ctx, cleanups, primaryOverride: null };
  /* stage */
  const scene = def.scene || CONCEPTS[c].scene || meta.scene;
  if (SCENES[scene]) STAGE.use(scene, def.pose || CONCEPTS[c].pose, { dur: opts.cut ? 0 : 900 });
  /* a new concept starts from the scene's defaults, so no state leaks from the last one */
  if (SCENES[scene] && (prevC !== c || prevView !== 'concept') && SCENES[scene].defaults) STAGE.set(Object.assign({}, SCENES[scene].defaults));
  if (def.state) STAGE.set(typeof def.state === 'function' ? def.state(ctx) : def.state);
  if (def.pose && STAGE.scene === scene) STAGE.pose(def.pose, { dur: opts.cut ? 0 : 900 });
  STAGE.labels(def.labels || null);
  safe('enter', () => def.enter && def.enter(ctx));
  if (def.steps) { const s0 = def.steps[S.step] || def.steps[0]; if (s0.state) STAGE.set(typeof s0.state === 'function' ? s0.state(ctx) : s0.state); if (s0.pose) STAGE.pose(s0.pose, { dur: opts.cut ? 0 : 900 }); if (s0.labels !== undefined) STAGE.labels(s0.labels); safe('step enter', () => s0.enter && s0.enter(ctx)); }
  const where = whereOf(c, b);
  if (where === 'sheet') { openPage({ page: 'beat' }, true); }
  else if (S.sheet && S.sheet.page === 'beat') closeSheet(true);
  else if (S.sheet && S.sheet.page !== 'beat' && !opts.keepSheet) closeSheet(true);
  renderCaption(prevC !== c || prevView !== 'concept');
  PROG.savePos(); updateChrome(); setHash(c + (b ? '-' + PARTS[b] : ''));
}
function setStep(i) {
  if (!CUR) return;
  const steps = stepsOf(CUR.def); if (i < 0 || i >= steps.length) return;
  CUR.step = S.step = i;
  const st = steps[i];
  if (st.pose) STAGE.pose(st.pose);
  if (st.state) STAGE.set(typeof st.state === 'function' ? st.state(CUR.ctx) : st.state);
  if (st.labels !== undefined) STAGE.labels(st.labels);
  safe('step enter', () => st.enter && st.enter(CUR.ctx));
  renderCaption(false);
}
const stepsOf = def => def.steps || [def];
function primaryNext() {
  if (S.view === 'hook' || S.view === 'special') { if (CUR && CUR.primaryOverride) return CUR.primaryOverride.fn(); return hookNext(); }
  if (S.view !== 'concept' || !CUR) return;
  if (CUR.primaryOverride) return CUR.primaryOverride.fn();
  const steps = stepsOf(CUR.def);
  if (whereOf(S.c, S.b) === 'stage' && CUR.step < steps.length - 1) return setStep(CUR.step + 1);
  const nb = nextVisible(S.c, S.b);
  if (nb != null) return goBeat(nb);
  const nc = nextConcept(S.c); if (nc) go(nc.id); else openPage({ page: 'contents' });
}
function goBack() {
  if (S.view !== 'concept' || !CUR) return;
  if (whereOf(S.c, S.b) === 'stage' && CUR.step > 0) return setStep(CUR.step - 1);
  const pb = prevVisible(S.c, S.b); if (pb != null) return enterBeat(S.c, pb, pb >= 0 ? stepsOf(CONCEPTS[S.c].parts[PARTS[pb]] || {}).length - 1 : 0);
  const pc = prevConcept(S.c); if (pc) go(pc.id); else startHook('home');
}
function primaryLabel() {
  if (CUR && CUR.primaryOverride) return CUR.primaryOverride.label;
  const steps = stepsOf(CUR.def);
  if (whereOf(S.c, S.b) === 'stage' && CUR.step < steps.length - 1) return steps[CUR.step + 1].nextLabel || steps[CUR.step].next || 'Next';
  const nb = nextVisible(S.c, S.b);
  if (nb != null) return NEXT_LABEL[PARTS[nb]] || 'Next';
  const nc = nextConcept(S.c); return nc ? 'Next idea: ' + shortName(nc) : 'See all ideas';
}
const shortName = c => c.short || c.title.split(/ & | and /)[0];

/* ---------- caption ---------- */
function stripHTML(c, b) {
  const lab = PART_FULL[PARTS[b]];
  return `<div class="strip7 pk-hide" role="group" aria-label="Seven parts of this idea">${PARTS.map((p, i) => `<button type="button" data-b="${i}" class="${i < b ? 'vis' : ''}${folded(c, i) ? ' fold' : ''}"${i === b ? ' aria-current="step"' : ''} aria-label="${PART_FULL[p]}${folded(c, i) ? ' (above your level, tap to open)' : ''}"><span>${PART_NAME[p]}</span><i></i></button>`).join('')}<span class="sl">${esc(lab)}</span><span class="sn">${b + 1}/7</span></div>`;
}
function buildsHTML(c) {
  const pre = BYID[c].pre; if (!pre.length) return '';
  const chips = pre.map(id => BYID[id] ? `<button type="button" class="bchip" data-go="${id}">${PROG.has(id) ? ico('tick') : ''}${esc(BYID[id].title)}</button>` : `<a class="bchip" href="../../knowledge-tree/index.html#concept-${id}">${PROG.has(id) ? ico('tick') : ''}${esc(PREREQ[id] || id)}</a>`).join('');
  const none = pre.filter(id => !BYID[id]).every(id => !PROG.has(id));
  return `<div class="builds pk-hide"><span class="bl">Builds on</span>${chips}</div>${none ? '<p class="softline pk-hide">New here? You can still follow along. The first three steps need no maths.</p>' : ''}`;
}
let capKey = null;
function renderCaption(fresh) {
  const cap = $('#capIn'), nav = $('#capNav'), ins = $('#instr');
  if (!CUR) return;
  const { c, b, def, ctx } = CUR;
  const special = S.view !== 'concept';
  const steps = stepsOf(def), st = steps[CUR.step] || {};
  const sheetBeat = !special && whereOf(c, b) === 'sheet';
  const lv = special ? (st.level || 1) : partLevel(c, PARTS[b]);
  const meta = special ? null : BYID[c];
  const key = c + ':' + b;
  const beatChanged = capKey !== key; capKey = key;
  cap.classList.add('out');
  const doRender = () => {
    cap.innerHTML = '';
    const cols = el('div', { cls: 'capcols' }), tx = el('div', { cls: 'ctext' }), slot = el('div', { cls: 'cslot' });
    cols.append(tx, slot); cap.appendChild(cols);
    let html = '';
    if (!special) html += stripHTML(c, b);
    const eb = st.eyebrow || (special ? '' : `${esc(meta.title)} · ${PART_FULL[PARTS[b]]}`);
    if (eb) html += `<p class="eyebrow pk-hide">${special ? '' : UI.lvb(lv)}<span>${eb}</span></p>`;
    if (!special && b === 0 && CUR.step === 0) html += buildsHTML(c);
    if (sheetBeat) {
      html += `<h1 class="h1s" tabindex="-1">${esc(def.title || PART_FULL[PARTS[b]])}</h1>`;
      html += `<p class="body longonly pk-hide">${def.capline || 'The model stays live beside the sheet. Drag it to look around.'}</p>`;
    } else {
      if (st.h1) html += `<h1 class="h1s" tabindex="-1">${st.h1}</h1>`;
      if (st.like) html += `<p class="like pk-hide">${st.like}</p>`;
      if (st.body) html += `<p class="body pk-hide">${st.body}</p>`;
    }
    tx.innerHTML = html;
    const mount = el('div', { cls: 'cint' }); tx.appendChild(mount);
    ctx.el = mount; ctx.capEl = tx;
    /* instruments: wide -> right column, else inside the caption slot */
    /* instruments: built once per beat, or once per step when the steps bring their own (st.instr) */
    const iKey = key + ':' + (def.steps && def.steps.some(x => x.instr) ? CUR.step : '');
    if (beatChanged || fresh || CUR.iKey !== iKey) { CUR.iKey = iKey; ins.innerHTML = ''; const f = st.instr || def.instr; ins.classList.toggle('iw', !!(st.instrWide || def.instrWide)); const host = el('div'); ctx.instr = host; ctx.instrHost = host; if (f && (!sheetBeat || def.instrInSheet !== false)) safe('instr', () => f(ctx, host)); }
    if (ctx.instrHost && !sheetBeat && ctx.instrHost.childNodes.length) { if (LAY.cls === 'wide') { if (ctx.instrHost.parentNode !== ins) ins.appendChild(ctx.instrHost); } else slot.appendChild(ctx.instrHost); }
    if (!sheetBeat) safe('mount', () => { if (st.mount) st.mount(ctx, mount); if (st !== def && def.mount && !def.steps) def.mount(ctx, mount); });
    /* phone: controls and readouts come straight after the headline; the long text follows (the caption scrolls) */
    if (LAY.cls === 'phone' && !sheetBeat && (mount.childNodes.length || slot.childNodes.length)) {
      const tail = el('div', { cls: 'ptail' }); $$('.like, .body', tx).forEach(p => tail.appendChild(p));
      if (tail.childNodes.length) { tail.classList.add('pk-hide'); cols.appendChild(tail); }
    }
    /* pane: with no instruments, interactive controls take the right-hand column so the text stays short */
    if (LAY.cls === 'pane' && !sheetBeat && !(ctx.instrHost && ctx.instrHost.childNodes.length) && mount.childNodes.length && !st.mountInText) slot.appendChild(mount);
    $$('.strip7 button', cap).forEach(bt => bt.addEventListener('click', () => goBeat(+bt.dataset.b)));
    $$('[data-go]', cap).forEach(bt => bt.addEventListener('click', () => go(bt.dataset.go)));
    renderNav();
    cap.classList.remove('out');
    $('#capScroll').scrollTop = 0;
    requestAnimationFrame(() => { computeSafe(); STAGE.refit(beatChanged ? 0 : 350); });
    if (KBD.on) { const h1 = $('.h1s', cap); h1 && h1.focus({ preventScroll: true }); }
  };
  if (S.rm || fresh) doRender(); else setTimeout(doRender, 120);
}
function rerender() { capKey = null; renderCaption(true); if (S.sheet && S.sheet.page === 'beat') renderSheet(); }
function renderNav() {
  const nav = $('#capNav'); if (!CUR) return;
  if (S.view !== 'concept') { nav.innerHTML = ''; const st = stepsOf(CUR.def)[CUR.step] || {}; const f = st.nav || CUR.def.nav; const n = f ? safe('nav', () => f(CUR.ctx)) : null; if (n) nav.appendChild(n); return; }
  const { c, b } = CUR, sheetBeat = whereOf(c, b) === 'sheet';
  const back = `<button type="button" class="btn-t" data-a="back">Back</button>`;
  const prim = `<button type="button" class="btn-p" data-a="next"><span>${esc(primaryLabel())}</span>${ico('chev')}</button>`;
  const deep = b >= 1 && b < 5 && !sheetBeat ? `<button type="button" class="btn-o" data-a="deeper">${S.level <= 1 ? 'Peek at the hard part' : 'Go deeper'}</button>` : '';
  const skip = b >= 2 && nextConcept(c) && !(nextVisible(c, b) == null) ? `<button type="button" class="btn-t" data-a="skip">Skip to next idea</button>` : '';
  if (sheetBeat) nav.innerHTML = LAY.cls === 'wide' ? `<button type="button" class="btn-o" data-a="close">${ico('eye')}Back to the model</button>` : '';
  else if (LAY.cls === 'phone') nav.innerHTML = back + prim;
  else nav.innerHTML = back + prim + deep + skip;
  $$('[data-a]', nav).forEach(x => x.addEventListener('click', () => navAct(x.dataset.a)));
  renderFoot();
}
function navAct(a) {
  if (a === 'back') goBack(); else if (a === 'next') primaryNext();
  else if (a === 'deeper') goBeat(5); else if (a === 'skip') { const n = nextConcept(S.c); n && go(n.id); }
  else if (a === 'close') closeBeatSheet();
}
function closeBeatSheet() { /* leave a sheet beat: return to the last stage beat */ if (S.view === 'concept' && whereOf(S.c, S.b) === 'sheet') { const pb = [4, 2, 1, 0].find(i => i < S.b && whereOf(S.c, i) === 'stage' && !folded(S.c, i)); enterBeat(S.c, pb == null ? 0 : pb, 0); } else closeSheet(); }

/* ---------- lesson sheet ---------- */
function openPage(pg, fromBeat) {
  const prev = S.sheet;
  S.sheet = pg;
  LAY.shSnap = pg.page === 'beat' ? 'mid' : 'full';
  applySheetSizes();
  const sh = $('#sheet');
  sh.classList.add('open'); sh.setAttribute('aria-hidden', 'false');
  app().classList.add('sheet-open');
  renderSheet();
  requestAnimationFrame(() => { computeSafe(); STAGE.refit(450); });
  if (!fromBeat && KBD.on) setTimeout(() => { const h1 = $('#shcol .h1x'); h1 && h1.focus({ preventScroll: true }); }, 50);
}
function closeSheet(quiet) {
  if (!S.sheet) return;
  const was = S.sheet; S.sheet = null;
  const sh = $('#sheet'); sh.classList.remove('open'); sh.setAttribute('aria-hidden', 'true');
  app().classList.remove('sheet-open');
  if (was.page === 'beat' && !quiet) return closeBeatSheet();
  if (was.page === 'stub' && S.view === 'stub') { S.view = 'concept'; const p = PROG.pos; if (CUR) {} else if (p && CONCEPTS[p.c]) return enterBeat(p.c, p.b || 0, 0); else return startHook('home'); }
  requestAnimationFrame(() => { computeSafe(); STAGE.refit(450); renderNav(); });
  if (!quiet && CUR) setHash(S.view === 'concept' ? S.c + (S.b ? '-' + PARTS[S.b] : '') : '');
}
function renderSheet() {
  const pg = S.sheet; if (!pg) return;
  const shh = $('#shh'), col = $('#shcol'), foot = $('#cfoot');
  col.innerHTML = ''; col.className = 'col view';
  if (pg.page === 'beat' && CUR) {
    const { c, b, def, ctx } = CUR, meta = BYID[c];
    const tabs = PARTS.map((p, i) => ({ p, i })).filter(x => whereOf(c, x.i) === 'sheet');
    shh.innerHTML = `<div class="sgrab" aria-hidden="true"><i></i></div><div class="r1"><div class="crumb"><span class="num">${meta.step}/13</span><b>${esc(meta.title)}</b></div><button type="button" class="sbtn showmodel" data-a="model">${ico('eye')}<span>Show model</span></button><button type="button" class="sib" data-a="close" aria-label="Close the sheet and return to the model">${ico('close')}</button></div>
      <div class="tabs" role="tablist">${tabs.map(x => `<button type="button" role="tab" data-b="${x.i}" aria-selected="${x.i === b}" class="${folded(c, x.i) ? 'fold' : ''}">${PART_FULL[x.p]}</button>`).join('')}</div><div class="mini" aria-hidden="true"></div>`;
    $$('.tabs button', shh).forEach(t => t.addEventListener('click', () => goBeat(+t.dataset.b)));
    const hd = el('div'); hd.innerHTML = `<p class="slabel">${UI.lvb(partLevel(c, PARTS[b]))}<span>${PART_FULL[PARTS[b]]}</span></p><h1 class="h1x" tabindex="-1">${def.title || PART_FULL[PARTS[b]]}</h1>${def.sub ? `<p class="sub">${def.sub}</p>` : ''}`;
    col.appendChild(hd);
    const body = el('div'); col.appendChild(body); ctx.el = body; ctx.sheetEl = body;
    if (ctx.instrHost && def.instrInSheet) body.appendChild(ctx.instrHost);
    if (PARTS[b] === 'check') safe('quiz', () => mountQuiz(ctx, body));
    else safe('sheet ' + c + ' ' + PARTS[b], () => def.sheet && def.sheet(ctx, body));
    updateMini();
  } else { safe('page', () => PAGES[pg.page] && PAGES[pg.page](pg, shh, col)); }
  $$('[data-a]', shh).forEach(x => x.addEventListener('click', () => sheetAct(x.dataset.a)));
  renderFoot();
  $('#shb').scrollTop = 0;
}
function updateMini() {
  const m = $('#shh .mini'); if (!m) return;
  const items = RO_ACTIVE.flatMap(r => r.list()).slice(0, 5);
  m.classList.toggle('has', items.length > 0 && S.sheet && S.sheet.page === 'beat' && !(CUR && CUR.def.instrInSheet));
  m.innerHTML = items.map(i => `<span class="mr">${esc(i.label)}<b>${esc(i.text)}</b></span>`).join('');
}
M12.on('readout', () => { clearTimeout(updateMini.t); updateMini.t = setTimeout(updateMini, 60); });
function sheetAct(a) {
  if (a === 'close') { if (S.sheet && S.sheet.page === 'beat') closeBeatSheet(); else closeSheet(); }
  else if (a === 'model') { LAY.shSnap = LAY.shSnap === 'low' ? 'mid' : 'low'; applySheetSizes(); const b = $('#shh .showmodel span'); if (b) b.textContent = LAY.shSnap === 'low' ? 'Show the sheet' : 'Show model'; requestAnimationFrame(() => { computeSafe(); STAGE.refit(400); }); }
}
function renderFoot() {
  const foot = $('#cfoot'); if (!S.sheet) return;
  if (S.sheet.page === 'beat' && CUR) {
    const c = CUR.c, pc = prevConcept(c), nc = nextConcept(c);
    foot.innerHTML = `<button type="button" class="sib" data-a="pc" aria-label="Previous idea${pc ? ': ' + esc(pc.title) : ''}" ${pc ? '' : 'aria-disabled="true"'}>${ico('chevL')}</button><div class="mid"><button type="button" class="btn-ts" data-a="back">Back</button><button type="button" class="btn-p" data-a="next"><span>${esc(primaryLabel())}</span>${ico('chev')}</button></div><button type="button" class="sib" data-a="nc" aria-label="Next idea${nc ? ': ' + esc(nc.title) : ''}" ${nc ? '' : 'aria-disabled="true"'}>${ico('chev')}</button>`;
    $$('[data-a]', foot).forEach(x => x.addEventListener('click', () => { const a = x.dataset.a; if (a === 'pc' && pc) go(pc.id); else if (a === 'nc' && nc) go(nc.id); else if (a === 'back') goBack(); else if (a === 'next') primaryNext(); }));
  } else if (S.sheet.foot) { foot.innerHTML = ''; foot.appendChild(S.sheet.foot); }
  else { foot.innerHTML = `<div class="mid"><button type="button" class="btn-ts" data-a="x">Back to the model</button></div>`; $('[data-a]', foot).addEventListener('click', () => closeSheet()); }
}
function mountQuiz(ctx, body) {
  const def = CONCEPTS[ctx.c], meta = BYID[ctx.c];
  const holder = el('div'); body.appendChild(holder);
  const q = UI.quiz(ctx.c, def.quiz || [], { onFinish: r => {
    holder.innerHTML = '';
    const nc = nextConcept(ctx.c), other = otherLever(ctx.c);
    const card = el('div', { cls: 'done-card' });
    card.innerHTML = r.allRight || PROG.has(ctx.c)
      ? `<h3>${r.allRight ? 'That one’s yours.' : 'Nicely done.'}</h3><p>${r.allRight ? 'All right first time. Marked as learned.' : `You got ${r.total - r.missed} of ${r.total}.`} ${def.nudge || ''}</p><div class="acts"></div>`
      : `<h3>You got ${r.total - r.missed} of ${r.total}.</h3><p>${def.nudge || ''}</p><div class="acts"><button type="button" class="btn-os" data-a="mark">${ico('tick')}Mark as learned</button><button type="button" class="btn-os" data-a="retry">Try the ${r.missed === 1 ? 'one' : r.missed === 2 ? 'two' : r.missed} you missed again</button></div>`;
    const acts = $('.acts', card);
    if (nc) { const b = el('button', { type: 'button', cls: 'btn-p' }, `<span>Next idea: ${esc(shortName(nc))}</span>${ico('chev')}`); b.addEventListener('click', () => go(nc.id)); acts.appendChild(b); }
    if (other) { const b = el('button', { type: 'button', cls: 'btn-os' }, `or try: ${esc(other.title)}`); b.addEventListener('click', () => go(other.id)); acts.appendChild(b); }
    $$('[data-a]', card).forEach(x => x.addEventListener('click', () => { if (x.dataset.a === 'mark') { PROG.set(ctx.c, true); x.outerHTML = `<span class="lnk">${ico('tick')} Marked as learned</span>`; } else if (x.dataset.a === 'retry') { holder.innerHTML = ''; holder.appendChild(q.el); r.retry(); } }));
    holder.appendChild(card);
    const h3 = $('h3', card); h3.setAttribute('tabindex', '-1'); h3.focus({ preventScroll: true });
    card.scrollIntoView && card.scrollIntoView({ block: 'nearest' });
  } });
  holder.appendChild(q.el);
}
function otherLever(c) {
  const mine = Object.keys(LEVERS).find(k => LEVERS[k].ids.includes(c));
  const pool = Object.keys(LEVERS).filter(k => k !== mine).flatMap(k => LEVERS[k].ids).filter(id => !PROG.has(id) && id !== c);
  const done = pool.find(id => isDone(id)); return BYID[done || pool[0]] || null;
}

/* ---------- chrome: rail, chip, ring ---------- */
function renderRail() {
  const rail = $('#rail'); const c = S.c, cur = BYID[c];
  const pc = cur && prevConcept(c), nc = cur && nextConcept(c);
  rail.innerHTML = `<button type="button" class="rchev" data-a="pc" aria-label="Previous idea" ${pc ? '' : 'aria-disabled="true"'}>${ico('chevL')}</button><div class="acts">${ACTS.map(a => {
    const n = a.ids.filter(id => PROG.has(id)).length;
    return `<div class="act${cur && cur.act === a.id ? ' cur' : ''}"><span class="al">${esc(a.name)}${a.ids.length > 1 ? `<b>${n} of ${a.ids.length}</b>` : ''}</span><div class="nodes">${a.ids.map(id => { const m = BYID[id]; return `<button type="button" class="rn${PROG.has(id) ? ' done' : ''}${isDone(id) ? '' : ' stub'}" data-go="${id}" ${c === id ? 'aria-current="step"' : ''} aria-label="${m.step}. ${esc(m.title)}${PROG.has(id) ? ', learned' : ''}${isDone(id) ? '' : ', being built'}"><i></i><span class="nl">${m.step}. ${esc(m.title)}</span></button>`; }).join('')}</div></div>`;
  }).join('')}</div><button type="button" class="rall" data-a="all">All</button><button type="button" class="rchev" data-a="nc" aria-label="Next idea" ${nc || !cur ? '' : 'aria-disabled="true"'}>${ico('chev')}</button>`;
  $$('[data-go]', rail).forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
  $$('[data-a]', rail).forEach(b => b.addEventListener('click', () => { const a = b.dataset.a; if (a === 'all') openPage({ page: 'contents' }); else if (a === 'pc' && pc) go(pc.id); else if (a === 'nc') go(nc ? nc.id : ROUTE[0].id); }));
}
function updateChrome() {
  renderRail();
  const n = PROG.count();
  $('#cnt').textContent = n + '/13';
  const ring = $('#contentsBtn .vl'); ring && ring.setAttribute('stroke-dashoffset', (59.69 * (1 - n / 13)).toFixed(2));
  $('#contentsBtn').setAttribute('aria-label', `Contents: ${n} of 13 ideas learned`);
  const cur = BYID[S.c];
  $('#phChip').innerHTML = cur && S.view !== 'hook' ? `<span class="dot"></span><b>${cur.step} of 13</b> · ${esc(ACT[cur.act].name)}` : `${ico('list')}<b>13 ideas</b> · ${ACTS.length} acts`;
  $('#phChip').setAttribute('aria-label', 'Contents' + (cur ? `: idea ${cur.step} of 13, ${ACT[cur.act].name}` : ''));
  renderLevel();
}
M12.on('progress', () => { updateChrome(); if (S.sheet && S.sheet.page === 'contents') renderSheet(); });

/* ---------- level filter ---------- */
function setLevel(l) {
  if (l === S.level) return; S.level = l; store.set('jet-m12-level', String(l));
  renderLevel(); M12.toast('Showing material up to ' + LEVELS[l] + '.');
  if (S.view === 'concept' && CUR) { const b = S.b, c = S.c; enterBeat(c, b, CUR.step, { cut: true, keepSheet: true }); }
  else if (S.sheet) renderSheet();
}
function renderLevel() {
  const seg = $('#lvlSeg');
  seg.innerHTML = [1, 2, 3, 4, 5].map(l => `<button type="button" role="radio" aria-checked="${l === S.level}" class="${l < S.level ? 'under' : ''}" data-l="${l}" data-tip="Up to ${LEVELS[l]}" aria-label="Up to ${LEVELS[l]}">${LV_SHORT[l]}</button>`).join('');
  $$('button', seg).forEach(b => b.addEventListener('click', () => setLevel(+b.dataset.l)));
}

/* ---------- hash routes (§2.9) ---------- */
let hashLock = false;
function setHash(r) {
  const sw = Object.keys(SW).filter(k => SWITCH_NAMES.includes(k) && k !== 'intro' && !W_.__M12_OPTS).map(k => SW[k] === '1' ? k : k + '-' + SW[k]);
  const hs = [r].concat(sw).filter(Boolean).join('&');
  try { hashLock = true; history.replaceState(null, '', hs ? '#' + hs : location.pathname); } catch (e) {} setTimeout(() => hashLock = false, 0);
}
function routeTo(route) {
  if (!route) return false;
  let m;
  if ((m = route.match(/^(?:concept-)?(n\d{1,2})(?:-(hook|intuition|engine|maths|try|deeper|check))?$/i)) && BYID[m[1].toLowerCase()]) { if (APPS.hookOn) endHookChrome(); go(m[1].toLowerCase(), m[2] || 0, { cut: true }); return true; }
  if (route === 'contents' || route === 'analogies' || route === 'sources') { openPage({ page: route }); return true; }
  if (route === 'capstone-hybrid' || route === 'capstone-mdo') { openPage({ page: 'capstone', id: route }); return true; }
  if (route === 'hook' || route === 'intro') { startHook(0); return true; }
  return false;
}
W_.addEventListener('hashchange', () => { if (hashLock) return; const p = parseHash(location.hash); if (p.sw.theme) applyTheme(p.sw.theme); routeTo(p.route); });

/* ---------- toast ---------- */
M12.toast = function (msg, act, fn) {
  const t = $('#toast'); clearTimeout(M12.toast.t);
  t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button type="button">${esc(act)}</button>` : ''}`;
  if (act) $('button', t).addEventListener('click', () => { fn && fn(); t.classList.remove('on'); });
  t.classList.add('on'); M12.toast.t = setTimeout(() => t.classList.remove('on'), act ? 5200 : 2400);
};
Object.assign(M12, { go, goBeat, openPage, closeSheet, next: () => primaryNext(), back: () => goBack() });
/* small helpers for concept files */
Object.assign(M12, { ico, frame: f => FRAME.add(f), state: () => S, progress: PROG, byId: id => BYID[id], kick: () => kick && kick(), level: () => S.level, layout: () => LAY.cls });
Object.assign(M12, { el, h, esc, fmt, fmtInt, tween, clamp, lerp });
/* a sheet section: <p class="slabel">label</p> + children (used by concept sheets) */
M12.sec = (host, label, ...kids) => { if (label) host.appendChild(el('p', { cls: 'slabel' }, label)); kids.flat().forEach(k => k && host.appendChild(typeof k === 'string' ? h(k) : k)); };
M12.sheetSnap = snap => { if (!S.sheet) return; LAY.shSnap = snap; applySheetSizes(); requestAnimationFrame(() => { computeSafe(); STAGE.refit(400); }); };
Object.assign(M12, { icons: ICONS });
M12.paint = paintIcons;
