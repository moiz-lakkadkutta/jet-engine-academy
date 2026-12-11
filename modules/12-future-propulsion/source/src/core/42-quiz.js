/* ================================================================
   42 quiz: "Check yourself" cards with per-option feedback (§3.3)
   questions: [{ level, q, opts: [[text, correct:boolean, why], ...] }]
   ================================================================ */
UI.quiz = function (cid, questions, o) {
  o = o || {};
  /* level filter: hide questions above the level, but always keep at least three */
  let qs = questions.map((q, i) => Object.assign({ key: 'q' + (i + 1) }, q));
  const visible = qs.filter(q => (q.level || 1) <= S.level);
  const hidden = qs.length - Math.max(visible.length, Math.min(3, qs.length));
  if (visible.length < 3) qs = qs.slice().sort((a, b) => (a.level || 1) - (b.level || 1)).slice(0, Math.min(3, qs.length)).sort((a, b) => a.key.localeCompare(b.key, 'en', { numeric: true }));
  else qs = visible;
  const root = el('div', { cls: 'quiz' });
  const res = {}; let i = 0, only = null;
  function dots() { return `<div class="qdots" aria-hidden="true">${qs.map((q, j) => `<i class="${res[q.key] === true ? 'ok' : res[q.key] === false ? 'no' : ''}${j === i ? ' cur' : ''}"></i>`).join('')}</div>`; }
  function render() {
    const q = qs[i];
    root.innerHTML = `<div class="qtop">${dots()}<span class="lvb l${q.level || 1}">${LV_SHORT[q.level || 1]}</span><span class="qn">${i + 1} / ${qs.length}</span></div>
      <h2 class="qq" tabindex="-1">${q.q}</h2>
      <div class="qopts" role="group" aria-label="Answers">${q.opts.map((op, j) => `<div class="qopt" data-j="${j}"><button type="button"><span class="lt">${'ABCD'[j]}</span><span class="ot">${op[0]}</span><span class="vd">${op[1] ? ico('tick') + 'Correct' : 'Not quite'}</span></button><p class="qx">${op[2]}</p></div>`).join('')}</div>
      <div class="qnav"></div>${i === 0 && hidden > 0 ? `<p class="qhidden">${hidden} harder question${hidden > 1 ? 's are' : ' is'} hidden by your level filter.</p>` : ''}`;
    $$('.qopt', root).forEach(row => $('button', row).addEventListener('click', () => answer(+row.dataset.j)));
  }
  function answer(j) {
    const q = qs[i], ok = !!q.opts[j][1];
    if (res[q.key] == null) { res[q.key] = ok; if (!only) PROG.quizSet(cid, q.key, ok); }
    $$('.qopt', root).forEach((row, k) => {
      $('button', row).disabled = true;
      const right = !!q.opts[k][1];
      if (k === j) row.classList.add(ok ? 'right' : 'wrong', 'show');
      else if (right) row.classList.add('right', 'show');
      else row.classList.add('dim');
    });
    $('.qdots', root).outerHTML = dots();
    const others = q.opts.map((op, k) => k).filter(k => k !== j && !q.opts[k][1]);
    const nav = $('.qnav', root);
    nav.innerHTML = `${others.length ? '<button type="button" class="why">Why the others are wrong</button>' : ''}<span style="flex:1"></span><button type="button" class="btn-p nx">${i < qs.length - 1 ? 'Next question' : 'See how you did'}${ico('chev')}</button>`;
    const w = $('.why', nav); if (w) w.addEventListener('click', () => { others.forEach(k => $$('.qopt', root)[k].classList.add('show')); w.remove(); });
    $('.nx', nav).addEventListener('click', () => { if (i < qs.length - 1) { i++; render(); focusQ(); } else finish(); });
    $('.nx', nav).focus({ preventScroll: true });
    const rowEl = $$('.qopt', root)[j]; if (rowEl && rowEl.scrollIntoView) rowEl.scrollIntoView({ block: 'nearest', behavior: S.rm ? 'auto' : 'smooth' });
  }
  const focusQ = () => { const q = $('.qq', root); q && q.focus({ preventScroll: true }); };
  function finish() {
    const missed = qs.filter(q => res[q.key] === false);
    const allRight = !missed.length && !only;
    if (allRight && !PROG.has(cid)) { PROG.set(cid, true); M12.toast('That one’s yours. Marked as learned.', 'Undo', () => PROG.set(cid, false)); }
    o.onFinish && o.onFinish({ allRight, missed: missed.length, total: qs.length, retry: () => { qs = missed; only = true; Object.keys(res).forEach(k => delete res[k]); i = 0; render(); focusQ(); } });
  }
  render();
  return { el: root, focus: focusQ };
};
