/* ================================================================
   30 component kit: text, equations, popovers, plot kit, controls, code
   ================================================================ */
/* ---------- equations (§6.5) ---------- */
const GREEK = 'αβγδεζηθικλμνξρστυφχψωΓΘΛΞΣΦΨΩ';
const UPRIGHT_SYM = 'ΔΠ∂∇πΣ';
const FUNCS = new Set(['sin', 'cos', 'tan', 'atan', 'ln', 'exp', 'det', 'log', 'max', 'min', 'lim', 'Mach', 'rpm']);
const UNIT_ATOMS = new Set('m s kg g N kN MN Pa kPa MPa GPa J kJ MJ W kW MW Hz rpm rad rev min h K °C ° % mm cm km lb lbf ft in mph g turns flights steps kg·m² N·m kN·m rev/s'.split(' '));
const isUnit = w => w.split(/[\/·]/).every(a => UNIT_ATOMS.has(a.replace(/[²³]|⁻¹/g, '')));
const SPOKEN = { 'ω': 'omega', 'β': 'beta', 'τ': 'tau', 'θ': 'theta', 'σ': 'sigma', 'ρ': 'rho', 'α': 'alpha', 'ζ': 'zeta', 'η': 'eta', 'λ': 'lambda', 'μ': 'mu', 'ε': 'epsilon', 'φ': 'phi', 'Ω': 'capital omega', 'Δ': 'delta', 'π': 'pi', '∂': 'partial', '∇': 'del', 'ṁ': 'm dot', 'ẋ': 'x dot', 'ẍ': 'x double dot', '×': 'times', '−': 'minus', '=': 'equals', '+': 'plus', '≈': 'approximately', '±': 'plus or minus', '√': 'root', '→': 'gives', '←': 'becomes', '·': 'dot', '~': 'scales as', '≤': 'at most' };
function eqHTML(src, ctx) {
  let i = 0; const s = src;
  const peek = () => s[i];
  const group = () => { /* {…} or a single token */
    if (s[i] === '{') { let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}') { d--; if (!d) break; } } const inner = s.slice(i + 1, j); i = j + 1; return inner; }
    const m = s.slice(i).match(/^(\d+(\.\d+)?|[^\s])/); i += m ? m[0].length : 1; return m ? m[0] : '';
  };
  const sub = x => eqHTML(x, ctx);
  let out = '';
  while (i < s.length) {
    const c = s[i], rest = s.slice(i);
    if (c === '\\') {
      const cmd = s[i + 1]; i += 2;
      if (cmd === 'f') { const a = group(), b = group(); out += `<span class="fr"><span>${sub(a)}</span><span>${sub(b)}</span></span>`; }
      else if (cmd === 'r') { const a = group(); out += `<span class="rt"><span>${sub(a)}</span></span>`; }
      else if (cmd === 't') { const a = group(); out += `<span class="t">${esc(a)}</span>`; }
      else if (cmd === 'm') { const a = group(); const rows = a.split(';').map(r => r.split(',')); out += `<span class="mx" style="grid-template-columns:repeat(${rows[0].length},auto)">${rows.map(r => r.map(x => `<span>${sub(x.trim())}</span>`).join('')).join('')}</span>`; }
      else if (cmd === 'S' || cmd === 'I') { out += `<span class="big">${cmd === 'S' ? 'Σ' : '∫'}</span>`; }
      continue;
    }
    if (c === '^' || c === '_') { i++; const a = group(); out += c === '^' ? `<sup>${sub(a)}</sup>` : `<sub>${/^[A-Za-z]{2,}$/.test(a) ? `<span class="t">${esc(a)}</span>` : (/^[A-Za-z]$/.test(a) ? `<i>${esc(a)}</i>` : sub(a))}</sub>`; continue; }
    let m;
    if ((m = rest.match(/^\d+(,\d{3})*(\.\d+)?/))) {
      out += `<span class="n">${m[0]}</span>`; i += m[0].length;
      const u = s.slice(i).match(/^ ?([A-Za-zµ°%][A-Za-z0-9·\/²³⁻¹%]*|°C?|%)/);
      if (u && isUnit(u[1])) { out += `<span class="u">${esc(u[1])}</span>`; i += u[0].length; }
      continue;
    }
    if ((m = rest.match(/^[A-Za-zÀ-ɏḀ-ỿ]+/)) || GREEK.includes(c)) {
      let w = m ? m[0] : c;
      if (!m) { i += 1; } else i += w.length;
      if (m && w.length > 1) {
        if (FUNCS.has(w)) { out += `<span class="t">${w}</span>`; continue; }
        if (w[0] === 'd' && w.length === 2) { out += `<span class="t">d</span>`; i -= 1; continue; }
        /* split into single-letter variables: rewind and treat the first letter only */
        i -= w.length - 1; w = w[0];
      }
      if (w === 'e' && s[i] === '^') { out += '<span class="t">e</span>'; continue; }
      let key = w, vis = esc(w);
      while (s[i] === '′' || s[i] === '*') { vis += s[i]; key += s[i]; i++; }
      if (s[i] === '_') { i++; const a = group(); key += '_' + a; vis += `<sub>${/^[A-Za-z]{2,}$/.test(a) ? `<span class="t">${esc(a)}</span>` : (/^[A-Za-z]$/.test(a) ? `<i>${esc(a)}</i>` : sub(a))}</sub>`; }
      out += `<button type="button" class="v" data-s="${esc(key)}">${vis}</button>`;
      continue;
    }
    if (UPRIGHT_SYM.includes(c)) { out += `<span class="t">${c}</span>`; i++; continue; }
    if ('=+−-×÷·±≈~≤≥<>→←'.includes(c)) { out += `<span class="o">${c === '-' ? '−' : c}</span>`; i++; continue; }
    if (c === ' ') { if (s[i + 1] === ' ') { out += '<span style="display:inline-block;width:1em"></span>'; while (s[i] === ' ') i++; } else { out += ' '; i++; } continue; }
    out += esc(c); i++;
  }
  return out;
}
const eqSpoken = src => src.replace(/\\f\{([^{}]*)\}\{([^{}]*)\}/g, '$1 over $2').replace(/\\r\{([^{}]*)\}/g, 'root of $1').replace(/\\t\{([^{}]*)\}/g, '$1').replace(/\\[mSI]/g, '').replace(/\^\{?([^}\s]*)\}?/g, ' to the power $1').replace(/_\{?([^}\s]*)\}?/g, ' $1').replace(/[{}]/g, '').split('').map(ch => SPOKEN[ch] ? ' ' + SPOKEN[ch] + ' ' : ch).join('').replace(/\s+/g, ' ').trim();
function eqEl(src, display, ctx) {
  const span = `<span class="eq" role="math" aria-label="${esc(eqSpoken(src))}">${eqHTML(src, ctx)}</span>`;
  return display ? `<div class="eqd">${span}</div>` : span;
}

/* ---------- inline text (glossary, tool links, code, titles, inline maths) ---------- */
const ALLGLOSS = Object.assign({}, GLOSS_EXTRA, GLOSS);
function tx(str) {
  let h = esc(str);
  h = h.replace(/«([^»]+)»/g, (_, c) => `<code style="font:500 .94em var(--f-mono)">${c}</code>`);
  h = h.replace(/\*([^*]+)\*/g, '<i>$1</i>');
  h = h.replace(/(^|[\s(“"'])_([^_]+?)_(?=[\s.,;:!?)'’]|$)/g, (_, pre, t) => `${pre}<span class="gt" tabindex="0" role="button" data-g="${esc(t)}">${t}</span>`);
  h = h.replace(/\b([Tt]ools?) (\d{1,2})(?: and (\d{1,2}))?\b/g, (m, w, a, b) => {
    const ln = n => { const id = ORDER[+n - 1]; return id ? `<a class="tl" href="#${id}" data-tip="${esc(C[id].tool)}">${n}</a>` : n; };
    return `${w} ${ln(a)}${b ? ' and ' + ln(b) : ''}`;
  });
  return h;
}

/* ---------- popovers: glossary terms and equation symbols ---------- */
const SYMNAME = {
  'ω': ['omega: the spin rate', 'rad/s'], 'r': ['radius', 'm'], 'v': ['speed', 'm/s'], 'N': ['spin speed in turns per minute', 'rpm'], 'U': ['blade speed', 'm/s'], 'c': ['air speed, as the ground sees it', 'm/s'],
  'w': ['the wind the blade feels (relative speed)', 'm/s'], 'β': ['angle of the wind from the axis', '°'], 'F': ['force', 'N'], 'm': ['mass', 'kg'], 'ṁ': ['mass flow: kilograms per second', 'kg/s'], 'V_j': ['jet speed', 'm/s'], 'V_0': ['flight speed (air arriving)', 'm/s'],
  'τ': ['tau: the time constant (or a torque)', 's'], 't': ['time', 's'], 'T': ['thrust (or temperature)', ''], 'W': ['weight', 'kN'], 'A': ['front mount load (or area)', ''], 'B': ['rear mount load', 'kN'], 'H': ['horizontal mount load', 'kN'], 'L': ['a length', 'm'], 'h': ['height of the thrust line below the mounts', 'm'], 'a': ['a distance (or speed of sound)', 'm'],
  'ζ': ['zeta: the damping ratio', ''], 'k': ['stiffness (or engine order)', ''], 'f_0': ['blade frequency at rest', 'Hz'], 'f_n': ['natural frequency', 'Hz'], 'ω_n': ['natural frequency in rad/s', 'rad/s'], 'M': ['magnification (or Mach number)', ''], 'S': ['spin-stiffening factor', ''], 'Ω': ['spin rate in turns per second', '1/s'],
  'η': ['eta: the typical life (scale)', 'flights'], 'p': ['a probability (or pressure)', ''], 'σ': ['sigma: a stress, or a spread', ''], 'σ_x': ['normal stress on the x face', 'MPa'], 'σ_y': ['normal stress on the y face', 'MPa'], 'σ_1': ['largest principal stress', 'MPa'], 'σ_2': ['smallest principal stress', 'MPa'], 'θ': ['theta: an angle', '°'], 'ρ': ['rho: density', 'kg/m³'], 'α': ['alpha: thermal diffusivity, or a step size', ''],
  'g': ['the miss we want to be zero', ''], 'g′': ['the slope of the miss', ''], 'D': ['fan diameter', 'm'], 'x': ['position (or a design variable)', ''], 'λ': ['lambda: an eigenvalue', ''], 'J': ['polar inertia (or the Jacobian)', 'kg·m²'], 'Q': ['torque (or a rotation matrix)', ''], 'P': ['power', 'W'], 'E': ["Young's modulus: stiffness of the material", 'Pa'], 'δ': ['delta: sag under its own weight', 'm'], 'ε': ['epsilon: machine precision, or strain', ''], 'b_n': ['how much of sine wave n is in the shape', '']
};
function symValue(key) {
  const id = S.route, g = k => SIM[k] && SIM[k].get();
  try {
    if (id === 'f1' || id === 'home') { const x = g('f1'); return { 'ω': fmt(x.w, 1) + ' rad/s', 'r': fmt(SIM.f1.params.r, 2) + ' m', 'v': fmt(x.v, 1) + ' m/s', 'N': fmt(SIM.f1.params.rpm) + ' rpm' }[key]; }
    if (id === 'f3') { const x = g('f3'); return { 'U': fmt(x.U, 1) + ' m/s', 'c': fmt(x.c) + ' m/s', 'w': fmt(x.w, 1) + ' m/s', 'β': fmt(x.beta, 1) + '°', 'r': fmt(SIM.f3.params.r, 2) + ' m' }[key]; }
    if (id === 'f5') { const x = g('f5'); return { 'T': fmt(x.T, 1) + ' kN', 'A': fmt(x.A, 1) + ' kN', 'B': fmt(x.B, 1) + ' kN', 'W': NUM.W1 + ' kN', 'H': fmt(x.H, 1) + ' kN', 'L': '2.5 m', 'h': '1.2 m', 'a': '1.0 m' }[key]; }
    if (id === 'f4') { const x = g('f4'); return { 'τ': fmt(SIM.f4.params.tau, 2) + ' s', 'N': fmt(x.N, 1) + '%', 't': fmt(SIM.f4.params.t, 2) + ' s' }[key]; }
    if (id === 'f6') { const x = g('f6'); return { 'ζ': fmtS(SIM.f6.params.z, 2), 'M': fmt(x.M, 2), 'f_0': fmt(SIM.f6.params.f0, 1) + ' Hz', 'r': fmt(SIM.f6.params.r, 2) }[key]; }
    if (id === 'f7') return { 'β': fmt(SIM.f7.params.beta, 1), 'η': fmt(SIM.f7.params.eta) + ' flights' }[key];
    if (id === 'f8') { const x = g('f8'); return { 'M': fmt(x.cur, 6), 'g': fmtS(x.g, 4) }[key]; }
    if (id === 'f11') { const x = g('f11'); return { 'σ_x': fmt(SIM.f11.params.sx, 1) + ' MPa', 'σ_y': fmt(SIM.f11.params.sy, 1) + ' MPa', 'τ': fmt(SIM.f11.params.t, 1) + ' MPa', 'θ': fmt(SIM.f11.params.th, 1) + '°', 'σ_1': fmt(x.s1, 1) + ' MPa', 'σ_2': fmt(x.s2, 1) + ' MPa' }[key]; }
    if (id === 'f12') { const x = g('f12'); return { 'L': fmt(SIM.f12.params.L, 1) + ' mm', 'α': (SIM.f12.params.mat === 'ni' ? '4' : '0.4') + ' mm²/s', 't': fmtS(x.time, 3) + ' s' }[key]; }
    if (id === 'f13') return { 'D': fmt(TD(SIM.f13.params.x), 2) + ' m' }[key];
  } catch (e) {}
  return null;
}
let popOwner = null;
function showPop(pop, anchor, html) {
  pop.innerHTML = html; pop.classList.add('on');
  const r = anchor.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
  let x = clamp(r.left + r.width / 2 - pw / 2, 8, innerWidth - pw - 8), y = r.top - ph - 8; if (y < 8) y = r.bottom + 8;
  pop.style.left = x + 'px'; pop.style.top = y + 'px';
}
function hidePops() { $('#symPop').classList.remove('on'); $('#glPop').classList.remove('on'); $$('.eq .v.on').forEach(b => b.classList.remove('on')); if (popOwner) { popOwner = null; safe('hl', () => STAGE.highlight(null)); } }
function bindPops(root) {
  root.addEventListener('click', e => {
    const v = e.target.closest('.eq .v');
    if (v) { e.stopPropagation(); const key = v.dataset.s; if (popOwner === v) { hidePops(); return; } hidePops(); popOwner = v; v.classList.add('on');
      const base = SYMNAME[key] || SYMNAME[key.split('_')[0]] || [key, ''];
      const val = symValue(key);
      showPop($('#symPop'), v, `<b>${esc(key.replace('_', ' '))}</b>${esc(base[0])}${val ? `<div class="val">now ${esc(val)}</div>` : base[1] ? `<div class="val">in ${esc(base[1])}</div>` : ''}`);
      safe('hl', () => STAGE.highlight(key)); return; }
    const gt = e.target.closest('.gt');
    if (gt) { e.stopPropagation(); const t = gt.dataset.g; const k = Object.keys(ALLGLOSS).find(x => x.toLowerCase() === t.toLowerCase()) || t; showPop($('#glPop'), gt, `<b>${esc(k)}</b>${esc(ALLGLOSS[k] || '')}`); return; }
  });
  root.addEventListener('focusin', e => { const gt = e.target.closest('.gt'); if (gt) { const t = gt.dataset.g; const k = Object.keys(ALLGLOSS).find(x => x.toLowerCase() === t.toLowerCase()) || t; showPop($('#glPop'), gt, `<b>${esc(k)}</b>${esc(ALLGLOSS[k] || '')}`); } });
  root.addEventListener('focusout', e => { if (e.target.closest('.gt')) $('#glPop').classList.remove('on'); });
}

/* ---------- colours for charts ---------- */
function palette(node) {
  const desk = !!(node && node.closest && node.closest('.desk,#sheet,.dwgwrap'));
  const cs = getComputedStyle(D_.documentElement);
  const v = n => cs.getPropertyValue(n).trim();
  if (!desk) return { ink: '#f4f1ea', ink2: '#f4f1eab8', ink3: '#f4f1ea80', line: '#f4f1ea29', cold: '#3f9cff', warm: '#ff9a3c', acc: '#ff4f00', accT: '#ff7a3d', bg: '#171b22', desk: false };
  return { ink: v('--s-ink'), ink2: v('--s-ink-2'), ink3: v('--s-ink-3'), line: v('--s-line'), cold: v('--d-cold'), warm: v('--d-warm'), acc: '#ff4f00', accT: v('--s-accent-text'), bg: v('--surface'), desk: true };
}

/* ---------- plot kit (§6.3) ---------- */
const tickFmt = v => { const r = +(+v).toPrecision(3); return Math.abs(r) >= 1e4 ? r.toLocaleString('en-US') : String(r).replace('-', '−'); };
const PLOTS = new Set();
const PLOTSTATS = { minFont: 14, labels: [] };
class Plot {
  constructor(host, o) {
    this.o = Object.assign({ h: 220, pad: [16, 18, 46, 58], xr: [0, 1], yr: [0, 1], xt: '', yt: '', xticks: null, yticks: null, fx: tickFmt, fy: tickFmt }, o);
    this.wrap = el('div', 'cv'); this.cv = el('canvas'); this.wrap.appendChild(this.cv); host.appendChild(this.wrap);
    this.alt = el('p', 'sr'); host.appendChild(this.alt);
    this.wrap.style.height = this.o.h + 'px'; this.drawFn = null; PLOTS.add(this);
    try { this.ro = new ResizeObserver(() => this.render()); this.ro.observe(this.wrap); } catch (e) {}
  }
  setH(h) { this.o.h = h; this.wrap.style.height = h + 'px'; this.render(); }
  get W() { return this.wrap.clientWidth || 300; }
  x(v) { const [a, b] = this.o.xr, [pt, pr, pb, pl] = this.o.pad; const t = this.o.xlog ? (Math.log10(v) - Math.log10(a)) / (Math.log10(b) - Math.log10(a)) : (v - a) / (b - a); return pl + t * (this.W - pl - pr); }
  y(v) { const [a, b] = this.o.yr, [pt, pr, pb, pl] = this.o.pad; const t = this.o.ylog ? (Math.log10(v) - Math.log10(a)) / (Math.log10(b) - Math.log10(a)) : (v - a) / (b - a); return this.o.h - pb - t * (this.o.h - pt - pb); }
  ix(px) { const [a, b] = this.o.xr, [pt, pr, pb, pl] = this.o.pad; const t = (px - pl) / (this.W - pl - pr); return this.o.xlog ? Math.pow(10, Math.log10(a) + t * (Math.log10(b) - Math.log10(a))) : a + t * (b - a); }
  iy(py) { const [a, b] = this.o.yr, [pt, pr, pb, pl] = this.o.pad; const t = (this.o.h - pb - py) / (this.o.h - pt - pb); return this.o.ylog ? Math.pow(10, Math.log10(a) + t * (Math.log10(b) - Math.log10(a))) : a + t * (b - a); }
  draw(fn) { this.drawFn = fn; this.render(); }
  render() {
    if (!this.wrap.isConnected) return;
    const W = this.W, H = this.o.h, dpr = Math.min(W_.devicePixelRatio || 1, 2), cv = this.cv;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    this.g = g; this.P = palette(this.wrap); this.boxes = []; this.obst = [];
    if (this.o.pre) safe('plot pre', () => this.o.pre(this));
    if (!this.o.noAxes) this.axes();
    if (this.drawFn) safe('plot', () => this.drawFn(this, g, this.P));
  }
  axes() {
    const g = this.g, P = this.P, o = this.o, [pt, pr, pb, pl] = o.pad, W = this.W, H = o.h;
    const ticks = (r, log, given) => given || (log ? (() => { const t = []; for (let e = Math.ceil(Math.log10(r[0]) - 1e-9); e <= Math.floor(Math.log10(r[1]) + 1e-9); e++) t.push(Math.pow(10, e)); return t; })() : (() => { const span = r[1] - r[0], st = Math.pow(10, Math.floor(Math.log10(span / 4))); const m = [1, 2, 2.5, 5, 10].find(k => span / (k * st) <= 5) * st; const t = []; for (let v = Math.ceil(r[0] / m - 1e-9) * m; v <= r[1] + 1e-9; v += m) t.push(+v.toFixed(10)); return t; })());
    g.font = '500 14px ' + getComputedStyle(D_.documentElement).getPropertyValue('--f-mono'); g.textBaseline = 'middle';
    g.strokeStyle = P.line; g.lineWidth = 1; g.fillStyle = P.ink2;
    const xt = ticks(o.xr, o.xlog, o.xticks), yt = ticks(o.yr, o.ylog, o.yticks);
    let lastR = -1e9;
    xt.forEach(v => { const X = this.x(v); g.beginPath(); g.moveTo(X, pt); g.lineTo(X, H - pb); g.stroke(); const s = o.fx(v); const w = g.measureText(s).width; g.textAlign = 'center'; if (X - w / 2 > lastR + 6 && X + w / 2 < W - 2) { g.fillText(s, X, H - pb + 14); lastR = X + w / 2; } });
    yt.forEach(v => { const Y = this.y(v); g.beginPath(); g.moveTo(pl, Y); g.lineTo(W - pr, Y); g.stroke(); g.textAlign = 'right'; g.fillText(o.fy(v), pl - 6, Y); });
    g.font = '500 14px ' + getComputedStyle(D_.documentElement).getPropertyValue('--f-ui'); g.fillStyle = P.ink2;
    if (o.xt) { g.textAlign = 'right'; g.fillText(o.xt, W - pr, H - 10); const w = g.measureText(o.xt).width; this.boxes.push([W - pr - w, H - 19, w, 18]); }
    if (o.yt) { g.textAlign = 'left'; const yy = pt - 4 < 10 ? 9 : pt - 6; g.fillText(o.yt, pl, yy); const w = g.measureText(o.yt).width; this.boxes.push([pl, yy - 9, w, 18]); }
  }
  path(pts, col, w = 2, dash) { const g = this.g; g.save(); if (!this.o.noClip) { const [pt, pr, pb, pl] = this.o.pad; g.beginPath(); g.rect(pl - 2, pt - 4, this.W - pl - pr + 4, this.o.h - pt - pb + 8); g.clip(); } g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; if (dash) g.setLineDash(dash); g.beginPath(); let started = false; pts.forEach(([a, b]) => { if (!isFinite(a) || !isFinite(b)) { started = false; return; } const X = this.x(a), Y = this.y(b); if (!started) { g.moveTo(X, Y); started = true; } else g.lineTo(X, Y); }); g.stroke(); g.restore(); }
  fn(f, a, b, col, w, dash, n = 160) { const pts = []; for (let k = 0; k <= n; k++) { const t = a + (b - a) * k / n, x = this.o.xlog ? Math.pow(10, Math.log10(a) + (Math.log10(b) - Math.log10(a)) * k / n) : t; pts.push([x, f(x)]); } this.path(pts, col, w, dash); }
  dot(a, b, col, r = 6) { const g = this.g; g.fillStyle = col; g.beginPath(); g.arc(this.x(a), this.y(b), r, 0, 2 * PI); g.fill(); }
  ring(a, b, col, r = 7) { const g = this.g; g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(this.x(a), this.y(b), r, 0, 2 * PI); g.stroke(); }
  avoid(x, y, w, h) { this.obst.push([x, y, w, h]); }
  avoidLine(x0, y0, x1, y1) { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 14)); for (let k = 0; k <= n; k++) { const X = x0 + (x1 - x0) * k / n, Y = y0 + (y1 - y0) * k / n; this.obst.push([X - 4, Y - 4, 8, 8]); } }
  label(text, X, Y, col, align = 'left', opts = {}) {
    const g = this.g; g.font = `${opts.w || 500} 14px ` + getComputedStyle(D_.documentElement).getPropertyValue(opts.mono ? '--f-mono' : '--f-ui');
    const w = g.measureText(text).width, h = 18; let x0 = align === 'center' ? X - w / 2 : align === 'right' ? X - w : X; let y0 = Y - h / 2;
    x0 = clamp(x0, 2, this.W - w - 2); y0 = clamp(y0, 0, this.o.h - h);
    { const all = this.boxes.concat(this.obst), hitAt = (xx, yy) => all.find(b => xx < b[0] + b[2] + 2 && xx + w + 2 > b[0] && yy < b[1] + b[3] && yy + h > b[1]);
      const walk = (up, xx) => { let yy = y0; for (let k = 0; k < 14; k++) { const hit = hitAt(xx, yy); if (!hit) return yy; yy = up ? hit[1] - h - 1 : hit[1] + hit[3] + 1; if (yy < 0 || yy > this.o.h - h) return null; } return null; };
      let y1 = walk(!!opts.up, x0); if (y1 == null) y1 = walk(!opts.up, x0);
      if (y1 == null) { for (const dx of [-w / 2, w / 2, -w, w]) { const xx = clamp(x0 + dx, 2, this.W - w - 2); const yy = walk(!!opts.up, xx); if (yy != null) { x0 = xx; y1 = yy; break; } } }
      if (y1 != null) y0 = y1; }
    this.boxes.push([x0, y0, w, h]);
    if (opts.bg) { g.fillStyle = opts.bg; g.fillRect(x0 - 4, y0, w + 8, h); }
    g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, x0, y0 + h / 2);
  }
  setAlt(t) { this.alt.textContent = t; }
}

/* ---------- controls ---------- */
function slider(host, o) {
  /* o: {label, min, max, step, value, fmt(v)->html, log, onInput(v), id} */
  const w = el('div', 'sl'); const id = 'sl' + Math.random().toString(36).slice(2, 8);
  const toPos = v => o.log ? Math.log(v / o.min) / Math.log(o.max / o.min) * 1000 : v, fromPos = p => o.log ? o.min * Math.pow(o.max / o.min, p / 1000) : p;
  w.innerHTML = `<label for="${id}">${o.html || esc(o.label)}</label><output for="${id}"></output><input id="${id}" type="range" min="${o.log ? 0 : o.min}" max="${o.log ? 1000 : o.max}" step="${o.log ? 1 : o.step}">`;
  const inp = $('input', w), out = $('output', w);
  const paint = v => { out.innerHTML = o.fmt ? o.fmt(v) : fmtS(v); inp.style.setProperty('--p', ((toPos(v) - inp.min) / (inp.max - inp.min) * 100) + '%'); inp.setAttribute('aria-valuetext', out.textContent); };
  inp.value = toPos(o.value); paint(o.value);
  inp.addEventListener('input', () => { const v = fromPos(+inp.value); paint(v); o.onInput && o.onInput(v); });
  inp.addEventListener('pointerdown', () => phoneFocus(inp));
  host.appendChild(w);
  return { el: w, input: inp, set(v, silent) { inp.value = toPos(v); paint(v); if (!silent && o.onInput) o.onInput(v); }, get: () => fromPos(+inp.value) };
}
const U_ = (v, u) => `${v}<small>${u}</small>`;
function segChips(host, items, cur, on, cls = 'cps') {
  const w = el('div', cls); w.setAttribute('role', 'group');
  items.forEach(([k, lab]) => { const b = el('button', 'cp', esc(lab)); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-pressed', String(k === cur)); b.addEventListener('click', () => { $$('button', w).forEach(x => x.setAttribute('aria-pressed', String(x === b))); on(k); }); w.appendChild(b); });
  host.appendChild(w); return { el: w, set(k) { $$('button', w).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.k === k))); } };
}
function toggle(host, label, on, cb) { const b = el('button', 'tg', `<i></i><span>${esc(label)}</span>`); b.type = 'button'; b.setAttribute('aria-pressed', String(!!on)); b.addEventListener('click', () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); cb(v); }); host.appendChild(b); return b; }
function btn(host, label, icon, cb, cls = 'btn-o') { const b = el('button', cls, (icon ? ico(icon) : '') + `<span>${esc(label)}</span>`); b.type = 'button'; b.addEventListener('click', cb); host.appendChild(b); return b; }
function readouts(host, items) { const w = el('div', 'ros'); items.forEach(([k, lab, big]) => { const r = el('div', 'ro' + (big ? ' big' : ''), `<b data-k="${k}">–</b><span>${esc(lab)}</span>`); w.appendChild(r); }); host.appendChild(w); return { el: w, set(k, html) { const b = $(`b[data-k="${k}"]`, w); if (b) b.innerHTML = html; } }; }
/* a focusable handle over a canvas: o = {pos()->[x,y] px, drag(x,y), key(dx,dy), label} */
function handle(plot, o) {
  const h = el('div', 'hd'); h.tabIndex = 0; h.setAttribute('role', 'slider'); h.setAttribute('aria-label', o.label || 'Handle'); plot.wrap.appendChild(h);
  const place = () => { const p = o.pos(); if (!p) { h.style.display = 'none'; return; } h.style.display = ''; h.style.left = p[0] + 'px'; h.style.top = p[1] + 'px'; if (o.valtext) h.setAttribute('aria-valuetext', o.valtext()); };
  let drag = false;
  h.addEventListener('pointerdown', e => { drag = true; h.setPointerCapture(e.pointerId); plot.cv.classList.add('drag'); e.preventDefault(); phoneFocus(h); });
  h.addEventListener('pointermove', e => { if (!drag) return; const r = plot.wrap.getBoundingClientRect(); o.drag(e.clientX - r.left, e.clientY - r.top); place(); });
  const end = () => { drag = false; plot.cv.classList.remove('drag'); o.end && o.end(); };
  h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  h.addEventListener('keydown', e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (m) { e.preventDefault(); e.stopPropagation(); o.key(m[0] * (e.shiftKey ? 5 : 1), m[1] * (e.shiftKey ? 5 : 1)); place(); } });
  return { el: h, place };
}
/* copy to clipboard with fallback (§6.8) */
function copyText(text, b) {
  const done = () => { if (b) { const s = $('span', b) || b; const old = s.textContent; s.textContent = 'Copied'; setTimeout(() => { s.textContent = old; }, 2000); } };
  try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, () => { fallbackCopy(text); done(); }); return; } } catch (e) {}
  fallbackCopy(text); done();
}
function fallbackCopy(text) { try { const t = el('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; D_.body.appendChild(t); t.select(); D_.execCommand('copy'); t.remove(); } catch (e) {} }

/* ---------- code blocks with scrubbable numbers (§6.8, §7 f9) ---------- */
const PYKW = /\b(import|from|as|def|return|if|else|elif|for|in|while|print|range|raise|True|False|None|lambda|and|or|not)\b/;
function pyHL(line) {
  let out = '', rest = line;
  const ci = (() => { let q = null; for (let i = 0; i < rest.length; i++) { const ch = rest[i]; if (q) { if (ch === q) q = null; } else if (ch === '"' || ch === "'") q = ch; else if (ch === '#') return i; } return -1; })();
  let code = ci >= 0 ? rest.slice(0, ci) : rest, cm = ci >= 0 ? rest.slice(ci) : '';
  const re = /("[^"]*"|'[^']*'|\b\d+\.?\d*(?:e-?\d+)?\b|\b[A-Za-z_]+\b|‹[^›]+›|[^"'\w‹]+)/g; let m;
  while ((m = re.exec(code))) { const t = m[0]; if (t[0] === '‹') out += t; else if (/^["']/.test(t)) out += `<span class="st">${esc(t)}</span>`; else if (/^\d/.test(t)) out += `<span class="nu">${esc(t)}</span>`; else if (PYKW.test(t) && /^[A-Za-z]+$/.test(t)) out += `<span class="kw">${esc(t)}</span>`; else out += esc(t); }
  if (cm) out += `<span class="cm">${esc(cm)}</span>`;
  return out;
}
/* cell = {title, code, scr:{name:[def,min,max,step,dec]}, out(params)->text, choices, plot, note, file} */
function codeBlock(host, cell, o = {}) {
  const p = {}; Object.entries(cell.scr || {}).forEach(([k, v]) => { p[k] = (o.params && o.params[k] != null) ? o.params[k] : v[0]; });
  const box = el('div', 'code');
  const lines = cell.code.split('\n');
  const head = el('div', 'ch', `<span>${esc(cell.title || 'Python')}</span><span class="sp"></span>`); box.appendChild(head);
  if (cell.out || cell.plot) btn(head, 'Run', 'play', () => { run(true); });
  const cpy = btn(head, 'Copy', 'copy', () => copyText(plainCode(), cpy));
  const pre = el('pre'); box.appendChild(pre);
  const plainCode = () => cell.code.replace(/‹(\w+|\?)›/g, (_, k) => k === '?' ? (cell.choices ? cell.choices[Math.max(0, p.choice || 0)] : '?') : fmtScr(k));
  const fmtScr = k => { const d = cell.scr[k]; return (+p[k]).toFixed(d[4] || 0); };
  pre.innerHTML = lines.map((ln, i) => (lines.length > 8 ? `<span class="ln">${i + 1}</span>` : '') + pyHL(ln)).join('\n').replace(/‹(\w+|\?)›/g, (_, k) => k === '?' ? `<select aria-label="Fill the blank">${cell.choices.map((c, j) => `<option value="${j}">${esc(c)}</option>`).join('')}</select>` : `<span class="scrub" tabindex="0" role="slider" aria-label="${k}" data-k="${k}">${fmtScr(k)}</span>`);
  const out = el('div', 'out'); if (cell.out || cell.choices) box.appendChild(out);
  let plotHost = null; if (cell.plot) { plotHost = el('div', ''); plotHost.style.padding = '6px 8px 8px'; box.appendChild(plotHost); }
  if (cell.note) box.appendChild(el('p', 'cdesc', tx(cell.note)));
  if (cell.file || o.file) box.appendChild(el('div', 'alsoin', `Also in <code>exercises/${esc(cell.file || o.file)}</code>`));
  else if (o.cellNo) box.appendChild(el('div', 'alsoin', `Also in <code>exercises/F01_units_and_isa.ipynb</code>`));
  let plot = null;
  const run = (fade) => {
    if (cell.out) { out.textContent = cell.out(p); if (fade) { out.classList.remove('fade'); void out.offsetWidth; out.classList.add('fade'); } }
    if (cell.plot) { plot = plot || new Plot(plotHost, PLOTSPEC[cell.plot]); PLOTDRAW[cell.plot](plot, p); }
    o.onRun && o.onRun(p);
  };
  $$('.scrub', pre).forEach(sp => {
    const k = sp.dataset.k, d = cell.scr[k];
    const setV = v => { v = clamp(Math.round(v / d[3]) * d[3], d[1], d[2]); p[k] = +v.toFixed(6); sp.textContent = fmtScr(k); sp.setAttribute('aria-valuenow', p[k]); run(); };
    let x0 = null, v0 = 0, moved = false;
    sp.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; x0 = e.clientX; v0 = p[k]; moved = false; sp.setPointerCapture(e.pointerId); e.preventDefault(); });
    sp.addEventListener('pointermove', e => { if (x0 == null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 2) moved = true; setV(v0 + dx * (d[2] - d[1]) / 300); });
    sp.addEventListener('pointerup', () => { x0 = null; });
    sp.addEventListener('click', e => { if (moved) return; stepperPop(sp, d, p[k], setV); });
    sp.addEventListener('keydown', e => { const m = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (m) { e.preventDefault(); e.stopPropagation(); setV(p[k] + m * d[3] * (e.shiftKey ? 10 : 1)); } if (e.key === 'Escape') sp.blur(); });
  });
  const sel = $('select', pre); if (sel) { sel.value = String(o.params && o.params.choice >= 0 ? o.params.choice : 0); p.choice = -1; sel.selectedIndex = -1; sel.addEventListener('change', () => { p.choice = +sel.value; run(true); }); }
  host.appendChild(box);
  run();
  return { el: box, p, run, set(k, v) { p[k] = v; const sp = $(`.scrub[data-k="${k}"]`, pre); if (sp) sp.textContent = fmtScr(k); if (k === 'choice' && sel) sel.value = String(v); run(); } };
}
/* touch stepper for scrubbable numbers (§6.13) */
function stepperPop(anchor, d, v, setV) {
  const pop = $('#symPop');
  pop.innerHTML = `<div style="display:flex;align-items:center;gap:8px"><button class="ib" type="button" data-m="-1" aria-label="Less">−</button><b style="font:500 16px var(--f-mono);min-width:72px;text-align:center" class="sv"></b><button class="ib" type="button" data-m="1" aria-label="More">+</button></div><input type="range" min="${d[1]}" max="${d[2]}" step="${d[3]}" aria-label="Value">`;
  pop.classList.add('on'); popOwner = anchor;
  const r = anchor.getBoundingClientRect(); pop.style.left = clamp(r.left - 40, 8, innerWidth - 240) + 'px'; pop.style.top = (r.bottom + 6) + 'px';
  const sv = $('.sv', pop), rg = $('input', pop); let cur = v;
  const upd = nv => { cur = clamp(nv, d[1], d[2]); setV(cur); cur = parseFloat(anchor.textContent); sv.textContent = anchor.textContent; rg.value = cur; };
  sv.textContent = anchor.textContent; rg.value = v;
  $$('button', pop).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); upd(cur + (+b.dataset.m) * d[3]); }));
  rg.addEventListener('input', e => { e.stopPropagation(); upd(+rg.value); });
  pop.addEventListener('click', e => e.stopPropagation(), { once: false });
}
const PLOTSPEC = {
  rho: { h: 200, xr: [0, 1.05], yr: [0, 15], xt: 'density compared with sea level', yt: 'altitude (km)', pad: [24, 16, 44, 48] },
  mach: { h: 200, xr: [0, 2], yr: [0, 15], xt: 'fan tip Mach number at 2,600 rpm', yt: 'altitude (km)', pad: [24, 16, 44, 48] },
  ftcs: { h: 180, xr: [0, 100], yr: [0, 700], xt: 'position across the disc (mm)', yt: 'temperature (°C)', pad: [24, 16, 44, 56] }
};
const hs = () => { const a = []; for (let k = 0; k <= 150; k++) a.push(k * 100); return a; };
const PLOTDRAW = {
  rho: (P) => P.draw((pl, g, c) => { pl.path(hs().map(h => [isa(h).rho / 1.225, h / 1000]), c.cold, 2); pl.label('ρ/ρ₀', pl.x(.2), pl.y(14), c.cold); pl.setAlt('Density falls from 1.0 at sea level to 0.158 at 15 km.'); })
};
PLOTDRAW.mach = (P, p) => {
  const ch = p.choice;
  const aOf = T => ch === 0 ? Math.sqrt(1.4 * 287.05 * T) : ch === 1 ? 1.4 * 287.05 * T : Math.sqrt(1.4 * 287.05) * T;
  const pts = ch >= 0 ? hs().map(h => [VTIP / aOf(isa(h).T), h / 1000]) : [];
  P.o.xr = ch === 0 ? [1, 1.5] : ch > 0 ? [0, Math.max(...pts.map(q => q[0])) * 1.25] : [1, 1.5];
  P.o.fx = v => v < .01 ? v.toExponential(0) : fmtS(v, 2);
  P.draw((pl, g, c) => {
    if (ch < 0) { pl.label('Choose a line for the blank to plot it.', pl.W / 2, pl.o.h / 2, c.ink2, 'center'); return; }
    pl.path(pts, ch === 0 ? c.acc : c.warm, 2);
    pl.label(`Mach ${pts[0][0].toFixed(ch === 0 ? 2 : 4)} at sea level`, pl.x(pts[0][0]) + 8, pl.y(.6), c.ink);
    pl.setAlt(`Tip Mach ${pts[0][0].toFixed(2)} at sea level, ${pts[110][0].toFixed(2)} at 11 km.`);
  });
};
PLOTDRAW.ftcs = (P, p) => {
  const r = ftcs(p.r), T = Array.from(r.T);
  const bad = !T.every(v => isFinite(v) && v > -100 && v < 1000);
  P.o.yr = bad ? [-1500, 2100] : [0, 700];
  P.draw((pl, g, c) => {
    pl.path(T.map((v, i) => [i * 2, clamp(v, -1500, 2100)]), bad ? c.warm : c.ink, 2);
    pl.label(bad ? 'saw-tooth: unstable' : 'smooth: stable', pl.x(50), pl.y(bad ? 1900 : 650), bad ? c.warm : c.ink2, 'center');
    pl.setAlt(bad ? 'The profile has become a growing saw-tooth: unstable.' : `Smooth profile; centre ${Math.round(r.centre)} °C.`);
  });
};
