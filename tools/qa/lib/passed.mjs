/* The record of passed tests (tools/qa/gates.mjs --reuse). A pass is reused only when everything the test looked at is as it was: each file's
   content, each folder's listing, each path that was missing; also node, the browser program, the system, the test's arguments and its whole
   environment (a test under --reuse gets `clean(process.env)`: what a terminal or an assistant sets for itself is left out, so no test can see it).
   gates.mjs lists every test it skips this way.
   THE RULE: a test is recorded only when every way it reads is on the lists in reads.mjs. Anything else (a whole folder at once, vm, a file outside the
   project, another program, a server it did not start, a page by file: address) means it runs every time. So does a retry, or a change during the run. */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { sig, sha } from './sig.mjs';
import { ROOT } from '../../../kit/lesson/paths.mjs';
const KEEP = 20;
export const store = () => process.env.QA_PASSED || path.join(os.homedir(), '.cache/jet-qa/passed');
export const PRELOAD = fileURLToPath(new URL('./reads.mjs', import.meta.url));
/* the state of one path now: a file's content, a folder's listing, or that it is missing. A content is read again whenever the file's size, time or
   identity differs, so a change during a long gate run is seen. The browser program ("prog") is known by its size and time: it is too big to read */
const read = new Map();
function state(kind, p) { const now = sig(kind, p); if (!now.startsWith('file:')) return now; if (kind === 'prog') return now.replace(/^file:\d+:/, 'prog:')
    .replace(/:[^:]*:[^:]*$/, ''); const old = read.get(p); if (old?.now === now) return old.v;
  let v; try { v = `file:${sha(fs.readFileSync(p))}:${now.split(':').pop()}`; } catch (e) { return 'missing:' + e.code; } if (sig(kind, p) === now) read.set(p, { now, v }); return v; }
const rel = p => p.startsWith(ROOT) ? './' + p.slice(ROOT.length) : p + '' === ROOT.replace(/\/$/, '') ? './' : p, abs = p => p.startsWith('./') ? path.join(ROOT, p.slice(2)) : p;
const real = p => { try { return fs.realpathSync(p); } catch { return p; } }, TMP = [os.tmpdir(), real(os.tmpdir())].map(p => p.replace(/\/$/, '') + '/');
/* what the test's own source says: every local file it imports */
function sources(file, seen = new Map()) { const f = path.resolve(ROOT, file); if (seen.has(f)) return seen; let s = ''; try { s = fs.readFileSync(f, 'utf8'); } catch { /* the run reports it */ } seen.set(f, s);
  for (const m of s.matchAll(/(?:from|import|import\()\s*['"](\.[^'"]+)['"]/g)) if (!/node_modules/.test(m[1])) sources(path.resolve(path.dirname(f), m[1]), seen); return seen; }
/* an early no, from the source alone; the run itself has the last word (reads.mjs sees every address the browser is sent to) */
export function whyNot(file) { return /file:\/\//.test([...sources(file).values()].join('\n')) ? 'opens pages by file: address' : null; }
let sys; const system = async () => sys ??= await (async () => { let b = 'no browser'; try { const { chromium } = await import('../node_modules/playwright/index.mjs'), e = chromium.executablePath(), st = fs.statSync(e); b = `${e} ${st.size} ${st.mtimeMs}`; } catch { /* none */ } return [process.version, process.arch, os.release(), b].join('|'); })();
/* the environment a test gets under --reuse, and that belongs to its record. PATH is fixed: a test that starts a program other than node is never recorded */
const OWN = /^(_|__CF.*|PWD|OLDPWD|SHLVL|TERM.*|COLORTERM|ITERM.*|LC_TERMINAL.*|GHOSTTY_.*|CMUX_.*|HERDR_.*|TMUX.*|CLAUDE.*|CODEX.*|AI_AGENT|FARM_ANT|SSH_.*|XPC_.*|COMMAND_MODE|GIT_EDITOR|MANPATH|XDG_DATA_DIRS|OSLogRateLimit|SECURITYSESSIONID)$/;
export const clean = env => ({ ...Object.fromEntries(Object.entries(env).filter(([n]) => !OWN.test(n))), PATH: [path.dirname(process.execPath), '/opt/homebrew/bin', '/usr/local/bin', '/usr/bin', '/bin', '/usr/sbin', '/sbin'].join(':') });
/* the runner's own: where to write, where the record is, which queue. The viewport counts when the test can see it */
const RUNNER = ['QA_ARTIFACTS', 'QA_READS', 'QA_VIEWPORT', 'QA_PASSED', 'SWARM_SLOT', 'SWARM_SLOTS'];
async function id(run) { return sha(JSON.stringify([run.file, run.args, run.sees === false ? 'any' : run.vp, await system(), Object.entries(clean(process.env)).filter(([n]) => !RUNNER.includes(n)).sort(([a], [b]) => a < b ? -1 : 1)])); }
const at = k => path.join(store(), k + '.json'), load = k => { try { const j = JSON.parse(fs.readFileSync(at(k), 'utf8')); return Array.isArray(j) ? j : []; } catch { return []; } };
export async function find(run) { if (whyNot(run.file)) return null; for (const r of load(await id(run))) if (r.inputs.length && r.inputs.every(([kind, p, v]) => state(kind, abs(p)) === v)) return r; return null; }
/* after a pass: `notes` is the folder reads.mjs wrote to. Returns null when recorded, else the reason why not */
export async function record(run, notes, started, last) { const no = whyNot(run.file); if (no) return no; const files = fs.readdirSync(notes).map(f => fs.readFileSync(path.join(notes, f), 'utf8')), lines = files.flatMap(t => t.split('\n')).filter(Boolean).map(l => l.split('\t'));
  if (!lines.some(l => l[0] === 'on')) return 'its reads were not noted'; const KNOWN = ['on', 'file', 'look', 'list', 'prog', 'real', 'browser', 'closed', 'serves', 'asks'], bad = lines.find(l => !KNOWN.includes(l[0])); if (bad) return bad[1] || bad[0];
  /* the servers a browser asked are written down when its program ends: one that was killed never did */
  if (files.some(t => /^browser\t/m.test(t) && !/^closed\t/m.test(t))) return 'a program with a browser was killed before it wrote down what it asked';
  const own = new Set(lines.filter(l => l[0] === 'serves').map(l => l[1])), far = lines.find(l => l[0] === 'asks' && !own.has(l[1])); if (far) return `talks to a server it did not start (${far[1]})`;
  const inputs = []; for (const l of new Set(lines.filter(l => ['file', 'look', 'list', 'prog', 'real'].includes(l[0])).map(l => l.join('\t')))) { const [kind, p, then] = l.split('\t'); if (p.startsWith('/dev/')) continue;
    /* the test's own temp files are no input (reads.mjs reports the ones that were there before); one that is missing is */
    if (TMP.some(t => (p + '/').startsWith(t)) && !p.startsWith(ROOT) && !(then.startsWith('missing') && sig(kind, p) === then)) continue;
    try { const st = fs.statSync(p); if (st.isFile() && (st.mtimeMs >= started || st.ctimeMs >= started)) return `${rel(p)} changed while it ran`; } catch { /* missing: compared below */ }
    const v = state(kind, p); if (sig(kind, p) !== then) return `${rel(p)} changed while it ran`; inputs.push([kind, rel(p), v]); }
  if (!inputs.some(([, p]) => p === './' + run.file)) return 'the test itself is not among its reads';
  const k = await id(run); fs.mkdirSync(store(), { recursive: true }); const t = `${at(k)}.${process.pid}.tmp`; fs.writeFileSync(t, JSON.stringify([{ when: new Date().toISOString(), test: run.file, last, inputs }, ...load(k)].slice(0, KEEP))); fs.renameSync(t, at(k)); return null; }
