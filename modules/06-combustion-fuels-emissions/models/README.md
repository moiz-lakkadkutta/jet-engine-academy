# models: the procedural annular combustor

`combustor.js` builds the 3D combustor used by the module page. It is a plain script (no modules, no build step) that defines `window.JetCombustor`. It needs only a `THREE` object from three.js **r147**, passed in. `index.html` inlines an identical copy between the markers `/*<combustor-model>*/` and `/*</combustor-model>*/` so the page opens from `file://`; `../tools/check_inline.py` and the page's `__mod.selfTest()` fail if the two differ.

`viewer.html` is a bare viewer (orbit, explode, slice, layers, throttle) for anyone who wants the model alone. It loads three.js r147 from jsDelivr.

**Dimensions are representative of a large turbofan combustor, not taken from any real engine.**

## Scale and axes

- API units are millimetres; the scene uses **1 unit = 100 mm**.
- The engine axis is +x (flow direction). Radius r is measured from the axis; azimuth 0 is +y.
- The cutaway window is centred on azimuth 0: the outer casing is removed over ±80°, the liners over ±40°, exposing five of the 18 injectors.

## Meridional profile (x, r in mm)

| Part | Points |
|---|---|
| Outer casing | (-170, 412) (-120, 412) (-60, 420) corner (-50, 505) (0, 520) (200, 520) (290, 492) (350, 472) |
| Inner casing | (-170, 388) (-120, 388) (-60, 380) corner (-50, 300) (0, 285) (200, 290) (290, 368) (350, 388) |
| Outer liner | (0, 460) (140, 462) (230, 458) (290, 455) |
| Inner liner | (0, 340) (140, 338) (230, 378) (290, 405) |
| Cowls | outer (0, 462) (-25, 455) (-48, 428); inner (0, 338) (-25, 345) (-48, 372) |

18 injectors and swirlers on r = 400 mm, 2 igniters (at 50° and 230°), 36 primary and 36 dilution holes per liner (conventional pattern), cooling slots at x = 24, 104, 190 and 250 mm, 36 nozzle guide vanes. Liner volume about 74 litres.

## Parts (for picking and labels)

`casing`, `diffuser`, `cowl`, `swirler`, `injector`, `manifold` (with `pigtail`), `igniter`, `dome`, `liner`, `primaryHoles`, `dilutionHoles`, `coolingSlots`, `ngv`, plus the effect `flame`.

## API

```js
const m = JetCombustor.build(THREE, { tier: 'high' | 'medium' | 'low', envMap });
scene.add(m.group);
m.setState({ T3, P3, far, split: {dome, primary, dilution, cooling}, lit, mode: 'spray'|'premixed'|'diffusion', smd, arch: 'conv'|'rql'|'lean', pf });
m.setLayer('air' | 'spray' | 'flame' | 'temperature' | 'emissions' | 'sound' | 'slice', on);
m.explode(k, offsets?);  // 0..1; offsets: optional { gCasing: [x, y, z], ... } in scene units (1 = 100 mm), replacing the built-in layout
m.groupPoints(name);     // sampled vertices of one part group (gDiffuser, gCasing, gInnerCasing, gInj, gCowl, gDome, gOuterLiner, gInnerLiner, gNGV), for screen-space layout
m.slice(xmm);            // temperature slice position
m.setInterior('conv' | 'rql' | 'lean');
m.update(t, dt, moving); // call every frame
m.stats();               // {tris, calls}
m.dispose();
JetCombustor.field(x, h, s, state) // -> {T, phi, U, Twall}: the shared teaching field (x mm, h 0..1 across the liner, s 0..1 round a sector)
```

Also exported: `VERSION`, `PROFILE`, `SAMPLED`, `N_INJ`, `INJ_R`, `radiusAt`, `linerH`, `airFrac`, `rampRGB`.

## Export to glTF

```js
// with three r147's examples/js/exporters/GLTFExporter.js loaded
new THREE.GLTFExporter().parse(m.group, gltf => {
  const blob = new Blob([JSON.stringify(gltf)], { type: 'model/gltf+json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'combustor.gltf'; a.click();
});
```

Shader effects (flame, spray, air ribbons) are custom `ShaderMaterial`s and do not survive glTF export; the metal parts do.
