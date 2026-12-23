/* Runs the steps of tools/test.mjs. Each step is [name, [script, ...arguments], options]:
     counted  the script prints "N passed, M failed" but may exit 0 on failure, so the step also needs "0 failed"
     alone    the script writes files into the project for a moment: it runs before the others, with nothing beside it
     parts    N: with more than one job the script runs as N processes, --part 1/N to N/N. Each says "cases A of B" at the end of its last line; together
              they must have run every case, or the step fails
     guard    (with alone) the self-test of the record of passed tests. It runs first; if it fails, nothing is reused in this run
   Without options every step runs, one after the other. jobs: that many side by side, the ones in parts first.
   reuse: a step that passed before with exactly the same inputs is not run (passed.mjs, the record gates.mjs uses). It is listed at the end with the
   reason. A step whose inputs are not known for certain runs every time, and its line says why. A step that failed is never recorded.
   Each process takes a slot of its own through $SWARM_SLOT (default ~/jet/swarm/slot.sh, where it exists; "none" = without). Started inside a slot
   ($SWARM_SLOT_HELD) it takes no other and runs one at a time. */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import * as passed from './passed.mjs'; import { ROOT } from '../../../kit/lesson/paths.mjs';
export function options(argv) {
  const A = { reuse: false, jobs: 1 }; for (let i = 0; i < argv.length; i++) { if (argv[i] === '--reuse') A.reuse = true; else if (argv[i] === '--jobs' && /^[1-8]$/.test(argv[i + 1] || '')) A.jobs = +argv[++i]; else return { bad: `${argv[i]}${argv[i] === '--jobs' ? ' needs a whole number from 1 to 8' : ' is not an option'}` }; }
  return A; }
/* the line a step is judged by, and the verdict */
export const lastLine = (out, counted) => { const L = out.trim().split('\n'); return (counted && L.filter(l => /\d+ passed, \d+ failed/.test(l)).pop()) || L.pop(); };
export const good = (code, last, counted) => code === 0 && (!counted || /(^|\D)0 failed/.test(last));
/* did the parts run every case, once? null = yes, else what is wrong */
export function missing(lasts) { const C = lasts.map(l => /cases (\d+) of (\d+)$/.exec(l)); if (C.some(c => !c)) return 'a part does not say how many cases it ran'; const all = +C[0][2], ran = C.reduce((n, c) => n + +c[1], 0);
  return C.some(c => +c[2] !== all) ? 'the parts count different cases' : ran !== all || !all ? `the parts ran ${ran} of ${all} cases` : null; }
export async function suite(steps, { reuse = false, jobs = 1 } = {}, say = console.log) {
  const T0 = Date.now(), held = !!process.env.SWARM_SLOT_HELD, want = process.env.SWARM_SLOT ?? path.join(os.homedir(), 'jet/swarm/slot.sh'), slot = !held && want !== 'none' && fs.existsSync(want) ? want : null; if (held) jobs = 1;
  const kids = new Set(), stop = s => { for (const k of kids) k.kill('SIGTERM'); process.exit(s === 'SIGINT' ? 130 : 143); }; process.once('SIGINT', stop); process.once('SIGTERM', stop);
  let bad = 0; const skipped = [];
  const run = (args, notes) => new Promise(res => { const cmd = [process.execPath, ...args], [c, ...a] = slot ? [slot, ...cmd] : cmd, env = reuse ? { ...passed.clean(process.env), QA_VIEWPORT: undefined, QA_ARTIFACTS: undefined } : { ...process.env }; let out = '', err = '';
    if (notes) { env.QA_READS = notes; env.NODE_OPTIONS = [process.env.NODE_OPTIONS, `--import ${pathToFileURL(passed.PRELOAD).href}`].filter(Boolean).join(' '); }
    const k = spawn(c, a, { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] }); kids.add(k); k.stdout.on('data', d => out += d); k.stderr.on('data', d => err += d); k.on('error', e => { err += e.message; }); k.on('close', code => { kids.delete(k); res({ code, out, err }); }); });
  const tell = (ok, name, last, x) => { say(`${ok ? 'ok  ' : 'FAIL'}  ${name.padEnd(42)} ${last}`); if (!ok) { bad++; process.exitCode = 1; if (x) say((x.out + x.err).trimEnd()); } };
  const step = async ([name, args, opt = {}]) => { const it = { file: args[0], args: args.slice(1), vp: '', sees: false }, no = passed.whyNot(it.file), was = reuse && !no ? await passed.find(it) : null,
      old = was && good(0, was.last, opt.counted) ? was : null;   // the record may come from a milder rule (gates.mjs, or this step before it was "counted"): its last line must pass today's
    if (old) { skipped.push([name, old]); say(`same  ${name.padEnd(42)} NOT RUN: passed ${old.when.slice(0, 16).replace('T', ' ')} UTC with the same ${old.inputs.length} inputs · ${old.last}`); return; }
    const notes = reuse && !no ? fs.mkdtempSync(path.join(os.tmpdir(), 'qa-reads-')) : null, started = Date.now(), x = await run(args, notes), last = lastLine(x.out, opt.counted), ok = good(x.code, last, opt.counted);
    const why = !reuse || !ok ? null : notes ? await passed.record(it, notes, started, last) : no; if (notes) fs.rmSync(notes, { recursive: true, force: true });
    if (opt.guard && !ok && reuse) { reuse = false; say('--reuse is OFF: the self-test of the record fails, so every step runs'); }
    tell(ok, name, `${last}${why ? `  (runs every time: ${why})` : ''}`, x); };
  /* a step in parts: each part is a job, the last one to end adds them up */
  const part = (s, k, box) => async () => { const [name, args, opt] = s, x = await run([...args, '--part', `${k}/${opt.parts}`]), last = lastLine(x.out, opt.counted), ok = good(x.code, last, opt.counted); tell(ok, `${name}, part ${k}`, last, x); box.push(last);
    if (box.length === opt.parts) { const m = missing(box); tell(!m, name, m || `all ${/of (\d+)$/.exec(last)[1]} cases ran, in ${opt.parts} parts${reuse ? '  (runs every time: it starts git and copies the project)' : ''}`); } };
  /* the record's own self-test comes first: nothing may be left out before it has passed */
  for (const s of steps.filter(s => s[2]?.alone).sort((a, b) => !!b[2].guard - !!a[2].guard)) await step(s);
  const rest = steps.filter(s => !s[2]?.alone), cut = jobs > 1 ? rest.filter(s => s[2]?.parts > 1) : [];
  const todo = [...cut.flatMap(s => { const box = []; return Array.from({ length: s[2].parts }, (_, i) => part(s, i + 1, box)); }), ...rest.filter(s => !cut.includes(s)).map(s => () => step(s))];
  await Promise.all(Array.from({ length: jobs }, async () => { while (todo.length) await todo.shift()(); }));
  process.removeListener('SIGINT', stop); process.removeListener('SIGTERM', stop);
  if (skipped.length) { say(`\nskipped: ${skipped.length} steps`); for (const [name, o] of skipped) say(`  ${name}: passed ${o.when.slice(0, 16).replace('T', ' ')} UTC, and none of the ${o.inputs.length} things it looked at has changed`); }
  if (reuse || jobs > 1) say(`\nsuite: ${steps.length} steps, ${bad} failed, ${skipped.length} of them NOT RUN (unchanged since they passed), ${((Date.now() - T0) / 1000).toFixed(0)} s`);
  return { bad, skipped: skipped.map(s => s[0]) };
}
