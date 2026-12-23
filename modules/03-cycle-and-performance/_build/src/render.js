/* ================= sheet: router, home, concept view, blocks ================= */
const STEPS = [['hook', 'Hook'], ['intuition', 'Intuition'], ['engine', 'In the engine'], ['maths', 'The maths'], ['try', 'Try it'], ['deeper', 'Go deeper'], ['check', 'Check yourself']];
const ACTS = [['I', 'What thrust costs', ['c1', 'c2', 'c3', 'c4'], 'By the end you can read any engine\'s two headline numbers and know what they mean.'], ['II', 'Design an engine', ['c5', 'c6', 'c12'], 'You choose bypass ratio, pressure ratio and turbine temperature, like a real cycle designer.'], ['III', 'Fly the engine', ['c7', 'c8', 'c9'], 'The engine you froze must now work on a hot runway and at 35,000 ft.'], ['IV', 'Stress it, age it, reinvent it', ['c10', 'c11', 'c13'], 'Slam the throttle, wear it out, diagnose it, then design the one after next.']];
const actOf = id => ACTS.findIndex(a => a[2].includes(id));
const CBY = {};
/* glossary: symbol html, meaning, station to light */
const GLOSS = {
  F: ['<i>F</i>', 'Net thrust: the push the engine gives the aircraft (N).'], Fs: ['<i>F</i><sub>s</sub>', 'Specific thrust: net thrust per kg/s of air (N s/kg).'],
  mdot: ['<i>ṁ</i>', 'Mass flow of air through the engine (kg/s).', 2], mf: ['<i>ṁ</i><sub>f</sub>', 'Mass flow of fuel (kg/s).', 4], mc: ['<i>ṁ</i><sub>c</sub>', 'Core mass flow (kg/s).', 25], mb: ['<i>ṁ</i><sub>b</sub>', 'Bypass mass flow (kg/s).', 13],
  V0: ['<i>V</i><sub>0</sub>', 'Flight speed: the speed the air arrives at, far ahead (station 0).', 0], Vj: ['<i>V</i><sub>j</sub>', 'Jet speed leaving the nozzle.', 9], V9: ['<i>V</i><sub>9</sub>', 'Core jet speed at the nozzle exit (station 9).', 9], V19: ['<i>V</i><sub>19</sub>', 'Bypass jet speed at the nozzle exit (station 19).', 19],
  p0: ['<i>p</i><sub>0</sub>', 'Ambient (outside) static pressure.', 0], pe: ['<i>p</i><sub>e</sub>', 'Static pressure at the nozzle exit plane.', 9], Ae: ['<i>A</i><sub>e</sub>', 'Nozzle exit area.', 9], p9: ['<i>p</i><sub>9</sub>', 'Static pressure at the core nozzle exit.', 9], p19: ['<i>p</i><sub>19</sub>', 'Static pressure at the bypass nozzle exit.', 19], A9: ['<i>A</i><sub>9</sub>', 'Core nozzle exit area.', 9], A19: ['<i>A</i><sub>19</sub>', 'Bypass nozzle exit area.', 19],
  T0: ['<i>T</i><sub>0</sub>', 'Outside air temperature.', 0], T2: ['<i>T</i><sub>2</sub>', 'Total temperature at the fan face (station 2).', 2], T3: ['<i>T</i><sub>3</sub>', 'Total temperature leaving the HP compressor (station 3).', 3], T4: ['<i>T</i><sub>4</sub>', 'T₄: gas temperature leaving the combustor (turbine entry temperature).', 4], T45: ['<i>T</i><sub>45</sub>', 'Temperature between the HP and LP turbines, where this model reads EGT.', 45], T5: ['<i>T</i><sub>5</sub>', 'Temperature leaving the LP turbine.', 5], T25: ['<i>T</i><sub>25</sub>', 'Temperature entering the HP compressor.', 25], T13: ['<i>T</i><sub>13</sub>', 'Temperature behind the fan, bypass side.', 13],
  p2: ['<i>p</i><sub>2</sub>', 'Total pressure at the fan face.', 2], p3: ['<i>p</i><sub>3</sub>', 'Total pressure leaving the HP compressor.', 3], p4: ['<i>p</i><sub>4</sub>', 'Total pressure leaving the combustor.', 4], p25: ['<i>p</i><sub>25</sub>', 'Total pressure entering the HP compressor.', 25], p5: ['<i>p</i><sub>5</sub>', 'Total pressure leaving the LP turbine.', 5],
  eth: ['<i>η</i><sub>th</sub>', 'Thermal efficiency: jet power gained over fuel power.'], epr: ['<i>η</i><sub>p</sub>', 'Propulsive efficiency: thrust power over jet power gained.'], eo: ['<i>η</i><sub>o</sub>', 'Overall efficiency: thrust power over fuel power.'],
  ep: ['<i>e</i>', 'Polytropic (small-stage) efficiency: the quality of the blading, independent of pressure ratio.'], etac: ['<i>η</i><sub>c</sub>', 'Isentropic efficiency of the whole compressor: ideal work over real work.'], etat: ['<i>η</i><sub>t</sub>', 'Isentropic efficiency of the whole turbine: real work over ideal work.'],
  PR: ['<i>π</i>', 'Pressure ratio across a component.'], OPR: ['<i>π</i><sub>c</sub>', 'Overall pressure ratio: compressor exit pressure over inlet pressure.', 3], BPR: ['<i>β</i>', 'Bypass ratio: kg of air round the core for each kg through it.', 13], FPR: ['<i>π</i><sub>f</sub>', 'Fan pressure ratio.', 13],
  g: ['<i>γ</i>', 'Ratio of specific heats: 1.4 for cold air, about 1.33 for hot gas.'], cp: ['<i>c</i><sub>p</sub>', 'Specific heat at constant pressure: energy to warm 1 kg by 1 K (J/kg K).'], R: ['<i>R</i>', 'Gas constant of air, 287 J/kg K.'], LHV: ['LHV', 'Lower heating value of the fuel: energy per kg burned, about 43.1 MJ/kg for Jet A-1.'], f: ['<i>f</i>', 'Fuel-air ratio: kg of fuel per kg of core air.', 4],
  q: ['<i>q</i>', 'Heat added per kg of air.', 4], w: ['<i>w</i>', 'Work per kg of air.'], s: ['<i>s</i>', 'Specific entropy: a measure of how much the gas has been mixed up by friction and heat.'], taur: ['<i>τ</i><sub>r</sub>', 'Ram temperature ratio, 1 + 0.2 M²: the free squeeze you get from flying.'], M: ['<i>M</i>', 'Flight Mach number.', 0],
  TSFC: ['TSFC', 'Thrust-specific fuel consumption: fuel flow per unit thrust (mg/N s).'], theta: ['<i>θ</i>', 'Inlet temperature over 288.15 K.'], delta: ['<i>δ</i>', 'Inlet pressure over 101,325 Pa.'], N: ['<i>N</i>', 'Spool speed (rpm).'], I: ['<i>I</i>', 'Moment of inertia of the spool (kg m²).'], om: ['<i>ω</i>', 'Spool speed in radians per second.'],
  Pt: ['<i>P</i><sub>t</sub>', 'Turbine power.'], Pc: ['<i>P</i><sub>c</sub>', 'Compressor power.'], Wf: ['<i>W</i><sub>f</sub>', 'Fuel flow (kg/s).', 4], H: ['<i>H</i>', 'Influence matrix: how each measurement moves for each fault.'], x: ['<i>x</i>', 'Health parameters: the unknown faults.'], z: ['<i>z</i>', 'Measured deltas from the baseline.'], P0: ['<i>P</i><sub>0</sub>', 'Prior covariance: how big a fault we think is plausible before measuring.'], Rn: ['<b>R</b>', 'Measurement noise covariance.'],
  LD: ['<i>L</i>/<i>D</i>', 'Lift-to-drag ratio of the aircraft.'], W1: ['<i>W</i><sub>1</sub>', 'Aircraft mass at the start of cruise.'], W2: ['<i>W</i><sub>2</sub>', 'Aircraft mass at the end of cruise.'], Rg: ['<i>R</i>', 'Range.'], gg: ['<i>g</i>', 'Gravity, 9.81 m/s².'], Wc: ['<i>W</i><sub>c</sub>', 'Corrected flow: m √θ / δ, the flow the machine "feels".'], Nc: ['<i>N</i><sub>c</sub>', 'Corrected speed: N / √θ.'], K: ['<i>K</i>', 'A constant fixed by a choked throat area.'], SM: ['SM', 'Surge margin: how far the pressure ratio may rise before surge, at the same flow.'], A: ['<i>A</i>', 'Flow area.'], tau: ['<i>τ</i>', 'Temperature ratio across a component.']
};
function E(s) { /* equation mini-markup: @sym@, [[num||den]], _x, ^x */
  s = s.replace(/"([^"]+)"/g, '<span class=wd>$1</span>');
  s = s.replace(/\[\[(.+?)\|\|(.+?)\]\]/g, (m, a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`);
  s = s.replace(/@([A-Za-z0-9]+)@/g, (m, k) => GLOSS[k] ? `<button type="button" class="sym" data-g="${k}">${GLOSS[k][0]}</button>` : k);
  s = s.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>').replace(/\^([0-9.−\-a-zA-Zγ]+)/g, '<sup>$1</sup>').replace(/_\{([^}]+)\}/g, '<sub>$1</sub>');
  return s;
}
function lpill(l) { return `<span class="lpill" title="${LEVELS[l - 1]}"><span class="dots">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= l ? 'f' : ''}"></i>`).join('')}</span>${LEVELS[l - 1]}</span>`; }
const treeHref = id => `../../knowledge-tree/index.html#concept-${id}`;
const TREEN = { a1: 'Newton\'s third law & thrust', t2: 'Second law & entropy', t3: 'Ideal gas & gas properties', t5: 'Control-volume conservation laws', t8: 'Compressible flow & isentropic relations', m4: 'Compressor maps, stall & surge', f4: 'Ordinary differential equations', f9: 'Scientific programming in Python', f13: 'Optimisation methods' };

/* ---------- router ---------- */
function parseHash() {
  let h = readSwitches();
  let m;
  if ((m = h.match(/^c=(c\d+)$/))) h = m[1];   /* #c=<concept>: the course's concept link (a unit's Back, DESIGN.md §13) */
  if (!h || h === 'home') return { view: 'home' };
  if (h === 'handson') return { view: 'home', sec: 'handson' };
  if ((m = h.match(/^lab(?:-(ts|map|mission|detective|tradeoffs|engine))?$/))) return { view: 'lab', tab: m[1] || 'engine' };
  if ((m = h.match(/^(c\d+)(?:-(\w+))?$/)) && CBY[m[1]]) return { view: 'concept', id: m[1], step: m[2] };
  return { view: 'home' };
}
function go(hash) { if (location.hash === '#' + hash) route(); else location.hash = hash; }
function flagsSuffix() { const f = ['nogl', 'rm', 'proof', 'nointro'].filter(k => SW[k]); if (SW.theme) f.push('theme-' + SW.theme); return f.length ? '&' + f.join('&') : ''; }
function route() {
  cancelNav(); spyHold(0);
  ['#chipTip', '#chipStrip'].forEach(s => { const e = $(s); e && e.classList.remove('on'); });
  if (UI.lastRoute !== location.hash) { $("#app").classList.remove("nudging"); const nd = $("#nudge"); if (nd) nd.classList.remove("on"); } UI.lastRoute = location.hash;
  const r = parseHash();
  const a = $('#app');
  if (UI.heroOn && r.view !== 'lab' && !(location.hash.replace('#', '').split('&')[0])) return;
  if (UI.heroOn) endHero(true);
  UI.bandMin = false;
  a.classList.toggle('lab', r.view === 'lab');
  computeLayout();   /* the arrangement can depend on the view (short landscape), so settle it before rendering */
  if (r.view === 'lab') { openLab(r.tab); }
  else {
    UI.lastLesson = location.hash;
    if (r.view === 'concept') renderConcept(r.id, r.step); else renderHome(r.sec);
  }
  computeLayout(); layoutStage(); onResizeStage();
}

/* ---------- top bar ---------- */
function updateProgress() {
  const n = MOD_IDS.filter(id => learned.has(id)).length;
  $('#progTxt').textContent = n + ' of 13';
  $('#progBtn').setAttribute('aria-label', `${n} of 13 learned. Module home`);
  $('#progBtn .vl').setAttribute('stroke-dashoffset', (59.69 * (1 - n / 13)).toFixed(2));
  $('#lvlTxt').textContent = LVLOPT[LEVEL][0];
  $('#lvlBtn').setAttribute('aria-label', 'Show levels: ' + LVLOPT[LEVEL][0]);
}
function openLevelPop() {
  const p = $('#lvlPop'), b = $('#lvlBtn'), on = !p.classList.contains('on');
  if (!on) { p.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); return; }
  p.innerHTML = '<h4>Show levels</h4>' + Object.keys(LVLOPT).map(k => `<button type="button" role="menuitemradio" aria-checked="${k === LEVEL}" data-l="${k}">${k === LEVEL ? ico('tick', 'chk') : '<span style="width:20px"></span>'}<span>${LVLOPT[k][0]}<span class="d2">${LVLOPT[k][2]}${k !== 'all' ? ', the rest folded' : ''}</span></span></button>`).join('');
  const r = b.getBoundingClientRect(); p.style.top = (r.bottom + 8) + 'px'; p.style.left = clamp(r.right - 260, 8, LAY.W - 268) + 'px'; p.style.width = '260px';
  p.classList.add('on'); b.setAttribute('aria-expanded', 'true');
  $$('button', p).forEach(x => x.addEventListener('click', () => { LEVEL = x.dataset.l; MC.level = LEVEL; saveMC(); p.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); updateProgress(); route(); }));
  setTimeout(() => $('button[aria-checked=true]', p).focus({ preventScroll: true }), 30);
}

/* ---------- home ---------- */
function nextUp() {
  const order = MOD_IDS;
  const pre = id => (CBY[id].pre || []).filter(x => order.includes(x));
  const cand = order.find(id => !learned.has(id) && pre(id).every(x => learned.has(x)));
  return cand || order.find(id => !learned.has(id)) || null;
}
function setSlinks(list, cur) { $('#slinks').innerHTML = list.map(q => `<a href="#${q[0]}" data-sec="${q[0]}" class="${q[0] === cur ? 'cur' : ''}">${q[2] ? '<span class="lkd" title="Folded at your level"></span>' : ''}${q[1]}</a>`).join(''); }
function renderHome(sec) {
  UI.view = 'home'; UI.cid = null;
  ST.mod = null; if (ST.mode !== 'design') setMode('design'); if (ST.preset === 'f135') loadPreset('cfm'); setScene('home'); ST.hl = null; ST.pinsOverride = null; renderDesk(['BPR', 'OPR', 'T4']);
  const n = MOD_IDS.filter(id => learned.has(id)).length, nx = nextUp(), c = nx ? CBY[nx] : null;
  $('#crumb').innerHTML = `<span class="cur">Module home</span>`;
  const started = MC.last && MC.last.split('-')[0] === nx;
  let h = `<div class="col view"><p class="ey">Module C · Wave 3</p><h1 class="h1x" tabindex="-1" id="homeH">Cycle analysis &amp; engine performance</h1>
  <p class="hookl">A budget for energy: where every bit of fuel ends up.</p>
  <div class="prog"><span class="bar"><i style="width:${(n / 13 * 100).toFixed(0)}%"></i></span><span>${n} of 13 learned</span><button class="slnk" type="button" id="replay">${ico('play')}Replay intro</button></div>
  <section id="sec-start" aria-label="Next up">`;
  if (c) h += `<a class="big" href="#${c.id}${flagsSuffix()}" id="nextCard"><span class="ey" style="margin:0">${started ? 'Continue' : 'Next up'} · Act ${ACTS[actOf(c.id)][0]}</span><h2>${c.name}</h2><p class="an">${c.hookShort}</p><p class="mt">${lpill(c.lvl)}<span>about ${c.min || 12} min</span></p><span class="btn-p">${started ? 'Continue' : 'Start'}${ico('chev')}</span></a>`;
  else h += `<div class="big"><h2>All 13 learned.</h2><p class="an">You can now read, design, fly and diagnose an engine cycle.</p><a class="btn-p" href="../../knowledge-tree/index.html#module-M">Next module: Turbomachinery${ico('chev')}</a></div>`;
  h += `<div class="jump"><a class="chip" href="#lab${flagsSuffix()}">${ico('flask')}Open the lab</a><a class="chip" href="#lab-detective${flagsSuffix()}">${ico('detect')}Play engine detective</a><a class="chip" href="#handson">${ico('code')}Build it in Python</a></div></section>`;
  ACTS.forEach((a, ai) => {
    h += `<section class="act" id="sec-act${ai + 1}"><p class="slabel"><span>Act ${a[0]}</span></p><h3>${a[1]}</h3><p class="pr">${a[3]}</p>`;
    a[2].forEach(id => { const k = CBY[id], ok = learned.has(id); h += `<div class="crow"><span class="st${ok ? ' ok' : ''}"><i>${ok ? ico('tick') : ''}</i></span><a class="go" href="#${id}${flagsSuffix()}"><span class="tx"><span class="n">${k.name}</span><span class="a">${k.hookShort}</span></span>${lpill(k.lvl)}${ico('chev', 'chev')}</a></div>`; });
    h += `</section>`;
  });
  h += `<section id="sec-handson"><p class="slabel">${ico('code')}Hands-on track</p><p class="sub" style="margin-bottom:12px">Opens the file. To run it, download the folder. Try each one for 20 minutes before you open its solution.</p><div class="hoc">${HANDSON.map(x => `<a href="${x.href}"><span class="t">${x.t}</span><span class="m">${x.m}</span><span class="k"><span>${x.time}</span><span>·</span><span>${x.need}</span></span></a>`).join('')}</div></section>`;
  h += `<section id="sec-everyday"><p class="slabel">Everyday table</p><div class="tablew"><table class="etab"><tbody>${MOD_IDS.map(id => `<tr><td><a href="#${id}${flagsSuffix()}">${CBY[id].name}</a></td><td><span class="an">${CBY[id].everyday}</span></td></tr>`).join('')}</tbody></table></div></section>`;
  h += `<section><p class="slabel">Learn first (from other modules)</p><div class="chips prereq">${Object.keys(TREEN).map(id => `<a class="chip${learned.has(id) ? ' ok' : ''}" href="${treeHref(id)}">${learned.has(id) ? ico('tick') : ''}${id} ${TREEN[id]}</a>`).join('')}</div></section>`;
  h += `<div class="mfoot"><a class="slnk" href="../../knowledge-tree/index.html#module-C">${ico('chevL')}Knowledge tree</a><a class="slnk" href="../../knowledge-tree/index.html#module-T">Previous: Thermofluids</a><a class="slnk" href="../../knowledge-tree/index.html#module-M">Next: Turbomachinery${ico('chev')}</a></div></div>`;
  $('#shb').innerHTML = h; $('#cfootSlot').innerHTML = '';
  setSlinks([['sec-start', 'Start'], ['sec-act1', 'Act I'], ['sec-act2', 'Act II'], ['sec-act3', 'Act III'], ['sec-act4', 'Act IV'], ['sec-handson', 'Hands-on'], ['sec-everyday', 'Everyday table']], 'sec-start');
  bindSlinks();
  $('#replay').addEventListener('click', () => startHero(true));
  $('#shb').scrollTo({ top: 0, behavior: 'instant' });
  scrollSpy($$('#shb section[id]'));
  if (sec) { const t = $('#sec-' + sec); if (t) { setCurLink('sec-' + sec); spyHold(1); navLater(() => { scrollIn(t, { margin: 0 }); spyHold(350); }, 30); } }
}
function bindSlinks() { $$('#slinks a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = D_.getElementById(a.dataset.sec); if (t) { const fold = t.querySelector('.disc'); setCurLink(a.dataset.sec); spyHold(RM ? 200 : 900); scrollIn(t, { margin: 0, smooth: true }); if (a.querySelector('.lkd') && fold) navLater(() => fold.focus({ preventScroll: true }), 400); } })); }
/* the engine follows the lesson: entering a step lights the part it talks about */
const STEPHL = {
  c1: { hook: {}, intuition: { pins: [0, 9, 19] }, maths: { pins: [0, 9, 19] } },
  c2: { hook: {}, intuition: { hl: 'hpc', pins: [2, 3, 4, 9] }, maths: { hl: 'comb', pins: [3, 4] } },
  c3: { hook: {}, intuition: { hl: 'fan', pins: [19, 9] }, maths: { hl: 'nozzles', pins: [19, 9] } },
  c4: { hook: {}, intuition: { hl: 'nozzles', pins: [9, 19] } },
  c5: { hook: {}, intuition: { hl: 'hpc', pins: [25, 3] }, maths: { hl: 'hpt', pins: [4, 45] } },
  c6: { hook: {}, intuition: { hl: 'hpt', pins: [3, 4] } },
  c12: { hook: {}, intuition: { hl: 'lpt', pins: [13, 45, 5] } },
  c7: { hook: {}, intuition: { hl: 'hpt', pins: [4, 45] }, maths: { hl: 'hpc', pins: [25, 3] } },
  c8: { hook: {}, intuition: { hl: 'hpt', pins: [45] } },
  c9: { hook: {}, intuition: {} },
  c10: { hook: {}, intuition: { hl: 'hpc', pins: [3] }, maths: { hl: 'hpc', pins: [3, 4] } },
  c11: { hook: {}, intuition: { hl: 'hpc', pins: [3, 45] } },
  c13: { hook: {}, intuition: { hl: 'fan', pins: [13, 9] } }
};
function stepStage(cid, sid) {
  if (UI.spyKey === cid + sid) return; UI.spyKey = cid + sid;
  const d = (STEPHL[cid] || {})[sid]; if (!d) return;
  ST.hl = d.hl || null; ST.pinsOverride = d.pins || null; safe('stepStage', () => redrawStage(false));
}
/* scroll-spy: the section tab follows the reading position. A programmatic jump (deep link, tab click)
   sets the tab at once and holds the spy until the scroll has settled; at the very bottom the last
   section wins even if its top never reaches the reading line (critique 2, P1-7). */
function setCurLink(id) {
  $$('#slinks a').forEach(a => { const on = a.dataset.sec === id; a.classList.toggle('cur', on); if (on) { a.setAttribute('aria-current', 'true'); scrollIn(a, { x: 1, sc: $('#slinks') }); } else a.removeAttribute('aria-current'); });
}
function spyHold(ms) { UI.spyUntil = ms === 1 ? Infinity : performance.now() + ms; if (ms > 1) navLater(spyEval, ms + 20); }
function spyEval() {
  const els = UI.spyEls || [], sb = $('#shb'); if (!els.length || !sb || performance.now() < (UI.spyUntil || 0)) return;
  const s = sb.getBoundingClientRect(), atEnd = sb.scrollTop + sb.clientHeight >= sb.scrollHeight - 4;
  let cur = null;
  if (atEnd && sb.scrollTop > 0) cur = els[els.length - 1];
  else { els.forEach(e => { const r = e.getBoundingClientRect(); if (r.top < s.top + s.height * 0.4 && r.bottom > s.top + 60) cur = e; }); }
  if (!cur || cur.id === UI.spyCur) return; UI.spyCur = cur.id;
  setCurLink(cur.id);
  if (UI.view === 'concept') { const sid = cur.id.replace('s-', ''); stepStage(UI.cid, sid); UI.step = sid; MC.last = UI.cid + '-' + sid; saveMC(); const sn = $('#stepNm'); if (sn) sn.firstChild.textContent = (STEPS.find(q => q[0] === sid) || [0, ''])[1]; }
}
function scrollSpy(els) {
  UI.spyEls = els; UI.spyCur = null;
  const sb = $('#shb');
  if (!sb.dataset.spy) { sb.dataset.spy = 1; let q = 0; sb.addEventListener('scroll', () => { if (!q) { q = 1; raf(() => { q = 0; spyEval(); }); } }, { passive: true });
    /* any real user scroll gesture releases a hold at once */
    ['wheel', 'touchstart', 'keydown'].forEach(ev => sb.addEventListener(ev, () => { if (UI.spyUntil === Infinity) UI.spyUntil = 0; }, { passive: true })); }
}

/* ---------- concept view ---------- */
function blockLevel(b, c) { return b.lvl || (b.eqs ? c.lvl : 1); }
const STEPLV = { hook: 1, intuition: 1, engine: 2, maths: 0, try: 2, deeper: 4, check: 1 };
function renderConcept(id, step) {
  const c = CBY[id]; UI.view = 'concept'; UI.cid = id; UI.mounts = []; UI.spyKey = null;
  const ai = actOf(id), idx = MOD_IDS.indexOf(id);
  prepEngine(c); setScene(c.scene || 'home'); ST.pinsOverride = null; ST.hl = null; CHIP.pinned.clear();
  renderDesk(c.desk || ['BPR', 'OPR', 'T4']);
  $('#crumb').innerHTML = `<button type="button" data-go="home" class="hide-ph">Module home</button><span class="sl hide-ph">/</span><span class="hide-ph">Act ${ACTS[ai][0]}</span><span class="sl hide-ph">/</span><span class="cur">${id} ${c.name}</span>`;
  $('#crumb [data-go]') && $('#crumb [data-go]').addEventListener('click', () => go('home' + flagsSuffix()));
  let h = `<div class="col view"><header class="chead"><p class="ey">Act ${ACTS[ai][0]} · ${idx + 1} of 13</p><h1 class="h1x" tabindex="-1" id="cH">${c.name}</h1>
  <div class="meta">${lpill(c.lvl)}<span style="font:500 14px/16px var(--f-ui);color:var(--s-ink-2)">Builds on</span>${(c.pre || []).map(p => CBY[p] ? `<a class="chip chs" href="#${p}${flagsSuffix()}">${learned.has(p) ? ico('tick') : ''}${p} ${CBY[p].short}</a>` : `<a class="chip chs" href="${treeHref(p)}">${learned.has(p) ? ico('tick') : ''}${p} ${TREEN[p] || ''}</a>`).join('')}</div>
  <p class="sum">${c.sum}</p></header>`;
  const folded = [];
  STEPS.forEach((s, si) => {
    const blocks = s[0] === 'hook' ? [{ hook: 1 }] : (c[s[0]] || []);
    const slv = s[0] === 'maths' ? c.lvl : STEPLV[s[0]];
    h += `<section class="step" id="s-${s[0]}" aria-labelledby="h-${s[0]}"><h2 id="h-${s[0]}"><span class="sn">${si + 1}</span>${s[1]}${s[0] === 'maths' || s[0] === 'deeper' ? lpill(s[0] === 'deeper' ? Math.max(4, c.lvl) : c.lvl) : ''}</h2>`;
    let foldBuf = [], foldL = 9;
    const flush = () => { if (!foldBuf.length) return; const fid = 'f' + Math.random().toString(36).slice(2, 7); h += `<button type="button" class="disc" aria-expanded="false" aria-controls="${fid}">${ico('lock')}${LEVELS[foldL - 1]}: ${foldBuf.label || 'the next level'}. Show</button><div id="${fid}" hidden>${foldBuf.join('')}</div>`; foldBuf = []; foldL = 9; };
    blocks.forEach((b, bi) => {
      let lv = b.lvl || (s[0] === 'maths' ? (b.eqs || b.worked ? c.lvl : 1) : s[0] === 'deeper' ? Math.max(4, c.lvl) : 1);
      if (s[0] === 'hook' || s[0] === 'intuition') lv = Math.min(lv, 2);
      const html = blockHTML(b, c, `${id}-${s[0]}-${bi}`);
      if (lv > maxLvl()) { foldBuf.push(html); foldL = Math.min(foldL, lv); foldBuf.label = foldBuf.label || b.fold || ({ maths: 'the equations', deeper: 'the research view', try: 'the extension', engine: 'more detail' }[s[0]] || 'more'); }
      else { flush(); h += html; }
    });
    flush();
    if (blocks.every(b => (b.lvl || 1) > maxLvl()) && blocks.length) folded.push(s[0]);
    h += `</section>`;
  });
  const isL = learned.has(id);
  h += `<div class="cendrow"><button type="button" class="learnbtn" id="learnB2" aria-pressed="${isL}"><span class="st${isL ? ' ok' : ''}"><i>${isL ? ico('tick') : ''}</i></span><span>${isL ? 'Learned' : 'Mark as learned'}</span></button>${idx < 12 ? `<a class="btn-os" href="#${MOD_IDS[idx + 1]}${flagsSuffix()}">Next: ${CBY[MOD_IDS[idx + 1]].short}${ico('chev')}</a>` : `<a class="btn-os" href="../../knowledge-tree/index.html#module-C">Finish: back to the tree${ico('chev')}</a>`}</div></div>`;
  $('#shb').innerHTML = h;
  const uc = W_.JetUnitCard.card(id, 'C'); if (uc) $('#s-deeper').append(uc);   /* the concept's unit, under the step text: kit/course/unit-card.js */
  /* footer */
  const prev = idx > 0 ? MOD_IDS[idx - 1] : null, next = idx < 12 ? MOD_IDS[idx + 1] : null;
  $('#cfootSlot').innerHTML = `<div class="cfoot"><a class="prv" ${prev ? `href="#${prev}${flagsSuffix()}"` : 'aria-disabled="true"'} aria-label="Previous: ${prev ? CBY[prev].name : 'none'}">${ico('chevL')}<span>${prev ? CBY[prev].short : 'Prev'}</span></a>
   <div class="mid"><button type="button" class="learnbtn" id="learnB" aria-pressed="${isL}"><span class="st${isL ? ' ok' : ''}"><i>${isL ? ico('tick') : ''}</i></span><span>${isL ? 'Learned' : 'Mark as learned'}</span></button><button type="button" class="stepnm" id="stepNm" aria-haspopup="true">Hook${ico('chevU')}</button></div>
   ${next ? `<a class="btn-p" href="#${next}${flagsSuffix()}"><span>${LAY.cls === 'phone' ? 'Next' : CBY[next].short}</span>${ico('chev')}</a>` : `<a class="btn-p" href="../../knowledge-tree/index.html#module-C"><span>${LAY.cls === 'phone' ? 'Finish' : 'Finish: back to the tree'}</span>${ico('chev')}</a>`}</div>`;
  ['#learnB', '#learnB2'].forEach(s => $(s) && $(s).addEventListener('click', () => toggleLearned(id)));
  $('#stepNm').addEventListener('click', () => { const sl = $('#steplist'); sl.innerHTML = STEPS.map(s => `<a href="#" data-s="${s[0]}">${s[1]}</a>`).join('') + `<button type="button" id="slLearn">${learned.has(id) ? ico('tick') + 'Learned' : 'Mark as learned'}</button>`; sl.classList.toggle('on'); $$('a', sl).forEach(a => a.addEventListener('click', e => { e.preventDefault(); sl.classList.remove('on'); const t = $('#s-' + a.dataset.s); if (t) { setCurLink(t.id); spyHold(RM ? 200 : 900); scrollIn(t, { margin: 0, smooth: true }); } })); $('#slLearn').addEventListener('click', () => { sl.classList.remove('on'); toggleLearned(id); }); });
  setSlinks(STEPS.map(s => ['s-' + s[0], s[1], folded.includes(s[0])]), 's-hook');
  bindSlinks();
  /* mount interactives */
  $$('.disc', $('#shb')).forEach(d => d.addEventListener('click', () => { const t = D_.getElementById(d.getAttribute('aria-controls')); t.hidden = false; d.remove(); mountIn(t); }));
  mountIn($('#shb'));
  $('#shb').scrollTo({ top: 0, behavior: 'instant' });
  scrollSpy($$('#shb .step'));
  if (step) { const t = $('#s-' + step); if (t) { const fold = t.querySelector('.disc'); if (fold) fold.click(); setCurLink(t.id); spyHold(1); navLater(() => { scrollIn(t, { margin: 0 }); spyHold(350); }, 40); } }
  navLater(() => { const hh = $('#cH'); hh && hh.focus({ preventScroll: true }); }, 50);
  UI.step = step || 'hook'; MC.last = id + '-' + UI.step; saveMC();
}
function mountIn(root) {
  $$('[data-mount]', root).forEach(el => { if (el.dataset.done) return; el.dataset.done = 1; const [kind, name, key] = el.dataset.mount.split('|'); safe(kind + ' ' + name, () => { const reg = kind === 'toy' ? TOYS : kind === 'instr' ? INSTR : kind === 'try' ? TRIES : kind === 'worked' ? { w: mountWorked } : {}; const fn = reg[kind === 'worked' ? 'w' : name]; if (!fn) throw new Error('missing ' + name); const r = fn(el, { key, name, sheet: true, cid: UI.cid }); if (r && r.destroy) UI.mounts.push(r); }, el); });
  $$('.predict', root).forEach(bindPredict); $$('.quiz', root).forEach(bindQuiz); $$('.callouts', root).forEach(bindCallouts); $$('.eqs', root).forEach(bindEqs); $$('.seebtn', root).forEach(bindSee);
}
function blockHTML(b, c, key) {
  if (b.p) return `<p class="prose">${b.p}</p>`;
  if (b.hook) return `<div class="blk anb"><div><p class="hk">${c.hook}</p>${c.twist ? `<p class="tw"><b>The twist:</b> ${c.twist}</p>` : ''}</div><div class="pic">${PICS[c.id] ? PICS[c.id]() : ''}</div></div><p class="fact">${ico('bulb')}<span>${c.fact}${c.fsrc ? `<span class="srcl">Source: ${c.fsrc}.</span>` : ''}</span></p>`;
  if (b.toy) return `<div class="blk" data-mount="toy|${b.toy}|${key}"></div>`;
  if (b.instr) return `<div class="blk" data-mount="instr|${b.instr}|${key}"></div>`;
  if (b.tri) return `<div class="blk" data-mount="try|${b.tri}|${key}"></div>`;
  if (b.worked) return `<div class="blk" data-mount="worked|${b.worked}|${key}"></div>`;
  if (b.predict) { const q = b.predict; return `<div class="blk predict" data-key="${key}" data-a="${q.a}"><p class="pe">${ico('hand')}Predict first</p><p class="q">${q.q}</p><div class="opts${q.o.length <= 3 && q.o.every(x => x.length < 18) ? ' h' : ''}">${q.o.map((o, i) => `<button type="button" class="opt" data-i="${i}">${o}</button>`).join('')}</div><div class="reveal" hidden data-say='${esc(JSON.stringify(q.say || []))}'>${q.r}</div></div>`; }
  if (b.wait) return `<div class="blk wait"><p class="we">${ico('spark')}WAIT, WHAT?</p><p class="wh">${b.wait.h}</p><p>${b.wait.p}</p></div>`;
  if (b.see) return `<button type="button" class="btn-os seebtn" data-scene="${b.see.scene}" data-pins="${(b.see.pins || []).join(',')}" data-mode="${b.see.mode || ''}" data-desk="${(b.see.desk || []).join(',')}">${ico('engine')}See it in the engine</button>`;
  if (b.callouts) return `<div class="blk callouts" data-key="${key}">${b.callouts.map((q, i) => `<button type="button" class="callout" aria-pressed="false" data-i="${i}" data-c='${esc(JSON.stringify(q.do || {}))}'><span class="cn">${i + 1}</span><span>${q.t}</span></button>`).join('')}</div>`;
  if (b.eqs) return `<div class="blk eqs" data-key="${key}">${b.eqs.map((q, i) => `<div class="eqrow" data-i="${i}"><div class="eq">${E(q[0])}</div><div class="w">${q[1]}</div></div>`).join('')}<div class="nxs"><button type="button" class="btn-os nxbtn">${ico('chevD')}Next step</button></div></div>`;
  if (b.close) return `<p class="close">${b.close}</p>`;
  if (b.refs) return `<p class="ey" style="margin-top:8px">References</p><ul class="refs">${b.refs.map(r => `<li>${r}</li>`).join('')}</ul>`;
  if (b.open) return `<p class="ey" style="margin-top:16px">Open questions</p><ul class="oq">${b.open.map(r => `<li>${r}</li>`).join('')}</ul>`;
  if (b.ex) return `<p style="margin:16px 0 0"><a class="slnk" href="${b.ex[0]}">${ico('code')}${b.ex[1]}</a></p>`;
  if (b.table) return `<div class="blk tablew"><table class="tbl"><thead><tr>${b.table[0].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${b.table.slice(1).map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if (b.quiz) return `<div class="blk quiz" data-key="${c.id}">${b.quiz.map((q, i) => `<div class="qi" data-i="${i}" data-why="${esc(QWHY[QN[q[0]]] || '')}"><p class="qn"><span class="k">${i + 1}</span><span>${q[0]}</span></p><div class="opts">${shuffleOpts(q[1], c.id + i).map(o => `<button type="button" class="opt" data-ok="${o[1] == null ? 1 : 0}" data-x='${esc(o[1] || '')}'><span class="oi"></span><span>${o[0]}</span></button>`).join('')}</div><button type="button" class="shw">Show answer</button></div>`).join('')}<div class="score" hidden></div></div>`;
  if (b.html) return b.html;
  return '';
}
function shuffleOpts(o, seed) { const a = o.slice(); let s = 0; for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0; for (let i = a.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function bindPredict(el) {
  if (el.dataset.b) return; el.dataset.b = 1;
  const a = +el.dataset.a, rv = el.querySelector('.reveal'), say = JSON.parse(rv.dataset.say || '[]');
  $$('.opt', el).forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.i; $$('.opt', el).forEach(x => { x.disabled = true; x.classList.toggle('pick', x === b); x.classList.toggle('fade', x !== b && +x.dataset.i !== a); if (+x.dataset.i === a) { x.classList.add('ok'); x.insertAdjacentHTML('afterbegin', ico('tick')); } });
    const lead = i === a ? `<b>You said “${b.textContent}”. Exactly right.</b> ` : `<b>You said “${b.textContent}”. ${say[i] || 'It is the other way, and that surprise is worth having. Here is why:'}</b> `;
    rv.innerHTML = lead + rv.innerHTML; rv.hidden = false; announce(rv.textContent, true);
    bus.emit('predict', el.dataset.key);
  }));
}
function bindQuiz(el) {
  if (el.dataset.b) return; el.dataset.b = 1;
  const cid = el.dataset.key, qs = $$('.qi', el), first = MC.quiz[cid] && MC.quiz[cid].length === qs.length ? MC.quiz[cid].slice() : qs.map(() => null);
  const sc = el.querySelector('.score');
  const upd = () => {
    const done = first.filter(x => x != null).length, right = first.filter(x => x === 1).length;
    if (done === qs.length) {
      sc.hidden = false; const need = qs.length === 3 ? 2 : qs.length - 1;
      sc.innerHTML = `${ico(right >= need ? 'tick' : 'info')}<span>You scored <b>${right} of ${qs.length}</b> on first tries. ${right >= need ? 'That is a pass.' : 'Have another look at the steps above, then come back.'}</span>`;
      MC.quiz[cid] = first; saveMC();
      if (right >= need && !learned.has(cid)) { setLearned(cid, true); nudge(cid, true); }
    }
  };
  qs.forEach((q, qi) => {
    const opts = $$('.opt', q);
    const finish = () => { opts.forEach(o => { o.disabled = true; if (o.dataset.ok === '1') { o.classList.add('ok'); o.querySelector('.oi').innerHTML = ico('tick'); } }); q.querySelector('.shw').hidden = true; };
    if (first[qi] != null) { finish(); }
    opts.forEach(o => o.addEventListener('click', () => {
      const ok = o.dataset.ok === '1';
      if (first[qi] == null) first[qi] = ok ? 1 : 0;
      $$('.expl', q).forEach(x => x.remove());
      if (ok) { finish(); const why = q.dataset.why || ''; o.insertAdjacentHTML('afterend', `<div class="expl okx">${why || 'Correct.'}</div>`); announce(why || 'Correct.', true); }
      else { o.classList.add('no'); o.disabled = true; o.querySelector('.oi').innerHTML = ico('cross'); o.insertAdjacentHTML('afterend', `<div class="expl">Not quite: ${o.dataset.x}</div>`); announce('Not quite. ' + o.dataset.x, true); }
      upd();
    }));
    q.querySelector('.shw').addEventListener('click', () => { if (first[qi] == null) first[qi] = 0; finish(); upd(); });
  });
  upd();
}
function bindEqs(el) {
  if (el.dataset.b) return; el.dataset.b = 1;
  const rows = $$('.eqrow', el), btn = el.querySelector('.nxbtn');
  let n = maxLvl() >= 4 ? rows.length : 1;
  const paint = () => { rows.forEach((r, i) => r.classList.toggle('hid', i >= n)); if (n >= rows.length) btn.parentElement.hidden = true; else btn.innerHTML = `${ico('chevD')}Next step (${n} of ${rows.length})`; };
  btn.addEventListener('click', () => { n++; paint(); rows[n - 1] && scrollIn(rows[n - 1], { block: 'nearest', smooth: true }); });
  paint();
  $$('.sym', el).forEach(bindSym);
}
function bindSym(s) {
  const g = GLOSS[s.dataset.g]; if (!g) return;
  const on = () => { showTip(s, `<b>${g[0].replace(/<[^>]+>/g, '')}</b>: ${g[1]}`); if (g[2] != null) { ST.pinsOverride = null; CHIP.pinned.add(g[2]); updateChips(GL.on ? project3D : null); } };
  const off = () => { showTip(null); if (g[2] != null) { CHIP.pinned.delete(g[2]); updateChips(GL.on ? project3D : null); } };
  s.addEventListener('mouseenter', on); s.addEventListener('mouseleave', off); s.addEventListener('focus', on); s.addEventListener('blur', off);
  s.addEventListener('click', () => { on(); setTimeout(off, 2600); });
}
function bindCallouts(el) {
  if (el.dataset.b) return; el.dataset.b = 1;
  $$('.callout', el).forEach(b => b.addEventListener('click', () => {
    $$('.callout', el).forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    const d = JSON.parse(b.dataset.c || '{}');
    applyDo(d);
  }));
}
function applyDo(d) {
  setBandMin(false);   /* the learner asked to see the engine: give it the full band */
  if (d.mode) setMode(d.mode);
  if (d.preset) loadPreset(d.preset);
  if (d.set) setDesign(d.set);
  if (d.fly) setFly(d.fly);
  if (d.scene) setScene(d.scene, true);
  ST.pinsOverride = d.pins || null; ST.hl = d.hl || null; ST.forces = !!d.forces || (SCENES[ST.scene] || {}).forces;
  if (d.desk) renderDesk(d.desk);
  if (d.heat != null) { ST.heat = d.heat; $('#heatBtn').setAttribute('aria-pressed', ST.heat); }
  redrawStage(true);
  if (LAY.cls !== 'wide' && $('#shb').scrollTop > 0 && d.peek) { }
}
function bindSee(b) {
  if (b.dataset.b) return; b.dataset.b = 1;
  b.addEventListener('click', () => { const pins = b.dataset.pins ? b.dataset.pins.split(',').map(Number) : null; applyDo({ scene: b.dataset.scene, pins, mode: b.dataset.mode || null, desk: b.dataset.desk ? b.dataset.desk.split(',') : null }); announce('The engine on the stage now shows this.', true); });
}
function toggleLearned(id) { const on = !learned.has(id); setLearned(id, on); if (on) nudge(id); }
function toast(msg, undo) { const t = $('#toast'); $('#toastT').textContent = msg; t.classList.add('on'); const u = $('#toastU'); u.onclick = () => { undo && undo(); t.classList.remove('on'); }; clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 6000); }
function nudge(id, undo) {
  const i = MOD_IDS.indexOf(id), nx = MOD_IDS[i + 1], n = $('#nudge');
  const u = $('#nudgeU'); if (u) { u.hidden = !undo; u.onclick = () => { setLearned(id, false); n.classList.remove('on'); $('#app').classList.remove('nudging'); }; }
  $('#nudgeH').textContent = `${CBY[id].name}: learned.`; $('#app').classList.add('nudging');
  if (!nx) { $('#nudgeT').innerHTML = 'That was the last one. Back to the tree for the next module.'; $('#nudgeGo').onclick = () => location.href = '../../knowledge-tree/index.html#module-C'; }
  else { $('#nudgeT').innerHTML = `Next: ${CBY[nx].name}. <i>${CBY[nx].hookShort}</i>`; $('#nudgeGo').onclick = () => { n.classList.remove('on'); go(nx + flagsSuffix()); }; }
  setTimeout(() => n.classList.add('on'), 400); clearTimeout(nudge.t); nudge.t = setTimeout(() => { n.classList.remove('on'); $('#app').classList.remove('nudging'); }, 12000);
}
function refreshLearnedUI() {
  updateProgress();
  if (UI.view === 'concept') { const on = learned.has(UI.cid); ['#learnB', '#learnB2'].forEach(s => { const b = $(s); if (!b) return; b.setAttribute('aria-pressed', on); b.querySelector('.st').className = 'st' + (on ? ' ok' : ''); b.querySelector('.st i').innerHTML = on ? ico('tick') : ''; b.lastElementChild.textContent = on ? 'Learned' : 'Mark as learned'; }); }
  else if (UI.view === 'home') { const sc = $('#shb').scrollTop; renderHome(); $('#shb').scrollTop = sc; }
}

/* ---------- worked examples ---------- */
function mountWorked(el, o) {
  const c = CBY[o.cid]; const blk = c.maths.find(b => b.worked); const W = WORKED[blk.worked];
  let mine = false;
  const draw = () => {
    const d = mine ? (ST.cur && (!ST.cur.bad || ST.cur.bad === 'brake') ? ST.cur : null) : REF.A;
    const lines = d ? W(d, mine) : [['Your engine has no valid cycle right now. Move a slider back.', '']];
    el.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:6px"><p class="ct" style="margin:0">Worked example${mine ? ': your engine' : ': CFM56-7B-like at cruise'}</p><button type="button" class="toggle" aria-pressed="${mine}"><span class="tg"></span>Use my engine's numbers</button></div><ol class="worked">${lines.map(l => `<li class="${l[2] ? 'res' : ''}"><span>${l[0]}</span><span class="n">${l[1]}</span></li>`).join('')}</ol></div>`;
    el.querySelector('.toggle').addEventListener('click', () => { mine = !mine; draw(); });
  };
  draw();
  const h = () => { if (mine && el.isConnected) draw(); };
  bus.on('engine', h);
}
