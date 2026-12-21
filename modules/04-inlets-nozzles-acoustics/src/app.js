/* ================================================================
   03 app shell: utilities, storage, layout, routing, sheet, quizzes, search
   ================================================================ */
const W_ = window, D_ = document;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r) => (r || D_).querySelector(s);
const $$ = (s, r) => Array.from((r || D_).querySelectorAll(s));
const now = () => (W_.performance && performance.now) ? performance.now() : Date.now();
const fmt = (v, d = 0) => { if (!isFinite(v)) return '–'; const s = Math.abs(v).toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (v < 0 && +Math.abs(v).toFixed(d) !== 0 ? '−' : '') + s.join('.'); };
const fsig = (v, n = 3) => { if (!isFinite(v)) return '–'; if (v === 0) return '0'; const d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v)))); return fmt(v, Math.min(d, 4)); };
const sgn = (v, d = 1) => (v > 0 ? '+' : '') + fmt(v, d);
const errlog = [];
const safe = (name, f) => { try { return f(); } catch (e) { errlog.push(name + ': ' + (e && e.message)); try { console.error('[modI] ' + name, e); } catch (_) {} return null; } };
const H = (tag, attrs, html) => { const e = D_.createElement(tag); if (attrs) for (const k in attrs) { if (k === 'class') e.className = attrs[k]; else if (k === 'style') e.style.cssText = attrs[k]; else if (attrs[k] != null) e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; };

/* ---------- storage ---------- */
const store = {
  get(k) { try { return W_.localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { W_.localStorage.setItem(k, v); } catch (e) {} },
  json(k, d) { try { const v = JSON.parse(this.get(k)); return v == null ? d : v; } catch (e) { return d; } }
};

/* ---------- switches (hash debug flags) ---------- */
const SW = (() => { const o = {}; try { const h = (location.hash || '').replace(/^#/, ''); if (/^(nogl|rm|proof|debug)$/.test(h)) o[h] = 1; } catch (e) {} if (W_.__MODI_OPTS) Object.assign(o, W_.__MODI_OPTS); return o; })();

/* ---------- state ---------- */
const S = {
  view: 'home', cid: null, part: 'hook',
  path: store.get('jet-mod-I-path') === 'all' ? 'all' : 'beg',
  learned: new Set((store.json('jet-mod-I-learned', []) || []).filter(id => META[id])),
  quiz: store.json('jet-mod-I-quiz', {}) || {},
  pred: store.json('jet-mod-I-pred', {}) || {}, predDone: store.json('jet-mod-I-predok', {}) || {},
  hookSeen: store.get('jet-mod-I-hook') === '1',
  rm: !!SW.rm || !!(W_.matchMedia && W_.matchMedia('(prefers-reduced-motion: reduce)').matches),
  paused: false, cls: 'wide', detent: 'half', collapsed: false, seen: {}
};
const saveLearned = () => {
  store.set('jet-mod-I-learned', JSON.stringify([...S.learned]));
  /* merge into the knowledge tree's list (never remove) */
  const t = new Set(store.json('jet-tree-learned', []) || []); S.learned.forEach(id => t.add(id)); store.set('jet-tree-learned', JSON.stringify([...t]));
};
const saveQuiz = () => store.set('jet-mod-I-quiz', JSON.stringify(S.quiz));

/* ---------- icons ---------- */
const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>', chevR: '<path d="M9 5l7 7-7 7"/>', chevL: '<path d="M15 5l-7 7 7 7"/>', chevD: '<path d="M6 9l6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  theme: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M9 6v12M15 6v12"/>', play: '<path d="M8 5.5v13l10.5-6.5z"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4.5v4h4"/>', cut: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z" fill="currentColor" stroke="none"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  wave: '<path d="M3 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  nozzle: '<path d="M3 6h6l4 4h2l6-4v12l-6-4h-2l-4 4H3z"/>', target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>', code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  flip: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 8v5M12 16v.5"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>', flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>', star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  tree: '<circle cx="12" cy="5" r="2.5"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M12 7.5v4M12 11.5l-5.5 4.5M12 11.5l5.5 4.5"/>', sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'
};
const ico = (n, cls) => `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const paintIcons = root => $$('svg[data-i]', root).forEach(s => { s.innerHTML = ICONS[s.getAttribute('data-i')] || ''; s.setAttribute('aria-hidden', 'true'); });

/* ---------- layout ---------- */
const LAY = { W: 1280, H: 800, cls: 'wide', sheetW: 480, sheetPx: 400, stageH: 400, safe: { x: 0, y: 0, w: 100, h: 100 } };
const app = () => $('#app');
const DETENT = { peek: H => 96, half: H => Math.round(H * .56), full: H => Math.round(H * .92) };
function computeLayout() {
  const a = app(); const W = a.clientWidth || W_.innerWidth || 1280, Hh = a.clientHeight || W_.innerHeight || 800;
  LAY.W = W; LAY.H = Hh;
  LAY.cls = W < 600 ? 'phone' : W < 1100 ? 'pane' : 'wide';
  if (W >= 600 && Hh < 460 && W < 1100) LAY.cls = 'pane';
  S.cls = LAY.cls;
  ['phone', 'pane', 'wide'].forEach(c => a.classList.toggle(c, LAY.cls === c));
  a.classList.toggle('narrow', LAY.cls === 'pane' && W < 820);
  a.classList.toggle('inC', S.view === 'concept');
  a.classList.toggle('collapsed', LAY.cls === 'wide' && S.collapsed);
  LAY.sheetW = LAY.cls === 'wide' ? (W >= 1500 ? 560 : 480) : 0;
  a.style.setProperty('--sheetW', LAY.sheetW + 'px');
  if (LAY.cls === 'phone') {
    LAY.sheetPx = DETENT[S.detent](Hh); if (S.detent === 'half' && $('#dock').classList.contains('on')) LAY.sheetPx = Math.round(Hh * .48);
    LAY.stageH = Math.max(250, Math.round(Hh * .44));
    if (S.detent === 'peek') LAY.stageH = Hh - 96;
    a.style.setProperty('--sheetPx', LAY.sheetPx + 'px');
    a.style.setProperty('--stageH', (S.detent === 'full' ? LAY.stageH : Math.max(LAY.stageH, Hh - LAY.sheetPx + 24)) + 'px');
    a.classList.toggle('sheet-full', S.detent === 'full');
  } else { LAY.stageH = LAY.cls === 'pane' ? Math.round(Hh / 2) : Hh; a.classList.remove('sheet-full'); }
  computeSafe();
}
function computeSafe() {
  const a = app(), W = LAY.W, Hh = LAY.H, dockH = ($('#dock').classList.contains('on') ? $('#dock').offsetHeight : 0);
  a.style.setProperty('--dockH', dockH + 'px');
  let s;
  if (LAY.cls === 'wide') {
    const right = W - (S.collapsed ? 56 : LAY.sheetW);
    const top = 48 + 52 + 8, bottom = Hh - (dockH ? dockH + 32 : 24);
    s = { x: 24, y: top, w: right - 24 - 72, h: bottom - top };
  } else if (LAY.cls === 'pane') {
    const top = 48 + 52 + 4, bottom = Hh / 2 - (dockH ? dockH + 18 : 12);
    s = { x: 16, y: top, w: W - 32 - 56, h: Math.max(80, bottom - top) };
  } else {
    const top = 48 + (S.view === 'concept' ? 4 : 50); const sheetTop = Hh - LAY.sheetPx; const bottom = sheetTop - (dockH ? dockH + 12 : 8);
    s = { x: 8, y: top, w: W - 16 - 44, h: Math.max(90, bottom - top) };
  }
  LAY.safe = s;
  a.style.setProperty('--sx', ((s.x + s.w / 2) / W * 100) + '%'); a.style.setProperty('--sy', ((s.y + s.h / 2) / Math.max(1, LAY.stageH) * 100) + '%');
  a.style.setProperty('--toastB', (LAY.cls === 'phone' ? LAY.sheetPx + 12 + (dockH ? dockH + 8 : 0) : LAY.cls === 'pane' ? Hh / 2 + 12 : 24 + (dockH ? dockH + 12 : 0)) + 'px');
  if (SW.debug) { const d = $('#dbgsafe'); Object.assign(d.style, { left: s.x + 'px', top: s.y + 'px', width: s.w + 'px', height: s.h + 'px' }); }
  if (W_.STAGE) STAGE.resize();
  return s;
}

/* ---------- toast & tooltip ---------- */
let toastT = 0;
function toast(msg, icon) { const t = $('#toast'); t.innerHTML = (icon ? ico(icon) : '') + '<span>' + msg + '</span>'; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4200); }
function bindTips() {
  const tip = $('#tip'); let cur = null;
  D_.addEventListener('pointerover', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (!el || e.pointerType !== 'mouse') return; cur = el; tip.textContent = el.getAttribute('data-tip'); const r = el.getBoundingClientRect(); const w = tip.offsetWidth; tip.style.left = clamp(r.left + r.width / 2 - w / 2, 8, W_.innerWidth - w - 8) + 'px'; tip.style.top = (r.bottom + 8) + 'px'; tip.classList.add('on'); });
  D_.addEventListener('pointerout', e => { if (cur && !cur.contains(e.relatedTarget)) { tip.classList.remove('on'); cur = null; } });
}

/* ---------- controls framework (sheet and dock share one state per interactive) ---------- */
const CT = {
  reg: {},
  reset() { CT.reg = {}; },
  slider(parent, c) {
    /* c: {k, st, label, min, max, step, log, fmt, onInput, dock} */
    const id = 'r' + Math.random().toString(36).slice(2, 8);
    const row = H('div', { class: parent.id === 'dock' ? 'drow' : 'ctl' });
    const steps = c.log ? 1000 : Math.round((c.max - c.min) / c.step);
    row.innerHTML = `<label for="${id}">${c.label}</label><input type="range" id="${id}" min="0" max="${steps}" step="1"><output for="${id}"></output>`;
    parent.appendChild(row);
    const inp = $('input', row), out = $('output', row);
    const toPos = v => c.log ? Math.round(1000 * Math.log(v / c.min) / Math.log(c.max / c.min)) : Math.round((v - c.min) / c.step);
    const fromPos = p => c.log ? c.min * Math.pow(c.max / c.min, p / 1000) : c.min + p * c.step;
    const sync = () => { const v = c.st[c.k]; const p = toPos(v); inp.value = p; inp.style.setProperty('--p', (p / steps * 100) + '%'); const tx = c.fmt ? c.fmt(v) : String(v); out.textContent = tx; inp.setAttribute('aria-valuetext', tx); };
    inp.addEventListener('input', () => { let v = fromPos(+inp.value); if (c.log && c.round) v = c.round(v); c.st[c.k] = v; CT.sync(c.k); c.onInput && c.onInput(v); });
    (CT.reg[c.k] = CT.reg[c.k] || []).push(sync);
    sync();
    return { row, inp, sync };
  },
  seg(parent, c) {
    /* c: {k, st, label, opts:[[val,label]], onInput} */
    const row = H('div', { class: 'ctl' });
    row.innerHTML = (c.label ? `<span class="lab">${c.label}</span>` : '') + `<div class="seg" role="group" aria-label="${esc(c.label || '')}">${c.opts.map(([v, l]) => `<button type="button" data-v="${esc(v)}">${l}</button>`).join('')}</div>`;
    parent.appendChild(row);
    const sync = () => $$('button', row).forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(c.st[c.k]))));
    $$('button', row).forEach(b => b.addEventListener('click', () => { const raw = b.getAttribute('data-v'); const v = typeof c.opts[0][0] === 'number' ? +raw : raw; c.st[c.k] = v; CT.sync(c.k); c.onInput && c.onInput(v); }));
    (CT.reg[c.k] = CT.reg[c.k] || []).push(sync); sync();
    return row;
  },
  toggle(parent, c) {
    const b = H('button', { type: 'button', class: 'tgl', 'aria-pressed': String(!!c.st[c.k]) }, `<span class="tg"></span><span>${c.label}</span>`);
    parent.appendChild(b);
    const sync = () => b.setAttribute('aria-pressed', String(!!c.st[c.k]));
    b.addEventListener('click', () => { c.st[c.k] = !c.st[c.k]; CT.sync(c.k); c.onInput && c.onInput(c.st[c.k]); });
    (CT.reg[c.k] = CT.reg[c.k] || []).push(sync); sync();
    return b;
  },
  sync(k) { (CT.reg[k] || []).forEach(f => f()); },
  syncAll() { Object.keys(CT.reg).forEach(k => CT.sync(k)); },
  ros(parent, list) {
    /* list: [{k, l, u}] -> returns setter(values) */
    const box = H('div', { class: 'ros' });
    box.innerHTML = list.map(r => `<div class="ro" data-k="${r.k}"><div class="l">${r.l}</div><div class="v"><span></span><small>${r.u || ''}</small></div></div>`).join('');
    parent.appendChild(box);
    return (vals, cls) => { list.forEach(r => { const el = $(`[data-k="${r.k}"]`, box); if (!el) return; if (vals[r.k] != null) $('.v span', el).textContent = vals[r.k]; el.className = 'ro' + (cls && cls[r.k] ? ' ' + cls[r.k] : ''); }); };
  }
};

/* ---------- SVG chart helper ---------- */
function chartSVG(o) {
  /* o: {w,h, x:[min,max,log?], y:[min,max,log?], xl, yl, xt:[ticks], yt:[ticks], fx, fy} returns {svg, X, Y, add(html)} */
  const w = o.w || 600, h = o.h || 300, m = o.m || { l: 56, r: 18, t: 16, b: 46 };
  const lx = o.x[2], ly = o.y[2];
  const X = v => m.l + (lx ? Math.log(v / o.x[0]) / Math.log(o.x[1] / o.x[0]) : (v - o.x[0]) / (o.x[1] - o.x[0])) * (w - m.l - m.r);
  const Y = v => h - m.b - (ly ? Math.log(v / o.y[0]) / Math.log(o.y[1] / o.y[0]) : (v - o.y[0]) / (o.y[1] - o.y[0])) * (h - m.t - m.b);
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.aria || o.yl + ' against ' + o.xl)}">`;
  (o.yt || []).forEach(t => { s += `<line class="gr" x1="${m.l}" x2="${w - m.r}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${m.l - 8}" y="${Y(t) + 5}" text-anchor="end">${o.fy ? o.fy(t) : t}</text>`; });
  (o.xt || []).forEach(t => { s += `<line class="gr" y1="${m.t}" y2="${h - m.b}" x1="${X(t)}" x2="${X(t)}"/><text x="${X(t)}" y="${h - m.b + 20}" text-anchor="middle">${o.fx ? o.fx(t) : t}</text>`; });
  s += `<line class="ax" x1="${m.l}" x2="${w - m.r}" y1="${h - m.b}" y2="${h - m.b}"/><line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${h - m.b}"/>`;
  s += `<text x="${(m.l + w - m.r) / 2}" y="${h - 6}" text-anchor="middle">${o.xl || ''}</text>`;
  if (o.yl) s += `<text x="${m.l + 6}" y="${m.t + 14}" class="lab">${o.yl}</text>`;
  return { open: s, X, Y, m, w, h, close: '</svg>' };
}
const poly = (pts, cls) => `<path class="${cls}" d="M${pts.filter(p => isFinite(p[0]) && isFinite(p[1])).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L')}"/>`;

/* ---------- concept row ---------- */
function renderRow() {
  const r = $('#crow');
  const chip = (id, later) => { const bn = S.path === 'beg' && BEG.includes(id) ? BEG.indexOf(id) + 1 : 0; const cur = S.cid === id && S.view === 'concept'; return `<button class="cc${later && !cur ? ' later' : ''}${S.learned.has(id) ? ' done' : ''}" type="button" data-cid="${id}" aria-current="${cur}" aria-label="${esc(SPEC.C[id].name + (S.path === 'beg' ? '' : ', ' + LVN[META[id].lv]) + (S.learned.has(id) ? ', learned' : '') + (later && !cur ? ', later' : ''))}">${bn ? `<span class="bn">${bn}</span>` : `<span class="lv lv${META[id].lv}"></span>`}${esc(META[id].short)}${ico('check', 'tk')}</button>`; };
  if (S.path === 'beg') {
    const later = ORDER.filter(id => !BEG.includes(id)), open = S.rowMore || later.includes(S.cid);
    r.innerHTML = `<div class="act">${BEG.map(id => chip(id, false)).join('')}</div><div class="act">${open ? later.map(id => chip(id, true)).join('') + `<button class="cc more" type="button" id="rowLess" aria-label="Hide the other six ideas">${ico('chevL')}Less</button>` : `<button class="cc more" type="button" id="rowMore" aria-expanded="false">+6 more</button>`}</div>`;
    const m = $('#rowMore', r); if (m) m.addEventListener('click', () => { S.rowMore = 1; renderRow(); });
    const l = $('#rowLess', r); if (l) l.addEventListener('click', () => { S.rowMore = 0; renderRow(); });
  } else {
    r.innerHTML = ACTS.map(a => `<div class="act"><button class="actn" type="button" data-act="${a.k}" data-tip="${esc(a.sub)}">${a.n}</button>${a.ids.map(id => chip(id, false)).join('')}</div>`).join('');
  }
  $$('.cc[data-cid]', r).forEach(b => b.addEventListener('click', () => go('#' + b.getAttribute('data-cid'))));
  $$('.actn[data-act]', r).forEach(b => b.addEventListener('click', () => { const a = ACTS.find(x => x.k === b.getAttribute('data-act')); go('#' + a.ids[0]); }));
  const cur = $('.cc[aria-current=true]', r); if (cur) { const rr = cur.getBoundingClientRect(), pr = r.getBoundingClientRect(); if (rr.left < pr.left + 20 || rr.right > pr.right - 30) r.scrollLeft += rr.left - pr.left - pr.width / 2 + rr.width / 2; }
}
function updateProgress() {
  const n = S.learned.size; $('#progT').textContent = n + ' / 12';
  $('#ringV').setAttribute('stroke-dashoffset', (59.69 * (1 - n / 12)).toFixed(2));
  $('#progBtn').setAttribute('aria-label', n + ' of 12 ideas learned');
}
const pathList = () => S.path === 'beg' ? BEG : ORDER;
function nextConcept(cid) { const L = pathList(); const i = L.indexOf(cid); if (i >= 0) return L[i + 1] || null; const j = ORDER.indexOf(cid); return ORDER[j + 1] || null; }
function prevConcept(cid) { const L = pathList(); const i = L.indexOf(cid); if (i >= 0) return L[i - 1] || null; const j = ORDER.indexOf(cid); return ORDER[j - 1] || null; }
const firstUnlearned = () => pathList().find(id => !S.learned.has(id)) || pathList()[0];

/* ---------- routing ---------- */
const VIEWS = ['home', 'lab', 'build', 'challenge', 'python', 'glossary'];
function parseHash(h) {
  h = (h || '').replace(/^#/, '');
  if (!h || h === 'nogl' || h === 'rm' || h === 'proof' || h === 'debug') return { view: 'home' };
  if (VIEWS.includes(h)) return { view: h };
  const m = h.match(/^(i\d{1,2})(?:-(hook|intuition|intu|engine|eng|maths|math|try|deeper|check))?$/);
  if (m && META[m[1]]) { const p = ({ intu: 'intuition', eng: 'engine', math: 'maths' })[m[2]] || m[2] || 'hook'; return { view: 'concept', cid: m[1], part: PARTS.find(x => x.suf === '-' + p) ? PARTS.find(x => x.suf === '-' + p).k : 'hook' }; }
  return null;
}
const hashFor = r => r.view === 'concept' ? '#' + r.cid + PARTS.find(p => p.k === r.part).suf : '#' + r.view;
function go(h) { const r = parseHash(h); if (!r) return; if (location.hash === hashFor(r) || (h === '#home' && !location.hash)) { route(r); return; } try { location.hash = hashFor(r); } catch (e) { route(r); } }
W_.addEventListener('hashchange', () => { const r = parseHash(location.hash); if (r) route(r); });
let lastRouteKey = '';
function route(r) {
  const prev = { view: S.view, cid: S.cid, part: S.part };
  S.view = r.view; S.cid = r.cid || null; S.part = r.part || 'hook';
  const key = S.view + ':' + S.cid + ':' + S.part; const same = key === lastRouteKey; lastRouteKey = key;
  if (S.view === 'concept') store.set('jet-mod-I-last', hashFor(S));
  if (S.view === 'concept') { (S.seen[S.cid] = S.seen[S.cid] || {})[S.part] = 1; }
  closeMenu(); closeSearch();
  if (DEMO.cur && (S.view !== 'concept' || S.cid !== DEMO.cur.cid || S.part !== 'try')) DEMO.cancel();
  renderRow();
  safe('sheet', () => renderSheet(prev));
  safe('stage', () => applyStage(prev));
  if (!same) { const b = $('#shb'); if (b) b.scrollTop = 0; }
  computeSafe();
  if (!same && S.view === 'concept') { const h1 = $('#h1'); if (h1 && D_.activeElement && D_.activeElement !== D_.body && !$('#crow').contains(D_.activeElement)) h1.focus({ preventScroll: true }); }
}

/* ---------- stage coupling ---------- */
function applyStage(prev) {
  if (!W_.STAGE) return;
  if (S.view === 'concept') {
    const T = TRY[S.cid];
    const st = T.state(), B = T.beats && T.beats[S.part];
    if (B && B.patch && (!prev || prev.cid !== S.cid || prev.part !== S.part)) { Object.assign(st, typeof B.patch === 'function' ? B.patch(st) : B.patch); safe('calc', () => T.calc && T.calc(st)); CT.syncAll(); }
    const pose = (B && B.pose) || (T.pose && T.pose(st, S.part)) || SPEC.C[S.cid].pose;
    STAGE.show(T.set || SPEC.C[S.cid].set, pose);
    STAGE.highlight(B && B.hl);
    T.push(st, S.part); T.beatUpd && T.beatUpd();
    AUD.scene(T.snd ? safe('snd', () => T.snd(st, S.part)) || {} : {});
    setDock(S.part === 'try' || S.part === 'deeper' || S.part === 'check' ? T : null);
  } else if (S.view === 'home') {
    STAGE.highlight(null); STAGE.show('A', 'hook'); AUD.silence(); HOOK.push(); setDock(null);
  } else if (S.view === 'lab') { STAGE.highlight(null); AUD.silence(); STAGE.show('A', 'i8'); STAGE.set({ mode: 'i8', rings: 1, ringMode: 'omni', ringLevel: .7, U: 300, fat: .7, jet: 1, mic: 1, stream: 0, deploy: 0, dist: 0, liner: 0, chevron: 0, modeOn: 0, drag: 0, rs: 1 }); setDock(null); }
  else if (S.view === 'build' || S.view === 'challenge') { STAGE.highlight(null); AUD.silence(); STAGE.show('C', 'i4'); TRY.i4.push(TRY.i4.state(), 'try'); if (S.view === 'challenge' && typeof CHAL !== 'undefined') CHAL.push(); setDock(null); }
  else if (S.view === 'python') { STAGE.highlight(null); AUD.silence(); STAGE.show('B', 'i2'); TRY.i2.push(TRY.i2.state(), 'try'); setDock(null); }
  else { STAGE.highlight(null); AUD.silence(); STAGE.show('A', 'i1'); TRY.i1.push(TRY.i1.state(), 'hook'); setDock(null); }
}
function setDock(T) {
  const d = $('#dock');
  const unlocked = T && ((S.pred[S.cid] != null && S.predDone && S.predDone[S.cid]) || (S.part === 'check' && T.doit));
  if (!unlocked || !T.dock) { d.classList.remove('on'); d.innerHTML = ''; d.dataset.cid = ''; computeLayout(); return; }
  const key = S.cid + ':' + S.path;
  if (d.dataset.cid !== key) {
    d.innerHTML = ''; d.dataset.cid = key;
    const st = T.state();
    T.dock.forEach(k => { const c = T.ctl[k]; if (c) CT.slider(d, Object.assign({}, c, { k, st, label: (isBegC(S.cid) && BEGLBL[k]) || c.label, onInput: () => { T.touched = 1; T.update(); } })); });
  } else T.dock.forEach(k => CT.sync(k));
  d.classList.add('on'); computeLayout();
}

/* ---------- sheet rendering ---------- */
function renderSheet(prev) {
  const shh = $('#shh'), col = $('#col'), ft = $('#sfoot');
  CT.reset();
  if (S.view === 'concept') return renderConcept(prev);
  const titles = { home: '', lab: 'Phone noise lab', build: 'Build a C-D nozzle', challenge: 'Design challenge: size a nozzle', python: 'Python exercises', glossary: 'Glossary' };
  if (S.view === 'home') { shh.innerHTML = ''; shh.style.display = 'none'; }
  else {
    shh.style.display = '';
    shh.innerHTML = `<div class="crumb"><button class="btn-q" type="button" data-go="#home" style="margin-left:-10px">${ico('chevL')}Module home</button><span class="lvpill">${{ lab: 'Apply it · Intermediate', build: 'Apply it · Beginner + Advanced', challenge: 'Apply it · Advanced', python: 'Apply it · Int to Grad', glossary: 'Reference' }[S.view]}</span></div><h1 class="h1x" id="h1" tabindex="-1">${titles[S.view]}</h1><div style="height:10px"></div>`;
  }
  col.innerHTML = ''; col.className = 'col view';
  if (S.view === 'home') HOOK.render(col);
  else if (S.view === 'glossary') renderGlossary(col);
  else LABS[S.view](col);
  ft.innerHTML = S.view === 'home'
    ? (() => { const last = store.get('jet-mod-I-last'), lr = last && parseHash(last); const cont = lr && lr.view === 'concept'; return `<div class="mid" style="justify-content:space-between"><span class="fprog">${S.learned.size ? S.learned.size + ' of 12 learned' : S.path === 'beg' ? '6 ideas · Beginner path' : '12 ideas · 4 acts'}</span><button class="btn-p" type="button" data-go="${cont ? last : '#' + firstUnlearned()}">${cont ? 'Continue: ' + esc(META[lr.cid].short) : 'Start the module'}${ico('chev')}</button></div>`; })()
    : `<button class="btn-q" type="button" data-go="#home">${ico('chevL')}Home</button><div class="mid"><button class="btn-p" type="button" data-go="#${firstUnlearned()}">Back to the ideas${ico('chev')}</button></div>`;
  bindGo(shh); bindGo(col); bindGo(ft);
}
function bindGo(root) { $$('[data-go]', root).forEach(b => { if (b._go) return; b._go = 1; b.addEventListener('click', e => { e.preventDefault(); go(b.getAttribute('data-go')); }); }); }
/* parts shown on the current path: the Beginner path skips the folded maths and deeper pages and tries before it reads */
const BEG_PARTS = ['hook', 'intu', 'try', 'eng', 'check'];
const isBegC = cid => S.path === 'beg' && BEG.includes(cid);
const visibleParts = cid => isBegC(cid) ? BEG_PARTS.map(k => PARTS.find(p => p.k === k)) : PARTS;
const partHash = (cid, k) => '#' + cid + PARTS.find(p => p.k === k).suf;
const savePred = () => { store.set('jet-mod-I-pred', JSON.stringify(S.pred)); store.set('jet-mod-I-predok', JSON.stringify(S.predDone || {})); };
function relPart(d) { const VP = visibleParts(S.cid), i = VP.findIndex(p => p.k === S.part); const n = VP[(i < 0 ? 0 : i) + d]; if (n) go(partHash(S.cid, n.k)); else if (d > 0) { const nx = nextConcept(S.cid); if (nx) go('#' + nx); } else { const pv = prevConcept(S.cid); if (pv) go(partHash(pv, visibleParts(pv).slice(-1)[0].k)); } }
/* micro-animations of the everyday analogy (SVG, CSS-animated, still under reduced motion) */
const ANALOGY = {
  i4: `<svg viewBox="0 0 240 90" class="ana" aria-hidden="true"><path d="M8 38h86l18 6v6l-18 6H8z" class="an-hose"/><path class="an-thumb" d="M96 28c10-2 18 4 20 14l-6 2c-2-6-8-9-14-8z"/><g class="an-jet"><path d="M114 47c30 0 60 4 118 16" /><path d="M114 47c30 0 60-2 118 4" /></g><text x="8" y="84">squeeze the exit: the water flies further</text></svg>`,
  i8: `<svg viewBox="0 0 240 90" class="ana" aria-hidden="true"><ellipse cx="120" cy="44" rx="6" ry="3" class="an-dot"/><g class="an-rip"><ellipse cx="120" cy="44" rx="20" ry="9"/><ellipse cx="120" cy="44" rx="20" ry="9"/><ellipse cx="120" cy="44" rx="20" ry="9"/></g><text x="8" y="84">a pebble's ripples: pressure waves in air</text></svg>`,
  i1: `<svg viewBox="0 0 240 90" class="ana" aria-hidden="true"><path d="M150 26h70v36h-70z" class="an-hose"/><path d="M150 26c-6 0-10 4-10 18s4 18 10 18" class="an-lip"/><g class="an-sip"><path d="M40 14c50 4 80 14 104 26"/><path d="M30 44h112"/><path d="M40 76c50-4 80-14 104-26"/><path d="M168 10c-14 2-22 10-26 26"/><path d="M168 80c-14-2-22-10-26-26"/></g><text x="8" y="88">a straw sips from every direction</text></svg>`,
  i7: `<svg viewBox="0 0 240 90" class="ana" aria-hidden="true"><path d="M40 56h150l14-14H160l-16-14H84L64 42H40z" class="an-hose"/><rect x="92" y="16" width="56" height="12" rx="4" class="an-box"/><circle cx="76" cy="60" r="8" class="an-dot"/><circle cx="168" cy="60" r="8" class="an-dot"/><g class="an-drag"><path d="M200 22h28"/><path d="M200 22l6-4M200 22l6 4"/></g><text x="8" y="86">a roof box: it carries more, and it drags</text></svg>`,
  i6: `<svg viewBox="0 0 240 90" class="ana" aria-hidden="true"><path d="M8 38h110v12H8z" class="an-hose"/><path class="an-thumb" d="M128 22c14 4 18 14 18 22s-4 18-18 22l-4-6c8-3 12-9 12-16s-4-13-12-16z"/><g class="an-rev"><path d="M126 36c-12-10-30-16-52-18"/><path d="M126 52c-12 10-30 16-52 18"/></g><text x="8" y="86">cup your hand over a hose: the water turns back</text></svg>`,
  i11: `<svg viewBox="0 0 240 90" class="ana" aria-hidden="true"><path d="M8 66h224" class="an-lip"/><g class="an-mic"><path d="M50 66v-10"/><circle cx="50" cy="53" r="4"/><path d="M130 66v-10"/><circle cx="130" cy="53" r="4"/><path d="M200 66v-10"/><circle cx="200" cy="53" r="4"/></g><g class="an-plane"><path d="M0 0h22l6-3h4l-3 3h6v3H0z"/></g><text x="8" y="86">a driving test, judged at three set points</text></svg>`
};
function beatBox(cid, part) {
  const T = TRY[cid], B = T.beats && T.beats[part]; if (!B) return null;
  const box = H('div', { class: 'beat' });
  box.innerHTML = `<div class="k">${ico('target')}Try it on the model</div><p class="bp">${B.prompt}</p><div class="bctl"></div><p class="bl" aria-live="polite"></p>`;
  const c = B.ctl && T.ctl[B.ctl];
  if (c) { const o = Object.assign({}, c, { k: B.ctl, st: T.st, label: (isBegC(cid) && BEGLBL[B.ctl]) || c.label, onInput: () => { T.touched = 1; T.update(); } }); c.opts ? CT.seg($('.bctl', box), o) : CT.slider($('.bctl', box), o); }
  T.beatEl = $('.bl', box);
  return box;
}
function renderConcept(prev) {
  const cid = S.cid, C = SPEC.C[cid], M = META[cid], shh = $('#shh'), col = $('#col'), ft = $('#sfoot');
  shh.style.display = '';
  const VP = visibleParts(cid), phone = LAY.cls === 'phone', beg = isBegC(cid);
  let pi = VP.findIndex(p => p.k === S.part);
  const act = ACTOF[cid];
  const pos = beg ? `Beginner path · ${BEG.indexOf(cid) + 1} of 6` : `Act ${ACTS.indexOf(act) + 1} · ${act.n}`;
  const segs = VP.map((p, i) => `<button class="sg${i === pi ? ' cur' : S.seen[cid] && S.seen[cid][p.k] ? ' seen' : ''}" type="button" data-go="${partHash(cid, p.k)}" aria-label="${i + 1} of ${VP.length}: ${p.n}"${i === pi ? ' aria-current="step"' : ''}><i></i></button>`).join('');
  /* the desktop bar is a read-only picture of progress (the step tabs above it are the controls), so its parts are spans */
  const segsD = VP.map((p, i) => `<span class="sg${i === pi ? ' cur' : S.seen[cid] && S.seen[cid][p.k] ? ' seen' : ''}"><i></i></span>`).join('');
  const curName = pi >= 0 ? VP[pi].n : PARTS.find(p => p.k === S.part).n;
  if (phone) {
    shh.innerHTML = `<div class="phead"><button type="button" class="ptl" id="partsBtn" aria-expanded="false" aria-controls="partList"><span class="pn">${beg ? (BEG.indexOf(cid) + 1) + '/6' : META[cid].short}</span><span class="nm" id="h1" tabindex="-1">${esc(beg ? META[cid].short : C.name)}</span><span class="pp">· ${curName}</span>${ico('chevD')}</button></div>
      <div class="segbar" role="group" aria-label="Parts of this idea">${segs}</div>
      <div class="plist" id="partList" hidden>${VP.map((p, i) => `<button type="button" class="pli${i === pi ? ' cur' : ''}" data-go="${partHash(cid, p.k)}"><span class="n">${i + 1}</span>${p.n}${S.seen[cid] && S.seen[cid][p.k] ? ico('check') : ''}</button>`).join('')}<p class="cap" style="margin:6px 0 4px">${esc(C.name)} · ${pos}</p></div>`;
    const pb = $('#partsBtn', shh); pb.addEventListener('click', () => { const l = $('#partList', shh), o = l.hidden; l.hidden = !o; pb.setAttribute('aria-expanded', String(o)); });
  } else {
    shh.innerHTML = `<div class="crumb"><span>${pos}</span>${beg ? '<span class="lvpill begp">Beginner path</span>' : `<span class="lvpill">${lvDot(M.lv)}${LVN[M.lv]}</span>`}</div><h1 class="h1x" id="h1" tabindex="-1">${esc(C.name)}</h1>
    <div class="steps" role="tablist" aria-label="Parts of this idea">${VP.map((p, i) => `<button class="stp${S.seen[cid] && S.seen[cid][p.k] ? ' seen' : ''}" type="button" role="tab" title="${i + 1} ${p.n}" data-go="${partHash(cid, p.k)}" aria-current="${i === pi ? 'step' : 'false'}" aria-selected="${i === pi}"><span class="n">${i + 1}</span><span class="t">${p.n}</span></button>`).join('')}</div>
    <div class="segbar d" aria-hidden="true">${segsD}</div>`;
    const cur = $('.stp[aria-current=step]', shh); if (cur) setTimeout(() => { const s = $('.steps', shh); if (s) s.scrollLeft = cur.offsetLeft - s.clientWidth / 2 + cur.clientWidth / 2; }, 0);
  }
  col.innerHTML = ''; col.className = 'col view';
  const lvp = (lv, extra) => beg ? '' : `<span class="lvpill">${lvDot(lv)}${LVN[lv]}${extra || ''}</span>`;
  const head = (n, lv, extra) => phone ? '' : `<div class="ph"><h2>${n}</h2>${lv ? lvp(lv, extra) : (beg ? '' : '<span class="lvpill">Mixed levels</span>')}</div>`;
  const p = S.part;
  const anb = () => `<div class="anb">${ANALOGY[cid] && beg ? ANALOGY[cid] : ''}<div class="k">${ico('bulb')}You already know this</div><p>${SPEC.BR[cid].e}</p></div>`;
  if (p === 'hook') {
    col.innerHTML = `${head('Hook', 1)}${beg ? '' : `<div class="pre">Builds on: ${M.pre.map(id => PRE[id] ? `<a class="chip" href="${TREE}#concept-${id}">${ico('tree')}${id} ${esc(PRE[id])}</a>` : `<button class="chip" type="button" data-go="#${id}">${ico('chevR')}${esc(SPEC.C[id].name)}</button>`).join('')}</div>`}
      <div class="lead">${C.hook.replace(/^<p>|<\/p>$/g, '')}</div>`;
    const bb = beatBox(cid, 'hook'); if (bb) col.appendChild(bb);
    col.insertAdjacentHTML('beforeend', anb());
  } else if (p === 'intu') {
    col.innerHTML = `${head('Intuition', 1)}<div class="mx pt">${C.intu}</div>`;
    const bb = beatBox(cid, 'intu'); if (bb) col.appendChild(bb);
    col.insertAdjacentHTML('beforeend', `<div class="contra"><div class="k">The contrary clue</div><p>${SPEC.BR[cid].c}</p></div>` + (beg ? `<div class="tilebox"><div class="k" style="font:600 14px/16px var(--f-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--s-ink-2);margin:0 0 6px">The rule in plain words</div><p class="pt" style="margin:0">${PLAIN[cid]}</p></div>` : ''));
  } else if (p === 'eng') {
    col.innerHTML = `${head('In the engine' + (C.engT ? ' ' + C.engT : ''), 2)}<div class="mx pt">${C.eng}</div>`;
    const bb = beatBox(cid, 'eng'); if (bb) col.insertBefore(bb, col.children[phone ? 1 : 2] || null);
  } else if (p === 'maths') {
    const showFull = S.path === 'all' || M.lv <= 2 || S.mathsOpen === cid;
    col.innerHTML = `${head('The maths', M.lv)}<div class="tilebox"><div class="k" style="font:600 14px/16px var(--f-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--s-ink-2);margin:0 0 6px">In plain words</div><p class="pt" style="margin:0">${PLAIN[cid]}</p></div>` +
      (showFull ? `<div class="mx">${C.maths}</div>` : `<button class="btn-s" type="button" id="showMaths">${ico('eye')}Show the maths</button>`);
    const sm = $('#showMaths', col); if (sm) sm.addEventListener('click', () => { S.mathsOpen = cid; renderConcept(); });
  } else if (p === 'try') {
    col.innerHTML = `${head('Try it: ' + esc(C.tryName), 2, '')}`;
    renderTry(col, cid);
  } else if (p === 'deeper') {
    const begFold = S.path === 'beg' && !S.deepOpen;
    const lvl = `<div class="pre"><span class="lvpill">${lvDot(M.lv)}${LVN[M.lv]} idea</span> Builds on: ${M.pre.map(id => PRE[id] ? `<a class="chip" href="${TREE}#concept-${id}">${ico('tree')}${id} ${esc(PRE[id])}</a>` : `<button class="chip" type="button" data-go="#${id}">${ico('chevR')}${esc(SPEC.C[id].name)}</button>`).join('')}</div>`;
    const inner = `${lvl}<div class="mx">${C.deeper}</div>${C.refs ? `<div class="refs mx">${C.refs}</div>` : ''}${C.oq ? `<div class="fold" style="margin-top:14px" open><summary>${lvp(5)}Open questions${ico('chevR')}</summary><div class="fb mx">${C.oq.replace(/^<p>(.)/, (m, c) => '<p>' + c.toUpperCase())}</div></div>` : ''}`;
    col.innerHTML = `${head('Go deeper', 4)}` + (begFold ? `<p class="pt">This part is for graduate study: the derivations, the primary papers and what nobody knows yet. It is folded on the Beginner path.</p><button class="btn-s" type="button" id="unfold">${ico('book')}Unfold it anyway</button>` : inner);
    const u = $('#unfold', col); if (u) u.addEventListener('click', () => { S.deepOpen = 1; renderConcept(); });
  } else if (p === 'check') {
    col.innerHTML = head('Check yourself', 0);
    renderQuiz(col, cid);
  }
  /* footer: the primary button always names its destination */
  const pv = prevConcept(cid), nx = nextConcept(cid);
  const np = pi >= 0 ? VP[pi + 1] : null, bp = pi > 0 ? VP[pi - 1] : null;
  ft.innerHTML = `<button class="sib" type="button" ${pv ? `data-go="#${pv}" aria-label="Previous idea: ${esc(SPEC.C[pv].name)}" data-tip="Previous idea"` : 'aria-disabled="true" aria-label="No previous idea"'}>${ico('chevL')}</button>
    ${bp && !phone ? `<button class="btn-q" type="button" data-go="${partHash(cid, bp.k)}">Back</button>` : ''}
    <div class="mid">${np ? `<button class="btn-p" type="button" id="nextBtn" data-go="${partHash(cid, np.k)}">Next: ${np.n}${ico('chev')}</button>` : nx ? `<button class="btn-p" type="button" data-go="#${nx}">Next idea${phone ? '' : ': ' + esc(META[nx].short)}${ico('chev')}</button>` : `<button class="btn-p" type="button" data-go="#home">${S.path === 'beg' && pi >= 0 ? 'Finish the path' : 'Module home'}${ico('chev')}</button>`}</div>
    <button class="sib" type="button" ${nx ? `data-go="#${nx}" aria-label="Next idea: ${esc(SPEC.C[nx].name)}" data-tip="Next idea"` : 'aria-disabled="true" aria-label="No next idea"'}>${ico('chevR')}</button>`;
  bindGo(shh); bindGo(col); bindGo(ft);
}

/* ---------- predict-first: tap, watch the experiment, see the verdict ---------- */
const DEMO = {
  cur: null,
  run(cid, done) {
    const T = TRY[cid], steps = T.demo || []; DEMO.cancel();
    const tok = DEMO.cur = { cid }; let i = 0; const st = T.st;
    const fin = () => { if (DEMO.cur === tok) DEMO.cur = null; STAGE.caption(''); done && done(); };
    const next = () => {
      if (DEMO.cur !== tok) return;
      if (i >= steps.length || S.cid !== cid || S.part !== 'try') return fin();
      const s = steps[i++]; if (s.pre) { s.pre(st); safe('calc', () => T.calc(st)); CT.syncAll(); }
      STAGE.caption(typeof s.cap === 'string' ? s.cap : '');
      const from = {}; for (const k in s.to) from[k] = st[k];
      const dur = S.rm ? 0 : (s.dur == null ? 1600 : s.dur), t0 = now();
      const tick = () => {
        if (DEMO.cur !== tok) return;
        const k = dur ? clamp((now() - t0) / dur, 0, 1) : 1, e = smooth(k);
        for (const key in s.to) {
          const a = from[key], b = s.to[key];
          if (typeof a === 'number' && typeof b === 'number') { let v = s.log ? a * Math.pow(b / a, e) : a + (b - a) * e; const c = T.ctl[key]; if (c && !c.log && c.step >= 1) v = Math.round(v); st[key] = k >= 1 ? b : v; }
          else st[key] = k >= .5 ? b : a;
        }
        CT.syncAll(); T.update();
        if (k < 1) DEMO.raf = requestAnimationFrame(tick);
        else { if (typeof s.cap === 'function') STAGE.caption(safe('cap', () => s.cap(st)) || ''); DEMO.t = setTimeout(next, S.rm ? 1400 : (s.hold == null ? 900 : s.hold)); }
      };
      tick();
    };
    next();
  },
  cancel() { DEMO.cur = null; cancelAnimationFrame(DEMO.raf); clearTimeout(DEMO.t); if (W_.STAGE && STAGE.caption) STAGE.caption(''); }
};
function verdictHTML(cid) {
  const P = PREDICT[cid], c = S.pred[cid], right = c === P.a;
  const res = right ? 'Right.' : (P.res && P.res[c]) || `The model says: ${P.o[P.a]}.`;
  return `<div class="verdict ${right ? 'ok' : 'no'}" role="status"><span class="vi">${ico(right ? 'check' : 'x')}</span><div class="vt"><b>You said: ${esc(P.o[c])}. ${res}</b> <span>${P.why}</span></div><button class="btn-q vr" type="button" id="replay" aria-label="Replay the experiment">${ico('reset')}<span>Replay</span></button></div>`;
}
function renderTry(col, cid) {
  const P = PREDICT[cid], T = TRY[cid];
  const chosen = S.pred[cid];
  if (chosen != null && !(S.predDone && S.predDone[cid]) && !(DEMO.cur && DEMO.cur.cid === cid)) { (S.predDone = S.predDone || {})[cid] = 1; savePred(); }
  const resolved = chosen != null && S.predDone && S.predDone[cid];
  const box = H('div', { class: 'predict' + (resolved ? ' done' : '') });
  if (resolved) box.innerHTML = verdictHTML(cid);
  else box.innerHTML = `<div class="k">${ico('target')}Predict first</div><p class="q">${P.q}</p><div class="opts">${P.o.map((o, i) => `<button class="opt${chosen === i ? ' sel' : ''}" type="button" data-i="${i}" ${chosen != null ? 'disabled' : ''}><span class="lt">${'ABCD'[i]}</span><span>${o}</span></button>`).join('')}</div>` + (chosen != null ? `<div class="running" role="status"><span class="spin"></span>Running the experiment on the model…</div>` : '');
  col.appendChild(box);
  const wrap = H('div', { class: resolved ? 'unl' : 'locked' });
  const inner = H('div', { class: 'inner' });
  wrap.appendChild(inner);
  if (!resolved) wrap.insertAdjacentHTML('afterbegin', `<div class="lockcover">${ico('lock')}<br>${chosen == null ? 'Make your prediction to unlock the controls.' : 'Watch the model…'}</div>`);
  col.appendChild(wrap);
  safe('try ' + cid, () => T.build(inner, !!resolved));
  if (resolved && LAY.cls === 'phone') labLayout(col, box, inner, cid);
  const finish = () => { (S.predDone = S.predDone || {})[cid] = 1; savePred(); const right = S.pred[cid] === P.a; AUD.blip(right ? 'chime' : 'soft'); haptic(right ? 20 : [10, 40, 10]); if (S.cid === cid && S.part === 'try') { renderConcept(); applyStage(); computeSafe(); const sh = $('#shb'); if (sh) sh.scrollTop = 0; } };
  $$('.opt', box).forEach(b => b.addEventListener('click', () => {
    S.pred[cid] = +b.getAttribute('data-i'); savePred();
    renderConcept(); applyStage(); computeSafe();
    const sh = $('#shb'); if (sh) sh.scrollTop = 0;
    DEMO.run(cid, finish);
  }));
  const rp = $('#replay', box); if (rp) rp.addEventListener('click', () => { if (S.predDone) delete S.predDone[cid]; renderConcept(); applyStage(); computeSafe(); DEMO.run(cid, finish); });
}
/* phone: pinned verdict, status and readouts, then Controls / Chart / Goals tabs instead of one long scroll */
function labLayout(col, box, inner, cid) {
  const pin = H('div', { class: 'lpin' }); pin.appendChild(box);
  $$('[data-pane=pin]', inner).forEach(e => pin.appendChild(e));
  const st = $('.status', pin); if (st) st.addEventListener('click', () => st.classList.toggle('open'));
  const has = k => k === 'controls' ? !!Array.from(inner.children).some(e => !e.dataset.pane) : !!$(`[data-pane=${k}]`, inner);
  const tabs = [['controls', 'Controls'], ['chart', 'Chart'], ['goals', 'Goals']].filter(t => has(t[0]));
  const cur = (S.labTab && S.labTab[cid]) || 'controls';
  const tb = H('div', { class: 'ltabs', role: 'tablist', 'aria-label': 'Lab panels' });
  tb.innerHTML = tabs.map(([k, n]) => `<button type="button" role="tab" data-t="${k}" aria-selected="${k === cur}">${n}</button>`).join('');
  pin.appendChild(tb);
  col.insertBefore(pin, col.querySelector('.unl'));
  const show = k => { inner.dataset.tab = k; $$('button', tb).forEach(b => b.setAttribute('aria-selected', String(b.dataset.t === k))); (S.labTab = S.labTab || {})[cid] = k; };
  $$('button', tb).forEach(b => b.addEventListener('click', () => show(b.dataset.t)));
  show(tabs.find(t => t[0] === cur) ? cur : 'controls');
}
/* kept for older call sites: the pinned verdict chip now carries the answer */
function predictVerdict(cid) { return ''; }

/* ---------- quizzes: a miss explains itself and lets you retry; the second miss reveals ---------- */
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function shuffled(arr, seed) { const a = arr.map((x, i) => [x, i]); let s = seed || 1; for (let i = a.length - 1; i > 0; i--) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function quizList(cid) {
  const allQs = SPEC.C[cid].quiz.map((q, i) => Object.assign({ i }, q));
  let qs = isBegC(cid) ? allQs.filter(q => q.lv === 1) : S.path === 'all' ? allQs : allQs.filter(q => q.lv <= 3);
  if (qs.length < 2) qs = allQs.filter(q => q.lv <= 3).length ? allQs.filter(q => q.lv <= 3) : allQs;
  return qs;
}
function renderQuiz(col, cid) {
  const qs = quizList(cid);
  const hidden = SPEC.C[cid].quiz.length - qs.length;
  const res = S.quiz[cid] = S.quiz[cid] || {};
  const score = H('div', { class: 'score' }); col.appendChild(score);
  const upd = () => {
    const done = qs.filter(q => res[q.i] && (res[q.i].ok || res[q.i].tries >= 2)).length, first = qs.filter(q => res[q.i] && res[q.i].first).length;
    score.innerHTML = `<span>${done} of ${qs.length} answered · ${first} right first time</span><span class="bar"><i style="width:${done / qs.length * 100}%"></i></span>`;
    if (done === qs.length) finish(first === qs.length);
  };
  qs.forEach((q, n) => {
    const el = H('div', { class: 'quiz' });
    const opts = shuffled(q.o, hashStr(cid + q.i));
    el.innerHTML = `<div class="qh">Question ${n + 1}${isBegC(cid) ? '' : ` · ${q.kind} · <span class="lvpill">${lvDot(q.lv)}${LVN[q.lv]}</span>`}</div><p class="q">${q.q}</p><div class="opts" role="group">${opts.map(([o, oi], k) => `<button class="opt" type="button" data-oi="${oi}"><span class="lt">${'ABCD'[k]}</span><span>${o.t}</span></button>`).join('')}</div><div class="fx" aria-live="polite"></div>`;
    col.appendChild(el);
    const right = q.o.find(x => x.ok);
    const paint = () => {
      const r = res[q.i]; const fx = $('.fx', el);
      const wrongs = (r && r.wrong) || [];
      const reveal = r && (r.ok || r.tries >= 2);
      $$('.opt', el).forEach(b => { const bi = +b.getAttribute('data-oi'); b.classList.toggle('right', !!reveal && q.o[bi].ok); b.classList.toggle('wrong', wrongs.includes(bi)); b.disabled = !!reveal || wrongs.includes(bi); });
      if (!r) { fx.innerHTML = ''; return; }
      if (r.ok) {
        const others = q.o.filter(x => !x.ok).map(x => `<li><b>${x.t}:</b> ${x.x}</li>`).join('');
        fx.innerHTML = `<p class="expl ok"><b>${r.tries > 1 ? 'Got it' : 'Right'}: ${right.t}.</b> ${right.x || ''}</p>${others ? `<details class="fold" style="margin-top:8px"><summary>Why the others are wrong${ico('chevR')}</summary><div class="fb"><ul class="mx" style="margin:0;padding-left:18px">${others}</ul></div></details>` : ''}`;
      } else if (r.tries >= 2) {
        const o = q.o[r.last];
        fx.innerHTML = `<p class="expl bad"><b>Not this time.</b> ${o.x}</p><p class="expl"><b>The answer: ${right.t}.</b> ${right.x || ''}</p>`;
      } else {
        const o = q.o[r.last];
        fx.innerHTML = `<p class="expl bad"><b>Not quite.</b> ${o.x} <b>Have another go.</b></p>`;
      }
    };
    paint();
    $$('.opt', el).forEach(b => b.addEventListener('click', () => {
      const oi = +b.getAttribute('data-oi'), ok = q.o[oi].ok;
      const r = res[q.i] || { tries: 0, wrong: [] }; if (r.ok || r.tries >= 2) return;
      r.tries++; r.last = oi; if (r.first == null) r.first = ok; if (ok) r.ok = true; else r.wrong = (r.wrong || []).concat([oi]);
      res[q.i] = r; saveQuiz(); paint(); upd(); haptic(ok ? 15 : [8, 30, 8]);
    }));
  });
  /* one question answered on the model itself */
  const T = TRY[cid], DI = T.doit;
  if (DI) {
    const card = H('div', { class: 'quiz doit' });
    card.innerHTML = `<div class="qh">${ico('flag')}Do it on the model</div><p class="q">${DI.t}</p><p class="cap" style="margin:0 0 8px">${DI.hint || 'Use the controls on the stage.'}</p><div class="fx" aria-live="polite"></div>`;
    col.appendChild(card);
    const check = () => { const ok = !!safe('doit', () => { try { return DI.test(T.st); } catch (e) { if (T.calc) T.calc(T.st); return DI.test(T.st); } }); if (ok && !res.doit && T.touched) { res.doit = 1; saveQuiz(); AUD.blip('chime'); STAGE.burst && STAGE.burst('ok'); haptic(20); } card.classList.toggle('done', !!res.doit); $('.fx', card).innerHTML = res.doit ? `<p class="expl ok"><b>Done.</b> ${DI.msg || ''}</p>` : ''; };
    T.onUpd = () => { if (S.view === 'concept' && S.cid === cid && S.part === 'check') check(); };
    check();
  }
  if (hidden && !isBegC(cid)) col.insertAdjacentHTML('beforeend', `<p class="cap" style="margin-top:0">${hidden} graduate-level question${hidden > 1 ? 's are' : ' is'} hidden on the Beginner path.</p>`);
  const endBox = H('div', { id: 'quizEnd' }); col.appendChild(endBox);
  const finish = allFirst => {
    if (allFirst && !S.learned.has(cid)) { S.learned.add(cid); saveLearned(); updateProgress(); renderRow(); toast('Learned: ' + esc(SPEC.C[cid].name) + '. Nice work.', 'check'); }
    renderEnd();
  };
  const renderEnd = () => {
    const nx = nextConcept(cid);
    endBox.innerHTML = (S.learned.has(cid) ? `<div class="learned">${ico('check')}Marked as learned</div>` : `<button class="btn-s" type="button" id="markL" style="margin:6px 0 4px">${ico('check')}Mark as learned</button>`) +
      (nx ? `<button class="nextcard" type="button" data-go="#${nx}"><span class="tx"><span class="k">Next up</span><b>${esc(SPEC.C[nx].name)}</b><span class="r">Because ${META[nx].why}.</span></span>${ico('chev')}</button>` : `<button class="nextcard" type="button" data-go="#home"><span class="tx"><span class="k">You finished the path</span><b>${S.path === 'beg' ? 'Switch to "Show all" for the other six ideas' : 'Try the Apply-it pages'}</b><span class="r">Noise lab, a nozzle you can build, a design challenge and Python.</span></span>${ico('chev')}</button>`);
    const m = $('#markL', endBox); if (m) m.addEventListener('click', () => { S.learned.add(cid); saveLearned(); updateProgress(); renderRow(); renderEnd(); });
    bindGo(endBox);
  };
  upd(); renderEnd();
}
const haptic = p => { try { if (!S.rm && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) {} };

/* ---------- glossary ---------- */
function renderGlossary(col) {
  col.innerHTML = `<p class="pt">${GLOSS.length} terms from this module, each linked to the idea that teaches it.</p><dl class="gloss">${GLOSS.slice().sort((a, b) => a[0].localeCompare(b[0])).map(([t, d, c]) => `<dt>${esc(t)}</dt><dd>${esc(d)} <a class="slnk" href="#${c}">${esc(META[c].short)}${ico('chevR')}</a></dd>`).join('')}</dl>`;
}

/* ---------- search ---------- */
function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const d = []; for (let i = 0; i <= a.length; i++) d[i] = [i]; for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
const strip = s => String(s).replace(/<[^>]+>/g, '');
let SIDX = null;
function buildIndex() {
  SIDX = [];
  ORDER.forEach(id => SIDX.push({ g: 'Ideas', t: SPEC.C[id].name, s: META[id].sum, x: strip(SPEC.BR[id].e) + ' ' + META[id].short, h: '#' + id }));
  GLOSS.forEach(([t, d, c]) => SIDX.push({ g: 'Terms', t, s: d, x: '', h: '#' + c }));
  FORMULAS.forEach(([t, f, c]) => SIDX.push({ g: 'Formulas', t, s: f, x: '', h: '#' + c + '-maths' }));
  [['Phone noise lab', 'Find fan tones in a recording; spectrum and spectrogram', '#lab'], ['Build a C-D nozzle', 'Venturi and a vacuum-driven choked nozzle', '#build'], ['Design challenge', 'Size a nozzle, dry and with reheat', '#challenge'], ['Python exercises', 'Spectrum, quasi-1D nozzle, oblique-shock inlet', '#python'], ['Glossary', 'Every term in the module', '#glossary']].forEach(([t, s, h]) => SIDX.push({ g: 'Apply it', t, s, x: '', h }));
}
function search(q) {
  q = q.trim().toLowerCase(); if (!q) return [];
  const words = q.split(/\s+/);
  const scored = [];
  SIDX.forEach(it => {
    const tt = it.t.toLowerCase(), hay = (tt + ' ' + it.s + ' ' + it.x).toLowerCase();
    let sc = 0;
    if (tt.startsWith(q)) sc += 10; else if (tt.includes(q)) sc += 7; else if (hay.includes(q)) sc += 4;
    else {
      const toks = hay.split(/[^a-z0-9µ]+/);
      let all = true;
      words.forEach(w => { if (hay.includes(w)) sc += 2; else if (w.length >= 4 && toks.some(t => t.length >= 3 && lev(w, t) <= 2)) sc += 1; else all = false; });
      if (!all) sc = 0;
    }
    if (sc) scored.push([sc, it]);
  });
  return scored.sort((a, b) => b[0] - a[0]).slice(0, 14).map(x => x[1]);
}
let selIdx = 0;
function openSearch() { if (!SIDX) buildIndex(); $('#srch').classList.add('open'); const q = $('#q'); q.value = ''; drawResults(); setTimeout(() => q.focus(), 20); }
function closeSearch() { $('#srch').classList.remove('open'); }
function drawResults() {
  const q = $('#q').value, box = $('#qres');
  if (!q.trim()) { box.innerHTML = `<div class="nores">Try <button type="button" data-q="shock">shock</button>, <button type="button" data-q="reverser">reverser</button>, <button type="button" data-q="decibel">decibel</button> or <button type="button" data-q="choked">choked</button>.</div>`; }
  else {
    const r = search(q); selIdx = 0;
    if (!r.length) box.innerHTML = `<div class="nores">Nothing for '${esc(q)}'. Try <button type="button" data-q="shock">shock</button>, <button type="button" data-q="reverser">reverser</button> or <button type="button" data-q="decibel">decibel</button>.</div>`;
    else { let g = ''; box.innerHTML = r.map((it, i) => (it.g !== g ? `<div class="gl">${g = it.g}</div>` : '') + `<button class="o" type="button" role="option" id="so${i}" aria-selected="${i === 0}" data-h="${it.h}"><span class="tx"><b>${esc(it.t)}</b><span>${esc(it.s)}</span></span>${ico('chevR')}</button>`).join(''); }
  }
  $$('[data-q]', box).forEach(b => b.addEventListener('click', () => { $('#q').value = b.getAttribute('data-q'); drawResults(); $('#q').focus(); }));
  $$('.o', box).forEach(b => b.addEventListener('click', () => { closeSearch(); go(b.getAttribute('data-h')); }));
}

/* ---------- menu (phone) ---------- */
function openMenu() {
  const m = $('#menuP');
  const theme = curTheme();
  m.innerHTML = `<div class="grab" style="display:grid"><i></i></div><h3>Path</h3><div class="seg" style="width:100%;margin:6px 0 4px"><button type="button" data-path="beg" aria-pressed="${S.path === 'beg'}" style="flex:1">Beginner path</button><button type="button" data-path="all" aria-pressed="${S.path === 'all'}" style="flex:1">Show all 12</button></div>
    <p class="cap" style="margin:6px 0 4px">${S.path === 'beg' ? 'Six ideas, essentials first; the rest stay one tap away.' : 'All 12 ideas in act order, every level shown.'}</p>
    <h3>View</h3>
    <button class="row" type="button" id="mTheme" aria-pressed="${theme === 'dark'}"><span>Dark lesson sheet</span><span class="tg"></span></button>
    <button class="row" type="button" id="mMotion" aria-pressed="${S.paused}"><span>Pause all motion</span><span class="tg"></span></button>
    <h3>Apply it</h3>
    ${[['lab', 'mic', 'Phone noise lab'], ['build', 'nozzle', 'Build a C-D nozzle'], ['challenge', 'target', 'Design challenge'], ['python', 'code', 'Python exercises'], ['glossary', 'book', 'Glossary']].map(([h, i, n]) => `<button class="row" type="button" data-go="#${h}"><span style="display:flex;gap:10px;align-items:center">${ico(i)}${n}</span>${ico('chevR')}</button>`).join('')}
    <button class="row" type="button" data-go="#home"><span style="display:flex;gap:10px;align-items:center">${ico('star')}Module home</span>${ico('chevR')}</button>
    <a class="row" href="${TREE}" style="text-decoration:none"><span style="display:flex;gap:10px;align-items:center">${ico('tree')}Knowledge tree</span>${ico('chevR')}</a>`;
  $('#menu').classList.add('open');
  $$('[data-path]', m).forEach(b => b.addEventListener('click', () => { setPath(b.getAttribute('data-path')); openMenu(); }));
  $('#mTheme', m).addEventListener('click', () => { setTheme(curTheme() === 'dark' ? 'light' : 'dark'); openMenu(); });
  $('#mMotion', m).addEventListener('click', () => { setPaused(!S.paused); openMenu(); });
  bindGo(m);
  setTimeout(() => { const f = $('button', m); f && f.focus({ preventScroll: true }); }, 30);
}
function closeMenu() { $('#menu').classList.remove('open'); }

/* ---------- theme, path, motion ---------- */
function curTheme() { const r = D_.documentElement.getAttribute('data-theme'); if (r === 'dark' || r === 'light') return r; return (W_.matchMedia && W_.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'; }
function setTheme(t) { D_.documentElement.setAttribute('data-theme', t); store.set('jet-mod-I-theme', t); if (S.view === 'concept' && S.part === 'try') { const T = TRY[S.cid]; T && T.update && T.update(); } }
function setPath(p) { S.path = p; store.set('jet-mod-I-path', p); $$('#top [data-path]').forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-path') === p))); route({ view: S.view, cid: S.cid, part: S.part }); toast(p === 'beg' ? 'Beginner path: six ideas, essentials first.' : 'Showing all 12 ideas and every level.', 'flag'); }
function setPaused(v) { S.paused = v; app().classList.toggle('paused', v); const b = $('#motionBtn'); b.setAttribute('aria-pressed', String(v)); b.innerHTML = ico(v ? 'play' : 'pause'); b.setAttribute('aria-label', v ? 'Play animation' : 'Pause all animation'); b.setAttribute('data-tip', v ? 'Play motion' : 'Pause motion'); }

/* ---------- phone sheet detents ---------- */
function setDetent(d) { S.detent = d; computeLayout(); }
function bindSheetDrag() {
  const g = $('#grab'), sh = $('#sheet');
  let y0 = null, h0 = 0, moved = false;
  const down = e => { if (LAY.cls !== 'phone') return; y0 = e.clientY; h0 = LAY.sheetPx; moved = false; sh.classList.add('dragging'); g.setPointerCapture && g.setPointerCapture(e.pointerId); };
  const move = e => { if (y0 == null) return; const dy = e.clientY - y0; if (Math.abs(dy) > 4) moved = true; const h = clamp(h0 - dy, 96, LAY.H * .92); app().style.setProperty('--sheetPx', h + 'px'); };
  const up = e => {
    if (y0 == null) return; sh.classList.remove('dragging');
    const dy = e.clientY - y0; y0 = null;
    if (!moved) { setDetent(S.detent === 'half' ? 'full' : S.detent === 'full' ? 'peek' : 'half'); return; }
    const h = h0 - dy, Hh = LAY.H; const c = [['peek', 96], ['half', Hh * .56], ['full', Hh * .92]];
    let best = c[0]; c.forEach(x => { if (Math.abs(x[1] - h) < Math.abs(best[1] - h)) best = x; });
    if (dy < -60 && S.detent === 'peek') best = ['half']; if (dy > 60 && S.detent === 'full') best = ['half'];
    setDetent(best[0]);
  };
  g.addEventListener('pointerdown', down); g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDetent(S.detent === 'half' ? 'full' : S.detent === 'full' ? 'peek' : 'half'); } });
}

/* ---------- top bar & keys ---------- */
function bindUI() {
  $('#searchBtn').addEventListener('click', openSearch);
  $('#qClose').addEventListener('click', closeSearch);
  $('#srch .dim').addEventListener('click', closeSearch);
  $('#q').addEventListener('input', drawResults);
  $('#q').addEventListener('keydown', e => {
    const opts = $$('#qres .o'); if (!opts.length) { if (e.key === 'Escape') closeSearch(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); selIdx = clamp(selIdx + (e.key === 'ArrowDown' ? 1 : -1), 0, opts.length - 1); opts.forEach((o, i) => o.setAttribute('aria-selected', String(i === selIdx))); opts[selIdx].scrollIntoView({ block: 'nearest' }); $('#q').setAttribute('aria-activedescendant', opts[selIdx].id); }
    else if (e.key === 'Enter') { e.preventDefault(); opts[selIdx].click(); }
    else if (e.key === 'Escape') closeSearch();
  });
  $$('#top [data-path]').forEach(b => b.addEventListener('click', () => setPath(b.getAttribute('data-path'))));
  $$('#top [data-path]').forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-path') === S.path)));
  $('#themeBtn').addEventListener('click', () => setTheme(curTheme() === 'dark' ? 'light' : 'dark'));
  $('#motionBtn').addEventListener('click', () => setPaused(!S.paused));
  $('#menuBtn').addEventListener('click', openMenu);
  $('#progBtn').addEventListener('click', () => go('#home'));
  $('#menu .dim').addEventListener('click', closeMenu);
  $('#colTab').addEventListener('click', () => { S.collapsed = !S.collapsed; $('#colTab').setAttribute('aria-label', S.collapsed ? 'Open the lesson' : 'Collapse the lesson to explore the model'); computeLayout(); });
  $('#resetBtn').addEventListener('click', () => W_.STAGE && STAGE.resetView());
  $('#cutBtn').addEventListener('click', () => { const v = $('#cutBtn').getAttribute('aria-pressed') !== 'true'; $('#cutBtn').setAttribute('aria-pressed', String(v)); W_.STAGE && STAGE.set({ cut: v ? 1 : 0 }); });
  D_.addEventListener('keydown', e => {
    if (e.key === '/' && !/INPUT|TEXTAREA/.test((D_.activeElement || {}).tagName || '')) { e.preventDefault(); openSearch(); }
    else if (e.key === 'Escape') { closeSearch(); closeMenu(); }
    else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && S.view === 'concept' && !e.altKey && !e.metaKey && !e.ctrlKey) {
      const a = D_.activeElement || {}; if (/INPUT|TEXTAREA|SELECT/.test(a.tagName || '') || (a.closest && a.closest('#gl,.seg,[role=tablist],#dock'))) return;
      e.preventDefault(); relPart(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  { let x0 = null, y0 = 0; const sh = $('#shh');
    sh.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || S.view !== 'concept') return; x0 = e.clientX; y0 = e.clientY; });
    sh.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dy) < 40) relPart(dx < 0 ? 1 : -1); });
    sh.addEventListener('pointercancel', () => { x0 = null; }); }
  $('#sndBtn').addEventListener('click', () => AUD.setOn(!AUD.on));
  /* a learner who left sound on last time gets it back on their first tap (browsers need a gesture) */
  if (store.get('jet-mod-I-snd') === '1') { const arm = e => { if (e.target && e.target.closest && e.target.closest('#sndBtn')) return; D_.removeEventListener('pointerdown', arm, true); D_.removeEventListener('keydown', arm, true); if (!AUD.on) AUD.setOn(true); }; D_.addEventListener('pointerdown', arm, true); D_.addEventListener('keydown', arm, true); }
  AUD.paint();
  W_.addEventListener('resize', () => { computeLayout(); renderRowSoon(); });
  bindSheetDrag(); bindTips();
  if (W_.matchMedia) { try { W_.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { }); } catch (e) {} }
}
let rrT = 0; function renderRowSoon() { clearTimeout(rrT); rrT = setTimeout(renderRow, 120); }
