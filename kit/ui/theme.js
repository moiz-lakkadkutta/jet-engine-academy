/* ============================================================================
   Jet Engine Academy kit · ui/theme.js  (JetTheme)
   Light/dark for every page, on the classes kit/ui/tokens.css defines:
     no class          follow the OS (prefers-color-scheme)
     html.theme-light  forced light       html.theme-dark  forced dark
   Order of precedence: #theme=light|dark in the URL hash, then the learner's saved
   choice (key jet-theme), then the OS. Also exposes reduced-motion in one place.

   Browser: window.JetTheme. Load early (in <head>) so there is no flash of the wrong theme.
   ============================================================================ */
(function (root) {
  'use strict';
  const D = root.document, KEY = 'jet-theme';
  const mq = q => (root.matchMedia ? root.matchMedia(q) : { matches: false, addEventListener() {} });
  const dark = mq('(prefers-color-scheme: dark)'), rm = mq('(prefers-reduced-motion: reduce)');
  const subs = new Set();
  const stored = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const fromHash = () => { const m = /(?:^#|[&,;])theme[=-](light|dark)\b/.exec(root.location ? root.location.hash : ''); return m ? m[1] : null; };
  let forced = fromHash() || stored();
  function apply() {
    if (!D) return;
    const c = D.documentElement.classList;
    c.toggle('theme-light', forced === 'light'); c.toggle('theme-dark', forced === 'dark');
    subs.forEach(f => f(api.current()));
  }
  const api = {
    /* 'light' or 'dark', whatever is showing now */
    current: () => forced || (dark.matches ? 'dark' : 'light'),
    forced: () => forced,
    /* 'light' | 'dark' | null (follow the OS); saves the choice */
    set(v) { forced = v === 'light' || v === 'dark' ? v : null; try { if (forced) localStorage.setItem(KEY, forced); else localStorage.removeItem(KEY); } catch (e) {} apply(); },
    toggle() { api.set(api.current() === 'dark' ? 'light' : 'dark'); },
    reducedMotion: () => rm.matches || /(?:^#|[&,;])rm\b/.test(root.location ? root.location.hash : ''),
    subscribe(f) { subs.add(f); return () => subs.delete(f); }
  };
  try { dark.addEventListener('change', () => { if (!forced) apply(); }); } catch (e) {}
  if (forced) apply();
  root.JetTheme = Object.freeze(api);
})(typeof window !== 'undefined' ? window : globalThis);
