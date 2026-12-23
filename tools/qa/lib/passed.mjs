/* The record of passed tests (tools/qa/gates.mjs --reuse). A pass is reused only when everything the test looked at is as it was: each file's
   content, each folder's listing, each path that was missing; also node, the browser, the system, the test's arguments and the variables it names.
   Never used for the version that gets merged: there every test runs (gates.mjs without --reuse).
   A test is never recorded when its inputs can't be listed with certainty: it opens pages by file: address (the browser reads those itself), it
   starts another program, it needed a retry, or a file changed while it ran. */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { ROOT } from '../../../kit/lesson/paths.mjs';
const sha = b => createHash('sha256').update(b).digest('hex').slice(0, 32), KEEP = 20;
export const store = () => process.env.QA_PASSED || path.join(os.homedir(), '.cache/jet-qa/passed');
export const PRELOAD = fileURLToPath(new URL('./reads.mjs', import.meta.url));
/* the state of one path now: a file's content, a folder's listing, or that it is missing */
function state(kind, p, memo) { const k = kind + p; if (memo.has(k)) return memo.get(k); let v;
  try { const st = fs.statSync(p); if (st.isDirectory()) v = kind === 'list' || kind === 'file' ? 'list:' + sha(fs.readdirSync(p, { withFileTypes: true }).map(e => `${e.name}${e.isDirectory() ? '/' : e.isSymbolicLink() ? '@' : ''}`).sort().join('\n')) : 'folder';
    else v = st.isFile() ? 'file:' + sha(fs.readFileSync(p)) : 'other'; } catch (e) { v = 'missing:' + e.code; }
  memo.set(k, v); return v; }
const rel = p => p.startsWith(ROOT) ? './' + p.slice(ROOT.length) : p + '' === ROOT.replace(/\/$/, '') ? './' : p, abs = p => p.startsWith('./') ? path.join(ROOT, p.slice(2)) : p;
const real = p => { try { return fs.realpathSync(p); } catch { return p; } }, TMP = [os.tmpdir(), real(os.tmpdir())].map(p => p.replace(/\/$/, '') + '/');
/* what the test's own source says: every local file it imports */
function sources(file, seen = new Map()) { const f = path.resolve(ROOT, file); if (seen.has(f)) return seen; let s = ''; try { s = fs.readFileSync(f, 'utf8'); } catch { /* the run reports it */ } seen.set(f, s);
  for (const m of s.matchAll(/(?:from|import|import\()\s*['"](\.[^'"]+)['"]/g)) if (!/node_modules/.test(m[1])) sources(path.resolve(path.dirname(f), m[1]), seen); return seen; }
/* an early no, from the source alone; the run itself has the last word (reads.mjs sees every address the browser is sent to) */
export function whyNot(file) { return /file:\/\//.test([...sources(file).values()].join('\n')) ? 'opens pages by file: address' : null; }
let sys; const system = async () => sys ??= await (async () => { let b = 'no browser'; try { const { chromium } = await import('../node_modules/playwright/index.mjs'), e = chromium.executablePath(), st = fs.statSync(e); b = `${e} ${st.size} ${st.mtimeMs}`; } catch { /* none */ } return [process.version, process.arch, os.release(), b].join('|'); })();
async function id(run) { const names = [...new Set([...sources(run.file).values()].flatMap(s => [...s.matchAll(/process\.env\.(\w+)/g)].map(m => m[1])))].filter(n => !['QA_ARTIFACTS', 'QA_READS', 'QA_VIEWPORT'].includes(n)).sort();
  return sha(JSON.stringify([run.file, run.args, run.sees === false ? 'any' : run.vp, await system(), names.map(n => [n, process.env[n] ?? null])])); }
const at = k => path.join(store(), k + '.json'), load = k => { try { const j = JSON.parse(fs.readFileSync(at(k), 'utf8')); return Array.isArray(j) ? j : []; } catch { return []; } };
export async function find(run, memo = new Map()) { if (whyNot(run.file)) return null; for (const r of load(await id(run))) if (r.inputs.length && r.inputs.every(([kind, p, v]) => state(kind, abs(p), memo) === v)) return r; return null; }
/* after a pass: `notes` is the folder reads.mjs wrote to. Returns null when recorded, else the reason why not */
export async function record(run, notes, started, last) { const no = whyNot(run.file); if (no) return no; const lines = fs.readdirSync(notes).flatMap(f => fs.readFileSync(path.join(notes, f), 'utf8').split('\n')).filter(Boolean).map(l => l.split('\t'));
  if (!lines.some(l => l[0] === 'on')) return 'its reads were not noted'; const bad = lines.find(l => l[0] === 'unknown'); if (bad) return bad[1];
  const memo = new Map(), inputs = []; for (const l of new Set(lines.filter(l => l[1] !== '.').map(l => l.join('\t')))) { const [kind, p] = l.split('\t'); if (TMP.some(t => p.startsWith(t)) && !p.startsWith(ROOT) || p.startsWith('/dev/')) continue;
    try { const st = fs.statSync(p); if (st.isFile() && (st.mtimeMs >= started || st.ctimeMs >= started)) return `${rel(p)} changed while it ran`; } catch { /* missing: recorded as such */ } inputs.push([kind, rel(p), state(kind, p, memo)]); }
  if (!inputs.some(([, p]) => p === './' + run.file)) return 'the test itself is not among its reads';
  const k = await id(run); fs.mkdirSync(store(), { recursive: true }); const t = `${at(k)}.${process.pid}.tmp`; fs.writeFileSync(t, JSON.stringify([{ when: new Date().toISOString(), test: run.file, last, inputs }, ...load(k)].slice(0, KEEP))); fs.renameSync(t, at(k)); return null; }
