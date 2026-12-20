// Checks every narrated lesson and every practice skill: node docs/lessons/check.mjs
// Lessons: loads each lesson.js (with calc.js when present) with JetRef and the player helpers (no DOM).
// v2 lessons (plan rules 10 and 11): every number shown must come from calc or lit, asserts must hold,
// and referee entries must match the engine model (knowledge-tree/src/physics-model.js).
// Skills: runs every generator in player/skills.js 300 times and checks each problem.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { check as svgGolden } from './turbo/m1/test/svg-golden.mjs';
const require = createRequire(import.meta.url);
const root = new URL('../../', import.meta.url).pathname;
const JetRef = require(root + 'kit/reference/reference.js');
const Model = require(root + 'knowledge-tree/src/physics-model.js');
const src = f => readFileSync(root + f, 'utf8');
const playerSrc = src('docs/lessons/player/player.js'), skillsSrc = src('docs/lessons/player/skills.js');
let fails = 0, lessons = 0, steps = 0, asks = 0, bound = 0, refs = 0, problems = 0;
const v1 = [];
const bad = (id, msg) => { fails++; console.log(`FAIL ${id}: ${msg}`); };
const keysOf = it => typeof it === 'string' ? [it.split('|')[0]] : [...it.f[0], ...it.f[1]].flatMap(keysOf);
const textOf = it => typeof it === 'string' ? [it.split('|')[1]] : [...it.f[0], ...it.f[1]].flatMap(textOf);
const context = () => { const ctx = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(playerSrc, ctx); return ctx; };

/* m1's velocity-triangle drawing keeps its recorded output for every option set in use (turbo/m1/test/svg-golden.mjs) */
for (const k of svgGolden()) bad('m1', `calc.js svg() output changed for "${k}" (record only an approved change: node docs/lessons/turbo/m1/test/svg-golden.mjs --write)`);

/* the quantity colour names (blade, swirl, axial, rel) kit/ui/tokens.css defines as --q-* */
const QTOK = new Set([...src('kit/ui/tokens.css').matchAll(/--q-([a-z]+):/g)].map(m => m[1]));

/* a lesson's pictures: pics/common.js first, then the other pics/*.js in name order (the page loads them in the same order) */
const picFiles = dir => existsSync(root + dir + 'pics') ? ['common.js', ...readdirSync(root + dir + 'pics').filter(f => f.endsWith('.js') && f !== 'common.js').sort()].filter(f => existsSync(root + dir + 'pics/' + f)).map(f => 'pics/' + f) : [];

/* the engine model at take-off, for the referee */
const eng = Model.design(), to = Model.run(eng, Model.CONDS.takeoff, 1, Model.buildTable(eng, Model.CONDS.takeoff)), tri = Model.triangles(to, 1);
const MODEL = { powerFanBypassMW: to.perf.powerFanBypass / 1e6 };
Object.entries(tri.fan).forEach(([k, v]) => { MODEL['fan.' + k] = v; });

/* numbers a reader sees: not part of a name like r2, not inside a word */
const NUM = /(?<![A-Za-z_\d.,₀-₉])\d{1,3}(?:,\d{3})+(?:\.\d+)?(?![\d])|(?<![A-Za-z_\d.,₀-₉])\d+(?:\.\d+)?(?![\d])/g;
function boundOK(tok, values) {
  const n = +tok.replace(/,/g, ''), d = (tok.split('.')[1] || '').length, half = 0.5 * 10 ** -d + 1e-9;
  return values.some(c => Math.abs(Math.abs(c) - n) <= half);
}

for (const area of readdirSync(root + 'docs/lessons', { withFileTypes: true }).filter(d => d.isDirectory() && !['player', 'review'].includes(d.name))) {
  for (const d of readdirSync(root + 'docs/lessons/' + area.name, { withFileTypes: true }).filter(d => d.isDirectory())) {
    const dir = `docs/lessons/${area.name}/${d.name}/`;
    if (!existsSync(root + dir + 'lesson.js')) continue;
    const ctx = context();
    try { vm.runInContext(skillsSrc, ctx); if (existsSync(root + dir + 'calc.js')) vm.runInContext(src(dir + 'calc.js'), ctx); picFiles(dir).forEach(f => vm.runInContext(src(dir + f), ctx)); vm.runInContext(src(dir + 'lesson.js'), ctx); }
    catch (e) { bad(d.name, 'does not load: ' + e.message); continue; }
    const L = ctx.LESSON; lessons++;
    if (!L || !L.steps?.length) { bad(d.name, 'no steps'); continue; }
    if (!existsSync(root + dir + 'index.html') && !existsSync(root + dir + 'watch.html')) bad(d.name, 'no page');
    if (!L.recap?.length) bad(d.name, 'no recap');
    if (!L.sources?.length) bad(d.name, 'no sources');
    // voice-synced pictures: every data-at / data-hi cue names a sentence the step that first shows the picture actually says
    L.steps.forEach((s, i) => {
      if (!s.pic || (i > 0 && L.steps[i - 1].pic === s.pic)) return;
      const n = ctx.LP.sentences(s.say || '').length;
      for (const m of s.pic.matchAll(/data-(at|hi)="(\d+)"/g)) if (+m[2] >= n) bad(d.name, `step ${i + 1}: picture cue data-${m[1]}="${m[2]}" but the narration has ${n} sentence${n === 1 ? '' : 's'}`);
    });
    /* picture contract (player.js, the comment above cuePic), lane 0 of docs/plans/m1-visuals-2026-12-18.md:
       data-k names a part that carries over between steps, so it is unique within its picture; data-q names a quantity
       colour that kit/ui/tokens.css defines; a path that keeps its data-k across two neighbouring steps of the same
       data-stage keeps its command letters (a morph can only tween like-for-like); eqAt keys are sentences of the step. */
    const attrs = (pic, a) => [...(pic || '').matchAll(new RegExp(`<([a-z]+)\\b[^>]*\\b${a}="([^"]*)"[^>]*>`, 'g'))];
    const stageOf = pic => (/data-stage="([^"]*)"/.exec(pic || '') || [])[1];
    const pathsByK = pic => { const m = new Map(); for (const x of (pic || '').matchAll(/<path\b[^>]*>/g)) { const k = (/data-k="([^"]*)"/.exec(x[0]) || [])[1], d = (/\bd="([^"]*)"/.exec(x[0]) || [])[1]; if (k && d) m.set(k, d.replace(/[^A-Za-z]/g, '')); } return m; };
    L.steps.forEach((s, i) => {
      if ('pic' in s && typeof s.pic !== 'string') bad(d.name, `step ${i + 1}: pic is ${s.pic === undefined ? 'undefined (a misspelt P.<name>?)' : typeof s.pic}, not an SVG string`);
      if (s.pic) {
        const ks = attrs(s.pic, 'data-k').map(m => m[2]), dup = ks.filter((k, j) => ks.indexOf(k) !== j);
        if (dup.length) bad(d.name, `step ${i + 1}: data-k used twice in one picture: ${[...new Set(dup)].join(', ')}`);
        for (const m of attrs(s.pic, 'data-q')) if (!QTOK.has(m[2])) bad(d.name, `step ${i + 1}: data-q="${m[2]}" is not a quantity colour in kit/ui/tokens.css (${[...QTOK].join(', ')})`);
        const prev = i > 0 && L.steps[i - 1].pic;
        if (prev && prev !== s.pic && stageOf(prev) && stageOf(prev) === stageOf(s.pic)) {
          const a = pathsByK(prev), b = pathsByK(s.pic);
          for (const [k, cmd] of b) if (a.has(k) && a.get(k) !== cmd) bad(d.name, `step ${i + 1}: path data-k="${k}" morphs from step ${i} but its commands change (${a.get(k)} → ${cmd})`);
        }
      }
      if (s.eqAt) { const n = ctx.LP.sentences(s.say || '').length; Object.keys(s.eqAt).forEach(k => { if (!(+k >= 0 && +k < n)) bad(d.name, `step ${i + 1}: eqAt["${k}"] but the narration has ${n} sentence${n === 1 ? '' : 's'}`); }); if (!s.eqAt[0]) bad(d.name, `step ${i + 1}: eqAt has no sentence 0, so the board would open on the final equation`); Object.entries(s.eqAt).forEach(([k, v]) => { if (!Array.isArray(v) || !v.length || !v.every(r => Array.isArray(r) && r.length)) bad(d.name, `step ${i + 1}: eqAt["${k}"] is not a board (a non-empty list of non-empty rows); the player cannot draw it`); }); }
    });
    const shown = [...L.chapters];
    let sinceAsk = 0;
    L.steps.forEach((b, i) => {
      steps++;
      const id = `${d.name} step ${i + 1}`;
      if (!(b.ch >= 0 && b.ch < L.chapters.length)) bad(id, 'chapter out of range');
      if (!b.say || /undefined|NaN/.test(b.say)) bad(id, 'missing or broken narration');
      // recorded-voice emotion tags (tone) live only in the spoken form: valid tag words, never in anything shown
      if (b.tone !== undefined) {
        const t = typeof b.tone === 'string' ? [b.tone] : b.tone;
        if (!Array.isArray(t) || !t.length || t.some(x => x !== null && !/^[a-z]+(?: [a-z]+)?$/.test(x)) || t.length > ctx.LP.sentences(b.say || '').length) bad(id, 'tone must be one tag word, or one per sentence (null for none)');
      }
      const tagged = JSON.stringify({ say: b.say, more: b.more, card: b.card, ask: b.ask, eq: b.eq }).match(/\[[a-z]+(?: [a-z]+)?\]/);
      if (tagged) bad(id, 'voice tag in displayed text: ' + tagged[0]);
      shown.push(b.say, b.more || '');
      if (b.eq) {
        const ks = b.eq.flat().flatMap(keysOf), dup = ks.filter((k, j) => ks.indexOf(k) !== j);
        if (dup.length) bad(id, 'duplicate keys ' + dup);
        [...(b.hl || []), ...(b.st || [])].forEach(k => { if (!ks.includes(k)) bad(id, 'highlight/cross-out key not on the board: ' + k); });
        if (/undefined|NaN/.test(JSON.stringify(b.eq))) bad(id, 'broken value on the board');
        shown.push(...b.eq.flat().flatMap(textOf));
      }
      if (b.card) { if (/undefined|NaN/.test(JSON.stringify(b.card))) bad(id, 'broken value in card'); shown.push(b.card.kick || '', b.card.title || '', b.card.big || '', b.card.body || ''); }
      if (b.pic && !(i > 0 && L.steps[i - 1].pic === b.pic)) {   // a picture's words and its spoken label are shown numbers too
        if (/undefined|NaN/.test(b.pic)) bad(id, 'broken value in picture');
        shown.push(...[...b.pic.matchAll(/<text[^>]*>([^<]*)<\/text>|aria-label="([^"]*)"/g)].map(m => m[1] ?? m[2]));
      }
      if (b.card?.kick && /\b\d{4}\b/.test(b.card.kick) && !b.card.src) bad(id, 'a real event needs its source');
      sinceAsk += b.say.split(/\s+/).length;
      if (b.ask) {
        asks++; sinceAsk = 0;
        const a = b.ask;
        if (!a.why) bad(id, 'question without explanation');
        shown.push(a.q, a.why, ...(a.choices || []), ...(a.hints || []));
        if (a.choices && !(a.ans >= 0 && a.ans < a.choices.length)) bad(id, 'answer index out of range');
        if (a.num !== undefined) {
          if (!Number.isFinite(a.num) || !(a.tol > 0)) bad(id, 'numeric answer or tolerance broken');
          if (!a.unit) bad(id, 'numeric question without a unit');
          (a.traps || []).forEach(([t, m]) => { if (!Number.isFinite(t) || Math.abs(t - a.num) <= a.tol) bad(id, 'trap value collides with the answer: ' + m); });
          (a.vals || []).forEach(([n, v]) => { if (!Number.isFinite(v)) bad(id, 'calculator chip broken: ' + n); });
          if (!a.hints?.length) bad(id, 'calculation without hints');
        }
        if (a.expr !== undefined) {
          try { if (!ctx.LP.sameFormula(a.expr, a.expr, a.vars)) bad(id, 'formula answer does not evaluate'); (a.traps || []).forEach(([t, m]) => { if (ctx.LP.sameFormula(t, a.expr, a.vars)) bad(id, 'formula trap equals the answer: ' + m); }); }
          catch (e) { bad(id, 'formula broken: ' + e.message); }
          if (!a.hints?.length) bad(id, 'formula question without hints');
        }
        if (/undefined|NaN/.test(JSON.stringify(a))) bad(id, 'broken value in question');
      }
      if (sinceAsk > 260) { bad(id, 'more than about 90 s of narration without a question'); sinceAsk = 0; }
    });
    if (L.v !== 2) { v1.push(d.name); continue; }
    /* rule 10: every shown number comes from calc or lit */
    const values = [...Object.values(L.calc || {}), ...(L.lit || [])];
    Object.entries(L.calc || {}).forEach(([k, v]) => { if (!Number.isFinite(v)) bad(d.name, `calc.${k} is not a number`); });
    for (const t of shown.filter(Boolean)) for (const m of String(t).replace(/<[^>]+>/g, '').replace(/ESN 011/g, 'ESN').matchAll(NUM)) { bound++; if (!boundOK(m[0], values)) bad(d.name, `number ${m[0]} is typed, not computed: "${String(t).slice(0, 70)}…"`); }
    (L.asserts || []).forEach(([claim, ok]) => { if (ok !== true) bad(d.name, 'claim is false: ' + claim); });
    /* rule 11: referee against the engine model */
    (L.referee || []).forEach(([k, mk, tol]) => {
      refs++;
      const a = L.calc[k], b = MODEL[mk];
      if (!Number.isFinite(a) || !Number.isFinite(b)) bad(d.name, `referee ${k} vs ${mk}: missing value`);
      else if (Math.abs(a - b) > tol * Math.abs(b)) bad(d.name, `referee ${k} = ${a.toFixed(4)} but the model gives ${mk} = ${b.toFixed(4)} (allowed ${tol * 100}%)`);
    });
  }
}

/* skills: 300 seeded problems each */
{
  const ctx = context(); vm.runInContext(skillsSrc, ctx);
  const S = ctx.JetSkills;
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (const [id, k] of Object.entries(S)) {
    let shown = 0;
    for (let i = 1; i <= 300; i++) {
      problems++;
      const p = k.gen(rng(i * 7919)), tag = `skill ${id} seed ${i}`;
      if (/undefined|NaN|Infinity/.test(JSON.stringify(p))) { bad(tag, 'broken value'); break; }
      if (!p.ctx || !p.hints?.length) { bad(tag, 'no context or hints'); break; }
      if (k.kind === 'formula') {
        try { if (!ctx.LP.sameFormula(p.expr, p.expr, p.vars)) bad(tag, 'formula does not evaluate'); (p.traps || []).forEach(([t, m]) => { if (ctx.LP.sameFormula(t, p.expr, p.vars)) bad(tag, 'formula trap equals the answer: ' + m); }); }
        catch (e) { bad(tag, 'formula broken: ' + e.message); }
        if (!p.show) bad(tag, 'no worked form');
        continue;
      }
      if (!(p.tol > 0) || !p.unit || !p.sense) { bad(tag, 'tolerance, unit or sense check missing'); break; }
      const last = p.steps[p.steps.length - 1];
      if (Math.abs(last.v - p.ans) > 1e-9 * Math.max(1, Math.abs(p.ans))) { bad(tag, 'last step is not the answer'); break; }
      if (p.steps.some(s => !s.label || !s.show || s.unit === undefined)) { bad(tag, 'a step lacks a label, working or unit'); break; }
      if (p.traps.some(([t]) => Math.abs(t - p.ans) <= p.tol)) { bad(tag, 'trap collides with the answer'); break; }
      if (k.verify && Math.abs(k.verify(p) - p.ans) > p.tol) { bad(tag, `independent check gives ${k.verify(p)}, generator gives ${p.ans}`); break; }
      if (p.ans <= 0 && id !== 'm1.tri') { bad(tag, 'answer not positive'); break; }
      shown += p.traps.length;
    }
    if (k.kind !== 'formula' && shown === 0) bad('skill ' + id, 'never offers a named-mistake reply');
  }
}
console.log(`${lessons} lessons, ${steps} steps, ${asks} questions; ${bound} shown numbers bound, ${refs} referee checks; ${problems} practice problems; ${fails} failures`);
if (v1.length) console.log(`note: v1 lessons, numbers not yet bound (plan v2 rule 10): ${v1.join(', ')}`);
process.exitCode = fails ? 1 : 0;
