/* =====================================================================
   Phase 2 widget kit for n4, n5, n6, n7, n8, n12 and capstone A.
   Loaded after core (M12.ui exists) and before the concept files.
   window.P2K = { status, refs, typed, stack, schematic, profile, chips,
                  note, B, flameRace, fold }
   ===================================================================== */
(function () {
  const UI = M12.ui, el = M12.el, h = M12.h, esc = M12.esc, fmtInt = M12.fmtInt, clamp = M12.clamp, lerp = M12.lerp;
  const K = window.P2K = {};
  const ico = n => M12.ico(n);

  /* a full, explicit Scene B state for phase-2 beats (Scene B state persists between beats of one concept) */
  K.B = patch => Object.assign({ saf: 0, co2: 0, contrail: false, lower: false, fuel: .8, trails: false, pt: 'none', pw: null, turb: 1, motorKW: 1000, battKg: null, xray: false, h2: 0, tankL: 1.6, ins: .15, frost: .5, vent: 0, slab: false, tankV: 7.7, rows: 3, N: 2, d: null, blow: 0, chord: 1, fold: false, showLift: false, vjv: 1.6, bli: false, wake: false, slow: .85, fail: false, radK: 1, lt: null, acts: null }, patch || {});

  /* dated status card (same look as UI.status, own data) */
  K.status = (title, date, text, src) => h(`<div class="status"><p class="se"><span>${esc(title)}</span><span>${esc(date ? 'as of ' + date : '')}</span></p><p>${text}</p>${src ? `<a href="${esc(src)}" target="_blank" rel="noopener">Source</a>` : ''}</div>`);
  K.refs = list => h(`<ul class="refs">${list.map(r => `<li>${r}</li>`).join('')}</ul>`);
  K.note = (txt) => h(`<p class="model-note">${ico('info')}<span>${txt || 'A simple model for learning. Real design tools add many more effects.'}</span></p>`);
  K.sb = t => h(`<p class="sbody">${t}</p>`);

  /* typed answer: number field + Check + feedback + "Show solution" */
  K.typed = function (o) {
    const id = 'ty' + Math.random().toString(36).slice(2, 7);
    const root = el('div', { cls: 'p2typed keep' });
    root.innerHTML = `<p class="tq"><label for="${id}">${o.q}</label></p><div class="trow"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="${esc(o.ph || 'your answer')}"><span class="tu">${esc(o.unit || '')}</span><button type="button" class="btn-os">Check</button></div><p class="tf" aria-live="polite"></p>${o.solution ? `<div class="tsol"><button type="button" class="tsb" aria-expanded="false">${ico('chev')}<span>Show solution</span></button><div class="tsi">${o.solution}</div></div>` : ''}`;
    const inp = root.querySelector('input'), fb = root.querySelector('.tf');
    const check = () => {
      const v = parseFloat(String(inp.value).replace(/[, ]/g, '').replace('−', '-'));
      if (!isFinite(v)) { fb.innerHTML = 'Type a number first.'; fb.className = 'tf'; return; }
      const r = o.check(v);
      fb.innerHTML = (r.ok ? ico('tick') : ico('info')) + `<span>${r.msg}</span>`; fb.className = 'tf ' + (r.ok ? 'ok' : 'no');
      if (r.ok && o.onRight) o.onRight();
    };
    root.querySelector('.btn-os').addEventListener('click', check);
    inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') check(); });
    const sb = root.querySelector('.tsb'); if (sb) sb.addEventListener('click', () => { const op = !root.classList.contains('open'); root.classList.toggle('open', op); sb.setAttribute('aria-expanded', op); sb.querySelector('span').textContent = op ? 'Hide solution' : 'Show solution'; });
    return { el: root, set: v => { inp.value = v; } };
  };
  K.within = (v, lo, hi, okMsg, loMsg, hiMsg) => v >= lo && v <= hi ? { ok: true, msg: okMsg } : { ok: false, msg: v < lo ? loMsg : hiMsg };

  /* horizontal stacked mass bar(s): rows [{label, parts:[{k,label,v,color}]}] */
  K.stack = function (o) {
    const root = el('div', { cls: 'p2stack keep', role: 'img' });
    function set(rows, max) {
      max = max || Math.max(...rows.map(r => r.parts.reduce((a, p) => a + p.v, 0)));
      root.innerHTML = rows.map(r => { const tot = r.parts.reduce((a, p) => a + p.v, 0); return `<div class="srow${r.hl ? ' hl' : ''}"><div class="sl"><span>${esc(r.label)}</span><b>${r.total || fmtInt(tot) + ' kg'}</b></div><div class="sbar">${r.parts.map(p => p.v > 0 ? `<i style="width:${(p.v / max * 100).toFixed(2)}%;background:${p.color}" title="${esc(p.label)}: ${fmtInt(p.v)} kg"></i>` : '').join('')}</div></div>`; }).join('') +
        (o && o.legend !== false ? `<div class="slegend">${rows[0].parts.map(p => `<span><i style="background:${p.color}"></i>${esc(p.label)}</span>`).join('')}</div>` : '');
      root.setAttribute('aria-label', rows.map(r => r.label + ': ' + r.parts.map(p => p.label + ' ' + fmtInt(p.v) + ' kg').join(', ')).join('; '));
    }
    return { el: root, set };
  };

  /* power-train schematic (the engineer's "diagram view"); animated dashes run along powered links */
  K.schematic = function () {
    const root = el('div', { cls: 'p2sch keep' });
    const N = { tank: [22, 30, 'Fuel', 'ker'], batt: [22, 116, 'Battery', 'el'], turb: [104, 30, 'Turbine', 'metal'], gen: [104, 30, 'Turbine + generator', 'metal'], inv: [104, 116, 'Inverter', 'el'], mot: [186, 116, 'Motor', 'el'], gear: [186, 30, 'Gearbox', 'metal'], prop: [254, 73, 'Prop', 'metal'], lh2: [22, 30, 'LH₂ tank', 'h2'], fc: [104, 30, 'Fuel cell', 'h2'] };
    const L = {
      conv: [['tank', 'turb', 'ker'], ['turb', 'gear', 'shaft'], ['gear', 'prop', 'shaft']],
      parallel: [['tank', 'turb', 'ker'], ['turb', 'gear', 'shaft'], ['batt', 'inv', 'el'], ['inv', 'mot', 'el'], ['mot', 'gear', 'shaft'], ['gear', 'prop', 'shaft']],
      series: [['tank', 'gen', 'ker'], ['gen', 'inv', 'el'], ['batt', 'inv', 'el'], ['inv', 'mot', 'el'], ['mot', 'prop', 'shaft']],
      turbo: [['tank', 'gen', 'ker'], ['gen', 'inv', 'el'], ['inv', 'mot', 'el'], ['mot', 'prop', 'shaft']],
      elec: [['batt', 'inv', 'el'], ['inv', 'mot', 'el'], ['mot', 'prop', 'shaft']],
      fc: [['lh2', 'fc', 'h2'], ['fc', 'inv', 'el'], ['batt', 'inv', 'el'], ['inv', 'mot', 'el'], ['mot', 'prop', 'shaft']]
    };
    function set(mode) {
      const links = L[mode] || L.conv, used = new Set(); links.forEach(l => { used.add(l[0]); used.add(l[1]); });
      const box = id => N[id];
      let s = `<svg viewBox="0 0 286 150" role="img" aria-label="Power-train diagram: ${links.map(l => box(l[0])[2] + ' to ' + box(l[1])[2]).join(', ')}">`;
      links.forEach(([a, b, c]) => { const A = box(a), B = box(b); const x1 = A[0] + 28, y1 = A[1] + 14, x2 = B[0] + 28, y2 = B[1] + 14; s += `<path class="lk ${c}" d="M${x1},${y1} L${x2},${y2}"/>`; });
      [...used].forEach(id => { const [x, y, t, c] = box(id); s += `<g class="nd ${c}"><rect x="${x - 6}" y="${y}" width="68" height="28" rx="8"/><text x="${x + 28}" y="${y + 18.5}">${t.length > 12 ? t.replace('Turbine + generator', 'Turbo-gen') : t}</text></g>`; });
      root.innerHTML = s + '</svg>';
    }
    return { el: root, set };
  };

  /* n4 "Share the load": power profile with a draggable horizontal turbine line */
  K.profile = function (o) {
    const root = el('div', { cls: 'chart p2prof keep' });
    root.innerHTML = `<p class="ch-t"><span>Power needed on one short flight</span><small>% of take-off</small></p><canvas tabindex="0" role="slider" aria-label="Turbine size, drag up or down" aria-valuemin="45" aria-valuemax="100"></canvas><p class="ch-s" aria-live="polite"></p>`;
    const cv = root.querySelector('canvas'), sum = root.querySelector('.ch-s');
    let v = o.value || 1, W = 0, H = 0, dpr = 1;
    const prof = window.P2.PROFILE, T = prof.reduce((a, s) => a + s.min, 0);
    const pad = { l: 44, r: 12, t: 12, b: 34 };
    const col = n => getComputedStyle(root).getPropertyValue(n).trim() || '#888';
    const Y = p => pad.t + (1 - p) * (H - pad.t - pad.b), X = m => pad.l + m / T * (W - pad.l - pad.r);
    function draw() {
      const w = root.clientWidth; if (!w) return; dpr = Math.min(2, window.devicePixelRatio || 1); const hh = Math.round(clamp(w * .5, 170, 230));
      if (w !== W || hh !== H) { W = w; H = hh; cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; }
      const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      c.font = '500 14px "JetBrains Mono", monospace'; c.textBaseline = 'middle'; c.fillStyle = col('--w-ink2'); c.strokeStyle = col('--w-line'); c.lineWidth = 1;
      [0, .5, 1].forEach(p => { c.beginPath(); c.moveTo(pad.l, Math.round(Y(p)) + .5); c.lineTo(W - pad.r, Math.round(Y(p)) + .5); c.stroke(); c.textAlign = 'right'; c.fillText(Math.round(p * 100) + '', pad.l - 8, Y(p)); });
      let m0 = 0; c.font = '500 14px "Inter Tight", sans-serif';
      prof.forEach((s, i) => {
        const x0 = X(m0), x1 = X(m0 + s.min);
        const below = Math.min(s.p, v), above = Math.max(0, s.p - v);
        c.fillStyle = col('--w-ker'); c.globalAlpha = .55; c.fillRect(x0, Y(below), x1 - x0 - 1, Y(0) - Y(below));
        if (above > 0) { c.fillStyle = col('--w-el'); c.globalAlpha = .85; c.fillRect(x0, Y(s.p), x1 - x0 - 1, Y(v) - Y(s.p)); }
        c.globalAlpha = 1; c.fillStyle = col('--w-ink2'); c.textAlign = 'center';
        const lab = W < 400 ? s.name.replace('Take-off', 'T/O').replace('Descent', 'Desc.') : s.name; if (x1 - x0 > 30) c.fillText(lab, (x0 + x1) / 2, H - 14); else { /* too narrow (take-off is 2 minutes): name it beside its top */ c.textAlign = 'left'; c.fillText(s.name, x1 + 5, Y(s.p) + 11); }
        m0 += s.min;
      });
      /* the turbine line and its handle */
      const y = Y(v); c.strokeStyle = col('--accent'); c.lineWidth = 2.5; c.setLineDash([]); c.beginPath(); c.moveTo(pad.l, y); c.lineTo(W - pad.r, y); c.stroke();
      c.fillStyle = col('--accent'); c.beginPath(); c.arc(W - pad.r - 14, y, 10, 0, Math.PI * 2); c.fill(); c.strokeStyle = col('--w-bg'); c.lineWidth = 2; c.stroke();
      c.fillStyle = col('--w-ink'); c.font = '600 14px "Inter Tight", sans-serif'; c.textAlign = 'right'; c.fillText('Turbine ' + Math.round(v * 100) + '%', W - pad.r - 30, v > .9 ? y + 16 : y - 13);
      sum.textContent = o.summary ? o.summary(v) : '';
      cv.setAttribute('aria-valuenow', Math.round(v * 100)); cv.setAttribute('aria-valuetext', 'Turbine ' + Math.round(v * 100) + ' percent of take-off power');
    }
    const setV = (x, user) => { v = clamp(Math.round(x * 100) / 100, .45, 1); draw(); if (user && o.onInput) o.onInput(v); };
    const fromY = e => { const r = cv.getBoundingClientRect(); return 1 - (e.clientY - r.top - pad.t) / (H - pad.t - pad.b); };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); root.classList.add('drag'); setV(fromY(e), true); const mv = ev => setV(fromY(ev), true); const up = () => { root.classList.remove('drag'); cv.removeEventListener('pointermove', mv); }; cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', up, { once: true }); cv.addEventListener('pointercancel', up, { once: true }); });
    cv.addEventListener('keydown', e => { const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? .01 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -.01 : 0; if (d) { e.preventDefault(); e.stopPropagation(); setV(v + d * (e.shiftKey ? 5 : 1), true); } });
    if (window.ResizeObserver) new ResizeObserver(draw).observe(root);
    M12.on('theme', draw); setTimeout(draw, 0);
    return { el: root, set: x => setV(x), get: () => v, draw };
  };

  /* tap-to-open fact chips (In the engine): one card open at a time */
  K.chips = function (items, o) {
    const root = el('div', { cls: 'p2chips keep' });
    const row = el('div', { cls: 'crow2', role: 'tablist' }), card = el('div', { cls: 'ecard', 'aria-live': 'polite' });
    items.forEach((it, i) => { const b = el('button', { type: 'button', role: 'tab', 'aria-selected': 'false' }, `${ico(it.ico || 'target')}<span>${esc(it.chip)}</span>`); b.addEventListener('click', () => show(i, true)); row.appendChild(b); });
    root.append(row, card);
    function show(i, user) { [...row.children].forEach((b, j) => b.setAttribute('aria-selected', j === i)); const it = items[i]; card.innerHTML = `<p class="et">${it.title}</p>${it.sub ? `<p class="es">${it.sub}</p>` : ''}<p class="eb">${it.body}</p>${it.src ? `<p class="es"><a href="${esc(it.src)}" target="_blank" rel="noopener">Source</a></p>` : ''}`; it.on && it.on(); o && o.onShow && o.onShow(i, user); }
    if (!o || o.first !== false) show(o && o.start || 0, false);
    return { el: root, show };
  };

  /* n6 "Flame race": two glass tubes, fronts travelling at the laminar flame speeds */
  K.flameRace = function (o) {
    const root = el('div', { cls: 'chart p2race keep' });
    root.innerHTML = `<p class="ch-t"><span>Flame race, 1 m tubes</span><small>slowed 4×</small></p><canvas role="img"></canvas><p class="ch-s" aria-live="polite"></p>`;
    const cv = root.querySelector('canvas'), sum = root.querySelector('.ch-s');
    let W = 0, H = 0, t0 = null, raf = 0, phi = o.phi || 1;
    const col = n => getComputedStyle(root).getPropertyValue(n).trim() || '#888';
    const S = f => { const P = window.PHYS; if (f === 'kerosene' && (phi < .6 || phi > 1.4)) return 0; return P.flame.SL(f === 'kerosene' ? 'kerosene' : 'H2', phi, 300); };
    function frame(now) {
      raf = 0; const w = root.clientWidth; if (!w) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1); const hh = 150;
      if (w !== W) { W = w; H = hh; cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; }
      const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      const el2 = t0 == null ? 0 : (now - t0) / 1000 / 4; /* slowed 4× */
      const rows = [['Kerosene–air', 'kerosene', '--w-ker', 22], ['Hydrogen–air', 'H2', '--w-h2', 88]];
      const x0 = 12, x1 = W - 12; let running = false;
      c.font = '600 14px "Inter Tight", sans-serif'; c.textBaseline = 'alphabetic';
      rows.forEach(([lab, f, cc, y]) => {
        const s = S(f), pos = clamp(s * el2, 0, 1); if (t0 != null && pos < 1 && s > 0) running = true;
        c.fillStyle = col('--w-ink'); c.textAlign = 'left'; c.fillText(lab, x0, y);
        const ty = y + 10, th = 20;
        c.strokeStyle = col('--w-line'); c.lineWidth = 1.5; c.strokeRect(x0, ty, x1 - x0, th);
        c.fillStyle = col(cc); c.globalAlpha = .22; c.fillRect(x0 + (x1 - x0) * pos, ty + 1, (x1 - x0) * (1 - pos), th - 2); c.globalAlpha = 1;
        if (t0 != null && s > 0) { const fx = x0 + (x1 - x0) * pos; const g = c.createLinearGradient(fx - 26, 0, fx + 4, 0); g.addColorStop(0, 'rgba(255,79,0,0)'); g.addColorStop(.8, '#ff9a3c'); g.addColorStop(1, '#fff1d6'); c.fillStyle = g; c.fillRect(Math.max(x0, fx - 26), ty + 1, Math.min(30, fx - x0 + 4), th - 2); }
        c.font = '500 14px "JetBrains Mono", monospace'; c.textAlign = 'right'; c.fillStyle = col('--w-ink2');
        c.fillText(s > 0 ? s.toFixed(2) + ' m/s' : 'will not burn', x1, y); c.font = '600 14px "Inter Tight", sans-serif';
      });
      const sk = S('kerosene'), sh = S('H2');
      sum.textContent = sk > 0 ? `At this mixture hydrogen's flame runs ${(sh / sk).toFixed(1)} times faster than kerosene's.` : `At φ = ${phi.toFixed(2)} kerosene–air will not burn at all. Hydrogen still runs at ${sh.toFixed(2)} m/s.`;
      if (running) raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    if (window.ResizeObserver) new ResizeObserver(kick).observe(root);
    M12.on('theme', kick); setTimeout(kick, 0);
    return { el: root, light() { t0 = performance.now(); if (M12.state().rm) t0 -= 1e6; kick(); }, phi(p) { phi = p; kick(); } };
  };
  K.fold = (title, inner, open) => { const r = el('div', { cls: 'fold-block' + (open ? ' open' : '') }); r.innerHTML = `<button type="button" aria-expanded="${!!open}">${ico('chev')}<span>${esc(title)}</span></button><div class="fb-in"></div>`; r.querySelector('.fb-in').appendChild(inner); const b = r.querySelector('button'); b.addEventListener('click', () => { const o = !r.classList.contains('open'); r.classList.toggle('open', o); b.setAttribute('aria-expanded', o); }); return r; };
})();
