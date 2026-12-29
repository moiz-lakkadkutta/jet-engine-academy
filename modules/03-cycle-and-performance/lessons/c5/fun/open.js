/* c5 · the opening. The player is kit/fun/open.js. Facts, each read by us: Norway, 1903, Ægidius Elling; the compressor wanted more power than the turbine could give, and he had
   to change both ("Ægidius Elling", Store norske leksikon, snl.no); 27 June 1903, in the morning, in his workshop ("Gassturbinen 100 år", Teknisk Ukeblad, 19 February 2003);
   six compressor wheels (NTNU, ntnu.edu/nfts/about); 11 horsepower left over, taken as compressed air (abstract of ASME GT2004-53211). Ours: the workshop, the shapes (machine.js)
   and the lengths of the two bars. Not said: "the first gas turbine", how efficient it was. No hint at the answer. The name stands on the screen; the voice does not say it. */
(function () {
'use strict';
const { lin, svg, ACROSS } = window.JetOpen.draw, E = window.C5Machine, c = n => `fill="var(--jo-${n})"`, u = n => `fill="url(#jo-${n})"`, big = 'text-anchor="middle" style="font-size:22px"', range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const ask = (k, x, y) => `<g class="o-on k-${k}"><circle cx="${x}" cy="${y}" r="31" ${c('paper')}/><text class="w" x="${x}" y="${y + 15}" text-anchor="middle" style="font:400 44px var(--f-serif)">?</text></g>`;
const DEFS = `<defs>${lin('steel', [['0', 'metal-3'], ['.3', 'metal-1'], ['.62', 'metal-2'], ['1', 'metal-4']])}${lin('brass', [['0', 'brown'], ['.3', 'pale'], ['.62', 'sun'], ['1', 'brown']])}${lin('dawn', [['0', 'high'], ['.55', 'rose'], ['1', 'gold']])}${lin('wood', [['0', 'plank'], ['1', 'plank2']])}${lin('beam', [['0', 'gold', .55], ['1', 'gold', 0]], ACROSS)}</defs>`;

/* the engine: its parts as metal. o.old: the first wheels, dull and small */
const wheels = (o = {}) => E.X.map((x, i) => `<path d="${E.wheel(x, E.R[i] - (o.less || 0))}" ${o.old ? c('metal-3') : u('steel')} class="edge"/>${o.old ? '' : `<path class="turn" d="M${x + 17.5} ${E.Y - E.R[i] + 2}V${E.Y + E.R[i] - 2}"/>`}`).join('');
const engine = (o = {}) => `<path d="${E.bench}" ${u('wood')} class="edge"/><path d="${E.pipes}" class="pipe"/><path d="${E.shaft}" ${u('steel')} class="edge"/>${o.wheels || wheels()}<path d="${E.casing}" ${c('metal-3')} class="edge"/><path d="${E.can}" ${c('metal-4')} stroke="var(--jo-metal-2)" stroke-width="3"/>${o.turbine || `<path d="${E.turbine}" ${u('brass')} class="edge"/><path class="turn" d="M357 ${E.Y - 38}V${E.Y + 38}"/>`}`;
const flame = k => `<g class="${k}"><path class="glow" d="${E.flame}" ${c('hot')}/><path d="M274 52Q286 45 298 48Q310 45 320 52Q308 59 298 56Q286 59 274 52Z" ${c('sun')}/></g>`;
const flows = (d, col) => `<path class="flow" d="${d}" stroke="var(--jo-${col})"/>`;
const at = (x, y, s, b) => `<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`;
/* a workshop: planks, a window with a morning over water and hills */
const room = `<rect x="-900" y="-400" width="2200" height="1200" ${c('wall')}/>${range(28, i => `<path d="M${-880 + i * 80} -400V282" stroke="var(--jo-top)" stroke-width="2" opacity=".35"/>`)}<rect x="-900" y="282" width="2200" height="600" ${c('floor')}/><path d="M-900 282H1300" stroke="var(--jo-top)" stroke-width="3" opacity=".6"/>`;
const windowAt = (x, y, w, h) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" ${u('dawn')}/><path d="M0 ${h * .62}L${w * .2} ${h * .36}L${w * .38} ${h * .58}L${w * .62} ${h * .28}L${w} ${h * .6}V${h * .72}H0Z" ${c('hill')}/><rect y="${h * .7}" width="${w}" height="${h * .3}" ${c('water')}/><path d="M${w * .1} ${h * .8}h${w * .3}M${w * .5} ${h * .87}h${w * .34}" stroke="var(--jo-gold)" stroke-width="2" opacity=".7"/><path d="M0 0H${w}V${h}H0ZM${w / 2} 0V${h}M0 ${h / 2}H${w}" fill="none" stroke="var(--jo-plank)" stroke-width="7"/></g>`;
/* the engineer, from behind the bench: a coat, a cap, a sheet of paper */
const man = (x, y, s, arm) => at(x, y, s, `<path d="M-27 0Q-30-62-15-76Q0-84 15-76Q30-62 27 0Z" ${c('coat')} class="edge"/><path d="M-6-80H6V-70L0-62L-6-70Z" ${c('text')}/><circle cy="-94" r="14" ${c('skin')}/><path d="M-15-97Q-15-112 0-112Q15-112 15-97L21-94H-15Z" ${c('cap')}/><path d="${arm}" fill="none" stroke="var(--jo-coat)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`);

const SHOP = svg('shop', 'A workshop in Norway, 1903. An engineer stands at a bench and holds up a drawing of a wheel. Through the window: water, hills and a pale sky.',
  `${DEFS}<g class="cut">${room}${windowAt(36, 70, 136, 118)}<path d="M172 90L300 262H60L60 200Z" ${u('beam')} opacity=".5"/>${man(236, 268, 1.35, 'M18-62L44-44L54-66')}<g class="sheet" transform="translate(286 130)"><path d="M0 0H82V62H0Z" ${c('paper')} class="edge"/><circle cx="41" cy="31" r="21" fill="none" stroke="var(--jo-ink)" stroke-width="2.500"/><path d="M41 10V52M20 31H62M26 16L56 46M56 16L26 46" stroke="var(--jo-ink)" stroke-width="1.500"/><circle cx="41" cy="31" r="5" ${c('ink')}/></g><path d="M-900 262H1300V278H-900Z" ${u('wood')}/><path d="M70 262V244H96V262ZM120 262L128 236H140L148 262Z" ${c('metal-3')} class="edge"/></g>
<text x="200" y="26" ${big}>Norway, 1903</text><text x="200" y="314" text-anchor="middle">Ægidius Elling, engineer</text>`);
const FLOW = svg('flow', 'His idea, from the side: six wheels squeeze the air, a fire heats it, and the hot gas turns a turbine wheel on the same shaft.',
  `${at(6, 62, .81, `${engine()}<g class="o-on k-air">${flows('M-4 104H64M-8 128H50M-4 152H64', 'cool')}</g><g class="o-on k-fire">${flame('')}${flows(E.pipes, 'hot')}</g><g class="o-on k-gas">${flows(E.exhaust, 'hot')}</g>`)}<text class="o-on k-air" x="118" y="284" ${big}>compressor</text><text class="o-on k-fire" x="244" y="62" ${big}>fire</text><text class="o-on k-gas" x="306" y="284" ${big}>turbine</text>`);
const bar = (y, w, k, t, m) => `<text x="34" y="${y - 12}" style="font-size:22px">${t}</text><rect x="34" y="${y}" width="332" height="44" rx="6" ${c('top')} class="edge"/><rect class="grow ${m}" x="34" y="${y}" width="${w}" height="44" rx="6" ${c(k)}/>`;
const WANT = svg('want', 'Two bars. The turbine gives some power. The compressor wants more than that.',
  `${bar(92, 214, 'sun', 'the turbine gives', 'g1')}${bar(212, 300, 'cool', 'the compressor wants', 'g2')}<g class="o-on k-more"><path d="M248 84V262" stroke="var(--jo-text)" stroke-width="3" stroke-dasharray="7 6"/><text x="306" y="286" ${big}>too much</text></g>`);
const BOTH = svg('both', 'The engine again. The old compressor wheels and the old turbine wheel give way to new ones.',
  `${at(6, 62, .81, engine({ wheels: `<g class="old">${wheels({ old: 1, less: 9 })}</g><g class="new n1">${wheels()}</g>`, turbine: `<g class="old"><path d="${E.turbine}" ${c('metal-3')} class="edge"/></g><g class="new n2"><path d="${E.turbine}" ${u('brass')} class="edge"/><path class="turn" d="M357 ${E.Y - 38}V${E.Y + 38}"/></g>` }))}<text x="118" y="284" ${big}>new wheels</text><text x="306" y="284" ${big}>new turbine</text>`);
const RUN = svg('run', '27 June 1903, in the morning. The engine runs in the workshop, and air blows out of a hose: 11 horsepower are left over.',
  `<g class="cut">${room}${windowAt(20, 48, 104, 84)}${at(6, 84, .81, `${engine()}${flame('go1')}<g class="go2">${flows('M-4 104H64M-8 128H50M-4 152H64', 'cool')}${flows(E.pipes, 'hot')}${flows(E.exhaust, 'hot')}</g><g class="o-on k-left"><path d="${E.hose}" class="hose"/><path d="${E.nozzle}" ${c('tail')} class="edge"/>${flows('M432 226H476M432 220L472 211M432 232L472 241', 'cool')}</g>`)}</g><text x="200" y="26" ${big}>27 June 1903</text><g class="o-on k-hp"><rect x="222" y="46" width="164" height="46" rx="23" ${c('paper')}/><text class="w" x="304" y="77" text-anchor="middle" style="font-size:22px">11 horsepower</text></g>`);
/* the end: ESN 011, the course's engine, with its compressor lit up */
const ESN = () => { const e = window.JetPics.engineCut({ p: 'jo-e', spin: '.6s' }); return svg('esn', 'ESN 011, the course’s airliner engine, cut open. A ring marks its compressor, and beside it stands a question mark.',
  `<style>${e.css}</style><defs>${e.defs}</defs><g transform="translate(118 176) scale(1.02)" style="--tri-1:var(--jo-text);--tri-2:var(--jo-metal-2);--stage:var(--jo-top)">${e.wall}${e.core}${e.front}<g class="o-on k-ring"><rect x="84" y="-36" width="60" height="72" rx="12" fill="none" stroke="var(--jo-sun)" stroke-width="4"/></g></g><text x="200" y="40" ${big}>ESN 011</text>${ask('ask', 233, 304)}`); };

/* the one table of times; a recording brings its own */
const LINES = [
  { t: 0, scene: 'shop', say: 'Norway, 1903. A Norwegian engineer wants an engine without pistons.', moves: { sheet: 3.11 } },
  { t: 6.08, scene: 'flow', say: 'A compressor squeezes air, fire heats it, and the hot gas turns a turbine.', moves: { air: 1.14, fire: 2, gas: 3.5 } },
  { t: 11.73, scene: 'want', say: 'But the turbine must drive the compressor.', moves: { give: 1.07 } },
  { t: 14.27, scene: 'want', say: 'And the compressor wants more than the turbine can give!', moves: { need: 0.74, more: 1 } },
  { t: 17.56, scene: 'both', say: 'So he changes both.', moves: { one: 0.39, two: 0.75 } },
  { t: 19.42, scene: 'run', say: 'Then, one morning in June, the engine runs, and something is left over!', moves: { runs: 2.29, left: 3.68 } },
  { t: 24.47, scene: 'run', say: 'Eleven horsepower.', moves: { hp: 0 } },
  { t: 26.7, scene: 'esn', say: 'Every squeeze has its price.', moves: { ring: 0.29 } },
  { t: 29.06, scene: 'esn', say: 'What makes it so high?', moves: { ask: 0.25 } }];
const mix = s => s.split(' ').map(m => { const [n, a, p, b] = m.split(','); return `--jo-${n}:color-mix(in srgb,var(--jo-${a}) ${p}%,var(--jo-${b}))`; }).join(';');
const CSS = `.jo{${mix('gold,sun,70,text rose,tail,45,high brown,tail,45,metal-4 pale,sun,45,text plank,brown,72,sun plank2,brown,70,top wall,plank,34,top floor,plank2,70,top hill,high,62,top water,high,60,cold coat,metal-3,55,top cap,metal-4,70,top skin,paper,70,tail')}}
.jo :is([data-x],.k-x){}
.jo:is([data-scene=shop],[data-scene=run]){--jo-back:var(--jo-wall)}
.jo .edge{stroke:var(--jo-top);stroke-width:1.2;stroke-linejoin:round}.jo .pipe{fill:none;stroke:var(--jo-metal-3);stroke-width:14}.jo .hose{fill:none;stroke:var(--jo-tail);stroke-width:8;stroke-linecap:round}
.jo .turn{stroke:var(--jo-top);stroke-width:4;stroke-dasharray:1.6 5;opacity:.7}.jo .flow{fill:none;stroke-width:5;stroke-linecap:round;stroke-dasharray:13 13}
.jo .sheet{translate:0 40px;opacity:0;transition:translate .8s,opacity .3s}.m-sheet .sheet{translate:none;opacity:1}
.jo .grow{transform:scaleX(0);transform-box:fill-box;transform-origin:0 50%;transition:transform 1.1s ease-out}.m-give .g1,.m-need .g2{transform:none}
.jo :is(.new,.old){transition:opacity .6s,transform .7s}.jo .new{opacity:0;transform:translateY(-34px)}.m-one .n1,.m-two .n2{opacity:1;transform:none}.m-one .old:has(+ .n1),.m-two .old:has(+ .n2){opacity:0}
.jo :is(.go1,.go2){opacity:0;transition:opacity .5s}.m-runs :is(.go1,.go2){opacity:1}
.jo .flow{animation:jo-flow .7s linear infinite}.jo .s-flow .turn,.m-runs .s-run .turn,.m-one .s-both .turn{animation:jo-turn .5s linear infinite}
@keyframes jo-flow{to{stroke-dashoffset:-26}}@keyframes jo-turn{to{stroke-dashoffset:-13.2}}
@media (max-height:480px) and (min-width:560px){.jo .cut{clip-path:inset(0 0 0 0)}}`.replace('.jo :is([data-x],.k-x){}\n', '');

window.JetOpen.make({ id: 'c5', lines: LINES, end: 30.36, css: CSS, voice: () => window.C5_OPEN_VOICE, scenes: { shop: SHOP, flow: FLOW, want: WANT, both: BOTH, run: RUN, esn: ESN() },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can work out how hot a real compressor makes the air, how much work its losses cost, and how a turbine wins some of it back. Then you find how hard ESN 011 may squeeze on a hot day.' } });
})();
