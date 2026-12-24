/* Jet Engine Academy · the course hub (hub/src → index.html at the repository root)
   Layout and states: kit/DESIGN.md §7. Data: JetStory (acts, titles, traveller lines) and JetCourse (registry,
   progress, links). During the waves the hub links only pages already in the new course (owner decision d9a);
   every other page is listed with "Not yet in the new course" and no link. A chapter's live lesson units
   (JetCourse.UNITS) are linked under its row, whether its own page has moved or not. */
(function () {
  'use strict';
  const C = window.JetCourse, S = window.JetStory, D = document;
  const $ = id => D.getElementById(id);
  const h = (tag, cls, text, attrs) => {
    const e = D.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    return e;
  };
  const NOT_YET = 'Not yet in the new course';
  const pad = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const longDate = iso => { const [y, m, d] = iso.split('-').map(Number); return d + ' ' + MONTHS[m - 1] + ' ' + y; };
  const actTitle = name => (/^(Prologue|Finale)/.test(name) ? name : 'Act ' + name);
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  function pageLink(id, text, cls, extra) {
    if (!C.migrated(id)) return null;
    const a = h('a', cls, text, { href: C.href('hub', id, extra), 'data-course-to': id });
    if (extra && extra.c) a.setAttribute('data-course-c', extra.c);
    if (C.mode() === 'hosted') { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }

  /* ---------------------------------------------------------------- the live lesson units (JetCourse.UNITS) */
  const START_UNIT = 'f1';   // where a visitor without progress begins
  /* a chapter's live units, in concept order */
  const unitsOf = k => C.units().map(C.concept).filter(c => c && c.module === k).sort((a, b) => a.index - b.index).map(c => c.id);
  function unitLink(id, text, cls) {
    const a = h('a', cls, text, { href: C.unitHref(id, 'hub'), 'data-unit': id });
    if (C.mode() === 'hosted') { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  /* the unit to go on with: the first one started and not finished, else the first one not started; in course order */
  function nextUnit() {
    const all = S.CHAPTER_KEYS.flatMap(unitsOf).map(id => C.unitStatus(id));
    const started = all.some(u => u.state !== 'not-started');
    return { started, unit: all.find(u => u.state === 'in-progress') || all.find(u => u.state === 'not-started') || null };
  }

  /* ---------------------------------------------------------------- 1. the one primary action
     Concepts learned: on to the next concept. None, but a lesson unit started: on with the units. Neither: unit f1. */
  function primary(learned, go) {
    const slot = $('primary'); slot.textContent = '';
    let node = null, label;
    if (learned.size === 0) {
      const u = go.started ? go.unit : C.unitStatus(START_UNIT);
      if (u) {
        label = !go.started ? 'Start Act I' : (u.state === 'in-progress' ? 'Continue: ' : 'Start: ') + u.title;
        node = unitLink(u.unit, label, 'btn-primary');
        slot.appendChild(h('p', 'where', 'Unit ' + u.unit + (go.started ? '' : ' · ' + u.title)
          + (u.state === 'in-progress' ? ' · ' + u.mastered + ' of ' + plural(u.of, 'skill') + ' mastered' : ' · about ' + u.minutes + ' min')));
      } else node = pageLink('tree', label = 'Open the knowledge tree', 'btn-primary');   // every live unit is mastered
    } else {
      const at = C.continueAt(learned);
      if (at) {
        label = 'Continue: ' + at.concept.name;
        node = pageLink(at.chapter, label, 'btn-primary', { c: at.concept.id })
          || pageLink('tree', label, 'btn-primary', { c: at.concept.id });   // the tree's bar fires jet:concept for it
        slot.appendChild(h('p', 'where', 'Chapter ' + S.chapter(at.chapter).number + ' · ' + S.chapter(at.chapter).row.chapter));
      } else {
        label = 'Build your own engine';
        node = pageLink('workshop', label, 'btn-primary');
      }
    }
    if (!node) {
      node = h('button', 'btn-primary', label, { type: 'button', disabled: '', 'aria-describedby': 'primary-why' });
      slot.insertBefore(node, slot.firstChild);
      slot.appendChild(h('p', 'why', 'The chapters are moving into the new course. This opens as soon as the first one arrives.', { id: 'primary-why' }));
      return;
    }
    slot.insertBefore(node, slot.firstChild);
  }

  /* ---------------------------------------------------------------- 1b. "N to review", beside the primary action (plan P2)
     Spaced review of the lesson skills (kit/course reviewQueue). Hidden until a skill has been mastered (a skill that faded
     in review still counts), and hidden when storage cannot be read (hidden rather than wrong, DESIGN.md §13). At 0: "All caught up". */
  function review() {
    const slot = $('primary');
    const old = $('review'); if (old) old.remove();
    const q = C.reviewQueue();
    if (!C.store.readable || !q.anyMastered) return;   // a failed write alone (quota) does not hide what reads show
    let node;
    if (q.total) {
      node = h('button', 'btn-review', null, { id: 'review', type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false' });
      node.appendChild(h('span', 'review-n', String(q.total)));
      node.appendChild(D.createTextNode(' to review'));
      node.addEventListener('click', e => window.JetReviewSheet && window.JetReviewSheet.open(e.currentTarget, 'hub', $('acts-h')));
    } else {
      node = h('p', 'caught-up', null, { id: 'review', role: 'status' });
      node.appendChild(h('span', 'tick', '✓', { 'aria-hidden': 'true' }));
      node.appendChild(D.createTextNode(' All caught up'));
    }
    slot.insertBefore(node, slot.querySelector('.why'));   // after "Continue" and its chapter line
  }

  /* ---------------------------------------------------------------- storage off: the §13 notice, once per page view */
  let storeNoteShut = false;
  function storeNote() {
    const n = $('store-note');
    n.hidden = C.store.ok || storeNoteShut;
  }

  /* a chapter's live units under its row: each a link, with its state (hidden rather than wrong when storage can't be read) */
  function unitRows(ids) {
    const ul = h('ul', 'units');
    ids.forEach(id => {
      const u = C.unitStatus(id), li = h('li'), a = unitLink(id, null, 'unit');
      a.appendChild(h('span', 'unit-id', 'Unit ' + id));
      a.appendChild(h('span', 'unit-title', u.title));
      a.appendChild(h('span', 'unit-state', !C.store.readable || u.state === 'not-started' ? 'About ' + u.minutes + ' min'
        : u.state === 'done' ? '✓ Mastered' : u.mastered + ' of ' + plural(u.of, 'skill') + ' mastered'));
      li.appendChild(a); ul.appendChild(li);
    });
    return ul;
  }

  /* ---------------------------------------------------------------- 2. the acts */
  function acts(learned) {
    const list = $('acts'); list.textContent = '';
    const dates = C.actDates();
    C.acts().forEach(act => {
      const li = h('li', 'act');
      const head = h('div', 'act-head');
      head.appendChild(h('h3', 'act-title display', actTitle(act.name)));
      const chapters = act.pages.filter(id => C.page(id).module);
      const total = chapters.reduce((n, k) => n + C.chapterProgress(k, learned).of, 0);
      const got = chapters.reduce((n, k) => n + C.chapterProgress(k, learned).learned, 0);
      const done = chapters.length > 0 && chapters.every(k => S.signed(k, learned));
      if (done) {
        const d = dates[act.name] || C.markAct(act.name, today());
        const st = h('p', 'act-status done', null, { 'aria-label': 'Act complete, ' + longDate(d) });
        st.appendChild(h('span', 'tick', '✓', { 'aria-hidden': 'true' }));
        st.appendChild(D.createTextNode(' Complete · ' + longDate(d)));
        head.appendChild(st);
      } else if (total) head.appendChild(h('p', 'act-status', got + ' of ' + plural(total, 'concept')));
      li.appendChild(head);

      const rows = h('ul', 'rows');
      act.pages.forEach(id => {
        const p = C.page(id), ch = p.module ? S.chapter(id) : null;
        const row = h('li', 'row' + (p.kind === 'sim' && p.proving ? ' proving' : ''));
        const name = h('div', 'row-name');
        const kicker = id === 'tree' ? 'Prologue' : ch ? 'Chapter ' + ch.number : p.proving ? 'Proving ground' : 'Finale';
        name.appendChild(h('span', 'row-kicker', kicker));
        const title = pageLink(id, p.title, 'row-title') || h('span', 'row-title', p.title);
        name.appendChild(title);
        const story = S.ORDER.find(r => r.key === id);
        if (story) name.appendChild(h('span', 'row-hook', story.hook));
        row.appendChild(name);
        const side = h('div', 'row-side');
        if (ch) {
          const pr = C.chapterProgress(id, learned);
          const bar = h('span', 'meter', null, { 'aria-hidden': 'true' });
          const fill = h('span', 'meter-fill'); fill.style.width = (100 * pr.learned / pr.of) + '%';
          bar.appendChild(fill); side.appendChild(bar);
          side.appendChild(h('span', 'row-count', pr.learned + ' / ' + pr.of, { 'aria-label': pr.learned + ' of ' + pr.of + ' concepts learned' }));
        }
        const units = ch ? unitsOf(id) : [];
        if (!C.migrated(id)) side.appendChild(units.length ? h('span', 'row-ready', plural(units.length, 'unit') + ' ready') : h('span', 'row-later', NOT_YET));
        row.appendChild(side);
        if (units.length) row.appendChild(unitRows(units));
        rows.appendChild(row);
      });
      li.appendChild(rows);
      list.appendChild(li);
    });
  }

  /* ---------------------------------------------------------------- 3. the traveller */
  function traveller(learned) {
    const ol = $('traveller'); ol.textContent = '';
    const lines = S.traveller(learned);
    lines.forEach(r => {
      const li = h('li', 'line' + (r.signed ? ' signed' : ''));
      li.appendChild(h('span', 'mark', r.signed ? '✓' : '', { 'aria-hidden': 'true' }));
      li.appendChild(h('span', 'line-text', r.line));
      li.appendChild(h('span', 'line-state', r.signed ? 'Signed' : 'Not signed'));
      ol.appendChild(li);
    });
    const n = lines.filter(r => r.signed).length;
    ol.setAttribute('aria-label', 'Traveller: ' + n + ' of ' + lines.length + ' lines signed');
  }

  /* ---------------------------------------------------------------- finale reached */
  function finale(learned) {
    const box = $('finale');
    const reached = S.CHAPTER_KEYS.every(k => S.signed(k, learned)) || S.signed('workshop');
    box.hidden = !reached; box.textContent = '';
    if (!reached) return;
    box.appendChild(h('p', 'kicker', 'Finale reached'));
    box.appendChild(h('h2', 'display', 'Finale · Your engine', { id: 'finale-h' }));
    box.appendChild(h('p', null, S.chapter('N').copy.next));
    const a = pageLink('workshop', 'Open the Engine Workshop', 'btn-secondary');
    box.appendChild(a || h('p', 'row-later', 'Engine Workshop: ' + NOT_YET));
  }

  /* ---------------------------------------------------------------- the link's note */
  function note() {
    const r = C.arrival, n = $('note');
    const parts = [];
    if (r.added) parts.push('Added ' + plural(r.added, 'concept') + ' from your link.');
    if (r.ownEngine) parts.push('Your link signed the finale line.');
    if (r.error) parts.push('The progress in your link could not be read: ' + r.error + ' Nothing changed.');
    n.textContent = parts.join(' ');
    n.hidden = !parts.length;
  }

  /* a redraw (another tab's change, the storage event) must not lose focus: remember the focused control by its id,
     or by its place among the focusable controls of the nearest container with an id, and focus its new copy */
  const FOCUSABLE = 'a[href],button,input,select,textarea,[tabindex]';
  function focusKey() {
    const a = D.activeElement;
    if (!a || a === D.body || a === D.documentElement) return null;
    if (a.id) return { el: a, id: a.id };
    const box = a.parentElement && a.parentElement.closest('[id]');
    return box ? { el: a, box: box.id, i: [...box.querySelectorAll(FOCUSABLE)].indexOf(a) } : null;
  }
  function refocus(k) {
    if (!k || D.contains(k.el)) return;   // focus was not on a redrawn control
    let n = k.id ? $(k.id) : null;
    if (!n && k.box && $(k.box)) n = $(k.box).querySelectorAll(FOCUSABLE)[k.i] || null;
    if (n && n.matches && !n.matches(FOCUSABLE)) n.tabIndex = -1;   // "All caught up" took the button's place
    (n || $('acts-h')).focus();
  }
  function render() {
    const learned = C.learned(), k = focusKey(), go = nextUnit();
    D.documentElement.classList.toggle('first-visit', learned.size === 0 && !go.started);
    primary(learned, go); review(); finale(learned); acts(learned); traveller(learned); storeNote();
    refocus(k);
    if (window.JetReviewSheet) window.JetReviewSheet.refresh($('review'));
  }
  /* the way to the lesson units: the list of every live unit (docs/lessons/index.html, built from JetCourse.UNITS) */
  { const a = $('units-link'), hosted = C.mode() === 'hosted'; a.href = (hosted ? C.BASE : '') + 'docs/lessons/index.html'; if (hosted) { a.target = '_blank'; a.rel = 'noopener'; } }
  note(); render();
  window.addEventListener('jet:progress', render);
  /* another tab changed progress: concepts, the finale line, or the lesson skills (either store) */
  const WATCH = [C.KEYS.learned, C.KEYS.ownEngine, C.KEYS.skills, C.KEYS.practice, C.KEYS.migrated];
  window.addEventListener('storage', e => { if (!e.key || WATCH.includes(e.key)) render(); });
  $('store-note-x').addEventListener('click', () => { storeNoteShut = true; storeNote(); $('acts-h').focus(); });
  $('code-link').addEventListener('click', e => window.JetCourseBar && window.JetCourseBar.openProgressCode(e.currentTarget));
})();
