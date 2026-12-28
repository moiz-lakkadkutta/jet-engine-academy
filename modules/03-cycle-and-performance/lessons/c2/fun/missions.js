/* c2 · the lesson as seven missions (kit/fun/missions.js, kit/fun/short.js). Together they build the opening's power station: the shaft on its bed,
   then the compressor, the combustor, the turbine and the generator on it, a control desk, and the line to the town. With all seven the town has light.
   The machine is fun/machine.js. The colours run cold to hot, as the air does. A drawing to show the parts, not to scale. */
(function () {
'use strict';
const JF = window.JetFun, W = window.C2Machine;
const M = [
  { key: 'watch', where: 'watch', part: 'shaft', c: '--fun-case', solid: true, name: 'Follow the heat round', can: 'You know what decides how much of a fire becomes work.', icon: 'M2 10H22V14H2ZM5 14V20M19 14V20M3 20H21' },
  { key: 'c2.squeeze', where: 'practise', part: 'compressor', c: '--fun-fan', name: 'Hot before the fire', can: 'You can work out how hot a squeeze makes the air.', icon: 'M3 9L21 4V20L3 15ZM8 8V16M13 6.500V17.500M17 5.500V18.500' },
  { key: 'c2.books', where: 'practise', part: 'combustor', c: '--fun-comb', name: 'Do the heat’s books', can: 'You can say where the heat of a loop goes.', icon: 'M12 3C15 7 18 10 18 14.500A6 6 0 0 1 6 14.500C6 12 7.500 10 9 9C9 11 10 12 11 12C12.500 10 12.500 6 12 3Z' },
  { key: 'c2.eff', where: 'practise', part: 'turbine', c: '--fun-turb', name: 'The share that works', can: 'You can find an engine’s best share from its squeeze.', icon: 'M3 4L21 9V15L3 20ZM7 5.500V18.500M11 6.500V17.500M16 8V16' },
  { key: 'c2.peak', where: 'practise', part: 'generator', c: '--fun-flow', name: 'The most from each kilogram', can: 'You can find the squeeze that gives the most work.', icon: 'M5 4H19V20H5ZM13 7L9 13H12L11 17L15 11H12Z' },
  { key: 'c2.derive', where: 'practise', part: 'control desk', c: '--fun-violet', name: 'Turn the formulas round', can: 'You can turn the loop’s formulas round yourself.', icon: 'M3 8L21 12V20H3ZM8 15.500A2.500 2.500 0 1 0 8 15.400M13 16H18' },
  { key: 'design', where: 'do', part: 'line to the town', c: '--fun-go', solid: true, name: 'The gentlest squeeze', can: 'You can choose the gentlest squeeze that does a job.', icon: 'M4 12L12 5L20 12V20H4ZM10 20V15H14V20' }
];
const OF = { watch: 'shaft', 'c2.squeeze': 'comp', 'c2.books': 'burn', 'c2.eff': 'turb', 'c2.peak': 'gen', 'c2.derive': 'desk', design: 'town' };
const BACK = ['design', 'watch', 'c2.books', 'c2.squeeze', 'c2.eff', 'c2.peak', 'c2.derive'];   // back to front
const plan = (k, next, c) => W.line[OF[k]].map(d => `<path data-plan="${k}" class="fun-bp${next ? ' next' : ''}" style="--fun-c:var(${c})" d="${d}"/>`).join('');
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'The power station runs. Air goes up, over through the fire and down through the turbine, and the town has light.' : `A power station with a gas turbine. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}.`;
  const parts = [...BACK.filter(k => !on(k)), ...BACK.filter(on)].map(k => on(k) ? `<g data-part="${k}" style="--mc:var(${of(k).c});--mg:var(--fun-sky)"${fresh === k ? ' class="fun-new"' : ''}>${W.part(OF[k], id)}</g>` : plan(k, next === k, of(k).c)).join('');
  return `<svg class="fun-pic c2-ps${all ? ' c2-runs' : ''}" viewBox="${small ? '-142 26 510 200' : '-148 16 526 216'}" role="img" aria-label="${label}">${parts}${all ? W.air() : ''}</svg>`;
}
JF.missions({ unit: 'c2', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build a power station', 'Seven missions. Each one you finish builds a part. With all seven, the town has light.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the town has light.' : 'Every mission you finish builds one more.'],
    all: ['The town has light', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['The town has light', 'Every part of its power station stands on something you can do.'],
    done: 'The town has light!' } });

/* three right answers finish a skill's mission: three types, easy to harder, and not first the one the Watch has just done.
     squeeze  a car's turbocharger; hot gas that expands; the pressure ratio from two temperatures
     books    the work of a small generator's loop; a power station's efficiency; a helicopter engine's power
     eff      the first jets; the megawatts a power station throws away; the pressure ratio a target needs
     peak     the temperature at the peak; the pressure ratio there; the work there
     derive   the exhaust temperature; undo a power; put one formula into another and cancel */
JF.short({ order: { 'c2.squeeze': [3, 1, 2], 'c2.books': [6, 1, 2], 'c2.eff': [3, 5, 1], 'c2.peak': [6, 1, 2], 'c2.derive': [0, 5, 12] } });
})();
