/* Shape Lab charts: Canvas2D, one pure draw(ctx, w, h, data, theme) per chart, plus a one-sentence summary and
   a table for each (DESIGN.md 5, 13). data = { r: result, a: pinned result or null, ui, design, hist }.
   Colours: ink for B, dashed ghost for A, accent for the current point, temperature ramp only for "how hot",
   warn hatch for limits. Text is never under 14 px. window.ShapeLabCharts. */
(function (root) {
  'use strict';
  /* signed, one decimal, no negative zero: +1.2, −0.4, 0.0 */
  const sgn1 = v => { const r = Math.round(v * 10) / 10; return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r).toFixed(1); };
  const F = '"Inter Tight", system-ui, sans-serif', FM = '"JetBrains Mono", ui-monospace, monospace';
  const fin = v => typeof v === 'number' && isFinite(v);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const RAMP = [[0, [63, 156, 255]], [0.15, [143, 208, 255]], [0.37, [255, 217, 160]], [0.6, [255, 154, 60]], [0.82, [255, 79, 0]], [1, [255, 241, 214]]];
  function tempColor(Tc) { const t = clamp((Tc - 15) / 1585, 0, 1); for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) { const a = RAMP[i - 1], b = RAMP[i], f = (t - a[0]) / (b[0] - a[0]); return `rgb(${a[1].map((v, k) => Math.round(v + (b[1][k] - v) * f)).join(',')})`; } return 'rgb(255,241,214)'; }

  /* ---------- helpers */
  function niceTicks(lo, hi, n) {
    const span = hi - lo || 1, step0 = span / Math.max(1, n), mag = Math.pow(10, Math.floor(Math.log10(step0))), r = step0 / mag;
    const step = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-6; v += step) out.push(+v.toPrecision(12));
    return out;
  }
  const fmtT = v => { const a = Math.abs(v); return a >= 1000 ? (a >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.round(v).toLocaleString('en-US')) : a >= 10 || v === 0 ? String(Math.round(v)) : a >= 1 ? (+v.toFixed(1)).toString() : (+v.toFixed(2)).toString(); };
  /* a frame: x and y scales, axes with few labels */
  function frame(ctx, w, h, th, o) {
    const padL = o.padL != null ? o.padL : 44, padR = o.padR != null ? o.padR : 12, padT = o.padT != null ? o.padT : 10, padB = o.padB != null ? o.padB : 36;
    const X0 = padL, X1 = w - padR, Y0 = h - padB, Y1 = padT;
    const xr = o.x, yr = o.y, inv = !!o.yInvert;
    const sx = v => X0 + (v - xr[0]) / (xr[1] - xr[0]) * (X1 - X0);
    const sy = v => inv ? Y1 + (v - yr[0]) / (yr[1] - yr[0]) * (Y0 - Y1) : Y0 - (v - yr[0]) / (yr[1] - yr[0]) * (Y0 - Y1);
    ctx.font = `500 14px ${F}`; ctx.textBaseline = 'middle';
    ctx.strokeStyle = th.line; ctx.lineWidth = 1;
    const xt = o.xTicks || niceTicks(xr[0], xr[1], Math.max(2, Math.floor((X1 - X0) / 70)));
    const yt = o.yTicks || niceTicks(yr[0], yr[1], Math.max(2, Math.floor((Y0 - Y1) / 44)));
    ctx.fillStyle = th.ink2;
    let lastX = -1e9;
    for (const v of xt) { const x = sx(v); if (x < X0 - 1 || x > X1 + 1) continue; ctx.beginPath(); ctx.moveTo(x, Y0); ctx.lineTo(x, Y1); ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1; const s = (o.xFmt || fmtT)(v), tw = ctx.measureText(s).width; if (x - tw / 2 > lastX + 8 && x + tw / 2 <= w) { ctx.textAlign = 'center'; ctx.fillText(s, x, Y0 + 12); lastX = x + tw / 2; } }
    for (const v of yt) { const y = sy(v); if (y < Y1 - 1 || y > Y0 + 1) continue; ctx.beginPath(); ctx.moveTo(X0, y); ctx.lineTo(X1, y); ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1; ctx.textAlign = 'right'; ctx.fillText((o.yFmt || fmtT)(v), X0 - 6, y); }
    ctx.textAlign = 'left';
    if (o.xLabel) { ctx.fillStyle = th.ink2; ctx.textAlign = 'right'; ctx.fillText(o.xLabel, X1, Y0 + 28); ctx.textAlign = 'left'; }
    if (o.yLabel) { ctx.fillStyle = th.ink2; ctx.textAlign = 'left'; ctx.fillText(o.yLabel, padT >= 26 ? X0 - 6 - (o.yLabelInset || 0) : X0 + 4, padT >= 26 ? Y1 - 16 : Y1 + 8); }
    return { sx, sy, X0, X1, Y0, Y1 };
  }
  function line(ctx, pts, sx, sy, style) {
    ctx.save(); ctx.strokeStyle = style.color; ctx.lineWidth = style.width || 2; ctx.setLineDash(style.dash || []); ctx.globalAlpha = style.alpha == null ? 1 : style.alpha;
    ctx.beginPath(); let first = true; for (const p of pts) { if (!fin(p[0]) || !fin(p[1])) { first = true; continue; } const x = sx(p[0]), y = sy(p[1]); if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y); } ctx.stroke(); ctx.restore();
  }
  function dot(ctx, x, y, th, hollow) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, hollow ? 5 : 6, 0, Math.PI * 2);
    if (hollow) { ctx.strokeStyle = th.ink; ctx.lineWidth = 2; ctx.setLineDash([3, 2]); ctx.stroke(); }
    else { ctx.fillStyle = th.accent; ctx.fill(); ctx.strokeStyle = th.surface; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  }
  function hatch(ctx, x0, y0, x1, y1, th) {
    ctx.save(); ctx.beginPath(); ctx.rect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); ctx.clip();
    ctx.strokeStyle = th.warn; ctx.globalAlpha = 0.45; ctx.lineWidth = 1;
    const L = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 40; for (let k = -L; k < L; k += 7) { ctx.beginPath(); ctx.moveTo(Math.min(x0, x1) + k, Math.max(y0, y1)); ctx.lineTo(Math.min(x0, x1) + k + (Math.abs(y1 - y0)), Math.min(y0, y1)); ctx.stroke(); }
    ctx.restore();
  }
  function label(ctx, s, x, y, th, o) { o = o || {}; ctx.save(); ctx.font = `${o.weight || 500} 14px ${o.mono ? FM : F}`; ctx.fillStyle = o.color || th.ink; ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'middle'; ctx.fillText(s, x, y); ctx.restore(); }
  function empty(ctx, w, h, th, msg) { label(ctx, msg, w / 2, h / 2, th, { align: 'center', color: th.ink2 }); }
  function arrow(ctx, x0, y0, x1, y1, color, width, dash) {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), hl = Math.min(9, L * 0.35);
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width || 2; ctx.setLineDash(dash || []);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * hl * 0.8, y1 - Math.sin(a) * hl * 0.8); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - hl * Math.cos(a - 0.42), y1 - hl * Math.sin(a - 0.42)); ctx.lineTo(x1 - hl * Math.cos(a + 0.42), y1 - hl * Math.sin(a + 0.42)); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  const partOf = d => d.ui.workbench === 'blade' ? d.ui.part : d.ui.workbench === 'duct' ? d.ui.part : d.ui.workbench === 'comb' ? 'comb' : 'engine';
  const P_ = (d, which) => { const k = partOf(d); const r = which === 'a' ? d.a : d.r; return r && r.parts ? r.parts[k] : null; };

  /* ================================================================== Blades */
  /* velocity triangles: the air arriving (C1, light blue), blade speed (U, grey), what the blade feels (W1, ink). */
  const C_AIR = '#8fd0ff', C_BLADE = '#9aa1ab';
  const triangles = {
    hit: [],
    draw(ctx, w, h, d, th) {
      const p = P_(d); this.hit = []; if (!p || !p.span) return empty(ctx, w, h, th, 'No blade row here.');
      const turb = d.ui.part === 'turb', cols = p.span.length, cw = w / cols;
      /* scale so the widest triangle fills its cell and the tallest fills the height (critique 27) */
      const swirlX = s => turb ? Math.abs(Math.tan((s.alpha2 || 0) * Math.PI / 180) * s.cx / 2) : Math.abs(s.c1 && s.alpha1 ? Math.tan(s.alpha1 * Math.PI / 180) * s.cx : 0);
      const maxW = Math.max(...p.span.map(s => s.U + swirlX(s))) || 1, maxH = Math.max(...p.span.map(s => s.cx || 0)) || 1;
      const top = 34, scale = Math.min((cw - 20) / maxW, (h - 70 - top) / maxH);
      const band = () => { if (!turb) label(ctx, `good between −3° and +3°, stalls past +${Math.round(p.span[1].incLimit || 6)}°`, w / 2, 14, th, { align: 'center', color: th.ink2 }); };
      p.span.forEach((s, i) => {
        const x0 = i * cw, sel = d.ui.span === s.at, cx = x0 + cw / 2;
        if (sel) { ctx.save(); ctx.fillStyle = th.tile; ctx.globalAlpha = 0.9; roundRect(ctx, x0 + 3, turb ? 2 : 26, cw - 6, h - (turb ? 4 : 28), 12); ctx.fill(); ctx.restore(); }
        this.hit.push({ x0, x1: x0 + cw, span: s.at });
        /* geometry: axial is down (air flows down the screen), blade speed is to the right */
        const Uv = s.U * scale, baseY = top + Math.max(24, (s.cx || 0) * scale);
        const ox = cx - (Uv + (turb ? 0 : (s.c1 && s.alpha1 ? Math.tan(s.alpha1 * Math.PI / 180) * s.cx : 0) * scale)) / 2;
        if (!turb) {
          /* C1 straight down (plus inlet swirl), U to the right, W1 = C1 - U */
          const c1x = (s.c1 && s.alpha1 ? Math.tan(s.alpha1 * Math.PI / 180) * s.cx : 0) * scale;
          const A = [ox + Uv, top], B = [ox + Uv + c1x, baseY];
          /* the blade itself: its camber line starts at the nose, along the metal angle, and turns toward the axis */
          if (fin(s.metalIn)) {
            const a1 = s.metalIn * Math.PI / 180, a2 = (fin(s.metalOut) ? s.metalOut : s.metalIn * 0.4) * Math.PI / 180, L = Math.min(baseY - top, 70);
            const P0 = [A[0], A[1]], P1 = [A[0] - Math.sin(a1) * L * 0.55, A[1] + Math.cos(a1) * L * 0.55], P2 = [P1[0] - Math.sin(a2) * L * 0.5, P1[1] + Math.cos(a2) * L * 0.5];
            ctx.save(); ctx.strokeStyle = C_BLADE; ctx.globalAlpha = 0.45; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(P0[0], P0[1]); ctx.quadraticCurveTo(P1[0], P1[1], P2[0], P2[1]); ctx.stroke(); ctx.restore();
          }
          arrow(ctx, A[0], A[1], B[0], B[1], th.air || C_AIR, 2.5);
          arrow(ctx, ox, baseY, ox + Uv, baseY, C_BLADE, 2.5);
          arrow(ctx, A[0], A[1], ox + c1x, baseY, th.ink, 2.5);
          /* blade nose direction (metal angle) as a short dashed line at the W1 start */
          if (fin(s.metalIn)) { const a = s.metalIn * Math.PI / 180, L = 34; ctx.save(); ctx.strokeStyle = th.ink2; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(A[0] - Math.sin(a) * L, A[1] + Math.cos(a) * L); ctx.stroke(); ctx.restore(); }
        } else {
          /* turbine: C2 leaves the vane strongly swirled, W2 = C2 - U */
          const c2x = Math.tan((s.alpha2 || 0) * Math.PI / 180) * s.cx * scale;
          const A = [cx, top];
          arrow(ctx, A[0], A[1], A[0] + c2x / 2, baseY, th.air || C_AIR, 2.5);
          arrow(ctx, A[0] + c2x / 2 - Uv, baseY + 0.001, A[0] + c2x / 2, baseY, C_BLADE, 2.5);
          arrow(ctx, A[0], A[1], A[0] + c2x / 2 - Uv, baseY, th.ink, 2.5);
        }
        const name = s.at === 'hub' ? 'Hub' : s.at === 'mid' ? 'Middle' : 'Tip';
        label(ctx, name, cx, h - 50, th, { align: 'center', weight: 600, color: sel ? th.ink : th.ink2 });
        if (!turb) {
          const word = s.incState === 'stalled' ? 'stalled' : s.incState === 'steep' ? 'steep' : 'good';
          label(ctx, `${sgn1(s.incidence)}°`, cx, h - 30, th, { align: 'center', mono: true });
          label(ctx, word, cx, h - 12, th, { align: 'center', color: word === 'good' ? th.ink2 : th.warn, weight: word === 'good' ? 500 : 600 });
        } else {
          label(ctx, `ψ ${s.psi.toFixed(2)}`, cx, h - 30, th, { align: 'center', mono: true });
          label(ctx, `R ${s.reaction.toFixed(2)}`, cx, h - 12, th, { align: 'center', color: th.ink2, mono: true });
        }
      });
      band();
    },
    summary(d) { const p = P_(d); if (!p || !p.span) return ''; if (d.ui.part === 'turb') return `Gas arrives swirled at ${Math.round(p.span[1].alpha2)}° at mid-height; the blade takes ${p.psi.toFixed(2)} × U² of work per kilogram.`;
      const bad = p.span.filter(s => s.incState !== 'good').map(s => s.at); return `Incidence: hub ${sgn1(p.span[0].incidence)}°, middle ${sgn1(p.span[1].incidence)}°, tip ${sgn1(p.span[2].incidence)}°. ${bad.length ? 'Not good at ' + bad.join(' and ') + '.' : 'All three are good.'}`; },
    table(d) { const p = P_(d); if (!p || !p.span) return null; if (d.ui.part === 'turb') return { cols: ['Station', 'U m/s', 'Cx m/s', 'α₂ °', 'β₂ °', 'ψ', 'R'], rows: p.span.map(s => [s.at, s.U, s.cx, s.alpha2, s.beta2, s.psi, s.reaction]) };
      return { cols: ['Station', 'U m/s', 'Cx m/s', 'β₁ °', 'W₁ m/s', 'Incidence °', 'State'], rows: p.span.map(s => [s.at, s.U, s.cx, s.beta1, s.w1, s.incidence, s.incState]) }; },
    pick(d, x) { const hh = this.hit.find(q => x >= q.x0 && x < q.x1); return hh ? { span: hh.span } : null; }
  };
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  /* along the blade: three small multiples, span (y) against incidence, DF, relative Mach, each with its limit hatched */
  const span = {
    draw(ctx, w, h, d, th) {
      const p = P_(d); if (!p || !p.span) return empty(ctx, w, h, th, 'No blade row here.');
      const specs = [{ k: 'incidence', name: 'Incidence °', lo: -12, hi: 14, lim: p.span[1].incLimit || 6 }, { k: 'df', name: 'Diffusion', lo: 0, hi: 0.8, lim: 0.6 }, { k: 'mrel', name: 'Rel. Mach', lo: 0, hi: 1.8, lim: 1.0, soft: true }];
      const cw = w / 3;
      specs.forEach((s, i) => {
        ctx.save(); ctx.translate(i * cw, 0);
        const f = frame(ctx, cw, h, th, { x: [s.lo, s.hi], y: [0, 1], yTicks: [], xTicks: niceTicks(s.lo, s.hi, 2), padL: 8, padR: 8, padT: 26, padB: 30 });
        if (!s.soft) hatch(ctx, f.sx(s.lim), f.Y0, f.X1, f.Y1, th);
        else { ctx.save(); ctx.strokeStyle = th.warn; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(f.sx(1), f.Y0); ctx.lineTo(f.sx(1), f.Y1); ctx.stroke(); ctx.restore(); }
        const pts = p.span.map((q, j) => [clamp(q[s.k], s.lo, s.hi), [0.1, 0.5, 0.9][j]]);
        if (d.a && d.a.parts && d.a.parts[d.ui.part] && d.a.parts[d.ui.part].span) line(ctx, d.a.parts[d.ui.part].span.map((q, j) => [clamp(q[s.k], s.lo, s.hi), [0.1, 0.5, 0.9][j]]), f.sx, f.sy, { color: th.ink, dash: [5, 4], alpha: 0.6 });
        line(ctx, pts, f.sx, f.sy, { color: th.ink });
        pts.forEach(q => { ctx.beginPath(); ctx.arc(f.sx(q[0]), f.sy(q[1]), 3.5, 0, 7); ctx.fillStyle = th.ink; ctx.fill(); });
        label(ctx, s.name, cw / 2, 10, th, { align: 'center', weight: 600, color: th.ink2 });
        ctx.restore();
      });
      label(ctx, 'tip', 4, 30, th, { color: th.ink2 }); label(ctx, 'hub', 4, h - 40, th, { color: th.ink2 });
    },
    summary(d) { const p = P_(d); if (!p || !p.span) return ''; const t = p.span[2]; return `At the tip: incidence ${sgn1(t.incidence)}°, diffusion ${t.df.toFixed(2)} (limit about 0.6), relative Mach ${t.mrel.toFixed(2)}.`; },
    table(d) { const p = P_(d); if (!p || !p.span) return null; return { cols: ['Station', 'Incidence °', 'Diffusion', 'Rel. Mach', 'de Haller'], rows: p.span.map(s => [s.at, s.incidence, s.df, s.mrel, s.deHaller]) }; }
  };

  /* compressor or fan map: pressure ratio against airflow */
  const map = {
    draw(ctx, w, h, d, th) {
      const p = P_(d); if (!p || !p.map) return empty(ctx, w, h, th, 'No map for this part.');
      const m = p.map, all = [].concat(...m.speedLines.map(l => l.points), m.stallLine);
      const xs = all.map(q => q.flow).filter(fin), ys = all.map(q => q.pr).filter(fin);
      const x0 = Math.min(...xs) * 0.95, x1 = Math.max(...xs) * 1.03, y0 = Math.max(1, Math.min(...ys) * 0.95), y1 = Math.max(...ys) * 1.06;
      const f = frame(ctx, w, h, th, { x: [x0, x1], y: [y0, y1], xLabel: 'airflow (× design)', yLabel: 'pressure ratio', xFmt: v => v.toFixed(1) });
      /* past the stall line: hatched */
      ctx.save(); ctx.beginPath(); ctx.moveTo(f.sx(x0), f.sy(y1)); m.stallLine.forEach(q => ctx.lineTo(f.sx(q.flow), f.sy(q.pr))); ctx.lineTo(f.sx(x0), f.sy(m.stallLine[m.stallLine.length - 1].pr)); ctx.closePath(); ctx.clip(); hatch(ctx, f.X0, f.Y0, f.X1, f.Y1, th); ctx.restore();
      m.speedLines.forEach(l => { line(ctx, l.points.map(q => [q.flow, q.pr]), f.sx, f.sy, { color: th.ink2, width: 1.5 }); const e = l.points[l.points.length - 1]; if (l.N === 1 || l.N === 0.7) label(ctx, Math.round(l.N * 100) + ' %', Math.min(f.X1 - 30, f.sx(e.flow) + 4), f.sy(e.pr), th, { color: th.ink2 }); });
      line(ctx, m.stallLine.map(q => [q.flow, q.pr]), f.sx, f.sy, { color: th.warn, width: 2 });
      line(ctx, m.workingLine.map(q => [q.flow, q.pr]), f.sx, f.sy, { color: th.ink, width: 1.5, dash: [2, 3] });
      const sl = m.stallLine[m.stallLine.length - 1]; label(ctx, 'stall', f.sx(sl.flow) - 4, f.sy(sl.pr) - 12, th, { color: th.warn, align: 'right', weight: 600 });
      const ap = d.a && d.a.parts && d.a.parts[d.ui.part] && d.a.parts[d.ui.part].map; if (ap) dot(ctx, f.sx(ap.op.flow), f.sy(ap.op.pr), th, true);
      dot(ctx, f.sx(m.op.flow), f.sy(m.op.pr), th);
    },
    summary(d) { const p = P_(d); if (!p || !p.map) return ''; return `Operating at ${Math.round(p.map.op.flow * 100)} % airflow, pressure ratio ${p.map.op.pr.toFixed(2)}; stall margin ${Math.round(p.stallMargin)} %.`; },
    table(d) { const p = P_(d); if (!p || !p.map) return null; const rows = []; p.map.speedLines.forEach(l => l.points.filter((q, i) => i % 3 === 0).forEach(q => rows.push([Math.round(l.N * 100) + ' %', q.flow, q.pr]))); return { cols: ['Speed', 'Airflow', 'Pressure ratio'], rows }; }
  };

  /* stress: root stress as a bar against the material's allowable */
  const stress = {
    draw(ctx, w, h, d, th) {
      const p = P_(d); if (!p || !fin(p.stress)) return empty(ctx, w, h, th, 'No stress number for this part.');
      const allow = p.stressAllow, v = p.stress, max = Math.max(allow * 1.25, v * 1.05);
      const x0 = 16, x1 = w - 16, bw = x1 - x0, sx = q => x0 + q / max * bw;
      const bars = [{ name: 'Root stress', v, y: 40 }, { name: 'What the material can take', v: allow, y: 112, ghost: true }];
      for (const b of bars) {
        label(ctx, b.name, x0, b.y - 16, th, { color: th.ink2 });
        ctx.fillStyle = b.ghost ? th.tile : (v > allow ? th.warn : th.ink); roundRect(ctx, x0, b.y, Math.max(2, sx(b.v) - x0), 22, 6); ctx.fill();
        label(ctx, (b.v / 1e6).toFixed(0) + ' MPa', Math.min(x1 - 70, sx(b.v) + 8), b.y + 11, th, { mono: true });
      }
      ctx.save(); ctx.strokeStyle = th.warn; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx(allow), 30); ctx.lineTo(sx(allow), h - 30); ctx.stroke(); ctx.restore();
      hatch(ctx, sx(allow), 34, x1, 66, th);
      label(ctx, `${Math.round((1 - v / allow) * 100)} % margin · tip speed ${Math.round(p.Utip)} m/s`, x0, h - 14, th, { color: th.ink2 });
    },
    summary(d) { const p = P_(d); if (!p || !fin(p.stress)) return ''; return `Root stress ${(p.stress / 1e6).toFixed(0)} MPa against ${(p.stressAllow / 1e6).toFixed(0)} MPa allowed: ${Math.round((1 - p.stress / p.stressAllow) * 100)} % margin.`; },
    table(d) { const p = P_(d); if (!p || !fin(p.stress)) return null; return { cols: ['Quantity', 'MPa'], rows: [['Root stress', p.stress / 1e6], ['Allowable', p.stressAllow / 1e6]] }; }
  };

  /* ================================================================== Inlet */
  const duct = {
    draw(ctx, w, h, d, th) {
      const p = P_(d); if (!p || !p.profile) return empty(ctx, w, h, th, 'No inlet result.');
      const Mmax = Math.max(1.2, ...p.profile.map(q => q.M)) * 1.08;
      const f = frame(ctx, w, h, th, { x: [0, 1], y: [0, Mmax], xTicks: [], padB: 30, padT: 34 });
      /* legend row above the plot, so no label sits on a line */
      const key = (x, color, text) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x + 16, 12); ctx.stroke(); ctx.restore(); label(ctx, text, x + 22, 12, th); ctx.font = `500 14px ${F}`; return x + 22 + ctx.measureText(text).width + 16; };
      const kx = key(f.X0, th.ink, 'Mach');
      key(kx, th.air || C_AIR, `Pressure kept ${(p.recovery * 100).toFixed(1)} %`);
      label(ctx, 'free stream', f.X0, f.Y0 + 14, th, { color: th.ink2 }); label(ctx, 'fan face', f.X1, f.Y0 + 14, th, { color: th.ink2, align: 'right' });
      ctx.save(); ctx.strokeStyle = th.ink2; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(f.X0, f.sy(1)); ctx.lineTo(f.X1, f.sy(1)); ctx.stroke(); ctx.restore();
      const ap = d.a && d.a.parts && d.a.parts.inlet; if (ap && ap.profile) line(ctx, ap.profile.map(q => [q.x, q.M]), f.sx, f.sy, { color: th.ink, dash: [5, 4], alpha: 0.6 });
      line(ctx, p.profile.map(q => [q.x, q.M]), f.sx, f.sy, { color: th.ink, width: 2.5 });
      /* total pressure kept as a second line, scaled so 100 % sits just under the top of the plot */
      line(ctx, p.profile.map(q => [q.x, q.pt * Mmax * 0.9]), f.sx, f.sy, { color: th.air || C_AIR, width: 2 });
      /* "Mach 1" goes where neither curve is near it: left half if the curves are low there, else right */
      const nearAt = x => { const q = p.profile.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a); return Math.min(Math.abs(q.M - 1), Math.abs(q.pt * Mmax * 0.9 - 1)) * (f.Y0 - f.Y1) / Mmax; };
      const lx = nearAt(0.85) > 22 ? f.X1 - 4 : nearAt(0.3) > 22 ? f.sx(0.3) : f.X1 - 4;
      label(ctx, 'Mach 1', lx, f.sy(1) - 10, th, { color: th.ink2, align: lx === f.X1 - 4 ? 'right' : 'center' });
      if (p.shock && p.shock.x != null && p.shock.x >= 0) { const x = f.sx(p.shock.x); ctx.save(); ctx.strokeStyle = th.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, f.Y0); ctx.lineTo(x, f.Y1); ctx.stroke(); ctx.restore(); label(ctx, 'shock', x + 6, f.Y0 - 12, th, { weight: 600 }); }
    },
    summary(d) { const p = P_(d); if (!p) return ''; return `Flight Mach ${p.M0.toFixed(2)}: ${p.shock.angles.length} shock${p.shock.angles.length === 1 ? '' : 's'}, ${(p.recovery * 100).toFixed(1)} % of the pressure kept, ${Math.round(p.mfr * 100)} % of the air captured.`; },
    table(d) { const p = P_(d); if (!p || !p.profile) return null; return { cols: ['Along duct', 'Mach', 'Pressure kept'], rows: p.profile.map(q => [q.x, q.M, q.pt]) }; }
  };
  const recovery = {
    draw(ctx, w, h, d, th) {
      const p = P_(d); if (!p || !p.curve) return empty(ctx, w, h, th, 'No curve.');
      const f = frame(ctx, w, h, th, { x: [0, 3], y: [0.5, 1.0], xLabel: 'flight Mach', yLabel: 'pressure kept', yFmt: v => Math.round(v * 100) + '%' });
      line(ctx, p.curve.map(q => [q.M, q.mil]), f.sx, f.sy, { color: th.ink2, dash: [5, 4] });
      line(ctx, p.curve.map(q => [q.M, q.rec]), f.sx, f.sy, { color: th.ink, width: 2.5 });
      label(ctx, 'reference', f.sx(2.95), f.sy(p.curve[29].mil) + 14, th, { color: th.ink2, align: 'right' });
      const ap = d.a && d.a.parts && d.a.parts.inlet; if (ap) dot(ctx, f.sx(ap.M0), f.sy(clamp(ap.recovery, 0.5, 1)), th, true);
      dot(ctx, f.sx(p.M0), f.sy(clamp(p.recovery, 0.5, 1)), th);
    },
    summary(d) { const p = P_(d); if (!p) return ''; const m = p.milSpec; return `This inlet keeps ${(p.recovery * 100).toFixed(1)} % at Mach ${p.M0.toFixed(2)}; the reference curve says ${(m * 100).toFixed(1)} %.`; },
    table(d) { const p = P_(d); if (!p || !p.curve) return null; return { cols: ['Mach', 'This inlet', 'Reference'], rows: p.curve.filter((q, i) => i % 3 === 0).map(q => [q.M, q.rec, q.mil]) }; }
  };
  /* theta-beta-M for the current flight Mach: turning angle against shock angle, the ramp points, and the detachment limit */
  function betaFor(M, thetaDeg, g) { g = g || 1.4; const th = thetaDeg * Math.PI / 180; let best = null; for (let b = Math.asin(1 / M) + 1e-4; b < Math.PI / 2; b += 0.002) { const t = Math.atan(2 / Math.tan(b) * (M * M * Math.sin(b) ** 2 - 1) / (M * M * (g + Math.cos(2 * b)) + 2)); if (t >= th) { best = b; break; } } return best == null ? null : best * 180 / Math.PI; }
  const shockAngles = {
    draw(ctx, w, h, d, th) {
      const M = d.design.cond.M; if (!(M > 1.02)) return empty(ctx, w, h, th, 'Shock angles appear above Mach 1.');
      const g = 1.4, pts = []; let tmax = 0, bmax = 0;
      for (let b = Math.asin(1 / M) + 1e-3; b < Math.PI / 2; b += 0.01) { const t = Math.atan(2 / Math.tan(b) * (M * M * Math.sin(b) ** 2 - 1) / (M * M * (g + Math.cos(2 * b)) + 2)) * 180 / Math.PI; pts.push([t, b * 180 / Math.PI]); if (t > tmax) { tmax = t; bmax = b * 180 / Math.PI; } }
      const f = frame(ctx, w, h, th, { x: [0, Math.max(30, tmax * 1.15)], y: [0, 90], xLabel: 'turning °', yLabel: 'shock angle °' });
      hatch(ctx, f.sx(tmax), f.Y0, f.X1, f.Y1, th);
      line(ctx, pts, f.sx, f.sy, { color: th.ink, width: 2 });
      label(ctx, 'detaches', f.sx(tmax) + 4, f.Y1 + 10, th, { color: th.warn, weight: 600 });
      const i = d.design.inlet; if (i.type !== 'pitot') { const b1 = betaFor(M, i.ramp1); if (b1) dot(ctx, f.sx(i.ramp1), f.sy(b1), th); }
    },
    summary(d) { const M = d.design.cond.M; if (!(M > 1.02)) return 'Below Mach 1 there are no shocks to chart.'; const b = betaFor(M, d.design.inlet.ramp1); return `At Mach ${M.toFixed(2)} a ${d.design.inlet.ramp1}° ramp makes a ${b ? b.toFixed(1) + '° shock' : 'detached shock'}.`; },
    table() { return null; }
  };

  /* ================================================================== Nozzle */
  const nozzle = {
    draw(ctx, w, h, d, th) {
      const p = P_(d); if (!p || !p.profile || !p.profile.length) return empty(ctx, w, h, th, 'No nozzle result.');
      const Mmax = Math.max(1.3, ...p.profile.map(q => q.M)) * 1.1, pmax = Math.max(1.5, ...p.profile.map(q => q.p)) * 1.05;
      const f = frame(ctx, w, h, th, { x: [0, 1], y: [0, Mmax], xTicks: [], yLabel: 'Mach', padB: 30, padR: 46 });
      label(ctx, 'entry', f.X0, f.Y0 + 14, th, { color: th.ink2 }); label(ctx, 'exit', f.X1, f.Y0 + 14, th, { color: th.ink2, align: 'right' });
      /* right axis: pressure over outside pressure, with the outside pressure line (1.0) */
      const sp = v => f.Y0 - v / pmax * (f.Y0 - f.Y1);
      ctx.save(); ctx.strokeStyle = th.ink2; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(f.X0, sp(1)); ctx.lineTo(f.X1, sp(1)); ctx.stroke(); ctx.restore();
      label(ctx, 'outside', f.X1 + 4, sp(1), th, { color: th.ink2 });
      const ap = d.a && d.a.parts && d.a.parts.nozzle; if (ap && ap.profile) line(ctx, ap.profile.map(q => [q.x, q.M]), f.sx, f.sy, { color: th.ink, dash: [5, 4], alpha: 0.6 });
      line(ctx, p.profile.map(q => [q.x, q.M]), f.sx, f.sy, { color: th.ink, width: 2.5 });
      line(ctx, p.profile.map(q => [q.x, q.p * Mmax / pmax]), f.sx, f.sy, { color: th.air || C_AIR, width: 2 });
      const e = p.profile[p.profile.length - 1];
      label(ctx, 'Mach', f.X1 - 4, f.sy(e.M) - 12, th, { align: 'right' });
      label(ctx, 'pressure', f.X1 - 4, sp(e.p) + 14, th, { align: 'right', color: th.air || C_AIR });
      dot(ctx, f.X1, sp(e.p), th);
    },
    summary(d) { const p = P_(d); if (!p) return ''; return `${p.regimeWord}: the jet leaves at Mach ${p.me.toFixed(2)} and ${p.pe_pa.toFixed(2)} × the outside pressure.`; },
    table(d) { const p = P_(d); if (!p || !p.profile) return null; return { cols: ['Along nozzle', 'Area/throat', 'Mach', 'p/p outside'], rows: p.profile.filter((q, i) => i % 6 === 0 || i === p.profile.length - 1).map(q => [q.x, q.A, q.M, q.p]) }; }
  };
  const cfg = {
    draw(ctx, w, h, d, th) {
      const p = P_(d); if (!p || !p.cfgCurve || !p.cfgCurve.length) return empty(ctx, w, h, th, 'Switch to a con-di nozzle to hunt the summit.');
      const ys = p.cfgCurve.map(q => q.cfg).filter(fin), lo = Math.max(0.7, Math.min(...ys) - 0.01), hi = Math.min(1.005, Math.max(...ys) + 0.005);
      const f = frame(ctx, w, h, th, { x: [1, 6], y: [lo, hi], xLabel: 'exit size (× throat)', yLabel: 'thrust kept', yFmt: v => (v * 100).toFixed(0) + '%' });
      line(ctx, p.cfgCurve.map(q => [q.ar, q.cfg]), f.sx, f.sy, { color: th.ink, width: 2.5 });
      const pk = p.cfgCurve.reduce((b, q) => q.cfg > b.cfg ? q : b, p.cfgCurve[0]);
      ctx.save(); ctx.strokeStyle = th.ink2; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(f.sx(pk.ar), f.Y0); ctx.lineTo(f.sx(pk.ar), f.sy(pk.cfg)); ctx.stroke(); ctx.restore();
      label(ctx, 'summit', f.sx(pk.ar) + (f.sx(pk.ar) > f.X1 - 70 ? -6 : 6), f.sy(pk.cfg) - 12, th, { color: th.ink2, align: f.sx(pk.ar) > f.X1 - 70 ? 'right' : 'left' });
      const ap = d.a && d.a.parts && d.a.parts.nozzle; if (ap && d.a.design && d.a.design.nozzle.type === 'cd') dot(ctx, f.sx(d.a.design.nozzle.ar), f.sy(clamp(ap.cfg, lo, hi)), th, true);
      dot(ctx, f.sx(d.design.nozzle.ar), f.sy(clamp(p.cfg, lo, hi)), th);
    },
    summary(d) { const p = P_(d); if (!p || !p.cfgCurve || !p.cfgCurve.length) return 'A convergent nozzle has no exit size to choose.'; const pk = p.cfgCurve.reduce((b, q) => q.cfg > b.cfg ? q : b, p.cfgCurve[0]); return `You keep ${(p.cfg * 100).toFixed(1)} % of the ideal thrust at ${d.design.nozzle.ar.toFixed(2)} ×; the summit is about ${pk.ar.toFixed(1)} × at this pressure ratio.`; },
    table(d) { const p = P_(d); if (!p || !p.cfgCurve) return null; return { cols: ['Exit size', 'Thrust kept'], rows: p.cfgCurve.filter((q, i) => i % 5 === 0).map(q => [q.ar, q.cfg]) }; }
  };
  function areaRatio(M, g) { g = g || 1.4; return (1 / M) * Math.pow((2 / (g + 1)) * (1 + (g - 1) / 2 * M * M), (g + 1) / (2 * (g - 1))); }
  const areaRule = {
    draw(ctx, w, h, d, th) {
      const f = frame(ctx, w, h, th, { x: [0, 3.5], y: [1, 6], xLabel: 'Mach', yLabel: 'area / throat' });
      const pts = []; for (let M = 0.18; M <= 3.5; M += 0.02) pts.push([M, areaRatio(M)]);
      line(ctx, pts, f.sx, f.sy, { color: th.ink, width: 2 });
      label(ctx, 'subsonic: narrow to speed up', f.sx(0.25), f.sy(5.6), th, { color: th.ink2 });
      label(ctx, 'supersonic: widen', f.sx(2.0), f.sy(1.6), th, { color: th.ink2 });
      const p = P_(d); if (p && fin(p.me) && p.me <= 3.5) dot(ctx, f.sx(p.me), f.sy(clamp(areaRatio(Math.max(0.2, p.me)), 1, 6)), th);
    },
    summary(d) { const p = P_(d); return p ? `The exit runs at Mach ${p.me.toFixed(2)}: area ratio ${areaRatio(Math.max(0.2, p.me)).toFixed(2)} on the curve.` : ''; },
    table() { const rows = []; for (let M = 0.25; M <= 3.01; M += 0.25) rows.push([M, areaRatio(M)]); return { cols: ['Mach', 'Area / throat'], rows }; }
  };

  /* ================================================================== Combustor */
  const flame = {
    draw(ctx, w, h, d, th) {
      const p = P_(d); if (!p || !p.zones) return empty(ctx, w, h, th, 'No combustor result.');
      const beg = d.ui.level <= 1, Tmax = 2400;
      const f = frame(ctx, w, h, th, { x: [0, 2.2], y: [0, Tmax], xLabel: beg ? 'lean     mixture     rich' : 'equivalence ratio φ', yLabel: 'gas °C', padT: 30, padL: 52, xTicks: beg ? [] : [0, 0.5, 1, 1.5, 2] });
      /* bands: blowout (lean), NOx (hot, near 1), soot (rich) */
      hatch(ctx, f.sx(0), f.Y0, f.sx(p.phiLBO || 0.3), f.Y1, th);
      ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = th.warn; ctx.fillRect(f.sx(0.8), f.sy(Tmax), f.sx(1.25) - f.sx(0.8), f.sy(1700) - f.sy(Tmax)); ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.10; ctx.fillStyle = th.ink2; ctx.fillRect(f.sx(1.5), f.sy(1900), f.X1 - f.sx(1.5), f.Y0 - f.sy(1900)); ctx.restore();
      label(ctx, 'blowout', f.sx(0.02) + 2, f.Y0 - 14, th, { color: th.warn, weight: 600 });
      label(ctx, 'NOx', f.sx(1.02), f.sy(Tmax) + 12, th, { color: th.warn, weight: 600, align: 'center' });
      label(ctx, 'soot', f.sx(1.85), f.sy(1900) + 14, th, { color: th.ink2, weight: 600, align: 'center' });
      /* adiabatic-ish curve for reference */
      const T3 = p.T3, curve = []; for (let ph = 0.05; ph <= 2.2; ph += 0.05) { const eff = ph <= 1 ? ph : 1 - 0.45 * (ph - 1); curve.push([ph, T3 + Math.max(0, eff) * 0.0676 * 43.1e6 / 1600]); }
      line(ctx, curve, f.sx, f.sy, { color: th.ink2, width: 1, dash: [2, 3] });
      const az = d.a && d.a.parts && d.a.parts.comb && d.a.parts.comb.zones; if (az) line(ctx, az.map(z => [clamp(z.phi, 0, 2.2), z.T]), f.sx, f.sy, { color: th.ink, dash: [5, 4], alpha: 0.6 });
      const pts = p.zones.map(z => [clamp(z.phi, 0, 2.2), z.T]);
      line(ctx, pts, f.sx, f.sy, { color: th.ink, width: 2.5 });
      p.zones.forEach((z, i) => { const x = f.sx(clamp(z.phi, 0, 2.2)), y = f.sy(z.T); ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fillStyle = tempColor(z.T); ctx.fill(); ctx.strokeStyle = th.surface; ctx.lineWidth = 2; ctx.stroke(); if (i === 0 || i === p.zones.length - 1) label(ctx, z.label, x + 9, y - 10, th, { weight: 600 }); });
    },
    summary(d) { const p = P_(d); if (!p || !p.zones) return ''; return `The front zone burns at φ ${p.zones[0].phi.toFixed(2)} and about ${Math.round(p.zones[0].T).toLocaleString('en-GB')} °C; the gas leaves at ${Math.round(p.T4).toLocaleString('en-GB')} °C.${p.blownOut ? ' The flame is out.' : ''}`; },
    table(d) { const p = P_(d); if (!p || !p.zones) return null; return { cols: ['Zone', 'φ', 'T °C', 'Air share'], rows: p.zones.map(z => [z.label, z.phi, z.T, z.share]) }; }
  };
  const exit = {
    draw(ctx, w, h, d, th) {
      const p = P_(d); if (!p || !p.exitPattern) return empty(ctx, w, h, th, 'No exit pattern.');
      const e = p.exitPattern, x0 = 44, x1 = w - 12, y0 = 12, y1 = h - 40, cw = (x1 - x0) / e.nTheta, ch = (y1 - y0) / e.nR;
      for (let j = 0; j < e.nR; j++) for (let i = 0; i < e.nTheta; i++) { ctx.fillStyle = tempColor(e.T[j * e.nTheta + i]); ctx.fillRect(x0 + i * cw, y1 - (j + 1) * ch, cw + 0.6, ch + 0.6); }
      let mi = 0; for (let q = 1; q < e.T.length; q++) if (e.T[q] > e.T[mi]) mi = q;
      const pj = Math.floor(mi / e.nTheta), pi = mi % e.nTheta;
      ctx.save(); ctx.strokeStyle = '#16181d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x0 + (pi + 0.5) * cw, y1 - (pj + 0.5) * ch, 7, 0, 7); ctx.stroke(); ctx.restore();
      label(ctx, 'outer', x0 - 6, y0 + 8, th, { align: 'right', color: th.ink2 }); label(ctx, 'inner', x0 - 6, y1 - 8, th, { align: 'right', color: th.ink2 });
      label(ctx, 'around the engine →', x0, y1 + 14, th, { color: th.ink2 });
      label(ctx, `peak ${Math.round(e.max).toLocaleString('en-GB')} °C · pattern factor ${p.pf.toFixed(2)}`, x1, y1 + 30, th, { align: 'right', mono: true });
    },
    summary(d) { const p = P_(d); if (!p || !p.exitPattern) return ''; return `Hottest streak ${Math.round(p.exitPattern.max).toLocaleString('en-GB')} °C against a mean of ${Math.round(p.T4).toLocaleString('en-GB')} °C: pattern factor ${p.pf.toFixed(2)}.`; },
    table(d) { const p = P_(d); if (!p || !p.exitPattern) return null; const e = p.exitPattern, rows = []; for (let j = 0; j < e.nR; j += 3) rows.push(['height ' + Math.round(j / (e.nR - 1) * 100) + ' %', Math.min(...Array.from(e.T.slice(j * e.nTheta, (j + 1) * e.nTheta))), Math.max(...Array.from(e.T.slice(j * e.nTheta, (j + 1) * e.nTheta)))]); return { cols: ['Row', 'Coolest °C', 'Hottest °C'], rows }; }
  };

  /* ================================================================== Engine */
  const rail = {
    draw(ctx, w, h, d, th) {
      const E = d.r && d.r.engine; if (!E || !E.stations.length) return empty(ctx, w, h, th, 'No running engine to chart.');
      const st = E.stations, Tm = Math.max(...st.map(s => s.T)) * 1.12;
      const warm = th.warm || (th.air === '#1f6fd1' ? '#b4500a' : '#ff9a3c'), air = th.air || C_AIR;
      /* two labelled axes: temperature on the left in the warm colour, pressure on the right in blue (critique 25) */
      const f = frame(ctx, w, h, th, { x: [0, 1], y: [0, Tm], xTicks: [], padB: 30, padT: 30, padL: 56, padR: 50, yLabel: null, yFmt: v => fmtT(v) });
      const Pm = Math.max(...st.map(s => s.P)) * 1.12 / 100, spy = v => f.Y0 - v / Pm * (f.Y0 - f.Y1);
      label(ctx, 'Temperature °C', f.X0 - 50, f.Y1 - 18, th, { color: warm, weight: 600 });
      label(ctx, 'Pressure bar', f.X1 + 44, f.Y1 - 18, th, { color: air, weight: 600, align: 'right' });
      const pt = niceTicks(0, Pm, Math.max(2, Math.floor((f.Y0 - f.Y1) / 44)));
      ctx.save(); ctx.font = `500 14px ${F}`; ctx.fillStyle = air; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      for (const v of pt) { const y = spy(v); if (y < f.Y1 - 1 || y > f.Y0 + 1) continue; ctx.fillText(fmtT(v), f.X1 + 6, y); }
      ctx.restore();
      const AE = d.a && d.a.engine; if (AE && AE.stations) { line(ctx, AE.stations.map(s => [s.x, s.T]), f.sx, f.sy, { color: th.ink, dash: [5, 4], alpha: 0.55 }); }
      ctx.save(); ctx.strokeStyle = air; ctx.lineWidth = 2; ctx.beginPath(); st.forEach((s, i) => { const x = f.sx(s.x), y = spy(s.P / 100); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.restore();
      for (let i = 1; i < st.length; i++) { const a = st[i - 1], b = st[i]; const g = ctx.createLinearGradient(f.sx(a.x), 0, f.sx(b.x), 0); g.addColorStop(0, tempColor(a.T)); g.addColorStop(1, tempColor(b.T)); ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(f.sx(a.x), f.sy(a.T)); ctx.lineTo(f.sx(b.x), f.sy(b.T)); ctx.stroke(); }
      /* callouts sit off the line with a short leader, clear of each other and of the axis titles */
      const callout = (px, py, txt, color, dx, dy) => {
        ctx.save(); ctx.font = `500 14px ${FM}`; const tw = ctx.measureText(txt).width; ctx.restore();
        let tx = clamp(px + dx, f.X0 + 4, f.X1 - tw - 4), ty = clamp(py + dy, f.Y1 + 10, f.Y0 - 10);
        ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha = 0.7; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(tx + (tx > px ? 0 : tw), ty); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.fillStyle = th.surface; ctx.globalAlpha = 0.85; ctx.fillRect(tx - 3, ty - 10, tw + 6, 20); ctx.restore();
        label(ctx, txt, tx, ty, th, { mono: true, color });
        ctx.beginPath(); ctx.arc(px, py, 3, 0, 7); ctx.fillStyle = color; ctx.fill();
        return { x0: tx, x1: tx + tw, y: ty };
      };
      const hot = st.reduce((b, s) => s.T > b.T ? s : b, st[0]), pk = st.reduce((b, s) => s.P > b.P ? s : b, st[0]);
      const hx = f.sx(hot.x), hy = f.sy(hot.T), kx = f.sx(pk.x), ky = spy(pk.P / 100);
      callout(hx, hy, `${Math.round(hot.T).toLocaleString('en-GB')} °C`, th.ink, 18, 18);
      callout(kx, ky, `${(pk.P / 100).toFixed(1)} bar`, air, -90, Math.abs(ky - hy) < 30 ? 44 : 22);
      label(ctx, 'inlet', f.X0, f.Y0 + 14, th, { color: th.ink2 }); label(ctx, 'nozzle', f.X1, f.Y0 + 14, th, { color: th.ink2, align: 'right' });
    },
    summary(d) { const E = d.r && d.r.engine; if (!E) return ''; const hot = E.stations.reduce((b, s) => s.T > b.T ? s : b, E.stations[0]), pk = E.stations.reduce((b, s) => s.P > b.P ? s : b, E.stations[0]); return `Air is squeezed to ${(pk.P / 100).toFixed(1)} bar, heated to ${Math.round(hot.T).toLocaleString('en-GB')} °C, and leaves at ${Math.round(E.egt).toLocaleString('en-GB')} °C.`; },
    table(d) { const E = d.r && d.r.engine; if (!E) return null; return { cols: ['Station', 'T °C', 'p kPa', 'Flow kg/s'], rows: E.stations.map(s => [s.id, s.T, s.P, s.W]) }; }
  };
  const space = {
    hit: [],
    draw(ctx, w, h, d, th) {
      const H = (d.hist || []).filter(q => fin(q.thrust) && fin(q.tsfc)), E = d.r && d.r.engine, pres = (d.presetPts || []).filter(q => fin(q.thrust) && fin(q.tsfc));
      const all = H.concat(pres).concat(E ? [{ thrust: E.thrust, tsfc: E.tsfc }] : []);
      if (!all.length) return empty(ctx, w, h, th, 'Change something to start your search path.');
      const xs = all.map(q => q.thrust), ys = all.map(q => q.tsfc);
      const xl = Math.min(...xs), xh = Math.max(...xs), yl = Math.min(...ys), yh = Math.max(...ys);
      const px = (xh - xl) * 0.1 || xl * 0.1 || 1, py = (yh - yl) * 0.1 || yl * 0.1 || 1;
      /* labels sit outside the plot; a "better" arrow points up and right; the y scale is inverted so up is less fuel (critique 26) */
      const f = frame(ctx, w, h, th, { x: [Math.max(0, xl - px), xh + px], y: [Math.max(0, yl - py), yh + py], yInvert: true, xLabel: 'thrust kN →', yLabel: '↑ less fuel per thrust', padT: 30, yLabelInset: 38 });
      ctx.save(); ctx.font = `600 14px ${F}`; const bw = ctx.measureText('better').width; ctx.restore();
      label(ctx, 'better', f.X1 - 22 - bw, f.Y1 - 16, th, { color: th.ink, weight: 600 });
      arrow(ctx, f.X1 - 18, f.Y1 - 8, f.X1 - 2, f.Y1 - 24, th.ink, 1.5);
      this.hit = [];
      pres.forEach(q => { const x = f.sx(q.thrust), y = f.sy(q.tsfc); ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.strokeStyle = th.ink2; ctx.lineWidth = 1.5; ctx.stroke(); });
      ctx.save(); H.forEach((q, i) => { const x = f.sx(q.thrust), y = f.sy(q.tsfc); ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7);
        if (q.fail) { ctx.globalAlpha = 0.7; ctx.strokeStyle = th.ink2; ctx.lineWidth = 1.25; ctx.stroke(); } else { ctx.globalAlpha = 0.35; ctx.fillStyle = th.ink; ctx.fill(); }
        this.hit.push({ x, y, i }); }); ctx.restore();
      if (d.a && d.a.engine) dot(ctx, f.sx(d.a.engine.thrust), f.sy(d.a.engine.tsfc), th, true);
      if (E) dot(ctx, f.sx(E.thrust), f.sy(E.tsfc), th);
    },
    summary(d) { const n = (d.hist || []).length, E = d.r && d.r.engine; return E ? `${n} design${n === 1 ? '' : 's'} tried this session. Now: ${E.thrust.toFixed(1)} kN at ${E.tsfc.toFixed(2)} g/(kN s). Better is up and to the right.` : ''; },
    table(d) { return { cols: ['#', 'Thrust kN', 'Fuel per thrust'], rows: (d.hist || []).map((q, i) => [i + 1, q.thrust, q.tsfc]) }; },
    pick(d, x, y) { let best = null, bd = 18; for (const q of this.hit) { const dd = Math.hypot(q.x - x, q.y - y); if (dd < bd) { bd = dd; best = q; } } return best ? { hist: best.i } : null; }
  };
  const fuel = {
    draw(ctx, w, h, d, th) {
      const E = d.r && d.r.engine; if (!E || !E.fuelSplit) return empty(ctx, w, h, th, 'No fuel split.');
      const s = E.fuelSplit, parts = [['Pushes the aircraft', s.useful, th.ink], ['Wasted jet motion', s.jet, th.air || C_AIR], ['Wasted heat', s.heat, '#ff9a3c']];
      const x0 = 16, x1 = w - 16, y = 28, bh = 34; let x = x0;
      parts.forEach(p => { const ww = (x1 - x0) * clamp(p[1], 0, 1); ctx.fillStyle = p[2]; ctx.fillRect(x, y, ww, bh); x += ww; });
      parts.forEach((p, i) => { const yy = y + bh + 26 + i * 26; ctx.fillStyle = p[2]; ctx.fillRect(x0, yy - 7, 14, 14); label(ctx, p[0], x0 + 22, yy, th); label(ctx, Math.round(p[1] * 100) + ' %', x1, yy, th, { mono: true, align: 'right' }); });
      if (d.design.cond.M < 0.05) label(ctx, 'Standing still, no fuel energy pushes an aircraft along.', x0, h - 12, th, { color: th.ink2 });
    },
    summary(d) { const E = d.r && d.r.engine; if (!E || !E.fuelSplit) return ''; const s = E.fuelSplit; return `Of the fuel's energy: ${Math.round(s.useful * 100)} % pushes the aircraft, ${Math.round(s.jet * 100)} % leaves as jet motion, ${Math.round(s.heat * 100)} % as heat.`; },
    table(d) { const E = d.r && d.r.engine; if (!E || !E.fuelSplit) return null; const s = E.fuelSplit; return { cols: ['Where it goes', 'Share'], rows: [['Pushes the aircraft', s.useful], ['Wasted jet motion', s.jet], ['Wasted heat', s.heat]] }; }
  };
  const ts = {
    draw(ctx, w, h, d, th) {
      const E = d.r && d.r.engine; if (!E || !E.ts || !E.ts.length) return empty(ctx, w, h, th, 'No cycle to draw.');
      const pts = E.ts, xs = pts.map(p => p.s), ys = pts.map(p => p.T);
      const f = frame(ctx, w, h, th, { x: [Math.min(...xs) - 50, Math.max(...xs) + 80], y: [0, Math.max(...ys) * 1.1], xLabel: 'entropy J/(kg K)', yLabel: '°C' });
      const AE = d.a && d.a.engine; if (AE && AE.ts) line(ctx, AE.ts.map(p => [p.s, p.T]), f.sx, f.sy, { color: th.ink, dash: [5, 4], alpha: 0.55 });
      line(ctx, pts.map(p => [p.s, p.T]), f.sx, f.sy, { color: th.ink, width: 2.5 });
      pts.forEach(p => { ctx.beginPath(); ctx.arc(f.sx(p.s), f.sy(p.T), 3.5, 0, 7); ctx.fillStyle = tempColor(p.T); ctx.fill(); });
    },
    summary(d) { const E = d.r && d.r.engine; return E ? `The cycle climbs from ${Math.round(E.stations[0].T)} °C to ${Math.round(E.t4).toLocaleString('en-GB')} °C; the area inside is the work it can give.` : ''; },
    table(d) { const E = d.r && d.r.engine; if (!E) return null; return { cols: ['Station', 's J/(kg K)', 'T °C'], rows: E.ts.map(p => [p.id, p.s, p.T]) }; }
  };

  const ALL = { triangles, span, map, stress, duct, recovery, shockAngles, nozzle, cfg, areaRule, flame, exit, rail, space, fuel, ts };
  function draw(id, ctx, w, h, data, theme) { const c = ALL[id]; ctx.clearRect(0, 0, w, h); if (!c) return; try { c.draw(ctx, w, h, data, theme); } catch (e) { console.error('[ShapeLab] chart ' + id + ' failed', e); empty(ctx, w, h, theme, 'This chart could not be drawn.'); } }
  function summary(id, data) { const c = ALL[id]; try { return c ? c.summary(data) : ''; } catch (e) { return ''; } }
  function table(id, data) { const c = ALL[id]; try { return c && c.table ? c.table(data) : null; } catch (e) { return null; } }
  function pick(id, data, x, y) { const c = ALL[id]; return c && c.pick ? c.pick(data, x, y) : null; }
  root.ShapeLabCharts = { draw, summary, table, pick, tempColor, ids: Object.keys(ALL) };
})(typeof window !== 'undefined' ? window : globalThis);
