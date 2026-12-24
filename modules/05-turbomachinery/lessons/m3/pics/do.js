/* m3 pictures · the design task's live picture (index.html, part 4): the row of stages, the first rotor's two relative speeds
   and a bar for each limit. Blades get shorter as φ rises (the same mass flow needs less area), and the row gets shorter as
   stages go. The blade heights follow the lesson's eleven stages (calc.js). Also P.tri, the sketch beside a de Haller problem, and P.many,
   the sketch beside a stage-count problem.
   Loaded by index.html only. */
(function () {
'use strict';
const M = window.M3, P = window.M3P, A = M.A, { txt, arr, svg, f, r1, pair, end } = P;
/* drawn on the sheet: the root carries the sheet's colours (a built unit page swaps in the stage's: unit.css) */
const ROOT = P.ROOT = ` style="--stage:var(--surface);--q-blade:var(--s-q-blade);--q-axial:var(--s-q-axial);--q-rel:var(--s-q-rel)"`;
/* blade height of stage i of n: read along the lesson's eleven, and scaled by φ */
const height = (i, n, phi) => { const x = i * (M.N - 1) / (n - 1), k = Math.min(Math.floor(x), M.N - 2), a = M.stages[k].h, b = M.stages[k + 1].h; return (a + (b - a) * (x - k)) * A.PHI / phi; };
/* a number shown beside its verdict never contradicts it: 0.9002 is over 0.90, so it reads 0.901; 0.7196 is under 0.72, so it reads 0.719 */
P.mach = s => f(s.okM ? s.M : Math.max(s.M, A.M_MAX + 0.001), 3);
P.ratio = s => f(s.okD ? s.d : Math.min(s.d, A.DH_MIN - 0.001), 3);
/* one limit as a bar: v on a scale from lo to hi, the limit as a line, the allowed side shaded */
const bar = (x, y, w, v, lo, hi, lim, above, name, word) => { const X = q => x + (Math.min(Math.max(q, lo), hi) - lo) / (hi - lo) * w, l = X(lim);
  return `${txt(x, y - 12, name)}${txt(x + w, y - 12, word, 'b', end)}<rect x="${r1(above ? l : x)}" y="${y}" width="${r1(above ? x + w - l : l - x)}" height="16" class="soft"/><path d="M${x} ${y + 16}H${x + w}M${r1(l)} ${y - 3}v26" class="ln"/><circle cx="${r1(X(v))}" cy="${y + 8}" r="8" class="pt"/>`; };
P.doModel = (n, p, shown = true) => {
  const phi = (p || 100 * A.PHI) / 100, s = M.task(n || M.N, phi), S = 440, y = 52, Y = 272, k = 196, x = 26, pw = 33, t = n ? pair(x, Y, k, phi, s.psi) : null;
  const blades = n ? Array.from({ length: n }, (_, i) => { const h = height(i, n, phi) * S; return `<rect x="${r1(16 + i * pw)}" y="${r1(y - h / 2)}" width="15" height="${r1(h)}" class="soft"/>`; }).join('') : '';
  return svg(460, 316, n ? `${f(n)} stages, one behind the other, the blades shorter towards the back. Below, the first rotor’s two relative speeds at a flow coefficient of ${f(phi, 2)}. W₂ is ${s.okD ? 'within' : 'below'} de Haller’s limit${shown ? `: the ratio is ${P.ratio(s)}` : ''}. The Mach number is ${P.mach(s)}, ${s.okM ? 'within' : 'over'} the limit of ${f(A.M_MAX, 2)}.` : `The lesson’s ${f(M.N)} stages, one behind the other, the blades shorter towards the back. Predict first: the numbers come later.`,
    n ? `${blades}<path d="M10 ${y}H450" class="dash"/>${t.h}${txt(x + 6, t.a + 22, 'W₁', 'b', { q: 'rel' })}${txt(t.X + 12, (t.b + Y) / 2, 'W₂', 'b', { q: 'rel' })}${txt((x + t.X) / 2, Y + 32, `φ ${f(phi, 2)}`, 'b', { q: 'axial', anchor: 'middle' })}
      ${bar(232, 172, 206, s.d, 0.62, 0.82, A.DH_MIN, true, `W₂/W₁ ${P.ratio(s)}`, s.okD ? '✓' : '✗ low')}${bar(232, 254, 206, s.M, 0.7, 1.05, A.M_MAX, false, `Mach ${P.mach(s)}`, s.okM ? '✓' : '✗ high')}` : `${Array.from({ length: M.N }, (_, i) => { const h = height(i, M.N, A.PHI) * S; return `<rect x="${r1(16 + i * pw)}" y="${r1(y - h / 2)}" width="15" height="${r1(h)}" class="soft"/>`; }).join('')}<path d="M10 ${y}H450" class="dash"/>${txt(230, 128, `The lesson’s ${f(M.N)} stages`, 'k', { anchor: 'middle' })}${txt(230, 200, 'Predict first', 'b', { anchor: 'middle' })}`, { root: ROOT, id: 'do' });
};
/* while the learner works the hand steps: the lesson's design with the new work. A number appears once it has been found (k steps done) */
P.doHand = k => { const s = M.task(M.N, A.PHI), y = 52, Y = 272, x = 26, t = pair(x, Y, 196, A.PHI, s.psi), dh = A.NEW_DH / M.N / 1000;
  const L = [['Δh₀', `${f(dh, 2)} kJ/kg`], ['ψ', f(s.psi, 3)], ['W₁/U', f(s.w1, 3)], ['W₂/U', f(s.w2, 3)], ['W₂/W₁', P.ratio(s)]];
  return svg(460, 316, `The lesson’s ${f(M.N)} stages, and the first rotor’s two relative speeds at φ = ${f(A.PHI, 2)}. ${k ? `Found so far: ${L.slice(0, k).map(l => l.join(' = ')).join('; ')}.` : 'The numbers you find appear here.'}`,
    `${Array.from({ length: M.N }, (_, i) => { const h = height(i, M.N, A.PHI) * 440; return `<rect x="${r1(16 + i * 33)}" y="${r1(y - h / 2)}" width="15" height="${r1(h)}" class="soft"/>`; }).join('')}<path d="M10 ${y}H450" class="dash"/>${t.h}${txt(x + 6, t.a + 22, 'W₁', 'b', { q: 'rel' })}${txt(t.X + 12, (t.b + Y) / 2, 'W₂', 'b', { q: 'rel' })}${txt((x + t.X) / 2, Y + 32, `φ ${f(A.PHI, 2)}`, 'b', { q: 'axial', anchor: 'middle' })}
     ${L.map(([a, b], i) => txt(236, 150 + i * 35, `${a} = ${i < k ? b : '?'}`, i < k ? 'b' : 'k')).join('')}`, { root: ROOT, id: 'hand' }); };
/* beside a de Haller problem: which side is which, in one fixed shape whatever the numbers are */
P.tri = t => { const t0 = pair(46, 236, 196, 0.6, 0.4);
  return svg(460, 280, `A sketch of the two relative speeds, in blade speeds. Along the shaft both have φ, here ${f(t.phi, 2)}. The other sides are different, and you find them from ψ. The drawing is not to scale.`,
    `${t0.h}${txt(64, t0.a + 34, 'W₁', 'b', { q: 'rel' })}${txt(t0.X + 14, (t0.b + 236) / 2 + 8, 'W₂', 'b', { q: 'rel' })}${txt((46 + t0.X) / 2, 270, `φ = ${f(t.phi, 2)}`, 'b', { q: 'axial', anchor: 'middle' })}${txt(236, t0.a + 20, 'W₁ goes in', 'k')}${txt(236, t0.a + 52, 'W₂ comes out', 'k')}${txt(236, 236, 'not to scale', 'k')}`, { root: ROOT, id: 'tri' }); };
/* beside a stage-count problem, the same for every problem and after the answer: the total work as a height, two equal steps, and no count.
   The step is named, not worked out: on the learner's own problems the relation is only in the hints */
P.many = () => svg(460, 280, 'A sketch of the total work Δh₀ as a height, climbed in equal steps. Each step is the work of one stage. Two steps are drawn. How many are needed is the unknown, n. The drawing is not to scale.',
  `<path d="M96 30V236M88 30h16M88 236h16" class="ln2"/>${txt(80, 142, 'Δh₀', 'b', end)}<path d="M120 30H440" class="dash"/><path d="M120 236H440" class="ln2"/><path d="M130 236V196H200V156H270V236Z" class="soft"/><path d="M200 196V236" class="ln2"/><path d="M290 156V196M282 156h16M282 196h16" class="ln"/>${txt(312, 184, 'one stage', '')}${txt(312, 100, 'n = ?', 'big')}${txt(120, 270, 'not to scale', 'k')}`, { root: ROOT, id: 'many' });
})();
