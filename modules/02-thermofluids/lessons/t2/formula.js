/* t2 · the formula box's keys. Delete when the shared keypad lands (player batch 2). Copied in approach from c2's formula.js;
   the kit change request stays open. Loaded after player.js, by watch.html and index.html.
   1. The keys are the question's own variables (Qh Th Tc, or T₁ T₂ p₁ p₂ cp R …) and the signs a formula needs. ln( and ^ show
      only where the question has a gas in it (R), so a heat-engine question stays short.
   2. A small th, t2 or qh in a right formula is read as Th, T₂, Qh: phones type small letters in this box. In any other formula
      it is left alone, so the player asks for a capital T (capT in lesson.js and skills.js), free, and no mistake is misnamed. */
(function () {
'use strict';
const LP = window.LP, help = LP.formulaHelp, match = LP.formulaMatch, SUBS = '₀₁₂₃₄₅₆₇₈₉';
const SAY = { 'ln(': 'natural logarithm, open bracket', '^': 'to the power of', '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by', '(': 'open bracket', ')': 'close bracket' };
const NAME = { Qh: 'Q h, heat in', Qc: 'Q c, heat out', Th: 'T h, hot side', Tc: 'T c, cold side', Tm: 'T m, mixture', T0: 'T zero, outside', cp: 'c p' };
const key = (k, say) => `<button type="button" class="mini" data-sym="${k}" aria-label="${say}">${k}</button>`;
LP.formulaHelp = vars => { const gas = 'R' in vars || 'cp' in vars, names = Object.keys(vars);
  return help(vars).replace(/(<div class="symkeys"[^>]*>)[\s\S]*?<\/div>/, (_, open) => open + names.map(v => key(LP.prettyVar(v), NAME[v] || v.replace(/(\d)$/, ' $1'))).join('') + Object.entries(SAY).filter(([k]) => gas || (k !== 'ln(' && k !== '^')).map(([k, s]) => key(k, s)).join('') + '</div>')
    .replace(', with π (or pi) and numbers.', gas ? ', with numbers and ln.' : ', with numbers.'); };
const capital = (src, vars) => String(src).replace(/(?<![A-Za-z])([tq])_?([hcm0-9₀-₉])(?![A-Za-z0-9₀-₉])/g, (m, a, d) => { const n = a.toUpperCase() + (SUBS.includes(d) ? SUBS.indexOf(d) : d); return n in vars ? n : m; });
LP.formulaMatch = (src, expr, vars) => { const x = capital(src, vars); if (x !== src) { let ok = false; try { ok = match(x, expr, vars); } catch (e) { /* read as typed, below */ } if (ok) return ok; } return match(src, expr, vars); };
})();
