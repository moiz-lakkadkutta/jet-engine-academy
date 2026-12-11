/* ================================================================
   n2 · Geared & ultra-high-bypass fans (spec §7 n2) · Scene A
   ================================================================ */
(function () {
  const P = window.PHYS, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt;
  const pr = b => P.propulsor(b);
  const sec = M12.sec;
  const sbs = t => `<p class="sbody">${t}</p>`, sb = t => h(sbs(t));

  /* --- intuition step 1: bypass slider + readouts + energy split --- */
  function fanBeat(ctx, host, range, ticks, onV) {
    const m = ctx.mem; if (m.b == null) m.b = 11;
    m.b = M12.clamp(m.b, range[0], range[1]);
    const sl = UI.slider({ name: 'Bypass ratio', min: range[0], max: range[1], step: .1, value: m.b, big: true, pulse: !m.slid, ticks: ticks || [],
      fmt: v => v.toFixed(v < 10 ? 1 : 0) + ' : 1', valueText: v => `Bypass ratio ${v.toFixed(1)}: ${v.toFixed(1)} kilograms of air go round the core for each kilogram through it`,
      onInput: v => { m.slid = true; set(v); } });
    host.appendChild(sl.el);
    const set = v => { m.b = v; M12.stage.set({ bpr: v }); ctx.mem.upd && ctx.mem.upd(v); onV && onV(v); };
    return { sl, set };
  }
  function fanInstr(ctx, host) {
    const ro = UI.readouts([
      { id: 'vj', label: 'Jet speed', unit: 'm/s' },
      { id: 'ep', label: 'Propulsive efficiency', unit: '%', dec: 1, hl: true },
      { id: 'd', label: 'Fan diameter', unit: 'm', dec: 2 },
      { id: 'n', label: 'Fan speed', unit: 'rpm', fmt: v => fmtInt(Math.round(v / 10) * 10) }
    ]);
    const mb = UI.minibars([{ id: 'push', label: 'Pushes the aircraft', color: 'var(--w-air)' }, { id: 'waste', label: 'Left in the wake', color: 'var(--w-hot)' }]);
    const cap = el('p', { cls: 'mbcap' }, 'Where the jet’s energy goes');
    host.append(ro.el, cap, mb.el);
    ctx.mem.upd = v => { const r = pr(v); ro.set('vj', r.Vj); ro.set('ep', r.etaP * 100); ro.set('d', r.D); ro.set('n', r.rpm); mb.set('push', r.etaP, Math.round(r.etaP * 100) + '%'); mb.set('waste', r.wasted / .25, Math.round(r.wasted * 100) + '%'); };
    ctx.mem.upd(ctx.mem.b == null ? 11 : ctx.mem.b);
  }

  /* --- gearbox controls --- */
  function gearInstr(ctx, host) {
    const st = M12.stage.state || {};
    const ro = UI.readouts([
      { id: 't', label: 'Turbine', unit: 'rpm' },
      { id: 'f', label: 'Fan', unit: 'rpm', hl: true },
      { id: 'r', label: 'Ratio', unit: ': 1', dec: 2 },
      { id: 'q', label: 'Heat to remove', unit: 'kW' }
    ]);
    const note = el('p', { cls: 'fb keep', 'aria-live': 'polite' });
    const upd = () => {
      const s = M12.stage.state, g = P.gear(s.Zs, s.Zr, s.gearType);
      ro.set('t', 10000); ro.set('f', 10000 / g.ratio); ro.set('r', g.ratio); ro.set('q', P.gearHeat(22e6) / 1000);
      const ok = (s.Zs + s.Zr) % 5 === 0;
      note.innerHTML = `${M12.ico(ok ? 'tick' : 'info')}<span>${g.sameDir ? 'Planetary: ring held still, the carrier drives the fan, <b>same direction</b> as the turbine.' : 'Star: carrier held still, the ring drives the fan, <b>opposite direction</b>.'}${ok ? '' : ' These teeth would not fit five evenly spaced planets: real designs need (sun + ring) ÷ planets to be a whole number.'}</span>`;
    };
    const seg = UI.seg({ label: 'Gearbox type', value: st.gearType || 'star', options: [['star', 'Star'], ['planetary', 'Planetary']], onChange: v => { M12.stage.set({ gearType: v }); upd(); } });
    const s1 = UI.stepper({ label: 'Sun teeth', value: st.Zs || 32, min: 20, max: 44, step: 2, onChange: v => { M12.stage.set({ Zs: v }); upd(); } });
    const s2 = UI.stepper({ label: 'Ring teeth', value: st.Zr || 98, min: 80, max: 120, step: 2, onChange: v => { M12.stage.set({ Zr: v }); upd(); } });
    host.append(seg.el, s1.el, s2.el, ro.el, note);
    upd();
  }

  /* --- Try it: find the best fan --- */
  function curves(opts) {
    const inst = [], alone = [];
    for (let f = 1.2; f <= 1.7001; f += .02) {
      const b = P.bestB(f, true, opts), u = P.bestB(f, false);
      inst.push({ f, B: b.B, D: b.r.D, fuel: b.r.fuel }); alone.push({ f, B: u.B, D: u.r.D, fuel: u.r.fuel });
    }
    return { inst, alone };
  }
  function tryIt(ctx, body) {
    const m = ctx.mem; m.tf = m.tf || 1.6;
    const opt = { drag: true, weight: true };
    let C = curves(opt), best = C.inst.reduce((a, b) => b.fuel < a.fuel ? b : a);
    const wrap = el('div');
    body.appendChild(sb('Each fan pressure ratio gets its best bypass ratio from the engine model. Drag to the lowest point of the <b>solid</b> curve: the fuel for a 3,000 km trip, engine on the aircraft.'));
    const pred = UI.predict({ q: 'If a bigger fan is more efficient, the best fan is…', options: ['as big as will fit', 'somewhere in the middle', 'the smallest'], correct: 1, explain: 'The engine alone keeps improving as the fan grows (dashed). The aircraft does not (solid).', done: m.pred,
      onReveal: i => { m.pred = i == null ? true : i; wrap.hidden = false; ch.redraw(); } });
    body.appendChild(pred.el);
    wrap.hidden = !m.pred; body.appendChild(wrap);
    const cur = () => C.inst.reduce((a, b) => Math.abs(b.f - m.tf) < Math.abs(a.f - m.tf) ? b : a);
    const at = (arr, f) => { for (let i = 1; i < arr.length; i++) if (arr[i].f >= f) { const a = arr[i - 1], b = arr[i], k = (f - a.f) / (b.f - a.f); return { D: M12.lerp(a.D, b.D, k), fuel: M12.lerp(a.fuel, b.fuel, k), B: M12.lerp(a.B, b.B, k) }; } return arr[arr.length - 1]; };
    const ch = UI.chart({ title: 'Mission fuel against fan diameter', unit: 'kg, 3,000 km', aspect: .62, minH: 220, maxH: 320,
      x: { min: 1.6, max: 2.9, label: 'fan diameter, m', fmt: v => v.toFixed(1) }, y: { min: 7000, max: 8000, fmt: v => (v / 1000).toFixed(1) + 'k' },
      pad: { l: 56, r: 16, t: 16, b: 40 },
      draw(g) {
        g.line(C.alone.map(p => [p.D, p.fuel]), { color: 'ink2', dash: [6, 5], width: 2 });
        g.line(C.inst.map(p => [p.D, p.fuel]), { color: 'air', width: 3 });
        const a = C.alone[0]; g.text('engine alone', a.D, a.fuel, { color: 'ink2', align: 'right', dy: 16, halo: true });
        const i0 = C.inst[0]; g.text('on the aircraft', i0.D, i0.fuel, { color: 'air', align: 'right', dy: -14, halo: true, weight: 600 });
        if (m.found) g.dot(best.D, best.fuel, { color: 'ok', r: 5 });
        const p = at(C.inst, m.tf), q = at(C.alone, m.tf);
        g.dot(q.D, q.fuel, { hollow: true, color: 'ink2', r: 5 });
        g.dot(p.D, p.fuel, { color: 'acc', r: 7 });
      },
      summary: () => { const p = at(C.inst, m.tf); return `Fan ${p.D.toFixed(2)} m, bypass ratio ${p.B.toFixed(1)}: mission fuel ${fmtInt(p.fuel)} kg.`; } });
    /* the knob runs the same way as the chart: right = gentler squeeze = bigger fan */
    const sl = UI.slider({ name: 'Fan pressure ratio', min: 0, max: 1, step: .01, value: (1.7 - m.tf) / .5, fmt: u => (1.7 - .5 * u).toFixed(2), valueText: u => `Fan pressure ratio ${(1.7 - .5 * u).toFixed(2)}`, ticks: [{ v: 0, label: 'hard squeeze, small fan' }, { v: 1, label: 'gentle, big fan' }],
      onInput: u => { m.tf = 1.7 - .5 * u; upd(true); } });
    const ro = UI.readouts([{ id: 'fuel', label: 'Mission fuel', unit: 'kg', hl: true }, { id: 'd', label: 'Fan', unit: 'm', dec: 2 }, { id: 'b', label: 'Bypass ratio', dec: 1 }], { row: true });
    const fb = UI.feedback('target');
    const tg = el('div', { cls: 'tgrow' });
    const t1 = UI.toggle({ label: 'Ignore nacelle drag', value: false, onChange: v => { opt.drag = !v; recompute(); } });
    const t2 = UI.toggle({ label: 'Ignore weight', value: false, onChange: v => { opt.weight = !v; recompute(); } });
    tg.append(t1.el, t2.el); tg.hidden = !m.found;
    const waitHost = el('div');
    wrap.append(ch.el, sl.el, ro.el, fb.el, tg, waitHost);
    function recompute() { C = curves(opt); best = C.inst.reduce((a, b) => b.fuel < a.fuel ? b : a); ch.redraw(); upd(false);
      if (!opt.drag && !opt.weight) fb.set(`With no drag and no weight the best fan runs out to bypass ratio <b>${best.B.toFixed(0)}</b>, ${best.D.toFixed(2)} m. On paper. The casing is what stops it.`, false); }
    function upd(user) {
      const p = at(C.inst, m.tf); ro.set('fuel', p.fuel); ro.set('d', p.D); ro.set('b', p.B);
      M12.stage.set({ bpr: M12.clamp(p.B, 5, 30) });
      ch.redraw();
      const gap = p.fuel - best.fuel;
      if (opt.drag && opt.weight) {
        if (gap <= 10) { fb.set(`<b>${fmtInt(p.fuel)} kg.</b> That is the best fan for this aircraft: about ${p.D.toFixed(2)} m, bypass ratio about ${Math.round(p.B)}. Bigger would burn more.`, true); if (!m.found) { m.found = true; tg.hidden = false; ctx.markTry('n2'); } }
        else fb.set(`You are <b>${fmtInt(gap)} kg</b> from the best. ${gap < 40 ? 'Warmer.' : p.D > best.D ? 'Too big now: smaller.' : 'Bigger.'}`, false);
      }
      if (user && p.D > best.D + .08 && !m.waitShown) { m.waitShown = true; showWait(); }
    }
    function showWait() {
      const w = UI.wait({ q: 'A better engine can make a worse aircraft.', p: 'Past bypass ratio 13 or so, this engine keeps getting more efficient, and the aircraft keeps burning more fuel. The bigger casing drags and weighs more than the engine saves. In our model, going from a 1.95 m fan to a 2.9 m fan cuts the engine’s own fuel use by 4% and raises the mission fuel by 7%.', paper: true,
        show: () => { M12.stage.set({ bpr: 28.5 }); M12.stage.pose('side'); if (!ctx.wide()) M12.sheetSnap && M12.sheetSnap('low'); } });
      waitHost.appendChild(w.el);
    }
    if (m.waitShown) showWait();
    upd(false);
    body.appendChild(h('<p class="model-note"><svg class="ico" viewBox="0 0 24 24" data-i="info"></svg><span>Simple model for learning: one cruise point, an ideal-gas fan stream, nacelle drag ∝ D², weight ∝ D^1.5 (§6.4). Real studies add take-off, noise and many more effects.</span></p>'));
    /* harder variant: both variables free on a contour map (a preview of n13) */
    const hv = el('div');
    hv.appendChild(sb('Now free both knobs. Each pixel is one engine: bypass ratio across, fan pressure ratio up. Darker is less fuel. Tap anywhere to read it.'));
    const grid = [], NB = 48, NF = 36; let lo = 1e9, hi = 0;
    for (let j = 0; j < NF; j++) for (let i = 0; i < NB; i++) { const B = 5 + 25 * i / (NB - 1), F = 1.2 + .5 * j / (NF - 1); const r = P.engine(B, F, undefined, true); const f = r ? r.fuel : null; grid.push(f); if (f) { lo = Math.min(lo, f); hi = Math.max(hi, f); } }
    let pick = null;
    const cm = UI.chart({ title: 'Mission fuel map', unit: 'kg', aspect: .7, minH: 220, maxH: 300, x: { min: 5, max: 30, label: 'bypass ratio', ticks: [5, 10, 15, 20, 25, 30] }, y: { min: 1.2, max: 1.7, fmt: v => v.toFixed(1) }, pad: { l: 48, r: 12, t: 16, b: 40 },
      draw(g) {
        const cw = (g.X(30) - g.X(5)) / (NB - 1) + 1, chh = (g.Y(1.2) - g.Y(1.7)) / (NF - 1) + 1;
        for (let j = 0; j < NF; j++) for (let i = 0; i < NB; i++) { const f = grid[j * NB + i]; const x = g.X(5 + 25 * i / (NB - 1)) - cw / 2, y = g.Y(1.2 + .5 * j / (NF - 1)) - chh / 2;
          if (f == null) { g.ctx.fillStyle = g.col('tile'); } else { const k = Math.pow((f - lo) / (Math.min(hi, lo + 900) - lo), .6); const c = Math.round(40 + 190 * Math.min(1, k)); g.ctx.fillStyle = `rgb(${Math.round(c * .55)},${Math.round(c * .75)},${c})`; }
          g.ctx.fillRect(x, y, cw, chh); }
        g.dot(13.24, 1.44, { color: 'ok', r: 5 });
        if (pick) g.dot(pick[0], pick[1], { color: 'acc', r: 6 });
      },
      summary: () => pick ? (() => { const r = P.engine(pick[0], pick[1], undefined, true); return r ? `Bypass ${pick[0].toFixed(1)}, fan pressure ratio ${pick[1].toFixed(2)}: ${fmtInt(r.fuel)} kg (best 7,396 kg).` : 'No thrust there: the core has no energy left for the jet.'; })() : 'The green dot is the best engine: bypass about 13, fan pressure ratio 1.44.' });
    cm.el.querySelector('canvas').addEventListener('click', e => { const r = e.target.getBoundingClientRect(); const C2 = cm.C; const pad = { l: 48, r: 12, t: 16, b: 40 }; const x = C2.x.min + (e.clientX - r.left - pad.l) / (r.width - pad.l - pad.r) * (C2.x.max - C2.x.min); const y = C2.y.min + (r.height - pad.b - (e.clientY - r.top)) / (r.height - pad.t - pad.b) * (C2.y.max - C2.y.min); pick = [M12.clamp(x, 5, 30), M12.clamp(y, 1.2, 1.7)]; cm.redraw(); });
    hv.appendChild(cm.el);
    body.appendChild(UI.fold(3, hv, 'Harder: free both knobs (Advanced)'));
    body.appendChild(UI.away({ title: 'Big fan, small fan.', need: 'a kitchen scale, a sheet of card, a hair dryer with a cool setting, a desk fan.',
      do: 'Stand the scale on its side against a wall with the card on it. Blow at it with the hair dryer on cool, then with the desk fan, from the same distance. Read the push. Then read the watts on each label.',
      see: 'The desk fan pushes about as hard, on a fraction of the power.', why: 'More air, moved gently: the same trade as the engine on the left.', safety: 'Cool setting only. Keep hair and fingers away from fan blades.' }).el);
  }

  M12.concept('n2', {
    scene: 'A', pose: 'hero',
    wait: true, refs: 4,
    nudge: 'The casing is now the problem. So take it off.',
    parts: {
      hook: {
        h1: 'Why do new engines look so fat?',
        like: 'A big oar pulled slowly beats a spoon splashed fast. Same push, far less wasted splash.',
        body: 'Park a 1970s jet next to a new one and the first thing you notice is the engines: the old ones are thin pipes, the new ones are barrels almost touching the ground. The fan at the front keeps growing. It is the single biggest reason a new airliner burns a fifth less fuel than the one it replaces.',
        state: { bpr: 5, gearOpen: false, ic: 0, recup: 0, heat: false, showScale: true, trace: false },
        labels: ['fan', 'person'],
        enter(ctx) {
          if (M12.state().rm) { M12.stage.set({ bpr: 12.5 }); return; }
          ctx.after(700, () => { const off = M12.tween(1500, k => M12.stage.set({ bpr: 5 + 7.5 * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2) })); ctx.onLeave(off); });
        }
      },
      intuition: {
        steps: [
          { h1: 'Same push, less splash.',
            body: 'Thrust is a trade with the air: you throw air backwards, it pushes you forwards. You can throw a little air very fast, or a lot of air gently. Both give the same push. But the energy you leave behind in the moving air goes with the <b>square</b> of the extra speed. Gentle wins.',
            state: ctx => ({ bpr: ctx.mem.b || 11, gearOpen: false, showScale: false }), pose: 'hero', labels: ['wake', 'jet'],
            instr: fanInstr,
            mount(ctx, host) { fanBeat(ctx, host, [5, 20], [{ v: 5, label: '1980s' }, { v: 11, label: 'today', snap: true }, { v: 20, label: 'huge' }]); },
            next: 'Next: the gearbox' },
          { h1: 'Two parts that want different speeds.',
            like: 'Low gear on a bicycle: your legs spin fast and easy while the wheel turns slowly and strongly. Each is happy at its own speed.',
            body: 'A big fan must turn slowly, or its blade tips go supersonic and waste energy as noise. The turbine that drives it wants to spin fast, because a fast turbine can be small and light. On one shaft, both lose. Put a gearbox between them and each runs at its best speed.',
            state: { bpr: 12.5, gearHot: true }, labels: ['gearbox'],
            instr(ctx, host) { ctx.mem.gHost = host; host.appendChild(M12.h('<p class="fb keep"><svg class="ico" viewBox="0 0 24 24"></svg><span>Open the gearbox to see its numbers: two speeds, one ratio, and a surprising amount of heat.</span></p>')); host.querySelector('svg').innerHTML = M12.icons.info; },
            mount(ctx, host) {
              const b = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('target')}<span>Open the gearbox</span>`);
              const box = el('div', { cls: 'gearctl' }); box.hidden = true;
              const open = () => { M12.stage.set({ gearOpen: true, gearHot: false, bpr: 12.5 }); M12.stage.pose('gear'); M12.stage.labels(['sun', 'planet', 'ring']); b.hidden = true; const gh = ctx.mem.gHost || box; gh.innerHTML = ''; gearInstr(ctx, gh); box.hidden = gh !== box; ctx.markTry('n2-gear'); ctx.mem.gearOpened = true; };
              b.addEventListener('click', open); host.append(b, box);
              if (ctx.mem.gearOpened) open();
              ctx.onLeave(() => { M12.stage.set({ gearOpen: false, gearHot: false }); });
            } }
        ]
      },
      engine: {
        h1: 'Three engines you can fly on, or will.',
        body: 'Tap a tick to jump to a real engine. Watch the turbine at the back as you pass 12.',
        state: { bpr: 11, gearOpen: false, gearHot: false, showScale: false }, pose: 'hero', labels: ['lpt', 'gearbox', 'fan'],
        mount(ctx, host) {
          const m = ctx.mem; const card = el('div', { cls: 'ecard', 'aria-live': 'polite' }); const lpt = el('p', { cls: 'fb keep' });
          const cards = [
            [12.5, 'Pratt & Whitney GTF', 'In service since 2016', 'Gear ratio about 3 : 1, bypass ratio about 12, fan about 2.06 m, and only three low-pressure turbine stages where a direct-drive rival needs seven. About 2,100 aircraft fly with it.'],
            [16.5, 'Rolls-Royce UltraFan', 'Demonstrator, first run 2023', 'A 3.56 m (140 inch) fan, the largest ever built: it is sized for wide-bodies, so it dwarfs this single-aisle model. Its gearbox has carried 64 MW (87,000 hp) on test, an aerospace record.'],
            [30, 'CFM RISE', 'In test', 'Takes the next step and removes the casing altogether. That is the next lesson.']
          ];
          const show = v => { const c = cards.reduce((a, b) => Math.abs(b[0] - v) < Math.abs(a[0] - v) ? b : a); const near = Math.abs(c[0] - v) < (c[0] >= 30 ? 2.5 : 1.5);
            card.innerHTML = near ? `<p class="et">${c[1]}</p><p class="es">${c[2]}</p><p class="eb">${c[3]}</p>` : `<p class="es">Bypass ratio ${v.toFixed(1)} · fan ${pr(v).D.toFixed(2)} m</p>`;
            lpt.innerHTML = v >= 12 ? `${M12.ico('tick')}<span>The gearbox pays for itself here: fewer, faster turbine stages (7 → 3).</span>` : `${M12.ico('info')}<span>Direct drive: the turbine turns as slowly as the fan, so it needs seven stages.</span>`; };
          const sl = UI.slider({ name: 'Bypass ratio', min: 5, max: 30, step: .1, value: m.e || 11, big: true, fmt: v => v.toFixed(v < 10 ? 1 : 0) + ' : 1',
            ticks: [{ v: 5, label: '' }, { v: 12.5, label: 'GTF', snap: true }, { v: 16.5, label: 'UltraFan', snap: true }, { v: 30, label: 'RISE', snap: true }],
            onInput: v => { m.e = v; M12.stage.set({ bpr: v }); show(v); } });
          host.append(sl.el, card, lpt); show(m.e || 11);
          if (m.e) M12.stage.set({ bpr: m.e });
        }
      },
      maths: {
        title: 'Why gentle air wins, in four lines',
        sheet(ctx, body) {
          sec(body, 'Step 1 · Thrust', UI.eq({ words: 'thrust is how much air you move each second times how much you speed it up.', eq: '<span class="sym" data-k="F">F</span> = <span class="sym" data-k="m">ṁ</span> · (<span class="sym" data-k="vj">V<sub>j</sub></span> − <span class="sym" data-k="v0">V<sub>0</sub></span>)',
            keys: { F: 'thrust, newtons', m: '“m-dot”: mass of air through the engine each second, kg/s', vj: 'jet speed, m/s', v0: 'flight speed, m/s (231 at cruise)' } }).el);
          sec(body, 'Step 2 · What it costs', UI.eq({ words: 'the power you put into the air is the gain in its kinetic energy. The useful part is thrust times flight speed.', eq: '<span class="sym" data-k="pj">P<sub>jet</sub></span> = ½ · ṁ · (V<sub>j</sub>² − V<sub>0</sub>²) &nbsp;&nbsp; <span class="sym" data-k="pu">P<sub>useful</sub></span> = F · V<sub>0</sub>',
            keys: { pj: 'power given to the air, watts', pu: 'power that actually pushes the aircraft, watts' } }).el);
          sec(body, 'Step 3 · Divide', UI.eq({ words: 'propulsive efficiency is useful power over power spent.', eq: '<span class="sym" data-k="ep">η<sub>p</sub></span> = <span class="frac"><span>2</span><span>1 + V<sub>j</sub>/V<sub>0</sub></span></span>',
            keys: { ep: 'propulsive efficiency: the share of the jet’s energy that pushes the aircraft' }, so: 'the closer the jet speed is to the flight speed, the closer you get to 100%. But at V<sub>j</sub> = V<sub>0</sub> the thrust is zero. To keep the thrust while V<sub>j</sub> falls, ṁ must rise: a bigger fan.' }).el);
          sec(body, 'Step 4 · Where V<sub>j</sub> comes from', h(`<div>${sbs('The fan pressure ratio (FPR) sets how hard the fan squeezes. The squeezed air heats a little, then expands back to outside pressure through the nozzle:')}</div>`),
            UI.eq({ eq: 'T<sub>fan</sub> = T<sub>0</sub> · FPR<sup>0.286/η<sub>f</sub></sup> &nbsp; → &nbsp; V<sub>j</sub> = <span class="sqrt">2·c<sub>p</sub>·T<sub>fan</sub>·(1 − (p<sub>0</sub>/p<sub>fan</sub>)<sup>0.286</sup>)</span>', so: 'squeeze less, and the jet comes out slower.' }).el);
          sec(body, 'Worked example · cruise at Mach 0.78, V<sub>0</sub> = 231 m/s', UI.worked({ steps: [
            ['FPR 1.50: jet speed and efficiency?', '<span class="m">V<sub>j</sub> = 336 m/s → η<sub>p</sub> = 2/(1 + 336/231) = 0.815</span>'],
            ['FPR 1.36?', '<span class="m">V<sub>j</sub> = 312 m/s → η<sub>p</sub> = 0.852</span>'],
            ['Same thrust, 20.8 kN: how much air?', '<span class="m">ṁ = F/(V<sub>j</sub> − V<sub>0</sub>) = 198 kg/s</span> at 1.50, <span class="m">258 kg/s</span> at 1.36. 30% more air.'],
            ['So how big a fan?', 'Area scales with ṁ, diameter with its square root: <span class="m">1.89 m → 2.16 m</span>.'],
            ['What is it worth?', '<span class="m">0.852/0.815</span> = 4.5% less fuel from the fan alone.']
          ], answer: 'A 14% bigger fan, 30% more air, 4.5% less fuel.' }).el);
          const g5 = el('div');
          sec(g5, 'Step 5 · The gearbox', UI.eq({ words: 'star arrangement: carrier held still, the ring turns the fan.', eq: 'ratio = <span class="frac"><span>Z<sub>ring</sub></span><span>Z<sub>sun</sub></span></span> = <span class="frac"><span>98</span><span>32</span></span> = 3.06', so: 'the turbine at 10,000 rpm turns the fan at 3,270 rpm.' }).el,
            UI.eq({ words: 'tip speed check.', eq: 'U<sub>tip</sub> = π · D · N / 60 = π × 2.06 × 3,270 / 60 = 353 m/s', so: 'subsonic on its own; with the flight speed added it is just transonic, as designed.' }).el,
            UI.eq({ words: 'heat: 99.5% efficient sounds perfect.', eq: '0.005 × 22 MW = 110 kW', so: 'fifty kettles boiling inside the gearbox, all day. That oil-cooling load is a real design problem.' }).el);
          body.appendChild(g5);
        }
      },
      try: { where: 'sheet', title: 'Find the best fan', sub: 'One knob, two curves, one surprise.', level: 2, sheet: tryIt, capline: 'The model on the left follows your fan: watch it grow as the pressure ratio falls.',
        state: { bpr: 13, gearOpen: false, showScale: false }, pose: 'side' },
      deeper: { where: 'sheet', title: 'What the research is about', level: 4,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>Low FPR needs variable geometry.</b> At take-off the bypass nozzle of a low-pressure-ratio fan is unchoked and the fan’s operating line drifts toward stall. Fixes are a variable-area nozzle or variable-pitch blades. UltraFan planned variable pitch, which also drops the thrust reverser’s weight; CFM’s open fan has it by nature.</li>
            <li><b>Short inlets and thin nacelles</b> cut drag, but the fan now feels crosswind distortion directly, and there is less wall for acoustic liners.</li>
            <li><b>A reliability lesson.</b> The GTF gearbox has been trouble-free at fleet scale. The long groundings (about 350 aircraft parked on average from 2024 to 2026, peaking above 600) came from contaminated powder metal in high-pressure discs: a materials problem, not the new architecture. The upgraded GTF Advantage was certified in 2025 and enters service in 2026.</li>
            <li><b>Open problems:</b> gearbox heat rejection at 60+ MW, fan–gearbox–shaft dynamics, fan flutter at low pressure ratio, ground clearance under a low wing, and the weight exponent of very large composite fans.</li></ul>`));
          body.appendChild(UI.status('gtf', 'GTF status').el);
          sec(body, 'Read', h(`<ul class="refs">
            <li>Kurzke. <i>Fundamental differences between conventional and geared turbofans.</i> ASME GT2009-59745, 2009.</li>
            <li>Guynn et al. <i>Refined exploration of turbofan design options for an advanced single-aisle transport.</i> NASA/TM-2011-216883, 2011.</li>
            <li>Epstein. <i>Aeropropulsion for commercial aviation in the twenty-first century and research directions needed.</i> AIAA Journal, 2014.</li>
            <li>Cumpsty and Heyes. <i>Jet Propulsion</i>, 3rd ed., chapters 7 and 8. Cambridge, 2015.</li></ul>`));
        } }
    },
    quiz: [
      { level: 1, q: 'Two engines give the same thrust. Engine A moves a lot of air slowly; engine B moves a little air fast. Which wastes less energy?', opts: [
        ['Engine A', true, 'Wasted energy goes with the square of the extra speed, so gentle and wide wins.'],
        ['Engine B', false, 'A fast thin jet leaves a lot of kinetic energy behind in the air.'],
        ['The same; thrust is thrust', false, 'Same thrust, yes; same cost, no. Momentum goes with speed, energy with speed squared.'],
        ['It depends only on the fuel', false, 'Fuel type sets how much heat you get, not how well thrust is made from the jet.']] },
      { level: 2, q: 'What does the gearbox in a geared turbofan do?', opts: [
        ['Lets the fan turn slower than the turbine that drives it', true, 'Each runs at its best speed: slow big fan, fast small turbine.'],
        ['Makes the fan spin faster than the turbine', false, 'The other way round: it is a reduction gear, about 3 to 1.'],
        ['Changes gear during flight like a car', false, 'The ratio is fixed. It is one set of gears, always engaged.'],
        ['Drives the fuel pump', false, 'That is the accessory gearbox, a different and much smaller unit.']] },
      { level: 2, q: 'Flight speed 231 m/s, jet speed 312 m/s. Propulsive efficiency is…', opts: [
        ['74%', false, 'That is V0/Vj. The formula is 2/(1 + Vj/V0).'],
        ['85%', true, '2/(1 + 312/231) = 2/2.35 = 0.85.'],
        ['96%', false, 'You would need a jet only about 8% faster than flight speed: open-fan territory.'],
        ['135%', false, 'Efficiency above 100% is a sign the ratio is upside down.']] },
      { level: 3, q: 'Why does the mission-fuel curve turn back up for very large ducted fans?', opts: [
        ['Propulsive efficiency starts falling', false, 'It keeps rising. The engine alone keeps improving.'],
        ['Nacelle drag and weight grow faster than the efficiency gain', true, 'Both scale with diameter squared or worse, while the efficiency gain flattens.'],
        ['The gearbox overheats', false, 'Gearbox heat is a design challenge, but it is not what bends this curve.'],
        ['The fan tips go subsonic', false, 'Slower tips are a benefit, not a penalty.']] },
      { level: 3, q: 'A star gearbox has a 32-tooth sun and a 98-tooth ring, carrier fixed. The fan (on the ring) turns…', opts: [
        ['3.06 times slower, opposite direction', true, 'Ratio = 98/32; with the carrier fixed the ring reverses.'],
        ['3.06 times slower, same direction', false, 'Same direction is the planetary arrangement (ring fixed, carrier output), and its ratio would be 1 + 98/32 = 4.06.'],
        ['4.06 times slower', false, 'That is the planetary arrangement with these teeth.'],
        ['3.06 times faster', false, 'The small sun drives the big ring, so the output is slower.']] }
    ]
  });
})();
