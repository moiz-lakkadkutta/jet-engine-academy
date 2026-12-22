#!/usr/bin/env node
/* The persona panel and the learning gate for one lesson unit (docs/lessons/testing/personas.md, "Running the panel"):
     node tools/panel.mjs --unit <id> [--model opus|sonnet] [--personas P8,P13] [--round N] [--jobs N] [--built] [--resume] [--dry-run]
     node tools/panel.mjs --self-test
   The panel is the fixed core (P1 P2 P4 P5 P6) plus the extras: --personas, else the ids in the unit's brief.md
   ("## Personas" or "## Panel"); at least 2. The learning gate is a fresh novice (P1, no prior context) playing the unit
   cold from Watch to Do. Each persona, and the novice, is one headless Claude Code agent (`claude -p`, never Fable: refused
   in code) whose reply must end in a strict result block (tools/panel/prompt.md). A failed or unparsable reply is retried
   at most twice; a persona that still fails makes the round INCOMPLETE, with the persona and cause named.
   The report is modules/NN-name/lessons/<unit>/panel.md (the one canonical path): rounds append, each with its date, model,
   prompt hash, cost, status, findings (one row per finding, most severe first), the learning gate and the scores. It is
   written to a temp file and renamed only when the round is complete (an INCOMPLETE round too, marked so). If the run dies
   mid-round, panel.md is unchanged and each finished persona's result is kept in <unit>/panel-state/round-N/<persona>.json
   for --resume. PASS: every persona and the novice complete, no Blocker or High left (a novice who does not finish the exit
   task is a High). Only PASS and FAIL rounds count toward the cap of 3; a fourth is refused (PANEL_CAP: the owner decides).
   Exit 0 PASS, 1 FAIL, INCOMPLETE, PANEL_CAP or a crash, 2 usage. Errors are one line: PANEL_<CODE>: what · fix. */
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { moduleUnits } from '../kit/lesson/paths.mjs';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..') + '/';
export const CORE = ['P1', 'P2', 'P4', 'P5', 'P6'];
export const NOVICE = 'novice';                       // the learning-gate agent: persona P1, played cold
export const SEVERITIES = ['Blocker', 'High', 'Medium', 'Low'];
export const CAP = 3, MAX_RETRIES = 2, MODELS = ['opus', 'sonnet'];
const SCORES = ['clarity', 'depth', 'engagement', 'come back', 'trust'];
export const JOBS = 1, MAX_JOBS = 8;                  // testers at once (--jobs)
const BASE_URL = 'http://127.0.0.1:8765';             // the local server personas.md says is already running

/* coded errors: exit 2 is usage (nothing ran), 1 is a refusal or failure after the inputs were understood */
export class PanelError extends Error { constructor(code, what, fix, exit = 2) { super(`PANEL_${code}: ${what} · ${fix}`); Object.assign(this, { code, exit }); } }
const usage = (what, fix = 'node tools/panel.mjs --unit <id> [--model opus|sonnet] [--personas P8,P13] [--round N] [--jobs N] [--built] [--resume] [--dry-run]') => new PanelError('USAGE', what, fix);
const sha12 = s => createHash('sha256').update(s).digest('hex').slice(0, 12);
const isFable = m => /fable/i.test(String(m ?? ''));

export function parseArgs(argv) {
  const o = { model: 'opus', personas: null, round: null, resume: false, dryRun: false, unit: null, baseUrl: BASE_URL, jobs: JOBS, built: false };
  for (let i = 0; i < argv.length; i++) {
    let [k, v] = argv[i].includes('=') ? [argv[i].slice(0, argv[i].indexOf('=')), argv[i].slice(argv[i].indexOf('=') + 1)] : [argv[i], undefined];
    const val = () => { if (v === undefined) { v = argv[++i]; if (v === undefined || v.startsWith('--')) throw usage(`${k} needs a value`); } return v; };
    if (k === '--unit') o.unit = val();
    else if (k === '--model') o.model = val();
    else if (k === '--personas') o.personas = val().split(/[,\s]+/).filter(Boolean).map(s => s.toUpperCase());
    else if (k === '--round') { o.round = Number(val()); if (!Number.isInteger(o.round) || o.round < 1) throw usage(`--round ${v} is not a round number`, '--round 1, 2 or 3'); }
    else if (k === '--jobs') { const v2 = val(); if (!/^[1-9]\d*$/.test(v2) || +v2 > MAX_JOBS) throw usage(`--jobs ${v2} is not a whole number from 1 to ${MAX_JOBS}`); o.jobs = +v2; }
    else if (k === '--base-url') o.baseUrl = val().replace(/\/+$/, '');
    else if (k === '--built') o.built = true;
    else if (k === '--resume') o.resume = true;
    else if (k === '--dry-run') o.dryRun = true;
    else throw usage(`unknown option ${argv[i]}`);
  }
  /* the owner's rule (2026-12-17): never the Fable model, checked before anything else can run */
  if (isFable(o.model)) throw new PanelError('FABLE', `model "${o.model}" is refused: the panel never runs on Fable`, '--model opus (default) or --model sonnet');
  if (!MODELS.includes(o.model)) throw usage(`model "${o.model}" is not allowed`, '--model opus (default) or --model sonnet');
  if (!o.unit) throw usage('no --unit');
  return o;
}

/* the unit's folder: modules/NN-name/lessons/<unit>/ (moduleUnits() from kit/lesson/paths.mjs for the real tree) */
export function resolveUnit(root, id) {
  const all = root === ROOT ? moduleUnits()
    : readdirSync(root + 'modules', { withFileTypes: true }).filter(d => d.isDirectory()).flatMap(m => existsSync(`${root}modules/${m.name}/lessons`)
      ? readdirSync(`${root}modules/${m.name}/lessons`, { withFileTypes: true }).filter(d => d.isDirectory()).map(u => `modules/${m.name}/lessons/${u.name}/`) : []);
  const hit = all.filter(d => d.split('/').at(-2) === id);
  if (!hit.length) throw new PanelError('NO_UNIT', `no unit folder modules/NN-name/lessons/${id}/`, `one of: ${all.map(d => d.split('/').at(-2)).join(', ') || '(none)'}`);
  if (hit.length > 1) throw new PanelError('TWO_UNITS', `unit ${id} is in ${hit.join(' and ')}`, 'unit ids are unique: rename one');
  return hit[0];
}

/* personas.md: the table rows (id → one-paragraph description) and the "Rules for every tester" section */
export function readPersonas(root) {
  const md = readFileSync(root + 'docs/lessons/testing/personas.md', 'utf8'), map = {};
  for (const m of md.matchAll(/^\|\s*(P\d+)\s*\|([^|]+)\|([^|]+)\|([^|]+)\|\s*$/gm))
    map[m[1]] = `${m[2].trim().replace(/\*\*/g, '').replace(/([^.!?])$/, '$1.')} Device: ${m[3].trim()}. Stresses: ${m[4].trim()}.`;
  const rules = (/^## Rules for every tester\n([\s\S]*?)(?=^## )/m.exec(md) || [])[1];
  if (!rules || !map.P1) throw new PanelError('PERSONAS_FILE', 'docs/lessons/testing/personas.md has no persona table or no "Rules for every tester"', 'restore the file from main');
  return { map, rules: rules.trim() };
}

/* brief.md (optional): extras from "## Personas" or "## Panel", with an inline definition when the line carries one
   ("- P14: Night-shift pilot ..." or "| P14 | ... |"); the exit task from "## Exit task" or "## Exit" */
export function readBrief(dir) {
  if (!existsSync(dir + 'brief.md')) return { ids: [], inline: {}, exit: null, found: false };
  const md = readFileSync(dir + 'brief.md', 'utf8'), section = re => (re.exec(md) || [])[1] || '';
  const sec = section(/^##\s+(?:Personas|Panel)\b[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m), ids = [], inline = {};
  for (const line of sec.split('\n')) for (const [id] of line.matchAll(/\bP\d+\b/g)) {
    if (!ids.includes(id)) ids.push(id);
    const desc = line.replace(/^[\s>*|-]+/, '').replace(new RegExp(`^\\**${id}\\**\\s*[|:·—–-]*\\s*`), '').replace(/\|/g, ' ').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
    if (desc.length >= 12 && !/\bP\d+\b/.test(desc)) inline[id] = desc;
  }
  const exit = section(/^##\s+Exit(?: task)?\b[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m).trim() || null;
  return { ids, inline, exit, found: true };
}

/* the panel for this run: core + extras (+ the novice), each with its rendered prompt and that prompt's hash */
/* --built: the page learners get, modules/NN-name/units/<unit>.html, in place of the authored page. The panel builds it first,
   so it can't be out of date (build-units --check would skip a unit that isn't registered yet), then checks that the server
   at --base-url serves that very page: every worktree has its own copy. ?mute keeps every tester silent. */
const builtPath = (dir, unit) => { const page = dir.replace(/lessons\/[^/]+\/$/, `units/${unit}.html`); if (page === dir) throw new PanelError('NOT_BUILT', `--built: ${unit} is not a module unit (${dir})`, 'leave --built out'); return page; };
function buildUnit(root, unit) {
  const r = spawnSync(process.execPath, ['tools/build-units.mjs', unit], { cwd: root, encoding: 'utf8' });
  return r.status === 0 ? null : `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').slice(0, 4).join(' / ') || `exit ${r.status}`;
}
async function readPage(url) { const r = await fetch(url); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); }
async function readyPage(root, P, o, { build, fetchPage }) {
  const why = build(root, P.unit);
  if (why || !existsSync(root + P.page)) throw new PanelError('NOT_BUILT', `--built: ${P.page} did not build (${why || 'no file'})`, `node tools/build-units.mjs ${P.unit}`);
  let served; try { served = await fetchPage(P.pageUrl); } catch (e) { throw new PanelError('NOT_SERVED', `--built: ${P.pageUrl} can't be read (${e.message})`, `serve ${root} at ${o.baseUrl}, or pass --base-url`); }
  if (sha12(served) !== sha12(readFileSync(root + P.page, 'utf8'))) throw new PanelError('WRONG_SERVER', `--built: ${o.baseUrl} serves another copy of ${P.page}`, `serve ${root}, or pass its --base-url`);
  return sha12(served);
}
/* the command that finishes a round: the same flags, or the testers would play another page or model */
const again = o => `node tools/panel.mjs --unit ${o.unit}${o.model === 'opus' ? '' : ` --model ${o.model}`}${o.personas ? ` --personas ${o.personas.join(',')}` : ''}${o.jobs === JOBS ? '' : ` --jobs ${o.jobs}`}${o.baseUrl === BASE_URL ? '' : ` --base-url ${o.baseUrl}`}${o.built ? ' --built' : ''} --resume`;

export function plan(root, o) {
  const dir = resolveUnit(root, o.unit), unit = o.unit, brief = readBrief(root + dir), { map, rules } = readPersonas(root);
  const extras = o.personas || brief.ids.filter(id => !CORE.includes(id));
  if (!extras.length) throw new PanelError('NO_EXTRAS', `unit ${unit} names no extra personas (${brief.found ? 'its brief.md has no "## Personas" ids' : 'it has no brief.md'})`, 'pass the 2 from the brief: --personas P8,P13');
  for (const id of extras) {
    if (!/^P\d+$/.test(id)) throw usage(`--personas: "${id}" is not a persona id`, '--personas P8,P13');
    if (CORE.includes(id)) throw usage(`--personas: ${id} is already in the core (${CORE.join(' ')})`, 'name only the extras: --personas P8,P13');
    if (!map[id] && !brief.inline[id]) throw new PanelError('UNKNOWN_PERSONA', `${id} is not in docs/lessons/testing/personas.md or defined in ${dir}brief.md`, `define it in the brief ("- ${id}: who they are, device, what they stress") or pick one from personas.md`);
  }
  if (new Set(extras).size !== extras.length || extras.length < 2) throw new PanelError('NO_EXTRAS', `the panel is the core plus 2 extras; got ${extras.length === 1 ? 'only ' : ''}${[...new Set(extras)].join(' ')}${new Set(extras).size !== extras.length ? ' (a repeat)' : ''}`, 'name 2 different extras: --personas P8,P13');
  const page = o.built ? builtPath(dir, unit) : null, pageUrl = page && `${o.baseUrl}/${page}?mute=1`;
  const tpl = readFileSync(root + 'tools/panel/prompt.md', 'utf8');
  const briefLines = [brief.found ? `- Brief: ${dir}brief.md` : null, brief.exit ? `- Exit task (from the brief): ${brief.exit.replace(/\s+/g, ' ')}` : '- Exit task: the unit page\'s Do task.'].filter(Boolean).join('\n');
  const render = (id, novice) => {
    const vars = { UNIT: unit, PERSONA_ID: novice ? NOVICE : id, PERSONA: novice ? `A fresh novice: ${map.P1}` : (map[id] || brief.inline[id]),
      ROOT: root.replace(/\/$/, ''), UNIT_DIR: dir, UNIT_URL: pageUrl || `${o.baseUrl}/${dir}`, CHECK: page ? 'Review (if the unit has one)' : 'Check', DEEP: page ? 'Exam depth' : 'Going further', WATCH_URL: page ? `${pageUrl}#watch` : `${o.baseUrl}/${dir}watch.html?mute=1`, BASE_URL: o.baseUrl, RULES: rules, BRIEF: briefLines };
    const text = tpl.replace(/\{\{#(novice|tester)\}\}([\s\S]*?)\{\{\/\1\}\}\n?/g, (_, k, body) => (k === 'novice') === novice ? body : '')
      .replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => { if (!(k in vars)) throw new PanelError('PROMPT', `tools/panel/prompt.md uses an unknown {{${k}}}`, `one of ${Object.keys(vars).join(' ')}`); return vars[k]; });
    return { id: novice ? NOVICE : id, novice, prompt: text, hash: sha12(text) };
  };
  const personas = [...CORE, ...extras].map(id => render(id, false)).concat(render('P1', true));
  return { dir, unit, personas, hash: sha12(personas.map(p => p.prompt).join('\n\0\n')), page, pageUrl, report: dir + 'panel.md', stateDir: dir + 'panel-state/' };
}

/* the result block: the last "=== PANEL RESULT ===" … "=== END PANEL RESULT ===" in the reply; any defect is a cause */
const KEYS = ['persona', 'scores', 'finding', 'exit task completed', 'first try', 'stuck'];
export function parseReply(text, id, novice) {
  const all = [...String(text ?? '').matchAll(/^=== PANEL RESULT ===\s*$([\s\S]*?)^=== END PANEL RESULT ===\s*$/gm)];
  if (!all.length) return { ok: false, cause: 'no result block in the reply' };
  /* list and quote markers and bold keys are tolerated ("- finding:", "> stuck:", "**finding:**"); a line that still names a
     finding, a stuck point or a first try but does not parse makes the reply unusable, so nothing is dropped silently */
  const norm = l => { l = l.replace(/^(?:[-*+>]\s*)+/, '').trim(); const m = /^([*_`\s]*[a-z][a-z ]*?[*_`\s]*):\s*(?:[*_`]+\s*)?(.*)$/i.exec(l); return m ? m[1].replace(/[*_`]/g, '').trim() + ': ' + m[2].replace(/^[*_`]+\s*/, '') : l; };
  const lines = all.at(-1)[1].split('\n').map(l => norm(l.trim())).filter(l => l && !l.startsWith('```'));
  const field = (l, k) => l.toLowerCase().startsWith(k + ':') ? l.slice(k.length + 1).trim() : null;
  const r = { persona: id, scores: null, findings: [], exit: null, firstTry: [], stuck: [] };
  let sawFinding = false, sawStuck = false, sawPersona = false, sawNone = false;
  for (const l of lines) {
    let v;
    if ((v = field(l, 'persona')) !== null) { sawPersona = true; if (v.toLowerCase() !== id.toLowerCase()) return { ok: false, cause: `result block is for "${v}", not ${id}` }; }
    else if ((v = field(l, 'scores')) !== null) {
      const s = {};
      for (const part of v.split('|')) { const m = /^\s*([a-z ]+?)\s*:?\s*(\d+(?:\.\d+)?)\s*$/i.exec(part); if (m) s[m[1].toLowerCase()] = Number(m[2]); }
      if (!SCORES.every(k => s[k] >= 1 && s[k] <= 10)) return { ok: false, cause: `scores line unreadable: "${v}" (need ${SCORES.join(', ')}, each 1–10)` };
      r.scores = SCORES.map(k => s[k]);
    } else if ((v = field(l, 'finding')) !== null) {
      sawFinding = true; if (/^none\.?$/i.test(v)) { sawNone = true; continue; }
      const f = v.split(/\s+\|\s+/);
      const sev = SEVERITIES.find(s => s.toLowerCase() === (f[0] || '').trim().toLowerCase());
      if (!sev || f.length < 4) return { ok: false, cause: `finding row unreadable: "${v.slice(0, 80)}" (need severity | step | what | fix)` };
      r.findings.push({ severity: sev, persona: id, step: f[1].trim(), what: f.slice(2, -1).join(' / ').trim(), fix: f.at(-1).trim() });
    } else if ((v = field(l, 'exit task completed')) !== null) {
      if (!/^(yes|no)\.?$/i.test(v)) return { ok: false, cause: `exit task line is "${v}", not yes or no` };
      r.exit = v.toLowerCase().startsWith('y') ? 'yes' : 'no';
    } else if ((v = field(l, 'first try')) !== null) r.firstTry.push(v);
    else if ((v = field(l, 'stuck')) !== null) { sawStuck = true; if (!/^none\.?$/i.test(v)) r.stuck.push(v); }
    /* only the known keys: any other line ("findings:", "| Blocker |", "Blocker:", "issue:") could hide a finding */
    else return { ok: false, cause: `line not in the result format: "${l.slice(0, 80)}" (each line starts with one of: ${KEYS.join(', ')})` };
  }
  if (!sawPersona) return { ok: false, cause: 'no persona line' };
  if (sawNone && r.findings.length) return { ok: false, cause: '"finding: none" next to real findings' };
  if (!r.scores) return { ok: false, cause: 'no scores line' };
  if (!sawFinding) return { ok: false, cause: 'no finding lines (write "finding: none" when there are none)' };
  if (novice) {
    if (!r.exit) return { ok: false, cause: 'novice gave no "exit task completed: yes|no"' };
    if (!r.firstTry.length) return { ok: false, cause: 'novice gave no "first try:" lines' };
    if (!sawStuck) return { ok: false, cause: 'novice gave no "stuck:" lines (write "stuck: none" when there are none)' };
  }
  return { ok: true, result: r };
}

/* write-then-rename so a reader never sees a half-written file */
export function writeAtomic(file, text) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}`;
  try { writeFileSync(tmp, text); renameSync(tmp, file); } catch (e) { try { unlinkSync(tmp); } catch {} throw e; }
}

/* earlier rounds in panel.md: "## Round N · attempt K · STATUS" */
export function readRounds(text) {
  const rows = [...(text || '').matchAll(/^## Round (\d+) · attempt (\d+) · (PASS|FAIL|INCOMPLETE)\s*$/gm)].map(m => ({ round: +m[1], attempt: +m[2], status: m[3] }));
  const counted = [...new Set(rows.filter(r => r.status !== 'INCOMPLETE').map(r => r.round))];
  const next = (counted.length ? Math.max(...counted) : 0) + 1;
  return { rows, counted: counted.length, next, attempt: rows.filter(r => r.round === next).length + 1 };
}

const cell = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const usd = n => `$${(n || 0).toFixed(2)}`;
export function renderRound({ round, attempt, date, model, hash, status, results, novice, findings, unit, page, resume }) {
  const L = [`## Round ${round} · attempt ${attempt} · ${status}`, '',
    `- Date: ${date} · model: ${model} · prompt hash: \`${hash}\` · cost this run: ${usd(results.reduce((a, r) => a + r.cost, 0))}`,
    `- Panel: ${results.filter(r => r.id !== NOVICE).map(r => r.id).join(' ')}, and the learning gate (novice: P1, cold)`,
    `- Page: ${page || 'authored (index.html and watch.html)'}`,
    `- Counts toward the ${CAP}-round cap: ${status === 'INCOMPLETE' ? 'no (INCOMPLETE)' : 'yes'}`, ''];
  const bad = results.filter(r => !r.ok);
  if (bad.length) L.push('### Incomplete', '', ...bad.map(r => `- ${r.id}: ${r.cause} (${r.attempts} attempts). Fix: \`${resume || `node tools/panel.mjs --unit ${unit} --resume`}\``), '');
  L.push('### Findings (one row per finding, most severe first)', '');
  if (findings.length) L.push('| # | Severity | Persona | Step | What | Fix |', '|---|---|---|---|---|---|', ...findings.map((f, i) => `| ${i + 1} | ${f.severity} | ${f.persona} | ${cell(f.step)} | ${cell(f.what)} | ${cell(f.fix)} |`));
  else L.push('None.');
  L.push('', '### Learning gate (novice: P1, no prior context, Watch to Do)', '');
  if (!novice?.ok) L.push(`- Status: incomplete (${novice?.cause || 'not run'}): no learning-gate result this round`);
  else {
    const n = novice.result;
    L.push(`- Status: complete · exit task completed: **${n.exit}**${n.exit === 'no' ? ' (a High finding)' : ''}`, '- First-try results:', ...n.firstTry.map(s => `  - ${cell(s)}`),
      '- Stuck points:', ...(n.stuck.length ? n.stuck.map(s => `  - ${cell(s)}`) : ['  - none']));
  }
  L.push('', '### Scores (1–10) and cost', '', '| Persona | Clarity | Depth | Engagement | Come back | Trust | Status | Attempts | Cost | Prompt hash |', '|---|---|---|---|---|---|---|---|---|---|');
  for (const r of results) L.push(`| ${r.id} | ${r.ok ? r.result.scores.join(' | ') : '– | – | – | – | –'} | ${r.ok ? (r.reused ? 'complete (resumed)' : 'complete') : 'INCOMPLETE'} | ${r.attempts} | ${usd(r.cost)} | \`${r.hash}\` |`);
  return L.join('\n') + '\n';
}

/* one persona: up to 1 + MAX_RETRIES attempts. A thrown error (the runner itself broke) is not a failed attempt: it ends
   the run before panel.md is touched. */
async function runPersona(p, { runAgent, model, page, stateFile, stopped }) {   // the saved state records the model, so --resume never mixes models
  let cost = 0, cause = 'not run', attempts = 0;
  for (; attempts < 1 + MAX_RETRIES;) {
    if (attempts && stopped()) break;                  // the round is void: no retry
    attempts++;
    if (isFable(model)) throw new PanelError('FABLE', 'refusing to start an agent on Fable', '--model opus or sonnet');
    const r = await runAgent({ persona: p.id, prompt: p.prompt, model });
    cost += Number(r?.costUSD) || 0;
    if (r?.fatal === 'FABLE') throw new PanelError('FABLE', `${p.id}'s agent ran on Fable (${r.error}); the round is void`, 'remove the model remap (ANTHROPIC_*_MODEL, settings.json "model" or "env") and run again', 1);
    if (r?.fatal === 'MODEL_UNVERIFIED') throw new PanelError('MODEL_UNVERIFIED', `${p.id}: ${r.error}; the round is void`, 'update Claude Code (claude -p --output-format json must report modelUsage), then run again', 1);
    if (r?.fatal) throw new PanelError(r.fatal, `${p.id}: ${r.error}; the round is void`, 'fix the cause, then run again', 1);
    if (!r?.ok) { cause = `agent failed: ${r?.error || 'no reason given'}`; continue; }
    const parsed = parseReply(r.text, p.id, p.novice);
    if (!parsed.ok) { cause = `unusable reply: ${parsed.cause}`; continue; }
    const out = { id: p.id, ok: true, result: parsed.result, attempts, cost, hash: p.hash, model, page };
    writeAtomic(stateFile, JSON.stringify({ ...out, text: r.text }, null, 1) + '\n');
    return out;
  }
  return { id: p.id, ok: false, cause, attempts, cost, hash: p.hash };
}

export async function main(argv, deps = {}) {
  const root = deps.root || ROOT, log = deps.log || console.log, err = deps.err || console.error;
  const runAgent = deps.runAgent || claudeAgent, now = deps.now || (() => new Date());
  try {
    const o = parseArgs(argv), P = plan(root, o), file = root + P.report;
    const before = existsSync(file) ? readFileSync(file, 'utf8') : null, R = readRounds(before);
    const round = o.round ?? R.next;
    if (o.dryRun) {
      log(`panel dry run: unit ${P.unit} (${P.dir}), model ${o.model}, round ${round}${round > CAP ? ` (over the cap of ${CAP}: a real run stops with PANEL_CAP)` : ''}, attempt ${R.attempt}`);
      for (const p of P.personas) log(`  ${p.id.padEnd(7)} prompt ${p.hash}  ${p.prompt.split('\n')[2].slice(0, 90)}`);
      log(`prompt hash ${P.hash} · template tools/panel/prompt.md · report ${P.report} · state ${P.stateDir}round-${round}/`);
      log(`would start ${P.personas.length} agents (claude -p --model ${o.model}), up to ${1 + MAX_RETRIES} attempts each; nothing was run`);
      return 0;
    }
    if (round > CAP) throw new PanelError('CAP', `${R.counted} counted rounds are done and round ${round} is over the cap of ${CAP}`, 'the owner decides: stop here or agree a further round', 1);
    if (round !== R.next) throw new PanelError('ROUND', `--round ${round}, but ${P.report} says the next round is ${R.next} (${R.counted} counted)`, `--round ${R.next}, or leave --round out`);
    const pageHash = o.built ? await readyPage(root, P, o, { build: deps.build || buildUnit, fetchPage: deps.fetchPage || readPage }) : null;
    const sdir = `${root}${P.stateDir}round-${round}/`;
    if (!o.resume) rmSync(sdir, { recursive: true, force: true });
    let nextUp = 0, stop = null;                       // a void round starts no further agent; those running finish first
    /* testers run o.jobs at a time; results keep the panel's order, whatever order they finish in */
    const one = async p => {
      const stateFile = `${sdir}${p.id}.json`;
      if (o.resume && existsSync(stateFile)) {
        const s = JSON.parse(readFileSync(stateFile, 'utf8'));
        if (s.ok && s.hash === p.hash && s.model === o.model && (s.page ?? null) === pageHash) { log(`  ${p.id}: resumed from ${P.stateDir}round-${round}/${p.id}.json`); return { ...s, text: undefined, cost: 0, attempts: 0, reused: true }; }
        log(`  ${p.id}: saved result is for another ${s.hash !== p.hash ? `prompt (${s.hash})` : s.model !== o.model ? `model (${s.model || 'unknown'})` : `version of the page (${s.page || 'unknown'})`}, running again`);
      }
      log(`  ${p.id}: running on ${o.model}`);
      const r = await runPersona(p, { runAgent, model: o.model, page: pageHash, stateFile, stopped: () => !!stop });
      log(`  ${p.id}: ${r.ok ? `complete (${r.attempts} attempt${r.attempts > 1 ? 's' : ''}, ${usd(r.cost)})` : `INCOMPLETE: ${r.cause}`}`);
      return r;
    };
    const results = new Array(P.personas.length);
    await Promise.all(Array.from({ length: Math.min(o.jobs, P.personas.length) }, async () => {
      while (!stop && nextUp < P.personas.length) {
        const i = nextUp++;
        try { results[i] = await one(P.personas[i]); } catch (e) { if (!(stop instanceof PanelError)) stop = e; }   // a void round outranks a crash, which offers --resume
      }
    }));
    if (stop) throw stop;
    const novice = results.find(r => r.id === NOVICE);
    const findings = results.filter(r => r.ok).flatMap(r => r.result.findings);
    if (novice?.ok && novice.result.exit === 'no')
      findings.push({ severity: 'High', persona: NOVICE, step: 'Do (exit task)', what: 'The novice could not complete the exit task' + (novice.result.stuck.length ? `; last stuck point: ${novice.result.stuck.at(-1)}` : ''), fix: 'Fix the stuck points above until a cold novice finishes the Do task' });
    findings.sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity));
    const status = results.some(r => !r.ok) ? 'INCOMPLETE' : findings.some(f => f.severity === 'Blocker' || f.severity === 'High') ? 'FAIL' : 'PASS';
    const head = before ?? `# ${P.unit} persona panel\n\nWritten by \`node tools/panel.mjs --unit ${P.unit}\` (docs/lessons/testing/personas.md, "Running the panel"). Rounds append, newest last. Only PASS and FAIL rounds count toward the ${CAP}-round cap; an INCOMPLETE round does not.\n`;
    const section = renderRound({ round, attempt: R.attempt, date: now().toISOString().slice(0, 10), model: o.model, hash: P.hash, status, results, novice, findings, unit: P.unit, page: pageHash && `built, ${P.page} (${pageHash})`, resume: again(o) });
    writeAtomic(file, head.replace(/\n*$/, '\n\n') + section);
    const total = results.reduce((a, r) => a + r.cost, 0), bad = results.filter(r => !r.ok);
    if (status === 'INCOMPLETE') for (const r of bad) err(`PANEL_INCOMPLETE: ${r.id} failed ${r.attempts} times (${r.cause}) · rerun the missing personas: ${again(o)}`);
    log(`panel ${P.unit} round ${round} attempt ${R.attempt}: ${status} · ${findings.length} finding${findings.length === 1 ? '' : 's'} (${SEVERITIES.map(s => `${findings.filter(f => f.severity === s).length} ${s}`).join(', ')}) · ${usd(total)} · prompt ${P.hash} · ${P.report}`);
    return status === 'PASS' ? 0 : 1;
  } catch (e) {
    if (e instanceof PanelError) { err(e.message); return e.exit; }
    err(`PANEL_CRASH: the run stopped mid-round (${(e && e.message) || e}); panel.md is unchanged and finished personas are saved · rerun with the same flags and --resume`);
    return 1;
  }
}

/* the real runner: one headless Claude Code agent per persona, in its own empty working directory (its own browser and
   saved progress), the repository readable through --add-dir. Never throws: every failure is { ok: false, error }. */
/* the agent's environment, without the variables that remap a model alias (a remap could put "opus" on Fable) or point
   every tester at one shared browser */
export const agentEnv = (env = process.env) => Object.fromEntries(Object.entries(env).filter(([k]) => !/^(?:ANTHROPIC_MODEL|ANTHROPIC_DEFAULT_[A-Z_]*_MODEL|ANTHROPIC_SMALL_FAST_MODEL|CLAUDE_CODE_SUBAGENT_MODEL|BROWSE_[A-Z_]*)$/.test(k)));
export function claudeAgent({ persona, prompt, model }) {
  if (isFable(model) || !MODELS.includes(model)) return Promise.resolve({ ok: false, error: `model ${model} refused`, costUSD: 0 });
  const cwd = join(tmpdir(), `jet-panel-${persona}-${process.pid}-${Date.now()}`), minutes = Number(process.env.PANEL_TIMEOUT_MIN) || 45;
  mkdirSync(cwd, { recursive: true });
  return new Promise(done => {
    let out = '', errText = '', timer;
    const fin = res => { clearTimeout(timer); done(res); };
    let child;
    try {
      child = spawn('claude', ['-p', prompt, '--model', model, '--output-format', 'json', '--add-dir', ROOT,
        '--allowedTools', 'Bash', 'Read', 'Glob', 'Grep', '--disallowedTools', 'Agent', 'mcp__claude-in-chrome'], { cwd, env: agentEnv(), stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (e) { return fin({ ok: false, error: `could not start claude: ${e.message}`, costUSD: 0 }); }
    timer = setTimeout(() => child.kill('SIGTERM'), minutes * 60e3);
    child.stdout.on('data', d => out += d); child.stderr.on('data', d => errText += d);
    child.on('error', e => fin({ ok: false, error: `could not start claude: ${e.message}`, costUSD: 0 }));
    child.on('close', (code, sig) => {
      let j = null; try { j = JSON.parse(out); } catch {}
      const costUSD = Number(j?.total_cost_usd) || 0;
      if (sig) return fin({ ok: false, error: `killed by ${sig}${sig === 'SIGTERM' ? ` after ${minutes} min (PANEL_TIMEOUT_MIN)` : ''}`, costUSD });
      if (!j) return fin({ ok: false, error: `exit ${code}, no JSON result (${(errText || out).trim().split('\n')[0].slice(0, 120)})`, costUSD });
      /* the model check: modelUsage must name the models that ran. Missing or empty fails closed (the check cannot be
         skipped); a Fable key is a remap the env strip cannot see (settings.json) */
      const used = j.modelUsage && typeof j.modelUsage === 'object' && !Array.isArray(j.modelUsage) ? Object.keys(j.modelUsage) : [];
      if (!used.length) return fin({ ok: false, fatal: 'MODEL_UNVERIFIED', error: `the result has no modelUsage (${j.modelUsage === undefined ? 'missing' : 'empty'}): the models that ran cannot be checked`, costUSD });
      const fable = used.find(k => isFable(k));
      if (fable) return fin({ ok: false, fatal: 'FABLE', error: `modelUsage names ${fable}`, costUSD });
      if (j.is_error || j.subtype !== 'success') return fin({ ok: false, error: `agent ${j.subtype || 'error'}: ${String(j.result || '').slice(0, 120)}`, costUSD });
      fin({ ok: true, text: String(j.result || ''), costUSD });
    });
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  if (argv.includes('--self-test')) import('./panel/test.mjs').then(m => m.selfTest()).then(c => { process.exitCode = c; });
  else main(argv).then(c => { process.exitCode = c; });
}
