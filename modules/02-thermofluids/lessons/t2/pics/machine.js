/* t2 pictures · machine: the machine of a Practise problem with what goes in and what comes out (skill.stage, kit/lesson/practice.js).
   Symbols only: never a value of the problem. narrow → wide for a gas that expands, wide → narrow for one that is squeezed. */
(function () {
'use strict';
const { svg, tx } = window.T2P;
const M = { 't2.ds': [['compressor', 1], ['pipeline compressor', 1], ['valve', 0, 'same T'], ['cooler', 0, 'same p'], ['turbine', -1]], 't2.perfect': [['perfect compressor', 1], ['perfect turbocharger', 1], ['perfect turbine', -1], ['perfect nozzle', 1], ['compressor', 1]] };
window.T2P.machine = variant => { const [id, i] = String(variant).split(':'), m = (M[id] || [])[i]; if (!m) return ''; const [name, k, same] = m, a = 46 + 24 * k, b = 46 - 24 * k;
  const inside = name === 'valve' ? '<path d="M230 64v36M230 144v36" class="a"/>' : name === 'cooler' ? '<path d="M170 122q15 -26 30 0t30 0t30 0t30 0" class="ln"/>' : '';
  /* a shaft tells a machine that takes or gives work from a nozzle or a valve: the arrow points in for a compressor, out for a turbine */
  const drive = /compressor|turbocharger/.test(name) ? 'in' : name.includes('turbine') ? 'out' : '', work = !drive ? '' : `${drive === 'in' ? '<path d="M230 220V184" class="ln" marker-end="url(#t2-ah)"/>' : '<path d="M230 169V205" class="ln" marker-end="url(#t2-ah)"/>'}${drive === 'in' ? tx(246, 208, 'work in') : tx(214, 204, 'work out', '', 'end')}`;
  return svg(460, 250, `A ${name}. Gas goes in on the left with temperature T1 and pressure p1, and comes out on the right with T2 and p2.${drive ? ` Work goes ${drive} through a shaft.` : ''}${same ? ` In this one, the ${same === 'same T' ? 'temperature' : 'pressure'} does not change.` : ''}`, `<path d="M150 ${122 - a}L310 ${122 - b}V${122 + b}L150 ${122 + a}Z" class="box"/>${inside}${work}
  <path d="M44 122h84" class="ln" marker-end="url(#t2-ah)"/><path d="M322 122h84" class="ln" marker-end="url(#t2-ah)"/>
  ${tx(44, 98, 'T₁, p₁')}${tx(338, 98, 'T₂, p₂')}${tx(230, drive ? 246 : 226, name + (same ? `: ${same}` : ''), 'k', 'middle')}`); };
})();
