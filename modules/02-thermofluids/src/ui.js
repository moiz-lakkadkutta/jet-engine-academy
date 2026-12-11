/* ui.js: TF.ui controls (5.5). Owner: Builder A.
   Every control is a real form element (native range, buttons with aria) styled by styles.css. */
const el = TF.el, D = document;
let uid = 0;
const nid = p => (p || 'u') + (++uid);

function fmtDefault(v, step) {
  if (step && step >= 1) return TF.fmt(Math.round(v), 6);
  const dec = step ? Math.max(0, Math.min(4, Math.ceil(-Math.log10(step) - 1e-9))) : 2;
  return Number(v).toFixed(dec);
}

const ui = {};

/* slider(parent, { label, min, max, step, value, unit, fmt, log, marks:[{v,label}], onInput }) -> { el, get(), set(v, silent) } */
ui.slider = function (parent, o) {
  const id = nid('sl'), min = +o.min, max = +o.max, log = !!o.log && min > 0;
  const N = 1000;
  const toPos = v => log ? Math.round(N * Math.log(v / min) / Math.log(max / min)) : v;
  const fromPos = p => { if (!log) return +p; const v = min * Math.pow(max / min, p / N); return o.step ? Math.round(v / o.step) * o.step : v; };
  const inp = el('input', { type: 'range', id, min: log ? 0 : min, max: log ? N : max, step: log ? 1 : (o.step || 'any') });
  let val = o.value !== undefined ? +o.value : min;
  const out = el('output', { class: 'ctl-val', for: id });
  const fmt = v => (o.fmt ? o.fmt(v) : fmtDefault(v, o.step)) + (o.unit && !o.fmt ? ' ' + o.unit : '');
  const lab = el('label', { class: 'ctl-label', for: id }, o.label || '');
  const wrap = el('div', { class: 'ctl ctl-slider' + (o.stage ? ' st' : '') }, el('div', { class: 'ctl-top' }, lab, out), el('div', { class: 'ctl-track' }, inp));
  if (o.marks && o.marks.length) {
    const mk = el('div', { class: 'ctl-marks', 'aria-hidden': 'true' });
    o.marks.forEach(m => {
      const p = (toPos(m.v) - (log ? 0 : min)) / ((log ? N : max) - (log ? 0 : min));
      mk.append(el('span', { class: 'mk' + (m.label ? ' lab' : ''), style: { left: (p * 100).toFixed(2) + '%' }, title: m.label || '' }, m.label ? el('i', null, m.label) : null));
    });
    wrap.querySelector('.ctl-track').append(mk);
    if (o.marks.some(m => m.label)) wrap.classList.add('has-marks');
  }
  const paint = () => {
    const p = (+inp.value - +inp.min) / (+inp.max - +inp.min);
    inp.style.setProperty('--p', (p * 100).toFixed(2) + '%');
    out.textContent = fmt(val);
    inp.setAttribute('aria-valuetext', out.textContent);
  };
  const setVal = v => { val = TF.clamp(+v, min, max); inp.value = String(toPos(val)); paint(); };
  inp.addEventListener('input', () => { val = fromPos(inp.value); paint(); if (o.onInput) o.onInput(val); });
  if (o.onChange) inp.addEventListener('change', () => o.onChange(val));
  setVal(val);
  if (parent) parent.append(wrap);
  return { el: wrap, input: inp, get: () => val, set(v, silent) { setVal(v); if (!silent && o.onInput) o.onInput(val); }, setLabel(t) { lab.textContent = t; }, disable(b) { inp.disabled = !!b; wrap.classList.toggle('off', !!b); } };
};

/* toggle(parent, { label, value, onChange }) -> { el, get(), set(v) } */
ui.toggle = function (parent, o) {
  let v = !!o.value;
  const b = el('button', { class: 'ctl-toggle', role: 'switch', 'aria-checked': String(v), type: 'button' }, el('span', { class: 'sw', 'aria-hidden': 'true' }, el('i')), el('span', { class: 'tg-l' }, o.label || ''));
  b.addEventListener('click', () => { v = !v; b.setAttribute('aria-checked', String(v)); if (o.onChange) o.onChange(v); });
  const wrap = el('div', { class: 'ctl ctl-tg' }, b);
  if (parent) parent.append(wrap);
  return { el: wrap, get: () => v, set(x, silent) { v = !!x; b.setAttribute('aria-checked', String(v)); if (silent === false && o.onChange) o.onChange(v); }, disable(d) { b.disabled = !!d; } };
};

/* segmented(parent, { label, options:[[value,label],...], value, onChange }) -> { el, get(), set(v) } */
ui.segmented = function (parent, o) {
  let v = o.value !== undefined ? o.value : (o.options[0] || [])[0];
  const id = nid('sg');
  const grp = el('div', { class: 'seg', role: 'radiogroup', 'aria-labelledby': id });
  const btns = o.options.map(([val, lab], i) => {
    const b = el('button', { class: 'seg-b', role: 'radio', type: 'button', 'aria-checked': String(val === v), tabindex: val === v ? '0' : '-1' }, lab);
    b.addEventListener('click', () => pick(val, true));
    b.addEventListener('keydown', e => {
      let j = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % o.options.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + o.options.length) % o.options.length;
      if (j >= 0) { e.preventDefault(); pick(o.options[j][0], true); btns[j].focus(); }
    });
    grp.append(b); return b;
  });
  const pick = (val, fire) => {
    v = val;
    btns.forEach((b, i) => { const on = o.options[i][0] === v; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    if (fire && o.onChange) o.onChange(v);
  };
  const wrap = el('div', { class: 'ctl ctl-seg' }, o.label ? el('span', { class: 'ctl-label', id }, o.label) : el('span', { class: 'sr', id }, 'Options'), grp);
  if (parent) parent.append(wrap);
  return { el: wrap, get: () => v, set(x, silent) { pick(x, silent === false); }, disable(d) { btns.forEach(b => { b.disabled = !!d; }); } };
};

/* button(parent, { label, kind:'primary'|'outline'|'link', icon, onClick }) -> el */
ui.button = function (parent, o) {
  const cls = o.kind === 'primary' ? 'btn-p' : o.kind === 'link' ? 'lnk' : 'btn-o';
  const b = el('button', { class: cls + (o.small ? ' sm' : ''), type: 'button', html: (o.icon ? TF.icon(o.icon) : '') + '<span>' + TF.esc(o.label || '') + '</span>' });
  if (o.onClick) b.addEventListener('click', e => o.onClick(e));
  if (o.aria) b.setAttribute('aria-label', o.aria);
  if (parent) parent.append(b);
  return b;
};

/* readout(parent, { label, unit, big, sig }) -> { el, set(value, tone) }
   Numbers (and numeric strings) show three significant figures unless { sig: n } or { raw: true } says otherwise.
   A tone marks the label with a small icon (a warning triangle or a tick), never a cross after the value. */
ui.readout = function (parent, o) {
  const v = el('b', null, '–'), u = o.unit ? el('small', null, o.unit) : null;
  const lt = el('span', { class: 'rd-lt' }, o.label || ''), ic = el('span', { class: 'rd-ic', 'aria-hidden': 'true' });
  const e = el('div', { class: 'rd' + (o.big ? ' big' : '') }, el('span', { class: 'rd-l' }, ic, lt), el('span', { class: 'rd-v' }, v, u));
  const fmt = x => o.raw ? String(x) : typeof x === 'number' ? TF.fmt(x, o.sig || 3) : TF.sig3 ? TF.sig3(x) : String(x);
  if (parent) parent.append(e);
  return {
    el: e, set(s, tone) {
      v.textContent = fmt(s); e.classList.toggle('good', tone === 'good'); e.classList.toggle('warn', tone === 'warn');
      ic.innerHTML = tone ? TF.icon(tone === 'good' ? 'check' : 'warn') : '';
      e.setAttribute('aria-label', lt.textContent + ': ' + v.textContent + (u ? ' ' + u.textContent : '') + (tone === 'warn' ? ' (warning)' : tone === 'good' ? ' (good)' : ''));
    }, label(t) { lt.textContent = t; }, unit(t) { if (u) u.textContent = t; }
  };
};

/* layout helpers */
ui.row = function (parent) { const r = el('div', { class: 'ui-row' }); for (let i = 1; i < arguments.length; i++) if (arguments[i]) r.append(arguments[i].el || arguments[i]); if (parent) parent.append(r); return r; };
ui.grid = function (parent, cols) { const g = el('div', { class: 'ui-grid', style: { '--cols': String(cols || 2) } }); if (parent) parent.append(g); return g; };

/* note(parent, text, tone) */
ui.note = function (parent, text, tone) {
  let n = parent.querySelector(':scope > .ui-note');
  if (!text) { if (n) n.remove(); return null; }
  if (!n) { n = el('p', { class: 'ui-note', role: 'status' }); parent.append(n); }
  n.className = 'ui-note' + (tone ? ' ' + tone : '');
  n.innerHTML = (tone === 'good' ? TF.icon('check') : tone === 'warn' ? TF.icon('warn') : '') + '<span>' + text + '</span>';
  return n;
};

/* The feedback adds its own "Yes." / "Not quite." / "What happens:", so a why that already opens with
   "Yes", "Right" or "Correct" loses that word (never "Yes. Yes." and never "Not quite ... Yes"). */
function bareWhy(w) {
  w = String(w || '');
  const m = /^(\s*(?:<[^>]+>\s*)*)(?:yes|right|correct|exactly)\s*[.,:;!–—]+\s*/i.exec(w);
  if (!m) return w;
  const rest = w.slice(m[0].length);
  return m[1] + rest.replace(/^(\s*(?:<[^>]+>\s*)*)([a-z])/, (all, tags, ch) => tags + ch.toUpperCase());
}
ui.bareWhy = bareWhy;

/* predict(parent, { prompt, options:[{t, ok, why, common}], onReveal }) -> { el, answered } */
ui.predict = function (parent, o) {
  const box = el('div', { class: 'predict' });
  const head = el('p', { class: 'eyebrow' }, 'PREDICT FIRST');
  const q = el('p', { class: 'pr-q' }); q.innerHTML = o.prompt || '';
  const chips = el('div', { class: 'pr-opts', role: 'group', 'aria-label': 'Your prediction' });
  const fb = el('div', { class: 'pr-fb', 'aria-live': 'polite' });
  const api = { el: box, answered: false };
  (o.options || []).forEach((op, i) => {
    const b = el('button', { class: 'chip pr-chip', type: 'button' }, el('span', { class: 'pr-ic', 'aria-hidden': 'true' }), el('span', { html: op.t }));
    b.addEventListener('click', () => {
      if (api.answered) return; api.answered = true;
      chips.querySelectorAll('button').forEach(x => { x.disabled = true; });
      b.classList.add(op.ok ? 'ok' : 'no'); b.querySelector('.pr-ic').innerHTML = TF.icon(op.ok ? 'check' : 'x');
      const right = (o.options || []).find(x => x.ok);
      fb.innerHTML = '';
      const p = el('p', { class: 'pr-why ' + (op.ok ? 'good' : 'warn') });
      p.innerHTML = '<b>' + (op.ok ? 'Yes. ' : (op.common ? 'Most people say that. ' : 'Not quite. ')) + '</b>' + bareWhy(op.why);
      fb.append(p);
      if (!op.ok && right) {
        const rb = chips.children[(o.options || []).indexOf(right)]; if (rb) { rb.classList.add('ok', 'right'); rb.querySelector('.pr-ic').innerHTML = TF.icon('check'); }
        if (right.why) { const r = el('p', { class: 'pr-why good' }); r.innerHTML = '<b>What happens: </b>' + bareWhy(right.why); fb.append(r); }
      }
      box.classList.add('done');
      if (o.onReveal) o.onReveal(op, i);
    });
    chips.append(b);
  });
  box.append(head, q, chips, fb);
  if (parent) parent.append(box);
  return api;
};

/* stepper(parent, { steps:[{ title, html, onEnter }], onStep }) -> { el, go(i) } */
ui.stepper = function (parent, o) {
  const steps = o.steps || [];
  let i = 0;
  const count = el('span', { class: 'sp-n' });
  const title = el('h4', { class: 'sp-t' });
  const body = el('div', { class: 'sp-b', 'aria-live': 'polite' });
  const dots = el('div', { class: 'sp-dots', role: 'tablist' });
  const prev = el('button', { class: 'btn-o', type: 'button', html: TF.icon('back') + '<span>Back</span>' });
  const next = el('button', { class: 'btn-p', type: 'button', html: '<span>Next</span>' + TF.icon('next') });
  steps.forEach((s, j) => dots.append(el('button', { class: 'sp-dot', type: 'button', 'aria-label': 'Step ' + (j + 1) + ': ' + (s.title || ''), onclick: () => go(j) })));
  const box = el('div', { class: 'stepper' }, el('div', { class: 'sp-hd' }, count, dots), title, body, el('div', { class: 'sp-ft' }, prev, next));
  const go = j => {
    i = TF.clamp(j, 0, steps.length - 1);
    const s = steps[i];
    count.textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
    title.innerHTML = s.title || '';
    body.innerHTML = s.html || '';
    prev.disabled = i === 0; next.disabled = i === steps.length - 1;
    Array.from(dots.children).forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('past', k < i); d.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    if (s.onEnter) try { s.onEnter(body); } catch (e) { console.error(e); }
    if (o.onStep) o.onStep(i);
  };
  prev.addEventListener('click', () => go(i - 1));
  next.addEventListener('click', () => go(i + 1));
  if (parent) parent.append(box);
  if (steps.length) go(0);
  return { el: box, go, get index() { return i; } };
};

TF.ui = ui;
