/* ================================================================
   n9 · Pressure-gain & detonation combustion (spec §7 n9) · Scene C
   ================================================================ */
(function () {
  const P = window.PHYS, P3 = window.P3, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, clamp = M12.clamp, lerp = M12.lerp;
  const sec = M12.sec, sbs = t => `<p class="sbody">${t}</p>`, sb = t => h(sbs(t));
  const TAU = Math.PI * 2;
  const rm = () => M12.state().rm;

  M12.glossary([
    ['detonation', 'A flame locked to a shock wave, travelling faster than sound, about 2 km/s in hydrogen–air.', 'n9'],
    ['deflagration', 'Ordinary burning: a flame that creeps forward by heating the gas next to it, below a few metres a second.', 'n9'],
    ['pressure-gain combustion', 'Burning that raises the pressure of the gas instead of losing a little of it.', 'n9'],
    ['rotating detonation engine', 'An annular burner in which one or more detonation waves chase round the ring (RDE).', 'n9'],
    ['Chapman–Jouguet speed', 'The speed a steady detonation settles at, set mainly by the mixture’s energy.', 'n9'],
    ['Humphrey cycle', 'An ideal cycle that adds heat at constant volume: the simple stand-in for detonation.', 'n9']
  ]);

  /* ---------- the hook control: one spark (in the instruments on wide so it is never below the fold) ---------- */
  function sparkCtl(ctx, host) {
    const m = ctx.mem; const b = el('button', { type: 'button', cls: 'btn-p p3spark' }, `<span class="spk" aria-hidden="true"></span><span>${m.lit ? 'Light it again' : 'Light the ring'}</span>`);
    const fb = UI.feedback('info'); fb.el.hidden = !m.lit;
    const light = () => {
      if (m.lit) { M12.stage.set({ lit: false }); }
      setTimeout(() => { M12.stage.set({ lit: true }); m.lit = true; m.hookUpd && m.hookUpd(true); M12.stage.labels(['front', 'fresh', 'exhaust', 'burned']); b.querySelector('span:last-child').textContent = 'Light it again'; b.classList.remove('btn-p'); b.classList.add('btn-o'); fb.el.hidden = false;
        fb.set('One spark, once. Now the wave lights the fresh mixture in front of it, and the injectors refill the ring behind it. <b>On screen one lap takes 2.4 s. In the metal it takes a quarter of a millisecond.</b>', true); ctx.live('The ring is lit. A detonation wave races round it.'); }, m.lit ? 80 : 0);
    };
    b.addEventListener('click', light);
    if (m.lit) { b.classList.remove('btn-p'); b.classList.add('btn-o'); }
    P3.lightRing = light; ctx.onLeave(() => { if (P3.lightRing === light) P3.lightRing = null; });
    host.append(b, fb.el);
    if (m.lit) fb.set('One spark, once. Then the wave keeps itself going, about 4,000 laps a second.', true);
  }

  /* ---------- the hook readouts ---------- */
  function hookInstr(ctx, host) {
    if (ctx.wide()) sparkCtl(ctx, host);
    const ro = UI.readouts([
      { id: 'v', label: 'Speed of the flame front', unit: 'm/s', hl: true, fmt: v => fmtInt(Math.round(v / 10) * 10) },
      { id: 'f', label: 'Laps each second (about)', fmt: v => fmtInt(Math.round(v / 10) * 10) },
      { id: 's', label: 'Slowed down for you (about)', unit: '×', fmt: v => fmtInt(Math.round(v / 1000) * 1000) }
    ]);
    host.appendChild(ro.el); ctx.mem.hookRO = ro;
    const rows = Array.from(ro.el.children);
    const note = h('<p class="p3unlit">Fresh fuel and air are waiting in the ring. Nothing moves until you light it.</p>'); host.appendChild(note);
    ctx.mem.hookUpd = lit => {
      rows.forEach((r, i) => { if (i) r.hidden = !lit; }); note.hidden = !!lit;
      if (!lit) { ro.set('v', 0, { nodelta: true }); rows[0].querySelector('.dl').textContent = ''; rows[0].querySelector('.l span').textContent = 'Speed of the flame front · not lit yet'; return; }
      rows[0].querySelector('.l span').textContent = 'Real speed of the front (about)';
      ro.set('v', P3.rde.D('H2'), { nodelta: true }); ro.set('f', P3.rde.freq(1, 'H2'), { nodelta: true }); ro.set('s', P3.rde.slow('H2'), { nodelta: true }); };
    ctx.mem.hookUpd(!!ctx.mem.lit);
  }

  /* ---------- intuition A: two tubes, slow fire and fast fire ---------- */
  function tubes(ctx, host) {
    const m = ctx.mem; const S = { t: 0, run: false, slow: false, done: !!m.tubesDone };
    const DUR = .55, SLOWK = 14;
    const cv = P3.canvas({ cls: 'p3tubes', label: 'Two tubes of fuel and air. Top: an ordinary flame creeps along with no pressure rise. Bottom: a detonation crosses the tube almost instantly and the pressure behind it jumps about 15 times.', h: w => Math.max(320, Math.min(380, w * 1.05)), draw });
    function draw(g, W, H, col) {
      const padL = 12, padR = 12, tw = W - padL - padR, th = 30;
      const rows = [{ y: 30, name: 'Ordinary flame', sub: 'deflagration', kind: 'def' }, { y: 30 + (H - 30) / 2, name: 'Detonation', sub: 'shock + flame, locked', kind: 'det' }];
      rows.forEach(r => {
        const x0 = padL, y0 = r.y + 8;
        P3.txt(g, r.name, x0, r.y - 8, { color: col('ink'), w: 600, size: 15 });
        const lit = S.run || S.done;
        P3.txt(g, lit ? (r.kind === 'det' ? '≈ 1,970 m/s' : '≈ 2 m/s') : r.sub, W - padR, r.y - 8, lit ? { color: r.kind === 'det' ? col('hot') : col('ink2'), align: 'right', mono: true, w: 600 } : { color: col('ink3'), align: 'right' });
        /* front position */
        let fx;
        const k = S.done && !S.run ? 1 : clamp(S.t / DUR, 0, 1);
        if (r.kind === 'det') fx = (S.run || S.done) ? k : 0;
        else fx = (S.run || S.done) ? Math.min(.035, S.t * .0007 * (S.slow ? 1 : 1) + .006) : 0;
        /* tube */
        P3.rr(g, x0, y0, tw, th, 8); g.fillStyle = 'rgba(63,156,255,.28)'; g.fill();
        if (S.run || S.done) { g.save(); P3.rr(g, x0, y0, tw, th, 8); g.clip();
          const bx = x0 + tw * fx; const gr = g.createLinearGradient(x0, 0, bx, 0);
          if (r.kind === 'det') { gr.addColorStop(0, '#7a2c0c'); gr.addColorStop(Math.max(0, 1 - .25 / Math.max(fx, .01)), '#ff7a2e'); gr.addColorStop(1, '#fff1d6'); }
          else { gr.addColorStop(0, '#a8461a'); gr.addColorStop(1, '#ff9a3c'); }
          g.fillStyle = gr; g.fillRect(x0, y0, tw * fx, th); g.restore();
          /* the front */
          g.save(); g.shadowColor = r.kind === 'det' ? '#fff' : '#ff9a3c'; g.shadowBlur = 12; g.fillStyle = r.kind === 'det' ? '#ffffff' : '#ffb36b'; g.fillRect(bx - 2, y0 - 3, 4, th + 6); g.restore();
        }
        g.strokeStyle = col('line'); g.lineWidth = 1; P3.rr(g, x0, y0, tw, th, 8); g.stroke();
        /* pressure along the tube, right now */
        const py0 = y0 + th + 14, ph = Math.max(54, (H - 30) / 2 - th - 58), pyb = py0 + ph;
        g.strokeStyle = col('line'); g.beginPath(); g.moveTo(x0, pyb + .5); g.lineTo(x0 + tw, pyb + .5); g.stroke();
        const Y = p => pyb - (p - .8) / (16 - .8) * ph;
        g.setLineDash([3, 4]); g.beginPath(); g.moveTo(x0, Y(1)); g.lineTo(x0 + tw, Y(1)); g.stroke(); g.setLineDash([]);
        g.strokeStyle = r.kind === 'det' ? col('hot') : col('ink2'); g.lineWidth = 2.5; g.beginPath();
        for (let i = 0; i <= 120; i++) { const u = i / 120; let p = 1;
          if (S.run || S.done) { if (r.kind === 'det') { if (u <= fx && fx > 0) { const d = (fx - u); p = 1 + 14 * Math.exp(-d / .06) + 3.2 * (1 - Math.exp(-d / .02)) * Math.exp(-d / .5); } }
            else { if (u < fx) p = .95; } }
          const x = x0 + u * tw; i ? g.lineTo(x, Y(p)) : g.moveTo(x, Y(p)); }
        g.stroke();
        P3.txt(g, 'pressure', x0, py0 - 2, { color: col('ink3') });
        if (r.kind === 'det' && (S.run || S.done) && fx > .08) P3.txt(g, '≈ 15×', x0 + tw * fx - 6, Y(15) + 2, { color: col('hot'), align: 'right', mono: true, w: 600 });
        if (r.kind === 'def' && (S.run || S.done)) P3.txt(g, '≈ 0.95×: a little lost', x0 + tw, Y(1) - 14, { color: col('ink2'), align: 'right', mono: false });
        /* speeds */
        /* slow-motion anatomy */
        if (r.kind === 'det' && S.slow && (S.run || S.done) && fx > .25 && fx < .98) {
          const bx = x0 + tw * fx;
          g.fillStyle = '#ff7a2e'; g.fillRect(bx - 16, y0 + 2, 5, th - 4);
          P3.txt(g, 'shock', bx + 4, y0 - 10, { color: col('ink'), w: 600 });
          P3.txt(g, 'flame', bx - 18, y0 + th + 12 + 0, { color: '#ff9a3c', align: 'right', w: 600 });
        }
      });
    }
    let off = null;
    function play(slow) {
      S.slow = !!slow; S.t = 0; S.run = true;
      if (off) off();
      if (rm()) { S.t = DUR * .6; S.run = false; S.done = true; cv.redraw(); finish(); return; }
      off = ctx.frame(dt => { S.t += dt / (S.slow ? SLOWK : 1); if (S.t >= DUR) { S.t = DUR; S.run = false; S.done = true; cv.redraw(); finish(); off && off(); off = null; return false; } cv.redraw(); return false; });
    }
    const fb = UI.feedback('info');
    function finish() { m.tubesDone = true; fb.set(S.slow ? 'The shock squeezes and heats the gas; the flame, lit by that heat, follows a hair behind; and the push of the burning holds the shock up. <b>Each keeps the other alive.</b>' : 'Top: in ordinary burning the hot gas is free to spread out, so the pressure does not rise; in a real burner it even falls about 5%. Bottom: the gas burns before it can move out of the way. <b>Trapped by its own speed, its pressure jumps.</b>', true); bSlow.hidden = false; }
    const row = el('div', { cls: 'p3btns' });
    const bGo = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('play')}<span>Light both</span>`);
    const bSlow = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('eye')}<span>Slow motion</span>`);
    bSlow.hidden = !m.tubesDone;
    bGo.addEventListener('click', () => play(false)); bSlow.addEventListener('click', () => play(true));
    row.append(bGo, bSlow);
    host.append(cv.el, row, fb.el);
    if (m.tubesDone) { S.done = true; finish(); }
    return { play };
  }

  /* ---------- intuition B: the live wall-pressure probe ---------- */
  function probe(ctx, host) {
    const N = 220, buf = new Float32Array(N); let head = 0, acc = 0;
    const cv = P3.canvas({ cls: 'p3probe', label: 'Pressure at one point on the wall: a spike every time a wave passes.', h: 120, draw(g, W, H, col) {
      P3.txt(g, 'A sensor on the wall', 0, 10, { color: col('ink2') });
      const top = 24, bot = H - 6, Y = p => bot - (p - 1) / 15 * (bot - top);
      g.strokeStyle = col('line'); g.setLineDash([3, 4]); g.beginPath(); g.moveTo(0, Y(1)); g.lineTo(W, Y(1)); g.stroke(); g.setLineDash([]);
      g.strokeStyle = col('hot'); g.lineWidth = 2; g.beginPath();
      for (let i = 0; i < N; i++) { const p = buf[(head + i) % N] || 1; const x = i / (N - 1) * W; i ? g.lineTo(x, Y(p)) : g.moveTo(x, Y(p)); }
      g.stroke();
      P3.txt(g, '15×', W, Y(15) + 8, { color: col('ink3'), align: 'right', mono: true });
    } });
    const sensor = 125 * Math.PI / 180;
    ctx.frame(dt => { acc += dt; if (acc < 1 / 60) return false; acc = 0; buf[head] = P3.rde.probe(sensor); head = (head + 1) % N; cv.redraw(); return false; });
    host.appendChild(cv.el);
  }

  /* ---------- engine: a small carousel of cards ---------- */
  function cards(host, list) {
    let i = 0; const card = el('div', { cls: 'ecard p3card', 'aria-live': 'polite' }); const nav = el('div', { cls: 'p3dots' });
    const show = () => { const c = list[i]; card.innerHTML = `<p class="et">${c[0]}</p><p class="es">${c[1]}</p><p class="eb">${c[2]}</p>`; $$(nav).forEach((b, j) => b.setAttribute('aria-current', j === i)); };
    const $$ = n => Array.from(n.querySelectorAll('button.d'));
    const prev = el('button', { type: 'button', cls: 'sib p3nav', 'aria-label': 'Previous card' }, M12.ico('chevL'));
    const next = el('button', { type: 'button', cls: 'sib p3nav', 'aria-label': 'Next card' }, M12.ico('chev'));
    prev.addEventListener('click', () => { i = (i + list.length - 1) % list.length; show(); }); next.addEventListener('click', () => { i = (i + 1) % list.length; show(); });
    nav.appendChild(prev); list.forEach((c, j) => { const b = el('button', { type: 'button', cls: 'd', 'aria-label': c[0] }, `<i></i>`); b.addEventListener('click', () => { i = j; show(); }); nav.appendChild(b); }); nav.appendChild(next);
    host.append(card, nav); show();
  }

  /* ---------- Try it ---------- */
  function tryIt(ctx, body) {
    const m = ctx.mem; m.tr = m.tr || { r: 30, found10: false, found5: false, loss: .2 };
    const wrap = el('div');
    const pred = UI.predict({ q: 'Pressure gain helps most in…', options: ['a big airliner engine with pressure ratio 50', 'a small engine or ramjet with a low pressure ratio', 'the same everywhere'], correct: 1, done: m.tpred,
      explain: 'The less the compressor has already squeezed, the bigger the share the burn itself can add.', onReveal: i => { m.tpred = i == null ? true : i; wrap.hidden = false; setTimeout(() => ch.redraw(), 0); } });
    body.appendChild(pred.el); wrap.hidden = !m.tpred; body.appendChild(wrap);
    const goal = UI.goal('Find a pressure ratio where constant-volume burning is worth <b>10 points</b> of efficiency, then one where it is worth only <b>5</b>.');
    const curve = []; for (let r = 1.5; r <= 50.01; r += .5) curve.push([r, P3.cycles.brayton(r) * 100, P3.cycles.humphrey(r) * 100]);
    const ch = UI.chart({ title: 'Ideal efficiency against compressor pressure ratio', unit: '%', aspect: .62, minH: 220, maxH: 320,
      x: { min: 1, max: 50, label: 'pressure ratio', ticks: [1, 10, 20, 30, 40, 50] }, y: { min: 0, max: 80, fmt: v => v + '%' }, pad: { l: 52, r: 14, t: 14, b: 40 },
      draw(g) {
        g.area(curve.map(p => [p[0], p[2]]), curve.map(p => [p[0], p[1]]), 'hot', .16);
        g.line(curve.map(p => [p[0], p[1]]), { color: 'ink', width: 2.5 });
        g.line(curve.map(p => [p[0], p[2]]), { color: 'hot', width: 3 });
        g.text('burn at constant volume', 49, P3.cycles.humphrey(49) * 100, { align: 'right', dy: -14, color: 'hot', weight: 600, halo: true });
        g.text('constant pressure (today)', 49, P3.cycles.brayton(49) * 100, { align: 'right', dy: 16, color: 'ink', halo: true });
        const r = m.tr.r, b = P3.cycles.brayton(r) * 100, hh = P3.cycles.humphrey(r) * 100;
        g.vline(r, { color: 'ink3' });
        g.dot(r, b, { color: 'ink', r: 5 }); g.dot(r, hh, { color: 'acc', r: 7 });
        g.text(`gap here: ${(hh - b).toFixed(1)} points`, 62, 24, { px: true, color: 'acc', weight: 600, halo: true, mono: true });
      },
      summary: () => { const r = m.tr.r; return `Pressure ratio ${r.toFixed(1)}: constant pressure ${(P3.cycles.brayton(r) * 100).toFixed(1)}%, constant volume ${(P3.cycles.humphrey(r) * 100).toFixed(1)}%, gap ${((P3.cycles.humphrey(r) - P3.cycles.brayton(r)) * 100).toFixed(1)} points.`; } });
    const lights = UI.lights([{ id: 'g10', label: 'About 10 points' }, { id: 'g5', label: 'About 5 points' }]);
    const fb = UI.feedback('target');
    const sl = UI.slider({ name: 'Compressor pressure ratio', min: 1.5, max: 50, step: .1, value: m.tr.r, fmt: v => v.toFixed(v < 10 ? 1 : 0) + ' : 1',
      ticks: [{ v: 1.5, label: 'ramjet-like' }, { v: 11.3, label: '11', snap: true }, { v: 30, label: 'today 30', snap: true }, { v: 50, label: '50' }],
      onInput: v => { m.tr.r = v; upd(); } });
    function upd() {
      const r = m.tr.r, gap = (P3.cycles.humphrey(r) - P3.cycles.brayton(r)) * 100;
      if (Math.abs(gap - 10) <= .6) m.tr.found10 = true;
      if (Math.abs(gap - 5) <= .6) m.tr.found5 = true;
      lights.set('g10', m.tr.found10, m.tr.found10 ? 'near r = 11 to 13' : ''); lights.set('g5', m.tr.found5, m.tr.found5 ? 'only past r ≈ 47' : '');
      if (m.tr.found10 && m.tr.found5) { fb.set(`Both found. The same burner is worth <b>${(P3.cycles.humphrey(4) * 100 - P3.cycles.brayton(4) * 100).toFixed(0)} points</b> at pressure ratio 4 and barely <b>5</b> at 50. That is why the first rotating-detonation engines to fly are in rockets and ramjets, not airliners.`, true); goal.done(true); ctx.markTry('n9'); }
      else fb.set(`Gap here: <b>${gap.toFixed(1)} points</b>. ${gap > 10.6 ? 'Squeeze more (to the right).' : gap < 4.4 ? 'That is already below 5.' : m.tr.found10 ? 'Now keep going right for 5.' : 'Less squeeze (to the left) for 10.'}`, false);
      ch.redraw();
    }
    wrap.append(goal.el, ch.el, sl.el, lights.el, fb.el);
    /* typed question */
    const q = el('div', { cls: 'p3q' });
    q.innerHTML = `<p class="sbody"><b>Your turn.</b> A 10 cm ring runs two waves at 1,800 m/s. What frequency does the wall feel?</p><div class="p3in"><input type="number" inputmode="decimal" aria-label="Frequency in hertz" placeholder="hertz"><span>Hz</span><button type="button" class="btn-os">Check</button></div><p class="fb keep" aria-live="polite"></p>`;
    const inp = q.querySelector('input'), qfb = q.querySelector('.fb');
    const check = () => { const v = parseFloat(String(inp.value).replace(/,/g, '')); const ok = v >= 11000 && v <= 11900;
      qfb.innerHTML = isNaN(v) ? 'Type a number.' : ok ? `${M12.ico('tick')}<span><b>Yes: about 11,460 Hz.</b> f = n·D/(π·d) = 2 × 1,800 / (π × 0.10). The wall is hammered eleven thousand times a second.</span>` : `${M12.ico('info')}<span>Not quite. Use f = n·D/(π·d): the wave goes once round the circumference π·d per lap, and there are n of them.</span>`; qfb.classList.toggle('ok', !!ok); m.qOK = ok || m.qOK; };
    q.querySelector('button').addEventListener('click', check); inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    wrap.appendChild(q);
    /* harder: injector loss */
    const hv = el('div');
    hv.appendChild(sb('A real detonation burner must push its fuel and air in through injectors stiff enough to stop the 15× pressure spike blowing back. That costs feed pressure. Model it as expanding from a peak pressure reduced by the loss, against today’s burner with its usual 5% loss.'));
    const lossCh = UI.chart({ title: 'Pressure ratio 11.3: which burner wins?', unit: '%', aspect: .55, minH: 200, maxH: 280, x: { min: 0, max: 60, label: 'injector pressure loss, %', ticks: [0, 10, 20, 30, 40, 50, 60] }, y: { min: 40, max: 62, fmt: v => v + '%' },
      draw(g) { const pts = []; for (let L = 0; L <= 60; L += 1) { const w = P3.cycles.withLoss(11.3, L / 100, .05); pts.push([L, w.etaH * 100, w.etaB * 100]); }
        g.line(pts.map(p => [p[0], p[2]]), { color: 'ink', width: 2.5 }); g.line(pts.map(p => [p[0], p[1]]), { color: 'hot', width: 3 });
        const be = P3.cycles.breakEven(11.3, .05) * 100; g.vline(be, { color: 'acc', dash: [5, 4] }); g.text(`break-even ≈ ${be.toFixed(0)}%`, be, 60, { dx: 6, color: 'ink', weight: 600, halo: true });
        const w = P3.cycles.withLoss(11.3, m.tr.loss, .05); g.dot(m.tr.loss * 100, w.etaH * 100, { color: 'acc', r: 7 });
        g.text('detonation burner', 1, pts[0][1], { dy: -12, color: 'hot', weight: 600, halo: true }); g.text('today’s burner, 5% loss', 59, pts[0][2], { align: 'right', dy: 14, color: 'ink', halo: true }); },
      summary: () => { const w = P3.cycles.withLoss(11.3, m.tr.loss, .05); return `With ${Math.round(m.tr.loss * 100)}% injector loss: detonation burner ${(w.etaH * 100).toFixed(1)}%, today’s burner ${(w.etaB * 100).toFixed(1)}%.`; } });
    const ls = UI.slider({ name: 'Injector pressure loss', min: 0, max: .6, step: .01, value: m.tr.loss, fmt: v => Math.round(v * 100) + '%', onInput: v => { m.tr.loss = v; lossCh.redraw(); } });
    hv.append(lossCh.el, ls.el, sb(`In this ideal model the constant-volume burner still wins until the injectors eat about <b>${Math.round(P3.cycles.breakEven(11.3, .05) * 100)}%</b> of the feed pressure. Real rigs lose far more than the ideal cycle admits (mixing, slow “parasitic” burning, the shock’s own loss), which is why the net gain measured so far is close to zero.`));
    wrap.appendChild(UI.fold(5, hv, 'Harder: injector loss (PhD)'));
    wrap.appendChild(h('<p class="model-note"><svg class="ico" viewBox="0 0 24 24" data-i="info"></svg><span>Simple model for learning: ideal gas, γ = 1.4, the same heat added (enough for 1,200 K at constant pressure), inlet 288 K. Real design tools add many more effects.</span></p>'));
    body.appendChild(UI.away({ title: 'The thunder timer.', need: 'a thunderstorm seen from indoors, and a watch.',
      do: 'Count the seconds between a lightning flash and its thunder. Divide by three for the distance in kilometres.',
      see: 'Sound needs about three seconds per kilometre (340 m/s).', why: 'A hydrogen detonation would cross that same kilometre in about half a second: six times faster than its own sound, because the shock runs ahead of any sound the flame makes.', safety: 'Do this from inside a building or a car. Never stand in the open, under a tree, or near water during a storm.' }).el);
    upd();
    if (M12.paint) M12.paint(body);
  }

  M12.concept('n9', {
    scene: 'C', pose: 'ring', wait: true, refs: 5,
    nudge: 'From the fastest flame to the fastest flight.',
    parts: {
      hook: {
        h1: 'A flame that arrives before its own sound.',
        like: 'A stadium wave. Nobody runs round the stadium, yet the wave does, lap after lap, fed by the people standing up in front of it.',
        body: 'A candle flame creeps forward at less than a metre a second. Hit the mixture with a shock strong enough to light it, and the burning keeps the shock going. Shock and flame lock together and travel at about two kilometres a second. That is a detonation. Now bend the tube into a ring and let it chase its own tail.',
        state: ctx => ({ lit: !!ctx.mem.lit, waves: 1, inj: 1, unroll: 0, fuel: 'H2', paused: false }), pose: 'ring',
        labels: ['fresh', 'spark', 'front', 'exhaust', 'inj'],
        instr: hookInstr,
        mount(ctx, host) { if (!ctx.wide()) sparkCtl(ctx, host); }
      },
      intuition: {
        steps: [
          { h1: 'Two ways to burn. One of them squeezes.', instrWide: true,
            body: 'Forget the ring for a moment: here are two straight tubes of the same fuel and air, lit two ways. Watch each flame, and the pressure line under each tube.',
            state: { lit: true, unroll: 0, waves: 1, inj: 1, paused: false }, pose: 'low', labels: [],
            instr(ctx, host) {
              const m = ctx.mem; const box = el('div'); let tw = null;
              const pred = UI.predict({ q: 'When you light both tubes, whose pressure goes up?', options: ['the slow orange flame', 'the fast white flame', 'neither: burning never raises pressure'], correct: 1, done: m.tpre, watch: true,
                explain: 'In a detonation the gas burns before it has time to move out of the way, so its pressure rises.', onReveal: i => { m.tpre = i == null ? true : i; box.hidden = false; if (tw && i != null) tw.play(false); } });
              host.append(pred.el, box);
              tw = tubes(ctx, box);
              box.hidden = !m.tpre;
            },
            next: 'Next: bend it into a ring' },
          { h1: 'Feed it from below and it never stops.',
            body: 'Fresh fuel and air (blue) rise from the injector plate in a wedge behind each wave, and the next wave eats it. Push harder and the wedge grows taller. Add waves and each gets a shorter meal, more often.',
            state: ctx => ({ lit: true, waves: ctx.mem.w || 1, inj: ctx.mem.inj || 1, fuel: ctx.mem.fuel || 'H2', unroll: ctx.mem.unr ? 1 : 0, paused: false }), pose: 'ring',
            labels: ['front', 'fresh', 'exhaust', 'burned', 'shock', 'slip'],
            instr(ctx, host) {
              const m = ctx.mem;
              const ro = UI.readouts([{ id: 'v', label: 'Wave speed', unit: 'm/s', fmt: v => fmtInt(Math.round(v)) }, { id: 'f', label: 'Hammer blows on the wall', unit: '/s', hl: true, fmt: v => fmtInt(Math.round(v / 10) * 10) }, { id: 'p', label: 'Pressure jump at the front (about)', unit: '× feed', fmt: v => v ? String(v) : 'similar' }]);
              host.appendChild(ro.el); probe(ctx, host);
              m.ringUpd = () => { const fu = m.fuel || 'H2'; ro.set('v', P3.rde.D(fu)); ro.set('f', P3.rde.freq(m.w || 1, fu)); ro.set('p', fu === 'H2' ? 15 : 0, { nodelta: true }); };
              m.ringUpd();
            },
            mount(ctx, host) {
              const m = ctx.mem;
              const sl = UI.slider({ name: 'Feed pressure', min: .5, max: 1.5, step: .01, value: m.inj || 1, big: true, pulse: !m.fed, fmt: v => v < .8 ? 'gentle' : v > 1.2 ? 'hard' : 'normal', valueText: v => `Feed pressure ${Math.round(v * 100)} percent of normal`,
                ticks: [{ v: .5, label: 'gentle' }, { v: 1, label: 'normal', snap: true }, { v: 1.5, label: 'hard' }], onInput: v => { m.fed = true; m.inj = v; M12.stage.set({ inj: v }); } });
              const row = el('div', { cls: 'p3row' });
              const stp = UI.stepper({ label: 'Waves', value: m.w || 1, min: 1, max: 3, onChange: v => { m.w = v; M12.stage.set({ waves: v }); m.ringUpd && m.ringUpd(); ctx.live(`${v} wave${v > 1 ? 's' : ''}: ${fmtInt(Math.round(P3.rde.freq(v, m.fuel || 'H2')))} hammer blows a second.`); } });
              const seg = UI.seg({ label: 'Fuel', value: m.fuel || 'H2', options: [['H2', 'Hydrogen'], ['kerosene', 'Kerosene']], onChange: v => { m.fuel = v; M12.stage.set({ fuel: v }); m.ringUpd && m.ringUpd(); } });
              row.append(stp.el, seg.el);
              const ub = el('button', { type: 'button', cls: 'btn-o', 'aria-pressed': !!m.unr }, `${M12.ico('eye')}<span>${m.unr ? 'Roll it back into a ring' : 'Unroll the ring'}</span>`);
              ub.addEventListener('click', () => { m.unr = !m.unr; ub.setAttribute('aria-pressed', m.unr); ub.querySelector('span').textContent = m.unr ? 'Roll it back into a ring' : 'Unroll the ring'; M12.stage.set({ unroll: m.unr ? 1 : 0 }); ctx.markTry('n9-unroll'); if (m.unr) ctx.live('Unrolled flat: fresh mixture, detonation front, burned gas, trailing shock, slip line, exhaust.'); });
              host.append(sl.el, row, ub);
              if (rm()) { const sb2 = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('play')}<span>Step 1/8 lap</span>`); let k = M12.stage.state.step || 0; sb2.addEventListener('click', () => { k++; M12.stage.set({ step: k }); }); host.appendChild(sb2); }
              host.appendChild(h('<p class="hint">In the unrolled view you ride along with the wave: the pattern stands still and the gas flows through it.</p>'));
            } }
        ]
      },
      engine: {
        h1: 'A burner with no moving parts that acts like a compressor stage.',
        body: 'No valves, no blades, no spark after the first. Just a ring, an injector plate and a wave that never stops. Where could it go?',
        state: { lit: true, unroll: 0, waves: 1, inj: 1, fuel: 'H2' }, pose: 'ring', labels: ['inj', 'wall', 'novalve', 'front'],
        mount(ctx, host) {
          cards(host, [
            ['Inside a jet engine', 'Replacing the burner', 'The pressure gain would let the compressor be smaller or the cycle more efficient. Hardest case: the turbine downstream would feel pulsing, swirling, shock-laden flow.'],
            ['Ramjets and missiles', 'GE Aerospace, 2025–2026', 'Shorter, lighter burners. In 2025 GE Aerospace ran two rotating-detonation ramjets, one a dual-mode ramjet for high-speed aircraft, with three times the airflow of earlier demonstrators; in January 2026 GE and Lockheed Martin ground-tested a liquid-fuelled one for missiles. As of late 2026 none has flown in an air-breathing vehicle.'],
            ['Rockets', 'NASA 2023 · Venus Aerospace 2025', 'NASA ran a 3D-printed rotating detonation rocket combustor for 251 seconds at more than 5,800 lbf (about 26 kN). In May 2025 Venus Aerospace flew one on a small rocket from Spaceport America, the first flight of a high-thrust engine of this kind. As of late 2026 it is raising money and testing new fuels on the ground; no second flight yet.']
          ]);
          host.appendChild(UI.wait({ q: 'An ordinary burner loses pressure. This one makes it, with no blades.', p: 'Every jet engine today pays a pressure toll in the combustor, about 4 to 6%. A detonation is its own compressor: the shock at its front squeezes the gas before it burns. On paper that is worth 5 to 15% in fuel for a low-pressure-ratio engine. On test stands, the net gain measured after injector losses is still close to zero. Closing that gap is the research.',
            show: () => { M12.stage.set({ unroll: 1 }); M12.stage.labels(['front', 'burned', 'shock', 'fresh']); } }).el);
          ctx.onLeave(() => M12.stage.set({ unroll: 0 }));
        }
      },
      maths: {
        title: 'Why squeezing while you burn pays, and when it doesn’t',
        sheet(ctx, body) {
          const m = ctx.mem; m.pv = m.pv || 11.3;
          sec(body, 'Step 1 · Today’s cycle burns at constant pressure', UI.eq({ words: 'the ideal Brayton cycle’s efficiency depends only on how much the compressor heats the air.', eq: '<span class="sym" data-k="eb">η<sub>B</sub></span> = 1 − <span class="frac"><span>1</span><span><span class="sym" data-k="tau">τ</span></span></span>', keys: { eb: 'ideal efficiency, burning at constant pressure', tau: 'τ = T₂/T₁: the temperature ratio across the compressor, τ = r^((γ−1)/γ)' } }).el);
          sec(body, 'Step 2 · Burn at constant volume instead', UI.eq({ words: 'the gas cannot expand while it burns, so its pressure rises with its temperature (the Humphrey cycle, a simple stand-in for detonation).', eq: '<span class="sym" data-k="eh">η<sub>H</sub></span> = 1 − γ · <span class="frac"><span>1</span><span>τ</span></span> · <span class="frac"><span><span class="sym" data-k="lam">λ</span><sup>1/γ</sup> − 1</span><span>λ − 1</span></span>', keys: { eh: 'ideal efficiency, burning at constant volume', lam: 'λ = T₃/T₂: the temperature ratio across the burn' }, so: 'the constant-volume cycle expands from a higher pressure, so it throws away cooler exhaust for the same heat in.' }).el);
          /* p–v picture */
          const pv = UI.chart({ title: 'The two cycles on a pressure–volume map', unit: 'area inside = work', aspect: .66, minH: 220, maxH: 320, x: { min: 0, max: 1.15, label: 'volume of 1 kg of gas →', ticks: [] }, y: { min: 0, max: 1, label: 'pressure ↑', ticks: [] }, pad: { l: 28, r: 14, t: 26, b: 34 },
            draw(g) {
              const s = P3.cycles.states(m.pv), vM = s.v4b * 1.05, pM = s.p3h * 1.05;
              const X = v => v / vM, Y = p => p / pM; const k = 1.4;
              const adi = (v0, p0, v1, n) => { const o = []; for (let i = 0; i <= n; i++) { const v = v0 + (v1 - v0) * i / n; o.push([X(v), Y(p0 * Math.pow(v0 / v, k))]); } return o; };
              const comp = adi(s.v1, s.p1, s.v2, 30), expB = adi(s.v3b, s.p2, s.v4b, 30), expH = adi(s.v2, s.p3h, s.v4h, 30);
              const bray = comp.concat([[X(s.v3b), Y(s.p2)]], expB, [[X(s.v1), Y(s.p1)]]), hum = comp.concat([[X(s.v2), Y(s.p3h)]], expH, [[X(s.v1), Y(s.p1)]]);
              const poly = (pts, fill, a) => { g.ctx.save(); g.ctx.globalAlpha = a; g.ctx.fillStyle = g.col(fill); g.ctx.beginPath(); pts.forEach((p, i) => i ? g.ctx.lineTo(g.X(p[0]), g.Y(p[1])) : g.ctx.moveTo(g.X(p[0]), g.Y(p[1]))); g.ctx.closePath(); g.ctx.fill(); g.ctx.restore(); };
              poly(hum, 'hot', .18); poly(bray, 'ink3', .22);
              g.line(bray, { color: 'ink', width: 2.2 }); g.line(hum, { color: 'hot', width: 3 });
              g.text('burn at constant pressure →', X(s.v2) + .02, Y(s.p2), { dy: -12, color: 'ink', halo: true });
              g.text('burn at constant volume ↑', X(s.v2) + .02, Y(s.p3h) * .78, { color: 'hot', weight: 600, halo: true });
              g.text('squeeze', X((s.v1 + s.v2) / 2.2), Y(s.p1 * 2.2), { color: 'ink2', halo: true });
            },
            summary: () => { const r = m.pv; return `Pressure ratio ${r.toFixed(1)}: constant-volume ${(P3.cycles.humphrey(r) * 100).toFixed(1)}% against constant-pressure ${(P3.cycles.brayton(r) * 100).toFixed(1)}%.`; } });
          const pvs = UI.slider({ name: 'Compressor pressure ratio', min: 2, max: 47, step: .1, value: m.pv, fmt: v => v.toFixed(1) + ' : 1', ticks: [{ v: 4.1, label: '4.1', snap: true }, { v: 11.3, label: '11.3', snap: true }, { v: 24.7, label: '24.7', snap: true }, { v: 47, label: '47' }], onInput: v => { m.pv = v; pv.redraw(); } });
          body.append(pv.el, pvs.el, sb('Drag up the pressure ratio and watch the tall orange spike shrink against the grey box: with more squeezing beforehand, burning adds a smaller share of the pressure.'));
          sec(body, 'Worked example · inlet 288 K, heat worth 1,200 K at constant pressure (1.4 × 1,200 = 1,680 K at constant volume)', UI.worked({ steps: [
            ['Pressure ratio 11.3 (τ = 2.0): T₂ and λ?', '<span class="m">T₂ = 576 K, λ = (576 + 1,680)/576 = 3.92</span>'],
            ['η<sub>B</sub>?', '<span class="m">1 − 1/2 = 0.500</span>'],
            ['η<sub>H</sub>?', '<span class="m">1 − 1.4 × 0.5 × (3.92<sup>0.714</sup> − 1)/(3.92 − 1) = 1 − 0.7 × 1.652/2.917 = 0.604</span>'],
            ['Now τ = 3.0 (pressure ratio 47)?', '<span class="m">η<sub>B</sub> = 0.667, η<sub>H</sub> = 0.721</span>: only five points.']], answer: 'Pressure gain helps most where the compressor is weakest: small engines, ramjets, rockets. A pressure-ratio-50 turbofan gains less and risks more.' }).el);
          sec(body, 'Step 3 · How fast is the wave?', UI.eq({ words: 'for a strong detonation the Chapman–Jouguet speed is roughly', eq: '<span class="sym" data-k="D">D</span> ≈ <span class="sqrt">2 · (γ² − 1) · <span class="sym" data-k="q">q</span></span>', keys: { D: 'detonation speed, m/s', q: 'heat released per kg of mixture: about 3.4 MJ/kg for hydrogen–air' }, so: `hydrogen–air, γ = 1.2: D ≈ ${fmtInt(Math.round(P.deton.cj(3.4e6, 1.2) / 10) * 10)} m/s (detailed chemistry: about 1,970 m/s). Wave speed is set by the fuel’s energy, not by the engine.` }).el);
          sec(body, 'Step 4 · How often does the wall get hit?', UI.eq({ words: 'n waves, each going once round a ring of diameter d per lap.', eq: 'f = <span class="frac"><span>n · D</span><span>π · d</span></span> = <span class="frac"><span>1 × 1,970</span><span>π × 0.15</span></span> ≈ 4,180 Hz', so: 'the turbine behind it would feel a hammer four thousand times a second.' }).el);
          if (M12.paint) M12.paint(body);
        }
      },
      try: { where: 'sheet', title: 'Where does pressure gain pay?', sub: 'One knob, two curves, and the honest catch.', level: 2, sheet: tryIt, capline: 'The ring keeps running beside the sheet.',
        state: { lit: true, unroll: 0, waves: 1, inj: 1 }, pose: 'ring' },
      deeper: { where: 'sheet', title: 'What the research is about', level: 5,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>Real detonations are not flat.</b> They carry a cellular pattern of transverse waves; the cell size λ<sub>c</sub> sets the smallest channel that can hold a wave (roughly, channel width above about a third of λ<sub>c</sub>, circumference tens of λ<sub>c</sub>). Kerosene–air cells are much larger than hydrogen–air cells, which is why liquid-fuelled air-breathing rotating detonation is hard.</li>
            <li><b>Losses that eat the gain:</b> fresh mixture burning slowly on contact with hot products before the wave arrives (“parasitic” deflagration), incomplete mixing, backflow into the injectors, and the oblique shock itself.</li>
            <li><b>Measuring pressure gain is itself an open problem.</b> The flow is unsteady and non-uniform, so researchers use an equivalent available pressure (“what single pressure would give the same thrust?”) instead of a probe reading.</li>
            <li><b>Turbine integration:</b> a turbine in periodic, supersonic, swirling inflow; diffusers and detonation-to-turbine transition ducts; wall heat loads several times those of today’s liners.</li>
            <li><b>Wave dynamics:</b> why the number of waves jumps, why they sometimes counter-rotate, how to lock a mode.</li></ul>`));
          sec(body, 'Read', h(`<ul class="refs">
            <li>Kailasanath. <i>Review of propulsion applications of detonation waves.</i> AIAA Journal, 2000.</li>
            <li>Heiser and Pratt. <i>Thermodynamic cycle analysis of pulse detonation engines.</i> Journal of Propulsion and Power, 2002.</li>
            <li>Wolański. <i>Detonative propulsion.</i> Proceedings of the Combustion Institute, 2013.</li>
            <li>Rankin et al. <i>Overview of performance, application, and analysis of rotating detonation engine technologies.</i> Journal of Propulsion and Power, 2017.</li>
            <li>Anand and Gutmark. <i>Rotating detonation combustors and their similarities to rocket instabilities.</i> Progress in Energy and Combustion Science, 2019.</li></ul>`));
        } }
    },
    quiz: [
      { level: 1, q: 'What is a detonation?', opts: [
        ['A flame locked to a shock wave, travelling faster than sound', true, 'The shock lights the mixture; the burning drives the shock.'],
        ['A very large ordinary flame', false, 'Size is not the difference. Speed and pressure are.'],
        ['A flame with no oxygen', false, 'It needs fuel and oxidiser like any flame.'],
        ['An engine failure', false, 'In these engines it is the intended way to burn.']] },
      { level: 1, q: 'In a rotating detonation engine, what goes round the ring?', opts: [
        ['The wave. The gas mostly flows straight through', true, 'Like a stadium wave: the pattern travels, the people do not.'],
        ['A spinning rotor', false, 'There are no moving parts.'],
        ['The fuel injectors', false, 'They are fixed in the base plate.'],
        ['The whole engine', false, 'It sits still.']] },
      { level: 2, q: 'Compared with an ordinary jet-engine burner, an ideal detonation burner…', opts: [
        ['loses more pressure', false, 'The opposite is the whole point.'],
        ['raises the pressure of the gas instead of losing about 5%', true, 'The gas burns before it can expand out of the way.'],
        ['needs no fuel', false, 'It burns fuel like any burner.'],
        ['runs cold', false, 'It is hotter and harsher on its walls.']] },
      { level: 5, q: 'Constant-volume heat addition improves ideal efficiency by about 10 points at pressure ratio 11 and about 5 points at pressure ratio 47. Why does the benefit shrink?', opts: [
        ['Detonations are slower at high pressure', false, 'Wave speed is set mainly by the mixture’s energy.'],
        ['With more pre-compression, the temperature ratio across the burn is smaller, so the extra pressure rise from burning at constant volume is a smaller share of the total', true, 'λ falls as T₂ rises; the cycle is already close to its limit.'],
        ['The compressor consumes the gain', false, 'The comparison is at the same compression.'],
        ['Fuel runs out', false, 'Heat input is the same in both.']] },
      { level: 5, q: 'Why is net pressure gain so hard to demonstrate on a test stand?', opts: [
        ['Pressure sensors cannot survive', false, 'They are a challenge, but that is not the fundamental issue.'],
        ['Injectors must drop pressure to block backflow, and some mixture burns slowly before the wave arrives; both cancel the gain', true, 'Feed losses and parasitic deflagration are the two main thieves.'],
        ['Detonations do not raise pressure', false, 'They do, locally and strongly.'],
        ['The wave travels the wrong way', false, 'Direction does not matter for the cycle.']] }
    ]
  });
})();
