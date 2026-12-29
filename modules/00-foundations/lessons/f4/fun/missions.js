/* f4 · the lesson as seven missions (kit/fun/missions.js, kit/fun/short.js). Together they build an engine test stand, and with all seven ESN 011 runs on it.
   Outline, metal and air of the engine are the kit's (JetFun.engine, JetPics.engineCut). Speed is blue (the fan), torque is orange (the turbine), time is coral (the clock). */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'stand', c: '--fun-plane', name: 'Find out what holds it back', can: 'You know why an engine cannot answer at once.', icon: 'M4 21V5H20V21M2 21H8M16 21H22M9 5V10H15V5' },
  { key: 'f4.torque', where: 'practise', part: 'turbine', c: '--fun-comb', name: 'Spin up the heavy one', can: 'You can find how fast a shaft speeds up.', icon: 'M5 12A7 7 0 1 1 12 19M12 19L15.500 16M12 19L15.500 22M12 9.500A2.500 2.500 0 1 0 12 14.500A2.500 2.500 0 1 0 12 9.500' },
  { key: 'f4.rate', where: 'practise', part: 'oil gauge', c: '--fun-fuel', name: 'Read the gap', can: 'You can tell how fast something changes right now.', icon: 'M4 17A9 9 0 1 1 20 17ZM12 14L16 8M7 13H8M12 8V9' },
  { key: 'f4.after', where: 'practise', part: 'fan', c: '--fun-fan', name: 'See into the future', can: 'You can work out a speed or a temperature after any time.', icon: 'M12 12Q10 6 14 3M12 12Q17 9 20.500 12M12 12Q15 17 12 21M12 12Q7 15 3.500 12M12 12Q7 8 8 4M12 10.500A1.500 1.500 0 1 0 12 13.500A1.500 1.500 0 1 0 12 10.500' },
  { key: 'f4.wait', where: 'practise', part: 'stopwatch', c: '--fun-tail', name: 'Stop the clock', can: 'You can work out how long the wait is.', icon: 'M12 6A7.500 7.500 0 1 0 12 21A7.500 7.500 0 1 0 12 6M10 3H14M12 3V6M12 13.500L15 10.500' },
  { key: 'f4.derive', where: 'practise', part: 'fuel computer', c: '--fun-violet', name: 'Teach the computer', can: 'You can write the rule for any gap in letters, and turn it round.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 9H16M8 12.500H13' },
  { key: 'design', where: 'do', part: 'lever', c: '--fun-fuel', solid: true, name: 'Answer within 5 seconds', can: 'You can choose the slowest fan speed that still answers in time.', icon: 'M10.500 8H13.500V18H19V21H5V18H10.500ZM12 2A3.500 3.500 0 1 1 12 9A3.500 3.500 0 1 1 12 2Z' }
];
const EX = 152, EY = 112, S = .82, AT = `translate(${EX} ${EY}) scale(${S})`;
const STAND = 'M26 8H454V24H436V226H454V238H400V226H418V24H262L254 44H214L206 24H62V226H80V238H26V226H44V24H26Z', TURB = 'M172-50H226V50H172Z', FAN = 'M-31 0Q-27-19 4-25Q-1-52 5-80.500H26Q30-52 29-25V25Q30 52 26 80.500H5Q-1 52 4 25Q-27 19-31 0Z';
const ring = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`, GAUGE = ring(116, 214, 21), WATCH = `${ring(184, 216, 19)}M178 190H190V196H178Z`, BOX = 'M226 194H300V236H226Z', LEVER = 'M328 226H376V237H328ZM347 226L362 197L368 200L356 226ZM357 197A8 8 0 1 1 373 197A8 8 0 1 1 357 197Z';
const edge = 'stroke="var(--fun-sky)" stroke-width="1.200" stroke-linejoin="round"', mix = (c, k) => `color-mix(in srgb,var(${c}) ${k}%,var(--fun-sky))`;
/* a piece of the kit's engine in metal, tinted with the part's colour */
const metal = (id, c, layer, clip) => { const e = window.JetPics.engineCut({ p: id, spin: '.6s' }); return `<style>${e.css}</style><g transform="${AT}" style="--tri-1:var(${c})"><defs>${e.defs}<clipPath id="${id}k"><path d="${clip}"/></clipPath></defs><g clip-path="url(#${id}k)">${e[layer]}</g></g>`; };
/* line: the outline while it is a plan (hot: it lies in the engine's own drawing); built: what it looks like then */
const PART = {
  watch: { line: STAND, built: () => `<path d="${STAND}" fill="${mix('--fun-plane', 70)}" ${edge}/><path d="M66 8L82 24L98 8L114 24L130 8L146 24L162 8L178 24L194 8L210 24M262 24L278 8L294 24L310 8L326 24L342 8L358 24L374 8L390 24L406 8" fill="none" stroke="var(--fun-sky)" stroke-width="2"/>` },
  'f4.torque': { line: TURB, hot: 1, built: id => metal(id + 'b', '--fun-comb', 'core', TURB) },
  'f4.after': { line: FAN, hot: 1, built: id => metal(id + 'n', '--fun-fan', 'front', FAN) },
  'f4.rate': { line: GAUGE, built: () => `<path d="${GAUGE}" fill="var(--fun-sky)" stroke="var(--fun-fuel)" stroke-width="4"/><path d="M102 218H107M106 204L109 207M116 199V204M126 204L123 207M130 218H125" stroke="var(--fun-text)" stroke-width="2"/><path class="f4-needle" style="transform-origin:116px 218px" d="M116 218V203" stroke="var(--fun-text)" stroke-width="3" stroke-linecap="round"/>` },
  'f4.wait': { line: WATCH, built: () => `<path d="${WATCH}" fill="var(--fun-paper)" stroke="var(--fun-tail)" stroke-width="4"/><path class="f4-hand" style="transform-origin:184px 216px" d="M184 216V203" stroke="var(--fun-sky)" stroke-width="3" stroke-linecap="round"/><circle cx="184" cy="216" r="2.500" fill="var(--fun-sky)"/>` },
  'f4.derive': { line: BOX, built: () => `<path d="${BOX}" fill="var(--fun-violet)" ${edge}/><path d="M232 199H294V224H232Z" fill="var(--fun-sky)"/><path d="M236 220C246 219 250 204 290 203" fill="none" stroke="var(--fun-violet)" stroke-width="3"/><path d="M233 230H243M248 230H258M263 230H273" stroke="var(--fun-sky)" stroke-width="3"/>` },
  design: { line: LEVER, built: () => `<path d="${LEVER}" fill="var(--fun-fuel)" ${edge}/>` }
};
const BACK = Object.keys(PART);
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'ESN 011 runs on its test stand: the lever is forward, the fan takes in air, and the stopwatch counts.' : `ESN 011 on a test stand. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the rest of the engine.`;
  /* 30 px high there is no room for metal: a built part is its shape in its colour */
  const flat = k => `<path d="${PART[k].line}" fill="var(${of(k).c})" stroke="var(--fun-sky)" stroke-width="3"/>`, inEngine = (k, h) => PART[k].hot ? `<g transform="${AT}">${h}</g>` : h;
  const part = k => !on(k) ? inEngine(k, `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${PART[k].line}"/>`)
    : `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${small ? inEngine(k, flat(k)) : all && PART[k].hot ? '' : PART[k].built(id)}</g>`;
  return `<svg class="fun-pic${all ? ' fun-flies' : ''}" viewBox="0 0 480 248" role="img" aria-label="${label}">${part(BACK[0])}<g transform="${AT}">${JF.engine(id, all && !small)}</g>${BACK.slice(1).map(part).join('')}</svg>`;
}
JF.missions({ unit: 'f4', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build the test stand', 'Seven missions. Each one you finish builds a part. With all seven, the engine runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the engine runs.' : 'Every mission you finish builds one more.'],
    all: ['The engine is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['The engine is running', 'Every part of the stand rests on something you can do.'],
    done: 'The engine is running!' } });

/* three right answers finish a mission: three types, easy to harder.
     torque: spare torque given, two torques, time for a speed. rate: rate, τ, where. after: gap left, value, change. wait: two gaps, two values, climb and last stretch. derive: a rate, a curve, a time */
JF.short({ order: { 'f4.torque': [0, 1, 2], 'f4.rate': [0, 1, 2], 'f4.after': [0, 1, 2], 'f4.wait': [0, 1, 2], 'f4.derive': ['rate', 'curve', 'time'] } });
})();
