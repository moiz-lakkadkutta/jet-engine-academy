/* ============================================================================
   Jet Engine Academy kit · course/unit-card.js  (JetUnitCard)
   A concept's unit on its module page: the "Module concept card" of kit/DESIGN.md §13 (Footer row), shown at the
   concept's Go-deeper step. The step text stays the summary; the unit is the deep path. Title, minutes, status and link
   all come from JetCourse, so a unit gets its card from its one entry in JetCourse.UNITS: rebuild the module's page.
   A concept without a unit gets null: no chip, no button, no dead link. Storage off: no chip, and the §13 notice line.
   Needs JetCourse (kit/course/course.js, inlined first) and kit/course/unit-card.css with kit/ui/tokens.css's names:
   --sheet --surface --tile --s-ink --s-ink-2 --s-line --focus --f-ui.
   API: JetUnitCard.card(conceptId, fromPageId) → element or null   (fromPageId: the module's key, such as 'M')
   ============================================================================ */
(function (root) {
  'use strict';
  const D = root.document;
  const h = (tag, cls, text, attrs) => {
    const e = D.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (attrs) for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
    return e;
  };
  function card(id, from) {
    const J = root.JetCourse, u = J && J.UNITS && J.UNITS[id]; if (!u) return null;
    const s = J.unitStatus(id), off = !J.store.ok, sk = n => n + ' skill' + (n === 1 ? '' : 's');
    const days = t => { const d = Math.max(1, Math.round((t - Date.now()) / 864e5)); return d === 1 ? 'tomorrow' : 'in ' + d + ' days'; };
    const st = s.due ? 'due' : s.state;
    const CHIP = { 'not-started': ['○', 'Not started'], 'in-progress': ['◐', 'In progress'], due: ['↻', 'Review due · ' + sk(s.due)], done: ['✓', 'Mastered'] }[st];
    const BTN = { 'not-started': 'Start unit', 'in-progress': 'Continue unit', due: 'Review unit', done: 'Review unit' }[st];
    const META = { 'not-started': 'About ' + u.minutes + ' min · your progress saves', 'in-progress': s.mastered + ' of ' + s.of + ' skills mastered · your progress saves',
      due: sk(s.due) + ' to review today', done: s.nextDue ? 'Next review: ' + days(s.nextDue) : 'Every skill mastered' }[st];
    const box = h('div', 'ucard', null, { role: 'group', 'aria-label': 'Unit ' + id + ': ' + u.title });
    const txt = h('div', 'ucard-t');
    if (!off) {
      const chip = h('span', 'uchip s-' + st); chip.append(h('span', '', CHIP[0] + ' ', { 'aria-hidden': 'true' }), CHIP[1]); txt.append(chip);
    }
    txt.append(h('span', 'ucard-n', 'Unit ' + id + ' · ' + u.title));
    txt.append(h('span', 'ucard-m', off ? 'Your progress can\u2019t be saved in this browser, so it lasts until you close this page.' : META));
    const name = BTN + ': unit ' + id + ', ' + u.title;
    const a = h('a', 'ucard-b' + (st === 'done' ? ' sec' : ''), BTN + ' ›', { href: J.unitHref(id, from), 'data-unit': id, 'aria-label': name });
    if (J.mode() === 'hosted') { a.target = '_blank'; a.rel = 'noopener'; a.textContent = BTN + ' ↗'; a.setAttribute('aria-label', name + ', opens in a new tab'); }
    box.append(txt, a); return box;
  }
  root.JetUnitCard = Object.freeze({ card });
})(typeof window !== 'undefined' ? window : globalThis);
