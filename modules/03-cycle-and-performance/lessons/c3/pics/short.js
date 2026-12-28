/* c3 pictures · the phone drawings (lesson.js picNarrow, and Practise on a phone). A phone's stage leaves a Watch picture as little
   as 288 x 70 px, so each is about 4 times as wide as high and holds at most four lines of words. The words are placed by hand and
   pinned (a transform on each label): the player moves or drops a label it finds crowded, but leaves a pinned one alone.
   Same cues, same descriptions and same answers as the picture each stands for; test/labels.mjs checks them down to 320 x 640. */
(function () {
'use strict';
const C = window.C3, P = window.C3P, { cue, svg, hatchDef, arrow, lanes, d, f } = P;
const t = (x, y, s, cls, a) => P.txt(x, y, s, cls, a).replace('<text ', '<text transform="translate(0)" '), n = v => v.toFixed(1), pc = v => `${f(100 * v)} %`, pc1 = v => `${f(100 * v, 1)} %`;
const of = (p, k = 'aria-label') => (p.match(new RegExp(`${k}="([^"]*)"`)) || [])[1];
/* each is drawn when it is first asked for: the pages load the picture files in different orders */
const draw = o => Object.entries(o).forEach(([k, g]) => { let v; Object.defineProperty(P, k, { enumerable: true, get: () => v || (v = g()) }); });
/* the small engine at a small size: scaled whole, so it keeps its shape, with lines as thick as elsewhere */
const engine = (x, y, r, k) => `<g class="se" transform="translate(${x} ${y}) scale(${k})">${P.engine(0, 0, r)}</g>`, split = (...a) => P.split(...a), fan = (...a) => P.fan(...a);
/* the larger and the low drawing of one moment in one picture: the window's height shows one of them, so a phone that is turned gets the
   drawing for its new shape without a new step. On a small upright phone a step that asks nothing gives its picture most of the screen (unit.js: .u-lean):
   there the larger one shows. low: the low drawing's name. Each keeps its own definitions and styles; what a style says of its picture's root goes to its own part */
const PAIR = {}; P.phone = (k, { low = k + 'S' } = {}) => PAIR[k + low] || (PAIR[k + low] = (() => { const A = P[k], B = P[low], cls = (A.match(/^<svg class="c3 ?([^"]*)"/) || [])[1], part = (s, c, own) => { const h = s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>')); return `<g class="${c}">${own ? h.split(`svg.c3.c3.${own}`).join(`svg.c3.c3 .${c}`) : h}</g>`; };
  return `${A.slice(0, A.indexOf('>') + 1)}<style>@media (max-height:839.98px){:where(html:not(.u-lean)) svg.c3.c3 .tall{display:none}}@media (min-height:840px){svg.c3.c3 .low{display:none}}:where(html.u-lean) svg.c3.c3 .low{display:none}</style>${part(A, 'tall', cls)}${part(B, 'low', 'c3short')}</svg>`; })());
const CSS = 'svg.c3.c3.c3short text{font-size:25px}svg.c3.c3 .se path{vector-effect:non-scaling-stroke;stroke-width:1.6}', pic = (h, from, body, o = {}) => svg(480, h, of(from), body, { cls: 'c3short', css: CSS + (o.css || ''), defs: (o.defs || '') + hatchDef('c3s'), stage: of(from, 'data-stage'), done: of(from, 'data-label-done') });

/* steps 1 and 2: the engine at the left, the fuel's power and its bar beside it */
{ const X = 206, W = 270, B = W * C.ov;
  draw({ hookS: () => { const { ENGINE, DEFS, CSS: css, by } = P.hookParts; return pic(102, P.hook, `<g transform="translate(0 -5) scale(.4)">${ENGINE}</g>${cue(0, by('bar', t(X, 22, `fuel ${f(C.Wf, 2)} kg/s`)))}${cue(1, `${by('bar', t(X, 50, `fuel ${f(C.fuel, 1)} MW`, 'b'))}<rect data-obj="bar" x="${X}" y="60" width="${W}" height="16" rx="2" class="fuelbar"/>`)}
  ${cue(3, `<g class="q0">${by('bar', t(X, 101, 'to push: ?', 'b'))}</g>`)}<g class="q1">${by('bar', t(X, 101, 'pushes', 'b'))}${by('bar', t(X + W, 101, 'does not push', 'k', 'end'))}<rect x="${n(X + B)}" y="59" width="${n(W - B + 1)}" height="18" style="fill:var(--stage,var(--surface))"/><rect x="${n(X + B)}" y="61" width="${n(W - B - 1)}" height="14" class="ln2" style="fill:url(#c3s)"/></g>`, { defs: DEFS, css }); } }); }

/* steps 3, 4, 5 and 12: the fuel's power as one bar that splits; the added part is a second bar under it that splits again. One scale */
{ const W = 480, A = W * C.th, T = A * C.pr, bar = (x, y, w, cls) => `<rect x="${n(x)}" y="${y}" width="${n(w)}" height="16" ${cls ? `class="${cls}"` : 'fill="url(#c3s)"'}/><rect x="${n(x)}" y="${y}" width="${n(w)}" height="16" class="ln2"/>`, two = v => `${f(v, 2)} MW`;
  const fuel = bar(0, 28, W, 'tint'), add = bar(0, 28, A, 'tint'), heat = `<rect x="${n(A)}" y="28" width="${n(W - A)}" height="16" style="fill:var(--stage,var(--surface))"/>${bar(A, 28, W - A)}`, push = bar(0, 54, T, 'solid pu'), wake = `<rect x="${n(T)}" y="54" width="${n(A - T)}" height="16" class="wk"/>${bar(T, 54, A - T)}`;
  const four = (from, body) => pic(98, from, body);
  draw({ firstS: () => four(P.first, `${fuel}${t(0, 20, `fuel ${two(C.fuel)}`, 'b')}${cue(3, add)}${cue(4, t(0, 70, `added ${two(C.add)}`, 'b'))}${cue(5, heat + t(A + 12, 70, `heat ${two(C.heat)}`, 'b'))}`) });
  draw({ askThS: () => four(P.askTh, `${add}${heat}${t(0, 20, 'fuel')}${t(0, 70, `added ${two(C.add)}`, 'b')}${t(A + 12, 70, 'heat', 'k')}<g class="q0">${t(0, 97, '? % of the fuel', 'b')}</g><g class="q1">${t(0, 97, `${pc1(C.th)} of the fuel`, 'b')}</g>`) });
  draw({ secondS: () => four(P.second, `${add}${heat}${t(0, 20, `added ${two(C.add)}`, 'b')}${t(480, 20, 'heat', 'k', 'end')}${cue(2, push)}<g class="q0">${cue(2, t(0, 97, 'thrust power ? MW', 'b'))}</g><g class="q1">${t(0, 97, `thrust power ${two(C.push)}`, 'b')}${wake}${t(A + 12, 71, `wake ${two(C.wake)}`, 'b')}</g>`) });
  /* Practise's own figures on a phone (pics/stream.js, pics/eta.js have the wide ones): names only, no values, no sentence cues */
  draw({ heatStillS: () => pic(76, P.heatStill, `${fuel}${add}${heat}${t(0, 20, 'fuel power')}${t(0, 70, 'added to the air', 'b')}${t(A + 12, 70, 'left as heat', 'k')}`) });
  draw({ chainStillS: () => four(P.chainStill, `${fuel}${add}${heat}${push}${wake}${t(0, 20, 'fuel power')}${t(480, 20, 'left as heat', 'k', 'end')}${t(0, 97, 'thrust power', 'b')}${t(A + 12, 71, 'left in the wake', 'k')}`) });
  draw({ fansStillS: () => pic(104, P.fansStill, `<path class="ax" d="M0 97H480"/>${fan(66, 66, 30)}${t(108, 56, 'old fan')}${t(108, 86, 'old air flow', 'k')}${fan(298, 51, 45)}${t(354, 46, 'D = ?', 'b')}${t(354, 80, 'more air', 'k')}`) });
  draw({ askOvS: () => four(P.askOv, `${add}${heat}${push}${wake}${t(0, 20, `first job ${pc1(C.th)}`)}${t(480, 20, 'heat', 'k', 'end')}<g class="q0">${t(A + 12, 71, `second job ${two(C.push)}`)}${t(0, 97, 'share of the fuel: ? %', 'b')}</g><g class="q1">${t(A + 12, 71, `second job ${pc1(C.pr)}`)}${t(0, 97, `share of the fuel: ${pc1(C.ov)}`, 'b')}</g>`) }); }

/* steps 7 to 10, and Practise on a phone: one jet, then each power as words with its bar beside them */
{ const X = 292, W = 188, row = (y, a, b) => `${t(0, y, a)}${b ? t(94, y, b, 'b') : ''}`;
  const one = (from, v, at, s) => { const g = (n, h) => at ? cue(at[n], h) : h, num = !!v.m, ex = num ? 132 : 98, y1 = num ? 50 : 54, y2 = num ? 77 : 89;
    return pic(y2 + 21, from, `${engine(ex, 12, 26, .4)}${g(0, num ? `${t(0, 20, v.V0, 'b')}${arrow(98, 12, 122, 12)}${arrow(ex + 44, 12, ex + 118, 12)}${t(ex + 136, 20, v.Vj, 'b')}${t(480, 20, v.m, 'b', 'end')}` : `${t(0, 20, v.V0, 'b')}${arrow(38, 12, 86, 12)}${arrow(142, 12, 420, 12)}${t(440, 20, v.Vj, 'b')}`)}
  ${g(1, `${row(y1, 'added:', v.add)}<rect x="${X}" y="${y1 - 15}" width="${W}" height="14" class="tint"/><rect x="${X}" y="${y1 - 15}" width="${W}" height="14" class="ln2"/>`)}${g(2, `${row(y2, 'pushes:', v.push)}${split(X, y2 - 15, W, 14, s, 'c3s')}${t(480, y2 + 21, 'wake', 'k', 'end')}`)}`); }, T = k => P.oneText[k];
  /* a short phone: the board's fraction takes the height, and it has the formulas. One line for the jet, one for the bar */
  const slim = (from, at) => { const g = (n, h) => at ? cue(at[n], h) : h; return pic(54, from, `${engine(98, 12, 26, .4)}${t(0, 20, 'V₀', 'b')}${arrow(38, 12, 86, 12)}${arrow(142, 12, 330, 12)}${t(346, 20, 'Vj', 'b')}${g(0, `<rect x="110" y="33" width="282" height="14" class="tint"/><rect x="110" y="33" width="282" height="14" class="ln2"/>`)}${g(1, `${t(0, 48, 'pushes')}${split(110, 33, 282, 14, C.one.eta, 'c3s')}${t(480, 48, 'wake', 'k', 'end')}`)}`); };
  draw({ oneXS: () => slim(P.one, [0, 1]), oneAskXS: () => slim(P.oneAsk) });
  draw({ oneNumS: () => one(P.oneNum, T('num'), [1, 4, 5], C.one.eta), oneS: () => one(P.one, T('sym'), [null, 0, 1], C.one.eta), oneAskS: () => one(P.oneAsk, T('sym'), null, C.one.eta), oneStillS: () => one(P.oneStill, T('sym'), null, .62), oneOwnS: () => one(P.oneOwn, T('own'), null, .62) }); }

/* step 11: the same curve; the axis is the ratio by its letters, as on the board */
{ const X = r => 56 + 106 * (r - 1), Y = e => 78 - 68 * e, pts = Array.from({ length: 61 }, (_, i) => { const r = 1 + i / 20; return [X(r), Y(2 / (1 + r))]; });
  const mark = (r, e) => `<path class="dash" d="M${n(X(r))} ${n(Y(e) + 7)}V78"/><circle class="pt" cx="${n(X(r))}" cy="${n(Y(e))}" r="5"/>`;
  draw({ etaS: () => pic(104, P.eta, `<path class="ax" d="M56 8V78H400"/>${[1, 2, 3, 4].map(r => `<path class="ax" d="M${X(r)} 78v5"/>${t(X(r), 103, f(r), 'k', 'middle')}`).join('')}${[.5, 1].map(e => `<path class="ax" d="M50 ${Y(e)}h6"/>${t(46, Y(e) + (e === 1 ? 9 : 10), f(100 * e), 'k', 'end')}`).join('')}${t(480, 103, 'Vj/V₀', '', 'end')}<g class="q0"><path class="dash" d="M${X(1)} 10V78"/>${t(X(1) + 12, 50, 'equal speeds: ?', 'b')}</g><g class="q1">
  ${cue(0, `<path class="ln draw" pathLength="1" d="${d(pts)}"/>`)}${cue(1, `<circle class="pt" cx="${X(1)}" cy="${Y(1)}" r="5"/>`)}${cue(2, `${mark(C.tj.x, C.tj.eta)}${t(X(C.tj.x) + 10, 73, `turbojet: ${pc(C.tj.eta)}`, 'b')}`)}${cue(3, `${mark(C.one.x, C.pr)}${t(X(C.one.x) + 14, 16, `ESN 011: ${pc(C.pr)}`, 'b')}`)}</g>`) }); }

/* step 6: the wide fan above, the narrow engine under it */
{ const v = x => (36 / (x * .085)).toFixed(2), X = 262, W = 216, row = (y, j, V, r, k, q0, extra, h) => [`${t(0, y + 22, `${f(j.m)} kg/s at ${f(V)} m/s`)}${engine(8, y + 52, r, .6)}${lanes(72, y + 52, h, 156, k, 36, v(V))}`, t(X + 28, y + 60, q0, 'b'), `${t(X, y + 22, extra, extra === 'power added' ? 'k' : 'b')}${split(X, y + 32, W * j.add / C.tj.add, 14, j.eta, 'c3s')}${t(480, y + 71, `${pc(j.eta)} pushes`, 'b', 'end')}`];
  draw({ twoS: () => { const a = row(0, C.one, C.one.Vj, 31, 4, 'fuel: ?', 'power added', 15), b = row(77, C.tj, C.A.VTJ, 13, 2, 'fuel: ?', `${f(C.moreFuel)} % more fuel`, 5);
    return pic(150, P.two, `${cue(2, a[0])}${cue(3, b[0])}<g class="q0">${a[1]}${b[1]}</g><g class="q1">${a[2]}${b[2]}</g>`); } }); }

/* step 13: the fans to one scale, each with its numbers beside it */
{ const K = 11, base = 94;
  draw({ limitS: () => { let x = 4; const all = [{ e: C.one.eta, d: C.D0 / 100 }, ...C.steps]; return pic(98, P.limit, `<path class="ax" d="M0 ${base + 1}H480"/>${t(0, 20, 'the same thrust')}${cue(5, t(480, 20, 'heavier, more drag', 'k', 'end'))}${all.map(({ e, d: D }, i) => { const r = D * K / 2, cx = x + r, tx = x + 2 * r + 10; x = tx + 90; return cue([0, 3, 4][i], `${fan(cx, base - r, r)}${t(tx, 59, pc(e), 'b')}${t(tx, 87, `${f(D, 1)} m`, 'k')}`); }).join('')}`); } }); }
})();
