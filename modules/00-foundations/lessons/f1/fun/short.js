/* f1 · a mission takes three right answers (the owner's rule for this sample, 24 December 2026; the other lessons keep theirs).
   A right answer is one the learner gave, also after a miss, not after opening the worked solution: exactly what the skill's own record
   already counts (JetPractice.skill(id).right), so nothing is stored here and an old learner's answers count. The three are of three
   kinds, easy to harder. Finished is not mastered: the full practice goes on unchanged behind "Practise more until it sticks".
   window.F1Short = { NEED, right(id), finished(id), kind(id, a) }; skills.js asks kind() which type comes next, missions.js asks finished(). */
(function () {
'use strict';
const D = document, NEED = 3, ORDER = { 'f1.factor': [1, 0, 2], 'f1.solve': ['one', 'two', 'off'], 'f1.spin': [0, 1, 2], 'f1.angle': [0, 1, 2] }, IDS = Object.keys(ORDER);
const J = () => window.JetPractice, sk = id => J().skill(id), right = id => Math.min(NEED, sk(id).right || 0);
const finished = id => sk(id).mastered || right(id) >= NEED;
const running = id => !!ORDER[id] && !finished(id) && sk(id).last !== 'faded';
/* which problem a running mission asks: only while the ladder draws one, so whoever else calls a generator still gets every type */
let drawing = false;
const kind = (id, a) => { if (!drawing || !running(id)) return -1; const k = ORDER[id][right(id)]; if (typeof k === 'number') return k;
  const of = a.map((x, i) => x.m === k && !x.easy ? i : -1).filter(i => i >= 0); return of[Math.floor(Math.random() * of.length)]; };
window.F1Short = { NEED, right, finished, kind };
const draws = e => e.target.closest?.('[data-part="practise"] :is(.go, .skillnav button)');
D.addEventListener('click', e => { if (draws(e)) { drawing = true; setTimeout(() => { drawing = false; }, 0); } }, true);
D.addEventListener('click', () => { drawing = false; });

/* #practise, not .u-part: opened directly (a reload, a link), Practise draws its first problem before unit.js wraps it */
const item = () => D.querySelector('#practise .item'), missions = () => window.F1Fun.missions;
const count = id => `Right answers: <b>${right(id)} of ${NEED}</b>`;
/* the header of a running mission: its count, and none of the rules of mastery (look.css, .fun-short) */
function head() { const it = item(), id = window.__practice && window.__practice.id, meta = it && it.querySelector('.meta'); if (!meta || it.classList.contains('fun-short') || !running(id)) return;
  it.classList.add('fun-short'); it.dataset.id = id; it.dataset.tries = sk(id).tries || 0; it.dataset.n = right(id);
  const s = meta.querySelector('.stage'), t = s.textContent.match(/^(?:New|Back|Same)[^:]*: (\w)(.*?)(?: first)?$/); if (t) s.textContent = t[1].toUpperCase() + t[2];
  s.insertAdjacentHTML('beforebegin', `<span class="fun-n">${count(id)}</span>`); }
D.addEventListener('jet:item', head);
/* the problem is over: the count moves, and after the third there are two ways on */
function over() { const it = item(), id = it && it.dataset.id, go = it && it.querySelector(':scope > .go'); if (!go || !it.classList.contains('fun-short') || (sk(id).tries || 0) <= +it.dataset.tries) return; it.dataset.tries = Infinity;
  queueMicrotask(() => { const n = right(id), fb = it.querySelector('.fb'), gave = !it.querySelector('.fb .fun-note') && window.__practice.id === id; if (!gave) return;
    it.querySelector('.fun-n').innerHTML = count(id); const m = missions().find(x => x.key === id), done = finished(id), whole = sk(id).mastered, solved = n > +(it.dataset.n || 0);
    fb.insertAdjacentHTML('beforeend', ` <span class="note fun-note">${done ? `<strong>Mission finished: you built the ${m.part}.</strong>${whole ? '' : ' To master the skill, practise more, now or another day.'}` : solved ? `That is ${n} of ${NEED}.` : `The count stays at ${n} of ${NEED}. An answer you work out yourself adds one.`}</span>`);
    if (!done || whole) return;   /* mastered by the same answer: the page's own ending for a mastered skill is the true one */
    const run = go.onclick, next = after(m); go.textContent = next ? `Next mission: ${next.name}` : 'See your engine';
    go.onclick = () => { const b = next && it.querySelector(`.skillnav button[data-s="${next.key}"]`); if (b) b.click(); else location.hash = next ? '#' + next.where : ''; };
    go.insertAdjacentHTML('afterend', '<button type="button" class="btn stopnow fun-more">Practise more until it sticks</button>'); go.nextElementSibling.onclick = run; }); }
/* the next mission not done yet: the ones after this, then the ones before it */
const after = m => { const M = missions(), got = window.F1Fun.earned(), i = M.indexOf(m); return [...M.slice(i + 1), ...M.slice(0, i)].find(x => !got.includes(x)); };

/* all skill missions finished, Practise not mastered: the home leads on to Do, which is what comes next */
function home() { const st = window.JetUnit.status(), a = D.getElementById('u-primary'), row = k => D.querySelector(`#u-home a.u-prow[href="#${k}"]`), p = row('practise'), d = row('do');
  if (!a || !p || !d || st.next !== 'practise' || st.faded || !IDS.every(finished) || a.dataset.fun) return; a.dataset.fun = '1';
  if (st.done.do) { a.textContent = 'Practise more until it sticks'; return; }
  a.href = '#do'; a.textContent = `Continue: ${d.querySelector('.nm').textContent.trim()}`; const nx = p.querySelector('.nx'); if (nx) d.querySelector('.nm').append(' ', nx); p.removeAttribute('aria-current'); d.setAttribute('aria-current', 'step'); }

/* the ladder opens at the first skill not mastered; here, at the first mission not finished */
const P = J(), ladder = P.ladder;
P.ladder = (el, ids, o) => { const mine = ids.some(id => ORDER[id]); if (mine) IDS.forEach(id => P.types(id));   /* every type is counted before a mission narrows the choice */
  drawing = mine; try { ladder(el, ids, o); } finally { drawing = false; }
  const at = mine && el.querySelector('.item:not(.doneall)') && window.__practice.id, next = at && ORDER[at] && !running(at) && sk(at).last !== 'faded' && ids.find(running); if (next) el.querySelector(`.skillnav button[data-s="${next}"]`)?.click(); };
P.on(over);
const start = () => { const h = D.getElementById('u-home'); if (!h || !window.JetUnit) return false; home(); new MutationObserver(home).observe(h, { childList: true }); return true; };
if (!start()) { const w = new MutationObserver(() => { if (start()) w.disconnect(); }); w.observe(D.documentElement, { childList: true, subtree: true }); }
})();
