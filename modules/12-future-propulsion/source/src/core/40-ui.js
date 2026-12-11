/* ================================================================
   40 ui: widget factories shared by every concept (spec §3.3).
   All return { el, ... }. They work on the night stage and on paper:
   colours come from the --w-* variables of whichever container holds them.
   ================================================================ */
const UI = M12.ui = {};
const fmtDefault = v => String(Math.round(v));
let RO_ACTIVE = []; // readout sets mounted for the current beat (mirrored in the sheet header on wide)

/* ---------- big slider ---------- */
UI.slider = function (o) {
  o = Object.assign({ min: 0, max: 1, step: 0, value: 0, fmt: fmtDefault, name: '', ticks: [], big: false }, o);
  const id = 'sl' + Math.random().toString(36).slice(2, 8);
  const root = el('div', { cls: 'sld' + (o.big ? ' big' : '') + (o.pulse ? ' pulse' : '') + (o.keep !== false ? ' keep' : '') });
  root.innerHTML = `<div class="sh"><span class="sn" id="${id}n">${esc(o.name)}</span><span class="sv mono" aria-hidden="true"></span></div>
  <div class="tr" role="slider" tabindex="0" aria-labelledby="${id}n" aria-valuemin="${o.min}" aria-valuemax="${o.max}"><div class="fill"></div><div class="th"></div><div class="bub"></div></div>
  ${o.ticks.length ? `<div class="ticks">${o.ticks.map((t, i) => `<span class="tk${i === 0 && t.v === o.min ? ' l' : ''}${i === o.ticks.length - 1 && t.v === o.max ? ' r' : ''}${t.snap ? ' snap' : ''}" data-v="${t.v}" style="left:${((t.v - o.min) / (o.max - o.min) * 100).toFixed(2)}%">${esc(t.label)}</span>`).join('')}</div>` : ''}`;
  const tr = $('.tr', root), th = $('.th', root), fill = $('.fill', root), bub = $('.bub', root), sv = $('.sv', root);
  let v = o.value, dragging = false;
  const toK = x => (x - o.min) / (o.max - o.min);
  const quant = x => { x = clamp(x, o.min, o.max); if (o.step) x = Math.round((x - o.min) / o.step) * o.step + o.min; return +x.toFixed(6); };
  function paint() {
    const k = clamp(toK(v), 0, 1) * 100;
    th.style.left = k + '%'; fill.style.width = k + '%'; bub.style.left = k + '%';
    const txt = o.fmt(v); bub.textContent = txt; sv.textContent = o.showValue === false ? '' : txt;
    tr.setAttribute('aria-valuenow', v); tr.setAttribute('aria-valuetext', o.valueText ? o.valueText(v) : txt);
    $$('.tk', root).forEach(t => t.classList.toggle('on', Math.abs(+t.dataset.v - v) < (o.max - o.min) * .02));
  }
  function setV(x, from) {
    x = quant(x); if (x === v && from !== 'force') return;
    v = x; paint();
    if (from !== 'silent') { o.onInput && o.onInput(v, from); root.classList.remove('pulse'); }
  }
  function commit() { o.onCommit && o.onCommit(v); }
  const fromX = cx => { const r = tr.getBoundingClientRect(); return o.min + clamp((cx - r.left) / r.width, 0, 1) * (o.max - o.min); };
  tr.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    e.preventDefault(); tr.focus({ preventScroll: true });
    dragging = true; root.classList.add('drag'); setPeek(true); app().classList.add('sliding');
    try { tr.setPointerCapture(e.pointerId); } catch (_) {}
    setV(fromX(e.clientX), 'drag');
    const mv = ev => setV(fromX(ev.clientX), 'drag');
    const up = () => { dragging = false; root.classList.remove('drag'); setPeek(false); app().classList.remove('sliding'); tr.removeEventListener('pointermove', mv); tr.removeEventListener('pointerup', up); tr.removeEventListener('pointercancel', up); commit(); };
    tr.addEventListener('pointermove', mv); tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
  });
  tr.addEventListener('keydown', e => {
    const span = o.max - o.min, st = o.kstep || o.step || span / 100;
    let d = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') d = e.shiftKey ? span / 10 : st;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') d = -(e.shiftKey ? span / 10 : st);
    else if (e.key === 'PageUp') d = span / 10; else if (e.key === 'PageDown') d = -span / 10;
    if (e.key === 'Home') { e.preventDefault(); e.stopPropagation(); setV(o.min, 'key'); commit(); return; }
    if (e.key === 'End') { e.preventDefault(); e.stopPropagation(); setV(o.max, 'key'); commit(); return; }
    if (d != null) { e.preventDefault(); e.stopPropagation(); setV(v + d, 'key'); commit(); }
  });
  $$('.tk.snap', root).forEach(t => t.addEventListener('click', () => { setV(+t.dataset.v, 'tick'); commit(); }));
  paint();
  return { el: root, get: () => v, set: (x, silent) => setV(x, silent ? 'silent' : 'set'), isDragging: () => dragging, disable(on) { root.classList.toggle('dis', !!on); }, track: tr };
};

/* ---------- readouts (value tweens 150 ms, delta chip 1.2 s) ---------- */
UI.readouts = function (defs, o) {
  o = o || {};
  const root = el('div', { cls: (o.row ? 'rorow' : 'ins') + ' keep' });
  const R = {};
  defs.forEach(d => {
    const r = el('div', { cls: 'ro' + (d.hl ? ' hl' : '') + (d.full ? ' full' : '') });
    r.innerHTML = `<div class="v"><span class="n">${d.empty ? `<span class="ph">${esc(d.empty)}</span>` : '–'}</span>${d.unit ? `<span class="u">${esc(d.unit)}</span>` : ''}</div><div class="l"><span>${esc(d.label)}</span><span class="dl"></span></div>`;
    if (d.empty) r.classList.add('empty');
    root.appendChild(r);
    R[d.id] = { d, el: r, n: $('.n', r), dl: $('.dl', r), v: null, shown: null, t: 0, off: null };
  });
  const f = (d, v) => d.fmt ? d.fmt(v) : (d.pre || '') + (d.dec ? (+v).toFixed(d.dec) : fmtInt(v));
  function set(id, v, opts) {
    const r = R[id]; if (!r || v == null || !isFinite(v)) { if (r && (v == null || !isFinite(v))) { if (r.off) r.off(); r.shown = null; r.n.innerHTML = r.d.empty ? `<span class="ph">${esc(r.d.empty)}</span>` : '–'; r.el.classList.toggle('empty', !!r.d.empty); r.v = null; } return; }
    r.el.classList.remove('empty');
    const prev = r.v; r.v = v;
    if (r.d.ref != null) {
      /* delta against a fixed reference ("since today"), shown while it differs */
      const pct = r.d.ref !== 0 ? (v - r.d.ref) / Math.abs(r.d.ref) * 100 : 0;
      if (Math.abs(pct) >= 0.5) { r.dl.textContent = (pct > 0 ? '+' : '−') + Math.abs(pct).toFixed(Math.abs(pct) < 10 ? 1 : 0) + '%' + (r.d.refLabel ? ' ' + r.d.refLabel : ''); r.dl.classList.add('on'); } else r.dl.classList.remove('on');
    } else if (prev != null && r.d.delta !== false && !(opts && opts.nodelta)) {
      const pct = prev !== 0 ? (v - prev) / Math.abs(prev) * 100 : 0;
      if (Math.abs(pct) >= 0.5) { r.dl.textContent = (pct > 0 ? '▲ +' : '▼ −') + Math.abs(pct).toFixed(Math.abs(pct) < 10 ? 1 : 0) + '%'; r.dl.classList.add('on'); clearTimeout(r.t); r.t = setTimeout(() => r.dl.classList.remove('on'), 1200); }
    }
    if (r.off) r.off();
    const from = r.shown == null || S.rm ? v : r.shown;
    if (from === v) { r.shown = v; r.n.textContent = f(r.d, v); }
    else r.off = tween(150, k => { r.shown = lerp(from, v, k); r.n.textContent = f(r.d, r.shown); });
    M12.emit('readout');
  }
  const api = { el: root, set, setAll(obj) { for (const k in obj) set(k, obj[k]); }, list: () => defs.map(d => ({ label: d.short || d.label, text: R[d.id].v == null ? '–' : f(d, R[d.id].v) + (d.unit ? ' ' + d.unit : '') })) };
  RO_ACTIVE.push(api);
  return api;
};

/* ---------- segmented switch / toggle / stepper ---------- */
UI.seg = function (o) {
  const root = el('div', { cls: 'segw', role: 'radiogroup', 'aria-label': o.label || '' });
  let v = o.value;
  o.options.forEach(([val, lab]) => { const b = el('button', { type: 'button', role: 'radio', 'data-v': val }, esc(lab)); b.addEventListener('click', () => set(val, true)); root.appendChild(b); });
  function set(val, user) { v = val; $$('button', root).forEach(b => b.setAttribute('aria-checked', b.dataset.v === String(val))); if (user && o.onChange) o.onChange(val); }
  root.addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); e.stopPropagation(); const i = o.options.findIndex(x => x[0] === v), n = o.options.length; const j = (i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n; set(o.options[j][0], true); $$('button', root)[j].focus(); });
  set(v);
  return { el: root, set, get: () => v };
};
UI.toggle = function (o) {
  const b = el('button', { type: 'button', cls: 'tgl', role: 'switch' }, `<span class="tg"></span><span>${esc(o.label)}</span>`);
  let v = !!o.value;
  const set = (x, user) => { v = !!x; b.setAttribute('aria-checked', v); if (user && o.onChange) o.onChange(v); };
  b.addEventListener('click', () => set(!v, true)); set(v);
  return { el: b, set, get: () => v };
};
UI.stepper = function (o) {
  const root = el('div', { cls: 'stepper', role: 'group', 'aria-label': o.label });
  root.innerHTML = `<span class="snl">${esc(o.label)}</span><button type="button" aria-label="Fewer">−</button><output aria-live="polite"></output><button type="button" aria-label="More">+</button>`;
  let v = o.value; const out = $('output', root);
  const set = (x, user) => { v = clamp(x, o.min, o.max); out.textContent = v; if (user && o.onChange) o.onChange(v); };
  const [m, p] = $$('button', root); m.addEventListener('click', () => set(v - (o.step || 1), true)); p.addEventListener('click', () => set(v + (o.step || 1), true));
  set(v); return { el: root, set, get: () => v };
};

/* ---------- "Wait, really?" ---------- */
UI.wait = function (o) {
  const root = el('div', { cls: 'wait' + (o.inline ? '' : ' to-instr'), role: 'note' });
  root.innerHTML = `<p class="we">Wait, really?</p><p class="wq">${o.q}</p><p class="wp">${o.p}</p>${o.more ? `<p class="wp">${o.more}</p>` : ''}${o.show ? `<button type="button" class="${o.paper ? 'btn-os' : 'btn-o'}">${ico('eye')}Show me</button>` : ''}`;
  if (o.show) $('button', root).addEventListener('click', o.show);
  /* in the side column the answer folds behind "Why?" so the card stays short */
  const wm = el('button', { type: 'button', cls: 'wmore', 'aria-expanded': 'false' }, `<span>Why?</span>${ico('chevD')}`);
  wm.addEventListener('click', () => { const o2 = !root.classList.contains('open'); root.classList.toggle('open', o2); wm.setAttribute('aria-expanded', o2); $('span', wm).textContent = o2 ? 'Less' : 'Why?'; });
  root.insertBefore(wm, $('.wp', root));
  return { el: root };
};

/* ---------- predict-then-reveal ---------- */
UI.predict = function (o) {
  const root = el('div', { cls: 'pred keep' + (o.one ? ' one' : '') });
  root.innerHTML = `<p class="pq">${ico('bulb')}<span>${o.q}</span></p><div class="po">${o.options.map((t, i) => `<button type="button" data-i="${i}">${t}</button>`).join('')}</div><div class="pr" aria-live="polite"></div>${o.skippable ? '<button type="button" class="skip">Skip the guess</button>' : ''}`;
  const pr = $('.pr', root);
  let done = false;
  function reveal(i) {
    if (done) return; done = true;
    $$('.po button', root).forEach((b, j) => { b.disabled = true; if (j === i) b.classList.add('pick'); if (j === o.correct) b.classList.add('right'); });
    const said = i != null ? `You said “${o.options[i].replace(/<[^>]+>/g, '')}”. ` : '';
    pr.innerHTML = `<b>${said}${o.watch === false ? '' : 'Watch.'}</b> ${o.explain || ''}`;
    const sk = $('.skip', root); if (sk) sk.remove();
    o.onReveal && o.onReveal(i, i === o.correct);
  }
  $$('.po button', root).forEach(b => b.addEventListener('click', () => reveal(+b.dataset.i)));
  const sk = $('.skip', root); if (sk) sk.addEventListener('click', () => reveal(null));
  if (o.done) { done = false; reveal(o.done === true ? null : o.done); }
  return { el: root, reveal, isDone: () => done };
};

/* ---------- feedback line, lights, goal, status, away ---------- */
UI.feedback = function (icon) {
  const root = el('p', { cls: 'fb keep', 'aria-live': 'polite' }, `${ico(icon || 'info')}<span></span>`);
  return { el: root, set(html, ok) { $('span', root).innerHTML = html; root.classList.toggle('ok', !!ok); const i = $('svg', root); i.innerHTML = ICONS[ok ? 'tick' : (icon || 'info')]; } };
};
UI.lights = function (defs) {
  const root = el('div', { cls: 'lights keep', role: 'list' });
  defs.forEach(d => root.appendChild(el('div', { cls: 'light' + (d.info ? ' info' : ''), role: 'listitem', 'data-id': d.id }, `<i aria-hidden="true"></i><span class="t">${esc(d.label)}</span>${d.short ? `<span class="s">${esc(d.short)}</span>` : ''}<span class="m"></span>`)));
  return { el: root, set(id, on, meta, label) { const r = $(`[data-id="${id}"]`, root); if (!r) return; r.classList.toggle('on', !!on); $('.m', r).textContent = meta || ''; if (label) $('.t', r).textContent = label; r.setAttribute('aria-label', (label || $('.t', r).textContent) + (on ? ': yes' : ': not yet')); } };
};
UI.goal = function (html) { const r = el('div', { cls: 'goal' }, `${ico('target')}<span>${html}</span>`); return { el: r, done(on) { r.classList.toggle('done', !!on); $('svg', r).innerHTML = ICONS[on ? 'tick' : 'target']; } }; };
UI.status = function (key, title) {
  const s = STATUS[key]; if (!s) return { el: el('div') };
  return { el: h(`<div class="status"><p class="se"><span>${esc(title || 'Status')}</span><span>${esc(s.date ? 'as of ' + s.date : '')}</span></p><p>${s.text}</p>${s.src ? `<a href="${esc(s.src)}" target="_blank" rel="noopener">Source</a>` : ''}</div>`) };
};
UI.away = function (o) {
  return { el: h(`<div class="away"><h4>${ico('hand')}Away from the screen</h4><h5>${o.title}</h5><p><b>You need:</b> ${o.need}</p><p><b>Do:</b> ${o.do}</p><p><b>You should see:</b> ${o.see}</p><p><b>Why:</b> ${o.why}</p><p class="safety">${ico('info')} ${o.safety}</p></div>`) };
};
UI.minibars = function (defs) {
  const root = el('div', { cls: 'minibars keep' });
  defs.forEach(d => root.appendChild(el('div', { cls: 'mb', 'data-id': d.id }, `<span class="k">${esc(d.label)}</span><span class="bt"><i style="background:${d.color}"></i></span><span class="n"></span>`)));
  return { el: root, set(id, k, txt) { const r = $(`[data-id="${id}"]`, root); $('i', r).style.width = clamp(k, 0, 1) * 100 + '%'; $('.n', r).textContent = txt; } };
};
/* level-folded block: content above the learner's level is collapsed under "Show the <level> part" (§2.5) */
UI.fold = function (level, inner, title) {
  if (level <= S.level) return inner;
  const root = el('div', { cls: 'fold-block' });
  root.innerHTML = `<button type="button" aria-expanded="false">${ico('chev')}<span>${esc(title || 'Show the ' + LEVELS[level] + ' part')}</span><span class="lvb l${level}" style="margin-left:auto">${LV_SHORT[level]}</span></button><div class="fb-in"></div>`;
  $('.fb-in', root).appendChild(inner);
  const b = $('button', root); b.addEventListener('click', () => { const o = !root.classList.contains('open'); root.classList.toggle('open', o); b.setAttribute('aria-expanded', o); });
  return root;
};
UI.lvb = lv => `<span class="lvb l${lv}">${LEVELS[lv].replace(' / research', '').toUpperCase()}${lv === 5 ? ' / RESEARCH' : ''}</span>`;

/* ---------- equation block (sheet): "In words" / equation / "So" with tappable symbols ---------- */
UI.eq = function (o) {
  const root = el('div', { cls: 'eqb' });
  root.innerHTML = `${o.words ? `<p class="iw"><b>In words:</b> ${o.words}</p>` : ''}<div class="eq" role="math" aria-label="${esc(o.aria || '')}">${o.eq}</div><p class="key" aria-live="polite"></p>${o.so ? `<p class="so"><b>So:</b> ${o.so}</p>` : ''}`;
  const key = $('.key', root);
  if (o.keys) key.textContent = 'Tap a symbol to see what it means.';
  $$('.sym', root).forEach(s => {
    s.setAttribute('tabindex', '0'); s.setAttribute('role', 'button');
    const act = () => { $$('.sym', root).forEach(x => x.classList.toggle('on', x.dataset.k === s.dataset.k)); key.innerHTML = `<b>${esc(s.textContent)}</b> ${o.keys[s.dataset.k] || ''}`; o.onSym && o.onSym(s.dataset.k); };
    s.addEventListener('click', act); s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
  });
  return { el: root };
};
UI.worked = function (o) {
  const root = el('div', { cls: 'work' });
  root.innerHTML = `${o.title ? `<p class="wh">${o.title}</p>` : ''}${o.steps.map((s, i) => `<div class="wstep"><button type="button" aria-expanded="false"><span class="n">${i + 1}</span><span class="q">${s[0]}</span><span class="sh">Show</span></button><div class="a">${s[1]}</div></div>`).join('')}${o.answer ? `<div class="ans">${o.answer}</div>` : ''}`;
  $$('.wstep', root).forEach(w => { const b = $('button', w); b.addEventListener('click', () => { const op = !w.classList.contains('open'); w.classList.toggle('open', op); b.setAttribute('aria-expanded', op); $('.sh', b).textContent = op ? 'Hide' : 'Show'; }); });
  return { el: root };
};

/* ---------- budget bar (hook beat 3, n1) ---------- */
UI.budget = function (rows, o) {
  o = o || {};
  const max = o.max || Math.max(...rows.map(r => r.v));
  const root = el('div', { cls: 'budget keep', role: 'img', 'aria-label': rows.map(r => r.label + ' ' + r.v).join(', ') + (o.zero ? ', target: ' + o.zero : '') });
  root.innerHTML = rows.map(r => `<div class="bb-row"><span class="bb-k">${esc(r.label)}</span><span class="bb-t"><i style="background:${r.color}"></i><span class="tz"></span></span><span class="bb-v">${r.v}</span></div>`).join('') + (o.zero ? `<p class="bb-zero">│ ${esc(o.zero)}</p>` : '');
  const bars = $$('.bb-t i', root);
  return { el: root, play(stagger) { rows.forEach((r, i) => setTimeout(() => { bars[i].style.width = (r.v / max * 100) + '%'; }, S.rm ? 0 : (stagger || 450) * i)); } };
};
