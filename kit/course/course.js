/* ============================================================================
   Jet Engine Academy kit · course/course.js  (JetCourse)
   The course as one connected thing: the page registry (repo path, GitHub Pages URL, claude.ai preview), the
   story order with previous / next and each page's related simulator, concept deep links, and the learner's
   progress as it travels between pages.

   Needs kit/story/story.js (JetStory: titles, acts, order) and kit/course/concepts.js (JetConcepts, generated
   from knowledge-tree/tree.json) loaded first. Inline all three with data-inline.

   Hosting (day-one probe, 2026-12-12): claude.ai artifacts share neither storage nor fragments, so the course
   lives on GitHub Pages (BASE below, serving main from the repository root). Every page shares one origin there,
   so localStorage (jet-tree-learned) is the primary progress store. Links still carry #jp=…&deck=… so a shared
   link brings its progress and engine along; they merge as a union and progress never shrinks. A copy/paste
   progress code (the same text as the #jp= value) covers every other case.

   Links are relative (they work from file://, from the repository root and under /jet-engine-academy/ on Pages).
   On a host that is not the course (a claude.ai preview) they become absolute Pages URLs.

   #jp= format, version 1:  v1.F1fff.T3.E1
     v1          version (a newer one is refused with a message; nothing changes)
     <K><hex>    one tree module key K (JetConcepts) with a bitmask of its concepts in tree order (bit 0 = first)
     E1          the finale line (jet-story-own-engine) is signed
   Parsing is data only, at most 8 KB, keys whitelisted against JetConcepts, merged into null-prototype objects,
   and __proto__ / constructor / prototype are refused. A crafted link can only add learned concepts.

   Browser: window.JetCourse (the page's own instance). Node: require('kit/course/course.js') gives the same
   API; JetCourse.create({ storage, location }) makes an isolated instance for tests.
   ============================================================================ */
(function (root, factory) {
  const deps = typeof module === 'object' && module.exports
    ? { story: require('../story/story.js'), concepts: require('./concepts.js') }
    : { story: root.JetStory, concepts: root.JetConcepts };
  const api = factory(root, deps.story, deps.concepts);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetCourse = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root, Story, Concepts) {
  'use strict';
  if (!Story || !Concepts) throw new Error('JetCourse needs kit/story/story.js and kit/course/concepts.js loaded first');

  const BASE = 'https://moiz-lakkadkutta.github.io/jet-engine-academy/';
  const KEYS = Object.freeze({
    learned: 'jet-tree-learned',            // JSON array of concept ids (the tree's key, shared by every page)
    ownEngine: Story.KEYS.ownEngine,        // the finale line (JetStory)
    deck: 'jet-deck',                       // the engine deck text (#deck= value), owned by kit/sim/deck.js
    deckPrev: 'jet-deck-prev',              // the stored deck a link's deck replaced ("previous engine")
    acts: 'jet-course-acts',                // { "<act>": "YYYY-MM-DD" }: when the hub first saw each act complete
    done: 'jet-course-done'                 // { "modules/NN-x/units/<id>.html": { at: "YYYY-MM-DD", from: "<page id>" } }: unit Dos done in a simulator
  });
  const UNIT_RE = /^modules\/[0-9]{2}-[a-z0-9-]+\/units\/[a-z0-9-]+\.html$/;
  const LIMIT = 8192;                       // bytes of #jp= text (and of a pasted code) parsed at most
  const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
  const VERSION = 1;

  /* ---------------------------------------------------------------- concepts (whitelist) */
  const MODULE = Object.create(null);       // key -> [ids]
  const CONCEPT = Object.create(null);      // id -> { id, name, module, index }
  Concepts.MODULES.forEach(m => {
    MODULE[m.key] = m.concepts.map(c => c[0]);
    m.concepts.forEach((c, i) => { CONCEPT[c[0]] = Object.freeze({ id: c[0], name: c[1], module: m.key, index: i }); });
  });
  const MODULE_KEYS = Concepts.MODULES.map(m => m.key);

  /* ---------------------------------------------------------------- the page registry */
  /* claude.ai previews (single pages; links between them do not carry state, see the probe outcome) */
  const ARTIFACT = {
    tree: 'P9h7Hf1opV8CstprMRf4AP', F: 'LnrYqU4kcfEJWEC736LpXL', A: 'HQbGKeiNe8YxcFdDAuYFJh', T: 'S96onssiNqAKM4zzNomJji',
    C: '3DEc4zrjNwAyy2EdhU9vhh', I: 'L2EhbeD19cd4kZ1iHWvebz', M: '3bS54Y3SN3CEfMmav8VSZi', B: 'EnyKccegvZKeFHBHefBduP',
    H: '2wWE2GesKGEQQtqcrdF7yJ', X: 'HsWv83utqVzMenfGYkkaTB', S: 'EXkSXLgs5eRm79wFm6qi3j', K: '3iN5itgege2BHZd3eG6B69',
    O: 'Jr7P1iMm8wqWZkEAu7TKjE', N: 'JnizTdShimCq28zgeK7ZJY', lab: 'W5BTaRt48NCyfRzYyWWVa2', shape: 'CRAX3AUW5pi9XymrNzBWsz',
    life: 'Vo2K8vSdUZakAUh9uCm36D', transients: 'M8A6vaAE8xt5dX3oub9CbT', workbench: '63kc4KNd7HxPdoHPzxYweQ',
    experimental: 'JSm527uQH8SGxWvXxRUqK6', workshop: '9NdhoF1ntnjjb75QGbBSXo'
  };
  /* Pages in the new course: they carry the course bar (kit/ui/coursebar.js). The hub links only these (owner
     decision d9a); the rest show as "not yet in the new course". The conductor adds an id when a page's lane
     ships the bar; kit/course/test.js checks that every page named here inlines kit/ui/coursebar.js. */
  const MIGRATED = new Set(['hub', 'tree', 'C', 'lab', 'K', 'workbench']);
  /* owner gate g1a: the Engine Lab (Act II's proving ground) is the Workbench's guided view, opened by #act=2.
     Its id and folder stay 'lab' / simulator/lab (the story's names); only the file it opens changes. */
  const ROUTE = { lab: { path: 'simulator/workbench/index.html', hash: Object.freeze({ act: '2' }) } };

  const SHORT = { tree: 'Knowledge tree' };
  const PAGES = [];
  const add = p => { PAGES.push(Object.freeze(p)); };
  add({ id: 'hub', kind: 'hub', title: 'Jet Engine Academy', short: 'Course hub', folder: '', path: 'index.html', act: null, module: null });
  Story.ORDER.forEach(r => {
    const kind = r.key === 'tree' ? 'tree' : r.key === 'workshop' ? 'sim' : 'module';
    add({ id: r.key, kind, title: r.chapter, short: SHORT[r.key] || r.chapter, folder: r.folder, path: r.folder + '/index.html',
      act: r.act, module: MODULE[r.key] ? r.key : null });
    if (r.proving) {
      const s = Story.SIMS.find(x => x.key === r.proving);
      add({ id: s.key, kind: 'sim', title: s.name, short: s.name, folder: s.folder, path: ROUTE[s.key] ? ROUTE[s.key].path : s.folder + '/index.html', hash: ROUTE[s.key] ? ROUTE[s.key].hash : null, act: r.act, module: null, proving: true });
    }
  });
  const BY_ID = Object.create(null);
  PAGES.forEach(p => { BY_ID[p.id] = p; });
  /* previous / next run through the story: hub, prologue, chapters with their proving grounds, finale */
  const SEQUENCE = Object.freeze(PAGES.map(p => p.id));

  const page = id => BY_ID[id] || null;
  const info = id => {
    const p = page(id); if (!p) return null;
    return Object.freeze(Object.assign({}, p, { url: BASE + p.path, artifact: ARTIFACT[id] ? 'https://claude.ai/artifact/' + ARTIFACT[id] : null, migrated: MIGRATED.has(id) }));
  };
  const prev = id => { const i = SEQUENCE.indexOf(id); return i > 0 ? SEQUENCE[i - 1] : null; };
  const next = id => { const i = SEQUENCE.indexOf(id); return i >= 0 && i < SEQUENCE.length - 1 ? SEQUENCE[i + 1] : null; };
  /* the simulator a page leads to: its own proving ground, else its act's; a simulator has none */
  function related(id) {
    const p = page(id); if (!p || p.kind === 'hub' || p.kind === 'sim') return null;
    const row = Story.ORDER.find(r => r.key === id);
    if (row && row.proving) return row.proving;
    const inAct = Story.ORDER.filter(r => r.act === p.act && r.proving);
    return inAct.length ? inAct[inAct.length - 1].proving : null;
  }

  /* the acts, for the hub: each act's chapters and its proving ground, in story order */
  function acts() {
    const out = [];
    Story.ORDER.forEach(r => {
      let a = out.find(x => x.name === r.act);
      if (!a) { a = { name: r.act, pages: [] }; out.push(a); }
      a.pages.push(r.key);
      if (r.proving) a.pages.push(r.proving);
    });
    return out;
  }

  /* ---------------------------------------------------------------- the progress code (#jp=) */
  function encode(learned, ownEngine) {
    const s = learned instanceof Set ? learned : new Set(learned || []);
    const parts = ['v' + VERSION];
    MODULE_KEYS.forEach(k => {
      let mask = 0;
      MODULE[k].forEach((id, i) => { if (s.has(id)) mask |= 1 << i; });
      if (mask) parts.push(k + mask.toString(16));
    });
    if (ownEngine) parts.push('E1');
    return parts.length > 1 ? parts.join('.') : '';
  }

  /* text -> { ok, ids, ownEngine } or { ok: false, error } (one line naming the problem) */
  function parse(text) {
    const bad = error => ({ ok: false, error });
    if (typeof text !== 'string') return bad('The progress code is not text.');
    if (text.length > LIMIT) return bad('The progress code is too long (over 8 KB).');
    const t = text.trim();
    if (!t) return bad('The progress code is empty.');
    if (!/^[A-Za-z0-9._]+$/.test(t)) return bad('The progress code has characters a code never has.');
    const tok = t.split('.');
    const v = /^v(\d{1,4})$/.exec(tok[0]);
    if (!v) return bad('This is not a progress code (it should start with v1).');
    if (+v[1] > VERSION) return bad('This progress code was made with a newer version of the course.');
    if (+v[1] < 1) return bad('This progress code is from an old version the course no longer reads.');
    const seen = Object.create(null);
    const ids = []; let ownEngine = false;
    for (const s of tok.slice(1)) {
      const word = /^[A-Za-z_]+/.exec(s);
      if (word && FORBIDDEN.has(word[0])) return bad('The progress code contains a forbidden name (' + word[0] + ').');
      const m = /^([A-Z])([0-9a-f]{1,4})$/.exec(s);
      if (!m) return bad('The progress code has a part it cannot read: "' + s.slice(0, 12) + '".');
      const key = m[1], mask = parseInt(m[2], 16);
      if (seen[key]) return bad('The progress code names chapter ' + key + ' twice.');
      seen[key] = true;
      if (key === 'E') { if (mask !== 1) return bad('The progress code has a bad finale mark.'); ownEngine = true; continue; }
      if (!MODULE[key]) return bad('The progress code names a chapter the course does not have (' + key + ').');
      const list = MODULE[key];
      if (mask >> list.length) return bad('The progress code names a concept chapter ' + key + ' does not have.');
      list.forEach((id, i) => { if (mask & (1 << i)) ids.push(id); });
    }
    /* whitelist, again, by id: every id must be a concept in concepts.js */
    for (const id of ids) if (!CONCEPT[id]) return bad('The progress code names an unknown concept.');
    return { ok: true, ids, ownEngine };
  }

  /* "#a=1&b=2" -> { params (null prototype), rejected: [keys] }. Data only; forbidden keys are refused. */
  function parseFragment(hash) {
    const params = Object.create(null), rejected = [];
    let h = typeof hash === 'string' ? hash : '';
    if (h[0] === '#') h = h.slice(1);
    if (h.length > 2 * LIMIT + 64) return { params, rejected: ['(fragment over 16 KB)'] };
    for (const part of h.split('&')) {
      if (!part) continue;
      const i = part.indexOf('=');
      let k = i < 0 ? part : part.slice(0, i), v = i < 0 ? '' : part.slice(i + 1);
      try { k = decodeURIComponent(k); v = decodeURIComponent(v); } catch (e) { rejected.push(k); continue; }
      if (FORBIDDEN.has(k) || !/^[A-Za-z][A-Za-z0-9_-]{0,31}$/.test(k)) { rejected.push(k); continue; }
      if (!(k in params)) params[k] = v;
    }
    return { params, rejected };
  }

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

  /* a pasted code may be the bare value, "jp=…", "#jp=…" or a whole course link */
  function readCode(text) {
    if (typeof text !== 'string') return parse(text);
    if (text.length > LIMIT * 2) return parse(text);
    const t = text.trim(), at = t.indexOf('#');
    if (at >= 0 || /^jp=/.test(t)) {
      const { params } = parseFragment(at >= 0 ? t.slice(at) : t);
      if (params.jp == null) return { ok: false, error: 'This link has no progress code in it.' };
      return parse(params.jp);
    }
    return parse(t);
  }

  const DECK_RE = /^[A-Za-z0-9_.~-]{1,8192}$/;

  /* ---------------------------------------------------------------- an instance: storage, merge, links */
  function create(opts) {
    const o = opts || {};
    const mem = Object.create(null);
    let storageOK = true;
    const ls = () => (o.storage !== undefined ? o.storage : (() => { try { return root.localStorage; } catch (e) { return null; } })());
    /* page-local storage, wrapped: an in-memory copy keeps the page working when storage is blocked */
    const store = {
      get(k) {
        try { const s = ls(); if (!s) throw new Error('no storage'); const v = s.getItem(k); if (v !== null) return v; } catch (e) { storageOK = false; }
        return k in mem ? mem[k] : null;
      },
      set(k, v) {
        mem[k] = String(v);
        try { const s = ls(); if (!s) throw new Error('no storage'); s.setItem(k, String(v)); } catch (e) { storageOK = false; }
      },
      get ok() { return storageOK; }
    };
    const loc = () => o.location || root.location || { hash: '', protocol: 'file:', hostname: '' };

    function learnedList() {
      try { const a = JSON.parse(store.get(KEYS.learned) || '[]'); return Array.isArray(a) ? a.filter(x => typeof x === 'string') : []; } catch (e) { return []; }
    }
    const learned = () => new Set(learnedList());
    const ownEngine = () => !!store.get(KEYS.ownEngine);

    /* union into jet-tree-learned; never removes. Returns the number of concepts added. */
    function merge(p) {
      if (!p || !p.ok) return { added: 0, ownEngine: false };
      const list = learnedList(), have = new Set(list);
      const add = p.ids.filter(id => CONCEPT[id] && !have.has(id));
      if (add.length) store.set(KEYS.learned, JSON.stringify(list.concat(add)));
      let eng = false;
      if (p.ownEngine && !ownEngine()) { store.set(KEYS.ownEngine, '1'); eng = true; }
      return { added: add.length, ownEngine: eng };
    }
    function applyCode(text) {
      const p = readCode(text);
      if (!p.ok) return { ok: false, added: 0, error: p.error };
      const r = merge(p);
      return { ok: true, added: r.added, ownEngine: r.ownEngine };
    }
    const code = () => encode(learned(), ownEngine());

    /* the engine deck travels as opaque text; kit/sim/deck.js decodes and checks it. A link's deck wins over the
       stored one, which is kept as the previous engine. */
    function takeDeck(text) {
      if (typeof text !== 'string' || !DECK_RE.test(text)) return { taken: false, reason: text ? 'damaged' : 'none' };
      const cur = store.get(KEYS.deck);
      if (cur === text) return { taken: false, reason: 'same' };
      if (cur) store.set(KEYS.deckPrev, cur);
      store.set(KEYS.deck, text);
      return { taken: true };
    }
    const deck = () => { const d = store.get(KEYS.deck); return d && DECK_RE.test(d) ? d : null; };

    /* what arrived in this page's own fragment: merged once, at load */
    let arrival = { added: 0, ownEngine: false, error: null, deck: null, concept: null, rejected: [] };
    function arrive(hash) {
      const { params, rejected } = parseFragment(hash != null ? hash : loc().hash);
      const r = { added: 0, ownEngine: false, error: null, deck: null, concept: null, rejected };
      if (params.jp != null) {
        const p = parse(params.jp);
        if (p.ok) Object.assign(r, merge(p)); else r.error = p.error;
      }
      /* return= marks a temporary deck (a unit's Do, kit/sim/return.js): it is never stored */
      if (params.deck != null) r.deck = temporary(hash != null ? hash : loc().hash) ? { taken: false, reason: 'temporary' } : takeDeck(params.deck);
      if (params.c != null && CONCEPT[params.c]) r.concept = params.c;
      arrival = r;
      return r;
    }

    /* "relative" (file://, the repository root, GitHub Pages) or "hosted" (a preview host: absolute Pages URLs) */
    function mode() {
      if (o.mode) return o.mode;
      const l = loc();
      return /(^|\.)(claude\.ai|claudeusercontent\.com)$/.test(l.hostname || '') ? 'hosted' : 'relative';
    }
    /* the travelling fragment: #jp=…&deck=… (empty parts left out), plus any extra parts first */
    function fragment(extra) {
      const parts = [];
      if (extra) for (const k of Object.keys(extra)) if (extra[k] != null) parts.push(k + '=' + encodeURIComponent(extra[k]));
      const jp = code(); if (jp) parts.push('jp=' + jp);
      const d = deck(); if (d) parts.push('deck=' + d);
      return parts.length ? '#' + parts.join('&') : '';
    }
    /* link from page fromId to page toId, carrying progress and engine */
    function href(fromId, toId, extra) {
      const to = page(toId), from = page(fromId);
      if (!to) throw new Error('JetCourse: no page "' + toId + '"');
      const base = mode() === 'hosted' ? BASE + to.path
        : '../'.repeat(from && from.folder ? from.folder.split('/').length : 0) + to.path;
      return base + fragment(to.hash ? Object.assign({}, to.hash, extra) : extra);
    }
    /* where a concept is taught: its chapter page, opened at the concept (#c=<id>) */
    function conceptURL(id, fromId) {
      const c = CONCEPT[id]; if (!c) return null;
      return href(fromId, c.module, { c: id });
    }

    /* the next thing to learn: first chapter in story order with an unlearned concept */
    function continueAt(set) {
      const s = set || learned();
      for (const k of Story.CHAPTER_KEYS) {
        const id = MODULE[k].find(x => !s.has(x));
        if (id) return { chapter: k, concept: CONCEPT[id] };
      }
      return null;
    }
    function chapterProgress(k, set) {
      const s = set || learned(), list = MODULE[k] || [];
      return { learned: list.filter(id => s.has(id)).length, of: list.length };
    }

    /* act completion dates, recorded the first time they are seen complete */
    function actDates() {
      const out = Object.create(null);
      try {
        const raw = store.get(KEYS.acts);
        if (raw && raw.length <= LIMIT) {
          const o2 = JSON.parse(raw);
          if (o2 && typeof o2 === 'object' && !Array.isArray(o2)) {
            for (const k of Object.keys(o2)) if (!FORBIDDEN.has(k) && typeof o2[k] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o2[k])) out[k] = o2[k];
          }
        }
      } catch (e) {}
      return out;
    }
    function markAct(name, date) {
      if (FORBIDDEN.has(name)) return;
      const d = actDates();
      if (d[name]) return d[name];
      d[name] = date; store.set(KEYS.acts, JSON.stringify(d));
      return date;
    }

    /* unit Dos completed in a simulator (the deck return contract, plan K2). unit: the validated return's
       'modules/NN-name/units/<id>.html' (JetReturn). complete() records the first completion date and fires
       "jet:complete" on window ({ detail: { unit, from, at } }); a unit page reads completed(unit) on return. */
    function completions() {
      const out = Object.create(null);
      try {
        const raw = store.get(KEYS.done);
        if (raw && raw.length <= LIMIT) {
          const o2 = JSON.parse(raw);
          if (o2 && typeof o2 === 'object' && !Array.isArray(o2)) {
            for (const k of Object.keys(o2)) {
              const v = o2[k];
              if (UNIT_RE.test(k) && v && typeof v === 'object' && typeof v.at === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.at))
                out[k] = Object.freeze({ at: v.at, from: typeof v.from === 'string' && BY_ID[v.from] ? v.from : null });
            }
          }
        }
      } catch (e) {}
      return out;
    }
    const completed = unit => completions()[unit] || null;
    function complete(unit, from, date) {
      if (typeof unit !== 'string' || !UNIT_RE.test(unit)) return null;
      const d = completions(), at = date || new Date().toISOString().slice(0, 10);
      const rec = d[unit] || Object.freeze({ at, from: typeof from === 'string' && BY_ID[from] ? from : null });
      if (!d[unit]) { d[unit] = rec; store.set(KEYS.done, JSON.stringify(d)); }
      if (root && typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function')
        root.dispatchEvent(new root.CustomEvent('jet:complete', { detail: { unit, from: rec.from, at: rec.at } }));
      return rec;
    }

    return {
      store, learned, ownEngine, merge, completions, completed, complete, applyCode, code, takeDeck, deck, arrive,
      get arrival() { return arrival; },
      mode, fragment, href, conceptURL, continueAt, chapterProgress, actDates, markAct
    };
  }

  const shared = {
    BASE, KEYS, LIMIT, VERSION, SEQUENCE, PAGES,
    page: info, prev, next, related, acts, migrated: id => MIGRATED.has(id),
    concept: id => CONCEPT[id] || null, moduleConcepts: k => (MODULE[k] || []).slice(), MODULE_KEYS,
    encode, parse, parseFragment, readCode, create, temporary
  };
  /* the page's own instance; in a browser it merges the page's fragment at load (coursebar.js calls arrive()) */
  const inst = create();
  const api = {};
  for (const src of [shared, inst]) for (const k of Object.keys(src)) if (k !== 'arrival') api[k] = src[k];
  Object.defineProperty(api, 'arrival', { get: () => inst.arrival, enumerable: true });
  return Object.freeze(api);
});
