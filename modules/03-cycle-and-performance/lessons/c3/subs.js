/* c3 · Vj, Vb, Vc, ṁc, ṁb, ṁf, ηth, ηp, ηo and ηt with their letter as a subscript, wherever the page draws text (panel round 2, #51).
   One place for the page's own words, the lesson and the problems. The words themselves stay plain, so names for screen readers, what a
   learner types and the answers are not touched. Left alone: pictures (pics/common.js draws theirs), boxes, and the keys and names
   of the formula box, which say what to type. */
(function () {
'use strict';
const RE = /V[jbc](?![a-z])|ṁ[cbf](?![a-z])|η(?:th|[pot])(?![a-z])/g, SKIP = 'svg,sub,input,textarea,code,script,style,title,[data-sym]';
const one = n => { const s = n.data, p = n.parentElement; const hits = [...s.matchAll(RE)]; if (!hits.length || !p || p.closest(SKIP)) return; const f = document.createDocumentFragment(); let k = 0;
  for (const m of hits) { const b = document.createElement('sub'); b.className = 'c3sub'; b.textContent = m[0].slice(1); f.append(s.slice(k, m.index + 1), b); k = m.index + m[0].length; } f.append(s.slice(k)); n.replaceWith(f); };
const all = r => { if (r.nodeType === 3) return one(r); if (r.nodeType !== 1 || r.closest(SKIP)) return; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), a = []; while (w.nextNode()) a.push(w.currentNode); a.forEach(one); };
const start = () => { const st = document.createElement('style'); st.textContent = 'sub.c3sub{font-size:.76em;line-height:0;vertical-align:-.22em}'; document.head.append(st); all(document.body);
  new MutationObserver(L => L.forEach(m => m.type === 'characterData' ? one(m.target) : m.addedNodes.forEach(all))).observe(document.body, { childList: true, subtree: true, characterData: true }); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
