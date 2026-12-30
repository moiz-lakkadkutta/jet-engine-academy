/* b1 · the lesson as seven missions (kit/fun/missions.js, kit/fun/short.js). Together they build ESN 011's combustor, and with all seven it lights.
   A side view, cut open: air comes from the left. Fuel is gold, air is blue, here and in fun/look.css. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'casing', c: '--fun-plane', name: 'Find the recipe for fire', can: 'You know what a fire needs, and why it can smoke.', icon: 'M3 8L8 4H17L21 8V16L17 20H8L3 16Z' },
  { key: 'b1.count', where: 'practise', part: 'fuel nozzle', c: '--fun-fuel', name: 'Count the atoms', can: 'You can count the oxygen that a fuel needs.', icon: 'M12 3Q19 11 19 15A7 6.500 0 0 1 5 15Q5 11 12 3Z' },
  { key: 'b1.weigh', where: 'practise', part: 'liner', c: '--fun-comb', name: 'Weigh the fire', can: 'You can find how many kilograms go in and come out.', icon: 'M12 4V20M6 20H18M4 8H20M4 8L2 14H7ZM20 8L17 14H22Z' },
  { key: 'b1.air', where: 'practise', part: 'swirler', c: '--fun-fan', name: 'Give it air', can: 'You can find the air for any fuel.', icon: 'M3 9H15A3 3 0 1 0 12 6M3 14H19A3 3 0 1 1 16 17' },
  { key: 'b1.phi', where: 'practise', part: 'air holes', c: '--fun-fan', name: 'Lean or rich?', can: 'You can tell what a flame has too much of.', icon: 'M4 12H20M12 5V19M5 9L4 12L5 15M19 9L20 12L19 15' },
  { key: 'b1.derive', where: 'practise', part: 'control unit', c: '--fun-violet', name: 'One recipe for all fuels', can: 'You can write the recipe as a formula and turn it round.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 9H16M8 12.500H13' },
  { key: 'design', where: 'do', part: 'igniter', c: '--fun-tail', name: 'Clear the smoke', can: 'You can give a flame its air at the right place.', icon: 'M13 2L5 14H11L10 22L19 9H13Z' }
];

/* ---- the picture ---- */
const CASE = 'M22 104L92 58H392L458 92V108L388 76H98L22 122ZM22 158L92 204H392L458 170V154L388 186H98L22 140Z', LINER = 'M150 108L172 92H372L440 112V120L370 100H176L158 112ZM150 154L172 170H372L440 150V142L370 162H176L158 150Z',
  NOZZLE = 'M112 4H124V118H146L156 126V136L146 144H112Z', SWIRL = 'M146 106H158V120H146ZM146 142H158V156H146Z', BOX = 'M196 10H262V44H196Z', PIPE = 'M196 27H124', PLUG = 'M196 58H208V76L206 104L202 112L198 104L196 76Z';
const HOLES = [214, 250, 300, 344], hole = x => `M${x} 92H${x + 12}V100H${x}ZM${x} 162H${x + 12}V170H${x}Z`, FIRE = 'M160 131C176 104 214 102 258 112C308 120 352 122 420 131C352 140 308 142 258 150C214 160 176 158 160 131Z', CORE = 'M164 131C182 116 214 116 250 124C274 128 292 129 312 131C292 133 274 134 250 138C214 146 182 146 164 131Z';
const mix = (c, k) => `color-mix(in srgb,var(${c}) ${k}%,var(--fun-sky))`, edge = 'stroke="var(--fun-sky)" stroke-width="1.200" stroke-linejoin="round"';
const shade = (id, c, ...k) => `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">${k.map((v, i) => `<stop offset="${i / (k.length - 1)}" style="stop-color:${mix(c, v)}"/>`).join('')}</linearGradient>`;
const PART = {
  watch: { line: CASE, built: id => `<defs>${shade(id + 'c', '--fun-plane', 96, 52, 82, 40)}</defs><path d="${CASE}" fill="url(#${id}c)" ${edge}/>` },
  'b1.weigh': { line: LINER, built: id => `<defs>${shade(id + 'l', '--fun-comb', 100, 62, 100, 56)}</defs><path d="${LINER}" fill="url(#${id}l)" ${edge}/>` },
  'b1.phi': { line: HOLES.map(hole).join(''), built: () => `<path d="${HOLES.map(hole).join('')}" fill="var(--fun-fan)" ${edge}/><path class="b1-jet" d="${HOLES.map(x => `M${x + 6} 80V116M${x + 6} 182V146`).join('')}" fill="none" stroke="var(--fun-fan)" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 6"/>` },
  'b1.count': { line: NOZZLE, built: id => `<defs>${shade(id + 'n', '--fun-fuel', 100, 66)}</defs><path d="${NOZZLE}" fill="url(#${id}n)" ${edge}/><path class="b1-flow" d="M118 8V131H150" fill="none" stroke="var(--fun-paper)" stroke-width="2" stroke-dasharray="3 7"/>` },
  'b1.air': { line: SWIRL, built: () => `<path d="${SWIRL}" fill="var(--fun-fan)" ${edge}/><path d="M148 118L156 108M148 154L156 144" stroke="var(--fun-sky)" stroke-width="2"/>` },
  'b1.derive': { line: BOX + PIPE, built: () => `<path d="${PIPE}" stroke="var(--fun-violet)" stroke-width="4"/><path d="${BOX}" fill="var(--fun-violet)" ${edge}/><path d="M202 16H256V38H202Z" fill="var(--fun-sky)"/><path d="M207 23H238M207 31H250" stroke="var(--fun-violet)" stroke-width="3"/>` },
  design: { line: PLUG, built: () => `<path d="${PLUG}" fill="var(--fun-tail)" ${edge}/><path class="b1-spark" d="M202 112L196 119H204L199 127" fill="none" stroke="var(--fun-paper)" stroke-width="2.200" stroke-linejoin="round"/>` }
};
const BACK = Object.keys(PART);   // the parts stand back to front
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'ESN 011’s combustor is burning: fuel comes in through the nozzle, air through the swirler and the holes in the liner, and a clear flame fills it. No smoke comes out.' : `ESN 011’s combustor, cut open. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}.`;
  const flat = k => `<path d="${PART[k].line}" fill="var(${of(k).c})" stroke="var(--fun-sky)" stroke-width="3"/>`;   // 30 px high: a built part is its shape in its colour
  const part = k => !on(k) ? `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${PART[k].line}"/>` : `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${small ? flat(k) : PART[k].built(id)}</g>`;
  const fire = all ? `<defs><radialGradient id="${id}f" cx=".2" r=".9"><stop style="stop-color:var(--fun-paper)"/><stop offset=".45" style="stop-color:var(--fun-fuel)"/><stop offset="1" style="stop-color:var(--fun-comb)"/></radialGradient></defs><path class="b1-fire" d="${FIRE}" fill="url(#${id}f)"/><path class="b1-fire b1-core" d="${CORE}" fill="var(--fun-fan)" opacity=".55"/>` : '';
  return `<svg class="fun-pic${all ? ' fun-flies' : ''}" viewBox="${small ? '10 0 456 216' : '0 0 480 216'}" role="img" aria-label="${label}">${fire}${BACK.map(part).join('')}</svg>`;
}

JF.missions({ unit: 'b1', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build ESN 011’s combustor', 'Seven missions. Each one you finish builds a part.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and it lights.' : 'Every mission you finish builds one more.'],
    all: ['The combustor is burning', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['The combustor is burning', 'Every part of it stands on something you can do.'],
    done: 'The combustor is burning!' } });

/* three right answers finish a mission: three types, easy to harder (places in the lists of skills.js).
     count: water, oxygen, oxygen left. weigh: oxygen from the sum, CO₂, fuel from CO₂. air: each second, most fuel, from the atoms.
     phi: oxygen left (lean), a rich flame, with cooling air. derive: fuel for a φ, CO₂ of any fuel, φ of the front */
JF.short({ order: { 'b1.count': [1, 7, 3], 'b1.weigh': [1, 5, 2], 'b1.air': [1, 2, 7], 'b1.phi': [1, 3, 2], 'b1.derive': [1, 3, 8] } });
})();
