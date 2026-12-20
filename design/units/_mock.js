/* design/units/_mock.js: the content and parts every unit-page mockup shares (kit/DESIGN.md §13).
   build.mjs inlines it into each mockup. Mock only: the real unit page is built from the unit's own files.
   URL knobs (the board links to them):
     #watch | #practise | #do | #review   the route; no route is the unit home. Combine with &theme=dark.
     ?p=new | mid | done                  learner progress (default mid)
     ?w=loading | blocked | fallback | novoice | resume | rm    a Watch state (default: playing)
     ?fb=clean | help | miss | close | format | worked | mastered   a Practise feedback state
     ?storage=off                          the storage-off notice
     ?clean                                hides the mock label (screenshots) */
(function () {
  const q = new URLSearchParams(location.search);
  const P = q.get('p') || 'mid';
  const M = {
    q, P,
    W: q.get('w') || 'playing',
    FB: q.get('fb') || '',
    storageOff: q.get('storage') === 'off',
    route() { const r = (location.hash.slice(1).split(/[&,;]/)[0] || ''); return ['watch', 'practise', 'do', 'review'].includes(r) ? r : 'home'; },
    unit: { id: 'm1', module: 'Turbomachinery', moduleShort: 'Turbomachinery', concept: 'Euler equation and velocity triangles', title: 'One equation runs every fan',
      hook: 'At take-off, ESN 011’s fan pours megawatts into its bypass air. One equation, Euler’s, says where that power goes, what angles the blades need and how slow the fan may spin.' },
  };
  /* the four parts, in order; status by progress */
  const ST = {
    new: { review: 'todo', watch: 'todo', practise: 'todo', do: 'todo' },
    mid: { review: 'done', watch: 'done', practise: 'now', do: 'todo' },
    done: { review: 'done', watch: 'done', practise: 'done', do: 'done' },
  }[P] || {};
  M.parts = [
    { id: 'review', n: 1, t: 'Review', sub: { todo: '3 questions from f1 · 4 min', done: 'Done · 3 of 3' }, verb: 'Review what you know' },
    { id: 'watch', n: 2, t: 'Watch', sub: { todo: 'Derive Euler’s equation · 4 min', done: 'Watched' }, verb: 'Watch' },
    { id: 'practise', n: 3, t: 'Practise', sub: { todo: '6 skills · 30–40 min', now: '2 of 6 skills mastered', done: '6 of 6 mastered' }, verb: 'Practise' },
    { id: 'do', n: 4, t: 'Do', sub: { todo: 'Design the slowest fan that works · 5 min', done: 'Passed' }, verb: 'Do the design task' },
  ].map(p => Object.assign(p, { st: ST[p.id] || 'todo', s: p.sub[ST[p.id]] || p.sub.todo }));
  M.next = M.parts.find(p => p.st !== 'done') || null;
  M.mastered = P === 'done';
  /* the one primary action of the unit home, by state */
  M.primary = () => P === 'new' ? { href: '#review', label: 'Start the unit' }
    : M.mastered ? { href: '#', label: `Back to ${M.unit.moduleShort}`, back: true }
    : { href: '#' + M.next.id, label: `Continue: ${M.next.t}` };
  M.glyph = st => st === 'done' ? '✓' : st === 'now' ? '◐' : '';

  const moduleHref = '../../modules/05-turbomachinery/index.html#c=m1';
  M.moduleHref = moduleHref;

  /* the course bar on a unit page: Back to the owning concept, the title, theme (overflow on phone) */
  M.bar = (title) => `<header class="cbar" role="banner">
      <a class="ic desk" href="../../index.html" aria-label="Course hub">⌂</a>
      <a class="back" href="${moduleHref}" aria-label="Back to ${M.unit.moduleShort}: ${M.unit.concept}">‹ <span>${M.unit.moduleShort}</span></a>
      <span class="title">${title || M.unit.title}</span>
      <button class="ic desk" type="button" data-theme-toggle aria-label="Switch light or dark">◐</button>
      <button class="ic phone" type="button" aria-label="More: hub, theme" aria-haspopup="menu">⋯</button>
    </header>`;

  M.storageNotice = (cls = '') => M.storageOff ? `<div class="notice ${cls}" role="status"><p>Your progress can’t be saved in this browser, so it lasts until you close this page.</p><button class="x" type="button" aria-label="Dismiss" data-dismiss>×</button></div>` : '';

  /* a velocity triangle on the always-dark stage: quantity colours, every part labelled (DESIGN.md "Quantity colours") */
  M.pic = (opts = {}) => {
    const hi = opts.hi || 'swirl', rm = opts.rm;
    const glow = k => k === hi ? (rm ? 'stroke-dasharray="0" ' : '') : '';
    const hiRing = rm ? `<rect x="50" y="36" width="162" height="40" rx="8" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 5"/>` : `<rect x="50" y="36" width="162" height="40" rx="8" fill="var(--accent)" opacity=".16"/><rect x="50" y="36" width="162" height="40" rx="8" fill="none" stroke="var(--accent)" stroke-width="2"/>`;
    return `<svg class="pic" viewBox="0 0 400 240" role="img" aria-label="Velocity triangle at the fan tip: blade speed U along the row, axial speed Cx along the engine, the swirl Vθ₂ the rotor adds, and the relative speed W₂.">
      <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>
      <line x1="40" y1="196" x2="360" y2="196" stroke="var(--line)" stroke-width="1"/>
      <text x="40" y="226" fill="var(--ink-3)" font-size="14">blade row moves →</text>
      ${hi === 'swirl' ? hiRing : ''}
      <line x1="60" y1="196" x2="60" y2="70" stroke="var(--q-axial)" stroke-width="3" marker-end="url(#ah)"/>
      <text x="30" y="140" fill="var(--q-axial)" font-size="16" font-weight="600">Cx</text>
      <line x1="60" y1="64" x2="200" y2="64" stroke="var(--q-swirl)" stroke-width="3" stroke-dasharray="1 0" marker-end="url(#ah)" ${glow('swirl')}/>
      <text x="112" y="54" fill="var(--q-swirl)" font-size="16" font-weight="600">Vθ₂</text>
      <line x1="60" y1="196" x2="200" y2="66" stroke="var(--ink)" stroke-width="3" marker-end="url(#ah)"/>
      <text x="134" y="146" fill="var(--ink)" font-size="16" font-weight="600">V₂</text>
      <line x1="200" y1="64" x2="320" y2="64" stroke="var(--q-blade)" stroke-width="3" marker-end="url(#ah)"/>
            <text x="226" y="50" fill="var(--q-blade)" font-size="16" font-weight="600">U − Vθ₂</text>
      <line x1="60" y1="196" x2="320" y2="66" stroke="var(--q-rel)" stroke-width="3" marker-end="url(#ah)"/>
      <text x="236" y="150" fill="var(--q-rel)" font-size="16" font-weight="600">W₂</text>
    </svg>`;
  };

  /* a small diagram for the hangar card: an N1 gauge, drawn, never a photo we do not have */
  M.gauge = () => `<svg viewBox="0 0 200 130" width="100%" role="img" aria-label="Diagram of a flight-deck N1 gauge reading in percent."><path d="M30 110 A70 70 0 1 1 170 110" fill="none" stroke="var(--line)" stroke-width="10" stroke-linecap="round"/><path d="M30 110 A70 70 0 0 1 152 54" fill="none" stroke="var(--ink-2)" stroke-width="10" stroke-linecap="round"/><line x1="100" y1="96" x2="146" y2="60" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/><text x="100" y="124" text-anchor="middle" fill="var(--ink)" font-size="16" font-family="var(--f-mono)">N1 %</text></svg>`;

  M.hangar = (cls = '') => `<aside class="hangar ${cls}" aria-labelledby="hg">
      <div class="fig">${M.gauge()}</div>
      <div class="k"><span aria-hidden="true">⌂</span> In the hangar</div>
      <h3 id="hg">The fan’s speed on the flight deck</h3>
      <p>Pilots never see rpm. The gauge reads N1 as a percentage of a reference speed, so one number works on every engine of the type.</p>
      <p class="src">Diagram: course drawing. Source: the unit brief names one public source per card.</p>
    </aside>`;

  /* the Watch: what the stage shows and the one-line state above the controls */
  const caption = `<span>Euler’s equation says the work is the blade speed times the change in swirl.</span> <span class="on">So the more the rotor turns the air, the more work each kilogram takes in.</span>`;
  M.watchState = () => ({
    playing: { play: '❚❚ Pause', note: '' },
    loading: { play: 'Loading the voice…', disabled: true, note: '', loading: true },
    blocked: { play: '▶ Play', note: 'Your browser paused the voice until you press Play.' },
    fallback: { play: '❚❚ Pause', note: 'The recorded voice didn’t load, so your browser’s voice is reading instead.', retry: 'Try the recording again' },
    novoice: { play: '▶ Next line', note: 'This browser has no voice, so the captions carry the lesson.', forceCc: true },
    resume: { play: '▶ Resume', note: '', resume: true },
    rm: { play: '❚❚ Pause', note: '', rm: true },
  })[M.W] || {};
  M.caption = () => M.watchState().loading ? '<span>The first picture is ready. The voice is still loading.</span>' : caption;
  M.watchNotice = (cls = '') => { const s = M.watchState(); return s.note ? `<div class="notice ${cls}" role="status"><p>${s.note}${s.retry ? ` <button class="link" type="button">${s.retry}</button>` : ''}</p><button class="x" type="button" aria-label="Dismiss" data-dismiss>×</button></div>` : ''; };
  M.resumeCard = (cls = '') => M.watchState().resume ? `<div class="resume ${cls}" role="group" aria-label="Resume the Watch"><p><strong>Pick up where you left off?</strong><br>Step 9 of 24 · The swirl</p><div class="row"><button class="btn primary" type="button">Resume</button><button class="btn" type="button">Start over</button></div></div>` : '';
  M.controls = (cls = '') => {
    const s = M.watchState();
    return `<div class="wctl ${cls}">
      <button class="btn" type="button" aria-label="Previous step">‹</button>
      <button class="btn primary" type="button" ${s.disabled ? 'disabled' : ''}>${s.play}</button>
      <button class="btn" type="button" aria-label="Next step">›</button>
      <span class="sp"></span>
      <span class="count" aria-label="Step 9 of 24">9 / 24</span>
    </div>
    <div class="wctl ${cls}">
      <label class="seg"><span class="vh">Speed</span><select aria-label="Speed"><option>0.85×</option><option selected>1× speed</option><option>1.2×</option></select></label>
      <button class="toggle" type="button" aria-pressed="${s.forceCc ? 'true' : 'true'}" ${s.forceCc ? 'aria-disabled="true" title="With no voice, the captions are the narration"' : ''}>Captions</button>
      <button class="btn quiet" type="button">Transcript</button>
    </div>`;
  };
  M.track = () => `<div class="track" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i class="${i < 8 ? 'd' : i === 8 ? 'c' : ''}"></i>`).join('')}</div>`;

  /* Practise: one problem and its feedback state */
  const FB = {
    clean: { g: '✓', cls: '', html: '<p><strong>Right on the first try.</strong> 2 of 3 clean answers on your own.</p>', go: 'Next problem' },
    help: { g: '✓', cls: '', html: '<p><strong>Right, with a hint.</strong> It doesn’t count toward the three clean answers. The next one might.</p>', go: 'Next problem' },
    miss: { g: '✗', cls: 'miss', html: '<p><strong>Not yet.</strong> That is U times the final swirl. Euler uses the <em>change</em> in swirl. Try again.</p>', invalid: true },
    close: { g: '≈', cls: 'note', html: '<p><strong>Close: check your rounding.</strong> Give it to 3 significant figures. Not counted as wrong.</p>' },
    format: { g: '( )', cls: 'note', html: '<p><strong>Brackets are missing: put U − Vθ₁ in brackets.</strong> The rest is right. Not counted as wrong.</p>' },
    worked: { g: '✗', cls: 'miss', html: '<p><strong>Not yet.</strong> Second miss: the worked solution is below. Read it, then try a fresh one.</p>', invalid: true, worked: true, go: 'Try a fresh one' },
    mastered: { g: '✓', cls: '', html: '<p><strong>Skill mastered.</strong> Three clean answers on your own, with every type done once. It comes back for review tomorrow.</p>', go: 'Next skill: Work to pressure ratio', next: true },
  };
  M.fbState = () => FB[M.FB] || null;
  M.problem = () => {
    const f = M.fbState();
    return `<div class="pbox">
      <div class="phead"><span class="chip progress"><span class="g" aria-hidden="true">◐</span>Skill 1 of 6</span><strong>Work from Euler’s equation</strong><span class="stg">On your own · <span class="dots" role="img" aria-label="${M.FB === 'mastered' ? 3 : M.FB === 'clean' ? 2 : 1} of 3 clean answers">${M.FB === 'mastered' ? '●●●' : M.FB === 'clean' ? '●●○' : '●○○'}</span></span></div>
      <p class="prob">A fan blade section moves at U = 350 m/s. The air arrives with Vθ₁ = 50 m/s of swirl and leaves the rotor with Vθ₂ = 170 m/s. How much work does each kilogram of air take in?</p>
      <div class="ans"><label class="field" ${f && f.invalid ? 'aria-invalid="true"' : ''}><span class="vh">Work per kilogram</span>Δh₀ = <input inputmode="decimal" value="${f ? (f.invalid ? '59500' : M.FB === 'close' ? '42010' : '42000') : ''}" aria-describedby="fbx"><span class="u">J/kg</span></label>${f && f.go ? '' : '<button class="btn primary" type="button">Check</button>'}</div>
      ${f ? `<div class="fb ${f.cls}" id="fbx" role="status"><span class="g" aria-hidden="true">${f.g}</span>${f.html}${f.go ? `<div class="acts"><button class="btn primary" type="button">${f.go}</button>${f.next ? '<a class="btn" href="#do">Skip to the design task</a>' : ''}</div>` : ''}</div>` : ''}
      ${f && f.worked ? `<div class="worked"><h4>Worked solution</h4><ol><li>Euler: Δh₀ = U (Vθ₂ − Vθ₁)</li><li>The change in swirl: 170 − 50 = 120 m/s</li><li>Δh₀ = 350 × 120 = <span class="mono">42,000 J/kg</span></li></ol></div>` : ''}
      ${f && (f.go || f.worked) ? '' : '<div class="tools"><button class="btn quiet" type="button">Hint</button><button class="btn quiet" type="button" aria-expanded="false">✎ Scratch pad</button><button class="btn quiet" type="button" aria-expanded="false">Calculator</button></div>'}
    </div>`;
  };

  /* Do: predict, then test on the live model */
  M.doTask = () => `<div class="pbox">
      <p class="prob"><strong>What is the lowest fan speed at which the tip still passes de Haller’s rule (W₂/W₁ ≥ 0.72)?</strong> Predict first, then test it on the live model of ESN 011’s fan tip.</p>
      <div class="ans"><label class="field"><span class="vh">Your prediction</span>Prediction <input inputmode="numeric" value="2600"><span class="u">rpm</span></label></div>
      <label class="slide"><span>Fan speed <span class="mono">2,640 rpm</span></span><input type="range" min="1800" max="3200" step="10" value="2640" aria-valuetext="2,640 rpm"></label>
      <dl class="rows"><div><dt>de Haller W₂/W₁</dt><dd class="mono">0.7241 · ✓ passes</dd></div><div><dt>Turning β₁ − β₂</dt><dd class="mono">14.2°</dd></div><div><dt>Relative tip Mach</dt><dd class="mono">1.21 · supersonic</dd></div></dl>
      <div class="ans"><button class="btn primary" type="button">This is my answer</button></div>
      <p class="mut">Mock values. The real task computes them from the unit’s calc and JetRef.</p>
    </div>`;

  /* Review: check what you already know, before the Watch */
  M.review = () => `<div class="pbox">
      <div class="phead"><span class="chip progress"><span class="g" aria-hidden="true">◐</span>Question 2 of 3</span><span class="stg">From f1 · Blade tip speed</span></div>
      <p class="prob">A fan 2 m across turns at 3,000 rpm. Roughly how fast is its tip moving?</p>
      <div class="choices" role="group" aria-label="Choices">
        <button class="btn choice" type="button">about 31 m/s</button>
        <button class="btn choice" type="button">about 314 m/s</button>
        <button class="btn choice" type="button">about 628 m/s</button>
      </div>
      <p class="mut">Miss one and you get a link to the f1 lesson that teaches it. Nothing here counts against you.</p>
    </div>`;

  /* the end screen: unit mastered */
  M.endScreen = (cls = '') => `<section class="endsc ${cls}" aria-labelledby="endh">
      <div class="seal" aria-hidden="true">✓</div>
      <h2 id="endh">Unit mastered</h2>
      <p>All 6 skills and the design task. Each skill comes back for review after 1, 3, 10, 30 and 60 days. <strong>Next review: tomorrow, 6 skills.</strong></p>
      <p class="mut">Your results: 41 answers, 38 right in the end. Outside the worked examples, 27 of 31 clean (87 %).</p>
      <div class="acts"><a class="btn primary" href="${moduleHref}">Back to ${M.unit.moduleShort}</a><a class="btn" href="#practise">Exam depth (optional)</a></div>
    </section>`;

  M.outcomes = () => `<details class="dis"><summary>What you’ll be able to do</summary><div class="in"><ol><li>Find the work a rotor puts into each kilogram of air, with Euler’s equation.</li><li>Draw and solve the velocity triangles at a blade section.</li><li>Turn work per kilogram into a stage pressure ratio.</li><li>Check a rotor against de Haller’s limit.</li><li>Find the axial speed by continuity.</li><li>Rearrange and derive the unit’s equations.</li></ol></div></details>
    <details class="dis"><summary>Where this is in the textbooks</summary><div class="in">Dixon &amp; Hall ch. 1, 5 · Saravanamuttoo ch. 5</div></details>
    <details class="dis"><summary>Symbols and words</summary><div class="in">U blade speed · Cx axial speed · Vθ swirl · W relative speed · Δh₀ work per kilogram</div></details>`;

  /* wiring shared by every variant */
  M.wire = (render) => {
    const go = () => { render(M.route()); document.querySelectorAll('[data-theme-toggle]').forEach(b => b.onclick = () => window.JetTheme && JetTheme.toggle());
      document.querySelectorAll('[data-dismiss]').forEach(b => b.onclick = () => b.closest('.notice').remove());
      if (!q.has('clean')) { const t = document.createElement('div'); t.className = 'mocktag'; t.textContent = `mock · ${M.route()} · p=${P}${M.W !== 'playing' ? ' · w=' + M.W : ''}${M.FB ? ' · fb=' + M.FB : ''}`; document.body.appendChild(t); }
      if (window.JetTheme && JetTheme.reducedMotion()) document.documentElement.classList.add('rm');
    };
    addEventListener('hashchange', () => { go(); const h = document.querySelector('[data-route-heading]'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } scrollTo(0, 0); });
    go();
  };
  window.Mock = M;
})();
