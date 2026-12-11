/* ================================================================
   BENCHES (1 to 6) and the BENCH KIT v2.
   A bench is a stage and a control strip, not a form:
   F.stage (sticky: tabs, the one primary chart, HUD, feedback),
   F.first (one goal line), F.body (controls), F.more (closed extras).
   Factory(frame, stop) -> { tick(dt), world(w), destroy(), depth(d) }
   ================================================================ */
const MODEL_NOTE = 'A simplified model tuned to behave like a 737/A320-size engine. Real engine models have hundreds of terms; this one has the handful that matter here.';
const BENCHES = {};
const HELP = {};
function h(tag, attrs, html) { const e = D_.createElement(tag); if (attrs) Object.keys(attrs).forEach(k => { if (k === 'cls') e.className = attrs[k]; else if (k === 'style') e.style.cssText = attrs[k]; else e.setAttribute(k, attrs[k]); }); if (html != null) e.innerHTML = html; return e; }
function mkSlider(label, min, max, step, val, fmtv, on, o) {
  o = o || {}; const id = 'sl' + Math.random().toString(36).slice(2, 8);
  const w = h('div', { cls: 'sld' }, `<label for="${id}">${esc(label)}</label><input class="rg" type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output for="${id}"></output>`);
  const inp = $('input', w), out = $('output', w);
  const upd = () => { const v = +inp.value; out.textContent = fmtv(v); inp.setAttribute('aria-valuetext', o.say ? o.say(v) : fmtv(v)); inp.style.setProperty('--pc', (100 * (v - min) / (max - min)) + '%'); };
  inp.addEventListener('input', () => { upd(); on && on(+inp.value); });
  inp.addEventListener('keydown', e => { if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); const st = (max - min) / 10; inp.value = clamp(+inp.value + (e.key === 'PageUp' ? st : -st), min, max); upd(); on && on(+inp.value); } });
  upd();
  return { el: w, inp, get: () => +inp.value, set(v, fire) { inp.value = v; upd(); if (fire) on && on(+inp.value); } };
}
function mkSeg(opts, val, on, label, cls) {
  const w = h('div', { cls: 'seg' + (cls ? ' ' + cls : ''), role: 'group', 'aria-label': label || '' });
  opts.forEach(([v, t]) => { const b = h('button', { type: 'button', 'aria-pressed': String(v === val), 'data-v': v }, t); b.addEventListener('click', () => { if (b.disabled) return; set(v); on && on(v); }); w.appendChild(b); });
  const set = v => { val = v; $$('button', w).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))); };
  return { el: w, set, get: () => val, btn: v => $(`button[data-v="${v}"]`, w) };
}
function mkToggle(label, on, cb, words) {
  words = words || ['Off', 'On'];
  const b = h('button', { type: 'button', cls: 'tg', 'aria-pressed': String(!!on) }, `<span>${esc(label)}</span><span class="sw" aria-hidden="true"></span><span class="sw2">${on ? words[1] : words[0]}</span>`);
  const set = v => { on = !!v; b.setAttribute('aria-pressed', String(on)); $('.sw2', b).textContent = on ? words[1] : words[0]; };
  b.addEventListener('click', () => { set(!on); cb && cb(on); });
  return { el: b, set, get: () => on };
}
function mkBtn(label, cb, cls) { const b = h('button', { type: 'button', cls: 'bbtn' + (cls ? ' ' + cls : '') }, label); b.addEventListener('click', cb); return b; }
function mkKV(items) { const w = h('div', { cls: 'kv' }); const m = {}; items.forEach(([k, lab, cl]) => { const d = h('div', null, `<span class="k">${esc(lab)}</span><span class="v ${cl || ''}" data-k="${k}">---</span>`); w.appendChild(d); m[k] = $('.v', d); }); return { el: w, set(k, v, cl) { if (!m[k]) return; if (m[k].textContent !== v) m[k].textContent = v; if (cl != null) m[k].className = 'v ' + cl; m[k].classList.toggle('long', String(v).length > 11); } }; }
function mkPredict(q, opts, right, why, onAns) {
  const w = h('div', { cls: 'predict' }, `<p class="pq">Predict first: ${esc(q)}</p><div class="po"></div><p class="pr" aria-live="polite"></p>`);
  opts.forEach((o, i) => { const b = mkBtn(esc(o), () => { $$('.po .bbtn', w).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('.pr', w).innerHTML = (i === right ? '<b>Good call.</b> ' : '<b>Hold that thought.</b> ') + esc(why); w.classList.add('done'); onAns && onAns(i === right); }); $('.po', w).appendChild(b); });
  return w;
}
function mkTabs(names, on) {
  const w = h('div', { cls: 'tabs', role: 'tablist' });
  names.forEach((n, i) => { const b = h('button', { role: 'tab', 'aria-selected': String(i === 0), type: 'button' }, esc(n)); b.addEventListener('click', () => { $$('button', w).forEach(x => x.setAttribute('aria-selected', String(x === b))); on(i); }); w.appendChild(b); });
  return w;
}
/* kit CSS: injected once (B owns bk-*; A owns style.css) */
const BK_CSS = `
.bench.bk{padding-top:0;overflow-anchor:none}
.bench.bk .bb *,.bench.bk .bk-more *,.bench.bk .bk-first{scroll-margin-top:calc(var(--bk-sh, 0px) + 8px)}
.bk-stage{position:sticky;top:0;z-index:3;background:var(--stage);display:flex;flex-direction:column;gap:5px;margin:0 -16px;padding:4px 16px 8px;border-radius:16px 16px 0 0;max-height:calc(var(--bench-vh, var(--bk-vh, 400)) * var(--bk-f, .56) * 1px);overflow:hidden;box-shadow:0 1px 0 var(--line),0 10px 14px -12px #000c;--bk-lines:3}
.phone .bk-stage{margin:0 -12px;padding:2px 12px 6px;--bk-f:.72;--bk-lines:2}
.pane .bk-stage{--bk-f:.66}
.bk-stage.bk-open{max-height:none}
.bk-stage>*{flex:none;min-width:0}
.bench.bk .bk-stage>.bh{order:-3;margin:0 -6px 0 0;gap:4px;min-height:44px}
.bench.bk .bh h3{font-size:19px;line-height:24px;flex:none;margin-right:8px}
.bk-stage>.help{order:-2;margin:0}
.bk-stage .bh .bk-tabs{flex:1;order:0;margin:0;border-bottom:0;min-width:0}
.bk-stage .bh .bk-tabs button{padding:0 10px}
.phone .bk-stage .bh .bk-tabs{gap:0}
.phone .bk-stage .bh .bk-tabs button{padding:0 8px}
.bk-stage .bh .bk-tabs button[aria-selected=true]::after{left:8px;right:8px}
.bk-stage .bh .bib{margin-left:auto}
.bk-stage .bh .bib+.bib{margin-left:0}
.bk-hastabs h3{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.wide .bk-hastabs:not(.bk-t4) h3{position:static;width:auto;height:auto;overflow:visible;clip:auto}
.bk-stage>.bk-hud{order:8}
.bk-stage>.fb{order:9}
.bk-hud{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:6px;margin:0}
.bk-hud>div{background:var(--stage-raise);border-radius:8px;padding:2px 8px 3px;min-width:0}
.bk-hud .k{font:500 14px/15px var(--f-ui);color:var(--ink-2);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bk-hud .v{font:500 15px/18px var(--f-mono)}
.bk-hud .v.long{font:600 14px/18px var(--f-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bench.bk .bk-stage .fb{margin:0;min-height:0;padding:3px 10px;border-radius:8px;font:500 15px/20px var(--f-ui);display:block;overflow:hidden;height:calc(var(--bk-lines) * 20px + 6px);position:relative}
.bk-fbt{display:block;max-height:calc(var(--bk-lines) * 20px);overflow:hidden}
.bench.bk .bk-stage .fb:empty{visibility:hidden}
.bench.bk .bk-stage .fb.bk-clip{cursor:pointer;padding-right:30px}
.bench.bk .bk-stage .fb.bk-clip::after{content:"";position:absolute;right:11px;bottom:9px;width:7px;height:7px;border-right:2px solid var(--ink-2);border-bottom:2px solid var(--ink-2);transform:rotate(45deg)}
.bench.bk .bk-stage.bk-open .fb{height:auto}
.bk-open .bk-fbt{max-height:none}
.bench.bk .bk-stage.bk-open .fb.bk-clip::after{transform:rotate(225deg);bottom:5px}
.bk-first{display:flex;gap:8px;align-items:baseline;margin:10px 0 0;font:500 15px/20px var(--f-ui);color:var(--ink)}
.bk-first::before{content:"First";flex:none;font:600 14px/20px var(--f-ui);letter-spacing:.04em;text-transform:uppercase;color:var(--accent-text)}
.bk-first.bk-next::before{content:"Next"}
.bk-first.bk-done::before{content:"Done";color:var(--fuel)}
.bench.bk .bb>.ctl:first-child,.bench.bk .bb>.bk-row:first-child{margin-top:8px}
.bk-more{margin:14px 0 0;border-top:1px solid var(--line);padding-top:2px}
.bench .bk-more>summary{color:var(--ink);list-style:none;gap:10px;justify-content:space-between;line-height:20px;padding:4px 0}
.bk-more>summary::-webkit-details-marker{display:none}
.bk-more>summary::after{content:"";flex:none;width:8px;height:8px;border-right:2px solid var(--ink-2);border-bottom:2px solid var(--ink-2);transform:rotate(45deg);margin:0 6px 4px 0;transition:transform var(--t-fast)}
.bk-more[open]>summary::after{transform:rotate(225deg);margin-bottom:-4px}
.bk .predict{margin:10px 0 0}
.bk .predict .po .bbtn{white-space:normal;text-align:left;line-height:20px;padding:8px 14px;height:auto;max-width:100%}
.bk .predict.done .pq{color:var(--ink-2)}
.bk .ctl .bbtn,.bk .ctl .seg{max-width:100%}
.bk .seg button{white-space:normal;line-height:18px}
.bk .bk-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}
.bk .bk-row>.bbtn{flex:1 1 auto;justify-content:center}
.bk-nowtry{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:4px 0 8px;font:500 16px/24px var(--f-ui);color:var(--s-ink-2)}
.bk-nowtry .ico{width:18px;height:18px;color:var(--s-accent-text);flex:none}
.bk-nowtry .slnk{font-weight:600;text-align:left;white-space:normal}
.bk .bk-note{font:500 14px/20px var(--f-ui);color:var(--ink-2);margin:6px 0 0}
`;
function kitCSS() { if ($('#benchkit')) return; const st = h('style', { id: 'benchkit' }); st.textContent = BK_CSS; D_.head.appendChild(st); }
function benchFrame(host, s) {
  kitCSS();
  const el = h('div', { cls: 'bench bk', role: 'group', 'aria-label': 'Bench: ' + s.benchTitle });
  el.innerHTML = `<div class="bk-stage"><div class="bh"><h3>${esc(s.benchTitle)}</h3><button class="bib" data-r aria-label="Reset the bench"><svg class="ico"><use href="#i-reset"/></svg></button><button class="bib" data-h aria-label="How to use this bench" aria-expanded="false"><svg class="ico"><use href="#i-help"/></svg></button></div><div class="help" hidden>${(HELP[s.bench] || []).map(p => `<p>${p}</p>`).join('')}<p>${MODEL_NOTE}</p></div><p class="fb" aria-live="polite"></p></div><p class="bk-first" hidden></p><div class="bb"></div>`;
  host.appendChild(el);
  $('[data-h]', el).addEventListener('click', e => { const hp = $('.help', el); hp.hidden = !hp.hidden; e.currentTarget.setAttribute('aria-expanded', String(!hp.hidden)); $('.bk-stage', el).classList.toggle('bk-open', !hp.hidden); F.fit(); });
  const stage = $('.bk-stage', el), fbEl = $('.fb', el), firstEl = $('.bk-first', el);
  let more = null, fitQ = 0;
  const F = {
    el, body: $('.bb', el), fbEl, stage, lastFb: '', onReset: null,
    fb(t) { if (t !== F.lastFb) { F.lastFb = t; fbEl.innerHTML = t ? '<span class="bk-fbt">' + t + '</span>' : ''; F.clipCheck(); } },
    clipCheck() {
      const open = stage.classList.contains('bk-open'), lines = parseFloat(getComputedStyle(stage).getPropertyValue('--bk-lines')) || 2;
      const sp = fbEl.firstElementChild, c = !!sp && sp.scrollHeight > lines * 20 + 2;
      if (open && !c) stage.classList.remove('bk-open');
      fbEl.classList.toggle('bk-clip', c);
      if (c) { fbEl.tabIndex = 0; fbEl.setAttribute('aria-expanded', String(open)); fbEl.title = open ? 'Show less' : 'Show all'; } else { fbEl.removeAttribute('tabindex'); fbEl.removeAttribute('aria-expanded'); fbEl.removeAttribute('title'); }
    },
    tabs(names, onChange) {
      const w = h('div', { cls: 'tabs bk-tabs', role: 'tablist', 'aria-label': s.benchTitle + ' views' }); let cur = 0;
      const btns = names.map((n, i) => { const b = h('button', { role: 'tab', 'aria-selected': String(i === 0), tabindex: i ? '-1' : '0', type: 'button' }, esc(n)); b.addEventListener('click', () => T.set(i)); w.appendChild(b); return b; });
      w.addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); const i = (cur + (e.key === 'ArrowRight' ? 1 : names.length - 1)) % names.length; T.set(i); btns[i].focus(); });
      const T = { el: w, set(i, quiet) { cur = i; btns.forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; }); if (!quiet && onChange) onChange(i); F.fit(); }, get: () => cur };
      const bh = $('.bh', stage); bh.insertBefore(w, $('[data-r]', bh)); bh.classList.add('bk-hastabs'); bh.classList.toggle('bk-t4', names.length > 3); F.fit(); return T;
    },
    hud(items) { const K = mkKV(items.slice(0, 3)); K.el.className = 'kv bk-hud'; K.el.style.setProperty('--n', Math.min(3, items.length)); stage.insertBefore(K.el, fbEl); F.fit(); return K; },
    more(label) {
      if (!more) { more = h('details', { cls: 'bk-more' }, `<summary></summary><div class="bk-mb"></div>`); el.appendChild(more); more.addEventListener('toggle', () => { requestAnimationFrame(() => CHARTS.forEach(c => more.contains(c.cv) && c.draw())); }); }
      $('summary', more).innerHTML = esc(label || 'More to try'); return $('.bk-mb', more);
    },
    first(text, kind) { firstEl.hidden = !text; firstEl.innerHTML = text ? '<span>' + text + '</span>' : ''; firstEl.classList.toggle('bk-next', kind === 'next'); firstEl.classList.toggle('bk-done', kind === 'done'); },
    /* charts in the stage shrink (never below o.minH, default 110) so the stage fits its max height */
    fit() { if (fitQ) return; fitQ = requestAnimationFrame(() => { fitQ = 0; fitNow(); }); },
    fitNow() { fitNow(); }
  };
  function fitNow() {
    if (!el.isConnected) return;
    const sb = $('#shBody'); if (sb) el.style.setProperty('--bk-vh', sb.clientHeight || 400);
    const cs = getComputedStyle(stage), mh = parseFloat(cs.maxHeight);
    const kids = [...stage.children].filter(k => k.offsetParent !== null || k.getClientRects().length);
    el.style.setProperty('--bk-sh', stage.offsetHeight + 'px');
    const ch = [...CHARTS].filter(c => stage.contains(c.cv) && c.cv.getClientRects().length && !c.noFit);
    ch.forEach(c => { if (c.h0 == null) c.h0 = c.h; });
    if (!isFinite(mh) || stage.classList.contains('bk-open')) { ch.forEach(c => { if (c.h !== c.h0) { c.h = c.h0; c.cv.style.height = c.h + 'px'; c.draw(); } }); return; }
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), gap = parseFloat(cs.rowGap) || 0;
    const total = kids.reduce((a, k) => a + k.offsetHeight, 0) + gap * Math.max(0, kids.length - 1) + pad;
    const cur = ch.reduce((a, c) => a + c.h, 0), nat = ch.reduce((a, c) => a + c.h0, 0);
    if (!nat) return;
    const room = mh - (total - cur) - 1, k = Math.min(1, room / nat);
    ch.forEach(c => { const nh = Math.round(Math.max(c.minH || Math.min(110, c.h0), c.h0 * k)); if (nh !== c.h) { c.h = nh; c.cv.style.height = nh + 'px'; c.draw(); } });
    el.style.setProperty('--bk-sh', stage.offsetHeight + 'px');
  }
  fbEl.addEventListener('click', () => { if (!fbEl.classList.contains('bk-clip') && !stage.classList.contains('bk-open')) return; stage.classList.toggle('bk-open'); F.clipCheck(); F.fit(); });
  fbEl.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && fbEl.classList.contains('bk-clip')) { e.preventDefault(); fbEl.click(); } });
  $('[data-r]', el).addEventListener('click', () => { stage.classList.remove('bk-open'); F.onReset && F.onReset(); F.fit(); });
  F.ro = W_.ResizeObserver ? new ResizeObserver(() => { F.fit(); F.clipCheck(); }) : null;
  if (F.ro) { const sb = $('#shBody'); if (sb) F.ro.observe(sb); }
  return F;
}
const benchPhone = () => APP.lay === 'phone';
/* a chart height that respects the stage budget: at most 200 on phone and 280 otherwise */
const stageH = (ph, wd) => Math.min(benchPhone() ? 200 : 280, benchPhone() ? ph : (wd || ph));
function chartIn(parent, o) { const wrap = h('div', { cls: 'cv' }); const cv = h('canvas'); wrap.appendChild(cv); parent.appendChild(wrap); const C = Chart(cv, o); if (o && o.minH) C.minH = o.minH; watchChart(C); return C; }
function mountBench(s, host) {
  destroyBench(); if (!host || !BENCHES[s.bench]) return;
  const F = benchFrame(host, s);
  let B = null; try { B = BENCHES[s.bench](F, s) || {}; } catch (e) { errlog.push('bench ' + s.bench + ': ' + e.message); console.error(e); B = {}; }
  B.F = F; B.stop = s; B.visible = true; APP.bench = B;
  if (W_.IntersectionObserver) { B.io = new IntersectionObserver(es => es.forEach(en => B.visible = en.isIntersecting)); B.io.observe(F.el); }
  requestAnimationFrame(() => { CHARTS.forEach(c => c.cv.isConnected && c.draw()); F.fitNow(); F.clipCheck(); });
  if (B.depth) safe('bench depth', () => B.depth(S.depth));
}
function destroyBench() { const B = APP.bench; if (!B) return; safe('bench destroy', () => B.destroy && B.destroy()); if (B.io) B.io.disconnect(); if (B.F && B.F.ro) B.F.ro.disconnect(); APP.bench = null; world.sel = null; world.loop.active = 0; }
const pct = v => fmt(100 * v, 0) + '%';

/* ================= Bench 1: Four senses ================= */
HELP.senses = ['Pick an instrument with the four tabs. Drag the sliders; the picture and the readouts answer at once.', 'Hot spots: drag the white handle round the ring to move the hot streak, and tap a probe to break it.'];
BENCHES.senses = (F, s) => {
  const st = { mode: 0, Th: 900, Tc: 60, corr: true, where: false, zone: .5, zoneA: 600, thetaH: 112, broken: new Array(8).fill(false), cold: false, thetaC: 0, guess: null, P: 26, hot: false, frozen: false, frozenV: null, rpm: 5175, odd: false, phase: 0 };
  const HL = [['Voltage', 'I report', 'My error'], ['My average', 'True mean', 'Hottest gas'], ['True pressure', 'Bridge output', 'I read'], ['Pickup', 'Fan speed', 'N1']];
  F.tabs(benchPhone() ? ['Heat', 'Hot spots', 'Squeeze', 'Spin'] : ['Thermocouple', 'Hot spots', 'Pressure', 'Speed'], i => { st.mode = i; show(); });
  const sh = stageH(170, 240);
  const cA = chartIn(F.stage, { h: sh, minH: 120, axes: false, label: 'Thermocouple: two wires from a hot tip to my cold end and a voltmeter', render: drawTC });
  const cB = chartIn(F.stage, { h: Math.max(sh, 200), minH: 124, axes: false, label: 'Turbine exit ring with eight probes', render: drawRing });
  const cC = chartIn(F.stage, { h: sh, minH: 120, axes: false, label: 'Pressure sensor: a diaphragm that bows, a bridge of four gauges, and the output', render: drawP });
  const cD = chartIn(F.stage, { h: sh, minH: 120, axes: false, label: 'Toothed wheel, magnetic pickup and its oscilloscope trace', render: drawSpd });
  const CH = [cA, cB, cC, cD]; CH.forEach(c => { c.x = { min: 0, max: 1, ticks: 0 }; c.y = { min: 0, max: 1, ticks: 0 }; c.pad = { l: 0, r: 0, t: 0, b: 0 }; });
  cB.x = { min: -1.3, max: 1.3, ticks: 0 }; cB.y = { min: -1.3, max: 1.3, ticks: 0 };
  const hud = F.hud([['a', ''], ['b', ''], ['c', '']]);
  const panes = [0, 1, 2, 3].map(() => F.body.appendChild(h('div')));
  /* A: thermocouple */
  const sTh = mkSlider('Tip temperature', 0, 1100, 5, st.Th, v => fmt(v) + ' °C', v => { st.Th = v; upd(); });
  const sTc = mkSlider('My end (cold end)', 0, 80, 1, st.Tc, v => fmt(v) + ' °C', v => { st.Tc = v; upd(); });
  const tCorr = mkToggle('Cold-end correction', true, v => { st.corr = v; upd(); });
  const bWhere = mkBtn('Where is the voltage made?', () => { st.where = !st.where; bWhere.setAttribute('aria-pressed', String(st.where)); bWhere.textContent = st.where ? 'Back to the probe' : 'Where is the voltage made?'; zoneH.hidden = !st.where; upd(); });
  const ctlA = h('div', { cls: 'ctl col1' }); [sTh.el, sTc.el].forEach(e => ctlA.appendChild(e)); panes[0].appendChild(ctlA);
  const ctlA2 = h('div', { cls: 'ctl' }); ctlA2.appendChild(tCorr.el); ctlA2.appendChild(bWhere); panes[0].appendChild(ctlA2);
  const zoneH = cA.addHandle({ name: 'Heat zone position along the wire', get: () => [st.zone, .62], set: x => { st.zone = clamp(x, .05, .95); }, axis: 'x', step: [.02, 0], fmt: () => 'heat at ' + Math.round(st.zone * 100) + '% along', onchange: upd });
  zoneH.hidden = true;
  const tProfile = x => st.Tc + (st.Th - st.Tc) * smooth(clamp((x - .82) / .18, 0, 1)) + st.zoneA * Math.exp(-Math.pow((x - st.zone) / .06, 2));
  function drawTC(C, x) {
    const w = C.w, H = C.h; x.textBaseline = 'middle';
    if (!st.where) {
      const yA = H * .26, yB = H * .48, tipX = w - 30, tipY = (yA + yB) / 2, bx = 10, bw = 62;
      x.fillStyle = '#20252e'; x.fillRect(bx, H * .12, bw, H * .5); x.strokeStyle = CC.ink3; x.lineWidth = 1; x.strokeRect(bx + .5, H * .12 + .5, bw, H * .5);
      x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.fillText('my end', bx + bw / 2, H * .28); x.font = FM; x.fillStyle = CC.ink; x.fillText(fmt(st.Tc) + ' °C', bx + bw / 2, H * .46);
      x.lineWidth = 4; x.lineCap = 'round';
      const wire = (yy, col) => { const g = x.createLinearGradient(bx + bw, 0, tipX, 0); g.addColorStop(0, col); g.addColorStop(.7, col); g.addColorStop(1, rampCSS(tOfT(st.Th))); x.strokeStyle = g; x.beginPath(); x.moveTo(bx + bw, yy); x.lineTo(tipX - 14, yy); x.lineTo(tipX, tipY); x.stroke(); };
      wire(yA, '#d9d4c8'); wire(yB, '#6f6a62');
      x.beginPath(); x.arc(tipX, tipY, 7, 0, 7); x.fillStyle = rampCSS(tOfT(st.Th)); x.fill();
      const fh = H * (.08 + .2 * st.Th / 1100); x.fillStyle = 'rgba(255,122,46,.55)'; x.beginPath(); x.moveTo(tipX - 12, tipY + 12 + fh); x.quadraticCurveTo(tipX, tipY + 12 - fh * .4, tipX + 12, tipY + 12 + fh); x.fill();
      x.font = FU; x.textAlign = 'left'; x.fillStyle = '#d9d4c8'; x.fillText('wire A', bx + bw + 10, yA - 11); x.fillStyle = '#a9a39a'; x.fillText('wire B', bx + bw + 10, yB - 11);
      x.textAlign = 'right'; x.fillStyle = CC.ink2; x.fillText('tip ' + fmt(st.Th) + ' °C', w - 4, H * .84);
      const r = sensesSim.tc(st.Th, st.Tc, st.corr), vw = Math.min(130, w * .34), vx = Math.max(bx + bw + 76, w * .46 - vw / 2), vy = H * .64, vh = Math.max(30, H * .3);
      x.fillStyle = '#0f1318'; x.fillRect(vx, vy, vw, vh); x.strokeStyle = CC.line; x.lineWidth = 1; x.strokeRect(vx + .5, vy + .5, vw, vh);
      x.strokeStyle = CC.ink3; x.beginPath(); x.moveTo(bx + bw / 2, H * .62); x.lineTo(bx + bw / 2, vy + vh / 2); x.lineTo(vx, vy + vh / 2); x.stroke();
      x.font = '500 20px "JetBrains Mono", monospace'; x.fillStyle = CC.ink; x.textAlign = 'center'; x.fillText(fmt(r.V, 2) + ' mV', vx + vw / 2, vy + vh / 2);
      x.font = FU; x.fillStyle = CC.ink3; x.textAlign = 'left'; x.textBaseline = 'bottom'; x.fillText('voltmeter', vx, vy - 2);
    } else {
      const L = 16, R = w - 16, wy = H * .16, N = 160; const V0 = tcE(tProfile(0));
      for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; x.strokeStyle = rampCSS(tOfT(tProfile((a + b) / 2))); x.lineWidth = 8; x.beginPath(); x.moveTo(L + a * (R - L), wy); x.lineTo(L + b * (R - L) + .5, wy); x.stroke(); }
      x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'left'; x.fillText('my end', L, wy + 16); x.textAlign = 'right'; x.fillText('tip', R, wy + 16);
      const top = H * .42, bot = H - 10; let vmax = 5; const vs = []; for (let i = 0; i <= N; i++) { const v = tcE(tProfile(i / N)) - V0; vs.push(v); vmax = Math.max(vmax, Math.abs(v)); }
      const Y = v => bot - v / vmax * (bot - top);
      x.strokeStyle = CC.line; x.lineWidth = 1; x.beginPath(); x.moveTo(L, Y(0) + .5); x.lineTo(R, Y(0) + .5); x.stroke();
      x.strokeStyle = CC.ink; x.lineWidth = 2; x.beginPath(); vs.forEach((v, i) => { const px = L + i / N * (R - L); i ? x.lineTo(px, Y(v)) : x.moveTo(px, Y(v)); }); x.stroke();
      x.textAlign = 'left'; x.fillStyle = CC.ink2; x.fillText('running total of voltage', L, top - 12);
      x.textAlign = 'right'; x.fillStyle = CC.ink; x.font = FM; x.fillText(fmt(vs[N], 2) + ' mV', R, Math.max(top - 12, Y(vs[N]) - 12));
    }
  }
  /* B: hot spots ring; each probe's reading is printed beside it, so no table is needed */
  const tBlock = mkToggle('Blocked nozzle', false, v => { st.cold = v; st.guess = null; if (v) st.thetaC = Math.round(Math.random() * 359); upd(); });
  const ctlB = h('div', { cls: 'ctl' }); ctlB.appendChild(tBlock.el); ctlB.appendChild(mkBtn('Mend all probes', () => { st.broken.fill(false); probeBtns.forEach(b => b.setAttribute('aria-pressed', 'false')); upd(); })); panes[1].appendChild(ctlB);
  panes[1].appendChild(h('p', { cls: 'bk-note' }, 'Drag the white handle round the ring to move the hot streak. Tap a probe to break it.'));
  const ringPt = (deg, r) => [r * Math.sin(deg * DEGR), r * Math.cos(deg * DEGR)];
  cB.addHandle({ name: 'Hot streak angle', get: () => ringPt(st.thetaH, 1.0), set: (px, py) => { st.thetaH = ((Math.atan2(cB.X(px) - cB.w / 2, cB.h / 2 - cB.Y(py)) / DEGR) + 360) % 360; }, step: [0, 0], fmt: () => 'hot streak at ' + Math.round(st.thetaH) + '°', onchange: upd });
  const hK = cB.handles[0]; hK.el.addEventListener('keydown', e => { if (/Arrow/.test(e.key)) { e.preventDefault(); e.stopPropagation(); st.thetaH = (st.thetaH + (e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 3 : -3) + 360) % 360; upd(); cB.draw(); } }, true);
  const probeBtns = [];
  for (let k = 0; k < 8; k++) { const b = h('button', { cls: 'hdl', 'aria-label': 'Probe ' + (k + 1) + ' at ' + k * 45 + ' degrees. Press to break or mend.', 'aria-pressed': 'false', style: 'position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;z-index:2' }); b.addEventListener('click', () => { st.broken[k] = !st.broken[k]; b.setAttribute('aria-pressed', String(st.broken[k])); upd(); }); cB.cv.parentNode.appendChild(b); probeBtns.push(b); }
  cB.cv.addEventListener('click', e => { if (!st.cold) return; const r = cB.cv.getBoundingClientRect(), S1 = Math.min(cB.w, cB.h) / 2 / 1.3; const px = (e.clientX - r.left - cB.w / 2) / S1, py = (cB.h / 2 - (e.clientY - r.top)) / S1; if (Math.hypot(px, py) < .55) return; st.guess = ((Math.atan2(px, py) / DEGR) + 360) % 360; upd(); });
  function drawRing(C, x) {
    const r = sensesSim.ring({ thetaH: st.thetaH, Ah: 120, cold: st.cold, thetaC: st.thetaC, broken: st.broken });
    const cx = C.w / 2, cy = C.h / 2, S1 = Math.min(C.w / 2, C.h / 2) / 1.3, R1 = S1 * .74, R2 = S1 * .98;
    const P = (deg, rr) => { const [a, b] = ringPt(deg, rr); return [cx + a * S1, cy - b * S1]; };
    for (let d = 0; d < 360; d += 2) { const a0 = (d - 90 - 1) * DEGR, a1 = (d - 90 + 1.5) * DEGR; x.beginPath(); x.arc(cx, cy, R2, a0, a1); x.arc(cx, cy, R1, a1, a0, true); x.closePath(); x.fillStyle = rampCSS(tOfT(r.T(d))); x.fill(); }
    x.font = FU; x.fillStyle = CC.ink3; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('seen from', cx, cy - 9); x.fillText('behind', cx, cy + 9);
    for (let k = 0; k < 8; k++) {
      const [X, Y] = P(k * 45, .86);
      x.beginPath(); x.arc(X, Y, 7, 0, 7); x.fillStyle = st.broken[k] ? '#3a3f47' : CC.stage; x.fill(); x.lineWidth = 2; x.strokeStyle = st.broken[k] ? CC.ink3 : CC.ink; x.stroke();
      if (st.broken[k]) { x.beginPath(); x.moveTo(X - 4, Y - 4); x.lineTo(X + 4, Y + 4); x.moveTo(X + 4, Y - 4); x.lineTo(X - 4, Y + 4); x.stroke(); }
      const [lx, ly] = P(k * 45, 1.2), sx = Math.sin(k * 45 * DEGR); x.font = FM; x.fillStyle = st.broken[k] ? CC.ink3 : CC.ink; x.textAlign = sx > .3 ? 'left' : sx < -.3 ? 'right' : 'center'; x.fillText(st.broken[k] ? 'OPEN' : fmt(r.probes[k], 0), lx + (sx > .3 ? -10 : sx < -.3 ? 10 : 0), ly);
      probeBtns[k].style.left = X + 'px'; probeBtns[k].style.top = Y + 'px';
    }
    if (st.guess != null) { const [gx, gy] = P(st.guess, .86); x.strokeStyle = CC.acc; x.lineWidth = 2; x.beginPath(); x.arc(gx, gy, 13, 0, 7); x.stroke(); }
    if (st.cold && st.guess != null) { const [tx, ty] = P(st.thetaC, .86); x.setLineDash([4, 3]); x.strokeStyle = CC.cold; x.beginPath(); x.arc(tx, ty, 17, 0, 7); x.stroke(); x.setLineDash([]); }
    const hp = P(st.thetaH, 1.0); C.handles[0].get = () => [C.iX(hp[0]), C.iY(hp[1])];
  }
  /* C: pressure */
  const sP = mkSlider('Pressure', 0, 35, .1, st.P, v => fmt(v, 1) + ' bar', v => { st.P = v; upd(); });
  const tHot = mkToggle('Sensor is 60 °C hotter', false, v => { st.hot = v; upd(); });
  const tFrz = mkToggle('Water froze in the sense line', false, v => { st.frozen = v; st.frozenV = v ? st.P : null; upd(); });
  const ctlC = h('div', { cls: 'ctl col1' }); ctlC.appendChild(sP.el); panes[2].appendChild(ctlC);
  const ctlC2 = h('div', { cls: 'ctl' }); ctlC2.appendChild(tHot.el); ctlC2.appendChild(tFrz.el); panes[2].appendChild(ctlC2);
  function drawP(C, x) {
    const w = C.w, H = C.h, Pv = st.frozen ? st.frozenV : st.P, bow = Pv / 35;
    const dw = Math.min(150, w * .42), cx = 12 + dw / 2, cy = H * .5, dh = H * .62;
    x.strokeStyle = CC.ink3; x.lineWidth = 2; x.strokeRect(cx - dw / 2, cy - dh / 2, dw, dh);
    x.fillStyle = 'rgba(63,156,255,.18)'; x.fillRect(cx - dw / 2 + 2, cy + 2, dw - 4, dh / 2 - 4);
    x.strokeStyle = CC.ink; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - dw / 2, cy); x.quadraticCurveTo(cx, cy - dh * .7 * bow, cx + dw / 2, cy); x.stroke();
    x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('pressure in', cx, cy + dh / 4); x.fillText('diaphragm', cx, cy - dh / 2 - 10);
    const d = Math.min(H * .26, 40), bx = Math.min(w - d - 70, cx + dw / 2 + 30 + d), by = cy - 8;
    x.strokeStyle = CC.ink2; x.lineWidth = 1.5; x.beginPath(); x.moveTo(bx, by - d); x.lineTo(bx + d, by); x.lineTo(bx, by + d); x.lineTo(bx - d, by); x.closePath(); x.stroke();
    x.strokeStyle = CC.ink3; x.beginPath(); x.moveTo(cx + dw / 4, cy - 2); x.lineTo(bx - d, by); x.stroke();
    [[bx - d / 2, by - d / 2], [bx + d / 2, by - d / 2], [bx + d / 2, by + d / 2], [bx - d / 2, by + d / 2]].forEach(([px, py], i) => { x.fillStyle = i % 2 ? 'rgba(255,154,60,.75)' : 'rgba(181,140,255,.75)'; x.fillRect(px - 6, py - 6, 12, 12); });
    x.fillStyle = CC.ink2; x.fillText('4 gauges', bx, by + d + 12);
    const mV = sensesSim.press(Pv, st.hot).mV; x.font = '500 18px "JetBrains Mono", monospace'; x.fillStyle = CC.ink; x.textAlign = 'left'; x.fillText(fmt(mV, 1), bx + d + 10, by - 9); x.font = FU; x.fillStyle = CC.ink2; x.fillText('mV out', bx + d + 10, by + 11);
  }
  /* D: speed */
  const sR = mkSlider('Fan speed', 0, 5400, 5, st.rpm, v => fmt(v) + ' rpm', v => { st.rpm = v; upd(); });
  const tOdd = mkToggle('One odd tooth', false, v => { st.odd = v; upd(); });
  const ctlD = h('div', { cls: 'ctl col1' }); ctlD.appendChild(sR.el); panes[3].appendChild(ctlD); const ctlD2 = h('div', { cls: 'ctl' }); ctlD2.appendChild(tOdd.el); panes[3].appendChild(ctlD2);
  const ans = h('div', { cls: 'ansrow' }, `<label class="lbl" for="blindIn">Slowest speed I can see (rpm)</label><input id="blindIn" type="number" min="0" max="5400" step="5" inputmode="numeric">`);
  ans.appendChild(mkBtn('Check', () => { const v = +$('#blindIn').value; if (Math.abs(v - 250) <= 15) { markTried(s.id, 'blind'); F.fb('<b>Right.</b> Below about 250 rpm each blip is under my 1 V threshold.'); } else F.fb(v < 250 ? 'Lower than that, the blips are under my 1 V line. Try sliding up from zero.' : 'I can still see it below that. Keep sliding down.'); }));
  panes[3].appendChild(ans);
  function drawSpd(C, x) {
    const w = C.w, H = C.h, r = sensesSim.speed(st.rpm, st.odd), ph = st.phase;
    const R = Math.min(H * .36, 56), cx = 10 + R, cy = H * .46;
    x.fillStyle = '#20252e'; x.beginPath(); x.arc(cx, cy, R - 9, 0, 7); x.fill();
    for (let k = 0; k < 30; k++) { const a = ph + k * 2 * Math.PI / 30, odd = st.odd && k === 0; x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = odd ? CC.accT : CC.ink2; x.fillRect(R - 10, -2.5, 10 * (odd ? 1.5 : 1), 5); x.restore(); }
    const pkX = cx + R + 8; x.fillStyle = '#5b5f66'; x.fillRect(pkX, cy - 8, 26, 16); x.strokeStyle = CC.a; x.lineWidth = 2; x.beginPath(); x.moveTo(pkX + 26, cy); x.lineTo(pkX + 40, cy); x.stroke();
    x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('30 teeth', cx, Math.min(H - 9, cy + R + 12)); x.fillText('pickup', pkX + 13, cy - 18);
    const L = pkX + 46, Rr = w - 6, T = 8, B = H - 24, mid = (T + B) / 2, vmax = 24, Y = v => mid - v / vmax * (B - T) / 2;
    x.strokeStyle = CC.line; x.lineWidth = 1; x.strokeRect(L + .5, T + .5, Rr - L, B - T);
    x.setLineDash([6, 5]); x.strokeStyle = CC.acc; x.beginPath(); x.moveTo(L, Y(1)); x.lineTo(Rr, Y(1)); x.stroke(); x.setLineDash([]);
    x.font = FM; x.fillStyle = CC.accT; x.textAlign = 'right'; x.textBaseline = 'bottom'; x.fillText('1 V: I can see it', Rr - 4, Y(1) - 3);
    const win = .02, N = Math.max(200, Math.round(Rr - L));
    x.save(); x.beginPath(); x.rect(L, T, Rr - L, B - T); x.clip(); x.strokeStyle = CC.ink; x.lineWidth = 1.5; x.beginPath();
    for (let i = 0; i <= N; i++) { const t = i / N * win; let v = r.Vpk * Math.sin(2 * Math.PI * r.f * t + ph * 30); if (st.odd) { const rev = (r.f / 30) * t + ph / (2 * Math.PI); if (rev - Math.floor(rev) < 1 / 30) v *= 1.5; } const px = L + i / N * (Rr - L); i ? x.lineTo(px, Y(clamp(v, -vmax, vmax))) : x.moveTo(px, Y(clamp(v, -vmax, vmax))); }
    x.stroke(); x.restore();
    x.fillStyle = CC.ink2; x.font = FU; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText('20 ms of the pickup signal', L + 2, H - 6);
  }
  function upd() {
    world.sel = ['sEGT', 'sEGT', 'sPS3', 'sN1'][st.mode];
    if (st.mode === 0) {
      const r = sensesSim.tc(st.Th, st.Tc, st.corr);
      hud.set('a', fmt(r.V, 2) + ' mV'); hud.set('b', fmt(r.shown, 0) + ' °C', 'tp'); hud.set('c', (Math.abs(r.err) < .5 ? '0' : fmtS(r.err, 0)) + ' °C', Math.abs(r.err) > 5 ? 'hot' : '');
      if (st.where) { const v = tcE(tProfile(1)) - tcE(tProfile(0)); F.fb(Math.abs(st.Th - st.Tc) < 1 && Math.abs(v) < .01 ? 'Both ends at the same temperature: <b>0.00 mV</b>, however hot the middle is. The voltage is made where temperature changes along the wire, not at the tip.' : '<b>The voltage is made along the wire, where temperature changes</b>, not at the tip. Drag the heat zone; set the tip to ' + fmt(st.Tc) + ' °C to see the middle make nothing.'); }
      else F.fb(`<b>${fmt(st.Th)} °C at the tip, ${fmt(st.Tc)} °C at my end: ${fmt(r.V, 2)} mV.</b> ` + (st.corr ? `With the cold-end correction I report ${fmt(r.shown)} °C. Forget it and I'd say ${fmt(sensesSim.tc(st.Th, st.Tc, false).shown)} °C.` : `Without the correction I report ${fmt(r.shown)} °C: ${fmt(-r.err)} °C too low.`));
      if (!st.corr && r.err <= -55 && r.err >= -65) markTried(s.id, 'cold');
    } else if (st.mode === 1) {
      const o = { thetaH: st.thetaH, Ah: 120, cold: st.cold, thetaC: st.thetaC, broken: st.broken }, r = sensesSim.ring(o), base = sensesSim.ring(Object.assign({}, o, { Ah: 0 }));
      hud.set('a', fmt(r.avg, 0) + ' °C'); hud.set('b', fmt(r.trueMean, 0) + ' °C'); hud.set('c', fmt(r.peak, 0) + ' °C', 'tp');
      const moved = r.avg - base.avg, nb = st.broken.filter(Boolean).length;
      if (st.cold && st.guess != null) { let d = Math.abs(st.guess - st.thetaC) % 360; d = Math.min(d, 360 - d); if (d <= 22.5) { markTried(s.id, 'nozzle'); F.fb(`<b>Found it</b> within ${fmt(d, 0)}°: the blocked nozzle sits near ${fmt(st.thetaC, 0)}°. Mechanics do exactly this with the EGT spread.`); } else F.fb(`Not quite: ${fmt(d, 0)}° away. Find the two probes that read lowest; the cold streak sits between them.`); }
      else if (st.cold) F.fb('<b>A fuel nozzle is blocked:</b> a cold streak hides somewhere. Read the eight values, then tap the ring where you think it is.');
      else F.fb(`<b>The streak adds ${fmt(moved, 1)} °C to my average</b> while the hottest gas is ${fmt(r.peak, 0)} °C.` + (nb ? ` With ${nb} probe${nb > 1 ? 's' : ''} broken, I average the survivors.` : ''));
      if (!nb && !st.cold && Math.abs(moved) < 4 && r.peak > 1000) markTried(s.id, 'hide');
    } else if (st.mode === 2) {
      const Pv = st.frozen ? st.frozenV : st.P, mv = sensesSim.press(Pv, st.hot).mV, rd = mv / 30 * 35;
      hud.set('a', fmt(st.P, 1) + ' bar'); hud.set('b', fmt(mv, 1) + ' mV'); hud.set('c', fmt(rd, 1) + ' bar', Math.abs(rd - st.P) > .3 ? 'hot' : '');
      F.fb(st.frozen ? (Math.abs(st.P - st.frozenV) > .3 ? `<b>I read ${fmt(rd, 1)} bar; the truth is ${fmt(st.P, 1)}.</b> Still a perfectly reasonable number. That's what makes this fault dangerous: it isn't out of range, it's just old.` : 'The line is frozen. Move the pressure and watch my reading.') : st.hot ? `<b>60 °C hotter: I read ${fmt(rd, 1)} bar instead of ${fmt(st.P, 1)}.</b> A zero shift of 1.2% of full scale. That's why each sensor carries its own temperature correction.` : `<b>${fmt(st.P, 1)} bar bows the diaphragm; the bridge gives ${fmt(mv, 1)} mV.</b> 3 mV per volt of excitation at full scale.`);
    } else {
      const r = sensesSim.speed(st.rpm, st.odd);
      hud.set('a', fmt(r.f, 0) + ' Hz'); hud.set('b', fmt(st.rpm) + ' rpm'); hud.set('c', r.seen ? fmt(100 * r.n1, 0) + '%' : '---', r.seen ? '' : 'hot');
      F.fb(r.seen ? `<b>${fmt(r.f, 0)} blips a second → ${fmt(st.rpm)} rpm → N1 ${fmt(100 * r.n1, 0)}%.</b>` + (st.odd ? ' The odd tooth gives a once-per-turn marker: it tells me where the shaft is in its turn. At cruise it finds the heavy blade.' : ' Slide slower and watch the blips shrink.') : '<b>N1 ---. Too slow to see.</b> The slower the wheel, the weaker each blip. I\'m blind for the first moments of every start.');
    }
    CH[st.mode].draw();
  }
  const FIRST = ['Switch the <b>cold-end correction</b> off and watch my error.', 'Drag the <b>white handle</b> round the ring: can you hide the hot streak?', 'Drag the <b>pressure</b>, then freeze the sense line.', 'Slide the <b>fan speed</b> down until I go blind.'];
  function show() { panes.forEach((p, i) => p.hidden = i !== st.mode); CH.forEach((c, i) => c.cv.parentNode.hidden = i !== st.mode); HL[st.mode].forEach((t, i) => hudLab(hud, 'abc'[i], t)); F.first(FIRST[st.mode]); upd(); F.fit(); requestAnimationFrame(() => CH[st.mode].draw()); }
  F.onReset = () => { Object.assign(st, { Th: 900, Tc: 60, corr: true, where: false, thetaH: 112, cold: false, guess: null, P: 26, hot: false, frozen: false, rpm: 5175, odd: false }); st.broken.fill(false); probeBtns.forEach(b => b.setAttribute('aria-pressed', 'false')); sTh.set(900); sTc.set(60); tCorr.set(true); tBlock.set(false); sP.set(26); tHot.set(false); tFrz.set(false); sR.set(5175); tOdd.set(false); zoneH.hidden = true; bWhere.textContent = 'Where is the voltage made?'; show(); };
  show();
  return {
    tick(dt) { if (st.mode === 3 && this.visible) { st.phase = (st.phase + dt * 2 * Math.PI * Math.min(st.rpm, 5400) / 60 / 40) % (2 * Math.PI); cD.draw(); } },
    world(w) { w.sel = ['sEGT', 'sEGT', 'sPS3', 'sN1'][st.mode]; }
  };
};

/* ================= Bench 2: The heart (fuel) ================= */
HELP.fuel = ['The metering valve is the hero: drag it (the slider, or the valve itself in the picture) and watch the flow to the engine and the flow going round the bypass loop.', 'Core speed is held by hand here so you can study the plumbing alone.'];
BENCHES.fuel = (F, s) => {
  const p = fuelSim.p; fuelSim.reset(); p.fmv = .40; p.n2 = .90;
  const st = { holdT: 0, sweep: null, sweepKind: null, last: null, x0: null, f0: 0, P: [] };
  const cv = chartIn(F.stage, { h: stageH(180, 240), minH: 130, axes: false, label: 'Fuel system: tank, boost pump, heat exchanger, gear pump, metering valve with its bypass loop, flow meter, nozzles', render: draw });
  cv.pad = { l: 0, r: 0, t: 0, b: 0 };
  const hud = F.hud([['eng', 'To the engine', 'fu'], ['byp', 'Round the loop'], ['dp', 'Across the valve']]);
  F.first('Open the <b>metering valve</b>: drag the slider, or the valve itself in the picture.');
  const sV = mkSlider('Metering valve', 0, 100, 1, 40, v => v + '%', v => { p.fmv = v / 100; upd(); }, { say: v => 'valve ' + v + ' percent open' });
  const sN = mkSlider('Core speed N2', 15, 100, 1, 90, v => v + '%', v => { p.n2 = v / 100; upd(); });
  const tReg = mkToggle('Pressure-drop regulator', true, v => { p.reg = v; upd(); });
  const bSweep = mkBtn('Sweep the core speed', () => startSweep('user'));
  const c1 = h('div', { cls: 'ctl col1' }); c1.appendChild(sV.el); c1.appendChild(sN.el); F.body.appendChild(c1);
  const c2 = h('div', { cls: 'ctl' }); c2.appendChild(tReg.el); c2.appendChild(bSweep); F.body.appendChild(c2);
  const M = F.more('More to try: a worn pump, cold fuel, ice');
  const sE = mkSlider('Pump wear (efficiency)', 45, 100, 1, 100, v => v + '%', v => { p.etaV = v / 100; upd(); });
  const sT = mkSlider('Tank temperature', -40, 45, 1, 15, v => fmt(v) + ' °C', v => { p.tTank = v; upd(); });
  const bIce = mkBtn('Ice arrives at the heat exchanger', () => { p.iceBlock = !p.iceBlock; bIce.setAttribute('aria-pressed', String(p.iceBlock)); upd(); });
  const m1 = h('div', { cls: 'ctl col1' }); m1.appendChild(sE.el); m1.appendChild(sT.el); M.appendChild(m1); const m2 = h('div', { cls: 'ctl' }); m2.appendChild(bIce); M.appendChild(m2);
  const kv = mkKV([['tf', 'Fuel at the nozzles', 'tp'], ['php', 'Gear pump out']]); M.appendChild(kv.el);
  /* the valve in the picture is a handle too: drag sideways to open or close it */
  const vH = cv.addHandle({ name: 'Metering valve', get: () => st.P[4] ? [st.P[4][0] / cv.w, 1 - st.P[4][1] / cv.h] : [.5, .5], set: x => { const nx = st.P[4] ? st.P[4][0] / cv.w : .5; if (st.x0 == null) { st.x0 = 1; st.f0 = p.fmv; } p.fmv = clamp(st.f0 + (x - nx) * cv.w / 140, 0, 1); sV.set(Math.round(p.fmv * 100)); upd(); }, onend: () => { st.x0 = null; }, axis: 'x', step: [1 / 140, 0], fmt: () => 'valve ' + Math.round(p.fmv * 100) + '% open' });
  function startSweep(kind) { st.sweep = 0; st.sweepKind = kind; }
  function draw(C, x) {
    const r = fuelSim.calc(), w = C.w, H = C.h, ph = w < 520, B = 15;
    const names = ['Tank', 'Boost pump', 'Heat ex.', 'Gear pump', 'Valve', 'Flow meter', 'Nozzles'];
    const y1 = ph ? Math.round(H * .34) : Math.round(H * .4), y2 = Math.round(H * .7);
    const P = st.P = ph ? [[.08, y1], [.29, y1], [.5, y1], [.73, y1], [.73, y2], [.45, y2], [.15, y2]].map(q => [Math.round(q[0] * w), q[1]]) : [.05, .19, .33, .48, .63, .78, .93].map(f => [Math.round(f * w), y1]);
    const fw = m => 2 + 6 * clamp(m / 2, 0, 1);
    const seg = (pts, m, col, dir) => { x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#1b2027'; x.lineWidth = 12; x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); if (m > .002) { x.strokeStyle = col || CC.fuel; x.lineWidth = fw(m); x.setLineDash([8, 8]); x.lineDashOffset = -(APP.t * 40 * (.3 + m)) % 16; x.stroke(); x.setLineDash([]); } };
    for (let i = 0; i < 3; i++) seg([P[i], P[i + 1]], r.pump);
    seg([P[3], P[4]], r.pump - r.servo); seg([P[4], P[5]], r.mE); seg([P[5], P[6]], r.mE);
    /* bypass loop: valve back to the gear pump */
    let LP, lab;
    if (ph) { const xr = Math.min(w - 8, P[4][0] + 62); LP = [[P[4][0] + B, y2], [xr, y2], [xr, y1], [P[3][0] + B, y1]]; lab = [(P[4][0] + xr) / 2, (y1 + y2) / 2, 'center']; }
    else { const yl = Math.min(H - 30, y1 + 52), xi = (P[2][0] + P[3][0]) / 2; LP = [[P[4][0], y1 + B], [P[4][0], yl], [xi, yl], [xi, y1]]; lab = [(P[4][0] + xi) / 2, yl + 18, 'center']; }
    x.globalAlpha = .9; seg(LP, r.byp); x.globalAlpha = 1;
    x.font = FU; x.fillStyle = CC.ink2; x.textAlign = lab[2]; x.textBaseline = 'middle';
    if (ph) x.fillText('loop', lab[0], lab[1]);
    else { x.fillText('bypass loop  ', lab[0], lab[1]); x.textAlign = 'left'; x.font = FM; x.fillStyle = CC.ink; x.fillText(fmt(r.byp, 2) + ' kg/s', lab[0] + 2, lab[1]); }
    names.forEach((n, i) => { const [px, py] = P[i]; x.fillStyle = CC.raise; x.strokeStyle = i === 4 ? CC.fuel : CC.ink3; x.lineWidth = i === 4 ? 2 : 1.5; x.beginPath(); x.roundRect ? x.roundRect(px - B, py - B, 2 * B, 2 * B, 7) : x.rect(px - B, py - B, 2 * B, 2 * B); x.fill(); x.stroke();
      if (i === 4) { x.fillStyle = CC.fuel; x.fillRect(px - 10, py + 6, 20 * p.fmv, 4); }
      if (i === 2 && p.iceBlock) { x.fillStyle = '#dfe9f5'; x.fillRect(px - 9, py - 9, 18, 18); }
      const below = ph && i >= 4; x.font = i === 4 ? FU6 : FU; x.fillStyle = i === 4 ? CC.ink : CC.ink2; x.textAlign = 'center'; x.textBaseline = below ? 'top' : 'bottom';
      x.fillText(ph && i === 1 ? 'Boost' : n, px, below ? py + B + 5 : py - B - 5); });
    /* a few values, from fixed slots */
    x.font = FM; x.fillStyle = CC.ink; x.textAlign = 'center'; x.textBaseline = 'top';
    if (!ph) { [[0, fmt(p.tTank) + ' °C'], [1, fmt(r.pBoost, 1) + ' bar'], [2, fmt(r.pLP, 1) + ' bar'], [3, fmt(r.pHP, 0) + ' bar'], [5, fmt(r.mE, 2) + ' kg/s'], [6, fmt(r.pNozzle, 1) + ' bar']].forEach(([i, t]) => x.fillText(t, P[i][0], y1 + B + 6)); }
    x.textBaseline = 'alphabetic';
    if (r.short) { x.fillStyle = CC.accT; x.font = FU6; x.textAlign = 'center'; x.fillText("PUMP CAN'T KEEP UP", w / 2, H - 6); }
  }
  function upd() {
    const r = fuelSim.calc(); st.last = r;
    hud.set('eng', fmt(r.mE, 2) + ' kg/s'); hud.set('byp', fmt(r.byp, 2) + ' kg/s'); hud.set('dp', fmt(r.dp / 1e5, 1) + ' bar'); kv.set('tf', fmt(r.tFuel, 0) + ' °C'); kv.set('php', fmt(r.pHP, 0) + ' bar');
    let t;
    if (r.blocked) t = `The valve is ${fmt(100 * p.fmv)}% open and the engine is getting <b>${fmt(r.mE, 2)} kg/s</b>. Something upstream is blocked.`;
    else if (r.short) t = `Valve ${fmt(100 * p.fmv)}%: <b>the pump can't keep up.</b> All it has (${fmt(r.mE, 3)} kg/s) goes to the engine and nothing is left to go round.`;
    else if (!p.reg) t = `<b>Regulator off:</b> flow ${fmt(r.mE, 2)} kg/s now follows pump speed. Move the core speed and watch it change although you didn't touch the valve.`;
    else t = `Valve ${fmt(100 * p.fmv)}%: <b>${fmt(r.mE, 2)} kg/s to the engine</b>, ${fmt(r.byp, 2)} kg/s going round the loop.`;
    if (st.sweep != null) t = st.sweepKind === 'to' ? `<b>Watch the engine flow: ${fmt(r.mE, 2)} kg/s.</b> It didn't move. The loop (${fmt(r.byp, 2)} kg/s) took up all the change.` : (p.reg ? 'Sweeping core speed. With the regulator on, the engine flow holds steady.' : `Sweeping core speed. Try to hold 0.60 kg/s with the valve: now <b>${fmt(r.mE, 2)}</b>.`);
    F.fb(t);
    if (p.n2 <= .16 && p.etaV <= .56 && p.etaV >= .54 && p.fmv >= .99) F.fb(`At 15% N2 and 55% pump efficiency: <b>${fmt(r.mE, 3)} kg/s</b>. ${r.mE >= .09 ? 'Just enough to relight. Now wear it to 45%.' : 'Not enough.'}`);
    if (p.n2 <= .16 && p.etaV <= .46 && p.fmv >= .99) { F.fb(`At 45% pump efficiency: <b>${fmt(r.mE, 3)} kg/s</b>. ${r.mE < .09 ? 'Below the 0.09 kg/s a relight needs. This is the moment that sizes the pump.' : ''}`); markTried(s.id, 'relight'); }
    if (Math.abs(r.mE - 1.2) <= .02 && p.n2 >= .99) F.first('Hold it there for a second: I\'ll move the core speed myself.', 'next');
    cv.draw();
  }
  F.onReset = () => { fuelSim.reset(); p.fmv = .40; p.n2 = .90; sV.set(40); sN.set(90); tReg.set(true); sE.set(100); sT.set(15); bIce.setAttribute('aria-pressed', 'false'); st.sweep = null; upd(); };
  upd();
  return {
    tick(dt) {
      if (st.sweep != null) {
        st.sweep += dt; const T = st.sweepKind === 'to' ? 6 : 10, k = st.sweep / T;
        const lo = st.sweepKind === 'to' ? .80 : .60; p.n2 = 1 - (1 - lo) * Math.sin(Math.PI * clamp(k, 0, 1)); sN.set(Math.round(p.n2 * 100));
        if (k >= 1) { const kind = st.sweepKind; st.sweep = null; if (kind === 'to') { markTried(s.id, 'to'); F.first('Now switch the regulator off and press <b>Sweep the core speed</b>.', 'next'); } else if (!p.reg) markTried(s.id, 'noreg'); }
        upd();
      } else if (this.visible) cv.draw();
      const r = st.last;
      if (r && r.mE >= 1.18 && r.mE <= 1.22 && st.sweep == null && p.n2 >= .99 && !(PROG.tried[s.id] || []).includes('to')) { st.holdT += dt; if (st.holdT > 1) { st.holdT = 0; startSweep('to'); } } else st.holdT = 0;
    },
    world(w) { const r = st.last || fuelSim.calc(); w.n2 = p.n2; w.n1 = n1SS(Math.max(.6, p.n2)) * Math.min(1, p.n2 / .6); w.wf = r.mE; w.fuel.fmv = p.fmv; w.fuel.mdotPump = r.pump; w.fuel.mdotEngine = r.mE; w.fuel.mdotBypass = r.byp; w.fuel.pHP = r.pHP; w.fuel.pNozzle = r.pNozzle; w.fuel.tFuel = r.tFuel; w.fuel.ice = p.iceBlock ? 1 : 0; w.egt = egtSS(Math.max(.6, p.n2)); w.sel = 'hmu'; },
    destroy() { fuelSim.reset(); }
  };
};

/* ================= Bench 3: Start one ================= */
HELP.start = ['Three switches, in order: Starter air, Ignition, Fuel. Or open More to try and pick Auto to watch me do it.', 'The start: speed and exhaust temperature against time. Tug of war: the starter and the engine\'s drag pulling against each other.'];
const hudLab = (K, k, t) => { const v = $(`[data-k="${k}"]`, K.el); if (v) v.previousElementSibling.textContent = t; };
BENCHES.start = (F, s) => {
  const S3 = startSim; S3.reset('normal', false);
  const st = { speed: 2, runs: 0, peaks: [], tab: 0, coolT: 0, tiredLit: false, cutOK: false, weakT: 0 };
  F.tabs(['The start', 'Tug of war'], i => { st.tab = i; c1.cv.parentNode.hidden = i !== 0; c2.cv.parentNode.hidden = i !== 1; (i ? c2 : c1).draw(); });
  const c1 = chartIn(F.stage, { h: stageH(200, 260), minH: 120, label: 'The start, second by second: core speed and exhaust temperature', x: { min: 0, max: 90, title: 'time (s)' }, y: { min: 0, max: 1000, title: 'EGT (°C) · N2 ×10 (%)', ticks: 4 }, pad: { l: 54, b: 40 }, render: draw1 });
  const c2 = chartIn(F.stage, { h: stageH(200, 260), minH: 120, label: 'Torque against core speed', x: { min: 0, max: 70, title: 'N2 (%)' }, y: { min: -40, max: 70, title: 'torque (units)', ticks: 3 }, pad: { l: 44, b: 40 }, render: draw2 });
  c2.cv.parentNode.hidden = true;
  const hud = F.hud([['n', 'Core speed N2'], ['egt', 'EGT', 'tp'], ['pk', 'Peak EGT']]);
  F.first('<b>Starter air</b> on. <b>Ignition</b> at about 16%. <b>Fuel</b> when there\'s enough air.');
  const big = h('div', { cls: 'big3', style: 'margin-top:10px' });
  const mkBig = (lab, key) => { const b = h('button', { type: 'button', cls: 'bbtn', 'aria-pressed': 'false' }, `${lab}<small>OFF</small>`); b.addEventListener('click', () => { if (S3.auto) return; const on = !S3[key]; if (key === 'starter') { S3.starter = on; if (on && S3.n < S3.cutout()) S3.cut = false; } else S3[key] = on; if (key === 'fuel' && on) st.fuelOnAt = S3.n; refreshBig(); }); big.appendChild(b); return b; };
  const bSt = mkBig('Starter air', 'starter'), bIg = mkBig('Ignition', 'ign'), bFu = mkBig('Fuel', 'fuel');
  F.body.appendChild(big);
  const igRow = h('div', { cls: 'ctl' }); const igSel = mkSeg([['A', 'Igniter A'], ['B', 'Igniter B']], 'A', v => { S3.igSel = v; }, 'Igniter'); igRow.appendChild(igSel.el); F.body.appendChild(igRow);
  const pred = mkPredict('if I add fuel earlier (at lower speed), the start will be...', ['Faster', 'About as fast, much hotter', 'Cooler'], 1, 'Too little air for the fuel: the flame runs far hotter. Try it: fuel at 25%, then at 15%.', () => markTried(s.id, 'predict'));
  F.body.appendChild(pred);
  const M = F.more('More to try: other days, Auto, time speed');
  const selScen = h('select', { 'aria-label': 'Scenario', cls: 'bbtn', style: 'background:var(--stage-raise);appearance:auto;max-width:100%' }); Object.keys(SCEN3).forEach(k => selScen.appendChild(h('option', { value: k }, SCEN3[k].name)));
  const r1 = h('div', { cls: 'ctl' }); r1.appendChild(h('span', { cls: 'lbl' }, 'SCENARIO')); r1.appendChild(selScen); M.appendChild(r1);
  const mode = mkSeg([['you', 'You run it'], ['auto', 'Auto: watch me']], 'you', () => restart(), 'Who runs the start');
  const spd = mkSeg([['1', '×1'], ['2', '×2'], ['4', '×4']], '2', v => st.speed = +v, 'Time speed');
  const r2 = h('div', { cls: 'ctl' }); r2.appendChild(mode.el); r2.appendChild(spd.el); M.appendChild(r2);
  const kv = mkKV([['idle', 'Time to idle'], ['bow', 'Rotor bow']]); M.appendChild(kv.el);
  selScen.addEventListener('change', () => restart());
  function refreshBig() { [[bSt, S3.starter && !S3.cut], [bIg, S3.ign], [bFu, S3.fuel]].forEach(([b, on]) => { b.setAttribute('aria-pressed', String(!!on)); $('small', b).textContent = on ? 'ON' : 'OFF'; b.disabled = S3.auto; }); igRow.hidden = selScen.value !== 'igniter'; }
  function restart() { S3.reset(selScen.value, mode.get() === 'auto'); st.coolT = 0; st.tiredLit = false; st.cutOK = false; st.weakT = 0; igSel.set('A'); hudLab(hud, 'pk', selScen.value === 'quick' ? 'Rotor bow' : 'Peak EGT'); refreshBig(); c1.draw(); c2.draw(); }
  function draw1(C) {
    const H = S3.hist; const t1 = Math.max(90, S3.t); C.x.min = t1 - 90; C.x.max = t1;
    C.hline(725, 'limit 725 °C');
    const help = H.filter(q => q.st); if (help.length) C.vband(help[0].t, help[help.length - 1].t, { fill: 'rgba(63,156,255,.08)' });
    const pe = H.map(q => [q.t, q.egt]), pn = H.map(q => [q.t, q.n * 1000]);
    C.line(pe, { color: CC.temp }); C.line(pn, { color: CC.ink });
    if (H.length) { C.endLabel(pe, 'EGT ' + fmt(S3.egtShown || S3.egt, 0), CC.temp); C.endLabel(pn, 'N2 ' + fmt(100 * S3.n, 0) + '%', CC.ink); }
    else C.tag('Press Starter air', (C.x.min + C.x.max) / 2, 500, { align: 'center', color: CC.ink3 });
    H.filter(q => q.ev).forEach(q => { C.vline(q.t, null, { color: CC.ink3, width: 1 }); C.tag(q.ev, q.t, C.y.max * .86, { color: CC.ink2, align: 'center', halo: true }); });
  }
  function draw2(C) {
    const sc = S3.sc; C.vband(0, 16, { hatch: true, fill: 'rgba(255,79,0,.10)' }); C.tag('too early: hot', 1, -30, { color: CC.accT, halo: true });
    const Tst = n => 63.6 * sc.p * Math.max(0, 1 - n / .6), drag = n => 8 + 330 * n * n;
    const lit = n => n < .1 ? NaN : interp(n, START_N, START_T) + sc.shift + (S3.phi - 1) * 8 * n;
    C.hline(0, null, { color: CC.line, dash: false, width: 1 });
    const a = C.fn(v => Tst(v / 100), { color: CC.cold }), b = C.fn(v => drag(v / 100), { color: CC.ink2, dash: true }), c = C.fn(v => lit(v / 100), { color: CC.temp });
    C.endLabel(c, 'lit engine', CC.temp); C.endLabel(b.filter(p => p[1] < C.y.max), 'drag (unlit)', CC.ink2); C.tag('starter', 30, Tst(.3) + 9, { color: CC.cold, halo: true });
    const mm = S3.maxMotoring() * 100; C.dot(mm, Tst(mm / 100), { r: 4, color: CC.ink2 }); C.vline(mm, null, { color: CC.ink3, width: 1 }); C.tag('max motoring ' + fmt(mm, 0) + '%', mm - 1, -30, { color: CC.ink2, align: 'right', halo: true });
    const q = S3.torque(S3.n); C.dot(S3.n * 100, S3.lit ? q.Te : q.Tst, { r: 6, color: CC.acc, ring: CC.ink });
  }
  F.onReset = restart;
  restart();
  let lastResult = null, acc = 0;
  return {
    tick(dt) {
      const sub = dt * st.speed; acc += sub;
      while (acc >= .02) {
        acc -= .02; const wasLit = S3.lit, wasFuel = S3.fuel;
        S3.step(.02);
        if (!S3.hist.length || S3.t - S3.hist[S3.hist.length - 1].t >= .2 || !wasLit && S3.lit) { S3.hist.push({ t: S3.t, n: S3.n, egt: S3.egtShown, st: S3.starter && !S3.cut, ev: !wasLit && S3.lit ? 'light-off' : null }); if (S3.hist.length > 900) S3.hist.shift(); }
        if (selScen.value === 'tired' && !S3.auto) { if (S3.lit) st.tiredLit = true; if (st.tiredLit && wasFuel && !S3.fuel && S3.peak < 725) st.cutOK = true; if (st.cutOK && S3.starter && !S3.cut && !S3.fuel) st.coolT += .02; if (st.coolT >= 20) markTried(s.id, 'tired'); }
        if (selScen.value === 'weak' && S3.starter && !S3.cut) { st.weakT += .02; if (st.weakT > 20) markTried(s.id, 'weak'); }
      }
      if (S3.result && S3.result !== lastResult) {
        lastResult = S3.result; st.runs++; st.peaks.push([st.fuelOnAt != null ? st.fuelOnAt : S3.fuelOnN, S3.peak]);
        if (S3.result === 'clean' && !S3.auto) { markTried(s.id, 'normal'); const m = 725 - S3.peak; if (!PROG.best.start || m > PROG.best.start) { PROG.best.start = Math.round(m); saveProg(); } }
        if (S3.result === 'clean' && selScen.value === 'quick') markTried(s.id, 'bow');
        F.first(S3.result === 'clean' ? 'Reset, then try fuel earlier (15%) or later (30%). Then other days under More to try.' : 'Reset and try again: more air before the fuel.', 'next');
      }
      if (!S3.result) lastResult = null;
      hud.set('n', fmt(100 * S3.n, 1) + '%'); hud.set('egt', fmt(S3.egtShown, 0) + ' °C', S3.egtShown > 725 ? 'hot' : 'tp');
      if (selScen.value === 'quick') hud.set('pk', fmt(100 * S3.bow, 0) + '%' + (S3.vibr > .2 ? ' shaking' : ''), S3.bow > .35 ? 'hot' : ''); else hud.set('pk', fmt(S3.peak, 0) + ' °C', S3.peak > 725 ? 'hot' : '');
      kv.set('idle', S3.idleT != null ? fmt(S3.idleT, 1) + ' s' : '---'); kv.set('bow', fmt(100 * S3.bow, 0) + '%', S3.bow > .35 ? 'hot' : '');
      refreshBig();
      let t;
      if (S3.result === 'rub') t = '<b>RUB: blade tips touching the casing.</b> The shaft was still bowed. Motor it longer next time: wait for the bow to fall below 35%.';
      else if (S3.result === 'clean') t = `<b>Clean start.</b> Idle in ${fmt(S3.idleT, 1)} s, peak EGT ${fmt(S3.peak, 0)} °C: ${fmt(725 - S3.peak, 0)} °C of margin.` + (st.peaks.length >= 2 ? ` Your fuel-on speeds and peaks: ${st.peaks.slice(-3).map(q => fmt(100 * (q[0] || 0), 0) + '% → ' + fmt(q[1], 0) + ' °C').join(', ')}.` : '');
      else if (S3.result === 'hot' || (S3.peak > 725 && !S3.result)) t = `<b>Hot start.</b> Peak ${fmt(S3.peak, 0)} °C, over the 725 °C limit. ${S3.aborted ? 'I cut the fuel.' : 'Fuel off, now.'} Too much fuel for too little air.`;
      else if (S3.result === 'hung') t = '<b>Hung start.</b> Lit, but not accelerating. I cut the fuel before it overheated.';
      else if (S3.result === 'wet') t = '<b>No light.</b> Fuel is pooling in the combustor: a wet start. ' + (S3.sc.deadA ? 'Is the igniter working? Cut fuel, motor for 15 s to blow it out, then try the other igniter.' : '');
      else if (S3.msg) t = S3.msg;
      else if (!S3.starter && S3.n < .01) t = S3.auto ? 'Auto: I run the sequence.' : 'Engine cold and still. Air first: the starter spins the core so there\'s air to burn.';
      else if (S3.fuel && !S3.lit) t = S3.sc.deadA && S3.igSel === 'A' && S3.ign ? 'Fuel and ignition on, no temperature rise. Something is wrong.' : 'Fuel on. Waiting for light-off...';
      else if (S3.lit && !S3.idleT) t = `<b>Lit.</b> Starter and flame pull together: N2 ${fmt(100 * S3.n, 0)}%, EGT ${fmt(S3.egtShown, 0)} °C.`;
      else t = `Motoring: N2 ${fmt(100 * S3.n, 1)}%. The starter alone tops out at ${fmt(100 * S3.maxMotoring(), 0)}%.`;
      F.fb(t);
      if (this.visible) (st.tab ? c2 : c1).draw();
      c1.aria(`N2 ${fmt(100 * S3.n, 0)}%, EGT ${fmt(S3.egtShown, 0)} °C, peak ${fmt(S3.peak, 0)} °C`);
    },
    world(w) { w.n2 = S3.n; w.n1 = .2 * S3.n / .6; w.egt = S3.egtShown; w.wf = S3.fuel ? .02 + .14 * S3.phi * clamp(S3.n / .6, .2, 1) : 0; w.start.sav = S3.starter && !S3.cut ? 1 : 0; w.start.ign = S3.ign ? 1 : 0; w.start.fuelOn = S3.fuel ? 1 : 0; w.start.lit = S3.lit ? 1 : 0; w.start.bow = S3.bow; w.start.air = w.start.sav; w.mode = S3.lit ? (S3.n >= .595 ? 'IDLE' : 'START') : S3.starter ? 'START' : 'OFF'; w.lit = S3.lit; w.fuel.mdotEngine = w.wf; w.sel = 'starter'; },
    destroy() { startSim.reset('normal', false); }
  };
};

/* ================= Bench 4: Hold idle ================= */
HELP.loop = ['Step 1: you are the controller. Hold the speed on the dashed line with the fuel slider (or Left/Right keys) while loads come and go.', 'Step 2: watch one rule (P), then two (P and I), fly the same 25 seconds. Step 3: tune a PI controller yourself and read overshoot, settling time and leftover error.'];
BENCHES.loop = (F, s) => {
  const G = makeLoop(); const T = makeLoop();
  const st = { mode: 0, game: null, pRun: null, iRun: null, run: null, sawTOring: false, awOffBig: false, unlocked: (PROG.tried[s.id] || []).includes('game') ? 3 : 1 };
  const tabs = F.tabs(['1 · You fly', '2 · P and I', '3 · Tune'], i => { st.mode = i; show(); });
  const cg = chartIn(F.stage, { h: stageH(190, 250), minH: 120, label: 'Holding idle by hand: target and core speed', x: { min: 0, max: 25, title: 'time (s)' }, y: { min: 54, max: 66, title: 'N2 (%)', ticks: 3 }, pad: { l: 40, b: 40 }, render: drawGame });
  const ct = chartIn(F.stage, { h: stageH(190, 190), minH: 120, label: 'Step response: target and core speed', x: { min: 0, max: 8, title: 'time (s)' }, y: { min: -5, max: 20, title: 'N2 change (%)', ticks: 3 }, pad: { l: 40, b: 40 }, render: drawT });
  const cuHost = benchPhone() ? h('div') : F.stage, cu = chartIn(cuHost, { h: stageH(80, 90), minH: 56, label: 'Fuel command with its limits', x: { min: 0, max: 8, title: '' }, y: { min: -25, max: 60, title: '', ticks: 0 }, pad: { l: 40, b: 6, t: 6 }, render: drawU });
  const hud = F.hud([['a', 'Target'], ['b', 'You'], ['c', 'Your error']]);
  /* step bodies */
  const m1 = h('div'), m2 = h('div'), m3 = h('div'), lock = h('div', { cls: 'predict', style: 'margin-top:10px' }); [m1, m2, m3, lock].forEach(e => F.body.appendChild(e));
  const sFuel = mkSlider('Fuel (your hand)', -10, 10, .1, 0, v => fmtS(v, 1), v => { if (st.game) G.manual = v; }, { say: v => 'fuel ' + v.toFixed(1) });
  const bPlay = mkBtn('Play 25 seconds', () => startGame());
  const r1 = h('div', { cls: 'bk-row' }); r1.appendChild(bPlay); m1.appendChild(r1); m1.appendChild(h('div', { cls: 'ctl col1' })).appendChild(sFuel.el);
  const bP = mkBtn('Let P do it', () => replay('P'), 'big'), bI = mkBtn('Add I', () => replay('PI'), 'big');
  const r2 = h('div', { cls: 'bk-row' }); r2.appendChild(bP); r2.appendChild(bI); m2.appendChild(r2); m2.appendChild(h('p', { cls: 'bk-note' }, 'Same 25 seconds, same loads. P: fuel = 5 × error. P and I: add Ki = 2 that remembers the error.'));
  const pred = mkPredict('doubling the gain of a controller makes the engine...', ['Settle twice as fast', 'Faster at first, then it overshoots and swings', 'No different'], 1, 'Faster at first; keep going and it overshoots, then swings, then swings wider. The limit is the delay in the loop.', () => markTried(s.id, 'predict'));
  const op = mkSeg([['idle', 'Idle'], ['cruise', 'Cruise'], ['takeoff', 'Take‑off']], 'idle', v => { T.p.tau = OP4[v]; }, 'Operating point');
  const sKp = mkSlider('Kp', 0, 30, .1, 5, v => fmt(v, 1), v => T.p.Kp = v), sKi = mkSlider('Ki (per s)', 0, 30, .1, 2, v => fmt(v, 1), v => T.p.Ki = v), sKd = mkSlider('Kd (s)', 0, 1, .01, 0, v => fmt(v, 2), v => T.p.Kd = v);
  const sTs = mkSlider('Frame time', 10, 200, 5, 20, v => v + ' ms', v => T.p.Ts = v / 1000);
  const tAw = mkToggle('Anti-windup', false, v => T.p.aw = v);
  const r3 = h('div', { cls: 'bk-row' }); r3.appendChild(mkBtn('Step +10%', () => runT({ r: 10 }), 'big')); r3.appendChild(mkBtn('Load on', () => runT({ r: 0, d: -10 }))); m3.appendChild(r3);
  const c3 = h('div', { cls: 'ctl col1' }); [sKp.el, sKi.el].forEach(e => c3.appendChild(e)); m3.appendChild(c3);
  const c3b = h('div', { cls: 'ctl' }); c3b.appendChild(op.el); m3.appendChild(c3b); m3.appendChild(pred);
  const M = F.more('More to try: the big step, windup, D and frame time');
  const mr = h('div', { cls: 'bk-row' }); mr.appendChild(mkBtn('Big step +40%', () => { if (st.mode !== 2) tabs.set(2); runT({ r: 40 }); })); mr.appendChild(tAw.el); M.appendChild(mr);
  const mc = h('div', { cls: 'ctl col1' }); mc.appendChild(sKd.el); mc.appendChild(sTs.el); M.appendChild(mc);
  if (benchPhone()) { M.appendChild(h('p', { cls: 'lbl', style: 'margin:12px 0 0' }, 'FUEL COMMAND, LAST STEP')); M.appendChild(cuHost); }
  Object.assign(T.p, { Kp: 5, Ki: 2, Kd: 0, tau: 2.5, Ts: .02, aw: false });
  function dist(seed) { const r = rng(seed); const ev = []; let t = 2 + 2 * r(), d = 0; while (t < 25) { d = d === 0 ? (r() < .5 ? 3 : -3) : (r() < .35 ? -d : 0); ev.push([t, d]); t += 4 + 3 * r(); } return ev; }
  function startGame() { G.reset({ tau: 2.5, Kp: 0, Ki: 0, Kd: 0, Ts: .02 }); G.manual = 0; sFuel.set(0); st.game = { t: 0, k: 0, ev: dist(Date.now() & 0xffff), tr: [] }; st.pRun = st.iRun = null; sFuel.inp.focus(); F.first('Hold the solid line on the dashed one with <b>Fuel (your hand)</b>.', 'next'); F.fb('Loads will switch on and off. <b>Hold 60%.</b>'); }
  function simAuto(ev, Kp, Ki) { const L2 = makeLoop(); L2.reset({ tau: 2.5, Kp, Ki, Kd: 0, Ts: .02, aw: true }); const tr = []; let k = 0; for (let t = 0; t < 25; t += .02) { while (k < ev.length && ev[k][0] <= t) { L2.d = ev[k][1]; k++; } L2.step(.02); tr.push([L2.t, 60 + L2.n]); } return tr; }
  const after5 = tr => tr.filter(q => q[0] >= 5), rms = tr => { const a = after5(tr); return Math.sqrt(a.reduce((s, q) => s + Math.pow(q[1] - 60, 2), 0) / Math.max(1, a.length)); };
  const steadyErr = tr => { const a = after5(tr); return a.reduce((s, q) => s + Math.abs(q[1] - 60), 0) / Math.max(1, a.length); };
  function replay(kind) {
    if (!st.game || !st.game.done) return; const tr = simAuto(st.game.ev, 5, kind === 'PI' ? 2 : 0);
    if (kind === 'P') { st.pRun = tr; bI.disabled = false; F.fb(`You: <b>±${fmt(st.game.rms, 1)}%</b>. Me with one rule (fuel = 5 × error): <b>±${fmt(rms(tr), 1)}%</b>, but a leftover error of about ${fmt(steadyErr(tr), 1)}%. Let's fix that.`); F.first('Press <b>Add I</b>.', 'next'); }
    else { st.iRun = tr; F.fb(`<b>Add a little integral (Ki = 2): the leftover is gone.</b> ±${fmt(rms(tr), 2)}%. That's the heart of this stop.`); markTried(s.id, 'game'); unlock(3); F.first('Step 3 is open: <b>tune it yourself</b>.', 'next'); }
    hud.set('b', fmt(rms(tr), 2) + '%'); cg.draw();
  }
  function unlock(n) { st.unlocked = Math.max(st.unlocked, n); show(); }
  function drawGame(C) {
    C.hline(60, 'target 60%', { color: CC.ink2, labelColor: CC.ink2 });
    const g = st.game;
    if (g) { g.ev.forEach(e => { if (e[0] <= g.t) C.vline(e[0], e[1] < 0 ? 'load on' : e[1] > 0 ? 'load off' : '', { color: CC.line, labelColor: CC.ink3 }); }); C.line(g.tr, { color: CC.ink }); if (g.tr.length) C.endLabel(g.tr, 'you', CC.ink); }
    else C.tag('Press Play, then hold 60%', 12.5, 57, { align: 'center', color: CC.ink3 });
    if (st.mode === 1 && st.pRun) { C.line(st.pRun, { color: CC.a }); C.endLabel(st.pRun, 'P', CC.a); }
    if (st.mode === 1 && st.iRun) { C.line(st.iRun, { color: CC.fuel }); C.endLabel(st.iRun, 'P + I', CC.fuel); }
  }
  function runT(o) {
    T.reset(); T.r = o.r; T.d = 0; const dt = .01, tr = [];
    for (let t = 0; t < 8; t += dt) { if (o.d && t >= .5) T.d = o.d; T.step(dt); tr.push([T.t, T.n, T.u]); if (Math.abs(T.n) > 1e4) break; }
    const ref = o.r || 0; const a = ref ? T.analyse(tr, ref) : T.analyse(tr.map(q => [q[0], q[1] + 10, q[2]]), 10);
    st.run = { tr, a, r: ref, d: o.d, t0: now() };
    ct.y.min = o.r === 40 ? -10 : o.d ? -12 : -5; ct.y.max = o.r === 40 ? 70 : o.d ? 6 : 20;
    const os = a.overshoot, set = a.settle, lo = Math.abs(a.leftover) * 100;
    hud.set('a', fmt(os, 1) + '%', os > 10 ? 'hot' : ''); hud.set('b', set == null ? 'never' : fmt(set, 2) + ' s'); hud.set('c', fmt(lo, 1) + '%');
    ct.aria(`Step response: overshoot ${fmt(os, 0)}%, ${set == null ? 'never settled' : 'settled in ' + fmt(set, 1) + ' s'}, verdict ${a.verdict}`);
    const opn = op.get();
    let t = `<b>${a.verdict}.</b> Overshoot ${fmt(os, 1)}%, settling ${set == null ? 'never' : fmt(set, 2) + ' s'}, leftover ${fmt(lo, 1)}%.`;
    if (a.verdict === 'Unstable') t = "<b>Unstable.</b> I've stopped it there. On a real engine that's a surge or an overspeed.";
    else if (T.p.Ki === 0 && o.r && lo > 1) t += ` With P alone the leftover is 1/(1 + Kp) = ${fmt(100 / (1 + T.p.Kp), 0)}% of the step.`;
    F.fb(t);
    if (opn === 'idle' && o.r === 10 && os < 5 && set != null && set < 2 && lo < .2) markTried(s.id, 'beat');
    if (opn === 'idle' && T.p.Ki === 0 && o.r === 10 && a.sustained && Math.abs(T.p.Kp - 27) / 27 < .15) { markTried(s.id, 'ku'); F.fb(t + ` Kp ${fmt(T.p.Kp, 1)}: the swing neither grows nor dies. That's the ultimate gain.`); }
    if (opn === 'takeoff' && (a.verdict === 'Ringing' || a.verdict === 'Unstable')) st.sawTOring = true;
    if (opn === 'takeoff' && st.sawTOring && o.r === 10 && os < 10 && set != null && set < 2) markTried(s.id, 'sched');
    if (o.r === 40 && !T.p.aw && os > 20) { st.awOffBig = true; F.fb(t + ' The fuel hit its limit and the integrator kept piling up error: <b>windup</b>. Switch anti-windup on.'); }
    if (o.r === 40 && T.p.aw && st.awOffBig && os < 5) { markTried(s.id, 'wind'); F.fb(t + ' Anti-windup: the integrator stops piling up while the fuel is at its limit.'); }
  }
  function drawT(C) {
    const R = st.run; if (!R) { C.tag('Press Step +10%', 4, (C.y.min + C.y.max) / 2, { align: 'center', color: CC.ink3 }); return; }
    const k = S.rm ? 1 : clamp((now() - R.t0) / 2000, 0, 1), n = Math.max(2, Math.round(R.tr.length * k)), tr = R.tr.slice(0, n);
    C.band(R.r - .02 * Math.max(1, Math.abs(R.r || 10)), R.r + .02 * Math.max(1, Math.abs(R.r || 10)), { fill: 'rgba(244,241,234,.06)' });
    C.line([[0, R.r], [8, R.r]], { color: CC.ink2, dash: true, width: 1.5 }); C.tag('target', 7.9, R.r, { align: 'right', color: CC.ink2, dy: -10, halo: true });
    const pts = tr.map(q => [q[0], q[1]]); C.line(pts, { color: CC.ink }); C.endLabel(pts, 'N2', CC.ink);
  }
  function drawU(C) {
    C.hline(55, null, { width: 1 }); C.hline(-20, null, { width: 1 }); C.tagPx('fuel command, limits dashed', C.pad.l + 4, 10, { color: CC.ink3, halo: true });
    const R = st.run; if (!R) return; const k = S.rm ? 1 : clamp((now() - R.t0) / 2000, 0, 1), n = Math.max(2, Math.round(R.tr.length * k));
    C.line(R.tr.slice(0, n).map(q => [q[0], q[2]]), { color: CC.fuel });
  }
  function show() {
    const m = st.mode, ok = m < st.unlocked || m === 0;
    m1.hidden = m !== 0; m2.hidden = !(m === 1 && ok); m3.hidden = !(m === 2 && ok); lock.hidden = ok;
    if (!ok) { lock.innerHTML = `<p class="pq">Finish step ${st.unlocked} to unlock this.</p><p class="pr" style="margin:0 0 8px">${m === 1 ? 'Fly the 25 seconds yourself first: you need to feel the delay before you watch me beat it.' : 'Watch P, then P and I, fly your 25 seconds first. Then the knobs mean something.'}</p>`; lock.appendChild(mkBtn('Skip ahead anyway', () => unlock(3))); }
    cg.cv.parentNode.hidden = m === 2; ct.cv.parentNode.hidden = m !== 2; if (!benchPhone()) cu.cv.parentNode.hidden = m !== 2;
    bP.disabled = !(st.game && st.game.done); bI.disabled = !st.pRun;
    [['a', m === 2 ? 'Overshoot' : 'Target'], ['b', m === 2 ? 'Settling (2%)' : m === 1 ? 'Error (rms)' : 'You'], ['c', m === 2 ? 'Leftover' : 'Your error']].forEach(q => hudLab(hud, q[0], q[1]));
    if (m < 2) { hud.set('a', '60.0%'); hud.set('b', '---'); hud.set('c', st.game && st.game.done ? '±' + fmt(st.game.rms, 1) + '%' : '---'); }
    else ['a', 'b', 'c'].forEach(k => hud.set(k, '---', ''));
    if (m === 0 && !st.game) F.first('Press <b>Play 25 seconds</b>, then hold 60% with <b>Fuel (your hand)</b>.');
    if (m === 2 && ok) F.first('Press <b>Step +10%</b>. Then raise Kp and step again.');
    F.fit(); requestAnimationFrame(() => { cg.draw(); ct.draw(); cu.draw(); });
  }
  F.onReset = () => { st.game = null; st.pRun = st.iRun = null; st.run = null; sKp.set(5, true); sKi.set(2, true); sKd.set(0, true); sTs.set(20, true); tAw.set(false); T.p.aw = false; op.set('idle'); T.p.tau = 2.5; tabs.set(0, true); st.mode = 0; show(); F.fb('Reset. Fly step 1 first, then tune.'); };
  show(); F.fb('Idle is 60% core speed. Every load (a pump, a generator) drags it down; every load off lets it run up. <b>You are the controller.</b>');
  return {
    depth(d) { sKd.el.hidden = d < 3; sTs.el.hidden = d < 4; },
    tick(dt) {
      const g = st.game;
      if (g && !g.done) {
        g.t += dt; while (g.k < g.ev.length && g.ev[g.k][0] <= g.t) { G.d = g.ev[g.k][1]; g.k++; }
        G.step(dt); g.tr.push([g.t, 60 + G.n]);
        if (st.mode === 0) { hud.set('b', fmt(60 + G.n, 1) + '%'); const e = G.n; hud.set('c', fmtS(e, 1) + '%', Math.abs(e) > 1 ? 'hot' : ''); }
        if (g.t >= 25) { g.done = true; g.rms = rms(g.tr); unlock(2); F.fb(`<b>Done. You kept it within ±${fmt(g.rms, 1)}%.</b> Now watch me do the same 25 seconds.`); F.first('Open <b>2 · P and I</b> and press <b>Let P do it</b>.', 'next'); hud.set('c', '±' + fmt(g.rms, 1) + '%', ''); }
        cg.draw();
      }
      if (st.run && this.visible && now() - st.run.t0 < 2100) { ct.draw(); if (cu.cv.isConnected) cu.draw(); }
    },
    world(w) {
      let n = 0;
      if (st.mode === 0 && st.game && !st.game.done) n = G.n;
      else if (st.run) { const k = clamp((now() - st.run.t0) / 2000, 0, 1), q = st.run.tr[Math.min(st.run.tr.length - 1, Math.round(k * (st.run.tr.length - 1)))]; n = q ? q[1] - st.run.r : 0; }
      w.loop.n = clamp(n, -30, 30); w.loop.active = 1; w.n2 = .6 + .003 * clamp(n, -30, 30) * 3; w.n1 = n1SS(Math.max(.6, w.n2)); w.sel = 'sN2';
    }
  };
};

/* ================= Bench 5: The virtual rig ================= */
HELP.rig = ['Pick where the probe is: room air, the heat gun, ice water or boiling water. The plot logs it at 10 readings a second. Drag the cursor on the plot to read the time constant.', 'Plunge the probe into ice, then into boiling water, to calibrate it.'];
BENCHES.rig = (F, s) => {
  const R = rigSim; R.reset();
  const st = { gunT: null, cursor: 3, iceRead: null, boilRead: null, acc: 0, leadOver: false, leadMatched: false, where: 'air' };
  const rig = chartIn(benchPhone() ? h('div') : F.stage, { h: 76, minH: 60, axes: false, label: 'The rig: heat gun, probe, board and laptop', render: drawRig });
  rig.pad = { l: 0, r: 0, t: 0, b: 0 }; rig.x = { min: 0, max: 1, ticks: 0 }; rig.y = { min: 0, max: 1, ticks: 0 };
  const cp = chartIn(F.stage, { h: stageH(150, 210), minH: 100, label: 'Logged temperature at 10 readings a second', x: { min: 0, max: 60, title: 'time (s)' }, y: { min: 0, max: 340, title: 'reading (°C)', ticks: 3 }, pad: { l: 44, b: 40 }, render: drawPlot });
  cp.addHandle({ name: 'Time cursor', get: () => [st.cursor + cp.x.min, cp.y.min + (cp.y.max - cp.y.min) * .08], set: xv => { st.cursor = clamp(xv - cp.x.min, 0, 60); }, axis: 'x', step: [.1, 0], fmt: () => 'cursor ' + fmt(st.cursor + cp.x.min, 1) + ' s' });
  const hud = F.hud([['rd', 'Reading', 'tp'], ['cur', 'At the cursor'], ['sd', 'Spread, 10 s']]);
  F.first('Pick <b>Heat gun</b> and watch the reading creep up, not jump.');
  const where = mkSeg([['air', 'Room air'], ['gun', 'Heat gun'], ['ice', 'Ice'], ['boil', 'Boiling']], 'air', v => setWhere(v), 'Where the probe is', 'full');
  F.body.appendChild(h('div', { cls: 'ctl' })).appendChild(where.el);
  const rT = h('div', { cls: 'bk-row' }); rT.appendChild(mkBtn('Read τ at the cursor', () => readTau())); F.body.appendChild(rT);
  /* calibration: two known points */
  const cal = h('div', { cls: 'predict', style: 'margin-top:12px' }, `<p class="pq">Calibrate: T<sub style="font-size:14px">true</sub> = a × T<sub style="font-size:14px">read</sub> + b</p><div class="kv" style="margin:0 0 8px"><div><span class="k">Ice reads</span><span class="v" data-k="ice">---</span></div><div><span class="k">Boiling reads</span><span class="v" data-k="boil">---</span></div></div>`);
  const calRow = h('div', { cls: 'ansrow', style: 'margin-top:8px' }, `<label class="lbl" for="calA">a</label><input id="calA" type="number" step="0.001" value="1.000"><label class="lbl" for="calB">b (°C)</label><input id="calB" type="number" step="0.01" value="0.00">`);
  calRow.appendChild(mkBtn('Check', () => checkCal())); calRow.appendChild(mkBtn('Hint', () => F.fb(`Two equations: 0 = a × (ice reading) + b, and ${fmt(R.boil(), 1)} = a × (boiling reading) + b. Subtract to get a, then b. Boiling point falls about 1 °C per 300 m.`)));
  cal.appendChild(calRow); F.body.appendChild(cal);
  const M = F.more('More to try: other probes, altitude, noise, the lead trick');
  const probe = mkSeg(PROBES5.map((p, i) => [String(i), p[0]]), '1', v => { R.probe = +v; }, 'Probe type', 'full');
  M.appendChild(h('div', { cls: 'ctl' })).appendChild(probe.el);
  const sAlt = mkSlider('Altitude of your kitchen (for boiling)', 0, 2000, 50, 0, v => fmt(v) + ' m', v => R.h = v); M.appendChild(h('div', { cls: 'ctl col1' })).appendChild(sAlt.el);
  const hist = chartIn(M, { h: 130, label: 'Histogram of the last 10 s of readings around their mean', x: { min: -1, max: 1, title: 'reading minus mean (°C)', ticks: 4 }, y: { min: 0, max: 1, title: '', ticks: 0 }, pad: { l: 16, b: 40, t: 22 }, render: drawHist });
  const tLead = mkToggle('Lead compensation', false, v => { R.lead = v; if (v) st.leadOnT = R.t; });
  const sTau = mkSlider('Assumed τ', .2, 30, .1, 2.5, v => fmt(v, 1) + ' s', v => { R.tauA = v; });
  const adv = h('div'); adv.appendChild(h('div', { cls: 'ctl' })).appendChild(tLead.el); adv.appendChild(h('div', { cls: 'ctl col1' })).appendChild(sTau.el); M.appendChild(adv);
  function setWhere(v) { st.where = v; if (v === 'gun' || v === 'air') { R.medium = 'air'; R.gun = v === 'gun'; st.plunge = null; if (v === 'gun') { st.gunT = R.t; st.gunFrom = R.T; F.first('Drag the <b>cursor</b> to where the trace has climbed 63% of the way, then press <b>Read τ</b>.', 'next'); } } else { R.medium = v; R.gun = false; st.plunge = { m: v, t: R.t }; F.first(v === 'ice' ? 'Let it settle in the ice, then pick <b>Boiling</b>.' : 'Let it settle, then work out a and b below.', 'next'); } }
  function readTau() {
    if (st.gunT == null || !R.gun) { F.fb('Pick <b>Heat gun</b> first, then put the cursor where the trace has covered 63% of the way up.'); return; }
    const tc = st.cursor + cp.x.min - st.gunT, tru = PROBES5[R.probe][1];
    if (Math.abs(tc - tru) / tru <= .15) { markTried(s.id, 'tau'); F.fb(`<b>τ ≈ ${fmt(tc, 1)} s.</b> Within 15% of this probe's ${fmt(tru, 1)} s. Now try another probe: four times thicker, far more than four times slower.`); }
    else F.fb(`At the cursor: ${fmt(tc, 1)} s after switch-on. Look for 63% of the way from ${fmt(st.gunFrom || 22, 0)} °C to the final ${fmt(R.a * 320 + R.b, 0)} °C: <b>about ${fmt((st.gunFrom || 22) + .632 * (R.a * 320 + R.b - (st.gunFrom || 22)), 0)} °C</b>.`);
  }
  function checkCal() {
    const a = +$('#calA').value, b = +$('#calB').value, ta = 1 / R.a, tb = -R.b / R.a;
    if (st.iceRead == null || st.boilRead == null) { F.fb('Plunge into <b>Ice water</b> and into <b>Boiling</b> first (let each reading settle), so you have two points.'); return; }
    if (Math.abs(a - ta) / ta <= .01 && Math.abs(b - tb) <= .3) { markTried(s.id, 'cal'); F.fb(`<b>Calibrated.</b> T_true = ${fmt(a, 3)} × T_read ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b), 2)}. Your rig now reads true.`); }
    else F.fb(`Not yet. Truth: 0 °C in ice and ${fmt(R.boil(), 1)} °C boiling at ${fmt(R.h)} m. Solve 0 = a × ${fmt(st.iceRead, 2)} + b and ${fmt(R.boil(), 1)} = a × ${fmt(st.boilRead, 2)} + b.`);
  }
  function drawRig(C, x) {
    const w = C.w, H = C.h, y = H * .45, gx = 8;
    x.fillStyle = '#3a3f47'; x.fillRect(gx, y - 10, 46, 20); x.fillRect(gx + 6, y + 10, 12, H * .4); x.fillStyle = R.gun ? CC.temp : '#555'; x.fillRect(gx + 46, y - 6, 10, 12);
    const px = Math.min(w * .34, 150);
    if (R.gun) { const g = x.createLinearGradient(gx + 56, 0, px, 0); g.addColorStop(0, 'rgba(255,154,60,.6)'); g.addColorStop(1, 'rgba(255,154,60,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(gx + 56, y - 6); x.lineTo(px + 10, y - 20); x.lineTo(px + 10, y + 20); x.lineTo(gx + 56, y + 6); x.fill(); }
    if (R.medium !== 'air') { x.fillStyle = R.medium === 'ice' ? 'rgba(200,230,255,.35)' : 'rgba(63,156,255,.35)'; x.fillRect(px - 16, y - 8, 32, H * .5); }
    const bx = w * .62; x.strokeStyle = rampCSS(tOfT(R.T)); x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, y); x.lineTo(px + 20, y - 8); x.lineTo(bx - 20, y - 8); x.stroke();
    x.beginPath(); x.arc(px, y, 5, 0, 7); x.fillStyle = rampCSS(tOfT(R.T)); x.fill();
    x.fillStyle = '#1f5f3f'; x.fillRect(bx - 20, y - 18, 40, 22); x.strokeStyle = CC.ink3; x.lineWidth = 1.5; const lx = Math.min(w - 70, bx + 50); x.beginPath(); x.moveTo(bx + 20, y - 7); x.lineTo(lx, y - 7); x.stroke(); x.strokeRect(lx, y - 22, Math.min(64, w - lx - 4), 30);
    x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.textBaseline = 'top';
    x.fillText(R.gun ? 'heat gun on' : R.medium === 'ice' ? 'ice water' : R.medium === 'boil' ? 'boiling' : 'room air', px, y + 12); x.fillText('board', bx, y + 8); x.fillText('laptop', lx + Math.min(32, (w - lx - 4) / 2), y + 12);
  }
  function drawPlot(C) {
    const L = R.log; const t1 = Math.max(60, R.t); C.x.min = t1 - 60; C.x.max = t1;
    const mx = Math.max(...L.map(q => q[1]), 40); C.y.max = mx > 150 ? 340 : 120; C.y.min = mx > 150 ? 0 : -10;
    if (st.gunT != null && st.gunT >= C.x.min) C.vline(st.gunT, 'gun on', { color: CC.ink3, labelColor: CC.ink3 });
    const pts = L.map(q => [q[0], q[1]]); C.line(pts, { color: CC.temp });
    if (R.lead) { const lp = L.map(q => [q[0], q[3]]); C.line(lp, { color: CC.ink, alpha: .85 }); C.endLabel(lp, 'with lead', CC.ink); }
    C.endLabel(pts, 'reading', CC.temp);
    C.vline(st.cursor + C.x.min, null, { color: CC.ink2, dash: [3, 3], width: 1 });
  }
  function drawHist(C) {
    const L = R.log.filter(q => q[0] >= R.t - 10).map(q => q[1]); if (L.length < 5) return;
    const m = L.reduce((a, b) => a + b, 0) / L.length; const bins = {}; L.forEach(v => { const k = Math.round((v - m) * 4) / 4; bins[k] = (bins[k] || 0) + 1; });
    const mxc = Math.max(...Object.values(bins)); const x = C.ctx;
    Object.keys(bins).forEach(k => { const v = +k; if (v < -1 || v > 1) return; const x0 = C.X(v - .1), x1 = C.X(v + .1), y = C.Y(bins[k] / mxc * .9); x.fillStyle = CC.ink2; x.fillRect(x0, y, x1 - x0, C.Y(0) - y); });
    C.vline(0, 'mean ' + fmt(m, 2) + ' °C', { color: CC.temp, labelColor: CC.temp, width: 1.5 });
  }
  F.onReset = () => { R.reset(); st.gunT = null; st.iceRead = st.boilRead = null; st.plunge = null; where.set('air'); tLead.set(false); probe.set('1'); sAlt.set(0); sTau.set(2.5); F.first('Pick <b>Heat gun</b> and watch the reading creep up, not jump.'); };
  const calV = k => $(`[data-k="${k}"]`, cal);
  return {
    depth(d) { adv.hidden = d < 3; },
    tick(dt) {
      st.acc += dt; let n = 0;
      while (st.acc >= .1 && n++ < 10) { st.acc -= .1; for (let i = 0; i < 4; i++) R.step(.025); R.sample(); }
      const L = R.log, last = L[L.length - 1]; if (!last) return;
      const win = L.filter(q => q[0] >= R.t - 10).map(q => q[1]); const m = win.reduce((a, b) => a + b, 0) / win.length; const sd = Math.sqrt(win.reduce((a, b) => a + (b - m) * (b - m), 0) / win.length);
      const cx = st.cursor + cp.x.min, q = L.find(z => z[0] >= cx);
      hud.set('rd', fmt(last[1], 2) + ' °C', 'tp'); hud.set('sd', '±' + fmt(sd, 2) + ' °C'); hud.set('cur', q ? fmt(q[1], 1) + ' °C' + (st.gunT != null && cx >= st.gunT ? ' · ' + fmt(cx - st.gunT, 1) + ' s' : '') : '---');
      if (st.plunge && R.t - st.plunge.t > 6 * R.tau() + 2) { const set = win.slice(-20), avg = set.reduce((a, b) => a + b, 0) / set.length; if (st.plunge.m === 'ice') st.iceRead = avg; else st.boilRead = avg; }
      calV('ice').textContent = st.iceRead == null ? '---' : fmt(st.iceRead, 2) + ' °C'; calV('boil').textContent = st.boilRead == null ? '---' : fmt(st.boilRead, 2) + ' °C';
      if (R.lead && R.gun && st.leadOnT != null && R.t - st.gunT < 20 && st.gunT > st.leadOnT - .01) { const tr = PROBES5[R.probe][1]; if (Math.abs(R.tauA - tr) / tr < .25) st.leadMatched = true; if (R.tauA > 1.6 * tr) st.leadOver = true; if (st.leadMatched && st.leadOver) markTried(s.id, 'lead'); }
      if (R.lead && !st.fbLead) { st.fbLead = 1; F.fb('<b>Lead on:</b> switch the gun on or off and watch the white trace jump ahead of the probe. Set τ to your measured value, then over-set it.'); }
      if (st.leadMatched && st.leadOver && !st.fbLead2) { st.fbLead2 = 1; F.fb('This is exactly what I do with EGT. <b>Faster, but twitchier.</b> There\'s no free lunch, only a trade.'); }
      if (!F.lastFb) F.fb('<b>A thick probe is a smoothed memory of the last few seconds.</b> Heat it and watch.');
      if (this.visible) { cp.draw(); if (rig.cv.isConnected) rig.draw(); if (M.closest('details').open) hist.draw(); }
    },
    world(w) { w.sel = 'sEGT'; }
  };
};

/* ================= Bench 6: The slam ================= */
HELP.slam = ['Press Slam to take-off and watch the live dot on the map climb the acceleration schedule, just under the surge region.', 'Drag the five handles to redraw the schedule. "Driving" says which of my seven rules sets the fuel right now; the full list is under More to try.'];
const RULES6 = ['N1 governor', 'Acceleration schedule', 'Max core speed', 'Max pressure', 'Max temperature', 'Deceleration schedule', 'Minimum flow'];
const RULE6S = { 'Acceleration schedule': 'Accel schedule', 'Deceleration schedule': 'Decel schedule' };
BENCHES.slam = (F, s) => {
  const BE = makeEngine(); BE.reset(.6);
  const st = { from: .6, hist: [], tail: [], sawLimOn: false, sawLimOff: false, lastT95: null, tab: 0 };
  const tabs = F.tabs(['The map', 'The tape'], i => { st.tab = i; cm.cv.parentNode.hidden = i !== 0; ct.cv.parentNode.hidden = i !== 1; draw(); });
  const cm = chartIn(F.stage, { h: stageH(200, 280), minH: 130, label: 'The map: fuel per unit compressor pressure against core speed', x: { min: 55, max: 105, title: 'N2 (%)' }, y: { min: 0, max: 70, title: 'fuel ÷ pressure (×1000)', ticks: 3 }, pad: { l: 40, b: 40 }, render: drawMap });
  const ct = chartIn(F.stage, { h: stageH(200, 280), minH: 130, label: 'Tape: lever, fan speed, core speed and fuel', x: { min: 0, max: 15, title: 'time (s)' }, y: { min: 0, max: 110, title: '% of maximum', ticks: 3 }, pad: { l: 40, b: 40 }, render: drawTape });
  ct.cv.parentNode.hidden = true;
  const hud = F.hud([['drv', 'Driving'], ['t95', 'To 95% N1'], ['egt', 'EGT', 'tp']]); hud.el.style.gridTemplateColumns = '1.5fr 1fr 1fr'; const drvEl = $('[data-k=drv]', hud.el);
  F.first('Guess below, then press <b>Slam to take‑off</b>.');
  const pred = mkPredict('to accelerate fastest I should add...', ['As much fuel as possible', 'As much as keeps me just clear of the surge line', 'A steady, small amount'], 1, 'Past a certain amount, more fuel stops the engine accelerating at all: it surges. Fastest is riding just under the surge line.', () => markTried(s.id, 'predict'));
  F.body.appendChild(pred);
  const c1 = h('div', { cls: 'bk-row', style: 'margin-top:8px' });
  const bSlam = mkBtn('Slam to take‑off', () => slam(), 'big'), bChop = mkBtn('Chop to idle', () => chop(), 'big');
  c1.appendChild(bSlam); c1.appendChild(bChop); F.body.appendChild(c1);
  const tLim = mkToggle('My limiters', true, v => { BE.p.limiter = v; F.first(v ? 'Limiters on: slam and see me take about 7 s.' : 'Limiters off: now slam. All the fuel at once.', 'next'); });
  c1.appendChild(tLim.el);
  /* more to try */
  const M = F.more('More to try: worn engine, flight idle, redraw the schedule, who drives');
  const eng = mkSeg([['1', 'New engine'], ['0.92', 'Worn engine']], '1', v => { BE.p.det = +v; draw(); }, 'Engine');
  const from = mkSeg([['0.6', 'From ground idle'], ['0.7', 'From flight idle']], '0.6', v => { st.from = +v; BE.reset(st.from); st.hist = []; st.tail = []; }, 'Start from');
  const m1 = h('div', { cls: 'ctl' }); m1.appendChild(eng.el); m1.appendChild(from.el); M.appendChild(m1);
  const m2 = h('div', { cls: 'bk-row', style: 'margin-top:12px' }); m2.appendChild(mkBtn('Test my schedule: new and worn', () => test())); m2.appendChild(mkBtn('Reset schedule', () => { BE.p.acc = [1.38, 1.38, 1.38, 1.38, 1.38]; cm.draw(); })); M.appendChild(m2);
  M.appendChild(h('p', { cls: 'bk-note' }, 'Drag the five white handles on the map to redraw the acceleration schedule.'));
  const sDec = mkSlider('Deceleration schedule', .40, .95, .01, .60, v => '×' + fmt(v, 2), v => BE.p.dec = v);
  const tEgt = mkToggle('Temperature limit loop', false, v => BE.p.egtLoop = v);
  const m3 = h('div', { cls: 'ctl col1' }); m3.appendChild(sDec.el); M.appendChild(m3); const m4 = h('div', { cls: 'ctl' }); m4.appendChild(tEgt.el); M.appendChild(m4);
  const who = h('ul', { cls: 'who', 'aria-label': "Who's driving?" }); const whoW = h('div', { style: 'margin-top:14px' }, '<p class="lbl" style="margin:0 0 6px">WHO\'S DRIVING? ALL SEVEN RULES</p>'); whoW.appendChild(who); M.appendChild(whoW);
  RULES6.forEach(r => who.appendChild(h('li', { 'data-r': r }, `<span>${r}</span><span class="bar"><i></i></span>`)));
  const kv = mkKV([['n1', 'N1'], ['best', 'Your best (new, ground idle)']]); M.appendChild(kv.el);
  ACC_N.forEach((n, i) => cm.addHandle({ name: 'Acceleration schedule at ' + (n * 100) + '% N2', get: () => [n * 100, 1000 * BE.p.acc[i] * ruSS(n)], set: (xv, yv) => { BE.p.acc[i] = clamp(yv / 1000 / ruSS(n), 1.0, 1.6); }, axis: 'y', step: [0, 1000 * .01 * ruSS(n)], fmt: () => '×' + fmt(BE.p.acc[i], 2) + ' at ' + (n * 100) + '%' }));
  const draw = () => { if (st.tab) ct.draw(); else cm.draw(); };
  function slam() { BE.p.limiter = tLim.get(); BE.reset(st.from); BE.lever = 0; st.hist = []; st.tail = []; for (let i = 0; i < 40; i++) BE.step(.005); BE.slam(1); F.fb(BE.p.limiter ? '<b>Climbing.</b> Watch the dot ride the acceleration schedule, just under the surge region.' : '<b>All the fuel at once.</b> Watch the dot.'); st.running = true; st.lim = BE.p.limiter; st.det = BE.p.det; st.fromRun = st.from; st.surgeNoted = false; }
  function chop() { BE.p.limiter = tLim.get(); if (BE.n2 < .97) { BE.reset(1.0); BE.lever = 1; for (let i = 0; i < 100; i++) BE.step(.005); st.hist = []; } BE.lever = 0; BE.slamT = null; st.chopRun = { lim: BE.p.limiter }; st.running = true; }
  function test() {
    const acc = BE.p.acc.slice(); const E2 = makeEngine(); const a = E2.run({ acc, det: 1 }); const b = E2.run({ acc, det: .92 });
    const tA = a.surged ? null : a.t95, tB = b.surged ? null : b.t95; const worst = tA == null || tB == null ? null : Math.max(tA, tB);
    let t = `New: ${tA == null ? 'surged' : fmt(tA, 2) + ' s'}. Worn: ${tB == null ? 'surged' : fmt(tB, 2) + ' s'}. `;
    if (tB == null && tA != null) t += 'Fine when new, surges when old. Real schedules leave margin for wear, gusty crosswinds, cold-soaked engines and engine-to-engine differences. That stack of margins is why engines feel slow at the bottom.';
    else if (worst != null && worst < 7.5) { t = '<b>Expert.</b> ' + t + 'Dipped at the pinch, raised at both ends.'; markTried(s.id, 'draw'); }
    else if (worst != null && worst < 8.0) { t = '<b>Success:</b> under 8.0 s on both. ' + t; markTried(s.id, 'draw'); }
    else if (worst != null) t += 'Both clean, but slower than 8.0 s. Raise the schedule where the surge line leaves room.';
    F.fb(t);
  }
  function drawMap(C) {
    const det = BE.p.det; const xs = []; for (let v = 55; v <= 105; v += .5) xs.push(v);
    const top = xs.map(v => [v, 70]), surge = xs.map(v => [v, 1000 * ruSurge(Math.max(.6, v / 100), det)]), fo = xs.map(v => [v, 1000 * ruFO(Math.max(.6, v / 100))]), bot = xs.map(v => [v, 0]);
    C.region(top, surge, { label: 'Surge' + (det < 1 ? ' (worn)' : ''), lx: 57, ly: 66 });
    C.region(fo, bot, { label: 'Flame-out', lx: 57, ly: 4 });
    C.line(xs.map(v => [v, 1000 * ruSS(Math.max(.6, v / 100))]), { color: CC.ink3, width: 1.5 });
    C.line(xs.map(v => [v, 1000 * BE.p.dec * ruSS(Math.max(.6, v / 100))]), { color: CC.ink3, dash: true, width: 1.5 });
    C.line(xs.map(v => [v, 1000 * BE.accMult(v / 100) * ruSS(Math.max(.6, v / 100))]), { color: CC.ink, width: 2 });
    C.tag('acceleration schedule', 104, 1000 * BE.accMult(1.04) * ruSS(1.04) + 5, { align: 'right', color: CC.ink, halo: true });
    C.tag('steady running', 104, 1000 * ruSS(1.04) - 4, { align: 'right', color: CC.ink2, halo: true });
    st.tail.forEach((q, i) => C.dot(q[0], q[1], { r: 2, color: `rgba(255,122,61,${(i / st.tail.length) * .8})` }));
    const ru = 1000 * BE.wf / Math.max(.5, BE.p3); C.dot(100 * BE.n2, clamp(ru, 0, 69.5), { r: 6, color: CC.acc, ring: CC.ink });
  }
  function drawTape(C) {
    const H = st.hist; if (!H.length) { C.tag('Press Slam to start the tape', 7.5, 55, { align: 'center', color: CC.ink3 }); return; }
    const t1 = Math.max(15, H[H.length - 1].t); C.x.min = t1 - 15; C.x.max = t1;
    const lv = H.map(q => [q.t, 100 * q.lv]), n1 = H.map(q => [q.t, 100 * q.n1]), n2 = H.map(q => [q.t, 100 * q.n2]), wf = H.map(q => [q.t, 100 * q.wf / 1.6]);
    H.forEach(q => { if (q.bang) C.vline(q.t, 'SURGE', {}); });
    C.line(lv, { color: CC.ink2, dash: true, width: 1.5 }); C.line(wf, { color: CC.fuel, width: 1.5 }); C.line(n2, { color: CC.ink3 }); C.line(n1, { color: CC.ink });
    C.endLabel(n1, 'N1', CC.ink); C.endLabel(n2, 'N2', CC.ink3); C.endLabel(lv, 'lever', CC.ink2); C.endLabel(wf, 'fuel', CC.fuel);
  }
  F.onReset = () => { BE.p.acc = [1.38, 1.38, 1.38, 1.38, 1.38]; BE.p.limiter = true; BE.p.det = 1; BE.p.dec = .6; BE.p.egtLoop = false; tLim.set(true); eng.set('1'); from.set('0.6'); st.from = .6; sDec.set(.6); tEgt.set(false); BE.reset(.6); st.hist = []; st.tail = []; st.running = false; F.fb('Reset. Press <b>Slam to take‑off</b>.'); };
  F.fb('Idle, 60% core speed. The dot is where I am on the map. Hatched orange: surge above, flame-out below.');
  let simAcc = 0, lastSurges = 0;
  return {
    depth(d) { tEgt.el.hidden = d < 4; },
    tick(dt) {
      simAcc += Math.min(dt, .1); let n = 0;
      while (simAcc >= .005 && n++ < 40) { simAcc -= .005; BE.step(.005); }
      const H = st.hist; if (!H.length || BE.t - H[H.length - 1].t > .05) { H.push({ t: BE.t, lv: BE.lever, n1: BE.n1, n2: BE.n2, wf: BE.wf, bang: BE.surges > lastSurges ? 1 : 0 }); if (BE.surges > lastSurges) { world.bang = 1; APP.surgeFx = now(); } lastSurges = BE.surges; while (H.length && BE.t - H[0].t > 16) H.shift(); st.tail.push([100 * BE.n2, clamp(1000 * BE.wf / Math.max(.5, BE.p3), 0, 69.5)]); if (st.tail.length > 60) st.tail.shift(); }
      const mx = 1.6; if (M.closest('details').open) $$('li', who).forEach(li => { const r = li.dataset.r, v = BE.allow[r]; li.classList.toggle('on', r === BE.driver); $('i', li).style.width = v == null ? '0' : clamp(100 * v / mx, 0, 100) + '%'; li.style.opacity = v == null ? .4 : ''; });
      hud.set('drv', BE.surging ? 'Surge!' : (RULE6S[BE.driver] || BE.driver || '---'), BE.surging ? 'hot' : ''); drvEl.classList.add('long');
      hud.set('t95', BE.t95 != null ? fmt(BE.t95, 2) + ' s' : BE.surges ? 'Surged' : (BE.slamT != null ? 'climbing' : '---'), BE.surges ? 'hot' : ''); hud.set('egt', fmt(BE.egt, 0) + ' °C', BE.egt > 950 ? 'hot' : 'tp');
      kv.set('n1', fmt(100 * BE.n1, 1) + '%'); kv.set('best', PROG.best.slam ? fmt(PROG.best.slam, 2) + ' s' : '---');
      if (st.running && BE.slamT != null) {
        if (BE.t95 != null && st.lastT95 !== BE.t95) {
          st.lastT95 = BE.t95; st.running = false;
          if (st.lim) { st.sawLimOn = true; if (st.det === 1 && st.fromRun === .6 && (!PROG.best.slam || BE.t95 < PROG.best.slam)) { PROG.best.slam = Math.round(BE.t95 * 100) / 100; saveProg(); } }
          if (st.lim && st.fromRun === .7 && BE.t95 < 5) markTried(s.id, 'fidle');
          F.fb(st.lim ? `<b>${fmt(BE.t95, 1)} s to 95% N1.</b> "Driving" hopped from the acceleration schedule to the N1 governor near the top. ${st.fromRun === .7 ? 'From flight idle it\'s quicker: the rule book asks for 95% thrust within 5 s.' : 'Now switch my limiters off and slam again.'}` : `${fmt(BE.t95, 1)} s. No surge this time.`);
          if (st.lim && !st.sawLimOff) F.first('Switch <b>My limiters</b> off, then slam again.', 'next');
        }
        if (BE.surges > 0 && !st.surgeNoted) { st.surgeNoted = true; if (!st.lim) st.sawLimOff = true; F.fb(st.lim ? `<b>Surge</b> with the limiters on${st.det < 1 ? ': this engine is worn and the schedule left too little margin. It pops, recovers, pops again, and hangs around 70%.' : '.'}` : '<b>Surge.</b> All the fuel at once: the compressor stalled within a second and you never reached take-off. With me: about 7 s. Without me: never.'); }
        if (st.sawLimOn && st.sawLimOff && !(PROG.tried[s.id] || []).includes('both')) { markTried(s.id, 'both'); F.first('Now <b>Chop to idle</b> with the limiters off. Then open More to try.', 'next'); }
      }
      if (BE.slamT == null || BE.lever < .5) st.surgeNoted = false;
      if (st.chopRun && BE.flameout) { if (!st.chopRun.lim) { markTried(s.id, 'chop'); F.fb('<b>Flame-out.</b> The flame needs a minimum richness. I ease the fuel down so it keeps burning.'); } st.chopRun = null; }
      if (st.chopRun && BE.n2 < .62 && !BE.flameout) { F.fb('<b>Chop with the limiters on:</b> fuel eases down the deceleration schedule and the flame stays lit.'); st.chopRun = null; }
      if (this.visible) draw();
      cm.aria(`Live point: N2 ${fmt(100 * BE.n2, 0)}%, ${BE.surging ? 'surging' : 'below the surge line'}. ${BE.t95 ? 'Last slam ' + fmt(BE.t95, 1) + ' s.' : ''}`);
    },
    world(w) { w.n1 = BE.n1; w.n2 = BE.n2; w.wf = BE.wf; w.egt = BE.egt; w.p3 = BE.p3; w.lever = BE.lever; w.mode = BE.mode; w.thrust = BE.thrust; w.lit = BE.lit; w.surging = BE.surging; w.sel = 'sPS3'; w.fuel.mdotEngine = BE.wf; }
  };
};
