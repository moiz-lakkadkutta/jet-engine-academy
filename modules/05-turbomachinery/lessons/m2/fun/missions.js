/* m2 · the lesson as eight missions (kit/fun/missions.js, kit/fun/short.js). Each builds a part of the test of one stage of ESN 011's turbine, in the
   order of the lesson: shaft, gas channel, moving blades, still vanes, flow probe, speed sensor, computer, disc. With all eight the engine, a
   blueprint until then, runs. What a part does is what its skill does: the channel sets how fast the gas flows (φ), the moving blades take the work (ψ),
   the still vanes make the rest of the pressure change (1 − R), the probe reads the angle of the flow, the sensor the speed of the blades.
   One stage is drawn and never two: how many stages the turbine needs is the question of the Do. A drawing to show the parts, not to scale.
   Green is the axial flow and pink the swirl, as in the lesson's pictures. */
(function () {
'use strict';
const JF = window.JetFun;
const M = [
  { key: 'watch', where: 'watch', part: 'turbine shaft', c: '--fun-case', solid: true, name: 'Meet the hard worker', can: 'You know why one blade can do so much more than another.', icon: 'M3 9H21V15H3ZM8 9V15M16 9V15' },
  { key: 'm2.phi', where: 'practise', part: 'gas channel', c: '--q-axial', name: 'How fast does it flow?', can: 'You can find φ: the flow’s speed, counted in blade speeds.', icon: 'M2 5L22 8M2 19L22 16M5 12H18M14.500 8.500L18 12L14.500 15.500' },
  { key: 'm2.psi', where: 'practise', part: 'moving blades', c: '--q-swirl', name: 'How hard does it work?', can: 'You can find ψ: how hard a row of blades works for its speed.', icon: 'M7 4Q16 7 14 20Q6 16 7 4Z' },
  { key: 'm2.react', where: 'practise', part: 'still vanes', c: '--fun-violet', name: 'Who does the rest?', can: 'You can find R: the moving blades’ share of the change.', icon: 'M4 4H20V20H4ZM12 4V20M4 12H12' },
  { key: 'm2.angles', where: 'practise', part: 'flow probe', c: '--fun-flow', name: 'Which way does it go?', can: 'You can turn the three numbers into the angles of the flow.', icon: 'M4 20L20 8M4 20H21M13 20A9 9 0 0 0 11.200 14.600' },
  { key: 'm2.size', where: 'practise', part: 'speed sensor', c: '--fun-fuel', name: 'How fast, how many?', can: 'You can choose a blade speed, or how many stages share the work.', icon: 'M4 17A8.500 8.500 0 1 1 20 17M12 15L16 8' },
  { key: 'm2.derive', where: 'practise', part: 'test computer', c: '--fun-meter', name: 'Say it all in letters', can: 'You can work with φ, ψ and R in letters: one line for every stage.', icon: 'M4 5H20V16H4ZM9 20H15M12 16V20M8 12L11 9L13 11L16 8' },
  { key: 'design', where: 'do', part: 'turbine disc', c: '--fun-turb', solid: true, name: 'Place the turbine', can: 'You can choose the stages and the radius of a turbine.', icon: 'M3 12A9 9 0 1 1 21 12A9 9 0 1 1 3 12M9.500 12A2.500 2.500 0 1 1 14.500 12A2.500 2.500 0 1 1 9.500 12' }
];

/* ---- the picture: the test above, cut open and seen from the side, gas from the left; the engine below it ---- */
const EX = 201, EY = 196, S = .9;
const SHAFT = 'M24 80H296V94H24Z', CH = 'M70 4L206 0V9L70 13ZM70 50L148 52V58H70ZM182 53L206 54V60H182Z', VANE = 'M98 13Q120 20 132 11L134 52Q116 44 100 50Z', BLADE = 'M152 10Q164 4 178 9L176 50Q164 45 155 50Z', DISC = 'M149 50H181V59H172V72H176V80H154V72H158V59H149Z';
const PROBE = 'M190 -1H198V30H190ZM180 28H198V36H180Z', SENSE = 'M222 74H232V100H222ZM238 62H252V80H238Z', PC = 'M304 14H356V52H304ZM326 52H334V148H326Z';
/* line: the outline while it is a plan; built: what it looks like then */
const PART = {
  watch: { line: SHAFT, built: () => `<path d="${SHAFT}" fill="var(--fun-case)" stroke="var(--fun-sky)" stroke-width="1"/><path d="M24 91H296" stroke="var(--fun-comp)" stroke-width="3" opacity=".7"/><path class="fun-turn" d="M30 84H292" stroke="var(--fun-sky-3)" stroke-width="2" stroke-dasharray="10 14"/>` },
  'm2.phi': { line: CH, built: () => `<path d="${CH}" fill="var(--q-axial)" stroke="var(--fun-sky)" stroke-width="1"/><path class="fun-gas" d="M40 31H92M206 31H256" fill="none" stroke="var(--q-axial)" stroke-width="4" stroke-linecap="round" stroke-dasharray="12 10"/>` },
  'm2.psi': { line: BLADE, built: () => `<path d="${BLADE}" fill="var(--q-swirl)" stroke="var(--fun-sky)" stroke-width="1"/><path d="M160 13L161 45" stroke="var(--fun-text)" stroke-width="2" opacity=".6"/>` },
  'm2.react': { line: VANE, built: () => `<path d="${VANE}" fill="var(--fun-violet)" stroke="var(--fun-sky)" stroke-width="1"/><path d="M107 19L109 45" stroke="var(--fun-text)" stroke-width="2" opacity=".6"/>` },
  'm2.angles': { line: PROBE, built: () => `<path d="${PROBE}" fill="var(--fun-flow)" stroke="var(--fun-sky)" stroke-width="1"/><circle cx="183" cy="32" r="2.500" fill="var(--fun-sky)"/>` },
  'm2.size': { line: SENSE, built: () => '<path d="M222 74H232V100H222Z" fill="var(--fun-case)" stroke="var(--fun-sky)" stroke-width="1"/><path d="M222 78H232M222 84H232M222 90H232M222 96H232" stroke="var(--fun-sky)" stroke-width="2"/><rect x="238" y="60" width="16" height="20" rx="3" fill="var(--fun-fuel)" stroke="var(--fun-sky)" stroke-width="1.500"/><path class="fun-hum" d="M235 82Q231 87 235 92" fill="none" stroke="var(--fun-fuel)" stroke-width="2.500" stroke-linecap="round"/>' },
  'm2.derive': { line: PC, built: () => '<path d="M330 52V148" stroke="var(--fun-meter)" stroke-width="4"/><rect x="304" y="14" width="52" height="38" rx="5" fill="var(--fun-meter)" stroke="var(--fun-sky)" stroke-width="1.500"/><rect x="309" y="19" width="42" height="28" rx="2" fill="var(--fun-sky)"/><path d="M315 23V42H346" fill="none" stroke="var(--fun-text)" stroke-width="2"/><circle cx="331" cy="31" r="4" fill="var(--fun-fuel)"/>' },
  design: { line: DISC, built: () => `<path d="${DISC}" fill="var(--fun-turb)" stroke="var(--fun-sky)" stroke-width="1"/><path d="M165 60V78" stroke="var(--fun-sky)" stroke-width="2" opacity=".5"/>` }
};
const BACK = ['m2.derive', 'm2.phi', 'watch', 'design', 'm2.psi', 'm2.react', 'm2.angles', 'm2.size'];   // back to front
function picture({ got, all, next, fresh, id, small }) {
  const of = k => M.find(m => m.key === k), on = k => got.includes(k), names = f => M.filter(m => f(m.key)).map(m => m.part).join(', ');
  const label = all ? 'ESN 011 is running. The test of its turbine stage is complete: still vanes and moving blades in the gas channel, the disc on its shaft, the flow probe, the speed sensor and the test computer.' : `The test of one stage of ESN 011’s turbine. ${got.length ? `Built: ${names(on)}. ` : ''}Still a blueprint: ${names(k => !on(k))}, and the engine.`;
  const parts = [...BACK.filter(k => !on(k)), ...BACK.filter(on)].map(k => on(k) ? `<g data-part="${k}"${fresh === k ? ' class="fun-new"' : ''}>${PART[k].built(id)}</g>` : `<path data-plan="${k}" class="fun-bp${next === k ? ' next' : ''}" style="--fun-c:var(${of(k).c})" d="${PART[k].line}"/>`).join('');
  return `<svg class="fun-pic${all ? ' fun-runs' : ''}" viewBox="${small ? '6 -4 358 108' : '0 -6 474 298'}" role="img" aria-label="${label}">${small ? '' : `<g transform="translate(${EX} ${EY}) scale(${S})">${JF.engine(id, all)}</g>`}${parts}</svg>`;
}

JF.missions({ unit: 'm2', list: M, picture, told: () => !!JF.told && JF.told(),
  words: {
    none: ['Build ESN 011’s turbine test', 'Eight missions. Each one you finish builds a part. With all eight, the engine runs.'],
    some: n => [`${n} of ${M.length} parts built`, n === M.length - 1 ? 'One more, and the engine runs.' : 'Every mission you finish builds one more.'],
    all: ['ESN 011 is running', 'Every mission is finished. To master the unit, practise more until it sticks.'],
    mastered: ['ESN 011 is running', 'Every part of it stands on something you can do.'],
    done: 'ESN 011 is running!' } });

/* three right answers finish a skill's mission: three kinds, easy to harder.
     phi    a fan's tip; a compressor; the axial speed, asked from φ
     psi    a turbine stage from its work; a compressor whose stages share the work; a turbine from its swirl
     react  a compressor from its swirl; R from the loading alone; an impulse stage
     angles a compressor's rotor; a turbine's rotor, across the axis; the angle of the still vanes
     size   a turbine's blade speed; its radius; how many stages
     derive a rearrangement; a value put in; a rearrangement again */
JF.short({ order: { 'm2.phi': [0, 1, 4], 'm2.psi': [1, 4, 6], 'm2.react': [0, 3, 2], 'm2.angles': [0, 1, 2], 'm2.size': [2, 3, 0], 'm2.derive': ['solve', 'sub', 'solve'] } });
})();
