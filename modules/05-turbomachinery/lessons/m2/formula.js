/* m2 · the formula box and the equation board, adjusted for this unit only until the shared player does it for every unit
   (KCR.md: m2-KCR-15; delete this file then). Loaded after player.js, by watch.html and index.html.
   From c2's file of the same name (branch unit/c2, modules/03-cycle-and-performance/lessons/c2/formula.js), without the
   part that only c2 needs (a small t2 read as T₂).
   1. The symbol keys are built from the question's own variables (ψ, φ, Vθ₁, tan β₁ …) and the signs a formula needs. The
      shared set has no ψ, U, R, Cx or Vθ.
   2. The board's spoken name says "to the power" and drops the markup that a screen reader would otherwise read out. */
(function () {
'use strict';
const LP = window.LP, help = LP.formulaHelp;
const SIGNS = { '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by', '(': 'open bracket', ')': 'close bracket', '^': 'to the power of', '²': 'squared', '√': 'square root' };
const NAMES = { psi: 'psi', phi: 'phi', w: 'omega', dh: 'delta h zero', V1: 'V theta 1', V2: 'V theta 2', t1: 'tangent of beta 1', t2: 'tangent of beta 2', Cx: 'C x' };
LP.formulaHelp = vars => help(vars).replace(/(<div class="symkeys"[^>]*>)[\s\S]*?<\/div>/, (_, open) => open + [...Object.keys(vars).map(v => [LP.prettyVar(v), NAMES[v] || LP.prettyVar(v)]), ...Object.entries(SIGNS)].map(([k, say]) => `<button type="button" class="mini" data-sym="${k}" aria-label="${say}">${k}</button>`).join('') + '</div>');
/* 3. The same symbols in either case (vt2, u, cx), where the question has no second symbol with that letter. */
const match = LP.formulaMatch, CASE = (src, vars) => { let s = String(src).replace(/(?<![A-Za-z])v_?(?:t|θ|theta)_?(?=[\d₀-₉])/gi, 'Vθ').replace(/(?<![A-Za-z])v_?(?=[12₁₂])/g, 'V').replace(/(?<![A-Za-z])cx(?![A-Za-z])/gi, 'Cx');
  for (const n of ['U', 'R']) if (n in vars && !(n.toLowerCase() in vars)) s = s.replace(new RegExp(`(?<![A-Za-z])${n.toLowerCase()}(?![A-Za-z\\d₀-₉])`, 'g'), n); return s; };
LP.formulaMatch = (src, expr, vars) => match(CASE(src, vars), expr, vars);
const clean = s => s.replace(/<sup>(.*?)<\/sup>/g, ' to the power $1').replace(/<sub>(.*?)<\/sub>/g, ' $1').replace(/<[^>]+>/g, '');
const tidy = e => { const a = e.getAttribute('aria-label'); if (a && /<\w/.test(a)) e.setAttribute('aria-label', clean(a)); };
const watch = () => { const e = document.getElementById('eq'); if (!e) return false; tidy(e); new MutationObserver(() => tidy(e)).observe(e, { attributes: true, attributeFilter: ['aria-label'] }); return true; };
if (!watch()) { const mo = new MutationObserver(() => { if (watch()) mo.disconnect(); }); mo.observe(document.documentElement, { childList: true, subtree: true }); }
})();
