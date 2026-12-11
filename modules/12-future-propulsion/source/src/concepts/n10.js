/* ================================================================
   n10 · Hypersonic & combined cycles (spec §7 n10) · Scene D
   ================================================================ */
(function () {
  const P = window.PHYS, H = P.hyper, P3 = window.P3, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, clamp = M12.clamp;
  const sec = M12.sec, sb = t => h(`<p class="sbody">${t}</p>`);
  const rm = () => M12.state().rm;
  const C = T => Math.round(T - 273.15);
  const sq = v => v < 10 ? v.toFixed(1) : fmtInt(Math.round(v));

  M12.glossary([
    ['ramjet', 'A jet engine with no compressor: the inlet slows the fast incoming air and that squeezes it. Needs to be moving fast before it works.', 'n10'],
    ['scramjet', 'A supersonic-combustion ramjet: the air stays faster than sound even where the fuel burns.', 'n10'],
    ['stagnation temperature', 'The temperature air reaches when you bring it to a stop: T·(1 + 0.2·M²).', 'n10'],
    ['combined cycle', 'Two engine types sharing one inlet and nozzle, such as a turbojet and a ramjet, with a handover between them.', 'n10'],
    ['thrust pinch', 'The Mach range where the turbojet is fading and the ramjet is not yet strong, so spare thrust is smallest.', 'n10'],
    ['unstart', 'When the burner’s back-pressure pushes the inlet shocks out of the inlet: airflow collapses and thrust vanishes.', 'n10'],
    ['precooler', 'A heat exchanger that chills the incoming air so turbomachinery can survive at high Mach.', 'n10']
  ]);

  const MODE = { turbojet: 'Turbojet', transition: 'Changeover', both: 'Both', ramjet: 'Ramjet', scramjet: 'Scramjet' };
  const LINES = {
    turbojet: 'Turbojet. Too slow for the air to squeeze itself, so a compressor does it.',
    transition: 'Changeover. The turbojet is running out of temperature margin and the ramjet is only just waking up. The hardest minute of the flight.',
    ramjet: 'Ramjet. No moving parts. The inlet slows the air to below the speed of sound, fuel burns, the nozzle speeds it up again.',
    scramjet: 'Scramjet. Slowing the air down would now make it too hot to gain anything by burning. So don’t. Burn it while it is still supersonic. It is inside the engine for about a thousandth of a second.'
  };
  const LBL = { turbojet: ['mode', 'turbojet', 'ramps', 'flap', 'shock'], transition: ['mode', 'pinch', 'flap', 'turbojet', 'shock'], ramjet: ['mode', 'turbojet', 'isolator', 'flame', 'shock'], scramjet: ['mode', 'flame', 'nozzle', 'shock', 'lip'] };

  /* ---------- shared readouts ---------- */
  function airRO(host, opts) {
    const defs = [
      { id: 'sq', label: 'Ram squeeze, real', unit: '×', hl: true, fmt: sq },
      { id: 'id', label: 'Ram squeeze, ideal', unit: '×', fmt: sq },
      { id: 'T', label: 'Air arrives at', unit: '°C', fmt: v => fmtInt(Math.round(v)) }
    ];
    if (opts && opts.eta) defs.push({ id: 'eta', label: 'Ideal ramjet efficiency', unit: '%', fmt: v => String(Math.round(v)) });
    const ro = UI.readouts(defs, { row: !!(opts && opts.row) }); host.appendChild(ro.el);
    return M => { ro.set('sq', H.ramReal(Math.max(M, .01))); ro.set('id', H.ramIdeal(M)); ro.set('T', H.Tt(M) - 273.15); if (opts && opts.eta) ro.set('eta', P3.hyp.ramjetEta(M) * 100); };
  }

  /* ---------- the specific-impulse chart ---------- */
  function ispChart(ctx, getM, o) {
    o = o || {};
    const KINDS = [['turbojet', 'Turbojet', 'ink'], ['ramjet', 'Ramjet', 'hot'], ['scramjet', 'Scramjet', 'acc'], ['rocket', 'Rocket', 'ink3']];
    const cur = {}; KINDS.forEach(k => { const pts = []; for (let M = 0; M <= 8.001; M += .05) { const v = H.isp(k[0], M); pts.push([M, v == null ? null : v]); } cur[k[0]] = pts; });
    return UI.chart({ title: 'Seconds of thrust per kilogram of fuel', unit: 'specific impulse, s', aspect: .7, minH: 200, maxH: 300,
      x: { min: 0, max: 8, label: 'Mach number', ticks: [0, 2, 4, 6, 8] }, y: { min: 0, max: 4000, fmt: v => v ? fmtInt(v) : '0' }, pad: { l: 52, r: 12, t: 14, b: 40 },
      draw(g) {
        const M = getM(); let best = null, bv = -1;
        KINDS.forEach(k => { const v = H.isp(k[0], M); if (v != null && v > bv) { bv = v; best = k[0]; } });
        KINDS.forEach(k => g.line(cur[k[0]], { color: k[2], width: best === k[0] ? 3.5 : 2, alpha: best === k[0] ? 1 : .55 }));
        g.text('Turbojet', 1.3, H.isp('turbojet', 1.3), { color: 'ink', weight: 600, halo: true, dx: 8, dy: -12 });
        g.text('Ramjet', 3.5, 1700, { color: 'hot', weight: 600, halo: true, dy: -14, align: 'center' });
        g.text('Scramjet', 7.9, 1000, { color: 'acc', weight: 600, halo: true, dy: -16, align: 'right' });
        g.text('Rocket', 7.9, 330, { color: 'ink3', weight: 600, halo: true, dy: -14, align: 'right' });
        g.vline(M, { color: 'hot', dash: [], width: 2 });
        if (best) g.dot(M, H.isp(best, M), { color: 'hot', r: 6 });
      },
      summary: () => { const M = getM(); return 'Mach ' + M.toFixed(1) + ': ' + KINDS.map(k => { const v = H.isp(k[0], M); return v == null ? null : `${k[1]} ${fmtInt(Math.round(v))} s`; }).filter(Boolean).join(', ') + '.'; } });
  }

  /* ---------- Try it: fly the handover ---------- */
  function flyInstr(ctx, host) {
    const m = ctx.mem;
    const ro = UI.readouts([{ id: 'M', label: 'Mach number', hl: true, fmt: v => v.toFixed(2) }, { id: 'T', label: 'Compressor inlet', unit: 'K', fmt: v => fmtInt(Math.round(v)) }], { row: true });
    const mb = UI.minibars([{ id: 'tt', label: 'Turbojet heat', color: 'var(--w-hot)' }, { id: 'mg', label: 'Spare thrust', color: 'var(--w-acc)' }]);
    const MODES = [['turbojet', 'ink'], ['both', 'ink2'], ['ramjet', 'hot'], ['scramjet', 'acc']];
    const curves = {}; MODES.forEach(([k]) => { curves[k] = {}; [false, true].forEach(pc => { const pts = []; for (let M = .5; M <= 7.001; M += .05) { const lim = P3.hyp.limits(k, M, pc); pts.push([M, lim ? null : P3.hyp.thrust(k, M, pc) - P3.hyp.drag(M)]); } curves[k][pc] = pts; }); });
    const ch = UI.chart({ title: 'Spare thrust (thrust − drag) by mode', unit: 'illustrative', aspect: .66, minH: 190, maxH: 260, x: { min: .5, max: 7, label: 'Mach number', ticks: [1, 2, 3, 4, 5, 6, 7] }, y: { min: -.6, max: 1.1, fmt: v => v === 0 ? '0' : '' },
      pad: { l: 30, r: 12, t: 14, b: 40 },
      draw(g) {
        const f = m.fly || { M: .8, mode: 'turbojet', pc: false };
        g.hline(0, { color: 'ink3', dash: [] });
        MODES.forEach(([k, c]) => g.line(curves[k][!!f.pc], { color: c, width: k === f.mode ? 3.5 : 1.6, alpha: k === f.mode ? 1 : .45 }));
        g.text('Turbojet', .7, P3.hyp.thrust('turbojet', .7, f.pc) - P3.hyp.drag(.7), { dy: -14, color: 'ink', weight: 600, halo: true });
        g.text('Ramjet', 4.2, P3.hyp.thrust('ramjet', 4.2, f.pc) - P3.hyp.drag(4.2), { dy: -14, color: 'hot', weight: 600, halo: true, align: 'center' });
        g.text('Scram', 6.9, P3.hyp.thrust('scramjet', 6.9, f.pc) - P3.hyp.drag(6.9), { dy: -14, color: 'acc', weight: 600, halo: true, align: 'right' });
        g.vline(6, { color: 'ok', dash: [4, 4] });
        const y = P3.hyp.limits(f.mode, f.M, f.pc) ? -.55 : P3.hyp.thrust(f.mode, f.M, f.pc) - P3.hyp.drag(f.M);
        g.dot(f.M, clamp(y, -.6, 1.1), { color: 'hot', r: 7 });
      },
      summary: () => { const f = m.fly || { M: .8, mode: 'turbojet', pc: false }; return `Mach ${f.M.toFixed(2)}, mode ${MODE[f.mode]}, spare thrust ${(P3.hyp.thrust(f.mode, f.M, f.pc) - P3.hyp.drag(f.M)).toFixed(2)} (illustrative units).`; } });
    host.append(ro.el, mb.el, ch.el);
    m.flyUI = { ro, mb, ch };
  }

  function flyMount(ctx, host) {
    const m = ctx.mem; const HY = P3.hyp;
    const f = m.fly = m.fly || { M: .8, mode: 'turbojet', pc: false, t: 0, state: 'ready', hold: false, wins: {} };
    f.hold = false;
    const fb = UI.feedback('target');
    const goal = UI.goal('Reach <b>Mach 6</b> without breaking a limit. You hold the throttle; you choose the engine.');
    const lights = UI.lights([{ id: 'a', label: 'Mach 6, no precooler' }, { id: 'b', label: 'Mach 6, with precooler' }]);
    const seg = UI.seg({ label: 'Engine mode', value: f.mode, options: [['turbojet', 'Turbojet'], ['both', 'Both'], ['ramjet', 'Ramjet'], ['scramjet', 'Scramjet']], onChange: v => { f.mode = v; push(); ctx.live(`${MODE[v]} selected at Mach ${f.M.toFixed(1)}.`); } });
    const pcT = UI.toggle({ label: 'Precooler', value: f.pc, onChange: v => { f.pc = v; reset(); } });
    const hold = el('button', { type: 'button', cls: 'btn-p p3hold', 'aria-pressed': 'false' }, `${M12.ico('play')}<span>Hold to accelerate</span>`);
    const again = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('replay')}<span>Start again</span>`);
    const timer = el('span', { cls: 'p3timer', 'aria-hidden': 'true' }, '0.0 s');
    const row = el('div', { cls: 'p3row' }); row.append(hold, timer, again);
    const row2 = el('div', { cls: 'p3row' }); row2.append(pcT.el);
    host.append(seg.el, row, fb.el, goal.el, row2, lights.el);
    const on = v => { if (f.state === 'fail' || f.state === 'won') return; f.hold = v; hold.setAttribute('aria-pressed', v); if (v && f.state === 'ready') f.state = 'fly'; };
    hold.addEventListener('pointerdown', e => { e.preventDefault(); hold.setPointerCapture && hold.setPointerCapture(e.pointerId); on(true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => hold.addEventListener(t, () => on(false)));
    hold.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); on(true); } });
    hold.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); on(false); } });
    hold.addEventListener('blur', () => on(false));
    hold.addEventListener('contextmenu', e => e.preventDefault());
    again.addEventListener('click', reset);
    function reset() { Object.assign(f, { M: .8, mode: 'turbojet', t: 0, state: 'ready', hold: false }); seg.set('turbojet'); hold.setAttribute('aria-pressed', 'false'); push(); say(); }
    function push() { M12.stage.set({ mach: f.M, mode: f.mode, precooler: f.pc }); const u = m.flyUI; if (u) { u.ro.set('M', f.M, { nodelta: true }); const Tt = H.Tt(f.M), lim = f.pc ? HY.TJ_LIM_PC : HY.TJ_LIM; u.ro.set('T', Tt, { nodelta: true }); const tjOn = f.mode === 'turbojet' || f.mode === 'both'; u.mb.set('tt', tjOn ? Tt / lim : 0, tjOn ? `${fmtInt(Math.round(Tt))}/${fmtInt(lim)} K` : 'shut away'); const mg = HY.thrust(f.mode, f.M, f.pc) - HY.drag(f.M); u.mb.set('mg', clamp(mg / 1.1, 0, 1), mg > 0 ? '+' + mg.toFixed(2) : mg.toFixed(2)); u.ch.redraw(); } timer.textContent = 'Mach ' + f.M.toFixed(2) + ' · ' + f.t.toFixed(1) + ' s'; }
    let lastMsg = '';
    function say() {
      let msg, ok = false;
      const mg = HY.thrust(f.mode, f.M, f.pc) - HY.drag(f.M);
      if (f.state === 'won') { msg = `Mach 6 in <b>${f.t.toFixed(1)} s</b>${f.pc ? ' with the precooler. Look how long the turbojet could stay on: the pinch almost vanishes. That is the whole case for precooling, and why its failure to reach a flying engine hurt.' : '. You flew the handover: turbojet, both through the pinch, ramjet, then scramjet. Now switch the precooler on and fly it again.'}`; ok = true; }
      else if (f.state === 'fail') msg = `<b>${f.fail}</b> Press “Start again”.`;
      else if (f.state === 'ready') msg = 'Hold the button. Watch the spare-thrust dot: above the line you speed up, below it you slow down.';
      else if (mg < 0 && f.hold) msg = f.mode === 'ramjet' && f.M < 2.6 ? 'The ramjet cannot make thrust yet. You are decelerating.' : f.mode === 'scramjet' && f.M < 5.3 ? 'The scramjet cannot make thrust yet. You are decelerating.' : f.mode === 'turbojet' ? 'The turbojet is fading: not enough spare thrust. Try another mode.' : 'Thrust below drag here. Is another mode stronger?';
      else if (f.mode === 'turbojet' && H.Tt(f.M) > (f.pc ? HY.TJ_LIM_PC : HY.TJ_LIM) * .9) msg = 'Compressor inlet near its limit. Hand over soon.';
      else if (f.mode === 'both' && f.M > 2.5 && f.M < 3.4) msg = '<b>The thrust pinch.</b> Both engines running, neither strong. This is the slow part of every combined-cycle flight.';
      else msg = `${MODE[f.mode]} at Mach ${f.M.toFixed(1)}.`;
      if (msg !== lastMsg) { lastMsg = msg; fb.set(msg, ok); }
    }
    ctx.frame(dt => {
      if (f.state !== 'fly') return false;
      dt = Math.min(dt, .1);
      const lim = HY.limits(f.mode, f.M, f.pc);
      if (lim) { f.state = 'fail'; f.fail = lim; f.hold = false; hold.setAttribute('aria-pressed', 'false'); push(); say(); ctx.live(lim); return false; }
      if (f.hold) {
        const mg = HY.thrust(f.mode, f.M, f.pc) - HY.drag(f.M);
        f.M = clamp(f.M + .62 * mg * dt, .5, 7); f.t += dt;
        if (f.M >= 6) { f.M = 6; f.state = 'won'; f.hold = false; hold.setAttribute('aria-pressed', 'false'); f.wins[f.pc ? 'b' : 'a'] = Math.min(f.wins[f.pc ? 'b' : 'a'] || 1e9, f.t); lights.set(f.pc ? 'b' : 'a', true, f.t.toFixed(1) + ' s'); ctx.markTry('n10'); goal.done(true); ctx.live(`Mach 6 reached in ${f.t.toFixed(1)} seconds.`); }
        push();
      }
      say();
      return f.hold;
    });
    if (f.wins.a) lights.set('a', true, f.wins.a.toFixed(1) + ' s'); if (f.wins.b) lights.set('b', true, f.wins.b.toFixed(1) + ' s');
    if (f.wins.a || f.wins.b) goal.done(true);
    if (f.state === 'fly') f.state = 'ready';
    push(); say();
    /* harder: typed */
    const hv = el('div');
    const mk = (q, lo, hi, unit, okTxt, hint) => {
      const d = el('div', { cls: 'p3q' });
      d.innerHTML = `<p class="sbody">${q}</p><div class="p3in"><input type="number" inputmode="decimal" step="any" aria-label="${unit}"><span>${unit}</span><button type="button" class="btn-os">Check</button></div><p class="fb keep" aria-live="polite"></p>`;
      const inp = d.querySelector('input'), out = d.querySelector('.fb');
      const go = () => { const v = parseFloat(String(inp.value).replace(/,/g, '')); const ok = v >= lo && v <= hi; out.innerHTML = isNaN(v) ? 'Type a number.' : ok ? `${M12.ico('tick')}<span>${okTxt}</span>` : `${M12.ico('info')}<span>${hint}</span>`; out.classList.toggle('ok', ok); };
      d.querySelector('button').addEventListener('click', go); inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
      return d;
    };
    hv.append(mk('At what Mach number does the stagnation temperature reach <b>1,000 K</b> (outside air 216.65 K)?', 4.2, 4.3, 'Mach', '<b>Yes: Mach 4.25.</b> M = √((1,000/216.65 − 1)/0.2).', 'Solve T<sub>t</sub> = T·(1 + 0.2·M²) for M.'),
      mk('What is the ideal ramjet efficiency there?', 77, 79, '%', '<b>Yes: about 78%.</b> η = 1 − T/T<sub>t</sub> = 1 − 216.65/1,000.', 'Use η = 1 − T/T<sub>t</sub>.'));
    host.appendChild(UI.fold(5, hv, 'Harder: two numbers to work out (PhD)'));
    host.appendChild(h('<p class="model-note"><svg class="ico" viewBox="0 0 24 24" data-i="info"></svg><span>Illustrative thrust and drag curves, shaped to show the handover, not data for any real vehicle. Mach climbs only while you hold; let go and it holds steady.</span></p>'));
    host.appendChild(UI.away({ title: 'Your hand out of a car window.', need: 'a passenger seat, a quiet road and a driver.',
      do: 'At 30 km/h hold your hand flat, palm forward, just outside the open window. Then feel it again at 60 km/h.',
      see: 'At twice the speed the push is about four times as hard.', why: 'The squeeze the air gives you grows with speed squared. At Mach 3 that squeeze is thirty times atmospheric pressure: a whole compressor’s worth, for free.',
      safety: 'Passengers only, never the driver. Keep your hand close to the car, below the mirror, and pull it in near anything at the roadside.' }).el);
    if (M12.paint) M12.paint(host);
    ctx.onLeave(() => { f.hold = false; if (f.state === 'fly') f.state = 'ready'; });
  }

  /* ---------- hook control (in the instruments on wide screens so it is never below the fold) ---------- */
  function hookCtl(ctx, host) {
    const m = ctx.mem; const fb = UI.feedback('info');
    const sl = UI.slider({ name: 'Mach number', min: .3, max: 3.2, step: .01, value: m.hM || .8, big: true, pulse: !m.hDrag, fmt: v => 'Mach ' + v.toFixed(1),
      ticks: [{ v: .8, label: 'airliner', snap: true }, { v: 2, label: 'Concorde', snap: true }, { v: 3, label: 'Mach 3', snap: true }],
      onInput: v => { m.hDrag = true; m.hM = v; M12.stage.set({ mach: v }); m.hookRO && m.hookRO(v); upd(); } });
    function upd() {
      const v = m.hM || .8, r = H.ramReal(v);
      if (v >= 2.9) fb.set(`The air arrives squeezed <b>${Math.round(r)} times</b> and at <b>${C(H.Tt(v))} °C</b>, before any machine has touched it. A modern airliner’s whole compressor manages about 40 to 50.`, true);
      else if (v > 1.05) fb.set(`Faster than sound: shock waves on the ramps now do the squeezing. ×${sq(r)} so far.`);
      else fb.set('Drag the speed up. Watch the squeeze and the temperature of the arriving air.');
    }
    host.append(sl.el, fb.el); upd();
  }

  M12.concept('n10', {
    scene: 'D', pose: 'side', wait: true, refs: 4,
    nudge: 'You have met every lever and both frontiers. Last idea: how do engineers choose between them, when everything affects everything?',
    parts: {
      hook: {
        h1: 'At Mach 3, the sky is your compressor.',
        like: 'Hold your hand out of a car window: the air pushes back. Double the speed and it pushes four times as hard.',
        body: 'A jet engine spends half its length squeezing air before it can burn fuel. But air that hits an inlet at three times the speed of sound has nowhere to go. It piles up and squeezes itself, about 30 times over. That is as much as a whole modern compressor, from a shaped hole with no moving parts.',
        state: ctx => ({ mach: ctx.mem.hM || .8, mode: null, precooler: false }), pose: 'side', labels: ['mode', 'turbojet', 'ramps'],
        instr(ctx, host) { if (ctx.wide()) hookCtl(ctx, host); ctx.mem.hookRO = airRO(host, { row: true }); ctx.mem.hookRO(ctx.mem.hM || .8); },
        mount(ctx, host) { if (!ctx.wide()) hookCtl(ctx, host); }
      },
      intuition: {
        steps: [
          { h1: 'One slider, four engines.',
            body: 'Drag the speed from a standing start to Mach 8. The flap switches the air between ducts, the turbojet hides away, and the flame changes shape.',
            state: ctx => ({ mach: ctx.mem.iM || .8, mode: null, precooler: false }), pose: 'side', labels: LBL.turbojet,
            instr(ctx, host) {
              const m = ctx.mem; const upd = airRO(host, { eta: true, row: true });
              const ch = ispChart(ctx, () => m.iM || .8); host.appendChild(ch.el);
              m.intUpd = M => { upd(M); ch.redraw(); }; m.intUpd(m.iM || .8);
            },
            mount(ctx, host) {
              const m = ctx.mem; let lastMode = null;
              const chips = el('div', { cls: 'p3modes', 'aria-hidden': 'true' }, ['turbojet', 'transition', 'ramjet', 'scramjet'].map(k => `<span data-k="${k}">${MODE[k]}</span>`).join(''));
              const line = el('p', { cls: 'sbody', 'aria-live': 'polite' });
              const like = el('p', { cls: 'like2' }, 'Like keeping a match alight in a hurricane, with a thousandth of a second to do it.');
              const pred = UI.predict({ q: 'Stop Mach 6 air in an inlet. How hot does it get?', options: ['about −50 °C: it is cold up there', 'about room temperature', 'about 1,500 °C: hotter than lava'], correct: 2, done: m.ipred, skippable: true,
                explain: 'All that speed turns into heat when you stop it. Drag to Mach 6 and read “Air arrives at”.', onReveal: i => { m.ipred = i == null ? true : i; box.hidden = false; } });
              const box = el('div'); box.hidden = !m.ipred;
              const sl = UI.slider({ name: 'Mach number', min: 0, max: 8, step: .01, value: m.iM || .8, big: true, pulse: !m.iDrag, fmt: v => 'Mach ' + v.toFixed(1),
                ticks: [{ v: 0, label: '0' }, { v: 2.5, label: '2.5', snap: true }, { v: 3.5, label: '3.5', snap: true }, { v: 5.5, label: '5.5', snap: true }, { v: 8, label: '8' }],
                valueText: v => `Mach ${v.toFixed(1)}, ${MODE[H.mode(v)]}`,
                onInput: v => { m.iDrag = true; m.iM = v; M12.stage.set({ mach: v }); upd(); } });
              function upd() {
                const M = m.iM || .8, md = H.mode(M);
                m.intUpd && m.intUpd(M);
                chips.querySelectorAll('span').forEach(s => s.classList.toggle('on', s.dataset.k === md));
                if (md !== lastMode) { lastMode = md; line.textContent = LINES[md]; M12.stage.labels(LBL[md]); if (m.iDrag) ctx.live(LINES[md]); }
                like.hidden = md !== 'scramjet';
                if (M >= 7.9) m.sawAll = true;
              }
              box.append(chips, sl.el, line, like);
              host.append(pred.el, box); upd();
            } }
        ]
      },
      engine: {
        h1: 'Two engines sharing one front door.',
        body: 'A turbojet for the slow part and a ramjet for the fast part, sharing one inlet and one nozzle. A flap decides which one gets the air.',
        state: ctx => ({ mach: 3.0, mode: null, precooler: !!ctx.mem.pcOn }), pose: 'side', labels: ['mode', 'ramps', 'flap', 'isolator', 'struts', 'nozzle'],
        mount(ctx, host) {
          const m = ctx.mem;
          const cards = [
            ['Turbine-based combined cycle', 'Hermeus · as of late 2026', 'A turbojet and a ramjet sharing an inlet and nozzle. Hermeus is developing one. As of late 2026 its uncrewed Quarterhorse Mk 2.1 has flown supersonic (Mach 1.21, May 2026) on an ordinary fighter engine; Mach 3 is targeted for 2027, and the handover to a ramjet in flight is planned for a later aircraft before 2030.'],
            ['Precooled engines', 'Reaction Engines · 1989 to 2024', 'Chill the incoming air so the turbomachinery survives to Mach 5. Reaction Engines designed a precooler to chill air from about 1,000 °C to about −150 °C in about a hundredth of a second; in a 2019 test at Mach 5 conditions it quenched air above 1,000 °C in under a twentieth of a second. The company went into administration in October 2024 after failing to raise new funding: a brilliant component is not yet an engine, and an engine is not yet a business.'],
            ['Rotating-detonation ramjets', 'See idea 11', 'Being tested as a way to shorten the burner and start the ramjet at lower Mach, which would narrow the thrust pinch.']
          ];
          let i = 0; const card = el('div', { cls: 'ecard p3card', 'aria-live': 'polite' }), nav = el('div', { cls: 'p3dots' });
          const show = () => { const c = cards[i]; card.innerHTML = `<p class="et">${c[0]}</p><p class="es">${c[1]}</p><p class="eb">${c[2]}</p>`; nav.querySelectorAll('button.d').forEach((b, j) => b.setAttribute('aria-current', j === i)); if (i === 1 && !m.pcOn) { pc.set(true, true); } };
          const prev = el('button', { type: 'button', cls: 'sib p3nav', 'aria-label': 'Previous card' }, M12.ico('chevL')), next = el('button', { type: 'button', cls: 'sib p3nav', 'aria-label': 'Next card' }, M12.ico('chev'));
          prev.addEventListener('click', () => { i = (i + 2) % 3; show(); }); next.addEventListener('click', () => { i = (i + 1) % 3; show(); });
          nav.appendChild(prev); cards.forEach((c, j) => { const b = el('button', { type: 'button', cls: 'd', 'aria-label': c[0] }, '<i></i>'); b.addEventListener('click', () => { i = j; show(); }); nav.appendChild(b); }); nav.appendChild(next);
          const pc = UI.toggle({ label: 'Precooler', value: !!m.pcOn, onChange: v => { m.pcOn = v; M12.stage.set({ precooler: v }); if (v) { M12.stage.pose('side'); M12.stage.labels(['precooler', 'turbojet', 'flap']); } } });
          host.append(card, nav, pc.el);
          show();
          host.appendChild(UI.wait({ q: 'At Mach 3.2, the SR-71’s engines made less than a fifth of its thrust.', p: 'By its designers’ own account, about 54% of the push came from the inlet, about 29% from the exhaust ejector, and only about 17% from the turbojet in the middle. At high Mach the “engine” is the whole shaped duct. The machinery inside is almost a passenger.',
            show: () => { M12.stage.set({ mach: 3.2 }); M12.stage.pose('side'); M12.stage.labels(['ramps', 'shock', 'nozzle', 'turbojet']); } }).el);
        }
      },
      maths: {
        title: 'Why the air squeezes itself, and why it gets too hot',
        sheet(ctx, body) {
          const m = ctx.mem; m.mm = m.mm || 3;
          sec(body, 'Step 1 · Stop the air and it heats up', UI.eq({ words: 'the temperature air reaches when you bring it to a stop.', eq: '<span class="sym" data-k="tt">T<sub>t</sub></span> = <span class="sym" data-k="t">T</span> · (1 + <span class="frac"><span>γ − 1</span><span>2</span></span> · <span class="sym" data-k="m">M</span>²) = T · (1 + 0.2 · M²)', keys: { tt: 'stagnation temperature, K', t: 'outside air temperature: 216.65 K in the stratosphere', m: 'flight Mach number' }, so: 'Mach 3 → 607 K (334 °C). Mach 5 → 1,300 K. Mach 6 → 1,777 K.' }).el);
          sec(body, 'Step 2 · The ideal squeeze', UI.eq({ words: 'slow the air without losses and its pressure rises by', eq: '<span class="frac"><span>p<sub>t</sub></span><span>p</span></span> = (1 + 0.2 · M²)<sup>3.5</sup>', so: 'Mach 3 → 36.7. Mach 5 → 529.' }).el);
          sec(body, 'Step 3 · Shocks take a cut', UI.eq({ words: 'a standard estimate of how much pressure the inlet keeps (Mach 1 to 5).', eq: '<span class="sym" data-k="pi">π<sub>d</sub></span> ≈ 1 − 0.075 · (M − 1)<sup>1.35</sup>', keys: { pi: 'inlet pressure recovery: the share of the ideal squeeze that survives the shocks' }, so: 'Mach 3 → 0.81, so the real squeeze is 36.7 × 0.81 = 29.7.' }).el);
          sec(body, 'Step 4 · The ideal ramjet', UI.eq({ words: 'the Brayton formula, with the ram squeeze as the only compressor.', eq: 'η = 1 − <span class="frac"><span>T</span><span>T<sub>t</sub></span></span> = 1 − <span class="frac"><span>1</span><span>1 + 0.2 · M²</span></span>', so: 'Mach 0.8 → 11%. Mach 2 → 44%. Mach 3 → 64%. Mach 5 → 83%. Useless when slow, superb when fast, and it cannot start itself. Hence combined cycles.' }).el);
          /* interactive: T_t and the burn room */
          const ch = UI.chart({ title: 'How hot the air is before you add any fuel', unit: 'K', aspect: .62, minH: 220, maxH: 320, x: { min: 0, max: 8, label: 'Mach number', ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8] }, y: { min: 0, max: 3200, fmt: v => fmtInt(v) },
            draw(g) {
              g.ctx.save(); g.ctx.fillStyle = g.col('hot'); g.ctx.globalAlpha = .1; g.ctx.fillRect(g.X(0), g.Y(3200), g.X(8) - g.X(0), g.Y(2500) - g.Y(3200)); g.ctx.restore();
              g.text('air starts to fall apart (dissociate)', .2, 2850, { color: 'hot', halo: true });
              g.hline(1900, { color: 'ink3' }); g.text('turbine limit ≈ 1,900 K', .2, 1900, { dy: -12, color: 'ink2', halo: true });
              g.hline(700, { color: 'ink3' }); g.text('turbojet compressor limit ≈ 700 K', .2, 700, { dy: -12, color: 'ink2', halo: true });
              const pts = []; for (let M = 0; M <= 8.001; M += .05) pts.push([M, H.Tt(M)]); g.line(pts, { color: 'hot', width: 3 });
              g.vline(m.mm, { color: 'acc', dash: [] }); g.dot(m.mm, H.Tt(m.mm), { color: 'acc', r: 7 });
              const lab = `${fmtInt(Math.round(H.Tt(m.mm)))} K · squeeze ×${sq(H.ramReal(m.mm))} · ramjet ${Math.round(P3.hyp.ramjetEta(m.mm) * 100)}%`;
              g.text(lab, m.mm, H.Tt(m.mm), { dx: m.mm > 4 ? -12 : 12, dy: m.mm > 4 ? -4 : 14, align: m.mm > 4 ? 'right' : 'left', color: 'ink', weight: 600, mono: true, halo: true });
            },
            summary: () => `Mach ${m.mm.toFixed(1)}: stagnation temperature ${fmtInt(Math.round(H.Tt(m.mm)))} K, ideal squeeze ${sq(H.ramIdeal(m.mm))}, real ${sq(H.ramReal(m.mm))}, ideal ramjet efficiency ${Math.round(P3.hyp.ramjetEta(m.mm) * 100)}%.` });
          const s = UI.slider({ name: 'Mach number', min: 0, max: 8, step: .05, value: m.mm, fmt: v => 'Mach ' + v.toFixed(2), ticks: [{ v: 3, label: '3', snap: true }, { v: 4.25, label: '4.25', snap: true }, { v: 6, label: '6', snap: true }],
            onInput: v => { m.mm = v; ch.redraw(); } });
          body.append(ch.el, s.el);
          sec(body, 'Step 5 · Why turbojets fade (worked example)', UI.worked({ title: 'Mach 3, compressor pressure ratio 10, compressor efficiency 0.85', steps: [
            ['Compressor inlet temperature?', '<span class="m">T<sub>t2</sub> = 607 K</span> (Step 1)'],
            ['Compressor exit temperature?', '<span class="m">T<sub>t3</sub> = 607 × (1 + (10<sup>0.286</sup> − 1)/0.85) ≈ 1,270 K</span>'],
            ['If the turbine takes 1,900 K, how much can the burner add?', '<span class="m">1,900 − 1,270 = 630 K</span>, against about 1,150 K at subsonic cruise.']], answer: 'Thrust per kilogram of air falls while drag and heat climb. By Mach 3.5 to 4 there is almost no room left to add fuel.' }).el);
          sec(body, 'Step 6 · Why scramjets burn supersonic', sb('At Mach 6, stopping the air gives 1,777 K before any fuel is added; at Mach 8, 2,990 K, where air starts to fall apart (dissociate) and soaks up the heat you add instead of expanding with it. Keep the flow at about Mach 2 to 3 inside the engine and the temperature stays workable. The price: the air crosses the burner in about a millisecond.'));
          if (M12.paint) M12.paint(body);
        }
      },
      try: {
        h1: 'Fly the handover.',
        body: 'Hold to accelerate. Pick the engine. Speed rises only while thrust beats drag, and each engine has a limit.', level: 2,
        state: ctx => { const f = ctx.mem.fly || {}; return { mach: f.M || .8, mode: f.mode || 'turbojet', precooler: !!f.pc }; }, pose: 'side', labels: ['mode', 'turbojet', 'pinch', 'flame'],
        instr: flyInstr, mount: flyMount
      },
      deeper: { where: 'sheet', title: 'What the research is about', level: 5,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>Inlet operability:</b> starting and unstart, the shock-on-lip design Mach, boundary-layer bleed, variable geometry, and the length of the isolator’s shock train (Billig’s correlation).</li>
            <li><b>Supersonic mixing and flame holding:</b> residence time about 1 ms against ignition delays of the same order; cavities, struts, hydrogen’s advantage; dual-mode operation with thermal choking and the ram-to-scram transition.</li>
            <li><b>Thermal protection and fuel as coolant:</b> endothermic hydrocarbon fuels crack in the walls and absorb heat; the engine’s cooling need can exceed the fuel flow needed for thrust.</li>
            <li><b>Airframe and engine are one thing:</b> the forebody is the compressor, the afterbody is the nozzle, and thrust is a small difference between two huge forces. A 1% error in either is a large error in net thrust.</li>
            <li><b>Flown:</b> X-43A (Mach 9.6, hydrogen, about 10 s of scramjet power, 2004), X-51A (Mach 5.1, hydrocarbon, about 4 minutes of scramjet power, 2013). No air-breathing vehicle has yet flown from a runway on a turbine and handed over to a scramjet.</li></ul>`));
          sec(body, 'Read', h(`<ul class="refs">
            <li>Heiser and Pratt. <i>Hypersonic Airbreathing Propulsion.</i> AIAA, 1994.</li>
            <li>Curran and Murthy (eds.). <i>Scramjet Propulsion.</i> AIAA, 2000.</li>
            <li>Varvill and Bond. <i>A comparison of propulsion concepts for SSTO reusable launchers.</i> Journal of the British Interplanetary Society, 2003.</li>
            <li>Urzay. <i>Supersonic combustion in air-breathing propulsion systems for hypersonic flight.</i> Annual Review of Fluid Mechanics, 2018.</li></ul>`));
        } }
    },
    quiz: [
      { level: 1, q: 'Why does a ramjet need no compressor?', opts: [
        ['At high speed the incoming air squeezes itself as the inlet slows it down', true, 'Speed is traded for pressure.'],
        ['It carries compressed air in tanks', false, 'That would be a rocket-like system.'],
        ['It does not need pressure to work', false, 'It needs it; it just gets it for free.'],
        ['It has a hidden electric compressor', false, 'No moving parts at all.']] },
      { level: 1, q: 'Why can’t a ramjet take off by itself?', opts: [
        ['Standing still, there is no ram squeeze, so no useful thrust', true, 'Its efficiency is 1 − 1/(1 + 0.2·M²): about zero at low speed.'],
        ['It is too heavy', false, 'Ramjets are light.'],
        ['Runways are too short', false, 'The problem is physics, not runway.'],
        ['It burns the wrong fuel', false, 'It can burn ordinary jet fuel.']] },
      { level: 2, q: 'What is different about a scramjet?', opts: [
        ['The air stays supersonic all the way through, including where the fuel burns', true, 'Slowing it to subsonic at Mach 6+ would overheat it.'],
        ['It uses two fuels', false, 'One fuel.'],
        ['It has a bigger compressor', false, 'It has none.'],
        ['It only works in space', false, 'It needs air.']] },
      { level: 5, q: 'At Mach 5 and 216.65 K, stagnation temperature is…', opts: [
        ['433 K', false, 'That is roughly Mach 2.2.'],
        ['1,300 K', true, '216.65 × (1 + 0.2 × 25) = 216.65 × 6.'],
        ['5,416 K', false, 'That is T × M². The formula has a factor 0.2 and a 1.'],
        ['216.65 K', false, 'That is the static temperature of the air outside.']] },
      { level: 5, q: 'What is the “thrust pinch” in a turbine-based combined cycle?', opts: [
        ['The nozzle is too narrow', false, 'It is not a geometric throat.'],
        ['Around Mach 2.5 to 3.5 the turbojet is fading and the ramjet is not yet strong, so spare thrust is smallest just where drag is high', true, 'Bridging it is the central design problem: bigger turbojet, precooling, or a ramjet that starts earlier.'],
        ['The fuel line is squeezed by heat', false, 'Not the meaning of the term.'],
        ['Shock waves pinch the airframe', false, 'Shocks are in the inlet by design.']] }
    ]
  });
})();
