/* ================================================================
   Capstone B tool (spec §8.2): the fuel map, two optimisers, Monte Carlo,
   robust design, sensitivity. Used by n13 (intuition, Try it) and by the
   #capstone-mdo page (M12.special). Builder 2, phase 3.
   ================================================================ */
(function () {
  const P = window.PHYS, P3 = window.P3, MD = P3.mdo, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, clamp = M12.clamp, lerp = M12.lerp;
  const BOX = MD.BOX, NB = 97, NF = 101;
  const BANDS = [.25, .5, 1, 2, 4, 8, 16, 32];
  const ISO = [.25, .5, 1, 2, 4, 8];
  const BAND_C = ['#08203c', '#0e3157', '#154372', '#1f578c', '#2f6da5', '#4785bb', '#669fcd', '#8cb8dc', '#b6d3ea'];
  const REFS = [[5, 1.70, '1980s turbofan'], [11, 1.50, 'Today, direct drive'], [12.5, 1.42, 'Geared fan'], [15, 1.36, 'UltraFan-class']];
  const rm = () => M12.state().rm;
  const kg = v => fmtInt(Math.round(v)) + ' kg';

  /* ---------- shared memory: n13 and the capstone page see the same design ---------- */
  const MEM = P3.capMem = P3.capMem || { B: 20, F: 1.30, installed: true, drag: true, weight: true, hand: false, shakes: [], tasks: {}, sig: Object.assign({}, MD.SIG0), design: null, nAnal: 0 };
  const scoreOpts = m => ({ installed: m.installed, drag: m.drag, weight: m.weight });
  const fieldCache = {};
  function field(m) {
    const o = scoreOpts(m), key = JSON.stringify(o);
    if (!fieldCache[key]) { const g = MD.grid(NB, NF, o); g.best = MD.best(o); g.key = key; fieldCache[key] = g; }
    return fieldCache[key];
  }
  const sigKey = s => JSON.stringify(s);
  const samplesFor = (() => { const c = {}; return sig => c[sigKey(sig)] || (c[sigKey(sig)] = MD.samples(sig)); })();
  function flatRange(fl, pct) { /* bypass ratios whose best FPR is within pct% of the optimum */
    let lo = null, hi = null;
    for (let i = 0; i < NB; i++) { let mn = Infinity; for (let j = 0; j < NF; j++) { const v = fl.z[j * NB + i]; if (v < mn) mn = v; } if (mn <= fl.lo * (1 + pct / 100)) { const B = BOX.B0 + i * (BOX.B1 - BOX.B0) / (NB - 1); if (lo == null) lo = B; hi = B; } }
    return [lo, hi];
  }
  P3.mdoFacts = function () { /* live numbers for copy (wait card, maths) */
    const fl = field({ installed: true, drag: true, weight: true }), b = fl.best;
    const [lo, hi] = flatRange(fl, .5);
    const duct = MD.fuel(b.B, b.F, { p: { piDuct: P.ENG_DEF.piDuct - .005 } }) / b.f - 1;
    const eo = field({ installed: false, drag: true, weight: true }).best, eoInst = MD.fuel(eo.B, eo.F, {});
    return { best: b, flat: [lo, hi], duct, eo, eoInst };
  };

  /* ================================================================
     The tool. opts: { mem, mode: 'land' | 'shake' | 'full', stage: bool, markTry, live }
     ================================================================ */
  P3.mdoTool = function (host, opts) {
    opts = opts || {}; const m = opts.mem || MEM, mode = opts.mode || 'full', full = mode === 'full';
    const live = t => { const s = document.getElementById('stageLive'); if (s) s.textContent = t; opts.live && opts.live(t); };
    const root = el('div', { cls: 'p3tool' }); host.appendChild(root);
    const ctl = opts.ctlHost || root;
    const alive = () => root.isConnected;
    let anim = null; const stopAnim = () => { if (anim) { anim(); anim = null; } };

    /* ---- score switches ---- */
    let seg, tD, tW;
    if (mode !== 'shake') {
      seg = UI.seg({ label: 'Score', value: m.installed ? 'ac' : 'eng', options: [['eng', 'Engine alone'], ['ac', 'Whole aircraft']], onChange: v => { m.installed = v === 'ac'; if (!m.installed) m.tasks.sawEng = true; else if (m.tasks.sawEng) m.tasks.t2 = true; m.gd = m.nm = null; refresh(true); live(m.installed ? 'Score: whole aircraft. The valley slides back to a smaller fan.' : 'Score: engine alone. The valley slides out to a huge fan.'); } });
      const r = el('div', { cls: 'p3row' }); r.appendChild(seg.el);
      if (full) {
        tD = UI.toggle({ label: 'Nacelle drag', value: m.drag, onChange: v => { m.drag = v; m.gd = m.nm = null; refresh(true); } });
        tW = UI.toggle({ label: 'Weight', value: m.weight, onChange: v => { m.weight = v; if (!v) m.tasks.t5 = true; m.gd = m.nm = null; refresh(true); } });
        r.append(tD.el, tW.el);
      }
      ctl.appendChild(r);
    }

    /* ---- the map ---- */
    let drag = false;
    const map = P3.canvas({ cls: 'p3map', label: 'Fuel map: bypass ratio across, fan pressure ratio up. Darker is less fuel. Your design is the orange dot.', h: w => clamp(w * (opts.aspect || (w < 420 ? (mode === 'shake' ? .82 : .96) : mode === 'shake' ? .62 : .75)), 240, 460), draw: drawMap });
    map.cv.tabIndex = 0; map.cv.style.touchAction = 'none';
    root.appendChild(map.el);
    if (opts.mapFirst) root.insertBefore(map.el, root.firstChild);
    const pad = { l: 52, r: 14, t: 14, b: 40 };
    let geom = null;
    const X = B => pad.l + (B - BOX.B0) / (BOX.B1 - BOX.B0) * (geom.W - pad.l - pad.r);
    const Y = F => pad.t + (BOX.F1 - F) / (BOX.F1 - BOX.F0) * (geom.H - pad.t - pad.b);
    const Bi = x => BOX.B0 + (x - pad.l) / (geom.W - pad.l - pad.r) * (BOX.B1 - BOX.B0);
    const Fi = y => BOX.F1 - (y - pad.t) / (geom.H - pad.t - pad.b) * (BOX.F1 - BOX.F0);
    const img = {};
    function bandOf(v, lo) { if (!isFinite(v)) return -1; const p = (v / lo - 1) * 100; let k = 0; while (k < BANDS.length && p >= BANDS[k]) k++; return k; }
    function fieldImage(fl) {
      if (img[fl.key]) return img[fl.key];
      const c = document.createElement('canvas'); c.width = NB; c.height = NF; const g = c.getContext('2d'); const id = g.createImageData(NB, NF);
      const rgb = BAND_C.map(hx => [parseInt(hx.slice(1, 3), 16), parseInt(hx.slice(3, 5), 16), parseInt(hx.slice(5, 7), 16)]);
      for (let j = 0; j < NF; j++) for (let i = 0; i < NB; i++) { const k = bandOf(fl.z[j * NB + i], fl.lo), o = ((NF - 1 - j) * NB + i) * 4; if (k < 0) { id.data[o + 3] = 0; continue; } const cc = rgb[k]; id.data[o] = cc[0]; id.data[o + 1] = cc[1]; id.data[o + 2] = cc[2]; id.data[o + 3] = 255; }
      g.putImageData(id, 0, 0);
      const iso = ISO.map(p => ({ p, segs: P3.iso(fl.z, NB, NF, fl.lo * (1 + p / 100)) }));
      let si = 0, sj = 0, sn = 0; for (let j = 0; j < NF; j++) for (let i = 0; i < NB; i++) if (!isFinite(fl.z[j * NB + i])) { si += i; sj += j; sn++; }
      return (img[fl.key] = { c, iso, nan: sn ? [si / sn, sj / sn, sn] : null });
    }
    const gB = i => BOX.B0 + i * (BOX.B1 - BOX.B0) / (NB - 1), gF = j => BOX.F0 + j * (BOX.F1 - BOX.F0) / (NF - 1);
    function drawMap(g, W, H, col) {
      geom = { W, H }; const fl = field(m), fi = fieldImage(fl);
      const x0 = pad.l, y0 = pad.t, pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
      /* hatch the whole plot (it shows only where the field is empty), then the field on top */
      g.save(); g.beginPath(); g.rect(x0, y0, pw, ph); g.clip();
      g.fillStyle = col('tile'); g.fillRect(x0, y0, pw, ph);
      g.strokeStyle = col('ink3'); g.globalAlpha = .55; g.lineWidth = 1; g.beginPath(); for (let k = -ph; k < pw; k += 9) { g.moveTo(x0 + k, y0 + ph); g.lineTo(x0 + k + ph, y0); } g.stroke(); g.globalAlpha = 1;
      g.imageSmoothingEnabled = true; g.drawImage(fi.c, x0 - pw / (NB - 1) / 2, y0 - ph / (NF - 1) / 2, pw + pw / (NB - 1), ph + ph / (NF - 1));
      /* isolines */
      g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,.55)';
      const labels = [];
      fi.iso.forEach(L => { g.beginPath(); let best = null; L.segs.forEach(s => { const ax = X(gB(s[0][0])), ay = Y(gF(s[0][1])), bx = X(gB(s[1][0])), by = Y(gF(s[1][1])); g.moveTo(ax, ay); g.lineTo(bx, by); const mx = (ax + bx) / 2, my = (ay + by) / 2; if (my > y0 + 16 && my < y0 + ph - 10 && mx > x0 + 30 && mx < x0 + pw - 30) { const sc = -Math.abs(my - (y0 + ph * .78)) - Math.abs(mx - X(fl.best.B)) * .2; if (!best || sc > best.sc) best = { sc, mx, my }; } }); g.stroke(); if (best) labels.push([L.p, best]); });
      const placed = [[X(fl.best.B), Y(fl.best.F)], [X(m.B), Y(m.F)]];
      (W < 460 ? labels.filter(L => L[0] === ISO[3]) : labels).reverse().forEach(([p, b]) => { if (placed.some(q => Math.abs(q[0] - b.mx) < 44 && Math.abs(q[1] - b.my) < 20)) return; placed.push([b.mx, b.my]); P3.txt(g, '+' + p + '%', b.mx, b.my, { color: '#fff', mono: true, halo: 'rgba(8,20,36,.85)', align: 'center' }); });
      if (fi.nan) { const [ci, cj] = fi.nan; const lx = x0 + pw - 8, ly = clamp(Y(gF(cj)) - 10, y0 + 22, y0 + ph - 50); const halo = col('bg'); const lines = W >= 460 ? ['No engine here:', 'the fan would take all', 'of the core’s power'] : ['No engine here:', 'the fan takes all', 'the core’s power']; lines.forEach((t, i) => P3.txt(g, t, lx, ly + i * 18, { color: col('ink'), w: i ? 500 : 600, align: 'right', halo })); }
      /* reference designs */
      const showNames = W >= 460;
      REFS.forEach(([B, F, name]) => { const off = B < BOX.B0; const x = X(Math.max(B, BOX.B0)), y = Y(F); g.lineWidth = 2; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x + (off ? 7 : 0), y + (off ? 7 : 0), 6, 0, 7); g.stroke(); if (showNames) { const bx = X(fl.best.B), by = Y(fl.best.F), near = !off && Math.abs(bx - x) < 90 && Math.abs(by - y) < 40; P3.txt(g, (off ? '◂ ' : '') + name, near ? x - 10 : x + (off ? 16 : 10), near ? y + 5 : y + (off ? 9 : -12), { color: '#fff', halo: 'rgba(8,20,36,.8)', align: near ? 'right' : 'left' }); } });
      /* best */
      { const x = X(fl.best.B), y = Y(fl.best.F); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 7, y - 7); g.lineTo(x + 7, y + 7); g.moveTo(x + 7, y - 7); g.lineTo(x - 7, y + 7); g.stroke(); P3.txt(g, 'best', x + 10, y + 14, { color: '#fff', w: 600, halo: 'rgba(8,20,36,.85)' }); }
      /* robust markers */
      if (m.robust && m.robust.key === sigKey(m.sig) && m.installed && m.drag && m.weight) {
        [['mean', 'typical day'], ['p90', 'bad day']].forEach(([k, name]) => { const r = m.robust.res[k], on = (m.design === 'typical' && k === 'mean') || (m.design === 'bad' && k === 'p90'); if (!m.design) return; const x = X(r.B), y = Y(r.F); g.lineWidth = on ? 3 : 1.6; g.strokeStyle = on ? '#ffb36b' : 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(x, y, on ? 10 : 7, 0, 7); g.stroke(); const lx = x + 14, ly = y + (k === 'p90' ? -18 : 20); P3.txt(g, name, lx, ly, { color: on ? '#ffcf9a' : '#fff', w: on ? 600 : 500, align: 'left', halo: 'rgba(8,20,36,.85)' }); });
      }
      /* optimiser trails */
      if (m.gd) { const p = m.gd.path.slice(0, m.gd.k + 1); g.setLineDash([3, 4]); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff'; p.forEach(q => { g.beginPath(); g.arc(X(q[0]), Y(q[1]), 2.5, 0, 7); g.fill(); }); }
      if (m.nm) { const hs = m.nm.hist.slice(0, m.nm.k + 1); hs.forEach((s, i) => { const last = i === hs.length - 1; g.strokeStyle = last ? '#7fe3c9' : 'rgba(127,227,201,.25)'; g.lineWidth = last ? 2.5 : 1; g.beginPath(); s.forEach((q, k) => k ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))); g.closePath(); g.stroke(); }); }
      g.restore();
      /* axes */
      g.strokeStyle = col('line'); g.lineWidth = 1; g.strokeRect(x0 + .5, y0 + .5, pw, ph);
      [6, 10, 15, 20, 25, 30].forEach(B => P3.txt(g, String(B), X(B), y0 + ph + 13, { color: col('ink2'), mono: true, align: 'center' }));
      P3.txt(g, 'bypass ratio →', x0 + pw, y0 + ph + 31, { color: col('ink2'), align: 'right' });
      [1.2, 1.3, 1.4, 1.5, 1.6, 1.7].forEach(F => P3.txt(g, F.toFixed(1), x0 - 8, Y(F), { color: col('ink2'), mono: true, align: 'right' }));
      g.save(); g.translate(13, y0 + ph / 2); g.rotate(-Math.PI / 2); P3.txt(g, 'fan pressure ratio →', 0, 0, { color: col('ink2'), align: 'center' }); g.restore();
      /* the learner's dot */
      const dx = X(m.B), dy = Y(m.F); g.save(); g.shadowColor = '#ff4f00'; g.shadowBlur = drag ? 18 : 10; g.fillStyle = '#ff4f00'; g.beginPath(); g.arc(dx, dy, drag ? 10 : 8, 0, 7); g.fill(); g.restore(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.beginPath(); g.arc(dx, dy, drag ? 10 : 8, 0, 7); g.stroke();
      if (document.activeElement === map.cv) { g.strokeStyle = col('ink'); g.setLineDash([3, 3]); g.beginPath(); g.arc(dx, dy, 15, 0, 7); g.stroke(); g.setLineDash([]); }
    }
    const legend = h(`<p class="p3legend"><span><i style="background:${BAND_C[0]}"></i>least fuel</span><span><i style="background:${BAND_C[5]}"></i>+4 to 8%</span><span><i class="h"></i>reference designs${'' }</span><span>✕ best for this score</span></p>`);
    root.appendChild(legend);
    if (!full) legend.lastElementChild.previousElementSibling.hidden = true;
    /* phone-friendly steppers */
    const stp = el('div', { cls: 'p3row p3stp' });
    const mkS = (lab, get, set, step, fmt) => { const w = el('div', { cls: 'stepper', role: 'group', 'aria-label': lab }); w.innerHTML = `<span class="snl">${lab}</span><button type="button" aria-label="Less">−</button><output aria-live="polite"></output><button type="button" aria-label="More">+</button>`; const [a, b] = w.querySelectorAll('button'), o = w.querySelector('output'); const upd = () => o.textContent = fmt(get()); a.addEventListener('click', () => { set(get() - step); upd(); }); b.addEventListener('click', () => { set(get() + step); upd(); }); upd(); return { el: w, upd }; };
    const sB = mkS('Bypass', () => m.B, v => moveTo(v, m.F, 'step'), .5, v => v.toFixed(1)), sF = mkS('Fan PR', () => m.F, v => moveTo(m.B, v, 'step'), .01, v => v.toFixed(2));
    stp.append(sB.el, sF.el); root.appendChild(stp);

    /* ---- readouts ---- */
    const ro = UI.readouts(full ? [
      { id: 'f', label: 'Mission fuel', unit: 'kg', hl: true, fmt: v => fmtInt(Math.round(v)) },
      { id: 'd', label: 'vs best', unit: '%', fmt: v => (v < .05 ? '+0.0' : '+' + v.toFixed(v < 10 ? 1 : 0)), delta: false },
      { id: 'D', label: 'Fan diameter', unit: 'm', fmt: v => v.toFixed(2) },
      { id: 't', label: 'TSFC', unit: 'mg/N/s', fmt: v => v.toFixed(2) },
      { id: 'vc', label: 'Core jet', unit: 'm/s', fmt: v => fmtInt(Math.round(v)) },
      { id: 'vb', label: 'Bypass jet', unit: 'm/s', fmt: v => fmtInt(Math.round(v)) }
    ] : [
      { id: 'f', label: 'Mission fuel', unit: 'kg', hl: true, fmt: v => fmtInt(Math.round(v)) },
      { id: 'd', label: 'vs best', unit: '%', fmt: v => (v < .05 ? '+0.0' : '+' + v.toFixed(v < 10 ? 1 : 0)), delta: false }
    ], { row: true });
    const nope = UI.feedback('info'); nope.el.hidden = true;
    root.append(ro.el, nope.el);

    /* ---- optimiser buttons ---- */
    const brow = el('div', { cls: 'p3btns' });
    const bRoll = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('play')}<span>Roll downhill</span>`);
    const count = el('span', { cls: 'p3timer', 'aria-live': 'polite' });
    const optFb = UI.feedback('target'); optFb.el.hidden = true;
    if (mode !== 'shake') { brow.append(bRoll); ctl.append(brow); }
    let bNM = null;
    if (full) { bNM = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('bolt')}<span>Try a smarter method</span>`); const fw = el('div', { cls: 'p3btns' }); fw.appendChild(bNM); brow.appendChild(UI.fold(4, fw, 'Grad: a smarter method')); }
    if (mode !== 'shake') ctl.append(count, optFb.el);

    /* ---- shake the world ---- */
    let hist = null, bShake = null, sro = null, dseg = null, prog = null;
    if (mode !== 'land') {
      const sh = el('div', { cls: 'p3shake' });
      bShake = el('button', { type: 'button', cls: 'btn-p' }, `${M12.ico('replay')}<span>Shake the world</span>`);
      sro = UI.readouts([{ id: 'mu', label: 'Typical (mean)', unit: 'kg', hl: true, empty: 'shake first', fmt: v => fmtInt(Math.round(v)) }, { id: 'p90', label: 'Bad day (9 in 10 better)', unit: 'kg', empty: 'shake first', fmt: v => fmtInt(Math.round(v)) }, { id: 'sd', label: 'Spread (σ)', unit: 'kg', empty: 'shake first', fmt: v => '±' + fmtInt(Math.round(v)) }].concat(full ? [{ id: 'se', label: 'Error of the mean', unit: 'kg', empty: 'shake first', fmt: v => '±' + v.toFixed(0) }] : []), { row: true });
      hist = P3.canvas({ cls: 'p3hist', label: 'Histogram of mission fuel in 400 possible worlds.', h: 190, draw: drawHist });
      dseg = UI.seg({ label: 'Design for', value: m.design || '', options: [['typical', 'Design for a typical day'], ['bad', 'Design for a bad day']], onChange: v => { m.design = v; ensureRobust(); } });
      prog = el('div', { cls: 'p3progw', hidden: true }, `<p class="hint">Exploring 525 designs × 400 worlds…</p><div class="p3prog"><i></i></div>`);
      const robFb = UI.feedback('info'); robFb.el.hidden = true; m._robFb = robFb;
      if (opts.ctlHost) { ctl.append(bShake, dseg.el, prog, robFb.el); sh.append(hist.el, sro.el); }
      else sh.append(bShake, hist.el, sro.el, dseg.el, prog, robFb.el);
      root.appendChild(sh);
      bShake.addEventListener('click', () => shake(true));
    }

    /* ---- PhD drawer: uncertainty settings and sensitivity ---- */
    let sens = null;
    if (full) {
      const dr = el('div');
      dr.appendChild(h('<p class="sbody">How wrong could each guess be? One standard deviation for each uncertain input. The bars show how much of the fuel spread each input causes alone, at your design (first-order shares, on the same random draws).</p>'));
      const defs = [['kn', 'Nacelle drag', 0, .5, .01, v => '×e^(±' + v.toFixed(2) + ')'], ['piDuct', 'Bypass-duct loss', 0, .01, .0005, v => '±' + (v * 100).toFixed(2) + ' pts'], ['mref', 'Engine weight', 0, .25, .01, v => '±' + Math.round(v * 100) + '%'], ['etaF', 'Fan efficiency', 0, .02, .001, v => '±' + (v * 100).toFixed(1) + ' pts'], ['Egg', 'Core energy', 0, .04, .001, v => '±' + (v * 100).toFixed(1) + '%']];
      let tSig = 0;
      defs.forEach(([k, name, a, b, st, fmt]) => dr.appendChild(UI.slider({ name, min: a, max: b, step: st, value: m.sig[k], fmt, onInput: v => { m.sig[k] = v; clearTimeout(tSig); tSig = setTimeout(() => { if (!alive()) return; if (m.lastShake) shake(false); updSens(); if (m.design) ensureRobust(); map.redraw(); }, 160); } }).el));
      sens = UI.minibars(MD.INPUTS.map(([k, name]) => ({ id: k, label: name, color: 'var(--w-hot)' })));
      dr.append(h('<p class="mbcap">Share of the spread, at your design</p>'), sens.el);
      const sensNote = el('p', { cls: 'hint' }); dr.appendChild(sensNote); m._sensNote = sensNote;
      const reset = el('button', { type: 'button', cls: 'btn-os' }, 'Reset the guesses'); reset.addEventListener('click', () => { m.sig = Object.assign({}, MD.SIG0); rerender(); }); dr.appendChild(reset);
      root.appendChild(UI.fold(5, dr, 'PhD: how wrong could each guess be?'));
    }
    function rerender() { host.innerHTML = ''; P3.mdoTool(host, opts); }
    let tSens = 0;
    function updSens() {
      if (!sens) return; clearTimeout(tSens);
      tSens = setTimeout(() => { if (!alive()) return; const s = MD.sensitivity(m.B, m.F, m.sig); if (!s) { MD.INPUTS.forEach(([k]) => sens.set(k, 0, '–')); return; } s.forEach(o => sens.set(o.k, o.share, Math.round(o.share * 100) + '%'));
        const top = s[0], kn = s.find(o => o.k === 'kn'), fl = field(m), D = P.engine(m.B, m.F, null, true).D;
        m._sensNote.textContent = `Here the biggest share is ${top.name.toLowerCase()} (${Math.round(top.share * 100)}%). Nacelle-drag doubt is only ${Math.round(kn.share * 100)}% at this fan size (${D.toFixed(2)} m against the 1.98 m reference): drag uncertainty bites when you extrapolate away from the fan you have data for. Drag the dot to a bigger fan and watch it grow.`; }, 120);
    }

    /* ---- tasks ---- */
    let tasks = null;
    if (full) {
      const T = [['t1', 'Beat the optimiser: place the dot by hand, then press “Roll downhill”.'], ['t2', 'Change the question: flip the score to “Engine alone” and back. Note both optima.'], ['t3', 'Shake the world at three different designs and compare.'], ['t4', 'Design for a bad day by hand: get your bad-day fuel within 5 kg of the tool’s best.'], ['t5', 'Switch off “Weight”. Where does the optimum go?']];
      tasks = el('ul', { cls: 'p3tasks', 'aria-label': 'Guided tasks' }, T.map(([k, t]) => `<li data-k="${k}"><i aria-hidden="true"></i><span>${t}</span></li>`).join(''));
      const det = el('details', { cls: 'p3taskbox' }); det.open = !(M12.layout && M12.layout() === 'phone'); det.innerHTML = '<summary><span>Your tasks</span><b class="p3tcount"></b></summary>'; det.appendChild(tasks);
      root.insertBefore(det, ro.el.nextSibling); m._tcount = det.querySelector('.p3tcount');
    }
    const taskMeta = el('div'); if (full) root.appendChild(taskMeta);
    function updTasks() {
      if (!tasks) return;
      tasks.querySelectorAll('li').forEach(li => { const on = !!m.tasks[li.dataset.k]; li.classList.toggle('ok', on); li.setAttribute('aria-label', li.textContent + (on ? ': done' : '')); });
      if (m._tcount) m._tcount.textContent = `${['t1', 't2', 't3', 't4', 't5'].filter(k => m.tasks[k]).length} of 5 done`;
      if (m.tasks.t1 && m.tasks.t2 && m.tasks.t3) { opts.markTry && opts.markTry(); }
      if (m.tasks.t5 && !m.weight) { const b = field(m).best; taskMeta.innerHTML = `<p class="fb ok keep">${M12.ico('tick')}<span>Without the weight penalty the best fan grows to bypass ratio <b>${b.B.toFixed(1)}</b>. Weight is what holds the fan back, so a lighter fan, casing and gearbox is where research money moves the optimum most.</span></p>`; }
      else if (!m.weight) taskMeta.innerHTML = '';
      else taskMeta.innerHTML = '';
      if (opts.onTasks) opts.onTasks(m.tasks);
    }

    /* ---- interaction ---- */
    function moveTo(B, F, why) {
      m.B = clamp(B, BOX.B0, BOX.B1); m.F = clamp(F, BOX.F0, BOX.F1);
      if (why === 'drag' || why === 'key' || why === 'step') { m.hand = true; stopAnim(); m.gd = m.nm = null; }
      upd(); map.redraw();
    }
    function upd() {
      const fl = field(m), r = P.engine(m.B, m.F, null, m.installed, { drag: m.drag, weight: m.weight });
      if (!r) { ['f', 'd', 'D', 't', 'vc', 'vb'].forEach(k => ro.set(k, null)); nope.el.hidden = false; nope.set('No engine here: the fan would take all of the core’s power. Move the dot down or to the left.'); }
      else { nope.el.hidden = true; ro.set('f', r.fuel); ro.set('d', (r.fuel / fl.best.f - 1) * 100); ro.set('D', r.D); ro.set('t', r.tsfcMg); ro.set('vc', r.Vc); ro.set('vb', r.Vb); }
      sB.upd(); sF.upd();
      { const S = M12.state(); if (opts.stage !== false && M12.stage.scene === 'A' && S.view === 'concept' && S.c === 'n13') M12.stage.set({ bpr: m.B }); }
      if (m.design && m.robust && m.lastShake) checkBad();
    }
    function refresh(fieldChanged) { stopAnim(); upd(); map.redraw(); if (fieldChanged) optFb.el.hidden = true; updTasks(); }
    const evPt = e => { const r = map.cv.getBoundingClientRect(); return [Bi(e.clientX - r.left), Fi(e.clientY - r.top)]; };
    map.cv.addEventListener('pointerdown', e => { if (!geom) return; e.preventDefault(); map.cv.focus({ preventScroll: true }); drag = true; try { map.cv.setPointerCapture(e.pointerId); } catch (_) {} const [B, F] = evPt(e); moveTo(B, F, 'drag'); });
    map.cv.addEventListener('pointermove', e => { if (!drag) return; const [B, F] = evPt(e); moveTo(B, F, 'drag'); });
    const end = () => { if (!drag) return; drag = false; map.redraw(); updSens(); live(`Design: bypass ratio ${m.B.toFixed(1)}, fan pressure ratio ${m.F.toFixed(2)}.`); };
    map.cv.addEventListener('pointerup', end); map.cv.addEventListener('pointercancel', end);
    map.cv.addEventListener('keydown', e => { const k = e.shiftKey ? 4 : 1; let d = null; if (e.key === 'ArrowRight') d = [.25 * k, 0]; else if (e.key === 'ArrowLeft') d = [-.25 * k, 0]; else if (e.key === 'ArrowUp') d = [0, .005 * k]; else if (e.key === 'ArrowDown') d = [0, -.005 * k]; if (!d) return; e.preventDefault(); e.stopPropagation(); moveTo(m.B + d[0], m.F + d[1], 'key'); updSens(); });
    map.cv.addEventListener('focus', () => map.redraw()); map.cv.addEventListener('blur', () => map.redraw());

    /* ---- roll downhill (projected gradient descent) ---- */
    bRoll.addEventListener('click', () => {
      stopAnim(); m.nm = null;
      const o = scoreOpts(m), fl = field(m), start = [m.B, m.F], f0 = MD.fuel(m.B, m.F, o);
      const res = MD.descend(m.B, m.F, o, 60);
      if (res.stuck) { optFb.el.hidden = false; optFb.set('The ball cannot start here: there is no engine at this point. Move it into the coloured region.'); return; }
      m.gd = { path: res.path, k: 0 }; const N = res.path.length - 1;
      const fin = () => { const q = res.path[N]; m.B = q[0]; m.F = q[1]; m.gd.k = N; upd(); map.redraw(); count.textContent = `Analyses used: ${res.n}`;
        const gap = f0 - fl.best.f; optFb.el.hidden = false;
        if (m.hand && f0 != null) { m.tasks.t1 = true; optFb.set(`You placed it <b>${gap < 1 ? 'on the optimum' : kg(gap) + ' above the optimum'}</b>${gap < 15 ? ': as good as the optimiser' : ''}. The ball took ${N} steps and ${res.n} analyses (each one a full engine-and-aircraft calculation).`, gap < 15); }
        else optFb.set(`Downhill in ${N} steps, ${res.n} analyses. It stops where every direction is uphill: the bottom of the valley at bypass ratio ${q[0].toFixed(1)}.`, true);
        m.hand = false; updTasks(); updSens(); live(`Rolled downhill to bypass ratio ${q[0].toFixed(1)}, fan pressure ratio ${q[1].toFixed(2)}, in ${res.n} analyses.`); };
      if (rm()) return fin();
      let t = 0, k = 0;
      anim = M12.frame(dt => { if (!alive()) { stopAnim(); return false; } t += dt; while (t > .06 && k < N) { t -= .06; k++; } m.gd.k = k; const q = res.path[k]; m.B = q[0]; m.F = q[1]; count.textContent = `Analyses used: ${Math.round(res.n * k / Math.max(1, N))}`; ro.set('f', q[2], { nodelta: true }); map.redraw(); if (k >= N) { stopAnim(); fin(); } return true; });
    });
    if (bNM) bNM.addEventListener('click', () => {
      stopAnim(); m.gd = null;
      const o = scoreOpts(m), res = MD.nelder(m.B, m.F, o, 80), gd = MD.descend(m.B, m.F, o, 60);
      m.nm = { hist: res.hist, k: 0 }; const N = res.hist.length - 1;
      const fin = () => { const q = res.best; m.B = q[0]; m.F = q[1]; m.nm.k = N; upd(); map.redraw(); count.textContent = `Analyses used: ${res.n} (downhill from the same start: ${gd.n})`; optFb.el.hidden = false; optFb.set(`Nelder–Mead walks a triangle across the map: ${res.n} analyses, no gradients. Here it beats finite-difference descent (${gd.n}). With hundreds of variables it would not: that is where exact (adjoint) gradients win.`, true); updSens(); };
      if (rm()) return fin();
      let t = 0, k = 0;
      anim = M12.frame(dt => { if (!alive()) { stopAnim(); return false; } t += dt; while (t > .09 && k < N) { t -= .09; k++; } m.nm.k = k; const q = res.hist[k][0]; m.B = q[0]; m.F = q[1]; map.redraw(); if (k >= N) { stopAnim(); fin(); } return true; });
    });

    /* ---- Monte Carlo ---- */
    function shake(animate) {
      const S = samplesFor(m.sig), st = MD.stats(m.B, m.F, S);
      if (!st) { m.lastShake = null; hist && hist.redraw(); return; }
      const key = m.B.toFixed(2) + '/' + m.F.toFixed(3);
      m.lastShake = { B: m.B, F: m.F, st, t0: animate && !rm() ? performance.now() : 0, key: sigKey(m.sig) };
      if (!m.shakes.length || m.shakes[m.shakes.length - 1].k !== key) m.shakes.push({ k: key, B: m.B, F: m.F, st }); else m.shakes[m.shakes.length - 1].st = st;
      if (m.shakes.length > 3) m.shakes.shift();
      const distinct = new Set(); P3.capMem.shook = P3.capMem.shook || []; if (!P3.capMem.shook.includes(key)) P3.capMem.shook.push(key); if (P3.capMem.shook.length >= 3) m.tasks.t3 = true;
      sro.set('mu', st.mean); sro.set('p90', st.p90); sro.set('sd', st.sd); sro.set('se', st.sd / Math.sqrt(st.n));
      if (animate && !rm()) { const off = M12.frame(() => { if (!alive()) { off(); return false; } hist.redraw(); if (performance.now() - m.lastShake.t0 > 1300) { off(); hist.redraw(); return false; } return true; }); }
      else hist.redraw();
      if (m.design) checkBad();
      updTasks(); live(`400 possible worlds: typical ${fmtInt(Math.round(st.mean))} kg, bad day ${fmtInt(Math.round(st.p90))} kg, spread ${Math.round(st.sd)} kg.`);
    }
    function drawHist(g, W, H, col) {
      const L = m.lastShake; const x0 = 10, x1 = W - 10, yb = H - 34, yt = 18;
      g.strokeStyle = col('line'); g.beginPath(); g.moveTo(x0, yb + .5); g.lineTo(x1, yb + .5); g.stroke();
      if (!L) { const two = W < 520; P3.txt(g, two ? 'Press “Shake the world”:' : 'Press “Shake the world”: 400 possible worlds rain down here.', W / 2, (yt + yb) / 2 - (two ? 10 : 0), { color: col('ink2'), align: 'center', w: 600 }); if (two) P3.txt(g, '400 possible worlds rain down here.', W / 2, (yt + yb) / 2 + 12, { color: col('ink3'), align: 'center' }); return; }
      const all = m.shakes.map(s => s.st.values).concat([L.st.values]); let lo = Infinity, hi = -Infinity; all.forEach(v => { lo = Math.min(lo, v[0]); hi = Math.max(hi, v[v.length - 1]); });
      lo = Math.floor((lo - 20) / 50) * 50; hi = Math.ceil((hi + 20) / 50) * 50;
      const Xv = v => x0 + (v - lo) / (hi - lo) * (x1 - x0);
      const nb = Math.max(24, Math.min(60, Math.round((x1 - x0) / 9))), bw = (hi - lo) / nb, r = Math.min(3.2, (x1 - x0) / nb / 2 - .4);
      /* earlier designs as outlines */
      m.shakes.slice(0, -1).forEach((s, si) => { const cnt = new Array(nb).fill(0); s.st.values.forEach(v => cnt[clamp(Math.floor((v - lo) / bw), 0, nb - 1)]++); const mx = Math.max(...cnt); g.strokeStyle = col('ink3'); g.globalAlpha = .7; g.lineWidth = 1.5; g.beginPath(); cnt.forEach((c, i) => { const y = yb - c / 400 * (yb - yt) * 5.2; const xa = x0 + i * (x1 - x0) / nb, xb = xa + (x1 - x0) / nb; i ? g.lineTo(xa, y) : g.moveTo(xa, y); g.lineTo(xb, y); }); g.stroke(); g.globalAlpha = 1; const mi = cnt.indexOf(mx); P3.txt(g, `${s.B.toFixed(1)} / ${s.F.toFixed(2)}`, x0 + (mi + .5) * (x1 - x0) / nb, yb - mx / 400 * (yb - yt) * 5.2 - 10, { color: col('ink3'), align: 'center', mono: true }); });
      /* current: dots raining into stacks */
      const k = L.t0 ? clamp((performance.now() - L.t0) / 1100, 0, 1) : 1;
      const stack = new Array(nb).fill(0), dy = Math.min(2 * r + .6, (yb - yt) / 42);
      g.fillStyle = col('hot');
      L.st.values.forEach((v, i) => { const b = clamp(Math.floor((v - lo) / bw), 0, nb - 1); const n = stack[b]++; const cx = x0 + (b + .5) * (x1 - x0) / nb, cy = yb - r - n * dy; const delay = (i % 97) / 97 * .55, kk = clamp((k - delay) / .45, 0, 1); if (kk <= 0) return; const y = lerp(yt - 10, cy, kk * kk); g.globalAlpha = .9; g.beginPath(); g.arc(cx, y, r, 0, 7); g.fill(); });
      g.globalAlpha = 1;
      if (k >= 1) {
        const mk = (v, lab, dash, al) => { const x = Xv(v); g.strokeStyle = col('ink'); g.lineWidth = 1.5; g.setLineDash(dash); g.beginPath(); g.moveTo(x, yt - 4); g.lineTo(x, yb); g.stroke(); g.setLineDash([]); P3.txt(g, lab, x + (al === 'right' ? -4 : 4), yt + 2, { color: col('ink'), align: al, w: 600 }); };
        mk(L.st.p10, 'P10', [4, 4], 'right'); mk(L.st.mean, 'μ', [], 'left'); mk(L.st.p90, 'P90', [4, 4], 'left');
      }
      [lo, (lo + hi) / 2, hi].forEach((v, i) => P3.txt(g, fmtInt(Math.round(v)), Xv(v), yb + 14, { color: col('ink2'), mono: true, align: i === 0 ? 'left' : i === 2 ? 'right' : 'center' }));
      P3.txt(g, 'mission fuel, kg', W / 2, yb + 28, { color: col('ink3'), align: 'center' });
    }
    function ensureRobust() {
      if (!m.installed || !m.drag || !m.weight) { m.installed = m.drag = m.weight = true; seg && seg.set('ac'); tD && tD.set(true); tW && tW.set(true); refresh(true); }
      const key = sigKey(m.sig);
      if (m.robust && m.robust.key === key) { showRobust(); return; }
      prog.hidden = false; const bar = prog.querySelector('i');
      P3.robustFor(Object.assign({}, m.sig), (i, N) => { if (alive()) bar.style.width = (i / N * 100).toFixed(1) + '%'; }, res => { m.robust = { key, res }; if (!alive()) return; prog.hidden = true; showRobust(); });
    }
    function showRobust() {
      map.redraw(); const r = m.robust.res, fb = m._robFb; fb.el.hidden = false;
      const nom = MD.stats(r.mean.B, r.mean.F, samplesFor(m.sig));
      if (m.design === 'bad') fb.set(`Bad-day design: bypass ratio <b>${r.p90.B.toFixed(1)}</b>, fan pressure ratio ${r.p90.F.toFixed(3)}. Bad day ${kg(r.p90.p90)} against ${kg(nom.p90)} for the typical-day design, and only ${kg(r.p90.mean - r.mean.mean)} worse on a typical day. The cautious design uses a slightly smaller fan: it loses less when the drag or weight guesses turn out optimistic.`);
      else fb.set(`Typical-day design: bypass ratio <b>${r.mean.B.toFixed(1)}</b>, fan pressure ratio ${r.mean.F.toFixed(3)}, mean ${kg(r.mean.mean)}. Almost exactly the deterministic optimum: on average, the guesses cancel.`);
      if (m.lastShake) checkBad();
    }
    function checkBad() {
      if (!m.robust || m.design !== 'bad' || !m.lastShake || m.lastShake.key !== m.robust.key) return;
      const L = m.lastShake, gap = L.st.p90 - m.robust.res.p90.p90;
      if (Math.abs(L.B - m.B) < 1e-6 && Math.abs(L.F - m.F) < 1e-6 && gap <= 5 && !m.tasks.t4) { m.tasks.t4 = true; updTasks(); live('Bad-day design found by hand.'); }
    }

    /* ---- first paint ---- */
    upd(); updTasks(); updSens();
    if (m.lastShake && hist) { const st = m.lastShake.st; sro.set('mu', st.mean, { nodelta: true }); sro.set('p90', st.p90, { nodelta: true }); sro.set('sd', st.sd, { nodelta: true }); sro.set('se', st.sd / Math.sqrt(st.n), { nodelta: true }); }
    if (m.design && dseg) ensureRobust();
    return { el: root, mem: m, shake: () => shake(true), redraw: () => map.redraw(), stop: stopAnim };
  };

  /* ================================================================
     The capstone page (#capstone-mdo)
     ================================================================ */
  M12.special('capstone-mdo', {
    page(pg, shh, col, hdr) {
      hdr(shh, 'Capstone B');
      col.classList.add('p3cap');
      col.innerHTML = `<p class="slabel"><span class="lvb l5">PHD / RESEARCH</span><span>Capstone B</span></p><h1 class="h1x" tabindex="-1">Find the minimum-fuel bypass ratio, then make it robust</h1>
        <p class="sub">Drag your design across a fuel map, roll downhill with an optimiser, then shake the world with 400 uncertain futures and choose a design that shrugs them off.</p>`;
      P3.mdoTool(col, { mem: MEM, mode: 'full', markTry: () => M12.progress && M12.progress.tryDone && M12.progress.tryDone('n13') });
      col.appendChild(h(`<p class="model-note"><svg class="ico" viewBox="0 0 24 24" data-i="info"></svg><span>Simple model for learning (§6.4 of the module notes): an ideal fan stream, a fixed core energy, nacelle drag and weight that grow with fan size, and a Breguet mission of 3,000 km. Real design tools couple hundreds of variables. Every number on this page is computed live.</span></p>`));
      col.appendChild(h(`<div class="chips"><a class="btn-os" href="exercises/mdo_bypass_ratio.ipynb">Do it for real: the MDO notebook</a><button type="button" class="btn-os" data-go13>Back to the lesson</button></div>`));
      const b = col.querySelector('[data-go13]'); if (b) b.addEventListener('click', () => { location.hash = '#n13-try'; });
      if (M12.paint) M12.paint(col);
    }
  });
})();
