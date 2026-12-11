/* ================================================================
   07 physics UI, part A: helpers, equations, the Physics card at
   every stop (physics.md 2.3)
   ================================================================ */

/* keyed SVG patcher: the frame loop only sets attributes and text on existing nodes (no innerHTML) */
class SvgView {
  constructor(svg) { this.svg = svg; this.n = new Map(); this.seen = null; this.order = null; this.made = false; }
  begin() { this.seen = new Set(); this.order = []; this.made = false; return this; }
  e(k, tag, a, txt) {
    let el = this.n.get(k);
    if (!el || el.tagName !== tag) { if (el) el.remove(); el = D_.createElementNS(SVGNS, tag); el._a = {}; this.n.set(k, el); this.svg.appendChild(el); this.made = true; }
    for (const q in a) { const v = a[q] == null ? null : typeof a[q] === 'number' ? String(f3(a[q])) : String(a[q]); if (el._a[q] !== v) { el._a[q] = v; if (v == null) el.removeAttribute(q); else el.setAttribute(q, v); } }
    if (txt != null && el.textContent !== String(txt)) el.textContent = txt;
    this.seen.add(k); this.order.push(el);
    return el;
  }
  end() {
    this.n.forEach((el, k) => { if (!this.seen.has(k)) { el.remove(); this.n.delete(k); } });
    if (this.made) this.order.forEach(el => this.svg.appendChild(el));
  }
}
const pathD = (P, close) => P.length ? 'M' + P.map(p => f3(p[0]) + ',' + f3(p[1])).join('L') + (close ? 'Z' : '') : '';
const nf = (v, d) => (v == null || !isFinite(v)) ? '–' : (d ? Number(v).toFixed(d) : fmtInt(v));
const trimD = (v, d) => { const s = Number(v).toFixed(d); return s.indexOf('.') >= 0 ? s.replace(/\.?0+$/, '') : s; };
const kNs = F => F / 1000 < 0.5 && F / 1000 > -0.5 ? 'about 0' : fmtKN(F);
const pctOf = (a, b) => b ? Math.round(100 * a / b) : 0;
const tC = T => fmtC(T - 273.15);
/* equation block: level-tagged disclosure, real text with var/sub/sup, live numbers, one line on what it assumes */
const PROF_OPEN = { new: [], student: [2, 3], research: [4, 5] };
function eqHTML(q, pt, key) {
  const open = (PROF_OPEN[S.profile] || []).includes(q.l);
  return `<details class="eq" data-eq="${key}"${open ? ' open' : ''}><summary>${lpill(q.l)}<span>${esc(q.t)}</span></summary><div class="eqb"><p class="eqf" role="math" aria-label="${esc(q.aria)}">${q.f}</p><p class="eqn" data-live="${key}">${esc(q.n ? q.n(pt) : '')}</p><p class="eqa">${esc(q.a)}</p></div></details>`;
}
function eqsUpdate(root, list, pt, pre) { list.forEach((q, i) => { if (!q.n) return; const el = root.querySelector(`[data-live="${pre}${i}"]`); if (el) { const t = q.n(pt); if (el.textContent !== t) el.textContent = t; } }); }
const v_ = s => `<var>${s}</var>`;
/* "Show as table" twin for each chart */
function tableHTML(cap, head, rows) {
  return `<details class="btab"><summary>Show as table</summary><table><caption class="sr">${esc(cap)}</caption><thead><tr>${head.map((h, i) => `<th scope="col"${i ? ' class="n"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td class="n">${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></details>`;
}
function tableUpdate(el, rows) {
  const tb = el && el.querySelector('tbody'); if (!tb) return;
  rows.forEach((r, i) => { const tr = tb.rows[i]; if (!tr) return; r.forEach((c, j) => { const cell = tr.cells[j]; if (cell && cell.textContent !== String(c)) cell.textContent = c; }); });
}
const homes = P => fmtInt(Math.round(P / 1000 / 5000) * 5000);
const fracWord = x => x > .17 && x < .23 ? 'A fifth' : x > .23 && x < .29 ? 'A quarter' : x > .3 && x < .36 ? 'A third' : `${Math.round(x * 100)}%`;

/* ---------- the eight cards ---------- */
const otherCond = () => S.cond === 'cruise' ? 'takeoff' : 'cruise';
const PCARDS = [
  { /* inlet */
    sur: pt => { const c = PH.atCond('cruise', S.throttle); const ram = c.st['2'].P / c.st['0'].P; return `Standing still, the engine has to suck its air in. At cruise the aircraft's own speed squeezes the air ${trimD(ram, 1)} times before the fan touches it, and that free squeeze has a price: ${fmtKN(c.perf.ram)} kN of drag just for scooping the air up.`; },
    like: 'Holding your hand out of a car window: the air pushes back hard.',
    tab: 'thrust', exp: 'E5',
    fig: (V, pt) => {
      const rows = [['On the runway', PH.atCond('takeoff', S.throttle)], ['At 35,000 ft', PH.atCond('cruise', S.throttle)]];
      const mx = Math.max(rows[0][1].perf.Fg, rows[1][1].perf.Fg, 1), L = 236, x0 = 118;
      rows.forEach(([n, p], i) => {
        const y = 22 + i * 62, g = p.perf.Fg / mx * L, r = p.perf.ram / mx * L;
        V.e('n' + i, 'text', { x: 0, y: y + 16, class: 'tb' }, n);
        V.e('g' + i, 'rect', { x: x0, y, width: Math.max(1, g), height: 22, rx: 3, class: 'tile' });
        V.e('gl' + i, 'rect', { x: x0, y, width: Math.max(1, g - r), height: 22, rx: 3, class: 'inkf', opacity: .85 });
        V.e('r' + i, 'rect', { x: x0 + Math.max(0, g - r), y: y + 2, width: Math.max(0, r), height: 18, class: 'hotf', opacity: .55 });
        V.e('t' + i, 'text', { x: x0, y: y + 42 }, `net ${kNs(p.perf.F)} kN of ${fmtKN(p.perf.Fg)} gross; ram drag ${fmtKN(p.perf.ram)}`);
      });
      V.e('lg', 'text', { x: 0, y: 146, class: 'tk' }, 'dark: what is left · orange: ram drag');
      return `Gross thrust and ram drag. Runway: net ${kNs(rows[0][1].perf.F)} kilonewtons. At 35,000 feet: gross ${fmtKN(rows[1][1].perf.Fg)}, ram drag ${fmtKN(rows[1][1].perf.ram)}, net ${kNs(rows[1][1].perf.F)}.`;
    },
    eqs: [
      { l: 2, t: 'Continuity', f: `${v_('W')} = ${v_('ρ')} ${v_('A')} ${v_('V')}`, aria: 'mass flow equals density times area times speed',
        n: pt => { const A = Math.PI * (pt.p.fanTipR ** 2 - (pt.p.fanTipR * pt.p.fanHubTip) ** 2), V = pt.perf.Cx; return `${fmtInt(pt.perf.W2)} kg/s = ${(pt.perf.W2 / (A * V)).toFixed(2)} kg/m³ × ${A.toFixed(2)} m² × ${fmtInt(V)} m/s at the fan face`; },
        a: 'One-dimensional: one speed and one density across the whole fan face.' },
      { l: 3, t: 'Ram temperature rise', f: `${v_('T')}<sub>t</sub> / ${v_('T')} = 1 + (${v_('γ')} − 1)/2 · ${v_('M')}<sup>2</sup>`, aria: 'total temperature over static temperature equals one plus gamma minus one over two times Mach number squared',
        n: pt => { const c = PH.atCond('cruise', S.throttle); return `At Mach 0.8: 1 + 0.2 × 0.64 = 1.13, so ${tC(c.st['0'].T)} °C outside becomes ${tC(c.st['2'].T)} °C at the fan`; },
        a: 'Perfect gas, no heat lost to the walls. The model uses the exact enthalpy, which differs by under 0.1%.' },
      { l: 4, t: 'Ram drag', f: `${v_('D')}<sub>ram</sub> = ${v_('W')} ${v_('V')}<sub>0</sub>`, aria: 'ram drag equals mass flow times flight speed',
        n: pt => { const c = PH.atCond('cruise', S.throttle); return `At cruise: ${fmtInt(c.perf.W2)} kg/s × ${fmtInt(c.perf.V0)} m/s = ${fmtKN(c.perf.ram)} kN. On the runway V₀ = 0, so 0 kN.`; },
        a: 'The momentum the air already had when it was swallowed. Charged to air only, not fuel.' }
    ] },
  { /* fan */
    sur: pt => { const q = pt.perf, sh = q.F > 1000 ? q.byp.net / q.F : q.byp.gross / q.Fg; return `The fan stream leaves at only ${fmtInt(q.V19)} m/s, yet it makes ${Math.round(sh * 100)}% of the thrust, because there is ${trimD(q.bpr, 1)} times more of it.`; },
    like: 'An oar against a spoon. Move lots of water gently.',
    tab: 'thrust', exp: 'E8',
    fig: (V, pt) => {
      const q = pt.perf, ws = 82 / Math.max(PH.ref.st['18'].W, 1), ls = 230 / 470;
      const rows = [['Fan stream', pt.st['18'].W, q.byp.net / pt.st['18'].W, 'cold', 'coldf'], ['Core', pt.st['8'].W, q.core.net / pt.st['8'].W, 'hot', 'hotf']];
      let y = 12;
      rows.forEach(([n, W, dv, c, cf], i) => {
        const h = Math.max(2, W * ws), L = Math.max(2, dv * ls), x0 = 96;
        V.e('n' + i, 'text', { x: 0, y: y + Math.max(h, 16) / 2 + 5, class: 'tb' }, n);
        V.e('a' + i, 'path', { d: pathD([[x0, y], [x0 + L, y], [x0 + L + 10, y + h / 2], [x0 + L, y + h], [x0, y + h]], true), class: cf, opacity: .8 });
        V.e('t' + i, 'text', { x: x0 + L + 16, y: y + Math.max(h, 16) / 2 + 5 }, `${fmtKN(W * dv)} kN`);
        y += Math.max(h, 18) + 14;
      });
      V.e('lg', 'text', { x: 0, y: 146, class: 'tk' }, 'height: kg/s · length: speed gained · area: thrust');
      return `Two streams to scale. Fan stream ${fmtInt(rows[0][1])} kilograms a second gaining ${fmtInt(rows[0][2])} metres a second, ${fmtKN(q.byp.net)} kilonewtons. Core ${fmtInt(rows[1][1])} kilograms a second gaining ${fmtInt(rows[1][2])}, ${fmtKN(q.core.net)} kilonewtons.`;
    },
    eqs: [
      { l: 1, t: 'Thrust in words', f: `thrust = mass per second × speed gained`, aria: 'thrust equals mass per second times speed gained',
        n: pt => `Fan stream: ${fmtInt(pt.st['18'].W)} kg/s × ${fmtInt(pt.perf.byp.net / pt.st['18'].W)} m/s = ${fmtKN(pt.perf.byp.net)} kN`, a: 'Speed gained counts any extra push from pressure at the nozzle exit.' },
      { l: 3, t: 'Momentum against energy', f: `${v_('F')} = ${v_('W')}(${v_('V')}<sub>j</sub> − ${v_('V')}<sub>0</sub>), &nbsp; ${v_('P')} = ½${v_('W')}(${v_('V')}<sub>j</sub><sup>2</sup> − ${v_('V')}<sub>0</sub><sup>2</sup>)`, aria: 'thrust equals mass flow times jet speed minus flight speed; jet power equals one half mass flow times jet speed squared minus flight speed squared',
        n: pt => { const q = pt.perf, Wb = pt.st['18'].W, Wc = pt.st['8'].W, V0 = q.V0; const Pb = .5 * Wb * (q.V19e ** 2 - V0 ** 2), Pc = .5 * Wc * (q.V9e ** 2 - V0 ** 2); return `Per kilonewton: fan stream ${(Pb / Math.max(1, q.byp.gross - q.byp.ram) * 1000 / 1e6).toFixed(2)} MW, core ${(Pc / Math.max(1, q.core.gross - q.core.ram) * 1000 / 1e6).toFixed(2)} MW. The slow, big stream buys thrust cheaper.`; },
        a: 'Fully expanded jets; pressure thrust folded into an equivalent jet speed.' },
      { l: 4, t: "Euler's turbine equation", f: `Δ${v_('h')} = ${v_('U')} Δ${v_('C')}<sub>θ</sub>`, aria: 'work per kilogram equals blade speed times change in swirl speed',
        n: pt => { const t = JP.triangles(pt).fan; return `At 70% span: ${fmtInt(t.U)} m/s × ${fmtInt(t.dCt)} m/s = ${(t.U * t.dCt / 1000).toFixed(1)} kJ/kg`; },
        a: 'The air enters with no swirl. Blade speed from the shaft speed and the fan radius.' }
    ] },
  { /* compressor */
    sur: pt => `Squeezing alone heats the air to ${tC(pt.st['3'].T)} °C. That takes ${fmtMW(pt.perf.powerHP)} MW, about what a town of ${homes(pt.perf.powerHP)} homes uses, and all of it comes back from the turbine.`,
    like: 'A bicycle pump getting hot in your hand as you pump.',
    tab: 'cycle', exp: 'E3',
    fig: (V, pt) => {
      /* p-v from the HP compressor face (25) to its exit (3), linear axes fixed at take-off */
      const R = JP.R, a = pt.st['25'], b = pt.st['3'], ref = PH.ref.st;
      const vmax = R * ref['25'].T / ref['25'].P * 1.15, pmax = ref['3'].P * 1.08;
      const X = v => 74 + v / vmax * 280, Y = p => 128 - p / pmax * 112;
      const n = Math.log(b.P / a.P) / Math.log((R * a.T / a.P) / (R * b.T / b.P));
      const P = []; for (let i = 0; i <= 30; i++) { const p = a.P * Math.pow(b.P / a.P, i / 30), v = (R * a.T / a.P) * Math.pow(p / a.P, -1 / n); P.push([X(v), Y(p)]); }
      V.e('ax', 'path', { d: `M74,10V128H354`, class: 'ax' });
      V.e('wk', 'path', { d: pathD(P.concat([[74, P[P.length - 1][1]], [74, P[0][1]]]), true), class: 'hotf', opacity: .18 });
      V.e('cv', 'path', { d: pathD(P), class: 'hot', 'stroke-width': 2.5 });
      V.e('d0', 'circle', { cx: P[0][0], cy: P[0][1], r: 4, class: 'inkf' }); V.e('d1', 'circle', { cx: P[30][0], cy: P[30][1], r: 5, class: 'hotf' });
      V.e('yl', 'text', { x: 0, y: 18 }, 'pressure'); V.e('xl', 'text', { x: 354, y: 146, 'text-anchor': 'end' }, 'volume per kg →');
      V.e('t1', 'text', { x: Math.min(P[30][0] + 10, 230), y: Math.max(P[30][1] + 4, 22), class: 'tb' }, `${tC(b.T)} °C, ${trimD(roundP(b.P / pt.st['0'].P), 1)}× outside`);
      V.e('t2', 'text', { x: 354, y: 92, 'text-anchor': 'end' }, `shaded area: the work, ${fmtMW(pt.perf.powerHP)} MW`);
      return `Pressure against volume through the compressor. ${fmtMW(pt.perf.powerHP)} megawatts of work, ${tC(b.T)} degrees at the exit.`;
    },
    eqs: [
      { l: 2, t: 'Squeeze heats', f: `${v_('T')}<sub>2</sub>/${v_('T')}<sub>1</sub> = (${v_('P')}<sub>2</sub>/${v_('P')}<sub>1</sub>)<sup>(${v_('γ')}−1)/${v_('γ')}</sup>`, aria: 'temperature ratio equals pressure ratio to the power gamma minus one over gamma',
        n: pt => { const a = pt.st['25'], b = pt.st['3'], pr = b.P / a.P; return `Perfect: ${tC(a.T)} °C × ${pr.toFixed(1)}^0.286 → ${tC(a.T * Math.pow(pr, .2857))} °C`; }, a: 'No losses, constant gamma 1.4.' },
      { l: 3, t: 'With losses', f: `${v_('T')}<sub>2</sub>/${v_('T')}<sub>1</sub> = (${v_('P')}<sub>2</sub>/${v_('P')}<sub>1</sub>)<sup>(${v_('γ')}−1)/(${v_('γ')} ${v_('e')})</sup>`, aria: 'the exponent is divided by the polytropic efficiency e',
        n: pt => { const a = pt.st['25'], b = pt.st['3'], pr = b.P / a.P; return `e = ${pt.p.eHPC}: ${tC(a.T * Math.pow(pr, .2857 / pt.p.eHPC))} °C (model, with the real gas: ${tC(b.T)} °C)`; }, a: 'Losses turn into heat, so the air leaves hotter for the same squeeze.' },
      { l: 5, t: 'The entropy function', f: `${v_('φ')}(${v_('T')}<sub>2</sub>) = ${v_('φ')}(${v_('T')}<sub>1</sub>) + ${v_('R')} ln(${v_('pr')}) / ${v_('e')}`, aria: 'phi of T2 equals phi of T1 plus R log of pressure ratio over e',
        n: pt => { const a = pt.st['25'], b = pt.st['3']; return `φ rises ${(JP.phi(b.T) - JP.phi(a.T)).toFixed(0)} J/kg/K = 287 × ln ${(b.P / a.P).toFixed(2)} / ${pt.p.eHPC}`; },
        a: 'Polytropic, not isentropic, efficiency: a property of each small stage, so it does not drift with pressure ratio.' }
    ] },
  { /* combustor */
    sur: pt => `Only one part fuel to about ${fmtInt(pt.st['25'].W / pt.perf.Wf)} parts of the core's air, and the flame still adds ${fmtMW(pt.perf.fuelPower)} MW. Pressure falls ${Math.round((1 - pt.p.piBurner) * 100)}%: a jet engine burns at constant pressure, not in an explosion.`,
    like: 'A blowtorch, not a firework.',
    tab: 'energy', exp: 'E6',
    fig: (V, pt) => {
      const N = Math.round(pt.st['25'].W / pt.perf.Wf), cols = 26, sz = 7, gap = 2;
      const shown = Math.min(N, 26 * 6);
      for (let i = 0; i < 156; i++) { const on = i < shown; V.e('b' + i, 'rect', { x: (i % cols) * (sz + gap), y: 14 + Math.floor(i / cols) * (sz + gap), width: sz, height: sz, rx: 1.5, class: on ? 'coldf' : 'tile', opacity: on ? .75 : .25 }); }
      V.e('f', 'rect', { x: 0, y: 72, width: sz + 4, height: sz + 4, rx: 2, class: 'hotf' });
      V.e('ft', 'text', { x: 18, y: 82 }, `1 part fuel to ${fmtInt(N)} parts air`);
      const T3 = pt.st['3'].T - 273.15, T4 = pt.st['4'].T - 273.15, ty = T => 132 - T / PH.Tmax * 118;
      V.e('th', 'rect', { x: 300, y: 12, width: 14, height: 122, rx: 7, class: 'tile' });
      V.e('tf', 'rect', { x: 302, y: ty(T4), width: 10, height: Math.max(0, ty(T3) - ty(T4)), rx: 5, class: 'hotf' });
      V.e('tl', 'rect', { x: 302, y: ty(T3), width: 10, height: 132 - ty(T3), rx: 5, class: 'inkf', opacity: .35 });
      V.e('t4', 'text', { x: 294, y: ty(T4) + 5, 'text-anchor': 'end', class: 'tb' }, `${fmtC(T4)} °C out`);
      V.e('t3', 'text', { x: 294, y: Math.min(132, ty(T3) + 5), 'text-anchor': 'end' }, `${fmtC(T3)} °C in`);
      V.e('lg', 'text', { x: 0, y: 112, class: 'tk' }, `${fmtMW(pt.perf.fuelPower)} MW added`);
      return `One part fuel to ${fmtInt(N)} parts of air. The gas goes from ${fmtC(T3)} to ${fmtC(T4)} degrees.`;
    },
    eqs: [
      { l: 2, t: 'Heat from fuel', f: `${v_('Q')} = ${v_('W')}<sub>f</sub> × LHV`, aria: 'heat equals fuel flow times lower heating value', n: pt => `${pt.perf.Wf.toFixed(3)} kg/s × 43.1 MJ/kg = ${fmtMW(pt.perf.fuelPower)} MW`, a: 'Lower heating value of jet fuel: the water leaves as steam.' },
      { l: 3, t: 'Fuel-air ratio', f: `${v_('f')} ≈ ${v_('c')}<sub>p</sub>(${v_('T')}<sub>4</sub> − ${v_('T')}<sub>3</sub>) / LHV`, aria: 'fuel air ratio is about specific heat times temperature rise over heating value',
        n: pt => { const T3 = pt.st['3'].T, T4 = pt.st['4'].T, cpm = (JP.h(T4) - JP.h(T3)) / (T4 - T3); return `${(cpm / 1000).toFixed(3)} kJ/kg/K × ${fmtInt(T4 - T3)} K / 43,100 kJ/kg = ${(cpm * (T4 - T3) / JP.LHV).toFixed(4)} (model: ${pt.perf.far.toFixed(4)})`; }, a: 'Average cp of air across the rise; the exact balance below adds the products.' },
      { l: 4, t: 'The full enthalpy balance', f: `${v_('f')} = [${v_('h')}<sub>A</sub>(${v_('T')}<sub>4</sub>) − ${v_('h')}<sub>A</sub>(${v_('T')}<sub>3</sub>)] / [${v_('η')} LHV − ${v_('h')}<sub>A</sub>(${v_('T')}<sub>4</sub>) − ${v_('h')}<sub>B</sub>(${v_('T')}<sub>4</sub>)]`, aria: 'fuel air ratio equals air enthalpy rise over efficiency times heating value minus the enthalpy of the products at T4',
        n: pt => `f = ${pt.perf.far.toFixed(4)}; flame-tube air ${pt.cyc.W31.toFixed(1)} kg/s; fuel ${pt.perf.Wf.toFixed(3)} kg/s`, a: 'Enthalpies from 298 K; Walsh and Fletcher polynomials for air (A) and kerosene products (B).' }
    ] },
  { /* turbine */
    sur: pt => `The turbines take out ${fmtMW(turbinePower(pt))} MW. The fuel only supplies ${fmtMW(pt.perf.fuelPower)} MW. Both are true, because ${fmtMW(pt.perf.powerHP)} MW goes round in a loop: turbine to compressor to hot gas and back.`,
    sur2: pt => `The gas arrives at ${tC(pt.st['4'].T)} °C. The blade alloy softens near 1,100 °C. ${fracWord(pt.perf.coolFrac)} of the compressor's air, itself at ${tC(pt.st['3'].T)} °C, is spent keeping the blades alive.`,
    like: 'A windmill driving the fan that makes its own wind, kept going only by the fire in between.',
    tab: 'energy', exp: 'E10',
    fig: (V, pt) => {
      const q = pt.perf, cx = 132, cy = 70, r = 38, sw = Math.max(3, 14 * q.powerHP / PH.ref.perf.fuelPower), o = r + sw / 2;
      V.e('loop', 'circle', { cx, cy, r, class: 'hot', 'stroke-width': sw, opacity: .9 });
      V.e('ah', 'path', { d: `M${cx + 7},${cy - o - 7}l-9,7l9,7`, class: 'ink', 'stroke-width': 2.5 });
      V.e('lt', 'text', { x: cx, y: cy + 5, 'text-anchor': 'middle', class: 'tb' }, `${fmtMW(q.powerHP)} MW`);
      V.e('lc', 'text', { x: cx - o - 6, y: cy + 5, 'text-anchor': 'end', class: 'tk' }, 'compressor');
      V.e('lr', 'text', { x: cx + o + 6, y: cy + 5, class: 'tk' }, 'turbine');
      V.e('in', 'path', { d: `M${cx},2V${cy - o - 2}`, class: 'ink', 'stroke-width': 2 });
      V.e('it', 'text', { x: cx + 8, y: 14 }, `fuel ${fmtMW(q.fuelPower)} MW in`);
      V.e('o1', 'path', { d: `M${cx + o + 64},${cy}H${360}`, class: 'cold', 'stroke-width': Math.max(2, 14 * q.powerLP / PH.ref.perf.fuelPower) });
      V.e('o1t', 'text', { x: 360, y: cy - 14, 'text-anchor': 'end' }, `to the fan ${fmtMW(q.powerLP)} MW`);
      V.e('o2', 'path', { d: `M${cx},${cy + o + 2}V${150}`, class: 'ink', 'stroke-width': 2, 'stroke-dasharray': '4 3' });
      V.e('o2t', 'text', { x: cx + 8, y: 146 }, 'the rest leaves as hot jet');
      V.e('o3t', 'text', { x: cx - 10, y: cy + o + 20, 'text-anchor': 'end', class: 'tk' }, 'round the loop');
      return `Power loop. ${fmtMW(q.powerHP)} megawatts circulate between turbine and compressor; ${fmtMW(q.powerLP)} go to the fan; fuel supplies ${fmtMW(q.fuelPower)}.`;
    },
    eqs: [
      { l: 2, t: 'Power from a temperature drop', f: `${v_('P')} = ${v_('W')} ${v_('c')}<sub>p</sub> (${v_('T')}<sub>in</sub> − ${v_('T')}<sub>out</sub>)`, aria: 'power equals mass flow times specific heat times temperature drop',
        n: pt => { const a = pt.st['41'], b = pt.st['44']; return `HP turbine: ${a.W.toFixed(1)} kg/s × ${((JP.h(a.T, a.f) - JP.h(b.T, b.f)) / (a.T - b.T) / 1000).toFixed(3)} kJ/kg/K × ${fmtInt(a.T - b.T)} K = ${fmtMW(pt.perf.powerHP / pt.p.etaMechHP)} MW`; }, a: 'Average cp of the hot gas over the drop.' },
      { l: 3, t: 'Shaft balance', f: `${v_('P')}<sub>turbine</sub> × 0.995 = ${v_('P')}<sub>compressor</sub>`, aria: 'turbine power times mechanical efficiency equals compressor power',
        n: pt => `HP: ${(pt.perf.powerHP / pt.p.etaMechHP / 1e6).toFixed(1)} × 0.995 = ${(pt.perf.powerHP / 1e6).toFixed(1)} MW. LP: ${(pt.perf.powerLP / pt.p.etaMechLP / 1e6).toFixed(1)} × 0.995 = ${(pt.perf.powerLP / 1e6).toFixed(1)} MW`, a: 'Steady speed: what a shaft takes in it gives out, less 0.5% to the bearings.' },
      { l: 4, t: 'Cooling air mixes in', f: `${v_('h')}(${v_('T')}<sub>41</sub>) = [${v_('W')}<sub>4</sub> ${v_('h')}(${v_('T')}<sub>4</sub>) + ${v_('W')}<sub>c</sub> ${v_('h')}(${v_('T')}<sub>3</sub>)] / ${v_('W')}<sub>41</sub>`, aria: 'enthalpy after mixing equals the mass weighted enthalpies of hot gas and cooling air',
        n: pt => `${tC(pt.st['4'].T)} °C gas + ${pt.cyc.Wngv.toFixed(1)} kg/s of ${tC(pt.st['3'].T)} °C vane air → ${tC(pt.st['41'].T)} °C at the first blade row`, a: 'Vane cooling air (10.5% of core air) rejoins before the rotor, so it still does work.' },
      { l: 5, t: 'What the blade feels', f: `${v_('T')}<sub>t,rel</sub> = ${v_('T')}<sub>t</sub> − (${v_('C')}<sup>2</sup> − ${v_('W')}<sup>2</sup>) / 2${v_('c')}<sub>p</sub>`, aria: 'relative total temperature equals total temperature minus absolute speed squared minus relative speed squared over two cp',
        n: pt => { const t = JP.triangles(pt).hpt; return `The moving blade feels ${fmtInt(t.TrelDrop)} K less: ${tC(pt.st['41'].T)} → ${tC(pt.st['41'].T - t.TrelDrop)} °C`; }, a: 'Mean radius, vane exit angle 72°, a typical value.' }
    ] },
  { /* nozzle */
    sur: pt => { const a = PH.atCond('takeoff', S.throttle).perf, b = PH.atCond('cruise', S.throttle).perf; const w = q => q.coreChoked && q.bypChoked ? 'both jets reach the speed of sound' : q.bypChoked ? 'the fan stream reaches the speed of sound' : q.coreChoked ? 'the core jet reaches the speed of sound' : 'neither jet reaches the speed of sound'; const extra = b.byp.pres + b.core.pres; return `On the runway ${w(a)}. At cruise ${w(b)}${b.bypChoked || b.coreChoked ? `: it "chokes", cannot go faster, and leaves with pressure to spare, which pushes for another ${trimD(extra / 1000, 1)} kN.` : '.'}`; },
    like: 'A crowd at a doorway: past a point, pushing harder at the back does not move people through faster.',
    tab: 'thrust', exp: 'E9',
    fig: (V, pt) => {
      const q = pt.perf, X = r => 96 + (clamp(r, 1, 3) - 1) / 2 * 210;
      [['Fan stream', q.nprByp, q.prCritByp, q.bypChoked, 'coldf'], ['Core', q.nprCore, q.prCritCore, q.coreChoked, 'hotf']].forEach(([n, npr, crit, ch, cf], i) => {
        const y = 18 + i * 56;
        V.e('n' + i, 'text', { x: 0, y: y + 14, class: 'tb' }, n);
        V.e('tr' + i, 'rect', { x: 96, y, width: 210, height: 18, rx: 9, class: 'tile' });
        V.e('fl' + i, 'rect', { x: 96, y, width: Math.max(18, X(npr) - 96), height: 18, rx: 9, class: cf, opacity: .8 });
        V.e('cr' + i, 'path', { d: `M${X(crit)},${y - 5}V${y + 23}`, class: 'ink', 'stroke-width': 2 });
        V.e('cl' + i, 'text', { x: X(crit), y: y + 38, 'text-anchor': 'middle', class: 'tk' }, `${crit.toFixed(2)}`);
        V.e('v' + i, 'text', { x: 96, y: y + 38 }, `${npr.toFixed(2)}×`);
        V.e('lp' + i, 'circle', { cx: 324, cy: y + 9, r: 7, class: ch ? 'lampon' : 'lampoff' });
        V.e('lt' + i, 'text', { x: 336, y: y + 14, class: 'tk' }, ch ? 'on' : 'off');
      });
      V.e('lg', 'text', { x: 0, y: 146, class: 'tk' }, 'pressure ratio · line: speed of sound · lamp: choked');
      return `Nozzle pressure ratios. Fan stream ${q.nprByp.toFixed(2)} against a critical ${q.prCritByp.toFixed(2)}, ${q.bypChoked ? 'choked' : 'not choked'}. Core ${q.nprCore.toFixed(2)} against ${q.prCritCore.toFixed(2)}, ${q.coreChoked ? 'choked' : 'not choked'}.`;
    },
    eqs: [
      { l: 2, t: 'Jet speed', f: `${v_('V')} = √(2 Δ${v_('h')})`, aria: 'jet speed equals the square root of two times the enthalpy drop', n: pt => { const s = pt.st['8'], dh = JP.h(s.T, s.f) - JP.h(pt.perf.Ts9, s.f); return `Core: √(2 × ${(dh / 1000).toFixed(1)} kJ/kg) = ${fmtInt(Math.sqrt(2 * dh))} m/s, ×0.995 for friction = ${fmtInt(pt.perf.V9)} m/s`; }, a: 'Adiabatic expansion to the exit plane.' },
      { l: 3, t: 'The critical pressure ratio', f: `(${v_('P')}<sub>t</sub>/${v_('p')})<sub>crit</sub> = ((${v_('γ')} + 1)/2)<sup>${v_('γ')}/(${v_('γ')}−1)</sup>`, aria: 'critical pressure ratio equals gamma plus one over two to the power gamma over gamma minus one',
        n: pt => { const g = JP.gamma(pt.st['18'].T); return `Fan stream, γ = ${g.toFixed(3)}: ${Math.pow((g + 1) / 2, g / (g - 1)).toFixed(2)}. Now ${pt.perf.nprByp.toFixed(2)}, so ${pt.perf.bypChoked ? 'choked' : 'not choked'}.`; }, a: 'A plain narrowing nozzle can at most reach Mach 1 at its exit.' },
      { l: 4, t: 'Thrust with a choked nozzle', f: `${v_('F')} = ${v_('W')}${v_('V')} + ${v_('A')}(${v_('p')} − ${v_('p')}<sub>0</sub>)`, aria: 'thrust equals mass flow times speed plus area times exit pressure minus outside pressure',
        n: pt => `Fan stream: ${fmtKN(pt.perf.byp.mom)} kN momentum + ${trimD(pt.perf.byp.pres / 1000, 1)} kN pressure`, a: 'Exit area 2.89 m² (fan) and 0.573 m² (core), frozen at the design point.' }
    ] },
  { /* shafts */
    sur: pt => { const i = PH.atCond(pt.condId || 'takeoff', 0).perf; return `Right now the fan turns at ${Math.round(pt.perf.n1 * 100)}% of its take-off speed and the core at ${Math.round(pt.perf.n2 * 100)}%. Pull back to idle: the fan falls to ${Math.round(i.n1 * 100)}% but the core only to ${Math.round(i.n2 * 100)}%. Nothing links them except the gas.`; },
    like: 'A fast swimmer and a slow one sharing one current.',
    tab: 'cycle', exp: 'E11',
    fig: (V, pt) => {
      const q = pt.perf, L = 236;
      [['Fan shaft', q.n1, q.N1, 'coldf'], ['Core shaft', q.n2, q.N2, 'hotf']].forEach(([n, f, N, cf], i) => {
        const y = 16 + i * 52;
        V.e('n' + i, 'text', { x: 0, y: y + 15, class: 'tb' }, n);
        V.e('tr' + i, 'rect', { x: 104, y, width: L, height: 20, rx: 4, class: 'tile' });
        V.e('b' + i, 'rect', { x: 104, y, width: Math.max(2, clamp(f, 0, 1.1) * L), height: 20, rx: 4, class: cf, opacity: .85 });
        V.e('t' + i, 'text', { x: 104, y: y + 38 }, `${Math.round(f * 100)}% · ${fmtInt(rpm50(N))} rpm`);
      });
      V.e('r', 'text', { x: 0, y: 142, class: 'tk' }, `core turns ${(q.N2 / q.N1).toFixed(1)}× as fast as the fan`);
      return `Shaft speeds. Fan ${Math.round(q.n1 * 100)} percent, core ${Math.round(q.n2 * 100)} percent of take-off speed.`;
    },
    eqs: [
      { l: 3, t: 'Power balance on each shaft', f: `${v_('W')}<sub>45</sub> Δ${v_('h')}<sub>LPT</sub> × 0.995 = ${v_('W')}<sub>13</sub> Δ${v_('h')}<sub>fan</sub> + ${v_('W')}<sub>21</sub> Δ${v_('h')}<sub>core side</sub>`, aria: 'low pressure turbine power times mechanical efficiency equals fan and booster power',
        n: pt => `LP: ${(pt.perf.powerLP / 1e6).toFixed(1)} MW to the fan and booster. HP: ${(pt.perf.powerHP / 1e6).toFixed(1)} MW to the compressor.`, a: 'Steady speed: no spool acceleration.' },
      { l: 4, t: 'Why the core holds its speed', f: `${v_('N')}<sub>2</sub> ∝ √Δ${v_('h')}<sub>HPC</sub>, &nbsp; ${v_('T')}<sub>44</sub>/${v_('T')}<sub>41</sub> ≈ constant`, aria: 'core speed goes as the square root of compressor work; the HP turbine temperature ratio stays nearly constant',
        n: pt => `T44/T41 = ${(pt.st['44'].T / pt.st['41'].T).toFixed(3)} now (take-off ${(PH.ref.st['44'].T / PH.ref.st['41'].T).toFixed(3)}); √(T41 ratio) ≈ ${Math.sqrt(pt.st['41'].T / PH.ref.st['41'].T).toFixed(2)}, core speed ${pt.perf.n2.toFixed(2)}`, a: 'Both the HP turbine vanes and the LP turbine pass a nearly fixed flow, so the HP turbine works across a nearly fixed pressure ratio.' },
      { l: 5, t: 'The four matching equations', f: `${v_('W')}√${v_('T')}/${v_('P')} at 41 and 45, and ${v_('A')}<sub>8</sub>, ${v_('A')}<sub>18</sub> pass their flows`, aria: 'two turbine flow capacities and two nozzle areas are matched',
        n: pt => `Solved for FPR ${pt.perf.fpr.toFixed(3)}, BPR ${pt.perf.bpr.toFixed(2)}, HPC ratio ${pt.perf.piHPC.toFixed(2)}, air ${fmtInt(pt.perf.W2)} kg/s`, a: 'Newton on four logs; the hardware is frozen at the take-off design point. No component maps.' }
    ] },
  { /* control */
    sur: pt => `You asked for a temperature. The computer refuses you twice: never past ${fmtC(pt.p.T4max - 273.15)} °C at the combustor, never past ${Math.round(pt.p.N1cMax * 100)}% fan speed. On a cold day it is the fan limit that bites, on a hot day the temperature.`,
    sur2: pt => pt.limit ? `Right now it is holding the ${pt.limit === 'fan speed' ? 'fan speed' : 'gas temperature'}: ${kNs(pt.perf.F)} kN.` : `Right now nothing is limiting: your lever sets ${tC(pt.perf.T4)} °C, ${kNs(pt.perf.F)} kN.`,
    like: 'Cruise control with a rev limiter.',
    tab: 'whatif', exp: 'E7',
    fig: (V, pt) => {
      const days = [-30, -20, -10, 0, 10, 15, 20, 25, 30, 35], R = days.map(d => PH.ratingAt(d));
      const X = d => 50 + (d + 30) / 65 * 300, Fmx = 380e3, Fmn = 200e3, Y = F => 120 - (F - Fmn) / (Fmx - Fmn) * 104;
      V.e('ax', 'path', { d: 'M50,12V120H352', class: 'ax' });
      R.forEach((r, i) => { if (!i) return; const a = R[i - 1]; V.e('s' + i, 'path', { d: `M${f3(X(a.dT))},${f3(Y(a.F))}L${f3(X(r.dT))},${f3(Y(r.F))}`, class: r.limit === 'fan speed' && a.limit === 'fan speed' ? 'cold' : 'hot', 'stroke-width': 2.5, 'stroke-dasharray': r.limit === 'fan speed' && a.limit === 'fan speed' ? '6 4' : null }); });
      const dT = PH.dT, now = PH.ratingAt(dT);
      V.e('pt', 'circle', { cx: X(dT), cy: Y(now.F), r: 6, class: 'inkf' });
      V.e('pl', 'text', { x: clamp(X(dT) + 10, 50, 250), y: Y(now.F) - 10, class: 'tb' }, `${fmtInt(15 + dT)} °C day: ${fmtKN(now.F)} kN`);
      V.e('x0', 'text', { x: 50, y: 140, class: 'tk' }, '−15 °C'); V.e('x1', 'text', { x: 352, y: 140, 'text-anchor': 'end', class: 'tk' }, '50 °C');
      V.e('xl', 'text', { x: 200, y: 140, 'text-anchor': 'middle' }, 'outside temperature');
      V.e('l1', 'text', { x: 56, y: 22, class: 'tk' }, 'fan-speed limit'); V.e('l2', 'text', { x: 352, y: 66, 'text-anchor': 'end', class: 'tk' }, 'temperature limit');
      return `Full-lever thrust on the runway against outside temperature. Fan-speed limit below ${fmtInt(15 + (R.find(r => r.limit !== 'fan speed') || R[0]).dT)} degrees, temperature limit above. Today ${fmtInt(15 + dT)} degrees: ${fmtKN(now.F)} kilonewtons.`;
    },
    extra: () => `<div class="bsl wday"><label for="dayT">Outside</label><input id="dayT" type="range" min="-15" max="50" step="5" value="${15 + PH.dT}" aria-valuetext="${15 + PH.dT} degrees"><output for="dayT" class="tk">${15 + PH.dT} °C</output></div><p class="bnote">On the runway only. ISA is 15 °C; the rating corner is at ISA, so any warmer day loses thrust.</p>`,
    eqs: [
      { l: 3, t: 'Corrected speed', f: `${v_('n')}<sub>c</sub> = ${v_('N')} / √(${v_('T')}<sub>2</sub>/288 K)`, aria: 'corrected speed equals shaft speed over the square root of inlet temperature over 288 kelvin',
        n: pt => `${fmtInt(pt.perf.N1)} rpm / √(${pt.st['2'].T.toFixed(0)}/288) = ${(pt.perf.n1c * 100).toFixed(0)}% of design (limit ${Math.round(pt.p.N1cMax * 100)}%)`, a: 'Blades see speed relative to the speed of sound, which goes as √T.' },
      { l: 4, t: 'Flat rating and the corner point', f: `${v_('F')}<sub>max</sub> = min(${v_('F')}|<sub>${v_('n')}c=1.06</sub>, ${v_('F')}|<sub>${v_('T')}4=1873 K</sub>)`, aria: 'maximum thrust is the lesser of the fan speed limited and the temperature limited thrust',
        n: pt => `ISA −20: ${fmtKN(PH.ratingAt(-20).F)} kN (fan). ISA: ${fmtKN(PH.ratingAt(0).F)} kN. ISA +25: ${fmtKN(PH.ratingAt(25).F)} kN (temperature).`, a: 'Real engines hold full thrust up to about ISA +15. This one corners at ISA.' }
    ] }
];

/* ---------- the card: popover on wide and pane, inline in the caption sheet on phone ---------- */
const PC = { open: null, V: null, key: '', ver: '', tLast: 0 };
function pcardHTML(i) {
  const c = PCARDS[i], pt = PH.at(APP.thS), ex = EXPS.find(e => e.id === c.exp);
  return `<p class="pc-eb">${ico('sigma')}<span>The physics · ${esc(STOPS[i].name)}</span>${LAY.cls === 'phone' ? '' : `<button type="button" class="sib pc-x" data-act="pcard" aria-label="Close the physics card">${ico('close')}</button>`}</p>
<p class="pc-sur" data-pl="sur">${esc(c.sur(pt))}</p>${c.sur2 ? `<p class="pc-sur2" data-pl="sur2">${esc(c.sur2(pt))}</p>` : ''}
<svg class="pfig" viewBox="0 0 368 150" role="img" aria-label=""></svg>${c.extra ? c.extra() : ''}
<p class="pc-like"><span class="sr">Like: </span>${esc(c.like)}</p>
<div class="eqs">${c.eqs.map((q, k) => eqHTML(q, pt, 'c' + k)).join('')}</div>
<div class="pc-foot"><button type="button" data-act="benchTab" data-tab="${c.tab}">${ico('sigma')}Open in the Physics bench</button>${ex ? `<button type="button" data-act="exp" data-exp="${ex.id}">${ico('flask')}Try it: ${esc(ex.title)}</button>` : ''}</div>`;
}
function pcardRoot() { return LAY.cls === 'phone' ? $('#pnoteIn') : $('#pnote'); }
function togglePCard(on, noFocus) {
  const i = S.stage === 'stop' ? S.stop : null;
  on = on == null ? (i != null && PC.open !== i) : (on && i != null);
  const was = PC.open != null;
  if (on && APP.noteOpen != null) toggleNote(false, true);
  PC.open = on ? i : null; S.pcard = on;
  const btn = $('#cap .pchip'); if (btn) btn.setAttribute('aria-expanded', on ? 'true' : 'false');
  const n = $('#pnote');
  if (LAY.cls === 'phone') {
    n && n.classList.remove('open');
    const d = $('#pnoteIn'); if (!d) return;
    d.hidden = !on; d.innerHTML = on ? pcardHTML(i) : '';
    PC.V = on ? new SvgView($('.pfig', d)) : null; PC.key = ''; if (on) { pcardTick(true); bindDay(d); }
    if (on) setTimeout(() => { const sc = $('#cap .capscroll'); if (sc) { const top = sc.scrollTop + d.getBoundingClientRect().top - sc.getBoundingClientRect().top - 8; try { sc.scrollTo({ top, behavior: S.reducedMotion ? 'auto' : 'smooth' }); } catch (e) { sc.scrollTop = top; } } capEnd(); }, 30);
    return;
  }
  if (!n) return;
  if (!on) { const had = n.contains(D_.activeElement); n.classList.remove('open'); n.innerHTML = ''; PC.V = null; if (was && had && !noFocus && btn) btn.focus({ preventScroll: true }); return; }
  n.innerHTML = pcardHTML(i); n.setAttribute('tabindex', '-1'); n.classList.add('open');
  PC.V = new SvgView($('.pfig', n)); PC.key = ''; pcardTick(true); bindDay(n); positionPCard();
  if (!noFocus) setTimeout(() => n.focus({ preventScroll: true }), 30);
}
function positionPCard() {
  const n = $('#pnote'), b = $('#cap .pchip'); if (!n || !n.classList.contains('open')) return;
  if (!b || !b.isConnected || getComputedStyle(b).display === 'none') return togglePCard(false, true);
  const w = Math.min(400, LAY.W - 24), cap = $('#cap').getBoundingClientRect(), rail = $('#rail').getBoundingClientRect();
  n.style.width = w + 'px';
  if (LAY.cls === 'wide') {
    /* beside the caption column, so the text you just read and the engine both stay in view */
    const x = Math.min(cap.right + 20, LAY.W - w - 88), top = 68, bot = (rail.top > 0 ? rail.top : LAY.H - 100) - 16;
    Object.assign(n.style, { left: x + 'px', top: top + 'px', bottom: '', maxHeight: Math.max(200, bot - top) + 'px' });
    return;
  }
  /* pane: above the caption band, right-aligned to the chip */
  const r = b.getBoundingClientRect(), x = clamp(r.right - w, 12, LAY.W - w - 12), bottom = LAY.H - cap.top + 8;
  Object.assign(n.style, { left: x + 'px', top: '', bottom: bottom + 'px', maxHeight: Math.max(200, cap.top - 8 - 64) + 'px' });
}
/* live: every number in the card is a read of PH.at(thS); at most 30 Hz, attributes and text only */
function pcardTick(force) {
  if (PC.open == null || !PC.V) return;
  const root = pcardRoot(); if (!root) return;
  const pt = PH.at(APP.thS), key = APP.thS.toFixed(4) + '|' + APP.condK + '|' + PH.ver + '|' + PC.open;
  if (!force && (key === PC.key || now() - PC.tLast < 33)) return;
  PC.key = key; PC.tLast = now();
  const c = PCARDS[PC.open];
  const s1 = root.querySelector('[data-pl=sur]'); if (s1) { const t = c.sur(pt); if (s1.textContent !== t) s1.textContent = t; }
  const s2 = root.querySelector('[data-pl=sur2]'); if (s2 && c.sur2) { const t = c.sur2(pt); if (s2.textContent !== t) s2.textContent = t; }
  PC.V.begin(); const lab = c.fig(PC.V, pt); PC.V.end();
  const svg = PC.V.svg; if (svg.getAttribute('aria-label') !== lab) svg.setAttribute('aria-label', lab);
  eqsUpdate(root, c.eqs, pt, 'c');
}

/* after the caption re-renders: the phone card's figure is new, the popover re-anchors */
function pcardRebind() {
  if (PC.open == null) return;
  if (S.stage !== 'stop' || S.stop !== PC.open) return togglePCard(false, true);
  if (LAY.cls === 'phone') { const d = $('#pnoteIn'); if (d && !d.hidden) { PC.V = new SvgView($('.pfig', d)); PC.key = ''; pcardTick(true); bindDay(d); } }
  else positionPCard();
}
/* the Control card's outside-temperature slider (P2, E7 live): runway only, debounced table build */
function bindDay(root) {
  const s = root && root.querySelector('#dayT'); if (!s || s._b) return; s._b = 1;
  s.addEventListener('input', () => {
    const v = +s.value; s.setAttribute('aria-valuetext', `${v} degrees`); const o = s.parentNode.querySelector('output'); if (o) o.textContent = `${v} °C`;
    clearTimeout(PC.dayTo); PC.dayTo = setTimeout(() => { if (S.cond !== 'takeoff') setCond('takeoff', { keepLever: true }); setDay(v - 15); say(`${v} degrees outside: full thrust ${fmtKN(PH.ratingAt(v - 15).F)} kilonewtons.`); }, 120);
  });
}
