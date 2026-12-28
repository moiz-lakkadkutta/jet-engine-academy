/* c2 on a small phone: a reply that has no room under the picture. The sheet rises for it, as it does for the calculator (scroller.tall, kit/lesson/unit.js), so the
   whole reply and the button to go on are on the screen; it falls again when the learner goes on. A reply that fits changes nothing, nor does a larger screen.
   In the Watch, after every reply (steps 2, 9 and 10 need it); in the Do, for the last explanation (do.js). First built for m3 (its fun/rise.js). */
(function () {
'use strict';
/* a window as low as with the keyboard open keeps the kit's own way: there the sheet must come down again after typing */
const phone = () => matchMedia('(max-width:599.98px)').matches && innerHeight > 520, scroller = e => e && e.closest('.u-scroll'), frame = () => new Promise(f => requestAnimationFrame(f));
/* until these stand still: the kit scrolls a reply into view smoothly, and the sheet slides */
const still = async els => { let was = '', same = 0; for (let i = 0; i < 180 && same < 6; i++) { await frame(); const now = els.map(e => e.getBoundingClientRect()).map(r => `${Math.round(r.top)} ${Math.round(r.bottom)}`).join(); same = now === was ? same + 1 : 0; was = now; } };
/* first: what must stand right under the tabs once the sheet is up; then: the button that takes the focus, because now the whole reply is in view */
const up = async (first, then) => { const sc = scroller(first); if (!sc || !sc.tall || !phone()) return false;
  sc.tall(true); if (then) then.focus({ preventScroll: true }); await still([first, sc]); if (!first.isConnected) return false;
  const seg = sc.querySelector('.u-seg:not([hidden])'), lo = sc.getBoundingClientRect().top + (seg ? seg.offsetHeight : 0) + 12; sc.scrollTop += Math.round(first.getBoundingClientRect().top - lo);
  if (then && document.activeElement === then && then.getBoundingClientRect().bottom > sc.getBoundingClientRect().bottom + 1) first.focus({ preventScroll: true });   // still too long: Enter must not go past unread text (kit/lesson/player.js)
  return true; };
/* and down again, before the learner goes on */
const down = e => { const sc = scroller(e); if (sc && sc.tall) sc.tall(false); };
window.C2Rise = { up, down };
let turn = 0, last = null, when = 0; const look = async ask => { const my = ++turn, fb = ask.querySelector('.fb'), go = ask.querySelector(':scope > .go'), seen = () => [fb, go].filter(e => e && !e.hidden && e.offsetParent); if (!phone() || !seen().length) return;
  await still(seen()); const E = seen(), sc = scroller(ask); if (my !== turn || !E.length || !sc) return; const S = sc.getBoundingClientRect(); if (Math.max(...E.map(e => e.getBoundingClientRect().bottom)) <= Math.min(S.bottom, innerHeight)) return;
  /* before the answer is right, the box stays above its reply */
  if (go && !go.hidden) await up(fb, document.activeElement === fb ? go : null); else await up(ask.querySelector('form') || fb); };
/* the keyboard of a real phone closes just after the answer: only then is there room to rise */
addEventListener('resize', () => { if (last && last.isConnected && performance.now() - when < 1500) look(last); });
const begin = () => { const watch = document.getElementById('watch'); if (watch) new MutationObserver(L => { const ask = L.map(m => (m.target.nodeType === 1 ? m.target : m.target.parentElement)?.closest('.fb')?.parentElement).find(a => a && a.matches('.ask:not(#u-mirror)')); if (ask) { last = ask; when = performance.now(); look(ask); } }).observe(watch, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] }); };
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', begin); else begin();   // this file stands in the page's head
})();
