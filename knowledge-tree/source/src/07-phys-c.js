/* ================================================================
   07 physics UI, part C: the What if lab and the guided experiments
   (physics.md 2.4 What if, 2.5)
   ================================================================ */
const WI = { ver: 0, bp: null, d0: null, auto: true, v: null, last: 'BPR', cur: null, curve: null, curveKey: '', curveT: 0, sayT: 0, sayLast: 0, D0: 0, built: false };
const D_FAN = () => 2 * JP.BASE.fanTipR;
const WSL = [
  { k: 'BPR', label: 'Bypass ratio', min: 1, max: 20, step: .1, fmt: v => trimD(v, 1), say: v => `Bypass ratio ${trimD(v, 1)}` },
  { k: 'OPR', label: 'Overall pressure ratio', min: 10, max: 70, step: 1, fmt: v => fmtInt(v), say: v => `Overall pressure ratio ${fmtInt(v)}` },
  { k: 'T4', label: 'Combustor exit temperature', min: 1200, max: 1900, step: 10, fmt: v => engU() ? `${fmtInt(v)} K` : `${fmtInt(v - 273.15)} °C`, say: v => engU() ? `${fmtInt(v)} kelvin` : `${fmtInt(v - 273.15)} degrees` },
  { k: 'eFan', label: 'Fan efficiency', min: .8, max: .95, step: .005, fmt: v => v.toFixed(3), say: v => `Fan efficiency ${v.toFixed(3)}` },
  { k: 'eC', label: 'Compressor efficiency', min: .8, max: .95, step: .005, fmt: v => v.toFixed(3), say: v => `Compressor efficiency ${v.toFixed(3)}` },
  { k: 'eT', label: 'Turbine efficiency', min: .8, max: .95, step: .005, fmt: v => v.toFixed(3), say: v => `Turbine efficiency ${v.toFixed(3)}` },
  { k: 'FPR', label: 'Fan pressure ratio', min: 1.1, max: 2.2, step: .01, fmt: v => v.toFixed(2), say: v => `Fan pressure ratio ${v.toFixed(2)}` }
];
/* the baseline: the cruise point the rest of the page shows, as a design calculation */
function wiInit() {
  if (WI.bp) return;
  PH.warm();
  const bp = JP.asDesign(PH.atCond('cruise', .6));
  WI.bp = bp; WI.d0 = JP.whatIf(bp, JP.CONDS.cruise, false); WI.D0 = D_FAN();
  WI.base = { BPR: bp.BPR, OPR: bp.OPR, T4: bp.T4, eFan: bp.eFan, eC: bp.eHPC, eT: bp.eLPT, FPR: bp.FPR };
  WI.v = Object.assign({}, WI.base);
}
function wiParams(v) {
  const b = WI.bp, B = WI.base;
  const q = Object.assign({}, b, { BPR: v.BPR, OPR: v.OPR, T4: v.T4, eFan: v.eFan, eHPC: b.eHPC + (v.eC - B.eC), eBooster: b.eBooster + (v.eC - B.eC), eHPT: b.eHPT + (v.eT - B.eT), eLPT: b.eLPT + (v.eT - B.eT) });
  if (v.FPR !== B.FPR) { q.FPR = v.FPR; q.FPRroot = b.FPRroot + (v.FPR - B.FPR) * .7; }
  return q;
}
/* one what-if engine: a fresh design-point calculation at cruise; auto picks the best fan pressure ratio */
function wiCase(over, auto) {
  wiInit();
  const v = Object.assign({}, WI.base, over || {});
  let d;
  try { d = JP.whatIf(wiParams(v), JP.CONDS.cruise, auto == null ? WI.auto : auto); } catch (e) { d = { ok: false, feasible: false, perf: {} }; }
  const q = d.perf || {}, ok = !!d.feasible && isFinite(q.tsfc) && isFinite(q.specThrust) && q.specThrust > 0;
  const D = ok ? WI.D0 * Math.sqrt(WI.d0.perf.specThrust / q.specThrust) : NaN;
  return { d, ok, tsfc: q.tsfc, sp: q.specThrust, D, FPR: d.p ? d.p.FPR : v.FPR, th: q.etaThermal, pr: q.etaProp, ov: q.etaOverall, vr: q.velRatio };
}
const sgn = x => x > 0 ? '+' : x < 0 ? '−' : '';
const dPct = (a, b) => { const x = Math.round((a / b - 1) * 100); return x === 0 ? '0%' : `${sgn(x)}${Math.abs(x)}%`; };
BT.whatif = {
  html() {
    wiInit();
    const pt = PH.at(APP.thS), v = WI.v;
    const sl = WSL.map(s => `<div class="wsl" data-w="${s.k}"${s.k === 'FPR' && WI.auto ? ' hidden' : ''}><label for="w-${s.k}">${esc(s.label)}</label><output for="w-${s.k}" data-wo="${s.k}">${esc(s.fmt(v[s.k]))}</output><input id="w-${s.k}" type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${v[s.k]}" data-bin="w${s.k}" aria-valuetext="${esc(s.say(v[s.k]))}"><button type="button" class="rst" data-act="wreset" data-k="${s.k}" aria-label="Reset ${esc(s.label.toLowerCase())} to this engine" data-tip="Back to this engine"><i></i></button></div>`).join('');
    const tile = (k, n) => `<div class="wt" data-t="${k}"><p>${n}</p><b data-tv="${k}"></b><small data-ts="${k}"></small><div class="bar" aria-hidden="true"><i data-tb="${k}"></i></div></div>`;
    const nd = xDone().size;
    return `<details class="xwrap"${nd ? '' : ' open'}><summary class="whead">Guided experiments <span data-b="xn">${nd} of ${EXPS.length} done</span></summary><ul class="xlist" data-b="xlist"></ul></details>
<p class="whead">Design lab</p><p class="bsur">Designing for cruise: 35,000 ft, Mach 0.8. Every slider starts at this engine.</p>
<div class="wf"><div class="wcol">${sl}<label class="bchk"><input type="checkbox" data-bchg="wauto"${WI.auto ? ' checked' : ''}>Pick the best fan pressure ratio for me</label><label class="bchk"><input type="checkbox" data-bchg="units"${engU() ? ' checked' : ''}>Engineer units</label></div>
<div class="wres"><p class="winf" data-b="winf" hidden>The core has run out of energy. Its turbine cannot drive a fan this big at this pressure ratio. Lower the fan pressure ratio, or make the core hotter.</p>
<div class="wtiles${LAY.cls === 'phone' ? ' pin' : ''}" data-b="tiles">${tile('tsfc', 'Fuel burn, same thrust')}${tile('sp', 'Thrust per kg of air')}${tile('D', 'Fan diameter, same thrust')}${tile('eff', 'Efficiencies')}</div>
<svg class="bchart wsil" viewBox="0 0 ${wiW()} 112" width="${wiW()}" height="112" role="img" aria-label=""></svg>
<svg class="bchart wcur" viewBox="0 0 ${wiW()} 200" width="${wiW()}" height="200" role="img" aria-label=""></svg>
${tableHTML('What if, against this engine', ['Measure', 'This engine', 'Your design'], ['Fuel burn, g/kN/s', 'Thrust per kg of air, N·s/kg', 'Fan diameter for the same thrust, m', 'Fan pressure ratio', 'Thermal efficiency', 'Propulsive efficiency', 'Overall efficiency'].map(n => [n, '', '']))}</div></div>
${eqBlock(WI_EQ, pt, 'w')}`;
  },
  init(p) { WI.V1 = new SvgView(p.querySelector('.wsil')); WI.V2 = new SvgView(p.querySelector('.wcur')); WI.curveKey = ''; xListRender(); },
  input(t, k) {
    if (k === 'wauto') { WI.auto = t.checked; const f = $('[data-w=FPR]', BN.root); if (f) f.hidden = WI.auto; if (!WI.auto) { WI.v.FPR = WI.cur && WI.cur.ok ? +WI.cur.FPR.toFixed(2) : WI.base.FPR; const i = $('#w-FPR'); if (i) i.value = WI.v.FPR; } else WI.v.FPR = WI.base.FPR; WI.ver++; WI.curveKey = ''; return benchTick(true); }
    const m = /^w(.+)$/.exec(k); if (!m) return;
    const s = WSL.find(x => x.k === m[1]); if (!s) return;
    WI.v[s.k] = +t.value; WI.last = s.k; t.setAttribute('aria-valuetext', s.say(WI.v[s.k]));
    WI.ver++; WI.sayT = now(); benchTick(true);
  },
  tick(p, pt) {
    wiInit();
    const v = WI.v, c = WI.cur = wiCase(v), b = wiCase({}, WI.auto), b0 = WI.d0.perf;
    WSL.forEach(s => { const o = p.querySelector(`[data-wo=${s.k}]`), t = s.fmt(v[s.k]); if (o && o.textContent !== t) o.textContent = t; const r = p.querySelector(`[data-act=wreset][data-k=${s.k}]`); if (r) r.setAttribute('data-at', String(Math.abs(v[s.k] - WI.base[s.k]) < 1e-9)); const i = p.querySelector(`#w-${s.k}`); if (i && +i.value !== v[s.k] && D_.activeElement !== i) i.value = v[s.k]; });
    const tl = p.querySelector('[data-b=tiles]'), inf = p.querySelector('[data-b=winf]');
    tl.classList.toggle('off', !c.ok); inf.hidden = c.ok;
    const bar = (k, x, good) => { const i = p.querySelector(`[data-tb=${k}]`); if (!i) return; const w = Math.min(50, Math.abs(x) * 2.5); i.style.width = w + '%'; i.style.left = (x < 0 ? 50 - w : 50) + '%'; i.className = good == null ? '' : good ? 'good' : 'bad'; };
    const set = (k, big, small) => { setT(`[data-tv=${k}]`, big); setT(`[data-ts=${k}]`, small); };
    if (c.ok) {
      const dt = (c.tsfc / b.tsfc - 1) * 100, ds = (c.sp / b.sp - 1) * 100, dD = (c.D / b.D - 1) * 100;
      set('tsfc', dPct(c.tsfc, b.tsfc), `${c.tsfc.toFixed(1)} g per kN each second`); bar('tsfc', dt, dt < -.5 ? true : dt > .5 ? false : null);
      set('sp', dPct(c.sp, b.sp), `${fmtInt(c.sp)} N·s/kg`); bar('sp', ds, null);
      set('D', `${c.D.toFixed(2)} m`, `${dPct(c.D, b.D)} against ${b.D.toFixed(2)} m`); bar('D', dD, null);
      const pts = x => Math.round(x * 100);
      set('eff', `${pts(c.th)} · ${pts(c.pr)} · ${pts(c.ov)}%`, `thermal · propulsive · overall (${sgn(pts(c.ov) - pts(b.ov))}${Math.abs(pts(c.ov) - pts(b.ov))} pts)`); bar('eff', (c.ov / b.ov - 1) * 100, c.ov > b.ov + .002 ? true : c.ov < b.ov - .002 ? false : null);
    } else { ['tsfc', 'sp', 'D', 'eff'].forEach(k => { set(k, '–', 'not a working engine'); bar(k, 0, null); }); }
    BN.data.whatif = { c, b, tiles: ['tsfc', 'sp', 'D', 'eff'].map(k => (p.querySelector(`[data-tv=${k}]`) || {}).textContent) };
    wiSil(c, b); wiCurve();
    tableUpdate(p.querySelector('.btab'), [
      ['Fuel burn, g/kN/s', b.tsfc.toFixed(2), c.ok ? c.tsfc.toFixed(2) : '–'], ['Thrust per kg of air, N·s/kg', fmtInt(b.sp), c.ok ? fmtInt(c.sp) : '–'], ['Fan diameter for the same thrust, m', b.D.toFixed(2), c.ok ? c.D.toFixed(2) : '–'],
      ['Fan pressure ratio', b.FPR.toFixed(2), c.FPR ? c.FPR.toFixed(2) : '–'], ['Thermal efficiency', pctE(b.th) + '%', c.ok ? pctE(c.th) + '%' : '–'], ['Propulsive efficiency', pctE(b.pr) + '%', c.ok ? pctE(c.pr) + '%' : '–'], ['Overall efficiency', pctE(b.ov) + '%', c.ok ? pctE(c.ov) + '%' : '–']]);
    eqsUpdate(p, WI_EQ, pt, 'w');
    /* settle: speak the result 300 ms after the last change, at most once per 1.5 s */
    clearTimeout(WI.sayTo);
    if (WI.sayT) WI.sayTo = setTimeout(() => { if (now() - WI.sayLast < 1500 || !BN.open || BN.tab !== 'whatif') return; WI.sayLast = now(); WI.sayT = 0; const k = WI.cur; say(k.ok ? `Fuel burn ${k.tsfc < b.tsfc ? 'down' : 'up'} ${Math.abs(Math.round((k.tsfc / b.tsfc - 1) * 100))} percent. Fan ${k.D.toFixed(1)} metres.` : 'Not a working engine: the core has run out of energy.'); }, 300);
  }
};
const wiW = () => LAY.cls === 'pane' ? Math.max(300, chartW() - 384) : chartW();
/* the silhouette: the new fan and core for the same thrust, over the baseline's outline */
function wiSil(c, b) {
  const V = WI.V1; if (!V) return; const W = wiW(), H = 112, k = 34 / b.D;
  const shape = (x0, D, Dc, L) => `M${f3(x0)},${f3(H / 2 - D * k / 2)}h${f3(L)}l${f3(L * .22)},${f3(D * k * .18)}v${f3(D * k * .64)}l${f3(-L * .22)},${f3(D * k * .18)}h${f3(-L)}z`;
  const coreD = r => r.ok ? r.D * Math.sqrt(1 / (1 + (r.d.p ? r.d.p.BPR : 1))) * 1.6 : 0;
  V.begin();
  const L = Math.min(W * .42, 170), x0 = (W - L * 1.3) / 2;
  V.e('b', 'path', { d: shape(x0, b.D, 0, L), class: 'ghost', 'stroke-dasharray': '5 4' });
  V.e('bc', 'rect', { x: x0 + L * .55, y: H / 2 - coreD(b) * k / 2, width: L * .62, height: coreD(b) * k, rx: 3, class: 'ghost', 'stroke-dasharray': '3 3' });
  if (c.ok) {
    V.e('n', 'path', { d: shape(x0, c.D, 0, L), class: 'coldf', opacity: .28 });
    V.e('no', 'path', { d: shape(x0, c.D, 0, L), class: 'cold', 'stroke-width': 1.5 });
    V.e('nc', 'rect', { x: x0 + L * .55, y: H / 2 - coreD(c) * k / 2, width: L * .62, height: coreD(c) * k, rx: 3, class: 'hotf', opacity: .7 });
  }
  V.e('t', 'text', { x: 0, y: 16, class: 'tk' }, 'dashed: this engine');
  V.e('t2', 'text', { x: W, y: 16, 'text-anchor': 'end', class: 'tk' }, c.ok ? `fan ${c.D.toFixed(2)} m` : 'no engine');
  V.end();
  const lab = c.ok ? `Engine size for the same thrust: fan ${c.D.toFixed(2)} metres against ${b.D.toFixed(2)}.` : 'Not a working engine.';
  if (V.svg.getAttribute('aria-label') !== lab) V.svg.setAttribute('aria-label', lab);
}
/* fuel burn against the slider last touched: 40 points, debounced 120 ms, in two halves across frames */
function wiCurve() {
  const V = WI.V2; if (!V) return;
  const s = WSL.find(x => x.k === WI.last) || WSL[0], key = JSON.stringify([WI.last, WI.auto, Object.keys(WI.v).filter(k => k !== WI.last).map(k => WI.v[k])]);
  if (key !== WI.curveKey) {
    WI.curveKey = key; clearTimeout(WI.curveTo);
    const go_ = () => {
      const N = 40, xs = [], out = new Array(N + 1);
      for (let i = 0; i <= N; i++) xs.push(s.min + (s.max - s.min) * i / N);
      const half = j0 => { for (let i = j0; i < Math.min(N + 1, j0 + 21); i++) { const r = wiCase(Object.assign({}, WI.v, { [s.k]: xs[i] })); out[i] = r.ok ? r.tsfc : null; } };
      const t0 = now(); half(0);
      setTimeout(() => { if (WI.curveKey !== key) return; half(21); WI.curve = { k: s.k, xs, ys: out, ms: now() - t0 }; WI.ver++; benchTick(true); }, 0);
    };
    if (!WI.curve || PROOF) go_(); else WI.curveTo = setTimeout(go_, 120);
  }
  const W = wiW(), H = 200, L = 52, R = W - 10, T = 26, B = H - 40;
  V.begin();
  V.e('ax', 'path', { d: `M${L},${T}V${B}H${R}`, class: 'ax' });
  V.e('yl', 'text', { x: 0, y: 16, class: 'tb' }, 'Fuel burn, g/kN/s');
  V.e('xl', 'text', { x: R, y: H - 6, 'text-anchor': 'end' }, `${s.label} →`);
  const cv = WI.curve && WI.curve.k === s.k ? WI.curve : null;
  let lab = 'Fuel burn curve: computing.';
  if (cv) {
    const ys = cv.ys.filter(y => y != null && isFinite(y));
    if (ys.length) {
      let y0 = Math.min(...ys), y1 = Math.max(...ys); const pad = Math.max(.2, (y1 - y0) * .08); y0 -= pad; y1 += pad;
      const X = x => L + (x - s.min) / (s.max - s.min) * (R - L), Y = y => B - (y - y0) / (y1 - y0) * (B - T);
      let d = '', pen = false; cv.xs.forEach((x, i) => { const y = cv.ys[i]; if (y == null || !isFinite(y)) { pen = false; return; } d += (pen ? 'L' : 'M') + f3(X(x)) + ',' + f3(Y(y)); pen = true; });
      V.e('c', 'path', { d, class: 'ink', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
      [y0 + pad, y1 - pad].forEach((y, i) => V.e('ty' + i, 'text', { x: L - 6, y: Y(y) + 5, 'text-anchor': 'end', class: 'tk' }, y.toFixed(1)));
      V.e('tx0', 'text', { x: L, y: B + 18, class: 'tk' }, s.fmt(s.min)); V.e('tx1', 'text', { x: R, y: B + 18, 'text-anchor': 'end', class: 'tk' }, s.fmt(s.max));
      const bx = X(WI.base[s.k]); V.e('bl', 'path', { d: `M${f3(bx)},${T}V${B}`, class: 'ink', 'stroke-dasharray': '3 4', opacity: .5 });
      V.e('blt', 'text', { x: bx + 4, y: T + 2, class: 'tk' }, 'this engine');
      const c = WI.cur; if (c && c.ok) { V.e('cur', 'circle', { cx: X(WI.v[s.k]), cy: clamp(Y(c.tsfc), T, B), r: 6, class: 'hotf' }); }
      const best = cv.xs[cv.ys.indexOf(Math.min(...ys))];
      lab = `Fuel burn against ${s.label.toLowerCase()}, from ${s.fmt(s.min)} to ${s.fmt(s.max)}. Lowest near ${s.fmt(best)}. This engine at ${s.fmt(WI.base[s.k])}; yours at ${s.fmt(WI.v[s.k])}${c && c.ok ? `, ${c.tsfc.toFixed(1)} grams per kilonewton per second` : ', not a working engine'}.`;
      if (cv.ys.some(y => y == null)) lab += ' Gaps are designs that do not work.';
    }
  }
  V.end();
  if (V.svg.getAttribute('aria-label') !== lab) V.svg.setAttribute('aria-label', lab);
}
const WI_EQ = [
  { l: 2, t: 'Fuel burn for the same thrust', f: `TSFC = ${v_('W')}<sub>f</sub> / ${v_('F')}`, aria: 'thrust specific fuel consumption equals fuel flow over thrust', n: () => { const c = WI.cur; return c && c.ok ? `${c.tsfc.toFixed(2)} g of fuel per kN each second (this engine ${WI.d0.perf.tsfc.toFixed(2)})` : 'Not a working engine.'; }, a: 'Lower is better. It is the overall efficiency seen from the fuel tank.' },
  { l: 3, t: 'Fan size for the same thrust', f: `${v_('D')} = ${v_('D')}<sub>0</sub> √(${v_('F')}<sub>s0</sub> / ${v_('F')}<sub>s</sub>)`, aria: 'fan diameter equals the baseline diameter times the square root of the baseline specific thrust over the new specific thrust', n: () => { const c = WI.cur; return c && c.ok ? `${WI.D0.toFixed(2)} m × √(${fmtInt(WI.d0.perf.specThrust)} / ${fmtInt(c.sp)}) = ${c.D.toFixed(2)} m` : '–'; }, a: 'Same thrust needs more air if each kilogram gives less; the fan face area grows with the air.' },
  { l: 4, t: 'Why best FPR falls with bypass ratio', f: `${v_('V')}<sub>19</sub>/${v_('V')}<sub>9</sub> → ${v_('η')}<sub>fan</sub>${v_('η')}<sub>LPT</sub>`, aria: 'at the best fan pressure ratio the jet speed ratio tends to fan efficiency times turbine efficiency', n: () => { const c = WI.cur; return c && c.ok ? `Now ${c.vr.toFixed(2)} at FPR ${c.FPR.toFixed(2)}` : '–'; }, a: 'More bypass air shares the same core energy, so each kilogram gets a gentler push.' },
  { l: 5, t: 'Design point, not off-design', f: 'a fresh cycle at cruise: no maps, same component efficiencies', aria: 'each what-if is a fresh design calculation at cruise', n: () => `Baseline: BPR ${WI.base.BPR.toFixed(2)}, OPR ${WI.base.OPR.toFixed(1)}, T4 ${fmtInt(WI.base.T4)} K, FPR ${WI.base.FPR.toFixed(2)}`, a: 'A design calculation reproduces this engine\'s cruise fuel burn to 0.3%.' }
];

/* ================= experiments ================= */
const XP_ = { id: null, pick: null, done: null };
function xDone() { if (!XP_.done) { try { XP_.done = new Set(JSON.parse(store.get('jet-tree-exp') || '[]')); } catch (e) { XP_.done = new Set(); } } return XP_.done; }
const cache_ = {}; const once = (k, f) => cache_[k] || (cache_[k] = f());
const EXPS = [
  { id: 'E1', title: 'The big fan paradox', tab: 'whatif', q: 'A bigger fan for the same core: more thrust per kilogram of air, or less?', opts: ['More thrust per kilogram', 'Less thrust per kilogram'], right: 1,
    do() { WI.auto = true; WI.v = Object.assign({}, WI.base, { BPR: 12 }); WI.last = 'BPR'; xSyncLab(); },
    res() { const [a, b] = once('E1', () => [wiCase({ BPR: 5 }, true), wiCase({ BPR: 12 }, true)]); return `Bypass ratio 5 to 12, best fan pressure ratio each time: thrust per kilogram of air falls ${Math.round((1 - b.sp / a.sp) * 100)}% (${fmtInt(a.sp)} to ${fmtInt(b.sp)} N·s/kg). Fuel burn falls ${((1 - b.tsfc / a.tsfc) * 100).toFixed(1)}% (${a.tsfc.toFixed(1)} to ${b.tsfc.toFixed(1)}). The fan for the same thrust grows from ${a.D.toFixed(2)} m to ${b.D.toFixed(2)} m. The best fan pressure ratio falls from ${a.FPR.toFixed(2)} to ${b.FPR.toFixed(2)}.`; },
    truth: 'Thrust is momentum (m V), cost is energy (½ m V²). Move more air more gently. The price is size.' },
  { id: 'E2', title: 'Hotter is not thriftier, by itself', tab: 'whatif', q: 'Raise the flame 200 °C. Fuel per unit of thrust: better or worse?', opts: ['Better', 'Worse'], right: 1,
    do() { WI.auto = false; WI.v = Object.assign({}, WI.base, { T4: WI.base.T4 + 200 }); WI.last = 'T4'; xSyncLab(); },
    res() { const d0 = WI.d0.perf, [a, b] = once('E2', () => [wiCase({ T4: WI.base.T4 + 200 }, false), wiCase({ T4: WI.base.T4 + 200, BPR: 15, OPR: 50 }, true)]); return `Alone: thrust per kilogram +${Math.round((a.sp / d0.specThrust - 1) * 100)}%, fuel burn ${((a.tsfc / d0.tsfc - 1) * 100).toFixed(1)}% worse. With a bigger fan (bypass 15) and more squeeze (50): ${((1 - b.tsfc / d0.tsfc) * 100).toFixed(1)}% better.`; },
    truth: 'Heat gives a more powerful core. It only pays if you spend that power on a bigger fan.' },
  { id: 'E3', title: 'Too much squeeze', tab: 'whatif', q: 'Pressure ratio 60 instead of 32: better?', opts: ['Better', 'Worse'], right: 1,
    do() { WI.auto = false; WI.v = Object.assign({}, WI.base, { OPR: 60 }); WI.last = 'OPR'; xSyncLab(); },
    res() { const d0 = WI.d0.perf, [a, b, c, e] = once('E3', () => [wiCase({ OPR: 20 }, false), wiCase({ OPR: 60 }, false), wiCase({ T4: 1700 }, false), wiCase({ T4: 1700, OPR: 60 }, false)]); return `20 to ${fmtInt(WI.base.OPR)}: ${((1 - d0.tsfc / a.tsfc) * 100).toFixed(1)}% better. ${fmtInt(WI.base.OPR)} to 60: ${((b.tsfc / d0.tsfc - 1) * 100).toFixed(1)}% worse. With the flame at 1,700 K, 60 wins again: ${((1 - e.tsfc / c.tsfc) * 100).toFixed(1)}% better.`; },
    truth: "Squeeze too hard for your flame temperature and the compressor's own heat leaves no room to add fuel. Pressure ratio and temperature rise together." },
  { id: 'E4', title: '0% efficient at full power', tab: 'energy', q: "On the runway at full power, brakes on. How much of the fuel's energy does useful work?", opts: ['About 40%', 'About 10%', 'None of it'], right: 2,
    do() { setCond('takeoff', { silent: true }); setThrottle(1); },
    res() { const r = PH.atCond('takeoff', 1).perf, c = PH.atCond('cruise', .6).perf; return `Runway: ${mwE(r.fuelPower)} MW in, 0 MW of useful work. At 35,000 ft: ${mwE(c.fuelPower)} MW in, ${mwE(c.thrustPower)} MW out, ${pctE(c.etaOverall)}%. Press 35,000 ft to see it.`; },
    truth: 'Work is force times distance. No motion, no work.' },
  { id: 'E5', title: 'Cruise is an eighth', tab: 'thrust', q: 'Thrust at cruise as a share of take-off?', opts: ['Half', 'A third', 'An eighth'], right: 2,
    do() { setCond('cruise', { silent: true }); },
    res() { const r = PH.ref.perf, c = PH.atCond('cruise', .6).perf; return `${fmtKN(r.F)} kN to ${fmtKN(c.F)} kN (${pctE(c.F / r.F)}%). Air swallowed falls to ${pctE(c.W2 / r.W2)}%. Gross ${fmtKN(c.Fg)} kN, ram drag ${fmtKN(c.ram)} kN.`; },
    truth: 'Thin air, and most of the gross thrust is spent catching it.' },
  { id: 'E6', title: 'Hotter than it can survive', tab: 'blades', q: "The first turbine blade's alloy softens near 1,100 °C. How hot is the gas reaching it?", opts: ['About 900 °C', 'About 1,100 °C', 'About 1,600 °C'], right: 2,
    do() { setCond('takeoff', { silent: true }); setThrottle(1); BN.row = 'hpt'; go(4); if (!S.heat) setHeat(true); setTimeout(() => { if (!BN.open) setPhys('blades', { noFocus: true }); }, 60); },
    res() { const p = PH.atCond('takeoff', 1), t = JP.triangles(p).hpt; return `${tC(p.st['4'].T)} °C at the combustor exit, ${tC(p.st['41'].T)} °C after the vanes' cooling air, and the moving blade feels ${fmtInt(t.TrelDrop)} °C less again. ${pctE(p.perf.coolFrac)}% of core air is spent on cooling, and that air is itself at ${tC(p.st['3'].T)} °C.`; },
    truth: 'Film cooling, a ceramic coat, and the trick of running away.' },
  { id: 'E7', title: 'Why hot airports are hard', tab: 'thrust', q: 'A 40 °C day against a 15 °C day: thrust?', opts: ['About the same', 'About 5% less', 'About 20% less'], right: 2,
    do() { setCond('takeoff', { silent: true }); setThrottle(1); setDay(25); },
    res() { const a = PH.ratingAt(0), b = PH.ratingAt(25), c = PH.ratingAt(-20); return `${fmtKN(a.F)} kN to ${fmtKN(b.F)} kN, ${Math.round((b.F / a.F - 1) * 100)}%. On a −5 °C day the fan-speed limit holds it at ${fmtKN(c.F)} kN with the flame ${fmtInt(PH.eng.p.T4max - c.T4)} °C cooler.`; },
    truth: 'Hot air is thin, and the flame is already at its limit.', undo() { setDay(0); } },
  { id: 'E8', title: 'The small jet does the work, the big one the pushing', tab: 'thrust', q: 'Which stream makes most of the thrust?', opts: ['The hot core jet', 'The fan stream'], right: 1,
    do() { go(1); },
    res() { const p = PH.at(APP.thS), q = p.perf; return `The fan stream: ${pctE(q.F > 1000 ? q.byp.net / q.F : q.byp.gross / q.Fg)}% of the thrust, from air that never burned. All of its ${mwE(q.powerFanBypass)} MW came from the core through the shaft.`; },
    truth: 'The core is a power station. The fan is the propeller.' },
  { id: 'E9', title: 'A nozzle can be full', tab: 'thrust', q: 'Raise the pressure behind a nozzle without limit. Does the jet keep speeding up?', opts: ['Yes, faster and faster', 'No, it stops speeding up'], right: 1,
    do() { setCond('cruise', { silent: true }); setThrottle(1); },
    res() { const c = PH.atCond('cruise', .6).perf, t = PH.atCond('cruise', 1).perf; return `The fan nozzle's pressure ratio passes ${c.prCritByp.toFixed(2)}: its exit Mach number sticks at 1 and pressure thrust appears, ${trimD((c.byp.pres + c.core.pres) / 1000, 1)} kN at cruise and ${fmtKN(t.byp.pres + t.core.pres)} kN at the top of climb.`; },
    truth: 'Choking. Past the speed of sound at the throat, extra pressure leaves as pressure, not speed.' },
  { id: 'E10', title: 'The loop', tab: 'energy', q: 'Turbine power as a share of fuel power?', opts: ['A third', 'Two thirds', 'Nearly all of it'], right: 2,
    do() { setCond('takeoff', { silent: true }); setThrottle(1); },
    res() { const p = PH.atCond('takeoff', 1); return `${mwE(turbinePower(p))} MW against ${mwE(p.perf.fuelPower)} MW. ${mwE(p.perf.powerHP)} MW circulates between the core's turbine and compressor.`; },
    truth: 'Efficiency is what leaves the loop, not what goes round it.' },
  { id: 'E11', title: 'Idle is not off', tab: 'cycle', q: 'At 3% thrust, how fast is the core turning?', opts: ['About 10%', 'About 30%', 'About 60%'], right: 2,
    do() { setCond('takeoff', { silent: true }); setThrottle(0); go(6); },
    res() { const i = PH.atCond('takeoff', 0).perf; return `Fan ${pctE(i.n1)}%, core ${pctE(i.n2)}%, fuel ${pctE(i.Wf / PH.ref.perf.Wf)}% of take-off, thrust ${pctE(i.F / PH.ref.perf.F)}%.`; },
    truth: 'The core must keep its own compressor alive.' },
  { id: 'E12', title: 'The best split', tab: 'whatif', lv: 5, q: 'Should both jets leave at the same speed?', opts: ['Yes, the same speed', 'No, the fan jet slower'], right: 1,
    do() { WI.auto = false; WI.v = Object.assign({}, WI.base); WI.last = 'FPR'; xSyncLab(); },
    res() { const b = once('E12', () => wiCase({}, true)); return `At the best fan pressure ratio, ${b.FPR.toFixed(2)}, the fan jet leaves at ${b.vr.toFixed(2)} of the core jet's speed. The product of fan and LP turbine efficiency is ${(WI.bp.eFan * WI.bp.eLPT).toFixed(2)}. Drag the fan pressure ratio and watch the curve bottom out there.`; },
    truth: 'Passing energy to the bypass costs the transfer losses, so the bypass jet should be slower by exactly that factor.' }
];
function setDay(dT) {
  dT = clamp(Math.round(dT / 5) * 5, -30, 35);
  if (PH.dT === dT) return;
  PH.dT = dT; PH.ver++; PH._ck = null; APP.proofDirty = true;
  const s = $('#dayT'); if (s) { s.value = 15 + dT; s.setAttribute('aria-valuetext', `${15 + dT} degrees`); const o = s.parentNode.querySelector('output'); if (o) o.textContent = `${15 + dT} °C`; }
}
function xSyncLab() {
  WI.ver++; WI.curveKey = '';
  if (!BN.panels.whatif) return;
  const p = $('#bp-whatif'); if (!p) return;
  const a = p.querySelector('[data-bchg=wauto]'); if (a) a.checked = WI.auto;
  const f = p.querySelector('[data-w=FPR]'); if (f) f.hidden = WI.auto;
  WSL.forEach(s => { const i = p.querySelector(`#w-${s.k}`); if (i) { i.value = WI.v[s.k]; i.setAttribute('aria-valuetext', s.say(WI.v[s.k])); } });
}
function xListRender() {
  const ul = $('#bench [data-b=xlist]'); if (!ul) return; const d = xDone();
  const lvOK = e => !e.lv || (PROFS[S.profile] && PROFS[S.profile][3] >= e.lv) || S.profile === 'research';
  ul.innerHTML = EXPS.filter(lvOK).map(e => `<li class="${d.has(e.id) ? 'done' : ''}"><button type="button" data-act="exp" data-exp="${e.id}"><span class="xk">${d.has(e.id) ? ico('check') : ''}</span><span class="xt">${esc(e.title)}</span><span class="xs">${d.has(e.id) ? 'Done' : BTAB_NAME[e.tab]}</span></button></li>`).join('');
  paintIcons(ul);
  const n = $('#bench [data-b=xn]'); if (n) n.textContent = `${d.size} of ${EXPS.length} done`;
}
/* predict, then do, then explain; predicting cannot be skipped */
function startExp(id) {
  const e = EXPS.find(x => x.id === id); if (!e) return;
  wiInit();
  XP_.id = id; XP_.pick = null;
  if (S.exploded) setExploded(false, { noFocus: true });
  if (!BN.open) setPhys(e.tab, { noFocus: true }); else benchTab(e.tab, false);
  xRender();
  setTimeout(() => { const h = $('#bench .xcard h3'); h && h.focus({ preventScroll: true }); const bb = $('#bench .bbody'); if (bb) bb.scrollTop = 0; }, 40);
}
function xRender() {
  const sl = $('#bench [data-b=xslot]'); if (!sl) return;
  const e = EXPS.find(x => x.id === XP_.id);
  if (!e) { sl.hidden = true; sl.innerHTML = ''; return; }
  const n = EXPS.indexOf(e) + 1, picked = XP_.pick != null, right = picked && XP_.pick === e.right;
  const opts = e.opts.map((o, i) => `<button type="button" role="radio" aria-checked="${XP_.pick === i}" data-act="xpick" data-i="${i}"${picked && i === e.right ? ' class="right"' : ''}${picked ? ' aria-disabled="true"' : ''} tabindex="${(picked ? XP_.pick === i : i === 0) ? 0 : -1}">${esc(o)}${picked && i === e.right ? ' <span class="sr">(the answer)</span>' : ''}</button>`).join('');
  const nxt = EXPS[n % EXPS.length];
  sl.innerHTML = `<div class="xcard"><p class="pc-eb">${ico('flask')}<span>Experiment ${n} of ${EXPS.length}</span></p><h3 tabindex="-1">${esc(e.title)}</h3><p class="xq" id="xq">${esc(e.q)}</p>
<div class="xopts" role="radiogroup" aria-labelledby="xq">${opts}</div>
${picked ? `<p class="xres" tabindex="-1" data-b="xr1"><b>${right ? 'Right. Here is what happens.' : 'Most people say that. Here is what happens.'}</b> <span data-b="xres">${esc(e.res())}</span></p><p class="xres"><b>Why:</b> ${esc(e.truth)}</p>` : `<p class="bnote">Pick one to run it. The page will move the controls for you.</p>`}
<div class="xacts">${picked ? `<button type="button" data-act="xnext" data-exp="${nxt.id}">Next: ${esc(nxt.title)}</button>` : ''}<button type="button" data-act="xclose">${picked ? 'Done' : 'Not now'}</button></div></div>`;
  sl.hidden = false; paintIcons(sl);
}
function xPick(i) {
  const e = EXPS.find(x => x.id === XP_.id); if (!e || XP_.pick != null) return;
  XP_.pick = i;
  try { e.do(); } catch (err) { errlog && errlog.push('exp ' + e.id + ': ' + err.message); }
  if (BN.open && BN.tab !== e.tab) benchTab(e.tab, false);
  const d = xDone(); d.add(e.id); store.set('jet-tree-exp', JSON.stringify([...d]));
  xRender(); xListRender(); BN.key = ''; benchTick(true);
  setTimeout(() => { const r = $('#bench [data-b=xr1]'); if (r) { r.focus({ preventScroll: false }); say((i === e.right ? 'Right. ' : 'Most people say that. ') + e.res()); } }, 60);
}
function xTick() {
  const e = EXPS.find(x => x.id === XP_.id); if (!e || XP_.pick == null) return;
  const el = $('#bench [data-b=xres]'); if (!el) return; const t = e.res(); if (el.textContent !== t) el.textContent = t;
}
function xClose() { const e = EXPS.find(x => x.id === XP_.id); if (e && e.undo) e.undo(); XP_.id = null; XP_.pick = null; xRender(); const t = $(`#bt-${BN.tab}`); t && t.focus({ preventScroll: true }); }
/* bench actions, called from act() */
function benchAct(a, el) {
  switch (a) {
    case 'benchTab': return BN.open ? benchTab(el.getAttribute('data-tab'), true) : setPhys(el.getAttribute('data-tab'));
    case 'benchClose': return setPhys(null);
    case 'bstep': { const d = +el.getAttribute('data-d'); if (S.stage !== 'stop') return go(d > 0 ? 0 : 7); return go(clamp(S.stop + d, 0, 7)); }
    case 'bcy': BN.pv = el.getAttribute('data-v') === 'pv'; $$('[data-act=bcy]', BN.root).forEach(b => b.setAttribute('aria-pressed', String((b.getAttribute('data-v') === 'pv') === BN.pv))); BN.key = ''; return benchTick(true);
    case 'brow': BN.row = el.getAttribute('data-v'); BN.key = ''; return benchTick(true);
    case 'beff': { const k = el.getAttribute('data-k'); BN.eff = BN.eff === k ? null : k; BN.key = ''; return benchTick(true); }
    case 'wreset': { const k = el.getAttribute('data-k'); WI.v[k] = WI.base[k]; WI.last = k; xSyncLab(); WI.sayT = now(); return benchTick(true); }
    case 'exp': return startExp(el.getAttribute('data-exp'));
    case 'xpick': return xPick(+el.getAttribute('data-i'));
    case 'xnext': return startExp(el.getAttribute('data-exp'));
    case 'xclose': return xClose();
  }
}
const BENCH_ACTS = ['benchTab', 'benchClose', 'bstep', 'bcy', 'brow', 'beff', 'wreset', 'exp', 'xpick', 'xnext', 'xclose'];
