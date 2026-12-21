/* ============================================================================
   Jet Engine Academy kit · course/review-sheet.js  (JetReviewSheet)
   The review sheet (plan P2): the units with skills due for spaced review, and one action, "Start review", to the
   spaced-review page (JetCourse.REVIEW_PAGE; DESIGN.md §13: a unit's #review is its warm-up check, not this).
   Opened from the hub's "N to review". A dialog in the course bar's style (kit/ui/coursebar.css: .jcb-scrim,
   .jcb-dialog, .jcb-btn) plus kit/course/review-sheet.css. One sheet open at a time (DESIGN.md §13): opening it
   closes the progress-code dialog. Escape or Close returns focus to the opener.
   Needs JetCourse. Inline after kit/course/course.js:
     <script src="../../kit/course/review-sheet.js" data-inline></script>
   API: JetReviewSheet.open(opener, fromPageId, fallback), .close(), .refresh(newOpener), .isOpen()
   fallback: the element focus goes to on close when the opener is gone (the hub passes its #acts-h heading).
   ============================================================================ */
(function (root) {
  'use strict';
  const D = root.document, C = root.JetCourse;
  if (!D || !C) return;
  const h = (tag, attrs, text) => {
    const e = D.createElement(tag);
    if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  };
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  let back = null, opener = null, fallback = null, from = 'hub', inerted = [];
  /* aria-expanded only on a control that opens the sheet (aria-haspopup); never on "All caught up", which is text */
  const expand = (el, v) => { if (el && el.getAttribute && el.getAttribute('aria-haspopup') === 'dialog') el.setAttribute('aria-expanded', v); };

  function fill(dlg) {
    dlg.textContent = '';
    const q = C.reviewQueue();
    dlg.appendChild(h('h2', { id: 'jrs-h', tabindex: '-1' }, q.total ? plural(q.total, 'skill') + ' to review' : 'All caught up'));
    dlg.appendChild(h('p', null, q.total
      ? 'Skills you mastered come back after 1, 3, 10, 30 and 60 days. The review mixes them, on fresh numbers.'
      : 'Nothing is due. Skills you mastered come back after 1, 3, 10, 30 and 60 days.'));
    if (q.total) {
      const ul = h('ul', { class: 'jrs-list', 'aria-label': 'Due, by unit' });
      q.units.forEach(u => {
        const li = h('li', { class: 'jrs-row' });
        const txt = h('span', { class: 'jrs-text' });
        txt.appendChild(h('span', { class: 'jrs-kicker' }, 'UNIT ' + u.unit));
        txt.appendChild(h('span', { class: 'jrs-title' }, u.title));
        li.appendChild(txt);
        li.appendChild(h('span', { class: 'jrs-due' }, plural(u.due, 'skill') + ' due'));
        ul.appendChild(li);
      });
      dlg.appendChild(ul);
      /* one action: the spaced-review page, every due skill mixed (JetCourse.REVIEW_PAGE) */
      const go = h('a', { class: 'jcb-btn jcb-primary jrs-go', href: C.reviewHref(from), id: 'jrs-start' }, 'Start review ›');
      if (C.mode() === 'hosted') { go.target = '_blank'; go.rel = 'noopener'; go.textContent = 'Start review ↗'; go.setAttribute('aria-label', 'Start review, opens in a new tab'); }
      dlg.appendChild(go);
    }
    const close = h('button', { class: 'jcb-btn', type: 'button', id: 'jrs-close' }, 'Close');
    close.addEventListener('click', () => api.close());
    dlg.appendChild(close);
  }

  const api = {
    open(o, fromId, fb) {
      if (root.JetCourseBar && typeof root.JetCourseBar.closeProgressCode === 'function') root.JetCourseBar.closeProgressCode();
      if (back) api.close();
      opener = o || D.activeElement; from = fromId || 'hub'; fallback = fb || null;
      back = h('div', { class: 'jcb-scrim jrs-scrim' });
      const dlg = h('div', { class: 'jcb-dialog jrs', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'jrs-h', id: 'jrs' });
      fill(dlg);
      back.appendChild(dlg);
      back.addEventListener('click', e => { if (e.target === back) api.close(); });
      back.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.preventDefault(); api.close(); return; }
        if (e.key !== 'Tab') return;
        const f = [...dlg.querySelectorAll('a[href],button')];
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (D.activeElement === first || D.activeElement === dlg.querySelector('h2'))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && D.activeElement === last) { e.preventDefault(); first.focus(); }
      });
      /* the page behind is inert while the sheet is open, so a screen reader stays in it */
      inerted = [...D.body.children].filter(e => e !== back && !e.inert);
      inerted.forEach(e => { e.inert = true; });
      D.body.appendChild(back);
      expand(opener, 'true');
      dlg.querySelector('h2').focus();
    },
    close() {
      if (!back) return;
      back.remove(); back = null;
      inerted.forEach(e => { e.inert = false; }); inerted = [];
      expand(opener, 'false');
      if (opener && opener.focus && D.contains(opener)) {
        if (!opener.matches('a[href],button,input,select,textarea,[tabindex]')) opener.tabIndex = -1;   // the page redrew it as text ("All caught up")
        opener.focus();
      } else if (fallback && D.contains(fallback)) fallback.focus();   // the opener is gone (the page hid it): its fallback
    },
    /* the count changed in another tab: redraw what is open, keeping focus on the same control (Start review,
       Close or the heading; the heading when that control is gone). newOpener: the page redrew its opener too. */
    refresh(newOpener) {
      if (!back) return;
      if (newOpener && opener && !D.contains(opener)) { opener = newOpener; expand(opener, 'true'); }
      const dlg = back.querySelector('.jrs'), a = D.activeElement, had = dlg.contains(a), id = had && a.id;
      fill(dlg);
      if (had) (id && D.getElementById(id) || dlg.querySelector('h2')).focus();
    },
    isOpen: () => !!back
  };
  root.JetReviewSheet = Object.freeze(api);
})(typeof window !== 'undefined' ? window : globalThis);
