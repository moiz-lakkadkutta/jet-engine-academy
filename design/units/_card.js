/* design/units/_card.js: the frame both concept-card mockups share (kit/DESIGN.md §13 "Module concept card").
   A card variant defines window.Card(state) → HTML for one concept; this file draws the module sheet around it
   and the gallery of every state. States come from kit/course: none (no unit), new, progress, mastered, due. */
(function () {
  const STATES = [
    { k: 'new', chip: ['', 'Not started'], btn: 'Start unit', primary: true, parts: [0, 0, 0, 0], meta: 'About 50 min · your progress saves' },
    { k: 'progress', chip: ['◐', 'In progress'], btn: 'Continue unit', primary: true, parts: [2, 2, 1, 0], meta: 'Practise next · 2 of 6 skills mastered' },
    { k: 'due', chip: ['↻', 'Review due · 3 skills'], btn: 'Review unit', primary: true, parts: [2, 2, 2, 2], meta: 'Mastered 12 Dec · 3 skills due today' },
    { k: 'mastered', chip: ['✓', 'Mastered'], btn: 'Review unit', primary: false, parts: [2, 2, 2, 2], meta: 'Next review: in 10 days' },
    { k: 'none', none: true },
  ];
  const C = {
    STATES,
    concept: { id: 'm1', name: 'Euler equation and velocity triangles', step: 'The rotor adds swirl to the air. Euler’s equation turns that swirl into work: Δh₀ = U ΔVθ. The blade speed times the change in swirl is the energy each kilogram takes in.' },
    none: { id: 'm2', name: 'Stage loading and flow coefficient', step: 'Divide Euler’s equation by U² and it becomes loading: the change in swirl, measured in blade speeds. With the flow coefficient, every angle in the stage follows.' },
    unit: { id: 'm1', title: 'One equation runs every fan', href: '../../modules/05-turbomachinery/units/m1.html' },
    chip: s => `<span class="chip ${s.k === 'new' ? '' : s.k}"><span class="g" aria-hidden="true">${s.chip[0] || '○'}</span>${s.chip[1]}</span>`,
  };
  /* the module's own sheet, Go-deeper beat, with the card in it (DESIGN.md §4 amended) */
  C.inContext = (s) => `<div class="ctx">
      <div class="ctxstage" aria-hidden="true"><svg viewBox="0 0 300 180" width="100%"><g fill="none" stroke="var(--ink-3)" stroke-width="2">${Array.from({ length: 9 }, (_, i) => `<path d="M${40 + i * 26} 40 q14 50 0 100"/>`).join('')}</g><text x="20" y="170" fill="var(--ink-3)" font-size="14">Module 05 stage</text></svg></div>
      <section class="msheet" aria-label="Lesson step">
        <p class="beat">Go deeper · 4 of 4</p>
        <h2>${C.concept.name}</h2>
        <p class="sum">${C.concept.step}</p>
        ${window.Card(s, C.concept)}
        <a class="btn ${s.primary ? '' : 'primary'}" href="#">Open in the Workbench</a>
      </section></div>`;
  C.gallery = () => STATES.map(s => `<figure class="cell"><figcaption>${s.none ? 'No unit yet' : s.chip[1].replace(/ ·.*/, '')}</figcaption>
      <div class="msheet small">${s.none ? `<p class="beat">Go deeper · 4 of 4</p><h2>${C.none.name}</h2><p class="sum">${C.none.step}</p>` : `<h2>${C.concept.name}</h2><p class="sum">${C.concept.step}</p>`}${s.none ? '' : window.Card(s, C.concept)}</div></figure>`).join('');
  C.wire = () => {
    const q = new URLSearchParams(location.search), st = STATES.find(s => s.k === (q.get('s') || 'progress'));
    document.getElementById('app').innerHTML = `<header class="cbar"><a class="ic desk" href="#" aria-label="Course hub">⌂</a><span class="title">Turbomachinery · concept card</span><button class="ic" data-theme-toggle aria-label="Switch light or dark">◐</button></header>
      <main class="wrap"><h1 class="vh">Concept card mockup</h1><section aria-label="In context">${C.inContext(st)}</section><h2 class="gh">Every state</h2><div class="gal">${C.gallery()}</div></main>`;
    document.querySelectorAll('[data-theme-toggle]').forEach(b => b.onclick = () => window.JetTheme && JetTheme.toggle());
  };
  window.CardFrame = C;
})();
