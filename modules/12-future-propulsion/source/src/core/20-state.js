/* ================================================================
   20 state: the single source of truth + progress storage (§2.8)
   ================================================================ */
const PROF_LEVEL = { new: 1, student: 3, research: 5 }; /* tree PROFS keys -> level ceiling */
function initialLevel() {
  const own = +store.get('jet-m12-level'); if (own >= 1 && own <= 5) return own;
  const p = store.get('jet-tree-prof'); if (p && PROF_LEVEL[p]) return PROF_LEVEL[p];
  return 2;
}
const S = {
  view: 'hook',          // 'hook' | 'concept' | 'special'
  c: null, b: 0, step: 0, // concept id, beat index 0..6, step inside beat
  sheet: null,           // null | {page:'beat'|'contents'|'analogies'|'sources'|'stub'|'finish'|'keys', ...}
  level: initialLevel(),
  webgl: false, tier: 'medium', rm: false, motion: true,
  theme: null, search: false
};
try { S.rm = SW.rm === '1' || !!(W_.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
const motionPref = store.get('jet-m12-motion'); if (motionPref === 'off') S.rm = true;

/* ---- shared learned set (ids from every module are preserved untouched) ---- */
const PROG = {
  learned: new Set(),
  quiz: store.json('jet-m12-quiz', {}),
  tries: store.json('jet-m12-try', {}),
  pos: store.json('jet-m12-pos', null),
  read() { const a = store.json('jet-tree-learned', []); this.learned = new Set(Array.isArray(a) ? a : []); },
  has(id) { return this.learned.has(id); },
  set(id, on) {
    let a = store.json('jet-tree-learned', []); if (!Array.isArray(a)) a = [];
    const i = a.indexOf(id);
    if (on && i < 0) a.push(id); if (!on && i >= 0) a.splice(i, 1);
    store.setJSON('jet-tree-learned', a); this.learned = new Set(a);
    M12.emit('progress');
  },
  count() { return ROUTE.filter(c => this.learned.has(c.id)).length; },
  savePos() { if (S.view === 'concept' && S.c) { this.pos = { c: S.c, b: S.b }; store.setJSON('jet-m12-pos', this.pos); } },
  quizSet(c, q, ok) { this.quiz[c] = this.quiz[c] || {}; if (this.quiz[c][q] == null) this.quiz[c][q] = ok; store.setJSON('jet-m12-quiz', this.quiz); },
  tryDone(id) { this.tries[id] = true; store.setJSON('jet-m12-try', this.tries); }
};
PROG.read();
W_.addEventListener('storage', e => { if (e.key === 'jet-tree-learned') { PROG.read(); M12.emit('progress'); } });

/* tiny event bus */
const BUS = {};
M12.on = (ev, f) => { (BUS[ev] = BUS[ev] || []).push(f); return () => { BUS[ev] = BUS[ev].filter(x => x !== f); }; };
M12.emit = (ev, a) => { (BUS[ev] || []).slice().forEach(f => safe('bus ' + ev, () => f(a))); };
M12.S = S; M12.PROG = PROG;
