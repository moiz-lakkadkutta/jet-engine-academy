/* ================================================================
   SCOPE: one canvas chart component used by every Try it
   cfg = { key, title, views:[view], readouts:[{l,v,u,hot,w}], note, table:{cols,rows} }
   view = { id, label, plots:[plot] } | { id, label, html } ; plot fields:
     h (fraction), x:{label,unit,min,max,log}, y:{...}, series:[{id,label,pts|fn,tone,dash,w,fill,alpha,n}],
     bands:[{x0,x1,y0,y1,tone,label,alpha}], lines:[{x|y,label,tone,dash}], dots:[{x,y,r,tone,ring,label}],
     points:[{id,x,y,drag:'xy'|'x'|'y',label,on(x,y),step}], live:{x,y,label}, bars, draw(ctx,M)
   ================================================================ */
const TONE = { cold: '#3f9cff', warm: '#ffb14a', hot: '#ff5a3c', metal: '#b8b2a6', accent: '#ff4f00', ink: '#f4f1ea', ink2: '#f4f1eaa8', ink3: '#f4f1ea5c', line: '#f4f1ea24', froth: '#e9dcb0', oil: '#e0a030' };
const tone = t => TONE[t] || t || TONE.ink;
const Scope = {
  cfg: null, vi: 0, prev: {}, anim: 0, key: null, hdl: [],
  show(cfg) {
    if (!cfg) return;
    const newKey = cfg.key !== this.key; this.key = cfg.key;
    if (newKey) { this.vi = cfg.view || 0; this.prev = {}; }
    if (cfg.view != null && cfg.forceView) this.vi = cfg.view;
    const old = this.cfg; this.cfg = cfg;
    if (old && !newKey && !S.rm) { this.from = this.snapPts(old); this.anim = now(); } else this.from = null;
    this.vi = clamp(this.vi, 0, cfg.views.length - 1);
    $('#scT').textContent = cfg.title || '';
    const vt = $('#scV');
    const tabs = cfg.views.length > 1 ? cfg.views.map((v, i) => `<button type="button" role="tab" aria-selected="${i === this.vi}" data-vi="${i}">${esc(v.label)}</button>`).join('') : '';
    if (vt.dataset.h !== tabs) { vt.innerHTML = tabs; vt.dataset.h = tabs; $$('button', vt).forEach(b => b.addEventListener('click', () => { this.vi = +b.dataset.vi; $$('button', vt).forEach(x => x.setAttribute('aria-selected', x === b)); this.paintMeta(); this.redraw(); cfg.onView && cfg.onView(this.vi); })); }
    else $$('button', vt).forEach((b, i) => b.setAttribute('aria-selected', i === this.vi));
    this.paintMeta();
    this.redraw();
  },
  paintMeta() {
    const cfg = this.cfg; if (!cfg) return;
    const rs = (cfg.readouts || []).slice(0, 4), ro = rs.map(r => `<div class="r${r.hot ? ' hot' : ''}"><div class="v">${r.v}${r.u ? `<small>${r.u}</small>` : ''}</div><div class="l">${r.l}${r.u ? `<span class="lu"> (${r.u})</span>` : ''}${r.hot && r.w ? ` · <span class="w">${r.w}</span>` : ''}</div></div>`).join('') + (rs.length > 2 ? `<button class="more" type="button" aria-expanded="${scopeEl().classList.contains('all')}" aria-label="More numbers">+${rs.length - 2}</button>` : '');
    const sro = $('#scR'); if (sro.dataset.h !== ro) { sro.innerHTML = ro; sro.dataset.h = ro; this.fitRo(); }
    const v = cfg.views[this.vi] || {};
    $('#scN').innerHTML = v.note || cfg.note || ''; $('#scN').style.display = (v.note || cfg.note) ? '' : 'none';
    const d = $('#scD'); d.innerHTML = cfg.views.length > 1 ? cfg.views.map((_, i) => `<i class="${i === this.vi ? 'on' : ''}"></i>`).join('') : '';
    const sh = $('#scH'); if (v.html != null) { const h = typeof v.html === 'function' ? v.html() : v.html; if (sh.dataset.h !== h) { sh.innerHTML = h; sh.dataset.h = h; v.bindHtml && v.bindHtml(sh); } sh.classList.add('on'); } else { sh.classList.remove('on'); sh.innerHTML = ''; sh.dataset.h = ''; }
    // screen-reader table
    let t = '';
    const p = v.plots && v.plots[0];
    if (p && p.series && p.series[0]) {
      const s0 = p.series[0], pts = this.pts(s0, p).filter((_, i, a) => i % Math.max(1, Math.ceil(a.length / 12)) === 0).slice(0, 12);
      t = `<caption>${esc(cfg.title)}: ${esc(s0.label || '')}</caption><tr><th>${esc(p.x.label)}</th><th>${esc(p.y.label)}</th></tr>` + pts.map(q => `<tr><td>${sig(q[0], 3)}</td><td>${sig(q[1], 3)}</td></tr>`).join('');
    }
    t += (cfg.readouts || []).map(r => `<tr><th>${r.l}</th><td>${String(r.v).replace(/<[^>]+>/g, '')} ${r.u || ''}${r.hot && r.w ? ' ' + r.w : ''}</td></tr>`).join('');
    $('#scTbl').innerHTML = t;
  },
  fitRo() { $$('#scR .r').forEach(r => { r.classList.remove('sm', 'ul'); const v = $('.v', r); if (v.scrollWidth > v.clientWidth + 1) { r.classList.add('sm'); if (v.scrollWidth > v.clientWidth + 1) r.classList.add('ul'); } }); },
  pts(s, p) {
    if (s.pts) return s.pts;
    const n = s.n || 120, x = p.x, out = [];
    for (let i = 0; i <= n; i++) { const t = i / n, xv = x.log ? Math.pow(10, lerp(Math.log10(x.min), Math.log10(x.max), t)) : lerp(x.min, x.max, t); const y = s.fn(xv); out.push([xv, y]); }
    return out;
  },
  snapPts(cfg) { const o = {}; (cfg.views || []).forEach(v => (v.plots || []).forEach(p => (p.series || []).forEach(s => { o[v.id + ':' + s.id] = this.pts(s, p); }))); return o; },
  snapshot() { return this.cfg ? Object.assign(this.snapPts(this.cfg), { readouts: (this.cfg.readouts || []).map(r => [r.l, String(r.v).replace(/<[^>]+>/g, '')]) }) : null; },
  redraw() {
    const cv = $('#scC'), box = $('#scBox'); if (!cv || !this.cfg || !scopeEl().classList.contains('on')) return;
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    const dpr = Math.min(2, W_.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const v = this.cfg.views[this.vi]; this.maps = [];
    const live = [];
    if (v && v.plots) {
      let y0 = 0; const pl = h < 190 && v.plots.length > 1 ? v.plots.slice(0, 1) : v.plots, tot = pl.reduce((a, p) => a + (p.h || 1), 0);
      pl.forEach((p, i) => { const ph = h * (p.h || 1) / tot; const M = this.plot(ctx, p, 0, y0, w, ph, v.id, i === pl.length - 1); this.maps.push([p, M]); y0 += ph; });
    }
    this.handles(v);
    const k = this.from && this.anim ? clamp((now() - this.anim) / 250, 0, 1) : 1;
    if (k < 1) requestAnimationFrame(() => this.redraw());
  },
  map(p, X, Y, W, H) {
    const pad = { l: 68, r: p.padR != null ? p.padR : 46, t: 14, b: p.noXTicks ? 10 : 40 };
    const x0 = X + pad.l, x1 = X + W - pad.r, y0 = Y + pad.t, y1 = Y + H - pad.b;
    const ax = (a, v) => a.log ? (Math.log10(Math.max(v, 1e-30)) - Math.log10(a.min)) / (Math.log10(a.max) - Math.log10(a.min)) : (v - a.min) / (a.max - a.min);
    return { x0, x1, y0, y1, sx: v => x0 + ax(p.x, v) * (x1 - x0), sy: v => y1 - ax(p.y, v) * (y1 - y0), ix: px => { const t = (px - x0) / (x1 - x0); return p.x.log ? Math.pow(10, lerp(Math.log10(p.x.min), Math.log10(p.x.max), t)) : lerp(p.x.min, p.x.max, t); }, iy: py => { const t = (y1 - py) / (y1 - y0); return p.y.log ? Math.pow(10, lerp(Math.log10(p.y.min), Math.log10(p.y.max), t)) : lerp(p.y.min, p.y.max, t); } };
  },
  ticks(a, px) {
    if (a.ticks) return a.ticks;
    const maxN = px ? Math.max(2, Math.min(5.5, px / 62)) : 5.5;
    if (a.log) { const t = []; for (let e = Math.ceil(Math.log10(a.min) - 1e-9); e <= Math.floor(Math.log10(a.max) + 1e-9); e++) t.push(Math.pow(10, e)); while (t.length > 6) { for (let i = t.length - 2; i > 0; i -= 2) t.splice(i, 1); } return t; }
    const span = a.max - a.min, raw = span / 5, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10, 20, 25, 50].map(m => m * mag).find(s => span / s <= maxN) || raw;
    const t = []; for (let v = Math.ceil(a.min / st - 1e-9) * st; v <= a.max + 1e-9; v += st) t.push(+v.toFixed(10)); return t;
  },
  tlab(a, v) { if (a.tf) return a.tf(v); if (a.log) { const e = Math.round(Math.log10(v)); return e >= 0 && e <= 3 ? fmt(v) : '10' + supd(e); } return Math.abs(v) >= 1000 ? fmt(v) : String(+v.toFixed(3)); },
  plot(ctx, p, X, Y, W, H, vid, last) {
    const M = this.map(p, X, Y, W, H), { x0, x1, y0, y1, sx, sy } = M;
    ctx.save();
    // bands
    (p.bands || []).forEach(b => {
      const bx0 = b.x0 != null ? sx(b.x0) : x0, bx1 = b.x1 != null ? sx(b.x1) : x1, by0 = b.y1 != null ? sy(b.y1) : y0, by1 = b.y0 != null ? sy(b.y0) : y1;
      ctx.fillStyle = tone(b.tone); ctx.globalAlpha = b.alpha || .14;
      if (b.poly) { ctx.beginPath(); b.poly.forEach((q, i) => i ? ctx.lineTo(sx(q[0]), sy(q[1])) : ctx.moveTo(sx(q[0]), sy(q[1]))); ctx.closePath(); ctx.fill(); }
      else ctx.fillRect(clamp(Math.min(bx0, bx1), x0, x1), clamp(Math.min(by0, by1), y0, y1), clamp(Math.abs(bx1 - bx0), 0, x1 - x0), clamp(Math.abs(by1 - by0), 0, y1 - y0));
      ctx.globalAlpha = 1;
      if (b.label) { ctx.font = '500 14px "Inter Tight",system-ui,sans-serif'; ctx.fillStyle = tone(b.ltone || 'ink2'); ctx.textAlign = 'left'; ctx.fillText(b.label, clamp(Math.min(bx0, bx1) + 6, x0 + 4, x1 - ctx.measureText(b.label).width - 4), (b.ly != null ? sy(b.ly) : clamp(Math.min(by0, by1), y0, y1) + 18)); }
    });
    // axes + grid
    ctx.strokeStyle = TONE.line; ctx.lineWidth = 1; ctx.font = '500 14px "JetBrains Mono",ui-monospace,monospace'; ctx.fillStyle = TONE.ink2;
    ctx.beginPath(); ctx.moveTo(x0 + .5, y0); ctx.lineTo(x0 + .5, y1 + .5); ctx.lineTo(x1, y1 + .5); ctx.stroke();
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    this.ticks(p.y, (y1 - y0) * 1.6).forEach(v => { const yy = Math.round(sy(v)) + .5; if (yy < y0 - 1 || yy > y1 + 1) return; ctx.globalAlpha = .5; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.strokeStyle = '#f4f1ea12'; ctx.stroke(); ctx.globalAlpha = 1; ctx.fillText(this.tlab(p.y, v), x0 - 6, yy); });
    if (!p.noXTicks) { ctx.textAlign = 'center'; ctx.textBaseline = 'top'; const xt = this.ticks(p.x, (x1 - x0) * (Math.abs(p.x.max) >= 1000 ? .8 : 1.1)); xt.forEach((v, i) => { const xx = sx(v); if (xx < x0 - 1 || xx > x1 + 1) return; ctx.fillText(this.tlab(p.x, v), clamp(xx, x0 + 14, x1 - 10), y1 + 5); }); }
    ctx.font = '500 14px "Inter Tight",system-ui,sans-serif'; ctx.fillStyle = TONE.ink2;
    if (!p.noXTicks) { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(p.x.label + (p.x.unit ? ' (' + p.x.unit + ')' : ''), x1, Y + H - 1); }
    ctx.save(); ctx.translate(X + 11, (y0 + y1) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.y.label + (p.y.unit ? ' (' + p.y.unit + ')' : ''), 0, 0); ctx.restore();
    // lines (markers); their labels are placed after the curves, with a halo and a collision pass
    const labs = [], FUI = '500 14px "Inter Tight",system-ui,sans-serif', FMO = '500 14px "JetBrains Mono",ui-monospace,monospace';
    (p.lines || []).forEach(l => {
      ctx.strokeStyle = tone(l.tone || 'ink3'); ctx.lineWidth = l.w || 1; ctx.setLineDash(l.dash ? [5, 4] : []); ctx.beginPath();
      if (l.x != null) { const xx = sx(l.x); if (xx < x0 || xx > x1) { ctx.setLineDash([]); return; } ctx.moveTo(xx, y0); ctx.lineTo(xx, y1); } else { const yy = sy(l.y); if (yy < y0 || yy > y1) { ctx.setLineDash([]); return; } ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); }
      ctx.stroke(); ctx.setLineDash([]);
      if (l.label) { ctx.font = FUI; const tw = ctx.measureText(l.label).width; if (l.x != null) { const xx = sx(l.x); labs.push({ t: l.label, c: tone(l.ltone || l.tone || 'ink2'), x: xx + tw + 8 > x1 ? xx - tw - 6 : xx + 6, y: y0 + 2 + (l.row || 0) * 18, w: tw, f: FUI }); } else labs.push({ t: l.label, c: tone(l.ltone || l.tone || 'ink2'), x: l.left ? x0 + 6 : x1 - 4 - tw, y: sy(l.y) - 8 - 16, w: tw, f: FUI, up: 1 }); }
    });
    // series
    const k = this.from && this.anim ? easeIO(clamp((now() - this.anim) / 250, 0, 1)) : 1;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0 - 2, x1 - x0 + 2, y1 - y0 + 4); ctx.clip();
    const ends = [];
    (p.series || []).forEach(s => {
      let pts = this.pts(s, p);
      const f = this.from && this.from[vid + ':' + s.id];
      if (k < 1 && f && f.length === pts.length) pts = pts.map((q, i) => [lerp(f[i][0], q[0], k), lerp(f[i][1], q[1], k)]);
      if (!pts.length) return;
      ctx.strokeStyle = tone(s.tone); ctx.lineWidth = s.w || 2; ctx.globalAlpha = s.alpha || 1; ctx.setLineDash(s.dash ? [6, 5] : []); ctx.lineJoin = 'round';
      if (s.bars) { ctx.fillStyle = tone(s.tone); pts.forEach(q => { const bx = sx(q[0]), bw = Math.max(1, (x1 - x0) / s.bars - 1); const yy = sy(Math.max(q[1], p.y.log ? p.y.min : 0)); ctx.fillRect(bx, yy, bw, y1 - yy); }); ctx.globalAlpha = 1; return; }
      if (s.dots) { ctx.fillStyle = tone(s.tone); pts.forEach(q => { ctx.beginPath(); ctx.arc(sx(q[0]), sy(q[1]), s.r || 3, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1; if (s.label) ends.push([sx(pts[pts.length - 1][0]), sy(pts[pts.length - 1][1]), s]); return; }
      ctx.beginPath(); let pen = false;
      pts.forEach(q => { const yy = sy(q[1]); if (!isFinite(yy) || q[1] == null || (p.y.log && q[1] <= 0)) { pen = false; return; } const xx = sx(q[0]); if (!pen) { ctx.moveTo(xx, yy); pen = true; } else ctx.lineTo(xx, yy); });
      ctx.stroke(); ctx.setLineDash([]);
      if (s.fill) { ctx.lineTo(sx(pts[pts.length - 1][0]), y1); ctx.lineTo(sx(pts[0][0]), y1); ctx.closePath(); ctx.globalAlpha = .12; ctx.fillStyle = tone(s.tone); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (s.label) { let e = pts[pts.length - 1]; if (s.labelAt != null) e = pts[Math.round(clamp(s.labelAt, 0, 1) * (pts.length - 1))]; ends.push([sx(e[0]), sy(clamp(e[1], p.y.min, p.y.max)), s]); }
    });
    ctx.restore();
    // end labels: 8 px off their line, halo, no overlaps with each other or the live tag
    ctx.font = FMO;
    ends.forEach(([ex, ey, s]) => { const tw = ctx.measureText(s.label).width; let xx = ex + 8; if (xx + tw > X + W - 2) xx = ex - 8 - tw; labs.push({ t: s.label, c: tone(s.ltone || s.tone), x: xx, y: clamp(ey, y0 + 2, y1) - 8 - 16, w: tw, f: FMO, up: 1 }); });
    const placed = [];
    if (p.live && p.live.label) { ctx.font = '600 14px "JetBrains Mono",ui-monospace,monospace'; const L = p.live, lx = L.x != null ? sx(clamp(L.x, p.x.min, p.x.max)) : x1, ly = L.y != null ? sy(clamp(L.y, p.y.min, p.y.max)) : null, tw = ctx.measureText(L.label).width + 12; placed.push({ x: clamp(lx - tw / 2, x0, x1 - tw), y: ly != null ? clamp(ly - 34, y0, y1 - 24) : y0, w: tw, h: 22 }); }
    const hit = (a, b) => a.x < b.x + b.w + 4 && b.x < a.x + a.w + 4 && a.y < b.y + b.h + 2 && b.y < a.y + a.h + 2;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round';
    labs.forEach(L => { const r = { x: clamp(L.x, X + 2, X + W - L.w - 2), y: clamp(L.y, y0, y1 - 18), w: L.w, h: 17 }; for (let k = 0; k < 8 && placed.some(q => hit(r, q)); k++) { const q = placed.find(q => hit(r, q)); const up = q.y - r.h - 3, dn = q.y + q.h + 3; r.y = (L.up ? up >= y0 : dn > y1 - 18) ? up : dn; r.y = clamp(r.y, y0, y1 - 18); } placed.push(r); ctx.font = L.f; ctx.strokeStyle = '#0f1319'; ctx.lineWidth = 4; ctx.strokeText(L.t, r.x, r.y + 1); ctx.fillStyle = L.c; ctx.fillText(L.t, r.x, r.y + 1); });
    // dots / rings
    (p.dots || []).forEach(d => { const xx = sx(d.x), yy = sy(d.y); if (xx < x0 - 2 || xx > x1 + 2 || yy < y0 - 2 || yy > y1 + 2) return; ctx.beginPath(); ctx.arc(xx, yy, d.r || 4, 0, 7); if (d.ring) { ctx.strokeStyle = tone(d.tone || 'warm'); ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = tone(d.tone || 'ink'); ctx.fill(); } if (d.label) { ctx.font = '500 14px "JetBrains Mono",ui-monospace,monospace'; ctx.fillStyle = tone(d.ltone || 'ink2'); ctx.textAlign = xx > (x0 + x1) / 2 ? 'right' : 'left'; ctx.textBaseline = 'bottom'; ctx.fillText(d.label, xx + (xx > (x0 + x1) / 2 ? -8 : 8), yy - 6); } });
    if (p.draw) p.draw(ctx, M);
    // live marker
    if (p.live) {
      const L = p.live, xx = L.x != null ? sx(clamp(L.x, p.x.min, p.x.max)) : null, yy = L.y != null ? sy(clamp(L.y, p.y.min, p.y.max)) : null;
      ctx.strokeStyle = TONE.accent; ctx.lineWidth = 1;
      if (xx != null) { ctx.beginPath(); ctx.moveTo(xx + .5, y0); ctx.lineTo(xx + .5, y1); ctx.stroke(); }
      if (xx != null && yy != null) { ctx.beginPath(); ctx.arc(xx, yy, 6, 0, 7); ctx.fillStyle = TONE.accent; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#0f1319'; ctx.stroke(); }
      if (L.label) { ctx.font = '600 14px "JetBrains Mono",ui-monospace,monospace'; const tw = ctx.measureText(L.label).width + 12, fx = clamp((xx != null ? xx : x1) - tw / 2, x0, x1 - tw), fy = yy != null ? clamp(yy - 34, y0, y1 - 24) : y0; ctx.fillStyle = TONE.accent; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(fx, fy, tw, 22, 6) : ctx.rect(fx, fy, tw, 22); ctx.fill(); ctx.fillStyle = '#16181d'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(L.label, fx + 6, fy + 11.5); }
    }
    ctx.restore();
    return M;
  },
  handles(v) {
    const box = $('#scBox'); const want = [];
    (this.maps || []).forEach(([p, M]) => (p.points || []).forEach(pt => want.push([p, M, pt])));
    $$('.hd', box).forEach(h => { if (!want.find(w => w[2].id === h.dataset.id)) h.remove(); });
    want.forEach(([p, M, pt]) => {
      let h = $(`.hd[data-id="${pt.id}"]`, box);
      if (!h) {
        h = D_.createElement('button'); h.type = 'button'; h.className = 'hd' + (pt.drag === 'x' ? ' x' : ''); h.dataset.id = pt.id; h.innerHTML = '<i></i>'; h.setAttribute('role', 'slider'); box.appendChild(h);
        const cur = () => { const w = (this.maps || []).find(m => (m[0].points || []).some(q => q.id === pt.id)); return w ? [w[0], w[1], w[0].points.find(q => q.id === pt.id)] : null; };
        let drag = false;
        h.addEventListener('pointerdown', e => { drag = true; try { h.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
        h.addEventListener('pointermove', e => { if (!drag) return; const c = cur(); if (!c) return; const r = box.getBoundingClientRect(); const [P, MM, q] = c; const x = clamp(MM.ix(e.clientX - r.left), P.x.min, P.x.max), y = clamp(MM.iy(e.clientY - r.top), P.y.min, P.y.max); q.on(q.drag === 'y' ? q.x : x, q.drag === 'x' ? q.y : y); });
        const up = () => { drag = false; }; h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
        h.addEventListener('keydown', e => { const c = cur(); if (!c) return; const [P, , q] = c; const sx = (q.stepX || (P.x.max - P.x.min) / 50) * (e.shiftKey ? 5 : 1), sy = (q.stepY || (P.y.max - P.y.min) / 50) * (e.shiftKey ? 5 : 1); let x = q.x, y = q.y; if (e.key === 'ArrowRight' && q.drag !== 'y') x += sx; else if (e.key === 'ArrowLeft' && q.drag !== 'y') x -= sx; else if (e.key === 'ArrowUp' && q.drag !== 'x') y += sy; else if (e.key === 'ArrowDown' && q.drag !== 'x') y -= sy; else return; e.preventDefault(); q.on(clamp(x, P.x.min, P.x.max), clamp(y, P.y.min, P.y.max)); });
      }
      h.style.left = M.sx(pt.x) + 'px'; h.style.top = M.sy(pt.y) + 'px';
      h.setAttribute('aria-label', pt.label || 'Handle'); h.setAttribute('aria-valuetext', pt.vt || `${sig(pt.x, 3)} ${p.x.unit || ''}, ${sig(pt.y, 3)} ${p.y.unit || ''}`);
    });
  },
  clear() { this.cfg = null; this.key = null; $$('#scBox .hd').forEach(h => h.remove()); }
};
