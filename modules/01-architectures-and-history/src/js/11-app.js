/* ================================================================
   11 the app: dial and lever animation, navigation, actions,
   picking, intro, 3D boot and fallback, the frame loop
   ================================================================ */
const SC = { scene: null, cam: null, canvas: null, controls: null };
const SEC = { key: '', on: true };

/* ---------- dial and lever ---------- */
function setDial(s, o) {
  o = o || {}; s = clamp(+s || 0, 0, 8);
  const dur = o.animate == null ? 0 : (S.reducedMotion || STILL ? 0 : o.animate);
  if (!dur || APP.mode === 'boot' && !E.built && !o.force) { APP.dial = null; S.s = s; markDirty(); return; }
  APP.dial = { from: S.s, to: s, t0: now(), dur };
}
function setMach(M, o) {
  o = o || {}; M = clamp(+M || 0, 0, 8);
  const dur = o.animate == null ? 0 : (S.reducedMotion || STILL ? 0 : o.animate);
  if (!dur) { APP.machA = null; S.mach = M; markDirty(); return; }
  APP.machA = { from: S.mach, to: M, t0: now(), dur };
}
const DIRTY = { all: true };
function markDirty() { DIRTY.all = true; }
function animStep() {
  let moving = false;
  if (APP.dial) { const a = APP.dial, k = clamp((now() - a.t0) / a.dur, 0, 1); S.s = lerp(a.from, a.to, easeIO(k)); if (k >= 1) { S.s = a.to; APP.dial = null; } moving = true; markDirty(); }
  if (APP.machA) { const a = APP.machA, k = clamp((now() - a.t0) / a.dur, 0, 1); S.mach = lerp(a.from, a.to, easeIO(k)); if (k >= 1) { S.mach = a.to; APP.machA = null; } moving = true; markDirty(); }
  return moving;
}
/* user moved the dial: swap models end, studio predict state follows */
function userDial(s, o) {
  if (S.swap && !(S.stage === 'lesson' && PATH[S.lesson] === 'a9')) endSwap();
  else if (S.swap) endSwap();
  setDial(s, o);
}
function endSwap() { S.swap = null; const g = $('#gl'); if (g && !S.reducedMotion) { g.classList.add('flash'); setTimeout(() => g.classList.remove('flash'), 350); } markDirty(); flyTo(800); }

/* ---------- learned and navigation ---------- */
function setLearned(id, on) {
  const ok = setLearnedId(id, on);
  updateProgressUI();
  if (ok && on) { const n = nextLesson(); const t = n === 'studio' ? 'The Studio' : n === 'tree' ? 'Back to the knowledge tree' : LT(n).title; showNudge(`Learned. Next: <button type="button" class="lnk" data-act="carry">${esc(t)}</button>`); }
  if (S.notebook) renderSheet(true);
  renderCaption();
  return ok;
}
function go(i, o) {
  o = o || {};
  if (typeof i === 'string') i = i === 'studio' ? 13 : i === 'free' ? null : PATH.indexOf(i);
  endIntro(true);
  if (i == null || i < 0) { S.stage = 'free'; S.lesson = null; S.step = 0; APP.lit = null; APP.predict = false; S.swap = null; S.rail = 'family'; EXPL.target = S.exploded ? 1 : 0; renderRailNodes(); renderCaption(); flyTo(900); return S; }
  if (i >= 13) { studioEnter(o.mission || null); renderRailNodes(); return S; }
  const id = PATH[i], prevRail = S.rail;
  S.stage = 'lesson'; S.lesson = i; S.step = 0; APP.lit = null; APP.predict = false; S.dim = 0;
  setPos(i); chReset(id);
  lessonArrive(i, o.step || 0);
  if (o.step) { S.step = o.step; stepCfg(o.step); }
  if (S.rail !== prevRail || S.rail === 'time') renderRailNodes();
  if (!o.keepSheet && S.notebook && !(id === 'a10' && S.notebook.view === 'compare')) closeNotebook();
  if (id === 'a10' && o.openCompare !== false && !o.keepSheet) openNotebook({ view: 'compare' });
  renderCaption(); ctxPill(); flyTo(1100); markDirty();
  return S;
}
function goStep(k) {
  const id = PATH[S.lesson], L = LES[id]; if (!L || !L.steps) return;
  k = clamp(k, 0, L.steps.length - 1); S.step = k;
  stepCfg(k);
  if (id === 'a11') { A11W.lay = ['one', 'two', 'three', 'gear'][k] || A11W.lay; a11Update(); }
  if (id === 'a13') G13.stage(CH.d);
  renderRailNodes(); renderCaption(); ctxPill(); flyTo(900); markDirty();
}
function next() {
  if (S.stage === 'intro') { go(0); return S; }
  if (S.stage !== 'lesson') { go(nextLessonIdx() >= 13 ? 13 : nextLessonIdx()); return S; }
  if (S.lesson === 13) { if (ST.state === 'verdict' && studioDone()) finishModule(); return S; }
  const L = LES[PATH[S.lesson]];
  if (L && L.steps && S.step < L.steps.length - 1) goStep(S.step + 1);
  else go(S.lesson + 1);
  return S;
}
function prev() {
  if (S.stage !== 'lesson') return S;
  if (S.lesson === 13) { go(12); return S; }
  if (S.step > 0) goStep(S.step - 1);
  else if (S.lesson > 0) go(S.lesson - 1); else go(null);
  return S;
}
function finishModule() {
  S.stage = 'finish'; S.lesson = null; POS = 'done'; store.set('jet-arch-pos', 'done');
  APP.predict = false; closeNotebook(); renderCaption(); flyTo(900);
}
function resetView() { CAM.user = false; if (SC.controls) SC.controls.enabled = true; flyTo(800); $('#rst').classList.remove('show'); }
function toggle(k, v) {
  if (k === 'explode') { S.exploded = v == null ? !S.exploded : !!v; EXPL.target = S.exploded ? 1 : 0; flyTo(900); }
  else if (k === 'heat') S.heat = v == null ? !S.heat : !!v;
  else if (k === 'stations') { S.stations = v == null ? !S.stations : !!v; if (!S.stations) S.selPin = null; }
  else if (k === 'spools') S.spools = v == null ? !S.spools : !!v;
  else if (k === 'reheat') { S.reheat = v == null ? !S.reheat : !!v; APP_RH.target = S.reheat ? 1 : 0; flyTo(900); }
  syncButtons(); markDirty(); ctxPill(); updateReadoutsNow(); updateChal();
  if ($('#ctlPop').classList.contains('open')) toggleCtl(true);
}
function syncButtons() {
  $('#xplBtn').setAttribute('aria-pressed', S.exploded); $('#heatBtn').setAttribute('aria-pressed', S.heat); $('#stBtn').setAttribute('aria-pressed', S.stations);
  $('#stBtn').style.display = S.depth >= 2 || APP.a3seen ? '' : 'none';
  const a = $('#app'); a.classList.toggle('exploded', S.exploded); a.classList.toggle('heat', S.heat); a.classList.toggle('predict', !!APP.predict);
}

/* ---------- actions (event delegation on data-act) ---------- */
const STUDIO_ACTS = ['sbrief', 'schoose', 'sfit', 'sreason', 'sfly', 'sskip', 'sopt', 'sboard', 'sboardopen', 'sretry', 'sbar', 'sverdictopen', 'shelp', 'sfinish'];
function act(a, v, el) {
  if (STUDIO_ACTS.includes(a)) { if (!(S.stage === 'lesson' && S.lesson === 13)) studioEnter(null); studioAct(a, v); syncButtons(); return; }
  const d = CH.d;
  switch (a) {
    case 'start': go(0); break;
    case 'play': endIntro(true); S.stage = 'free'; S.lesson = null; closeNotebook(); renderCaption(); pulseHandle(); break;
    case 'carry': { const n = nextLessonIdx(); hideNudge(); if (n >= 14) { closeNotebook(); go(null); } else go(n); break; }
    case 'path': if (S.search) closeSearch(); openNotebook({ view: 'path' }); break;
    case 'studio': go(13); break;
    case 'next': next(); break;
    case 'prev': prev(); break;
    case 'step': goStep(+v); break;
    case 'openLesson': openNotebook({ view: 'lesson', id: PATH[S.lesson] }); break;
    case 'putback': lessonArrive(S.lesson, S.step); flyTo(900); renderCaption(); break;
    case 'more': openMore(el); break;
    case 'core': S.core = v; markDirty(); updateReadoutsNow(); { const p = $('#morePop'); if (p.classList.contains('open')) p.innerHTML = moreHTML(); if ($('#ctlPop').classList.contains('open')) toggleCtl(true); } break;
    case 'explode': case 'heat': case 'stations': toggle(a); break;
    case 'reset': resetView(); toggleCtl(false); break;
    case 'reheat': toggle('reheat'); break;
    case 'reheatset': toggle('reheat', v === '1'); renderCaption(); break;
    case 'hookmore': { const c = $('#cap'), h = $('#hook'); const on = !c.classList.contains('hookopen'); c.classList.toggle('hookopen', on); if (h) h.classList.toggle('open', on); el.setAttribute('aria-expanded', on); el.textContent = on ? 'less' : 'more'; if (!on) fitCaption(); computeSafe(); break; }
    case 'load': { const L = ['rotor', 'generator', 'ship']; S.load = L[(L.indexOf(S.load) + 1) % 3]; markDirty(); ctxPill(); flyTo(900); break; }
    case 'ignite': S.ignite = true; ctxPill(); renderCaption(); break;
    case 'family': S.rail = 'family'; renderRailNodes(); ctxPill(); break;
    case 'pulse': S.swap = S.swap === 'pulsejet' ? null : 'pulsejet'; markDirty(); flyTo(900); renderCaption(); break;
    case 'a2chip': {
      const need = ['Suck', 'Squeeze', 'Burn', 'Turn the shaft', 'Blow']; d.order = d.order || [];
      if (need[d.order.length] === v) { d.order.push(v); d.pulse = null; } else { d.pulse = d.order.length; d.wrong = v; }
      renderCaption(); break;
    }
    case 'a9dec': { const dc = TL_DEC.find(x => x.at === S.step); if (dc && TL.dec[dc.year] == null) TL.dec[dc.year] = +v; renderCaption(); break; }
    case 'a11lay': A11W.lay = v; goStep(['one', 'two', 'three', 'gear'].indexOf(v)); a11Update(); renderCaption(); break;
    case 'a11ratio': A11W.ratio = +v; a11Update(); renderCaption(); break;
    case 'a8up': case 'a8dn': { const i = +v, j = a === 'a8up' ? i - 1 : i + 1, o = A8W.order; if (j >= 0 && j < o.length) { const t = o[i]; o[i] = o[j]; o[j] = t; } d.rankMsg = ''; renderCaption(); break; }
    case 'a8check': {
      const right = ['Keep one main engine idling', 'Run the APU', "Plug into the airport's power and air"];
      if (A8W.order.every((x, i) => x === right[i])) { d.rankOK = 1; const c = a8Calc(); d.eta = c.eta; d.Tex = c.Tex; }
      else d.rankMsg = 'Not quite. A main engine is built to push an airliner; idling, it burns about three times what the little APU does.';
      renderCaption(); break;
    }
    case 'a8boil': A8W.boil = !A8W.boil; { const c = a8Calc(); d.eta = c.eta; d.Tex = c.Tex; } renderCaption(); break;
    case 'g13': G13.answer(d, v); break;
    case 'g13m': {
      const order = d.mo || (d.mo = [2, 0, 3, 1]), m = G13.MYS[order[d.mi || 0]]; if (!m) break;
      if (m[1] === v) { d.mi = (d.mi || 0) + 1; d.mmsg = `${ico('tick').replace('class="ico"', 'class="ico" style="width:16px;height:16px;vertical-align:-3px"')} ${esc(m[2])}`; }
      else d.mmsg = `Not quite: look for the ${m[0] <= 1 ? 'propeller' : m[0] === 6 ? 'missing bypass duct' : m[0] === 3 ? 'gearbox' : 'long jet pipe'}.`;
      renderCaption(); break;
    }
    case 'go': if (S.search) closeSearch(); if (S.notebook && LAY.cls !== 'wide') closeNotebook(); go(+v, { keepSheet: LAY.cls === 'wide' && S.notebook && S.notebook.view === 'path' }); break;
    case 'nblesson': openNotebook({ view: 'lesson', id: v }); break;
    case 'part': { NB.part = v; const el2 = $('#part-' + v); if (el2) $('#shb').scrollTo({ top: el2.offsetTop - 60, behavior: S.reducedMotion ? 'auto' : 'smooth' }); $$('.subnav button').forEach(b => b.toggleAttribute('aria-current', b.dataset.v === v)); break; }
    case 'unfold': NB.open[v] = true; renderSheet(true); break;
    case 'depth': S.depth = clamp(+v, 1, 5); store.set('jet-arch-depth', String(S.depth)); syncButtons(); renderSheet(true); break;
    case 'answer': { const [id, qi, k] = String(v).split('|'); answerQ(id, +qi, +k); renderSheet(true); break; }
    case 'qnext': NB.qi[v] = (NB.qi[v] || 0) + 1; renderSheet(true); break;
    case 'qgo': { const id = S.notebook && S.notebook.id; if (id) { NB.qi[id] = +v; renderSheet(true); } break; }
    case 'learn': setLearned(v, !isLearned(v)); break;
    case 'nbprev': case 'nbnext': { const id = S.notebook && S.notebook.id, i = PATH.indexOf(id) + (a === 'nbprev' ? -1 : 1); if (i >= 0 && i < 13) openNotebook({ view: 'lesson', id: PATH[i] }); else if (i === 13) openNotebook({ view: 'studio' }); break; }
    case 'seeit': case 'doit': { const i = PATH.indexOf(v); if (S.lesson !== i || S.stage !== 'lesson') go(i, { openCompare: false }); if (LAY.cls === 'phone') peekSheet(); else closeNotebook(); break; }
    case 'peek': if (LAY.cls === 'phone') peekSheet(); else closeNotebook(); break;
    case 'exrow': NB.open['ex' + v] = !NB.open['ex' + v]; renderSheet(true); break;
    case 'open': openRoute(v); break;
    case 'cgrp': CMP.grp = v; renderSheet(true); break;
    case 'cq': CMP.q = +v; CMP.x = QCH[+v][1]; CMP.y = QCH[+v][2]; renderSheet(true); break;
    case 'csel': if (CMP.picking) { CMP.with = v === CMP.sel ? null : v; CMP.picking = false; } else { CMP.sel = v; a10Pick(v); if (S.stage === 'lesson' && PATH[S.lesson] === 'a10') { updateChal(); renderCaption(); } if (ENG[v] && !(S.stage === 'lesson' && S.lesson === 13)) userDial(nearestS(ENG[v]), { animate: 900 }); } renderSheet(true); break;
    case 'cshow': { const e = ENG[v]; if (e) { userDial(nearestS(e), { animate: 900 }); if (LAY.cls === 'phone') peekSheet(); else if (LAY.cls === 'pane') closeNotebook(); } break; }
    case 'cwith': if (CMP.with) { CMP.with = null; CMP.picking = false; } else CMP.picking = !CMP.picking; renderSheet(true); break;
    case 'ctable': CMP.table = !CMP.table; renderSheet(true); break;
    default: break;
  }
  syncButtons();
}
function openRoute(v) {
  const [k, a, b] = String(v).split(':');
  if (k === 'path') openNotebook({ view: 'path' });
  else if (k === 'lesson') openNotebook({ view: 'lesson', id: a, part: b || null });
  else if (k === 'compare') { if (a && ENG[a]) CMP.sel = a; openNotebook({ view: 'compare' }); }
  else if (k === 'studio') { go(13, { mission: a || null }); if (!a) openNotebook({ view: 'studio' }); }
}
function peekSheet() { const sh = $('#sheet'); sh.classList.add('peek'); APP.peek = true; computeSafe(); flyTo(700); }
function unpeek() { $('#sheet').classList.remove('peek'); APP.peek = false; }
function hideNudge() { $('#nudge').classList.remove('on'); }
function pulseHandle() { const h = $('#handle'); if (S.reducedMotion) return; h.classList.remove('pulse'); void h.offsetWidth; h.classList.add('pulse'); setTimeout(() => h.classList.remove('pulse'), 700); }

/* ---------- picking: analytic, on the cut plane (no THREE needed) ---------- */
const PART_GRP = { propulsor: 'gFan', gearbox: 'gGear', compressor: 'gHPC', combustor: 'gComb', hpTurbine: 'gHPT', lpTurbine: 'gLPT', nozzle: 'gNozzle', afterburner: 'gAB', flameHolder: 'gAB', spike: 'gRam', load: 'gLoad' };
function stMap(s) { const o = {}; stationAnchors(s).forEach(a => o[a.id] = a.x); return o; }
function partAt(x, r, s) {
  profileAt(s);
  const k = Math.round(s), a = stMap(s), b = boundsAt(s, { load: s < .5 ? S.load : null, long: ab5(s) > .5 });
  if (r > Math.max(b.R, 1.2) * 1.08 || x < b.xmin - .3 || x > b.xmax + .4) { if (!(k === 0 && x < b.xmin && x > -8)) return null; }
  const x2 = a['2'] != null ? a['2'] : -3, x3 = a['3'] != null ? a['3'] : -.15, x4 = a['4'] != null ? a['4'] : 1, x5 = a['5'] != null ? a['5'] : 2.7, x9 = a['9'] != null ? a['9'] : 3.3;
  if (k >= 7) {
    if (x < (a['1'] != null ? a['1'] : -3)) return 'spike';
    if (x < x4 - .9) return 'intake';
    if (x < x4) return k === 7 ? 'flameHolder' : 'combustor';
    return 'nozzle';
  }
  if (k === 0 && x < x2 - .7) return 'load';
  const G = gearAt(s); if (G.pres > .5 && x >= G.x0 - .12 && x <= G.x1 + .12 && r < .75) return 'gearbox';
  const coreR = radiusAt('coreCowlOut', clamp(x, -3.9, 3)) || 1;
  if ((k === 1 || k === 2) && r > Math.max(coreR, 1.0) + .12 && x < 0) return 'propulsor';
  if (k >= 3 && k <= 5 && x >= x2 - .25 && x <= x2 + .75) return 'propulsor';
  if (k >= 3 && k <= 5 && x > x2 + .75 && r > coreR + .03) return 'bypassDuct';
  if (x < x2) return 'intake';
  if (x < x3) return 'compressor';
  if (x < x4) return 'combustor';
  if (a['45'] != null) { if (x < a['45']) return 'hpTurbine'; if (x < x5) return 'lpTurbine'; }
  else { if (x < x4 + (x5 - x4) * .45) return 'hpTurbine'; if (x < x5) return 'lpTurbine'; }
  if (k === 5 && a['7'] != null && x < a['7']) return x < x5 + 1.2 ? 'flameHolder' : 'afterburner';
  if (x <= x9 + .25) return 'nozzle';
  return null;
}
function partAnchor(part, s) {
  profileAt(s);
  const k = Math.round(s), a = stMap(s);
  const x2 = a['2'] != null ? a['2'] : -3, x3 = a['3'] != null ? a['3'] : -.15, x4 = a['4'] != null ? a['4'] : 1, x5 = a['5'] != null ? a['5'] : 2.7, x9 = a['9'] != null ? a['9'] : 3.3;
  const mid = (x0, x1) => (x0 + x1) / 2, rin = x => { const ri = innerAt(x), ro = radiusAt('coreOuter', x); return (ri + ro) / 2; };
  let x, r;
  if (part === 'propulsor') { const H = heroAt(s, 0); x = k >= 3 && k <= 5 ? x2 + .25 : (k === 6 ? x2 + .2 : x2 - .4); r = k >= 3 && k <= 5 ? Math.max(.7, .55 * H.tip * H.scale) : k <= 2 ? 1.6 : rin(x); }
  else if (part === 'gearbox') { const G = gearAt(s); x = mid(G.x0, G.x1); r = .25; }
  else if (part === 'compressor') { x = mid(a['25'] != null ? a['25'] : x2, x3); r = rin(x); }
  else if (part === 'combustor') { x = k >= 7 ? x4 - .4 : mid(x3, x4); r = k >= 7 ? .45 : rin(x); }
  else if (part === 'hpTurbine') { x = a['45'] != null ? mid(x4, a['45']) : x4 + (x5 - x4) * .22; r = rin(x); }
  else if (part === 'lpTurbine') { x = a['45'] != null ? mid(a['45'], x5) : x4 + (x5 - x4) * .72; r = rin(x); }
  else if (part === 'flameHolder') { x = k >= 7 ? x4 - .4 : x5 + .7; r = .4; }
  else if (part === 'afterburner') { x = mid(x5, a['7'] || x9); r = .3; }
  else if (part === 'nozzle') { x = a['7'] != null ? mid(a['7'], x9) + .1 : mid(Math.max(x5, x4), x9) + .2; r = .3; }
  else if (part === 'spike') { x = (a['1'] || -3) - .6; r = .2; }
  else if (part === 'intake') { x = x2 - .5; r = .6; }
  else if (part === 'load') { x = x2 - 1.8; r = .5; }
  else return null;
  return { x, r };
}
function explodeK() { return S.webgl ? EXPL.k : (S.exploded ? 1 : 0); }
function worldAtClient(cx, cy) {
  const app = $('#app').getBoundingClientRect(); const sx = cx - app.left, sy = cy - app.top;
  if (S.webgl && CAM.cur) {
    const ray = rayC(CAM.cur, sx, sy, LAY.W, LAY.H); if (Math.abs(ray.d[2]) < 1e-6) return null;
    const t = -ray.o[2] / ray.d[2]; if (t < 0) return null;
    return { x: ray.o[0] + t * ray.d[0], r: Math.abs(ray.o[1] + t * ray.d[1]) };
  }
  const svg = $('#sec'); const vb = (svg.getAttribute('viewBox') || '0 0 1 1').split(' ').map(Number);
  const r = svg.getBoundingClientRect(); const sc = Math.min(r.width / vb[2], r.height / vb[3]);
  const ox = r.left + (r.width - vb[2] * sc) / 2, oy = r.top + (r.height - vb[3] * sc) / 2;
  const X = vb[0] + (cx - ox) / sc, Y = vb[1] + (cy - oy) / sc;
  return { x: X, r: Math.abs(Y) };
}
function pickWorld(x, r, s) {
  const k = explodeK();
  if (k < .05) return partAt(x, r, s);
  const off = explodeOffsets(s);
  for (const p of ['propulsor', 'gearbox', 'compressor', 'combustor', 'hpTurbine', 'lpTurbine', 'flameHolder', 'afterburner', 'nozzle', 'spike', 'load']) {
    const g = PART_GRP[p], dx = (off[g] || 0) * k;
    const cand = partAt(x - dx, r, s);
    if (cand === p || (p === 'compressor' && cand === 'compressor')) return p;
    if (p === 'compressor') { const c2 = partAt(x - (off.gBooster || 0) * k, r, s); if (c2 === 'compressor') return 'compressor'; }
  }
  return partAt(x, r, s);
}
function pickAtClient(cx, cy) { const w = worldAtClient(cx, cy); return w ? pickWorld(w.x, w.r, S.s) : null; }
function anchorScreen(part, s) {
  const a = partAnchor(part, s); if (!a) return null;
  const k = explodeK(), off = k > .05 ? (explodeOffsets(s)[PART_GRP[part]] || 0) * k : 0;
  return projectWorld([a.x + off, a.r, 0]);
}
function onPick(part) {
  if (!part || S.stage !== 'lesson') return false;
  const id = PATH[S.lesson];
  if (id === 'a2' && CH.part === 1 && !CH.done) {
    const t = part === 'hpTurbine' || part === 'lpTurbine' ? 'turbine' : part;
    CH.d.picked = t;
    CH.d.pickMsg = t === 'turbine' ? '' : t === 'compressor' ? 'That is the compressor itself. What spins it?' : t === 'combustor' ? 'The combustor makes the hot gas, but it has no shaft. What turns the shaft?' : `That's the ${part === 'nozzle' ? 'nozzle' : part === 'intake' ? 'intake' : 'wrong part'}. Follow the shaft back from the compressor.`;
    updateChal(); return true;
  }
  if (id === 'a13') { const d = CH.d; if ((d.named || 0) < 12) { const r = G13.ROUNDS[G13.cur(d)]; if (r && r[0] === 'tap') { G13.answer(d, part); return true; } } }
  return false;
}
/* the lit part (a13): a ring on the overlay */
function drawOverlay() {
  const o = $('#ovl'); let html = '';
  if (APP.lit && S.stage === 'lesson' && PATH[S.lesson] === 'a13') {
    const p = anchorScreen(APP.lit, S.s);
    if (p && p.ok !== false) html += `<circle class="ov-litb" cx="${f3(p.x)}" cy="${f3(p.y)}" r="30"/><circle class="ov-lit" cx="${f3(p.x)}" cy="${f3(p.y)}" r="30"/>`;
  }
  if (S.exploded && explodeK() > .9 && !S.swap && !(S.stage === 'lesson' && PATH[S.lesson] === 'a13' && !CH.done)) {
    const k = Math.round(S.s), L = [['propulsor', k <= 2 ? 'Propeller' : k <= 5 ? 'Fan' : null], ['gearbox', k >= 1 && k <= 3 ? 'Gearbox' : null], ['compressor', k <= 6 ? 'Compressor' : null], ['combustor', 'Combustor'], ['hpTurbine', k <= 6 ? 'HP turbine' : null], ['lpTurbine', k <= 6 ? 'LP turbine' : null], ['afterburner', k === 5 ? 'Afterburner' : null], ['nozzle', 'Nozzle']];
    const off = explodeOffsets(S.s), ek = explodeK(), lab = [];
    L.forEach(([p, t]) => { if (!t) return; const a = partAnchor(p, S.s); if (!a) return; const dx = (off[PART_GRP[p]] || 0) * ek, rr = p === 'propulsor' ? Math.max(a.r * 1.9, 1.1) : Math.max(a.r * 1.35, .75) + .2;
      const q = projectWorld([a.x + dx, -rr, 0]); if (q && q.ok !== false && q.x > LAY.safe.x - 20 && q.x < LAY.safe.x + LAY.safe.w + 20) lab.push({ x: q.x, y: q.y + 20, t, w: t.length * 8.6 + 10 }); });
    lab.sort((u, v) => u.x - v.x);
    let rowEnd = [-1e9, -1e9];
    lab.forEach(l => { const x0 = l.x - l.w / 2; let row = x0 >= rowEnd[0] ? 0 : x0 >= rowEnd[1] ? 1 : (rowEnd[0] < rowEnd[1] ? 0 : 1); rowEnd[row] = l.x + l.w / 2; if (row) l.y += 22;
      html += `<text class="ov-lbl" x="${f3(l.x)}" y="${f3(l.y)}" text-anchor="middle">${l.t}</text>`; });
  }
  if (o.dataset.k !== html) { o.dataset.k = html; o.innerHTML = html; }
}

/* ---------- the intro (§2.4) ---------- */
function introStart() {
  S.stage = 'intro'; APP.introActive = true; INTRO.t = 0; APP.introT0 = now();
  $('#app').classList.add('intro');
  if (SW.intro != null && SW.intro !== true) { APP.introFreeze = clamp(+SW.intro, 0, 11); }
  if (S.reducedMotion) APP.introFreeze = 11;
  S.mach = .8; S.s = 6;
  introApply(APP.introFreeze != null ? APP.introFreeze : 0, true);
}
function introApply(t, force) {
  INTRO.t = t;
  const v = introValues(t);
  S.s = v.s;
  const key = (v.line3 ? 1 : 0) + '' + (v.prim ? 1 : 0) + (v.cnt ? 1 : 0);
  if (force || key !== INTRO.key) { INTRO.key = key; renderCaption(); if (v.prim) { store.set('jet-arch-intro', '1'); pulseHandle(); } }
  liveReadouts(introReadouts(t >= 2.5 ? t : 0));
  $('#skip').classList.toggle('on', t >= 1 && t < 11 && APP.introFreeze == null);
  $('#app').classList.toggle('intro', t < 11);
  markDirty();
}
function introTick() {
  if (!APP.introActive) return;
  if (APP.introFreeze != null) { if (INTRO.t !== APP.introFreeze) introApply(APP.introFreeze); return; }
  const t = (now() - APP.introT0) / 1000;
  introApply(Math.min(t, 11));
  if (t >= 11) { APP.introActive = false; $('#skip').classList.remove('on'); }
}
function skipIntro() { APP.introFreeze = null; APP.introT0 = now() - 11000; introApply(11, true); APP.introActive = false; $('#skip').classList.remove('on'); }
function endIntro() {
  if (S.stage !== 'intro' && !APP.introActive) return;
  APP.introActive = false; APP.introFreeze = null; $('#skip').classList.remove('on'); $('#app').classList.remove('intro');
  store.set('jet-arch-intro', '1');
  if (S.stage === 'intro') { S.stage = 'free'; S.s = 4; }
}
function liveReadouts(list) {
  list = list.map(r => r.r10 && r.v != null ? Object.assign({}, r, { v: r10(r.v) }) : r);
  const same = RO.list.length === list.length && list.every((r, i) => RO.list[i] && RO.list[i].l === r.l) && $('#rov0');
  if (!same) { renderReadouts(list); }
  RO.list = list; RO.from = list.map(r => r.v); RO.t0 = -1e9; RO.shown = list.map(r => r.v);
}

/* ---------- 3D boot ---------- */
function detectTier() {
  if (SW.tier && TIERS[SW.tier]) return SW.tier;
  const st = store.get('jet-tree-tier'); if (st && TIERS[st]) return st;
  let fine = false, coarse = false; try { fine = matchMedia('(pointer: fine)').matches; coarse = matchMedia('(pointer: coarse)').matches; } catch (e) {}
  const hc = navigator.hardwareConcurrency, dm = navigator.deviceMemory;
  if ((coarse && ((dm && dm <= 4) || (hc && hc <= 4))) || LAY.W < 600) return 'low';
  if (fine && (!hc || hc >= 8)) return 'high';
  return 'medium';
}
function setCamera(cam, P) {
  const d = dirOf(P.az, P.el);
  cam.position.set(P.t[0] + d[0] * P.dist, P.t[1] + d[1] * P.dist, P.t[2] + d[2] * P.dist);
  cam.up.set(0, 1, 0); cam.lookAt(P.t[0], P.t[1], P.t[2]);
  cam.aspect = LAY.W / LAY.H; cam.setViewOffset(LAY.W, LAY.H, LAY.W / 2 - P.cx, LAY.H / 2 - P.cy, LAY.W, LAY.H);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
function readCamera(cam, target) {
  const v = cam.position.clone().sub(target), dist = v.length();
  return { t: [target.x, target.y, target.z], az: Math.atan2(-v.x, v.z) / DEG, el: Math.asin(clamp(v.y / dist, -1, 1)) / DEG, dist, cx: CAM.cur ? CAM.cur.cx : LAY.W / 2, cy: CAM.cur ? CAM.cur.cy : LAY.H / 2 };
}
function syncControls(P) { const c = SC.controls; if (!c) return; c.target.set(P.t[0], P.t[1], P.t[2]); }
async function init3D() {
  T3 = W_.THREE;
  if (T3.ColorManagement) T3.ColorManagement.legacyMode = false;
  S.tier = detectTier();
  const stage = $('#stage');
  const cv = D_.createElement('canvas'); cv.id = 'gl'; cv.setAttribute('tabindex', '0'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'The engine, cut open. Drag to turn it.');
  stage.insertBefore(cv, $('.scrim-top')); SC.canvas = cv;
  let gl = null;
  try { gl = makeRenderer(cv, S.tier); } catch (e) { gl = null; errlog.push('webgl: ' + (e && e.message)); }
  if (!gl || !gl.r.getContext()) { cv.remove(); SC.canvas = null; return fallback2D('no webgl'); }
  const scene = new T3.Scene(); SC.scene = scene;
  const cam = new T3.PerspectiveCamera(30, LAY.W / LAY.H, .1, 220); SC.cam = cam;
  const root = await buildEngine(S.tier, true);
  scene.add(root);
  buildStage(scene);
  const r = gl.r; r.info.autoReset = false;
  try { const pm = new T3.PMREMGenerator(r); scene.environment = pm.fromScene(new T3.RoomEnvironment(), .04).texture; pm.dispose(); } catch (e) { errlog.push('env: ' + e.message); }
  sizeRenderer();
  r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  cv.addEventListener('webglcontextlost', onCtxLost, false);
  cv.addEventListener('webglcontextrestored', onCtxRestored, false);
  S.webgl = true; APP.mode = 'gl';
  if (T3.OrbitControls) {
    const c = new T3.OrbitControls(cam, cv);
    c.enablePan = false; c.enableDamping = true; c.dampingFactor = .08; c.rotateSpeed = .6; c.enableZoom = true;
    c.minPolarAngle = 38 * DEG; c.maxPolarAngle = 122 * DEG;
    c.addEventListener('start', () => { CAM.flight = null; CAM.user = true; APP.dragging = true; $('#app').classList.add('dragging'); $('#rst').classList.add('show'); });
    c.addEventListener('end', () => { setTimeout(() => { APP.dragging = false; $('#app').classList.remove('dragging'); }, 300); });
    SC.controls = c;
  }
  computeSafe();
  CAM.cur = homeParams(); setCamera(cam, CAM.cur); syncControls(CAM.cur);
  morphUpdate(S.s, S.mach, true);
  bindCanvas(cv);
  requestAnimationFrame(() => { cv.classList.add('on'); showSec(false); });
  renderCaption();
}
/* round 3: WebGL context loss (a phone under memory pressure, a GPU reset). The 2D section takes over at once and keeps
   up with the dial; if the context comes back the 3D engine resumes (environment map rebuilt, buffers re-sent by three.js);
   if it does not come back within 4 s, or is lost three times, the page stays in 2D for good. */
function onCtxLost(ev) {
  ev.preventDefault(); GL.lost = true; GL.lostN = (GL.lostN || 0) + 1; APP.ctxLost = GL.lostN;
  SEC.key = ''; showSec(true); if (SC.canvas) SC.canvas.style.visibility = 'hidden';
  clearTimeout(GL.lostT);
  if (GL.lostN >= 3) fallback2D('webgl context lost repeatedly');
  else GL.lostT = setTimeout(() => { if (GL.lost && APP.mode === 'gl') fallback2D('webgl context lost'); }, 4000);
}
function onCtxRestored() {
  clearTimeout(GL.lostT); if (APP.mode !== 'gl') return;
  GL.lost = false;
  try { const pm = new T3.PMREMGenerator(GL.r); SC.scene.environment = pm.fromScene(new T3.RoomEnvironment(), .04).texture; pm.dispose(); } catch (e) { errlog.push('env restore: ' + e.message); }
  sizeRenderer(); morphUpdate(S.s, S.mach, true);
  if (SC.canvas) SC.canvas.style.visibility = '';
  showSec(false); markDirty();
}
function sizeRenderer() {
  const W = LAY.W, H = LAY.H, tier = TIERS[S.tier] || TIERS.medium;
  let dpr = Math.min(W_.devicePixelRatio || 1, tier.dpr);
  if (S.tier === 'low' && W * H > 400000) dpr = Math.min(dpr, 1.25);
  /* round 3: a pixel budget, tighter on phones (a 3x phone at tier high would otherwise fill 2.6 M pixels a frame) */
  const budget = LAY.cls === 'phone' ? 1.4e6 : 4.2e6;
  dpr = Math.max(1, Math.min(dpr, Math.sqrt(budget / Math.max(1, W * H))));
  APP.dpr = dpr;
  if (GL.r) { GL.r.setPixelRatio(dpr); GL.r.setSize(W, H, false); }
  if (E.fx.backdrop) E.fx.backdrop.material.uniforms.uRes.value.set(W * dpr, H * dpr);
}
function showSec(on) { const s = $('#sec'); SEC.on = on; s.style.opacity = on ? '' : '0'; }
function fallback2D(why) {
  APP.mode = '2d'; S.webgl = false; APP.fbWhy = why;
  const c = $('#gl'); if (c) c.remove();
  showSec(true); $('#sec').setAttribute('aria-hidden', 'false'); $('#sec').setAttribute('role', 'img'); $('#sec').setAttribute('aria-label', 'The engine in section');
  SEC.key = ''; renderCaption(); markDirty();
}
function bindCanvas(cv) {
  let down = null;
  cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointerup', e => {
    if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
    if (moved > 6) return;
    onPick(pickAtClient(e.clientX, e.clientY));
  });
  cv.addEventListener('dblclick', () => resetView());
}

/* ---------- the frame loop ---------- */
const FR = { last: 0, dts: [], perfKey: '', railKey: '', roKey: '', scoreKey: '', ctxKey: '' };
function frameKey() { return [S.s.toFixed(4), S.mach.toFixed(3), S.reheat, S.load, JSON.stringify(S.core)].join('|'); }
function step(t) {
  const dt = clamp((t - (FR.last || t)) / 1000, 0, .1); FR.last = t;
  APP.frames++;
  introTick();
  const moving = animStep();
  /* physics */
  const pk = frameKey();
  if (pk !== FR.perfKey) { FR.perfKey = pk; APP.perf = perfAt(S.s, S.mach, { core: S.core, reheat: S.reheat, load: S.load }); }
  APP_RH.k = S.reducedMotion || STILL ? APP_RH.target : lerp(APP_RH.k, APP_RH.target, clamp(dt * 3, 0, 1));
  if (Math.abs(APP_RH.k - APP_RH.target) < .002) APP_RH.k = APP_RH.target;
  /* chrome that follows the model */
  const rk = pk + S.rail + S.year + S.exploded + LAY.W;
  if (rk !== FR.railKey) { FR.railKey = rk; updateRail(); syncLever(); updateScore(); positionCtx(); const ck = (S.s > 4.55 && S.s < 5.45) + '' + (S.s < .45) + S.rail + (S.stage === 'lesson' && S.lesson === 13 ? ST.state : ''); if (ck !== FR.ctxKey) { FR.ctxKey = ck; ctxPill(); } }
  if (S.stage === 'free') { const hk = Math.round(S.s * 20) + '|' + detentName(S.mach) + '|' + (Math.abs(S.s - 4) < .02 && Math.abs(S.mach - .8) < .02); if (hk !== FR.homeKey) { FR.homeKey = hk; renderCaption(); } }
  if (S.stage !== 'intro') {
    const rok = pk + S.stage + S.lesson + S.step + S.selPin;
    if (rok !== FR.roKey) { FR.roKey = rok; if (moving || APP.dragRail || APP.dragLever) liveReadouts(readoutsFor()); else updateReadoutsNow(); }
  }
  tickReadouts();
  chTick(dt * 1000);
  flyTick();
  /* stage */
  if (APP.mode === 'gl' && E.built && !GL.lost) frame3D(dt, t);
  else if (APP.mode === '2d' || !E.built || GL.lost) frame2D();
  if (S.swap === 'pulsejet' && APP.mode === 'gl') frame2D(true);
  else if (APP.mode === 'gl' && E.built && SEC.on && !GL.lost) showSec(false);
  layoutPins(); drawOverlay();
  if (DEBUG && APP.frames % 10 === 0) debugBlock();
  /* fps */
  APP.fpsN++; if (t - APP.fpsT > 1000) { APP.fps = APP.fpsN * 1000 / (t - APP.fpsT); APP.fpsN = 0; APP.fpsT = t; }
}
function frame2D(overlay) {
  const st = Object.assign({}, S, { exploded: S.exploded, mach: S.mach });
  const key = [S.s.toFixed(3), S.mach.toFixed(2), S.reheat, S.load, S.pose, S.exploded, S.swap, S.heat, S.lesson, LAY.W, LAY.H].join('|');
  if (key !== SEC.key) { SEC.key = key; drawSection($('#sec'), st); fitSec(); }
  if (overlay) { showSec(true); $('#sec').classList.add('swapov'); }
}
/* place the 2D section in the safe rectangle */
function fitSec() {
  const s = $('#sec'), r = LAY.safe;
  s.style.inset = 'auto'; Object.assign(s.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
}
function frame3D(dt, t) {
  const cam = SC.cam;
  if (GL.r && GL.r.getContext().isContextLost()) return;   /* the lost event is async: never draw in the gap before it lands */
  const ms = morphUpdate(S.s, S.mach); if (ms) { MSTAT.push(ms); if (MSTAT.length > 240) MSTAT.shift(); }
  const ek = S.reducedMotion || STILL ? EXPL.target : lerp(EXPL.k, EXPL.target, clamp(dt * 4, 0, 1));
  EXPL.k = Math.abs(ek - EXPL.target) < .002 ? EXPL.target : ek;
  frameEngine(dt, t / 1000, APP.perf);
  applyExplode(EXPL.k);
  /* swap model */
  const wh = S.swap === 'whittle';
  if (wh) { try { const g = buildWhittle(); g.visible = true; if (!STILL && !S.reducedMotion) E.whittleSpin.forEach(m => m.rotation.x += dt * 6); } catch (e) { errlog.push('whittle: ' + e.message); } }
  else if (E.whittle) E.whittle.visible = false;
  E.root.visible = !wh;
  SC.canvas.classList.toggle('swaphide', S.swap === 'pulsejet');
  if (S.swap !== 'pulsejet') $('#sec').classList.remove('swapov');
  stageExtrasFrame(S.s);
  /* camera */
  if (CAM.user && SC.controls) { SC.controls.update(); CAM.cur = readCamera(cam, SC.controls.target); const h = homeParams(); CAM.cur.cx = h.cx; CAM.cur.cy = h.cy; setCamera(cam, CAM.cur); }
  else { camStep(dt); setCamera(cam, CAM.cur); syncControls(CAM.cur); }
  const fx = E.fx.backdrop; if (fx) { const d = APP.dpr; fx.material.uniforms.uC.value.set(CAM.cur.cx * d, (LAY.H - CAM.cur.cy) * d); }
  const r = GL.r; r.info.reset();
  r.render(SC.scene, cam);   /* round 2: direct MSAA render, no post chain */
}
function debugBlock() {
  const i = GL.r ? GL.r.info.render : {};
  $('#dbg').textContent = `tier ${S.tier}  ${APP.mode}\nfps ${APP.fps.toFixed(0)}  tris ${i.triangles || 0}  calls ${i.calls || 0}\nstage ${S.stage} lesson ${S.lesson} step ${S.step}\ns ${S.s.toFixed(3)}  M ${S.mach.toFixed(2)}  morph ${(E.morphMs || 0).toFixed(2)} ms\n${errlog.slice(-2).join('\n')}`;
}
function loop(t) { try { step(t); } catch (e) { if (APP.loopErr < 3) { APP.loopErr++; errlog.push('loop: ' + e.message); try { console.error(e); } catch (_) {} } } requestAnimationFrame(loop); }

/* ---------- input: rail, lever, keys, sheet grab ---------- */
/* station pins and chart markers can sit closer than 44 px, so their targets overlap: a tap goes to the one nearest the finger (a keyboard click has no position and stays put) */
function nearestOf(el, e) {
  const sel = el.matches('.pin') ? '.pin' : el.matches('.chart g[data-act]') ? '.chart g[data-act]' : '';
  if (!sel || (!e.clientX && !e.clientY)) return el;
  let best = el, bd = 1e9;
  $$(sel).forEach(n => { const r = (n.querySelector('.hitc') || n).getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (d < bd - .01) { bd = d; best = n; } });
  return best;
}
function nearestIdx(xs, x) { let b = 0; xs.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(xs[b] - x)) b = i; }); return b; }
function railX(e) { const r = $('#rail').getBoundingClientRect(); return e.clientX - r.left; }
function bindRail() {
  const rail = $('#rail');
  let drag = null;
  const startDrag = e => {
    if (e.button != null && e.button !== 0) return;
    const nodeBtn = e.target.closest('.rnb, .rn');
    drag = { x0: e.clientX, moved: false, node: nodeBtn };
    rail.setPointerCapture && rail.setPointerCapture(e.pointerId);
    APP.dragRail = true;
  };
  const move = e => {
    if (!drag) return;
    if (!drag.moved && Math.abs(e.clientX - drag.x0) < 4) return;
    drag.moved = true;
    if (S.rail === 'time') setYear(yearOfX(railX(e)), true);
    else { if (S.swap) endSwap(); S.s = clamp(sOfX(railX(e)), 0, 8); APP.dial = null; markDirty(); }
    $('#app').classList.add('dragging');
  };
  const end = () => {
    if (!drag) return;
    const d = drag; drag = null; APP.dragRail = false; $('#app').classList.remove('dragging');
    if (!d.moved) {
      /* node targets are 44 px wide and closer than that, so they overlap: a tap goes to the node nearest the finger, not to whichever box is on top */
      if (d.node) { const x = railX({ clientX: d.x0 }); if (S.rail === 'time') setYear(YEARS[nearestIdx(YEARS.map(xOfYear), x)], false); else userDial(nearestIdx(RAIL.xs, x), { animate: 900 }); }
      else if (S.rail === 'time') setYear(yearOfX(railX({ clientX: d.x0 })), false);
      else userDial(clamp(sOfX(railX({ clientX: d.x0 })), 0, 8), { animate: 600 });
      return;
    }
    if (S.rail === 'time') { setYear(S.year, false); return; }
    const s = S.s, k = Math.round(s);
    if (Math.abs(s - k) < .12 || s < 3 || s > 6) setDial(k, { animate: 300 });
    FR.roKey = '';
  };
  rail.addEventListener('pointerdown', e => { if (e.target.closest('#nodes, #hitline, #handle')) startDrag(e); });
  rail.addEventListener('pointermove', move);
  rail.addEventListener('pointerup', end); rail.addEventListener('pointercancel', end);
  $('#handle').addEventListener('keydown', e => {
    if (S.rail === 'time') { const yi = TL.yi || 0; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setYear(YEARS[clamp(yi + (e.key === 'ArrowLeft' ? -1 : 1), 0, 15)], false); } return; }
    let s = S.s;
    if (e.key === 'ArrowLeft') s = e.shiftKey ? Math.ceil(s - 1.0001) : s - .05;
    else if (e.key === 'ArrowRight') s = e.shiftKey ? Math.floor(s + 1.0001) : s + .05;
    else if (e.key === 'Home') s = 0; else if (e.key === 'End') s = 8; else return;
    e.preventDefault(); userDial(clamp(s, 0, 8), { animate: e.shiftKey ? 500 : 0 });
  });
}
function setYear(y, live) {
  y = clamp(y, 1930, 2030);
  let yi = 0, d = 1e9; YEARS.forEach((v, i) => { if (Math.abs(v - y) < d) { d = Math.abs(v - y); yi = i; } });
  S.year = live ? Math.round(y) : YEARS[yi];
  if (yi !== TL.yi || !live) {
    TL.yi = yi;
    if (S.stage === 'lesson' && PATH[S.lesson] === 'a9') { if (S.step !== yi) goStep(yi); else { S.year = live ? Math.round(y) : YEARS[yi]; } }
    else { const c = TL_STAGE[yi]; S.swap = c.swap || null; S.core = c.core; S.spools = !!c.spools; S.reheat = !!c.reheat; APP_RH.target = S.reheat ? 1 : 0; setDial(c.s, { animate: live ? 400 : 900 }); flyTo(900); }
  }
  FR.railKey = ''; markDirty();
}
function bindLever() {
  const inp = $('#mach');
  const fromU = u => { const near = LEV_U.find(x => Math.abs(x - u) < .02); return machOfU(near != null ? near : u); };
  inp.addEventListener('input', () => {
    if (LESSON_LOCK()) { syncLever(); return; }
    APP.dragLever = true; setMach(fromU(+inp.value / 1000)); FR.roKey = '';
  });
  inp.addEventListener('change', () => { APP.dragLever = false; FR.roKey = ''; });
  inp.addEventListener('keydown', e => {
    const u = uOfMach(S.mach); let nu = null;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') nu = u + .01; else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') nu = u - .01;
    else if (e.key === 'PageUp') nu = LEV_U.find(x => x > u + .001); else if (e.key === 'PageDown') nu = [...LEV_U].reverse().find(x => x < u - .001);
    if (nu == null) return; e.preventDefault(); if (LESSON_LOCK()) return;
    setMach(machOfU(clamp(nu, 0, 1)), { animate: e.key.startsWith('Page') ? 400 : 0 });
  });
  D_.addEventListener('input', e => { if (e.target.id === 'popMach') { if (LESSON_LOCK()) return; setMach(fromU(+e.target.value / 1000)); } });
}
function bindGrab() {
  const g = $('#cap .grab'); if (!g) return;
  let y0 = null;
  g.addEventListener('pointerdown', e => { y0 = e.clientY; g.setPointerCapture && g.setPointerCapture(e.pointerId); });
  g.addEventListener('pointerup', e => {
    if (y0 == null) return; const dy = e.clientY - y0; y0 = null;
    const m = APP.sheetMode || 'mid';
    APP.sheetMode = dy < -30 ? (m === 'peek' ? 'mid' : 'tall') : dy > 30 ? (m === 'tall' ? 'mid' : 'peek') : (m === 'mid' ? 'tall' : 'mid');
    computeLayout(); $('#cap').classList.toggle('peek', APP.sheetMode === 'peek'); flyTo(500);
  });
}
function bindKeys() {
  D_.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (S.search) { closeSearch(); return; } if ($('#ctlPop').classList.contains('open')) { toggleCtl(false); return; } if ($('#morePop').classList.contains('open')) { $('#morePop').classList.remove('open'); return; } if (S.notebook) { closeNotebook(); return; } }
    if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && !S.search && !/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''))) { e.preventDefault(); openSearch(); return; }
    if (S.search) { searchKeys(e); return; }
    const tg = e.target; if (/INPUT|TEXTAREA|SELECT/.test(tg.tagName || '') || tg.id === 'handle' || tg.getAttribute('role') === 'slider') return;
    if (S.notebook) return;
    if (S.stage === 'lesson' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.shiftKey && !e.altKey && !(tg.closest && tg.closest('#rail'))) { e.preventDefault(); e.key === 'ArrowRight' ? next() : prev(); }
  });
}
function bindClicks() {
  D_.addEventListener('click', e => {
    const pin = e.target.closest('.pin');
    if (pin) { const id = nearestOf(pin, e).dataset.pin; S.selPin = S.selPin === id ? null : id; if (S.stage === 'lesson' && PATH[S.lesson] === 'a3') a3Pin(id.split('·')[0]); FR.roKey = ''; return; }
    const r = e.target.closest('[data-q]'); if (r && S.search) { $('#q').value = r.dataset.q; renderSearch(r.dataset.q); return; }
    const sr = e.target.closest('#qres .opt'); if (sr) { chooseResult(SR.list[+sr.dataset.i]); return; }
    let el = e.target.closest('[data-act]'); if (el) el = nearestOf(el, e);
    if (el && el.tagName !== 'SELECT') { if (el.getAttribute('aria-disabled') === 'true') return; e.preventDefault(); safe('act ' + el.dataset.act, () => act(el.dataset.act, el.dataset.v, el)); return; }
    if (APP.peek && e.target.closest('#sheet')) { unpeek(); return; }
    if (!e.target.closest('#morePop, .morebtn') && $('#morePop').classList.contains('open')) $('#morePop').classList.remove('open');
    if (!e.target.closest('#ctlPop, #ctlBtn') && $('#ctlPop').classList.contains('open')) toggleCtl(false);
  });
  D_.addEventListener('change', e => { const el = e.target; if (el.tagName === 'SELECT' && el.dataset.act) { if (el.dataset.act === 'cx') CMP.x = el.value; else CMP.y = el.value; CMP.q = null; renderSheet(true); } });
  D_.addEventListener('keydown', e => { const g = e.target; if ((e.key === 'Enter' || e.key === ' ') && g.getAttribute && g.getAttribute('role') === 'button' && g.dataset.act) { e.preventDefault(); act(g.dataset.act, g.dataset.v, g); } });
  /* 2D section: tap to pick */
  $('#sec').addEventListener('click', e => { if (APP.mode !== 'gl') onPick(pickAtClient(e.clientX, e.clientY)); });
  $('#xplBtn').addEventListener('click', () => toggle('explode'));
  $('#heatBtn').addEventListener('click', () => toggle('heat'));
  $('#stBtn').addEventListener('click', () => toggle('stations'));
  $('#rst').addEventListener('click', resetView);
  $('#ctlBtn').addEventListener('click', e => { e.stopPropagation(); toggleCtl(); });
  $('#searchBtn').addEventListener('click', () => openSearch());
  $('#shSearch').addEventListener('click', () => openSearch());
  $('#lessonsBtn').addEventListener('click', () => { endIntro(); if (S.stage === 'intro') S.stage = 'free'; openNotebook({ view: 'path' }); renderCaption(); });
  $('#shClose').addEventListener('click', () => closeNotebook());
  $('#skip').addEventListener('click', skipIntro);
  $('#qClose').addEventListener('click', closeSearch);
  $('#srch .dim').addEventListener('click', closeSearch);
  $('#q').addEventListener('input', e => renderSearch(e.target.value));
  D_.addEventListener('mouseover', e => { const t = e.target.closest('[data-tip]'); if (t) showTip(t); else hideTip(); });
  W_.addEventListener('resize', () => { safe('resize', () => { computeLayout(); renderRailNodes(); sizeRenderer(); FR.railKey = ''; renderCaption(); if (S.notebook) renderSheet(true); SEC.key = ''; flyTo(0); }); });
}
