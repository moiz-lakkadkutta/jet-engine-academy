// Recorded narration for a lesson unit: node docs/lessons/voice/build-voice.mjs [unit dir] [--voice <id>] [--print] [--dry] [--prune] [--budget N]
//   default unit: docs/lessons/turbo/m1. Writes <unit>/voice.js (window.LESSON_VOICE), which the unit's Watch page loads.
// Owner's choice (2026-12-17): voice Alice, model eleven_v4_turbo, the "V4" recipe from the round-2 A/B (samples2/):
//   one request per step's `say` line, the neighbouring lines sent as previous_text/next_text, stability 0.4, style 0.3,
//   speaker boost, speech-only punctuation, and the step's optional `tone` as audio tags (spoken form only, never shown).
// /with-timestamps gives each sentence's start time, so the player still highlights the caption sentence by sentence.
// Each clip is converted to ~24 kbps mono Opus (WebM) with ffmpeg and cached in docs/lessons/voice/cache/<hash>.webm
// (+ <hash>.json: sentence times, characters billed), hash = sha256 of every request parameter. The cache is committed:
// a line is paid for once, on any machine, and editing one line regenerates only that line. --prune deletes cache files
// this unit no longer uses (only safe while m1 is the only voiced unit).
// The API key is read at run time from ~/.config/elevenlabs/key and is never written anywhere.
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, readdirSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const root = new URL('../../../', import.meta.url).pathname;
const here = new URL('./', import.meta.url).pathname;
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const unit = (args.find((a, i) => !a.startsWith('--') && !['--voice', '--budget'].includes(args[i - 1])) || 'docs/lessons/turbo/m1').replace(/\/$/, '');

const VOICES = { Xb7hH8MSUJpSbSDYk0k2: 'Alice', JBFqnCBsd6RMkjVDRZzb: 'George', Gfpl8Yo74Is0W6cPUWWT: 'Max' };
const voiceId = opt('--voice') || 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL = 'eleven_v4_turbo';   // priced like Flash ($0.04 per 1K characters, 0.5 credit/char), with audio tags
const SETTINGS = { stability: 0.4, similarity_boost: 0.75, style: 0.3, use_speaker_boost: true, speed: 1 };
const FORMAT = 'mp3_44100_128>opus24k-mono-webm';
const MIME = 'audio/webm;codecs=opus';
const BUDGET = +(opt('--budget') || 10000);   // characters one run may send (the plan has a monthly quota); raise it on purpose

/* the unit's narration, loaded the way check.mjs loads it (no DOM) */
const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} };
ctx.window = ctx; vm.createContext(ctx);
const pics = existsSync(root + unit + '/pics') ? ['common.js', ...readdirSync(root + unit + '/pics').filter(f => f.endsWith('.js') && f !== 'common.js').sort()].map(f => unit + '/pics/' + f) : [];   // the pictures load before lesson.js, as on the page (check.mjs does the same)
for (const f of ['docs/lessons/player/player.js', 'docs/lessons/player/skills.js', unit + '/calc.js', ...pics, unit + '/lesson.js'])
  if (existsSync(root + f)) vm.runInContext(readFileSync(root + f, 'utf8'), ctx, { filename: f });
const { LP, LESSON } = ctx;
if (!LESSON?.steps?.length) throw Error(unit + ': no steps');
const steps = LESSON.steps;

/* the spoken form of a line, sentence by sentence; offsets say where each sentence starts in the text sent */
const tidy = t => t.replace(/\s+([.,?!:;])/g, '$1').replace(/\s{2,}/g, ' ').trim();
const tonesOf = b => !b.tone ? [] : typeof b.tone === 'string' ? [b.tone] : b.tone;
function spokenLine(b, tags) {
  const parts = LP.sentences(b.say).map(s => tidy(LP.spoken(s)).replace(/:\s/g, ' — ')), tones = tags ? tonesOf(b) : [];
  let text = '';
  const offsets = parts.map((p, k) => {
    // a closing question after statements gets a beat before it
    if (k) text += k === parts.length - 1 && k > 0 && /\?$/.test(p) && /[.!]$/.test(parts[k - 1]) ? ' … ' : ' ';
    const at = text.length;
    text += (tones[k] ? `[${tones[k]}] ` : '') + p;
    return at;
  });
  return { text, offsets };
}

if (args.includes('--print')) { steps.forEach((b, i) => console.log(i + 1, spokenLine(b, true).text)); process.exit(0); }   // what would be sent, free

const cacheDir = here + 'cache/';
mkdirSync(cacheDir, { recursive: true });
let apiKey = null, calls = 0, chars = 0, hits = 0;
const used = new Set();
const key = () => apiKey || (apiKey = (() => {
  const p = homedir() + '/.config/elevenlabs/key';
  if (!existsSync(p)) throw Error('no API key: put it in ~/.config/elevenlabs/key (outside the repo)');
  return readFileSync(p, 'utf8').replace(/\s+/g, '');
})());
if (spawnSync('ffmpeg', ['-version']).status !== 0) throw Error('ffmpeg is needed to make Opus clips: brew install ffmpeg');

async function clip(i) {
  const { text, offsets } = spokenLine(steps[i], true);
  const body = { text, model_id: MODEL, voice_settings: SETTINGS, previous_text: i > 0 ? spokenLine(steps[i - 1]).text : undefined, next_text: i < steps.length - 1 ? spokenLine(steps[i + 1]).text : undefined };
  const h = createHash('sha256').update(JSON.stringify({ voice: voiceId, body, endpoint: 'with-timestamps', format: FORMAT })).digest('hex').slice(0, 24);
  const file = cacheDir + h + '.webm', meta = cacheDir + h + '.json';
  used.add(h + '.webm'); used.add(h + '.json');
  const known = existsSync(file) && existsSync(meta) ? JSON.parse(readFileSync(meta, 'utf8')) : null;
  if (known && Array.isArray(known.t)) { hits++; return { file, ...known }; }   // a clip without sentence times (an A/B sample) is made again
  if (args.includes('--dry')) throw Error('--dry: missing clip for step ' + (i + 1));
  if (chars + text.length > BUDGET) throw Error(`stopping: this run would send more than ${BUDGET} characters (--budget N to allow more)`);
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': key(), 'content-type': 'application/json' }, body: JSON.stringify(body)
  });
  calls++; chars += text.length;
  if (!res.ok) throw Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json(), al = j.alignment;
  // sentence start times from the character alignment of the text sent; proportional to length if it does not line up
  const aligned = al && al.characters && al.characters.join('') === text;
  const times = offsets.map(o => aligned ? +al.character_start_times_seconds[o].toFixed(2) : null);
  const ff = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', 'pipe:0', '-c:a', 'libopus', '-b:a', '24k', '-ac', '1', '-application', 'voip', '-f', 'webm', file + '.tmp'], { input: Buffer.from(j.audio_base64, 'base64') });
  if (ff.status !== 0) throw Error('ffmpeg failed: ' + ff.stderr);
  renameSync(file + '.tmp', file);
  const dur = +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).stdout.toString();
  const info = { t: aligned ? times : offsets.map(o => +(dur * o / text.length).toFixed(2)), aligned, dur, billed: +(res.headers.get('x-character-count') || text.length) };
  writeFileSync(meta, JSON.stringify(info));
  return { file, ...info };
}

const clips = {};
for (let i = 0; i < steps.length; i++) {
  const c = await clip(i);
  // keyed by the line as written (what the player is asked to say); t = each sentence's start, in seconds
  clips[steps[i].say] = { a: readFileSync(c.file).toString('base64'), t: c.t };
}
writeFileSync(root + unit + '/voice.js', `/* generated by docs/lessons/voice/build-voice.mjs: do not edit. Recorded narration, one Opus clip per step's say line.
   Voice ${VOICES[voiceId] || voiceId} (${voiceId}), model ${MODEL}. Keys are the say text; t holds each sentence's start (s) for the caption highlight.
   A line without a clip uses the browser voice. */
window.LESSON_VOICE = ${JSON.stringify({ voice: VOICES[voiceId] || voiceId, voiceId, model: MODEL, mime: MIME, clips }).replace(/\},"/g, '},\n"')};
`);
console.log(`${unit}: ${steps.length} lines → ${unit}/voice.js`);
console.log(`cache hits ${hits} / ${hits + calls}; API calls ${calls}; characters sent ${chars}`);
if (args.includes('--prune')) {
  const dead = readdirSync(cacheDir).filter(f => !used.has(f));
  dead.forEach(f => unlinkSync(cacheDir + f));
  console.log(`pruned ${dead.length} unused cache files`);
}
