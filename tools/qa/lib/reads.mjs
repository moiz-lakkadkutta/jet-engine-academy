/* Loaded into a test with `node --import` by tools/qa/gates.mjs --reuse: writes down every path the test, and every node program it starts,
   looks at (content, listing or mere existence) and how it was at that moment, the ports it serves and the servers it asks,
   so its result can be reused only while all of them are unchanged.
   $QA_READS is the folder for the notes, one file per process. A program other than node or Playwright's browser is noted as "unknown": what it reads can't be seen. */
import fs, { statSync, readdirSync, realpathSync } from 'node:fs'; import os from 'node:os'; import cp from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import module, { syncBuiltinESMExports } from 'node:module'; import wt from 'node:worker_threads'; import net from 'node:net'; import { sig } from './sig.mjs';
const dir = process.env.QA_READS, LOOP = /^(localhost|127\.0\.0\.1|\[?::1\]?|0\.0\.0\.0)$/;
if (dir) {
  const append = fs.appendFileSync, out = path.join(dir, `${process.pid}-${wt.threadId}.txt`), seen = new Set(); let busy = false;
  const HERE = fileURLToPath(new URL('../../../', import.meta.url)), tmps = [os.tmpdir(), realpathSync(os.tmpdir())].map(p => p.replace(/\/$/, '')), T0 = statSync(dir).birthtimeMs, mineToo = [dir, process.env.QA_ARTIFACTS].filter(Boolean);
  /* in the temp folder only what the test made itself is left out: something that was there before is an input nobody keeps */
  const before = (kind, s) => { if (s.startsWith(HERE) || mineToo.some(m => s === m || s.startsWith(m + '/'))) return false; if (tmps.includes(s)) return kind !== 'look'; if (!tmps.some(t => s.startsWith(t + '/'))) return false; try { const st = statSync(s); return (st.isFile() ? st.ctimeMs : st.birthtimeMs) < T0; } catch { return false; } };
  /* the places a test may read: the project, Playwright and its browser, the test's own temp files. A path that is only looked at on the way there is fine */
  const roots = [HERE, ...[HERE + 'tools/qa/node_modules', HERE].map(p => { try { return realpathSync(p) + '/'; } catch { return HERE; } })], known = (kind, s) => roots.some(r => (s + '/').startsWith(r) || kind !== 'file' && r.startsWith(s + '/')) || /\/ms-playwright(\/|$)/.test(s) || [...tmps, ...mineToo].some(t => s === t || s.startsWith(t + '/')) || s.startsWith('/dev/') || /\/package\.json$/.test(s) || kind === 'look' && /\/node_modules\//.test(s);
  const name = p => p instanceof URL || /^file:/.test(String(p)) ? fileURLToPath(p) : Buffer.isBuffer(p) ? p.toString() : p;
  const note = (kind, p) => { if (busy) return; busy = true; try { let s = name(p); if (typeof s === 'string') { s = path.resolve(s); const l = `${kind}\t${s}`; if (!seen.has(l)) { seen.add(l); append(out, `${l}\t${sig(kind, s)}\n`); if (before(kind, s)) append(out, `unknown\treads ${s}, which was in the temp folder before the test\n`); else if (!known(kind, s)) append(out, `unknown\treads ${s}, outside the project\n`); } } } catch { append(out, `unknown\t${kind} ${String(p)}\n`); } finally { busy = false; } };
  /* THE RULE: only ways of reading that are on these lists are noted. Everything else, a new function of node's included, is "unknown", and a test with
     one unknown is never recorded: it runs every time. A missed skip costs minutes, a wrong one hides a fault */
  const unknown = what => say('unknown', what), say = (kind, what) => { const l = `${kind}\t${what}`; if (!seen.has(l)) { seen.add(l); append(out, l + '\n'); } };
  const KIND = {}; for (const [kind, names] of Object.entries({ file: 'readFile createReadStream open copyFile readlink realpath', look: 'stat lstat exists access', list: 'readdir',
    /* these write, or work on a file that is open already (its opening was noted) */
    none: 'appendFile chmod chown close createWriteStream fchmod fchown fdatasync fstat fsync ftruncate futimes lchmod lchown link lutimes mkdir mkdtemp read readv rename rm rmdir symlink truncate unlink utimes write writeFile writev' })) for (const n of names.split(' ')) KIND[n] = KIND[n + 'Sync'] = kind;
  const OPTS = new Set(['encoding', 'flag', 'flags', 'withFileTypes', 'throwIfNoEntry', 'bigint', 'mode', 'start', 'end', 'highWaterMark', 'autoClose', 'emitClose']);
  const wrap = (o, where) => { for (const n of Object.keys(o)) { const f = o[n], kind = KIND[n]; if (typeof f !== 'function' || kind === 'none' || /^[A-Z_]/.test(n)) continue; const w = function (p, ...a) { if (!busy) { const odd = a.find(x => x && typeof x === 'object' && !Buffer.isBuffer(x) && Object.keys(x).some(k => x[k] !== undefined && x[k] !== false && !OPTS.has(k)));
      if (!kind) unknown(`uses ${where}.${n}`); else if (odd) unknown(`uses ${where}.${n} with ${Object.keys(odd).join(', ')}`); else if (typeof p !== 'number' && !(p && typeof p === 'object' && 'fd' in p)) note(kind, p); } return f.call(this, p, ...a); }; Object.assign(w, f); o[n] = w; } };
  wrap(fs, 'fs'); wrap(fs.promises, 'fs.promises');
  /* node's modules a test may load itself (Playwright's own files may load any: it reads files through fs, and its browser is watched below) */
  const MODULES = new Set(['assert', 'buffer', 'child_process', 'crypto', 'events', 'fs', 'fs/promises', 'http', 'module', 'net', 'os', 'path', 'perf_hooks', 'process', 'stream', 'timers', 'timers/promises', 'url', 'util', 'zlib']), PW = /\/node_modules\/playwright(-core)?\//;
  for (const n of ['getBuiltinModule', 'binding', '_linkedBinding', 'dlopen']) { const f = process[n]; if (typeof f === 'function') process[n] = function (...a) { if (!PW.test(new Error().stack)) unknown(`uses process.${n}`); return f.apply(this, a); }; }
  const mine = c => /(^|\/)node$/.test(c) || c === process.execPath || /\/ms-playwright\//.test(c);
  /* the ports this test opens, and the ones it asks. A socket file counts as a server it did not start */
  const listen = net.Server.prototype.listen; net.Server.prototype.listen = function (...a) { this.once('listening', () => { const at = this.address(); if (at?.port) say('serves', at.port); }); return listen.apply(this, a); };
  const connect = net.Socket.prototype.connect; net.Socket.prototype.connect = function (...a) { const o = Array.isArray(a[0]) ? a[0][0] : a[0], q = o && typeof o === 'object' ? o : typeof o === 'number' || /^\d+$/.test(o) ? { port: o, host: a[1] } : { path: o }; const h = typeof q.host === 'string' ? q.host : 'localhost'; say('asks', q.port && LOOP.test(h) ? q.port : q.path || `${h}:${q.port}`); return connect.apply(this, a); };
  const watched = e => e?.QA_READS === dir && /reads\.mjs/.test(e.NODE_OPTIONS || '');
  for (const n of ['spawn', 'spawnSync', 'execFile', 'execFileSync', 'exec', 'execSync']) { const f = cp[n]; cp[n] = function (c, ...a) { const env = a.find(x => x && typeof x === 'object' && !Array.isArray(x))?.env;
    if (n.startsWith('exec') && !/File/.test(n) || !mine(String(c)) || (/node$/.test(String(c)) && !watched(env || process.env))) append(out, `unknown\tstarts ${String(c).slice(0, 80)}\n`); const k = f.call(this, c, ...a); if (/\/ms-playwright\//.test(String(c))) { note('prog', String(c)); browser(k); } return k; }; }
  const fork = cp.fork; cp.fork = function (c, ...a) { if (!watched(a.find(x => x && typeof x === 'object' && !Array.isArray(x))?.env || process.env)) append(out, `unknown\tstarts ${String(c).slice(0, 80)}\n`); return fork.call(this, c, ...a); };
  /* the browser reads files by itself once it is sent to a file: address, unseen here. Playwright talks to it over a pipe: any file: address there ends the record */
  function browser(k) { const to = k?.stdio?.[3], from = k?.stdio?.[4]; if (typeof to?.write !== 'function' || typeof from?.on !== 'function') { append(out, 'unknown\ta browser whose messages cannot be read\n'); return; } append(out, 'browser\t.\n');
    /* every request a page made, and which of them the test answered or refused itself (Playwright's route): those never left the browser. All others
       count as asked, answered or not: a server that is missing today may be there tomorrow */
    const asked = new Map(), paused = new Map(), own = new Set(), bad = () => append(out, 'unknown\ta browser message that cannot be read\n');
    const cut = f => { let rest = ''; return d => { const M = (rest + (typeof d === 'string' ? d : Buffer.from(d).toString('latin1'))).split('\0'); rest = M.pop(); for (const m of M) f(m); }; };
    const sent = cut(m => { if (/file:/i.test(m)) say('unknown', 'opens pages by file: address'); if (!/"method":"Fetch\.(failRequest|fulfillRequest)"/.test(m)) return; try { const j = JSON.parse(m), n = paused.get(`${j.sessionId} ${j.params.requestId}`); if (n) own.add(n); } catch { bad(); } });
    const came = cut(m => { const n = /"method":"(Network\.(?:requestWillBeSent|webSocketCreated|webTransportCreated)|Fetch\.requestPaused)"/.exec(m.slice(0, 200))?.[1]; if (!n) return; try { const { params: p, sessionId: s } = JSON.parse(m); if (n === 'Fetch.requestPaused') { if (p.networkId) paused.set(`${s} ${p.requestId}`, `${s} ${p.networkId}`); return; } const key = `${s} ${p.requestId || p.transportId}`; asked.set(key, [...(asked.get(key) || []), p.request?.url || p.url]); } catch { bad(); } });
    const w = to.write; to.write = function (d, ...a) { sent(d); return w.call(this, d, ...a); }; from.on('data', came);
    process.on('exit', () => { for (const [key, urls] of asked) if (!own.has(key) || urls.length > 1) for (const x of urls) { let u; try { u = new URL(x); } catch { bad(); continue; } if (/^(https?|wss?):$/.test(u.protocol)) say('asks', LOOP.test(u.hostname) && u.port ? u.port : u.host); } }); }
  const W = wt.Worker; wt.Worker = class extends W { constructor(...a) { append(out, 'unknown\ta worker thread\n'); super(...a); } };
  syncBuiltinESMExports();
  /* a module: the file, the package.json files node reads to know its kind, and the names node tries before the one it finds */
  const up = f => { const L = []; for (let d = path.dirname(f); ; d = path.dirname(d)) { L.push(d); if (d === path.dirname(d)) return L; } };
  const there = p => { try { statSync(p); return true; } catch { return false; } };
  module.registerHooks({ load(url, ctx, next) { if (url.startsWith('file:')) { note('file', url); for (const d of up(fileURLToPath(url))) { const p = path.join(d, 'package.json'); note('file', p); if (there(p)) break; } } return next(url, ctx); },
    resolve(spec, ctx, next) { const r = next(spec, ctx), by = ctx.parentURL || ''; if (r.url.startsWith('node:')) { if (by && !PW.test(by) && !MODULES.has(r.url.slice(5))) unknown(`uses node's module ${r.url.slice(5)}`); } else if (!r.url.startsWith('file:') || /\.(node|wasm)$/.test(r.url)) unknown(`loads ${r.url.slice(0, 60)}`); if (!r.url.startsWith('file:') || !/^file:/.test(ctx.parentURL || '')) return r; const got = fileURLToPath(r.url), from = fileURLToPath(ctx.parentURL);
      if (/^(\.|\/|file:)/.test(spec)) { const b = /^file:/.test(spec) ? fileURLToPath(spec) : path.resolve(path.dirname(from), spec.replace(/[?#].*$/, '')); if (b !== got) for (const e of ['', '.js', '.json', '.node', '/package.json', '/index.js', '/index.json']) note('look', b + e); }
      else if (!spec.startsWith('#')) { const pkg = spec.split('/').slice(0, spec[0] === '@' ? 2 : 1).join('/'); for (const d of up(from)) { const p = path.join(d, 'node_modules', pkg); note('look', p); if (there(p)) break; } }
      return r; } });
  append(out, 'on\t.\n');
}
