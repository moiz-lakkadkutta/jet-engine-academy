/* ===== shell: caption, rail, sheet, lessons, quiz, search, lab ===== */
const SIMS = {};
const STG = { z: 1, tw: null, listeners: [] }; // stage zoom state; renderers subscribe
function stageSync() { STG.listeners.forEach(f => safe('stage', f)); }
function flyTo(z, dur) {
  z = clamp(z, 0, 5); S.zT = z;
  if (S.rm || dur === 0) { STG.tw = null; STG.z = z; dip(); return; }
  const z0 = STG.z, d = dur || clamp(700 + 380 * Math.abs(z - z0), 600, 1900); STG.tw = { z0, z1: z, t0: now(), d };
}
function dip() { const g = $('#gl'); if (!g) return; g.style.transition = 'opacity .15s'; g.style.opacity = '.3'; setTimeout(() => { g.style.opacity = ''; g.style.transition = ''; }, 150); }
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function tickZoom() {
  if (STG.tw) { const t = clamp((now() - STG.tw.t0) / STG.tw.d, 0, 1); STG.z = lerp(STG.tw.z0, STG.tw.z1, easeIO(t)); if (t >= 1) STG.tw = null; }
  const zi = Math.round(STG.z);
  if (zi > (XST.zoomMax || 0)) { XST.zoomMax = zi; saveX(); }
  if (S.mode === 'zoom' && S.cap === 'stop' && Math.abs(STG.z - zi) < .02 && zi !== S.capStop) { S.capStop = zi; renderCap(); }
  syncRail(); syncScale();
}

/* ---------- caption (zoom mode) ---------- */
function capNav(prev, primary, onP, extra) {
  return `<div class="navrow">${prev ? `<button class="ib" id="cPrev" aria-label="${prev}">${ico('chevL')}</button>` : ''}<button class="btn-p" id="cNext">${primary}${ico('chevR')}</button>${extra || ''}</div>`;
}
function stageCtl(k) {
  if (k === 0) return `<div class="sct">${FAM.map(f => `<button class="sc" data-fam="${f.id}" aria-pressed="${S.fam === f.id}">${f.n}</button>`).join('')}</div><p class="capnote" id="capNote">${S.fam ? FAM.find(f => f.id === S.fam).w : 'Tap a family to light up its parts.'}</p>`;
  if (k === 1) return `<div class="sct"><button class="sc" data-tg="cool" aria-pressed="${S.cool}"><span class="sw"></span>Cooling air</button><button class="sc" data-tg="coat" aria-pressed="${S.coat}"><span class="sw"></span>Coating</button></div><p class="capnote" id="capNote"></p>`;
  if (k === 2) return `<div class="sct">${['Equiaxed', 'Columnar', 'Single'].map((n, i) => `<button class="sc" data-grain="${i}" aria-pressed="${S.grain === i}">${n}</button>`).join('')}<button class="sc" data-tg="weak" aria-pressed="${S.weak}"><span class="sw"></span>Show weak links</button></div><p class="capnote" id="capNote"></p>`;
  if (k === 3) return `<div class="ssl"><label for="tbcR">Coat thickness</label><input type="range" id="tbcR" min="0" max="300" step="5" value="${S.tbc}"><output id="tbcO"></output></div><p class="capnote" id="capNote"></p>`;
  if (k === 4) return `<div class="ssl"><label for="gpR">Cube fraction</label><input type="range" id="gpR" min="0" max="75" step="1" value="${Math.round(S.gpf * 100)}"><output id="gpO"></output></div><div class="sct"><button class="sc" data-tg="raft" aria-pressed="${S.raft}"><span class="sw"></span>After 1,000 hours hot under load</button></div><p class="capnote" id="capNote"></p>`;
  if (k === 5) return `<div class="sct"><button class="sc" data-ord="1" aria-pressed="${S.order}">γ′ (ordered)</button><button class="sc" data-ord="0" aria-pressed="${!S.order}">γ (random)</button><button class="sc" id="slipBtn">Slip it</button></div><p class="capnote" id="capNote"></p>`;
  return '';
}
function stopRO(k) {
  if (k === 1) { const m = metalT1(); return [[S.cool ? fmt(m) : (S.coat ? '1,650' : '1,700'), '°C', 'Metal, about', !S.cool], ['1,700', '°C', 'Gas', true]]; }
  if (k === 2) return [[['0', '+25', '+50'][S.grain], '°C', 'Extra temperature the blade can take']];
  if (k === 3) { const r = XS.coatSolve({ tTBC: S.tbc * 1e-6 }); return [[fmt(r.Tbc), '°C', 'Metal surface'], [fmt(r.Tsurf), '°C', 'Coat surface']]; }
  if (k === 4) return [['about ' + fmt(strengthGP(S.gpf)), 'MPa', 'Strength'], [fmt(S.gpf * 100), '%', 'Cubes']];
  if (k === 5) return [[S.slip % 2 ? 'faulted' : 'perfect', '', 'Order on the slip plane']];
  return null;
}
const metalT1 = () => S.cool ? (S.coat ? 1000 : 1050) : 1650;
const strengthGP = f => 250 + 650 * Math.pow(clamp(f / 0.7, 0, 1.08), 1.2);
function capNoteText(k) {
  if (k === 1) return !S.cool ? 'Melts in seconds: without the cooling air the metal heads for the gas temperature.' : !S.coat ? 'Coating off: metal about 50 °C hotter, and that alone costs most of its creep life.' : 'Both on: the metal sits about 700 °C below the gas.';
  if (k === 2) return S.grain === 2 ? (S.weak ? 'Single crystal: there are no weak links to show.' : 'One crystal, no seams. Gaining about 50 °C or more over equiaxed.') : S.grain === 1 ? 'Columnar: boundaries run along the blade, so none face the pull.' : 'Equiaxed: boundaries everywhere, and hot boundaries slide.';
  if (k === 3) return S.tbc === 0 ? 'No coat: the metal takes the full heat.' : 'Thicker coat, cooler metal, but returns diminish and thick coats spall sooner.';
  if (k === 4) return S.gpf < 0.2 ? 'Few cubes: dislocations glide freely through the open field.' : S.gpf < 0.55 ? 'More cubes: dislocations bow and squeeze round them.' : 'A wall of cubes: dislocations are trapped in the narrow lanes.';
  if (k === 5) return S.slip % 2 ? 'Wrong neighbours: an anti-phase boundary. Press again to send the second dislocation.' : S.slip ? 'Healed: the second dislocation restored the order. Dislocations must travel in pairs.' : S.order ? 'Aluminium on the corners (orange), nickel on the faces.' : 'Random: any atom on any site, so slipping costs nothing extra.';
  return '';
}
function roHTML(list) { return list ? `<div class="nums">${list.map(r => `<div class="ro"><div class="v${r[3] ? ' hot' : ''}">${r[0]}<span class="u">${r[1]}</span></div><div class="l">${r[2]}</div></div>`).join('')}</div>` : ''; }
function lessonsLinks(ls) { return `<div class="lsl">${ls.map(id => `<button class="lnk" data-open="${id}">${BY[id].n}${ico('chevR')}</button>`).join('')}</div>`; }
function renderCap(force) {
  const el = $('#capIn'); if (!el) return;
  let html = '', k = S.capStop;
  if (S.cap === 'hero') {
    const ret = ST.get('jet-x-intro') === '1' && XST.last && BY[XST.last];
    html = `<div class="capbody"><p class="eyebrow">Materials &amp; manufacturing</p><h1 class="h1s">The metal that works above its own melting point</h1><p class="body">Each of these blades is smaller than your hand, carries a load like a bus hanging from it, and sits in gas about 370 °C hotter than the point where its own alloy starts to melt. Four tricks keep it alive, and each one lives at a different size.</p>
    <p class="likel">What do you think saves it?</p><div class="predict">${['Cold air blown through it', 'A ceramic coat', 'No grain boundaries', 'Billions of tiny cubes'].map(t => `<button class="sc" data-pred="1">${t}</button>`).join('')}</div><p class="fb hide" id="predFb">Yes, and the other three too. Each one is hiding at a different size. Let’s zoom.</p></div>
    ${capNav(null, ret ? 'Continue: ' + esc(BY[XST.last].n) : 'Zoom in', null, `<button class="lnk" id="cSkip">${ret ? 'Zoom in' : 'Skip to the lessons'}</button>`)}`;
  } else if (S.cap === 'finish') {
    html = `<div class="capbody"><p class="eyebrow">Nine powers of ten</p><h1 class="h1s">Nine powers of ten, one blade.</h1><p class="body">Cooling, one crystal, a ceramic coat, ordered cubes. You have seen the four tricks. Now learn each well enough to use it.</p><div class="lsl"><button class="lnk" id="fLab">Open the tensile lab${ico('chevR')}</button><button class="lnk" id="fAll">See all 14 lessons${ico('chevR')}</button></div></div>${capNav('Back to the atoms', 'Start lesson 1: what metals are')}`;
  } else {
    const s = STOPS[k];
    html = `<div class="capbody"><p class="eyebrow">${ZN[k].e}</p><h1 class="h1s">${s.h}</h1>${roHTML(stopRO(k))}<p class="body">${s.b}</p><p class="likel">Think of it like</p><p class="like">${s.like}</p><p class="tryl">${ico('hand')}<span><b>Try:</b> ${s.tr}</span></p>${stageCtl(k)}${lessonsLinks(s.ls)}</div>${capNav(k > 0 ? 'Zoom out' : null, k < 5 ? 'Zoom in: ' + ZN[k + 1].n : 'Finish')}`;
  }
  const key = S.cap + k + S.fam;
  if (!force && el.dataset.k === key) { refreshCapLive(); return; }
  el.dataset.k = key; el.innerHTML = html; bindCap(); refreshCapLive();
}
function refreshCapLive() {
  const k = S.capStop, n = $('#capNote');
  if (S.cap === 'stop' && n && k > 0) n.textContent = capNoteText(k);
  if (S.cap === 'stop') { const nm = $('#capIn .nums'); const r = stopRO(k); if (nm && r) nm.outerHTML = roHTML(r); }
  const o = $('#tbcO'); if (o) o.textContent = S.tbc + ' µm';
  const g = $('#gpO'); if (g) g.textContent = Math.round(S.gpf * 100) + '%';
  $$('#capIn input[type=range]').forEach(i => i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%'));
}
function bindCap() {
  const el = $('#capIn');
  $$('[data-pred]', el).forEach(b => b.onclick = () => { $$('[data-pred]', el).forEach(x => x.setAttribute('aria-pressed', 'true')); $('#predFb').classList.remove('hide'); });
  const nx = $('#cNext'), pv = $('#cPrev');
  if (S.cap === 'hero') {
    const ret = ST.get('jet-x-intro') === '1' && XST.last && BY[XST.last];
    nx.onclick = () => ret ? openConcept(XST.last) : goStop(1);
    $('#cSkip').onclick = () => ret ? goStop(1) : openSheet('contents');
  } else if (S.cap === 'finish') {
    nx.onclick = () => openConcept('x1'); pv.onclick = () => goStop(5);
    $('#fLab').onclick = () => openLab('tensile'); $('#fAll').onclick = () => openSheet('contents');
  } else {
    const k = S.capStop; nx.onclick = () => k < 5 ? goStop(k + 1) : finish(); if (pv) pv.onclick = () => goStop(k - 1);
  }
  $$('[data-open]', el).forEach(b => b.onclick = () => openConcept(b.dataset.open));
  $$('[data-fam]', el).forEach(b => b.onclick = () => { S.fam = S.fam === b.dataset.fam ? null : b.dataset.fam; S.hi = S.fam ? FAM.find(f => f.id === S.fam).p : []; $$('[data-fam]', el).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.fam === S.fam))); $('#capNote').textContent = S.fam ? FAM.find(f => f.id === S.fam).w : 'Tap a family to light up its parts.'; stageSync(); });
  $$('[data-tg]', el).forEach(b => b.onclick = () => { const k = b.dataset.tg; S[k] = !S[k]; b.setAttribute('aria-pressed', String(S[k])); refreshCapLive(); stageSync(); });
  $$('[data-grain]', el).forEach(b => b.onclick = () => { S.grain = +b.dataset.grain; $$('[data-grain]', el).forEach(x => x.setAttribute('aria-pressed', String(x === b))); refreshCapLive(); stageSync(); });
  $$('[data-ord]', el).forEach(b => b.onclick = () => { S.order = b.dataset.ord === '1'; S.slip = 0; $$('[data-ord]', el).forEach(x => x.setAttribute('aria-pressed', String(x === b))); refreshCapLive(); stageSync(); });
  const sl = $('#slipBtn'); if (sl) sl.onclick = () => { S.slip++; refreshCapLive(); stageSync(); };
  const t = $('#tbcR'); if (t) t.oninput = () => { S.tbc = +t.value; refreshCapLive(); stageSync(); };
  const g = $('#gpR'); if (g) g.oninput = () => { S.gpf = +g.value / 100; refreshCapLive(); stageSync(); };
}
function goStop(k) {
  endIntro(); S.cap = 'stop'; S.capStop = clamp(k, 0, 5); XST.stop = S.capStop; saveX();
  if (S.mode !== 'zoom') setMode('zoom');
  if (k !== 0) { S.fam = null; S.hi = []; }
  flyTo(S.capStop); renderCap(true); stageSync();
}
function finish() { S.cap = 'finish'; renderCap(true); }

/* ---------- rail ---------- */
function buildRail() {
  const r = $('#rail'); const decs = [0, 1, 2, 4, 6, 9];
  let html = '<div class="trk"></div><div class="fill"></div>';
  for (let k = 0; k < 5; k++) { const n = decs[k + 1] - decs[k]; for (let j = 1; j < n; j++) html += `<i class="tk" data-p="${k + j / n}"></i>`; }
  html += ZN.map((z, k) => `<button class="rn" data-k="${k}" tabindex="-1" aria-label="${z.n}, ${z.s}"><i class="d"></i><span class="t">${z.n}</span><span class="s">${z.s}</span></button>`).join('');
  html += `<input type="range" min="0" max="5" step="0.01" value="${STG.z}" aria-label="Zoom: 1 metre to 1 nanometre"><div class="thumb"><i></i></div>`;
  r.innerHTML = html;
  const inp = $('input', r);
  inp.addEventListener('input', () => { endIntro(); STG.tw = null; STG.z = +inp.value; S.zT = STG.z; if (S.mode === 'zoom') { S.cap = 'stop'; } });
  inp.addEventListener('change', () => { const k = Math.round(STG.z); if (Math.abs(STG.z - k) < .12) flyTo(k, 300); });
  $$('.rn', r).forEach(b => b.onclick = () => goStop(+b.dataset.k));
  // tapping a node: input covers nodes; detect click near a node on pointerup without drag
  let pd = null;
  inp.addEventListener('pointerdown', e => { pd = { x: e.clientX, z: STG.z }; });
  inp.addEventListener('pointerup', e => { if (pd && Math.abs(e.clientX - pd.x) < 6) { const rr = r.getBoundingClientRect(); const z = clamp((e.clientX - rr.left) / rr.width * 5, 0, 5); goStop(Math.round(z)); } pd = null; });
  syncRail();
}
function syncRail() {
  const r = $('#rail'); if (!r) return; const p = STG.z / 5 * 100;
  const th = $('.thumb', r); if (th) th.style.left = p + '%';
  const f = $('.fill', r); if (f) f.style.width = p + '%';
  $$('.rn', r).forEach(b => { const k = +b.dataset.k; b.style.left = k * 20 + '%'; b.classList.toggle('vis', k <= (XST.zoomMax || 0)); if (Math.round(STG.z) === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  $$('.tk', r).forEach(t => t.style.left = (+t.dataset.p * 20) + '%');
  const inp = $('input', r); if (inp && D_.activeElement !== inp) inp.value = STG.z;
}
const CMP = [[1, 'a door’s width'], [0.01, 'a fingernail'], [0.001, 'a pinhead'], [1e-4, 'a human hair'], [1e-6, 'a bacterium'], [1e-9, 'ten atoms in a row']];
function frameW(z) { const k = Math.min(4, Math.floor(z)), f = z - k; return Math.exp(lerp(Math.log(ZN[k].W), Math.log(ZN[k + 1].W), f)); }
function syncScale() {
  const sb = $('#scalebar'); if (!sb) return;
  const wm = frameW(STG.z), pxW = LAY.cls === 'wide' && S.mode === 'lesson' ? LAY.w - Math.min(600, LAY.w * .46) : LAY.w;
  let best = 1e-12; for (let e = -10; e <= 1; e++) [1, 2, 5].forEach(m => { const L = m * Math.pow(10, e); if (L <= 0.25 * wm && L > best) best = L; });
  const px = best / wm * pxW; $('.bar', sb).style.width = px.toFixed(1) + 'px';
  const u = best >= 1 ? [1, 'm'] : best >= 0.01 ? [0.01, 'cm'] : best >= 1e-3 ? [1e-3, 'mm'] : best >= 1e-6 ? [1e-6, 'µm'] : [1e-9, 'nm'];
  $('.len', sb).textContent = fmt(best / u[0], 0) + ' ' + u[1];
  let c = CMP[0][1]; for (const [L, t] of CMP) if (best <= L * 3) c = t; $('.cmp', sb).textContent = c;
}

/* ---------- modes ---------- */
function setMode(m) {
  S.mode = m; const a = $('#app');
  a.classList.toggle('zoom', m === 'zoom'); a.classList.toggle('lesson', m === 'lesson');
  if (m === 'lesson') setDetent(S.detent, true);
  stageSync(); syncScale();
}
function endIntro() { const a = $('#app'); if (a.classList.contains('intro')) { a.classList.remove('intro'); ST.set('jet-x-intro', '1'); clearTimeout(INTRO.t); INTRO.done = 1; } }
const INTRO = {};
function startIntro() {
  const a = $('#app'); a.classList.add('intro'); S.cap = 'hero'; renderCap(true);
  const g = $('#inGas'), m = $('#inMelt'), line = $('#introLine'), nums = $('#introNums');
  const count = (el, to, ms) => { const t0 = now(); const f = () => { if (INTRO.done) return; const t = clamp((now() - t0) / ms, 0, 1), e = 1 - Math.pow(1 - t, 3); el.firstChild.nodeValue = fmt(to * e); if (t < 1) requestAnimationFrame(f); }; f(); };
  INTRO.t = setTimeout(() => { nums.classList.add('on'); count(g, 1700, 1600); count(m, 1330, 1600); line.textContent = 'This blade should be a puddle.'; line.classList.add('on');
    INTRO.t = setTimeout(() => { line.classList.remove('on'); INTRO.t = setTimeout(() => { line.textContent = 'It lasts for thousands of flights instead.'; line.classList.add('on'); INTRO.t = setTimeout(() => { endIntro(); }, 2300); }, 350); }, 2000); }, 1500);
  const skip = e => { if (e && e.target && e.target.closest && e.target.closest('#rail')) return; endIntro(); };
  ['pointerdown', 'keydown', 'wheel'].forEach(ev => W_.addEventListener(ev, skip, { once: true, passive: true }));
}

/* ---------- sheet ---------- */
function detents() { if (LAY.cls === 'phone') return [132, Math.round(LAY.h * .6), LAY.h - 52]; return [Math.round(LAY.h * .35), Math.round(LAY.h * .62), LAY.h - 56]; }
function setDetent(i, silent) {
  S.detent = clamp(i, 0, 2); if (LAY.cls === 'wide') return;
  const hh = detents()[S.detent]; $('#app').style.setProperty('--sh', hh + 'px'); if (!silent) stageSync();
}
function openSheet(view, arg) {
  endIntro(); if (S.mode !== 'lesson') { if (LAY.cls !== 'wide' && S.detent === 0) S.detent = 1; setMode('lesson'); }
  if (view === 'contents' || view === 'start' || view === 'use' || view === 'practise') { S.view = view; S.cur = null; renderSheet(arg); if (view === 'contents' && !arg) posePark(null); }
}
function closeSheet() { setMode('zoom'); S.cap = S.cap === 'hero' ? 'stop' : S.cap; S.capStop = Math.round(STG.z); renderCap(true); }
function actOf() { if (S.view === 'concept') return BY[S.cur].act; if (S.view === 'contents') return S.actScroll || ''; return S.view; }
function renderHeader() {
  const sh = $('#shh'), c = S.view === 'concept' ? BY[S.cur] : null, cur = actOf();
  let html = `<div class="acts" role="navigation" aria-label="Acts">${ACTS.map(a => `<button class="act" data-act="${a.id}" aria-current="${a.id === cur}">${a.n}</button>`).join('')}<button class="sib" id="shClose" aria-label="Close lessons and explore the stage">${ico('close')}</button></div>`;
  if (c) {
    html += `<div class="chd"><div class="tr1"><h2 id="cTitle" tabindex="-1">${esc(c.n)}</h2>${lpill(c.l)}</div><div class="stepstrip" role="tablist" aria-label="Steps">${STEPS.map((s, i) => `<button data-st="${i}" ${i === S.step ? 'aria-current="step"' : ''} class="${i < S.step ? 'done' : ''}" aria-label="${s}"><i></i><span class="sl">${s}</span></button>`).join('')}</div></div>`;
  }
  sh.innerHTML = html;
  $$('[data-act]', sh).forEach(b => b.onclick = () => goAct(b.dataset.act));
  $('#shClose').onclick = closeSheet;
  $$('[data-st]', sh).forEach(b => b.onclick = () => gotoStep(+b.dataset.st));
  const ca = $('.act[aria-current=true]', sh); if (ca) try { ca.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch (e) {}
}
function goAct(a) {
  if (['start', 'use', 'practise'].includes(a)) { S.view = a; S.cur = null; renderSheet(); return; }
  S.view = 'contents'; S.cur = null; S.actScroll = a; renderSheet(a);
}
function nextUp() { for (const id of ORDER) { const c = BY[id]; if (!isL(id) && (c.pre || []).every(p => isL(p))) return id; } for (const id of ORDER) if (!isL(id)) return id; return null; }
function renderSheet(arg) {
  renderHeader(); const col = $('#shc'), body = $('#shb'); col.innerHTML = ''; col.className = 'col view';
  if (S.view === 'contents') renderContents(col);
  else if (S.view === 'start') renderStart(col);
  else if (S.view === 'use') renderUse(col);
  else if (S.view === 'practise') renderPractise(col);
  else if (S.view === 'concept') renderConcept(col);
  mountAll(col); renderFoot();
  body.scrollTop = 0;
  if (arg && S.view === 'contents') { const g = $('#ag-' + arg); if (g) body.scrollTop = g.offsetTop - 8; }
  updateProgress();
}
function crow(id) {
  const c = BY[id], ok = isL(id), later = c.l > S.level;
  return `<button class="crow" data-open="${id}"><span class="st${ok ? ' ok' : ''}">${ok ? ico('tick') : ''}</span><span class="tx"><span class="n">${esc(c.n)}</span><span class="m">${esc(c.one)}</span></span><span class="zi">${later ? '<span class="later">later</span>' : lpill(c.l)}<span class="zic">${c.proc ? 'Making' : ZN[c.z].n}</span></span></button>`;
}
function renderContents(col) {
  const nu = nextUp(), c = nu && BY[nu];
  let html = `<h1 class="h1x">Materials &amp; manufacturing</h1><p class="sub">Fourteen lessons, each parked at one size of the zoom. ${LEARNED.size ? `You have learned ${ORDER.filter(isL).length} of 14.` : 'Start at the top, or jump to whatever you are curious about.'}</p>`;
  if (c) html += `<button class="nextcard" data-open="${nu}"><span class="eb">${ORDER.filter(isL).length ? 'Next up' : 'Start here'}</span><h3>${esc(c.n)}</h3><p class="an">${esc(c.like)}</p><span class="btn-p">Start this lesson${ico('chevR')}</span></button>`;
  else html += `<div class="nextcard"><span class="eb">All 14 learned</span><h3>You have finished the module.</h3><p class="an">Now use it: the case files put everything to work.</p></div>`;
  ACTS.filter(a => a.t).forEach(a => { html += `<div class="ag" id="ag-${a.id}"><h3>${a.t}</h3>${C.filter(x => x.act === a.id).sort((p, q) => ORDER.indexOf(p.id) - ORDER.indexOf(q.id)).map(x => crow(x.id)).join('')}</div>`; });
  html += `<div class="ag"><h3>And then</h3><button class="crow" data-act2="use"><span class="st"></span><span class="tx"><span class="n">Use it: three case files</span><span class="m">Choose a blade material, estimate a disc’s life, plan a fleet inspection.</span></span><span class="zi">${lpill(4)}</span></button><button class="crow" data-act2="practise"><span class="st"></span><span class="tx"><span class="n">Practise: notebooks and kitchen experiments</span><span class="m">Real data analysis in Python, and four experiments with a paperclip, dye, ice and a carrier bag.</span></span><span class="zi">${lpill(1)}</span></button></div>`;
  html += sourcesFold();
  col.innerHTML = html;
  $$('[data-act2]', col).forEach(b => b.onclick = () => goAct(b.dataset.act2));
}
function sourcesFold() { return `<details class="fold" style="margin-top:28px"><summary>${ico('chevR')}Sources and how sure we are</summary><table class="tbl"><tbody>${SOURCES.map(s => `<tr><td>${s[0]}</td><td>${s[1]}</td></tr>`).join('')}</tbody></table><p class="note">Figures marked “about” are typical values; simulator constants marked illustrative are teaching models, not design data.</p></details>`; }
function renderStart(col) {
  const found = (XST.surprises || []).length;
  col.innerHTML = `<h1 class="h1x">Start here</h1><p class="sub">This module follows one turbine blade through nine powers of ten. Every lesson is parked at one size, so you always know where in the zoom you are. The stage behind this sheet is your microscope: it moves with every lesson.</p>
  <div class="slabel">The six sizes</div>${ZN.map((z, k) => `<button class="crow" data-stop="${k}"><span class="st">${k}</span><span class="tx"><span class="n">${z.n} · ${z.s}</span><span class="m">${STOPS[k].h}</span></span><span class="zi"><span class="zic">${C.filter(c => c.z === k && !c.proc).map(c => c.id).join(' ')}</span></span></button>`).join('')}
  <div class="slabel">Choose your level</div><p class="sub" style="margin-bottom:10px">Content above your level is folded behind “Show more”, never removed.</p><div class="seg" id="stLvl"></div>
  <div class="slabel">Surprises <span class="later">${found} of 10 found</span></div><p class="sub" style="margin-bottom:12px">Ten things that sound wrong and are true. Guess first, then flip.</p><div class="sstrip" id="sstrip"></div>
  <div class="slabel">Think of it like</div><div class="tblw"><table class="tbl atbl"><tbody>${ANALOGY.map(a => `<tr><td><button class="slnk" data-open="${a[1]}" style="min-height:32px">${a[0]}</button></td><td>${a[2]}</td></tr>`).join('')}</tbody></table></div>${sourcesFold()}`;
  segc($('#stLvl', col), LEVELS.map((l, i) => [String(i + 1), l[0]]), String(S.level), v => setLevel(+v));
  const ss = $('#sstrip', col); for (let i = 1; i <= 10; i++) { const d = h('div', { 'data-surp': i }); ss.appendChild(d); }
  $$('[data-stop]', col).forEach(b => b.onclick = () => { closeSheet(); goStop(+b.dataset.stop); });
}
function renderPractise(col) {
  col.innerHTML = `<h1 class="h1x">Practise</h1><p class="sub">Hands-on work: four Python notebooks with real-looking data, and four kitchen-table experiments. Solutions are hidden until you ask.</p>
  <div class="slabel">Notebooks</div>${NOTEBOOKS.map(n => `<div class="nb"><span class="gt">${ico('nb')}</span><div><h4>${n[1]}</h4><p>${n[4]}</p><div class="meta">${lpill(n[2])}<span>${n[3]}</span><code>exercises/${n[0]}</code></div></div></div>`).join('')}
  <p class="note">Open them in Jupyter, VS Code or Colab with numpy, matplotlib and pandas. Data are in <code>assets/</code> and regenerate with <code>exercises/make_data.py</code>. Solutions: the matching <code>*_solutions.ipynb</code>.</p>
  <div class="slabel">Kitchen-table experiments</div>${KITCHEN.map((k, i) => `<div class="kc"><h3>${k.t} ${lpill(k.l)}</h3><h4>You need</h4><p>${k.need}</p><h4>Steps</h4><ol>${k.steps.map(s => `<li>${s}</li>`).join('')}</ol><h4>Your results</h4><div class="tblw"><table class="tbl ktab"><thead><tr>${k.table.map(t => `<th>${t}</th>`).join('')}</tr></thead><tbody>${[0, 1, 2].map(() => `<tr>${k.table.map(t => `<td><input aria-label="${t}"></td>`).join('')}</tr>`).join('')}</tbody></table></div><details class="fold"><summary>${ico('chevR')}What you should see, and why</summary><p><b>What you should see.</b> ${k.see}</p><p style="margin-top:8px"><b>Why.</b> ${k.why}</p></details><div class="safety">${ico('warn')}<span><b>Safety.</b> ${k.safe}</span></div></div>`).join('')}`;
}

/* ---------- concept ---------- */
function openConcept(id, step) {
  if (!BY[id]) return; endIntro();
  const changed = S.cur !== id; S.view = 'concept'; S.cur = id; XST.last = id; saveX();
  if (changed) { S.chap = 0; S.step = 0; }
  if (S.mode !== 'lesson') { if (LAY.cls !== 'wide' && S.detent === 0) S.detent = 1; setMode('lesson'); }
  renderSheet(); posePark(id);
  if (step != null) setTimeout(() => gotoStep(step, true), 60);
  try { history.replaceState(null, '', '#' + id + (step ? '/' + SKEY[step] : '')); } catch (e) {}
}
function chapter(c) { return c.ch ? c.ch[S.chap] : c; }
function posePark(id, eng) {
  const c = id && BY[id];
  if (!c) { S.hi = []; S.proc = false; stageSync(); return; }
  const ch = chapter(c);
  S.proc = !!(c.proc && eng);
  if (eng) {
    const seq = c.eng; const ez = ch.ez != null ? ch.ez : c.ez != null ? c.ez : (seq ? seq[seq.length - 1] : (ch.z != null ? ch.z : c.z));
    S.hi = ch.ehi || c.ehi || ch.hi || c.hi || [];
    if (seq && !S.rm) { let i = 0; const go = () => { if (S.cur !== id) return; flyTo(seq[i]); if (++i < seq.length) setTimeout(go, 1500); }; go(); } else flyTo(ez);
    if (c.proc) S.hi = [];
  } else { S.hi = ch.hi || c.hi || []; flyTo(ch.z != null ? ch.z : c.z); }
  stageSync();
}
function stepCard(i, inner, lvl) { return `<section class="step" id="st-${i}" data-step="${i}"><p class="se"><span class="n">${i + 1}</span>${STEPS[i]}${lvl ? dotsH(lvl) : ''}</p>${inner}</section>`; }
function renderConcept(col) {
  const c = BY[S.cur], ch = chapter(c), deepOpen = S.level >= c.dl, mathsFold = S.level <= 1;
  let html = '';
  if (c.ch) html += `<div class="chtabs" role="group" aria-label="Chapters">${c.ch.map((x, i) => `<button data-ch="${i}" aria-pressed="${i === S.chap}">${x.t}</button>`).join('')}</div>`;
  html += stepCard(0, ch.hook, 1);
  html += stepCard(1, ch.feel, 1);
  html += stepCard(2, (ch.engB || c.engB) + `<button class="btn-os engbtn" id="engGo">${ico('eye')}See it on the stage</button>`, 1);
  const m = ch.maths || c.maths;
  html += stepCard(3, mathsFold ? `<details class="fold"><summary>${ico('chevR')}Show the maths</summary>${m}</details>` : m, ch.l || c.l);
  html += stepCard(4, ch.tryit || c.tryit, ch.l || c.l);
  const deep = c.deeper + `<p style="margin-top:12px"><b>Reading</b></p><ul class="reads">${c.read.map(r => `<li>${r}</li>`).join('')}</ul>`;
  html += stepCard(5, deepOpen ? deep : `<details class="fold"><summary>${ico('chevR')}Show more (${LEVELS[c.dl - 1][0]})</summary>${deep}</details>`, c.dl);
  html += stepCard(6, `<div id="quiz"></div>`, c.l);
  html += `<div class="row" style="justify-content:space-between;margin-top:8px">${c.i > 0 ? `<button class="slnk" data-open="${ORDER[c.i - 1]}">${ico('chevL')}${esc(BY[ORDER[c.i - 1]].n)}</button>` : '<span></span>'}${c.i < 13 ? `<button class="slnk" data-open="${ORDER[c.i + 1]}">${esc(BY[ORDER[c.i + 1]].n)}${ico('chevR')}</button>` : ''}</div>`;
  col.innerHTML = html;
  $$('[data-ch]', col).forEach(b => b.onclick = () => { S.chap = +b.dataset.ch; const st = $('#shb').scrollTop; renderSheet(); posePark(c.id); $('#shb').scrollTop = Math.min(st, $('#st-0').offsetTop); });
  $('#engGo').onclick = () => { posePark(c.id, true); if (LAY.cls !== 'wide') setDetent(0); };
  renderQuiz($('#quiz', col), c);
  bindSpy();
}
function renderQuiz(host, c) {
  const st = XST.quiz[c.id] || [], need = c.pass || 2;
  host.innerHTML = c.quiz.map((q, qi) => `<div class="q" data-q="${qi}"><p class="qt"><span class="n">${qi + 1}</span><span>${q[0]}</span></p>${q[1].map((o, oi) => `<button class="opt" data-o="${oi}"><span class="mk"></span><span>${o}</span></button>`).join('')}<div class="whyh"></div></div>`).join('') + `<div class="qres" aria-live="polite"></div>`;
  const paint = () => {
    let right = 0, answered = 0;
    $$('.q', host).forEach((qe, qi) => {
      const a = st[qi], q = c.quiz[qi]; if (a == null || a < 0) return; answered++; if (a === q[2]) right++;
      $$('.opt', qe).forEach((b, oi) => { b.disabled = true; b.classList.toggle('ok', oi === q[2]); b.classList.toggle('bad', oi === a && a !== q[2]); $('.mk', b).innerHTML = oi === q[2] ? ico('tick') : oi === a ? ico('close') : ''; });
      $('.whyh', qe).innerHTML = `<p class="why"><b>${a === q[2] ? 'Right.' : 'Not quite: the answer is “' + q[1][q[2]] + '”.'}</b> ${q[3]}</p>`;
    });
    const res = $('.qres', host), passed = right >= need;
    if (answered === c.quiz.length) {
      if (passed && !isL(c.id)) { setLearned(c.id, true); updateProgress(); celebrate(c); }
      res.innerHTML = `<p>${right} of ${c.quiz.length} right. ${passed ? (isL(c.id) ? '<span class="learned">' + ico('tick') + 'Learned</span> ' + esc(c.skill) : '') : 'You need ' + need + ' to pass. Read the explanations, then try again.'}</p>${passed ? '' : '<button class="btn-os" id="qRetry">' + ico('reset') + 'Try again</button>'}`;
      const rt = $('#qRetry', host); if (rt) rt.onclick = () => { XST.quiz[c.id] = []; saveX(); renderQuiz(host, c); };
    } else res.innerHTML = `<p style="color:var(--s-ink-2)">Answer all ${c.quiz.length} to finish this lesson (${need} right to pass).</p>`;
    renderFoot();
  };
  $$('.opt', host).forEach(b => b.onclick = () => { const qi = +b.closest('.q').dataset.q; st[qi] = +b.dataset.o; XST.quiz[c.id] = st; saveX(); paint(); });
  paint();
}
function celebrate(c) {
  const nu = nextUp(); const n = $('#nudge');
  $('p', n).textContent = c.skill + (nu ? ' Next: ' + BY[nu].n.toLowerCase() + '.' : ' That was the last one.');
  const b = $('.btn-p', n); b.innerHTML = nu ? 'Go' + ico('chevR') : 'Use it' + ico('chevR'); b.onclick = () => { n.classList.remove('on'); nu ? openConcept(nu) : goAct('use'); };
  n.classList.add('on'); clearTimeout(celebrate.t); celebrate.t = setTimeout(() => n.classList.remove('on'), 6000);
}
let spyRaf = 0;
function bindSpy() {
  const body = $('#shb');
  body.onscroll = () => { if (spyRaf) return; spyRaf = requestAnimationFrame(() => { spyRaf = 0; if (S.view !== 'concept') return; const top = body.getBoundingClientRect().top + 90; let cur = 0; $$('.step', body).forEach(s => { if (s.getBoundingClientRect().top <= top) cur = +s.dataset.step; }); if (body.scrollTop + body.clientHeight >= body.scrollHeight - 4) cur = 6; if (cur !== S.step) { const prev = S.step; S.step = cur; XST.step[S.cur] = Math.max(XST.step[S.cur] || 0, cur); saveX(); $$('#shh [data-st]').forEach((b, i) => { if (i === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.classList.toggle('done', i < cur); }); const a = $('#shh [aria-current=step]'); if (a) try { a.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch (e) {} if (cur === 2 && prev !== 2) posePark(S.cur, true); else if (prev === 2 && cur !== 2) posePark(S.cur); renderFoot(); } }); };
}
function gotoStep(i, instant) {
  const body = $('#shb'), el = $('#st-' + i); if (!el) return;
  body.scrollTo({ top: el.offsetTop - 8, behavior: S.rm || instant ? 'auto' : 'smooth' });
}
function renderFoot() {
  const f = $('#cfoot'); let html = '', act = null;
  if (S.view === 'concept') {
    const c = BY[S.cur], s = S.step;
    let lab;
    if (s < 6) { lab = 'Next: ' + STEPS[s + 1]; act = () => gotoStep(s + 1); }
    else { const nxt = c.i < 13 ? BY[ORDER[c.i + 1]] : null; lab = isL(c.id) ? (nxt ? 'Next lesson: ' + nxt.n : 'Use it: case files') : 'Mark learned and continue'; act = () => { if (!isL(c.id)) { setLearned(c.id, true); updateProgress(); } nxt ? openConcept(nxt.id) : goAct('use'); }; }
    html = `<button class="sib" id="fPrev" aria-label="Previous">${ico('chevL')}</button><button class="btn-p" id="fMain">${esc(lab)}${ico('chevR')}</button><button class="slnk" id="fCont">Contents</button>`;
    f.innerHTML = html; $('#fPrev').onclick = () => s > 0 ? gotoStep(s - 1) : (c.i > 0 ? openConcept(ORDER[c.i - 1]) : openSheet('contents'));
  } else {
    const nu = nextUp(); const lab = S.view === 'use' ? 'Practise: notebooks and experiments' : nu ? (ORDER.filter(isL).length ? 'Next up: ' : 'Start: ') + BY[nu].n : 'Use it: case files';
    act = S.view === 'use' ? () => goAct('practise') : nu ? () => openConcept(nu) : () => goAct('use');
    f.innerHTML = `<button class="sib" id="fPrev" aria-label="Back to the stage">${ico('chevL')}</button><button class="btn-p" id="fMain">${esc(lab)}${ico('chevR')}</button>${S.view !== 'contents' ? '<button class="slnk" id="fCont">Contents</button>' : ''}`;
    $('#fPrev').onclick = closeSheet;
  }
  $('#fMain').onclick = act; const fc = $('#fCont'); if (fc) fc.onclick = () => openSheet('contents');
}

/* ---------- mounting sims, minis, surprises ---------- */
function mountAll(root) {
  $$('[data-sim],[data-mini]', root).forEach(el => safe('mount ' + (el.dataset.sim || el.dataset.mini), () => mountSim(el)));
  $$('[data-surp]', root).forEach(el => safe('surp', () => mountSurp(el)));
  $$('[data-open]', root).forEach(b => b.onclick = () => openConcept(b.dataset.open));
  $$('dfn', root).forEach(d => { const g = glossFind(d.textContent); if (g) { d.tabIndex = 0; d.dataset.tip = g[1]; } });
}
function simShell(el, name, d, lab) {
  el.className = 'sim' + (d.mini ? ' mini' : '');
  el.innerHTML = `<div class="simh"><div class="tt"><h4>${d.t}</h4>${d.goal ? `<p class="goal">${d.goal}</p>` : ''}</div>${!d.mini && !lab ? `<button class="btn-os labbtn">${ico('expand')}Open the lab</button>` : ''}</div><div class="simb"></div><div class="thumbgo"><button class="btn-p">Open the lab${ico('chevR')}</button></div><div class="simf"></div>`;
  const lb = $('.labbtn', el); if (lb) lb.onclick = () => openLab(name, el.dataset.o);
  $('.thumbgo .btn-p', el).onclick = () => openLab(name, el.dataset.o);
  const ft = $('.simf', el);
  if (d.data) ft.innerHTML += `<p class="note">${d.data === 1 ? 'Typical values for teaching. Real design uses certified data (e.g. MMPDS).' : d.data}</p>`;
  if (d.how) ft.innerHTML += `<details><summary>How this model works</summary><div class="hw">${d.how}</div></details>`;
}
function mountSim(el) {
  const name = el.dataset.sim || el.dataset.mini, d = SIMS[name]; if (!d) { el.innerHTML = ''; return; }
  simShell(el, name, d, false);
  if (isPhone() && d.lab) el.classList.add('thumb');
  d.mount($('.simb', el), { lab: false, opt: el.dataset.o, root: el });
}
function openLab(name, opt) {
  const d = SIMS[name]; if (!d) return; endIntro();
  const L = $('#lab'); S.labOpen = name; S.labRet = D_.activeElement;
  L.innerHTML = `<div class="lh"><span class="eyebrow">Lab</span><h2>${d.t}</h2><button class="ib" id="labX" aria-label="Close the lab">${ico('close')}</button></div><div class="lb"><div class="lbi labc"><div class="sim"></div></div></div>`;
  const el = $('.sim', L); el.dataset.o = opt || ''; simShell(el, name, d, true);
  L.classList.add('open'); d.mount($('.simb', el), { lab: true, opt, root: el });
  $('#labX').onclick = closeLab; setTimeout(() => $('#labX').focus(), 30);
  try { history.replaceState(null, '', '#lab=' + name); } catch (e) {}
}
function closeLab() { const L = $('#lab'); L.classList.remove('open'); L.innerHTML = ''; S.labOpen = null; if (S.labRet && S.labRet.focus) try { S.labRet.focus(); } catch (e) {} try { history.replaceState(null, '', S.cur ? '#' + S.cur : ' '); } catch (e) {} }
function mountSurp(el) {
  const i = +el.dataset.surp, s = SURP[i]; if (!s) return;
  const seen = (XST.surprises || []).includes(i);
  el.className = 'surp';
  el.innerHTML = `<p class="se2">${ico('spark')}Surprise · guess first</p><p class="sq">${s[1]}</p><div class="chips">${s[2].map((o, j) => `<button class="chip" data-j="${j}">${o}</button>`).join('')}</div><p class="sx" aria-live="polite"></p>`;
  const reveal = j => { $$('.chip', el).forEach((b, k) => { b.disabled = true; b.classList.toggle('ok', k === s[3]); b.classList.toggle('no', k === j && j !== s[3]); }); $('.sx', el).innerHTML = (j == null ? '' : j === s[3] ? '<b>Yes!</b> ' : '<b>Surprise:</b> ') + s[4] + (el.closest('.sstrip') ? ` <button class="slnk" data-open="${s[0]}" style="min-height:32px">${esc(BY[s[0]].n)}${ico('chevR')}</button>` : ''); $$('[data-open]', el).forEach(b => b.onclick = () => openConcept(b.dataset.open)); };
  $$('.chip', el).forEach(b => b.onclick = () => { const j = +b.dataset.j; reveal(j); if (!XST.surprises.includes(i)) { XST.surprises.push(i); saveX(); } });
  if (seen) reveal(null);
}

/* ---------- level, theme, progress ---------- */
function setLevel(l) { S.level = l; ST.set('jet-x-level', String(l)); paintLevel(); if (S.mode === 'lesson') { const st = $('#shb').scrollTop; renderSheet(); $('#shb').scrollTop = st; } }
function paintLevel() { $('#lvlDots').innerHTML = [1, 2, 3, 4, 5].map(i => `<i${i <= S.level ? ' class="f"' : ''}></i>`).join(''); $('#lvlName').textContent = LEVELS[S.level - 1][0]; }
function openLevelPop() {
  const p = $('#lvlPop'); if (p.classList.contains('open')) return p.classList.remove('open');
  p.innerHTML = `<p class="ph">Show me content up to</p>` + LEVELS.map((l, i) => `<button class="pr" role="menuitemradio" aria-checked="${S.level === i + 1}" data-l="${i + 1}">${dotsH(i + 1)}<span class="tx"><span class="n">${l[0]}</span><span class="m">${l[1]}</span></span></button>`).join('') + `<p class="ph">Theme</p><div class="seg" style="margin:0 8px 8px" id="thSeg"></div>`;
  segc($('#thSeg', p), [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']], S.theme, v => setTheme(v));
  const r = $('#lvlBtn').getBoundingClientRect(); p.style.top = r.bottom + 8 + 'px'; p.style.right = Math.max(12, LAY.w - r.right) + 'px';
  p.classList.add('open'); $$('[data-l]', p).forEach(b => b.onclick = () => { setLevel(+b.dataset.l); p.classList.remove('open'); });
  setTimeout(() => { const pr = $('[aria-checked=true]', p); if (pr) pr.focus(); }, 20);
}
function setTheme(t) { S.theme = t; ST.set('jet-x-theme', t); const r = D_.documentElement; r.classList.remove('theme-light', 'theme-dark'); if (t === 'light' || t === 'dark') r.classList.add('theme-' + t); redrawAll(); }
function cycleTheme() { setTheme(S.theme === 'system' ? 'light' : S.theme === 'light' ? 'dark' : 'system'); toast('Theme: ' + S.theme); }
const REDRAW = new Set();
function redrawAll() { REDRAW.forEach(f => { if (f.el && !f.el.isConnected) REDRAW.delete(f); else safe('redraw', f); }); }
function updateProgress() { const n = ORDER.filter(isL).length; $('#progTxt').textContent = n + '/14'; $('#progBtn .vl').setAttribute('stroke-dashoffset', String(59.7 * (1 - n / 14))); $('#progBtn').setAttribute('aria-label', 'Progress: ' + n + ' of 14 learned. Open contents'); }

/* ---------- search ---------- */
function glossFind(t) { t = t.toLowerCase(); return GLOSS.find(g => g[0].toLowerCase() === t || g[0].toLowerCase().replace(/s$/, '') === t.replace(/s$/, '')); }
let SIDX = null;
function buildIndex() {
  SIDX = [];
  C.forEach(c => SIDX.push({ g: 'Lessons', n: c.n, s: c.one, f: (c.n + ' ' + c.one + ' ' + c.like + ' ' + c.id).toLowerCase(), go: () => openConcept(c.id) }));
  ANALOGY.forEach(a => SIDX.push({ g: 'Lessons', n: a[0], s: a[2], f: (a[0] + ' ' + a[2]).toLowerCase(), go: () => openConcept(a[1]) }));
  Object.keys(SIMS).forEach(k => { const d = SIMS[k]; if (d.where) SIDX.push({ g: 'Simulators', n: d.t, s: d.goal || '', f: (d.t + ' ' + (d.goal || '') + ' ' + (d.kw || '')).toLowerCase(), go: () => d.mini ? openConcept(d.where) : openLab(k) }); });
  GLOSS.forEach(g => SIDX.push({ g: 'Glossary', n: g[0], s: g[1], f: (g[0] + ' ' + g[1]).toLowerCase(), go: () => { const c = C.find(c => (c.feel + c.maths + (c.ch ? c.ch.map(x => x.feel + x.maths).join('') : '')).toLowerCase().includes(g[0].toLowerCase())); if (c) openConcept(c.id); else toast(g[0] + ': ' + g[1]); } }));
}
function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const m = []; for (let i = 0; i <= a.length; i++) { m[i] = [i]; } for (let j = 1; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; }
function searchRun(q) {
  if (!SIDX) buildIndex(); const res = $('#sres'); q = q.trim().toLowerCase();
  if (!q) { res.innerHTML = `<p class="nores">Try “creep”, “crystal”, “coating” or “crack”.</p>`; return; }
  const toks = q.split(/\s+/);
  const scored = SIDX.map(it => { let sc = 0; if (it.n.toLowerCase().startsWith(q)) sc += 6; if (it.f.includes(q)) sc += 4; const words = it.f.split(/[^a-z0-9γ′₀-₉]+/); toks.forEach(t => { if (it.f.includes(t)) sc += 2; else if (t.length > 3 && words.some(w => lev(w, t) <= (t.length > 6 ? 2 : 1))) sc += 1.5; }); return [sc, it]; }).filter(x => x[0] >= Math.max(1.5, toks.length * 1.5)).sort((a, b) => b[0] - a[0]);
  if (!scored.length) { res.innerHTML = `<p class="nores">Nothing for “${esc(q)}”. Try ${['creep', 'crystal', 'coating', 'crack'].map(w => `<button data-w="${w}">${w}</button>`).join(', ')}.</p>`; $$('[data-w]', res).forEach(b => b.onclick = () => { $('#sq').value = b.dataset.w; searchRun(b.dataset.w); }); return; }
  const groups = {}; scored.forEach(([, it]) => { (groups[it.g] = groups[it.g] || []).length < 6 && groups[it.g].push(it); });
  res.innerHTML = ''; ['Lessons', 'Simulators', 'Glossary'].forEach(g => { if (!groups[g]) return; res.appendChild(h('p', { cls: 'gl' }, g)); groups[g].forEach(it => { const b = h('button', { cls: 'opt2', role: 'option' }, `<span class="tx"><span class="n">${esc(it.n)}</span><span class="s">${esc(it.s)}</span></span>${ico('chevR')}`); b.onclick = () => { closeSearch(); it.go(); }; res.appendChild(b); }); });
  const f = $('.opt2', res); if (f) f.setAttribute('aria-selected', 'true');
}
function openSearch() { $('#srch').classList.add('open'); const i = $('#sq'); i.value = ''; searchRun(''); setTimeout(() => i.focus(), 20); }
function closeSearch() { $('#srch').classList.remove('open'); }

/* ---------- drag the sheet and caption ---------- */
function bindDrag(handle, getH, setH, snap, el) {
  let y0 = null, h0 = 0, moved = false;
  handle.addEventListener('pointerdown', e => { if (LAY.cls === 'wide' && el.id === 'sheet') return; y0 = e.clientY; h0 = getH(); moved = false; el.classList.add('drag'); try { handle.setPointerCapture(e.pointerId); } catch (_) {} });
  handle.addEventListener('pointermove', e => { if (y0 == null) return; const dy = e.clientY - y0; if (Math.abs(dy) > 4) moved = true; setH(clamp(h0 - dy, 100, LAY.h - 40)); });
  const up = e => { if (y0 == null) return; el.classList.remove('drag'); const dy = e.clientY - y0; y0 = null; snap(moved ? h0 - dy : null, dy); };
  handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
}
