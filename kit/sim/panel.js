/* ============================================================================
   Jet Engine Academy kit · sim/panel.js  (JetSimPanel)
   The parts of the simulator standard a learner touches (Phase 2 plan step 6, kit/DESIGN.md §8):
     - the searchable "all variables" panel, so the default view can stay calm;
     - the SI / Imperial switch (kit/sim/units.js);
     - save, load and share as JSON ({ schema: 'jea.sim/1', model, modelVersion, spec, op, health, units });
     - the results area's solver states.
   Pure functions (tested in node, kit/sim/test/panel.test.js):
     search(entries, query)            the entries matching every word of the query (label, symbol, path, station, group)
     clamp(entry, x, units)            { value, clamped, text }: x held inside the entry's validity range, with the flag
                                       "Clamped to 2,000 K (the most this model allows)."
     serialize(state)                  the save file's text
     parseSave(text, model)            { ok: true, data, notices } | { ok: false, field, message }: 8 KB cap, data only,
                                       null-prototype own-key merge, __proto__ / constructor / prototype refused,
                                       schema / model / version checked by name, numbers finite and clamped
   DOM (browser only; every string goes in with textContent, never innerHTML):
     mountVariables(el, opts)  mountResults(el)  mountSaveLoad(el, opts)
   States, as kit/DESIGN.md §8 sets them: out-of-range input clamped and flagged beside the field; a solve that does not
   converge keeps the last good result, greyed, with the solver's message at the top; an empty search shows
   "No variable matches" with a clear button; a failed clipboard write shows the text in a selected read-only field;
   switching units commits the field being edited first; a JSON load error shows inline in the load dialog, naming the
   field, and nothing resets.
   Needs kit/sim/units.js and kit/sim/safejson.js first in the browser. Styles: kit/sim/panel.css.
   Browser: window.JetSimPanel. Node: require('kit/sim/panel.js') (pure functions only).
   ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./units.js'), require('./safejson.js'), null);
  else root.JetSimPanel = factory(root.JetUnits, root.JetSafeJSON, root);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (U, Safe, win) {
  'use strict';
  if (!U || !Safe) throw new Error('JetSimPanel needs JetUnits (kit/sim/units.js) and JetSafeJSON (kit/sim/safejson.js) loaded first.');
  const SCHEMA = 'jea.sim/1';
  const MSG = Object.freeze({
    noMatch: 'No variable matches',
    clampMax: v => `Clamped to ${v} (the most this model allows).`,
    clampMin: v => `Clamped to ${v} (the least this model allows).`,
    copied: 'Copied.',
    copyByHand: 'Copy this text by hand:'
  });

  /* ---------------------------------------------------------------- search */
  const norm = s => String(s == null ? '' : s).toLowerCase();
  function haystack(e) { return [e.label, e.symbol, e.path || e.id, e.group, e.groupLabel, e.station ? 'station ' + e.station : '', e.station].map(norm).join(' \u0001 '); }
  function search(entries, query) {
    const words = norm(query).split(/\s+/).filter(Boolean);
    if (!words.length) return entries.slice();
    return entries.filter(e => { const h = haystack(e); return words.every(w => h.includes(w)); });
  }

  /* ---------------------------------------------------------------- clamping */
  const range = e => (Array.isArray(e.valid) ? e.valid : [e.min, e.max]);
  function clamp(e, x, units) {
    const [lo, hi] = range(e);
    if (typeof x !== 'number' || !Number.isFinite(x)) return { value: e.default, clamped: true, text: `${e.label}: not a number.` };
    if (x > hi) return { value: hi, clamped: true, text: MSG.clampMax(U.withUnit(hi, e.dim, units, 5)) };
    if (x < lo) return { value: lo, clamped: true, text: MSG.clampMin(U.withUnit(lo, e.dim, units, 5)) };
    return { value: x, clamped: false, text: '' };
  }

  /* ---------------------------------------------------------------- save, load, share */
  function serialize(state) {
    const o = { schema: SCHEMA, model: state.model, modelVersion: state.modelVersion, spec: state.spec || {}, op: state.op || null, health: state.health || {}, units: state.units === 'imp' ? 'imp' : 'si' };
    return JSON.stringify(o, null, 1);
  }
  const majorMinor = v => String(v || '').split('.').slice(0, 2).join('.');
  const leaves = (o, pre = '', out = []) => { for (const k of Object.keys(o)) { const p = pre ? `${pre}.${k}` : k, v = o[k]; if (Safe.isPlain(v)) leaves(v, p, out); else out.push([p, v]); } return out; };
  const setIn = (o, path, v) => { const ks = path.split('.'); let c = o; for (let i = 0; i < ks.length - 1; i++) { if (!Safe.isPlain(c[ks[i]])) c[ks[i]] = Object.create(null); c = c[ks[i]]; } c[ks[ks.length - 1]] = v; };
  /* model = { id, version, variables: [entry] (spec inputs), health: [entry] (paths relative to health), keep: [spec keys kept as is] } */
  function parseSave(text, model) {
    const p = Safe.parse(text);
    if (!p.ok) return { ok: false, field: p.field, message: p.message };
    const o = p.value, bad = (field, message) => ({ ok: false, field, message });
    if (!Safe.isPlain(o)) return bad(null, 'This is not a simulator file.');
    if (o.schema !== SCHEMA) return bad('schema', o.schema === undefined ? 'The file has no "schema" field, so it is not a simulator file.' : `"schema" is ${JSON.stringify(String(o.schema)).slice(0, 40)}; this page reads ${SCHEMA}.`);
    if (o.model !== model.id) return bad('model', `"model" is ${JSON.stringify(String(o.model)).slice(0, 40)}; this page runs "${model.id}".`);
    if (typeof o.modelVersion !== 'string') return bad('modelVersion', 'The file has no "modelVersion".');
    if (majorMinor(o.modelVersion) !== majorMinor(model.version)) return bad('modelVersion', `"modelVersion" is ${o.modelVersion.slice(0, 20)}; this page runs ${model.version}. Files from version ${majorMinor(model.version)}.x load here.`);
    if (o.spec !== undefined && !Safe.isPlain(o.spec)) return bad('spec', '"spec" must be an object.');
    if (o.health !== undefined && !Safe.isPlain(o.health)) return bad('health', '"health" must be an object.');
    if (o.op != null && !Safe.isPlain(o.op)) return bad('op', '"op" must be an object or null.');
    if (o.units !== undefined && o.units !== 'si' && o.units !== 'imp') return bad('units', '"units" must be "si" or "imp".');
    const notices = [], spec = Object.create(null), health = Object.create(null);
    const byPath = new Map(model.variables.map(v => [v.path, v])), hByPath = new Map((model.health || []).map(v => [v.path, v])), keep = model.keep || ['name', 'arch'];
    for (const [path, v] of leaves(o.spec || {})) {
      const top = path.split('.')[0];
      if (keep.includes(top)) { setIn(spec, top, o.spec[top]); continue; }
      const e = byPath.get(path);
      if (!e) { notices.push({ field: `spec.${path}`, text: `spec.${path} was not recognised and was left out.` }); continue; }
      const r = readValue(e, v, `spec.${path}`); if (r.error) return bad(`spec.${path}`, r.error);
      if (r.notice) notices.push(r.notice); setIn(spec, path, r.value);
    }
    for (const [path, v] of leaves(o.health || {})) {
      const e = hByPath.get(path);
      if (!e) { notices.push({ field: `health.${path}`, text: `health.${path} was not recognised and was left out.` }); continue; }
      const r = readValue(e, v, `health.${path}`); if (r.error) return bad(`health.${path}`, r.error);
      if (r.notice) notices.push(r.notice); setIn(health, path, r.value);
    }
    let op = null;
    if (o.op) {
      op = Object.create(null);
      for (const k of Object.keys(o.op)) {
        const v = o.op[k];
        if (['alt_m', 'mach', 'dT_K'].includes(k)) { if (typeof v !== 'number' || !Number.isFinite(v)) return bad(`op.${k}`, `op.${k} must be a finite number.`); op[k] = v; }
        else if (k === 'control') { if (!Safe.isPlain(v) || typeof v.mode !== 'string' || (v.value != null && !(typeof v.value === 'number' && Number.isFinite(v.value)))) return bad('op.control', 'op.control must be { mode, value } with a finite value.'); op.control = Safe.harden({ mode: v.mode, value: v.value == null ? null : v.value }); }
        else notices.push({ field: `op.${k}`, text: `op.${k} was not recognised and was left out.` });
      }
    }
    return { ok: true, data: { schema: SCHEMA, model: o.model, modelVersion: o.modelVersion, spec, op, health, units: o.units || 'si' }, notices };
  }
  function readValue(e, v, field) {
    if (e.type === 'enum') return e.options.includes(v) ? { value: v } : { error: `${field} must be one of ${e.options.join(', ')}.` };
    if (e.type === 'bool') return typeof v === 'boolean' ? { value: v } : { error: `${field} must be true or false.` };
    if (v === null && e.nullable) return { value: null };
    if (e.special && v === e.special) return { value: v };
    if (typeof v !== 'number' || !Number.isFinite(v)) return { error: `${field} must be a finite number.` };
    const c = clamp(e, v, 'si');
    return c.clamped ? { value: c.value, notice: { field, text: `${e.label}: ${c.text}` } } : { value: v };
  }

  /* ---------------------------------------------------------------- DOM */
  const doc = () => (win && win.document) || null;
  function h(tag, attrs, ...kids) {
    const el = doc().createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) { if (v == null || v === false) continue; if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : String(v)); }
    for (const c of kids) if (c != null) el.appendChild(typeof c === 'string' ? doc().createTextNode(c) : c);
    return el;
  }
  /* opts = { entries, get(entry) -> SI value, set(entry, SI value), units: 'si' | 'imp', onUnits(sys), groups: [[key, label]] }
     -> { el, setUnits(sys), refresh(), count } */
  function mountVariables(el, opts) {
    let units = opts.units === 'imp' ? 'imp' : 'si', query = '';
    const groupLabel = g => ((opts.groups || []).find(x => x[0] === g) || [g, g])[1];
    const entries = opts.entries.map(e => Object.assign({ groupLabel: groupLabel(e.group) }, e));
    const search_ = h('input', { type: 'search', class: 'jsim-search', 'aria-label': 'Search variables', placeholder: 'Search variables, symbols or stations' });
    const si = h('button', { type: 'button', class: 'jsim-unit', 'aria-pressed': 'true', text: 'SI' }), imp = h('button', { type: 'button', class: 'jsim-unit', 'aria-pressed': 'false', text: 'Imperial' });
    const list = h('div', { class: 'jsim-list' }), empty = h('div', { class: 'jsim-empty', hidden: true }, h('p', { text: MSG.noMatch }), h('button', { type: 'button', class: 'jsim-btn', text: 'Clear search', onclick: () => { search_.value = ''; query = ''; render(); search_.focus(); } }));
    el.textContent = '';
    el.appendChild(h('div', { class: 'jsim-panel' }, h('div', { class: 'jsim-bar' }, search_, h('div', { class: 'jsim-units', role: 'group', 'aria-label': 'Units' }, si, imp)), empty, list));
    /* commit the field being edited before anything that re-renders (the units switch) */
    const commitActive = () => { const a = doc().activeElement; if (a && list.contains(a) && a.dataset.path) a.dispatchEvent(new Event('change', { bubbles: true })); };
    const switchTo = sys => { commitActive(); units = sys; si.setAttribute('aria-pressed', String(sys === 'si')); imp.setAttribute('aria-pressed', String(sys === 'imp')); render(); if (opts.onUnits) opts.onUnits(sys); };
    si.addEventListener('mousedown', e => e.preventDefault()); imp.addEventListener('mousedown', e => e.preventDefault());
    si.addEventListener('click', () => switchTo('si')); imp.addEventListener('click', () => switchTo('imp'));
    search_.addEventListener('input', () => { query = search_.value; render(); });
    function row(e) {
      const flag = h('p', { class: 'jsim-flag', 'aria-live': 'polite' }), val = opts.get(e), id = 'jsim-' + (e.path || e.id).replace(/[^\w-]/g, '-');
      let input;
      if (e.type === 'enum') { input = h('select', { id, class: 'jsim-in', 'data-path': e.path }); for (const o of e.options) input.appendChild(h('option', { value: o, text: o, selected: o === val })); }
      else if (e.type === 'bool') input = h('input', { id, type: 'checkbox', class: 'jsim-in', 'data-path': e.path, checked: !!val });
      else input = h('input', { id, type: 'text', inputmode: 'decimal', class: 'jsim-in', 'data-path': e.path, value: typeof val === 'number' ? String(+U.toDisplay(val, e.dim, units).toPrecision(7)) : (val == null ? '' : String(val)), readonly: e.kind === 'output' });
      let last = input.value;   // a removed or re-blurred field can fire change again: commit each typed value once
      input.addEventListener('change', () => {
        if (e.type !== 'enum' && e.type !== 'bool') { if (input.value === last) return; last = input.value; }
        if (e.type === 'enum') return opts.set(e, input.value);
        if (e.type === 'bool') return opts.set(e, input.checked);
        const x = U.parse(input.value);
        if (x === null && e.nullable) { flag.textContent = ''; return opts.set(e, null); }
        if (x === undefined || x === null) { flag.textContent = `${e.label}: type a number.`; return; }
        const c = clamp(e, U.fromDisplay(x, e.dim, units), units);
        flag.textContent = c.text; if (c.clamped) last = input.value = String(+U.toDisplay(c.value, e.dim, units).toPrecision(7));
        opts.set(e, c.value);
      });
      return h('div', { class: 'jsim-row' }, h('label', { for: id, class: 'jsim-label' }, h('span', { text: e.label }), h('span', { class: 'jsim-sym', text: e.symbol + (e.station ? ` · ${e.station}` : '') })), h('span', { class: 'jsim-field' }, input, h('span', { class: 'jsim-u', text: U.label(e.dim, units) })), flag);
    }
    function render() {
      const hits = search(entries, query); list.textContent = ''; empty.hidden = hits.length > 0;
      let g = null, box = null;
      for (const e of hits) { if (e.group !== g) { g = e.group; box = h('section', { class: 'jsim-group' }, h('h4', { text: e.groupLabel })); list.appendChild(box); } box.appendChild(row(e)); }
    }
    render();
    return { el, setUnits: switchTo, refresh: render, count: entries.length, units: () => units };
  }
  /* -> { show(result, rows) }: rows = [{ label, value (display text) }]. A result with converged false keeps the last good
     table, greyed, and puts the solver's message at the top. */
  function mountResults(el) {
    const msg = h('p', { class: 'jsim-solver', role: 'status', hidden: true }), table = h('table', { class: 'jsim-results' });
    el.textContent = ''; el.appendChild(msg); el.appendChild(table);
    let good = false;
    return {
      show(result, rows) {
        const failed = !result || result.converged === false;
        if (failed) { msg.hidden = false; msg.textContent = (result && result.error) || 'The engine did not solve at this point.'; table.classList.toggle('jsim-stale', good); return false; }
        msg.hidden = true; msg.textContent = ''; table.classList.remove('jsim-stale'); table.textContent = '';
        for (const r of rows) table.appendChild(h('tr', null, h('th', { scope: 'row', text: r.label }), h('td', { text: r.value })));
        good = true; return true;
      }
    };
  }
  /* opts = { model: { id, version, variables, health }, state() -> save state, load(data, notices), filename } */
  function mountSaveLoad(el, opts) {
    const out = h('div', { class: 'jsim-share', hidden: true }), err = h('p', { class: 'jsim-error', role: 'alert' });
    const area = h('textarea', { class: 'jsim-paste', rows: 6, 'aria-label': 'Simulator JSON' }), file = h('input', { type: 'file', accept: 'application/json,.json', 'aria-label': 'Load a JSON file' });
    const dlg = h('div', { class: 'jsim-dialog', role: 'dialog', 'aria-label': 'Load a simulator file', hidden: true }, file, area, err,
      h('div', { class: 'jsim-actions' }, h('button', { type: 'button', class: 'jsim-btn', text: 'Load', onclick: () => tryLoad(area.value) }), h('button', { type: 'button', class: 'jsim-btn', text: 'Cancel', onclick: () => { dlg.hidden = true; } })));
    function tryLoad(text) {
      const r = parseSave(text, opts.model);
      if (!r.ok) { err.textContent = r.field ? `${r.field}: ${r.message}` : r.message; return false; }   // nothing resets
      err.textContent = ''; dlg.hidden = true; opts.load(r.data, r.notices); return true;
    }
    file.addEventListener('change', () => { const f = file.files && file.files[0]; if (!f) return; if (f.size > Safe.MAX_BYTES) { err.textContent = `This file is ${Math.ceil(f.size / 1024)} KB, over the 8 KB limit.`; return; } f.text().then(t => { area.value = t; tryLoad(t); }); });
    function save() { const blob = new Blob([serialize(opts.state())], { type: 'application/json' }), a = h('a', { href: URL.createObjectURL(blob), download: opts.filename || 'engine.json' }); doc().body.appendChild(a); a.click(); a.remove(); }
    function share() {
      const text = serialize(opts.state());
      const fallback = () => { out.textContent = ''; const ta = h('textarea', { class: 'jsim-paste', readonly: true, rows: 6, 'aria-label': 'Share text' }); ta.value = text; out.appendChild(h('p', { text: MSG.copyByHand })); out.appendChild(ta); out.hidden = false; ta.focus(); ta.select(); };
      const cb = win.navigator && win.navigator.clipboard;
      if (!cb || !cb.writeText) return Promise.resolve(fallback());
      return cb.writeText(text).then(() => { out.textContent = MSG.copied; out.hidden = false; }, fallback);
    }
    el.appendChild(h('div', { class: 'jsim-actions' }, h('button', { type: 'button', class: 'jsim-btn', text: 'Save JSON', onclick: save }), h('button', { type: 'button', class: 'jsim-btn', text: 'Load JSON', onclick: () => { err.textContent = ''; dlg.hidden = false; area.focus(); } }), h('button', { type: 'button', class: 'jsim-btn', text: 'Share', onclick: share })));
    el.appendChild(dlg); el.appendChild(out);
    return { save, share, load: tryLoad, dialog: dlg };
  }

  return Object.freeze({ SCHEMA, MSG, search, clamp, serialize, parseSave, mountVariables, mountResults, mountSaveLoad });
});
