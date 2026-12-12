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

const r = T.done(false);
r.fail.forEach(x => console.log('FAIL  ' + x));
console.log(`JetCourse: ${r.passed} passed, ${r.failed} failed`);
process.exitCode = r.failed ? 1 : 0;
