/* ================================================================
   00 core: switches, helpers, the engine's numbers, storage, state
   ================================================================ */
const W_ = window, D_ = document;
const SW = (() => {
  const o = {};
  try { const h = (location.hash || '').slice(1); if (/^(nogl|proof|debug|rm)$/.test(h)) o[h] = true; } catch (e) {}
  if (W_.__JET_OPTS) Object.assign(o, W_.__JET_OPTS);
  return o;
})();
const DEBUG = !!SW.debug;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r) => (r || D_).querySelector(s);
const $$ = (s, r) => Array.from((r || D_).querySelectorAll(s));
const now = () => (W_.performance && performance.now) ? performance.now() : Date.now();
const DEG = Math.PI / 180, PI = Math.PI;
const errlog = [];
const safe = (name, f) => { try { return f(); } catch (e) { errlog.push(name + ': ' + (e && e.message)); try { console.error('[jet] ' + name, e); } catch (_) {} } };
/* number formatting: en-GB thousands separators, minus sign */
const fmt = (v, d = 0) => { if (!isFinite(v)) return '–'; const s = Math.abs(v).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); return (v < 0 && +s.replace(/,/g, '') !== 0 ? '−' : '') + s; };
const fmtS = (v, sig = 3) => { if (!isFinite(v)) return '–'; if (v === 0) return '0'; const d = clamp(sig - 1 - Math.floor(Math.log10(Math.abs(v))), 0, 6); return fmt(v, d); };
const parseNum = s => { s = String(s || '').trim().replace(/[−–]/g, '-').replace(/,/g, '').replace(/\s/g, '').replace(/[a-z°%/]+$/i, ''); if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN; return parseFloat(s); };
const el = (tag, cls, html) => { const e = D_.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

/* ---------- the one engine (§2) ----------
   ESN 011's numbers come from JetRef (kit/reference/reference.js, inlined by build.py ahead of this file); never type
   them here. Lane 2a: fan diameter, take-off thrust, airflow and spool speeds. Lane 2b: hub, blade count, masses,
   inertia, fuel flows, fan pressure ratio and the cruise point. What is left below is the module's own teaching
   geometry (fan-face speed 170 m/s, the two-mount layout, the HP disc rim) and sea-level ISA. */
const REF = k => JetRef.get(k);
const G0 = 9.80665;                                   /* standard gravity, m/s² */
const ENG = Object.freeze((() => {
  const D = REF('esn011.design.fanD'), rTip = D / 2, rHub = REF('esn011.design.fanHubTip') * rTip, mEng = REF('esn011.design.mass');
  return {
    D, rTip, rHub, rMid: (rHub + rTip) / 2, nFan: REF('esn011.design.fanBlades'),
    N1: REF('esn011.takeoff.N1'), N2: REF('esn011.takeoff.N2'), Fto: REF('esn011.takeoff.Fn') * 1e3, mdot: REF('esn011.takeoff.W2'), mf: REF('esn011.takeoff.Wf'), FPR: REF('esn011.takeoff.FPR'),
    Fcr: REF('esn011.cruise.Fn') * 1e3, mfCr: REF('esn011.cruise.Wf'), mdotCr: REF('esn011.cruise.W2'), hCr: REF('esn011.cruise.alt'), MCr: REF('esn011.cruise.M'),
    mEng, W: mEng * G0, mBlade: REF('esn011.design.fanBladeMass'), rCg: REF('esn011.design.fanBladeRcg'), J1: REF('esn011.design.J_LP'),
    cx: 170, rRim: 0.30, rhoNi: 8200, a0: 340.3, T0: 288.15, p0: 101325, rho0: 1.225
  };
})());
const w1 = ENG.N1 * 2 * PI / 60; // 272.27 rad/s
/* numbers the copy quotes, derived from ENG so that copy, quizzes and instruments agree */
const VTIP = w1 * ENG.rTip;           // fan tip speed at take-off, m/s
const MTIP = VTIP / ENG.a0;           // its Mach number at sea level
const VJ = ENG.Fto / ENG.mdot;        // jet speed gained at take-off, m/s (F = mdot (Vj - V0), V0 = 0)
const FKN = ENG.Fto / 1e3;            // take-off thrust, kN
const WKN = ENG.W / 1e3;              // my weight, kN
const BETA_TIP = Math.atan2(VTIP, 170) / DEG;   // tip relative-wind angle from the axis, 170 m/s fan-face speed
const BETA_HUB = Math.atan2(w1 * ENG.rHub, 170) / DEG;   // the same at the hub
const UMID = w1 * ENG.rMid;           // blade speed at mid-span, m/s
/* Euler work at mid-span: the work per kilogram that gives the fan pressure ratio at 90% efficiency (cold air, sea level) */
const DT_FAN = ENG.T0 * (Math.pow(ENG.FPR, .4 / 1.4) - 1) / .9;   // fan temperature rise, K
const WFAN = 1004.5 * DT_FAN;         // work per kilogram, J/kg
const DCT = WFAN / UMID;              // the swirl the blade adds at mid-span, m/s
const PFAN = ENG.mdot * WFAN;         // fan power at take-off, W
const QFAN = PFAN / w1;               // LP shaft torque, N·m
const PULL = ENG.mBlade * w1 * w1 * ENG.rCg;   // one fan blade's root pull at take-off, N
const MNT = (() => { const W = WKN, B = (W * 1.0 + FKN * 1.2) / 2.5; return { B, A: W - B, B0: W / 2.5, A0: W - W / 2.5 }; })(); // mount loads, kN (take-off; idle B0, A0)
/* the cruise point: ISA at JetRef's cruise altitude (isa() is in 10-sims.js; one script, so it is hoisted) */
const CR = (() => { const A = isa(ENG.hCr), V0 = ENG.MCr * A.a, dV = ENG.Fcr / ENG.mdotCr; return { rho: A.rho, a: A.a, T: A.T, V0, dV, Vj: V0 + dV }; })();
const NUM = {
  D: fmt(ENG.D, 2), rTip: fmt(ENG.rTip, 2), N1: fmt(ENG.N1), N2: fmt(ENG.N2), mdot: fmt(ENG.mdot), Fkn: fmt(FKN, 1), FknR: fmt(FKN), FN: fmt(ENG.Fto),
  vtip: fmt(VTIP), vtip1: fmt(VTIP, 1), kmh: fmt(VTIP * 3.6), mach: fmt(MTIP, 2), vj: fmt(VJ), vj1: fmt(VJ, 1),
  beta: fmt(BETA_TIP), beta1: fmt(BETA_TIP, 1), wrel1: fmt(Math.hypot(170, VTIP), 1), mach1: fmt(MTIP, 1), mrel1: fmt(Math.hypot(170, VTIP) / ENG.a0, 1),
  pfan: fmt(PFAN / 1e6), pfan1: fmt(PFAN / 1e6, 1), qfan: fmt(QFAN / 1e3),
  B1: fmt(MNT.B, 1), A1: fmt(MNT.A, 1), B: fmt(MNT.B), Aabs: fmt(-MNT.A),
  /* Lane 2b */
  nFan: fmt(ENG.nFan), rHub: fmt(ENG.rHub, 2), rHub3: fmt(ENG.rHub, 3), rMid: fmt(ENG.rMid, 2), rMid3: fmt(ENG.rMid, 3), betaHub: fmt(BETA_HUB), betaHub1: fmt(BETA_HUB, 1),
  umid1: fmt(UMID, 1), uhub1: fmt(w1 * ENG.rHub, 1), dct: fmt(DCT), wfan1: fmt(WFAN / 1e3, 1), dtfan1: fmt(DT_FAN, 1), fpr: fmt(ENG.FPR, 2),
  mEng: fmt(ENG.mEng), W1: fmt(WKN, 1), B01: fmt(MNT.B0, 1), A01: fmt(MNT.A0, 1), mBlade: fmt(ENG.mBlade), rCg: fmt(ENG.rCg, 2), pull: fmt(PULL / 1e3), pull1: fmt(PULL / 1e3, 1), J1: fmt(ENG.J1),
  mf: fmt(ENG.mf, 3), mf1: fmt(ENG.mf, 1), mfCr: fmt(ENG.mfCr, 4), mfCr2: fmt(ENG.mfCr, 2), mfCr3: fmt(ENG.mfCr, 3),
  Fcr: fmt(ENG.Fcr / 1e3, 2), Fcr1: fmt(ENG.Fcr / 1e3, 1), mdotCr1: fmt(ENG.mdotCr, 1), mdotCr: fmt(ENG.mdotCr), hCr: fmt(ENG.hCr), MCr: fmt(ENG.MCr, 2),
  rhoCr: fmt(CR.rho, 3), V0cr: fmt(CR.V0), V0cr1: fmt(CR.V0, 1), Vjcr: fmt(CR.Vj), Vjcr1: fmt(CR.Vj, 1), dVcr1: fmt(CR.Vj.toFixed(1) - CR.V0.toFixed(1), 1)
};
const F5Z = +(WKN * 1.5 / 1.2).toFixed(1);   /* f5: the thrust at which the front mount carries nothing, kN */
const F5CR = +(+NUM.mdotCr1 * (+NUM.Vjcr1 - +NUM.V0cr1) / 1000).toFixed(2);   /* f5 cruise try-it, from the numbers it shows, kN */
const ELP = .5 * ENG.J1 * w1 * w1;          /* LP spool kinetic energy at take-off, J */
NUM.pullR = fmt(Math.round(PULL / 1e4) * 10);   /* the root pull to the nearest 10 kN, for prose */
const CR_TRIM = Math.floor(ENG.mfCr * .95 * 100) / 100;   /* f2 quest: a cruise trim of about 5%, kg/s */
/* the capstone variant (§8) */
const VAR = Object.freeze({ D: 3.40, n: 16, N1: 2300, cx: 175, m: 15, rCg: 1.15, A: 45e-4, tau: 50, f0: 52, S: 1.5, tc: 1.5, Fcr: 60e3, beta: 3, eta: 30000, L: 0.120, alpha: 2.9e-6 });

/* ---------- concepts, study order, tools ---------- */
const LV = ['', 'Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD'];
const LVL = ['', 'Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD / research'];
const ORDER = ['f1', 'f2', 'f5', 'f3', 'f4', 'f6', 'f7', 'f9', 'f10', 'f8', 'f13', 'f11', 'f12'];
const C = {};
TREE_F.forEach(([id, name, l, pre, sum, an, ho]) => { C[id] = { id, name, l, pre, sum, an, ho }; });
ORDER.forEach((id, i) => { C[id].n = i + 1; });
const TOOLMETA = {
  f1: ['How fast is my blade tip really going?', 'Units & angles', 'Algebra, trigonometry & units'],
  f2: ['How much fuel will I drink on this flight?', 'Calculus', 'Calculus'],
  f5: ['What is holding me on the wing?', 'Forces', 'Newtonian mechanics & statics'],
  f3: ['What wind does my blade feel?', 'Vectors', 'Vectors & linear algebra'],
  f4: ["Why can't I answer the throttle instantly?", 'ODEs', 'Ordinary differential equations'],
  f6: ['Why could a puff of air snap my blade?', 'Vibration', 'Dynamics & vibration'],
  f7: ['Which of us will fail first, and when?', 'Probability', 'Probability & statistics'],
  f9: ['Who will do ten million sums for me?', 'Python', 'Scientific Python'],
  f10: ['How do my 20,000 parts fit, hot and spinning?', 'Drawing & CAD', 'Engineering drawing & CAD'],
  f8: ["What if my equation can't be solved?", 'Numerical methods', 'Numerical methods'],
  f13: ['Out of a billion possible engines, which is best?', 'Optimisation', 'Optimisation'],
  f11: ['What does my metal feel, at one point inside?', 'Tensors', 'Tensors & continuum mechanics'],
  f12: ['How does heat creep through me?', 'PDEs', 'PDEs & spectral methods']
};
ORDER.forEach(id => { const [q, sh, tn] = TOOLMETA[id]; Object.assign(C[id], { q, short: sh, tool: tn }); });
const MINUTES = { 1: 12, 2: 15, 3: 18, 4: 20, 5: 20 };
const BEATS = ['Hook', 'Intuition', 'In the engine', 'The maths', 'Try it', 'Go deeper', 'Check yourself'];
const BEAT_SHORT = ['Hook', 'Intuition', 'Engine', 'Maths', 'Try it', 'Deeper', 'Check'];
const DESK_BEATS = [3, 5, 6];
const ROUTES = ['home', ...ORDER, 'capstone', 'lab'];

/* ---------- icons (24 grid, 1.75 stroke) ---------- */
const f3n = v => (Math.round(v * 1000) / 1000).toString();
const markPath = (() => { let d = ''; for (let i = 0; i < 6; i++) { const a = i * PI / 3 - PI / 2, b = a + .55, c = a + 1.0; const p = (r, t) => `${f3n(12 + r * Math.cos(t))} ${f3n(12 + r * Math.sin(t))}`; d += `M${p(2.6, a)}Q${p(6.4, b)} ${p(8.6, c)}`; } return d; })();
const ICONS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  chev: '<path d="M9.5 6l6 6-6 6"/>', chevL: '<path d="M14.5 6l-6 6 6 6"/>', chevD: '<path d="M6 9.5l6 6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  explode: '<circle cx="7" cy="15.5" r="3.6"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="8.5" r="3.6"/>',
  reset: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5"/>',
  bulb: '<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  hand: '<path d="M9 11.5V5a1.5 1.5 0 0 1 3 0v5.5M12 10V8.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a5 5 0 0 1-4-2l-2.8-3.8a1.5 1.5 0 0 1 2.3-1.9L9 15"/>',
  tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>', pause: '<path d="M9 5.5v13M15 5.5v13"/>', step: '<path d="M6 5.5v13l8-6.5zM18 5.5v13"/>',
  mark: '<circle cx="12" cy="12" r="9.6"/><path d="' + markPath + '"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 1.5V5M12 19v3.5M1.5 12H5M19 12h3.5"/>',
  warn: '<path d="M12 3.5L21.5 20h-19z"/><path d="M12 10v4.5M12 17.2v.3"/>',
  q: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.3"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
  depth: '<path d="M4 7h16M4 12h11M4 17h6"/>',
  book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  flask: '<path d="M9 3.5h6M10 3.5v6L4.8 18.3A1.5 1.5 0 0 0 6.1 20.5h11.8a1.5 1.5 0 0 0 1.3-2.2L14 9.5v-6"/><path d="M7.5 14.5h9"/>',
  review: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 11l2 2 4-4M8.5 16.5h7"/>',
  plate: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M7 10h6M7 14h10"/>',
  /* the thirteen tool glyphs (§4.5) */
  f1: '<path d="M4 20V5l15 15z"/><path d="M4 14.5a5.5 5.5 0 0 1 5.5 5.5"/><path d="M8 16.5V20"/>',
  f2: '<path d="M3 19c4-1 6-5 8-9s5-6 10-6"/><path d="M5 14.5L18.5 6.5"/><circle cx="11" cy="10.2" r="1.3"/>',
  f5: '<rect x="8" y="8" width="8" height="8" rx="1"/><path d="M2 12h5M5 10l2 2-2 2M17 12h5M20 10l2 2-2 2"/>',
  f3: '<path d="M4 19L19 15M4 19L8 5M8 5l-.3 3M8 5l2 2.3M19 15l-2.6-1.9M19 15l-2.8 1.5"/><path d="M8 5l11 10" stroke-dasharray="2 2.4"/>',
  f4: '<path d="M3 20c3-11 6-14 18-14"/><path d="M3 6h18" stroke-dasharray="2 2.4"/>',
  f6: '<path d="M2 12c1 0 1.5-1 2.3-1s1 2 2.2 2 1.4-3.5 3-3.5 1.6 5 3.5 5 1.9-7 3.8-7 2.1 9 4.2 9"/>',
  f7: '<path d="M2.5 19.5h19"/><path d="M3 19c3 0 4-11 9-11s6 11 9 11"/><path d="M16 12.2V19M17.5 14v5M19 16.5V19"/>',
  f9: '<path d="M4.5 7.5l5 4.5-5 4.5"/><path d="M12.5 17h7"/>',
  f10: '<rect x="3.5" y="10" width="17" height="10" rx="1"/><path d="M6 10V4h3v6M15 10V4h3v6M9 6.5h6"/>',
  f8: '<path d="M3 5h6v5h5v4.5h4"/><circle cx="20.5" cy="18.5" r="1.6"/>',
  f13: '<path d="M3 8c3-3 6 2 9 2s6-5 9-2"/><path d="M5 13c2.5-2 5 2 7 2s4.5-4 7-2"/><path d="M8 18c1.5-1 2.5 1 4 1s2.5-2 4-1"/><circle cx="12" cy="18.7" r="1.2"/>',
  f11: '<path d="M5 9l7-4 7 4v8l-7 4-7-4z"/><path d="M5 9l7 4 7-4M12 13v8"/><path d="M15.5 15l3-1.8M2.5 11.5l2 1.2"/>',
  f12: '<path d="M3 7c2-2 4 2 6 0s4-2 6 0 4 2 6 0M3 12c2-2 4 2 6 0s4-2 6 0 4 2 6 0M3 17c2-2 4 2 6 0s4-2 6 0 4 2 6 0"/>'
};
const ico = (n, cls) => `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const paintIcons = root => $$('svg[data-i]', root).forEach(s => { s.innerHTML = ICONS[s.getAttribute('data-i')] || ''; s.setAttribute('aria-hidden', 'true'); });

/* ---------- storage (§3.3) ---------- */
let storageOK = true;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { storageOK = false; return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { storageOK = false; } }
};
try { localStorage.setItem('jet-f-probe', '1'); localStorage.removeItem('jet-f-probe'); } catch (e) { storageOK = false; }
const learned = new Set();
function readLearned() {
  learned.clear();
  try { const a = JSON.parse(store.get('jet-tree-learned') || '[]'); if (Array.isArray(a)) a.forEach(id => { if (C[id]) learned.add(id); }); } catch (e) {}
}
function writeLearned() {
  /* read, modify, write: never drop ids that are not ours */
  let a = [];
  try { a = JSON.parse(store.get('jet-tree-learned') || '[]'); if (!Array.isArray(a)) a = []; } catch (e) { a = []; }
  a = a.filter(id => typeof id === 'string' && !C[id]);
  ORDER.forEach(id => { if (learned.has(id)) a.push(id); });
  store.set('jet-tree-learned', JSON.stringify(a));
}
readLearned();
const PROFS = { new: ['New to this', "I'll assume nothing and keep to the essentials.", 2], student: ['Student', "I'll assume school physics and take you to MSc level.", 4], research: ['Researcher', "I'll assume a degree and show everything, including open research questions.", 5] };
let FS = { v: 1, beat: {}, quiz: {}, tryit: {}, predict: {}, depth: null, cap: {}, warm: null, theme: 'auto', motion: null, tier: null, home: null };
function readFS() {
  try { const o = JSON.parse(store.get('jet-f-state') || 'null'); if (o && typeof o === 'object' && !Array.isArray(o)) FS = Object.assign(FS, o); }
  catch (e) { store.set('jet-f-state', JSON.stringify(FS)); }
  ['beat', 'quiz', 'tryit', 'predict', 'cap'].forEach(k => { if (!FS[k] || typeof FS[k] !== 'object') FS[k] = {}; });
}
readFS();
const saveFS = () => store.set('jet-f-state', JSON.stringify(FS));

/* ---------- state (§3.1) ---------- */
const S = {
  route: 'home', beat: 0, overlay: null,
  profile: PROFS[store.get('jet-tree-prof')] ? store.get('jet-tree-prof') : 'new',
  depth: 2, mode: 'boot', tier: 'medium', rm: false, layout: 'wide', material: 'float',
  visited: {}, snap: 'half', focus: false
};
S.depth = FS.depth ? clamp(FS.depth, 1, 5) : PROFS[S.profile][2];
try { S.rm = !!SW.rm || FS.motion === false || (FS.motion == null && !!(W_.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)); } catch (e) {}

/* ---------- temperature ramp (§4.1) ---------- */
const RAMP = [[0, '#3f9cff'], [.15, '#8fd0ff'], [.37, '#ffd9a0'], [.60, '#ff9a3c'], [.82, '#ff4f00'], [1, '#fff1d6']]
  .map(([t, h]) => [t, parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
function rampRGB(t) {
  t = clamp(t, 0, 1);
  for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) { const a = RAMP[i - 1], b = RAMP[i], k = (t - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)]; }
  return RAMP[RAMP.length - 1].slice(1);
}
const rampCSS = (t, a) => { const c = rampRGB(t).map(Math.round); return a == null ? `rgb(${c})` : `rgba(${c},${a})`; };
const tOfT = T => clamp((T - 15) / 1585, 0, 1);

/* ---------- seeded random ---------- */
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const SESSION_SEED = (() => { try { const v = sessionStorage.getItem('jet-f-seed'); if (v) return +v; const n = Math.floor(Math.random() * 1e9) + 1; sessionStorage.setItem('jet-f-seed', String(n)); return n; } catch (e) { return 12345; } })();

/* ---------- live region and tooltip ---------- */
const say = msg => { const l = $('#live'); if (!l) return; l.textContent = ''; setTimeout(() => { l.textContent = msg; }, 30); };
