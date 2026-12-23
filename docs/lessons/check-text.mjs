/* Lost text: a sentence the lesson wrote in a field that no page script reads, so no learner ever sees it (f2 once wrote its method lines in
   "method" and "methodMiss" before the practice page knew them). check.mjs uses it for every unit.
   A field is read when a page script takes it: x.field, x['field'], x?.field, or { field } = x (also as a parameter). Writing it, or naming it in a comment, is no reading.
   What it can't see: a field that shares its name with one the pages read for something else counts as read. */

/* comments out, strings kept: a script line such as 'https://…' is no comment */
const bare = code => code.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[\s;{}(),])\/\/[^\n]*/g, '$1');
/* every field name the scripts read */
export function readFields(scripts) {
  const code = bare(scripts.join('\n')), out = new Set();
  for (const m of code.matchAll(/\.([A-Za-z_$][\w$]*)(?!\s*=(?![=>]))(?![\w$])/g)) out.add(m[1]);
  for (const m of code.matchAll(/\[\s*(['"`])([A-Za-z_$][\w$]*)\1\s*\]/g)) out.add(m[2]);
  for (const m of code.matchAll(/\{([^{}]*)\}\s*(?:=(?![=>])|(?:,[^(){}]*)?\)\s*(?:=>|\{))/g)) for (const n of m[1].split(',')) { const k = /^\s*([A-Za-z_$][\w$]*)/.exec(n); if (k) out.add(k[1]); }
  return out;
}
/* a sentence: four words or more, in the field itself or in its list */
const sentence = v => typeof v === 'string' ? v.trim().split(/\s+/).length >= 4 && v : Array.isArray(v) ? v.map(sentence).find(Boolean) : false;
/* written for check.mjs, not for a learner */
const FOR_CHECK = ['asserts'];
/* parts: [step or null, where, object]. Returns [step, where, field, text], one for each field nobody reads */
export function lostText(parts, read) {
  const lost = new Map();
  for (const [i, where, o] of parts) if (o) for (const [field, v] of Object.entries(o)) { const text = !read.has(field) && !FOR_CHECK.includes(field) && !lost.has([i, where, field].join()) && sentence(v); if (text) lost.set([i, where, field].join(), [i, where, field, text]); }
  return [...lost.values()];
}
export const lessonParts = L => [[null, 'the lesson', L], ...L.steps.flatMap((s, i) => [[i, 'the step', s], [i, 'its question', s.ask]])];
export const problemParts = (k, sample) => [[null, 'the skill', k], ...sample.flatMap(p => [[null, 'a problem', p], ...(p.steps || []).map(s => [null, 'a step of a problem', s])])];
