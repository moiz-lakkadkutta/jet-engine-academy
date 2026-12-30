/* t4 · the lesson as seven missions (kit/fun/missions.js, kit/fun/short.js). Together they build a wind tunnel that tests blades like ESN 011's, and with all seven
   the air runs. It flows from left to right: mouth, test section, air meter, fan. The blades and the fan are there from the start, as outlines. Water is
   blue, speed gold, pressure red, here and in fun/look.css. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'speed tube', c: '--fun-plane', name: 'Feel the wind', can: 'You know how a tube with no moving parts can feel speed.', icon: 'M3 14H15V5M3 10H11V5M18 9H22M18 14H21' },
  { key: 't4.depth', where: 'practise', part: 'water tank', c: '--fun-fan', name: 'Go deep', can: 'You can find the pressure under water, and the depth that gives it.', icon: 'M4 4V20H20V4M4 9Q8 6 12 9T20 9M12 12V17M9.500 15L12 17.500L14.500 15' },
  { key: 't4.column', where: 'practise', part: 'pressure gauge', c: '--fun-tail', name: 'Make water talk', can: 'You can read a pressure from the water in a bent tube.', icon: 'M6 3V15A6 6 0 0 0 18 15V3M10 3V15A2 2 0 0 0 14 15V3M6 14H10M14 7H18' },
  { key: 't4.speed', where: 'practise', part: 'speed dial', c: '--fun-fuel', name: 'Turn a push into a speed', can: 'You can turn a pressure difference into a speed, and back.', icon: 'M4 17A9 9 0 1 1 20 17ZM12 14L16 8M7 13H8M12 8V9' },
  { key: 't4.throat', where: 'practise', part: 'mouth', c: '--fun-comb', solid: true, name: 'Squeeze the wind through', can: 'You can find how far the pressure falls in a narrow place.', icon: 'M3 3Q9 4 12 8H21V16H12Q9 20 3 21Z' },
  { key: 't4.derive', where: 'practise', part: 'control computer', c: '--fun-violet', name: 'Let the letters flow', can: 'You can turn the pressure formulas round, and join two into one.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 9H16M8 12.500H13' },
  { key: 'design', where: 'do', part: 'air meter', c: '--fun-flow', solid: true, name: 'Measure ESN 011’s breath', can: 'You can choose a duct that measures an engine’s air.', icon: 'M3 5Q8 5 12 9Q16 5 21 5V19Q16 19 12 15Q8 19 3 19Z' }
];

/* ---- the picture ---- */
const MOUTH = 'M12 26C66 26 84 76 140 76V148C84 148 66 198 12 198Z', METER = 'M302 76C324 76 330 93 346 93S368 76 390 76V148C368 148 362 131 346 131S324 148 302 148Z',
  TANK = 'M30 206H112V242H30Z', PIPE = 'M112 234H322', GAUGE = 'M322 156V214A17 17 0 0 0 356 214V156', DIAL = 'M150 30A25 25 0 1 1 200 30A25 25 0 1 1 150 30Z', LEAD = 'M175 55V100', TUBE = 'M150 108H181V76', BOX = 'M214 170H292V218H214Z';
const ROOM = 'M140 76H302V148H140Z', BLADE = 'M0-24C9-18 12-2 4 24C2 6-1-6 0-24Z', BLADES = [218, 244, 270], FAN = 'M390 76H398L464 54V170L398 148H390Z';
const mix = (c, k) => `color-mix(in srgb,var(${c}) ${k}%,var(--fun-sky))`, edge = 'stroke="var(--fun-sky)" stroke-width="1.200" stroke-linejoin="round"';
const shade = (id, c) => `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">${[[0, 62], [.35, 100], [1, 42]].map(([o, v]) => `<stop offset="${o}" style="stop-color:${mix(c, v)}"/>`).join('')}</linearGradient></defs>`;
const pen = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="var(${c})" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
/* line: the outline while it is a plan; bold: how thick a drawn line is when it is 30 px high; built: what it looks like then */
const PART = {
  't4.throat': { line: MOUTH, built: id => `${shade(id + 'm', '--fun-comb')}<path d="${MOUTH}" fill="url(#${id}m)" ${edge}/>${pen('M40 32V192M72 48V176M104 68V156', '--fun-sky', 1.4, 'opacity=".5"')}` },
  design: { line: METER, built: id => `${shade(id + 'd', '--fun-flow')}<path d="${METER}" fill="url(#${id}d)" ${edge}/><circle cx="346" cy="131" r="3.400" fill="var(--fun-sky)"/>` },
  't4.depth': { line: TANK + PIPE, built: () => `${pen(PIPE, '--fun-fan', 4)}<path d="${TANK}" fill="var(--fun-sky)"/><path d="M31 216Q41 212 51 216T71 216T91 216T111 216V241H31Z" fill="var(--fun-fan)"/>${pen('M30 206V242H112V206', '--fun-text', 2.4)}` },
  't4.column': { line: GAUGE, bold: 15, built: () => `${pen('M346 131V150H356V158', '--fun-tail', 2.6)}${pen(GAUGE, '--fun-text', 13)}${pen(GAUGE, '--fun-sky', 9.5)}<path d="M322 206V214A17 17 0 0 0 356 214V180" fill="none" stroke="var(--fun-fan)" stroke-width="8"/>${pen('M368 180V206M364 180H372M364 206H372', '--fun-tail', 2.6)}` },
  't4.speed': { line: DIAL, bold: 8, built: () => `${pen(LEAD, '--fun-fuel', 2.6)}<path d="${DIAL}" fill="var(--fun-sky)" stroke="var(--fun-fuel)" stroke-width="4"/>${pen('M158 38L161 36M160 19L163 21M175 12V16M190 19L187 21M192 38L189 36', '--fun-text', 2)}<path class="t4-needle" d="M175 30L188 20" stroke="var(--fun-text)" stroke-width="3" stroke-linecap="round"/>` },
  't4.derive': { line: BOX, built: () => `<path d="${BOX}M240 218H266V228H240Z" fill="var(--fun-violet)" ${edge}/><path d="M220 176H286V212H220Z" fill="var(--fun-sky)"/>${pen('M226 185H256M226 194H274M226 203H246', '--fun-violet', 3)}` },
  watch: { line: TUBE, bold: 11, built: () => `${pen(TUBE, '--fun-sky', 10)}${pen(TUBE, '--fun-plane', 6)}<path d="M147 104V112" stroke="var(--fun-tail)" stroke-width="3"/>` }
};
const BACK = Object.keys(PART);   // the parts stand back to front
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'The wind tunnel is running. Air comes in through the mouth, passes the speed tube and the blades, and the fan pulls it through the air meter.' : `A wind tunnel that will test blades like those of ESN 011. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the fan.`;
  const flat = k => PART[k].bold ? `<path d="${PART[k].line}" fill="none" stroke="var(${of(k).c})" stroke-width="${PART[k].bold}"/>` : `<path d="${PART[k].line}" fill="var(${of(k).c})" stroke="var(--fun-sky)" stroke-width="3"/>`;
  const part = k => !on(k) ? `<path data-plan="${k}" class="fun-bp${PART[k].bold || k === 't4.depth' ? ' t4-open' : ''}${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${PART[k].line}"/>` : `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${small ? flat(k) : PART[k].built(id)}</g>`;
  const run = all && !small, blades = BLADES.map(x => `<path transform="translate(${x} 112) rotate(24)" d="${BLADE}" ${run ? `fill="var(--fun-case)" ${edge}` : 'class="fun-bp fun-far"'}/>`).join('');
  const fan = run ? `${shade(id + 'f', '--fun-case')}<path d="${FAN}" fill="url(#${id}f)" ${edge}/><g transform="translate(430 112) scale(.42 1)"><circle r="46" fill="var(--fun-sky)"/><g class="t4-spin">${[0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a})" d="M-5-10L-13-44H6L6-10Z" fill="var(--fun-case)"/>`).join('')}<circle r="12" fill="var(--fun-fuel)"/></g></g>` : `<path class="fun-bp fun-far" d="${FAN}"/>`;
  const air = run ? `<g class="t4-air" fill="none" stroke="var(--fun-fuel)" stroke-width="2.600" stroke-linecap="round"><path d="M-6 58C66 58 84 88 140 88H208C240 82 280 84 302 88"/><path d="M-6 166C66 166 84 137 140 137H302"/><path d="M-6 112H132M310 112H384"/></g>` : '';
  return `<svg class="fun-pic${all ? ' fun-flies' : ''}" viewBox="0 0 480 248" role="img" aria-label="${label}"><path class="${run ? 't4-room' : 'fun-bp fun-far'}" d="${ROOM}"/>${BACK.slice(0, 2).map(part).join('')}${fan}${blades}${air}${BACK.slice(2).map(part).join('')}</svg>`;
}

JF.missions({ unit: 't4', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build the wind tunnel', 'Seven missions. Each one you finish builds a part. With all seven, the air runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the air runs.' : 'Every mission you finish builds one more.'],
    all: ['The wind tunnel is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['The wind tunnel is running', 'Every part of it stands on something you can do.'],
    done: 'The wind tunnel is running!' } });

/* three right answers finish a mission: three types, easy to harder.
     depth: a lake, the height of a water tower, with the air's own pressure. column: a filter, a blower, mercury. speed: from a reading, back to a reading,
     and four times the reading is twice the speed.
     throat: from a still room, a narrow duct, and the pressure left in a narrow place. derive: a depth, a speed, a fall in pressure */
JF.short({ order: { 't4.depth': [0, 3, 1], 't4.column': [0, 1, 2], 't4.speed': [0, 5, 3], 't4.throat': [1, 0, 3], 't4.derive': [0, 3, 7] } });
})();
