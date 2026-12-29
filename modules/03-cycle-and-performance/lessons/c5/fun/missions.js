/* c5 · the lesson as seven missions (kit/fun/missions.js, kit/fun/short.js). Together they build the engine of 1903 from the opening (machine.js), and with all seven it
   runs and has air left over. Air is blue, fire is orange, the turbine gold, here and in fun/look.css. */
(function () {
'use strict';
const JF = window.JetFun, E = window.C5Machine;
const M = [
  { key: 'watch', where: 'watch', part: 'bench and shaft', c: '--fun-case', solid: true, name: 'Find the price of a squeeze', can: 'You know why a whole compressor is worse than each of its steps.', icon: 'M2 10H22V14H2ZM5 14H8V21H5ZM16 14H19V21H16Z' },
  { key: 'c5.exit', where: 'practise', part: 'first wheel', c: '--fun-fan', solid: true, name: 'Squeeze the air for real', can: 'You can find how hot a real compressor makes the air.', icon: 'M5 10Q12 9 13 3H18V21H13Q12 15 5 14Z' },
  { key: 'c5.meas', where: 'practise', part: 'thermometers', c: '--fun-meter', name: 'Trust the thermometer', can: 'You can turn two temperatures into an efficiency.', icon: 'M10 4A2 2 0 0 1 14 4V13A4.500 4.500 0 1 1 10 13ZM12 8V16' },
  { key: 'c5.poly', where: 'practise', part: 'other five wheels', c: '--fun-comp', solid: true, name: 'Wheel after wheel', can: 'You can go from one small step to a whole compressor.', icon: 'M2 5H5V19H2ZM7 6H10V18H7ZM12 7H15V17H12ZM17 8H20V16H17Z' },
  { key: 'c5.turb', where: 'practise', part: 'turbine wheel', c: '--fun-turb', solid: true, name: 'Let the hot gas push', can: 'You can find how much a real turbine takes out of hot gas.', icon: 'M19 10Q12 9 11 3H6V21H11Q12 15 19 14Z' },
  { key: 'c5.derive', where: 'practise', part: 'fire', c: '--fun-comb', solid: true, name: 'Light the fire', can: 'You can turn the rules round and derive them yourself.', icon: 'M12 3Q18 9 18 14.500A6 6 0 0 1 6 14.500Q6 11 9 9Q9 12 11 12Q13 8 12 3Z' },
  { key: 'design', where: 'do', part: 'air hose', c: '--fun-tail', name: 'Hot day, same metal', can: 'You can find how hard an engine may squeeze on a hot day.', icon: 'M3 5V9Q3 17 11 17H15M15 14H18L21 16V18L18 20H15Z' }
];
const mix = (c, k) => `color-mix(in srgb,var(${c}) ${k}%,var(--fun-sky))`, edge = 'stroke="var(--fun-sky)" stroke-width="1.200" stroke-linejoin="round"';
/* metal, lit from above: a gradient over the height of the part */
const metal = (id, c, y0, y1) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0}" y2="${y1}">${[70, 100, 78, 40].map((k, i) => `<stop offset="${[0, .28, .6, 1][i]}" style="stop-color:${mix(c, k)}"/>`).join('')}</linearGradient>`;
/* the blades on a wheel: lines that run round while it turns */
const vanes = (x, r) => `<path class="c5-turn" d="M${x + 17.5} ${E.Y - r + 2}V${E.Y + r - 2}" stroke="var(--fun-sky)" stroke-width="4" stroke-dasharray="1.600 5" opacity=".75"/>`;
const wheel = (id, c, i) => `<defs>${metal(id + 'w' + i, c, E.Y - E.R[i], E.Y + E.R[i])}</defs><path d="${E.wheels[i]}" fill="url(#${id}w${i})" ${edge}/>${vanes(E.X[i], E.R[i])}`;
const glass = (d, hot) => { const [, x, a, b] = /M(\d+) (\d+)V(\d+)/.exec(d).map(Number); return `<path d="${d}" stroke="var(--fun-meter)" stroke-width="9" stroke-linecap="round"/><path d="${d}" stroke="var(--fun-sky)" stroke-width="5" stroke-linecap="round"/><path d="M${x} ${hot ? a + 6 : b - 9}V${b}" stroke="var(--fun-tail)" stroke-width="3"/><circle cx="${x}" cy="${b + 4}" r="6" fill="var(--fun-tail)" stroke="var(--fun-meter)" stroke-width="2"/>`; };
const five = [1, 2, 3, 4, 5];
const PART = {
  watch: { line: E.bench + E.shaft, built: id => `<defs>${metal(id + 's', '--fun-case', E.Y - 5, E.Y + 5)}</defs><path d="${E.bench}" fill="${mix('--fun-case', 42)}" ${edge}/><path d="${E.shaft}" fill="url(#${id}s)" ${edge}/>` },
  'c5.exit': { line: E.wheels[0], built: id => wheel(id, '--fun-fan', 0) },
  'c5.poly': { line: five.map(i => E.wheels[i]).join(''), built: id => five.map(i => wheel(id, '--fun-comp', i)).join('') },
  'c5.turb': { line: E.turbine, built: id => `<defs>${metal(id + 't', '--fun-turb', E.Y - 40, E.Y + 40)}</defs><path d="${E.turbine}" fill="url(#${id}t)" ${edge}/><path class="c5-turn" d="M356 ${E.Y - 38}Q359 ${E.Y} 356 ${E.Y + 38}" fill="none" stroke="var(--fun-sky)" stroke-width="5" stroke-dasharray="1.600 5" opacity=".75"/>` },
  'c5.derive': { line: E.can + E.flame, built: id => `<defs><radialGradient id="${id}f"><stop offset="0" style="stop-color:var(--fun-paper)"/><stop offset=".5" style="stop-color:var(--fun-fuel)"/><stop offset="1" style="stop-color:var(--fun-comb)"/></radialGradient></defs><path d="${E.can}" fill="${mix('--fun-comb', 28)}" stroke="var(--fun-comb)" stroke-width="3"/><path class="c5-fire" d="${E.flame}" fill="url(#${id}f)"/>` },
  'c5.meas': { line: 'M51 62A5 5 0 0 1 61 62V92A8 8 0 1 1 51 92ZM209 40A5 5 0 0 1 219 40V78A8 8 0 1 1 209 78Z', built: () => glass(E.meters[0]) + glass(E.meters[1], 1) },
  design: { line: 'M218 164V176Q218 230 268 230H392V222H268Q226 222 226 176V164Z' + E.nozzle, built: () => `<path d="${E.hose}" fill="none" stroke="var(--fun-tail)" stroke-width="8"/><path d="${E.nozzle}" fill="var(--fun-tail)" ${edge}/>` }
};
const BACK = ['watch', 'c5.exit', 'c5.poly', 'c5.turb', 'c5.derive', 'c5.meas', 'design'];
/* running: cold air in, hot gas out, and air left over at the end of the hose */
const RUN = `<g fill="none" stroke-width="3.500" stroke-linecap="round"><path class="c5-go" d="M8 104H64M4 128H50M8 152H64" stroke="var(--fun-fan)"/><path class="c5-go" d="${E.pipes}" stroke="var(--fun-comb)"/><path class="c5-go" d="${E.exhaust}" stroke="var(--fun-turb)"/><path class="c5-go" d="M432 226H474M432 220L470 212M432 232L470 240" stroke="var(--fun-fan)"/></g>`;
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'The engine of 1903 is running: six wheels squeeze the air, the fire heats it, the turbine wheel turns them all, and air is left over at the end of the hose.' : `The engine of 1903 on its bench. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}.`;
  const flat = k => `<path d="${PART[k].line}" fill="var(${of(k).c})" stroke="var(--fun-sky)" stroke-width="2"/>`;   // 30 px high: a shape in its colour
  const part = k => !on(k) ? `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${PART[k].line}"/>` : `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${small ? flat(k) : PART[k].built(id)}</g>`;
  return `<svg class="fun-pic${all ? ' fun-flies' : ''}" viewBox="${small ? '16 14 448 232' : '0 0 480 248'}" role="img" aria-label="${label}">${part('watch')}<path class="${all ? 'c5-case' : 'fun-bp fun-far'}" d="${E.casing}"/><path class="${all ? 'c5-pipe' : 'fun-bp fun-far'}" d="${E.pipes}"/>${BACK.slice(1).map(part).join('')}${all && !small ? RUN : ''}</svg>`;
}

JF.missions({ unit: 'c5', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build the engine of 1903', 'Seven missions. Each one you finish builds a part. With all seven, it runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the engine runs.' : 'Every mission you finish builds one more.'],
    all: ['The engine of 1903 is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['The engine of 1903 is running', 'Every part of it stands on something you can do.'],
    done: 'The engine is running!' } });

/* three right answers finish a mission: three types, easy to harder.
     exit: exit temperature, work, two steps. meas: compressor, extra heat, turbine. poly: exit, the whole, highest pressure ratio.
     turb: exit, work, small steps. derive: real exit, small steps, turbine */
JF.short({ order: { 'c5.exit': [0, 1, 2], 'c5.meas': [0, 1, 2], 'c5.poly': [0, 1, 2], 'c5.turb': [0, 1, 2], 'c5.derive': [0, 1, 2] } });
})();
