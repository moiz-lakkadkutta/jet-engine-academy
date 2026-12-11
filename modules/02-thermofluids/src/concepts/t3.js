/* t3 · Ideal gas & gas properties  (Builder B)  · spec 7.4 */
const html = TF.html || String.raw;
const B = TF.B;
const AIR = () => TF.nasa.AIR;
const SPECIES = [['N2', 'N₂'], ['O2', 'O₂'], ['AR', 'Argon'], ['CO2', 'CO₂'], ['H2O', 'H₂O']];
const THETA = { N2: 3390, O2: 2270 };
/* property of a mixture X at T: 'cp' | 'g' | 'a' */
const prop = (X, T, k) => { const m = TF.nasa.mix(X, T); return k === 'cp' ? m.cp : k === 'g' ? m.gamma : Math.sqrt(m.gamma * m.R * T); };

/* ---------- widget: how hard is it to heat? ---------- */
function mountCp(el, ctx) {
  el.classList.add('t3-w');
  const st = { k: 'cp', on: {}, phi: 0, A: 288, B: 1700 };
  const lay = B.layout(el, 'split');
  const series = () => {
    const out = [{ id: 'air', X: AIR(), lab: 'dry air', main: true }];
    SPECIES.forEach(([id, lab]) => { if (st.on[id]) out.push({ id, X: { [id]: 1 }, lab }); });
    if (st.phi > 0.005) out.push({ id: 'burnt', X: TF.nasa.products(st.phi).X, lab: `burnt gas φ ${B.f(st.phi, 2)}` });
    return out;
  };
  const school = (T, k) => k === 'cp' ? 1005 : k === 'g' ? 1.4 : Math.sqrt(1.4 * 287 * T);
  const yRange = () => {
    let lo = 1e9, hi = -1e9;
    series().forEach(s => { for (let T = 200; T <= 2500; T += 50) { const v = prop(s.X, T, st.k); lo = Math.min(lo, v); hi = Math.max(hi, v); } });
    if (st.k === 'cp') { lo = Math.min(lo, 1000); hi = Math.max(hi, 1300); const s = hi - lo > 1200 ? 500 : 100; return [Math.floor((lo - 20) / s) * s, Math.ceil((hi + 20) / s) * s]; }
    if (st.k === 'g') { lo = Math.min(lo, 1.25); hi = Math.max(hi, 1.42); return [Math.floor(lo * 20) / 20, Math.ceil(hi * 20) / 20]; }
    lo = Math.min(lo, 250); hi = Math.max(hi, 900); return [Math.floor(lo / 100) * 100, Math.ceil(hi / 100) * 100];
  };
  const yLab = { cp: 'cp (J/kg·K)', g: 'γ = cp / cv', a: 'speed of sound (m/s)' };
  const chart = B.chart(lay.fig, {
    height: w => B.clamp(Math.round(w * 0.78), 300, 420), label: 'Specific heat of air and its gases against temperature, from the NASA polynomials.',
    x: { min: 200, max: 2500, label: 'temperature (K)', fmt: v => B.f(v, 0) },
    y: { min: 900, max: 1400, label: yLab.cp, fmt: v => st.k === 'g' ? B.f(v, 2) : B.f(v, 0) },
    pad: w => ({ l: 64, r: w < 420 ? 64 : 92, t: 14, b: 44 }),
    under: (c, a, th) => {
      // shaded gap between air and the school value
      c.beginPath();
      for (let T = 200; T <= 2500; T += 25) c.lineTo(a.X(T), a.Y(prop(AIR(), T, st.k)));
      for (let T = 2500; T >= 200; T -= 25) c.lineTo(a.X(T), a.Y(school(T, st.k)));
      c.closePath(); c.fillStyle = B.alpha(th.accent, th.dark ? 0.1 : 0.08); c.fill();
      c.save(); c.setLineDash([7, 6]); c.strokeStyle = B.alpha(th.ink, 0.55); c.lineWidth = 1.5; c.beginPath(); for (let T = 200; T <= 2500; T += 25) c.lineTo(a.X(T), a.Y(school(T, st.k))); c.stroke(); c.restore();
      // A-B band
      c.fillStyle = B.alpha(th.accent, 0.06); c.fillRect(a.X(Math.min(st.A, st.B)), a.box.t, Math.abs(a.X(st.B) - a.X(st.A)), a.box.b - a.box.t);
      [st.A, st.B].forEach(T => { c.strokeStyle = th.accent; c.lineWidth = 1.5; c.beginPath(); c.moveTo(a.X(T), a.box.t); c.lineTo(a.X(T), a.box.b); c.stroke(); });
      series().forEach(s => {
        const pts = []; for (let T = 200; T <= 2500; T += 20) pts.push([a.X(T), a.Y(prop(s.X, T, st.k)), T]);
        if (s.main) { B.rampPath(c, pts, 4, th.dark ? null : B.alpha(th.ink, 0.25)); return; }
        c.save(); c.lineWidth = 2; c.strokeStyle = s.id === 'burnt' ? th.hot : s.id === 'CO2' || s.id === 'H2O' ? B.alpha(th.hot, 0.75) : th.metal;
        c.setLineDash(s.id === 'AR' ? [2, 4] : s.id === 'O2' ? [8, 4] : s.id === 'H2O' ? [10, 4, 2, 4] : []);
        c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore();
      });
    },
    over: (c, a, th) => {
      // direct labels at the right ends, nudged apart
      const labs = series().map(s => ({ y: a.Y(prop(s.X, 2500, st.k)), t: s.lab, col: s.main ? th.ink : s.id === 'burnt' ? th.hot : th.ink2 }));
      labs.push({ y: a.Y(school(2500, st.k)), t: 'school value', col: th.ink3 });
      labs.sort((p, q) => p.y - q.y); for (let i = 1; i < labs.length; i++) if (labs[i].y - labs[i - 1].y < 17) labs[i].y = labs[i - 1].y + 17;
      const narrow = a.w < 420;
      labs.forEach(l => { const t = narrow ? l.t.replace('burnt gas ', '').replace('school value', 'school') : l.t; B.text(c, th, t, a.box.r + 4, B.clamp(l.y, a.box.t + 6, a.box.b - 4), { color: l.col, weight: 600 }); });
      B.text(c, th, 'A', a.X(st.A), a.box.t + 9, { align: 'center', weight: 600, color: th.accentText, halo: B.alpha(th.surface, 0.9) });
      B.text(c, th, 'B', a.X(st.B), a.box.t + 9, { align: 'center', weight: 600, color: th.accentText, halo: B.alpha(th.surface, 0.9) });
    },
    handles: ['A', 'B'].map(k => ({
      label: `Temperature marker ${k}: drag sideways`, get: () => [st[k], prop(AIR(), st[k], st.k)], step: [10, 0],
      set: T => { st[k] = Math.round(B.clamp(T, 200, 2500)); upd(); }, text: () => `${B.f(st[k], 0)} kelvin`
    }))
  });
  B.ui.segmented(lay.side, { label: 'Show', options: [['cp', 'cp'], ['g', 'γ'], ['a', 'Speed of sound']], value: 'cp', onChange: v => { st.k = v; upd(); } });
  const chips = B.el('div', { class: 't3-chips', role: 'group', 'aria-label': 'Add gases' }); lay.side.appendChild(chips);
  SPECIES.forEach(([id, lab]) => B.ui.toggle(chips, { label: lab, value: false, onChange: v => { st.on[id] = v; upd(); } }));
  B.ui.slider(lay.side, { label: 'Burnt gas', min: 0, max: 1, step: 0.01, value: 0, fmt: v => v < 0.005 ? 'off (air)' : `equivalence ratio ${B.f(v, 2)}`, onInput: v => { st.phi = v; upd(); } });
  const ro = B.readouts(lay.side);
  const r = {
    cp: B.ui.readout(ro, { label: 'cp of air at B', unit: 'J/kg·K', big: true }), cv: B.ui.readout(ro, { label: 'cv at B', unit: 'J/kg·K' }),
    g: B.ui.readout(ro, { label: 'γ at B', unit: '' }), a: B.ui.readout(ro, { label: 'Speed of sound at B', unit: 'm/s' }),
    dh: B.ui.readout(ro, { label: 'Energy to heat 1 kg, A to B', unit: 'kJ', big: true }), ds: B.ui.readout(ro, { label: 'Same, with the school value', unit: 'kJ' })
  };
  const verdict = B.liveNote(lay.side, 't3-verdict');
  function upd() {
    const [lo, hi] = yRange(); chart.o.y.min = lo; chart.o.y.max = hi; chart.o.y.label = yLab[st.k];
    const m = TF.nasa.mix(AIR(), st.B);
    r.cp.set(B.f(m.cp, 0)); r.cv.set(B.f(m.cp - m.R, 0)); r.g.set(B.f(m.gamma, 3)); r.a.set(B.f(Math.sqrt(m.gamma * m.R * st.B), 0));
    const lo2 = Math.min(st.A, st.B), hi2 = Math.max(st.A, st.B), dh = TF.nasa.dh(AIR(), lo2, hi2) / 1000, dsch = 1005 * (hi2 - lo2) / 1000;
    r.dh.set(B.f(dh, 0)); r.ds.set(B.f(dsch, 0));
    const err = dh > 1 ? 100 * (dh - dsch) / dh : 0;
    verdict.set(hi2 - lo2 < 5 ? '' : Math.abs(err) < 1.5 ? `School value ${B.f(Math.abs(err), 1)}% ${err >= 0 ? 'low' : 'high'}: fine for weather and wings.` : `School value ${B.f(Math.abs(err), 1)}% ${err >= 0 ? 'low' : 'high'}. That is fuel you would forget to burn.`, Math.abs(err) >= 1.5 ? 'warn' : null);
    chart.redraw();
  }
  upd();
  if (ctx.onTheme) ctx.onTheme(() => chart.redraw());
  return { unmount() { chart.destroy(); }, resize() { chart.redraw(); } };
}

/* ---------- widget: fly, tumble, ring ---------- */
function mountModes(el, ctx) {
  el.classList.add('t3-w');
  const rm = B.rm(ctx);
  const st = { T: 300, gas: 'N2', t: 0 };
  const lay = B.layout(el, 'split');
  const parts = () => {
    if (st.gas === 'AR') return [1.5, 0, 0];
    return [1.5, 1, TF.b.vib(THETA[st.gas], st.T)];
  };
  const nasaCv = T => { const X = { [st.gas]: 1 }, m = TF.nasa.mix(X, Math.max(200, T)); return (m.cp - m.R) / m.R; };
  const cv = B.canvas(lay.fig, { height: w => B.clamp(Math.round(w * 0.78), 300, 400), label: 'One gas molecule drawn large, with three jars showing how its energy is stored.', draw });
  function draw(c, w, h, th) {
    const [f, r, v] = parts(), mid = Math.min(w * 0.42, 220), cy = 92;
    // molecule
    const t = st.t, dx = Math.sin(t * 1.3) * 18, ang = st.gas === 'AR' ? 0 : t * 1.7, amp = 14 * v, bond = 34 + amp * Math.sin(t * 22);
    const cx = mid / 2 + dx;
    c.fillStyle = B.ramp(st.T);
    if (st.gas === 'AR') { c.beginPath(); c.arc(cx, cy, 22, 0, 2 * Math.PI); c.fill(); }
    else {
      const ux = Math.cos(ang) * bond / 2, uy = Math.sin(ang) * bond / 2;
      c.strokeStyle = th.metal; c.lineWidth = 3; c.beginPath();
      const n = 10; for (let i = 0; i <= n; i++) { const u = i / n, px = cx - ux + 2 * ux * u, py = cy - uy + 2 * uy * u, z = (i % 2 ? 6 : -6) * (i > 0 && i < n ? 1 : 0); c.lineTo(px - Math.sin(ang) * z, py + Math.cos(ang) * z); } c.stroke();
      [[-1], [1]].forEach(([sg]) => { c.beginPath(); c.arc(cx + sg * ux, cy + sg * uy, 17, 0, 2 * Math.PI); c.fill(); });
    }
    B.text(c, th, st.gas === 'AR' ? (mid < 200 ? 'one atom' : 'one atom: it can only fly') : (mid < 200 ? 'two atoms' : 'two atoms on a spring'), mid / 2, 172, { align: 'center', color: th.ink2 });
    // jars
    const jx = mid + 8, jw = Math.min(64, (w - jx - 10) / 3 - 10), jH = 130, jy = 34;
    [['Flying', '3/2', f], ['Tumbling', '1', r], ['Ringing', '0 to 1', v]].forEach(([lab, cap, val], i) => {
      const x = jx + i * (jw + 12);
      c.strokeStyle = B.alpha(th.ink, 0.45); c.lineWidth = 1.5; B.rr(c, x, jy, jw, jH, 8); c.stroke();
      const fr = val / 1.5; c.fillStyle = i === 2 ? B.ramp(st.T) : B.alpha(th.cold, 0.75); B.rr(c, x + 3, jy + jH - 3 - fr * (jH - 6), jw - 6, Math.max(0, fr * (jH - 6)), 5); if (fr > 0.01) c.fill();
      B.text(c, th, lab, x + jw / 2, jy + jH + 16, { align: 'center', color: th.ink2 });
      B.text(c, th, i === 2 ? B.f(val, 2) : cap, x + jw / 2, jy + jH + 36, { align: 'center', mono: true, color: th.ink });
    });
    // inset: model vs NASA cv/R
    const ix = 14, iy = 214, iw = w - 28, ih = h - iy - 34;
    if (ih > 50) {
      const X = T => ix + (T - 100) / 2900 * iw, lo = st.gas === 'AR' ? 1.3 : 2.3, hi = st.gas === 'AR' ? 1.7 : 3.7, Y = q => iy + ih - (q - lo) / (hi - lo) * ih;
      c.strokeStyle = B.alpha(th.ink, 0.3); c.lineWidth = 1; c.strokeRect(ix + 0.5, iy + 0.5, iw, ih);
      c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip();
      c.strokeStyle = th.ink; c.lineWidth = 2; c.beginPath(); for (let T = 100; T <= 3000; T += 25) { const p = st.gas === 'AR' ? 1.5 : 2.5 + TF.b.vib(THETA[st.gas], T); c.lineTo(X(T), Y(p)); } c.stroke();
      c.setLineDash([6, 5]); c.strokeStyle = th.accent; c.beginPath(); for (let T = 200; T <= 3000; T += 25) c.lineTo(X(T), Y(nasaCv(T))); c.stroke(); c.setLineDash([]);
      const m = f + r + v; c.fillStyle = th.ink; c.beginPath(); c.arc(X(st.T), Y(m), 5, 0, 2 * Math.PI); c.fill();
      if (st.T >= 200) { c.fillStyle = th.accent; c.beginPath(); c.arc(X(st.T), Y(nasaCv(st.T)), 4, 0, 2 * Math.PI); c.fill(); }
      c.restore();
      B.text(c, th, 'cv/R: model (line) and NASA (dashed)', ix + 6, iy + 12, { color: th.ink2 });
      B.text(c, th, '100 K', ix, iy + ih + 14, { color: th.ink3, mono: true }); B.text(c, th, '3,000 K', ix + iw, iy + ih + 14, { color: th.ink3, mono: true, align: 'right' });
    }
  }
  B.ui.segmented(lay.side, { label: 'Gas', options: [['N2', 'N₂'], ['O2', 'O₂'], ['AR', 'Argon']], value: 'N2', onChange: v => { st.gas = v; upd(); } });
  B.ui.slider(lay.side, { label: 'Temperature', min: 100, max: 3000, step: 10, value: st.T, fmt: v => `${B.f(v, 0)} K`, onInput: v => { st.T = v; upd(); } });
  const ro = B.readouts(lay.side);
  const rT = B.ui.readout(ro, { label: 'cv / R, total', unit: '', big: true }), rG = B.ui.readout(ro, { label: 'γ = (cv + R) / cv', unit: '', big: true }), rN = B.ui.readout(ro, { label: 'NASA fit says', unit: '' });
  let stop = null, until = 0;
  function wiggle() {
    if (rm) { cv.redraw(); return; }
    until = st.t + 3.5;
    if (!stop) stop = B.run(ctx, dt => { st.t += dt || 1 / 60; cv.redraw(); if (st.t > until) { stop = null; return false; } return true; });
  }
  function upd() {
    const [f, r, v] = parts(), tot = f + r + v;
    rT.set(B.f(tot, 3)); rG.set(B.f((tot + 1) / tot, 3));
    rN.set(st.T >= 200 ? `${B.f(nasaCv(st.T), 3)} (${B.f(Math.abs(tot / nasaCv(st.T) - 1) * 100, 1)}% apart)` : 'below its range');
    cv.redraw(); wiggle();
  }
  upd();
  if (ctx.onTheme) ctx.onTheme(() => cv.redraw());
  return { unmount() { if (stop) stop(); cv.destroy(); }, resize() { cv.redraw(); } };
}

/* ---------- copy ---------- */
const hook = html`<p class="hookline">A football pumped up in a warm house goes soft on a frosty pitch.</p>
<p>No air escaped. The molecules inside are simply hitting the skin less hard.</p>`;

const intuition = html`
<p>A gas is a crowd of molecules flying about and bouncing off everything. Pressure is the drumming of those bounces. Two things make the drumming stronger: more molecules in the space (density), and faster molecules (temperature). That is the whole <dfn data-term title="p = ρRT: pressure is density times a constant times absolute temperature.">ideal gas law</dfn>: <strong>pressure = density × a constant × temperature</strong>. For air the constant, R, is 287 J/kg·K.</p>
<div class="like"><p>Air is a springy crowd of molecules. Push it into a smaller room and it pushes back. And how springy it is changes as it heats up.</p></div>
<p>That last part is the subtle one. To warm a kilogram of air by one degree at constant pressure takes about 1,005 joules. (Water needs four times as much, which is why a pan takes so long to boil.) That number, \(c_p\), the <dfn data-term title="The energy needed to warm 1 kg by one degree at constant pressure.">specific heat</dfn>, measures how many ways the molecules have to store energy. Cold nitrogen and oxygen molecules can fly (three directions) and tumble (two axes). Heat them past about 600 K and a third way opens up: the two atoms start to vibrate against each other like balls on a spring. More storage means more joules per degree.</p>
<div data-widget="t3-modes"></div>
<div data-predict="t3-p1"></div>
<div class="surprise"><p>Hot air is harder to heat than cold air. At turbine temperature a kilogram of air needs 22% more energy per degree than at the inlet, because its molecules have started to ring. Use the school value all the way from 15 °C to 1,700 K and you will come up 11% short on the fuel.</p>
<p>And one more: the speed of sound depends on temperature and nothing else (for a given gas). It is 340 m/s at sea level, 295 m/s at cruise altitude, and about 800 m/s in the gas entering the turbine. Mach 1 at the turbine is about two and a half times as fast as Mach 1 at the fan.</p></div>
<p class="keyidea">Pressure is molecules drumming on the walls; \(c_p\) counts the ways they can hold energy, and that count grows as they heat up.</p>`;

const engine = html`
<div class="tscroll"><table class="t-cards t3-table">
<thead><tr><th>Where (take-off)</th><th>Temperature</th><th>\(c_p\) J/kg·K</th><th>\(\gamma\)</th><th>Speed of sound</th></tr></thead>
<tbody>
<tr><td>Inlet air</td><td data-label="Temperature"><span class="num">288 K</span></td><td data-label="cₚ, J/kg·K"><span class="num">1,002</span></td><td data-label="γ"><span class="num">1.40</span></td><td data-label="Speed of sound"><span class="num">340 m/s</span></td></tr>
<tr><td>Compressor exit air</td><td data-label="Temperature"><span class="num">about 873 K</span></td><td data-label="cₚ, J/kg·K"><span class="num">1,115</span></td><td data-label="γ"><span class="num">1.35</span></td><td data-label="Speed of sound"><span class="num">580 m/s</span></td></tr>
<tr><td>Combustor exit gas</td><td data-label="Temperature"><span class="num">about 1,873 K</span></td><td data-label="cₚ, J/kg·K"><span class="num">1,310</span></td><td data-label="γ"><span class="num">1.28</span></td><td data-label="Speed of sound"><span class="num">830 m/s</span></td></tr>
<tr><td>Turbine exit gas</td><td data-label="Temperature"><span class="num">about 920 K</span></td><td data-label="cₚ, J/kg·K"><span class="num">1,175</span></td><td data-label="γ"><span class="num">1.32</span></td><td data-label="Speed of sound"><span class="num">590 m/s</span></td></tr>
</tbody></table></div>
<ul class="t3-list">
<li>Burnt gas is still mostly air: at this fuel flow it is about 5.5% CO₂ and 5.3% water vapour by volume. Those three-atom molecules have even more ways to store energy, so \(c_p\) goes up a few per cent more. The gas constant R hardly moves (287.0 against 287.1).</li>
<li>The classic hand-calculation shortcut is two gases: "cold" air with \(\gamma = 1.40\), \(c_p = 1005\); "hot" gas with \(\gamma = 1.333\), \(c_p = 1148\). It is good to a few per cent. Performance codes use the polynomials you are about to meet.</li>
</ul>`;

const maths = html`
<div class="step"><p class="before">The ideal gas law, in the form engineers use.</p><div class="eq">\[ \begin{gathered} p = \rho R T \\ R = \frac{R_u}{W} = \frac{8.314}{0.02896} = 287\ \text{J/kg·K} \end{gathered} \]</div><p class="after">\(R_u\) is universal; dividing by the molar mass W makes it per kilogram of air.</p></div>
<div class="step"><p class="before">Two specific heats and their ratio.</p><div class="eq">\[ \begin{gathered} c_p - c_v = R \\ \gamma = \frac{c_p}{c_v} \\ c_p = \frac{\gamma R}{\gamma - 1} \end{gathered} \]</div><p class="after">\(\gamma\) is the springiness. It sets how much temperature you get for a given squeeze, and the speed of sound \(a = \sqrt{\gamma R T}\).</p></div>
<div class="step"><p class="before">Real \(c_p\) varies with temperature. NASA fits it, for each gas, with a polynomial.</p><div class="eq">\[ \frac{c_p}{R} = a_1 + a_2 T + a_3 T^2 + a_4 T^3 + a_5 T^4 \]</div><p class="after">Five numbers per gas per temperature range (one set below 1,000 K, one above). Two more, \(a_6\) and \(a_7\), give enthalpy and entropy by integrating: \( h/RT = a_1 + a_2 T/2 + a_3 T^2/3 + a_4 T^3/4 + a_5 T^4/5 + a_6/T \).</p></div>
<div class="step"><p class="before">A mixture's \(c_p\) is the mole-weighted sum, turned back into per-kilogram.</p><div class="eq">\[ c_{p,\text{mix}} = \frac{\sum_i X_i\, \bar c_{p,i}}{\sum_i X_i W_i} \]</div><p class="after">Air is 78.08% N₂, 20.95% O₂ and 0.97% argon by mole. Burnt gas swaps some O₂ for CO₂ and H₂O.</p></div>
<div class="step" data-lv="3"><p class="before">Where the curve comes from: each way of storing energy holds \(\tfrac12 R\) per mole, and vibration switches on gradually.</p><div class="eq">\[ \begin{gathered} \frac{c_v}{R} = \frac32 + 1 + \frac{(\theta/T)^2 e^{\theta/T}}{\left(e^{\theta/T} - 1\right)^2} \\ \theta_{N_2} = 3{,}390\ \text{K} \\ \theta_{O_2} = 2{,}270\ \text{K} \end{gathered} \]</div><p class="after">Flying, tumbling, ringing. At room temperature the last term is nearly zero; by 1,700 K it is 0.7 for nitrogen. This simple model lands within 2% of the NASA fit.</p></div>
<div class="worked"><p class="worked-t">Worked example: the fuel you would miss</p><p>Heat 1 kg of air from 288.15 K to 1,700 K.</p>
<details><summary>Show the working</summary><p>With constant \(c_p = 1005\): \(1005 \times 1411.85 = 1{,}419\) kJ. Integrating the NASA polynomial for air: 1,591 kJ (a mean \(c_p\) of 1,127).</p><p class="answer">the constant value is 10.8% low</p></details></div>
<div class="worked"><p class="worked-t">Worked example: the exhaust temperature you would get wrong</p><p>Gas at 1,700 K expands ideally through a pressure ratio of 4.</p>
<details><summary>Show the working</summary><p>With \(\gamma = 1.40\): \(T = 1700 \times 4^{-0.2857} = 1{,}144\) K. With \(\gamma = 1.30\): \(1700 \times 4^{-0.2308} = 1{,}235\) K.</p><p class="answer">90 K apart</p><p>The work is less sensitive, because the hot gas's higher \(c_p\) nearly cancels its smaller temperature drop (558 kJ/kg with the cold-air pair \(\gamma = 1.40\), \(c_p = 1005\); 578 kJ/kg with \(\gamma = 1.30\), \(c_p = 1244\)). But a 90 K error in turbine exit temperature is the difference between a healthy engine and a scrapped one.</p></details></div>`;

const tryit = html`<p>Drag the two orange handles to any pair of temperatures and read the heat it really takes, against the school value. Then switch on the other gases, or burn some fuel, and see why hot exhaust is harder still to heat.</p>
<div data-widget="t3-cp"></div>`;

const deeper = html`
<ul class="t3-list">
<li data-lv="3">How ideal is the ideal gas? At compressor exit (about 40 bar, 900 K) the compressibility factor of air is within about 1% of one. The ideal gas law is not the weak link; constant \(c_p\) is.</li>
<li data-lv="3">Humid air: water vapour raises R by about 0.6% per 1% of water by mass. Test-bed results are corrected for it.</li>
<li data-lv="4">Above about 2,000 K the products begin to dissociate (CO₂ into CO and O₂, H₂O into OH and H₂), which soaks up more energy; equilibrium codes such as Cantera or NASA CEA handle it (module 06). "Frozen" and "equilibrium" values of \(\gamma\) then differ, and so do nozzle predictions.</li>
<li data-lv="4">Modern data use nine coefficients and three ranges (NASA Glenn). The seven-coefficient set here is the one bundled with most combustion mechanisms.</li>
<li data-lv="3">Tool: in Python, <code>import cantera as ct; g = ct.Solution('air.yaml'); g.TP = 1700, ct.one_atm; g.cp_mass</code> returns the same number as the widget to about three figures. Exercise 01 builds it from the raw coefficients first.</li>
</ul>
<ul class="refs">
<li>B. J. McBride, S. Gordon and M. A. Reno, <i>Coefficients for Calculating Thermodynamic and Transport Properties of Individual Species</i>, NASA TM-4513, 1993. <span>Where the seven-coefficient polynomials come from.</span></li>
<li>B. J. McBride, M. J. Zehe and S. Gordon, <i>NASA Glenn Coefficients for Calculating Thermodynamic Properties of Individual Species</i>, NASA/TP-2002-211556, 2002. <span>The modern nine-coefficient data.</span></li>
<li>G. P. Smith et al., <i>GRI-Mech 3.0</i>, Gas Research Institute. <span>The data set this page and exercise 01 use.</span></li>
<li>P. P. Walsh and P. Fletcher, <i>Gas Turbine Performance</i>, 2nd ed., Blackwell, 2004, ch. 3. <span>Gas properties exactly as performance engineers use them.</span></li>
<li>W. G. Vincenti and C. H. Kruger, <i>Introduction to Physical Gas Dynamics</i>, Wiley, 1965, ch. 4. <span>Where vibration, and the whole curve, comes from.</span></li>
</ul>`;

TF.registerConcept({
  id: 't3', chapter: 1, level: 2,
  title: 'Ideal gas & gas properties', short: 'Gas properties',
  oneLine: 'Pressure is molecules drumming on walls; how much energy a gas soaks up per degree grows as it heats.',
  analogy: 'A springy crowd of molecules: push it into a smaller room and it pushes back, and its springiness changes as it heats up.',
  everyday: { felt: 'A football going soft on a frosty day', know: 'Gas pressure is molecules hitting the walls, harder when hot' },
  minutes: 35, prereqs: ['t1'], uses: ['t8', 'c6'],
  exercise: [{ file: '01-gas-properties.ipynb', title: 'Gas properties: NASA polynomials, then Cantera', minutes: 60 }],
  stage: {
    scene: 'piston', pose: 'threeQuarter', params: { V: 0.6, T: 293, insulated: true, p: 1 / 0.6 },
    controls: [
      { key: 'T', label: 'Heat', min: 200, max: 1900, step: 1, value: 293, fmt: v => Math.round(v) + ' K' },
      { key: 'V', label: 'Squeeze', min: 0.15, max: 1, step: 0.01, value: 0.6, fmt: v => Math.round(v * 100) + '% volume' }
    ]
  },
  beats: {
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'all', stations: true, flow: true } },
    maths: { pose: 'side' },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: { hook, intuition, engine, maths, tryit, deeper },
  predicts: {
    't3-p1': {
      prompt: 'Between room temperature and turbine temperature (about 1,700 K), the energy needed to warm air by one more degree:',
      options: [
        { t: 'Stays about the same', common: true, why: 'That is the school assumption, and it is fine up to a few hundred degrees.' },
        { t: 'Rises by about a fifth', ok: true, why: 'From about 1,005 to 1,229 J/kg·K.' },
        { t: 'Doubles', why: 'Not that much. Vibration adds one more storage mode to five existing ones.' }
      ],
      reveal: html`<p>See the whole curve in <a data-go="t3/tryit">Try it</a>, and switch on CO₂ and water to see why burnt gas is harder still to heat.</p>`,
      gate: 't3-cp'
    }
  },
  quiz: [
    { q: 'A sealed football is taken from a warm room into the cold and goes soft. Why?', lv: 1,
      options: [
        { t: 'Air leaked out through the skin', why: 'Not in a few minutes.' },
        { t: 'The molecules slowed down, so they hit the skin less hard', ok: true, why: 'Same crowd, less jiggle: pressure falls in step with absolute temperature, about 7% from 20 °C to 0 °C.' },
        { t: 'The molecules shrank', why: 'Molecules do not change size with temperature.' }
      ] },
    { q: 'Air leaves a compressor at 4.0 MPa and 900 K. What is its density in kg/m³? (R = 287)', lv: 2,
      numeric: { answer: 15.5, tol: 0.31, unit: 'kg/m³' }, why: 'ρ = p/(RT) = 4.0 × 10⁶ / (287 × 900) = 15.5 kg/m³. That is nearly 13 times denser than the air you are breathing.' },
    { q: 'Why does the cp of air rise as it gets hot?', lv: 2,
      options: [
        { t: 'The air gets denser', why: 'Density does not enter cp for an ideal gas.' },
        { t: 'The molecules start to vibrate, which is one more place to store energy', ok: true, why: 'Flying and tumbling are always on; ringing switches on above about 600 K.' },
        { t: 'The molecules break apart', why: 'That happens too, but only above about 2,000 K.' }
      ] },
    { q: 'What is the speed of sound in gas at 1,700 K with γ = 1.305 and R = 287 J/kg·K, in m/s?', lv: 3,
      numeric: { answer: 798, tol: 7.98, unit: 'm/s' }, why: 'a = √(1.305 × 287 × 1700) = 798 m/s.' },
    { q: "You predict a turbine's exit temperature using γ = 1.4 instead of the true 1.30. Your predicted exit temperature is:", lv: 3,
      options: [
        { t: 'too low', ok: true, why: 'A springier gas would cool more for the same expansion. The real gas is less springy, so it leaves about 90 K hotter than you predicted.' },
        { t: 'too high', why: 'The other way round.' },
        { t: 'unaffected', why: 'The exponent (γ − 1)/γ changes from 0.286 to 0.231, which matters a great deal.' }
      ] }
  ],
  widgets: {
    't3-cp': {
      title: 'How hard is it to heat?', lv: 2,
      notice: ['Argon is a flat line: a single atom cannot tumble or ring.', 'CO₂ and H₂O sit far above air and climb fastest.', 'The air curve is nearly flat to 400 K, which is why the school value works for weather and wings but not for turbines.'],
      mount: mountCp
    },
    't3-modes': {
      title: 'Fly, tumble, ring', lv: 2,
      notice: ['The third jar is empty until about 500 K, then fills slowly.', 'Oxygen starts ringing earlier than nitrogen because its bond is softer.'],
      mount: mountModes
    }
  },
  selfTest() {
    const A = TF.nasa.AIR, m3 = TF.nasa.mix(A, 300), m10 = TF.nasa.mix(A, 1000), m17 = TF.nasa.mix(A, 1700);
    const nN2 = (() => { const m = TF.nasa.mix({ N2: 1 }, 1700); return (m.cp - m.R) / m.R; })();
    return [
      { name: 't3 air cp 300 K', got: m3.cp, want: 1003.3, tol: 2e-3 }, { name: 't3 air cp 1000 K', got: m10.cp, want: 1142.5, tol: 2e-3 }, { name: 't3 air cp 1700 K', got: m17.cp, want: 1228.5, tol: 2e-3 },
      { name: 't3 air gamma 1700 K', got: m17.gamma, want: 1.3049, tol: 5e-4 },
      { name: 't3 dh 288.15 to 1700 kJ', got: TF.nasa.dh(A, 288.15, 1700) / 1000, want: 1591.2, tol: 5e-4 },
      { name: 't3 vib model N2 1700 within 2%', got: (2.5 + TF.b.vib(3390, 1700)) / nN2, want: 1, tol: 0.02 },
      { name: 't3 density at 4 MPa 900 K', got: 4e6 / (287 * 900), want: 15.49, tol: 1e-3 }
    ];
  }
});
