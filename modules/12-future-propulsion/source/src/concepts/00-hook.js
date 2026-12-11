/* ================================================================
   The hook (spec §1.3): three beats on Scene A, plus a "home" step
   for returning learners. Registered as a special, not a concept.
   ================================================================ */
(function () {
  const P = window.PHYS, UI = M12.ui;
  const $ = (s, r) => (r || document).querySelector(s);
  const pct = v => Math.round(v * 100);
  const eraLine = b => b >= 28 ? 'Open fan <span>flight test planned by 2030</span>'
    : b >= 15 ? 'Ultra-high bypass <span>ground-tested 2023</span>'
    : b >= 12.5 ? 'Geared fan <span>flying since 2016</span>'
    : 'Today’s turbofan <span>direct drive</span>';

  /* the fan-size slider + three readouts, shared by beats 1 and 2 */
  function fanControls(ctx, host, onMove, onUp) {
    const m = ctx.mem; if (m.bpr == null) m.bpr = 11;
    const era = document.createElement('p'); era.className = 'era'; era.setAttribute('aria-live', 'polite');
    const ro = UI.readouts([
      { id: 'vj', label: 'Jet speed', unit: 'm/s' },
      { id: 'w', label: 'Wasted in the wake', unit: '%', fmt: v => String(Math.round(v)) },
      { id: 'f', label: 'Fuel', unit: '', fmt: v => String(Math.round(v)), hl: true }
    ], { row: true });
    const sl = UI.slider({
      name: 'Fan size', min: 11, max: 60, step: 0.1, value: m.bpr, big: true, pulse: !m.touched,
      fmt: v => P.propulsor(v).D.toFixed(1) + ' m',
      valueText: v => `Fan ${P.propulsor(v).D.toFixed(1)} metres across, bypass ratio ${Math.round(v)}`,
      ticks: [{ v: 11, label: 'today' }, { v: 60, label: m.reached ? 'open fan' : '' }],
      onInput: v => { m.touched = true; set(v); onMove && onMove(v); },
      onCommit: v => onUp && onUp(v)
    });
    function set(v, quiet) {
      m.bpr = v; const r = P.propulsor(v);
      ro.set('vj', r.Vj, quiet && { nodelta: true }); ro.set('w', r.wasted * 100, quiet && { nodelta: true }); ro.set('f', r.fuel, quiet && { nodelta: true });
      era.innerHTML = eraLine(v);
      if (v >= 59.5 && !m.reached) { m.reached = true; const t = sl.el.querySelector('.tk.r'); if (t) t.textContent = 'open fan'; }
      M12.stage.set({ bpr: v });
    }
    host.append(sl.el, era, ro.el);
    set(m.bpr, true);
    return { sl, ro, set };
  }

  const hook = {
    scene: 'A', pose: 'hero',
    state: { bpr: 11, gearOpen: false, ic: 0, recup: 0, heat: false, flow: true, cut: true, showScale: false, trace: false, swirl: false, nacGlass: false, sweep: true, pitch: 0, rpmScale: 1, gearHot: false },
    enter(ctx) { ctx.mem.bpr = 11; },
    steps: [
      { id: 'drag', eyebrow: 'Future propulsion', h1: 'Make the fan bigger.',
        body: 'This is today’s engine. Drag the handle and watch what happens to the air coming out of the back.',
        state: ctx => ({ bpr: ctx.mem.bpr || 11 }), pose: 'hero',
        mount(ctx, host) {
          const m = ctx.mem; let idle = null, auto = null;
          const c = fanControls(ctx, host, v => { clearTimeout(idle); if (auto) { auto(); auto = null; } if (v >= 45) m.past = true; }, () => { if (m.past) ctx.after(700, () => ctx.nextStep()); });
          /* nobody touched it for 12 s: play the morph for them, then say the idea */
          idle = ctx.after(12000, () => {
            if (m.touched) return;
            if (M12.state().rm) return ctx.nextStep();
            const from = m.bpr, t0 = performance.now();
            auto = M12.frame(() => { const k = Math.min(1, (performance.now() - t0) / 4200), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; const v = from + (48 - from) * e; c.sl.set(v, true); c.set(v); if (k >= 1) { auto(); auto = null; ctx.after(900, () => ctx.nextStep()); } return true; });
            ctx.onLeave(() => auto && auto());
          });
        },
        nav(ctx) { const d = document.createElement('div'); d.className = 'hooknav'; d.innerHTML = `<button type="button" class="btn-t" data-a="skip">Skip intro</button>`; d.querySelector('button').onclick = () => { M12.hook.end(); M12.go('n1'); }; return d; }
      },
      { id: 'idea', eyebrow: 'The whole trick', h1: 'Move more air, more gently.',
        like: 'Think of rowing. A big oar pulled slowly beats a spoon splashed fast. Same push, far less wasted splash.',
        body: 'The air an engine throws backwards carries away energy. Throw twice as much air half as hard and you get the same push for about half the waste. That is the whole trick, and it is worth about 15% of the fuel.',
        state: ctx => ({ bpr: ctx.mem.bpr || 48 }),
        mount(ctx, host) { const w = document.createElement('div'); w.className = 'mutedctl'; host.appendChild(w); fanControls(ctx, w); },
        nav(ctx) { const d = document.createElement('div'); d.className = 'hooknav'; d.innerHTML = `<button type="button" class="btn-p pulse" data-a="n"><span>So are we done?</span>${M12.ico('chev')}</button>`; d.querySelector('button').onclick = () => ctx.nextStep(); return d; }
      },
      { id: 'twist', eyebrow: 'The twist', h1: 'Not even close.', pose: 'far',
        body: 'A flight from London to New York burns about 130 kg of fuel for your seat and leaves about 400 kg of CO<sub>2</sub> behind. The best fan on Earth trims that to about 340 kg. Meanwhile the world is on course to fly about twice as much by 2050. <span class="mono">0.85 × 2 = 1.7</span>. The total goes up.',
        mount(ctx, host) {
          const b = UI.budget([
            { label: 'Today', v: 100, color: 'var(--w-ker)' },
            { label: 'Best fan', v: 85, color: 'var(--w-air)' },
            { label: '× 2 flights', v: 170, color: 'var(--w-hot)' }
          ], { max: 170, zero: 'Net zero by 2050 sits here, at 0' });
          host.appendChild(b.el); ctx.after(250, () => b.play(650));
          const p = document.createElement('p'); p.className = 'body'; p.textContent = 'So engineers are pulling three levers at once.'; host.appendChild(p);
          const lv = document.createElement('div'); lv.className = 'levers';
          [['less', 'Burn less', 'less', 'Waste less of each kilogram'], ['else', 'Burn something else', 'swap', 'Same engine, new fuel'], ['none', 'Don’t burn', 'bolt', 'Thrust from electrons']].forEach(([k, t, i, sm]) => {
            const x = document.createElement('button'); x.type = 'button'; x.innerHTML = `${M12.ico(i)}<span>${t}</span><small>${sm}</small>`;
            x.onclick = () => { M12.hook.end(); M12.openPage({ page: 'contents', lever: k }); };
            lv.appendChild(x);
          });
          host.appendChild(lv);
        },
        nav(ctx) {
          const d = document.createElement('div'); d.className = 'hooknav';
          d.innerHTML = `<button type="button" class="btn-p" data-a="n1"><span>Start here: the target</span>${M12.ico('chev')}</button><button type="button" class="btn-t" data-a="all">See all 13 ideas</button>`;
          d.querySelector('[data-a=n1]').onclick = () => { M12.hook.end(); M12.go('n1'); };
          d.querySelector('[data-a=all]').onclick = () => { M12.hook.end(); M12.openPage({ page: 'contents' }); };
          return d;
        }
      },
      { id: 'home', eyebrow: 'Future propulsion', h1: 'Welcome back.', pose: 'hero',
        state: { bpr: 30 },
        mount(ctx, host) {
          const n = M12.progress.count(), pos = M12.progress.pos, meta = pos && M12.byId(pos.c);
          const p = document.createElement('p'); p.className = 'body';
          p.innerHTML = `${n ? `You have learned <b>${n} of 13</b> ideas.` : 'Nothing marked as learned yet.'} ${meta ? `You were on <b>${meta.title}</b>.` : ''} The engine behind this caption is live: drag it to look around.`;
          host.appendChild(p);
        },
        nav(ctx) {
          const pos = M12.progress.pos, meta = pos && M12.byId(pos.c);
          const d = document.createElement('div'); d.className = 'hooknav';
          d.innerHTML = `<button type="button" class="btn-p" data-a="go"><span>${meta ? 'Continue: ' + meta.title.replace(/&/g, '&amp;') : 'Start here: the target'}</span>${M12.ico('chev')}</button><button type="button" class="btn-t" data-a="all">All 13 ideas</button><button type="button" class="btn-t" data-a="re">Replay intro</button>`;
          d.querySelector('[data-a=go]').onclick = () => { M12.hook.end(); if (meta) M12.go(pos.c, pos.b || 0); else M12.go('n1'); };
          d.querySelector('[data-a=all]').onclick = () => { M12.hook.end(); M12.openPage({ page: 'contents' }); };
          d.querySelector('[data-a=re]').onclick = () => M12.hook.start(0);
          return d;
        }
      }
    ]
  };
  M12.special('hook', hook);
})();
