/* m4 · the lesson as seven missions (kit/fun/missions.js, kit/fun/short.js): the learner is ESN 011's surge guard. Each mission builds a part around its
   high-pressure compressor, in the order of Practise: compressor, inlet probe, margin gauge, turbine nozzles, fuel valve, engine computer, bleed valve.
   What a part does is what its skill does: the probe measures the air that is corrected; the gauge shows the way left to surge; the choked nozzles set the
   working line; the fuel valve decides how hot the gas gets; the computer holds the rules in letters; the bleed valve is the design task's.
   A drawing to show the parts, not to scale. */
(function () {
'use strict';
const JF = window.JetFun, r1 = v => +v.toFixed(1);
const M = [
  { key: 'watch', where: 'watch', part: 'compressor', c: '--fun-comp', name: 'Full power, now!', can: 'You know why the fuel may not jump.', icon: 'M3 5L21 9V15L3 19ZM8 6.500V17.500M13 7.500V16.500' },
  { key: 'm4.corr', where: 'practise', part: 'inlet probe', c: '--fun-fan', name: 'Any day, one map', can: 'You can turn today’s air flow into a standard day’s.', icon: 'M4 8H14V12H4ZM14 10H20M8 12V20M5 20H11' },
  { key: 'm4.margin', where: 'practise', part: 'margin gauge', c: '--fun-fuel', name: 'How far to the edge?', can: 'You can find a surge margin.', icon: 'M4 11A8 8 0 1 1 20 11A8 8 0 1 1 4 11M12 11L16 7M12 19V22' },
  { key: 'm4.line', where: 'practise', part: 'turbine nozzles', c: '--fun-vanes', name: 'Follow the line', can: 'You can find the pressure ratio at another thrust.', icon: 'M5 4Q12 8 10 20M11 4Q18 8 16 20' },
  { key: 'm4.fuel', where: 'practise', part: 'fuel valve', c: '--fun-comb', name: 'How hot is too hot?', can: 'You can find the gas temperature that brings surge.', icon: 'M4 14H9L12 9L15 14H20V18H4ZM12 9V4M9 4H15' },
  { key: 'm4.derive', where: 'practise', part: 'engine computer', c: '--fun-violet', name: 'Teach the computer', can: 'You can write the rules in letters.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 12L11 9L13 11L16 8' },
  { key: 'design', where: 'do', part: 'bleed valve', c: '--fun-warn', solid: true, name: 'Without the bang', can: 'You can start a worn engine, quickly and safely.', icon: 'M4 18H20M9 18V10H15V18M12 10V3M9 6L12 3L15 6' }
];

/* ---- the picture: the core above, from the side, top and bottom cut open; the engine below it ---- */
const EX = 201, EY = 212, S = .9, CY = 70, both = f => [-1, 1].map(s => f(r => r1(CY + s * r))).join('');
const NR = 6, x = i => 74 + i * 19, hub = i => 12 + i * 2.2, tip = i => 38 - i * 2.4;
const DRUM = `M30 ${CY - 4}H58L68 ${CY - 11}L${x(NR - 1) + 14} ${CY - 23}V${CY - 4}H318V${CY + 4}H${x(NR - 1) + 14}V${CY + 23}L68 ${CY + 11}L58 ${CY + 4}H30Z`;
const ROWS = both(y => Array.from({ length: NR }, (_, i) => `M${x(i)} ${y(hub(i))}h8V${y(tip(i))}h-8Z`).join('')), CASE = both(y => `M56 ${y(41)}L${x(NR - 1) + 12} ${y(28.5)}V${y(33)}L56 ${y(46)}Z`);
const PROBE = `M42 ${CY - 44}h7v26h-16v-7h9Z`, NOZ = both(y => `M262 ${y(17)}Q274 ${y(24)} 270 ${y(39)}h8Q283 ${y(24)} 270 ${y(17)}Z`), BURN = both(y => `M200 ${y(20)}Q206 ${y(42)} 226 ${y(42)}H250L258 ${y(38)}V${y(17)}H206Z`);
const FUEL = `M224 ${CY - 42}V20H214V10H238V20H230V${CY - 42}Z`, GX = 112, GY = 15, BLEED = `M184 ${CY - 33}V22H178L188 8L198 22H192V${CY - 33}Z`;
const fill = (d, c, more = '') => `<path d="${d}" fill="var(${c})" stroke="var(--fun-sky)" stroke-width=".8"${more}/>`;
const PART = {
  watch: { line: DRUM + ROWS, built: () => `${fill(DRUM, '--fun-case')}${fill(CASE, '--fun-case')}${fill(ROWS, '--fun-comp')}<path class="fun-turn" d="M70 ${CY - 7}H176M70 ${CY + 7}H176" stroke="var(--fun-sky-3)" stroke-width="2" stroke-dasharray="10 14"/>` },
  'm4.corr': { line: PROBE, built: () => fill(PROBE, '--fun-fan') },
  'm4.margin': { line: `M${GX - 12} ${GY}a12 12 0 1 1 24 0a12 12 0 1 1-24 0Z`, built: () => `<path d="M${GX} ${GY + 11}V${CY - 38}" stroke="var(--fun-case)" stroke-width="4"/><circle cx="${GX}" cy="${GY}" r="10.500" fill="var(--fun-sky)" stroke="var(--fun-fuel)" stroke-width="3.500"/><path class="fun-needle" style="transform-origin:${GX}px ${GY}px" d="M${GX - 1.5} ${GY}L${GX} ${GY - 7.5}L${GX + 1.5} ${GY}Z" fill="var(--fun-text)"/>` },
  'm4.line': { line: NOZ, built: () => fill(NOZ, '--fun-vanes') },
  'm4.fuel': { line: FUEL + BURN, built: () => `${fill(BURN, '--fun-comb', ' fill-opacity=".55"')}${fill(FUEL, '--fun-comb')}` },
  'm4.derive': { line: 'M324 14H376V52H324ZM346 52H354V160H346Z', built: () => '<path d="M350 52V160" stroke="var(--fun-violet)" stroke-width="4"/><rect x="324" y="14" width="52" height="38" rx="5" fill="var(--fun-violet)" stroke="var(--fun-sky)" stroke-width="1.500"/><rect x="329" y="19" width="42" height="28" rx="2" fill="var(--fun-sky)"/><path d="M334 42L366 26" stroke="var(--fun-text)" stroke-width="2" stroke-dasharray="3 3"/><path d="M334 45Q352 42 364 34" fill="none" stroke="var(--fun-fuel)" stroke-width="2.500"/>' },
  design: { line: BLEED, built: () => fill(BLEED, '--fun-warn') }
};
const BACK = ['m4.derive', 'watch', 'm4.fuel', 'm4.line', 'm4.corr', 'm4.margin', 'design'];   // back to front
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'ESN 011 is running, and its surge guard is complete: the compressor, the inlet probe, the margin gauge, the turbine nozzles, the fuel valve, the engine computer and the bleed valve.' : `ESN 011’s high-pressure compressor and what guards it from surge. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the engine.`;
  const parts = [...BACK.filter(k => !on(k)), ...BACK.filter(on)].map(k => on(k) ? `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${PART[k].built(id)}</g>` : `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${PART[k].line}"/>`).join('');
  return `<svg class="fun-pic${all ? ' fun-runs' : ''}" viewBox="${small ? '22 0 362 124' : '0 0 474 308'}" role="img" aria-label="${label}">${small ? '' : `<g transform="translate(${EX} ${EY}) scale(${S})">${JF.engine(id, all)}</g>`}${parts}</svg>`;
}

JF.missions({ unit: 'm4', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build ESN 011’s surge guard', 'Seven missions. Each one you finish builds a part. With all seven, the engine runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the engine runs.' : 'Every mission you finish builds one more.'],
    all: ['ESN 011 is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['ESN 011 is running', 'Every part of its guard stands on something you can do.'],
    done: 'ESN 011 is running!' } });

/* three right answers finish a skill's mission: three types, easy to harder, and not first the one the Watch has just done.
     corr   a fan; the shaft speed; from the map back to today
     margin a turbocharger; from two probes; the highest pressure ratio a margin allows
     line   two given ratios; ratios worked out first; a measured flow corrected first
     fuel   a number that is not needed; how much hotter; with bleed
     derive a margin turned round; the choked nozzles; surge */
JF.short({ order: { 'm4.corr': [1, 2, 4], 'm4.margin': [4, 1, 2], 'm4.line': [0, 1, 2], 'm4.fuel': [3, 2, 1], 'm4.derive': ['margin', 'choked', 'surge'] } });
})();
