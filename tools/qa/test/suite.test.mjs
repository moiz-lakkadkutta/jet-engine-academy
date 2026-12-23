/* The suite runner (tools/qa/lib/suite.mjs) on small steps of its own: what it runs, what it may leave out, steps in parts, slots.
     node tools/qa/test/suite.test.mjs        last line "suite runner: N passed, M failed" */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { ROOT } from '../../../kit/lesson/paths.mjs';
for (const k of ['SWARM_SLOT_HELD', 'QA_READS', 'NODE_OPTIONS']) delete process.env[k]; process.env.SWARM_SLOT = 'none';
const tmp = fs.mkdtempSync(path.join(ROOT, 'tools/qa/test/.suite-')), at = f => path.join(tmp, f), put = (f, s) => fs.writeFileSync(at(f), s), rel = f => path.relative(ROOT, at(f)), log = at('log.txt'); process.env.QA_PASSED = at('store');
const S = await import('../lib/suite.mjs'); let pass = 0, fail = 0; const ok = (c, m, got) => { console.log(`${c ? 'ok   ' : 'FAIL '} ${m}${c || got === undefined ? '' : '  · got ' + JSON.stringify(got).slice(0, 600)}`); c ? pass++ : fail++; };
const go = async (steps, o) => { const L = [], was = process.exitCode; await new Promise(r => setTimeout(r, 30)); const r = await S.suite(steps, o, l => L.push(l)); process.exitCode = was; return { ...r, out: L.join('\n') }; }, R = { reuse: true };
try {
  const U = "import fs from 'node:fs'; const u = f => new URL(f, import.meta.url); ";
  put('data.txt', '1'); put('a.mjs', U + "console.log('read ' + fs.readFileSync(u('./data.txt'), 'utf8') + ': 1 passed, 0 failed');"); put('git.mjs', "import { execFileSync } from 'node:child_process'; execFileSync('git', ['--version']); console.log('git done');");
  const A = ['reads a file', [rel('a.mjs')], { counted: true }], G = ['starts git', [rel('git.mjs')]];
  let r = await go([A, G]); ok(!r.bad && /^ok {4}reads a file +read 1/m.test(r.out) && !/NOT RUN|suite:/.test(r.out), 'without options: every step runs, and the lines are the old ones', r.out);
  r = await go([A, G], R); ok(!r.bad && !r.skipped.length, '--reuse with an empty record: every step runs', r.out); ok(/starts git .*\(runs every time: .*git/.test(r.out), 'a step that can never be left out says why', r.out);
  r = await go([A, G], R); ok(r.skipped.join() === 'reads a file' && /^ok {4}starts git/m.test(r.out), 'again: only the step whose inputs are known is left out', r.out); ok(/skipped: 1 steps\n  reads a file: passed .* none of the \d+ things it looked at has changed/.test(r.out) && /1 of them NOT RUN/.test(r.out), 'it is listed with the reason, and counted in the last line', r.out);
  r = await go([A, G]); ok(!r.skipped.length && /^ok {4}reads a file/m.test(r.out), 'without --reuse it runs, whatever the record says', r.out);
  r = await go([['reads a file', [...A[1], 'x'], A[2]]], R); ok(!r.skipped.length, 'other arguments: it runs');
  put('data.txt', '2'); r = await go([A], R); ok(!r.skipped.length && /read 2/.test(r.out), 'its input changed: it runs', r.out);
  put('data.txt', '1'); r = await go([A], R); ok(r.skipped.length === 1, 'the input is back as it was when it passed: left out');
  /* failures */
  put('b.mjs', U + "fs.readFileSync(u('./data.txt')); console.log('3 passed, 1 failed');"); const B = ['says 1 failed, exit 0', [rel('b.mjs')], { counted: true }];
  for (const n of [1, 2]) { r = await go([B], R); ok(r.bad === 1 && !r.skipped.length && /^FAIL/m.test(r.out), `"1 failed" with exit 0 fails a counted step, and is never recorded (run ${n})`, r.out); }
  /* a pass recorded by a milder rule: the old last line is judged by today's rule */
  put('m.mjs', U + "fs.readFileSync(u('./data.txt')); console.log('5 passed, 2 failed');"); const mild = ['mild', [rel('m.mjs')]], strict = ['mild', [rel('m.mjs')], { counted: true }];
  await go([mild], R); r = await go([mild], R); ok(r.skipped.length === 1, 'a step without "counted" that exits 0 is recorded and left out', r.out); for (const n of [1, 2]) { r = await go([strict], R); ok(r.bad === 1 && !r.skipped.length && /^FAIL/m.test(r.out), `once it is a counted step, its old "2 failed" is no pass: it runs, and fails (run ${n})`, r.out); }
  put('n.mjs', U + "fs.readFileSync(u('./data.txt')); console.log('6 passed, 1 failed');"); { const P = await import('../lib/passed.mjs'), it = { file: rel('n.mjs'), args: [], vp: '', sees: false }, notes = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-reads-')); await new Promise(r => setTimeout(r, 30)); const t = Date.now();   // as gates.mjs does it: the exit code alone
    const g = spawnSync(process.execPath, ['--import', pathToFileURL(P.PRELOAD).href, it.file], { cwd: ROOT, encoding: 'utf8', env: { ...P.clean(process.env), QA_READS: notes } }), why = await P.record(it, notes, t, g.stdout.trim()); fs.rmSync(notes, { recursive: true, force: true });
    r = await go([['gate', [it.file]]], R); ok(!why && r.skipped.length === 1, 'a pass the gate command recorded counts for the same step here', [why, r.out]); r = await go([['gate', [it.file], { counted: true }]], R); ok(r.bad === 1 && !r.skipped.length, 'but its "1 failed" is no pass for a counted step', r.out); }
  put('c.mjs', "console.log('all good'); console.error('the cause'); process.exit(1);"); for (const n of [1, 2]) { r = await go([['exit 1', [rel('c.mjs')]]], R); ok(r.bad === 1 && !r.skipped.length && /the cause/.test(r.out), `exit 1 fails a step and shows its output (run ${n})`, r.out); }
  /* the guard */
  put('g1.mjs', "console.log('0 passed, 1 failed'); process.exit(1);"); put('g0.mjs', "console.log('1 passed, 0 failed');"); const guard = f => ['record self-test', [rel(f)], { counted: true, alone: true, guard: true }], first = [A[0], A[1], { counted: true, alone: true }];
  r = await go([first, guard('g1.mjs'), A], R); ok(!r.skipped.length && r.bad === 1 && /--reuse is OFF/.test(r.out), "the record's self-test fails: nothing is left out, not even a step listed before it", r.out);
  r = await go([guard('g0.mjs'), A], R); ok(r.skipped.includes('reads a file'), 'it passes: steps may be left out again', r.out);
  /* parts */
  const P = (body, n = 3) => { put('p.mjs', `const i = process.argv.indexOf('--part'), [k, n] = i < 0 ? [1, 1] : process.argv[i + 1].split('/').map(Number); ${body}`); return ['in parts', [rel('p.mjs')], { counted: true, parts: n }]; }, all = 'let own = 0; for (let c = 0; c < 7; c++) if (c % n === k - 1) own++;', end = "console.log(`p: ${own} passed, 0 failed${n > 1 ? ` · part ${k}/${n}, cases ${own} of 7` : ''}`);";
  r = await go([P(all + end)], { jobs: 2 }); ok(!r.bad && /in parts +all 7 cases ran, in 3 parts/.test(r.out) && (r.out.match(/in parts, part \d/g) || []).length === 3, 'a step in parts: each part runs, and together they ran every case', r.out);
  r = await go([P(all + end)]); ok(!r.bad && /p: 7 passed, 0 failed$/m.test(r.out), 'one job: the step runs whole', r.out);
  r = await go([P(all + 'if (k === 2) own--;' + end)], { jobs: 2 }); ok(r.bad === 1 && /ran 6 of 7 cases/.test(r.out), 'a case that no part ran fails the step', r.out);
  r = await go([P(all + "console.log('p: 7 passed, 0 failed');")], { jobs: 2 }); ok(r.bad === 1 && /does not say how many/.test(r.out), 'parts that do not say what they ran fail the step', r.out);
  r = await go([P(all + "if (k === 3) { console.log('p: 1 passed, 1 failed · part 3/3, cases 2 of 7'); process.exit(1); }" + end)], { jobs: 2 }); ok(r.bad >= 1 && /^FAIL {2}in parts, part 3/m.test(r.out), 'a failure in one part fails the run', r.out);
  ok(S.missing(['cases 1 of 3', 'cases 2 of 4']) !== null && S.missing(['cases 0 of 0']) !== null && S.missing(['cases 1 of 2', 'cases 1 of 2']) === null, 'parts that count different cases, or none at all, fail');
  /* alone, and slots */
  const T = (f, ms) => { put(f, `import fs from 'node:fs'; const w = s => fs.appendFileSync(${JSON.stringify(log)}, s + ' ${f}\\n'); w('start'); await new Promise(r => setTimeout(r, ${ms})); w('end'); console.log('done');`); return rel(f); }, seen = () => { const L = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n') : []; fs.rmSync(log, { force: true }); return L; };
  const W = [['one', [T('t1.mjs', 700)]], ['two', [T('t2.mjs', 700)]], ['writes into the project', [T('t0.mjs', 200)], { alone: true }]];
  await go(W, { jobs: 2 }); let L = seen(); ok(L.slice(0, 2).join() === 'start t0.mjs,end t0.mjs' && L[2].startsWith('start') && L[3].startsWith('start'), 'a step that writes into the project runs first and alone; the others side by side', L);
  await go(W.slice(0, 2)); L = seen(); ok(L.join() === 'start t1.mjs,end t1.mjs,start t2.mjs,end t2.mjs', 'one job: one after the other, in the order of the list', L);
  const slot = at('slot.sh'); fs.writeFileSync(slot, `#!/bin/bash\necho "slot $(basename "$2")" >> ${JSON.stringify(log)}\nexec "$@"\n`, { mode: 0o755 }); process.env.SWARM_SLOT = slot;
  await go([W[0], P(all + end)], { jobs: 2 }); L = seen().filter(l => l.startsWith('slot')); ok(L.length === 4 && L.filter(l => l === 'slot p.mjs').length === 3, 'every step, and every part, takes a slot of its own', L);
  process.env.SWARM_SLOT_HELD = '1'; await go(W.slice(0, 2), { jobs: 2 }); L = seen(); ok(L.join() === 'start t1.mjs,end t1.mjs,start t2.mjs,end t2.mjs', 'started inside a slot: no other slot, one at a time', L); delete process.env.SWARM_SLOT_HELD; process.env.SWARM_SLOT = 'none';
  /* the command */
  ok(S.options(['--reuse', '--jobs', '4']).jobs === 4 && S.options([]).jobs === 1 && !S.options([]).reuse, 'options are read; without any: one job, nothing left out'); for (const a of [['--jobs'], ['--jobs', '0'], ['--jobs', '9'], ['--reues'], ['planted']]) ok(!!S.options(a).bad, `"${a.join(' ')}" is refused`);
  const x = spawnSync(process.execPath, ['tools/test.mjs', '--reues'], { cwd: ROOT, encoding: 'utf8' }); ok(x.status === 2 && /QA_BAD_ARG/.test(x.stderr) && !x.stdout, 'tools/test.mjs with a misspelt option stops with exit 2 and runs nothing');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(`suite runner: ${pass} passed, ${fail} failed`); process.exitCode = fail ? 1 : 0;
