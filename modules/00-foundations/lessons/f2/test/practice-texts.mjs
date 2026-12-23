// f2's practice problems in node, for test/copy.mjs (which lists their words) and test/copy-complete.mjs (which checks the list).
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
export function skills() {
  const ctx = { JetRef: createRequire(import.meta.url)(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx); ctx.__r = rng(1); vm.runInContext('Math.random = __r', ctx);   // the runtime's own draws are seeded too: the same list every time
  for (const f of RUNTIME_SCRIPTS) if (/player\.js$|skills-runtime\.js$/.test(f)) vm.runInContext(readFileSync(ROOT + f, 'utf8'), ctx, { filename: f });
  vm.runInContext(readFileSync(new URL('../skills.js', import.meta.url), 'utf8'), ctx);
  return Object.fromEntries(Object.entries(ctx.JetSkills).filter(([k]) => k.startsWith('f2.')));
}
export const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const cell = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
/* two texts are the same wording when only their numbers differ */
export const norm = t => cell(t).replace(/\d[\d,]*(?:\.\d+)?/g, '#');
