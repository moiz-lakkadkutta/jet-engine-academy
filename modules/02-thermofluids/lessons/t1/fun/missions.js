/* t1 · the lesson as seven missions (kit/fun/missions.js, kit/fun/short.js). Each builds a part of ESN 011's hot core, and what a part does is what
   its skill does: the casing is the box the energy books are kept for, the blades put work into each kilogram, the probe reads the temperature that
   comes of it, the shaft carries the power, the turbine takes work back out, the nozzle turns warmth into speed, and the last disc sets the limit.
   With all seven the engine, a blueprint until then, runs. A drawing to show the parts, not to scale. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'core casing', c: '--fun-case', name: 'Where does the heat come from?', can: 'You know why squeezing air heats it.', icon: 'M3 5L14 8H21M3 19L14 16H21M3 5V19M21 8V16' },
  { key: 't1.work', where: 'practise', part: 'compressor blades', c: '--fun-fan', name: 'What did that squeeze cost?', can: 'You can turn a temperature rise into work.', icon: 'M5 20V4M9.500 19V5.500M14 18V7M18.500 17V8.500M3 12H21' },
  { key: 't1.dT', where: 'practise', part: 'heat probe', c: '--fun-paper', name: 'How hot will it get?', can: 'You can say how hot the air comes out.', icon: 'M10 13.500V5A2 2 0 0 1 14 5V13.500A4 4 0 1 1 10 13.500ZM12 9V16' },
  { key: 't1.power', where: 'practise', part: 'shaft', c: '--fun-violet', name: 'How strong is the shaft?', can: 'You can find the power behind a stream of air.', icon: 'M2 10H22V14H2ZM6 7V17M18 7V17' },
  { key: 't1.sfee', where: 'practise', part: 'turbine', c: '--fun-turb', name: 'Follow the energy', can: 'You can keep the books of heater, turbine and nozzle.', icon: 'M5 9V15M10 7V17M15 5V19M20 3V21M3 12H22' },
  { key: 't1.derive', where: 'practise', part: 'nozzle', c: '--fun-vanes', name: 'Turn the formula round', can: 'You can rearrange the energy equation.', icon: 'M4 5L20 9V15L4 19ZM4 9.500L12 12L4 14.500' },
  { key: 'design', where: 'do', part: 'last compressor disc', c: '--fun-tail', name: 'Squeeze, but not too hard', can: 'You can find the hardest squeeze a hot day allows.', icon: 'M9 3H15V7L13.500 9V15L15 17V21H9V17L10.500 15V9L9 7Z' }
];

/* ---- the picture: the core cut open above, and the whole engine it sits in below. Every shape is drawn for the upper half and turned over for the lower ---- */
const AX = 61, EX = 196, EY = 206, S = .8, both = d => [d, d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${x} ${+(2 * AX - y).toFixed(1)}`)];
const cas = x => 11 + (x - 20) * 15 / 170, blade = (x, w, top, hub) => `M${x} ${+(top + .8).toFixed(1)}L${x + w} ${+(top + 1.6).toFixed(1)}L${x + w - 1} ${hub}L${x + 1} ${hub}Z`;
const ROWS = [34, 55, 76, 97, 118, 139], TROWS = [280, 302, 324], hubT = 40;
const SHAPE = {
  watch: both('M16 5L190 21L268 21L350 7L350 12L268 26L190 26L16 11Z'),
  't1.work': [...ROWS.flatMap(x => both(blade(x, 12, cas(x), 42))), 'M28 44L156 40V82L28 78Z'],
  't1.dT': ['M203 2H215V15H211V38H207V15H203Z'],
  't1.power': ['M22 55Q12 58 12 61Q12 64 22 67H350V55Z'],
  't1.sfee': [...TROWS.flatMap(x => both(blade(x, 13, 26 - (x - 268) * .17, hubT))), 'M274 41L342 37V85L274 81Z'],
  't1.derive': [...both('M356 6L446 27L446 22L356 1Z'), 'M356 42Q400 47 436 61Q400 75 356 80Z'],
  design: both('M166 25L180 26L179 34L175 37V47L183 54H163L171 47V37L167 34Z')
};
const fill = (k, c, o = '') => SHAPE[k].map(d => `<path d="${d}" fill="var(${c})" stroke="var(--fun-sky)" stroke-width="1" stroke-linejoin="round"${o}/>`).join('');
const PROBE = `<path d="M209 14V40" stroke="var(--fun-paper)" stroke-width="4" stroke-linecap="round"/><circle cx="209" cy="10" r="9" fill="var(--fun-sky)" stroke="var(--fun-paper)" stroke-width="2.500"/><path d="M209 11L213.500 6" stroke="var(--temp-3)" stroke-width="2.200" stroke-linecap="round"/><circle cx="209" cy="39" r="3.200" fill="var(--temp-3)"/>`;
const BUILT = { watch: () => fill('watch', '--fun-case'), 't1.work': () => `<g class="t1-spin">${fill('t1.work', '--fun-fan')}</g>`, 't1.dT': () => PROBE, 't1.power': () => fill('t1.power', '--fun-violet') + '<path d="M26 58H346" stroke="var(--fun-text)" stroke-width="1.500" opacity=".6"/>',
  't1.sfee': () => `<g class="t1-spin">${fill('t1.sfee', '--fun-turb')}</g>`, 't1.derive': () => fill('t1.derive', '--fun-vanes'), design: () => fill('design', '--fun-tail') };
const BACK = ['t1.power', 't1.work', 't1.sfee', 'design', 't1.derive', 'watch', 't1.dT'];   // back to front
const burner = both('M222 31H258Q264 31 264 36V40Q264 46 258 46H222Q217 46 217 38Q217 31 222 31Z');
const fire = both('M222 38.500Q236 27 262 38.500Q236 50 222 38.500Z').map(d => `<path class="t1-fire" d="${d}" fill="var(--fun-comb)"/>`).join('') + both('M224 38.500Q232 33 246 38.500Q232 44 224 38.500Z').map(d => `<path d="${d}" fill="var(--fun-paper)"/>`).join('');
/* the core's own air, cold to hot by JetTemp, while it runs */
const air = [['M-4 30H18', 1], ['M-4 92H18', 1], ['M190 33H206', 3], ['M190 89H206', 3], ['M400 40H456', 4], ['M400 82H456', 4]].map(([d, t]) => `<path class="fun-air" d="${d}" style="stroke:var(--temp-${t})"/>`).join('');
const zoom = `<path class="t1-zoom" d="M${EX + 36 * S} ${EY - 56 * S}L16 118M${EX + 288 * S} ${EY - 34 * S}L446 118"/>`;
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'ESN 011 is running. Its blades squeeze cold air until it is hot, the fire makes it hotter, and the turbine pays for the squeezing through the shaft.' : `ESN 011’s hot core. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the rest of the engine.`;
  const parts = [...BACK.filter(k => !on(k)), ...BACK.filter(on)].map(k => on(k) ? `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${BUILT[k]()}</g>` : `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${SHAPE[k].join('')}"/>`).join('');
  return `<svg class="fun-pic${all ? ' fun-runs' : ''}" viewBox="${small ? '4 -4 462 128' : '-8 -4 482 294'}" role="img" aria-label="${label}">${small ? '' : `<g transform="translate(${EX} ${EY}) scale(${S})">${JF.engine(id, all)}</g>${zoom}`}<path class="fun-bp fun-far" d="${burner.join('')}"/>${parts}${all ? fire + air : ''}</svg>`;
}

JF.missions({ unit: 't1', list: M, picture,
  words: {
    none: ['Build ESN 011’s hot core', 'Seven missions. Each one you finish builds a part. With all seven, the engine runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the engine runs.' : 'Every mission you finish builds one more.'],
    all: ['ESN 011 is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['ESN 011 is running', 'Every part of it stands on something you can do.'],
    done: 'ESN 011 is running!' } });

/* three right answers finish a skill's mission: three types, easy to harder, and not first the one the Watch has just done.
     work   a fan, in kelvin; a turbocharger, in °C; a pipeline, where the gas has its own cp
     dT     the rise across one stage; a turbocharger's exit; an engine's exit, from its power and its flow
     power  a hair dryer, in kW; an airliner's core, in MW; turned round: the flow from the power
     sfee   heat in; work out; warmth into speed
     derive an exit temperature; a mass flow; a nozzle's speed, with a root */
JF.short({ order: { 't1.work': [4, 1, 2], 't1.dT': [3, 2, 1], 't1.power': [1, 0, 2], 't1.sfee': [1, 3, 0], 't1.derive': [3, 1, 2] } });
})();
