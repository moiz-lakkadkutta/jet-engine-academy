/* t5 · the lesson as seven missions (kit/fun/missions.js, kit/fun/short.js). Together they fit out ESN 011's test stand, and with all seven the reverser runs.
   The engine's outline and metal are the kit's (JetFun.engine). It looks to the left, so its jets leave to the right, and turned air leaves up and down, partly to the left. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'dashed line', c: '--fun-go', name: 'Draw the line', can: 'You know that only what crosses the line counts.', icon: 'M4 5H8M11 5H15M18 5H20V8M20 11V15M20 18V19H16M13 19H9M6 19H4V16M4 13V9' },
  { key: 't5.mass', where: 'practise', part: 'fuel pipe', c: '--fun-fuel', solid: true, name: 'Count every kilogram', can: 'You can balance what goes in and what comes out.', icon: 'M9 3H15V12L18 15V21H6V15L9 12Z' },
  { key: 't5.turn', where: 'practise', part: 'reverser vanes', c: '--fun-fan', name: 'Turn the stream', can: 'You can find the push from a stream that is turned.', icon: 'M3 18H9Q17 18 17 9V4M12 8L17 3L22 8' },
  { key: 't5.bolts', where: 'practise', part: 'nozzle', c: '--fun-plane', solid: true, name: 'Hold on to the nozzle', can: 'You can find what the bolts of a nozzle must hold.', icon: 'M3 5L20 9V15L3 19Z' },
  { key: 't5.energy', where: 'practise', part: 'thermometer', c: '--fun-comb', name: 'Follow the heat', can: 'You can find how much a stream warms.', icon: 'M10 4A2 2 0 0 1 14 4V13A4.500 4.500 0 1 1 10 13ZM12 8V16' },
  { key: 't5.derive', where: 'practise', part: 'stand computer', c: '--fun-violet', name: 'Write the rules yourself', can: 'You can turn these formulas round and build new ones.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 9H16M8 12.500H13' },
  { key: 'design', where: 'do', part: 'push meter', c: '--fun-tail', name: 'Pull back, but not too far', can: 'You can find the smallest turn that pulls hard enough.', icon: 'M4 17A9 9 0 1 1 20 17ZM12 14L7 9M7 13H8M12 8V9' }
];

/* ---- the picture ---- */
const AT = 'translate(142 124) scale(.72)', sky = 'var(--fun-sky)', edge = `stroke="${sky}" stroke-width="1.500" stroke-linejoin="round"`;
const both = f => f(1) + f(-1), Y = (s, y) => +(124 + s * y).toFixed(1);   // above and below the axis, y = 124
const BOX = 'M70 38H382V210H70Z', PIPE = 'M249 4H261V104H249Z', VANES = both(s => `M186 ${Y(s, 50)}H232V${Y(s, 72)}H186Z`), NOZ = 'M272 85L324 99V149L272 163Z', THERM = 'M414 84A8 8 0 0 1 430 84V144A15 15 0 1 1 414 144Z', PC = 'M10 172H58V206H10ZM28 206H40V222H50V228H18V222H28Z', DIAL = 'M8 98A25 25 0 1 1 58 98A25 25 0 1 1 8 98Z';
const PART = {
  watch: { line: BOX, built: () => `<path d="${BOX}" fill="none" stroke="var(--fun-go)" stroke-width="4" stroke-dasharray="15 9"/>` },
  't5.bolts': { line: NOZ, built: () => `<path d="${NOZ}" fill="var(--fun-plane)" ${edge}/><path d="M280 88V160" stroke="${sky}" stroke-width="3" stroke-dasharray="4 5"/>` },
  't5.turn': { line: VANES, built: () => both(s => `<path d="M186 ${Y(s, 50)}H232V${Y(s, 72)}H186Z" fill="${sky}"/>${[194, 206, 218, 230].map(x => `<path d="M${x} ${Y(s, 51)}Q${x + 1} ${Y(s, 64)} ${x - 9} ${Y(s, 72)}" fill="none" stroke="var(--fun-fan)" stroke-width="4.500" stroke-linecap="round"/>`).join('')}`) },
  't5.mass': { line: PIPE, built: () => `<path d="${PIPE}" fill="var(--fun-fuel)" ${edge}/><path class="t5-flow" d="M255 6V102" stroke="var(--fun-paper)" stroke-width="3" stroke-dasharray="4 9"/>` },
  't5.energy': { line: THERM, built: () => `<path d="${THERM}" fill="${sky}" stroke="var(--fun-comb)" stroke-width="4"/><circle cx="422" cy="156" r="9.500" fill="var(--fun-comb)"/><path d="M422 156V108" stroke="var(--fun-comb)" stroke-width="7" stroke-linecap="round"/>` },
  't5.derive': { line: PC, built: () => `<path d="${PC}" fill="var(--fun-violet)" ${edge}/><path d="M15 177H53V201H15Z" fill="${sky}"/><path d="M20 184H40M20 191H48M20 197H34" stroke="var(--fun-violet)" stroke-width="3"/>` },
  design: { line: DIAL, built: (id, all) => `<path d="${DIAL}" fill="${sky}" stroke="var(--fun-tail)" stroke-width="5"/><path d="M16 98H20M33 81V85M50 98H46" stroke="var(--fun-text)" stroke-width="2.500"/><path d="M33 98L${all ? '47 88' : '33 84'}" stroke="var(--fun-text)" stroke-width="4" stroke-linecap="round"/>` }
};
const BACK = Object.keys(PART);   // back to front
const stand = '<path class="fun-bp fun-far" d="M96 210V240M356 210V240M80 240H372"/>';
/* the turned fan air: up and down, and partly forwards */
const turned = both(s => [190, 206, 222].map((x, i) => `<path class="t5-air" style="--i:${i}" d="M${x} ${Y(s, 76)}L${x - 30} ${Y(s, 112)}" fill="none" stroke="var(--fun-fan)" stroke-width="5" stroke-linecap="round" stroke-dasharray="12 10"/>`).join(''));
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'ESN 011 runs on its test stand. The vanes turn its fan air up and down, and the push meter shows that it pulls backwards.' : `ESN 011 on its test stand. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the engine.`;
  const flat = k => { const c = `var(${of(k).c})`, ring = k === 'watch' || k === 'design'; return `<path d="${PART[k].line}" fill="${ring ? 'none' : c}" stroke="${ring ? c : sky}" stroke-width="${ring ? 9 : 3}"/>`; };
  const part = k => !on(k) ? `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${PART[k].line}"/>` : `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${small ? flat(k) : PART[k].built(id, all)}</g>`;
  return `<svg class="fun-pic${all ? ' fun-flies' : ''}" viewBox="${small ? '0 0 440 246' : '0 0 480 248'}" role="img" aria-label="${label}">${stand}${part('watch')}<g transform="${AT}">${JF.engine(id, all && !small)}</g>${BACK.slice(1).map(part).join('')}${all && !small ? turned : ''}</svg>`;
}

JF.missions({ unit: 't5', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Get the test stand ready', 'Seven missions. Each one you finish fits a part. With all seven, the reverser runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the reverser runs.' : 'Every mission you finish fits one more.'],
    all: ['The reverser runs', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['The reverser runs', 'Every part of it stands on something you can do.'],
    done: 'The reverser runs!' } });

/* three right answers finish a mission: three types, easy to harder.
     mass: round pipe, bleed air, heated duct (the wrong belief). turn: bucket, plate with a number it does not need, reverser. bolts: hose nozzle, bend, cone.
     energy: mixing, burner in a duct, engine on the stand. derive: speed from the kilograms, the push from the angle, the nozzle */
JF.short({ order: { 't5.mass': [0, 1, 3], 't5.turn': [0, 1, 4], 't5.bolts': [0, 1, 2], 't5.energy': [0, 1, 2], 't5.derive': [0, 2, 5] } });
})();
