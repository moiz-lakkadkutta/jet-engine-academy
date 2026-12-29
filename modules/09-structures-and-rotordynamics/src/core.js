/* ================================================================
   CORE: switches, utilities, storage, state, layout, chrome
   ================================================================ */
const W_ = window, D_ = document;
const SW = (() => {
  const o = {};
  const add = s => String(s || '').replace(/^[?#]/, '').split(/[&,;]/).forEach(p => {
    if (!p) return; let m = p.match(/^concept-(s\d+)$/i); if (m) { o.concept = m[1].toLowerCase(); return; }
    m = p.match(/^([a-z]+)(?:=(.*))?$/i); if (!m) return;
    o[m[1].toLowerCase()] = m[2] === undefined ? '1' : decodeURIComponent(m[2]);
  });
  try { add(location.hash); } catch (e) {}
  if (W_.__S_OPTS) Object.assign(o, W_.__S_OPTS);
  return o;
})();
const PROOF = SW.proof === '1' || !!W_.__S_PROOF;
const DEBUG = SW.debug === '1';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r) => (r || D_).querySelector(s);
const $$ = (s, r) => Array.from((r || D_).querySelectorAll(s));
const now = () => (W_.performance && performance.now) ? performance.now() : Date.now();
const errlog = [];
const safe = (name, f) => { try { return f(); } catch (e) { errlog.push(name + ': ' + (e && e.message)); try { console.warn('[S] ' + name, e); } catch (_) {} } };
const fmt = (v, d) => { if (!isFinite(v)) return v > 0 ? '∞' : '-'; d = d || 0; const s = Math.abs(v).toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (v < 0 ? '−' : '') + s.join('.'); };
const sig = (v, n) => { if (!isFinite(v)) return '∞'; if (v === 0) return '0'; const d = Math.max(0, (n || 3) - 1 - Math.floor(Math.log10(Math.abs(v)))); return fmt(v, Math.min(d, 4)); };
const sci = v => { if (!isFinite(v)) return '∞'; const e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e); return m.toFixed(1) + ' × 10' + supd(e); };
const supd = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || (c === '-' ? '⁻' : c)).join('');
function friendlyTime(sec) {
  if (!isFinite(sec) || sec > 3.15e7 * 1e4) return '> 10,000 years';
  if (sec < 90) return fmt(sec, 0) + ' seconds';
  if (sec < 5400) return fmt(sec / 60, sec < 600 ? 1 : 0) + ' minutes';
  if (sec < 86400 * 2) return fmt(sec / 3600, 1) + ' hours';
  if (sec < 86400 * 365 * 2) return fmt(sec / 86400, 0) + ' days';
  return fmt(sec / (86400 * 365), sec < 86400 * 365 * 100 ? 0 : 0) + ' years';
}

/* ---------- storage (guarded, in-memory fallback) ---------- */
let storageOK = true;
const MEM = {};
const store = {
  get(k) { if (!storageOK) return k in MEM ? MEM[k] : null; try { return localStorage.getItem(k); } catch (e) { storageOK = false; return k in MEM ? MEM[k] : null; } },
  set(k, v) { MEM[k] = String(v); if (!storageOK) return; try { localStorage.setItem(k, v); } catch (e) { storageOK = false; } },
  del(k) { delete MEM[k]; if (!storageOK) return; try { localStorage.removeItem(k); } catch (e) { storageOK = false; } }
};
try { localStorage.setItem('jet-mod-s-probe', '1'); localStorage.removeItem('jet-mod-s-probe'); } catch (e) { storageOK = false; }
const jget = (k, d) => { try { const v = JSON.parse(store.get(k)); return v == null ? d : v; } catch (e) { return d; } };
const learned = new Set();
jget('jet-mod-s-learned', []).forEach(id => C[id] && learned.add(id));
const SYNC_TREE = true;
function syncTree(id, on) {
  if (!SYNC_TREE) return;
  try { const a = jget('jet-tree-learned', []); const set = new Set(Array.isArray(a) ? a : []); if (on) set.add(id); else set.delete(id); store.set('jet-tree-learned', JSON.stringify([...set])); } catch (e) {}
}
try { const a = jget('jet-tree-learned', []); if (Array.isArray(a)) a.forEach(id => { if (/^s\d+$/.test(id) && C[id]) learned.add(id); }); } catch (e) {}
const treeLearned = () => { const a = jget('jet-tree-learned', []); return new Set(Array.isArray(a) ? a : []); };
const stepsReached = jget('jet-mod-s-steps', {});
const quizSave = jget('jet-mod-s-quiz', {});
const saveLearned = () => store.set('jet-mod-s-learned', JSON.stringify(ORDER.filter(id => learned.has(id))));
const profLevel = () => { const p = store.get('jet-tree-prof'); return p === 'new' ? 2 : p === 'research' || p === 'researcher' ? 5 : 4; };

/* ---------- state ---------- */
const RM0 = (() => { try { return W_.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
const S = {
  view: 'intro', concept: null, step: 0, sheet: null, speed: 0, speedV: 0, speedVel: 0,
  level: SW.level ? clamp(+SW.level, 1, 5) : (+store.get('jet-mod-s-level') || profLevel()),
  explode: false, motion: !(RM0 || SW.rm === '1'), rm: RM0 || SW.rm === '1', sound: store.get('jet-mod-s-sound') === '1', strobe: false, labels: true,
  tab: {}, unfold: {}, detent: 'half', theme: store.get('jet-mod-s-theme') || 'auto', webgl: false, mode: 'boot'
};
const APP = { t0: now(), last: now(), log: [], introT: 0, intro: null, liveT: 0, liveQ: null, dirty: true, frame: 0 };
const PRED = {};   // predictions: key -> chosen index
const ICONS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  chev: '<path d="M9.5 6l6 6-6 6"/>', chevL: '<path d="M14.5 6l-6 6 6 6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  explode: '<circle cx="7" cy="15.5" r="3.6"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="8.5" r="3.6"/>',
  label: '<path d="M4 6h10l5 6-5 6H4z"/><circle cx="8.5" cy="12" r="1.4"/>',
  strobe: '<circle cx="12" cy="12" r="8"/><path d="M12 4v4M12 16v4M4 12h4M16 12h4"/><circle cx="12" cy="12" r="1.6"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>', pause: '<path d="M9 5.5v13M15 5.5v13"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  theme: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
  controls: '<path d="M4 8h16M4 16h16"/><circle cx="9" cy="8" r="2.2"/><circle cx="15" cy="16" r="2.2"/>',
  tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', reset: '<path d="M5 12a7 7 0 1 0 2.2-5.1"/><path d="M5 4.5v4h4"/>',
  tree: '<path d="M12 21v-7M12 14l-5-4M12 14l5-4M7 10V6M17 10V6M12 9V4"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/>',
  route: '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h8a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h8"/>',
  bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'
};
const ico = (n, cls) => `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const paintIcons = root => $$('svg[data-i]', root).forEach(s => { s.innerHTML = ICONS[s.getAttribute('data-i')] || ''; s.setAttribute('aria-hidden', 'true'); });
const dotsHTML = l => `<span class="dots" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= l ? 'f' : ''}"></i>`).join('')}</span>`;
const lpill = (l, cls) => `<span class="${cls || 'lp'}">${dotsHTML(l)}${LVS[l]}</span>`;
const pic = n => `<svg viewBox="0 0 96 96" aria-hidden="true">${PICS[n] || ''}</svg>`;

/* ---------- equations ---------- */
const FNW = new Set(['sin', 'cos', 'exp', 'log', 'ln', 'atan2', 'max', 'min', 'arccos', 'rpm', 'MPa', 'mm', 'Hz', 'kN', 'MW', 'kW', 'kg', 'mean', 'Ti', 'IN718']);
function eqParse(s) {
  let i = 0, out = '';
  const grp = () => { if (s[i] === '{') { let d = 1, j = i + 1; while (j < s.length && d) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; } const inner = s.slice(i + 1, j - 1); i = j; return eqParse(inner); } const c = s[i++]; return eqParse(c); };
  while (i < s.length) {
    const c = s[i];
    if (c === '~') { const k = s[i + 1]; i += 2; if (k === 'f') { const a = grp(), b = grp(); out += `<span class="fr"><span>${a}</span><span>${b}</span></span>`; } else if (k === 'r') { out += `<span class="sq">√<span>${grp()}</span></span>`; } else if (k === 't') { let d = 1, j = i + 1; while (j < s.length && d) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; } out += `<span class="t">${s.slice(i + 1, j - 1)}</span>`; i = j; } continue; }
    if (c === '^') { i++; out += `<sup>${grp()}</sup>`; continue; }
    if (c === '_') { i++; out += `<sub>${grp()}</sub>`; continue; }
    if (/[A-Za-zα-ωΑ-Ωṁẍẋṙr̈]/.test(c)) { let j = i; while (j < s.length && /[A-Za-zα-ωΑ-Ωṁẍẋṙ̈]/.test(s[j])) j++; const w = s.slice(i, j); i = j; if (FNW.has(w)) out += `<span class="fn">${w}</span>`; else if (w.length > 2 && /^[a-z]+$/.test(w)) out += `<span class="t">${w}</span>`; else { const t = SYM[w] || SYM[w[0]] || ''; out += `<span class="v" data-s="${esc(w)}" title="${esc(t)}">${w}</span>`; } continue; }
    if (/[0-9.,]/.test(c) && /[0-9]/.test(s.slice(i, i + 2).replace(/[.,]/, ''))) { let j = i; while (j < s.length && /[0-9.,]/.test(s[j])) j++; if (/[.,]$/.test(s.slice(i, j))) j--; out += `<span class="n">${s.slice(i, j)}</span>`; i = j; continue; }
    if (/[=+−×·<>≤≈∝→⇒∈]/.test(c)) { out += `<span class="op">${c}</span>`; i++; continue; }
    if (c === ' ') { out += ' '; i++; continue; }
    out += esc(c); i++;
  }
  return out;
}
const eq = s => `<div class="eqb"><span class="eq">${eqParse(s)}</span></div>`;

/* ---------- layout ---------- */
const LAY = { W: 800, H: 600, cls: 'pane', safe: { x: 0, y: 0, w: 800, h: 600 }, sheetH: 420 };
const app = () => $('#app');
function scopeStep() { const k = S.concept && K[S.concept]; return S.view === 'lesson' && !S.sheet && (S.step === 4 || (S.step === 1 && !!(k && k.feelScope))); }
function computeLayout() {
  const a = app(); const W = a.clientWidth || W_.innerWidth || 800, H = a.clientHeight || W_.innerHeight || 600;
  LAY.W = W; LAY.H = H;
  const lp = W >= 600 && H < 480 && W / H > 1.4;
  let cls = W < 600 || lp ? 'phone' : W < 1100 ? 'pane' : 'wide';
  LAY.cls = cls; LAY.lp = lp; LAY.short = H < 520; LAY.narrow = cls === 'pane' && W < 760; LAY.land = cls === 'pane' && W >= 860 && W / H >= 1.25; a.classList.toggle('land', LAY.land); a.classList.toggle('lph', lp);
  ['phone', 'pane', 'wide'].forEach(c => a.classList.toggle(c, cls === c));
  a.classList.toggle('short', LAY.short); a.classList.toggle('narrow', LAY.narrow); a.classList.toggle('lesson', S.view === 'lesson');
  const ss = scopeStep(); LAY.dock = ss && ((cls === 'wide' && W < 1480) || LAY.land); LAY.band = ss && cls === 'pane' && !LAY.land;
  a.classList.toggle('dock', LAY.dock); a.classList.toggle('band', LAY.band);
  const half = S.view === 'lesson' ? (ss ? .515 : .46) : .52;
  const det = S.view === 'intro' ? 0 : S.detent === 'peek' ? 132 : S.detent === 'full' ? Math.round(H * .92) : Math.round(H * half);
  LAY.sheetH = det; a.style.setProperty('--sheetH', det + 'px');
  placeScope();
  a.classList.toggle('tight', cls !== 'phone' && W < 1480); a.classList.toggle('tighter', cls !== 'phone' && W < 1000);
  if (LAY.dock) { const sb = scopeEl().getBoundingClientRect().bottom || 400; a.style.setProperty('--dockT', Math.round(sb + 10) + 'px'); }
  computeSafe();
  if (typeof Lever !== 'undefined') { Lever.draw(); Lever.drawBands(); }
  if (scopeEl().classList.contains('on') && typeof Scope !== 'undefined') Scope.redraw();
}
function bestSafe(a, b) {
  if (!(b.h > 100 && b.w > 100)) return a; const P = (typeof POSE2 !== 'undefined' && S.concept && POSE2[C[S.concept].pose]) || [0, 0, 0, 3, 3];
  const sc = r => Math.min(r.w / P[3], r.h / P[4]); return sc(b) > sc(a) * 1.08 ? b : a;
}
function computeSafe() {
  const W = LAY.W, H = LAY.H, c = LAY.cls, sc = scopeStep();
  let s;
  if (LAY.dock) {
    const rx = c === 'wide' ? 104 : 96, x = c === 'wide' ? 24 : 16, y0 = c === 'wide' ? 72 : 64, bot = H - 16 - 92 - 12;
    const hd = $('#cardhd'), hb = hd ? hd.getBoundingClientRect().bottom + 8 : y0; const right = W - rx - 400 - 24;
    s = { x, y: bot - hb >= 420 ? hb : y0, w: right - x, h: 0 }; s.h = bot - s.y;
  } else if (LAY.band) {
    const r = $('#cap').getBoundingClientRect(); s = { x: 16, y: 60, w: W - 96 - 16, h: Math.max(120, (r.top || H * .5) - 8 - 60) };
  } else if (c === 'wide') {
    const left = S.sheet || S.view === 'intro' ? 24 : 448, right = S.sheet ? W - Math.min(560, W * .46) - 16 : sc ? W - 104 - 456 : W - 104;
    s = { x: left, y: 72, w: Math.max(160, right - left), h: H - 72 - 92 - 32 - 8 };
    if (sc) { const sb = scopeEl().getBoundingClientRect().bottom || 0; s = bestSafe(s, { x: left, y: sb + 8, w: W - 104 - left, h: H - 92 - 32 - 8 - sb - 8 }); }
    if (S.view === 'intro') s = { x: 24, y: 64, w: W - 48 - 96, h: H - 64 - 120 };
  } else if (c === 'pane') {
    const cap = $('#cap'); let top = H - 92 - 26 - 230; if (cap && S.view !== 'intro') { const r = cap.getBoundingClientRect(); if (r.height) top = r.top; }
    if (S.sheet) top = H * .38; if (S.view === 'intro') top = H - 140;
    s = { x: 16, y: 60, w: W - 100 - 16, h: Math.max(120, top - 60 - 8) };
    if (LAY.land && !S.sheet && S.view !== 'intro' && cap) { const r = cap.getBoundingClientRect(); s = bestSafe(s, { x: r.right + 12, y: 60, w: W - 100 - r.right - 12, h: H - 92 - 26 - 60 }); }
  } else if (LAY.lp) {
    s = S.view === 'intro' ? { x: 8, y: 48, w: W - 16, h: H - 48 - 120 } : { x: 8, y: 52, w: Math.round(W * .45) - 16, h: H - 52 - 56 - 8 };
  } else {
    const les = S.view === 'lesson', top = S.view === 'intro' ? 52 : les ? 52 : 100, bottom = S.view === 'intro' ? H - 150 : H - LAY.sheetH - 52 - 2;
    s = { x: 8, y: top, w: W - 16, h: Math.max(110, bottom - top) };
  }
  LAY.safe = s;
  const a = app(); a.style.setProperty('--sx', ((s.x + s.w / 2) / W * 100) + '%'); a.style.setProperty('--sy', ((s.y + s.h / 2) / H * 100) + '%');
  if (DEBUG) Object.assign($('#dbgsafe').style, { left: s.x + 'px', top: s.y + 'px', width: s.w + 'px', height: s.h + 'px' });
  placeTag();
  RIG.layout && RIG.layout();
  return s;
}
const insetSafe = s => { const m = Math.min(24, s.w * .06, s.h * .06); return { x: s.x + m, y: s.y + m, w: s.w - 2 * m, h: s.h - 2 * m }; };
function placeTag() { const t = $('#tag'), s = LAY.safe; if (!t) return; t.style.left = (s.x + 8) + 'px'; t.style.top = (s.y + s.h - 34) + 'px'; }

/* ---------- live region ---------- */
function announce(txt) { APP.liveQ = txt; }
function flushLive(t) { if (APP.liveQ && t - APP.liveT > 800) { $('#live').textContent = APP.liveQ; APP.liveQ = null; APP.liveT = t; } }

/* ---------- sound (off by default, gesture only) ---------- */
const SND = { ctx: null, hum: null };
function audio() { if (!S.sound) return null; try { if (!SND.ctx) SND.ctx = new (W_.AudioContext || W_.webkitAudioContext)(); if (SND.ctx.state === 'suspended') SND.ctx.resume(); return SND.ctx; } catch (e) { return null; } }
function sndTap(freqs) { const a = audio(); if (!a) return; const t = a.currentTime; freqs.forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.18 / (i + 1), t); g.gain.exponentialRampToValueAtTime(.0001, t + 1.6 - i * .4); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 1.7); }); }
function sndTick() { const a = audio(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.frequency.value = 1800; g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.0001, t + .06); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .08); }
function sndHum(level) {
  if (!S.sound || !level) { if (SND.hum) { try { SND.hum.g.gain.value = 0; } catch (e) {} } return; }
  const a = audio(); if (!a) return;
  if (!SND.hum) { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = 66; g.gain.value = 0; o.connect(g).connect(a.destination); o.start(); SND.hum = { o, g }; }
  SND.hum.g.gain.value = clamp(level, 0, 1) * .12;
}

/* ---------- lever ---------- */
const Lever = {
  fns: [], bandsL: [], max: 1.1,
  get rpm100() { return K[S.concept] && K[S.concept].rpm100 ? K[S.concept].rpm100() : (S.concept ? C[S.concept].rpm100 : 2400); },
  set(pct, instant) { const v = clamp(pct / 100, 0, this.max); S.speed = Math.abs(v - 1) < .015 ? 1 : v; if (instant || S.rm) { S.speedV = S.speed; S.speedVel = 0; } this.draw(); APP.lastLever = now(); },
  onChange(fn) { this.fns.push(fn); },
  bands(list) { this.bandsL = list || []; this.drawBands(); },
  pct() { return S.speedV * 100; },
  rpm() { return S.speedV * this.rpm100; },
  draw() {
    const tr = $('#lvTr'); if (!tr) return;
    const v = S.speedV / 1.1, ph = LAY.cls === 'phone';
    const knob = $('#lvKnob'), fill = $('#lvFill');
    if (ph) { const w = tr.clientWidth - 32; knob.style.left = (16 + v * w) + 'px'; knob.style.top = ''; fill.style.width = (v * 100) + '%'; fill.style.height = ''; }
    else { const h = tr.clientHeight - 24; knob.style.top = (12 + (1 - v) * h) + 'px'; knob.style.left = ''; fill.style.height = (v * 100) + '%'; fill.style.width = ''; }
    const pct = Math.round(S.speedV * 100), rpm = Math.round(S.speedV * this.rpm100);
    $('#lvRo').innerHTML = `<b>${pct}%</b><span>${fmt(rpm)} rpm</span>`;
    tr.setAttribute('aria-valuenow', Math.round(S.speed * 100)); tr.setAttribute('aria-valuetext', `${Math.round(S.speed * 100)} percent, ${fmt(Math.round(S.speed * this.rpm100))} rpm`);
  },
  drawBands() {
    const tr = $('#lvTr'); if (!tr) return; const ph = LAY.cls === 'phone';
    const notch = $('#lvNotch'), over = $('#lvOver'), r100 = this.rpm100;
    const max = S.view === 'intro' ? 1 : 1.1;
    this.max = max;
    if (ph) { const w = tr.clientWidth - 32; notch.style.left = (16 + w / 1.1) + 'px'; notch.style.top = ''; over.style.left = (16 + w / 1.1) + 'px'; over.style.width = (w * .1 / 1.1) + 'px'; over.style.height = ''; }
    else { const h = tr.clientHeight - 24; notch.style.top = (12 + h * (.1 / 1.1)) + 'px'; notch.style.left = ''; over.style.height = (h * .1 / 1.1) + 'px'; over.style.top = '12px'; over.style.width = ''; }
    over.style.display = max > 1 ? '' : 'none';
    $('#lvBands').innerHTML = this.bandsL.map(b => {
      const f0 = b.from / r100 / 1.1, f1 = b.to / r100 / 1.1, col = b.tone === 'hot' ? '#ff5a3c' : b.tone === 'cold' ? '#3f9cff' : '#ffb14a';
      if (ph) { const w = tr.clientWidth - 32; return `<i class="lv-band" style="left:${16 + f0 * w}px;width:${Math.max(4, (f1 - f0) * w)}px;background:${col}"></i>`; }
      const h = tr.clientHeight - 24; return `<i class="lv-band" style="top:${12 + (1 - f1) * h}px;height:${Math.max(4, (f1 - f0) * h)}px;background:${col}"></i><span class="lv-bl" style="top:${12 + (1 - (f0 + f1) / 2) * h}px">${esc(b.label)}</span>`;
    }).join('');
  },
  bind() {
    const tr = $('#lvTr'); let drag = false;
    const at = e => { const r = tr.getBoundingClientRect(); const f = LAY.cls === 'phone' ? (e.clientX - r.left - 16) / (r.width - 32) : 1 - (e.clientY - r.top - 12) / (r.height - 24); return clamp(f, 0, 1) * 110; };
    tr.addEventListener('pointerdown', e => { drag = true; try { tr.setPointerCapture(e.pointerId); } catch (_) {} this.user(at(e)); e.preventDefault(); });
    tr.addEventListener('pointermove', e => { if (drag) this.user(at(e)); });
    const up = () => { drag = false; }; tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
    tr.addEventListener('keydown', e => {
      const k = e.key; let v = S.speed * 100;
      if (k === 'ArrowUp' || k === 'ArrowRight') v += 1; else if (k === 'ArrowDown' || k === 'ArrowLeft') v -= 1; else if (k === 'PageUp') v += 10; else if (k === 'PageDown') v -= 10; else if (k === 'Home') v = 0; else if (k === 'End') v = 100; else return;
      e.preventDefault(); e.stopPropagation(); this.user(v, true);
    });
    tr.addEventListener('focus', () => $('#lever').classList.add('kf')); tr.addEventListener('blur', () => $('#lever').classList.remove('kf'));
  },
  user(v, exact) {
    if (!exact && Math.abs(v - 100) < 2.5) v = 100;
    APP.userLever = now(); hideHint();
    this.set(v);
    this.fns.forEach(f => safe('lever', () => f(v)));
  }
};
function hideHint() { if ($('#lvHint').classList.contains('on')) { $('#lvHint').classList.remove('on'); store.set('jet-mod-s-hint', '1'); } }
function springSpeed(dt) {
  if (S.rm || dt <= 0) { S.speedV = S.speed; return; }
  const w = 6, x = S.speedV - S.speed; // critically damped
  const a = -w * w * x - 2 * w * S.speedVel; S.speedVel += a * dt; S.speedV += S.speedVel * dt;
  if (Math.abs(S.speedV - S.speed) < 1e-4 && Math.abs(S.speedVel) < 1e-3) { S.speedV = S.speed; S.speedVel = 0; }
}

/* ---------- top bar, chapters, rail ---------- */
function renderChapters() {
  const cur = S.concept ? CHOF[S.concept] : -1;
  const h = CHAPTERS.map((ch, i) => { const done = ch.ids.every(id => learned.has(id)); return `<button class="cp" type="button" data-ch="${i}" aria-current="${i === cur}"><span>${esc(ch.name)}</span>${done ? '<i class="d" aria-label="done"></i>' : ''}</button>`; }).join('');
  $('#chap').innerHTML = h; $('#chips').innerHTML = h;
}
const RAILX = {};
function renderRail() {
  const rail = $('#rail'); const w = rail.clientWidth || 800;
  const gap = 34, nn = ORDER.length, segs = CHAPTERS.length, pad = 26;
  const step = (w - 2 * pad - gap * (segs - 1)) / (nn - CHAPTERS.length);
  let x = pad, out = '', lines = '';
  CHAPTERS.forEach((ch, ci) => {
    const x0 = x;
    ch.ids.forEach((id, j) => { RAILX[id] = x; if (j < ch.ids.length - 1) x += step; });
    const x1 = x; lines += `<path class="rl" d="M${x0},44H${x1}"/>`;
    const lab = LAY.cls === 'pane' && w < 820 ? ch.name.split(' ')[0] : ch.name;
    out += `<span class="rcap${ci === CHOF[S.concept] ? ' cur' : ''}" style="left:${(x0 + x1) / 2}px">${esc(lab)}</span>`;
    x += gap;
  });
  let runL = 0;
  ORDER.forEach(id => {
    const c = C[id], cur = S.concept === id, above = c.l > S.level, tag = above && c.l !== runL; runL = above ? c.l : 0;
    out += `<button class="rn${learned.has(id) ? ' ok' : ''}${above ? ' dim' : ''}" type="button" data-go="${id}" style="left:${RAILX[id]}px" ${cur ? 'aria-current="step"' : ''} aria-label="${esc(c.name)}${learned.has(id) ? ', learned' : ''}${above ? ', ' + LVN[c.l] + ' level' : ''}"><i></i>${tag ? `<span class="tg2">${['', '', '', 'Adv', 'Grad', 'PhD'][c.l]}</span>` : ''}</button>`;
  });
  if (S.concept) out += `<span class="rlab" style="left:${clamp(RAILX[S.concept], 80, w - 80)}px">${esc(C[S.concept].name)}</span>`;
  rail.innerHTML = `<svg aria-hidden="true">${lines}</svg>` + out;
}
function updateProgress() {
  const n = learned.size, c = 2 * Math.PI * 9.5;
  $('#progBtn .vl').setAttribute('stroke-dashoffset', (c * (1 - n / 13)).toFixed(2));
  $('#cnt').textContent = `${n} / 13`;
  $('#progBtn').setAttribute('aria-label', `${n} of 13 learned. Open the route`);
}

/* ---------- next up ---------- */
function nextUp() {
  const un = ORDER.filter(id => !learned.has(id));
  const inl = un.filter(id => C[id].l <= S.level);
  if (inl.length) return { id: inl[0] };
  if (un.length) return { id: un[0], beyond: true };
  return null;
}

/* ---------- caption card ---------- */
const CARD = { key: null };
const SHORT = { s1: 'Centrifugal stress', s2: 'Finite elements', s3: 'Fatigue', s5: 'Blade vibration', s7: 'Bearings', s8: 'Oil system', s9: 'Gearboxes', s4: 'Creep', s11: 'Fracture', s6: 'Rotordynamics', s10: 'Containment', s12: 'Probabilistic lifing', s13: 'Mistuning' };
const shortName = id => SHORT[id] || C[id].name;
function stepperHTML(c) {
  const dots = STEPS.map((st, k) => { const l = STEPLEVEL(c, k); const reached = (stepsReached[c.id] || 0) >= k && k < S.step || (stepsReached[c.id] || 0) > k, cur = k === S.step; return `<button class="st${l > S.level ? ' above' : ''}${cur ? ' cur' : ''}${reached && !cur ? ' ok' : ''}" role="tab" type="button" data-step="${k}" aria-selected="${cur}" aria-label="${st.name}${l > S.level ? ', ' + LVS[l] + ' level' : ''}" title="${st.name} · ${LVS[l]}">${reached && !cur ? ico('tick', 'tk') : '<i></i>'}</button>`; }).join('');
  return `<div class="steps" role="tablist" aria-label="Steps">${dots}<span class="stn"><b>${STEPS[S.step].name}</b> ${S.step + 1} of 7</span></div>`;
}
function cardHeader() {
  if (S.view !== 'lesson') return '';
  const c = C[S.concept], i = ORDER.indexOf(S.concept), pv = ORDER[i - 1], nx = ORDER[i + 1];
  return `<div class="grab" id="grab" aria-hidden="true"><i></i></div>
  <div class="cstrip"><button class="nv" type="button" data-go="${pv || ''}" ${pv ? '' : 'disabled'} aria-label="Previous concept">${ico('chevL')}</button><span class="cur"><small>${esc(CHAPTERS[c.ch].name)} · ${i + 1} of 13</small><b>${esc(c.name.length <= 26 ? c.name : shortName(c.id))}</b></span><button class="nv" type="button" data-go="${nx || ''}" ${nx ? '' : 'disabled'} aria-label="Next concept">${ico('chev')}</button></div>
  <div class="eyebrow"><span>${esc(CHAPTERS[c.ch].name)} · ${i + 1} of 13</span><span class="sp"></span>${lpill(c.l)}</div>
  <h2 class="ttl" id="ttl" tabindex="-1">${esc(c.name)}</h2>
  ${stepperHTML(c)}`;
}
function homeHTML() {
  const nu = nextUp();
  let nucard = '';
  if (nu) { const c = C[nu.id]; const cont = S.lastC && !learned.has(S.lastC) ? S.lastC : null; const id = cont || nu.id, cc = C[id];
    nucard = `${nu.beyond && !cont ? `<p class="p">You have finished everything at your level. Ready for the ${c.l === 5 ? 'PhD' : 'graduate'} stops?</p>` : ''}<div class="k">${cont ? 'Continue' : 'Next up'}</div><button class="nextup" type="button" data-go="${id}"><span class="mt">${lpill(cc.l)}<span>about ${cc.time} min</span></span><span class="n">${esc(cc.name)}</span><span class="a">${esc(cc.every)}</span></button>`;
  } else nucard = `<p class="p">All 13 learned. The research view of every stop is still open, and the exercises go further.</p>`;
  return `<div class="home"><div class="eyebrow" style="display:flex"><span>Module 9 · Structures and rotordynamics</span></div>
  <h2 class="ttl" id="ttl" tabindex="-1">Holding it together</h2>
  <p class="p">A washing machine on spin, at 10,000 rpm, for 30 years. Here is how engineers keep it in one piece.</p>
  ${nucard}
  <div class="k">or try</div><div class="ortry"><button class="btn-o" type="button" data-pick="s1">Burst a disc</button><button class="btn-o" type="button" data-pick="s6">Whirl a shaft</button><button class="btn-o" type="button" data-pick="s10">Let a blade go</button></div>
  <p class="mini">Drag the speed lever: the pull on one blade goes with speed squared. Tap any part of the rig to jump to its idea.</p></div>`;
}
function homeFoot() {
  const nu = nextUp(); const id = nu ? (S.lastC && !learned.has(S.lastC) ? S.lastC : nu.id) : 's1';
  return `<div class="ftrow"><button class="btn-p" type="button" data-go="${id}">${S.lastC && !learned.has(S.lastC) ? 'Continue' : learned.size ? 'Continue' : 'Start'}${ico('chev')}</button><button class="btn-o" type="button" id="routeBtn2">${ico('route')}Route</button></div>`;
}
function primaryLabel() { const s = S.step; if (s < 6) return STEPS[s].btn; if (!learned.has(S.concept)) return 'Mark as learned'; const nx = ORDER[ORDER.indexOf(S.concept) + 1]; return nx ? 'Next: ' + shortName(nx) : 'Back to the route'; }
function cardFoot() {
  const c = C[S.concept], i = ORDER.indexOf(S.concept), pv = ORDER[i - 1], nx = ORDER[i + 1], L = learned.has(c.id);
  const mk = S.step === 6 && L ? `<button class="mk" type="button" id="mkBtn" aria-pressed="true" title="Tap to unmark">${ico('tick')}Learned</button>` : '';
  return `<div class="ftrow"><button class="btn-p${S.step === 6 && L ? ' done' : ''}" type="button" id="primary">${esc(primaryLabel())}${ico('chev')}</button></div>
  <div class="ftsub${mk ? ' w3' : ''}"><button class="nv" type="button" ${pv ? `data-go="${pv}"` : 'data-sheet="route"'} aria-label="${pv ? 'Previous: ' + esc(C[pv].name) : 'Open the route'}">${ico('chevL')}<span>${pv ? esc(shortName(pv)) : 'Route'}</span></button>${mk}<button class="nv nx" type="button" ${nx ? `data-go="${nx}"` : 'data-sheet="route"'} aria-label="${nx ? 'Next: ' + esc(C[nx].name) : 'Open the route'}"><span>${nx ? esc(shortName(nx)) : 'Route'}</span>${ico('chev')}</button></div>`;
}
/* storage off: everything works for this visit; one dismissible line at the top of the lesson card (DESIGN.md) */
let stoffGone = false;
const stoffHTML = () => storageOK || stoffGone ? '' : `<div class="stoff" role="status"><span>Your progress can't be saved in this browser, so it lasts until you close this page.</span><button type="button" class="stoffX" aria-label="Dismiss">${ico('close')}</button></div>`;
function renderCard(force) {
  const key = S.view + ':' + S.concept + ':' + S.level + ':' + learned.has(S.concept);
  const cap = $('#cap');
  if (force || key !== CARD.key) {
    CARD.key = key;
    { const sc = scopeEl(); if (sc && cap.contains(sc)) app().insertBefore(sc, $('#lever')); }
    if (S.view === 'lesson') cap.innerHTML = `<div class="cardhd" id="cardhd">${cardHeader()}</div><div class="cardlo" id="cardlo"><div class="cardbody" id="cbody">${stoffHTML()}<div class="cb-in" id="cbin"></div></div><div class="cardft" id="cardft">${cardFoot()}</div></div>`;
    else cap.innerHTML = `<div class="cardhd" id="cardhd"><div class="grab" id="grab" aria-hidden="true"><i></i></div></div><div class="cardlo" id="cardlo"><div class="cardbody" id="cbody">${stoffHTML()}<div class="cb-in" id="cbin">${homeHTML()}</div></div><div class="cardft" id="cardft">${homeFoot()}</div></div>`;
    bindGrab();
    const sx = $('.stoffX', cap); if (sx) sx.addEventListener('click', () => { stoffGone = true; const n = sx.parentNode; n.parentNode.removeChild(n); const f = $('#cardhd button, #cbin button', cap); if (f) f.focus(); });
  }
  if (S.view === 'lesson') { renderBody(); centerStep(); }
}
function renderHeadSteps() { const h = $('#cardhd'); if (!h || S.view !== 'lesson') return; h.innerHTML = cardHeader(); bindGrab(); centerStep(); }
function centerStep() {}
function renderFoot() { const f = $('#cardft'); if (f && S.view === 'lesson') { f.classList.remove('nz'); f.innerHTML = cardFoot(); } }
function foldHTML(l, key) { return `<div class="folded"><p>This part is at ${LVN[l]} level, above your filter.</p><button class="btn-o" type="button" data-unfold="${key}">Show the ${LVS[l]} view</button></div>`; }
function buildsOn(c) {
  const tl = treeLearned();
  const ext = c.needs.filter(n => EXT[n]), inn = c.needs.filter(n => C[n]);
  const unl = ORDER.filter(id => C[id].needs.includes(c.id));
  let h = `<div class="bo"><span>Builds on</span>${c.needs.map(n => EXT[n] ? `<a href="../../knowledge-tree/index.html#concept-${n}" class="${tl.has(n) ? 'ok' : ''}">${tl.has(n) ? ico('tick') : ''}${esc(EXT[n][0])}</a>` : `<a href="#concept=${n}" data-go="${n}" class="${learned.has(n) ? 'ok' : ''}">${learned.has(n) ? ico('tick') : ''}${esc(C[n].name)}</a>`).join('')}</div>`;
  const miss = ext.filter(n => !tl.has(n));
  if (miss.length) h += miss.map(n => `<p class="refr">${esc(EXT[n][1])}</p>`).join('');
  if (unl.length) h += `<div class="bo"><span>Unlocks</span>${unl.map(n => `<a href="#concept=${n}" data-go="${n}">${esc(C[n].name)}</a>`).join('')}</div>`;
  h += `<div class="bo"><a href="../../knowledge-tree/index.html#concept-${c.id}">${ico('tree')}Open in the knowledge tree</a></div>`;
  return h;
}
const PREDOPEN = {}, PREDQ = {};
function predHTML(key, q, opts, ans, label) {
  PREDQ[key] = [q, opts, ans, label]; const ch = PRED[key], col = ch != null && !/:hook$/.test(key) && !PREDOPEN[key];
  const mark = i => ch === i && ans != null && !/:hook$/.test(key) ? (i === ans ? ' right' : ' wrong') : '';
  return `<div class="pred${col ? ' col' : ''}" data-pred="${key}"><button class="pc" type="button" aria-expanded="false">${ch != null ? `<span>You said: <b>${opts[ch]}</b>. ${K[S.concept] && K[S.concept].done[key] ? 'See how it came out' : 'Now test it'}</span>` : ''}${ico('chev')}</button><p class="ql">${esc(label || 'What do you think?')}</p><p class="q">${q}</p><div class="opts">${opts.map((o, i) => `<button class="opt${mark(i)}" type="button" data-p="${i}" aria-pressed="${ch === i}">${o}</button>`).join('')}</div><div class="pv" id="pv-${key}">${ch != null ? predVerdict(key) : ''}</div></div>`;
}
const PREDV = {};
function predVerdict(key) { return PREDV[key] ? PREDV[key](PRED[key]) : ''; }
function renderBody(dir) {
  const c = C[S.concept], k = K[c.id] || {}, st = S.step, l = STEPLEVEL(c, st), ukey = c.id + ':' + st;
  const body = $('#cbin'); if (!body) return;
  let h = '';
  if (l > S.level && !S.unfold[ukey] && st !== 4 && st !== 6) h = foldHTML(l, ukey);
  else if (st === 0) {
    PREDV[c.id + ':hook'] = i => { const H = c.hook; if (H.later) return `<p class="verdict">You guessed <b>${H.opts[i]}</b>. Hold that thought: you will test it in Try it.</p>`; return `<p class="verdict">${i === H.ans ? 'Yes.' : `You guessed <b>${H.opts[i]}</b>.`}</p><span class="pq">${H.reveal}</span>`; };
    h = `<div class="hk">${pic(c.hook.pic)}<p>${c.hook.text}</p></div>${predHTML(c.id + ':hook', c.hook.q, c.hook.opts, c.hook.ans)}`;
  } else if (st === 1) {
    h = `<p class="p">${c.feel.text}</p>${k.feelHTML ? k.feelHTML() : ''}${c.feel.aside ? `<p class="aside">${c.feel.aside}</p>` : ''}`;
  } else if (st === 2) {
    const E = c.engine;
    h = `<ol class="callouts">${E.callouts.map((t, i) => `<li data-co="${i}">${t}</li>`).join('')}</ol>${E.surprise ? `<span class="pq">${E.surprise}</span>` : ''}<details class="more facts-d"><summary>Real engine facts · ${E.facts.length}</summary><div class="facts">${E.facts.map(f => `<div class="fact">${f}</div>`).join('')}</div><p class="src">Sources: ${E.src}</p></details>${k.engineHTML ? k.engineHTML() : ''}<div class="btnrow"><button class="btn-o" type="button" id="xpl3" aria-pressed="${S.explode}">${ico('explode')}${S.explode ? 'Put it back together' : 'Explode the rig'}</button></div>${buildsOn(c)}`;
  } else if (st === 3) {
    h = `<p class="p">The maths is on the sheet: ${c.maths.steps.length} steps, each in words first, then a worked example with real engine numbers.</p><div class="btnrow"><button class="btn-o" type="button" data-sheet="maths">${ico('book')}Open the maths</button></div>`;
  } else if (st === 4) {
    h = k.tryHTML ? k.tryHTML() : '';
    if (TRYFOOT[c.id]) h += `<div class="diy"><b>Do it for real</b>${esc(TRYFOOT[c.id])}: a kitchen-table version of this, with safety notes, is in <a class="lnk" href="exercises/kitchen-table.md" target="_blank" rel="noopener">kitchen-table.md</a>.</div>`;
  } else if (st === 5) {
    h = `<p class="p">The research view: ${c.deeper.secs.map(s => s[0].toLowerCase()).slice(0, 3).join('; ')}; and a reading list.</p><div class="btnrow"><button class="btn-o" type="button" data-sheet="deeper">${ico('book')}Open Go deeper</button></div>`;
  } else if (st === 6) {
    const qs = quizSave[c.id] || [], sc = qs.filter(x => x === 1).length;
    h = `<p class="p">Four questions, each tagged with its level. ${qs.length ? `So far: ${sc} of 4 right first time.` : 'Retries are allowed; only first tries count.'}</p><div class="btnrow"><button class="btn-o" type="button" data-sheet="check">${ico('tick')}Open the quiz</button></div>${quizPassed(c.id) && !learned.has(c.id) ? '<p class="p"><b>You have earned this one.</b></p>' : ''}`;
  }
  const swap = () => { const scp = scopeEl(); if (scp && body.contains(scp)) app().insertBefore(scp, $('#lever')); body.innerHTML = h; placeScope(); paintIcons(body); bindBody(body); if (st === 4 || st === 1 || st === 2) safe('bind', () => k.bind && k.bind(st, body)); body.classList.remove('out'); };
  if (dir && !S.rm) { body.classList.add('out'); setTimeout(swap, 130); } else swap();
  $('#cbody') && ($('#cbody').scrollTop = 0);
}
function bindBody(root) { $$('.pred', root).forEach(bindPred); }
function bindPred(p) {
  const key = p.getAttribute('data-pred');
  $('.pc', p).addEventListener('click', () => { PREDOPEN[key] = 1; p.classList.remove('col'); placeScope(); });
  $$('.opt', p).forEach(b => b.addEventListener('click', () => {
    const i = +b.getAttribute('data-p'); PRED[key] = i; PREDOPEN[key] = 0;
    const k = K[S.concept]; if (k && k.onPredict) k.onPredict(key, i);
    const Q = PREDQ[key], n = D_.createElement('div'); n.innerHTML = predHTML(key, Q[0], Q[1], Q[2], Q[3]); const np = n.firstChild; np.classList.remove('col'); p.replaceWith(np); bindPred(np);
    if (S.step === 4) setTimeout(() => { if (PRED[key] === i && !PREDOPEN[key] && np.isConnected) { np.classList.add('col'); placeScope(); } }, S.rm ? 0 : 1600);
  }));
}
/* ---------- navigation ---------- */
function setHash() { try { const h = S.view === 'lesson' ? `#concept=${S.concept}&step=${STEPS[S.step].id}` + (S.sheet === 'route' ? '&sheet=route' : '') : S.sheet === 'route' ? '#sheet=route' : ''; history.replaceState(null, '', h || location.pathname + location.search); } catch (e) {} }
function record() { APP.log.push(S.view + (S.concept ? ':' + S.concept + ':' + S.step : '') + (S.sheet ? '/' + S.sheet : '')); }
function openConcept(id, step, o) {
  o = o || {}; if (!C[id]) return;
  if (S.view === 'intro') endIntro(true);
  const changed = S.concept !== id || S.view !== 'lesson';
  if (changed && S.concept && K[S.concept] && K[S.concept].leave) safe('leave', () => K[S.concept].leave());
  S.view = 'lesson'; S.concept = id; S.lastC = id; store.set('jet-mod-s-last', id);
  if (changed) { S.explode = false; syncToggles(); if (S.detent === 'peek') S.detent = 'half'; }
  if (changed) { const k = K[id]; if (k && k.enter) safe('enter', () => k.enter()); }
  app().classList.remove('home'); $('#pull').classList.remove('on'); hideHint();
  setStep(step == null ? 0 : step, { changed, fromNav: true, keepSheet: o.keepSheet });
  renderChapters(); renderRail();
  if (changed) { Lever.bands(C[id].bands || (K[id] && K[id].bands && K[id].bands()) || []); }
}
function setStep(st, o) {
  o = o || {}; st = clamp(st, 0, 6);
  const c = C[S.concept], prev = S.step, k = K[c.id] || {};
  if (!o.changed && prev === 4 && st !== 4 && k.tryLeave) safe('tryLeave', () => k.tryLeave());
  S.step = st;
  stepsReached[c.id] = Math.max(stepsReached[c.id] || 0, st); store.set('jet-mod-s-steps', JSON.stringify(stepsReached));
  const wantSheet = st === 3 ? 'maths' : st === 5 ? 'deeper' : st === 6 ? 'check' : null;
  const l = STEPLEVEL(c, st);
  if (wantSheet && (l <= S.level || S.unfold[c.id + ':' + st] || st === 6)) openSheet(wantSheet, true); else if (S.sheet && S.sheet !== 'route') closeSheet(true);
  else if (S.sheet === 'route') closeSheet(true);
  app().classList.toggle('trying', st === 4);
  if (o.changed) renderCard(true); else { renderHeadSteps(); renderBody(st > prev ? 1 : -1); renderFoot(); }
  if (st === 4 && k.tryEnter) safe('tryEnter', () => { APP.tried = APP.tried || {}; if (APP.tried[c.id]) return k.tryEnter(); APP.tried[c.id] = 1; const sv = S.speed; S.speed = 0; k.tryEnter(); if (S.speed === 0) S.speed = sv; else { S.speedV = S.speed; S.speedVel = 0; Lever.draw(); } });
  showScope(st === 4 || (st === 1 && k.feelScope));
  if (st === 1 && k.feelScope && k.feelScopeShow) safe('feelScope', () => k.feelScopeShow());
  if (st === 4 && k.update) safe('update', () => k.update());
  rigFor();
  setHash(); record();
  computeLayout(); renderRail();
  if (APP.kbd) { const t = $('#ttl'); t && t.focus({ preventScroll: true }); }
}
function nextStep() {
  if (S.step < 6) return setStep(S.step + 1);
  if (!learned.has(S.concept)) return markLearned(S.concept, true);
  const i = ORDER.indexOf(S.concept); if (ORDER[i + 1]) openConcept(ORDER[i + 1]); else goHome();
}
function goHome() {
  if (S.view === 'intro') endIntro(true);
  if (S.concept && K[S.concept] && K[S.concept].leave) safe('leave', () => K[S.concept].leave());
  S.view = 'home'; S.concept = null; S.step = 0; S.explode = false; syncToggles();
  closeSheet(true); showScope(false); app().classList.remove('trying'); app().classList.add('home');
  Lever.bands([]); Lever.max = 1.1;
  renderCard(true); renderChapters(); renderRail(); rigFor(); setHash(); record(); computeLayout();
  APP.pullChip = null; pullTick(); $('#pull').classList.toggle('on', LAY.cls !== 'phone');
}
function quizPassed(id) { const q = quizSave[id] || []; return q.filter(x => x === 1).length >= 3; }
function markLearned(id, on) {
  if (on) learned.add(id); else learned.delete(id);
  saveLearned(); syncTree(id, on); updateProgress(); renderChapters(); renderRail();
  CARD.key = null; if (S.view === 'lesson') { renderFoot(); renderHeadSteps(); } else renderCard(true);
  if (S.sheet && S.sheet !== 'route') renderSheetFoot(); if (S.sheet === 'route') renderSheet();
  if (on) {
    const n = $(`.rn[data-go="${id}"]`); if (n && !S.rm) { n.classList.add('pulse'); setTimeout(() => n.classList.remove('pulse'), 2000); }
    const i = ORDER.indexOf(id), nx = ORDER.slice(i + 1).find(x => !learned.has(x)) || ORDER.find(x => !learned.has(x));
    if (nx) showNudge(`Nice. Next up: <em>${esc(C[nx].name)}</em>, ${esc(C[nx].every.charAt(0).toLowerCase() + C[nx].every.slice(1))}.`, nx);
    else showNudge('All thirteen learned. That is the whole module: you now carry the full mental machine.', null);
    announce(`${C[id].name} marked as learned.`);
  }
}
function showNudge(html, go) {
  const host = S.sheet && S.sheet !== 'route' ? $('#sft') : S.view === 'lesson' ? $('#cardft') : null; if (!host) return;
  host.classList.add('nz'); host.innerHTML = `<div class="nudge" id="nudge" role="status"><p id="nudgeT">${html}</p><div class="nrow"><button class="bk" type="button" id="nudgeRoute">Back to route</button>${go ? `<button class="btn-p" type="button" id="nudgeGo" data-to="${go}">Next${ico('chev')}</button>` : ''}</div></div>`;
}

/* ---------- sheet ---------- */
function openSheet(kind, fromStep) {
  S.sheet = kind; const sh = $('#sheet');
  renderSheet(); sh.classList.add('open'); app().classList.add('sheet-open');
  if (!fromStep) setHash();
  computeLayout(); rigFor();
  if (APP.kbd) setTimeout(() => { const h = $('#shb .h1x'); h && h.focus({ preventScroll: true }); }, 50);
}
function closeSheet(silent) {
  if (!S.sheet) return; S.sheet = null; $('#sheet').classList.remove('open'); app().classList.remove('sheet-open');
  if (!silent) { setHash(); computeLayout(); rigFor(); if (S.view === 'lesson') renderBody(); }
}
function renderSheet() {
  const k = S.sheet, b = $('#shb');
  let h = '', crumb = '';
  if (k === 'route') { h = routeHTML(); crumb = '<b>The route</b> · 13 stops'; }
  else if (k === 'glossary') { h = glossHTML(); crumb = '<b>Glossary</b>'; }
  else if (k === 'exercises') { h = exHTML(); crumb = '<b>Exercises and experiments</b>'; }
  else if (S.concept) {
    const c = C[S.concept]; crumb = `${esc(c.name)} · <b>${STEPS[S.step].name}</b>`;
    if (k === 'maths') h = mathsHTML(c); else if (k === 'deeper') h = deeperHTML(c); else if (k === 'check') h = quizHTML(c);
  }
  $('#crumb').innerHTML = crumb;
  b.innerHTML = `<div class="col">${h}</div>`; b.scrollTop = 0;
  /* the lesson's card: in this sheet, because the sheet opens over the step by itself */
  if (k === 'deeper' && S.concept) { const uc = window.JetUnitCard.card(S.concept, 'S'); if (uc) $('.col', b).append(uc); }
  paintIcons(b); bindSheet(b);
  renderSheetFoot();
}
function renderSheetFoot() {
  const f = $('#sft'), k = S.sheet; f.classList.remove('nz');
  if (k === 'route' || k === 'glossary' || k === 'exercises' || !S.concept) { f.innerHTML = `<a class="slnk" href="../../knowledge-tree/index.html#module-s">${ico('tree')}Back to the knowledge tree</a><span class="sp"></span>${k !== 'route' ? `<button class="btn-os" type="button" data-sheet="route">${ico('route')}Route</button>` : ''}`; return; }
  f.innerHTML = `<button class="bk" type="button" id="shPrev" aria-label="Back: ${S.step > 0 ? STEPS[S.step - 1].name : 'close'}">${ico('chevL')}<span>${S.step > 0 ? STEPS[S.step - 1].name : 'Back'}</span></button><button class="btn-p" type="button" id="shNext"><span>${esc(primaryLabel())}</span>${ico('chev')}</button>`;
  paintIcons(f);
}
function mathsHTML(c) {
  const l = c.l;
  let h = `<h2 class="h1x" tabindex="-1">The maths</h2><p class="sub">${lpill(l, 'lvl')} Each step: the idea in words, then the equation. Hover or tap a symbol for its meaning.</p><div class="prose">`;
  c.maths.steps.forEach((s, i) => { h += `<div class="mstep"><span class="no">${i + 1}</span><div><p class="iw">${s[0]}</p>${eq(s[1])}${s[2] ? `<p class="ex">${s[2]}</p>` : ''}${s[3] ? `<span class="pq">${s[3]}</span>` : ''}</div></div>`; if ((i + 1) % 3 === 0 && i < c.maths.steps.length - 1) h += ''; });
  h += `<h3 class="sh2">Worked example</h3><div class="work">${c.maths.example}</div>`;
  if (K[c.id] && K[c.id].mathsExtra) h += K[c.id].mathsExtra();
  return h + '</div>';
}
function deeperHTML(c) {
  const d = c.deeper;
  let h = `<h2 class="h1x" tabindex="-1">Go deeper</h2><p class="sub">${lpill(d.l, 'lvl')} The research view: what the simple models leave out, and where to read more.</p><div class="prose">`;
  d.secs.forEach(s => { h += `<h3 class="sh2">${s[0]}</h3><p>${s[1]}</p>`; });
  h += `<h3 class="sh2">Reading list</h3><ol class="reading">${d.reading.map(r => `<li>${r}</li>`).join('')}</ol>`;
  const ex = EXERCISES.filter(e => e.id === c.id);
  if (ex.length) h += `<h3 class="sh2">Exercises for this stop</h3><ul class="exl">${ex.map(exRow).join('')}</ul>`;
  return h + '</div>';
}
const QZ = {};
function qOrder(q) { let hsh = 0; for (const ch of q.q) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0; const idx = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { hsh = (hsh * 1103515245 + 12345) >>> 0; const j = hsh % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx; }
function quizHTML(c) {
  const st = QZ[c.id] = QZ[c.id] || { i: 0, tried: {}, picked: {} };
  const saved = quizSave[c.id] || [];
  const vis = c.quiz.map((q, i) => i).filter(i => c.quiz[i].l <= S.level || S.unfold[c.id + ':q' + i]);
  const hidden = c.quiz.map((q, i) => i).filter(i => !vis.includes(i));
  if (!vis.includes(st.i)) st.i = vis[0] != null ? vis[0] : 0;
  const q = c.quiz[st.i], ord = qOrder(q), pk = st.picked[st.i] || [];
  const sc = saved.filter(x => x === 1).length, ans = saved.filter(x => x != null).length;
  let h = `<h2 class="h1x" tabindex="-1">Check yourself</h2><p class="sub">Four questions. Wrong answers explain themselves, and you can try again.</p><div class="qz">`;
  if (vis.length) {
    h += `<div class="qh">${lpill(q.l, 'lvl')}<span>Question ${vis.indexOf(st.i) + 1} of ${vis.length}</span><span class="qdots">${vis.map(i => `<i class="${saved[i] === 1 ? 'ok' : ''}${i === st.i ? ' cur' : ''}"></i>`).join('')}</span></div><p class="qq">${q.q}</p>`;
    const right = pk.includes(0);
    ord.forEach((oi, n) => { const o = q.o[oi], sel = pk.includes(oi); h += `<button class="qo${sel ? (oi === 0 ? ' ok' : ' no') : ''}" type="button" data-qo="${oi}" ${right ? 'disabled' : ''}><span class="k">${sel ? (oi === 0 ? '✓' : '×') : 'ABCD'[n]}</span><span>${o[0]}${sel && oi !== 0 ? `<span class="why">${o[1]}</span>` : ''}</span></button>`; });
    if (right) h += `<p class="qfb"><b>Yes.</b> ${q.o[0][1]}</p>`;
    const vi = vis.indexOf(st.i);
    h += `<div class="qnav">${vi > 0 ? `<button class="btn-os" type="button" data-qi="${vis[vi - 1]}">${ico('chevL')}Previous</button>` : ''}${vi < vis.length - 1 ? `<button class="btn-os" type="button" data-qi="${vis[vi + 1]}" ${right ? '' : ''}>Next question${ico('chev')}</button>` : ''}</div>`;
  }
  if (hidden.length) h += `<div class="sfold"><p>${hidden.length === 1 ? `One ${LVN[c.quiz[hidden[0]].l].toLowerCase()}-level question hidden.` : `${hidden.length} questions above your level hidden.`}</p><button class="btn-os" type="button" data-unfoldq="${hidden.join(',')}">Show ${hidden.length === 1 ? 'it' : 'them'}</button></div>`;
  h += `<p class="score">${ans ? `${sc} of 4 right first time.` : 'No answers yet.'}</p>`;
  if (quizPassed(c.id)) h += `<div class="earned">${learned.has(c.id) ? 'Learned. Well done.' : 'You have earned this one. Mark it as learned below.'}</div>`;
  return h + '</div>';
}
function quizPick(oi) {
  const c = C[S.concept], st = QZ[c.id], q = c.quiz[st.i];
  st.picked[st.i] = st.picked[st.i] || [];
  if (st.picked[st.i].includes(oi)) return;
  st.picked[st.i].push(oi);
  const saved = quizSave[c.id] = quizSave[c.id] || [null, null, null, null];
  if (saved[st.i] == null) saved[st.i] = oi === 0 ? 1 : 0;
  store.set('jet-mod-s-quiz', JSON.stringify(quizSave));
  renderSheet();
  if (oi !== 0) { const b = $(`.qo[data-qo="${oi}"]`); if (b && !S.rm) b.classList.add('shake'); announce('Not quite. ' + q.o[oi][1]); }
  else { announce('Yes. ' + q.o[0][1]); const n = $(`.rn[data-go="${c.id}"]`); if (n && !S.rm) { n.classList.add('pulse'); setTimeout(() => n.classList.remove('pulse'), 1900); } RIG.celebrate && RIG.celebrate(); }
}
function exRow(e) { return `<li>${lpill(e.l, 'lvl')}<div><div class="f"><a href="exercises/${e.dir || e.f}" target="_blank" rel="noopener">${esc(e.f)}</a></div><div class="d">${esc(e.t)} · about ${e.min} min${e.f.endsWith('.py') ? ` · <a class="slnk" style="min-height:32px" href="exercises/solutions/${e.f.replace('.py', '_solution.py')}" data-sol="1" target="_blank" rel="noopener">Show solution</a>` : ''}</div></div></li>`; }
function routeHTML() {
  const n = learned.size, left = ORDER.filter(id => !learned.has(id)).reduce((a, id) => a + C[id].time, 0), c = 2 * Math.PI * 22;
  let h = `<h2 class="h1x" tabindex="-1">The route</h2><div class="prog"><svg class="rg" viewBox="0 0 52 52"><circle class="tr" cx="26" cy="26" r="22"/><circle class="vl" cx="26" cy="26" r="22" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${(c * (1 - n / 13)).toFixed(2)}"/></svg><div><b>${n} of 13 learned</b>${left ? `about ${Math.floor(left / 60) ? Math.floor(left / 60) + ' h ' : ''}${left % 60} min left` : 'All done'}</div></div>`;
  CHAPTERS.forEach((ch, ci) => {
    const fold = ci === 5 && S.level <= 2 && !S.unfold.route5;
    h += `<div class="chh">${ci + 1} · ${esc(ch.name)} <span class="q">${esc(ch.q)}</span></div>`;
    if (fold) { h += `<button class="disc" type="button" data-unfold="route5">${ico('chev')}Show the two PhD / research stops</button>`; return; }
    ch.ids.forEach(id => { const cc = C[id], L = learned.has(id); h += `<button class="rrow" type="button" data-go="${id}"><span class="bx${L ? ' ok' : ''}">${L ? ico('tick') : ''}</span><span class="tx"><span class="n">${esc(cc.name)}</span><span class="a">Think of it like: ${esc(cc.every.charAt(0).toLowerCase() + cc.every.slice(1))}</span></span><span class="mt">${lpill(cc.l, 'lvl')}<span>${cc.hands ? '<span class="hb">hands-on</span> · ' : ''}${cc.time} min</span></span></button>`; });
  });
  h += `<div class="chh">Exercises and experiments</div><p class="prose">Ten Python exercises (numpy and matplotlib), a CalculiX disc model and six kitchen-table experiments. Try each for ten minutes before you open its solution.</p><ul class="exl">${EXERCISES.map(exRow).join('')}</ul>`;
  h += `<div class="chh">Glossary</div><button class="btn-os" type="button" data-sheet="glossary">${ico('book')}Open the glossary (${GLOSS.length} terms)</button>`;
  h += `<div class="chh">Everyday hooks</div><div class="tblw"><table class="tbl"><tr><th>Concept</th><th>Everyday hook</th><th>The surprise</th></tr>${ORDER.map(id => `<tr><td>${esc(C[id].name)}</td><td>${esc(C[id].every)}</td><td>${esc(C[id].surprise)}</td></tr>`).join('')}</table></div>`;
  return h;
}
function glossHTML() { return `<h2 class="h1x" tabindex="-1">Glossary</h2><p class="sub">${GLOSS.length} words you will meet, each linked to where it lives.</p><dl class="gl">${GLOSS.slice().sort((a, b) => a[0].localeCompare(b[0])).map(g => `<dt>${esc(g[0])}</dt><dd>${esc(g[3])} <button type="button" data-go="${g[1]}" data-st="${g[2]}">${esc(C[g[1]].name)} ›</button></dd>`).join('')}</dl>`; }
function exHTML() { return `<h2 class="h1x" tabindex="-1">Exercises and experiments</h2><ul class="exl">${EXERCISES.map(exRow).join('')}</ul>`; }
function bindSheet(b) {
  $$('.qo', b).forEach(x => x.addEventListener('click', () => quizPick(+x.getAttribute('data-qo'))));
  $$('[data-qi]', b).forEach(x => x.addEventListener('click', () => { QZ[S.concept].i = +x.getAttribute('data-qi'); renderSheet(); }));
  $$('[data-unfoldq]', b).forEach(x => x.addEventListener('click', () => { x.getAttribute('data-unfoldq').split(',').forEach(i => S.unfold[S.concept + ':q' + i] = 1); renderSheet(); }));
  $$('[data-sol]', b).forEach(x => x.addEventListener('click', e => { if (!x.dataset.ok) { e.preventDefault(); x.dataset.ok = 1; x.textContent = 'Tried it for ten minutes? Yes, show me'; } }));
  $$('.eq .v', b).forEach(v => { const show = e => { const t = $('#symtip'); t.textContent = v.getAttribute('data-s') + ': ' + (v.getAttribute('title') || ''); const r = v.getBoundingClientRect(); t.style.left = clamp(r.left, 8, LAY.W - 270) + 'px'; t.style.top = (r.bottom + 8) + 'px'; t.classList.add('on'); RIG.symHL && RIG.symHL(v.getAttribute('data-s')); }; v.addEventListener('mouseenter', show); v.addEventListener('click', show); v.addEventListener('mouseleave', () => { $('#symtip').classList.remove('on'); RIG.symHL && RIG.symHL(null); }); });
  $$('.figslot', b).forEach(f => K[S.concept] && K[S.concept].fig && safe('fig', () => K[S.concept].fig(f)));
}

/* ---------- search ---------- */
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/<[^>]+>/g, ' ').replace(/[^a-z0-9.]+/g, ' ').trim();
const words = s => norm(s).split(' ').filter(Boolean).map(w => w.replace(/^\.+|\.+$/g, '')).filter(Boolean);
function lev1(a, b) { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return e + (a.length - i) + (b.length - j) <= 1; }
const tri = w => { const s = new Set(); const x = '  ' + w + ' '; for (let i = 0; i < x.length - 2; i++) s.add(x.slice(i, i + 3)); return s; };
const triSim = (a, b) => { const A = tri(a), B = tri(b); let n = 0; A.forEach(t => B.has(t) && n++); return n / Math.max(A.size, B.size); };
const tokMatch = (t, ws) => ws.some(w => w.startsWith(t) || (t.length >= 5 && (lev1(t, w) || (w.length > t.length && lev1(t, w.slice(0, t.length))) || triSim(t, w) >= .5)));
const SIDX = (() => {
  const out = [];
  ORDER.forEach(id => { const c = C[id]; out.push({ type: 'c', id, st: 0, n: c.name, s: c.every, f: [words(c.name + ' ' + c.full), words(c.every + ' ' + c.surprise), words(c.hook.text + ' ' + c.feel.text + ' ' + c.engine.callouts.join(' ') + ' ' + c.engine.facts.join(' '))] }); });
  GLOSS.forEach(g => out.push({ type: 'g', id: g[1], st: STEPS.findIndex(s => s.id === g[2]), n: g[0], s: g[3], f: [words(g[0]), words(g[3]), []] }));
  return out;
})();
function searchRun(q) {
  const toks = words(q); if (!toks.length) return [];
  const res = [];
  SIDX.forEach(e => { const all = e.f[0].concat(e.f[1], e.f[2]); if (!toks.every(t => tokMatch(t, all))) return; const score = toks.every(t => tokMatch(t, e.f[0])) ? 0 : toks.every(t => tokMatch(t, e.f[0].concat(e.f[1]))) ? 1 : 2; res.push(Object.assign({ score }, e)); });
  return res.sort((a, b) => a.score - b.score || (a.type === 'c' ? -1 : 1)).slice(0, 9);
}
const SR = { sel: 0, list: [], opener: null };
function openSearch() { SR.opener = D_.activeElement; $('#srch').classList.add('open'); const q = $('#q'); q.value = ''; renderSearch(''); q.focus(); setTimeout(() => { if (D_.activeElement !== q) q.focus(); }, 20); }
function closeSearch() { $('#srch').classList.remove('open'); SR.opener && SR.opener.focus && SR.opener.focus(); }
function renderSearch(q) {
  const r = $('#qres'); SR.list = searchRun(q); SR.sel = 0;
  if (!q.trim()) { r.innerHTML = `<div class="nores">Try a part (disc, bearing), a worry (crack, vibration) or an everyday thing (paperclip, washing machine).</div>`; return; }
  if (!SR.list.length) { r.innerHTML = `<div class="nores">Nothing for '${esc(q)}'. Try a part (disc, bearing), a worry (crack, vibration) or an everyday thing (paperclip, washing machine).</div>`; return; }
  r.innerHTML = SR.list.map((x, i) => `<div class="o" role="option" id="qo${i}" aria-selected="${i === 0}" data-i="${i}"><span class="tx"><span class="n">${esc(x.n)}</span><span class="s">${x.type === 'g' ? esc(C[x.id].name) + ' · ' + esc(STEPS[x.st].name) + ' · ' : ''}${esc(x.s)}</span></span>${lpill(C[x.id].l, 'lvl')}</div>`).join('');
  $$('.o', r).forEach(o => o.addEventListener('click', () => pickSearch(+o.getAttribute('data-i'))));
}
function pickSearch(i) { const x = SR.list[i]; if (!x) return; $('#srch').classList.remove('open'); openConcept(x.id, x.st); }

/* ---------- popovers ---------- */
function renderLevelPop() {
  const p = $('#lvlPop');
  p.innerHTML = `<h3>Show me ideas up to</h3><div class="chiprow">${[1, 2, 3, 4, 5].map(l => `<button class="pchip" type="button" data-lv="${l}" aria-pressed="${S.level === l}">${dotsHTML(l)}${LVS[l]}</button>`).join('')}</div><h3>Or pick a profile</h3><div class="chiprow"><button class="pchip" type="button" data-lv="2" aria-pressed="${S.level === 2}">New to this</button><button class="pchip" type="button" data-lv="4" aria-pressed="${S.level === 4}">Student</button><button class="pchip" type="button" data-lv="5" aria-pressed="${S.level === 5}">Researcher</button></div><p class="hint">Steps above your level fold behind a "Show" button; nothing is removed.</p>`;
  $$('[data-lv]', p).forEach(b => b.addEventListener('click', () => setLevel(+b.getAttribute('data-lv'))));
}
function setLevel(l) {
  S.level = l; store.set('jet-mod-s-level', String(l)); renderLevelPop(); updateLevelBtn();
  CARD.key = null; renderCard(true); renderRail(); if (S.sheet) renderSheet();
}
function updateLevelBtn() { $('#lvlDots').innerHTML = [1, 2, 3, 4, 5].map(i => `<i class="${i <= S.level ? 'f' : ''}"></i>`).join(''); $('#lvlT').textContent = S.level <= 2 ? 'New to this' : S.level <= 4 ? 'Student' : 'Researcher'; $('#lvlBtn').setAttribute('aria-label', 'Level filter: up to ' + LVN[S.level]); }
function renderCtlPop() {
  const row = (id, label, on) => `<button class="row tg" type="button" data-t="${id}" aria-pressed="${on}"><span>${label}</span><span class="sw"></span></button>`;
  $('#ctlPop').innerHTML = `<h3>Controls</h3>${row('explode', 'Exploded view', S.explode)}${row('labels', 'Labels', S.labels)}${row('strobe', 'Strobe (ride with the rotor)', S.strobe)}${row('motion', 'Motion', S.motion)}${row('sound', 'Sound', S.sound)}<button class="row" type="button" data-t="theme"><span>Sheet theme</span><span class="m">${S.theme}</span></button>`;
  $$('[data-t]', $('#ctlPop')).forEach(b => b.addEventListener('click', () => { toggle(b.getAttribute('data-t')); renderCtlPop(); }));
}
function placePop(pop, btn) { const r = btn.getBoundingClientRect(); const w = Math.min(360, LAY.W - 24); pop.style.top = (r.bottom + 8) + 'px'; pop.style.left = clamp(r.right - w, 12, LAY.W - w - 12) + 'px'; }
function togglePop(id, btn) { const p = $(id); const open = !p.classList.contains('open'); $$('.pop').forEach(x => x.classList.remove('open')); if (open) { if (id === '#lvlPop') renderLevelPop(); else renderCtlPop(); placePop(p, btn); p.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); } else btn.setAttribute('aria-expanded', 'false'); }
function toggle(t) {
  if (t === 'explode') { S.explode = !S.explode; const b = $('#xpl3'); if (b) { b.setAttribute('aria-pressed', S.explode); b.innerHTML = ico('explode') + (S.explode ? 'Put it back together' : 'Explode the rig'); } }
  else if (t === 'labels') { S.labels = !S.labels; app().classList.toggle('nolabels', !S.labels); }
  else if (t === 'strobe') { S.strobe = !S.strobe; const k = K[S.concept]; k && k.onStrobe && k.onStrobe(); }
  else if (t === 'motion') { S.motion = !S.motion; }
  else if (t === 'sound') { S.sound = !S.sound; store.set('jet-mod-s-sound', S.sound ? '1' : '0'); if (S.sound) audio(); else sndHum(0); }
  else if (t === 'theme') { S.theme = S.theme === 'auto' ? 'light' : S.theme === 'light' ? 'dark' : 'auto'; store.set('jet-mod-s-theme', S.theme); applyTheme(); }
  syncToggles(); rigFor();
}
function syncToggles() { $('#xplBtn').setAttribute('aria-pressed', S.explode); $('#lblBtn').setAttribute('aria-pressed', S.labels); $('#strobeBtn').setAttribute('aria-pressed', S.strobe); $('#motionBtn').setAttribute('aria-pressed', S.motion); $('#motionBtn').innerHTML = ico(S.motion ? 'pause' : 'play'); $('#motionBtn').setAttribute('aria-label', S.motion ? 'Pause motion' : 'Play motion'); $('#soundBtn').setAttribute('aria-pressed', S.sound); }
function applyTheme() { const h = D_.documentElement; h.classList.remove('theme-light', 'theme-dark'); const t = SW.theme || S.theme; if (t === 'light' || t === 'dark') h.classList.add('theme-' + t); Scope.redraw && Scope.redraw(); }

/* ---------- phone bottom sheet drag ---------- */
function bindGrab() {
  const g = $('#grab'); if (!g || g.dataset.b) return; g.dataset.b = 1;
  let y0 = 0, h0 = 0, drag = false;
  g.addEventListener('pointerdown', e => { if (LAY.cls !== 'phone') return; drag = true; y0 = e.clientY; h0 = LAY.sheetH; $('#cap').classList.add('drag'); $('#lever').classList.add('drag'); try { g.setPointerCapture(e.pointerId); } catch (_) {} });
  g.addEventListener('pointermove', e => { if (!drag) return; const h = clamp(h0 + (y0 - e.clientY), 132, LAY.H * .92); app().style.setProperty('--sheetH', h + 'px'); });
  const up = e => { if (!drag) return; drag = false; $('#cap').classList.remove('drag'); $('#lever').classList.remove('drag'); const h = clamp(h0 + (y0 - e.clientY), 132, LAY.H * .92); const opts = [['peek', 132], ['half', LAY.H * .52], ['full', LAY.H * .92]]; if (Math.abs(e.clientY - y0) < 6) { S.detent = S.detent === 'half' ? 'full' : S.detent === 'full' ? 'peek' : 'half'; } else S.detent = opts.reduce((a, b) => Math.abs(b[1] - h) < Math.abs(a[1] - h) ? b : a)[0]; computeLayout(); Lever.draw(); Lever.drawBands(); };
  g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
}

/* ---------- scope placement ---------- */
function showScope(on) { scopeEl().classList.toggle('on', !!on); placeScope(); if (on) Scope.redraw(); }
let SCOPE_EL = null;
function scopeEl() { return SCOPE_EL || (SCOPE_EL = document.getElementById('scope')); }
function placeScope() {
  const sc = scopeEl(), cb = $('#cbin'), cap = $('#cap'), k = S.concept && K[S.concept];
  const st = cb && S.view === 'lesson' && (S.step === 4 || (S.step === 1 && k && k.feelScope));
  const inCard = LAY.cls === 'phone' && st, inBand = LAY.band && st;
  const want = inCard ? cb : inBand ? cap : app();
  if (sc.parentNode !== want || (inCard && cb.firstChild !== sc)) { if (inCard) cb.insertBefore(sc, cb.firstChild); else if (inBand) cap.insertBefore(sc, $('#cardlo')); else app().insertBefore(sc, $('#lever')); }
  if (st && (inCard || LAY.dock || LAY.band)) orderTry(cb);
}
/* compact layouts: the first control sits right under the scope; an answered prediction folds to one line below it */
function orderTry(cb) {
  const pr = $(':scope > .pred', cb), ct = $(':scope > .ctls', cb); if (!ct) return;
  const sc = scopeEl(), top = sc.parentNode === cb ? sc : null;
  const seq = pr && pr.classList.contains('col') ? [ct, pr] : [pr, ct];
  let at = top; seq.forEach(e => { if (!e) return; if (at) { if (at.nextSibling !== e) at.after(e); } else if (cb.firstChild !== e) cb.prepend(e); at = e; });
}
/* ---------- intro (first 30 seconds) ---------- */
const CHIPS = [[0, 'nothing much'], [.5, 'a grand piano'], [1, 'a small car'], [6, 'an elephant'], [24, 'a loaded lorry'], [60, 'a main battle tank'], [90, 'a diesel locomotive']];
const chipFor = t => { let c = CHIPS[0]; CHIPS.forEach(x => { if (t >= x[0] - 1e-9) c = x; }); return c; };
function pullTonnes(rpm) { return PHYS.tonnes(PHYS.pull(15, 1, rpm)); }
function startIntro() {
  S.view = 'intro'; app().classList.add('intro');
  APP.intro = { t0: now(), phase: 0, auto: false, autoT: 0, done: false, lastMark: 0, chip: null, idle: now() };
  Lever.max = 1; Lever.set(0, true); Lever.bands([]); Lever.drawBands();
  $('#introLine').textContent = 'Everything here is trying to leave.'; $('#introLine').classList.add('on');
  rigFor();
}
function introTick(t) {
  const I = APP.intro; if (!I || I.done) return;
  const el = (t - I.t0) / 1000;
  if (el > 3 && I.phase === 0) {
    I.phase = 1; app().classList.add('lvshow'); $('#pull').classList.add('on');
    if (store.get('jet-mod-s-hint') !== '1') $('#lvHint').classList.add('on');
    I.idle = t; rigFor();
    if (S.rm) { const a = $('#introActs'); a.innerHTML = `<button class="btn-o" type="button" id="showMe">Show me</button>`; a.classList.add('on'); $('#showMe').addEventListener('click', e => { e.stopPropagation(); const v = S.speed < .25 ? 25 : S.speed < .5 ? 50 : 100; Lever.user(v, true); }); }
  }
  if (I.phase >= 1) {
    const rpm = S.speedV * 2400; pullTick();
    [600, 1200, 2400].forEach(m => { if (rpm >= m - 1 && I.lastMark < m) { I.lastMark = m; const x = $('#x2'); x.classList.add('on'); clearTimeout(I.x2t); I.x2t = setTimeout(() => x.classList.remove('on'), 1400); APP.x2fired = (APP.x2fired || 0) + 1; } });
    if (!S.rm && !I.auto && !I.autoDone && t - Math.max(I.idle, APP.userLever || 0) > 4000 && S.speed < .99) { I.auto = true; I.autoT = t; I.autoFrom = S.speed; }
    if (I.auto) { const k = clamp((t - I.autoT) / 6000, 0, 1); S.speed = lerp(I.autoFrom, 1, k); Lever.draw(); if (k >= 1) { I.auto = false; I.autoDone = true; } if (APP.userLever > I.autoT) { I.auto = false; I.autoDone = true; } }
    if (S.speedV >= .995 && I.phase < 2) {
      I.phase = 2; app().classList.add('intro2'); $('#introLine').textContent = '97 tonnes. On one blade. There are 24. And it must hold for 30 years.';
      const a = $('#introActs'); a.innerHTML = `<p class="iro"><b>97 t</b> on one blade · a diesel locomotive</p><button class="btn-p" type="button" id="introGo">Start: why it doesn't fly apart${ico('chev')}</button><button class="lnk" type="button" id="introRoute">See the whole route</button>`; a.classList.add('on');
      $('#introGo').addEventListener('click', e => { e.stopPropagation(); openConcept('s1', 0); });
      $('#introRoute').addEventListener('click', e => { e.stopPropagation(); goHome(); openSheet('route'); });
    }
  }
  placePull();
}
function pullTick() {
  const tn = pullTonnes(S.speedV * 2400);
  $('#pullV').textContent = tn < 10 ? tn.toFixed(1) : fmt(tn);
  $('#pull small').textContent = tn < 1.05 && tn > .95 ? 'tonne' : 'tonnes';
  const ch = chipFor(tn); if (ch !== APP.pullChip) { APP.pullChip = ch; const c = $('#pullC'); c.innerHTML = `${ico('bolt')}<span>${ch[1]}</span>`; c.classList.remove('tk'); void c.offsetWidth; c.classList.add('tk'); if (ch[0] > 0 && S.view === 'intro') sndTick(); }
  placePull();
}
function placePull() {
  const p = $('#pull'), x2 = $('#x2'); if (!p) return;
  const a = RIG.screenOf ? RIG.screenOf('bladeMid0') : null, s = LAY.safe;
  let x, y;
  if (LAY.cls === 'phone') { x = 12; y = s.y + s.h - 110; }
  else if (LAY.lp) { x = LAY.W - 260; y = 60; }
  else if (a) { x = Math.round(s.x + s.w * .66); y = Math.round(s.y + s.h * .06); }
  else { x = s.x + s.w * .62; y = s.y + s.h * .18; }
  if (S.view === 'home' && LAY.cls === 'wide') { x = LAY.W - 104 - 250; y = 80; }
  if (S.view === 'home' && LAY.cls === 'pane') { x = LAY.W - 96 - 250; y = 70; }
  if (S.view === 'home' && LAY.cls === 'phone') { x = 10; y = s.y + 4; }
  p.style.left = x + 'px'; p.style.top = y + 'px';
  if (LAY.cls === 'phone') { x2.style.left = '50%'; x2.style.top = (LAY.lp ? 56 : 168) + 'px'; x2.style.transform = 'translateX(-50%)'; }
  else { const lv = $('#lvTr').getBoundingClientRect(); x2.style.left = (lv.left - 190) + 'px'; x2.style.top = (lv.top + lv.height * .3) + 'px'; x2.style.transform = ''; }
}
function endIntro(instant) {
  const I = APP.intro; if (!I || I.done) return; I.done = true;
  store.set('jet-mod-s-intro', '1');
  $('#introLine').classList.remove('on'); $('#introActs').classList.remove('on'); $('#x2').classList.remove('on');
  app().classList.remove('intro', 'lvshow', 'intro2'); Lever.max = 1.1; Lever.drawBands();
  $('#pull').classList.remove('on'); hideHint();
  if (S.view === 'intro') { S.view = 'home'; goHome(); }
}

/* ---------- keyboard ---------- */
function onKey(e) {
  const tg = e.target, inText = tg && (tg.tagName === 'INPUT' && tg.type === 'text' || tg.tagName === 'TEXTAREA');
  if (e.key === 'Tab') APP.kbd = true;
  if ($('#srch').classList.contains('open')) {
    if (e.key === 'Escape') { e.preventDefault(); return closeSearch(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); SR.sel = clamp(SR.sel + (e.key === 'ArrowDown' ? 1 : -1), 0, SR.list.length - 1); $$('#qres .o').forEach((o, i) => o.setAttribute('aria-selected', i === SR.sel)); return; }
    if (e.key === 'Enter') { e.preventDefault(); return pickSearch(SR.sel); }
    return;
  }
  if (APP.intro && !APP.intro.done && S.view === 'intro') { if (e.key === 'Escape' || e.key === 'Enter' && tg === D_.body || e.key === ' ' && tg === D_.body) { e.preventDefault(); endIntro(); } return; }
  if (e.key === 'Escape') { if ($$('.pop.open').length) { $$('.pop').forEach(p => p.classList.remove('open')); return; } if (S.sheet) { closeSheet(); return; } }
  if (inText || e.metaKey || e.ctrlKey || e.altKey) return;
  if (tg && tg.type === 'range') return;
  if (e.key === '/') { e.preventDefault(); return openSearch(); }
  if (S.view !== 'lesson') { if (e.key === 'e' || e.key === 'E') toggle('explode'); return; }
  if (e.key === ']' && !e.shiftKey) return setStep(S.step + 1);
  if (e.key === '[' && !e.shiftKey) return setStep(S.step - 1);
  if (e.key === '}' || (e.key === ']' && e.shiftKey)) { const i = ORDER.indexOf(S.concept); return ORDER[i + 1] && openConcept(ORDER[i + 1]); }
  if (e.key === '{' || (e.key === '[' && e.shiftKey)) { const i = ORDER.indexOf(S.concept); return ORDER[i - 1] && openConcept(ORDER[i - 1]); }
  if (e.key === 'l' || e.key === 'L') return markLearned(S.concept, !learned.has(S.concept));
  if (e.key === 's' || e.key === 'S') return toggle('strobe');
  if (e.key === 'e' || e.key === 'E') return toggle('explode');
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && tg && tg.classList && tg.classList.contains('st')) { e.preventDefault(); setStep(S.step + (e.key === 'ArrowRight' ? 1 : -1)); const n = $('.st[aria-selected=true]'); n && n.focus(); }
}

/* ---------- binding ---------- */
function bindUI() {
  D_.addEventListener('keydown', onKey);
  D_.addEventListener('pointerdown', () => { APP.kbd = false; }, true);
  Lever.bind();
  $('#skip').addEventListener('click', () => endIntro());
  $('#stage').addEventListener('click', e => { if (S.view === 'intro' && APP.intro && APP.intro.phase >= 2 && !e.target.closest('button')) {} });
  $('#app').addEventListener('click', e => {
    const t = e.target.closest('[data-go],[data-pick],[data-step],[data-sheet],[data-unfold],[data-ch],#primary,#mkBtn,#shPrev,#shNext,#nudgeGo,#nudgeRoute,#routeBtn2,#xpl3');
    if (!t) { if (!e.target.closest('.pop') && !e.target.closest('#lvlBtn,#ctlBtn')) $$('.pop').forEach(p => p.classList.remove('open')); return; }
    if (t.tagName === 'A' && t.getAttribute('href') && !t.hasAttribute('data-go')) return;
    if (t.hasAttribute('data-go')) { e.preventDefault(); const id = t.getAttribute('data-go'); if (!id) return; const st = t.getAttribute('data-st'); if (t.closest('#sheet') && !st) closeSheet(true); openConcept(id, st != null ? STEPS.findIndex(s => s.id === st) : (id === S.concept ? S.step : 0)); return; }
    if (t.hasAttribute('data-pick')) { const id = t.getAttribute('data-pick'); openConcept(id, 4); return; }
    if (t.hasAttribute('data-step')) return setStep(+t.getAttribute('data-step'));
    if (t.hasAttribute('data-sheet')) return openSheet(t.getAttribute('data-sheet'));
    if (t.hasAttribute('data-unfold')) { S.unfold[t.getAttribute('data-unfold')] = 1; if (S.sheet === 'route') return renderSheet(); return setStep(S.step); }
    if (t.hasAttribute('data-ch')) { const ch = CHAPTERS[+t.getAttribute('data-ch')]; const id = ch.ids.find(x => !learned.has(x)) || ch.ids[0]; return openConcept(id, id === S.concept ? S.step : 0); }
    if (t.id === 'nudgeGo') { closeSheet(true); return openConcept(t.dataset.to); }
    if (t.id === 'primary' || t.id === 'shNext') { if (S.step === 6 && learned.has(S.concept)) { const i = ORDER.indexOf(S.concept); closeSheet(true); if (ORDER[i + 1]) return openConcept(ORDER[i + 1]); goHome(); return openSheet('route'); } return nextStep(); }
    if (t.id === 'nudgeRoute') { closeSheet(true); return openSheet('route'); }
    if (t.id === 'mkBtn') return markLearned(S.concept, !learned.has(S.concept));
    if (t.id === 'shPrev') { if (S.step > 0) return setStep(S.step - 1); return closeSheet(); }
    if (t.id === 'routeBtn2') return openSheet('route');
    if (t.id === 'xpl3') return toggle('explode');
  });
  $('#shClose').addEventListener('click', () => closeSheet());
  $('#scR').addEventListener('click', e => { const b = e.target.closest('.more'); if (!b) return; const on = scopeEl().classList.toggle('all'); b.setAttribute('aria-expanded', on); b.textContent = on ? 'Fewer numbers' : '+' + ($$('#scR .r').length - 2); Scope.fitRo(); });
  $('#progBtn').addEventListener('click', () => S.sheet === 'route' ? closeSheet() : openSheet('route'));
  $('#searchBtn').addEventListener('click', openSearch);
  $('#qx').addEventListener('click', closeSearch);
  $('#srch .dim').addEventListener('click', closeSearch);
  $('#q').addEventListener('input', e => renderSearch(e.target.value));
  $('#lvlBtn').addEventListener('click', e => { e.stopPropagation(); togglePop('#lvlPop', $('#lvlBtn')); });
  $('#ctlBtn').addEventListener('click', e => { e.stopPropagation(); togglePop('#ctlPop', $('#ctlBtn')); });
  [['#xplBtn', 'explode'], ['#lblBtn', 'labels'], ['#strobeBtn', 'strobe'], ['#motionBtn', 'motion'], ['#soundBtn', 'sound'], ['#themeBtn', 'theme']].forEach(([s, t]) => $(s).addEventListener('click', () => toggle(t)));
  $('#note2dX').addEventListener('click', () => $('#note2d').classList.remove('on'));
  $('#rail').addEventListener('pointerover', e => { const n = e.target.closest('.rn'); const tp = $('#rtip'); if (!n) { tp.classList.remove('on'); return; } const c = C[n.getAttribute('data-go')]; tp.innerHTML = `${esc(c.name)} · ${LVS[c.l]}<i>${esc(c.every)}</i>`; const r = n.getBoundingClientRect(); tp.style.left = clamp(r.left + r.width / 2 - 140, 8, LAY.W - 290) + 'px'; tp.style.top = (r.top - 70) + 'px'; tp.classList.add('on'); });
  $('#rail').addEventListener('pointerout', e => { if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('.rn')) $('#rtip').classList.remove('on'); });
  $('#rail').addEventListener('focusin', e => { const n = e.target.closest('.rn'); if (n) n.dispatchEvent(new Event('pointerover', { bubbles: true })); });
  $('#rail').addEventListener('focusout', () => $('#rtip').classList.remove('on'));
  let lastY = 0; D_.addEventListener('scroll', e => { if (LAY.cls !== 'phone' || !e.target.id || e.target.id !== 'cbody') return; const y = e.target.scrollTop; $('#chips').classList.toggle('hide', y > lastY + 4 && y > 20); lastY = y; }, true);
  W_.addEventListener('resize', () => { computeLayout(); renderRail(); Lever.draw(); Lever.drawBands(); Scope.redraw(); });
  W_.addEventListener('hashchange', () => { const h = location.hash; const m = h.match(/(?:concept[=-]|[#&]c=)(s\d+)/); if (m && C[m[1]]) { const sm = h.match(/step=([a-z]+)/); const si = sm ? STEPS.findIndex(s => s.id === sm[1]) : 0; if (m[1] !== S.concept || si !== S.step) openConcept(m[1], Math.max(0, si)); } });
  // intro skip by tap
  $('#stage').addEventListener('pointerdown', e => { if (S.view === 'intro' && APP.intro && APP.intro.phase < 2 && (now() - APP.intro.t0) < 2500) endIntro(); });
}
