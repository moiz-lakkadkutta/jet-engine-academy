/* t4 · the design task's flow: predict, check by hand (graded, with units), test on the live model, answer, explain. This is c4's do.js with
   these changes: its name; steps of 0.1 (cfg.show writes a size, cfg.at gives the size of the hand sums and of the live model's start);
   a number with a comma is read the way that comes nearer to the answer (T4.nearest); the closing reason is short, and the learner's own words, the list
   and the rest of the story stand in a fold under it (explain.fold, explain.more); once the model opens, pad and calculator stand below it. What cfg holds is written at the top of c4's file. */
(function () {
'use strict';
const LP = window.LP, f = LP.f;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rightOf = (s, v) => typeof s.right === 'function' ? s.right(v) : s.right;
const read = (raw, near) => window.T4.nearest(raw, near);
const KEY = 't4-do', kept = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch (e) { return null; } }, keep = o => { try { o ? sessionStorage.setItem(KEY, JSON.stringify(o)) : sessionStorage.removeItem(KEY); } catch (e) { /* private window: nothing is kept */ } };
const figs = raw => ((LP.joinGroups(raw).replace(/,/g, '').match(/\d+(\.\d+)?/) || [''])[0].replace('.', '').replace(/^0+/, '')).length;
window.T4Do = function (el, c) {
  const u = c.unit ? ` <span>${c.unit}</span>` : '', inU = t => t ? `<span class="vh">, in ${t}</span>` : '';   // a field's name says its unit
  el.innerHTML = `<div class="item design">
    <p class="ctx">${c.brief}</p>
    <form class="num-row predict"><label for="dpred">${c.predict.label}${inU(c.unit)} =</label> <input id="dpred" inputmode="decimal" autocomplete="off" aria-describedby="dfbp">${u} <button class="btn primary" type="submit">Save my prediction</button></form>
    <div class="fbp" id="dfbp" aria-live="polite"></div>
    <div class="hand"></div>
    <div class="tools"><button type="button" class="tool" data-t="pad" aria-expanded="false">✎ Scratch pad</button> <button type="button" class="tool" data-t="calc" aria-expanded="false">Calculator</button></div><div class="panels"><div class="panel pad" hidden></div><div class="panel calc" hidden></div></div>
    <div class="model" hidden><h3 class="dh">${c.heading}</h3>
      <div class="slider"><label for="dsl">${c.slider.label}</label> <button type="button" class="mini" data-d="-10" aria-label="0.5 lower">−0.5</button><button type="button" class="mini" data-d="-1" aria-label="0.1 lower">−0.1</button><input id="dsl" type="range" min="${c.slider.min}" max="${c.slider.max}" step="${c.slider.step}" value="${c.slider.value}"><button type="button" class="mini" data-d="1" aria-label="0.1 higher">+0.1</button><button type="button" class="mini" data-d="10" aria-label="0.5 higher">+0.5</button> <output for="dsl"></output><span class="live" aria-hidden="true"></span></div>
      <div class="dz"><div class="dpic"></div><div class="dread"></div></div>
      <p class="sum" aria-live="polite"></p>
      <form class="num-row final"><label for="dans">${c.ask}${inU(c.unit)} =</label> <input id="dans" inputmode="decimal" autocomplete="off" aria-describedby="dfb">${u} <button class="btn primary" type="submit">Check</button></form>
      <p class="fb" id="dfb" hidden aria-live="polite"></p>
      <div class="whyq" hidden></div>
    </div></div>`;
  const q = s => el.querySelector(s), rng = q('#dsl'), fb = q('#dfb');
  /* every reply comes into view from its first line, below what sticks to the top of the sheet (the parts, the slider), with as much as fits of
     what the learner needs next (`also`). It is asked again after the unit page has moved the sheet itself; the last reply counts */
  let shown = 0;
  const view = (p, also) => { const go = () => { if (!p.isConnected) return; const sc = el.closest('.u-scroll'), seg = sc && sc.querySelector('.u-seg:not([hidden])'), S = sc ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight }, sl = q('.slider'), cs = getComputedStyle(sl);
      let lo = S.top + (seg ? seg.offsetHeight : 0) + 8; if (cs.position === 'sticky' && sl.parentElement.contains(p)) lo = Math.max(lo, S.top + (parseFloat(cs.top) || 0) + sl.offsetHeight + 8);
      const hi = Math.min(S.bottom, innerHeight) - 12, r = p.getBoundingClientRect(), a = also && also.isConnected ? also.getBoundingClientRect() : r, end = Math.max(r.bottom, a.bottom); let dy = Math.max(0, end - hi);
      if (a.top < r.top && a.top - dy < lo && end - (a.top - lo) <= hi) dy = a.top - lo; if (r.top - dy < lo) dy = r.top - lo;
      if (Math.abs(dy) > 1) (sc || document.scrollingElement).scrollBy({ top: dy, behavior: 'instant' }); };
    clearTimeout(shown); go(); shown = setTimeout(() => { go(); shown = setTimeout(go, 120); }, 30); };
  const say = (p, k, h) => { p.className = 'fbs fb' + (k ? ' ' + k : ''); p.innerHTML = h; };   // a hand step's reply in the same box as everywhere: ✓ ok, ✗ bad, ≈ a free note
  let pred = null, sumT = 0;
  const set = v => { rng.value = Math.min(c.slider.max, Math.max(c.slider.min, v)); draw(); };
  const draw = () => { const x = +rng.value, m = c.model(x), t = `${c.show(x)}${c.slider.unit ? ' ' + c.slider.unit : ''}`;
    q('output').textContent = t; rng.setAttribute('aria-valuetext', `${t}: ${m.summary}`); q('.live').textContent = m.short;
    q('.dpic').innerHTML = m.svg; q('.dread').innerHTML = m.rows.map(([k, v, un, ok]) => `<div class="rd ${ok === undefined ? '' : ok ? 'ok' : 'no'}"><span>${k}</span><strong>${v}</strong> ${un}${ok === undefined ? '' : ok ? ' ✓' : ' ✗'}</div>`).join('');
    /* the slider speaks its own value text: while it has the focus the line below (the stage's caption too) follows at once and in silence */
    const line = q('.sum'), put = () => { line.textContent = `${t}: ${m.summary}`; }, on = document.activeElement === rng; clearTimeout(sumT); line.setAttribute('aria-live', on ? 'off' : 'polite'); if (on) put(); else sumT = setTimeout(put, 600); };
  rng.addEventListener('keydown', e => { if (e.key !== 'PageUp' && e.key !== 'PageDown') return; e.preventDefault(); set(+rng.value + (e.key === 'PageUp' ? 5 : -5) * c.slider.step); });
  rng.oninput = draw; q('.dpic').model = { at: x => c.model(x).svg, min: +rng.min, max: +rng.max };   // a unit page frames its stage for the whole range (kit/lesson/unit.js)
  const ask = (x, known) => { q('.dpic').innerHTML = c.model(x, known).svg; };   // the picture follows the prediction, and each hand step fills in its number
  ask(+rng.value, -1);   // no prediction yet: no specific thrust in the picture either
  el.querySelectorAll('[data-d]').forEach(b => { const d = +b.dataset.d; b.onclick = () => set(+rng.value + (Math.abs(d) === 10 ? d / 2 : d) * c.slider.step); });
  const lock = form => form.querySelectorAll('input, button').forEach(x => { x.disabled = true; });
  const open = said => { q('.model').hidden = false; q('.model').after(q('.tools'), q('.panels')); set(c.at(pred)); rng.focus({ preventScroll: true }); if (said) { view(said, q('.dz')); return; } q('.model .dh').scrollIntoView({ block: 'start', behavior: 'auto' }); };   // the heading at the top, so the slider and the picture show together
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
  const hands = (list, i = 0, said) => { if (i >= list.length) { open(said); return; } ask(c.at(pred), i);
    if (list[i].choices) return pick(list, i, said);
    const s = list[i], fm = document.createElement('form'), p = document.createElement('p'), id = 'dhand' + i; fm.className = 'num-row hand-row'; let miss = 0;
    const h = document.createElement('h3'); h.className = 'dh'; h.textContent = s.head; p.className = 'fbs'; p.id = id + 'f'; p.setAttribute('aria-live', 'polite');
    const gv = document.createElement('ul'); gv.className = 'givens'; gv.innerHTML = (s.given || []).map(([k, v]) => `<li>${k} = <strong>${v}</strong></li>`).join('');
    const okv = v => s.ok ? s.ok(v) : Math.abs(v - s.ans) <= s.tol;
    fm.innerHTML = `<label for="${id}">${s.label}${inU(s.unit)}</label> <input id="${id}" inputmode="decimal" autocomplete="off" aria-describedby="${id}f">${s.unit ? ` <span>${s.unit}</span>` : ''} <button class="btn primary" type="submit">Check</button> <button type="button" class="mini hint">Hint</button>`;
    fm.querySelector('.hint').onclick = () => { say(p, '', `<strong>Hint:</strong> ${s.help}`); fm.querySelector('input').focus({ preventScroll: true }); view(p, fm); };
    q('.hand').append(h, ...(s.given ? [gv] : []), fm, p); if (!box('calc').hidden) LP.calcPanel(box('calc'), st, { vals: c.vals || [] }, fm.querySelector('input')); const inp = fm.querySelector('input');
    fm.onsubmit = e => { e.preventDefault(); const raw = inp.value, v = read(raw, s.ans);
      if (!Number.isFinite(v)) { say(p, '', 'Type a number first.'); view(p, fm); return; }
      const uc = s.unit && LP.unitCheck ? LP.unitCheck(raw, s.unit) : null; if (uc) { say(p, uc.ask ? '' : 'bad', uc.ask ? uc.ask + ' Not counted as wrong.' : `<strong>Not yet.</strong> ${uc.wrong}`); view(p, fm); return; }
      const no = s.refuse && s.refuse(v); if (no) { miss++; say(p, 'bad', `<strong>Not yet.</strong> ${no}${miss > 1 ? ' <button type="button" class="mini show">Show me this step</button>' : ''}`); inp.select(); worked(); view(p, fm); return; }
      if (okv(v) && figs(raw) < 3) { say(p, '', 'Close. Give 3 figures, so that the next step stays exact. Not counted as wrong.'); inp.select(); view(p, fm); return; }
      if (okv(v)) { keep({ pred, n: i + 1 }); lock(fm); say(p, 'ok', `<strong>Right.</strong> ${rightOf(s, v)}`); hands(list, i + 1, p); return; }
      const tr = s.traps.filter(([t]) => Math.abs(v - t) <= Math.max(s.tol, Math.abs(t) * 0.006)).sort((a, b) => Math.abs(v - a[0]) - Math.abs(v - b[0]))[0];
      miss++; say(p, 'bad', `<strong>Not yet.</strong> ${tr ? tr[1] : s.help}${miss > 1 ? ' <button type="button" class="mini show">Show me this step</button>' : ''}`); inp.select(); worked(); view(p, fm); };
    const worked = () => { const b = p.querySelector('.show'); if (b) b.onclick = () => { say(p, '', `<strong>Worked:</strong> ${s.work} Type the result in the box to go on.`); inp.focus({ preventScroll: true }); inp.select(); view(p, fm); }; };
    inp.focus({ preventScroll: true }); if (said) view(said, q('.tools')); else fm.scrollIntoView({ block: 'nearest', behavior: 'auto' }); };
  q('form.predict').onsubmit = e => { e.preventDefault(); const raw = q('#dpred').value, v = read(raw, c.at(c.slider.value));
    if (!Number.isFinite(v)) { q('.fbp').textContent = 'Type a number first: your best estimate is fine.'; view(q('.fbp'), q('form.predict')); return; }
    const m = c.predict.check(v, esc(raw.trim())); if (m) { q('.fbp').innerHTML = m; view(q('.fbp'), q('form.predict')); return; }
    pred = v; lock(q('form.predict')); q('.fbp').innerHTML = `<p><strong>Prediction saved: ${c.show(v)}${c.unit ? ' ' + c.unit : ''}.</strong></p>`; keep({ pred, n: 0 }); hands(c.hand(v), 0, q('.fbp')); };
  q('form.final').onsubmit = e => { e.preventDefault(); const raw = q('#dans').value, v = read(raw, c.answer); fb.hidden = false; fb.classList.remove('good', 'ok', 'bad');
    if (!Number.isFinite(v)) { fb.textContent = 'Type a number first.'; view(fb, q('form.final')); return; }
    if (Math.abs(v - c.answer) > 1e-9) { fb.classList.add('bad'); fb.innerHTML = `<strong>Not yet.</strong> ${c.wrong(v)}`; if (Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 && v >= c.slider.min && v <= c.slider.max) set(v); q('#dans').select(); view(fb, q('form.final')); return; }
    fb.classList.add('good', 'ok'); fb.innerHTML = `<strong>Right.</strong> ${c.predNote(pred)}`; set(v); lock(q('form.final'));
    const w = q('.whyq'), x = c.explain; w.hidden = false;
    keep({ pred, n: 99, right: true });   // the right size is kept too, until the last question is answered
    const choose = () => { const own = (w.querySelector('textarea') || {}).value || '';
    w.innerHTML = `<h3 class="dh" id="whyq">${x.q}</h3><div class="choices judge" role="group" aria-labelledby="whyq">${x.choices.map((t, k) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div><p class="fbw" aria-live="polite"></p>`;
    const fw = w.querySelector('.fbw');
    w.querySelectorAll('button').forEach(b => { b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') return;
      if (+b.dataset.k !== x.ans) { b.setAttribute('aria-disabled', 'true'); b.classList.add('off'); fw.className = 'fbw fb bad'; fw.innerHTML = `<strong>Not that one.</strong> ${x.whyNot[+b.dataset.k]}`; view(fw, b); return; }
      w.querySelectorAll('button').forEach(z => { z.setAttribute('aria-disabled', 'true'); z.setAttribute('aria-pressed', String(z === b)); if (z !== b) z.tabIndex = -1; }); b.classList.add('chosen');
      fw.className = 'fbw fb ok'; fw.innerHTML = `<strong>Yes.</strong> ${x.why}`; keep(null); c.done();
      const more = document.createElement('details'); more.className = 'dis'; more.innerHTML = `<summary>${x.fold}</summary>${own.trim() ? `<p><strong>You wrote:</strong> ${esc(own.trim())}</p><p><strong>Check it against this list:</strong> ${x.list}</p>` : `<p><strong>${x.listOnly}</strong> ${x.list}</p>`}<p>${x.more}</p>`; w.after(more); more.addEventListener('toggle', () => { if (more.open) view(more.querySelector('summary'), more.querySelector('p')); });   /* opened: its first lines come into view */
      const d = document.createElement('div'); d.className = 'endcard'; d.innerHTML = c.end(); more.after(d); const a = d.querySelector('a'); if (a) setTimeout(() => { a.focus({ preventScroll: true }); view(fw, d); }, 50); }; });
    const b0 = w.querySelector('button'); b0.focus({ preventScroll: true }); view(w.querySelector('h3'), w.querySelector('.choices')); };
    if (!x.write) { choose(); return; }
    w.innerHTML = `<div class="pad"><label class="dh" for="dwrite">${x.write}</label><textarea id="dwrite" rows="3"></textarea></div><p class="fbs" id="dwritef" aria-live="polite"></p><p><button type="button" class="btn primary">Continue</button></p>`; w.querySelector('textarea').setAttribute('aria-describedby', 'dwritef');
    /* an empty box is refused once, with the reason; after that the button says that it goes on without writing, so nobody is held here */
    const t = w.querySelector('textarea'), go = w.querySelector('button'), wrote = () => (t.value.match(/[\p{L}\d]+/gu) || []).length >= 3; let asked = false; t.oninput = () => { go.textContent = asked && !wrote() ? x.skip : 'Continue'; };
    go.onclick = () => { if (asked || wrote()) return choose(); asked = true; say(w.querySelector('#dwritef'), '', x.need); go.textContent = x.skip; t.focus({ preventScroll: true }); view(w.querySelector('#dwritef'), go); }; t.focus({ preventScroll: true }); view(fb, w); };
  /* back after leaving the page: the prediction and the steps already done are there, and the next step is open */
  const k0 = kept(), list0 = k0 && Number.isFinite(k0.pred) && !c.predict.check(k0.pred, '') ? c.hand(k0.pred) : null;
  if (list0) { pred = k0.pred; q('#dpred').value = String(pred); lock(q('form.predict')); q('.fbp').innerHTML = `<p><strong>Your saved prediction: ${c.show(pred)}${c.unit ? ' ' + c.unit : ''}.</strong> <button type="button" class="mini again">Start again</button></p>`;
    q('.again').onclick = () => { keep(null); window.T4Do(el, c); };
    const n = Math.min(k0.n || 0, list0.length); list0.slice(0, n).forEach(s => { const h = document.createElement('h3'), p = document.createElement('p'); h.className = 'dh'; h.textContent = s.head || s.q; say(p, 'ok', rightOf(s)); q('.hand').append(h, p); }); hands(list0, n); return; }
  q('#dpred').focus();
};
window.T4Do.forget = () => keep(null);
})();
