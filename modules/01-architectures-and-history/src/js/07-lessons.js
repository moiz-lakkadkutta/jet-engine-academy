/* ================================================================
   07 lessons on the stage: arrival, readouts, steps, challenges,
   widgets, vignettes, intro, home and finish cards.
   ================================================================ */
const LT = id => LESSON_TXT[id];
const strip = h => String(h || '').replace(/<[^>]+>/g, '');
const kmhOf = v => fmtN(r10(v * 3.6));
/* hook vignettes (§4.4): icon style, one accent detail each */
const VIG = {
  a1: '<ellipse cx="30" cy="26" rx="14" ry="12"/><path d="M16 27l-5 1.5 1 3 5-1.5"/><path class="ac" d="M9 24h-6M8 30h-5M9 36h-6"/>',
  a2: '<rect x="4" y="22" width="8" height="24" rx="2"/><path d="M8 22V10M4 10h8"/><path d="M24 46V30"/><path class="ac" d="M24 30c-3-3-2-7 0-10 2 3 3 7 0 10z"/><path d="M44 30v16M44 30l-7-5M44 30l7 5M44 30l5-7M44 30l-5 7"/>',
  a3: '<rect x="8" y="10" width="40" height="26" rx="4"/><path d="M20 36v12M36 36v12"/><path class="ac" d="M31 16v14M31 16l-8 10h11"/>',
  a4: '<path d="M4 34c8 0 10-6 18-6h8"/><rect x="28" y="24" width="8" height="8" rx="3"/><path class="ac" d="M37 28h16M37 26l15-2M37 30l15 2"/>',
  a5: '<path d="M6 40l30-28"/><path class="ac" d="M36 12l8-6 4 4-6 8z"/><path d="M4 46h48" stroke-dasharray="3 4"/><path d="M42 44l4-10"/><circle cx="46" cy="31" r="2.5"/>',
  a6: '<circle cx="16" cy="22" r="11"/><path class="ac" d="M16 22l0-10M16 22l9 6M16 22l-9 6"/><path d="M16 33v13M9 46h14"/><path d="M34 18h14l4 4v6H34z"/><path d="M38 28v14h6"/>',
  a7: '<path d="M4 34h18l10-6 10 2 8-4"/><path d="M30 28c2-6 10-6 12 0"/><path class="ac" d="M50 16h-8M50 22h-6M50 28h-4"/>',
  a8: '<path d="M4 36l16-14h18l12 6v8z"/><path d="M50 30h4"/><rect x="24" y="40" width="12" height="8" rx="2"/><path d="M27 40v-3M33 40v-3"/><path class="ac" d="M42 42l3-4 1 3 3-4"/>',
  a9: '<path d="M4 40h22V28h-8l-4-6H4z"/><circle cx="9" cy="44" r="3"/><circle cx="20" cy="44" r="3"/><path class="ac" d="M30 40h12c6 0 10-4 10-8s-6-6-14-6h-8z"/>',
  a10: '<rect x="2" y="32" width="12" height="8" rx="3"/><rect class="ac" x="18" y="28" width="16" height="12" rx="3"/><rect x="38" y="30" width="16" height="10" rx="2"/><circle cx="6" cy="42" r="2"/><circle cx="22" cy="42" r="2"/><circle cx="30" cy="42" r="2"/><circle cx="42" cy="42" r="2"/><circle cx="50" cy="42" r="2"/>',
  a11: '<circle cx="18" cy="28" r="12"/><circle cx="18" cy="28" r="3"/><path d="M18 16l12 4M18 40l12-4"/><circle class="ac" cx="40" cy="28" r="6"/><circle cx="40" cy="28" r="1.5"/>',
  a12: '<circle cx="14" cy="10" r="3"/><path class="ac" d="M14 14l6 10-8 6M20 24l6 4M12 30l-6 10M14 18l-8 4"/><circle cx="40" cy="12" r="3"/><path d="M40 16v14l-4 12M40 30l4 12M40 20l-4 6M40 20l4 6"/>',
  a13: '<circle cx="24" cy="28" r="18"/><circle cx="24" cy="28" r="2"/><circle class="ac" cx="30" cy="22" r="5"/><path d="M40 46l12-12M48 32l4-4"/>'
};
const vigSVG = (id, big) => `<div class="vig"${big ? ' style="width:120px;height:120px"' : ''} aria-hidden="true"><svg viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width="${big ? 1.6 : 1.75}" stroke-linecap="round" stroke-linejoin="round">${(VIG[id] || '').replace(/class="ac"/g, 'class="ac" stroke="var(--accent)"')}</svg></div>`;

/* ---------- progress records ---------- */
const TRY = new Set(jget('jet-arch-try', []).filter(x => typeof x === 'string'));
const markTry = id => { TRY.add(id); store.set('jet-arch-try', JSON.stringify([...TRY])); };
let QUIZ = jget('jet-arch-quiz', {}); if (typeof QUIZ !== 'object' || Array.isArray(QUIZ)) QUIZ = {};
const quizDone = id => { const a = QUIZ[id] || []; return LT(id).quiz.every((q, i) => a[i] != null); };
let POS = store.get('jet-arch-pos');
const setPos = i => { if (POS === 'done') return; if (POS == null || +POS < i) { POS = String(i); store.set('jet-arch-pos', POS); } };

/* ---------- the time rail (a9) ---------- */
const TL = { yi: 0, dec: {} };
const TL_STAGE = [
  { swap: 'whittle', core: { opr: 4, T4: 1050, k: .6 }, s: 6 }, { swap: 'whittle', core: { opr: 4, T4: 1050, k: .6 }, s: 6 }, { swap: 'whittle', core: { opr: 4, T4: 1050, k: .6 }, s: 6 }, { swap: 'whittle', core: { opr: 4, T4: 1050, k: .6 }, s: 6 },
  { s: 6, core: { opr: 3.1, T4: 1050, k: .62 } }, { s: 6, core: { opr: 4.6, T4: 1100, k: .64 } }, { s: 6, core: { opr: 12, T4: 1150, k: .70 }, spools: 1 }, { s: 6, core: { opr: 12.5, T4: 1150, k: .70 } },
  { s: 4.80, core: { opr: 13.5, T4: 1200, k: .72 } }, { s: 4.27, core: { opr: 24, T4: 1500, k: .75 } }, { s: 4, core: { opr: 25, T4: 1500, k: .75 }, spools: 1 }, { s: 6, core: { opr: 15.5, T4: 1350, k: .74 }, reheat: 1, mach: 2.0 },
  { s: 4.18, core: { opr: 30, T4: 1600, k: .77 } }, { s: 4, core: { opr: 40, T4: 1700, k: .78 } }, { s: 3, core: { opr: 45, T4: 1750, k: .79 } }, { s: 2, core: { opr: 60, T4: 1850, k: .80 } }];
const TL_BPR = ['0', '0', '0', '0', '0', '0', '0', '0', '1.4', '5', '5', '0', '6', '8.4', '12', 'about 40'];
const TL_LABEL = i => { const c = TL_STAGE[i].core; return `BPR ${TL_BPR[i]} · OPR ${c.opr} · ${fmtN(c.T4)} K`; };
const TL_DEC = [
  { at: 4, year: 1950, q: 'Your new compressor stalls and bangs every time you try to squeeze beyond about 7 to 1. What do you try?', o: ['Stronger blades.', 'Split the compressor onto two shafts.', 'A bigger combustor.'], r: 1, rev: "(b), and also swivelling stator blades, which GE chose instead. The front and back of a long compressor want different speeds; give them different shafts (J57) or adjustable blades (J79). Stronger blades don't stop stall: it's the air that gives up, not the metal." },
  { at: 6, year: 1958, q: "Airlines love your turbojet's speed and hate its fuel bill. The jet leaves at 2,200 km/h; the aircraft flies at 900. What do you do?", o: ['Burn hotter.', 'Squeeze harder.', "Use some of the jet's energy to drive a fan around the outside."], r: 2, rev: '(c). (a) and (b) improve the core but make the jet faster still. The waste was in the wake.' },
  { at: 8, year: 1965, q: 'A bypass ratio of 5 needs a small core driving a huge fan. That means turbine gas near 1,500 K, and your best alloy softens at 1,250 K. What now?', o: ['Wait for a better alloy.', 'Make the blades hollow and blow compressor air through and over them.', 'Lower the pressure ratio.'], r: 1, rev: "(b). About a fifth of the core's air now never burns; it exists to keep the turbine alive. Module H is all about this." },
  { at: 13, year: 2008, q: 'Your fan wants to turn at 3,000 rpm to be quiet and efficient. Its turbine wants 10,000 rpm to be small. They share a shaft. What do you do?', o: ['Compromise at 4,000 and add turbine stages.', 'Put a gearbox between them.', 'Add a third shaft.'], r: 1, rev: 'All three are real engines. (a) is the LEAP: seven turbine stages. (b) is the geared turbofan: three stages, and a gearbox that took 20 years to perfect. (c) is the Rolls-Royce Trent. Engineering rarely has one right answer.' }];

/* ---------- lesson definitions (§8) ---------- */
const STEP2 = [['Suck', 'intake', '15', '1×', 'Air arrives at the intake at outside temperature and pressure.'], ['Squeeze', 'compressor', '600', '40×', 'Fourteen rows of blades squeeze it forty times. Squeezing alone heats it to about 600 °C.'], ['Burn', 'combustor', '1,600', '38×', 'Fuel burns in the squeezed air. The temperature jumps; the pressure barely moves.'], ['Turn', 'turbine', '1,090', '9×', 'The hot gas spins the turbine, and the turbine turns the compressor through the shaft.'], ['Blow', 'nozzle', '510', '1×', 'What is left leaves through the nozzle, at about 3,600 km/h.']];
const A11 = [['One shaft', 6, 'shafts', ['Fan and core speed', '8,000', 'rpm']], ['Two shafts', 4, 'shafts', ['Fan speed', '3,900', 'rpm'], ['Core speed', '16,600', 'rpm']], ['Three shafts', 4, 'shafts', ['Fan', '2,700', 'rpm'], ['Middle', '8,200', 'rpm'], ['Core', '12,600', 'rpm']], ['Geared fan', 3, 'shafts', ['Fan', '3,300', 'rpm'], ['Its turbine', '10,000', 'rpm'], ['Core', '22,000', 'rpm']]];
const CH = { id: null, part: 0, done: false, fb: '', hold: 0, d: {}, hint: '' };
const ppfTxt = () => { const p = P0(), j = perfKey(KEYS_PHYS[6], S.mach, { core: S.core }); const a = p.Fs > 0 ? Math.round(p.ppf / 1000) : 0, b = j.Fs > 0 ? Math.round(j.ppf / 1000) : 0; return `Push per kg of fuel <span class="m">${a}</span>${S.s < 5.5 || S.s > 6.5 ? ` (turbojet ${b})` : ''}`; };
const P0 = () => APP.perf || perfAt(S.s, S.mach, { core: S.core, reheat: S.reheat, load: S.load });
const thrustNow = () => { const p = P0(); return p.Fs > 0 ? p.Fs * coreFlow(S.mach) / 1000 : 0; };
const LES = {
  a1: { arrive: { s: 6, mach: 0, pose: 'whole', ghost: 1 }, widget: 'a1',
    ro: () => { const d = CH.d; const F = d.m * d.v / 1000, P = .5 * d.m * d.v * d.v / 1e6; return [{ l: 'Thrust', v: F, u: 'kN', dec: F < 100 ? 1 : 0 }, { l: 'Power in the jet', v: P, u: 'MW', dec: 1 }]; },
    init: d => { d.m = 80; d.v = 400; d.t8 = 0; },
    parts: [
      { task: 'Make <b>100 kN</b> of thrust with the two sliders.', prog: d => `Thrust <span class="m">${fmtN(d.m * d.v / 1000, 1)}</span> kN. Aim for 100.`, ok: d => { const F = d.m * d.v / 1000; return F >= 97 && F <= 103; },
        fb: d => { d.P1 = .5 * d.m * d.v * d.v / 1e6; return `100 kN. You are throwing ${fmtN(d.m)} kg of air a second at ${kmhOf(d.v)} km/h, and it costs ${fmtN(d.P1, 1)} MW.`; } },
      { task: 'Now make 100 kN again, but spend <b>less than 25 MW</b>.', prog: d => `Currently <span class="m">${fmtN(.5 * d.m * d.v * d.v / 1e6, 1)}</span> MW, thrust ${fmtN(d.m * d.v / 1000, 1)} kN.`, ok: d => { const F = d.m * d.v / 1000, P = .5 * d.m * d.v * d.v / 1e6; return F >= 97 && F <= 103 && P < 25; },
        hint: (d, dt) => { d.t8 = d.v > 700 ? d.t8 + dt : 0; return d.t8 > 8 ? 'Thrust is air × speed. Power is air × speed × speed. Which slider is cheaper to turn up?' : ''; },
        fb: d => { const P2 = .5 * d.m * d.v * d.v / 1e6; return `Same push for ${fmtN((d.P1 || 64) / P2, 1)} times less power. You moved more air and moved it gently. Remember this: it is the reason airliner engines are enormous.`; } }] },
  a2: { arrive: { s: 6, mach: 0, pose: 'whole' }, steps: ['Order'].concat(STEP2.map(x => x[0])), widget: 'a2',
    stepCfg: i => i === 0 ? { pose: 'whole' } : { pose: STEP2[i - 1][1] },
    ro: () => { const i = S.step; if (i === 0) return [{ l: 'Air temperature', txt: '15', u: '°C' }, { l: 'Pressure', txt: '1×' }]; const x = STEP2[i - 1]; return [{ l: 'Air temperature, about', txt: x[2], u: '°C' }, { l: 'Pressure, about', txt: x[3] }]; },
    body: i => i === 0 ? null : STEP2[i - 1][4],
    parts: [
      { task: 'Put the five jobs in the order the air meets them.', prog: d => `${(d.order || []).length} of 5 placed.`, ok: d => (d.order || []).length === 5, fb: () => "Suck, squeeze, burn, turn, blow. Engineers usually leave out the 'turn', but it's the trick that makes the rest possible.", step: 0 },
      { task: 'Tap the part that <b>powers the compressor</b>.', prog: d => d.pickMsg || 'Tap it on the engine.', ok: d => d.picked === 'turbine', fb: () => 'Yes. In this engine well over half of everything the turbine makes goes straight back down the shaft to the compressor.', minStep: 4 }] },
  a4: { arrive: { s: 6, mach: 0, pose: 'whole' }, score: 1,
    ro: () => { const p = P0(); return [{ l: 'Jet speed', v: p.Fs > 0 ? p.Vj * 3.6 : 0, u: 'km/h' }, { l: 'Fuel energy turned into flight', v: p.Fs > 0 ? p.etaO * 100 : 0, u: '%' }]; },
    init: d => { d.lo = 0; d.hi = 0; d.max = 0; d.maxM = 0; d.park = 0; },
    parts: [{ task: 'Speed up. Find where this turbojet turns the most fuel into flight.', need: 'lever',
      prog: d => { const p = P0(), e = p.Fs > 0 ? pct(p.etaO) : 0; if (e > d.max) { d.max = e; d.maxM = S.mach; } return `Fuel energy turned into flight: <span class="m">${e}%</span>. Best so far: <span class="m">${d.max}%</span> at Mach ${d.maxM.toFixed(2)}.`; },
      hint: (d, dt) => { d.park = S.mach < .02 ? d.park + dt : 0; return d.park > 6 ? 'Parked: 0%. Any engine holding an aircraft still is doing no useful work at all. Push the lever up.' : ''; },
      ok: (d, dt) => { if (S.mach < .5) d.lo = 1; if (S.mach > 3) d.hi = 1; d.hold = d.lo && d.hi && S.mach >= 1.9 && S.mach <= 2.6 ? (d.hold || 0) + dt : 0; return d.hold >= 1; },
      fb: () => 'There. Around Mach 2.2 this turbojet turns about 39% of its fuel into flight, better than it ever manages at airliner speeds. Faster than that and ramming alone makes the air so hot that the compressor has to back off. Keep that thought for the ramjet.' }] },
  a5: { arrive: { s: 6, mach: .8, pose: 'whole', pulse: 1 }, score: 1, steps: ['Airliner', 'Fighter'], stepCfg: i => i === 0 ? { mach: .8 } : { mach: 1.6 },
    lock: () => S.step === 0,
    ro: () => { const p = P0(), b = betaAt(S.s); return [{ l: 'Bypass ratio', v: b, dec: b >= 10 ? 0 : 1 }, { l: "Fan's share of the thrust", v: p.share * 100, u: '%' }]; },
    parts: [
      { task: 'Drag the dial left from Turbojet. Watch fuel per push fall. How low can a fan in a nacelle take it?', step: 0, need: 'dial',
        prog: () => { const p = P0(), j = perfKey(KEYS_PHYS[6], .8, { core: S.core }); return `Bypass <span class="m">${fmtN(betaAt(S.s), 1)}</span>. Fuel per push <span class="m">${pct(p.tsfc / j.tsfc)}%</span> of the turbojet's. Jet ${kmhOf(p.Vj)} km/h.`; },
        ok: (d, dt) => { d.hold = S.s >= 3 && S.s <= 3.6 && S.mach < 1 ? (d.hold || 0) + dt : 0; return d.hold >= 1; },
        fb: () => { const p = P0(), j = perfKey(KEYS_PHYS[6], .8, { core: S.core }), x = pct(p.tsfc / j.tsfc), nd = noiseDb(S.s, {}); return `<b>${x}% of the turbojet's fuel.</b> Further left the nacelle has to go: next lesson. On the way: ${Math.abs(Math.round(nd))} dB quieter, and ${pct(p.share)}% of the push is cold air that never met the fire.`; } },
      { task: 'Now you are a fighter at Mach 1.6. Find the best bypass ratio again.', step: 1, need: 'dial', prog: () => `Bypass <span class="m">${fmtN(betaAt(S.s), 1)}</span>. ${ppfTxt()}.`,
        ok: (d, dt) => { d.hold = S.s >= 5.2 && S.s <= 6 && S.mach > 1.4 ? (d.hold || 0) + dt : 0; return d.hold >= 1; },
        fb: () => "Almost none. At this speed a fat nacelle costs more in drag than its fan earns in thrust, and the jet no longer needs slowing down: the aircraft has nearly caught it up. Bypass ratio is not 'the bigger the better'. It is matched to speed." }] },
  a6: { arrive: { s: 1, mach: .45, pose: 'whole', from: 3 }, score: 1, steps: ['Propeller', 'Rotor'], stepCfg: i => i === 0 ? { s: 1, mach: .45, pose: 'whole' } : { pose: 'load', load: 'rotor' },
    ro: () => { const p = P0(), A = atmos(S.mach), tip = Math.sqrt(A.V0 * A.V0 + 247 * 247) / A.a; const r = [{ l: 'Shaft power', v: (p.shaftkW || 0) * coreFlow(S.mach) / 1000, u: 'MW', dec: 1 }, { l: 'Thrust from the propeller, about', v: (p.share || 0) * 100, u: '%' }]; if (S.step === 0) r.push({ l: 'Blade-tip speed', v: tip, pre: 'Mach ', dec: 2, sm: 1 }); return r; },
    parts: [
      { task: 'You are a turboprop at Mach 0.45. Speed up slowly and watch <b>push per kg of fuel</b>.', step: 0, need: 'lever', prog: () => `${ppfTxt()}.`, ok: () => S.mach >= .72 && S.s < 1.5,
        fb: () => "There's the cliff. The tips passed the speed of sound near Mach 0.6 and the propeller lost its grip. Look at the rail: by Mach 0.61 the turbofan has overtaken it. This is why props own short, slow routes and fans own everything else." },
      { task: 'Now drag the dial to <b>Shaft</b>, and park.', step: 1, need: 'both', prog: () => `Dial ${curName(S.s)}, Mach ${S.mach.toFixed(2)}.`, ok: () => S.s <= .1 && S.mach <= .05,
        fb: () => 'A helicopter rotor is the gentlest push of all: a vast disc of air moving down at about 120 km/h. Per kilogram of fuel it makes about three times the lift a propeller could and twenty times what a turbojet would. Nothing else can afford to hover.' }] },
  a9: { arrive: { s: 6, mach: .25, pose: 'whole', rail: 'time' }, steps: TIMELINE_ROWS.map(r => r[0]), widget: 'a9',
    stepCfg: i => { const c = TL_STAGE[i]; return { s: c.s, swap: c.swap || null, core: c.core, spools: !!c.spools, reheat: !!c.reheat, mach: c.mach || .25, year: YEARS[i] }; },
    ro: () => { const c = TL_STAGE[S.step].core; return [{ l: 'Pressure ratio', v: c.opr, dec: c.opr < 10 ? 1 : 0 }, { l: 'Turbine temperature, about', v: c.T4, u: 'K' }]; },
    body: i => `<b>${esc(TIMELINE_ROWS[i][0])} · ${esc(TIMELINE_ROWS[i][1])}.</b> ${esc(TIMELINE_ROWS[i][2])} <span style="color:var(--ink-2)">${esc(TIMELINE_ROWS[i][3])}</span>`,
    parts: [{ task: 'Walk the timeline. Four times it stops and asks what you would have done.', prog: () => `${Object.keys(TL.dec).length} of 4 decisions made.`, ok: () => Object.keys(TL.dec).length >= 4, fb: () => 'Four decisions, four real engines. Every step in ninety years was somebody solving the last step\'s problem.' }] },
  a3: { arrive: { s: 4, mach: 0, pose: 'section', stations: 1 }, widget: 'a3',
    ro: () => { const id = S.selPin || '2'; let v = stationValue(id.split('·')[0], S.s, S.reheat); if (!v) v = stationValue('2', S.s, S.reheat) || '15 °C, 1×'; const tp = parseTP(v) || { T: '15', p: '1' }; return [{ l: `Temperature at station ${id}`, txt: tp.T, u: '°C' }, { l: `Pressure at station ${id}`, txt: (tp.p || '1') + '×' }]; },
    parts: [{ task: 'Six clues. Tap the pin each one describes.', prog: d => `Clue ${Math.min(6, (d.ci || 0) + 1)} of 6. ${d.first || 0} right first time.`, ok: d => (d.ci || 0) >= 6, fb: d => `${d.first || 0} of 6 first time. You can read an engine's postcode now.` }] },
  a11: { arrive: { s: 6, mach: 0, pose: 'shafts', spools: 1 }, steps: A11.map(x => x[0]), widget: 'a11',
    stepCfg: i => ({ s: A11[i][1], pose: A11[i][2], spools: 1 }),
    ro: () => A11[S.step].slice(3).map(r => ({ l: r[0] + ', about', txt: r[1], u: r[2], sm: A11[S.step].length > 5 })),
    parts: [{ task: 'Make every wheel happy: fan tips slow, core tips fast, few fan-turbine stages.', prog: d => d.msg || 'Pick a layout and move the sliders.', ok: d => !!d.allHappy,
      fb: d => `Everyone's happy: fan tips ${fmtN(d.U || 359)} m/s, ${d.n || 2} turbine stages instead of ${d.n2 || 7}. You have just re-invented the geared turbofan, which took its makers from 1988 to 2016.` }] },
  a7: { arrive: { s: 7, mach: 0, pose: 'whole', from: 6 }, score: 1, widget: 'a7', steps: ['Ignite', 'Ram', 'Scram'], stepCfg: i => i === 1 ? { pose: 'spike' } : i === 2 ? { pose: 'whole' } : { pose: 'whole', mach: 0, s: 7 },
    ro: () => { const A = atmos(S.mach), T = A.T * (1 + .2 * S.mach * S.mach) - 273; return [{ l: 'Air temperature after ramming', v: T, u: '°C' }, { l: 'Thrust', v: thrustNow(), u: 'kN', dec: 1 }]; },
    parts: [
      { task: "You're parked. Press <b>Ignite</b> and watch the back of the engine.", step: 0, prog: () => S.ignite ? 'Burning…' : 'Parked: Mach 0.', ok: () => S.ignite, fb: () => 'Fuel is burning and nothing is happening. With no ram pressure the hot gas has no reason to choose the back door.' },
      { task: 'Speed up until the ramjet beats the turbojet. Watch the curve on the dial.', step: 1, need: 'lever', prog: () => { const A = atmos(S.mach), pr = Math.pow(1 + .2 * S.mach * S.mach, 3.5); return `Mach <span class="m">${S.mach.toFixed(2)}</span>. Ramming has squeezed the air ×${fmtN(sig2(pr), pr < 10 ? 1 : 0)} and heated it to ${fmtN(r10(A.T * (1 + .2 * S.mach * S.mach) - 273))} °C.`; },
        ok: () => S.mach >= 3.2 && Math.abs(S.s - 7) < .15, fb: () => "Mach 3.2: the shock is on the lip, the air arrives at 388 °C and about 40 times the outside pressure with no machinery at all, and on the rail the ramjet has just overtaken the turbojet. The SR-71's engines leaned on this at cruise: part of the compressor's air was piped around the core straight to the afterburner, and the intake and nozzle did most of the pushing." },
      { task: "Keep going. Watch 'Air temperature after ramming'. When the ramjet starts to fade, drag the dial to <b>Scramjet</b>.", step: 2, need: 'both', prog: () => `Mach ${S.mach.toFixed(2)}, ${curName(S.s)}.`, ok: () => S.s >= 7.9 && S.mach >= 6,
        fb: () => "At Mach 6 stopping the air would heat it to 1,500 °C before you added a drop of fuel. The scramjet doesn't stop it. NASA's X-43A reached Mach 9.6 this way in 2004, for about ten seconds; the X-51A ran for about three and a half minutes in 2013." }] },
  a8: { arrive: { s: 0, mach: 0, pose: 'load', load: 'generator' }, widget: 'a8',
    ro: () => { const p = perfAt(0, 0, { core: S.core, load: 'generator' }); return [{ l: 'Shaft power', v: p.shaftkW * coreFlow(0) / 1000, u: 'MW', dec: 1 }, { l: 'Fuel energy reaching the shaft', v: p.shaftkW * 1000 / (p.f * 43e6) * 100, u: '%' }]; },
    parts: [
      { task: 'An A320 is parked for 45 minutes and needs lights and cool air. Rank these from most fuel burned to least.', prog: d => d.rankMsg || 'Use the arrows, then Check.', ok: d => !!d.rankOK, fb: () => 'Right. This is why airports install ground power, and why the APU exists at all.' },
      { task: 'Turn the pressure ratio and add a boiler. Get <b>55%</b> of the fuel into electricity.', prog: d => `Electricity from fuel: <span class="m">${fmtN(d.eta || 0, 0)}%</span>. Exhaust leaving at ${fmtN(r10(d.Tex || 500))} °C.`, ok: d => (d.eta || 0) >= 55,
        fb: d => `${fmtN(d.eta, 0)}%. Notice the exhaust temperature while the boiler was off: all that heat was going up the chimney. A jet engine in the air cannot carry a boiler. On the ground, it can.` }] },
  a10: { arrive: { s: 4, mach: .25, pose: 'whole' }, widget: 'a10',
    ro: () => { const e = CMP.sel ? ENG[CMP.sel] : ENG.ge9x; return [{ l: e.name + ' thrust', txt: e.thrustTxt, u: e.thrustU }, { l: 'Thrust-to-weight', txt: e.tw ? fmtN(e.tw, 1) : 'n/a' }]; },
    parts: [{ task: 'Four questions, answered by tapping an engine in the Compare view.', prog: d => `${(d.qa || []).length} of 4 answered.`, ok: d => (d.qa || []).length >= 4, fb: () => 'What you optimise decides what the engine looks like.' }] },
  a13: { arrive: { s: 4, mach: 0, exploded: 1, pose: 'whole' }, widget: 'a13',
    ro: d => [{ l: 'Parts named', txt: `${CH.d.named || 0} of 12` }, { l: 'Streak', txt: String(CH.d.streak || 0) }],
    parts: [
      { task: 'Name the parts. Twelve rounds.', prog: d => G13.ptext(d), ok: d => (d.named || 0) >= 12, fb: () => 'Twelve of twelve. Now the mystery sections.' },
      { task: 'Four mystery sections. Which engine is it?', prog: d => `Section ${Math.min(4, (d.mi || 0) + 1)} of 4.`, ok: d => (d.mi || 0) >= 4, fb: () => 'Now try it on a real engine: the labelling worksheet is in this module\'s exercises folder, and there is a real one near you in most big science museums.' }] },
  a12: { arrive: { s: 5, mach: .25, pose: 'whole', reheat: 0 }, score: 2, steps: ['Reheat', 'Fuel', 'Supercruise'], widget: 'a12',
    stepCfg: i => i === 0 ? { pose: 'reheat', mach: .25 } : i === 1 ? { pose: 'whole', mach: .9 } : { pose: 'whole', mach: 1.6, reheat: false },
    ro: () => { const t = thrustKN(S.s, S.mach, { reheat: S.reheat, core: S.core }), p = P0(); return [{ l: 'Thrust', v: t, u: 'kN' }, { l: 'Fuel flow', v: p.Fs > 0 ? t * 1000 * p.tsfc : 0, u: 'kg/s', dec: 2 }]; },
    parts: [
      { task: 'Light the reheat, then open the nozzle until the fan is happy.', step: 0, prog: d => `${a12Happy(d) ? '✓' : '✗'} Fan <b>${a12Happy(d) ? 'happy' : 'about to stall'}</b>: reheat ${S.reheat ? 'on' : 'off'}, throat <span class="m">${d.thr || 100}%</span>.`,
        ok: (d, dt) => { d.hold = S.reheat && (d.thr || 100) >= 135 && (d.thr || 100) <= 150 ? (d.hold || 0) + dt : 0; return d.hold >= 1; },
        fb: () => 'There. The throat is about 43% bigger, which is √2: the same air, twice as hot, needs that much more room. Real engines do this automatically in a fraction of a second.' },
      { task: 'You have 3 tonnes of fuel. At Mach 0.9, how long does it last with reheat, and without? Toggle reheat.', step: 1,
        prog: d => { const m = a12Min(); if (S.reheat) d.wet = m; else d.dry = m; return `Lasts <span class="m">${fmtN(m, 0)}</span> minutes, about ${fmtN(r10(m * kmh(S.mach) / 60))} km.`; }, ok: d => d.wet != null && d.dry != null,
        fb: d => `${fmtN(d.dry, 0)} minutes dry, ${fmtN(d.wet, 0)} with reheat. A fighter pilot treats reheat like a sprint: priceless for a minute, ruinous for ten.` },
      { task: 'Reheat off. Fly at Mach 1.6. Drag the dial to get the most <b>thrust per square metre of front</b>.', step: 2, need: 'dial', prog: () => { const t = thrustKN(S.s, S.mach, { reheat: S.reheat }), a = Math.PI / 4 * Math.pow(diaM(S.s, 50), 2); return `Bypass <span class="m">${fmtN(betaAt(S.s), 2)}</span>: <span class="m">${fmtN(Math.round(t / a))}</span> kN per m² of front.`; }, ok: () => S.s >= 5.4 && !S.reheat && S.mach >= 1.5,
        fb: () => "Bypass ratio about 0.3: the F-22's recipe. An engine that is nearly a turbojet keeps its thrust at supersonic speed without reheat. That is supercruise." }] }
};
const a12Happy = d => !S.reheat ? (d.thr || 100) <= 110 : (d.thr || 100) >= 135 && (d.thr || 100) <= 150;
const a12Min = () => { const t = thrustKN(S.s, S.mach, { reheat: S.reheat }), p = perfAt(S.s, S.mach, { reheat: S.reheat }); const ff = t * 1000 * p.tsfc; return ff > 0 ? 3000 / (ff * 60) : 0; };
const LESSON_LOCK = () => S.stage === 'lesson' && LES[PATH[S.lesson]] && LES[PATH[S.lesson]].lock && LES[PATH[S.lesson]].lock();

/* ---------- challenge engine ---------- */
function chReset(id) {
  CH.id = id; CH.part = 0; CH.done = TRY.has(id); CH.fb = ''; CH.d = {}; CH.hint = ''; CH.fbs = [];
  const L = LES[id]; if (L && L.init) L.init(CH.d);
  if (CH.done) CH.part = L.parts.length;
}
function curPart() { const L = LES[CH.id]; return L && !CH.done ? L.parts[CH.part] : null; }
function chTick(dt) {
  if (S.stage !== 'lesson' || S.lesson == null || S.lesson > 12) return;
  const id = PATH[S.lesson], L = LES[id]; if (!L || CH.id !== id) return;
  const p = curPart();
  if (p) {
    if (p.minStep != null && S.step < p.minStep) return;
    if (p.step != null && L.steps && S.step < p.step) return;
    let ok = false; try { ok = p.ok(CH.d, dt / 1000); } catch (e) {}
    const h = p.hint ? p.hint(CH.d, dt / 1000) : '';
    if (h !== CH.hint) { CH.hint = h; updateChal(); }
    if (ok) {
      CH.fbs = CH.fbs || []; let fb = ''; try { fb = p.fb(CH.d); } catch (e) {} CH.fb = fb; CH.fbs.push(fb);
      CH.part++; CH.hint = ''; CH.d.hold = 0;
      if (CH.part >= L.parts.length) { CH.done = true; markTry(id); }
      renderCaption(); return;
    }
  }
  updateChal();
}
function chalHTML() {
  const id = PATH[S.lesson], L = LES[id]; if (!L) return '';
  const p = curPart(), n = L.parts.length, ph = LAY.cls === 'phone';
  const nums = ph ? '<div class="nums in" id="nums"></div>' : '';
  if (!p) {
    const keep = ['a9', 'a10', 'a11', 'a12', 'a1', 'a8'].includes(id) ? (L.widget ? widgetHTML(L.widget) : '') : '';
    return `<section class="try done" id="chal" aria-label="Try it, done"><div class="tryh">${ico('tick')}<span class="tryk">Done</span>${n > 1 ? `<span class="tryn">${n} of ${n}</span>` : ''}</div><p class="fbk">${CH.fb && CH.fb !== 'Done.' ? CH.fb : 'You finished this challenge. Play on, or take the next lesson.'}</p>${keep}${nums}</section>`;
  }
  const prev = CH.fb && CH.part > 0 ? `<p class="prevfb">${ico('tick')}<span>${CH.fb}</span></p>` : '';
  if (p.step != null && S.step < p.step && L.steps) return `<section class="try todo wait" id="chal" aria-label="Try it"><div class="tryh">${ico('hand')}<span class="tryk">Try it</span>${n > 1 ? `<span class="tryn">${CH.part + 1} of ${n}</span>` : ''}</div>${prev}<p class="task">${p.task}</p><p class="pr" id="chpr">Press <b>Next step: ${esc(L.steps[p.step])}</b> to start.</p></section>`;
  const off = offTarget();
  const w = L.widget ? widgetHTML(L.widget) : '';
  const need = p.need ? needHTML(p.need) : '';
  return `<section class="try todo" id="chal" aria-label="Try it"><div class="tryh">${ico('hand')}<span class="tryk">Try it</span>${off ? `<button class="pb" type="button" data-act="putback">Put it back</button>` : n > 1 ? `<span class="tryn">${CH.part + 1} of ${n}</span>` : ''}</div>${prev}${id === 'a9' && w ? '' : `<p class="task">${p.task}</p>`}${w}${need}${nums}<p class="pr" id="chpr" aria-live="polite">${progText()}</p></section>`;
}
/* controls a task needs, placed inside the card (P1-5): a speed slider for lever tasks, a pointer for dial tasks */
function needHTML(k) {
  if (k === 'lever') { const u = uOfMach(S.mach); return `<div class="sl spd"><label for="w_mach">Flight speed</label><output id="w_macho">${machTxt()}</output><input id="w_mach" type="range" min="0" max="1000" step="1" value="${Math.round(u * 1000)}"></div>`; }
  if (k === 'dial') return `<p class="usedial${LAY.cls === 'phone' ? ' up' : ''}"><span class="ar" aria-hidden="true">${LAY.cls === 'phone' ? '↑' : '↓'}</span><span>Use the <b>dial</b> ${LAY.cls === 'phone' ? 'above' : 'below'}. Now: <b id="w_dialn">${esc(curName(S.s))}</b></span></p>`;
  if (k === 'both') return needHTML('lever') + needHTML('dial');
  return '';
}
const machTxt = () => `Mach ${S.mach.toFixed(2)} · ${fmtN(r10(kmh(S.mach)))} km/h`;
function progText() { const p = curPart(); if (!p) return ''; let t = ''; try { t = p.prog(CH.d); } catch (e) { t = ''; } return (CH.hint ? `<span style="color:var(--ink)">${CH.hint}</span> ` : '') + t; }
function updateChal() { const el = $('#chpr'); if (el && !el.closest('.wait')) { const t = progText(); if (el.innerHTML !== t) el.innerHTML = t; } }
function offTarget() { const id = PATH[S.lesson], L = LES[id]; if (!L || CH.done) return false; const a = Object.assign({}, L.arrive, L.stepCfg ? L.stepCfg(S.step) : {}); return a.s != null && Math.abs(S.s - a.s) > 1.2 && ['a2', 'a3', 'a8', 'a13'].includes(id); }

/* ---------- widgets inside the caption ---------- */
function widgetHTML(id) {
  const d = CH.d;
  if (id === 'a1') return `<div class="wg"><div class="sl"><label for="w_m">Air per second</label><output id="w_mo">${fmtN(d.m)} kg/s</output><input id="w_m" type="range" min="20" max="600" step="5" value="${d.m}"></div><div class="sl"><label for="w_v">Jet speed</label><output id="w_vo">${kmhOf(d.v)} km/h</output><input id="w_v" type="range" min="180" max="4320" step="36" value="${Math.round(d.v * 3.6)}"></div></div>`;
  if (id === 'a2' && S.step === 0 && !(d.order && d.order.length === 5)) {
    const chips = d.chips || (d.chips = ['Squeeze', 'Blow', 'Suck', 'Turn the shaft', 'Burn']);
    const ord = d.order || []; const need = ['Suck', 'Squeeze', 'Burn', 'Turn the shaft', 'Blow'];
    return `<div class="wg"><div class="slots">${need.map((n, i) => `<span class="slot${ord[i] ? ' filled' : ''}${d.pulse === i ? ' pulse' : ''}">${ord[i] ? esc(ord[i]) : i + 1}</span>`).join('')}</div><div class="chips2">${chips.map(c => `<button type="button" class="chp${ord.includes(c) ? ' used' : ''}" data-act="a2chip" data-v="${esc(c)}" ${ord.includes(c) ? 'disabled' : ''}>${esc(c)}</button>`).join('')}</div><p class="steplab">Tap the jobs in order.</p></div>`;
  }
  if (id === 'a3' && !CH.done) { const c = A3CLUES[d.ci || 0]; return c ? `<div class="wg"><p class="body" style="margin:0"><b>Clue ${(d.ci || 0) + 1}.</b> ${esc(c[0])}</p>${d.msg ? `<p class="steplab" style="margin-top:6px">${d.msg}</p>` : ''}</div>` : ''; }
  if (id === 'a9') { const dc = TL_DEC.find(x => x.at === S.step); if (!dc) return ''; const ch = TL.dec[dc.year]; return `<div class="wg"><p class="body" style="margin:0 0 8px"><b>${dc.year}.</b> ${esc(dc.q)}</p><div class="opts">${dc.o.map((o, i) => `<button type="button" class="opt2${ch != null ? (i === dc.r ? ' r' : i === ch ? ' w' : '') : ''}" data-act="a9dec" data-v="${i}" ${ch != null ? 'disabled' : ''}>(${'abc'[i]}) ${esc(o)}</button>`).join('')}</div>${ch != null ? `<p class="steplab" style="margin-top:8px;color:var(--ink)">${esc(dc.rev)}</p>` : ''}</div>`; }
  if (id === 'a11') return a11HTML();
  if (id === 'a8') return a8HTML();
  if (id === 'a12' && S.step <= 1) { const rh = `<div class="seg2" role="group" aria-label="Reheat"><button type="button" data-act="reheatset" data-v="0" aria-pressed="${!S.reheat}">Reheat off</button><button type="button" data-act="reheatset" data-v="1" aria-pressed="${S.reheat}">Reheat on</button></div>`;
    return S.step === 0 ? `<div class="wg">${rh}<div class="sl"><label for="w_thr">Nozzle throat area</label><output id="w_thro">${d.thr || 100}%</output><input id="w_thr" type="range" min="100" max="160" step="1" value="${d.thr || 100}"></div></div>` : `<div class="wg">${rh}</div>`; }
  if (id === 'a7' && S.step === 0) return `<div class="wg"><button class="btn-p ign" type="button" data-act="ignite" ${S.ignite ? 'disabled aria-pressed="true"' : ''}>${S.ignite ? 'Fuel is burning' : 'Ignite'}</button></div>`;
  if (id === 'a10') return `<div class="wg"><button class="btn-o" type="button" data-act="open" data-v="compare">Open the Compare view</button></div>`;
  if (id === 'a13') return G13.html();
  return '';
}
const A3CLUES = [['The hottest gas in the engine is here.', ['4'], 'Straight out of the fire and into the first turbine vanes.'], ['The highest pressure in the engine is here.', ['3'], "The compressor's last blade. The combustor loses a few per cent."],
  ['A bird sucked into the engine arrives here first.', ['2'], 'The fan face.'], ['Cold air that never saw the fire leaves here.', ['18', '13'], 'The bypass nozzle.'],
  ["The pilot's exhaust-temperature gauge is fed from here.", ['45', '5'], 'Between or just behind the turbines, where it is cool enough for a thermocouple to live. Nobody measures station 4 directly: it is calculated.'], ['Air the engine has not touched yet.', ['0'], 'Free stream, far ahead.']];
const A3WHY = { '0': 'Station 0 is the open air far ahead.', '1': 'Station 1 is the intake lip.', '2': 'Station 2 is the fan face.', '13': 'Station 13 is the fan exit on the bypass side.', '25': 'Station 25 sits between the compressors.', '3': 'Station 3 is the highest pressure, but not the hottest. The fire is still to come.', '4': 'Station 4 is the hottest point, straight out of the fire.', '45': 'Station 45 sits between the turbines.', '5': 'Station 5 is the turbine exit.', '8·9': 'Station 8 and 9 are the nozzle throat and exit.', '9': 'Station 9 is the nozzle exit.', '18': 'Station 18 is the bypass nozzle.' };
function a3Pin(id) {
  const d = CH.d, c = A3CLUES[d.ci || 0]; if (!c || CH.done) return;
  const right = c[1].includes(id);
  if (right) {
    let msg = c[2]; if ((d.ci || 0) === 3 && id === '13') msg = 'Close: 13 is where it starts its trip down the duct; it leaves at 18.';
    if (!d.missed) d.first = (d.first || 0) + 1;
    d.ci = (d.ci || 0) + 1; d.missed = 0; d.msg = `${ico('tick').replace('class="ico"', 'class="ico" style="width:16px;height:16px;vertical-align:-3px"')} Station ${esc(id)}. ${esc(msg)}`;
    const pin = $(`.pin[data-pin="${id}"]`); if (pin) { pin.classList.add('good'); setTimeout(() => pin.classList.remove('good'), 900); }
  } else { d.missed = 1; d.msg = esc(A3WHY[id] || 'Not this one.'); const pin = $(`.pin[data-pin="${id}"]`); if (pin && !S.reducedMotion) { pin.classList.add('shake'); setTimeout(() => pin.classList.remove('shake'), 340); } }
  renderCaption();
}
/* a11: the shafts widget */
const A11W = { lay: 'one', n1: 8000, nA: 4000, nB: 16000, nM: 9000, ratio: 3 };
function a11Calc() {
  const w = A11W, rpm = n => 2 * Math.PI * n / 60;
  let fan, core, turb, mid = null;
  if (w.lay === 'one') { fan = w.n1; core = w.n1; turb = w.n1; }
  else if (w.lay === 'gear') { turb = w.nA; fan = w.nA / w.ratio; core = w.nB; }
  else { fan = w.nA; turb = w.nA; core = w.nB; if (w.lay === 'three') mid = w.nM; }
  const Uf = rpm(fan) * 1.03, Uc = rpm(core) * .28, st = Math.ceil(420000 / (1.5 * Math.pow(rpm(turb) * .45, 2)));
  const ok = [Uf <= 400, Uc >= 400, st <= 4]; const Um = mid != null ? rpm(mid) * .38 : null; if (Um != null) ok.push(Um >= 300 && Um <= 450);
  return { Uf, Uc, st, Um, ok, all: ok.every(Boolean) && w.lay === 'gear' };
}
function a11HTML() {
  const w = A11W, c = a11Calc();
  const sl = (k, l, a, b, v) => `<div class="sl"><label for="w_${k}">${l}</label><output id="w_${k}o">${fmtN(v)} rpm</output><input id="w_${k}" type="range" min="${a}" max="${b}" step="100" value="${v}"></div>`;
  const sls = w.lay === 'one' ? [sl('n1', 'Shaft speed', 2000, 20000, w.n1)] : [sl('nA', 'Fan shaft', 2000, 12000, w.nA)].concat(w.lay === 'three' ? [sl('nM', 'Middle', 4000, 14000, w.nM)] : [], [sl('nB', 'Core', 8000, 25000, w.nB)]);
  /* round 2: sliders side by side and the three verdicts as tiles, so even the geared layout fits without scrolling */
  return `<div class="wg a11"><div class="seg2 g4 row" role="group" aria-label="Layout">${[['one', '1 shaft', 'One shaft'], ['two', '2 shafts', 'Two shafts'], ['three', '3 shafts', 'Three shafts'], ['gear', 'Geared', 'Two shafts and a gearbox']].map(([k, l, al]) => `<button type="button" data-act="a11lay" data-v="${k}" aria-pressed="${w.lay === k}" aria-label="${al}">${l}</button>`).join('')}</div>
  <div class="sls n${sls.length}">${sls.join('')}</div>
  ${w.lay === 'gear' ? `<div class="gearr"><span class="gl">Gear</span><div class="seg2" role="group" aria-label="Gear ratio">${[2.5, 3, 3.5].map(r => `<button type="button" data-act="a11ratio" data-v="${r}" aria-pressed="${w.ratio === r}">${r} : 1</button>`).join('')}</div></div>` : ''}
  <div id="a11ind" class="indt n${c.Um != null ? 4 : 3}">${a11Ind(c)}</div></div>`;
}
function a11Ind(c) {
  const t = (ok, l, v, x) => `<div class="it${ok ? ' ok' : ''}" aria-label="${l}: ${v}, ${ok ? 'happy' : 'unhappy'}">${ico(ok ? 'tick' : 'cross')}<b>${l}</b><span>${v}${x || ''}</span></div>`;
  return t(c.ok[0], 'Fan tips', fmtN(c.Uf) + ' m/s', c.Uf > 340 * 1.2 ? '<em>supersonic</em>' : '') + t(c.ok[1], 'Core tips', fmtN(c.Uc) + ' m/s') + (c.Um != null ? t(c.ok[3], 'Middle tips', fmtN(c.Um) + ' m/s') : '') +
    t(c.ok[2], 'Turbine', `${c.st} stage${c.st === 1 ? '' : 's'}`, ` <span class="discs${c.ok[2] ? '' : ' bad'}" aria-hidden="true">${'<i></i>'.repeat(Math.min(c.st, 10))}</span>`);
}
function a11Update() {
  const c = a11Calc(), d = CH.d, w = A11W;
  const msgs = { one: 'Slow enough for the fan is hopeless for the compressor. Try another layout.', two: 'This is a real engine: it works. But count the turbine stages. Real two-shaft engines accept six or seven, and a fan that is a little fast.', three: "The third shaft makes the compressors happier and the engine shorter and stiffer. The fan's turbine is still slow." };
  d.msg = msgs[w.lay] || (c.all ? 'All happy.' : 'Turn the fan-turbine fast and gear the fan down.');
  if (c.all) { d.allHappy = 1; d.U = Math.round(c.Uf); d.n = c.st; d.n2 = Math.ceil(420000 / (1.5 * Math.pow(2 * Math.PI * (w.nA / w.ratio) / 60 * .45, 2))); }
  const el = $('#a11ind'); if (el) el.innerHTML = a11Ind(c);
  updateChal();
}
/* a8 */
const A8W = { order: ['Run the APU', 'Plug into the airport\'s power and air', 'Keep one main engine idling'], opr: 12, boil: false };
function a8Calc() { const p = perfKey(KEYS_PHYS[0], 0, { core: { opr: A8W.opr, T4: 1500, k: .75 } }); let eta = 3.6e6 / (p.psfc * 43) / 1000 * 100 / 100; eta = 3.6e6 / (p.psfc * 43e3) * 100; const tot = A8W.boil ? eta + (100 - eta) * .34 : eta; return { eta: tot, Tex: p.Tcore - 273 }; }
function a8HTML() {
  const d = CH.d;
  if (!d.rankOK) return `<div class="wg"><div class="rank">${A8W.order.map((o, i) => `<div class="ri"><span>${i + 1}. ${esc(o)}</span><button type="button" data-act="a8up" data-v="${i}" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" data-act="a8dn" data-v="${i}" aria-label="Move down" ${i === 2 ? 'disabled' : ''}>↓</button></div>`).join('')}</div><button class="btn-o" type="button" data-act="a8check" style="margin-top:8px">Check</button></div>`;
  const c = a8Calc(); d.eta = c.eta; d.Tex = c.Tex;
  return `<div class="wg"><div class="bars2">${[['Main engine idling', 290], ['APU', 90], ['Ground power', 0]].map(([l, v]) => `<div class="b"><span>${l}</span><span class="t"><i style="width:${v / 2.9}%"></i></span><span>about ${v} kg</span></div>`).join('')}</div>
  <div class="sl"><label for="w_opr">Pressure ratio</label><output id="w_opro">${A8W.opr}</output><input id="w_opr" type="range" min="4" max="45" step="1" value="${A8W.opr}"></div>
  <div class="seg2" role="group"><button type="button" data-act="a8boil" aria-pressed="${A8W.boil}">Send the exhaust through a boiler: ${A8W.boil ? 'on' : 'off'}</button></div></div>`;
}
/* a13: the cutaway game */
const G13 = {
  ROUNDS: [['tap', 'propulsor', 'fan', 'Makes most of the thrust.'], ['tap', 'compressor', 'low-pressure compressor', 'Rides behind the fan on the same shaft, giving the core a head start.', 'gBooster'], ['tap', 'compressor', 'high-pressure compressor', 'Nine stages here; watch the blades shrink.', 'gHPC'], ['tap', 'combustor', 'combustor', 'The only module with no spinning parts.'], ['tap', 'hpTurbine', 'high-pressure turbine', "The hardest-working metal on Earth: each blade passes about as much power as a racing car's engine."], ['tap', 'lpTurbine', 'low-pressure turbine', 'Many stages, because it turns slowly with the fan.'],
    ['name', 'gearbox', 'The gearbox', 'Lets the fan turn three times slower than its turbine.', 3, ['The gearbox', 'The combustor', 'The fan case']], ['name', 'flameHolder', "The afterburner's flame holders", "Sheltered spots where the afterburner's flame can hang on.", 5, ["The afterburner's flame holders", 'The mixer', 'The bypass duct']], ['name', 'lpTurbine', 'The free power turbine', 'Joined to the core only by gas.', 1, ['The free power turbine', 'The gearbox', 'The high-pressure turbine']],
    ['shaft', 'propulsor', "the fan's shaft", 'The fan rides the low-pressure shaft.'], ['shaft', 'hpTurbine', "the core's shaft", 'The HP turbine drives the HP compressor on the core shaft.'], ['shaft', 'combustor', "neither: it doesn't turn", 'The combustor is bolted to the casing.']],
  MYS: [[6, 'Turbojet', 'No passage around the core; one shaft: turbojet.'], [3, 'Geared turbofan', 'A wide bypass duct, a small gearbox behind the fan: geared turbofan.'], [1, 'Turboprop', 'A propeller far bigger than the core, a reduction gearbox: turboprop.'], [5, 'Low-bypass with afterburner', 'A thin bypass duct and a long jet pipe with flame holders: low-bypass with afterburner.']],
  cur(d) { d.q = d.q || this.ROUNDS.map((_, i) => i); return d.q[0]; },
  ptext(d) { if ((d.named || 0) >= 12) return 'Twelve of twelve.'; const r = this.ROUNDS[this.cur(d)]; const msg = d.msg ? d.msg + ' ' : ''; if (r[0] === 'tap') return msg + `Tap the <b>${r[2]}</b>.`; if (r[0] === 'name') return msg + 'Which part is lit?'; return msg + `Which shaft does the lit part ride on?`; },
  stage(d) { const r = this.ROUNDS[this.cur(d)]; if (!r) return; if (r[0] === 'name') { setDial(r[4], { animate: 600 }); } else if (Math.abs(S.s - 4) > .05) setDial(4, { animate: 600 }); APP.lit = r[0] === 'tap' ? null : r[1]; },
  answer(d, v) {
    const i = this.cur(d), r = this.ROUNDS[i]; const right = r[0] === 'tap' ? v === r[1] : v === r[2];
    if (right) { d.q.shift(); d.named = (d.named || 0) + 1; d.streak = (d.streak || 0) + 1; d.msg = `${ico('tick').replace('class="ico"', 'class="ico" style="width:16px;height:16px;vertical-align:-3px"')} ${r[3]}${r[0] === 'tap' && r[1] === 'lpTurbine' ? ' <i>Simplified: the real engine has more stages here.</i>' : ''}`; }
    else { d.q.push(d.q.shift()); d.streak = 0; d.msg = `Not quite. ${r[0] === 'tap' ? 'The ' + r[2] + ': ' : ''}${r[3]}`; }
    if ((d.named || 0) < 12) this.stage(d); else APP.lit = null;
    renderCaption();
  },
  html() {
    const d = CH.d;
    if ((d.named || 0) < 12) { const r = this.ROUNDS[this.cur(d)]; if (r[0] === 'tap') return ''; const opts = r[0] === 'name' ? r[5] : ["the fan's shaft", "the core's shaft", "neither: it doesn't turn"]; return `<div class="wg"><div class="opts">${opts.map(o => `<button type="button" class="opt2" data-act="g13" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`; }
    if ((d.mi || 0) < 4) { const order = d.mo || (d.mo = [2, 0, 3, 1]); const m = this.MYS[order[d.mi || 0]]; return `<div class="wg"><div style="color:var(--ink-2)">${silhouetteSVG(m[0], 240, 110)}</div><div class="opts">${this.MYS.map(x => x[1]).map(o => `<button type="button" class="opt2" data-act="g13m" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>${d.mmsg ? `<p class="steplab" style="margin-top:6px;color:var(--ink)">${d.mmsg}</p>` : ''}</div>`; }
    return '';
  }
};

/* ---------- arriving at a lesson ---------- */
function lessonArrive(i, step) {
  const id = PATH[i], L = LES[id]; if (!L) return;
  const a = Object.assign({ reheat: false, stations: false, spools: false, exploded: false, ghost: false, swap: null, rail: 'family', load: 'rotor', core: 'today' }, L.arrive, L.stepCfg ? L.stepCfg(step || 0) : {});
  S.reheat = !!a.reheat; APP_RH.target = S.reheat ? 1 : 0; S.stations = !!a.stations; S.spools = !!a.spools; S.exploded = !!a.exploded; S.ghost = !!a.ghost; S.swap = a.swap || null; S.rail = a.rail; S.load = a.load; S.core = a.core;
  S.pose = a.pose || 'whole'; S.selPin = null; S.ignite = false;
  if (a.year) S.year = a.year;
  if (a.from != null && !(step > 0)) { setDial(a.from, { animate: 0 }); }
  if (a.s != null) setDial(a.s, { animate: a.from != null ? 2200 : 1200 });
  if (a.mach != null) setMach(a.mach, { animate: 1200 });
  if (a.stations) APP.a3seen = 1;
  if (S.exploded) { EXPL.target = 1; }
  else EXPL.target = 0;
  if (id === 'a13') G13.stage(CH.d);
  if (id === 'a9') TL.yi = step || 0;
}
function stepCfg(i) {
  const id = PATH[S.lesson], L = LES[id]; if (!L || !L.stepCfg) return;
  const a = L.stepCfg(i);
  if (a.pose) S.pose = a.pose; if (a.load) S.load = a.load; if (a.spools != null) S.spools = a.spools; if (a.reheat != null) { S.reheat = a.reheat; APP_RH.target = S.reheat ? 1 : 0; }
  if ('swap' in a) S.swap = a.swap; if (a.core) S.core = a.core; if (a.year) { S.year = a.year; TL.yi = i; }
  if (a.s != null) setDial(a.s, { animate: S.reducedMotion ? 0 : 1200 });
  if (a.mach != null) setMach(a.mach, { animate: 1200 });
}
