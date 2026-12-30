/* c5 pictures · the squeeze, in the order of the Watch. P.hook (steps 1, 2) the compressor cut open; bars of heat on one scale: P.rises (3), P.one (4),
   P.two (5), P.both (6), P.esn (9), P.turb (12); P.many (7) the whole against the number of steps; P.small (8) the exponent; P.turn (10) the rule turned
   round; P.pair (11) two compressors; P.end (13). Each has a tall drawing and a low one for a short phone (common.js). */
(function () {
'use strict';
const C = window.C5, P = window.C5P, { cue, txt, svg, short, bars, f, T } = P, X = C.EX, E = C.E, K = v => `${f(v, 1)} K`, pc = v => `${f(100 * v, 1)} %`;
const put = (n, [big, low]) => { P[n] = big; P[n + 'Low'] = low; };

/* ---- the machine: casing, drum, eleven rows of blades that get shorter; the air's lines take the colour of its temperature ---- */
const drum = (W, H, n = 11) => { const x0 = W * .16, x1 = W * .84, m = H / 2, top = t => m - H * (.46 - .2 * t), hub = t => m - H * (.14 + .06 * t), X = t => x0 + (x1 - x0) * t, up = y => H - y;
  const temp = t => T(E.T1 * Math.pow(E.T2 / E.T1, t)), stop = [0, .25, .5, .75, 1].map(t => `<stop offset="${t}" stop-color="${temp(t)}"/>`).join(''), defs = `<linearGradient id="c5-hot" gradientUnits="userSpaceOnUse" x1="${x0}" y1="0" x2="${x1}" y2="0">${stop}</linearGradient>`;
  const both = fn => fn(y => y) + fn(up), wall = both(q => `<path class="body" d="M${x0} ${q(top(0)).toFixed(1)}L${x1} ${q(top(1)).toFixed(1)}V${q(top(1) - H * .05).toFixed(1)}L${x0} ${q(top(0) - H * .035).toFixed(1)}Z"/>`);
  const blades = Array.from({ length: n }, (_, i) => { const t = (i + .5) / n, w = (x1 - x0) / n * .3; return both(q => `<path class="ln2" d="M${(X(t) - w).toFixed(1)} ${q(hub(t)).toFixed(1)}L${(X(t) + w * .4).toFixed(1)} ${q(top(t) + 2).toFixed(1)}"/>`); }).join('');
  const lines = both(q => [.3, .7].map(a => { const y = t => q(hub(t) + (top(t) - hub(t)) * a).toFixed(1); return `<path class="air" stroke="url(#c5-hot)" d="M4 ${y(0)}L${x0} ${y(0)}L${x1} ${y(1)}H${W - 4}"/>`; }).join(''));
  return { defs, art: `<g data-obj="compressor">${wall}<path class="body" d="M${x0} ${hub(0).toFixed(1)}L${x1} ${hub(1).toFixed(1)}V${up(hub(1)).toFixed(1)}L${x0} ${up(hub(0)).toFixed(1)}Z"/>${blades}</g>${lines}` }; };
/* the two labels under the machine belong to it (the shared layout check follows them) */
const mine = s => s.replace('<text ', '<text data-by="compressor" ');
{ const big = drum(480, 150), low = drum(280, 50), L = `ESN 011’s high-pressure compressor, cut open. Air goes in at ${f(E.T1)} kelvin on the left and comes out hot on the right, at ${f(E.r, 2)} times the pressure. A perfect compressor would heat it to ${f(E.Ts)} kelvin. The real air comes out hotter.`;
  P.hook = svg(480, 262, L, `${cue(0, big.art + mine(txt(0, 176, `in: ${f(E.T1)} K`, 'k')) + mine(txt(480, 176, `out: ${f(E.r, 2)} × the pressure`, 'k', 'end')))}${cue(1, txt(0, 216, 'perfect', 'b') + txt(480, 216, `${f(E.Ts)} K`, 'b', 'end'))}${cue(2, txt(0, 252, 'real', 'b') + txt(480, 252, 'hotter: ? K', 'b', 'end'))}`, { defs: big.defs });
  P.hookLow = short(98, L, `${cue(0, low.art + mine(txt(0, 62, `in: ${f(E.T1)} K`, 'k')) + mine(txt(280, 62, `out: ${f(E.r, 2)} × pressure`, 'k', 'end')))}${cue(1, txt(0, 79, 'perfect', 'b') + txt(280, 79, `${f(E.Ts)} K`, 'b', 'end'))}${cue(2, txt(0, 95, 'real', 'b') + txt(280, 95, 'hotter: ? K', 'b', 'end'))}`, { defs: low.defs }); }
/* the guess: ten good steps in a line, and a question over all of them */
{ const row = (W, y, h, fs) => { const w = W / 10; return Array.from({ length: 10 }, (_, i) => `<rect x="${(i * w + 2).toFixed(1)}" y="${y}" width="${(w - 4).toFixed(1)}" height="${h}" rx="4" class="body"/>`).join(''); };
  const L = 'Ten compressor steps in a line. Each one is 90 percent efficient. How good is the whole compressor?', D = 'Ten steps, each 90 percent efficient. The whole is worse than its steps.', n = f(100 * X.eta);
  P.ten = svg(480, 170, L, `${txt(0, 24, `each step: ${n} %`, 'b')}${row(480, 40, 56)}<path class="ln2" d="M2 108V118H478V108"/><g class="q0">${txt(240, 152, 'the whole: ?', 'b', 'middle')}</g><g class="q1">${txt(240, 152, `the whole: less than ${n} %`, 'b', 'middle')}</g>`, { done: D });
  P.tenLow = short(66, L, `${txt(0, 12, `each step: ${n} %`, 'b')}${row(280, 18, 22)}<path class="ln2" d="M2 43V48H278V43"/><g class="q0">${txt(140, 63, 'the whole: ?', 'b', 'middle')}</g><g class="q1">${txt(140, 63, `the whole: less than ${n} %`, 'b', 'middle')}</g>`, { done: D }); }

/* ---- bars of heat: they start at the air that goes in ---- */
put('rises', bars(`Two squeezes from ${f(X.T1)} kelvin to ${f(X.r)} times the pressure, as bars that start at ${f(X.T1)} kelvin. The perfect rise is the shorter bar. The real rise is longer: the extra is drawn in orange.`, [
  { n: 'perfect rise', s: [[X.T1, X.Ts1, 'pf']], at: 1 }, { n: 'real rise', s: [[X.T1, X.Ts1, 'pf'], [X.Ts1, X.T1 + X.rise1 * 1.12, 'ex']], at: 2 }], X.T1, X.T1 + X.rise1 * 1.2));   // a sketch: the real numbers come with the next question
put('one', bars(`Air at ${f(X.T1)} kelvin is squeezed ${f(X.r)} times. A perfect squeeze ends at ${f(X.Ts1, 1)} kelvin. Where does the real one end, with ${f(100 * X.eta)} percent efficiency?`, [
  { n: `perfect, from ${f(X.T1)} K`, v: `to ${K(X.Ts1)}`, s: [[X.T1, X.Ts1, 'pf']] }, { n: `real, η = ${f(X.eta, 2)}`, v: `to ${K(X.T2)}`, q: 'to ? K', s: [[X.T1, X.Ts1, 'pf']], s1: [[X.Ts1, X.T2, 'ex']] }], X.T1, X.T2 * 1.02,
  { done: `The real air leaves at ${f(X.T2, 1)} kelvin, hotter than the perfect ${f(X.Ts1, 1)}.` }));
put('two', bars(`Two equal steps, one after the other. The first starts at ${f(X.T1)} kelvin and adds ${f(X.rise1, 1)}. The second starts at ${f(X.T2, 1)} kelvin. How much does it add?`, [
  { n: 'first step', v: `+ ${K(X.rise1)}`, s: [[X.T1, X.Ts1, 'pf'], [X.Ts1, X.T2, 'ex']], at: 0 }, { n: `second, from ${f(X.T2, 1)} K`, v: `+ ${K(X.rise2)}`, q: '+ ? K', s: [[X.T2, X.T2 + 6, 'pf']], s1: [[X.T2, X.T2 * Math.pow(X.r, C.k), 'pf'], [X.T2 * Math.pow(X.r, C.k), X.T3, 'ex']], at: 2 }], X.T1, X.T3,
  { done: `The second step adds ${f(X.rise2, 1)} kelvin, the first only ${f(X.rise1, 1)}.` }));
put('both', bars(`Both steps as one compressor, from ${f(X.T1)} kelvin to ${f(X.r2)} times the pressure. A perfect one adds ${f(X.perfect, 1)} kelvin, the real steps add ${f(X.real, 1)}. How efficient is the whole?`, [
  { n: 'perfect', v: `+ ${K(X.perfect)}`, s: [[X.T1, X.Ts, 'pf']], at: 0 }, { n: 'both real steps', v: `+ ${K(X.real)}`, s: [[X.T1, X.Ts, 'pf'], [X.Ts, X.T3, 'ex']], at: 1 }, { n: 'the whole', v: pc(X.whole), q: '? %', at: 3 }], X.T1, X.T3,
  { done: `The whole is ${f(100 * X.whole, 1)} percent efficient, below the ${f(100 * X.eta)} percent of each step.` }));
put('esn', bars(`ESN 011’s high-pressure compressor. Air goes in at ${f(E.T1, 1)} kelvin and is squeezed ${f(E.r, 2)} times. A perfect one would end at ${f(E.Ts, 1)} kelvin. Each tiny step is ${f(100 * E.e, 1)} percent efficient. Where does the real air end?`, [
  { n: `perfect, from ${f(E.T1, 1)} K`, v: `to ${K(E.Ts)}`, s: [[E.T1, E.Ts, 'pf']] }, { n: `real, e = ${f(E.e, 3)}`, v: `to ${K(E.T2)}`, q: 'to ? K', s: [[E.T1, E.Ts, 'pf']], s1: [[E.Ts, E.T2, 'ex']] }], E.T1, E.T2 * 1.01,
  { done: `The real air leaves at ${f(E.T2, 1)} kelvin, ${f(E.extra, 1)} kelvin hotter than perfect.` }));
put('turb', bars('A turbine. The gas cools as it pushes. A perfect turbine has the longer fall, the real one a shorter fall: some work was not taken out, and that part is drawn in orange.', [
  { n: 'perfect fall', s: [[0, 100, 'pf']], at: 0 }, { n: 'real fall', v: 'orange: not taken out', s: [[0, 90, 'pf'], [90, 100, 'ex']], at: 1 }], 0, 101));

/* ---- the whole against the number of steps: the points after the second wait for the answer ---- */
{ const N = [1, 2, 4, 8, 16], V = N.map(n => C.steps(X.r2, n, X.eta)), lim = X.limit;
  const L = `How good the whole is, against the number of steps, for ${f(X.r2)} times the pressure. Every step is ${f(100 * X.eta)} percent efficient. One step: ${f(100 * V[0])} percent. Two steps: ${f(100 * V[1], 1)}. What happens with more?`, D = `With more steps the whole falls to ${f(100 * V[4], 1)} percent at 16 steps and settles at ${f(100 * lim, 1)} percent.`;
  const make = (W, H, l, fs, r) => { const x = i => l + 14 + (W - l - 40) / 4 * i, y = v => H - fs * 1.7 - (v - .85) / .055 * (H - fs * 3), p = i => `${x(i).toFixed(1)} ${y(V[i]).toFixed(1)}`, dot = i => `<circle cx="${x(i).toFixed(1)}" cy="${y(V[i]).toFixed(1)}" r="${r}" class="pt"/>`;
    return `<path class="ax" d="M${l} ${fs * .4}V${H - fs * 1.4}H${W}"/>${[.86, .9].map(v => txt(l - 6, y(v) + fs * .34, f(100 * v), 'k', 'end')).join('')}${txt(l + 8, fs * .9, 'the whole, %', 'k')}${N.map((n, i) => txt(x(i), H - fs * .3, n, 'k', 'middle')).join('')}<path class="ln" d="M${p(0)}L${p(1)}"/>${dot(0)}${dot(1)}<g class="q1"><path class="exl" d="M${[1, 2, 3, 4].map(p).join('L')}"/><path class="dash" d="M${l} ${y(lim).toFixed(1)}H${W}"/>${[1, 2, 3, 4].map(dot).join('')}</g>`; };
  P.many = svg(480, 266, L, make(480, 238, 46, 22, 7) + txt(480, 260, 'steps', 'k', 'end'), { done: D });
  P.manyLow = short(104, L, make(280, 104, 30, 14, 3.5), { done: D }); }

/* ---- very small steps: the efficiency goes into the power ---- */
{ const lab = a => `T₂ ÷ T₁ = PR^${a}`, L = 'Two curves of temperature against pressure ratio. The lower one is perfect and has the exponent k. The upper one is made of very many small real steps. What is its exponent?', D = 'The upper curve, of small real steps, has the exponent k divided by e.';
  const make = (W, H, fs, tick) => { const R = X.r2, top = Math.pow(R, C.k / .8), x = r => fs * .5 + (W - fs) * Math.log(r) / Math.log(R), y = t => H - fs * .5 - (t - 1) / (top - 1) * (H - fs * 1.2), cv = p => Array.from({ length: 41 }, (_, i) => { const r = Math.pow(R, i / 40); return `${x(r).toFixed(1)} ${y(Math.pow(r, p)).toFixed(1)}`; }).join('L');
    return `<path class="ax" d="M${fs * .5} ${fs * .4}V${H - fs * .5}H${W - fs * .5}"/><path class="ln" d="M${cv(C.k)}"/>${cue(0, `<path class="exl" d="M${cv(C.k / .8)}"/>${Array.from({ length: 20 }, (_, i) => { const r = Math.pow(R, (i + 1) / 20), Y = y(Math.pow(r, C.k / .8)); return `<path class="ln2" d="M${x(r).toFixed(1)} ${(Y - tick).toFixed(1)}v${2 * tick}"/>`; }).join('')}`)}
      ${txt(fs * 1.1, fs * 1.2, 'small real steps', 'b')}<g class="q0">${txt(fs * 1.1, fs * 2.4, 'exponent: ?', 'b')}</g><g class="q1">${txt(fs * 1.1, fs * 2.4, 'exponent: k ÷ e', 'b')}</g>${txt(W - fs * .6, H - fs * .9, 'perfect: exponent k', '', 'end')}`; };
  P.small = svg(480, 260, L, make(480, 260, 22, 7), { done: D }); P.smallLow = short(82, L, make(280, 82, 14, 3), { done: D }); }   // drawn with e = 0.80, so that the two curves stand apart

/* ---- the rule turned round, with ESN 011's own numbers ---- */
{ const t = E.T2 / E.T1, L = `The rule turned round for ESN 011. Temperature ratio: ${f(E.T2, 1)} divided by ${f(E.T1, 1)} is ${f(t, 3)}. Raised to the power ${f(E.e, 3)} divided by ${f(C.k, 4)}, it gives the pressure ratio ${f(E.r, 2)}.`;
  const line = (W, y, a, b) => txt(0, y, a) + txt(W, y, b, 'b', 'end');
  P.turn = svg(480, 176, L, `${cue(1, line(480, 24, 'metal allows', K(E.T2)))}${cue(2, `<path class="ax" d="M0 44H480"/>${line(480, 78, `${f(E.T2, 1)} ÷ ${f(E.T1, 1)}`, f(t, 3))}${line(480, 114, `exponent ${f(E.e, 3)} ÷ ${f(C.k, 4)}`, f(E.e / C.k, 3))}`)}${cue(3, `<path class="ax" d="M0 132H480"/>${line(480, 166, `${f(t, 3)}^${f(E.e / C.k, 3)}`, `${f(E.r, 2)} × the pressure`)}`)}`);
  P.turnLow = short(66, L, `${cue(1, line(280, 12, 'metal allows', K(E.T2)))}${cue(2, `${line(280, 29, `${f(E.T2, 1)} ÷ ${f(E.T1, 1)}`, f(t, 3))}${line(280, 46, `exponent ${f(E.e, 3)} ÷ ${f(C.k, 4)}`, f(E.e / C.k, 3))}`)}${cue(3, line(280, 63, `${f(t, 3)}^${f(E.e / C.k, 3)}`, `${f(E.r, 2)} × pressure`))}`); }

/* ---- two compressors with the same blades ---- */
{ const L = `Two compressors. A squeezes ${f(X.r)} times and is ${f(100 * E.four, 1)} percent efficient as a whole. B squeezes ${f(E.r, 2)} times and is ${f(100 * E.whole, 1)} percent. Which has the better blades?`, D = `Both have the same blades: each small step is ${f(100 * E.e, 1)} percent efficient in A and in B.`;
  const make = (W, fs, y0, rh) => [[0, 'A', X.r, E.four, 0], [1, 'B', E.r, E.whole, 1]].map(([i, n, r, w]) => { const y = y0 + i * rh; return cue(i + 1, `${txt(0, y, `${n}: ${f(r, r % 1 ? 2 : 0)} × pressure`, 'b')}${txt(W, y, pc(w), 'b', 'end')}<rect x="0" y="${y + fs * .4}" width="${(W * w).toFixed(1)}" height="${fs * .5}" class="pf"/><rect x="${(W * w).toFixed(1)}" y="${y + fs * .4}" width="${(W * (1 - w)).toFixed(1)}" height="${fs * .5}" class="ex"/>`); }).join('') + `<g class="q0">${txt(0, y0 + 2 * rh, 'one small step: ? and ?', 'b')}</g><g class="q1">${txt(0, y0 + 2 * rh, `one small step: ${pc(E.e)} in both`, 'b')}</g>`;
  P.pair = svg(480, 176, L, make(480, 22, 24, 68), { done: D }); P.pairLow = short(74, L, make(280, 14, 12, 28), { done: D }); }

/* ---- the end: one steps' line, the compressor below it, the turbine above it ---- */
{ const L = 'How good the whole is, against pressure ratio. One small step stays the same. A whole compressor falls below it; a whole turbine rises above it.', e = X.eta;
  const make = (W, H, fs) => { const x = r => fs * .5 + (W - fs) * Math.log(r) / Math.log(30), y = v => H * .5 - (v - e) / .05 * H * .4, cv = fn => Array.from({ length: 30 }, (_, i) => { const r = Math.pow(30, (i + .3) / 29.3); return `${x(r).toFixed(1)} ${y(fn(r)).toFixed(1)}`; }).join('L');
    return `${cue(2, `<path class="ln" d="M${cv(r => C.turbWhole(r, e))}"/>${txt(fs * .5, fs * 1.0, 'whole turbine: better', 'b')}`)}${cue(0, `<path class="dash" d="M0 ${y(e)}H${W}"/>`)}${cue(1, `<path class="exl" d="M${cv(r => C.whole(r, e))}"/>${txt(fs * .5, H - fs * .4, 'whole compressor: worse', 'b')}`)}${txt(W - 4, y(e) - fs * .4, 'pressure ratio →', '', 'end')}`; };
  P.end = svg(480, 220, L, make(480, 220, 22)); P.endLow = short(98, L, make(280, 98, 14)); }
})();
