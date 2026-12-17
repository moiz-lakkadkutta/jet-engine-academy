// Recorded narration for a lesson unit: node docs/lessons/voice/build-voice.mjs [unit dir] [--voice <id>] [--dry]
//   default unit: docs/lessons/turbo/m1. Writes <unit>/voice.js (window.LESSON_VOICE), which the unit page loads.
// One clip per spoken sentence of every step's `say` (the player speaks sentence by sentence and highlights the caption
// sentence it is on). Each clip is generated once with ElevenLabs, converted to ~24 kbps mono Opus (WebM) with ffmpeg,
// and kept in docs/lessons/voice/cache/<hash>.webm, where hash = sha256 of (spoken text, voice id, model id, settings, format).
// The cache is committed: a clip is paid for once, on any machine, and editing one sentence regenerates only that sentence.
// The API key is read at run time from ~/.config/elevenlabs/key and is never written anywhere.
// Samples for choosing a voice: node docs/lessons/voice/build-voice.mjs --samples (first 2 lines, 3 voices; writes samples/).
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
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
const unit = (args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--voice') || 'docs/lessons/turbo/m1').replace(/\/$/, '');

/* the voices on offer (stock ElevenLabs voices, chosen for a calm teaching narrator); the first is the provisional default */
const VOICES = [
  { id: 'Xb7hH8MSUJpSbSDYk0k2', name: 'Alice', note: 'British, female, clear e-learning educator' },
  { id: 'JBFqnCBsd6RMkjVDRZzb', name: 'George', note: 'British, male, warm storyteller' },
  { id: 'SAz9YHcvj6GT2YYXdXww', name: 'River', note: 'American, gender-neutral, relaxed and informative' }
];
const MODEL = 'eleven_flash_v2_5';   // ElevenLabs' lower-cost tier (half the credits per character of multilingual v2)
const SETTINGS = { stability: 0.6, similarity_boost: 0.75, style: 0, use_speaker_boost: true, speed: 1 };
const FORMAT = { source: 'mp3_44100_128', codec: 'libopus', bitrate: '24k', channels: 1, container: 'webm' };
const MIME = 'audio/webm;codecs=opus';
const voiceId = opt('--voice') || VOICES[0].id;
const voiceOf = id => VOICES.find(v => v.id === id) || { id, name: id };

/* the unit's narration, loaded the way check.mjs loads it (no DOM) */
function narration(dir) {
  const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} };
  ctx.window = ctx; vm.createContext(ctx);
  for (const f of ['docs/lessons/player/player.js', 'docs/lessons/player/skills.js', dir + '/calc.js', dir + '/lesson.js'])
    if (existsSync(root + f)) vm.runInContext(readFileSync(root + f, 'utf8'), ctx, { filename: f });
  const { LP, LESSON } = ctx;
  if (!LESSON?.steps?.length) throw Error(dir + ': no steps');
  return { LP, lines: LESSON.steps.map(b => b.say) };
}

const cacheDir = here + 'cache/';
mkdirSync(cacheDir, { recursive: true });
const keyOf = (text, voice) => createHash('sha256').update(JSON.stringify({ text, voice, model: MODEL, settings: SETTINGS, format: FORMAT })).digest('hex').slice(0, 24);
let apiKey = null, calls = 0, chars = 0, hits = 0;
const key = () => {
  if (apiKey) return apiKey;
  const p = homedir() + '/.config/elevenlabs/key';
  if (!existsSync(p)) throw Error('no API key: put it in ~/.config/elevenlabs/key (outside the repo)');
  return (apiKey = readFileSync(p, 'utf8').replace(/\s+/g, ''));
};
if (spawnSync('ffmpeg', ['-version']).status !== 0) throw Error('ffmpeg is needed to make Opus clips: brew install ffmpeg');

// what is sent: the player's spoken form, with the stray spaces its symbol rules leave ("V theta 2 .") tidied
const tidy = t => t.replace(/\s+([.,?!:;])/g, '$1').replace(/\s{2,}/g, ' ').trim();
const BUDGET = +(opt('--budget') || 10000);   // characters one run may send (the plan has a monthly quota); raise it on purpose
async function clip(spokenText, voice) {
  const text = tidy(spokenText), file = cacheDir + keyOf(text, voice) + '.webm';
  if (existsSync(file)) { hits++; return file; }
  if (args.includes('--dry')) throw Error('--dry: missing clip for: ' + text);
  if (chars + text.length > BUDGET) throw Error(`stopping: this run would send more than ${BUDGET} characters (--budget N to allow more)`);
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=${FORMAT.source}`, {
    method: 'POST', headers: { 'xi-api-key': key(), 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: MODEL, voice_settings: SETTINGS })
  });
  calls++; chars += text.length;
  if (!res.ok) throw Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const mp3 = Buffer.from(await res.arrayBuffer());
  // written to a file, not a pipe, so the WebM carries its duration
  const ff = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', 'pipe:0', '-c:a', FORMAT.codec, '-b:a', FORMAT.bitrate, '-ac', String(FORMAT.channels), '-application', 'voip', '-f', FORMAT.container, file + '.tmp'], { input: mp3 });
  if (ff.status !== 0) throw Error('ffmpeg failed: ' + ff.stderr);
  renameSync(file + '.tmp', file);
  return file;
}

const { LP, lines } = narration(unit);
const parts = line => LP.sentences(line).map(LP.spoken);

if (args.includes('--samples')) {
  const out = here + 'samples/'; mkdirSync(out, { recursive: true });
  const rows = [];
  for (const v of VOICES) {
    const files = [];
    for (const [i, line] of lines.slice(0, 2).entries()) {
      // a sample is one file per line: the line's sentence clips joined
      const list = [];
      for (const t of parts(line)) list.push(await clip(t, v.id));
      const name = `${v.name.toLowerCase()}-line${i + 1}.webm`;
      const cat = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...list.flatMap(f => ['-i', f]), '-filter_complex', list.map((_, k) => `[${k}:a]`).join('') + `concat=n=${list.length}:v=0:a=1`, '-c:a', 'libopus', '-b:a', '24k', '-ac', '1', out + name]);
      if (cat.status !== 0) throw Error('ffmpeg concat failed: ' + cat.stderr);
      files.push({ name, text: line });
    }
    rows.push({ v, files });
  }
  const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  writeFileSync(out + 'samples.html', `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>m1 narration · voice samples</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#1d232a}h2{margin:2rem 0 .25rem}p.note{color:#5b6570;margin:0 0 .75rem}figure{margin:0 0 1rem}figcaption{font-size:.9rem;color:#3d4650;margin-bottom:.25rem}audio{width:100%}code{font-size:.85rem}</style></head><body>
<h1>Pick the narrator for the lessons</h1>
<p>The first two narration lines of m1, read by three stock ElevenLabs voices. Model <code>${MODEL}</code>, ${FORMAT.bitrate}bps mono Opus, the quality the lesson pages will carry. Alice is the provisional default.</p>
${rows.map(({ v, files }) => `<h2>${v.name}</h2><p class="note">${esc(v.note)} · voice id <code>${v.id}</code></p>
${files.map(f => `<figure><figcaption>${esc(f.text)}</figcaption><audio controls preload="none" src="${f.name}"></audio></figure>`).join('\n')}`).join('\n')}
<p>To switch the default: <code>node docs/lessons/voice/build-voice.mjs ${unit} --voice &lt;id&gt;</code>, or change the first entry of VOICES in build-voice.mjs.</p>
</body></html>
`);
  console.log(`samples: ${VOICES.length} voices × 2 lines → ${out}samples.html`);
} else {
  const clips = {};
  let n = 0;
  for (const line of lines) for (const t of parts(line)) { n++; if (!clips[t]) clips[t] = readFileSync(await clip(t, voiceId)).toString('base64'); }
  const v = voiceOf(voiceId);
  writeFileSync(root + unit + '/voice.js', `/* generated by docs/lessons/voice/build-voice.mjs: do not edit. Recorded narration, one Opus clip per spoken sentence of each step's say.
   Voice ${v.name} (${v.id}), model ${MODEL}. Keys are the spoken text (player LP.spoken of each sentence); a sentence without a clip uses the browser voice. */
window.LESSON_VOICE = ${JSON.stringify({ voice: v.name, voiceId: v.id, model: MODEL, mime: MIME, clips }, null, 0).replace(/","/g, '",\n"')};
`);
  console.log(`${unit}: ${lines.length} lines, ${n} sentences, ${Object.keys(clips).length} clips → ${unit}/voice.js`);
}
console.log(`cache hits ${hits} / ${hits + calls}; API calls ${calls}; characters sent ${chars}`);
