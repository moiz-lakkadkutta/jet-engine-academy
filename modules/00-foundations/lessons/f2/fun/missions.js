/* f2 · the lesson as eight missions (kit/fun/missions.js, kit/fun/short.js). Each builds a part of ESN 011's fuel system, in the order the fuel
   takes: tank, gauge, line, valve, pump, fuel control, flow meter, nozzles. With all eight the engine, a blueprint until then, runs.
   What a part does is what its skill does: two readings of a gauge give a rate, a flow meter shows the rate at one moment, a valve opens at one
   time and shuts at another, a pump chains the engine's turning to a flow. A drawing to show the parts, not to scale. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'fuel tank', c: '--fun-fuel', solid: true, name: 'Read the two dials', can: 'You know how a tank dial and a flow dial fit together.', icon: 'M4 7Q4 5 6 5L18 4Q20 4 20 6V18Q20 20 18 20H6Q4 20 4 18Z' },
  { key: 'f2.rate', where: 'practise', part: 'fuel gauge', c: '--fun-paper', name: 'How fast is it drinking?', can: 'You can get a rate from two readings.', icon: 'M5.500 18.500A9 9 0 1 1 18.500 18.500M12 12L16.500 7.500M12 5.500V6M5.500 12H6M18 12H18.500' },
  { key: 'f2.slope', where: 'practise', part: 'flow meter', c: '--fun-flow', name: 'Catch the flow right now', can: 'You can find the rate at one single moment.', icon: 'M3 12A9 9 0 1 1 21 12A9 9 0 1 1 3 12M8 12H16M13 9L16 12L13 15' },
  { key: 'f2.area', where: 'practise', part: 'fuel line', c: '--fun-comp', name: 'Add up every drop', can: 'You can add up a flow: it is an area.', icon: 'M3 6H13Q18 6 18 11V21M3 11H11Q13 11 13 13V21' },
  { key: 'f2.integ', where: 'practise', part: 'fuel valve', c: '--fun-warn', name: 'From this minute to that', can: 'You can add up a changing flow between two times.', icon: 'M3 9V20L12 14.500L21 20V9L12 14.500ZM12 14.500V5M8 4.500H16' },
  { key: 'f2.chain', where: 'practise', part: 'fuel pump', c: '--fun-fan', name: 'Two rates make a third', can: 'You can join two rates and let the units guide you.', icon: 'M12 4A8 8 0 1 0 20 12V4ZM12 12Q12 8 9 7.500M12 12Q8 13 8.500 16.500M12 12Q15 15 16.500 12.500' },
  { key: 'f2.derive', where: 'practise', part: 'fuel control', c: '--fun-violet', name: 'Teach the engine a formula', can: 'You can turn a formula into its slope, and back.', icon: 'M6 6H18V18H6ZM9 3V6M15 3V6M9 18V21M15 18V21M3 9H6M3 15H6M18 9H21M18 15H21M9 14Q12 14 12 11.500T15 9.500' },
  { key: 'design', where: 'do', part: 'fuel nozzles', c: '--fun-comb', solid: true, name: 'Bring them home', can: 'You can find the last safe minute to turn back.', icon: 'M12 3C15 8 18 10 18 14.500A6 6 0 0 1 6 14.500C6 12 8 11 9 8C10.500 9 11 10 11 11.500C12 9 12.500 6 12 3Z' }
];

/* ---- the picture: the tank and its row of parts above, the engine below; the fuel goes from left to right and down into the combustor ---- */
const EX = 201, EY = 194, S = .9, PIPE = 'M172 65H341V148H331V75H172Z';
const dial = (x, y, r, a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180, s = Math.sin(a), c = -Math.cos(a); return `M${(x + s * (r - 4)).toFixed(1)} ${(y + c * (r - 4)).toFixed(1)}L${(x + s * (r - 9)).toFixed(1)} ${(y + c * (r - 9)).toFixed(1)}`; }).join('');
const needle = (x, y, r, a) => `<path d="M${x - 2.5} ${y}L${x} ${y - r}L${x + 2.5} ${y}Z" transform="rotate(${a} ${x} ${y})" fill="var(--fun-text)"/><circle cx="${x}" cy="${y}" r="3.500" fill="var(--fun-text)"/>`;
const TANK = 'M12 28Q12 15 25 14L158 8Q172 8 172 22V74Q172 88 158 88H26Q12 88 12 74Z', DROP = s => `M${EX + 150 * S} ${EY + s * 58 * S}V${EY + s * 36 * S}`;
/* line: the outline while it is a plan; built: what it looks like then, g: its gradient */
const PART = {
  watch: { line: TANK, built: id => `<clipPath id="${id}t"><path d="${TANK}"/></clipPath><path d="${TANK}" fill="var(--fun-sky-2)"/><g clip-path="url(#${id}t)"><path d="M0 46Q22 41 46 46T92 46T138 46T184 46V96H0Z" fill="var(--fun-fuel)"/><path d="M0 46Q22 41 46 46T92 46T138 46T184 46V54H0Z" fill="var(--fun-paper)" opacity=".5"/><path d="M118 8V88M146 8V88" stroke="var(--fun-sky)" stroke-width="2" opacity=".35"/></g><path d="${TANK}" fill="none" stroke="var(--fun-case)" stroke-width="3.500"/>` },
  'f2.rate': { line: 'M30 50A27 27 0 1 1 84 50A27 27 0 1 1 30 50Z', built: () => `<circle cx="57" cy="50" r="27" fill="var(--fun-sky)" stroke="var(--fun-paper)" stroke-width="4"/><path d="${dial(57, 50, 27, -120, 120, 5)}" stroke="var(--fun-paper)" stroke-width="2.500"/>${needle(57, 50, 17, 0)}` },
  'f2.area': { line: PIPE, built: () => `<path d="${PIPE}" fill="var(--fun-comp)" stroke="var(--fun-sky)" stroke-width="1"/><path class="fun-run" d="M172 70H336V148" fill="none" stroke="var(--fun-fuel)" stroke-width="4"/>` },
  'f2.integ': { line: 'M188 54V86L206 74L224 86V54L208 65V46H216V41H196V46H204V65Z', built: () => '<path d="M206 70V44" stroke="var(--fun-case)" stroke-width="4"/><path d="M188 54V86L206 74L224 86V54L206 66Z" fill="var(--fun-warn)" stroke="var(--fun-sky)" stroke-width="1.500" stroke-linejoin="round"/><path d="M195 43H217" stroke="var(--fun-case)" stroke-width="6" stroke-linecap="round"/>' },
  'f2.chain': { line: 'M233 70A19 19 0 1 1 271 70A19 19 0 1 1 233 70Z', built: () => `<circle cx="252" cy="70" r="19" fill="var(--fun-fan)" stroke="var(--fun-sky)" stroke-width="1.500"/><circle cx="252" cy="70" r="14" fill="var(--fun-sky-2)"/><g class="fun-spin" style="transform-origin:252px 70px">${[0, 72, 144, 216, 288].map(a => `<path d="M252 70Q251 62 258 58.500" transform="rotate(${a} 252 70)" fill="none" stroke="var(--fun-case)" stroke-width="3.500" stroke-linecap="round"/>`).join('')}<circle cx="252" cy="70" r="3.500" fill="var(--fun-case)"/></g>` },
  'f2.derive': { line: 'M279 53H309V87H279Z', built: () => '<path d="M286 47V93M294 47V93M302 47V93" stroke="var(--fun-case)" stroke-width="2.500"/><rect x="279" y="53" width="30" height="34" rx="4" fill="var(--fun-violet)" stroke="var(--fun-sky)" stroke-width="1.500"/><rect x="283" y="58" width="22" height="16" rx="2" fill="var(--fun-sky)"/><path d="M285 71Q294 71 295 65T303 61" fill="none" stroke="var(--fun-flow)" stroke-width="2.200" stroke-linecap="round"/><path d="M285 80H291M296 80H302" stroke="var(--fun-sky)" stroke-width="2.500" stroke-linecap="round"/>' },
  'f2.slope': { line: 'M315 70A21 21 0 1 1 357 70A21 21 0 1 1 315 70Z', built: () => `<circle cx="336" cy="70" r="21" fill="var(--fun-sky)" stroke="var(--fun-flow)" stroke-width="4"/><path d="${dial(336, 70, 21, -120, 120, 7)}" stroke="var(--fun-flow)" stroke-width="2"/>${needle(336, 70, 13, 48)}` },
  design: { line: [-1, 1].map(s => `M${EX + 140 * S} ${EY + s * 40 * S}H${EX + 172 * S}V${EY + s * 14 * S}H${EX + 140 * S}Z`).join(''), built: () => [-1, 1].map(s => `<path d="${DROP(s)}" stroke="var(--fun-case)" stroke-width="4"/><path d="M${EX + 138 * S} ${EY + s * 25.5 * S - 7}L${EX + 150 * S} ${EY + s * 25.5 * S - 4}V${EY + s * 25.5 * S + 4}L${EX + 138 * S} ${EY + s * 25.5 * S + 7}Z" fill="var(--fun-case)"/><path class="fun-fire" d="M${EX + 150 * S} ${EY + s * 25.5 * S}Q${EX + 160 * S} ${EY + s * 25.5 * S - 13} ${EX + 188 * S} ${EY + s * 25.5 * S}Q${EX + 160 * S} ${EY + s * 25.5 * S + 13} ${EX + 150 * S} ${EY + s * 25.5 * S}Z" fill="var(--fun-comb)"/><path d="M${EX + 151 * S} ${EY + s * 25.5 * S}Q${EX + 158 * S} ${EY + s * 25.5 * S - 6} ${EX + 171 * S} ${EY + s * 25.5 * S}Q${EX + 158 * S} ${EY + s * 25.5 * S + 6} ${EX + 151 * S} ${EY + s * 25.5 * S}Z" fill="var(--fun-paper)"/>`).join('') }
};
const BACK = ['f2.area', 'watch', 'f2.rate', 'f2.integ', 'f2.chain', 'f2.derive', 'f2.slope', 'design'];   // back to front: every part sits on the line
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'ESN 011 is running. Fuel flows from the tank through the valve, the pump, the fuel control and the flow meter to the nozzles, and burns.' : `ESN 011’s fuel system. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the engine.`;
  const parts = [...BACK.filter(k => !on(k)), ...BACK.filter(on)].map(k => on(k) ? `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${PART[k].built(id)}</g>` : `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${PART[k].line}"/>`).join('');
  return `<svg class="fun-pic${all ? ' fun-runs' : ''}" viewBox="${small ? '6 2 358 92' : '0 0 474 290'}" role="img" aria-label="${label}">${small ? '' : `<g transform="translate(${EX} ${EY}) scale(${S})">${JF.engine(id, all)}</g>`}${parts}</svg>`;
}

JF.missions({ unit: 'f2', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build ESN 011’s fuel system', 'Eight missions. Each one you finish builds a part. With all eight, the engine runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the engine runs.' : 'Every mission you finish builds one more.'],
    all: ['ESN 011 is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['ESN 011 is running', 'Every part of it stands on something you can do.'],
    done: 'ESN 011 is running!' } });

/* three right answers finish a skill's mission: three types, easy to harder, and not first the one the Watch has just done.
     rate   oil in litres an hour; a rotor's rpm each second; fuel, with minutes to turn into seconds
     slope  a formula; a graph with its tangent; a formula again, with an average beside it that is not the answer
     area   two rectangles; a level part and a falling one, read from a graph; a triangle, for a rotor that runs down
     integ  one term in t; two terms; a term in t²
     chain  growth as metal warms; fuel for each kilometre; the air's cooling in a climb
     derive a slope; a total from 0; a total between two times */
JF.short({ order: { 'f2.rate': [2, 1, 0], 'f2.slope': [0, 3, 1], 'f2.area': [1, 3, 2], 'f2.integ': [1, 0, 3], 'f2.chain': [3, 0, 1], 'f2.derive': ['diff', 'int', 'between'] } });
})();
