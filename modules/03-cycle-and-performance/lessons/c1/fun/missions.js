/* c1 · the lesson as seven missions (kit/fun/missions.js, kit/fun/short.js). Together they hang ESN 011 on its wing: the pylon, which feels the
   push; the core nozzle, which throws; the intake, which swallows; the fan with its second jet; the bypass nozzle, where the air leaves squeezed;
   the thrust computer, which has the equation; the wing, which the push carries. With all seven the engine flies. The engine's outline, its
   metal and its air are the kit's (JetFun.engine, JetPics.engineCut); pylon and wing have the shapes of the lesson's opening picture (pics/hook.js).
   Orange is what the engine throws, blue what it swallows, here and in fun/look.css. A drawing to show the parts, not to scale. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'pylon', c: '--fun-case', solid: true, name: 'Find the missing push', can: 'You know what takes most of the push away.', icon: 'M3 5H21L15 19H9Q8 12 3 5Z' },
  { key: 'c1.net', where: 'practise', part: 'core nozzle', c: '--fun-comb', solid: true, name: 'Throw it out of the back', can: 'You can find the push of a single jet.', icon: 'M4 5L13 8V10L20 12L13 14V16L4 19Z' },
  { key: 'c1.ram', where: 'practise', part: 'intake', c: '--fun-fan', name: 'Pay for the air', can: 'You can work out what swallowing air costs.', icon: 'M20 4Q8 4 6 7Q9 9 20 9M20 20Q8 20 6 17Q9 15 20 15M2 12H12M9 9.500L12 12L9 14.500' },
  { key: 'c1.two', where: 'practise', part: 'fan', c: '--fun-comp', name: 'Two jets at once', can: 'You can add up an engine with two jets.', icon: 'M12 12Q10 6 14 3M12 12Q17 9 20.500 12M12 12Q15 17 12 21M12 12Q7 15 3.500 12M12 12Q7 8 8 4M12 10.500A1.500 1.500 0 1 0 12 13.500A1.500 1.500 0 1 0 12 10.500' },
  { key: 'c1.pres', where: 'practise', part: 'bypass nozzle', c: '--fun-vanes', name: 'The last squeeze', can: 'You can count the push of air that leaves squeezed.', icon: 'M4 4L15 8M4 20L15 16M18 9L21 6M18 15L21 18M8 12H20' },
  { key: 'c1.derive', where: 'practise', part: 'thrust computer', c: '--fun-violet', name: 'Turn the equation round', can: 'You can turn the thrust equation round, and add to it.', icon: 'M4 4H20V20H4ZM8 9H16M8 13H11M13 13H16M8 16.500H11M13 16.500H16' },
  { key: 'design', where: 'do', part: 'wing', c: '--fun-plane', solid: true, name: 'Throw it gently', can: 'You can find the gentlest jet that does the job.', icon: 'M2 12Q3 8 9 8Q16 8 22 11V13Q14 14 7 14Q2 14 2 12Z' }
];

/* ---- the picture, in the engine drawing's own coordinates: it flies to the left ---- */
const BOTH = (d, attr) => `<path d="${d}" ${attr}/><path d="${d}" transform="scale(1 -1)" ${attr}/>`;
const LIP = 'M14-97C-30-97-62-88-62-79Q-60-73-32-75Q-14-76 14-84Z', RING = 'M106-94.5L172-78.5L130-80.5H106Z', WALL = 'M104-96L176-79V-75H104Z',
  CORE = 'M206-46Q226-38 246-31V-19Q262-12 288 0Q262 12 246 19V31Q226 38 206 46Z', FAN = 'M-31 0Q-27-19 4-25Q-1-52 5-80.5H26Q30-52 29-25V25Q30 52 26 80.5H5Q-1 52 4 25Q-27 19-31 0Z',
  PYLON = 'M8-94C40-112 74-124 112-131L262-126C232-112 196-98 168-80Q90-88 8-94Z', WING = 'M92-140C93-153 126-163 178-163C250-163 318-152 366-141V-128C300-124 230-122 178-124C128-125 94-128 92-140Z', BOX = 'M-98-160H-22V-112H-98Z';
/* a piece of the kit's engine in metal, tinted with the part's colour: clip = the piece, layer = which layer of the cut-open engine */
const metal = (id, c, layer, clip) => { const e = window.JetPics.engineCut({ p: id, spin: '.6s' }); return `<style>${e.css}</style><g style="--tri-1:var(${c})"><defs>${e.defs}<clipPath id="${id}k">${clip}</clipPath></defs><g clip-path="url(#${id}k)">${e[layer]}</g></g>`; };
const PART = {
  watch: { line: PYLON, built: () => `<path d="${PYLON}" fill="var(--fun-case)" stroke="var(--fun-sky)" stroke-width="1.500"/><path d="M34-104Q120-110 226-116" fill="none" stroke="var(--fun-sky-3)" stroke-width="2" opacity=".6"/><g fill="var(--fun-sky-3)"><circle cx="118" cy="-124" r="2.500"/><circle cx="168" cy="-122.500" r="2.500"/><circle cx="218" cy="-121" r="2.500"/></g>` },
  'c1.net': { line: CORE, built: id => metal(id + 'n', '--fun-comb', 'core', '<rect x="206" y="-54" width="86" height="108"/>') + `<path d="${CORE}" fill="var(--fun-comb)" opacity=".28"/>` },
  'c1.ram': { line: [LIP], built: () => `${BOTH(LIP, 'fill="var(--fun-fan)" stroke="var(--fun-sky)" stroke-width="1.500"')}${BOTH('M-56-80Q-40-90 6-92', 'fill="none" stroke="var(--fun-paper)" stroke-width="2.500" stroke-linecap="round" opacity=".7"')}` },
  'c1.two': { line: FAN, built: id => metal(id + 'f', '--fun-comp', 'front', `<path d="${FAN}"/>`) },
  'c1.pres': { line: [RING], built: () => `${BOTH(WALL, 'fill="var(--fun-vanes)" stroke="var(--fun-sky)" stroke-width="1.500"')}${BOTH('M182-74L196-82M184-66H202M182-58L196-51', 'fill="none" stroke="var(--fun-vanes)" stroke-width="3" stroke-linecap="round"')}` },
  'c1.derive': { line: BOX, built: () => '<path d="M-22-136H40Q60-136 72-124" fill="none" stroke="var(--fun-violet)" stroke-width="2.500"/><rect x="-98" y="-160" width="76" height="48" rx="7" fill="var(--fun-violet)" stroke="var(--fun-sky)" stroke-width="1.500"/><rect x="-92" y="-154" width="64" height="36" rx="3" fill="var(--fun-sky)"/><path d="M-86-144H-42" stroke="var(--fun-comb)" stroke-width="6"/><path d="M-86-135H-58" stroke="var(--fun-fan)" stroke-width="6" stroke-dasharray="6 3"/><path d="M-58-126H-42" stroke="var(--fun-paper)" stroke-width="6"/>' },
  design: { line: WING, built: () => `<path d="${WING}" fill="var(--fun-plane)" stroke="var(--fun-sky)" stroke-width="1.500"/><path d="M104-146Q150-158 196-158Q270-157 350-145" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".7"/><path d="M286-126.500V-154" stroke="var(--fun-sky-3)" stroke-width="1.500" opacity=".6"/>` }
};
const BACK = ['design', 'watch', 'c1.derive', 'c1.net', 'c1.pres', 'c1.two', 'c1.ram'];   // back to front
const CLOUD = [[-96, -100, 46], [300, -104, 40], [318, 96, 52], [-104, 104, 40]].map(([x, y, w]) => `<path class="fun-wind" d="M${x} ${y}h${w}" stroke="var(--fun-cloud)" stroke-width="3" stroke-linecap="round" opacity=".55"/>`).join('');
const plan = (k, next, c) => [].concat(PART[k].line).map(d => `<path data-plan="${k}" class="fun-bp${next ? ' next' : ''}" style="--fun-c:var(${c})" d="${d}"/>${Array.isArray(PART[k].line) ? `<path class="fun-bp${next ? ' next' : ''}" style="--fun-c:var(${c})" transform="scale(1 -1)" d="${d}"/>` : ''}`).join('');
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'ESN 011 is flying. It hangs from its wing: cold air goes in at the front, and two jets push it forward.' : `ESN 011 on its wing. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the rest of the engine.`;
  /* flying, the whole engine is the kit's; its own metal shows the intake, the fan and both nozzles */
  const shown = k => all && !['design', 'watch', 'c1.derive'].includes(k) ? '' : PART[k].built(id);
  const parts = [...BACK.filter(k => !on(k)), ...BACK.filter(on)].map(k => on(k) ? `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${shown(k)}</g>` : plan(k, next === k, of(k).c)).join('');
  return `<svg class="fun-pic${all ? ' fun-flies' : ''}" viewBox="${small ? '-106 -170 480 274' : '-112 -172 488 282'}" role="img" aria-label="${label}">${all ? CLOUD : ''}${all ? parts + JF.engine(id, true) : `<g class="fun-rest">${JF.engine(id, false)}</g>${parts}`}</svg>`;
}

JF.missions({ unit: 'c1', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Hang ESN 011 on its wing', 'Seven missions. Each one you finish builds a part. With all seven, the engine flies.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the engine flies.' : 'Every mission you finish builds one more.'],
    all: ['ESN 011 is flying', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['ESN 011 is flying', 'Every part of it stands on something you can do.'],
    done: 'ESN 011 is flying!' } });

/* three right answers finish a skill's mission: three types, easy to harder, and not first the one the Watch has just done.
     net    a rocket, which swallows nothing (the opening's question, as the worked example); a jet-ski, with water coming in; how much air a push needs
     ram    net from gross; gross from net; the flight speed that halves the push
     two    a regional jet; an airliner; a military engine whose core jet counts for more
     pres   the pressure term alone; the gross thrust with it; the net thrust with everything
     derive the jet speed; the equation with a pressure term; the equation with two streams */
JF.short({ order: { 'c1.net': [3, 1, 5], 'c1.ram': [0, 2, 1], 'c1.two': [1, 0, 2], 'c1.pres': [0, 1, 2], 'c1.derive': [0, 3, 4] } });
})();
