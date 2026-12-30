/* c5 · the design task's flow: predict, check by hand (graded, with units), test on the live model, answer, explain. This is c4's do.js with these
   changes: its name, and a slider and an answer in tenths (c.digits decimals; the buttons move one step and ten steps). Everything the unit says comes in cfg:
     heading, brief, unit, predict {label, check(v, raw) → message or ''}, hand(pred) → [{head, label, unit, ans, tol, traps, right (words, or a function of the value typed), given [[name, value]], ok(v) in place of tol, refuse(v) → message or ''} or a verdict {q, choices, ans, whyNot, right}],
     slider {label, min, max, step, value, unit}, model(x, known) → {svg, short, summary, rows} (known: how many hand steps are done, -1 before the prediction, so the picture never shows a number before the learner has found it), ask, answer, wrong(v), predNote(pred),
     explain {write, need, skip, listOnly, list, q, choices, ans, whyNot, why}, end() → html, done() */
(function () {
'use strict';
const LP = window.LP, f = LP.f;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rightOf = (s, v) => typeof s.right === 'function' ? s.right(v) : s.right;
const read = raw => { const r = LP.nums(raw); return r.length ? r[0] : NaN; };
const KEY = 'c5-do', kept = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch (e) { return null; } }, keep = o => { try { o ? sessionStorage.setItem(KEY, JSON.stringify(o)) : sessionStorage.removeItem(KEY); } catch (e) { /* private window: nothing is kept */ } };
const figs = raw => ((LP.joinGroups(raw).replace(/,/g, '').match(/\d+(\.\d+)?/) || [''])[0].replace('.', '').replace(/^0+/, '')).length;
window.C5Do = function (el, c) {
  const u = c.unit ? ` <span>${c.unit}</span>` : '';
  el.innerHTML = `<div class="item design">
    <p class="ctx">${c.brief}</p>
    <form class="num-row predict"><label for="dpred">${c.predict.label} =</label> <input id="dpred" inputmode="decimal" autocomplete="off" aria-describedby="dfbp">${u} <button class="btn primary" type="submit">Save my prediction</button></form>
    <div class="fbp" id="dfbp" aria-live="polite"></div>
    <div class="hand"></div>
    <div class="tools"><button type="button" class="tool" data-t="pad" aria-expanded="false">✎ Scratch pad</button> <button type="button" class="tool" data-t="calc" aria-expanded="false">Calculator</button></div><div class="panels"><div class="panel pad" hidden></div><div class="panel calc" hidden></div></div>
    <div class="model" hidden><h3 class="dh">${c.heading}</h3>
      <div class="slider"><label for="dsl">${c.slider.label}</label> <button type="button" class="mini" data-d="-10" aria-label="${c.far} lower">−${c.far}</button><button type="button" class="mini" data-d="-1" aria-label="${c.near} lower">−${c.near}</button><input id="dsl" type="range" min="${c.slider.min}" max="${c.slider.max}" step="${c.slider.step}" value="${c.slider.value}"><button type="button" class="mini" data-d="1" aria-label="${c.near} higher">+${c.near}</button><button type="button" class="mini" data-d="10" aria-label="${c.far} higher">+${c.far}</button> <output for="dsl" aria-live="off"></output><span class="live" aria-hidden="true"></span></div>
      <div class="dz"><div class="dpic"></div><div class="dread"></div></div>
      <p class="sum" aria-live="polite"></p>
      <form class="num-row final"><label for="dans">${c.ask} =</label> <input id="dans" inputmode="decimal" autocomplete="off" aria-describedby="dfb">${u} <button class="btn primary" type="submit">Check</button></form>
      <p class="fb" id="dfb" hidden aria-live="polite"></p>
      <div class="whyq" hidden></div>
    </div></div>`;
  const q = s => el.querySelector(s), rng = q('#dsl'), fb = q('#dfb');
  /* every reply comes into view from its first line, below what sticks to the top of the sheet (the parts, the slider), with as much as fits of
     what the learner needs next (`also`). It is asked again after the unit page has moved the sheet itself; the last reply counts */
  let shown = 0;
  let rose = false; const view = (p, also) => { let at = null; const go = () => { const sc = el.closest('.u-scroll'); if (!p.isConnected || at !== null && Math.abs((sc || document.scrollingElement).scrollTop - at) > 1) return; const seg = sc && sc.querySelector('.u-seg:not([hidden])'), S = sc ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight }, sl = q('.slider'), cs = getComputedStyle(sl);
      let lo = S.top + (seg ? seg.offsetHeight : 0) + 8; if (cs.position === 'sticky' && sl.parentElement.contains(p)) lo = Math.max(lo, S.top + (parseFloat(cs.top) || 0) + sl.offsetHeight + 8);
      const hi = Math.min(S.bottom, innerHeight) - 12, r = p.getBoundingClientRect(); if (sc && sc.tall && !rose && r.height > hi - lo) { rose = true; sc.tall(true); at = null; setTimeout(go, 350); return; } const a = also && also.isConnected ? also.getBoundingClientRect() : r, end = Math.max(r.bottom, a.bottom); let dy = Math.max(0, end - hi);
      if (a.top < r.top && a.top - dy < lo && end - (a.top - lo) <= hi) dy = a.top - lo; if (r.top - dy < lo) dy = r.top - lo;
      if (Math.abs(dy) > 1) (sc || document.scrollingElement).scrollBy({ top: dy, behavior: 'instant' }); at = (sc || document.scrollingElement).scrollTop; };   // at: where this left the page. If it stands elsewhere later, the learner has scrolled, and it is not pulled back
    clearTimeout(shown); go(); shown = setTimeout(() => { go(); shown = setTimeout(go, 120); }, 30); };
  const say = (p, k, h) => { p.className = 'fbs fb' + (k ? ' ' + k : ''); p.innerHTML = h; };   // a hand step's reply in the same box as everywhere: ✓ ok, ✗ bad, ≈ a free note
  let pred = null, sumT = 0;
  const tenth = v => +(+v).toFixed(c.digits);   // no 12.299999
  const set = v => { rng.value = tenth(Math.min(c.slider.max, Math.max(c.slider.min, v))); draw(); };
  const draw = () => { const x = +rng.value, m = c.model(x), t = `${x.toFixed(c.digits)}${c.slider.unit ? ' ' + c.slider.unit : ''}`;
    q('output').textContent = t; rng.setAttribute('aria-valuetext', `${t}: ${m.summary}`); q('.live').textContent = m.short;
    q('.dpic').innerHTML = m.svg; q('.dread').innerHTML = m.rows.map(([k, v, un, ok]) => `<div class="rd ${ok === undefined ? '' : ok ? 'ok' : 'no'}"><span>${k}</span><strong>${v}</strong> ${un}${ok === undefined ? '' : ok ? ' ✓' : ' ✗'}</div>`).join('');
    clearTimeout(sumT); sumT = setTimeout(() => { if (document.activeElement !== rng) q('.sum').textContent = `${t}: ${m.summary}`; }, 600); };   // the slider already speaks its own value text
  rng.addEventListener('keydown', e => { if (e.key !== 'PageUp' && e.key !== 'PageDown') return; e.preventDefault(); set(+rng.value + (e.key === 'PageUp' ? 10 : -10) * c.slider.step); });
  rng.oninput = draw; q('.dpic').model = { at: x => c.model(x).svg, min: +rng.min, max: +rng.max };   // a unit page frames its stage for the whole range (kit/lesson/unit.js)
  const ask = (x, known) => { q('.dpic').innerHTML = c.model(x, known).svg; };   // the picture follows the prediction, and each hand step fills in its number
  ask(+rng.value, -1);   // no prediction yet: no specific thrust in the picture either
  /* a reply comes into view first, so on a very low screen (200 % zoom) the control with the focus can lie below it: the first key brings it into view */
  el.addEventListener('keydown', () => { const t = document.activeElement, sc = el.closest('.u-scroll'); if (!t || t === document.body || !el.contains(t)) return; const r = t.getBoundingClientRect(), S = sc ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight }; if (r.bottom > Math.min(S.bottom, innerHeight) || r.top < S.top) t.scrollIntoView({ block: 'center', behavior: 'instant' }); }, true);
  el.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => set(+rng.value + b.dataset.d * c.slider.step); });
  const lock = form => form.querySelectorAll('input, button').forEach(x => { x.disabled = true; });
  const open = said => { q('.model').hidden = false; set(tenth(pred) === c.answer && pred !== c.answer ? c.slider.value : tenth(pred)); rng.focus({ preventScroll: true }); if (said) { view(said, q('.dz')); return; } q('.model .dh').scrollIntoView({ block: 'start', behavior: 'auto' }); };   // the heading at the top, so the slider and the picture show together
  const st = { strokes: [], text: '', calc: '' }, box = k => q('.panel.' + k); LP.escClose(el);
  const answerIn = () => el.querySelector('.hand form:last-of-type input:not(:disabled), form.predict input:not(:disabled), form.final input:not(:disabled)');
  el.querySelectorAll('.tool').forEach(t => { t.onclick = () => { const k = t.dataset.t, p = box(k), on = p.hidden; p.hidden = !on; t.setAttribute('aria-expanded', String(on));
    if (on) { k === 'pad' ? LP.padPanel(p, st) : LP.calcPanel(p, st, { vals: c.vals || [] }, answerIn()); p.querySelector(k === 'calc' ? 'input' : 'textarea').focus(); p.scrollIntoView({ block: 'nearest', behavior: 'auto' }); } }; });
  /* a hand step can be a verdict on the number just found: { head, q, choices, ans, whyNot, right } */
  const pick = (list, i, said) => { const s = list[i], h = document.createElement('h3'), w = document.createElement('div'), p = document.createElement('p'); h.className = 'dh'; h.id = 'dhand' + i; h.textContent = s.q; w.className = 'choices judge'; w.setAttribute('role', 'group'); w.setAttribute('aria-labelledby', h.id); p.className = 'fbs'; p.id = h.id + 'f'; p.setAttribute('aria-live', 'polite');
    w.innerHTML = s.choices.map((t, k) => `<button type="button" data-k="${k}">${t}</button>`).join(''); q('.hand').append(h, w, p);
    w.querySelectorAll('button').forEach(b => { b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') return;
      if (+b.dataset.k !== s.ans) { b.setAttribute('aria-disabled', 'true'); b.classList.add('off'); say(p, 'bad', `<strong>Not that one.</strong> ${s.whyNot[+b.dataset.k]}`); view(p, b); return; }
      w.querySelectorAll('button').forEach(z => { z.setAttribute('aria-disabled', 'true'); z.setAttribute('aria-pressed', String(z === b)); z.tabIndex = -1; }); b.classList.add('chosen'); say(p, 'ok', `<strong>Yes.</strong> ${s.right}`); keep({ pred, n: i + 1 }); hands(list, i + 1, p); }; });
    w.querySelector('button').focus({ preventScroll: true }); if (said) view(said, w); else w.scrollIntoView({ block: 'nearest', behavior: 'auto' }); };
  /* the graded hand checks, one after another; the model opens after the last */
  const hands = (list, i = 0, said) => { if (i >= list.length) { open(said); return; } ask(pred, i);
    if (list[i].choices) return pick(list, i, said);
    const s = list[i], fm = document.createElement('form'), p = document.createElement('p'), id = 'dhand' + i; fm.className = 'num-row hand-row'; let miss = 0;
    const h = document.createElement('h3'); h.className = 'dh'; h.textContent = s.head; p.className = 'fbs'; p.id = id + 'f'; p.setAttribute('aria-live', 'polite');
    const gv = document.createElement('ul'); gv.className = 'givens'; gv.innerHTML = (s.given || []).map(([k, v]) => `<li>${k} = <strong>${v}</strong></li>`).join('');
    const okv = v => s.ok ? s.ok(v) : Math.abs(v - s.ans) <= s.tol;
    fm.innerHTML = `<label for="${id}">${s.label}</label> <input id="${id}" inputmode="decimal" autocomplete="off" aria-describedby="${id}f">${s.unit ? ` <span>${s.unit}</span>` : ''} <button class="btn primary" type="submit">Check</button> <button type="button" class="mini hint">Hint</button>`;
    fm.querySelector('.hint').onclick = () => { say(p, '', `<strong>Hint:</strong> ${s.help}`); fm.querySelector('input').focus({ preventScroll: true }); view(p, fm); };
    q('.hand').append(h, ...(s.given ? [gv] : []), fm, p); if (!box('calc').hidden) LP.calcPanel(box('calc'), st, { vals: c.vals || [] }, fm.querySelector('input')); const inp = fm.querySelector('input');
    fm.onsubmit = e => { e.preventDefault(); const raw = inp.value, v = read(raw);
      if (!Number.isFinite(v)) { say(p, '', 'Type a number first.'); view(p, fm); return; }
      const uc = s.unit && LP.unitCheck ? LP.unitCheck(raw, s.unit) : null; if (uc) { say(p, uc.ask ? '' : 'bad', uc.ask ? uc.ask + ' Not counted as wrong.' : `<strong>Not yet.</strong> ${uc.wrong}`); view(p, fm); return; }
      const no = s.refuse && s.refuse(v); if (no) { miss++; say(p, 'bad', `<strong>Not yet.</strong> ${no}${miss > 1 ? ' <button type="button" class="mini show">Show me this step</button>' : ''}`); inp.select(); worked(); view(p, fm); return; }
      if (okv(v) && figs(raw) < 3) { say(p, '', 'Close. Give 3 figures, so that the next step stays exact. Not counted as wrong.'); inp.select(); view(p, fm); return; }
      if (okv(v)) { keep({ pred, n: i + 1 }); lock(fm); say(p, 'ok', `<strong>Right.</strong> ${rightOf(s, v)}`); hands(list, i + 1, p); return; }
      const half = figs(raw) < 3 ? 0.501 * 10 ** -((raw.match(/[.,](\d+)/) || ['', ''])[1].length) : 0;   // typed with one or two figures: the slip rounded that far is still that slip (28.4 typed 28)
      const tr = s.traps.filter(([t]) => Math.abs(v - t) <= Math.max(s.tol, Math.abs(t) * 0.006, half)).sort((a, b) => Math.abs(v - a[0]) - Math.abs(v - b[0]))[0];
      miss++; say(p, 'bad', `<strong>Not yet.</strong> ${tr ? tr[1] : s.help}${miss > 1 ? ' <button type="button" class="mini show">Show me this step</button>' : ''}`); inp.select(); worked(); view(p, fm); };
    const worked = () => { const b = p.querySelector('.show'); if (b) b.onclick = () => { say(p, '', `<strong>Worked:</strong> ${s.work} Type the result in the box to go on.`); inp.focus({ preventScroll: true }); inp.select(); view(p, fm); }; };
    inp.focus({ preventScroll: true }); if (said) view(said, q('.tools')); else fm.scrollIntoView({ block: 'nearest', behavior: 'auto' }); };
  q('form.predict').onsubmit = e => { e.preventDefault(); const raw = q('#dpred').value, v = read(raw);
    if (!Number.isFinite(v)) { q('.fbp').textContent = 'Type a number first: your best estimate is fine.'; view(q('.fbp'), q('form.predict')); return; }
    const m = c.predict.check(v, esc(raw.trim())); if (m) { q('.fbp').innerHTML = m; view(q('.fbp'), q('form.predict')); return; }
    pred = v; lock(q('form.predict')); q('.fbp').innerHTML = `<p><strong>Prediction saved: ${v}${c.unit ? ' ' + c.unit : ''}.</strong></p>`; keep({ pred, n: 0 }); hands(c.hand(v), 0, q('.fbp')); };
  q('form.final').onsubmit = e => { e.preventDefault(); const raw = q('#dans').value, v = read(raw); fb.hidden = false; fb.classList.remove('good', 'ok', 'bad');
    if (!Number.isFinite(v)) { fb.textContent = 'Type a number first.'; view(fb, q('form.final')); return; }
    if (Math.abs(v - c.answer) > 1e-9) { fb.classList.add('bad'); fb.innerHTML = `<strong>Not yet.</strong> ${c.wrong(v)}`; if (tenth(v) === v && v >= c.slider.min && v <= c.slider.max) set(v); q('#dans').select(); view(fb, q('form.final')); return; }
    fb.classList.add('good', 'ok'); fb.innerHTML = `<strong>Right.</strong> ${c.predNote(pred)}`; set(v); lock(q('form.final'));
    const w = q('.whyq'), x = c.explain; w.hidden = false;
    keep(null);
    const choose = () => { const own = (w.querySelector('textarea') || {}).value || '';
    w.innerHTML = `<h3 class="dh" id="whyq">${x.q}</h3><div class="choices judge" role="group" aria-labelledby="whyq">${x.choices.map((t, k) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div><p class="fbw" aria-live="polite"></p>`;
    const fw = w.querySelector('.fbw');
    w.querySelectorAll('button').forEach(b => { b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') return;
      if (+b.dataset.k !== x.ans) { b.setAttribute('aria-disabled', 'true'); b.classList.add('off'); fw.className = 'fbw fb bad'; fw.innerHTML = `<strong>Not that one.</strong> ${x.whyNot[+b.dataset.k]}`; view(fw, b); return; }
      w.querySelectorAll('button').forEach(z => { z.setAttribute('aria-disabled', 'true'); z.setAttribute('aria-pressed', String(z === b)); if (z !== b) z.tabIndex = -1; }); b.classList.add('chosen');
      fw.className = 'fbw fb ok'; fw.innerHTML = `<strong>Yes.</strong> ${x.why}${own.trim() ? `<br><strong>You wrote:</strong> ${esc(own.trim())}<br><strong>Check it against this list:</strong> ${x.list}` : `<br><strong>${x.listOnly}</strong> ${x.list}`}`; c.done();
      const d = document.createElement('div'); d.className = 'endcard'; d.innerHTML = c.end(); w.after(d); const a = d.querySelector('a'); if (a) setTimeout(() => { a.focus({ preventScroll: true }); view(fw, d); }, 50); }; });
    const b0 = w.querySelector('button'); b0.focus({ preventScroll: true }); view(w.querySelector('h3'), w.querySelector('.choices')); };
    if (!x.write) { choose(); return; }
    w.innerHTML = `<div class="pad"><label class="dh" for="dwrite">${x.write}</label><textarea id="dwrite" rows="3"></textarea></div><p class="fbs" id="dwritef" aria-live="polite"></p><p><button type="button" class="btn primary">Continue</button></p>`; w.querySelector('textarea').setAttribute('aria-describedby', 'dwritef');
    /* an empty box is refused once, with the reason; after that the button says that it goes on without writing, so nobody is held here */
    const t = w.querySelector('textarea'), go = w.querySelector('button'), wrote = () => (t.value.match(/[\p{L}\d]+/gu) || []).length >= 3; let asked = false; t.oninput = () => { go.textContent = asked && !wrote() ? x.skip : 'Continue'; };
    go.onclick = () => { if (asked || wrote()) return choose(); asked = true; say(w.querySelector('#dwritef'), '', x.need); go.textContent = x.skip; t.focus({ preventScroll: true }); view(w.querySelector('#dwritef'), go); }; t.focus({ preventScroll: true }); view(fb, w); };
  /* back after leaving the page: the prediction and the steps already done are there, and the next step is open */
  const k0 = kept(), list0 = k0 && Number.isFinite(k0.pred) && !c.predict.check(k0.pred, '') ? c.hand(k0.pred) : null;
  if (list0) { pred = k0.pred; q('#dpred').value = String(pred); lock(q('form.predict')); q('.fbp').innerHTML = `<p><strong>Your saved prediction: ${pred}${c.unit ? ' ' + c.unit : ''}.</strong> <button type="button" class="mini again">Start again</button></p>`;
    q('.again').onclick = () => { keep(null); window.C5Do(el, c); };
    const n = Math.min(k0.n || 0, list0.length); list0.slice(0, n).forEach(s => { const h = document.createElement('h3'), p = document.createElement('p'); h.className = 'dh'; h.textContent = s.head || s.q; say(p, 'ok', rightOf(s)); q('.hand').append(h, p); }); hands(list0, n); return; }
  q('#dpred').focus();
};
window.C5Do.forget = () => keep(null);
})();
