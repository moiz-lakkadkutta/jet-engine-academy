/* f2 pictures · the Do's live model: the route out and home with the wind, and one line of fuel left against time.
   The flow is the same both ways, so the fuel line keeps one slope from the end of the climb to the landing: turning back
   later moves the landing further along it. P.route(T) draws the flight that turns at minute T (calc.js trip). */
(function () {
'use strict';
const F = window.F2, P = window.F2P, { T, L, plot, plane, svg, f, r1 } = P;
const A = F.A, Q = F.Q, DMAX = 4800, hm = s => { const m = Math.floor(s / 60 + 1e-9); return `${Math.floor(m / 60)} h ${m % 60} min`; };
const p = plot({ x0: 44, y0: 318, w: 384, h: 150, xm: 11 * 3600, ym: A.FUEL }), xk = d => 34 + d / 1000 / DMAX * 380;
P.hm = hm;
/* fuel on landing: whole kilograms, with a decimal when it is within 10 kg of the reserve (one precision in the picture, the table and the feedback) */
P.kg = land => f(land, Math.abs(land - A.RES) < 10 ? 1 : 0);
P.route = min => { const t = F.trip(min), dry = t.land < 0, ok = t.land >= A.RES, xt = xk(t.D), pt = s => [p.X(s), p.Y(Math.max(0, A.FUEL - F.burned(s)))];
  /* how far from home the tank runs dry, km; the star is never drawn closer than 20 units, so it can't look like home (its label gives the true distance) */
  const left = dry ? (t.end - t.dry) * F.Vhome : 0, xd = Math.max(54, xk(left)), endS = dry ? t.dry : t.end, [ex, ey] = pt(endS), [tx, ty] = pt(t.t);
  const windY = 24, wind = [150, 250, 350].map(x => `<path d="M${x} ${windY}h46" class="ln" marker-end="url(#f2ah)"/>`).join('');
  const body = `${T(4, 30, 'wind', 'k')}<path d="M60 ${windY}h46" class="ln" marker-end="url(#f2ah)"/>${wind}
    <rect x="21" y="60" width="13" height="28" rx="2" class="ink post"/>${T(4, 122, 'home', 'n b')}
    <path d="M34 64H${r1(xt)}" class="cv" style="stroke-width:3"/><path d="M${r1(xt)} 64a10 10 0 0 1 0 20" class="cv" style="stroke-width:3"/><path d="M${r1(xt)} 84H${r1(dry ? xd : 44)}" class="cv" style="stroke-width:3"${dry ? '' : ' marker-end="url(#f2ah)"'}/>
    ${dry ? `<path d="M${r1(xd)} 77v14m-6-10.5l12 7m0-7l-12 7" class="tg star"/>` : ''}
    <g transform="translate(${r1(xt)} 60)">${plane(.42)}</g>
    ${T(W2(xt), 122, `${f(t.D / 1000)} km out`, 'n', 'end')}
    ${p.axes}${T(4, 152, 'fuel left', 'k')}${p.xt(4 * 3600, '4 h')}${p.xt(8 * 3600, '8 h')}
    ${L(p.X(0), p.Y(A.RES), p.X(11 * 3600), p.Y(A.RES), 'gh')}${T(428, p.Y(A.RES) - 8, 'reserve', 'k', 'end')}
    <path d="${p.path(s => A.FUEL - F.burned(s), 0, t.t, 60)}" class="cv amount"/><path d="M${r1(tx)} ${r1(ty)}L${r1(ex)} ${r1(ey)}" class="cv amount back" style="stroke:var(--tri-2,var(--ink-2))"/>
    <circle cx="${r1(tx)}" cy="${r1(ty)}" r="6" class="dot"/><circle cx="${r1(ex)}" cy="${r1(ey)}" r="6" class="dot"/>
    ${T(tx + 10, ty - 8, 'turn', 'n')}${T(428, 182, dry ? `✗ dry ${f(left / 1000)} km from home` : `${ok ? '✓' : '✗'} lands with ${P.kg(t.land)} kg`, 'n b', 'end')}`;
  return svg(440, 348, `Turning back at minute ${min}, ${f(t.D / 1000)} km out with ${f(t.atTurn)} kg left. ${dry ? `The tank runs dry ${f(left / 1000)} km before home.` : `It lands with ${P.kg(t.land)} kg, ${ok ? 'at least' : 'less than'} the ${f(A.RES)} kg reserve.`}`, body); };
/* before the live model: the route, the wind and the flow line up to the end of the climb, the area the learner adds up. The cruise flow is a "?":
   it is theirs to find, and it stands here from the moment they have (w). No turn and no landing. The same frame, so nothing jumps when the live flight takes its place */
const q = plot({ x0: 44, y0: 318, w: 384, h: 150, xm: 1900, ym: 2.9 });
P.routeStart = w => { const x = xk(A.D_CL * 1000), a = q.X(A.T_TO), e = q.X(F.tC);
  return svg(440, 348, `The flight before it turns back. The aircraft flies out over the ocean, and a wind of ${A.WIND} m/s blows the same way. At ${f(F.tC / 60)} min it is ${f(A.D_CL)} km from home. Below, the fuel flow against time: ${f(F.Wto, 3)} kg/s for the first ${A.T_TO} seconds, then a straight fall from ${f(A.A, 1)} to ${f(A.W_END, 1)} kg/s over ${f(A.T_CL)} seconds. ${w ? `Then a flat line: ${f(w, 4)} kg/s in cruise.` : 'The flow in cruise is not marked.'} When must it turn?`,
    `${T(4, 30, 'wind', 'k')}${[60, 150, 250, 350].map(x => `<path d="M${x} 24h46" class="ln" marker-end="url(#f2ah)"/>`).join('')}
    <rect x="21" y="60" width="13" height="28" rx="2" class="ink post"/>${T(4, 122, 'home', 'n b')}
    <path d="M34 64H${r1(x)}" class="cv" style="stroke-width:3"/><g transform="translate(${r1(x + 22)} 60)">${plane(.42)}</g><path d="M${r1(x + 62)} 64H384a10 10 0 0 1 0 20H48" class="gh" marker-end="url(#f2ah)"/>
    ${T(436, 122, 'turn back: when?', 'n b', 'end')}
    ${q.axes}${T(4, 152, 'fuel flow, kg/s', 'k')}${q.xt(A.T_TO, '2')}${q.xt(F.tC, `${f(F.tC / 60)} min`)}
    <path d="M${r1(q.X(0))} ${r1(q.Y(F.Wto))}H${r1(a)}V${r1(q.Y(A.A))}L${r1(e)} ${r1(q.Y(A.W_END))}V318H${r1(q.X(0))}Z" class="ar amount" style="stroke:none"/><path d="M${r1(q.X(0))} ${r1(q.Y(F.Wto))}H${r1(a)}V${r1(q.Y(A.A))}L${r1(e)} ${r1(q.Y(A.W_END))}" class="cv flow"/>
    ${T(a + 12, q.Y(F.Wto) + 8, f(F.Wto, 3), 'n')}${T(a + 12, q.Y(A.A) + 38, f(A.A, 1), 'n')}${T(e - 8, q.Y(A.W_END) + 32, f(A.W_END, 1), 'n', 'end')}${w ? `<path d="M${r1(e)} ${r1(q.Y(A.W_END))}V${r1(q.Y(w))}H428" class="cv flow"/>${T(436, q.Y(A.W_END) - 26, `cruise: ${f(w, 4)}`, 'n b', 'end')}` : T(e + 16, q.Y(A.W_END) + 8, 'cruise: ?', 'n b')}`); };
function W2(x) { return Math.min(436, Math.max(x + 44, 200)); }
})();
