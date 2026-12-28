/* m1 · the lesson as eight missions (kit/fun/missions.js, kit/fun/short.js). Each builds a part of ESN 011's fan, seen from the front, in the order
   of the lesson: shaft, blades, still vanes, fan computer, pressure probe, blade tips, casing, spinner. With all eight the fan, a blueprint
   until then, turns. What a part does is what its skill does: the blades give the work (Euler), the still vanes meet the air at the angle it leaves
   with (the triangle), the probe reads the pressure, the tips are where a blade is asked for the most (de Haller), the casing sets how much air
   comes through (continuity). It turns clockwise, as in the lesson's pictures, with its 18 blades. A drawing to show the parts, not to scale.
   The Do asks for the slowest speed that works: no speed is named here. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'fan shaft', c: '--fun-case', solid: true, name: 'Meet the one equation', can: 'You know what a spinning blade really does to the air.', icon: 'M3 9H21V15H3ZM8 9V15M16 9V15' },
  { key: 'm1.euler', where: 'practise', part: 'fan blades', c: '--fun-fan', name: 'How much work?', can: 'You can find the work a fan, a turbo or a turbine does on each kilogram.', icon: 'M7 4Q16 7 14 20Q6 16 7 4Z' },
  { key: 'm1.tri', where: 'practise', part: 'still vanes', c: '--fun-vanes', name: 'Which way does it leave?', can: 'You can find the angle at which the air leaves a blade.', icon: 'M4 20L20 8M4 20H21M13 20A9 9 0 0 0 11.200 14.600' },
  { key: 'm1.derive', where: 'practise', part: 'fan computer', c: '--fun-violet', name: 'Say it all in letters', can: 'You can turn the equation round to find any part of it.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 12L11 9L13 11L16 8' },
  { key: 'm1.pr', where: 'practise', part: 'pressure probe', c: '--fun-meter', name: 'How much pressure?', can: 'You can find the pressure a fan makes from its work.', icon: 'M4 17A8.500 8.500 0 1 1 20 17M12 15L16 8' },
  { key: 'm1.dh', where: 'practise', part: 'blade tips', c: '--fun-go', name: 'Too much for a blade?', can: 'You can tell when a blade asks too much of the air.', icon: 'M12 3L21 20H3ZM12 9V14M12 17V17.500' },
  { key: 'm1.cont', where: 'practise', part: 'fan casing', c: '--fun-comp', name: 'How fast through the ring?', can: 'You can find how fast the air flows through the fan.', icon: 'M3 12A9 9 0 1 1 21 12A9 9 0 1 1 3 12M8 12H16M13 9L16 12L13 15' },
  { key: 'design', where: 'do', part: 'spinner', c: '--fun-tail', solid: true, name: 'Find the slowest fan', can: 'You can design the slowest fan that still works.', icon: 'M4 18Q5 6 12 4Q19 6 20 18ZM12 4Q9 11 15 18' }
];

/* ---- the picture: the fan from the front, middle at 150 145, blades from 36 to 112; the computer at the right ---- */
const X = 150, Y = 145, r1 = v => (+v).toFixed(1), p = (r, a) => { const t = a * Math.PI / 180; return `${r1(X + r * Math.sin(t))} ${r1(Y - r * Math.cos(t))}`; };
const ring = r => `M${X - r} ${Y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, all = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join('');
/* a wide-chord blade: narrow and steep at the hub, wide and swept at the tip; it leans the way it turns, clockwise */
const BLADES = all(18, a => `M${p(34, a - 5)}Q${p(66, a - 8)} ${p(98, a - 2)}L${p(98, a + 14)}Q${p(68, a + 7)} ${p(34, a + 7)}Z`), TIPS = all(18, a => `M${p(99, a - 2)}Q${p(106, a)} ${p(112, a + 2)}L${p(112, a + 17)}Q${p(106, a + 16)} ${p(99, a + 14)}Z`);
const EDGE = all(18, a => `M${p(38, a - 5)}Q${p(66, a - 7.5)} ${p(96, a - 1.6)}`), VANES = all(30, a => `M${p(42, a)}L${p(115, a - 5)}L${p(115, a - 2.6)}L${p(42, a + 3.500)}Z`), STUBS = all(30, a => `M${p(113, a - 5)}L${p(117, a - 5)}`);   // STUBS: the vanes on the blueprint, only the ends that stand out behind the blades
const SHAFT = ring(34), CASE = `${ring(132)}${ring(117)}`, CONE = ring(25), CURL = 'M' + Array.from({ length: 28 }, (_, i) => p(2 + i * .7, i * 18)).join('L');
const PROBE = `M${p(131, 52)}L${p(131, 56)}L${p(88, 57)}L${p(88, 50)}L${p(96, 50)}L${p(96, 53.500)}Z`, PC = 'M314 176H402V242H314ZM340 242H376V254H340Z', WIRE = 'M314 210H292Q276 210 268 196L258 184';
const D = (d, fill, more = '') => `<path d="${d}" fill="${fill}" stroke="var(--fun-sky)" stroke-width="1"${more}/>`;
const PART = {
  watch: { line: SHAFT, built: () => `${D(SHAFT, 'var(--fun-case)')}<path d="${ring(29)}" fill="none" stroke="var(--fun-sky-3)" stroke-width="2.500" stroke-dasharray="4 14.220"/>` },
  'm1.euler': { line: BLADES, built: () => `${D(BLADES, 'var(--fun-fan)')}<path d="${EDGE}" fill="none" stroke="var(--fun-text)" stroke-width="2" opacity=".75"/>` },
  'm1.tri': { line: STUBS, lit: VANES, built: () => D(VANES, 'var(--fun-vanes)', ' opacity=".7"') },
  'm1.derive': { line: PC, built: () => `<path d="${WIRE}" fill="none" stroke="var(--fun-violet)" stroke-width="4" stroke-linecap="round"/><path d="M340 240H376V254H340Z" fill="var(--fun-violet)"/><rect x="314" y="176" width="88" height="66" rx="8" fill="var(--fun-violet)" stroke="var(--fun-sky)" stroke-width="1.500"/><rect x="322" y="184" width="72" height="50" rx="4" fill="var(--fun-sky)"/><path class="fun-hum" d="M332 224V210M346 224V202M360 224V206M374 224V194" stroke="var(--fun-go)" stroke-width="7" stroke-linecap="round"/>` },
  'm1.pr': { line: PROBE, built: () => `${D(PROBE, 'var(--fun-meter)')}<path d="M${p(131, 54)}Q288 74 300 74" fill="none" stroke="var(--fun-meter)" stroke-width="4"/><circle cx="326" cy="74" r="27" fill="var(--fun-meter)" stroke="var(--fun-sky)" stroke-width="1.500"/><circle cx="326" cy="74" r="20" fill="var(--fun-sky)"/><path class="fun-hum" d="M326 78L338 64" stroke="var(--fun-go)" stroke-width="4" stroke-linecap="round"/>` },
  'm1.dh': { line: ring(98), lit: TIPS, built: () => D(TIPS, 'var(--fun-go)') },
  'm1.cont': { line: CASE, built: () => `${D(CASE, 'var(--fun-comp)', ' fill-rule="evenodd"')}<path d="${ring(127)}" fill="none" stroke="var(--fun-text)" stroke-width="2" opacity=".6"/>` },
  design: { line: CONE, built: () => `${D(CONE, 'var(--fun-tail)')}<path d="${CURL}" fill="none" stroke="var(--fun-text)" stroke-width="4" stroke-linecap="round"/>` }
};
const BACK = ['m1.derive', 'm1.tri', 'm1.cont', 'm1.pr', 'm1.euler', 'm1.dh', 'watch', 'design'], TURNS = ['m1.euler', 'm1.dh', 'watch', 'design'];   // back to front; and what the shaft turns
function picture({ got, all: runs, next, fresh, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = runs ? 'ESN 011’s fan is running, seen from the front: blades with their tips, the spinner on the shaft, still vanes behind them, the casing round them, the pressure probe and the fan computer.' : `ESN 011’s fan from the front. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}.`;
  const at = k => small && k === 'm1.derive' ? ' transform="translate(100 -100)"' : '';   // small, beside a heading: the upper half of the fan, large, and the computer beside the gauge
  const draw = k => on(k) ? `<g data-part="${k}"${at(k)}${fresh === k ? ' class="fun-new"' : ''}>${TURNS.includes(k) ? `<g class="fun-spin">${PART[k].built()}</g>` : PART[k].built()}</g>` : `<path data-plan="${k}"${at(k)} class="fun-bp${next === k ? ' next' : ''}" fill-rule="evenodd" style="--fun-c:var(${of(k).c})" d="${next === k && PART[k].lit || PART[k].line}"/>`;
  return `<svg class="fun-pic${runs ? ' fun-runs' : ''}" viewBox="${small ? '10 8 500 150' : '0 0 424 290'}" role="img" aria-label="${label}">${[...BACK.filter(k => !on(k)), ...BACK.filter(on)].map(draw).join('')}</svg>`;
}

JF.missions({ unit: 'm1', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build ESN 011’s fan', 'Eight missions. Each one you finish builds a part. With all eight, the fan runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the fan runs.' : 'Every mission you finish builds one more.'],
    all: ['ESN 011’s fan is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['ESN 011’s fan is running', 'Every part of it stands on something you can do.'],
    done: 'ESN 011’s fan is running!' } });

/* three right answers finish a skill's mission: three types, easy to harder, and not first the one the Watch has just done.
     euler  a compressor stage, whose air arrives with swirl; a turbocharger, wider at its exit; a turbine, which takes work out
     tri    the angle the still vanes meet; the angle the moving blade sees; the swirl from an angle
     derive the blade speed from the work; the relative speed at exit; the inlet swirl
     pr     the pressure ratio from the work; from two measured temperatures; the pressure at exit
     dh     a fan; a core stage; the most work before the limit
     cont   a fan; a core stage; the other way round, how much air */
JF.short({ order: { 'm1.euler': [1, 2, 3], 'm1.tri': [1, 0, 2], 'm1.derive': [2, 1, 4], 'm1.pr': [0, 1, 2], 'm1.dh': [0, 1, 2], 'm1.cont': [0, 1, 2] } });
})();
