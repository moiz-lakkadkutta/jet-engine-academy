/* ================================================================
   01 core: switches, data, storage, state, ramp, stops, next-up
   ================================================================ */
const W_ = window, D_ = document;
const SW = (() => {
  const o = {};
  const add = s => String(s || '').replace(/^[?#]/, '').split(/[&,;]/).forEach(p => {
    if (!p) return; const m = p.match(/^([a-z]+)(?:[=-](.*))?$/i); if (!m) return;
    o[m[1].toLowerCase()] = m[2] === undefined ? '1' : decodeURIComponent(m[2]);
  });
  try { const h = location.hash; if (/^#(proof|nogl|debug|rm|nointro|tier|stop|th|heat|explode|course|module|concept|theme|detail|xk|part|cond|phys|pcard|units|dt|exp)/.test(h)) add(h); } catch (e) {}
  if (W_.__JET_PROOF) o.proof = '1';
  if (W_.__JET_OPTS) Object.assign(o, W_.__JET_OPTS);
  return o;
})();
const PROOF = SW.proof === '1';
const DEBUG = SW.debug === '1';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r) => (r || D_).querySelector(s);
const $$ = (s, r) => Array.from((r || D_).querySelectorAll(s));
const fmtInt = n => Math.round(n).toLocaleString('en-GB');
const now = () => (W_.performance && performance.now) ? performance.now() : Date.now();
const errlog = [];
const safe = (name, f) => { try { return f(); } catch (e) { errlog.push(name + ': ' + (e && e.message)); try { console.error('[jet] ' + name, e); } catch (_) {} } };

/* ---------- data ---------- */
const LV = ['', 'Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD'];
const MOD = {}; MODS.forEach(([k, name, tag, hook]) => MOD[k] = { k, name, tag, hook, ids: [] });
const NODES = CONS.map(([id, m, l, name, pre, sum, an, ho], i) => ({ id, m, l, name, pre: pre ? pre.split(' ') : [], sum, an, ho, i, kids: [] }));
const BY = {}; NODES.forEach(n => { BY[n.id] = n; MOD[n.m].ids.push(n.id); });
NODES.forEach(n => n.pre.forEach(p => BY[p] && BY[p].kids.push(n.id)));
const LEGS = [
  ['First steps', "What an engine is, and the tools you'll need", 'A F'],
  ['Core science', 'How air, heat and metal behave', 'T X'],
  ['Engine core', 'The cycle, the blades and the fire', 'C M B'],
  ['Hot section and structure', 'Staying cool and staying in one piece', 'H S'],
  ['Integration', 'The doorways and the brain', 'I K'],
  ['Life and future', 'Keeping engines healthy, and what comes next', 'O N']
].map(([t, p, ks]) => ({ t, p, ks: ks.split(' ') }));
const LEGOF = {}, LEGPOS = {}; LEGS.forEach((g, i) => g.ks.forEach((k, j) => { LEGOF[k] = i; LEGPOS[k] = j; }));
const ROUTE = LEGS.flatMap(g => g.ks);

/* ---------- storage ---------- */
let storageOK = true;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { storageOK = false; return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { storageOK = false; } }
};
try { localStorage.setItem('jet-tree-probe', '1'); localStorage.removeItem('jet-tree-probe'); } catch (e) { storageOK = false; }

let learned = new Set();
try { const a = JSON.parse(store.get('jet-tree-learned') || '[]'); if (Array.isArray(a)) a.forEach(id => { if (BY[id]) learned.add(id); }); } catch (e) {}
const PROFS = { new: ['New to this', "I'll assume nothing and keep to the essentials.", 0, 2], student: ['Student', "I'll assume school physics and take you to MSc level.", 2, 4], research: ['Researcher', "I'll assume a degree and show everything, including open research questions.", 3, 5] };
const saveLearned = () => store.set('jet-tree-learned', JSON.stringify([...learned]));

/* ---------- state (single source of truth) ---------- */
const S = {
  layer: 'stage', stage: 'overview', stop: null,
  exploded: false, heat: false, throttle: 1,
  course: null, search: false,
  profile: PROFS[store.get('jet-tree-prof')] ? store.get('jet-tree-prof') : 'new',
  webgl: false, tier: 'medium', reducedMotion: false,
  xk: 0, xsel: null, xspool: store.get('jet-tree-xspool') !== '0',
  detail: SW.detail === '1' || store.get('jet-tree-detail') === '1',
  cond: SW.cond === 'cruise' || SW.cond === 'takeoff' ? SW.cond : (store.get('jet-tree-cond') === 'cruise' ? 'cruise' : 'takeoff'),
  phys: null, pcard: false,
  units: SW.units === 'eng' || SW.units === 'plain' ? SW.units : (store.get('jet-tree-units') || (store.get('jet-tree-prof') === 'research' ? 'eng' : 'plain'))
};
let tourMax = (() => { const v = store.get('jet-tree-tour'); return v === 'done' ? 'done' : (v != null && !isNaN(+v) ? clamp(+v, 0, 7) : null); })();
const introSeen = store.get('jet-tree-intro') === '1';
try { S.reducedMotion = SW.rm === '1' || !!(W_.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

/* ---------- temperature ramp ---------- */
const RAMP = [[0, '#3f9cff'], [.15, '#8fd0ff'], [.37, '#ffd9a0'], [.60, '#ff9a3c'], [.82, '#ff4f00'], [1, '#fff1d6']]
  .map(([t, h]) => [t, parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const tOfT = T => clamp((T - 15) / 1585, 0, 1);
function rampRGB(t) {
  t = clamp(t, 0, 1);
  for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) {
    const a = RAMP[i - 1], b = RAMP[i], k = (t - a[0]) / (b[0] - a[0]);
    return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)];
  }
  return RAMP[RAMP.length - 1].slice(1);
}
const rampCSS = (t, a) => { const c = rampRGB(t).map(Math.round); return a == null ? `rgb(${c})` : `rgba(${c},${a})`; };

/* ---------- the eight stops ---------- */
const STOPS = [
  { id: 'inlet', name: 'Inlet', x: -4.7, title: 'The engine takes a breath',
    body: 'At take-off this engine swallows more than a tonne of air every second. The smooth, rounded lip is there to guide that air in gently, so the fan behind it meets a calm, even flow and not a gusty mess.',
    like: 'The flared bell of a trumpet. Shape the opening well and the air slips in smoothly.',
    tryIt: 'Drag round to the front and look straight down the intake. That spiral on the nose tells ground crew the fan is turning.',
    foot: 'Numbers come from a live calculation of a generic large engine, rounded.', deeper: ['I'],
    tryAct: { label: 'Look down the intake', kind: 'look', az: 86, el: 2 } },
  { id: 'fan', name: 'Fan', x: -3.0, title: 'The fan does most of the pushing',
    body: 'Here is the surprise. About nine-tenths of the air never goes near the fire. The fan pushes it straight down the outer duct and out the back, and that gentle shove on a huge amount of air makes most of the thrust. Only the inner tenth carries on into the core.',
    like: 'Rowing with a big oar beats splashing with a spoon. Move lots of air gently.',
    tryIt: 'Turn on Heat view. See how the outer stream stays blue all the way to the exit.', deeper: ['M', 'A'],
    tryAct: { label: 'Turn on Heat view', labelOn: 'Turn off Heat view', kind: 'heat' } },
  { id: 'compressor', name: 'Compressor', x: -0.2, title: 'Squeezed forty times over',
    body: "Row after row of small spinning blades each squeeze the air a little more. Look how the blades shrink towards the back: the same air now fits in a fraction of the space. Squeezing alone heats it to more than 600 °C, and we haven't burned a drop of fuel yet.",
    like: 'A bicycle pump getting hot in your hand as you pump.',
    tryIt: 'Pull the thrust lever down to Idle and watch the pressure fall from 40 times to about 4. Then push it back.', deeper: ['M', 'T'],
    tryAct: { label: 'Pull back to idle', kind: 'sweep', sweep: 'idle' } },
  { id: 'combustor', name: 'Combustor', x: 0.6, title: 'Fire in a hurricane',
    body: "Now we add fuel, as a fine mist, and burn it. The gas reaches about 1,600 °C, hotter than the melting point of the metal around it. Notice that the pressure hardly changes: the fire's job is to add energy, not squeeze.",
    like: 'Keeping a candle lit in a hurricane, by sheltering the flame and feeding in air a little at a time.',
    tryIt: 'Push the lever to Take-off and watch the flame brighten. That is a few litres of fuel every second.', deeper: ['B'],
    tryAct: { label: 'Push to take-off', kind: 'sweep', sweep: 'takeoff' } },
  { id: 'turbine', name: 'Turbine', x: 2.65, title: 'The turbine takes its share',
    body: 'The hot gas rushes through the turbine and spins it, like wind through a windmill. That spin is what drives the fan and compressor at the front. The first blades sit in gas hotter than their own melting point, and survive because cool air flows inside them and out through tiny holes.',
    like: 'A windmill in a hurricane of fire, wearing an oven glove and blowing on itself to stay cool.',
    tryIt: 'Look at the change under each number. The gas has given up about 1,000 °C and nearly all its pressure since the combustor. That energy went into the shafts.', deeper: ['H', 'X'] },
  { id: 'nozzle', name: 'Nozzle', x: 3.4, title: "Out the back, and that's the push",
    body: 'What is left of the hot gas leaves through the nozzle at more than 400 metres a second, wrapped in the cooler stream from the fan. Throwing all that air backwards is what pushes the aircraft forwards. That is all thrust is.',
    like: 'Let go of an untied balloon. Air rushes out one way and the balloon flies the other.',
    tryIt: 'Orbit round to look up the tailpipe at the turbine you just left.', deeper: ['I', 'C'],
    tryAct: { label: 'Look up the tailpipe', kind: 'look', az: -82, el: 4 } },
  { id: 'shafts', name: 'Shafts', x: null, title: 'Two shafts, one inside the other',
    body: "I've hidden the casings so you can see the backbone. The blue set is the fan, the small booster behind it and the turbine that drives them both. The amber set is the compressor and its own turbine, spinning about four times faster on a hollow shaft around the first. Nothing else connects them: each turbine simply drives whatever is on its shaft.",
    like: 'A washing machine on its spin cycle, except it must run smoothly at ten thousand turns a minute for years.',
    tryIt: 'Pull the lever to idle. The fan drops to under a third of its speed. The core keeps more than half.', deeper: ['S'],
    tryAct: { label: 'Sweep the lever', kind: 'sweep', sweep: 'idle' } },
  { id: 'control', name: 'Control', x: null, title: 'The brain on the side',
    body: "This box is the engine's computer, called a FADEC. You ask for thrust with the lever, and it decides exactly how much fuel to send, many times a second, while watching dozens of sensors so that nothing gets too hot or spins too fast. It sits out here on the fan case because this is the coolest place on the engine.",
    like: 'Cruise control in a car. You say how fast, and it works the pedal, smoothly and never past the limits.',
    tryIt: "Move the thrust lever. You have just done the FADEC's job request: watch the fuel flow follow.", deeper: ['K'],
    tryAct: { label: 'Sweep the lever', kind: 'sweep', sweep: 'idle' } }
];
const PARTS = STOPS.map(s => s.id);

/* readouts (§6.3, physics.md 2.2): every number is a read of PH.at(th), the one solved point; th in 0..1 */
const tempAtStop = (i, th) => PH.at(th).view.stops[i].T;
const presAtStop = (i, th) => PH.at(th).view.stops[i].P;
const roundT = T => Math.abs(T) > 100 ? Math.round(T / 10) * 10 : Math.round(T);
const roundP = P => P < 10 ? Math.round(P * 10) / 10 : Math.round(P);
function readouts(i, th) {
  if (i == null) return null;
  const pt = PH.at(th), q = pt.perf, cr = pt.condId === 'cruise';
  if (i <= 5) {
    const T = roundT(pt.view.stops[i].T), P = roundP(pt.view.stops[i].P);
    const pr = i === 0 && cr ? { v: P, pre: '~', unit: '×', label: 'Pressure, from speed alone', sl: 'pressure, from speed alone', dec: 1 }
      : P <= 1.0001 ? { v: 1, pre: '', unit: '×', label: i === 5 ? 'Pressure, back to outside' : 'Pressure, same as outside', sl: i === 5 ? 'pressure, back to outside' : 'pressure, same as outside', dec: 0 }
      : { v: P, pre: '~', unit: '×', label: 'Pressure', sl: 'pressure', dec: P < 10 ? 1 : 0 };
    return [{ v: T, pre: '~', unit: '°C', label: 'Air temperature', sl: '', dec: 0, sep: 1 }, pr, signature(i, pt)];
  }
  if (i === 6) return [{ v: rpm50(q.N1), pre: '~', unit: 'rpm', label: 'Fan shaft', sl: 'fan', dec: 0, sep: 1 },
                       { v: rpm50(q.N2), pre: '~', unit: 'rpm', label: 'Core shaft', sl: 'core', dec: 0, sep: 1 }];
  const pct = Math.round(100 * q.F / PH.ref.perf.F), F = q.F / 1000;
  return [{ v: F < 0.5 ? 0 : F, pre: F < 0.5 ? '~' : '', unit: 'kN', label: F < 0.5 ? 'Thrust, about zero' : `Thrust, ${pct}% of take-off`, sl: 'thrust', dec: 0, sep: 1 },
          { v: q.fuelLps, pre: '', unit: 'L/s', label: 'Fuel flow', sl: 'fuel', dec: q.fuelLps < 1 ? 2 : 1 },
          { txt: pt.limit || 'your lever', label: 'Held by', sl: 'held by', v: 0, dec: 0 }];
}
/* change since the previous stop (air stops 1..5 only) */
function roDeltas(i, th) {
  if (i == null || i < 1 || i > 5) return null;
  const pn = 'since the ' + STOPS[i - 1].name.toLowerCase();
  const T0 = roundT(tempAtStop(i - 1, th)), T1 = roundT(tempAtStop(i, th)), P0 = roundP(presAtStop(i - 1, th)), P1 = roundP(presAtStop(i, th));
  const dT = T1 - T0, dP = P1 - P0;
  const t = Math.abs(dT) / Math.max(T0, T1, 1) < .01 ? { dir: '', txt: 'unchanged ' + pn, sr: 'unchanged' } : { dir: dT > 0 ? 'up' : 'dn', txt: `${fmtInt(Math.abs(dT))} °C ${pn}`, sr: `${dT > 0 ? 'up' : 'down'} ${fmtInt(Math.abs(dT))} degrees ${pn}` };
  const ad = roundP(Math.abs(dP));
  const p = Math.abs(dP) / Math.max(P0, P1, 1) < .06 ? { dir: '', txt: 'almost unchanged', sr: 'almost unchanged' } : { dir: dP > 0 ? 'pu' : 'pd', txt: `${ad}× ${pn}`, sr: `${dP > 0 ? 'up' : 'down'} ${ad} times ${pn}` };
  return [t, p];
}
/* one colour per stop (item 14) */
function stopColour(i, th) { if (i == null) return '#f4f1ea'; if (i === 6) return '#7fb2ff'; if (i === 7) return '#f4f1eab8'; return rampCSS(tOfT(tempAtStop(i, th))); }
const detentName = v => v >= 95 ? 'Take-off' : v >= 75 ? 'Climb' : v >= 40 ? 'Cruise' : 'Idle';

/* module homes on the engine (§2.9) */
const MODHOME = {
  F: { stop: null }, A: { stop: null }, T: { stop: 2, r: [[-2.98, -0.15]] }, C: { stop: null, heat: true },
  I: { stop: 0, r: [[-5.0, -3.9], [2.7, 4.5]] }, M: { stop: 2, r: [[-3.8, -0.15]] }, B: { stop: 3, r: [[-0.15, 1.0]] },
  H: { stop: 4, r: [[1.0, 2.7]] }, X: { stop: 4, r: [[1.0, 2.7]] }, S: { stop: 6, shafts: true }, K: { stop: 7, fadec: true },
  O: { stop: null, exploded: true }, N: { stop: 1, r: [[-3.8, -2.2]] }
};
/* module deep dives (empty until they are written). Shape:
   DIVES.F = { title: 'Foundations', mins: 25, blurb: '...', href: '#dive-f' or 'https://...' }
   Modules without an entry render nothing. */
const DIVES = Object.assign({}, W_.__JET_DIVES || {});
const diveProg = k => { const v = parseFloat(store.get('jet-dive-' + k)); return isNaN(v) ? 0 : clamp(v, 0, 1); };
const isPlainHome = k => { const h = MODHOME[k]; return h.stop == null && !h.heat && !h.exploded; };

/* ---------- next up (§5.8) ---------- */
function nextUp(n, prof, learnedSet) {
  prof = prof || S.profile; learnedSet = learnedSet || learned;
  const assumed = PROFS[prof][2], ceil = PROFS[prof][3];
  const known = id => learnedSet.has(id) || BY[id].l <= assumed;
  const c = NODES.filter(x => !known(x.id) && x.pre.every(p => known(p) || BY[p].l === 1))
    .sort((a, b) => LEGOF[a.m] - LEGOF[b.m] || a.l - b.l || LEGPOS[a.m] - LEGPOS[b.m] || a.i - b.i);
  const pref = c.filter(x => x.l <= ceil), list = pref.length ? pref : c;
  const out = [], per = {};
  for (const x of list) { if ((per[x.m] || 0) >= 2) continue; per[x.m] = (per[x.m] || 0) + 1; out.push(x); if (out.length >= n) break; }
  return out;
}
function modStats(k) { const ids = MOD[k].ids; const done = ids.filter(id => learned.has(id)).length; return { total: ids.length, done }; }
function trailOrder(k) { return MOD[k].ids.map(id => BY[id]).sort((a, b) => a.l - b.l || a.i - b.i); }

/* ---------- "Real vs simplified" notes (accuracy pass A6). out: [label, pin id or null] ---------- */
const NOTE_FOOT = "A generic engine, not any one maker's. Numbers come from a live calculation of a generic large engine, rounded.";
const REAL = [
  { yes: ['A rounded lip and a short duct that steady the air before it meets the fan.', 'The size: a fan about 3 m across, taking in over a tonne of air a second at take-off.'],
    simp: ['A real intake is not perfectly round. Its lip is thicker at the bottom and the whole intake tilts down a few degrees to face the oncoming air.', 'The flow lines show the path and the temperature. They are not a measurement of the real flow.'],
    out: [['Acoustic lining', 'lining'], ['Ice protection for the lip', null], ['The pylon that hangs the engine from the wing', null]] },
  { yes: ['Eighteen wide, swept blades, twisted 47° from root to tip because the tip moves about three and a half times faster than the root.', 'About nine parts in ten of the air goes round the core. Engineers call that a bypass ratio of about 9 to 1.', 'At take-off the blade tips travel faster than sound.'],
    simp: ['Real blades are hollow titanium or carbon fibre with a metal leading edge. Ours are solid and all share one smooth shape.', 'The gap between the blade tips and the case is drawn wider than the real few millimetres.'],
    out: [['Thrust reverser', 'cascade'], ['The soft lining the tips rub into', null], ['How each blade locks into the disc', null]] },
  { yes: ['Three booster stages on the fan shaft, then nine stages on the faster core shaft. Each stage is a spinning row followed by a fixed row.', 'The passage shrinks to a fifth of its area through the nine core stages, because the air is getting denser.', 'Forty to one is typical of a large modern engine. The newest reach 50 or 60 to one.'],
    simp: ['Blade counts are believable, not copied from a real engine, and every row uses one of two blade shapes.', 'The last rows are drawn slightly taller than real ones, which are only about 3 cm high.', 'The lever now follows a real cycle calculation, with one shortcut: every part keeps nearly the same efficiency at all powers.', 'A real engine loses more at idle, and moves its vanes and valves to cope.'],
    out: [['Variable vanes', 'vsv'], ['Bleed valves', 'vbv'], ['Air tapped off for the cabin and for cooling', 'offtake']] },
  { yes: ['One ring-shaped chamber with 18 fuel nozzles. Only about a third of the air burns straight away. The rest cools the walls and thins the gas.', 'Pressure falls by only about 5 per cent across it.', '1,600 °C is the gas leaving for the turbine at take-off. The heart of the flame is hotter still, above 2,000 °C.'],
    simp: ['It is drawn about twice its true size so you can see inside. A real one is only about as long as your forearm.', 'The flames are tidy cones. Real flames are a swirling, turbulent ring.'],
    out: [['Thousands of small cooling holes in the liner', null], ['Igniters', 'igniter'], ['Fuel manifold', 'manifold']] },
  { yes: ['Two stages drive the core compressor. Five larger stages drive the fan and booster. Each stage has fixed vanes first, to aim the gas at the blades.', 'The gas arrives hotter than the melting point of the blades and leaves about 1,000 °C cooler. That drop is the energy the turbine has taken out.'],
    simp: ['Our blades are solid and smooth. A real first-stage blade is a hollow single crystal of nickel alloy with a ceramic coat and hundreds of cooling holes.', 'The first-stage blades are drawn about one and a half times their true height.', 'Real low-pressure stages have more, thinner blades, joined at their tips by a ring.'],
    out: [['Cooling holes', 'holes'], ['Air passages inside the blades and discs', null], ['Case cooling that controls the tip gap', null]], blade: true },
  { yes: ['Two separate streams leave: a hot core jet at more than 400 m/s inside a cooler, slower fan stream at under 300 m/s.', 'Both nozzles are plain narrowing ducts. An airliner engine has no moving nozzle parts and no afterburner.'],
    simp: ['The glowing plumes are there so you can see the jets. Real exhaust is almost invisible.', '"1x pressure" means the gas has expanded all the way back to outside pressure.', 'At cruise the fan stream leaves at the speed of sound with pressure to spare. Engineers call that a choked nozzle.'],
    out: [['Thrust reverser, which turns the fan stream on landing and leaves the hot jet alone', 'cascade'], ['The pylon and its fairings', null], ['Sawtooth nozzle edges that some engines use to cut noise', null]] },
  { yes: ['Two shafts with nothing mechanical joining them. At take-off the fan shaft turns at about 2,600 rpm and the core shaft at about 10,500.', 'The fan shaft also carries the three booster stages.', 'Some engines add a third shaft, or a gearbox so the fan can turn more slowly.'],
    simp: ['The shafts are plain tubes. Real ones are stepped, splined and bolted to the discs through cones.', 'Five bearings are shown bare. Real ones sit in sealed, oil-fed chambers held by frames that cross the gas path.', 'The shafts are drawn turning far slower than life, and the core is drawn three times faster than the fan. The true ratio is four.'],
    out: [['Seals', 'seals'], ['The oil system', null], ['The shaft that drives the accessory gearbox', 'agb']] },
  { yes: ['A FADEC is two computers in one box. Each can run the engine alone, so one fault never stops it.', 'It sits on the fan case because that is the coolest place on the engine.', 'It does more than meter fuel. It also moves the variable vanes and the bleed valves.', 'It holds the engine inside limits. Here there are two: gas temperature and fan speed.'],
    simp: ['One box and two cables stand in for the computer, hundreds of metres of wiring, dozens of sensors, a fuel metering unit and many valves.', 'Fuel flow is a round figure: about 3 litres a second at take-off and under a fifth of a litre at idle. The idle figure is optimistic: see the compressor\'s note.'],
    out: [['Accessory gearbox, starter, generator and pumps', 'agb'], ['Fuel, oil and hydraulic pipes', null], ['The sensors themselves', null]] }
];
REAL.forEach((r, i) => STOPS[i].real = r);

/* ---------- engineering-detail pins (A4). a: [x, r or 'rc+d', phi], g: the group it rides with ---------- */
const PINS = [
  [0, 'lining', 'Acoustic lining', [-4.05, 1.93, 250], 'gNacelle', 'Perforated panels that soak up fan noise.'],
  [0, 'ice', 'Ice protection', [-4.92, 1.98, 60], 'gInlet', 'Hot air or heaters keep ice off the lip. Not drawn.'],
  [1, 'fanblade', 'Swept, wide blades', [-3.60, 1.70, 70], 'gFan', 'Twisted 47° root to tip. The tips beat the speed of sound at take-off.'],
  [1, 'ogv', 'Outlet guide vanes', [-2.40, 1.60, 200], 'gNacelle', "Fixed vanes that take the swirl back out of the fan's air."],
  [1, 'containment', 'Containment case', [-3.50, 2.06, 126], 'gNacelle', 'Strong enough to catch a blade if one ever breaks off.'],
  [1, 'cascade', 'Reverser cascades', [-1.10, 2.09, 128], 'gCowls', 'On landing, doors block the fan duct and these vanes turn the air forwards.'],
  [2, 'vsv', 'Variable vanes', [-1.54, 'rc+.10', 112], 'gHPC', 'They turn to keep the airflow steady at low power.', 1],
  [2, 'vbv', 'Bleed valves', [-2.14, 'rc+.03', 118], 'gBooster', 'They open at low power to let spare air out.', 1],
  [2, 'offtake', 'Bleed offtake', [-0.95, 'rc+.14', 118], 'gHPC', 'Taps air for the cabin, for anti-icing and to cool the turbine.'],
  [3, 'manifold', 'Fuel manifold', [0.03, 1.10, 115], 'gComb', 'A ring pipe that feeds all 18 nozzles evenly.'],
  [3, 'igniter', 'Igniter', [0.30, 1.08, 120], 'gComb', 'Sparks only at start-up. After that the flame keeps itself alight.'],
  [3, 'dilution', 'Dilution air', [0.60, 0.92, 200], 'gComb', 'Extra air let in through the liner to cool the gas for the turbine.'],
  [4, 'holes', 'Cooling holes', [1.13, 0.86, 80], 'gHPT', 'Cool air flows inside each blade and out through tiny holes.'],
  [4, 'ngv', 'Guide vanes', [1.04, 0.80, 60], 'gHPT', 'Fixed vanes aim the gas at the spinning blades.'],
  [4, 'tcc', 'Tip clearance control', [1.25, 0.97, 115], 'gHPT', 'Cooling the case shrinks it round the blade tips. Not drawn.'],
  [5, 'frame', 'Rear frame', [2.82, 1.10, 112], 'gNozzle', 'Twelve struts carry the rear bearing and straighten the flow.'],
  [5, 'plug', 'Exhaust plug', [3.80, 0.34, 60], 'gNozzle', 'Shapes the exit so the gas speeds up smoothly.'],
  [6, 'thrustb', 'Thrust bearing', [-3.05, 0.25, 60], 'gShaft', "A ball bearing. It takes the fan's forward pull."],
  [6, 'roller', 'Roller bearing', [2.56, 0.22, 60], 'gShaft', 'Rollers let the shaft grow as it heats up.'],
  [6, 'seals', 'Seals', [-1.93, 0.34, 60], 'gShaft', 'Rings of fine teeth keep the oil in and the hot air out.'],
  [7, 'agb', 'Accessory gearbox', [-3.26, 2.23, 143], 'gCtl', 'Driven by the core shaft. It turns the pumps and the generator.'],
  [7, 'starter', 'Starter', [-2.92, 2.19, 140], 'gCtl', 'Spins the core up until the fire can take over.'],
  [7, 'generator', 'Generator', [-2.89, 2.21, 146.5], 'gCtl', "Makes the aircraft's electricity."],
  [7, 'harness', 'Harness', [-2.05, 2.08, 128], 'gCtl', 'Wiring to the sensors and valves.']
].map(([stop, id, name, a, g, line, moves]) => ({ stop, id, name, a, g, line, moves: !!moves }));
const pinsAt = i => PINS.filter(p => p.stop === i);
const pinById = id => PINS.find(p => p.id === id);

/* ---------- the teardown's eleven parts (B3) ---------- */
const XPARTS = [
  { id: 'inlet', grps: ['gInlet'], x: [-5.00, -4.25], r: 2.22, name: 'Inlet cowl', role: 'Smooths the air on its way in', shaft: 'fixed', stop: 0, mods: ['I'],
    text: "A smooth ring that gathers the air and feeds it evenly to the fan. It belongs to the aircraft's nacelle, not the engine, and bolts to the front of the fan case.", facts: () => ['About 3 m across', 'Lined to soak up noise'] },
  { id: 'fan', grps: ['gFan'], x: [-4.45, -3.25], r: 1.99, name: 'Fan', role: 'Makes most of the thrust', shaft: 'LP', stop: 1, mods: ['M', 'A'],
    text: 'Eighteen wide blades on one disc. It moves over a tonne of air a second and makes most of the thrust.', facts: () => [`${FAN_N} blades`, 'Tips beat the speed of sound at take-off'] },
  { id: 'case', grps: ['gNacelle'], x: [-4.25, -1.90], r: 2.05, name: 'Fan case', role: 'Holds the fan, guides its air', shaft: 'fixed', stop: 1, mods: ['S'],
    text: 'A strong ring round the fan, built to hold a broken blade. Behind the fan, fixed vanes take the swirl out of the air.', facts: () => [`${OGV_N} guide vanes`, 'Carries the control unit'] },
  { id: 'control', grps: ['gCtl'], x: [-3.66, -1.78], r: 2.30, name: 'Control unit', role: "The engine's computer", shaft: 'fixed', stop: 7, mods: ['K'],
    text: "The engine's computer, the FADEC. It meters the fuel and moves the vanes and valves, many times a second.", facts: () => ['Two channels, each able to run the engine', 'Mounted where it is coolest'] },
  { id: 'booster', grps: ['gBooster'], x: [-2.98, -1.90], r: 1.12, name: 'Booster', role: 'First squeeze, at fan speed', shaft: 'LP', stop: 2, mods: ['M'],
    text: 'Three small compressor stages bolted behind the fan. They turn at fan speed and give the core air its first squeeze.', facts: () => { const s = rowStats('gBooster'); return [`${s.stages} stages`, `${s.blades} blades`]; } },
  { id: 'hpc', grps: ['gHPC'], x: [-1.90, -0.15], r: 0.90, name: 'HP compressor', role: 'Does most of the squeezing', shaft: 'HP', stop: 2, mods: ['M', 'T'],
    text: 'Nine stages on the fast core shaft. Each row is smaller than the last, because the air is being squeezed into less and less space.', facts: () => { const s = rowStats('gHPC'); return [`${s.stages} stages`, `${s.blades} blades`, `About ${fmtInt(Math.round(PH.ref.perf.N2 / 500) * 500)} rpm`]; } },
  { id: 'comb', grps: ['gComb'], x: [-0.15, 1.00], r: 1.10, name: 'Combustor', role: 'Burns fuel in the squeezed air', shaft: 'fixed', stop: 3, mods: ['B'],
    text: 'A ring-shaped chamber where fuel is sprayed in and burned. Most of the air flows round the flame to keep the walls from melting.', facts: () => [`${FUEL_N} fuel nozzles`, `About ${fmtC(PH.ref.view.stops[3].T)} °C at the exit`] },
  { id: 'hpt', grps: ['gHPT'], x: [1.00, 1.45], r: 0.97, name: 'HP turbine', role: 'Drives the HP compressor', shaft: 'HP', stop: 4, mods: ['H', 'X'],
    text: 'Two stages in the hottest gas in the engine. Their one job is to turn the HP compressor on the other side of the fire.', facts: () => { const s = rowStats('gHPT'); return [`${s.stages} stages`, `${s.blades} blades`, 'Cooled from inside']; } },
  { id: 'lpt', grps: ['gLPT'], x: [1.45, 2.70], r: 1.20, name: 'LP turbine', role: 'Drives the fan and booster', shaft: 'LP', stop: 4, mods: ['M'],
    text: 'Five larger, slower stages. They take the energy that is left and send it down the long inner shaft to the fan and booster.', facts: () => { const s = rowStats('gLPT'); return [`${s.stages} stages`, `${s.blades} blades`, `About ${fmtInt(Math.round(PH.ref.perf.N1 / 100) * 100)} rpm`]; } },
  { id: 'nozzle', grps: ['gNozzle'], x: [2.70, 4.50], r: 1.19, name: 'Exhaust nozzle', role: 'Speeds the hot gas out', shaft: 'fixed', stop: 5, mods: ['I'],
    text: 'A narrowing duct and a central cone. They speed the gas up one last time and send it straight out the back.', facts: () => [`${ROWS.filter(r => r.fam === 'strut').reduce((a, r) => a + r.count, 0)} struts hold the rear bearing`, `Core jet more than ${Math.floor(PH.ref.perf.V9 / 100) * 100} m/s`] },
  { id: 'shafts', grps: ['gShaft'], x: [-3.60, 2.62], r: 0.31, name: 'Shafts and bearings', role: 'Link each turbine to its load', shaft: 'both', stop: 6, mods: ['S'],
    text: 'Two shafts, one inside the other, turning at different speeds. Five bearings hold them, and nothing joins the two except the gas flowing past.', facts: () => [`${BEARINGS.length} bearings`, 'Fan shaft inside, core shaft outside'] }
];
const XP = {}; XPARTS.forEach((p, i) => { p.i = i; XP[p.id] = p; });
const XGRP = {}; XPARTS.forEach(p => p.grps.forEach(g => XGRP[g] = p.id));
const XMODS = [ /* chapter-2 labels */
  { id: 'inlet', name: 'Inlet cowl', role: 'Smooths the air on its way in', parts: ['inlet'] },
  { id: 'fanmod', name: 'Fan module', role: 'Fan, case and booster, one unit', parts: ['fan', 'case', 'booster'], sel: 'fan' },
  { id: 'core', name: 'Core', role: 'Compressor, combustor, turbine', parts: ['hpc', 'comb', 'hpt'], sel: 'hpc' },
  { id: 'lpt', name: 'LP turbine', role: 'Drives the fan and booster', parts: ['lpt'] },
  { id: 'nozzle', name: 'Exhaust nozzle', role: 'Speeds the hot gas out', parts: ['nozzle'] }
];
const XCHAP = [
  { k: 0, name: 'Whole' },
  { k: .18, name: 'Cowls off', title: 'First, the cowls come off', say: 'The smooth outer panels are doors. Mechanics unlatch them and swing them up to reach the engine underneath.', stack: "Workshops often stand an engine on end to build it, so that is how we'll take it apart." },
  { k: .55, name: 'Big pieces', title: 'It comes apart in big pieces', say: 'An engine is built from a few large modules. A worn one can be swapped without rebuilding the rest.' },
  { k: 1, name: 'Every part', title: 'Eleven parts, one job each', say: 'Blue turns with the fan shaft. Amber turns with the faster core shaft. Bare metal stays still. Pick any part.' }
];
const chapOf = k => k >= .995 ? 3 : k >= .55 - 1e-6 ? 2 : k >= .18 - 1e-6 ? 1 : 0;
/* SHAFTCHIP lives in 01-physlink.js: its speeds are read from the model */
