/* ================================================================
   07 physics UI, part B: the Physics bench (physics.md 2.4, 2.6)
   shell, layouts, tabs Cycle, Thrust, Energy, Blades
   ================================================================ */
const BTABS = ['cycle', 'thrust', 'energy', 'blades', 'whatif'];
const BTAB_NAME = { cycle: 'Cycle', thrust: 'Thrust', energy: 'Energy', blades: 'Blades', whatif: 'What if' };
const BN = { open: false, tab: 'cycle', built: false, panels: {}, V: {}, key: '', tLast: 0, opener: null, ideal: false, pv: false, eff: null, row: 'fan', span: .7, sc: null, dims: '', data: {}, H: null };
const mwE = P => { const m = P / 1e6; return Math.abs(m) < 0.05 ? '0' : Math.abs(m) >= 100 ? fmtInt(m) : m.toFixed(1); };
const pctE = x => !isFinite(x) ? '0' : String(Math.round(x * 100));
const engU = () => S.units === 'eng';
const condName = () => PH.k > .5 ? '35,000 ft, Mach 0.8' : 'Runway, standing still';
/* chart size for the current layout (physics.md 2.6): 1 SVG unit = 1 CSS px, so 14 px text stays 14 px */
function chartW() {
  if (LAY.cls === 'wide') return 472;
  const b = BN.root && BN.root.querySelector('.bbody');
  const w = b && b.clientWidth ? b.clientWidth - (LAY.cls === 'phone' ? 24 : 48) : (LAY.cls === 'pane' ? LAY.W - 48 : LAY.W - 24);
  return Math.max(280, Math.round(w));
}
function chartH(tab) {
  const c = LAY.cls;
  if (tab === 'thrust') return c === 'pane' ? 250 : 300;
  if (tab === 'energy') return c === 'pane' ? 300 : 320;
  if (tab === 'blades') return c === 'pane' ? 270 : c === 'phone' ? 280 : 330;
  return c === 'pane' ? 250 : c === 'phone' ? 240 : 300;
}
/* the three ink layers of an arrow (shaft and a filled head), for the triangles */
function arrowD(x0, y0, x1, y1, hs) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = Math.min(hs || 10, L * .45);
  const bx = x1 - ux * h, by = y1 - uy * h;
  return { line: `M${f3(x0)},${f3(y0)}L${f3(bx)},${f3(by)}`, head: `M${f3(x1)},${f3(y1)}L${f3(bx - uy * h * .45)},${f3(by + ux * h * .45)}L${f3(bx + uy * h * .45)},${f3(by - ux * h * .45)}Z` };
}

/* ---------- shell ---------- */
function benchHTML() {
  return `<div class="bgrab" aria-hidden="true"><i></i></div>
<div class="bnh"><h2 id="bnTitle">${ico('sigma')}<span>Physics</span></h2><span class="bcond" data-b="cond"></span>
<div class="bnstep" role="group" aria-label="Stops"><button type="button" data-act="bstep" data-d="-1" aria-label="Previous stop">${ico('chevL')}</button><span data-b="stop"></span><button type="button" data-act="bstep" data-d="1" aria-label="Next stop">${ico('chev')}</button></div>
<button class="sib" type="button" data-act="benchClose" aria-label="Close the Physics bench" data-tip="Close (Esc)">${ico('close')}</button></div>
<div class="bstrip"><svg viewBox="-5.75 -2.5 11.3 5" aria-hidden="true" preserveAspectRatio="xMidYMid meet"></svg><div class="bsl"><label for="bthr">Thrust</label><input id="bthr" type="range" min="0" max="100" step="1" value="100"><div class="seg2" role="group" aria-label="Flight condition"><button type="button" data-cond="takeoff" aria-pressed="true" aria-label="On the runway, standing still">Runway</button><button type="button" data-cond="cruise" aria-pressed="false" aria-label="Cruising at 35,000 feet, Mach 0.8">35,000 ft</button></div></div></div>
<div class="btabs" role="tablist" aria-label="Physics views">${BTABS.map(t => `<button type="button" role="tab" id="bt-${t}" aria-controls="bp-${t}" aria-selected="false" tabindex="-1" data-act="benchTab" data-tab="${t}">${BTAB_NAME[t]}</button>`).join('')}</div>
<div class="bbody"><div class="xslot" data-b="xslot" role="region" aria-label="Experiment" hidden></div>${BTABS.map(t => `<section class="bpanel" role="tabpanel" id="bp-${t}" aria-labelledby="bt-${t}" tabindex="0" hidden></section>`).join('')}</div>`;
}
function buildBench() {
  const b = $('#bench'); if (!b) return;
  b.innerHTML = benchHTML(); paintIcons(b);
  BN.root = b; BN.built = true; BN.panels = {}; BN.V = {}; BN.dims = chartW() + LAY.cls;
  const thr = $('#bthr', b);
  thr.addEventListener('input', () => { if (APP.sweep) stopSweep(false); setThrottle(+thr.value / 100); });
  thr.addEventListener('change', () => { const v = +thr.value, d = [0, 60, 85, 100].find(x => Math.abs(x - v) <= 4); if (d != null && d !== v) { thr.value = d; setThrottle(d / 100); } sayThrottle(); });
  const tl = $('.btabs', b);
  tl.addEventListener('keydown', e => {
    const k = e.key, i = BTABS.indexOf(BN.tab); let j = null;
    if (k === 'ArrowRight') j = (i + 1) % 5; else if (k === 'ArrowLeft') j = (i + 4) % 5; else if (k === 'Home') j = 0; else if (k === 'End') j = 4;
    if (j == null) return; e.preventDefault(); e.stopPropagation(); benchTab(BTABS[j], true);
  });
  /* pane: the drag handle sets the bench height (52% or 72%), or closes it */
  const g = $('.bgrab', b);
  g.addEventListener('pointerdown', e => {
    if (LAY.cls !== 'pane') return; e.preventDefault();
    const y0 = e.clientY, h0 = b.offsetHeight;
    const mv = ev => { const h = clamp(h0 + (y0 - ev.clientY), 120, LAY.H * .8); app().style.setProperty('--benchH', h + 'px'); };
    const up = ev => {
      W_.removeEventListener('pointermove', mv); W_.removeEventListener('pointerup', up);
      const h = h0 + (y0 - ev.clientY);
      if (h < LAY.H * .3) { app().style.removeProperty('--benchH'); BN.H = null; return setPhys(null); }
      BN.H = Math.abs(h - LAY.H * .72) < Math.abs(h - benchHDefault()) ? Math.round(LAY.H * .72) : null;
      app().style.setProperty('--benchH', benchH() + 'px'); refit(); benchResize();
    };
    W_.addEventListener('pointermove', mv); W_.addEventListener('pointerup', up);
  });
  b.addEventListener('input', e => { const t = e.target; if (t.matches && t.matches('[data-bin]')) benchInput(t); });
  b.addEventListener('change', e => { const t = e.target; if (t.matches && t.matches('[data-bchg]')) benchInput(t); });
}
const benchHDefault = () => Math.round(clamp(LAY.H * .52, 300, LAY.H - 300));
const benchH = () => LAY.cls === 'pane' ? (BN.H || benchHDefault()) : 0;
function setPhys(tab, o) {
  o = o || {};
  const btns = ['#physBtn', '#physTop', '#phys2'];
  if (tab === true) tab = BN.tab || 'cycle';
  if (tab && !BTABS.includes(tab)) tab = 'cycle';
  if (tab && S.exploded) { toast('Physics needs a running engine.', 2500); say('Physics needs a running engine.'); return; }
  if (!tab) {
    if (!BN.open) return;
    const had = BN.root && BN.root.contains(D_.activeElement);
    BN.open = false; S.phys = null;
    $('#bench').classList.remove('open'); app().classList.remove('bench-open');
    btns.forEach(s => { const b = $(s); b && b.setAttribute('aria-pressed', 'false'); });
    if (LAY.cls === 'phone') APP.paused = false;
    capKey = null; renderCaption(true); renderRail(); refit();
    if (had && !o.noFocus) { const f = BN.opener && BN.opener.isConnected && BN.opener.offsetParent ? BN.opener : $(LAY.cls === 'phone' ? '#physTop' : '#physBtn'); f && f.focus({ preventScroll: true }); }
    APP.proofDirty = true;
    return;
  }
  if (!BN.open) BN.opener = o.opener || D_.activeElement;
  if (S.layer === 'course') closeCourse(true);
  if (PC.open != null) togglePCard(false, true);
  if (APP.noteOpen != null) toggleNote(false, true);
  if (APP.ctlOpen) toggleCtl(false);
  hidePinCard && hidePinCard();
  if (!BN.built || BN.dims !== chartW() + LAY.cls) buildBench();
  BN.open = true; S.phys = tab;
  $('#bench').classList.add('open'); app().classList.add('bench-open');
  app().style.setProperty('--benchH', benchH() + 'px');
  btns.forEach(s => { const b = $(s); b && b.setAttribute('aria-pressed', 'true'); });
  if (LAY.cls === 'phone') APP.paused = true;
  benchTab(tab, false);
  stripBuild();
  renderRail(); refit();
  if (!o.noFocus) setTimeout(() => { const t = $(`#bt-${tab}`); t && t.focus({ preventScroll: true }); }, 30);
  APP.proofDirty = true;
}
function benchTab(tab, focus) {
  if (!BN.built) return;
  if (!BN.open) return setPhys(tab);
  BN.tab = tab; S.phys = tab;
  BTABS.forEach(t => {
    const b = $(`#bt-${t}`), p = $(`#bp-${t}`); if (!b || !p) return;
    const on = t === tab; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.setAttribute('tabindex', on ? '0' : '-1'); p.hidden = !on;
    if (on && !BN.panels[t]) { p.innerHTML = BT[t].html(); paintIcons(p); BN.panels[t] = true; BT[t].init && BT[t].init(p); }
  });
  const tb = $(`#bt-${tab}`);
  if (tb) { const tl = tb.parentNode; if (tl.scrollWidth > tl.clientWidth) tl.scrollLeft = clamp(tb.offsetLeft - (tl.clientWidth - tb.offsetWidth) / 2, 0, tl.scrollWidth - tl.clientWidth); if (focus) tb.focus({ preventScroll: true }); }
  const bb = $('#bench .bbody'); if (bb && !focus) bb.scrollTop = 0;
  BN.key = ''; benchTick(true);
}
/* rebuild charts after a size change (each chart is 1:1 with CSS px) */
function benchResize() {
  if (!BN.built) return;
  const d = chartW() + LAY.cls;
  if (d === BN.dims) { BN.key = ''; return; }
  const open = BN.open, tab = BN.tab, xs = $('#bench [data-b=xslot]'), xh = xs ? xs.innerHTML : '';
  buildBench();
  if (open) { $('#bench').classList.add('open'); benchTab(tab, false); stripBuild(); if (xh && XP_.id) xRender(); }
}
function benchInput(t) {
  const k = t.getAttribute('data-bin') || t.getAttribute('data-bchg');
  if (k === 'units') { S.units = t.checked ? 'eng' : 'plain'; store.set('jet-tree-units', S.units); BN.key = ''; return benchTick(true); }
  if (k === 'ideal') { BN.ideal = t.checked; BN.key = ''; return benchTick(true); }
  if (k === 'span') { BN.span = +t.value / 100; t.setAttribute('aria-valuetext', spanWord(BN.span)); BN.key = ''; return benchTick(true); }
  if (BT.whatif.input) BT.whatif.input(t, k);
}
const spanWord = s => s < .08 ? 'At the root' : s > .92 ? 'At the tip' : `${Math.round(s * 100)}% of the way to the tip`;

/* the phone's live 2D strip: the section, heat-coloured from the solved point, the current part outlined */
function stripBuild() {
  const sv = $('#bench .bstrip svg'); if (!sv || LAY.cls !== 'phone') return;
  const part = S.stage === 'stop' ? PARTS[S.stop] : null;
  sv.innerHTML = sectionSVG({ pfx: 'bs', mode: 'strip', heatFill: true, th: APP.thS, hl: s => part != null && s.part === part, hlFill: () => 'none' });
  BN.stripPart = part; BN.stripTh = null;
}
function stripTick() {
  const sv = $('#bench .bstrip svg'); if (!sv || LAY.cls !== 'phone') return;
  const part = S.stage === 'stop' ? PARTS[S.stop] : null;
  if (part !== BN.stripPart) stripBuild();
  const key = APP.thS.toFixed(3) + PH.k + PH.ver; if (key === BN.stripTh) return; BN.stripTh = key;
  [['#bsgc', coreGradStops(APP.thS)], ['#bsgb', bypassGradStops(APP.thS)]].forEach(([id, st]) => { const g = sv.querySelector(id); if (!g) return; const ss = g.querySelectorAll('stop'); st.forEach(([o, c], i) => { if (ss[i] && ss[i].getAttribute('stop-color') !== c) ss[i].setAttribute('stop-color', c); }); });
}

/* ---------- per-frame: only the open tab, at most 30 Hz, attributes and text only ---------- */
function setT(sel, t, root) { const r = root || BN.cur || BN.root, el = r && r.querySelector(sel); if (el && el.textContent !== t) el.textContent = t; return el; }
function benchTick(force) {
  if (!BN.open || !BN.built) return;
  const tab = BN.tab, pt = PH.at(APP.thS);
  const key = [APP.thS.toFixed(4), APP.condK, PH.ver, tab, S.stop, S.stage, BN.row, BN.span, BN.ideal, BN.pv, BN.eff, S.units, WI.ver].join('|');
  if (!force && (key === BN.key || now() - BN.tLast < 33)) return;
  BN.key = key; BN.tLast = now();
  setT('[data-b=cond]', `${condName()} · ${kNs(pt.perf.F)} kN`, BN.root);
  setT('[data-b=stop]', S.stage === 'stop' ? STOPS[S.stop].name : 'Whole engine', BN.root);
  const bc = $('#bcap'); if (bc) { const t = S.stage === 'stop' ? `${S.stop + 1} of 8 · ${STOPS[S.stop].name}` : 'The whole engine'; if (bc.textContent !== t) bc.textContent = t; }
  const thr = $('#bthr'); if (thr) { const v = String(Math.round(S.throttle * 100)); if (thr.value !== v && D_.activeElement !== thr) thr.value = v; thr.setAttribute('aria-valuetext', `${detentName(+v)}, ${kNs(pt.perf.F)} kilonewtons`); }
  stripTick();
  const p = $(`#bp-${tab}`); if (!p || !BN.panels[tab]) return;
  BN.cur = p; BT[tab].tick(p, pt); BN.cur = null;
  if (XP_.id) xTick();
}
/* each chart: keyed SVG with role img; its label is rebuilt from the live sentence */
function chartV(p, tab) {
  let V = BN.V[tab];
  const sv = p.querySelector('svg.bchart');
  if (!V || V.svg !== sv) { V = BN.V[tab] = new SvgView(sv); }
  return V;
}
function setLabel(V, lab) { if (V.svg.getAttribute('aria-label') !== lab) V.svg.setAttribute('aria-label', lab); }
const panelTop = (sur) => `<p class="bsur" data-b="sur">${esc(sur || '')}</p>`;
const chartSVG = (tab, extra) => `<svg class="bchart" viewBox="0 0 ${chartW()} ${chartH(tab)}" width="${chartW()}" height="${chartH(tab)}" role="img" aria-label=""${extra || ''}></svg>`;
const eqBlock = (list, pt, pre) => `<div class="eqs">${list.map((q, k) => eqHTML(q, pt, pre + k)).join('')}</div>`;

/* ================= Cycle ================= */
const STOP_STN = ['2', '13', '3', '4', '5', '9'];
function cycleScales() {
  if (BN.sc) return BN.sc;
  const ds = [PH.atCond('takeoff', 1), PH.atCond('cruise', 1), PH.atCond('takeoff', 0), PH.atCond('cruise', 0)].map(p => JP.diagram(p, 4));
  let s0 = 1e9, s1 = -1e9, T0 = 1e9, T1 = -1e9, v0 = 1e9, v1 = -1e9, P0 = 1e9, P1 = -1e9;
  ds.forEach(d => d.legs.concat(d.bypass).forEach(l => l.pts.forEach(q => { s0 = Math.min(s0, q.s); s1 = Math.max(s1, q.s); T0 = Math.min(T0, q.T); T1 = Math.max(T1, q.T); v0 = Math.min(v0, q.v); v1 = Math.max(v1, q.v); P0 = Math.min(P0, q.P); P1 = Math.max(P1, q.P); })));
  const ds_ = s1 - s0;
  BN.sc = { s0: s0 - ds_ * .04, s1: s1 + ds_ * .04, T0: Math.min(200, T0 - 10), T1: Math.max(T1, PH.Tmax + 273.15) + 40, lv0: Math.log(v0 * .85), lv1: Math.log(v1 * 1.15), lP0: Math.log(P0 * .8), lP1: Math.log(P1 * 1.25) };
  return BN.sc;
}
/* the closing leg at outside pressure: heat thrown away in the atmosphere (s falls with T at constant p) */
function isobar(a, b, n) {
  const out = [], fa = a.f || 0, ph0 = JP.phi(a.T, 0), miss = b.s - (a.s + JP.phi(b.T, 0) - ph0);
  for (let i = 0; i <= n; i++) { const t = i / n, T = a.T + (b.T - a.T) * t; out.push({ T, P: a.P, s: a.s + (JP.phi(T, 0) - ph0) + miss * t, v: JP.R * T / a.P }); }
  return out;
}
/* ideal Brayton loop at the same OPR and T4: no losses (P2) */
function idealLoop(pt) {
  const s = pt.st, T0 = s['0'].T, P0 = s['0'].P, P3 = s['3'].P, T4 = s['4'].T, R = JP.R, lr = R * Math.log(P3 / P0);
  const T3i = JP.TofPhi(JP.phi(T0) + lr, 0), T9i = JP.TofPhi(JP.phi(T4) - lr, 0);
  const pts = [], sOf = (T, P) => JP.phi(T) - JP.phi(T0) - R * Math.log(P / P0);
  for (let i = 0; i <= 8; i++) { const P = P0 * Math.pow(P3 / P0, i / 8), T = JP.TofPhi(JP.phi(T0) + R * Math.log(P / P0), 0); pts.push({ T, P, s: sOf(T, P), v: R * T / P }); }
  for (let i = 1; i <= 8; i++) { const T = T3i + (T4 - T3i) * i / 8; pts.push({ T, P: P3, s: sOf(T, P3), v: R * T / P3 }); }
  for (let i = 1; i <= 8; i++) { const P = P3 * Math.pow(P0 / P3, i / 8), T = JP.TofPhi(JP.phi(T4) - R * Math.log(P3 / P), 0); pts.push({ T, P, s: sOf(T, P), v: R * T / P }); }
  for (let i = 1; i <= 8; i++) { const T = T9i + (T0 - T9i) * i / 8; pts.push({ T, P: P0, s: sOf(T, P0), v: R * T / P0 }); }
  const eta = 1 - (JP.h(T9i) - JP.h(T0)) / (JP.h(T4) - JP.h(T3i));
  return { pts, eta };
}
const LEGW = { ram: 2, compress: 3, burn: 6, mix: 2.5, expand: 3, jet: 2.5 };
const LEGDASH = { mix: '1.5 5', jet: '7 5' };
const LEGWORD = { ram: 'ram', compress: 'squeeze', burn: 'burn', mix: 'cooling air joins', expand: 'expand', jet: 'jet' };
const BT = {};
BT.cycle = {
  html() {
    const pt = PH.at(APP.thS);
    return panelTop() + `<div class="btools"><div class="seg" role="group" aria-label="Chart"><button type="button" data-act="bcy" data-v="ts" aria-pressed="${!BN.pv}">Temperature–entropy</button><button type="button" data-act="bcy" data-v="pv" aria-pressed="${BN.pv}">Pressure–volume</button></div>
<label class="bchk"><input type="checkbox" data-bchg="ideal"${BN.ideal ? ' checked' : ''}>Ideal loop</label><label class="bchk"><input type="checkbox" data-bchg="units"${engU() ? ' checked' : ''}>Engineer units</label></div>
${chartSVG('cycle')}<p class="bnote" data-b="leg"></p>${tableHTML('Stations on the loop', ['Station', 'Temperature °C', 'Pressure × outside', 'Entropy J/kg/K'], STOP_STN.map(() => ['', '', '', '']))}
<p class="blive" data-b="live"></p><p class="blike">Squeeze, heat, let go. The same loop as a diesel, but running continuously in different places instead of one cylinder at different times.</p>${eqBlock(CYC_EQ, pt, 'y')}`;
  },
  tick(p, pt) {
    const V = chartV(p, 'cycle'), W = chartW(), H = chartH('cycle'), sc = cycleScales(), eng = engU(), pv = BN.pv;
    const L = 56, R_ = W - 12, T_ = 12, B = H - 34;
    const X = pv ? (q => L + (Math.log(q.v) - sc.lv0) / (sc.lv1 - sc.lv0) * (R_ - L)) : (q => L + (q.s - sc.s0) / (sc.s1 - sc.s0) * (R_ - L));
    const Y = pv ? (q => B - (Math.log(q.P) - sc.lP0) / (sc.lP1 - sc.lP0) * (B - T_)) : (q => B - (q.T - sc.T0) / (sc.T1 - sc.T0) * (B - T_));
    const dg = JP.diagram(pt, 10), q = pt.perf;
    V.begin();
    /* axes and ticks */
    V.e('ax', 'path', { d: `M${L},${T_}V${B}H${R_}`, class: 'ax' });
    if (!pv) {
      const ticks = eng ? [250, 500, 750, 1000, 1250, 1500, 1750, 2000] : [0, 500, 1000, 1500].map(c => c + 273.15);
      ticks.forEach((T, i) => { const y = Y({ T }); if (y < T_ - 1 || y > B + 1) return; V.e('gy' + i, 'path', { d: `M${L},${f3(y)}H${R_}`, class: 'gr' }); V.e('ty' + i, 'text', { x: L - 6, y: y + 5, 'text-anchor': 'end', class: 'tk' }, eng ? String(T) : fmtInt(T - 273.15)); });
      V.e('yl', 'text', { x: L + 6, y: T_ + 14, class: 'tb' }, eng ? 'T, K' : 'Temperature, °C');
      if (eng) { for (let s = Math.ceil(sc.s0 / 500) * 500, i = 0; s <= sc.s1; s += 500, i++) { const x = X({ s }); V.e('tx' + i, 'text', { x, y: B + 18, 'text-anchor': 'middle', class: 'tk' }, String(s)); } }
      V.e('xl', 'text', { x: R_, y: B + (eng ? 32 : 22), 'text-anchor': 'end' }, eng ? 's, J/kg/K' : 'entropy: how spread out the heat is →');
    } else {
      const pt0 = pt.st['0'].P;
      [1, 2, 5, 10, 20, 40, 80].forEach((m, i) => { const y = Y({ P: m * pt0 }); if (y < T_ - 1 || y > B + 1) return; V.e('gy' + i, 'path', { d: `M${L},${f3(y)}H${R_}`, class: 'gr' }); V.e('ty' + i, 'text', { x: L - 6, y: y + 5, 'text-anchor': 'end', class: 'tk' }, eng ? fmtInt(m * pt0 / 1000) : m + '×'); });
      V.e('yl', 'text', { x: L + 6, y: T_ + 14, class: 'tb' }, eng ? 'p, kPa (log)' : 'Pressure, × outside (log)');
      V.e('xl', 'text', { x: R_, y: B + 22, 'text-anchor': 'end' }, eng ? 'v, m³/kg (log) →' : 'room each kilogram takes up (log) →');
    }
    /* ghost: the take-off loop, when the live one differs */
    const ghostOn = PH.k > .001 || APP.thS < .995;
    if (ghostOn) {
      const gd = BN.ghost || (BN.ghost = JP.diagram(PH.ref, 6));
      const gp = gd.legs.reduce((a, l) => a.concat(l.pts), []), gn = gd.nodes;
      const gc = gp.concat(isobar(gn[gn.length - 1], gn[0], 10));
      V.e('ghost', 'path', { d: pathD(gc.map(q => [X(q), Y(q)]), true), class: 'ghost', 'stroke-dasharray': '2 3' });
      V.e('ghl', 'text', { x: X(gn[4]) + 8, y: Y(gn[4]) - 6, class: 'tk' }, 'take-off');
    }
    /* ideal loop (P2) */
    let ideal = null;
    if (BN.ideal) { ideal = idealLoop(pt); V.e('ideal', 'path', { d: pathD(ideal.pts.map(q => [X(q), Y(q)]), true), class: 'ink', 'stroke-width': 1.5, 'stroke-dasharray': '5 4', opacity: .8 }); }
    /* bypass loop, cold */
    const byp = dg.bypass.reduce((a, l) => a.concat(l.pts), []), bn = dg.bypassNodes;
    const n0 = dg.nodes[0];
    V.e('byc', 'path', { d: pathD(isobar(Object.assign({}, bn[2], { s: bn[2].s }), n0, 8).map(q => [X(q), Y(q)])), class: 'cold', 'stroke-width': 1.5, 'stroke-dasharray': '2 4', opacity: .8 });
    V.e('by', 'path', { d: pathD(byp.map(q => [X(q), Y(q)])), class: 'cold', 'stroke-width': 2.5 });
    /* closing leg of the core loop */
    const nz = dg.nodes[dg.nodes.length - 1];
    V.e('cl', 'path', { d: pathD(isobar(nz, n0, 12).map(q => [X(q), Y(q)])), class: 'ink', 'stroke-width': 1.5, 'stroke-dasharray': '2 4', opacity: .6 });
    /* halo under the core loop so pale ramp colours keep a 1 px edge on the light theme */
    const all = dg.legs.reduce((a, l) => a.concat(l.pts), []);
    V.e('halo', 'path', { d: pathD(all.map(q => [X(q), Y(q)])), class: 'halo', 'stroke-width': 8, 'stroke-linejoin': 'round' });
    dg.legs.forEach((l, i) => {
      const w = LEGW[l.kind];
      if (LEGDASH[l.kind]) { const m = l.pts[l.pts.length >> 1]; V.e('lg' + i, 'path', { d: pathD(l.pts.map(q => [X(q), Y(q)])), stroke: rampCSS(tOfT(m.T - 273.15)), fill: 'none', 'stroke-width': w, 'stroke-dasharray': LEGDASH[l.kind], 'stroke-linecap': 'round' }); return; }
      for (let j = 0; j < l.pts.length - 1; j++) { const a = l.pts[j], b = l.pts[j + 1]; V.e(`lg${i}_${j}`, 'path', { d: `M${f3(X(a))},${f3(Y(a))}L${f3(X(b))},${f3(Y(b))}`, stroke: rampCSS(tOfT((a.T + b.T) / 2 - 273.15)), fill: 'none', 'stroke-width': w, 'stroke-linecap': 'round' }); }
    });
    /* six stop dots; pressing one goes to that stop */
    const nodeOf = k => k === '13' ? bn[1] : dg.nodes.find(n => n.k === k);
    const cur = S.stage === 'stop' && S.stop <= 5 ? S.stop : null;
    BN.data.cycle = { dots: [] };
    STOP_STN.forEach((k, i) => {
      const n = nodeOf(k), x = X(n), y = Y(n), on = cur === i;
      BN.data.cycle.dots.push({ i, T: n.T - 273.15, P: n.P / pt.st['0'].P });
      V.e('dr' + i, 'circle', { cx: x, cy: y, r: on ? 11 : 0, class: 'ink', 'stroke-width': 2 });
      V.e('d' + i, 'circle', { cx: x, cy: y, r: on ? 7 : 5.5, fill: k === '13' ? 'var(--ch-cold)' : rampCSS(tOfT(n.T - 273.15)), class: 'ink', 'stroke-width': 1.5, 'data-stop': i, style: 'cursor:pointer' });
      if (eng) V.e('dn' + i, 'text', { x: x + 9, y: y + (k === '13' ? 16 : -8), class: 'tk' }, k);
    });
    if (cur != null) { const n = nodeOf(STOP_STN[cur]); V.e('dl', 'text', { x: clamp(X(n) + 14, L + 4, R_ - 120), y: clamp(Y(n) + 20, T_ + 30, B - 6), class: 'tb' }, STOPS[cur].name); }
    V.end();
    /* words */
    const eta = q.etaThermal, sur = `The loop's area is the work. Pull the lever back and the loop shrinks and gets less efficient: at idle this engine wastes ${pctE(1 - PH.atCond(pt.condId || 'takeoff', 0).perf.etaThermal)}% of its fuel.`;
    setT('[data-b=sur]', sur);
    const live = `Heat in: ${mwE(q.fuelPower)} MW. Turned into moving air: ${mwE(eta * q.fuelPower)} MW. Thermal efficiency ${pctE(eta)}%.` + (ideal ? ` The ideal loop would make ${pctE(ideal.eta)}%.` : '');
    setT('[data-b=live]', live);
    setT('[data-b=leg]', 'Line styles: solid squeeze and expand, thick burn, dotted where cooling air joins, dashed jet. Blue: the fan stream. Faint dashes: back to outside air.');
    setLabel(V, `${pv ? 'Pressure against volume' : 'Temperature against entropy'} for one kilogram of air going round the engine. ${live} Fan stream loop shown in blue.`);
    tableUpdate(p.querySelector('.btab'), STOP_STN.map((k, i) => { const n = nodeOf(k); return [`${STOPS[i].name} (station ${k})`, fmtInt(n.T - 273.15), trimD(n.P / pt.st['0'].P, n.P / pt.st['0'].P < 10 ? 2 : 1), fmtInt(n.s)]; }));
    eqsUpdate(p, CYC_EQ, pt, 'y');
  }
};
const CYC_EQ = [
  { l: 2, t: 'The ideal Brayton cycle', f: `${v_('η')} = 1 − 1 / OPR<sup>(${v_('γ')}−1)/${v_('γ')}</sup>`, aria: 'efficiency equals one minus one over the overall pressure ratio to the power gamma minus one over gamma',
    n: pt => { const o = pt.perf.opr * pt.st['2'].P / pt.st['0'].P; return `Pressure ratio ${o.toFixed(1)} (including the ram squeeze): ideal ${pctE(1 - 1 / Math.pow(o, .2857))}%, this engine ${pctE(pt.perf.etaThermal)}%`; }, a: 'Perfect gas with constant γ = 1.4; no losses anywhere.' },
  { l: 3, t: 'Why the real loop is lower', f: `${v_('η')}<sub>th</sub> = ½${v_('W')}(${v_('V')}<sub>j</sub><sup>2</sup> − ${v_('V')}<sub>0</sub><sup>2</sup>) / (${v_('W')}<sub>f</sub> LHV)`, aria: 'thermal efficiency equals the gain in kinetic energy of the jets over the fuel power',
    n: pt => `Compressor and turbine losses, ${Math.round((1 - pt.p.piBurner) * 100)}% of the pressure lost in the burner, and ${Math.round((pt.p.coolNGV + pt.p.coolRotor) * 100)}% of the core air sent round the flame for cooling: ${pctE(pt.perf.etaThermal)}% left`, a: 'Thermal efficiency counts the jets\' extra kinetic energy as the useful output.' },
  { l: 4, t: 'Entropy change', f: `d${v_('s')} = ${v_('c')}<sub>p</sub> d${v_('T')}/${v_('T')} − ${v_('R')} d${v_('p')}/${v_('p')}`, aria: 'change in entropy equals cp dT over T minus R dp over p',
    n: pt => { const d = JP.diagram(pt, 2), a = d.nodes.find(n => n.k === '25'), b = d.nodes.find(n => n.k === '3'); return `HP compressor: s rises ${fmtInt(b.s - a.s)} J/kg/K. A perfect compressor would add 0: the rise is the loss.`; }, a: 'Ideal gas; the model integrates cp(T) exactly through the φ function.' },
  { l: 5, t: 'Why the cooling-air legs lean left', f: `${v_('s')} = ${v_('φ')}(${v_('T')}) − ${v_('R')} ln(${v_('p')}/${v_('p')}<sub>0</sub>), per kg of mixture`, aria: 's equals phi of T minus R log of pressure ratio, per kilogram of mixture',
    n: pt => { const d = JP.diagram(pt, 2), a = d.nodes.find(n => n.k === '4'), b = d.nodes.find(n => n.k === '41'); return `Vane cooling air joins: s per kg falls ${fmtInt(a.s - b.s)} J/kg/K, because colder mass is added, not because anything ran backwards. Total entropy still rises.`; }, a: 'The chart follows one kilogram of the core stream, so mixing in cold air moves the point left.' }
];

/* ================= Thrust ================= */
BT.thrust = {
  html() {
    const pt = PH.at(APP.thS);
    return panelTop() + `<p class="bnote" data-b="sur2"></p>${chartSVG('thrust')}<div class="brow"><span class="lamp" data-b="lb"><i></i>Fan nozzle choked</span><span class="lamp" data-b="lc"><i></i>Core nozzle choked</span></div>
${tableHTML('Thrust breakdown', ['Part', 'kN'], ['Fan stream, momentum', 'Fan stream, pressure', 'Core, momentum', 'Core, pressure', 'Ram drag', 'Net thrust'].map(n => [n, '']))}
<p class="blive" data-b="live"></p><p class="blike">Standing on a skateboard throwing balls. Thrust is how much you throw each second times how much faster it leaves than it arrived.</p>${eqBlock(THR_EQ, pt, 't')}`;
  },
  tick(p, pt) {
    const V = chartV(p, 'thrust'), W = chartW(), H = chartH('thrust'), q = pt.perf, side = W >= 640;
    const bars = [['Fan jet', q.byp.mom, 'coldf', 1], ['Fan jet pressure', q.byp.pres, 'coldf', .5], ['Core jet', q.core.mom, 'hotf', 1], ['Core jet pressure', q.core.pres, 'hotf', .5], ['Ram drag', -q.ram, 'ink', .4], ['Net thrust', q.F, 'inkf', 1]];
    const sc = BN.thrSc || (BN.thrSc = Math.max(PH.ref.perf.Fg, PH.atCond('cruise', 1).perf.Fg) * 1.04);
    const wW = side ? Math.round(W * .56) : W, lab = 128, valW = 58, x0 = lab, bw = wW - lab - valW, rh = side ? 34 : 28, top = 22;
    const X = F => x0 + F / sc * bw;
    V.begin();
    let cum = 0;
    bars.forEach(([n, F, cls, op], i) => {
      const y = top + i * rh, net = i === 5, a = net ? 0 : (F >= 0 ? cum : cum + F), b = net ? F : (F >= 0 ? cum + F : cum);
      V.e('n' + i, 'text', { x: 0, y: y + rh / 2 + 4, class: net ? 'tb' : null }, n);
      V.e('b' + i, 'rect', { x: X(Math.min(a, b)), y: y + 4, width: Math.max(F ? 1.5 : 0, Math.abs(X(b) - X(a))), height: rh - 10, rx: 2, class: cls === 'ink' ? 'hotf' : cls, opacity: cls === 'ink' ? .35 : op, stroke: cls === 'ink' ? 'var(--ch-hot)' : null, 'stroke-dasharray': cls === 'ink' ? '3 2' : null });
      if (!net && i < 4 && i) V.e('c' + i, 'path', { d: `M${f3(X(cum))},${y - rh + 4 + rh - 10}V${y + 4}`, class: 'ax', 'stroke-dasharray': '2 2' });
      V.e('v' + i, 'text', { x: wW, y: y + rh / 2 + 4, 'text-anchor': 'end', class: net ? 'tb' : 'tk' }, `${F < 0 && Math.abs(F) >= 500 ? '−' : ''}${fmtKN(Math.abs(F))}`);
      if (!net) cum += F;
    });
    const ry = top + 6 * rh;
    V.e('ref', 'path', { d: `M${f3(X(PH.ref.perf.F))},${top}V${ry}`, class: 'ink', 'stroke-dasharray': '4 4', opacity: .45 });
    V.e('refl', 'text', { x: f3(X(PH.ref.perf.F)), y: ry + 16, 'text-anchor': 'end', class: 'tk' }, `take-off ${fmtKN(PH.ref.perf.F)} kN`);
    V.e('kn', 'text', { x: wW, y: top - 6, 'text-anchor': 'end', class: 'tk' }, 'kN');
    /* the two jets to scale: height = kg/s, length = speed gained, so area = thrust */
    const jx = side ? wW + 28 : lab, jy = side ? top : ry + 30, jw = (side ? W - jx : W - jx) - 8, jh = side ? H - top - 30 : H - jy - 24;
    const Wb = pt.st['18'].W, Wc = pt.st['8'].W, gb = Wb > 0 ? q.byp.net / Wb : 0, gc = Wc > 0 ? q.core.net / Wc : 0;
    const ws = (jh - 26) / (PH.ref.st['18'].W + PH.ref.st['8'].W), ls = jw / 520;
    const hb = Math.max(2, Wb * ws), hc = Math.max(2, Wc * ws);
    if (!side) V.e('jl', 'text', { x: 0, y: jy + 16, class: 'tb' }, 'The two jets');
    if (!side) V.e('jl2', 'text', { x: 0, y: jy + 34, class: 'tk' }, 'to scale');
    else V.e('jl', 'text', { x: jx, y: jy + 12, class: 'tb' }, 'The two jets, to scale');
    const y1 = jy + (side ? 22 : 4);
    V.e('jb', 'rect', { x: jx, y: y1, width: Math.max(1, gb * ls), height: hb, class: 'coldf', opacity: .75, rx: 2 });
    V.e('jbt', 'text', { x: jx + 4, y: y1 + Math.max(hb, 0) + 16, class: 'tk' }, `fan ${fmtInt(Wb)} kg/s × ${fmtInt(gb)} m/s`);
    const y2 = y1 + hb + 30;
    V.e('jc', 'rect', { x: jx, y: y2, width: Math.max(1, gc * ls), height: hc, class: 'hotf', opacity: .8, rx: 2 });
    V.e('jct', 'text', { x: jx + 4, y: y2 + hc + 16, class: 'tk' }, `core ${fmtInt(Wc)} kg/s × ${fmtInt(gc)} m/s`);
    V.end();
    BN.data.thrust = { bars: bars.map(b => b[1]), F: q.F, lampB: q.bypChoked, lampC: q.coreChoked };
    const lb = p.querySelector('[data-b=lb]'), lc = p.querySelector('[data-b=lc]');
    lb.classList.toggle('on', !!q.bypChoked); lc.classList.toggle('on', !!q.coreChoked);
    lb.setAttribute('aria-label', `Fan nozzle ${q.bypChoked ? 'choked' : 'not choked'}`); lc.setAttribute('aria-label', `Core nozzle ${q.coreChoked ? 'choked' : 'not choked'}`);
    const share = q.F > 1000 ? q.byp.net / q.F : q.byp.gross / Math.max(1, q.Fg), pres = (q.byp.pres + q.core.pres) / 1000;
    const live = `${kNs(q.F)} kN: ${Math.round(share * 100)}% from the fan stream. Pressure thrust: ${pres < .05 ? '0' : trimD(pres, 1)} kN.`;
    setT('[data-b=live]', live);
    const c = PH.atCond('cruise', .6).perf, tc = PH.atCond('cruise', 1).perf;
    setT('[data-b=sur]', `At cruise this engine makes ${fmtKN(c.Fg)} kN and gives ${fmtKN(c.ram)} kN straight back as the cost of catching the air. What is left, ${fmtKN(c.F)} kN, is ${fracOf(c.F / PH.ref.perf.F)} of take-off thrust.`);
    setT('[data-b=sur2]', `Push to the top of climb: ${tc.coreChoked && tc.bypChoked ? 'both nozzles choke' : 'the fan nozzle chokes'} and ${fmtKN(tc.byp.pres + tc.core.pres)} kN of thrust is now pressure.`);
    setLabel(V, `Thrust breakdown. Net ${kNs(q.F)} kilonewtons. Fan stream ${fmtKN(q.byp.mom)} plus ${trimD(q.byp.pres / 1000, 1)} pressure, core ${fmtKN(q.core.mom)} plus ${trimD(q.core.pres / 1000, 1)} pressure, ram drag ${fmtKN(q.ram)}. The two jets: fan ${fmtInt(Wb)} kilograms a second gaining ${fmtInt(gb)} metres a second; core ${fmtInt(Wc)} gaining ${fmtInt(gc)}.`);
    tableUpdate(p.querySelector('.btab'), bars.map(b => [b[0], (b[1] < 0 ? '−' : '') + trimD(Math.abs(b[1]) / 1000, 1)]));
    eqsUpdate(p, THR_EQ, pt, 't');
  }
};
const fracOf = x => { const n = Math.round(1 / x); return x > .45 && x < .55 ? 'half' : n >= 2 && n <= 12 ? `about ${n === 8 || n === 11 ? 'an' : 'a'} ${['', '', 'half', 'third', 'quarter', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'][n]}` : `${Math.round(x * 100)}%`; };
const THR_EQ = [
  { l: 1, t: 'Thrust in words', f: 'thrust = air per second × speed gained − the cost of catching it', aria: 'thrust equals air per second times speed gained minus the cost of catching it',
    n: pt => `${fmtInt(pt.perf.W2)} kg/s of air, ${kNs(pt.perf.F)} kN net`, a: 'Fuel adds about 2% to the mass; the model counts it.' },
  { l: 3, t: 'The thrust equation', f: `${v_('F')} = ${v_('W')}<sub>9</sub>${v_('V')}<sub>9</sub> + ${v_('W')}<sub>19</sub>${v_('V')}<sub>19</sub> − ${v_('W')}<sub>0</sub>${v_('V')}<sub>0</sub> + ${v_('A')}<sub>9</sub>(${v_('p')}<sub>9</sub> − ${v_('p')}<sub>0</sub>) + ${v_('A')}<sub>19</sub>(${v_('p')}<sub>19</sub> − ${v_('p')}<sub>0</sub>)`, aria: 'thrust equals the momentum of both jets minus the momentum of the air taken in, plus the pressure terms at both exits',
    n: pt => { const q = pt.perf; return `${fmtKN(q.core.mom)} + ${fmtKN(q.byp.mom)} − ${fmtKN(q.ram)} + ${trimD(q.core.pres / 1000, 1)} + ${trimD(q.byp.pres / 1000, 1)} = ${kNs(q.F)} kN`; }, a: 'Steady flow, control volume round the engine; the outside of the nacelle is not counted.' },
  { l: 4, t: 'Choking', f: `${v_('p')}<sub>t</sub>/${v_('p')}<sub>0</sub> > ((${v_('γ')}+1)/2)<sup>${v_('γ')}/(${v_('γ')}−1)</sup> ⇒ ${v_('M')}<sub>exit</sub> = 1`, aria: 'when the nozzle pressure ratio exceeds the critical value, the exit Mach number is one',
    n: pt => `Fan nozzle ${pt.perf.nprByp.toFixed(2)} against ${pt.perf.prCritByp.toFixed(2)}; core ${pt.perf.nprCore.toFixed(2)} against ${pt.perf.prCritCore.toFixed(2)}`, a: 'A plain converging nozzle; the extra pressure then pushes on the exit plane.' },
  { l: 5, t: 'The fully expanded speed', f: `${v_('V')}<sub>eq</sub> = ${v_('V')} + ${v_('A')}(${v_('p')} − ${v_('p')}<sub>0</sub>)/${v_('W')}`, aria: 'equivalent speed equals exit speed plus the pressure term divided by mass flow',
    n: pt => `Fan jet: ${fmtInt(pt.perf.V19)} m/s at the exit, ${fmtInt(pt.perf.V19e)} m/s fully expanded. The energy accounts use the second.`, a: 'Folds pressure thrust into one speed so kinetic energy and thrust use the same number.' }
];

/* ================= Energy ================= */
BT.energy = {
  html() {
    const pt = PH.at(APP.thS);
    return panelTop() + `<p class="bnote" data-b="sur2"></p>${chartSVG('energy')}<p class="bnote" data-b="esc"></p>
<div class="chips3" role="group" aria-label="Efficiencies: press one to light the bands it compares">${[['th', 'Thermal'], ['pr', 'Propulsive'], ['ov', 'Overall']].map(([k, n]) => `<button type="button" data-act="beff" data-k="${k}" aria-pressed="false"><span>${n}</span><b data-b="e${k}"></b></button>`).join('')}</div>
${tableHTML('Where the fuel power goes', ['Band', 'MW'], ['Fuel', 'Moving the air', 'Pushing the aircraft', 'Left behind in the wake', 'Hot exhaust', 'Round the shaft loop'].map(n => [n, '']))}
<p class="blive" data-b="live"></p><p class="blike">A swimmer pushing water back. Shove a little water hard and most of your effort is left swirling behind you. Shove a lot of water gently and more of it moves you.</p>${eqBlock(EN_EQ, pt, 'n')}`;
  },
  tick(p, pt) {
    const V = chartV(p, 'energy'), W = chartW(), H = chartH('energy'), q = pt.perf, e = JP.energyFlow(pt);
    const fuel = e.fuel, jet = e.thrustPower + e.wakeKE, push = e.thrustPower, wake = e.wakeKE, heat = e.exhaustHeat, loop = e.shaftHP;
    const cz = PH.k < .5 ? 'takeoff' : 'cruise', ref = PH.atCond(cz, 1).perf, k = (H - 110) / (2 * ref.powerHP + ref.fuelPower);
    const hF = Math.max(2, fuel * k), hJ = jet * k, hH = heat * k, hP = push * k, hW = wake * k, hL = Math.max(3, loop * k), hLr = ref.powerHP * k;
    const labW = W < 420 ? 150 : 172, xB = W - labW - 6, xg = Math.round(hLr / 2 + 26), xA = Math.round(xg + (xB - xg) * .56), xT = xB - Math.round(hLr / 2) - 4;
    const yG = 72 + hLr, gap = 16;
    const rib = (xa, ya, ha, xb, yb, hb) => { const xm = (xa + xb) / 2; return `M${f3(xa)},${f3(ya)}C${f3(xm)},${f3(ya)} ${f3(xm)},${f3(yb)} ${f3(xb)},${f3(yb)}L${f3(xb)},${f3(yb + hb)}C${f3(xm)},${f3(yb + hb)} ${f3(xm)},${f3(ya + ha)} ${f3(xa)},${f3(ya + ha)}Z`; };
    const lit = { th: ['f', 'j', 'jx'], pr: ['j', 'jx', 'p'], ov: ['f', 'p'] }[BN.eff] || null;
    const op = (id, o) => lit && !lit.includes(id) ? .14 : o;
    V.begin();
    /* the hot gas carries the fuel's power plus the compressor's: the turbine hands the second back, round the loop */
    const yc = yG + hL / 2, D = hL + Math.max(18, 40 * hL / hLr), xl = xg - hL / 2 - 6, ay = yc - D;
    const ld = `M${xg + 12},${f3(yc)}H${xT}V${f3(ay)}H${f3(xl)}V${f3(yc)}H${xg}`, li = Math.max(1, hL - 4);
    V.e('loop', 'path', { d: ld, class: 'hot', 'stroke-width': hL, 'stroke-linejoin': 'round', opacity: op('l', .95) });
    V.e('loopi', 'path', { d: ld, class: 'sht', 'stroke-width': li, 'stroke-linejoin': 'round' });
    V.e('loopf', 'path', { d: ld, class: 'hot', 'stroke-width': li, 'stroke-linejoin': 'round', opacity: op('l', .2) });
    [0, 1, 2].forEach(j => { const x = (xl + xT) / 2 + (j - 1) * 26; V.e('la' + j, 'path', { d: `M${f3(x + 4)},${f3(ay - 6)}l-7,6l7,6`, class: 'hot', 'stroke-width': 2.5, opacity: op('l', 1) }); });
    V.e('loopt', 'text', { x: (xl + xT) / 2, y: f3(ay - hL / 2 - 8), 'text-anchor': 'middle', class: 'tb' }, `${mwE(loop)} MW round the loop`);
    V.e('loopr', 'text', { x: xT - 8, y: f3(ay + 5), 'text-anchor': 'end', class: 'tk' }, hL > 16 && xT - xl > 330 ? 'turbine' : '');
    V.e('loopl', 'text', { x: xl + 8, y: f3(ay + 5), class: 'tk' }, hL > 16 && xT - xl > 330 ? 'compressor' : '');
    /* fuel in, from the left, under the loop's return */
    V.e('fin', 'path', { d: rib(0, yG + hL, hF, xg, yG + hL, hF), class: 'hotf', opacity: op('f', .85) });
    V.e('g', 'rect', { x: xg, y: yG, width: 12, height: hL + hF, class: 'hotf', opacity: .95, rx: 2 });
    V.e('fl', 'text', { x: 0, y: yG + hL + hF + 18, class: 'tb' }, `Fuel ${mwE(fuel)} MW`);
    /* out of the gas: moving the air, and hot exhaust */
    const yJ = yG + hL, yHe = Math.max(yJ + hJ + gap, yJ + hP + 12 + hW + gap);
    V.e('j', 'path', { d: rib(xg + 12, yJ, hJ, xA, yJ, hJ), class: 'coldf', opacity: op('j', .55) });
    V.e('h', 'path', { d: rib(xg + 12, yJ + hJ, hH, xB, yHe, hH), class: 'hotf', opacity: op('h', .3) });
    V.e('jn', 'rect', { x: xA, y: yJ, width: 8, height: Math.max(1, hJ), class: 'coldf', opacity: op('jx', .95) });
    V.e('jnl', 'text', { x: xA - 8, y: yJ + Math.max(hJ, 1) / 2 - 3, 'text-anchor': 'end', class: 'tk' }, hJ > 38 && xA - xg > 110 ? 'moving air' : '');
    V.e('jnv', 'text', { x: xA - 8, y: yJ + Math.max(hJ, 1) / 2 + 15, 'text-anchor': 'end', class: 'tk' }, hJ > 38 && xA - xg > 110 ? `${mwE(jet)} MW` : '');
    const yP = yJ, yW = yP + hP + 12;
    V.e('p', 'path', { d: rib(xA + 8, yJ, hP, xB, yP, hP), class: 'inkf', opacity: op('p', .75) });
    V.e('w', 'path', { d: rib(xA + 8, yJ + hP, hW, xB, yW, hW), class: 'coldf', opacity: op('w', .35) });
    const labs = [['p', 'Pushing the aircraft', push, yP + hP / 2], ['w', 'Left in the wake', wake, yW + hW / 2], ['h', 'Hot exhaust', heat, yHe + hH / 2]];
    let last = -1e9; labs.forEach(l => { l[3] = Math.max(l[3], last + 40); last = l[3]; });
    labs.forEach(([id, n, P, y]) => { V.e('L' + id, 'text', { x: xB + 10, y: y - 3, class: 'tb', opacity: op(id, 1) }, n); V.e('V' + id, 'text', { x: xB + 10, y: y + 15, class: 'tk' }, `${mwE(P)} MW · ${pctE(P / fuel)}%`); });
    V.end();
    BN.data.energy = { fuel, push, wake, heat, jet, eff: [q.etaThermal, q.etaProp, q.etaOverall] };
    const shown = [pctE(q.etaThermal), pctE(q.etaProp), pctE(q.etaOverall)];
    setT('[data-b=eth]', shown[0] + '%'); setT('[data-b=epr]', shown[1] + '%'); setT('[data-b=eov]', shown[2] + '%');
    $$('[data-act=beff]', p).forEach(b => b.setAttribute('aria-pressed', b.getAttribute('data-k') === BN.eff ? 'true' : 'false'));
    const live = `${mwE(fuel)} MW of fuel. ${mwE(push)} MW pushes the aircraft (${pctE(push / fuel)}%). ${mwE(wake)} MW is left as moving air behind. ${mwE(heat)} MW leaves as heat.`;
    setT('[data-b=live]', live);
    setT('[data-b=esc]', `Band widths to scale; full width is full thrust ${cz === 'takeoff' ? 'on the runway' : 'at 35,000 ft'} (${mwE(ref.fuelPower)} MW of fuel).`);
    const r = PH.atCond('takeoff', S.throttle).perf;
    setT('[data-b=sur]', PH.k < .5 ? `On the runway, holding the brakes: ${mwE(r.fuelPower)} MW in, and exactly 0% of it does useful work. Efficiency needs motion.` : `At 35,000 ft: ${mwE(fuel)} MW in, ${mwE(push)} MW out as useful work, ${pctE(q.etaOverall)}%. On the runway the same engine does exactly 0% useful work: efficiency needs motion.`);
    setT('[data-b=sur2]', `The turbines handle ${mwE(turbinePower(pt))} MW, almost as much as the fuel supplies. ${mwE(loop)} MW of it never leaves: it goes round the loop.`);
    setLabel(V, `Where the fuel's power goes. ${live} ${mwE(loop)} megawatts go round the loop from turbine to compressor. Thermal efficiency ${shown[0]}%, propulsive ${shown[1]}%, overall ${shown[2]}%.`);
    tableUpdate(p.querySelector('.btab'), [fuel, jet, push, wake, heat, loop].map((P, i) => [['Fuel', 'Moving the air', 'Pushing the aircraft', 'Left behind in the wake', 'Hot exhaust', 'Round the shaft loop'][i], mwE(P)]));
    eqsUpdate(p, EN_EQ, pt, 'n');
  }
};
const EN_EQ = [
  { l: 2, t: 'Three efficiencies', f: `${v_('η')}<sub>th</sub> = moving air / fuel, &nbsp;${v_('η')}<sub>p</sub> = pushing / moving air, &nbsp;${v_('η')}<sub>o</sub> = ${v_('η')}<sub>th</sub>${v_('η')}<sub>p</sub>`, aria: 'thermal is moving air over fuel; propulsive is pushing over moving air; overall is their product',
    n: pt => `${pctE(pt.perf.etaThermal)}% × ${pctE(pt.perf.etaProp)}% = ${pctE(pt.perf.etaOverall)}%`, a: 'Pushing = thrust × flight speed. Moving air = gain in the jets\' kinetic energy.' },
  { l: 3, t: 'Propulsive efficiency of one jet', f: `${v_('η')}<sub>p</sub> = 2 / (1 + ${v_('V')}<sub>j</sub>/${v_('V')}<sub>0</sub>)`, aria: 'propulsive efficiency equals two over one plus jet speed over flight speed',
    n: pt => { const q = pt.perf; if (q.V0 < 1) return 'Standing still, V₀ = 0, so 0%.'; return `Fan jet alone: 2/(1 + ${fmtInt(q.V19e)}/${fmtInt(q.V0)}) = ${pctE(2 / (1 + q.V19e / q.V0))}%; core alone ${pctE(2 / (1 + q.V9e / q.V0))}%; both together ${pctE(q.etaProp)}%`; }, a: 'Fully expanded jet speeds; the fuel\'s own mass ignored here, counted in the model.' },
  { l: 5, t: 'The best split between the two jets', f: `${v_('V')}<sub>19</sub>/${v_('V')}<sub>9</sub> = ${v_('η')}<sub>fan</sub> × ${v_('η')}<sub>LPT</sub>`, aria: 'the best ratio of fan jet speed to core jet speed equals fan efficiency times low pressure turbine efficiency',
    n: pt => `Now ${pt.perf.velRatio.toFixed(2)}; the ideal ${(pt.p.eFan * pt.p.eLPT).toFixed(2)}`, a: 'Every joule moved from core jet to fan jet loses the turbine and fan losses on the way.' }
];

/* ================= Blades ================= */
BT.blades = {
  html() {
    const pt = PH.at(APP.thS);
    return panelTop() + `<div class="btools"><div class="seg" role="group" aria-label="Blade row"><button type="button" data-act="brow" data-v="fan" aria-pressed="${BN.row === 'fan'}">Fan blade</button><button type="button" data-act="brow" data-v="hpt" aria-pressed="${BN.row === 'hpt'}">First turbine blade</button></div><label class="bchk"><input type="checkbox" data-bchg="units"${engU() ? ' checked' : ''}>Engineer units</label></div>
<div class="bsl wspan"${BN.row === 'fan' ? '' : ' hidden'}><label for="bspan">Where</label><input id="bspan" type="range" min="0" max="100" step="5" value="${Math.round(BN.span * 100)}" data-bin="span" aria-valuetext="${spanWord(BN.span)}"><svg class="bdisc" viewBox="-40 -40 80 80" width="56" height="56" aria-hidden="true"><circle r="36" class="ax"/><circle r="11" class="tile"/><path data-b="dsc" d="" class="hot" stroke-width="3"/></svg></div>
<div class="brow"><span class="lamp" data-b="ss"><i></i><span data-b="sst">Supersonic here</span></span><span class="bnote" data-b="mt" style="margin:0"></span></div>
${chartSVG('blades')}${tableHTML('Velocity triangles', ['Speed', 'Entry', 'Exit'], ['Blade speed U, m/s', 'Air speed C, m/s', 'What the blade feels W, m/s', 'Angle of W from the axis'].map(n => [n, '', '']))}
<p class="blive" data-b="live"></p><p class="bnote" data-b="sur2"></p><p class="blike">Running in rain. The rain falls straight down, but you feel it coming at your face: what matters to the blade is the wind it feels, not the wind there is.</p>${eqBlock(BL_EQ, pt, 'b')}
<p class="bnote">Blade speeds and air speeds come from the cycle and the engine's size. Angles between rows are typical values, not this engine's design.</p>`;
  },
  tick(p, pt) {
    const V = chartV(p, 'blades'), W = chartW(), H = chartH('blades'), fan = BN.row === 'fan';
    const sp = $('.wspan', p); if (sp) sp.hidden = !fan;
    $$('[data-act=brow]', p).forEach(b => b.setAttribute('aria-pressed', b.getAttribute('data-v') === BN.row ? 'true' : 'false'));
    const tr = JP.triangles(pt, BN.span), t = fan ? tr.fan : tr.hpt, eng = engU();
    /* entry and exit vectors as (axial, tangential); flow runs down the page, the blade moves to the right */
    const vecs = (t, fan) => { const C1t = fan ? 0 : t.C1 * Math.sin(72 * Math.PI / 180), C2t = fan ? t.dCt : C1t - t.dCt; return { U: t.U, C1: [t.Cx, C1t], C2: [t.Cx, C2t], W1: [t.Cx, C1t - t.U], W2: [t.Cx, C2t - t.U] }; };
    const v = vecs(t, fan), U = v.U, C1 = v.C1, C2 = v.C2, W1 = v.W1, W2 = v.W2;
    const sc = BN['tri' + BN.row] || (BN['tri' + BN.row] = (() => {
      let up = 1, dn = 1, ax = 1;
      [0, .35, .7, 1].forEach(sp => { const r = JP.triangles(PH.ref, sp), q = vecs(fan ? r.fan : r.hpt, fan); [q.C1, q.C2, q.W1, q.W2].forEach(x => { up = Math.max(up, x[1]); dn = Math.max(dn, -x[1]); ax = Math.max(ax, x[0]); }); });
      return { up, dn, ax };
    })());
    const lm = 92, s = Math.min((W - lm - 70) / (sc.up + sc.dn), (H - 130) / (2 * sc.ax)), ox = lm + sc.dn * s;
    const yE = 26, yL = Math.round(H / 2) + 26;
    const P = (o, q) => [o[0] + q[1] * s, o[1] + q[0] * s];
    V.begin();
    const tri = (o, C, Wv, sfx, nm) => {
      const pc = P(o, C), pw = P(o, Wv), au = arrowD(pw[0], pw[1], pc[0], pc[1], 11), ac = arrowD(o[0], o[1], pc[0], pc[1], 11), aw = arrowD(o[0], o[1], pw[0], pw[1], 11);
      V.e('ax' + sfx, 'path', { d: `M${f3(o[0])},${f3(o[1])}v${f3(C[0] * s + 8)}`, class: 'ax', 'stroke-dasharray': '2 3' });
      V.e('wl' + sfx, 'path', { d: aw.line, class: 'hot', 'stroke-width': 3 }); V.e('wh' + sfx, 'path', { d: aw.head, class: 'hotf' });
      V.e('cl' + sfx, 'path', { d: ac.line, class: 'ink', 'stroke-width': 3 }); V.e('ch' + sfx, 'path', { d: ac.head, class: 'inkf' });
      V.e('ul' + sfx, 'path', { d: au.line, class: 'cold', 'stroke-width': 3 }); V.e('uh' + sfx, 'path', { d: au.head, class: 'coldf' });
      const cT = eng ? `C ${fmtInt(Math.hypot(C[0], C[1]))}` : `air ${fmtInt(Math.hypot(C[0], C[1]))}`, wT = eng ? `W ${fmtInt(Math.hypot(Wv[0], Wv[1]))}` : `feels ${fmtInt(Math.hypot(Wv[0], Wv[1]))}`;
      V.e('tL' + sfx, 'text', { x: f3(pw[0] - 10), y: pw[1] + 5, 'text-anchor': 'end', class: 'tk' }, wT);
      V.e('tR' + sfx, 'text', { x: f3(pc[0] + 10), y: pc[1] + 5, class: 'tb' }, cT);
      V.e('tu' + sfx, 'text', { x: (pw[0] + pc[0]) / 2, y: pc[1] + 20, 'text-anchor': 'middle', class: 'tk' }, eng ? `U ${fmtInt(U)}` : `blade ${fmtInt(U)}`);
      V.e('tt' + sfx, 'text', { x: 0, y: o[1] + 4, class: 'tb' }, nm);
      return { pc, pw };
    };
    const a = tri([ox, yE], C1, W1, '1', 'In'), b = tri([ox, yL], C2, W2, '2', 'Out');
    /* the blade row between, cambered from the entry W to the exit W */
    const dir = q => { const L = Math.hypot(q[0], q[1]); return [q[1] / L, q[0] / L]; };
    const d1 = dir(W1), d2 = dir(W2), by = (yE + sc.ax * s + yL) / 2 + 4, L = Math.min(56, (yL - yE - sc.ax * s) * .9);
    for (let k = -2; k <= 2; k++) {
      const cx = (W + 120) / 2 + k * 64, le = [cx - (d1[0] + d2[0]) * L / 4, by - (d1[1] + d2[1]) * L / 4], c = [le[0] + d1[0] * L / 2, le[1] + d1[1] * L / 2], te = [c[0] + d2[0] * L / 2, c[1] + d2[1] * L / 2];
      V.e('bl' + k, 'path', { d: `M${f3(le[0])},${f3(le[1])}Q${f3(c[0])},${f3(c[1])} ${f3(te[0])},${f3(te[1])}`, class: 'ink', 'stroke-width': k ? 5 : 7, 'stroke-linecap': 'round', opacity: k ? .22 : .55 });
    }
    V.e('bm', 'path', { d: `M0,${f3(by + 8)}h44`, class: 'cold', 'stroke-width': 2 }); V.e('bmh', 'path', { d: `M48,${f3(by + 8)}l-9,-5v10z`, class: 'coldf' });
    V.e('bmt', 'text', { x: 0, y: f3(by - 6), class: 'tk' }, 'blade moves');
    V.end();
    BN.data.blades = { U, s, close: [a, b].map(x => Math.hypot(x.pw[0] + U * s - x.pc[0], x.pw[1] - x.pc[1])) };
    const disc = p.querySelector('[data-b=dsc]'); if (disc) { const r = 11 + 25 * BN.span; disc.setAttribute('d', `M${f3(-r * .7)},${f3(-r * .7)}A${f3(r)},${f3(r)} 0 0 1 ${f3(r * .7)},${f3(-r * .7)}`); }
    const Mr = fan ? t.Mrel : null, ss = p.querySelector('[data-b=ss]');
    if (ss) { ss.hidden = !fan; ss.classList.toggle('on', fan && Mr > 1); ss.setAttribute('aria-label', fan ? `${Mr > 1 ? 'Supersonic' : 'Subsonic'} at this radius, Mach ${Mr.toFixed(2)}` : ''); }
    setT('[data-b=sst]', fan ? (Mr > 1 ? `Supersonic here, Mach ${Mr.toFixed(2)}` : `Subsonic here, Mach ${Mr.toFixed(2)}`) : '');
    setT('[data-b=mt]', fan ? `tip Mach ${t.MrelTip.toFixed(2)}` : `the blade feels ${fmtInt(t.TrelDrop)} °C less`);
    const b1 = Math.abs(Math.atan2(W1[1], W1[0]) * 180 / Math.PI), b2 = Math.abs(Math.atan2(W2[1], W2[0]) * 180 / Math.PI);
    const live = fan ? `${spanWord(BN.span)}: the blade moves at ${fmtInt(U)} m/s, the air arrives at ${fmtInt(t.Cx)} m/s, so the blade feels ${fmtInt(t.W1)} m/s at ${Math.round(b1)}° from the axis. It turns the air by ${Math.round(Math.abs(b1 - b2))}°.`
      : `The gas leaves the vanes at ${fmtInt(t.C1)} m/s; the blade, moving at ${fmtInt(U)} m/s, feels only ${fmtInt(t.W1)} m/s and turns it through ${Math.round(Math.abs(t.beta1) + Math.abs(t.beta2))}°.`;
    setT('[data-b=live]', live);
    if (fan) {
      const to = JP.triangles(PH.atCond(pt.condId || 'takeoff', 1), BN.span).fan, id = JP.triangles(PH.atCond(pt.condId || 'takeoff', 0), BN.span).fan;
      setT('[data-b=sur]', `At the tip the blade meets the air at Mach ${t.MrelTip.toFixed(2)}, though the air itself comes in at only Mach ${t.Mx.toFixed(2)}: the blade's own speed does the rest. That is why the blade is twisted: the root and the tip see the air from very different directions.`);
      setT('[data-b=sur2]', `Pull back to idle: the air slows more than the blade does, so it arrives at a steeper angle (${Math.round(to.beta1)}° from the axis becomes ${Math.round(id.beta1)}°). Too steep and the flow breaks away. This is a stall, and it is why real engines open bleed valves at low power.`);
    } else {
      setT('[data-b=sur]', `The blade feels gas ${fmtInt(t.TrelDrop)} °C cooler than the fixed vane in front of it, simply because it is running away.`);
      setT('[data-b=sur2]', `It takes ${(t.U * t.dCt / 1000).toFixed(0)} kJ from every kilogram of gas: ${t.psi.toFixed(2)} times U², a heavy load for one row.`);
    }
    setLabel(V, `Velocity triangles for the ${fan ? 'fan blade, ' + spanWord(BN.span).toLowerCase() : 'first turbine blade'}. Blade speed ${fmtInt(U)} metres a second. Entering: air ${fmtInt(Math.hypot(...C1))}, felt by the blade ${fmtInt(Math.hypot(...W1))} at ${Math.round(b1)} degrees. Leaving: air ${fmtInt(Math.hypot(...C2))}, felt ${fmtInt(Math.hypot(...W2))} at ${Math.round(b2)} degrees.`);
    tableUpdate(p.querySelector('.btab'), [['Blade speed U, m/s', fmtInt(U), fmtInt(U)], ['Air speed C, m/s', fmtInt(Math.hypot(...C1)), fmtInt(Math.hypot(...C2))], ['What the blade feels W, m/s', fmtInt(Math.hypot(...W1)), fmtInt(Math.hypot(...W2))], ['Angle of W from the axis', Math.round(b1) + '°', Math.round(b2) + '°']]);
    eqsUpdate(p, BL_EQ, pt, 'b');
  }
};
const BL_EQ = [
  { l: 3, t: 'What the blade feels', f: `${v_('W')}⃗ = ${v_('C')}⃗ − ${v_('U')}⃗`, aria: 'the relative velocity vector equals the absolute velocity vector minus the blade velocity vector',
    n: pt => { const t = JP.triangles(pt, BN.span)[BN.row]; return `Entering: √(${fmtInt(t.Cx)}² + ${fmtInt(BN.row === 'fan' ? t.U : Math.abs(t.C1 * Math.sin(1.2566) - t.U))}²) = ${fmtInt(t.W1)} m/s`; }, a: 'Vectors at one radius, in the plane of the blade row.' },
  { l: 4, t: "Euler's turbine equation", f: `Δ${v_('h')} = ${v_('U')} (${v_('C')}<sub>θ2</sub> − ${v_('C')}<sub>θ1</sub>)`, aria: 'work per kilogram equals blade speed times the change in swirl speed',
    n: pt => { const t = JP.triangles(pt, BN.span)[BN.row]; return `${fmtInt(t.U)} m/s × ${fmtInt(t.dCt)} m/s = ${(t.U * t.dCt / 1000).toFixed(1)} kJ/kg`; }, a: 'Fan: work for the fan stream spread evenly over the span. Turbine: one of two equal stages.' },
  { l: 5, t: 'Flow and loading coefficients', f: `${v_('φ')} = ${v_('C')}<sub>x</sub>/${v_('U')}, &nbsp;${v_('ψ')} = Δ${v_('h')}/${v_('U')}<sup>2</sup>, &nbsp;${v_('T')}<sub>t,rel</sub> = ${v_('T')}<sub>t</sub> − (${v_('C')}<sup>2</sup> − ${v_('W')}<sup>2</sup>)/2${v_('c')}<sub>p</sub>`, aria: 'flow coefficient equals axial speed over blade speed; loading coefficient equals work over blade speed squared; relative total temperature',
    n: pt => { const t = JP.triangles(pt, BN.span); return `Fan here: φ ${t.fan.phi.toFixed(2)}, ψ ${t.fan.psi.toFixed(2)}. Turbine: ψ ${t.hpt.psi.toFixed(2)}, and it feels ${fmtInt(t.hpt.TrelDrop)} K less.`; }, a: 'Mean-line values; real blades vary these along the span on purpose.' }
];
