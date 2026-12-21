#!/usr/bin/env node
/* Jet Engine Academy · QA harness (plan step 8). Reads the page registry (tools/pages.json, <page>/page.json).

   node tools/qa/qa.mjs fetch-vendor                     fill tools/qa/vendor-cache from the exact CDN URLs pages use
   node tools/qa/qa.mjs capture  --page <id|all>         SwiftShader baselines -> <root>/swiftshader/<branch>/<sha>/ + manifest
   node tools/qa/qa.mjs tier1    --page <id|all> [--against <branch>/<sha>] [--skip-live]
   node tools/qa/qa.mjs probe    --page <id|all>         loop probe only (live time)
   node tools/qa/qa.mjs probe-proof                      loop probe on the fixtures and on module 07 before/after a5d3627
   node tools/qa/qa.mjs sweep    --page <id|all>         inventory sweep only
   node tools/qa/qa.mjs repeat   --page <id> [--view v,..] [--vp desktop] [--scheme light] [--n 3] [--out dir] [--eval js]   shoot a view N times, diff against the first
   node tools/qa/qa.mjs status [--branch <b>]            write tools/qa/STATUS.md from the latest reports (of branch b)
   node tools/qa/qa.mjs archive  --kit <version> [--set <branch>/<sha>]   tar a baseline set into the archive root
   node tools/qa/qa.mjs tier2    --page <id|all>         headed, real GPU, 3D pages only (conductor; opens windows)
   node tools/qa/qa.mjs lessons  --unit <id|all> [--viewport 390|1280]   lesson units: check.mjs, goldens, cues, unit page (tools/qa/lessons.mjs)
   node tools/qa/qa.mjs journey  [--viewport 390|1280]   the golden journey (tools/qa/golden-journey.mjs), at both viewports unless one is named
   --as <branch> (any command): file sets and reports under <branch> at the merge base; refuses unless tools/qa is
   committed and nothing outside it differs or is untracked (README, "Commands")

   <id> is the page folder's last segment (knowledge-tree, 07-heat-transfer-and-cooling, workbench), a unique prefix
   of it (07, work), or the folder itself. Lesson pages (tools/qa/lessons.json) have ids lesson-*; --page lessons
   picks them all. Settings: tools/qa/config.json. README: tools/qa/README.md. */
/* the npm packages (playwright, pngjs, pixelmatch) are imported when a command needs the browser (launch), so a
   missing install reports QA_NO_BROWSER with the fix instead of crashing at import, and status/archive run without it */
let chromium = null, PNG = null, pixelmatch = null;
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ROOT, readRegistry, registeredPages, readPageJson } from '../registry.mjs';
import { NO_BROWSER_EXIT, noBrowserLine } from './lib/no-browser.mjs';

const QA = path.dirname(fileURLToPath(import.meta.url));
const CFG = JSON.parse(fs.readFileSync(path.join(QA, 'config.json'), 'utf8'));
const CLOCK_SRC = fs.readFileSync(path.join(QA, 'lib/clock.cjs'), 'utf8');
const PROBE_SRC = fs.readFileSync(path.join(QA, 'lib/probe.cjs'), 'utf8');
const VENDOR = path.join(QA, 'vendor-cache');
const LOOP_BASELINE = path.join(QA, 'loop-baseline.json');
const FRAME_BASELINE = path.join(QA, 'frame-baseline.json');
const sha256 = b => createHash('sha256').update(b).digest('hex');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const median = a => { const s = a.filter(x => x != null).sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };

/* ---------- args ---------- */
const [CMD, ...rest] = process.argv.slice(2);
const ARG = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith('--')) { const k = rest[i].slice(2); ARG[k] = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : true; }

/* ---------- git ---------- */
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim();
function gitInfo() {
  const dirty = git('status', '--porcelain', '--untracked-files=no').split('\n').filter(Boolean);
  const head = git('rev-parse', 'HEAD');
  /* harness: the commit whose tools/qa ran (every report records it) */
  const g = { branch: git('rev-parse', '--abbrev-ref', 'HEAD'), sha: head, harness: head, dirty: dirty.length > 0, dirtyFiles: dirty.slice(0, 20) };
  /* --as <branch> (every command that files a set or report goes through here: capture, tier1, probe, probe-proof,
     tier2, archive; the dispatcher also checks it before any command starts): file baselines and reports under <branch> at the commit this checkout
     branched from (its merge base with origin/<branch>). Allowed only when the pages are exactly that commit's and
     the harness is exactly HEAD's: tools/qa has no uncommitted or untracked change, and outside tools/qa nothing
     differs from the merge base and nothing is untracked. The merge base keeps the label right when origin/<branch>
     moves during a run. */
  if (ARG.as && ARG.as !== true) {
    const as = String(ARG.as), lines = s => s.split('\n').filter(Boolean), list = a => `${a.slice(0, 5).join(', ')}${a.length > 5 ? ', ...' : ''}`;
    const qaDirty = lines(git('status', '--porcelain', '--', 'tools/qa'));
    if (qaDirty.length) throw new Error(`--as ${as}: tools/qa has uncommitted changes (${list(qaDirty.map(l => l.replace(/^\s*\S+\s+/, '')))}): commit them, so the reports name the harness that ran`);
    const untracked = lines(git('ls-files', '--others', '--exclude-standard', '--', '.', ':(exclude)tools/qa'));
    if (untracked.length) throw new Error(`--as ${as}: untracked files outside tools/qa (${list(untracked)}), so the pages may not be ${as}'s`);
    const ref = `origin/${as}`, target = git('merge-base', 'HEAD', ref);
    const differ = lines(git('diff', '--name-only', target, '--', '.', ':(exclude)tools/qa'));
    if (differ.length) throw new Error(`--as ${as}: this checkout differs from ${ref} at ${target.slice(0, 10)} outside tools/qa (${list(differ)}), so its pages are not ${as}'s`);
    return { ...g, branch: as, sha: target, dirty: false, dirtyFiles: [] };
  }
  return g;
}

/* ---------- pages ---------- */
/* lesson pages (tools/qa/lessons.json): not page folders, so `folder` is the page file's repo path */
export function loadLessonPages() {
  const L = JSON.parse(fs.readFileSync(path.join(QA, 'lessons.json'), 'utf8'));
  return L.pages.map(l => {
    const dir = L.paths[l.at];
    if (!dir) throw new Error(`tools/qa/lessons.json: ${l.id} names path "${l.at}", which is not in "paths"`);
    const entry = `${dir.replace(/\/+$/, '')}/${l.file}`;
    if (!fs.existsSync(path.join(ROOT, entry))) throw new Error(`tools/qa/lessons.json: ${l.id}: ${entry} does not exist (re-point "paths.${l.at}")`);
    const views = Object.fromEntries(Object.entries(l.views).map(([k, h]) => [k, { id: k, hash: h, name: k }]));
    return { id: l.id, folder: entry, name: l.name, entry, legacy: false, lesson: true, cdn: [], is3d: false, q: l.qa || {},
      routes: Object.values(views).map(v => ({ id: v.id, hash: v.hash })), views };
  });
}
export function loadPages() {
  return [...loadFolderPages(), ...loadLessonPages()];
}
function loadFolderPages() {
  return registeredPages(readRegistry()).map(folder => {
    const pj = readPageJson(ROOT, folder), q = pj.qa || {};
    const routes = pj.routes || [];
    const byId = Object.fromEntries(routes.map(r => [r.id, r]));
    const view = v => typeof v === 'string' ? { ...(byId[v] || { hash: v }), name: v } : v;
    const views = Object.fromEntries(Object.entries(q.views || { first: { hash: '' } }).map(([k, v]) => [k, view(v)]));
    const cdn = pj.cdn || [];
    return { id: folder.split('/').pop(), folder, name: pj.name, entry: pj.entry, legacy: pj.legacy, cdn, routes, views, q,
      is3d: q.is3d != null ? q.is3d : cdn.some(u => /three@/.test(u)) };
  });
}
function pickPages(sel) {
  const all = loadPages();
  if (!sel || sel === true) throw new Error('--page <id|all> is required');
  if (sel === 'all') return all;
  const picked = String(sel).split(',').filter(Boolean).flatMap(s => {
    if (s === 'lessons') return all.filter(p => p.lesson);
    const exact = all.find(p => p.id === s || p.folder === s.replace(/\/+$/, ''));
    if (exact) return exact;
    const hits = all.filter(p => p.id.startsWith(s));
    if (hits.length !== 1) throw new Error(`--page ${s}: ${hits.length ? 'ambiguous (' + hits.map(h => h.id).join(', ') + ')' : 'no such page'}`);
    return hits[0];
  });
  const out = [...new Map(picked.map(p => [p.id, p])).values()]; /* a page named twice (lessons,lesson-m1) runs once */
  if (!out.length) throw new Error(`--page ${sel}: no pages`);
  return out;
}

/* ---------- static server ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.cjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.csv': 'text/csv', '.woff2': 'font/woff2' };
function serve(root) {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      let f = path.join(root, p);
      if (!f.startsWith(root)) { rsp.writeHead(403); return rsp.end(); }
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      if (!fs.existsSync(f)) { rsp.writeHead(404); return rsp.end('not found'); }
      rsp.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
      fs.createReadStream(f).pipe(rsp);
    }).listen(0, '127.0.0.1', () => { srv.base = `http://127.0.0.1:${srv.address().port}/`; res(srv); });
  });
}

/* ---------- vendor cache (pinned local copies of CDN files; pages keep their CDN URLs) ---------- */
const vkey = u => sha256(u).slice(0, 32);
/* the cache's per-file metadata: <key>.json. index.json is the cache's own list, not a cached file (reading it as one
   crashed every fetch-vendor run after the first) */
const vendorMetaFiles = () => fs.existsSync(VENDOR) ? fs.readdirSync(VENDOR).filter(f => /^[0-9a-f]{32}\.json$/.test(f)) : [];
function vendorGet(url) {
  const meta = path.join(VENDOR, vkey(url) + '.json');
  if (!fs.existsSync(meta)) return null;
  const m = JSON.parse(fs.readFileSync(meta, 'utf8'));
  return { ...m, body: fs.readFileSync(path.join(VENDOR, vkey(url) + '.bin')) };
}
function vendorPut(url, status, contentType, body) {
  fs.mkdirSync(VENDOR, { recursive: true });
  fs.writeFileSync(path.join(VENDOR, vkey(url) + '.bin'), body);
  fs.writeFileSync(path.join(VENDOR, vkey(url) + '.json'), JSON.stringify({ url, status, contentType, sha256: sha256(body), bytes: body.length, fetched: new Date().toISOString() }, null, 1));
}
const isLocal = u => /^http:\/\/127\.0\.0\.1:\d+\//.test(u);
/* every request leaves the machine only in fetch-vendor; tier 1 serves the cache and records misses as errors */
async function routeVendor(ctx, errors) {
  await ctx.route(u => !isLocal(u.href) && /^https?:/.test(u.protocol), async route => {
    const url = route.request().url(), hit = vendorGet(url);
    if (!hit) { errors.push('uncached external request (run fetch-vendor): ' + url); return route.abort('blockedbyclient'); }
    return route.fulfill({ status: hit.status, body: hit.body, headers: { 'content-type': hit.contentType || 'application/octet-stream', 'access-control-allow-origin': '*', 'cache-control': 'no-store' } });
  });
}

/* ---------- browser ---------- */
/* No usable pinned browser is an error with a code, never a pass: the first stderr line is
   "QA_NO_BROWSER: <cause>. Fix: <command>" and the exit code is 3 (README "Browser environment"). */
class NoBrowser extends Error { constructor(cause) { super(noBrowserLine(cause)); this.code = 'QA_NO_BROWSER'; } }
function checkBrowserPin() {
  const pj = path.join(QA, 'node_modules/playwright/package.json');
  if (!fs.existsSync(pj)) throw new NoBrowser(`Playwright is not installed in ${path.relative(ROOT, QA)}/node_modules`);
  const pw = JSON.parse(fs.readFileSync(pj, 'utf8')).version;
  if (pw !== CFG.browser.playwright) throw new NoBrowser(`playwright ${pw} installed, config pins ${CFG.browser.playwright}`);
}
async function launch(tier = 1) {
  checkBrowserPin();
  if (!chromium) {
    try { ({ chromium } = await import('playwright')); ({ PNG } = await import('pngjs')); pixelmatch = (await import('pixelmatch')).default; }
    catch (e) { throw new NoBrowser(`Playwright does not load (${e.message.split('\n')[0]})`); }
  }
  let b;
  try {
    b = tier === 2
      ? await chromium.launch({ headless: false, args: CFG.browser.tier2Args })
      : await chromium.launch({ headless: true, args: CFG.browser.tier1Args });
  } catch (e) {
    const missing = /Executable doesn't exist at (\S+)/.exec(e.message);
    throw new NoBrowser(missing ? `the pinned Chromium build ${CFG.browser.revision} is not installed (no ${missing[1]})` : `Chromium does not start (${e.message.split('\n')[0]})`);
  }
  if (b.version() !== CFG.browser.chromeVersion) { const v = b.version(); await b.close(); throw new NoBrowser(`browser ${v} != pinned ${CFG.browser.chromeVersion}`); }
  return b;
}
/* run before a browser command starts its server or writes a report, so a missing browser stops it at once */
async function browserPreflight(tier = 1) { const b = await launch(tier); await b.close(); }
/* a browser that relaunches itself if it crashed (SwiftShader GPU process under memory pressure) */
async function relaunching(tier = 1) {
  const h = { b: await launch(tier), relaunches: 0 };
  h.newContext = async o => { if (!h.b.isConnected()) { h.relaunches++; console.log('  (browser lost; relaunching)'); h.b = await launch(tier); } return h.b.newContext(o); };
  h.close = () => h.b.close().catch(() => {});
  h.version = () => h.b.version();
  return h;
}
const VP = name => ({ width: CFG.viewports[name][0], height: CFG.viewports[name][1] });

/* opts: vp, scheme, motion ('reduce'|'no-preference'), clock (bool), probe (opts|null), storage (false = throws) */
async function newCtx(browser, opts) {
  const ctx = await browser.newContext({ viewport: VP(opts.vp || 'desktop'), colorScheme: opts.scheme || 'dark', reducedMotion: opts.motion || 'no-preference',
    deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', serviceWorkers: 'block' });
  const errors = [];
  await routeVendor(ctx, errors);
  if (opts.storage === false) await ctx.addInitScript(() => {
    const deny = () => { throw new DOMException('The operation is insecure.', 'SecurityError'); };
    for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { configurable: true, get: deny });
  });
  if (opts.clock) await ctx.addInitScript(`${CLOCK_SRC}\n;installQaClock(window, ${JSON.stringify({ frame: CFG.frameMs, seed: CFG.seed, epoch: Date.parse(CFG.epoch) })});`);
  if (opts.probe) await ctx.addInitScript(`${PROBE_SRC}\n;installLoopProbe(window, ${JSON.stringify(opts.probe)});`);
  return { ctx, errors };
}
function watch(page, errors) {
  page.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errors.push('console: ' + m.text().slice(0, 300)); });
  page.on('pageerror', e => errors.push('pageerror: ' + String(e.message).slice(0, 300)));
  page.on('response', r => { if (r.status() >= 400 && isLocal(r.url()) && !/favicon\.ico$/.test(r.url())) errors.push('http ' + r.status() + ': ' + r.url().replace(/^http:\/\/127\.0\.0\.1:\d+/, '')); });
  page.on('requestfailed', r => { const t = (r.failure() || {}).errorText || ''; if (!/ERR_ABORTED|ERR_BLOCKED_BY_CLIENT/.test(t) && !/favicon\.ico$/.test(r.url())) errors.push('requestfailed: ' + r.url() + ' ' + t); });
}
async function openUrl(ctx, errors, url) {
  const page = await ctx.newPage(); watch(page, errors);
  await page.goto(url, { waitUntil: 'load', timeout: 90000 });
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  return page;
}
async function renderer(page) {
  return page.evaluate(() => { try { const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl'); if (!gl) return 'no-webgl'; const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch (e) { return 'error ' + e.message; } });
}
/* frames stepped before a shot: 3D pages render every frame in SwiftShader (0.2 to 1.5 s a frame), so they step fewer */
const stepsFor = p => p.q.steps || (p.is3d ? CFG.steps3d : CFG.steps);
const step = (page, n) => page.evaluate(n => window.__qaClock.step(n), n);
/* Google Fonts split a face into character-range files (latin, greek, ...). A range file loads only when text that
   needs it is laid out, so text that appears late (a Greek symbol in a panel the last frames opened) starts a load
   after the last wait, and under load the shot catches the fallback face: the text's width moves its row by a
   fraction of a pixel. Force a layout so every needed range has started loading, then wait for them. */
const FONTS_SETTLED = async () => { try { void document.body.getBoundingClientRect(); void document.body.offsetHeight; await document.fonts.ready; } catch (e) {} };
async function settleAssets(page) {
  await page.evaluate(FONTS_SETTLED);
  await page.evaluate(async () => {
    await Promise.all([...document.images].map(i => i.complete ? null : i.decode().catch(() => null)));
  });
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
}
/* runs a view or route expression; window APIs appear only after boot, so a throw is retried after more frames
   (stepped frames under the harness clock, real time otherwise), up to 6 tries */
async function runExpr(page, expr, errors, label, clocked = true) {
  if (!expr) return;
  let last = null;
  for (let i = 0; i < 6; i++) {
    try { await page.evaluate(e => { const v = (0, eval)(e); return v && typeof v.then === 'function' ? true : null; }, expr); return; }
    catch (e) { last = e; if (clocked) await step(page, 10); else await sleep(700); }
  }
  errors.push(`${label}: ${last.message.split('\n')[0]}`);
}

/* ---------- in-page measurements ---------- */
/* a control's key: kind|name|id|href|action. A same-origin absolute href (lesson pages resolve links through
   kit/lesson/paths.js) is stored without the origin, whose port changes every run. */
const INVENTORY_FN = () => {
  const sel = 'button, a[href], input, select, textarea, summary, [role=button], [role=tab], [role=slider], [role=switch], [role=checkbox], [role=radio], [role=menuitem], [tabindex]:not([tabindex="-1"]), [onclick], [data-action], [data-go]';
  const out = [], seen = new Set();
  for (const el of document.querySelectorAll(sel)) {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const name = (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || el.getAttribute('placeholder') || (el.tagName === 'INPUT' && el.type !== 'range' ? '' : '') || el.getAttribute('name') || el.id || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    const kind = el.tagName.toLowerCase() + (el.type ? ':' + el.type : '') + (el.getAttribute('role') ? '[' + el.getAttribute('role') + ']' : '');
    const key = kind + '|' + name + '|' + (el.id || '') + '|' + (el.getAttribute('href') || '').split(location.origin).join('') + '|' + (el.dataset.action || el.dataset.go || '');
    if (seen.has(key)) continue; seen.add(key);
    out.push({ key, kind, name, visible: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden', disabled: !!el.disabled || el.getAttribute('aria-disabled') === 'true' });
  }
  return out;
};
const LAYOUT_FN = ({ minText, minCtl }) => {
  const vis = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
  const label = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '');
  const small = new Map();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement; if (!el || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || el.closest('svg')) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < minText && vis(el)) { const k = label(el) + ' ' + fs + 'px'; small.set(k, (small.get(k) || 0) + 1); }
  }
  const tiny = [];
  for (const el of document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=slider], [role=switch], [role=checkbox], [role=radio]')) {
    if (!vis(el)) continue;
    if (el.tagName === 'A' && el.closest('p, li, td, figcaption, blockquote')) continue; /* inline text links (WCAG 2.5.8 inline exception) */
    const r = el.getBoundingClientRect();
    if (r.width < minCtl || r.height < minCtl) tiny.push(label(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  const sheets = [...document.querySelectorAll('dialog[open], [role=dialog], [aria-modal=true], [class*=sheet]')].filter(vis);
  const top = sheets.filter(s => !sheets.some(o => o !== s && o.contains(s)) && (s.matches('dialog[open], [role=dialog], [aria-modal=true]') || s.getBoundingClientRect().height > 120));
  return { smallText: [...small.entries()].map(([k, n]) => k + (n > 1 ? ' x' + n : '')), smallControls: tiny, openSheets: top.map(label) };
};
async function pngStats(buf) {
  const png = PNG.sync.read(buf); let n = 0, s = 0, s2 = 0;
  for (let i = 0; i < png.data.length; i += 16) { const l = 0.2126 * png.data[i] + 0.7152 * png.data[i + 1] + 0.0722 * png.data[i + 2]; n++; s += l; s2 += l * l; }
  const m = s / n; return { mean: +m.toFixed(1), sd: +Math.sqrt(Math.max(0, s2 / n - m * m)).toFixed(1) };
}
function diffPng(a, b, outFile) {
  const A = PNG.sync.read(a), B = PNG.sync.read(b);
  if (A.width !== B.width || A.height !== B.height) return { pixels: -1, note: `size ${A.width}x${A.height} vs ${B.width}x${B.height}` };
  const D = new PNG({ width: A.width, height: A.height });
  const n = pixelmatch(A.data, B.data, D.data, A.width, A.height, { threshold: CFG.pixel.threshold });
  if (n && outFile) fs.writeFileSync(outFile, PNG.sync.write(D));
  return { pixels: n };
}

/* ---------- deterministic screenshot of one view ---------- */
/* CSS animations and transitions run in real time while the harness clock holds page time, so a page that reads
   layout each frame (a leader line drawn to a list item sliding in) records wherever the animation happened to be.
   The screenshot ends finite animations anyway (animations: 'disabled'); ending them before the last stepped frames
   lets the page draw from the final layout. Infinite ones are left to the screenshot. */
const FINISH_ANIMATIONS = () => { for (const a of document.getAnimations()) { try { if (isFinite(a.effect.getComputedTiming().endTime)) a.finish(); } catch (e) {} } };
/* SVG SMIL animations (<animate>, <animateTransform>) also run on wall-clock time, and the screenshot's
   animations: 'disabled' does not reach them, so a repeating one is shot wherever it happened to be. Each SVG
   time container is paused and set to the harness clock's time. */
const FREEZE_SMIL = () => { const t = window.__qaClock ? window.__qaClock.now / 1000 : 0; for (const s of document.querySelectorAll('svg')) { if (s.ownerSVGElement) continue; try { s.pauseAnimations(); s.setCurrentTime(t); } catch (e) {} } };
function urlFor(base, p, hash) { return base + p.entry + (hash || ''); }
let RENDERER = null;
/* one retry when the shot itself failed (browser lost mid-shot); the report keeps the first attempt's errors */
async function shoot(browser, base, p, vname, v, vp, scheme) {
  const r = await shootOnce(browser, base, p, vname, v, vp, scheme);
  if (r.buf) return r;
  const r2 = await shootOnce(browser, base, p, vname, v, vp, scheme);
  r2.errors = [...r.errors.map(e => 'first attempt: ' + e), ...r2.errors];
  return r2;
}
async function shootOnce(browser, base, p, vname, v, vp, scheme) {
  const { ctx, errors } = await newCtx(browser, { vp, scheme, clock: true });
  const N = stepsFor(p), NR = p.q.stepsAfterRun || (p.is3d ? 20 : 60);
  let buf, layout, rend, steps = 0;
  try {
    const T = [Date.now()], mark = () => T.push(Date.now());
    const page = await openUrl(ctx, errors, urlFor(base, p, v.hash)); mark();
    await settleAssets(page); mark();
    steps = await step(page, N); mark();
    if (v.run) { await runExpr(page, v.run, errors, 'view run'); steps = await step(page, NR); }
    await settleAssets(page); mark();
    await page.evaluate(FINISH_ANIMATIONS);
    await page.evaluate(FREEZE_SMIL);
    steps = await step(page, 2);
    await page.evaluate(FREEZE_SMIL);
    await page.evaluate(FONTS_SETTLED);
    const masks = (p.q.masks || []).filter(m => !m.views || m.views.includes(vname)).map(m => page.locator(m.selector));
    buf = await page.screenshot({ animations: 'disabled', caret: 'hide', mask: masks, maskColor: '#ff00ff' }); mark();
    if (ARG.eval && CMD === 'repeat') errors.push('eval: ' + JSON.stringify(await page.evaluate(e => (0, eval)(e), String(ARG.eval))));
    layout = await page.evaluate(LAYOUT_FN, { minText: CFG.layout.minTextPx, minCtl: CFG.layout.minControlPx }); mark();
    if (!RENDERER) RENDERER = await renderer(page);
    rend = RENDERER; mark();
    if (process.env.QA_DEBUG) console.log(`    ${p.id} ${vname}-${vp}-${scheme}: ${T.slice(1).map((t, i) => t - T[i]).join(' ')} ms (open settle step settle2 shot layout renderer)`);
  } catch (e) { errors.push('harness: ' + e.message.split('\n')[0]); }
  await ctx.close().catch(() => {});
  return { file: `${vname}-${vp}-${scheme}.png`, buf, steps, layout, renderer: rend, errors };
}

/* ---------- inventory sweep (every listed route, virtual time) ---------- */
async function sweep(browser, base, p) {
  const routes = p.routes.length ? p.routes : [{ id: 'first', hash: '' }];
  const { ctx, errors } = await newCtx(browser, { vp: 'desktop', scheme: 'dark', clock: true });
  const S = p.q.sweepSteps || CFG.sweepSteps, nav = p.q.routeNav || 'reload';
  const out = {}; let page = null;
  for (const r of routes) {
    try {
      if (nav === 'hashchange' && page) {
        await page.evaluate(h => { if (location.hash !== h) location.hash = h; }, r.hash || '');
        await step(page, S);
      } else {
        if (page) await page.close();
        page = await openUrl(ctx, errors, urlFor(base, p, r.hash));
        await step(page, S);
      }
      const e0 = errors.length;
      if (r.run) { await runExpr(page, r.run, errors, `route ${r.id} run`); await step(page, S); }
      /* a route whose expression never ran was not visited */
      out[r.id] = errors.slice(e0).some(e => e.startsWith(`route ${r.id} run`)) ? null : await page.evaluate(INVENTORY_FN);
    } catch (e) { errors.push(`route ${r.id}: ${e.message.split('\n')[0]}`); out[r.id] = null; }
  }
  await ctx.close().catch(() => {});
  const recorded = Object.values(out).filter(v => v && v.length).length;
  const visited = Object.values(out).filter(v => v).length;
  const empty = Object.entries(out).filter(([, v]) => v && !v.length).map(([k]) => k);
  return { listed: routes.length, visited, recorded, empty, pass: visited === routes.length && recorded === routes.length, byRoute: out, errors };
}
function inventoryDiff(base, cur) {
  const missing = [], added = [], disabledNow = [];
  for (const [rid, list] of Object.entries(base || {})) {
    if (!list) continue;
    const now = cur[rid]; if (!now) { missing.push(`${rid}: route not recorded`); continue; }
    const m = new Map(now.map(c => [c.key, c]));
    for (const c of list) { const n = m.get(c.key); if (!n) missing.push(`${rid}: ${c.key}`); else if (!c.disabled && n.disabled) disabledNow.push(`${rid}: ${c.key}`); }
    const b = new Set(list.map(c => c.key));
    for (const c of now) if (!b.has(c.key)) added.push(`${rid}: ${c.key}`);
  }
  return { missing, added, disabledNow, pass: !missing.length && !disabledNow.length };
}

/* ---------- live-time passes ---------- */
async function selfTest(browser, base, p) {
  if (!p.q.selftest) return null;
  const { ctx, errors } = await newCtx(browser, { vp: 'desktop', scheme: 'dark' });
  let raw = null;
  try {
    const page = await openUrl(ctx, errors, urlFor(base, p, p.q.selftestHash || ''));
    await sleep(p.q.settleMs || 5000);
    raw = await Promise.race([
      page.evaluate(async e => { const v = await (0, eval)(e); try { return JSON.parse(JSON.stringify(v)); } catch (x) { return String(v); } }, p.q.selftest),
      sleep(90000).then(() => ({ error: 'self-test timed out (90 s)' }))]);
  } catch (e) { raw = { error: e.message.split('\n')[0] }; }
  await ctx.close().catch(() => {});
  return { ...summariseSelfTest(raw), errors };
}
function summariseSelfTest(r) {
  if (r == null) return { pass: false, summary: 'self-test returned nothing' };
  if (typeof r !== 'object') return { pass: !/fail/i.test(String(r)) || /\b0 failed/.test(String(r)), summary: String(r).slice(0, 200) };
  if (r.error) return { pass: false, summary: 'error: ' + r.error };
  const num = v => Array.isArray(v) ? v.length : typeof v === 'number' ? v : null;
  let failed = num(r.failed) ?? num(r.fail) ?? num(r.fails) ?? null, passed = num(r.passed) ?? num(r.pass) ?? null;
  const list = Array.isArray(r) ? r : Array.isArray(r.results) ? r.results : Array.isArray(r.checks) ? r.checks : Array.isArray(r.tests) ? r.tests : null;
  if (failed == null && list) { failed = list.filter(x => x && (x.ok === false || x.pass === false || x.passed === false || x.status === 'fail')).length; passed = list.length - failed; }
  if (failed == null && typeof r.ok === 'boolean') failed = r.ok ? 0 : 1;
  if (failed == null && typeof r.pass === 'boolean') failed = r.pass ? 0 : 1;
  const pass = failed === 0 && r.ok !== false;
  return { pass, passed, failed, summary: failed == null ? 'unrecognised result: ' + JSON.stringify(r).slice(0, 160) : `${passed ?? '?'} passed, ${failed} failed` };
}
async function reducedMotion(browser, base, p) {
  const { ctx, errors } = await newCtx(browser, { vp: 'desktop', scheme: 'dark', motion: 'reduce', probe: { frames: 100000, warm: 30, cap: 100000 } });
  let res;
  try {
    const page = await openUrl(ctx, errors, urlFor(base, p, p.views.first ? p.views.first.hash : ''));
    await sleep(p.q.rmSettleMs || 6000);
    const a = await page.screenshot({ animations: 'allow' }); const f0 = (await page.evaluate(() => window.__qaProbe.report())).callbacks;
    await sleep(2000);
    const b = await page.screenshot({ animations: 'allow' }); const f1 = (await page.evaluate(() => window.__qaProbe.report())).callbacks;
    const anim = await page.evaluate(() => document.getAnimations().filter(x => x.playState === 'running' && x.effect && x.effect.getTiming().iterations === Infinity).length);
    const d = diffPng(a, b);
    res = { movedPixels: d.pixels, rafPerSec: +((f1 - f0) / 2).toFixed(1), infiniteAnimations: anim, pass: d.pixels === 0 };
  } catch (e) { res = { pass: false, error: e.message.split('\n')[0] }; }
  await ctx.close().catch(() => {});
  return { ...res, errors };
}
async function storageOff(browser, base, p) {
  const { ctx, errors } = await newCtx(browser, { vp: 'desktop', scheme: 'dark', storage: false });
  let res;
  try {
    const page = await openUrl(ctx, errors, urlFor(base, p, p.views.first ? p.views.first.hash : ''));
    await sleep(p.q.settleMs || 5000);
    const st = await pngStats(await page.screenshot());
    const text = await page.evaluate(() => document.body ? document.body.innerText.trim().length : 0);
    const uncaught = errors.filter(e => e.startsWith('pageerror'));
    res = { rendered: st.sd > 3 && text > 0, sd: st.sd, textChars: text, uncaught: uncaught.length, pass: st.sd > 3 && text > 0 && !uncaught.length };
  } catch (e) { res = { pass: false, error: e.message.split('\n')[0] }; }
  await ctx.close().catch(() => {});
  return { ...res, errors };
}
/* loop probe on one URL: live time, prefers-reduced-motion no-preference */
async function probeUrl(browser, url, opts = {}) {
  const P = CFG.probe;
  const { ctx, errors } = await newCtx(browser, { vp: opts.vp || 'desktop', scheme: 'dark', probe: { frames: opts.frames || P.frames, warm: P.warm, cap: P.cap } });
  let rep = null; const t0 = Date.now();
  try {
    const page = await ctx.newPage(); watch(page, errors);
    if (opts.throttle) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: opts.throttle }); }
    await page.goto(url, { waitUntil: 'load', timeout: 90000 });
    if (opts.run) await runExpr(page, opts.run, errors, 'route run', false);
    let lastFrames = -1, lastChange = Date.now();
    for (;;) {
      await sleep(250);
      rep = await page.evaluate(() => window.__qaProbe.report());
      if (rep.fail || rep.done) break;
      if (rep.frames !== lastFrames) { lastFrames = rep.frames; lastChange = Date.now(); }
      if (Date.now() - lastChange > P.idleMs && !rep.pending) { rep.idle = true; break; }
      if (Date.now() - t0 > (opts.timeoutMs || P.timeoutMs)) { rep.timedOut = true; break; }
    }
  } catch (e) { rep = { ...(rep || {}), error: e.message.split('\n')[0] }; }
  await ctx.close().catch(() => {});
  return { ...rep, ms: Date.now() - t0, errors: errors.filter(e => !/^console:/.test(e)).slice(0, 5) };
}
function probeRoutes(p) {
  const ids = p.q.probeRoutes;
  if (ids) return ids.map(id => p.routes.find(r => r.id === id) || { id, hash: id === 'first' ? '' : id });
  return Object.entries(p.views).filter(([k]) => CFG.probe.views.includes(k)).map(([k, v]) => ({ id: k, hash: v.hash || '', run: v.run }));
}
async function loopProbe(browser, base, p) {
  const out = [];
  for (const r of probeRoutes(p)) {
    const res = await probeUrl(browser, urlFor(base, p, r.hash), { run: r.run });
    out.push({ route: r.id, ...res });
    if (res.fail) break; /* stop early on failure */
  }
  const known = (readJson(LOOP_BASELINE, { pages: {} }).pages || {})[p.folder];
  const failed = out.find(r => r.fail);
  return { routes: out, fail: failed ? `${failed.route}: ${failed.fail.kind} (${failed.fail.detail})` : null, baselined: known ? known.reason : null,
    pass: !failed || !!known, medianFrameMs: median(out.filter(r => (r.frames || 0) >= 6).map(r => r.medianFrameMs)) };
}

/* ---------- reports & baselines ---------- */
function readJson(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } }
const setDir = (branch, sha) => path.join(CFG.baselineRoot, 'swiftshader', branch, sha);
function latestSet(branch) {
  const sets = [];
  const walk = d => { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d)) { const f = path.join(d, e); if (e === 'manifest.json') sets.push({ dir: d, m: readJson(f, {}) }); else if (fs.statSync(f).isDirectory() && !fs.existsSync(path.join(d, 'manifest.json'))) walk(f); } };
  walk(path.join(CFG.baselineRoot, 'swiftshader'));
  const mine = sets.filter(s => s.m.branch === branch).sort((a, b) => String(b.m.created).localeCompare(String(a.m.created)));
  return mine[0] ? mine[0].dir : null;
}
function reportDir(kind, g) { const d = path.join(CFG.baselineRoot, 'reports', g.branch, g.sha + (g.dirty ? '-dirty' : ''), kind); fs.mkdirSync(d, { recursive: true }); return d; }

/* n workers, each with its own browser: SwiftShader renders in the browser's one GPU process, so contexts in one
   browser would share it; separate browsers render in parallel */
async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    const browser = await relaunching();
    try { while (i < items.length) { const k = i++; out[k] = await fn(items[k], browser, k); } } finally { await browser.close(); }
  }));
  return out;
}
function shotPlan(p) {
  const plan = [];
  for (const vp of Object.keys(CFG.viewports)) for (const scheme of CFG.themes) for (const [vname, v] of Object.entries(p.views)) plan.push({ vname, v, vp, scheme });
  return plan;
}

/* ---------- commands ---------- */
async function cmdCapture() {
  const pages = pickPages(ARG.page), g = gitInfo();
  if (g.dirty) console.log(`warning: working tree has changes (${g.dirtyFiles.length} files); the set is recorded as dirty`);
  const dir = setDir(g.branch, g.sha); fs.mkdirSync(dir, { recursive: true });
  const srv = await serve(ROOT), t0 = Date.now();
  let rend = null;
  await pool(pages, CFG.concurrency, async (p, browser) => {
    const pd = path.join(dir, p.id); fs.mkdirSync(pd, { recursive: true });
    const shots = []; const errors = {};
    for (const s of shotPlan(p)) {
      const r = await shoot(browser, srv.base, p, s.vname, s.v, s.vp, s.scheme);
      if (r.buf) fs.writeFileSync(path.join(pd, r.file), r.buf);
      shots.push({ file: r.file, steps: r.steps, ok: !!r.buf }); if (r.errors.length) errors[r.file] = r.errors; rend = rend || r.renderer;
    }
    const sw = await sweep(browser, srv.base, p);
    fs.writeFileSync(path.join(pd, 'inventory.json'), JSON.stringify({ routes: sw.byRoute, listed: sw.listed, visited: sw.visited, recorded: sw.recorded }, null, 1));
    fs.writeFileSync(path.join(pd, 'capture.json'), JSON.stringify({ page: p.folder, shots, errors, sweepErrors: sw.errors }, null, 1));
    console.log(`captured ${p.id}: ${shots.filter(s => s.ok).length}/${shots.length} shots, ${sw.recorded}/${sw.listed} routes, ${Object.values(errors).flat().length} console errors`);
  });
  srv.close();
  /* manifest: SHA-256 of every file in the set (all pages captured so far at this SHA) */
  const files = {};
  const walk = d => { for (const e of fs.readdirSync(d).sort()) { const f = path.join(d, e); if (fs.statSync(f).isDirectory()) walk(f); else if (e !== 'manifest.json') files[path.relative(dir, f)] = sha256(fs.readFileSync(f)); } };
  walk(dir);
  const old = readJson(path.join(dir, 'manifest.json'), {});
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ branch: g.branch, sha: g.sha, dirty: g.dirty, harness: g.harness, created: new Date().toISOString(), browser: CFG.browser, renderer: rend || old.renderer,
    steps: CFG.steps, frameMs: CFG.frameMs, viewports: CFG.viewports, pages: [...new Set([...(old.pages || []), ...pages.map(p => p.id)])].sort(), files }, null, 1));
  console.log(`baseline set ${dir} (${Object.keys(files).length} files, ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

async function cmdTier1() {
  const pages = pickPages(ARG.page), g = gitInfo();
  const against = ARG.against ? path.join(CFG.baselineRoot, 'swiftshader', ARG.against) : latestSet(g.branch);
  if (!against || !fs.existsSync(path.join(against, 'manifest.json'))) throw new Error(`no SwiftShader baseline set for ${g.branch}: run capture first, or pass --against <branch>/<sha>`);
  const man = readJson(path.join(against, 'manifest.json'), {});
  if (man.browser && man.browser.chromeVersion !== CFG.browser.chromeVersion) throw new Error(`baseline set was captured with Chrome ${man.browser.chromeVersion}; config pins ${CFG.browser.chromeVersion}`);
  const out = reportDir('tier1', g), diffs = path.join(out, 'diffs'); fs.mkdirSync(diffs, { recursive: true });
  const srv = await serve(ROOT), t0 = Date.now();
  console.log(`tier 1 at ${g.branch} ${g.sha.slice(0, 10)}${g.dirty ? ' (dirty)' : ''} against ${path.relative(CFG.baselineRoot, against)}`);
  /* deterministic and short live checks, pages in parallel */
  const results = await pool(pages, CFG.concurrency, async (p, browser) => {
    const t = Date.now(), bdir = path.join(against, p.id);
    const cap = readJson(path.join(bdir, 'capture.json'), null);
    const known = new Set(cap ? Object.values(cap.errors || {}).flat().map(normErr) : []);
    const rep = { page: p.folder, id: p.id, legacy: p.legacy, branch: g.branch, sha: g.sha, harness: g.harness, dirty: g.dirty, against: path.relative(CFG.baselineRoot, against), when: new Date().toISOString(), shots: [], errors: {}, newErrors: [] };
    if (!cap) rep.noBaseline = true;
    const layout = { smallText: new Set(), smallControls: new Set(), sheetViolations: [] };
    for (const s of shotPlan(p)) {
      const r = await shoot(browser, srv.base, p, s.vname, s.v, s.vp, s.scheme);
      rep.renderer = rep.renderer || r.renderer;
      const bfile = path.join(bdir, r.file);
      let d = { pixels: null, note: 'no baseline' };
      if (r.buf && fs.existsSync(bfile)) d = diffPng(fs.readFileSync(bfile), r.buf, path.join(diffs, `${p.id}-${r.file}`));
      if (r.buf && d.pixels) fs.writeFileSync(path.join(diffs, `${p.id}-${r.file.replace('.png', '.actual.png')}`), r.buf);
      rep.shots.push({ file: r.file, steps: r.steps, diffPixels: d.pixels, note: d.note, pass: !!r.buf && d.pixels !== null && d.pixels >= 0 && d.pixels <= CFG.pixel.maxDiffPixels });
      if (r.errors.length) rep.errors[r.file] = r.errors;
      for (const e of r.errors) if (!known.has(normErr(e)) && !rep.newErrors.includes(e)) rep.newErrors.push(e);
      if (r.layout) { r.layout.smallText.forEach(x => layout.smallText.add(x)); r.layout.smallControls.forEach(x => layout.smallControls.add(x)); if (r.layout.openSheets.length > 1) layout.sheetViolations.push(`${r.file}: ${r.layout.openSheets.join(', ')}`); }
    }
    rep.layout = { smallText: [...layout.smallText].slice(0, 40), smallTextCount: layout.smallText.size, smallControls: [...layout.smallControls].slice(0, 40), smallControlCount: layout.smallControls.size, sheetViolations: layout.sheetViolations };
    rep.layout.pass = !layout.smallText.size && !layout.smallControls.size && !layout.sheetViolations.length;
    rep.layout.gating = p.q.layoutGate != null ? p.q.layoutGate : !p.legacy;
    const sw = await sweep(browser, srv.base, p);
    const binv = readJson(path.join(bdir, 'inventory.json'), null);
    rep.sweep = { listed: sw.listed, visited: sw.visited, recorded: sw.recorded, empty: sw.empty, pass: sw.pass, errors: sw.errors.slice(0, 10) };
    rep.inventory = binv ? inventoryDiff(binv.routes, sw.byRoute) : { pass: false, note: 'no baseline inventory' };
    rep.inventory.missing = (rep.inventory.missing || []).slice(0, 60); rep.inventory.added = (rep.inventory.added || []).slice(0, 60);
    rep.selftest = await selfTest(browser, srv.base, p);
    rep.reducedMotion = await reducedMotion(browser, srv.base, p);
    rep.reducedMotion.gating = p.q.rmGate != null ? p.q.rmGate : !p.legacy;
    rep.storage = await storageOff(browser, srv.base, p);
    rep.ms = Date.now() - t;
    console.log(`  ${p.id}: shots ${rep.shots.filter(s => s.pass).length}/${rep.shots.length}, sweep ${sw.recorded}/${sw.listed}, ${((Date.now() - t) / 1000).toFixed(0)} s`);
    return rep;
  });
  /* live-time frame passes, one page at a time so timings compare: reference scene, loop probe, throttled pass */
  let ref = null;
  const browser = await relaunching(1);
  if (!ARG['skip-live']) {
    const rs = await probeUrl(browser, srv.base + 'tools/qa/fixtures/reference-scene.html', {});
    ref = { medianFrameMs: rs.medianFrameMs, frames: rs.frames };
    console.log(`  reference scene: median frame ${ref.medianFrameMs} ms over ${ref.frames} frames`);
    for (const rep of results) {
      const p = pages.find(x => x.folder === rep.page);
      rep.loop = await loopProbe(browser, srv.base, p);
      const m = rep.loop.medianFrameMs;
      rep.frameFloor = { medianFrameMs: m, referenceMs: ref.medianFrameMs, factor: m && ref.medianFrameMs ? +(m / ref.medianFrameMs).toFixed(2) : null };
      const fk = (readJson(FRAME_BASELINE, { pages: {} }).pages || {})[p.folder];
      rep.frameFloor.baselined = fk ? fk.reason : null;
      /* a listed page is excused up to 1.5x the factor it was recorded at; past that it is a regression and fails */
      const fkLimit = fk && fk.factor ? +(fk.factor * 1.5).toFixed(2) : null;
      if (fkLimit != null) rep.frameFloor.baselineLimit = fkLimit;
      rep.frameFloor.pass = rep.frameFloor.factor == null || rep.frameFloor.factor <= CFG.frameFloor.factor || (!!fk && (fkLimit == null || rep.frameFloor.factor <= fkLimit));
      if (p.is3d) { const th = await probeUrl(browser, urlFor(srv.base, p, p.views.first.hash), { throttle: CFG.frameFloor.throttle, frames: 120, timeoutMs: CFG.frameFloor.throttleMs }); rep.throttled = { rate: CFG.frameFloor.throttle, medianFrameMs: th.medianFrameMs, frames: th.frames, fail: th.fail || null }; }
      console.log(`  ${p.id}: loop ${rep.loop.fail ? 'FAIL ' + rep.loop.fail + (rep.loop.baselined ? ' (baselined)' : '') : 'ok'}, median frame ${m ?? '-'} ms${rep.throttled ? ', 4x CPU ' + (rep.throttled.medianFrameMs ?? '-') + ' ms' : ''}`);
    }
  }
  await browser.close(); srv.close();
  for (const rep of results) {
    rep.reference = ref;
    const gates = {
      pixels: rep.shots.every(s => s.pass),
      consoleErrors: rep.newErrors.length === 0,
      selftest: !rep.selftest || rep.selftest.pass,
      inventory: !!rep.inventory.pass,
      sweep: rep.sweep.pass,
      loop: !rep.loop || rep.loop.pass,
      frameFloor: !rep.frameFloor || rep.frameFloor.pass,
      layout: !rep.layout.gating || rep.layout.pass,
      reducedMotion: !rep.reducedMotion.gating || rep.reducedMotion.pass
    };
    rep.gates = gates; rep.pass = Object.values(gates).every(Boolean);
    rep.reportOnly = { layout: rep.layout.gating ? null : rep.layout.pass, reducedMotion: rep.reducedMotion.gating ? null : rep.reducedMotion.pass, storage: rep.storage.pass, throttled: rep.throttled ? rep.throttled.medianFrameMs : null };
    fs.writeFileSync(path.join(out, `${rep.id}.json`), JSON.stringify(rep, null, 1));
  }
  const runFile = path.join(out, `_run-${Date.now()}.json`);
  const summary = results.map(r => ({ page: r.id, pass: r.pass, failed: Object.entries(r.gates).filter(([, v]) => !v).map(([k]) => k), shots: `${r.shots.filter(s => s.pass).length}/${r.shots.length}`,
    diffPixels: r.shots.reduce((a, s) => a + Math.max(0, s.diffPixels || 0), 0), steps: r.shots[0] && r.shots[0].steps, consoleErrors: Object.values(r.errors).flat().length, newErrors: r.newErrors.length,
    selftest: r.selftest ? r.selftest.summary : null, loop: r.loop ? (r.loop.fail ? (r.loop.baselined ? 'baselined: ' : 'FAIL: ') + r.loop.fail : 'ok') : 'skipped',
    frame: r.frameFloor ? r.frameFloor.factor : null, storage: r.storage.pass ? 'ok' : `FAIL (${r.storage.uncaught || 0} uncaught${r.storage.rendered === false ? ', blank' : ''})`,
    reducedMotion: r.reducedMotion.pass ? 'ok' : `moves (${r.reducedMotion.movedPixels} px, ${r.reducedMotion.rafPerSec} rAF/s)`,
    layout: `${r.layout.smallTextCount} small text, ${r.layout.smallControlCount} small controls, ${r.layout.sheetViolations.length} multi-sheet`,
    sweep: `${r.sweep.recorded}/${r.sweep.listed}`, inventory: r.inventory.pass ? 'ok' : `missing ${(r.inventory.missing || []).length}`, throttled: r.throttled ? r.throttled.medianFrameMs : null }));
  fs.writeFileSync(runFile, JSON.stringify({ branch: g.branch, sha: g.sha, harness: g.harness, dirty: g.dirty, against, ms: Date.now() - t0, reference: ref, summary }, null, 1));
  console.log(`\n${summary.map(s => `${s.pass ? 'PASS' : 'FAIL'}  ${s.page.padEnd(38)} ${s.failed.join(', ')}`).join('\n')}`);
  console.log(`\nreports: ${out}\nrun: ${runFile}\ntotal ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  process.exitCode = summary.every(s => s.pass) ? 0 : 1;
}
const normErr = e => e.replace(/:\d+:\d+/g, '').replace(/http:\/\/127\.0\.0\.1:\d+/g, '');

async function cmdProbe() {
  const pages = pickPages(ARG.page), g = gitInfo();
  const srv = await serve(ROOT), browser = await launch(1);
  const res = {};
  for (const p of pages) {
    res[p.folder] = await loopProbe(browser, srv.base, p);
    const r = res[p.folder];
    console.log(`${r.fail ? (r.baselined ? 'KNOWN' : 'FAIL ') : 'ok   '} ${p.id.padEnd(38)} ${r.fail || ''} ${r.routes.map(x => `${x.route}:${x.frames}f${x.idle ? '(idle)' : ''}${x.timedOut ? '(timeout)' : ''} ${x.medianFrameMs ?? '-'}ms max${x.maxPerFrame}`).join('  ')}`);
  }
  await browser.close(); srv.close();
  fs.writeFileSync(path.join(reportDir('probe', g), `_run-${Date.now()}.json`), JSON.stringify({ branch: g.branch, sha: g.sha, harness: g.harness, dirty: g.dirty, pages: res }, null, 1));
  process.exitCode = Object.values(res).every(r => r.pass) ? 0 : 1;
}

async function cmdProbeProof() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-probe-proof-'));
  const m07 = 'modules/07-heat-transfer-and-cooling/index.html';
  for (const [tag, rev] of [['before', 'a5d3627^'], ['head', 'HEAD']]) {
    const f = path.join(tmp, tag, m07); fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, execFileSync('git', ['show', `${rev}:${m07}`], { cwd: ROOT, maxBuffer: 1 << 28 }));
  }
  const srvR = await serve(ROOT), srvT = await serve(tmp), browser = await launch(1);
  const cases = [
    ['fixture double-raf', srvR.base + 'tools/qa/fixtures/double-raf.html', 'fail'],
    ['fixture closure-fork (fork after warm-up)', srvR.base + 'tools/qa/fixtures/closure-fork.html', 'fail'],
    ['fixture closure-fork (fork from frame 1)', srvR.base + 'tools/qa/fixtures/closure-fork.html#fork=0', 'fail'],
    ['fixture clean-loops (control)', srvR.base + 'tools/qa/fixtures/clean-loops.html', 'pass'],
    [`module 07 at a5d3627^ (${git('rev-parse', '--short', 'a5d3627^')})`, srvT.base + 'before/' + m07, 'fail'],
    [`module 07 at HEAD (${git('rev-parse', '--short', 'HEAD')})`, srvT.base + 'head/' + m07, 'pass']
  ];
  const out = []; let ok = true;
  for (const [name, url, want] of cases) {
    const r = await probeUrl(browser, url, {});
    const got = r.fail ? 'fail' : 'pass'; ok = ok && got === want;
    out.push({ name, want, got, fail: r.fail || null, frames: r.frames, maxPerFrame: r.maxPerFrame, medianFrameMs: r.medianFrameMs, ms: r.ms });
    console.log(`${got === want ? 'ok  ' : 'BAD '} ${name.padEnd(48)} want ${want}, got ${got}${r.fail ? ` (${r.fail.kind} at frame ${r.fail.frame}: ${r.fail.detail})` : ` (${r.frames} frames${r.idle ? ', idle' : ''})`}`);
  }
  await browser.close(); srvR.close(); srvT.close(); fs.rmSync(tmp, { recursive: true, force: true });
  const g = gitInfo(); fs.writeFileSync(path.join(reportDir('probe-proof', g), `_run-${Date.now()}.json`), JSON.stringify({ branch: g.branch, sha: g.sha, harness: g.harness, dirty: g.dirty, cases: out }, null, 1));
  console.log(ok ? 'probe proof: all as expected' : 'probe proof: MISMATCH');
  process.exitCode = ok ? 0 : 1;
}

async function cmdSweep() {
  const pages = pickPages(ARG.page), srv = await serve(ROOT);
  let ok = true;
  await pool(pages, CFG.concurrency, async (p, browser) => {
    const s = await sweep(browser, srv.base, p); ok = ok && s.pass;
    console.log(`${s.pass ? 'ok  ' : 'FAIL'} ${p.id.padEnd(38)} visited ${s.visited}/${s.listed}, with controls ${s.recorded}${s.empty.length ? ', empty: ' + s.empty.slice(0, 8).join(' ') : ''}${s.errors.length ? '  errors: ' + s.errors.slice(0, 3).join(' | ') : ''}`);
  });
  srv.close(); process.exitCode = ok ? 0 : 1;
}

async function cmdFetchVendor() {
  const pages = loadPages(), urls = new Set(pages.flatMap(p => p.cdn).filter(u => /^https?:/.test(u)));
  urls.add('https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js'); /* reference scene */
  const srv = await serve(ROOT), browser = await launch(1);
  const ctx = await browser.newContext({ viewport: VP('desktop'), deviceScaleFactor: 1 });
  let fetched = 0, failed = [];
  const save = async (url, resp) => { const body = await resp.body(); vendorPut(url, resp.status(), resp.headers()['content-type'], body); fetched++; };
  await ctx.route(u => !isLocal(u.href) && /^https?:/.test(u.protocol), async route => {
    const url = route.request().url();
    if (vendorGet(url) && !ARG.refresh) { const h = vendorGet(url); return route.fulfill({ status: h.status, body: h.body, headers: { 'content-type': h.contentType || '', 'access-control-allow-origin': '*' } }); }
    try { const r = await route.fetch(); if (r.ok()) await save(url, r); else failed.push(`${r.status()} ${url}`); return route.fulfill({ response: r }); }
    catch (e) { failed.push(`${url}: ${e.message.split('\n')[0]}`); return route.abort(); }
  });
  /* the registry's CDN list, with the browser's own user agent (Google Fonts CSS depends on it) */
  const pg = await ctx.newPage();
  for (const u of urls) { if (vendorGet(u) && !ARG.refresh) continue; try { await pg.goto(u, { timeout: 60000 }); } catch (e) { /* a font CSS or script navigates fine; failures are recorded by the route */ } }
  /* every page, every view: whatever else they request (fonts the CSS points at) */
  for (const p of pages) for (const v of Object.values(p.views)) {
    try { const page = await ctx.newPage(); await page.goto(urlFor(srv.base, p, v.hash), { waitUntil: 'load', timeout: 90000 }); await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {}); await page.close(); } catch (e) { failed.push(`${p.id}: ${e.message.split('\n')[0]}`); }
  }
  /* every font file a cached stylesheet names, used or not, so a font first needed in a deep route is cached too */
  for (const f of vendorMetaFiles()) {
    const m = readJson(path.join(VENDOR, f), {}); if (!/css/.test(m.contentType || '')) continue;
    const css = fs.readFileSync(path.join(VENDOR, f.replace('.json', '.bin')), 'utf8');
    for (const [, u] of css.matchAll(/url\((https:[^)]+)\)/g)) { if (vendorGet(u) && !ARG.refresh) continue; try { const r = await ctx.request.get(u); if (r.ok()) await save(u, r); else failed.push(`${r.status()} ${u}`); } catch (e) { failed.push(`${u}: ${e.message}`); } }
  }
  await browser.close(); srv.close();
  const all = vendorMetaFiles().map(f => readJson(path.join(VENDOR, f), {}));
  fs.writeFileSync(path.join(VENDOR, 'index.json'), JSON.stringify(all.map(m => ({ url: m.url, sha256: m.sha256, bytes: m.bytes })).sort((a, b) => a.url.localeCompare(b.url)), null, 1));
  console.log(`vendor cache: ${all.length} files (${fetched} fetched now) in ${VENDOR}${failed.length ? '\nfailed:\n  ' + failed.join('\n  ') : ''}`);
  process.exitCode = failed.length ? 1 : 0;
}

function cmdStatus() {
  /* --branch <b>: only reports filed under that branch (for example main), so another lane's run never shows */
  const br = ARG.branch && ARG.branch !== true ? String(ARG.branch) : null;
  const pages = loadPages(), base = path.join(CFG.baselineRoot, 'reports', ...(br ? [br] : []));
  const latest = (kind, id) => {
    let best = null;
    const walk = d => { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d)) { const f = path.join(d, e); const st = fs.statSync(f); if (st.isDirectory()) walk(f); else if (e === `${id}.json` && path.basename(d) === kind && (!best || st.mtimeMs > best.t)) best = { f, t: st.mtimeMs }; } };
    walk(base); return best ? readJson(best.f, null) : null;
  };
  const rows = pages.map(p => {
    const t1 = latest('tier1', p.id), t2 = latest('tier2', p.id);
    const t1s = t1 ? `${t1.pass ? 'pass' : 'FAIL (' + Object.entries(t1.gates).filter(([, v]) => !v).map(([k]) => k).join(', ') + ')'} at ${t1.sha.slice(0, 8)}${t1.dirty ? '+' : ''}${t1.harness && t1.harness !== t1.sha ? ` (harness ${t1.harness.slice(0, 8)})` : ''}, ${t1.when.slice(0, 10)}` : 'not run';
    const t2s = !p.is3d ? 'n/a (no 3D)' : t2 ? `${t2.pass ? 'pass' : 'FAIL'} at ${t2.sha.slice(0, 8)}${t2.harness && t2.harness !== t2.sha ? ` (harness ${t2.harness.slice(0, 8)})` : ''}, ${t2.when.slice(0, 10)}` : 'not run';
    const notes = t1 ? [t1.loop && t1.loop.baselined ? 'loop baselined' : '', t1.storage && !t1.storage.pass ? 'storage-off fails' : '', t1.layout && !t1.layout.pass && !t1.layout.gating ? `layout ${t1.layout.smallTextCount}/${t1.layout.smallControlCount}/${t1.layout.sheetViolations.length}` : '', t1.reducedMotion && !t1.reducedMotion.pass && !t1.reducedMotion.gating ? 'moves under reduced motion' : ''].filter(Boolean).join('; ') : '';
    return `| ${p.name} | \`${p.folder}\` | ${p.lesson ? 'lesson' : p.legacy ? 'legacy' : 'migrated'} | ${t1s} | ${t2s} | ${notes} |`;
  });
  const md = `# Course QA status\n\nWritten by \`node tools/qa/qa.mjs status${br ? ` --branch ${br}` : ''}\` from the latest reports in \`${base}\` (${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC). Tier 1: headless SwiftShader, deterministic (tools/qa/README.md). Tier 2: real GPU, 3D pages, conductor only.\n\nReport-only notes (legacy pages are not expected to pass these yet): layout = small text / small controls / views with more than one sheet open.\n\n| Page | Folder | Build | Last tier 1 | Last tier 2 | Report-only notes |\n|---|---|---|---|---|---|\n${rows.join('\n')}\n`;
  fs.writeFileSync(path.join(QA, 'STATUS.md'), md);
  console.log(md);
}

function cmdArchive() {
  const kit = ARG.kit; if (!kit || kit === true) throw new Error('--kit <version> is required');
  const g = gitInfo();
  const set = ARG.set ? path.join(CFG.baselineRoot, 'swiftshader', ARG.set) : latestSet(g.branch);
  if (!set || !fs.existsSync(path.join(set, 'manifest.json'))) throw new Error('no baseline set to archive (pass --set <branch>/<sha>)');
  const man = readJson(path.join(set, 'manifest.json'), {});
  fs.mkdirSync(CFG.archiveRoot, { recursive: true });
  const name = `kit-${kit}-swiftshader-${man.branch.replace(/[^\w.-]+/g, '_')}-${man.sha.slice(0, 12)}.tar.gz`;
  const dest = path.join(CFG.archiveRoot, name);
  if (fs.existsSync(dest)) throw new Error(`${dest} exists; archives are never overwritten`);
  execFileSync('tar', ['-czf', dest, '-C', path.join(CFG.baselineRoot, 'swiftshader'), path.relative(path.join(CFG.baselineRoot, 'swiftshader'), set)]);
  const buf = fs.readFileSync(dest);
  fs.writeFileSync(dest + '.json', JSON.stringify({ kit, set: path.relative(CFG.baselineRoot, set), sha256: sha256(buf), bytes: buf.length, files: Object.keys(man.files || {}).length, created: new Date().toISOString() }, null, 1));
  console.log(`archived ${set} -> ${dest} (${(buf.length / 1e6).toFixed(1)} MB, sha256 ${sha256(buf).slice(0, 16)})`);
}

/* tier 2: headed Chrome on the real GPU, 3D pages only, 390x844 and 1280x800. Opens windows on this machine's
   screen; the conductor runs it at the merge gate. Absolute frame-rate floors from config.tier2.minFps. */
async function cmdTier2() {
  const pages = pickPages(ARG.page).filter(p => p.is3d), g = gitInfo();
  if (!pages.length) throw new Error(`tier2 --page ${ARG.page}: no 3D pages (tier 2 runs only pages with a 3D stage)`);
  if (!ARG.yes) { console.log(`tier 2 opens headed Chrome windows on the real GPU for: ${pages.map(p => p.id).join(', ')}.\nRe-run with --yes to start.`); return; }
  const out = reportDir('tier2', g), srv = await serve(ROOT), browser = await launch(2);
  const realGpu = path.join(CFG.baselineRoot); /* real-GPU baselines (Phase 1) live at the root, one folder per page */
  let all = true;
  for (const p of pages) {
    const rep = { page: p.folder, id: p.id, branch: g.branch, sha: g.sha, harness: g.harness, dirty: g.dirty, when: new Date().toISOString(), runs: [] };
    for (const vp of CFG.tier2.viewports) for (const scheme of CFG.themes) {
      const ctx = await browser.newContext({ viewport: VP(vp), colorScheme: scheme, deviceScaleFactor: 2 });
      const errors = []; await routeVendor(ctx, errors);
      await ctx.addInitScript(`${PROBE_SRC}\n;installLoopProbe(window, ${JSON.stringify({ frames: 100000, warm: 30, cap: CFG.probe.cap })});`);
      const page = await openUrl(ctx, errors, urlFor(srv.base, p, p.views.first.hash));
      await sleep(4000);
      const r0 = await page.evaluate(() => window.__qaProbe.report()); await sleep(CFG.tier2.seconds * 1000);
      const r1 = await page.evaluate(() => window.__qaProbe.report());
      const fps = r1.medianFrameMs ? +(1000 / r1.medianFrameMs).toFixed(1) : null;
      const file = `first-${vp}-${scheme}.png`; await page.screenshot({ path: path.join(out, `${p.id}-${file}`) });
      const run = { vp, scheme, renderer: await renderer(page), fps, frames: r1.frames - r0.frames, loopFail: r1.fail, errors, shot: path.join(out, `${p.id}-${file}`), realGpuBaseline: p.q.realGpuId ? path.join(realGpu, p.q.realGpuId) : null };
      run.pass = fps != null && fps >= CFG.tier2.minFps[vp] && !r1.fail;
      rep.runs.push(run); await ctx.close().catch(() => {});
      rep.renderer = rep.renderer || run.renderer;
    }
    rep.pass = rep.runs.every(r => r.pass); all = all && rep.pass;
    fs.writeFileSync(path.join(out, `${p.id}.json`), JSON.stringify(rep, null, 1));
    console.log(`${rep.pass ? 'PASS' : 'FAIL'} ${p.id}: ${rep.runs.map(r => `${r.vp}/${r.scheme} ${r.fps} fps`).join(', ')}  ${rep.renderer}`);
  }
  await browser.close(); srv.close(); process.exitCode = all ? 0 : 1;
}

/* shoots one view N times in fresh contexts and diffs each shot against the first: finds shots that change between runs */
async function cmdRepeat() {
  const pages = pickPages(ARG.page), n = +ARG.n || 3, vp = ARG.vp || 'desktop', scheme = ARG.scheme || 'light';
  const out = ARG.out ? path.resolve(String(ARG.out)) : fs.mkdtempSync(path.join(os.tmpdir(), 'qa-repeat-'));
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(ROOT), browser = await relaunching(1);
  let stable = true;
  for (const p of pages) {
    const names = ARG.view && ARG.view !== true ? String(ARG.view).split(',') : Object.keys(p.views);
    for (const vname of names) {
      const v = p.views[vname]; if (!v) throw new Error(`${p.id}: no view "${vname}"`);
      const shots = [];
      for (let i = 0; i < n; i++) { const r = await shoot(browser, srv.base, p, vname, v, vp, scheme); if (r.errors.length) console.log(`  ${p.id} ${vname} run ${i + 1}: ${r.errors.join('; ')}`); shots.push(r.buf); fs.writeFileSync(path.join(out, `${p.id}-${vname}-${vp}-${scheme}-${i + 1}.png`), r.buf || Buffer.alloc(0)); }
      const px = shots.slice(1).map((b, i) => b && shots[0] ? diffPng(shots[0], b, path.join(out, `${p.id}-${vname}-${vp}-${scheme}-diff${i + 2}.png`)).pixels : null);
      const ok = px.every(x => x === 0); stable = stable && ok;
      console.log(`${ok ? 'STABLE' : 'CHANGES'}  ${p.id} ${vname}-${vp}-${scheme}: ${px.map(x => x == null ? 'no shot' : x + ' px').join(', ')}`);
    }
  }
  console.log('shots and diffs: ' + out);
  await browser.close(); srv.close(); process.exitCode = stable ? 0 : 1;
}

/* the golden journey, a tier-1 job: hub → module → ▶ Start unit → Watch → Practise → review queue, at 1280 and 390.
   It runs in its own process (golden-journey.mjs), which reports QA_NO_BROWSER itself. */
function cmdJourney() {
  const vps = ARG.viewport && ARG.viewport !== true ? [String(ARG.viewport)] : ['1280', '390'];
  let bad = 0;
  for (const vp of vps) {
    let r = spawnJourney(vp);
    if (r.status === 1) {   /* print the failed run too, so a flaky first run is never hidden by a passing retry */
      process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
      console.log(`golden journey ${vp}: failed, retrying once`); r = spawnJourney(vp);
    }
    process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
    if (r.status !== 0) bad = Math.max(bad, r.status);
  }
  process.exitCode = bad;
}
function spawnJourney(vp) {
  return spawnSync(process.execPath, [path.join(QA, 'golden-journey.mjs'), '--viewport', vp], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
}
const COMMANDS = { 'fetch-vendor': cmdFetchVendor, capture: cmdCapture, tier1: cmdTier1, probe: cmdProbe, 'probe-proof': cmdProbeProof, sweep: cmdSweep, repeat: cmdRepeat, status: cmdStatus, archive: cmdArchive, tier2: cmdTier2,
  /* the lessons job (tools/qa/lessons.mjs) runs its node checks without a browser and reports QA_NO_BROWSER itself */
  lessons: () => import('./lessons.mjs').then(m => m.run(ARG)), journey: cmdJourney };
/* commands that drive the browser: preflighted (tier 2 only once --yes is given, since without it nothing launches) */
const BROWSER_TIER = { 'fetch-vendor': 1, capture: 1, tier1: 1, probe: 1, 'probe-proof': 1, sweep: 1, repeat: 1, tier2: ARG.yes ? 2 : 0 };
/* a fatal error ends the process even with a server or browser still open (they kept it alive before) */
const fatal = e => {
  const code = e && e.code === 'QA_NO_BROWSER' ? NO_BROWSER_EXIT : 1;
  process.stderr.write((e && e.code === 'QA_NO_BROWSER' ? '' : 'qa: ') + (e && e.message || e) + '\n', () => process.exit(code));
};
if (!COMMANDS[CMD]) { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\s*/, '')); process.exitCode = CMD ? 2 : 0; }
else Promise.resolve().then(() => { if (ARG.as) gitInfo(); }).then(() => BROWSER_TIER[CMD] ? browserPreflight(BROWSER_TIER[CMD]) : Promise.resolve()).then(() => COMMANDS[CMD]()).catch(fatal);
