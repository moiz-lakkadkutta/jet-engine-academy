/* ============================================================================
   Jet Engine Academy kit · ui/progress.js  (JetProgress)
   One learner record for the whole academy: which concepts are learned, the chosen
   profile (New to this / Student / Researcher) and the theme. Every page reads and
   writes the same keys the knowledge tree already uses, so marking a concept learned
   in a module lights it up in the tree and vice versa (on any host where the pages
   share an origin; elsewhere each page simply keeps its own copy).

   Storage keys (unchanged from the tree, so existing learners keep their progress):
     jet-tree-learned  JSON array of concept ids, e.g. ["f1","t3"]
     jet-tree-prof     'new' | 'student' | 'research'
     jet-theme         'light' | 'dark' | absent (follow the OS)
   Degrades silently when storage is blocked (private mode, sandboxed frames).

   Browser: window.JetProgress.
   ============================================================================ */
(function (root) {
  'use strict';
  const K = { learned: 'jet-tree-learned', prof: 'jet-tree-prof', theme: 'jet-theme' };
  let ok = true;
  const get = k => { try { return localStorage.getItem(k); } catch (e) { ok = false; return null; } };
  const set = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { ok = false; } };
  try { localStorage.setItem('jet-kit-probe', '1'); localStorage.removeItem('jet-kit-probe'); } catch (e) { ok = false; }
  const subs = new Set();
  const learned = () => { try { const a = JSON.parse(get(K.learned) || '[]'); return new Set(Array.isArray(a) ? a : []); } catch (e) { return new Set(); } };
  function setLearned(id, on = true) {
    const s = learned(); const had = s.has(id);
    if (on) s.add(id); else s.delete(id);
    if (had !== on) { set(K.learned, JSON.stringify([...s])); subs.forEach(f => f({ type: 'learned', id, on })); }
    return s;
  }
  /* another tab or page changed the record */
  if (root.addEventListener) root.addEventListener('storage', e => {
    if (e.key === K.learned) subs.forEach(f => f({ type: 'learned', external: true }));
    if (e.key === K.prof) subs.forEach(f => f({ type: 'prof', external: true }));
  });
  root.JetProgress = Object.freeze({
    KEYS: K,
    get storageOK() { return ok; },
    learned, setLearned, isLearned: id => learned().has(id),
    profile: () => get(K.prof) || 'new', setProfile: p => { set(K.prof, p); subs.forEach(f => f({ type: 'prof', p })); },
    get, set,
    subscribe(f) { subs.add(f); return () => subs.delete(f); }
  });
})(typeof window !== 'undefined' ? window : globalThis);
