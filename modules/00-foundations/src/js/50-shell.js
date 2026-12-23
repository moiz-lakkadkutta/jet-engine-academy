/* ================================================================
   50 shell: layout, routing, panel, chips, footer, home, map, search, view
   ================================================================ */
const app = () => $('#app');
const LAY = { W: 1280, H: 800, cls: 'wide', safe: { x: 480, y: 56, w: 776, h: 700 } };
function computeLayout() {
  const a = app(); const W = a.clientWidth || innerWidth, H = a.clientHeight || innerHeight;
  LAY.W = W; LAY.H = H; LAY.cls = W < 600 ? 'phone' : W < 1100 ? 'pane' : 'wide';
  a.classList.remove('phone', 'pane', 'wide'); a.classList.add(LAY.cls); a.classList.toggle('short', H < 520);
  S.layout = LAY.cls;
}
const isDeskBeat = () => S.route === 'capstone' || S.route === 'lab' || (S.route.startsWith('f') && (DESK_BEATS.includes(S.beat) || (S.route === 'f9' && S.beat === 1)));
function sizePanel() {
  const p = $('#panel'), H = LAY.H;
  if (LAY.cls === 'phone') {
    const snaps = { peek: 148, half: Math.round(H * .58), tall: Math.round(H * .78), full: H - 60 };
    let sn = S.snap; if (!snaps[sn]) sn = 'half';
    if (S.focus) { const fh = $('.fhost', p); p.style.setProperty('--ph', Math.min(Math.round(H * .42), (fh ? fh.scrollHeight : 160) + 34) + 'px'); }
    else p.style.setProperty('--ph', snaps[sn] + 'px');
    p.classList.toggle('peek', sn === 'peek' && !S.focus);
  } else if (LAY.cls === 'pane') {
    if (S.material === 'float') { p.style.setProperty('--ph', Math.round(H * .42) + 'px'); }
    else p.style.removeProperty('--ph');
  } else p.style.removeProperty('--ph');
}
function setMaterial() {
  const desk = isDeskBeat(); S.material = desk ? 'desk' : 'float';
  const p = $('#panel'); p.classList.toggle('desk', desk); p.classList.toggle('float', !desk);
  app().classList.toggle('mat-desk', desk);
  if (LAY.cls === 'phone') { if (desk && (S.snap === 'half')) S.snap = 'tall'; if (!desk && S.snap === 'tall') S.snap = 'half'; }
  p.setAttribute('role', desk && LAY.cls === 'phone' && S.snap === 'full' ? 'dialog' : 'region');
  sizePanel();
}
function computeSafe() {
  const p = $('#panel').getBoundingClientRect(), d = $('#dock'), W = LAY.W, H = LAY.H;
  const dk = d.classList.contains('on') ? d.getBoundingClientRect() : null;
  let s;
  if (LAY.cls === 'wide') { const x0 = p.right + 24; s = { x: x0, y: 64, w: W - 24 - x0, h: (dk ? dk.top - 16 : H - 24) - 64 }; }
  else if (LAY.cls === 'pane') { s = { x: 24, y: 60, w: W - 48, h: Math.min(p.top, dk ? dk.top : H) - 16 - 60 }; }
  else { s = { x: 8, y: 56, w: W - 16, h: p.top - 8 - 56 }; }
  s.w = Math.max(80, s.w); s.h = Math.max(80, s.h);
  LAY.safe = s;
  const st = $('#stage'); st.style.setProperty('--sx', ((s.x + s.w / 2) / W * 100) + '%'); st.style.setProperty('--sy', ((s.y + s.h / 2) / H * 100) + '%');
  return s;
}
function relayout() { computeLayout(); setMaterial(); placeDock(); if (S.route.startsWith('f')) repage(); requestAnimationFrame(() => { computeSafe(); safe('refit', () => STAGE.refit()); }); }
/* a 600 ms leader from the paragraph that introduces the instrument to the dock, the first time it shows */
const LEADERS = new Set();
function drawLeader() {
  const key = S.leaderFor; if (!key || LEADERS.has(key) || LAY.cls !== 'wide') return; const dock = $('#dock'); if (!dock.classList.contains('on')) return;
  const vis = (PG.pages[PG.i] || []).filter(k => k.matches('.say') && !k.classList.contains('pgh')); const src = vis[0]; if (!src) return;
  LEADERS.add(key);
  const a = src.getBoundingClientRect(), d = dock.getBoundingClientRect(); const x0 = a.right + 8, y0 = a.top + Math.min(a.height / 2, 30), x1 = d.left + 18, y1 = d.top - 2;
  const sv = $('#leader'); const len = Math.hypot(x1 - x0, y1 - y0) + Math.abs(x1 - x0) * .3;
  sv.innerHTML = `<path class="ld" d="M${x0} ${y0} C ${x0 + (x1 - x0) * .55} ${y0}, ${x1} ${y0 + (y1 - y0) * .35}, ${x1} ${y1}" stroke-dasharray="${len}" stroke-dashoffset="${S.rm ? 0 : len}"/><circle class="ldd" cx="${x1}" cy="${y1}" r="4"/>`;
  const p = $('path', sv); requestAnimationFrame(() => { p.style.transition = 'stroke-dashoffset 600ms cubic-bezier(.16,1,.3,1)'; p.setAttribute('stroke-dashoffset', '0'); });
  dock.classList.remove('hey'); void dock.offsetWidth; dock.classList.add('hey');
  clearTimeout(drawLeader.t); drawLeader.t = setTimeout(() => { sv.classList.add('fade'); setTimeout(() => { sv.innerHTML = ''; sv.classList.remove('fade'); }, 400); }, 2200);
}

/* ---------- top bar ---------- */
function renderRail() {
  const ol = $('#rail ol'); let furthest = -1; ORDER.forEach((id, i) => { if (learned.has(id)) furthest = i; });
  ol.innerHTML = ORDER.map((id, i) => `<li class="${i <= furthest && i > 0 ? 'lit' : ''}"><button type="button" class="rn${learned.has(id) ? ' ok' : ''}${S.route === id ? ' cur' : ''}" data-id="${id}" aria-label="Tool ${i + 1}: ${esc(C[id].short)}. ${esc(C[id].q)}${learned.has(id) ? ' Picked up.' : ''}" data-tip="${esc(C[id].q)}" ${S.route === id ? 'aria-current="page"' : ''}><i>${ico(id)}</i><span class="nm">${esc(C[id].short)}</span></button></li>`).join('');
}
function updateCount() {
  const n = ORDER.filter(id => learned.has(id)).length; $('#cnt').textContent = n + '/13';
  $('#toolsBtn .vl').setAttribute('stroke-dashoffset', String(59.69 * (1 - n / 13)));
  $('#toolsBtn').setAttribute('aria-label', `Tools: ${n} of 13 picked up`);
  app().classList.toggle('capdone', !!(FS.cap && FS.cap.done));
}

/* ---------- next up ---------- */
const ceiling = () => ({ new: 2, student: 4, research: 5 }[S.profile] || 5);
function nextUp() { const a = ORDER.find(id => !learned.has(id) && C[id].l <= ceiling()); if (a) return a; const b = ORDER.find(id => !learned.has(id)); return b || 'capstone'; }
function nextAfter(id) { const i = ORDER.indexOf(id); const a = ORDER.slice(i + 1).find(x => !learned.has(x) && C[x].l <= ceiling()); if (a) return a; const b = ORDER.find(x => !learned.has(x)); return b || 'capstone'; }

/* ---------- routing (§3.1, §3.2) ---------- */
let navSeq = 0;
function go(route, beat, o = {}) {
  if (!ROUTES.includes(route)) route = 'home';
  const prevRoute = S.route;
  if (route.startsWith('f')) { if (beat == null) beat = learned.has(route) ? 0 : (FS.beat[route] || 0); beat = clamp(beat, 0, 6); }
  else beat = 0;
  closeOverlays(true);
  S.route = route; S.beat = beat; S.focus = false; S.testout = o.testout || false; S.page = o.page === 'last' ? -1 : (o.page || 0); closeFocusV(true);
  if (route.startsWith('f')) { FS.beat[route] = beat; saveFS(); S.visited[route] = S.visited[route] || new Set(); S.visited[route].add(beat); }
  if (!o.noHash) setHash(route);
  navSeq++;
  render(prevRoute !== route);
  safe('stage route', () => STAGE.route(route, beat, prevRoute !== route));
  if (o.focus !== false && o.kbd) { const h = $('#pbody'); h && h.focus({ preventScroll: true }); }
}
function setHash(r) { const h = '#' + r; if (location.hash === h) return; try { history.replaceState(null, '', h); } catch (e) { try { location.hash = h; } catch (_) {} } }
function routeFromHash() { let h = ''; try { h = (location.hash || '').slice(1); } catch (e) {} const m = /(?:^|&)c=(f\d+)(?:&|$)/.exec(h); if (m) h = m[1];   /* #c=<concept>: the course's concept link (a unit's Back, DESIGN.md §13) */ return ROUTES.includes(h) ? h : 'home'; }
const next = () => { if (S.route.startsWith('f')) { if (PG.i < PG.pages.length - 1) { showPage(PG.i + 1, 1); return; } if (S.beat < 6) go(S.route, S.beat + 1); else { const i = ORDER.indexOf(S.route); go(ORDER[i + 1] || 'capstone', 0); } } else if (S.route === 'home') go(nextUp() === 'capstone' ? 'capstone' : nextUp()); };
const prev = () => { if (S.route.startsWith('f')) { if (PG.i > 0) { showPage(PG.i - 1, -1); return; } if (S.beat > 0) go(S.route, S.beat - 1, { page: 'last' }); else { const i = ORDER.indexOf(S.route); if (i > 0) { const p = ORDER[i - 1]; go(p, FS.beat[p] != null ? FS.beat[p] : 6); } } } };

/* ---------- learning ---------- */
function setLearned(id, on, quiet) {
  if (on) learned.add(id); else learned.delete(id);
  writeLearned(); renderRail(); updateCount();
  if (on && !quiet) {
    const nx = nextAfter(id);
    if (nx === 'capstone') showNudge('All 13 tools picked up. Time to use them.', 'Start the design review', () => go('capstone'));
    else showNudge(`Tool picked up: ${C[id].short}. Next the engine asks: ${C[nx].q}`, 'Go', () => go(nx, 0));
    say('Tool picked up: ' + C[id].short);
  }
}
let nudgeT = 0;
function showNudge(text, label, fn) {
  const n = $('#nudge'); $('#nudgeT').textContent = text; const b = $('#nudgeGo'); b.className = 'btn-o'; b.style.cssText = 'height:40px;color:var(--stage);border-color:#0c0f1440;background:#fff'; b.innerHTML = esc(label) + ico('chev'); b.onclick = () => { n.classList.remove('on'); fn(); };
  if ($('#panel').classList.contains('desk')) b.style.color = 'var(--s-ink)';
  n.classList.add('on'); clearTimeout(nudgeT); nudgeT = setTimeout(() => n.classList.remove('on'), 6000);
}
function onQuizDone(ctx, allRight, missed) {
  renderFooter(); const pb = $('#pf .btn-p'); if (pb) { pb.classList.remove('pulse'); void pb.offsetWidth; pb.classList.add('pulse'); }
  if (S.testout) {
    if (allRight) { setLearned(ctx.id, true, true); showNudge('Tested out. Tool picked up.', 'Next tool', () => go(nextAfter(ctx.id))); renderFooter(); }
    else { const b = [...missed][0]; showNudge('Close. The ' + BEATS[b == null ? 1 : b] + ' beat covers what you missed.', 'Go there', () => go(ctx.id, b == null ? 1 : b)); }
    S.testout = false;
  }
}

/* ---------- render ---------- */
function render(routeChanged) {
  hidePops(); $('#nudge').classList.remove('on');
  renderRail(); updateCount();
  setMaterial();
  const ph = $('#ph'), chips = $('#chips'), body = $('#pbody'), pf = $('#pf');
  body.innerHTML = ''; Object.keys(LIVE).forEach(k => delete LIVE[k]);
  $('#dock').innerHTML = ''; $('#dock').classList.remove('on');
  $('#panel').classList.remove('focusm'); $('#panel').classList.toggle('home-on', S.route === 'home'); ph.classList.toggle('capd', S.route === 'capstone' || S.route === 'lab'); if (S.route !== 'home') app().classList.remove('revealed');
  if (S.route === 'home') { ph.innerHTML = ''; chips.hidden = true; pf.hidden = true; renderHome(body); }
  else if (S.route === 'capstone' || S.route === 'lab') { chips.hidden = true; pf.hidden = false; (S.route === 'capstone' ? renderCapstone : renderLab)(ph, body); renderFooter(); }
  else { renderLessonHead(); renderBeat(); renderFooter(); }
  body.scrollTop = 0;
  placeDock();
  paginate(S.page);
  requestAnimationFrame(() => { computeSafe(); safe('refit', () => STAGE.refit()); });
  clearTimeout(render.lt); render.lt = setTimeout(() => safe('leader', drawLeader), 450);
  clearTimeout(render.st); render.st = setTimeout(() => { computeSafe(); safe('refit', () => STAGE.refit()); }, 300);
  STAGE.aria && safe('aria', () => STAGE.aria());
}
function renderLessonHead() {
  const id = S.route, c = C[id], ph = $('#ph'), chips = $('#chips');
  const compact = S.beat > 0; $('#panel').classList.toggle('compact', compact);
  if (!compact) {
    ph.innerHTML = `<div class="meta">${lvPill(c.l)}<span>Tool ${c.n} of 13</span><button type="button" class="lnk" id="testOut">I know this: test me</button></div><h1 class="q1" tabindex="-1">${esc(c.q)}</h1><p class="eyebrow">Tool · ${esc(c.tool)}</p>`;
    $('#testOut').addEventListener('click', () => { go(id, 6, { testout: true }); });
    chips.hidden = false;
  } else {
    /* one 48 px row: glyph, the question on one line, the beat tabs, a menu */
    ph.innerHTML = `<div class="hrow"><span class="hg" aria-hidden="true">${ico(id)}</span><h1 class="q1s" tabindex="-1" title="${esc(c.q)}">${esc(c.q)}</h1><div class="btabs" role="tablist" aria-label="Beats"></div><button type="button" class="ib hm" id="lmBtn" aria-haspopup="dialog" aria-expanded="false" aria-label="Lesson menu: depth, level and test me" data-tip="Depth, level, test me"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg></button></div>`;
    $('#lmBtn').addEventListener('click', e => { e.stopPropagation(); openLMenu($('#lmBtn')); });
    $('.btabs', ph).addEventListener('click', e => { const t = e.target.closest('button[data-b]'); if (t) go(S.route, +t.dataset.b); });
    chips.hidden = true;
  }
  updateChips();
}
function updateChips() {
  if (!S.route.startsWith('f')) return; const id = S.route, v = S.visited[id] || new Set();
  const tryDone = L[id].tries.some((t, k) => FS.tryit[id + '.' + k]);
  const bt = $('#ph .btabs');
  if (bt) { bt.innerHTML = BEAT_SHORT.map((b, i) => `<button type="button" role="tab" class="bt${v.has(i) ? ' v' : ''}${S.beat === i ? ' cur' : ''}${i === 4 && tryDone ? ' ok' : ''}" aria-selected="${S.beat === i}" data-b="${i}" aria-label="${BEATS[i]}" data-tip="${i + 1} · ${BEATS[i]}"><i></i></button>`).join(''); return; }
  const ol = $('#chips ol');
  ol.innerHTML = BEAT_SHORT.map((b, i) => `<li style="display:contents"><button type="button" role="tab" class="chip${v.has(i) ? ' v' : ''}${S.beat === i ? ' cur' : ''}" aria-selected="${S.beat === i}" data-b="${i}" aria-label="${BEATS[i]}">${esc(b)}${i === 4 && tryDone ? `<span class="tk">${ico('tick')}</span>` : ''}</button></li>`).join('');
  const cur = $('.chip.cur', ol); if (cur) { const r = cur.offsetLeft - ol.clientWidth / 2 + cur.offsetWidth / 2; ol.scrollTo({ left: Math.max(0, r), behavior: S.rm ? 'auto' : 'smooth' }); }
}
/* the lesson menu: depth as three named levels, the tool's level, test me */
const DEPTHS = [['new', 'Essentials', 2], ['student', 'Student', 4], ['research', 'Researcher', 5]];
function openLMenu(anchor) {
  const p = $('#depthPop'); if (p.classList.contains('open')) { closeLMenu(); return; }
  const id = S.route, c = C[id]; const cur = DEPTHS.reduce((a, d) => Math.abs(d[2] - S.depth) < Math.abs(a[2] - S.depth) ? d : a, DEPTHS[0]);
  p.innerHTML = `<p class="lmh">${lvPill(c.l)}<span>Tool ${c.n} of 13 · ${esc(c.tool)}</span></p><h4>Depth</h4><div class="seg" role="group" aria-label="Depth">${DEPTHS.map(([k, lab]) => `<button type="button" data-k="${k}" aria-pressed="${cur[0] === k}">${lab}</button>`).join('')}</div><p class="small dcap">${esc(PROFS[cur[0]][1])} Deeper parts stay folded until you ask.</p><div class="lmrow"><button type="button" class="btn-o" id="lmTest">I know this: test me</button><button type="button" class="lnk" id="lmMap">All 13 tools</button></div>`;
  $$('.seg button', p).forEach(b => b.addEventListener('click', () => { setProfile(b.dataset.k); $$('.seg button', p).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('.dcap', p).textContent = PROFS[b.dataset.k][1] + ' Deeper parts stay folded until you ask.'; }));
  $('#lmTest', p).addEventListener('click', () => { closeLMenu(); go(id, 6, { testout: true }); });
  $('#lmMap', p).addEventListener('click', () => { closeLMenu(); openMap(); });
  const r = anchor.getBoundingClientRect(); p.style.left = clamp(r.right - 320, 8, LAY.W - 328) + 'px'; p.style.top = (r.bottom + 8) + 'px';
  p.classList.add('open'); anchor.setAttribute('aria-expanded', 'true'); setTimeout(() => { const b = $('.seg button[aria-pressed=true]', p); b && b.focus({ preventScroll: true }); }, 30);
}
function closeLMenu() { $('#depthPop').classList.remove('open'); const b = $('#lmBtn'); b && b.setAttribute('aria-expanded', 'false'); }
/* ---------- pages: each beat is a run of one-screen steps (one idea, one interaction) ---------- */
let PG = { pages: [], i: 0 };
const INTER = '.pred,.inst,.mini,.steps,.try,.qz,.code,.wk,.find,.launch,.nb,.dp,.tcard';
function paginate(want) {
  const body = $('#pbody'), wrap = $('.beat', body);
  PG = { pages: [], i: 0 };
  if (!wrap || !S.route.startsWith('f')) { updatePager(); return; }
  const kids = [...wrap.children].filter(k => !k.classList.contains('dockph'));
  kids.forEach(k => k.classList.remove('pgh'));
  const cs = getComputedStyle(body), H = body.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 4, gap = 20;
  /* a docked instrument is the first page's interaction */
  const dk = $('#dock'); let cur = [], h = 0, inter = !!$('.dockph', wrap) && dk.classList.contains('on') && getComputedStyle(dk).display !== 'none' && dk.getBoundingClientRect().width > 0, hs = []; const dockI = inter;
  kids.forEach(k => {
    const kh = k.offsetHeight, isI = k.matches(INTER) || !!k.querySelector(':scope > .inst,:scope > .card');
    const small = kh < 64 && !isI;
    const stub = !inter && h < 130; /* never strand a short lead-in on a page of its own: let that page scroll instead */
    if (cur.length && !small && !(stub && isI) && ((isI && inter) || (!isI && inter && !((kh < 110 || (PG.pages.length === 0 && dockI)) && h + gap + kh <= H)) || h + gap + kh > H)) {
      /* keep a short lead-in paragraph with the interaction it introduces */
      let carry = null; if (isI && !inter && cur.length > 1 && !cur[cur.length - 1].matches(INTER) && hs[hs.length - 1] + gap + kh <= H) { carry = cur.pop(); hs.pop(); }
      PG.pages.push(cur); cur = []; hs = []; h = 0; inter = false;
      if (carry) { cur.push(carry); hs.push(carry.offsetHeight); h = carry.offsetHeight; }
    }
    cur.push(k); hs.push(kh); h += (cur.length > 1 ? gap : 0) + kh; if (isI) inter = true;
  });
  if (cur.length) PG.pages.push(cur);
  /* never leave a stub page: fold a short last page without its own interaction back */
  if (PG.pages.length > 1) { const last = PG.pages[PG.pages.length - 1], prev = PG.pages[PG.pages.length - 2]; const lh = last.reduce((a, k) => a + k.offsetHeight + gap, 0), ph2 = prev.reduce((a, k) => a + k.offsetHeight + gap, 0); if (!last.some(k => k.matches(INTER) || k.querySelector(':scope > .inst,:scope > .card')) && lh < 130 && ph2 + lh <= H + gap) { prev.push(...last); PG.pages.pop(); } }
  /* the docked instrument's marker travels with the first page */
  const ph = $('.dockph', wrap); if (ph && PG.pages[0]) PG.pages[0].push(ph);
  let i = want === -1 ? PG.pages.length - 1 : clamp(want || 0, 0, Math.max(0, PG.pages.length - 1));
  showPage(i, 0, true);
}
function showPage(i, dir, quiet) {
  PG.i = clamp(i, 0, Math.max(0, PG.pages.length - 1)); S.page = PG.i;
  PG.pages.forEach((pg, j) => pg.forEach(k => k.classList.toggle('pgh', j !== PG.i)));
  const body = $('#pbody'); body.scrollTop = 0;
  if (!quiet) { const w = $('.beat', body); if (w && !S.rm) { w.classList.remove('pin', 'pinl'); void w.offsetWidth; w.classList.add(dir < 0 ? 'pinl' : 'pin'); } body.focus({ preventScroll: true }); }
  if (S.route.startsWith('f') && S.beat === 6) renderFooter(); else updatePager();
  const vis = PG.pages[PG.i] || [];
  safe('stage page', () => STAGE.page && STAGE.page(S.route, S.beat, PG.i, vis));
  if (!quiet) say(`${BEATS[S.beat]}, step ${PG.i + 1} of ${PG.pages.length}`);
}
function updatePager() {
  const pg = $('#pf .pgr'); if (!pg) return; const n = PG.pages.length;
  pg.innerHTML = S.route.startsWith('f') ? `<span class="pbn">${esc(BEATS[S.beat])}</span>${n > 1 ? `<span class="pdots" aria-label="Step ${PG.i + 1} of ${n}">${PG.pages.map((x, j) => `<i class="${j < PG.i ? 'on' : ''}${j === PG.i ? ' cur' : ''}"></i>`).join('')}</span>` : ''}` : '';
  const nb = $('#pf .btn-p.nx'); if (nb && S.route.startsWith('f')) { const more = PG.i < n - 1; nb.innerHTML = (more ? 'Next' : S.beat < 6 ? `Next: ${esc(BEATS[S.beat + 1])}` : nb.dataset.end || 'Next') + ico('chev'); }
  const pv = $('#pf .pv'); if (pv) { const first = S.route === 'f1' && S.beat === 0 && PG.i === 0; pv.setAttribute('aria-disabled', String(first || !S.route.startsWith('f'))); }
}
/* repaginate after something on the page grew or unfolded, keeping the learner where they are */
function repage(node) {
  const anchor = node || (PG.pages[PG.i] || [])[0]; paginate(0);
  const j = PG.pages.findIndex(pg => pg.includes(anchor)); showPage(j < 0 ? 0 : j, 0, true);
}
/* ---------- focus view: big instruments open wide, with the stage dimmed behind ---------- */
const BIG = { f6b: ['Campbell diagram', 'Every blade frequency against every speed, and where they cross.'], drawing: ['The drawing', 'An A3 engineering drawing of the blade and its disc sector, with twelve dimensions to tap.'], notebook: ['The notebook', 'Five Python cells you can scrub, run and copy into Jupyter.'] };
function launcher(key, build, ctx) {
  const [title, desc] = BIG[key]; const w = el('div', 'card launch');
  w.innerHTML = `<p class="ey">${ico(key === 'notebook' ? 'f9' : key === 'drawing' ? 'f10' : 'f6')}<span>${esc(title)}</span></p><p class="ld">${esc(desc)}</p>`;
  const b = btn(w, 'Open ' + title.replace(/^The /, 'the '), 'chev', () => openFocusV(title, build, ctx), 'btn-p'); b.classList.add('lgo');
  w._open = () => b.click(); return w;
}
function openFocusV(title, build, ctx) {
  const fv = $('#fv'); $('#fvT').textContent = title; const host = $('#fvb'); host.innerHTML = '';
  safe('focus ' + title, () => build(host, ctx)); paintIcons(host); bindPops(host);
  S.focusV = true; fv.classList.add('open'); app().classList.add('fv-open');
  PLOTS.forEach(p => p.wrap.isConnected && p.render());
  setTimeout(() => { $('#fvX').focus({ preventScroll: true }); }, 40);
}
function closeFocusV(silent) {
  const fv = $('#fv'); if (!fv || !fv.classList.contains('open')) return;
  fv.classList.remove('open'); app().classList.remove('fv-open'); S.focusV = false; $('#fvb').innerHTML = '';
  if (!silent) { const b = $('#pbody .launch .lgo'); b && b.focus({ preventScroll: true }); }
}
function beatBlocks(id, beat) {
  const Lx = L[id];
  switch (beat) {
    case 0: return Lx.hook; case 1: return Lx.intu; case 2: return Lx.eng; case 3: return Lx.maths; case 5: return Lx.deeper; default: return [];
  }
}
function renderBeat() {
  const id = S.route, beat = S.beat, body = $('#pbody'), ctx = { id, beat };
  const wrap = el('div', 'beat'); wrap.dataset.beat = beat;
  if (S.mode === '2d' && !FS.noteShown) { wrap.appendChild(el('p', 'small', "You're seeing flat diagrams because this device can't run the 3D engine.")); FS.noteShown = 1; }
  if (beat === 0) wrap.appendChild(anbBlock(id));
  if (beat === 2) wrap.appendChild(findBlock(id, ctx));
  if (beat === 3) wrap.appendChild(breathBlock(id));
  let blocks = beatBlocks(id, beat).slice();
  if (id === 'f1' && beat === 0 && FS.home && FS.home.done) blocks = blocks.map(b => b[0] === 'homeguess' ? fa(1, [[NUM.vtip, 'm/s', 'your fan tip at take-off']]) : b);
  const folded = []; let openPred = 0; const extraPred = [];
  blocks.forEach(b => {
    if (blockLv(b) > S.depth) { folded.push(b); return; }
    if (b[0] === 'predict') { openPred++; if (openPred > 2) { extraPred.push(b); return; } }
    const big = b[0] === 'inst' && BIG[b[2]] ? b[2] : BIG[b[0]] ? b[0] : null;
    if (big) { wrap.appendChild(launcher(big, (h, c2) => { const n = renderBlock(b, c2); n.classList.remove('card'); h.appendChild(n); if (big === 'drawing') { const sb = $$('button', n).find(x => /Show the drawing/.test(x.textContent)); sb && sb.click(); } }, ctx)); return; }
    wrap.appendChild(renderBlock(b, ctx));
  });
  if (beat === 4) {
    L[id].tries.forEach((t, k) => { if ((t.lv || 1) > S.depth) folded.push(['tryk', t.lv, k]); else wrap.appendChild(tryCard(t, k, ctx)); });
    if (id === 'f8') { const cb = ['code', 3, 'f8']; if (blockLv(cb) > S.depth) folded.push(cb); else wrap.appendChild(renderBlock(cb, ctx)); }
  }
  if (beat === 6) { wrap.appendChild(quizBlock(ctx)); }
  if (extraPred.length) { const f = el('button', 'fold onemore', `${ico('chevD')}<span>One more surprise</span>`); f.type = 'button'; f.addEventListener('click', () => { const n = renderBlock(extraPred[0], ctx); f.replaceWith(n); repage(n); }); wrap.appendChild(f); }
  if (folded.length) {
    const lv = [...new Set(folded.map(blockLv))].sort().map(l => LV[l]); const names = lv.length > 1 ? lv.slice(0, -1).join(', ') + ' and ' + lv[lv.length - 1] : lv[0];
    const f = el('button', 'fold', `${ico('chevD')}<span>Show ${names} (${folded.length} more)</span>`); f.type = 'button';
    f.addEventListener('click', () => { const frag = D_.createDocumentFragment(); folded.forEach(b => frag.appendChild(b[0] === 'tryk' ? tryCard(L[id].tries[b[2]], b[2], ctx) : renderBlock(b, Object.assign({}, ctx, { unfold: true })))); const first = frag.firstChild; f.replaceWith(frag); paintIcons(wrap); bindPops(wrap); repage(first); });
    wrap.appendChild(f);
  }
  if (beat === 2) wrap.appendChild(sourcesBlock(id));
  if (beat === 5) { const uc = W_.JetUnitCard.card(id, 'F'); if (uc) wrap.appendChild(uc); }   /* the concept's unit, under the step text: kit/course/unit-card.js */
  if (beat === 5) { const tc = el('div', ''); tc.appendChild(el('p', 'eyebrow', 'Your tool card')); tc.lastChild.style.margin = '0 0 10px'; tc.appendChild(toolCardEl(id)); wrap.appendChild(tc); }
  if (beat === 6) wrap.appendChild(unlocksBlock(id));
  body.appendChild(wrap); bindPops(wrap);
}
function renderFooter() {
  const pf = $('#pf'); pf.hidden = false; pf.innerHTML = '';
  const id = S.route;
  const pv = el('button', 'ib pv', ico('chevL')); pv.type = 'button'; pv.setAttribute('aria-label', 'Back'); pv.dataset.tip = 'Back';
  pv.addEventListener('click', () => { if (pv.getAttribute('aria-disabled') === 'true') { if (!id.startsWith('f')) go('home'); return; } prev(); });
  pf.appendChild(pv);
  pf.appendChild(el('div', 'pgr'));
  const more = el('button', 'btn-o more', 'More'); more.type = 'button'; more.addEventListener('click', () => { S.snap = 'full'; sizePanel(); }); pf.appendChild(more);
  if (!id.startsWith('f')) { const b = el('button', 'btn-p', 'Back to the engine' + ico('chev')); b.type = 'button'; b.addEventListener('click', () => go('home')); pf.appendChild(b); updatePager(); return; }
  const last = PG.i >= PG.pages.length - 1;
  if (S.beat < 6 || !last) { const b = el('button', 'btn-p nx', ''); b.type = 'button'; b.addEventListener('click', () => next()); pf.appendChild(b); updatePager(); return; }
  if (!learned.has(id)) {
    /* secondary until every question has had an answer */
    const qs = L[id].quiz.map((q, k) => k).filter(k => (L[id].quiz[k].lv || 1) <= S.depth); const st = FS.quiz[id] || [];
    const tried = qs.every(k => st[k] != null);
    const b = el('button', tried ? 'btn-p' : 'btn-o', (tried ? '' : '') + 'Mark as learned'); b.type = 'button'; if (!tried) b.dataset.tip = 'Answer the questions first, or mark it anyway';
    b.addEventListener('click', () => { setLearned(id, true); renderFooter(); }); b.style.marginLeft = 'auto'; pf.appendChild(b); updatePager(); return;
  }
  const w = el('div', 'lrn'); const lb = el('span', 'btn-o done', ico('tick') + 'Learned'); lb.style.pointerEvents = 'none'; w.appendChild(lb);
  const un = el('button', 'lnk', 'Undo'); un.type = 'button'; un.addEventListener('click', () => { setLearned(id, false, true); renderFooter(); }); w.appendChild(un);
  const nx = ORDER[ORDER.indexOf(id) + 1];
  const b = el('button', 'btn-p', (nx ? `Next tool` : 'Design review') + ico('chev')); b.type = 'button'; b.dataset.tip = nx ? C[nx].q : 'The fan-blade design review'; b.addEventListener('click', () => go(nx || 'capstone', 0));
  w.appendChild(b); pf.appendChild(w);
  if (LAY.cls === 'phone') { lb.style.display = 'none'; }
  updatePager();
}
/* charts shrink to fit the 280 px dock (§4.6), and grow back when the learner asks for all controls or the instrument returns to the page */
function dockPlots(on) { const dock = $('#dock'); PLOTS.forEach(p => { if (!dock.contains(p.wrap)) return; if (on) { if (p._h0 == null) p._h0 = p.o.h; p.setH(dock.classList.contains('more') ? p._h0 : Math.min(p._h0, LAY.cls === 'wide' ? p.o.dockH || 164 : 150)); } else if (p._h0 != null) { p.setH(p._h0); p._h0 = null; } }); }
/* the instrument dock (§4.7): on wide and wide-ish pane, float beats move their first instrument onto the stage */
function placeDock() {
  const dock = $('#dock'), body = $('#pbody');
  const canDock = !isDeskBeat() && S.route.startsWith('f') && (LAY.cls === 'wide' || (LAY.cls === 'pane' && LAY.W >= 760));
  const inDock = $('.inst', dock);
  if (inDock && !canDock) { dockPlots(false); const ph = $('.dockph', body); if (ph) ph.replaceWith(inDock); else body.firstChild && body.firstChild.appendChild(inDock); inDock.classList.add('card'); dock.classList.remove('on', 'more'); const mb = $('.dmore', dock); if (mb) mb.remove(); }
  $('#panel').classList.toggle('split', false);
  if (!canDock) { dock.classList.remove('on'); return; }
  const first = $('.inst[data-inst]', body);
  if (first && !inDock) {
    const ph = el('p', 'dockph'); ph.setAttribute('aria-hidden', 'true');
    first.replaceWith(ph); S.leaderFor = S.route + '.' + S.beat; first.classList.remove('card'); dock.appendChild(first); dock.classList.add('on'); dockPlots(true);
    if ($$('.nc:not(.chartw):not(.ctabs):not(.ih)', first).length) { const mb = el('button', 'lnk dmore', 'All controls'); mb.type = 'button'; mb.setAttribute('aria-expanded', 'false'); mb.addEventListener('click', () => { const on = dock.classList.toggle('more'); mb.setAttribute('aria-expanded', String(on)); mb.textContent = on ? 'Fewer controls' : 'All controls'; dockPlots(true); requestAnimationFrame(() => { computeSafe(); safe('refit', () => STAGE.refit()); }); }); dock.appendChild(mb); }
    if (LAY.cls === 'pane') $('#panel').classList.add('split');
    PLOTS.forEach(p => p.render());
  } else if (!first && !inDock) dock.classList.remove('on');
}

/* ---------- phone focus mode (§4.6) ---------- */
function phoneFocus(input) {
  if (LAY.cls !== 'phone' || S.focus) return;
  const host = input.closest('.inst'); if (!host || !host.dataset.stage) return;
  S.focus = true; S.focusScroll = $('#pbody').scrollTop;
  host.classList.add('fhost'); $('#panel').classList.add('focusm');
  for (let n = host; n && n.id !== 'pbody'; n = n.parentElement) Array.from(n.parentElement ? n.parentElement.children : []).forEach(sib => { if (sib !== n) sib.classList.add('fhide'); });
  let bar = $('.donebar', host); if (!bar) { bar = el('div', 'donebar'); btn(bar, 'Done', null, endFocus, 'lnk'); host.insertBefore(bar, host.firstChild); }
  sizePanel(); setTimeout(() => { computeSafe(); STAGE.refit(); }, 280);
}
function endFocus() { if (!S.focus) return; S.focus = false; $('#panel').classList.remove('focusm'); $$('.fhost').forEach(h => h.classList.remove('fhost')); $$('.fhide').forEach(h => h.classList.remove('fhide')); sizePanel(); requestAnimationFrame(() => { $('#pbody').scrollTop = S.focusScroll || 0; computeSafe(); STAGE.refit(); }); }

/* ---------- home (§3.5) ---------- */
function renderHome(body) {
  const w = el('div', 'beat home');
  const returning = ORDER.some(id => learned.has(id));
  w.appendChild(el('p', 'eyebrow', 'Module 1 · Foundations'));
  if (!returning) {
    w.appendChild(el('h1', '', 'The engine has thirteen questions.'));
    w.appendChild(el('p', 'lede', 'Every bit of maths here is a tool you pick up because the engine needs it. Here is question one.'));
    const g = el('div', ''); homeGuess(g, { id: 'home' }); w.appendChild(g);
  } else {
    w.appendChild(el('h1', '', 'Welcome back.'));
    w.appendChild(warmUp());
    w.appendChild(nextCard(true));
    const l = el('button', 'lnk', 'See all 13 tools'); l.type = 'button'; l.addEventListener('click', () => openMap()); w.appendChild(l);
  }
  body.appendChild(w); bindPops(w);
  STAGE.hotspots(returning || (FS.home && FS.home.done));
}
/* landmarks on the guess track: what the learner already knows the speed of */
const MARKS = [['run', 10, 'a sprinter'], ['car', 35, 'a car on the motorway'], ['f1car', 100, 'a racing car'], ['plane', 250, 'an airliner at take-off'], ['sound', 340, 'sound']];
Object.assign(ICONS, {
  run: '<circle cx="14.5" cy="4.5" r="2"/><path d="M8 21l3.2-5.5 3.3 2.7V22M6.5 11.5l3.8-3 3.6 1.6 2.2 3.4 3 .6M11.2 15.5l1.2-6"/>',
  car: '<path d="M2.5 15.5h19v-3.2l-3.4-1.1-2.4-3.7H8.3L5.6 11 2.5 12z"/><circle cx="7.2" cy="16.2" r="1.9"/><circle cx="16.8" cy="16.2" r="1.9"/>',
  f1car: '<path d="M2 15.5h20M3.5 15.5l1.2-2.6h8.6l3 2.6M13 12.9l1.6-3h4.4M19 9.9v5.6"/><circle cx="6" cy="16.4" r="2.1"/><circle cx="18" cy="16.4" r="2.1"/>',
  plane: '<path d="M21.5 12c0-.9-.7-1.4-1.6-1.4h-5.3L10 3.5H8l2.6 7.1H5.4L3.6 8H2l1 4-1 4h1.6l1.8-2.6h5.2L8 20.5h2l4.6-7.1h5.3c.9 0 1.6-.5 1.6-1.4z"/>',
  sound: '<path d="M3 12h1.5M6.5 8.5v7M10 5v14M13.5 8v8M17 10v4M20.5 11.3v1.4"/>'
});
const markFor = v => { if (v < MARKS[0][1]) return 'slower than ' + MARKS[0][2]; let m = null; MARKS.forEach(x => { if (v >= x[1]) m = x; }); return (v - m[1] < 4 ? 'as fast as ' : 'faster than ') + m[2]; };
const gpos = v => Math.sqrt(clamp(v, 0, 600) / 600) * 100; /* square-root track: everyday speeds get room */
function trackHTML(guess, truth) {
  /* one row of landmark chips on the track, each with its value under it */
  return `<div class="gtrack" aria-hidden="true">${MARKS.map(([ic, v, n]) => `<span class="gm" style="left:${gpos(v)}%" data-v="${v}"><i>${ico(ic)}</i><b>${v}</b></span>`).join('')}${truth != null ? `<span class="gtrue" style="left:${gpos(truth)}%"><em>${NUM.vtip}</em></span>` : ''}${guess != null ? `<span class="gghost${guess > truth ? ' r' : ''}" style="left:${gpos(guess)}%"><em>you: ${guess}</em></span>` : ''}</div>`;
}
function homeGuess(host, ctx, inLesson) {
  const done = FS.home && FS.home.done;
  const card = el('div', 'card pred hg1');
  card.innerHTML = `<p class="pq">At take-off my fan turns about ${NUM.N1} times a minute. How fast is the tip of one blade moving?</p>`;
  const stageA = el('div', 'gstage'); card.appendChild(stageA);
  let guess = FS.home && FS.home.g != null ? FS.home.g : 150;
  const sc = el('div', 'gscale'); stageA.appendChild(sc);
  sc.innerHTML = `<div class="gv"><span class="gl"><span class="small">Your guess</span><span class="gname" aria-hidden="true"></span></span><span class="gnum"><b id="gval">${guess}</b><small> m/s</small></span></div>`;
  const tw = el('div', 'gwrap'); sc.appendChild(tw);
  const inp = el('input'); inp.type = 'range'; inp.min = 0; inp.max = 1000; inp.step = 1; inp.value = Math.round(gpos(guess) * 10); inp.setAttribute('aria-label', 'Your guess, metres per second'); tw.appendChild(inp);
  tw.insertAdjacentHTML('beforeend', trackHTML());
  const paint = () => { $('#gval', sc).textContent = guess; $('.gname', sc).textContent = markFor(guess); inp.style.setProperty('--p', gpos(guess) + '%'); inp.setAttribute('aria-valuetext', `${guess} metres per second, ${markFor(guess)}`); $$('.gm', tw).forEach(m => m.classList.toggle('past', guess >= +m.dataset.v)); };
  inp.addEventListener('input', () => { guess = Math.round(Math.pow(+inp.value / 1000, 2) * 600 / 5) * 5; paint(); }); paint();
  const row = el('div', 'prow'); stageA.appendChild(row);
  const lock = btn(row, 'Lock in my guess', null, () => reveal(true), inLesson ? 'btn-o' : 'btn-p');
  const skip = btn(row, 'Just show me', null, () => reveal(false), 'lnk');
  const rv = el('div', 'reveal gr'); rv.hidden = true; card.appendChild(rv);
  host.appendChild(card);
  const after = el('div', 'hafter'); host.appendChild(after);
  function reveal(locked, quiet) {
    let extra = '';
    if (locked) { if (Math.abs(guess - Math.round(VTIP)) <= 60) extra = 'Good instinct.'; else if (guess < 250) extra = 'Most people guess far too low. That gap is why we need the tool.'; else if (guess > 480) extra = 'A little high, but you sensed it was fast.'; }
    rv.innerHTML = `<div class="hero"><b><span id="tipCount">${quiet ? Math.round(VTIP) : 0}</span><small>m/s</small></b></div><div class="gwrap rv">${trackHTML(locked ? guess : null, Math.round(VTIP))}</div><p class="r1">${NUM.vtip} metres every second.</p><p>Faster than sound, about Mach ${fmt(MTIP, 1)}, while the aircraft is still standing on the runway.${extra ? ' ' + extra : ''}</p>${eqEl(`v = ω × r = 272 rad/s × ${fmt(ENG.rTip, 2)} m = ${NUM.vtip} m/s`, true)}<p class="eqhint">Tap any symbol.</p><p>You just did the first calculation of the course: spin rate times radius.</p>`;
    /* the reveal takes the slider's place in the same card */
    const swap = () => { stageA.hidden = true; rv.hidden = false; rv.classList.add('in'); };
    if (quiet || S.rm) swap(); else { stageA.classList.add('out'); setTimeout(swap, 250); }
    if (!quiet) { setTimeout(() => countUp($('#tipCount', rv), Math.round(VTIP), 900), S.rm ? 0 : 260); say(NUM.vtip + ' metres per second. Faster than sound.'); safe('stage', () => STAGE.act('homeReveal')); }
    FS.home = { done: 1, g: locked ? guess : null }; saveFS();
    after.innerHTML = '';
    if (!inLesson) {
      const b = el('button', 'btn-p', 'Pick up tool 1: units and angles' + ico('chev')); b.type = 'button'; b.addEventListener('click', () => go('f1', 1)); after.appendChild(b);
      const l = el('button', 'lnk', 'See all 13 tools'); l.type = 'button'; l.addEventListener('click', () => openMap()); after.appendChild(l);
      const hl = el('p', 'phline', 'Here are my other twelve questions. Tap a ring on the engine.'); hl.id = 'hsline'; after.appendChild(hl);
      setTimeout(() => STAGE.hotspots(true), quiet ? 0 : S.rm ? 1500 : 4400);
      app().classList.add('revealed');
    }
    bindPops(rv);
  }
  if (done) reveal(FS.home.g != null, true);
  card._reveal = reveal; host._guess = v => { guess = v; inp.value = Math.round(gpos(v) * 10); paint(); };
}
function countUp(node, to, ms) { if (!node) return; if (S.rm) { node.textContent = to; return; } const t0 = now(); const f = () => { const k = clamp((now() - t0) / ms, 0, 1); node.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
function warmUp() {
  const today = new Date().toISOString().slice(0, 10);
  const pool = ORDER.filter(id => learned.has(id));
  const w = el('div', '');
  if (FS.warm === today && !FS.warmQ) return w;
  let pick = FS.warmQ && FS.warm === today ? FS.warmQ : null;
  if (!pick) { const r = rng(+today.replace(/-/g, '')); const id = pool[Math.floor(r() * pool.length)]; pick = [id, Math.floor(r() * L[id].quiz.length)]; FS.warm = today; FS.warmQ = pick; saveFS(); }
  const [id, k] = pick; const q = L[id].quiz[k]; if (!q) return w;
  const card = el('div', 'card qz'); card.innerHTML = `<p class="eyebrow" style="margin:0 0 6px">Warm-up · ${esc(C[id].short)}</p><p class="qq" style="font-size:17px;line-height:24px">${tx(q.q)}</p>`;
  const opts = el('div', 'opts'); quizOrder(id, k).forEach(i => { const b = el('button', 'opt', `<span class="rb"></span><span>${tx(q.o[i][0])}</span>`); b.type = 'button'; b.addEventListener('click', () => { if (card.dataset.done) return; card.dataset.done = 1; const right = i === q.a; b.classList.add(right ? 'right' : 'wrongpick'); card.appendChild(el('div', 'fb' + (right ? '' : ' no'), (right ? `<span class="tickc">${ico('tick')}</span>` : '<span class="nq"></span>') + `<p>${tx(q.o[i][1])}</p>`)); FS.warmQ = null; saveFS(); }); opts.appendChild(b); });
  card.appendChild(opts); w.appendChild(card); return w;
}
function nextCard(onStage) {
  const nx = nextUp();
  const b = el('button', 'big');
  b.type = 'button';
  if (nx === 'capstone') {
    if (FS.cap && FS.cap.done) { const a = el('div', 'big'); a.innerHTML = `<span class="lvp">Module complete</span><h2>Module complete. Next module: ${esc(NEXT_MODULE || 'Meet the engine')}</h2><p class="mt">Thirteen tools picked up and the fan blade signed off.</p><a class="btn-p" href="../../knowledge-tree/index.html">Back to the knowledge tree${ico('chev')}</a>`; return a; }
    b.innerHTML = `<span class="lvp">Apply it</span><h2>Thirteen tools picked up. Now use them.</h2><p class="an">Marketing wants a bigger version of me. You are the reviewer.</p><p class="mt">The fan-blade design review · nine checks · about 40 min</p><span class="btn-p">Start the design review${ico('chev')}</span>`;
    b.addEventListener('click', () => go('capstone'));
    return b;
  }
  const c = C[nx];
  b.innerHTML = `${lvPill(c.l)}<h2>${esc(c.q)}</h2><p class="an">${esc(c.an)}</p><p class="mt">Tool ${c.n} of 13 · ${esc(c.tool)} · about ${MINUTES[c.l]} min</p><span class="btn-p">Continue${ico('chev')}</span>`;
  b.addEventListener('click', () => go(nx));
  return b;
}

/* ---------- map sheet (§3.6) ---------- */
function openMap() { closeOverlays(true); S.overlay = 'map'; renderMap(); const s = $('#sheet'); s.classList.add('open'); app().classList.add('sheet-open'); setTimeout(() => { const c = $('#shClose'); c && c.focus({ preventScroll: true }); }, 60); }
function renderMap() {
  const n = ORDER.filter(id => learned.has(id)).length;
  const b = $('#shb'); b.innerHTML = '';
  const col = el('div', 'col'); b.appendChild(col);
  col.innerHTML = `<h1 class="h1x">Your toolbox</h1><p class="sub">${n ? `${n} of 13 tools picked up.` : 'Thirteen tools, from a ruler to a research method. Start at the top, or jump in anywhere.'}</p>${storageOK ? '' : `<p class="note">Your browser isn't saving progress here, so ticks will reset when you leave.</p>`}`;
  const seg = el('div', 'seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Who are you?');
  Object.entries(PROFS).forEach(([k, [lab]]) => { const x = el('button', '', esc(lab)); x.type = 'button'; x.setAttribute('aria-pressed', String(S.profile === k)); x.addEventListener('click', () => { setProfile(k); renderMap(); }); seg.appendChild(x); });
  col.appendChild(seg); col.appendChild(el('p', 'segcap', esc(PROFS[S.profile][1])));
  col.appendChild(el('p', 'slabel', 'Next up')); const nc = nextCard(false); col.appendChild(nc); nc.addEventListener('click', () => closeOverlays());
  col.appendChild(el('p', 'slabel', 'The trail'));
  const trail = el('div', 'trail'); col.appendChild(trail);
  const ceil = ceiling(); let folded = [];
  for (let l = 1; l <= 4; l++) {
    const ids = ORDER.filter(id => C[id].l === l); if (!ids.length) continue;
    if (l > ceil) { folded.push(...ids); continue; }
    trail.appendChild(el('div', 'lvh', `<span>${LVL[l]}</span><span class="dots">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= l ? 'f' : ''}"></i>`).join('')}</span>`));
    ids.forEach(id => trail.appendChild(crow(id)));
  }
  if (folded.length) { const lvs = [...new Set(folded.map(id => LVL[C[id].l]))].join(' and '); const f = el('button', 'fold', `${ico('chevD')}<span>Show ${lvs} (${folded.length} more)</span>`); f.type = 'button'; f.style.marginTop = '12px'; f.addEventListener('click', () => { [3, 4].forEach(l => { const ids = folded.filter(id => C[id].l === l); if (!ids.length) return; trail.appendChild(el('div', 'lvh', `<span>${LVL[l]}</span><span class="dots">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= l ? 'f' : ''}"></i>`).join('')}</span>`)); ids.forEach(id => trail.appendChild(crow(id))); }); f.remove(); }); col.appendChild(f); }
  col.appendChild(el('p', 'slabel', 'Use it and go further'));
  const mr = (icon, t, s, fn, lock) => { const r = el('button', 'mrow', `<span class="gbox">${ico(icon)}</span><span class="tx"><span class="tg2">${esc(t)}</span><span class="fn">${esc(s)}</span></span>${lock ? '<span class="lkd" data-tip="Best after tool 10"></span>' : ''}${ico('chev', 'chev')}`); r.type = 'button'; r.addEventListener('click', fn); col.appendChild(r); return r; };
  mr('review', 'Apply it: the fan-blade design review', learned.has('f8') ? 'Nine checks on a bigger fan, one sign-off sheet' : 'Best after tool 10', () => go('capstone'), !learned.has('f8'));
  mr('flask', 'The lab: notebooks and kitchen-table experiments', 'Eleven notebooks, six experiments, your toolbox on one page', () => go('lab'));
  const dp = mr('plate', "Data plate: the engine's numbers", 'One engine, one set of numbers, used by every lesson', () => { const t = $('#plateT'); if (t) { t.remove(); return; } const tb = el('div', '', plateTable()); tb.id = 'plateT'; dp.after(tb); });
  const hk = mr('bulb', 'Everyday ideas in this module', 'The hook and the surprise of every tool', () => { const t = $('#hooksT'); if (t) { t.remove(); return; } const tb = el('div', '', `<table class="dtab" id="hooksT"><tbody>${HOOKS.map(([id, h, s]) => `<tr><td><b>${esc(C[id].short)}</b><br>${esc(h)}</td><td style="font:400 14px/20px var(--f-ui);text-align:left">${esc(s)}</td></tr>`).join('')}</tbody></table>`); tb.id = 'hooksT'; hk.after(tb); });
  col.appendChild(el('div', 'foot', `<a class="lnk" href="../../knowledge-tree/index.html">Back to the knowledge tree</a><a class="lnk" href="../../knowledge-tree/index.html">Next module: ${esc(NEXT_MODULE || 'Meet the engine')}</a>`));
  paintIcons(b); bindPops(b);
}
function crow(id) {
  const c = C[id], ok = learned.has(id), lockd = !c.pre.every(p => learned.has(p));
  const r = el('div', 'crow');
  r.innerHTML = `<button type="button" class="st${ok ? ' ok' : ''}${lockd && !ok ? ' lk' : ''}" aria-pressed="${ok}" aria-label="${ok ? 'Picked up' : 'Not yet'}: ${esc(c.short)}" data-tip="${ok ? 'Untick' : 'Tick as learned'}"><i>${ok ? ico('tick') : ico(id)}</i></button><button type="button" class="go"><span class="tx"><span class="n">${esc(c.q)}</span><span class="a"><em>${esc(c.tool)}</em> · ${esc(c.an)}</span></span>${lockd && !ok ? `<span class="lkd" data-tip="Builds on: ${esc(c.pre.map(p => C[p].short).join(', '))}"></span>` : ''}${ico('chev', 'chev')}</button>`;
  $('.st', r).addEventListener('click', () => { setLearned(id, !learned.has(id), true); renderMap(); });
  $('.go', r).addEventListener('click', () => go(id));
  return r;
}
function plateTable() {
  const rows = [['Fan diameter', NUM.D + ' m'], ['Fan blades', NUM.nFan], ['Hub radius', NUM.rHub3 + ' m'], ['LP spool speed at take-off (N1)', NUM.N1 + ' rpm'], ['HP spool speed (N2)', NUM.N2 + ' rpm'], ['Take-off thrust', NUM.Fkn + ' kN'], ['Take-off airflow', NUM.mdot + ' kg/s'], ['Take-off fuel flow', NUM.mf + ' kg/s'], ['Fan pressure ratio at take-off', NUM.fpr], [`Cruise thrust (${fmt(ENG.hCr / .3048)} ft, Mach ${NUM.MCr})`, NUM.Fcr + ' kN'], ['Cruise airflow', NUM.mdotCr1 + ' kg/s'], ['Cruise fuel flow', NUM.mfCr + ' kg/s'], ['Engine mass (dry)', NUM.mEng + ' kg'], ['Fan blade mass, CG radius', `${NUM.mBlade} kg, ${NUM.rCg} m`], ['Fan-face air speed', '170 m/s'], ['LP spool inertia', `about ${NUM.J1} kg·m²`], ['HP disc rim radius', '0.30 m']];
  return `<table class="dtab"><tbody>${rows.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`;
}
function setProfile(p) { if (!PROFS[p]) return; S.profile = p; store.set('jet-tree-prof', p); S.depth = PROFS[p][2]; FS.depth = null; saveFS(); if (S.route.startsWith('f')) { renderBeatOnly(); } }
function setDepth(n) { S.depth = clamp(n, 1, 5); FS.depth = S.depth; saveFS(); renderBeatOnly(); }
function renderBeatOnly() { if (!S.route.startsWith('f')) return; const pg = PG.i; $('#pbody').innerHTML = ''; $('#dock').innerHTML = ''; $('#dock').classList.remove('on', 'more'); renderBeat(); renderFooter(); placeDock(); paginate(pg); paintIcons($('#panel')); requestAnimationFrame(() => { computeSafe(); safe('refit', () => STAGE.refit()); }); }

/* ---------- overlays ---------- */
function closeOverlays(silent) {
  const had = S.overlay;
  $('#sheet').classList.remove('open'); app().classList.remove('sheet-open'); $('#srch').classList.remove('open'); $('#view').classList.remove('open'); closeLMenu();
  $('#viewBtn').setAttribute('aria-expanded', 'false'); S.overlay = null; hidePops();
  if (had && !silent) { const f = had === 'map' ? $('#toolsBtn') : had === 'search' ? $('#searchBtn') : had === 'view' ? $('#viewBtn') : null; f && f.focus({ preventScroll: true }); }
}
function openView() {
  closeOverlays(true); S.overlay = 'view'; const v = $('#view'); $('#viewBtn').setAttribute('aria-expanded', 'true');
  const th = FS.theme || 'auto', mo = !S.rm, q = FS.tier || 'auto';
  v.innerHTML = `<h4>Theme</h4><div class="seg" data-g="theme">${[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${th === k}">${l}</button>`).join('')}</div>
  <h4>Motion</h4><div class="seg" data-g="motion">${[['on', 'On'], ['off', 'Off']].map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${(k === 'on') === mo}">${l}</button>`).join('')}</div>
  <h4>3D quality</h4><div class="seg" data-g="tier">${[['auto', 'Auto'], ['low', 'Low'], ['2d', '2D']].map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${q === k}">${l}</button>`).join('')}</div>
  ${LAY.cls === 'phone' ? '<h4>View</h4><button type="button" class="btn-o" id="vReset">Reset the view</button>' : ''}
  <h4>Keys</h4><div class="keys"><kbd>← →</kbd><span>previous and next beat</span><kbd>1–7</kbd><span>jump to a beat</span><kbd>[ ]</kbd><span>previous and next tool</span><kbd>/</kbd><span>search</span><kbd>m</kbd><span>all 13 tools</span><kbd>r</kbd><span>reset the view</span><kbd>e</kbd><span>explode the engine</span><kbd>Esc</kbd><span>close</span></div>`;
  $$('.seg button', v).forEach(b => b.addEventListener('click', () => { const g = b.parentNode.dataset.g, val = b.dataset.v; $$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (g === 'theme') setTheme(val); if (g === 'motion') setMotion(val === 'on'); if (g === 'tier') { FS.tier = val === 'auto' ? null : val; saveFS(); STAGE.setTier(val); } }));
  const rs = $('#vReset', v); rs && rs.addEventListener('click', () => STAGE.resetView());
  v.classList.add('open'); setTimeout(() => { const f = $('button', v); f && f.focus({ preventScroll: true }); }, 30);
}
function setTheme(t) { FS.theme = t; saveFS(); const h = D_.documentElement; h.classList.remove('theme-light', 'theme-dark'); if (t === 'light') h.classList.add('theme-light'); if (t === 'dark') h.classList.add('theme-dark'); PLOTS.forEach(p => p.render()); }
function setMotion(on) { S.rm = !on; FS.motion = on; saveFS(); app().classList.toggle('rm', S.rm); }
function openDepth(anchor) {
  const p = $('#depthPop'); if (p.classList.contains('open')) { p.classList.remove('open'); return; }
  p.innerHTML = `<h4 style="font:600 16px/20px var(--f-ui);margin:0 0 6px">How deep?</h4><input type="range" min="1" max="5" step="1" value="${S.depth}" aria-label="How deep" aria-valuetext="${LV[S.depth]}"><div class="dl"><span>Beginner</span><span>PhD</span></div><p class="small" style="margin-top:8px;color:var(--s-ink-2)">Deeper parts stay folded until you ask. Now: <b class="dv">${LV[S.depth]}</b>.</p>`;
  const r = anchor.getBoundingClientRect(); p.style.left = clamp(r.left, 8, LAY.W - 308) + 'px'; p.style.top = Math.max(8, r.top - 150) + 'px';
  const inp = $('input', p); inp.style.setProperty('--p', ((S.depth - 1) / 4 * 100) + '%');
  inp.addEventListener('input', () => { $('.dv', p).textContent = LV[+inp.value]; inp.style.setProperty('--p', ((+inp.value - 1) / 4 * 100) + '%'); setDepth(+inp.value); });
  p.classList.add('open'); inp.focus({ preventScroll: true });
}

/* ---------- search (§3.8) ---------- */
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function lev1(a, b) { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return d + (a.length - i) + (b.length - j) <= 1; }
let SIDX = null;
function buildIndex() {
  SIDX = [];
  ORDER.forEach(id => {
    const c = C[id]; const Lx = L[id];
    SIDX.push({ id, g: 'Tools', t: c.q, s: c.tool, lv: c.l, txt: norm([c.q, c.name, c.tool, c.short, c.sum, c.an, BREATH[id], HOOKS.find(h => h[0] === id)[1], HOOKS.find(h => h[0] === id)[2]].join(' ')), go: () => go(id) });
    const blocks = [...Lx.hook, ...Lx.intu, ...Lx.eng, ...Lx.maths, ...Lx.deeper];
    const terms = new Set(); JSON.stringify(blocks).replace(/(^|[\s(])_([^_"]+?)_(?=[\s.,;:!?)'’"]|$)/g, (_, p, t) => terms.add(t));
    terms.forEach(t => SIDX.push({ id, g: 'Inside a lesson', t: t, s: `in ${c.short} · ${ALLGLOSS[t] ? ALLGLOSS[t].slice(0, 60) : ''}`, txt: norm(t + ' ' + (ALLGLOSS[t] || '')), go: () => go(id, 1) }));
    blocks.forEach(b => { if (b[0] === 'predict') SIDX.push({ id, g: 'Inside a lesson', t: b[2].q.slice(0, 70) + (b[2].q.length > 70 ? '…' : ''), s: `in ${c.short} · a surprise`, txt: norm(b[2].q + ' ' + b[2].r.join(' ')), go: () => go(id, [Lx.hook, Lx.intu].findIndex(a => a.includes(b))) }); if (b[0] === 'deeper') SIDX.push({ id, g: 'Inside a lesson', t: b[2], s: `in ${c.short} · Go deeper`, txt: norm(b[2] + ' ' + b[3]), go: () => go(id, 5) }); if (b[0] === 'say') SIDX.push({ id, g: 'Inside a lesson', t: b[2].slice(0, 64) + '…', s: `in ${c.short} · ${BEATS[[Lx.hook, Lx.intu, Lx.eng].findIndex(a => a.includes(b))] || 'Intuition'}`, txt: norm(b[2]), go: () => go(id, Math.max(0, [Lx.hook, Lx.intu, Lx.eng].findIndex(a => a.includes(b)))), weak: true }); });
    Lx.tries.forEach((t, k) => SIDX.push({ id, g: 'Inside a lesson', t: t.q.slice(0, 64) + '…', s: `in ${c.short} · Try it`, txt: norm(t.q), go: () => go(id, 4), weak: true }));
  });
  if (L.f9) SIDX.push({ id: 'f9', g: 'Inside a lesson', t: '0.1 + 0.2', s: 'in Python · why it is not 0.3', txt: norm('0.1 + 0.2 0.3 floating point decimals'), go: () => go('f9', 0) });
  Object.entries(ALLGLOSS).forEach(([t, d]) => { if (!SIDX.some(x => x.t === t)) SIDX.push({ g: 'Inside a lesson', t, s: d, txt: norm(t + ' ' + d), go: () => { openGlossary(t); }, weak: true }); });
  SIDX.push({ g: 'Tools', t: 'Apply it: the fan-blade design review', s: 'Capstone · nine checks', txt: norm('capstone design review fan blade apply sign-off'), go: () => go('capstone') });
  NOTEBOOKS.forEach(n => SIDX.push({ g: 'Exercises', t: n[0].replace(/_/g, ' '), s: n[4], txt: norm(n[0].replace(/_/g, ' ') + ' ' + n[4] + ' notebook'), go: () => go('lab') }));
  EXPERIMENTS.forEach(x => SIDX.push({ g: 'Exercises', t: x.t, s: 'Kitchen-table experiment', txt: norm(x.t + ' ' + x.need + ' ' + x.steps + ' experiment'), go: () => go('lab') }));
}
function openGlossary(t) { closeOverlays(true); const id = ORDER.find(i => JSON.stringify(L[i]).includes('_' + t + '_')) || S.route; if (id && id.startsWith('f')) go(id, 1); }
function search(q) {
  if (!SIDX) buildIndex();
  const toks = norm(q).split(/[^a-z0-9.+]+/).filter(Boolean); if (!toks.length) return [];
  const words = x => x.txt.split(/[^a-z0-9.+]+/).filter(Boolean);
  const res = [];
  SIDX.forEach(x => {
    const ws = words(x); let sc = 0;
    if (norm(q).length >= 3 && x.txt.includes(norm(q).trim())) sc += 5;
    const ok = toks.every(t => { const pre = ws.some(w => w.startsWith(t)); const fz = t.length >= 5 && ws.some(w => lev1(w, t) || (w.length > t.length && lev1(w.slice(0, t.length), t))); if (pre) sc += 2; else if (fz) sc += 1; return pre || fz; });
    if (ok || sc >= 5) res.push([x, sc + (norm(x.t).startsWith(toks[0]) ? 3 : 0) - (x.weak ? 2 : 0)]);
  });
  /* a hit inside a lesson brings its parent lesson in, ranked first */
  res.slice().forEach(([x, sc]) => { if (x.g !== 'Tools' && x.id) { const tool = SIDX.find(y => y.g === 'Tools' && y.id === x.id); const have = res.find(r => r[0] === tool); if (tool && !have) res.push([tool, sc + 1]); else if (have && have[1] < sc + 1) have[1] = sc + 1; } });
  res.sort((a, b) => b[1] - a[1]);
  return res.map(r => r[0]);
}
function openSearch(text) {
  closeOverlays(true); S.overlay = 'search'; $('#srch').classList.add('open'); const q = $('#q'); q.value = text || ''; renderSearch(); setTimeout(() => q.focus(), 30);
}
let selIdx = 0, lastRes = [];
function renderSearch() {
  const q = $('#q').value, box = $('#qres'); box.innerHTML = '';
  if (!q.trim()) { box.innerHTML = '<p class="sg">Try</p>'; const t = el('div', 'tries'); ['rpm', 'tea', 'resonance', 'Newton', '0.1 + 0.2', 'ruler'].forEach(w => { const b = el('button', '', esc(w)); b.type = 'button'; b.addEventListener('click', () => { $('#q').value = w; renderSearch(); }); t.appendChild(b); }); box.appendChild(t); lastRes = []; return; }
  const res = search(q); lastRes = [];
  if (!res.length) { box.innerHTML = `<div class="empty">Nothing matches "${esc(q)}". Try an everyday thing (<button type="button">swing</button>, <button type="button">tea</button>, <button type="button">rain</button>), a tool (<button type="button">calculus</button>, <button type="button">vectors</button>) or a word from the engine (<button type="button">thrust</button>, <button type="button">blade</button>).</div>`; $$('.empty button', box).forEach(b => b.addEventListener('click', () => { $('#q').value = b.textContent; renderSearch(); })); return; }
  ['Tools', 'Inside a lesson', 'Exercises'].forEach(g => {
    const items = res.filter(r => r.g === g).slice(0, g === 'Tools' ? 5 : 8 - Math.min(5, res.filter(r => r.g === 'Tools').length)); if (!items.length) return;
    box.appendChild(el('p', 'sg', esc(g)));
    items.forEach(it => { const b = el('button', 'sr1', `<span class="tx"><b>${esc(it.t)}</b><span>${esc(it.s || '')}</span></span>${it.lv ? lvPill(it.lv) : ''}`); b.type = 'button'; b.setAttribute('role', 'option'); b.addEventListener('click', () => { closeOverlays(true); it.go(); }); box.appendChild(b); lastRes.push(b); });
  });
  selIdx = 0; lastRes.forEach((b, i) => b.setAttribute('aria-selected', String(i === 0)));
}

/* ---------- keyboard and wiring ---------- */
function bindUI() {
  $('#modBtn').addEventListener('click', () => go('home'));
  $('#panel').addEventListener('transitionend', e => { if (e.target.id === 'panel' && /width|left|right|transform/.test(e.propertyName)) { computeSafe(); safe('refit', () => STAGE.refit()); } });
  $('#rail').addEventListener('click', e => { const b = e.target.closest('.rn'); if (b) go(b.dataset.id); });
  $('#rail').addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; const bs = $$('.rn'); const i = bs.indexOf(D_.activeElement); if (i < 0) return; e.preventDefault(); e.stopPropagation(); bs[clamp(i + (e.key === 'ArrowRight' ? 1 : -1), 0, bs.length - 1)].focus(); });
  $('#searchBtn').addEventListener('click', () => openSearch());
  $('#viewBtn').addEventListener('click', e => { e.stopPropagation(); S.overlay === 'view' ? closeOverlays() : openView(); });
  $('#toolsBtn').addEventListener('click', () => S.overlay === 'map' ? closeOverlays() : openMap());
  $('#shClose').addEventListener('click', () => closeOverlays());
  $('#qClose').addEventListener('click', () => closeOverlays());
  $('#srch .dim').addEventListener('click', () => closeOverlays());
  $('#q').addEventListener('input', renderSearch);
  $('#q').addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); selIdx = clamp(selIdx + (e.key === 'ArrowDown' ? 1 : -1), 0, lastRes.length - 1); lastRes.forEach((b, i) => b.setAttribute('aria-selected', String(i === selIdx))); lastRes[selIdx] && lastRes[selIdx].scrollIntoView({ block: 'nearest' }); } if (e.key === 'Enter' && lastRes[selIdx]) lastRes[selIdx].click(); });
  $('#chips').addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) go(S.route, +c.dataset.b); });
  $('#fvX').addEventListener('click', () => closeFocusV()); $('#fv .dim').addEventListener('click', () => closeFocusV());
  D_.addEventListener('click', e => {
    if (!e.target.closest('#symPop,#glPop,.eq .v,.gt,.scrub')) hidePops();
    if (!e.target.closest('#view,#viewBtn') && S.overlay === 'view') closeOverlays(true);
    if (!e.target.closest('#depthPop,#lmBtn') && $('#depthPop').classList.contains('open')) closeLMenu();
    const a = e.target.closest('a[href^="#"]'); if (a && !a.dataset.beat) { const r = a.getAttribute('href').slice(1); if (ROUTES.includes(r)) { e.preventDefault(); go(r); } }
  });
  /* tooltips */
  let tipT = 0; const tip = $('#tip');
  let touchT = 0; D_.addEventListener('touchstart', () => { touchT = now(); clearTimeout(tipT); tip.classList.remove('on'); }, { passive: true });
  D_.addEventListener('pointerover', e => { const t = e.target.closest('[data-tip]'); if (!t || e.pointerType === 'touch' || e.pointerType === 'pen' || now() - touchT < 800 || (W_.matchMedia && matchMedia('(hover: none)').matches)) return; clearTimeout(tipT); tipT = setTimeout(() => { if (t.getAttribute('aria-expanded') === 'true') return; tip.textContent = t.dataset.tip; const r = t.getBoundingClientRect(); tip.classList.add('on'); const w = tip.offsetWidth; tip.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px'; tip.style.top = (r.bottom + 8 + tip.offsetHeight > innerHeight ? r.top - tip.offsetHeight - 8 : r.bottom + 8) + 'px'; }, 350); });
  D_.addEventListener('pointerdown', () => { clearTimeout(tipT); tip.classList.remove('on'); }, true);
  D_.addEventListener('pointerout', e => { if (e.target.closest('[data-tip]')) { clearTimeout(tipT); tip.classList.remove('on'); } });
  D_.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase(), inInput = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable || (e.target.closest && e.target.closest('.scrub,.hd,[role=radiogroup]'));
    if (e.key === 'Escape') { if (S.focusV) { closeFocusV(); return; } if (S.focus) { endFocus(); return; } if (S.overlay || $('#depthPop').classList.contains('open') || $('#symPop').classList.contains('on')) { closeOverlays(); return; } }
    if (S.focusV) { if (e.key === 'Tab') trap(e, $('#fv .fvp')); return; }
    if (S.overlay === 'search' || (S.overlay === 'map' && LAY.cls !== 'wide')) { if (e.key === 'Tab') trap(e, S.overlay === 'search' ? $('#srch .panel') : $('#sheet')); return; }
    if (inInput || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '/') { e.preventDefault(); openSearch(); return; }
    if (e.key === 'm') { S.overlay === 'map' ? closeOverlays() : openMap(); return; }
    if (e.key === 'r') { STAGE.resetView(); return; }
    if (e.key === 'e') { STAGE.toggleExplode(); return; }
    if (!S.route.startsWith('f')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); if (PG.i < PG.pages.length - 1 || S.beat < 6) next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); if (PG.i > 0 || S.beat > 0) prev(); }
    else if (/^[1-7]$/.test(e.key)) go(S.route, +e.key - 1, { kbd: true });
    else if (e.key === '[') { const i = ORDER.indexOf(S.route); if (i > 0) go(ORDER[i - 1]); }
    else if (e.key === ']') { const i = ORDER.indexOf(S.route); if (i < 12) go(ORDER[i + 1]); }
  });
  W_.addEventListener('hashchange', () => { const r = routeFromHash(); if (r !== S.route) go(r, undefined, { noHash: true }); });
  W_.addEventListener('resize', () => { clearTimeout(W_._rz); W_._rz = setTimeout(relayout, 80); });
  W_.addEventListener('storage', e => { if (e.key === 'jet-tree-learned' || e.key === 'jet-tree-prof') resync(); });
  D_.addEventListener('visibilitychange', () => { if (!D_.hidden) resync(); });
  /* phone sheet grab */
  const grab = $('#grab'); let y0 = null, h0 = 0;
  grab.addEventListener('pointerdown', e => { y0 = e.clientY; h0 = $('#panel').offsetHeight; grab.setPointerCapture(e.pointerId); });
  grab.addEventListener('pointermove', e => { if (y0 == null) return; const h = clamp(h0 - (e.clientY - y0), 120, LAY.H - 60); $('#panel').style.setProperty('--ph', h + 'px'); });
  grab.addEventListener('pointerup', e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; if (S.focus) { if (dy < -20) endFocus(); else sizePanel(); return; } const h = $('#panel').offsetHeight, H = LAY.H; const snaps = [['peek', 148], ["half", H * .58], ['tall', H * .78], ['full', H - 60]]; let best = snaps.reduce((a, b) => Math.abs(b[1] - h) < Math.abs(a[1] - h) ? b : a); if (Math.abs(dy) < 6) best = S.snap === 'peek' ? snaps[1] : snaps[0]; S.snap = best[0]; sizePanel(); setTimeout(() => { computeSafe(); STAGE.refit(); }, 300); });
}
function trap(e, root) { const f = $$('button:not([disabled]),input,a[href],[tabindex="0"]', root).filter(x => x.offsetParent !== null); if (!f.length) return; const i = f.indexOf(D_.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
function resync() { const before = [...learned].join(); readLearned(); const p = store.get('jet-tree-prof'); if (PROFS[p] && p !== S.profile) { S.profile = p; } if ([...learned].join() !== before) { renderRail(); updateCount(); if (S.overlay === 'map') renderMap(); if (S.route === 'home') render(); if (S.route.startsWith('f') && S.beat === 6) renderFooter(); } }
