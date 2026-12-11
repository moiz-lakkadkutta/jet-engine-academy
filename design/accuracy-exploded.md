# Accuracy upgrade and the new teardown view

Design spec for two upgrades to "Jet engine knowledge tree: One Breath" (v5, source in `/home/user/v5/src`).

- Part A: accuracy upgrade (truer geometry, an "Engineering detail" layer, a "Real vs simplified" note on every stop, number fixes).
- Part B: the exploded view, rebuilt as a staged, labelled teardown.

All coordinates are in the model's own system: x along the axis (front negative), r radial, phi in degrees with `y = r cos(phi)`, `z = r sin(phi)`. One unit is about 0.75 m. The engine stays generic: one fan, 3 booster stages, 9 HP compressor stages, annular combustor, 2 HP turbine stages, 5 LP turbine stages. That stage count matches no single production engine, which is what we want.

Priorities: **P0** must ship in this pass. **P1** should ship if the pass allows. **P2** is the next pass.

---

## 0. What I found in the source (read this first)

| # | Finding | Where | Effect |
|---|---|---|---|
| F1 | **Cowls never fade in exploded view.** `updateMaterials` tests `rec.role === 'cowl'`, but `makeMat` is called with `s.role` (always `'static'` for cowl shells). Only the mesh `userData.role` is `'cowl'`. | `04-build.js` shell loop, `05-scene.js` `updateMaterials` | The white fan cowl and core cowls stay in place while the core slides out of them. This is the main cause of the "muddle" in `exploded-wide.png`. |
| F2 | The fan case shell `fanCaseB` is one piece from x = -3.9 to 0.6, in `gNacelle`, offset 0. | `03-section.js` SHELLS | A 4.5-unit tube stays wrapped round the booster, HPC and combustor positions. Nothing can read as separate inside it. |
| F3 | Gaps between exploded modules are 0.7 to 1.0 units for parts of radius about 1, seen 24° off side-on. Visible gap is about 0.3 units. | `EXPLODE`, `POSE.expl` | "Parts barely separate." |
| F4 | Exploded view keeps the home card and lever, so the engine is fitted into 744 px of a 1280 px window (44 px per unit). | `safeFor`, `poseFor` | "Engine is small." |
| F5 | Rear bearing `[2.75, .18]` sits beyond the end of the LP shaft (x1 = 2.62). All four bearings are drawn as ball bearings. | `BEARINGS` | Small inaccuracy, fixed in A4. |
| F6 | HP compressor exit blades are about 0.08 tall and HP turbine blades 0.26 to 0.30 tall. At this scale real ones are about 0.04 to 0.05 and 0.09 to 0.12. | `PROFILE.coreOuter/coreInner` | "Proportions tidied." Fixed in A2. |
| F7 | Core temperature falls from x = 0.6 (mid-combustor) instead of holding to the first turbine vanes. | `CORE_KN`, `GLSL_RAMP coreT` | Heat view cools the back half of the combustor. Fixed in A5. |
| F8 | `BUILD-NOTES.md` says "24-blade fan". The code builds 18. 18 is right for a modern wide-chord fan. | docs only | Fix the note. |

---

# Part A. Accuracy upgrade

## A1. Fan blade: wider, swept, more twist (P0)

Today: 3 span stations, chord 0.46 to 0.58, tip solidity 0.72, twist 42°, almost no sweep. A modern fan blade has a wide chord (tip solidity about 1), about 45° to 50° of twist, and a leading edge that bulges forward at mid-span and sweeps back at the tip.

**Change 1: allow 5 span stations.** In `02-geom.js` add next to `quad3`:

```js
/* value along the span: 3 stations = quadratic (as before), more = uniform Catmull-Rom */
function spanAt(a, s) {
  if (a.length === 3) return quad3(a[0], a[1], a[2], s);
  const n = a.length - 1, u = clamp(s, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)), t = u - i;
  const p0 = a[Math.max(0, i - 1)], p1 = a[i], p2 = a[i + 1], p3 = a[Math.min(n, i + 2)];
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
}
```

In `loftBlade` replace `const q = k => quad3(P[k][0], P[k][1], P[k][2], s);` with `const q = k => spanAt(P[k], s);`. The four core blade families keep 3 stations and are unchanged.

**Change 2: new fan table** (stations at 0, 25, 50, 75, 100% span):

```js
const FANP = {
  radius:  [.52, .886, 1.2525, 1.619, 1.985],
  chord:   [.46, .58, .66, .70, .66],
  stagger: [16, 30, 44, 55, 63],
  camber:  [42, 28, 16, 8, 3],
  tc:      [.10, .07, .05, .035, .025],
  sweep:   [0, -.035, -.06, -.02, .10],
  lean:    [0, .02, .05, .09, .15]
};
```

I checked this against the existing loft code (9 x 12 loft, wrap on, `FAN_X = -3.51`):

| Span | Radius | Chord | Stagger | Leading edge x | Trailing edge x | Solidity (18 blades) |
|---|---|---|---|---|---|---|
| 0% | 0.52 | 0.46 | 16° | -3.731 | -3.289 | 2.53 |
| 25% | 0.886 | 0.58 | 30° | -3.796 | -3.294 | 1.88 |
| 50% | 1.2525 | 0.66 | 44° | -3.807 | -3.333 | 1.51 |
| 75% | 1.619 | 0.70 | 55° | -3.731 | -3.329 | 1.24 |
| 100% | 1.985 | 0.66 | 63° | -3.560 | -3.260 | 0.95 |

Tip radius is exactly 1.985, x extent is -3.811 to -3.260 (inside the flat part of the case, clear of the splitter at -2.98), twist is 47°. Blade count stays 18. Triangle and draw-call counts do not change.

**Follow-on edits**

- `10-test.js` "Fan": it reads `FANP.stagger[2] - FANP.stagger[0]`. Change to last minus first, require `>= 45`, and add tip solidity between 0.9 and 1.1.
- `03-section.js` 2D fan silhouette: replace the hard-coded path with `M-3.73,-0.56Q-3.86,-1.15,-3.78,-1.50L-3.56,-1.985L-3.26,-1.985Q-3.36,-1.30,-3.29,-0.69Z`.
- Fan blade count in the fan `list()` and anywhere "18" is hard-coded stays 18.

## A2. Core proportions: a real squeeze, a smaller HP turbine (P0)

Edit `PROFILE` in `02-geom.js`. Only the points shown change.

```js
coreOuter: [[-2.98,0.95],[-2.90,0.92],[-2.30,0.88],[-2.10,0.85],[-1.90,0.82],
            [-1.40,0.795],[-1.00,0.775],[-0.60,0.762],[-0.15,0.755],       // was [-1.00,0.78],[-0.15,0.76]
            [0.05,0.98],[0.85,0.98],
            [1.00,0.87],[1.40,0.91],                                        // was 0.88, 0.92
            [1.50,0.94],[2.00,1.04],[2.60,1.15],[2.70,1.15],[3.00,1.06],[3.30,0.96]],
coreInner: [[-3.20,0.70],[-2.90,0.70],[-2.30,0.70],[-2.10,0.62],[-1.90,0.52],
            [-1.40,0.615],[-0.80,0.685],[-0.15,0.700],                      // was 0.58, 0.64, 0.68
            [0.05,0.46],[0.85,0.46],
            [1.00,0.73],[1.40,0.70],[1.50,0.68],                            // was 0.62, 0.62, 0.62
            [2.60,0.60],[2.70,0.60]],
linerOuter: [[0.14,0.82],[0.22,0.90],[0.75,0.90],[0.98,0.865]],            // last point was 0.87
linerInner: [[0.14,0.62],[0.22,0.54],[0.75,0.54],[0.98,0.725]],            // last point was 0.63
```

Measured with the existing smoothing and `rowRadii`:

| Quantity | Before | After | Real engines at this scale |
|---|---|---|---|
| HPC annulus area, inlet / exit | 3.5 | 5.0 | 5 to 7 |
| HPC first rotor height | 0.29 | 0.293 | about 0.3 |
| HPC last rotor height | 0.08 | 0.060 | 0.04 to 0.05 |
| HPC last stator height | 0.07 | 0.046 | |
| HPT stage 1 blade height | 0.26 | 0.160 | 0.09 to 0.12 |
| HPT stage 2 blade height | 0.30 | 0.192 | |
| LPT heights | 0.32 to 0.55 | 0.31 to 0.54 | about 0.3 to 0.5 |

We stop short of fully real HPC exit and HPT heights on purpose. Below about 0.045 a blade row is under 8 px tall at the stop pose and stops reading as blades.

**Follow-on edits**

- `SHELLS` `hptDisc`: the rim is hard-coded at r = 0.61. Replace both `.61` with `radiusAt('coreInner', c) - .012`. Keep the neck at 0.42 and the bore at 0.24.
- `SHELLS` `lptCone`: change the first point from `[1.60, .56]` to `[1.60, radiusAt('coreInner', 1.60) - .06]`.
- `10-test.js` "Area ratios": HPC target 3.5 becomes 5.0 (tolerance 0.2). "Compressor squeeze": require ratio `>= 4.5` (measured 4.9). "Blade rows": minimum height 0.07 becomes 0.04.
- Nothing else needs touching: blades, breath rings, ribbons, the 2D section, proxies and heat all read `radiusAt`.
- Optional (P2): first HPC rotor chord 0.085 to 0.105 for a truer aspect ratio. Row pitch allows it.

**Left alone on purpose, and said so in the notes (A6):** the combustor is about twice its true size, blade counts are plausible but invented, and the intake is perfectly round.

## A3. Structure changes shared with the teardown (P0)

These are needed by Part B and also make the model more correct.

1. **Fix F1.** In the shell loop of `buildEngine`, pass the bin role to `makeMat`: `const role = s.role === 'rotor' ? 'rotor' : s.role === 'bearing' ? 'bearing' : (s.grp === 'gCowls' ? 'cowl' : 'static');` and use `role` for `surf`, `cut`, `gas` and `toBin`.
2. **Split the fan case at the fan frame.** `fanCaseB` becomes x = -3.9 to -1.9 (still `gNacelle`). Add `ductOuter`: same line `fanCaseIn`, x = -1.9 to 0.6, thickness 0.05, `wedge: 'inner'`, `mat: 'ti'`, `gas: 'liner'`, `cut: 'cold'`, `part: 'fan'`, `bypass: 1`, **`grp: 'gCowls'`**. In a real engine this aft wall is the inner skin of the thrust reverser, which is nacelle and opens with the cowls. Assembled look is unchanged.
3. **New group `gInlet`.** Move `lipRing` from `gNacelle` to `gInlet`. `fanCaseA` stays in `gNacelle`.
4. **New group `gCtl`.** Move the FADEC box, status light and harness from `gNacelle.userData.static` to `gCtl.userData.static`. The accessory gearbox (A4) also lives here.
5. Add `grp` to the material cache key and record: `makeMat(key, part, role, heatT, spool, grp)`, `rec.grp = grp`. Draw calls do not change, because each mesh already belongs to one group. Part B needs this to dim per module.
6. Proxies: the lip proxy moves to `gInlet`, the control box proxy to `gCtl`, the fan case proxy shrinks to the new `fanCaseB`, and `ductOuter` gets a proxy with `{ cowl: 1 }`. Give every proxy `userData.xpart` (the teardown part id from B3).
7. `ANCHOR_GRP` becomes `['gInlet','gFan','gHPC','gComb','gLPT','gNozzle','gShaft','gCtl']`.

**Draw-call note.** `ductOuter` adds two material groups to the fan cowl mesh (`ti`, `linerGas`). Recover them by giving the three decorative groove rings the bin's existing cut material instead of their own `groove` material. Target with detail off stays at 70 (high, medium) and 64 (low).

## A4. "Engineering detail" layer (P0 core, P1 extras)

A toggle that adds the parts I said were missing, with numbered pins at each stop. Default off, so the first visit stays calm.

### Control

- Top bar pill **"Detail"**, after "Heat view". `id="detBtn"`, `class="vp"`, `aria-pressed`. Icon: a small gear (8 teeth, 24 px grid, 1.6 stroke). Tooltip: "Engineering detail: show the parts we left out".
- Phone and narrow pane: a row "Engineering detail" in the Controls popover (`id="det2"`).
- Key `d`. Add to `KEYLIST`: `['d', 'Engineering detail']`.
- State `S.detail` (bool), saved in `localStorage['jet-tree-detail']`. Hash switch `detail=1` (add `detail` to the allowed names in `01-core.js`).
- Turning it on: detail meshes become visible with the existing 200 ms canvas dip. `#say` announces: "Engineering detail on. Extra parts and numbered pins added." First time only, a toast line at the top of the stage for 4 s: "Detail on. Go to any stop to see the extra parts labelled."
- Hidden while heat view is on (pins and detail meshes), because the heat palette would hide them anyway.

### Parts

All detail geometry goes into one merged mesh per row below, each with a single material, `visible = S.detail`, `userData = { part, role: 'detail' }`. New `MATDEF.dmetal = { c: '#aab1b9', m: 1, r: .3 }` and `MATDEF.dhole = { c: '#15110f', m: 0, r: .9 }`. Build only when `tier.details` is 1. `rc(x)` below means `radiusAt('coreOuter', x) + .05`, the outside of the core case.

| # | Part | Pri | Group / stop part | Geometry | Moves with thrust? |
|---|---|---|---|---|---|
| D1 | **Variable stator vanes** | P0 | `gHPC` / compressor | Flag the first four HPC stator rows `vsv: true` (x = -1.7275, -1.5425, -1.3575, -1.1725). No new blades: on a throttle change of more than 1%, rewrite those instances' matrices in the existing `compS` HPC `InstancedMesh` as `Rx(phi) * T(x, hub, 0) * Ry(delta) * S(...)`. `delta = -28° * (1 - smooth(clamp((th - .05) / .75, 0, 1))) * [1, .8, .6, .4][row]`. Mesh `vsvRings`: four unison rings `rectLoop(x + .023, x + .047, rc(x) + .085, rc(x) + .105)`, wedge `inner`; one lever per visible vane, a box 0.035 x 0.008 x 0.012 from the vane axis to the ring at r = `rc(x) + .09`; the whole mesh rotates about x by `delta * 0.12`. | Yes. Vanes close at idle, open by about 80% thrust. |
| D2 | **Variable bleed valves** | P0 | `gBooster` / compressor | `InstancedMesh` of 10 door plates, box 0.15 (x) x 0.012 (r) x 0.13 (tangential), centred x = -2.14, r = `rc(-2.14) + .006`, phi = `105 + 255 * (i + .5) / 10`. Each door hinges on its front edge. | Yes. Open 40° below 30% thrust, shut above 60%, eased between. |
| D3 | **Bleed offtake and VSV actuator** | P0 | `gHPC` / compressor | Mesh `hpcDetail`: manifold ring `rectLoop(-.97, -.93, rc(-.95) + .10, rc(-.95) + .14)`, wedge `inner`; two radial stubs r 0.02, length 0.10 at phi 118° and 240°; actuator cylinder r 0.03 from x = -1.75 to -1.25 at phi 112°, r = `rc(-1.5) + .14`. | No |
| D4 | **Accessory gearbox, with starter, generator and fuel pump** | P0 | `gCtl` / control | Mesh `agb`. Body: `revolveSolid(rectLoop(-3.50, -3.02, 2.055, 2.21), 137, 149.5)`. Aft face cylinders along x: starter r 0.055, x -3.02 to -2.82, phi 140°, r 2.13; generator r 0.07, x -3.02 to -2.76, phi 146.5°, r 2.13. Forward face: fuel pump r 0.05, x -3.66 to -3.50, phi 143°, r 2.13. Drive: radial shaft r 0.018 from r = 1.16 to 2.06 at x = -1.98, phi 143°; layshaft r 0.02 along x from -1.98 to -3.02 at r 2.10, phi 143°. | No |
| D5 | **Five typed bearings and their seals** | P0 data, P1 seals | `gShaft` / shafts | `BEARINGS = [[-3.05,.20,'ball','LP'], [-2.35,.20,'roller','LP'], [-2.00,.26,'ball','HP'], [1.45,.22,'roller','HP'], [2.56,.17,'roller','LP']]`. This is always on (it fixes F5). Rollers reuse the ball `InstancedMesh` with the instance scaled 1.7 along x. Mesh `shaftDetail` (detail only): labyrinth seals, three fins `rectLoop(xb + s * (.05 + .012 j) - .003, same + .003, r + .05, r + .08)` for j = 0..2 on each side (s = ±1) of each bearing. | No |
| D6 | **Fuel manifold and igniters** | P1 | `gComb` / combustor | Mesh `combDetail`: ring `rectLoop(.01, .05, 1.06, 1.10)`, wedge `inner`; two igniter plugs, cylinders r 0.02, radial from r 0.92 to 1.08 at x = 0.30, phi 120° and 250°. | No |
| D7 | **Film-cooling holes, HP turbine stage 1** | P1 | `gHPT` / turbine | Two `InstancedMesh`es of an octahedron r 0.006, material `dhole`. Static one on the stage-1 vanes, rotating one on the stage-1 blades (in `spinNode('gHPT','HP')`). Per aerofoil: 2 rows x 5 holes, at chord fraction u = 0.04 and 0.22 on the suction side, span 15% to 85%. Positions come from `section()` and the same row matrix as the blade. About 920 instances, 7,400 triangles. | No |
| D8 | **Thrust reverser cascades** | P1 | `gCowls` / fan | Mesh `cascade`: eight ribs `rectLoop(-1.45 + .085 i, -1.41 + .085 i, 2.035, 2.085)`, revolved phi 106° to 150° (the exposed step between the cowl cut and the case cut), plus a back plate `rectLoop(-1.45, -0.80, 2.030, 2.038)` over the same arc. | No (P2: deploy, see A8) |

Not built, and said so in the notes: the pylon (the page shows a bare engine on a test stand, and a pylon would sit across the cutaway window), oil and fuel plumbing, and ice protection.

### Budget

- Detail off: unchanged caps, 70 / 70 / 64.
- Detail on: at most 9 more draws (`vsvRings`, `hpcDetail`, VBV doors, `agb`, `shaftDetail`, `combDetail`, two hole meshes, `cascade`) and at most 25,000 more triangles. New cap `drawsDetail: 80` in `TIERS.high` and `TIERS.medium`.
- Low tier builds no detail meshes. The toggle still works there: vanes move (D1 costs nothing), pins appear, and the first-time toast reads "Detail on. This device shows the labels; the extra 3D parts need a faster one."

### Pins

When `S.detail` is on and the page is at a stop, show that stop's pins. No pins in overview or in the teardown.

- A pin is a `<button class="dpin">`: a 22 px circle, 1.5 px `--ink` border, `--stage-raise` fill, the number in `--f-mono` 14 px, with a 44 px hit area. It is projected every frame from its anchor (through the group's `localToWorld`).
- Press, hover or focus opens a small card (reuse `#tip` styling, max-width 260): name in 15 px semibold, one line in 14 px `--ink-2`. If the part moves with thrust, a third line in `--accent-text`: "Move the thrust lever to see it work."
- Pins sit in DOM order after the caption, inside `<ol aria-label="Engineering detail at this stop">`.

| Stop | # | Name | Anchor [x, r, phi] | Line |
|---|---|---|---|---|
| Inlet | 1 | Acoustic lining | [-4.05, 1.93, 250] | Perforated panels that soak up fan noise. |
| Inlet | 2 | Ice protection | [-4.92, 1.98, 60] | Hot air or heaters keep ice off the lip. Not drawn. |
| Fan | 1 | Swept, wide blades | [-3.60, 1.70, 70] | Twisted 47° root to tip. The tips beat the speed of sound at take-off. |
| Fan | 2 | Outlet guide vanes | [-2.40, 1.60, 200] | Fixed vanes that take the swirl back out of the fan's air. |
| Fan | 3 | Containment case | [-3.50, 2.06, 126] | Strong enough to catch a blade if one ever breaks off. |
| Fan | 4 | Reverser cascades (D8) | [-1.10, 2.09, 128] | On landing, doors block the fan duct and these vanes turn the air forwards. |
| Compressor | 1 | Variable vanes (D1) | [-1.54, rc + .10, 112] | They turn to keep the airflow steady at low power. |
| Compressor | 2 | Bleed valves (D2) | [-2.14, rc + .03, 118] | They open at low power to let spare air out. |
| Compressor | 3 | Bleed offtake (D3) | [-0.95, rc + .14, 118] | Taps air for the cabin, for anti-icing and to cool the turbine. |
| Combustor | 1 | Fuel manifold (D6) | [0.03, 1.10, 115] | A ring pipe that feeds all 18 nozzles evenly. |
| Combustor | 2 | Igniter (D6) | [0.30, 1.08, 120] | Sparks only at start-up. After that the flame keeps itself alight. |
| Combustor | 3 | Dilution air | [0.60, 0.92, 200] | Extra air let in through the liner to cool the gas for the turbine. |
| Turbine | 1 | Cooling holes (D7) | [1.13, 0.86, 80] | Cool air flows inside each blade and out through tiny holes. |
| Turbine | 2 | Guide vanes | [1.04, 0.80, 60] | Fixed vanes aim the gas at the spinning blades. |
| Turbine | 3 | Tip clearance control | [1.25, 0.97, 115] | Cooling the case shrinks it round the blade tips. Not drawn. |
| Nozzle | 1 | Rear frame | [2.82, 1.10, 112] | Twelve struts carry the rear bearing and straighten the flow. |
| Nozzle | 2 | Exhaust plug | [3.80, 0.34, 60] | Shapes the exit so the gas speeds up smoothly. |
| Shafts | 1 | Thrust bearing | [-3.05, 0.25, 60] | A ball bearing. It takes the fan's forward pull. |
| Shafts | 2 | Roller bearing | [2.56, 0.22, 60] | Rollers let the shaft grow as it heats up. |
| Shafts | 3 | Seals (D5) | [-1.93, 0.34, 60] | Rings of fine teeth keep the oil in and the hot air out. |
| Control | 1 | Accessory gearbox (D4) | [-3.26, 2.23, 143] | Driven by the core shaft. It turns the pumps and the generator. |
| Control | 2 | Starter (D4) | [-2.92, 2.19, 140] | Spins the core up until the fire can take over. |
| Control | 3 | Generator (D4) | [-2.89, 2.21, 146.5] | Makes the aircraft's electricity. |
| Control | 4 | Harness | [-2.05, 2.08, 128] | Wiring to the sensors and valves. |

A pin whose part is P1 and not built is left out.

## A5. Number corrections (P0 unless marked)

| # | What | Now | Change to | Why | Where |
|---|---|---|---|---|---|
| N1 | Compressor exit temperature at take-off | 600 °C | **650 °C** | 40:1 at about 90% efficiency from 15 °C gives 630 to 655 °C. | `STOPS[2].T`; body text "about 600 °C" becomes "about 650 °C"; `CORE_KN`; `GLSL_RAMP coreT`; `10-test.js` `exT[2]` |
| N2 | Core temperature path | Peaks at x = 0.6 and falls from there | Hold 1,600 to the first vanes, then drop steeply through the HP turbine | F7 | New `CORE_KN = [[-3.8,15],[-3.0,50],[-1.9,100],[-0.15,650],[0.15,650],[0.6,1600],[1.0,1600],[1.45,1050],[2.7,650],[3.3,550]]`. Rewrite `coreT` in `GLSL_RAMP` with the same knots. Add 0.15, 1.0 and 1.45 to `coreGradStops` xs. |
| N3 | Shafts body copy | "The blue set is the fan and the turbine that drives it." | "The blue set is the fan, the small booster behind it and the turbine that drives them both." | The booster is on the LP shaft and is tinted blue. | `STOPS[6].body` |
| N4 | Bearings | 4, all ball, one off the end of the shaft | 5, typed (D5) | F5 | `BEARINGS` |
| N5 | Build notes | "24-blade fan" | "18-blade fan" | F8 | `BUILD-NOTES.md` |
| N6 | Turbine deltas | "▼ 950 °C" | No change. Still 1,600 to 650. | Check only | |
| N7 | Idle temperatures (P2) | `15 + (T - 15) * 0.5` for every stop: compressor 330 °C, turbine exit 330 °C | Per-stop idle values `Ti = [15, 20, 230, 850, 450, 420]`, `tempAtStop = lerp(Ti[i], T[i], th)`, and the same blend in `coreTempAt` and the shader | Real idle is cooler in the compressor and hotter at the exhaust than a flat 50%. | `01-core.js`, `02-geom.js`, shader. Until then the note for the compressor stop says the lever scaling is simplified. |

Checked and left as they are: over a tonne of air a second (right for a 3 m fan), nine-tenths bypass (model area ratio 8.6), fan 1.5x and 50 °C, 40x overall, 38x after the combustor, 1,600 °C, turbine exit 650 °C and 1.4x, 400 m/s core jet, 2,600 and 10,500 rpm (ratio 4), about 3 L/s of fuel at take-off, 18 fuel nozzles, 18 fan blades, 12 rear struts.

## A6. "Real vs simplified" note on every stop (P0)

### Placement

- A quiet text button on the **eyebrow line**, right-aligned: `2 OF 8 · FAN ............ ◐ Real vs simplified`. It adds no height, so "Caption fits" still passes. 14 px, `--ink-2`, underlined on hover, 44 px tall hit area (padding, not line height). The ◐ glyph is an inline SVG half-filled circle, 14 px.
- Wide and pane: it opens a popover, 360 px wide, anchored under the button, same shell as the "Go deeper" menu (`--surface`, radius 14, `--shadow-pop`). Esc and outside click close it and return focus.
- Phone: it expands inline at the end of the sheet (a disclosure, `aria-expanded`), and the sheet scrolls to it.
- Not shown in the intro or on the finish card.

### Content

Three groups, each with a 14 px caps label and 14 px body lines:

1. **True to life** (tick icon)
2. **Simplified here** (◐ icon)
3. **Left out** (chips). A chip whose part exists in the detail layer is a button reading "Show in 3D". It turns Detail on, closes the popover and pulses that pin twice. Other chips are plain text.

Footer line on every note, 14 px `--ink-3`: "A generic engine, not any one maker's. Numbers are typical take-off values, rounded."

Data shape, in `01-core.js` on each stop: `real: { yes: [..], simp: [..], out: [[label, detailPinIdOrNull], ..] }`.

### Copy (all eight)

**1. Inlet**
- True to life
  - A rounded lip and a short duct that steady the air before it meets the fan.
  - The size: a fan about 3 m across, taking in over a tonne of air a second at take-off.
- Simplified here
  - A real intake is not perfectly round. Its lip is thicker at the bottom and the whole intake tilts down a few degrees to face the oncoming air.
  - The flow lines show the path and the temperature. They are not a measurement of the real flow.
- Left out: Acoustic lining (Show in 3D) · Ice protection for the lip · The pylon that hangs the engine from the wing

**2. Fan**
- True to life
  - Eighteen wide, swept blades, twisted 47° from root to tip because the tip moves about three and a half times faster than the root.
  - About nine parts in ten of the air goes round the core. Engineers call that a bypass ratio of about 9 to 1.
  - At take-off the blade tips travel faster than sound.
- Simplified here
  - Real blades are hollow titanium or carbon fibre with a metal leading edge. Ours are solid and all share one smooth shape.
  - The gap between the blade tips and the case is drawn wider than the real few millimetres.
- Left out: Thrust reverser (Show in 3D) · The soft lining the tips rub into · How each blade locks into the disc

**3. Compressor**
- True to life
  - Three booster stages on the fan shaft, then nine stages on the faster core shaft. Each stage is a spinning row followed by a fixed row.
  - The passage shrinks to a fifth of its area through the nine core stages, because the air is getting denser.
  - Forty to one is typical of a large modern engine. The newest reach 50 or 60 to one.
- Simplified here
  - Blade counts are believable, not copied from a real engine, and every row uses one of two blade shapes.
  - The last rows are drawn slightly taller than real ones, which are only about 3 cm high.
  - The lever scales temperature and pressure in a straight line. A real engine follows a curve.
- Left out: Variable vanes (Show in 3D) · Bleed valves (Show in 3D) · Air tapped off for the cabin and for cooling (Show in 3D)

**4. Combustor**
- True to life
  - One ring-shaped chamber with 18 fuel nozzles. Only about a third of the air burns straight away. The rest cools the walls and thins the gas.
  - Pressure falls by only about 5 per cent across it.
  - 1,600 °C is the gas leaving for the turbine at take-off. The heart of the flame is hotter still, above 2,000 °C.
- Simplified here
  - It is drawn about twice its true size so you can see inside. A real one is only about as long as your forearm.
  - The flames are tidy cones. Real flames are a swirling, turbulent ring.
- Left out: Thousands of small cooling holes in the liner · Igniters (Show in 3D) · Fuel manifold (Show in 3D)

**5. Turbine**
- True to life
  - Two stages drive the core compressor. Five larger stages drive the fan and booster. Each stage has fixed vanes first, to aim the gas at the blades.
  - The gas arrives hotter than the melting point of the blades and leaves about 950 °C cooler. That drop is the energy the turbine has taken out.
- Simplified here
  - Our blades are solid and smooth. A real first-stage blade is a hollow single crystal of nickel alloy with a ceramic coat and hundreds of cooling holes.
  - The first-stage blades are drawn about one and a half times their true height.
  - Real low-pressure stages have more, thinner blades, joined at their tips by a ring.
- Left out: Cooling holes (Show in 3D) · Air passages inside the blades and discs · Case cooling that controls the tip gap
- Extra, turbine only: a small inline SVG at the bottom of the note, 328 x 150, titled "A real first-stage blade". It shows one blade in outline with three rows of dots along the leading edge, one row near the trailing edge, a dashed serpentine passage inside, an arrow labelled "cooling air in" at the root, and small arrows leaving the holes. Stroke `--s-ink`, cooling air in `#8fd0ff`. `role="img"`, `aria-label="Drawing of a turbine blade with internal air passages and rows of small cooling holes"`.

**6. Nozzle**
- True to life
  - Two separate streams leave: a hot core jet at about 400 m/s inside a cooler, slower fan stream at under 300 m/s.
  - Both nozzles are plain narrowing ducts. An airliner engine has no moving nozzle parts and no afterburner.
- Simplified here
  - The glowing plumes are there so you can see the jets. Real exhaust is almost invisible.
  - "1x pressure" means the gas has expanded all the way back to outside pressure.
- Left out: Thrust reverser, which turns the fan stream on landing and leaves the hot jet alone (Show in 3D) · The pylon and its fairings · Sawtooth nozzle edges that some engines use to cut noise

**7. Shafts**
- True to life
  - Two shafts with nothing mechanical joining them. At take-off the fan shaft turns at about 2,600 rpm and the core shaft at about 10,500.
  - The fan shaft also carries the three booster stages.
  - Some engines add a third shaft, or a gearbox so the fan can turn more slowly.
- Simplified here
  - The shafts are plain tubes. Real ones are stepped, splined and bolted to the discs through cones.
  - Five bearings are shown bare. Real ones sit in sealed, oil-fed chambers held by frames that cross the gas path.
- Left out: Seals (Show in 3D) · The oil system · The shaft that drives the accessory gearbox (Show in 3D)

**8. Control**
- True to life
  - A FADEC is two computers in one box. Each can run the engine alone, so one fault never stops it.
  - It sits on the fan case because that is the coolest place on the engine.
  - It does more than meter fuel. It also moves the variable vanes and the bleed valves.
- Simplified here
  - One box and two cables stand in for the computer, hundreds of metres of wiring, dozens of sensors, a fuel metering unit and many valves.
  - Fuel flow is a round figure: about 3 litres a second at take-off and a quarter of a litre at idle.
- Left out: Accessory gearbox, starter, generator and pumps (Show in 3D) · Fuel, oil and hydraulic pipes · The sensors themselves

## A7. Streamlines (P2)

They stay illustrative, and the inlet note says so. One cheap truth for the next pass: give the bypass ribbons 14° of swirl between x = -3.5 and -2.4 (the fan adds it) and take it out again across the outlet guide vanes at -2.55 to -2.25. Today only the core ribbons swirl.

## A8. Thrust reverser deploy (P2)

A "Try it" at the nozzle stop: "Deploy the reverser". Split `fanCowl` and `ductOuter` at x = -1.5. The aft sleeve slides to +0.75 over 900 ms, the cascades (D8) are uncovered, ten blocker doors swing into the duct, and the bypass ribbons turn outwards and forwards through the cascades. The core plume is unchanged, which is the lesson.

## A9. Acceptance checks, Part A

Add or change in `selfTest()`:

| Check | Pass when |
|---|---|
| Fan | 18 blades, tip radius <= 1.99, twist >= 45°, tip solidity 0.9 to 1.1 |
| Area ratios | bypass 8.6 ± 0.1, HPC 5.0 ± 0.2, bypass nozzle 0.54 ± 0.02 |
| Compressor squeeze | first / last HPC rotor height >= 4.5 |
| Blade rows | every row height >= 0.04, rotor clearance 0.005 to 0.03, no vertex outside the casing or hub |
| Profiles valid, Geometry sane, Wall thickness | unchanged, still pass |
| Readouts | take-off values 15, 50, **650**, 1600, 650, 550 and 1, 1.5, 40, 38, 1.4, 1 |
| Core temperature | `coreTempAt(0.9, 1) === 1600`, `coreTempAt(1.45, 1) === 1050`, JS and GLSL knot lists identical (compare the strings' numbers) |
| Bearings | 5 entries, each within the x range of its own shaft, 2 ball and 3 roller |
| Budget | detail off: <= 70 / 70 / 64. Detail on: <= 80 (high, medium). Triangles within tier caps in both |
| Detail layer | every non-P1 row of the parts table has a mesh; all are invisible when `S.detail` is false; VSV instance matrices at th = 0 and th = 1 differ |
| Detail pins | at each stop with detail on, every pin projects inside the safe rectangle at 1280x800, 820x900 and 390x844, and no two pin centres are closer than 44 px |
| Notes | all 8 stops have `real` with >= 2 `yes`, >= 2 `simp`, >= 2 `out`; no line over 170 characters; every "Show in 3D" chip names an existing pin |
| Caption fits | still passes at 1280x752 with the new eyebrow button |
| Text size | no text under 14 px, including pins and the note |

By eye (proof renderer, then a real GPU):

- Fan stop: blades clearly swept and overlapping near the tip when seen from the front. Leading edge is an S, not a straight line.
- Compressor stop: the last HPC rows are visibly tiny next to the first.
- Detail on, compressor stop, lever to idle: vanes close, rings turn, two bleed doors open.
- Detail on, control stop: gearbox with three accessories next to the FADEC, not touching it.

---

# Part B. The exploded view, reinvented as a teardown

## B1. The idea

Exploded view stops being a modifier that nudges seven groups along the axis. It becomes a **teardown**: its own full-stage scene, with a story in three chapters, eleven labelled parts, a scrubber, and a way into every part.

- **It takes the whole stage.** The home card, the stop rail and the thrust lever leave. A parted engine does not run.
- **It follows how engines really come apart.** Cowls open first. Then the engine splits into the few big modules it is built and shipped as. Then every part.
- **Position is a pure function of one number, `k` from 0 to 1.** The button plays it, the scrubber drags it, and the camera follows it. Nothing can get out of step.
- **Two layouts.** Landscape stages get a horizontal **bench**. Portrait stages (phones, panes, the stage beside the open course sheet) get a vertical **stack**, nose up, the way workshops stack an engine to build it. The stack gives a phone a tall, large engine with a clean column of labels beside it.
- **Colour tells the two-shaft story.** Everything that turns with the fan shaft is blue, everything on the core shaft is amber, and what stays still is bare metal.

## B2. State and rules

| State | Meaning |
|---|---|
| `S.exploded` | bool, as now |
| `S.xk` | 0..1, the current explode amount (replaces `EXPL.k`) |
| `S.xsel` | selected part id, or `null` |
| `S.xspool` | "Colour by shaft", default `true`, saved in `localStorage['jet-tree-xspool']` |

Rules:

1. Teardown only exists in overview. `setExploded(true)` from stop i first sets `S.stage = 'overview'`, `S.stop = null`, then pre-selects nothing but remembers `APP.xFrom = i`.
2. `go(i)`, Next, search results and part picks that lead to a stop first call `setExploded(false)`.
3. Heat view is switched off on entering teardown and its pill is disabled while it is open (`aria-disabled`, tooltip "Heat view needs a running engine").
4. Orientation: `orient = LAY.xsafe.w / LAY.xsafe.h < 1.25 ? 'stack' : 'bench'`, recomputed on resize.
5. Hash: `explode=1`, `xk=0..100`, `part=<id>`. Add `xk` and `part` to the allowed names.
6. Esc: closes the selected part first, then leaves the teardown.
7. `MODHOME.O` still opens the teardown (`exploded: true`). The course sheet may stay open on wide; the stage beside it uses the stack.

## B3. The eleven parts

`XPARTS` in `01-core.js`. Extents are assembled, in model units. Counts in the facts are computed from `ROWS`, not typed in.

| # | id | Groups | x extent | Max r | Name | Role (30 characters at most) | Shaft | Stop | Modules |
|---|---|---|---|---|---|---|---|---|---|
| 1 | inlet | gInlet | -5.00 .. -4.25 | 2.22 | Inlet cowl | Smooths the air on its way in | fixed | 0 | I |
| 2 | fan | gFan | -4.45 .. -3.25 | 1.99 | Fan | Makes most of the thrust | LP | 1 | M, A |
| 3 | case | gNacelle | -4.25 .. -1.90 | 2.05 | Fan case | Holds the fan, guides its air | fixed | 1 | S |
| 4 | control | gCtl | -3.66 .. -1.78 | 2.30 | Control unit | The engine's computer | fixed | 7 | K |
| 5 | booster | gBooster | -2.98 .. -1.90 | 1.12 | Booster | First squeeze, on the fan shaft | LP | 2 | M |
| 6 | hpc | gHPC | -1.90 .. -0.15 | 0.90 | HP compressor | Does most of the squeezing | HP | 2 | M, T |
| 7 | comb | gComb | -0.15 .. 1.00 | 1.10 | Combustor | Burns fuel in the squeezed air | fixed | 3 | B |
| 8 | hpt | gHPT | 1.00 .. 1.45 | 0.97 | HP turbine | Drives the HP compressor | HP | 4 | H, X |
| 9 | lpt | gLPT | 1.45 .. 2.70 | 1.20 | LP turbine | Drives the fan and booster | LP | 4 | M |
| 10 | nozzle | gNozzle | 2.70 .. 4.50 | 1.19 | Exhaust nozzle | Speeds the hot gas out | fixed | 5 | I |
| 11 | shafts | gShaft | -3.60 .. 2.62 | 0.31 | Shafts and bearings | Link each turbine to its load | both | 6 | S |

Card text for each part (shown when it is selected):

| id | Text | Facts (computed where marked *) |
|---|---|---|
| inlet | A smooth ring that gathers the air and feeds it evenly to the fan. It belongs to the aircraft's nacelle, not the engine, and bolts to the front of the fan case. | About 3 m across · Lined to soak up noise |
| fan | Eighteen wide blades on one disc. It moves over a tonne of air a second and makes most of the thrust. | 18 blades* · Tips beat the speed of sound at take-off |
| case | A strong ring round the fan, built to hold a broken blade. Behind the fan, fixed vanes take the swirl out of the air. | 44 guide vanes* · Carries the control unit |
| control | The engine's computer, the FADEC. It meters the fuel and moves the vanes and valves, many times a second. | Two channels, each able to run the engine · Mounted where it is coolest |
| booster | Three small compressor stages bolted behind the fan. They turn at fan speed and give the core air its first squeeze. | 3 stages* · 186 blades* |
| hpc | Nine stages on the fast core shaft. Each row is smaller than the last, because the air is being squeezed into less and less space. | 9 stages* · 462 blades* · About 10,500 rpm |
| comb | A ring-shaped chamber where fuel is sprayed in and burned. Most of the air flows round the flame to keep the walls from melting. | 18 fuel nozzles* · About 1,600 °C at the exit |
| hpt | Two stages in the hottest gas in the engine. Their one job is to turn the HP compressor on the other side of the fire. | 2 stages* · 132 blades* · Cooled from inside |
| lpt | Five larger, slower stages. They take the energy that is left and send it down the long inner shaft to the fan and booster. | 5 stages* · 460 blades* · About 2,600 rpm |
| nozzle | A narrowing duct and a central cone. They speed the gas up one last time and send it straight out the back. | 12 struts* hold the rear bearing · Core jet about 400 m/s |
| shafts | Two shafts, one inside the other, turning at different speeds. Five bearings hold them, and nothing joins the two except the gas flowing past. | 5 bearings* · Fan shaft inside, core shaft outside |

Shaft chips (shape and words, never colour alone): `● Fan shaft` (blue `#7fb2ff`), `◆ Core shaft` (amber `#ffb14a`), `○ Stays still` (`--ink-3`). The shafts part shows both the ● and ◆ chips.

## B4. Choreography

### Chapters

| k | Detent name | What has happened |
|---|---|---|
| 0 | Whole | Assembled. |
| 0.18 | Cowls off | Cowls and the reverser wall gone, flow and flame gone, rotors slowed. In stack layout the engine has tipped nose-up. |
| 0.55 | Big pieces | Five major modules: inlet cowl, fan module (fan, case, booster), core (HP compressor, combustor, HP turbine), LP turbine, nozzle. Control unit lifted off the case. Shafts laid out beside the core. |
| 1 | Every part | All eleven parts apart. |

### Offsets

`dx` along the axis. `M` is the value at k = 0.55, `F` at k = 1.

| Group | dx M | dx F | Phase 2 window (k) | Phase 3 window (k) | Exploded x extent at F |
|---|---|---|---|---|---|
| gInlet | -1.5 | -4.1 | 0.18 .. 0.40 | 0.55 .. 0.74 | -9.10 .. -8.35 |
| gFan | 0 | -2.6 | none | 0.55 .. 0.78 | -7.05 .. -5.85 |
| gNacelle | 0 | 0 | none | none | -4.25 .. -1.90 |
| gCtl | 0 | 0 | radial pop, see below | none | with the case |
| gBooster | 0 | 2.4 | none | 0.74 .. 1.00 | -0.58 .. 0.50 |
| gHPC | 1.4 | 3.4 | 0.30 .. 0.55 | 0.70 .. 0.96 | 1.50 .. 3.25 |
| gComb | 1.4 | 4.4 | 0.30 .. 0.55 | 0.66 .. 0.92 | 4.25 .. 5.40 |
| gHPT | 1.4 | 5.4 | 0.30 .. 0.55 | 0.62 .. 0.88 | 6.40 .. 6.85 |
| gLPT | 2.6 | 6.4 | 0.24 .. 0.48 | 0.58 .. 0.84 | 7.85 .. 9.10 |
| gNozzle | 3.8 | 7.5 | 0.18 .. 0.42 | 0.55 .. 0.80 | 10.20 .. 12.00 |
| gShaft | 2.9 | 5.6 | fade move, see below | 0.60 .. 0.90 | 2.00 .. 8.22 |
| gCowls | 0 | 0 | fade only | | |

```js
const win = (k, a, b) => easeIO(clamp((k - a) / (b - a), 0, 1));
dx(g, k) = X[g].m * win(k, ...X[g].w2) + (X[g].f - X[g].m) * win(k, ...X[g].w3);
```

Gaps at F: 1.3 (inlet to fan), 1.6 (fan to case), 1.3 (case to booster), 1.0 between core parts, 1.1 (LP turbine to nozzle). Total span -9.10 to 12.00, 21.1 units. Gaps at M: 1.3, 1.4 (fan module to core), 1.2, 1.2. Span -6.5 to 8.3.

The windows are ordered so that the outer part of each pair always leads. I checked each neighbouring pair: the gap never falls below its assembled value at any k. The test in B9 checks it again numerically.

**Other movers**

- **gCowls** (now including `ductOuter`): opacity 1 to 0 over k = 0.02 to 0.12 (drive `tFade` from `1 - win(k, .02, .12)` instead of the old boolean), invisible after.
- **Effects**: ribbons, flames and plumes fade over k = 0 to 0.08 and are hidden above. Breath hidden. `glow` runs from its live value to 0.12 over the same range. Floor shadow and ruler fade out over k = 0.05 to 0.15.
- **Spin**: rotor speed scales from 100% to 15% over k = 0 to 0.15 and stays at 15%, so moving parts can still be told from fixed ones. No spin under reduced motion.
- **gCtl**: pops off the case along the normal at phi = 132°. Offset `(0, -0.602, 0.669) * win(k, .22, .40)` (0.9 units).
- **gShaft**: it cannot slide out through the walls honestly, so it cross-fades. Opacity 1 to 0 over k = 0.18 to 0.28, position jumps to the exhibit place at k = 0.30, opacity 0 to 1 over k = 0.34 to 0.48. Exhibit place at M: bench `(2.9, -3.1, 0)`, stack `(2.9, -1.5, 1.17)`. Then dx runs 2.9 to 5.6 in phase 3 so it stays beside the core as the core spreads.
- **Stack tip-up**: `E.root.rotation.z = -90° * win(k, 0, .18)` when `orient === 'stack'`, else 0. The pivot is the origin. Front of the engine ends up at the top.
- **Colour by shaft**: tint target `S.xspool ? win(k, .12, .30) : 0` on every material with `rec.spool`. Reuse `k.tint` and `TINT`.

### Timing

| Trigger | Motion |
|---|---|
| First ever open (no `localStorage['jet-tree-xpl']`) | The full story: k 0 to 0.18 in 700 ms, hold 250 ms, 0.18 to 0.55 in 1,300 ms, hold 350 ms, 0.55 to 1 in 1,600 ms. Total 4.2 s. Each chapter's header text (B6) swaps at the start of its hold. |
| Later opens, and `e` | k 0 to 1 in 2,200 ms, linear in k (each part's window supplies the easing). |
| Assemble | k to 0 in 1,600 ms. |
| Play button | Runs the full story from the current k. Pressing it again pauses. |
| Scrubber drag | Live. k follows the thumb with no smoothing. On release it does not snap. |
| Detent keys | `[` and `]` (and PageDown, PageUp on the scrubber) animate to the previous or next detent in 600 ms. |
| Any pointer or key input during an auto-play | Cancels the auto-play at the current k. |
| Reduced motion, or proof mode | No auto-play and no tip-up animation. Opening jumps to k = 1 with the 200 ms canvas dip. Detent buttons jump with the dip. Dragging the scrubber still moves parts, since the user is driving, but the camera cuts between the key poses below instead of gliding. |

### Camera

The camera is also a function of k while the user has not orbited (`!CAM.userMoved`). "Reset view" returns to it.

`LAY.xsafe`, the teardown fitting rectangle:

| Layout | x | y | w | h |
|---|---|---|---|---|
| bench (1280x800) | 24 | 230 | W - 48 = 1232 | H - 116 - 56 - 230 = 398 |
| stack, phone (390x844) | 8 | 60 | max(150, min(0.42 W, 260)) = 164 | H - 60 - 156 = 628 |
| stack, pane (820x900) | (W - 584) / 2 = 118 | 72 | 260 | H - 72 - 136 = 692 |
| stack, wide with course open | 24 | 72 | 260 | H - 72 - 136 |

The bench rectangle starts at y = 230 to leave room for the header (88 px) and the upper label row (66 px). Its bottom stops 56 px above the bar for the shafts label.

Key poses (same shape as `POSE`):

| Pose | t | az | el | w x h | Used at |
|---|---|---|---|---|---|
| xBenchM | [0.9, -0.55, 0] | 28 | 10 | 20.4 x 6.3 | bench, k = 0.18 to 0.55 |
| xBenchF | [1.45, -0.55, 0] | 28 | 10 | 20.4 x 6.3 | bench, k = 1 |
| xStackM | [0, -0.9, 0] (world, after the tip-up) | -38 | 24 | 5.0 x 20.5 | stack, k = 0.18 to 0.55 |
| xStackF | [0, -1.45, 0] | -38 | 24 | 5.0 x 20.5 | stack, k = 1 |

- k = 0 to 0.18: `interpCam(home overview params, params of the M pose in LAY.xsafe, easeIO(k / .18))`.
- k = 0.55 to 1: target slides from M to F with `easeIO`. Scale does not change, so the parts spread into the space while the camera holds still.
- az = -38 in the stack looks straight into the cutaway window once the engine is nose-up (the window, phi 0 to 105, then faces world +x to +z).
- Expected scale at k = 1: bench about 61 px per unit at 1280x800 (fan case 280 px across, core parts about 130 px, against 44 px per unit today). Stack: 30.6 px per unit on the phone (fan case 141 px across, labels 50 px apart at the tightest), 33.8 on the pane.
- Orbit stays on. In the stack, dragging sideways turns the engine round its own axis.

**Selected part.** Camera flies in 900 ms to:

| Layout | Pose | Fitted into |
|---|---|---|
| bench | t = part centre, az 38 (nozzle: -30, to look up the tailpipe), el 16, w = `len * cos38 + 2r * sin38 + 0.6`, h = `2r * 1.05 + 0.5` | x 24, y 72, w W - 472, h H - 72 - 132 (clear of the 400 px card on the right) |
| stack | t = part centre (world), az -38, el 24, w = `2r + 0.8`, h = `len * cos24 + 2r * sin24 + 0.8` | phone: x 8, y 60, w W - 16, h 0.54 H - 68 (above the sheet). Pane: x 24, y 72, w W - 48, h H - 72 - 330 |

`len` and `r` come from the table in B3. For `shafts` use the exhibit position. For `control` use r = 0.35, len = 1.9 around the popped-off box.

## B5. Layout

### Bench, 1280x800 (any stage with aspect 1.25 or more)

```
[ top bar:  wordmark   Assemble   (Heat view, disabled)   Detail          search   Course ]

 TAKEN APART · 3 OF 3
 Eleven parts, one job each                       (header, top left, 420 px wide, 88 px tall)
 Blue turns with the fan shaft. Amber turns with the core shaft...

   Inlet cowl          Fan case              HP compressor       HP turbine        Exhaust nozzle
   Smooths the air..   Holds the fan..       Does most of..      Drives the..      Speeds the..
       |                  |                      |                  |                  |
     ( O )    ((fan))   [=========]  (booster)  [HPC]   [comb]    [HPT]   [LPT]     [nozzle >
                |        \  |           |                 |                 |
               Fan    Control unit   Booster          Combustor         LP turbine
               Makes..  The engine's.. First squeeze..  Burns fuel..      Drives the fan..

                                              ====[ shafts ]=====
                                              Shafts and bearings · Link each turbine to its load

[ bar:  ▶  Whole ──●── Cowls off ───●─── Big pieces ────●──── Every part     ● ◆ Colour by shaft     ‹ 5 of 11 › ]
```

- Labels alternate above and below the row, in part order along the axis: inlet above, fan below, case above, control below, booster below, HPC above, combustor below, HP turbine above, LP turbine below, nozzle above. Shafts: below its own exhibit.
- A label is anchored at the projected top (or bottom) of its part's silhouette, 12 px clear, joined by a 1 px vertical leader with a 3 px dot on the part.
- Label width 150 to 180 px. After placing, run a one-dimensional pass per row: sort by x, push neighbours apart until rectangles are 8 px clear, clamp to the stage. A leader may lean up to 20° to follow.
- The row's axis sits at about y = 429 (centre of `LAY.xsafe` offset by the pose's t.y).

### Stack, 390x844

```
[ top bar: wordmark            search   Course ]
 TAKEN APART · 3 OF 3
   ___
  ( O )───── 1  Inlet cowl
             Smooths the air on its way in
  (fan)───── 2  Fan
             Makes most of the thrust
 [    ]───── 3  Fan case
 [    ]      Holds the fan, guides its air
 [  ▪─]───── 4  Control unit
             The engine's computer
   []─────── 5  Booster
 | []─────── 6  HP compressor
 | []─────── 7  Combustor
 | =──────── 8  HP turbine
 | []─────── 9  LP turbine
   \/─────── 10 Exhaust nozzle
 └─ 11 Shafts and bearings (label at the foot of the shaft exhibit, in the label column)

[ sheet, 148 px: title line · ▶ · scrubber · detent chips · Colour by shaft · Assemble ]
```

- The engine fills the left 164 px. Labels form one left-aligned column from x = 186 to W - 8.
- Each label sits level with its part's projected centre. Its leader is a 1 px horizontal line from the part's right silhouette edge to the label column. The control unit's leader runs across the case to a dot on the box. The shafts label sits level with the shaft exhibit's centre, between HP turbine and LP turbine if there is room, otherwise below the nozzle label.
- Minimum pitch is 44 px. If the stage is short and two labels are closer than that (for example 375x667), all labels drop their role line and show names only. Roles then appear in the sheet's title line for the focused or pressed part.
- The header is one line only on the phone (eyebrow plus title, for example "TAKEN APART · 3 OF 3 · Eleven parts"). The chapter sentence shows in the sheet for 5 s after each chapter change, then gives way to the title line.

### Stack, 820x900

Same as the phone, centred as a block: engine column 260 px, 24 px gap, label column 300 px. Role lines may wrap to two lines. Header top left (eyebrow, title, sentence). The bar is a single 64 px row like the bench. The selected-part card opens as a bottom panel 300 px tall.

### What leaves and what stays

| Element | In teardown |
|---|---|
| Home card, caption | Hidden (fade 200 ms). Replaced by the header. |
| Stop rail `#rail` | Its contents are replaced by the teardown bar. The element and its place stay. |
| Thrust lever `#instr` | Hidden. `safeFor` is not used for fitting. `LAY.xsafe` is. |
| Top bar | "Exploded view" pill reads **"Assemble"** with `aria-pressed="true"`. Heat disabled. Detail works (detail parts travel with their groups). Reset view shows after an orbit. |
| Course pill, search | Unchanged. |

## B6. Components

### Header

- Eyebrow, 14 px caps `--ink-2`: `TAKEN APART · n OF 3`.
- Title, 26/30 semibold. Sentence, 15/22 `--ink-2`, 420 px max.
- Swaps with a 150 ms cross-fade at each detent. `aria-live` is off on the header. `#say` announces the title once per chapter.

| Chapter | Title | Sentence |
|---|---|---|
| 1, Cowls off | First, the cowls come off | The smooth outer panels are doors. Mechanics unlatch them and swing them up to reach the engine underneath. (Stack adds: "Workshops often stand an engine on end to build it, so that is how we'll take it apart.") |
| 2, Big pieces | It comes apart in big pieces | An engine is built from a few large modules. A worn one can be swapped without rebuilding the rest. |
| 3, Every part | Eleven parts, one job each | Blue turns with the fan shaft. Amber turns with the faster core shaft. Bare metal stays still. Pick any part. |

Under the sentence in chapters 2 and 3, a quiet link: "Why engines are built this way" which opens course module O ("Testing and staying healthy").

### Labels

- Each label is a `<button class="xlab">` inside `<ol id="xlabs" aria-label="Engine parts, front to back">`, in part-number order regardless of where it sits on screen.
- Content: number in `--f-mono` 14 px `--ink-3`; name 15/20 semibold `--ink`; role 14/18 `--ink-2`; a shaft glyph (●, ◆ or ○) before the name in the shaft colour.
- No box at rest. Text has the stage text shadow (`0 1px 2px #0c0f14cc`). Hover or focus: a `--ctl` pill behind it, radius 10, and the leader and the part's outline brighten (the existing hover emissive, `k.hov`, applied per `rec.grp`).
- Hit area at least 44 px tall and the full label width.
- They appear with the chapter they belong to. At k = 0.18 to 0.55 only five labels show, with module names: "Inlet cowl", "Fan module", "Core", "LP turbine", "Exhaust nozzle", plus "Control unit" and "Shafts and bearings" once those have moved. Each fades in over 200 ms when its part's window ends, and the five module labels cross-fade to the eleven part labels between k = 0.62 and 0.74.
- Positions are recomputed only on frames where the camera or k changed. Use `transform: translate3d`. All leaders are one `<path>` in the existing `#leader` SVG.

Module label roles (chapter 2): Fan module "Fan, case and booster, one unit"; Core "Compressor, combustor, turbine".

### Teardown bar (in `#rail`)

Left to right on the bench and pane:

1. **Play** icon button, 44 px. `aria-label` "Play the teardown" or "Pause".
2. **Scrubber**: `<input type="range" id="xk" min="0" max="100" step="1">`, styled like the rail line. Four detent ticks with 14 px labels under them: Whole, Cowls off, Big pieces, Every part. The label of the current chapter is `--ink`, the others `--ink-3`. Each tick label is also a button that animates to that detent. `aria-label="How far apart"`, `aria-valuetext` such as "Big pieces, 55 percent".
3. **Colour by shaft** switch (`role="switch"`), with a small ● ◆ legend before the words.
4. **Part stepper**: `‹  5 of 11  ›`, 44 px buttons. Steps the selection. With nothing selected, › selects part 1.

Phone (in the sheet, 148 px): row 1 is the title line (chapter title, or the focused part's name and role); row 2 is Play plus the scrubber, with the current detent name at the right end instead of four labels; row 3 is "Colour by shaft", the stepper and an "Assemble" text button.

### Selecting a part

Trigger: press a label, press the part in 3D (pick through proxies using `userData.xpart`), the stepper, or `part=` in the hash. Selecting at k < 0.74 first animates k to 1 (600 ms).

- Camera flies to the part (B4). Every material whose `rec.grp` is not in the part's groups dims to 0.3 (`tDim`), over 300 ms. The selected label stays, moves to sit beside the part, and the other labels fade out.
- **Card.** Bench: right side, 376 px wide, top 72, `--surface`, radius 16, `--shadow-pop`. Pane: bottom panel. Phone: the sheet grows to 46% of the height.
  - Eyebrow: `PART 6 OF 11` and the shaft chip in words ("◆ Core shaft · about 10,500 rpm", "● Fan shaft · about 2,600 rpm", "○ Stays still").
  - Name, 26/30. Text from B3, 16/24. Facts as two or three small tiles.
  - Primary action (quiet button, not orange): **"See it working: Stop 3, Compressor"**. It runs `setExploded(false)` then `go(stop)`.
  - "Go deeper" links to the part's modules, by their friendly names ("Spinning blades", "How air and heat behave").
  - Footer: `‹ Booster` and `Combustor ›` to step, and a close button "All parts".
- P1: up to three sub-labels on the selected part, from existing geometry: fan "18 blades", "Spinner"; case "Guide vanes", "Acoustic lining"; hpc "9 stages", "Discs and drum"; comb "Fuel nozzles", "Liner"; hpt "Guide vanes", "Blades and discs"; nozzle "Rear frame", "Plug"; shafts "Fan shaft (inside)", "Core shaft (outside)", "Bearings".
- "All parts", Esc, or a press on empty stage clears the selection and flies back to the k pose.

### Hover (pointer devices)

Hovering a part or its label lifts that part's emissive (existing hover value) and shows the label pill. Cursor is a pointer. No camera move on hover.

## B7. Accessibility

- Everything works without the 3D picking: the label list is real buttons in part order, the stepper steps, the scrubber is a native range input.
- Keyboard inside teardown: Tab order is top bar, header link, labels 1 to 11 (one tab stop, arrow keys move within, Home and End jump), bar controls, card. Left and Right (global, when focus is not in a field or the scrubber) step the selected part. `[` and `]` step detents. Enter on a label selects. Esc as in B2. `e` assembles. Add these to `KEYLIST` under a "Taken apart" heading.
- `#say` announcements, once each: on open "Taken apart. Eleven parts. Use the list of parts or the slider."; on each chapter its title; on select "HP compressor. Does most of the squeezing. Part 6 of 11. Turns with the core shaft."; on assemble "Engine assembled."
- Canvas `aria-label` in teardown: "3D turbofan engine taken apart into eleven labelled parts. Use the list of parts that follows."
- Focus is moved to the header title on open and to the "Exploded view" pill on assemble. On select, focus moves to the card's name. On close it returns to that part's label.
- Colour is never the only signal: shaft membership is also the ●, ◆, ○ glyphs and the words in the card.
- Contrast: label text `--ink` on the stage with the text shadow, at least 7:1 on the darkest and lightest parts of the stage gradient. Leaders `#f4f1ea99`. `prefers-contrast: more`: labels always get the `--ctl` pill and leaders go to full `--ink`.
- Text never under 14 px. All targets at least 44 x 44.
- Reduced motion as in B4.

## B8. Code map

| File | Change |
|---|---|
| `03-section.js` | `EXPLODE` holds the F offsets for all groups (keeps the course strip and 2D section working). Add `gInlet`, `gCtl` to it. Add `XOFF` (the table in B4) and `xOffset(g, k, orient)` returning `[dx, dy, dz]` and opacity. |
| `04-build.js` | A3 structure changes. Detail meshes. `E.xbox[partId]` filled after build with each part's local bounding box. |
| `05-scene.js` | Replace `EXPL`, `GORDER`, `updateExplode` with `applyTeardown(k, orient)` (sets group positions, root rotation, shaft and cowl opacity targets, effect fades). `poseFor` gains the teardown branch (`xPose(k, orient)`), and the `STOP_DX` branch goes. `anchorWorld` and the new `partAnchor(id, side)` go through `E.root.localToWorld`. `updateMaterials`: `tFade` and `tTint` driven by k, `tDim` by `S.xsel` and `rec.grp`. Delete `POSE.expl`, `POSE.explP`, `STOP_DX`. |
| `06-ui.js` | `LAY.xsafe`, orientation, label layout, teardown bar, header, card. 2D section: `viewBox` for teardown becomes x -10.2 to 13.2. |
| `09-main.js` | `setExploded`, auto-play timeline, scrubber and key handlers, rules in B2, per-frame label projection. Remove the old `updateExplode` calls. |
| `07-course.js` | `stripSVG` exploded `viewBox` becomes `-10.2 -2.8 23.4 5.6`. |
| `01-core.js` | `XPARTS`, new state, hash names, stop `real` notes, N1 to N4. |
| `10-test.js` | Checks in A9 and B9. `__jet.explode(b)` stays; add `__jet.xk(v)`, `__jet.part(id)`. |

**2D fallback (P1).** The section drawing takes the same `dx(g, k)` (ignore dy, dz; shafts stay on the axis and are tinted). The scrubber, labels (bench layout, positioned from the SVG's screen matrix), header and card all work. On portrait the drawing scrolls sideways at 34 px per unit inside the stage, with the labels moving with it. P0 for the fallback is only this: the Exploded view control still works, parts move to the F offsets, and the bar shows the scrubber.

## B9. Acceptance checks, Part B

In `selfTest()`:

| Check | Pass when |
|---|---|
| Cowls fade | At k = 1 (forced update) every material on a mesh under `gCowls` has `visible === false`. At k = 0 all are visible and opaque. |
| Teardown separation | At k = 1 the nine axial parts (all but control and shafts), in order, have x extents at least 0.9 apart. At k = 0.55 the five modules are at least 1.0 apart. For k = 0 to 1 in steps of 0.02, no neighbouring pair in the chain booster, HPC, combustor, HP turbine, LP turbine, nozzle overlaps by more than 0.001, and the inlet stays ahead of the spinner tip. |
| Shafts clear | At k >= 0.55 the `gShaft` box does not intersect any other part's box, in both orientations. |
| Pure function | Setting k = 0.4 directly and animating to 0.4 give identical group positions. k = 0 gives all positions zero, root rotation zero, cowls opaque. |
| Teardown framing | At 1280x800, 820x900, 390x844 and 1280x800 with the course open: at k = 0.55 and k = 1, every part's projected box is inside the stage and clear of the header, the bar and the top bar. Projected fan-case diameter at k = 1 is at least 270 px (bench at 1280x800), 150 px (pane), 135 px (phone). |
| Orientation | bench at 1280x800; stack at 820x900, 390x844 and 1280x800 with the course open. |
| Labels | Eleven labels at k = 1. Each fully on screen. No two label rectangles within 6 px. No label rectangle overlaps another part's projected box (its own leader excepted). Text at least 14 px. Hit height at least 44 px. Every role string 30 characters or fewer. |
| Picking | A ray through each part's projected centre at k = 1 returns that part's id. |
| Select | For each part: after select, its projected box is inside its fitting rectangle with fill at least 0.6, other groups' dim target is 0.3, and Esc restores k pose and dim 1. |
| State rules | `exploded` implies `stage === 'overview'` and `heat === false`. `go(i)` while exploded leaves `exploded === false`. Hash `explode=1&part=hpc` opens with that part selected. |
| Budget | In teardown at k = 1: draws at most 60, triangles within the tier cap. |
| A11y | `#xlabs` has eleven buttons in part order. Scrubber has `aria-valuetext` naming the chapter at 0, 18, 55, 100. |
| Reduced motion | With `rm=1`, opening sets k = 1 on the next frame and starts no timeline. |

By eye, proof renderer first, then a real GPU. Save to `design/teardown-shots/`:

1. `bench-wide-k18.png`, `bench-wide-k55.png`, `bench-wide-k100.png` (1280x800).
2. `bench-wide-select-hpc.png`, `bench-wide-select-shafts.png`.
3. `stack-pane-k100.png` (820x900), `stack-phone-k55.png`, `stack-phone-k100.png`, `stack-phone-select-fan.png` (390x844).
4. `stack-wide-course-k100.png` (1280x800, module O open).
5. `bench-wide-k100-nospool.png` (Colour by shaft off), and one light-theme bench shot.

What a reviewer should be able to say of shot 1c and 3c without help: how many parts there are, what each is called and does, which ones spin together, and which ones are the same shaft. If any of those takes more than a few seconds, the pass has failed.

---

# Priorities and order of work

## P0

| # | Item | Section |
|---|---|---|
| 1 | Cowl fade bug (F1), fan case split, `gInlet`, `gCtl`, `rec.grp` | A3 |
| 2 | Teardown: offsets, choreography, k-driven camera, bench and stack, full-stage layout | B2 to B5 |
| 3 | Teardown: header, eleven labels with roles, bar with scrubber and detents, colour by shaft | B6 |
| 4 | Teardown: select a part (fly, dim, card, "See it working", module links, stepper) | B6 |
| 5 | Teardown accessibility and reduced motion | B7 |
| 6 | Fan blade | A1 |
| 7 | Core proportions | A2 |
| 8 | Number corrections N1 to N5 | A5 |
| 9 | "Real vs simplified" notes, all eight, with the turbine blade drawing | A6 |
| 10 | Detail toggle, pins, and D1 to D5 (vanes, bleed valves, offtake, gearbox, bearings) | A4 |
| 11 | All selfTest checks in A9 and B9 | |

## P1

- Detail parts D6 (fuel manifold, igniters), D7 (cooling holes), D8 (reverser cascades), and seals in D5.
- Sub-labels on a selected part.
- Full teardown in the 2D fallback.
- First-open story timing versus later quick opens (if cut, always use the 2.2 s version and keep the chapter headers).

## P2

- Thrust reverser deploy (A8).
- Idle temperatures per stop (N7).
- Bypass swirl in the ribbons (A7).
- "Colour by" as a three-way choice in the teardown: shaft, material (titanium, steel, nickel alloy, composite, linked to module X), temperature.
- Wider first HPC rotor chord.
- Pylon as a ghost outline in the detail layer, overview only.

## Suggested build order

1. A3 (structure and the cowl bug). Run the existing tests: the assembled view must look the same.
2. B4 offsets and `applyTeardown` with a temporary slider. Get "Teardown separation" and "Pure function" green.
3. Camera, `LAY.xsafe`, bench and stack. Get "Teardown framing" green at all four sizes.
4. Labels, bar, header. Then selection and the card. Then B7.
5. A1, A2, A5 together (they change test targets). Re-run everything.
6. A6 notes, then A4 detail layer.
7. Screenshots in B9, then a pass on a real GPU.

## Risks

- **Root rotation for the stack** is the one new mechanism. Anything that still reads raw model coordinates for screen positions (`anchorWorld`, the arrival pulse, pins) must go through `localToWorld`. The framing and picking checks run in both orientations to catch this.
- **Draw calls** are at the cap today. A3 adds two and gives two back (grooves). Measure before starting A4.
- **Catmull-Rom overshoot** on the edited profiles: measured ranges are clean (outer 0.755 to 0.820, inner 0.519 to 0.700 across the HPC), but "Profiles valid" and "Wall thickness" must be re-run.
- **Label collisions** at unusual window sizes are handled by the one-dimensional push and the names-only fallback. Test 1024x600 and 375x667 by hand.
- None of the 3D has been seen on a real GPU yet. The teardown depends on tint, dim and fade reading well, so it should be the first thing checked there.
