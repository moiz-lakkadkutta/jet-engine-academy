/* Jet Engine Academy · unit f3 skills (plan v2 §3): parts of an arrow and sums of arrows, velocity seen from a moving blade or rider, the dot
   product, an arrow through a 2 × 2 matrix, directions that are not turned, and the same rules in letters.
   Loaded after the runtime (kit/lesson/skills-runtime.js, which documents the problem format). Skill ids are frozen once merged.
   Which Watch step teaches each type: LOG.md. test/routes.mjs works every draw from the numbers as printed, by every taught route.
   An arrow is written [across, down]. gen(r, o): o.first gives the Watch-like problem, for the worked and guided items. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { PI, sig, pick, cycle, span, rel } = K;
const S = {};
/* a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder. Otherwise the worked example takes the first,
   and the rest come round in a cycle. The review page has no missions */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a);
  if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
/* a draw is sound when no slip equals its target or lies within twice its tolerance, and working kept to 3 figures (rough) still passes */
const TOL = 0.006, three = v => +v.toPrecision(3), fig3 = v => 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
/* rough: every taught route with each in-between value cut to 3 figures by q. A half may go either way (11.05 as 11.0 or 11.1) */
const THREES = [three, x => three(x * (1 + 1e-9)), x => three(x * (1 - 1e-9))], root3 = (x, y, q) => Math.sqrt(q(q(x) ** 2) + q(q(y) ** 2));
const clear = (traps, v, tol) => (traps || []).every(([t]) => Math.abs(t - v) > 2 * tol && Math.abs(three(t) - v) > 1.5 * tol);
const stepTol = s => s.tol || (s.unit === '°' ? 0.2 : 0.01 * Math.abs(s.v));
const sound = p => THREES.every(q => (p.rough ? p.rough(q) : []).every(x => THREES.every(z => Math.abs(z(x) - p.ans) <= p.tol) && Math.abs(x - p.ans) <= p.tol)) && clear(p.traps, p.ans, Math.max(p.tol, fig3(p.ans))) && p.steps.slice(0, -1).every(s => clear(s.traps, s.v, stepTol(s)));
/* a line that uses an in-between value has show and work as functions of q, the way that value is written: 4 figures, or as many
   more (at most 6) as the printed line needs to give its printed result */
const num = t => +String(t).replace(/,/g, '').replace('−', '-'), gives = (x, v) => { const t = sig(v), d = (t.split('.')[1] || '').length; return Math.abs(x - num(t)) <= 0.5001 * 10 ** -d; };
const written = s => { if (typeof s.show !== 'function') return true; const { show, work } = s; let n = 4; while (n < 7 && !gives(work(v => num(sig(v, n))), s.v)) n++; s.show = show(v => sig(v, n)); delete s.work; return n < 7; };
/* a slip far smaller than the answer: the window that catches it (the answer's tolerance) is wide beside it, so other small answers
   land there too. Its message says only what is true of all of them. A typed 0 is caught by nothing else, so its message stays as it is */
const small = (traps, tol) => { (traps || []).forEach(t => { if (t[0] !== 0 && tol > 0.1 * Math.abs(t[0])) t[1] = 'Your answer is much too small. ' + t[1].replace(/^That is only /, 'It may be only ').replace(/^That is /, 'It may be ').replace('calculator is in', 'calculator may be in'); }); };
/* a 2 × 2 matrix in brackets inside the question. The words are for a screen reader; the style is here because the review page shows it too.
   Never give them the class vh: the player writes its own announcements into the first .vh of a problem (practice.js), so it wrote over the matrix */
const cell = v => typeof v === 'number' ? g(v) : v, BR = side => `<span aria-hidden="true" style="border:solid currentColor;border-width:1.5px ${side ? '1.5px 1.5px 0' : '0 1.5px 1.5px'};width:5px"></span>`;
const tab = (a, b, c, d) => `<span class="f3-mx" style="position:relative;display:inline-flex;vertical-align:middle;margin:1px 3px;white-space:nowrap;line-height:1.25"><span class="f3-say" style="position:absolute;top:0;left:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap">${cell(a)}, ${cell(b)} in the top row and ${cell(c)}, ${cell(d)} in the second row</span>${BR(0)}<span aria-hidden="true" style="display:inline-grid;grid-template-columns:auto auto;gap:0 14px;padding:1px 5px;text-align:right;font-weight:600"><span>${cell(a)}</span><span>${cell(b)}</span><span>${cell(c)}</span><span>${cell(d)}</span></span>${BR(1)}</span>`;
const drawn = (key, kinds, make) => (r, o) => { const k = pv(key, kinds, o); let p; for (let n = 0; n < 500; n++) { p = make(k, r, o); if (p.steps.map(written).every(Boolean) && sound(p)) break; } if (!p.even) { small(p.traps, p.tol); p.steps.forEach(s => small(s.traps, stepTol(s))); } delete p.even; if (p.steps.length > 1) p.multi = true; return p; };   // multi: on their own the learner sees one box, and a miss brings the named steps back (kit/lesson/practice.js)
/* a calculator in radians: the slip as the calculator shows it, also with its sign turned (typed without the minus) */
const radians = v => [v, -v].map(x => [x, 'Your calculator is in radians. Set it to degrees.']);
const an = (r, o, list) => (o && o.first ? list[0] : pick(r, list));
const cos = d => Math.cos(d * PI / 180), sin = d => Math.sin(d * PI / 180), hyp = Math.hypot, g = v => sig(v, 6);
const sizeStep = (label, a, b, v, unit) => ({ label, show: q => `√(${q(Math.abs(a))}² + ${q(Math.abs(b))}²)`, work: q => hyp(q(a), q(b)), v, unit });

/* ---------- 1 · parts of an arrow, and adding arrows ---------- */
S['f3.add'] = {
  title: 'Split arrows into parts and add them', unit: 'f3',
  gen: drawn('f3.add', ['climb', 'ropes', 'mount'], (k, r, o) => {   // climb: size × sin, on an engine in the climb or on the wind across a runway
    if (k === 'climb' && ((o && o.first) || r() < 0.5)) {
      const m = an(r, o, [{ w: 'An airliner engine in the climb', lo: 90, hi: 280, q: 1 }, { w: 'A business-jet engine in the climb', lo: 12, hi: 32, q: 0.1 }, { w: 'A fighter engine in a steep climb', lo: 60, hi: 125, q: 1, a: [40, 65] }]), T = span(r, m.lo, m.hi, m.q), a = span(r, ...(m.a || [10, 24]), 1), v = T * sin(a);
      return { fig: { a: [[-a, 1, `push ${g(T)} kN`]], ref: ['straight across'], angs: [[-a, `${a}°`]] }, ctx: `${m.w} pushes with ${g(T)} kN. The push points ${a}° above straight across. How much of the push points up?`, givens: [['push', T, 'kN'], ['angle from straight across', a, '°']],
        steps: [{ label: 'Part up', show: `${g(T)} kN × sin(${a}°)`, v, unit: 'kN' }], ask: 'Part up', ans: v, unit: 'kN', tol: rel(v, TOL), rough: q => [T * q(sin(a))],
        traps: [[T * cos(a), 'That is the part across. The part up is the side opposite the angle: use the sine.'], [T, 'That is the whole push. Only part of it points up.'], ...radians(T * Math.sin(a))],
        hints: ['Draw the push as the long side of a right triangle.', 'The part opposite the angle is size × sine.'], sense: 'A part is always smaller than the whole arrow. The steeper the push, the more of it points up.' };
    }
    if (k === 'ropes') {
      const m = an(r, o, [{ w: 'Two tugs pull a ship', lo: 200, hi: 600, q: 5 }, { w: 'Two trucks pull an aircraft out of soft ground', lo: 20, hi: 80, q: 1 }, { w: 'Two winches pull an engine stand', lo: 2, hi: 9, q: 0.1 }]), A = span(r, m.lo, m.hi, m.q), B = span(r, m.lo, m.hi, m.q), a = span(r, 20, 50, 1), b = span(r, 20, 50, 1), x = A * cos(a), y = B * cos(b), v = x + y;
      return { fig: { a: [[-a, A, `left: ${g(A)} kN`], [b, B, `right: ${g(B)} kN`]], ref: ['ahead'], angs: [[-a, `${a}°`], [b, `${b}°`]] }, ctx: `${m.w}, one on each side. The left rope pulls with ${g(A)} kN at ${a}° from straight ahead. The right rope pulls with ${g(B)} kN at ${b}° from straight ahead. How much do they pull straight ahead together?`,
        givens: [['left rope', A, 'kN'], ['its angle', a, '°'], ['right rope', B, 'kN'], ['its angle', b, '°']],
        steps: [{ label: 'Left rope, ahead', show: `${g(A)} kN × cos(${a}°)`, v: x, unit: 'kN', traps: [[A * sin(a), 'That is the part to the side. Ahead is next to the angle: use the cosine.'], ...radians(A * Math.cos(a))] }, { label: 'Right rope, ahead', show: `${g(B)} kN × cos(${b}°)`, v: y, unit: 'kN', traps: [[B * sin(b), 'That is the part to the side. Ahead is next to the angle: use the cosine.'], ...radians(B * Math.cos(b))] },
          { label: 'Together', show: q => `${q(x)} kN + ${q(y)} kN`, work: q => q(x) + q(y), v, unit: 'kN' }],
        ask: 'Pull straight ahead', ans: v, unit: 'kN', tol: rel(v, TOL), rough: q => [q(x) + q(y), q(A * q(cos(a))) + q(B * q(cos(b)))],
        traps: [[A + B, 'The sizes add only when both ropes point the same way. Add the parts ahead.'], [A * sin(a) + B * sin(b), 'Those are the parts to the side. The part next to the angle uses the cosine.'], [x, 'That is the left rope alone. Add the right one.'], [y, 'That is the right rope alone. Add the left one.'], ...radians(A * Math.cos(a) + B * Math.cos(b))],
        hints: ['First find the part of each rope’s pull that points ahead: size × cosine.', 'Then add the two parts.'], sense: 'The pull ahead is less than the two sizes added, because part of each pull goes to the side.' };
    }
    if (k === 'mount') {
      const m = an(r, o, [{ w: 'An engine mount', q: 1, a: [20, 90] }, { w: 'A bearing support', q: 0.5, a: [5, 30] }, { w: 'A landing-gear pin', q: 1, a: [40, 150] }]), a = span(r, ...m.a, m.q), b = span(r, ...m.a, m.q), c = span(r, ...m.a, m.q), d = span(r, ...m.a, m.q), x = a + c, y = b + d, v = hyp(x, y);
      return { fig: { v: [[a, b, `[${g(a)}, ${g(b)}] kN`], [c, d, `[${g(c)}, ${g(d)}] kN`]] }, ctx: `${m.w} carries two forces, written [across, down]: [${g(a)}, ${g(b)}] kN and [${g(c)}, ${g(d)}] kN. What is the size of the total force?`,
        givens: [['first force, across', a, 'kN'], ['first force, down', b, 'kN'], ['second force, across', c, 'kN'], ['second force, down', d, 'kN']],
        steps: [{ label: 'Total across', show: `${g(a)} kN + ${g(c)} kN`, v: x, unit: 'kN' }, { label: 'Total down', show: `${g(b)} kN + ${g(d)} kN`, v: y, unit: 'kN' }, sizeStep('Size', x, y, v, 'kN')],
        ask: 'Size of the total', ans: v, unit: 'kN', tol: rel(v, TOL), rough: q => [root3(x, y, q)],
        traps: [[x + y, 'Across and down are at right angles, so they do not add. Square both, add, take the root.'], [x, 'That is only the part across. Use the part down too.'], [y, 'That is only the part down. Use the part across too.']],
        hints: ['Add across to across, and down to down.', 'Size = root of (across² + down²).'], sense: 'The size is larger than each part, and smaller than the two parts added.' };
    }
    const m = an(r, o, [{ w: 'An airliner lands', w0: [10, 40], max: 30 }, { w: 'A light aircraft lands', w0: [6, 25], max: 15 }, { w: 'A cargo aircraft lands', w0: [10, 40], max: 25 }]), w = span(r, ...m.w0, 1), a = span(r, 15, Math.min(70, Math.floor(Math.asin(Math.min(1, m.max / w)) * 180 / PI)), 1), v = w * sin(a);   // max: the wind across that the aircraft can land in
    return { fig: { a: [[a, 1, `wind ${w} kt`]], ref: ['runway'], angs: [[a, `${a}°`]] }, ctx: `${m.w}. The wind blows at ${w} knots (kt), at ${a}° to the runway. How much of the wind blows straight across the runway?`, givens: [['wind', w, 'kt'], ['angle to the runway', a, '°']],
      steps: [{ label: 'Wind across', show: `${w} kt × sin(${a}°)`, v, unit: 'kt' }], ask: 'Wind across the runway', ans: v, unit: 'kt', tol: rel(v, TOL), rough: q => [w * q(sin(a))],
      traps: [[w * cos(a), 'That is the part along the runway. The part across it is opposite the angle: use the sine.'], [w, 'That is the whole wind. Only part of it blows across.'], ...radians(w * Math.sin(a))],
      hints: ['The angle is measured from the runway. Which side of the triangle is opposite it?', 'Part across = size × sine.'], sense: 'If the wind blew along the runway, the part across would be zero. At a right angle, it would be the whole wind.' };
  })
};

/* ---------- 2 · velocity seen from a moving blade or rider ---------- */
S['f3.rel'] = {
  title: 'Velocity seen from a moving blade or rider', unit: 'f3',
  gen: drawn('f3.rel', ['fan', 'swirl', 'rain'], (k, r, o) => {
    if (k === 'fan') {
      const m = an(r, o, (o && o.first) || r() < 0.5 ? [{ w: 'Half-way up a big fan’s blade', a: [140, 190], u: [180, 270] }, { w: 'Half-way up a small jet’s fan blade', a: [130, 180], u: [200, 300] }, { w: 'Near the foot of a fan blade', a: [140, 185], u: [90, 135] }] : [{ w: 'On a propeller blade in cruise', a: [90, 160], u: [150, 250] }, { w: 'On a light aircraft’s propeller blade', a: [40, 65], u: [90, 170] }, { w: 'Near the foot of a wind-turbine blade', a: [8, 14], u: [10, 24] }]), c = span(r, ...m.a, m.a[1] < 20 ? 0.1 : 1), u = span(r, ...m.u, m.a[1] < 20 ? 0.1 : 1), v = hyp(c, u);
      return { fig: { v: [[c, 0, `air ${g(c)} m/s`], [0, u, `blade ${g(u)} m/s`]] }, ctx: `${m.w}, the air moves at ${g(c)} m/s along the axis. The blade moves at ${g(u)} m/s at right angles to it. How fast is the wind that the blade feels?`, givens: [['air', c, 'm/s'], ['blade', u, 'm/s']],
        steps: [sizeStep('Wind felt', c, u, v, 'm/s')], ask: 'Wind felt', ans: v, unit: 'm/s', tol: rel(v, TOL), rough: q => [root3(c, u, q), u / q(sin(q(Math.atan(u / c) * 180 / PI)))],
        traps: [[c + u, 'The two arrows are at right angles, so their sizes do not add. Square, add, take the root.'], [Math.abs(u - c), 'Subtract the parts, not the sizes. The two arrows point along different lines.'], [Math.sqrt(Math.abs(u * u - c * c)), 'To take an arrow away, turn it round and add it. So both squares are added.'], [c * c + u * u, 'Take the root at the end.']],
        hints: ['Wind felt = air − blade, part by part.', 'The parts are the air’s speed and the blade’s speed turned round. Size = root of the squares added.'], sense: 'The blade feels a wind faster than either speed alone, and slower than the two added.' };
    }
    if (k === 'swirl') {
      const m = an(r, o, [{ w: 'Gas reaches a turbine blade', a: [150, 260], s: [380, 560], u: [200, 330] }, { w: 'Steam reaches a turbine blade', a: [70, 120], s: [260, 380], u: [120, 200] }, { w: 'Gas reaches a turbocharger’s turbine blade', a: [120, 200], s: [300, 420], u: [150, 260] }]), c = span(r, ...m.a, 1), s = span(r, ...m.s, 1), u = span(r, ...m.u, 1), d = s - u, v = hyp(c, d);
      return { fig: { v: [[c, 0, `${c} m/s`], [0, s, `${s} m/s`], [0, u, `blade ${u} m/s`, 1]] }, ctx: `${m.w} with two parts: ${c} m/s along the axis, and ${s} m/s the way the blade moves. The blade moves at ${u} m/s. How fast is the gas, seen from the blade?`.replace('the gas, seen', /^Steam/.test(m.w) ? 'the steam, seen' : 'the gas, seen'), givens: [['along the axis', c, 'm/s'], ['the way the blade moves', s, 'm/s'], ['blade', u, 'm/s']],
        steps: [{ label: 'Part the way the blade moves', show: `${s} m/s − ${u} m/s`, v: d, unit: 'm/s', traps: [[s + u, 'The blade moves the same way, so take its speed away.']] }, sizeStep('Speed seen', c, d, v, 'm/s')],
        ask: 'Speed seen from the blade', ans: v, unit: 'm/s', tol: rel(v, TOL), rough: q => [root3(c, d, q)],
        traps: [[hyp(c, s), 'That is the speed seen by someone standing still. Take the blade’s speed away first.'], [hyp(c, s + u), 'The blade moves the same way as the second part of the flow, so take its speed away.'], [c + d, 'The two parts are at right angles, so they do not add. Square, add, take the root.'], [d, 'That is one part only. Use the part along the axis too.']],
        hints: ['Subtract the blade’s speed from the part that points the same way.', 'The part along the axis does not change. Then size = root of the squares added.'], sense: 'The blade moves away from this flow, so it sees less speed than someone standing still.' };
    }
    const m = an(r, o, [{ w: 'A cyclist rides', u: [4, 11] }, { w: 'A runner runs', u: [2.5, 6] }, { w: 'A slow tractor drives', u: [3, 9] }]), u = span(r, ...m.u, 0.1), f = span(r, 5, 9, 0.1), v = Math.atan(u / f) * 180 / PI, t = u / f;
    return { fig: { v: [[u, 0, `forward ${g(u)} m/s`], [0, f, `rain ${g(f)} m/s`]] }, ctx: `${m.w} at ${g(u)} m/s through rain that falls straight down at ${g(f)} m/s. Seen by the rider, at what angle from straight down does the rain come?`.replace('the rider', /runner/.test(m.w) ? 'the runner' : /tractor/.test(m.w) ? 'the driver' : 'the rider'), givens: [['forward speed', u, 'm/s'], ['rain', f, 'm/s']],
      steps: [{ label: 'Tangent of the angle', show: `${g(u)} m/s ÷ ${g(f)} m/s`, v: t, unit: '(ratio, no unit)', traps: [[f / u, 'Swap the two numbers. The forward speed is opposite the angle from straight down.']] }, { label: 'Angle', show: q => `tan⁻¹(${q(t)})`, work: q => Math.atan(q(t)) * 180 / PI, v, unit: '°' }],
      ask: 'Angle from straight down', ans: v, unit: '°', tol: rel(v, TOL), rough: q => [Math.atan(q(t)) * 180 / PI, 90 - Math.atan(q(f / u)) * 180 / PI],
      traps: [[90 - v, 'That is the angle from straight ahead. The question measures from straight down.'], [Math.atan(t), 'That is in radians. Use degrees.'], [t, 'That is the tangent. Undo it with tan⁻¹.']],
      hints: ['Rain seen = rain − your own movement. One part is the fall, the other is the forward speed turned round.', 'Tangent = side opposite ÷ side next to the angle, as in f1.'], sense: 'Standing still, the angle would be zero. The faster you move, the more the rain comes from the front.' };
  })
};

/* ---------- 3 · the part along an arrow (size × cos) and the dot product (that × the other size) ---------- */
S['f3.dot'] = {
  title: 'The part along an arrow, the dot product and power', unit: 'f3',
  gen: drawn('f3.dot', ['parts', 'angle', 'blade', 'along'], (k, r, o) => {
    if (k === 'parts') {
      const m = an(r, o, [{ w: 'A tractor drags a crated engine down a ramp', f: [2, 6], q: 0.1, v: [0.6, 1.4], vq: 0.1, dq: 0.01, path: [14, 18] }, { w: 'The weight of a business jet and the push of its engines act together in a shallow descent', f: [4, 12], q: 0.1, down: [61, 160], v: [90, 180], vq: 1, dq: 0.1, path: [2, 5] }, { w: 'A winch drags a loaded sledge down a slope', f: [1, 5], q: 0.1, v: [0.6, 1.5], vq: 0.1, dq: 0.01, path: [20, 28] }]),   // a rope lies 10° to 13° above the slope: far enough for size × size to be a slip that can be told apart, and never pulling into the ground
        to = (x, q) => +(Math.round(x / q) * q).toFixed(2), path = span(r, ...m.path, 0.5), a = span(r, ...m.f, m.q), b = m.down ? span(r, ...m.down, 1) : to(a * Math.tan((path - span(r, 10, 13, 0.5)) * PI / 180), 0.01), c = span(r, ...m.v, m.vq), d = to(c * Math.tan(path * PI / 180), m.dq), x = a * c, y = b * d, v = x + y;
      return { fig: { v: [[a / hyp(a, b), b / hyp(a, b), 'force'], [c / hyp(c, d) * 0.7, d / hyp(c, d) * 0.7, 'velocity', 1]] }, ctx: `${m.w}. The force is [${g(a)}, ${g(b)}] kN and the velocity is [${g(c)}, ${g(d)}] m/s, both written [across, down]. What power does the force give?`, givens: [['force across', a, 'kN'], ['force down', b, 'kN'], ['velocity across', c, 'm/s'], ['velocity down', d, 'm/s']],
        steps: [{ label: 'Across × across', show: `${g(a)} kN × ${g(c)} m/s`, v: x, unit: 'kW' }, { label: 'Down × down', show: `${g(b)} kN × ${g(d)} m/s`, v: y, unit: 'kW' }, { label: 'Power', show: q => `${q(x)} kW + ${q(y)} kW`, work: q => q(x) + q(y), v, unit: 'kW' }],
        ask: 'Power', ans: v, unit: 'kW', tol: rel(v, TOL), rough: q => [q(x) + q(y)],
        traps: [[a * d + b * c, 'Multiply matching parts: across with across, down with down.'], [hyp(a, b) * hyp(c, d), 'Size times size is right only when both arrows point the same way.'], [(a + b) * (c + d), 'Multiply the matching parts first, then add.'], [x, 'That is the across parts only. Add down × down.'], [y, 'That is the down parts only. Add across × across.'], [v / hyp(c, d), 'That is how much of the force lies along the motion. Multiply it by the speed to get the power.']],
        hints: ['Power = force dot velocity.', 'Across × across, plus down × down. kN × m/s = kW.'], sense: 'The power can’t be more than the two sizes multiplied.' };
    }
    if (k === 'angle') {
      const m = an(r, o, [{ w: 'A tug pulls a ship', f: [150, 500], v: [1, 4], q: 5 }, { w: 'A tractor on the bank pulls a barge along a canal', f: [2, 9], v: [0.6, 1.5], q: 0.1, a: [15, 35] }, { w: 'A winch on the ground pulls a glider into the air', f: [2, 6], v: [20, 30], q: 0.1 }]), F = span(r, ...m.f, m.q), u = span(r, ...m.v, 0.1), a = span(r, ...(m.a || [20, 60]), 1), v = F * u * cos(a);
      return { fig: { a: [[-a, 1, `pull ${g(F)} kN`], [0, 1, 'motion', 1]], angs: [[-a, `${a}°`]] }, ctx: `${m.w} with ${g(F)} kN. The rope points ${a}° away from the motion, and the speed is ${g(u)} m/s. What power does the pull give?`, givens: [['pull', F, 'kN'], ['speed', u, 'm/s'], ['angle between them', a, '°']],
        steps: [{ label: 'Pull along the motion', show: `${g(F)} kN × cos(${a}°)`, v: F * cos(a), unit: 'kN' }, { label: 'Power', show: q => `${q(F * cos(a))} kN × ${g(u)} m/s`, work: q => q(F * cos(a)) * u, v, unit: 'kW' }], ask: 'Power', ans: v, unit: 'kW', tol: rel(v, TOL), rough: q => [q(F * u) * q(cos(a)), q(F * cos(a)) * u, q(F * q(cos(a))) * u],
        traps: [[F * cos(a), 'That is how much of the pull lies along the motion, in kN. Multiply it by the speed to get the power.'], [F * u, 'Only the part of the pull along the motion gives power. Multiply by the cosine too.'], [F * u * sin(a), 'The sine gives the part at right angles to the motion, which gives no power.'], ...radians(F * u * Math.cos(a))],
        hints: ['First find how much of the pull lies along the motion: size × cosine.', 'Then multiply by the speed: that is force dot velocity. kN × m/s = kW.'], sense: 'A pull straight along the motion would give the most power. At a right angle it would give none.' };
    }
    if (k === 'blade') {
      const m = an(r, o, [{ w: 'Gas pushes a turbine blade', f: [0.8, 4], q: 0.01, u: [250, 420] }, { w: 'Steam pushes a turbine blade', f: [0.3, 2], q: 0.01, u: [150, 300] }, { w: 'Wind pushes a wind-turbine blade', f: [8, 20], ax: [60, 150], q: 0.1, u: [20, 60] }]), a = span(r, ...(m.ax || m.f), m.q), b = span(r, ...m.f, m.q), u = span(r, ...m.u, 1), v = b * u;
      return { fig: { v: [[a, 0, `${g(a)} kN`], [0, b, `${g(b)} kN`]], ref: ['axis'] }, ctx: `${m.w} with two parts: ${g(a)} kN along the axis, and ${g(b)} kN the way the blade moves. The blade moves at ${u} m/s, at right angles to the axis. What power does the blade take?`, givens: [['force along the axis', a, 'kN'], ['force the way the blade moves', b, 'kN'], ['blade speed', u, 'm/s']],
        steps: [{ label: 'Power', show: `${g(b)} kN × ${u} m/s`, v, unit: 'kW' }], ask: 'Power', ans: v, unit: 'kW', tol: rel(v, TOL),
        traps: [[b, 'That is the force along the motion, in kN. Multiply it by the speed to get the power.'], [hyp(a, b) * u, 'Only the force along the motion gives power, not the whole force.'], [a * u, 'The blade does not move along the axis, so that part gives no power.'], [(a + b) * u, 'The part along the axis gives no power: the blade does not move that way.']],
        hints: ['Force dot velocity. What is the blade’s velocity along the axis?', 'The part along the axis is multiplied by zero.'], sense: 'The push along the axis is real, but it gives no power, because nothing moves that way.' };
    }
    const m = an(r, o, [{ w: 'An airliner glides down', q: 1, f: [400, 900], a: [84, 87] }, { w: 'A glider flies down a steady path', q: 0.1, f: [3, 7], a: [87, 88.5] }, { w: 'A business jet glides down', q: 1, f: [60, 160], a: [84, 87] }]), W = span(r, ...m.f, m.q), a = span(r, ...m.a, 0.5), v = W * cos(a);
    return { fig: { a: [[90, 1, `weight ${g(W)} kN`], [90 - a, 1, 'path', 1]], angs: [[90, `${a}°`, 90 - a]] }, ctx: `${m.w}. Its weight is ${g(W)} kN, and the angle between the weight and the flight path is ${a}°. How much of the weight pulls along the path?`, givens: [['weight', W, 'kN'], ['angle between them', a, '°']],
      steps: [{ label: 'Weight along the path', show: `${g(W)} kN × cos(${a}°)`, v, unit: 'kN' }], ask: 'Weight along the path', ans: v, unit: 'kN', tol: rel(v, TOL), rough: q => [W * q(cos(a))],
      traps: [[W * sin(a), 'That is the part at right angles to the path. The part along it uses the cosine of the angle between.'], [W, 'That is the whole weight. Only a part lies along the path.'], ...radians(W * Math.cos(a))],
      hints: ['The part of the weight along the path is its size × the cosine of the angle between.', 'The angle is already the one between the two arrows.'], sense: 'The path is nearly level and the weight points straight down, so only a small part lies along the path.' };
  })
};

/* ---------- 4 · an arrow through a 2 × 2 matrix ---------- */

S['f3.mat'] = {
  title: 'Put an arrow through a 2 × 2 matrix', unit: 'f3',
  gen: drawn('f3.mat', ['support', 'belief', 'panel', 'size'], (k, r, o) => {
    const MS = [{ w: 'A bearing support', a: [3, 9], b: [0.5, 2.8], p: [2, 15] }, { w: 'An engine mount', a: [10, 40], b: [2, 9], p: [5, 60] }, { w: 'A machine-tool frame', a: [2, 8], b: [0.4, 1.8], p: [1, 9] }];
    if (k === 'panel') {
      const [w, most, lo, hi, q] = pick(r, [['A rubber pad', 0.3, 30, 150, 1], ['A rubber engine mount', 0.2, 20, 90, 1], ['A block of soft foam', 0.4, 100, 500, 5]]), s = span(r, 0.05, most, 0.01), x = span(r, lo, hi, q), y = span(r, lo, hi, q), z = s * y, v = x + z;
      return { fig: { m: [1, s, 0, 1], p: [x, y], u: 'mm' }, ctx: `${w} is pushed so that its corners are no longer right angles. Its matrix is ${tab(1, s, 0, 1)}. Before, a corner is at [${x}, ${y}] mm from the corner that stays in place. How far across is it now?`, givens: [['top left', 1, '(ratio, no unit)'], ['top right', s, '(ratio, no unit)'], ['across before', x, 'mm'], ['down before', y, 'mm']],
        steps: [{ label: 'Across now', show: `1 × ${x} mm + ${g(s)} × ${y} mm`, v, unit: 'mm' }], ask: 'Across now', ans: v, unit: 'mm', tol: rel(v, TOL),
        traps: [[x, 'That is where it was. The second number in the row moves it across too.'], [y, 'That is the second row: how far down. Use the top row.'], [x + s * x, 'The second number goes with the part down, not the part across.'], [z, 'That is only how much it moved. Add where it was.']],
        hints: ['How far across comes from the top row.', 'First number × across, plus second number × down.'], sense: 'It has moved across, but it is still just as far down as before.' };
    }
    const m = an(r, o, MS), a = span(r, ...m.a, 0.1), d = span(r, ...m.a, 0.1), b = span(r, ...m.b, 0.1), q2 = span(r, ...m.p, 0.5), U = 'µm/kN';
    if (k === 'belief') {
      const v = b * q2;
      return { fig: { m: [a, b, b, d], p: [0, q2] }, ctx: `${m.w} has the matrix ${tab(a, b, b, d)}, in µm for each kN. It is pushed straight down with ${g(q2)} kN. How far does it move across?`, givens: [['top left', a, U], ['top right', b, U], ['bottom right', d, U], ['push down', q2, 'kN']],
        steps: [{ label: 'Movement across', show: `${g(a)} µm/kN × 0 kN + ${g(b)} µm/kN × ${g(q2)} kN`, v, unit: 'µm' }], ask: 'Movement across', ans: v, unit: 'µm', tol: rel(v, TOL),
        traps: [[0, 'It does not simply move the way you push it. The second number in the top row multiplies the push down.'], [d * q2, 'That is the movement down. Across uses the top row.'], [a * q2, 'The first number goes with the push across, which is zero here.'], [(b + d) * q2, 'Each row is its own reading. Use the top row only.']],
        hints: ['Movement across: use the top row.', 'First number × push across, plus second number × push down. The push across is zero.'], sense: 'It moves across less than it moves down, but not zero.' };
    }
    const p = span(r, ...m.p, 0.5);
    if (k === 'size') {
      const x = a * p + b * q2, y = b * p + d * q2, v = hyp(x, y);
      return { fig: { m: [a, b, b, d], p: [p, q2] }, ctx: `${m.w} has the matrix ${tab(a, b, b, d)}, in µm for each kN. The push is [${g(p)}, ${g(q2)}] kN. What is the size of the whole movement?`, givens: [['top left', a, U], ['other corners', b, U], ['bottom right', d, U], ['push across', p, 'kN'], ['push down', q2, 'kN']],
        steps: [{ label: 'Movement across', show: `${g(a)} µm/kN × ${g(p)} kN + ${g(b)} µm/kN × ${g(q2)} kN`, v: x, unit: 'µm' }, { label: 'Movement down', show: `${g(b)} µm/kN × ${g(p)} kN + ${g(d)} µm/kN × ${g(q2)} kN`, v: y, unit: 'µm' }, sizeStep('Size', x, y, v, 'µm')],
        ask: 'Size of the movement', ans: v, unit: 'µm', tol: rel(v, TOL), rough: q => [root3(x, y, q), root3(q(a * p) + q(b * q2), q(b * p) + q(d * q2), q)],
        traps: [[x + y, 'Across and down are at right angles, so they do not add. Square both, add, take the root.'], [x, 'That is only the movement across. Use the movement down too.'], [y, 'That is only the movement down. Use the movement across too.']],
        hints: ['Use one row for each part of the movement.', 'Then size = root of (across² + down²).'], sense: 'The size is larger than each part, and smaller than the two parts added.' };
    }
    const x = b * p, y = d * q2, v = x + y;
    return { fig: { m: [a, b, b, d], p: [p, q2] }, ctx: `${m.w} has the matrix ${tab(a, b, b, d)}, in µm for each kN. The push is [${g(p)}, ${g(q2)}] kN. How far does it move down?`, givens: [['top left', a, U], ['bottom left', b, U], ['bottom right', d, U], ['push across', p, 'kN'], ['push down', q2, 'kN']],
      steps: [{ label: 'From the push across', show: `${g(b)} µm/kN × ${g(p)} kN`, v: x, unit: 'µm' }, { label: 'From the push down', show: `${g(d)} µm/kN × ${g(q2)} kN`, v: y, unit: 'µm' }, { label: 'Movement down', show: q => `${q(x)} µm + ${q(y)} µm`, work: q => q(x) + q(y), v, unit: 'µm' }],
      ask: 'Movement down', ans: v, unit: 'µm', tol: rel(v, TOL), rough: q => [q(x) + q(y)],
      traps: [[a * p + b * q2, 'That is the movement across: the top row. Down uses the second row.'], [y, 'The push across moves it down as well. Add that part.'], [d * p + b * q2, 'The first number goes with the push across, the second with the push down.']],
      hints: ['Movement down: use the second row.', 'First number × push across, plus second number × push down.'], sense: 'Both pushes make this movement larger, because every number in the row is positive.' };
  })
};

/* a symmetric matrix that does not turn [i, j]: factor lo + t (i² + j²) along it, lo at right angles to it. Every number has at most one decimal */
const whole = v => Math.abs(v * 10 - Math.round(v * 10)) < 1e-9, one = v => +v.toFixed(1);
const keeps = (r, i, j, most = 12, top = 6) => { for (;;) { const lo = span(r, 1, top, 0.1), t = span(r, 0.1, 6, 0.1), M = [lo + t * i * i, t * i * j, lo + t * j * j]; if (M.every(whole) && Math.max(M[0], M[2]) <= most && M[1] >= 0.4) return { M: M.map(one), lo, big: one(lo + t * (i * i + j * j)) }; } };
const HOLD = ['A bearing support', 'A pump mount', 'A gearbox support', 'An engine stand'], KN = 'µm/kN', MG = (A, B, D) => [['top left', A, KN], ['other corners', B, KN], ['bottom right', D, KN]];
const TURNED = ['The push is turned', 'The push is not turned'], SIDE = [0.25, 0.5, 2, 3, 4].map(v => [String(v), v]);
/* every s a learner is likely to type: whole numbers, 1 divided by them (also to 2 decimals), and some between. One reply for all: it neither gives the factors nor says which way to go */
const TRIES = [...new Set([1, 1.5, 0.75, 2.5, ...[2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap(n => [n, 1 / n, +(1 / n).toFixed(2)])])], close = (a, b) => Math.abs(a - b) <= 0.03 * Math.abs(b);
const RULE = 'Across bigger, push down less; down bigger, push down more.', UNEVEN = `At this s the two factors are not equal. Work out both factors for your own s on the scratch pad. ${RULE}`;
/* ---------- 5 · directions that are not turned: test a push, search for one, use the right angle ---------- */
S['f3.eig'] = {
  title: 'Find the directions that are not turned', unit: 'f3',
  gen: drawn('f3.eig', ['turned', 'find', 'other'], (k, r, o) => {
    const w = an(r, o, HOLD);
    if (k === 'turned') {
      const PUSH = [[1, 2], [2, 1], [1, 3], [3, 1], [1, 4], [4, 1], [2, 3], [3, 2]], [i, j] = pick(r, o && o.first ? o.proof ? PUSH.slice(4) : PUSH.slice(0, 4) : PUSH), same = r() < 0.5; let A, B, D, x, y;
      if (same) { const m = keeps(r, i, j, 16); [A, B, D] = m.M; } else do { A = span(r, 3, 9, 0.1); B = span(r, 0.5, 2.8, 0.1); D = r() < 0.4 ? A : span(r, 3, 9, 0.1); x = (A * i + B * j) / i; y = (B * i + D * j) / j; } while (Math.abs(x - y) < 0.1 * Math.max(x, y) || A * D <= B * B * 1.3);
      x = (A * i + B * j) / i; y = (B * i + D * j) / j; const X = A * i + B * j, Y = B * i + D * j;
      return { fig: { m: [A, B, B, D], p: [i, j] }, ctx: `${w} has the matrix ${tab(A, B, B, D)}, in µm for each kN. The push is [${i}, ${j}] kN. Is it turned? Find both factors, then decide.`, givens: [...MG(A, B, D), ['push across', i, 'kN'], ['push down', j, 'kN']],
        steps: [{ label: 'Factor across', show: `(${g(A)} × ${i} + ${g(B)} × ${j}) ÷ ${i}`, v: x, unit: KN, key: true, traps: [...(i > 1 ? [[X, 'That is the movement across. Divide it by the push across.']] : [[X / j, 'Divide the movement across by the push across, not by the push down.']]), ...(same ? [] : [[y, 'That is the factor down. The factor across uses the top row.']])] }, { label: 'Factor down', show: `(${g(B)} × ${i} + ${g(D)} × ${j}) ÷ ${j}`, v: y, unit: KN, key: true }],   // key: on their own both boxes stay, and the choice comes only when both are right
        ask: 'Factor down', ans: y, unit: KN, tol: rel(y, TOL), rough: q => [q(q(B * i) + q(D * j)) / j],
        judge: { q: 'Is this push turned?', choices: TURNED, ans: same ? 1 : 0, hint: 'Compare the two factors. If they are equal, the push is not turned.' },
        traps: [...(j > 1 ? [[Y, 'That is the movement down. Divide it by the push down.']] : []), ...(same ? [] : [[x, 'That is the factor across. The factor down uses the second row.']]), ...(i !== j && i > 1 ? [[Y / i, 'Divide the movement down by the push down, not by the push across.']] : []), [D, 'Use the first number in the row too.']],
        hints: ['Movement across comes from the top row, movement down from the second row.', 'Factor = movement ÷ push, for the same part.'], sense: same ? `Both factors are ${g(x)}, so the support only makes this push larger. It does not turn it.` : `The two factors are ${sig(x)} and ${sig(y)}. They are different, so the support turns this push.` };
    }
    if (k === 'find') {
      const [name, s] = pick(r, SIDE), i = s < 1 ? 1 / s : 1, j = s < 1 ? 1 : s, m = (() => { for (;;) { const m = keeps(r, i, j, 14); if (![...TRIES, 1 / s].some(z => close(z, m.big))) return m; } })(), { M: [A, B, D], big } = m, x = A + B, y = B + D, side = L => L.filter(z => z[1] !== s && (s < 1 ? z[1] < 1 : z[1] > 1)).map(([n, z]) => [n, z, A + B * z, (B + D * z) / z]), near = side(SIDE);
      const line = ([n, z, a, b]) => `s = ${n}: ${sig(a)} across and ${sig(b)} down, so ${a > b ? 'less' : 'more'} push down`;
      return { fig: { m: [A, B, B, D], p: [1, 's'] }, ctx: `${w} has the matrix ${tab(A, B, B, D)}, in µm for each kN. One push [1, s] kN is not turned. Here s is positive: a whole number, or 1 divided by a whole number. Try values on the scratch pad, and type only the s whose two factors come out equal. Write a fraction as a decimal: 1/8 is 0.125.`, givens: MG(A, B, D),
        steps: [{ label: 'Factor across at s = 1', show: `${g(A)} + ${g(B)} × 1`, v: x, unit: KN }, { label: 'Factor down at s = 1', show: `(${g(B)} + ${g(D)} × 1) ÷ 1`, v: y, unit: KN }, { label: 'The s that makes the factors equal', show: `${x > y ? 'Across' : 'Down'} is bigger at s = 1, so push down ${x > y ? 'less' : 'more'}. ${near.map(line).join('. ')}. Try s = ${name}: ${g(A)} + ${g(B)} × ${g(s)} = ${sig(big)}, and (${g(B)} + ${g(D)} × ${g(s)}) ÷ ${g(s)} = ${sig(big)}. Equal`, v: s, unit: '(ratio, no unit)' }],
        ask: 's', ans: s, unit: '(ratio, no unit)', tol: 0.005 * s, traps: [[-1 / s, 'This push is not turned either, but it is the other direction, at right angles to the one asked for. Here s is positive.'], [1 / s, `Is your s the push across for 1 down? Here s is the push down for 1 across. Work out both factors for your own s on the scratch pad: they must be equal. ${RULE}`], ...TRIES.filter(z => !close(z, s) && !close(z, 1 / s)).map(z => [z, UNEVEN]), [big, 'That is the factor. The question asks for s, the push down.']],
        hints: [`Start with s = 1 and work out both factors. ${RULE}`, 'Factor across = first number + second number × s. Factor down = (first number + second number × s) ÷ s, from the second row.'], even: true, sense: `Both factors are ${sig(big)}, so the support does not turn this push. It lies nearer to ${s < 1 ? 'straight across' : 'straight down'}, the side where the matrix has its larger number.` };
    }
    const [i, j] = pick(r, [[1, 2], [2, 1], [1, 3], [3, 1]]), { M: [A, B, D], lo, big } = keeps(r, i, j, 14, 8), x = A * j - B * i, v = lo, Y = B * j - D * i;
    return { fig: { m: [A, B, B, D], p: [j, -i] }, ctx: `${w} has the matrix ${tab(A, B, B, D)}, in µm for each kN. The push [${i}, ${j}] kN is not turned. So [${j}, −${i}] kN, at right angles, is not turned either. What is the factor of this second push?`, givens: [...MG(A, B, D), ['second push, across', j, 'kN'], ['second push, down', -i, 'kN']],
      steps: [{ label: 'Movement across', show: `${g(A)} × ${j} − ${g(B)} × ${i}`, v: x, unit: 'µm', traps: [[A * j + B * i, 'The push down is negative, so its part is taken away.']] }, { label: 'Factor', show: q => `${q(x)} ÷ ${j}`, work: q => q(x) / j, v, unit: KN }], ask: 'Factor of the second push', ans: v, unit: KN, tol: rel(v, TOL), rough: q => [q(q(A * j) - q(B * i)) / j, q(x) / j],
      traps: [[big, `That is the factor of the first push, [${i}, ${j}]. Put [${j}, −${i}] through the matrix.`], ...(j > 1 ? [[x, 'That is the movement across. Divide it by the push across.']] : []), [(A * j + B * i) / j, `The push down is −${i}, so its part is taken away.`], ...(i > 1 ? [[Math.abs(Y), `That is the movement down, without its sign. Divide it by the push down, −${i} kN.`]] : [])],   // with i = 1 the movement down is the factor itself, so it is no slip
      hints: [`Put [${j}, −${i}] through the top row. The second number is multiplied by −${i}.`, 'Then divide the movement across by the push across.'], sense: 'The matrix is symmetric, so its two directions are at right angles. The second row gives the same factor: minus ÷ minus is plus.' };
  })
};

/* ---------- 6 · the same rules in letters ---------- */
const V = o => Object.fromEntries(Object.entries(o)), W1 = [1, 9], W2 = [0.5, 4];
/* each method's own lines: method (shown when the method is new to the learner) and methodMiss (after a miss that has no name). The player reads both from its next update */
const HOW = {
  sub: { method: 'Method: write the part across and the part down first. The square of a size is one part squared plus the other part squared.', methodMiss: 'Check it on the scratch pad: draw the arrow, write its part across and its part down, then use them.' },
  alg: { method: 'Method: multiply the matching parts, then add. A matrix row and a push work the same way: first × across, plus second × down.', methodMiss: 'Check it on the scratch pad: write each product of matching parts on its own line, then add them.' },
  solve: { method: 'Method: do the same thing to both sides until the letter asked for stands alone. If there are two equations, add or subtract them first, so that one letter goes away.', methodMiss: 'Check it on the scratch pad: write the equation, then do one thing to both sides at a time.' } };
const F6 = (m, ctx, ask, expr, vars, traps, hints, work, extra) => ({ m, ...HOW[m], ctx, ask: ask + ' =', expr, vars: V(vars), traps, hints, work, show: work[work.length - 1], ...extra });
const SIZE = 'That is the size itself. The question asks for its square, so leave out the root.';
/* the worked example beside the learner's first formula: one short one for each method, never a question of the pool. The player asks for it with empty options, gen(r, {}) */
const SHOWN = () => [
  F6('sub', 'An arrow is [a, b]. Write the square of its size, Q, using a and b.', 'Q', 'a^2 + b^2', { a: W1, b: W2 }, [['(a + b)^2', 'Square each part first, then add.']], ['Size squared = across squared + down squared.'], ['Across: a. Down: b.', 'Q = a² + b²']),
  F6('alg', `The matrix is ${tab('a', 'b', 'c', 'd')}. The push is [p, 0]. Write the movement across, A, using these letters.`, 'A', 'a*p', { a: W1, b: W2, c: W2, d: W1, p: W1 }, [['c*p', 'That is the movement down: the second row.']], ['Across: use the top row.'], ['a × p + b × 0', 'A = ap']),
  F6('solve', `The matrix ${tab('a', 'b', 'b', 'a')} has the factor h = a − b for [1, −1]. Write a using h and b.`, 'a', 'h + b', { h: [1, 5], b: W2 }, [['h - b', 'b is taken away, so undo it by adding.']], ['Add b to both sides.'], ['h = a − b', 'a = h + b'])];
S['f3.derive'] = {
  title: 'Work with arrows in letters', unit: 'f3', kind: 'formula',
  gen(r, o) { return o && !Object.keys(o).length ? cycle('f3.derive.shown', SHOWN()) : pv('f3.derive', [
    F6('sub', 'A force has the size F. Its angle from straight across has the cosine c and the sine s. Write the part across, A, using F, c and s.', 'A', 'F*c', { F: [10, 90], c: [0.2, 0.9], s: [0.2, 0.9] }, [['F*s', 'The sine gives the part down.'], ['F/c', 'A part is smaller than the whole: multiply by the cosine.']], ['Across is the side next to the angle.'], ['Side next to the angle = size × cosine', 'A = Fc'], { easy: true }),
    F6('sub', 'A force has the size F. Its angle from straight down has the cosine c and the sine s. Write the part across, A, using F, c and s.', 'A', 'F*s', { F: [10, 90], c: [0.2, 0.9], s: [0.2, 0.9] }, [['F*c', 'This angle is measured from straight down, so across is the side opposite it.'], ['F/s', 'A part is smaller than the whole: multiply.']], ['Which side is opposite an angle measured from straight down?'], ['Across is opposite this angle', 'A = Fs'], { fig: { a: [[62, 1, 'F']], angs: [[62, 'angle', 90]] } }),
    F6('sub', 'An arrow is [a, b]. Another arrow is [c, 0]. They are added. Write the square of the total’s size, Q, using a, b and c.', 'Q', '(a + c)^2 + b^2', { a: W1, b: W2, c: W1 }, [['sqrt((a + c)^2 + b^2)', SIZE], ['a^2 + b^2 + c^2', 'Add the parts across first. Then square.'], ['(a + b + c)^2', 'Across and down are at right angles: square each part, then add.'], ['a + c + b', 'Square each part before you add.']], ['Across: a + c. Down: b.', 'Size squared = across squared + down squared.'], ['Total = [a + c, b]', 'Q = (a + c)² + b²']),
    F6('sub', 'Air moves at u along the axis. A blade moves at v at right angles to it. Write the square of the speed that the blade feels, Q, using u and v.', 'Q', 'u^2 + v^2', { u: W1, v: W2 }, [['sqrt(u^2 + v^2)', SIZE], ['u^2 - v^2', 'To take an arrow away, turn it round and add it. So both squares are added.'], ['(u - v)^2', 'The two arrows point along different lines: square each part, then add.'], ['(u + v)^2', 'Square each part first, then add.']], ['Air − blade has the parts u and −v.'], ['Wind felt = [u, −v]', 'Q = u² + v²']),
    F6('sub', 'Gas moves at u along the axis and at k the way a blade moves. The blade moves at v. Write the square of the gas speed seen from the blade, Q, using u, v and k.', 'Q', 'u^2 + (k - v)^2', { u: W1, v: W2, k: [5, 12] }, [['sqrt(u^2 + (k - v)^2)', SIZE], ['u^2 + k^2', 'That is seen by someone standing still. Take v away from k.'], ['u^2 + (k + v)^2', 'The blade moves the same way as k: take v away.'], ['u^2 + k^2 - v^2', 'Subtract first, then square the result.']], ['Subtract the blade’s speed from the part that points the same way.'], ['Seen from the blade = [u, k − v]', 'Q = u² + (k − v)²']),
    F6('alg', 'A force is [a, b] and a velocity is [c, d]. Write the power P using a, b, c and d.', 'P', 'a*c + b*d', { a: W1, b: W2, c: W1, d: W2 }, [['a*d + b*c', 'Multiply matching parts: across with across, down with down.'], ['(a + b)*(c + d)', 'Multiply the matching parts first, then add.'], ['a*b + c*d', 'Each product takes one part from the force and one from the velocity.']], ['Power is force dot velocity.'], ['Across × across + down × down', 'P = ac + bd']),
    F6('alg', 'A force is [a, b]. A blade moves only down, at speed v. Write the power P using a, b and v.', 'P', 'b*v', { a: W1, b: W2, v: [10, 90] }, [['a*v', 'The blade does not move across, so a gives no power.'], ['(a + b)*v', 'The part across gives no power: nothing moves that way.']], ['The velocity is [0, v].'], ['a × 0 + b × v', 'P = bv'], { easy: true }),
    F6('alg', `The matrix is ${tab('a', 'b', 'c', 'd')}. The push is [p, q]. Write the movement down, D, using these letters.`, 'D', 'c*p + d*q', { a: W1, b: W2, c: W2, d: W1, p: W1, q: W2 }, [['a*p + b*q', 'That is the movement across: the top row.'], ['b*p + d*q', 'Go along the second row, not down the second column.'], ['d*p + c*q', 'The first number goes with the push across.']], ['Down is the second output: use the second row.'], ['Second row dot push', 'D = cp + dq']),
    F6('alg', `The matrix is ${tab('a', 'b', 'b', 'a')}. The arrow [1, −1] goes in. Write the top part of what comes out, T, using a and b.`, 'T', 'a - b', { a: [5, 9], b: W2 }, [['a + b', 'The second part of this arrow is minus one.'], ['b - a', 'That is the second part. The top row starts with a.']], ['Top row: first number × 1, plus second number × −1.'], ['a × 1 + b × (−1)', 'T = a − b']),
    F6('alg', `The matrix is ${tab('a', 'b', 'b', 'd')}. The push is [2, 1]. Write the movement across, A, using a, b and d.`, 'A', '2*a + b', { a: W1, b: W2, d: W1 }, [['a + b', 'The push across is 2, so a counts twice.'], ['2*b + d', 'That is the second row. Across uses the top row.'], ['a + 2*b', 'The 2 is the push across, so it goes with the first number.']], ['Across: use the top row.'], ['a × 2 + b × 1', 'A = 2a + b']),
    F6('solve', 'A force has the size F. Its part across is A = Fc, where c is a cosine. Write F using A and c.', 'F', 'A/c', { A: [10, 90], c: [0.2, 0.9] }, [['A*c', 'Undo the multiplication: divide by c.'], ['c/A', 'Swap top and bottom: A goes on top.']], ['Divide both sides by c.'], ['A = Fc', 'F = A/c'], { easy: true }),
    F6('solve', `The matrix ${tab('a', 'b', 'b', 'a')} has the factor g = a + b for [1, 1]. Write b using g and a.`, 'b', 'g - a', { g: [10, 15], a: W1 }, [['a - g', 'Order: take a away from g.'], ['g/a', 'a is added, so undo it by subtracting.']], ['Subtract a from both sides.'], ['g = a + b', 'b = g − a']),
    F6('solve', `The matrix ${tab('a', 'b', 'b', 'a')} has the two factors g = a + b and h = a − b. Write a using g and h.`, 'a', '(g + h)/2', { g: [6, 12], h: [1, 5] }, [['g + h', 'Adding the two gives 2a. Halve it.'], ['(g - h)/2', 'That is b. Add the two factors to remove b.']], ['Add the two equations: what happens to b?'], ['g + h = 2a', 'a = (g + h)/2']),
    F6('solve', `The matrix ${tab('a', 'b', 'b', 'a')} has the two factors g = a + b and h = a − b. Write b using g and h.`, 'b', '(g - h)/2', { g: [6, 12], h: [1, 5] }, [['g - h', 'Subtracting gives 2b. Halve it.'], ['(g + h)/2', 'That is a. Subtract the two factors to remove a.'], ['(h - g)/2', 'Order: take h away from g.']], ['Subtract the second equation from the first: what happens to a?'], ['g − h = 2b', 'b = (g − h)/2']),
    F6('solve', 'A gauge reads m = ap + bq. Write the push across, p, using m, a, b and q.', 'p', '(m - b*q)/a', { m: [40, 90], a: W1, b: W2, q: W2 }, [['m - b*q/a', 'Brackets: the whole of m − bq is divided by a.'], ['m/a - b*q', 'Divide both terms by a.'], ['(m + b*q)/a', 'bq is added, so undo it by subtracting.']], ['First take bq away from both sides. Then divide by a.'], ['m − bq = ap', 'p = (m − bq)/a'])
  ]); }
};
/* the problem's own picture, for a unit page's stage: its arrows or its matrix, with the given numbers only (pics/machine.js) */
for (const s of Object.values(S)) s.stage = P => P.fig && window.F3P && window.F3P.problem ? window.F3P.problem(P.fig) : '';
K.add(S);
})();
