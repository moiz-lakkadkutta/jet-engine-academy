/* kit/fun · a lesson as missions. A machine begins as a blueprint; each thing you can really do builds one real part of it.
   It only shows the progress that is stored already (JetPractice): it keeps nothing of its own, changes no rule of mastery, and takes nothing
   back. A skill that has faded keeps its part. The missions stand in the home's own rows, so every part of the unit stays where it was.
     JetFun.missions({ unit, list, picture, words, told })
       list     [{ key, where, part, c, name, can, icon, solid }]: key 'watch' and 'design' for the two marked parts, else a skill's id; where = 'watch' |
                'practise' | 'do'; c = the name of its colour token; can = what the learner can do now, true after three right answers;
                icon = a 24 x 24 path, solid when it is filled once built; done (watch and design only) = the mark in the store, else the key
       picture  o => svg with class fun-pic. o: got (keys built), all, next (a key to point at), fresh (a key just built), id (a fresh prefix for ids),
                small (a cut that can still be read 30 px high, for the skills' parts: it stands beside Practise's heading)
       words    { none, some, all, mastered, done }: the first three and mastered are [heading, line] (some: n => [...]), done = the word when the last part is built
       told     () => true once the Watch has told what its mission asked, so that the word need not wait for the end of the Watch (optional)
   gives JetFun.made = { unit, list, has(m), earned(), picture(o), toast(m), after(m) }. Three right answers: short.js. When the page has an
   opening (open.js: JetOpen.page with play(), seen(), arm()), the first mission begins with it and the home shows it again. Colours: look.css. */
(function () {
'use strict';
const D = document, JF = window.JetFun = window.JetFun || {}, P = () => window.JetPractice;

/* ---- ESN 011 cut open, for a lesson's own picture: every part as an outline, and the whole engine in metal, each part in its own colour ---- */
const LINE = {
  'outer case': 'M-62-79C-62-88-30-97 14-97C70-97 130-90 172-78.5L130-80.5L0-81Q-14-76-32-75Q-60-73-62-79ZM-62 79C-62 88-30 97 14 97C70 97 130 90 172 78.5L130 80.5L0 81Q-14 76-32 75Q-60 73-62 79Z',
  fan: 'M-31 0Q-27-19 4-25Q-1-52 5-80.5H26Q30-52 29-25V25Q30 52 26 80.5H5Q-1 52 4 25Q-27 19-31 0Z', compressor: 'M36-42Q52-55 110-56L143-55V55L110 56Q52 55 36 42Z',
  combustor: 'M147-54.500H170V54.500H147Z', turbine: 'M174-53Q206-46 242-32V-19Q262-12 288 0Q262 12 242 19V32Q206 46 174 53Z', 'guide vanes': 'M112-55L109-80H119L123-55ZM112 55L109 80H119L123 55Z'
};
/* [colour, layer of JetPics.engineCut, boxes x0 y0 x1 y1], back to front */
const METAL = { compressor: ['--fun-comp', 'core', [34, -57, 145, 57]], combustor: ['--fun-comb', 'core', [145, -56, 172, 56]], turbine: ['--fun-turb', 'core', [172, -54, 292, 54]], 'guide vanes': ['--fun-vanes', 'core', [104, -81, 126, -55], [104, 55, 126, 81]], fan: ['--fun-fan', 'front'], 'outer case': ['--fun-case', 'front', [-66, -100, 176, -73], [-66, 73, 176, 100]] };
const metal = (id, part) => { const [c, layer, ...box] = METAL[part], p = id + 'abcdef'[Object.keys(METAL).indexOf(part)], e = window.JetPics.engineCut({ p, spin: '.6s' });
  return { css: layer === 'front' ? e.css : '', svg: `<g style="--tri-1:var(${c})"><defs>${e.defs}<clipPath id="${p}k">${part === 'fan' ? `<path d="${LINE.fan}"/>` : box.map(([a, b, x, y]) => `<rect x="${a}" y="${b}" width="${x - a}" height="${y - b}"/>`).join('')}</clipPath></defs><g clip-path="url(#${p}k)">${e[layer]}</g></g>` }; };
/* engine(id, running): the outlines, or the engine at work: cold air in, warm air past the core, hot gas out */
JF.engine = (id, running) => { if (!running) return Object.values(LINE).map(d => `<path class="fun-bp fun-far" d="${d}"/>`).join('');
  const m = Object.keys(METAL).map(k => metal(id, k)), air = [['M-104-46H-68', 1], ['M-104 0H-68', 1], ['M-104 46H-68', 1], ['M182-66H262', 2], ['M182 66H262', 2], ['M250-26H300', 4], ['M250 26H300', 4]];
  return `<style>${m.map(x => x.css).join('')}</style>${m.map(x => x.svg).join('')}${air.map(([d, t]) => `<path class="fun-air" d="${d}" style="stroke:var(--temp-${t})"/>`).join('')}`; };

let nth = 0;
JF.missions = cfg => {
  const { unit: U, list: M, words } = cfg, done = k => !!(P().state().done || {})[`${U}.${k}`], opening = () => window.JetOpen && window.JetOpen.page;
  /* a skill's mission: three right answers, or mastered before, also when it has faded since */
  const has = m => { if (done('mastered')) return true; if (m.where !== 'practise') return done(m.done || m.key); const s = P().skill(m.key); return !!s.mastered || s.last === 'faded' || !!(JF.finished && JF.finished(m.key)); };
  const earned = () => M.filter(has), every = () => earned().length === M.length;
  const picture = (o = {}) => { const got = o.got || earned().map(m => m.key); return cfg.picture({ ...o, got, all: got.length === M.length, id: 'fp' + (++nth) }); };
  const icon = (m, on) => `<span class="fun-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="${on && m.solid ? `var(${m.c})` : 'none'}" stroke="var(${on ? m.c : '--fun-plan'})" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${m.icon}"/></svg></span>`;
  const said = n => n === M.length ? (done('mastered') || window.JetUnit.status().all ? words.mastered : words.all) : n ? words.some(n) : words.none;
  /* the next mission not done yet: the ones after this, then the ones before it */
  const after = m => { const got = earned(), i = M.indexOf(m); return [...M.slice(i + 1), ...M.slice(0, i)].find(x => !got.includes(x)); };

  /* ---- on the home: the card, and each mission in the row of its part ---- */
  function dress(home) {
    const list = home.querySelector('.u-plist'); if (!list || home.querySelector('.fun-card, .fun-ms')) return;
    const n = earned().length, [h, sub] = said(n);
    if (n < M.length) home.querySelector('.u-eyebrow')?.append(` · about ${window.JetCourse.UNITS[U].minutes} min in all`);   // how long, said above the Start button
    D.body.classList.toggle('fun-on', n > 0);
    if (n) stage(h, sub); else list.insertAdjacentHTML('beforebegin', `<div class="fun-card"><p class="fun-h">${h}</p>${picture({ got: [] })}<p class="fun-sub">${sub}</p></div>`);
    if (n < M.length) list.insertAdjacentHTML('beforebegin', '<p class="fun-keep">Stop after any part and come back: your place is kept.</p>');
    if (opening() && (n || opening().seen())) list.insertAdjacentHTML('beforebegin', '<button type="button" class="btn fun-again">See the opening again</button>');
    for (const where of ['watch', 'practise', 'do']) { const li = list.querySelector(`a.u-prow[href="#${where}"]`)?.closest('li'); if (!li) continue;
      li.insertAdjacentHTML('beforeend', `<ul class="fun-ms" aria-label="${M.filter(m => m.where === where).length > 1 ? 'Missions' : 'Mission'} in this part">${M.map((m, i) => m.where !== where ? '' : `<li><button type="button" class="fun-mi${has(m) ? ' got' : ''}" data-m="${i}" style="--fun-c:var(${m.c})">${icon(m, has(m))}<span><span class="fun-t">${m.name}</span><span class="fun-p">${has(m) ? `<b>✓ You built the ${m.part}.</b> ${m.can}` : `Builds the <b>${m.part}</b>`}</span></span></button></li>`).join('')}</ul>`); }
  }
  let box = null, last = null;
  function stage(h, sub) {
    const st = D.getElementById('u-stage'); if (!st) return; if (!box) { box = D.createElement('div'); box.className = 'fun-stage'; st.append(box); }
    const got = earned(), key = got.map(m => m.key).join() + h + sub; if (key === last) return; const was = box.dataset.got, fresh = was && got.find(m => !was.split(',').includes(m.key)); last = key; box.dataset.got = got.map(m => m.key).join();
    box.innerHTML = `${picture({ fresh: fresh && fresh.key })}<div><p class="fun-h">${h}</p><p class="fun-sub">${sub}</p></div>`;
  }
  /* a mission opens its part; a skill's mission opens Practise at that skill, through the skill's own button there */
  D.addEventListener('click', e => { if (e.target.closest?.('.fun-again')) return opening().play(); const b = e.target.closest?.('.fun-mi[data-m]'); if (!b) return; const m = M[+b.dataset.m];
    if (m === M[0] && !earned().length && opening() && !opening().seen()) { opening().arm(); addEventListener('hashchange', () => opening().play(), { once: true }); }   // the first mission opens as the first button does
    location.hash = '#' + m.where; if (m.where !== 'practise') return;
    let k = 0; const go = () => { const s = D.querySelector(`.u-part[data-part="practise"] .skillnav button[data-s="${m.key}"]`), first = D.querySelector('.u-part[data-part="practise"] .mount > button'); if (s) { if (!window.__practice || window.__practice.id !== m.key) s.click(); } else { if (first && k === 0) first.click(); if (k++ < 20) setTimeout(go, 50); } }; setTimeout(go, 0); });

  /* ---- in Practise: what is built so far, small, beside the heading, with the part the open skill builds; where the stage would only
     show the opening picture again, it stands there large (look.css, body.fun-prac) ---- */
  function big() { const f = D.getElementById('u-fig'), hook = window.LESSON?.steps.find(b => b.pic)?.pic, on = D.body.dataset.route === 'practise' && !!f && f.dataset.src === hook; D.body.classList.toggle('fun-prac', on); if (f) on ? f.setAttribute('aria-hidden', 'true') : f.removeAttribute('aria-hidden'); if (on) stage(...said(earned().length));
    const st = f && f.parentElement; if (on && box && st.firstElementChild !== box) st.prepend(box); else if (!on && box && box.nextElementSibling) box.parentElement.append(box); }   // the picture in sight stands first on the stage
  function builds() { const id = window.__practice && window.__practice.id, m = M.find(x => x.key === id), sec = D.querySelector('.u-part[data-part="practise"] section.part, section.part#practise'); if (!m || !sec) return;
    let p = sec.querySelector('.fun-now'); if (!p) { p = D.createElement('p'); p.className = 'fun-now'; const h = sec.querySelector('h2'); if (!h) return; h.after(p); }
    const on = has(m), all = earned().map(x => x.key).join(); p.classList.toggle('got', on); if (p.dataset.k !== m.key + all) { p.dataset.k = m.key + all; p.innerHTML = `<span class="fun-mini" aria-hidden="true">${picture({ next: m.key, small: true })}</span><span>${on ? '✓ ' : 'Builds the '}${m.part}${on ? ' built' : ''}</span>`; } }
  D.addEventListener('jet:item', builds);

  /* ---- a part is built: one short word. It takes no focus and covers no answer and no tab: it lies over the course bar; a tap or 6 seconds puts it away, and the home keeps it ---- */
  let live = null, off = 0;
  function toast(m) {
    if (!live) { live = D.createElement('div'); live.className = 'fun-toast'; live.setAttribute('role', 'status'); D.body.append(live); } clearTimeout(off);
    live.innerHTML = `<button type="button" tabindex="-1" style="--fun-c:var(${m.c})"><span class="fun-mini" aria-hidden="true">${picture({ fresh: m.key })}</span><span><strong>${every() ? words.done : `You built the ${m.part}!`}</strong><span class="fun-l">${m.can}</span></span></button>`;
    live.firstChild.onclick = () => { live.innerHTML = ''; }; off = setTimeout(() => { live.innerHTML = ''; }, 6000);
  }
  /* in the Watch the word waits: for the step that told the answer to end (told), else for the end of the Watch, or until the learner leaves it */
  let hold = 0;
  const tell = m => { clearInterval(hold); const busy = () => D.body.dataset.route === 'watch' && window.__lesson && !window.__lesson.ended() && !(cfg.told && cfg.told()); if (!busy()) return toast(m); hold = setInterval(() => { if (!busy()) { clearInterval(hold); toast(m); } }, 400); };

  function start() {
    const home = D.getElementById('u-home'); if (!home || !P() || !window.JetPics) return false;
    let before = new Set(earned().map(m => m.key)); dress(home);
    new MutationObserver(() => dress(home)).observe(home, { childList: true });
    const sf = D.getElementById('u-fig'); if (sf) new MutationObserver(big).observe(sf, { childList: true, attributes: true, attributeFilter: ['data-src'] }); new MutationObserver(big).observe(D.body, { attributes: true, attributeFilter: ['data-route'] });
    P().on(() => { const got = earned(), fresh = got.filter(m => !before.has(m.key)); before = new Set(got.map(m => m.key)); builds(); big(); if (fresh.length) tell(fresh[fresh.length - 1]); });
    return true;
  }
  JF.made = { unit: U, list: M, has, earned, picture, toast, after };
  if (!window.JET_UNIT) return JF.made;   // the lesson's source page has no home to stand on: missions belong to the built page
  if (!start()) { const w = new MutationObserver(() => { if (start()) w.disconnect(); }); w.observe(D.documentElement, { childList: true, subtree: true }); }
  return JF.made;
};
})();
