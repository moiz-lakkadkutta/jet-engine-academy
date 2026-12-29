/* m1's built page in its two states, for the tests that share it (checks nothing itself):
     BARE     without a recording: the browser's own voice reads everything
     VOICED   with one. The Watch's is the page's own. As long as the opening has none, a silent stand-in takes its place, put where fun/open-voice.js
              puts the real one. It shows how the page behaves, not how it sounds */
import { readFileSync } from 'node:fs';
const root = new URL('../../../../../', import.meta.url), HTML = readFileSync(new URL('modules/05-turbomachinery/units/m1.html', root), 'utf8');
const { loadUnit } = await import(new URL('docs/lessons/voice/build-voice.mjs', root)), { LP, steps } = loadUnit('modules/05-turbomachinery/lessons/m1');
export const swap = (h, a, z) => { const n = h.split(a).length - 1; if (n !== 1) throw new Error(`found ${n} times, not once: ${a}`); return h.replace(a, () => z); };
const OPEN = /window\.M1_OPEN_VOICE *= *\{ *mime: *'audio\/webm;codecs=opus'[^}]*\}, *a: *'[A-Za-z0-9+\/=]+' *\};?/, WATCH = /<script type="application\/json" id="u-voice">[^<]*<\/script>/, NONE = /window\.M1_OPEN_VOICE *= *null;?/;
/* the Watch has its recording since long; the opening gets one later. REAL: both are there */
export const REAL = OPEN.test(HTML); if (!WATCH.test(HTML)) throw new Error('the Watch has lost its recording');
export const PAGE = HTML, BARE = swap(swap(REAL ? swap(HTML, OPEN, 'window.M1_OPEN_VOICE = null;') : HTML, WATCH, ''), '"voice":true', '"voice":false');
const standIn = () => { const src = readFileSync(new URL('../fun/open.js', import.meta.url), 'utf8'), T = [...src.matchAll(/\{ t: ([\d.]+), scene: '\w+', say: '/g)].map(m => +m[1]);
  return swap(HTML, NONE, `window.M1_OPEN_VOICE = { mime: 'audio/webm;codecs=opus', t: ${JSON.stringify(T)}, end: ${+/lines: LINES, end: ([\d.]+)/.exec(src)[1]}, moves: {}, a: '${SILENCE}' };`); };
export const SILENCE = /SILENCE = \{ a: '([A-Za-z0-9+\/=]+)'/.exec(readFileSync(new URL('../fun/quiet.js', import.meta.url), 'utf8'))[1];
export const VOICED = REAL ? HTML : standIn();
export const CLIPS = JSON.parse(WATCH.exec(VOICED)[0].replace(/^<[^>]*>|<\/script>$/g, '')).clips, STEPS = steps, sentences = LP.sentences;
