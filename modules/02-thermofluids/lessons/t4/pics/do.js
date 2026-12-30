/* t4 pictures · the design task's live model (index.html, part 4): the learner's duct from the front, to scale round ESN 011's fan (dashed), and the U-tube
   that hangs on it. Not used by the Watch. known: how many hand steps are done (-1: no prediction yet; 1 area, 2 speed, 3 pressure, 4 height of water) */
(function () {
'use strict';
const C = window.T4, P = window.T4P, { txt, svg, uTube: utube, span, f } = P, K = 50;
P.doModel = (D, known = 9) => { const o = C.duct(D), R = D / 2 * K, r = C.Dfan / 2 * K, cx = 132, cy = 144, d = known < 0 ? '?' : f(D, 1), v = known > 1, p = known > 2, h = known > 3, S = .16, st = h ? Math.min(o.mm, 900) * S / 2 : 0;
  return svg(480, 400, `${known < 0 ? 'A round duct whose diameter you predict first.' : `A round duct, ${d} metres across.`} ESN 011’s fan, ${f(C.Dfan, 2)} metres, is dashed inside it. ${h ? `The air runs at ${f(o.v, 1)} metres per second, and the U-tube shows a step of ${f(o.mm)} millimetres.` : 'Its speed and the step in the U-tube are for you to work out.'}`,
    `<circle cx="${cx}" cy="${cy}" r="${(R + 5).toFixed(1)}" class="metal"/><circle cx="${cx}" cy="${cy}" r="${R.toFixed(1)}" class="body"/><circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" class="dash"/><circle cx="${cx}" cy="${cy}" r="${(r * .3).toFixed(1)}" class="soft"/>
    ${txt(cx, 300, `duct ${d} m`, 'b', 'middle')}${txt(cx, 330, `dashed: the fan, ${f(C.Dfan, 2)} m`, 'k', 'middle')}
    ${txt(286, 36, 'speed in the duct', 'k')}${txt(286, 66, v ? `${f(o.v, 1)} m/s` : '?', 'tv big')}${txt(286, 104, 'below the hall’s air', 'k')}${txt(286, 134, p ? `${f(o.dp)} Pa` : '?', 'tp big')}
    ${utube(306, 164, 336, 22, 34, 250 + st, 250 - st)}${h && st > 6 ? span(402, 250 - st, 250 + st) : ''}${txt(414, 258, h ? `${f(o.mm)}` : '?', 'tw b')}${h ? txt(414, 284, 'mm', 'tw') : ''}${txt(317, 396, 'hall', 'k', 'middle')}${txt(373, 396, 'duct', 'k', 'middle')}`, { css: '.item .dpic svg.t4.t4 text{stroke:var(--surface)}' }); };
})();
