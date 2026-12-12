#!/usr/bin/env node
/* Jet Engine Academy kit · story/test.js
   Checks that kit/story/story.js (JetStory) mirrors design/story.md word for word:
     §3  the order table (act, chapter, folder, hook, role, traveller line, proving ground)
     §5  every heading and every labelled line of copy, and the simulator banner table
     §6  the chapter key order and the storage keys
   and that the chapter keys and concepts agree with knowledge-tree/tree.json. Then exercises the logic
   (signing, links, rendering) against a minimal fake document.
   Usage: node kit/story/test.js   (prints "N passed, M failed"; exits non-zero on failure) */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const S = require('./story.js');
const md = fs.readFileSync(path.join(ROOT, 'design/story.md'), 'utf8');
const tree = JSON.parse(fs.readFileSync(path.join(ROOT, 'knowledge-tree/tree.json'), 'utf8'));

let pass = 0, fail = 0;
const t = (name, cond, why) => { if (cond) pass++; else { fail++; console.log('FAIL  ' + name + (why ? '\n      ' + why : '')); } };
const eq = (name, got, want) => t(name, got === want, `story.js: ${JSON.stringify(got)}\n      story.md: ${JSON.stringify(want)}`);

/* ---------------------------------------------------------------- sections */
const section = (title, nextTitle) => {
  const a = md.indexOf('\n## ' + title), b = nextTitle ? md.indexOf('\n## ' + nextTitle) : md.length;
  if (a < 0 || b < a) throw new Error('story.md: section not found: ' + title);
  return md.slice(a, b);
};
const s3 = section('3. The shape'), s5 = section('5. The copy', '6. How pages use it'), s6 = section('6. How pages use it');
const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());

/* ---------------------------------------------------------------- §3 order table */
const orderLines = s3.split('\n').filter(l => /^\| (\d+|★) \|/.test(l));
eq('§3: number of rows', orderLines.length, S.ORDER.length);
orderLines.forEach((l, i) => {
  const [n, act, chap, hook, role, line, proving] = cells(l), r = S.ORDER[i] || {};
  const m = /^(.*) \(`([^`]+)`\)$/.exec(chap) || [];
  eq(`§3 row ${n}: number`, r.n, n);
  eq(`§3 row ${n}: act`, r.act, act);
  eq(`§3 row ${n}: chapter`, r.chapter, m[1]);
  eq(`§3 row ${n}: folder`, r.folder, m[2]);
  eq(`§3 row ${n}: hook`, r.hook, hook);
  eq(`§3 row ${n}: role`, r.role, role);
  eq(`§3 row ${n}: traveller line`, r.line, line);
  const pm = /^\*\*(.+)\*\* \(`([^`]+)`\)$/.exec(proving) || [];
  const sim = r.proving ? S.SIMS.find(s => s.key === r.proving) : null;
  eq(`§3 row ${n}: proving ground`, sim ? sim.name + ' ' + sim.folder : '', proving ? pm[1] + ' ' + pm[2] : '');
});

/* ---------------------------------------------------------------- §5 copy */
const blocks = s5.split('\n### ').slice(1).map(b => {
  const lines = b.split('\n');
  return { heading: lines[0].trim(), body: lines.slice(1) };
});
const sims = blocks.find(b => b.heading === 'Simulators (banners)');
const chapters = blocks.filter(b => b !== sims);
const keysInOrder = Object.keys(S.COPY);
eq('§5: number of chapter headings', chapters.length, keysInOrder.length);
chapters.forEach((b, i) => {
  const key = keysInOrder[i], c = S.COPY[key] || { items: [] };
  eq(`§5 ${key}: heading`, c.heading, b.heading);
  const items = b.body.filter(l => /^- \*\*/.test(l)).map(l => {
    const m = /^- \*\*(.+?):\*\* "(.*)"\s*$/.exec(l);
    t(`§5 ${b.heading}: line parses`, !!m, l);
    return m ? [m[1], m[2]] : [l, ''];
  });
  eq(`§5 ${key}: number of lines`, c.items.length, items.length);
  items.forEach(([label, text], j) => {
    const it = c.items[j] || [];
    eq(`§5 ${key}: label ${j + 1}`, it[0], label);
    eq(`§5 ${key}: "${label}"`, it[1], text);
  });
});
/* §5 headings agree with §3 (chapter, hook, role) */
chapters.forEach((b, i) => {
  const key = keysInOrder[i], r = S.ORDER.find(o => o.key === key);
  if (key === 'tree') return eq('§5 prologue heading matches §3', b.heading, `Prologue · ${r.chapter} · ${r.hook}`);
  const [ch, title, hook, role] = b.heading.split(' · ');
  eq(`§5 ${key}: heading number`, ch, 'Ch ' + r.n);
  t(`§5 ${key}: heading title starts with the §3 chapter`, title.startsWith(r.chapter.split(',')[0].split(' &')[0]), title + ' / ' + r.chapter);
  eq(`§5 ${key}: heading hook`, hook, r.hook);
  eq(`§5 ${key}: heading role`, role, r.role);
});
/* simulator banners */
const simRows = sims.body.filter(l => /^\| [A-Z]/.test(l) && !/^\| Simulator/.test(l));
eq('§5 simulators: number of rows', simRows.length, S.SIMS.length);
simRows.forEach((l, i) => {
  const [name, arrive, back] = cells(l), s = S.SIMS[i] || {};
  eq(`§5 simulator ${name}: name`, s.name, name);
  eq(`§5 simulator ${name}: You arrive from`, s.arrive, arrive.replace(/^"|"$/g, ''));
  eq(`§5 simulator ${name}: Back on the path`, s.backText, back.replace(/^"|"$/g, ''));
});

/* ---------------------------------------------------------------- §6 and tree.json */
const keyLine = /chapter key from tree\.json: ([A-Z ]+),/.exec(s6);
eq('§6: chapter key order', S.CHAPTER_KEYS.join(' '), keyLine && keyLine[1].trim());
t('§6: learned key', s6.includes('`' + S.KEYS.learned + '`'));
t('§6: finale key', s6.includes('`' + S.KEYS.ownEngine + '`'));
eq('tree.json: same chapter keys', [...S.CHAPTER_KEYS].sort().join(''), tree.modules.map(m => m.key).sort().join(''));
tree.modules.forEach(m => eq(`tree.json ${m.key}: concepts`, JSON.stringify(S.CONCEPTS[m.key]), JSON.stringify(m.concepts.map(c => c.id))));
/* every folder exists and is a registered page */
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/pages.json'), 'utf8')).pages.map(p => p.page).filter(Boolean);
S.ORDER.concat(S.SIMS).forEach(r => t(`folder ${r.folder} is a registered page`, pages.includes(r.folder)));

/* ---------------------------------------------------------------- logic */
const all = new Set(Object.values(S.CONCEPTS).flat());
const partial = new Set(S.CONCEPTS.C.slice(0, -1));
t('signed: every concept learned', S.signed('C', new Set(S.CONCEPTS.C)));
t('signed: one concept missing', !S.signed('C', partial));
t('traveller: 14 lines, 13 signed with all concepts', (() => { const r = S.traveller(all); return r.length === 14 && r.filter(x => x.signed).length === 13; })());
t('simulators sign nothing', !S.signed('lab', all));
eq('href: module to module', S.href('B', 'I'), '../../modules/04-inlets-nozzles-acoustics/index.html');
eq('href: tree to Ch 1', S.href('tree', 'F'), '../modules/00-foundations/index.html');
eq('href: simulator to chapter', S.href('lab', 'M'), '../../modules/05-turbomachinery/index.html');
eq('href: N to finale', S.href('N', 'workshop'), '../../simulator/sandbox/index.html');
const d = S.chapter('C');
t('chapter(C): number 4 of 13, next M, proving Engine Lab', d.number === 4 && d.of === 13 && d.next === 'M' && d.provingSim.name === 'Engine Lab');
t('chapter(N): next is the finale', S.chapter('N').next === 'workshop' && S.chapter('N').copy.nextLabel === 'Next → Finale');
t('chapter(unknown) throws', (() => { try { S.chapter('Q'); return false; } catch (e) { return true; } })());

/* rendering against a minimal fake document */
function fakeDoc() {
  const mk = tag => ({ tag, className: '', attrs: {}, children: [], _t: '',
    set textContent(v) { this._t = String(v); }, get textContent() { return this._t + this.children.map(c => c.textContent).join(''); },
    setAttribute(k, v) { this.attrs[k] = String(v); }, appendChild(c) { this.children.push(c); return c; } });
  return { createElement: mk };
}
const walk = (n, f) => { f(n); n.children.forEach(c => walk(c, f)); };
globalThis.document = fakeDoc();
const store = { m: { 'jet-tree-learned': JSON.stringify([...S.CONCEPTS.B]) }, getItem(k) { return this.m[k] || null; } };
S.config({ storage: store });
const root = { children: [], appendChild(c) { this.children.push(c); return c; } };
const op = S.opener(root, 'B'), txt = op.textContent;
t('opener: kicker', txt.includes('Chapter 6 of 13 · Act III · Follow the breath'), txt);
t('opener: last time, asks, role', txt.includes(S.chapter('B').copy.last) && txt.includes(S.chapter('B').copy.asks) && txt.includes('Flame keeper'));
let segs = 0, signedSegs = 0; walk(op, n => { if (/jst-seg/.test(n.className)) { segs++; if (/jst-signed/.test(n.className)) signedSegs++; } });
t('opener: 13-segment strip, B signed from storage', segs === 13 && signedSegs === 1, segs + ' ' + signedSegs);
const cl = S.closer(null, 'C'), links = []; walk(cl, n => { if (n.tag === 'a') links.push(n.attrs.href); });
t('closer C: proving ground, skip and next links', links.join(' ') === '../../simulator/lab/index.html ../../modules/05-turbomachinery/index.html ../../modules/05-turbomachinery/index.html', links.join(' '));
t('closer C: signed line text', cl.textContent.includes('You signed line 4: 4 · Cycle frozen.'));
t('simulator banner: arrive', S.opener(null, 'shape').textContent.includes(S.SIMS[1].arrive));
t('simulator back link', (() => { const l = []; walk(S.closer(null, 'life'), n => { if (n.tag === 'a') l.push(n.attrs.href); }); return l[0] === '../../modules/10-controls-sensors-systems/index.html'; })());
t('tree: no opener, closer links Ch 1', S.opener(null, 'tree') === null && S.closer(null, 'tree').textContent.includes(S.COPY.tree.items[0][1]));
S.config({ href: (folder, from) => 'https://host.example/' + folder });
eq('config href override', S.href('B', 'I'), 'https://host.example/modules/04-inlets-nozzles-acoustics');

console.log(`JetStory: ${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
