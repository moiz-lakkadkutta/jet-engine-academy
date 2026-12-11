/* Shape Lab state: window.ShapeLab with the shared design object, a tiny event bus, undo history,
   and the URL-hash and localStorage codecs (DESIGN.md 11.2, 11.4, 7.2, 7.3).
   Only ShapeLab.set and ShapeLab.apply write the design. UMD so the codecs can be tested in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(root, require('./sl-data.js'));
  else root.ShapeLab = factory(root, root.ShapeLabData);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root, DATA) {
  'use strict';

  /* ---------- url switches (DESIGN 7.2, house spec 7.2): ?nogl=1&tier=low&theme=light&rm=1&debug=1&intro=0 */
  function readParams() {
    const out = {};
    try {
      const add = s => { for (const [k, v] of new URLSearchParams(s)) out[k] = v; };
      if (root.location) { add(root.location.search); const h = root.location.hash.replace(/^#/, ''); for (const part of h.split('&')) { const [k, v] = part.split('='); if (['nogl', 'tier', 'theme', 'rm', 'debug', 'intro'].includes(k)) out[k] = v == null ? '1' : decodeURIComponent(v); } }
    } catch (e) { /* no location (Node) */ }
    return out;
  }
  const params = readParams();
  const DEBUG = params.debug === '1';

  /* ---------- small utilities */
  const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
  function getPath(o, path) { const ks = path.split('.'); let c = o; for (const k of ks) { if (c == null) return undefined; c = c[k]; } return c; }
  function setPath(o, path, v) { const ks = path.split('.'); let c = o; for (let i = 0; i < ks.length - 1; i++) { if (c[ks[i]] == null || typeof c[ks[i]] !== 'object') c[ks[i]] = {}; c = c[ks[i]]; } c[ks[ks.length - 1]] = v; }
  function leaves(o, pre, out) { out = out || {}; for (const k of Object.keys(o || {})) { const v = o[k], p = pre ? pre + '.' + k : k; if (v && typeof v === 'object' && !Array.isArray(v)) leaves(v, p, out); else out[p] = v; } return out; }
  function diffPaths(a, b) { const la = leaves(a), lb = leaves(b), out = []; for (const k of new Set(Object.keys(la).concat(Object.keys(lb)))) if (JSON.stringify(la[k]) !== JSON.stringify(lb[k])) out.push(k); return out; }
  function hashOf(o) { const s = typeof o === 'string' ? o : JSON.stringify(o); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }

  /* ---------- control index by concrete path */
  const PARTS_OF = { blade: ['fan', 'comp', 'turb'] };
  const CTRL = {};
  for (const bench of Object.keys(DATA.CONTROLS)) for (const c of DATA.CONTROLS[bench]) {
    const paths = c.path.includes('{part}') ? PARTS_OF.blade.map(p => [p, c.path.replace('{part}', p)]) : [[null, c.path]];
    for (const [part, p] of paths) if (!CTRL[p]) CTRL[p] = Object.assign({}, c, { bench, concretePart: part });
  }
  function controlFor(path) { return CTRL[path] || null; }
  function limitsFor(c, path, design) {
    if (!c || c.type) return null;
    const part = c.concretePart || (path.startsWith('comb.') && design ? design.comb.layout : null);
    const pick = v => (v && typeof v === 'object') ? (v[part] != null ? v[part] : Object.values(v)[0]) : v;
    /* controls state min / max / step as shown (value x mult); limits are returned in stored units */
    const m = c.mult || 1;
    return { min: pick(c.min) / m, max: pick(c.max) / m, step: c.step / m };
  }
  function decimalsOf(step) { const s = String(step); return s.includes('.') ? s.split('.')[1].length : 0; }

  /* ---------- event bus */
  const handlers = {};
  function on(name, fn) { (handlers[name] = handlers[name] || []).push(fn); return fn; }
  function off(name, fn) { const a = handlers[name]; if (a) { const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); } }
  function emit(name, payload) {
    if (DEBUG && root.console && name !== 'result') console.log('[ShapeLab]', name, payload);
    for (const fn of (handlers[name] || []).slice()) { try { fn(payload); } catch (e) { if (root.console) console.error('[ShapeLab] handler for ' + name + ' failed', e); } }
  }

  /* ---------- state (DESIGN 11.2). design is filled by the adapter from the default preset. */
  const state = {
    design: null, result: null, resultLive: null, pinned: null,
    ui: { workbench: 'blade', part: 'fan', span: 'mid', pose: 'wheel', overlay: 'flow', field: 'temperature', selectedBlock: null, mode: 'intro', mission: null,
          level: 1, detent: 'peek', layout: 'dock', theme: 'dark', reducedMotion: false },
    caps: {}
  };

  /* preset designs come from the adapter (ShapeLab.presets.design(id)) */
  const presets = { design: null, list: DATA.ENGINE_PRESETS };
  function presetDesign(id) { if (!presets.design) throw new Error('ShapeLab: no preset provider yet'); return presets.design(id); }

  /* ---------- history */
  const H = { undo: [], redo: [], gesture: null, max: 50 };
  function pushHistory(before, after, paths, label) {
    if (JSON.stringify(before) === JSON.stringify(after)) return;
    H.undo.push({ before, after, paths, label }); if (H.undo.length > H.max) H.undo.shift();
    H.redo.length = 0; emit('history', { canUndo: true, canRedo: false });
  }

  /* ---------- writing the design */
  function coerce(path, value) {
    const c = controlFor(path);
    if (c && !c.type && typeof value === 'number' && isFinite(value)) {
      const L = limitsFor(c, path, state.design);
      if (L && L.min != null) value = Math.min(L.max, Math.max(L.min, value));
    }
    return value;
  }
  function set(path, value, opts) {
    opts = opts || {};
    const before = H.gesture ? null : clone(state.design);
    if (opts.transient && !H.gesture) H.gesture = { before, paths: new Set() };
    const prev = getPath(state.design, path);
    value = opts.raw ? value : coerce(path, value);
    if (JSON.stringify(prev) !== JSON.stringify(value)) setPath(state.design, path, value);
    if (H.gesture) H.gesture.paths.add(path);
    if (!opts.transient) {
      const g = H.gesture; H.gesture = null;
      const b = g ? g.before : before, paths = g ? Array.from(g.paths) : [path];
      if (!opts.noHistory) pushHistory(b, clone(state.design), paths, opts.label);
      emit('design-change', { paths, source: opts.source || 'control', transient: false });
    } else emit('design-change', { paths: [path], source: opts.source || 'control', transient: true });
  }
  /* apply a patch { path: value, ... }; a 'preset' key loads that engine preset first. One undoable step. */
  function apply(patch, opts) {
    opts = opts || {};
    const before = clone(state.design);
    let paths = [];
    if (patch && patch.preset != null) {
      const fresh = presetDesign(patch.preset);
      paths = diffPaths(state.design, fresh); state.design = fresh;
    }
    for (const k of Object.keys(patch || {})) if (k !== 'preset') { const v = opts.raw ? patch[k] : coerce(k, patch[k]); if (JSON.stringify(getPath(state.design, k)) !== JSON.stringify(v)) { setPath(state.design, k, v); paths.push(k); } }
    H.gesture = null;
    if (!opts.noHistory) pushHistory(before, clone(state.design), paths, opts.label);
    emit('design-change', { paths, source: opts.source || 'preset', transient: false });
    return paths;
  }
  function replaceDesign(d, opts) { opts = opts || {}; const before = clone(state.design); const paths = before ? diffPaths(before, d) : ['*']; state.design = clone(d); if (before && !opts.noHistory) pushHistory(before, clone(d), paths, opts.label); emit('design-change', { paths, source: opts.source || 'preset', transient: false }); }
  function undo() { const h = H.undo.pop(); if (!h) return false; H.redo.push(h); state.design = clone(h.before); emit('design-change', { paths: h.paths, source: 'undo', transient: false }); emit('history', { canUndo: H.undo.length > 0, canRedo: true }); return true; }
  function redo() { const h = H.redo.pop(); if (!h) return false; H.undo.push(h); state.design = clone(h.after); emit('design-change', { paths: h.paths, source: 'undo', transient: false }); emit('history', { canUndo: true, canRedo: H.redo.length > 0 }); return true; }
  function cancelGesture() { if (H.gesture) { state.design = H.gesture.before; H.gesture = null; emit('design-change', { paths: [], source: 'undo', transient: false }); } }

  /* ---------- URL hash codec (DESIGN 7.2) */
  function fmtVal(path, v) {
    if (typeof v === 'number') { const c = controlFor(path); const dec = c && c.step ? Math.min(6, decimalsOf(+(c.step / (c.mult || 1)).toPrecision(6))) : 4; return String(+v.toFixed(dec)); }
    if (typeof v === 'boolean') return v ? 'true' : 'false';
    if (v === null) return 'null';
    return encodeURIComponent(String(v));
  }
  function diffList(design) {
    const base = presetDesign(design.preset), lb = leaves(base), ld = leaves(design), out = [];
    for (const p of Object.keys(ld)) { if (p.startsWith('cond.') || p === 'v' || p === 'preset') continue; if (JSON.stringify(ld[p]) !== JSON.stringify(lb[p])) out.push(p + ':' + fmtVal(p, ld[p])); }
    return out.join(',');
  }
  function encodeDesignPart(design) {
    const c = design.cond;
    return { p: design.preset, d: diffList(design), cond: [Math.round(c.alt), +c.M.toFixed(2), +(c.dT || 0).toFixed(1), +c.throttle.toFixed(2)].join(',') };
  }
  function encodeHash(design, ui, extra) {
    extra = extra || {};
    const e = encodeDesignPart(design), parts = [];
    parts.push('w=' + ui.workbench, 'part=' + ui.part, 'p=' + e.p);
    if (e.d) parts.push('d=' + e.d);
    parts.push('cond=' + e.cond);
    if (ui.mission) parts.push('m=' + ui.mission);
    if (extra.pinned) { const a = encodeDesignPart(extra.pinned); parts.push('a=' + encodeURIComponent('p=' + a.p + (a.d ? '&d=' + a.d : '') + '&cond=' + a.cond)); }
    return '#' + parts.join('&');
  }
  function parseValue(base, raw) {
    raw = decodeURIComponent(raw);
    if (typeof base === 'number') { const n = parseFloat(raw); return isFinite(n) ? n : undefined; }
    if (typeof base === 'boolean') return raw === 'true' || raw === '1';
    if (base === null) { if (raw === 'null') return null; const n = parseFloat(raw); return isFinite(n) ? n : raw; }
    if (typeof base === 'string') return raw;
    return undefined;
  }
  /* returns { design, ui, adjusted, unknown, mission, pinned } or null when the hash has no design */
  function decodeDesign(map) {
    const ids = DATA.ENGINE_PRESETS.map(p => p.id);
    let adjusted = 0, unknown = 0;
    const pid = ids.includes(map.p) ? map.p : (map.p ? (adjusted++, ids[0]) : ids[0]);
    const design = presetDesign(pid);
    if (map.d) for (const item of map.d.split(',')) {
      const i = item.indexOf(':'); if (i < 0) { unknown++; continue; }
      const path = item.slice(0, i), raw = item.slice(i + 1), base = getPath(design, path);
      if (base === undefined || (base && typeof base === 'object')) { unknown++; continue; }
      let v = parseValue(base, raw); if (v === undefined) { adjusted++; continue; }
      const c = controlFor(path);
      if (c && !c.type && typeof v === 'number') { const L = limitsFor(c, path, design); if (L && (v < L.min || v > L.max)) { v = Math.min(L.max, Math.max(L.min, v)); adjusted++; } }
      if (c && c.type === 'enum') { const ok = (Array.isArray(c.options) ? c.options : []).some(o => String(o[0]) === String(v)); if (!ok && Array.isArray(c.options)) { adjusted++; continue; } }
      setPath(design, path, v);
    }
    if (map.cond) {
      const [alt, M, dT, thr] = map.cond.split(',').map(parseFloat);
      const cl = (v, lo, hi, d) => { if (!isFinite(v)) return d; if (v < lo || v > hi) adjusted++; return Math.min(hi, Math.max(lo, v)); };
      design.cond = { alt: cl(alt, 0, 20000, 0), M: cl(M, 0, 3, 0), dT: cl(dT, -40, 40, 0), throttle: cl(thr, 0.2, 1, 1) };
    }
    return { design, adjusted, unknown };
  }
  function decodeHash(hash) {
    const h = (hash || '').replace(/^#/, ''); if (!h) return null;
    const map = {}; for (const part of h.split('&')) { const i = part.indexOf('='); if (i > 0) map[part.slice(0, i)] = part.slice(i + 1); }
    if (!map.p && !map.d && !map.w) return null;
    const r = decodeDesign(map);
    const wbs = DATA.WORKBENCHES.map(w => w.id), w = wbs.includes(map.w) ? map.w : 'blade';
    const parts = DATA.WORKBENCHES.find(x => x.id === w).parts.map(p => p.id);
    r.ui = { workbench: w, part: parts.includes(map.part) ? map.part : parts[0] };
    r.mission = map.m && DATA.MISSIONS.some(m => m.id === map.m) ? map.m : null;
    if (map.a) { try { const am = {}; for (const part of decodeURIComponent(map.a).split('&')) { const i = part.indexOf('='); if (i > 0) am[part.slice(0, i)] = part.slice(i + 1); } r.pinned = decodeDesign(am).design; } catch (e) { /* ignore a broken A */ } }
    return r;
  }

  /* ---------- localStorage (DESIGN 7.3) */
  const PREFIX = 'jea.shapeLab.v1.';
  const store = {
    get(key, def) { try { const s = root.localStorage && root.localStorage.getItem(PREFIX + key); return s ? JSON.parse(s) : def; } catch (e) { return def; } },
    set(key, v) { try { root.localStorage.setItem(PREFIX + key, JSON.stringify(v)); return true; } catch (e) { return false; } },
    remove(key) { try { root.localStorage.removeItem(PREFIX + key); } catch (e) { /* ignore */ } }
  };

  /* number of controls that differ between two designs (for mission E4) */
  function changedCount(a, b) { return diffPaths(a, b).filter(p => !p.startsWith('cond.') && p !== 'preset' && controlFor(p)).length; }

  return {
    state, params, DEBUG, on, off, emit, set, apply, replaceDesign, undo, redo, cancelGesture,
    get: path => getPath(state.design, path),
    history: { get canUndo() { return H.undo.length > 0; }, get canRedo() { return H.redo.length > 0; }, clear() { H.undo.length = 0; H.redo.length = 0; }, get size() { return H.undo.length; } },
    hash: { encode: encodeHash, decode: decodeHash, diffList },
    store, presets, controlFor, limitsFor, changedCount,
    util: { clone, getPath, setPath, leaves, diffPaths, hashOf, decimalsOf },
    data: DATA, physics: null, scene: null, ui: null
  };
});
