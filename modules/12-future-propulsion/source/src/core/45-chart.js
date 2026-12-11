/* ================================================================
   45 chart: hand-drawn canvas 2D charts (§3.3 "Chart canvas")
   M12.chart({ title, note, aspect, minH, x:{min,max,label,ticks,fmt}, y:{...},
               draw(g), cross:{ fmt(x) -> string } , summary() -> string, onX(x) })
   g: { ctx, X(x), Y(y), w, h, col(name), line(pts, style), area(top, bot, fill),
        dot(x, y, style), text(str, x, y, style), vline(x, style), hline(y, style), band(x0,x1,fill) }
   Colours by carrier name ('air','hot','h2','el','ker','saf','ok','ink','ink2','ink3','line','acc')
   are read from the --w-* variables of the container: night stage or paper.
   ================================================================ */
const CHART_COLS = { air: '--w-air', hot: '--w-hot', h2: '--w-h2', el: '--w-el', ker: '--w-ker', saf: '--w-saf', ok: '--w-ok', ink: '--w-ink', ink2: '--w-ink2', ink3: '--w-ink3', line: '--w-line', acc: '--accent', tile: '--w-tile', bg: '--w-bg' };
M12.chart = UI.chart = function (o) {
  o = Object.assign({ aspect: .62, minH: 180, maxH: 340, pad: { l: 52, r: 16, t: 14, b: 40 } }, o);
  const root = el('div', { cls: 'chart keep' });
  root.innerHTML = `${o.title ? `<p class="ch-t"><span>${o.title}</span>${o.unit ? `<small>${o.unit}</small>` : ''}</p>` : ''}<canvas tabindex="0" role="img"></canvas><p class="ch-s" aria-live="polite"></p>${o.note ? `<p class="ch-note">${o.note}</p>` : ''}`;
  const cv = $('canvas', root), sum = $('.ch-s', root);
  cv.setAttribute('aria-label', (o.title || 'Chart').replace(/<[^>]+>/g, '') + '. Use the arrow keys to move the marker.');
  let W = 0, H = 0, dpr = 1, cross = null, colCache = null, raf = 0;
  const C = { x: Object.assign({ min: 0, max: 1 }, o.x), y: Object.assign({ min: 0, max: 1 }, o.y) };
  function col(n) {
    if (!colCache) { const cs = getComputedStyle(root); colCache = {}; for (const k in CHART_COLS) colCache[k] = cs.getPropertyValue(CHART_COLS[k]).trim() || '#888'; }
    return colCache[n] || n;
  }
  function size() {
    const w = root.clientWidth || cv.clientWidth; if (!w) return false;
    const hgt = Math.round(clamp(w * o.aspect, o.minH, o.maxH));
    dpr = Math.min(2, W_.devicePixelRatio || 1);
    if (w !== W || hgt !== H) { W = w; H = hgt; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px'; }
    return true;
  }
  const P = () => o.pad;
  const X = x => P().l + (x - C.x.min) / (C.x.max - C.x.min) * (W - P().l - P().r);
  const Y = y => H - P().b - (y - C.y.min) / (C.y.max - C.y.min) * (H - P().t - P().b);
  const Xi = px => C.x.min + (px - P().l) / (W - P().l - P().r) * (C.x.max - C.x.min);
  function ticks(ax) { if (ax.ticks) return ax.ticks; const n = 5, span = ax.max - ax.min, raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => k >= raw) || raw; const out = []; for (let v = Math.ceil(ax.min / st) * st; v <= ax.max + 1e-9; v += st) out.push(+v.toFixed(6)); return out; }
  function draw() {
    raf = 0; if (!size()) return;
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.font = '500 14px "JetBrains Mono", ui-monospace, monospace'; ctx.textBaseline = 'middle';
    /* grid + ticks */
    ctx.lineWidth = 1; ctx.strokeStyle = col('line'); ctx.fillStyle = col('ink2');
    if (!o.noYAxis) ticks(C.y).forEach(v => { const y = Math.round(Y(v)) + .5; ctx.beginPath(); ctx.moveTo(P().l, y); ctx.lineTo(W - P().r, y); ctx.stroke(); ctx.textAlign = 'right'; ctx.fillText(C.y.fmt ? C.y.fmt(v) : String(v), P().l - 8, y); });
    ctx.textAlign = 'center';
    ticks(C.x).forEach(v => { const x = X(v); ctx.fillText(C.x.fmt ? C.x.fmt(v) : String(v), x, H - P().b + 14); });
    ctx.font = '500 14px "Inter Tight", system-ui, sans-serif'; ctx.fillStyle = col('ink2');
    if (C.x.label) { ctx.textAlign = 'right'; ctx.fillText(C.x.label, W - P().r, H - 8); }
    if (C.y.label) { ctx.textAlign = 'left'; ctx.fillText(C.y.label, P().l - (o.yLabelInset || 0), P().t - 2 < 8 ? 8 : P().t - 4); }
    const g = {
      ctx, X, Y, W, H, col, C, pad: P(),
      line(pts, s) { s = s || {}; ctx.save(); ctx.strokeStyle = col(s.color || 'ink'); ctx.lineWidth = s.width || 2; ctx.setLineDash(s.dash || []); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalAlpha = s.alpha == null ? 1 : s.alpha; ctx.beginPath(); let on = false; pts.forEach(p => { if (p == null || p[1] == null || !isFinite(p[1])) { on = false; return; } const x = X(p[0]), y = Y(p[1]); if (!on) { ctx.moveTo(x, y); on = true; } else ctx.lineTo(x, y); }); ctx.stroke(); ctx.restore(); },
      area(top, bot, fill, alpha) { ctx.save(); ctx.globalAlpha = alpha == null ? .9 : alpha; ctx.fillStyle = typeof fill === 'string' ? col(fill) : fill; ctx.beginPath(); top.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(X(bot[i][0]), Y(bot[i][1])); ctx.closePath(); ctx.fill(); ctx.restore(); },
      dot(x, y, s) { s = s || {}; ctx.save(); ctx.beginPath(); ctx.arc(X(x), Y(y), s.r || 6, 0, Math.PI * 2); if (s.hollow) { ctx.lineWidth = 2; ctx.strokeStyle = col(s.color || 'ink'); ctx.fillStyle = col('bg'); ctx.fill(); ctx.stroke(); } else { ctx.fillStyle = col(s.color || 'acc'); ctx.fill(); if (s.ring !== false) { ctx.lineWidth = 2; ctx.strokeStyle = col('bg'); ctx.stroke(); } } ctx.restore(); },
      text(str, x, y, s) { s = s || {}; ctx.save(); ctx.font = (s.weight || 500) + ' ' + (s.size || 14) + 'px ' + (s.mono ? '"JetBrains Mono", monospace' : '"Inter Tight", system-ui, sans-serif'); ctx.fillStyle = col(s.color || 'ink'); ctx.textAlign = s.align || 'left'; ctx.textBaseline = s.base || 'middle'; let px = s.px ? x : X(x), py = s.px ? y : Y(y); px += s.dx || 0; py += s.dy || 0; if (s.halo) { ctx.lineWidth = 4; ctx.strokeStyle = col('bg'); ctx.lineJoin = 'round'; ctx.strokeText(str, px, py); } ctx.fillText(str, px, py); ctx.restore(); },
      vline(x, s) { s = s || {}; ctx.save(); ctx.strokeStyle = col(s.color || 'ink3'); ctx.lineWidth = s.width || 1.5; ctx.setLineDash(s.dash || [4, 4]); ctx.beginPath(); ctx.moveTo(X(x), P().t); ctx.lineTo(X(x), H - P().b); ctx.stroke(); ctx.restore(); },
      hline(y, s) { s = s || {}; ctx.save(); ctx.strokeStyle = col(s.color || 'ink3'); ctx.lineWidth = s.width || 1.5; ctx.setLineDash(s.dash || [4, 4]); ctx.beginPath(); ctx.moveTo(P().l, Y(y)); ctx.lineTo(W - P().r, Y(y)); ctx.stroke(); ctx.restore(); },
      band(x0, x1, fill, alpha) { ctx.save(); ctx.globalAlpha = alpha == null ? .12 : alpha; ctx.fillStyle = col(fill); ctx.fillRect(X(x0), P().t, X(x1) - X(x0), H - P().t - P().b); ctx.restore(); }
    };
    ctx.save(); ctx.beginPath(); ctx.rect(P().l - 2, P().t - 6, W - P().l - P().r + 8, H - P().t - P().b + 8); if (o.clip !== false) ctx.clip();
    o.draw && o.draw(g, cross);
    ctx.restore();
    o.over && o.over(g, cross);
    if (cross != null && o.cross) {
      const x = X(cross); ctx.save(); ctx.strokeStyle = col('ink2'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + .5, P().t); ctx.lineTo(x + .5, H - P().b); ctx.stroke();
      const t = o.cross.fmt(cross); ctx.font = '500 14px "JetBrains Mono", monospace'; const tw = ctx.measureText(t).width + 14; let bx = clamp(x - tw / 2, 2, W - tw - 2);
      ctx.fillStyle = col('ink'); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, P().t - 2, tw, 24, 6) : ctx.rect(bx, P().t - 2, tw, 24); ctx.fill(); ctx.fillStyle = col('bg'); ctx.textAlign = 'center'; ctx.fillText(t, bx + tw / 2, P().t + 10); ctx.restore();
    }
    if (o.summary) { const s = o.summary(cross); if (s !== sum.textContent) sum.textContent = s; }
  }
  const redraw = () => { if (!raf) raf = requestAnimationFrame(draw); };
  /* pointer + keyboard crosshair */
  if (o.cross || o.onX) {
    const pick = e => { const r = cv.getBoundingClientRect(); cross = clamp(Xi(e.clientX - r.left), C.x.min, C.x.max); if (o.snap) cross = o.snap(cross); o.onX && o.onX(cross, 'drag'); redraw(); };
    cv.addEventListener('pointerdown', e => { if (!o.cross && !o.dragX) return; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); pick(e); setPeek(true); const up = () => { cv.removeEventListener('pointermove', pick); setPeek(false); o.onXEnd && o.onXEnd(cross); }; cv.addEventListener('pointermove', pick); cv.addEventListener('pointerup', up, { once: true }); cv.addEventListener('pointercancel', up, { once: true }); });
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && e.buttons === 0 && o.cross && o.hover !== false) { const r = cv.getBoundingClientRect(); cross = clamp(Xi(e.clientX - r.left), C.x.min, C.x.max); if (o.snap) cross = o.snap(cross); redraw(); } });
    cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && o.cross && !o.keepCross) { cross = o.crossHome != null ? o.crossHome : null; redraw(); } });
    cv.addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); e.stopPropagation(); const st = (C.x.max - C.x.min) / (e.shiftKey ? 10 : 50); cross = clamp((cross == null ? (C.x.min + C.x.max) / 2 : cross) + (e.key === 'ArrowRight' ? st : -st), C.x.min, C.x.max); if (o.snap) cross = o.snap(cross); o.onX && o.onX(cross, 'key'); redraw(); });
  }
  if (W_.ResizeObserver) new ResizeObserver(() => { colCache = null; redraw(); }).observe(root);
  M12.on('theme', () => { colCache = null; redraw(); });
  setTimeout(redraw, 0);
  return { el: root, redraw, setX(x) { cross = x; redraw(); }, setAxes(ax) { if (ax.x) Object.assign(C.x, ax.x); if (ax.y) Object.assign(C.y, ax.y); redraw(); }, C };
};
