/* t4 · the lesson as missions (kit/fun/missions.js, kit/fun/short.js). SKELETON (tools/new-unit.mjs, 2026-12-29): each thing the learner can really do builds one
   real part of one machine. Replace the row of boxes with that machine: every part as an outline (line) and as metal (built). Models: c4's and f3's fun/missions.js. */
(function () {
'use strict';
const JF = window.JetFun, BOX = 'M4 4H20V20H4Z';
const M = [
  { key: 'watch', where: 'watch', part: 'part 1', c: '--fun-fan', name: 'Placeholder mission: the Watch', can: 'Placeholder: what you know after the Watch.', icon: BOX },
  { key: 't4.depth', where: 'practise', part: 'part 2', c: '--fun-fuel', name: 'Placeholder mission 1', can: 'Placeholder: what you can do now.', icon: BOX },
  { key: 't4.column', where: 'practise', part: 'part 3', c: '--fun-plane', name: 'Placeholder mission 2', can: 'Placeholder: what you can do now.', icon: BOX },
  { key: 't4.speed', where: 'practise', part: 'part 4', c: '--fun-comb', name: 'Placeholder mission 3', can: 'Placeholder: what you can do now.', icon: BOX },
  { key: 't4.throat', where: 'practise', part: 'part 5', c: '--fun-violet', name: 'Placeholder mission 4', can: 'Placeholder: what you can do now.', icon: BOX },
  { key: 't4.derive', where: 'practise', part: 'part 6', c: '--fun-fan', name: 'Placeholder mission 5', can: 'Placeholder: what you can do now.', icon: BOX },
  { key: 'design', where: 'do', part: 'part 7', c: '--fun-tail', name: 'Placeholder mission: the design task', can: 'Placeholder: what you can design now.', icon: BOX }
];

/* the picture. got: keys built, all, next: a key to point at, fresh: just built, id: a prefix for ids, small: 30 px high */
const w = 460 / M.length, line = i => { const x = +(10 + i * w).toFixed(1), y = x + +(w - 8).toFixed(1); return `M${x} 80H${y}V168H${x}Z`; };
function picture({ got, all, next, fresh }) {
  const on = m => got.includes(m.key), names = f => M.filter(f).map(m => m.part).join(', ');
  const label = all ? 'Placeholder: every part is built.' : `Placeholder picture. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(m => !on(m))}.`;
  return `<svg class="fun-pic${all ? ' fun-flies' : ''}" viewBox="0 0 480 248" role="img" aria-label="${label}">${M.map((m, i) => on(m)
    ? `<g data-part="${m.key}"${fresh === m.key ? ' class="fun-new"' : ''}><path d="${line(i)}" fill="var(${m.c})"/></g>`
    : `<path data-plan="${m.key}" class="fun-bp${next === m.key ? ' next' : ''}" style="--fun-c:var(${m.c})" d="${line(i)}"/>`).join('')}</svg>`;
}

JF.missions({ unit: 't4', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Placeholder: build the machine', `${M.length} missions. Each one you finish builds a part.`],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and it runs.' : 'Every mission you finish builds one more.'],
    all: ['Placeholder: it runs', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['Placeholder: it runs', 'Every part of it stands on something you can do.'],
    done: 'Placeholder: it runs!' } });

/* three right answers finish a mission: three types of each skill, easy to harder. A place in the list its generator gives to pv() (skills.js), or the method m of a formula */
JF.short({ order: { 't4.depth': [0, 1, 2], 't4.column': [0, 1, 2], 't4.speed': [0, 1, 2], 't4.throat': [0, 1, 2], 't4.derive': ['solve', 'solve', 'solve'] } });
})();
