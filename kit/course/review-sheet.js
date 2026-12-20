/* ============================================================================
   Jet Engine Academy kit · course/review-sheet.js  (JetReviewSheet)
   The review sheet (plan P2): the units with skills due for spaced review, each a link into its unit at #review.
   Opened from the hub's "N to review". A dialog in the course bar's style (kit/ui/coursebar.css: .jcb-scrim,
   .jcb-dialog, .jcb-btn) plus kit/course/review-sheet.css. One sheet open at a time (DESIGN.md §13): opening it
   closes the progress-code dialog. Escape or Close returns focus to the opener.
   Needs JetCourse. Inline after kit/course/course.js:
     <script src="../../kit/course/review-sheet.js" data-inline></script>
   API: JetReviewSheet.open(opener, fromPageId), .close(), .isOpen()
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
  let back = null, opener = null, from = 'hub', inerted = [];

  function fill(dlg) {
    dlg.textContent = '';
    const q = C.reviewQueue();
    dlg.appendChild(h('h2', { id: 'jrs-h', tabindex: '-1' }, q.total ? plural(q.total, 'skill') + ' to review' : 'All caught up'));
    dlg.appendChild(h('p', null, q.total
      ? 'Skills you mastered come back after 1, 3, 10, 30 and 60 days. Review them in their unit, on fresh numbers.'
      : 'Nothing is due. Skills you mastered come back after 1, 3, 10, 30 and 60 days.'));
    if (q.total) {
      const ul = h('ul', { class: 'jrs-list' });
      q.units.forEach(u => {
        const li = h('li', { class: 'jrs-row' });
        const a = h('a', { class: 'jrs-link', href: C.unitHref(u.unit, from, C.REVIEW_HASH), 'data-unit': u.unit,
          'aria-label': 'Review unit ' + u.unit + ', ' + u.title + ': ' + plural(u.due, 'skill') + ' due' });
        const txt = h('span', { class: 'jrs-text' });
        txt.appendChild(h('span', { class: 'jrs-kicker' }, 'UNIT ' + u.unit));
        txt.appendChild(h('span', { class: 'jrs-title' }, u.title));
        txt.appendChild(h('span', { class: 'jrs-meta' }, plural(u.due, 'skill') + ' due'));
        a.appendChild(txt);
        a.appendChild(h('span', { class: 'jrs-go', 'aria-hidden': 'true' }, 'Review ›'));
        if (C.mode() === 'hosted') {
          a.target = '_blank'; a.rel = 'noopener';
          a.setAttribute('aria-label', a.getAttribute('aria-label') + ', opens in a new tab');
          a.lastChild.textContent = 'Review ↗';
        }
        li.appendChild(a); ul.appendChild(li);
      });
      dlg.appendChild(ul);
    }
    const close = h('button', { class: 'jcb-btn', type: 'button' }, 'Close');
    close.addEventListener('click', () => api.close());
    dlg.appendChild(close);
  }

  const api = {
    open(o, fromId) {
      if (root.JetCourseBar && typeof root.JetCourseBar.closeProgressCode === 'function') root.JetCourseBar.closeProgressCode();
      if (back) api.close();
      opener = o || D.activeElement; from = fromId || 'hub';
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
      if (opener && opener.setAttribute) opener.setAttribute('aria-expanded', 'true');
      dlg.querySelector('h2').focus();
    },
    close() {
      if (!back) return;
      back.remove(); back = null;
      inerted.forEach(e => { e.inert = false; }); inerted = [];
      if (opener && opener.setAttribute) opener.setAttribute('aria-expanded', 'false');
      if (opener && opener.focus && D.contains(opener)) opener.focus();
    },
    /* the count changed in another tab: redraw what is open */
    refresh() {
      if (!back) return;
      const dlg = back.querySelector('.jrs'), had = dlg.contains(D.activeElement);
      fill(dlg);
      if (had) dlg.querySelector('h2').focus();
    },
    isOpen: () => !!back
  };
  root.JetReviewSheet = Object.freeze(api);
})(typeof window !== 'undefined' ? window : globalThis);
