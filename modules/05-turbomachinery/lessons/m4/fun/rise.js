/* m4 on a small phone: a text that has no room under the picture. The sheet rises for it, as it does for the calculator (scroller.tall, kit/lesson/unit.js), so that
   the whole text is on the screen; it falls again when the learner goes on. A text that fits changes nothing, nor does a larger screen.
   Watch: by itself, for a reply to an answer that is not right yet. An answered question keeps its picture in view (kit/lesson/test/visible.mjs), so those
   replies are short instead. The Do calls M4Rise.up and M4Rise.down where its long texts come (index.html). */
(function () {
'use strict';
const phone = () => matchMedia('(max-width:599.98px)').matches, scroller = e => e && e.closest('.u-scroll'), frame = () => new Promise(f => requestAnimationFrame(f));
/* until these stand still: the kit scrolls a reply into view smoothly, and the sheet slides */
const still = async els => { let was = '', same = 0; for (let i = 0; i < 180 && same < 6; i++) { await frame(); const now = els.map(e => e.getBoundingClientRect()).map(r => `${Math.round(r.top)} ${Math.round(r.bottom)}`).join(); same = now === was ? same + 1 : 0; was = now; } };
/* first: what must stand right under the tabs once the sheet is up. last, if given: where the text ends; when all of it has room as it is, the sheet stays down (and with idle nothing scrolls either) */
const up = async (first, last, idle) => { const sc = scroller(first); if (!sc || !sc.tall || !phone()) return false; const tabs = sc.querySelector('.u-seg:not([hidden])'), need = last ? last.getBoundingClientRect().bottom - first.getBoundingClientRect().top : Infinity;
  if (need > sc.clientHeight - (tabs ? tabs.offsetHeight : 0) - 28) sc.tall(true); else if (idle) return false; await still([first, sc]); if (!first.isConnected) return false;
  const seg = sc.querySelector('.u-seg:not([hidden])'), lo = sc.getBoundingClientRect().top + (seg ? seg.offsetHeight : 0) + 12; sc.scrollTop += Math.round(first.getBoundingClientRect().top - lo); return true; };
/* done once the sheet is down: only then does scrolling land where it should */
const down = async e => { const sc = scroller(e); if (!sc || !sc.tall) return; sc.tall(false); await still([sc]); };
window.M4Rise = { up, down };
let turn = 0; const look = async ask => { const my = ++turn, fb = ask.querySelector('.fb'), go = ask.querySelector(':scope > .go'), seen = () => [fb, go].filter(e => e && !e.hidden && e.offsetParent); if (!phone() || !seen().length || !go.hidden) return;
  await still(seen()); const E = seen(), sc = scroller(ask); if (my !== turn || !E.length || !sc || !go.hidden) return; const S = sc.getBoundingClientRect(); if (Math.max(...E.map(e => e.getBoundingClientRect().bottom)) <= Math.min(S.bottom, innerHeight)) return;
  /* the box stays above its reply */
  await up(ask.querySelector('form') || fb); };
const begin = () => { const watch = document.getElementById('watch'); if (watch) new MutationObserver(L => { const ask = L.map(m => (m.target.nodeType === 1 ? m.target : m.target.parentElement)?.closest('.fb')?.parentElement).find(a => a && a.matches('.ask:not(#u-mirror)')); if (ask) look(ask); }).observe(watch, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] }); };
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', begin); else begin();   // this file stands in the page's head
})();
