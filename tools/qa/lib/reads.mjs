/* Loaded into a test with `node --import` by tools/qa/gates.mjs --reuse: writes down every path the test, and every node program it starts,
   looks at (content, listing or mere existence), so its result can be reused only while all of them are unchanged.
   $QA_READS is the folder for the notes, one file per process. A program other than node or Playwright's browser is noted as "unknown": what it reads can't be seen. */
import fs from 'node:fs'; import cp from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import module, { syncBuiltinESMExports } from 'node:module'; import wt from 'node:worker_threads';
const dir = process.env.QA_READS;
if (dir) {
  const append = fs.appendFileSync, out = path.join(dir, `${process.pid}-${wt.threadId}.txt`), seen = new Set(); let busy = false;
  const note = (kind, p) => { if (busy) return; busy = true; try { let s = p instanceof URL || /^file:/.test(String(p)) ? fileURLToPath(p) : Buffer.isBuffer(p) ? p.toString() : p; if (typeof s === 'string') { s = path.resolve(s); const l = `${kind}\t${s}`; if (!seen.has(l)) { seen.add(l); append(out, l + '\n'); } } } catch { append(out, `unknown\t${kind} ${String(p)}\n`); } finally { busy = false; } };
  const wrap = (o, names, kind) => { for (const n of names) { const f = o[n]; if (typeof f !== 'function') continue; const w = function (p, ...a) { if (typeof p !== 'number' && !(p && typeof p === 'object' && 'fd' in p)) note(kind, p); return f.call(this, p, ...a); }; Object.assign(w, f); o[n] = w; } };
  const file = ['readFile', 'readFileSync', 'createReadStream', 'open', 'openSync', 'openAsBlob', 'copyFile', 'copyFileSync', 'cp', 'cpSync', 'readlink', 'readlinkSync', 'realpath', 'realpathSync'], look = ['stat', 'statSync', 'lstat', 'lstatSync', 'exists', 'existsSync', 'access', 'accessSync'], list = ['readdir', 'readdirSync', 'opendir', 'opendirSync', 'glob', 'globSync', 'watch', 'watchFile'];
  for (const o of [fs, fs.promises]) { wrap(o, file, 'file'); wrap(o, look, 'look'); wrap(o, list, 'list'); }
  const mine = c => /(^|\/)node$/.test(c) || c === process.execPath || /\/ms-playwright\//.test(c);
  for (const n of ['spawn', 'spawnSync', 'execFile', 'execFileSync', 'exec', 'execSync']) { const f = cp[n]; cp[n] = function (c, ...a) { const env = a.find(x => x && typeof x === 'object' && !Array.isArray(x))?.env;
    if (n.startsWith('exec') && !/File/.test(n) || !mine(String(c)) || (/node$/.test(String(c)) && env && env.QA_READS !== dir)) append(out, `unknown\tstarts ${String(c).slice(0, 80)}\n`); const k = f.call(this, c, ...a); if (/\/ms-playwright\//.test(String(c))) browser(k); return k; }; }
  /* the browser reads files by itself once it is sent to a file: address, unseen here. Playwright talks to it over a pipe: any file: address there ends the record */
  function browser(k) { const pipe = k?.stdio?.[3]; if (typeof pipe?.write !== 'function') { append(out, 'unknown\ta browser whose messages cannot be read\n'); return; }
    const w = pipe.write; let tail = '', told = false; pipe.write = function (d, ...a) { if (!told) { const s = tail + String(d); if (/file:/i.test(s)) { told = true; append(out, 'unknown\topens pages by file: address\n'); } tail = s.slice(-8); } return w.call(this, d, ...a); }; append(out, 'browser\t.\n'); }
  const W = wt.Worker; wt.Worker = class extends W { constructor(...a) { append(out, 'unknown\ta worker thread\n'); super(...a); } };
  syncBuiltinESMExports();
  module.registerHooks({ load(url, ctx, next) { if (url.startsWith('file:')) note('file', url); return next(url, ctx); } });
  append(out, 'on\t.\n');
}
