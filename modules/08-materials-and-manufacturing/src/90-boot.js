/* ===== boot ===== */
function bindUI() {
  $('#lessonsBtn').onclick = () => openSheet('contents');
  $('#progBtn').onclick = () => openSheet('contents');
  $('#lvlBtn').onclick = e => { e.stopPropagation(); openLevelPop(); };
  $('#themeBtn').onclick = cycleTheme;
  $('#srchBtn').onclick = openSearch;
  $('#sqx').onclick = closeSearch; $('#srch .dim').onclick = closeSearch;
  $('#sq').addEventListener('input', e => searchRun(e.target.value));
  $('#sq').addEventListener('keydown', e => { const opts = $$('#sres .opt2'); let i = opts.findIndex(o => o.getAttribute('aria-selected') === 'true'); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (opts[i]) opts[i].removeAttribute('aria-selected'); i = clamp(i + (e.key === 'ArrowDown' ? 1 : -1), 0, opts.length - 1); if (opts[i]) { opts[i].setAttribute('aria-selected', 'true'); opts[i].scrollIntoView({ block: 'nearest' }); } } else if (e.key === 'Enter' && opts[i]) opts[i].click(); });
  D_.addEventListener('click', e => { const p = $('#lvlPop'); if (p.classList.contains('open') && !p.contains(e.target) && !e.target.closest('#lvlBtn')) p.classList.remove('open'); });
  $('#seeBtn').onclick = () => setDetent(S.detent === 0 ? 1 : 0);
  // sheet drag (pane/phone)
  const sheet = $('#sheet');
  bindDrag($('#shGrab'), () => sheet.getBoundingClientRect().height, v => $('#app').style.setProperty('--sh', v + 'px'), (v, dy) => { const d = detents(); if (v == null) { setDetent((S.detent + 1) % 3); return; } let best = 0; d.forEach((x, i) => { if (Math.abs(x - v) < Math.abs(d[best] - v)) best = i; }); if (Math.abs(dy) > 40) best = clamp(S.detent + (dy > 0 ? -1 : 1), 0, 2); setDetent(best); }, sheet);
  // phone caption drag: two heights
  const cap = $('#cap');
  bindDrag($('#capGrab'), () => cap.getBoundingClientRect().height, v => $('#app').style.setProperty('--capH', v + 'px'), (v, dy) => { const lo = Math.round(LAY.h * .3), hi = Math.round(LAY.h * .62); let t = v == null ? (S.capBig ? lo : hi) : Math.abs(v - lo) < Math.abs(v - hi) ? lo : hi; S.capBig = t === hi; $('#app').style.setProperty('--capH', t + 'px'); }, cap);
  // tooltips on dfn
  D_.addEventListener('pointerover', e => { const d = e.target.closest && e.target.closest('[data-tip]'); if (d) showTip(d); });
  D_.addEventListener('pointerout', e => { const d = e.target.closest && e.target.closest('[data-tip]'); if (d) $('#tip').classList.remove('on'); });
  D_.addEventListener('focusin', e => { const d = e.target.closest && e.target.closest('[data-tip]'); if (d) showTip(d); });
  D_.addEventListener('focusout', () => $('#tip').classList.remove('on'));
  W_.addEventListener('keydown', onKey);
  let rt = 0; W_.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const old = LAY.cls; computeLayout(); if (old !== LAY.cls) { renderCap(true); if (S.mode === 'lesson') renderSheet(); } setDetent(S.detent, true); stageSync(); syncScale(); }, 120); });
}
function showTip(d) { const t = $('#tip'), r = d.getBoundingClientRect(); t.textContent = d.dataset.tip; t.style.transform = ''; t.classList.add('on'); const w = t.offsetWidth; t.style.left = clamp(r.left + r.width / 2 - w / 2, 8, LAY.w - w - 8) + 'px'; t.style.top = (r.top > 70 ? r.top - t.offsetHeight - 8 : r.bottom + 8) + 'px'; }
function onKey(e) {
  const tg = e.target, typing = tg && (tg.tagName === 'INPUT' && tg.type !== 'range' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT');
  if (e.key === 'Escape') { if ($('#srch').classList.contains('open')) return closeSearch(); if (S.labOpen) return closeLab(); if ($('#lvlPop').classList.contains('open')) return $('#lvlPop').classList.remove('open'); if (S.mode === 'lesson') return closeSheet(); }
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
  if (tg && tg.type === 'range' && (e.key.startsWith('Arrow'))) return;
  if (e.key === '/') { e.preventDefault(); openSearch(); }
  else if (e.key === 'l' || e.key === 'L') openLevelPop();
  else if (e.key === 't' || e.key === 'T') cycleTheme();
  else if (e.key === '[') { endIntro(); flyTo(Math.ceil(STG.z - 1.01)); if (S.mode === 'zoom') { S.cap = 'stop'; } }
  else if (e.key === ']') { endIntro(); flyTo(Math.floor(STG.z + 1.01)); if (S.mode === 'zoom') { S.cap = 'stop'; } }
  else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    if (S.labOpen || $('#srch').classList.contains('open')) return;
    const d = e.key === 'ArrowRight' ? 1 : -1;
    if (S.mode === 'lesson' && S.view === 'concept') { e.preventDefault(); const s = S.step + d; if (s >= 0 && s <= 6) gotoStep(s); }
    else if (S.mode === 'zoom') { e.preventDefault(); if (S.cap === 'hero') goStop(1); else if (S.cap === 'finish') { if (d < 0) goStop(5); } else { const k = (S.capStop || 0) + d; if (k > 5) finish(); else if (k >= 0) goStop(k); } }
  }
}
function routeHash() {
  for (const k in SW) {
    if (BY[k]) { const st = SKEY.indexOf(SW[k]); openConcept(k, st > 0 ? st : null); return; }
  }
  if (SW.z != null) { endIntro(); goStop(clamp(Math.round(+SW.z), 0, 5)); STG.z = S.zT; STG.tw = null; }
  if (SW.lab && SIMS[SW.lab]) openLab(SW.lab, SW.tab);
  if (SW.contents) openSheet('contents');
  for (const v of ['start', 'use', 'practise']) if (v in SW) openSheet(v);
  if (SW.act) { openSheet('contents'); goAct(SW.act); }
}
function loop() {
  try { tickZoom(); if (W_.__G3 && S.gl) W_.__G3.frame(); else if (W_.__FL) W_.__FL.frame(); } catch (e) { errlog.push('loop: ' + e.message); }
  requestAnimationFrame(loop);
}
function boot() {
  const r = D_.documentElement; if (S.theme === 'light' || S.theme === 'dark') r.classList.add('theme-' + S.theme);
  computeLayout(); const a = $('#app'); a.classList.toggle('rm', S.rm);
  paintLevel(); updateProgress(); buildRail(); bindUI();
  /* storage off: everything still works for this visit; say so once, at the top of the caption card (DESIGN.md) */
  { let ok = true; try { const k = 'jet-x-probe'; localStorage.setItem(k, '1'); localStorage.removeItem(k); } catch (e) { ok = false; }
    if (!ok) { const n = h('div', { cls: 'stoff', role: 'status' }, `<span>Your progress can't be saved in this browser, so it lasts until you close this page.</span><button type="button" class="stoffX" aria-label="Dismiss">${ico('close')}</button>`);
      $('#cap').insertBefore(n, $('#capIn'));
      $('.stoffX', n).addEventListener('click', () => { n.remove(); const f = $('#capIn h1, #capIn h2, #capIn button'); if (f) { if (!f.matches('button')) f.setAttribute('tabindex', '-1'); f.focus(); } }); } }
  const first = ST.get('jet-x-intro') !== '1' && !S.rm && !SW.nointro && !Object.keys(SW).some(k => BY[k] || k === 'z' || k === 'lab');
  STG.z = S.zT = first ? 1 : clamp(XST.stop != null ? XST.stop : 1, 0, 5);
  if (first) startIntro(); else { a.classList.remove('intro'); S.cap = 'hero'; S.capStop = Math.round(STG.z); if (ST.get('jet-x-intro') === '1') { S.cap = 'stop'; } renderCap(true); if (S.cap === 'stop') renderCap(true); }
  if (ST.get('jet-x-intro') === '1' && XST.last && !Object.keys(SW).length) { S.cap = 'hero'; S.capStop = 0; STG.z = S.zT = 0; renderCap(true); }
  a.classList.remove('booting');
  safe('flat', () => W_.__FL = buildFlat());
  const begin3D = () => {
    if (SW.nogl) return fallback('switch');
    if (W_.THREE && W_.THREE.WebGLRenderer) { try { const g = init3D(); if (g) { W_.__G3 = g; S.gl = true; a.classList.remove('flatmode'); $('#gl').classList.add('on'); stageSync(); } else fallback('nogl'); } catch (e) { errlog.push('init3D: ' + e.message); try { console.error(e); } catch (_) {} fallback('error'); } return; }
    if (W_.__jetCdnFail) return fallback('cdn');
    if (!begin3D.t0) begin3D.t0 = now();
    if (now() - begin3D.t0 > 6000) return fallback('timeout');
    setTimeout(begin3D, 120);
  };
  a.classList.add('flatmode');
  begin3D();
  safe('hash', routeHash);
  stageSync();
  requestAnimationFrame(loop);
  W_.__jx = { S, STG, XST, errlog, openConcept, openLab, goStop, openSheet, setLevel, setTheme, flyTo, XS, goAct };
}
function fallback(why) { S.gl = false; $('#app').classList.add('flatmode'); $('#gl').classList.remove('on'); errlog.push('flat: ' + why); stageSync(); }
if (D_.readyState === 'loading') D_.addEventListener('DOMContentLoaded', () => safe('boot', boot)); else safe('boot', boot);
