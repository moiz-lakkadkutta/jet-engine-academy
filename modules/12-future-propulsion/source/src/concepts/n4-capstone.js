/* ================================================================
   Capstone A · Hybrid-electric regional aircraft trade study (§8.1)
   window.P2CAP.tool(host, { compact, ctx })  – used by n4 Try it
   M12.special('capstone-hybrid', { page })   – the full page (#capstone-hybrid)
   Model: PHYS.hybrid (§6.5). Stage: Scene B parallel hybrid, live.
   ================================================================ */
(function () {
  const P = window.PHYS, K = window.P2K, UI = M12.ui, el = M12.el, h = M12.h, esc = M12.esc, fmtInt = M12.fmtInt, clamp = M12.clamp;
  const KEY = 'jet-m12-capA';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } };
  const pct = (a, b) => (a - b) / b * 100;
  const sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v).toFixed(Math.abs(v) < 10 ? 1 : 0) + '%';
  const r10 = v => fmtInt(Math.round(v / 10) * 10);

  /* one design point */
  function evalDesign(s) {
    const p = { LD: s.LD, etaE: s.etaE, kappa: s.kappa, pm: s.pm, rightSize: s.rs };
    const b = P.hybrid(0, s.eb, s.R, s.pay, s.grid, p), hy = P.hybrid(s.phi, s.eb, s.R, s.pay, s.grid, p);
    return { b, hy, p };
  }
  function curves(s, p) {
    const out = { base: [], hyb: [], lo: [], hi: [], end: null, cross: null };
    let prev = null;
    for (let R = 100; R <= 1500; R += 10) {
      const b = P.hybrid(0, s.eb, R, s.pay, s.grid, p), hh = P.hybrid(s.phi, s.eb, R, s.pay, s.grid, p);
      out.base.push([R, b.fuel]);
      if (hh) { out.hyb.push([R, hh.fuel]); const d = hh.fuel - b.fuel; if (prev != null && prev < 0 && d >= 0 && out.cross == null) out.cross = R - 10 + 10 * (-prev) / (d - prev); prev = d; }
      else if (!out.end) out.end = R;
      if (R % 20 === 0) { const a = P.hybrid(s.phi, s.eb + 50, R, s.pay, s.grid, p), c = P.hybrid(s.phi, Math.max(100, s.eb - 50), R, s.pay, s.grid, p); if (a && c) { out.lo.push([R, a.fuel]); out.hi.push([R, c.fuel]); } }
    }
    if (out.cross == null && out.hyb.length && out.hyb[0][1] >= out.base[0][1]) out.cross = 100; /* never saves */
    return out;
  }

  function tool(host, o) {
    o = o || {};
    const compact = !!o.compact;
    const st = Object.assign({ phi: .2, eb: 250, R: 400, pay: 4750, grid: 250, rs: false, LD: 16, etaE: .9, kappa: .35, pm: 5 }, (load().s) || {});
    const saved = load(); saved.t = saved.t || {};
    const root = el('div', { cls: 'capA' + (compact ? ' compact' : '') });
    host.appendChild(root);
    const markTask = id => { if (saved.t[id]) return; saved.t[id] = true; persist(); M12.progress.tryDone('capA-' + id); if (['t1', 't2', 't3', 't4'].every(k => saved.t[k])) M12.progress.tryDone('n4'); renderTasks(); };
    const persist = () => { saved.s = st; save(saved); };

    /* sticky one-line result */
    const sticky = el('div', { cls: 'sticky', 'aria-live': 'polite' });
    /* inputs */
    const cin = el('div', { cls: 'cin' });
    const sl = (k, o2) => { const s = UI.slider(Object.assign({ value: st[k], onInput: v => { st[k] = v; upd(true); } }, o2)); return s; };
    const sPhi = sl('phi', { name: 'Hybridisation of power φ', min: 0, max: 1, step: .01, fmt: v => Math.round(v * 100) + '%', valueText: v => `${Math.round(v * 100)} percent of cruise shaft power is electric`, ticks: [{ v: 0, label: '0%' }, { v: .2, label: '20%', snap: true }, { v: .5, label: '50%', snap: true }, { v: 1, label: '100%' }] });
    const sEb = sl('eb', { name: 'Battery pack', min: 150, max: 800, step: 10, fmt: v => fmtInt(v) + ' Wh/kg', ticks: [{ v: 250, label: 'today', snap: true }, { v: 400, label: 'near-term', snap: true }, { v: 600, label: 'research' }] });
    const sR = sl('R', { name: 'Mission range', min: 100, max: 1500, step: 10, fmt: v => fmtInt(v) + ' km', ticks: [{ v: 400, label: '400', snap: true }, { v: 600, label: '600', snap: true }, { v: 1000, label: '1,000', snap: true }] });
    const sPay = sl('pay', { name: 'Payload', min: 2000, max: 5300, step: 50, fmt: v => fmtInt(v) + ' kg · ' + Math.round(v / 95) + ' pax', ticks: [{ v: 4750, label: '50 seats', snap: true }] });
    const sGrid = sl('grid', { name: 'Grid carbon intensity', min: 0, max: 700, step: 10, fmt: v => fmtInt(v) + ' g/kWh', ticks: [{ v: 0, label: 'wind' }, { v: 250, label: 'EU', snap: true }, { v: 700, label: 'coal' }] });
    const tRs = UI.toggle({ label: 'Right-size the turbine (assumption)', value: st.rs, onChange: v => { st.rs = v; upd(true); } });
    const colA = el('div'), colB = el('div');
    colA.append(sPhi.el, sEb.el, sR.el); colB.append(sPay.el, sGrid.el, el('div', { cls: 'tgrow' }, ''));
    colB.lastChild.appendChild(tRs.el);
    cin.append(colA, colB);
    root.append(cin);
    if (!compact) {
      const adv = el('div', { cls: 'cin' }), a1 = el('div'), a2 = el('div');
      a1.append(sl('LD', { name: 'Lift-to-drag ratio L/D', min: 12, max: 20, step: .5, fmt: v => v.toFixed(1) }).el, sl('etaE', { name: 'Battery → shaft efficiency', min: .8, max: .95, step: .01, fmt: v => Math.round(v * 100) + '%' }).el);
      a2.append(sl('kappa', { name: 'Structural growth κ', min: .2, max: .5, step: .01, fmt: v => v.toFixed(2) + ' kg/kg' }).el, sl('pm', { name: 'Motor + inverter + cooling', min: 3, max: 15, step: .5, fmt: v => v.toFixed(1) + ' kW/kg' }).el);
      adv.append(a1, a2);
      root.appendChild(UI.fold(3, adv, 'Advanced assumptions: L/D, battery → shaft efficiency, κ, motor kW/kg'));
    }
    root.append(sticky);

    /* outputs */
    const outT = el('div', { cls: 'p2wrap' }), nosol = el('p', { cls: 'nosol', role: 'status' }); nosol.hidden = true;
    nosol.innerHTML = `${M12.ico('info')} <b>This aircraft cannot exist.</b> Every extra kilogram of battery needs more battery to carry it, and the sum never settles. Try a shorter range or a better battery.`;
    root.append(nosol, outT);

    /* charts */
    const tabs = el('div', { cls: 'tabs', role: 'tablist' });
    const chartHost = el('div');
    const TABS = [['fuel', 'Fuel against range'], ['mass', 'Where the weight went'], ['grid', 'What the grid decides']];
    let tab = 'fuel', C = null;
    TABS.forEach(([k, t]) => { const b = el('button', { type: 'button', role: 'tab', 'aria-selected': String(k === tab) }, t); b.addEventListener('click', () => { tab = k; [...tabs.children].forEach(x => x.setAttribute('aria-selected', String(x === b))); showTab(); }); tabs.appendChild(b); });
    root.append(tabs, chartHost);

    const fuelChart = UI.chart({ title: 'Trip fuel against range', unit: 'kg', aspect: .58, minH: 230, maxH: 340,
      x: { min: 100, max: 1500, label: 'range, km', ticks: [100, 400, 700, 1000, 1300], fmt: v => fmtInt(v) }, y: { min: 0, max: 2000, fmt: v => v >= 1000 ? (v / 1000) + 'k' : String(v) },
      pad: { l: 50, r: 14, t: 16, b: 40 }, dragX: true,
      onX: x => { st.R = clamp(Math.round(x / 10) * 10, 100, 1500); sR.set(st.R, true); upd(true); },
      draw(g) {
        if (!C) return;
        const hy = C.hyb, bs = C.base;
        if (C.lo.length) g.area(C.lo.map(p => [p[0], p[1]]), C.hi.map(p => [p[0], p[1]]), 'acc', .13);
        /* shade the gap: saves (green) / costs (grey), one polygon each */
        const pairs = hy.map(p => [p[0], p[1], (bs.find(q => q[0] === p[0]) || [0, p[1]])[1]]);
        const seg = save => { const pts = pairs.filter(p => save ? p[1] <= p[2] : p[1] >= p[2]); if (pts.length > 1) g.area(pts.map(p => [p[0], p[1]]), pts.map(p => [p[0], p[2]]), save ? 'ok' : 'ink3', save ? .3 : .16); };
        seg(true); seg(false);
        g.line(bs, { color: 'ink', width: 2 });
        if (hy.length) g.line(hy, { color: 'acc', width: 3 });
        if (C.end && hy.length) { const l = hy[hy.length - 1]; g.text('✕ cannot close', l[0], l[1], { color: 'acc', align: 'left', dx: 6, halo: true, weight: 600 }); }
        if (C.cross && C.cross > 100) { g.vline(C.cross, { color: 'ink2', dash: [5, 5] }); g.text(`Crossover: ${r10(C.cross)} km`, C.cross, g.C.y.max * .93, { color: 'ink', align: C.cross > 1100 ? 'right' : 'left', dx: C.cross > 1100 ? -6 : 6, halo: true, weight: 600 }); }
        const b0 = bs[0]; g.text('baseline', 1500, bs[bs.length - 1][1], { color: 'ink2', align: 'right', dy: 14, halo: true });
        if (hy.length > 3) { const k = hy[Math.min(hy.length - 1, 6)]; g.text('hybrid', k[0], k[1], { color: 'acc', align: 'left', dy: -14, halo: true, weight: 600 }); }
        g.vline(st.R, { color: 'acc', dash: [], width: 2 });
        const cur = hy.find(p => p[0] === st.R), cb = bs.find(p => p[0] === st.R);
        if (cb) g.dot(st.R, cb[1], { hollow: true, color: 'ink', r: 5 });
        if (cur) g.dot(st.R, cur[1], { color: 'acc', r: 7 });
      },
      summary: () => !C ? '' : (C.cross && C.cross > 100 ? `Left of ${r10(C.cross)} km the hybrid saves fuel; right of it, it costs fuel. ` : C.cross === 100 ? 'At these settings the hybrid never saves fuel. ' : 'The hybrid saves fuel across this whole range. ') + 'Drag across the chart to change the range. The pale band is the battery ±50 Wh/kg.' });
    const massBars = K.stack({});
    const massWrap = el('div', { cls: 'chart' }); massWrap.append(h('<p class="ch-t"><span>Where the weight went</span><small>take-off mass, kg</small></p>'), massBars.el);
    const gridChart = UI.chart({ title: 'CO₂ change against grid intensity', unit: '% vs baseline', aspect: .5, minH: 200, maxH: 280,
      x: { min: 0, max: 700, label: 'grid, g CO₂/kWh', ticks: [0, 100, 200, 300, 400, 500, 600, 700] }, y: { min: -40, max: 40, fmt: v => (v > 0 ? '+' : '') + v + '%' }, pad: { l: 56, r: 14, t: 16, b: 40 },
      draw(g) {
        const E = evalDesign(st); if (!E.hy) return;
        const at = gr => { const co = 3.16 * E.hy.fuel + E.hy.EbkWh / .95 * gr / 1000, cb = 3.16 * E.b.fuel; return pct(co, cb); };
        const y0 = at(0), y1 = at(700); const lo = Math.min(-40, Math.floor(Math.min(y0, y1) / 10) * 10), hi = Math.max(40, Math.ceil(Math.max(y0, y1) / 10) * 10);
        if (g.C.y.min !== lo || g.C.y.max !== hi) { gridChart.setAxes({ y: { min: lo, max: hi } }); return; }
        g.hline(0, { color: 'ink2', dash: [] });
        g.line([[0, y0], [700, y1]], { color: 'acc', width: 3 });
        const be = y1 !== y0 ? -y0 / (y1 - y0) * 700 : null;
        if (be != null && be > 0 && be < 700) { g.dot(be, 0, { color: 'ok', r: 6 }); g.text(`Break-even grid: about ${r10(be)} g/kWh`, be, 0, { color: 'ink', align: be > 420 ? 'right' : 'left', dx: be > 420 ? -10 : 10, dy: 22, halo: true, weight: 600 }); }
        g.dot(st.grid, at(st.grid), { color: 'acc', r: 7 });
      },
      summary: () => { const E = evalDesign(st); if (!E.hy) return 'No solution at these settings.'; return `On a ${fmtInt(st.grid)} g/kWh grid this design changes CO₂ by ${sgn(pct(E.hy.CO2, E.b.CO2))}. The cleaner the charging, the better the hybrid looks; the fuel it burns does not change.`; } });
    function showTab() { chartHost.innerHTML = ''; chartHost.appendChild(tab === 'fuel' ? fuelChart.el : tab === 'mass' ? massWrap : gridChart.el); fuelChart.redraw(); gridChart.redraw(); }
    showTab();

    /* tasks */
    const tk = el('div');
    root.append(h('<p class="slabel" style="margin-top:18px">Guided tasks</p>'), tk);
    const waitHost = el('div');
    const tasksDef = [
      ['t1', 'At 250 Wh/kg and 20% hybrid, at what range does the hybrid stop saving fuel?'],
      ['t2', 'Double the battery to 500 Wh/kg. Where is the crossover now?'],
      ['t3', 'Change the hybrid share from 20% to 50%. What happens to the crossover?'],
      ['t4', 'Find a design that cuts CO₂ by at least 10% at 600 km.']
    ];
    const t1 = K.typed({ q: 'Your answer for task 1', unit: 'km', check: v => { const r = K.within(v, 480, 560, 'Yes: about 520 km. Beyond that the battery costs more fuel to carry than it replaces.', 'Too short. Set φ = 20%, 250 Wh/kg and read where the orange line crosses the black one.', 'Too far. Set φ = 20%, 250 Wh/kg and read where the orange line crosses the black one.'); if (r.ok) markTask('t1'); return r; } });
    const t2 = K.typed({ q: 'Your answer for task 2', unit: 'km', check: v => { const r = K.within(v, 950, 1110, 'Yes: about 1,030 km. Double the battery, double the crossover.', 'Too short. Set the battery to 500 Wh/kg and read the crossover again.', 'Too far. Set the battery to 500 Wh/kg and read the crossover again.'); if (r.ok) markTask('t2'); return r; } });
    const t3 = UI.predict({ q: 'Task 3: from 20% to 50% hybrid, the crossover…', options: ['moves much further out', 'barely moves', 'moves much closer in'], correct: 1, done: saved.t.t3 ? 1 : undefined,
      explain: 'Try it on the chart: at 250 Wh/kg it stays near 520 km whether φ is 10%, 30% or 50%.', onReveal: () => { markTask('t3'); showWait(); } });
    function showWait() {
      if (waitHost.childNodes.length) return;
      waitHost.appendChild(UI.wait({ q: 'More electric can mean more fuel.', paper: true,
        p: 'Past the crossover range, adding battery makes the aircraft burn more kerosene than if you had left the battery at home: the fuel spent carrying it outweighs the fuel it replaces. And the crossover hardly depends on how hybrid you go. It depends on the battery: about 2 km of range for every Wh/kg. 250 Wh/kg, about 500 km.',
        show: () => { st.phi = .5; st.eb = 250; st.R = 800; sPhi.set(.5, true); sEb.set(250, true); sR.set(800, true); tab = 'fuel'; [...tabs.children].forEach((x, i) => x.setAttribute('aria-selected', String(i === 0))); showTab(); upd(true); fuelChart.el.scrollIntoView({ behavior: M12.state().rm ? 'auto' : 'smooth', block: 'center' }); } }).el);
    }
    const lis = el('ul', { cls: 'tasks' });
    function renderTasks() {
      lis.innerHTML = tasksDef.map(([id, q]) => `<li class="${saved.t[id] ? 'done' : ''}"><span class="bx">${saved.t[id] ? M12.ico('tick') : ''}</span><span>${q}</span></li>`).join('');
    }
    renderTasks();
    tk.append(lis, t1.el, t2.el, t3.el, waitHost);
    const t4fb = UI.feedback('target'); tk.appendChild(t4fb.el);
    if (saved.t.t3) showWait();
    if (!compact) {
      const open = el('div');
      [['o1', 'Which single assumption would you most want to measure before trusting this result?'], ['o2', 'Sketch a mission where the hybrid clearly wins.']].forEach(([k, q]) => {
        const id = 'capA' + k; const w = el('div', { cls: 'p2typed' }); w.innerHTML = `<p class="tq"><label for="${id}">${q}</label></p><textarea id="${id}" placeholder="Your notes, saved on this device. Not graded."></textarea>`;
        const ta = w.querySelector('textarea'); ta.value = saved[k] || ''; ta.addEventListener('input', () => { saved[k] = ta.value; persist(); }); ta.addEventListener('keydown', e => e.stopPropagation());
        open.appendChild(w);
      });
      tk.appendChild(open);
    }

    /* the stage follows the design */
    let stT = 0;
    function stage(E) {
      clearTimeout(stT); stT = setTimeout(() => {
        if (!M12.stage || M12.stage.scene !== 'B') return;
        const hy = E.hy; const mk = hy ? st.phi * 2.2 * hy.Pcr : 0;
        M12.stage.labels(hy && hy.mb > 4000 ? ['battery', 'motor', 'rows'] : ['battery', 'motor']);
        M12.stage.set(K.B({ pt: st.phi >= .99 ? 'elec' : st.phi > 0 ? 'parallel' : 'conv', xray: true, battKg: hy ? hy.mb : 0, motorKW: Math.max(150, mk / 2), turb: st.rs ? 1 - .3 * Math.min(st.phi, .5) : 1, lt: { battery: hy ? `Battery: ${r10(hy.mb)} kg` : 'Battery: cannot close', motor: `Motor: ${r10(mk / 2)} kW each` } }));
      }, 40);
    }

    function upd(user) {
      const E = evalDesign(st), b = E.b, hy = E.hy;
      C = curves(st, E.p);
      const ys = C.base.map(p => p[1]).concat(C.hyb.map(p => p[1])); const ym = Math.ceil(Math.min(Math.max(...ys), C.base[C.base.length - 1][1] * 2.2) / 250) * 250;
      fuelChart.setAxes({ y: { min: 0, max: Math.max(500, ym) } });
      nosol.hidden = !!hy; outT.style.opacity = hy ? 1 : .45;
      const row = (lab, bv, hv, unit, d) => `<tr${d ? ' class="hl"' : ''}><td>${lab}</td><td>${bv}</td><td>${hv}</td><td>${d || ''}</td></tr>`;
      if (hy) {
        const dF = pct(hy.fuel, b.fuel), dC = pct(hy.CO2, b.CO2), dM = pct(hy.MTOW, b.MTOW);
        sticky.innerHTML = `Fuel <b class="${dF <= 0 ? 'dn' : 'up'}">${sgn(dF)}</b> · CO₂ <b class="${dC <= 0 ? 'dn' : 'up'}">${sgn(dC)}</b> · MTOW <b>${sgn(dM)}</b>${C.cross && C.cross > 100 ? ` · crossover <b>${r10(C.cross)} km</b>` : ''}`;
        outT.innerHTML = `<table class="p2tbl"><thead><tr><th>At ${fmtInt(st.R)} km</th><th>Baseline</th><th>Hybrid</th><th>Change</th></tr></thead><tbody>
          ${row('Trip fuel, kg', r10(b.fuel), r10(hy.fuel), '', sgn(dF))}
          ${row('CO₂ incl. charging, kg', r10(b.CO2), r10(hy.CO2), '', sgn(dC))}
          ${row('Take-off mass, kg', r10(b.MTOW), r10(hy.MTOW), '', sgn(dM))}
          ${row('Battery, kg', '–', r10(hy.mb), '', hy.mb > 1 ? '≈ ' + Math.round(hy.mb / 95) + ' passengers' : '')}
          ${row('Battery energy, kWh', '–', fmtInt(hy.EbkWh), '', '')}
          ${row('Motors + inverters, kg', '–', r10(hy.mem), '', '')}
          ${row('Cruise shaft power, kW', fmtInt(b.Pcr), fmtInt(hy.Pcr), '', sgn(pct(hy.Pcr, b.Pcr)))}</tbody></table>`;
        massBars.set([
          { label: 'Baseline', parts: parts(b, st, false) },
          { label: `Hybrid, φ ${Math.round(st.phi * 100)}%`, parts: parts(hy, st, true), hl: true }]);
        if (Math.abs(st.R - 600) <= 10 && dC <= -10) { markTask('t4'); t4fb.set(`<b>${sgn(dC)} CO₂ at ${fmtInt(st.R)} km.</b> ${st.grid <= 100 ? 'A clean grid does a lot of the work.' : st.rs ? 'The right-sized turbine does a lot of the work.' : 'A better battery does the work.'}`, true); }
        else t4fb.set(Math.abs(st.R - 600) <= 10 ? `CO₂ at 600 km: <b>${sgn(dC)}</b>. Task 4 needs −10% or better. Try a better battery, a cleaner grid, or right-sizing the turbine.` : 'Task 4: set the range to 600 km first.', false);
      } else {
        sticky.innerHTML = `<b class="up">No solution</b>: the aircraft never closes at ${fmtInt(st.R)} km.`;
        massBars.set([{ label: 'Baseline', parts: parts(b, st, false) }]);
        t4fb.set('Task 4: this design does not close. Shorter range, better battery or less electric share.', false);
      }
      fuelChart.redraw(); gridChart.redraw();
      if (user) persist();
      stage(E);
      o.onUpdate && o.onUpdate(E, C);
    }
    function parts(r, s, hyb) {
      return [
        { label: 'Empty aircraft', v: 11700 + Math.min(0, r.growth), color: 'var(--w-ink3)' },
        { label: 'Structure to carry more', v: Math.max(0, r.growth), color: 'var(--w-hot)' },
        { label: 'Payload', v: s.pay, color: 'var(--w-air)' },
        { label: 'Trip fuel', v: r.fuel, color: 'var(--w-ker)' },
        { label: 'Reserve fuel', v: r.res, color: 'color-mix(in srgb, var(--w-ker) 50%, var(--w-tile))' },
        { label: 'Battery', v: hyb ? r.mb : 0, color: 'var(--w-el)' },
        { label: 'Motors', v: hyb ? r.mem : 0, color: 'var(--w-acc)' }];
    }
    upd(false);
    return { el: root, set(patch) { Object.assign(st, patch); sPhi.set(st.phi, true); sEb.set(st.eb, true); sR.set(st.R, true); sPay.set(st.pay, true); sGrid.set(st.grid, true); upd(true); } };
  }

  function modelDrawer() {
    const d = el('div', { cls: 'model' });
    M12.sec(d, 'Step 1 · Power to cruise', UI.eq({ words: 'lift equals weight, drag is weight over L/D, power is drag times speed over propeller efficiency.', eq: 'P = m · g · V / ((L/D) · η<sub>prop</sub>)' }).el);
    M12.sec(d, 'Step 2 · Fuel per metre', UI.eq({ words: 'the turbine supplies the share (1 − φ) and burns c kg of fuel per joule.', eq: 'dm/dx = −(1 − φ) · m · g · c / ((L/D) · η<sub>prop</sub>)' }).el);
    M12.sec(d, 'Step 3 · Integrate over the range', UI.eq({ eq: 'm<sub>end</sub> = m<sub>start</sub> · exp(−(1 − φ) · g · c · R / ((L/D) · η<sub>prop</sub>))', so: 'with φ = 0 this is the Breguet range equation.' }).el);
    M12.sec(d, 'Step 4 · The battery', UI.eq({ eq: 'E<sub>b</sub> = (φ/η<sub>e</sub>) · (g/((L/D)·η<sub>prop</sub>)) · ∫m dx, &nbsp; m<sub>b</sub> = E<sub>b</sub> / (e<sub>b</sub> · DoD)', so: 'it never gets lighter.' }).el);
    M12.sec(d, 'Step 5 · Close the loop', UI.eq({ eq: 'M<sub>new</sub> = OEW<sub>0</sub> + κ·(M − MTOW<sub>0</sub>) + payload + fuel + reserve + m<sub>b</sub> + m<sub>motor</sub>', so: 'repeat (relaxed by half) until M stops changing. If it runs past 60 t, there is no aircraft.' }).el);
    d.appendChild(h(`<div class="p2wrap"><table class="p2tbl"><thead><tr><th>Parameter</th><th>Value</th></tr></thead><tbody>
      <tr><td>Empty / max take-off mass (ATR 42-class)</td><td>11,700 / 18,600 kg</td></tr><tr><td>Payload default</td><td>4,750 kg (50 × 95)</td></tr>
      <tr><td>L/D · η<sub>prop</sub> · PSFC</td><td>16 · 0.85 · 0.279 kg/kWh</td></tr><tr><td>η<sub>e</sub> (battery → shaft) · DoD</td><td>0.90 · 0.80</td></tr>
      <tr><td>Motor + inverter + cooling</td><td>5 kW/kg, sized at 2.2 × cruise</td></tr><tr><td>Structural growth κ</td><td>0.35 kg per kg</td></tr>
      <tr><td>Cruise speed · charger</td><td>140 m/s · 95%</td></tr><tr><td>Reserve</td><td>200 km diversion + 45 min, fuel only</td></tr>
      <tr><td>Right-size switch (assumption)</td><td>PSFC × (1 − 0.3·min(φ, 0.5))</td></tr></tbody></table></div>`));
    return d;
  }

  window.P2CAP = { tool, modelDrawer };

  /* ---------- the full page ---------- */
  M12.special('capstone-hybrid', {
    page(pg, shh, col, hdr) {
      hdr(shh, 'Capstone A');
      const S = M12.state();
      const back = S.view === 'concept' ? { c: S.c, b: S.b } : null;
      /* stage: Scene B, parallel hybrid, x-ray */
      if (M12.stage.scene !== 'B') M12.stage.use('B', 'xray', { dur: 600 }); else M12.stage.pose('xray');
      col.innerHTML = `<p class="slabel">${UI.lvb(4)}<span>Capstone · Hybrid-electric propulsion</span></p><h1 class="h1x" tabindex="-1">Hybrid-electric regional aircraft trade study</h1><p class="sub">A 50-seat turboprop. Put a battery and motors on it, and find out when, and why, that saves fuel and carbon.</p>`;
      col.appendChild(K.sb('The baseline is the same aircraft with no battery, flying the same range with the same payload. Every number below comes from the model in “Show the model”, the same one the notebook builds step by step. The aircraft on the left follows your design: battery under the floor, then into the cabin.'));
      tool(col, { compact: false });
      const md = modelDrawer();
      col.appendChild(K.fold('Show the model', md, false));
      col.appendChild(K.note('Simple model for learning (§6.5): one cruise segment, constant power split, fuel-only reserves, linear structural growth. Real studies size the motor and battery for each flight phase and add ageing, cooling and certification rules.'));
      const foot = el('div', { cls: 'foot' });
      const nb = el('a', { cls: 'btn-os', href: 'exercises/hybrid_trade_study.ipynb' }, `${M12.ico('book')}<span>Open the notebook</span>`);
      const bk = el('button', { type: 'button', cls: 'btn-os' }, `${M12.ico('back')}<span>Back to the lesson</span>`);
      let mo = null;
      bk.addEventListener('click', () => { mo && mo.disconnect(); M12.go('n4', back && back.c === 'n4' ? back.b : 4); });
      foot.append(bk, nb); col.appendChild(foot);
      /* restore the lesson's stage when the page closes */
      const sh = document.getElementById('sheet');
      if (sh && window.MutationObserver) {
        mo = new MutationObserver(() => { const cur = M12.state().sheet; if (!sh.classList.contains('open') || !cur || cur.page !== 'capstone') { mo.disconnect(); if (!sh.classList.contains('open') && back) M12.go(back.c, back.b); } });
        mo.observe(sh, { attributes: true, attributeFilter: ['class'] });
      }
    }
  });
})();
