/* ============================================================================
   Jet Engine Academy kit · sim/return.js  (JetReturn)
   The deck return contract (plan K2): a unit page opens a simulator with

       <simulator>#deck=<deck>&return=<unit url, percent-encoded>

   and the simulator (1) loads the deck as a temporary deck that never writes 'jet-deck' or 'jet-deck-previous'
   (kit/sim/deck.js: any return= makes the load temporary, valid or not), (2) shows "Back to unit <id>" in its
   course bar (kit/ui/coursebar.js) and (3) reports completion to kit/course (JetCourse.complete).

   Validation is strict; anything that fails gives no Back link (null):
     - the value is percent-decoded once; it may then not hold a percent sign (no encoded traversal such as %2e%2e
       or ..%2f, no double encoding), a backslash, a control character or whitespace, and may not start with '//'
       (protocol-relative);
     - it is parsed with new URL(ret, location.href) and must have the page's own protocol and host (compared one
       by one, not by origin: a file:// page's origin is the string "null"), http:, https: or file: only, no
       user name or password;
     - the pathname may hold no percent-encoding at all (so no encoded traversal or encoded slash), no '.' or '..'
       segment and no empty segment, and must match ^/(?:.*\/)?modules/[0-9]{2}-[a-z0-9-]+/units/[a-z0-9-]+\.html$;
     - the query is dropped; the hash is none (the unit opens at the top; conductor decision on PR #43),
       #review or #do, nothing else (a bare trailing '#' is refused too).
   -> { href, unit: 'modules/NN-name/units/<id>.html', id: '<id>', hash: '' | '#review' | '#do' }

   Browser: window.JetReturn. Node: require('kit/sim/return.js').
   ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.JetReturn = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const PATH = /^\/(?:.*\/)?(modules\/[0-9]{2}-[a-z0-9-]+\/units\/([a-z0-9-]+)\.html)$/;
  const HASHES = ['#review', '#do'];
  const PROTOCOLS = ['http:', 'https:', 'file:'];
  const MAX = 2048;

  /* ret: the decoded return= value; base: the simulator page's own location.href */
  function validate(ret, base) {
    if (typeof ret !== 'string' || typeof base !== 'string' || !ret || ret.length > MAX) return null;
    if (/[\\%\x00-\x20\x7f]/.test(ret) || /^\/\//.test(ret)) return null;
    let u, b;
    try { b = new URL(base); u = new URL(ret, b); } catch (e) { return null; }
    if (!PROTOCOLS.includes(b.protocol) || u.protocol !== b.protocol || u.host !== b.host) return null;
    if (u.username || u.password) return null;
    const p = u.pathname;
    if (p.includes('%') || p.includes('//') || /(^|\/)\.{1,2}(\/|$)/.test(p)) return null;
    const m = PATH.exec(p);
    /* no hash (the unit opens at the top), #review or #do; a bare '#' is refused (URL reads it as no hash) */
    if (!m || !(HASHES.includes(u.hash) || (u.hash === '' && !ret.includes('#')))) return null;
    u.search = '';
    return { href: u.href, unit: m[1], id: m[2], hash: u.hash };
  }

  /* THE temporary rule (deck return contract, plan K2), written the same in kit/sim/deck.js, kit/course/course.js and
     kit/sim/return.js (a test checks the three agree): a fragment is temporary when any '&' part's key, the text before
     its first '=' (or the whole part when it has none), percent-decodes to exactly 'return'. A key that does not decode
     is skipped; the value is never looked at, and there is no size cap, so a part that can name return always counts. */
  function temporary(hash) {
    const s = String(hash == null ? '' : hash).replace(/^#/, '');
    for (const part of s.split('&')) {
      if (!part) continue;
      const i = part.indexOf('=');
      let k = i < 0 ? part : part.slice(0, i);
      try { k = decodeURIComponent(k); } catch (e) { continue; }
      if (k === 'return') return true;
    }
    return false;
  }
  /* the return= value from a page's fragment ('#deck=…&return=…'): the first part whose key decodes to 'return' (the
     rule above), its value percent-decoded once ('' when it does not decode or is missing); undefined when absent */
  function param(hash) {
    const s = String(hash == null ? '' : hash).replace(/^#/, '');
    for (const part of s.split('&')) {
      if (!part) continue;
      const i = part.indexOf('=');
      let k = i < 0 ? part : part.slice(0, i);
      try { k = decodeURIComponent(k); } catch (e) { continue; }
      if (k !== 'return') continue;
      if (i < 0) return '';
      try { return decodeURIComponent(part.slice(i + 1)); } catch (e) { return ''; }
    }
    return undefined;
  }
  /* the validated return of a page, or null */
  const fromLocation = loc => (loc ? validate(param(loc.hash), loc.href) : null);

  return Object.freeze({ validate, param, fromLocation, temporary, PATH, HASHES });
});
