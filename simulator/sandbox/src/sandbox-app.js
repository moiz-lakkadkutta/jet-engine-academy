/* Engine Workshop: app shell. State, parts bin, drag and drop, inspector, results, missions, challenges, save/share. */
(function () {
  'use strict';
  const S = window.SandboxPhysics, SC = window.SandboxScene;
  const $ = (s, el) => (el || document).querySelector(s), $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  const fmt = (v, d) => (v == null || !isFinite(v)) ? '–' : Number(v).toLocaleString('en-GB', { maximumFractionDigits: d == null ? 1 : d, minimumFractionDigits: d == null ? 0 : Math.min(d, 1) && 0 });
  const fx = (v, d) => (v == null || !isFinite(v)) ? '–' : v.toFixed(d);
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = () => window.innerWidth <= 860;

  /* ---------------- state ---------------- */
  const st = {
    graph: null, sel: null, selLink: null, view: '3d', op: { alt_m: 0, mach: 0, dT_K: 0, throttle: 1, ab: true },
    eng: null, design: null, cur: null, prev: null, undo: [], redo: [], challenge: null, allDials: LS.get('jet-ws-dials', false),
    heat: true, flow: true, cut: true, tab: 'pPart', dirtyGeo: true, mission: 'airliner', missionRes: null, pins: LS.get('jet-ws-pins', [])
  };
  window.__ws = st;
  let nid = 1;
  const newId = (type) => { let id; do { id = type.slice(0, 3) + (nid++); } while (st.graph.nodes.some((n) => n.id === id)); return id; };
  const nodeById = (id) => st.graph.nodes.find((n) => n.id === id);
  const def = (n) => S.LIB[n.type];
  const pv = (n, k) => S.paramsOf(n)[k];
  const lkey = (l) => l.from[0] + '.' + l.from[1] + '>' + l.to[0] + '.' + l.to[1];

  /* ---------------- glyphs ---------------- */
  const GL = {
    inlet: '<path d="M3 5c6 0 8 3 8 6s-2 6-8 6M27 6H11M27 16H11" />',
    inletSS: '<path d="M2 11l10-4h15M2 11l10 4h15M12 7v8" />',
    fan: '<path d="M15 2v18M15 11l-7-8M15 11l7-8M15 11l-7 8M15 11l7 8" /><circle cx="15" cy="11" r="2"/>',
    comp: '<path d="M3 4l24 4v6L3 18zM8 5v12M13 6v10M18 7v8M23 7.5v7" />',
    centri: '<path d="M4 8h8c6 0 10 3 12 9M4 14h7c4 0 6 2 7 4" /><path d="M20 5l4 2" />',
    burner: '<path d="M3 6h24M3 16h24" /><path d="M10 14c0-3 3-3 3-6 2 2 4 4 2 6-1 1-4 1-5 0z" fill="currentColor" stroke="none" opacity=".85"/>',
    ab: '<path d="M2 7h26M2 15h26M8 9v4M8 11h18" /><path d="M12 11c3-2 6-2 12 0-6 2-9 2-12 0z" fill="currentColor" stroke="none" opacity=".7"/>',
    rde: '<circle cx="15" cy="11" r="7"/><circle cx="15" cy="11" r="3.5"/><circle cx="21" cy="8" r="1.6" fill="currentColor"/>',
    scram: '<path d="M2 8l26-3M2 14l26 3" /><path d="M8 11h16" stroke-dasharray="2 2"/>',
    reactor: '<rect x="8" y="5" width="14" height="12" rx="2"/><path d="M15 8v6M12 11h6"/>',
    turb: '<path d="M3 8l24-4v14L3 14zM8 7.2v7.6M13 6.3v9.4M18 5.5v11M23 4.7v12.6" />',
    split: '<path d="M2 11h10M12 11c4 0 6-5 14-5M12 11c4 0 6 5 14 5" />',
    bleed: '<path d="M2 12h26M14 12V4M11 7l3-3 3 3" />',
    duct: '<path d="M2 7h26M2 15h26" />',
    mixer: '<path d="M2 6c8 0 10 5 14 5h10M2 16c8 0 10-5 14-5" />',
    nozzle: '<path d="M2 5h10l14 4M2 17h10l14-4" />',
    prop: '<ellipse cx="15" cy="6" rx="2.2" ry="5"/><ellipse cx="15" cy="16" rx="2.2" ry="5"/><circle cx="15" cy="11" r="1.6" fill="currentColor"/>',
    output: '<path d="M3 11h18" /><rect x="21" y="6" width="5" height="10" rx="1"/>',
    gear: '<circle cx="11" cy="11" r="5"/><circle cx="21" cy="11" r="3"/><path d="M11 4v2M11 16v2M4 11h2M16 11h0"/>',
    motor: '<rect x="6" y="5" width="16" height="12" rx="3"/><path d="M14 2v3M10 11h8M14 8v6" />',
    battery: '<rect x="4" y="6" width="20" height="10" rx="2"/><path d="M24 9v4M9 11h4M11 9v4M16 11h4"/>',
    hx: '<path d="M3 6h24M3 16h24M7 6v10M11 6v10M15 6v10M19 6v10M23 6v10" />',
    precool: '<path d="M3 6h24M3 16h24" /><path d="M5 11c2-3 4 3 6 0s4 3 6 0 4 3 6 0" />'
  };
  const glyph = (icon) => '<svg viewBox="0 0 30 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (GL[icon] || GL.duct) + '</svg>';

  /* ---------------- solve ---------------- */
  let solveQueued = false, geoQueued = false;
  function solveNow() {
    const t0 = performance.now();
    st.prev = st.cur;
    try {
      st.eng = S.makeEngine(st.graph);
      st.design = st.eng.design;
      st.cur = st.graph.nodes.length ? st.eng.run(st.op) : null;
    } catch (e) { console.error(e); st.cur = null; st.design = null; }
    st.solveMs = performance.now() - t0;
  }
  function refresh(opts) {
    opts = opts || {};
    if (opts.geo) geoQueued = true;
    if (solveQueued) return; solveQueued = true;
    requestAnimationFrame(() => {
      solveQueued = false;
      solveNow();
      if (geoQueued) { geoQueued = false; if (SC.available) SC.build(st.graph, st.design && st.design.ok ? st.design : null, { frame: !!opts.frame }); }
      if (SC.available) SC.update(st.graph, st.cur);
      if (st.view === 'wire') drawWiring();
      renderReadout(); renderPanels(); scheduleChallenge(); autosave();
    });
  }
  function commit(label, opts) { // call before a change
    st.undo.push(JSON.stringify(st.graph)); if (st.undo.length > 80) st.undo.shift(); st.redo = [];
  }
  function undo() { if (!st.undo.length) return toast('Nothing to undo'); st.redo.push(JSON.stringify(st.graph)); st.graph = JSON.parse(st.undo.pop()); if (st.sel && !nodeById(st.sel)) st.sel = null; refresh({ geo: true }); toast('Undone'); }

  /* ---------------- readout + limits chip ---------------- */
  function isShaftEngine(r) { return r && r.shaftPower_W > 5e3 && (r.Fn_N < 0.25 * r.shaftPower_W / 100 || st.graph.nodes.some((n) => n.type === 'output')); }
  function renderReadout() {
    const r = st.cur, p = st.prev;
    const el = $('#readout');
    if (!r || !r.ok) { el.innerHTML = '<div class="ro"><small>Engine</small><b>' + (st.graph.nodes.length ? 'Can’t run' : 'Empty bench') + '</b><div class="d">' + esc(r && r.errors && r.errors[0] || (st.graph.nodes.length ? '' : 'Pick an engine or drag in parts')) + '</div></div>'; renderLimitsChip(); return; }
    const shaft = isShaftEngine(r);
    const delta = (a, b, inv, d) => { if (a == null || b == null || !isFinite(a) || !isFinite(b) || Math.abs(b) < 1e-9) return ''; const x = (a - b) / Math.abs(b) * 100; if (Math.abs(x) < 0.05) return ''; const good = inv ? x < 0 : x > 0; return '<div class="d ' + (good ? 'up' : 'dn') + '">' + (x > 0 ? '+' : '') + x.toFixed(Math.abs(x) < 10 ? 1 : 0) + '%</div>'; };
    const same = p && p.ok && p.op && JSON.stringify(p.op) === JSON.stringify(r.op);
    const items = [];
    if (shaft) items.push(['Shaft power', fx(r.shaftPower_W / 1e6, r.shaftPower_W > 1e7 ? 1 : 2), 'MW', same ? delta(r.shaftPower_W, p.shaftPower_W) : '']);
    else items.push(['Net thrust', fx(r.Fn_N / 1e3, r.Fn_N > 1e5 ? 0 : 1), 'kN', same ? delta(r.Fn_N, p.Fn_N) : '']);
    if (shaft) items.push(['Fuel per power', r.PSFC ? fx(r.PSFC, 3) : '–', 'kg/kWh', same ? delta(r.PSFC, p.PSFC, true) : '']);
    else if (r.Wf_kgps > 0) items.push(['Fuel per thrust', r.TSFC ? fx(r.TSFC, 1) : '–', 'g/kN·s', same ? delta(r.TSFC, p.TSFC, true) : '']);
    else items.push(['Battery draw', fx(r.elec.battery_W / 1e3, 0), 'kW', same ? delta(r.elec.battery_W, p.elec.battery_W, true) : '']);
    items.push(['Hottest gas', r.T4 ? fx(r.T4, 0) : fx(maxT(r), 0), 'K', '']);
    items.push(['Thrust / weight', shaft ? fx(r.shaftPower_W / 1e3 / r.mass_kg, 1) : fx(r.TW, 1), shaft ? 'kW/kg' : '', '<div class="d" style="color:var(--ink-3)">' + fx(r.mass_kg, 0) + ' kg</div>']);
    const SHORT = { 'Net thrust': 'Thrust', 'Shaft power': 'Power', 'Fuel per thrust': 'Fuel use', 'Fuel per power': 'Fuel use', 'Battery draw': 'Battery', 'Hottest gas': 'Hottest', 'Thrust / weight': 'T/W' };
    el.innerHTML = items.map((i) => '<div class="ro"><small><span class="lf">' + i[0] + '</span><span class="ls">' + (SHORT[i[0]] || i[0]) + '</span></small><b>' + i[1] + '<em>' + i[2] + '</em></b>' + (i[3] || '<div class="d"></div>') + '</div>').join('');
    renderLimitsChip();
  }
  function maxT(r) { let m = 0; Object.keys(r.links || {}).forEach((k) => { m = Math.max(m, r.links[k].Tt); }); return m; }
  function broken(r) { return r && r.ok ? r.limits.filter((L) => L.violated) : []; }
  function renderLimitsChip() {
    const r = st.cur, b = broken(r), el = $('#limitsChip');
    el.classList.toggle('bad', b.length > 0);
    if (!r || !r.ok) { el.innerHTML = '<span class="st"><i style="background:var(--ink-3)"></i>Not running</span><small>Build an engine to test it</small>'; return; }
    el.innerHTML = b.length ? '<span class="st"><i></i>' + b.length + ' limit' + (b.length > 1 ? 's' : '') + ' broken</span><small>' + esc(b[0].label) + '</small>' : '<span class="st"><i></i>All limits OK</span><small>' + r.limits.length + ' checks passing</small>';
    const tb = $('#tRes'); tb.innerHTML = 'Results' + (b.length ? '<span class="n">' + b.length + '</span>' : '');
  }

  /* ---------------- parts bin ---------------- */
  function renderBin() {
    const cats = S.CATS.map((c) => {
      const parts = Object.values(S.LIB).filter((d) => d.category === c.id);
      if (!parts.length) return '';
      return '<div class="cat"><h2>' + esc(c.name) + '</h2>' + parts.map((d) => '<button class="part" data-type="' + d.id + '" title="' + esc(d.desc) + '"><span class="gl">' + glyph(d.icon) + '</span><span><b>' + esc(d.name) + '</b><small>' + esc(shortDesc(d)) + '</small></span>' + (d.experimental ? '<span class="tag">New tech</span>' : '') + '</button>').join('') + '</div>';
    }).join('');
    $('#bin').innerHTML = cats;
    $('#pBin').innerHTML = '<h3>Parts</h3><p class="lede">Tap a part to add it where it fits best. Select a part first to add right after it.</p>' + cats;
    $$('.part').forEach(bindPartDrag);
  }
  function shortDesc(d) { const s = d.desc.split(/(?<=\.)\s/)[0]; return s.length > 70 ? s.slice(0, 68) + '…' : s; }

  /* ---------------- drag and drop ---------------- */
  let drag = null;
  function bindPartDrag(btn) {
    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      drag = { type: btn.dataset.type, x0: e.clientX, y0: e.clientY, btn, moved: false, id: e.pointerId };
    });
    btn.addEventListener('click', (e) => { if (btn.__suppress) { btn.__suppress = false; return; } smartAdd(btn.dataset.type); if (isPhone()) switchTab('pPart'); });
  }
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 7) {
      drag.moved = true; drag.btn.classList.add('dragging');
      drag.ghost = document.createElement('div'); drag.ghost.className = 'ghost-drag'; drag.ghost.textContent = S.LIB[drag.type].name; document.body.appendChild(drag.ghost);
      showSlots(true);
    }
    if (drag.moved) {
      drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
      highlightSlot(e.clientX, e.clientY);
    }
  });
  window.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moved) return;
    d.btn.__suppress = true; setTimeout(() => { d.btn.__suppress = false; }, 50);
    d.btn.classList.remove('dragging'); d.ghost.remove();
    const slot = highlightSlot(e.clientX, e.clientY);
    showSlots(false);
    const sr = $('#stage').getBoundingClientRect();
    if (e.clientX < sr.left || e.clientX > sr.right || e.clientY < sr.top || e.clientY > sr.bottom) return;
    if (slot) dropAt(d.type, slot); else smartAdd(d.type);
  });
  let slotEls = [], slotList = [];
  function currentSlots() {
    if (st.view === 'wire') return wireSlots();
    if (SC.available) return SC.slots(st.graph);
    return wireSlots();
  }
  function showSlots(on) {
    slotEls.forEach((s) => s.remove()); slotEls = [];
    if (!on) return;
    slotList = currentSlots().filter((s) => s.key !== 'free');
    const host = $('#stage');
    slotList.forEach((s) => { const el = document.createElement('div'); el.className = 'slot'; el.style.left = s.x + 'px'; el.style.top = s.y + 'px'; el.textContent = '+'; host.appendChild(el); slotEls.push(el); s.el = el; });
  }
  function highlightSlot(cx, cy) {
    const sr = $('#stage').getBoundingClientRect(); const x = cx - sr.left, y = cy - sr.top;
    let best = null, bd = 70;
    slotList.forEach((s) => { const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = s; } });
    slotList.forEach((s) => { s.el.classList.toggle('hot', s === best); if (s.tip) { s.tip.remove(); s.tip = null; } });
    if (best) { best.tip = document.createElement('div'); best.tip.className = 'slot-tip'; best.tip.style.left = best.x + 'px'; best.tip.style.top = best.y + 'px'; best.tip.textContent = best.label; $('#stage').appendChild(best.tip); slotEls.push(best.tip); }
    return best;
  }

  /* ---------------- graph editing ---------------- */
  function gasPorts(type, dir) { return S.LIB[type].ports.filter((p) => p.type === 'gas' && p.dir === dir); }
  function mainOut(type) { const o = gasPorts(type, 'out'); return (o.find((p) => p.id === 'out') || o.find((p) => p.id === 'core') || o.find((p) => p.id === 'coldOut') || o[0] || {}).id; }
  function mainIn(type) { const o = gasPorts(type, 'in'); return (o.find((p) => p.id === 'in') || o.find((p) => p.id === 'a') || o.find((p) => p.id === 'coldIn') || o[0] || {}).id; }
  function shaftsInUse() { const s = new Set(); st.graph.nodes.forEach((n) => { const p = S.paramsOf(n); if (p.shaft) s.add(p.shaft); if (n.type === 'gearbox') { s.add(p.from); s.add(p.to); } }); Object.keys(st.graph.shafts || {}).forEach((k) => s.add(k)); return Array.from(s); }
  function addNode(type, params) {
    const n = { id: newId(type), type, params: Object.assign({}, params || {}) };
    const d = S.LIB[type];
    // sensible shaft defaults
    const shp = d.params.find((q) => q.type === 'shaft' && q.key === 'shaft');
    if (shp && !n.params.shaft) {
      const used = shaftsInUse();
      if (type === 'fan') n.params.shaft = used.indexOf('LP') >= 0 || !used.length ? 'LP' : used[0];
      else if (type === 'compressor' || type === 'centrifugal') n.params.shaft = used.indexOf('HP') >= 0 ? 'HP' : (used[0] || 'HP');
      else if (type === 'turbine') n.params.shaft = 'HP';
    }
    st.graph.nodes.push(n);
    const s = S.paramsOf(n).shaft; if (s) ensureShaft(s);
    return n;
  }
  function ensureShaft(s) { st.graph.shafts = st.graph.shafts || {}; if (!st.graph.shafts[s]) { const g = st.graph.nodes.find((n) => n.type === 'gearbox' && S.paramsOf(n).to === s); if (!g) st.graph.shafts[s] = { rpm: s === 'HP' ? 14000 : s === 'LP' ? 6000 : 9000 }; } }
  function link(a, pa, b, pb) { st.graph.links = st.graph.links.filter((l) => !(l.to[0] === b && l.to[1] === pb)); st.graph.links.push({ from: [a, pa], to: [b, pb] }); }
  function unlinkFrom(a, pa) { st.graph.links = st.graph.links.filter((l) => !(l.from[0] === a && l.from[1] === pa)); }
  function insertInLink(type, li) {
    const l = st.graph.links[li]; if (!l) return null;
    const n = addNode(type);
    const ip = mainIn(type), op = mainOut(type);
    if (!ip) { st.graph.nodes.pop(); return null; }
    st.graph.links.splice(li, 1);
    st.graph.links.push({ from: l.from.slice(), to: [n.id, ip] });
    if (op) st.graph.links.push({ from: [n.id, op], to: l.to.slice() });
    afterInsert(n);
    return n;
  }
  function afterInsert(n) {
    const msgs = [];
    if (n.type === 'splitter') { // give the bypass air somewhere to go
      const d = addNode('duct', { dP: 0.02 }), z = addNode('nozzle', { type: 'conv', Cv: 0.99 });
      link(n.id, 'bypass', d.id, 'in'); link(d.id, 'out', z.id, 'in'); msgs.push('Added a bypass duct and nozzle so the bypass air makes thrust.');
    }
    if (n.type === 'turbine') {
      // drive whatever is on the same shaft; if nothing needs it, give it its own job
      const sh = S.paramsOf(n).shaft;
      const hasLoad = st.graph.nodes.some((m) => m !== n && S.paramsOf(m).shaft === sh && (m.type === 'compressor' || m.type === 'fan' || m.type === 'centrifugal'));
      const hasDriver = st.graph.nodes.some((m) => m !== n && m.type === 'turbine' && S.paramsOf(m).shaft === sh && (m.params.role || 'drive') === 'drive');
      if (hasDriver) { const free = ['LP', 'IP', 'PT'].find((s) => !st.graph.nodes.some((m) => m.type === 'turbine' && S.paramsOf(m).shaft === s)); if (free) { n.params.shaft = free; ensureShaft(free); msgs.push('Put the new turbine on its own shaft (' + free + '). Set which parts it drives with their Shaft setting.'); } }
      else if (!hasLoad) msgs.push('Nothing on shaft ' + sh + ' needs power yet. Put a compressor or fan on the same shaft.');
    }
    if (n.type === 'mixer') msgs.push('A mixer needs two streams. Open the Wiring view and connect a second flow into “Stream B”.');
    if (n.type === 'hx') msgs.push('Connect a hot stream into “Hot in” in the Wiring view (for a recuperator: turbine exhaust).');
    if (n.type === 'precooler' && !st.graph.nodes.some((m) => /combustor|pgc|scramComb|afterburner/.test(m.type) && S.paramsOf(m).fuel === 'H2')) msgs.push('A precooler uses liquid hydrogen fuel as its coolant. Switch a burner’s fuel to hydrogen.');
    select(n.id); if (msgs.length) toast(msgs.join(' '), 5200);
  }
  function appendAfter(type, nodeId, port) {
    const n = addNode(type); const ip = mainIn(type);
    if (ip) link(nodeId, port, n.id, ip);
    const op = mainOut(type);
    if (op && type !== 'nozzle') { const z = addNode('nozzle', { type: 'conv' }); link(n.id, op, z.id, 'in'); toast('Added a nozzle behind it so the flow makes thrust.'); }
    afterInsert(n); return n;
  }
  function prependBefore(type, nodeId, port) {
    const n = addNode(type); const op = mainOut(type);
    if (op) link(n.id, op, nodeId, port);
    const ip = mainIn(type);
    if (ip && !/inlet/.test(type)) { const i = addNode('inlet', { W: 50 }); link(i.id, 'out', n.id, ip); toast('Added an intake in front so air can reach it.'); }
    afterInsert(n); return n;
  }
  function dropAt(type, slot) {
    commit();
    const d = S.LIB[type];
    const gasIn = gasPorts(type, 'in').length, gasOut = gasPorts(type, 'out').length;
    if (slot.key === 'empty') { startWith(type); return finishEdit(); }
    if (!gasIn && !gasOut) { addFree(type); return finishEdit(); }
    if (slot.link != null) {
      if (!gasIn) { // inlet dropped onto a link: start a new stream instead
        addFree(type); return finishEdit();
      }
      if (!gasOut && type === 'nozzle') { toast('A nozzle ends a flow. Drop it after a part with an open outlet.'); st.undo.pop(); return; }
      insertInLink(type, slot.link); return finishEdit();
    }
    if (slot.key.indexOf('end:') === 0) { if (!gasIn) { addFree(type); return finishEdit(); } appendAfter(type, slot.node, slot.port); return finishEdit(); }
    if (slot.key.indexOf('start:') === 0) { if (!gasOut) { st.undo.pop(); toast('That part can’t feed another part.'); return; } prependBefore(type, slot.node, slot.port); return finishEdit(); }
    addFree(type); finishEdit();
  }
  function finishEdit() { refresh({ geo: true, frame: true }); }
  function startWith(type) {
    if (/inlet/.test(type)) { const i = addNode(type, { W: 50 }); const z = addNode('nozzle', {}); link(i.id, 'out', z.id, 'in'); select(i.id); toast('An intake and a nozzle: a pipe. Add a compressor, combustor and turbine between them.', 5000); return; }
    const i = addNode('inlet', { W: 50 }); const n = addNode(type); const ip = mainIn(type), op = mainOut(type);
    if (ip) link(i.id, 'out', n.id, ip); if (op) { const z = addNode('nozzle', {}); link(n.id, op, z.id, 'in'); }
    afterInsert(n);
  }
  function addFree(type) {
    const g = st.graph, sel = st.sel && nodeById(st.sel);
    if (/inlet/.test(type) || S.LIB[type].category === 'intake') {
      const ex = g.nodes.find((n) => /inlet/.test(n.type) || S.LIB[n.type].category === 'intake');
      if (ex) { ex.type = type; toast('Swapped the intake for a ' + S.LIB[type].name.toLowerCase() + '.'); select(ex.id); return; }
      const open = g.nodes.find((n) => gasPorts(n.type, 'in').some((p) => !g.links.some((l) => l.to[0] === n.id && l.to[1] === p.id)));
      const n = addNode(type, { W: 50 }); if (open) link(n.id, 'out', open.id, mainIn(open.type)); else { const z = addNode('nozzle', {}); link(n.id, 'out', z.id, 'in'); }
      select(n.id); return;
    }
    if (type === 'battery') {
      const n = addNode('battery'); const m = g.nodes.find((q) => q.type === 'motor' && !g.links.some((l) => l.to[0] === q.id && l.to[1] === 'elec'));
      if (m) { link(n.id, 'elec', m.id, 'elec'); toast('Battery wired to the electric machine.'); } else toast('Now add an electric machine for the battery to power.');
      select(n.id); return;
    }
    if (type === 'motor') {
      const rot = sel && S.paramsOf(sel).shaft ? S.paramsOf(sel).shaft : (shaftsInUse().indexOf('LP') >= 0 ? 'LP' : shaftsInUse()[0] || 'LP');
      const n = addNode('motor', { shaft: rot, mode: 'motorAssist', kW: 1000 });
      let b = g.nodes.find((q) => q.type === 'battery');
      if (!b) { b = addNode('battery', { kWh: 300 }); toast('Added a battery to power the motor. It boosts shaft ' + rot + '.'); } else toast('Electric machine on shaft ' + rot + ', wired to the battery.');
      link(b.id, 'elec', n.id, 'elec'); select(n.id); return;
    }
    if (S.LIB[type].lab && !gasPorts(type, 'in').length && !gasPorts(type, 'out').length && S.LIB[type].ports.some((q) => q.type === 'elec' && q.dir === 'in')) {
      const n = addNode(type); let b = g.nodes.find((q) => q.type === 'battery');
      if (!b) { b = addNode('battery', { kWh: 300 }); toast('Added a battery to feed it. Set its electric power in the inspector.'); } else toast('Wired to the battery. Set its electric power in the inspector.');
      link(b.id, 'elec', n.id, 'elec'); select(n.id); return;
    }
    if (type === 'prop' || type === 'output' || S.LIB[type].absorber) {
      let pt = g.nodes.find((q) => q.type === 'turbine' && (q.params.role || 'drive') !== 'drive');
      if (!pt) {
        const lastT = g.nodes.filter((q) => q.type === 'turbine').pop();
        if (lastT) {
          const li = g.links.findIndex((l) => l.from[0] === lastT.id && l.from[1] === 'out');
          if (li >= 0) { pt = insertInLink('turbine', li); pt.params.role = 'power'; pt.params.shaft = 'PT'; ensureShaft('PT'); }
        }
      }
      const sh = pt ? S.paramsOf(pt).shaft : 'PT';
      const n = addNode(type, { shaft: sh }); ensureShaft(sh);
      select(n.id); toast(pt ? 'Driven by a free power turbine on shaft ' + sh + '.' : 'Add a turbine set to “Free power turbine” on shaft ' + sh + ' to drive it.', 5000); return;
    }
    if (type === 'gearbox') {
      const fan = g.nodes.find((q) => q.type === 'fan' || q.type === 'prop');
      const from = fan ? S.paramsOf(fan).shaft : 'LP', to = from + '-slow';
      const n = addNode('gearbox', { from, to, ratio: 3 });
      if (fan) { fan.params.shaft = to; toast('The ' + S.LIB[fan.type].name.toLowerCase() + ' now turns 3× slower than its turbine, through the gearbox.', 5000); }
      ensureShaft(from); delete st.graph.shafts[to]; select(n.id); return;
    }
    // gas parts with no slot chosen: smart placement
    smartPlace(type);
  }
  function linkIndex(pred) { return st.graph.links.findIndex(pred); }
  function smartPlace(type) {
    const g = st.graph, sel = st.sel && nodeById(st.sel);
    if (!g.nodes.length) return startWith(type);
    // after the selected part, if it has a connected main outlet
    if (sel && mainOut(sel.type)) { const li = linkIndex((l) => l.from[0] === sel.id && l.from[1] === mainOut(sel.type)); if (li >= 0 && mainIn(type)) { insertInLink(type, li); return; } }
    const first = (t) => g.nodes.find((n) => new RegExp(t).test(n.type));
    const intoType = (t) => linkIndex((l) => new RegExp(t).test(nodeById(l.to[0]).type) && gasPorts(nodeById(l.from[0]).type, 'out').some((p) => p.id === l.from[1]));
    const fromType = (t, port) => linkIndex((l) => new RegExp(t).test(nodeById(l.from[0]).type) && (!port || l.from[1] === port));
    let li = -1;
    switch (type) {
      case 'fan': li = fromType('^inlet'); break;
      case 'splitter': li = fromType('^fan$'); if (li < 0) li = fromType('^inlet'); break;
      case 'compressor': case 'centrifugal': li = intoType('^(combustor|pgc|heatSource|scramComb)$'); if (li < 0) li = fromType('^inlet'); break;
      case 'combustor': case 'pgc': case 'heatSource': case 'scramComb': li = intoType('^turbine$'); if (li < 0) li = intoType('^nozzle$'); break;
      case 'turbine': li = fromType('^(combustor|pgc|heatSource)$'); if (li < 0) li = intoType('^nozzle$'); break;
      case 'afterburner': li = linkIndex((l) => nodeById(l.to[0]).type === 'nozzle' && !/bypass/.test(l.from[1]) && nodeById(l.from[0]).type !== 'duct'); break;
      case 'precooler': li = fromType('^inlet'); break;
      case 'hx': li = intoType('^(combustor|pgc)$'); break;
      case 'mixer': li = linkIndex((l) => nodeById(l.to[0]).type === 'nozzle'); break;
      case 'nozzle': {
        const open = g.nodes.find((n) => gasPorts(n.type, 'out').some((p) => !p.optional && !g.links.some((l) => l.from[0] === n.id && l.from[1] === p.id)));
        if (open) { const p = gasPorts(open.type, 'out').find((q) => !g.links.some((l) => l.from[0] === open.id && l.from[1] === q.id)); const z = addNode('nozzle'); link(open.id, p.id, z.id, 'in'); select(z.id); toast('Nozzle added on the open ' + (p.label || p.id).toLowerCase() + ' outlet of the ' + S.LIB[open.type].name.toLowerCase() + '.'); return; }
        toast('Every flow already ends in a nozzle. Select a nozzle to change its shape.'); return;
      }
      default: li = intoType('^nozzle$');
    }
    if (li < 0) li = intoType('^nozzle$');
    if (li < 0) li = 0;
    insertInLink(type, li);
  }
  function smartAdd(type) { commit(); const before = st.graph.nodes.length; if (!st.graph.nodes.length) startWith(type); else { const d = S.LIB[type]; if (!gasPorts(type, 'in').length || !gasPorts(type, 'out').length && type !== 'nozzle') addFree(type); else smartPlace(type); } if (st.graph.nodes.length === before && !st.graph.nodes.some((n) => n.type === type)) st.undo.pop(); finishEdit(); }
  function removeNode(id) {
    const n = nodeById(id); if (!n) return;
    commit();
    const ins = st.graph.links.filter((l) => l.to[0] === id && gasPorts(nodeById(l.from[0]).type, 'out').some((p) => p.id === l.from[1]));
    const outs = st.graph.links.filter((l) => l.from[0] === id && gasPorts(n.type, 'out').some((p) => p.id === l.from[1]));
    st.graph.links = st.graph.links.filter((l) => l.from[0] !== id && l.to[0] !== id);
    // heal the main flow path
    const mi = ins.find((l) => l.to[1] === mainIn(n.type)) || ins[0], mo = outs.find((l) => l.from[1] === mainOut(n.type)) || outs[0];
    if (mi && mo) st.graph.links.push({ from: mi.from, to: mo.to });
    // a splitter takes its bypass branch with it
    if (n.type === 'splitter') { const b = outs.find((l) => l.from[1] === 'bypass'); if (b) removeChain(b.to[0]); }
    st.graph.nodes = st.graph.nodes.filter((q) => q.id !== id);
    if (st.sel === id) st.sel = null;
    toast(S.LIB[n.type].name + ' removed. Ctrl+Z or the undo button brings it back.');
    finishEdit();
  }
  function removeChain(id) { // remove a branch until a node with another input (e.g. a mixer)
    let cur = id, guard = 0;
    while (cur && guard++ < 20) {
      const n = nodeById(cur); if (!n) break;
      const otherIns = st.graph.links.filter((l) => l.to[0] === cur).length;
      if (n.type === 'mixer' || otherIns > 1) break;
      const next = st.graph.links.find((l) => l.from[0] === cur);
      st.graph.links = st.graph.links.filter((l) => l.from[0] !== cur && l.to[0] !== cur);
      st.graph.nodes = st.graph.nodes.filter((q) => q.id !== cur);
      cur = next && next.to[0];
    }
  }
  function swapType(id, type) {
    const n = nodeById(id); if (!n) return; commit();
    const keep = {}; S.LIB[type].params.forEach((q) => { if (n.params[q.key] != null) keep[q.key] = n.params[q.key]; });
    n.type = type; n.params = keep; finishEdit(); select(id);
  }

  /* ---------------- selection ---------------- */
  function select(id) {
    st.sel = id || null; st.selLink = null;
    if (SC.available) SC.select(st.sel);
    if (st.view === 'wire') drawWiring();
    if (id) switchTab('pPart');
    renderPanels();
  }

  /* ---------------- panels ---------------- */
  function switchTab(id) {
    st.tab = id;
    $$('#tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.p === id)));
    $$('.panel').forEach((p) => p.classList.toggle('on', p.id === id));
    renderPanels();
  }
  function renderPanels() {
    if (st.tab === 'pPart') renderInspector();
    else if (st.tab === 'pRes') renderResults();
    else if (st.tab === 'pFly') renderFly();
    else if (st.tab === 'pCmp') renderCompare();
  }
  // ---- inspector
  function paramRow(n, q, value) {
    const lv = q.level || 1;
    if (!st.allDials && lv > 2) return '';
    const id = 'p_' + q.key;
    if (q.type === 'shaft') {
      const shafts = shaftsInUse(); if (shafts.indexOf(value) < 0) shafts.push(value);
      return '<div class="prm"><div class="top"><span>' + esc(q.label) + '</span><em>' + esc(value) + '</em></div><div class="shaftpick" data-k="' + q.key + '">' + shafts.map((s) => '<button aria-pressed="' + (s === value) + '" data-v="' + esc(s) + '">' + esc(s) + '</button>').join('') + '<button data-new="1" title="Put it on a new shaft">+ new</button></div>' + (q.help ? '<div class="help">' + esc(q.help) + '</div>' : '') + '</div>';
    }
    if (q.type === 'select' || q.options && q.type !== 'bool') {
      const opts = q.options.map((o) => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(value) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('');
      return '<div class="prm"><div class="top"><span>' + esc(q.label) + '</span></div><select data-k="' + q.key + '" data-num="' + (typeof q.default === 'number') + '" aria-label="' + esc(q.label) + '">' + opts + '</select>' + (q.help ? '<div class="help">' + esc(q.help) + (q.key === 'fuel' && S.FUELS[value] ? ' ' + esc(S.FUELS[value].note) : '') + '</div>' : '') + '</div>';
    }
    if (q.type === 'bool') return '<div class="prm"><label class="toggle"><input type="checkbox" data-k="' + q.key + '" data-bool="1"' + (value ? ' checked' : '') + '>' + esc(q.label) + '</label>' + (q.help ? '<div class="help">' + esc(q.help) + '</div>' : '') + '</div>';
    const pct = Math.max(0, Math.min(100, (value - q.min) / (q.max - q.min) * 100));
    const dec = q.step >= 1 ? 0 : Math.min(3, Math.max(0, Math.ceil(-Math.log10(q.step))));
    return '<div class="prm"><div class="top"><span>' + esc(q.label) + (lv >= 3 ? '<span class="lvl">' + (lv >= 4 ? 'Graduate' : 'Advanced') + '</span>' : '') + '</span><span class="v"><input type="number" data-k="' + q.key + '" value="' + (+value).toFixed(dec) + '" min="' + q.min + '" max="' + q.max + '" step="' + q.step + '" aria-label="' + esc(q.label) + '"><em>' + esc(q.unit || '') + '</em></span></div><input type="range" id="' + id + '" data-k="' + q.key + '" min="' + q.min + '" max="' + q.max + '" step="' + q.step + '" value="' + value + '" style="--p:' + pct + '%" aria-label="' + esc(q.label) + '">' + (q.help ? '<div class="help">' + esc(q.help) + '</div>' : '') + '</div>';
  }
  function nodeKV(n, r, d) {
    if (!r) return '';
    const rows = [];
    const ins = st.graph.links.filter((l) => l.to[0] === n.id).map((l) => d.links[lkey(l)]).filter(Boolean);
    const out = r.outs && (r.outs.out || r.outs.core || r.outs.hotOut);
    if (ins[0]) rows.push(['Gas in', fx(ins[0].Tt, 0) + ' K · ' + fx(ins[0].Pt / 1e3, 0) + ' kPa']);
    if (out) rows.push(['Gas out', fx(out.Tt, 0) + ' K · ' + fx(out.Pt / 1e3, 0) + ' kPa']);
    if (out) rows.push(['Mass flow', fx(out.W, out.W < 10 ? 2 : 1) + ' kg/s']);
    if (r.PR && n.type !== 'nozzle') rows.push([n.type === 'turbine' ? 'Expansion ratio' : 'Pressure ratio', fx(r.PR, 2)]);
    if (r.power_W) rows.push([n.type === 'turbine' ? 'Power out' : 'Power needed', fx(r.power_W / 1e6, 2) + ' MW']);
    if (r.shaftPower_W) rows.push(['Shaft power', fx(r.shaftPower_W / 1e6, 2) + ' MW']);
    if (r.stages) rows.push(['Stages needed', r.stages]);
    if (r.D_m) rows.push(['Diameter', fx(r.D_m, 2) + ' m']);
    if (r.tipMach) rows.push(['Blade tip Mach', fx(r.tipMach, 2)]);
    if (r.cool) rows.push(['Cooling air', fx(r.cool * 100, 1) + '%']);
    if (r.Tmetal) rows.push(['Blade metal', fx(r.Tmetal, 0) + ' K']);
    if (r.fuel_kgps) rows.push(['Fuel flow', fx(r.fuel_kgps, 3) + ' kg/s']);
    if (r.FAR) rows.push(['Fuel/air ratio', fx(r.FAR, 4) + (r.FARmax ? ' of ' + fx(r.FARmax, 3) + ' max' : '')]);
    if (r.recovery != null) rows.push(['Pressure kept', fx(r.recovery * 100, 1) + '%']);
    if (r.thrust_N && n.type !== 'prop') rows.push(['Gross thrust', fx(r.thrust_N / 1e3, 1) + ' kN']);
    if (r.thrust_N && n.type === 'prop') rows.push(['Thrust', fx(r.thrust_N / 1e3, 1) + ' kN']);
    if (r.V9) rows.push(['Jet speed', fx(r.V9, 0) + ' m/s']);
    if (r.NPR) rows.push(['Pressure ratio to outside', fx(r.NPR, 2) + (r.regime ? ' (' + r.regime + ')' : '')]);
    if (r.BPR != null) rows.push(['Bypass ratio now', fx(r.BPR, 2)]);
    if (r.elec && r.elec.demand_W) rows.push(['Electric power in', fx(r.elec.demand_W / 1e3, 0) + ' kW']);
    if (r.elec && r.elec.supply_W) rows.push(['Electric power out', fx(r.elec.supply_W / 1e3, 0) + ' kW']);
    if (r.mass_kg) rows.push(['Mass', fx(r.mass_kg, 0) + ' kg']);
    if (r.heat_W) rows.push(['Heat moved/added', fx(r.heat_W / 1e6, 2) + ' MW']);
    return '<div class="kv">' + rows.map((x) => '<span>' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b>').join('') + '</div>';
  }
  function connList(n) {
    const d = S.LIB[n.type];
    return d.ports.map((p) => {
      const ls = st.graph.links.filter((l) => (p.dir === 'in' ? l.to[0] === n.id && l.to[1] === p.id : l.from[0] === n.id && l.from[1] === p.id));
      if (p.type === 'shaft') return '';
      const other = ls.map((l) => { const o = nodeById(p.dir === 'in' ? l.from[0] : l.to[0]); return o ? '<a href="#" data-goto="' + o.id + '">' + esc(S.LIB[o.type].name) + '</a>' : ''; }).join(', ');
      const color = p.type === 'gas' ? 'var(--cold)' : p.type === 'elec' ? 'var(--elec)' : 'var(--hot)';
      let pick = '';
      if (!ls.length) {
        const cands = st.graph.nodes.filter((m) => m.id !== n.id && S.LIB[m.type].ports.some((q) => q.type === p.type && q.dir !== p.dir));
        pick = cands.length ? '<select data-connect="' + p.id + '" aria-label="Connect ' + esc(p.label || p.id) + '"><option value="">Connect to…</option>' + cands.map((m) => S.LIB[m.type].ports.filter((q) => q.type === p.type && q.dir !== p.dir).map((q) => '<option value="' + m.id + ':' + q.id + '">' + esc(S.LIB[m.type].name + (S.LIB[m.type].ports.filter((z) => z.type === p.type && z.dir !== p.dir).length > 1 ? ' · ' + (q.label || q.id) : '')) + '</option>').join('')).join('') + '</select>' : '<em style="color:var(--ink-3)">nothing to connect yet</em>';
      }
      return '<div class="kv" style="grid-template-columns:auto 1fr;margin:4px 0"><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + color + ';margin-right:6px"></i>' + esc((p.label || (p.dir === 'in' ? 'In' : 'Out'))) + '</span><b style="font-family:var(--f-ui);font-weight:400">' + (other || pick) + '</b></div>';
    }).join('');
  }
  function renderInspector() {
    const el = $('#pPart');
    const n = st.sel && nodeById(st.sel);
    if (!n) { el.innerHTML = renderOverview(); bindOverview(el); return; }
    const d = def(n), p = S.paramsOf(n);
    const r = st.cur && st.cur.ok ? st.cur.nodes[n.id] : null;
    const lims = st.cur && st.cur.ok ? st.cur.limits.filter((L) => L.node === n.id) : [];
    const swaps = Object.values(S.LIB).filter((o) => o.id !== d.id && JSON.stringify(o.ports.map((q) => q.type + q.dir)) === JSON.stringify(d.ports.map((q) => q.type + q.dir)));
    el.innerHTML = '<div class="insp-head"><span class="gl">' + glyph(d.icon) + '</span><div><h3>' + esc(d.name) + '</h3><div class="sub">' + esc((S.CATS.find((c) => c.id === d.category) || {}).name || '') + (d.experimental ? ' · experimental' : '') + '</div></div></div>' +
      '<div class="analogy">' + esc(d.desc) + '</div>' +
      lims.map(limitCard).join('') +
      d.params.map((q) => paramRow(n, q, p[q.key])).join('') +
      '<div class="row-actions"><label class="toggle"><input type="checkbox" id="allDials"' + (st.allDials ? ' checked' : '') + '>Show every dial</label></div>' +
      '<h2 style="margin-top:16px">What it’s doing now</h2>' + nodeKV(n, r, st.cur || {}) +
      '<h2>Connections</h2>' + connList(n) +
      '<div class="row-actions">' + (swaps.length ? '<select id="swap" class="btn sm" aria-label="Swap for another part"><option value="">Swap for…</option>' + swaps.map((o) => '<option value="' + o.id + '">' + esc(o.name) + '</option>').join('') + '</select>' : '') + '<button class="btn sm" id="dup">Duplicate</button><button class="btn sm" id="del" style="color:var(--bad)">Remove</button><button class="btn sm ghost" id="desel">Done</button></div>';
    bindInspector(el, n);
  }
  function bindInspector(el, n) {
    let committed = false;
    const setP = (k, v, live) => { if (!committed) { commit(); committed = true; } n.params[k] = v; if (k === 'shaft') ensureShaft(v); refresh({ geo: true }); if (!live) setTimeout(() => { committed = false; }, 0); };
    $$('input[type=range][data-k]', el).forEach((inp) => {
      inp.addEventListener('input', () => { const v = parseFloat(inp.value); const num = inp.closest('.prm').querySelector('input[type=number]'); const q = def(n).params.find((x) => x.key === inp.dataset.k); if (num) num.value = v.toFixed(q.step >= 1 ? 0 : Math.min(3, Math.ceil(-Math.log10(q.step)))); inp.style.setProperty('--p', ((v - q.min) / (q.max - q.min) * 100) + '%'); setP(inp.dataset.k, v, true); });
      inp.addEventListener('change', () => { committed = false; renderPanels(); });
    });
    $$('input[type=number][data-k]', el).forEach((inp) => inp.addEventListener('change', () => { let v = parseFloat(inp.value); if (!isFinite(v)) return; const q = def(n).params.find((x) => x.key === inp.dataset.k); v = Math.max(q.min, Math.min(q.max, v)); setP(inp.dataset.k, v); committed = false; renderPanels(); }));
    $$('select[data-k]', el).forEach((s) => s.addEventListener('change', () => { setP(s.dataset.k, s.dataset.num === 'true' ? parseFloat(s.value) : s.value); committed = false; renderPanels(); }));
    $$('input[data-bool]', el).forEach((s) => s.addEventListener('change', () => { setP(s.dataset.k, s.checked ? 1 : 0); committed = false; }));
    $$('.shaftpick', el).forEach((box) => box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; let v = b.dataset.v; if (b.dataset.new) { const names = ['LP', 'HP', 'IP', 'PT', 'S4', 'S5', 'S6']; v = names.find((s) => shaftsInUse().indexOf(s) < 0) || ('S' + Date.now() % 100); } setP(box.dataset.k, v); committed = false; renderPanels(); }));
    $$('select[data-connect]', el).forEach((s) => s.addEventListener('change', () => { if (!s.value) return; const [oid, op] = s.value.split(':'); const p = def(n).ports.find((q) => q.id === s.dataset.connect); commit(); if (p.dir === 'in') link(oid, op, n.id, p.id); else { unlinkFrom(n.id, p.id); link(n.id, p.id, oid, op); } finishEdit(); }));
    $$('a[data-goto]', el).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); select(a.dataset.goto); }));
    const ad = $('#allDials', el); if (ad) ad.addEventListener('change', () => { st.allDials = ad.checked; LS.set('jet-ws-dials', st.allDials); renderPanels(); });
    const sw = $('#swap', el); if (sw) sw.addEventListener('change', () => { if (sw.value) swapType(n.id, sw.value); });
    $('#del', el).addEventListener('click', () => removeNode(n.id));
    $('#desel', el).addEventListener('click', () => select(null));
    $('#dup', el).addEventListener('click', () => { const li = st.graph.links.findIndex((l) => l.from[0] === n.id && l.from[1] === mainOut(n.type)); commit(); if (li >= 0 && mainIn(n.type)) { const c = insertInLink(n.type, li); c.params = JSON.parse(JSON.stringify(n.params)); } else { const c = addNode(n.type, JSON.parse(JSON.stringify(n.params))); select(c.id); } finishEdit(); });
    $$('.limit', el).forEach((c) => c.addEventListener('click', () => c.classList.toggle('open')));
  }
  function renderOverview() {
    const g = st.graph;
    if (!g.nodes.length) return '<h3>Empty bench</h3><p class="lede">Drag parts in from the left, or start from a working engine.</p><div class="row-actions"><button class="btn primary" data-act="start">Pick an engine</button><button class="btn" data-act="ch">Try a challenge</button></div><details class="deeper" open><summary>The four jobs every jet engine does</summary><p><b>Suck</b> (intake), <b>squeeze</b> (compressor), <b>bang</b> (combustor) and <b>blow</b> (turbine and nozzle). The turbine takes back just enough power to drive the compressor; whatever energy is left makes the jet.</p></details>';
    const order = flowOrder();
    const shafts = shaftsInUse();
    const s = g.settings || {};
    return '<h3>' + esc(g.name || 'My engine') + '</h3><p class="lede">' + esc(g.blurb || 'Your own design.') + '</p>' +
      '<h2>Parts, front to back</h2>' + order.map((n) => '<button class="part" data-sel="' + n.id + '" style="grid-template-columns:38px 1fr auto"><span class="gl">' + glyph(def(n).icon) + '</span><span><b>' + esc(def(n).name) + '</b><small>' + esc(partSummary(n)) + '</small></span>' + (st.cur && st.cur.ok && st.cur.limits.some((L) => L.node === n.id && L.violated) ? '<span class="tag" style="color:var(--bad)">limit</span>' : '') + '</button>').join('') +
      '<h2>Shafts</h2>' + (shafts.length ? shafts.map((sh) => { const gb = g.nodes.find((n) => n.type === 'gearbox' && S.paramsOf(n).to === sh); const rpm = g.shafts && g.shafts[sh] ? g.shafts[sh].rpm : null; const mem = g.nodes.filter((n) => S.paramsOf(n).shaft === sh).map((n) => def(n).name).join(' + ') || 'nothing yet'; return '<div class="prm"><div class="top"><span><b class="mono">' + esc(sh) + '</b> <small style="color:var(--ink-3)">' + esc(mem) + '</small></span>' + (gb ? '<em>via gearbox ' + fx(S.paramsOf(gb).ratio, 2) + ':1</em>' : '<span class="v"><input type="number" data-rpm="' + esc(sh) + '" value="' + (rpm || 0) + '" step="100" min="100" max="80000" aria-label="Shaft ' + esc(sh) + ' speed"><em>rpm</em></span>') + '</div><div class="help" style="display:block">' + (gb ? 'Its speed comes from the gearbox.' : 'Sets blade tip speeds: faster spins squeeze more per stage but push tips toward supersonic.') + '</div></div>'; }).join('') : '<p class="empty">No spinning parts yet.</p>') +
      '<h2>Engine-wide settings</h2>' +
      '<div class="prm"><label class="toggle"><input type="checkbox" id="autoCool"' + (s.autoCool ? ' checked' : '') + '>Automatic turbine cooling</label><div class="help" style="display:block">Bleeds just enough compressor air to keep turbine blades at the metal limit below.</div></div>' +
      settingRow('materialT_K', 'Turbine blade metal limit', 'K', 1000, 1600, 10, s.materialT_K || 1300, 'About 1,150 K for 1960s alloys, 1,300–1,400 K for single-crystal superalloys with coatings, 1,500+ K for ceramic composites.') +
      settingRow('T4max_K', 'Max turbine entry gas temperature', 'K', 1100, 2400, 10, s.T4max_K || 1900, 'The hottest gas the first turbine vanes can face, with cooling.') +
      settingRow('T3max_K', 'Max compressor exit temperature', 'K', 700, 1300, 10, s.T3max_K || 980, 'Disc material limit at the back of the compressor.') +
      '<h2>Design point</h2><p class="lede" style="font-size:var(--fs-min)">Where the engine is sized: every diameter and nozzle area is fixed here. Off-design points (the sliders below the bench) use these fixed sizes.</p>' +
      settingRow('d_alt', 'Design altitude', 'm', 0, 30000, 250, (g.design || {}).alt_m || 0, '') + settingRow('d_mach', 'Design Mach', '', 0, 7, 0.05, (g.design || {}).mach || 0, '') +
      '<details class="deeper"><summary>How the solver works <span class="lvl">Advanced</span></summary><p>The workshop marches the gas state (mass flow, total temperature and pressure, fuel/air ratio) through your wiring in flow order, with temperature-dependent heat capacity. Each turbine set to “drive” takes exactly the power its shaft needs, so shaft power always balances; loops (recuperators) are iterated until they settle. Thrust is the sum of nozzle and propeller thrust minus ram drag for every intake.</p><p>Off-design uses the classic fixed-geometry estimate from Mattingly’s <i>Elements of Propulsion</i>: a choked turbine nozzle fixes mass flow at Pt4/√Tt4, and each compressor’s temperature rise scales with Tt4/Tt2. Mixed-flow engines rebalance their bypass ratio to match mixer pressures. It is a good teaching model, not a certification tool: see the course simulator core for full map-based matching.</p></details>';
  }
  function settingRow(k, label, unit, min, max, step, v, help) { return '<div class="prm"><div class="top"><span>' + esc(label) + '</span><span class="v"><input type="number" data-set="' + k + '" value="' + v + '" min="' + min + '" max="' + max + '" step="' + step + '" aria-label="' + esc(label) + '"><em>' + esc(unit) + '</em></span></div><input type="range" data-set="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + v + '" style="--p:' + ((v - min) / (max - min) * 100) + '%" aria-label="' + esc(label) + '">' + (help ? '<div class="help">' + esc(help) + '</div>' : '') + '</div>'; }
  function bindOverview(el) {
    $$('[data-act=start]', el).forEach((b) => b.addEventListener('click', () => openModal('mStart')));
    $$('[data-act=ch]', el).forEach((b) => b.addEventListener('click', () => openModal('mCh')));
    $$('[data-sel]', el).forEach((b) => b.addEventListener('click', () => select(b.dataset.sel)));
    $$('input[data-rpm]', el).forEach((i) => i.addEventListener('change', () => { commit(); st.graph.shafts[i.dataset.rpm] = { rpm: Math.max(100, parseFloat(i.value) || 0) }; refresh({ geo: true }); }));
    const ac = $('#autoCool', el); if (ac) ac.addEventListener('change', () => { commit(); st.graph.settings.autoCool = ac.checked; refresh({ geo: true }); });
    let committed = false;
    $$('[data-set]', el).forEach((i) => {
      const apply = (live) => { if (!committed) { commit(); committed = true; } const v = parseFloat(i.value); const k = i.dataset.set; if (k === 'd_alt') st.graph.design.alt_m = v; else if (k === 'd_mach') st.graph.design.mach = v; else st.graph.settings[k] = v; if (i.type === 'range') { i.style.setProperty('--p', ((v - i.min) / (i.max - i.min) * 100) + '%'); const n = i.closest('.prm').querySelector('input[type=number]'); if (n) n.value = v; } refresh({ geo: true }); if (!live) committed = false; };
      i.addEventListener(i.type === 'range' ? 'input' : 'change', () => apply(i.type === 'range'));
      i.addEventListener('change', () => { committed = false; });
    });
  }
  function partSummary(n) {
    const p = S.paramsOf(n), r = st.cur && st.cur.ok && st.cur.nodes[n.id];
    switch (n.type) {
      case 'fan': case 'compressor': case 'centrifugal': return 'Pressure ×' + fx(p.PR, 2) + ' · shaft ' + p.shaft + (r && r.stages ? ' · ' + r.stages + ' stage' + (r.stages > 1 ? 's' : '') : '');
      case 'combustor': case 'pgc': case 'scramComb': case 'afterburner': return fx(p.Tout, 0) + ' K · ' + (S.FUELS[p.fuel] || {}).name;
      case 'turbine': return (p.role === 'drive' ? 'Drives shaft ' : 'Free power turbine, shaft ') + p.shaft;
      case 'splitter': return 'Bypass ratio ' + fx(p.BPR, 2);
      case 'nozzle': return p.type === 'conv' ? 'Convergent' : 'Con-di';
      case 'inlet': case 'inletSS': case 'inletScram': return fx(p.W, 0) + ' kg/s of air';
      case 'prop': return fx(p.D, 1) + ' m · shaft ' + p.shaft;
      case 'motor': return { motorDrive: 'Motor drives shaft ', motorAssist: 'Motor boosts shaft ', gen: 'Generator on shaft ', genAbsorb: 'Generator on shaft ' }[p.mode] + p.shaft;
      case 'battery': return fx(p.kWh, 0) + ' kWh';
      case 'gearbox': return p.from + ' → ' + p.to + ', ' + fx(p.ratio, 2) + ':1';
      default: return S.LIB[n.type].name;
    }
  }
  function flowOrder() {
    const L = SC.available && SC.getLayout ? SC.getLayout() : null;
    const ns = st.graph.nodes.slice();
    if (L && L.nodes) ns.sort((a, b) => ((L.nodes[a.id] || {}).x || 0) - ((L.nodes[b.id] || {}).x || 0) || (((L.nodes[a.id] || {}).layer || 0) > ((L.nodes[b.id] || {}).layer || 0) ? 1 : -1));
    return ns;
  }
  function limitCard(L) {
    const frac = L.max ? Math.max(0, Math.min(1, L.value / L.max)) : 1;
    const cls = L.violated ? 'bad' : frac > 0.93 ? 'warn' : '';
    const v = (x) => x == null ? '–' : (Math.abs(x) >= 100 ? fx(x, 0) : fx(x, 2));
    return '<div class="limit ' + cls + '" tabindex="0"><div class="lt"><span>' + (L.violated ? '⚠ ' : '') + esc(L.label) + '</span><b>' + v(L.value) + (L.unit ? ' ' + esc(L.unit) : '') + ' / ' + v(L.max) + '</b></div><div class="meter"><i style="width:' + (frac * 100).toFixed(0) + '%"></i></div><div class="why">' + esc(L.why || '') + '</div></div>';
  }

  // ---- results
  function renderResults() {
    const el = $('#pRes'), r = st.cur;
    if (!r || !r.ok) { el.innerHTML = '<p class="empty">' + (st.graph.nodes.length ? esc((r && r.errors || []).join(' ') || 'This engine can’t run yet.') : 'Nothing to run yet.') + '</p>'; return; }
    const shaft = isShaftEngine(r);
    const b = broken(r);
    const big = [];
    big.push(['Net thrust', fx(r.Fn_N / 1e3, 1), 'kN']);
    big.push(shaft ? ['Shaft power', fx(r.shaftPower_W / 1e6, 2), 'MW'] : ['Fuel per thrust', r.TSFC ? fx(r.TSFC, 2) : '–', 'g/kN·s']);
    big.push(['Air flow', fx(r.W_kgps, 1), 'kg/s']);
    big.push(['Fuel flow', fx(r.Wf_kgps, 3), 'kg/s']);
    big.push(['Overall pressure ratio', fx(r.OPR, 1), '']);
    big.push(['Specific thrust', fx(r.specThrust, 0), 'N·s/kg']);
    if (r.elec && (r.elec.battery_W > 0 || r.elec.supply_W > 0)) big.push(['Battery draw', fx(r.elec.battery_W / 1e3, 0), 'kW']);
    if (r.CO2_kgps) big.push(['CO₂ from the engine', fx(r.CO2_kgps * 3600, 0), 'kg/h']);
    const eff = [['Thermal', r.etaThermal, 'How much of the fuel’s energy becomes jet (or shaft) energy.'], ['Propulsive', r.etaProp, 'How much of the jet energy actually pushes the aircraft. Needs flight speed.'], ['Overall', r.etaOverall, 'Thermal × propulsive.']];
    const ts = S.tsPaths(st.graph, r);
    const table = flowOrder().filter((n) => r.nodes[n.id] && r.nodes[n.id].outs && Object.keys(r.nodes[n.id].outs).length).map((n) => { const o = r.nodes[n.id].outs; const s = o.out || o.core || o.hotOut || o.coldOut; return '<tr data-sel="' + n.id + '"' + (st.sel === n.id ? ' class="sel"' : '') + '><td>' + esc(def(n).name) + '</td><td>' + fx(s.W, s.W < 10 ? 2 : 1) + '</td><td>' + fx(s.Tt, 0) + '</td><td>' + fx(s.Pt / 1e3, 0) + '</td><td>' + fx(s.FAR * 100, 2) + '</td></tr>'; }).join('');
    const warns = r.warnings.filter((w) => w.level !== 'info');
    const infos = r.warnings.filter((w) => w.level === 'info');
    el.innerHTML =
      '<h3>' + (b.length ? 'Running, but breaking ' + b.length + ' limit' + (b.length > 1 ? 's' : '') : 'Running within every limit') + '</h3>' +
      '<p class="lede">At ' + fx(st.op.alt_m, 0) + ' m, Mach ' + fx(st.op.mach, 2) + (st.op.dT_K ? ', ISA' + (st.op.dT_K > 0 ? '+' : '') + st.op.dT_K + ' K' : '') + ', throttle ' + fx(st.op.throttle * 100, 0) + '%.</p>' +
      '<div class="big">' + big.map((x) => '<div><small>' + x[0] + '</small><b>' + x[1] + '<em>' + x[2] + '</em></b></div>').join('') + '</div>' +
      '<h2>Efficiency</h2><div class="bars">' + eff.map((e) => '<div class="bar" title="' + esc(e[2]) + '"><span>' + e[0] + '</span><span class="tr"><i style="width:' + (e[1] != null ? Math.min(100, e[1] * 100) : 0) + '%;background:' + (e[0] === 'Overall' ? 'var(--accent)' : 'var(--ink-2)') + '"></i></span><b>' + (e[1] != null ? fx(e[1] * 100, 0) + '%' : '–') + '</b></div>').join('') + (st.op.mach < 0.05 ? '<div class="note">Propulsive efficiency needs forward speed. Move the Speed slider to see it.</div>' : '') + '</div>' +
      '<h2>Limits (' + r.limits.length + ')</h2>' + r.limits.slice().sort((a, c) => (c.violated - a.violated) || (c.value / (c.max || 1)) - (a.value / (a.max || 1))).map(limitCard).join('') +
      (warns.length ? '<h2>Warnings</h2>' + warns.map((w) => '<div class="note ' + w.level + '">' + esc(w.message) + '</div>').join('') : '') +
      '<h2>Temperature–entropy diagram</h2><svg class="chart" id="tsChart" viewBox="0 0 340 230" role="img" aria-label="Temperature against entropy for each gas path"></svg><div class="legend" id="tsLegend"></div>' +
      '<details class="deeper"><summary>Reading a T–s diagram</summary><p>Up means hotter. Right means more disorder (losses). A perfect compressor would go straight up; real ones lean right. Burning fuel moves you up and right along a constant-pressure line. The turbine drops back down. The wider the loop, the more work the cycle makes from each kilogram of air.</p></details>' +
      '<h2>Station data</h2><table class="st"><thead><tr><th>Part (exit)</th><th>kg/s</th><th>K</th><th>kPa</th><th>FAR %</th></tr></thead><tbody>' + table + '</tbody></table>' +
      (infos.length ? '<h2>Notes</h2>' + infos.map((w) => '<div class="note">' + esc(w.message) + '</div>').join('') : '') +
      '<h2>Cross-check</h2><div id="coreCheck">' + coreCheckHTML() + '</div>';
    $$('tr[data-sel]', el).forEach((tr) => tr.addEventListener('click', () => select(tr.dataset.sel)));
    $$('.limit', el).forEach((c) => c.addEventListener('click', () => c.classList.toggle('open')));
    drawTs($('#tsChart'), $('#tsLegend'), ts);
    const cc = $('#coreRun', el); if (cc) cc.addEventListener('click', runCoreCheck);
  }
  function drawTs(svg, legend, paths, overlay) {
    if (!svg) return;
    const all = [];
    paths.forEach((p) => p.pts.forEach((q) => all.push(q)));
    (overlay || []).forEach((o) => o.paths.forEach((p) => p.pts.forEach((q) => all.push(q))));
    if (!all.length) { svg.innerHTML = ''; return; }
    const W = 340, H = 230, m = { l: 40, r: 10, t: 10, b: 28 };
    let s0 = Math.min.apply(null, all.map((q) => q.s)), s1 = Math.max.apply(null, all.map((q) => q.s)), T0 = 0, T1 = Math.max.apply(null, all.map((q) => q.T)) * 1.06;
    T0 = Math.max(0, Math.min.apply(null, all.map((q) => q.T)) * 0.85);
    const ds = (s1 - s0) || 1; s0 -= ds * 0.05; s1 += ds * 0.08;
    const X = (s) => m.l + (s - s0) / (s1 - s0) * (W - m.l - m.r), Y = (T) => H - m.b - (T - T0) / (T1 - T0) * (H - m.t - m.b);
    let g = '';
    const tStep = T1 - T0 > 1500 ? 500 : T1 - T0 > 600 ? 200 : 100;
    for (let T = Math.ceil(T0 / tStep) * tStep; T < T1; T += tStep) g += '<line class="grid" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(T) + '" y2="' + Y(T) + '"/><text x="' + (m.l - 5) + '" y="' + (Y(T) + 4) + '" text-anchor="end">' + T + '</text>';
    g += '<text x="' + ((W + m.l) / 2) + '" y="' + (H - 4) + '" text-anchor="middle">entropy →</text><text x="10" y="' + (m.t + 6) + '">K</text>';
    const cols = ['var(--accent)', 'var(--cold)', '#9b7bff', '#4cc38a', '#f2b33d'];
    const drawSet = (ps, dash, opacity, labelPts) => ps.slice(0, 4).forEach((p, i) => {
      const d = p.pts.map((q, k) => (k ? 'L' : 'M') + X(q.s).toFixed(1) + ',' + Y(q.T).toFixed(1)).join('');
      g += '<path d="' + d + '" fill="none" stroke="' + cols[i % cols.length] + '" stroke-width="' + (i ? 1.8 : 2.4) + '" ' + (dash ? 'stroke-dasharray="5 4" ' : '') + 'opacity="' + opacity + '" stroke-linejoin="round"/>';
      if (labelPts && i === 0) p.pts.forEach((q, k) => { if (q.node === '__amb') return; const n = nodeById(q.node); g += '<circle cx="' + X(q.s) + '" cy="' + Y(q.T) + '" r="3" fill="' + cols[0] + '"/>'; if (n && (k % 1 === 0) && !q.exit) g += '<text x="' + (X(q.s) + 5) + '" y="' + (Y(q.T) - 4) + '" style="fill:var(--ink-2);font-size:10px">' + esc(abbr(n)) + '</text>'; });
    });
    (overlay || []).forEach((o) => drawSet(o.paths, true, 0.6, false));
    drawSet(paths, false, 1, true);
    g += '<line class="ax" x1="' + m.l + '" x2="' + m.l + '" y1="' + m.t + '" y2="' + (H - m.b) + '"/><line class="ax" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + (H - m.b) + '" y2="' + (H - m.b) + '"/>';
    svg.innerHTML = g;
    if (legend) legend.innerHTML = paths.slice(0, 4).map((p, i) => '<span><i style="background:' + cols[i] + '"></i>' + (i === 0 ? 'Hot core path' : pathName(p)) + '</span>').join('') + (overlay || []).map((o) => '<span><i style="background:var(--ink-3)"></i>' + esc(o.name) + ' (dashed)</span>').join('');
  }
  function pathName(p) { const last = nodeById(p.pts[p.pts.length - 1].node); const via = p.pts.some((q) => { const n = nodeById(q.node); return n && n.type === 'duct'; }); return via ? 'Bypass path' : (last ? 'Path to ' + S.LIB[last.type].name.toLowerCase() : 'Path'); }
  function abbr(n) { return ({ inlet: 'Intake', inletSS: 'Intake', inletScram: 'Intake', fan: 'Fan', compressor: n.params.shaft === 'LP' ? 'LPC' : 'HPC', centrifugal: 'CC', combustor: 'Burner', pgc: 'RDE', scramComb: 'Burner', heatSource: 'Heat', turbine: S.paramsOf(n).role === 'drive' ? (S.paramsOf(n).shaft + 'T') : 'PT', afterburner: 'Reheat', nozzle: 'Jet', mixer: 'Mix', duct: 'Duct', splitter: 'Split', hx: 'HX', precooler: 'Precool', bleed: 'Bleed', motor: 'Motor', battery: 'Battery', gearbox: 'Gearbox', prop: 'Prop', output: 'Output' })[n.type] || S.LIB[n.type].name; }

  // ---- cross-check against the course simulator core (when it is loaded)
  function coreSpec() {
    const Sim = window.EngineSim; if (!Sim) return null;
    const g = st.graph, has = (t) => g.nodes.filter((n) => n.type === t);
    const P = (n) => S.paramsOf(n);
    const inl = g.nodes.find((n) => /^inlet/.test(n.type)); if (!inl) return null;
    const comps = has('compressor').concat(has('centrifugal')), fans = has('fan'), turbs = has('turbine'), burners = has('combustor'), split = has('splitter')[0], mix = has('mixer')[0], ab = has('afterburner')[0], props = has('prop'), outs = has('output');
    if (burners.length !== 1 || g.nodes.some((n) => /pgc|scramComb|heatSource|hx|precooler|motor|battery/.test(n.type))) return null;
    const b = P(burners[0]);
    const spec = { name: g.name, design: { alt_m: g.design.alt_m || 0, mach: g.design.mach || 0, dT_K: g.design.dT_K || 0, W_kgps: P(inl).W }, burner: { T4_K: b.Tout, dPqP: b.dP, eta: b.eta } };
    const drive = turbs.filter((t) => P(t).role === 'drive'), free = turbs.filter((t) => P(t).role !== 'drive');
    const hpc = comps.find((c) => P(c).shaft === 'HP') || comps[comps.length - 1], lpc = comps.find((c) => c !== hpc);
    if (hpc) spec.hpc = { PR: P(hpc).PR, eff: P(hpc).eta, effType: 'poly' };
    if (lpc) spec.lpc = { PR: P(lpc).PR, eff: P(lpc).eta, effType: 'poly' };
    const hpt = drive.find((t) => P(t).shaft === 'HP') || drive[0], lpt = drive.find((t) => t !== hpt);
    if (hpt) spec.hpt = { eff: P(hpt).eta, effType: 'poly' }; if (lpt) spec.lpt = { eff: P(lpt).eta, effType: 'poly' };
    if (fans[0]) spec.fan = { PR: P(fans[0]).PR, eff: P(fans[0]).eta, effType: 'poly' };
    if (split) spec.BPR = P(split).BPR;
    spec.cooling = { mode: 'fixed', ngv: 0, rotor: 0, lpt: 0 }; spec.bleed = { customer: 0, handling: 0, bypass: 0 };
    if (props.length || outs.length) {
      spec.arch = props.length ? 'turboprop' : 'turboshaft'; if (free[0]) spec.pt = { eff: P(free[0]).eta, effType: 'poly' };
      // the core's shaft engines have one gas-generator compressor: fold every compressor into it
      if (comps.length > 1) { spec.hpc.PR = comps.reduce((a, c) => a * P(c).PR, 1); spec.hpc.eff = comps.reduce((a, c) => a + P(c).eta, 0) / comps.length; delete spec.lpc; spec.note = 'folded'; }
      if (props[0]) { const pp = P(props[0]); spec.prop = { diameter_m: pp.D }; }
    }
    else if (!comps.length && !fans.length) { spec.arch = 'ramjet'; const at = S.atmosphere(spec.design.alt_m, spec.design.dT_K); spec.ramjet = { captureArea_m2: P(inl).W / (at.rho * Math.max(0.3, spec.design.mach) * at.a) }; }
    else if (fans.length && split && mix) { spec.arch = 'mixedTurbofan'; }
    else if (fans.length && split) spec.arch = 'turbofan';
    else if (!fans.length && comps.length === 1 && drive.length === 1) spec.arch = 'turbojet';
    else if (!fans.length && comps.length === 2) spec.arch = 'turbojet2';
    else return null;
    if (ab) spec.afterburner = { present: true, T7_K: P(ab).Tout, eta: P(ab).eta };
    const nz = has('nozzle')[0]; if (nz) spec.nozzle = { type: P(nz).type === 'conv' ? 'conv' : 'cd' };
    if (/inletSS/.test(inl.type)) spec.inlet = { type: 'external', recovery: P(inl).recovery };
    return spec;
  }
  function coreCheckHTML() {
    if (!window.EngineSim) return '<p class="lede" style="font-size:var(--fs-min)">The course’s map-based simulator core isn’t loaded on this page, so there’s nothing to cross-check against yet.</p>';
    const spec = coreSpec();
    if (!spec) return '<p class="lede" style="font-size:var(--fs-min)">This layout has no equivalent in the course simulator core (it handles standard turbojets, turbofans, turboprops, turboshafts and ramjets). Your sandbox numbers are the only answer here: that is what makes it a sandbox.</p>';
    return '<p class="lede" style="font-size:var(--fs-min)">Your layout matches the core’s <b>' + esc(spec.arch) + '</b>. Run the same engine through its full component-map solver to see how close the quick model is.</p><button class="btn sm" id="coreRun">Cross-check with the simulator core</button><div id="coreOut"></div>';
  }
  function runCoreCheck() {
    const out = $('#coreOut'); const spec = coreSpec(); if (!spec) return;
    try {
      const Sim = window.EngineSim;
      const eng = Sim.design(spec); const d = st.graph.design || {};
      const atDesign = Math.abs(st.op.alt_m - (d.alt_m || 0)) < 1 && Math.abs(st.op.mach - (d.mach || 0)) < 0.005 && Math.abs((st.op.dT_K || 0) - (d.dT_K || 0)) < 0.5 && st.op.throttle >= 0.999;
      const bn = st.graph.nodes.find((n) => n.type === 'combustor'), bo = bn && st.cur.nodes[bn.id] && st.cur.nodes[bn.id].outs, T4 = bo && (bo.out || Object.values(bo)[0]) ? (bo.out || Object.values(bo)[0]).Tt : null;
      const abN = st.graph.nodes.find((n) => n.type === 'afterburner'), abO = abN && st.cur.nodes[abN.id] && st.cur.nodes[abN.id].outs, wet = !!(st.op.ab && spec.afterburner);
      const opx = { alt_m: st.op.alt_m, mach: st.op.mach, dT_K: st.op.dT_K, control: T4 ? { mode: 'T4', value: T4 } : { mode: 'PLA', value: st.op.throttle }, afterburner: { on: wet, T7_K: wet && abO && abO.out ? abO.out.Tt : undefined } };
      const r = atDesign && !wet && eng.designPoint ? eng.designPoint : eng.run(opx);
      const a = st.cur;
      const row = (k, x, y, u, d) => '<span>' + k + '</span><b>' + fx(x, d) + ' / ' + fx(y, d) + ' ' + u + '</b>';
      out.innerHTML = '<div class="kv" style="margin-top:8px">' + '<span style="color:var(--ink)">Quantity</span><b style="font-family:var(--f-ui)">sandbox / core</b>' + row('Net thrust', a.Fn_N / 1e3, r.Fn_N / 1e3, 'kN', 1) + row('Fuel per thrust', a.TSFC, r.TSFC_mgNs, 'g/kN·s', 2) + (r.shaftPower_W ? row('Shaft power', a.shaftPower_W / 1e6, r.shaftPower_W / 1e6, 'MW', 2) : '') + '</div>' + (r.converged === false ? '<div class="note warn">The core did not converge at this point: ' + esc(r.error || '') + '</div>' : '') + '<p style="font-size:var(--fs-min);color:var(--ink-3)">' + (atDesign ? 'Both models run at your design point with the same turbine temperature' + (wet ? ' and reheat temperature' : '') + ', so this compares the cycle maths directly.' : 'Both models run at the same turbine temperature, but off the design point the core follows its own component maps, so they can drift apart.') + (spec.note === 'folded' ? ' The core has a single gas-generator compressor, so your compressors were merged into one for this check.' : '') + ' The two models make different small loss assumptions, so a few percent apart is normal. Shaft engines differ more because the propeller and power-turbine models are different.</p>';
    } catch (e) { out.innerHTML = '<div class="note warn">' + esc(e.message || String(e)) + '</div>'; }
  }

  // ---- fly it: a live, time-stepped mission on the Flight view
  const GLYPH = {
    airliner: '<path d="M-22,-2.6 L15,-2.6 Q23,0 15,2.6 L-22,2.6 Z"/><path d="M-22,-2.4 L-26,-11 L-20,-11 L-13,-2.4 Z"/><path d="M-3,1 L-10,8 L-5,8 L7,1 Z"/><rect x="-7" y="3.2" width="7" height="2.6" rx="1.3"/>',
    prop: '<path d="M-17,-2.4 L13,-2.4 Q19,0 13,2.4 L-17,2.4 Z"/><path d="M-17,-2.2 L-21,-10 L-15,-10 L-9,-2.2 Z"/><path d="M-2,-2.6 L3,-2.6 L5,-4 L-4,-4 Z"/><rect x="5" y="-6" width="1.4" height="5"/><rect x="5" y="-10" width="1.4" height="8" opacity=".35"/>',
    fighter: '<path d="M-19,-1.8 L9,-2.2 L24,0 L9,2.2 L-19,1.8 Z"/><path d="M-19,-1.6 L-22,-10 L-16,-10 L-9,-1.6 Z"/><path d="M-8,1 L-15,5 L0,5 L7,1 Z"/>',
    hyper: '<path d="M-18,-3.4 L20,0 L-18,3.4 Z"/><path d="M-18,-3 L-21,-8 L-14,-3 Z"/>',
    heli: '<ellipse cx="2" cy="0" rx="10" ry="5"/><path d="M-6,-1 L-24,-1 L-24,1 L-6,2 Z"/><path d="M-25,-5 L-22,-5 L-22,1 L-25,1 Z"/><rect x="-14" y="-9" width="32" height="1.4" rx=".7"/><rect x="1" y="-8" width="1.6" height="4"/>'
  };
  function flightChoices() {
    const cls = st.graph.class, hasShaftOut = st.graph.nodes.some((n) => n.type === 'output'), prop = st.graph.nodes.some((n) => n.type === 'prop');
    const order = hasShaftOut ? ['hover'] : prop ? ['regional', 'electricHop', 'airliner'] : cls === 'combat' ? ['fighterSortie', 'supercruise'] : st.graph.nodes.some((n) => n.type === 'inletScram' || n.type === 'inletSS') && !st.graph.nodes.some((n) => n.type === 'fan' || n.type === 'compressor') ? ['hypersonic'] : st.graph.nodes.some((n) => n.type === 'battery') && !st.graph.nodes.some((n) => n.type === 'combustor') ? ['electricHop'] : ['airliner', 'longhaul', 'regional'];
    return order.concat(Object.keys(S.FLIGHTS).filter((k) => order.indexOf(k) < 0));
  }
  function flightOpts(key) {
    const F = S.FLIGHTS[key]; st.fopts = st.fopts || {};
    const o = st.fopts[key] = st.fopts[key] || { route_km: F.route_km, dT_K: 0, engineOut: false };
    return o;
  }
  function renderFly() {
    const el = $('#pFly');
    if (!st.cur || !st.cur.ok) { el.innerHTML = '<p class="empty">Build an engine that runs first.</p>'; return; }
    const ms = flightChoices(); if (!S.FLIGHTS[st.mission]) st.mission = ms[0];
    const F = S.FLIGHTS[st.mission], ac = S.PLANES[F.aircraft], o = flightOpts(st.mission);
    const card = (k, i) => { const f = S.FLIGHTS[k], a = S.PLANES[f.aircraft]; return '<button class="fcard' + (k === st.mission ? ' on' : '') + (i < 2 ? ' rec' : '') + '" data-f="' + k + '"><svg viewBox="-28 -13 56 22" aria-hidden="true">' + GLYPH[a.cls] + '</svg><b>' + esc(f.name) + '</b><small>' + esc(a.name) + '</small></button>'; };
    const fl = st.flight && st.flight.key === st.mission && st.flight.sig === sig() ? st.flight : null;
    el.innerHTML = '<h3>Fly a mission</h3><p class="lede">Bolt your engine to an aircraft and fly it, minute by minute: take-off roll, climb, cruise as the fuel burns off, and the way down. Drag, lift and thrust are worked out at every step.</p>' +
      '<div class="fcards">' + ms.map(card).join('') + '</div>' +
      '<p class="acnote">' + esc(ac.note || '') + (ac.engines ? ' ' + ac.engines + ' engine' + (ac.engines > 1 ? 's' : '') + ' like yours.' : '') + '</p>' +
      '<div class="field"><label for="fRoute">Route <output id="oRoute">' + fx(o.route_km, 0) + ' km</output></label><input type="range" id="fRoute" min="' + F.routeMin + '" max="' + F.routeMax + '" step="10" value="' + o.route_km + '"></div>' +
      '<div class="field"><label for="fDay">Day <output id="oDay">' + (o.dT_K ? 'ISA' + (o.dT_K > 0 ? '+' : '') + o.dT_K + ' K' : 'Standard day') + '</output></label><input type="range" id="fDay" min="-30" max="40" step="5" value="' + o.dT_K + '"></div>' +
      (ac.engines > 1 ? '<label class="toggle"><input type="checkbox" id="fOEI"' + (o.engineOut ? ' checked' : '') + '>One engine fails at lift-off</label>' : '') +
      '<div class="row-actions" style="margin-top:10px"><button class="btn primary" id="mRun">' + (ac.airLaunch ? 'Launch' : ac.cls === 'heli' ? 'Lift off' : 'Take off') + '</button>' + (fl && fl.out && fl.out.done ? '<button class="btn" id="mWatch">Watch again</button>' : '') + '</div>' +
      '<div id="mOut">' + (fl && fl.out && fl.out.done ? flightSummary(fl.out) : '') + '</div>' +
      '<h3 style="margin-top:26px">Stress test</h3><p class="lede">Throw the hard days at it. Each row runs your engine at full throttle.</p><button class="btn" id="sRun">Run the stress tests</button><div id="sOut"></div>' +
      '<h3 style="margin-top:22px">Flight envelope</h3><p class="lede">Every altitude and speed at full throttle. Green: runs within limits. Amber: a limit is broken. Grey: no thrust.</p><label class="toggle"><input type="checkbox" id="eAB"' + (st.graph.nodes.some((n) => n.type === 'afterburner') ? ' checked' : ' disabled') + '>With reheat</label> <button class="btn sm" id="eRun">Map the envelope</button><div id="eOut"></div>' +
      '<h3 style="margin-top:22px">Sweep</h3><p class="lede">See how one thing changes everything.</p><div class="field"><select id="swKey"><option value="throttle">Throttle 10% to 100%</option><option value="mach">Speed (Mach)</option><option value="alt_m">Altitude</option><option value="dT_K">Hot or cold day</option></select></div><svg class="chart" id="swChart" viewBox="0 0 340 200"></svg><div class="legend"><span><i style="background:var(--accent)"></i>Net thrust</span><span><i style="background:var(--cold)"></i>Fuel per thrust</span></div>';
    $$('.fcard', el).forEach((b) => b.addEventListener('click', () => { st.mission = b.dataset.f; renderFly(); }));
    $('#fRoute').addEventListener('input', (e) => { o.route_km = +e.target.value; $('#oRoute').textContent = fx(o.route_km, 0) + ' km'; });
    $('#fDay').addEventListener('input', (e) => { o.dT_K = +e.target.value; $('#oDay').textContent = o.dT_K ? 'ISA' + (o.dT_K > 0 ? '+' : '') + o.dT_K + ' K' : 'Standard day'; });
    const oe = $('#fOEI'); if (oe) oe.addEventListener('change', (e) => { o.engineOut = e.target.checked; });
    $('#mRun').addEventListener('click', () => startFlight());
    const w = $('#mWatch'); if (w) w.addEventListener('click', () => { st.flight.idx = 0; st.flight.playing = true; setView('fly'); });
    $('#sRun').addEventListener('click', () => { const q = $('#sOut'); q.innerHTML = '<p class="empty">Testing…</p>'; setTimeout(() => { q.innerHTML = stressHTML(); }, 20); });
    $('#eRun').addEventListener('click', () => { const q = $('#eOut'); q.innerHTML = '<p class="empty">Mapping…</p>'; setTimeout(() => { q.innerHTML = envelopeHTML($('#eAB').checked); }, 20); });
    $('#swKey').addEventListener('change', drawSweep);
    drawSweep();
  }
  function startFlight() {
    const key = st.mission, o = Object.assign({}, flightOpts(key));
    const prev = st.flight && st.flight.key === key && st.flight.out && st.flight.out.done ? st.flight.out : null;
    st.flight = { key, opts: o, sig: sig(), gen: S.flyGen(st.graph, key, o), out: null, idx: 0, playing: true, speed: st.flightSpeed || 1, ghost: prev && prev.track.length ? prev : null, last: 0 };
    setView('fly');
    if (!flightLoop.on) { flightLoop.on = true; requestAnimationFrame(flightLoop); }
  }
  function flightLoop(ts) {
    const f = st.flight;
    if (!f || st.view !== 'fly') { flightLoop.on = false; return; }
    // compute ahead of the playhead, a few milliseconds per frame
    if (!f.out || !f.out.done) {
      const t0 = performance.now();
      while (performance.now() - t0 < 9) { const r = f.gen.next(); f.out = r.value; if (r.done) { f.out = r.value; onFlightDone(); break; } }
    }
    const n = f.out ? f.out.track.length : 0;
    const dt = f.last ? Math.min(0.1, (ts - f.last) / 1000) : 0; f.last = ts;
    if (f.playing && n) { f.idx = Math.min(n - 1, f.idx + dt * 16 * f.speed); if (f.out.done && f.idx >= n - 1) f.playing = false; }
    drawFlight();
    if (st.view === 'fly' && (f.playing || !f.out || !f.out.done)) requestAnimationFrame(flightLoop); else flightLoop.on = false;
  }
  flightLoop.on = false;
  function onFlightDone() {
    const f = st.flight; st.missionRes = { key: f.key, r: f.out, sig: f.sig };
    if (st.tab === 'pFly') renderFly();
    scheduleChallenge();
  }
  function sampleAt(tr, idx) {
    const i = Math.floor(idx), j = Math.min(tr.length - 1, i + 1), f = idx - i, a = tr[i], b = tr[j];
    if (!a) return null; const o = {}; for (const k in a) o[k] = typeof a[k] === 'number' && typeof b[k] === 'number' ? a[k] + (b[k] - a[k]) * f : a[k];
    return o;
  }
  function drawFlight() {
    const f = st.flight, box = $('#fvChart'); if (!f || !box) return;
    const out = f.out, tr = out ? out.track : [], F = S.FLIGHTS[f.key], ac = S.PLANES[F.aircraft];
    const W = box.clientWidth || 800, H = box.clientHeight || 400, m = { l: 46, r: 18, t: 16, b: 30 };
    const xmax = Math.max(out && out.done ? out.dist_m : (f.opts.route_km || F.route_km) * 1000, ...tr.map((p) => p.x), f.ghost ? f.ghost.dist_m : 0, 1000);
    const hTarget = Math.max(...F.legs.map((l) => l.alt || 0), ...tr.map((p) => p.h), 1000);
    const ymax = Math.ceil(hTarget * 1.18 / 2000) * 2000;
    const X = (x) => m.l + x / xmax * (W - m.l - m.r), Y = (h) => H - m.b - h / ymax * (H - m.t - m.b);
    let g = '<defs><linearGradient id="skyG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="var(--sky-lo)"/><stop offset="1" stop-color="var(--sky-hi)"/></linearGradient></defs>';
    g += '<rect x="' + m.l + '" y="' + m.t + '" width="' + (W - m.l - m.r) + '" height="' + (H - m.t - m.b) + '" fill="url(#skyG)" rx="6"/>';
    if (F.ground_m) g += '<rect x="' + m.l + '" y="' + Y(F.ground_m) + '" width="' + (W - m.l - m.r) + '" height="' + (Y(0) - Y(F.ground_m)) + '" fill="var(--ink-3)" opacity=".22"/><text class="ax" x="' + (m.l + 8) + '" y="' + (Y(F.ground_m) + 16) + '">Mountain base, ' + fx(F.ground_m, 0) + ' m up: thinner air, less lift</text>';
    // grid: altitude every 2 or 5 km, the tropopause
    const step = ymax > 20000 ? 5000 : 2000;
    for (let h = 0; h <= ymax; h += step) g += '<line class="gr" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(h) + '" y2="' + Y(h) + '"/><text class="ax" x="' + (m.l - 6) + '" y="' + (Y(h) + 4) + '" text-anchor="end">' + h / 1000 + ' km</text>';
    if (ymax > 11000) g += '<line class="trop" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(11000) + '" y2="' + Y(11000) + '"/><text class="tropt" x="' + (W - m.r - 6) + '" y="' + (Y(11000) - 5) + '" text-anchor="end">Tropopause: the air stops getting colder</text>';
    const steps = [1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6, 2e6, 5e6]; let xs = steps.find((q) => (W - m.l - m.r) / (xmax / q) >= (W < 600 ? 64 : 80)) || 5e6;
    for (let x = 0; x <= xmax; x += xs) g += '<text class="ax" x="' + X(x) + '" y="' + (H - 10) + '" text-anchor="middle">' + fx(x / 1000, 0) + (x === 0 ? '' : ' km') + '</text>';
    g += '<rect x="' + m.l + '" y="' + (H - m.b) + '" width="' + (W - m.l - m.r) + '" height="3" fill="var(--ink-3)" opacity=".5"/>';
    // legs strip
    if (out) out.legs.forEach((L, i) => { const x0 = X(L.x0), x1 = X(L.x1 != null ? L.x1 : (tr.length ? tr[tr.length - 1].x : L.x0)); if (x1 - x0 < 2) return; g += '<rect class="legband' + (L.ok ? '' : ' bad') + '" x="' + x0 + '" y="' + (H - m.b + 4) + '" width="' + (x1 - x0) + '" height="4" rx="2" style="opacity:' + (i % 2 ? 0.55 : 0.85) + '"/>'; });
    // ghost of the last flight of this mission
    if (f.ghost) g += '<path class="ghost" d="' + f.ghost.track.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ',' + Y(p.h).toFixed(1)).join('') + '"/>';
    // flown track, coloured by what the engine is doing
    const k = Math.floor(f.idx), cur = tr.length ? sampleAt(tr, f.idx) : null;
    if (tr.length) {
      let seg = [], cls = null; const flush = () => { if (seg.length > 1) g += '<path class="trk ' + cls + '" d="' + seg.map((p, i) => (i ? 'L' : 'M') + p).join('') + '"/>'; };
      const pts = tr.slice(0, k + 1).concat(cur ? [cur] : []);
      pts.forEach((p) => { const c = p.viol && p.viol.length ? 'bad' : p.ab ? 'ab' : 'ok'; const xy = X(p.x).toFixed(1) + ',' + Y(p.h).toFixed(1); if (c !== cls) { if (seg.length) { seg.push(xy); flush(); } seg = [seg.length ? seg[seg.length - 1] : xy]; cls = c; if (seg[0] !== xy) seg.push(xy); } else seg.push(xy); });
      flush();
    }
    // events up to now
    if (out) {
      const seen = {}, boxes = [], cw = 6.2;
      out.events.filter((e) => (!cur || e.t <= cur.t + 1e-6) && !seen[e.text] && (seen[e.text] = 1)).forEach((e) => {
        const ex = X(e.x), ey = Y(e.h), wd = e.text.length * cw, right = ex + wd > W - m.r; let ly = ey - 21;
        const x0 = right ? ex - 4 - wd : ex + 4, x1 = x0 + wd;
        for (let tries = 0; tries < 6 && boxes.some((b) => x0 < b[1] && x1 > b[0] && Math.abs(ly - b[2]) < 15); tries++) ly -= 16;
        if (ly < m.t + 10) ly = ey + 18;
        boxes.push([x0, x1, ly]);
        g += '<g class="evt' + (e.bad ? ' bad' : '') + '"><circle cx="' + ex + '" cy="' + ey + '" r="4"/><line x1="' + ex + '" x2="' + ex + '" y1="' + (ey - 4) + '" y2="' + (ly + 3) + '"/><text x="' + (right ? ex - 4 : ex + 4) + '" y="' + ly + '" text-anchor="' + (right ? 'end' : 'start') + '">' + esc(e.text) + '</text></g>';
      });
    }
    // the aircraft
    if (cur) {
      const p0 = tr[Math.max(0, k - 1)], p1 = tr[Math.min(tr.length - 1, k + 1)];
      let ang = p1 && p0 ? Math.atan2(-(Y(p1.h) - Y(p0.h)), X(p1.x) - X(p0.x)) * 180 / Math.PI : 0; ang = Math.max(-12, Math.min(28, ang));
      if (ac.cls === 'heli' || cur.h < 30) ang = Math.max(0, Math.min(ang, cur.h < 30 && k > 2 ? 0 : 28));
      g += '<g class="plane" transform="translate(' + X(cur.x).toFixed(1) + ',' + (Y(cur.h) - 2).toFixed(1) + ') rotate(' + (-ang).toFixed(1) + ') scale(' + (W < 500 ? 0.9 : 1.25) + ')">' + (cur.ab ? '<path class="burner" d="M-22,-1.6 L-36,0 L-22,1.6 Z"/>' : '') + GLYPH[ac.cls] + '</g>';
    }
    box.innerHTML = g;
    renderHud(cur, out, ac);
    const sc = $('#fvScrub'); if (sc) { sc.max = Math.max(0, tr.length - 1); sc.value = f.idx; }
    const pb = $('#fvPlay'); if (pb) pb.textContent = f.playing ? 'Pause' : (out && out.done && f.idx >= tr.length - 1 ? 'Replay' : 'Play');
    $('#fvTitle').innerHTML = '<b>' + esc(F.name) + '</b> <span>' + esc(ac.name) + ' · ' + fx(f.opts.route_km, 0) + ' km' + (f.opts.dT_K ? ' · ISA' + (f.opts.dT_K > 0 ? '+' : '') + f.opts.dT_K + ' K' : '') + (f.opts.engineOut ? ' · engine out' : '') + '</span>';
    const v = $('#fvVerdict');
    if (out && out.done && f.idx >= tr.length - 1) { v.className = 'show ' + (out.ok ? 'good' : 'bad'); v.innerHTML = '<b>' + (out.ok ? 'Mission complete' : 'Mission failed') + '</b><span>' + (out.ok ? fx(out.fuel_kg, 0) + ' kg of fuel' + (out.bat_J > 0 ? ', ' + fx(out.bat_J / 3.6e6, 0) + ' kWh of battery' : '') + ' in ' + fmtMin(out.time_s) : esc(out.failures[0].text) + '<em>' + esc(out.failures[0].fix) + '</em>') + '</span>'; }
    else v.className = '';
  }
  function fmtMin(s) { const h = Math.floor(s / 3600), mm = Math.round((s - h * 3600) / 60); return h ? h + ' h ' + mm + ' min' : mm + ' min'; }
  function renderHud(p, out, ac) {
    const el = $('#fvHud'); if (!el) return;
    if (!p) { el.innerHTML = '<div class="hcell"><small>Status</small><b>Starting the engines…</b></div>'; return; }
    const F = S.FLIGHTS[st.flight.key], leg = F.legs[p.leg] || {}, shaft = !!F.shaft;
    const need = p.need, avail = Math.max(p.avail, need, 1), pct = (v) => Math.max(0, Math.min(100, v / avail * 100)).toFixed(1);
    const fuelCap = ac.fuelCap_kg, fuelLeft = fuelCap ? Math.max(0, 1 - p.fuel / fuelCap) : null, batLeft = out && out.batCap ? Math.max(0, 1 - p.bat / out.batCap) : null;
    const lim = st.cur && st.cur.limits ? st.cur.limits.find((L) => /turbine entry|hottest|T4/i.test(L.label)) : null, T4max = lim ? lim.max : 1900;
    const drag = p.D > 0 && p.LD ? (() => { const a = S.aero(ac, p.m, p.h, Math.max(0.05, p.M), st.flight.opts.dT_K || 0, 1); return a.CD ? { par: (a.CD0 - (a.wave || 0)) / a.CD, ind: a.CDi / a.CD, wave: (a.wave || 0) / a.CD } : null; })() : null;
    el.innerHTML =
      '<div class="hcell wide"><small>Now</small><b>' + esc(leg.name || '') + '</b></div>' +
      '<div class="hcell"><small>Altitude</small><b>' + fx(p.h / 1000, 1) + '<em> km</em></b></div>' +
      '<div class="hcell"><small>Speed</small><b>' + (ac.cls === 'heli' ? fx(p.M * 340 * 1.944, 0) + '<em> kt</em>' : 'M ' + fx(p.M, 2)) + '</b></div>' +
      '<div class="hcell"><small>Time</small><b>' + fmtMin(p.t) + '</b></div>' +
      '<div class="hcell"><small>Distance</small><b>' + fx(p.x / 1000, 0) + '<em> km</em></b></div>' +
      '<div class="hcell wide"><small>' + (shaft ? 'Power needed vs available' : 'Thrust needed vs available') + '</small><div class="tbar"><i class="av" style="width:100%"></i><i class="nd' + (need > p.avail * 1.001 ? ' over' : '') + '" style="width:' + pct(need) + '%"></i></div><span class="tl">' + (shaft ? fx(need / 1e3, 0) + ' of ' + fx(p.avail / 1e3, 0) + ' kW' : fx(need / 1e3, 1) + ' of ' + fx(p.avail / 1e3, 1) + ' kN') + ' · throttle ' + fx(p.thr * 100, 0) + '%' + (p.ab ? ' + reheat' : '') + '</span></div>' +
      (drag ? '<div class="hcell wide"><small>Where the drag comes from · lift/drag ' + fx(p.LD, 1) + '</small><div class="dbar"><i style="width:' + (drag.par * 100).toFixed(1) + '%;background:var(--ink-2)"></i><i style="width:' + (drag.ind * 100).toFixed(1) + '%;background:var(--cold)"></i><i style="width:' + (drag.wave * 100).toFixed(1) + '%;background:var(--hot)"></i></div><span class="tl"><span class="k" style="--c:var(--ink-2)"></span>Skin and shape ' + fx(drag.par * 100, 0) + '% <span class="k" style="--c:var(--cold)"></span>Lift ' + fx(drag.ind * 100, 0) + '% <span class="k" style="--c:var(--hot)"></span>Shock waves ' + fx(drag.wave * 100, 0) + '%</span></div>' : '') +
      (fuelLeft != null ? '<div class="hcell"><small>Fuel left</small><div class="gauge"><i style="width:' + (fuelLeft * 100).toFixed(1) + '%;background:' + (fuelLeft < 0.1 ? 'var(--bad)' : 'var(--ok)') + '"></i></div><span class="tl">' + fx(Math.max(0, fuelCap - p.fuel), 0) + ' kg</span></div>' : '') +
      (batLeft != null ? '<div class="hcell"><small>Battery left</small><div class="gauge"><i style="width:' + (batLeft * 100).toFixed(1) + '%;background:' + (batLeft < 0.1 ? 'var(--bad)' : 'var(--elec)') + '"></i></div><span class="tl">' + fx(batLeft * 100, 0) + '%</span></div>' : '') +
      (p.T4 ? '<div class="hcell"><small>Hottest gas</small><div class="gauge"><i style="width:' + Math.min(100, p.T4 / T4max * 100).toFixed(1) + '%;background:' + (p.T4 > T4max ? 'var(--bad)' : 'var(--hot)') + '"></i></div><span class="tl">' + fx(p.T4, 0) + ' K</span></div>' : '') +
      (p.viol && p.viol.length ? '<div class="hcell wide bad"><small>Limit broken</small><b>' + esc(p.viol[0]) + '</b></div>' : '');
  }
  function flightSummary(r) {
    const ac = r.aircraft, F = r.flight;
    const stat = (k, v, sub) => '<div><small>' + k + '</small><b>' + v + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</div>';
    const fails = r.failures.map((f) => '<div class="note bad"><b>' + esc(f.text) + '</b><br>' + esc(f.fix) + '</div>').join('');
    const legs = r.legs.map((L) => '<div class="segrow"><span class="ok' + (L.ok ? '' : ' no') + '"></span><span>' + esc(L.name) + '<small>' + fmtMin(Math.max(0, (L.t1 || r.time_s) - L.t0)) + ' · ' + fx(((L.x1 || r.dist_m) - L.x0) / 1000, 0) + ' km' + (L.fuel > 1 ? ' · ' + fx(L.fuel, 0) + ' kg fuel' : '') + '</small></span><b></b></div>').join('');
    return '<div class="verdict ' + (r.ok ? 'good' : 'bad') + '"><b>' + (r.ok ? 'Mission complete' : 'Mission failed') + '</b></div>' + fails +
      '<div class="fstats">' +
      (r.takeoff_m ? stat('Take-off roll', fx(r.takeoff_m, 0) + ' m', ac.runway_m ? 'runway ' + ac.runway_m + ' m' : '') : '') +
      stat('Flight time', fmtMin(r.time_s), fx(r.dist_m / 1000, 0) + ' km') +
      (ac.fuelCap_kg ? stat('Fuel burned', fx(r.fuel_kg, 0) + ' kg', 'of ' + fx(ac.fuelCap_kg, 0) + ' kg in the tanks') : '') +
      (r.bat_J > 0 ? stat('Battery used', fx(r.bat_J / 3.6e6, 0) + ' kWh', r.batCap ? 'of ' + fx(r.batCap / 3.6e6, 0) + ' kWh' : '') : '') +
      (r.perSeat != null && r.fuel_kg > 0 ? stat('Fuel per seat', fx(r.perSeat, 1) + ' L', 'per 100 km, full plane') : '') +
      (r.CO2_kg > 1 ? stat('CO₂', fx(r.CO2_kg / 1000, 1) + ' t', 'from the fuel burned') : '') +
      (r.cruiseLD ? stat('Cruise lift/drag', fx(r.cruiseLD, 1), 'throttle ' + fx(r.cruiseThr * 100, 0) + '%') : '') +
      (r.oeiGradient != null ? stat('Climb on one engine out', fx(r.oeiGradient * 100, 1) + '%', 'legal minimum ' + (r.nEng === 2 ? '2.4' : '2.7') + '%') : '') +
      '</div><div class="seglist">' + legs + '</div>' +
      '<details class="deeper"><summary>How the flight is worked out</summary><p>The aircraft is flown in small steps. At each one its lift must hold up its weight, and drag comes from a drag polar: skin friction and shape drag that rise through the sound barrier as shock waves form, plus drag from making lift, which grows with the square of how hard the wing works. In the climb, spare thrust (thrust minus drag) is turned into height and speed. In the cruise the throttle comes back until thrust equals drag, and as fuel burns off the aircraft gets lighter and needs less. Take-off integrates the ground roll to lift-off speed, 1.2 times the stall speed.</p><p>Aircraft numbers are public class figures, not any one aircraft. Fuel shown is for all ' + r.nEng + ' engine' + (r.nEng > 1 ? 's' : '') + '.</p></details>';
  }
  function missionHTML(r) {
    const engines = r.aircraft.engines;
    const segs = r.segments.map((s) => '<div class="segrow"><span class="ok' + (s.met && !s.violations.length ? '' : ' no') + '"></span><span>' + esc(s.name) + '<small>' + fx(s.op.alt_m, 0) + ' m · M ' + fx(s.op.mach, 2) + ' · ' + fx(s.duration_s / 60, 0) + ' min' + (s.ab ? ' · reheat' : '') + (s.need_N ? ' · needs ' + fx(s.need_N / 1e3, 1) + ' kN each' : '') + '</small>' + (!s.met ? '<small style="color:var(--bad)">Not enough ' + (s.need_N ? 'thrust: ' + fx(s.Fn_N / 1e3, 1) + ' kN max' : 'power') + '</small>' : '') + (s.violations.length ? '<small style="color:var(--bad)">' + esc(s.violations.join(', ')) + '</small>' : '') + '</span><b>' + (s.throttle != null ? fx(s.throttle * 100, 0) + '%' : '') + '<br><span style="color:var(--ink-3)">' + fx(s.Wf_kgps * s.duration_s, 0) + ' kg</span></b></div>').join('');
    const bat = r.batteryUsed_J > 0 ? ' · battery ' + fx(r.batteryUsed_J / 3.6e6, 0) + ' of ' + fx(r.batteryEnergy_J / 3.6e6, 0) + ' kWh' : '';
    const why = !r.ok ? (r.batteryShort ? 'The batteries run flat before landing.' : r.segments.filter((s) => !s.met).length ? 'The engine is too small for some legs. Make it breathe more air, run hotter, or add reheat.' : 'It flies, but breaks limits on some legs.') : 'Every leg flown within every limit.';
    return '<div class="verdict ' + (r.ok ? 'good' : 'bad') + '"><b>' + (r.ok ? 'Mission complete' : 'Mission failed') + '</b><br>' + why + '<br><span class="mono" style="font-size:var(--fs-min)">' + fx(r.fuel_kg, 0) + ' kg fuel · ' + fx(r.distance_m / 1e3, 0) + ' km · ' + fx(r.time_s / 60, 0) + ' min' + (r.CO2_kg > 1 ? ' · ' + fx(r.CO2_kg / 1000, 1) + ' t CO₂' : '') + bat + '</span></div><div class="seglist">' + segs + '</div><p style="font-size:var(--fs-min);color:var(--ink-3)">Fuel is for all ' + engines + ' engine' + (engines > 1 ? 's' : '') + '. The aircraft model is simple: fixed weight and lift-to-drag per phase.</p>';
  }
  function sig() { return S.pack(st.graph); }
  function stressHTML() {
    const eng = S.makeEngine(st.graph);
    const hasAB = st.graph.nodes.some((n) => n.type === 'afterburner');
    const d = st.graph.design || {};
    const cases = [
      ['Design point', { alt_m: d.alt_m || 0, mach: d.mach || 0, dT_K: 0 }],
      ['Hot day take-off (ISA+35)', { alt_m: 0, mach: Math.max(0.2, d.mach > 1.5 ? d.mach : 0.2), dT_K: 35 }],
      ['Cold day (ISA−40)', { alt_m: d.alt_m || 0, mach: d.mach || 0, dT_K: -40 }],
      ['High and hot (2,400 m, ISA+30)', { alt_m: 2400, mach: 0.2, dT_K: 30 }],
      ['Cruise (11 km, Mach 0.8)', { alt_m: 11000, mach: 0.8 }],
      ['Fast and high (15 km, Mach 2)', { alt_m: 15000, mach: 2.0 }]
    ];
    if (d.mach > 2.5) cases.push(['Above design speed (+1 Mach)', { alt_m: d.alt_m, mach: d.mach + 1 }]);
    const rows = cases.map((c) => { const r = eng.run(Object.assign({ throttle: 1, ab: hasAB }, c[1])); const b = broken(r); return '<div class="segrow"><span class="ok' + (r.ok && !b.length && r.Fn_N > 0 ? '' : ' no') + '"></span><span>' + esc(c[0]) + '<small>' + (r.ok ? fx(r.Fn_N / 1e3, 1) + ' kN' + (r.TSFC ? ' · ' + fx(r.TSFC, 1) + ' g/kN·s' : '') + ' · ' + fx(r.T4 || maxT(r), 0) + ' K' : 'no solution') + '</small>' + (b.length ? '<small style="color:var(--bad)">' + esc(b.map((L) => L.label).join(', ')) + '</small>' : '') + '</span><b></b></div>'; });
    // worn engine
    const worn = JSON.parse(JSON.stringify(st.graph)); worn.nodes.forEach((n) => { if (/fan|compressor|centrifugal|turbine/.test(n.type)) n.params.eta = Math.max(0.7, S.paramsOf(n).eta - 0.02); });
    const w = S.solve(worn, Object.assign({}, st.op, { throttle: 1 })), base = S.solve(st.graph, Object.assign({}, st.op, { throttle: 1 }));
    rows.push('<div class="segrow"><span class="ok' + (broken(w).length ? ' no' : '') + '"></span><span>Worn engine (2 points less efficient everywhere)<small>' + fx(w.Fn_N / 1e3, 1) + ' kN (' + fx((w.Fn_N / base.Fn_N - 1) * 100, 1) + '%), hottest gas ' + fx(w.T4, 0) + ' K' + (w.TSFC && base.TSFC ? ', fuel per thrust ' + (w.TSFC > base.TSFC ? '+' : '') + fx((w.TSFC / base.TSFC - 1) * 100, 1) + '%' : '') + '</small></span><b></b></div>');
    return '<div class="seglist">' + rows.join('') + '</div>';
  }
  function envelopeHTML(ab) {
    const fast = st.graph.nodes.some((n) => n.type === 'inletScram') ? [3, 4, 5, 6, 7, 8] : (st.graph.class === 'experimental' && !st.graph.nodes.some((n) => n.type === 'fan')) ? [0, 1, 2, 3, 4, 5] : [0, 0.4, 0.8, 1.2, 1.6, 2.0, 2.5];
    const alts = [0, 4000, 8000, 12000, 16000, 20000, 25000, 30000].reverse();
    const E = S.envelope(st.graph, { alts, machs: fast, ab });
    const maxF = Math.max.apply(null, E.flat().map((c) => c.Fn_N)) || 1;
    let h = '<div class="env" style="grid-template-columns:52px repeat(' + fast.length + ',1fr)">';
    E.forEach((row, i) => { h += '<div class="h">' + (alts[i] / 1000) + ' km</div>' + row.map((c) => { const f = Math.max(0, c.Fn_N) / maxF; const col = c.Fn_N <= 0 ? 'var(--line)' : c.ok ? 'color-mix(in srgb,var(--ok) ' + (25 + 60 * f).toFixed(0) + '%,transparent)' : 'color-mix(in srgb,var(--warn) ' + (30 + 50 * f).toFixed(0) + '%,transparent)'; return '<div style="background:' + col + '" title="' + esc(fx(c.Fn_N / 1e3, 1) + ' kN' + (c.viol.length ? ' · ' + c.viol.join(', ') : '')) + '">' + (c.Fn_N > 0 ? fx(c.Fn_N / 1e3, c.Fn_N < 1e4 ? 1 : 0) : '') + '</div>'; }).join(''); });
    h += '<div class="h"></div>' + fast.map((m) => '<div class="h">M' + m + '</div>').join('') + '</div><p style="font-size:var(--fs-min);color:var(--ink-3)">Numbers are net thrust in kN. Hover a cell for the limits it breaks.</p>';
    return h;
  }
  function drawSweep() {
    const svg = $('#swChart'); if (!svg) return; const key = $('#swKey').value;
    const vals = key === 'throttle' ? [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] : key === 'mach' ? (st.graph.nodes.some((n) => n.type === 'inletScram') ? [3, 4, 5, 6, 7, 8] : [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.5, 1.8, 2.2, 2.6, 3.0]) : key === 'alt_m' ? [0, 2000, 4000, 6000, 8000, 10000, 12000, 15000, 18000, 22000] : [-40, -25, -10, 0, 10, 20, 30, 40];
    const base = Object.assign({}, st.op);
    const res = S.sweep(st.graph, base, key, vals);
    const F = res.map((x) => x.r.ok ? Math.max(0, x.r.Fn_N) / 1e3 : 0), C = res.map((x) => x.r.ok && x.r.TSFC ? x.r.TSFC : null);
    lineChart(svg, vals, [{ y: F, c: 'var(--accent)', label: 'kN' }, { y: C, c: 'var(--cold)', label: 'g/kN·s', right: true }], key === 'throttle' ? (v) => (v * 100).toFixed(0) + '%' : key === 'alt_m' ? (v) => (v / 1000).toFixed(0) + ' km' : key === 'mach' ? (v) => 'M' + v : (v) => (v > 0 ? '+' : '') + v + ' K', st.op[key]);
  }
  function lineChart(svg, xs, series, xf, mark) {
    const W = 340, H = 200, m = { l: 40, r: 40, t: 10, b: 26 };
    const x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    const X = (v) => m.l + (v - x0) / ((x1 - x0) || 1) * (W - m.l - m.r);
    let g = '';
    series.forEach((s) => {
      const ys = s.y.filter((v) => v != null && isFinite(v)); if (!ys.length) return;
      let y0 = 0, y1 = Math.max.apply(null, ys) * 1.1 || 1; if (s.right) { y0 = Math.min.apply(null, ys) * 0.9; }
      const Y = (v) => H - m.b - (v - y0) / ((y1 - y0) || 1) * (H - m.t - m.b);
      const d = s.y.map((v, i) => v == null || !isFinite(v) ? '' : ((i && s.y[i - 1] != null ? 'L' : 'M') + X(xs[i]).toFixed(1) + ',' + Y(v).toFixed(1))).join('');
      g += '<path d="' + d + '" fill="none" stroke="' + s.c + '" stroke-width="2.2" stroke-linejoin="round"/>';
      s.y.forEach((v, i) => { if (v != null && isFinite(v)) g += '<circle cx="' + X(xs[i]) + '" cy="' + Y(v) + '" r="2.5" fill="' + s.c + '"/>'; });
      [y0, (y0 + y1) / 2, y1].forEach((v) => { g += '<text x="' + (s.right ? W - m.r + 4 : m.l - 4) + '" y="' + (Y(v) + 4) + '" text-anchor="' + (s.right ? 'start' : 'end') + '" style="fill:' + s.c + '">' + (v >= 100 ? v.toFixed(0) : v.toFixed(1)) + '</text>'; });
    });
    xs.forEach((v, i) => { if (xs.length > 8 && i % 2) return; g += '<text x="' + X(v) + '" y="' + (H - 8) + '" text-anchor="middle">' + xf(v) + '</text>'; });
    if (mark != null && mark >= x0 && mark <= x1) g += '<line x1="' + X(mark) + '" x2="' + X(mark) + '" y1="' + m.t + '" y2="' + (H - m.b) + '" stroke="var(--ink-3)" stroke-dasharray="3 3"/><text x="' + X(mark) + '" y="' + (m.t + 8) + '" text-anchor="middle">now</text>';
    g += '<line class="ax" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + (H - m.b) + '" y2="' + (H - m.b) + '"/>';
    svg.innerHTML = g;
  }

  // ---- compare
  function savedDesigns() { return LS.get('jet-ws-designs', []); }
  function renderCompare() {
    const el = $('#pCmp');
    const saved = savedDesigns();
    const pins = st.pins.filter((p) => saved.some((s) => s.id === p));
    const cur = { name: st.graph.name + ' (now)', graph: st.graph };
    const list = [cur].concat(pins.map((id) => { const s = saved.find((q) => q.id === id); try { return { name: s.name, graph: S.unpack(s.code) }; } catch (e) { return null; } }).filter(Boolean));
    const op = st.op;
    const rows = list.map((d) => { const e = S.makeEngine(d.graph); const r = e.run(op); return { d, r, design: e.design }; });
    const metric = (label, f, unit, better) => { const vals = rows.map((x) => f(x)); const okv = vals.filter((v) => v != null && isFinite(v)); const best = okv.length ? (better === 'low' ? Math.min.apply(null, okv) : Math.max.apply(null, okv)) : null; return '<tr><td>' + label + '</td>' + vals.map((v) => '<td style="' + (v === best && rows.length > 1 && better ? 'color:var(--ok)' : '') + '">' + (v == null || !isFinite(v) ? '–' : (Math.abs(v) >= 100 ? fx(v, 0) : fx(v, 2))) + '</td>').join('') + '<td style="color:var(--ink-3)">' + unit + '</td></tr>'; };
    el.innerHTML = '<h3>Compare designs</h3><p class="lede">Save designs, tick up to three, and see them side by side at the current flight condition.</p>' +
      (rows.length > 1 ? '<table class="st"><thead><tr><th></th>' + rows.map((x) => '<th>' + esc(x.d.name.slice(0, 16)) + '</th>').join('') + '<th></th></tr></thead><tbody>' +
        metric('Net thrust', (x) => x.r.ok ? x.r.Fn_N / 1e3 : null, 'kN', 'high') + metric('Fuel per thrust', (x) => x.r.ok ? x.r.TSFC : null, 'g/kN·s', 'low') + metric('Shaft power', (x) => x.r.ok && x.r.shaftPower_W ? x.r.shaftPower_W / 1e6 : null, 'MW', 'high') + metric('Mass', (x) => x.r.ok ? x.r.mass_kg : null, 'kg', 'low') + metric('Thrust / weight', (x) => x.r.ok ? x.r.TW : null, '', 'high') + metric('Hottest gas', (x) => x.r.ok ? x.r.T4 : null, 'K', null) + metric('Pressure ratio', (x) => x.r.ok ? x.r.OPR : null, '', null) + metric('Thermal eff.', (x) => x.r.ok && x.r.etaThermal ? x.r.etaThermal * 100 : null, '%', 'high') + metric('Limits broken', (x) => x.r.ok ? broken(x.r).length : null, '', 'low') +
        '</tbody></table><svg class="chart" id="cmpTs" viewBox="0 0 340 230"></svg><div class="legend" id="cmpLeg"></div>' : '<div class="note">Save this design, change something, then tick the saved one below to compare.</div>') +
      '<div class="row-actions"><button class="btn primary" id="cSave">Save current design</button></div>' +
      '<h2>Saved in this browser (' + saved.length + ')</h2>' + (saved.length ? saved.map((s) => '<div class="design-row"><input type="checkbox" data-pin="' + s.id + '"' + (pins.indexOf(s.id) >= 0 ? ' checked' : '') + ' aria-label="Compare ' + esc(s.name) + '"><span><b>' + esc(s.name) + '</b><small>' + esc(s.summary || '') + ' · ' + new Date(s.when).toLocaleDateString() + '</small></span><span><button class="btn sm" data-load="' + s.id + '">Open</button> <button class="btn sm ghost" data-delsave="' + s.id + '" aria-label="Delete ' + esc(s.name) + '">✕</button></span></div>').join('') : '<p class="empty">Nothing saved yet.</p>');
    if (rows.length > 1) drawTs($('#cmpTs'), $('#cmpLeg'), S.tsPaths(st.graph, rows[0].r).slice(0, 1), rows.slice(1).map((x) => ({ name: x.d.name, paths: S.tsPaths(x.d.graph, x.r).slice(0, 1) })));
    $('#cSave').addEventListener('click', () => { saveDesign(); renderCompare(); });
    $$('[data-pin]', el).forEach((c) => c.addEventListener('change', () => { const id = c.dataset.pin; st.pins = st.pins.filter((p) => p !== id); if (c.checked) { st.pins.push(id); if (st.pins.length > 3) st.pins.shift(); } LS.set('jet-ws-pins', st.pins); renderCompare(); }));
    $$('[data-load]', el).forEach((b) => b.addEventListener('click', () => { const s = savedDesigns().find((q) => q.id === b.dataset.load); if (s) loadGraph(S.unpack(s.code), { keepOp: false }); }));
    $$('[data-delsave]', el).forEach((b) => b.addEventListener('click', () => { LS.set('jet-ws-designs', savedDesigns().filter((q) => q.id !== b.dataset.delsave)); renderCompare(); }));
  }
  function saveDesign(name) {
    const r = st.design;
    const s = { id: 'd' + Date.now().toString(36), name: name || st.graph.name || 'My engine', when: Date.now(), code: S.pack(st.graph), summary: r && r.ok ? (r.shaftPower_W > 5e3 && r.Fn_N < 5e3 ? fx(r.shaftPower_W / 1e6, 2) + ' MW' : fx(r.Fn_N / 1e3, 1) + ' kN') + ' · ' + st.graph.nodes.length + ' parts' : '' };
    const all = savedDesigns(); all.unshift(s); LS.set('jet-ws-designs', all.slice(0, 60));
    toast('Saved “' + s.name + '” in this browser.');
    return s;
  }

  /* ---------------- 3D labels ---------------- */
  let labelEls = {};
  function updateLabels() {
    const host = $('#labels'); if (!SC.available || st.view !== '3d') { host.innerHTML = ''; labelEls = {}; return; }
    const anchors = SC.labelAnchors();
    const seen = {};
    const r = st.cur && st.cur.ok ? st.cur : null;
    const placed = [];
    anchors.sort((a, b) => a.x - b.x).forEach((a) => {
      const n = nodeById(a.id); if (!n) return; seen[a.id] = 1;
      let el = labelEls[a.id];
      if (!el) { el = document.createElement('div'); el.className = 'ws-lbl'; el.addEventListener('click', () => select(a.id)); host.appendChild(el); labelEls[a.id] = el; }
      const rn = r && r.nodes[a.id], o = rn && rn.outs && (rn.outs.out || rn.outs.core);
      const html = '<b>' + esc(abbr(n)) + '</b>' + (o ? ' <span class="t">' + fx(o.Tt, 0) + ' K</span>' : rn && rn.thrust_N ? ' <span class="t">' + fx(rn.thrust_N / 1e3, 0) + ' kN</span>' : rn && rn.shaftPower_W ? ' <span class="t">' + fx(rn.shaftPower_W / 1e6, 1) + ' MW</span>' : '');
      if (el.__h !== html) { el.innerHTML = html; el.__h = html; }
      const bad = r && r.limits.some((L) => L.node === a.id && L.violated);
      el.classList.toggle('sel', st.sel === a.id); el.classList.toggle('bad', !!bad); el.classList.toggle('dim', !!st.sel && st.sel !== a.id);
      // simple de-overlap: lift labels that collide with ones already placed
      let y = a.y - 14; const w = 74;
      for (let k = 0; k < 6; k++) { const hit = placed.some((p) => Math.abs(p.x - a.x) < w && Math.abs(p.y - y) < 24); if (!hit) break; y -= 24; }
      placed.push({ x: a.x, y });
      el.style.left = a.x + 'px'; el.style.top = y + 'px'; el.style.display = a.z > 1 ? 'none' : '';
    });
    Object.keys(labelEls).forEach((id) => { if (!seen[id]) { labelEls[id].remove(); delete labelEls[id]; } });
  }

  /* ---------------- wiring view ---------------- */
  const NW = 150, NH0 = 44, PH = 20;
  let wireDrag = null, wirePan = { x: 30, y: 60, k: 1 };
  function autoPositions() {
    // layered layout from the graph itself: columns follow the gas flow, the bypass rides above the core,
    // shafts, electrics and propellers sit on a lane below, next to the part they serve
    const g = st.graph, placed = {}, ids = g.nodes.map((n) => n.id), byId = {}; g.nodes.forEach((n) => { byId[n.id] = n; });
    const isGas = (n) => S.LIB[n.type] && S.LIB[n.type].ports.some((q) => q.type === 'gas');
    const gasLinks = g.links.filter((l) => byId[l.from[0]] && byId[l.to[0]] && gasPorts(byId[l.from[0]].type, 'out').some((q) => q.id === l.from[1]));
    const col = {}; ids.forEach((id) => { col[id] = 0; });
    // longest path, ignoring edges that close loops (recuperators): relax a bounded number of times
    for (let it = 0; it < ids.length; it++) { let ch = false; gasLinks.forEach((l) => { const a = l.from[0], b = l.to[0]; if (col[b] < col[a] + 1 && col[a] + 1 <= ids.length) { col[b] = col[a] + 1; ch = true; } }); if (!ch) break; }
    const cmax = Math.max.apply(null, ids.map((id) => col[id]).concat([0]));
    if (Object.values(col).some((c) => c >= ids.length)) ids.forEach((id, k) => { col[id] = k; });
    // lanes: 0 core, -1 bypass branch (non-main splitter outputs until a merge), +1 for non-gas parts
    const lane = {}; ids.forEach((id) => { lane[id] = isGas(byId[id]) ? 0 : 1; });
    g.nodes.filter((n) => n.type === 'splitter').forEach((sp) => {
      const br = gasLinks.filter((l) => l.from[0] === sp.id && l.from[1] !== mainOut(sp.type));
      br.forEach((l) => { let cur = l.to[0], guard = 0; while (cur && guard++ < 30) { const n = byId[cur]; const ins = gasLinks.filter((q) => q.to[0] === cur).length; if (n.type === 'mixer' || ins > 1 || n.type === 'hx') break; lane[cur] = -1; const nx = gasLinks.find((q) => q.from[0] === cur); cur = nx && nx.to[0]; } });
    });
    // non-gas parts: column of the first gas part on the same shaft, or of what they are wired to
    g.nodes.filter((n) => !isGas(n)).forEach((n) => {
      const p = S.paramsOf(n), sh = p.shaft || p.from;
      let mate = sh ? g.nodes.find((q) => isGas(q) && S.paramsOf(q).shaft === sh) : null;
      if (!mate) { const l = g.links.find((q) => q.from[0] === n.id || q.to[0] === n.id); const o = l && byId[l.from[0] === n.id ? l.to[0] : l.from[0]]; if (o && isGas(o)) mate = o; }
      const front = n.type === 'prop' || n.type === 'output' || (S.LIB[n.type] && S.LIB[n.type].absorber);
      col[n.id] = mate ? col[mate.id] : front ? 0 : cmax;
    });
    // electric parts with no shaft (battery): next to what they feed
    g.nodes.filter((n) => !isGas(n) && n.type === 'battery').forEach((n) => { const l = g.links.find((q) => q.from[0] === n.id || q.to[0] === n.id); const o = l && byId[l.from[0] === n.id ? l.to[0] : l.from[0]]; if (o && o.id !== n.id) col[n.id] = col[o.id]; lane[n.id] = 2; });
    const used = {}, GX = NW + 30, LY = 140;
    ids.slice().sort((a, b) => col[a] - col[b] || lane[a] - lane[b]).forEach((id) => {
      const key = col[id] + ':' + lane[id]; const k = used[key] = (used[key] || 0) + 1;
      let y = lane[id] * LY + (k - 1) * (lane[id] < 0 ? -LY * 0.8 : LY * 0.8);
      placed[id] = { x: col[id] * GX, y: y };
    });
    // spread stacked non-gas parts sideways rather than overlapping
    const seen = {}; ids.forEach((id) => { const p = placed[id], key = p.x + ':' + p.y; if (seen[key]) { p.x += seen[key] * (NW * 0.55); } seen[key] = (seen[key] || 0) + 1; });
    return placed;
  }
  function wirePos() { const auto = autoPositions(); const out = {}; st.graph.nodes.forEach((n) => { out[n.id] = n.x != null && n.y != null && n.wx ? { x: n.x, y: n.y } : auto[n.id]; }); return out; }
  function portXY(n, pos, p) {
    const d = S.LIB[n.type]; const ins = d.ports.filter((q) => q.dir === 'in'), outs = d.ports.filter((q) => q.dir === 'out');
    const list = p.dir === 'in' ? ins : outs; const i = list.indexOf(p);
    return { x: pos.x + (p.dir === 'in' ? 0 : NW), y: pos.y + NH0 + 6 + i * PH };
  }
  function nodeH(n) { const d = S.LIB[n.type]; return NH0 + 12 + Math.max(d.ports.filter((q) => q.dir === 'in').length, d.ports.filter((q) => q.dir === 'out').length, 1) * PH; }
  function drawWiring() {
    const svg = $('#wiring'); const pos = wirePos(); st.__wpos = pos;
    const r = st.cur && st.cur.ok ? st.cur : null;
    const tf = 'translate(' + wirePan.x + ',' + wirePan.y + ') scale(' + wirePan.k + ')';
    let h = '<rect width="100%" height="100%" fill="transparent" data-bg="1"/><g transform="' + tf + '">';
    st.graph.links.forEach((l, i) => {
      const a = nodeById(l.from[0]), b = nodeById(l.to[0]); if (!a || !b) return;
      const pa = S.LIB[a.type].ports.find((q) => q.id === l.from[1]), pb = S.LIB[b.type].ports.find((q) => q.id === l.to[1]); if (!pa || !pb) return;
      const A = portXY(a, pos[a.id], pa), B = portXY(b, pos[b.id], pb);
      const dx = Math.max(40, Math.abs(B.x - A.x) * 0.45);
      const st8 = r && r.links[lkey(l)];
      const col = pa.type === 'elec' ? 'var(--elec)' : pa.type === 'shaft' ? 'var(--shaft)' : st8 ? cssHeat(st8.Tt) : 'var(--cold)';
      const d = 'M' + A.x + ',' + A.y + ' C' + (A.x + dx) + ',' + A.y + ' ' + (B.x - dx) + ',' + B.y + ' ' + B.x + ',' + B.y;
      h += '<path class="link' + (st.selLink === i ? ' sel' : '') + '" d="' + d + '" stroke="' + col + '"/><path class="link-hit" data-link="' + i + '" d="' + d + '"/>';
      if (st8) { const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2; h += '<text x="' + mx + '" y="' + (my - 6) + '" text-anchor="middle" style="fill:var(--ink-3);font:10px var(--f-mono)">' + fx(st8.W, st8.W < 10 ? 2 : 0) + ' kg/s · ' + fx(st8.Tt, 0) + ' K</text>'; }
    });
    // shaft membership: dashed lines under nodes of the same shaft
    const shafts = shaftsInUse();
    shafts.forEach((s, k) => {
      const mem = st.graph.nodes.filter((n) => S.paramsOf(n).shaft === s || (n.type === 'gearbox' && (S.paramsOf(n).from === s || S.paramsOf(n).to === s)));
      if (mem.length < 2) return;
      const pts = mem.map((n) => ({ x: pos[n.id].x + NW / 2, y: pos[n.id].y + nodeH(n) + 8 + k * 6 })).sort((a, b) => a.x - b.x);
      h += '<path d="M' + pts.map((p) => p.x + ',' + p.y).join(' L') + '" fill="none" stroke="var(--shaft)" stroke-width="2" stroke-dasharray="6 5" opacity=".75"/>' + pts.map((p) => '<circle cx="' + p.x + '" cy="' + p.y + '" r="3.5" fill="var(--shaft)"/>').join('') + '<text x="' + (pts[0].x - 10) + '" y="' + (pts[0].y + 4) + '" text-anchor="end" style="fill:var(--shaft);font:600 11px var(--f-mono)">' + esc(s) + '</text>';
    });
    st.graph.nodes.forEach((n) => {
      const p = pos[n.id], d = S.LIB[n.type], H = nodeH(n), rn = r && r.nodes[n.id];
      const bad = r && r.limits.some((L) => L.node === n.id && L.violated);
      h += '<g class="node' + (st.sel === n.id ? ' sel' : '') + '" data-node="' + n.id + '" transform="translate(' + p.x + ',' + p.y + ')"><rect class="body" width="' + NW + '" height="' + H + '" rx="10"' + (bad ? ' style="stroke:var(--bad)"' : '') + '/><text x="12" y="20">' + esc(d.name.length > 20 ? d.name.slice(0, 19) + '…' : d.name) + '</text><text class="sub" x="12" y="36">' + esc(partSummary(n).slice(0, 24)) + '</text>';
      d.ports.forEach((q) => { const xy = portXY(n, { x: 0, y: 0 }, q); const col = q.type === 'gas' ? 'var(--cold)' : q.type === 'elec' ? 'var(--elec)' : q.type === 'shaft' ? 'var(--shaft)' : 'var(--hot)'; h += '<g class="port" data-port="' + q.id + '" data-dir="' + q.dir + '" data-type="' + q.type + '"><circle cx="' + xy.x + '" cy="' + xy.y + '" r="7" fill="' + col + '"/><text x="' + (q.dir === 'in' ? xy.x + 11 : xy.x - 11) + '" y="' + (xy.y + 3) + '" text-anchor="' + (q.dir === 'in' ? 'start' : 'end') + '">' + esc(q.label || (q.type === 'gas' ? (q.dir === 'in' ? 'in' : 'out') : q.type)) + '</text></g>'; });
      h += '</g>';
    });
    if (!st.graph.nodes.length) h += '<text class="hint" x="40" y="80">Empty bench. Drag parts in from the parts bin.</text>';
    h += '</g><text class="hint" x="14" y="' + (svg.clientHeight - 150 > 60 ? 60 : 60) + '">Drag from a port to another port to connect. Drag parts to move them. Click a link, then press Delete to cut it.</text>';
    svg.innerHTML = h;
  }
  function cssHeat(T) { const c = T < 400 ? '90,168,255' : T < 800 ? '200,170,140' : T < 1300 ? '255,122,46' : '255,70,40'; return 'rgb(' + c + ')'; }
  function wireSlots() {
    const pos = st.__wpos || wirePos(); const svg = $('#wiring'); const out = [];
    const toS = (x, y) => ({ x: x * wirePan.k + wirePan.x, y: y * wirePan.k + wirePan.y });
    st.graph.links.forEach((l, i) => { const a = nodeById(l.from[0]), b = nodeById(l.to[0]); if (!a || !b) return; const pa = S.LIB[a.type].ports.find((q) => q.id === l.from[1]); if (!pa || pa.type !== 'gas') return; const pb = S.LIB[b.type].ports.find((q) => q.id === l.to[1]); const A = portXY(a, pos[a.id], pa), B = portXY(b, pos[b.id], pb); const s = toS((A.x + B.x) / 2, (A.y + B.y) / 2); out.push({ key: 'link:' + i, link: i, x: s.x, y: s.y, label: 'Insert here' }); });
    if (!st.graph.nodes.length) out.push({ key: 'empty', x: svg.clientWidth / 2, y: svg.clientHeight / 2, label: 'Drop here to start' });
    return out;
  }
  function bindWiring() {
    const svg = $('#wiring');
    const toLocal = (e) => { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left - wirePan.x) / wirePan.k, y: (e.clientY - r.top - wirePan.y) / wirePan.k }; };
    svg.addEventListener('pointerdown', (e) => {
      const port = e.target.closest('.port'), node = e.target.closest('.node'), lk = e.target.closest('[data-link]');
      if (port && node) { const id = node.dataset.node; wireDrag = { kind: 'link', from: id, port: port.dataset.port, dir: port.dataset.dir, type: port.dataset.type, start: toLocal(e) }; svg.setPointerCapture(e.pointerId); e.preventDefault(); return; }
      if (lk) { st.selLink = +lk.dataset.link; st.sel = null; drawWiring(); return; }
      if (node) { const id = node.dataset.node; const pos = st.__wpos[id]; const p = toLocal(e); wireDrag = { kind: 'move', id, dx: p.x - pos.x, dy: p.y - pos.y, moved: false }; svg.setPointerCapture(e.pointerId); return; }
      wireDrag = { kind: 'pan', x: e.clientX, y: e.clientY, px: wirePan.x, py: wirePan.y }; st.selLink = null; svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener('pointermove', (e) => {
      if (!wireDrag) return;
      if (wireDrag.kind === 'pan') { wirePan.x = wireDrag.px + e.clientX - wireDrag.x; wirePan.y = wireDrag.py + e.clientY - wireDrag.y; drawWiring(); }
      else if (wireDrag.kind === 'move') { const p = toLocal(e); const n = nodeById(wireDrag.id); if (!wireDrag.moved) { const pos = st.__wpos; st.graph.nodes.forEach((m) => { if (!m.wx) { m.x = pos[m.id].x; m.y = pos[m.id].y; m.wx = 1; } }); } wireDrag.moved = true; n.x = p.x - wireDrag.dx; n.y = p.y - wireDrag.dy; n.wx = 1; drawWiring(); }
      else if (wireDrag.kind === 'link') {
        const p = toLocal(e); drawWiring();
        const n = nodeById(wireDrag.from), pd = S.LIB[n.type].ports.find((q) => q.id === wireDrag.port); const A = portXY(n, st.__wpos[n.id], pd);
        const g = svg.querySelector('g'); g.insertAdjacentHTML('beforeend', '<path d="M' + A.x + ',' + A.y + ' L' + p.x + ',' + p.y + '" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="6 4" fill="none"/>');
      }
    });
    svg.addEventListener('pointerup', (e) => {
      const d = wireDrag; wireDrag = null; if (!d) return;
      if (d.kind === 'move' && !d.moved) { select(d.id); return; }
      if (d.kind === 'link') {
        const el = document.elementFromPoint(e.clientX, e.clientY); const port = el && el.closest('.port'), node = el && el.closest('.node');
        if (port && node && node.dataset.node !== d.from) {
          if (port.dataset.type !== d.type) { toast('Can’t connect ' + d.type + ' to ' + port.dataset.type + '. Match the colours: blue gas, yellow electric.'); drawWiring(); return; }
          if (port.dataset.dir === d.dir) { toast('Connect an outlet to an inlet.'); drawWiring(); return; }
          commit();
          const out = d.dir === 'out' ? [d.from, d.port] : [node.dataset.node, port.dataset.port], inn = d.dir === 'out' ? [node.dataset.node, port.dataset.port] : [d.from, d.port];
          if (d.type === 'gas') unlinkFrom(out[0], out[1]);
          link(out[0], out[1], inn[0], inn[1]); finishEdit(); toast('Connected.');
        } else drawWiring();
      }
    });
    svg.addEventListener('wheel', (e) => { e.preventDefault(); const r = svg.getBoundingClientRect(); const k0 = wirePan.k, k = Math.max(0.35, Math.min(2, k0 * (e.deltaY < 0 ? 1.1 : 0.9))); const mx = e.clientX - r.left, my = e.clientY - r.top; wirePan.x = mx - (mx - wirePan.x) * k / k0; wirePan.y = my - (my - wirePan.y) * k / k0; wirePan.k = k; drawWiring(); }, { passive: false });
  }
  function fitWiring() { const pos = wirePos(); const svg = $('#wiring'); const xs = Object.values(pos); if (!xs.length) return; const x0 = Math.min.apply(null, xs.map((p) => p.x)), x1 = Math.max.apply(null, xs.map((p) => p.x)) + NW, y0 = Math.min.apply(null, xs.map((p) => p.y)), y1 = Math.max.apply(null, xs.map((p) => p.y)) + 160; const W = svg.clientWidth, H = svg.clientHeight - (isPhone() ? 20 : 130); const k = Math.max(isPhone() ? 0.5 : 0.52, Math.min(1.05, Math.min(W / (x1 - x0 + 60), H / (y1 - y0 + 80)))); wirePan.k = k; wirePan.x = (x1 - x0) * k + 40 > W ? 24 - x0 * k : (W - (x1 - x0) * k) / 2 - x0 * k; wirePan.y = 70 + (H - 70 - (y1 - y0) * k) / 2 - y0 * k; }

  /* ---------------- challenges ---------------- */
  let chTimer = null;
  function scheduleChallenge() { if (!st.challenge) return; clearTimeout(chTimer); chTimer = setTimeout(evalChallenge, 450); }
  function evalChallenge() {
    const ch = S.CHALLENGES.find((c) => c.id === st.challenge); if (!ch) return;
    let ev; try { ev = S.evaluateChallenge(ch, st.graph); } catch (e) { ev = { done: false, progress: 0 }; }
    const g = $('#goal'); g.classList.add('on'); g.classList.toggle('done', ev.done);
    const was = g.dataset.done === '1';
    g.innerHTML = '<div class="gt">' + (ev.done ? '✓ ' : '') + esc(ch.title) + '<button class="btn sm ghost x" id="gX" aria-label="Leave challenge">✕</button></div><p>' + esc(ch.brief) + '</p><div class="meter"><i style="width:' + (ev.progress * 100).toFixed(0) + '%"></i></div><div class="hint">' + (ev.done ? 'Done! Try the next challenge, or keep pushing.' : 'Hint: ' + esc(ch.hint)) + '</div>';
    g.dataset.done = ev.done ? '1' : '0';
    $('#gX').addEventListener('click', () => { st.challenge = null; g.classList.remove('on'); });
    if (ev.done && !was) { const done = LS.get('jet-ws-done', {}); done[ch.id] = Date.now(); LS.set('jet-ws-done', done); toast('Challenge complete: ' + ch.title + ' 🎉', 4000); }
  }
  function renderChallenges() {
    const done = LS.get('jet-ws-done', {});
    const lv = ['', 'Beginner', 'Intermediate', 'Advanced', 'Graduate'];
    $('#chGrid').innerHTML = S.CHALLENGES.map((c) => '<button class="card' + (done[c.id] ? ' done' : '') + '" data-ch="' + c.id + '"><span class="cls">' + lv[c.level] + (done[c.id] ? ' · done ✓' : '') + '</span><b>' + esc(c.title) + '</b><p>' + esc(c.brief) + '</p><span class="stat">Starts from: ' + esc(S.TEMPLATES[c.start].name) + '</span></button>').join('');
    $$('[data-ch]').forEach((b) => b.addEventListener('click', () => { const c = S.CHALLENGES.find((q) => q.id === b.dataset.ch); closeModals(); loadTemplate(c.start); st.challenge = c.id; if (c.at) Object.assign(st.op, { alt_m: c.at.alt_m, mach: c.at.mach, dT_K: c.at.dT_K || 0, throttle: 1 }); if (c.cruise) Object.assign(st.op, c.cruise); if (c.mission) st.mission = c.mission; syncFlight(); refresh(); evalChallenge(); }));
  }

  /* ---------------- start screen ---------------- */
  function silhouette(key) {
    // tiny side-view drawn from the template's parts in order
    const g = S.TEMPLATES[key]; const parts = g.nodes.filter((n) => S.LIB[n.type].ports.some((p) => p.type === 'gas'));
    let x = 4; let svg = '';
    const hasFan = g.nodes.some((n) => n.type === 'fan');
    parts.forEach((n) => {
      const t = n.type; const w = t === 'fan' ? 8 : t === 'compressor' ? 14 : t === 'turbine' ? 10 : t === 'afterburner' ? 22 : t === 'nozzle' ? 10 : t === 'duct' || t === 'splitter' ? 0 : 8;
      if (!w) return;
      const h = t === 'fan' ? 15 : t === 'inlet' || t === 'inletSS' ? (hasFan ? 15 : 10) : t === 'prop' ? 0 : 9;
      const col = /combustor|afterburner|pgc|scramComb|heatSource/.test(t) ? 'var(--hot)' : t === 'turbine' ? '#c9a07a' : 'currentColor';
      svg += '<rect x="' + x + '" y="' + (17 - h) + '" width="' + w + '" height="' + (h * 2) + '" rx="2" fill="' + col + '" opacity="' + (col === 'currentColor' ? 0.55 : 0.9) + '"/>';
      x += w + 1;
    });
    if (g.nodes.some((n) => n.type === 'prop')) svg = '<rect x="0" y="1" width="2.5" height="32" rx="1" fill="currentColor" opacity=".7"/>' + svg;
    return '<svg class="sil" viewBox="0 0 ' + Math.max(120, x + 4) + ' 34" preserveAspectRatio="xMinYMid meet">' + svg + '</svg>';
  }
  function renderStart() {
    const groups = [['commercial', 'Airliners, turboprops and helicopters'], ['combat', 'Combat engines'], ['experimental', 'Experimental and future'], ['blank', 'From scratch']];
    $('#startGrid').innerHTML = groups.map(([cls, title]) => '<div class="group-h">' + title + '</div><div class="grid-cards">' + Object.keys(S.TEMPLATES).filter((k) => S.TEMPLATES[k].class === cls).map((k) => { const t = S.TEMPLATES[k]; let stat = ''; if (k !== 'blank') { const r = S.solve(S.template(k), t.design); stat = r.ok ? (r.shaftPower_W > 5e3 && (r.Fn_N < 0.3 * r.shaftPower_W / 100 || t.nodes.some((n) => n.type === 'output')) ? fx(r.shaftPower_W / 1e6, 2) + ' MW' + (r.PSFC ? ' · ' + fx(r.PSFC, 2) + ' kg/kWh' : '') : fx(r.Fn_N / 1e3, 0) + ' kN' + (r.TSFC ? ' · ' + fx(r.TSFC, 1) + ' g/kN·s' : '')) + (t.design.mach ? ' at M' + t.design.mach : '') : ''; } return '<button class="card" data-tpl="' + k + '">' + (k !== 'blank' ? silhouette(k) : '') + '<b>' + esc(t.name) + '</b><p>' + esc(t.blurb) + '</p><span class="stat">' + stat + '</span></button>'; }).join('') + '</div>').join('');
    $$('[data-tpl]').forEach((b) => b.addEventListener('click', () => { closeModals(); st.challenge = null; $('#goal').classList.remove('on'); loadTemplate(b.dataset.tpl); }));
  }
  function loadTemplate(k) { loadGraph(S.template(k), { template: k }); }
  function loadGraph(g, o) {
    o = o || {};
    if (st.graph && st.graph.nodes.length) commit();
    st.graph = g; st.graph.shafts = st.graph.shafts || {}; st.graph.settings = st.graph.settings || { autoCool: true, materialT_K: 1300, T4max_K: 1900, T3max_K: 980, P3max_Pa: 6e6 }; st.graph.design = st.graph.design || { alt_m: 0, mach: 0, dT_K: 0 };
    st.graph.nodes.forEach((n) => { n.params = n.params || {}; });
    st.sel = null; st.missionRes = null; st.prev = null; st.flight = null; if (st.view === 'fly') setView('3d');
    if (!o.keepOp) { st.op = { alt_m: g.design.alt_m || 0, mach: g.design.mach || 0, dT_K: 0, throttle: 1, ab: true }; syncFlight(); }
    $('#designName').value = g.name || 'My engine';
    if (SC.available) SC.select(null);
    st.mission = flightChoices()[0];
    refresh({ geo: true, frame: true });
    if (st.view === 'wire') setTimeout(() => { fitWiring(); drawWiring(); }, 30);
  }

  /* ---------------- flight condition ---------------- */
  function syncFlight() {
    const set = (id, v) => { const i = $(id); i.value = v; i.style.setProperty('--p', ((v - i.min) / (i.max - i.min) * 100) + '%'); };
    set('#fAlt', st.op.alt_m); set('#fMach', st.op.mach); set('#fDT', st.op.dT_K); set('#fThr', st.op.throttle);
    $('#fAB').checked = !!st.op.ab;
    $('#oAlt').textContent = fmt(st.op.alt_m, 0) + ' m'; $('#oMach').textContent = 'M ' + st.op.mach.toFixed(2); $('#oDT').textContent = st.op.dT_K === 0 ? 'ISA' : (st.op.dT_K > 0 ? 'ISA+' : 'ISA') + st.op.dT_K; $('#oThr').textContent = Math.round(st.op.throttle * 100) + '%';
    $('#fAB').closest('.toggle').style.display = st.graph && st.graph.nodes.some((n) => n.type === 'afterburner') ? '' : 'none';
  }
  function bindFlight() {
    const on = (id, k, f) => $(id).addEventListener('input', (e) => { st.op[k] = f(parseFloat(e.target.value)); syncFlight(); refresh(); });
    on('#fAlt', 'alt_m', (v) => v); on('#fMach', 'mach', (v) => v); on('#fDT', 'dT_K', (v) => v); on('#fThr', 'throttle', (v) => v);
    $('#fAB').addEventListener('change', (e) => { st.op.ab = e.target.checked; refresh(); });
    $('#bDesignPt').addEventListener('click', () => { const d = st.graph.design; st.op = { alt_m: d.alt_m || 0, mach: d.mach || 0, dT_K: d.dT_K || 0, throttle: 1, ab: true }; syncFlight(); refresh(); });
  }

  /* ---------------- share / save ---------------- */
  function b64u(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
  // the design travels in the address as a plain #name (letters, digits, hyphens), which hosted pages pass through
  function designHash(g) { return 'd-' + b64u(S.pack(g)).replace(/-/g, '-m').replace(/_/g, '-u'); }
  function graphFromHash(h) {
    let m = (h || '').match(/^#d-([A-Za-z0-9-]+)$/);
    if (m) return S.unpack(unb64u(m[1].replace(/-([mu])/g, (x, c) => (c === 'm' ? '-' : '_'))));
    m = (h || '').match(/#d=([\w-]+)/); if (m) return S.unpack(unb64u(m[1]));
    return null;
  }
  const framed = (() => { try { return window.top !== window; } catch (e) { return true; } })();
  function shareLink() { return location.href.split('#')[0] + '#' + designHash(st.graph); }
  function putDesignInAddress() { const h = '#' + designHash(st.graph); st.lastHash = h; try { history.replaceState(null, '', h); } catch (e) { location.hash = h; } }
  function renderShare() {
    putDesignInAddress();
    const link = shareLink(), code = b64u(S.pack(st.graph));
    $('#shareBody').innerHTML = '<p class="lede">Your design lives in the link itself: anyone who opens it gets your exact engine. Nothing is uploaded.</p>' +
      (framed ? '<div class="note">Your design is now in this page’s address. Copy the page’s own link (the Share button or the address bar of this page) and send it: whoever opens it gets this engine.</div>' :
        '<div class="field"><label for="shLink">Share link</label><input id="shLink" readonly value="' + esc(link) + '" class="sh-in"></div>') +
      '<div class="row-actions">' + (framed ? '' : '<button class="btn primary" id="shCopy">Copy link</button>') + '<button class="btn' + (framed ? ' primary' : '') + '" id="shCode">Copy design code</button><button class="btn" id="shSave">Save in this browser</button><label class="btn" for="shImport">Open a design file</label><input type="file" id="shImport" accept=".json,application/json,text/plain" hidden></div>' +
      '<div class="field" style="margin-top:12px"><label for="shPaste">Paste a design code someone sent you</label><textarea id="shPaste" rows="2" class="sh-in" placeholder="Paste the code here"></textarea></div><div class="row-actions"><button class="btn" id="shOpen">Open pasted design</button></div>' +
      '<p style="font-size:var(--fs-min);color:var(--ink-3)">Saved designs appear in the Compare tab.</p>';
    const copy = (txt, msg) => { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast(msg), () => { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); toast(msg); } catch (e) { toast('Copy was blocked. Select the text and copy it by hand.'); } t.remove(); }); };
    const sc = $('#shCopy'); if (sc) sc.addEventListener('click', () => copy(link, 'Link copied.'));
    $('#shCode').addEventListener('click', () => copy(code, 'Design code copied. Paste it into Share → “Paste a design code”.'));
    $('#shSave').addEventListener('click', () => { saveDesign(); });
    $('#shOpen').addEventListener('click', () => { const v = $('#shPaste').value.trim(); let g = null; try { g = /^\s*\{/.test(v) ? S.unpack(v) : (graphFromHash(v.indexOf('#') >= 0 ? v.slice(v.indexOf('#')) : '') || S.unpack(unb64u(v))); } catch (e) { g = null; } if (!g) { toast('That isn’t a design code.'); return; } commit(); loadGraph(g); closeModals(); toast('Design opened: ' + (g.name || 'engine')); });
    $('#shImport').addEventListener('change', (e) => { const f = e.target.files[0]; if (!f) return; f.text().then((t) => { try { loadGraph(S.unpack(t.trim().charAt(0) === '{' ? t : unb64u(t.trim()))); closeModals(); toast('Design opened.'); } catch (err) { toast('That file isn’t an engine design.'); } }); });
  }
  let saveT = null;
  function autosave() { clearTimeout(saveT); saveT = setTimeout(() => { LS.set('jet-ws-current', S.pack(st.graph)); if (/^#d[-=]/.test(location.hash)) putDesignInAddress(); }, 600); }

  /* ---------------- coach (first 30 seconds) ---------------- */
  function coach(step) {
    const el = $('#coach');
    if (step == null) { el.classList.remove('on'); LS.set('jet-ws-coach', 1); return; }
    el.classList.add('on');
    const r = st.cur;
    if (step === 0) {
      const sp = st.graph.nodes.find((n) => n.type === 'splitter');
      const b0 = sp ? S.paramsOf(sp).BPR : 5.5; const t0 = r && r.TSFC;
      el.innerHTML = '<div class="k">Try this · 1 of 3</div><h3>A big fan sips less fuel</h3><p>This airliner engine is running right now, making <b>' + fx(r.Fn_N / 1e3, 0) + ' kN</b>. Most of its air never touches the fire: it goes round the core. Drag the bypass ratio up and watch the fuel per thrust.</p><div class="try"><label for="cBPR"><span>Bypass ratio</span><b class="mono" id="cBPRv">' + fx(b0, 1) + '</b></label><input type="range" id="cBPR" min="1" max="14" step="0.1" value="' + b0 + '"></div><div class="res" id="cRes">Fuel per thrust now: <span class="mono">' + fx(t0, 1) + ' g/kN·s</span></div><div class="row" style="margin-top:10px"><button class="btn ghost sm" id="cSkip">Skip the tour</button><span class="sp"></span><button class="btn primary sm" id="cNext" disabled>Next</button></div>';
      const inp = $('#cBPR'); inp.style.setProperty('--p', ((b0 - 1) / 13 * 100) + '%');
      inp.addEventListener('input', () => { const v = parseFloat(inp.value); inp.style.setProperty('--p', ((v - 1) / 13 * 100) + '%'); $('#cBPRv').textContent = v.toFixed(1); if (sp) { sp.params.BPR = v; const f = st.graph.nodes.find((n) => n.type === 'fan'); if (f) f.params.PR = Math.max(1.25, 1.6 - (v - b0) * 0.03); } refresh({ geo: true }); setTimeout(() => { const r2 = st.cur; if (!r2 || !r2.ok) return; const d = (r2.TSFC / t0 - 1) * 100; $('#cRes').innerHTML = 'Fuel per thrust: <span class="mono">' + fx(r2.TSFC, 1) + ' g/kN·s</span> ' + (Math.abs(d) > 0.5 ? '<b style="color:' + (d < 0 ? 'var(--ok)' : 'var(--bad)') + '">' + (d > 0 ? '+' : '') + d.toFixed(1) + '%</b>' : '') + (d < -2 ? '<br>Like rowing: a big oar moved slowly beats a spoon splashing fast. Same push, less wasted jet energy.' : d > 2 ? '<br>Less bypass: a faster, hotter jet wastes more energy. Fighters accept that for a slim, powerful engine.' : ''); $('#cNext').disabled = Math.abs(d) < 1; }, 60); });
      $('#cNext').addEventListener('click', () => coach(1)); $('#cSkip').addEventListener('click', () => coach(null));
    } else if (step === 1) {
      const b = st.graph.nodes.find((n) => n.type === 'combustor'); const T0 = b ? S.paramsOf(b).Tout : 1580;
      el.innerHTML = '<div class="k">Try this · 2 of 3</div><h3>Now break it</h3><p>Turn the fire down. The turbine needs hot gas to drive the fan and compressor. Find where it stops coping.</p><div class="try"><label for="cT4"><span>Combustor exit temperature</span><b class="mono" id="cT4v">' + fx(T0, 0) + ' K</b></label><input type="range" id="cT4" min="700" max="2100" step="10" value="' + T0 + '"></div><div class="res" id="cRes2">All limits OK.</div><div class="row" style="margin-top:10px"><button class="btn ghost sm" id="cSkip">Skip</button><span class="sp"></span><button class="btn primary sm" id="cNext" disabled>Next</button></div>';
      const inp = $('#cT4'); inp.style.setProperty('--p', ((T0 - 700) / 1400 * 100) + '%');
      inp.addEventListener('input', () => { const v = parseFloat(inp.value); inp.style.setProperty('--p', ((v - 700) / 1400 * 100) + '%'); $('#cT4v').textContent = v + ' K'; if (b) b.params.Tout = v; refresh({ geo: true }); setTimeout(() => { const bb = broken(st.cur); $('#cRes2').innerHTML = bb.length ? '<b style="color:var(--bad)">' + esc(bb[0].label) + '.</b> ' + esc(bb[0].why) : 'All limits OK. Thrust ' + fx(st.cur.Fn_N / 1e3, 0) + ' kN.'; if (bb.length) $('#cNext').disabled = false; }, 60); });
      $('#cNext').addEventListener('click', () => { if (b) b.params.Tout = T0; refresh({ geo: true }); coach(2); }); $('#cSkip').addEventListener('click', () => { if (b) b.params.Tout = T0; refresh({ geo: true }); coach(null); });
    } else {
      el.innerHTML = '<div class="k">Your turn · 3 of 3</div><h3>Build anything</h3><p>Drag parts from the bin onto the engine. Click any part to tune it. Rewire flows and shafts in the Wiring view. Then fly it, stress it, and compare designs.</p><div class="row" style="margin-top:6px;flex-wrap:wrap"><button class="btn primary sm" id="cCh">Try a challenge</button><button class="btn sm" id="cSt">Start from another engine</button><span class="sp"></span><button class="btn ghost sm" id="cDone">Keep tinkering</button></div>';
      $('#cCh').addEventListener('click', () => { coach(null); openModal('mCh'); }); $('#cSt').addEventListener('click', () => { coach(null); openModal('mStart'); }); $('#cDone').addEventListener('click', () => coach(null));
    }
  }

  /* ---------------- misc UI ---------------- */
  let toastT = null;
  function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 2600); }
  function openModal(id) { if (id === 'mStart') renderStart(); if (id === 'mCh') renderChallenges(); if (id === 'mShare') renderShare(); $('#' + id).classList.add('on'); const f = $('#' + id + ' .card, #' + id + ' button'); if (f) f.focus(); }
  function closeModals() { $$('.modal').forEach((m) => m.classList.remove('on')); }
  function setView(v) {
    if (v === 'fly' && !st.flight) { switchTab('pFly'); toast('Pick a mission in “Fly it” and press Take off.'); v = st.view === 'fly' ? '3d' : st.view; }
    st.view = v; $('#v3d').setAttribute('aria-pressed', String(v === '3d')); $('#vWire').setAttribute('aria-pressed', String(v === 'wire')); $('#vFly').setAttribute('aria-pressed', String(v === 'fly'));
    $('#stage').classList.toggle('wiring', v === 'wire'); $('#stage').classList.toggle('flying', v === 'fly'); document.body.classList.toggle('flying', v === 'fly');
    if (v === 'fly') { if (!flightLoop.on) { flightLoop.on = true; requestAnimationFrame(flightLoop); } }
    if (v === 'wire') { fitWiring(); drawWiring(); } else if (SC.available) { SC.resize(); SC.renderNow(); }
    updateLabels();
  }
  function bindUI() {
    $('#bStart').addEventListener('click', () => openModal('mStart'));
    $('#bChallenges').addEventListener('click', () => openModal('mCh'));
    $('#bShare').addEventListener('click', () => openModal('mShare'));
    $('#bSave').addEventListener('click', () => { saveDesign(); if (st.tab === 'pCmp') renderCompare(); });
    $('#bUndo').addEventListener('click', undo);
    $('#bTheme').addEventListener('click', () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; LS.set('jet-ws-theme', t); if (st.view === 'wire') drawWiring(); });
    $$('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) closeModals(); }));
    $$('#tabs button').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.p)));
    $('#limitsChip').addEventListener('click', () => switchTab('pRes'));
    $('#v3d').addEventListener('click', () => setView('3d')); $('#vWire').addEventListener('click', () => setView('wire')); $('#vFly').addEventListener('click', () => setView('fly'));
    $('#fvPlay').addEventListener('click', () => { const f = st.flight; if (!f) return; if (!f.playing && f.out && f.out.done && f.idx >= f.out.track.length - 1) f.idx = 0; f.playing = !f.playing; f.last = 0; if (!flightLoop.on) { flightLoop.on = true; requestAnimationFrame(flightLoop); } });
    $('#fvScrub').addEventListener('input', (e) => { const f = st.flight; if (!f) return; f.idx = +e.target.value; f.playing = false; drawFlight(); });
    $$('#fvSpeed button').forEach((b) => b.addEventListener('click', () => { st.flightSpeed = +b.dataset.s; if (st.flight) st.flight.speed = st.flightSpeed; $$('#fvSpeed button').forEach((q) => q.setAttribute('aria-pressed', String(q === b))); }));
    $('#fvBack').addEventListener('click', () => setView('3d'));
    window.addEventListener('resize', () => { if (st.view === 'fly') drawFlight(); });
    const chip = (id, k) => $(id).addEventListener('click', () => { st[k] = !st[k]; $(id).setAttribute('aria-pressed', String(st[k])); if (SC.available) { const o = {}; o[k] = st[k]; SC.setOptions(o); } });
    chip('#cHeat', 'heat'); chip('#cFlow', 'flow'); chip('#cCut', 'cut');
    $('#designName').addEventListener('change', (e) => { st.graph.name = e.target.value || 'My engine'; autosave(); });
    window.addEventListener('keydown', (e) => {
      if (e.target.closest('input,select,textarea')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { if (st.selLink != null && st.view === 'wire') { commit(); st.graph.links.splice(st.selLink, 1); st.selLink = null; finishEdit(); toast('Link cut.'); } else if (st.sel) removeNode(st.sel); }
      else if (e.key === 'Escape') { closeModals(); select(null); }
      else if (e.key === 'f' && SC.available) SC.frame();
    });
    // 3D picking (click without drag)
    const cv = $('#gl'); let down = null;
    cv.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
    cv.addEventListener('pointerup', (e) => { if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return; const id = SC.pick(e.clientX, e.clientY); select(id); });
    cv.addEventListener('dblclick', () => SC.frame());
    window.addEventListener('resize', () => { if (isPhone()) $('#tBin').hidden = false; else { $('#tBin').hidden = true; if (st.tab === 'pBin') switchTab('pPart'); } if (st.view === 'wire') drawWiring(); });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    document.documentElement.dataset.theme = LS.get('jet-ws-theme', window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    let ok = false;
    try { ok = SC.init && SC.init($('#gl'), { reduced, preserve: !!window.__WS_PRESERVE }); } catch (e) { ok = false; }
    if (!ok) { $('#stage').classList.add('nogl'); }
    SC.onFrame = updateLabels;
    renderBin(); bindUI(); bindFlight(); bindWiring();
    window.addEventListener("sandbox-parts", () => { renderBin(); refresh && refresh(); });
    if (isPhone()) $('#tBin').hidden = false;
    // load: shared link > autosave > airliner
    let g = null, fromLink = false;
    if (/^#d[-=]/.test(location.hash)) { try { g = graphFromHash(location.hash); fromLink = !!g; st.lastHash = location.hash; } catch (e) { toast('That share link is damaged.'); } }
    window.addEventListener('hashchange', () => { if (location.hash === st.lastHash || !/^#d[-=]/.test(location.hash)) return; try { const h = graphFromHash(location.hash); if (h) { st.lastHash = location.hash; commit(); loadGraph(h); toast('Opened a shared design: ' + (h.name || 'engine')); } } catch (e) { toast('That share link is damaged.'); } });
    const firstVisit = !LS.get('jet-ws-coach', 0);
    if (!g && !firstVisit) { const c = LS.get('jet-ws-current', null); if (c) { try { g = S.unpack(c); } catch (e) { g = null; } } }
    if (!g) g = S.template('turbofan');
    st.graph = g; loadGraph(g, {});
    if (!ok) setView('wire');
    if (fromLink) toast('Opened a shared design: ' + (g.name || 'engine'));
    if (firstVisit && !fromLink && !/nocoach/.test(location.hash)) setTimeout(() => { if (st.cur && st.cur.ok) coach(0); }, 500);
  }
  window.__wsAPI = { st, loadTemplate, select, setView, smartAdd, removeNode, undo, switchTab, coach, openModal, closeModals, evalChallenge, refresh, dropAt, insertInLink };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
