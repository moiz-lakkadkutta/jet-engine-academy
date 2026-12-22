#!/usr/bin/env node
/* Self-test of tools/panel.mjs with a fake runAgent: nothing spawns `claude`, nothing touches a real unit folder. Each case
   builds a throwaway tree in the OS temp dir (one unit t1 with a brief naming P8 and P13, the real personas.md and prompt
   template) and removes it in finally. Run: node tools/panel.mjs --self-test (or node tools/panel/test.mjs).
   Last line: "panel: N passed, M failed". */
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chmodSync } from 'node:fs';
import { main, parseReply, readRounds, ROOT, CORE, NOVICE, claudeAgent, agentEnv } from '../panel.mjs';

const UNIT = 'modules/05-test/lessons/t1/';
/* a valid reply; opts: findings [[severity, step, what, fix]], exit 'yes'|'no', persona override */
export function reply(persona, { findings = [], exit = 'yes', id = persona } = {}) {
  const L = ['Report text first.', '', '```', '=== PANEL RESULT ===', `persona: ${id}`, 'scores: clarity 7 | depth 6 | engagement 5 | come back 6 | trust 8'];
  L.push(...(findings.length ? findings.map(f => `finding: ${f.join(' | ')}`) : ['finding: none']));
  if (persona === NOVICE) L.push(`exit task completed: ${exit}`, 'first try: Check q1 | right | 2.5', 'first try: Watch step 4 | wrong | forgot units', exit === 'no' ? 'stuck: Do task | slider never passed' : 'stuck: none');
  L.push('=== END PANEL RESULT ===', '```');
  return L.join('\n');
}

function tree() {
  const root = mkdtempSync(join(tmpdir(), 'panel-test-')) + '/';
  mkdirSync(root + UNIT, { recursive: true });
  writeFileSync(root + UNIT + 'lesson.js', '// fake\n'); writeFileSync(root + UNIT + 'index.html', '<!DOCTYPE html>\n');
  writeFileSync(root + UNIT + 'brief.md', '# t1 brief\n\n## Personas\n\n- P8\n- P13\n\n## Exit task\n\nDesign the slowest fan that works.\n');
  mkdirSync(root + 'docs/lessons/testing', { recursive: true }); mkdirSync(root + 'tools/panel', { recursive: true });
  cpSync(ROOT + 'docs/lessons/testing/personas.md', root + 'docs/lessons/testing/personas.md');
  cpSync(ROOT + 'tools/panel/prompt.md', root + 'tools/panel/prompt.md');
  return root;
}

/* fake runner: script[persona] is a list of responses used in turn (the last one repeats); a response is a reply string,
   { ok: false, error }, or 'throw'. Default: a clean reply. Records every call. */
function fake(script = {}) {
  const calls = [];
  const runAgent = async ({ persona, prompt, model }) => {
    calls.push({ persona, prompt, model });
    const list = script[persona], n = calls.filter(c => c.persona === persona).length;
    const r = list ? list[Math.min(n, list.length) - 1] : reply(persona);
    if (r === 'throw') throw new Error('runner died');
    return typeof r === 'string' ? { ok: true, text: r, costUSD: 1.25 } : { costUSD: 0.5, ...r };
  };
  return { runAgent, calls, count: p => calls.filter(c => c.persona === p).length };
}

async function run(root, argv, f) {
  const out = [], err = [];
  const code = await main(argv, { root, runAgent: f.runAgent, build: f.build, fetchPage: f.fetchPage, log: s => out.push(s), err: s => err.push(s), now: () => new Date('2026-12-20T10:00:00Z') });
  return { code, out: out.join('\n'), err: err.join('\n'), md: existsSync(root + UNIT + 'panel.md') ? readFileSync(root + UNIT + 'panel.md', 'utf8') : null };
}

export async function selfTest() {
  let pass = 0, fail = 0;
  const t = (name, ok, info = '') => { if (ok) pass++; else { fail++; console.log(`FAIL ${name}${info ? ' · ' + info : ''}`); } };
  const ALL = [...CORE, 'P8', 'P13', NOVICE];
  const cases = [
    ['all complete, no High: PASS, exit 0, one call each, cost and prompt hash recorded', async root => {
      const f = fake(), r = await run(root, ['--unit', 't1'], f);
      t('PASS exit 0', r.code === 0, r.err || r.out);
      t('8 agents, once each, on opus', ALL.every(p => f.count(p) === 1) && f.calls.length === 8 && f.calls.every(c => c.model === 'opus'));
      t('round 1 PASS section', /^## Round 1 · attempt 1 · PASS$/m.test(r.md || ''));
      t('cost recorded (8 × $1.25 = $10.00)', /cost this run: \$10\.00/.test(r.md) && /\| P4 \| 7 \| 6 \| 5 \| 6 \| 8 \| complete \| 1 \| \$1\.25 \| `[0-9a-f]{12}` \|/.test(r.md));
      t('prompt hash recorded', /prompt hash: `[0-9a-f]{12}`/.test(r.md));
      t('model recorded', /model: opus/.test(r.md));
      t('learning gate block', /exit task completed: \*\*yes\*\*/.test(r.md) && /Watch step 4 \\\| wrong/.test(r.md));
      t('novice prompt is cold, testers are not', /fresh novice/.test(f.calls.find(c => c.persona === NOVICE).prompt) && !/fresh novice/.test(f.calls.find(c => c.persona === 'P4').prompt));
      t('brief exit task in prompt', f.calls.every(c => /Design the slowest fan that works/.test(c.prompt)));
      t('no temp file left', !readdirSync(root + UNIT).some(n => n.includes('.tmp-')));
    }],
    ['one High: FAIL, findings sorted, one row per finding', async root => {
      const f = fake({ P4: [reply('P4', { findings: [['Low', 'step 2', 'tiny', 'polish'], ['High', 'step 7', 'wrong sign', 'fix sign']] })], P2: [reply('P2', { findings: [['Medium', 'Do', 'slider small', 'bigger']] })] });
      const r = await run(root, ['--unit', 't1'], f);
      t('FAIL exit 1', r.code === 1 && /· FAIL$/m.test(r.md || ''));
      const rows = (r.md || '').split('\n').filter(l => /^\| \d+ \| (Blocker|High|Medium|Low) /.test(l));
      t('3 rows, High first', rows.length === 3 && /^\| 1 \| High \| P4 \| step 7 \| wrong sign \| fix sign \|$/.test(rows[0]) && / Medium /.test(rows[1]) && / Low /.test(rows[2]), rows.join(' / '));
    }],
    ['a persona fails 3 times: INCOMPLETE, cause named, exactly 2 retries, exit 1', async root => {
      const f = fake({ P5: [{ ok: false, error: 'browser crashed' }] }), r = await run(root, ['--unit', 't1'], f);
      t('exit 1', r.code === 1);
      t('P5 tried 3 times (2 retries)', f.count('P5') === 3, String(f.count('P5')));
      t('INCOMPLETE section written', /^## Round 1 · attempt 1 · INCOMPLETE$/m.test(r.md || ''));
      t('persona and cause in report', /- P5: agent failed: browser crashed \(3 attempts\)/.test(r.md));
      t('PANEL_INCOMPLETE line names P5', /^PANEL_INCOMPLETE: P5 failed 3 times \(agent failed: browser crashed\) · /m.test(r.err), r.err);
      t('others ran once', f.count('P4') === 1 && f.count(NOVICE) === 1);
      t('not counted', /cap: no \(INCOMPLETE\)/.test(r.md));
    }],
    ['fails once then succeeds: complete', async root => {
      const f = fake({ P6: [{ ok: false, error: 'timeout' }, reply('P6')] }), r = await run(root, ['--unit', 't1'], f);
      t('PASS', r.code === 0, r.err); t('2 calls', f.count('P6') === 2);
      t('attempts 2, cost of both', /\| P6 \| 7 \| 6 \| 5 \| 6 \| 8 \| complete \| 2 \| \$1\.75 \|/.test(r.md));
    }],
    ['unparsable reply is retried', async root => {
      const f = fake({ P2: ['I liked it!', reply('P2').replace('trust 8', 'trust great'), reply('P2')] }), r = await run(root, ['--unit', 't1'], f);
      t('PASS after 3 attempts', r.code === 0 && f.count('P2') === 3, `${r.code} ${f.count('P2')}`);
      const g = fake({ P2: ['no block at all'] }), r2 = await run(tree2(root), ['--unit', 't1'], g);
      t('never parsable: INCOMPLETE with the parse cause', r2.code === 1 && /- P2: unusable reply: no result block in the reply \(3 attempts\)/.test(r2.md || ''));
    }],
    ['novice says no: High finding, FAIL', async root => {
      const f = fake({ [NOVICE]: [reply(NOVICE, { exit: 'no' })] }), r = await run(root, ['--unit', 't1'], f);
      t('FAIL', r.code === 1 && /· FAIL$/m.test(r.md || ''));
      t('High row for the novice', /^\| 1 \| High \| novice \| Do \(exit task\) \| The novice could not complete the exit task/m.test(r.md));
      t('exit task no recorded', /exit task completed: \*\*no\*\*/.test(r.md) && /slider never passed/.test(r.md));
    }],
    ['novice without the exit-task line is unparsable', async () => {
      t('cause', /exit task/.test(parseReply(reply('P1', {}).replace('persona: P1', 'persona: novice'), NOVICE, true).cause || ''));
      t('a tester block parses', parseReply(reply('P4'), 'P4', false).ok);
      t('wrong persona refused', !parseReply(reply('P4'), 'P5', false).ok);
      t('bad severity refused', !parseReply(reply('P4', { findings: [['Major', 'x', 'y', 'z']] }), 'P4', false).ok);
    }],
    ['Fable refused in code: exit 2, no agent started', async root => {
      for (const m of ['fable', 'FABLE', 'claude-fable-1', 'Fable-5']) {
        const f = fake(), r = await run(root, ['--unit', 't1', '--model', m], f);
        t(`--model ${m} → PANEL_FABLE exit 2`, r.code === 2 && /^PANEL_FABLE: /.test(r.err) && f.calls.length === 0, r.err);
      }
      const f = fake(), r = await run(root, ['--unit', 't1', '--model=fable', '--dry-run'], f);
      t('--model=fable with --dry-run also refused', r.code === 2 && /^PANEL_FABLE/.test(r.err));
      const g = fake(), r2 = await run(root, ['--unit', 't1', '--model', 'haiku'], g);
      t('other models refused as usage', r2.code === 2 && /^PANEL_USAGE/.test(r2.err) && g.calls.length === 0);
      t('no report written', r.md === null && r2.md === null);
    }],
    ['--resume reruns only the missing persona', async root => {
      const f = fake({ P13: [{ ok: false, error: 'x' }] }), r = await run(root, ['--unit', 't1'], f);
      t('first run INCOMPLETE', r.code === 1);
      const g = fake(), r2 = await run(root, ['--unit', 't1', '--resume'], g);
      t('resume: only P13 ran', g.calls.length === 1 && g.count('P13') === 1, g.calls.map(c => c.persona).join(','));
      t('resume PASS, same round, attempt 2', r2.code === 0 && /^## Round 1 · attempt 2 · PASS$/m.test(r2.md || ''));
      t('INCOMPLETE attempt kept', /^## Round 1 · attempt 1 · INCOMPLETE$/m.test(r2.md));
      t('resumed rows marked', /\| P4 \| 7 \| 6 \| 5 \| 6 \| 8 \| complete \(resumed\) \| 0 \| \$0\.00 \|/.test(r2.md));
      const h = fake(), r3 = await run(root, ['--unit', 't1'], h);
      t('without --resume a new round runs everyone', h.calls.length === 8 && /^## Round 2 · attempt 1 · PASS$/m.test(r3.md || ''));
    }],
    ['atomic: a runner that throws mid-round leaves panel.md unchanged', async root => {
      await run(root, ['--unit', 't1'], fake());
      const before = readFileSync(root + UNIT + 'panel.md', 'utf8');
      const f = fake({ P6: ['throw'] }), r = await run(root, ['--unit', 't1'], f);
      t('PANEL_CRASH exit 1', r.code === 1 && /^PANEL_CRASH: /.test(r.err), r.err);
      t('panel.md byte-identical', r.md === before);
      t('no temp file left', !readdirSync(root + UNIT).some(n => n.includes('.tmp-')));
      t('finished personas saved for --resume', existsSync(root + UNIT + 'panel-state/round-2/P4.json') && !existsSync(root + UNIT + 'panel-state/round-2/P6.json'));
      const g = fake(), r2 = await run(root, ['--unit', 't1', '--resume'], g);
      t('resume after crash runs P6 onward only', g.calls.map(c => c.persona).join(',') === ['P6', 'P8', 'P13', NOVICE].join(','), g.calls.map(c => c.persona).join(','));
      t('round 2 written', r2.code === 0 && /^## Round 2 · attempt 1 · PASS$/m.test(r2.md || ''));
    }],
    ['--built: the panel builds the page, checks the server and sends every tester there, muted', async root => {
      const at = UNIT.replace(/lessons\/[^/]+\/$/, 'units/t1.html'), page = root + at, urls = f => [...new Set(f.calls.flatMap(c => c.prompt.match(/http:\/\/127[^\s)`]*modules[^\s)`]*/g) || []))];
      const build = r => { mkdirSync(r + at.replace(/[^/]+$/, ''), { recursive: true }); writeFileSync(r + at, '<!DOCTYPE html>new\n'); return null; }, serve = async () => readFileSync(page, 'utf8');
      const go = (f, d, more = []) => { f.build = d.build; f.fetchPage = d.fetchPage; return run(root, ['--unit', 't1', '--built', ...more], f); };
      const n = fake(), rn = await go(n, { build: () => 'UNIT_X: broken', fetchPage: serve });
      t('a page that does not build stops the round', rn.code !== 0 && /^PANEL_NOT_BUILT.*UNIT_X: broken/.test(rn.err) && !n.calls.length && rn.md === null, rn.err);
      const w = fake(), rw = await go(w, { build, fetchPage: async () => '<!DOCTYPE html>old\n' });
      t('a server with another copy stops the round', rw.code !== 0 && /^PANEL_WRONG_SERVER/.test(rw.err) && !w.calls.length, rw.err);
      const d = fake(), rd = await go(d, { build, fetchPage: async () => { throw new Error('refused'); } });
      t('no server stops the round', rd.code !== 0 && /^PANEL_NOT_SERVED/.test(rd.err) && !d.calls.length, rd.err);
      const f = fake({ P4: [{ ok: false, error: 'e' }] }), r = await go(f, { build, fetchPage: serve }, ['--model', 'sonnet', '--jobs', '2']), U = urls(f);
      t('every tester gets the built page, muted, and no authored page', U.length === 2 && U.every(u => u.includes(at + '?mute=1')) && U.some(u => u.endsWith('#watch')), U.join(' '));
      t('the built page\'s own names for its parts', f.calls.every(c => /Review \(if the unit has one\), Watch/.test(c.prompt) && !/Going further|\{\{/.test(c.prompt)));
      t('the report names the page', /^- Page: built, modules\/\S+units\/t1\.html \([0-9a-f]{12}\)$/m.test(r.md || ''));
      t('the --resume advice keeps the flags', /--unit t1 --model sonnet --jobs 2 --built --resume/.test(r.err) && /--model sonnet --jobs 2 --built --resume/.test(r.md || ''), r.err);
      const g = fake(), r2 = await go(g, { build, fetchPage: serve }, ['--model', 'sonnet', '--resume']);
      t('that --resume reruns only the missing tester', r2.code === 0 && g.calls.map(c => c.persona).join() === 'P4', g.calls.map(c => c.persona).join());
      const h = fake({ P4: [{ ok: false, error: 'e' }] }); await go(h, { build, fetchPage: serve });
      const build2 = r => { build(r); writeFileSync(r + at, '<!DOCTYPE html>newer\n'); return null; }, k = fake(), rk = await go(k, { build: build2, fetchPage: serve }, ['--resume']);
      t('--resume after the page changed reruns everyone', rk.code === 0 && k.calls.length === 8 && /another version of the page/.test(rk.out), `${k.calls.length}`);
      rmSync(root + UNIT + 'panel.md');
      const a = fake(), ra = await run(root, ['--unit', 't1'], a);
      t('without --built: the authored page, as before', urls(a).some(u => u.includes(UNIT + 'watch.html?mute=1')) && !urls(a).some(u => u.includes('/units/')) && a.calls.every(c => /\(Check, Watch, Practise, Do, Going further\)/.test(c.prompt)) && /^- Page: authored/m.test(ra.md), urls(a).join(' '));
    }],
    ['--jobs: testers side by side, same report, and a void round starts nobody new', async root => {
      const slow = (f, ms) => { let now = 0, peak = 0; return { calls: f.calls, peak: () => peak, runAgent: async a => { peak = Math.max(peak, ++now); try { await new Promise(r => setTimeout(r, ms(a.persona))); return await f.runAgent(a); } finally { now--; } } }; };
      const strip = md => md.replace(/^## Round \d+ .*$/gm, '');
      const one = slow(fake(), () => 1), r1 = await run(root, ['--unit', 't1'], one);
      t('one at a time unless asked', r1.code === 0 && one.peak() === 1, String(one.peak()));
      rmSync(root + UNIT + 'panel.md');
      const four = slow(fake(), p => p === 'P1' ? 60 : 5), r4 = await run(root, ['--unit', 't1', '--jobs', '4'], four);
      t('--jobs 4 runs four at once and everyone once', r4.code === 0 && four.peak() === 4 && four.calls.length === 8, `${four.peak()} ${four.calls.length}`);
      t('the report keeps the panel order, whoever finishes first', strip(r4.md) === strip(r1.md));
      rmSync(root + UNIT + 'panel.md');
      const bad = slow(fake({ P1: [{ ok: false, fatal: 'FABLE', error: 'x' }] }), p => p === 'P1' ? 1 : 40), rb = await run(root, ['--unit', 't1', '--jobs', '3'], bad);
      t('a void round lets the running testers finish, starts no other and writes no report', rb.code === 1 && /^PANEL_/.test(rb.err) && bad.calls.length === 3 && rb.md === null, JSON.stringify({ code: rb.code, err: rb.err, calls: bad.calls.length }));
      const rt = slow(fake({ P1: [{ ok: false, fatal: 'FABLE', error: 'x' }], P2: [{ ok: false, error: 'e' }], P4: [{ ok: false, error: 'e' }] }), p => p === 'P1' ? 1 : 20), rr = await run(root, ['--unit', 't1', '--jobs', '3'], rt);
      t('a void round retries nobody', rr.code === 1 && rt.calls.length === 3, rt.calls.map(c => c.persona).join(','));
      const both = slow(fake({ P1: ['throw'], P2: [{ ok: false, fatal: 'FABLE', error: 'x' }] }), p => p === 'P1' ? 1 : 20), re = await run(root, ['--unit', 't1', '--jobs', '2'], both);
      t('a void round is reported even after a crash', /^PANEL_FABLE/.test(re.err), re.err);
      t('no tester inherits a shared browser', !('BROWSE_STATE_FILE' in agentEnv({ BROWSE_STATE_FILE: 'x', BROWSE_PORT: '1', HOME: 'h' })) && agentEnv({ HOME: 'h' }).HOME === 'h');
      for (const v of ['0', '9', '2.5', 'x']) { const f = fake(), r = await run(root, ['--unit', 't1', '--jobs', v], f); t(`--jobs ${v} is refused`, r.code === 2 && f.calls.length === 0, r.err); }
    }],
    ['INCOMPLETE rounds do not count toward the cap; round 4 → PANEL_CAP', async root => {
      const hi = fake({ P4: [reply('P4', { findings: [['High', 's', 'w', 'f']] })] });
      await run(root, ['--unit', 't1'], hi);                                                   // round 1 FAIL
      await run(root, ['--unit', 't1'], fake({ P1: [{ ok: false, error: 'e' }] }));           // round 2 INCOMPLETE
      await run(root, ['--unit', 't1'], fake({ P1: [{ ok: false, error: 'e' }] }));           // round 2 INCOMPLETE again
      const r2 = await run(root, ['--unit', 't1'], hi);                                        // round 2 FAIL
      t('round 2 after two INCOMPLETEs', /^## Round 2 · attempt 3 · FAIL$/m.test(r2.md || ''));
      t('readRounds counts 2', readRounds(r2.md).counted === 2);
      const r3 = await run(root, ['--unit', 't1'], hi);
      t('round 3 runs', /^## Round 3 · attempt 1 · FAIL$/m.test(r3.md || ''));
      const f = fake(), r4 = await run(root, ['--unit', 't1'], f);
      t('round 4 → PANEL_CAP, exit 1, nothing run', r4.code === 1 && /^PANEL_CAP: 3 counted rounds/.test(r4.err) && f.calls.length === 0, r4.err);
      t('report unchanged by the refusal', r4.md === r3.md);
      const r5 = await run(root, ['--unit', 't1', '--round', '4'], fake());
      t('--round 4 → PANEL_CAP', r5.code === 1 && /^PANEL_CAP/.test(r5.err));
    }],
    ['usage: extras, unknown persona, unit, round, dry run', async root => {
      const f = fake();
      const r1 = await run(root, ['--unit', 't1', '--personas', 'P99,P8'], f);
      t('unknown persona → PANEL_UNKNOWN_PERSONA exit 2', r1.code === 2 && /^PANEL_UNKNOWN_PERSONA: P99/.test(r1.err), r1.err);
      const r2 = await run(root, ['--unit', 't1', '--personas', 'P8'], f);
      t('one extra → PANEL_NO_EXTRAS', r2.code === 2 && /^PANEL_NO_EXTRAS/.test(r2.err), r2.err);
      const r3 = await run(root, ['--unit', 't1', '--personas', 'P2,P8'], f);
      t('core id as extra refused', r3.code === 2 && /already in the core/.test(r3.err));
      const r4 = await run(root, ['--unit', 'nope'], f);
      t('unknown unit → PANEL_NO_UNIT', r4.code === 2 && /^PANEL_NO_UNIT/.test(r4.err));
      rmSync(root + UNIT + 'brief.md');
      const r5 = await run(root, ['--unit', 't1'], f);
      t('no brief, no --personas → PANEL_NO_EXTRAS exit 2', r5.code === 2 && /^PANEL_NO_EXTRAS: unit t1 names no extra personas \(it has no brief.md\)/.test(r5.err), r5.err);
      writeFileSync(root + UNIT + 'brief.md', '## Panel\n\n- P8\n- P14: Night-shift airline pilot who reads on a tablet between sectors\n');
      const r6 = await run(root, ['--unit', 't1', '--dry-run'], f);
      t('brief-defined P14 accepted; dry run lists 8 and runs nothing', r6.code === 0 && /P14 +prompt [0-9a-f]{12} +Night-shift airline pilot/.test(r6.out) && f.calls.length === 0 && r6.md === null, r6.out + r6.err);
      const r7 = await run(root, ['--unit', 't1', '--round', '2'], f);
      t('--round 2 when next is 1 → PANEL_ROUND', r7.code === 2 && /^PANEL_ROUND/.test(r7.err));
      const r8 = await run(root, ['--unit', 't1', '--bogus'], f);
      t('unknown option → PANEL_USAGE', r8.code === 2 && /^PANEL_USAGE/.test(r8.err));
      t('nothing ran', f.calls.length === 0);
    }],
    ['review #49: a Blocker written as a list item, bold or quoted is never dropped', async root => {
      const base = reply('P4', { findings: [['Blocker', 'step 3', 'wrong sign', 'fix the sign']] });
      for (const [how, line] of [['"- finding:"', '- finding: Blocker | step 3 | wrong sign | fix the sign'], ['"**finding:**"', '**finding:** Blocker | step 3 | wrong sign | fix the sign'], ['"> finding:"', '> finding: Blocker | step 3 | wrong sign | fix the sign'], ['"* **Finding**:"', '* **Finding**: Blocker | step 3 | wrong sign | fix the sign']]) {
        const p = parseReply(base.replace('finding: Blocker | step 3 | wrong sign | fix the sign', line), 'P4', false);
        t(`${how} parses as the Blocker`, p.ok && p.result.findings.length === 1 && p.result.findings[0].severity === 'Blocker', JSON.stringify(p));
      }
      // gap A: only the known keys; any other non-empty line in the block makes the reply unusable
      for (const line of ['findings: Blocker | step 3 | wrong sign | fix the sign', '| Blocker | step 3 | wrong sign | fix the sign |', 'Blocker: step 3 wrong sign', 'issue: step 3 wrong sign', 'notes: all fine', 'Overall the page works.']) {
        const p = parseReply(base.replace('scores:', line + '\nscores:'), 'P4', false);
        t(`an unknown line is refused: "${line.slice(0, 30)}"`, !p.ok && /not in the result format/.test(p.cause), JSON.stringify(p));
      }
      { const f = fake({ P5: [reply('P5').replace('finding: none', 'finding: none\n| High | step 2 | the dial lies | fix it |')] }), r = await run(tree2(), ['--unit', 't1'], f);
        t('an unknown line: retried, then INCOMPLETE (3 calls, exit 1)', r.code === 1 && f.count('P5') === 3 && /INCOMPLETE/.test(r.out) && /not in the result format/.test(r.err), r.err); }
      const odd = parseReply(base.replace('finding: Blocker | step 3 | wrong sign | fix the sign', 'Finding (blocker) wrong sign at step 3'), 'P4', false);
      t('a finding line out of format makes the reply unusable', !odd.ok && /not in the result format/.test(odd.cause), JSON.stringify(odd));
      const none = parseReply(base.replace('finding: Blocker', 'finding: none\nfinding: Blocker'), 'P4', false);
      t('"finding: none" next to a real finding is refused', !none.ok && /finding: none/.test(none.cause));
      const nop = parseReply(base.replace('persona: P4\n', ''), 'P4', false);
      t('the persona line is required', !nop.ok && /no persona line/.test(nop.cause));
      const nv = reply(NOVICE, { exit: 'no' });
      const st = parseReply(nv.replace('stuck: Do task', '- **stuck**: Do task'), NOVICE, true);
      t('a bold, listed stuck line parses', st.ok && st.result.stuck.length === 1, JSON.stringify(st));
      const st2 = parseReply(nv.replace('stuck: Do task | slider never passed', 'I got stuck on the Do task'), NOVICE, true);
      t('a stuck point out of format makes the novice reply unusable', !st2.ok && /not in the result format/.test(st2.cause));
      const ft = parseReply(nv.replace('first try: Watch step 4', 'First try at Watch step 4'), NOVICE, true);
      t('a first-try line out of format makes the novice reply unusable', !ft.ok && /not in the result format/.test(ft.cause));
      // end to end: P4 reports its Blocker as a list item every time; the round must FAIL, not PASS
      const f = fake({ P4: [reply('P4').replace('finding: none', '- finding: Blocker | step 3 | wrong sign | fix the sign')] }), r = await run(root, ['--unit', 't1'], f);
      t('a listed Blocker fails the round', r.code === 1 && /attempt 1: FAIL ·/.test(r.out) && /Blocker/.test(r.md), r.out);
    }],
    ['review #49: Fable through a model remap is refused', async root => {
      const bin = tree2(), log = bin + 'env.log';
      writeFileSync(bin + 'claude', `#!/usr/bin/env node\nconst fs = require('fs');\nfs.appendFileSync(${JSON.stringify(log)}, JSON.stringify(Object.keys(process.env).filter(k => /^(ANTHROPIC_MODEL|ANTHROPIC_DEFAULT_\\w*_MODEL|ANTHROPIC_SMALL_FAST_MODEL|CLAUDE_CODE_SUBAGENT_MODEL)$/.test(k))) + '\\n');\nconst v = process.env.FAKE_MODEL_USAGE, mu = v === '__missing__' ? undefined : v === '__empty__' ? {} : v === '__array__' ? [] : v ? { [v]: {} } : { 'claude-opus-5': {} };\nprocess.stdout.write(JSON.stringify({ type: 'result', subtype: 'success', is_error: false, result: 'hi', total_cost_usd: 0.1, modelUsage: mu }));\n`);
      chmodSync(bin + 'claude', 0o755);
      const keep = { ...process.env };
      try {
        Object.assign(process.env, { PATH: bin + ':' + process.env.PATH, ANTHROPIC_DEFAULT_OPUS_MODEL: 'claude-fable-5', ANTHROPIC_MODEL: 'claude-fable-5', ANTHROPIC_SMALL_FAST_MODEL: 'claude-fable-5', CLAUDE_CODE_SUBAGENT_MODEL: 'claude-fable-5', ANTHROPIC_DEFAULT_SONNET_MODEL: 'claude-fable-5' });
        t('agentEnv strips every alias remap', Object.keys(agentEnv()).every(k => !/^(ANTHROPIC_MODEL|ANTHROPIC_DEFAULT_\w*_MODEL|ANTHROPIC_SMALL_FAST_MODEL|CLAUDE_CODE_SUBAGENT_MODEL)$/.test(k)));
        const ok = await claudeAgent({ persona: 'P1', prompt: 'x', model: 'opus' });
        const seen = JSON.parse(readFileSync(log, 'utf8').trim().split('\n').pop());
        t('the fake claude saw no model remap in its environment', ok.ok && seen.length === 0, JSON.stringify({ ok, seen }));
        process.env.FAKE_MODEL_USAGE = 'claude-fable-5-20261201';
        const bad = await claudeAgent({ persona: 'P1', prompt: 'x', model: 'opus' });
        t('modelUsage naming Fable → fatal FABLE', !bad.ok && bad.fatal === 'FABLE', JSON.stringify(bad));
        const n0 = readFileSync(log, 'utf8').trim().split('\n').length;
        const r = await run(root, ['--unit', 't1'], { runAgent: claudeAgent });
        const n1 = readFileSync(log, 'utf8').trim().split('\n').length;
        t('a Fable run stops the round at once: PANEL_FABLE, no retry, panel.md not written', r.code === 1 && /^PANEL_FABLE/.test(r.err) && n1 - n0 === 1 && r.md === null, JSON.stringify({ code: r.code, err: r.err, calls: n1 - n0 }));
        // gap B: no modelUsage, or an empty one, fails closed: the model check cannot be skipped
        for (const how of ['__missing__', '__empty__', '__array__']) {
          process.env.FAKE_MODEL_USAGE = how;
          const one = await claudeAgent({ persona: 'P1', prompt: 'x', model: 'opus' });
          t(`modelUsage ${how.replace(/_/g, '')} → fatal MODEL_UNVERIFIED`, !one.ok && one.fatal === 'MODEL_UNVERIFIED', JSON.stringify(one));
          const m0 = readFileSync(log, 'utf8').trim().split('\n').length;
          const rr = await run(root, ['--unit', 't1'], { runAgent: claudeAgent });
          const m1 = readFileSync(log, 'utf8').trim().split('\n').length;
          t(`modelUsage ${how.replace(/_/g, '')}: the round stops (PANEL_MODEL_UNVERIFIED, exit 1, one call, no retry, panel.md untouched)`, rr.code === 1 && /^PANEL_MODEL_UNVERIFIED/.test(rr.err) && m1 - m0 === 1 && rr.md === null, JSON.stringify({ code: rr.code, err: rr.err, calls: m1 - m0 }));
        }
      } finally { for (const k of Object.keys(process.env)) if (!(k in keep)) delete process.env[k]; Object.assign(process.env, keep); }
    }],
    ['review #49: --resume never reuses a result from another model', async root => {
      const f = fake({ P2: [{ ok: false, error: 'boom' }] }), r1 = await run(root, ['--unit', 't1', '--model', 'sonnet'], f);
      t('round 1 on sonnet is INCOMPLETE', r1.code === 1 && /INCOMPLETE/.test(r1.out));
      const g = fake(), r2 = await run(root, ['--unit', 't1', '--model', 'opus', '--resume'], g);
      t('resume on opus reruns every persona', g.calls.length === ALL.length && /another model \(sonnet\)/.test(r2.out), `${g.calls.length} calls`);
    }],
    ['prompt hash changes with the template and with the persona', async root => {
      const a = await run(root, ['--unit', 't1', '--dry-run'], fake());
      writeFileSync(root + 'tools/panel/prompt.md', readFileSync(root + 'tools/panel/prompt.md', 'utf8') + '\nOne more rule.\n');
      const b = await run(root, ['--unit', 't1', '--dry-run'], fake());
      const h = s => (/prompt hash ([0-9a-f]{12})/.exec(s) || [])[1];
      t('template change → new hash', h(a.out) && h(b.out) && h(a.out) !== h(b.out));
      const c = await run(root, ['--unit', 't1', '--personas', 'P3,P7', '--dry-run'], fake());
      t('persona change → new hash', h(c.out) !== h(b.out));
    }]
  ];
  for (const [name, fn] of cases) {
    const root = tree(); extra.length = 0;
    try { await fn(root); } catch (e) { fail++; console.log(`FAIL ${name} · threw ${e.stack}`); }
    finally { rmSync(root, { recursive: true, force: true }); for (const x of extra) rmSync(x, { recursive: true, force: true }); }
  }
  console.log(`panel: ${pass} passed, ${fail} failed`);
  return fail ? 1 : 0;
}
const extra = [];
function tree2() { const r = tree(); extra.push(r); return r; }

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) selfTest().then(c => { process.exitCode = c; });
