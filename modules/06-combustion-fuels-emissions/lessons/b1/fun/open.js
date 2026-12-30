/* b1 · the opening. The player is kit/fun/open.js. Facts: trails of smoke at take-off and landing, growing public concern, a state's court case against seven airlines
   (Congressional Record, US Senate, 10 December 1969, p. 38210); new combustors with a leaner front made the smoke invisible (H. Butze, NASA TM X-68000, 1971, on
   short-range jets with engines at the tail and under the wing). Ours: the city, the people, the jet's shape. No airline's or maker's name, no person, no health claim, no hint at
   the answer: the picture of the changed part shows no air. */
(function () {
'use strict';
const { lin, svg, ACROSS } = window.JetOpen.draw, r1 = v => +v.toFixed(1), c = n => `fill="var(--jo-${n})"`, u = n => `fill="url(#jo-${n})"`, range = (n, f) => Array.from({ length: n }, (_, i) => f(i)), wide = 'x="-900" width="2200"';
const big = 'text-anchor="middle" style="font-size:22px"', ask = (k, x, y, r = 29) => `<g class="o-on k-${k}"><circle cx="${x}" cy="${y}" r="${r}" ${c('paper')}/><text class="w" x="${x}" y="${y + r / 2}" text-anchor="middle" style="font:400 ${r * 1.45}px var(--f-serif)">?</text></g>`;
/* a jet of the time from the side, climbing to the right: engines at its tail */
const jet = (x, y, k, a = -14) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M-62-6L-84-38H-68L-40-8Z" ${u('tail')}/><path d="M-88-42H-56L-60-37H-86Z" ${c('metal-2')}/><path d="M-74-4Q-60-11-30-12H52Q74-12 84-1Q76 8 52 9H-40Q-62 6-74-4Z" ${u('hull')}/><path d="M56-8H68L72-4H56Z" ${c('top')}/><path d="M-44-5H50" stroke="var(--jo-metal-4)" stroke-width="2.400" stroke-dasharray="3 4"/><path d="M8 3H28L-22 26H-32Z" ${c('metal-3')}/><rect x="-62" y="-12" width="28" height="10" rx="5" ${c('metal-3')} stroke="var(--jo-top)" stroke-width="1"/></g>`;
/* houses in a row: x, width, height; lit windows */
const city = (y, k, s, fill) => range(46, i => { const w = 26 + (i * 17 + s) % 24, h = (24 + (i * 37 + s * 13) % 70) * k, x = -520 + i * 32; return `<rect x="${x}" y="${r1(y - h)}" width="${w}" height="${r1(h + 60)}" ${c(fill)}/>${fill === 'near' ? range(Math.floor(h / 15), j => (i * 7 + j * 5) % 3 ? '' : `<rect x="${x + 6 + (j % 2) * 9}" y="${r1(y - h + 7 + j * 13)}" width="5" height="7" ${c('sun')} opacity=".85"/>`).join('') : ''}`; }).join('');
const sky = `<rect ${wide} y="-300" height="700" ${u('sky')}/>${city(292, .9, 5, 'far')}${city(326, 1, 11, 'near')}<rect ${wide} y="320" height="400" ${c('near')}/>`;
/* a trail: soft black puffs along the line behind the jet, thicker and paler with age */
const trail = (x, y, n, k) => `<g ${c('smoke')}>${range(n, i => { const t = i / n; return `<ellipse class="puff" style="--d:${r1(i * .06)}s" cx="${r1(x - i * 15 * k)}" cy="${r1(y + i * 3.9 * k + Math.sin(i * 1.7) * 3)}" rx="${r1((9 + t * 20) * k)}" ry="${r1((5 + t * 13) * k)}" opacity="${(.9 - t * .5).toFixed(2)}"/>`; }).join('')}</g>`;
const G = (id, s, a) => lin(id, s.split(' ').map(q => q.split(',')).map(([o, n, p]) => [o + '%', n, p]), a);
const DEFS = `<defs>${G('sky', '0,top 45,high 78,rose 100,gold')}${G('hull', '0,text 45,metal-1 100,metal-3')}${G('tail', '0,metal-1 100,metal-3', ACROSS)}${G('shell', '0,metal-1 50,metal-3 100,metal-4')}</defs>`;
const TRAILS = svg('trails', 'Evening over a city in 1969. A jet airliner climbs away, and a long black trail of smoke hangs behind it. A second trail hangs in the sky.', `${DEFS}${sky}<g class="o-on k-trail">${trail(76, 60, 26, .62)}</g><g class="climb"><g class="o-on k-trail">${trail(214, 142, 34, 1)}</g>${jet(276, 122, .86)}</g>`);
/* people from behind, looking up; one points */
const man = (x, h, coat, arm) => `<g transform="translate(${x} 330) scale(${h})"><path d="M-17-62Q0-76 17-62L20 10H-20Z" ${c(coat)}/><path d="${arm}" stroke="var(--jo-${coat})" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="2" cy="-84" r="12.500" ${c('skin')}/><path d="M-11-83A12.500 12.500 0 0 1 10-94Q-2-88-3-74Q-10-75-11-83Z" ${c('hair')}/></g>`;
const DOWN = 'M-16-56L-22-20';
const PEOPLE = svg('people', 'People stand in a street and look up at the black smoke. One of them points at it.', `${sky}${trail(420, 40, 40, 1.1)}<g class="crowd">${man(90, 1.15, 'coat1', DOWN)}${man(168, 1.3, 'coat2', 'M14-56L40-92L58-118')}${man(248, .92, 'coat3', 'M12-56L20-34')}${man(316, 1.2, 'coat1', DOWN)}</g><rect ${wide} y="326" height="300" ${c('top')}/>`);
/* the engine from the side, long and slim as they were, cut open: one part lights up */
const part = 'M196 138H262L272 150V178L262 190H196L188 178V150Z';
const ENGINE = svg('engine', 'A long, slim jet engine of that time. One part in its middle lights up: the part where the fire is.', `<path d="M34 118Q44 104 76 104H300L372 134V194L300 224H76Q44 224 34 210Z" ${u('shell')}/><path d="M52 126H300L352 144V184L300 202H52Z" ${c('top')}/>${range(9, i => `<rect x="${64 + i * 13}" y="${128 + i * 1.8}" width="6" height="${r1(72 - i * 3.6)}" rx="2" ${c('metal-2')}/>`).join('')}${range(4, i => `<rect x="${284 + i * 13}" y="${r1(142 - i * 1.6)}" width="6" height="${r1(44 + i * 3.200)}" rx="2" ${c('metal-2')}/>`).join('')}<rect x="60" y="160" width="286" height="8" ${c('metal-3')}/><path d="${part}" ${c('metal-3')}/><g class="o-on k-glow"><path d="${part}" ${c('gold')} stroke="var(--jo-text)" stroke-width="3"/><path class="bob" d="M230 184C214 180 214 164 222 154C224 160 228 160 229 158C226 148 232 142 238 140C238 150 250 156 248 170C248 180 240 184 230 184Z" ${c('deep')}/></g><text class="o-on k-glow" x="230" y="262" ${big}>the fire is here</text>`);
const CLEAN = svg('clean', 'The same evening sky over the city. A jet climbs away, and there is no smoke behind it.', `${sky}<g class="fade">${trail(214, 142, 34, 1)}</g><g class="climb2">${jet(276, 122, .86)}</g>`);
const flame = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="bob" d="M0 0C-42-6-52-50-28-82C-24-66-14-60-8-64C-22-98 0-128 18-144C14-112 52-90 48-48C48-18 28 0 0 0Z" ${u('fire')}/><path d="M2-6C-16-10-20-32-8-46C-4-38 2-38 4-42C6-56 12-60 16-64C16-48 28-40 26-24C25-12 14-6 2-6Z" ${c('text')} opacity=".8"/></g>`;
const ASK = svg('why', 'A flame with black smoke above it, and a question mark.', `<defs>${G('fire', '0,rose 45,gold 100,sun')}</defs><g ${c('smoke2')}>${range(9, i => `<ellipse class="puff" style="--d:${r1(i * .08)}s" cx="${r1(138 + Math.sin(i * 1.3) * 12 + i * 3)}" cy="${128 - i * 17}" rx="${18 + i * 4}" ry="${12 + i * 2}" opacity="${(.95 - i * .07).toFixed(2)}"/>`).join('')}</g>${flame(130, 284, 1.05)}${ask('ask', 286, 176, 44)}`);
const OURS = svg('ours', 'ESN 011, the course’s big airliner engine, cut open. A flame burns in its middle, and a question mark stands beside it.', `<path d="M40 92Q60 64 120 64H250L300 92V248L250 276H120Q60 276 40 248Z" ${u('shell')}/><path d="M56 104Q72 82 122 82H244L276 100V240L244 258H122Q72 258 56 236Z" ${c('top')}/><path d="M110 128H262L352 150V190L262 212H110Z" ${c('metal-3')}/><path d="M118 138H258L338 156V184L258 202H118Z" ${c('top')}/><rect x="66" y="88" width="14" height="164" rx="6" ${c('metal-1')}/><path d="M62 170Q70 150 98 146V194Q70 190 62 170Z" ${c('metal-2')}/>${range(5, i => `<rect x="${126 + i * 12}" y="${142 + i * 2}" width="6" height="${56 - i * 4}" rx="2" ${c('metal-2')}/>`).join('')}${range(3, i => `<rect x="${262 + i * 14}" y="${150 - i}" width="6" height="${40 + i * 2}" rx="2" ${c('metal-2')}/>`).join('')}<g class="o-on k-lit">${flame(222, 194, .34)}</g><text x="190" y="306" ${big}>ESN 011</text>${ask('needs', 346, 92, 32)}`);

/* the one table of times; a recording brings its own */
const LINES = [
  { t: 0, scene: 'trails', say: 'This really happened.', moves: { climb: 0.43 } },
  { t: 1.84, scene: 'trails', say: 'It is 1969, and jets climb away over the city.' },
  { t: 5.92, scene: 'trails', say: 'Behind them hang long, black trails of smoke.', moves: { trail: 0.64 } },
  { t: 9.55, scene: 'people', say: 'People on the ground have had enough!', moves: { crowd: 0 } },
  { t: 11.91, scene: 'engine', say: 'So engineers go back to one part of the engine... the part where the fire is.', moves: { glow: 3.14 } },
  { t: 16.31, scene: 'clean', say: 'They change that part, not the fuel... and the black trails are gone.', moves: { fade: 2.36 } },
  { t: 20.77, scene: 'why', say: 'So why does a fire make smoke?', moves: { ask: 0.43 } },
  { t: 23.64, scene: 'ours', say: 'Our own engine has a fire in it, too.', moves: { lit: 0.9 } },
  { t: 26.2, scene: 'ours', say: 'Let’s find out what a fire needs!', moves: { needs: 0.22 } }];
const mix = s => s.split(' ').map(m => { const [n, a, p, b] = m.split(','); return `--jo-${n}:color-mix(in srgb,var(--jo-${a}) ${p}%,var(--jo-${b}))`; }).join(';');
const CSS = `.jo{${mix('rose,tail,50,high gold,sun,74,tail deep,tail,60,top far,high,55,metal-4 near,top,88,high smoke,top,82,metal-4 smoke2,metal-3,72,top skin,sun,34,text hair,top,70,metal-4 coat1,high,70,metal-3 coat2,tail,55,top coat3,metal-3,70,sun')};--jo-back:var(--jo-top)}
.jo .climb,.jo .climb2{transition:transform 5s ease-out;transform:translate(-90px,34px)}.m-climb .climb,.m-fade .climb2{transform:none}
.jo .fade{transition:opacity 1.6s ease-out}.m-fade .fade{opacity:0}
.jo .crowd{transition:transform .8s ease-out;transform:translateY(14px)}.m-crowd .crowd{transform:none}
.jo .puff{transform-box:fill-box;transform-origin:50% 50%;animation:jo-puff 2.4s ease-in-out var(--d) infinite alternate}
@keyframes jo-puff{to{transform:scale(1.08,1.14)}}`;
window.JetOpen.make({ id: 'b1', lines: LINES, end: 27.64, css: CSS, voice: () => window.B1_OPEN_VOICE, scenes: { trails: TRAILS, people: PEOPLE, engine: ENGINE, clean: CLEAN, why: ASK, ours: OURS },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.', can: 'At the end you can work out how much air any fuel needs, what comes out of the fire, and what is left over. Then you clear the smoke from a flame.' } });
})();
