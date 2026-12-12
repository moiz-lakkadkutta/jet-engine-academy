/* ============================================================================
   Jet Engine Academy kit · sim/safejson.js  (JetSafeJSON)
   Reading JSON that came from outside the page (a loaded file, a pasted code, a #deck= link), as data only:
     - a byte cap is checked before anything is parsed (8 KB by default);
     - the text is parsed with JSON.parse, never evaluated and never written into the page with innerHTML;
     - the result is copied into null-prototype objects, key by key, and any key named __proto__, constructor or
       prototype is refused (named in the error), so nothing can reach Object.prototype;
     - nesting deeper than 8 levels is refused.
   JetSafeJSON.parse(text, { maxBytes }) -> { ok: true, value } | { ok: false, code, field, message }
   codes: 'size' (over the cap), 'json' (not JSON), 'key' (a forbidden key; field names its path), 'depth'.
   JetSafeJSON.isPlain(o): a non-array object (null-prototype or plain).
   Browser: window.JetSafeJSON. Node: require('kit/sim/safejson.js').
   ============================================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetSafeJSON = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const MAX_BYTES = 8192, MAX_DEPTH = 8;
  const FORBIDDEN = ['__proto__', 'constructor', 'prototype'];
  const utf8Length = s => (typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(s).length : unescape(encodeURIComponent(s)).length);
  class Refused extends Error { constructor(code, field, message) { super(message); this.code = code; this.field = field; } }
  /* deep copy into null-prototype objects; refuses forbidden keys */
  function harden(v, path, depth) {
    if (depth > MAX_DEPTH) throw new Refused('depth', path, `"${path || 'the file'}" is nested too deeply.`);
    if (Array.isArray(v)) return v.map((x, i) => harden(x, path ? `${path}.${i}` : String(i), depth + 1));
    if (v && typeof v === 'object') {
      const o = Object.create(null);
      for (const k of Object.keys(v)) {
        const p = path ? `${path}.${k}` : k;
        if (FORBIDDEN.includes(k)) throw new Refused('key', p, `"${p}" is not allowed in this file.`);
        o[k] = harden(v[k], p, depth + 1);
      }
      return o;
    }
    return v;
  }
  function parse(text, opts = {}) {
    const max = opts.maxBytes || MAX_BYTES;
    if (typeof text !== 'string') return { ok: false, code: 'json', field: null, message: 'Nothing to read.' };
    const n = text.length > max * 4 ? Infinity : utf8Length(text);
    if (n > max) return { ok: false, code: 'size', field: null, message: `This is ${n === Infinity ? 'far' : Math.ceil(n / 1024) + ' KB,'} over the ${Math.round(max / 1024)} KB limit.` };
    let raw;
    try { raw = JSON.parse(text); } catch (e) { return { ok: false, code: 'json', field: null, message: 'This is not valid JSON.' }; }
    try { return { ok: true, value: harden(raw, '', 0) }; } catch (e) { if (e instanceof Refused) return { ok: false, code: e.code, field: e.field, message: e.message }; throw e; }
  }
  const isPlain = o => !!o && typeof o === 'object' && !Array.isArray(o);
  return Object.freeze({ MAX_BYTES, FORBIDDEN, parse, harden: v => harden(v, '', 0), isPlain, utf8Length });
});
