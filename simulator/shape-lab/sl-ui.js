/* Shape Lab UI (engineer B): top bar, dock / sheet, data-driven controls, readouts, engine bar and strip,
   ripple, captions and intro, missions, compare, popovers and cards, toasts, hash and storage, keyboard.
   Reads ShapeLab.state and result events only; writes the design only through ShapeLab.set / apply.
   The 3D scene is reached only through events and ShapeLab.scene (DESIGN.md 11.4, 11.5). */
(function () {
  'use strict';
  const W = window, Doc = document, SL = W.ShapeLab;
  if (!SL || !SL.physics) { const el = Doc.getElementById('sl-caption-title'); if (el) el.textContent = 'The lab could not start: its physics files did not load.'; return; }
  const D = SL.data, st = SL.state, ui = st.ui, U = SL.util, $ = id => Doc.getElementById(id), app = $('sl-app');
  const CH = W.ShapeLabCharts;
  const fin = v => typeof v === 'number' && isFinite(v);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const now = () => performance.now();

  /* ------------------------------------------------------------------ icons (24 grid, 1.75 stroke) */
  const IC = {
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>', chevD: '<path d="M6 9l6 6 6-6"/>',
    up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
    warn: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.2v.3"/>',
    unsure: '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/><path d="M12 8v5M12 16v.3"/>',
    tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    link: '<path d="M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1"/><path d="M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1"/>',
    pose: '<path d="M4 12a8 8 0 0114-5.3M20 12a8 8 0 01-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    field: '<path d="M14 14.8V5a2 2 0 00-4 0v9.8a4 4 0 104 0z"/><path d="M12 11v6"/>',
    engine: '<path d="M3 9c2-3 6-4 10-4h3l5 4v6l-5 4h-3c-4 0-8-1-10-4z"/><path d="M8 6.5v11"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    view: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    swap: '<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
    save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>', folder: '<path d="M3 7h6l2 2h10v10H3z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
    keys: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>', reset: '<path d="M4 12a8 8 0 108-8H8M8 4L4 8M8 4l-4-4" transform="translate(0 2)"/>',
    play: '<path d="M7 5l12 7-12 7z"/>', layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>', pin: '<path d="M9 4v6l-3 4h12l-3-4V4M8 4h8M12 14v6"/>'
  };
  const icon = (n, cls) => `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

  /* ------------------------------------------------------------------ prefs and switches */
  /* storage-off notice: shown once per page view when localStorage is blocked; progress then lasts for this page only */
  (function storageNote() {
    let ok = true;
    try { W.localStorage.setItem('sl-probe', '1'); W.localStorage.removeItem('sl-probe'); } catch (e) { ok = false; }
    const n = Doc.getElementById('sl-store-note'); if (ok || !n) return;
    n.hidden = false;
    n.querySelector('button').onclick = () => { n.hidden = true; applyLayout(); const t = Doc.querySelector('#sl-tabs [aria-selected=true]'); if (t) t.focus(); };
  })();
  const P = SL.params;
  const prefs = Object.assign({ level: 1, introDone: false, hintsSeen: [], motion: null, theme: null }, SL.store.get('prefs', {}));
  const savePrefs = () => SL.store.set('prefs', prefs);
  const missionsStore = Object.assign({ done: [], predicted: {} }, SL.store.get('missions', {}));
  const saveMissions = () => SL.store.set('missions', missionsStore);
  const mqRM = W.matchMedia ? W.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  ui.reducedMotion = P.rm === '1' || (P.rm !== '0' && mqRM.matches);
  ui.theme = P.theme === 'light' || P.theme === 'dark' ? P.theme : (prefs.theme || ((W.matchMedia && W.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark'));
  ui.level = clamp(+prefs.level || 1, 1, 5);
  const RM = () => ui.reducedMotion && !playMotion;
  let playMotion = false;

  /* ------------------------------------------------------------------ formatting (honest: DESIGN 8.1) */
  const nf = (v, d) => (+v).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  function sig(v, n) { if (!fin(v)) return '–'; if (v === 0) return '0'; const d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v)))); return nf(v, Math.min(d, 4)); }
  function fmtReadout(fmt, v) {
    if (fmt === 'word') return v || '';
    if (!fin(v)) return null;
    switch (fmt) {
      case 'pr': return nf(v, 2); case 'pct0': return nf(v * 100, 0); case 'pct1': return nf(v * 100, 1); case 'pct2': return nf(v * 100, 2); case 'int': return nf(Math.round(v), 0);
      case 'm2': return nf(v, 2); case 'kn2': return sig(v, 2); case 'sig2': return sig(v, 2); case 'db': return (v > 0.05 ? '+' : v < -0.05 ? '−' : '') + nf(Math.abs(v), 1);
      default: return sig(v, 3);
    }
  }
  const ENG_FMT = { thrust: v => sig(v, 3), tsfc: v => sig(v, 3), t4: v => nf(Math.round(v), 0) };
  function ctlDecimals(c) { return SL.util.decimalsOf(c.step || 1); }
  function ctlText(c, v) {
    if (c.type === 'enum') { const o = optionsOf(c).find(o => String(o[0]) === String(v)); return o ? o[1] : String(v); }
    if (v == null || !fin(v)) return '';
    const m = c.mult || 1, val = nf(v * m, ctlDecimals(c));   /* step is stated in shown units */
    if (!c.unit) return val;
    if (c.prefixUnit) return c.unit + ' ' + val;
    return val + (/^[°%×:]/.test(c.unit) ? '' : ' ') + c.unit;
  }
  function optionsOf(c) { if (Array.isArray(c.options)) return c.options; const part = ui.part; return c.options[part] || Object.values(c.options)[0]; }

  /* ------------------------------------------------------------------ layout */
  function layoutClass() { return W.innerWidth >= 900 ? 'dock' : 'sheet'; }
  const DETENT_H = { peek: 164, half: 440 }; /* peek: 148 + 16 px for the 44 px slider and its 44 px value target (DESIGN.md --ctl-h) */
  /* the storage-off notice sits at the top of the sheet; at peek the sheet grows by the notice's height so it shows on load */
  function noteH() { const n = $('sl-store-note'); return ui.layout === 'sheet' && n && !n.hidden ? n.offsetHeight + 8 : 0; }
  function peekH() { return DETENT_H.peek + noteH(); }
  function sheetH() { return ui.detent === 'full' ? Math.max(300, W.innerHeight - 92) : ui.detent === 'half' ? DETENT_H.half : peekH(); }
  function applyLayout() {
    const L = layoutClass(), was = ui.layout; ui.layout = L;
    app.dataset.layout = L; app.dataset.theme = ui.theme; app.dataset.level = ui.level; app.dataset.detent = ui.detent;
    const note = $('sl-store-note'), home = L === 'sheet' ? $('sl-dock') : $('sl-scroll');
    if (note && note.parentNode !== home) home.insertBefore(note, L === 'sheet' ? $('sl-peek') : home.firstChild);
    app.style.setProperty('--sheet-h', sheetH() + 'px');
    app.classList.toggle('rm', RM());
    const acts = $('sl-acts');
    if (L === 'dock' && acts.parentNode !== $('sl-dock-top')) $('sl-dock-top').appendChild(acts);
    if (L === 'sheet' && acts.parentNode !== $('sl-topbar')) $('sl-topbar').appendChild(acts);
    for (const id of ['sl-compare-btn', 'sl-share', 'sl-redo', 'sl-undo']) $(id).hidden = L === 'sheet';
    if (was !== L) { renderDock(); renderEngineBar(); }
    emitSafeRect();
  }
  function emitSafeRect() {
    /* the camera fits the model inside this rectangle: below the caption's real bottom edge (with its links and
       predict buttons), above the engine bar and the sheet, left of the view column (critique 17) */
    const s = $('sl-stage').getBoundingClientRect(), cap = $('sl-caption'), eng = $('sl-engine');
    const capB = cap.offsetParent ? cap.getBoundingClientRect().bottom - s.top : 0;
    const engT = eng && eng.offsetParent ? eng.getBoundingClientRect().top - s.top : s.height - 160;
    let r;
    if (ui.layout === 'dock') r = { x: 24, y: Math.max(72, capB + 16), w: s.width - 24 - 84, h: 0 };
    else if (ui.detent === 'half') r = { x: 12, y: 100, w: s.width - 24, h: 0 };
    else r = { x: 12, y: Math.max(100, capB + 16), w: s.width - 24, h: 0 };
    let bottom = ui.layout === 'dock' ? engT - 12 : Math.min(engT - 8, s.height - sheetH() - (ui.detent === 'half' ? 64 : 100));
    /* never squeeze the model below a usable height: let the top edge give way first */
    if (bottom - r.y < 200 && ui.detent !== 'half') r.y = Math.max(72, bottom - 200);
    r.h = Math.max(120, bottom - r.y); r.layout = ui.layout;
    SL.emit('safe-rect', r);
    if (SL.scene && SL.scene.resize) try { SL.scene.resize(); } catch (e) { /* scene owns its errors */ }
    drawFallback();
  }

  /* ------------------------------------------------------------------ result access */
  const R = () => st.resultLive || st.result;
  let lastGood = null;        // last result with ok engine
  let dragging = null;        // { path, startResult }
  let deltaBase = null, deltaTimer = null;
  const partKey = () => ui.workbench === 'engine' ? 'engine' : ui.workbench === 'comb' ? 'comb' : ui.part;
  const modelKey = () => ({ fan: 'blade', comp: 'blade', turb: 'turb', inlet: 'duct', nozzle: 'duct', comb: 'comb', engine: 'cycle' })[partKey()];

  /* ------------------------------------------------------------------ tabs */
  function renderTabs() {
    for (const b of Doc.querySelectorAll('#sl-tabs .tab')) { const on = b.dataset.wb === ui.workbench; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }
    app.dataset.workbench = ui.workbench;
  }
  /* a part the current engine does not have (a turbojet has no fan) cannot be picked */
  function partWhyNot(p) { if (p === 'fan' && !(st.design.arch.bpr > 0.05)) return 'This engine has no fan. Give it a bypass ratio on the Engine bench to add one.'; return ''; }
  function setWorkbench(wb, part, opts) {
    const from = ui.workbench, parts = D.WORKBENCHES.find(w => w.id === wb).parts.map(p => p.id).filter(p => !partWhyNot(p));
    ui.workbench = wb; ui.part = part && parts.includes(part) ? part : (wb === from ? ui.part : parts[0]);
    if (!parts.includes(ui.part)) ui.part = parts[0];
    ui.pose = POSES[poseBench()][0]; ui.overlay = OVERLAYS[poseBench()][0];
    if (wb !== 'blade') ui.span = 'mid';
    analogyShown = true; chartTab = null;
    renderTabs(); renderDock(); renderCaption(); renderView(); renderEngineBar(); renderStrip();
    SL.emit('workbench-change', { workbench: wb, part: ui.part, from });
    scheduleSave();
    if (!(opts && opts.quiet)) announce(`${D.WORKBENCHES.find(w => w.id === wb).name}${wb !== 'engine' && wb !== 'comb' ? ', ' + partName(ui.part) : ''}.`);
    emitSafeRect();
  }
  const partName = p => ({ fan: 'Fan', comp: 'Compressor', turb: 'Turbine', inlet: 'Inlet', nozzle: 'Nozzle', comb: 'Combustor', engine: 'Engine' })[p] || p;
  function setPart(p) { if (p === ui.part || partWhyNot(p)) return; const from = ui.workbench; ui.part = p; if (POSES[poseBench()]) ui.pose = POSES[poseBench()][0]; chartTab = null; analogyShown = true; renderDock(); renderCaption(); renderStrip(); renderView(); SL.emit('workbench-change', { workbench: ui.workbench, part: p, from }); scheduleSave(); }

  /* ------------------------------------------------------------------ the dock: head, controls, local, chart */
  let moreOpen = false, openSection = null, chartTab = null, showTable = false;
  function benchControls() {
    const wb = ui.workbench;
    if (wb === 'blade') return D.CONTROLS.blade;
    if (wb === 'duct') return D.CONTROLS[ui.part];
    if (wb === 'comb') return D.CONTROLS.comb;
    return D.CONTROLS.engine;
  }
  const pathOf = c => c.path.replace('{part}', ui.part);
  function visibleControls() {
    const d = st.design, out = [];
    for (const c of benchControls()) { if (c.when && !c.when(d, ui)) continue; out.push(c); }
    return out;
  }
  function isHero(c) { return !!(c.hero || (c.heroWhen && c.heroWhen(st.design))); }
  function renderDock() {
    renderDockHead(); renderControls(); renderLocal(); renderChartTabs(); renderChart(); renderLearn(); renderSheetTabs(); renderPeek();
  }
  function renderDockHead() {
    const wb = D.WORKBENCHES.find(w => w.id === ui.workbench), seg = $('sl-part');
    if (wb.parts.length > 1) {
      seg.hidden = false;
      seg.innerHTML = wb.parts.map(p => { const why = partWhyNot(p.id); return `<button role="radio" aria-checked="${p.id === ui.part}" tabindex="${p.id === ui.part ? 0 : -1}" data-part="${p.id}"${why ? ` disabled title="${esc(why)}" aria-description="${esc(why)}"` : ''}>${p.name}</button>`; }).join('');
    } else { seg.hidden = false; seg.innerHTML = `<button role="radio" aria-checked="true" tabindex="0" data-part="${wb.parts[0].id}">${wb.id === 'engine' ? 'Whole engine' : wb.parts[0].name}</button>`; }
    $('sl-preset').innerHTML = (ui.workbench === 'engine' ? 'Engines' : 'Presets') + icon('chevD', 's20');
  }
  function rowHTML(c, opts) {
    opts = opts || {};
    const d = st.design, path = pathOf(c), v = U.getPath(d, path), hero = isHero(c) && !opts.noHero, idp = (opts.idPrefix || 'sl-c-') + c.id;
    const reason = c.disabled ? c.disabled(d) : null;
    const lvl = opts.showLevel ? `<span class="lvl">${D.LEVELS[c.level - 1].key}</span>` : '';
    const tag = c.drawnOnly ? '<span class="tag" title="The physics model does not use this; it changes the drawing only">shape only</span>' : '';
    let body = '';
    if (c.type === 'enum') {
      const opt = optionsOf(c);
      if (opt.length <= 3) body = `<div class="seg" role="radiogroup" aria-label="${esc(c.label)}">${opt.map(o => `<button role="radio" data-val="${esc(String(o[0]))}" aria-checked="${String(o[0]) === String(v)}" tabindex="${String(o[0]) === String(v) ? 0 : -1}" ${reason ? 'disabled' : ''}>${esc(o[1])}</button>`).join('')}</div>`;
      else body = `<select class="sel" aria-label="${esc(c.label)}" ${reason ? 'disabled' : ''}>${opt.map(o => `<option value="${esc(String(o[0]))}" ${String(o[0]) === String(v) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
      return `<div class="row seg-row${reason ? ' disabled' : ''}" id="${idp}" data-cid="${c.id}" data-path="${path}"><div class="row-1"><span class="row-label">${esc(c.label)}${lvl}${tag}</span><button class="info" aria-label="About ${esc(c.label)}" data-info="${c.id}">${icon('info')}</button></div>${body}${reason ? `<div class="reason">${esc(reason)}</div>` : ''}</div>`;
    }
    if (c.type === 'preset') {
      body = `<select class="sel" aria-label="Starting point">${D.ENGINE_PRESETS.map(p => `<option value="${p.id}" ${p.id === d.preset ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select><div class="helper">${esc((D.ENGINE_PRESETS.find(p => p.id === d.preset) || {}).desc || '')}</div>`;
      return `<div class="row seg-row" id="${idp}" data-cid="${c.id}" data-path="preset"><div class="row-1"><span class="row-label">${esc(c.label)}</span><button class="info" aria-label="About ${esc(c.label)}" data-info="${c.id}">${icon('info')}</button></div>${body}</div>`;
    }
    const L = SL.limitsFor(SL.controlFor(path) || c, path, d) || { min: 0, max: 1, step: c.step };
    const m = c.mult || 1, auto = c.auto ? U.getPath(d, c.auto) : false;
    const shown = displayValue(c, path);
    const dis = reason || auto;
    return `<div class="row${hero ? ' hero' : ''}${reason ? ' disabled' : ''}" id="${idp}" data-cid="${c.id}" data-path="${path}">
      <div class="row-1"><label class="row-label" for="${idp}-in">${esc(c.label)}${lvl}${tag}</label><button class="val" data-val="1" aria-label="Type an exact ${esc(c.label.toLowerCase())}">${esc(ctlText(c, shown))}</button><button class="info" aria-label="About ${esc(c.label)}" data-info="${c.id}">${icon('info')}</button></div>
      <div class="track"><input id="${idp}-in" type="range" min="${L.min * m}" max="${L.max * m}" step="${(c.step || 1)}" value="${fin(shown) ? shown * m : L.min * m}" ${dis ? 'disabled' : ''} aria-valuetext="${esc(ariaText(c, shown))}">${aTick(c, path, L)}</div>
      ${c.auto ? `<label class="check"><input type="checkbox" data-auto="${c.auto}" ${auto ? 'checked' : ''}>${esc(c.autoLabel)}</label>` : ''}
      ${c.id === 'cooling' ? `<label class="check"><input type="checkbox" data-auto="arch.coolingAuto" ${d.arch.coolingAuto ? 'checked' : ''}>As much as the blades need</label>` : ''}
      ${reason ? `<div class="reason">${esc(reason)}</div>` : ''}
    </div>`;
  }
  /* the value a slider shows: the design value, or (rig linked / auto) the live value from the result */
  function displayValue(c, path) {
    const d = st.design, r = R(), v = U.getPath(d, path);
    if (path.startsWith('rig.comb.') && (d.rig.comb.linked !== false || v == null)) { const cb = r && r.parts && r.parts.comb; if (cb) return path.endsWith('p3') ? cb.P3 : path.endsWith('t3') ? cb.T3 : cb.far; return null; }
    if (path === 'arch.fpr' && (d.arch.fprAuto || d.arch.exhaust === 'mixed') && r && r.engine && fin(r.engine.fprUsed)) return +r.engine.fprUsed.toFixed(2);
    if (path === 'arch.cooling' && d.arch.coolingAuto && r && r.engine && fin(r.engine.coolingUsed)) return Math.round(r.engine.coolingUsed);
    return v;
  }
  function ariaText(c, v) { if (!fin(v)) return ''; const m = c.mult || 1; return `${nf(v * m, ctlDecimals(c))} ${c.ariaUnit || c.unit || ''}`.trim(); }
  function aTick(c, path, L) {
    if (!st.pinned) return '';
    const av = U.getPath(st.pinned.design, path), bv = U.getPath(st.design, path);
    if (!fin(av) || av === bv) return '';
    const f = clamp((av - L.min) / ((L.max - L.min) || 1), 0, 1);
    return `<span class="atick" style="left:calc(12px + ${f} * (100% - 24px) - 1px)"></span><button class="atick-btn" style="left:calc(12px + ${f} * (100% - 24px))" data-toa="${path}" aria-label="Return to A's value"></button>`;
  }
  function renderControls() {
    const list = visibleControls(), lvl = ui.level;
    const basic = list.filter(c => c.group === 'basic' && (c.level <= lvl || isHero(c)));
    const more = list.filter(c => !basic.includes(c));
    let html = '';
    if (ui.layout === 'sheet') html += condRowHTML();
    if (ui.workbench === 'comb' && ui.part === 'comb') { /* nothing extra */ }
    let sect = null;
    for (const c of basic) {
      if (c.section && c.section !== sect) { sect = c.section; html += `<div class="cgroup-h"><span>${esc(sect)}</span>${c.rig && st.design.rig.blade.linked === false && c.path.startsWith('rig.blade') ? `<button class="relink" data-relink="blade">${icon('link', 's20')}${esc(D.COPY.relink)}</button>` : ''}</div>`; }
      html += rowHTML(c);
    }
    const compGone = ui.workbench === 'blade' && ui.part === 'comp' && R() && R().parts.comp && R().parts.comp.unavailable;
    if (compGone) html = (ui.layout === 'sheet' ? condRowHTML() : '') + `<div class="note">${esc(R().parts.comp.why)}</div><button class="link" data-goto="engine" style="margin:4px 16px">Open the Engine bench</button>`;
    $('sl-controls').innerHTML = html;
    if (compGone) { $('sl-more-controls').innerHTML = ''; return; }
    let mh = '';
    if (more.length) {
      mh += `<button class="more-btn" aria-expanded="${moreOpen}" id="sl-more-toggle">${moreOpen ? 'Fewer controls' : `More (${more.length})`}${icon(moreOpen ? 'up' : 'chevD', 's20')}</button>`;
      if (moreOpen) {
        const groups = []; for (const c of more) { const g = c.section || 'More'; let gg = groups.find(x => x.name === g); if (!gg) groups.push(gg = { name: g, items: [] }); gg.items.push(c); }
        if (!openSection || !groups.some(g => g.name === openSection)) openSection = groups[0].name;
        for (const g of groups) {
          const open = g.name === openSection;
          const relink = g.name === 'Test rig' && ui.workbench === 'comb' && st.design.rig.comb.linked === false ? `<button class="relink" data-relink="comb">${icon('link', 's20')}${esc(D.COPY.relink)}</button>` : '';
          const solo = groups.length === 1 && g.name === 'More'; /* no second "More" header under "Fewer controls" */
          if (!solo) mh += `<button class="sect-btn" aria-expanded="${open}" data-sect="${esc(g.name)}"><span>${esc(g.name)}</span>${icon('chevR', 's20')}</button>`;
          mh += open && relink ? relink : '';
          if (open) for (const c of g.items) mh += rowHTML(c);
        }
      }
    }
    $('sl-more-controls').innerHTML = mh;
    for (const row of Doc.querySelectorAll('#sl-dock .row[data-path]')) syncNowLine(row, row.dataset.path); /* now line survives a rebuild */
    updateFills();
  }
  function condRowHTML() {
    const c = st.design.cond, name = condName(c);
    return `<div class="row seg-row"><div class="row-1"><span class="row-label">Flight</span></div><button class="menu-btn" id="sl-cond-sheet" style="width:100%;justify-content:space-between;margin-top:6px">${esc(name)}${icon('chevD', 's20')}</button></div>`;
  }
  function updateFills() { for (const inp of Doc.querySelectorAll('#sl-dock input[type=range], .pop input[type=range]')) setFill(inp); }
  function setFill(inp) { const f = (inp.value - inp.min) / ((inp.max - inp.min) || 1) * 100; inp.style.setProperty('--fill', `calc(${f}% + ${(0.5 - f / 100) * 24}px)`); }
  /* update values in place (no rebuild while a slider is held) */
  function refreshControlValues() {
    for (const row of Doc.querySelectorAll('#sl-dock .row[data-path], #sl-popover .row[data-path]')) {
      const c = findControl(row.dataset.cid); if (!c) continue;
      const path = row.dataset.path;
      if (c.type === 'enum') { const v = U.getPath(st.design, path); for (const b of row.querySelectorAll('[role=radio]')) { const on = b.dataset.val === String(v); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; } const s = row.querySelector('select'); if (s) s.value = String(v); continue; }
      if (c.type === 'preset') { const s = row.querySelector('select'); if (s) s.value = st.design.preset; continue; }
      const v = displayValue(c, path), inp = row.querySelector('input[type=range]'), vb = row.querySelector('.val');
      if (vb) vb.textContent = ctlText(c, v);
      syncNowLine(row, path);
      if (inp && (!dragging || dragging.path !== path) && fin(v)) { inp.value = v * (c.mult || 1); inp.setAttribute('aria-valuetext', ariaText(c, v)); setFill(inp); }
      if (dragging && dragging.path === path && ui.layout === 'sheet') { let dh = row.querySelector('.drag-hero'); const hv = heroLocalText(); if (hv) { if (!dh) { dh = Doc.createElement('span'); dh.className = 'drag-hero'; row.querySelector('.row-label').appendChild(dh); } dh.textContent = hv; } }
    }
  }
  /* numbers: a take-off (design point) slider shows its value at the current condition when that differs (critique 4) */
  function nowText(path) { const r = R(), n = r && r.engine && r.engine.now && r.engine.now[path]; return n && n.text ? n.text : ''; }
  function syncNowLine(row, path) {
    const t = nowText(path); let el = row.querySelector('.now-line');
    if (!t) { if (el) el.remove(); return; }
    if (!el) { el = Doc.createElement('div'); el.className = 'now-line mono'; el.style.cssText = 'font-size:14px;color:var(--s-ink-2);margin-top:2px'; const tr = row.querySelector('.track'); if (tr) tr.after(el); else row.appendChild(el); }
    if (el.textContent !== t) el.textContent = t;
  }
  function findControl(id) { for (const k of Object.keys(D.CONTROLS)) { const c = D.CONTROLS[k].find(x => x.id === id); if (c) return c; } return null; }
  /* if the set of visible rows changed (a type switch), rebuild when not dragging */
  let lastRowSig = '';
  function maybeRebuildControls() {
    const sig = visibleControls().map(c => c.id + (c.disabled ? (c.disabled(st.design) ? 'd' : '') : '') + (isHero(c) ? 'h' : '')).join(',') + '|' + st.design.arch.fprAuto + st.design.arch.coolingAuto + st.design.rig.blade.linked + st.design.rig.comb.linked + '|' + (st.pinned ? U.hashOf(st.pinned.design) : '') + (R() && R().parts.comp && R().parts.comp.unavailable ? 'u' : '');
    if (sig !== lastRowSig && !dragging) { lastRowSig = sig; renderControls(); renderPeek(); return true; }
    return false;
  }

  /* ------------------------------------------------------------------ local readouts */
  function readoutValue(key, rd, part, res) {
    const p = part === 'engine' ? res && res.engine : res && res.parts && res.parts[part];
    if (!p) return undefined;
    if (part === 'inlet' && key === 'shock') return p.shock ? p.shock.word : undefined;
    if (part === 'nozzle' && key === 'expansion') return p.regimeWord;
    return p[key];
  }
  function heroLocalText() {
    const res = R(), part = partKey(); const rd = (D.READOUTS[part] || [])[part === 'fan' || part === 'comp' ? 2 : 0]; if (!rd || !res) return '';
    const v = readoutValue(rd.key, rd, part, res), t = fmtReadout(rd.fmt, v); return t ? `${rd.label} ${t}${rd.unit && rd.fmt !== 'word' ? (rd.unit === '%' ? ' %' : ' ' + rd.unit) : ''}` : '';
  }
  function renderLocal() {
    const el = $('sl-local'), res = R(), part = partKey(), list = D.READOUTS[part] || [];
    const mk = modelKey(), M0 = D.MODELS[mk], M = mk === 'cycle' && res && res.modelAnswer ? Object.assign({}, M0, { chip: res.modelAnswer.chip }) : M0;
    const states = rangeStatesFor(part, res);
    const anyOut = states.some(s => s.state === 'out'), anyEdge = states.some(s => s.state === 'edge');
    const chip = `<button class="chip" id="sl-model-part" aria-label="Model card: ${esc(M.chip)}${anyOut ? ', outside range' : anyEdge ? ', near the edge of its range' : ''}">${anyOut ? 'Model: outside range' : 'Model: ' + esc(M.chip)}${anyOut || anyEdge ? '<i class="amber" aria-hidden="true"></i>' : ''}</button>`;
    let cells = '';
    const unavailable = res && res.parts && res.parts[part] && res.parts[part].unavailable;
    if (unavailable) { el.innerHTML = ''; el.hidden = true; return; }
    el.hidden = false;
    {
      const items = list.map(rd => ({ rd, v: readoutValue(rd.key, rd, part, res) })).filter(x => x.rd.fmt === 'word' ? !!x.v : fin(x.v));
      cells = `<div class="grid2">${items.map(({ rd, v }) => cellHTML(rd, v, part, res)).join('')}</div>`;
      if (!items.length) cells = `<div class="note">${res && res.ok === false && part === 'engine' ? 'This engine will not run, so it has no numbers to show.' : 'Working this part out…'}</div>`;
    }
    const out = states.find(s => s.state === 'out');
    el.innerHTML = `<div class="local-h"><span class="eyebrow">${part === 'engine' ? 'This engine' : 'This part'}</span>${chip}</div>${cells}${out ? `<div class="outline">${esc(D.COPY.outLine.replace('{reason}', out.why.replace(/\.$/, '')))}</div>` : ''}${res && res.parts && res.parts[part] && res.parts[part].rig ? `<div class="outline">Rig test: these numbers follow the rig, not the engine.</div>` : ''}`;
  }
  function rangeStatesFor(part, res) {
    if (!res || !res.range) return [];
    const pre = part === 'engine' ? 'engine.' : 'parts.' + part + '.';
    return Object.keys(res.range).filter(k => k.startsWith(pre)).map(k => Object.assign({ key: k }, res.range[k]));
  }
  function cellHTML(rd, v, part, res) {
    const key = (part === 'engine' ? 'engine.' : 'parts.' + part + '.') + rd.key, rs = res && res.range && res.range[key];
    const pastStall = rd.key === 'stallMargin' && fin(v) && v < 0;
    const t = pastStall ? 'Stalled' : fmtReadout(rs && rs.state === 'out' && /^pct[12]$/.test(rd.fmt) ? 'pct0' : rd.fmt, v), word = rd.fmt === 'word' || pastStall;
    const base = deltaRef(), bv = base ? readoutValue(rd.key, rd, part, base) : null;
    const dl = !word && fin(bv) && fin(v) ? deltaChip(v, bv, rd.fmt === 'int' && rd.unit === '%' ? 'pts' : 'pct') : '';
    const tech = ui.level >= 2 && rd.tech ? `<span class="tech">· ${esc(rd.tech)}</span>` : '';
    const unit = word ? '' : `<span class="u">${esc(rd.unit)}</span>`;
    return `<button class="lc st-${rs ? rs.state : 'ok'}" id="sl-l-${rd.key}" data-readout="${rd.key}" aria-label="${esc(rd.label)}, ${esc(t)} ${esc(rd.unit || '')}${rs ? ', ' + (rs.state === 'out' ? 'outside the model range' : 'near the edge of the model range') : ''}, more information">
      <span class="lc-v">${word ? `<span class="word">${esc(t)}</span>` : `<span class="mono">${rs && rs.state === 'out' ? '≈ ' : ''}${esc(t)}</span>${unit}`}</span>
      <span class="lc-l">${esc(rd.label)}${tech}${pastStall ? ` · about ${Math.round(-v)} % past the limit` : dl}</span></button>`;
  }
  /* delta chip: vs pinned A (sticky) or vs the design when the drag began (cleared 4 s after release) */
  function deltaRef() { return st.pinned ? st.pinned.result : deltaBase; }
  function deltaChip(v, b, mode) {
    if (!fin(v) || !fin(b)) return '';
    let txt, d;
    if (mode === 'pts') { d = v - b; if (Math.abs(d) < 0.5) return ''; txt = `${d > 0 ? '+' : '−'}${nf(Math.abs(d), 0)}`; }
    else { if (Math.abs(b) < 1e-9) return ''; d = (v / b - 1) * 100; if (Math.abs(d) < 0.1) return ''; txt = `${d > 0 ? '+' : '−'}${Math.abs(d) >= 10 ? nf(Math.abs(d), 0) : nf(Math.abs(d), 1)} %`; }
    const words = `${d > 0 ? 'up' : 'down'} ${nf(Math.abs(d), Math.abs(d) >= 10 ? 0 : 1)} ${mode === 'pts' ? 'points' : 'percent'}${st.pinned ? ' versus A' : ''}`;
    return `<span class="delta" aria-label="${words}">${icon(d > 0 ? 'up' : 'down')}${txt}${st.pinned ? ' vs A' : ''}</span>`;
  }

  /* ------------------------------------------------------------------ charts */
  function chartsFor() { const part = partKey(); return (D.CHARTS[part] || []).filter(c => c.level <= ui.level); }
  function renderChartTabs() {
    const list = chartsFor(); if (!list.length) { $('sl-chart').hidden = true; return; } $('sl-chart').hidden = false;
    if (!chartTab || !list.some(c => c.id === chartTab)) chartTab = list[0].id;
    $('sl-chart-tabs').innerHTML = list.map(c => `<button class="ctab" role="tab" data-chart="${c.id}" aria-selected="${c.id === chartTab}" tabindex="${c.id === chartTab ? 0 : -1}">${esc(ui.level <= 1 && c.beginner ? c.beginner : c.label)}</button>`).join('');
  }
  function chartTheme() {
    const cs = getComputedStyle($('sl-dock'));
    const g = n => cs.getPropertyValue(n).trim();
    return { ink: g('--s-ink'), ink2: g('--s-ink-2'), line: g('--s-line'), surface: g('--surface'), tile: g('--tile'), accent: '#ff4f00', warn: g('--warn'), ghost: g('--s-ink'), air: app.dataset.theme === 'light' ? '#1f6fd1' : '#8fd0ff' };
  }
  const hist = [];       // committed designs this session (design space)
  let presetPts = null;
  function chartData() { return { r: R(), a: st.pinned ? Object.assign({ design: st.pinned.design }, st.pinned.result) : null, ui, design: st.design, hist, presetPts }; }
  let chartQueued = false, lastChartDraw = 0;
  function renderChart() {
    if (chartQueued) return; chartQueued = true;
    const go = () => { chartQueued = false; lastChartDraw = now(); drawChartNow(); };
    const dt = now() - lastChartDraw; if (dt < 33) setTimeout(() => requestAnimationFrame(go), 33 - dt); else requestAnimationFrame(go);
  }
  function drawChartNow() {
    if (!CH || $('sl-chart').hidden) return;
    const cv = $('sl-chart-canvas'), box = cv.parentNode; if (!box.offsetParent) return;
    const w = Math.max(200, box.clientWidth), h = 200, dpr = Math.min(2, W.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    cv.style.height = h + 'px';
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const data = chartData();
    CH.draw(chartTab, ctx, w, h, data, chartTheme());
    const sum = CH.summary(chartTab, data) || ''; $('sl-chart-sum').textContent = sum; cv.setAttribute('aria-label', sum || 'Chart');
    const tw = Doc.querySelector('.tablewrap'); tw.hidden = !showTable; cv.parentNode.hidden = showTable;
    $('sl-chart-tablebtn').textContent = showTable ? 'Show as chart' : 'Show as table'; $('sl-chart-tablebtn').setAttribute('aria-pressed', showTable);
    if (showTable) { const t = CH.table(chartTab, data); $('sl-chart-table').innerHTML = t ? `<thead><tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(v => `<td>${esc(typeof v === 'number' ? sig(v, 3) : v)}</td>`).join('')}</tr>`).join('')}</tbody>` : '<tbody><tr><td>No table for this chart.</td></tr></tbody>'; }
  }

  /* ------------------------------------------------------------------ learn tab (phone), sheet tabs, peek */
  function renderLearn() {
    const k = partKey(), an = D.COPY.benchAnalogy[k] || '', m = ui.mission ? D.MISSIONS.find(x => x.id === ui.mission) : null;
    const deeper = (D.MODELS[modelKey()].deeper || []).map(id => deeperLink(id)).join('');
    const next = nextMission();
    $('sl-learn').innerHTML = `<span class="analogy-label" style="color:var(--s-ink-3)">Think of it like</span><p class="serif" style="font-size:20px;line-height:28px;margin:4px 0 12px">${esc(an)}</p>
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px"><button class="levelpill" data-open="level">${levelDots(ui.level)}${esc(D.LEVELS[ui.level - 1].name)}</button></div>
      ${m ? `<div class="note"><b>Mission ${m.id}: ${esc(m.title)}</b><br>${esc(m.goal)}</div>` : next ? `<button class="outlined" data-mission="${next.id}">Next mission: ${esc(next.title)}</button>` : ''}
      <div style="margin-top:12px"><button class="link" data-open="missions">All missions</button></div>
      <h3 class="eyebrow" style="color:var(--s-ink-2);margin-top:16px">Go deeper</h3><div class="deeper" style="display:flex;flex-direction:column">${deeper}</div>`;
  }
  function renderSheetTabs() {
    $('sl-sheet-tabs').innerHTML = `<div class="seg" role="tablist" aria-label="Panel">${['shape', 'results', 'learn'].map(t => `<button role="tab" data-sheettab="${t}" aria-selected="${app.dataset.sheettab === t && ui.detent !== 'peek'}">${t === 'shape' ? 'Shape' : t === 'results' ? 'Results' : 'Learn'}</button>`).join('')}</div><button class="ib plain" id="sl-undo-sheet" aria-label="Undo" ${SL.history.canUndo ? '' : 'disabled'} style="color:var(--s-ink)">${'<svg class="i" viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/></svg>'}</button>`;
  }
  function renderPeek() {
    if (ui.layout !== 'sheet') { $('sl-peek').innerHTML = ''; return; }
    const hero = visibleControls().find(c => isHero(c) && c.type !== 'enum');
    $('sl-peek').innerHTML = (hero ? rowHTML(hero, { idPrefix: 'sl-p-' }) : '') + (prefs.pulled ? '' : '<div class="peekhint">Pull up for more controls</div>'); /* critique 37 */
    updateFills();
  }
  function setDetent(d) { if (d !== 'peek' && !prefs.pulled) { prefs.pulled = true; savePrefs(); const h = Doc.querySelector('#sl-peek .peekhint'); if (h) h.remove(); } ui.detent = d; app.dataset.detent = d; app.style.setProperty('--sheet-h', sheetH() + 'px'); renderSheetTabs(); if (d !== 'peek') renderDock(); setTimeout(() => { emitSafeRect(); renderChart(); }, 450); if (SL.scene && SL.scene.setPaused) try { SL.scene.setPaused(d === 'full'); } catch (e) { /* ignore */ } }

  /* ------------------------------------------------------------------ engine bar */
  let shown = { thrust: null, tsfc: null, t4: null }, countAnim = null, whyTimer = null, whyChain = null;
  function renderEngineBar() {
    const res = R(), E = res && res.ok && res.engine ? res.engine : null, failed = res && !res.ok;
    const presetSrc = !E && !(lastGood && lastGood.engine) && res && res.presetEngine ? res.presetEngine : null;
    const src = E || (lastGood && lastGood.engine) || presetSrc;
    const base = deltaRef(), BE = base && base.engine;
    const stale = res && res.engineStale && !failed;
    const html = D.ENGINE_READOUTS.map(rd => {
      const v = src ? (rd.key === 'thrust' ? src.thrust : rd.key === 'tsfc' ? src.tsfc : src.t4) : null;
      const bv = BE ? (rd.key === 'thrust' ? BE.thrust : rd.key === 'tsfc' ? BE.tsfc : BE.t4) : null;
      const rs = res && res.range && res.range['engine.' + rd.key];
      const val = fin(shown[rd.key]) && countAnim ? shown[rd.key] : v;
      const t = fin(val) ? ENG_FMT[rd.key](val) : '–';
      const dl = !failed && fin(v) && fin(bv) ? deltaChip(v, bv, 'pct') : '';
      const lab = ui.layout === 'sheet' ? rd.short : rd.label;
      return `<button class="er${stale ? ' updating' : ''}${failed ? ' stale' : ''}${rs ? ' st-' + rs.state : ''}" id="sl-r-${rd.key}" data-er="${rd.key}" aria-label="${esc(rd.label)}, ${esc(t)} ${rd.words}${dl ? ', ' + dl.replace(/.*aria-label="([^"]*)".*/s, '$1') : ''}${stale ? ', updating' : ''}, more information">
        <span class="er-v"><span class="mono">${rs && rs.state === 'out' ? '≈' : ''}${esc(t)}</span><span class="er-u">${esc(rd.unit)}</span></span>
        <span class="er-l">${esc(lab)}${stale ? ' · updating' : ''}${dl}</span></button>`;
    }).join('');
    const nW = res && res.warnings ? res.warnings.length : 0, nPhys = res && res.warnings ? res.warnings.filter(w => w.kind === 'physics').length : 0;
    const warnLbl = nW ? `${nW} ${nPhys ? 'warning' : 'model note'}${nW === 1 ? '' : 's'}` : '';
    const warn = nW ? `<button class="pill warn-ib" id="sl-warn" aria-label="${warnLbl}, ${nPhys} physical">${icon(nPhys ? 'warn' : 'unsure', 's20')}<span class="lbl">${ui.layout === 'sheet' ? '' : esc(warnLbl)}</span>${ui.layout === 'sheet' ? `<span class="n mono">${nW}</span>` : ''}</button>` : '';
    const mAns = (res && res.modelAnswer) || { chip: D.MODELS.cycle.chip, fallback: false }, cycOut = res && res.range && Object.keys(res.range).some(k => k.startsWith('engine.') && res.range[k].state === 'out');
    const right = `<div class="er-right">${whyChain ? `<button class="why" id="sl-why">Why did this change?</button>` : ''}${warn}<button class="pill" id="sl-cond" aria-haspopup="dialog">${esc(condName(st.design.cond))}</button>${ui.layout === 'dock' ? `<button class="chip" id="sl-model-engine" aria-label="Model card: ${esc(mAns.chip)}${mAns.fallback ? '. ' + esc(mAns.reason || '') : ''}" title="${esc(mAns.fallback ? (mAns.reason || '') : '')}">${cycOut ? 'Model: outside range' : 'Model: ' + esc(mAns.chip)}${cycOut || mAns.fallback ? '<i class="amber" aria-hidden="true"></i>' : ''}</button><button class="link" id="sl-numbers-link" style="font-size:14px">All engine numbers</button>` : ''}</div>`;
    /* phone: the warnings button sits at the right end of the strip row, so the strip gives it room */
    if (app.classList.contains('has-warn') !== !!nW || app.classList.contains('warn-wide') !== nW > 9) { app.classList.toggle('has-warn', !!nW); app.classList.toggle('warn-wide', nW > 9); /* two digits: a wider button */ if (ui.layout === 'sheet') requestAnimationFrame(renderStrip); }
    $('sl-engine-readout').innerHTML = (failed ? `<div style="display:flex;flex-direction:column"><span class="lastrun">${esc(presetSrc ? (D.COPY.presetRunning || 'Preset (your design will not run)') : D.COPY.lastRunning)}</span><div style="display:flex;gap:28px">${html}</div></div>` : html) + right;
    const rigNote = ui.workbench === 'blade' && st.design.rig.blade.linked === false ? D.COPY.rigNote : ui.workbench === 'comb' && st.design.rig.comb.linked === false ? 'Rig test. Engine numbers show this combustor at the engine\'s own operating point.' : '';
    $('sl-rig-note').hidden = !rigNote; $('sl-rig-note').textContent = rigNote;
  }
  function condName(c) {
    for (const k of D.CONDITIONS) if (Math.abs(k.cond.alt - c.alt) < 1 && Math.abs(k.cond.M - c.M) < 0.001 && Math.abs((c.dT || 0)) < 0.01) return k.name + (c.throttle < 0.995 ? ` · ${Math.round(c.throttle * 100)} %` : '');
    return `Custom: Mach ${nf(c.M, 2)}, ${nf(c.alt / 1000, 1)} km${c.throttle < 0.995 ? `, ${Math.round(c.throttle * 100)} %` : ''}`;
  }
  /* readouts count to new values (600 ms ease-out) on commit; instant while dragging */
  function countTo(prevE, nextE) {
    if (!prevE || !nextE || RM() || dragging) { shown = { thrust: null, tsfc: null, t4: null }; countAnim = null; return; }
    const from = { thrust: prevE.thrust, tsfc: prevE.tsfc, t4: prevE.t4 }, to = { thrust: nextE.thrust, tsfc: nextE.tsfc, t4: nextE.t4 }, t0 = now();
    if (countAnim) cancelAnimationFrame(countAnim);
    const step = () => {
      const k = clamp((now() - t0) / 600, 0, 1), e = 1 - Math.pow(1 - k, 3);
      for (const key of Object.keys(to)) shown[key] = from[key] + (to[key] - from[key]) * e;
      for (const key of Object.keys(to)) { const el = Doc.querySelector(`#sl-r-${key} .mono`); if (el && fin(shown[key])) el.textContent = ENG_FMT[key](shown[key]); }
      if (k < 1) countAnim = requestAnimationFrame(step); else { countAnim = null; shown = { thrust: null, tsfc: null, t4: null }; renderEngineBar(); }
    };
    countAnim = requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------ the engine strip (SVG) */
  const SVGNS = 'http://www.w3.org/2000/svg';
  /* The engine strip: a readable half-section of the current engine (critique 9). Drawn in the zone coordinates of
     D.STRIP (so taps, the ripple and the zone deltas line up) with radial proportions from the architecture: a big fan
     and a small core for an airliner, a slim tube for a turbojet, a radial impeller bulge for a centrifugal compressor,
     a long jet pipe and petal nozzle for an afterburner. Gas is tinted by the live station temperatures. */
  function stripGeom() {
    const sheet = ui.layout === 'sheet', h = sheet ? 56 : 72, a = st.design.arch, fanless = !(a.bpr > 0.05);
    const cy = h - 3, R = h - 6;
    const rc = fanless ? 0.62 : Math.max(0.5, clamp(1.1 / Math.sqrt(1 + a.bpr) + 0.1, 0.32, 0.86) * 0.86);
    return { h, cy, R, rc, fanless, labels: !sheet, total: sheet ? h + 4 : h + 24, coreH: R * rc, gasY: cy - R * rc * 0.62 };
  }
  function renderStrip() {
    const svg = $('sl-strip'), wrap = $('sl-strip-wrap'); const w = Math.max(200, wrap.clientWidth || 600);
    const SG = stripGeom(), h = SG.h, cy = SG.cy, RR = SG.R, rc = SG.rc, fanless = SG.fanless, lerp = (p, q, t) => p + (q - p) * t;
    svg.setAttribute('viewBox', `0 0 ${w} ${SG.total}`);
    const d = st.design, a = d.arch, res = R() && R().engine ? R() : lastGood, E = res && res.engine;
    const failed = !!(R() && R().ok === false);
    const zx = id => { const z = D.STRIP.zones.find(z => z.id === id); return [z.x0 * w, z.x1 * w]; };
    const [ix0, ix1] = zx('inlet'), [fx0, fx1] = zx('fan'), [cx0, cx1] = zx('comp'), [bx0, bx1] = zx('comb'), [tx0, tx1] = zx('turb'), [nx0, nx1] = zx('nozzle');
    const Y = r => cy - RR * r, L = (x0, x1, t) => x0 + (x1 - x0) * t;
    const P = pts => pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const cd = d.nozzle.type === 'cd', ramp = d.inlet.type !== 'pitot', mixed = !fanless && a.exhaust === 'mixed', ab = !!a.afterburner;
    const centrif = a.hpcType === 'centrifugal', cans = /can/.test(String(d.comb.layout)), geared = !!a.geared && !fanless;
    const bpr = a.bpr;
    let g = '';
    const stops = E && E.stations.length ? E.stations.map(s => `<stop offset="${clamp(s.x, 0, 1)}" stop-color="${CH ? CH.tempColor(s.T) : '#8fd0ff'}"/>`).join('') : '<stop offset="0" stop-color="#3f9cff"/><stop offset="1" stop-color="#ff9a3c"/>';
    g += `<defs><linearGradient id="slg" x1="0" x2="${w}" y1="0" y2="0" gradientUnits="userSpaceOnUse">${stops}</linearGradient></defs>`;
    /* the core gas path: casing (outer wall) and hub (inner wall) as radii along x */
    const c0 = fanless ? rc : rc, cxS = fanless ? ix1 : fx1;     // where the core starts
    const casing = [], hub = [];
    const pushC = (x, rCas, rHub) => { casing.push([x, Y(rCas)]); hub.push([x, Y(rHub)]); };
    if (fanless) { pushC(ix0 + 4, c0 * 0.92, 0.0); pushC(ix1, c0, c0 * 0.3); pushC(fx1, c0, c0 * 0.32); }
    else pushC(fx1, c0, c0 * 0.36);
    if (centrif) {
      /* one radial impeller: the casing sweeps out to a big radius, then turns back into the combustor */
      const rImp = fanless ? 0.97 : Math.min(0.98, c0 * 1.5);
      pushC(L(cx0, cx1, 0.25), c0 * 0.98, c0 * 0.46); pushC(L(cx0, cx1, 0.55), rImp * 0.9, c0 * 0.5); pushC(L(cx0, cx1, 0.75), rImp, c0 * 0.78); pushC(cx1, rImp * 0.86, c0 * 0.62);
    } else {
      for (let i = 1; i <= 6; i++) { const t = i / 6; pushC(L(cx0, cx1, t), c0 * (1 - 0.2 * t), c0 * (0.36 + 0.2 * t)); }
    }
    const rCb = centrif ? Math.max(c0 * 0.86, 0.72) : c0 * 0.86;
    pushC(L(bx0, bx1, 0.15), rCb * 1.04, c0 * 0.42); pushC(L(bx0, bx1, 0.85), rCb * 1.04, c0 * 0.42); pushC(bx1, rCb, c0 * 0.46);
    for (let i = 1; i <= 4; i++) { const t = i / 4; pushC(L(tx0, tx1, t), lerp(c0 * 0.84, c0 * 1.0, t), lerp(c0 * 0.46, c0 * 0.3, t)); }
    const rT = c0 * 1.0, hubEnd = c0 * 0.3;
    /* exhaust: plug for a separate-flow turbofan, open pipe otherwise; afterburner = long straight pipe, petal nozzle */
    const plug = !fanless && !mixed && !ab && !cd;
    let rThroat, rExit;
    if (plug) { rThroat = c0 * 0.72; pushC(L(nx0, nx1, 0.55), rThroat, hubEnd * 0.45); pushC(L(nx0, nx1, 0.8), rThroat * 0.98, 0.02); }
    else if (ab) { const rP = Math.max(rT, mixed ? c0 * 1.02 : rT); pushC(L(nx0, nx1, 0.12), rP, hubEnd * 0.4); pushC(L(nx0, nx1, 0.2), rP, 0); pushC(L(nx0, nx1, 0.72), rP, 0); rThroat = rP * 0.78; rExit = cd ? rP * 0.94 : rThroat; pushC(L(nx0, nx1, 0.84), rThroat, 0); pushC(nx1 - 2, rExit, 0); }
    else { rThroat = rT * (cd ? 0.7 : 0.78); rExit = cd ? rT * 0.86 : rThroat; pushC(L(nx0, nx1, 0.2), rT * 0.98, hubEnd * 0.3); pushC(L(nx0, nx1, 0.32), rT * 0.94, 0); pushC(L(nx0, nx1, cd ? 0.6 : 0.85), rThroat, 0); if (cd) pushC(nx1 - 2, rExit, 0); }
    /* nacelle and bypass duct */
    if (!fanless) {
      const rFan = 0.9, rNi = 0.92, rNo = 1.0;
      const xB = mixed ? L(nx0, nx1, ab ? 0.12 : 0.35) : L(cx0, cx1, bpr > 4 ? 0.55 : 0.85);
      const cowlAt = x => { let k = 1; while (k < casing.length - 1 && casing[k][0] < x) k++; const p = casing[k - 1], q = casing[k], f = clamp((x - p[0]) / ((q[0] - p[0]) || 1), 0, 1); return p[1] + (q[1] - p[1]) * f - 3; };
      const rExitB = mixed ? c0 * 1.06 : Math.min(rNi * 0.96, rc + (rNi - rc) * 0.7);
      const nacIn = [[ix0 + 3, Y(rNi * 0.94)], [fx0, Y(rNi * 0.98)], [fx1, Y(rNi)], [L(fx1, xB, 0.4), Y(rNi * 0.99)], [xB, Y(rExitB)]];
      const nacOut = [[xB, Y(rExitB + 0.08)], [L(fx1, xB, 0.5), Y(rNo)], [fx0, Y(rNo)], [ix0 + 8, Y(rNo * 0.99)], [ix0, Y(rNi * 0.97)]];
      /* bypass air */
      const coreTop = []; for (let i = 0; i <= 10; i++) { const x = L(fx1, xB, i / 10); coreTop.push([x, cowlAt(x) - (mixed ? 0 : 2)]); }
      const byp = [[fx0, Y(rNi)], [fx1, Y(rNi)]].concat(nacIn.slice(3), coreTop.slice().reverse(), [[fx1, Y(c0 + 0.02)], [fx0, Y(rFan * 0.36)]]);
      g += `<path d="${P(byp)} Z" fill="#3f9cff" fill-opacity="${failed ? 0.1 : 0.3}"/>`;
      g += `<path d="${P(nacIn.concat(nacOut))} Z" fill="#5d646d" fill-opacity=".85" stroke="var(--ink-2)" stroke-width="1"/>`;
      /* core cowl over the compressor (the splitter lip) */
      g += `<path d="${P(coreTop)}" fill="none" stroke="var(--ink-2)" stroke-width="1"/>`;
      /* fan blade and outlet guide vanes */
      const fb = L(fx0, fx1, 0.32);
      g += `<path d="M ${fb} ${Y(rFan * 0.36)} L ${fb + 3} ${Y(rFan * 0.98)} L ${fb + 11} ${Y(rFan * 0.98)} L ${fb + 8} ${Y(rFan * 0.36)} Z" fill="#aeb6c0"/>`;
      const og = L(fx0, fx1, 0.8);
      g += `<line x1="${og}" y1="${Y(c0 + 0.04)}" x2="${og + 3}" y2="${Y(rNi * 0.99)}" stroke="var(--ink-2)" stroke-width="2"/>`;
      /* spinner */
      g += `<path d="M ${fx0 - 2} ${cy} Q ${fx0 - 1} ${Y(rFan * 0.3)} ${fb} ${Y(rFan * 0.36)} L ${fx1} ${Y(c0 * 0.5)} L ${fx1} ${cy} Z" fill="#2a3038" stroke="var(--ink-3)"/>`;
      if (geared) g += `<rect x="${fx1 - 4}" y="${Y(c0 * 0.46)}" width="14" height="${(RR * c0 * 0.3).toFixed(1)}" rx="3" fill="#b08d57" fill-opacity=".8"/>`;
    } else {
      /* turbojet intake lip and bullet */
      g += `<path d="M ${ix0} ${Y(c0 * 1.06)} L ${ix0 + 8} ${Y(c0 * 1.1)} L ${fx1} ${Y(c0 + 0.06)} L ${fx1} ${Y(c0)} L ${ix0 + 4} ${Y(c0 * 0.96)} Z" fill="#5d646d" stroke="var(--ink-2)"/>`;
    }
    if (ramp) {
      /* a two-dimensional intake: sharp lip and a ramp angled into the flow */
      const top = fanless ? c0 * 1.1 : 0.99;
      const rx = L(ix0, ix1, 0.62);
      g += `<path d="M ${ix0} ${Y(top * 0.96)} L ${ix1} ${Y(top)} L ${ix1} ${Y(top * 0.9)} L ${rx} ${Y(top * 0.76)} Z" fill="#8f969e" stroke="var(--ink-2)" stroke-linejoin="round"/>`;
    }
    /* the core gas path, filled by temperature */
    const core = P(casing.concat(hub.slice().reverse())) + ' Z';
    g += `<path d="${core}" fill="url(#slg)" fill-opacity="${failed ? 0.18 : 0.55}"/>`;
    /* metal: casing wall and the rotor drum (hub down to the axis) */
    g += `<path d="${P(casing)}" fill="none" stroke="var(--ink-2)" stroke-width="1.25"/>`;
    g += `<path d="${P(hub)} L ${hub[hub.length - 1][0]} ${cy} L ${hub[0][0]} ${cy} Z" fill="#2a3038" stroke="var(--ink-3)" stroke-width="1"/>`;
    const lerpY = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const p = pts[i - 1], q = pts[i], f = (x - p[0]) / ((q[0] - p[0]) || 1); return p[1] + (q[1] - p[1]) * f; } return pts[pts.length - 1][1]; };
    const blade = (x, col, op) => `<line x1="${x.toFixed(1)}" y1="${(lerpY(hub, x) - 0.5).toFixed(1)}" x2="${(x + 1.5).toFixed(1)}" y2="${(lerpY(casing, x) + 0.5).toFixed(1)}" stroke="${col}" stroke-opacity="${op}" stroke-width="1.6"/>`;
    /* compressor stages (an impeller is drawn as a solid sweep) */
    const nC = (a.spools === 3 ? a.stages.ipc : a.stages.lpc) + a.stages.hpc;
    if (centrif) {
      const x0 = L(cx0, cx1, 0.3), x1 = L(cx0, cx1, 0.78);
      g += `<path d="M ${x0} ${lerpY(hub, x0)} Q ${L(x0, x1, 0.75)} ${lerpY(hub, x0)} ${x1} ${lerpY(casing, x1) + 2} L ${x1 - 3} ${lerpY(casing, x1) + 2} Q ${L(x0, x1, 0.55)} ${lerpY(casing, x0) + 2} ${x0} ${lerpY(casing, x0) + 1} Z" fill="#aeb6c0" fill-opacity=".9"/>`;
      const nAx = Math.max(0, nC - 1); for (let i = 0; i < nAx; i++) g += blade(L(cx0, x0, (i + 0.5) / nAx), '#c9ced4', 0.8);
    } else for (let i = 0; i < nC; i++) g += blade(cx0 + (i + 0.5) / nC * (cx1 - cx0) - 1, '#c9ced4', 0.75);
    /* combustor: one annular liner, or separate cans */
    const lt = Y(rCb * 0.92), lb = Y(c0 * 0.52), lw = bx1 - bx0 - 10;
    if (cans) { g += `<rect x="${bx0 + 5}" y="${(lt - 3).toFixed(1)}" width="${lw.toFixed(1)}" height="${(lb - lt + 6).toFixed(1)}" rx="${((lb - lt + 6) / 2).toFixed(1)}" fill="#ff7a2e" fill-opacity="${failed ? 0 : 0.28}" stroke="var(--ink-2)"/><line x1="${bx0 + 5 + lw * 0.5}" y1="${(lt - 3).toFixed(1)}" x2="${bx0 + 5 + lw * 0.5}" y2="${(lb + 3).toFixed(1)}" stroke="var(--ink-3)" stroke-dasharray="2 2"/>`; }
    else g += `<rect x="${bx0 + 5}" y="${lt.toFixed(1)}" width="${lw.toFixed(1)}" height="${(lb - lt).toFixed(1)}" rx="${((lb - lt) / 2).toFixed(1)}" fill="#ff7a2e" fill-opacity="${failed ? 0 : 0.5}" stroke="var(--ink-2)"/>`;
    /* turbine stages */
    const nT = a.stages.hpt + (a.spools === 3 ? a.stages.ipt : 0) + a.stages.lpt;
    for (let i = 0; i < nT; i++) g += blade(tx0 + (i + 0.5) / Math.max(1, nT) * (tx1 - tx0) - 1, '#d8b9a2', 0.8);
    /* afterburner flame holders */
    if (ab) { [0.3, 0.38].forEach((t, k) => { const x = L(nx0, nx1, t), r = Y(c0 * (k ? 0.35 : 0.62)); g += `<path d="M ${x} ${r - 4} L ${x + 5} ${r} L ${x} ${r + 4}" fill="none" stroke="var(--ink-2)" stroke-width="1.2"/>`; }); }
    /* nozzle wall over the exhaust */
    /* shafts under the gas path, in the house spool colours */
    const sp = [['#7fb2ff', fanless ? cx0 : fx0 + 6, tx1 - 2], ['#ffb14a', L(cx0, cx1, centrif ? 0.3 : 0.4), L(tx0, tx1, 0.35)]];
    if (a.spools === 3) sp.splice(1, 0, ['#c9ced4', cx0, L(tx0, tx1, 0.6)]);
    if (a.spools === 1) { sp.length = 1; sp[0][1] = cx0; sp[0][2] = L(tx0, tx1, 0.5); }
    sp.forEach((s, i) => { g += `<line x1="${s[1]}" y1="${cy - 2 - i * 3}" x2="${s[2]}" y2="${cy - 2 - i * 3}" stroke="${s[0]}" stroke-width="2" stroke-linecap="round" opacity=".9"/>`; });
    g += `<line x1="${fanless ? ix0 : fx0}" y1="${cy + 0.5}" x2="${nx1}" y2="${cy + 0.5}" stroke="var(--ink-3)" stroke-dasharray="6 3 1 3" stroke-width="1"/>`;
    g += `<g id="sl-pulse"></g>`;
    const active = ui.workbench === 'engine' ? 'engine' : ui.workbench === 'comb' ? 'comb' : ui.part;
    /* hit areas: a zone's hit rect is exactly its drawn span, at full height, so a tap on a drawn part always selects that part.
       On a phone some parts are drawn narrower than 44 px; alignment wins over width there, and the workbench tabs reach every
       part with a full-size target. The two end zones also take the empty margin beside the strip (never another target). */
    const padR = ui.layout === 'sheet' && app.classList.contains('has-warn') ? 0 : 10;
    const hits = D.STRIP.zones.map(z => { const l = z.x0 === 0 ? -10 : z.x0 * w, r = z.x1 === 1 ? w + padR : z.x1 * w; return [l, r - l]; });
    for (const [zi, z] of D.STRIP.zones.entries()) {
      const x0 = z.x0 * w, x1 = z.x1 * w, on = z.id === active, none = z.id === 'fan' && fanless, [hx, hw] = hits[zi];
      const lab = SG.labels && z.id !== 'engine' ? `<text class="zlabel${on ? ' on' : ''}${none ? ' none' : ''}" x="${((x0 + x1) / 2).toFixed(1)}" y="${h + 19}" text-anchor="middle">${esc(none ? 'No fan' : z.label)}</text>` : '';
      g += `<g class="zone" role="button" tabindex="0" data-zone="${z.id}" aria-label="${z.id === 'engine' ? 'Open the Engine bench' : 'Edit the ' + z.label.toLowerCase()}${on ? ', selected' : ''}"><title>${esc(z.label)}</title>${on ? `<rect x="${x0}" y="0" width="${x1 - x0}" height="${h}" rx="6" fill="#ffffff" fill-opacity=".07" pointer-events="none"/>` : ''}<rect class="zhit" x="${hx.toFixed(1)}" y="${Math.min(0, SG.total - 44)}" width="${hw.toFixed(1)}" height="${Math.max(44, SG.total)}" fill="transparent"/>${on && z.id !== 'engine' ? `<line x1="${x0 + 3}" y1="${h + 2}" x2="${x1 - 3}" y2="${h + 2}" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" pointer-events="none"/>` : ''}${lab}${z.id === 'engine' ? `<path d="M ${x0 + 10} ${cy - 30} l 8 9 l -8 9" stroke="${on ? 'var(--ink)' : 'var(--ink-2)'}" fill="none" stroke-width="${on ? 2 : 1.5}"/>` : ''}</g>`;
    }
    g += `<g id="sl-zdeltas"></g>`;
    svg.innerHTML = g;
  }
  /* ripple: pulse from the edited zone to the nozzle (and upstream first if needed), then zone deltas */
  function ripple(paths, prev, next) {
    if (!prev || !next || !prev.engine || !next.engine) return;
    const moved = ['thrust', 'tsfc', 't4'].some(k => Math.abs(next.engine[k] / prev.engine[k] - 1) >= 0.001);
    if (!moved) return;
    const zone = zoneOfPaths(paths), w = $('sl-strip-wrap').clientWidth, SG = stripGeom(), h = SG.h, cy = SG.gasY + 1;
    const z = D.STRIP.zones.find(q => q.id === zone) || D.STRIP.zones[1];
    const startX = (z.x0 + z.x1) / 2 * w, endX = D.STRIP.zones.find(q => q.id === 'nozzle').x1 * w;
    const g = $('sl-pulse'); if (!g) return;
    if (RM()) {
      g.innerHTML = `<line x1="${z.x0 * w}" y1="${h + 3}" x2="${endX}" y2="${h + 3}" stroke="var(--ink)" stroke-width="2" opacity="0.8"><animate attributeName="opacity" from="0.8" to="0" dur="1s" fill="freeze"/></line>`;
    } else {
      const upstream = zone === 'nozzle' || zone === 'turb';
      const run = (x0, x1, dur, then) => { const t0 = now(); const el = Doc.createElementNS(SVGNS, 'line'); el.setAttribute('y1', cy - 1); el.setAttribute('y2', cy - 1); el.setAttribute('stroke', '#fff6e6'); el.setAttribute('stroke-width', '2'); el.setAttribute('stroke-linecap', 'round'); g.appendChild(el);
        const step = () => { const k = clamp((now() - t0) / dur, 0, 1), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, x = x0 + (x1 - x0) * e; el.setAttribute('x1', x - 14 * Math.sign(x1 - x0)); el.setAttribute('x2', x); el.setAttribute('opacity', String(1 - Math.max(0, k - 0.8) * 5)); if (k < 1) requestAnimationFrame(step); else { el.remove(); if (then) then(); } }; requestAnimationFrame(step); };
      if (upstream) run(startX, D.STRIP.zones[1].x0 * w, 450, () => run(D.STRIP.zones[1].x0 * w, endX, 600)); else run(startX, endX, 600);
    }
    zoneDeltas(prev, next, w, h);
  }
  function zoneOfPaths(paths) {
    const p = (paths || [])[0] || '';
    if (p.startsWith('rows.fan')) return 'fan'; if (p.startsWith('rows.comp')) return 'comp'; if (p.startsWith('rows.turb') || p === 'arch.stages.hpt') return 'turb';
    if (p.startsWith('inlet')) return 'inlet'; if (p.startsWith('nozzle')) return 'nozzle'; if (p.startsWith('comb')) return 'comb';
    if (ui.workbench === 'engine') return 'fan';
    return ui.workbench === 'comb' ? 'comb' : ui.workbench === 'duct' ? ui.part : ui.part;
  }
  function zoneDeltas(prev, next, w, h) {
    const g = $('sl-zdeltas'); if (!g || ui.layout === 'sheet') return;
    const pe = prev.engine, ne = next.engine, out = [];
    const tAt = (E, id) => { const s = E.stations.find(q => q.id === id); return s ? s.T : null; };
    const add = (zone, mag, text) => { if (Math.abs(mag) > 0) out.push({ zone, mag: Math.abs(mag), text }); };
    if (prev.parts.fan && next.parts.fan) { const d = next.parts.fan.pr - prev.parts.fan.pr; if (Math.abs(d) >= 0.005) add('fan', Math.abs(d) / prev.parts.fan.pr, `PR ${d > 0 ? '+' : '−'}${nf(Math.abs(d), 2)}`); }
    const d3 = (tAt(ne, '3') || 0) - (tAt(pe, '3') || 0); if (Math.abs(d3) >= 2) add('comp', Math.abs(d3) / 600, `${d3 > 0 ? '+' : '−'}${Math.round(Math.abs(d3))} °C`);
    const d4 = ne.t4 - pe.t4; if (Math.abs(d4) >= 2) add('comb', Math.abs(d4) / 1400, `${d4 > 0 ? '+' : '−'}${Math.round(Math.abs(d4))} °C`);
    const de = ne.egt - pe.egt; if (Math.abs(de) >= 2) add('turb', Math.abs(de) / 900, `${de > 0 ? '+' : '−'}${Math.round(Math.abs(de))} °C`);
    if (fin(ne.airflow) && fin(pe.airflow)) { const df = (ne.airflow / pe.airflow - 1) * 100; if (Math.abs(df) >= 0.5) add('inlet', Math.abs(df) / 100, `${df > 0 ? '+' : '−'}${nf(Math.abs(df), 0)} % flow`); }
    if (fin(ne.vj) && fin(pe.vj)) { const dv = ne.vj - pe.vj; if (Math.abs(dv) >= 2) add('nozzle', Math.abs(dv) / 500, `${dv > 0 ? '+' : '−'}${Math.round(Math.abs(dv))} m/s`); }
    out.sort((a, b) => b.mag - a.mag);
    const order = D.STRIP.zones.map(z => z.id), keep = [];
    for (const o of out) { if (keep.length >= 3) break; const i = order.indexOf(o.zone); if (keep.some(k => Math.abs(order.indexOf(k.zone) - i) <= 1)) continue; keep.push(o); }
    g.innerHTML = keep.map(k => { const z = D.STRIP.zones.find(q => q.id === k.zone); const x = clamp((z.x0 + z.x1) / 2 * w, 40, w - 40); return `<text class="zdelta" x="${x}" y="-6" text-anchor="middle">${esc(k.text)}</text>`; }).join('');
    clearTimeout(zoneDeltas.t); zoneDeltas.t = setTimeout(() => { if ($('sl-zdeltas')) $('sl-zdeltas').innerHTML = ''; }, 2500);
  }

  /* ------------------------------------------------------------------ "Why did this change?" (DESIGN 2.4) */
  function buildChain(prev, next) {
    if (next.chain && next.chain.length) return next.chain;
    /* numbers: the cause chain comes from the physics adapter (control -> mechanism -> numbers -> result) */
    if (SL.physics && SL.physics.whyChain) { try { const c = SL.physics.whyChain(prev, next, lastCommitPaths); if (c && c.length) return c; } catch (e) { /* fall back to the list below */ } }
    if (!prev || !next || !prev.engine || !next.engine) return null;
    const T = D.CHAIN, steps = [], pe = prev.engine, ne = next.engine;
    const pct = (a, b) => (a / b - 1) * 100;
    const fill = (tpl, v, more) => tpl.replace('{dir}', v > 0 ? 'rose' : 'fell').replace('{abs}', nf(Math.abs(v), Math.abs(v) >= 10 ? 0 : 1)).replace('{hotter}', v > 0 ? 'hotter' : 'cooler').replace('{more}', (more == null ? v > 0 : more) ? 'more' : 'less');
    const cand = [];
    const pf = prev.parts, nfp = next.parts;
    if (pf.inlet && nfp.inlet) { const d = (nfp.inlet.recovery - pf.inlet.recovery) * 100; if (Math.abs(d) >= 0.1) cand.push({ o: 0, m: Math.abs(d) / 2, s: fill(T.inletRec, d) }); }
    if (pf.fan && nfp.fan) { const d = (nfp.fan.eta - pf.fan.eta) * 100; if (Math.abs(d) >= 0.1) cand.push({ o: 1, m: Math.abs(d), s: fill(T.fanEta, d) }); const dp = nfp.fan.pr - pf.fan.pr; if (Math.abs(dp) >= 0.005) cand.push({ o: 1.1, m: Math.abs(dp) * 40, s: fill(T.fanPr, dp).replace(/(\d[\d.,]*)/, m => nf(Math.abs(dp), 2)) }); }
    if (pf.comp && nfp.comp && fin(nfp.comp.eta) && fin(pf.comp.eta)) { const d = (nfp.comp.eta - pf.comp.eta) * 100; if (Math.abs(d) >= 0.1) cand.push({ o: 2, m: Math.abs(d), s: fill(T.compEta, d) }); }
    if (fin(pe.opr) && fin(ne.opr)) { const d = ne.opr - pe.opr; if (Math.abs(d) >= 0.2) cand.push({ o: 2.5, m: Math.abs(d) / pe.opr * 50, s: T.opr.replace('{dir}', d > 0 ? 'rose' : 'fell').replace('{abs}', nf(Math.abs(d), 1)) }); }
    const d3 = ne.t3 - pe.t3; if (Math.abs(d3) >= 3) cand.push({ o: 3, m: Math.abs(d3) / 20, s: fill(T.t3, d3) });
    if (pf.comb && nfp.comb) { const d = (nfp.comb.eta - pf.comb.eta) * 100; if (Math.abs(d) >= 0.05) cand.push({ o: 4, m: Math.abs(d) * 4, s: fill(T.combEta, d) }); }
    const d4 = ne.t4 - pe.t4; if (Math.abs(d4) >= 3) cand.push({ o: 4.5, m: Math.abs(d4) / 20, s: fill(T.t4, d4) });
    const de = ne.egt - pe.egt; if (Math.abs(de) >= 3) cand.push({ o: 5, m: Math.abs(de) / 20, s: fill(T.egt, de) });
    if (pf.nozzle && nfp.nozzle) { const d = (nfp.nozzle.cfg - pf.nozzle.cfg) * 100; if (Math.abs(d) >= 0.1) cand.push({ o: 6, m: Math.abs(d) * 2, s: fill(T.cfg, d) }); }
    if (fin(ne.airflow) && fin(pe.airflow)) { const d = pct(ne.airflow, pe.airflow); if (Math.abs(d) >= 0.3) cand.push({ o: 0.5, m: Math.abs(d), s: fill(T.flow, d) }); }
    if (fin(ne.fuelFlow) && fin(pe.fuelFlow)) { const d = pct(ne.fuelFlow, pe.fuelFlow); if (Math.abs(d) >= 0.3) cand.push({ o: 6.5, m: Math.abs(d) * 0.8, s: fill(T.fuel, d) }); }
    cand.sort((a, b) => b.m - a.m);
    const top = cand.slice(0, 3).sort((a, b) => a.o - b.o);
    const dt = pct(ne.thrust, pe.thrust), ds = pct(ne.tsfc, pe.tsfc);
    for (const c of top) steps.push(c.s);
    const end = Math.abs(dt) >= Math.abs(ds) ? fill(T.thrust, dt) : fill(T.tsfc, ds);
    steps.push(end);
    if (!steps.length) return null;
    steps[0] = steps[0][0].toUpperCase() + steps[0].slice(1);
    return steps;
  }

  /* ------------------------------------------------------------------ caption: intro / explore / mission / failed */
  let introStep = 'start', introBase = null, analogyShown = true, introIdleTimer = null, introLive = false;
  const mScratch = {};
  function setPrimaryShown(on) { app.classList.toggle('has-primary', !!on); }
  function renderCaption() {
    const eb = $('sl-caption-eyebrow'), ti = $('sl-caption-title'), bo = $('sl-caption-body'), an = $('sl-caption-analogy'), anl = $('sl-caption-analogy-l'), ac = $('sl-caption-action'), mi = $('sl-mission');
    const res = R(), C = D.COPY;
    mi.hidden = true; bo.hidden = true; ac.innerHTML = ''; setPrimaryShown(false);
    const lvlPill = `<button class="levelpill" data-open="level" aria-label="Level: ${D.LEVELS[ui.level - 1].name}. Change level">${levelDots(ui.level)}${esc(D.LEVELS[ui.level - 1].name)}</button>`;
    app.dataset.mode = ui.mode;
    if (ui.mode === 'failed' || (res && res.ok === false && ui.mode !== 'intro')) {
      eb.innerHTML = esc(benchName()); ti.textContent = C.failTitle; bo.hidden = false; bo.textContent = (res && res.fail && res.fail.text) || C.failThrow;
      an.hidden = anl.hidden = true;
      ac.innerHTML = `<button class="primary" id="sl-fail-undo">${esc(C.failUndo)}</button><button class="link" id="sl-fail-show">${esc(C.failShow)}</button>`; setPrimaryShown(true);
      return;
    }
    if (ui.mode === 'intro') {
      eb.innerHTML = `${esc(C.intro.eyebrow)}`;
      an.hidden = anl.hidden = false;
      if (introStep === 'start') { ti.textContent = C.intro.title; an.textContent = C.intro.analogy; ac.innerHTML = `<button class="link" id="sl-intro-skip" style="font-size:14px;color:var(--ink-2)">${esc(C.intro.skip)}</button>`; }
      else if (introStep === 'stalled') {
        ti.textContent = C.intro.stallTitle; bo.hidden = false; an.hidden = anl.hidden = true;
        const drop = introDrop(); bo.textContent = res && res.ok === false ? C.intro.stallBodyFail : C.intro.stallBody.replace('{dropPct}', drop);
        ac.innerHTML = `<button class="primary" id="sl-intro-fix">${esc(C.intro.fixAction)}</button>`; setPrimaryShown(true);
      } else if (introStep === 'flat') {
        ti.textContent = C.intro.title; bo.hidden = false; bo.textContent = C.intro.flatBody.replace('{dropPct}', introDrop()); an.textContent = C.intro.analogy;
        ac.innerHTML = `<button class="link" id="sl-intro-skip" style="font-size:14px;color:var(--ink-2)">${esc(C.intro.skip)}</button>`;
      } else if (introStep === 'fixed') {
        ti.textContent = C.intro.fixedTitle; bo.hidden = false; bo.textContent = C.intro.fixedBody; an.hidden = anl.hidden = true;
        ac.innerHTML = `<button class="primary" id="sl-intro-next">${esc(C.intro.nextAction)}${icon('chevR', 's20')}</button><button class="link" id="sl-intro-skip" style="font-size:16px">Explore on my own</button>`; setPrimaryShown(true);
      }
      return;
    }
    if (ui.mission) { renderMissionCard(); eb.innerHTML = ''; ti.textContent = ''; an.hidden = anl.hidden = true; return; }
    /* explore */
    const k = partKey(), bc = D.COPY.benchCaption[ui.workbench];
    eb.innerHTML = `${esc(bc.eyebrow)}${ui.workbench !== 'engine' && ui.workbench !== 'comb' ? ' · ' + esc(partName(ui.part)) : ''} ${lvlPill}`;
    ti.textContent = bc.title[k] || bc.title[Object.keys(bc.title)[0]];
    an.hidden = anl.hidden = !analogyShown; an.textContent = D.COPY.benchAnalogy[k] || '';
    /* the engine bench speaks about the engine on screen; the rowing analogy stays with the airliner (critique 30) */
    if (ui.workbench === 'engine') { const pp = D.ENGINE_PRESETS.find(p => p.id === st.design.preset); if (pp && pp.id !== 'airliner' && pp.desc) { an.textContent = `${pp.name}: ${pp.desc}`; an.hidden = anl.hidden = false; } }
    /* the caption offers a mission for the part on screen, or the next part (critique 16) */
    const cn = captionNext();
    ac.innerHTML = cn && cn.mission ? `<button class="link" data-mission="${cn.mission.id}">Try a mission: ${esc(cn.mission.title)}${icon('chevR', 's20')}</button>` : cn && cn.part ? `<button class="link" data-goto="${cn.part}">Next: ${esc(partName(cn.part))}${icon('chevR', 's20')}</button>` : '';
    $('sl-flatnote').hidden = !usingFallback; $('sl-flatnote').textContent = D.COPY.flatView;
  }
  const benchName = () => D.WORKBENCHES.find(w => w.id === ui.workbench).name;
  function levelDots(l) { return `<span class="dots" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= l ? 'on' : ''}"></i>`).join('')}</span>`; }
  function introDrop() { const r = R(); if (!introBase || !r || !r.engine) return '100'; const d = (1 - r.engine.thrust / introBase.engine.thrust) * 100; return nf(Math.max(0, d), d >= 10 ? 0 : 1); }
  function endIntro(toExplore) {
    if (ui.mode !== 'intro') return;
    ui.mode = 'explore'; prefs.introDone = true; savePrefs(); introLive = true; clearTimeout(introIdleTimer);
    SL.emit('mode-change', { mode: 'explore', mission: null });
    renderCaption(); renderControls(); emitSafeRect();
    void toExplore;
  }
  function introOnCommit(paths, prev, next) {
    if (ui.mode !== 'intro' || !next) return;
    if (!introBase) introBase = prev && prev.ok ? prev : next;
    if (!paths.includes('rows.fan.stagger')) return;
    const stalled = next.ok === false || (next.parts.fan && next.parts.fan.stalled);
    if (stalled) introStep = 'stalled';
    else if (introStep === 'stalled' || introStep === 'fixed') { if (introStep === 'stalled') introStep = 'fixed'; }
    else if (next.engine && introBase.engine && next.engine.thrust < introBase.engine.thrust * 0.98 && st.design.rows.fan.stagger < SL.presets.design(st.design.preset).rows.fan.stagger) introStep = 'flat';
    else introStep = 'start';
    if (!introLive) { introLive = true; app.classList.add('intro-live'); renderControls(); }
    renderCaption(); emitSafeRect();
  }
  function introIdlePulse() {
    clearTimeout(introIdleTimer);
    if (RM()) return;
    introIdleTimer = setTimeout(() => { if (ui.mode !== 'intro' || introStep !== 'start') return; const r = Doc.querySelector('#sl-dock .row.hero, #sl-peek .row.hero'); if (r) { r.classList.remove('pulse-once'); void r.offsetWidth; r.classList.add('pulse-once'); } SL.emit('mode-change', { mode: 'intro', mission: null, pulse: true }); }, 8000);
  }

  /* ------------------------------------------------------------------ missions (DESIGN 6) */
  function nextMission() {
    const done = new Set(missionsStore.done), order = D.WORKBENCHES.map(w => w.id), start = order.indexOf(ui.workbench);
    const ok = x => x.level <= ui.level && !done.has(x.id) && !partWhyNot(x.part);
    const here = D.MISSIONS.find(x => x.bench === ui.workbench && x.part === ui.part && ok(x)); if (here) return here;
    for (let k = 0; k < order.length; k++) { const wb = order[(start + k) % order.length]; const m = D.MISSIONS.find(x => x.bench === wb && ok(x)); if (m) return m; }
    return null;
  }
  function captionNext() {
    const done = new Set(missionsStore.done), k = partKey();
    const m = D.MISSIONS.find(x => x.part === k && x.level <= ui.level && !done.has(x.id) && !partWhyNot(x.part)); if (m) return { mission: m };
    const order = D.STRIP.zones.map(z => z.part), i = order.indexOf(k);
    for (let j = 1; j < order.length; j++) { const p = order[(i + j) % order.length]; if (p !== k && !partWhyNot(p)) return { part: p }; }
    return null;
  }
  function startMission(id) {
    const m = D.MISSIONS.find(x => x.id === id); if (!m) return;
    if (ui.mode === 'intro') { prefs.introDone = true; savePrefs(); }
    ui.mission = id; ui.mode = 'mission'; for (const k of Object.keys(mScratch)) delete mScratch[k];
    mScratch.started = false; mScratch.hint = 0; mScratch.done = false; mScratch.predicted = missionsStore.predicted[id] || null; mScratch.predictResult = null;
    closeAll();
    setWorkbench(m.bench, m.part, { quiet: true });
    /* the start values are measured on the first committed result of the mission's own setup (or right now) */
    mScratch.needStart = true;
    const changed = m.setup ? SL.apply(m.setup, { source: 'mission', label: 'Mission ' + id }) : [];
    if (!changed || !changed.length) setTimeout(() => { if (ui.mission === id && mScratch.needStart && st.result) missionStart(); }, 0);
    SL.emit('mode-change', { mode: 'mission', mission: id });
    renderCaption(); renderLearn(); emitSafeRect(); scheduleSave();
    announce(`Mission ${m.id}: ${m.title} ${m.goal}`);
  }
  function missionStart() { const m = D.MISSIONS.find(x => x.id === ui.mission); if (!m || !st.result) return; mScratch.needStart = false; if (m.start) try { m.start(st.result, st.design, mScratch); } catch (e) { /* data error */ } mScratch.started = true; mScratch.measure0 = predictMeasure(m, st.result); renderMissionCard(); }
  function leaveMission() { ui.mission = null; ui.mode = 'explore'; SL.emit('mode-change', { mode: 'explore', mission: null }); renderCaption(); renderLearn(); unlockForPredict(); emitSafeRect(); scheduleSave(); }
  const PREDICT_MEASURE = { B2: r => r.parts.fan && r.parts.fan.span[2].incidence, N1: r => r.parts.nozzle && r.parts.nozzle.me, C2: r => r.parts.comb && r.parts.comb.nox, E1: r => r.engine && r.engine.tsfc };
  function predictMeasure(m, r) { const f = PREDICT_MEASURE[m.id]; try { return f && r ? f(r) : null; } catch (e) { return null; } }
  function renderMissionCard() {
    const m = D.MISSIONS.find(x => x.id === ui.mission), mi = $('sl-mission'); if (!m) return;
    mi.hidden = false; const res = st.result;
    const pill = `<button class="levelpill" data-open="level">${levelDots(m.level)}${esc(D.LEVELS[m.level - 1].name)}</button>`;
    let prog = { text: '', frac: 0 };
    try { if (res && mScratch.started) prog = m.progress(R() || res, st.design, mScratch, { changedCount: SL.changedCount }) || prog; } catch (e) { /* not yet */ }
    const needPredict = m.predict && !mScratch.predicted;
    let html = `<div class="eyebrow">Mission ${esc(m.id)} ${pill}</div><h2 id="sl-mission-title" style="margin:8px 0 0;font-size:${ui.layout === 'sheet' ? 22 : 28}px;line-height:1.15;font-weight:600">${esc(m.title)}</h2><p class="m-goal">${esc(m.goal)}</p>`;
    if (mScratch.done) {
      html += `<div class="m-done"><span class="m-tick">${icon('tick', 's20')}</span>Done.</div><p class="m-goal">${esc(m.lesson)}</p><span class="analogy-label">Think of it like</span><p class="serif" style="font-size:19px;line-height:26px;margin:4px 0 0">${esc(m.analogy)}</p>`;
      const nm = nextMission();
      html += `<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:14px">${nm ? `<button class="primary" data-mission="${nm.id}">Next mission${icon('chevR', 's20')}</button>` : `<span class="m-goal">${esc(D.COPY.noMissions)}</span>`}${(m.deeper || []).slice(0, 1).map(id => deeperLink(id, 'link')).join('')}</div>`;
      setPrimaryShown(!!nm);
    } else if (needPredict) {
      html += `<p class="m-goal" style="margin-top:12px;font-weight:600">${esc(D.COPY.predictQ.replace('{qty}', m.predict.qty))}</p><div class="predict">${['up', 'down', 'same'].map(c => `<button class="outlined" data-predict="${c}">${c === 'up' ? 'Go up' : c === 'down' ? 'Go down' : 'Stay about the same'}</button>`).join('')}</div>`;
    } else {
      if (mScratch.predictResult) html += `<p class="m-goal" style="margin-top:10px">${esc(mScratch.predictResult)}</p>`;
      html += `<div class="m-prog"><div class="m-prog-text">${esc(prog.text || 'Make your first change.')}</div><div class="m-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round((prog.frac || 0) * 100)}"><i style="width:${Math.round((prog.frac || 0) * 100)}%"></i></div></div>`;
      const hints = m.hints || [];
      html += `<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:6px">${mScratch.hint < hints.length ? `<button class="link" id="sl-hint">Hint</button>` : ''}<button class="link" id="sl-leave" style="color:var(--ink-2)">Leave mission</button></div>${hints.slice(0, mScratch.hint).map(h => `<p class="m-goal" style="color:var(--ink-2)">${esc(h)}</p>`).join('')}`;
    }
    mi.innerHTML = html;
    if (needPredict) lockForPredict(); else unlockForPredict();
  }
  function lockForPredict() { $('sl-scroll').style.pointerEvents = 'none'; $('sl-scroll').style.opacity = '.45'; $('sl-peek').style.pointerEvents = 'none'; }
  function unlockForPredict() { $('sl-scroll').style.pointerEvents = ''; $('sl-scroll').style.opacity = ''; $('sl-peek').style.pointerEvents = ''; }
  let successTimer = null;
  function missionOnResult(ev) {
    const m = ui.mission && D.MISSIONS.find(x => x.id === ui.mission); if (!m) return;
    if (!ev.transient && mScratch.needStart) { missionStart(); return; }
    if (!mScratch.started || mScratch.done) { if (!mScratch.done) renderMissionCard(); return; }
    /* predict-first: after the first committed change to the asked control */
    if (!ev.transient && m.predict && mScratch.predicted && !mScratch.predictResult && lastCommitPaths.includes(m.predict.path)) {
      const v0 = mScratch.measure0, v1 = predictMeasure(m, ev.result);
      if (fin(v0) && fin(v1)) { const rel = Math.abs(v0) > 1e-6 ? (v1 - v0) / Math.abs(v0) : v1 - v0; const actual = Math.abs(rel) < 0.01 ? 'same' : rel > 0 ? 'up' : 'down';
        const why = actual === m.predict.answer ? m.predict.why : `This time it went ${actual === 'same' ? 'nowhere much' : actual}. ${m.predict.why}`;
        mScratch.predictResult = (mScratch.predicted === actual ? D.COPY.predictRight : D.COPY.predictWrong).replace('{why}', why); }
    }
    let ok = false; try { ok = !ev.transient && ev.result.ok !== false && m.check(ev.result, st.design, mScratch, { changedCount: SL.changedCount }); } catch (e) { ok = false; }
    if (!ev.transient) { clearTimeout(successTimer); if (ok) successTimer = setTimeout(() => missionSuccess(m), RM() ? 0 : 600); }
    renderMissionCard();
  }
  function missionSuccess(m) {
    if (ui.mission !== m.id || mScratch.done) return;
    let still = false; try { still = m.check(st.result, st.design, mScratch, { changedCount: SL.changedCount }); } catch (e) { still = false; }
    if (!still) return;
    mScratch.done = true; if (!missionsStore.done.includes(m.id)) missionsStore.done.push(m.id); saveMissions();
    saveDesign('Mission: ' + m.title, true);
    renderMissionCard(); renderLearn(); announce(`Mission done. ${m.lesson}`);
  }

  /* ------------------------------------------------------------------ view column (scene through events) */
  const POSES = { blade: ['wheel', 'blade', 'cascade'], bladeHot: ['passage', 'wheel', 'cascade'], inlet: ['home'], nozzle: ['home'], comb: ['section', 'exit'], engine: ['home', 'shafts'] };
  const POSE_NAMES = { passage: 'Close on the blades', wheel: 'Whole wheel', blade: 'One blade, side on', cascade: 'Look down the blade', home: 'Home view', section: 'Cut section', exit: 'Exit plane', shafts: 'The shafts' };
  const OVERLAYS = { blade: ['flow', 'stress'], bladeHot: ['flow', 'stress'], inlet: ['temperature', 'mach', 'pressure'], nozzle: ['temperature', 'mach', 'pressure'], comb: ['section'], engine: ['flow'] };
  const OV_NAMES = { flow: 'Flow', stress: 'Stress', temperature: 'Temperature', mach: 'Mach', pressure: 'Pressure', section: 'Section' };
  const poseBench = () => ui.workbench === 'blade' ? (ui.part === 'fan' ? 'blade' : 'bladeHot') : ui.workbench === 'duct' ? ui.part : ui.workbench === 'comb' ? 'comb' : 'engine';
  let wholeEngine = false;
  function renderView() {
    const pb = poseBench(), poses = POSES[pb], ovs = OVERLAYS[pb].filter(o => o !== 'stress' || ui.level >= 3);
    const nextPose = poses[(poses.indexOf(ui.pose) + 1) % poses.length];
    const ov = ui.workbench === 'duct' ? ui.field : ui.overlay, nextOv = ovs[(ovs.indexOf(ov) + 1) % ovs.length];
    const home = poses[0];
    if (ui.layout === 'sheet') { $('sl-view').innerHTML = `<button class="ib" id="sl-view-menu" aria-label="View options" aria-haspopup="dialog">${icon('view')}</button>`; return; }
    $('sl-view').innerHTML = [
      poses.length > 1 ? `<div class="vb"><button class="ib" data-v="pose" aria-label="View: ${esc(POSE_NAMES[nextPose])}" title="${esc(POSE_NAMES[nextPose])}">${icon('pose')}</button><span class="vlab" aria-hidden="true">View</span></div>` : '',
      ovs.length > 1 ? `<div class="vb"><button class="ib" data-v="field" aria-label="Show ${esc(OV_NAMES[nextOv])} (now ${esc(OV_NAMES[ov])})" title="Showing ${esc(OV_NAMES[ov])}. Next: ${esc(OV_NAMES[nextOv])}">${icon(ui.workbench === 'duct' ? 'field' : 'layers')}</button><span class="vlab" aria-hidden="true">${ui.workbench === 'duct' ? 'Field' : 'Layer'}</span></div>` : '',
      ui.workbench !== 'engine' ? `<div class="vb"><button class="ib" data-v="whole" aria-pressed="${wholeEngine}" aria-label="Whole engine" title="Whole engine">${icon('engine')}</button><span class="vlab" aria-hidden="true">Engine</span></div>` : '',
      ui.pose !== home || wholeEngine ? `<div class="vb"><button class="ib" data-v="reset" aria-label="Reset view" title="Reset view (R)">${icon('target')}</button><span class="vlab" aria-hidden="true">Reset</span></div>` : ''
    ].join('');
  }
  function viewAction(v) {
    const pb = poseBench(), poses = POSES[pb], ovs = OVERLAYS[pb].filter(o => o !== 'stress' || ui.level >= 3);
    if (v === 'pose') ui.pose = poses[(poses.indexOf(ui.pose) + 1) % poses.length];
    else if (v === 'field') { if (ui.workbench === 'duct') ui.field = ovs[(ovs.indexOf(ui.field) + 1) % ovs.length]; else ui.overlay = ovs[(ovs.indexOf(ui.overlay) + 1) % ovs.length]; }
    else if (v === 'whole') wholeEngine = !wholeEngine;
    else if (v === 'reset') { ui.pose = poses[0]; wholeEngine = false; }
    SL.emit('view-change', { pose: wholeEngine ? 'engine' : ui.pose, overlay: ui.overlay, field: ui.field, whole: wholeEngine });
    renderView(); drawFallback();
  }

  /* ------------------------------------------------------------------ popovers and cards */
  let openerEl = null;
  function closeAll() { for (const id of ['sl-popover', 'sl-card']) { const el = $(id); if (!el.hidden) { el.classList.remove('on'); el.hidden = true; } } const s = Doc.querySelector('.scrim'); if (s) s.remove(); if (openerEl && openerEl.focus && Doc.contains(openerEl)) openerEl.focus(); openerEl = null; }
  function openPop(html, anchor, opts) {
    opts = opts || {};
    closeAll(); openerEl = Doc.activeElement;
    const el = $(opts.card ? 'sl-card' : 'sl-popover');
    el.className = 'pop' + (opts.wide ? ' wide' : '') + (opts.chart ? ' chartcard' : '');
    el.innerHTML = `<button class="x" data-close aria-label="Close">${icon('close')}</button>` + html;
    el.hidden = false; el.setAttribute('aria-label', opts.label || 'Details');
    if (opts.card || ui.layout === 'sheet') { const s = Doc.createElement('div'); s.className = 'scrim'; s.addEventListener('click', closeAll); app.appendChild(s); }
    /* position */
    if (ui.layout !== 'sheet') {
      const r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null, pw = el.offsetWidth, ph = el.offsetHeight;
      let x, y;
      if (opts.card || !r) { x = (W.innerWidth - pw) / 2 - (ui.layout === 'dock' && !opts.chart ? 0 : 0); y = Math.max(16, (W.innerHeight - ph) / 2); }
      else { x = r.left - pw - 12; if (x < 12) x = Math.min(W.innerWidth - pw - 12, r.right + 12); y = clamp(r.top - 20, 12, W.innerHeight - ph - 12); if (r.top > W.innerHeight - 200) { y = Math.max(12, r.top - ph - 8); x = clamp(r.left, 12, W.innerWidth - pw - 12); } }
      el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px';
    } else { el.style.left = ''; el.style.top = ''; }
    requestAnimationFrame(() => el.classList.add('on'));
    const f = el.querySelector(opts.focus || 'button:not(.x), [href], input, select') || el.querySelector('.x'); if (f) f.focus({ preventScroll: true });
    updateFills();
    return el;
  }
  function deeperLink(id, cls) { const name = D.CONCEPTS[id] || id; return `<a class="${cls || 'link'}" href="${D.COURSE_URL}#concept-${id}" target="_top">${esc(name)}${icon('chevR', 's20')}</a>`; }
  function detailHTML(item, ctx) {
    /* fixed order (DESIGN 8.2): meaning, analogy, in a real engine, maths, how the lab works it out, go deeper */
    const showMaths = ui.level >= 2 || ctx.showMaths;
    let h = `<h2>${esc(item.label)}</h2><p>${esc(item.meaning || '')}</p>`;
    if (item.analogy) h += `<span class="an-l">Think of it like</span><p class="an">${esc(item.analogy)}</p>`;
    if (item.real) h += `<h3>In a real engine</h3><p>${esc(item.real)}</p>`;
    if (item.maths) h += showMaths ? `<h3>The maths</h3><div class="maths">${esc(item.maths)}</div>` : `<button class="link" data-showmaths="1">Show the maths</button>`;
    if (showMaths) {
      const M = D.MODELS[ctx.model || modelKey()];
      h += `<h3>How the lab works it out</h3><p>${esc(M.name)}: ${esc(M.what)}</p>`;
      if (item.drawnOnly) h += `<p><b>This one is shape only.</b> The physics model does not use it yet; it changes the drawing, not the numbers.</p>`;
      if (ctx.range) h += `<p>${ctx.range.state === 'out' ? '<b>Outside the trusted range.</b> ' : '<b>Near the edge of the trusted range.</b> '}${esc(ctx.range.why)}</p>`;
      else if (ctx.readout) h += `<p>Inside the range this model was fitted on.</p>`;
      h += `<button class="link" data-open="model">Open the model card</button>`;
    }
    if (item.deeper && item.deeper.length) h += `<h3>Go deeper</h3><div class="deeper">${item.deeper.map(id => deeperLink(id)).join('')}</div>`;
    return h;
  }
  let lastDetail = null;
  function openControlDetail(cid, anchor, showMaths) { const c = findControl(cid); if (!c) return; lastDetail = { kind: 'control', id: cid, anchor }; openPop(detailHTML(c, { showMaths }), anchor, { label: c.label }); }
  function openReadoutDetail(key, anchor, showMaths) {
    const part = partKey(), rd = (D.READOUTS[part] || []).find(r => r.key === key) || D.ENGINE_READOUTS.find(r => r.key === key); if (!rd) return;
    const res = R(), rk = (D.ENGINE_READOUTS.includes(rd) ? 'engine.' : (part === 'engine' ? 'engine.' : 'parts.' + part + '.')) + key;
    lastDetail = { kind: 'readout', id: key, anchor };
    openPop(detailHTML(rd, { showMaths, range: res && res.range && res.range[rk], readout: true, model: D.ENGINE_READOUTS.includes(rd) ? 'cycle' : modelKey() }), anchor, { label: rd.label });
  }
  function openModelCard(key) {
    key = key || modelKey(); const res = R(), Mb = D.MODELS[key], Mr = res && res.models && res.models[key] || Mb;
    const assumes = (Mr.assumesPhysics && Mr.assumesPhysics.length ? Mr.assumesPhysics : Mb.assumes).slice(0, 3);
    const valid = (Mr.valid || []).filter((v, i, a) => a.findIndex(q => q.field === v.field) === i);
    let h = `<h2>Model: ${esc(key === 'cycle' && res && res.modelAnswer ? res.modelAnswer.chip : Mb.chip)}</h2><h3>What it is</h3><p>${esc(Mb.what)}</p>`;
    if (key === 'cycle' && res) { const ma = res.modelAnswer || {}; h += `<p><b>Answering now: ${esc(ma.chip || Mb.chip)}.</b> ${ma.fallback ? esc(ma.reason || '') : 'Numbers come from the matched whole-engine core, which reproduces six NASA pyCycle reference cases (design points within 0.7 %, off-design within 2.2 %).'}</p>`; }
    h += `<h3>What it assumes</h3><ul>${assumes.map(a => `<li>${esc(a)}</li>`).join('')}</ul><h3>What it leaves out</h3><ul>${Mb.leaves.map(a => `<li>${esc(a)}</li>`).join('')}</ul>`;
    h += `<h3>Trust it for</h3><p>${esc(Mb.trust)}</p><h3>Do not trust it for</h3><p>${esc(Mb.distrust)}</p>`;
    if (valid.length) h += `<h3>Valid range</h3><table><thead><tr><th>Input</th><th>Trusted</th><th class="n">Now</th></tr></thead><tbody>${valid.map(v => `<tr class="${v.state === 'out' ? 'out' : ''}"><td>${esc(v.name)}${v.state === 'out' ? ' (outside)' : v.state === 'edge' ? ' (edge)' : ''}</td><td>${sig(v.lo, 3)} to ${sig(v.hi, 3)}</td><td class="n">${sig(v.value, 3)}</td></tr>`).join('')}</tbody></table>`;
    if (res && res.notes) h += `<p>${res.notes.map(esc).join(' ')}</p>`;
    h += `<h3>Where this model breaks, and what researchers use instead</h3><p>${esc(Mb.research)}</p><h3>Go deeper</h3><div class="deeper">${Mb.deeper.map(id => deeperLink(id)).join('')}</div>`;
    openPop(h, null, { card: true, label: 'Model card' });
  }
  function openWarnings() {
    const res = R(); const ws = (res && res.warnings) || [];
    const top = ws.slice(0, 5), more = ws.length - top.length;
    let h = `<h2>${ws.length ? 'What the lab noticed' : 'All clear'}</h2>`;
    if (!ws.length) h += '<p>No physical limits are crossed and every model is inside its range.</p>';
    h += top.map(w => `<div class="wl">${icon(w.kind === 'physics' ? 'warn' : 'unsure')}<div><b>${esc(w.title)}</b><em>${w.kind === 'physics' ? 'The engine says no' : 'The model is unsure'}</em><span>${esc(w.text)}</span><em>${esc(w.fix || '')}</em>${w.detail ? `<small class="detail" style="display:block;font-size:14px;color:var(--s-ink-2)"><span class="eyebrow">Detail</span> ${esc(w.detail)}</small>` : ''}${w.part && benchOfPart(w.part) && w.part !== partKey() ? `<button class="link go" data-goto="${w.part}">Go to the ${esc(partName(w.part).toLowerCase())}</button>` : ''}</div></div>`).join('');
    if (more > 0) h += `<p>and ${more} more.</p>`;
    openPop(h, $('sl-warn'), { label: 'Warnings', card: ui.layout === 'sheet' });
  }
  const benchOfPart = p => ({ fan: 'blade', comp: 'blade', turb: 'blade', inlet: 'duct', nozzle: 'duct', comb: 'comb', engine: 'engine' })[p];
  function gotoPart(p) { const b = benchOfPart(p); if (b) setWorkbench(b, p); }
  function openNumbers() {
    const E = R() && R().engine || (lastGood && lastGood.engine); if (!E) return;
    const rows = [['Thrust', sig(E.thrust, 3) + ' kN'], ['Fuel per thrust', sig(E.tsfc, 3) + ' g/(kN s)'], ['Fuel flow', sig(E.fuelFlow, 3) + ' kg/s'], ['Overall pressure ratio', sig(E.opr, 3)], ['Bypass ratio', sig(E.bpr, 3)],
      ['Compressor exit', nf(Math.round(E.t3), 0) + ' °C'], ['Turbine entry', nf(Math.round(E.t4), 0) + ' °C'], ['Exhaust', nf(Math.round(E.egt), 0) + ' °C'], ['Airflow', sig(E.airflow, 3) + ' kg/s'],
      ['Core jet speed', fin(E.vjCore) ? Math.round(E.vjCore) + ' m/s' : '–'], ['Bypass jet speed', fin(E.vjBypass) ? Math.round(E.vjBypass) + ' m/s' : '–'],
      ['Thermal efficiency', fin(E.etaThermal) ? nf(E.etaThermal * 100, 1) + ' %' : '–'], ['Propulsive efficiency', fin(E.etaPropulsive) ? nf(E.etaPropulsive * 100, 1) + ' %' : 'Needs flight speed'], ['Overall efficiency', fin(E.etaOverall) ? nf(E.etaOverall * 100, 1) + ' %' : 'Needs flight speed']]
      .concat(fin(E.fprUsed) ? [['Fan pressure ratio', sig(E.fprUsed, 3) + (E.fprSetByMixer ? ' (set by the mixer)' : '')]] : []).concat(E.afterburnerLit ? [['Afterburner', 'lit']] : [])
      .concat(E.n.map(s => [`${s.id} shaft speed`, fin(s.rpm) ? nf(Math.round(s.rpm), 0) + ' rpm' : '–']));
    if (E.oprTarget && E.oprReached && Math.abs(E.oprReached / E.oprTarget - 1) > 0.03) rows.push(['Pressure ratio asked for', `${sig(E.oprTarget, 3)} (the HP compressor reached ${sig(E.oprReached, 3)} at take-off)`]);
    openPop(`<h2>All engine numbers</h2><p style="color:var(--s-ink-2);font-size:14px">${esc(condName(st.design.cond))}. ${esc((R() && R().modelAnswer && R().modelAnswer.chip) || (E.source === 'core' ? 'Whole-engine core (matched)' : 'Simple 0-D cycle (fallback)'))}.${E.n.length === 2 && st.design.arch.spools === 3 ? ' Drawn with three shafts; the numbers use a two-shaft model.' : ''}</p><table><tbody>${rows.map(r => `<tr><td>${esc(r[0])}</td><td class="n">${esc(r[1])}</td></tr>`).join('')}</tbody></table>`, null, { card: true, label: 'All engine numbers' });
  }
  function openPartNumbers() {
    const part = partKey(), p = R() && (part === 'engine' ? null : R().parts[part]); if (part === 'engine') return openNumbers(); if (!p) return;
    const res = R(), state = k => { const r = res.range['parts.' + part + '.' + k]; return r ? (r.state === 'out' ? 'outside range' : 'edge of range') : 'ok'; };
    let rows = [];
    if (part === 'fan' || part === 'comp') rows = [['Flow coefficient φ', p.flowCoef, 'eta'], ['Loading coefficient ψ', p.psi, 'pr'], ['Reaction', p.reaction, 'eta'], ['de Haller (smallest)', p.minDeHaller, 'stallMargin'], ['Diffusion factor hub / mid / tip', p.span.map(s => sig(s.df, 2)).join(' / '), 'stallMargin'], ['Solidity (mid)', p.solidityMid, 'eta'], ['Aspect ratio', p.aspect, 'eta'], ['Shock loss', p.shockLoss * 100, 'mrelTip', '%'], ['Tip gap', p.tipGapPct, 'eta', '% span'], ['Shaft speed', p.rpm, 'eta', 'rpm'], ['Tip speed', p.Utip, 'mrelTip', 'm/s'], ['Stall limited by', p.stallLimiter === 'DF' ? 'diffusion' : p.stallLimiter === 'deHaller' ? 'de Haller' : 'incidence', 'stallMargin']];
    else if (part === 'turb') rows = [['Loading ψ', p.psi, 'work'], ['Flow coefficient φ', p.phi, 'eta'], ['Reaction', p.reaction, 'eta'], ['Zweifel loading', p.zweifel, 'eta'], ['Vane exit Mach', p.MvaneExit, 'eta'], ['Work per stage', p.dh / 1000, 'work', 'kJ/kg'], ['Tip speed', p.Utip, 'stressMargin', 'm/s']];
    else if (part === 'inlet') rows = [['Pressure kept', p.recovery * 100, 'recovery', '%'], ['Reference curve', p.milSpec * 100, 'recovery', '%'], ['Throat Mach', p.throatMach, 'recovery'], ['Shocks', p.shock.angles.length, 'recovery']].concat(p.shock.angles.map((s, i) => [`Shock ${i + 1}: ${s.kind}`, `M ${sig(s.M1, 3)} → ${sig(s.M2, 3)}, keeps ${nf(s.pt * 100, 1)} %`, 'recovery']));
    else if (part === 'nozzle') rows = [['Pressure ratio', p.npr, 'cfg'], ['Design pressure ratio', p.nprDesign, 'cfg'], ['Exit Mach', p.me, 'cfg'], ['Exit / outside pressure', p.pe_pa, 'cfg'], ['Jet speed', p.vj, 'cfg', 'm/s'], ['Shock cells drawn', p.diamonds.count, 'cfg']];
    else if (part === 'comb') rows = [['Inlet pressure', p.P3, 'nox', 'bar'], ['Inlet temperature', p.T3, 'nox', '°C'], ['Fuel-air ratio', p.far, 'nox'], ['Front-zone φ', p.phiPZ, 'nox'], ['Overall φ', p.phiOverall, 'nox'], ['Lean-blowout φ', p.phiLBO, 'blowoutMargin'], ['Residence time', p.tRes, 'nox', 'ms'], ['Liner wall', p.linerT, 'pf', '°C'], ['Cooling air needed', p.coolNeed * 100, 'pf', '%'], ['Pressure lost', p.dPoP * 100, 'pf', '%']];
    openPop(`<h2>All numbers: ${esc(partName(part).toLowerCase())}</h2><table><thead><tr><th>Quantity</th><th class="n">Value</th><th>Model</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r[0])}</td><td class="n">${esc(typeof r[1] === 'number' ? sig(r[1], 3) : r[1])}${r[3] ? ' ' + esc(r[3]) : ''}</td><td>${esc(state(r[2]))}</td></tr>`).join('')}</tbody></table>`, null, { card: true, wide: true, label: 'All numbers' });
  }
  function openCond(anchor) {
    const c = st.design.cond, mk = (id, label, path, min, max, step, mult, unit, v) => `<div class="row" data-cid="${id}" data-path="${path}"><div class="row-1"><label class="row-label" for="c-${id}">${label}</label><span class="val mono">${esc(nf(v * mult, step < 1 ? (step < 0.1 ? 2 : 1) : 0))}${unit}</span></div><div class="track"><input id="c-${id}" type="range" data-condpath="${path}" data-mult="${mult}" min="${min}" max="${max}" step="${step}" value="${v * mult}"></div></div>`;
    const chips = D.CONDITIONS.map(k => `<button data-cond="${k.id}" aria-pressed="${Math.abs(k.cond.alt - c.alt) < 1 && Math.abs(k.cond.M - c.M) < 0.001}">${esc(k.name)}</button>`).join('');
    openPop(`<h2>Flight condition</h2><div class="chiprow">${chips}</div>${mk('alt', 'Altitude', 'cond.alt', 0, 20, 0.5, 0.001, ' km', c.alt)}${mk('M', 'Flight speed', 'cond.M', 0, 3, 0.05, 1, '', c.M).replace('<span class="val mono">', '<span class="val mono">Mach ')}${mk('thr', 'Throttle', 'cond.throttle', 20, 100, 1, 100, ' %', c.throttle)}`, anchor, { label: 'Flight condition' });
  }
  function openMenu(anchor) {
    const sheet = ui.layout === 'sheet';
    const items = [
      sheet ? ['compare', 'pin', st.pinned ? 'Compare A and B' : 'Pin as A'] : null, sheet ? ['share', 'link', 'Share'] : null, sheet ? ['redo', 'swap', 'Redo'] : null, sheet ? 'sep' : null,
      ['save', 'save', 'Save design'], ['designs', 'folder', 'My designs'], ['level', 'bulb', `Level: ${D.LEVELS[ui.level - 1].name}`], 'sep',
      ['resetPart', 'reset', 'Reset this part'], ['resetAll', 'reset', 'Reset everything'], 'sep',
      ['theme', 'sun', ui.theme === 'dark' ? 'Light panels' : 'Dark panels'], ['keys', 'keys', 'Keyboard shortcuts'], ui.reducedMotion ? ['motion', 'play', playMotion ? 'Stop motion' : 'Play motion'] : null,
      ['course', 'flag', 'Back to the course']
    ].filter(Boolean);
    openPop(`<h2>More</h2><div class="menu" role="menu">${items.map(i => i === 'sep' ? '<div class="sep"></div>' : i[0] === 'course' ? `<a role="menuitem" href="${D.COURSE_URL}">${icon(i[1])}${esc(i[2])}</a>` : `<button role="menuitem" data-menu="${i[0]}">${icon(i[1])}${esc(i[2])}</button>`).join('')}</div>`, anchor, { label: 'More' });
  }
  function openLevel(anchor) { openPop(`<h2>Your level</h2><p style="font-size:14px;color:var(--s-ink-2)">It filters what is shown; nothing is locked.</p><div class="menu" role="menu">${D.LEVELS.map(l => `<button role="menuitemradio" aria-checked="${l.id === ui.level}" data-level="${l.id}">${levelDots(l.id)}${esc(l.name)}</button>`).join('')}</div>`, anchor, { label: 'Level' }); }
  function openMissions() {
    const done = new Set(missionsStore.done);
    let h = `<h2>Missions</h2><p style="font-size:15px;color:var(--s-ink-2)">Goals with a live check. No timers, no scores; leave any time.</p><div class="mlist">`;
    for (const wb of D.WORKBENCHES) { const ms = D.MISSIONS.filter(m => m.bench === wb.id); if (!ms.length) continue; h += `<div class="mbench">${esc(wb.name)}</div>`; h += ms.map(m => `<button class="mitem" data-mission="${m.id}"><span class="mid">${m.id}</span><span class="mt"><span class="mtt">${esc(m.title)}</span><span class="mg">${esc(m.goal)}</span><span class="levelpill">${levelDots(m.level)}${esc(D.LEVELS[m.level - 1].name)}</span></span>${done.has(m.id) ? `<span class="done" aria-label="done">${icon('tick', 's20')}</span>` : '<span class="todo" aria-label="not done"></span>'}</button>`).join(''); }
    h += '</div>';
    openPop(h, null, { card: true, wide: true, label: 'Missions' });
  }
  function openDesigns() {
    const list = SL.store.get('saved', []);
    const bench = h => (/w=(\w+)/.exec(h || '') || [])[1];
    let h = `<h2>My designs</h2>`;
    if (!list.length) h += '<p>Nothing saved yet. Use Save design in More, or finish a mission.</p>';
    h += list.map(s => `<div class="wl" style="align-items:center">${icon(bench(s.hash) === 'engine' ? 'engine' : bench(s.hash) === 'comb' ? 'field' : 'layers')}<div style="flex:1"><b>${esc(s.name)}</b><em>${fin(s.thrust) ? sig(s.thrust, 3) + ' kN' : ''}${fin(s.tsfc) ? ' · ' + sig(s.tsfc, 3) + ' g/(kN s)' : ''} · ${new Date(s.when).toLocaleDateString('en-GB')}</em></div><button class="outlined" data-openhash="${esc(s.id)}">Open</button><button class="ib plain" style="color:var(--s-ink)" data-delsaved="${esc(s.id)}" aria-label="Delete ${esc(s.name)}">${icon('close')}</button></div>`).join('');
    openPop(h, null, { card: true, wide: true, label: 'My designs' });
  }
  function openShortcuts() { openPop(`<h2>Keyboard shortcuts</h2><table><tbody>${D.COPY.shortcuts.map(s => `<tr><td class="mono">${esc(s[0])}</td><td>${esc(s[1])}</td></tr>`).join('')}</tbody></table>`, null, { card: true, label: 'Keyboard shortcuts' }); }
  function openChain() { if (!whyChain) return; openPop(`<h2>Why did this change?</h2><ol style="padding-left:22px;margin:8px 0">${whyChain.map(s => `<li style="margin:8px 0;font-size:16px;line-height:24px">${esc(s)}</li>`).join('')}</ol><p style="font-size:14px;color:var(--s-ink-2)">Built from the biggest changes along the gas path, front to back.</p>`, $('sl-why'), { label: 'Why did this change?' }); }
  function openBigChart() {
    const el = openPop(`<h2>${esc((chartsFor().find(c => c.id === chartTab) || {}).label || 'Chart')}</h2><canvas id="sl-big-chart" style="width:100%;height:440px;display:block;margin-top:8px"></canvas><p class="chart-sum">${esc(CH.summary(chartTab, chartData()))}</p>`, null, { card: true, chart: true, label: 'Chart' });
    const cv = el.querySelector('#sl-big-chart'), w = cv.clientWidth, h = 440, dpr = Math.min(2, W.devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const th = chartTheme(); th.surface = getComputedStyle($('sl-card')).backgroundColor; CH.draw(chartTab, ctx, w, h, chartData(), th);
  }
  function openViewMenu(anchor) {
    const pb = poseBench(), poses = POSES[pb], ovs = OVERLAYS[pb].filter(o => o !== 'stress' || ui.level >= 3);
    openPop(`<h2>View</h2>${poses.length > 1 ? `<h3>Look at</h3><div class="chiprow">${poses.map(p => `<button data-setpose="${p}" aria-pressed="${p === ui.pose}">${esc(POSE_NAMES[p])}</button>`).join('')}</div>` : ''}${ovs.length > 1 ? `<h3>Show</h3><div class="chiprow">${ovs.map(o => `<button data-setov="${o}" aria-pressed="${o === (ui.workbench === 'duct' ? ui.field : ui.overlay)}">${esc(OV_NAMES[o])}</button>`).join('')}</div>` : ''}<h3>Whole engine</h3><div class="chiprow"><button data-v2="whole" aria-pressed="${wholeEngine}">Fly out to the whole engine</button></div>`, anchor, { label: 'View' });
  }

  /* ------------------------------------------------------------------ compare (DESIGN 7.1) */
  function pinA() { st.pinned = { design: U.clone(st.design), result: st.result }; SL.store.set('current', currentBlob()); SL.emit('compare-change', { pinned: st.pinned }); toast('Pinned as A. Change anything; every number now shows its difference from A.'); renderTopPill(); renderAllValues(true); }
  function clearA() { st.pinned = null; SL.emit('compare-change', { pinned: null }); renderTopPill(); renderAllValues(true); const c = $('sl-compare'); c.classList.remove('on'); setTimeout(() => { c.hidden = true; }, 420); scheduleSave(); }
  function renderTopPill() {
    const p = $('sl-a-pill');
    if (!st.pinned) { p.hidden = true; p.innerHTML = ''; $('sl-compare-btn').setAttribute('aria-label', 'Pin as A'); $('sl-compare-btn').title = 'Pin as A (A)'; return; }
    p.hidden = false; p.className = 'pill pill-a'; p.innerHTML = `<button style="display:inline-flex;align-items:center;justify-content:center;gap:6px;height:var(--ctl-h);min-width:var(--ctl-h)" data-opencompare aria-label="A pinned: compare A and B"><span class="pa-long">A pinned</span><span class="pa-short" aria-hidden="true">A</span></button><button class="ib" data-unpin aria-label="Unpin A">${icon('close', 's20')}</button>`;
    if (ui.layout === 'dock') { p.style.color = 'var(--s-ink)'; p.style.background = 'transparent'; p.style.borderColor = 'var(--s-line)'; p.style.backdropFilter = 'none'; }
    $('sl-compare-btn').setAttribute('aria-label', 'Compare A and B'); $('sl-compare-btn').title = 'Compare A and B (A)';
  }
  function openCompare() {
    if (!st.pinned) return pinA();
    const c = $('sl-compare'), A = st.pinned, B = { design: st.design, result: st.result };
    const changed = U.diffPaths(A.design, B.design).filter(p => SL.controlFor(p) || p.startsWith('cond.') || p === 'preset');
    const lab = p => { const c2 = SL.controlFor(p); if (p === 'preset') return 'Starting point'; if (p === 'cond.alt') return 'Altitude'; if (p === 'cond.M') return 'Flight speed'; if (p === 'cond.throttle') return 'Throttle'; return c2 ? c2.label + (p.startsWith('rows.') ? ` (${partName(p.split('.')[1]).toLowerCase()})` : '') : p; };
    const val = (p, d) => { const c2 = SL.controlFor(p), v = U.getPath(d, p); if (p === 'preset') return (D.ENGINE_PRESETS.find(x => x.id === v) || {}).name || v; if (p === 'cond.alt') return nf(v / 1000, 1) + ' km'; if (p === 'cond.throttle') return Math.round(v * 100) + ' %'; if (p === 'cond.M') return 'Mach ' + nf(v, 2); return c2 ? ctlText(c2, v) : String(v); };
    const er = D.ENGINE_READOUTS.map(rd => { const a = A.result && A.result.engine ? A.result.engine[rd.key] : null, b = B.result && B.result.engine ? B.result.engine[rd.key] : null; return [rd.label + ' (' + rd.unit + ')', a, b]; });
    const part = partKey(), prs = (D.READOUTS[part] || []).filter(r => r.fmt !== 'word').map(rd => [rd.label + (rd.unit ? ' (' + rd.unit + ')' : ''), readoutValue(rd.key, rd, part, A.result), readoutValue(rd.key, rd, part, B.result), rd.fmt]);
    const cell = (v, fmt) => fin(v) ? esc(fmt ? fmtReadout(fmt, v) : sig(v, 3)) : '–';
    const dcell = (a, b, fmt) => { if (!(fin(a) && fin(b) && Math.abs(a) > 1e-9)) return ''; if (/^pct/.test(fmt || '')) { const pts = (b - a) * 100; return Math.abs(pts) < 0.05 ? '' : `${pts > 0 ? '+' : '−'}${nf(Math.abs(pts), 1)} pts`; } const pc = (b / a - 1) * 100; return Math.abs(pc) < 0.1 ? '' : `${pc > 0 ? '+' : '−'}${nf(Math.abs(pc), 1)} %`; };
    const wa = (A.result && A.result.warnings || []).filter(w => w.kind === 'physics').map(w => w.title), wb = (B.result && B.result.warnings || []).filter(w => w.kind === 'physics').map(w => w.title);
    c.innerHTML = `<div class="cmp-h"><h2 style="margin:0;font-size:20px">Compare A and B</h2><span><button class="ib plain" style="color:var(--s-ink)" data-swap aria-label="Swap A and B">${icon('swap')}</button><button class="ib plain" style="color:var(--s-ink)" data-closecompare aria-label="Close">${icon('close')}</button></span></div>
      <div class="cmp-b cmp"><h3 class="eyebrow" style="color:var(--s-ink-2);margin:12px 0 4px">What changed</h3>${changed.length ? `<table><thead><tr><th>Control</th><th>A</th><th>B</th></tr></thead><tbody>${changed.map(p => `<tr><td>${esc(lab(p))}</td><td class="n">${esc(val(p, A.design))}</td><td class="n">${esc(val(p, B.design))}</td></tr>`).join('')}</tbody></table>` : '<p>Nothing yet: B is the same as A.</p>'}
      <h3 class="eyebrow" style="color:var(--s-ink-2);margin:16px 0 4px">What it did</h3><table><thead><tr><th></th><th>A</th><th>B</th><th>Change</th></tr></thead><tbody>${er.map(r => `<tr><td>${esc(r[0])}</td><td class="n">${cell(r[1])}</td><td class="n">${cell(r[2])}</td><td class="n">${dcell(r[1], r[2])}</td></tr>`).join('')}${prs.map(r => `<tr><td>${esc(r[0])}</td><td class="n">${cell(r[1], r[3])}</td><td class="n">${cell(r[2], r[3])}</td><td class="n">${dcell(r[1], r[2], r[3])}</td></tr>`).join('')}</tbody></table>
      <h3 class="eyebrow" style="color:var(--s-ink-2);margin:16px 0 4px">Warnings</h3><p style="font-size:15px">A: ${wa.length ? esc(wa.join(', ')) : 'none'}<br>B: ${wb.length ? esc(wb.join(', ')) : 'none'}</p>
      <div class="acts2"><button class="outlined" data-keepb>Keep B</button><button class="outlined" data-backa>Go back to A</button><button class="outlined" data-pinb>Pin B as the new A</button></div></div>`;
    c.hidden = false; requestAnimationFrame(() => c.classList.add('on'));
    const f = c.querySelector('[data-closecompare]'); if (f) f.focus();
  }

  /* ------------------------------------------------------------------ toast, live region */
  let toastTimer = null;
  function toast(msg, action) {
    const t = $('sl-toast'); t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button class="link" id="sl-toast-act">${esc(action.label)}</button>` : ''}`;
    t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 6000);
    if (action) $('sl-toast-act').onclick = () => { t.classList.remove('on'); action.fn(); };
  }
  let lastAnnounce = 0, announceTimer = null;
  function announce(s) { const go = () => { $('sl-live').textContent = s; lastAnnounce = now(); }; clearTimeout(announceTimer); if (now() - lastAnnounce > 1000) go(); else announceTimer = setTimeout(go, 1000); }

  /* ------------------------------------------------------------------ saving: hash, current, saved designs */
  let saveTimer = null;
  function currentBlob() { return { design: st.design, ui: { workbench: ui.workbench, part: ui.part }, pinned: st.pinned ? { design: st.pinned.design } : null }; }
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { const h = SL.hash.encode(st.design, ui, {}); if (W.history && W.history.replaceState) W.history.replaceState(null, '', location.pathname + location.search + h); } catch (e) { /* ignore */ }
      SL.store.set('current', currentBlob());
    }, 400);
  }
  function saveDesign(name, quiet) {
    const list = SL.store.get('saved', []), E = st.result && st.result.engine;
    const item = { id: 'd' + Date.now().toString(36), name: name || `${D.WORKBENCHES.find(w => w.id === ui.workbench).name}: ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`, when: Date.now(), hash: SL.hash.encode(st.design, ui, {}), thrust: E ? E.thrust : null, tsfc: E ? E.tsfc : null };
    list.unshift(item); while (list.length > 30) list.pop();
    const ok = SL.store.set('saved', list);
    if (!quiet) toast(ok ? `Saved as “${item.name}”.` : D.COPY.saveFail);
  }
  function loadHash(h, opts) {
    const r = SL.hash.decode(h); if (!r) return false;
    SL.replaceDesign(r.design, { source: 'hash', noHistory: !!(opts && opts.noHistory) });
    setWorkbench(r.ui.workbench, r.ui.part, { quiet: true });
    if (r.pinned) st.pinned = { design: r.pinned, result: null };
    if (r.adjusted + r.unknown > 0) toast(D.COPY.adjustedToast.replace('{n}', r.adjusted + r.unknown));
    if (r.mission) setTimeout(() => startMission(r.mission), 0);
    return true;
  }

  /* ------------------------------------------------------------------ result handling */
  let lastCommitPaths = [], pendingAfter = [];
  function afterResult(fn) { pendingAfter.push(fn); }
  SL.on('design-change', ev => {
    if (!ev.transient) lastCommitPaths = ev.paths || [];
    if (!ev.transient && ev.source !== 'undo') analogyShown = false;
    refreshControlValues();
    if (!ev.transient) { scheduleSave(); updateHistoryBtns(); }
    if (ev.source === 'undo' || ev.source === 'preset' || ev.source === 'hash' || ev.source === 'mission') { lastRowSig = ''; maybeRebuildControls(); renderDockHead(); renderStrip(); }
    if (!ev.transient && partWhyNot(ui.part)) setWorkbench(ui.workbench, null, { quiet: true });
  });
  SL.on('history', updateHistoryBtns);
  function updateHistoryBtns() { $('sl-undo').disabled = !SL.history.canUndo; $('sl-redo').disabled = !SL.history.canRedo; const us = $('sl-undo-sheet'); if (us) us.disabled = !SL.history.canUndo; }
  SL.on('result', ev => {
    const res = ev.result;
    if (res.ok && res.engine && !res.engineStale) lastGood = res;
    if (!ev.transient) {
      const prev = ev.prev;
      if (prev && res.ok && prev.ok) { ripple(lastCommitPaths, prev, res); const ch = buildChain(prev, res); if (ch && prev.engine && res.engine && Math.abs(res.engine.thrust / prev.engine.thrust - 1) + Math.abs(res.engine.tsfc / prev.engine.tsfc - 1) >= 0.001) { whyChain = ch; clearTimeout(whyTimer); whyTimer = setTimeout(() => { whyChain = null; renderEngineBar(); }, 8000); } }
      countTo(prev && prev.engine, res.engine);
      if (res.engine && (res.ok || (fin(res.engine.thrust) && res.engine.thrust > 0 && fin(res.engine.tsfc)))) { const last = hist[hist.length - 1]; if (!last || Math.abs(last.thrust - res.engine.thrust) > 1e-6 || Math.abs(last.tsfc - res.engine.tsfc) > 1e-6) { hist.push({ thrust: res.engine.thrust, tsfc: res.engine.tsfc, design: U.clone(st.design), fail: !res.ok }); /* failed designs stay as hollow grey marks (critique 26) */ if (hist.length > 200) hist.shift(); } }
      introOnCommit(lastCommitPaths, prev, res);
      if (ui.mode !== 'intro' && ui.mode !== 'mission') ui.mode = res.ok ? 'explore' : 'failed';
      if (ui.mode === 'failed' && res.ok) ui.mode = 'explore';
      if (prev && prev.ok && !res.ok) announce('This engine will not run. ' + ((res.fail && res.fail.text) || ''));
      else if (res.ok) announceCommit(prev, res);
      const newW = (res.warnings || []).filter(w => !(prev && prev.warnings || []).some(p => p.id === w.id) && w.kind === 'physics');
      if (newW.length) announce(newW.map(w => w.title).join('. ') + '.');
      if (!dragging && deltaBase) { clearTimeout(deltaTimer); deltaTimer = setTimeout(() => { deltaBase = null; renderAllValues(); }, 4000); }
      sceneLabel(res);
      const fns = pendingAfter; pendingAfter = []; fns.forEach(f => { try { f(); } catch (e) { console.error(e); } });
    }
    renderAllValues();
    missionOnResult(ev);
    if (!ev.transient) { renderCaption(); emitSafeRectSoon(); }
  });
  let srT = null; function emitSafeRectSoon() { clearTimeout(srT); srT = setTimeout(emitSafeRect, 30); }
  function renderAllValues(force) {
    if (!maybeRebuildControls() || force) { if (force) { lastRowSig = ''; maybeRebuildControls(); } }
    refreshControlValues(); renderLocal(); renderEngineBar(); renderChart(); if (!dragging) renderStrip(); drawFallback();
  }
  function announceCommit(prev, res) {
    if (!prev || !prev.engine || !res.engine) return;
    const k = partKey(), rd = (D.READOUTS[k] || [])[k === 'fan' || k === 'comp' ? 2 : 0];
    let s = '';
    if (rd) { const v = readoutValue(rd.key, rd, k, res), t = fmtReadout(rd.fmt, v); if (t) s += `${rd.label} ${t}${rd.unit === '%' ? ' percent' : rd.unit ? ' ' + rd.unit : ''}${rd.key === 'stallMargin' && v < 8 ? ', low' : ''}. `; }
    const dt = (res.engine.thrust / prev.engine.thrust - 1) * 100; if (Math.abs(dt) >= 0.1) s += `Thrust ${dt > 0 ? 'up' : 'down'} ${nf(Math.abs(dt), Math.abs(dt) >= 10 ? 0 : 1)} percent.`;
    if (s) announce(s);
  }
  function sceneLabel(res) {
    if (SL.scene && !usingFallback) return;    // the scene writes its own description
    const d = st.design, k = partKey();
    let s = '';
    if (ui.workbench === 'blade' && res.parts[k] && !res.parts[k].unavailable) { const r = d.rows[k]; s = `${partName(k)} wheel, ${r.count} blades${k !== 'turb' ? `, blade angle ${r.stagger} degrees` : ''}. ${res.parts[k].stalled ? 'Stalled: the air has broken away from the blades.' : 'Flow attached.'}`; }
    else if (k === 'nozzle' && res.parts.nozzle) s = `Nozzle, ${d.nozzle.type === 'cd' ? 'convergent-divergent' : 'convergent'}. ${res.parts.nozzle.regimeWord}.`;
    else if (k === 'inlet' && res.parts.inlet) s = `Inlet, ${d.inlet.type}. Shock: ${res.parts.inlet.shock.word}.`;
    else if (k === 'comb' && res.parts.comb) s = `Combustor, ${d.comb.layout}. ${res.parts.comb.blownOut ? 'The flame is out.' : 'Burning.'}`;
    else s = `Whole engine, bypass ratio ${d.arch.bpr}.`;
    $('sl-canvas').setAttribute('aria-label', s);
  }

  /* ------------------------------------------------------------------ the flat placeholder (only when the 3D scene is absent) */
  let usingFallback = false;
  function drawFallback() {
    if (!usingFallback) return;
    const cv = $('sl-fallback'), s = $('sl-stage'), w = s.clientWidth, h = s.clientHeight, dpr = Math.min(2, W.devicePixelRatio || 1);
    if (!w || !h) return;
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const res = R(), sr = lastSafe || { x: 24, y: 160, w: w - 108, h: h - 340 };
    const cx = sr.x + sr.w / 2, cy = sr.y + sr.h / 2, ink = '#f4f1ea';
    const k = partKey();
    if ((k === 'fan' || k === 'comp') && res && res.parts[k] && res.parts[k].span) {
      /* cascade: three blades seen from the tip, streaklines peel off when separated */
      const p = res.parts[k], s1 = p.span[1], pitch = Math.min(sr.h / 3.4, 110), chord = pitch * 1.25, sep = p.stalled ? 0 : p.sepStart;
      const stag = (90 - st.design.rows[k].stagger) * Math.PI / 180; // angle from axial
      for (let i = -1; i <= 1; i++) {
        const by = cy + i * pitch, bx = cx;
        const cam = (s1.camber || 20) * Math.PI / 180;
        ctx.save(); ctx.translate(bx, by); ctx.rotate(-(Math.PI / 2 - stag));
        ctx.beginPath(); ctx.moveTo(-chord / 2, 0); ctx.quadraticCurveTo(0, -chord * Math.tan(cam / 2) * 0.5 - 6, chord / 2, 0); ctx.quadraticCurveTo(0, -chord * Math.tan(cam / 2) * 0.5 + 2, -chord / 2, 0);
        ctx.fillStyle = '#9aa1ab'; ctx.fill(); ctx.strokeStyle = '#c9ced4'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
      }
      /* flow: air arrives along beta1 (blade frame), leaves along beta2 */
      const b1 = (s1.beta1 || 50) * Math.PI / 180, b2 = (s1.beta2 || 30) * Math.PI / 180;
      for (let j = -3; j <= 3; j++) {
        const y0 = cy + j * pitch / 2 + pitch / 4; ctx.save(); ctx.strokeStyle = CH ? CH.tempColor(15) : '#3f9cff'; ctx.globalAlpha = 0.75; ctx.lineWidth = 1.5;
        const x0 = cx - chord * 1.6, xm = cx, x1 = cx + chord * 1.6;
        ctx.beginPath(); ctx.moveTo(x0, y0 - Math.tan(b1) * (xm - x0) * 0.25);
        if (sep < 0.3) { ctx.setLineDash([6, 7]); ctx.globalAlpha = 0.45; }
        ctx.quadraticCurveTo(xm, y0, x1, y0 + Math.tan(b2) * (x1 - xm) * 0.25 * (sep < 0.3 ? 0.2 : 1)); ctx.stroke(); ctx.restore();
      }
      ctx.font = `500 14px "Inter Tight", system-ui`; ctx.fillStyle = 'rgba(244,241,234,.5)'; ctx.textAlign = 'center'; ctx.fillText('Looking down the blade from the tip: air flows left to right', cx, sr.y + sr.h - 6);
    } else {
      /* a large engine silhouette with the gas path coloured by temperature */
      const E = res && res.engine || (lastGood && lastGood.engine), L = sr.w * 0.9, x0 = cx - L / 2, H = Math.min(sr.h * 0.42, 130);
      ctx.save(); ctx.strokeStyle = 'rgba(244,241,234,.35)'; ctx.lineWidth = 1.5;
      const bpr = st.design.arch.bpr, fanH = H * (0.45 + 0.55 * clamp(bpr / 15, 0, 1));
      ctx.beginPath(); ctx.moveTo(x0, cy - fanH); ctx.lineTo(x0 + L * 0.45, cy - fanH * 0.92); ctx.moveTo(x0, cy + fanH); ctx.lineTo(x0 + L * 0.45, cy + fanH * 0.92); ctx.stroke();
      const core = H * 0.35;
      ctx.beginPath(); ctx.moveTo(x0 + L * 0.18, cy - core); ctx.lineTo(x0 + L * 0.46, cy - core * 0.6); ctx.lineTo(x0 + L * 0.8, cy - core * 0.95); ctx.lineTo(x0 + L, cy - core * 0.5);
      ctx.moveTo(x0 + L * 0.18, cy + core); ctx.lineTo(x0 + L * 0.46, cy + core * 0.6); ctx.lineTo(x0 + L * 0.8, cy + core * 0.95); ctx.lineTo(x0 + L, cy + core * 0.5); ctx.stroke(); ctx.restore();
      if (E && E.stations.length) { const g = ctx.createLinearGradient(x0, 0, x0 + L, 0); E.stations.forEach(s => g.addColorStop(clamp(s.x, 0, 1), CH.tempColor(s.T))); ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x0 + L, cy); ctx.stroke(); }
      const z = D.STRIP.zones.find(q => q.id === k);
      if (z && k !== 'engine') { ctx.strokeStyle = '#ff4f00'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + z.x0 * L, cy + fanH + 14); ctx.lineTo(x0 + z.x1 * L, cy + fanH + 14); ctx.stroke(); }
    }
  }
  let lastSafe = null; SL.on('safe-rect', r => { lastSafe = r; });

  /* ------------------------------------------------------------------ input wiring */
  function onRangeInput(inp, phase) {
    const row = inp.closest('.row'); if (!row) return;
    const c = findControl(row.dataset.cid), path = row.dataset.path, m = c ? (c.mult || 1) : (+inp.dataset.mult || 1);
    const v = +inp.value / m;
    setFill(inp);
    if (phase === 'input' && !dragging) {
      dragging = { path }; deltaBase = st.result; clearTimeout(deltaTimer); row.classList.add('dragging');
      if (ui.layout === 'sheet' && ui.detent === 'half') app.classList.add('focusdrag');
      if (path.startsWith('rig.blade.') && st.design.rig.blade.linked !== false) SL.set('rig.blade.linked', false, { transient: true, source: 'control' });
      if (path.startsWith('rig.comb.') && st.design.rig.comb.linked !== false) { const cb = R() && R().parts.comb; SL.set('rig.comb.linked', false, { transient: true }); if (cb) { SL.set('rig.comb.p3', +cb.P3.toFixed(1), { transient: true }); SL.set('rig.comb.t3', Math.round(cb.T3), { transient: true }); SL.set('rig.comb.far', +cb.far.toFixed(4), { transient: true }); } }
    }
    if (phase === 'input') SL.set(path, v, { transient: true, source: 'control' });
    else { SL.set(path, v, { transient: false, source: 'control' }); endDrag(row); }
    const vb = row.querySelector('.val'); if (vb && c) vb.textContent = ctlText(c, v); else if (vb) vb.textContent = nf(+inp.value, +inp.step < 1 ? (+inp.step < 0.1 ? 2 : 1) : 0) + (row.dataset.cid === 'thr' ? ' %' : row.dataset.cid === 'alt' ? ' km' : '');
    if (ui.mode === 'intro' && path !== 'rows.fan.stagger' && phase === 'change') endIntro();
  }
  function endDrag(row) { dragging = null; if (row) row.classList.remove('dragging'); setTimeout(() => app.classList.remove('focusdrag'), 300); lastRowSig = ''; setTimeout(() => { if (!dragging) { maybeRebuildControls(); renderStrip(); } }, 0); }
  function commitTyped(row, raw) {
    const c = findControl(row.dataset.cid), path = row.dataset.path; if (!c) return;
    const L = SL.limitsFor(SL.controlFor(path) || c, path, st.design), m = c.mult || 1;
    let v = parseFloat(String(raw).replace(',', '.')); if (!fin(v)) { refreshControlValues(); return; }
    v = v / m;
    if (v < L.min || v > L.max) { v = clamp(v, L.min, L.max); if (!RM()) { row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); } let hp = row.querySelector('.helper'); if (!hp) { hp = Doc.createElement('div'); hp.className = 'helper'; row.appendChild(hp); } hp.textContent = `Between ${ctlText(c, L.min)} and ${ctlText(c, L.max)}`; setTimeout(() => hp.remove(), 3000); }
    if (path.startsWith('rig.blade.')) SL.set('rig.blade.linked', false, { transient: true });
    SL.set(path, +v.toFixed(6), { source: 'control' });
  }
  function bind() {
    $('sl-tabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) { if (ui.mode === 'intro') endIntro(); setWorkbench(b.dataset.wb); } });
    $('sl-tabs').addEventListener('keydown', e => rovingKeys(e, '.tab', b => { if (ui.mode === 'intro') endIntro(); setWorkbench(b.dataset.wb); }));
    Doc.addEventListener('input', e => { const t = e.target; if (t.matches('input[type=range]')) { if (t.dataset.condpath) { condInput(t, false); return; } onRangeInput(t, 'input'); } });
    Doc.addEventListener('change', e => {
      const t = e.target;
      if (t.matches('input[type=range]')) { if (t.dataset.condpath) { condInput(t, true); return; } onRangeInput(t, 'change'); return; }
      if (t.matches('input[type=checkbox][data-auto]')) { SL.set(t.dataset.auto, t.checked, { source: 'control' }); return; }
      if (t.matches('select.sel')) { const row = t.closest('.row'); if (row.dataset.path === 'preset') { SL.apply({ preset: t.value }, { source: 'preset', label: 'Preset' }); toast(`Starting point: ${D.ENGINE_PRESETS.find(p => p.id === t.value).name}.`, { label: 'Undo', fn: () => SL.undo() }); } else { const c = findControl(row.dataset.cid); const o = optionsOf(c).find(o => String(o[0]) === t.value); SL.set(row.dataset.path, o ? o[0] : t.value, { source: 'control' }); } }
    });
    /* a pointerdown on a dimmed control ends the intro (DESIGN 1.1) */
    $('sl-dock').addEventListener('pointerdown', e => { if (ui.mode !== 'intro') return; const row = e.target.closest('.row'); if (row && !row.classList.contains('hero')) endIntro(); else if (e.target.closest('#sl-dock-head, .more-btn')) endIntro(); else if (row) { clearTimeout(introIdleTimer); } }, true);
    Doc.addEventListener('pointerup', () => { if (dragging) { const inp = Doc.querySelector(`.row[data-path="${dragging.path}"] input[type=range]`); if (inp) onRangeInput(inp, 'change'); } });
    Doc.addEventListener('click', onClick);
    Doc.addEventListener('keydown', onKey);
    $('sl-part').addEventListener('keydown', e => rovingKeys(e, '[role=radio]', b => setPart(b.dataset.part)));
    $('sl-chart-canvas').addEventListener('click', e => {
      const r = e.target.getBoundingClientRect(), hit = CH.pick(chartTab, chartData(), e.clientX - r.left, e.clientY - r.top); if (!hit) return;
      if (hit.span) { ui.span = hit.span; SL.emit('select', { span: hit.span }); renderChart(); }
      if (hit.hist != null && hist[hit.hist]) { SL.replaceDesign(hist[hit.hist].design, { source: 'preset', label: 'Restore' }); toast('Restored that design.', { label: 'Undo', fn: () => SL.undo() }); }
    });
    $('sl-strip').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.zone')) { e.preventDefault(); zoneClick(e.target.closest('.zone').dataset.zone); } });
    /* sheet grabber */
    const gr = $('sl-grabber'); let gy = null, gh = 0;
    gr.addEventListener('pointerdown', e => { gy = e.clientY; gh = sheetH(); gr.setPointerCapture(e.pointerId); $('sl-dock').style.transition = 'none'; });
    gr.addEventListener('pointermove', e => { if (gy == null) return; const hh = clamp(gh + (gy - e.clientY), 120, W.innerHeight - 92); app.style.setProperty('--sheet-h', hh + 'px'); });
    gr.addEventListener('pointerup', e => { if (gy == null) return; const hh = gh + (gy - e.clientY); gy = null; $('sl-dock').style.transition = ''; const opts = [['peek', peekH()], ['half', 440], ['full', W.innerHeight - 92]]; let best = opts[0]; for (const o of opts) if (Math.abs(o[1] - hh) < Math.abs(best[1] - hh)) best = o; if (Math.abs(hh - gh) < 6) best = ui.detent === 'peek' ? opts[1] : opts[0]; setDetent(best[0]); });
    gr.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); setDetent(ui.detent === 'peek' ? 'half' : 'full'); } if (e.key === 'ArrowDown') { e.preventDefault(); setDetent(ui.detent === 'full' ? 'half' : 'peek'); } });
    W.addEventListener('resize', () => { clearTimeout(bind.rt); bind.rt = setTimeout(() => { applyLayout(); renderStrip(); renderChart(); }, 80); });
    W.addEventListener('hashchange', () => { const h = location.hash; const r = SL.hash.decode(h); if (r && SL.hash.encode(st.design, ui, {}) !== h) loadHash(h); });
    Doc.addEventListener('visibilitychange', () => { if (SL.scene && SL.scene.setPaused) try { SL.scene.setPaused(Doc.hidden || ui.detent === 'full'); } catch (e) { /* ignore */ } });
    if (W.ResizeObserver) new ResizeObserver(() => emitSafeRectSoon()).observe($('sl-caption'));
    /* scene -> UI */
    SL.on('handle-drag', ev => { if (ev.phase === 'start') { dragging = { path: ev.path }; deltaBase = st.result; if (ui.mode === 'intro' && ev.path !== 'rows.fan.stagger') endIntro(); } let hv = ev.value; const hm = /^rows\.(\w+)\.stagger$/.exec(ev.path); if (hm) { const D = window.ShapeLabData, cd = D && D.CONTROLS.blade.find(c => c.id === 'stagger'); if (cd) { const lo = typeof cd.min === 'object' ? cd.min[hm[1]] : cd.min, hi = typeof cd.max === 'object' ? cd.max[hm[1]] : cd.max; if (lo != null && hi != null) hv = Math.min(hi, Math.max(lo, hv)); } } SL.set(ev.path, hv, { transient: ev.phase !== 'end', source: 'handle' }); if (ev.phase === 'end') endDrag(null); });
    SL.on('scene-pick', ev => { if (ev && ev.block) { ui.selectedBlock = ev.block; SL.emit('select', { block: ev.block }); renderLocal(); } });
    SL.on('quality-change', () => { /* charts already cap at 30 fps */ });
  }
  function condInput(t, commit) {
    const v = +t.value / (+t.dataset.mult || 1), row = t.closest('.row'), vb = row && row.querySelector('.val');
    setFill(t);
    if (vb) vb.textContent = t.dataset.condpath === 'cond.M' ? 'Mach ' + nf(+t.value, 2) : nf(+t.value, +t.step < 1 ? 1 : 0) + (t.dataset.condpath === 'cond.alt' ? ' km' : ' %');
    if (!commit && !dragging) { dragging = { path: t.dataset.condpath }; deltaBase = st.result; }
    SL.set(t.dataset.condpath, v, { transient: !commit, source: 'control' });
    if (commit) { endDrag(null); const p = Doc.querySelector('#sl-popover .chiprow'); if (p) for (const b of p.querySelectorAll('[data-cond]')) { const k = D.CONDITIONS.find(q => q.id === b.dataset.cond); b.setAttribute('aria-pressed', Math.abs(k.cond.alt - st.design.cond.alt) < 1 && Math.abs(k.cond.M - st.design.cond.M) < 0.001); } }
  }
  function rovingKeys(e, sel, act) {
    const items = Array.from(e.currentTarget.querySelectorAll(sel)).filter(b => !b.disabled); const i = items.indexOf(Doc.activeElement); if (i < 0) return;
    let j = null; if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % items.length; else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + items.length) % items.length; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = items.length - 1;
    if (j == null) return; e.preventDefault(); items[j].focus(); act(items[j]);
  }
  function zoneClick(z) {
    if (ui.mode === 'intro') endIntro();
    const zz = D.STRIP.zones.find(q => q.id === z); if (!zz) return;
    setWorkbench(zz.bench, zz.part);
  }
  function applyPartPreset(pp) {
    const part = partKey(), d = st.design, base = SL.presets.design(d.preset), patch = {};
    const root = part === 'fan' || part === 'comp' || part === 'turb' ? 'rows.' + part : part;
    if (pp.patch === 'reset') { const src = U.getPath(base, root); for (const k of Object.keys(src)) patch[root + '.' + k] = src[k]; }
    else for (const k of Object.keys(pp.patch)) { let v = pp.patch[k]; if (v === 'auto' && k === 'primaryAir') { const phiOv = R() && R().parts.comb ? R().parts.comb.phiOverall : 0.45, def = ({ conventional: 1.0, rql: 1.8, 'lean-premix': 0.6 })[pp.patch.strategy || d.comb.strategy]; v = clamp(Math.round(phiOv / def * 100), 15, 85); } patch[root + '.' + k] = v; }
    if (pp.cond) for (const k of Object.keys(pp.cond)) patch['cond.' + k] = pp.cond[k];
    SL.apply(patch, { source: 'preset', label: pp.name });
    toast(`${pp.name}.`, { label: 'Undo', fn: () => SL.undo() });
  }
  function onClick(e) {
    const t = e.target, q = s => t.closest(s);
    let b;
    if (q('[data-close]')) return closeAll();
    if ((b = q('#sl-part [role=radio]'))) { if (ui.mode === 'intro') endIntro(); return setPart(b.dataset.part); }
    if ((b = q('.row [role=radio][data-val]'))) { const row = b.closest('.row'), c = findControl(row.dataset.cid); const o = optionsOf(c).find(o => String(o[0]) === b.dataset.val); if (ui.mode === 'intro') endIntro(); SL.set(row.dataset.path, o ? o[0] : b.dataset.val, { source: 'control' }); return; }
    if ((b = q('.val[data-val]'))) { const row = b.closest('.row'); const c = findControl(row.dataset.cid); if (!c) return; const v = displayValue(c, row.dataset.path); const inp = Doc.createElement('input'); inp.type = 'number'; inp.className = 'val-input'; inp.step = c.step * (c.mult || 1); inp.value = fin(v) ? +(v * (c.mult || 1)).toFixed(6) : ''; inp.setAttribute('aria-label', c.label + ' value'); b.replaceWith(inp); inp.focus(); inp.select(); let done = false; const fin2 = ok => { if (done) return; done = true; if (ok) commitTyped(row, inp.value); const nb = Doc.createElement('button'); nb.className = 'val'; nb.dataset.val = '1'; nb.textContent = ctlText(c, displayValue(c, row.dataset.path)); nb.setAttribute('aria-label', 'Type an exact ' + c.label.toLowerCase()); inp.replaceWith(nb); }; inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); fin2(true); } if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fin2(false); } }); inp.addEventListener('blur', () => fin2(true)); return; }
    if ((b = q('[data-info]'))) return openControlDetail(b.dataset.info, b);
    if ((b = q('[data-showmaths]'))) { if (lastDetail) (lastDetail.kind === 'control' ? openControlDetail : openReadoutDetail)(lastDetail.id, lastDetail.anchor, true); return; }
    if ((b = q('[data-readout]'))) return openReadoutDetail(b.dataset.readout, b);
    if ((b = q('[data-er]'))) return openReadoutDetail(b.dataset.er, b);
    if ((b = q('#sl-more-toggle'))) { if (ui.mode === 'intro') endIntro(); moreOpen = !moreOpen; renderControls(); return; }
    if ((b = q('[data-sect]'))) { openSection = openSection === b.dataset.sect ? null : b.dataset.sect; if (!openSection) openSection = '__none'; renderControls(); return; }
    if ((b = q('[data-relink]'))) { if (b.dataset.relink === 'blade') SL.apply({ 'rig.blade.linked': true, 'rig.blade.speed': 100, 'rig.blade.flow': 100 }, { source: 'control', label: 'Relink' }); else SL.apply({ 'rig.comb.linked': true, 'rig.comb.p3': null, 'rig.comb.t3': null, 'rig.comb.far': null }, { source: 'control', label: 'Relink', raw: true }); return; }
    if ((b = q('[data-toa]'))) { SL.set(b.dataset.toa, U.getPath(st.pinned.design, b.dataset.toa), { source: 'control' }); return; }
    if ((b = q('.ctab'))) { chartTab = b.dataset.chart; renderChartTabs(); renderChart(); return; }
    if (q('#sl-chart-tablebtn')) { showTable = !showTable; drawChartNow(); return; }
    if (q('#sl-chart-expand')) return openBigChart();
    if (q('#sl-allnums')) return openPartNumbers();
    if ((b = q('#sl-model-part'))) return openModelCard();
    if (q('#sl-model-engine')) return openModelCard('cycle');
    if ((b = q('[data-open]'))) { const k = b.dataset.open; if (k === 'level') return openLevel(b); if (k === 'model') return openModelCard(lastDetail && lastDetail.kind === 'readout' && D.ENGINE_READOUTS.some(r => r.key === lastDetail.id) ? 'cycle' : modelKey()); if (k === 'missions') return openMissions(); return; }
    if ((b = q('button[data-level]'))) { ui.level = +b.dataset.level; prefs.level = ui.level; savePrefs(); app.dataset.level = ui.level; closeAll(); renderDock(); renderCaption(); renderView(); toast(`Level: ${D.LEVELS[ui.level - 1].name}. Controls, charts and popovers now show this level.`); return; }
    if ((b = q('[data-mission]'))) { return startMission(b.dataset.mission); }
    if ((b = q('[data-predict]'))) { mScratch.predicted = b.dataset.predict; missionsStore.predicted[ui.mission] = b.dataset.predict; saveMissions(); mScratch.measure0 = predictMeasure(D.MISSIONS.find(x => x.id === ui.mission), st.result); renderMissionCard(); return; }
    if (q('#sl-hint')) { mScratch.hint++; renderMissionCard(); return; }
    if (q('#sl-leave')) return leaveMission();
    if (q('#sl-intro-skip')) { endIntro(); return; }
    if (q('#sl-intro-fix')) { SL.set('rows.fan.stagger', SL.presets.design(st.design.preset).rows.fan.stagger, { source: 'control', label: 'Fix it' }); introStep = 'fixed'; renderCaption(); return; }
    if (q('#sl-intro-next')) { endIntro(); startMission('B2'); return; }
    if (q('#sl-fail-undo')) { SL.undo(); return; }
    if (q('#sl-fail-show')) return openWarnings();
    if (q('#sl-warn')) return openWarnings();
    if ((b = q('[data-goto]'))) { closeAll(); return gotoPart(b.dataset.goto); }
    if ((b = q('#sl-cond')) || (b = q('#sl-cond-sheet'))) return openCond(b);
    if ((b = q('[data-cond]'))) { const k = D.CONDITIONS.find(x => x.id === b.dataset.cond); SL.apply({ 'cond.alt': k.cond.alt, 'cond.M': k.cond.M, 'cond.dT': 0 }, { source: 'control', label: k.name }); openCond($('sl-cond')); return; }
    if (q('#sl-numbers-link')) return openNumbers();
    if (q('#sl-why')) return openChain();
    if ((b = q('#sl-strip .zone'))) return zoneClick(b.dataset.zone);
    if ((b = q('[data-v]'))) return viewAction(b.dataset.v);
    if ((b = q('#sl-view-menu'))) return openViewMenu(b);
    if ((b = q('[data-setpose]'))) { ui.pose = b.dataset.setpose; SL.emit('view-change', { pose: ui.pose, overlay: ui.overlay, field: ui.field }); return openViewMenu($('sl-view-menu')); }
    if ((b = q('[data-setov]'))) { if (ui.workbench === 'duct') ui.field = b.dataset.setov; else ui.overlay = b.dataset.setov; SL.emit('view-change', { pose: ui.pose, overlay: ui.overlay, field: ui.field }); return openViewMenu($('sl-view-menu')); }
    if ((b = q('[data-v2]'))) { viewAction('whole'); return closeAll(); }
    if (q('#sl-missions-btn')) return openMissions();
    if (q('#sl-compare-btn')) return st.pinned ? openCompare() : pinA();
    if (q('[data-opencompare]')) return openCompare();
    if (q('[data-unpin]')) return clearA();
    if (q('[data-closecompare]')) { const c = $('sl-compare'); c.classList.remove('on'); setTimeout(() => { c.hidden = true; }, 420); return; }
    if (q('[data-keepb]')) return clearA();
    if (q('[data-backa]')) { const a = st.pinned.design; SL.replaceDesign(a, { source: 'preset', label: 'Back to A' }); toast('Back to A.', { label: 'Undo', fn: () => SL.undo() }); return openCompare(); }
    if (q('[data-pinb]')) { pinA(); return openCompare(); }
    if (q('[data-swap]')) { const a = U.clone(st.pinned.design); st.pinned = { design: U.clone(st.design), result: st.result }; SL.replaceDesign(a, { source: 'preset', label: 'Swap A and B' }); SL.emit('compare-change', { pinned: st.pinned }); afterResult(() => openCompare()); return; }
    if (q('#sl-undo') || q('#sl-undo-sheet')) return SL.undo();
    if (q('#sl-redo')) return SL.redo();
    if (q('#sl-share')) return share();
    if ((b = q('#sl-more'))) return openMenu(b);
    if ((b = q('#sl-preset'))) { const list = ui.workbench === 'engine' ? D.ENGINE_PRESETS : (D.PART_PRESETS[partKey()] || []); openPop(`<h2>${ui.workbench === 'engine' ? 'Engines' : 'Presets for the ' + esc(partName(partKey()).toLowerCase())}</h2><div class="menu" role="menu">${list.map(p => `<button role="menuitem" data-pp="${p.id}" style="flex-direction:column;align-items:flex-start;justify-content:center;padding:8px 10px"><span style="font-weight:600">${esc(p.name)}</span><span style="font-size:14px;color:var(--s-ink-2)">${esc(p.desc)}</span></button>`).join('')}</div>`, b, { label: 'Presets' }); return; }
    if ((b = q('[data-pp]'))) { closeAll(); if (ui.workbench === 'engine') { SL.apply({ preset: b.dataset.pp }, { source: 'preset', label: 'Preset' }); toast(`Starting point: ${D.ENGINE_PRESETS.find(p => p.id === b.dataset.pp).name}.`, { label: 'Undo', fn: () => SL.undo() }); } else { const pp = (D.PART_PRESETS[partKey()] || []).find(p => p.id === b.dataset.pp); if (pp) applyPartPreset(pp); } return; }
    if ((b = q('[data-menu]'))) return menuAction(b.dataset.menu, b);
    if ((b = q('button[data-sheettab]'))) { app.dataset.sheettab = b.dataset.sheettab; if (ui.detent === 'peek') setDetent('half'); else { renderSheetTabs(); renderChart(); } return; }
    if ((b = q('[data-openhash]'))) { const s = SL.store.get('saved', []).find(x => x.id === b.dataset.openhash); if (s) { closeAll(); loadHash(s.hash); toast(`Opened “${s.name}”.`, { label: 'Undo', fn: () => SL.undo() }); } return; }
    if ((b = q('[data-delsaved]'))) { SL.store.set('saved', SL.store.get('saved', []).filter(x => x.id !== b.dataset.delsaved)); return openDesigns(); }
  }
  function menuAction(k, b) {
    closeAll();
    if (k === 'compare') return st.pinned ? openCompare() : pinA();
    if (k === 'share') return share();
    if (k === 'redo') return SL.redo();
    if (k === 'save') return saveDesign();
    if (k === 'designs') return openDesigns();
    if (k === 'level') return openLevel(b);
    if (k === 'keys') return openShortcuts();
    if (k === 'theme') { ui.theme = ui.theme === 'dark' ? 'light' : 'dark'; prefs.theme = ui.theme; savePrefs(); app.dataset.theme = ui.theme; renderChart(); return; }
    if (k === 'motion') { playMotion = !playMotion; app.classList.toggle('rm', RM()); SL.emit('view-change', { pose: ui.pose, overlay: ui.overlay, field: ui.field, playMotion }); return; }
    if (k === 'resetPart') { const part = partKey(), base = SL.presets.design(st.design.preset), patch = {}; const root = ['fan', 'comp', 'turb'].includes(part) ? 'rows.' + part : part === 'engine' ? 'arch' : part; const src = U.getPath(base, root); for (const p of Object.keys(U.leaves(src))) patch[root + '.' + p] = U.getPath(src, p); SL.apply(patch, { source: 'preset', label: 'Reset part', raw: true }); toast(D.COPY.resetToast, { label: 'Undo', fn: () => SL.undo() }); return; }
    if (k === 'resetAll') { if (st.pinned) clearA(); SL.apply({ preset: st.design.preset }, { source: 'preset', label: 'Reset everything' }); toast(D.COPY.resetToast, { label: 'Undo', fn: () => SL.undo() }); return; }
  }
  function share() {
    const url = location.origin + location.pathname + SL.hash.encode(st.design, ui, {});
    const done = () => toast(D.COPY.copied);
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, () => toast('Copy this link: ' + url)); else toast('Copy this link: ' + url); } catch (e) { toast('Copy this link: ' + url); }
    if (W.history && W.history.replaceState) W.history.replaceState(null, '', SL.hash.encode(st.design, ui, {}));
  }
  function onKey(e) {
    const t = e.target, typing = t && (t.tagName === 'INPUT' && (t.type === 'number' || t.type === 'text') || t.tagName === 'SELECT' || t.isContentEditable);
    if (e.key === 'Escape') { if (!$('sl-card').hidden || !$('sl-popover').hidden) { e.preventDefault(); return closeAll(); } if ($('sl-compare').classList.contains('on')) { $('sl-compare').classList.remove('on'); setTimeout(() => { $('sl-compare').hidden = true; }, 420); return; } if (ui.layout === 'sheet' && ui.detent !== 'peek') return setDetent(ui.detent === 'full' ? 'half' : 'peek'); if (dragging) { SL.cancelGesture(); endDrag(null); } return; }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) { if (typing) return; e.preventDefault(); return e.shiftKey ? SL.redo() : SL.undo(); }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    /* focus trap inside an open card */
    if (e.key === 'Tab') { const card = !$('sl-card').hidden ? $('sl-card') : null; if (card) { const f = Array.from(card.querySelectorAll('button, [href], input, select')).filter(x => !x.disabled && x.offsetParent); if (f.length) { const a = f[0], z = f[f.length - 1]; if (e.shiftKey && Doc.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && Doc.activeElement === z) { e.preventDefault(); a.focus(); } } } return; }
    if (t && t.type === 'range' && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) return;
    const k = e.key;
    if (k >= '1' && k <= '4') { const wb = D.WORKBENCHES[+k - 1]; if (ui.mode === 'intro') endIntro(); setWorkbench(wb.id); return; }
    if (k === '[' || k === ']') { const parts = D.WORKBENCHES.find(w => w.id === ui.workbench).parts; const i = parts.findIndex(p => p.id === ui.part); const j = (i + (k === ']' ? 1 : -1) + parts.length) % parts.length; setPart(parts[j].id); return; }
    if (k === 'm' || k === 'M') return openMissions();
    if (k === 'a' || k === 'A') return st.pinned ? openCompare() : pinA();
    if (k === 'r' || k === 'R') return viewAction('reset');
    if (k === '?') return openShortcuts();
  }

  /* ------------------------------------------------------------------ the scene (A), guarded */
  function initScene() {
    const canvas = $('sl-canvas');
    const fallback = why => { usingFallback = true; $('sl-fallback').hidden = false; if (why) console.info('[ShapeLab] using the flat placeholder: ' + why); renderCaption(); drawFallback(); sceneLabel(st.result || { parts: {} }); };
    if (!SL.scene || typeof SL.scene.init !== 'function') { fallback('3D scene script not loaded'); return; }
    const webgl = (() => { if (P.nogl === '1' || !W.THREE) return false; try { const c = Doc.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
    try {
      const p = SL.scene.init(canvas, { tier: P.tier || null, reducedMotion: RM(), webgl });
      if (p && p.then) p.then(() => { emitSafeRect(); SL.emit('view-change', { pose: ui.pose, overlay: ui.overlay, field: ui.field }); if (st.result) SL.emit('result', { result: st.result, prev: null, transient: false, scope: 'all', replay: true }); }, err => { console.warn('[ShapeLab] scene init failed', err); fallback('scene init failed'); });
      if (!webgl) usingFallback = false;
    } catch (err) { console.warn('[ShapeLab] scene init threw', err); fallback('scene init threw'); }
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    /* the design: hash > saved session > preset (intro) */
    let fromHash = false, restored = false;
    const h = location.hash;
    const hr = h && SL.hash.decode(h);
    if (hr) { st.design = hr.design; ui.workbench = hr.ui.workbench; ui.part = hr.ui.part; if (hr.pinned) st.pinned = { design: hr.pinned, result: null }; fromHash = true; if (hr.adjusted + hr.unknown > 0) setTimeout(() => toast(D.COPY.adjustedToast.replace('{n}', hr.adjusted + hr.unknown)), 400); if (hr.mission) setTimeout(() => startMission(hr.mission), 50); }
    else if (prefs.introDone || P.intro === '0') {
      const cur = SL.store.get('current', null);
      if (cur && cur.design && cur.design.v === 1) { try { const base = SL.presets.design(cur.design.preset); const merged = U.clone(base); for (const [p, v] of Object.entries(U.leaves(cur.design))) if (U.getPath(base, p) !== undefined) U.setPath(merged, p, v); st.design = merged; if (cur.ui) { ui.workbench = cur.ui.workbench || 'blade'; ui.part = cur.ui.part || 'fan'; } if (cur.pinned && cur.pinned.design) st.pinned = { design: cur.pinned.design, result: null }; restored = true; } catch (e) { /* fall back to preset */ } }
    }
    const intro = !fromHash && !prefs.introDone && P.intro !== '0';
    if (intro) { st.design = SL.presets.design(D.ENGINE_PRESETS[0].id); ui.workbench = 'blade'; ui.part = 'fan'; ui.mode = 'intro'; }
    else ui.mode = 'explore';
    void restored;
    if (partWhyNot(ui.part)) { const ps = D.WORKBENCHES.find(w => w.id === ui.workbench).parts.map(p => p.id).filter(p => !partWhyNot(p)); ui.part = ps[0]; }
    ui.pose = POSES[poseBench()][0];
    applyLayout(); renderTabs(); renderDock(); renderCaption(); renderView(); renderEngineBar(); renderStrip(); renderTopPill(); updateHistoryBtns();
    bind();
    initScene();
    /* presets as grey rings in the design space (evaluated lazily, off the critical path) */
    setTimeout(() => { try { presetPts = D.ENGINE_PRESETS.map(p => { const d = SL.presets.design(p.id); d.cond = U.clone(st.design.cond); const r = SL.physics.evaluate(d, { scope: 'part', part: 'none' }); return r.engine ? { thrust: r.engine.thrust, tsfc: r.engine.tsfc, name: p.name } : null; }).filter(Boolean); if (chartTab === 'space') renderChart(); } catch (e) { presetPts = []; } }, 1500);
    /* first physics answer; pinned A gets its own result */
    SL.physics.refresh();
    if (st.pinned && !st.pinned.result) { try { st.pinned.result = SL.physics.evaluate(st.pinned.design); } catch (e) { /* ignore */ } renderAllValues(true); }
    if (ui.mode === 'intro') { introBase = st.result; introIdlePulse(); SL.emit('mode-change', { mode: 'intro', mission: null }); }
    W.ShapeLab.ui = { setWorkbench, setPart, startMission, pinA, clearA, openCompare, openModelCard, openWarnings, saveDesign, loadHash, endIntro, setDetent, get introStep() { return introStep; }, get usingFallback() { return usingFallback; }, missions: D.MISSIONS, renderAll: () => renderAllValues(true) };
    app.dataset.ready = '1';
  }
  boot();
})();
