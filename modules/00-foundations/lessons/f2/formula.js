/* f2 · the keys under a formula box, for this unit only until the shared player builds them for every unit (LOG.md:
   f2-KCR-6, the same request as c2-KCR-2; delete this file then). Loaded after player.js, by watch.html and index.html.
   The shared row has turbine angles and subscripts, and no +, no − and none of the letters f2 asks about. These keys are the
   question's own letters, all of them (also one the answer does not use), then the signs. ² and ³ type ^2 and ^3, the form
   the hints teach and the formula reader knows. π is there when the question lists it (vars.pi). */
(function () {
'use strict';
const LP = window.LP, SIGNS = [['+', 'plus'], ['−', 'minus'], ['×', 'times'], ['÷', 'divided by'], ['(', 'open bracket'], [')', 'close bracket'], ['^', 'to the power of'], ['²', 'squared', '^2'], ['³', 'cubed', '^3']];
const show = v => v === 'pi' ? 'π' : LP.prettyVar(v), say = v => v === 'pi' ? 'pi' : /^[A-Z]/.test(v) ? `capital ${v}` : `letter ${v}`;
const key = ([k, name, put = k]) => `<button type="button" class="mini" data-sym="${put}" aria-label="${name}" style="min-width:44px;min-height:44px">${k}</button>`;
LP.formulaHelp = vars => { const names = Object.keys(vars); return `<div class="symkeys" role="group" aria-label="Symbol keys">${[...names.map(v => [show(v), say(v)]), ...SIGNS].map(key).join('')}</div><p class="vars">Use ${LP.andList(names.map(v => `<code>${show(v)}</code>`))}, and numbers.</p>`; };
})();
