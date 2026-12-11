/* ================================================================
   07 the course sheet: home, module, concept, nudge
   ================================================================ */
const COURSE = { scroll: {}, lastFocus: null, expanded: {}, autoShown: {}, nudgeT: 0, lastView: null };
const dots = l => `<span class="dots" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= l ? 'f' : ''}"></i>`).join('')}</span>`;
const lpill = l => `<span class="lpill"><span class="sr">Level ${l} of 5: </span>${dots(l)}${LV[l]}</span>`;
const sring = (done, total) => { const c = 2 * Math.PI * 11; return `<svg class="sring" viewBox="0 0 28 28" aria-hidden="true"><circle class="tr" cx="14" cy="14" r="11"/><circle class="vl" cx="14" cy="14" r="11" stroke-dasharray="${f3(c)}" stroke-dashoffset="${f3(c * (1 - done / total))}"/></svg>`; };
const known = id => learned.has(id) || BY[id].l <= PROFS[S.profile][2];
const missingPre = n => n.pre.filter(p => !known(p));

function updateProgressUI(from) {
  const n = learned.size, c = 2 * Math.PI * 9.5, cnt = $('#cnt');
  cnt.classList.toggle('mods', !n);
  clearInterval(COURSE.cntT);
  if (!n) cnt.textContent = '13 modules';
  else if (from != null && from < n && !S.reducedMotion) { let k = from; cnt.textContent = `${k}/171`; COURSE.cntT = setInterval(() => { k++; cnt.textContent = `${Math.min(k, n)}/171`; if (k >= n) clearInterval(COURSE.cntT); }, Math.max(60, 600 / Math.max(1, n - from))); }
  else cnt.textContent = `${n}/171`;
  const r = $('#courseBtn .ring'); r.setAttribute('aria-label', `${n} of 171 ideas learned`);
  $('#courseBtn .ring .vl').setAttribute('stroke-dashoffset', f3(c * (1 - n / 171)));
}
function crumbHTML(v) {
  const parent = v.view === 'home' ? 'the engine' : v.view === 'module' ? 'the course' : MOD[BY[v.id].m].tag;
  const parts = [`<button type="button" class="sib" data-act="sheetBack" aria-label="Back to ${esc(parent)}">${ico('back')}</button>`];
  const ph = LAY.cls === 'phone';
  if (v.view === 'home') parts.push(`<span class="cur">Course</span>`);
  else if (v.view === 'module') parts.push((ph ? '' : `<button type="button" data-act="crumbHome">Course</button><span class="sl">/</span>`) + `<span class="cur">${esc(MOD[v.k].tag)}</span>`);
  else { const n = BY[v.id]; parts.push((ph ? '' : `<button type="button" data-act="crumbHome">Course</button><span class="sl">/</span><button type="button" data-act="mod" data-k="${n.m}">${esc(MOD[n.m].tag)}</button><span class="sl">/</span>`) + `<span class="cur">${esc(n.name)}</span>`); }
  return parts.join('');
}
function moduleRow(k) {
  const m = MOD[k], st = modStats(k), done = st.done === st.total;
  const dv = DIVES[k] ? `<span class="dtag">Deep dive · ${DIVES[k].mins || 25} min</span>` : '';
  return `<button class="mrow" type="button" data-act="mod" data-k="${k}"><span class="gt">${ico(k)}</span><span class="tx"><span class="tg">${esc(m.tag)}</span><span class="fn">${esc(m.name)}${dv}</span><span class="hk">${esc(m.hook)}</span></span><span class="mprog">${done ? `<span class="tickc" aria-label="Complete">${ico('tick')}</span>` : `${sring(st.done, st.total)}<span>${st.done}/${st.total}</span>`}</span>${ico('chev', 'chev')}</button>`;
}
function homeView() {
  const n = learned.size;
  const nu = nextUp(3);
  let next;
  if (!nu.length) next = `<p class="empty">You've ticked off everything. Time to write your own research paper.</p>`;
  else {
    const a = nu[0];
    next = `<button class="big" type="button" data-act="concept" data-id="${a.id}">${lpill(a.l)}<h2>${esc(a.name)}</h2><p class="an">${esc(a.an)}</p><p class="mt">${esc(MOD[a.m].tag)}</p><span class="btn-p" aria-hidden="true">Start here${ico('chev')}</span></button>`;
    next += nu.slice(1).map(x => `<button class="crow2" type="button" data-act="concept" data-id="${x.id}"><span class="o">Or try</span><span class="tx"><span class="n">${esc(x.name)}</span><span class="m">${esc(MOD[x.m].tag)}</span></span>${ico('chev', 'chev')}</button>`).join('');
  }
  const curLeg = LEGOF[firstRouteModule()];
  const prof = `<div class="leg prof"><h2 class="slabel">How deep should I go?</h2><div class="seg" role="group" aria-label="Your level">${Object.entries(PROFS).map(([k, v]) => `<button type="button" data-act="prof" data-p="${k}" aria-pressed="${S.profile === k}">${v[0]}</button>`).join('')}</div><p class="segcap">${esc(PROFS[S.profile][1])}</p></div>`;
  const legs = LEGS.map((g, i) => {
    const complete = g.ks.every(k => modStats(k).done === modStats(k).total);
    const tag = i === 0 && !n ? '<span class="stag">Start here</span>' : '';
    return `<div class="leg${complete ? ' done' : ''}${i === curLeg && !complete ? ' cur' : ''}"><span class="ld"><i>${complete ? ico('tick') : i + 1}</i></span><h3>${i + 1} · ${esc(g.t)}${tag}</h3><p class="lp">${esc(g.p)}</p>${g.ks.map(moduleRow).join('')}</div>` + (i === 0 ? prof : '');
  }).join('');
  return `<div class="col">
<h1 class="h1x" tabindex="-1" id="shTitle">The course</h1>
<p class="sub">${n ? `13 modules, 171 ideas, from a balloon to a PhD. You've learned ${n}.` : '13 modules, 171 ideas, from a balloon to a PhD. Start with the first one, or pick your own way in.'}</p>
${storageOK ? '' : `<p class="note">Progress can't be saved in this browser, so it will reset when you close the page.</p>`}
<h2 class="slabel" style="margin-top:24px">Next up for you</h2>
${next}
<h2 class="slabel">The route, in six legs</h2>
<div class="route">${legs}</div>
</div>`;
}
function stripHL(k) {
  const h = MODHOME[k];
  const fillFor = s => rampCSS(tOfT(coreTempAt(((s.x0 || 0) + (s.x1 || 0)) / 2, 1)), .85);
  if (k === 'F' || k === 'O') return { hl: null };
  if (k === 'A') return { hl: s => s.part !== 'control', hlFill: s => s.fill.indexOf('url') === 0 ? '#c4472bd9' : s.fill };
  if (k === 'C') return { hl: null, heatFill: true };
  if (k === 'S') return { hl: s => /\brot\b/.test(s.cls || '') && !/blade/.test(s.cls || '') || s.part === 'shafts', hlFill: s => /spHP/.test(s.cls) ? '#ffb14a' : '#7fb2ff' };
  if (k === 'K') return { hl: s => s.part === 'control', hlFill: () => '#ff7a3d' };
  return { hl: s => s.part !== 'control' && h.r.some(([a, b]) => { const lo = Math.max(a, s.x0), hi = Math.min(b, s.x1); return hi > lo && (hi - lo) >= .8 * (s.x1 - s.x0); }), hlFill: fillFor };
}
function stripSVG(k) {
  const o = stripHL(k), ex = !!MODHOME[k].exploded;
  const vb = ex ? '-10.2 -2.8 23.4 5.6' : '-5.4 -2.6 10.2 5.2';
  return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${sectionSVG({ pfx: 'm' + k, mode: 'strip', th: 1, hl: o.hl, hlFill: o.hlFill, heatFill: o.heatFill, exploded: ex })}</svg>`;
}
function moduleView(k) {
  const m = MOD[k], st = modStats(k), list = trailOrder(k);
  const ceil = PROFS[S.profile][3];
  const shown = list.filter(n => n.l <= ceil), hidden = list.filter(n => n.l > ceil);
  const allHiddenUnlearned = !shown.some(n => !learned.has(n.id)) && hidden.length;
  const open = COURSE.expanded[k] || allHiddenUnlearned || !hidden.length;
  const vis = open ? list : shown;
  const levels = [...new Set(vis.map(n => n.l))];
  const row = n => {
    const ok = learned.has(n.id), miss = missingPre(n);
    const st = ok ? 'ok' : miss.length ? 'lk' : '';
    const tip = miss.length && !ok ? `Builds on: ${miss.map(p => BY[p].name).join(', ')}` : '';
    return `<div class="crow" data-id="${n.id}"><button class="st ${st}" type="button" data-act="toggle" data-id="${n.id}" aria-pressed="${ok}" aria-label="${ok ? 'Learned' : 'Mark as learned'}: ${esc(n.name)}"${tip ? ` data-tip="${esc(tip)}"` : ''}><i>${ok ? ico('tick') : ''}</i></button><button class="go" type="button" data-act="concept" data-id="${n.id}"><span class="tx"><span class="n">${esc(n.name)}</span><span class="a">${esc(n.an)}</span>${tip ? `<span class="bon">${esc(tip)}</span>` : ''}</span>${ico('chev', 'chev')}</button></div>`;
  };
  const groups = levels.map(l => `<div class="lvh">${dots(l)}<span>${LV[l]}</span></div><div class="trail">${vis.filter(n => n.l === l).map(row).join('')}</div>`).join('');
  const hidLv = [...new Set(hidden.map(n => n.l))].map(l => LV[l]);
  const join = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
  const disc = !open ? `<button class="disc" type="button" data-act="expand" data-k="${k}">${ico('chev')}<span>Show ${join(hidLv)} (${hidden.length} more)</span></button>` : '';
  const ri = ROUTE.indexOf(k), pk = ROUTE[ri - 1], nk = ROUTE[ri + 1];
  const showAgain = LAY.cls === 'wide' && COURSE.autoShown[k];
  const plain = isPlainHome(k);
  return `<div class="col">
<div class="mh"><span class="gt l">${ico(k)}</span><div><h1 class="h1x" tabindex="-1" id="shTitle">${esc(m.tag)}</h1><p class="fn">${esc(m.name)}</p></div></div>
<p class="hook">${esc(m.hook)}</p>
<div class="strip">${stripSVG(k)}<button class="btn-o" type="button" data-act="see" data-k="${k}">${showAgain ? 'Show it again' : 'See it in the engine'}</button></div>
${diveCard(k)}
<div class="sechd"><h2 class="slabel">The ideas, one at a time</h2><div class="prog"><span>${st.done} of ${st.total} learned</span><span class="bar"><i style="width:${100 * st.done / st.total}%"></i></span></div></div>
${groups}${disc}
<div class="mfoot">${pk ? `<button class="slnk" type="button" data-act="mod" data-k="${pk}">${ico('chevL')}${esc(MOD[pk].tag)}</button>` : '<span></span>'}${nk ? `<button class="slnk" type="button" data-act="mod" data-k="${nk}">${esc(MOD[nk].tag)}${ico('chev')}</button>` : '<span></span>'}</div>
</div>`;
}
function conceptBody(id) {
  const n = BY[id], m = MOD[n.m], list = trailOrder(n.m), pos = list.indexOf(n) + 1;
  const kids = n.kids.map(k => BY[k]);
  const showN = COURSE.expanded['u' + id] ? kids.length : 6;
  const chip = x => `<button class="chip" type="button" data-act="concept" data-id="${x.id}">${learned.has(x.id) ? ico('tick') : ''}${esc(x.name)}</button>`;
  return `<div class="col vbody">
<div class="meta">${lpill(n.l)}<button class="slnk" type="button" data-act="mod" data-k="${n.m}">${esc(m.tag)}</button><span>${pos} of ${list.length}</span></div>
<h1 class="h1x" tabindex="-1" id="shTitle">${esc(n.name)}</h1>
${isPlainHome(n.m) ? '' : `<button class="cstrip" type="button" data-act="see" data-k="${n.m}" aria-label="See it in the engine">${stripSVG(n.m)}<span class="sl">See it in the engine${ico('chev')}</span></button>`}
<div class="block" style="margin-top:20px"><h3>${ico('bulb')}Think of it like</h3><div class="anb"><p>${esc(n.an)}</p></div></div>
<div class="block"><h3>What it means</h3><p class="sum">${esc(n.sum)}</p></div>
${n.ho ? `<div class="block"><h3>${ico('hand')}Try it yourself</h3><div class="hob"><p>${esc(n.ho)}</p></div></div>` : ''}
<div class="block"><h3>Builds on</h3>${n.pre.length ? `<div class="chips">${n.pre.map(p => chip(BY[p])).join('')}</div>` : '<p class="empty">Nothing. You can start right here.</p>'}</div>
<div class="block"><h3>Unlocks</h3>${kids.length ? `<div class="chips">${kids.slice(0, showN).map(chip).join('')}${kids.length > showN ? `<button class="chip" type="button" data-act="moreU" data-id="${id}">+${kids.length - showN} more</button>` : ''}</div>` : '<p class="empty">This is a summit. Nothing further builds on it yet.</p>'}</div>
</div>`;
}
function conceptFoot(id) {
  const n = BY[id], list = trailOrder(n.m), i = list.indexOf(n);
  const ok = learned.has(id);
  const mid = ok ? `<span class="btn-os" style="pointer-events:none">${ico('tick')}Learned</span><button class="undo" type="button" data-act="undo" data-id="${id}">Undo</button>` : `<button class="btn-p" type="button" data-act="learn" data-id="${id}" style="flex:1;max-width:320px;justify-content:center">Got it, I could explain this</button>`;
  const pv = list[i - 1], nx = list[i + 1];
  return `<div class="cfoot"><button class="sib nb" type="button" data-act="${pv ? 'concept' : 'none'}" ${pv ? `data-id="${pv.id}"` : ''} aria-disabled="${!pv}" aria-label="Previous idea${pv ? ': ' + esc(pv.name) : ''}">${ico('chevL')}${pv ? `<span aria-hidden="true">${esc(pv.name)}</span>` : ''}</button><div class="mid">${mid}</div><button class="sib nb" type="button" data-act="${nx ? 'concept' : 'none'}" ${nx ? `data-id="${nx.id}"` : ''} aria-disabled="${!nx}" aria-label="Next idea${nx ? ': ' + esc(nx.name) : ''}">${nx ? `<span aria-hidden="true">${esc(nx.name)}</span>` : ''}${ico('chev')}</button></div>`;
}
/* deep dive card (item 9); renders nothing when the module has no entry */
function diveCard(k) {
  const d = DIVES[k]; if (!d || !d.href) return '';
  const p = diveProg(k), mins = d.mins || 25;
  const label = p >= 1 ? 'Open again' : p > 0 ? 'Carry on' : 'Start the deep dive';
  const ext = /^https?:/.test(d.href);
  return `<section class="dive" aria-label="Deep dive"><p class="cap">Deep dive · ${mins} min${p >= 1 ? ` ${ico('tick')}<span class="sr">done</span>` : ''}</p><h2>${esc(d.title)}</h2>${d.blurb ? `<p>${esc(d.blurb)}</p>` : ''}${p > 0 && p < 1 ? `<div class="dbar" role="img" aria-label="${Math.round(p * 100)} percent done"><i style="width:${(p * 100).toFixed(0)}%"></i></div>` : ''}<a class="btn-p" href="${esc(d.href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-dive="${k}">${label}${ico('chev')}</a></section>`;
}
/* sticky start bar on a module page */
function moduleFoot(k) {
  const list = trailOrder(k), ceil = PROFS[S.profile][3];
  const any = list.some(n => learned.has(n.id));
  const nx = list.find(n => !learned.has(n.id) && n.l <= ceil) || list.find(n => !learned.has(n.id));
  if (nx) return `<div class="cfoot mbar"><button class="btn-p" type="button" data-act="concept" data-id="${nx.id}"><span>${any ? 'Carry on' : 'Start'}: ${esc(nx.name)}</span>${ico('chev')}</button></div>`;
  const ri = ROUTE.indexOf(k), nk = ROUTE.slice(ri + 1).concat(ROUTE.slice(0, ri)).find(x => modStats(x).done < modStats(x).total) || ROUTE[(ri + 1) % ROUTE.length];
  return `<div class="cfoot mbar"><button class="btn-p" type="button" data-act="mod" data-k="${nk}"><span>Next module: ${esc(MOD[nk].tag)}</span>${ico('chev')}</button></div>`;
}
function renderSheet(dir, keepScroll) {
  const v = S.course || { view: 'home' };
  const shb = $('#shb');
  const prevKey = COURSE.lastView;
  const key = v.view + (v.k || v.id || '');
  if (prevKey && prevKey !== key) COURSE.scroll[prevKey] = shb.scrollTop;
  $('#crumb').innerHTML = crumbHTML(v);
  const sameConcept = prevKey && v.view === 'concept' && prevKey.indexOf('concept') === 0 && prevKey !== key && dir === 'swap';
  const html = v.view === 'home' ? homeView() : v.view === 'module' ? moduleView(v.k) : conceptBody(v.id);
  const put = () => {
    shb.innerHTML = `<div class="view${dir === 'back' ? ' back' : ''}">${html}</div>`;
    if (dir === 'swap' || dir === 'none' || keepScroll) shb.firstChild.style.animation = 'none';
    $('#cfootSlot').innerHTML = v.view === 'concept' ? conceptFoot(v.id) : v.view === 'module' ? moduleFoot(v.k) : '';
    shb.scrollTop = keepScroll ? keepScroll : (COURSE.scroll[key] || 0);
  };
  if (sameConcept && !S.reducedMotion) { const b = $('.vbody', shb); if (b) b.classList.add('out'); setTimeout(() => { put(); const nb = $('.vbody', shb); if (nb) { nb.classList.add('out'); void nb.offsetWidth; nb.classList.remove('out'); } }, 150); }
  else put();
  COURSE.lastView = key;
  const close = $('#shClose');
  if (LAY.cls === 'wide') { close.innerHTML = ico('close'); close.setAttribute('aria-label', 'Close the course'); close.setAttribute('data-tip', 'Close'); close.classList.remove('round'); }
  else { close.innerHTML = ico('mark'); close.setAttribute('aria-label', 'Back to the engine'); close.setAttribute('data-tip', 'Back to the engine'); close.classList.add('round'); }
}
function showNudge(text, go) {
  const n = $('#nudge'); $('#nudgeT').textContent = text; COURSE.nudgeGo = go;
  n.classList.add('on'); clearTimeout(COURSE.nudgeT); COURSE.nudgeT = setTimeout(() => n.classList.remove('on'), 8000);
}
function afterLearn(id) {
  const n = BY[id], list = trailOrder(n.m);
  const st = modStats(n.m);
  if (st.done === st.total) {
    const ri = ROUTE.indexOf(n.m), nk = ROUTE.slice(ri + 1).concat(ROUTE.slice(0, ri)).find(k => modStats(k).done < modStats(k).total);
    if (LAY.cls === 'wide' && !S.reducedMotion && S.stage !== 'stop') { APP.breath = { from: -5.6, to: 4.2, t0: now(), dur: 1400 }; APP.breathFree = true; }
    if (nk) return showNudge(`Module complete: ${MOD[n.m].tag}. Next: ${MOD[nk].tag}`, () => UI.openCourse({ view: 'module', k: nk }));
  }
  const nx = list.find(x => !learned.has(x.id) && x.l >= n.l && x.id !== id) || nextUp(1)[0];
  if (nx) showNudge(`Nice. Next up: ${nx.name}`, () => UI.openCourse({ view: 'concept', id: nx.id }, 'swap'));
}
