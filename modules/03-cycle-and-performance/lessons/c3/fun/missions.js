/* c3 · the lesson as seven missions (kit/fun/missions.js, kit/fun/short.js). Each builds a part of ESN 011's test engine under a wing, and what a part
   does is what its skill does: the fuel line brings the power the Watch follows, the burner is where the fire becomes hot air, the fan turns moving air into
   push, turbine and shaft hand the one job's power to the other, the fan case is as wide as the fan has to be, the computer holds the formulas, and
   the pylon carries what the bigger fan weighs. With all seven the engine, a blueprint until then, runs. A drawing to show the parts, not to scale. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'fuel line', c: '--fun-fuel', name: 'Where does the fuel go?', can: 'You can follow the fuel’s power all the way through an engine.', icon: 'M5 3V9H15V15M11 15H19V21H11Z' },
  { key: 'c3.thermal', where: 'practise', part: 'burner', c: '--fun-comb', name: 'Fire into moving air', can: 'You can say how much of the fire becomes moving air.', icon: 'M12 3Q18 9 17 14A5 5 0 0 1 7 14Q7 11 9 9Q10 11 11 11Q10 7 12 3Z' },
  { key: 'c3.propulsive', where: 'practise', part: 'fan blades', c: '--fun-fan', name: 'Push more, leave less', can: 'You can say how much of the moving air pushes.', icon: 'M12 12Q9 7 12 3Q16 7 12 12ZM12 12Q7.500 15 4 13Q6 8.500 12 12ZM12 12Q17 12 19 16Q14.500 18.500 12 12Z' },
  { key: 'c3.overall', where: 'practise', part: 'turbine and shaft', c: '--fun-turb', name: 'From tank to push', can: 'You can put both jobs together, from the fuel to the push.', icon: 'M2 10.500H15V13.500H2ZM15 5V19M19 3V21' },
  { key: 'c3.size', where: 'practise', part: 'fan case', c: '--fun-case', name: 'How wide must it be?', can: 'You can start from a goal and find the air and the fan it takes.', icon: 'M4 4L20 6M4 20L20 18M8 6V18M6 8L8 5.500L10 8M6 16L8 18.500L10 16' },
  { key: 'c3.derive', where: 'practise', part: 'test computer', c: '--fun-violet', name: 'Say it all in letters', can: 'You can work with the efficiencies in letters: one line for every engine.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 12L11 9L13 11L16 8' },
  { key: 'design', where: 'do', part: 'pylon', c: '--fun-vanes', name: 'Size the fan', can: 'You can find the smallest fan that does the job, and say what it costs.', icon: 'M3 4H21M7 4L9 14H17L18 4M9 14V20H17V14' }
];

/* ---- the picture: the test engine cut open above, hanging from the wing, and the whole engine below. Drawn for the upper half and turned over for the lower ---- */
const AX = 80, EX = 236, EY = 230, S = .78, /* turned over for the lower half: only pairs of numbers are, so a shape here has no H or V */ both = d => [d, d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${x} ${+(2 * AX - y).toFixed(1)}`)];
const SHAPE = {
  watch: ['M300 2H308V36H258V56H250V28H300Z'],
  'c3.thermal': both('M226 52L270 52Q277 52 277 58L277 62Q277 68 270 68L226 68Q219 68 219 60Q219 52 226 52Z'),
  'c3.propulsive': [...both('M62 29L80 30L76 71L68 71Z'), 'M42 80Q48 70 80 68V92Q48 90 42 80Z'],
  'c3.overall': ['M80 76H344V84H80Z', ...[286, 306, 326].flatMap((x, i) => both(`M${x} ${51 - 2 * i}L${x + 13} ${50 - 2 * i}L${x + 11} 75L${x + 2} 75Z`))],
  'c3.size': both('M34 25Q40 18 60 18L196 22L226 32L196 30L60 27Q44 28 34 31Z'),
  'c3.derive': ['M392 6H452V46H392ZM414 46H422V72H350V66H414Z'],
  design: ['M112 -2H238L222 21L128 19Z']
};
const fill = (k, c) => SHAPE[k].map(d => `<path d="${d}" fill="var(${c})" stroke="var(--fun-sky)" stroke-width="1" stroke-linejoin="round"/>`).join('');
const BUILT = {
  watch: () => fill('watch', '--fun-fuel') + '<path class="c3-fuel" d="M304 4V32H254V54" fill="none" stroke="var(--fun-sky)" stroke-width="2" stroke-dasharray="5 9"/>',
  'c3.thermal': () => fill('c3.thermal', '--fun-comb') + both('M230 60Q246 54 268 60Q246 66 230 60Z').map(d => `<path d="${d}" fill="var(--fun-sky)" opacity=".55"/>`).join(''),
  'c3.propulsive': () => `<g class="c3-spin">${SHAPE['c3.propulsive'].slice(0, 2).map(d => `<path d="${d}" fill="var(--fun-fan)" stroke="var(--fun-sky)" stroke-width="1"/>`).join('')}</g><path d="${SHAPE['c3.propulsive'][2]}" fill="var(--fun-case)" stroke="var(--fun-sky)" stroke-width="1"/>`,
  'c3.overall': () => `<path d="${SHAPE['c3.overall'][0]}" fill="var(--fun-case)" stroke="var(--fun-sky)" stroke-width="1"/><g class="c3-spin">${SHAPE['c3.overall'].slice(1).map(d => `<path d="${d}" fill="var(--fun-turb)" stroke="var(--fun-sky)" stroke-width="1"/>`).join('')}</g>`,
  'c3.size': () => fill('c3.size', '--fun-case'),
  'c3.derive': () => '<path d="M350 69H418V44" fill="none" stroke="var(--fun-violet)" stroke-width="4"/><rect x="392" y="6" width="60" height="40" rx="5" fill="var(--fun-violet)" stroke="var(--fun-sky)" stroke-width="1.500"/><rect x="397" y="11" width="50" height="30" rx="2" fill="var(--fun-sky)"/><path d="M402 16V36H442" fill="none" stroke="var(--fun-text)" stroke-width="1.500" opacity=".7"/><path d="M404 18Q412 30 440 33" fill="none" stroke="var(--fun-fuel)" stroke-width="3" stroke-linecap="round"/>',
  design: () => fill('design', '--fun-vanes') + '<path d="M140 5H214M144 12H208" stroke="var(--fun-sky)" stroke-width="1.500" opacity=".5"/>'
};
const BACK = ['design', 'c3.size', 'c3.overall', 'c3.thermal', 'c3.propulsive', 'c3.derive', 'watch'];   // back to front
/* the wing the engine hangs from, and the core around the parts: always a plan, so that the parts have a place */
const REST = 'M84 -3Q180 -14 330 -3', CORE = both('M112 56L150 48L214 46L282 46L350 40L388 62').join('');
const fire = both('M229 60Q246 50 274 60Q246 70 229 60Z').map(d => `<path class="c3-fire" d="${d}" fill="var(--fun-paper)"/>`).join('');
/* the air while it runs: a lot of it round the core, a little hot air through it */
const air = [['M8 44H34', 1], ['M4 80H30', 1], ['M8 116H34', 1], ['M206 40H256', 1], ['M206 120H256', 1], ['M352 58H380', 4], ['M352 102H400', 4]].map(([d, t]) => `<path class="fun-air" d="${d}" style="stroke:var(--temp-${t})"/>`).join('');
const zoom = `<path class="c3-zoom" d="M${EX - 6} ${EY - 62}L40 136M${EX + 226} ${EY - 40}L392 116"/>`;
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'ESN 011 is running on the test wing. Fuel comes down the line and burns, the turbine turns the shaft, and the big fan pushes.' : `ESN 011’s test engine under a wing. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the rest of the engine.`;
  const parts = [...BACK.filter(k => !on(k)), ...BACK.filter(on)].map(k => on(k) ? `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${BUILT[k]()}</g>` : `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${SHAPE[k].join('')}"/>`).join('');
  return `<svg class="fun-pic${all ? ' fun-runs' : ''}" viewBox="${small ? '0 -14 462 160' : '-8 -14 482 324'}" role="img" aria-label="${label}">${small ? '' : `<g transform="translate(${EX} ${EY}) scale(${S})">${JF.engine(id, all)}</g>${zoom}`}<path class="fun-bp fun-far" d="${REST}${CORE}"/>${parts}${all ? fire + air : ''}</svg>`;
}

JF.missions({ unit: 'c3', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build ESN 011’s test engine', 'Seven missions. Each one you finish builds a part. With all seven, the engine runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the engine runs.' : 'Every mission you finish builds one more.'],
    all: ['ESN 011 is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['ESN 011 is running', 'Every part of it stands on something you can do.'],
    done: 'ESN 011 is running!' } });

/* three right answers finish a skill's mission: three types, easy to harder, and not first the one the Watch has just done.
     thermal     what leaves as heat, a turbojet; the fuel a small jet's engine needs; the share from a jet's own speed
     propulsive  a boat's water jet; a propeller's wake; a turbofan with two jets
     overall     a propeller's thrust power; two shares in a row, a turbojet; the fuel a propeller aircraft needs
     size        the jet speed for a goal, a propeller; the water a boat has to move; a fan's size
     derive      a formula turned round; one put in and cancelled; one written from the definitions */
JF.short({ order: { 'c3.thermal': [6, 3, 1], 'c3.propulsive': [3, 2, 1], 'c3.overall': [5, 1, 2], 'c3.size': [3, 1, 2], 'c3.derive': ['solve', 'sub', 'alg'] } });
})();
