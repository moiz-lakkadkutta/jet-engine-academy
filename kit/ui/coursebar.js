/* ============================================================================
   Jet Engine Academy kit · ui/coursebar.js  (JetCourseBar)
   The course bar every page in the new course carries (kit/DESIGN.md §6), and the runtime half of JetCourse:

   - At load (this file sits in <head>, after kit/story/story.js, kit/course/concepts.js and kit/course/course.js)
     it merges the page's #jp= progress and #deck= engine into storage before the page reads them: a union,
     progress never shrinks.
   - Once the document is ready it mounts the bar on the page named by <html data-course-page="<id>"> (ids are
     JetCourse.SEQUENCE: hub, tree, F … N, lab, shape, life, transients, workbench, experimental, workshop), or
     on demand: JetCourseBar.mount('C').
   - Fills <a data-concept="t3"> with the link to where t3 is taught; on arrival with #c=t3 it fires a
     "jet:concept" event on window ({ detail: { id } }) and scrolls to [data-concept-target="t3"] if present.
   - Every course link (bar, JetStory openers and closers, data-concept links) carries #jp=…&deck=…, refreshed
     at the moment it is followed.
   - The progress-code dialog: copy this browser's code, paste one from elsewhere (merged as a union).
   - The deck return contract (plan K2): on a page opened with #deck=…&return=<unit url> and kit/sim/return.js
     (JetReturn) inlined before this file, a valid return puts "‹ Back to unit <id>" first in the bar (on a phone it
     takes the place of Prev). An invalid return shows nothing. JetCourseBar.complete() records the unit's Do as
     done in kit/course (JetCourse.complete, the "jet:complete" event); JetCourseBar.returnTo is the validated
     return or null.

   Styles: kit/ui/coursebar.css (inline both with data-inline). Pages keep their content clear of var(--bar-h).
   Browser only: window.JetCourseBar.
   ============================================================================ */
(function (root) {
  'use strict';
  const C = root.JetCourse, D = root.document;
  if (!C || !D) return;

  /* 1. merge what the link brought, before the page reads progress (a return= deck is temporary: not stored) */
  C.arrive();
  /* the unit this page was opened from, read now, before the page rewrites its fragment */
  const ret = root.JetReturn && root.location ? root.JetReturn.fromLocation(root.location) : null;
  if (root.JetStory && root.JetStory.config) {
    root.JetStory.config({
      learned: () => Array.from(C.learned()),
      storage: { getItem: k => C.store.get(k) },
      href: (folder, fromKey) => {
        const to = C.SEQUENCE.find(id => (C.page(id).folder || 'hub') === folder);
        return to ? C.href(fromKey, to) : folder + '/index.html';
      }
    });
  }

  let current = null, bar = null, lastOpener = null;
  const h = (tag, attrs, text) => {
    const e = D.createElement(tag);
    if (attrs) for (const k of Object.keys(attrs)) { if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]); }
    if (text != null) e.textContent = text;
    return e;
  };
  const rm = () => !!(root.JetTheme && root.JetTheme.reducedMotion());

  /* refresh #jp= / #deck= on a link at the moment it is followed (progress may have grown since render) */
  function refresh(a) {
    if (a.hasAttribute('data-course-to')) { a.setAttribute('href', C.href(current, a.getAttribute('data-course-to'), a.hasAttribute('data-course-c') ? { c: a.getAttribute('data-course-c') } : null)); return; }
    if (a.hasAttribute('data-concept')) { const u = C.conceptURL(a.getAttribute('data-concept'), current); if (u) a.setAttribute('href', u); return; }
    const raw = a.getAttribute('href') || '', i = raw.indexOf('#');
    if (i < 0 || !/(^|&)(jp|deck)=/.test(raw.slice(i + 1))) return;
    const keep = raw.slice(i + 1).split('&').filter(p => p && !/^(jp|deck)=/.test(p));
    const extra = {}; keep.forEach(p => { const j = p.indexOf('='); extra[p.slice(0, j < 0 ? p.length : j)] = j < 0 ? '' : p.slice(j + 1); });
    const f = C.fragment(), tail = [keep.join('&'), f.slice(1)].filter(Boolean).join('&');
    a.setAttribute('href', raw.slice(0, i) + (tail ? '#' + tail : ''));
  }
  const onFollow = e => { const a = e.target && e.target.closest && e.target.closest('a[href],a[data-concept],a[data-course-to]'); if (a) refresh(a); };
  D.addEventListener('click', onFollow, true);
  D.addEventListener('auxclick', onFollow, true);
  D.addEventListener('contextmenu', onFollow, true);

  function fillConcepts(scope) {
    (scope || D).querySelectorAll('a[data-concept]').forEach(a => {
      const id = a.getAttribute('data-concept'), c = C.concept(id);
      if (!c) return;
      const u = C.conceptURL(id, current); if (u) a.setAttribute('href', u);
      if (!a.title) a.title = c.name;
    });
  }

  /* ---------------------------------------------------------------- the bar */
  function link(cls, to, label, aria) {
    if (!to) return h('button', { class: 'jcb-item ' + cls, type: 'button', disabled: '', 'aria-label': aria + ' (none)' }, label);
    const a = h('a', { class: 'jcb-item ' + cls, href: C.href(current, to), 'data-course-to': to, 'aria-label': aria + ': ' + C.page(to).short }, label);
    if (C.mode() === 'hosted') { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function themeLabel() { const t = root.JetTheme ? root.JetTheme.current() : 'dark'; return t === 'dark' ? 'Light theme' : 'Dark theme'; }

  function mount(id, el) {
    const p = C.page(id);
    if (!p) throw new Error('JetCourseBar: unknown page "' + id + '"');
    current = id;
    if (bar) bar.remove();
    bar = h('nav', { class: 'jcb', 'aria-label': 'Course' });
    const hub = id === 'hub' ? null : 'hub', rel = C.related(id);
    if (ret) {
      bar.classList.add('jcb-has-back');
      bar.appendChild(h('a', { class: 'jcb-item jcb-back', href: ret.href, 'data-return': ret.unit }, '‹ Back to unit ' + ret.id));
    }
    if (hub) bar.appendChild(link('jcb-wide jcb-hub', hub, 'Hub', 'Course hub'));   // on the hub itself the title names it. 'Hub', not 'Course': pages have their own Course button (owner, 2026-12-12)
    bar.appendChild(link('jcb-prev', C.prev(id), '‹ Prev', 'Previous'));
    const title = h('span', { class: 'jcb-title', title: p.title }, p.short);
    if (id !== 'hub') title.setAttribute('aria-current', 'page');
    bar.appendChild(title);
    bar.appendChild(link('jcb-next', C.next(id), 'Next ›', 'Next'));
    if (rel) bar.appendChild(link('jcb-wide jcb-rel', rel, C.page(rel).short, 'Related simulator'));
    if (root.JetTheme) {
      const tb = h('button', { class: 'jcb-item jcb-wide jcb-theme', type: 'button' }, themeLabel());
      tb.addEventListener('click', () => root.JetTheme.toggle());
      bar.appendChild(tb);
      root.JetTheme.subscribe(() => { bar.querySelectorAll('.jcb-theme').forEach(b => { b.textContent = themeLabel(); }); });
    }
    const pc = h('button', { class: 'jcb-item jcb-wide jcb-code', type: 'button', 'aria-haspopup': 'dialog' }, 'Progress code');
    pc.addEventListener('click', () => openCode(pc));
    bar.appendChild(pc);

    /* phone: overflow menu with hub, related simulator, theme and the progress code */
    const more = h('button', { class: 'jcb-item jcb-more', type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false', 'aria-label': 'More' }, '⋯');
    const menu = h('div', { class: 'jcb-menu', hidden: '' });
    const addMenu = node => { node.classList.add('jcb-mi'); menu.appendChild(node); };
    if (hub) addMenu(link('', hub, 'Course hub', 'Course hub'));
    if (rel) addMenu(link('', rel, C.page(rel).short, 'Related simulator'));
    if (root.JetTheme) {
      const tb = h('button', { class: 'jcb-item jcb-theme', type: 'button' }, themeLabel());
      tb.addEventListener('click', () => { root.JetTheme.toggle(); });
      addMenu(tb);
    }
    const mc = h('button', { class: 'jcb-item', type: 'button', 'aria-haspopup': 'dialog' }, id === 'hub' ? 'Copy progress code' : 'Progress code');
    mc.addEventListener('click', () => { closeMenu(false); openCode(more); });
    addMenu(mc);
    const closeMenu = focus => { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); if (focus) more.focus(); };
    more.addEventListener('click', () => {
      const open = menu.hidden; menu.hidden = !open; more.setAttribute('aria-expanded', String(open));
      if (open) { const f = menu.querySelector('a,button:not([disabled])'); if (f) f.focus(); }
    });
    menu.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); closeMenu(true); } });
    D.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && e.target !== more) closeMenu(false); });
    const wrap = h('div', { class: 'jcb-morewrap' }); wrap.appendChild(more); wrap.appendChild(menu);
    bar.appendChild(wrap);

    const host = el || D.body;
    host.insertBefore(bar, host.firstChild);
    D.documentElement.classList.add('jcb-on');
    fillConcepts();
    return bar;
  }

  /* ---------------------------------------------------------------- the progress-code dialog */
  let dlg = null;
  function plural(n, one) { return n + ' ' + (one || 'concept') + (n === 1 ? '' : 's'); }
  /* what a pasted code added: 'Added 2 concepts and practice for 3 skills.' ('' when only the finale line, or nothing) */
  function addedText(r) {
    const p = [];
    if (r.added) p.push(plural(r.added));
    if (r.practice) p.push('practice for ' + plural(r.practice, 'skill'));
    if (r.steps) p.push(plural(r.steps, 'completed step'));
    return p.length ? 'Added ' + (p.length > 1 ? p.slice(0, -1).join(', ') + ' and ' : '') + p[p.length - 1] + '.' : '';
  }
  function openCode(opener) {
    lastOpener = opener || D.activeElement;
    if (dlg) dlg.remove();
    const back = h('div', { class: 'jcb-scrim' });
    dlg = h('div', { class: 'jcb-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'jcb-dlg-h' });
    back.appendChild(dlg);
    const hd = h('h2', { id: 'jcb-dlg-h', tabindex: '-1' }, 'Progress code');
    dlg.appendChild(hd);
    const code = C.fullCode();
    dlg.appendChild(h('p', null, code ? 'Your progress as one line of text. Paste it into the course in another browser to carry your progress there.'
      : 'There is no progress in this browser yet, so there is no code to copy.'));
    const out = h('input', { class: 'jcb-field', type: 'text', readonly: '', value: code, 'aria-label': 'Your progress code' });
    const copy = h('button', { class: 'jcb-btn jcb-primary', type: 'button' }, 'Copy code');
    const copyMsg = h('p', { class: 'jcb-msg', 'aria-live': 'polite' });
    if (code) {
      const row = h('div', { class: 'jcb-row' }); row.appendChild(out); row.appendChild(copy); dlg.appendChild(row); dlg.appendChild(copyMsg);
      copy.addEventListener('click', () => {
        const byHand = () => { out.focus(); out.select(); copyMsg.textContent = 'Copying is blocked here. The code is selected: copy it by hand.'; };
        try {
          const w = root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText(code);
          if (w && w.then) w.then(() => { copyMsg.textContent = 'Copied.'; }, byHand); else byHand();
        } catch (e) { byHand(); }
      });
    }
    dlg.appendChild(h('h3', null, 'Paste a code'));
    const inp = h('input', { class: 'jcb-field', type: 'text', 'aria-label': 'Paste a progress code', placeholder: 'v1.F1fff…', autocomplete: 'off', spellcheck: 'false' });
    const go = h('button', { class: 'jcb-btn', type: 'button' }, 'Add progress');
    const msg = h('p', { class: 'jcb-msg', 'aria-live': 'polite' });
    const row2 = h('div', { class: 'jcb-row' }); row2.appendChild(inp); row2.appendChild(go); dlg.appendChild(row2); dlg.appendChild(msg);
    go.addEventListener('click', () => {
      const r = C.applyCode(inp.value);
      if (!r.ok) { msg.textContent = r.error + ' Nothing changed.'; msg.classList.add('jcb-err'); return; }
      msg.classList.remove('jcb-err');
      const added = addedText(r), fresh = !!added || r.ownEngine;
      msg.textContent = [added, r.ownEngine ? 'The finale line is signed.' : '', fresh ? '' : 'Nothing new: this browser already has all of it.',
        fresh && !r.saved ? 'This browser cannot save it, so it lasts only until you close this page.' : ''].filter(Boolean).join(' ');
      if (fresh) root.dispatchEvent(new root.CustomEvent('jet:progress', { detail: { added: r.added } }));
    });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go.click(); });
    const close = h('button', { class: 'jcb-btn', type: 'button' }, 'Close');
    close.addEventListener('click', closeCode);
    dlg.appendChild(close);
    back.addEventListener('click', e => { if (e.target === back) closeCode(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); closeCode(); return; }
      if (e.key !== 'Tab') return;
      const f = [...dlg.querySelectorAll('button:not([disabled]),input,[tabindex="-1"]')].filter(x => x.tagName !== 'H2');
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && D.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && D.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    D.body.appendChild(back);
    hd.focus();
  }
  function closeCode() {
    if (!dlg) return;
    dlg.parentNode.remove(); dlg = null;
    if (lastOpener && lastOpener.focus) lastOpener.focus();
  }

  /* ---------------------------------------------------------------- arrival at a concept */
  function arriveConcept() {
    const id = C.arrival.concept; if (!id) return;
    root.dispatchEvent(new root.CustomEvent('jet:concept', { detail: { id } }));
    const t = D.querySelector('[data-concept-target="' + id + '"]');   // id is whitelisted ([a-z]+[0-9]+)
    if (t && t.scrollIntoView) t.scrollIntoView({ behavior: rm() ? 'auto' : 'smooth', block: 'start' });
  }

  function ready() {
    const id = D.documentElement.getAttribute('data-course-page');
    if (id && C.page(id)) mount(id);
    else fillConcepts();
    arriveConcept();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', ready); else ready();

  root.JetCourseBar = Object.freeze({
    mount: (id, el) => mount(id, el),
    openProgressCode: opener => openCode(opener),
    closeProgressCode: closeCode,
    fillConcepts,
    get returnTo() { return ret; },
    /* the learner finished the unit's Do here: record it in kit/course. Returns the record, or null with no return. */
    complete: () => (ret ? C.complete(ret.unit, current) : null)
  });
})(typeof window !== 'undefined' ? window : globalThis);
