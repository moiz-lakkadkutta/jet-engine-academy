/* t2 · the lesson as eight missions (kit/fun/missions.js, kit/fun/short.js). Together they build the machine of this lesson's own Do: a second engine that
   lives on the hot exhaust of the first. What a part does is what its skill does: the gauges read a gas before and after, the turbine is the machine you compare
   with a perfect one, in the boiler heat crosses from hot to cold, the cooler gives away the heat that must leave, the generator has what is left as work, the pump
   sends the water round again, and the thermostat holds the temperature the Do chooses. With all eight the lights of a small town come on.
   ESN 011's twin on the ground stands in front. A drawing to show the parts, not to scale. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'exhaust duct', c: '--fun-case', name: 'Why can’t we keep it all?', can: 'You know why some heat must always leave.', icon: 'M3 5H13Q20 5 20 12V21M3 13H10Q12 13 12 15V21M12 21H20' },
  { key: 't2.ds', where: 'practise', part: 'gauges', c: '--fun-meter', name: 'What do the dials tell you?', can: 'You can find how much a gas’s entropy changes.', icon: 'M4 16A8.500 8.500 0 1 1 20 16ZM12 15L16 9M12 19V22' },
  { key: 't2.perfect', where: 'practise', part: 'turbine', c: '--fun-turb', name: 'How good could it be?', can: 'You can say how warm the gas leaves a perfect machine.', icon: 'M5 9V15M10 7V17M15 5V19M20 3V21M3 12H22' },
  { key: 't2.heat', where: 'practise', part: 'boiler', c: '--fun-tail', name: 'What does a leak make?', can: 'You can find the entropy made when heat flows to the cold.', icon: 'M5 3H19V21H5ZM9 7H15Q17 9.500 15 12H9Q7 14.500 9 17H15' },
  { key: 't2.ceiling', where: 'practise', part: 'cooler', c: '--fun-fan', name: 'Can the inventor be right?', can: 'You can find the most work any heat engine can give.', icon: 'M3 7H21V17H3ZM6 12Q8 8.500 10 12T14 12T18 12' },
  { key: 't2.lost', where: 'practise', part: 'generator', c: '--fun-violet', name: 'What is gone for good?', can: 'You can find the work a machine loses for good.', icon: 'M6 6H18V18H6ZM2 12H6M13 8L10 12.500H14L11 16' },
  { key: 't2.derive', where: 'practise', part: 'pump', c: '--fun-vanes', name: 'Turn the formula round', can: 'You can rearrange the second-law formulas.', icon: 'M12 4A8 8 0 1 1 4 12M4 12L1.500 9M4 12L7 9.500M9 12H15M12 9V15' },
  { key: 'design', where: 'do', part: 'thermostat', c: '--fun-paper', name: 'Win back the exhaust', can: 'You can choose the boiler that wins the most work.', icon: 'M10 13.500V5A2 2 0 0 1 14 5V13.500A4 4 0 1 1 10 13.500ZM17 6H21M17 10H20' }
];

/* ---- the picture: the first engine above, blowing its hot gas through the duct into the boiler; below, from right to left, the second engine's round of steam
   and water: boiler, turbine, cooler, pump. The generator sits on the turbine's shaft, and its wire goes to the town ---- */
const S = .8, EX = 62, EY = 80;
const disc = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`;
const SHAPE = {
  watch: 'M300 56L340 46H384Q440 46 440 104V170H368V130Q368 114 352 114H340L300 104Z',
  't2.heat': 'M356 174H452V282H356Z',
  't2.perfect': 'M326 196L272 174V234L326 212Z',
  't2.ds': disc(340, 174, 12) + disc(250, 246, 12),
  't2.ceiling': 'M270 252H304V288H190V262H270Z',
  't2.lost': 'M184 184Q184 178 190 178H240Q246 178 246 184V224Q246 230 240 230H190Q184 230 184 224Z',
  't2.derive': disc(329, 268, 14),
  design: disc(404, 200, 17)
};
const base = (k, c) => `<path d="${SHAPE[k]}" fill="var(${c})" stroke="var(--fun-sky)" stroke-width="1.2" stroke-linejoin="round"/>`;
const line = (d, c, w = 2.5, o = '') => `<path d="${d}" fill="none" stroke="var(${c})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o}/>`;
const dial = (x, y, a) => `<circle cx="${x}" cy="${y}" r="8" fill="var(--fun-sky)"/><path d="M${x} ${y}l${a}" stroke="var(--fun-meter)" stroke-width="2.4" stroke-linecap="round"/>`;
const BUILT = {
  watch: () => base('watch', '--fun-case') + line('M318 80H384Q404 80 404 104V160', '--temp-3', 7, ' opacity=".85"') + line('M318 80H384Q404 80 404 104V160', '--fun-paper', 1.6, ' stroke-dasharray="7 9" class="t2-loop"'),
  't2.heat': () => base('t2.heat', '--fun-tail') + line('M366 226H434Q442 226 442 235T434 244H374Q366 244 366 253T374 262H442', '--fun-sky', 4),
  't2.perfect': () => `<g class="t2-spin">${base('t2.perfect', '--fun-turb')}${line('M284 184V224M297 189V219M310 194V214', '--fun-sky', 3)}</g>`,
  't2.ds': () => base('t2.ds', '--fun-meter') + dial(340, 174, '4-5') + dial(250, 246, '-5-4'),
  't2.ceiling': () => base('t2.ceiling', '--fun-fan') + line('M200 276Q208 268 216 276T232 276T248 276T264 276T280 276T296 276', '--fun-sky', 3),
  't2.lost': () => base('t2.lost', '--fun-violet') + `<path d="M219 184L204 207H215L210 225L227 200H216Z" fill="var(--fun-sky)"/>`,
  't2.derive': () => base('t2.derive', '--fun-vanes') + `<g class="t2-spin">${line('M329 259V277M320 268H338', '--fun-sky', 3)}</g>`,
  design: () => base('design', '--fun-paper') + `<circle cx="404" cy="200" r="12.500" fill="var(--fun-sky)"/>${line('M404 200L411 192', '--fun-go', 3)}`
};
const BACK = ['watch', 't2.heat', 't2.perfect', 't2.ceiling', 't2.lost', 't2.derive', 't2.ds', 'design'];   // back to front
/* always there: the pipes, the shaft, the way out of the boiler, the town */
const PIPES = 'M356 204H326M285 230V252M304 270H315M343 268H356M246 204H272M340 186V204M262 246H285';
const TOWN = 'M4 288V236L22 222L40 236V248H52V214H78V248H86V228L104 214L122 228V288Z', LAMPS = [[14, 244], [26, 244], [14, 262], [26, 262], [57, 222], [68, 222], [57, 238], [68, 238], [57, 254], [68, 254], [96, 238], [108, 238], [96, 256], [108, 256]];
const town = `<path class="fun-bp fun-far" style="opacity:.75" d="${TOWN}"/>${LAMPS.map(([x, y]) => `<rect class="t2-lamp" x="${x}" y="${y}" width="7" height="9"/>`).join('')}<path class="t2-wire" d="M184 194Q160 206 144 196V288M144 196Q110 212 78 214M136 202H152"/>`;
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'The second engine is running on the hot exhaust of ESN 011’s twin on the ground. Steam goes round from the boiler through the turbine, the cooler and the pump, and the lights of a small town are on.' : `A second engine that will run on hot exhaust. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}. In the town the lights are off.`;
  const parts = [...BACK.filter(k => !on(k)), ...BACK.filter(on)].map(k => on(k) ? `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${BUILT[k]()}</g>` : `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${SHAPE[k]}"/>`).join('');
  return `<svg class="fun-pic${all ? ' fun-runs' : ''}" viewBox="${small ? '176 162 284 132' : '-8 -4 482 298'}" role="img" aria-label="${label}">${small ? '' : `<g transform="translate(${EX} ${EY}) scale(${S})">${JF.engine(id, all)}</g>${town}`}<path class="fun-bp fun-far" style="opacity:.8" d="${PIPES}M452 254H468"/>${parts}</svg>`;
}

JF.missions({ unit: 't2', list: M, picture,
  words: {
    none: ['Build an engine that lives on hot exhaust', 'Eight missions. Each one you finish builds a part. With all eight, the lights in the town come on.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the lights come on.' : 'Every mission you finish builds one more.'],
    all: ['The lights are on', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['The lights are on', 'Every part of it stands on something you can do.'],
    done: 'The lights are on!' } });

/* three right answers finish a skill's mission: three types, easy to harder, and not first the one the Watch has just done.
     ds       a valve, where only the pressure changes; a cooler, where only the temperature does; a compressor, where both do
     perfect  a compressor; a turbine, where the gas cools; a turbocharger, in °C
     heat     a house wall, in W; an oil cooler, in kW; a steam pipe, in °C
     ceiling  a steam power station; hot water from the ground, in percent; an inventor's claim
     lost     a compressor, from its entropy; a valve, from its pressures; a heat exchanger, from its temperatures
     derive   one step; a gain minus a loss; an ln to undo */
JF.short({ order: { 't2.ds': [2, 3, 0], 't2.perfect': [0, 2, 1], 't2.heat': [0, 2, 3], 't2.ceiling': [1, 2, 4], 't2.lost': [0, 1, 2], 't2.derive': [7, 2, 1] } });
})();
