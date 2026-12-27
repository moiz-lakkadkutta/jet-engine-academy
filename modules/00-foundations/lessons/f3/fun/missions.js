/* f3 · the lesson as eight missions (kit/fun/missions.js, kit/fun/short.js). Each builds a part of ESN 011's shaft test, in the order of the
   lesson: shaft, struts, fan blades, jack, gauges, bearing, computer, sensor. With all eight the engine, a blueprint until then, runs.
   What a part does is what its skill does: two struts share a push as an arrow's two parts do, the jack's push does work along one line, the
   two gauges are the two rows of the matrix, the bearing follows some pushes and turns others. A drawing to show the parts, not to scale.
   Gold is a push and green-blue is a movement, as in the lesson's pictures (look.css). */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'fan shaft', c: '--fun-case', solid: true, name: 'Catch the shaft wandering', can: 'You know why a push down can move a shaft across too.', icon: 'M3 9H21V15H3ZM8 9V15M16 9V15' },
  { key: 'f3.add', where: 'practise', part: 'struts', c: '--fun-comp', name: 'Split it, stack it', can: 'You can split an arrow into two parts, and add arrows.', icon: 'M12 4L5 20M12 4L19 20M3 20H8M16 20H21' },
  { key: 'f3.rel', where: 'practise', part: 'fan blades', c: '--fun-fan', name: 'Ride on a blade', can: 'You can find the wind that a moving blade feels.', icon: 'M12 12Q9 7 12 3Q16 7 12 12ZM12 12Q7.500 15 4 13Q6 8.500 12 12ZM12 12Q17 12 19 16Q14.500 18.500 12 12Z' },
  { key: 'f3.dot', where: 'practise', part: 'jack', c: '--fun-fuel', name: 'How much goes your way?', can: 'You can find how much of a push does the work.', icon: 'M8 3H16V11H8ZM12 11V20M8.500 17L12 20.500L15.500 17' },
  { key: 'f3.mat', where: 'practise', part: 'gauges', c: '--fun-flow', name: 'Push an arrow through a table', can: 'You can put an arrow through a matrix and read what comes out.', icon: 'M2 12A5 5 0 1 1 12 12A5 5 0 1 1 2 12M12 12A5 5 0 1 1 22 12A5 5 0 1 1 12 12M7 12L9 10M17 12V9' },
  { key: 'f3.eig', where: 'practise', part: 'bearing', c: '--fun-warn', name: 'Find the push it follows', can: 'You can find a push that a support does not turn.', icon: 'M4 4H20V20H4ZM7.500 12A4.500 4.500 0 1 1 16.500 12A4.500 4.500 0 1 1 7.500 12' },
  { key: 'f3.derive', where: 'practise', part: 'test computer', c: '--fun-violet', name: 'Say it all in letters', can: 'You can work with arrows in letters: one line for every case.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 12L11 9L13 11L16 8' },
  { key: 'design', where: 'do', part: 'vibration sensor', c: '--fun-comb', solid: true, name: 'Place the sensor', can: 'You can find the line where one sensor sees the most.', icon: 'M9 9H15V19H9ZM12 9V5M6 8Q4 11 6 14M18 8Q20 11 18 14' }
];

/* ---- the picture: the test above, seen from the side, and the engine below it. The fan's end of the shaft stands on the left, as on the engine ---- */
const EX = 201, EY = 196, S = .9;
const dial = (x, y, a) => `<circle cx="${x}" cy="${y}" r="14" fill="var(--fun-sky)" stroke="var(--fun-flow)" stroke-width="4"/><path d="M${x - 2} ${y}L${x} ${y - 9}L${x + 2} ${y}Z" transform="rotate(${a} ${x} ${y})" fill="var(--fun-text)"/><circle cx="${x}" cy="${y}" r="2.500" fill="var(--fun-text)"/>`;
const SHAFT = 'M44 46H296V58H44Z', BLADE = [-1, 1].map(s => `M58 ${52 + s * 9}L52 ${52 + s * 40}Q61 ${52 + s * 46} 72 ${52 + s * 40}L70 ${52 + s * 9}Z`).join(''), LEG = 'M146 66L126 92H138L156 70ZM180 66L200 92H188L170 70Z';
/* line: the outline while it is a plan; built: what it looks like then */
const PART = {
  watch: { line: SHAFT, built: () => `<path d="${SHAFT}" fill="var(--fun-case)" stroke="var(--fun-sky)" stroke-width="1"/><path d="M44 55H296" stroke="var(--fun-comp)" stroke-width="3" opacity=".7"/><path class="fun-turn" d="M80 49.500H292" stroke="var(--fun-sky-3)" stroke-width="2" stroke-dasharray="10 14"/>` },
  'f3.add': { line: LEG, built: () => `<path d="${LEG}" fill="var(--fun-comp)" stroke="var(--fun-sky)" stroke-width="1"/><path d="M118 93H208" stroke="var(--fun-case)" stroke-width="4" stroke-linecap="round"/>` },
  'f3.rel': { line: BLADE, built: () => `<path d="${BLADE}" fill="var(--fun-fan)" stroke="var(--fun-sky)" stroke-width="1"/><path d="M64 ${52 - 11}V${52 - 40}M64 ${52 + 11}V${52 + 40}" stroke="var(--fun-case)" stroke-width="2" opacity=".6"/><path d="M50 43Q30 45 28 52Q30 59 50 61Z" fill="var(--fun-case)"/><path d="M50 41H76V63H50Z" fill="var(--fun-fan)" stroke="var(--fun-sky)" stroke-width="1"/>` },
  'f3.dot': { line: 'M151 2H175V16H168V26H173L163 35L153 26H158V16H151Z', built: () => '<path d="M151 2H175V16H151Z" fill="var(--fun-case)" stroke="var(--fun-sky)" stroke-width="1"/><path class="fun-push" d="M158 14H168V25H174L163 36L152 25H158Z" fill="var(--fun-fuel)" stroke="var(--fun-sky)" stroke-width="1"/>' },
  'f3.mat': { line: 'M208 20A14 14 0 1 1 236 20A14 14 0 1 1 208 20ZM244 20A14 14 0 1 1 272 20A14 14 0 1 1 244 20ZM220 34H224V46H220ZM256 34H260V46H256Z', built: () => `<path d="M222 34V46M258 34V46" stroke="var(--fun-case)" stroke-width="4"/>${dial(222, 20, -35)}${dial(258, 20, 50)}` },
  'f3.eig': { line: 'M144 34H182V70H144Z', built: () => '<rect x="144" y="34" width="38" height="36" rx="6" fill="var(--fun-warn)" stroke="var(--fun-sky)" stroke-width="1.500"/><circle cx="163" cy="52" r="12.500" fill="var(--fun-sky-2)"/><circle cx="163" cy="52" r="7.500" fill="var(--fun-case)"/>' },
  'f3.derive': { line: 'M304 14H356V52H304ZM326 52H334V148H326Z', built: () => '<path d="M330 52V148" stroke="var(--fun-violet)" stroke-width="4"/><rect x="304" y="14" width="52" height="38" rx="5" fill="var(--fun-violet)" stroke="var(--fun-sky)" stroke-width="1.500"/><rect x="309" y="19" width="42" height="28" rx="2" fill="var(--fun-sky)"/><path d="M314 25L326 40" stroke="var(--fun-fuel)" stroke-width="3" stroke-linecap="round"/><path d="M331 25L345 42" stroke="var(--fun-flow)" stroke-width="3" stroke-linecap="round"/>' },
  design: { line: 'M96 66H116V84H96Z', built: () => '<path d="M106 58V66" stroke="var(--fun-case)" stroke-width="5"/><rect x="96" y="65" width="20" height="19" rx="4" fill="var(--fun-comb)" stroke="var(--fun-sky)" stroke-width="1.500"/><path class="fun-hum" d="M90 69Q86 75 90 81M122 69Q126 75 122 81" fill="none" stroke="var(--fun-comb)" stroke-width="2.500" stroke-linecap="round"/>' }
};
const BACK = ['f3.derive', 'f3.add', 'watch', 'f3.rel', 'f3.dot', 'f3.mat', 'f3.eig', 'design'];   // back to front: every part sits on the shaft
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'ESN 011 is running. Its shaft test is complete: the shaft with its fan blades in the bearing, the struts, the jack, two gauges, the vibration sensor and the test computer.' : `ESN 011’s shaft test. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the engine.`;
  const parts = [...BACK.filter(k => !on(k)), ...BACK.filter(on)].map(k => on(k) ? `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${PART[k].built(id)}</g>` : `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${PART[k].line}"/>`).join('');
  return `<svg class="fun-pic${all ? ' fun-runs' : ''}" viewBox="${small ? '6 0 358 100' : '0 0 474 292'}" role="img" aria-label="${label}">${small ? '' : `<g transform="translate(${EX} ${EY}) scale(${S})">${JF.engine(id, all)}</g>`}${parts}</svg>`;
}

JF.missions({ unit: 'f3', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build ESN 011’s shaft test', 'Eight missions. Each one you finish builds a part. With all eight, the engine runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the engine runs.' : 'Every mission you finish builds one more.'],
    all: ['ESN 011 is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['ESN 011 is running', 'Every part of it stands on something you can do.'],
    done: 'ESN 011 is running!' } });

/* three right answers finish a skill's mission: three types, easy to harder, and not first the one the Watch has just done.
     add    one part of an arrow; two arrows added; the angle of a total
     rel    rain on a rider; the wind at a fan blade; gas that swirls the way the blade moves
     dot    the part along a line; sizes and an angle; parts
     mat    a corner of a panel; a support; the size of what comes out
     eig    is this push turned?; the direction at right angles; the search for s
     derive a value put in; the rule worked out; a formula turned round */
JF.short({ order: { 'f3.add': [0, 1, 2], 'f3.rel': [2, 0, 1], 'f3.dot': [3, 1, 0], 'f3.mat': [2, 0, 3], 'f3.eig': [0, 2, 1], 'f3.derive': ['sub', 'alg', 'solve'] } });
})();
