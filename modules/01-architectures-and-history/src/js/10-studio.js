/* ================================================================
   10 the Studio (§9): board, brief, choose, reason, fly, verdict
   ================================================================ */
const MORDER = ['regional', 'longhaul', 'heli', 'apu', 'power', 'fighter', 'hyper'];
const MNEED = { regional: 'Seventy seats, short hops, Mach 0.45.', longhaul: 'Fifteen hours at Mach 0.85.', heli: 'Hover a rescue helicopter.', apu: 'Power on the ground at the gate.', power: 'Electricity, all day, every day.', fighter: 'Take off short, cruise, dash to Mach 2.', hyper: 'Mach 6 for eight minutes.' };
const MSIL = {
  regional: '<path d="M6 26h70l10-4h4l-4 8H6z"/><path d="M30 22h28M40 22l4-8h6l-2 8"/><circle cx="36" cy="24" r="5"/><circle cx="54" cy="24" r="5"/>',
  longhaul: '<path d="M4 26c4-4 8-4 14-4h56l8-10h4l-2 12 4 4H18c-6 0-10 0-14-2z"/><path d="M34 26l18 12h6l-10-12"/>',
  heli: '<path d="M8 10h80"/><path d="M48 10v6"/><path d="M30 16h28c8 0 12 6 12 12s-4 8-12 8H30c-6 0-10-4-10-10s4-10 10-10z"/><path d="M70 26h20l4-6"/><path d="M30 40h30"/>',
  apu: '<path d="M4 18h50l24 6v4l-24 6H4z"/><circle cx="82" cy="26" r="3"/><path d="M62 22h10"/>',
  power: '<path d="M10 40V22h20v18M36 40V14h12v26M54 40V26h30v14"/><path d="M42 14c0-4 4-6 0-10"/><path d="M4 40h88"/>',
  fighter: '<path d="M6 26l20-4h30l24-10h6l-6 12 8 2-8 2 6 12h-6l-24-10H26z"/>',
  hyper: '<path d="M6 30l78-10 6 2-6 4-78 8z"/><path d="M60 22l14-8h4l-6 10"/>'
};
const mSil = (m, cls) => `<svg class="${cls || 'ms'}" viewBox="0 0 96 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${MSIL[m]}</svg>`;
let STU = jget('jet-arch-studio', {}); if (typeof STU !== 'object' || Array.isArray(STU)) STU = {};
const studioPoints = () => MORDER.reduce((a, m) => a + (STU[m] && STU[m].best != null ? STU[m].best : (STU[m] ? STU[m].score || 0 : 0)), 0);
const studioDone = () => MORDER.every(m => STU[m] && STU[m].score != null);
const ST = { state: 'board', m: null, opts: {}, reason: null, fly: null, res: null };
const isShaftM = m => m === 'apu' || m === 'power';
const PARTS_N = ['moderate', 'moderate', 'many', 'many', 'moderate', 'many', 'few', 'few', 'many'];
/* class of a choice (§9.4) */
function classOf(m, s, o) {
  o = o || {}; const k = Math.round(s), ram = s > 6.5;
  if (m === 'regional') return k === 1 ? 'best' : (k >= 2 && k <= 4) ? 'ok' : (k === 0 || ram) ? 'cannot' : 'poor';
  if (m === 'longhaul') return s >= 3 && s <= 4.1 ? 'best' : k === 2 ? 'ok' : (k === 0 || ram) ? 'cannot' : 'poor';
  if (m === 'heli') return s < .5 ? 'best' : ram ? 'cannot' : 'poor';
  if (m === 'apu') return s < .5 ? (o.core === 'simple' ? 'best' : 'ok') : s < 1.5 ? 'ok' : 'cannot';
  if (m === 'power') return s < .5 ? (o.steam ? 'best' : 'ok') : s < 1.5 ? 'ok' : 'cannot';
  if (m === 'fighter') { if (s < 4.6 || ram) return 'cannot'; if (s >= 4.9 && s <= 5.8 && o.reheat) return 'best'; if (s > 5.8) return 'ok'; return 'poor'; }
  if (m === 'hyper') { if (s >= 7.5) return o.booster ? 'best' : 'cannot'; if (ram) return o.booster ? 'ok' : 'cannot'; return 'cannot'; }
  return 'poor';
}
/* fly a choice: the napkin + the Studio's extra rules */
function flyChoice(m, s, o) {
  o = o || {}; const ms = MISSIONS[m];
  if (isShaftM(m)) {
    if (s >= .5) return { cannot: s < 1.5 ? 'Nearly: a turboprop is a turboshaft with a propeller. Take the propeller off (one notch left) and you have it.' : 'This job needs a turning shaft, not a push.', at: 'Start' };
    const r = evalShaft(m, { core: o.core === 'simple' ? 'simple' : 'today', steam: !!o.steam }); return Object.assign({ shaft: 1 }, r);
  }
  if (s > 6.5) {
    if (m === 'hyper' && !o.booster) return { cannot: 'No ram, no squeeze: it makes no thrust standing still. Something has to carry it to Mach 4.5 first.', at: 'Launch' };
    if (ms.pts[0].M < 1) return { cannot: 'No ram, no squeeze: it makes no thrust standing still.', at: ms.pts[0].name };
  }
  if (m === 'hyper' && s < 6.5) return { cannot: 'Above Mach 3.5 ramming alone heats the air past what a compressor can take: no thrust.', at: 'Cruise' };
  if (s < .5 && m !== 'heli') return { cannot: 'As fitted it turns a shaft and pushes nothing.', at: ms.pts[0].name };
  const r = evalMission(m, s, { reheat: !!o.reheat });
  if (r.cannot) { const pt = ms.pts.find(p => p.name === r.cannot); return { cannot: pt && pt.M > 3.4 ? 'Above Mach 3.5 a compressor cannot take the heat of ramming: no thrust.' : pt && pt.M >= 1 && s < 4.6 ? 'A fat fan and nacelle cannot push supersonically: drag beats thrust.' : 'It makes no thrust at this point.', at: r.cannot }; }
  return r;
}
const keyOpts = (m, k, o) => Object.assign({}, o, { reheat: o.reheat && (k === 5 || k === 6) });
function missionTable(m, o) { return [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => ({ k, r: flyChoice(m, k, keyOpts(m, k, o)) })); }
function band3(v, best, kind, m) {
  if (kind === 'size') { const dm = MISSIONS[m].diaMax || 99; return v <= dm ? 3 : v <= 1.25 * dm ? 2 : 1; }
  if (kind === 'noise') return v == null ? 2 : v <= -20 ? 3 : v <= -5 ? 2 : 1;
  return v <= best * 1.15 ? 3 : v <= best * 1.6 ? 2 : 1;
}
const BW = ['', 'poor', 'fair', 'strong'];
function scoreChoice(m, s, o, reason) { const c = classOf(m, s, o); return (c === 'best' ? 2 : c === 'ok' ? 1 : 0) + (reason != null && MISSION_TXT[m].reasons[reason] && MISSION_TXT[m].reasons[reason][1] ? 1 : 0); }
function fbIndex(m, s, o) {
  const k = Math.round(s), F = MISSION_TXT[m].fb.map(f => f[0].toLowerCase());
  const find = (...ws) => { const i = F.findIndex(l => ws.every(w => l.includes(w))); return i < 0 ? 0 : i; };
  if (m === 'regional') return k === 1 ? find('turboprop') : k === 2 ? find('open fan') : (k === 3 || k === 4) ? find('geared') : (k === 5 || k === 6) ? find('low-bypass') : k === 0 ? find('turboshaft') : find('ramjet');
  if (m === 'longhaul') return s >= 3.6 && s <= 4.1 ? find('turbofan') : s >= 3 && s < 3.6 ? find('geared') : k === 2 ? find('open fan') : k === 1 ? find('turboprop') : (k === 5 || k === 6 || (s > 4.1 && s < 6.5)) ? find('low-bypass') : find('ramjet');
  if (m === 'heli') return s < .5 ? find('turboshaft') : k === 1 ? find('turboprop') : s > 6.5 ? find('ramjet') : find('fans');
  if (m === 'apu') return s < .5 ? (o.core === 'simple' ? find('simple') : find('best')) : s < 1.5 ? find('turboprop') : find('any');
  if (m === 'power') return s < .5 ? (o.steam ? find('with steam') : find('no steam')) : s < 1.5 ? find('turboprop') : find('any');
  if (m === 'fighter') return s > 6.5 ? find('ramjet') : s < 4.6 ? find('turbofan') : s > 5.8 ? (o.reheat ? find('turbojet with') : find('turbojet without')) : (o.reheat ? find('low-bypass with') : find('low-bypass without'));
  if (m === 'hyper') return s >= 7.5 && o.booster ? find('scramjet with') : s > 6.5 && o.booster ? find('ramjet with') : s > 6.5 ? find('no booster') : find('turbomachine');
  return 0;
}
function fillFb(m, txt, s, o, res, tab) {
  const ms = MISSIONS[m], fuels = tab.filter(x => !x.r.cannot).map(x => x.r.fuelT), best = Math.min(...fuels);
  const last = ms.pts ? ms.pts[ms.pts.length - 1] : null, p = last ? perfAt(s, last.M, { reheat: o.reheat, load: ms.load }) : null;
  return txt.replace(/\{([^}]*)\}/g, (_, inner) => {
    const t = inner.trim();
    if (t === 'dV' && p) return fmtN(r10((p.Vj - p.V0) * 3.6));
    if (t === 'Vj' && p) return fmtN(r10(p.Vj * 3.6));
    if (t === 'x' && res && res.fuelT) return String(Math.round((res.fuelT / best - 1) * 100));
    if (/1 − ηp/.test(t) && p) return String(pct(1 - p.etaP));
    return t;
  });
}
/* ---------- studio caption (stage) ---------- */
function studioReadouts() {
  if (ST.state === 'fly' && ST.fly) return [{ l: 'Fuel so far', v: ST.fly.fuel, u: 't', dec: ST.fly.fuel < 10 ? 2 : 1 }, { l: 'Point', txt: ST.fly.label || '–' }];
  if (ST.state === 'verdict' && ST.res && !ST.res.cannot) return [{ l: isShaftM(ST.m) ? (ST.m === 'apu' ? 'Fuel per turnaround' : 'Fuel per day') : 'Fuel for the mission', v: ST.res.fuelT * (ST.m === 'apu' ? 1000 : 1), u: ST.m === 'apu' ? 'kg' : 't', dec: ST.m === 'apu' ? 0 : (ST.res.fuelT < 10 ? 2 : 1) }, { l: 'Engine weight, about', v: sig2(ST.res.wt), u: 'kg' }];
  if (ST.m && ST.state !== 'board') return [{ l: 'Mission', txt: `${MISSIONS[ST.m].n} of 7` }, { l: 'On the dial', txt: KSHORT[Math.round(S.s)] }];
  return [{ l: 'Points', txt: `${studioPoints()} of 21` }, { l: 'Missions flown', txt: `${MORDER.filter(m => STU[m]).length} of 7` }];
}
function studioCaption() {
  const m = ST.m, T = m ? MISSION_TXT[m] : null, sheetOpen = !!S.notebook;
  const eb = m ? `Capstone · Mission ${MISSIONS[m].n} of 7` : 'Capstone';
  const nav = (prim, act) => prim ? `<div class="navrow"><button class="ib" type="button" data-act="sboard" aria-label="Mission board" data-tip="Mission board">${ico('chevL')}</button><button class="btn-p" type="button" data-act="${act}" id="primary"><span>${prim}</span> ${ico('chev')}</button></div>` : '';
  if (ST.state === 'board' || !m) {
    const first = MORDER.find(x => !STU[x]) || 'regional';
    return `<div class="capbody" id="capbody"><p class="eyebrow">${eb}</p><h1 class="h1s">The Studio: choose an engine, defend it</h1><div class="nums" id="nums"></div><p class="body">Seven jobs. For each, fit an engine, say why, and fly it. Every verdict is a number from the same model the dial uses.</p>
      ${sheetOpen ? '' : `<button class="lnk" type="button" data-act="sboardopen">Open the mission board ${ico('chev')}</button>`}</div>${sheetOpen && LAY.cls !== 'wide' ? '' : nav(`Start: ${MISSION_TXT[first].title}`, 'sbrief" data-v="' + first)}`;
  }
  if (ST.state === 'brief') return `<div class="capbody" id="capbody"><p class="eyebrow">${eb}</p><h1 class="h1s">${esc(T.title)}</h1><div class="reqs">${T.chips.map(c => `<span class="req">${esc(c)}</span>`).join('')}</div><p class="body">${T.brief}</p><div class="nums" id="nums"></div></div>${nav('Choose an engine', 'schoose')}`;
  if (ST.state === 'choose') return `<div class="capbody" id="capbody"><p class="eyebrow">${eb} · decide first</p><h1 class="h1s">${esc(T.title)}</h1><p class="body">Drag the dial to the engine you would fit. No numbers yet: decide first.</p><p class="body"><b>${esc(curName(S.s))}.</b> ${esc(GLOSS1[Math.round(S.s)] || '')}</p>${T.opts ? `<p class="steplab">Options sit above the dial handle.</p>` : ''}<div class="nums" id="nums"></div></div>${nav('Fit this engine', 'sfit')}`;
  if (ST.state === 'reason') return `<div class="capbody" id="capbody"><p class="eyebrow">${eb}</p><h1 class="h1s">Why this one?</h1><div class="opts">${T.reasons.map((r, i) => `<button type="button" class="opt2" data-act="sreason" data-v="${i}" aria-pressed="${ST.reason === i}" style="${ST.reason === i ? 'border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)' : ''}">${esc(r[0])}</button>`).join('')}</div><div class="nums" id="nums"></div></div>${ST.reason != null ? nav('Fly the mission', 'sfly') : `<div class="navrow"><button class="ib" type="button" data-act="sboard" aria-label="Mission board">${ico('chevL')}</button></div>`}`;
  if (ST.state === 'fly') return `<div class="capbody" id="capbody"><p class="eyebrow">${eb} · flying</p><h1 class="h1s">${esc(T.title)}</h1><div class="nums" id="nums"></div><div class="flyl" id="flyl">${(ST.fly ? ST.fly.lines : []).map(l => `<span class="${l[1] ? 'ok' : 'no'}">${esc(l[0])}</span>`).join('')}</div></div><div class="navrow"><button class="btn-o" type="button" data-act="sskip">Skip</button></div>`;
  /* verdict: the detail is in the Notebook sheet */
  return `<div class="capbody" id="capbody"><p class="eyebrow">${eb} · verdict</p><h1 class="h1s">${esc(T.title)}</h1><div class="nums" id="nums"></div><p class="body">${esc(curName(ST.s))}. The full verdict is in the notebook.</p>${sheetOpen ? '' : `<button class="lnk" type="button" data-act="sverdictopen">Show the verdict ${ico('chev')}</button>`}</div>`;
}
const GLOSS1 = ['Turns a shaft: a rotor, a generator or a ship\'s propeller.', 'A propeller far bigger than the core, through a gearbox.', 'Two rows of big unducted blades: a propeller grown up.', 'A big ducted fan turned slowly through a gearbox.', 'A big ducted fan on its own shaft; most air goes around the core.', 'A small fan, a thin bypass, room for an afterburner.', 'All the air goes through the fire.', 'No moving parts: speed does the squeezing.', 'Supersonic all the way through the burner.'];
function studioPills() {
  const m = ST.m; if (!m || !(ST.state === 'choose' || ST.state === 'verdict')) return '';
  if (m === 'fighter') return `<button type="button" data-act="sopt" data-v="reheat" aria-pressed="${!!ST.opts.reheat}">Afterburner: ${ST.opts.reheat ? 'fitted' : 'none'}</button>`;
  if (m === 'hyper') return `<button type="button" data-act="sopt" data-v="booster" aria-pressed="${!!ST.opts.booster}">Rocket booster: ${ST.opts.booster ? 'on' : 'off'}</button>`;
  if (m === 'power') return `<button type="button" data-act="sopt" data-v="steam" aria-pressed="${!!ST.opts.steam}">Steam turbine: ${ST.opts.steam ? 'on' : 'off'}</button>`;
  if (m === 'apu') return `<button type="button" data-act="sopt" data-v="core" aria-pressed="${ST.opts.core === 'simple'}">Core: ${ST.opts.core === 'simple' ? 'simple and tough' : 'best available'}</button>`;
  return '';
}
/* ---------- the sheet: board and verdict ---------- */
function studioSheet() {
  if (ST.state !== 'verdict' || !ST.m) {
    const p = studioPoints();
    return `<div class="col view"><h1 class="h1x">The Studio</h1><p class="sub">${p} of 21 points. Any mission, any order.</p>${MORDER.map(m => { const r = STU[m], sc = r ? (r.best != null ? r.best : r.score) : 0; return `<button class="mrow" type="button" data-act="sbrief" data-v="${m}">${mSil(m)}<span class="tx"><span class="n">${MISSIONS[m].n}. ${esc(MISSION_TXT[m].title)}</span><span class="m">${esc(MNEED[m])}</span></span><span class="pts" aria-label="${sc} of 3 points">${[0, 1, 2].map(i => `<i class="${i < sc ? 'f' : ''}"></i>`).join('')}</span></button>`; }).join('')}
      <button class="lnk" type="button" data-act="shelp" style="color:var(--s-accent-text)">How the scoring works</button>${NB.open.shelp ? `<p class="note">Predict first: the curve and scorecard hide until you commit. A reason is part of the answer: one point of three. Wrong is interesting: a poor choice is flown, so you see what it costs.</p>` : ''}</div>`;
  }
  return verdictHTML();
}
function studioFoot() {
  if (ST.state === 'verdict' && ST.m) { const sc = ST.score; const nextM = MORDER[(MORDER.indexOf(ST.m) + 1) % 7]; return `<div class="ffoot"><button class="sib" type="button" data-act="sboard" aria-label="Mission board">${ico('chevL')}</button><div class="mid">${sc < 3 ? `<button class="btn-p" type="button" data-act="sretry" id="primary2">Try another engine</button>` : studioDone() ? `<button class="btn-p" type="button" data-act="sfinish">Finish the module</button>` : `<button class="btn-p" type="button" data-act="sbrief" data-v="${nextM}">Next mission</button>`}</div><span style="width:44px"></span></div>`; }
  if (S.stage === 'lesson' && S.lesson === 13 && LAY.cls !== 'wide') { const first = MORDER.find(x => !STU[x]) || 'regional'; return `<div class="ffoot"><div class="mid"><button class="btn-p" type="button" data-act="sbrief" data-v="${first}">Start: ${esc(MISSION_TXT[first].title)}</button></div></div>`; }
  return '';
}
/* round 2 (P2-2): engines that cannot fly the job, grouped by reason ("Five engines can't: ...") */
const NUMW = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
function cantHTML(tab) {
  const g = new Map(); tab.filter(x => x.r.cannot).forEach(x => { if (!g.has(x.r.cannot)) g.set(x.r.cannot, []); g.get(x.r.cannot).push(KSHORT[x.k]); });
  if (!g.size) return '';
  return `<p class="slabel">Can't fly this job</p><ul class="cantg">${[...g].map(([why, ns]) => `<li><b>${ns.length > 1 ? NUMW[ns.length] + ' engines' : esc(ns[0])}</b>${ns.length > 1 ? ` <span class="cn">(${esc(ns.join(', '))})</span>` : ''}: ${esc(why)}</li>`).join('')}</ul>`;
}
function verdictHTML() {
  const m = ST.m, T = MISSION_TXT[m], s = ST.s, o = ST.opts, res = ST.res, tab = missionTable(m, o), cls = classOf(m, s, o), sc = ST.score;
  const head = ['Back to the drawing board', 'It flies, but', 'Sound choice', "Chief engineer's choice"][sc];
  const strip2 = `<div class="vstrip">${(() => { const b = boundsAt(s, {}); return `<svg viewBox="${f3(b.xmin - .4)} ${f3(-Math.max(b.R, 1.1) * 1.1)} ${f3(b.xmax - b.xmin + .8)} ${f3(Math.max(b.R, 1.1) * 2.2)}" preserveAspectRatio="xMidYMid meet">${sectionSVG({ s, mach: 0, reheat: o.reheat, mini: 0 })}</svg>`; })()}</div>`;
  let rows = '';
  if (res.cannot) rows = `<div class="vrow"><span class="vl">Stopped at: ${esc(res.at)}</span><span class="vs">${esc(res.cannot)}</span></div>`;
  else {
    const ok = tab.filter(x => !x.r.cannot);
    const bestF = Math.min(...ok.map(x => x.r.fuelT)), bestW = Math.min(...ok.map(x => x.r.wt));
    const row = (l, v, b, sen) => `<div class="vrow"><span class="vl">${l}</span><span class="vv">${v}</span><span class="band">${[1, 2, 3].map(i => `<i class="${i <= b ? 'f' : ''}"></i>`).join('')}<span>${BW[b]}</span></span><span class="vs">${sen}</span></div>`;
    const fb = band3(res.fuelT, bestF), wb = band3(res.wt, bestW);
    const fuelTxt = m === 'apu' ? `${fmtN(res.fuelT * 1000)} kg` : m === 'power' ? `${fmtN(res.fuelT, 0)} t a day` : `${fmtSig3(res.fuelT)} t`;
    rows += row(m === 'apu' ? 'Fuel per turnaround' : m === 'power' ? 'Fuel per day' : 'Fuel for the mission', fuelTxt, fb, fb === 3 ? 'As good as any engine on this job.' : fb === 2 ? `About ${Math.round((res.fuelT / bestF - 1) * 100)}% more than the best.` : `About ${fmtN(res.fuelT / bestF, 1)} times the best.`);
    if (m !== 'regional' && m !== 'power') rows += row('Engine weight', `about ${fmtN(sig2(res.wt))} kg`, wb, wb === 3 ? 'Light for the job.' : wb === 2 ? 'Heavier than the best, but workable.' : 'Very heavy for the job.');
    if (res.dia != null && !isShaftM(m)) { const b = band3(res.dia, 0, 'size', m); rows += row('Size of the front', `${fmtN(res.dia, 2)} m`, b, b === 3 ? `Fits the limit of ${fmtN(MISSIONS[m].diaMax, 1)} m.` : `The limit is ${fmtN(MISSIONS[m].diaMax, 1)} m.`); }
    if (m === 'power' && res.eta) rows += row('Fuel turned into electricity', `${fmtN(res.eta * 100, 1)}%`, res.eta > .55 ? 3 : res.eta > .4 ? 2 : 1, 'Higher is better.');
    if (res.noise != null && ['regional', 'longhaul', 'fighter'].includes(m)) { const b = band3(res.noise, 0, 'noise'); rows += row('Take-off noise', `${res.noise >= 0 ? '+' : MINUS}${Math.abs(Math.round(res.noise))} dB`, b, 'Against a turbojet with the same core.'); }
    rows += `<div class="vrow"><span class="vl">Moving parts</span><span class="vv">${PARTS_N[Math.round(s)]}</span></div>`;
  }
  const ok = tab.filter(x => !x.r.cannot), mx = Math.max(...ok.map(x => x.r.fuelT), 1e-9);
  const bars = `<p class="slabel">${ok.length >= 9 ? 'All nine engines on this job' : 'The engines that can fly it'}</p><div class="rbars">${ok.sort((a, b) => a.r.fuelT - b.r.fuelT).map(x => `<button class="rbar${Math.round(s) === x.k ? ' sel' : ''}" type="button" data-act="sbar" data-v="${x.k}"><span class="bn">${KSHORT[x.k]}</span><span class="bt"><i style="width:${f3(x.r.fuelT / mx * 100)}%"></i></span><span class="bv">${m === 'apu' ? fmtN(x.r.fuelT * 1000) + ' kg' : fmtSig3(x.r.fuelT) + ' t'}</span></button>`).join('')}</div>${cantHTML(tab)}`;
  const fbi = fbIndex(m, s, o), fbT = fillFb(m, T.fb[fbi][1], s, o, res, tab), rs = ST.reason != null ? T.reasons[ST.reason] : null;
  return `<div class="col view"><p class="eyebrow" style="color:var(--s-ink-2)">Mission ${MISSIONS[m].n} of 7 · ${esc(T.title)}</p><p class="vhead">${head}</p>${strip2}${rows}${bars}
    <p class="fbp">${esc(fbT)}</p>${rs ? `<p class="fbp" style="font-size:16px"><b>${rs[1] ? 'Your reason: right.' : 'Your reason:'}</b> ${esc(rs[2])}</p>` : ''}
    <p class="slabel">What flies this for real</p><p>${esc(T.real || '')} <button class="lnk" type="button" data-act="open" data-v="compare" style="color:var(--s-accent-text)">See them in Compare</button></p></div>`;
}
/* ---------- studio actions ---------- */
function studioEnter(m) {
  S.stage = 'lesson'; S.lesson = 13; S.step = 0; setPos(13);
  ST.state = m ? 'brief' : 'board'; ST.m = m || null; ST.opts = { core: 'today' }; ST.reason = null; ST.res = null;
  S.rail = 'family'; S.exploded = false; S.stations = false; S.spools = false; S.swap = null; S.pose = 'whole'; S.ghost = false; EXPL.target = 0;
  APP.predict = false;
  if (!m) openNotebook({ view: 'studio' });
  else { closeNotebook(); S.dim = .4; }
  renderCaption(); flyTo(900);
}
function studioAct(a, v) {
  if (a === 'sbrief') { ST.m = v; ST.state = 'brief'; ST.opts = { core: 'today' }; ST.reason = null; ST.res = null; S.reheat = false; APP_RH.target = 0; closeNotebook(); }
  else if (a === 'schoose') { ST.state = 'choose'; APP.predict = true; const p0 = MISSIONS[ST.m].pts ? MISSIONS[ST.m].pts[0].M : 0; setMach(p0, { animate: 600 }); }
  else if (a === 'sfit') { ST.state = 'reason'; ST.s = Math.round(S.s * 20) / 20; }
  else if (a === 'sreason') { ST.reason = +v; }
  else if (a === 'sfly') { startFly(); }
  else if (a === 'sskip') { endFly(); }
  else if (a === 'sopt') { if (v === 'core') ST.opts.core = ST.opts.core === 'simple' ? 'today' : 'simple'; else ST.opts[v] = !ST.opts[v]; if (v === 'reheat') { S.reheat = ST.opts.reheat; APP_RH.target = S.reheat ? 1 : 0; } if (ST.state === 'verdict') reFly(); }
  else if (a === 'sboard' || a === 'sboardopen') { ST.state = 'board'; ST.m = null; APP.predict = false; openNotebook({ view: 'studio' }); }
  else if (a === 'sretry') { ST.state = 'choose'; APP.predict = true; ST.reason = null; closeNotebook(); }
  else if (a === 'sbar') { setDial(+v, { animate: 700 }); ST.s = +v; reFly(); }
  else if (a === 'sverdictopen') openNotebook({ view: 'studio' });
  else if (a === 'shelp') { NB.open.shelp = !NB.open.shelp; renderSheet(true); }
  else if (a === 'sfinish') { finishModule(); return; }
  renderCaption(); ctxPill(); if (S.notebook && S.notebook.view === 'studio') renderSheet(true);
}
function reFly() { ST.res = flyChoice(ST.m, ST.s, ST.opts); ST.score = ST.res.cannot && classOf(ST.m, ST.s, ST.opts) !== 'cannot' ? 0 : scoreChoice(ST.m, ST.s, ST.opts, ST.reason); saveStudio(); renderSheet(true); renderCaption(); }
function startFly() {
  const m = ST.m, ms = MISSIONS[m];
  ST.res = flyChoice(m, ST.s, ST.opts); ST.state = 'fly';
  const pts = ms.pts || [{ name: m === 'apu' ? 'Turnaround' : 'A day of power', M: 0 }];
  ST.fly = { i: 0, t0: now(), pts, lines: [], fuel: 0, label: pts[0].name, dur: S.reducedMotion ? 600 : 1600 };
  if (STILL) { endFly(); return; }
}
function flyTick() {
  const F = ST.fly; if (!F || ST.state !== 'fly') return;
  const k = (now() - F.t0) / F.dur, i = Math.floor(k);
  if (i >= F.pts.length || (ST.res.cannot && F.lines.length && !F.lines[F.lines.length - 1][1])) { if (k > F.pts.length + .3 || ST.res.cannot) endFly(); return; }
  const pt = F.pts[i];
  if (!S.reducedMotion) setMach(pt.M, { animate: 500 });
  if (F.lines.length <= i) {
    const stop = ST.res.cannot && (ST.res.at === pt.name || ST.res.at === 'Start' || ST.res.at === 'Launch');
    F.lines.push(stop ? [`${pt.name}: ${ST.res.cannot}`, 0] : [`${pt.name}: ${pt.F ? fmtN(pt.F / 1000) + ' kN needed. ' : ''}Made it.`, 1]);
    F.label = pt.name;
    if (stop && !S.reducedMotion) { $('#lever').classList.add('shake'); setTimeout(() => $('#lever').classList.remove('shake'), 220); }
    renderCaption();
  }
  if (!ST.res.cannot) { F.fuel = ST.res.fuelT * clamp(k / F.pts.length, 0, 1) * (ST.m === 'apu' ? 1 : 1); updateReadoutsNow(); }
}
function endFly() {
  ST.state = 'verdict'; APP.predict = false;
  ST.score = scoreChoice(ST.m, ST.s, ST.opts, ST.reason);
  if (ST.res.cannot) ST.score = classOf(ST.m, ST.s, ST.opts) === 'cannot' ? 0 : ST.score;
  saveStudio();
  openNotebook({ view: 'studio' });
  renderCaption();
}
function saveStudio() {
  const m = ST.m, prev = STU[m], sc = ST.score;
  STU[m] = { arch: ST.s, opts: Object.assign({}, ST.opts), reason: ST.reason, score: sc, best: Math.max(sc, prev && prev.best != null ? prev.best : (prev ? prev.score : 0)) };
  store.set('jet-arch-studio', JSON.stringify(STU));
}
