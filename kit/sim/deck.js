/* ============================================================================
   Jet Engine Academy kit · sim/deck.js  (JetDeck)
   The engine deck: the learner's engine as a portable, versioned object that travels in links
   (docs/designs/engine-deck.md §2; kit/DESIGN.md §8 for the messages).

     { v: 1, arch: 'turbofan2s', esn: '011', name: 'ESN 011',
       design: { alt_m, mach, W_kgps, BPR, FPR, ..., limN2 },   // frozen in module 03, never changed by matching
       rated:  { Fn_SLS_N },                                   // the engine's own 100 %: core SLS rating, no cal
       cal:    { dEffFan, dBleedHPT, dPburner } }              // calibration modifiers, written only by "Lock calibration"

   Every field, its core path, unit, precision and range: kit/sim/registry.js (ranges live only there).

   Encoding (canonical, so a round trip is exact):
     1. every number is stored at its field's precision (decimals) and keys are written in registry order;
     2. compact JSON -> UTF-8 -> base64url (no padding);
     3. CRC-32 (IEEE) of the JSON bytes, 8 lower-case hex digits, after a dot:   #deck=<base64url>.<crc32>
   The whole encoded string may be at most 8 KB (8,192 characters); it is checked before anything is decoded.

   Reading, case by case (decode never throws and never resets anything silently):
     over 8 KB, not base64url, bad checksum, not JSON, a __proto__ / constructor / prototype key, or not a deck
                                -> rejected, "This engine link is damaged. Showing the standard ESN 011."
     v newer than CURRENT       -> rejected, "This engine was made with a newer version of the course. ..."
     v older                    -> migrated (kit/sim/deck-migrate.js), notice naming the fields that got defaults
     arch other than turbofan2s -> rejected, "This engine type opens in the Workbench." with the link
     a field out of range       -> clamped, "<Field> was <value>; set to <limit>, the nearest allowed value."
     an unknown or non-finite field -> dropped, "<field> was not recognised and was left out."
     a field missing (v1)       -> its default, "This engine was missing some fields. These fields got default values: ..."

   Load order (JetDeck.load): the #deck= fragment, then the stored deck (localStorage 'jet-deck'), then the
   standard ESN 011 deck. A deck taken from the fragment is stored as 'jet-deck'; the deck it replaces moves to
   'jet-deck-previous' ("previous engine"). A rejected fragment loads the standard ESN 011 and stores nothing.

   Temporary mode (the deck return contract, plan K2; kit/sim/return.js): when the fragment holds return= (valid
   or not), the deck loads the same way but nothing is written: not 'jet-deck', not 'jet-deck-previous', and
   save(storage, deck, { hash }) with that hash is a no-op. load() then says temporary: true.

   Needs kit/reference/reference.js (JetRef), kit/sim/safejson.js, kit/sim/deck-migrate.js, kit/sim/registry.js and
   the simulator core loaded first in the browser. Browser: window.JetDeck. Node: require('kit/sim/deck.js').
   ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../reference/reference.js'), require('./safejson.js'), require('./deck-migrate.js'), require('./registry.js'), () => require('../../simulator/core/engine-sim.js'));
  else root.JetDeck = factory(root.JetRef, root.JetSafeJSON, root.JetDeckMigrate, root.JetSimRegistry, () => root.EngineSim);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (JetRef, Safe, Migrate, Reg, getSim) {
  'use strict';
  if (!JetRef || !Safe || !Migrate || !Reg) throw new Error('JetDeck needs JetRef, JetSafeJSON, JetDeckMigrate and JetSimRegistry loaded first.');
  const CURRENT = Migrate.CURRENT, MAX_CHARS = 8192;
  const STORE_KEY = 'jet-deck', STORE_PREVIOUS = 'jet-deck-previous';
  const TOP = ['v', 'arch', 'esn', 'name', 'design', 'rated', 'cal'];
  const MSG = Object.freeze({
    damaged: 'This engine link is damaged. Showing the standard ESN 011.',
    newer: 'This engine was made with a newer version of the course. Showing the standard ESN 011.',
    older: f => `This engine was made with an older version of the course. These fields got default values: ${f}.`,
    missing: f => `This engine was missing some fields. These fields got default values: ${f}.`,
    clamp: (label, was, to) => `${label} was ${was}; set to ${to}, the nearest allowed value.`,
    unknown: f => `${f} was not recognised and was left out.`,
    arch: 'This engine type opens in the Workbench.'
  });
  const WORKBENCH = 'simulator/workbench/index.html';

  /* ---------------------------------------------------------------- bytes: UTF-8, base64url, CRC-32 */
  const utf8 = s => new TextEncoder().encode(s);
  const unutf8 = b => new TextDecoder('utf-8', { fatal: true }).decode(b);
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function b64url(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 3) {
      const n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0), left = bytes.length - i;
      s += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + (left > 1 ? B64[(n >> 6) & 63] : '') + (left > 2 ? B64[n & 63] : '');
    }
    return s;
  }
  function unb64url(s) {
    if (!/^[A-Za-z0-9_-]*$/.test(s) || s.length % 4 === 1) return null;
    const out = new Uint8Array(Math.floor(s.length * 3 / 4));
    let o = 0;
    for (let i = 0; i < s.length; i += 4) {
      const c = [0, 1, 2, 3].map(j => (i + j < s.length ? B64.indexOf(s[i + j]) : -1));
      const n = (c[0] << 18) | (c[1] << 12) | ((c[2] < 0 ? 0 : c[2]) << 6) | (c[3] < 0 ? 0 : c[3]);
      out[o++] = (n >> 16) & 255; if (c[2] >= 0) out[o++] = (n >> 8) & 255; if (c[3] >= 0) out[o++] = n & 255;
    }
    const bytes = out.slice(0, o);
    return b64url(bytes) === s ? bytes : null;   // canonical only: no stray low bits
  }
  const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(bytes) { let c = 0xFFFFFFFF; for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8); return ((c ^ 0xFFFFFFFF) >>> 0).toString(16).padStart(8, '0'); }

  /* ---------------------------------------------------------------- the standard ESN 011 deck (from JetRef)
     Designed at its take-off point (sea level, static, ISA: the tree model's take-off table, g3a), so the core's SLS
     rating is ESN 011's canonical take-off and the ICAO thrust fractions are taken from it. Owner decision 2026-12-12. */
  const R = k => JetRef.get(k);
  const DEFAULT_DESIGN = {
    alt_m: () => R('esn011.takeoff.alt'), mach: () => R('esn011.takeoff.M'), W_kgps: () => R('esn011.takeoff.W2'), BPR: () => R('esn011.takeoff.BPR'),
    FPR: () => R('esn011.takeoff.FPR'), fanRootPRfrac: () => (R('esn011.takeoff.FPRroot') - 1) / (R('esn011.takeoff.FPR') - 1), PRbooster: () => R('esn011.takeoff.PRboost'),
    OPR: () => R('esn011.takeoff.OPR'), T4_K: () => R('esn011.takeoff.T4'), N1_rpm: () => R('esn011.takeoff.N1'), N2_rpm: () => R('esn011.takeoff.N2'),
    effFan: () => R('esn011.design.eFan'), effLPC: () => R('esn011.design.eBooster'), effHPC: () => R('esn011.design.eHPC'), effHPT: () => R('esn011.design.eHPT'), effLPT: () => R('esn011.design.eLPT'),
    recInlet: () => R('esn011.design.piInlet'), dPfanCore: () => 0, dPcompDuct: () => 1 - R('esn011.design.piICD'), dPburner: () => 1 - R('esn011.design.piBurner'),
    etaBurner: () => R('esn011.design.etaBurner'), dPturbDuct: () => 1 - R('esn011.design.piITD'), dPjetpipe: () => 1 - R('esn011.design.piTailpipe'), dPbypass: () => 1 - R('esn011.design.piBypass'),
    bleedCool_NGV: () => R('esn011.design.coolNGV'), bleedCool_HPT: () => R('esn011.design.coolRotor'), bleedCool_LPT: () => 0, bleedCabin: () => R('esn011.design.bleedCabin'),
    offtake_kW: () => R('esn011.design.powerOfftake') / 1000, mechHP: () => R('esn011.design.etaMechHP'), mechLP: () => R('esn011.design.etaMechLP'),
    CvCore: () => R('esn011.design.cvCore'), CvBypass: () => R('esn011.design.cvBypass'),
    limT4_K: () => R('esn011.takeoff.T4'), limT45_K: () => null,
    /* speed red lines as a fraction of design (take-off) speed: the comparator's type-certificate max / 100 % speed */
    limN1: () => R('genx_1b67_p2.limit.N1max') / R('genx_1b67_p2.limit.N1_100'), limN2: () => R('genx_1b67_p2.limit.N2max') / R('genx_1b67_p2.limit.N2_100')
  };
  const obj = () => Object.create(null);
  /* the core's SLS rating (maximum thrust within all limits) of a deck's frozen design, no cal: rated.Fn_SLS_N */
  function rate(deck) {
    const S = getSim(), f = Reg.field('rated.Fn_SLS_N');
    const r = S.design(Reg.deckToSpec(deck)).run(Object.assign({}, Reg.RATED_OP, { control: Object.assign({}, Reg.RATED_OP.control) }));
    if (!r.converged) throw new Error(`The rating point did not solve: ${r.error || 'no convergence'}`);
    return { Fn_SLS_N: Reg.round(r.Fn_N, f.precision), binding: r.rating ? r.rating.label : null };
  }
  /* EGT limit for a deck whose own red line is not set yet: the core's T45 at the deck's design point, rounded up,
     so the SLS rating is T4-limited. ESN 011's real red line is set in Testing (module 11). */
  function egtLimit(d) {
    const f = Reg.field('design.limT45_K'), step = Math.pow(10, -f.precision);
    const sp = Reg.deckToSpec(Object.assign({}, d, { design: Object.assign({}, d.design, { limT45_K: f.max }) }));
    const dp = getSim().design(sp).run({ alt_m: d.design.alt_m, mach: d.design.mach, control: { mode: 'T4', value: d.design.T4_K } });
    if (!dp.converged) throw new Error(`The design point did not solve: ${dp.error || 'no convergence'}`);
    return Math.min(f.max, Math.ceil(dp.stations['45'].Tt / step) * step);
  }
  /* A learner's engine from another page's cycle (module 03 "Freeze your cycle"): the standard deck with the given
     design fields replaced, its EGT limit and rated thrust recomputed for this engine, then checked like any deck
     (out-of-range values clamped with a named notice). Returns { ok, deck, notices } as decode does. */
  function fromDesign(over, opts) {
    const d = plain(defaultDeck()), F = Reg.deckFields();
    for (const f of F.design) if (over && Object.prototype.hasOwnProperty.call(over, f.key) && f.key !== 'limT45_K') d.design[f.key] = over[f.key];
    if (!(over && Object.prototype.hasOwnProperty.call(over, 'limT4_K'))) d.design.limT4_K = d.design.T4_K;   /* its design is its take-off: the T4 limit is the design T4 */
    if (opts && typeof opts.name === 'string') d.name = opts.name.slice(0, 60);
    const pre = fromObject(Object.assign({}, d, { rated: undefined }));
    if (!pre.ok) return pre;
    const x = plain(pre.deck);
    try { x.design.limT45_K = egtLimit(x); delete x.rated; } catch (e) { return { ok: false, code: 'solve', notices: [{ code: 'solve', text: `This engine does not run at its design point: ${e.message}` }] }; }
    const r = fromObject(x);
    const own = n => !(n.code === 'missing' && n.fields && n.fields.every(f => f.startsWith('rated.')));   /* rated is recomputed on purpose */
    if (r.ok) r.notices = pre.notices.filter(own).concat(r.notices.filter(n => own(n) && !pre.notices.some(m => m.text === n.text)));
    return r;
  }
  const plain = d => JSON.parse(JSON.stringify(d));
  let DEFAULT = null;
  function defaultDeck() {
    if (!DEFAULT) {
      const F = Reg.deckFields(), d = { v: CURRENT, arch: 'turbofan2s', esn: '011', name: 'ESN 011', design: obj(), rated: obj(), cal: obj() };
      for (const f of F.design) if (f.key !== 'limT45_K') d.design[f.key] = Reg.round(DEFAULT_DESIGN[f.key](), f.precision);
      d.design.limT45_K = egtLimit(d);
      d.design = Object.assign(obj(), Object.fromEntries(F.design.map(f => [f.key, d.design[f.key]])));
      for (const f of F.cal) d.cal[f.key] = 0;
      d.rated.Fn_SLS_N = rate(d).Fn_SLS_N;
      DEFAULT = canonical(d);
    }
    return clone(DEFAULT);
  }
  const clone = d => canonical(d);

  /* ---------------------------------------------------------------- canonical form */
  /* a fresh deck with keys in registry order and every number at its precision (assumes a checked deck) */
  function canonical(d) {
    const F = Reg.deckFields(), out = obj();
    out.v = d.v; out.arch = d.arch; out.esn = d.esn; out.name = d.name;
    for (const b of ['design', 'rated', 'cal']) { out[b] = obj(); for (const f of F[b]) out[b][f.key] = Reg.round(d[b][f.key], f.precision); }
    return out;
  }
  const json = d => JSON.stringify(canonical(d));

  /* ---------------------------------------------------------------- checking a parsed deck */
  const fmtNum = (x, f) => { const s = Number(x).toLocaleString('en-US', { maximumFractionDigits: Math.max(f.precision, 0) }); return f.unit && f.unit !== 'frac' ? `${s} ${f.unit}` : s; };
  /* d: a hardened object at CURRENT version. Returns { deck, notices }: unknown and non-finite fields dropped,
     out-of-range numbers clamped, missing fields defaulted, each with a notice. */
  function check(d, defaultedAlready) {
    const F = Reg.deckFields(), notices = [], missing = [], out = obj(), base = defaultDeck();
    for (const k of Object.keys(d)) if (!TOP.includes(k)) notices.push({ code: 'unknown', field: k, text: MSG.unknown(k) });
    out.v = CURRENT; out.arch = d.arch;
    const str = (k, ok, dflt) => { if (d[k] === undefined) { missing.push(k); out[k] = dflt; } else if (typeof d[k] === 'string' && ok(d[k])) out[k] = d[k]; else { notices.push({ code: 'unknown', field: k, text: MSG.unknown(k) }); missing.push(k); out[k] = dflt; } };
    str('esn', s => /^[0-9A-Za-z-]{1,12}$/.test(s), base.esn);
    str('name', s => s.length >= 1 && s.length <= 60 && !/[\u0000-\u001f\u007f<>]/.test(s), base.name);
    for (const b of ['design', 'rated', 'cal']) {
      const src = Safe.isPlain(d[b]) ? d[b] : null; out[b] = obj();
      if (d[b] !== undefined && !src) notices.push({ code: 'unknown', field: b, text: MSG.unknown(b) });
      if (src) for (const k of Object.keys(src)) if (!F[b].some(f => f.key === k)) notices.push({ code: 'unknown', field: `${b}.${k}`, text: MSG.unknown(`${b}.${k}`) });
      for (const f of F[b]) {
        const x = src ? src[f.key] : undefined;
        if (x === undefined) { missing.push(f.id); out[b][f.key] = base[b][f.key]; continue; }
        if (typeof x !== 'number' || !Number.isFinite(x)) { notices.push({ code: 'unknown', field: f.id, text: MSG.unknown(f.id) }); missing.push(f.id); out[b][f.key] = base[b][f.key]; continue; }
        const v = Reg.round(x, f.precision), c = Math.min(f.max, Math.max(f.min, v));
        if (c !== v) notices.push({ code: 'clamp', field: f.id, from: x, to: c, text: MSG.clamp(f.label, fmtNum(x, f), fmtNum(c, f)) });
        out[b][f.key] = c;
      }
    }
    /* a missing rated thrust belongs to this engine, not the standard one: rate the design on the core */
    if (missing.includes('rated.Fn_SLS_N')) { try { out.rated.Fn_SLS_N = Math.min(F.rated[0].max, Math.max(F.rated[0].min, rate(out).Fn_SLS_N)); } catch (e) { /* keeps the standard value, named below */ } }
    const fresh = missing.filter(m => !(defaultedAlready || []).includes(m));
    if (fresh.length) notices.push({ code: 'missing', fields: fresh, text: MSG.missing(fresh.join(', ')) });
    return { deck: canonical(out), notices };
  }

  /* ---------------------------------------------------------------- encode / decode */
  function encode(deck) {
    const j = json(deck), bytes = utf8(j);
    return `${b64url(bytes)}.${crc32(bytes)}`;
  }
  const fail = (code, reason, extra) => Object.assign({ ok: false, code, reason, deck: null, notices: [{ code, text: code === 'newer' ? MSG.newer : code === 'arch' ? MSG.arch : MSG.damaged }] }, extra || {});
  /* str: the text after #deck= (or a stored deck). -> { ok, deck, notices, code?, reason?, migratedFrom? } */
  function decode(str) {
    if (typeof str !== 'string' || str.length === 0) return fail('damaged', 'empty');
    if (str.length > MAX_CHARS) return fail('damaged', 'size');
    const m = /^([A-Za-z0-9_-]+)\.([0-9a-f]{8})$/.exec(str);
    if (!m) return fail('damaged', 'format');
    const bytes = unb64url(m[1]);
    if (!bytes) return fail('damaged', 'base64');
    if (crc32(bytes) !== m[2]) return fail('damaged', 'checksum');
    let text; try { text = unutf8(bytes); } catch (e) { return fail('damaged', 'utf8'); }
    const p = Safe.parse(text, { maxBytes: MAX_CHARS });
    if (!p.ok) return fail('damaged', p.code, { field: p.field });
    return fromObject(p.value);
  }
  /* a hardened object (from decode, or a page's own JSON) -> same result shape as decode */
  function fromObject(o) {
    if (!Safe.isPlain(o) || !Number.isInteger(o.v) || o.v < 0 || !Safe.isPlain(o.design)) return fail('damaged', 'shape');
    if (o.v > CURRENT) return fail('newer', 'version');
    if (typeof o.arch !== 'string' || !Reg.ARCH[o.arch]) return fail('arch', 'arch', { arch: typeof o.arch === 'string' ? o.arch : null });
    let d = o, defaulted = [], notices = [], migratedFrom = null;
    if (o.v < CURRENT) {
      try { const r = Migrate.migrate(o); d = r.deck; defaulted = r.defaulted; migratedFrom = o.v; } catch (e) { return fail('damaged', 'migrate'); }
      notices.push({ code: 'older', fields: defaulted, text: MSG.older(defaulted.join(', ')) });
    }
    const c = check(d, defaulted);
    return { ok: true, deck: c.deck, notices: notices.concat(c.notices), migratedFrom };
  }

  /* ---------------------------------------------------------------- the URL fragment and storage */
  /* '#jp=...&deck=...' -> { jp: '...', deck: '...' } (values as written, no decoding) */
  function readHash(hash) {
    const out = obj(), s = String(hash || '').replace(/^#/, '');
    for (const part of s.split('&')) { const i = part.indexOf('='); if (i > 0) out[part.slice(0, i)] = part.slice(i + 1); }
    return out;
  }
  const fragment = deck => `deck=${encode(deck)}`;
  /* a hash with the deck set, other parameters (#jp=...) kept in place */
  function withDeck(hash, deck) {
    const p = readHash(hash), keys = Object.keys(p); p.deck = encode(deck); if (!keys.includes('deck')) keys.push('deck');
    return '#' + keys.map(k => `${k}=${p[k]}`).join('&');
  }
  const sget = (st, k) => { try { return st ? st.getItem(k) : null; } catch (e) { return null; } };
  const sset = (st, k, v) => { try { if (st) st.setItem(k, v); return true; } catch (e) { return false; } };
  /* THE temporary rule (deck return contract, plan K2), written the same in kit/sim/deck.js, kit/course/course.js and
     kit/sim/return.js (a test checks the three agree): a fragment is temporary when any '&' part's key, the text before
     its first '=' (or the whole part when it has none), percent-decodes to exactly 'return'. A key that does not decode
     is skipped; the value is never looked at, and there is no size cap, so a part that can name return always counts. */
  function temporary(hash) {
    const s = String(hash == null ? '' : hash).replace(/^#/, '');
    for (const part of s.split('&')) {
      if (!part) continue;
      const i = part.indexOf('=');
      let k = i < 0 ? part : part.slice(0, i);
      try { k = decodeURIComponent(k); } catch (e) { continue; }
      if (k === 'return') return true;
    }
    return false;
  }
  /* store a deck as the current one; the one it replaces becomes the previous engine.
     opts.temporary: true stores nothing and returns false. A page should freeze it at load (temporary(location.hash))
     and pass that: withDeck() and readHash() drop a bare key, so a later hash can lose a bare 'return'.
     opts.hash: the page's fragment; a temporary one (return=) stores nothing and returns false. */
  function save(storage, deck, opts) {
    if (opts && (opts.temporary === true || (opts.hash != null && temporary(opts.hash)))) return false;
    const s = encode(deck), cur = sget(storage, STORE_KEY);
    if (cur && cur !== s && decode(cur).ok) sset(storage, STORE_PREVIOUS, cur);
    return sset(storage, STORE_KEY, s);
  }
  /* load order: fragment, stored, standard ESN 011. -> { deck, source: 'fragment' | 'stored' | 'default', notices, link? } */
  function load({ hash, storage } = {}) {
    const frag = readHash(hash).deck, temp = temporary(hash), out = o => Object.assign(o, { temporary: temp });
    if (frag !== undefined) {
      const r = decode(frag);
      if (r.ok) { if (!temp) save(storage, r.deck); return out({ deck: r.deck, source: 'fragment', notices: r.notices }); }
      return out({ deck: defaultDeck(), source: 'default', notices: r.notices, rejected: r.code, link: r.code === 'arch' ? { path: WORKBENCH, hash: '#deck=' + frag } : null });
    }
    const st = sget(storage, STORE_KEY);
    if (st) {
      const r = decode(st);
      if (r.ok) return out({ deck: r.deck, source: 'stored', notices: r.notices });
      return out({ deck: defaultDeck(), source: 'default', notices: r.notices, rejected: r.code });
    }
    return out({ deck: defaultDeck(), source: 'default', notices: [] });
  }
  /* the previous engine, or null */
  function previous(storage) { const s = sget(storage, STORE_PREVIOUS); if (!s) return null; const r = decode(s); return r.ok ? r.deck : null; }
  /* the deck written back with a new cal block (Lock calibration); the design and rated blocks are never touched */
  function withCal(deck, cal) { const d = canonical(deck); for (const f of Reg.deckFields().cal) if (cal && cal[f.key] !== undefined) d.cal[f.key] = cal[f.key]; return check(d).deck; }
  const equal = (a, b) => json(a) === json(b);

  return Object.freeze({
    CURRENT, MAX_CHARS, STORE_KEY, STORE_PREVIOUS, MSG, WORKBENCH,
    encode, decode, fromObject, fromDesign, canonical, json, equal, defaultDeck, rate, withCal,
    readHash, fragment, withDeck, load, save, previous, temporary,
    toSpec: deck => Reg.deckToSpec(deck), health: deck => Reg.deckHealth(deck),
    _bytes: { utf8, b64url, unb64url, crc32 }
  });
});
