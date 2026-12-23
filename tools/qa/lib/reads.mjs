/* Loaded into a test with `node --import` by tools/qa/gates.mjs --reuse: writes down every path the test, and every node program it starts,
   looks at (content, listing or mere existence) and how it was at that moment, the ports it serves and the servers it asks,
   so its result can be reused only while all of them are unchanged.
   $QA_READS is the folder for the notes, one file per process. A program other than node or Playwright's browser is noted as "unknown": what it reads can't be seen. */
import fs from 'node:fs'; import cp from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import module, { syncBuiltinESMExports } from 'node:module'; import wt from 'node:worker_threads'; import net from 'node:net'; import { sig } from './sig.mjs';
const dir = process.env.QA_READS, LOOP = /^(localhost|127\.0\.0\.1|\[?::1\]?|0\.0\.0\.0)$/;
if (dir) {
  const append = fs.appendFileSync, out = path.join(dir, `${process.pid}-${wt.threadId}.txt`), seen = new Set(); let busy = false;
  const note = (kind, p) => { if (busy) return; busy = true; try { let s = p instanceof URL || /^file:/.test(String(p)) ? fileURLToPath(p) : Buffer.isBuffer(p) ? p.toString() : p; if (typeof s === 'string') { s = path.resolve(s); const l = `${kind}\t${s}`; if (!seen.has(l)) { seen.add(l); append(out, `${l}\t${sig(kind, s)}\n`); } } } catch { append(out, `unknown\t${kind} ${String(p)}\n`); } finally { busy = false; } };
  const wrap = (o, names, kind) => { for (const n of names) { const f = o[n]; if (typeof f !== 'function') continue; const w = function (p, ...a) { if (typeof p !== 'number' && !(p && typeof p === 'object' && 'fd' in p)) note(kind, p); return f.call(this, p, ...a); }; Object.assign(w, f); o[n] = w; } };
  const file = ['readFile', 'readFileSync', 'createReadStream', 'open', 'openSync', 'openAsBlob', 'copyFile', 'copyFileSync', 'cp', 'cpSync', 'readlink', 'readlinkSync', 'realpath', 'realpathSync'], look = ['stat', 'statSync', 'lstat', 'lstatSync', 'exists', 'existsSync', 'access', 'accessSync'], list = ['readdir', 'readdirSync', 'opendir', 'opendirSync', 'glob', 'globSync', 'watch', 'watchFile'];
  for (const o of [fs, fs.promises]) { wrap(o, file, 'file'); wrap(o, look, 'look'); wrap(o, list, 'list'); }
  const mine = c => /(^|\/)node$/.test(c) || c === process.execPath || /\/ms-playwright\//.test(c);
  const say = (kind, what) => { const l = `${kind}\t${what}`; if (!seen.has(l)) { seen.add(l); append(out, l + '\n'); } };
  /* the ports this test opens, and the ones it asks. A socket file counts as a server it did not start */
  const listen = net.Server.prototype.listen; net.Server.prototype.listen = function (...a) { this.once('listening', () => { const at = this.address(); if (at?.port) say('serves', at.port); }); return listen.apply(this, a); };
  const connect = net.Socket.prototype.connect; net.Socket.prototype.connect = function (...a) { const o = Array.isArray(a[0]) ? a[0][0] : a[0], q = o && typeof o === 'object' ? o : typeof o === 'number' || /^\d+$/.test(o) ? { port: o, host: a[1] } : { path: o }; const h = typeof q.host === 'string' ? q.host : 'localhost'; say('asks', q.port && LOOP.test(h) ? q.port : q.path || `${h}:${q.port}`); return connect.apply(this, a); };
  const watched = e => e?.QA_READS === dir && /reads\.mjs/.test(e.NODE_OPTIONS || '');
  for (const n of ['spawn', 'spawnSync', 'execFile', 'execFileSync', 'exec', 'execSync']) { const f = cp[n]; cp[n] = function (c, ...a) { const env = a.find(x => x && typeof x === 'object' && !Array.isArray(x))?.env;
    if (n.startsWith('exec') && !/File/.test(n) || !mine(String(c)) || (/node$/.test(String(c)) && !watched(env || process.env))) append(out, `unknown\tstarts ${String(c).slice(0, 80)}\n`); const k = f.call(this, c, ...a); if (/\/ms-playwright\//.test(String(c))) { note('prog', String(c)); browser(k); } return k; }; }
  const fork = cp.fork; cp.fork = function (c, ...a) { if (!watched(a.find(x => x && typeof x === 'object' && !Array.isArray(x))?.env || process.env)) append(out, `unknown\tstarts ${String(c).slice(0, 80)}\n`); return fork.call(this, c, ...a); };
  /* the browser reads files by itself once it is sent to a file: address, unseen here. Playwright talks to it over a pipe: any file: address there ends the record */
  function browser(k) { const pipe = k?.stdio?.[3]; if (typeof pipe?.write !== 'function') { append(out, 'unknown\ta browser whose messages cannot be read\n'); return; }
    const w = pipe.write; let tail = '', told = false; pipe.write = function (d, ...a) { if (!told) { const s = tail + String(d); if (/file:/i.test(s)) { told = true; append(out, 'unknown\topens pages by file: address\n'); } tail = s.slice(-8); } return w.call(this, d, ...a); }; append(out, 'browser\t.\n');
    /* and every page, script or picture that reached it: from this test's own server, or from one it did not start */
    const from = k.stdio[4]; let rest = ''; if (typeof from?.on !== 'function') { append(out, 'unknown\ta browser whose messages cannot be read\n'); return; }
    from.on('data', d => { const M = (rest + d.toString('latin1')).split('\0'); rest = M.pop(); for (const m of M) if (/"method":"Network\.(responseReceived|webSocketCreated|webTransportCreated)"/.test(m.slice(0, 200))) { let u; try { const j = JSON.parse(m).params; u = new URL(j.response?.url || j.url); } catch { append(out, 'unknown\ta browser message that cannot be read\n'); continue; } if (/^(https?|wss?):$/.test(u.protocol)) say('asks', LOOP.test(u.hostname) && u.port ? u.port : u.host); } }); }
  const W = wt.Worker; wt.Worker = class extends W { constructor(...a) { append(out, 'unknown\ta worker thread\n'); super(...a); } };
  syncBuiltinESMExports();
  module.registerHooks({ load(url, ctx, next) { if (url.startsWith('file:')) note('file', url); return next(url, ctx); } });
  append(out, 'on\t.\n');
}
