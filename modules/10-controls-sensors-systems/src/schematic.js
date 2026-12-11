/* ================================================================
   SCHEMATIC (spec 4.8): the 2D view and the no-WebGL fallback.
   One SVG, two arrangements from layout tables, driven by world.
   ================================================================ */
const SCH = { el: null, svg: null, lay: null, built: '', dash: 0 };
W_.SCH = SCH;
/* key, comp id, label lines, shape, landscape [x,y,tag], portrait [x,y,tag] */
const SYM = [
  ['tank', 'pump', ['Tank'], 'tank', [70, 330, 'b'], [545, 300, 'b']],
  ['boost', 'pump', ['Boost', 'pump'], 'pump', [148, 330, 'b'], [395, 300, 'b']],
  ['fohe', 'fohe', ['Fuel/oil', 'cooler'], 'hx', [226, 330, 'b'], [245, 300, 'b']],
  ['filter', 'filter', ['Filter'], 'filter', [304, 330, 'b'], [95, 300, 'b']],
  ['gear', 'pump', ['Gear', 'pump'], 'pump', [382, 330, 'b'], [95, 470, 'b']],
  ['hmu', 'hmu', ['Metering', 'valve'], 'valve', [470, 330, 'b'], [245, 470, 'b']],
  ['fm', 'fm', ['Flow', 'meter'], 'box', [556, 330, 'b'], [395, 470, 'b']],
  ['sov', 'sov', ['Shut-off'], 'valve', [626, 330, 'b'], [545, 470, 'b']],
  ['manifold', 'manifold', ['Manifold'], 'ring', [696, 330, 'b'], [338, 250, 'l']],
  ['nozzles', 'nozzles', ['Nozzles'], 'noz', [670, 196, 'n'], [338, 160, 'n']],
  ['air', 'sav', ['Start air'], 'tank', [70, 462, 'b'], [70, 650, 'b']],
  ['sav', 'sav', ['Starter', 'valve'], 'valve', [160, 462, 'b'], [195, 650, 'b']],
  ['starter', 'starter', ['Starter'], 'pump', [250, 462, 'b'], [320, 650, 't']],
  ['prsov', 'prsov', ['Bleed', 'valve'], 'valve', [860, 462, 'b'], [445, 650, 'b']],
  ['cabin', 'prsov', ['Cabin,', 'wing'], 'box', [960, 462, 'b'], [570, 650, 'b']],
  ['agb', 'agb', ['Gearbox'], 'agb', [250, 576, 'n'], [330, 800, 'n']],
  ['gen', 'gen', ['Generator'], 'pump', [330, 576, 'b'], [180, 800, 'b']],
  ['pma', 'pma', ['FADEC', 'generator'], 'pump', [420, 576, 'b'], [300, 800, 'b']],
  ['sN2', 'sN2', ['N2'], 'sensor', [500, 576, 'b'], [420, 800, 't']],
  ['chip', 'chip', ['Chip', 'detector'], 'filter', [580, 576, 'b'], [80, 800, 'b']],
  ['eecA', 'eec', ['A'], 'eec', [830, 580, 'n'], [170, 960, 'n']],
  ['eecB', 'eec', ['B'], 'eec', [990, 580, 'n'], [400, 960, 'n']],
  /* on the silhouette */
  ['sT12', 'sT12', ['T12'], 'sensor', [214, 104, 't'], [102, 56, 't']],
  ['fan', 'fan', ['Fan'], 'none', [176, 168, 'c'], [80, 120, 'c']],
  ['sN1', 'sN1', ['N1'], 'sensor', [300, 214, 't'], [158, 168, 't']],
  ['sVib1', 'sVib1', ['Vib'], 'sensor', [252, 232, 'l'], [130, 182, 'l']],
  ['vbv', 'vbv', ['Doors'], 'sensor', [366, 176, 't'], [196, 136, 't']],
  ['sT25', 'sT25', ['T25'], 'sensor', [408, 196, 'b'], [228, 156, 'b']],
  ['vsv', 'vsv', ['VSV'], 'vane', [458, 170, 't'], [262, 132, 't']],
  ['bleed5', 'bleed5', ['5'], 'sensor', [540, 186, 't'], [306, 146, 't']],
  ['sT3', 'sT3', ['T3'], 'sensor', [588, 196, 'b'], [336, 172, 'b']],
  ['bleed9', 'bleed9', ['9'], 'sensor', [604, 172, 't'], [352, 134, 't']],
  ['sPS3', 'sPS3', ['PS3'], 'sensor', [626, 196, 'b'], [366, 186, 'b']],
  ['ign', 'ign', ['Ign'], 'spark', [706, 212, 'b'], [410, 180, 'b']],
  ['sEGT', 'sEGT', ['EGT'], 'sensor', [790, 186, 't'], [466, 152, 't']],
  ['sVib2', 'sVib2', ['Vib'], 'sensor', [946, 164, 't'], [552, 128, 't']],
  ['lip', 'lip', ['Lip'], 'sensor', [92, 104, 't'], [26, 58, 't']],
  ['tla', 'tla', ['Lever'], 'sensor', [1110, 470, 'b'], [570, 960, 't']]
];
const SYMBY = {}; SYM.forEach(s => SYMBY[s[0]] = s);
const SNS = ['sT12', 'sN1', 'sVib1', 'sT25', 'sT3', 'sPS3', 'sEGT', 'sVib2'];
const OUTS = ['hmu', 'vsv', 'vbv', 'ign', 'sav', 'prsov'];
function schVal(k, w) {
  switch (k) {
    case 'boost': return fmt(w.fuel.pBoost, 1) + ' bar';
    case 'gear': return fmt(w.fuel.pHP, 0) + ' bar';
    case 'hmu': return fmt(w.wf, 2) + ' kg/s';
    case 'manifold': return fmt(w.fuel.pNozzle, 1) + ' bar';
    case 'sN1': return fmt(100 * w.n1, 0) + '%';
    case 'sN2': return fmt(100 * w.n2, 0) + '%';
    case 'sEGT': return fmt(w.egt, 0) + ' °C';
    case 'sPS3': return fmt(w.p3, 1) + ' bar';
    case 'vsv': return fmt(w.vg.vsv, 0) + '°';
    case 'eecA': return w.fadec.inControl === 'A' ? 'in control' : w.fadec.dead.A ? 'off' : 'standby';
    case 'eecB': return w.fadec.inControl === 'B' ? 'in control' : w.fadec.dead.B ? 'off' : 'standby';
    default: return '';
  }
}
function shapeSVG(kind) {
  switch (kind) {
    case 'pump': return '<circle class="s" r="17"/><path class="s2" d="M-7 -9 L10 0 L-7 9 Z"/>';
    case 'valve': return '<path class="s" d="M-16 -11 L16 11 L16 -11 L-16 11 Z"/><rect class="vs" x="-3" y="-13" width="6" height="4"/>';
    case 'box': return '<rect class="s" x="-17" y="-13" width="34" height="26" rx="3"/>';
    case 'tank': return '<rect class="s" x="-20" y="-15" width="40" height="30" rx="8"/>';
    case 'hx': return '<rect class="s" x="-17" y="-13" width="34" height="26" rx="3"/><path class="s2" d="M-13 6 L-7 -6 L-1 6 L5 -6 L11 6"/>';
    case 'filter': return '<path class="s" d="M0 -16 L16 0 L0 16 L-16 0 Z"/><path class="s2" d="M-10 0 H10"/>';
    case 'ring': return '<circle class="s" r="14"/><circle class="s2" r="7"/>';
    case 'noz': return '<path class="s" d="M-10 -10 L10 0 L-10 10 Z"/>';
    case 'sensor': return '<circle class="s sen" r="7"/>';
    case 'spark': return '<path class="s sen" d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3 Z"/>';
    case 'vane': return '<g class="vr"><path class="s2" d="M-14 -14 V14 M-4 -14 V14 M6 -14 V14 M16 -14 V14"/></g>';
    case 'eec': return '<rect class="s eecb" x="-62" y="-30" width="124" height="60" rx="6"/>';
    case 'agb': return '<rect class="s" x="-200" y="-14" width="400" height="28" rx="14"/>';
    default: return '';
  }
}
SCH.build = function () {
  const host = $('#schem'); if (!host) return;
  const P = SCH.mode === 'P'; const sx = (e, r) => P ? [20 + (e + 5) * 63, 190 - r * 40] : [80 + (e + 5) * 108, 240 - r * 62];
  const pos = s => P ? s[5] : s[4];
  const line = n => { const p = PROFILE[n]; return p ? p.map(q => sx(q[0], q[1]).map(v => v.toFixed(1)).join(',')).join(' ') : ''; };
  const W = P ? 640 : 1200, H = P ? 1000 : 640;
  let o = `<svg viewBox="0 0 ${W} ${H}" class="${P ? 'P' : 'L'}" role="group" aria-label="Schematic of the engine's systems"><defs><pattern id="schHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#20252e"/><path d="M0 0 V8" stroke="#f4f1ea33" stroke-width="3"/></pattern></defs>`;
  /* silhouette */
  o += '<g class="sil" aria-hidden="true">';
  ['cowlOut', 'fanCaseIn', 'coreCowlOut', 'coreOuter', 'coreInner', 'plug', 'spinner'].forEach(n => o += `<polyline points="${line(n)}"/>`);
  o += `<polygon points="${PROFILE.lip.map(q => sx(q[0], q[1]).map(v => v.toFixed(1)).join(',')).join(' ')}"/>`;
  const ax = sx(-5.2, 0), ax2 = sx(4.6, 0); o += `<line class="axis" x1="${ax[0]}" y1="${ax[1]}" x2="${ax2[0]}" y2="${ax2[1]}"/>`;
  [[-3.6, -3.35, .55, 1.98, 'LP'], [-2.9, -2.35, .70, .90, 'LP'], [-1.9, -.2, .62, .80, 'HP'], [1.05, 1.4, .62, .9, 'HP'], [1.5, 2.65, .62, 1.12, 'LP']].forEach(([a, b, r0, r1, sp]) => { const p0 = sx(a, r1), p1 = sx(b, r0); o += `<rect class="rot ${sp}" x="${p0[0].toFixed(1)}" y="${p0[1].toFixed(1)}" width="${(p1[0] - p0[0]).toFixed(1)}" height="${(p1[1] - p0[1]).toFixed(1)}" fill="url(#schHatch)"/>`; });
  const c0 = sx(.14, .9), c1 = sx(.98, .54); o += `<rect class="flame" x="${c0[0].toFixed(1)}" y="${c0[1].toFixed(1)}" width="${(c1[0] - c0[0]).toFixed(1)}" height="${(c1[1] - c0[1]).toFixed(1)}" rx="6"/>`;
  o += '</g>';
  const A = pos(SYMBY.eecA), B = pos(SYMBY.eecB), n2 = pos(SYMBY.sN2), pm = pos(SYMBY.pma), tl = pos(SYMBY.tla);
  const hm = pos(SYMBY.hmu), gp = pos(SYMBY.gear), fo = pos(SYMBY.fohe), ch = pos(SYMBY.chip);
  const ar = pos(SYMBY.air), stt = pos(SYMBY.starter), pr = pos(SYMBY.prsov), cb = pos(SYMBY.cabin), b5 = pos(SYMBY.bleed5), b9 = pos(SYMBY.bleed9), lp = pos(SYMBY.lip), ag = pos(SYMBY.agb);
  const fp = ['tank', 'boost', 'fohe', 'filter', 'gear', 'hmu', 'fm', 'sov', 'manifold'].map(k => pos(SYMBY[k])), nz = pos(SYMBY.nozzles), mf = fp[fp.length - 1];
  let wa = '', wb = '', wo = '', fd = '', bd = '', oil = '', air = '', bl = '', ai = '', rds = '', byx = 0, byy = 0;
  if (P) {
    /* portrait: a snake of fuel, the sensor bus down the right edge, channels at the foot */
    const busY = 206, bx = 608;
    SNS.forEach(k => { const p = pos(SYMBY[k]); wa += `M${p[0]} ${p[1]} V${busY} `; wb += `M${p[0] + 4} ${p[1]} V${busY + 6} `; });
    const xmin = Math.min(...SNS.map(k => pos(SYMBY[k])[0]));
    wa += `M${xmin} ${busY} H${bx} V905 H${A[0]} V${A[1] - 30}`; wb += `M${xmin + 4} ${busY + 6} H${bx + 6} V899 H${B[0] + 6} V${B[1] - 30}`;
    wa += `M${n2[0]} ${n2[1] + 7} V880 H${A[0] - 20} V${A[1] - 30} M${pm[0] - 17} ${pm[1]} H240 V915 H${A[0] + 40} V${A[1] - 30} M${tl[0]} ${tl[1] + 7} V994 H${A[0]} V${A[1] + 30}`;
    wb += `M${n2[0] + 4} ${n2[1] + 7} V${B[1] - 30} M${tl[0] - 7} ${tl[1]} H${B[0] + 62}`;
    fd = `M${fp[0][0]} ${fp[0][1]} H${fp[3][0]} V${fp[4][1]} H${fp[7][0]} H596 V${mf[1]} H${mf[0] + 14} M${mf[0]} ${mf[1] - 14} V${nz[1] + 12}`;
    bd = `M${hm[0]} ${hm[1] - 16} V432 H${gp[0] + 12} V${gp[1] - 15}`; byx = (hm[0] + gp[0]) / 2 + 4; byy = 422;
    oil = `M${fo[0] - 8} ${fo[1] - 13} V272 H16 V${ch[1]} H${ch[0] - 16} M${fo[0] + 8} ${fo[1] - 13} V278 H${fo[0] + 40}`;
    air = `M${ar[0]} ${ar[1]} H${stt[0]} M${stt[0]} ${stt[1] + 17} V${ag[1] - 14}`;
    bl = `M${b5[0]} ${b5[1]} V228 H470 M${b9[0]} ${b9[1]} V228 M470 228 V622 H${pr[0] - 8} V${pr[1] - 11} M${pr[0] + 16} ${pr[1]} H${cb[0]}`;
    ai = `M${pr[0] + 8} ${pr[1] - 11} V606 H630 V14 H${lp[0]} V${lp[1] - 8}`;
  } else {
    const busY = 262, busX = 1150;
    SNS.forEach(k => { const p = pos(SYMBY[k]); wa += `M${p[0]} ${p[1]} V${busY} `; wb += `M${p[0] + 4} ${p[1]} V${busY + 6} `; });
    const xmin = Math.min(...SNS.map(k => pos(SYMBY[k])[0]));
    wa += `M${xmin} ${busY} H${busX} V${A[1] - 40} H${A[0]} V${A[1] - 30}`; wb += `M${xmin + 4} ${busY + 6} H${busX + 6} V${B[1] - 46} H${B[0]} V${B[1] - 30}`;
    wa += `M${n2[0]} ${n2[1] + 8} V${A[1] + 46} H${A[0] - 20} V${A[1] + 30} M${pm[0]} ${pm[1] + 18} V${A[1] + 52} H${A[0] - 30} V${A[1] + 30} M${tl[0]} ${tl[1]} V${A[1]} H${A[0] + 62}`;
    wb += `M${n2[0] + 4} ${n2[1] + 8} V${A[1] + 58} H${B[0] - 20} V${B[1] + 30} M${tl[0] + 4} ${tl[1]} V${B[1] + 8} H${B[0] + 62}`;
    OUTS.forEach((k, i) => { const p = pos(SYMBY[k]); wo += `M${A[0] - 62 + i * 8} ${A[1] - 30} V${512 + i * 5} H${p[0] + 8 + i} V${p[1] + 14} `; });
    fd = `M${fp[0][0]} ${fp[0][1]}`; for (let i = 1; i < fp.length; i++) { const a = fp[i - 1], b = fp[i]; fd += a[1] === b[1] ? ` H${b[0]}` : ` H${a[0]} V${b[1]} H${b[0]}`; }
    fd += ` M${mf[0]} ${mf[1] - 14} V${nz[1] + 30} H${nz[0]} V${nz[1] + 12}`;
    const loopY = hm[1] + 78; bd = `M${hm[0]} ${hm[1] + 16} V${loopY} H${gp[0] - 30} V${gp[1]}`; byx = (hm[0] + gp[0]) / 2 - 20; byy = loopY + 22;
    oil = `M${fo[0] - 8} ${fo[1] + 13} V${fo[1] + 44} H${ch[0]} V${ch[1] - 16} M${fo[0] + 8} ${fo[1] - 13} V${fo[1] - 34} H${fo[0] - 30}`;
    air = `M${ar[0]} ${ar[1]} H${stt[0]} M${stt[0]} ${stt[1] + 17} V${ag[1] - 14}`;
    bl = `M${b5[0]} ${b5[1]} V286 H${pr[0] - 8} V${pr[1]} M${b9[0]} ${b9[1]} V280 H${pr[0] + 8} V${pr[1] - 11} M${pr[0]} ${pr[1]} H${cb[0]}`;
    ai = `M${pr[0]} ${pr[1] - 11} V400 H1180 V40 H${lp[0]} V${lp[1] - 8}`;
    const hp = sx(-1.0, .62); rds = `M${ag[0] + 140} ${ag[1] - 14} V520 H${hp[0]} V${hp[1] + 4}`;
  }
  o += `<path class="wa" d="${wa}"/><path class="wb" d="${wb}"/><path class="xlink" d="M${A[0] + 62} ${A[1] - 8} H${B[0] - 62} M${A[0] + 62} ${A[1] + 8} H${B[0] - 62}"/>`;
  if (wo) o += `<path class="wo" d="${wo}"/>`;
  o += `<path class="fl0" d="${fd}"/><path class="fl" id="schFuel" d="${fd}"/>`;
  o += `<path class="fl0" d="${bd}"/><path class="fl by" id="schBy" d="${bd}"/><text class="v bytx" x="${byx}" y="${byy}" text-anchor="middle" id="schByT"></text>`;
  o += `<path class="oil" d="${oil}"/><path class="air" id="schAir" d="${air}"/><path class="bl" id="schBl" d="${bl}"/><path class="ai" id="schAi" d="${ai}"/>`;
  if (rds) o += `<path class="rds" d="${rds}"/>`;
  /* symbols */
  const HIDE = P ? ['fan', 'sVib1', 'vbv', 'vsv', 'bleed5', 'sT3', 'bleed9', 'ign', 'lip'] : [];
  SYM.forEach(s => { const [k, id, lab, kind] = s; const [x, y, tg] = pos(s); const big = kind === 'eec';
    const fs = P ? 22 : 17, lh = fs + 3, vt = `<tspan class="v" data-v="${k}"></tspan>`;
    const inl = P && (kind === 'sensor' && tg !== 'n' || tg === 'l');
    let t = '', vy = 0;
    if (HIDE.includes(k)) t = '';
    else if (inl) { const yy = tg === 'b' ? 14 + fs - 4 : tg === 't' ? -14 : 6, xx = tg === 'l' ? -20 : 0, an = tg === 'l' ? 'end' : 'middle';
      t = `<text x="${xx}" y="${yy}" text-anchor="${an}">${esc(lab[0])} ${vt}</text>`; }
    else if (tg === 'b') { t = lab.map((l, i) => `<text x="0" y="${(kind === 'sensor' || kind === 'spark' ? 14 : 22) + fs + i * lh - 4}" text-anchor="middle">${esc(l)}</text>`).join(''); vy = (kind === 'sensor' ? 14 : 22) + fs + lab.length * lh - 2; }
    else if (tg === 't') { t = `<text x="0" y="${-14 - (kind === 'sensor' ? 0 : 10)}" text-anchor="middle">${esc(lab[0])}</text>`; vy = -14 - (kind === 'sensor' ? 0 : 10) - lh; }
    else if (tg === 'l') t = `<text x="-14" y="6" text-anchor="end">${esc(lab[0])}</text>`;
    else if (tg === 'r') t = `<text x="14" y="6">${esc(lab[0])}</text>`;
    else if (tg === 'c') t = `<text x="0" y="6" text-anchor="middle" class="big">${esc(lab[0])}</text>`;
    else if (big) { t = `<text x="0" y="-4" text-anchor="middle" class="big">Channel ${esc(lab[0])}</text>`; vy = 20; }
    else if (kind === 'agb') t = P ? `<text x="${140}" y="7">${esc(lab[0])}</text>` : `<text x="-180" y="6">${esc(lab[0])}</text>`;
    const val = inl || HIDE.includes(k) ? '' : `<text class="v" x="0" y="${vy}" text-anchor="middle" data-v="${k}"></text>`;
    const hit = big ? '<rect class="hit" x="-62" y="-30" width="124" height="60"/>' : kind === 'agb' ? '' : '<rect class="hit" x="-22" y="-22" width="44" height="44"/>';
    o += `<g class="sy k-${kind}" data-k="${k}" data-id="${id}" transform="translate(${x} ${y})" ${kind === 'agb' || kind === 'none' ? '' : 'role="button" tabindex="0"'} aria-label="${esc(COMP[id] ? COMP[id].name : lab.join(' '))}">${shapeSVG(kind)}${hit}${t}${val}</g>`; });
  o += '</svg>';
  host.innerHTML = o; SCH.svg = $('svg', host); SCH.built = SCH.mode;
  SCH.fuel = $('#schFuel', host); SCH.by = $('#schBy', host); SCH.byT = $('#schByT', host); SCH.air = $('#schAir', host); SCH.bl = $('#schBl', host); SCH.ai = $('#schAi', host);
  SCH.vals = $$('[data-v]', host).filter(t => schVal(t.dataset.v, world) !== '' || /eec/.test(t.dataset.v));
  SCH.syms = $$('.sy', host);
  SCH.syms.forEach(g => { const act = () => { const id = g.dataset.id; if (S.stage !== 'stop') { const i = STOPS.findIndex(s => s.id === COMP[id].k); if (i >= 0) go(i); } else { APP.focusComp = id; SCH.focus(id); APP.annText = COMP[id].name + ': ' + COMP[id].mean; APP.annUntil = now() + 4000; } };
    g.addEventListener('click', act); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } }); });
  SCH.preset(); SCH.update(0, true);
};
SCH.layout = function () {
  const host = $('#schem'); if (!host || !(S.view === 'schematic' || APP.glFail)) { SCH.pending = true; return; }
  const s = APP.safe; const scL = Math.min(s.w / 1200, s.h / 640);
  const mode = scL >= .82 ? 'L' : 'P'; if (mode !== SCH.mode || !SCH.svg) { SCH.mode = mode; SCH.build(); }
  const sv = SCH.svg; if (!sv) return;
  Object.assign(host.style, { top: s.y + 'px', height: s.h + 'px', bottom: 'auto' });
  if (mode === 'L') { const w = 1200 * scL, h = 640 * scL; Object.assign(sv.style, { left: (s.x + (s.w - w) / 2) + 'px', top: ((s.h - h) / 2) + 'px', width: w + 'px', height: h + 'px' }); host.style.overflowY = 'hidden'; }
  else {
    const fit = Math.min(s.w / 640, s.h / 1000), sc = Math.min(1.1, APP.lay === 'phone' ? Math.max(fit, Math.min(.58, s.w / 640)) : Math.max(fit, .5));
    const w = 640 * sc, h = 1000 * sc;
    sv.style.setProperty('--fs', Math.max(22, 15 / sc).toFixed(1) + 'px'); sv.style.setProperty('--fv', Math.max(20, 14.5 / sc).toFixed(1) + 'px');
    Object.assign(sv.style, { left: (s.x + (s.w - w) / 2) + 'px', top: (h > s.h ? 0 : (s.h - h) / 2) + 'px', width: w + 'px', height: h + 'px' });
    host.style.overflowY = h > s.h + 4 ? 'auto' : 'hidden';
  }
  SCH.pending = false;
};
SCH.show = () => { SCH.layout(); };
SCH.preset = function () {
  if (!SCH.syms) return; const key = S.stage === 'stop' && S.stop != null ? STOPS[S.stop].id : 'intro'; const P = PRESET[key] || PRESET.intro;
  SCH.syms.forEach(g => { const id = g.dataset.id; g.classList.toggle('dim', key !== 'intro' && !P.b.includes(id) && !(key === 'k3' && /eec/.test(id))); });
  const svg = SCH.svg; svg.classList.toggle('hz', P.hz >= .9); svg.classList.toggle('hzd', P.hz < .5);
};
SCH.focus = id => { if (!SCH.syms) return; SCH.syms.forEach(g => g.classList.toggle('hot', g.dataset.id === id)); };
SCH.update = function (dt, force) {
  if (!SCH.svg || !(S.view === 'schematic' || APP.glFail)) return;
  if (SCH.pending) SCH.layout();
  const w = world; SCH.t = (SCH.t || 0) + dt;
  if (!S.rm) { SCH.dash -= dt * 40 * (.5 + 2 * clamp(w.wf * 2, 0, 2)); SCH.fuel.style.strokeDashoffset = SCH.dash.toFixed(1); SCH.by.style.strokeDashoffset = (SCH.t * -30 * (.3 + (w.fuel.mdotBypass || 0))).toFixed(1); SCH.air.style.strokeDashoffset = (SCH.t * -50).toFixed(1); SCH.bl.style.strokeDashoffset = (SCH.t * -30).toFixed(1); SCH.ai.style.strokeDashoffset = (SCH.t * -30).toFixed(1); }
  SCH.air.style.opacity = w.start.sav ? 1 : .18; SCH.bl.style.opacity = w.bleed.frac > .001 ? 1 : .2; SCH.ai.style.opacity = (w.bleed.antiIce || w.ice.on) ? 1 : .15; SCH.fuel.style.opacity = w.wf > .002 ? 1 : .2;
  if ((SCH.k = (SCH.k || 0) + 1) % 6 && !force) return;
  SCH.vals.forEach(t => { const v = schVal(t.dataset.v, w); if (t.textContent !== v) t.textContent = v; });
  const bt = 'bypass ' + fmt(w.fuel.mdotBypass, 2) + ' kg/s'; if (SCH.byT.textContent !== bt) SCH.byT.textContent = bt;
  const vr = $('.k-vane .vr', SCH.svg); if (vr) vr.setAttribute('transform', `skewX(${-(w.vg.vsv - 30) * .8})`);
  const fl = $('.flame', SCH.svg); if (fl) fl.style.opacity = (w.lit === false || w.start.lit === 0) ? .08 : (.25 + .75 * clamp((w.n1 - .2) / .8, 0, 1)).toFixed(2);
  SCH.syms.forEach(g => { if (g.dataset.k === 'eecA') g.classList.toggle('on', w.fadec.inControl === 'A'); if (g.dataset.k === 'eecB') g.classList.toggle('on', w.fadec.inControl === 'B'); g.classList.toggle('sel', S.stage === 'stop' && g.dataset.id === w.sel); });
};
