#!/usr/bin/env node
/* Jet Engine Academy · unit page build (kit/DESIGN.md §13; plan finish-2026-12-20, lane P2).
   Builds every lesson unit, modules/NN-name/lessons/<unit>/ (found by the same glob as docs/lessons/check.mjs,
   kit/lesson/paths.mjs moduleUnits), into ONE self-contained page, modules/NN-name/units/<unit>.html: the "Stage" page.

   From the unit's sources:
     index.html   the unit's authored page: its <head> scripts and styles, its body (parts, progress, outcomes, symbols)
     watch.html   the Watch's scripts (pictures, lesson.js, the end hook); the Watch itself becomes the #watch route
     voice.js     the recorded narration, when present: embedded as a JSON block (<script type="application/json"
                  id="u-voice">) that the page parses after its first paint. No voice.js: the page has no recordings and
                  the Watch shows its browser-voice or no-voice state (§13 "Watch states").
   The build:
     - inlines the lesson runtime (kit/lesson/paths.mjs LESSON_RUNTIME: player, practice, skills runtime, unit shell) and
       every kit file the unit loads; drops the resolver (kit/lesson/paths.js: no document.write, no runtime override)
       and writes UNIT_BASE for the units/ depth in a static JetLessonPaths;
     - resolves data-unit-href links at build time, and turns links to watch.html into #watch;
     - takes the unit's concept (Back goes to the module page at #c=<concept>): window.LESSON.concept in lesson.js, else
       the unit id when it is a concept of the module (see moduleOf);
     - takes the comments out of every script and style it inlines (stripJs, stripCss); a licence notice stays;
     - for a lesson that asks for it (<meta name="build" content="squeeze">), takes the spaces between tokens out too (squeeze);
     - drops the Google Fonts links and embeds the subset WOFF2 faces in kit/fonts/ as data: URLs (§13 "Fonts embedded");
     - adds the theme pre-paint snippet (first in <head>, DESIGN.md §2), JetTheme, JetStory, JetConcepts and JetCourse
       (the course bar's links carry #jp=…&deck=…).
   It fails (exit 1) when:
     - a page is over the BUDGET; the message names the page, its size, the budget and the largest assets;
     - a character in the page's text is in no embedded face and not in kit/fonts/fonts.json "fallback";
     - a built page contains "runtime=" (no runtime override may reach a published page);
   A unit folder with no entry in tools/pages.json "units" is built (and with --check, skipped) with a NOTE, not a failure,
   so a unit can merge before its page is registered; registering it (and recording its hashes with
   node tools/page-hash.mjs <out>) is what makes --check and tools/test.mjs hold its page to the rules above.

   It also writes the Review page's lists of lessons (tools/build-review.mjs), and --check fails when they are stale.

   Usage:
     node tools/build-units.mjs              build every unit page
     node tools/build-units.mjs m1 f1        build these units
     node tools/build-units.mjs --check      fail if any unit page is stale, over budget, short of a glyph, carries
                                             "runtime=" or is unregistered (tools/build.mjs --check runs this too)
     node tools/build-units.mjs --size m1    print a unit page's size by asset, largest first
     node tools/build-units.mjs --self-test  the checks above on planted pages */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, resolve, relative, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
import { ROOT as ROOT_SLASH, LESSON_RUNTIME, moduleUnits } from '../kit/lesson/paths.mjs';
import { run as runReview } from './build-review.mjs';

const ROOT = resolve(ROOT_SLASH);
const rel = p => relative(ROOT, p).split('\\').join('/');
/* 2 MB: the plan's unit-page budget (finish-2026-12-20, P2), in bytes, decimal (2,000,000). Measured first (m1, 2026-12-21):
   see the PR. The voice is most of it; a page that needs more asks the conductor before this number moves. */
export const BUDGET = 2_000_000;
const FONTS = 'kit/fonts/';
const SHELL = { css: 'unit.css', js: 'unit.js' };   // in LESSON_RUNTIME, next to the player
const COURSE = ['kit/ui/theme.js', 'kit/story/story.js', 'kit/course/concepts.js', 'kit/course/course.js'];
const PREPAINT = "<script>(function(){var d=document.documentElement,m=/(?:^#|[&,;])theme[=-](light|dark)\\b/.exec(location.hash),t=m&&m[1];if(!t)try{t=localStorage.getItem('jet-theme')}catch(e){}if(t==='light'||t==='dark')d.classList.add('theme-'+t)})();</script>";

const read = (p, from) => { const f = resolve(ROOT, p); if (!existsSync(f)) throw new Error(`${from}: file not found: ${rel(f)}`); return readFileSync(f, 'utf8'); };
const safeJs = s => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const safeCss = s => s.replace(/<\/style/gi, '<\\/style');
const unitName = dir => dir.split('/').filter(Boolean).pop();
const outOf = dir => dir.replace(/\/lessons\/([^/]+)\/?$/, '/units/$1.html');

/* ---------- comments: a built page carries none (they were 8 % of m1's page) ----------
   Only comments go: names, code and line breaks stay, so an error in a built page still points at a readable line. A licence
   or copyright notice, and a comment that starts with !, stays. Scripts are read by Babel's parser, the one inside the
   Playwright that tools/qa pins (cd tools/qa && npm ci), so a string, a template or a regex literal is never taken for a
   comment; without it the build fails rather than write a page of another size. Styles are read token by token (CSS Syntax 3:
   strings, unquoted url(), comments), as the repo has no CSS parser. */
const NOTICE = /^\/[/*]!|@preserve|copyright|©|\blicen[cs]ed?\b|\bOFL\b/i;
const parserFrom = b => { if (typeof b.babelParse !== 'function') throw new Error('UNIT_NO_PARSER: the Playwright in tools/qa has no babelParse any more, so comments cannot be taken out of the scripts. Fix: install the version tools/qa/package.json pins (cd tools/qa && npm ci), or point parser() at the new name'); return b; };
let babel = null;
const parser = () => { if (babel) return babel; let b; try { b = require(join(ROOT, 'tools/qa/node_modules/playwright/lib/transform/babelBundle.js')); } catch (e) { throw new Error(`UNIT_NO_PARSER: comments cannot be taken out of the scripts (${e.code || e.message}). Fix: cd tools/qa && npm ci`); } return babel = parserFrom(b); };
/* cut [start, end] pieces out of a text; gap(text, start, end) says what stands in a piece's place. Spaces left at the end of a line go too */
const cutOut = (s, list, gap) => { let out = '', at = 0; for (const [a, b] of list) { out += s.slice(at, a); const g = gap(s, a, b); if (/^\n/.test(g) || (!g && (b >= s.length || /[\r\n\u2028\u2029]/.test(s[b])))) out = out.replace(/[ \t]+$/, ''); out += g; at = b; } return out + s.slice(at); };
const breaks = t => '\n'.repeat((t.match(/\r\n|[\n\r\u2028\u2029]/g) || []).length), space = c => c === undefined || /\s/.test(c);
const jsNotes = (s, name) => { let ast; try { ast = parser().babelParse(s, 'script.js', false); } catch (e) { if (/^UNIT_NO_PARSER/.test(e.message)) throw e; throw new Error(`${name}: the script does not parse (${e.message.split('\n')[0]})`); } return ast.comments.map(c => [c.start, c.end]).filter(([a, b]) => !NOTICE.test(s.slice(a, b))); };
export const stripJs = (s, name = 'script') => cutOut(s, jsNotes(s, name), (t, a, b) => breaks(t.slice(a, b)) || (space(t[a - 1]) || space(t[b]) ? '' : ' '));
const cssNotes = s => { const out = []; let i = 0;
  while (i < s.length) { const c = s[i];
    if (c === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2), b = e < 0 ? s.length : e + 2; if (!NOTICE.test(s.slice(i, b))) out.push([i, b]); i = b; }
    else if (c === '"' || c === "'") { i++; while (i < s.length && s[i] !== c && s[i] !== '\n') i += s[i] === '\\' ? 2 : 1; i++; }
    else if (c === '\\') i += 2;
    else if (/[\w-]|[^\x00-\x7f]/.test(c)) { let j = i; while (j < s.length && (/[\w-]|[^\x00-\x7f]/.test(s[j]) || s[j] === '\\')) j += s[j] === '\\' ? 2 : 1;   // a name; url( without a quote runs to its )
      if (s[j] === '(' && s.slice(i, j).toLowerCase() === 'url') { let k = j + 1; while (/\s/.test(s[k] || '')) k++; if (s[k] !== '"' && s[k] !== "'") { while (k < s.length && s[k] !== ')') k += s[k] === '\\' ? 2 : 1; j = k; } }
      i = j; }
    else i++; }
  return out; };
/* between two tokens an empty comment stays: a space there would change .a.b, and nothing would change 1px 2px */
const apart = (t, a, b) => { const l = t[a - 1], n = t[b]; return space(l) || space(n) || /[{};,]/.test(l) || /[{};,]/.test(n); };
export const stripCss = s => cutOut(s, cssNotes(s).filter(([a, b]) => b - a > 4 || apart(s, a, b)), (t, a, b) => apart(t, a, b) ? breaks(t.slice(a, b)) : '/**/');
/* ---------- spaces: only for a lesson that asks for it, with this line in the <head> of its index.html ----------
     <meta name="build" content="squeeze">
   For a page that would not fit the budget otherwise (m1: 79 kB). Spaces and tabs between two tokens go; strings, templates,
   regex literals, kept notices, names and line breaks stay, so an error still points at a readable line and no automatic
   semicolon moves. The build proves each script: its syntax tree before and after must be the same, or the build fails. */
export const wantsSqueeze = html => /<meta\s+name="build"\s+content="squeeze"\s*\/?>/.test((/<head[^>]*>([\s\S]*?)<\/head>/i.exec(html.replace(/<!--[\s\S]*?-->/g, '')) || [, ''])[1]);
const PLACE = new Set(['start', 'end', 'loc', 'range', 'errors', 'comments', 'leadingComments', 'trailingComments', 'innerComments', 'tokens']);
const treeOf = (s, name) => { try { return parser().babelParse(s, 'script.js', false); } catch (e) { if (/^UNIT_NO_PARSER/.test(e.message)) throw e; throw new Error(`${name}: the script does not parse (${e.message.split('\n')[0]})`); } };
const shape = ast => JSON.stringify(ast.program, (k, v) => PLACE.has(k) ? undefined : k === 'extra' && v ? { raw: v.raw, parenthesized: v.parenthesized } : v);
const LITERAL = new Set(['StringLiteral', 'TemplateElement', 'RegExpLiteral', 'DirectiveLiteral']), isWord = c => /[\w$#@\\]|[^\x00-\x7f]/.test(c);
/* may the space between the characters l and r go? Not between two words, not where + + - - / or <! would become another token, not in 1 .x */
const mayGo = (l, r) => /[\r\n]/.test(l) || /[\r\n]/.test(r) || !((isWord(l) && isWord(r)) || (l === r && '+-'.includes(l)) || l === '/' || r === '/' || (/\d/.test(l) && r === '.') || (l === '<' && r === '!'));
export const sameTree = (a, b, name) => { if (shape(treeOf(a, name)) !== shape(treeOf(b, name))) throw new Error(`UNIT_SQUEEZE_CHANGED ${name}: without its spaces the script means something else. Fix: squeeze() in tools/build-units.mjs, or take the squeeze line out of the lesson's index.html`); return b; };
export function squeeze(s, name = 'script') {
  const ast = treeOf(s, name), keep = ast.comments.map(c => [c.start, c.end]);
  (function walk(n) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(walk); if (LITERAL.has(n.type)) keep.push([n.start, n.end]); for (const k in n) if (!PLACE.has(k) && k !== 'extra') walk(n[k]); })(ast.program);
  keep.sort((a, b) => a[0] - b[0]); let out = '', at = 0;
  const code = end => { out += s.slice(at, end).replace(/[ \t]+/g, (m, i) => mayGo(s[at + i - 1] ?? '\n', s[at + i + m.length] ?? '\n') ? '' : ' '); };
  for (const [a, b] of keep) { if (a < at) continue; code(a); out += s.slice(a, b); at = b; }
  code(s.length); return sameTree(s, out, name);
}
/* the comments still in a page's scripts and styles, by source */
const CODE = /<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/gi, isJs = attrs => !/\bsrc=/.test(attrs.replace(/data-src=/g, '')) && !/\btype="(?!text\/javascript|module)/.test(attrs);
export const commentsLeft = html => { const out = []; for (const m of html.replace(/^<!DOCTYPE[^>]*>\s*<!--[\s\S]*?-->/i, '').matchAll(CODE)) { const css = /^style$/i.test(m[1]); if (!css && !isJs(m[2])) continue;
  const name = (/data-src="([^"]+)"/.exec(m[2]) || [, 'an inline ' + m[1]])[1], n = css ? stripCss(m[3]) !== m[3] && cssNotes(m[3]).length : jsNotes(m[3], name).length; if (n) out.push(`${name} ×${n}`); } return out; };

/* the tags of an HTML <head> (or a fragment), in order: external and inline scripts, stylesheet links, <style>, <title> */
function headTags(html) {
  const head = (/<head[^>]*>([\s\S]*?)<\/head>/i.exec(html) || [, html])[1], out = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>|<link\b([^>]*)>|<style\b([^>]*)>([\s\S]*?)<\/style>|<title>([\s\S]*?)<\/title>/gi;
  let m;
  while ((m = re.exec(head))) {
    if (m[6] !== undefined) out.push({ kind: 'title', text: m[6] });
    else if (m[3] !== undefined) { const href = (/\bhref="([^"]+)"/.exec(m[3]) || [])[1], relx = (/\brel="([^"]+)"/.exec(m[3]) || [])[1]; out.push({ kind: 'link', href, rel: relx }); }
    else if (m[4] !== undefined) out.push({ kind: 'style', text: m[5] });
    else { const src = (/\bsrc="([^"]+)"/.exec(m[1]) || [])[1]; out.push(src ? { kind: 'script', src } : { kind: 'inline', text: m[2] }); }
  }
  return out;
}
/* JetLessonPaths.loadRuntime('a', 'b'); JetLessonPaths.loadUnit('x') in an inline script -> the files, in order */
function resolverCalls(text) {
  const files = [];
  const re = /JetLessonPaths\.(loadRuntime|loadUnit)\(([^)]*)\)/g; let m;
  while ((m = re.exec(text))) for (const a of m[2].matchAll(/'([^']+)'|"([^"]+)"/g)) files.push((m[1] === 'loadRuntime' ? LESSON_RUNTIME : '') + (a[1] || a[2]));
  const rest = text.replace(re, '').replace(/[;\s]/g, '');
  return { files, rest };
}

/* the unit's lesson voice, read without running it in a page: voice.js sets window.LESSON_VOICE */
function voiceOf(dir) {
  const f = join(ROOT, dir, 'voice.js'); if (!existsSync(f)) return null;
  const ctx = { window: {} }; vm.runInNewContext(readFileSync(f, 'utf8'), ctx, { filename: rel(f) });
  const v = ctx.window.LESSON_VOICE; if (!v || !v.clips) throw new Error(`${dir}voice.js: no window.LESSON_VOICE.clips`);
  return JSON.stringify({ mime: v.mime, clips: v.clips });
}

/* the module the unit belongs to, and the concept it deepens (kit/course: the unit id is the concept id where one exists) */
function moduleOf(dir, id) {
  const Course = require(join(ROOT, 'kit/course/course.js'));   // CommonJS: JetCourse in node
  const folder = dir.replace(/\/lessons\/.*$/, '');
  const pg = Course.SEQUENCE.map(k => Course.page(k)).find(p => p.folder === folder);
  if (!pg) throw new Error(`${dir}: no course page with folder ${folder} (kit/course PAGES)`);
  /* the unit-to-concept contract (Back goes to modules/NN-x/index.html#c=<concept>, §13): window.LESSON.concept in the
     unit's lesson.js when it says one; else the unit id, when that is a concept of the unit's module (m1, f1, t1, c1);
     else none, and Back goes to the module's top. A concept that is named but unknown or in another module fails the build. */
  const lj = existsSync(join(ROOT, dir, 'lesson.js')) ? readFileSync(join(ROOT, dir, 'lesson.js'), 'utf8') : '';
  const named = (/^\s*concept\s*:\s*['"]([a-z0-9-]+)['"]/m.exec(lj) || [])[1];
  const c = Course.concept(named || id);
  if (named && !(c && c.module === pg.id)) throw new Error(`${dir}lesson.js: concept '${named}' is not a concept of module ${pg.id} (kit/course/concepts.js)`);
  const concept = c && c.module === pg.id ? { id: c.id, name: c.name } : null;
  return { key: pg.id, short: pg.short, concept };
}

/* fonts: @font-face rules with data: URLs, and what they cover */
function fonts() {
  const meta = JSON.parse(read(FONTS + 'fonts.json', 'fonts'));
  const css = meta.faces.map(f => `@font-face{font-family:"${f.family}";font-style:${f.style};font-weight:${f.weight};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(join(ROOT, FONTS, f.file)).toString('base64')}) format("woff2")}`).join('\n');
  const cover = new Set();
  meta.faces.forEach(f => f.cover.forEach(r => { if (Array.isArray(r)) { for (let u = r[0]; u <= r[1]; u++) cover.add(u); } else cover.add(r); }));
  for (const ch of meta.fallback || '') cover.add(ch.codePointAt(0));
  return { css, cover, files: meta.faces.map(f => FONTS + f.file).concat(FONTS + 'fonts.json') };
}

export function buildUnit(dir) {
  dir = dir.replace(/\/?$/, '/');
  const id = unitName(dir), out = outOf(dir), outDir = posix.dirname(out);
  const idx = read(dir + 'index.html', dir), watch = existsSync(join(ROOT, dir, 'watch.html')) ? read(dir + 'watch.html', dir) : '';
  const used = [], seen = new Set(), assets = [];
  const asset = (name, text) => { assets.push({ name, bytes: Buffer.byteLength(text) }); return text; };
  const code = wantsSqueeze(idx) ? (s, name) => squeeze(stripJs(s, name), name) : stripJs;
  const js = (p, from) => { const r = rel(resolve(ROOT, p)); if (seen.has(r)) return ''; seen.add(r); used.push(r); return `<script data-src="${r}">\n${asset(r, safeJs(code(read(r, from), r)).replace(/\s+$/, ''))}\n</script>`; };
  const css = (p, from) => { const r = rel(resolve(ROOT, p)); if (seen.has(r)) return ''; seen.add(r); used.push(r); return `<style data-src="${r}">\n${asset(r, safeCss(stripCss(read(r, from))).replace(/\s+$/, ''))}\n</style>`; };
  const fromDir = (p, base) => rel(resolve(ROOT, base, p));
  let title = `${id} · unit`;
  const head = [];
  const take = (tags, base, label) => {
    for (const t of tags) {
      if (t.kind === 'title') { if (label === 'index') title = t.text; continue; }
      if (t.kind === 'link') {
        if (!t.href || /^https?:/.test(t.href) || t.rel !== 'stylesheet') continue;   // preconnects and CDN fonts: the faces are embedded
        head.push(css(fromDir(t.href, base), `${dir}${label}.html`)); if (/tokens\.css$/.test(t.href)) head.push(css(LESSON_RUNTIME + 'player.css', label)); continue;
      }
      if (t.kind === 'style') { head.push(`<style data-src="${dir}${label}.html">${asset(`${dir}${label}.html <style>`, stripCss(t.text))}</style>`); continue; }
      if (t.kind === 'script') {
        if (/kit\/lesson\/paths\.js$/.test(t.src)) continue;   // the resolver is dropped; JetLessonPaths below is static
        if (/(^|\/)voice\.js$/.test(t.src)) continue;            // embedded as JSON (voiceOf)
        if (/^https?:/.test(t.src)) throw new Error(`${dir}${label}.html: a unit page loads nothing from a CDN (${t.src})`);
        head.push(js(fromDir(t.src, base), `${dir}${label}.html`)); continue;
      }
      if (t.kind === 'inline') {
        const { files, rest } = resolverCalls(t.text);
        if (files.length) { files.forEach(f => head.push(/\.css$/.test(f) ? css(f, label) : js(f, label))); if (rest) throw new Error(`${dir}${label}.html: an inline script mixes JetLessonPaths loads with other code: ${t.text.trim().slice(0, 80)}`); continue; }
        head.push(`<script data-src="${dir}${label}.html">${asset(`${dir}${label}.html <script>`, safeJs(code(t.text, `${dir}${label}.html <script>`)))}</script>`);
      }
    }
  };
  take(headTags(idx), dir, 'index');
  if (watch) take(headTags(watch), dir, 'watch');
  /* the course scripts and the theme, the shell's stylesheet after player.css */
  const courseTags = COURSE.map(f => js(f, 'course'));
  const shellCss = css(LESSON_RUNTIME + SHELL.css, 'shell');
  /* the body: the authored page's markup and script, its <main> renamed (the page's own <main> holds the stage and sheet) */
  let bodyHtml = (/<body[^>]*>([\s\S]*?)<\/body>/i.exec(idx) || [, ''])[1];
  bodyHtml = bodyHtml.replace(/<a class="skip"[^>]*>[\s\S]*?<\/a>\s*/, '')
    .replace(/<main\b([^>]*)>/, '<div$1>').replace(/<\/main>(?![\s\S]*<\/main>)/, '</div>')
    .replace(/\bdata-unit-href="([^"]+)"/g, (m, a) => `href="${posix.relative(outDir, a) || '.'}" ${m}`)
    .replace(/\bhref="watch\.html"/g, 'href="#watch"');
  bodyHtml = bodyHtml.replace(CODE, (m, tag, attrs, text) => /^style$/i.test(tag) ? `<${tag}${attrs}>${stripCss(text)}</${tag}>` : isJs(attrs) ? `<${tag}${attrs}>${code(text, `${dir}index.html <body> script`)}</${tag}>` : m);
  asset(`${dir}index.html <body>`, bodyHtml);
  const mod = moduleOf(dir, id), voice = voiceOf(dir);
  const unit = { id, title: (/<h1>[\s\S]*?·\s*([^<]+)<\/h1>/.exec(idx) || [, title])[1].trim(), path: out,
    module: { key: mod.key, short: mod.short, href: `../index.html${mod.concept ? '#c=' + mod.concept.id : ''}` },
    concept: mod.concept, hub: posix.relative(outDir, 'index.html'),
    skills: arr(idx, 'SKILLS', dir, true), pre: arr(idx, 'PRE', dir), deep: arr(idx, 'DEEP', dir), voice: !!voice };
  const F = fonts();
  /* the unit address resolver, static: the build wrote every link (kit/lesson/paths.js is not in a built page) */
  const shim = `<script data-src="tools/build-units.mjs">
window.JetLessonPaths = Object.freeze({ UNIT_BASE: new URL('${posix.relative(outDir, '.') || '.'}/', location.href).href, href: a => new URL(a, new URL('${posix.relative(outDir, '.') || '.'}/', location.href)).href, links: () => {} });
window.JET_UNIT = ${JSON.stringify(unit)};</script>`;
  const html = `<!DOCTYPE html>
<!-- built by tools/build-units.mjs from ${dir} (index.html, watch.html${voice ? ', voice.js' : ''}); inlined: ${used.join(', ')}, ${F.files.join(', ')}. Edit the sources, not this file. -->
<html lang="en">
<head>
${PREPAINT}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>${title}</title>
<style data-src="${FONTS}">${asset('fonts (kit/fonts, embedded)', F.css)}</style>
${shim}
${courseTags.join('\n')}
${head.filter(Boolean).join('\n')}
${shellCss}
</head>
<body>
${bodyHtml.trim()}
${js(LESSON_RUNTIME + SHELL.js, 'shell')}
${voice ? `<script type="application/json" id="u-voice">${asset(`${dir}voice.js (voice, embedded)`, voice.replace(/</g, '\\u003c'))}</script>` : ''}
</body>
</html>
`;
  return { id, dir, out, html, used, assets, cover: F.cover, fontFiles: F.files, voice: !!voice };
}
/* the unit's skill lists (SKILLS, PRE, DEEP), read from its page's script: each a plain list of quoted ids. A unit must have
   SKILLS; PRE and DEEP may be absent. A list that is there but cannot be read fails the build: an empty one would publish a
   unit that shows no skills and can never be finished. */
export function arr(html, name, where, need) {
  const bad = why => { throw new Error(`UNIT_LIST_UNREADABLE ${where}index.html: ${name} ${why}. Fix: write it as a plain list, const ${name} = ['x1.first', 'x1.second'];`); };
  const at = new RegExp(`\\b${name}\\s*=(?!=)\\s*`).exec(html);
  if (!at) return need ? bad('is missing') : [];
  const m = /^\[[^\]]*\]/.exec(html.slice(at.index + at[0].length)); let v = null;
  if (m) try { v = JSON.parse(m[0].replace(/'/g, '"')); } catch (e) { v = null; }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'string' && x.trim())) return bad('cannot be read');
  if (need && !v.length) return bad('is empty');
  return v;
}

/* ---------- checks ---------- */
const fmtB = n => n >= 1e6 ? (n / 1e6).toFixed(2) + ' MB' : (n / 1e3).toFixed(0) + ' kB';
export function checkBudget(name, html, assets, budget = BUDGET) {
  const size = Buffer.byteLength(html);
  if (size <= budget) return null;
  const top = [...assets].sort((a, b) => b.bytes - a.bytes).slice(0, 5).map(a => `${a.name} ${fmtB(a.bytes)}`).join(', ');
  return `UNIT_OVER_BUDGET ${name}: ${fmtB(size)} (${size} bytes) is over the ${fmtB(budget)} budget. Largest assets: ${top}. Fix: trim the Watch's voice or the unit's pictures, or ask the conductor to change the budget`;
}
/* the page's text: every character outside the embedded fonts and voice (comments included: a glyph in a comment costs nothing) */
export function checkGlyphs(name, html, cover) {
  const text = html.replace(/url\(data:font\/woff2;base64,[^)]*\)/g, '').replace(/<script type="application\/json" id="u-voice">[\s\S]*?<\/script>/, '');
  const miss = new Map();
  for (const ch of text) { const u = ch.codePointAt(0); if (u < 0x20 || u === 0x7f || (u >= 0x80 && u < 0xa0)) continue; if (u >= 0xd800 && u <= 0xdfff) continue; if (!cover.has(u) && !/\s/.test(ch)) miss.set(ch, (miss.get(ch) || 0) + 1); }
  if (!miss.size) return null;
  return `UNIT_GLYPH_MISSING ${name}: ${[...miss].map(([c, n]) => `"${c}" U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')} ×${n}`).join(', ')} not in the embedded fonts. Fix: add the character to tools/fonts/subset.py EXTRA and run it (or list it under "fallback" in kit/fonts/fonts.json if no face has it)`;
}
export function checkRuntime(name, html) {
  const i = html.indexOf('runtime=');
  return i < 0 ? null : `UNIT_RUNTIME_OVERRIDE ${name}: contains "runtime=" (…${html.slice(Math.max(0, i - 40), i + 30).replace(/\s+/g, ' ')}…). A published unit page never takes a runtime override. Fix: remove it from the unit's sources`;
}
export function registry() { return JSON.parse(readFileSync(join(ROOT, 'tools/pages.json'), 'utf8')); }
export function checkRegistered(out, reg = registry()) {
  return (reg.units || []).some(u => u.out === out) ? null : `UNIT_NOT_REGISTERED ${out}: no entry in tools/pages.json "units". To publish it: add { "unit": "<id>", "src": "<unit folder>", "out": "${out}", "hash": {} } and run node tools/page-hash.mjs ${out}`;
}
export const allUnits = () => moduleUnits();

function sizeReport(b) {
  const total = Buffer.byteLength(b.html);
  console.log(`${b.out}: ${fmtB(total)} (${total} bytes), budget ${fmtB(BUDGET)}, ${(100 * total / BUDGET).toFixed(0)} %`);
  [...b.assets].sort((x, y) => y.bytes - x.bytes).forEach(a => console.log(`  ${fmtB(a.bytes).padStart(8)}  ${a.name}`));
}

export function run(argv) {
  const check = argv.includes('--check'), size = argv.includes('--size');
  const names = argv.filter(a => !a.startsWith('--'));
  const dirs = allUnits().filter(d => !names.length || names.includes(unitName(d)));
  if (names.length && dirs.length !== names.length) { console.log(`UNIT_UNKNOWN: ${names.filter(n => !dirs.some(d => unitName(d) === n)).join(', ')} (units: ${allUnits().map(unitName).join(', ')})`); return 2; }
  let bad = 0; const reg = registry();
  for (const d of dirs) {
    let b;
    try { b = buildUnit(d); } catch (e) { bad++; console.log(`FAIL   ${d}: ${e.message}`); continue; }
    if (size) { sizeReport(b); continue; }
    const unreg = checkRegistered(b.out, reg);
    if (unreg && check) { console.log(`NOTE   ${unreg} (not checked)`); continue; }
    if (unreg) console.log(`NOTE   ${unreg}`);
    const problems = [checkBudget(b.out, b.html, b.assets), checkGlyphs(b.out, b.html, b.cover), checkRuntime(b.out, b.html)].filter(Boolean);
    const file = join(ROOT, b.out), cur = existsSync(file) ? readFileSync(file, 'utf8') : null;
    if (check) {
      if (cur !== b.html) problems.unshift(`STALE  ${b.out} (rebuild: node tools/build-units.mjs ${b.id})`);
      else if (cur && cur.includes('runtime=')) problems.push(checkRuntime(b.out, cur));
    } else if (!problems.some(p => /^UNIT_(OVER_BUDGET|GLYPH|RUNTIME)/.test(p))) {
      mkdirSync(dirname(file), { recursive: true });
      if (cur !== b.html) writeFileSync(file, b.html);
    }
    if (problems.length) { bad++; problems.forEach(p => console.log(`FAIL   ${p}`)); }
    else console.log(`${check ? 'ok    ' : cur === b.html ? 'same  ' : 'built '} ${b.out}  ${fmtB(Buffer.byteLength(b.html))} of ${fmtB(BUDGET)}${b.voice ? '' : ' (no recorded voice)'}`);
  }
  /* a built page whose unit folder is gone */
  for (const m of existsSync(join(ROOT, 'modules')) ? readdirSync(join(ROOT, 'modules')) : []) {
    const u = join(ROOT, 'modules', m, 'units'); if (!existsSync(u)) continue;
    for (const f of readdirSync(u)) if (f.endsWith('.html') && !allUnits().some(d => outOf(d) === `modules/${m}/units/${f}`)) { bad++; console.log(`FAIL   UNIT_ORPHAN modules/${m}/units/${f}: no unit folder modules/${m}/lessons/${f.replace(/\.html$/, '')}/. Fix: delete the page`); }
  }
  /* the Review page's two lists, from every lesson's review.json (tools/build-review.mjs) */
  if (!size && runReview(check ? ['--check'] : [])) bad++;
  /* any built units/*.html with "runtime=" fails, whatever built it */
  if (!size) console.log(bad ? `unit pages: ${bad} failed` : `unit pages: ${dirs.length} ${check ? 'current' : 'built'}, 0 failed`);
  return bad ? 1 : 0;
}

function selfTest() {
  let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL  ' + m); } };
  const assets = [{ name: 'voice', bytes: 1500 }, { name: 'player.js', bytes: 400 }];
  const over = checkBudget('modules/00-x/units/a.html', 'x'.repeat(2100), assets, 2000);
  ok(over && /UNIT_OVER_BUDGET/.test(over) && /2100 bytes/.test(over) && /voice/.test(over) && /budget/.test(over), 'over budget: names the page, its size, the budget and the largest assets');
  ok(checkBudget('a', 'x'.repeat(10), assets, 2000) === null, 'under budget passes');
  ok(/UNIT_RUNTIME_OVERRIDE/.test(checkRuntime('a', '<script>location.search.includes("runtime=")</script>') || ''), 'a page with runtime= fails');
  ok(checkRuntime('a', '<p>runtime</p>') === null, 'a page without runtime= passes');
  const cover = new Set([...'abc '].map(c => c.codePointAt(0)));
  ok(/UNIT_GLYPH_MISSING.*"Ω"/.test(checkGlyphs('a', 'abc Ω', cover) || ''), 'a character no face covers fails, named');
  ok(checkGlyphs('a', 'abc url(data:font/woff2;base64,ΩΩ)', cover) === null, 'font data is not page text');
  ok(/UNIT_NOT_REGISTERED/.test(checkRegistered('modules/00-x/units/a.html', { units: [] }) || ''), 'an unregistered unit page is reported');
  ok(checkRegistered('o', { units: [{ out: 'o' }] }) === null, 'a registered unit page is not');
  const tags = headTags('<head><title>T</title><link rel="preconnect" href="https://x"><script src="a.js"></script><script>JetLessonPaths.loadRuntime(\'player.js\', \'x.css\'); JetLessonPaths.loadUnit(\'docs/y.js\');</script></head>');
  ok(tags.length === 4 && tags[2].src === 'a.js', 'head tags in order');
  const rc = resolverCalls(tags[3].text);
  ok(rc.files.join() === [LESSON_RUNTIME + 'player.js', LESSON_RUNTIME + 'x.css', 'docs/y.js'].join() && !rc.rest, 'resolver loads become the runtime and unit files they name');
  const list = (h, n, need) => { try { return arr(h, n, 'modules/00-x/lessons/a/', need).join(); } catch (e) { return e.message; } };
  ok(list("const PRE = ['f1.a'], SKILLS = ['a.b', 'a.c'];", 'SKILLS', true) === 'a.b,a.c' && list("const PRE = ['f1.a'], SKILLS = ['a.b'];", 'PRE') === 'f1.a', 'skill lists are read');
  ok(list("const SKILLS = ['a.b'];", 'DEEP') === '', 'a unit without PRE or DEEP builds');
  for (const [h, why] of [["const SKILLS = ['a.b', 'a.c',];", 'cannot be read'], ['const SKILLS = IDS.slice(1);', 'cannot be read'], ["const SKILLS = ['a.b', 7];", 'cannot be read'], ['const SKILLS = [];', 'is empty'], ['const OTHER = 1;', 'is missing']])
    ok(new RegExp(`UNIT_LIST_UNREADABLE modules/00-x/lessons/a/index\\.html: SKILLS ${why}`).test(list(h, 'SKILLS', true)), `a SKILLS list that ${why} fails the build, named: ${h}`);
  ok(/UNIT_LIST_UNREADABLE.*PRE cannot be read/.test(list('const PRE = [f1.a];', 'PRE')), 'an unreadable PRE fails the build');
  /* comments: gone, and nothing else is. Everything here that looks like a comment and is not one stays */
  const J = (src, want, m) => { let got; try { got = stripJs(src); } catch (e) { got = e.message; } ok(got === want, `${m}: ${JSON.stringify(got)}`); };
  J('const a = 1; // one\n/* two\n   lines */\nlet b = 2; /* x */ let c = 3;', 'const a = 1;\n\n\nlet b = 2;  let c = 3;', 'script comments go, line breaks stay');
  J("f('http://a/*b*/', \"//c\", `//d ${ x /* in */ + 1 } /*e*/\n  // f`);", "f('http://a/*b*/', \"//c\", `//d ${ x  + 1 } /*e*/\n  // f`);", 'strings and templates stay, a comment inside ${} goes');
  J('const r = /[/*]\\/\\/ */g, q = a / b / /* c */ d; x = y++ / 2; // z / 3', 'const r = /[/*]\\/\\/ */g, q = a / b /  d; x = y++ / 2;', 'regex literals and divisions stay');
  J('function f() { return /* a\nb */ 1; }', 'function f() { return\n 1; }', 'a comment with a line break still breaks the line (return ends there)');
  for (const [c, n] of [['\u2028', 'U+2028'], ['\u2029', 'U+2029'], ['\r', 'a lone CR'], ['\r\n', 'CR LF']]) J(`function f() { return /* a${c}b */ 1; }`, 'function f() { return\n 1; }', `${n} in a comment is one line break too`);
  ok(/UNIT_NO_PARSER.*babelParse/.test((() => { try { parserFrom({ parse() {} }); return ''; } catch (e) { return e.message; } })()), 'a Playwright without babelParse is named as the cause, not our script');
  J('a/**/in/**/b', 'a in b', 'two words never join');
  J('/*! kept */ /* (c) SIL Open Font License */ /* Copyright 2026 X */ /* gone */ a;', '/*! kept */ /* (c) SIL Open Font License */ /* Copyright 2026 X */  a;', 'licence and copyright notices stay');
  ok((() => { try { stripJs('let = = 1;', 'x.js'); return false; } catch (e) { return /x\.js/.test(e.message); } })(), 'a script that does not parse fails the build, named');
  const C = (src, want, m) => { let got; try { got = stripCss(src); } catch (e) { got = e.message; } ok(got === want, `${m}: ${JSON.stringify(got)}`); };
  C('/* a */\n.b{color:red} /* c\n d */\n.e/* f */.g{margin:1px/**/2px}', '\n.b{color:red}\n\n.e/**/.g{margin:1px/**/2px}', 'style comments go; between two tokens an empty one stays, so .e.g and 1px 2px mean the same');
  C('.a{background:url(http://x/*y*/z.png);content:"/* s */ \\" /* t */"} .b{background:url( "p/*q*/" )}', '.a{background:url(http://x/*y*/z.png);content:"/* s */ \\" /* t */"} .b{background:url( "p/*q*/" )}', 'strings and url() stay');
  C('.a{b:1} /*! kept */ /* never closed', '.a{b:1} /*! kept */', 'a notice stays; an open comment runs to the end');
  const page = '<style data-src="a.css">/* a */b{c:1}</style><!-- built by x -->\n<script data-src="a.js">/* b */d();</script><script type="application/json">{"k":"/* v */"}</script>';
  ok(commentsLeft(page).length === 2 && commentsLeft(page.replace('/* a */', '').replace('/* b */', '')).length === 0, 'a page that still has comments is found, named by its source; data is not code');
  /* spaces: gone between tokens, kept wherever they mean something; a planted change of meaning fails the build */
  const S = (src, want, m) => { let got; try { got = squeeze(src); } catch (e) { got = e.message; } ok(got === want, `${m}: ${JSON.stringify(got)}`); };
  S('const a = 1,  b = { c : [ 2, 3 ] };\n\tif ( a ) {\n    f( a , b );\n  }', 'const a=1,b={c:[2,3]};\nif(a){\nf(a,b);\n}', 'spaces between tokens go, line breaks stay');
  S("f( 'a  b', \"c  d\", `e  ${ x + 1 }  f\n   g`, /h  [ / ]  i/g );", "f('a  b',\"c  d\",`e  ${x+1}  f\n   g`, /h  [ / ]  i/g);", 'strings, templates and regex literals stay (and a space beside a slash)');
  S('x = a + +b - -c + ++d - --e; y = a / /b/.c; z = 1 .toFixed( 2 ); w = a < !b; v = typeof a in b;', 'x=a+ +b- -c+ ++d- --e;y=a / /b/.c;z=1 .toFixed(2);w=a< !b;v=typeof a in b;', 'a space that keeps two tokens apart stays');
  S('function f() {\n  return\n  1;\n}\nlet β = 2, c = β  in  d;', 'function f(){\nreturn\n1;\n}\nlet β=2,c=β in d;', 'return at the end of a line still ends there; letters outside ASCII are words');
  S('/*! a  b */ f( );', '/*! a  b */ f();', 'a kept notice stays as it is');
  for (const [a, b] of [['x = a + +b;', 'x=a++b;'], ['x = a - -b;', 'x=a-b;'], ["f('a  b');", "f('a b');"], ['f(`a  b`);', 'f(`a b`);'], ['(a, b);', '(a,c);'], ['return_ = 1\n+b', 'return_=1;+b']]) ok(/UNIT_SQUEEZE_CHANGED p\.js|p\.js: the script does not parse/.test((() => { try { sameTree(a, b, 'p.js'); return ''; } catch (e) { return e.message; } })()), `a changed meaning fails the build, named: ${a} -> ${b}`);
  const ask = '<meta name="build" content="squeeze">';
  ok(wantsSqueeze(`<head>${ask}</head><body></body>`) && !wantsSqueeze('<head></head><body></body>') && !wantsSqueeze(`<head><!-- ${ask} --></head>`) && !wantsSqueeze(`<head></head><body>${ask}</body>`), 'only the line in the head asks for it');
  /* every unit on disk builds, and the built m1 has its parts */
  for (const d of allUnits()) { let b = null; try { b = buildUnit(d); } catch (e) { console.log('     ' + e.message); }
    ok(b && !b.html.includes('kit/lesson/paths.js"') && !/fonts\.googleapis/.test(b.html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '')) && b.html.indexOf(PREPAINT) < b.html.indexOf('<meta'), `${d}: builds, no resolver, no CDN fonts, pre-paint first`);
    const left = b ? commentsLeft(b.html) : ['no page']; ok(!left.length, `${d}: no comments in its scripts and styles (${left.join(', ')})`);
    ok(b && b.html.startsWith('<!DOCTYPE html>\n<!-- built by tools/build-units.mjs from ') && b.used.every(f => b.html.includes(`data-src="${f}"`)), `${d}: keeps its "built by" line and every data-src label`); }
  console.log(`build-units self-test: ${pass} passed, ${fail} failed`);
  return fail ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  process.exitCode = argv.includes('--self-test') ? selfTest() : run(argv);
}
