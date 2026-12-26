#!/usr/bin/env node
/* Jet Engine Academy kit · course/test.js
   JetCourse in node: the page registry and story order, links (relative and hosted), the #jp= progress code
   (format, round trip, every rejection), the fragment parser's hardening (8 KB cap, null prototype, forbidden keys),
   the union merge (never shrinks), the deck pass-through, the storage fallback, and that every page JetCourse
   calls migrated really carries the course bar.
   Usage: node kit/course/test.js   (prints "N passed, M failed"; exits non-zero on failure) */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const J = require('./course.js');
const S = require('../story/story.js');
const T = require('../test/harness.js').suite('JetCourse');

class Mem { constructor(o) { this.m = Object.assign(Object.create(null), o || {}); } getItem(k) { return k in this.m ? this.m[k] : null; } setItem(k, v) { this.m[k] = String(v); } removeItem(k) { delete this.m[k]; } }
class Blocked { getItem() { throw new Error('SecurityError'); } setItem() { throw new Error('SecurityError'); } }
const inst = (store, loc, mode) => J.create({ storage: store || new Mem(), location: Object.assign({ hash: '', protocol: 'https:', hostname: 'moiz-lakkadkutta.github.io' }, loc || {}), mode });
const stored = s => JSON.parse(s.getItem('jet-tree-learned') || '[]');

/* ---------------------------------------------------------------- registry and order */
T.ok('sequence starts at the hub, then the prologue', J.SEQUENCE[0] === 'hub' && J.SEQUENCE[1] === 'tree');
T.ok('sequence ends at the finale', J.SEQUENCE[J.SEQUENCE.length - 1] === 'workshop');
T.ok('sequence: 1 hub + 15 story rows + 6 proving grounds = 22 pages', J.SEQUENCE.length === 22, J.SEQUENCE.length);
T.ok('every page appears once', new Set(J.SEQUENCE).size === J.SEQUENCE.length);
T.ok('Engine Lab follows chapter 4 (Cycle)', J.next('C') === 'lab' && J.next('lab') === 'M');
T.ok('prev on the first page is none', J.prev('hub') === null);
T.ok('next on the last page is none', J.next('workshop') === null);
T.ok('related simulator: chapter 4 -> Engine Lab', J.related('C') === 'lab');
T.ok('related simulator: chapter 5 -> its act\'s Shape Lab', J.related('M') === 'shape');
T.ok('related simulator: Act I has none', J.related('F') === null && J.related('A') === null);
T.ok('related simulator: a simulator has none', J.related('lab') === null && J.related('workshop') === null);
T.ok('hub path is the repository root index.html', J.page('hub').path === 'index.html');
T.ok('hosted URLs are on GitHub Pages', J.SEQUENCE.every(id => J.page(id).url === 'https://moiz-lakkadkutta.github.io/jet-engine-academy/' + J.page(id).path));
T.ok('every page but the hub has a claude.ai preview', J.SEQUENCE.filter(id => id !== 'hub').every(id => /^https:\/\/claude\.ai\/artifact\/\w{22}$/.test(J.page(id).artifact)));
const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/pages.json'), 'utf8')).pages.filter(p => p.page).map(p => p.page);
T.ok('every page folder in JetCourse is in tools/pages.json', J.SEQUENCE.every(id => reg.includes(J.page(id).folder || 'hub')));
T.ok('every page path exists in the repository', J.SEQUENCE.every(id => fs.existsSync(path.join(ROOT, J.page(id).path))));
T.ok('acts: 9 (prologue, I-VII, finale), every page once', (() => { const a = J.acts(); const ids = a.flatMap(x => x.pages); return a.length === 9 && ids.length === 21 && new Set(ids).size === 21; })());
/* migrated pages must carry the bar (built entry inlines kit/ui/coursebar.js) */
J.SEQUENCE.filter(J.migrated).forEach(id => {
  const html = fs.readFileSync(path.join(ROOT, J.page(id).path), 'utf8');
  T.ok(`migrated page ${id} inlines kit/ui/coursebar.js`, html.includes('data-src="kit/ui/coursebar.js"'));
});

/* the built hub: every inlined script parses (tools/build.mjs once inlined story.css into a usage comment in story.js) */
{
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), re = /<script([^>]*)>([\s\S]*?)<\/script>/g;
  let m, n = 0, bad = [];
  while ((m = re.exec(html))) { n++; try { new Function(m[2]); } catch (e) { bad.push(m[1].trim() + ': ' + e.message); } }
  T.ok('built hub: all ' + n + ' inline scripts parse', n >= 6 && !bad.length, bad.join('; '));
  T.ok('built hub inlines story, concepts, course and the bar in order', ['kit/ui/theme.js', 'kit/story/story.js', 'kit/course/concepts.js', 'kit/course/course.js', 'kit/ui/coursebar.js'].map(f => html.indexOf('data-src="' + f + '"')).every((v, i, a) => v > 0 && (i === 0 || v > a[i - 1])));
}

/* ---------------------------------------------------------------- concepts whitelist */
T.ok('concepts.js has the 13 tree modules', J.MODULE_KEYS.length === 13);
T.ok('concepts.js agrees with JetStory.CONCEPTS', Object.keys(S.CONCEPTS).every(k => JSON.stringify(J.moduleConcepts(k)) === JSON.stringify(S.CONCEPTS[k])));
T.ok('concept lookup names t3 and its chapter', J.concept('t3') && J.concept('t3').module === 'T' && J.concept('t3').name.length > 0);
T.ok('unknown concept is null', J.concept('z1') === null && J.concept('__proto__') === null && J.concept('constructor') === null);

/* ---------------------------------------------------------------- code format and round trip */
const allF = J.moduleConcepts('F');
T.ok('encode: nothing learned is the empty string', J.encode(new Set()) === '');
T.ok('encode: all of chapter 1 is v1.F1fff', J.encode(new Set(allF)) === 'v1.F1fff');
T.ok('encode: t1 and t3 -> v1.T5', J.encode(['t1', 't3']) === 'v1.T5');
T.ok('encode: finale mark', J.encode(['f1'], true) === 'v1.F1.E1');
const every = J.MODULE_KEYS.flatMap(J.moduleConcepts);
const rt = J.parse(J.encode(new Set(every), true));
T.ok('round trip: every concept and the finale', rt.ok && rt.ids.length === every.length && rt.ids.every((x, i) => x === every[i]) && rt.ownEngine);
const some = ['f2', 'a13', 't14', 'c7', 'n1'];
T.ok('round trip: a sparse set', JSON.stringify(J.parse(J.encode(some)).ids.sort()) === JSON.stringify(some.slice().sort()));
T.ok('a full code stays short (< 100 chars)', J.encode(new Set(every), true).length < 100);

/* ---------------------------------------------------------------- parse: every rejection names its problem */
const rej = (label, text, re) => { const r = J.parse(text); T.ok('rejects ' + label, !r.ok && typeof r.error === 'string' && re.test(r.error), r.error); };
rej('over 8 KB', 'v1.' + 'F1.'.repeat(3000), /8 KB/);
rej('non-text', 42, /not text/);
rej('empty', '   ', /empty/);
rej('markup', 'v1.F1<img src=x>', /characters/);
rej('a missing version', 'F1fff', /start with v1/);
rej('a newer version', 'v2.F1', /newer version/);
rej('version 0', 'v0.F1', /old version/);
rej('an unknown chapter', 'v1.Z1', /does not have \(Z\)/);
rej('a bit past the chapter\'s concepts (F has 13)', 'v1.F2000', /concept chapter F does not have/);
rej('a bit past the chapter\'s concepts (T has 14)', 'v1.T4000', /concept chapter T does not have/);
rej('a repeated chapter', 'v1.F1.F2', /twice/);
rej('__proto__', 'v1.__proto__1', /forbidden name \(__proto__\)/);
rej('constructor', 'v1.constructor1', /forbidden name \(constructor\)/);
rej('prototype', 'v1.prototype1', /forbidden name \(prototype\)/);
rej('a bad finale mark', 'v1.E2', /finale/);
rej('lower-case chapter keys', 'v1.f1', /cannot read/);
T.ok('rejects 8 KB of junk after a valid version', !J.parse('v1.' + 'x'.repeat(8189)).ok);

/* ---------------------------------------------------------------- fragment parser hardening */
const f1 = J.parseFragment('#jp=v1.F1&deck=abc&theme=dark');
T.ok('fragment params have a null prototype', Object.getPrototypeOf(f1.params) === null);
T.ok('fragment reads jp, deck and theme', f1.params.jp === 'v1.F1' && f1.params.deck === 'abc' && f1.params.theme === 'dark');
const f2 = J.parseFragment('#__proto__=x&constructor=y&prototype=z&jp=v1.F1');
T.ok('fragment refuses __proto__, constructor, prototype', f2.rejected.join() === '__proto__,constructor,prototype' && !('__proto__' in f2.params && f2.params.__proto__ === 'x') && f2.params.jp === 'v1.F1');
T.ok('encoded %5F%5Fproto%5F%5F is refused too', J.parseFragment('#%5F%5Fproto%5F%5F=1').rejected[0] === '__proto__');
T.ok('Object.prototype is not polluted', ({}).x === undefined && Object.prototype.x === undefined);
T.ok('first value of a repeated key wins', J.parseFragment('#jp=v1.F1&jp=v1.F2').params.jp === 'v1.F1');
T.ok('malformed percent-encoding is refused, not thrown', J.parseFragment('#jp=%E0%A4%A').rejected.length === 1);
T.ok('an oversized fragment is refused whole', Object.keys(J.parseFragment('#jp=' + 'a'.repeat(20000)).params).length === 0);

/* ---------------------------------------------------------------- merge: union, never shrinks */
{
  const s = new Mem({ 'jet-tree-learned': JSON.stringify(['f1', 'legacy-id']) });
  const c = inst(s);
  const r = c.merge(J.parse('v1.F3'));
  T.ok('merge adds only what is new (f2)', r.added === 1 && stored(s).join() === 'f1,legacy-id,f2');
  T.ok('merge keeps ids it does not know (never shrinks)', stored(s).includes('legacy-id'));
  T.ok('merging the same code again adds nothing', c.merge(J.parse('v1.F3')).added === 0);
  T.ok('merge refuses a non-whitelisted id even in a forged result', c.merge({ ok: true, ids: ['zz9', '__proto__'] }).added === 0 && !stored(s).includes('zz9'));
  T.ok('merge of a failed parse changes nothing', c.merge(J.parse('v9.F1')).added === 0 && stored(s).length === 3);
  T.ok('finale mark sets jet-story-own-engine', c.merge(J.parse('v1.E1')).ownEngine === true && s.getItem('jet-story-own-engine') === '1');
}
{
  const s = new Mem({ 'jet-tree-learned': '{"not":"an array"}' });
  T.ok('a corrupt stored record is read as empty and merged into', inst(s).merge(J.parse('v1.A1')).added === 1 && stored(s).join() === 'a1');
}

/* ---------------------------------------------------------------- arrival from a link */
{
  const s = new Mem({ 'jet-tree-learned': '["c1"]', 'jet-deck': 'OLD' });
  const c = inst(s, { hash: '#c=t3&jp=v1.T7&deck=NEW-deck_1' });
  const r = c.arrive();
  T.ok('arrive merges #jp= (3 added)', r.added === 3 && stored(s).length === 4);
  T.ok('arrive: link deck wins, stored deck kept as previous', s.getItem('jet-deck') === 'NEW-deck_1' && s.getItem('jet-deck-prev') === 'OLD');
  T.ok('arrive: #c= names a whitelisted concept', r.concept === 't3');
  T.ok('arrival is kept for the page', c.arrival.added === 3);
}
{
  const s = new Mem({ 'jet-tree-learned': '["c1"]', 'jet-deck': 'OLD' });
  const r = inst(s, { hash: '#jp=v2.F1&deck=<script>&c=__proto__' }).arrive();
  T.ok('arrive: a bad code reports its error and changes nothing', /newer version/.test(r.error) && stored(s).join() === 'c1');
  T.ok('arrive: a damaged deck is not stored', s.getItem('jet-deck') === 'OLD' && r.deck.taken === false);
  T.ok('arrive: an unknown #c= is ignored', r.concept === null);
}
{
  const s = new Mem();
  const r = inst(s, { hash: '#deck=' + 'a'.repeat(8193) }).arrive();
  T.ok('arrive: a deck over 8 KB is not stored', s.getItem('jet-deck') === null && r.deck.taken === false);
}

/* ---------------------------------------------------------------- storage blocked: in-memory fallback */
{
  const c = inst(new Blocked(), { hash: '#jp=v1.F1' });
  const r = c.arrive();
  T.ok('blocked storage: arrival still merges in memory', r.added === 1 && c.learned().has('f1'));
  T.ok('blocked storage is reported', c.store.ok === false);
  T.ok('blocked storage: the code still encodes the page\'s progress', c.code() === 'v1.F1');
}

/* ---------------------------------------------------------------- pasted codes */
{
  const s = new Mem();
  const c = inst(s);
  T.ok('paste a bare code', c.applyCode(' v1.F3 ').added === 2);
  T.ok('paste "jp=…"', c.applyCode('jp=v1.A1').added === 1);
  T.ok('paste a whole course link', c.applyCode('https://moiz-lakkadkutta.github.io/jet-engine-academy/index.html#jp=v1.T1&deck=x').added === 1);
  const bad = c.applyCode('hello');
  T.ok('paste an invalid code: one-line error, nothing changes', !bad.ok && /not a progress code/.test(bad.error) && stored(s).length === 4);
  const old = c.applyCode('v0.F1');
  T.ok('paste an old code: named, nothing changes', !old.ok && /old version/.test(old.error) && stored(s).length === 4);
  T.ok('paste a link with no code', /no progress code/.test(c.applyCode('https://x/#deck=1').error));
}

/* ---------------------------------------------------------------- links */
{
  const s = new Mem({ 'jet-tree-learned': '["f1"]', 'jet-deck': 'D1' });
  const c = inst(s);
  T.ok('link from a module to a simulator is relative and carries jp and deck', c.href('C', 'lab') === '../../simulator/workbench/index.html#act=2&jp=v1.F1&deck=D1');
  T.ok('g1a: the Engine Lab opens the Workbench guided view; the full Workbench has no act', c.href('hub', 'lab').startsWith('simulator/workbench/index.html#act=2&') && c.href('hub', 'workbench') === 'simulator/workbench/index.html#jp=v1.F1&deck=D1');
  T.ok('link to the hub from a module', c.href('M', 'hub').startsWith('../../index.html#'));
  T.ok('link from the hub', c.href('hub', 'tree').startsWith('knowledge-tree/index.html#'));
  T.ok('concept link opens the chapter at #c=', c.conceptURL('t3', 'hub') === 'modules/02-thermofluids/index.html#c=t3&jp=v1.F1&deck=D1');
  T.ok('unknown concept link is null', c.conceptURL('q9', 'hub') === null);
  const e = inst(new Mem());
  T.ok('no progress, no deck: no fragment', e.href('hub', 'F') === 'modules/00-foundations/index.html');
  const hosted = inst(s, { hostname: 'abc.claudeusercontent.com' });
  T.ok('on a preview host links are absolute Pages URLs', hosted.mode() === 'hosted' && hosted.href('C', 'lab').startsWith('https://moiz-lakkadkutta.github.io/jet-engine-academy/simulator/workbench/index.html#act=2&jp='));
  T.ok('file:// and Pages are relative', inst(s, { protocol: 'file:', hostname: '' }).mode() === 'relative' && c.mode() === 'relative');
  T.throws('link to an unknown page throws', () => c.href('hub', 'nope'));
}

/* ---------------------------------------------------------------- continue, progress, act dates */
{
  const c = inst(new Mem({ 'jet-tree-learned': JSON.stringify(J.moduleConcepts('F').concat(['a1'])) }));
  const at = c.continueAt();
  T.ok('continue at the first unlearned concept in story order (a2)', at.chapter === 'A' && at.concept.id === 'a2');
  T.ok('chapter progress counts', c.chapterProgress('F').learned === 13 && c.chapterProgress('A').learned === 1 && c.chapterProgress('A').of === 13);
  T.ok('story order, not tree order: after C comes M (chapter 5), not I', inst(new Mem({ 'jet-tree-learned': JSON.stringify(['F', 'A', 'T', 'C'].flatMap(J.moduleConcepts)) })).continueAt().chapter === 'M');
  T.ok('all learned: nothing to continue', inst(new Mem({ 'jet-tree-learned': JSON.stringify(every) })).continueAt() === null);
}
{
  const s = new Mem({ 'jet-course-acts': '{"__proto__":"2026-01-01","I · Meet the engine":"2026-12-01","II":"<b>"}' });
  const c = inst(s), d = c.actDates();
  T.ok('act dates: null prototype, forbidden and malformed entries dropped', Object.getPrototypeOf(d) === null && Object.keys(d).join() === 'I · Meet the engine');
  T.ok('act date is recorded once and kept', c.markAct('II · Learn its language', '2026-12-12') === '2026-12-12' && c.markAct('II · Learn its language', '2027-01-01') === '2026-12-12');
}

/* ---------------------------------------------------------------- lesson progress: migration, unitStatus, review queue (plan P2) */
{
  const F = require('./fixtures/progress.js');
  const NOW = Date.UTC(2026, 11, 20, 12), FX = F.fixtures(J, NOW);
  const K = J.KEYS;
  const seeded = name => new Mem(FX[name].storage);
  const logs = [];
  const mk = (store, extra) => J.create(Object.assign({ storage: store, location: { hash: '', protocol: 'https:', hostname: 'moiz-lakkadkutta.github.io' }, now: () => NOW, console: { warn: t => logs.push(t) } }, extra || {}));
  const newStore = s => JSON.parse(s.getItem(K.skills) || 'null');

  /* the unit table agrees with the frozen skill ids and the rename map */
  const ids = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/lessons/skill-ids.json'), 'utf8')).ids;
  const owned = J.units().flatMap(u => J.UNITS[u].skills.concat(J.UNITS[u].deep, J.UNITS[u].old || []));
  T.ok('units: each unit has at least one skill', J.units().every(u => J.UNITS[u].skills.length > 0), J.units().filter(u => !J.UNITS[u].skills.length));
  T.ok('units: every frozen skill id belongs to exactly one unit', ids.every(id => J.unitOfSkill(id) === id.split('.')[0]) && new Set(owned).size === owned.length, ids.filter(id => !J.unitOfSkill(id)));
  T.ok('units: every unit skill is a frozen skill id', owned.every(id => ids.includes(id)), owned.filter(id => !ids.includes(id)));
  const ren = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/lessons/skill-migrations.json'), 'utf8')).map;
  T.ok('units: the rename map equals docs/lessons/skill-migrations.json', JSON.stringify(Object.assign({}, J.SKILL_RENAMES)) === JSON.stringify(ren));
  /* no unit half registered: each one in UNITS is built (tools/pages.json) and has its skills and its link on the
     review page (its frozen ids: above); each unit that is built or has frozen ids is in UNITS.
     the review page's lists are written from each lesson's review.json and tools/pages.json (tools/build-review.mjs) */
  { const rev = fs.readFileSync(path.join(ROOT, J.REVIEW_PAGE), 'utf8').replace(/<!--[\s\S]*?-->/g, ''), map = (rev.match(/JetPractice\.review\([\s\S]*?units: \{([\s\S]*?)\}/) || [])[1] || '', loads = (rev.match(/loadUnit\([^)]*\)/g) || []).join();
    const twice = l => l.filter((x, i) => l.indexOf(x) !== i), named = [...loads.matchAll(/'([^']+)'/g)].map(m => m[1]), keys = [...map.matchAll(/(\w+): JetLessonPaths/g)].map(m => m[1]);
    T.ok('units: the review page loads each file once and links back to each unit once', twice([...named, ...keys]).length === 0, twice([...named, ...keys]));
    const links = Object.fromEntries([...map.matchAll(/(\w+): JetLessonPaths\.href\('([^']+)'\)/g)].map(m => [m[1], m[2]]));
    const built = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/pages.json'), 'utf8')).units.map(u => [u.unit, u])), dir = u => J.UNITS[u].page.replace(/\/units\/([^/]+)\.html$/, '/lessons/$1');   // the page learners open, and the folder it is built from
    const miss = f => J.units().filter(u => !f(u));
    T.ok('units: each unit is built from its own folder (tools/pages.json)', miss(u => built[u] && built[u].src === dir(u) && built[u].out === J.UNITS[u].page).length === 0, miss(u => built[u] && built[u].src === dir(u) && built[u].out === J.UNITS[u].page));
    T.ok('units: the review page loads each unit\'s skills', miss(u => loads.includes(`'${dir(u)}/skills.js'`)).length === 0, miss(u => loads.includes(`'${dir(u)}/skills.js'`)));
    T.ok('units: the review page links back to each unit\'s Practise', miss(u => links[u] === J.UNITS[u].page + '#practise').length === 0, miss(u => links[u] === J.UNITS[u].page + '#practise'));
    const strays = [...new Set([...Object.keys(built), ...ids.map(id => id.split('.')[0])])].filter(u => !J.UNITS[u]);
    T.ok('units: every unit that is built or has frozen ids is in UNITS', strays.length === 0, strays);
    /* a unit not registered yet has no built page, so it is not on the review page */
    const dead = Object.keys(links).filter(u => !J.UNITS[u] || !new RegExp(`/units/${u}\\.html#practise$`).test(links[u]) || !fs.existsSync(path.join(ROOT, links[u].split('#')[0])));
    T.ok('units: every link on the review page opens that unit\'s own page, and it exists', dead.length === 0, dead); }
  T.ok('units: each unit is a concept, with a title, minutes and a page that exists', J.units().every(u => J.concept(u) && J.UNITS[u].title && J.UNITS[u].minutes > 0 && fs.existsSync(path.join(ROOT, J.UNITS[u].page))));
  T.ok('units: m1 needs its design task', J.UNITS.m1.gate.includes('m1.design') && J.UNITS.m1.skills.length === 6);
  T.ok('units: f1 owns its 4 v2 ids and keeps the 4 prototype ids as old, on the v2 page', J.UNITS.f1.skills.join() === 'f1.angle,f1.factor,f1.solve,f1.spin' && J.UNITS.f1.deep.length === 0 && J.UNITS.f1.old.join() === 'f1.tip,f1.rel,f1.units,f1.rpm' && J.UNITS.f1.page === 'modules/00-foundations/units/f1.html');
  { const s = new Mem({ [K.skills]: JSON.stringify({ v: 1, skills: { 'f1.spin': { unit: 'f1', stage: 2, streak: 3, mastered: true, box: 1, due: NOW - 1, right: 3, tries: 3 } }, done: {} }) }), c = mk(s), st = c.unitStatus('f1');
    T.ok('f1 v2 id: f1.spin counts toward f1 (in progress, 1 of 4 mastered, 1 due)', st.state === 'in-progress' && st.mastered === 1 && st.of === 4 && st.due === 1, st);
    T.ok('f1 v2 id: f1.spin is in the review queue under f1', c.reviewQueue().total === 1 && c.reviewQueue().units[0].unit === 'f1'); }

  T.ok('units: c1 owns its 5 frozen ids on its page', J.UNITS.c1.skills.join() === 'c1.net,c1.ram,c1.two,c1.pres,c1.derive' && J.UNITS.c1.deep.length === 0 && J.UNITS.c1.page === 'modules/03-cycle-and-performance/units/c1.html');
  T.ok('units: t1 owns its 5 frozen ids on its page', J.UNITS.t1.skills.join() === 't1.work,t1.dT,t1.power,t1.sfee,t1.derive' && J.UNITS.t1.deep.length === 0 && J.UNITS.t1.page === 'modules/02-thermofluids/units/t1.html');
  T.ok('units: c2 owns its 5 frozen ids on its page, with its design task as the gate', J.UNITS.c2.skills.join() === 'c2.squeeze,c2.books,c2.eff,c2.peak,c2.derive' && J.UNITS.c2.deep.length === 0 && J.UNITS.c2.gate.join() === 'c2.design' && J.UNITS.c2.page === 'modules/03-cycle-and-performance/units/c2.html');
  { const rec = { unit: 'c2', stage: 2, streak: 3, mastered: true, box: 1, due: NOW + F.DAY, right: 3, tries: 3 }, skills = Object.fromEntries(J.UNITS.c2.skills.map(id => [id, rec]));
    const at = done => mk(new Mem({ [K.skills]: JSON.stringify({ v: 1, skills, done }) })).unitStatus('c2'), a = at({}), z = at({ 'c2.design': true });
    T.ok('c2: all 5 skills mastered without the design task is not done', a.state === 'in-progress' && a.mastered === 5 && a.of === 5, a);
    T.ok('c2: all 5 skills mastered and the design task done is done', z.state === 'done' && z.mastered === 5, z); }
  T.ok('units: t2 owns its 6 frozen ids on its page, its exam skills as deep, its design task as the gate', J.UNITS.t2.skills.join() === 't2.ds,t2.perfect,t2.heat,t2.ceiling,t2.lost,t2.derive' && J.UNITS.t2.deep.join() === 't2.exam' && J.UNITS.t2.gate.join() === 't2.design' && J.UNITS.t2.page === 'modules/02-thermofluids/units/t2.html');
  { const rec = { unit: 't2', stage: 2, streak: 3, mastered: true, box: 1, due: NOW + F.DAY, right: 3, tries: 3 }, skills = Object.fromEntries(J.UNITS.t2.skills.map(id => [id, rec]));
    const at = done => mk(new Mem({ [K.skills]: JSON.stringify({ v: 1, skills, done }) })).unitStatus('t2'), a = at({}), z = at({ 't2.design': true });
    T.ok('t2: all 6 skills mastered without the design task is not done', a.state === 'in-progress' && a.mastered === 6 && a.of === 6, a);
    T.ok('t2: all 6 skills mastered and the design task done is done, without its exam skills', z.state === 'done' && z.mastered === 6, z); }
  T.ok('units: m2 owns its 6 frozen ids on its page, its exam skills as deep, its design task as the gate', J.UNITS.m2.skills.join() === 'm2.phi,m2.psi,m2.react,m2.angles,m2.size,m2.derive' && J.UNITS.m2.deep.join() === 'm2.eff,m2.exam' && J.UNITS.m2.gate.join() === 'm2.design' && J.UNITS.m2.page === 'modules/05-turbomachinery/units/m2.html');
  { const rec = { unit: 'm2', stage: 2, streak: 3, mastered: true, box: 1, due: NOW + F.DAY, right: 3, tries: 3 }, skills = Object.fromEntries(J.UNITS.m2.skills.map(id => [id, rec]));
    const at = done => mk(new Mem({ [K.skills]: JSON.stringify({ v: 1, skills, done }) })).unitStatus('m2'), a = at({}), z = at({ 'm2.design': true });
    T.ok('m2: all 6 skills mastered without the design task is not done', a.state === 'in-progress' && a.mastered === 6 && a.of === 6, a);
    T.ok('m2: all 6 skills mastered and the design task done is done, without its exam skills', z.state === 'done' && z.mastered === 6, z); }
  T.ok('units: m3 owns its 6 frozen ids on its page, with its design task as the gate', J.UNITS.m3.skills.join() === 'm3.count,m3.stage,m3.limit,m3.poly,m3.height,m3.derive' && J.UNITS.m3.deep.length === 0 && J.UNITS.m3.gate.join() === 'm3.design' && J.UNITS.m3.page === 'modules/05-turbomachinery/units/m3.html');
  { const rec = { unit: 'm3', stage: 2, streak: 3, mastered: true, box: 1, due: NOW + F.DAY, right: 3, tries: 3 }, skills = Object.fromEntries(J.UNITS.m3.skills.map(id => [id, rec]));
    const at = done => mk(new Mem({ [K.skills]: JSON.stringify({ v: 1, skills, done }) })).unitStatus('m3'), a = at({}), z = at({ 'm3.design': true });
    T.ok('m3: all 6 skills mastered without the design task is not done', a.state === 'in-progress' && a.mastered === 6 && a.of === 6, a);
    T.ok('m3: all 6 skills mastered and the design task done is done', z.state === 'done' && z.mastered === 6, z); }
  T.ok('units: c3 owns its 5 frozen ids on its page, its exam skills as deep, its design task as the gate', J.UNITS.c3.skills.join() === 'c3.thermal,c3.propulsive,c3.overall,c3.size,c3.derive' && J.UNITS.c3.deep.join() === 'c3.exam,c3.split' && J.UNITS.c3.gate.join() === 'c3.design' && J.UNITS.c3.page === 'modules/03-cycle-and-performance/units/c3.html');
  { const rec = { unit: 'c3', stage: 2, streak: 3, mastered: true, box: 1, due: NOW + F.DAY, right: 3, tries: 3 }, skills = Object.fromEntries(J.UNITS.c3.skills.map(id => [id, rec]));
    const at = done => mk(new Mem({ [K.skills]: JSON.stringify({ v: 1, skills, done }) })).unitStatus('c3'), a = at({}), z = at({ 'c3.design': true });
    T.ok('c3: all 5 skills mastered without the design task is not done', a.state === 'in-progress' && a.mastered === 5 && a.of === 5, a);
    T.ok('c3: all 5 skills mastered and the design task done is done, without its exam skills', z.state === 'done' && z.mastered === 5, z); }
  T.ok('units: c4 owns its 5 frozen ids on its page, its exam skills as deep, its design task as the gate', J.UNITS.c4.skills.join() === 'c4.tsfc,c4.specific,c4.trip,c4.link,c4.derive' && J.UNITS.c4.deep.join() === 'c4.exam,c4.range' && J.UNITS.c4.gate.join() === 'c4.design' && J.UNITS.c4.page === 'modules/03-cycle-and-performance/units/c4.html');
  { const rec = { unit: 'c4', stage: 2, streak: 3, mastered: true, box: 1, due: NOW + F.DAY, right: 3, tries: 3 }, skills = Object.fromEntries(J.UNITS.c4.skills.map(id => [id, rec]));
    const at = done => mk(new Mem({ [K.skills]: JSON.stringify({ v: 1, skills, done }) })).unitStatus('c4'), a = at({}), z = at({ 'c4.design': true });
    T.ok('c4: all 5 skills mastered without the design task is not done', a.state === 'in-progress' && a.mastered === 5 && a.of === 5, a);
    T.ok('c4: all 5 skills mastered and the design task done is done, without its exam skills', z.state === 'done' && z.mastered === 5, z); }
  T.ok('units: f2 owns its 6 frozen ids on its page, with its design task as the gate', J.UNITS.f2.skills.join() === 'f2.rate,f2.slope,f2.area,f2.integ,f2.chain,f2.derive' && J.UNITS.f2.deep.length === 0 && J.UNITS.f2.gate.join() === 'f2.design' && J.UNITS.f2.page === 'modules/00-foundations/units/f2.html');
  { const rec = { unit: 'f2', stage: 2, streak: 3, mastered: true, box: 1, due: NOW + F.DAY, right: 3, tries: 3 }, skills = Object.fromEntries(J.UNITS.f2.skills.map(id => [id, rec]));
    const at = done => mk(new Mem({ [K.skills]: JSON.stringify({ v: 1, skills, done }) })).unitStatus('f2'), a = at({}), z = at({ 'f2.design': true });
    T.ok('f2: all 6 skills mastered without the design task is not done', a.state === 'in-progress' && a.mastered === 6 && a.of === 6, a);
    T.ok('f2: all 6 skills mastered and the design task done is done', z.state === 'done' && z.mastered === 6, z); }
  T.ok('units: f3 owns its 6 frozen ids on its page, with its design task as the gate', J.UNITS.f3.skills.join() === 'f3.add,f3.rel,f3.dot,f3.mat,f3.eig,f3.derive' && J.UNITS.f3.deep.length === 0 && J.UNITS.f3.gate.join() === 'f3.design' && J.UNITS.f3.page === 'modules/00-foundations/units/f3.html');
  { const rec = { unit: 'f3', stage: 2, streak: 3, mastered: true, box: 1, due: NOW + F.DAY, right: 3, tries: 3 }, skills = Object.fromEntries(J.UNITS.f3.skills.map(id => [id, rec]));
    const at = done => mk(new Mem({ [K.skills]: JSON.stringify({ v: 1, skills, done }) })).unitStatus('f3'), a = at({}), z = at({ 'f3.design': true });
    T.ok('f3: all 6 skills mastered without the design task is not done', a.state === 'in-progress' && a.mastered === 6 && a.of === 6, a);
    T.ok('f3: all 6 skills mastered and the design task done is done', z.state === 'done' && z.mastered === 6, z); }
  T.ok('units: t3 owns its 6 frozen ids on its page, its exam skill as deep, its design task as the gate', J.UNITS.t3.skills.join() === 't3.mass,t3.state,t3.rho,t3.gamma,t3.meancp,t3.derive' && J.UNITS.t3.deep.join() === 't3.exam' && J.UNITS.t3.gate.join() === 't3.design' && J.UNITS.t3.page === 'modules/02-thermofluids/units/t3.html');
  { const rec = { unit: 't3', stage: 2, streak: 3, mastered: true, box: 1, due: NOW + F.DAY, right: 3, tries: 3 }, skills = Object.fromEntries(J.UNITS.t3.skills.map(id => [id, rec]));
    const at = done => mk(new Mem({ [K.skills]: JSON.stringify({ v: 1, skills, done }) })).unitStatus('t3'), a = at({}), z = at({ 't3.design': true });
    T.ok('t3: all 6 skills mastered without the design task is not done', a.state === 'in-progress' && a.mastered === 6 && a.of === 6, a);
    T.ok('t3: all 6 skills mastered and the design task done is done', z.state === 'done' && z.mastered === 6, z); }
  for (const [u, sk, n] of [['c1', 'c1.ram', 5], ['t1', 't1.sfee', 5], ['c2', 'c2.eff', 5], ['t2', 't2.heat', 6], ['m2', 'm2.react', 6], ['m3', 'm3.count', 6], ['c3', 'c3.overall', 5], ['c4', 'c4.trip', 5], ['f2', 'f2.slope', 6], ['f3', 'f3.mat', 6], ['t3', 't3.rho', 6]]) {
    const s = new Mem({ [K.skills]: JSON.stringify({ v: 1, skills: { [sk]: { unit: u, stage: 2, streak: 3, mastered: true, box: 1, due: NOW - 1, right: 3, tries: 3 } }, done: {} }) }), c = mk(s), st = c.unitStatus(u);
    T.ok(u + ': a mastered, due ' + sk + ' counts toward ' + u + ' (in progress, 1 of ' + n + ' mastered, 1 due)', st.state === 'in-progress' && st.mastered === 1 && st.of === n && st.due === 1, st);
    T.ok(u + ': ' + sk + ' is in the review queue under ' + u, c.reviewQueue().total === 1 && c.reviewQueue().units[0].unit === u);
  }

  /* fixture: empty store */
  { const s = seeded('empty'), c = mk(s), m = c.migrate();
    T.ok('empty: nothing to migrate, nothing written', m.status === 'empty' && s.getItem(K.skills) === null && s.getItem(K.migrated) === null);
    T.ok('empty: m1 not started, nothing due, nothing mastered', c.unitStatus('m1').state === 'not-started' && c.reviewQueue().total === 0 && c.reviewQueue().anyMastered === false);
    T.ok('empty: an unknown unit has no status', c.unitStatus('zz') === null); }

  /* the prototype learner: migrated once, with unit ids */
  { const s = seeded('prototype'), c = mk(s), oldText = s.getItem(K.practice), m = c.migrate(), n = newStore(s);
    T.ok('prototype: migrated, 5 skills and 2 done flags taken', m.status === 'migrated' && m.taken === 7, m);
    T.ok('prototype: each record carries its unit id', n.skills['m1.euler'].unit === 'm1' && n.skills['f1.tip'].unit === 'f1');
    T.ok('prototype: the records are kept as they were', n.skills['m1.tri'].due === NOW + 3 * F.DAY && n.skills['m1.derive'].stage === 1 && n.done['m1.watch'] === true);
    T.ok('prototype: the old key is kept, unchanged', s.getItem(K.practice) === oldText);
    T.ok('prototype: the marker holds the old text\'s fingerprint', JSON.parse(s.getItem(K.migrated)).sig === J.fingerprint(oldText));
    const again = c.migrate();
    T.ok('prototype: a second run changes nothing (idempotent)', again.status === 'already' && JSON.stringify(newStore(s)) === JSON.stringify(n));
    const st = c.unitStatus('m1');
    T.ok('unitStatus m1: in progress, 2 of 6 mastered, 1 due', st.state === 'in-progress' && st.mastered === 2 && st.of === 6 && st.due === 1, st);
    T.ok('unitStatus m1: next review is m1.tri\'s date', st.nextDue === NOW + 3 * F.DAY);
    T.ok('unitStatus m1: the unit title and its concept name', st.title === 'One equation runs every fan' && st.concept === J.concept('m1').name);
    { const f1 = c.unitStatus('f1'); T.ok('old skills: f1.tip is due in the store and never counted (f1: 1 due, f1.spin)', n.skills['f1.tip'].mastered && n.skills['f1.tip'].due <= NOW && f1.due === 1 && f1.state === 'in-progress', f1);
      const only = new Mem({ [K.skills]: JSON.stringify({ v: 1, skills: { 'f1.tip': n.skills['f1.tip'], 'f1.rel': Object.assign({}, n.skills['f1.tip'], { due: NOW + F.DAY }) }, done: {} }) }), q0 = mk(only).reviewQueue(), s0 = mk(only).unitStatus('f1');
      T.ok('old skills: with nothing else mastered there is no review, now or later', q0.total === 0 && q0.anyMastered === false && s0.due === 0 && s0.nextDue === null, { q0, s0 });
      T.ok('old skills: the four of f1, and no other', ['f1.tip', 'f1.rel', 'f1.units', 'f1.rpm'].every(J.isOld) && ids.filter(J.isOld).length === 4 && !J.isOld('zz.q')); }
    const q = c.reviewQueue();
    T.ok('review queue: 2 to review, m1 then f1 (course order)', q.total === 2 && q.units.map(x => x.unit).join() === 'f1,m1', q);
    T.ok('review queue: a clock 4 days on adds m1.tri', mk(s, { now: () => NOW + 4 * F.DAY }).reviewQueue().total === 3);
    /* the prototype player writes the old key again (a Practise answer): the next read takes it */
    const p = JSON.parse(s.getItem(K.practice));
    Object.assign(p.skills['m1.euler'], { box: 1, due: NOW + 3 * F.DAY, tries: 6, right: 6 });
    s.setItem(K.practice, JSON.stringify(p));
    T.ok('a later answer in the old key is taken on the next read: 1 to review', c.reviewQueue().total === 1 && newStore(s).skills['m1.euler'].tries === 6);
    const p2 = JSON.parse(s.getItem(K.practice));
    p2.skills['m1.derive'].stage = 2;   /* a change with no new answer (same tries), written after the migration */
    s.setItem(K.practice, JSON.stringify(p2));
    c.migrate();
    T.ok('after a migration, a later old record wins a tie', newStore(s).skills['m1.derive'].stage === 2);
    T.ok('…and the marker moved to the new text', JSON.parse(s.getItem(K.migrated)).sig === J.fingerprint(s.getItem(K.practice))); }

  /* fixture: already migrated */
  { const s = seeded('migrated'), before = JSON.stringify(s.m), c = mk(s);
    T.ok('already migrated: nothing happens, storage untouched', c.migrate().status === 'already' && JSON.stringify(s.m) === before);
    T.ok('already migrated: same counts as the prototype', c.reviewQueue().total === 2 && c.unitStatus('m1').state === 'in-progress'); }

  /* fixture: corrupt */
  { logs.length = 0; const s = seeded('corrupt'), raw = s.getItem(K.practice), c = mk(s), m = c.migrate();
    T.ok('corrupt: skipped, the old key kept as it is, no marker', m.status === 'corrupt' && s.getItem(K.practice) === raw && s.getItem(K.migrated) === null && s.getItem(K.skills) === null);
    c.migrate(); c.reviewQueue();
    T.ok('corrupt: one coded console line, however often it is read', logs.length === 1 && /^\[JetCourse\] COURSE_PRACTICE_CORRUPT: /.test(logs[0]), logs);
    T.ok('corrupt: the hub still counts (0, nothing mastered)', c.reviewQueue().total === 0 && c.unitStatus('m1').state === 'not-started'); }
  { logs.length = 0; const s = seeded('corruptRecord'), c = mk(s), m = c.migrate(), n = newStore(s);
    T.ok('corrupt record: the good ones migrate, the bad one is skipped and named', m.status === 'migrated' && !n.skills['m1.pr'] && n.skills['m1.euler'] && m.kept.join() === 'm1.pr');
    T.ok('corrupt record: kept in the old key', JSON.parse(s.getItem(K.practice)).skills['m1.pr'].stage === 'two');
    T.ok('corrupt record: one coded line', logs.length === 1 && /COURSE_PRACTICE_CORRUPT/.test(logs[0])); }
  { const s = new Mem({ [K.practice]: JSON.stringify({ skills: [1, 2] }) }); T.ok('corrupt: skills not an object is refused', mk(s).migrate().status === 'corrupt'); }
  { const s = new Mem({ [K.practice]: '{"skills":{"__proto__":{"mastered":true}},"done":{"__proto__":true}}' }), c = mk(s);
    T.ok('corrupt: __proto__ is never taken', c.migrate().status === 'migrated' && Object.keys(newStore(s).skills).length === 0 && ({}).mastered === undefined); }

  /* fixture: both keys present */
  { const s = seeded('both'), c = mk(s), m = c.migrate(), n = newStore(s);
    T.ok('both keys: the record with more answers wins (new m1.euler kept)', m.status === 'migrated' && n.skills['m1.euler'].tries === 6 && n.skills['m1.euler'].due === NOW + 3 * F.DAY);
    T.ok('both keys: a skill only the old key has is taken (f1.tip)', n.skills['f1.tip'] && n.skills['f1.tip'].unit === 'f1');
    T.ok('both keys: 1 to review (f1.spin; f1.tip is old), m1.euler no longer due', c.reviewQueue().total === 1 && c.unitStatus('m1').due === 0);
    const t = JSON.parse(FX.both.storage[K.skills]); t.skills['m1.tri'].tries = 4;
    const s2 = new Mem({ [K.practice]: FX.both.storage[K.practice], [K.skills]: JSON.stringify(Object.assign(t, { skills: Object.assign(t.skills, { 'm1.tri': Object.assign(t.skills['m1.tri'], { box: 4 }) }) })) });
    mk(s2).migrate();
    T.ok('both keys: on a tie the new store\'s record stays', newStore(s2).skills['m1.tri'].box === 4); }

  /* fixture: an unknown skill id */
  { logs.length = 0; const s = seeded('unknown'), c = mk(s), m = c.migrate(), n = newStore(s);
    T.ok('unknown id: carried over with unit null', m.status === 'migrated' && n.skills['zz.ghost'] && n.skills['zz.ghost'].unit === null && m.unknown.join() === 'zz.ghost');
    T.ok('unknown id: never counted to review', c.reviewQueue().total === 2);
    T.ok('unknown id: one coded line', logs.length === 1 && /^\[JetCourse\] COURSE_SKILL_UNKNOWN: /.test(logs[0]), logs); }

  /* fixture: storage off */
  { const c = mk(new Blocked());
    let threw = false, q;
    try { q = c.reviewQueue(); c.migrate(); c.unitStatus('m1'); } catch (e) { threw = true; }
    T.ok('storage off: nothing throws, nothing due', !threw && q.total === 0);
    T.ok('storage off: store.ok is false (the hub shows the notice)', c.store.ok === false);
    T.ok('storage off: skills.save keeps progress for the page', c.skills.save({ skills: { 'm1.euler': { stage: 2, streak: 3, mastered: true, box: 0, due: NOW - 1, tries: 1 } }, done: {} }) && c.reviewQueue().total === 1); }
  { /* a write that is not confirmed never writes the marker */
    class NoWrite extends Mem { setItem(k, v) { if (k !== K.skills) super.setItem(k, v); } }
    const s = new NoWrite(FX.prototype.storage), m = mk(s).migrate();
    T.ok('unconfirmed write: no marker, old key kept', m.status === 'unconfirmed' && s.getItem(K.migrated) === null && s.getItem(K.practice) === FX.prototype.storage[K.practice]); }

  /* the player's side: skills.load / skills.save */
  { const s = seeded('prototype'), c = mk(s), st = c.skills.load();
    T.ok('skills.load: practice.js\'s shape, migrated first', st.skills['m1.euler'].mastered === true && st.done['m1.watch'] === true && st.skills['m1.euler'].unit === 'm1');
    st.skills['m1.dh'] = { stage: 0, streak: 0, mastered: false, box: -1, due: 0, right: 0, tries: 1 };
    T.ok('skills.save: writes the new store with unit ids', c.skills.save(st) && newStore(s).skills['m1.dh'].unit === 'm1');
    T.ok('skills.save: a damaged record is not saved over a good one', c.skills.save(Object.assign({}, st, { skills: Object.assign({}, st.skills, { 'm1.tri': { due: 'x' } }) })) && newStore(s).skills['m1.tri'].due === NOW + 3 * F.DAY); }

  /* corrupt data in the new store is kept, never deleted by a write (review of PR #55) */
  { logs.length = 0;
    const bad = { stage: 'two', due: null };
    const cur = { v: 1, skills: { 'm1.pr': bad, 'm1.tri': { stage: 2, streak: 3, mastered: true, box: 4, due: NOW + 9 * F.DAY, right: 9, tries: 9 } }, done: {} };
    const s = new Mem({ [K.practice]: FX.prototype.storage[K.practice], [K.skills]: JSON.stringify(cur) }), c = mk(s), m = c.migrate();
    T.ok('corrupt record in jet-course-skills: a migration keeps it as it was', m.status === 'migrated' && JSON.stringify(newStore(s).skills['m1.pr']) === JSON.stringify(bad), newStore(s).skills['m1.pr']);
    const st = c.skills.load();
    T.ok('corrupt record in jet-course-skills: skills.load leaves it out', !st.skills['m1.pr'] && st.skills['m1.euler']);
    st.skills['m1.dh'] = { stage: 0, streak: 0, mastered: false, box: -1, due: 0, right: 0, tries: 1 };
    c.skills.save(st);
    T.ok('corrupt record in jet-course-skills: skills.save keeps it as it was', JSON.stringify(newStore(s).skills['m1.pr']) === JSON.stringify(bad) && newStore(s).skills['m1.dh']);
    T.ok('corrupt record in jet-course-skills: one coded line', logs.filter(l => /COURSE_PRACTICE_CORRUPT/.test(l)).length === 1, logs); }
  { logs.length = 0; const raw = '{"v":1,"skills":{"m1.euler":{"stage":2,'; const s = new Mem({ [K.skills]: raw }), c = mk(s);
    T.ok('corrupt jet-course-skills: a save first moves the text to the quarantine key', c.skills.save({ skills: { 'm1.dh': { stage: 0, tries: 1 } }, done: {} }) && JSON.parse(s.getItem(K.quarantine) || '{"items":[]}').items.some(x => x.key === K.skills && x.text === raw) && newStore(s).skills['m1.dh']);
    T.ok('corrupt jet-course-skills: the quarantine is logged with its own code', logs.some(l => /^\[JetCourse\] COURSE_SKILLS_QUARANTINED: /.test(l)), logs);
    c.skills.save({ skills: {}, done: {} });
    T.ok('corrupt jet-course-skills: the quarantine is not overwritten by later saves', JSON.parse(s.getItem(K.quarantine) || '{"items":[]}').items.filter(x => x.text === raw).length === 1); }

  /* fixture: corrupt record in the new store (review of PR #55, item 2: the reviewer's repro) */
  { logs.length = 0; const s = seeded('corruptNew'), raw = JSON.parse(FX.corruptNew.storage[K.skills]).skills['m1.euler'], c = mk(s), m = c.migrate(), n = newStore(s);
    const qi = JSON.parse(s.getItem(K.quarantine) || '{"items":[]}').items;
    T.ok('corrupt record in the new store: the old key\'s good m1.euler is taken, and the damaged record goes to the quarantine as it was (never lost)', m.status === 'migrated' && n.skills['m1.euler'].tries === 5 && qi.some(x => x.key === K.skills + '#m1.euler' && x.text === JSON.stringify(raw)), [n.skills['m1.euler'], qi]);
    T.ok('corrupt record in the new store: COURSE_PRACTICE_CORRUPT is logged', logs.some(l => /^\[JetCourse\] COURSE_PRACTICE_CORRUPT: .*jet-course-skills/.test(l)), logs);
    T.ok('corrupt record in the new store: the good record next to it stays', n.skills['m1.tri'] && n.skills['m1.tri'].tries === 4); }

  /* item 5a: the only mastered skill faded: "All caught up", not nothing */
  { const c = mk(seeded('faded')), q = c.reviewQueue();
    T.ok('faded: a skill once mastered still counts as reviewed before (anyMastered), 0 due', q.anyMastered === true && q.total === 0, q); }

  /* item 5b: one failed write (quota) does not hide what reads still show */
  { class Quota extends Mem { setItem(k, v) { if (this.full) { const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; } super.setItem(k, v); } }
    const s = new Quota(FX.migrated.storage), c = mk(s);
    s.full = true; const saved = c.skills.save(c.skills.load());
    T.ok('quota: after a failed write, store.ok is false but store.readable is true', c.store.ok === false && c.store.readable === true);
    T.ok('quota: skills.save says the write failed (false)', saved === false);
    s.full = false; c.skills.save(c.skills.load());
    T.ok('quota: a later write that works makes store.ok true again', c.store.ok === true); }

  /* item 5c: Safari private mode (reads work, every write throws): store.ok is false before any write */
  { class NoWrites extends Mem { setItem() { const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; } }
    T.ok('private mode: store.ok is false with no write made yet (a probe write)', mk(new NoWrites()).store.ok === false);
    const s = new Mem(), c = mk(s);
    T.ok('private mode: on working storage the probe leaves nothing behind', c.store.ok === true && Object.keys(s.m).length === 0, Object.keys(s.m)); }

  /* every frozen skill id, whatever its letters (t1.dT has a capital), survives migrate, load and save and reaches the queue */
  { const all = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/lessons/skill-ids.json'), 'utf8')).ids;
    const rec = { stage: 2, streak: 3, mastered: true, box: 0, due: NOW - 1, right: 3, tries: 3 };
    const lost = f => all.filter(id => !f(id));
    const migrated = id => { const s = new Mem({ [K.practice]: JSON.stringify({ skills: { [id]: rec }, done: {} }) }), c = mk(s); c.migrate(); return !!newStore(s).skills[id] && c.reviewQueue().total === (J.isOld(id) ? 0 : 1); };
    const saved = id => { const s = new Mem(), c = mk(s); c.skills.save({ skills: { [id]: rec }, done: {} }); return !!newStore(s).skills[id] && !!c.skills.load().skills[id]; };
    logs.length = 0;
    T.ok('every frozen skill id migrates and reaches the review queue, the old ones all but the queue', all.length > 0 && lost(migrated).length === 0, lost(migrated));
    T.ok('every frozen skill id survives save and load', lost(saved).length === 0, lost(saved));
    T.ok('no frozen skill id is logged as corrupt', logs.length === 0, logs.slice()); }

  /* a save never overwrites newer progress written since its load (another tab) (review of PR #55) */
  { const s = seeded('prototype'), a = mk(s), b = mk(s);
    const stA = a.skills.load(), stB = b.skills.load();
    Object.assign(stB.skills['m1.euler'], { tries: 9, right: 9, box: 2, due: NOW + 10 * F.DAY });
    stB.skills['m1.dh'] = { stage: 1, streak: 0, mastered: false, box: -1, due: 0, right: 1, tries: 1 };
    stB.done['m1.design'] = true;
    b.skills.save(stB);                                     // tab B answers first
    stA.skills['m1.tri'] = Object.assign({}, stA.skills['m1.tri'], { tries: 5, right: 5 });
    a.skills.save(stA);                                     // tab A saves the state it loaded earlier
    const n = newStore(s);
    T.ok('save merge: the other tab\'s newer record stays (more answers wins)', n.skills['m1.euler'].tries === 9 && n.skills['m1.euler'].box === 2, n.skills['m1.euler']);
    T.ok('save merge: a skill only the other tab has stays', !!n.skills['m1.dh']);
    T.ok('save merge: done flags are a union', n.done['m1.design'] === true && n.done['m1.watch'] === true);
    T.ok('save merge: this tab\'s own new answer is saved', n.skills['m1.tri'].tries === 5);
    T.ok('save merge: on a tie, the saved record wins (an edit with no new answer)', (() => { const st = a.skills.load(); st.skills['m1.derive'].stage = 2; a.skills.save(st); return newStore(s).skills['m1.derive'].stage === 2; })());
    a.skills.save({ skills: {}, done: {} }, { replace: true });
    T.ok('save { replace: true }: the player\'s reset empties the store', Object.keys(newStore(s).skills).length === 0 && Object.keys(newStore(s).done).length === 0); }

  /* done: every skill mastered and the gate passed */
  { const sk = {}; J.UNITS.m1.skills.forEach(id => { sk[id] = { stage: 2, streak: 3, mastered: true, box: 0, due: NOW + F.DAY, tries: 3 }; });
    const s = new Mem({ [K.skills]: JSON.stringify({ v: 1, skills: sk, done: {} }) }), c = mk(s);
    T.ok('unitStatus: all skills mastered without the design task is in progress', c.unitStatus('m1').state === 'in-progress');
    s.setItem(K.skills, JSON.stringify({ v: 1, skills: sk, done: { 'm1.design': true } }));
    T.ok('unitStatus: all skills mastered and the design task passed is done', c.unitStatus('m1').state === 'done' && c.unitStatus('m1').due === 0);
    T.ok('review queue: mastered but nothing due is "all caught up" (0, anyMastered)', c.reviewQueue().total === 0 && c.reviewQueue().anyMastered === true); }

  /* links to a unit carry progress and the route first */
  { const c = mk(new Mem({ 'jet-tree-learned': '["m1"]' }));
    T.ok('unitHref: from the hub, a route first, then the progress code', c.unitHref('m1', 'hub', '#practise') === J.UNITS.m1.page + '#practise&jp=' + c.code());
    T.ok('unitHref: from a module page, up two folders', c.unitHref('m1', 'M') === '../../' + J.UNITS.m1.page + '#jp=' + c.code());
    T.ok('reviewHref: the spaced-review page (not a unit\'s #review, DESIGN.md §13)', c.reviewHref('hub') === 'docs/lessons/review/index.html#jp=' + c.code() && fs.existsSync(path.join(ROOT, J.REVIEW_PAGE)));
    T.ok('reviewHref: hosted is absolute', mk(new Mem(), { mode: 'hosted' }).reviewHref('hub') === J.BASE + J.REVIEW_PAGE);
    T.ok('unitHref: hosted is absolute', mk(new Mem(), { mode: 'hosted' }).unitHref('m1', 'hub', '#review') === J.BASE + J.UNITS.m1.page + '#review');
    T.ok('unitHref: unknown unit is null', c.unitHref('zz', 'hub') === null); }
}

/* ---------------------------------------------------------------- the full progress code (v2): concepts and lesson practice */
{
  const NOW = Date.UTC(2026, 11, 22), DAY = 864e5, K = J.KEYS;
  const mk = (s, o) => J.create(Object.assign({ storage: s, location: { hash: '', protocol: 'https:', hostname: 'moiz-lakkadkutta.github.io' }, now: () => NOW, console: { warn() {} } }, o || {}));
  const skillsIn = s => JSON.parse(s.getItem(K.skills) || '{"skills":{},"done":{}}');
  const rec = o => Object.assign({ stage: 1, streak: 0, mastered: false, box: -1, due: 0, right: 1, tries: 2 }, o);
  const full = { stage: 2, streak: 3, mastered: true, box: 1, due: NOW + 3 * DAY + 123, right: 7, tries: 9, counted: 8, clean: 6, guided: 1, last: 'held', recheck: null, seen: ['β₂', 'work'], owed: [], cleanK: ['β₂', 'work'], missV: ['a|1'], recent: ['b"2'], w0: 'x', unit: 'm1' };
  const UNIT = 'modules/05-turbomachinery/units/m1.html';
  const from = (skills, done, more) => new Mem(Object.assign({ [K.skills]: JSON.stringify({ v: 1, skills, done: done || {} }) }, more || {}));
  const codeOf = (skills, done, more) => mk(from(skills, done, more)).fullCode();
  /* a well-formed v2 code around any payload: what a crafted code could carry */
  const craft = (payload, head) => { const h = (head || 'v2') + '.', b = Buffer.from(typeof payload === 'string' ? payload : JSON.stringify(payload)).toString('base64url'); return h + 'p' + J.fingerprint(h + b).slice(0, 8) + b; };

  T.ok('full code: no practice stays a v1 code', mk(new Mem({ 'jet-tree-learned': '["f1"]' })).fullCode() === 'v1.F1');
  T.ok('full code: nothing at all is the empty string', mk(new Mem()).fullCode() === '');
  const src = from({ 'm1.euler': full }, { 'm1.watch': true }, { 'jet-tree-learned': '["t1","t3"]', 'jet-story-own-engine': '1', [K.done]: JSON.stringify({ [UNIT]: { at: '2026-12-20', from: 'lab' } }) });
  const code = mk(src).fullCode();
  T.ok('full code: v2, the concepts readable, one line of link-safe characters', /^v2\.T5\.E1\.p[0-9a-f]{8}[A-Za-z0-9_-]+$/.test(code), code);
  T.ok('links keep the short v1 code', mk(src).code() === 'v1.T5.E1' && mk(src).fragment() === '#jp=v1.T5.E1');
  { const s = new Mem(), c = mk(s), r = c.applyCode(code);
    T.ok('v2 on a new browser: concepts, finale and practice are added', r.ok && r.added === 2 && r.ownEngine === true && r.practice === 1 && r.steps === 2, r);
    T.ok('v2 round trip: every field of a skill record arrives unchanged', JSON.stringify(Object.entries(skillsIn(s).skills['m1.euler'] || {}).sort()) === JSON.stringify(Object.entries(full).sort()), skillsIn(s));
    T.ok('v2 round trip: a practice done flag', skillsIn(s).done['m1.watch'] === true);
    T.ok('v2 round trip: a simulator task keeps its date and simulator', JSON.stringify(c.completed(UNIT)) === '{"at":"2026-12-20","from":"lab"}');
    const again = c.applyCode(code);
    T.ok('v2 twice: nothing new the second time', again.ok && again.added === 0 && again.practice === 0 && again.steps === 0 && again.ownEngine === false, again);
    T.ok('the new browser gives the same code back', c.fullCode() === code); }
  T.ok('v2: spaces and line breaks a mail app put in are ignored', mk(new Mem()).applyCode('  ' + code.replace(/(.{40})/g, '$1\r\n ')).practice === 1);
  { const old = new Mem({ [K.practice]: JSON.stringify({ skills: { 'm1.tri': rec({}) }, done: {} }) });
    T.ok('full code: practice still in the prototype store is included', mk(new Mem()).applyCode(mk(old).fullCode()).practice === 1); }

  /* merge: pasting never loses progress */
  const mergeOf = (here, there) => { const s = from({ 'm1.euler': rec(here) }), r = mk(s).applyCode(codeOf({ 'm1.euler': rec(there) })); return { r, k: skillsIn(s).skills['m1.euler'] }; };
  { const m = mergeOf({ tries: 5 }, { tries: 9 }); T.ok('v2 merge: the record with more answers wins', m.k.tries === 9 && m.r.practice === 1); }
  { const m = mergeOf({ tries: 9 }, { tries: 5 }); T.ok('v2 merge: a record with fewer answers changes nothing', m.k.tries === 9 && m.r.practice === 0); }
  { const m = mergeOf({ tries: 5, stage: 2 }, { tries: 5, stage: 1 }); T.ok('v2 merge: on a tie this browser\'s record stays', m.k.stage === 2 && m.r.practice === 0); }
  const won = { stage: 2, streak: 3, mastered: true, box: 0, due: NOW + DAY };
  { const m = mergeOf(Object.assign({ tries: 4 }, won), { tries: 12 }); T.ok('v2 merge: a mastered skill is not undone by a longer unmastered one', m.k.mastered === true && m.k.tries === 4); }
  { const m = mergeOf({ tries: 12 }, Object.assign({ tries: 4 }, won)); T.ok('v2 merge: mastery arrives even with fewer answers', m.k.mastered === true && m.r.practice === 1); }
  { const m = mergeOf(Object.assign({ tries: 4 }, won), { tries: 6, box: 0 }); T.ok('v2 merge: a skill that faded in a later review arrives as faded', m.k.mastered === false && m.k.box === 0 && m.k.tries === 6); }
  { const s = from({ 'm1.tri': rec({}) }, { 'm1.check': true }); mk(s).applyCode(code); const n = skillsIn(s);
    T.ok('v2 merge: skills and flags only this browser has stay', !!n.skills['m1.tri'] && !!n.skills['m1.euler'] && n.done['m1.check'] && n.done['m1.watch']); }
  { const s = new Mem({ [K.done]: JSON.stringify({ [UNIT]: { at: '2026-12-01', from: 'lab' } }) }), c = mk(s); c.applyCode(code);
    T.ok('v2 merge: the first completion date of a simulator task stays', c.completed(UNIT).at === '2026-12-01'); }
  { const s = new Mem({ [K.skills]: '{broken' }); mk(s).applyCode(code);
    T.ok('v2 onto a corrupt store: its text is kept in quarantine and the practice arrives', !!skillsIn(s).skills['m1.euler'] && (s.getItem(K.quarantine) || '').includes('{broken')); }
  { const s = from({ 'zz.new': rec({}) }), t = new Mem(); mk(t).applyCode(mk(s).fullCode());
    T.ok('v2: a skill of a unit this page does not know yet is kept', skillsIn(t).skills['zz.new'] && skillsIn(t).skills['zz.new'].unit === null); }
  { const s = new Mem(), c = mk(s); s.setItem = () => { throw new Error('QuotaExceededError'); };
    T.ok('v2: a browser that cannot save says so', c.applyCode(code).saved === false && mk(new Mem()).applyCode(code).saved === true); }

  /* damage and crafted codes: one named error, and nothing changes */
  const no = (label, text, re) => { const s = new Mem(), r = mk(s).applyCode(text); T.ok('v2 rejects ' + label, r.ok === false && re.test(r.error) && Object.keys(s.m).filter(k => k !== 'jet-course-probe').length === 0, r); };
  no('a code cut short', code.slice(0, -9), /incomplete or changed/);
  no('one changed character', code.slice(0, -5) + (code.slice(-5, -4) === 'A' ? 'B' : 'A') + code.slice(-4), /incomplete or changed/);
  no('a changed concept part', code.replace('T5', 'T7'), /incomplete or changed/);
  no('a code cut before its practice part', 'v2.T5', /incomplete or changed/);
  no('a code over 64 KB', 'v2.p' + 'a'.repeat(70000), /64 KB/);
  no('a payload that is not JSON', craft('{nope'), /cannot read/);
  no('a payload that is a list', craft([]), /cannot read/);
  no('an unknown chapter', craft({ s: {} }, 'v2.Z1'), /does not have \(Z\)/);
  no('a streak the page cannot draw', craft({ s: { 'm1.euler': rec({ streak: 1e9 }) } }), /cannot read/);
  no('a negative count', craft({ s: { 'm1.euler': rec({ tries: -1 }) } }), /cannot read/);
  no('text where a number belongs', craft({ s: { 'm1.euler': rec({ clean: '<img src=x>' }) } }), /cannot read/);
  no('text where a list belongs', craft({ s: { 'm1.euler': rec({ seen: 'x' }) } }), /cannot read/);
  no('an object inside a record', craft({ s: { 'm1.euler': rec({ w0: { a: 1 } }) } }), /cannot read/);
  no('a bad skill id', craft({ s: { '<b>': rec({}) } }), /cannot read/);
  no('__proto__ as a skill', craft('{"s":{"__proto__":{"tries":1}}}'), /cannot read/);
  no('__proto__ in a record', craft('{"s":{"m1.euler":{"tries":1,"__proto__":{"x":1}}}}'), /cannot read/);
  no('a bad done key', craft({ s: {}, d: ['<b>'] }), /cannot read/);
  no('a bad simulator task', craft({ s: {}, u: { '../x': ['2026-12-20', 'lab'] } }), /cannot read/);
  { const s = new Mem(), r = mk(s).arrive('#jp=' + code);
    T.ok('a link cannot carry practice: #jp= takes v1 only', /newer version/.test(r.error) && s.getItem(K.skills) === null); }

  /* size: every skill of today, with long records, stays easy to paste */
  { const sk = {}; J.units().forEach(u => J.UNITS[u].skills.concat(J.UNITS[u].deep).forEach(id => { sk[id] = full; }));
    const n = codeOf(sk).length; T.ok('full code: every skill of the course under half the limit', n < 32768, n); }
}

/* ---------------------------------------------------------------- the dialog copies and pastes the full code */
{
  const { mountBar, memStorage } = require('../sim/test/coursebar-dom.js');
  const URL0 = 'https://moiz-lakkadkutta.github.io/jet-engine-academy/index.html';
  const open = st => { const m = mountBar({ href: URL0, page: 'hub', storage: st }); m.win.JetCourseBar.openProgressCode(); const d = m.doc.querySelector('.jcb-dialog'); return { m, d, field: n => d.querySelectorAll('input')[n], button: t => d.querySelectorAll('button').find(b => b.textContent === t), says: () => d.querySelectorAll('.jcb-msg').slice(-1)[0].textContent }; };
  const paste = (o, text) => { o.d.querySelector('[aria-label="Paste a progress code"]').value = text; o.button('Add progress').listeners.click[0](); return o.says(); };
  const one = { stage: 1, streak: 0, mastered: false, box: -1, due: 0, right: 1, tries: 2 };
  const src = memStorage({ [J.KEYS.skills]: JSON.stringify({ v: 1, skills: { 'm1.euler': one, 'm1.tri': one }, done: { 'm1.watch': true } }) });
  const a = open(src), code = a.d.querySelector('[aria-label="Your progress code"]').getAttribute('value');
  T.ok('dialog: practice alone gives a code to copy', /^v2\.p/.test(code), code);
  const st = memStorage(), b = open(st);
  const msg = paste(b, code);
  T.ok('dialog: says what practice was added', msg === 'Added practice for 2 skills and 1 completed step.', msg);
  T.ok('dialog: the page is told, so the hub draws the new progress', b.m.win.events.some(e => e.type === 'jet:progress'));
  T.ok('dialog: the same code again is nothing new', paste(b, code) === 'Nothing new: this browser already has all of it.', b.says());
  T.ok('dialog: a v1 code still reads as before', paste(b, 'v1.F3') === 'Added 2 concepts.', b.says());
  const mixed = memStorage({ [J.KEYS.learned]: '["f1"]', [J.KEYS.skills]: JSON.stringify({ v: 1, skills: { 'm1.euler': one }, done: {} }) });
  const both = paste(open(memStorage()), open(mixed).d.querySelector('[aria-label="Your progress code"]').getAttribute('value'));
  T.ok('dialog: concepts and practice in one line', both === 'Added 1 concept and practice for 1 skill.', both);
  const full = memStorage(); full.setItem = () => { throw new Error('QuotaExceededError'); };
  const lost = paste(open(full), code);
  T.ok('dialog: a browser that cannot save says so', /cannot save/.test(lost), lost);
}

const r = T.done(false);
r.fail.forEach(x => console.log('FAIL  ' + x));
console.log(`JetCourse: ${r.passed} passed, ${r.failed} failed`);
process.exitCode = r.failed ? 1 : 0;
