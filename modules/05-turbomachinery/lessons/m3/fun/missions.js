/* m3 · the lesson as eight missions (kit/fun/missions.js, kit/fun/short.js). Each builds a part of ESN 011's high-pressure compressor, in the order of
   Practise: drum, still vanes, pressure gauge, moving blades, thermometer, casing, computer, front vanes. With all eight the engine, a blueprint until then, runs.
   What a part does is what its skill does: a stage is a row of blades and a row of vanes, so counting vanes counts stages; the gauge reads what a stage
   makes of the pressure; the moving blades slow the air; the thermometer reads the exit; the casing follows the blade tips.
   A drawing to show the parts. The blades' lengths are calc.js's (window.M3), drawn 1.5 times too long; nothing else is to scale. */
(function () {
'use strict';
const JF = window.JetFun, X = window.M3, r1 = v => +v.toFixed(1);
const M = [
  { key: 'watch', where: 'watch', part: 'drum', c: '--fun-case', solid: true, name: 'Two stages drive eleven. Why?', can: 'You know what stops one stage from doing it all.', icon: 'M3 8L21 6V18L3 16ZM8 7.500V16.500M14 7V17' },
  { key: 'm3.count', where: 'practise', part: 'still vanes', c: '--fun-vanes', name: 'How many stages?', can: 'You can count the stages a compressor needs.', icon: 'M5 4V20M10 5V19M15 6V18M20 7V17' },
  { key: 'm3.stage', where: 'practise', part: 'pressure gauge', c: '--fun-fuel', name: 'One stage, one squeeze', can: 'You can find how much one stage squeezes the air.', icon: 'M4 11A8 8 0 1 1 20 11A8 8 0 1 1 4 11M12 11L16 7M12 19V22' },
  { key: 'm3.limit', where: 'practise', part: 'moving blades', c: '--fun-fan', name: 'Will the air hold on?', can: 'You can check whether the air slows too much.', icon: 'M6 20Q12 14 8 4M11 20Q17 14 13 4M16 20Q22 14 18 4' },
  { key: 'm3.poly', where: 'practise', part: 'thermometer', c: '--fun-warn', name: 'How hot does it come out?', can: 'You can find how hot squeezed air gets.', icon: 'M10 14V5A2 2 0 0 1 14 5V14A4.500 4.500 0 1 1 10 14M12 9V17' },
  { key: 'm3.height', where: 'practise', part: 'casing', c: '--fun-comp', name: 'Shorter and shorter', can: 'You can find how long a blade must be.', icon: 'M3 4L21 8V11L3 7ZM3 20L21 16V13L3 17Z' },
  { key: 'm3.derive', where: 'practise', part: 'control computer', c: '--fun-violet', name: 'One line for every engine', can: 'You can work out a stage in letters.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 12L11 9L13 11L16 8' },
  { key: 'design', where: 'do', part: 'front vanes', c: '--fun-comb', solid: true, name: 'A bigger job for the compressor', can: 'You can design a compressor within two limits.', icon: 'M7 3H10L17 21H14ZM12 3V6M12 18V21' }
];

/* ---- the picture: the compressor above, seen from the side with its top and bottom cut open, and the engine below it ---- */
const EX = 201, EY = 212, S = .9, CY = 66, X0 = 66, PX = 20.5, W = 8, MEAN = 27, N = X.N, len = X.stages.map(s => s.h * 160 * 1.5 / 1.2), hub = i => MEAN - len[i] / 2, tip = i => MEAN + len[i] / 2, x = i => X0 + i * PX;
const both = f => [-1, 1].map(s => f(r => r1(CY + s * r))).join(''), row = (i, dx, w) => both(y => `M${r1(x(i) + dx)} ${y(hub(i))}H${r1(x(i) + dx + w)}V${y(tip(i))}H${r1(x(i) + dx)}Z`), rows = (dx, w) => X.stages.map((_, i) => row(i, dx, w)).join('');
const DRUM = `M30 ${CY - 5}H54L${X0 - 5} ${r1(CY - hub(0) + 1.5)}L${r1(x(N - 1) + 18)} ${r1(CY - hub(N - 1) + 1.5)}V${CY - 5}H318V${CY + 5}H${r1(x(N - 1) + 18)}V${r1(CY + hub(N - 1) - 1.5)}L${X0 - 5} ${r1(CY + hub(0) - 1.5)}L54 ${CY + 5}H30Z`;
const BLADE = rows(0, W), VANE = rows(W + 3, 5), CASE = both(y => `M38 ${y(tip(0) + 3)}L${r1(x(0))} ${y(tip(0) + 2.5)}${X.stages.map((_, i) => `L${r1(x(i) + W)} ${y(tip(i) + 2.5)}`).join('')}H308V${y(tip(N - 1) + 8.5)}H${r1(x(N - 1))}L38 ${y(tip(0) + 9)}Z`);
const FRONT = both(y => `M47 ${y(hub(0) + 1)}L53 ${y(hub(0) + 1)}L59 ${y(tip(0) - 1)}L53 ${y(tip(0) - 1)}Z`), GX = r1(x(5) + 4), GY = 13, TX = 297;
/* line: the outline while it is a plan; built: what it looks like then */
const fill = (d, c, more = '') => `<path d="${d}" fill="var(${c})" stroke="var(--fun-sky)" stroke-width=".8"${more}/>`;
const PART = {
  watch: { line: DRUM, built: () => `${fill(DRUM, '--fun-case')}<path class="fun-turn" d="M${X0} ${CY - 8}H${r1(x(N - 1) + 14)}M${X0} ${CY + 7}H${r1(x(N - 1) + 14)}" stroke="var(--fun-sky-3)" stroke-width="2" stroke-dasharray="10 14"/>` },
  'm3.count': { line: VANE, built: () => fill(VANE, '--fun-vanes') },
  'm3.stage': { line: `M${GX - 12} ${GY}a12 12 0 1 1 24 0a12 12 0 1 1-24 0ZM${GX - 2} ${GY + 12}h4v12h-4Z`, built: () => `<path d="M${GX} ${GY + 11}V${GY + 25}" stroke="var(--fun-case)" stroke-width="4"/><circle cx="${GX}" cy="${GY}" r="10.500" fill="var(--fun-sky)" stroke="var(--fun-fuel)" stroke-width="3.500"/><path class="fun-needle" style="transform-origin:${GX}px ${GY}px" d="M${GX - 1.5} ${GY}L${GX} ${GY - 7.5}L${GX + 1.5} ${GY}Z" fill="var(--fun-text)"/>` },
  'm3.limit': { line: BLADE, built: () => fill(BLADE, '--fun-fan') },
  'm3.poly': { line: `M${TX - 4} 10a4 4 0 0 1 8 0V${CY - 34}H${TX - 4}Z`, built: () => `<path d="M${TX - 4} 9a4 4 0 0 1 8 0V${CY - 22}a5 5 0 1 1-8 0Z" fill="var(--fun-case)" stroke="var(--fun-sky)" stroke-width="1"/><path d="M${TX} 16V${CY - 20}" stroke="var(--fun-warn)" stroke-width="3.500" stroke-linecap="round"/><circle cx="${TX}" cy="${CY - 19}" r="3.500" fill="var(--fun-warn)"/>` },
  'm3.height': { line: CASE, built: () => fill(CASE, '--fun-comp') },
  'm3.derive': { line: `M324 14H376V52H324ZM346 52H354V160H346Z`, built: () => '<path d="M350 52V160" stroke="var(--fun-violet)" stroke-width="4"/><rect x="324" y="14" width="52" height="38" rx="5" fill="var(--fun-violet)" stroke="var(--fun-sky)" stroke-width="1.500"/><rect x="329" y="19" width="42" height="28" rx="2" fill="var(--fun-sky)"/><path d="M334 42H341V36H348V31H355V26H364" fill="none" stroke="var(--fun-fuel)" stroke-width="2.500" stroke-linejoin="round"/>' },
  design: { line: FRONT, built: () => `<g class="fun-vane">${fill(FRONT, '--fun-comb')}</g>${both(y => `<circle cx="${56}" cy="${y(tip(0) + 6)}" r="3" fill="var(--fun-comb)" stroke="var(--fun-sky)" stroke-width="1"/>`)}` }
};
const BACK = ['m3.derive', 'watch', 'm3.count', 'm3.limit', 'm3.height', 'm3.stage', 'm3.poly', 'design'];   // back to front
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? `ESN 011 is running. Its high-pressure compressor is complete: the drum with ${N} rows of moving blades and ${N} rows of still vanes, the casing, the front vanes, the pressure gauge, the thermometer and the control computer.` : `ESN 011’s high-pressure compressor. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the engine.`;
  const parts = [...BACK.filter(k => !on(k)), ...BACK.filter(on)].map(k => on(k) ? `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${PART[k].built(id)}</g>` : `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${PART[k].line}"/>`).join('');
  return `<svg class="fun-pic${all ? ' fun-runs' : ''}" viewBox="${small ? '22 0 362 124' : '0 0 474 308'}" role="img" aria-label="${label}">${small ? '' : `<g transform="translate(${EX} ${EY}) scale(${S})">${JF.engine(id, all)}</g>`}${parts}</svg>`;
}

JF.missions({ unit: 'm3', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build ESN 011’s compressor', 'Eight missions. Each one you finish builds a part. With all eight, the engine runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the engine runs.' : 'Every mission you finish builds one more.'],
    all: ['ESN 011 is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['ESN 011 is running', 'Every part of it stands on something you can do.'],
    done: 'ESN 011 is running!' } });

/* three right answers finish a skill's mission: three types, easy to harder, and not first the one the Watch has just done.
     count  a booster; a number that is not needed; the blade speed worked out first
     stage  two temperatures from a test rig; a last stage; one stage's share of the whole work
     limit  a booster; a power station's compressor; the loading worked out first
     poly   the rise; the exit temperature; the work
     height a first stage; a last stage, in millimetres; the density worked out first
     derive a count turned round; a height; a pressure ratio */
JF.short({ order: { 'm3.count': [1, 3, 4], 'm3.stage': [3, 1, 4], 'm3.limit': [1, 2, 3], 'm3.poly': [0, 3, 4], 'm3.height': [0, 1, 3], 'm3.derive': ['count', 'height', 'pressure'] } });
})();
