/* t3 · the lesson as eight missions (kit/fun/missions.js, kit/fun/short.js). Each builds a part of a test room in which ESN 011, on the ground,
   breathes the thin cold air of cruise. What a part does is what its skill does: the room is a space with air in it, the tank holds counted
   kilograms, the pump brings the same gas to a new pressure, the gauges read p and T and so the density, the compressor warms a gas by its gamma,
   the heater pays for each degree, the computer holds the formulas, and the cooler is the Do. With all eight the engine, a blueprint until
   then, runs. A drawing to show the parts, not to scale. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'test room', c: '--fun-case', name: 'Find the missing air', can: 'You know why the same fan gets less air high up.', icon: 'M3 5H21V19H3ZM7 9H17V15H7Z' },
  { key: 't3.mass', where: 'practise', part: 'air tank', c: '--fun-comp', solid: true, name: 'How much air is in there?', can: 'You can count the kilograms of gas in any space.', icon: 'M8 7H16A5 5 0 0 1 16 17H8A5 5 0 0 1 8 7ZM12 7V4' },
  { key: 't3.state', where: 'practise', part: 'vacuum pump', c: '--fun-turb', name: 'Same gas, new squeeze', can: 'You can say what a sealed gas does when it is squeezed or heated.', icon: 'M5 12A7 7 0 1 1 19 12A7 7 0 1 1 5 12ZM12 12L12 6M12 12L17 15M12 12L7 15' },
  { key: 't3.rho', where: 'practise', part: 'air gauges', c: '--fun-paper', name: 'How tightly is it packed?', can: 'You can find how much air is in each cubic metre.', icon: 'M2 12A5 5 0 1 1 12 12A5 5 0 1 1 2 12M12 12A5 5 0 1 1 22 12A5 5 0 1 1 12 12M7 12L9 10M17 12V9' },
  { key: 't3.gamma', where: 'practise', part: 'compressor', c: '--fun-fan', name: 'Which gas warms more?', can: 'You can find what one degree costs, for any gas.', icon: 'M4 5L20 9V15L4 19ZM8 6V18M12 7V17M16 8V16' },
  { key: 't3.meancp', where: 'practise', part: 'heater', c: '--fun-comb', name: 'Hot air costs extra', can: 'You can find the energy to heat a gas, even a very hot one.', icon: 'M4 5H20V19H4ZM7 12L9.500 8L12 16L14.500 8L17 12' },
  { key: 't3.derive', where: 'practise', part: 'control computer', c: '--fun-violet', name: 'Turn the gas law round', can: 'You can rearrange the gas law for whatever you need.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 12L11 9L13 11L16 8' },
  { key: 'design', where: 'do', part: 'air cooler', c: '--fun-flow', name: 'Cool it, but not too much', can: 'You can find the cooler that packs the air best.', icon: 'M4 5H20V19H4ZM8 5V19M12 5V19M16 5V19' }
];

/* ---- the picture: the machines that make the air stand in a row above; the room with the engine in it below ---- */
const EX = 176, EY = 200, S = .74, dial = (x, a) => `<path d="M${x} 48V74" stroke="var(--fun-case)" stroke-width="4"/><circle cx="${x}" cy="34" r="14" fill="var(--fun-sky)" stroke="var(--fun-paper)" stroke-width="3.500"/><path d="M${x - 2} 34L${x} 24.500L${x + 2} 34Z" transform="rotate(${a} ${x} 34)" fill="var(--fun-paper)"/><circle cx="${x}" cy="34" r="2.500" fill="var(--fun-paper)"/>`;
const ST = 'stroke="var(--fun-sky)" stroke-width="1.200" stroke-linejoin="round"', PIPE = 'M74 74H270V112M284 74H270M432 96V112';
const ROOM = 'M34 108H452V288H34ZM43 117V279H443V117Z', TANK = 'M24 48H56A22 26 0 0 1 56 100H24A22 26 0 0 1 24 48Z', COMP = 'M90 46L134 58V90L90 102Z', BOX = x => `M${x} 50H${x + 48}V98H${x}Z`, PUMP = 'M404 66A28 28 0 1 1 460 66A28 28 0 1 1 404 66Z';
const PART = {
  watch: { line: ROOM, built: () => `<path d="${ROOM}" fill="var(--fun-case)" fill-rule="evenodd" ${ST}/><path d="M40 113H446" stroke="var(--fun-comp)" stroke-width="2.500" opacity=".7"/>` },
  't3.mass': { line: TANK, built: () => `<path d="${TANK}" fill="var(--fun-comp)" ${ST}/><path d="M20 58H60" stroke="var(--fun-case)" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M26 49V99M54 49V99" stroke="var(--fun-sky-3)" stroke-width="2.500"/><path d="M18 101H30M50 101H62" stroke="var(--fun-case)" stroke-width="4" stroke-linecap="round"/>` },
  't3.gamma': { line: COMP, built: () => `<path d="${COMP}" fill="var(--fun-fan)" ${ST}/>${[99, 109, 119, 128].map(x => `<path d="M${x} ${46 + (x - 90) * .27 + 5}V${102 - (x - 90) * .27 - 5}" stroke="var(--fun-sky-2)" stroke-width="3"/>`).join('')}` },
  't3.meancp': { line: BOX(150), built: () => `<path d="${BOX(150)}" fill="var(--fun-sky-2)" stroke="var(--fun-comb)" stroke-width="4"/><path class="t3-glow" d="M157 74L163 60L171 88L179 60L187 88L192 74" fill="none" stroke="var(--fun-comb)" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round"/>` },
  design: { line: BOX(210), built: () => `<path d="${BOX(210)}" fill="var(--fun-sky-2)" stroke="var(--fun-flow)" stroke-width="4"/>${[219, 229, 239, 249].map(x => `<path d="M${x} 55V93" stroke="var(--fun-flow)" stroke-width="4" stroke-linecap="round"/>`).join('')}` },
  't3.rho': { line: 'M272 34A14 14 0 1 1 300 34A14 14 0 1 1 272 34ZM304 34A14 14 0 1 1 332 34A14 14 0 1 1 304 34ZM284 48H288V74H284ZM316 48H320V74H316Z', built: () => `<path d="M284 74H320" stroke="var(--fun-case)" stroke-width="5"/>${dial(286, -50)}${dial(318, 40)}` },
  't3.derive': { line: 'M340 20H394V60H340ZM364 60H370V108H364Z', built: () => '<path d="M367 60V108" stroke="var(--fun-violet)" stroke-width="4"/><rect x="340" y="20" width="54" height="40" rx="5" fill="var(--fun-violet)" stroke="var(--fun-sky)" stroke-width="1.500"/><rect x="345" y="25" width="44" height="30" rx="2" fill="var(--fun-sky)"/><path d="M350 48L360 38L368 43L383 30" fill="none" stroke="var(--fun-fuel)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' },
  't3.state': { line: PUMP, built: () => `<path d="${PUMP}" fill="var(--fun-turb)" ${ST}/><circle cx="432" cy="66" r="19" fill="var(--fun-sky-2)"/><g class="t3-spin">${[0, 120, 240].map(a => `<path d="M432 66Q424 56 432 48Q441 55 432 66Z" transform="rotate(${a} 432 66)" fill="var(--fun-turb)"/>`).join('')}<circle cx="432" cy="66" r="18" fill="none"/></g><circle cx="432" cy="66" r="4" fill="var(--fun-case)"/>` }
};
const BACK = ['watch', 't3.mass', 't3.gamma', 't3.meancp', 'design', 't3.derive', 't3.rho', 't3.state'];
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'ESN 011 is running in its test room. The tank, compressor, heater and cooler make the air it breathes, the pump keeps the pressure low, and gauges and a computer watch it.' : `A test room for ESN 011. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the engine.`;
  const parts = [...BACK.filter(k => !on(k)), ...BACK.filter(on)].map(k => on(k) ? `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${PART[k].built(id)}</g>` : `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" fill-rule="evenodd" d="${PART[k].line}"/>`).join('');
  const pipe = all ? `<path d="${PIPE}" fill="none" stroke="var(--fun-case)" stroke-width="7"/><path class="fun-air" d="${PIPE}" style="stroke:var(--temp-1)"/>` : `<path class="fun-bp fun-far" d="${PIPE}" style="fill:none"/>`;
  return `<svg class="fun-pic${all ? ' fun-runs' : ''}" viewBox="${small ? '-4 12 474 104' : '-4 8 474 286'}" role="img" aria-label="${label}">${small ? '' : `<g transform="translate(${EX} ${EY}) scale(${S})">${JF.engine(id, all)}</g>`}${pipe}${parts}</svg>`;
}

JF.missions({ unit: 't3', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build a high-altitude room for ESN 011', 'Eight missions. Each one you finish builds a part. With all eight, the engine runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the engine runs.' : 'Every mission you finish builds one more.'],
    all: ['ESN 011 is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['ESN 011 is running', 'Every part of its test room stands on something you can do.'],
    done: 'ESN 011 is running!' } });

/* three right answers finish a skill's mission: three types, easy to harder, and not first the one the worked example or the Watch has just done.
     mass    an airliner's cabin; an airship, with helium's own R; a tyre, with a gauge and in litres
     state   a weather balloon; a tyre in the cold; a tank in the sun, with a gauge
     rho     a hot high airport; a chamber full of helium; two heights compared
     gamma   cp from gamma and R; an unknown gas; heat in a sealed box
     meancp  a test heater; a turbine; a power station's exhaust
     derive  the gas law turned round; before and after; cp, cv and gamma */
JF.short({ order: { 't3.mass': [1, 2, 4], 't3.state': [1, 2, 3], 't3.rho': [1, 3, 4], 't3.gamma': [1, 2, 3], 't3.meancp': [1, 2, 3], 't3.derive': ['solve', 'ratio', 'gamma'] } });
})();
