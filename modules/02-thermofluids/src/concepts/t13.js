/* t13 · Exergy & loss accounting  (Builder B)  · spec 7.11 */
const html = TF.html || String.raw;
const B = TF.B;

const DEF = { OPR: 40, T04: 1600, BPR: 10, FPR: 1.5, ef: 0.90, ec: 0.88, et: 0.90, M0: 0.8, pin: 0.99, pb: 0.96 };
const KEYS = [
  ['inlet', 'Inlet', 'd'], ['fan', 'Fan', 'd'], ['compressor', 'Compressor', 'd'], ['combustor', 'Combustor', 'd'], ['turbines', 'Turbines', 'd'],
  ['exhaustHeat', 'Exhaust heat', 't'], ['jetKE', 'Jet speed', 't'], ['thrust', 'Thrust power', 'u']
];
const run = s => TF.cycle({ BPR: s.BPR, FPR: s.FPR, OPR: s.OPR, T04: s.T04, M0: s.M0, ef: s.ef, ec: s.ec, et: s.et, pin: s.pin, pb: s.pb });
/* the eight ledger entries for the stage's engine scene (keys as in TF.cycle().pct) */
const barsOf = c => c && c.ok ? KEYS.map(([k, label, kind]) => ({ key: k, pct: c.pct[k], label, kind })) : null;
TF.b.t13 = { DEF, run, barsOf };

/* ---------- widget: follow the fuel's work ---------- */
function mountAudit(el, ctx) {
  el.classList.add('t13-w');
  const st = Object.assign({}, DEF);
  const g = B.stageGet(ctx); if (g && g.params) ['OPR', 'T04', 'BPR'].forEach(k => { if (typeof g.params[k] === 'number') st[k] = g.params[k]; });
  let c = run(st);
  const verdict = B.el('p', { class: 't13-verdict', 'aria-live': 'polite' }); el.appendChild(verdict);
  const lay = B.layout(el, 'stack');
  const cv = B.canvas(lay.fig, { height: w => w < 520 ? 8 * 34 + 16 : B.clamp(Math.round(w * 0.5), 280, 340), label: "Waterfall of where the fuel's work potential goes: destroyed in each component, thrown away in the exhaust, and used as thrust power.", draw });
  function draw(cx, w, h, th) {
    const ok = c.ok;
    cx.globalAlpha = ok ? 1 : 0.35;
    const vals = ok ? KEYS.map(k => c.pct[k[0]]) : KEYS.map(() => 0);
    const colOf = (k, kind) => kind === 'u' ? th.accent : kind === 'd' ? th.metal : k === 'exhaustHeat' ? B.ramp(820) : B.ramp(300);
    if (w < 520) {   // list form for phones: one row per entry, a bar to scale
      const labW = 118, valW = 58, bx = labW, bw = w - labW - valW - 6;
      KEYS.forEach(([k, lab, kind], i) => {
        const y = 4 + i * 34, v = vals[i];
        B.text(cx, th, lab, 0, y + 14, { color: kind === 'u' ? th.ink : th.ink2, weight: kind === 'u' ? 600 : 500 });
        cx.fillStyle = colOf(k, kind); cx.fillRect(bx, y + 4, Math.max(1, v / 45 * bw), 20);
        if (kind === 'd') B.hatch(cx, bx, y + 4, Math.max(1, v / 45 * bw), 20, B.alpha(th.ink, 0.3));
        B.text(cx, th, `${B.f(v, 1)}%`, w, y + 14, { align: 'right', mono: true, color: th.ink, weight: kind === 'u' ? 600 : 500 });
      });
      B.text(cx, th, w < 460 ? 'Hatched: destroyed · plain: thrown away' : 'Destroyed: inlet to turbines · Thrown away: exhaust', 0, h - 6, { color: th.ink3 });
      cx.globalAlpha = 1; return;
    }
    const l = 46, r = w - 6, t = 26, b = h - 58, n = KEYS.length + 1, bw = (r - l) / n, Y = v => b - v / 100 * (b - t);
    cx.strokeStyle = th.grid; [0, 25, 50, 75, 100].forEach(v => { cx.beginPath(); cx.moveTo(l, Y(v)); cx.lineTo(r, Y(v)); cx.stroke(); B.text(cx, th, `${v}`, l - 6, Y(v), { align: 'right', mono: true, color: th.ink3 }); });
    B.text(cx, th, '%', 6, t - 12, { color: th.ink3 });
    // fuel
    cx.fillStyle = th.ink; cx.fillRect(l + 4, Y(100), bw - 8, b - Y(100));
    B.text(cx, th, '100%', l + bw / 2, Y(100) - 10, { align: 'center', mono: true, weight: 600, color: th.ink });
    B.text(cx, th, 'Fuel', l + bw / 2, b + 14, { align: 'center', weight: 600, color: th.ink });
    let level = 100;
    KEYS.forEach(([k, lab, kind], i) => {
      const x = l + (i + 1) * bw + 4, v = vals[i], y0 = kind === 'u' ? Y(v) : Y(level), y1 = kind === 'u' ? b : Y(level - v);
      cx.strokeStyle = B.alpha(th.ink, 0.3); cx.beginPath(); cx.moveTo(x - 8, Y(level)); cx.lineTo(x, Y(level)); cx.stroke();
      cx.fillStyle = colOf(k, kind); cx.fillRect(x, y0, bw - 8, Math.max(1.5, y1 - y0));
      if (kind === 'd') B.hatch(cx, x, y0, bw - 8, Math.max(1.5, y1 - y0), B.alpha(th.ink, 0.3));
      B.text(cx, th, `${B.f(v, 1)}`, x + (bw - 8) / 2, Math.min(y0, y1) - 10, { align: 'center', mono: true, color: th.ink, weight: kind === 'u' ? 600 : 500 });
      const words = lab.split(' ');
      words.forEach((wd, j) => B.text(cx, th, wd, x + (bw - 8) / 2, b + 14 + j * 17, { align: 'center', color: kind === 'u' ? th.ink : th.ink2, weight: kind === 'u' ? 600 : 500 }));
      if (kind !== 'u') level -= v;
    });
    // group brackets
    const brk = (i0, i1, txt) => { const x0 = l + (i0 + 1) * bw + 4, x1 = l + (i1 + 2) * bw - 4, y = h - 12; cx.strokeStyle = B.alpha(th.ink, 0.35); cx.beginPath(); cx.moveTo(x0, y - 6); cx.lineTo(x0, y); cx.lineTo(x1, y); cx.lineTo(x1, y - 6); cx.stroke(); B.text(cx, th, txt, (x0 + x1) / 2, y, { align: 'center', color: th.ink3, halo: th.surface }); };
    brk(0, 4, 'Destroyed'); brk(5, 6, 'Thrown away');
    cx.globalAlpha = 1;
  }
  const cg = B.el('div', { class: 't13-grid' }); lay.side.appendChild(cg);
  const S = {};
  const sl = (parent, key, label, min, max, step, fmt) => { S[key] = B.ui.slider(parent, { label, min, max, step, value: st[key], fmt, onInput: v => { st[key] = v; upd(true); } }); };
  sl(cg, 'OPR', 'Pressure ratio', 10, 60, 1, v => B.f(v, 0));
  sl(cg, 'T04', 'Turbine temperature', 1200, 2000, 10, v => `${B.f(v, 0)} K`);
  sl(cg, 'BPR', 'Bypass ratio', 1, 14, 0.5, v => B.f(v, 1));
  sl(cg, 'FPR', 'Fan pressure ratio', 1.2, 1.9, 0.01, v => B.f(v, 2));
  const adv = B.el('div', { class: 't13-adv', 'data-lv': '4' }); lay.side.appendChild(adv);
  adv.appendChild(B.el('p', { class: 't13-h' }, 'Components and flight'));
  const pr = B.el('div', { class: 't13-pred' }); adv.appendChild(pr);
  const ag = B.el('div', { class: 't13-grid' }); adv.appendChild(ag);
  sl(ag, 'ef', 'Fan efficiency', 0.8, 1, 0.01, v => B.f(v, 2));
  sl(ag, 'ec', 'Compressor efficiency', 0.8, 1, 0.01, v => B.f(v, 2));
  sl(ag, 'et', 'Turbine efficiency', 0.8, 1, 0.01, v => B.f(v, 2));
  sl(ag, 'M0', 'Flight Mach number', 0.3, 0.9, 0.01, v => B.f(v, 2));
  const br = B.el('div', { class: 't13-btns' }); adv.appendChild(br);
  const bPerfect = B.ui.button(br, { label: 'Perfect components', kind: 'outline', onClick: () => { Object.assign(st, { ef: 1, ec: 1, et: 1, pin: 1, pb: 1 }); upd(true); } });
  bPerfect.hidden = true;
  B.ui.button(br, { label: 'Back to the course engine', kind: 'link', onClick: () => { Object.assign(st, DEF); upd(true); } });
  B.ui.predict(pr, {
    prompt: "Make every compressor and turbine perfect. Thrust power's share will go up by:",
    options: [{ t: 'about 4 points', ok: true, why: '39% to 43%. The destroyed work reappears as a faster jet. Now raise the bypass ratio and watch it turn into thrust.' }, { t: 'about 10 points', why: 'Much less. Press Perfect components and see where the saved work goes.' }, { t: 'about 20 points', why: 'The blades destroy only about 10% between them, and most of what they save leaves in the jet.' }],
    onReveal: () => { bPerfect.hidden = false; }
  });
  const ro = B.readouts(lay.side);
  const r = {
    o: B.ui.readout(ro, { label: 'Overall efficiency', unit: '%', big: true }), t: B.ui.readout(ro, { label: 'Thermal efficiency', unit: '%' }), p: B.ui.readout(ro, { label: 'Propulsive efficiency', unit: '%' }),
    f: B.ui.readout(ro, { label: 'Fuel per unit thrust', unit: 'mg/N·s' }), v9: B.ui.readout(ro, { label: 'Core jet speed', unit: 'm/s' }), v19: B.ui.readout(ro, { label: 'Bypass jet speed', unit: 'm/s' })
  };
  const note = B.liveNote(lay.side, 't13-note');
  let last = 0;
  function upd(toStage) {
    c = run(st);
    Object.keys(S).forEach(k => S[k].set(st[k], true));
    if (c.ok) {
      verdict.textContent = `${B.f(c.pct.thrust, 1)}% of the fuel's work reaches the aircraft.`;
      r.o.set(B.f(c.etaOverall * 100, 1)); r.t.set(B.f(c.etaThermal * 100, 1)); r.p.set(B.f(c.etaPropulsive * 100, 1));
      r.f.set(B.f(c.tsfc * 1e6, 1)); r.v9.set(B.f(c.V9, 0)); r.v19.set(B.f(c.V19, 0));
      const perfect = st.ef === 1 && st.ec === 1 && st.et === 1;
      note.set(perfect ? 'Perfect blades: the work they no longer destroy mostly leaves as a faster jet. Raise the bypass ratio to turn it into thrust.' : `Cold-air-standard model: about ${B.f(c.pct.combustor, 0)}% dies in the flame whatever the blades do. Real engines of this class turn about 35% to 40% of the fuel into thrust power.`);
    } else {
      verdict.textContent = 'This engine does not run.';
      ['o', 't', 'p', 'f', 'v9', 'v19'].forEach(k => r[k].set('–'));
      note.set('This turbine cannot drive this fan. Raise the turbine temperature or lower the bypass ratio.', 'warn');
    }
    cv.redraw();
    if (toStage) { const now = performance.now(); if (now - last > 40) { last = now; B.stageSet(ctx, { OPR: st.OPR, T04: st.T04, BPR: st.BPR, bars: barsOf(c) }); } }
  }
  const off = B.stageOn(ctx, () => {
    const gg = B.stageGet(ctx); if (!gg || !gg.params || gg.scene !== 'engine') return;
    let ch = false; ['OPR', 'T04', 'BPR'].forEach(k => { const v = gg.params[k]; if (typeof v === 'number' && Math.abs(v - st[k]) > 1e-6) { st[k] = v; ch = true; } });
    if (ch) upd(false);
  });
  upd(false);
  if (ctx.onTheme) ctx.onTheme(() => cv.redraw());
  return { unmount() { off(); cv.destroy(); }, resize() { cv.redraw(); } };
}

/* ---------- widget: what does a loss cost? ---------- */
function mountMeter(el, ctx) {
  el.classList.add('t13-w');
  const st = { loss: 0.04, m: 120, T0: 288.15 };
  const lay = B.layout(el, 'split');
  const cv = B.canvas(lay.fig, { height: w => B.clamp(Math.round(w * 0.5), 220, 280), label: 'Work potential destroyed, shown as family cars at full throttle.', draw: (c, w, h, th) => {
    const kW = st.T0 * st.m * -287 * Math.log(1 - st.loss) / 1000, cars = kW / 150;
    // headline
    const big = kW >= 1000 ? `${B.f(kW / 1000, kW >= 1e4 ? 0 : 1)} MW` : `${B.f(kW, 0)} kW`;
    B.text(c, th, big, 4, 22, { mono: true, weight: 600, size: 28, color: th.accentText });
    const bw = B.tw(c, th, big, { mono: true, weight: 600, size: 28 });
    B.text(c, th, w - bw > 250 ? 'of work potential, gone for good' : 'gone for good', bw + 12, 24, { color: th.ink2 });
    // the cars: icons shrink until they all fit
    const top = 50, bot = h - 30, aw = w - 8, ah = bot - top, n = Math.min(240, Math.ceil(cars - 1e-9));
    let W = 96; while (W > 14) { const per = Math.max(1, Math.floor(aw / (W * 1.12))), rows = Math.ceil(n / per); if (rows * W * 0.72 <= ah) break; W -= 2; }
    const per = Math.max(1, Math.floor(aw / (W * 1.12)));
    const car = (x, y, frac) => {
      c.save(); c.beginPath(); c.rect(x - 1, y - 2, W * frac + 1, W * 0.7); c.clip();
      c.fillStyle = th.accent; B.rr(c, x, y + W * 0.24, W, W * 0.26, W * 0.08); c.fill(); B.rr(c, x + W * 0.2, y + W * 0.04, W * 0.52, W * 0.26, W * 0.08); c.fill();
      c.fillStyle = B.alpha(th.surface, 0.8); B.rr(c, x + W * 0.27, y + W * 0.09, W * 0.17, W * 0.15, W * 0.03); c.fill(); B.rr(c, x + W * 0.48, y + W * 0.09, W * 0.17, W * 0.15, W * 0.03); c.fill();
      c.fillStyle = th.ink; c.beginPath(); c.arc(x + W * 0.24, y + W * 0.52, W * 0.1, 0, 7); c.arc(x + W * 0.76, y + W * 0.52, W * 0.1, 0, 7); c.fill();
      c.restore();
      if (frac < 1) { c.save(); c.setLineDash([3, 3]); c.strokeStyle = B.alpha(th.ink, 0.3); B.rr(c, x, y + W * 0.04, W, W * 0.6, W * 0.08); c.stroke(); c.restore(); }
    };
    if (cars < 0.05) B.text(c, th, 'less than a twentieth of one family car', 4, top + 14, { color: th.ink2 });
    else for (let i = 0; i < n; i++) car(4 + (i % per) * W * 1.12, top + Math.floor(i / per) * W * 0.72, Math.min(1, cars - i));
    const cap = cars > 240 ? `${B.f(cars, 0)} family cars (240 drawn)` : (w < 440 ? `${B.f(cars, 1)} family cars, 150 kW each` : `${B.f(cars, 1)} family cars at full throttle, about 150 kW each`);
    const rowsUsed = cars < 0.05 ? 1 : Math.ceil(n / per);
    B.text(c, th, cap, 4, Math.min(h - 10, top + rowsUsed * W * 0.72 + 16), { color: th.ink2 });
  } });
  const s1 = B.ui.slider(lay.side, { label: 'Total pressure lost', min: Math.log10(0.001), max: Math.log10(0.3), step: 0.01, value: Math.log10(st.loss), fmt: v => `${B.f(Math.pow(10, v) * 100, Math.pow(10, v) < 0.01 ? 2 : 1)}%`, onInput: v => { st.loss = Math.pow(10, v); upd(); } });
  const s2 = B.ui.slider(lay.side, { label: 'Mass flow', min: 1, max: 1500, step: 1, value: st.m, fmt: v => `${B.f(v, 0)} kg/s`, onInput: v => { st.m = v; upd(); } });
  const s3 = B.ui.slider(lay.side, { label: 'Ambient temperature', min: 216, max: 300, step: 0.5, value: st.T0, fmt: v => `${B.f(v, 0)} K`, onInput: v => { st.T0 = v; upd(); } });
  const pre = B.el('div', { class: 't13-btns' }); lay.side.appendChild(pre);
  [['Combustor, 4%, 120 kg/s', 0.04, 120, 288.15], ['Inlet, 1%, 1,200 kg/s', 0.01, 1200, 288.15], ['Shock at Mach 1.4 on a fifth of the fan flow', 1 - TF.gas.shock(1.4).p0, 240, 288.15]].forEach(([lab, l, m, T]) => B.ui.button(pre, { label: lab, kind: 'outline', onClick: () => { Object.assign(st, { loss: l, m, T0: T }); s1.set(Math.log10(l), true); s2.set(m, true); s3.set(T, true); upd(); } }));
  const ro = B.readouts(lay.side);
  const rs = B.ui.readout(ro, { label: 'Entropy made', unit: 'J/kg·K' }), rk = B.ui.readout(ro, { label: 'Work potential destroyed', unit: 'kW', big: true }), rc = B.ui.readout(ro, { label: 'Family cars at full throttle', unit: '', big: true });
  function upd() {
    const ds = -287 * Math.log(1 - st.loss), kW = st.T0 * st.m * ds / 1000;
    rs.set(B.f(ds, 2)); rk.set(B.f(kW, 0)); rc.set(B.f(kW / 150, 1)); cv.redraw();
  }
  upd();
  if (ctx.onTheme) ctx.onTheme(() => cv.redraw());
  return { unmount() { cv.destroy(); }, resize() { cv.redraw(); } };
}

/* ---------- copy ---------- */
const hook = html`<p class="hookline">Your salary lands. Rent, food, travel, a subscription you forgot about: by the end of the month you can say where every pound went.</p>
<p>A jet engine burns fuel worth 43 megajoules a kilogram, and only about a third of that pushes the aircraft. Where does the rest go? The first law cannot tell you. According to the first law, no energy was lost at all.</p>`;

const intuition = html`
<p>Energy is always conserved, so "energy loss" means nothing. Every joule of the fuel still exists after the flight, as very slightly warmer sky. What has been used up is the <strong>ability to do work</strong>. That ability has a name: <dfn data-term title="The most work you could get from something by letting it come into balance with its surroundings.">exergy</dfn>.</p>
<p>The exergy of anything is the most work you could possibly get from it by letting it come into balance with its surroundings. Hot, squeezed, fast-moving gas is rich in it. Lukewarm, slow gas at ambient pressure has almost none, even if it holds plenty of energy.</p>
<div class="like"><p>Tracking where your salary goes each month. Some buys what you wanted. Some is spent on things that turned out to be useless. Some you simply dropped in the street.</p></div>
<p>So the audit of an engine has three columns:</p>
<ol class="t13-list">
<li><strong>Destroyed inside.</strong> Wherever entropy is made (<a data-go="t2">t2</a>), exergy is destroyed, at the fixed exchange rate "ambient temperature times entropy made". Each component has its own bill.</li>
<li><strong>Thrown overboard.</strong> The exhaust leaves still hot, and still moving relative to the air. Both could have done work. Nobody collected it.</li>
<li><strong>Used.</strong> Thrust times flight speed: the work actually done on the aircraft.</li>
</ol>
<p>They add up to exactly 100% of the fuel's exergy, every time. That is what makes exergy the honest currency for comparing a leaky tip seal with a cool exhaust with a shock on the fan.</p>
<div data-predict="t13-p1"></div>
<div class="surprise"><p>The combustor releases 99.9% of the fuel's energy and loses only about 4% of the air's pressure. It is also, by a wide margin, the biggest destroyer in the engine: about a fifth of the fuel's work potential dies in the flame. That is about twice as much as the fan, compressor and turbines put together. Burning is the act of turning perfectly ordered chemical energy into the random jiggling of gas at a finite temperature, and that is irreversible however well you engineer it.</p>
<p>And the insight that follows: squeeze the air harder before burning and it enters the combustor hotter, so the heat is added at a higher average temperature and less is destroyed. <em>That</em> is the deep reason high pressure ratio makes an engine efficient.</p></div>
<p class="keyidea">You can only reduce three things: entropy made in the components, heat thrown out of the back, and speed left in the jet. Better blades fix the first. Higher pressure ratio fixes the second. A bigger, slower fan fixes the third.</p>`;

const LEDGER = [['Thrust power (useful)', 39, true], ['Destroyed in the combustor', 19], ['Thrown away as exhaust heat', 18], ['Thrown away as leftover jet speed', 14], ['Destroyed in the turbines', 4], ['Destroyed in the fan', 3], ['Destroyed in the compressor', 2], ['Destroyed in the inlet', 1]];
const ledgerRows = LEDGER.map(([t, v, u]) => '<tr' + (u ? ' class="t13-use"' : '') + '><td>' + (u ? '<strong>' + t + '</strong>' : t) + '</td><td><span class="t13-bar" style="width:' + (v * 2.2).toFixed(0) + 'px"></span></td><td><span class="num">about ' + v + '%</span></td></tr>').join('');

const engine = html`
<p>The audit of a modern high-bypass turbofan at cruise (Mach 0.8, 11 km; pressure ratio 40, turbine temperature 1,600 K, bypass ratio 10, fan pressure ratio 1.5; component efficiencies about 0.90; simple air-standard model).</p>
<div class="tscroll"><table class="t13-ledger"><thead><tr><th scope="col">Where the fuel's work potential went</th><th scope="col"><span class="sr">Bar</span></th><th scope="col">Share</th></tr></thead><tbody>` + ledgerRows + html`</tbody></table></div>
<p>The model is deliberately simple and a little generous: it treats the gas as cold air throughout and ignores cooling air, leakage and bleed. Real engines of this class turn about 35% to 40% of the fuel's energy into thrust power at cruise. The ranking of the entries is right, and it is the ranking that guides design.</p>
<ul class="t13-list">
<li>Give this model perfect components (every efficiency 1, no pressure losses) and thrust power rises only from 39% to 43%, while the speed left in the jet nearly doubles to 26%. Perfect blades do not help much unless the fan grows to use what they save.</li>
<li>Inside a blade row, designers do the same audit on a finer scale: so much entropy from the blade-surface boundary layers, so much from the wake mixing out, so much from tip leakage, so much from shocks. Denton's 1993 paper is that audit.</li>
</ul>`;

const maths = html`
<div class="step"><p class="before">The exergy of a flowing stream, per kilogram, relative to surroundings at \(T_0\), \(p_0\) and at rest.</p><div class="eq">\[ \psi = (h - h_0) - T_0\,(s - s_0) + \tfrac12 V^2 \]</div><p class="after">Enthalpy above ambient, minus the part that the second law says can never become work, plus kinetic energy (which is all work).</p></div>
<div class="step"><p class="before">Heat is worth less than work, by Carnot's factor (<a data-go="t2">t2</a>).</p><div class="eq">\[ \psi_Q = Q\left(1 - \frac{T_0}{T}\right) \]</div><p class="after">A megajoule of heat at 1,500 K with surroundings at 300 K holds 0.8 MJ of exergy. At 400 K it holds only 0.25 MJ.</p></div>
<div class="step"><p class="before">The exergy balance for any steady component.</p><div class="eq">\[ \begin{gathered} \sum \dot m\,\psi_\text{in} + \dot X_\text{fuel} = \sum \dot m\,\psi_\text{out} + \dot W + \dot X_\text{destroyed} \\ \dot X_\text{destroyed} = T_0\,\dot S_\text{gen} \ge 0 \end{gathered} \]</div><p class="after">Unlike energy, exergy is not conserved. The destroyed term is the Gouy-Stodola theorem from <a data-go="t2">t2</a>.</p></div>
<div class="step"><p class="before">For the combustor treated as heat added to air between \(T_{03}\) and \(T_{04}\), the fraction of the fuel's exergy destroyed by the heating itself is one minus the average Carnot factor.</p><div class="eq">\[ \frac{\dot X_\text{destroyed}}{\dot X_\text{fuel}} \approx \frac{T_0 \ln(T_{04}/T_{03})}{T_{04} - T_{03}} \]</div><p class="after">The only way to shrink it is to raise the temperatures at which the heat goes in.</p></div>
<div class="step"><p class="before">What the jet throws away, per kilogram, when it leaves at \(V_j\) from an aircraft flying at \(V_0\).</p><div class="eq">\[ \tfrac12\,(V_j - V_0)^2 \]</div><p class="after">The air behind the aircraft is left moving. That is the propulsive loss, and it is why bypass ratio keeps rising.</p></div>
<div class="step"><p class="before">For one blade row, loss is quoted as an entropy loss coefficient.</p><div class="eq">\[ \zeta = \frac{T_2\,\Delta s}{\tfrac12 V_2^2} \]</div><p class="after">Entropy made, scaled by the exit kinetic energy (for a compressor row the inlet value is used). Unlike a total-pressure loss coefficient, it means the same thing in a rotating row as in a stationary one.</p></div>
<div class="worked"><p class="worked-t">Worked example: the combustor's bill</p><p>Cruise, \(T_0 = 216.65\) K; air enters the combustor at 768.6 K and leaves at 1,600 K.</p>
<details><summary>Show the working</summary><div class="eq">\[ \frac{216.65 \times \ln(1600/768.6)}{1600 - 768.6} = \frac{216.65 \times 0.7333}{831.4} = 0.191 \]</div><p>The 4% pressure loss adds \(T_0 R \ln(1/0.96)/q = 0.3\%\).</p><p class="answer">19.4% of the fuel's exergy destroyed in the combustor</p></details></div>
<div class="worked"><p class="worked-t">Worked example: why pressure ratio pays</p><p>Same engine at pressure ratio 20: combustor inlet 623.7 K.</p>
<details><summary>Show the working</summary><div class="eq">\[ \frac{216.65 \times \ln(1600/623.7)}{976.3} = 0.209 \]</div><p class="answer">20.9% destroyed by heating, against 19.1% at pressure ratio 40</p><p>Thrust power falls from 39% to 35% of the fuel. Set the widget's pressure ratio to 20 and watch both bars move.</p></details></div>`;

const tryit = html`
<div data-widget="t13-audit"></div>
<div data-widget="t13-meter"></div>`;

const deeper = html`
<ul class="t13-list">
<li data-lv="4">The chemical exergy of jet fuel is about 4% to 7% above its lower heating value; rigorous audits use it, and treat the products' composition too.</li>
<li data-lv="4">Kinetic exergy depends on the frame you stand in. The audit above stands on the ground (still air), which is the frame in which thrust power is the product.</li>
<li data-lv="4">Not all thermal exergy is recoverable by a turbine. R. J. Miller's "mechanical work potential" separates the part a turbomachine can actually use, which changes how cooled-turbine losses are ranked.</li>
<li data-lv="5">Entropy-generation maps from CFD (<a data-go="t12">t12</a>, <a data-go="t14">t14</a>) show where in a passage the work is being destroyed; they are only as good as the turbulence model's dissipation. Whole-aircraft exergy accounting, including thermal management, is an active field.</li>
</ul>
<ul class="refs">
<li>T. J. Kotas, <i>The Exergy Method of Thermal Plant Analysis</i>, Butterworths, 1985. <span>The standard text on exergy audits of plant.</span></li>
<li>A. Bejan, <i>Advanced Engineering Thermodynamics</i>, Wiley, ch. 3, and <i>Entropy Generation Minimization</i>, CRC Press, 1996. <span>Exergy destruction as a design variable.</span></li>
<li>J. H. Horlock, <i>Advanced Gas Turbine Cycles</i>, Pergamon, 2003, ch. 2 and 3. <span>Cycles analysed with exergy, by one of the field's founders.</span></li>
<li>J. D. Denton, "Loss mechanisms in turbomachines", <i>ASME Journal of Turbomachinery</i> 115, 1993, 621-656. <span>The blade-row audit: where the entropy comes from.</span></li>
<li>R. J. Miller, "Mechanical work potential", ASME Turbo Expo, paper GT2013-95488, 2013. <span>Which part of the exergy a turbomachine can really use.</span></li>
<li>J. B. Young and J. H. Horlock, "Defining the efficiency of a cooled turbine", <i>ASME Journal of Turbomachinery</i> 128, 2006. <span>Why cooled-turbine efficiency is slippery.</span></li>
<li>D. Hayes, M. Lone, J. F. Whidborne, J. Camberos and E. Coetzee, "Adopting exergy analysis for use in aerospace", <i>Progress in Aerospace Sciences</i> 93, 2017, 73-94. <span>A survey of where the field is heading.</span></li>
</ul>`;

const c0 = TF.cycle ? TF.cycle({}) : null;
TF.registerConcept({
  id: 't13', chapter: 4, level: 4,
  title: 'Exergy & loss accounting', short: 'Exergy',
  oneLine: "Energy is never lost, but its ability to do work is: exergy is the honest ledger of where an engine's fuel goes.",
  analogy: 'Tracking where your salary goes each month: some buys what you wanted, some is wasted, some you dropped in the street.',
  everyday: { felt: 'Working out where your salary went this month', know: 'Money in equals money out, but not all of it bought something' },
  minutes: 45, prereqs: ['t2'], uses: ['c5', 'm7'],
  exercise: [{ file: '07-exergy-audit.ipynb', title: 'Exergy audit: the loss waterfall, then with variable properties', minutes: 75 }],
  stage: {
    scene: 'engine', pose: 'engine',
    params: { focus: 'all', flow: true, stations: true, OPR: 40, T04: 1600, BPR: 10, bars: barsOf(c0) },
    controls: [
      { key: 'OPR', label: 'Pressure ratio', min: 10, max: 60, step: 1, value: 40, fmt: v => Math.round(v) + '', get: p => p.OPR || 40, map: v => { const p = (TF.stage && TF.stage.get().params) || {}; const s = Object.assign({}, DEF, { T04: p.T04 || 1600, BPR: p.BPR || 10, OPR: v }); return { OPR: v, bars: barsOf(run(s)) }; } },
      { key: 'T04', label: 'Turbine temperature', min: 1200, max: 2000, step: 10, value: 1600, fmt: v => Math.round(v) + ' K', get: p => p.T04 || 1600, map: v => { const p = (TF.stage && TF.stage.get().params) || {}; const s = Object.assign({}, DEF, { OPR: p.OPR || 40, BPR: p.BPR || 10, T04: v }); return { T04: v, bars: barsOf(run(s)) }; } },
      { key: 'BPR', label: 'Bypass ratio', min: 1, max: 14, step: 0.5, value: 10, fmt: v => v.toFixed(1), get: p => p.BPR || 10, map: v => { const p = (TF.stage && TF.stage.get().params) || {}; const s = Object.assign({}, DEF, { OPR: p.OPR || 40, T04: p.T04 || 1600, BPR: v }); return { BPR: v, bars: barsOf(run(s)) }; } }
    ]
  },
  beats: {
    hook: { params: { bars: null }, labels: [{ x: 0.55, y: 1.3, ay: 0.9, ly: 2.4, text: '100% fuel' }] },
    engine: { params: { focus: 'combustor' } },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: { hook, intuition, engine, maths, tryit, deeper },
  predicts: {
    't13-p1': {
      prompt: "Which single component destroys the most of the fuel's ability to do work?",
      options: [
        { t: 'The compressor: it takes the most power', common: true, why: 'It handles enormous power, but it is about 90% efficient at it.' },
        { t: 'The turbine: it is the hottest moving part', why: 'Also very efficient.' },
        { t: 'The combustor', ok: true, why: 'And by a wide margin, even though it loses almost no energy and only 4% of the pressure.' },
        { t: 'The fan', why: 'It destroys a few per cent.' }
      ],
      reveal: html`<p>Follow every per cent in <a data-go="t13/tryit">Try it</a>.</p>`,
      gate: 't13-audit'
    }
  },
  quiz: [
    { q: 'After a flight, where is the energy from the fuel that was burnt?', lv: 2,
      options: [
        { t: 'It has been used up', why: 'Energy is never used up.' },
        { t: 'All of it still exists, mostly as very slightly warmer air', ok: true, why: 'What was used up was its ability to do work.' },
        { t: 'Stored in the engine', why: 'The engine ends the flight as it began.' }
      ] },
    { q: '1,000 kJ of heat is available at 1,500 K. The surroundings are at 300 K. How much work could a perfect engine get from it, in kJ?', lv: 3,
      numeric: { answer: 800, tol: 8, unit: 'kJ' }, why: '1000 × (1 − 300/1500) = 800 kJ.' },
    { q: 'Which component of a turbofan destroys the most exergy?', lv: 4,
      options: [
        { t: 'The compressor', why: 'About 2%.' },
        { t: 'The combustor', ok: true, why: 'About 19%: the flame itself.' },
        { t: 'The turbines', why: 'About 4%.' },
        { t: 'The nozzle', why: 'Nearly none inside it; the waste is in what leaves it.' }
      ] },
    { q: 'Raising the overall pressure ratio reduces the exergy destroyed in the combustor because:', lv: 4,
      options: [
        { t: 'less fuel is burnt', why: 'A result, not the reason.' },
        { t: 'the heat is added to air that is already hotter, so at a higher average temperature', ok: true, why: 'Smaller temperature gap between flame and air, less entropy made per joule.' },
        { t: 'the combustor loses less pressure', why: 'The pressure loss is a small part of the bill.' }
      ] },
    { q: 'A jet leaves at 400 m/s from an aircraft flying at 250 m/s. How much kinetic energy per kilogram of jet is left behind in the air, in kJ?', lv: 4,
      numeric: { answer: 11.25, tol: 0.225, unit: 'kJ' }, why: '½ × (400 − 250)² = 11,250 J = 11.25 kJ.' }
  ],
  widgets: {
    't13-audit': {
      title: "Follow the fuel's work", lv: 4,
      notice: ['The combustor bar barely moves whatever you do to component efficiencies.', 'Pressure ratio shrinks exhaust heat.', 'Bypass ratio shrinks leftover jet speed.', 'Turbine temperature on its own makes the jet faster and can lower the thrust share.'],
      mount: mountAudit
    },
    't13-meter': {
      title: 'What does a loss cost?', lv: 4,
      notice: ['A 1% loss sounds small. On 1,200 kg/s it is about a megawatt of work potential, gone for good.', 'The same loss costs less on a cold day: the exchange rate is ambient temperature times entropy.'],
      mount: mountMeter
    }
  },
  selfTest() {
    const c = TF.cycle({}), p = TF.cycle({ OPR: 20 }), q = TF.cycle({ ef: 1, ec: 1, et: 1, pin: 1, pb: 1 });
    return [
      { name: 't13 sum 100', got: c.sum, want: 100, tol: 1e-8 },
      { name: 't13 combustor', got: c.pct.combustor, want: 19.4, tol: 0.003 }, { name: 't13 thrust', got: c.pct.thrust, want: 39.3, tol: 0.0015 },
      { name: 't13 exhaust heat', got: c.pct.exhaustHeat, want: 17.7, tol: 0.003 }, { name: 't13 jet KE', got: c.pct.jetKE, want: 13.6, tol: 0.004 },
      { name: 't13 OPR 20 combustor', got: p.pct.combustor, want: 21.2, tol: 0.003 }, { name: 't13 OPR 20 thrust', got: p.pct.thrust, want: 35.4, tol: 0.0015 },
      { name: 't13 perfect thrust', got: q.pct.thrust, want: 43.0, tol: 0.0015 }, { name: 't13 perfect jet', got: q.pct.jetKE, want: 26.1, tol: 0.003 },
      { name: 't13 perfect exhaust', got: q.pct.exhaustHeat, want: 11.0, tol: 0.006 }, { name: 't13 perfect combustor', got: q.pct.combustor, want: 19.9, tol: 0.003 },
      { name: 't13 meter combustor kW', got: 288.15 * 120 * -287 * Math.log(0.96) / 1000, want: 405, tol: 3e-3 }
    ];
  }
});
