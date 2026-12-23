#!/usr/bin/env node
/* Jet Engine Academy · hub/test/hub.test.js
   The hub's ways into the course, read from the page it draws: the main button for each kind of visitor, and a link to
   every live lesson unit (JetCourse.UNITS) under its own chapter. Runs hub/src/hub.js with the kit's course scripts on a
   small stand-in for the page (only what hub.js uses), so it needs no browser.
   Usage: node hub/test/hub.test.js   (prints "N passed, M failed"; exits non-zero on failure) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const J = require('../../kit/course/course.js'), T = require('../../kit/test/harness.js').suite('Course hub');

class El {
  constructor(tag) { this.tag = tag; this.kids = []; this.attrs = {}; this.style = {}; this.className = ''; this.parentElement = null; this.hidden = false;
    this.classList = { toggle: (c, on) => { this.className = this.className.split(' ').filter(x => x && x !== c).concat(on ? c : []).join(' '); } }; }
  get id() { return this.attrs.id || ''; }
  get href() { return this.attrs.href; } set href(v) { this.attrs.href = v; }
  get firstChild() { return this.kids[0] || null; }
  get textContent() { return this.kids.map(k => typeof k === 'string' ? k : k.textContent).join(''); } set textContent(v) { this.kids = v === '' ? [] : [String(v)]; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  appendChild(k) { this.kids.push(k); if (k instanceof El) k.parentElement = this; return k; }
  insertBefore(k, ref) { const i = this.kids.indexOf(ref); this.kids.splice(i < 0 ? this.kids.length : i, 0, k); k.parentElement = this; return k; }
  remove() { const p = this.parentElement; if (p) p.kids = p.kids.filter(k => k !== this); }
  addEventListener() {}
  all(f, out = []) { for (const k of this.kids) if (k instanceof El) { if (f(k)) out.push(k); k.all(f, out); } return out; }
  has(c) { return this.className.split(' ').includes(c); }
  querySelector(s) { return this.all(k => k.has(s.slice(1)))[0] || null; }   // hub.js asks a drawn box for a class only
}
/* the hub as a visitor with this storage sees it */
function hub(storage, src = read('hub/src/hub.js')) {
  const mem = new Map(Object.entries(storage || {})), body = new El('body'), root = new El('html');
  for (const m of read('hub/src/index.html').matchAll(/ id="([^"]+)"/g)) { const e = new El('div'); e.setAttribute('id', m[1]); body.appendChild(e); }
  const document = { documentElement: root, body, activeElement: body, createElement: t => new El(t), createTextNode: t => t, contains: () => true, addEventListener() {},
    getElementById: id => (body.id === id ? body : body.all(e => e.id === id)[0] || null) };
  const w = { document, console, setTimeout, location: { hash: '', protocol: 'https:', hostname: 'moiz-lakkadkutta.github.io', pathname: '/jet-engine-academy/', search: '' }, history: { replaceState() {} }, addEventListener() {},
    localStorage: { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: k => { mem.delete(k); } } };
  w.window = w; vm.createContext(w);
  for (const f of ['kit/story/story.js', 'kit/course/concepts.js', 'kit/course/course.js']) vm.runInContext(read(f), w, { filename: f });
  vm.runInContext(src, w, { filename: 'hub/src/hub.js' });
  const get = document.getElementById, main = get('primary').all(e => e.has('btn-primary'));
  return { get, main, text: main.map(e => e.textContent).join(' | '), to: main.map(e => String(e.href)).join(' | '), first: root.className.includes('first-visit') };
}
const K = J.KEYS, goes = (h, page) => h.main.length === 1 && h.to.split('#')[0] === page;
const rec = (unit, mastered) => ({ unit, stage: 2, streak: mastered ? 3 : 1, mastered, box: mastered ? 1 : -1, due: mastered ? Date.now() + 864e5 : 0, right: 3, tries: 3 });
const skills = o => ({ [K.skills]: JSON.stringify({ v: 1, skills: Object.fromEntries(Object.entries(o).map(([s, m]) => [s, rec(s.split('.')[0], m)])), done: Object.fromEntries(J.units().flatMap(u => J.UNITS[u].gate).filter(g => J.UNITS[g.split('.')[0]].skills.every(s => o[s])).map(g => [g, true])) }) });
const mastered = us => skills(Object.fromEntries(us.flatMap(u => J.UNITS[u].skills).map(s => [s, true])));

/* 1. the main button */
const fresh = hub();
T.ok('new visitor: one main button, "Start Act I", and it opens unit f1', goes(fresh, J.UNITS.f1.page) && fresh.text === 'Start Act I' && fresh.first, [fresh.text, fresh.to]);
T.ok('new visitor: the line beside it names the unit and its minutes', fresh.get('primary').textContent.includes(`Unit f1 · ${J.UNITS.f1.title} · about ${J.UNITS.f1.minutes} min`), fresh.get('primary').textContent);
const concept = hub({ [K.learned]: JSON.stringify(['f1']) }), at = J.create({ storage: { getItem: k => (k === K.learned ? '["f1"]' : null), setItem() {}, removeItem() {} } }).continueAt();
T.ok('concepts learned: goes on with the next concept, as before', concept.text === 'Continue: ' + at.concept.name && concept.to.includes('c=' + at.concept.id) && !concept.first, [concept.text, concept.to]);
const part = hub(skills({ 'm1.euler': true, 'm1.tri': false }));
T.ok('only unit m1 started: goes on with m1', goes(part, J.UNITS.m1.page) && part.text === 'Continue: ' + J.UNITS.m1.title && !part.first, [part.text, part.to]);
const next = hub(mastered(['f1']));   // f2 follows f1 in Foundations (it is live since 23 Dec)
T.ok('only unit f1 mastered: the next live unit in course order', goes(next, J.UNITS.f2.page) && next.text === 'Start: ' + J.UNITS.f2.title, [next.text, next.to]);
const allDone = hub(mastered(J.units()));
T.ok('every live unit mastered: the knowledge tree', goes(allDone, J.page('tree').path), [allDone.text, allDone.to]);

/* 2. every live unit has a link from the hub, under its own chapter */
const missing = h => J.units().filter(u => {
  const row = h.get('acts').all(e => e.has('row')).find(r => r.all(e => e.has('row-title'))[0].textContent === J.page(J.concept(u).module).title);
  return !(row && row.all(e => e.tag === 'a').some(a => String(a.href).split('#')[0] === J.UNITS[u].page));
});
T.ok('there are live units to look for', J.units().length > 0, J.units());
for (const [who, h] of [['new visitor', fresh], ['concepts learned', concept], ['a unit started', part], ['all mastered', allDone]])
  T.ok(who + ': every live unit (JetCourse.UNITS) has a link under its chapter', missing(h).length === 0, missing(h));
/* the check must see a missing link: the hub without its unit rows, and the hub that leaves out one unit */
const src = read('hub/src/hub.js'), cut = (a, b) => (src.split(a).length === 2 ? hub({}, src.replace(a, b)) : null);   // null: the fault no longer fits hub.js, which fails the row
const seen = h => (h ? missing(h) : ['the planted fault no longer fits hub.js']);
T.ok('planted: without the unit rows every unit is reported', seen(cut('if (units.length) row.appendChild(unitRows(units));', '')).join() === J.units().join());
T.ok('planted: one unit left out is reported by name', seen(cut('.filter(c => c && c.module === k)', ".filter(c => c && c.module === k && c.id !== 'c2')")).join() === 'c2');
/* a chapter with a live unit never says that it is not there yet */
const rows = fresh.get('acts').all(e => e.has('row')), says = rows.filter(r => r.all(e => e.has('unit')).length && r.textContent.includes('Not yet'));
T.ok('no chapter with a live unit says "Not yet in the new course"', says.length === 0, says.map(r => r.textContent));

const r = T.done(false);
r.fail.forEach(x => console.log('FAIL  ' + x));
console.log(`Course hub: ${r.passed} passed, ${r.failed} failed`);
process.exitCode = r.failed ? 1 : 0;
