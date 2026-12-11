/* builder C: h() writes aria-pressed="" for true and drops false, so a segmented control's initial choice is not highlighted.
   Normalise inside widgets until the shared helper stringifies booleans (see handoff-C.md). Idempotent. */
(function(){const fix=r=>{if(!r||!r.querySelectorAll)return;r.querySelectorAll('.seg').forEach(g=>{const bs=[...g.querySelectorAll('button')];if(!bs.length)return;
  if(bs.some(b=>b.getAttribute('aria-pressed')===''))bs.forEach(b=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')===''||b.getAttribute('aria-pressed')==='true'?'true':'false'))})};
 const root=document.getElementById('sin');if(!root||typeof MutationObserver==='undefined')return;fix(root);
 new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)fix(n.closest&&n.closest('.wdg')||n)}).observe(root,{childList:true,subtree:true})})();
