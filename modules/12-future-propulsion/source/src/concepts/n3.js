/* ================================================================
   n3 · Open rotor & open fan (spec §7 n3) · Scene A, pose open
   ================================================================ */
(function () {
  const P = window.PHYS, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, clamp = M12.clamp;
  const sec = M12.sec, sbs = t => `<p class="sbody">${t}</p>`, sb = t => h(sbs(t));
  /* fan diameter -> the bypass ratio that Scene A draws at that size (inverse of the morph table) */
  const TAB = P.BPR_TAB;
  function bprForD(D) {
    if (D <= TAB[0][2]) return TAB[0][0];
    for (let i = 1; i < TAB.length; i++) if (D <= TAB[i][2]) { const a = TAB[i - 1], b = TAB[i], k = (D - a[2]) / (b[2] - a[2]); return a[0] + k * (b[0] - a[0]); }
    return TAB[TAB.length - 1][0];
  }
  /* open-fan look at any diameter: keep the stage in its open-fan state (bpr >= 30) and scale by D */
  const stageD = D => Math.max(30.5, bprForD(D));
  const qAt = M => P.C.q0 * Math.pow(M / P.C.M0, 2);
  const loud = (Mt, B, swept) => P.toneNoise(Mt, B) - (swept ? 3 : 0);
  const loudTxt = v => v < -2 ? 'quiet' : v < 2 ? 'moderate' : v < 6 ? 'loud' : 'very loud';

  function tipInstr(ctx, host) {
    const m = ctx.mem; m.rpm = m.rpm || 1000; if (m.swept == null) m.swept = false;
    const ro = UI.readouts([
      { id: 'u', label: 'Tip speed round', unit: 'm/s' },
      { id: 'mt', label: 'Tip Mach number through the air', dec: 2, hl: true }
    ]);
    const mb = UI.minibars([{ id: 'l', label: 'Relative loudness (illustrative)', color: 'var(--w-hot)' }]);
    host.append(ro.el, mb.el);
    m.tipUpd = () => { const t = P.tipMach(4.0, m.rpm); ro.set('u', t.U); ro.set('mt', t.Mtip); const l = loud(t.Mtip, 12, m.swept); mb.set('l', (l + 6) / 18, loudTxt(l)); };
    m.tipUpd();
  }

  M12.concept('n3', {
    scene: 'A', pose: 'open',
    wait: true, refs: 4,
    nudge: 'The fan is nearly perfect now. So where else is energy leaking? Look inside the core.',
    parts: {
      hook: {
        h1: 'What if the engine had no walls?',
        like: 'A desk fan in a cage moves a little air. A ceiling fan with no cage moves the whole room, slowly, on less power.',
        body: 'The last lesson ended with a wall: make the fan bigger and its casing eats the gain. So engineers are testing the obvious, slightly mad answer. Remove the casing.',
        state: { bpr: 20, showScale: true, swirl: false, trace: false, pitch: 0, sweep: true, rpmScale: 1, gearOpen: false, blades: 12 }, pose: 'hero', labels: ['person', 'fan'],
        instr(ctx, host) { const ro = UI.readouts([{ id: 'b', label: 'Bypass ratio (today’s best: about 12 : 1)', unit: ': 1', hl: true }]); host.appendChild(ro.el); ctx.mem.hro = ro; ro.set('b', 20, { nodelta: true }); },
        enter(ctx) {
          const go = () => { M12.stage.set({ bpr: 60 }); ctx.mem.hro && ctx.mem.hro.set('b', 60); };
          if (M12.state().rm) return go();
          ctx.after(800, () => { const off = M12.tween(2600, k => { const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; const b = 20 + 40 * e; M12.stage.set({ bpr: b }); ctx.mem.hro && ctx.mem.hro.set('b', b, { nodelta: true }); }); ctx.onLeave(off); });
        }
      },
      intuition: {
        steps: [
          { h1: 'Bigger disc, gentler push, same thrust.',
            body: 'With no casing to carry, the fan can sweep four times the area. It only needs to nudge the air: speed it up by about 9% instead of 45%. Almost nothing is left behind in the wake.',
            state: ctx => ({ bpr: stageD(ctx.mem.D || 4), showScale: false, trace: false, sweep: true, rpmScale: 1, blades: 12 }), pose: 'open', labels: ['fan', 'wake'],
            instr(ctx, host) {
              const ro = UI.readouts([{ id: 's', label: 'Air sped up by', unit: '%', hl: true }, { id: 'e', label: 'Ideal efficiency', unit: '%', dec: 1 }, { id: 'c', label: 'Thrust loading', dec: 2 }]);
              host.appendChild(ro.el); ctx.mem.fro = ro;
              const f = P.froude(ctx.mem.D || 4); ro.set('s', f.speedup * 100); ro.set('e', f.eta * 100); ro.set('c', f.CT);
            },
            mount(ctx, host) {
              const m = ctx.mem; m.D = m.D || 4;
              const sl = UI.slider({ name: 'Fan diameter', min: 2, max: 4.5, step: .01, value: m.D, big: true, fmt: v => v.toFixed(2) + ' m', ticks: [{ v: 2, label: 'today’s casing' }, { v: 4, label: 'open fan', snap: true }],
                onInput: v => { m.D = v; M12.stage.set({ bpr: stageD(v) }); const f = P.froude(v); m.fro.setAll({ s: f.speedup * 100, e: f.eta * 100, c: f.CT }); } });
              host.appendChild(sl.el);
              host.appendChild(h('<p class="fb keep"><svg class="ico" viewBox="0 0 24 24" data-i="info"></svg><span>Same 20.8 kN of thrust at every size. Only the area changes. About 4 m is the size of today’s open-fan demonstrator (CFM RISE class).</span></p>')); M12.paint && M12.paint(host);
            },
            next: 'Next: the catch' },
          { h1: 'So why isn’t everything a propeller?',
            body: 'Because of the tips. A blade tip moves forward with the aircraft and round with the fan at the same time. Add those two speeds together and the tip of a big fan at jet cruise speed is supersonic. Supersonic tips make shock waves: lost energy, and a sound like a circular saw.',
            state: ctx => ({ bpr: 62, blades: 12, trace: !!ctx.mem.trace, sweep: !!ctx.mem.swept, rpmScale: (ctx.mem.rpm || 1000) / P.propulsor(62).rpm }), pose: 'side', labels: ['fan'],
            instr: tipInstr,
            mount(ctx, host) {
              const m = ctx.mem; m.rpm = m.rpm || 1000; if (m.swept == null) m.swept = false;
              const sl = UI.slider({ name: 'Fan speed', min: 700, max: 1400, step: 10, value: m.rpm, big: true, fmt: v => fmtInt(v) + ' rpm',
                onInput: v => { m.rpm = v; M12.stage.set({ rpmScale: v / P.propulsor(62).rpm }); m.tipUpd && m.tipUpd(); } });
              const row = el('div', { cls: 'tgrow' });
              const t1 = UI.toggle({ label: 'Trace one tip', value: !!m.trace, onChange: v => { m.trace = v; M12.stage.set({ trace: v }); ctx.markTry('n3-trace'); } });
              const fb = UI.feedback('info');
              const t2 = UI.toggle({ label: 'Sweep the blades', value: m.swept, onChange: v => { m.swept = v; M12.stage.set({ sweep: v }); m.tipUpd && m.tipUpd(); fb.set(v ? 'Sweeping the blade back fools the air, just as a swept wing does. One step quieter.' : 'Straight blades: the tip meets its shock waves head on.', v); } });
              row.append(t1.el, t2.el);
              host.append(sl.el, row, fb.el);
              fb.set('Turn on <b>Trace one tip</b>: the steepness of the spiral is the two speeds adding.');
              const w = UI.wait({ q: 'The most efficient engine is the one that struggles most to be quiet.', p: 'A turbofan’s casing is also a silencer: its inner wall is lined with sound-absorbing honeycomb. Take the casing off and there is nowhere to put a liner. Every decibel has to be designed out at the source: blade count, sweep, spacing between the rows, tip speed. CFM reports its wind-tunnel acoustics are ahead of target; flight tests later this decade will be the proof.' });
              host.appendChild(w.el);
            } }
        ]
      },
      engine: {
        h1: 'The trick is the row that doesn’t move.',
        body: 'A spinning fan leaves the air spinning too, and spin is not thrust. Older “open rotor” designs of the 1980s used a second fan turning the other way to straighten the flow. It worked, and it was loud. Today’s open fan uses one spinning row and one row of fixed vanes behind it. The vanes take the twist out of the air and turn it into extra push, with half the moving parts.',
        state: { bpr: 60, swirl: true, trace: false, sweep: true, rpmScale: 1, showScale: false, pitch: 0, blades: 12 }, pose: 'open', labels: ['fan', 'vanes', 'wing'],
        instr(ctx, host) { host.appendChild(UI.status('rise', 'Status').el); },
        mount(ctx, host) {
          const m = ctx.mem;
          const fb = UI.feedback('info');
          const tg = UI.toggle({ label: 'Show swirl', value: true, onChange: v => M12.stage.set({ swirl: v }) });
          const ptxt = v => v <= -12 ? 'Flat to reverse: braking after landing. No thrust reverser needed.' : v < 6 ? 'Fine pitch: take-off, lots of grip on slow air.' : 'Coarse pitch: cruise, a big bite of fast air.';
          const sl = UI.slider({ name: 'Pitch', min: -20, max: 20, step: 1, value: m.pitch || 0, fmt: v => (v > 0 ? '+' : '') + v + '°', ticks: [{ v: -20, label: 'reverse' }, { v: 0, label: 'take-off', snap: true }, { v: 20, label: 'cruise' }],
            onInput: v => { m.pitch = v; M12.stage.set({ pitch: v }); fb.set(ptxt(v)); } });
          host.append(tg.el, sl.el, fb.el); fb.set('Orange streaks are air still spinning. Watch them straighten as they pass the fixed vanes.');
        }
      },
      maths: {
        title: 'A disc, a tip and a twist',
        sheet(ctx, body) {
          sec(body, 'Step 1 · The disc', UI.eq({ words: 'treat the fan as a thin disc that adds pressure. Thrust loading compares the thrust with what the oncoming air could give that disc area.', eq: '<span class="sym" data-k="ct">C<sub>T</sub></span> = <span class="frac"><span>F</span><span>½ · <span class="sym" data-k="rho">ρ</span> · V<sub>0</sub>² · <span class="sym" data-k="A">A</span></span></span>',
            keys: { ct: 'thrust loading: how hard the disc works for its size', rho: 'air density at cruise, about 0.38 kg/m³', A: 'disc area swept by the blades, m² (minus the hub)' } }).el);
          sec(body, 'Step 2 · Ideal (Froude) efficiency', UI.eq({ eq: '<span class="sym" data-k="ei">η<sub>i</sub></span> = <span class="frac"><span>2</span><span>1 + <span class="sqrt">1 + C<sub>T</sub></span></span></span>', keys: { ei: 'the best any disc could do at this loading' }, so: 'small loading, high efficiency. At a fixed thrust the only way to lower the loading is more area.' }).el);
          sec(body, 'Worked example · F = 20.8 kN, cruise q = 10,150 Pa', UI.worked({ steps: [
            ['D = 2.0 m?', '<span class="m">A = 2.86 m², C<sub>T</sub> = 0.717, η<sub>i</sub> = 0.866</span>'],
            ['D = 4.0 m?', '<span class="m">A = 11.4 m², C<sub>T</sub> = 0.179, η<sub>i</sub> = 0.959</span>'],
            ['What is it worth?', '<span class="m">0.959/0.866</span>: about 10% less fuel from the disc alone.']], answer: 'Four times the area, a quarter of the loading, ten per cent less fuel.' }).el);
          sec(body, 'Step 3 · The tip', UI.eq({ eq: 'M<sub>tip</sub> = <span class="sqrt">M<sub>0</sub>² + (U<sub>tip</sub>/a)²</span>, &nbsp; U<sub>tip</sub> = π·D·N/60', so: 'D = 4.0 m at 1,000 rpm: U<sub>tip</sub> = 209 m/s, U<sub>tip</sub>/a = 0.706, M<sub>tip</sub> = √(0.78² + 0.706²) = <b>1.05</b>. Even a slow open fan has supersonic tips at Mach 0.78; hence thin, swept blades, and hence most of the acoustics work.' }).el);
          const s4 = el('div');
          sec(s4, 'Step 4 · Swirl', sb('A single rotor loses the swirl energy, roughly (swirl speed ÷ axial speed)² of the energy it adds. The fixed vanes recover most of it. This is why the row that does not move matters.'));
          body.appendChild(s4);
        }
      },
      try: {
        h1: 'Design an open fan that fits and passes.',
        body: 'Three lights must turn on. The fourth is a fact you cannot design away.', level: 2,
        state: ctx => ({ bpr: stageD(ctx.mem.tD || 3.2), trace: false, swirl: false, sweep: true, pitch: 0, showScale: true, blades: ctx.mem.tB || 10 }), pose: 'open', labels: ['person', 'fan'],
        instr(ctx, host) {
          const m = ctx.mem;
          const lt = UI.lights([{ id: 'e', label: 'Efficient: ideal efficiency ≥ 95%', short: 'Efficient' }, { id: 'q', label: 'Quiet enough: tip Mach ≤ 1.08', short: 'Quiet' }, { id: 'b', label: 'Enough blade: tip speed ≥ 190 m/s', short: 'Blade speed' }, { id: 'w', label: 'Fits under a low wing?', info: true }]);
          const mb = UI.minibars([{ id: 'l', label: 'Loudness (illustrative)', color: 'var(--w-hot)' }]);
          /* phone/pane: the three lights stay pinned above the sliders, so control and effect are on screen together */
          if (ctx.wide()) host.append(lt.el, mb.el); else { ctx.pin(lt.el); host.append(mb.el); }
          m.lt = lt; m.lmb = mb;
        },
        mount(ctx, host) {
          const m = ctx.mem; m.tD = m.tD || 3.2; m.tN = m.tN || 1250; m.tB = m.tB || 10; m.tM = m.tM || .78;
          const fb = UI.feedback('target');
          const upd = () => {
            const q = qAt(m.tM), V = m.tM * P.C.a0, f = P.froude(m.tD, 20800, q), t = P.tipMach(m.tD, m.tN, m.tM);
            const okE = f.eta >= .95, okQ = t.Mtip <= 1.08, okB = t.U >= 190;
            m.lt.set('e', okE, (f.eta * 100).toFixed(1) + '%'); m.lt.set('q', okQ, t.Mtip.toFixed(2)); m.lt.set('b', okB, Math.round(t.U) + ' m/s');
            m.lt.set('w', false, '', `Fits under a low wing? No: centre ${(m.tD / 2 + .5).toFixed(1)} m up`);
            const l = loud(t.Mtip, m.tB, true); m.lmb.set('l', (l + 6) / 18, loudTxt(l));
            M12.stage.set({ bpr: stageD(m.tD), rpmScale: m.tN / P.propulsor(stageD(m.tD)).rpm });
            const n = [okE, okQ, okB].filter(Boolean).length;
            if (n === 3) { fb.set(`All three. A ${m.tD.toFixed(1)} m fan at ${fmtInt(m.tN)} rpm works. It still will not fit under a low wing: mount it on a high wing or at the tail.`, true); ctx.markTry('n3'); }
            else if (!okE) fb.set('Binding: <b>efficiency</b>. The disc is too small. Make it bigger.');
            else if (!okQ && !okB) fb.set('No speed works at this size and Mach number: the window is closed.');
            else if (!okQ) fb.set('Binding: <b>noise</b>. The tips are too fast through the air. Slow the fan down.');
            else fb.set('Binding: <b>blade loading</b>. The tips are too slow to do the work. Speed the fan up.');
          };
          const s1 = UI.slider({ name: 'Diameter', min: 2.5, max: 4.5, step: .05, value: m.tD, fmt: v => v.toFixed(2) + ' m', onInput: v => { m.tD = v; upd(); } });
          const s2 = UI.slider({ name: 'Fan speed', min: 700, max: 1600, step: 10, value: m.tN, fmt: v => fmtInt(v) + ' rpm', onInput: v => { m.tN = v; upd(); } });
          const s3 = UI.slider({ name: 'Blades', min: 8, max: 16, step: 1, value: m.tB, fmt: v => String(v), onInput: v => { m.tB = v; M12.stage.set({ blades: v }); upd(); } });
          host.append(s1.el, s2.el, s3.el, fb.el);
          const hv = el('div');
          hv.appendChild(UI.slider({ name: 'Cruise Mach number', min: .7, max: .82, step: .005, value: m.tM, fmt: v => v.toFixed(3), onInput: v => { m.tM = v; upd(); } }).el);
          hv.appendChild(h('<p class="body">Push the speed up and the window between “quiet enough” and “enough blade” closes. This is why turboprops fly slower.</p>'));
          host.appendChild(UI.fold(4, hv, 'Harder: add cruise speed (Graduate)'));
          upd();
        }
      },
      deeper: { where: 'sheet', title: 'What the research is about', level: 4,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>History.</b> NASA’s Advanced Turboprop Project and the GE36 Unducted Fan flew in 1986 to 1988 and showed 25 to 30% fuel savings over engines of the day; cheap fuel and noise killed them. Europe’s contra-rotating open rotor demonstrator ran on the ground in 2017. The single-rotor-plus-vanes layout is the current bet.</li>
            <li><b>Certification with no precedent at this scale:</b> blade release without a containment ring (shielding the fuselage instead), bird strike on variable-pitch composite blades, cabin noise and vibration, community noise rules.</li>
            <li><b>Integration.</b> The slipstream washes the wing and pylon; installation changes both the fan’s inflow and the wing’s lift distribution, so engine and airframe must be designed together (see idea 13).</li>
            <li><b>Open problems:</b> tone noise prediction for rotor–vane interaction with installation effects, whirl flutter, pitch-change mechanism reliability, efficiency at Mach 0.8.</li></ul>`));
          sec(body, 'Read', h(`<ul class="refs">
            <li>Hager and Vrabel. <i>Advanced Turboprop Project.</i> NASA SP-495, 1988.</li>
            <li>Van Zante. <i>Progress in open rotor research: a U.S. perspective.</i> ASME GT2015-42203, 2015.</li>
            <li>Guynn et al. <i>Initial assessment of open rotor propulsion applied to an advanced single-aisle aircraft.</i> AIAA 2011-7058, 2011.</li>
            <li>Hanson. <i>Helicoidal surface theory for harmonic noise of propellers in the far field.</i> AIAA Journal, 1980.</li></ul>`));
        } }
    },
    quiz: [
      { level: 1, q: 'Why remove the casing from a fan?', opts: [
        ['So the fan can be much bigger without a huge, heavy, draggy casing', true, 'The casing’s drag and weight were what stopped the fan growing.'],
        ['To let more air cool the engine', false, 'Cooling is not the reason; the gain is in how gently the fan moves the air.'],
        ['To make the engine quieter', false, 'The opposite problem: the casing held the sound-absorbing liners.'],
        ['To make the aircraft fly faster', false, 'Open fans are designed to match today’s cruise speed, not beat it.']] },
      { level: 2, q: 'What do the fixed vanes behind an open fan do?', opts: [
        ['Hold the engine on the wing', false, 'That is the pylon.'],
        ['Straighten the spinning air and turn the twist into thrust', true, 'Swirl is wasted energy; the vanes recover it without a second spinning row.'],
        ['Protect the fan from birds', false, 'They sit behind the fan, and they are aerodynamic, not armour.'],
        ['Slow the fan down', false, 'They do not touch the fan. They act on the air.']] },
      { level: 2, q: 'A 4 m fan turns at 1,000 rpm on an aircraft at Mach 0.78. Why are its tips supersonic when neither speed alone is?', opts: [
        ['The air is thinner at altitude', false, 'Thin air does not by itself raise the Mach number.'],
        ['The tip’s speed round the circle and the aircraft’s forward speed combine', true, 'Two speeds at right angles: √(0.78² + 0.71²) = 1.05.'],
        ['The gearbox speeds the tips up', false, 'The gearbox slows the fan.'],
        ['They are not; Mach 0.78 is subsonic', false, 'The aircraft is subsonic, but the blade also moves round, and the tip sees both.']] },
      { level: 4, q: 'Thrust loading C_T falls from 0.72 to 0.18. Ideal efficiency rises from about…', opts: [
        ['50% to 75%', false, 'Froude efficiency is already high at these loadings.'],
        ['87% to 96%', true, '2/(1 + √1.72) = 0.87 and 2/(1 + √1.18) = 0.96.'],
        ['96% to 99.9%', false, '0.18 is not small enough for that.'],
        ['It falls', false, 'Lower loading always raises ideal efficiency.']] },
      { level: 4, q: 'The 1980s open rotors proved the fuel saving. What mainly stopped them?', opts: [
        ['They could not reach cruise speed', false, 'They flew at airliner speeds on test aircraft.'],
        ['Noise, complexity and cheap fuel', true, 'Two contra-rotating rows were loud and mechanically complex, and the oil price fell.'],
        ['The blades melted', false, 'The fan blades run cold.'],
        ['They produced no thrust at take-off', false, 'Variable pitch gives excellent take-off thrust.']] }
    ]
  });
})();
