/* ================= stage control, hero, lab, boot ================= */
let RD = { need: false, geom: false };
function requestRedraw(geom) { RD.need = true; RD.geom = RD.geom || !!geom; }
function setScene(name, animate) {
  ST.scene = SCENES[name] ? name : 'home';
  const sc = SCENES[ST.scene];
  ST.forces = !!sc.forces; $('#forceBtn') && $('#forceBtn').setAttribute('aria-pressed', ST.forces);
  if (sc.ghost) { const k = ST.preset; if (ST.ghostKey !== k) { ST.ghostKey = k; const g = CYC.design(presetInp(k)); ST.ghostProf = g.bad ? null : profile(g); } }
  if (ST.scene !== 'adaptive') ST.third = 0;
  redrawStage(true, animate, true);
}
function redrawStage(geom, animate, hard) {
  if (!ST.prof) return;
  computeSafe(); fitBox(sceneBox(ST.prof, ST.scene));
  const o = goodCur() || lastGoodD || ST.cur;
  if (!GL.on || SW.proof) safe('2d', () => drawSection($('#sec'), o, ST.prof, {}));
  drawOverlay(); renderBudget(); renderRos(); renderMsg();
  if (GL.on) { safe('3d', () => { update3D(geom); fitCamera(!!animate, !!hard); }); GL.need = true; }
  else updateChips();
}
function onResizeStage() { computeSafe(); if (GL.on) resize3D(); redrawStage(true); }
function prepEngine(c) {
  if (c.id !== 'c11') ST.mod = null;
  const want = c.preset || (ST.preset === 'f135' ? 'cfm' : null);
  if (want && want !== ST.preset) { if (ST.mode !== 'design') setMode('design'); loadPreset(want); }
  setMode(c.mode || (c.id === 'c9' ? 'fly' : 'design'));
}

/* ---------- stationHover lights chips ---------- */
bus.on('stationHover', sn => { Object.keys(CHIP.els).forEach(k => CHIP.els[k].classList.toggle('chip-act', +k === sn)); });
bus.on('engine', e => requestRedraw(e && e.geom));
let settleRef = null;
bus.on('settle', k => {
  const o = goodCur(); if (!o) { announce(BADMSG[ST.cur && ST.cur.bad] || 'No valid cycle.'); return; }
  const ref = settleRef || o; const c = CTL[k];
  announce(`${c ? c.l : 'Engine'} ${c ? fmt(c.get(), c.d) : ''}. Fuel per unit thrust ${fmt(o.tsfc, 1)}${ref !== o ? ', ' + (o.tsfc < ref.tsfc ? 'down ' : 'up ') + fmt(Math.abs(o.tsfc / ref.tsfc - 1) * 100) + ' percent' : ''}. Wake share ${fmt(o.wakeKE * 100)} percent.`);
  settleRef = o;
});

/* ---------- hero: the first 30 seconds ---------- */
function startHero(replay) {
  UI.heroOn = true; const a = $('#app'); a.classList.add('hero');
  if (ST.mode !== 'design') setMode('design');
  loadPreset('cfm'); ST.fprAuto = false; ST.scene = 'hero';
  const dock = $('#heroDock'), b = $('#budget');
  dock.innerHTML = `<div class="insight" id="ins"><p class="q"></p><p class="t"></p></div><div class="hctl" id="hctl">${sliderHTML('BPR', { label: 'Bypass ratio: how big the fan is', sfx: '-h' })}<div class="acts"><button type="button" class="btn-p" id="heroGo">Start lesson 1${ico('chev')}</button><button type="button" class="lnk skipl" id="heroSkip">Skip intro</button></div></div><p class="coach" id="coach"></p><p class="tsfcro" id="tsro"></p>`;
  dock.appendChild(b); b.style.cssText = '';
  bindSlider(dock, 'BPR', '-h');
  const inp = $('#sl-BPR-h'); let first = true, seen9 = false, seen1 = false; const t0 = ST.d.tsfc;
  inp.addEventListener('input', () => { if (first) { first = false; ST.fprAuto = true; recompute(true); $('.sld', dock).classList.remove('pulse'); $('#coach').textContent = ''; } heroInsight(); });
  const heroInsight = () => {
    const v = ST.inp.BPR, o = ST.d, ins = $('#ins');
    $('#tsro').innerHTML = o && !o.bad ? `Fuel per unit thrust: <b>${fmt(t0, 1)}</b>${Math.abs(o.tsfc - t0) > 0.05 ? `, ${o.tsfc < t0 ? '<span class="dn">falling</span>' : 'rising'} to <b>${fmt(o.tsfc, 1)}</b> mg/N s` : ' mg/N s'}` : 'No valid cycle at this setting.';
    if (v > 9 && !seen9) { seen9 = true; ins.querySelector('.q').textContent = 'Rowing with a big oar.'; ins.querySelector('.t').textContent = 'A big fan moves a lot of air gently. Less energy is left behind as wind. That one idea took fuel burn down by about 15% between the CFM56 and the LEAP.'; ins.classList.add('on'); $('#heroGo').innerHTML = 'See why: start lesson 1' + ico('chev'); }
    else if (v < 1 && !seen1) { seen1 = true; ins.querySelector('.q').textContent = 'Frantic splashing with a spoon.'; ins.querySelector('.t').textContent = 'Now it is a fighter engine: small, fierce, thirsty. Great thrust for its size, terrible fuel bill.'; ins.classList.add('on'); }
    computeSafe(); requestRedraw(true);
  };
  $('#heroGo').addEventListener('click', () => { endHero(); go('c1' + flagsSuffix()); });
  $('#heroSkip').addEventListener('click', () => { endHero(); go('home' + flagsSuffix()); });
  const L1 = $('#hl1'), L2 = $('#hl2'); L1.className = 'ln'; L2.className = 'ln';
  L1.innerHTML = 'This engine burns about half a kilogram of fuel every second.';
  L2.innerHTML = 'Where does all that energy go?';
  const hc = $('#hctl'); hc.classList.remove('on'); b.style.opacity = 0;
  computeLayout(); layoutStage(); onResizeStage();
  const T = UI.heroT = [];
  const at = (ms, f) => T.push(setTimeout(f, RM ? 0 : ms));
  if (RM) { L1.classList.add('on'); L2.classList.add('on'); L2.style.top = 'calc(12% + 86px)'; }
  at(400, () => L1.classList.add('on'));
  at(2200, () => { if (!RM) { L1.classList.remove('on'); setTimeout(() => L1.style.visibility = 'hidden', 400); } L2.classList.add('on'); b.style.opacity = 1; renderBudget(); });
  at(5000, () => { hc.classList.add('on'); $('.sld', dock).classList.add('pulse'); $('#coach').textContent = 'Drag it. Make the fan bigger.'; heroInsight(); computeSafe(); requestRedraw(true); });
  if (!replay) { MC.intro = 1; saveMC(); }
}
function endHero(skipRoute) {
  if (!UI.heroOn) return; UI.heroOn = false; (UI.heroT || []).forEach(clearTimeout);
  const a = $('#app'), b = $('#budget'); a.classList.remove('hero'); $('#stage').insertBefore(b, $('#desk')); b.style.opacity = '';
  $('#hl1').style.visibility = ''; $('#hl1').className = 'ln'; $('#hl2').className = 'ln'; $('#hl2').style.top = '';
  $('#heroDock').innerHTML = '';
  ST.fprAuto = false; loadPreset('cfm'); MC.intro = 1; saveMC();
  if (!skipRoute) { }
}

/* ---------- the lab ---------- */
const LTABS = [['engine', 'Engine', 'engine'], ['ts', 'T-s', 'ts'], ['tradeoffs', 'Trade-offs', 'carpet'], ['map', 'Map', 'map'], ['mission', 'Mission', 'route'], ['detective', 'Detective', 'detect']];
function openLab(tab) {
  UI.view = 'lab'; tab = LTABS.find(t => t[0] === tab) ? tab : 'engine'; UI.labTab = tab; ST.mapHud = null;
  $('#ltabs').innerHTML = LTABS.map(t => `<button type="button" role="tab" aria-selected="${t[0] === tab}" data-t="${t[0]}">${ico(t[2])}${t[1]}</button>`).join('');
  $$('#ltabs button').forEach(b => b.addEventListener('click', () => go('lab' + (b.dataset.t === 'engine' ? '' : '-' + b.dataset.t) + flagsSuffix())));
  const sel = $('#ltabs button[aria-selected=true]'); sel && scrollIn(sel, { x: 1, sc: $('#ltabs') });
  const body = $('#lbody'); body.innerHTML = '';
  ST.mod = null;
  /* the lab starts clean: no pins, highlight or tooltip carried over from a lesson (critique 2, P1-2) */
  ST.pinsOverride = null; ST.hl = null; CHIP.pinned.clear(); ['#chipTip', '#chipStrip'].forEach(s => $(s).classList.remove('on'));
  setScene(tab === 'map' || tab === 'detective' ? 'matching' : tab === 'tradeoffs' ? 'design' : 'home');
  const h = { engine: ['The whole engine', 'Every control at once. Choose a preset, then design it or fly it.'], ts: ['T-s diagram', 'Drag points 3 and 4. The engine on the left follows.'], tradeoffs: ['Trade-off carpet', 'Every engine you could design, and where yours sits.'], map: ['Compressor map lab', 'Off-design, hot days, wear, slams and the fixes, on one picture. This is the core alone, at take-off conditions: turbine temperature about 1,600 K and pressure ratio 12.5 at 100% speed, so the numbers differ from the whole engine at cruise. The fan does the same dance on its own map.'], mission: ['Mission and sizing', 'One aircraft, one mission, and the consequences of 1%.'], detective: ['Engine detective', 'Ten cases. Read the fingerprints of a sick engine.'] }[tab];
  body.scrollTop = 0; body.innerHTML = `<h2>${h[0]}</h2><p class="lead">${h[1]}</p><div class="lm"></div>`;
  const el = $('.lm', body);
  safe('lab ' + tab, () => {
    if (tab === 'engine') labEngine(el);
    else if (tab === 'ts') INSTR.ts(el, {});
    else if (tab === 'tradeoffs') INSTR.carpet(el, {});
    else if (tab === 'map') INSTR.mapLab(el, { full: 1 });
    else if (tab === 'mission') { INSTR.mission(el, {}); const d = D_.createElement('div'); d.style.marginTop = '16px'; el.appendChild(d); INSTR.sizing(d); }
    else if (tab === 'detective') INSTR.detective(el, {});
  }, el);
  body.scrollTop = 0;
}
function labEngine(el) {
  const draw = () => {
    const fly = ST.mode === 'fly', keys = fly ? ['thr', 'h', 'M', 'dT'] : ['BPR', 'OPR', 'T4', 'FPR', 'cool', 'M'];
    el.innerHTML = `<div class="row">${seg(Object.keys(CYC.PRESETS).map(k => [k, CYC.PRESETS[k].short]), ST.preset, 'ps')}</div><p class="cs" style="margin:6px 0 10px">${CYC.PRESETS[ST.preset].name}. ${CYC.PRESETS[ST.preset].fact || ''}${CYC.PRESETS[ST.preset].src ? `<span class="srcl">Source: ${CYC.PRESETS[ST.preset].src}.</span>` : ''}</p>
    <div class="row">${seg([['design', 'Design it'], ['fly', 'Fly it']], ST.mode, 'md')}<button type="button" class="toggle un" aria-pressed="${ST.units === 'C'}"><span class="tg"></span>°C</button></div>
    ${fly ? '' : `<div class="row fz" style="margin-top:10px;align-items:center;gap:10px"><button type="button" class="btn-os fzb">Freeze your cycle</button><span class="cs fzm" role="status" aria-live="polite"></span></div>`}
    ${fly ? `<div class="row rt" style="margin-top:8px">${Object.keys(CYC.RATINGS).map(r => `<button type="button" class="chip" data-r="${r}" aria-pressed="${ST.fly.rating === r}" style="min-height:40px">${CYC.RATINGS[r].name}</button>`).join('')}</div>` : ''}
    <div class="dk lab-dk" style="margin-top:10px">${keys.map(k => sliderHTML(k, { sfx: '-lab' })).join('')}</div>
    <div class="kv lro"></div><p class="cs" style="margin-top:12px">The model leaves out: variable gas properties with temperature in the engine view (two fixed gases instead), real component maps on the fan and LP spool, Reynolds effects, installation drag, bleed and power offtake. It is a teaching model, not a manufacturer's deck.</p><button type="button" class="slnk stt">Show the station table</button><div class="stw" hidden></div>`;
    keys.forEach(k => bindSlider(el, k, '-lab'));
    bindSeg(el, '.ps', v => { if (ST.mode !== 'design') setMode('design'); loadPreset(v); ST.redline = null; draw(); });
    bindSeg(el, '.md', v => { setMode(v); ST.redline = null; renderDesk(DESK.list); draw(); });
    $$('.rt .chip', el).forEach(b => b.addEventListener('click', () => { setFly({ rating: b.dataset.r }); $$('.rt .chip', el).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    { const fb = el.querySelector('.fzb'); if (fb) fb.addEventListener('click', () => freezeCycle(el.querySelector('.fzm'))); }
    el.querySelector('.un').addEventListener('click', () => { ST.units = ST.units === 'C' ? 'K' : 'C'; MC.units = ST.units; saveMC(); requestRedraw(false); draw(); });
    el.querySelector('.stt').addEventListener('click', e => { const w = el.querySelector('.stw'); w.hidden = !w.hidden; e.currentTarget.textContent = w.hidden ? 'Show the station table' : 'Hide the station table'; paint(); });
    paint();
  };
  const paint = () => {
    if (!el.isConnected) return; const o = goodCur(), r = el.querySelector('.lro'); if (!r) return;
    r.innerHTML = o ? [['Thrust', fmt(o.F / 1e3, 1) + ' kN'], ['TSFC', fmt(o.tsfc, 2) + ' mg/N s'], ['Specific thrust', fmt(o.sp) + ' N s/kg'], ['Overall efficiency', pct(o.eo, 1)], ['Thermal', pct(o.eth, 1)], ['Propulsive', pct(o.eprop, 1)], ['Bypass ratio', fmt(o.BPR, 2)], ['OPR', fmt(o.OPR, 1)]].concat(o.N1 ? [['N1', pct(o.N1, 1)], ['N2', pct(o.N2, 1)]] : []).map(q => `<div><div class="v">${q[1]}</div><div class="l">${q[0]}</div></div>`).join('') : `<div><div class="v badc">–</div><div class="l">${BADMSG[ST.cur && ST.cur.bad] || 'No valid cycle'}</div></div>`;
    const w = el.querySelector('.stw'); if (w && !w.hidden && o) { const S = stationVals(o); w.innerHTML = `<div class="tablew"><table class="tbl"><thead><tr><th>Station</th><th>Where</th><th>T</th><th>p (kPa)</th><th>V (m/s)</th></tr></thead><tbody>${[0, 2, 13, 25, 3, 4, 45, 5, 9, 19].map(s => `<tr><td>${s}</td><td>${STNAME[s]}</td><td>${tStr(S[s].T)}</td><td>${fmt(S[s].p / 1e3, 1)}</td><td>${S[s].st ? '' : 'about '}${fmt(S[s].V)}</td></tr>`).join('')}</tbody></table></div>`; }
  };
  bus.on('engine', paint); draw();
}

/* ---------- Freeze your cycle: the learner's engine as an engine deck, opened in the Engine Lab ---------- */
function freezeCycle(msg) {
  const say = t => { msg.textContent = t; };
  const d = ST.d && (!ST.d.bad || ST.d.bad === 'brake') ? ST.d : lastGoodD;
  const f = FREEZE.fields(CYC, d);
  if (!f.ok) return say(f.why);
  if (!W_.JetDeck) return say('The engine deck did not load. Reload the page to try again.');
  let r; try { r = W_.JetDeck.fromDesign(f.design, { name: 'My engine (Cycle)' }); } catch (e) { return say('This engine does not run on the Engine Lab model: ' + e.message); }
  if (!r.ok) return say(r.notices.map(n => n.text).join(' '));
  try { W_.JetDeck.save(W_.localStorage, r.deck); } catch (e) { /* storage off: the link still carries the engine */ }
  msg.textContent = '';
  const p = D_.createElement('span'); p.textContent = `Frozen: ${fmt(r.deck.rated.Fn_SLS_N / 1e3, 1)} kN at take-off, sea level. ` + r.notices.map(n => n.text).join(' ') + ' ';
  const a = D_.createElement('a'); a.href = '../../simulator/workbench/index.html' + W_.JetDeck.withDeck('#act=2', r.deck); a.textContent = 'Open it in the Engine Lab';
  msg.appendChild(p); msg.appendChild(a);
}

/* ---------- self test overlay ---------- */
function showSelfTest() {
  const el = $('#selftest'); const lines = []; const r = CYC.selfTest(s => lines.push(s));
  const res = r.results || [], fail = res.filter(q => !q.pass);
  el.innerHTML = `<div class="in"><h2 style="margin:0 0 8px;font:600 20px/26px var(--f-ui)">Model self test: ${r.passed} passed, ${r.failed} failed</h2><p class="cs">Cases A to L, map criteria, Breguet checks and 2,000 random states.</p><div style="max-height:60vh;overflow:auto"><table class="tbl"><thead><tr><th>Case</th><th>Check</th><th>Got</th><th>Expected</th><th></th></tr></thead><tbody>${res.map(q => `<tr class="${q.pass ? '' : 'fail'}"><td>${q.cs}</td><td>${q.name}</td><td class="mono">${typeof q.got === 'number' ? fmt(q.got, 3) : q.got}</td><td class="mono">${typeof q.exp === 'number' ? fmt(q.exp, 3) : q.exp}</td><td>${q.pass ? '✓' : '✗'}</td></tr>`).join('')}</tbody></table></div><button type="button" class="btn-p" id="stClose" style="margin-top:12px">Close</button></div>`;
  el.classList.add('on'); $('#stClose').addEventListener('click', () => el.classList.remove('on'));
  return { ok: r.passed, bad: r.failed, fail };
}

/* ---------- keyboard ---------- */
function keys(e) {
  if (e.target.closest && e.target.closest('input,textarea,select')) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (k === 'Escape') { $('#keys').classList.remove('on'); $('#lvlPop').classList.remove('on'); $('#steplist').classList.remove('on'); return; }
  if (UI.heroOn) return;
  if (k === '?') { const el = $('#keys'); el.innerHTML = `<div class="in"><h2 style="margin:0 0 8px;font:600 18px/24px var(--f-ui)">Keyboard</h2><table><tbody>${[['[', 'Previous concept'], [']', 'Next concept'], ['1 to 7', 'Jump to a step'], ['L', 'Open or close the lab'], ['H', 'Module home'], ['?', 'This list'], ['Esc', 'Close']].map(q => `<tr><td><kbd>${q[0]}</kbd></td><td>${q[1]}</td></tr>`).join('')}</tbody></table></div>`; el.classList.toggle('on'); el.onclick = () => el.classList.remove('on'); return; }
  if (k === 'h' || k === 'H') { go('home' + flagsSuffix()); return; }
  if (k === 'l' || k === 'L') { if (UI.view === 'lab') go((UI.lastLesson || '#home').replace('#', '')); else go('lab' + flagsSuffix()); return; }
  if (UI.view === 'concept') {
    const i = MOD_IDS.indexOf(UI.cid);
    if (k === '[' && i > 0) go(MOD_IDS[i - 1] + flagsSuffix());
    if (k === ']' && i < 12) go(MOD_IDS[i + 1] + flagsSuffix());
    if (/^[1-7]$/.test(k)) { const s = STEPS[+k - 1][0], t = $('#s-' + s); if (t) { const f = t.querySelector('.disc'); if (f) f.click(); setCurLink(t.id); spyHold(RM ? 200 : 900); scrollIn(t, { margin: 0, smooth: true }); } }
  }
}

/* ---------- phone band drag ---------- */
function bandGrab() {
  const g = D_.createElement('div'); g.className = 'grab'; g.setAttribute('aria-hidden', 'true'); g.title = 'Drag to resize the engine view'; $('#sheet').appendChild(g);
  let y0 = null, b0 = 0;
  g.addEventListener('pointerdown', e => { if (LAY.cls !== 'phone') return; if (UI.bandMin) { setBandMin(false); return; } y0 = e.clientY; b0 = UI.bandX || 0; g.setPointerCapture(e.pointerId); });
  g.addEventListener('pointermove', e => { if (y0 == null) return; UI.bandX = clamp(b0 + e.clientY - y0, 0, Math.max(0, LAY.H * 0.66 - Math.round(clamp(LAY.H * 0.54, 300, 480)))); computeLayout(); layoutStage(); onResizeStage(); });
  g.addEventListener('pointerup', () => { y0 = null; });
  /* phone reading window (critique 2, P1-6): reading down the lesson tucks the band to the engine and
     its HUD line; back at the top, or a tap on the engine, brings the full band back */
  const sb = $('#shb'); let lastY = 0;
  sb.addEventListener('scroll', () => {
    const y = sb.scrollTop, dy = y - lastY; lastY = y;
    if (LAY.cls !== 'phone' || UI.view === 'lab' || UI.heroOn) return;
    if (UI.bandX && !UI.bandMin) { UI.bandX = 0; computeLayout(); layoutStage(); onResizeStage(); }
    const user = performance.now() >= (UI.spyUntil || 0);
    if (!UI.bandMin && user && dy > 2 && y > 140) setBandMin(true);
    else if (UI.bandMin && y < 24) setBandMin(false);
  }, { passive: true });
  let p0 = null;
  $('#stage').addEventListener('pointerdown', e => { p0 = [e.clientX, e.clientY]; }, { passive: true });
  $('#stage').addEventListener('click', e => { if (!UI.bandMin || !p0) return; const moved = Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 8; if (!moved && e.target && e.target.closest && e.target.closest('#gl,#sec,#stage') && !e.target.closest('button,a,input,#top,#tools')) setBandMin(false); });
}
function setBandMin(on) {
  if (LAY.cls !== 'phone' || !!UI.bandMin === on || UI.bandAnim) return;
  const a = $('#app'), T = RM ? 0 : 280; UI.bandX = 0; UI.bandAnim = 1; a.classList.add('bandanim');
  const done = () => { a.classList.remove('bandanim'); UI.bandAnim = 0; };
  const apply = () => { UI.bandMin = on; computeLayout(); layoutStage(); onResizeStage(); };
  /* shrinking: the sheet first slides up over the engine, then the band is resized under it;
     growing: the band grows under the sheet at once, then the sheet slides down to reveal it */
  if (on) { a.style.setProperty('--sheetTop', (bandMinH() - 20) + 'px'); setTimeout(() => { apply(); done(); }, T); }
  else { apply(); setTimeout(done, T); }
}

/* ---------- 3D loading with 2D first ---------- */
function try3D() {
  if (SW.nogl) { $('#app').classList.add('flat'); return; }
  const t0 = performance.now();
  const poll = () => {
    if (W_.__jetCdnFail) { $('#app').classList.add('flat'); return; }
    const T = W_.THREE;
    if (T && T.OrbitControls && (T.UnrealBloomPass || performance.now() - t0 > 2500)) {
      const ok = safe('init3D', () => init3D());
      if (ok) { GL.on = true; $('#gl').classList.add('on'); $('#app').classList.add('gl3'); resize3D(); redrawStage(true); }
      else $('#app').classList.add('flat');
      return;
    }
    if (performance.now() - t0 > 6000) { $('#app').classList.add('flat'); return; }
    setTimeout(poll, 100);
  };
  poll();
}

/* ---------- main loop ---------- */
let lastT = 0;
function loop(t) {
  const dt = lastT ? Math.min(100, t - lastT) : 16; lastT = t;
  if (RD.need) { RD.need = false; const g = RD.geom; RD.geom = false; redrawStage(g); }
  safe('tick', () => { if (GL.on) frame3D(t, dt); else tick2D(t, dt); stepAnims(t, dt); });
  raf(loop);
}

/* ---------- boot ---------- */
function boot() {
  computeLayout(); paintIcons(D_); applyTheme();
  const pin = pinPage();
  safe('content', buildContent);
  buildChips(); loadPreset('cfm');
  updateProgress();
  $('#progBtn').addEventListener('click', () => go('home' + flagsSuffix()));
  $('#lvlBtn').addEventListener('click', openLevelPop);
  $('#themeBtn').addEventListener('click', cycleTheme);
  $('#shHome').addEventListener('click', () => go('home' + flagsSuffix()));
  $('#labBtn').addEventListener('click', () => go('lab' + flagsSuffix()));
  $('#labBack').addEventListener('click', () => go((UI.lastLesson || '#home').replace('#', '') || 'home'));
  $('#heatBtn').addEventListener('click', e => { ST.heat = !ST.heat; e.currentTarget.setAttribute('aria-pressed', ST.heat); requestRedraw(true); });
  $('#forceBtn').addEventListener('click', e => { ST.forces = !ST.forces; e.currentTarget.setAttribute('aria-pressed', ST.forces); requestRedraw(false); });
  $('#motionBtn').addEventListener('click', e => { motionOverride = !motionOverride; e.currentTarget.setAttribute('aria-pressed', motionOverride); e.currentTarget.innerHTML = ico(motionOverride ? 'pause' : 'play'); });
  $('#viewBtn').addEventListener('click', () => { if (GL.on) fitCamera(true, true); });
  $('#btnExplode').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); safe('explode', () => { const S = typeof STAGE !== 'undefined' ? STAGE : W_.STAGE; if (S && S.setExplode) S.setExplode(on); }); });
  if (RM) $('#app').classList.add('rm');
  $('#motionBtn').style.display = RM ? '' : 'none';
  ['#labBtn', '#heatBtn', '#forceBtn', '#motionBtn', '#viewBtn', '#btnExplode', '#themeBtn'].forEach(s => { const b = $(s); b && b.addEventListener('mouseenter', () => b.dataset.tip && showTip(b, b.dataset.tip)); b && b.addEventListener('mouseleave', () => showTip(null)); });
  bus.on('learned', refreshLearnedUI);
  bus.on('theme', () => { if (UI.view === 'concept' || UI.view === 'home') { const sb = $('#shb'), sc = sb.scrollTop; route(); cancelNav(); spyHold(0); sb.scrollTo({ top: sc, behavior: 'instant' }); }
    else { const b = $('#themeBtn'); showTip(b, 'Lesson pages: ' + (MC.theme || 'system') + '. The test cell stays dark.'); clearTimeout(UI.themeT); UI.themeT = setTimeout(() => showTip(null), 2600); } });
  W_.addEventListener('storage', e => { if (e.key === 'jet-tree-learned') { learned.clear(); readLearnedAll().forEach(x => learned.add(x)); refreshLearnedUI(); } });
  W_.addEventListener('hashchange', () => { readSwitches(); applyTheme(); route(); });
  let rt; W_.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const was = LAY.cls; computeLayout(); layoutStage(); onResizeStage(); if (was !== LAY.cls && !UI.heroOn) route(); }, 120); });
  D_.addEventListener('keydown', keys);
  D_.addEventListener('click', e => { const p = $('#lvlPop'); if (p.classList.contains('on') && !p.contains(e.target) && !$('#lvlBtn').contains(e.target)) { p.classList.remove('on'); $('#lvlBtn').setAttribute('aria-expanded', 'false'); } const sl = $('#steplist'); if (sl.classList.contains('on') && !sl.contains(e.target) && !(e.target.closest && e.target.closest('#stepNm'))) sl.classList.remove('on'); });
  bandGrab();
  const h = (location.hash || '').replace('#', '').split('&')[0];
  if (!MC.intro && !h && !SW.nointro && !SW.selftest) startHero(false); else route();
  $('#app').classList.remove('booting');
  raf(loop);
  W_.addEventListener('resize', pin);
  setTimeout(try3D, 30);
  if (SW.selftest) setTimeout(() => { W_.__selftest = showSelfTest(); }, 50);
  W_.__cyc = { selfTest: () => CYC.selfTest(), GL, state: ST, engRect: () => engineRect3(), safe: () => SAFE, set: setDesign, report: () => errlog.slice(), CYC, MAP, MIS, GPA };
}
