/* f1 · Episode 3 · The fan tip that breaks the sound barrier (Pythagoras, SOH CAH TOA, velocity triangles).
   ESN 011: JetRef (fan diameter, take-off N1, gas constants). Assumed for this lesson, and said so on screen:
   air enters the fan along the axis at 170 m/s at take-off; a section near the hub at r = 0.50 m; standard sea-level day, 288.15 K. */
(function () {
const LP = window.LP, f = LP.f, fr = LP.fr;
const R = LP.ref('esn011.design.fanD') / 2, N1 = LP.ref('esn011.takeoff.N1');
const G = LP.ref('const.gamma_cold'), RG = LP.ref('const.R'), T0 = 288.15;
const CX = 170, RHUB = 0.5;
const U = 2 * Math.PI * R * N1 / 60, W = Math.hypot(U, CX), A = Math.sqrt(G * RG * T0), M = W / A;
const BETA = Math.atan(U / CX) * 180 / Math.PI;
const UH = 2 * Math.PI * RHUB * N1 / 60, BH = Math.atan(UH / CX) * 180 / Math.PI;
const uS = f(U), wS = f(W), aS = f(A), mS = f(M, 2), bS = f(BETA, 1), cxS = f(CX);

const ARROW = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
const line = (x1, y1, x2, y2, c = 'var(--ink)', w = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" marker-end="url(#ah)"/>`;
// river: across 1.0 m/s, current 0.75 m/s (3-4-5)
const RIVER = (hl) => `<svg viewBox="0 0 420 240" role="img" aria-label="Swimmer crossing a river: aim across, current sideways, actual path diagonal">${ARROW}
  <rect x="0" y="40" width="420" height="160" fill="var(--stage-glow)"/><line x1="0" y1="40" x2="420" y2="40" stroke="var(--ink-3)"/><line x1="0" y1="200" x2="420" y2="200" stroke="var(--ink-3)"/>
  ${line(120, 195, 120, 75)}<text x="68" y="140">1.0 m/s</text><text x="30" y="160" class="dim">aim</text>
  ${line(120, 195, 210, 195, 'var(--ink-2)')}<text x="140" y="222">0.75 m/s current</text>
  ${line(120, 195, 210, 75, hl ? 'var(--accent-text)' : 'var(--ink)')}<text x="220" y="80" class="${hl ? 'acc' : ''}">actual: ?</text>
  <text x="20" y="28" class="dim">far bank</text></svg>`;
// velocity triangle at the fan tip, to scale (0.45 px per m/s)
const s = 0.45, ox = 140, oy = 225, cxp = CX * s, up = U * s;
const TRI = (opts = {}) => `<svg viewBox="0 0 420 250" role="img" aria-label="Velocity triangle at the fan tip">${ARROW}
  ${line(ox, oy, ox + cxp, oy)}<text x="${ox - 4}" y="${oy + 20}">air in along the axis, ${cxp ? cxS : ''} m/s</text>
  ${line(ox + cxp, oy, ox + cxp, oy - up, 'var(--ink-2)')}<text x="${ox + cxp + 10}" y="${oy - up / 2}">blade runs into it, ${uS} m/s</text>
  ${opts.w ? line(ox, oy, ox + cxp, oy - up, 'var(--accent-text)', 3.5) + `<text x="${ox - 128}" y="${oy - up / 2}" class="acc">${opts.w}</text>` : ''}
  ${opts.angle ? `<path d="M${ox + 34} ${oy} A34 34 0 0 0 ${ox + 34 * Math.cos(BETA * Math.PI / 180)} ${oy - 34 * Math.sin(BETA * Math.PI / 180)}" fill="none" stroke="var(--accent-text)" stroke-width="2"/><text x="${ox + 36}" y="${oy - 14}" class="serif acc">β</text>` : ''}
  <rect x="${ox + cxp - 12}" y="${oy - 12}" width="12" height="12" fill="none" stroke="var(--ink-3)"/></svg>`;

const CH = ['Supersonic on the runway', 'The swimmer', 'What the blade feels', 'Faster than sound', 'The angle', 'Your turn'];
const B = [
  // 0 · cold open
  { ch: 0, card: { kick: 'ESN 011 · take-off roll', title: 'The aircraft is doing 0 m/s', big: `blade tip: Mach ${mS}`, body: 'Brakes on, full power, aircraft standing still. Yet the tip of every fan blade meets the air faster than sound. That is where the buzz-saw roar of a big fan at take-off comes from.' },
    say: `Brakes on, full power, the aircraft is standing still. Yet the tip of every fan blade on ESN 011 meets the air faster than sound: Mach ${mS}. That is where the buzz-saw roar of a big fan at take-off comes from. How can a blade on a stationary aircraft be supersonic?` },
  { ch: 0, card: { kick: 'Two speeds at once', title: 'Spinning and swallowing', body: `The tip spins round at ${uS} m/s. At the same time, air is pulled into the fan along the axis at about ${cxS} m/s (assumed for this lesson). The blade feels both at once.` },
    say: `Two things happen at once. The tip spins round at ${uS} metres per second. At the same time the fan pulls air in along the engine’s axis, at about ${cxS} metres per second. That figure is an assumption for this lesson. The blade feels both at once. What speed does it feel?`,
    ask: { q: `Tip spins at ${uS} m/s; air arrives along the axis at ${cxS} m/s. What speed does the blade feel?`, choices: [`${cxS} m/s`, `${uS} m/s`, `${f(U + CX)} m/s, add them`, `About ${f(Math.round(W / 10) * 10)} m/s`], ans: 3,
      why: `About ${f(Math.round(W / 10) * 10)} m/s. The two speeds are at right angles, so you cannot simply add them. Speeds have directions. To combine them we need arrows, and a triangle. Let’s start with a river.` } },

  // 1 · the swimmer
  { ch: 1, pic: RIVER(false),
    say: 'A swimmer aims straight across a river at 1 metre per second. The river carries her sideways at 0.75 metres per second. She does both at once, so her real path is the diagonal.' },
  { ch: 1, pic: RIVER(true), eq: [['c|c', 'sq|²|o'], ['a|a', 'sa|²|o', 'p|+|o', 'b|b', 'sb|²|o']],
    say: 'The two speeds are at right angles, so they make a right-angled triangle, and her real speed is the long side. For any right-angled triangle, Pythagoras says: the long side squared equals the sum of the squares of the other two.' },
  { ch: 1, pic: RIVER(true), eq: [['c|c', 'sq|²|o'], ['a|1.0', 'sa|²|o', 'p|+|o', 'b|0.75', 'sb|²|o']],
    say: 'Put her numbers in. 1 squared is 1. 0.75 squared is 0.5625. Together, 1.5625.' },
  { ch: 1, pic: RIVER(true), eq: [['c|c'], ['r|√1.5625', 'eq2|=|o', 'r2|1.25', 'u|m/s|u']],
    say: 'To undo a square, take the square root. Her real speed is 1.25 metres per second: faster than either arrow alone, but less than the two added together. Your turn.',
    ask: { q: 'A swimmer aims across at 1.2 m/s; the current is 0.5 m/s. What is her real speed?', num: 1.3, tol: 0.005, unit: 'm/s', placeholder: 'e.g. 1.1',
      vals: [['across', 1.2, 'm/s'], ['current', 0.5, 'm/s']],
      hints: ['Long side squared = 1.2² + 0.5².', '1.44 + 0.25 = 1.69. Now undo the square.', 'In the calculator: √(1.2^2+0.5^2)'],
      traps: [[1.7, 'You added the speeds. At right angles, use Pythagoras.'], [1.69, 'That is the speed squared. Take the square root.'], [0.7, 'You subtracted. The real path is the long side.'], [Math.sqrt(1.2 ** 2 - 0.25), 'You subtracted the squares. The real speed is the long side, so add them.']],
      why: '√(1.2² + 0.5²) = √1.69 = 1.3 m/s. Sense check: more than either speed, less than their sum. Good.' } },

  // 2 · what the blade feels
  { ch: 2, pic: TRI(),
    say: `Now the fan tip. Stand on the blade and look forward. The air comes towards you along the axis at ${cxS} metres per second. And because you are running sideways into it at ${uS}, it also seems to come at you from the side at ${uS}. Right angles again.`,
    more: `Imagine running through vertical rain. The rain falls straight down, but to you it seems to slant towards your face, because you are running into it. The faster you run, the more it slants and the harder it hits. The blade runs into the air at ${uS} metres per second while the air arrives along the axis at ${cxS}. What the blade feels is the slanted combination: the long side of the triangle.` },
  { ch: 2, pic: TRI({ w: 'blade feels: ?' }),
    say: 'Engineers call this the velocity triangle, and it is drawn to scale here. The speed the blade feels, the relative speed, is the long side. Work it out.',
    ask: { q: `What speed does the blade tip feel? (${uS} m/s sideways, ${cxS} m/s along the axis)`, num: W, tol: 0.6, unit: 'm/s', placeholder: 'e.g. 400',
      vals: [['blade speed', Math.round(U * 10) / 10, 'm/s'], ['axial', CX, 'm/s']],
      hints: ['Pythagoras: relative speed² = blade speed² + axial speed².', `${uS}² + ${cxS}², then the square root.`, `In the calculator: √(${f(U, 1).replace(',', '')}^2+${CX}^2)`],
      traps: [[U + CX, 'You added the speeds. They are at right angles: use Pythagoras.'], [U - CX, 'You subtracted. The blade feels the long side of the triangle.'], [Math.sqrt(U * U - CX * CX), 'You subtracted the squares. The relative speed is the long side, so add them.'], [U * U + CX * CX, 'That is the speed squared. Take the square root.']],
      why: `√(${uS}² + ${cxS}²) = ${wS} m/s.` } },

  // 3 · faster than sound
  { ch: 3, pic: TRI({ w: `${wS} m/s` }), eq: [['M|M', 'eqm|=|o', fr(['w|relative speed|u'], ['a|speed of sound|u'])]],
    say: `Is ${wS} metres per second fast? Compare it with the speed of sound. Engineers divide one by the other and call the result the Mach number. On a standard day at sea level, sound travels at ${aS} metres per second.` },
  { ch: 3, pic: TRI({ w: `${wS} m/s` }),
    say: 'Work out the Mach number the blade tip feels.',
    ask: { q: `Relative speed ${wS} m/s, speed of sound ${aS} m/s. What Mach number does the tip feel?`, num: M, tol: 0.006, unit: '(Mach, no unit)', placeholder: 'e.g. 0.9',
      vals: [['relative', Math.round(W * 10) / 10, 'm/s'], ['sound', Math.round(A * 10) / 10, 'm/s']],
      hints: ['Mach number = speed ÷ speed of sound. Both in m/s, so the units cancel.', `${wS} ÷ ${aS}`, `In the calculator: ${Math.round(W * 10) / 10}/${Math.round(A * 10) / 10}`],
      traps: [[A / W, 'Upside down. Mach number is your speed divided by the speed of sound.'], [U / A, 'That uses only the spin speed. The blade feels the relative speed, the long side.']],
      why: `${wS} ÷ ${aS} = Mach ${mS}. Over 1, so the tip is supersonic, and shock waves form at the blade tips. The spin alone, ${uS} m/s, is already Mach ${f(U / A, 2)}. Sense check: Mach number has no unit. Metres per second over metres per second cancel.` } },

  // 4 · the angle
  { ch: 4, pic: TRI({ w: `${wS} m/s`, angle: true }),
    say: 'Speed is half the story. The blade also has to point the right way, edge-on into the air it feels, or it stalls like a wing at too steep an angle. So what angle does the air arrive at, measured from the axis? Call it beta.' },
  { ch: 4, pic: TRI({ w: `${wS} m/s`, angle: true }), eq: [['t|tan', 'b|β|v'], [fr(['o|opposite|u'], ['ad|adjacent|u'])]],
    say: 'In a right-angled triangle, the sides fix the angles. Sine, cosine and tangent are just the names for side ratios: soh, cah, toa. Here we know the side opposite beta, the blade speed, and the side next to it, the axial speed. Opposite over adjacent is the tangent.',
    more: `Soh cah toa is a memory aid. Sine is opposite over hypotenuse. Cosine is adjacent over hypotenuse. Tangent is opposite over adjacent. The opposite side is the one across from the angle. The adjacent side is the one that touches the angle and is not the long side. For beta, the side across from it is the blade speed, ${uS}. The side touching it along the axis is ${cxS}. So tan beta is ${uS} over ${cxS}.` },
  { ch: 4, pic: TRI({ w: `${wS} m/s`, angle: true }), eq: [['b|β|v'], ['ti|tan⁻¹', fr(['o|' + uS, ], ['ad|' + cxS])]],
    say: 'To undo a tangent and get the angle back, use the inverse tangent. On the calculator, that is the atan key. Your turn.',
    ask: { q: `What is β, in degrees? (opposite ${uS} m/s, adjacent ${cxS} m/s)`, num: BETA, tol: 0.15, unit: '°', placeholder: 'e.g. 45',
      vals: [['blade speed', Math.round(U * 10) / 10, 'm/s'], ['axial', CX, 'm/s']],
      hints: ['tan β = opposite ÷ adjacent, so β = tan⁻¹(opposite ÷ adjacent).', `β = tan⁻¹(${uS} ÷ ${cxS})`, `In the calculator: atan(${Math.round(U * 10) / 10}/${CX})`],
      traps: [[Math.atan(CX / U) * 180 / Math.PI, 'That is the angle from the other side. Measured from the axis, the opposite side is the blade speed.'], [U / CX, 'That is tan β. Undo the tangent with atan to get the angle.'], [Math.atan(U / CX), 'That angle is in radians. The calculator here works in degrees: use its atan key.']],
      why: `β = tan⁻¹(${uS} ÷ ${cxS}) = ${bS}°. The blade tip must meet the air at about ${f(BETA)}° from the axis. That is trigonometry deciding the shape of metal.` } },

  // 5 · your turn
  { ch: 5, card: { kick: 'Your turn', title: 'Down at the hub', body: `Near the hub, at r = ${f(RHUB, 2)} m (assumed), the blade moves far more slowly. Air still arrives at ${cxS} m/s along the axis.` },
    say: `Now move down the same blade, close to the hub, at a radius of half a metre. The air still arrives at ${cxS} along the axis, but the blade moves much more slowly there. Two steps: find the blade speed at that radius, then the angle.`,
    ask: { q: `At r = ${f(RHUB, 2)} m and ${f(N1)} rpm, what angle β does the air arrive at?`, num: BH, tol: 0.2, unit: '°', placeholder: 'e.g. 45',
      vals: [['r', RHUB, 'm'], ['N1', N1, 'rpm'], ['axial', CX, 'm/s']],
      hints: ['First the blade speed: U = 2π r N ÷ 60 (from Episode 1).', `U = 2π × ${f(RHUB, 2)} × ${f(N1)} ÷ 60 = ${f(UH, 1)} m/s. Then β = tan⁻¹(U ÷ ${cxS}).`, `In the calculator: atan((2*pi*${RHUB}*${N1}/60)/${CX})`],
      traps: [[Math.atan(CX / UH) * 180 / Math.PI, 'Angle from the wrong side. From the axis, opposite is the blade speed.'], [Math.atan((2 * Math.PI * RHUB * N1) / CX) * 180 / Math.PI, 'You forgot the ÷ 60. N is in turns per minute; speed is per second.'], [BETA, 'That is the tip angle. Use the hub radius for the blade speed.']],
      why: `U = ${f(UH, 1)} m/s, so β = tan⁻¹(${f(UH, 1)} ÷ ${cxS}) = ${f(BH, 1)}°. At the tip it was ${bS}°. One blade, two very different angles.` } },
  { ch: 5, card: { kick: 'Why fan blades are twisted', title: `${f(BH)}° at the hub, ${f(BETA)}° at the tip`, body: 'Every slice of the blade meets the air at a different angle, so every slice is set at a different angle. That is the twist you see on every fan blade. You just designed it with a triangle.' },
    say: `${f(BH)} degrees at the hub, ${f(BETA)} at the tip. Every slice of the blade meets the air at a different angle, so every slice must be set at a different angle. That is why every fan blade is twisted. You just designed that twist with one triangle. Next: the maths of change. The engine’s speedometer, and its fuel gauge.` }
];

window.LESSON = {
  id: 'f1-3', title: 'The fan tip that breaks the sound barrier', tag: 'Foundations · f1 Algebra, trigonometry & units · Episode 3 of 3',
  chapters: CH, steps: B,
  recap: ['Combine speeds at right angles with Pythagoras, not by adding.', 'Build the velocity triangle a blade feels and find its relative speed.', 'Turn a speed into a Mach number.', 'Find an angle from two sides with tan⁻¹, and see why fan blades are twisted.'],
  sources: ['ESN 011 fan diameter and take-off N1, γ and R for air: JetRef', 'Assumed for this lesson: 170 m/s axial inflow at take-off, hub section at 0.50 m, standard sea-level day (288.15 K)'],
  next: { label: 'Back to', title: 'all units', href: '../../index.html' },
  back: '../../index.html'
};
})();
