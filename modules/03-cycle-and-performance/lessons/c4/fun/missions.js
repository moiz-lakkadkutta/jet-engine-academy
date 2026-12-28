/* c4 · the lesson as seven missions (kit/fun/missions.js, kit/fun/short.js). Together they get an airliner ready, and with all seven it flies. ESN 011 hangs under the wing, drawn far too large, so that its fan and burner can be seen: outline, metal and
   air are the kit's (JetFun.engine, JetPics.engineCut). Fuel is gold, air is blue, here and in fun/look.css. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'fuselage', c: '--fun-plane', solid: true, name: 'Find the number airlines buy', can: 'You know why the lowest fuel number is not always the best.', icon: 'M2 13Q4 9 9 9H18L22 11Q19 15 14 15H5Q2 15 2 13Z' },
  { key: 'c4.tsfc', where: 'practise', part: 'fuel meter', c: '--fun-fuel', name: 'Put a price on the push', can: 'You can find how much fuel a push costs.', icon: 'M4 17A9 9 0 1 1 20 17ZM12 14L16 8M7 13H8M12 8V9' },
  { key: 'c4.specific', where: 'practise', part: 'fan', c: '--fun-fan', name: 'Big fan or small fan?', can: 'You can find how much air an engine needs for its push.', icon: 'M12 12Q10 6 14 3M12 12Q17 9 20.500 12M12 12Q15 17 12 21M12 12Q7 15 3.500 12M12 12Q7 8 8 4M12 10.500A1.500 1.500 0 1 0 12 13.500A1.500 1.500 0 1 0 12 10.500' },
  { key: 'c4.trip', where: 'practise', part: 'wing tank', c: '--fun-fuel', solid: true, name: 'Fill up for the flight', can: 'You can work out the fuel for hours of cruising.', icon: 'M12 3Q19 11 19 15A7 6.500 0 0 1 5 15Q5 11 12 3Z' },
  { key: 'c4.link', where: 'practise', part: 'burner', c: '--fun-comb', solid: true, name: 'Make the fire count', can: 'You can turn an efficiency into fuel burned, and back.', icon: 'M12 3Q18 9 18 14.500A6 6 0 0 1 6 14.500Q6 11 9 9Q9 12 11 12Q13 8 12 3Z' },
  { key: 'c4.derive', where: 'practise', part: 'flight computer', c: '--fun-violet', name: 'Let the letters fly', can: 'You can turn the fuel formulas round, and join two into one.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 9H16M8 12.500H13' },
  { key: 'design', where: 'do', part: 'tail', c: '--fun-tail', solid: true, name: 'Win the airline’s contract', can: 'You can find the smallest engine that meets a fuel limit.', icon: 'M4 4H10L20 20H9Z' }
];

/* ---- the picture: it flies to the left ---- */
const EX = 121, EY = 188, S = .56, AT = `translate(${EX} ${EY}) scale(${S})`;
const HULL = 'M10 85C11 76 28 67 42 59Q54 52 76 51H330C382 51 424 58 462 68Q468 71 462 74C424 88 382 107 328 107H72C36 107 9 98 10 85Z',
  FIN = 'M366 52.500Q386 49 398 34L420 5H448L442 62Q404 53 366 52.500Z', PLANE = 'M392 73Q406 67 426 68L474 84L472 88H454Z',
  WING = 'M164 93Q176 86 196 86H296L404 146L414 137L418 139L410 156L386 157L236 118Q178 106 164 93Z', TANK = 'M200 92H290L366 136L352 141L240 111Q210 104 200 92Z',
  FAN = 'M-31 0Q-27-19 4-25Q-1-52 5-80.500H26Q30-52 29-25V25Q30 52 26 80.500H5Q-1 52 4 25Q-27 19-31 0Z', FIRE = 'M147-54.500H170V54.500H147Z', PYLON = 'M150 135L184 107L236 119L218 144Z',
  BAY = 'M64 61H104V95H64Z', DIAL = 'M239 145A17 17 0 1 1 273 145A17 17 0 1 1 239 145Z', PIPE = 'M239 145H209V170';
const mix = (c, k) => `color-mix(in srgb,var(${c}) ${k}%,var(--fun-sky))`, edge = 'stroke="var(--fun-sky)" stroke-width="1.200" stroke-linejoin="round"';
const shade = (id, c, ...k) => `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">${k.map((v, i) => `<stop offset="${i / (k.length - 1)}" style="stop-color:${mix(c, v)}"/>`).join('')}</linearGradient>`;
/* a piece of the kit's engine in metal, tinted with the part's colour */
const metal = (id, c, layer, clip) => { const e = window.JetPics.engineCut({ p: id, spin: '.6s' }); return `<style>${e.css}</style><g transform="${AT}" style="--tri-1:var(${c})"><defs>${e.defs}<clipPath id="${id}k"><path d="${clip}"/></clipPath></defs><g clip-path="url(#${id}k)">${e[layer]}</g></g>`; };
/* line: the outline while it is a plan (hot: it lies in the engine's own drawing); built: what it looks like then */
const PART = {
  watch: { line: HULL, built: id => `<defs>${shade(id + 'h', '--fun-plane', 100, 96, 74, 40)}</defs><path d="${HULL}" fill="url(#${id}h)" ${edge}/><path d="M32 66L46 58L60 57V66Z" fill="var(--fun-sky)"/><path d="M47 58V66" stroke="var(--fun-plane)" stroke-width="1.500"/><path d="M124 72.500H358" stroke="var(--fun-sky-3)" stroke-width="6" stroke-dasharray="4 5"/><path d="M111 64H119V92H111ZM366 64H373V86H366Z" fill="none" stroke="var(--fun-sky-3)" stroke-width="1.200"/>` },
  design: { line: FIN + PLANE, built: id => `<defs>${shade(id + 't', '--fun-tail', 100, 72)}<clipPath id="${id}f"><path d="${FIN}"/></clipPath></defs><path d="${FIN}" fill="url(#${id}t)"/><path clip-path="url(#${id}f)" d="M372 60L436 0M390 66L454 6" stroke="var(--fun-paper)" stroke-width="7"/><path d="${FIN}" fill="none" ${edge}/><path d="${PLANE}" fill="var(--fun-tail)" ${edge}/>` },
  'c4.derive': { line: BAY, built: () => `<path d="${BAY}" fill="var(--fun-violet)" stroke="var(--fun-sky)" stroke-width="2" stroke-linejoin="round"/><path d="M69 66H99V90H69Z" fill="var(--fun-sky)"/><path d="M73 72H88M73 78H95M73 84H83" stroke="var(--fun-violet)" stroke-width="3"/>` },
  'c4.trip': { line: WING + TANK, built: id => `<defs>${shade(id + 'w', '--fun-plane', 88, 48)}<clipPath id="${id}c"><path d="${TANK}"/></clipPath></defs><path d="${WING}" fill="url(#${id}w)" ${edge}/><path d="${TANK}" fill="var(--fun-sky)"/><g clip-path="url(#${id}c)"><path d="M196 98H300L372 138V146H196Z" fill="var(--fun-fuel)"/><path d="M228 88V118M258 88V122M288 88V130M318 100V138" stroke="${mix('--fun-fuel', 45)}" stroke-width="2"/></g><path d="${TANK}" fill="none" stroke="var(--fun-plane)" stroke-width="1.500"/>` },
  'c4.specific': { line: FAN, hot: 1, built: id => metal(id + 'n', '--fun-fan', 'front', FAN) },
  'c4.link': { line: FIRE, hot: 1, built: id => metal(id + 'b', '--fun-comb', 'core', FIRE) },
  'c4.tsfc': { line: DIAL + PIPE, built: () => `<path d="M256 116V128" stroke="var(--fun-fuel)" stroke-width="5"/><path d="${PIPE}" fill="none" stroke="var(--fun-fuel)" stroke-width="5" stroke-linejoin="round"/><path class="c4-flow" d="${PIPE}" fill="none" stroke="var(--fun-paper)" stroke-width="1.600" stroke-dasharray="3 7"/><path d="${DIAL}" fill="var(--fun-sky)" stroke="var(--fun-fuel)" stroke-width="4"/><path d="M245 149H249M248 139L251 141M256 134V138M264 139L261 141M267 149H263" stroke="var(--fun-text)" stroke-width="1.800"/><path d="M256 150L261 141" stroke="var(--fun-text)" stroke-width="2.800" stroke-linecap="round"/>` }
};
const BACK = Object.keys(PART);   // the parts stand back to front
const sky = id => `<radialGradient id="${id}s"><stop style="stop-color:var(--fun-cloud)"/><stop offset="1" style="stop-color:var(--fun-cloud)" stop-opacity="0"/></radialGradient><g fill="url(#${id}s)">${[[92, 26, 88, 13, .5], [292, 20, 70, 9, .4], [382, 206, 74, 15, .5], [74, 230, 72, 10, .45]].map(([x, y, a, b, o]) => `<ellipse class="c4-cloud" cx="${x}" cy="${y}" rx="${a}" ry="${b}" opacity="${o}"/>`).join('')}</g><path class="c4-wind" d="M470 112H400M60 134H4M470 180H330M48 206H2" fill="none" stroke="var(--fun-cloud)" stroke-width="2" stroke-linecap="round" opacity=".5"/>`;
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'The airliner is flying, with ESN 011 under its wing: fuel runs from the wing tank through the meter to the burner, and the big fan takes in cold air.' : `An airliner with ESN 011 under its wing. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the rest of the engine.`;
  /* 30 px high there is no room for metal: a built part is its shape in its colour, the meter a ring */
  const flat = k => { const c = `var(${of(k).c})`, sky = 'var(--fun-sky)', ring = k === 'c4.tsfc'; return `<path d="${PART[k].line}" fill="${ring ? sky : c}" stroke="${ring ? c : sky}" stroke-width="${ring ? 7 : 3}"/>`; };
  const inEngine = (k, h) => PART[k].hot ? `<g transform="${AT}">${h}</g>` : h;
  const part = k => !on(k) ? inEngine(k, `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${PART[k].line}"/>`)
    : `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${small ? inEngine(k, flat(k)) : all && PART[k].hot ? '' : PART[k].built(id)}</g>`;
  const engine = `<path class="${all ? 'c4-pylon' : 'fun-bp fun-far'}" d="${PYLON}"/><g transform="${AT}">${JF.engine(id, all && !small)}</g>`;   // flying, the whole engine is the kit's, with its fan and its fire
  return `<svg class="fun-pic${all ? ' fun-flies' : ''}" viewBox="${small ? '4 0 474 246' : '0 0 480 248'}" role="img" aria-label="${label}">${all && !small ? sky(id) : ''}${BACK.slice(0, 3).map(part).join('')}${engine}${BACK.slice(3).map(part).join('')}</svg>`;
}

JF.missions({ unit: 'c4', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Get the airliner ready', 'Seven missions. Each one you finish builds a part. With all seven, it flies.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the airliner flies.' : 'Every mission you finish builds one more.'],
    all: ['The airliner is flying', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['The airliner is flying', 'Every part of it stands on something you can do.'],
    done: 'The airliner is flying!' } });

/* three right answers finish a mission: three types, easy to harder.
     tsfc: TSFC, fuel flow, American unit. specific: specific thrust, air flow, jet speed. trip: fuel, saving, limit.
     link: TSFC, from three efficiencies, efficiency needed. derive: air flow, a formula put into another, propulsive efficiency */
JF.short({ order: { 'c4.tsfc': [3, 1, 2], 'c4.specific': [6, 1, 2], 'c4.trip': [3, 1, 2], 'c4.link': [6, 1, 2], 'c4.derive': [1, 5, 10] } });
})();
