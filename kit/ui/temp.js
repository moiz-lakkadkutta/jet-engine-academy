/* ============================================================================
   Jet Engine Academy kit · ui/temp.js  (JetTemp)
   The one temperature colour scale for every page, 2D and 3D. No page keeps its own ramp.

   Seven anchors in kelvin (owner decision g2b: the top anchor is 1,873 K, take-off T4, so the
   knowledge tree's take-off tour keeps its colours). Colours are interpolated piecewise-linearly
   in sRGB between anchors and clamp outside 220–1,873 K:

     i  K      °C     fill      meaning
     0  220    −53    #2f6fd0   ISA ambient at 11 km (cruise outside air)
     1  288     15    #3f9cff   ISA sea level, inlet on the runway
     2  600    327    #8fd0ff   mid-HPC; cruise T3 region
     3  900    627    #ffd9a0   take-off T3 (HPC exit) and turbine exit
     4  1400  1127    #ff7a2e   cruise T4/T41
     5  1650  1377    #ffc457   HPT rotor inlet region (T41)
     6  1873  1600    #fff1d6   take-off T4: white-hot

   The accent #ff4f00 is NOT in this scale: it means "selected" and nothing else (owner decision
   d8a). Above 1,400 K the scale runs orange → yellow → white like a hot body.

   The same values are the CSS tokens --temp-0..6 (fills, for the dark stage and charts) and
   --s-temp-0..6 (text on sheets; WCAG AA on every sheet colour, flipped by theme) in
   kit/ui/tokens.css. kit/ui/test/temp.test.js checks that both files agree.

   API (window.JetTemp in the browser, module.exports in node):
     css(T)            '#rrggbb' fill colour for T kelvin (sRGB)
     rgb(T)            [r,g,b] sRGB 0..1
     color(T, target?) linear-light {r,g,b} 0..1 for three.js r147 (renderer.outputEncoding =
                       sRGBEncoding). With a target that has setRGB (a THREE.Color), sets and
                       returns it: mat.color = JetTemp.color(T, new THREE.Color()).
     text(T, theme)    '#rrggbb' text colour on a sheet; theme 'light' | 'dark'
                       (default: what JetTheme shows now, else 'light'). Always ≥ 4.5:1.
     gradient(min, max, dir='to right')  CSS linear-gradient for a bar spanning min..max kelvin
     glsl(name='jetTemp')                GLSL function vec3 name(float K) returning linear RGB
     cssVars()         the :root block of --temp-* tokens (as in tokens.css)
     K2C(T), fmt(T, unit='K')            unit helpers; fmt gives '1873 K' or '1600 °C'
     legendModel(opts) the legend as plain data (bar gradient, ticks at exact positions)
     legend(el, opts)  renders the shared legend into el (DOM, textContent only)
       opts: { min=220, max=1873, unit='K'|'C', label='Temperature', ticks=[K...] }
   ============================================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetTemp = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const ANCHORS = Object.freeze([
    { K: 220,  fill: '#2f6fd0', light: '#2c67c2', dark: '#6192db', name: 'ISA ambient at 11 km (cruise outside air)' },
    { K: 288,  fill: '#3f9cff', light: '#0066d2', dark: '#3f9cff', name: 'ISA sea level (inlet on the runway)' },
    { K: 600,  fill: '#8fd0ff', light: '#006bb9', dark: '#8fd0ff', name: 'mid-HPC; cruise T3 region' },
    { K: 900,  fill: '#ffd9a0', light: '#985b00', dark: '#ffd9a0', name: 'take-off T3 (HPC exit) and turbine exit' },
    { K: 1400, fill: '#ff7a2e', light: '#b74300', dark: '#ff7a2e', name: 'cruise T4/T41' },
    { K: 1650, fill: '#ffc457', light: '#925e00', dark: '#ffc457', name: 'HPT rotor inlet region (T41)' },
    { K: 1873, fill: '#fff1d6', light: '#905f00', dark: '#fff1d6', name: 'take-off T4 (combustor exit): white-hot' }
  ].map(Object.freeze));
  const ACCENT = '#ff4f00';
  /* sheet backgrounds the text variants are checked against (tokens.css --sheet, --surface, --tile) */
  const SHEETS = Object.freeze({ light: ['#f7f5f0', '#ffffff', '#efebe3'], dark: ['#14171c', '#1c2027', '#242932', '#0c0f14'] });
  const AA = 4.5;

  const hex2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const toHex = c => '#' + c.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
  const toLin = c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const luminance = h => { const [r, g, b] = hex2(h).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (a, b) => { const x = luminance(a) + 0.05, y = luminance(b) + 0.05; return Math.max(x, y) / Math.min(x, y); };

  const FILL = ANCHORS.map(a => hex2(a.fill));
  const TEXT = { light: ANCHORS.map(a => hex2(a.light)), dark: ANCHORS.map(a => hex2(a.dark)) };
  const MIN = ANCHORS[0].K, MAX = ANCHORS[ANCHORS.length - 1].K;

  function lerp(stops, T) {
    T = Number(T);
    if (!(T > MIN)) return stops[0].slice();            /* also NaN → coldest, never throws */
    if (T >= MAX) return stops[stops.length - 1].slice();
    let i = 0;
    while (T > ANCHORS[i + 1].K) i++;
    const f = (T - ANCHORS[i].K) / (ANCHORS[i + 1].K - ANCHORS[i].K);
    return stops[i].map((v, j) => v + (stops[i + 1][j] - v) * f);
  }
  const rgb = T => lerp(FILL, T);
  const css = T => toHex(rgb(T));
  function color(T, target) {
    /* round through the 8-bit hex first so 3D and 2D show the same colour */
    const [r, g, b] = hex2(css(T)).map(toLin);
    if (target && typeof target.setRGB === 'function') return target.setRGB(r, g, b);
    return { r, g, b };
  }

  function currentTheme() {
    const g = typeof globalThis !== 'undefined' ? globalThis : {};
    try { if (g.JetTheme) return g.JetTheme.current(); } catch (e) {}
    return 'light';
  }
  /* RGB <-> HSL, for nudging an interpolated text colour that dips under AA */
  function hsl([r, g, b]) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return [0, 0, l];
    const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    const h = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6;
    return [h, s, l];
  }
  function fromHsl([h, s, l]) {
    if (!s) return [l, l, l];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = t => { t = t < 0 ? t + 1 : t > 1 ? t - 1 : t; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
  }
  function text(T, theme) {
    theme = theme === 'dark' || theme === 'light' ? theme : currentTheme();
    const bg = SHEETS[theme];
    const worst = h => Math.min(...bg.map(b => contrast(h, b)));
    let c = toHex(lerp(TEXT[theme], T));
    if (worst(c) >= AA) return c;
    /* interpolating two AA colours can dip just under AA mid-segment: move lightness away from the sheet */
    const [h, s, l0] = hsl(hex2(c)), step = theme === 'light' ? -0.005 : 0.005;
    for (let l = l0; l >= 0 && l <= 1; l += step) { c = toHex(fromHsl([h, s, l])); if (worst(c) >= AA) return c; }
    return theme === 'light' ? '#000000' : '#ffffff';
  }

  function gradient(min = MIN, max = MAX, dir = 'to right') {
    const span = max - min || 1, pct = K => +((K - min) / span * 100).toFixed(3) + '%';
    const stops = [css(min) + ' 0%'];
    ANCHORS.forEach(a => { if (a.K > min && a.K < max) stops.push(a.fill + ' ' + pct(a.K)); });
    stops.push(css(max) + ' 100%');
    return 'linear-gradient(' + dir + ',' + stops.join(',') + ')';
  }

  function glsl(name = 'jetTemp') {
    /* mixes in sRGB like css(), then converts to linear light, so 3D matches 2D */
    const v = h => 'vec3(' + hex2(h).map(x => x.toFixed(5)).join(',') + ')';
    let s = 'vec3 ' + name + '(float K){\n  /* JetTemp anchors (kit/ui/temp.js); returns linear RGB */\n  vec3 c;\n';
    s += '  if(K<=' + MIN.toFixed(1) + ') c=' + v(ANCHORS[0].fill) + ';\n';
    for (let i = 0; i < ANCHORS.length - 1; i++) {
      const a = ANCHORS[i], b = ANCHORS[i + 1];
      s += '  else if(K<=' + b.K.toFixed(1) + ') c=mix(' + v(a.fill) + ',' + v(b.fill) + ',(K-' + a.K.toFixed(1) + ')/' + (b.K - a.K).toFixed(1) + ');\n';
    }
    s += '  else c=' + v(ANCHORS[ANCHORS.length - 1].fill) + ';\n';
    return s + '  return mix(c/12.92,pow((c+0.055)/1.055,vec3(2.4)),step(0.04045,c));\n}\n';
  }

  function cssVars() {
    const L = [':root{'];
    ANCHORS.forEach((a, i) => L.push('  --temp-' + i + ':' + a.fill + ';'));
    ANCHORS.forEach((a, i) => L.push('  --s-temp-' + i + ':' + a.light + ';'));
    L.push('}');
    return L.join('\n');
  }

  const K2C = T => T - 273.15;
  const C2K = C => C + 273.15;
  function fmt(T, unit = 'K') {
    return unit === 'C' ? Math.round(K2C(T)) + ' °C' : Math.round(T) + ' K';
  }

  function legendModel(opts = {}) {
    let min = Number.isFinite(+opts.min) ? +opts.min : MIN, max = Number.isFinite(+opts.max) ? +opts.max : MAX;
    if (max < min) [min, max] = [max, min];
    if (max === min) max = min + 1;
    const unit = opts.unit === 'C' ? 'C' : 'K', other = unit === 'C' ? 'K' : 'C';
    const span = max - min;
    let ks;
    if (Array.isArray(opts.ticks) && opts.ticks.length) ks = opts.ticks.map(Number).filter(k => Number.isFinite(k) && k >= min && k <= max);
    else {
      /* default: both ends, plus the anchors inside the range that are not crowded (≥ 12% of the bar apart) */
      ks = [min, max];
      ANCHORS.forEach(a => { if (a.K > min && a.K < max && ks.every(k => Math.abs(k - a.K) >= 0.12 * span)) ks.push(a.K); });
    }
    ks = [...new Set(ks)].sort((a, b) => a - b);
    const ticks = ks.map(K => ({ K, pos: (K - min) / span, color: css(K), primary: fmt(K, unit), secondary: fmt(K, other) }));
    const label = String(opts.label || 'Temperature');
    const unitLabel = unit === 'C' ? '°C' : 'K';
    return {
      min, max, unit, label, unitLabel,
      caption: label + ' (' + unitLabel + ')',
      gradient: gradient(min, max),
      aria: label + ' colour scale, ' + fmt(min, unit) + ' (' + fmt(min, other) + ') to ' + fmt(max, unit) + ' (' + fmt(max, other) + ')',
      ticks
    };
  }

  /* The shared legend. Styled with kit tokens only, so it follows the sheet theme. */
  function legend(el, opts = {}) {
    const m = legendModel(opts), d = el.ownerDocument || (typeof document !== 'undefined' ? document : null);
    const mk = (tag, style, txt) => { const n = d.createElement(tag); if (style) n.setAttribute('style', style); if (txt != null) n.textContent = txt; return n; };
    while (el.firstChild) el.removeChild(el.firstChild);
    const fig = mk('figure', 'margin:0;font:var(--fs-min,14px)/1.3 var(--f-ui);color:var(--s-ink-2)');
    fig.className = 'jet-temp-legend';
    fig.setAttribute('role', 'img');
    fig.setAttribute('aria-label', m.aria);
    fig.appendChild(mk('figcaption', 'margin:0 0 var(--sp-1,4px);color:var(--s-ink)', m.caption));
    const bar = mk('div', 'height:12px;border-radius:var(--r-pill,999px);border:1px solid var(--s-line);background:' + m.gradient);
    bar.className = 'jet-temp-legend-bar';
    fig.appendChild(bar);
    const row = mk('div', 'position:relative;height:40px;margin-top:var(--sp-1,4px);font-family:var(--f-mono);font-variant-numeric:tabular-nums');
    m.ticks.forEach((t, i) => {
      const edge = i === 0 ? 'left:0' : i === m.ticks.length - 1 ? 'right:0;text-align:right' : 'left:' + (t.pos * 100).toFixed(3) + '%;transform:translateX(-50%);text-align:center';
      const tk = mk('div', 'position:absolute;top:0;white-space:nowrap;' + edge);
      tk.className = 'jet-temp-legend-tick';
      tk.dataset && (tk.dataset.k = String(t.K));
      tk.appendChild(mk('div', 'color:var(--s-ink)', t.primary));
      tk.appendChild(mk('div', 'color:var(--s-ink-3)', t.secondary));
      row.appendChild(tk);
    });
    fig.appendChild(row);
    el.appendChild(fig);
    return m;
  }

  return Object.freeze({
    ANCHORS, ACCENT, SHEETS, MIN, MAX,
    css, rgb, color, text, gradient, glsl, cssVars,
    K2C, C2K, fmt, legendModel, legend,
    /* exposed for tests and tools */
    util: Object.freeze({ hex2, toHex, toLin, luminance, contrast })
  });
});
