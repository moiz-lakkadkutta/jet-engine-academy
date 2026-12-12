/* ============================================================================
   Jet Engine Academy kit · ui/theme.js  (JetTheme)
   The one light/dark mechanism for every page, on the classes kit/ui/tokens.css defines:
     no class          follow the OS (prefers-color-scheme), the default
     html.theme-light  forced light       html.theme-dark  forced dark
   Order of precedence: #theme=light|dark in the URL hash (not saved), then the learner's saved
   choice (localStorage key jet-theme), then the OS. Only sheets and the course bar change with
   the theme; the 3D stage is always dark. data-theme attributes and per-page theme menus retire;
   the one toggle lives in the course bar (JetTheme.toggle()).

   Pre-paint: every page puts JetTheme.PREPAINT, verbatim, in an inline <script> as the first
   thing in <head>, so the class is set before first paint (no flash of the wrong theme). The
   snippet is copied in kit/DESIGN.md; kit/ui/test/theme.test.js checks the copy and that the
   snippet and this file pick the same class in every case.

   Also exposes reduced motion in one place. Browser: window.JetTheme; node: module.exports.
   ============================================================================ */
(function (root) {
  'use strict';
  const KEY = 'jet-theme';
  const PREPAINT = "(function(){var d=document.documentElement,m=/(?:^#|[&,;])theme[=-](light|dark)\\b/.exec(location.hash),t=m&&m[1];if(!t)try{t=localStorage.getItem('jet-theme')}catch(e){}if(t==='light'||t==='dark')d.classList.add('theme-'+t)})();";
  const D = root.document;
  const mq = q => (root.matchMedia ? root.matchMedia(q) : { matches: false, addEventListener() {} });
  const dark = mq('(prefers-color-scheme: dark)'), rm = mq('(prefers-reduced-motion: reduce)');
  const subs = new Set();
  const valid = v => (v === 'light' || v === 'dark' ? v : null);
  const stored = () => { try { return valid(root.localStorage.getItem(KEY)); } catch (e) { return null; } };
  const hash = () => (root.location ? root.location.hash || '' : '');
  const fromHash = () => { const m = /(?:^#|[&,;])theme[=-](light|dark)\b/.exec(hash()); return m ? m[1] : null; };
  let forced = fromHash() || stored();
  function apply() {
    if (D && D.documentElement) {
      const c = D.documentElement.classList;
      c.toggle('theme-light', forced === 'light'); c.toggle('theme-dark', forced === 'dark');
    }
    subs.forEach(f => f(api.current()));
  }
  const api = {
    KEY, PREPAINT,
    /* 'light' or 'dark', whatever the sheets show now */
    current: () => forced || (dark.matches ? 'dark' : 'light'),
    /* 'light' | 'dark' | null (following the OS) */
    forced: () => forced,
    /* 'light' | 'dark' | null (follow the OS); saves the choice */
    set(v) {
      forced = valid(v);
      try { if (forced) root.localStorage.setItem(KEY, forced); else root.localStorage.removeItem(KEY); } catch (e) {}
      apply();
    },
    toggle() { api.set(api.current() === 'dark' ? 'light' : 'dark'); },
    reducedMotion: () => rm.matches || /(?:^#|[&,;])rm\b/.test(hash()),
    subscribe(f) { subs.add(f); return () => subs.delete(f); }
  };
  try { dark.addEventListener('change', () => { if (!forced) apply(); }); } catch (e) {}
  /* another tab or page changed the saved choice; a #theme= hash still wins for this page */
  if (root.addEventListener) root.addEventListener('storage', e => { if (e.key === KEY && !fromHash()) { forced = valid(e.newValue); apply(); } });
  if (forced) apply();
  root.JetTheme = Object.freeze(api);
  if (typeof module === 'object' && module.exports) module.exports = root.JetTheme;
})(typeof window !== 'undefined' ? window : globalThis);
