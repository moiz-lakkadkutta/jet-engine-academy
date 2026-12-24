/* f1 pictures · Practise, skill 4: the problem's own right triangle on the stage, its sides named by what they are in the story, and a
   short worked example before the first problem that needs sin or Pythagoras (Watch teaches tan).
   A problem says what to draw in P.fig (skills.js): { t, a, b, ang, ask }, the side next to the angle, the side across from it, the angle in
   degrees, and which one is asked. The asked one stands as "?" and gets its value when the problem is over (.pans). Opposite, adjacent and
   long side are named while the learner has help, not on their own. Without the pictures (Review) the problems are the same, in words. */
(function () {
'use strict';
const S = (window.JetSkills || {})['f1.angle'], P = window.F1P; if (!S || !P) return;
const { sig, sigz } = window.JetSkillsRT, { T, svg } = P, rad = x => x * Math.PI / 180;
/* t: [next to the angle, across from it, the long side, the angle's name, and what the long side is] */
const NAMES = { fan: ['Cx', 'U', 'W₁', 'β', 'air, as the blade sees it'], swim: ['across', 'current', 'her real path', 'angle'], drift: ['airspeed', 'crosswind', 'over the ground', 'drift'],
  cross: ['along the runway', 'crosswind', 'wind', ''], climb: ['level', 'climb', 'flight path', ''] }, Q = ['axial', 'blade', 'rel'];
/* the triangle: the angle at the bottom left. A very flat or very steep one is drawn between 26° and 64° and says so */
const tri = (g, names) => {
  const real = g.ang, d = Math.min(64, Math.max(26, real)), z = g.un ? 0.6 : 1 /* the example's is small, its labels are not */, h = z * Math.min(170, 230 * Math.tan(rad(d))), w = h / Math.tan(rad(d)), x = 200, y = 220, c = x + w, u = y - h, L = NAMES[g.t] || g.t;
  const val = (k, v, un) => g.ask === k ? `<tspan class="pq">= ?</tspan>` : v == null ? '' : `${sig(v)}${un}`, un = g.un || ' m/s';
  /* the asked side's value waits, unseen, in its own place, so the frame has room for it */
  const lab = (k, n, v, tx, ty, a, un1 = un) => T(tx, ty, `${n}${n ? ' ' : ''}${val(k, v, un1)}`, 'n', a) + (g.ask === k ? T(tx, ty, `${n}${n ? ' ' : ''}= ${un1 === '°' ? sigz(v, 3) : sig(v, 3)}${un1}`, 'n pans', a) : '');
  const side = (i, x1, y1, x2, y2, t) => `<g${g.t === 'fan' ? ` data-q="${Q[i]}"` : ''}><line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="ln" style="stroke-width:3" ${g.un ? '' : 'marker-end="url(#f1ah)"'}/>${t}</g>`;
  const mx = x + w / 2, my = y - h / 2, r = 40 * z, sq = 24 * z, down = g.t === 'fan', H = Math.hypot(g.a, g.b);
  return svg(460, 290, `Right triangle for this problem. Next to the angle: ${L[0]}. Across from the angle: ${L[1]}. The long side: ${L[2]}.${g.ask ? ` Asked: ${{ ang: 'the angle', opp: L[1], hyp: L[2] }[g.ask]}.` : ''}`,
    side(0, x, y, c, y, lab('adj', L[0], g.t === 'cross' || g.t === 'climb' ? null : g.a, mx, y + 36, 'middle') + (names ? T(mx, y + 62, 'adjacent', 'k', 'middle') : ''))
    + side(1, c, down ? u : y, c, down ? y : u, lab('opp', L[1], g.b, c + 14, my, '') + (names ? T(c + 14, my + 26, 'opposite', 'k') : ''))
    + side(2, x, y, c, u, (L[4] ? T(mx - 14, my - 38, L[4], 'n sm', 'end') : '') + lab('hyp', L[2], g.ask === 'ang' ? null : H, mx - 14, my - 12, 'end') + (names ? T(mx - 14, my - (L[4] ? 64 : 38), 'long side', 'k', 'end') : ''))
    + `<path d="M${x + r} ${y}A${r} ${r} 0 0 0 ${(x + r * Math.cos(rad(d))).toFixed(1)} ${(y - r * Math.sin(rad(d))).toFixed(1)}M${c - sq} ${y}v${-sq}h${sq}" class="ln"/>`
    + (g.ask === 'hyp' || g.plain ? '' : lab('ang', L[3], real, x - 12, y + 6, 'end', '°')) + (d !== real ? T(c + 14, y + 6, 'not to scale', 'k') : ''));
};
S.pic = p => p.fig ? tri(p.fig, !p.own) : '';
const gen = S.gen; S.gen = (r, o) => { const p = gen(r, o); if (p.fig) p.tri = true; if (o && (o.solo || o.review)) p.own = true; return p; };

/* the two methods Watch does not show, each once with easy numbers of its own */
const EX = {
  'f1.angle:1': ['A quick example first: sin', { t: ['', 'height', 'ramp', ''], a: 10 * Math.cos(rad(30)), b: 10 * Math.sin(rad(30)), ang: 30, un: ' m' }, 'A 10 m ramp rises at 30°. How high is its end?',
    ['You know the long side and the angle. You want the side across from the angle, the opposite one.', 'sin = opposite ÷ long side, so opposite = long side × sin.', '10 m × sin 30° = 10 m × 0.5 = <strong>5 m</strong>.'], 'sin'],
  'f1.angle:2': ['A quick example first: Pythagoras', { t: ['', '', 'straight line', ''], a: 4, b: 3, ang: 36.87, un: ' m', plain: true }, 'You walk 4 m east, then 3 m north. How far are you from the start, in a straight line?',
    ['The two sides meet at a right angle, so you can’t just add them: 4 + 3 = 7 m is the way you walked.', 'Square each side, then add: 4² + 3² = 16 + 9 = 25.', 'Take the square root: √25 = <strong>5 m</strong>. Speeds at right angles work the same way.'], 'Pythagoras']
};
document.addEventListener('jet:item', () => {
  const N = window.__practice || {}, ex = N.id === 'f1.angle' && N.stage === 1 && EX[N.P.variant], it = document.querySelector('#practise .item'), q = it && it.querySelector(':scope > .ctx');
  if (!ex || !q || it.querySelector('.f1ex') || (window.JetPractice.skill(N.id).cleanK || []).includes(N.P.kind)) return;
  q.insertAdjacentHTML('beforebegin', `<div class="worked f1ex"><p class="kick" tabindex="-1">${ex[0]}</p><p>${ex[2]}</p><div class="expic">${tri(ex[1], true)}</div><ol>${ex[3].map(l => `<li>${l}</li>`).join('')}</ol></div><p class="kick">Your turn</p>`);
  window.LP.crop(it.querySelector('.expic svg'));
  /* a phone opens at the question (the course's rule), so a line under it leads up to the example */
  const g = it.querySelector(':scope > .givens') || q, k = it.querySelector('.f1ex > .kick'); g.insertAdjacentHTML('afterend', `<p class="how f1up"><button type="button" class="mini-link">New here: ${ex[4]}. See the example above</button></p>`);
  it.querySelector('.f1up button').onclick = () => { const sc = it.closest('.u-scroll'); if (sc && sc.settled) sc.settled(); k.focus({ preventScroll: true }); if (!sc) return k.scrollIntoView();
    const seg = sc.querySelector('.u-seg:not([hidden])'); sc.scrollTop += k.getBoundingClientRect().top - sc.getBoundingClientRect().top - (seg ? seg.offsetHeight : 0) - 24; };
});
window.F1T = { tri };
})();
