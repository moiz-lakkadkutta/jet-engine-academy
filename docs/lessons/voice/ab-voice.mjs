// Voice A/B round 2 (owner: "no emotion or depth"): node docs/lessons/voice/ab-voice.mjs
// The first 2 m1 lines, per voice, in four ways, against round 1 (one isolated request per sentence, Flash v2.5):
//   V1  Flash v2.5: the whole line in one request, previous_text/next_text = the neighbouring lines, livelier settings, light re-punctuation
//   V2  Multilingual v2: as V1 on the long-form model
//   V3  Eleven v3: as V1 with 1–2 audio tags per line
//   V4  Eleven v4 Turbo: as V3 (priced like Flash)
// Each line is generated with /with-timestamps, so the player can still highlight sentence by sentence from the alignment.
// Clips are cached in cache/ by hash of every request parameter; spend is kept in samples2/spend.json and capped (--budget, default 3000).
// The API key is read at run time from ~/.config/elevenlabs/key and is never written anywhere.
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const root = new URL('../../../', import.meta.url).pathname, here = new URL('./', import.meta.url).pathname;
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const BUDGET = +(opt('--budget') || 3000);
const out = here + 'samples2/', cacheDir = here + 'cache/';
mkdirSync(out, { recursive: true }); mkdirSync(cacheDir, { recursive: true });

const VOICES = [
  { id: 'Xb7hH8MSUJpSbSDYk0k2', name: 'Alice', note: 'stock · British, female, e-learning educator', old: 'alice' },
  { id: 'JBFqnCBsd6RMkjVDRZzb', name: 'George', note: 'stock · British, male, warm storyteller', old: 'george' },
  { id: 'Gfpl8Yo74Is0W6cPUWWT', name: 'Max', note: 'Voice Library · American, male, e-learning and documentary (added to the account for this test)' }
];
const LIVELY = { stability: 0.4, similarity_boost: 0.75, style: 0.3, use_speaker_boost: true, speed: 1 };
// API prices per 1K characters (elevenlabs.io/pricing/api, 2026-12-17); Flash is "50% lower price per character" → 0.5 credit/char, the $0.08 models 1 credit/char
const VARIANTS = [
  { k: 'V1', model: 'eleven_flash_v2_5', settings: LIVELY, tags: false, usd: 0.04, credits: 0.5 },
  { k: 'V2', model: 'eleven_multilingual_v2', settings: LIVELY, tags: false, usd: 0.08, credits: 1 },
  { k: 'V3', model: 'eleven_v3', settings: { stability: 0.5, similarity_boost: 0.75, use_speaker_boost: true }, tags: true, usd: 0.08, credits: 1 },   // v3 stability: 0 creative, 0.5 natural, 1 robust
  { k: 'V4', model: 'eleven_v4_turbo', settings: LIVELY, tags: true, usd: 0.04, credits: 0.5 }
];
// audio tags for the two sample lines (v3/v4 only); in production a step would carry its own tone
const TAGS = [s => s.replace(/^/, '[warmly] ').replace(/(Where does it go\?)/, '[curious] $1'), s => s.replace(/^/, '[encouraging] ')];

/* the lesson's narration and the player's spoken form (lesson.js words unchanged) */
const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['docs/lessons/player/player.js', 'docs/lessons/player/skills.js', 'docs/lessons/turbo/m1/calc.js', 'docs/lessons/turbo/m1/lesson.js']) vm.runInContext(readFileSync(root + f, 'utf8'), ctx);
const { LP, LESSON } = ctx, says = LESSON.steps.map(b => b.say);
const tidy = t => t.replace(/\s+([.,?!:;])/g, '$1').replace(/\s{2,}/g, ' ').trim();
// speech-only punctuation: a colon becomes a spoken dash, a closing question after statements gets a beat before it
const prosody = t => t.replace(/:\s/g, ' — ').replace(/([.!])\s+(?=[^.!?]+\?$)/, '$1 … ');
const spokenLine = i => prosody(tidy(LP.sentences(says[i]).map(LP.spoken).join(' ')));

const spendFile = out + 'spend.json', spend = existsSync(spendFile) ? JSON.parse(readFileSync(spendFile, 'utf8')) : {};
const spent = () => Object.values(spend).reduce((a, s) => a + s.chars, 0);
let apiKey = null;
const key = () => apiKey || (apiKey = readFileSync(homedir() + '/.config/elevenlabs/key', 'utf8').replace(/\s+/g, ''));

async function tts(voice, v, i) {
  const text = v.tags ? TAGS[i](spokenLine(i)) : spokenLine(i);
  const body = { text, model_id: v.model, voice_settings: v.settings, previous_text: i > 0 ? spokenLine(i - 1) : undefined, next_text: spokenLine(i + 1) };
  const h = createHash('sha256').update(JSON.stringify({ voice: voice.id, body, endpoint: 'with-timestamps', format: 'mp3_44100_128>opus24k-mono-webm' })).digest('hex').slice(0, 24);
  const file = cacheDir + h + '.webm', meta = cacheDir + h + '.json';
  if (existsSync(file)) return { file, text, ...JSON.parse(readFileSync(meta, 'utf8')), hit: true };
  if (spent() + text.length > BUDGET) throw Error(`stopping: would pass the ${BUDGET}-character budget (spent ${spent()})`);
  let res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice.id}/with-timestamps?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': key(), 'content-type': 'application/json' }, body: JSON.stringify(body) });
  let ctxUsed = true;
  if (res.status === 400 || res.status === 422) {   // a model that refuses neighbouring-text context: send the line alone
    const msg = await res.text(); console.log(`${v.model}: context refused (${msg.slice(0, 120)}), retrying without`);
    delete body.previous_text; delete body.next_text; ctxUsed = false;
    res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice.id}/with-timestamps?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': key(), 'content-type': 'application/json' }, body: JSON.stringify(body) });
  }
  if (!res.ok) throw Error(`${v.model} ${voice.name}: ElevenLabs ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const billed = +(res.headers.get('x-character-count') || text.length);
  const j = await res.json();
  const ff = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', 'pipe:0', '-c:a', 'libopus', '-b:a', '24k', '-ac', '1', '-application', 'voip', '-f', 'webm', file + '.tmp'], { input: Buffer.from(j.audio_base64, 'base64') });
  if (ff.status !== 0) throw Error('ffmpeg: ' + ff.stderr);
  renameSync(file + '.tmp', file);
  const info = { billed, ctxUsed, aligned: !!(j.alignment && j.alignment.characters && j.alignment.characters.length) };
  writeFileSync(meta, JSON.stringify(info));
  spend[h] = { voice: voice.name, variant: v.k, model: v.model, line: i + 1, chars: billed };
  writeFileSync(spendFile, JSON.stringify(spend, null, 1));
  return { file, text, ...info, hit: false };
}

const rows = [];
let calls = 0, hits = 0;
for (const voice of VOICES) for (const v of VARIANTS) {
  const lines = [];
  try {
    for (const i of [0, 1]) { const r = await tts(voice, v, i); r.hit ? hits++ : calls++; const name = `${voice.name.toLowerCase()}-${v.k.toLowerCase()}-line${i + 1}.webm`; writeFileSync(out + name, readFileSync(r.file)); lines.push({ ...r, name }); }
  } catch (e) { console.log(`${voice.name} ${v.k}: ${e.message}`); rows.push({ voice, v, error: e.message }); continue; }
  rows.push({ voice, v, lines });
}
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const set = s => Object.entries(s).map(([k, x]) => `${k} ${x}`).join(', ');
const cell = r => r.error ? `<td class="err">not made: ${esc(r.error)}</td>` : `<td>${r.lines.map(l => `<audio controls preload="none" src="${l.name}"></audio>`).join('')}<small>${r.lines.reduce((a, l) => a + l.billed, 0)} characters · ${r.v.credits} credit/char${r.lines.some(l => !l.ctxUsed) ? ' · context refused by this model' : ''}</small></td>`;
writeFileSync(out + 'samples2.html', `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>m1 narration · voice A/B, round 2</title>
<style>body{font:15px/1.45 system-ui,sans-serif;max-width:78rem;margin:2rem auto;padding:0 1rem;color:#1d232a}table{border-collapse:collapse;width:100%}th,td{border:1px solid #d5dbe1;padding:.5rem;vertical-align:top;text-align:left}th small,td small{display:block;color:#5b6570;font-weight:400}audio{width:100%;display:block;margin-bottom:.3rem}.err{color:#9a3412}code{font-size:.85rem}blockquote{margin:.5rem 0;color:#3d4650}</style></head><body>
<h1>Voice A/B, round 2: emotion and depth</h1>
<p>The first two m1 lines. Each cell plays line 1, then line 2. <b>Round 1</b> is what you heard before: each sentence generated alone, so the voice restarts flat at every full stop. <b>V1–V4</b> generate each whole line in one request and pass the neighbouring lines as context.</p>
<blockquote>Line 1 as sent: “${esc(spokenLine(0))}”<br>Line 2 as sent: “${esc(spokenLine(1))}”<br>V3/V4 add tags: “${esc(TAGS[0](spokenLine(0)))}” · “${esc(TAGS[1](spokenLine(1)))}”</blockquote>
<table><tr><th>Voice</th><th>Round 1<small>Flash v2.5, per sentence, stability 0.6, style 0</small></th>${VARIANTS.map(v => `<th>${v.k} · <code>${v.model}</code><small>${esc(set(v.settings))}${v.tags ? ', audio tags' : ''} · $${v.usd}/1K chars (${v.credits} credit/char)</small></th>`).join('')}</tr>
${VOICES.map(voice => `<tr><th>${voice.name}<small>${esc(voice.note)}<br><code>${voice.id}</code></small></th><td>${voice.old ? `<audio controls preload="none" src="../samples/${voice.old}-line1.webm"></audio><audio controls preload="none" src="../samples/${voice.old}-line2.webm"></audio>` : '<small>no round 1</small>'}</td>${rows.filter(r => r.voice === voice).map(cell).join('')}</tr>`).join('\n')}
</table>
<p>Characters spent this round: ${spent()} (cap ${BUDGET}). Every cell is 24 kbps mono Opus, the quality the lesson pages carry.</p>
</body></html>
`);
console.log(`calls ${calls}, cache hits ${hits}; characters spent this round ${spent()} / ${BUDGET}`);
console.log(out + 'samples2.html');
