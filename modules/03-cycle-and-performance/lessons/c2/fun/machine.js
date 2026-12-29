/* c2 · the gas turbine of Neuchatel (1939), drawn once for the missions (fun/missions.js) and the opening (fun/open.js).
   The arrangement is the ASME brochure's own ("Layout of the single-stage gas turbine set", landmark no. 135, page 3): generator, compressor and
   turbine on one shaft, one combustor lying above them. Air comes in from below the compressor, is squeezed toward the left, goes up, over through the
   fire, down into the turbine at the right end, and leaves below: a loop, as in the lesson. Shapes and sizes are simple; not to scale.
   The brochure's starting motor is left out. The control desk and the town are drawn freely.
   C2Machine.line[k]: the part's outline, for a blueprint. C2Machine.part(k, id): the part in metal, tinted with --mc on the ground --mg.
   C2Machine.air(id): what flows, cold to hot, coloured by JetTemp's tokens. Coordinates: the shaft lies on y = 150, x from -140 to 372. */
(function () {
'use strict';
const S = 150, r1 = v => +v.toFixed(1);
const mix = v => `color-mix(in srgb,var(--mc) ${v}%,var(--mg))`;
const lin = (id, stops, at = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${at}>${stops.map(([o, v]) => `<stop offset="${o}" style="stop-color:${mix(v)}"/>`).join('')}</linearGradient>`;
/* a round body seen from the side: light along its upper third */
const round = id => lin(id, [[0, 46], [.16, 78], [.3, 100], [.48, 72], [.8, 34], [1, 22]]);
/* a casing cut open: upper and lower half, mirrored on the shaft; o = the outside, i = the inside, as [x, radius] */
const at = (s, l) => 'M' + l.map(([x, r]) => `${r1(x)} ${r1(S + s * r)}`).join('L');
const COMP = { o: [[126, 34], [140, 30], [216, 43], [226, 43]], i: [[126, 22], [140, 22], [216, 36], [226, 36]] };
const TURB = { o: [[266, 46], [276, 46], [328, 31], [340, 31]], i: [[266, 39], [276, 39], [328, 24], [340, 24]] };
const shell = p => [-1, 1].map(s => at(s, [...p.o, ...[...p.i].reverse()]) + 'Z').join('');
const inside = (p, x) => { for (let i = 1; i < p.i.length; i++) if (x <= p.i[i][0]) { const [a, q] = p.i[i - 1], [b, r] = p.i[i]; return q + (r - q) * (x - a) / (b - a); } return p.i[p.i.length - 1][1]; };
const rows = (p, xs, w, hub) => xs.map((x, i) => `<path d="${[-1, 1].map(s => at(s, [[x, hub], [x + w * .2, inside(p, x) - 1.5], [x + w, inside(p, x + w) - 1.5], [x + w, hub]]) + 'Z').join('')}" style="fill:${mix(i % 2 ? 46 : 92)}"/>`).join('');
const span = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
/* the pipes: up from the squeeze to the fire, and down from the fire to the turbine */
const UP = 'M126 126C108 126 104 116 104 100V70C104 52 116 44 134 44V62C126 62 122 66 122 74V98C122 104 124 108 132 109V126Z', DOWN = 'M322 44C346 44 358 54 358 72V118C358 130 352 136 340 137V119C342 118 342 116 342 112V76C342 66 336 62 322 62Z';
const CAN = 'M134 34H314C328 34 334 42 334 53C334 64 328 72 314 72H134C122 72 118 64 118 53C118 42 122 34 134 34Z';
const GEN = 'M34 118C34 110 38 106 46 106H92C100 106 104 110 104 118V182C104 190 100 194 92 194H46C38 194 34 190 34 182Z';
const BED = 'M20 206H364V220H20Z', ROD = 'M10 145H364V155H10Z', LEGS = 'M52 194H86V206H52ZM140 184H156V206H140ZM322 182H338V206H322Z';
const DESK = 'M-34 158L2 166V206H-34Z', LID = 'M-37 154L5 163.500V169L-37 159.500Z';
const HILL = 'M-140 206V150Q-120 118-98 128Q-82 104-62 120Q-46 128-40 150V206Z';
const HOUSE = [[-132, 176, 24, 30, 12], [-104, 164, 20, 42, 10], [-80, 180, 26, 26, 11]];
const houses = HOUSE.map(([x, y, w, h, t]) => `M${x} ${y}L${x + w / 2} ${y - t}L${x + w} ${y}V${y + h}H${x}Z`).join('');
const WIRE = 'M-118 124Q-60 128-10 96Q30 92 62 106', POLE = 'M-12 90H-8V206H-12ZM-20 96H0V100H-20Z';
const line = { shaft: [BED, ROD, LEGS], comp: [shell(COMP)], burn: [CAN, UP, DOWN], turb: [shell(TURB)], gen: [GEN], desk: [DESK, LID], town: [houses, POLE, WIRE] };
/* the ducts to and from the open air, part of the compressor and of the turbine */
const IN = 'M208 186L212 206H244L238 186Z', OUT = 'M250 188L248 206H286L278 188Z';
line.comp.push(IN); line.turb.push(OUT);
const part = (k, id) => { const g = id + k, f = v => `style="fill:${mix(v)}"`, edge = `style="fill:none;stroke:${mix(100)}" stroke-width="1.4" stroke-linejoin="round"`;
  return `<g class="cm-${k}"><defs>${{
    shaft: round(g), comp: round(g), turb: round(g), gen: round(g), burn: round(g) + `<radialGradient id="${g}g"><stop offset="0" stop-color="var(--temp-4)" stop-opacity=".95"/><stop offset="1" stop-color="var(--temp-4)" stop-opacity="0"/></radialGradient>`, desk: lin(g, [[0, 100], [1, 44]]), town: lin(g, [[0, 70], [1, 34]]) }[k]}</defs>${{
    shaft: () => `<path d="${BED}" fill="url(#${g})"/><path d="${BED}" ${edge}/><path d="${LEGS}" ${f(40)}/><path d="${ROD}" fill="url(#${g})"/><path class="cm-turn" d="M14 150H360" style="stroke:${mix(22)}" stroke-width="1.6" stroke-dasharray="7 11"/>`,
    comp: () => `<path d="${at(-1, COMP.i)}L226 ${S + 36}L216 ${S + 36}L140 ${S + 22}L126 ${S + 22}Z" ${f(12)}/><path d="${IN}" ${f(50)}/><path d="${IN}" ${edge}/><path d="M134 ${S - 13}H222V${S + 13}H134Z" fill="url(#${g})"/>${rows(COMP, span(137, 211, 9), 5, 13)}<path d="${shell(COMP)}" fill="url(#${g})" fill-rule="evenodd"/><path d="${shell(COMP)}" ${edge}/>`,
    turb: () => `<path d="${at(-1, TURB.i)}L340 ${S + 24}L328 ${S + 24}L276 ${S + 39}L266 ${S + 39}Z" ${f(12)}/><path d="${OUT}" ${f(50)}/><path d="${OUT}" ${edge}/><path d="M270 ${S - 14}H334V${S + 14}H270Z" fill="url(#${g})"/>${rows(TURB, span(276, 326, 5), 6.5, 14)}<path d="${shell(TURB)}" fill="url(#${g})" fill-rule="evenodd"/><path d="${shell(TURB)}" ${edge}/>`,
    burn: () => `<path d="${UP}" fill="url(#${g})"/><path d="${UP}" ${edge}/><path d="${DOWN}" fill="url(#${g})"/><path d="${DOWN}" ${edge}/><path d="${CAN}" fill="url(#${g})"/><path d="${CAN}" ${edge}/><path d="M150 40H304C314 40 318 46 318 53C318 60 314 66 304 66H150Z" ${f(8)}/>
<g class="cm-fire"><ellipse cx="222" cy="53" rx="84" ry="17" fill="url(#${g}g)"/><path d="M160 53C176 43 214 41 268 53C214 65 176 63 160 53Z" fill="var(--temp-4)"/><path d="M160 53C172 48 198 47 230 53C198 59 172 58 160 53Z" fill="var(--temp-5)"/></g><path d="M136 50H156L162 53L156 56H136Z" ${f(96)}/><path d="M150 40V66" ${edge}/>`,
    gen: () => `<path d="${GEN}" fill="url(#${g})"/><path d="${GEN}" ${edge}/><path d="${span(48, 90, 6).map(x => `M${r1(x)} 112V188`).join('')}" style="stroke:${mix(30)}" stroke-width="2.6"/><path d="M58 96H80V106H58Z" ${f(60)}/><path class="cm-spark" d="M72 132L60 152H68L64 170L78 148H70Z" style="fill:var(--mg);stroke:${mix(100)}" stroke-width="1.4" stroke-linejoin="round"/>`,
    desk: () => `<path d="${DESK}" fill="url(#${g})"/><path d="${LID}" ${f(100)}/><g transform="translate(-16 180)"><circle r="8.500" ${f(10)}/><path d="M-5 3A6 6 0 0 1 5 3" ${edge}/><path class="cm-hand" d="M0 3L3.500-3.500" ${edge}/></g><path d="M-28 194H-20M-14 195.500H-6" ${edge}/>`,
    town: () => `<path d="${HILL}" ${f(20)}/><path d="${POLE}" ${f(80)}/><path d="${WIRE}" fill="none" style="stroke:${mix(100)}" stroke-width="1.8"/><path d="${houses}" fill="url(#${g})"/><path d="${houses}" ${edge}/><path d="M-91 154L-91 136L-88 128L-85 136V154Z" ${f(66)}/><g class="cm-lit">${HOUSE.flatMap(([x, y, w, h]) => span(x + 5, x + w - 10, 2).flatMap(a => (h > 35 ? [6, 17, 28] : [6, 16]).map(b => `<rect x="${r1(a)}" y="${y + b}" width="5" height="6.500" rx="1"/>`))).join('')}</g>` }[k]()}</g>`; };
/* the loop of air: cold in, squeezed and warm, fire, hot, still warm on its way out */
const way = (d, t, i) => `<path class="cm-air" style="--i:${i};stroke:var(--temp-${t})" d="${d}"/>`;
const air = () => way('M226 216V196', 1, 0) + way('M113 116V72', 2, 1) + way('M350 74V114', 4, 2) + way('M267 192V214', 3, 3);
window.C2Machine = { line, part, air, S };
})();
