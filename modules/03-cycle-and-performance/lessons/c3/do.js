/* c3 · the design task's flow: predict, check the prediction by hand (graded, with units), test on the live model, answer,
   explain. The runtime's JetPractice.design words its feedback for a speed ("too fast", "within 50"), and it has no graded
   hand step (t1's panel asked for one), so this unit brings its own (unit c2's flow; new here, as in c4: a hint for each hand step, a free reminder to give 3 figures, a wrong choice keeps the focus, and the steps already done are kept when the page is left), with the same markup and classes. Everything a unit says comes in cfg:
     brief, modelHead, unit, predict {label, check(v, raw) → message or ''}, hand(pred) → [{head, label, unit, ans, tol, traps, right, given [[name, value]], ok(v) in place of tol, note(v) → a free note or '', refuse(v) → a message or ''} or a verdict {q, choices, ans, whyNot, yes, right}],
     slider {label, min, max, step, value, unit}, model(x, known) → {svg, short, summary, rows} (known: how many hand steps are done, so the picture never shows a number before the learner has found it), start (the slider's value when the model opens: the size found by hand; the last box stays empty), check (the line above the slider), ask, answer, wrong(v), predNote(pred),
     explain {q, choices, ans, whyNot, why, more (folded lines, HTML)}, store (the name the steps are kept under), end() → html, done() */
(function () {
'use strict';
const LP = window.LP, f = LP.f;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const read = raw => { const r = LP.nums(raw); return r.length ? r[0] : NaN; };
const figs = raw => ((String(raw).replace(/,/g, '').match(/\d+(\.\d+)?/) || [''])[0].replace('.', '').replace(/^0+/, '')).length;
window.C3Do = function (el, c) {
  const kept = () => { try { return JSON.parse(sessionStorage.getItem(c.store)) || null; } catch (e) { return null; } }, keep = o => { try { o ? sessionStorage.setItem(c.store, JSON.stringify(o)) : sessionStorage.removeItem(c.store); } catch (e) { /* a private window: nothing is kept */ } };
  const inU = x => x ? `<span class="vh">, in ${x}</span>` : '';   /* the unit is part of each box's name */
  const u = c.unit ? ` <span>${c.unit}</span>` : '';
  el.innerHTML = `<div class="item design">
    <p class="ctx">${c.brief}</p>
    <form class="num-row predict"><label for="dpred">${c.predict.label}${inU(c.unit)} =</label> <input id="dpred" inputmode="decimal" autocomplete="off" aria-describedby="dfbp">${u} <button class="btn primary" type="submit">Save my prediction</button></form>
    <div class="fbp" id="dfbp" aria-live="polite"></div>
    <div class="tools"><button type="button" class="tool" data-t="pad" aria-expanded="false">✎ Scratch pad</button> <button type="button" class="tool" data-t="calc" aria-expanded="false">Calculator</button></div><div class="panels"><div class="panel pad" hidden></div><div class="panel calc" hidden></div></div>
    <div class="hand"></div>
    <div class="model" hidden><h3 class="dh">${c.modelHead}</h3><p class="ctx">${c.check}</p>
      <div class="slider"><label for="dsl">${c.slider.label}</label> <button type="button" class="mini" data-d="-10" aria-label="−10 ${c.slider.unit}">−10</button><button type="button" class="mini" data-d="-1" aria-label="−1 ${c.slider.unit}">−1</button><input id="dsl" type="range" min="${c.slider.min}" max="${c.slider.max}" step="${c.slider.step}" value="${c.slider.value}"><button type="button" class="mini" data-d="1" aria-label="+1 ${c.slider.unit}">+1</button><button type="button" class="mini" data-d="10" aria-label="+10 ${c.slider.unit}">+10</button> <output for="dsl"></output><span class="live" aria-hidden="true"></span></div>
      <div class="dz"><div class="dpic"></div><div class="dread"></div></div>
      <p class="sum" aria-live="polite"></p>
      <form class="num-row final"><label for="dans">${c.ask}${inU(c.unit)} =</label> <input id="dans" inputmode="decimal" autocomplete="off" aria-describedby="dfb">${u} <button class="btn primary" type="submit">Check</button></form>
      <p class="fb" id="dfb" hidden aria-live="polite"></p>
      <div class="whyq" hidden></div>
    </div></div>`;
  const q = s => el.querySelector(s), rng = q('#dsl'), fb = q('#dfb');
  const say = (p, k, h) => { p.className = 'fbs fb' + (k ? ' ' + k : ''); p.innerHTML = h; };   // a hand step's reply in the same box as everywhere: ✓ ok, ✗ bad, ≈ a free note
  /* a wrong choice: its reply comes into view, and the choice that has the focus stays in view when both fit */
  const seen = (p, b) => { p.scrollIntoView({ block: 'nearest', behavior: 'auto' }); const sc = b.closest('.u-scroll'), seg = sc && sc.querySelector('.u-seg:not([hidden])'), S = sc ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight }, lo = S.top + (seg ? seg.offsetHeight : 0) + 6, hi = Math.min(S.bottom, innerHeight) - 6, r = p.getBoundingClientRect(), t = b.getBoundingClientRect().top;
    let dy = Math.max(0, r.bottom - hi); if (t - dy < lo && r.bottom - (t - lo) <= hi) dy = t - lo; if (r.top - dy < lo) dy = r.top - lo; if (dy) (sc || document.scrollingElement).scrollTop += dy; };
  let pred = null, sumT = 0;
  const set = v => { rng.value = Math.min(c.slider.max, Math.max(c.slider.min, v)); draw(); };
  const draw = () => { const x = +rng.value, m = c.model(x), t = `${f(x)}${c.slider.unit ? ' ' + c.slider.unit : ''}`;
    q('output').textContent = t; rng.setAttribute('aria-valuetext', `${t}: ${m.summary}`); q('.live').textContent = m.short;
    q('.dpic').innerHTML = m.svg; q('.dread').innerHTML = m.rows.map(([k, v, un, ok]) => `<div class="rd ${ok === undefined ? '' : ok ? 'ok' : 'no'}"><span>${k}</span><strong>${v}</strong> ${un}${ok === undefined ? '' : ok ? ' ✓' : ' ✗'}</div>`).join('');
    clearTimeout(sumT); sumT = setTimeout(() => { if (document.activeElement !== rng) q('.sum').textContent = `${t}: ${m.summary}`; }, 600); };   // the slider already speaks its own value text
  rng.addEventListener('keydown', e => { if (e.key !== 'PageUp' && e.key !== 'PageDown') return; e.preventDefault(); set(+rng.value + (e.key === 'PageUp' ? 10 : -10) * c.slider.step); });
  rng.oninput = draw; q('.dpic').model = { at: x => c.model(x).svg, min: +rng.min, max: +rng.max };   // a unit page frames its stage for the whole range (kit/lesson/unit.js)
  const ask = (x, known) => { q('.dpic').innerHTML = c.model(x, known).svg; };   // the picture follows the prediction, and each hand step fills in its number
  ask(+rng.value, 0);
  el.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => set(+rng.value + b.dataset.d * c.slider.step); });
  const lock = form => form.querySelectorAll('input, button').forEach(x => { x.disabled = true; });
  const open = () => { q('.model').hidden = false; set(c.start); rng.focus({ preventScroll: true }); q('.model .dh').scrollIntoView({ block: 'start', behavior: 'auto' }); };   // the heading at the top, so the slider and the picture show together
  const st = { strokes: [], text: '', calc: '' }, box = k => q('.panel.' + k); LP.escClose(el);
  const answerIn = () => el.querySelector('.hand form:last-of-type input:not(:disabled), form.predict input:not(:disabled), form.final input:not(:disabled)');
  el.querySelectorAll('.tool').forEach(t => { t.onclick = () => { const k = t.dataset.t, p = box(k), on = p.hidden; p.hidden = !on; t.setAttribute('aria-expanded', String(on));
    if (on) { k === 'pad' ? LP.padPanel(p, st) : LP.calcPanel(p, st, { vals: c.vals || [] }, answerIn()); p.querySelector(k === 'calc' ? 'input' : 'textarea').focus(); p.scrollIntoView({ block: 'nearest', behavior: 'auto' }); } }; });
  /* a hand step can be a verdict on the number just found: { q, choices, ans, whyNot, yes, right }; yes opens the reply, so that it can agree with a “No” */
  const pick = (list, i) => { const s = list[i], h = document.createElement('h3'), w = document.createElement('div'), p = document.createElement('p'); h.className = 'dh'; h.id = 'dhand' + i; h.textContent = s.q; w.className = 'choices judge'; w.setAttribute('role', 'group'); w.setAttribute('aria-labelledby', h.id); p.className = 'fbs'; p.id = h.id + 'f'; p.setAttribute('aria-live', 'polite');
    w.innerHTML = s.choices.map((t, k) => `<button type="button" data-k="${k}">${t}</button>`).join(''); q('.hand').append(h, w, p);
    w.querySelectorAll('button').forEach(b => { b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') return;
      if (+b.dataset.k !== s.ans) { b.setAttribute('aria-disabled', 'true'); b.classList.add('off'); say(p, 'bad', `<strong>Not that one.</strong> ${s.whyNot[+b.dataset.k]}`); seen(p, b); return; }
      w.querySelectorAll('button').forEach(z => { z.setAttribute('aria-disabled', 'true'); z.setAttribute('aria-pressed', String(z === b)); z.tabIndex = -1; }); b.classList.add('chosen'); say(p, 'ok', `<strong>${s.yes}</strong> ${s.right}`); keep({ pred, n: i + 1 }); hands(list, i + 1); }; });
    w.querySelector('button').focus({ preventScroll: true }); w.scrollIntoView({ block: 'nearest', behavior: 'auto' }); };
  /* the graded hand checks, one after another; the model opens after the last */
  const hands = (list, i = 0) => { if (i >= list.length) { open(); return; } ask(pred, i);
    if (list[i].choices) return pick(list, i);
    const s = list[i], fm = document.createElement('form'), p = document.createElement('p'), id = 'dhand' + i; fm.className = 'num-row hand-row'; let miss = 0;
    const h = document.createElement('h3'); h.className = 'dh'; h.id = id + 'h'; h.textContent = s.head; p.className = 'fbs'; p.id = id + 'f'; p.setAttribute('aria-live', 'polite');
    fm.innerHTML = `<label for="${id}">${s.label}${inU(s.unit)}</label> <input id="${id}" inputmode="decimal" autocomplete="off" aria-describedby="${id}h ${s.given ? id + 'g ' : ''}${id}f">${s.unit ? ` <span>${s.unit}</span>` : ''} <button class="btn primary" type="submit">Check</button> <button type="button" class="mini hint">Hint</button>`;
    fm.querySelector('.hint').onclick = () => { say(p, '', `<strong>Hint:</strong> ${s.help}`); fm.querySelector('input').focus(); };
    const gv = document.createElement('ul'); gv.className = 'givens'; gv.id = id + 'g'; gv.innerHTML = (s.given || []).map(([k, v]) => `<li>${k} = <strong>${v}</strong></li>`).join('');   // the numbers this step needs, beside it
    q('.hand').append(h, ...(s.given ? [gv] : []), fm, p); if (!box('calc').hidden) LP.calcPanel(box('calc'), st, { vals: c.vals || [] }, fm.querySelector('input')); const inp = fm.querySelector('input');
    fm.onsubmit = e => { e.preventDefault(); const raw = inp.value, v = read(raw);
      if (!Number.isFinite(v)) { say(p, '', 'Type a number first.'); return; }
      const uc = s.unit && LP.unitCheck ? LP.unitCheck(raw, s.unit) : null; if (uc) { say(p, uc.ask ? '' : 'bad', uc.ask ? uc.ask + ' Not counted as wrong.' : `<strong>Not yet.</strong> ${uc.wrong}`); return; }
      const okv = s.ok ? s.ok(v) : Math.abs(v - s.ans) <= s.tol, free = !okv && s.note && s.note(v); if (free) { say(p, '', `${free} Not counted as wrong.`); inp.select(); return; }
      if (okv && figs(raw) < 3) { say(p, '', 'Close. Give 3 figures, so that the next step stays exact. Not counted as wrong.'); inp.select(); return; }
      if (okv) { keep({ pred, n: i + 1 }); lock(fm); say(p, 'ok', `<strong>Right.</strong> ${s.right}`); hands(list, i + 1); return; }
      const no = s.refuse && s.refuse(v), tr = no ? [v, no] : s.traps.filter(([t]) => Math.abs(v - t) <= Math.max(s.tol, Math.abs(t) * 0.006)).sort((a, b) => Math.abs(v - a[0]) - Math.abs(v - b[0]))[0];
      miss++; say(p, 'bad', `<strong>Not yet.</strong> ${tr ? tr[1] : s.help}${miss > 1 ? ' <button type="button" class="mini show">Show me this step</button>' : ''}`); inp.select(); p.scrollIntoView({ block: 'nearest', behavior: 'auto' });
      const b = p.querySelector('.show'); if (b) b.onclick = () => { say(p, '', `<strong>Worked:</strong> ${s.work} Type the result in the box to go on.`); inp.focus(); inp.select(); }; };
    inp.focus(); fm.scrollIntoView({ block: 'nearest', behavior: 'auto' }); };
  q('form.predict').onsubmit = e => { e.preventDefault(); const raw = q('#dpred').value, v = read(raw);
    if (!Number.isFinite(v)) { q('.fbp').textContent = 'Type a number first: your best estimate is fine.'; return; }
    const m = c.predict.check(v, esc(raw.trim())); if (m) { q('.fbp').innerHTML = m; return; }
    pred = v; lock(q('form.predict')); q('.fbp').innerHTML = `<p><strong>Prediction saved: ${f(v, v % 1 ? 1 : 0)}${c.unit ? ' ' + c.unit : ''}.</strong></p>`; keep({ pred, n: 0 }); hands(c.hand(v)); };
  q('form.final').onsubmit = e => { e.preventDefault(); const raw = q('#dans').value, v = read(raw); fb.hidden = false; fb.classList.remove('good', 'ok', 'bad');
    if (!Number.isFinite(v)) { fb.textContent = 'Type a number first.'; return; }
    if (v !== c.answer) { fb.classList.add('bad'); fb.innerHTML = `<strong>Not yet.</strong> ${c.wrong(v)}`; if (Number.isInteger(v) && v >= c.slider.min && v <= c.slider.max) set(v); q('#dans').select(); fb.scrollIntoView({ block: 'nearest', behavior: 'auto' }); return; }
    fb.classList.add('good', 'ok'); fb.innerHTML = `<strong>Right.</strong> ${c.predNote(pred)}`; set(v); lock(q('form.final')); keep(null);
    const w = q('.whyq'), x = c.explain; w.hidden = false;
    w.innerHTML = `<h3 class="dh" id="whyq">${x.q}</h3><div class="choices judge" role="group" aria-labelledby="whyq">${x.choices.map((t, k) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div><p class="fbw" aria-live="polite"></p>`;
    const fw = w.querySelector('.fbw');
    w.querySelectorAll('button').forEach(b => { b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') return;
      if (+b.dataset.k !== x.ans) { b.setAttribute('aria-disabled', 'true'); b.classList.add('off'); fw.className = 'fbw fb bad'; fw.innerHTML = `<strong>Not that one.</strong> ${x.whyNot[+b.dataset.k]}`; seen(fw, b); return; }
      w.querySelectorAll('button').forEach(z => { z.setAttribute('aria-disabled', 'true'); z.setAttribute('aria-pressed', String(z === b)); if (z !== b) z.tabIndex = -1; }); b.classList.add('chosen');
      fw.className = 'fbw fb ok'; fw.innerHTML = `<strong>${x.yes || 'Yes.'}</strong> ${x.why}${x.more ? `<details class="more"><summary>More</summary>${x.more}</details>` : ''}`; c.done();
      const d = document.createElement('div'); d.className = 'endcard'; d.innerHTML = c.end(); w.after(d); const a = d.querySelector('a'); if (a) setTimeout(() => { fw.scrollIntoView({ block: 'start', behavior: 'auto' }); a.focus({ preventScroll: true }); const sc = fw.closest('.u-scroll'), hi = Math.min(sc ? sc.getBoundingClientRect().bottom : innerHeight, innerHeight), dy = a.getBoundingClientRect().bottom + 8 - hi, seg = sc && sc.querySelector('.u-seg:not([hidden])'), lo = (sc ? sc.getBoundingClientRect().top : 0) + (seg ? seg.offsetHeight : 0);
        if (dy > 0 && fw.getBoundingClientRect().top - dy >= lo) (sc || document.scrollingElement).scrollTop += dy; /* the pass is read first: the way on comes into view only when both fit */ }, 50); }; });
    fb.scrollIntoView({ block: 'nearest', behavior: 'auto' }); const b0 = w.querySelector('button'); b0.focus({ preventScroll: true }); b0.scrollIntoView({ block: 'nearest', behavior: 'auto' }); };
  /* back after leaving the page: the prediction and the steps already done are there, and the next step is open */
  const k0 = kept(), list0 = k0 && Number.isFinite(k0.pred) && !c.predict.check(k0.pred, '') ? c.hand(k0.pred) : null;
  if (list0) { pred = k0.pred; q('#dpred').value = String(pred); lock(q('form.predict')); q('.fbp').innerHTML = `<p><strong>Your saved prediction: ${f(pred, pred % 1 ? 1 : 0)}${c.unit ? ' ' + c.unit : ''}.</strong> <button type="button" class="mini again">Start again</button></p>`;
    q('.again').onclick = () => { keep(null); window.C3Do(el, c); };
    const n = Math.min(k0.n || 0, list0.length); list0.slice(0, n).forEach(s => { const h = document.createElement('h3'), p = document.createElement('p'); h.className = 'dh'; h.textContent = s.head || s.q; say(p, 'ok', s.right); q('.hand').append(h, p); }); hands(list0, n); return; }
  q('#dpred').focus();
};
window.C3Do.forget = k => { try { sessionStorage.removeItem(k); } catch (e) { /* nothing was kept */ } };
})();
