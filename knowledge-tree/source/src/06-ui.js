/* ================================================================
   06 stage UI: icons, layout and the safe rectangle, caption,
   rail, instrument column, leader, 2D section stage
   ================================================================ */
const markPath = (() => { let d = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2, b = a + .55, c = a + 1.0; const p = (r, t) => `${f3(12 + r * Math.cos(t))} ${f3(12 + r * Math.sin(t))}`; d += `M${p(2.6, a)}Q${p(6.4, b)} ${p(8.6, c)}`; } return d; })();
const ICONS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  chev: '<path d="M9.5 6l6 6-6 6"/>', chevL: '<path d="M14.5 6l-6 6 6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  explode: '<rect x="6.2" y="7" width="3" height="10" rx="1.3"/><rect x="10.5" y="4.5" width="3" height="15" rx="1.3"/><rect x="14.8" y="7" width="3" height="10" rx="1.3"/><path d="M4 12H1.6M3 10.4L1.6 12 3 13.6M20 12h2.4M21 10.4l1.4 1.6-1.4 1.6"/>',
  heat: '<path d="M10 5a2 2 0 0 1 4 0v9.3a4 4 0 1 1-4 0z"/><path d="M12 10v7"/>',
  reset: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5"/>',
  controls: '<path d="M4 8h16M4 16h16"/><circle cx="9" cy="8" r="2.2"/><circle cx="15" cy="16" r="2.2"/>',
  bulb: '<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  hand: '<path d="M9 11.5V5a1.5 1.5 0 0 1 3 0v5.5M12 10V8.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a5 5 0 0 1-4-2l-2.8-3.8a1.5 1.5 0 0 1 2.3-1.9L9 15"/>',
  tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  gear: (() => { let d = ''; for (let i = 0; i < 8; i++) { const a0 = (i / 8) * 2 * Math.PI, a1 = a0 + Math.PI / 8 * .55, a2 = a0 + Math.PI / 8 * 1.45, a3 = a0 + Math.PI / 4; const P = (r, t) => `${f3(12 + r * Math.cos(t))} ${f3(12 + r * Math.sin(t))}`; d += (i ? 'L' : 'M') + P(6.6, a0) + 'L' + P(9.4, a1) + 'L' + P(9.4, a2) + 'L' + P(6.6, a3); } return `<path d="${d}Z"/><circle cx="12" cy="12" r="2.8"/>`; })(),
  half: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/>',
  dash: '<path d="M6 12h12"/>',
  sigma: '<circle cx="12" cy="12" r="9.2"/><path d="M15.6 8H8.6l4 4-4 4h7"/>',
  plane: '<path d="M10.5 3.8c0-1 .7-1.8 1.5-1.8s1.5.8 1.5 1.8V9l7 4.2v2l-7-2.1v4.6l2.2 1.7v1.6L12 20.3 8.3 21v-1.6l2.2-1.7v-4.6l-7 2.1v-2l7-4.2z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  flask: '<path d="M9.5 3h5M10.5 3v6L5 19a1.3 1.3 0 0 0 1.2 2h11.6A1.3 1.3 0 0 0 19 19l-5.5-10V3"/><path d="M7.4 15h9.2"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>', pause: '<path d="M9 5.5v13M15 5.5v13"/>',
  mark: '<circle cx="12" cy="12" r="9.6"/><path d="' + markPath + '"/>',
  F: '<path d="M4 4v16h16z"/><path d="M8 12v4h4z"/><path d="M13.5 3.5l7 7M16 6l-1.2 1.2M18 8l-1.2 1.2"/>',
  A: '<path d="M3 8h11.5c3.3 0 6.5 1.8 6.5 4s-3.2 4-6.5 4H3z"/><path d="M6.5 8v8M14 12h7"/>',
  T: '<path d="M7 5a2 2 0 0 1 4 0v8.6a3.6 3.6 0 1 1-4 0z"/><path d="M14.5 9.5c1.4-1.4 2.8-1.4 4.2 0s2.8 1.4 4.2 0M14.5 14.5c1.4-1.4 2.8-1.4 4.2 0"/>',
  C: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.8 3.8v3.6h-3.6"/>',
  I: '<path d="M3 5c4 0 5 3.5 9 3.5h9M3 19c4 0 5-3.5 9-3.5h9"/>',
  M: '<path d="M8 21c-.5-6.5 2.5-12.5 9-18"/><path d="M8 21c2.5-1 5-3 6-7.5.6-3 1.5-6.5 3-10.5"/>',
  B: '<path d="M12 21c-3.6 0-6-2.6-6-6 0-4 4-6 4-10.5 2 1.6 3.4 3.8 3.4 6.3 1-.8 1.6-1.9 1.6-3.3 2.1 2 3 4.6 3 7.5 0 3.4-2.4 6-6 6z"/>',
  H: '<path d="M7 21V9c0-3.3 2.2-6 5.5-6v18z"/><path d="M15 7.5h5M18 5.5l2 2-2 2M15 12h5M18 10l2 2-2 2M15 16.5h5M18 14.5l2 2-2 2"/>',
  X: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><path d="M12 12l7.8-4.5M12 12L4.2 7.5M12 12v9"/>',
  S: '<path d="M2.5 12h19"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2.6"/>',
  K: '<rect x="7" y="7" width="10" height="10" rx="1.6"/><path d="M10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5"/>',
  O: '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5"/><path d="M9 13l2.2 2.2L15.5 11"/>',
  N: '<path d="M4.5 19.5c0-8.5 5-14.5 14.5-14.5 0 9.5-6 14.5-14.5 14.5z"/><path d="M4.5 19.5l6.5-6.5"/><path d="M15 9.5l-2.2 3.2h3l-2.2 3.3"/>'
};
const ico = (n, cls) => `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
function paintIcons(root) { $$('svg[data-i]', root).forEach(s => { s.innerHTML = ICONS[s.getAttribute('data-i')] || ''; s.setAttribute('aria-hidden', 'true'); }); }

/* ---------- layout ---------- */
const LAY = { W: 800, H: 600, cls: 'pane', short: false, narrow: false, safe: { x: 24, y: 56, w: 700, h: 400 }, sheetW: 0, sheetH: 372, capTop: 400, hasLayout: false };
const app = () => $('#app');
function measureVP() { const a = app(); const W = (a && a.clientWidth) || W_.innerWidth || 800, H = (a && a.clientHeight) || W_.innerHeight || 600; return { W, H }; }
function classFor(W, H) {
  let cls = W < 600 ? 'phone' : W < 1100 ? 'pane' : 'wide';
  if (W >= 600 && H < 420) cls = 'pane';
  return cls;
}
function computeLayout() {
  const { W, H } = measureVP();
  LAY.W = W; LAY.H = H;
  LAY.cls = classFor(W, H); LAY.short = H < 520; LAY.narrow = LAY.cls === 'pane' && W < 760; LAY.tiny = W < 340;
  const a = app();
  ['phone', 'pane', 'wide'].forEach(c => a.classList.toggle(c, LAY.cls === c));
  a.classList.toggle('short', LAY.short); a.classList.toggle('narrow', LAY.narrow); a.classList.toggle('tiny', LAY.tiny);
  a.classList.toggle('narrowrail', LAY.cls === 'phone' || LAY.narrow);
  LAY.sheetW = LAY.cls === 'wide' ? Math.min(600, W * .46) : 0;
  LAY.sheetH = phoneSheetH();
  topClasses();
  return LAY;
}
/* top-bar width rules: short wordmark below ~1000 px (or when the course sheet leaves little room), pills fold into a Controls popover below 760 px */
function topClasses() {
  const a = app(), W = LAY.W;
  a.classList.toggle('mid', LAY.cls !== 'phone' && (W < 1000 || (LAY.cls === 'wide' && S.layer === 'course' && W - LAY.sheetW < 760)));
  a.classList.toggle('slim', LAY.cls === 'pane' && W < 760);
}
/* phone sheet: stops get min(50% of H, 400); home and finish cards take their content height (min 260) */
function phoneSheetH() {
  const H = LAY.H;
  if (S.exploded) { const xb = $('#xbar'), h = xb && xb.offsetHeight ? xb.offsetHeight + 22 : 0; return Math.max(148, h); }
  if (S.stage === 'stop' || S.stage === 'intro') return Math.round(LAY.sheetUser ? Math.min(LAY.sheetUser, H * .78) : Math.min(H * .5, 400));
  const ci = $('#cap .capin');
  const hC = ci && ci.offsetHeight ? ci.offsetHeight : 0;
  if (!hC) return Math.round(Math.min(H * .5, 400));
  return Math.round(clamp(20 + 64 + 4 + hC + 16 + 68, 260, H * .78));
}
function safeFor(W, H, cls, o) {
  o = o || {};
  if (o.bench && cls === 'wide') return { x: 24, y: 88, w: W - 520 - 88 - 24, h: H - 116 - 88 };
  if (o.bench && cls === 'pane') return { x: 24, y: 56, w: W - 84 - 24, h: Math.max(140, H - (o.benchH || 470) - 16 - 56) };
  if (cls === 'wide') {
    const open = o.courseOpen;
    const x = open ? 24 : (o.capHidden ? 24 : 464);
    const right = open ? W - Math.min(600, W * .46) - 24 : W - 88;
    return { x, y: 56, w: right - x, h: H - 116 - 56 };
  }
  if (cls === 'pane') {
    const capTop = o.capTop != null ? o.capTop : H - 124 - (o.capH != null ? o.capH : (W < 760 ? Math.min(H * .44, 300) : 250));
    const bottom = Math.max(140, capTop - 16);
    return { x: 24, y: 56, w: W - 84 - 24, h: bottom - 56 };
  }
  const sh = o.sheetH != null ? o.sheetH : Math.round(Math.min(H * .5, 400));
  return { x: 8, y: 52, w: W - 16, h: Math.max(120, H - sh - 8 - 52) };
}
function computeSafe() {
  const cap = $('#cap');
  let capTop = null;
  if (LAY.cls === 'phone') { LAY.sheetH = phoneSheetH(); cap && cap.classList.toggle('fit', S.stage !== 'stop'); }
  if (LAY.cls === 'pane' && cap) { const r = cap.getBoundingClientRect(); if (r.height > 0) { capTop = r.top; LAY.hasLayout = true; } }
  LAY.safe = safeFor(LAY.W, LAY.H, LAY.cls, { courseOpen: S.layer === 'course', capHidden: false, capTop, sheetH: LAY.sheetH, bench: BN.open, benchH: benchH() });
  const a = app(); a.style.setProperty('--capTop', (capTop != null ? capTop : LAY.safe.y + LAY.safe.h + 16) + 'px');
  a.style.setProperty('--sheetH', LAY.sheetH + 'px');
  a.style.setProperty('--sx', ((LAY.safe.x + LAY.safe.w / 2) / LAY.W * 100) + '%'); a.style.setProperty('--sy', ((LAY.safe.y + LAY.safe.h / 2) / LAY.H * 100) + '%');
  const ins = $('#instr'); if (ins) { const h = ins.offsetHeight || 380; ins.style.setProperty('--instrTop', Math.max(64, LAY.safe.y + LAY.safe.h / 2 - h / 2) + 'px'); }
  if (DEBUG) { const s = LAY.safe, d = $('#dbgsafe'); Object.assign(d.style, { left: s.x + 'px', top: s.y + 'px', width: s.w + 'px', height: s.h + 'px' }); }
  return LAY.safe;
}

/* ---------- readouts with count animation ---------- */
const RO = { shown: null, from: null, to: null, t0: 0, dur: 600, els: null, dTh: null };
function fmtRO(r, v) { if (r.txt != null) return r.txt; const f = x => r.dec ? x.toFixed(r.dec) : (r.sep ? fmtInt(x) : String(Math.round(x))); return (r.pre || '') + f(v) + (r.v2 != null ? ' / ' + f(r.v2) : ''); }
function setReadoutTargets(list, animate) {
  if (!list) { RO.to = null; return; }
  RO.from = RO.shown && RO.shown.length === list.length && animate ? RO.shown.map(x => x) : list.map(r => r.v);
  RO.to = list; RO.t0 = now(); RO.dur = animate && !S.reducedMotion ? 600 : 0;
}
const ARROW = { up: '▲', dn: '▼', pu: '▲', pd: '▼' };
const deltaHTML = d => d ? `${d.dir ? `<i class="ar ${d.dir === 'up' ? 'up' : d.dir === 'dn' ? 'dn' : 'p'}" aria-hidden="true">${ARROW[d.dir]}</i><span class="sr">${esc(d.sr)}</span><span aria-hidden="true">${esc(d.txt)}</span>` : `<span>${esc(d.txt)}</span>`}` : '';
function tickReadouts() {
  if (!RO.to) return;
  const p = RO.dur ? clamp((now() - RO.t0) / RO.dur, 0, 1) : 1, k = easeOut(p);
  RO.shown = RO.to.map((r, i) => lerp(RO.from[i], r.v, k));
  const phone = LAY.cls === 'phone';
  $$('#cap .ro').forEach((el, i) => { const r = RO.to[i]; if (!r) return; const v = el.querySelector('.v b'); const s = fmtRO(r, p < 1 ? RO.shown[i] : r.v); if (v && v.textContent !== s) v.textContent = s; const l = el.querySelector('.l'); const lt = phone ? r.sl : (LAY.cls === 'wide' && r.short ? r.short : r.label); if (l && l.textContent !== lt) l.textContent = lt; });
  /* deltas follow the lever */
  if (RO.dTh !== APP.thS && S.stage === 'stop') {
    RO.dTh = APP.thS; const ds = roDeltas(S.stop, APP.thS);
    if (ds) { if (phone) { const e = $('#cap .numl .dl'); if (e) { const h = phoneDelta(ds); if (e.innerHTML !== h) e.innerHTML = h; } } else $$('#cap .ro .dl').forEach((e, i) => { const h = deltaHTML(ds[i]); if (e.innerHTML !== h) e.innerHTML = h; }); }
  }
  if (p < 1 || RO.lastPh !== RO.shown.join()) { RO.lastPh = RO.shown.join(); updatePlayLabel(); }
}
function phoneDelta(ds) {
  const part = (d, t) => `<i class="ar ${t ? d.dir : 'p'}" aria-hidden="true">${ARROW[d.dir]}</i><span class="sr">${/up|pu/.test(d.dir) ? 'up' : 'down'} </span>${esc(d.txt.replace(/ since.*/, ''))}`;
  const since = (ds[0].txt.match(/since.*/) || [''])[0];
  if (!ds[0].dir) return `Temperature unchanged, ${part(ds[1], 0)} ${esc(since)}`;
  if (!ds[1].dir) return `${part(ds[0], 1)} ${esc(since)}, pressure almost unchanged`;
  return `${part(ds[0], 1)}, ${part(ds[1], 0)} ${esc(since)}`;
}
const pchipHTML = i => i == null ? '' : `<button class="pchip" type="button" data-act="pcard" aria-expanded="${PC.open === i}" aria-controls="${LAY.cls === 'phone' ? 'pnoteIn' : 'pnote'}">${ico('sigma')}<span>The physics</span></button>`;
function roHTML(list, i) {
  if (!list) return '';
  const ds = roDeltas(i, APP.thS);
  if (LAY.cls === 'phone') {
    const r3 = list[2], sp = r3 ? `<span class="ro"><span class="v"><b>${fmtRO(r3, r3.v)}</b>${r3.unit ? `<span class="u">${esc(r3.unit)}</span>` : ''}</span> <span class="l">${esc(r3.sl)}</span></span>` : '';
    return `<div class="numl">${list.slice(0, 2).map((r, k) => `${k ? '<span class="sep" aria-hidden="true">·</span>' : ''}<span class="ro"><span class="v"><b style="font-weight:500">${fmtRO(r, r.v)}</b><span class="u">${esc(r.unit)}</span></span><span class="l">${esc(r.sl)}</span></span>`).join('')}${ds ? `<span class="dl">${phoneDelta(ds)}</span>` : ''}</div><p class="sigl blk">${sp}${pchipHTML(i)}</p>`;
  }
  const r3 = list[2], lab3 = r3 ? (LAY.cls === 'wide' && r3.short ? r3.short : r3.label) : '';
  const wideTry = LAY.cls === 'wide' && STOPS[i] && STOPS[i].tryAct;
  if (!r3 && wideTry) return `<div class="nums">${list.slice(0, 2).map((r, k) => `<div class="ro"><div class="v"><b style="font-weight:500">${fmtRO(r, r.v)}</b><span class="u">${esc(r.unit)}</span></div><div class="l">${esc(r.label)}</div>${ds && ds[k] ? `<div class="dl">${deltaHTML(ds[k])}</div>` : ''}</div>`).join('')}</div>`;
  const sig = `<p class="sigl">${r3 ? `<span class="ro"><span class="l">${esc(lab3)}</span> <span class="v"><b>${fmtRO(r3, r3.v)}</b>${r3.unit ? `<span class="u">${esc(r3.unit)}</span>` : ''}</span></span>` : ''}${wideTry ? '' : pchipHTML(i)}</p>`;
  return `<div class="nums${wideTry ? ' wsig' : ''}">${list.slice(0, 2).map((r, k) => `<div class="ro"><div class="v"><b style="font-weight:500">${fmtRO(r, r.v)}</b><span class="u">${esc(r.unit)}</span></div><div class="l">${esc(r.label)}</div>${ds && ds[k] ? `<div class="dl">${deltaHTML(ds[k])}</div>` : ''}</div>`).join('')}</div>${sig}`;
}

/* ---------- caption ---------- */
const diveLine = k => DIVES[k] ? `Deep dive: ${DIVES[k].title} · ${DIVES[k].mins || 25} min` : '';
function deeperItems(keys) {
  const out = [];
  keys.forEach(k => { if (DIVES[k] && DIVES[k].href) out.push({ dive: k, label: diveLine(k), sub: MOD[k].name, k }); });
  keys.forEach(k => out.push({ k, label: MOD[k].tag, sub: MOD[k].name }));
  return out;
}
const diveAttrs = k => { const h = DIVES[k].href, ext = /^https?:/.test(h); return `href="${esc(h)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-dive="${k}"`; };
function deeperHTML(keys, phone) {
  const items = deeperItems(keys);
  if (phone) return `<div class="gdrows">${items.map(it => it.dive ? `<a class="qlnk" ${diveAttrs(it.dive)}>${esc(it.label)}</a>` : `<button class="qlnk" type="button" data-act="mod" data-k="${it.k}">Go deeper: ${esc(it.label)}</button>`).join('')}</div>`;
  if (items.length === 1) return `<span class="gdw"><button class="qlnk" type="button" data-act="mod" data-k="${items[0].k}" aria-label="Go deeper: ${esc(items[0].label)}">Go deeper</button></span>`;
  return `<span class="gdw"><button class="qlnk" type="button" data-act="gmenu" aria-haspopup="true" aria-expanded="false" aria-controls="gmenu">Go deeper</button><span class="gmenu" id="gmenu" role="menu">${items.map(it => it.dive ? `<a role="menuitem" ${diveAttrs(it.dive)}>${ico(it.k)}<span>${esc(it.label)}<small>${esc(it.sub)}</small></span></a>` : `<button role="menuitem" type="button" data-act="mod" data-k="${it.k}">${ico(it.k)}<span>${esc(it.label)}<small>${esc(it.sub)}</small></span></button>`).join('')}</span></span>`;
}
function tryActLabel(s) { const a = s.tryAct; if (!a) return null; if (a.kind === 'look' && !SC.cam) return null; return a.kind === 'heat' && S.heat ? a.labelOn : a.label; }
function firstRouteModule() { return ROUTE.find(k => modStats(k).done < modStats(k).total) || ROUTE[0]; }
function capModel() {
  const st = S, fb = APP.mode === '2d' && !APP.fbNoteShown;
  if (st.stage === 'stop' && st.stop != null) {
    const i = st.stop, s = STOPS[i];
    return {
      key: 'stop' + i, stop: i, eyebrow: `${i + 1} of 8 · ${s.name}`, title: s.title, ro: readouts(i, APP.thS),
      body: s.body, like: s.like, tryIt: s.tryIt, tryAct: tryActLabel(s), foot: s.foot, deeper: s.deeper,
      prev: i > 0 ? `Previous: ${STOPS[i - 1].name}` : null,
      primary: i < 7 ? { label: `Next: ${STOPS[i + 1].name}`, act: 'next' } : { label: 'Finish', act: 'finish' }
    };
  }
  if (st.stage === 'finish') { const k = firstRouteModule(); return { key: 'finish', eyebrow: "That's a jet engine", title: 'Suck, squeeze, burn, blow', body: 'You just followed one breath of air from 15 °C to 1,600 °C and out the back. In the real engine that takes less than a tenth of a second. Now let\'s find out why each part works.', primary: { label: `Start module ${ROUTE.indexOf(k) + 1}: ${MOD[k].tag}`, act: 'mod', k }, link: { label: 'Keep exploring the engine', act: 'overview' } }; }
  /* overview home card */
  if (tourMax == null) return { key: 'home0', hero: true, eyebrow: 'A turbofan, cut open', title: 'Follow one breath of air', body: 'Every second this engine swallows over a tonne of air. Ride with one breath of it, front to back, and see what each part does to it.', primary: { label: 'Start the journey', act: 'start' }, link: { label: 'See the course', act: 'course' }, meta: '8 stops · about 2 minutes · then 13 modules, from first ideas to PhD level', fb };
  if (tourMax !== 'done') return { key: 'homeR', eyebrow: 'A turbofan, cut open', title: 'Welcome back', body: `You got as far as the ${STOPS[tourMax].name.toLowerCase()}. Shall we carry on?`, primary: { label: 'Carry on', act: 'carry' }, link: { label: 'Start again', act: 'start' }, fb };
  const nu = nextUp(1)[0];
  if (!nu) return { key: 'homeAll', eyebrow: 'Next up for you', title: "You've learned all 171", body: "There's nothing left on my list. Time to write your own research paper.", primary: { label: 'Browse the course', act: 'course' }, fb };
  return { key: 'homeN' + nu.id, eyebrow: 'Next up for you', title: nu.name, analogyBody: nu.an, primary: { label: 'Open it', act: 'openNext', id: nu.id }, link: { label: 'Take the journey again', act: 'start' }, fb };
}
function capHTML(m) {
  const cls = LAY.cls, isStop = m.stop != null, phone = cls === 'phone';
  const rvs = isStop && STOPS[m.stop].real ? `<button class="rvs" type="button" data-act="rvs" aria-expanded="${APP.noteOpen === m.stop}" aria-controls="${phone ? 'rnoteIn' : 'rnote'}">${ico('half')}<span>Real vs simplified</span></button>` : '';
  const eb = `<p class="eyebrow blk">${isStop ? '<i class="sdot" aria-hidden="true"></i>' : ''}<span>${esc(m.eyebrow)}</span>${rvs}</p>`;
  const h = m.hero ? `<h1 class="h1s hero blk">Follow <em>one breath</em> of air</h1>` : `<h1 class="h1s${isStop ? ' st' : ''} blk">${esc(m.title)}</h1>`;
  const body = m.body ? `<p class="body${isStop ? ' st' : ''} blk">${esc(m.body)}</p>` : m.analogyBody ? `<p class="like blk" style="font-size:20px;line-height:27px">${esc(m.analogyBody)}</p>` : '';
  const heat = S.heat && isStop ? `<p class="heatnote">Colour now shows how hot the air is at each point.</p>` : '';
  const like = m.like ? `<p class="like st blk"><span class="sr">Think of it like: </span>${esc(m.like)}</p>` : '';
  const chipTry = isStop && cls === 'wide' && m.tryAct;
  const pill = m.tryAct ? `<div class="tpw">${chipTry ? '<span class="tpw2">' : ''}<button class="tpill" type="button" data-act="try"${S.stop === 1 ? ` aria-pressed="${S.heat}"` : ''}>${esc(m.tryAct)}</button>${chipTry ? pchipHTML(m.stop) + '</span>' : ''}</div>` : '';
  const tr = m.tryIt ? `<div class="try blk"><p class="tryl">${ico('hand')}<span><b>Try it:</b> ${esc(m.tryIt)}</span></p>${pill}</div>` : '';
  const foot = m.foot ? `<p class="foot">${esc(m.foot)}</p>` : '';
  const prev = m.prev ? `<button class="ib" type="button" data-act="prev" aria-label="${esc(m.prev)}" data-tip="Previous">${ico('chevL')}</button>` : '';
  const prim = `<button class="btn-p" type="button" data-act="${m.primary.act}"${m.primary.id ? ` data-id="${m.primary.id}"` : ''}${m.primary.k ? ` data-k="${m.primary.k}"` : ''} id="primary"><span style="overflow:hidden;text-overflow:ellipsis">${esc(m.primary.label)}</span>${ico('chev')}</button>`;
  const link = m.link ? `<button class="qlnk" type="button" data-act="${m.link.act}">${esc(m.link.label)}</button>` : '';
  const meta = m.meta ? `<p class="hmeta blk">${esc(m.meta)}</p>` : '';
  const fbn = m.fb ? `<p class="fbnote">You're seeing the 2D section because this device can't run the 3D engine.</p>` : '';
  const ro = roHTML(m.ro, m.stop);
  const roB = ro ? ro.replace(/^<div class="(nums|numl)">/, '<div class="$1 blk">') : '';
  const khint = isStop && m.stop <= 1 && tourMax !== 'done' && !APP.usedArrow && !phone ? `<span class="khint" aria-hidden="true">or press →</span>` : '';
  const deep = m.deeper ? deeperHTML(m.deeper, phone) : '';
  const more = LAY.short && m.body ? `<button class="qlnk more" type="button" data-act="more">More</button>` : '';
  const scr = 'tabindex="0" role="group" aria-label="About this stop"';
  if (phone) {
    const ctl = `<button class="ib ctlb" type="button" id="ctlBtn" data-act="ctl" aria-expanded="${!!APP.ctlOpen}" aria-controls="ctlPop" aria-label="Controls">${ico('controls')}</button>`;
    if (isStop) return { scroll: eb + h + like + roB + `<div class="pnote-in" id="pnoteIn" role="region" aria-label="The physics"${PC.open === m.stop ? '' : ' hidden'}>${PC.open === m.stop ? pcardHTML(m.stop) : ''}</div>` + body + heat + tr + foot + (deep ? `<div class="blk">${deep}</div>` : '') + `<div class="rnote-in" id="rnoteIn" role="region" aria-label="Real vs simplified"${APP.noteOpen === m.stop ? '' : ' hidden'}>${APP.noteOpen === m.stop ? noteHTML(m.stop) : ''}</div>`, nav: ctl + prev + prim };
    return { scroll: eb + h + body + (m.link ? `<div class="homeacts blk">${link}</div>` : '') + meta + fbn, nav: ctl + prim };
  }
  const shortHide = LAY.short && !APP.capMore;
  const nav = `<div class="navrow blk">${prev}${prim}${khint}${deep}</div>`;
  if (cls === 'pane' && !LAY.narrow) {
    if (isStop) { const sg = (roB.match(/<p class="sigl">[\s\S]*<\/p>$/) || [''])[0], roL = sg ? roB.slice(0, roB.length - sg.length) : roB; return `<div class="c2"><div class="cl">${eb}${h}${roL}${foot}${nav}</div><div class="cr" ${scr}>${sg}${shortHide ? more : like + body + heat + tr}</div></div>`; }
    return `<div class="c2"><div class="cl">${eb}${h}<div class="homeacts blk">${prim}${link}</div></div><div class="cr">${body}${meta}${fbn}</div></div>`;
  }
  if (isStop) return eb + h + `<div class="capbody" ${scr}>${shortHide ? more : like + body + roB + heat + tr + foot}</div>` + nav;
  return eb + h + body + `<div class="homeacts blk">${prim}${link}</div>` + meta + fbn;
}
let capKey = null;
function renderCaption(force) {
  const cap = $('#cap'); if (!cap) return;
  const m = capModel();
  const key = m.key + '|' + LAY.cls + LAY.narrow + LAY.short + (S.heat && m.like ? 'h' : '') + (APP.capMore ? 'm' : '') + (m.tryAct || '') + (m.primary.label);
  setReadoutTargets(m.ro ? readouts(S.stop, APP.thS) : null, capKey && capKey.split('|')[0] !== m.key);
  if (key === capKey && !force) return;
  const newKey = !capKey || capKey.split('|')[0] !== m.key;
  const swap = capKey && newKey && !S.reducedMotion;
  capKey = key; RO.dTh = null;
  app().classList.toggle('instop', m.stop != null);
  const fill = () => {
    const html = capHTML(capModel());
    if (LAY.cls === 'phone') {
      if (!$('#cap .capscroll')) cap.innerHTML = `<div class="grab" aria-hidden="true"><i></i></div><div class="railslot"></div><div class="capscroll" tabindex="0" role="group" aria-label="About this stop"><div class="capin"></div></div><div class="capnav"></div>`;
      $('#cap .capin').innerHTML = html.scroll; $('#cap .capnav').innerHTML = html.nav;
      const slot = $('#cap .railslot'), rail = $('#rail'); if (rail.parentNode !== slot) slot.appendChild(rail);
      $('#cap .capscroll').scrollTop = 0;
    } else {
      const rail = $('#rail'); if (rail.parentNode !== app()) app().insertBefore(rail, $('#instr'));
      if (!$('#cap > .capin')) cap.innerHTML = '<div class="capin"></div>';
      $('#cap > .capin').innerHTML = html;
    }
    const ci = $('#cap .capin');
    ci.classList.toggle('noanim', !newKey);
    $$('.blk', cap).forEach((e, n) => e.style.setProperty('--i', n));
    tickReadouts();
    pcardRebind();
    UI.afterCaption && UI.afterCaption();
  };
  const inner = $('#cap .capin');
  if (swap && inner) { inner.classList.add('out'); setTimeout(() => { fill(); const n = $('#cap .capin'); if (n) { n.classList.add('out'); void n.offsetWidth; n.classList.remove('out'); } }, 150); }
  else fill();
}

/* ---------- rail ---------- */
const RAIL = { xs: [], w: 0, top: 0 };
function monoPath(P) {
  const n = P.length; if (n < 2) return '';
  const dx = [], m = [], t = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = P[i + 1][0] - P[i][0]; m[i] = (P[i + 1][1] - P[i][1]) / dx[i]; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (m[i] === 0) { t[i] = t[i + 1] = 0; continue; } const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; } }
  let d = `M${f3(P[0][0])},${f3(P[0][1])}`;
  for (let i = 0; i < n - 1; i++) { const h = dx[i] / 3; d += `C${f3(P[i][0] + h)},${f3(P[i][1] + h * t[i])} ${f3(P[i + 1][0] - h)},${f3(P[i + 1][1] - h * t[i + 1])} ${f3(P[i + 1][0])},${f3(P[i + 1][1])}`; }
  return d;
}
function railGeom() {
  const rail = $('#rail'); const w = rail.clientWidth || (LAY.cls === 'phone' ? LAY.W - 24 : LAY.W - 48);
  const phone = LAY.cls === 'phone';
  const airW = w * .74, sysX = w * .79, sysW = w * .21;
  const pad = phone ? 14 : 28;
  const xs = [];
  for (let i = 0; i < 6; i++) xs.push(pad + (airW - 2 * pad) * i / 5);
  xs.push(sysX + sysW * .25, sysX + sysW * .75);
  if (phone) { xs[6] = sysX + sysW * .2; xs[7] = sysX + sysW * .8; }
  RAIL.xs = xs; RAIL.w = w;
  const chartH = phone ? 28 : 44, lineY = phone ? 36 : 52;
  return { w, xs, chartH, lineY, phone };
}
function renderRail() {
  const g = railGeom(), rail = $('#rail'), svg = $('svg.rs', rail), ol = $('ol', rail);
  rail.style.setProperty('--nodeTop', (g.lineY - 16) + 'px');
  if (ol.children.length !== 8) {
    ol.innerHTML = STOPS.map((s, i) => `<li><button class="rn" type="button" data-stop="${i}"><span class="d"></span><span class="t">${s.name}</span></button></li>`).join('');
  }
  const slot = Math.max(40, Math.min(120, (g.xs[1] - g.xs[0])));
  $$('li', ol).forEach((li, i) => { li.style.left = g.xs[i] + 'px'; const b = li.firstChild; b.style.width = (i >= 6 ? Math.min(slot, g.w * .1) : slot) + 'px'; });
  updateRail();
}
const RG = { Ty: null, Py: null, g: null };
function updateRail() {
  const g = railGeom(), svg = $('#rail svg.rs'); if (!svg) return;
  const th = APP.thS, narrow = LAY.cls === 'phone' || LAY.narrow;
  const scale = g.phone ? .6 : .7;
  const Ty = T => g.chartH - 2 - (Math.max(0, T) / PH.Tmax) * g.chartH * scale;
  const ptop = PH.ptop(), Py = P => g.chartH - 2 - ((P - 1) / (ptop - 1)) * g.chartH * scale;
  RG.Ty = Ty; RG.Py = Py; RG.g = g;
  const tp = STOPS.slice(0, 6).map((s, i) => [g.xs[i], Ty(tempAtStop(i, th))]);
  const pp = STOPS.slice(0, 6).map((s, i) => [g.xs[i], Py(presAtStop(i, th))]);
  const dT = monoPath(tp), dP = monoPath(pp);
  const area = dT + `L${f3(g.xs[5])},${g.chartH}L${f3(g.xs[0])},${g.chartH}Z`;
  const stops = STOPS.slice(0, 6).map((s, i) => `<stop offset="${f3((g.xs[i] - g.xs[0]) / (g.xs[5] - g.xs[0]))}" stop-color="${rampCSS(tOfT(tempAtStop(i, th)))}"/>`).join('');
  const active = S.stage === 'stop' ? S.stop : null;
  const vis = tourMax === 'done' ? 7 : tourMax == null ? -1 : tourMax;
  const finish = S.stage === 'finish';
  const peakT = roundT(tempAtStop(3, th)), peakP = roundP(presAtStop(2, th));
  const sc = stopColour(active, th);
  app().style.setProperty('--sc', sc);
  const hi = APP.curveHi && now() - APP.curveHi < 300;
  const drawing = finish && APP.finishT0 && now() - APP.finishT0 < 700;
  /* playhead label position, so peak labels near it can step aside */
  const phx = active != null && active <= 5 ? g.xs[active] : null;
  let phW = 0; if (phx != null) { const r = readouts(active, th); phW = (`${fmtRO(r[0], r[0].v)} °C · ${fmtRO(r[1], r[1].v)}×`.length - 2) * 8.4 + 14; }
  const phL = phx != null ? clamp(phx, phW / 2, g.w - phW / 2) - phW / 2 : 0;
  const near = (x, txt) => { if (phx == null) return false; if (Math.abs(x - phx) < 70) return true; const w = (txt || '').length * 8.4; return x + w / 2 > phL - 8 && x - w / 2 < phL + phW + 8; };
  let s = `<defs><linearGradient id="rg" gradientUnits="userSpaceOnUse" x1="${g.xs[0]}" y1="0" x2="${g.xs[5]}" y2="0">${stops}</linearGradient></defs>`;
  s += `<g class="chart">`;
  s += `<path d="${area}" fill="url(#rg)" fill-opacity="${finish ? .4 : .4}"/>`;
  s += `<path class="tline${drawing ? ' draw' : ''}" d="${dT}"${drawing ? ' pathLength="1"' : ''} fill="none" stroke="url(#rg)" stroke-width="${hi || S.heat ? 3 : 2}" stroke-opacity="${hi ? 1 : .92}" stroke-linecap="round"/>`;
  const tc = rampCSS(tOfT(tempAtStop(3, th)));
  if (!narrow) {
    s += `<path d="${dP}" fill="none" stroke="#f4f1eacc" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    const px = g.xs[2], tx = g.xs[3];
    s += `<text class="pk" x="${f3(px)}" y="${f3(Py(presAtStop(2, th)) - 6)}" text-anchor="middle"${near(px, peakP + '× pressure') ? ' opacity="0"' : ''}>${peakP}× pressure</text>`;
    s += `<text class="pk" x="${f3(tx)}" y="${f3(Ty(tempAtStop(3, th)) - 6)}" text-anchor="middle" style="fill:${tc}"${near(tx, fmtInt(peakT) + ' °C') ? ' opacity="0"' : ''}>${fmtInt(peakT)} °C</text>`;
  } else if (phx == null || Math.abs(g.xs[3] - phx) > 70) {
    s += `<text class="pk" x="${f3(g.xs[3])}" y="${f3(Ty(tempAtStop(3, th)) - 6)}" text-anchor="middle" style="fill:${tc}">${fmtInt(peakT)} °C</text>`;
  }
  if (LAY.cls === 'wide') s += `<text class="segcap" x="0" y="14"${phx != null && phL < 120 ? ' opacity="0"' : ''}>The air's path</text><text class="segcap" x="${f3(g.w * .79)}" y="14">What runs it</text>`;
  s += `</g>`;
  /* node line + progress */
  const ln = (a, b, c) => `<line x1="${f3(a)}" y1="${g.lineY}" x2="${f3(b)}" y2="${g.lineY}" stroke="${c}" stroke-width="1"/>`;
  s += ln(g.xs[0], g.xs[5], '#f4f1ea66') + ln(g.xs[6], g.xs[7], '#f4f1ea66');
  if (active != null) { if (active <= 5) s += ln(g.xs[0], g.xs[active], '#f4f1eab8'); else { s += ln(g.xs[0], g.xs[5], '#f4f1eab8'); s += ln(g.xs[6], g.xs[active], '#f4f1eab8'); } }
  if (phx != null) {
    const y = Ty(tempAtStop(active, th));
    s += `<line x1="${f3(phx)}" y1="${g.lineY - 8}" x2="${f3(phx)}" y2="${f3(y)}" stroke="#f4f1ea99" stroke-width="1"/><circle cx="${f3(phx)}" cy="${f3(y)}" r="4" fill="${sc}" stroke="#0c0f14" stroke-width="1.5"/>`;
    s += `<g id="phl"><rect rx="6" fill="#171b22" fill-opacity=".9"/><text class="phl" text-anchor="middle"></text></g>`;
  }
  svg.innerHTML = s;
  updatePlayLabel();
  if (S.stage !== 'overview' || APP.hoverStop == null) { const rt = $('#rtip'); rt && rt.classList.remove('on'); }
  const lblIdx = narrow ? (active != null ? [active] : [0, 5]) : null;
  $$('#rail .rn').forEach((b, i) => {
    const cur = active === i;
    cur ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current');
    b.classList.toggle('vis', i <= vis && !cur);
    b.classList.toggle('hov', APP.hoverStop === i && !cur);
    b.setAttribute('aria-label', `${STOPS[i].name}, stop ${i + 1} of 8${i <= vis ? ', visited' : ''}`);
    if (lblIdx) {
      const on = lblIdx.includes(i); b.classList.toggle('lbl', on);
      const t = b.querySelector('.t');
      if (on && t) { const w = t.offsetWidth || STOPS[i].name.length * 8, x = g.xs[i]; const dx = clamp(x - w / 2, 0, g.w - w) - (x - w / 2); t.style.transform = dx ? `translateX(${f3(dx)}px)` : ''; }
    } else { b.classList.remove('lbl'); const t = b.querySelector('.t'); if (t && t.style.transform) t.style.transform = ''; }
  });
}
/* live playhead label, "50 °C · 1.5×", counting with the readouts */
function updatePlayLabel() {
  const gEl = $('#phl'); if (!gEl || !RG.g || S.stage !== 'stop' || S.stop == null || S.stop > 5) return;
  const i = S.stop, th = APP.thS, g = RG.g;
  const r = RO.to && RO.shown && RO.to.length >= 2 && RO.to[0].unit === '°C' ? RO.to.map((x, k) => fmtRO(x, RO.shown[k])) : null;
  const ro = readouts(i, th);
  const txt = `${(r ? r[0] : fmtRO(ro[0], ro[0].v)).replace('~', '')} °C · ${(r ? r[1] : fmtRO(ro[1], ro[1].v)).replace('~', '')}×`;
  const t = gEl.querySelector('text'), rc = gEl.querySelector('rect');
  if (t.textContent !== txt) t.textContent = txt;
  const w = txt.length * 8.4 + 14, h = 22, y = RG.Ty(tempAtStop(i, th));
  const cx = clamp(g.xs[i], w / 2, g.w - w / 2);
  const top = y - 10 - h;
  rc.setAttribute('x', f3(cx - w / 2)); rc.setAttribute('y', f3(top)); rc.setAttribute('width', f3(w)); rc.setAttribute('height', h);
  t.setAttribute('x', f3(cx)); t.setAttribute('y', f3(top + 16));
}

/* ---------- instrument column ---------- */
function syncLever() {
  const v = Math.round(S.throttle * 100);
  const thr = $('#thr'), thr2 = $('#thr2');
  if (+thr.value !== v) thr.value = v; if (thr2 && +thr2.value !== v) thr2.value = v;
  const name = detentName(v);
  $('#leverName').textContent = name; if ($('#thr2n')) $('#thr2n').textContent = name;
  $$('#lever .tl').forEach(e => e.classList.toggle('cur', e.textContent === name));
  const F = PH.at(S.throttle).perf.F / 1000, vt = `${name}, ${v} percent, ${F < 0.5 ? 'about 0' : fmtInt(F)} kilonewtons${S.cond === 'cruise' ? ', at 35,000 feet' : ''}`; thr.setAttribute('aria-valuetext', vt); thr2 && thr2.setAttribute('aria-valuetext', vt);
  $('#thumb').style.top = ((1 - v / 100) * (168 - 28)) + 'px';
  $('#leverFill').style.height = (v / 100 * 168) + 'px';
  const ex = S.exploded, ht = S.heat;
  [['#xplBtn', ex], ['#xpl2', ex], ['#heatBtn', ht], ['#heat2', ht]].forEach(([s, on]) => { const b = $(s); if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  $('#playBtn').setAttribute('aria-pressed', APP.playMotion ? 'true' : 'false'); $('#playBtn svg').innerHTML = ICONS[APP.playMotion ? 'pause' : 'play'];
  const p2 = $('#play2'); if (p2) { p2.hidden = !S.reducedMotion; p2.querySelector('span').textContent = 'Motion'; p2.setAttribute('aria-pressed', APP.playMotion ? 'true' : 'false'); }
  const tp = $('#cap .tpill[aria-pressed]'); if (tp) tp.setAttribute('aria-pressed', ht ? 'true' : 'false');
}

/* ---------- leader line and arrival pulse (§4.12, polish item 4) ---------- */
function drawLeader() {
  const svg = $('#leader'); if (!svg) return;
  const rail = $('#rail');
  if (S.exploded) { rail.classList.remove('lead'); const h = XL.leaders || ''; if (svg.innerHTML !== h) svg.innerHTML = h; return; }
  let html = '', lead = false;
  const cam = SC.cam && E.built && !APP.introActive;
  /* one ring at the part on arrival in a stop */
  if (cam && APP.pulse && S.stage === 'stop' && S.stop === APP.pulse.i && !S.reducedMotion) {
    const p = (now() - APP.pulse.t0) / 900;
    if (p >= 0 && p <= 1) { const a = project(SC.cam, anchorWorld(APP.pulse.i, S)); if (a.ok) html += `<circle class="pulse" cx="${f3(a.x)}" cy="${f3(a.y)}" r="${f3(6 + 16 * easeOut(p))}" opacity="${f3(.8 * (1 - p))}"/>`; }
    else if (p > 1) APP.pulse = null;
  }
  /* a leader only in overview, for hover or keyboard focus, never on phone */
  const i = APP.hoverStop;
  if (cam && i != null && S.stage === 'overview' && LAY.cls !== 'phone' && S.layer !== 'course' && !APP.dragging) {
    const a = project(SC.cam, anchorWorld(i, S)), r = rail.getBoundingClientRect();
    if (a.ok && a.x >= 0 && a.x <= LAY.W && a.y >= 0 && a.y <= LAY.H && r.width) {
      const nx = r.left + (RAIL.xs[i] || 0), y0 = r.top + railGeom().lineY - 10;
      const tip = $('#rtip'), th = tip && tip.classList.contains('on') ? tip.offsetHeight + 8 : 0;
      const y1 = r.top - 8 - th;
      html += `<polyline points="${f3(nx)},${f3(y0)} ${f3(nx)},${f3(y1)} ${f3(a.x)},${f3(a.y + 6)}"/><circle cx="${f3(a.x)}" cy="${f3(a.y)}" r="6"/>`;
      lead = true;
    }
  }
  if (pinsOn() && PIN.lead) PIN.lead.forEach(([ax, ay, px, py]) => { const d = Math.hypot(px - ax, py - ay), ux = (px - ax) / d, uy = (py - ay) / d; html += `<line class="pl" x1="${f3(ax)}" y1="${f3(ay)}" x2="${f3(px - ux * 12)}" y2="${f3(py - uy * 12)}"/><circle class="pa" cx="${f3(ax)}" cy="${f3(ay)}" r="2.5"/>`; });
  rail.classList.toggle('lead', lead);
  if (svg.innerHTML !== html) svg.innerHTML = html;
}
/* hover preview card above a rail node (item 12) */
function showRailTip(i) {
  const tip = $('#rtip'); if (!tip) return;
  if (i == null || LAY.cls === 'phone' || S.stage !== 'overview') { tip.classList.remove('on'); return; }
  tip.querySelector('b').textContent = STOPS[i].title; tip.querySelector('span').textContent = `Stop ${i + 1} of 8`;
  const w = tip.offsetWidth || 200, x = clamp(RAIL.xs[i] || 0, w / 2, RAIL.w - w / 2);
  tip.style.left = x + 'px'; tip.classList.add('on');
}

/* ---------- the 2D section on the stage ---------- */
const SEC = { vb: null, anim: null, built: false, mode: 'bp', dash: 0, shim: 0 };
function buildSection2D() {
  const svg = $('#sec');
  svg.innerHTML = sectionSVG({ pfx: 'st', mode: 'stage', th: APP.thS });
  const hits = Object.entries(HIT2D).map(([part, rects]) => {
    const i = PARTS.indexOf(part);
    return rects.map(([x0, x1, r0, r1]) => `<rect class="hit" data-stop="${i}" role="button" tabindex="-1" aria-label="${STOPS[i].name}: stop ${i + 1} of 8" x="${x0}" y="${-r1}" width="${x1 - x0}" height="${r1 - r0}"/>` + (part !== 'control' ? `<rect class="hit" data-stop="${i}" aria-hidden="true" x="${x0}" y="${r0}" width="${x1 - x0}" height="${r1 - r0}"/>` : '')).join('');
  });
  /* shafts first so every other part sits on top of it */
  const order = [6, 0, 1, 2, 3, 4, 5, 7];
  svg.insertAdjacentHTML('beforeend', `<g class="hits">${order.map(i => hits[i]).join('')}</g>`);
  SEC.built = true;
}
function sec2DBox(st) {
  if (st.stage === 'intro0') return [-5.6, -2.0, -2.7, 2.7];
  if (st.stage === 'stop' && st.stop != null) return STOP2D[st.stop].slice();
  const k = st.exploded || (st.xk || 0) > 0 ? st.xk || 0 : 0;
  if (k <= .18) return [-5.6, 5.4, -2.7, 2.7];
  const a = easeIO(clamp((k - .18) / .37, 0, 1)), b = easeIO(clamp((k - .55) / .45, 0, 1));
  const x0 = lerp(lerp(-5.6, -7.1, a), -10.2, b), x1 = lerp(lerp(5.4, 9.0, a), 13.2, b), h = lerp(2.7, 3.3, a);
  return [x0, x1, -h, h];
}
function vbFor(box) {
  const s = S.exploded && LAY.x ? LAY.x : LAY.safe, W = LAY.W, H = LAY.H;
  const bw = box[1] - box[0], bh = box[3] - box[2];
  const k = Math.min(s.w / bw, s.h / bh);
  const cx = (box[0] + box[1]) / 2, cy = (box[2] + box[3]) / 2;
  return [cx - (s.x + s.w / 2) / k, cy - (s.y + s.h / 2) / k, W / k, H / k];
}
function setSecView(st, instant) {
  const to = vbFor(sec2DBox(st)), svg = $('#sec');
  const from = SEC.vb || to;
  if (instant || S.reducedMotion || !SEC.vb) { SEC.vb = to; svg.setAttribute('viewBox', to.map(f3).join(' ')); SEC.anim = null; return; }
  SEC.anim = { from, to, t0: now(), dur: 1100 };
}
function tickSec(t) {
  const svg = $('#sec');
  if (SEC.anim) {
    const p = clamp((t - SEC.anim.t0) / SEC.anim.dur, 0, 1), k = easeIO(p);
    SEC.vb = SEC.anim.from.map((v, i) => lerp(v, SEC.anim.to[i], k));
    svg.setAttribute('viewBox', SEC.vb.map(f3).join(' '));
    if (p >= 1) SEC.anim = null;
  }
}
function updateSec2D(dt) {
  if (!SEC.built) return;
  const svg = $('#sec'); const st = S;
  const inStop = st.stage === 'stop' && st.stop != null && st.stop !== 6;
  svg.classList.toggle('dimmed', inStop);
  svg.classList.toggle('s6', st.stage === 'stop' && st.stop === 6);
  svg.classList.toggle('expl', st.exploded || (st.xk || 0) > .12);
  const focus = inStop ? PARTS[st.stop] : null;
  if (SEC.focus !== focus) { $$('.sp', svg).forEach(e => e.classList.toggle('focus', !!focus && e.classList.contains('p-' + focus))); SEC.focus = focus; }
  /* the teardown in 2D: the same dx(g, k) as the 3D parts (dy, dz ignored; the control unit lifts) */
  const xk = st.xk || 0;
  if (SEC.xk !== xk) {
    $$('.eg', svg).forEach(g => { const n = g.getAttribute('data-g'); const dx = xk > 0 ? (n === 'gShaft' ? 0 : xOffset(n, xk, 'bench').p[0]) : 0, dy = n === 'gCtl' ? -.9 * XWIN(xk, .22, .40) : 0; g.setAttribute('transform', dx || dy ? `translate(${f3(dx)},${f3(dy)})` : ''); });
    if (SEC.xk != null && !SEC.anim && APP.mode === '2d') { SEC.vb = vbFor(sec2DBox(st)); svg.setAttribute('viewBox', SEC.vb.map(f3).join(' ')); }
    SEC.xk = xk;
  }
  const xsel = st.exploded && st.xsel ? XP[st.xsel] : null, xkey = xsel ? xsel.id : '';
  if (SEC.xsel !== xkey) { svg.classList.toggle('xs', !!xsel); $$('.eg', svg).forEach(g => g.classList.toggle('xon', !!xsel && xsel.grps.includes(g.getAttribute('data-g')))); SEC.xsel = xkey; }
  /* throttle-driven paint */
  const th = APP.thS;
  if (Math.abs((SEC.th == null ? -1 : SEC.th) - th) > .01) {
    const cg = $('#stgc'), bg = $('#stgb');
    if (cg) coreGradStops(th).forEach(([o, c], i) => cg.children[i] && cg.children[i].setAttribute('stop-color', c));
    if (bg) bypassGradStops(th).forEach(([o, c], i) => bg.children[i] && bg.children[i].setAttribute('stop-color', c));
    $$('.lglow', svg).forEach(g => g.style.opacity = (.15 + .85 * APP.glow).toFixed(3));
    SEC.th = th;
  }
  const moving = !S.reducedMotion || APP.playMotion;
  if (moving && SEC.mode === 'fb') {
    SEC.dash -= dt * (0.10 + 0.32 * th) * 2.2;
    const v = f3(SEC.dash);
    $$('.fl', svg).forEach(p => p.style.strokeDashoffset = v);
    SEC.shim += dt * (2 + 6 * th);
    svg.classList.toggle('shim', Math.floor(SEC.shim) % 2 === 1);
  }
  /* breath bar */
  const bx = APP.breathX, show = APP.breathVis && SEC.mode === 'fb';
  const set = (cls, x, r0, r1, sign, c) => { const e = $('.breath2d .' + cls, svg); if (!e) return; if (!show || r1 <= r0) { e.setAttribute('height', 0); return; } e.setAttribute('x', f3(x - .025)); e.setAttribute('y', f3(sign < 0 ? -r1 : r0)); e.setAttribute('height', f3(r1 - r0)); e.style.fill = c; };
  if (bx != null) {
    const R = breathRings(bx), T = rampCSS(tOfT(coreTempAt(bx, th))), Tb = rampCSS(tOfT(bypassTempAt(bx, th)));
    set('br-u', bx, R[0], R[1], -1, T); set('br-l', bx, R[0], R[1], 1, T); set('br-u2', bx, R[2], R[3], -1, Tb); set('br-l2', bx, R[2], R[3], 1, Tb);
  } else ['br-u', 'br-l', 'br-u2', 'br-l2'].forEach(c => set(c, 0, 0, 0, 1, ''));
}

/* ================================================================
   the teardown (Part B): layout, labels, header, bar, card
   ================================================================ */
const XSIDE = { inlet: 'a', fan: 'b', case: 'a', control: 'b', booster: 'b', hpc: 'a', comb: 'b', hpt: 'a', lpt: 'b', nozzle: 'a', shafts: 'b', fanmod: 'b', core: 'a' };
const stageW = (W, cls, courseOpen) => cls === 'wide' && courseOpen ? W - Math.min(600, W * .46) : W;
const xOrient = (W, H, cls, courseOpen) => APP.mode === '2d' ? 'bench' : (stageW(W, cls, courseOpen) / H < 1.25 ? 'stack' : 'bench');
/* the teardown fitting rectangle (B4 table); stack layouts keep the header clear */
function xsafeFor(W, H, cls, o) {
  o = o || {};
  const orient = xOrient(W, H, cls, o.courseOpen);
  if (orient === 'bench') { const y = H >= 700 ? 230 : clamp(Math.round(H * .3), 150, 230); return { orient, x: 24, y, w: W - 48, h: Math.max(100, H - 116 - 56 - y) }; }
  if (cls === 'phone') { const w = Math.max(150, Math.min(.42 * W, 260)); return { orient, x: 8, y: 60, w, h: Math.max(200, H - 60 - Math.max(166, (o.sheetH || 148) + 18)), col: 8 + w + 10 }; }
  const y = 64 + (o.headH != null ? o.headH : 98) + 14;
  if (cls === 'wide' && o.courseOpen) return { orient, x: 24, y, w: 260, h: Math.max(200, H - y - 136), col: 24 + 260 + 24 };
  const x = Math.max(24, (W - 584) / 2);
  return { orient, x, y, w: 260, h: Math.max(200, H - y - 136), col: x + 260 + 24 };
}
/* the stage beside the open course sheet is short: the header drops its sentence there */
const xCompactHead = () => LAY.cls === 'wide' && S.layer === 'course';
function computeXSafe() {
  const hd = $('#xhead'); app().classList.toggle('xcompact', xCompactHead());
  const hh = hd && hd.offsetHeight && LAY.cls !== 'phone' ? hd.offsetHeight : null;
  LAY.xsafe = LAY.x = xsafeFor(LAY.W, LAY.H, LAY.cls, { courseOpen: S.layer === 'course', headH: hh, sheetH: LAY.cls === 'phone' ? phoneSheetH() : null });
  return LAY.xsafe;
}
/* which labels show at k: the five modules (plus control and shafts) in chapter 2, all eleven parts from 0.62 */
function xLabelSet(k) {
  const out = [];
  const fadeIn = a => clamp((k - a) / .04, 0, 1), xIn = clamp((k - .62) / .12, 0, 1);
  const appear = { inlet: .40, nozzle: .42, lpt: .48, control: .40, shafts: .48 };
  XPARTS.forEach(p => {
    let a;
    if (appear[p.id] != null) a = fadeIn(appear[p.id]);
    else a = xIn;
    out.push({ key: p.id, id: p.id, parts: [p.id], kind: 'part', a, n: p.i + 1, name: p.name, role: p.role, shaft: p.shaft });
  });
  XMODS.filter(m => m.parts.length > 1).forEach(m => out.push({ key: m.id, id: m.sel, parts: m.parts, kind: 'mod', a: Math.min(fadeIn(m.id === 'core' ? .50 : .40), 1 - xIn), name: m.name, role: m.role, shaft: null }));
  return out;
}
/* label size: measured once laid out, estimated before that (and in tests without a layout engine) */
const XL = { size: {}, names: false, key: '', last: null, chap: -1 };
function xLabelSize(it, names, o) {
  const k = it.key + (names ? '|n' : '');
  if (XL.size[k] && !(o && o.cls)) return XL.size[k];
  const ph = (o && o.cls || LAY.cls) === 'phone';
  const nameW = it.name.length * 8.1 + (it.kind === 'part' ? (ph ? 40 : 24 + 14) : 0) + (ph ? 8 : 18), roleW = it.role.length * (ph ? 6.2 : 6.9) + (ph ? 8 : 24 + 18);
  return { w: Math.round(Math.max(names ? nameW : Math.max(nameW, roleW), 120)), h: 44 };
}
const rectHit = (a, b, m) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;
const boxRect = B => ({ x: B.x0, y: B.y0, w: B.x1 - B.x0, h: B.y1 - B.y0 });
/* place labels: bench = rows above and below the parts, stack = one column on the right */
function xLayoutLabels(items, boxes, W, H, xs, lim) {
  const out = [];
  if (xs.orient === 'stack') {
    const col = xs.col, list = items.filter(it => boxes[it.key]).map(it => { const B = boxes[it.key]; return Object.assign({}, it, { x: col, y: B.cy - it.h / 2, B }); });
    list.sort((a, b) => a.y - b.y);
    /* 6 px between hit areas when there is room; on a short stage the 44 px hit areas may touch */
    const sumH = list.reduce((a, L) => a + L.h, 0), G = list.length > 1 ? clamp((lim.b - lim.t - sumH) / (list.length - 1), XL.names ? -8 : 0, 6) : 6;
    for (let i = 1; i < list.length; i++) list[i].y = Math.max(list[i].y, list[i - 1].y + list[i - 1].h + G);
    for (let i = list.length - 1; i >= 0; i--) list[i].y = Math.min(list[i].y, (i < list.length - 1 ? list[i + 1].y - list[i].h - G : lim.b - list[i].h));
    for (let i = 0; i < list.length; i++) list[i].y = Math.max(list[i].y, i ? list[i - 1].y + list[i - 1].h + G : lim.t);
    list.forEach(L => {
      const B = L.B, my = L.y + L.h / 2;
      const sx = L.key === 'control' ? B.cx : B.x1 - 3;
      L.dot = [sx, B.cy]; L.lead = [[sx, B.cy], [Math.max(sx + 4, col - 26), B.cy], [col - 4, my]];
      out.push(L);
    });
    return out;
  }
  const list = items.filter(it => boxes[it.key]).map(it => { const B = boxes[it.key], side = it.key === 'control' && APP.mode === '2d' ? 'a' : XSIDE[it.key] || 'a'; return Object.assign({}, it, { side, B, x: clamp(B.cx - it.w / 2, lim.l, lim.r - it.w), y: side === 'a' ? B.y0 - 12 - it.h : B.y1 + 12 }); });
  const others = Object.keys(boxes).filter(k => !XMODS.some(m => m.id === k && m.parts.length > 1)).map(k => ({ k, r: boxRect(boxes[k]) }));
  const clearParts = () => list.forEach(L => {
    for (let it = 0; it < 4; it++) {
      let moved = false;
      others.forEach(o => { if (L.parts.includes(o.k) || (L.kind === 'mod' && L.parts.includes(o.k))) return; if (!rectHit(L, o.r, 4)) return; if (L.side === 'a') L.y = Math.min(L.y, o.r.y - 12 - L.h); else L.y = Math.max(L.y, o.r.y + o.r.h + 12); moved = true; });
      if (!moved) break;
    }
  });
  const pushApart = () => {
    for (let it = 0; it < 40; it++) {
      let any = false;
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j]; if (a.a < .05 || b.a < .05) continue;
        if (!rectHit(a, b, 8)) continue;
        any = true;
        const [l, r] = a.x + a.w / 2 <= b.x + b.w / 2 ? [a, b] : [b, a];
        const need = (l.x + l.w + 8 - r.x) / 2 + .5;
        l.x = clamp(l.x - need, lim.l, lim.r - l.w); r.x = clamp(r.x + need, lim.l, lim.r - r.w);
        if (rectHit(l, r, 8)) { /* stuck at an edge: stack vertically instead */ const lo = l.side === 'a' ? (l.y < r.y ? l : r) : (l.y > r.y ? l : r); if (l.side === 'a') lo.y = Math.min(l.y, r.y) - lo.h - 8; else lo.y = Math.max(l.y, r.y) + (lo === l ? r.h : l.h) + 8; }
      }
      if (!any) break;
    }
  };
  clearParts(); pushApart(); clearParts(); pushApart();
  list.forEach(L => {
    L.y = clamp(L.y, lim.t, lim.b - L.h);
    if (L.hdr && rectHit(L, L.hdr, 6)) L.y = L.hdr.y + L.hdr.h + 6;
    const B = L.B, dx = B.cx, dy = L.side === 'a' ? B.y0 + 5 : B.y1 - 5;
    const lx = clamp(dx, L.x + 12, L.x + L.w - 12), ly = L.side === 'a' ? L.y + L.h : L.y;
    L.dot = [dx, dy]; L.lead = [[lx, ly], [dx, dy]];
    out.push(L);
  });
  return out;
}

/* ---------- header ---------- */
function xHeadChap(k) { return k >= .995 ? 3 : k >= .55 - 1e-6 ? 2 : 1; }
function renderXHead(force) {
  const n = xHeadChap(S.xk), key = n + '|' + LAY.cls + (LAY.x && LAY.x.orient) + S.layer + (S.course && S.course.k) + S.xspool;
  const hd = $('#xhead .xh-in'); if (!hd) return;
  if (!force && XL.headKey === key) return;
  const first = !XL.headKey; XL.headKey = key;
  const C = XCHAP[n], stack = LAY.x && LAY.x.orient === 'stack';
  const sent = (n === 3 && !S.xspool ? 'The glyphs show what turns together: ● with the fan, ◆ with the core, ○ stays still. Pick any part.' : C.say) + (n === 1 && stack ? ' ' + C.stack : '');
  const link = n >= 2 && !(S.layer === 'course' && S.course && S.course.view === 'module' && S.course.k === 'O') ? `<button class="qlnk xwhy" type="button" data-act="mod" data-k="O">Why engines are built this way</button>` : '';
  const html = `<p class="eyebrow">Taken apart · ${n} of 3</p><h2 id="xTitle" tabindex="-1">${esc(C.title)}</h2><p class="xsent">${esc(sent)}</p>${link}`;
  if (first || S.reducedMotion) { hd.innerHTML = html; return; }
  hd.classList.add('out'); clearTimeout(XL.headT);
  XL.headT = setTimeout(() => { hd.innerHTML = html; hd.classList.remove('out'); if (LAY.x && LAY.x.orient === 'stack' && LAY.cls !== 'phone') refitX(); }, 150);
}
/* ---------- labels (DOM) ---------- */
const glyphOf = sh => sh === 'both' ? `<i class="gl" style="color:#7fb2ff;font-style:normal">●</i><i class="gl" style="color:#ffb14a;font-style:normal">◆</i>` : `<i class="gl" style="color:${SHAFTCHIP[sh][3] || 'var(--ink-3)'};font-style:normal">${SHAFTCHIP[sh][0]}</i>`;
function buildXLabels() {
  const ol = $('#xlabs'); if (!ol || ol.children.length) return;
  ol.innerHTML = XPARTS.map((p, i) => `<li><button class="xlab" type="button" data-xp="${p.id}" tabindex="${i ? -1 : 0}" aria-label="${esc(p.name)}. ${esc(p.role)}. Part ${i + 1} of 11. ${p.shaft === 'both' ? 'Both shafts' : p.shaft === 'fixed' ? 'Stays still' : 'Turns with the ' + SHAFTCHIP[p.shaft][1].toLowerCase()}."><span class="xn"><span class="num">${i + 1}</span>${glyphOf(p.shaft)}<span>${esc(p.name)}</span></span><span class="xr">${esc(p.role)}</span></button></li>`).join('');
  $('#xmods').innerHTML = XMODS.filter(m => m.parts.length > 1).map(m => `<button class="xlab" type="button" tabindex="-1" data-xp="${m.sel}" data-xm="${m.id}"><span class="xn"><span>${esc(m.name)}</span></span><span class="xr" style="padding-left:0">${esc(m.role)}</span></button>`).join('');
}
function xLabelEls() { const m = {}; $$('#xlabs .xlab').forEach(b => m[b.getAttribute('data-xp')] = b); $$('#xmods .xlab').forEach(b => m[b.getAttribute('data-xm')] = b); return m; }
/* screen boxes of the parts (3D: projected silhouettes, 2D: from the section's view box) */
function xBoxes(cam, W, H) {
  const out = {};
  if (cam && E.built) XPARTS.forEach(p => { const b = partSilBox(p.id, cam, W, H); if (b) out[p.id] = b; });
  else if (SEC.vb) {
    const vb = SEC.vb, sx = W / vb[2], sy = H / vb[3];
    XPARTS.forEach(p => { const g = p.grps[0], o = g === 'gShaft' ? { p: [0, 0, 0] } : xOffset(g, S.xk, 'bench'), dy = g === 'gCtl' ? -.9 * XWIN(S.xk, .22, .40) : 0;
      let x0 = p.x[0] + o.p[0], x1 = p.x[1] + o.p[0], r0 = -p.r, r1 = p.r;
      if (p.id === 'control') { x0 = -2.91; x1 = -2.29; r0 = -(2.25 + .16) + dy; r1 = -2.05 + dy; }
      out[p.id] = { x0: (x0 - vb[0]) * sx, x1: (x1 - vb[0]) * sx, y0: (r0 - vb[1]) * sy, y1: (r1 - vb[1]) * sy }; out[p.id].cx = (out[p.id].x0 + out[p.id].x1) / 2; out[p.id].cy = (out[p.id].y0 + out[p.id].y1) / 2; });
  }
  XMODS.filter(m => m.parts.length > 1).forEach(m => { const bs = m.parts.map(k => out[k]).filter(Boolean); if (!bs.length) return; const b = { x0: Math.min(...bs.map(q => q.x0)), x1: Math.max(...bs.map(q => q.x1)), y0: Math.min(...bs.map(q => q.y0)), y1: Math.max(...bs.map(q => q.y1)) }; b.cx = (b.x0 + b.x1) / 2; b.cy = (b.y0 + b.y1) / 2; out[m.id] = b; });
  return out;
}
function xLimits(W, H, xs, cls, courseOpen) {
  cls = cls || LAY.cls; courseOpen = courseOpen == null ? S.layer === 'course' : courseOpen;
  const phone = cls === 'phone';
  const right = cls === 'wide' && courseOpen ? W - Math.min(600, W * .46) - 12 : W - 12;
  const bottom = phone ? H - (S.exploded && LAY.cls === 'phone' ? Math.max(148, LAY.sheetH || 148) : 148) - 6 : H - 16 - 92 - 6;
  return { l: 12, r: right, t: phone ? 56 : xs && xs.orient === 'stack' ? xs.y - 6 : 60, b: bottom };
}
/* compute and apply the label layout; called on frames where the camera or k changed */
function placeXLabels(force) {
  if (!S.exploded) return;
  const W = LAY.W, H = LAY.H, xs = LAY.x || computeXSafe();
  const cam = SC.cam && E.built && APP.mode !== '2d' ? SC.cam : null;
  const sig = (cam ? cam.matrixWorld.elements.map(v => v.toFixed(3)).join() + cam.projectionMatrix.elements[8].toFixed(4) : (SEC.vb || []).join()) + '|' + S.xk.toFixed(4) + '|' + W + 'x' + H + S.xsel + LAY.cls + S.layer + XL.names + (APP.xhover || '');
  if (!force && sig === XL.key) return;
  XL.key = sig;
  const els = xLabelEls(), boxes = xBoxes(cam, W, H);
  const portrait2D = !cam && LAY.W / LAY.H < 1.25;
  const hdr = $('#xhead'), hr = hdr && hdr.offsetHeight ? hdr.getBoundingClientRect() : null;
  /* a short stack (e.g. 375x667) cannot give eleven two-line labels 50 px each: names only, roles go to the bar's title line */
  { const lm = xLimits(W, H, xs), nm = xs.orient === 'stack' && lm.b - lm.t < 11 * 44 + 60; if (nm !== XL.names) { XL.names = nm; app().classList.toggle('xnames', nm); } }
  const items = xLabelSet(S.xk).map(it => { const sz = xLabelSize(it, XL.names); return Object.assign(it, sz, { hdr: hr && xs.orient === 'bench' ? { x: hr.left, y: hr.top, w: hr.width, h: hr.height } : null }); });
  const vis = items.filter(it => it.a > .02 && !(S.xsel && (it.id !== S.xsel || it.kind === 'mod' || xs.orient === 'stack')));
  const lay = portrait2D ? [] : xLayoutLabels(vis, boxes, W, H, xs, xLimits(W, H, xs));
  XL.last = { lay, boxes, xs };
  const placed = {};
  lay.forEach(L => placed[L.key] = L);
  Object.keys(els).forEach(k => {
    const el = els[k], L = placed[k];
    if (!L) { el.classList.add('off'); el.style.opacity = ''; return; }
    el.classList.remove('off');
    el.style.transform = `translate3d(${Math.round(L.x)}px,${Math.round(L.y)}px,0)`;
    el.style.opacity = L.a >= .999 ? '' : f3(L.a);
    el.classList.toggle('sel', S.xsel === k);
    el.classList.toggle('hov', APP.xhover === k && S.xsel !== k);
  });
  /* measure real sizes once there is layout, then lay out again next time */
  let remeasure = false;
  lay.forEach(L => { const el = els[L.key]; if (el && el.offsetWidth) { const k = L.key + (XL.names ? '|n' : ''); const w = el.offsetWidth, h = Math.max(44, el.offsetHeight); if (!XL.size[k] || Math.abs(XL.size[k].w - w) > 1 || XL.size[k].h !== h) { XL.size[k] = { w, h }; remeasure = true; } } });
  if (remeasure) { XL.key = ''; }
  /* leaders: one path */
  let d = '', dh = '', dots = '';
  lay.forEach(L => { if (L.a < .3) return; const seg = 'M' + L.lead.map(p => f3(p[0]) + ',' + f3(p[1])).join('L'); if (APP.xhover === L.key || S.xsel === L.key) dh += seg; else d += seg; dots += `<circle class="xd" cx="${f3(L.dot[0])}" cy="${f3(L.dot[1])}" r="3"/>`; });
  XL.leaders = `<path class="xl" d="${d}"/>${dh ? `<path class="xlh" d="${dh}"/>` : ''}${dots}`;
  placeXSubs(cam, W, H);
}
/* P1: up to three sub-labels on the selected part */
const XSUBS = {
  fan: [[`${FAN_N} blades`, [-3.52, 1.75, 62]], ['Spinner', [-4.3, .22, 70]]],
  case: [['Guide vanes', [-2.40, 1.55, 112]], ['Acoustic lining', [-3.95, 1.99, 112]]],
  hpc: [['9 stages', [-1.0, .72, 112]], ['Discs and drum', [-1.45, .40, 70]]],
  comb: [['Fuel nozzles', [.10, .98, 106]], ['Liner', [.50, .90, 106]]],
  hpt: [['Guide vanes', [1.04, .82, 108]], ['Blades and discs', [1.33, .55, 60]]],
  nozzle: [['Rear frame', [2.82, 1.10, 112]], ['Plug', [3.80, .34, 60]]],
  shafts: [['Fan shaft (inside)', [-3.4, .11, 60]], ['Core shaft (outside)', [0, .20, 60]], ['Bearings', [-3.05, .25, 60]]]
};
function placeXSubs(cam, W, H) {
  const box = $('#xsubs'); if (!box) return;
  const list = S.xsel && cam && !CAM.flight ? XSUBS[S.xsel] || [] : [];
  const key = (S.xsel || '') + list.length;
  if (box.getAttribute('data-k') !== key) { box.setAttribute('data-k', key); box.innerHTML = list.map(([t]) => `<span class="xsub">${esc(t)}</span>`).join(''); }
  const els = $$('.xsub', box);
  /* project, then push overlapping tags apart vertically */
  const R = list.map(([t, a], i) => {
    const g = XP[S.xsel].grps[0], ph = a[2] * DEG;
    const p = project(cam, localToWorldIn(g, [a[0], a[1] * Math.cos(ph), a[1] * Math.sin(ph)]));
    const el = els[i], w = el && el.offsetWidth ? el.offsetWidth : t.length * 7.6 + 18;
    return { el, ok: p.ok, x: p.x + 10, y: p.y - 26, w, h: 26 };
  });
  for (let it = 0; it < 12; it++) { let mv = false; for (let i = 0; i < R.length; i++) for (let j = 0; j < R.length; j++) { if (i === j) continue; const a = R[i], b = R[j]; if (a.y > b.y || (a.y === b.y && i > j)) continue; if (rectHit(a, b, 4)) { const d = (a.y + a.h + 4 - b.y) / 2 + .5; a.y -= d; b.y += d; mv = true; } } if (!mv) break; }
  R.forEach(r => { if (!r.el) return; if (!r.ok) { r.el.style.opacity = '0'; return; } r.el.style.opacity = ''; r.el.style.transform = `translate3d(${Math.round(r.x)}px,${Math.round(r.y)}px,0)`; });
}

/* ---------- the bar ---------- */
function buildXBar() {
  const d = $('#xbar .xdets'); if (!d || d.children.length) return;
  d.innerHTML = XCHAP.map((c, i) => `<button type="button" data-xdet="${i}" style="left:${c.k * 100}%">${esc(c.name)}</button>`).join('');
}
const xValueText = k => { const n = chapOf(k); return `${XCHAP[n].name}, ${Math.round(k * 100)} percent`; };
function updateXBar() {
  const inp = $('#xk'); if (!inp) return;
  const v = Math.round(S.xk * 100);
  if (+inp.value !== v && D_.activeElement !== inp) inp.value = v; else if (+inp.value !== v && !APP.xDrag) inp.value = v;
  inp.setAttribute('aria-valuetext', xValueText(S.xk));
  const n = chapOf(S.xk);
  const sw0 = $('#xbar .xscr'); if (sw0) { const w = sw0.offsetWidth; if (w && w !== XL.scrW) { XL.scrW = w; $('#xbar').classList.toggle('xnarrow', w < 440); } }
  const rw = $('#rail').offsetWidth; if (rw && rw !== XL.railW) { XL.railW = rw; $('#xbar').classList.toggle('xtight', LAY.cls !== 'phone' && rw < 700); }
  $$('#xbar .xdets button').forEach((b, i) => i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
  const dn = $('#xbar .xdn'); if (dn && dn.textContent !== XCHAP[n].name) dn.textContent = XCHAP[n].name;
  const pl = $('#xplay'), playing = !!(APP.xtl && APP.xtl.play);
  if (pl && pl.getAttribute('aria-pressed') !== String(playing)) { pl.setAttribute('aria-pressed', playing); pl.setAttribute('aria-label', playing ? 'Pause' : 'Play the teardown'); pl.querySelector('svg').innerHTML = ICONS[playing ? 'pause' : 'play']; }
  const sw = $('#xspool'); if (sw) sw.setAttribute('aria-checked', S.xspool ? 'true' : 'false');
  const pos = $('#xpos'); const ph = LAY.cls === 'phone', pt = S.xsel ? `${XP[S.xsel].i + 1}${ph ? '/' : ' of '}11` : `–${ph ? '/' : ' of '}11`; if (pos && pos.textContent !== pt) pos.textContent = pt;
  const t = $('#xbTitle');
  if (t) { const p = S.xsel ? XP[S.xsel] : APP.xfocus ? XP[APP.xfocus] : null; const C = XCHAP[xHeadChap(S.xk)]; const showSent = APP.xSentT && now() - APP.xSentT < 5000; const html = p ? `${esc(p.name)}<small>${esc(p.role)}</small>` : showSent ? `<small class="xs">${esc(C.say)}</small>` : esc(C.title); if (t.innerHTML !== html) t.innerHTML = html; }
}
/* ---------- the card ---------- */
function xCardHTML(id) {
  const p = XP[id], i = p.i, prev = XPARTS[i - 1], next = XPARTS[i + 1];
  const chip = p.shaft === 'both' ? `<span class="xc-chip"><i style="color:#7fb2ff">●</i> Fan shaft</span><span class="xc-chip"><i style="color:#ffb14a">◆</i> Core shaft</span>` : (() => { const c = SHAFTCHIP[p.shaft]; return `<span class="xc-chip"><i style="color:${c[3] || 'var(--s-ink-3)'}">${c[0]}</i> ${esc(c[1])}${c[2] ? ' · ' + esc(c[2]) : ''}</span>`; })();
  const stop = STOPS[p.stop];
  return `<p class="xc-eb"><span>Part ${i + 1} of 11</span>${chip}</p>
  <h2 id="xcName" tabindex="-1">${esc(p.name)}</h2>
  <div class="xc-body"><p class="xc-t">${esc(p.text)}</p>
  <ul class="xc-facts">${p.facts().map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>
  <button class="xc-see" type="button" data-act="xsee" data-stop="${p.stop}" aria-label="See it working: stop ${p.stop + 1}, ${esc(stop.name)}"><span>See it working: Stop ${p.stop + 1}, ${esc(stop.name)}</span>${ico('chev')}</button>
  <div class="xc-deep"><span>Go deeper:</span>${p.mods.map(k => `<button type="button" data-act="mod" data-k="${k}">${esc(MOD[k].tag)}</button>`).join('')}</div>
  <div class="xc-foot"><button type="button" data-xstep="-1"${prev ? '' : ' disabled style="visibility:hidden"'}>${ico('chevL')}${prev ? esc(prev.name) : ''}</button><button type="button" class="xc-all" data-act="xclose">All parts</button><button type="button" data-xstep="1"${next ? '' : ' disabled style="visibility:hidden"'}>${next ? esc(next.name) : ''}${ico('chev')}</button></div>`;
}

/* ---------- engineering-detail pins (A4) ---------- */
const PIN = { key: '', open: null };
const pinLocal = p => { const a = p.a; const r = typeof a[1] === 'string' ? radiusAt('coreOuter', a[0]) + .05 + parseFloat(a[1].slice(3)) : a[1]; const ph = a[2] * DEG; return [a[0], r * Math.cos(ph), r * Math.sin(ph)]; };
const pinsOn = () => S.detail && !S.heat && !S.exploded && S.stage === 'stop' && S.stop != null && APP.mode !== '2d';
function renderPins() {
  const ol = $('#pins'); if (!ol) return;
  const list = pinsOn() ? pinsAt(S.stop) : [];
  const key = list.map(p => p.id).join();
  if (key === PIN.key) return;
  PIN.key = key; hidePinCard();
  ol.innerHTML = list.map((p, i) => `<li><button class="dpin" type="button" data-pin="${p.id}" aria-expanded="false" aria-label="${i + 1}: ${esc(p.name)}. ${esc(p.line)}${p.moves ? ' Move the thrust lever to see it work.' : ''}"><i>${i + 1}</i></button></li>`).join('');
}
/* spread pins that project too close together (44 px apart at least) and keep them inside the safe rectangle;
   a pin that had to move keeps a short leader to its true spot */
function pinLayout(pts, sf) {
  const P = pts.map(q => ({ x: q.x, y: q.y })), D = 46, m = 16;
  const box = q => { q.x = clamp(q.x, sf.x + m, sf.x + sf.w - m); q.y = clamp(q.y, sf.y + m, sf.y + sf.h - m); };
  P.forEach(box);
  for (let it = 0; it < 80; it++) {
    let moved = false;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      let dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, d = Math.hypot(dx, dy);
      if (d >= D) continue;
      if (d < .01) { dx = 1; dy = j % 2 ? .6 : -.6; d = Math.hypot(dx, dy); }
      const push = (D - d) / 2 + .2, ux = dx / d, uy = dy / d;
      P[i].x -= ux * push; P[i].y -= uy * push; P[j].x += ux * push; P[j].y += uy * push; box(P[i]); box(P[j]); moved = true;
    }
    if (!moved) break;
  }
  return P;
}
function placePins() {
  const ol = $('#pins'); if (!ol || !ol.children.length || !SC.cam) return;
  const list = pinsAt(S.stop), lis = $$('li', ol);
  const Q = list.map(p => project(SC.cam, localToWorldIn(p.g, pinLocal(p))));
  const L = pinLayout(Q, LAY.safe);
  PIN.lead = [];
  lis.forEach((li, i) => {
    const q = Q[i], l = L[i]; if (!q) return;
    li.style.transform = `translate3d(${Math.round(l.x)}px,${Math.round(l.y)}px,0)`; li.style.visibility = q.ok ? '' : 'hidden';
    if (q.ok && Math.hypot(l.x - q.x, l.y - q.y) > 14) PIN.lead.push([q.x, q.y, l.x, l.y]);
  });
  if (PIN.open) positionPinCard();
}
function showPinCard(btn) {
  const p = pinById(btn.getAttribute('data-pin')); if (!p) return;
  const c = $('#pcard'); PIN.open = btn;
  $$('#pins .dpin').forEach(b => b.setAttribute('aria-expanded', b === btn ? 'true' : 'false'));
  c.innerHTML = `<b>${esc(p.name)}</b><span>${esc(p.line)}</span>${p.moves ? '<em>Move the thrust lever to see it work.</em>' : ''}`;
  c.classList.add('on'); positionPinCard();
}
function positionPinCard() {
  const c = $('#pcard'), b = PIN.open; if (!b || !b.isConnected) return hidePinCard();
  const r = b.getBoundingClientRect(), w = c.offsetWidth || 240, h = c.offsetHeight || 80;
  let x = r.left + r.width / 2 + 18, y = r.top + r.height / 2 - h / 2;
  if (x + w > LAY.W - 8) x = r.left + r.width / 2 - 18 - w;
  c.style.left = clamp(x, 8, LAY.W - w - 8) + 'px'; c.style.top = clamp(y, 60, LAY.H - h - 8) + 'px';
}
function hidePinCard() { PIN.open = null; const c = $('#pcard'); c && c.classList.remove('on'); $$('#pins .dpin').forEach(b => b.setAttribute('aria-expanded', 'false')); }

/* ---------- "Real vs simplified" (A6) ---------- */
const BLADE_SVG = `<svg viewBox="0 0 328 150" role="img" aria-label="Drawing of a turbine blade with internal air passages and rows of small cooling holes">
<title>A real first-stage blade</title>
<path d="M120 128 C112 92 116 52 132 20 C150 14 178 14 196 22 C206 58 204 96 196 128 Z" fill="none" stroke="var(--s-ink)" stroke-width="1.6"/>
<path d="M104 128 h108 v14 h-108 z" fill="none" stroke="var(--s-ink)" stroke-width="1.6"/>
<path d="M140 124 V36 C140 28 152 28 152 36 V116 C152 124 164 124 164 116 V36 C164 28 176 28 176 36 V112 C176 120 188 120 188 112 V40" fill="none" stroke="#8fd0ff" stroke-width="1.6" stroke-dasharray="4 3"/>
<g fill="var(--s-ink)">${[0, 1, 2].map(j => [0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${f3(124 + j * 5 - i * .8)}" cy="${30 + i * 14}" r="1.6"/>`).join('')).join('')}${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${f3(193 - i * .3)}" cy="${38 + i * 15}" r="1.6"/>`).join('')}</g>
<g stroke="#8fd0ff" stroke-width="1.4" fill="none" stroke-linecap="round">${[0, 2, 4].map(i => `<path d="M${f3(118 - i * .8)} ${30 + i * 14}h-16m4 -3l-4 3 4 3"/>`).join('')}<path d="M198 53h14m-4 -3l4 3 -4 3"/><path d="M198 83h14m-4 -3l4 3 -4 3"/><path d="M158 148v-16m-3 4l3 -4 3 4"/></g>
<text x="232" y="146">cooling air in</text><path d="M228 142h-58" stroke="var(--s-ink-3)" stroke-width="1"/>
<text x="10" y="66">rows of</text><text x="10" y="84">cooling holes</text>
<text x="228" y="40">inside: a</text><text x="228" y="58">winding</text><text x="228" y="76">air passage</text></svg>`;
function noteHTML(i) {
  const r = STOPS[i].real; if (!r) return '';
  const chips = r.out.map(([t, pid]) => pid && pinById(pid) ? `<button class="rn-chip" type="button" data-act="showpin" data-pin="${pid}">${esc(t)} <small>Show in 3D</small></button>` : `<span class="rn-chip">${esc(t)}</span>`).join('');
  return `<div class="rn-g"><p class="rn-h">${ico('tick')}True to life</p><ul>${r.yes.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
<div class="rn-g"><p class="rn-h">${ico('half')}Simplified here</p><ul>${r.simp.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
${r.blade ? `<div class="rn-blade"><p class="rn-h">A real first-stage blade</p>${BLADE_SVG}</div>` : ''}
<div class="rn-g"><p class="rn-h">${ico('dash')}Left out</p><div class="rn-chips">${chips}</div></div>
<p class="rn-foot">${esc(NOTE_FOOT)}</p>`;
}
