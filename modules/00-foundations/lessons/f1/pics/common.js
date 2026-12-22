/* f1 pictures · common: the arrowhead, the picture style and the small builders every f1 picture shares.
   Classes: .k label ink-2, .n neutral ink, .a the accent (only what the voice is on now), .u a unit token, .cut the
   stroke that cancels a unit, .bar / .need / .ghost the fuel bars. Quantity colours (data-q) are kit/ui/tokens.css --q-*.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.F1P. */
(function () {
'use strict';
const LP = window.LP, f = LP.f, P = window.F1P = window.F1P || {};
const ARROWM = id => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>`;
const STYLE = `.pic svg text{font:18px var(--f-ui);stroke:none;fill:var(--tri-1,var(--ink))}.pic svg .k{fill:var(--tri-2,var(--ink-2))}.pic svg .n{fill:var(--tri-1,var(--ink))}.pic svg text.a{fill:var(--tri-1,var(--ink));font-weight:600}.pic svg .lp-hi text,.pic svg text.lp-hi,.pic svg .lp-hi tspan{fill:var(--tri-a,var(--accent-text))}.pic svg .big{font:500 24px var(--f-mono,monospace)}.pic svg .m{font-family:var(--f-mono,monospace)}.pic svg .sm{font-size:18px}.pic svg .ser{font:italic 22px var(--f-serif,serif)}.pic svg .u{fill:var(--tri-1,var(--ink));font-style:italic}.pic svg .cut{stroke:var(--tri-1,var(--ink));stroke-width:2;stroke-linecap:round;opacity:.85}.pic svg .ln{stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none}.pic svg .frl{stroke:var(--tri-1,var(--ink));stroke-width:1.5}.pic svg .box{fill:var(--stage-raise,var(--surface));stroke:var(--tri-2,var(--ink-2));stroke-width:1.5}.pic svg .bar{fill:var(--tri-2,var(--ink-2));opacity:.8}.pic svg .ghost{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2;stroke-dasharray:6 5}.pic svg .need{stroke:var(--tri-1,var(--ink));stroke-width:2.5;stroke-dasharray:2 4}.pic svg .ax{stroke:var(--tri-l,var(--line));stroke-dasharray:4 5;stroke-width:1.5}.pic svg [data-q] line,.pic svg [data-q] path{stroke:var(--q);stroke-width:3;fill:none}.pic svg [data-q] text{fill:var(--q)}.pic svg [data-q=blade]{--q:var(--q-blade)}.pic svg [data-q=axial]{--q:var(--q-axial)}.pic svg [data-q=rel]{--q:var(--q-rel)}.pic svg [data-q=swirl]{--q:var(--q-swirl)}.pic svg .rev{opacity:0;visibility:hidden}main:has(.ask .go:not([hidden])) .rev{opacity:1;visibility:visible;transition:opacity var(--t-med,.4s)}@media (prefers-reduced-motion:reduce){.pic svg .rev,.pic svg .unrev{transition:none}}main:has(.ask .go:not([hidden])) .unrev{opacity:0;visibility:hidden}
@media (max-width:600px){.pic svg text{font-size:22px}.pic svg .sm{font-size:21px}.pic svg .big{font-size:26px}}`;
const CW = 10.8;   // a character of the 18 px mono font: chains are set in mono so a cancelling stroke lands on its unit
/* a <text>; x, y, words, class, anchor */
const T = (x, y, s, cls = '', a = '') => `<text x="${x}" y="${y}"${cls ? ` class="${cls}"` : ''}${a ? ` text-anchor="${a}"` : ''}>${s}</text>`;
/* a mono token held to exactly n characters' width, so the next token and any cancel stroke land where computed */
const TM = (x, y, s, cls) => String(s) === '' ? '' : `<text x="${x}" y="${y}" class="${cls}" textLength="${(String(s).length * CW).toFixed(1)}" lengthAdjust="spacingAndGlyphs">${s}</text>`;
/* a group cued to the voice: at = sentence that draws it in, hi = sentence that highlights it */
const G = (h, at, hi, ex = '') => { if (hi == null && at != null && at > 0) hi = at; return `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}${ex}>${h}</g>`; };
/* one fraction card at x (its left edge), centred on y: top [number, unit] over bottom [number, unit].
   cut: the sentence at which the unit on top (cut.t) or underneath (cut.b) is struck through. Width returned as .w. */
const frac = (x, y, top, bot, cut = {}) => {
  const w = Math.max(...[top, bot].map(([n, u]) => (String(n).length + u.length) * CW + (n === '' ? 12 : 20)), 40);
  const row = ([n, u], yy, c, rep) => { const nx = String(n).length * CW, gap = n === '' ? 0 : CW, tot = nx + gap + u.length * CW, x0 = x + (w - tot) / 2, ux = x0 + nx + gap;
    return TM(x0, yy, n, 'm n') + TM(ux, yy, u, 'm u') + (c == null ? '' : G(`<line x1="${ux - 2}" y1="${yy + 3}" x2="${ux + u.length * CW + 2}" y2="${yy - 15}" class="cut"/>`, c))
      + (rep ? G(TM(ux, yy - 24, rep.s, 'm u'), rep.at) : ''); };
  return { w, h: row(top, y - 8, cut.t, cut.rt) + `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" class="frl"/>` + row(bot, y + 22, cut.b) };
};
/* a chain of cards and operators across a row: items are {t, b, cut} (a fraction), {n, u, cut} (a plain number with a
   unit) or a string (an operator); each item may carry at (the sentence it appears). Returns the markup and the end x. */
const chain = (x, y, items) => {
  let h = '';
  for (const it of items) {
    if (typeof it === 'string') { h += T(x + 2, y + 6, it, 'm k'); x += it.length * CW + 14; continue; }
    let part, w;
    if (it.t) { const c = frac(x, y, it.t, it.b, it.cut || {}); part = c.h; w = c.w; }
    else { const nx = String(it.n).length * CW, gap = it.n === '' || it.u === '' ? 0 : CW, ux = x + nx + gap; w = nx + gap + it.u.length * CW;
      part = (it.cls ? T(x, y + 6, it.n, 'm ' + it.cls) : TM(x, y + 6, it.n, 'm n')) + TM(ux, y + 6, it.u, 'm u') + (it.cut == null ? '' : G(`<line x1="${ux - 2}" y1="${y + 9}" x2="${ux + it.u.length * CW + 2}" y2="${y - 9}" class="cut"/>`, it.cut)); }
    h += it.at == null && it.hi == null ? part : G(part, it.at, it.hi, it.ex || '');
    x += w + 8;
  }
  return { h, x };
};
const svg = (w, h, label, body, ex = '') => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${ex}><defs>${ARROWM('f1ah')}<pattern id="f1hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="var(--ink-2)" stroke-width="2" opacity=".5"/></pattern></defs><style>${STYLE}</style>${body}</svg>`;
Object.assign(P, { T, TM, G, frac, chain, svg, f });
})();
