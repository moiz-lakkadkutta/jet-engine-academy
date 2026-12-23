/* Lost text: a sentence the lesson wrote in a field that no page script reads, so no learner ever sees it (f2 once wrote its method lines in
   "method" and "methodMiss" before the practice page knew them). check.mjs uses it for every unit.
   A field is read when a page script takes it: x.field, x['field'], x?.field, or { field } = x (also as a parameter). Writing it, naming it in a comment, or a selector or class of that name ('.field', .field{) is no reading.
   What it can't see: a field that shares its name with one the pages read for something else counts as read. */

/* comments out, strings kept: a script line such as 'https://…' is no comment */
const bare = code => code.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[\s;{}(),])\/\/[^\n]*/g, '$1');
/* every field name the scripts read */
export function readFields(scripts) {
  const code = bare(scripts.join('\n')), out = new Set();
  for (const m of code.matchAll(/(?<=[\w$)\]?])\.([A-Za-z_$][\w$]*)(?!\s*=(?![=>]))(?![\w$])/g)) out.add(m[1]);
  for (const m of code.matchAll(/\[\s*(['"`])([A-Za-z_$][\w$]*)\1\s*\]/g)) out.add(m[2]);
  for (const m of code.matchAll(/\{([^{}]*)\}\s*(?:=(?![=>])|(?:,[^(){}]*)?\)\s*(?:=>|\{))/g)) for (const n of m[1].split(',')) { const k = /^\s*([A-Za-z_$][\w$]*)/.exec(n); if (k) out.add(k[1]); }
  return out;
}
/* the code a page runs: the scripts in it and the lesson's own files it loads (own: name -> source, or null). Its styles are no code: .lede{} reads no field.
   The shared files (../../kit/…) are not looked up here: check.mjs names the ones that count */
export const pageCode = (html, own) => [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].map(([, tag, code]) => { const src = /\bsrc\s*=\s*["']([^"']+)["']/.exec(tag)?.[1]; return !src ? code : /^\.\.|:|^\//.test(src) || WRITERS.includes(src) ? '' : own(src) ?? ''; });
/* these write the text, so what they do with a field shows it to nobody */
const WRITERS = ['skills.js', 'lesson.js'];
/* a sentence: four words or more, in the field itself or in its list */
const sentence = v => typeof v === 'string' ? v.trim().split(/\s+/).length >= 4 && v : Array.isArray(v) ? v.map(sentence).find(Boolean) : false;
/* written for check.mjs, not for a learner */
const FOR_CHECK = ['asserts'];
/* parts: [step or null, where, object]. Returns [step, where, field, text], one for each field nobody reads */
export function lostText(parts, read) {
  const lost = new Map();
  /* a text can sit deeper: card.footnote, judge.because. A place in a list (eqAt.2) is no field name */
  const deep = (i, where, o, seen) => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
    for (const [field, v] of Object.entries(o)) { const place = /^\d+$/.test(field); if (FOR_CHECK.includes(field)) continue;
      const key = [i, where, field].join(), text = !place && !read.has(field) && !lost.has(key) && sentence(v); if (text) lost.set(key, [i, where, field, text]);
      deep(i, place ? where : `${where}, ${field}`, v, seen); } };
  for (const [i, where, o] of parts) deep(i, where, o, new Set());
  return [...lost.values()];
}
/* the parts named on their own are left out of what they stand in, so each text is reported once */
export const lessonParts = L => [[null, 'the lesson', { ...L, steps: null }], ...L.steps.flatMap((s, i) => [[i, 'the step', { ...s, ask: null }], [i, 'its question', s.ask]])];
export const problemParts = (k, sample) => [[null, 'the skill', k], ...sample.flatMap(p => [[null, 'a problem', { ...p, steps: null }], ...(p.steps || []).map(s => [null, 'a step of a problem', s])])];
