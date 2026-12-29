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
   The pasted code may be version 2:  v2.F1fff.T3.E1.p<check><practice>
     p<check>    8 hex digits, the fingerprint of all the text before p plus the practice text: a code cut short or
                 changed on the way is refused whole
     <practice>  base64url of JSON { s: skill records, d: done flags, u: simulator tasks } (packPractice)
   Only a code the learner pastes can be v2 (applyCode). Links stay v1: they never carry or change practice.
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
    done: 'jet-course-done',                // { "modules/NN-x/units/<id>.html": { at: "YYYY-MM-DD", from: "<page id>" } }: unit Dos done in a simulator
    skills: 'jet-course-skills',            // the lesson progress: { v: 1, skills: { "<skill id>": { unit, stage, streak, mastered, box, due, … } }, done: { "<key>": true } }
    migrated: 'jet-course-migrated',        // the migration marker: { v: 1, sig: "<fingerprint of the jet-lessons-practice text taken>", at: "YYYY-MM-DD" }
    practice: 'jet-lessons-practice',       // the prototype store (docs/lessons/player/practice.js): read only, never deleted here
    quarantine: 'jet-course-quarantine'     // { v: 1, items: [{ key, at: "YYYY-MM-DD", text }] }: a corrupt store's text, kept before a save replaced it
  });
  const PROBE = 'jet-course-probe';         // written and removed at once: does this storage take writes?
  const UNIT_RE = /^modules\/[0-9]{2}-[a-z0-9-]+\/units\/[a-z0-9-]+\.html$/;
  const LIMIT = 8192;                       // bytes of #jp= text (and of a pasted code) parsed at most
  const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
  const VERSION = 1;
  const FULL_LIMIT = 65536;                 // characters of a pasted v2 code (concepts and practice) read at most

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

  /* ---------------------------------------------------------------- lesson units (the deep path for one concept) */
  /* A unit's id is its concept's id (m1 teaches concept m1). Its skills are "<unit>.<name>" (frozen, docs/lessons/
     skill-ids.json; kit/course/test.js checks this table against it). skills: the ones that master the unit; deep:
     optional depth, counted for review only; old: ids that no unit practises any more; gate: practice "done" keys the unit also needs (m1's design task).
     page: the page learners open, from the repository root: the built page, modules/NN/units/<unit>.html. The unit's folder
     (its authored page and its sources) is "src" in tools/pages.json "units". */
  const UNITS = Object.freeze({
    /* f1 v2 (#50) masters on its 4 ids; the 4 prototype ids (docs/lessons/foundations/skills.js) stay frozen and may sit in
       a learner's stored progress, so f1 keeps them as old: still owned, but never asked in Review or counted to review, since no
       page can practise them after a miss (the owner, 23 December 2026). The checks of t1, c1, c2 and m1 still ask them. */
    f1: Object.freeze({ id: 'f1', title: 'Every number carries its unit', minutes: 30, skills: Object.freeze(['f1.angle', 'f1.factor', 'f1.solve', 'f1.spin']),
      deep: Object.freeze([]), old: Object.freeze(['f1.tip', 'f1.rel', 'f1.units', 'f1.rpm']), gate: Object.freeze([]),
      page: 'modules/00-foundations/units/f1.html' }),
    m1: Object.freeze({ id: 'm1', title: 'One equation runs every fan', minutes: 55, skills: Object.freeze(['m1.euler', 'm1.tri', 'm1.derive', 'm1.pr', 'm1.dh', 'm1.cont']),
      deep: Object.freeze(['m1.stage', 'm1.derive2', 'm1.turb', 'm1.inv', 'm1.exam']), gate: Object.freeze(['m1.design']),
      page: 'modules/05-turbomachinery/units/m1.html' }),
    /* c1 (#53) and t1 (#51): title is each unit's signed h1; minutes the way through each once (counted in its LOG.md) */
    c1: Object.freeze({ id: 'c1', title: 'What you throw, minus what you swallow', minutes: 50, skills: Object.freeze(['c1.net', 'c1.ram', 'c1.two', 'c1.pres', 'c1.derive']),
      deep: Object.freeze([]), gate: Object.freeze([]),
      page: 'modules/03-cycle-and-performance/units/c1.html' }),
    t1: Object.freeze({ id: 't1', title: 'Where did the heat come from?', minutes: 50, skills: Object.freeze(['t1.work', 't1.dT', 't1.power', 't1.sfee', 't1.derive']),
      deep: Object.freeze([]), gate: Object.freeze([]),
      page: 'modules/02-thermofluids/units/t1.html' }),
    /* c2: title is the unit's h1. minutes is an estimate, the sum of the page's own parts: check 3, Watch 14, the five missions of
       Practise 30 (15 problems), Do 10. Its page counts the unit as mastered only with the design task done: the gate */
    c2: Object.freeze({ id: 'c2', title: 'Squeeze first, then burn', minutes: 57, skills: Object.freeze(['c2.squeeze', 'c2.books', 'c2.eff', 'c2.peak', 'c2.derive']),
      deep: Object.freeze([]), gate: Object.freeze(['c2.design']),
      page: 'modules/03-cycle-and-performance/units/c2.html' }),
    /* t2: title is the unit's h1; minutes the way through each part once (counted in its LOG.md) */
    t2: Object.freeze({ id: 't2', title: 'Why can’t we have it all back?', minutes: 60, skills: Object.freeze(['t2.ds', 't2.perfect', 't2.heat', 't2.ceiling', 't2.lost', 't2.derive']),
      deep: Object.freeze(['t2.exam']), gate: Object.freeze(['t2.design']),
      page: 'modules/02-thermofluids/units/t2.html' }),
    /* m2: title is the unit's h1; minutes the way through it once: its review, its Watch, three right answers for each of its six skills, its Do (counted in its LOG.md) */
    m2: Object.freeze({ id: 'm2', title: 'Three numbers judge any stage', minutes: 70, skills: Object.freeze(['m2.phi', 'm2.psi', 'm2.react', 'm2.angles', 'm2.size', 'm2.derive']),
      deep: Object.freeze(['m2.eff', 'm2.exam']), gate: Object.freeze(['m2.design']),
      page: 'modules/05-turbomachinery/units/m2.html' }),
    /* m3: title is the unit's h1; minutes the way through it once: its check, its Watch, three right answers for each of its six skills, its Do (counted in its LOG.md) */
    m3: Object.freeze({ id: 'm3', title: 'Why a compressor needs so many stages', minutes: 65, skills: Object.freeze(['m3.count', 'm3.stage', 'm3.limit', 'm3.poly', 'm3.height', 'm3.derive']),
      deep: Object.freeze([]), gate: Object.freeze(['m3.design']),
      page: 'modules/05-turbomachinery/units/m3.html' }),
    /* c3: title is the unit's h1; minutes the way through it once: its check, its Watch, three right answers for each of its five skills, its Do (counted in its LOG.md) */
    c3: Object.freeze({ id: 'c3', title: 'Where the fuel goes', minutes: 55, skills: Object.freeze(['c3.thermal', 'c3.propulsive', 'c3.overall', 'c3.size', 'c3.derive']),
      deep: Object.freeze(['c3.exam', 'c3.split']), gate: Object.freeze(['c3.design']),
      page: 'modules/03-cycle-and-performance/units/c3.html' }),
    /* c4: title is the unit's h1; minutes the way through it once: its check, its Watch, three right answers for each of its five skills, its Do (counted in its brief.md) */
    c4: Object.freeze({ id: 'c4', title: 'The number airlines buy', minutes: 60, skills: Object.freeze(['c4.tsfc', 'c4.specific', 'c4.trip', 'c4.link', 'c4.derive']),
      deep: Object.freeze(['c4.exam', 'c4.range']), gate: Object.freeze(['c4.design']),
      page: 'modules/03-cycle-and-performance/units/c4.html' }),
    /* f2: title is the unit's h1; minutes the way through it once: its check, its Watch, three right answers for each of its six skills, its Do (counted in its LOG.md) */
    f2: Object.freeze({ id: 'f2', title: 'Two dials, one tank', minutes: 80, skills: Object.freeze(['f2.rate', 'f2.slope', 'f2.area', 'f2.integ', 'f2.chain', 'f2.derive']),
      deep: Object.freeze([]), gate: Object.freeze(['f2.design']),
      page: 'modules/00-foundations/units/f2.html' }),
    /* f3: title is the unit's h1; minutes the way through it once: its review, its Watch, three right answers for each of its six skills, its Do (counted in its LOG.md) */
    f3: Object.freeze({ id: 'f3', title: 'Push it down, it moves to the side', minutes: 65, skills: Object.freeze(['f3.add', 'f3.rel', 'f3.dot', 'f3.mat', 'f3.eig', 'f3.derive']),
      deep: Object.freeze([]), gate: Object.freeze(['f3.design']),
      page: 'modules/00-foundations/units/f3.html' }),
    /* t3: title is the unit's h1; minutes the way through it once: its check, its Watch, three right answers for each of its six skills, its Do (counted in its LOG.md) */
    t3: Object.freeze({ id: 't3', title: 'Where did the air go?', minutes: 70, skills: Object.freeze(['t3.mass', 't3.state', 't3.rho', 't3.gamma', 't3.meancp', 't3.derive']),
      deep: Object.freeze(['t3.exam']), gate: Object.freeze(['t3.design']),
      page: 'modules/02-thermofluids/units/t3.html' })
  });
  /* renamed skill ids, old -> new (docs/lessons/skill-migrations.json; the test checks they agree) */
  const SKILL_RENAMES = Object.freeze(Object.assign(Object.create(null), {}));
  /* where "N to review" leads: the spaced-review page, every due skill mixed (DESIGN.md §13: a unit's #review is
     its warm-up check, not spaced review). The one place to change when the review page moves. */
  const REVIEW_PAGE = 'docs/lessons/review/index.html';
  const SKILL_RE = /^[a-z][a-z0-9]{0,7}\.[a-z][a-zA-Z0-9-]{0,31}$/;
  const DONE_RE = /^[a-z][a-z0-9.-]{0,40}$/;
  const SKILL_UNIT = Object.create(null);
  Object.keys(UNITS).forEach(u => { const x = UNITS[u]; x.skills.concat(x.deep, x.old || []).forEach(s => { SKILL_UNIT[s] = u; }); });
  const unitOfSkill = id => SKILL_UNIT[id] || null;
  const isOld = id => { const u = UNITS[SKILL_UNIT[id]]; return !!(u && u.old && u.old.includes(id)); };   // left out of Review and its counts, everywhere
  /* a stored skill record: an object whose numbers are finite and whose flags are flags. Anything else is corrupt. */
  const NUM = ['stage', 'streak', 'box', 'due', 'right', 'tries'];
  function goodRecord(r) {
    if (!r || typeof r !== 'object' || Array.isArray(r)) return false;
    for (const k of NUM) if (k in r && !(typeof r[k] === 'number' && Number.isFinite(r[k]))) return false;
    if ('mastered' in r && typeof r.mastered !== 'boolean') return false;
    for (const k of Object.keys(r)) if (FORBIDDEN.has(k)) return false;
    return true;
  }
  /* FNV-1a over the text, with its length: the marker's fingerprint of what was migrated */
  function fingerprint(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(16).padStart(8, '0') + '-' + s.length.toString(36);
  }

  /* ---------------------------------------------------------------- the full code (v2): concepts and lesson practice */
  /* short names for the fields practice.js writes; a field not listed travels under its own name */
  const FIELD = Object.freeze({ stage: 'a', streak: 'b', mastered: 'c', box: 'd', due: 'e', right: 'f', tries: 'g', counted: 'h', clean: 'i', guided: 'j', last: 'k', recheck: 'l', seen: 'm', owed: 'n', cleanK: 'o', missV: 'p', recent: 'q' });
  const FIELD_NAME = Object.freeze(Object.keys(FIELD).reduce((o, k) => { o[FIELD[k]] = k; return o; }, Object.create(null)));
  /* what the player can draw and count with: whole numbers in range, and lists where it expects lists */
  const RANGE = Object.freeze({ stage: [0, 2], streak: [0, 3], box: [-1, 20], due: [0, 8.64e15], right: [0, 1e6], tries: [0, 1e6], counted: [0, 1e6], clean: [0, 1e6], guided: [0, 1e6] });
  const LISTS = new Set(['seen', 'owed', 'cleanK', 'missV', 'recent']);
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const scalar = v => v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= 400);
  const list = v => Array.isArray(v) && v.length <= 100 && v.every(scalar);
  function goodField(k, v) {
    if (RANGE[k]) return (Number.isInteger(v) || (k === 'due' && Number.isFinite(v))) && v >= RANGE[k][0] && v <= RANGE[k][1];
    if (LISTS.has(k)) return list(v);
    return k === 'mastered' ? typeof v === 'boolean' : scalar(v) || list(v);
  }
  const toText = o => { let b = ''; new TextEncoder().encode(JSON.stringify(o)).forEach(c => { b += String.fromCharCode(c); }); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const fromText = t => JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
  const check = text => fingerprint(text).slice(0, 8);

  /* { skills, done, tasks } -> the practice text, '' when there is none. unit is left out: the reader works it out. */
  function packPractice(p) {
    const s = {}, u = {}, d = Object.keys(p.done);
    for (const id of Object.keys(p.skills)) {
      const r = p.skills[id], out = {};
      for (const k of Object.keys(r)) if (k !== 'unit' && !FORBIDDEN.has(k) && goodField(k, r[k])) out[FIELD[k] || k] = r[k];
      s[id] = out;
    }
    for (const k of Object.keys(p.tasks)) u[k] = [p.tasks[k].at, p.tasks[k].from];
    return Object.keys(s).length || d.length || Object.keys(u).length ? toText({ s, d, u }) : '';
  }
  /* the practice text -> { skills, done, tasks }, or null when any part of it is not what packPractice writes */
  function unpackPractice(text) {
    let j;
    try { j = fromText(text); } catch (e) { return null; }
    if (!isObj(j)) return null;
    const s = j.s === undefined ? {} : j.s, d = j.d === undefined ? [] : j.d, u = j.u === undefined ? {} : j.u;
    if (!isObj(s) || !Array.isArray(d) || !isObj(u)) return null;
    const out = { skills: Object.create(null), done: Object.create(null), tasks: Object.create(null) };
    for (const id of Object.keys(s)) {
      if (!SKILL_RE.test(id) || !isObj(s[id])) return null;
      const r = {};
      for (const k of Object.keys(s[id])) {
        const name = FIELD_NAME[k] || k;
        if (FORBIDDEN.has(name) || !/^[A-Za-z][A-Za-z0-9]{0,31}$/.test(name) || !goodField(name, s[id][k])) return null;
        r[name] = s[id][k];
      }
      const to = SKILL_RENAMES[id] || id;
      r.unit = unitOfSkill(to);
      out.skills[to] = r;
    }
    for (const k of d) { if (typeof k !== 'string' || !DONE_RE.test(k)) return null; out.done[k] = true; }
    for (const k of Object.keys(u)) {
      const v = u[k];
      if (!UNIT_RE.test(k) || !Array.isArray(v) || !DATE_RE.test(v[0])) return null;
      out.tasks[k] = { at: v[0], from: typeof v[1] === 'string' && BY_ID[v[1]] ? v[1] : null };
    }
    return out;
  }
  function encodeFull(learned, ownEngine, practice) {
    const v1 = encode(learned, ownEngine), body = packPractice(practice);
    if (!body) return v1;
    const head = 'v2.' + (v1 ? v1.slice(3) + '.' : '');
    return head + 'p' + check(head + body) + body;
  }
  /* a pasted v2 code -> { ok, ids, ownEngine, practice } or { ok: false, error } */
  function parseFull(text) {
    const bad = error => ({ ok: false, error });
    if (text.length > FULL_LIMIT) return bad('The progress code is too long (over 64 KB).');
    const m = /^(v2\.(?:[A-Z][0-9a-f]{1,4}\.)*)p([0-9a-f]{8})([A-Za-z0-9_-]+)$/.exec(text);
    if (!m || check(m[1] + m[3]) !== m[2]) return bad('The progress code is incomplete or changed. Copy all of it again.');
    const concepts = m[1].slice(3, -1), p = concepts ? parse('v1.' + concepts) : { ok: true, ids: [], ownEngine: false };
    if (!p.ok) return p;
    const practice = unpackPractice(m[3]);
    return practice ? { ok: true, ids: p.ids, ownEngine: p.ownEngine, practice } : bad('The progress code has a practice part it cannot read.');
  }

  /* ---------------------------------------------------------------- an instance: storage, merge, links */
  function create(opts) {
    const o = opts || {};
    const mem = Object.create(null);
    let readOK = true, writeOK = null;   // the last read and the last write; writeOK null: no write tried yet
    const ls = () => (o.storage !== undefined ? o.storage : (() => { try { return root.localStorage; } catch (e) { return null; } })());
    /* page-local storage, wrapped: an in-memory copy keeps the page working when storage is blocked */
    const store = {
      get(k) {
        try { const s = ls(); if (!s) throw new Error('no storage'); const v = s.getItem(k); readOK = true; if (v !== null) return v; } catch (e) { readOK = false; }
        return k in mem ? mem[k] : null;
      },
      set(k, v) {
        mem[k] = String(v);
        try { const s = ls(); if (!s) throw new Error('no storage'); s.setItem(k, String(v)); writeOK = true; } catch (e) { writeOK = false; }
        return writeOK;
      },
      /* ok: reads and writes both work now (a write that later works makes it true again). Before any write, one
         probe write (removed at once) finds storage that reads but never writes (Safari private mode). */
      get ok() {
        if (writeOK === null) {
          try { const s = ls(); if (!s) throw new Error('no storage'); s.setItem(PROBE, '1'); s.removeItem(PROBE); writeOK = true; } catch (e) { writeOK = false; }
        }
        return readOK && writeOK;
      },
      /* readable: what is stored can be read (a failed write, such as a full quota, does not change it) */
      get readable() { try { const s = ls(); if (!s) throw new Error('no storage'); s.getItem(KEYS.learned); return true; } catch (e) { return false; } }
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
    /* a pasted code, v1 or v2. added: concepts; practice: skills whose record came from the code; steps: done flags
       and simulator tasks added; saved: false when this browser could not store it (it lasts for this page only) */
    function applyCode(text) {
      const t = typeof text === 'string' ? text.trim() : '';
      const p = /^v2\./.test(t) ? parseFull(t.replace(/\s+/g, '')) : readCode(text);   // mail apps break long lines
      if (!p.ok) return { ok: false, added: 0, error: p.error };
      const r = merge(p), q = p.practice ? mergePractice(p.practice) : { practice: 0, steps: 0 };
      return { ok: true, added: r.added, ownEngine: r.ownEngine, practice: q.practice, steps: q.steps, saved: store.ok };
    }
    /* code: concepts and the finale, short, for links (#jp=). fullCode: practice too, for copy and paste. */
    const code = () => encode(learned(), ownEngine());
    function fullCode() {
      migrate();
      const st = skillState();
      return encodeFull(learned(), ownEngine(), { skills: st.skills, done: st.done, tasks: completions() });
    }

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

    /* ---------------------------------------------------------------- lesson progress (plan P2: progress joins kit/course)
       jet-course-skills holds every skill record with its unit id. The prototype store, jet-lessons-practice, is
       migrated into it: on every read the old text's fingerprint is compared with the marker (jet-course-migrated),
       so a text already taken is never taken twice (idempotent), and a text the prototype player wrote since is
       merged again (practice.js still writes it until it writes through skills.save; change request in plan P2).
       Merge rule, per skill: the record with more answers (tries) wins. On a tie the new store's record stays, unless
       an earlier migration's marker shows the old text changed since (the prototype player wrote it later): then
       the old record wins.
       Progress never shrinks. Done flags merge as a union. The old key is never deleted or changed here. The marker
       is written only after the new store has been written and read back equal (the write is confirmed).
       Corrupt data (text that is not JSON, a store that is not an object, a record with bad fields) is skipped and
       kept where it is, with one coded console line per code per page: COURSE_PRACTICE_CORRUPT. A skill id no unit
       owns is carried over with unit null (kept, never counted): COURSE_SKILL_UNKNOWN. */
    const now = () => (typeof o.now === 'function' ? o.now() : Date.now());
    const logged = new Set();
    function log(code, text) {
      if (logged.has(code)) return;
      logged.add(code);
      const c = o.console !== undefined ? o.console : root.console;
      if (c && typeof c.warn === 'function') c.warn('[JetCourse] ' + code + ': ' + text);
    }
    const blank = () => ({ v: 1, skills: Object.create(null), done: Object.create(null) });
    /* text -> { ok, state, bad: [skill ids skipped] } ; data only, null-prototype objects */
    function readState(raw, renames) {
      if (raw == null) return { ok: true, state: blank(), bad: [], junk: Object.create(null), empty: true };
      let j;
      try { j = JSON.parse(raw); } catch (e) { return { ok: false }; }
      if (!j || typeof j !== 'object' || Array.isArray(j)) return { ok: false };
      const st = blank(), bad = [], junk = Object.create(null);   // junk: the damaged records as they were, to keep
      const sk = j.skills == null ? {} : j.skills;
      if (typeof sk !== 'object' || Array.isArray(sk)) return { ok: false };
      for (const k of Object.keys(sk)) {
        const id = (renames && renames[k]) || k;
        if (FORBIDDEN.has(k) || !SKILL_RE.test(id) || !goodRecord(sk[k])) { bad.push(k); if (!FORBIDDEN.has(k)) junk[k] = sk[k]; continue; }
        const rec = Object.assign({}, sk[k]);
        rec.unit = unitOfSkill(id);
        st.skills[id] = rec;
      }
      const dn = j.done == null ? {} : j.done;
      if (typeof dn === 'object' && !Array.isArray(dn)) for (const k of Object.keys(dn)) if (dn[k] === true && DONE_RE.test(k)) st.done[k] = true;
      return { ok: true, state: st, bad, junk };
    }
    /* the text to store: the good records, plus each damaged record (junk) kept as it was where no good one replaced it */
    const plain = (st, junk) => {
      const skills = {};
      if (junk) for (const k of Object.keys(junk)) {
        if (!st.skills[k]) skills[k] = junk[k];
        else quarantine(KEYS.skills + '#' + k, JSON.stringify(junk[k]), 'the damaged record ' + k + ' in ' + KEYS.skills + ' was replaced by a good one');
      }
      return { v: 1, skills: Object.assign(skills, st.skills), done: Object.assign({}, st.done) };
    };
    /* the new store, read; its damaged records are logged (once) and kept by every write (plain(state, junk)) */
    function readSkills() {
      const raw = store.get(KEYS.skills), r = readState(raw);
      r.raw = raw;
      if (r.ok && r.bad.length) log('COURSE_PRACTICE_CORRUPT', r.bad.length + ' skill record(s) in ' + KEYS.skills + ' are damaged (' + r.bad.slice(0, 3).join(', ') + '); skipped and kept there.');
      return r;
    }
    /* a corrupt store's text, copied to the quarantine key before a save replaces it (never lost; once per text) */
    function quarantine(key, text, why) {
      let q;
      const qraw = store.get(KEYS.quarantine);
      try { q = JSON.parse(qraw || 'null'); } catch (e) { q = null; }
      if (!q || typeof q !== 'object' || !Array.isArray(q.items)) q = { v: 1, items: qraw == null ? [] : [{ key: KEYS.quarantine, at: '', text: qraw }] };
      if (!q.items.some(x => x && x.key === key && x.text === text)) q.items.push({ key, at: new Date(now()).toISOString().slice(0, 10), text });
      store.set(KEYS.quarantine, JSON.stringify(q));
      log('COURSE_SKILLS_QUARANTINED', (why || key + ' was not a progress store') + '; its text was copied to ' + KEYS.quarantine + ' before it was replaced.');
    }
    function readMarker() {
      try { const m = JSON.parse(store.get(KEYS.migrated) || 'null'); return m && typeof m === 'object' && typeof m.sig === 'string' ? m : null; } catch (e) { return null; }
    }
    /* -> { status: 'empty' | 'already' | 'migrated' | 'corrupt' | 'unconfirmed', taken, kept: [ids], unknown: [ids] } */
    function migrate() {
      const raw = store.get(KEYS.practice);
      if (raw == null) return { status: 'empty', taken: 0, kept: [], unknown: [] };
      const sig = fingerprint(raw), mk = readMarker();
      if (mk && mk.sig === sig) return { status: 'already', taken: 0, kept: [], unknown: [] };
      const old = readState(raw, SKILL_RENAMES);
      if (!old.ok) { log('COURSE_PRACTICE_CORRUPT', KEYS.practice + ' is not a progress store; skipped and kept as it is.'); return { status: 'corrupt', taken: 0, kept: [], unknown: [] }; }
      if (old.bad.length) log('COURSE_PRACTICE_CORRUPT', old.bad.length + ' skill record(s) in ' + KEYS.practice + ' are damaged (' + old.bad.slice(0, 3).join(', ') + '); skipped and kept there.');
      const cur = readSkills();
      if (!cur.ok) { log('COURSE_PRACTICE_CORRUPT', KEYS.skills + ' is not a progress store; nothing was migrated and it was kept as it is.'); return { status: 'corrupt', taken: 0, kept: old.bad, unknown: [] }; }
      /* after an earlier migration (a marker), a changed old text was written since: on a tie, its record wins */
      const st = cur.state, unknown = [], laterOld = !!mk;
      let taken = 0;
      for (const id of Object.keys(old.state.skills)) {
        const r = old.state.skills[id], have = st.skills[id];
        if (r.unit === null) unknown.push(id);
        const a = r.tries || 0, b = have ? have.tries || 0 : -1;
        if (!have || a > b || (a === b && laterOld && JSON.stringify(r) !== JSON.stringify(have))) { st.skills[id] = r; taken++; }
      }
      for (const k of Object.keys(old.state.done)) if (!st.done[k]) { st.done[k] = true; taken++; }
      if (unknown.length) log('COURSE_SKILL_UNKNOWN', 'no unit owns ' + unknown.slice(0, 3).join(', ') + (unknown.length > 3 ? ' and ' + (unknown.length - 3) + ' more' : '') + '; carried over with unit null, not counted.');
      const text = JSON.stringify(plain(st, cur.junk));
      store.set(KEYS.skills, text);
      let confirmed = false;
      try { const s = ls(); confirmed = !!s && store.ok && s.getItem(KEYS.skills) === text; } catch (e) { confirmed = false; }
      if (!confirmed) return { status: 'unconfirmed', taken, kept: old.bad, unknown };
      store.set(KEYS.migrated, JSON.stringify({ v: 1, sig, at: new Date(now()).toISOString().slice(0, 10) }));
      return { status: 'migrated', taken, kept: old.bad, unknown };
    }
    /* the player's view: practice.js's own shape ({ skills, done }), with unit ids on the records */
    function skillsLoad() {
      migrate();
      const r = readSkills();
      return r.ok ? plain(r.state) : plain(blank());
    }
    /* the player saves its whole state through here (change request: practice.js save()).
       A save merges into what is stored now, so it never overwrites progress another tab wrote since this page
       loaded: per skill, the record with more answers (tries) wins, and on a tie the one saved here (an edit with no
       new answer). A skill only the store has stays. Done flags are a union. A damaged record given here is not
       saved; the stored one stays. Damaged records already stored are kept as they were. A store that is not a
       progress store at all is copied to the quarantine key first, then replaced.
       opts.replace: the player's own reset; the given state replaces the stored one (damaged records still kept). */
    function skillsSave(state, opts) {
      const r = readState(JSON.stringify(state && typeof state === 'object' ? state : {}));
      if (!r.ok) return false;
      if (r.bad.length) log('COURSE_PRACTICE_CORRUPT', r.bad.length + ' skill record(s) given to skills.save are damaged; not saved.');
      const prev = readSkills();
      if (!prev.ok) quarantine(KEYS.skills, prev.raw);
      const was = prev.ok ? prev.state : blank(), junk = prev.ok ? prev.junk : null;
      let out;
      if (opts && opts.replace) out = r.state;
      else {
        out = was;
        for (const id of Object.keys(r.state.skills)) {
          const mine = r.state.skills[id], have = was.skills[id];
          if (!have || (mine.tries || 0) >= (have.tries || 0)) out.skills[id] = mine;
        }
        for (const k of Object.keys(r.state.done)) out.done[k] = true;
      }
      const wrote = store.set(KEYS.skills, JSON.stringify(plain(out, junk)));
      /* false when stored progress can be read but this write failed (a full quota, Safari private mode): the page
         keeps it in memory but it will not outlast the page. With storage off altogether, memory is the store: true. */
      return wrote || !store.readable;
    }
    /* a pasted code's practice joins this browser's. Per skill: a skill ever mastered (box 0 or more, also after it
       faded in review) beats one never mastered; then more answers win; on a tie this browser's record stays. Done
       flags are a union, and a simulator task keeps its earlier date. */
    function mergePractice(p) {
      migrate();
      const cur = readSkills();
      if (!cur.ok) quarantine(KEYS.skills, cur.raw);
      const st = cur.ok ? cur.state : blank(), ever = r => (r.mastered === true || r.box >= 0 ? 1 : 0);
      let practice = 0, flags = 0, tasks = 0;
      for (const id of Object.keys(p.skills)) {
        const r = p.skills[id], have = st.skills[id];
        if (!have || ever(r) > ever(have) || (ever(r) === ever(have) && (r.tries || 0) > (have.tries || 0))) { st.skills[id] = r; practice++; }
      }
      for (const k of Object.keys(p.done)) if (!st.done[k]) { st.done[k] = true; flags++; }
      if (practice || flags) store.set(KEYS.skills, JSON.stringify(plain(st, cur.ok ? cur.junk : null)));
      const done = completions();
      for (const k of Object.keys(p.tasks)) if (!done[k] || p.tasks[k].at < done[k].at) { done[k] = p.tasks[k]; tasks++; }
      if (tasks) store.set(KEYS.done, JSON.stringify(done));
      return { practice, steps: flags + tasks };
    }
    const skillState = () => { const r = readState(store.get(KEYS.skills)); return r.ok ? r.state : blank(); };

    /* one unit: { unit, title, concept, minutes, state: 'not-started' | 'in-progress' | 'done', mastered, of, due, nextDue } (null for an unknown unit).
       done: every one of its skills mastered and every gate passed. due: its skills (deep ones too, old ones not) mastered and due now. */
    function unitStatus(id, st0) {
      const u = UNITS[id]; if (!u) return null;
      const st = st0 || (migrate(), skillState()), t = now();
      const all = u.skills.concat(u.deep);
      const rec = s => st.skills[s] || null;
      const mastered = u.skills.filter(s => rec(s) && rec(s).mastered === true).length;
      const due = all.filter(s => rec(s) && rec(s).mastered === true && (rec(s).due || 0) <= t).length;
      const later = all.map(rec).filter(r => r && r.mastered === true && (r.due || 0) > t).map(r => r.due).sort((a, b) => a - b);
      const started = all.concat(u.old || []).some(rec) || Object.keys(st.done).some(k => k.indexOf(id + '.') === 0);
      const gates = u.gate.every(k => st.done[k] === true);
      const state = mastered === u.skills.length && gates ? 'done' : started ? 'in-progress' : 'not-started';
      const c = CONCEPT[id];
      return Object.freeze({ unit: id, title: u.title, concept: c ? c.name : id, minutes: u.minutes, state, mastered, of: u.skills.length, due, nextDue: later.length ? later[0] : null });
    }
    /* every unit with something due, in course order, plus the total: what the hub's "N to review" counts */
    function reviewQueue() {
      migrate();
      const st = skillState();
      const units = Object.keys(UNITS).map(id => unitStatus(id, st));
      const due = units.filter(x => x.due > 0);
      /* ever mastered: mastered now, or faded in review (mastered false, box 0 or more; never mastered is box -1) */
      const any = Object.keys(st.skills).some(s => { const r = st.skills[s]; return r.unit && !isOld(s) && (r.mastered === true || (typeof r.box === 'number' && r.box >= 0)); });
      return { total: due.reduce((n, x) => n + x.due, 0), units: due, anyMastered: any };
    }
    /* link from page fromId to a unit's page (hash: '#review' and the like), carrying progress */
    function unitHref(id, fromId, hash) {
      const u = UNITS[id]; if (!u) return null;
      const from = page(fromId);
      const base = mode() === 'hosted' ? BASE + u.page : '../'.repeat(from && from.folder ? from.folder.split('/').length : 0) + u.page;
      const f = fragment();
      return base + (hash || '') + (f ? (hash ? '&' + f.slice(1) : f) : '');
    }

    /* link from page fromId to the spaced-review page, carrying progress */
    function reviewHref(fromId) {
      const from = page(fromId);
      const base = mode() === 'hosted' ? BASE + REVIEW_PAGE : '../'.repeat(from && from.folder ? from.folder.split('/').length : 0) + REVIEW_PAGE;
      return base + fragment();
    }

    return {
      store, learned, ownEngine, merge, completions, completed, complete, applyCode, code, fullCode, takeDeck, deck, arrive,
      get arrival() { return arrival; },
      mode, fragment, href, conceptURL, continueAt, chapterProgress, actDates, markAct,
      migrate, unitStatus, reviewQueue, unitHref, reviewHref, skills: Object.freeze({ load: skillsLoad, save: skillsSave })
    };
  }

  const shared = {
    BASE, KEYS, LIMIT, VERSION, SEQUENCE, PAGES,
    page: info, prev, next, related, acts, migrated: id => MIGRATED.has(id),
    concept: id => CONCEPT[id] || null, moduleConcepts: k => (MODULE[k] || []).slice(), MODULE_KEYS,
    encode, parse, parseFragment, readCode, create, temporary,
    UNITS, SKILL_RENAMES, REVIEW_PAGE, unitOfSkill, isOld, fingerprint, units: () => Object.keys(UNITS)
  };
  /* the page's own instance; in a browser it merges the page's fragment at load (coursebar.js calls arrive()) */
  const inst = create();
  const api = {};
  for (const src of [shared, inst]) for (const k of Object.keys(src)) if (k !== 'arrival') api[k] = src[k];
  Object.defineProperty(api, 'arrival', { get: () => inst.arrival, enumerable: true });
  return Object.freeze(api);
});
