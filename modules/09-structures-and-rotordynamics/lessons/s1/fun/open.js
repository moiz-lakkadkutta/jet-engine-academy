/* s1 · the opening: 1995, an engine with fan blades of carbon fibre, and the rule for what holds them. The player is kit/fun/open.js; here are
   the words, the times, the drawings and the card. Every fact is in brief.md ("The opening, fact by fact"): FAA special conditions SC-33-ANE-08,
   Federal Register 60 (25), 7 February 1995, and two pages of GE Aerospace. It never says "first", it names no maker, and it gives nothing away:
   not the speed for twice the pull (step 7), not what helps the root (steps 5 and 8), not the tonnes (step 1). Gold is the pull, as in the lesson. */
(function () {
'use strict';
const { lin, rad, svg, ACROSS } = window.JetOpen.draw, r1 = v => +v.toFixed(1), c = n => `fill="var(--jo-${n})"`, range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const wide = 'x="-900" width="2200"', big = 'text-anchor="middle" style="font-size:22px"', ask = (k, x, y) => `<g class="o-on k-${k}"><circle cx="${x}" cy="${y}" r="29" ${c('paper')}/><text class="w" x="${x}" y="${y + 14}" text-anchor="middle" style="font:400 42px var(--f-serif)">?</text></g>`;
/* a fan from the front, n blades of radius 100: dark carbon, a bright metal edge */
const BL = 'M22-6C42-17 72-25 96-31L99-6C76-1 46 5 22 7Z', EDGE = 'M22-6C42-17 72-25 96-31';
const fan = (n, x, y, k, cls) => `<g transform="translate(${x} ${y}) scale(${k})"><circle r="108" ${c('metal-3')}/><circle r="103" ${c('metal-1')}/><circle r="100.500" ${c('top')}/><g class="${cls}">${range(n, i => `<g transform="rotate(${r1(i * 360 / n)})"><path d="${BL}" fill="url(#jo-cf)" stroke="var(--jo-top)" stroke-width=".8"/><path d="${EDGE}" fill="none" stroke="var(--jo-metal-1)" stroke-width="2.200" stroke-linecap="round"/></g>`)}</g><circle r="24" fill="url(#jo-nose)"/><g class="${cls}"><path d="M0-15A15 15 0 0 1 11 10" fill="none" stroke="var(--jo-text)" stroke-width="3" stroke-linecap="round"/></g></g>`;
const defs = `<defs>${lin('sky', [['0%', 'top'], ['58%', 'high'], ['84%', 'rose'], ['100%', 'sun']])}${lin('wing', [['0%', 'metal-3'], ['100%', 'metal-1']], ACROSS)}${rad('body', [['0%', 'text'], ['55%', 'metal-1'], ['100%', 'metal-3']])}${rad('nose', [['0%', 'metal-1'], ['60%', 'metal-3'], ['100%', 'metal-4']])}${lin('cf', [['0%', 'metal-3'], ['100%', 'metal-4']])}${lin('gold', [['0%', 'pale'], ['100%', 'sun']])}${lin('disc', [['0%', 'metal-3'], ['45%', 'metal-2'], ['100%', 'metal-4']])}</defs>`;

/* 1 · an airliner with two big engines, from the front, in the last light */
const half = s => `<g transform="scale(${s} 1)"><path d="M20 26L196-26L198-20L190-12L30 48Z" fill="url(#jo-wing)"/><path d="M12-22L70-34V-30L14-12Z" fill="url(#jo-wing)"/><path d="M86 6L112-2V24H86Z" ${c('metal-3')}/></g>`;
const SKY = svg('sky', 'Evening, 1995. A big white airliner with two engines comes towards you.', `${defs}<defs><clipPath id="jo-cut"><rect width="400" height="340" rx="16" style="visibility:visible"/></clipPath></defs><g class="cut"><rect ${wide} y="-500" height="760" fill="url(#jo-sky)"/><rect ${wide} y="258" height="700" ${c('top')}/><g ${c('sun')}>${range(7, i => { const k = (i + 1) / 7, y = 262 + 78 * k * k, w = 14 + 190 * k * k; return `<circle cx="${r1(200 - w)}" cy="${r1(y)}" r="${r1(1.4 + 2.6 * k)}"/><circle cx="${r1(200 + w)}" cy="${r1(y)}" r="${r1(1.4 + 2.6 * k)}"/>`; })}</g></g>
<g transform="translate(200 138)"><g class="come"><g class="bob"><path d="M-3-30L-1.500-104H1.500L3-30Z" ${c('tail')}/>${half(1)}${half(-1)}<path d="M-14 40V74M14 40V74" stroke="var(--jo-metal-2)" stroke-width="5"/><circle r="42" fill="url(#jo-body)"/><path d="M-24-14Q0-27 24-14L20-2Q0-9-20-2Z" ${c('top')}/>${fan(22, -99, 36, .36, 'spin')}${fan(22, 99, 36, .36, 'spin')}</g></g></g><text x="200" y="22" ${big}>1995</text>`);

/* 2 · its fan */
const FAN = svg('fan', 'The fan of the engine from the front, turning: 22 wide, dark blades with bright edges.', `${defs}${fan(22, 200, 172, 1.32, 'slow')}<g class="o-on k-n"><text x="200" y="334" ${big}>22 blades</text></g><g class="o-on k-cf"><text x="200" y="18" ${big}>carbon fibre</text></g>`);

/* 3 · one blade, the disc that holds it, and the pull: once, then twice as long */
const arrow = (w, h) => `M${-w / 2} 0V${-h + w * 1.6}H${-w * 1.2}L0 ${-h}L${w * 1.2} ${-h + w * 1.6}H${w / 2}V0Z`;
const upright = `<g transform="rotate(-80.500) scale(1.9)"><path d="${BL}" fill="url(#jo-cf)" stroke="var(--jo-top)" stroke-width=".8"/><path d="${EDGE}" fill="none" stroke="var(--jo-metal-1)" stroke-width="2" stroke-linecap="round"/></g>`;
const PULL = svg('pull', 'One blade in its disc, turning. A golden arrow shows how it pulls outwards. Then the arrow gets twice as long.', `${defs}<g transform="translate(150 316)"><g class="whirl" fill="none" stroke="var(--jo-cool)" stroke-width="3" stroke-linecap="round" opacity=".6">${[96, 132, 168, 204].map((r, i) => `<path d="M${r1(r * Math.cos(-2.3 + i * .05))} ${r1(r * Math.sin(-2.3 + i * .05))}A${r} ${r} 0 0 1 ${r1(r * Math.cos(-1.78))} ${r1(r * Math.sin(-1.78))}"/>`).join('')}</g>${upright}<path d="M-64 0A64 64 0 0 1 64 0V30H-64Z" fill="url(#jo-disc)" stroke="var(--jo-top)"/><path d="M-13-50H13L18-34H-18Z" ${c('metal-1')}/></g>
<g transform="translate(290 270)"><path class="grow" d="${arrow(26, 104)}" fill="url(#jo-gold)"/><g class="o-on k-twice"><path d="${arrow(26, 104)}" fill="url(#jo-gold)" transform="translate(0 -110)"/></g></g><text x="290" y="298" ${big}>pull</text><g class="o-on k-twice"><text x="348" y="112" ${big}>twice</text></g>`);

/* 4 · the question */
const ASK = svg('ask', 'A blade hangs from its root. What hangs from the blade is a question mark.', `${defs}<rect x="110" y="6" width="180" height="22" rx="5" fill="url(#jo-disc)"/><g class="bob"><g transform="translate(200 -6) rotate(99.500) scale(1.600)"><path d="${BL}" fill="url(#jo-cf)" stroke="var(--jo-top)" stroke-width=".8"/><path d="${EDGE}" fill="none" stroke="var(--jo-metal-1)" stroke-width="2" stroke-linecap="round"/></g><path d="M200 150V214" stroke="var(--jo-metal-1)" stroke-width="4"/><path d="M150 214H250L268 304H132Z" fill="url(#jo-gold)"/>${ask('q', 200, 262)}</g>`);
const E = window.S1_ENGINE, ESN = svg('esn', 'ESN 011, the course’s big airliner engine, cut open, and a question mark beside it.', `<image href="${E.src}" x="2" y="22" width="396" height="${r1(396 * E.h / E.w)}"/><text x="318" y="42" ${big}>ESN 011</text>${ask('ours', 334, 286)}`);

/* the one table of times; a recording brings its own */
const LINES = [
  { t: 0, scene: 'sky', say: 'It is 1995. A new engine is ready for a big airliner.', moves: { come: 2.51 } },
  { t: 5.18, scene: 'fan', say: 'Its fan has 22 blades. And they are special.', moves: { n: 0.93 } },
  { t: 9.09, scene: 'fan', say: 'They are made of carbon fibre.', moves: { cf: 1.08 } },
  { t: 11.71, scene: 'pull', say: 'At full speed, each blade pulls hard on the disc that holds it.', moves: { grow: 1.53 } },
  { t: 15.74, scene: 'pull', say: 'So there is a rule. The disc and the root must hold... twice the highest pull!', moves: { twice: 3.21 } },
  { t: 21.25, scene: 'ask', say: 'But how hard does one blade pull?', moves: { q: 0.38 } },
  { t: 23.66, scene: 'esn', say: 'Let’s ask our own engine, ESN 011.', moves: { ours: 0.43 } }];
const mix = s => s.split(' ').map(m => { const [n, a, p, b] = m.split(','); return `--jo-${n}:color-mix(in srgb,var(--jo-${a}) ${p}%,var(--jo-${b}))`; }).join(';');
const CSS = `.jo{${mix('rose,tail,50,high pale,sun,55,text dusk,high,55,top')};--jo-back:linear-gradient(var(--jo-top),var(--jo-dusk) 52%,var(--jo-top))}.jo[data-scene=sky]{--jo-back:var(--jo-top)}
.jo .spin{animation:jo-turn .7s linear infinite}.jo .slow{animation:jo-turn 5s linear infinite}.jo .whirl{animation:jo-whirl .7s ease-out infinite}
.jo .come{transform:scale(.62);transition:transform 2.4s cubic-bezier(.2,.4,.3,1)}.m-come .come{transform:none}.jo .grow{transform:scaleY(.05);transition:transform 1s ease-out}.m-grow .grow{transform:none}
@keyframes jo-turn{to{transform:rotate(360deg)}}@keyframes jo-whirl{from{transform:rotate(-14deg);opacity:0}50%{opacity:.6}to{transform:rotate(12deg);opacity:0}}
@media (prefers-reduced-motion:reduce){.jo :is(.come,.grow){transform:none}}
@media (max-height:480px) and (min-width:560px){.jo .cut{clip-path:url(#jo-cut)}}`;   // a phone on its side: the words stand beside the sky, not on it
window.JetOpen.make({ id: 's1', lines: LINES, end: 26.59, css: CSS, voice: () => window.S1_OPEN_VOICE, safe: { from: 4, to: 4, text: 'The engine passed: it was certified in February 1995.' },
  scenes: { sky: SKY, fan: FAN, pull: PULL, ask: ASK, esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can work out how hard a spinning blade pulls, what that does to its root, and what holds all the blades. Then you give a blade the shape that holds twice the pull.' } });
})();
