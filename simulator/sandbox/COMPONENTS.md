# Engine Workshop: adding your own parts

The workshop (`simulator/sandbox/`) accepts parts from other labs. A part is a plain object passed to
`window.SandboxComponents.register(def)` (browser) or `require('./src/sandbox-physics.js').register(def)` (Node).
`simulator/experimental/components.js` is loaded automatically if it exists, after the physics and before the UI,
so anything it registers appears in the parts bin, the inspector, the wiring view and the solver.

All units are SI: K, Pa, kg/s, J/kg, W, N, m, rpm.

## The definition

```js
SandboxComponents.register({
  id: 'bliFan',                         // unique, camelCase
  name: 'Boundary-layer-ingesting fan', // shown in the bin and inspector
  category: 'compress',                 // intake | compress | heat | extract | route | exhaust | power | thermal
  icon: 'fan',                          // a glyph key used by the bin (see GL in sandbox-app.js); unknown keys fall back to a duct
  level: 4, experimental: true,         // level 1-5 (Beginner..PhD); experimental shows a "New tech" tag
  desc: 'Plain-English first sentence with an everyday analogy. Second sentence with the engineering point.',
  ports: [                              // any number of each; ids are yours
    { id: 'in',  type: 'gas',   dir: 'in' },
    { id: 'out', type: 'gas',   dir: 'out' },
    { id: 'shaft', type: 'shaft', dir: 'in' },            // shaft membership is set by the 'shaft' param, not by links
    { id: 'elec', type: 'elec', dir: 'in' },              // electric bus: any elec link joins the one bus
    { id: 'bleed', type: 'gas', dir: 'out', label: 'Bled air', optional: true }  // optional outputs may stay unconnected
  ],
  params: [                             // every param gets a slider (or select/toggle) automatically
    { key: 'shaft', label: 'Shaft', type: 'shaft', default: 'LP' },
    { key: 'PR', label: 'Pressure ratio', unit: '', min: 1.05, max: 3, step: 0.01, default: 1.4, help: 'One sentence.', level: 1 },
    { key: 'mode', label: 'Mode', type: 'select', default: 'a', options: [['a', 'First'], ['b', 'Second']] },
    { key: 'on', label: 'Chevrons', type: 'bool', default: 0 }
  ],
  solve(ins, p, ctx, node) { ... return result; }
});
```

## `solve(ins, p, ctx, node)`

- `ins`: gas states arriving at your gas input ports, keyed by port id. A port with nothing connected is `undefined`.
- `p`: your params with defaults filled in.
- `node`: `{ id, type, params }`.
- `ctx` (read-only):
  - flight: `alt_m, mach, dT_K, V0, ambient: { T, P, rho, a }, throttle, ab` (afterburner switch)
  - `ctx.shaftDemand(node)`: watts your shaft still needs (use it if you balance a shaft, like a "drive" turbine or a "drive" motor)
  - `ctx.shaftSurplus(this)`: watts left over on your shaft (use it if you absorb power, like a propeller)
  - `ctx.rpm(node)`: your shaft speed, rpm, or 0 if unknown
  - `ctx.wScale(W, def, recovery)`: off-design mass-flow scaling for intakes (call it on your design mass flow)
  - `ctx.burnerT(Tdesign, def, gasIn)`: off-design burner temperature from the throttle (call it on your design exit temperature)
  - `ctx.speedFactor(node)`: off-design compressor work factor (multiply your design temperature rise minus one)
  - `ctx.prevFuel_H2`: hydrogen fuel flow from the last sweep (kg/s), for cryogenic heat sinks
  - `ctx.lowPower`: true below 50% throttle off-design

A **gas state** is `{ W, Tt, Pt, FAR, cpm, kR }` plus anything you add (`Y`, `fuel`, `Vdef` are carried through untouched).
`cpm` and `kR` describe the burnt-fuel chemistry for the built-in thermo (1 and 0 for kerosene; see `FUELS`).
Use `SandboxPhysics.thermo` (`h, cp, phi, gamma, Rgas, TofH, TofPhi, entropy`) and `SandboxPhysics.flow` if you want the same gas model; your own model is fine too.

**Return** (every field optional):

```js
{
  outs: { out: gasState, bleed: gasState },     // keyed by your gas output port ids
  shaft: { consume_W, produce_W, balance: true /* you take exactly ctx.shaftDemand */, absorb: true /* you take the surplus */ },
  elec: { demand_W, supply_W, store: true, maxPower_W, energy_J },   // battery: store
  thrust_N,             // gross thrust you make (nozzles, propellers, fans that exhaust directly). Ram drag is added once per intake by the solver.
  ramDrag_N,            // only if you are an intake: W * V0
  fuel_kgps, fuelKey,   // fuel you burn; fuelKey picks LHV and CO2 from FUELS ('jetA','saf','H2','CH4','NH3')
  heat_W, extHeat_W,    // heat added (extHeat_W counts as energy input, e.g. a reactor)
  power_W, PR, stages, D_m, tipMach,            // shown in the inspector and used for the 3D size
  limits: [{ id, label, value, max, unit, violated, why }],   // 'why' is one plain-English sentence with an analogy
  notes: ['Plain-English note for the learner.'],
  mass_kg
}
```

## How the solver runs your part

Parts are solved in gas-flow order, repeatedly, until every link settles (loops such as recuperators converge in a few sweeps).
Shafts balance through parts marked `balance`; parts marked `absorb` share whatever is left.
A part that throws is reported to the learner as a warning and its outputs are empty, so one bad part never blanks the page.

The 3D bench draws unknown parts as a simple cylinder sized from `D_m` (or 0.3 m). Ask the sandbox thread for a custom mesh hook if you need one.
