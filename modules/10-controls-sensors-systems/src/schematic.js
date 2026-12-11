/* ================================================================
   SCHEMATIC (spec 4.8, rebuilt for P0-10): the 2D view and the
   no-WebGL fallback. A paper card that fills the safe rectangle:
   the engine across the top with its sensors, then three rows
   (fuel, air, brain). Laid out in screen pixels, so text is always
   14 px and labels are placed in lanes that cannot overlap.
   ================================================================ */
const SCH = { el: null, svg: null, built: '', dash: 0 };
W_.SCH = SCH;
/* sensors on the silhouette: key, comp id, label, engine x, r */
const SPIN = [['lip', 'lip', 'Lip', -4.92, 2.0], ['sT12', 'sT12', 'T12', -3.7, 1.9], ['sN1', 'sN1', 'N1', -2.85, .62], ['sVib1', 'sVib1', 'Vib', -2.95, .4], ['vbv', 'vbv', 'Doors', -2.05, .95],
  ['sT25', 'sT25', 'T25', -1.9, .82], ['vsv', 'vsv', 'VSV', -1.55, .86], ['sN2', 'sN2', 'N2', -1.2, 1.26], ['sPS3', 'sPS3', 'PS3', -.35, .78], ['sT3', 'sT3', 'T3', .02, 1.0], ['ign', 'ign', 'Ign', .45, .92], ['sEGT', 'sEGT', 'EGT', 1.55, .95], ['sVib2', 'sVib2', 'Vib', 2.95, 1.16]];
/* rows: id, title, items [key, comp id, label, shape] */
const SROWS = [
  ['fuel', 'Fuel', [['tank', 'pump', 'Tank', 'tank'], ['boost', 'pump', 'Boost pump', 'pump'], ['fohe', 'fohe', 'Fuel/oil cooler', 'hx'], ['filter', 'filter', 'Filter', 'filter'], ['gear', 'pump', 'Gear pump', 'pump'], ['hmu', 'hmu', 'Metering valve', 'valve'], ['fm', 'fm', 'Flow meter', 'box'], ['sov', 'sov', 'Shut-off', 'valve'], ['manifold', 'nozzles', 'Nozzles', 'noz']]],
  ['air', 'Air', [['air', 'sav', 'Start air', 'tank'], ['sav', 'sav', 'Starter valve', 'valve'], ['starter', 'starter', 'Starter', 'pump'], ['agb', 'agb', 'Gearbox', 'box'], ['bleed5', 'bleed5', 'Bleed ports', 'sensor'], ['prsov', 'prsov', 'Bleed valve', 'valve'], ['cabin', 'prsov', 'Cabin, wing', 'box'], ['aiduct', 'aiduct', 'Anti-ice', 'valve']]],
  ['brain', 'Brain', [['tla', 'tla', 'Lever', 'sensor'], ['eecA', 'eec', 'Channel A', 'eec'], ['eecB', 'eec', 'Channel B', 'eec'], ['pma', 'pma', 'FADEC generator', 'pump'], ['gen', 'gen', 'Generator', 'pump'], ['chip', 'chip', 'Chip detector', 'filter']]]
];
/* which rows a stop is about */
const SROW_OF = { k6: ['sil', 'brain'], k4: ['fuel'], k8: ['air', 'fuel'], k1: ['brain', 'fuel'], k13: ['sil'], k2: ['fuel', 'sil'], k5: ['sil'], k3: ['brain', 'sil'], k9: ['air'], k12: ['air', 'sil'], k7: ['sil', 'brain'], k11: ['brain'], k10: ['sil', 'brain'] };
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
    case 'valve': return '<path class="s" d="M-16 -11 L16 11 L16 -11 L-16 11 Z"/><rect class="vs" x="-3" y="-14" width="6" height="4"/>';
    case 'box': return '<rect class="s" x="-17" y="-13" width="34" height="26" rx="3"/>';
    case 'tank': return '<rect class="s" x="-20" y="-15" width="40" height="30" rx="8"/>';
    case 'hx': return '<rect class="s" x="-17" y="-13" width="34" height="26" rx="3"/><path class="s2" d="M-13 6 L-7 -6 L-1 6 L5 -6 L11 6"/>';
    case 'filter': return '<path class="s" d="M0 -16 L16 0 L0 16 L-16 0 Z"/><path class="s2" d="M-10 0 H10"/>';
    case 'noz': return '<path class="s" d="M-12 -12 L12 0 L-12 12 Z"/>';
    case 'sensor': return '<circle class="s sen" r="8"/>';
    case 'eec': return '<rect class="s eecb" x="-44" y="-20" width="88" height="40" rx="6"/>';
    default: return '';
  }
}
/* a label split into at most two lines no wider than w px */
function schLines(t, w) { const words = t.split(' '); if (words.length < 2 || t.length * 7.6 <= w) return [t]; let best = [t]; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '); if (best.length < 2 || Math.max(a.length, b.length) < Math.max(best[0].length, best[1].length)) best = [a, b]; } return best; }
SCH.build = function () {
  const host = $('#schem'); if (!host) return;
  const s = APP.safe, W = Math.round(s.w), Hs = Math.round(s.h), P = W < 700, pad = P ? 12 : 20, right = W - pad - 22;
  const sx0 = pad + 6, sx1 = right - 10, X = x => sx0 + (x + 5.1) / 9.8 * (sx1 - sx0);
  /* sensor labels in lanes (each label centred on its pin, never over a lower label's pin) */
  const opt = W < 560 ? ['lip', 'sVib1', 'sVib2', 'vbv', 'ign', 'sT3'] : [];
  const labs = SPIN.filter(p => !opt.includes(p[0])).map(p => { const v = schVal(p[0], world) ? 8 : 0; return { p, x: X(p[3]), w: (p[2].length + (v ? 1 : 0)) * 8.2 + v * 8.6 + 8 }; }).sort((a, b) => a.x - b.x);
  const lanes = [];
  labs.forEach(L => { L.x0 = Math.max(pad, Math.min(L.x - L.w / 2, W - pad - L.w)); for (let k = 0; ; k++) { lanes[k] = lanes[k] || []; const free = !lanes[k].some(o => L.x0 < o.x0 + o.w + 6 && o.x0 < L.x0 + L.w + 6); const below = lanes.slice(0, k).some(ln => ln.some(o => L.x > o.x0 - 3 && L.x < o.x0 + o.w + 3)); if (free && (!below || k > 3)) { L.lane = k; lanes[k].push(L); break; } } });
  const nl = lanes.length, laneY = k => 34 + (nl - 1 - k) * 20, silTop = 34 + nl * 20 + 4;
  const silH = P ? clamp(W * .3, 92, 150) : clamp(Hs * .22, 90, 170), axisY = silTop + silH, R = r => axisY - r / 2.35 * silH;
  const busY = axisY + 14;
  /* rows: fuel across the full width; air and brain side by side when there is room, stacked on a phone */
  const lineH0 = P ? 100 : 88, head = P ? 42 : 30, colsOf = (n, wd) => Math.max(2, Math.min(n, Math.floor(wd / (P ? 86 : 96))));
  const place = (row, x0, x1, top) => { const [id, title, items] = row, lineH = lineH0 + (id === 'fuel' ? 22 : 0), perLine = colsOf(items.length, x1 - x0), lines = Math.ceil(items.length / perLine), pitch = (x1 - x0) / perLine;
    const pos = items.map((it, j) => { const li = Math.floor(j / perLine), jj = j % perLine, n = Math.min(perLine, items.length - li * perLine), col = li % 2 ? n - 1 - jj + (perLine - n) : jj; return { it, li, x: x0 + pitch * (col + .5), y: top + head + 14 + li * lineH }; });
    return { id, title, top, x0: x0 - (P ? 6 : 8), x1, h: head + lines * lineH - 6, pos, pitch }; };
  let y = busY + 20; const rowsL = []; const side = !P && W >= 560;
  rowsL.push(place(SROWS[0], pad + 6, right, y)); y += rowsL[0].h + 10;
  if (side) { const mid = pad + (right - pad) * 8 / 14; const a0 = place(SROWS[1], pad + 6, mid - 10, y), b0 = place(SROWS[2], mid + 10, right, y); const hh = Math.max(a0.h, b0.h); a0.h = b0.h = hh; rowsL.push(a0, b0); y += hh + 10; }
  else { [1, 2].forEach(i => { const r0 = place(SROWS[i], pad + 6, right, y); rowsL.push(r0); y += r0.h + 10; }); }
  const H = Math.max(Hs, Math.round(y + 6));
  const at = (r, k) => rowsL.find(q => q.id === r).pos.find(q => q.it[0] === k);
  let o = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="${P ? 'P' : 'L'}" role="group" aria-label="Schematic of the engine's systems"><defs><pattern id="schHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V8" class="hatch"/></pattern></defs>`;
  o += `<rect class="card" x="0" y="0" width="${W}" height="${H}" rx="16"/>`;
  /* silhouette band */
  o += `<g class="row" data-row="sil"><text class="rt" x="${pad}" y="18">Engine and sensors</text><g class="sil" aria-hidden="true">`;
  const line = n => { const p = PROFILE[n]; return p ? p.map(q => X(q[0]).toFixed(1) + ',' + R(q[1]).toFixed(1)).join(' ') : ''; };
  ['cowlOut', 'fanCaseIn', 'coreCowlOut', 'coreOuter', 'coreInner', 'plug', 'spinner'].forEach(n => o += `<polyline points="${line(n)}"/>`);
  o += `<polygon points="${PROFILE.lip.map(q => X(q[0]).toFixed(1) + ',' + R(q[1]).toFixed(1)).join(' ')}"/><line class="axis" x1="${X(-5.2)}" y1="${axisY}" x2="${X(4.6)}" y2="${axisY}"/>`;
  [[-3.6, -3.35, .55, 1.98], [-2.9, -2.35, .70, .90], [-1.9, -.2, .62, .80], [1.05, 1.4, .62, .9], [1.5, 2.65, .62, 1.12]].forEach(([a, b, r0, r1]) => o += `<rect class="rot" x="${X(a).toFixed(1)}" y="${R(r1).toFixed(1)}" width="${(X(b) - X(a)).toFixed(1)}" height="${(R(r0) - R(r1)).toFixed(1)}" fill="url(#schHatch)"/>`);
  o += `<rect class="flame" x="${X(.14).toFixed(1)}" y="${R(.9).toFixed(1)}" width="${(X(.98) - X(.14)).toFixed(1)}" height="${(R(.54) - R(.9)).toFixed(1)}" rx="5"/></g>`;
  /* harness: each sensor drops to the A and B bus, which runs to the right edge and down to the channels */
  const eA = at('brain', 'eecA'), eB = at('brain', 'eecB'), brT = rowsL[2].top;
  let wa = '', wb = ''; const sens = labs.filter(L => /^s/.test(L.p[0]));
  const xs = sens.map(L => L.x), xmin = Math.min(...xs);
  sens.forEach(L => { const py = R(L.p[4]); wa += `M${L.x.toFixed(1)} ${py.toFixed(1)}V${busY}`; wb += `M${(L.x + 4).toFixed(1)} ${py.toFixed(1)}V${busY + 5}`; });
  wa += `M${xmin} ${busY}H${right + 8}V${brT + 6}H${eA.x - 10}V${eA.y - 20}`; wb += `M${xmin + 4} ${busY + 5}H${right + 14}V${brT + 12}H${eB.x + 10}V${eB.y - 20}`;
  o += `<path class="wa" d="${wa}"/><path class="wb" d="${wb}"/>`;
  labs.forEach(L => { const [k, id, t] = L.p, py = R(L.p[4]), ly = laneY(L.lane), v = schVal(k, world) !== ''; o += `<g class="sy pin" data-k="${k}" data-id="${id}" role="button" aria-label="${esc(COMP[id] ? COMP[id].name : t)}"><line class="ld" x1="${L.x.toFixed(1)}" y1="${(ly + 5).toFixed(1)}" x2="${L.x.toFixed(1)}" y2="${(py - 7).toFixed(1)}"/><circle class="s sen" cx="${L.x.toFixed(1)}" cy="${py.toFixed(1)}" r="6"/><text x="${(L.x0 + 4).toFixed(1)}" y="${ly.toFixed(1)}">${esc(t)}${v ? ` <tspan class="v" data-v="${k}"></tspan>` : ''}</text><rect class="hit" x="${(L.x - 22).toFixed(1)}" y="${(py - 22).toFixed(1)}" width="44" height="44"/></g>`; });
  o += '</g>';
  /* row backgrounds, connections, symbols */
  rowsL.forEach(rw => { o += `<g class="row" data-row="${rw.id}"><rect class="rbg" x="${rw.x0}" y="${rw.top - 4}" width="${rw.x1 - rw.x0 + 14}" height="${rw.h + 2}" rx="12"/><text class="rt" x="${rw.x0 + 8}" y="${rw.top + 16}">${rw.title}</text>`;
    const pth = (keys, cls, id) => { const ps = keys.map(k => rw.pos.find(q => q.it[0] === k)); let d = `M${ps[0].x} ${ps[0].y}`; for (let i = 1; i < ps.length; i++) { const a = ps[i - 1], b = ps[i]; d += a.y === b.y ? `H${b.x}` : `H${a.x + (a.x > (rw.x0 + rw.x1) / 2 ? 1 : -1) * rw.pitch * .45}V${b.y}H${b.x}`; } return `<path class="${cls}"${id ? ` id="${id}"` : ''} d="${d}"/>`; };
    if (rw.id === 'fuel') { const keys = rw.pos.map(q => q.it[0]); o += pth(keys, 'fl0') + pth(keys, 'fl', 'schFuel');
      const g = rw.pos.find(q => q.it[0] === 'gear'), h = rw.pos.find(q => q.it[0] === 'hmu'); let d, tx, ty;
      if (g.y === h.y) { const yy = g.y - 30; d = `M${h.x} ${h.y - 14}V${yy}H${g.x}V${g.y - 17}`; tx = (g.x + h.x) / 2; ty = yy - 6; } else { const xx = Math.max(g.x, h.x) + 30; d = `M${h.x + 16} ${h.y}H${xx}V${g.y}H${g.x + 17}`; tx = xx - 4; ty = (g.y + h.y) / 2 + 5; }
      o += `<path class="fl0" d="${d}"/><path class="fl by" id="schBy" d="${d}"/><text class="v bytx" x="${tx}" y="${ty}" text-anchor="${g.y === h.y ? 'middle' : 'end'}" id="schByT"></text>`; }
    if (rw.id === 'air') { o += pth(['air', 'sav', 'starter', 'agb'], 'air', 'schAir') + pth(['bleed5', 'prsov', 'cabin'], 'bl', 'schBl');
      o += pth(['cabin', 'aiduct'], 'ai', 'schAi'); }
    if (rw.id === 'brain') { const t = rw.pos.find(q => q.it[0] === 'tla'), pm = rw.pos.find(q => q.it[0] === 'pma');
      o += `<path class="xlink" d="M${eA.x + 44} ${eA.y - 6}H${eB.x - 44}M${eA.x + 44} ${eA.y + 6}H${eB.x - 44}"/>`;
      if (t.y === eA.y) o += `<path class="wa" d="M${t.x + 8} ${t.y - 2}H${eA.x - 44}"/><path class="wb" d="M${t.x + 6} ${t.y + 5}V${t.y + 30}H${eB.x}V${eB.y + 20}"/>`;
      if (pm.y === eB.y) o += `<path class="pw" d="M${pm.x - 17} ${pm.y}H${eB.x + 44}"/>`; }
    rw.pos.forEach(({ it, x, y: yy }) => { const [k, id, lab, kind] = it; const big = kind === 'eec'; const ls = big ? [lab] : schLines(lab, rw.pitch - 10), v = schVal(k, world) !== '';
      const ty = big ? 5 : 34; let t = big ? `<text x="0" y="${ty}" text-anchor="middle" class="big">${esc(lab)}</text>` : ls.map((l, i) => `<text x="0" y="${ty + i * 17}" text-anchor="middle">${esc(l)}</text>`).join('');
      if (v) t += `<text class="v" x="0" y="${big ? 38 : ty + ls.length * 17}" text-anchor="middle" data-v="${k}"></text>`;
      const hit = big ? '<rect class="hit" x="-46" y="-24" width="92" height="48"/>' : '<rect class="hit" x="-24" y="-24" width="48" height="48"/>';
      o += `<g class="sy k-${kind}" data-k="${k}" data-id="${id}" transform="translate(${x.toFixed(1)} ${yy.toFixed(1)})" role="button" aria-label="${esc(COMP[id] ? COMP[id].name : lab)}">${shapeSVG(kind)}${hit}${t}</g>`; });
    o += '</g>'; });
  o += '</svg>';
  host.innerHTML = o; SCH.svg = $('svg', host); SCH.built = W + 'x' + Hs; SCH.rows = rowsL; SCH.H = H;
  SCH.fuel = $('#schFuel', host); SCH.by = $('#schBy', host); SCH.byT = $('#schByT', host); SCH.air = $('#schAir', host); SCH.bl = $('#schBl', host); SCH.ai = $('#schAi', host);
  SCH.vals = $$('[data-v]', host); SCH.syms = $$('.sy', host);
  SCH.syms.forEach(g => { const act = () => { const id = g.dataset.id; if (S.stage !== 'stop') { const i = STOPS.findIndex(s0 => s0.id === (COMP[id] || {}).k); if (i >= 0) go(i); } else { APP.focusComp = id; SCH.focus(id); APP.annText = COMP[id].name + ': ' + COMP[id].mean; APP.annUntil = now() + 4000; } };
    g.addEventListener('click', act); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } }); });
  SCH.preset(); SCH.update(0, true);
};
SCH.layout = function () {
  const host = $('#schem'); const vis = S.view === 'schematic' || APP.glFail; if (!host) return;
  host.setAttribute('aria-hidden', vis ? 'false' : 'true');
  if (!vis) { SCH.pending = true; return; }
  const s = APP.safe; Object.assign(host.style, { left: s.x + 'px', top: s.y + 'px', width: s.w + 'px', height: s.h + 'px', right: 'auto', bottom: 'auto' });
  if (SCH.built !== Math.round(s.w) + 'x' + Math.round(s.h) || !SCH.svg) SCH.build();
  if (SCH.syms) SCH.syms.forEach(g => g.setAttribute('tabindex', '0'));
  host.style.overflowY = SCH.H > s.h + 2 ? 'auto' : 'hidden';
  SCH.pending = false; SCH.scrollToSubject();
};
SCH.scrollToSubject = () => { const host = $('#schem'); if (!host || !SCH.rows || SCH.H <= APP.safe.h + 2) return; const key = S.stage === 'stop' && S.stop != null ? STOPS[S.stop].id : null; const r0 = key && (SROW_OF[key] || [])[0]; const rw = r0 && SCH.rows.find(q => q.id === r0); host.scrollTop = rw ? Math.max(0, rw.top - 8) : 0; };
SCH.show = () => { SCH.layout(); };
SCH.preset = function () {
  if (!SCH.syms) return; const key = S.stage === 'stop' && S.stop != null ? STOPS[S.stop].id : null; const P = (key && PRESET[key]) || PRESET.intro, rows = key ? SROW_OF[key] || [] : null;
  $$('.row', SCH.svg).forEach(r => { const on = !rows || rows.includes(r.dataset.row); r.classList.toggle('subj', !!rows && on); r.classList.toggle('dimr', !on); });
  SCH.syms.forEach(g => { const id = g.dataset.id; g.classList.toggle('dim', !!key && !P.b.includes(id) && !(key === 'k3' && /eec/.test(id))); });
  SCH.scrollToSubject();
};
SCH.focus = id => { if (!SCH.syms) return; SCH.syms.forEach(g => g.classList.toggle('hot', g.dataset.id === id)); };
SCH.update = function (dt, force) {
  if (!SCH.svg || !(S.view === 'schematic' || APP.glFail)) return;
  if (SCH.pending) SCH.layout();
  const w = world; SCH.t = (SCH.t || 0) + dt;
  if (!S.rm) { SCH.dash -= dt * 40 * (.5 + 2 * clamp(w.wf * 2, 0, 2)); SCH.fuel.style.strokeDashoffset = SCH.dash.toFixed(1); SCH.by.style.strokeDashoffset = (SCH.t * -30 * (.3 + (w.fuel.mdotBypass || 0))).toFixed(1); SCH.air.style.strokeDashoffset = (SCH.t * -50).toFixed(1); SCH.bl.style.strokeDashoffset = (SCH.t * -30).toFixed(1); SCH.ai.style.strokeDashoffset = (SCH.t * -30).toFixed(1); }
  SCH.air.style.opacity = w.start.sav ? 1 : .25; SCH.bl.style.opacity = w.bleed.frac > .001 ? 1 : .25; SCH.ai.style.opacity = (w.bleed.antiIce || w.ice.on) ? 1 : .25; SCH.fuel.style.opacity = w.wf > .002 ? 1 : .25;
  if ((SCH.k = (SCH.k || 0) + 1) % 6 && !force) return;
  SCH.vals.forEach(t => { const v = schVal(t.dataset.v, w); if (t.textContent !== v) t.textContent = v; });
  const bt = 'bypass ' + fmt(w.fuel.mdotBypass, 2) + ' kg/s'; if (SCH.byT.textContent !== bt) SCH.byT.textContent = bt;
  const fl = $('.flame', SCH.svg); if (fl) fl.style.opacity = (w.lit === false || w.start.lit === 0) ? .08 : (.25 + .75 * clamp((w.n1 - .2) / .8, 0, 1)).toFixed(2);
  SCH.syms.forEach(g => { if (g.dataset.k === 'eecA') g.classList.toggle('on', w.fadec.inControl === 'A'); if (g.dataset.k === 'eecB') g.classList.toggle('on', w.fadec.inControl === 'B'); g.classList.toggle('sel', S.stage === 'stop' && g.dataset.id === w.sel); });
};
