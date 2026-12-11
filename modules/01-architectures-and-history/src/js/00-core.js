/* ================================================================
   00 core: switches, helpers, storage, tree slice, lesson order
   ================================================================ */
const W_ = window, D_ = document;
const SW = (() => {
  const o = {};
  const tok = t => { const m = String(t).match(/^([a-z0-9]+)(?:-(.+))?$/i); if (!m) return; o[m[1].toLowerCase()] = m[2] === undefined ? true : m[2]; };
  try {
    const h = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    if (/^[A-Za-z0-9-]*$/.test(h) && h) h.split('--').forEach((t, i) => { if (i === 0) o.route = t; tok(t); });
  } catch (e) {}
  if (W_.__ARCH_OPTS) Object.keys(W_.__ARCH_OPTS).forEach(k => o[k] = W_.__ARCH_OPTS[k]);
  return o;
})();
const DEBUG = !!SW.debug, STILL = !!SW.still, FRESH = !!SW.fresh;
const smooth = t => t * t * (3 - 2 * t);
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r) => (r || D_).querySelector(s);
const $$ = (s, r) => Array.from((r || D_).querySelectorAll(s));
const now = () => (W_.performance && performance.now) ? performance.now() : Date.now();
const errlog = [];
const safe = (name, f) => { try { return f(); } catch (e) { errlog.push(name + ': ' + (e && e.message)); try { console.error('[arch] ' + name, e); } catch (_) {} } };
const DEG = Math.PI / 180;
const MINUS = '−';
const fmtN = (v, d) => { const neg = v < 0; v = Math.abs(v); const s = d ? v.toFixed(d) : Math.round(v).toString(); const [a, b] = s.split('.'); const g = a.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (neg ? MINUS : '') + g + (b ? '.' + b : ''); };
const r10 = v => Math.round(v / 10) * 10;
const sig2 = v => { if (!isFinite(v) || v === 0) return 0; const p = Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 1); return Math.round(v / p) * p; };
const sig3 = v => { if (!isFinite(v) || v === 0) return 0; const p = Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 2); return Math.round(v / p) * p; };
const fmtSig3 = v => { const x = sig3(v); return Math.abs(x) >= 100 ? fmtN(x) : Math.abs(x) >= 10 ? fmtN(x, 1).replace(/\.0$/, '') : fmtN(x, 2); };
const pct = v => Math.round(v * 100);

/* ---------- storage (guarded; `fresh` keeps writes in memory) ---------- */
let storageOK = true;
const MEM = {};
const store = {
  get(k) { if (FRESH) return k in MEM ? MEM[k] : null; try { return localStorage.getItem(k); } catch (e) { storageOK = false; return null; } },
  set(k, v) { if (FRESH) { MEM[k] = String(v); return; } try { localStorage.setItem(k, v); } catch (e) { storageOK = false; } },
  del(k) { if (FRESH) { delete MEM[k]; return; } try { localStorage.removeItem(k); } catch (e) { storageOK = false; } }
};
if (!FRESH) { try { localStorage.setItem('jet-arch-probe', '1'); localStorage.removeItem('jet-arch-probe'); } catch (e) { storageOK = false; } }
const jget = (k, def) => { const v = store.get(k); if (v == null || v === '') return def; try { const o = JSON.parse(v); return o == null ? def : o; } catch (e) { return def; } };

/* ---------- the knowledge tree slice (171 concepts) ---------- */
const TBY = {}; TREE.forEach(([id, name, l, m, pre]) => TBY[id] = { id, name, l, m, pre: pre ? pre.split(' ') : [] });
const TMOD = {}; TREE_MODS.forEach(([k, n]) => TMOD[k] = n);
const IN_REPO = /\/modules\/01-architectures-and-history\//.test(location.pathname);
const TREE_URL = IN_REPO ? '../../knowledge-tree/index.html' : 'https://claude.ai/artifact/P9h7Hf1opV8CstprMRf4AP';
const treeLink = id => IN_REPO && id ? TREE_URL + '#concept-' + id : TREE_URL;
const EX_BASE = IN_REPO ? 'exercises/' : 'modules/01-architectures-and-history/exercises/';

/* ---------- lessons: order (§2.3) ---------- */
const LV = ['', 'Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD'];
const PATH = ['a1', 'a2', 'a4', 'a5', 'a6', 'a9', 'a3', 'a11', 'a7', 'a8', 'a10', 'a13', 'a12'];
const ACTS = [['I. Meet the fire', 0, 6], ['II. The family', 6, 12], ['III. The edge', 12, 14]];
const actOf = i => i < 6 ? 'ACT I' : i < 12 ? 'ACT II' : 'ACT III';
const UNLOCKS = id => TREE.filter(r => (r[4] || '').split(' ').includes(id)).map(r => r[0]);

/* ---------- learned set: shared with the tree, preserve unknown ids ---------- */
const PROG = { learnedRaw: [], corrupt: false };
function readLearned() {
  const v = store.get('jet-tree-learned');
  PROG.corrupt = false;
  if (v == null || v === '') { PROG.learnedRaw = []; return; }
  try { const a = JSON.parse(v); if (Array.isArray(a)) PROG.learnedRaw = a.slice(); else { PROG.corrupt = true; PROG.learnedRaw = []; } }
  catch (e) { PROG.corrupt = true; PROG.learnedRaw = []; }
}
readLearned();
const isLearned = id => PROG.learnedRaw.includes(id);
function setLearnedId(id, on) {
  readLearned();
  if (PROG.corrupt) return false;
  const a = PROG.learnedRaw.filter(x => x !== id);
  if (on) a.push(id);
  PROG.learnedRaw = a;
  store.set('jet-tree-learned', JSON.stringify(a));
  return true;
}
const learnedCount = () => PATH.filter(isLearned).length;

/* ---------- temperature ramp (tree's, re-spaced to true temperatures, plus 2,000 °C) ---------- */
const RAMP = [[15, '#3f9cff'], [250, '#8fd0ff'], [600, '#ffd9a0'], [970, '#ff9a3c'], [1300, '#ff4f00'], [1600, '#fff1d6'], [2000, '#ffffff']]
  .map(([T, h]) => [(T - 15) / 1985, parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const tOfT = Tc => clamp((Tc - 15) / 1985, 0, 1);
function rampRGB(t) {
  t = clamp(t, 0, 1);
  for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) { const a = RAMP[i - 1], b = RAMP[i], k = (t - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)]; }
  return RAMP[RAMP.length - 1].slice(1);
}
const rampCSS = (t, a) => { const c = rampRGB(t).map(Math.round); return a == null ? `rgb(${c})` : `rgba(${c},${a})`; };
