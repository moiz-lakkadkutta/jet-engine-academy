/* Jet Engine Academy · skill runtime (plan v2 §3). Loaded after player.js and before any skills file; sets window.JetSkills
   (every skill, by id) and window.JetSkillsRT (the frozen helper API the skills files use).
   Each unit keeps its skills in its own folder (modules/NN/lessons/<unit>/skills.js; the v1 f1 skills in
   docs/lessons/foundations/skills.js) and registers them with JetSkillsRT.add(S).
   One generator per skill. gen(r) takes a seeded random source and returns a problem:
     { ctx, givens: [[label, value, unit]], steps: [{ label, show, v, unit }], ask, ans, unit, tol, traps: [[value, message]], hints, sense }
     (whole: true: the answer is a whole number, practice.js WHOLE; its tol is not used. On a step: that step's value is one)
     (a trap [value, message, { soft: true }] only takes the place of a plain miss: never of a right answer, a free note or a named slip)
   or, for a formula skill, { ctx, ask, expr, vars, traps: [[formula, message]], hints, show }.
   Rules: fresh numbers every time, many machines (rule 7), units on every factor (rule 4), the last step equals ans.
   Skill ids are frozen (stored progress in jet-lessons-practice is keyed by them): a renamed id needs an entry in the
   migration map. add() refuses an id that is already registered; docs/lessons/check.mjs fails on one across files and
   runs every generator 300 times and checks each problem.
   The API below is frozen: skills files may use it, never change it. A new helper is a conductor change. */
(function () {
'use strict';
const LP = window.LP;
const PI = Math.PI;
const cp = LP.ref('const.cp_cold'), gam = LP.ref('const.gamma_cold');
/* sense lines quote a ratio or an angle to n figures, zeros kept: 0.740, 12.0° */
const sigz = (v, n = 3) => { if (!Number.isFinite(v)) return '–'; const t = Math.abs(v).toPrecision(n); return Math.abs(v) >= 1000 || /e/.test(t) ? sig(v, n) : (v < 0 ? '−' : '') + t; };
/* one formatter for each count of decimals, made when first needed: toLocaleString makes a new one at every call */
const FMT = [], fmt = d => FMT[d] || (FMT[d] = new Intl.NumberFormat('en-GB', { maximumFractionDigits: d }));
const sig = (v, n = 4) => { if (!Number.isFinite(v)) return '–'; if (v === 0) return '0'; const d = Math.max(0, Math.min(6, n - 1 - Math.floor(Math.log10(Math.abs(v))))); return (v < 0 ? '−' : '') + fmt(d).format(Math.abs(v)); };
const pick = (r, a) => a[Math.floor(r() * a.length)];
/* variants come round in a shuffled cycle, so every machine and every derivation turns up before any repeats */
const bags = {};
let LASTV = null, LASTN = 1;   // the variant the last generator call chose, as 'key:index', and how many there were
const cycle = (key, a) => { LASTN = a.length; const b = bags[key] || (bags[key] = []); if (!b.length) b.push(...a.map((_, i) => i).sort(() => Math.random() - 0.5)); const i = b.pop(); LASTV = key + ':' + i; return a[i]; };
const span = (r, lo, hi, step) => lo + Math.round((r() * (hi - lo)) / step) * step;
const deg = x => x * 180 / PI;
const rel = (v, p) => Math.abs(v) * p;   // tolerance helper
const S = window.JetSkills = {};

/* an answer right to 3 significant figures is right (the learner is told to give 3) */
const sf3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
/* every generator: a wrong method that lands on the right answer would be marked right, in the final box or in any marked box: draw again (same form, new numbers) */
const stepTolOf = s => s.whole ? 0.01 : s.tol ? s.tol : s.tol4 ? 6e-4 : s.unit === '°' ? 0.2 : Math.max(Math.abs(s.v) * 0.01, 1e-9);
const clash = p => {
  const hard = ts => ts.filter(t => !LP.isSoft(t));   /* a soft message names no mistake: it never causes a redraw */
  const near = (t, v, tol) => Math.abs(t - v) <= 1.2 * tol;   /* also a slip that gives the answer exactly */
  const W = p.whole, same = (t, v) => Math.abs(t - v) < 1e-9;   /* a whole answer is judged exactly: 1,001 beside 1,000 is a slip that can be told apart */
  if (W && p.traps && hard(p.traps).some(([t]) => same(t, p.ans))) return true;
  if (!W && p.ans !== undefined && p.traps && hard(p.traps).some(([t]) => near(t, p.ans, 1.25 * Math.max(p.tol, sf3(p.ans))) || near(+t.toPrecision(3), p.ans, p.tol))) return true;
  const twins = (traps, v) => traps.some(([a, ma], i) => traps.some(([b, mb], j) => j > i && ma !== mb && Math.abs(a - b) < 2 * sf3(v) && Math.abs(a - v) > sf3(v)));   // which mistake was it? both read the same
  if (p.multi && p.steps && p.steps.some(st => st.key && st.traps && twins(hard(st.traps), st.v))) return true;
  return !!(p.steps && p.steps.some((st, i) => { if (st.whole || W && i === p.steps.length - 1) return !!st.traps && hard(st.traps).some(([t]) => same(t, st.v)); const tol = i === p.steps.length - 1 && p.tol ? p.tol : stepTolOf(st); return st.traps && hard(st.traps).some(([t]) => near(t, st.v, tol) || near(+t.toPrecision(3), st.v, tol)); }));   // every step, guided ones too: a slip inside a step's tolerance would be marked right, also typed to 3 figures, as the page asks
};
/* a clashing draw puts its variant back, to be drawn again with new numbers; the 150th is served as it is, so its variant is
   used up like any other (put back, it would come up on every later problem and the other variants never would). A worked or first guided item (o.first) takes variant 0 without drawing
   from the bag, so it puts nothing back */
const wrap = k => { const g = k.gen; k.gen = (r, o) => { let p, forms = 1; for (let n = 0; n < 150; n++) { LASTV = null; LASTN = 1; p = g(r, o); if (p.whole) p.tol = 0.01; const v = LASTV; forms = LASTN; if (!clash(p)) { LASTV = v; break; } if (v && n < 149 && !(o && o.first)) { const [key, i] = v.split(':'); (bags[key] || (bags[key] = [])).push(+i); } }
  p.variant = LASTV || 'one'; p.nForms = forms; p.kind = k.oneMethod ? 'one' : p.m ? 'm:' + p.m : p.variant;   /* kind: a different method, not only a different machine name */
  if (p.ans !== undefined) { if (!p.whole) p.tol = Math.max(p.tol, sf3(p.ans) * 1.001); if (p.traps) p.traps = p.traps.filter(([t]) => Math.abs(t - p.ans) > p.tol); } return p; }; };
/* a skill's back link is a unit address from the site root (docs/lessons/foundations/f1-1/index.html); on a page,
   kit/lesson/paths.js turns it into a URL, so it works from any unit's depth. A skill without one gets its own unit's page:
   t1.xyz belongs to t1, and JetCourse.UNITS says where t1 is. None for a unit that is not registered there, and none for
   the unit whose page this is (a built page names itself in JET_UNIT, an authored one by its folder) */
const HERE = (window.JET_UNIT && window.JET_UNIT.id) || (/\/lessons\/([a-z]\d+)\/[^/]*$/.exec((window.location && window.location.pathname) || '') || [])[1];
const home = id => { const u = id.split('.')[0], U = (window.JetCourse && window.JetCourse.UNITS) || {}; return u !== HERE && Object.prototype.hasOwnProperty.call(U, u) ? U[u].page : undefined; };
const add = defs => { for (const [id, k] of Object.entries(defs)) {
  if (Object.prototype.hasOwnProperty.call(S, id)) throw new Error(`JetSkills: skill id "${id}" is registered twice (ids are unique across every skills file)`);
  if (window.JetLessonPaths) { const to = k.back || home(id); if (to) k.back = window.JetLessonPaths.href(to); }
  wrap(k); S[id] = k; } };

window.JetSkillsRT = Object.freeze({
  LP, PI, cp, gam, sig, sigz, pick, cycle, bags, span, deg, rel, add,
  /* the variant a generator chose; a generator that picks its variant itself (m1's pv) sets both */
  get LASTV() { return LASTV; }, set LASTV(v) { LASTV = v; },
  get LASTN() { return LASTN; }, set LASTN(v) { LASTN = v; }
});
})();
