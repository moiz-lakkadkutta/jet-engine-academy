/* f4's built page, built in memory from today's sources, in its two states, for the tests that share it (checks nothing itself):
     BARE     without a recording: the browser's own voice reads everything
     VOICED   with one. REAL: the page's own recording. As long as the page has none, a stand-in takes its place: silent clips under the lesson's own
              lines, put where tools/build-units.mjs and fun/open-voice.js put the real ones. It shows how the page behaves, not how it sounds */
import { readFileSync } from 'node:fs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
const root = new URL('../../../../../', import.meta.url), HTML = buildUnit('modules/00-foundations/lessons/f4').html;
const { loadUnit } = await import(new URL('docs/lessons/voice/build-voice.mjs', root)), { LP, steps } = loadUnit('modules/00-foundations/lessons/f4');
export const swap = (h, a, z) => { const n = h.split(a).length - 1; if (n !== 1) throw new Error(`found ${n} times, not once: ${a}`); return h.replace(a, () => z); };
const OPEN = /window\.F4_OPEN_VOICE *= *\{ *mime: *'audio\/webm;codecs=opus'[^}]*\}, *a: *'[A-Za-z0-9+\/=]+' *\};?/, WATCH = /<script type="application\/json" id="u-voice">[^<]*<\/script>/, NONE = /window\.F4_OPEN_VOICE *= *null;?/;
export const REAL = OPEN.test(HTML) && WATCH.test(HTML); if (!REAL && (OPEN.test(HTML) || WATCH.test(HTML))) throw new Error('only one of the opening and the Watch has a recording');
export const PAGE = HTML, BARE = REAL ? swap(swap(swap(HTML, OPEN, 'window.F4_OPEN_VOICE = null;'), WATCH, ''), '"voice":true', '"voice":false') : HTML;
const standIn = () => { const a = SILENCE, T = [...readFileSync(new URL('../fun/open.js', import.meta.url), 'utf8').matchAll(/\{ t: ([\d.]+), scene: '\w+', say: '/g)].map(m => +m[1]);
  const clips = Object.fromEntries(steps.map(b => { const n = LP.sentences(b.say).length; return [b.say, { a, t: Array.from({ length: n }, (_, i) => +(i * 2.8 / n).toFixed(2)) }]; }));
  return swap(swap(swap(HTML, NONE, `window.F4_OPEN_VOICE = { mime: 'audio/webm;codecs=opus', t: ${JSON.stringify(T)}, end: ${T.at(-1) + 5}, moves: {}, a: '${a}' };`), '</body>\n</html>', `<script type="application/json" id="u-voice">${JSON.stringify({ voice: 'stand-in', mime: 'audio/webm;codecs=opus', clips }).replace(/</g, '\\u003c')}</script>\n</body>\n</html>`), '"voice":false', '"voice":true'); };
export const SILENCE = /SILENCE = \{ a: '([A-Za-z0-9+\/=]+)'/.exec(readFileSync(new URL('../fun/quiet.js', import.meta.url), 'utf8'))[1];
export const VOICED = REAL ? HTML : standIn(), LEAST = REAL ? 5e4 : 2e3;   // LEAST: the letters a clip has at least
export const CLIPS = JSON.parse(WATCH.exec(VOICED)[0].replace(/^<[^>]*>|<\/script>$/g, '')).clips, STEPS = steps, sentences = LP.sentences;
