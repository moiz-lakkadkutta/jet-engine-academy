// Checks every narrated lesson and every practice skill: node docs/lessons/check.mjs
// Lessons: loads each lesson.js (with calc.js when present) with JetRef and the player helpers (no DOM).
// v2 lessons (plan rules 10 and 11): every number shown must come from calc or lit, asserts must hold,
// and referee entries must match the engine model (knowledge-tree/src/physics-model.js).
// Skills: runs every generator in every skills file (kit/lesson/paths.mjs skillFiles) 300 times and checks each problem.
// Units: every folder modules/*/lessons/<unit>/ (final layout; a folder that is not a loadable unit fails UNIT_NOT_SCANNED)
// and docs/lessons/<area>/<unit>/ with a lesson.js (old layout). Links: every unit link, runtime load and relative src/href
// in the lesson pages must resolve (LINK_UNRESOLVED); a unit page loads the runtime only through kit/lesson/paths.js;
// a skill id is defined in one skills file only (DUP_SKILL_ID).
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT as root, LESSON_RUNTIME, PATHS_TAG, RUNTIME_SCRIPTS, moduleUnits, legacyUnits, skillFiles, unitScripts } from '../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url);
const JetRef = require(root + 'kit/reference/reference.js');
const Model = require(root + 'knowledge-tree/src/physics-model.js');
const src = f => readFileSync(root + f, 'utf8');
const playerSrc = src(RUNTIME_SCRIPTS[0]);
let fails = 0, lessons = 0, steps = 0, asks = 0, bound = 0, refs = 0, problems = 0, links = 0;
const v1 = [];
const bad = (id, msg) => { fails++; console.log(`FAIL ${id}: ${msg}`); };
/* a coded failure: unit, file:line, the value, the path tried and a one-line fix */
const lineOf = (text, i) => i < 0 ? 0 : text.slice(0, i).split('\n').length;
const coded = (code, unit, file, line, value, tried, fix) => bad(`[${code}] ${unit}`, `${file}${line ? ':' + line : ''}: ${JSON.stringify(value)}${tried ? ` (tried ${tried})` : ''}. Fix: ${fix}`);
const keysOf = it => typeof it === 'string' ? [it.split('|')[0]] : [...it.f[0], ...it.f[1]].flatMap(keysOf);
const textOf = it => typeof it === 'string' ? [it.split('|')[1]] : [...it.f[0], ...it.f[1]].flatMap(textOf);
const context = () => { const ctx = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(playerSrc, ctx); return ctx; };
const MODULE_UNITS = moduleUnits(), UNITS = [...legacyUnits(), ...MODULE_UNITS];
const unitName = dir => dir.split('/').filter(Boolean).pop();

/* a unit's recorded drawings (m1: test/svg-golden.mjs pins calc.js svg() for every option set in use) */
for (const dir of UNITS) if (existsSync(root + dir + 'test/svg-golden.mjs')) {
  const { check: svgGolden } = await import(root + dir + 'test/svg-golden.mjs');
  for (const k of svgGolden()) bad(unitName(dir), `calc.js svg() output changed for "${k}" (record only an approved change: node ${dir}test/svg-golden.mjs --write)`);
}

/* the quantity colour names (blade, swirl, axial, rel) kit/ui/tokens.css defines as --q-* */
const QTOK = new Set([...src('kit/ui/tokens.css').matchAll(/--q-([a-z]+):/g)].map(m => m[1]));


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

const scanned = new Set(), lessonOf = {};
for (const dir of UNITS) {
  {
    const d = { name: unitName(dir) };
    if (!existsSync(root + dir + 'lesson.js')) continue;   // reported below as UNIT_NOT_SCANNED
    const ctx = context();
    try { unitScripts(dir).slice(1).forEach(f => vm.runInContext(src(f), ctx, { filename: f })); }
    catch (e) { bad(d.name, 'does not load: ' + e.message); continue; }
    const L = ctx.LESSON; lessons++; scanned.add(dir); lessonOf[dir] = L;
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

// every folder under modules/NN/lessons/ is a unit, and every unit was scanned: none is skipped
for (const dir of MODULE_UNITS) if (!scanned.has(dir)) {
  const miss = ['lesson.js', 'index.html'].filter(f => !existsSync(root + dir + f));
  coded('UNIT_NOT_SCANNED', unitName(dir), dir, 0, dir, miss.length ? miss.map(f => dir + f).join(', ') : '', miss.length ? `a unit folder needs ${miss.join(' and ')}; anything else belongs outside modules/*/lessons/` : 'the unit does not load: see the failure above');
}

/* skills files: each loads on its own; a skill id is defined in one file only */
const SKILL_FILES = skillFiles(), idFile = {}, skillCtx = [];
for (const f of SKILL_FILES) {
  const ctx = context(), text = src(f);
  try { RUNTIME_SCRIPTS.slice(1).forEach(r => vm.runInContext(src(r), ctx, { filename: r })); vm.runInContext(text, ctx, { filename: f }); }
  catch (e) { bad(f, 'does not load: ' + e.message); continue; }
  const at = id => lineOf(text, text.search(new RegExp(`\\[['"]${id.replace(/\./g, '\\.')}['"]\\]`)));
  for (const id of Object.keys(ctx.JetSkills)) {
    if (idFile[id]) { coded('DUP_SKILL_ID', id, f, at(id), id, `also in ${idFile[id]}`, 'skill ids are unique and frozen: give the new skill another id (a renamed id needs an entry in the migration map)'); continue; }
    idFile[id] = f; skillCtx.push([id, ctx.JetSkills[id], ctx, f]);
    const back = ctx.JetSkills[id].back;
    if (back !== undefined) { links++; if (!/^[a-z0-9]/.test(back) || !existsSync(root + back.split(/[?#]/)[0])) coded('LINK_UNRESOLVED', id, f, at(id), back, root + back.split(/[?#]/)[0], 'back is a unit address from the site root, such as docs/lessons/foundations/f1-1/index.html'); }
  }
}

/* links: every page and lesson link resolves; unit pages load the runtime only through kit/lesson/paths.js */
{
  const exists = p => { try { return statSync(p).isFile(); } catch { return false; } };
  const htmlIn = dir => readdirSync(root + dir).filter(f => f.endsWith('.html')).map(f => dir + f);
  const pages = [...new Set([...UNITS.flatMap(htmlIn), ...htmlIn('docs/lessons/'), ...htmlIn('docs/lessons/review/'),
    ...readdirSync(root + 'docs/lessons').filter(a => statSync(root + 'docs/lessons/' + a).isDirectory() && !['player', 'testing', 'voice', 'review'].includes(a))
      .flatMap(a => readdirSync(root + 'docs/lessons/' + a).filter(u => statSync(root + `docs/lessons/${a}/${u}`).isDirectory()).flatMap(u => htmlIn(`docs/lessons/${a}/${u}/`)))])];
  const rel = (from, v) => new URL(v, 'file://' + root + from).pathname;
  const local = v => v && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\$\{)/i.test(v);
  for (const f of pages) {
    const text = src(f), unit = f.split('/').slice(-2)[0], inModules = f.startsWith('modules/');
    const test = (i, v, p, fix) => { links++; if (!exists(p)) coded('LINK_UNRESOLVED', unit, f, lineOf(text, i), v, p, fix); };
    for (const m of text.matchAll(/(?<![\w-])(?:src|href)="([^"]*)"/g)) if (local(m[1])) test(m.index, m[1], rel(f, m[1].split(/[?#]/)[0]), 'correct the relative path, or link another unit through data-unit-href');
    for (const m of text.matchAll(/http-equiv="refresh" content="\d+;\s*url=([^"]+)"/g)) test(m.index, m[1], rel(f, m[1].split(/[?#]/)[0]), 'point the redirect at the unit\'s new page');
    for (const m of text.matchAll(/location\.replace\('([^']+)'/g)) test(m.index, m[1], rel(f, m[1].split(/[?#]/)[0]), 'point the redirect at the unit\'s new page');
    for (const m of text.matchAll(/data-unit-href="([^"]*)"/g)) test(m.index, m[1], root + m[1].split(/[?#]/)[0], 'a unit address is a path from the site root');
    for (const m of text.matchAll(/JetLessonPaths\.(loadRuntime|loadUnit|href|runtimeURL)\(([^)]*)\)/g)) for (const a of m[2].matchAll(/'([^']+)'/g))
      test(m.index, a[1], root + (/Runtime|runtimeURL/.test(m[1]) ? LESSON_RUNTIME : '') + a[1].split(/[?#]/)[0], /Runtime|runtimeURL/.test(m[1]) ? `runtime files live in ${LESSON_RUNTIME}` : 'a unit address is a path from the site root');
    if (/[?&]runtime=|\bruntime=/.test(text)) coded('RUNTIME_OVERRIDE', unit, f, lineOf(text, text.search(/runtime=/)), 'runtime=', '', 'no runtime override in page JS: only the QA dev server may serve another runtime');
    if (inModules) {
      if (!text.includes(`src="${PATHS_TAG}"`)) coded('LINK_UNRESOLVED', unit, f, 0, PATHS_TAG, '', `a unit page includes <script src="${PATHS_TAG}"></script>`);
      for (const m of text.matchAll(/(?<![\w-])(?:src|href)="([^"]*)"/g)) if (local(m[1]) && rel(f, m[1]).startsWith(root + LESSON_RUNTIME)) coded('LINK_UNRESOLVED', unit, f, lineOf(text, m.index), m[1], '', 'load runtime files with JetLessonPaths.loadRuntime(...), never by a direct path');
    }
  }
  for (const f of ['kit/lesson/paths.js']) if (/runtime=|location\.(?:search|hash)/.test(src(f))) coded('RUNTIME_OVERRIDE', 'paths', f, 0, 'runtime=', '', 'paths.js takes no override from the address');
  /* a lesson's own links (back, next, the Symbols link, card buttons) are relative to its folder */
  for (const [dir, L] of Object.entries(lessonOf)) {
    const hrefs = [['back', L.back], ['next.href', L.next?.href], ['keyHref', L.keyHref], ...L.steps.map((s, i) => [`step ${i + 1} card cta`, s.card?.cta?.href])];
    for (const [k, v] of hrefs) if (local(v)) { links++; const p = rel(dir, v.split(/[?#]/)[0]); if (!exists(p)) coded('LINK_UNRESOLVED', unitName(dir), dir + 'lesson.js', 0, `${k}: ${v}`, p, 'lesson links are relative to the unit folder'); }
  }
}

/* skills: 300 seeded problems each */
{
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (const [id, k, ctx] of skillCtx) {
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
if (v1.length) console.log(`note: v1 lessons, numbers not yet bound (plan v2 rule 10): ${v1.join(', ')}`);
console.log(`${lessons} lessons (${MODULE_UNITS.length} under modules/*/lessons), ${steps} steps, ${asks} questions; ${bound} shown numbers bound, ${refs} referee checks; ${SKILL_FILES.length} skills files, ${skillCtx.length} skills, ${problems} practice problems; ${links} links resolved; ${fails} failures`);
process.exitCode = fails ? 1 : 0;
