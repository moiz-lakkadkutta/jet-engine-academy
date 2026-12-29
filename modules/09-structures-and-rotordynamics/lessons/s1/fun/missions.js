/* s1 · the lesson as seven missions (kit/fun/missions.js, kit/fun/short.js). Together they build a rig that spins blades to test them, and with all
   seven it runs. Seen from the front. Gold is the pull, red the stress, here and in fun/look.css. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'motor', c: '--fun-case', solid: true, name: 'Find what helps a blade', can: 'You know why a thicker blade does not help, and what does.', icon: 'M4 20H20V15H4ZM9 15V9H15V15M12 9V4' },
  { key: 's1.pull', where: 'practise', part: 'pair of blades', c: '--fun-fuel', name: 'How hard does it pull?', can: 'You can find the pull of anything that spins.', icon: 'M3 12H19M14 7L19 12L14 17' },
  { key: 's1.root', where: 'practise', part: 'blade roots', c: '--fun-tail', name: 'Save the root', can: 'You can find the stress where a blade is held.', icon: 'M8 3H16V11L20 15V21H4V15L8 11Z' },
  { key: 's1.speed', where: 'practise', part: 'speed dial', c: '--fun-fan', name: 'How fast is too fast?', can: 'You can find the speed for a test, and the speed limit.', icon: 'M4 17A9 9 0 1 1 20 17ZM12 14L16 8M7 13H8M12 8V9' },
  { key: 's1.ring', where: 'practise', part: 'disc', c: '--fun-flow', name: 'Hold them all', can: 'You can find the force in the ring that holds the blades.', icon: 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M12 8A4 4 0 1 0 12 16A4 4 0 1 0 12 8' },
  { key: 's1.derive', where: 'practise', part: 'computer', c: '--fun-violet', name: 'Make the area vanish', can: 'You can derive the formulas and turn them round.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 9H16M8 12.500H13' },
  { key: 'design', where: 'do', part: 'safety wall', c: '--fun-comb', solid: true, name: 'Slim the blade', can: 'You can shape a blade that holds twice the pull.', icon: 'M5 4H19L14 20H10Z' }
];
/* ---- the picture: disc and blades turn about (240, 118) ---- */
const X = 240, Y = 118, circ = (r, x = X, y = Y) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`, twice = f => [1, -1].map(f).join('');
const WALL = circ(114) + circ(102), DISC = circ(32) + circ(9), BLADES = twice(s => `M${X + s * 48} ${Y - 14}L${X + s * 94} ${Y - 8}V${Y + 8}L${X + s * 48} ${Y + 14}Z`), ROOTS = twice(s => `M${X + s * 31} ${Y - 8}L${X + s * 40} ${Y - 8}L${X + s * 48} ${Y - 14}V${Y + 14}L${X + s * 40} ${Y + 8}L${X + s * 31} ${Y + 8}Z`);
const MOTOR = 'M130 226H350V242H130ZM186 212H294L304 226H176Z', DIAL = circ(33, 424, 104), PC = 'M20 78H100V140H20ZM52 140H68V154H52ZM40 154H80V162H40Z', LINES = 'M100 110H128M352 104H391';
const mix = (k, p) => `color-mix(in srgb,var(${k}) ${p}%,var(--fun-sky))`, edge = 'stroke="var(--fun-sky)" stroke-width="1.200" stroke-linejoin="round"', turn = (h, all) => all ? `<g class="s1-spin">${h}</g>` : h;
const shade = (id, k, ...p) => `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">${p.map((v, i) => `<stop offset="${i / (p.length - 1)}" style="stop-color:${mix(k, v)}"/>`).join('')}</linearGradient>`;
const PART = {
  design: { line: WALL, rule: 1, built: id => `<defs>${shade(id + 'w', '--fun-comb', 100, 62)}</defs><path d="${WALL}" fill="url(#${id}w)" fill-rule="evenodd" ${edge}/><path d="${[45, 135, 225, 315].map(a => circ(3.5, X + 108 * Math.cos(a * Math.PI / 180), Y + 108 * Math.sin(a * Math.PI / 180))).join('')}" fill="var(--fun-sky)"/>` },
  watch: { line: MOTOR, built: id => `<defs>${shade(id + 'm', '--fun-case', 86, 46)}</defs><path d="${MOTOR}" fill="url(#${id}m)" ${edge}/><path d="M200 219H280" stroke="var(--fun-sky)" stroke-width="3" stroke-dasharray="6 5"/>` },
  's1.pull': { line: BLADES, spin: 1, built: id => `<defs>${shade(id + 'b', '--fun-fuel', 100, 60)}</defs><path d="${BLADES}" fill="url(#${id}b)" ${edge}/>` },
  's1.root': { line: ROOTS, spin: 1, built: () => `<path d="${ROOTS}" fill="var(--fun-tail)" ${edge}/>` },
  's1.ring': { line: DISC, spin: 1, rule: 1, built: id => `<defs>${shade(id + 'd', '--fun-flow', 100, 56)}</defs><path d="${DISC}" fill="url(#${id}d)" fill-rule="evenodd" ${edge}/><path d="${circ(20)}" fill="none" stroke="${mix('--fun-flow', 45)}" stroke-width="2" stroke-dasharray="4 7"/>` },
  's1.derive': { line: PC, built: () => `<path d="${PC}" fill="var(--fun-violet)" ${edge}/><path d="M27 85H93V133H27Z" fill="var(--fun-sky)"/><path d="M34 96H70M34 108H86M34 120H58" stroke="var(--fun-violet)" stroke-width="3.500"/>` },
  's1.speed': { line: DIAL, built: () => `<path d="${DIAL}" fill="var(--fun-sky)" stroke="var(--fun-fan)" stroke-width="6"/><path d="M402 114L407 112M408 88L412 92M424 80V86M440 88L436 92M446 114L441 112" stroke="var(--fun-text)" stroke-width="2.500"/><path class="s1-hand" d="M424 106L438 92" stroke="var(--fun-text)" stroke-width="4" stroke-linecap="round"/>` }
};
const BACK = Object.keys(PART);   // the parts stand back to front
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'The test rig is running: inside its safety wall, the disc and its two blades spin.' : `A rig that spins blades to test them. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}.`;
  const flat = k => { const c = `var(${of(k).c})`, dial = k === 's1.speed'; return `<path d="${PART[k].line}"${PART[k].rule ? ' fill-rule="evenodd"' : ''} fill="${dial ? 'var(--fun-sky)' : c}" stroke="${dial ? c : 'var(--fun-sky)'}" stroke-width="${dial ? 9 : 2}"/>`; };
  const part = k => !on(k) ? `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}"${PART[k].rule ? ' fill-rule="evenodd"' : ''} style="--fun-c:var(${of(k).c})" d="${PART[k].line}"/>` : `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${small ? flat(k) : turn(PART[k].built(id), all && PART[k].spin)}</g>`;
  return `<svg class="fun-pic${all ? ' fun-flies' : ''}" viewBox="${small ? '10 0 460 246' : '0 0 480 248'}" role="img" aria-label="${label}"><path class="${all ? 's1-wire' : 'fun-bp fun-far'}" d="${LINES}"/>${BACK.map(part).join('')}${all && !small ? `<g class="s1-spin" fill="none" stroke="var(--fun-cloud)" stroke-width="2.500" stroke-linecap="round" opacity=".6">${twice(s => `<path d="M${X + s * 78} ${Y - s * 40}A88 88 0 0 0 ${X + s * 30} ${Y - s * 83}"/>`)}</g>` : ''}</svg>`;
}
JF.missions({ unit: 's1', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build a test rig', 'Seven missions. Each one you finish builds a part. With all seven, it runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the rig runs.' : 'Every mission you finish builds one more.'],
    all: ['The test rig is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['The test rig is running', 'Every part of it stands on something you can do.'],
    done: 'The test rig is running!' } });
/* three right answers finish a mission: three types, easy to harder.
     pull: the pull, with a tip that is not needed, in tonnes. root: pull ÷ area, straight blade with a thickness that is not needed, a new material.
     speed: new pull, test speed, speed limit. ring: force on a face, stress from the blades, the ring's own. derive: a mass, the area that cancels, a root */
JF.short({ order: { 's1.pull': [0, 3, 1], 's1.root': [3, 0, 2], 's1.speed': [0, 1, 2], 's1.ring': [0, 1, 2], 's1.derive': [1, 0, 2] } });
})();
