# Module S: the spin rig (procedural 3D model)

There are no model files here on purpose. The whole rig is built in code when the page loads
(`src/rig3d.js`, function `RIG3.build`), from lathed profiles, extrusions and instanced primitives in
three.js r147. That keeps `index.html` self-contained, lets every concept bend, colour, cut or explode
the same parts live, and costs about 20,000 triangles and about 30 draw calls.

## Convention

- Units are "rig metres": the fan disc rim is at radius 0.41, blade tips at 1.2.
- The shaft axis is **+x**; the front of the rig (fan side) faces **-x**.
- Camera poses are given as azimuth / elevation about a target (az 0 = looking from the front,
  az 90 = side on) and a world box that must fit inside the safe rectangle left free by the page's
  panels (`setViewOffset` shifts the projection; FOV 30 degrees). Phone portrait has its own poses.
- Colours are authored in sRGB and converted to linear; lighting is a PMREM RoomEnvironment plus a
  hemisphere, a key and a rim light; post-processing is UnrealBloom (only hot parts bloom) and a final
  pass with ACES tone mapping, vignette and a little grain.

## Parts (group names are used by the lenses, the labels and picking)

| Part | Built from | Used by |
|---|---|---|
| `stand` | boxes and two pylons on a floor plate | every pose; the front pylon hides in front poses |
| `shaft` | a lathe whose vertices are bent on the CPU into the current whirl shape | s6 whirl, mode shapes, s7 |
| `disc` | full lathe of a cotton-reel section (hub, web, rim) with a 270-degree cut version, cut caps and three section slices; a flat annulus and a thin ring are alternatives | s1 tabs, s2 elements, s11 bore crack, s12 fleet |
| `blades` | 24 fan blades, one twisted tapered geometry posed on the CPU and merged into one mesh, vertex-coloured for the stress lens | s1 blade stress, s5 vibration modes, s13 mistuning, s10 blade-off |
| `heavy` | a small dot on the disc | s6 heavy spot and balancing |
| `ring` | a 260-degree containment ring plus a Kevlar band | s10 containment |
| `turbine` | a hot disc with 40 merged blades, shroud and casing | s4 creep (heat tint) |
| `brgF`, `brgR` | races (lathes), instanced balls or rollers, cage bars, an oil-film shell | s7 bearings and dampers |
| `seal` | a labyrinth with instanced fins | s7 seals |
| `gear` | extruded toothed sun, planets, ring and a carrier, driven kinematically so the fan turns at the output speed | s9 gearboxes |
| `oil` | tank, tubes and particles flowing along them, chip particles | s8 oil system |

## Lenses and deformations

- **Stress lens:** per-vertex colour along a stress ramp (cool grey to orange to white-hot) from a
  function `R.stress(x)` the concept supplies (x = 0 bore to 1 rim) and `R.bladeStress(s)` along the span.
- **Heat lens:** the same idea with a heat ramp for s4.
- **Vibration:** blade vertices are displaced by a mode shape (1F bend, 1T twist, 2F) times an
  amplitude that is always labelled "movement exaggerated x N".
- **Whirl:** the shaft centreline follows the Jeffcott or multi-mode shape at the current speed.
- **Explode:** each group has an offset; the explode button or the `E` key toggles it.
- **Events:** blade release (a tangent path, not radial, with the ring catching it or not), disc burst
  into three sectors, crack growth on the bore.

## Fallbacks

- No WebGL, a blocked CDN, a shader compile failure or `#nogl`: the page switches to an inline SVG
  side section and front view (`src/rig2d.js`) driven by the same rig state, so every concept still
  works and still shows the same lenses, labels and events.
- `#proof` draws the 3D scene with a tiny Canvas-2D painter's-algorithm renderer, for screenshots on
  machines without a GPU.

## Editing

Edit `src/*.js`, then rebuild `index.html`:

```bash
cd src
npm install terser clean-css   # once, only needed to minify (without it the page is about 480 KB)
node build.js
```
