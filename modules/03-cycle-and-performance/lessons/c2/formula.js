/* c2 · the formula box and the equation board, adjusted for this unit only until the shared player does it for every unit
   (KCR.md: c2-KCR-2 and c2-KCR-3; delete this file then). Loaded after player.js, by watch.html and index.html.
   1. The symbol keys are built from the question's own variables (T₂ T₃ T₄ T₉, cp, k, n …) and the signs a formula needs;
      the shared set has turbine angles and stops at subscript 3.
   2. A small t2 or t₂ is read as T₂ when the question has T₂: phones type small letters in this box.
   3. The board's spoken name says "to the power" and drops the markup that a screen reader would otherwise read out. */
(function () {
'use strict';
const LP = window.LP, help = LP.formulaHelp, match = LP.formulaMatch, SUBS = '₀₁₂₃₄₅₆₇₈₉';
const SAY = { '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by', '(': 'open bracket', ')': 'close bracket', '^': 'to the power of', '√': 'square root' };
const pretty = v => LP.prettyVar(v).replace(/^T(\d)$/, (_, d) => 'T' + SUBS[+d]);
LP.formulaHelp = vars => help(vars).replace(/(<div class="symkeys"[^>]*>)[\s\S]*?<\/div>/, (_, open) => open + [...Object.keys(vars).map(v => [pretty(v), pretty(v)]), ...Object.entries(SAY)].map(([k, say]) => `<button type="button" class="mini" data-sym="${k}" aria-label="${say}">${k}</button>`).join('') + '</div>');
LP.formulaMatch = (src, expr, vars) => match(String(src).replace(/(?<![A-Za-z])t_?([0-9₀-₉])(?![0-9₀-₉])/g, (m, d) => { const n = SUBS.includes(d) ? SUBS.indexOf(d) : +d; return vars && ('T' + n) in vars ? 'T' + n : m; }), expr, vars);
const clean = s => s.replace(/<sup>(.*?)<\/sup>/g, ' to the power $1').replace(/<sub>(.*?)<\/sub>/g, ' $1').replace(/<[^>]+>/g, '');
const tidy = e => { const a = e.getAttribute('aria-label'); if (a && /<\w/.test(a)) e.setAttribute('aria-label', clean(a)); };
const watch = () => { const e = document.getElementById('eq'); if (!e) return false; tidy(e); new MutationObserver(() => tidy(e)).observe(e, { attributes: true, attributeFilter: ['aria-label'] }); return true; };
if (!watch()) { const mo = new MutationObserver(() => { if (watch()) mo.disconnect(); }); mo.observe(document.documentElement, { childList: true, subtree: true }); }
})();
