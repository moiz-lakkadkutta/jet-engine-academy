/* f1 · the lesson as six missions (a sample). ESN 011 begins as a blueprint; each thing you can really do builds one real part of it.
   It only shows the progress that is stored already (JetPractice): it keeps nothing of its own, changes no rule of mastery, and takes nothing
   back. A skill that has faded keeps its part. The missions stand in the home's own rows, so every part of the unit stays where it was.
   window.F1Fun = { missions, earned(), engine(o), toast(mission) }. Colours: fun/look.css. The engine: JetPics.engineCut. */
(function () {
'use strict';
const D = document, U = 'f1';
/* where: the row of the home it stands in. box: the part's place in the drawing, [x0, y0, x1, y1], mirrored below the axis when half is set */
const M = [
  { key: 'watch', where: 'watch', part: 'compressor', c: '--fun-comp', layer: 'core', box: [[34, -57, 145, 57]], name: 'Find the 1983 mistake', can: 'You can find the wrong unit in a sum.' },
  { key: 'f1.factor', where: 'practise', part: 'combustor', c: '--fun-comb', layer: 'core', box: [[145, -56, 172, 56]], name: 'Give it the right fuel', can: 'You can turn any fuel number into the unit you need.' },
  { key: 'f1.solve', where: 'practise', part: 'turbine', c: '--fun-turb', layer: 'core', box: [[172, -54, 292, 54]], name: 'Turn the formula round', can: 'You can get any letter of a formula on its own.' },
  { key: 'f1.spin', where: 'practise', part: 'fan', c: '--fun-fan', layer: 'front', box: [[-34, -81, 34, 81]], name: 'Find how fast it may spin', can: 'You can work out a blade tip’s speed, and its limit.' },
  { key: 'f1.angle', where: 'practise', part: 'guide vanes', c: '--fun-vanes', layer: 'core', box: [[104, -81, 126, -55], [104, 55, 126, 81]], name: 'Aim the blades', can: 'You can find the angle at which the air meets a blade.' },
  { key: 'design', where: 'do', part: 'outer case', c: '--fun-case', layer: 'front', box: [[-66, -100, 176, -73], [-66, 73, 176, 100]], name: 'Refuel the 767 right', can: 'You put the right fuel in an airliner’s tanks.' }
];
const P = () => window.JetPractice;
const has = m => { const done = P().state().done || {}; if (m.key === 'watch' || m.key === 'design') return !!done[`${U}.${m.key === 'watch' ? 'find' : m.key}`] || !!done[`${U}.mastered`];
  const s = P().skill(m.key); return !!s.mastered || s.last === 'faded' || window.F1Short.finished(m.key) || !!done[`${U}.mastered`]; };
const earned = () => M.filter(has);

/* ---- the engine: every part as a blueprint line, and in metal of its own colour once it is built ---- */
const LINE = {
  'outer case': 'M-62-79C-62-88-30-97 14-97C70-97 130-90 172-78.5L130-80.5L0-81Q-14-76-32-75Q-60-73-62-79ZM-62 79C-62 88-30 97 14 97C70 97 130 90 172 78.5L130 80.5L0 81Q-14 76-32 75Q-60 73-62 79Z',
  fan: 'M-31 0Q-27-19 4-25Q-1-52 5-80.5H26Q30-52 29-25V25Q30 52 26 80.5H5Q-1 52 4 25Q-27 19-31 0Z', compressor: 'M36-42Q52-55 110-56L143-55V55L110 56Q52 55 36 42Z',
  combustor: 'M147-54.500H170V54.500H147Z', turbine: 'M174-53Q206-46 242-32V-19Q262-12 288 0Q262 12 242 19V32Q206 46 174 53Z', 'guide vanes': 'M112-55L109-80H119L123-55ZM112 55L109 80H119L123 55Z'
};
let nth = 0;
function engine(o = {}) {
  const got = o.got || earned().map(m => m.key), on = m => got.includes(m.key), all = got.length === M.length, id = 'fe' + (++nth); let defs = '', css = '', body = '';
  const metalOf = (m, i) => { const p = id + 'abcdef'[i], e = window.JetPics.engineCut({ p, spin: '.6s' }); if (m.layer === 'front') css += e.css;
    defs += `<clipPath id="${p}k">${m.part === 'fan' ? `<path d="${LINE.fan}"/>` : m.box.map(([a, b, c, d]) => `<rect x="${a}" y="${b}" width="${c - a}" height="${d - b}"/>`).join('')}</clipPath>`;
    return `<g style="--tri-1:var(${m.c})"${o.fresh === m.key ? ' class="fun-new"' : ''}><defs>${e.defs}</defs><g clip-path="url(#${p}k)">${e[m.layer]}</g></g>`; };
  const order = ['watch', 'f1.factor', 'f1.solve', 'f1.angle', 'f1.spin', 'design'].map(k => M.findIndex(m => m.key === k));
  for (const i of order) if (!on(M[i])) body += `<path class="fun-bp${o.next === M[i].key ? ' next' : ''}" style="--fun-c:var(${M[i].c})" d="${LINE[M[i].part]}"/>`;
  for (const i of order) if (on(M[i])) body += metalOf(M[i], i);
  /* the whole engine runs: cold air in, warm air past the core, hot gas out */
  const air = all ? [['M-104-46H-68', '--temp-1'], ['M-104 0H-68', '--temp-1'], ['M-104 46H-68', '--temp-1'], ['M182-66H262', '--temp-2'], ['M182 66H262', '--temp-2'], ['M250-26H300', '--temp-4'], ['M250 26H300', '--temp-4']].map(([d, c]) => `<path class="fun-air" d="${d}" style="stroke:var(${c})"/>`).join('') : '';
  const names = M.filter(on).map(m => m.part), label = all ? 'ESN 011, complete and running: cold air goes in at the front, hot gas comes out at the back.' : `ESN 011, cut open. ${names.length ? 'Built: ' + names.join(', ') + '. ' : ''}Still a blueprint: ${M.filter(m => !on(m)).map(m => m.part).join(', ')}.`;
  return `<svg class="fun-eng${all ? '' : ' still-fan'}" viewBox="${all ? '-108 -102 412 204' : '-70 -102 366 204'}" role="img" aria-label="${label}"><defs>${defs}</defs><style>${css}${all ? '' : `[class^="${id}"][class$="b"]{animation:none!important}`}</style>${body}${air}</svg>`;
}
/* one part's own small picture, for its mission */
const ICON = { compressor: 'M4 5L20 8V16L4 19ZM8 6V18M12 7V17M16 7.500V16.500', combustor: 'M12 3C15 8 18 10 18 14.500A6 6 0 0 1 6 14.500C6 12 8 11 9 8C10.500 9 11 10 11 11.500C12 9 12.500 6 12 3Z', turbine: 'M4 9L15 5V19L4 15ZM15 9L21 12L15 15M8 8V16M11.500 6.500V17.500',
  fan: 'M12 12C9 8 9 4 12 3C15 4 15 8 12 12C16 9 20 9 21 12C20 15 16 15 12 12C15 16 15 20 12 21C9 20 9 16 12 12C8 15 4 15 3 12C4 9 8 9 12 12Z', 'guide vanes': 'M5 4C9 8 9 16 5 20M11 4C15 8 15 16 11 20M17 4C21 8 21 16 17 20', 'outer case': 'M3 8C5 4 13 3 21 6M3 16C5 20 13 21 21 18M3 8V16' };
const icon = (m, on) => `<span class="fun-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="${on && /combustor|fan/.test(m.part) ? `var(${m.c})` : 'none'}" stroke="var(${on ? m.c : '--fun-plan'})" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${ICON[m.part]}"/></svg></span>`;

/* ---- on the home: the engine's card, and each mission in the row of its part ---- */
const said = n => n === M.length ? ['ESN 011 is complete', P().state().done[`${U}.mastered`] || window.JetUnit.status().all ? 'Every part of it stands on something you can do.' : 'Every mission is finished. To master the unit, practise more until it sticks.'] : n ? [`${n} of ${M.length} parts built`, 'Every mission you finish builds one more.'] : ['Build ESN 011', 'Six missions. Each one you finish builds a part of this jet engine.'];
function dress(home) {
  const list = home.querySelector('.u-plist'); if (!list || home.querySelector('.fun-card, .fun-ms')) return;
  const got = earned(), n = got.length, [h, sub] = said(n);
  if (n < M.length) home.querySelector('.u-eyebrow')?.append(` · about ${window.JetCourse.UNITS[U].minutes} min in all`);   // how long, said above the Start button
  D.body.classList.toggle('fun-on', n > 0);
  if (n) stage(h, sub); else list.insertAdjacentHTML('beforebegin', `<div class="fun-card"><p class="fun-h">${h}</p>${engine({ got: [] })}<p class="fun-sub">${sub}</p></div>`);
  /* the opening (fun/open.js) once more, for whoever has seen it or is past it */
  if (window.F1Open && (n || window.F1Open.seen())) list.insertAdjacentHTML('beforebegin', '<button type="button" class="btn fun-again">See the opening again</button>');
  for (const where of ['watch', 'practise', 'do']) { const li = list.querySelector(`a.u-prow[href="#${where}"]`)?.closest('li'); if (!li) continue;
    li.insertAdjacentHTML('beforeend', `<ul class="fun-ms" aria-label="${where === 'practise' ? 'Missions' : 'Mission'} in this part">${M.map((m, i) => m.where !== where ? '' : `<li><button type="button" class="fun-mi${has(m) ? ' got' : ''}" data-m="${i}" style="--fun-c:var(${m.c})">${icon(m, has(m))}<span><span class="fun-t">${m.name}</span><span class="fun-p">${has(m) ? `<b>✓ You built the ${m.part}.</b> ${m.can}` : `Builds the <b>${m.part}</b>`}</span></span></button></li>`).join('')}</ul>`); }
}
let box = null, lastStage = null;
function stage(h, sub) {
  const st = D.getElementById('u-stage'); if (!st) return; if (!box) { box = D.createElement('div'); box.className = 'fun-stage'; st.append(box); }
  const key = earned().map(m => m.key).join(); if (key === lastStage) return; const was = (lastStage || '').split(','), fresh = lastStage && earned().find(m => !was.includes(m.key)); lastStage = key;
  box.innerHTML = `${engine({ fresh: fresh && fresh.key })}<div><p class="fun-h">${h}</p><p class="fun-sub">${sub}</p></div>`;
}
/* a mission opens its part; a skill's mission opens Practise at that skill, through the skill's own button there */
D.addEventListener('click', e => { if (e.target.closest?.('.fun-again')) return window.F1Open.play(); const b = e.target.closest?.('.fun-mi[data-m]'); if (!b) return; const m = M[+b.dataset.m]; if (m.key === 'watch' && !earned().length && window.F1Open && !window.F1Open.seen()) { window.F1Open.arm(); addEventListener('hashchange', () => window.F1Open.play(), { once: true }); }   // the first mission opens as the first button does
  location.hash = '#' + m.where; if (m.where !== 'practise') return;
  let k = 0; const go = () => { const s = D.querySelector(`.u-part[data-part="practise"] .skillnav button[data-s="${m.key}"]`), first = D.querySelector('.u-part[data-part="practise"] .mount > button'); if (s) { if (!window.__practice || window.__practice.id !== m.key) s.click(); } else { if (first && k === 0) first.click(); if (k++ < 20) setTimeout(go, 50); } }; setTimeout(go, 0); });

/* ---- in Practise: the engine so far, small, beside the heading, with the part the open skill builds; where the stage would only
   show the flight again, the engine stands there large (look.css, body.fun-prac) ---- */
function big() { const f = D.getElementById('u-fig'), hook = window.LESSON?.steps.find(b => b.pic)?.pic, on = D.body.dataset.route === 'practise' && !!f && f.dataset.src === hook; D.body.classList.toggle('fun-prac', on); if (f) on ? f.setAttribute('aria-hidden', 'true') : f.removeAttribute('aria-hidden'); if (on) stage(...said(earned().length));
  const st = f && f.parentElement; if (on && box && st.firstElementChild !== box) st.prepend(box); else if (!on && box && box.nextElementSibling) box.parentElement.append(box); }   // the picture in sight stands first on the stage
function builds() { const id = window.__practice && window.__practice.id, m = M.find(x => x.key === id), sec = D.querySelector('.u-part[data-part="practise"] section.part, section.part#practise'); if (!m || !sec) return;
  let p = sec.querySelector('.fun-now'); if (!p) { p = D.createElement('p'); p.className = 'fun-now'; const h = sec.querySelector('h2'); if (!h) return; h.after(p); }
  const on = has(m), all = earned().map(x => x.key).join(), html = `<span class="fun-mini" aria-hidden="true">${engine({ next: m.key })}</span><span>${on ? '✓ ' : 'Builds the '}${m.part}${on ? ' built' : ''}</span>`; p.classList.toggle('got', on); if (p.dataset.k !== m.key + all) { p.dataset.k = m.key + all; p.innerHTML = html; } }
D.addEventListener('jet:item', builds);

/* ---- a part is built: one short word. It takes no focus and covers no answer and no tab: it lies over the course bar; a tap or 6 seconds puts it away, and the home keeps it ---- */
let live = null, off = 0;
function toast(m) {
  if (!live) { live = D.createElement('div'); live.className = 'fun-toast'; live.setAttribute('role', 'status'); D.body.append(live); }
  const all = earned().length === M.length; clearTimeout(off);
  live.innerHTML = `<button type="button" tabindex="-1" style="--fun-c:var(${m.c})"><span class="fun-mini" aria-hidden="true">${engine({ fresh: m.key })}</span><span><strong>${all ? 'ESN 011 is complete!' : `You built the ${m.part}!`}</strong><span class="fun-l">${m.can}</span></span></button>`;
  live.firstChild.onclick = () => { live.innerHTML = ''; }; off = setTimeout(() => { live.innerHTML = ''; }, 6000);
}

/* in the Watch the word waits: for the answer to end at the step where the mistake is found (fun/find.js), else for the end of the Watch, or until the learner leaves it */
let hold = 0;
const tell = m => { clearInterval(hold); const busy = () => D.body.dataset.route === 'watch' && window.__lesson && !window.__lesson.ended() && !(window.F1Find && window.F1Find.told()); if (!busy()) return toast(m); hold = setInterval(() => { if (!busy()) { clearInterval(hold); toast(m); } }, 400); };

function start() {
  const home = D.getElementById('u-home'); if (!home || !P() || !window.JetPics) return false;
  let before = new Set(earned().map(m => m.key)); dress(home);
  new MutationObserver(() => dress(home)).observe(home, { childList: true });
  const sf = D.getElementById('u-fig'); if (sf) new MutationObserver(big).observe(sf, { childList: true, attributes: true, attributeFilter: ['data-src'] }); new MutationObserver(big).observe(D.body, { attributes: true, attributeFilter: ['data-route'] });
  P().on(() => { const got = earned(), fresh = got.filter(m => !before.has(m.key)); before = new Set(got.map(m => m.key)); builds(); big(); if (fresh.length) tell(fresh[fresh.length - 1]); });
  return true;
}
window.F1Fun = { missions: M, earned, engine, toast };
if (!start()) { const w = new MutationObserver(() => { if (start()) w.disconnect(); }); w.observe(D.documentElement, { childList: true, subtree: true }); }
})();
