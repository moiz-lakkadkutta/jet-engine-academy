# Module I design spec: "Inlets, nozzles, installation & acoustics"

Build target: `modules/04-inlets-nozzles-acoustics/index.html` (one self-contained file) plus files in `exercises/`. Concepts i1..i12 from `knowledge-tree/tree.json`. Every number below was computed from the stated formula (γ = 1.4, R = 287 J/kg/K unless noted); the builder must reproduce them in `__modI.selfTest()` (§9).

---

## 1. Big idea and arc

**Big idea (shown on the first screen, serif):** *"Shape does the work."* The two ends of the engine have almost no moving parts, yet a well-shaped duct can slow air down, push it past the speed of sound, turn it backwards, and keep it quiet. Three laws run through all 12 concepts:

1. **Area sets Mach** (area-Mach relation): inlets and nozzles are the same law run in opposite directions.
2. **Thrust is momentum thrown**: `F = ṁ·Ve + (pe − pa)·Ae`.
3. **Noise grows as jet speed to the eighth power**: so the gentlest throw wins.

Module motto under the title: **Catch it gently. Throw it wisely. Keep it quiet.**

**Four acts, full path order (respects prerequisites):**

| Act | Concepts in order | Level |
|---|---|---|
| 1 Catch | i1 Subsonic inlets → i2 Supersonic inlets → i3 Distortion → i7 Nacelle & pylon | Adv, Grad, Grad, Adv |
| 2 Throw | i4 Nozzles → i5 Mixers, afterburners, vectoring → i6 Thrust reversers | Adv, Grad, Adv |
| 3 Hush | i8 Acoustics basics → i9 Jet noise → i10 Fan noise & liners → i11 Certification | Int, Grad, Grad, Adv |
| 4 Blend | i12 Boundary-layer ingestion & PAI | PhD |

**Beginner path (default for new visitors), 6 concepts:** i8 → i4 → i1 → i7 → i6 → i11. It starts with sound because i8 is the only Intermediate concept and the hook already made the learner curious about noise. On this path only the parts tagged Beginner/Intermediate/Advanced are shown; "The maths" is collapsed to its plain-words summary with a "Show the maths" button; "Go deeper" is folded. The other six concepts stay in the concept row, marked "Later", and remain tappable.

**Level tags for the 7 parts (apply to every concept unless stated):** Hook = Beginner. Intuition = Beginner. In the engine = Intermediate. The maths = the concept's own level. Try it = Intermediate (controls) with an "Expert" toggle at the concept's level. Go deeper = Graduate (PhD / research for the "Open questions" sub-block). Check yourself = mixed, each question tagged.

**Prerequisite chips** at the top of each concept link to the tree: e.g. i4 shows "Builds on: t8 Compressible flow" linking to `../../knowledge-tree/index.html#concept=t8`.

### 1.1 First-30-seconds hook: "Same push, quieter throw"

On load the stage shows the nacelle from behind-and-side (pose `hook`), jet plume glowing, sound rings pulsing outward. One caption card and one big slider, nothing else:

- Eyebrow: `MODULE 5 OF 13 · INLETS, NOZZLES & NOISE`
- Headline (serif, 34 px): **"Same push. Now throw the air slower."**
- Slider label: `Jet speed` (700 → 150 m/s, starts at 600). Thrust is locked at 120 kN (lock icon, "Thrust: 120 kN, locked").
- Live readouts (mono): `Jet speed 600 m/s` · `Nozzle width 0.59 m` · `Sound 0 dB (start)`.
- As the learner drags left: the nozzle and nacelle grow fatter, the plume cools from orange to blue and shortens, sound rings get fainter and further apart, and the dB readout falls. At 300 m/s: `Nozzle width 1.18 m` · `Sound −18 dB` and a line fades in: **"Half the jet speed, same thrust: 64 times less sound power. That single trade is why airliners got fat engines."**
- Physics (same model reused in i9): `A = F/(ρ0·U²)`, `D = √(4A/π)`, `P_ac = K·ρ0·U⁸·D²/c0⁵` with K = 4×10⁻⁵, ρ0 = 1.225, c0 = 340. Relative level `ΔL = 10·log10(P/P600)` = `60·log10(U/600)` at fixed thrust. Check: U=300 → −18.1 dB; U=150 → −36.1 dB.
- Optional `Listen` toggle (off by default; Web Audio noise + level mapped to ΔL, peak gain 0.15, guarded in try/catch; hidden if AudioContext is unavailable).
- Buttons: primary **"Start the module"** (goes to the first concept of the current path), secondary "See all 12 ideas". After the first drag, a nudge: "You just used Lighthill's eighth-power law. We'll build up to it."

---

## 2. Page architecture and UI/UX

Same shell as the knowledge tree: copy its CSS tokens verbatim (`--stage #0c0f14`, `--stage-glow #262d38`, `--stage-raise #171b22`, `--ink #f4f1ea`, `--accent #ff4f00`, `--accent-text #ff7a3d`, `--on-accent #1a0b03`, sheet tokens light/dark, `--f-ui` Inter Tight, `--f-serif` Instrument Serif, `--f-mono` JetBrains Mono, same Google Fonts URL, `--ease-out`). Temperature ramp identical (15 °C `#3f9cff` → 250 `#8fd0ff` → 600 `#ffd9a0` → 970 `#ff9a3c` → 1,300 `#ff4f00` → 1,600 `#fff1d6`). Two extra semantic colours only: **shock** = `#fff1d6` thin bright sheet; **sound** = `#b9a7ff` (soft violet, used only for sound rings, spectra and liner absorption, so sound is never confused with heat).

**Layers.** (1) Stage: full-viewport canvas, always night. (2) Stage chrome: top bar, concept row, on-model labels, the "dock" (the current interactive's 1 to 3 primary sliders). (3) Lesson sheet: the reading surface (light/dark by `prefers-color-scheme`, manual toggle in the top bar, stored in `jet-mod-I-theme`).

**The stage never leaves.** Every slider in the lesson drives the 3D scene live; the dock keeps the main slider touching the stage so cause and effect are seen together.

| Layout | Condition | Stage | Lesson sheet |
|---|---|---|---|
| `phone` | W < 600 | top 44% (min 250 px) | bottom sheet with 3 detents: peek 96 px (title + Next), half 56%, full 92%. Dock sits on the sheet's top edge. Concept row becomes a horizontally scrolling chip strip under the top bar. |
| `pane` | 600 ≤ W < 1100 | top 50% | bottom band, internal scroll |
| `wide` | W ≥ 1100 | full bleed; safe rect is left of the sheet | right sheet 480 px (560 px at W ≥ 1500), collapsible to a 56 px tab ("Explore the model") |

Camera is fitted to the safe rectangle with `setViewOffset`, as in the tree. `html, body {height:100%; overflow:hidden}`; only the sheet scrolls. `100dvh` with `100vh` fallback.

**Top bar (48 px):** back link "← Knowledge tree" (`../../knowledge-tree/index.html`), module title, search button, path switch (`Beginner path` / `Show all`, stored in `jet-mod-I-path`), progress ring "3 / 12", theme toggle, motion toggle (play/pause all animation).

**Concept row (sticky):** 12 chips grouped under four act labels (Catch, Throw, Hush, Blend); each chip = short name + level dot + tick when learned. The current chip is orange. On Beginner path the six "Later" chips are 50% opacity with a small "Later" tag.

**Inside a concept:** a 7-step stepper (Hook · Intuition · In the engine · The maths · Try it · Go deeper · Check yourself), one part per screen, with `Next: <part name>` as the single primary button and a quiet "Back". Each part has a level pill. After Check yourself: "Mark as learned" (auto-ticks if all questions answered correctly) and a next-up card: **"Next: <concept>, because <one-line reason>"**. Prev/next concept arrows are always in the sheet footer.

**Routing (hash only, plain names):** `#home`, `#i1` .. `#i12`, part suffix by dash `#i4-try`, `#i4-maths`, `#i4-deeper`, `#i4-check` etc.; `#lab` (noise lab), `#build` (nozzle experiment), `#challenge`, `#python`. Debug: `#nogl`, `#rm`, `#proof`. No query strings.

**Storage (localStorage, all guarded with try/catch):** `jet-mod-I-learned` (JSON array of ids), `jet-mod-I-quiz` (per-question results), `jet-mod-I-path`, `jet-mod-I-theme`, `jet-mod-I-last` (last hash, powers "Continue where you left off"), `jet-mod-I-hook` (hook seen). Also write learned ids into the tree's `jet-tree-learned` array (merge, never remove) so the map shows the ticks.

**Search:** `/` or the button opens a palette; searches concept names, summaries, analogies, glossary terms (about 60 terms: "unstart", "DC60", "EPNdB", "blocker door", "cut-off", ...) and formulas by name; tolerant of typos (edit distance ≤ 2, as in the tree). Empty state: "Nothing for 'xyz'. Try 'shock', 'reverser' or 'decibel'."

**Interaction rules:** predict-first. Every "Try it" starts with a one-tap prediction ("What do you think happens? A / B / C") before the controls unlock; the result line says "You predicted X. Watch." No alerts, no downloads, no external images, no fetch to other hosts, no microphone. All text ≥ 14 px. Touch targets ≥ 44 px. Sliders have keyboard steps and `aria-valuetext` with units. Focus rings visible after keyboard use only.

**Reduced motion (`prefers-reduced-motion` or `#rm` or the motion toggle):** no camera flights (cut with 150 ms fade), particles frozen as static streamlines with arrowheads, sound rings drawn as static arcs, reverser and shocks jump to their end states; sliders still update everything.

**Charts:** inline SVG, one accent series in orange, references in `--s-ink-3`, axis labels 14 px, always a live value read-out next to the cursor point; no legends (label lines directly).

---

## 3. The 3D centrepiece: "The Rig"

three.js r147 from `https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js` plus `examples/js/controls/OrbitControls.js` (UMD). Optional bloom as in the tree (same add-ons), disabled on the low tier. Procedural geometry only. Units: 1 = 1 m. Axes: +x downstream, +y up, +z toward the viewer on the default side view. One renderer, one scene, five **sets** (groups); exactly one set is visible; switching sets = 250 ms fade out, camera cut, 350 ms fade in.

Pose notation: `az / el / box w×h @ target`. az 0 = pure side view (camera on +z); positive az swings the camera toward the front (−x); el = elevation. Distance is fitted so the box fills the safe rectangle. Orbit and pinch-zoom are always free; a "Reset view" button returns to the concept pose.

### 3.1 Set A, the nacelle (i1, i3, i6, i7, i8, i9, i10, hook)

A LEAP-class high-bypass engine under a wing stub. Revolved profiles (LatheGeometry, 96 segments), stepped cutaway (remove az 0..110° on the viewer side, cut faces painted flat warm grey `#8a8378`); cutaway toggle "Cut / Whole".

| Part | Profile (x, r), metres |
|---|---|
| Inlet lip & barrel (inner) | highlight (−1.55, 1.08); 2:1 ellipse to throat (−1.25, 0.95); diffuser to fan face (−0.35, 1.00). Contraction ratio (1.08/0.95)² = 1.29 |
| Fan cowl (outer) | (−1.55, 1.08) → (−1.2, 1.24) → max (−0.6, 1.30) → (0.6, 1.30) → boat-tail to fan nozzle lip (1.55, 1.02). Wall inner radius at exit 0.98 |
| Spinner & hub | tip (−0.85, 0) → (−0.35, 0.30); hub r 0.30 through the fan |
| Fan | 18 wide-chord blades, x −0.35..−0.05, twisted (stagger 25° hub → 60° tip), InstancedMesh |
| OGVs | 40 vanes, x 0.30..0.50, r 0.52..1.00, InstancedMesh |
| Core cowl | (0.1, 0.50) → (0.9, 0.62) → (1.55, 0.55) → core nozzle lip (2.35, 0.36) |
| Plug | (2.0, 0.22) → (2.9, 0) |
| Pylon | swept box, x −0.2..2.2, y 1.25..1.90, width 0.18, rounded nose |
| Wing stub | extruded aerofoil, chord 4.0, span 5 (z −2.5..2.5), leading edge at (1.4, 1.90), 12% thick |
| Ground plane (toggle) | y = −1.75, faint grid, 30 × 30 |

Sub-systems (hidden until used):
- **Reverser (i6):** translating sleeve = outer cowl x 0.55..1.55, slides aft by 0.55; exposes the cascade ring (16 baskets, x 0.55..1.05, r 1.00..1.26, each a box with 8 thin curved vanes); 12 blocker doors (trapezoid plates hinged on the sleeve's inner wall at x 0.80) swing inward 0 → 55° until they touch the core cowl, driven by drag links. One parameter `deploy` 0..1 (sleeve 0..1, doors start at 0.15).
- **Liner (i10):** on the inlet barrel between x −1.15 and −0.45 a 40° patch is replaced by an exploded cutaway: perforated face sheet (plane with instanced holes), honeycomb core (instanced hex tubes, cell 9 mm drawn at 6× scale for visibility with a "magnified 6×" label), solid backing skin. `linerExplode` 0..1 separates the three layers radially.
- **Chevrons (i9):** fan and core nozzle trailing edges get 12 and 8 triangular serrations (vertex displacement of the last ring, `chevron` 0..1, immersed 5° into the flow).
- **Hook morph:** `fat` 0..1 scales fan-cowl radius ×(1..1.9) and shortens the plume, used only by the hook and i9.

Flow visuals:
- **Inlet streamtube (i1, i7):** 600 particles (300 on low tier) advected through the exact axisymmetric field of a uniform stream plus a point sink at the fan-face centre: `u = U∞·x̂ + V_cw·ẑ − (Q/4π)·(r − r_s)/|r − r_s|³`, with `Q = A0·U∞` (or `ṁ/ρ` when static). Particles inside the dividing streamtube are blue and bright, those outside dim. A translucent blue surface of revolution shows the capture streamtube (far-upstream radius `√(A0/π)`). Particles that would cross the cowl are pushed to the outer surface. Lip stagnation ring drawn in orange at the computed dividing point.
- **Separation bubble (i1, i3):** a ragged dark-blue recirculating patch on the windward inner lip, opacity = separation severity.
- **Total-pressure map (i3):** a disc at x −0.40 coloured blue (full pressure) to dark slate (deficit), sector extent and depth from sliders; the fan blades crossing the low sector flash orange (higher loading).
- **Jets (i9, hook):** core plume cone (ramp colour by temperature, additive) inside a cooler bypass plume; mixing layer as growing noise-displaced rings; sound rings (violet torus slices) emitted at 30..45° to the jet axis with brightness ∝ level.
- **Spinning duct mode (i10):** a tube-shaped shader stripe pattern on the inlet barrel with |m| lobes rotating at `(nB/m)·Ω`; if cut-off it decays exponentially within 0.3 m of the fan and is drawn fading; if cut-on it corkscrews out of the inlet and launches violet rings.
- **Drag arrows (i7):** orange vectors on nacelle skin (friction), pylon junction (interference), and a blue forward arrow on the lip (lip suction).

Poses, Set A:

| Key | Pose | On-model labels (max 5) |
|---|---|---|
| `hook` | az −35 / el 12 / 9×5 @ (1.5, 0, 0) | none (caption only) |
| `i1` | az 55 / el 8 / 6×4.2 @ (−1.2, −0.1, 0) | Highlight, Throat, Fan face, Capture streamtube, Stagnation point |
| `i1-ground` | az 70 / el 4 / 6×4.5 @ (−1.6, −0.6, 0) | Ground vortex, Crosswind |
| `i3` | az 78 / el 5 / 4×3.6 @ (−0.6, 0, 0) | Low-pressure sector, Fan |
| `i7` | az 20 / el 18 / 10×6 @ (0.6, 0.6, 0) | Nacelle, Pylon, Wing, Gully, Lip suction |
| `i6` | az −25 / el 15 / 7×4.5 @ (0.8, 0, 0) | Translating sleeve, Cascades, Blocker doors, Core jet (still forward) |
| `i8` | az 10 / el 25 / 16×9 @ (2, 0, 0) | Microphone, Wavefront |
| `i9` | az −15 / el 10 / 12×6 @ (4, 0, 0) | Core jet, Bypass jet, Mixing layer, Loudest direction |
| `i10` | az 60 / el 6 / 4.5×3.6 @ (−0.5, 0.3, 0) | Fan (18), Vanes (40), Liner, Spinning mode |
| `i10-liner` | az 40 / el 20 / 1.2×0.9 @ (−0.8, 0.98, 0.3) | Face sheet, Honeycomb cell, Backing skin |

### 3.2 Set B, the supersonic inlet (i2)

A 2D two-ramp external-compression inlet (Concorde / F-15 style), drawn upright as an extruded profile, depth z ±0.8, near side wall glass (opacity 0.12). Geometry in the x-y plane: ramp 1 hinged at the origin, angle θ1; ramp 2 hinged at (1.2, 1.2·tan θ1), angle θ1+θ2; cowl lip fixed at **(2.085, 1.707)** (both shocks focus on it at M 2.0, θ1 = θ2 = 10°: β1 = 39.31°, β2 = 49.38° relative to the 10° flow). Behind the lip: throat, a 6° subsonic diffuser 3 m long, engine face disc with a slowly turning compressor. Bleed slot on ramp 2 near the throat (small louvre, lights up when bleed is on).

- **Shocks:** thin emissive quads (`#fff1d6`, additive, soft edges) starting at each hinge at the exact angle from the θ-β-M relation; they update live. The terminal normal shock is a slightly curved quad whose x position follows the back-pressure slider. If θ exceeds θmax(M) the oblique shock is replaced by a detached curved bow shock standing ahead of the ramp.
- **Flow colouring:** a ground-plane strip under the inlet tinted by local Mach (deep blue M>2 → pale blue → white at M 1 → warm amber subsonic) with mono numbers in each zone ("M 2.00", "M 1.64", "M 1.28", "M 0.79").
- **Particles:** fast straight streaks that kink at each shock and visibly slow down; spilled particles pass over the cowl in orange.
- **Unstart animation:** terminal shock snaps forward out of the duct in 120 ms to a bow shock ahead of the lip, particles spill, a camera shake of 6 px for 300 ms (none under reduced motion), readout "UNSTART" in orange.
- **Mode switch:** "External" (default) / "Mixed compression" (cowl grows a forward lip with internal contraction; throat slider appears).

Poses: `i2` az 0 / el 0 / 6×3.4 @ (1.8, 0.9, 0) (true side view so angles read correctly); `i2-3d` az 35 / el 20 / 7×4 @ (2, 0.8, 0). Labels: Ramp 1, Ramp 2, Oblique shock, Normal shock, Cowl lip.

### 3.3 Set C, the nozzle lab (i4, i5)

An axisymmetric nozzle on a short test stand, cut in half lengthwise (y ≥ 0 side wall removed) so the inside is visible. Plenum r 0.45 from x −1.2 to −0.5, cosine contraction to the throat at x 0 (r_t = 0.20), then a conical divergent section of length 0.6 whose exit radius morphs with `Ae/At` (1.0 = convergent, lip at the throat; up to 3.0). For i5 the wall becomes 12 overlapping petals (variable throat and exit, like a fighter nozzle), a V-gutter flame-holder ring appears in the plenum at x −0.9, the plenum lengthens to x −2.2, and a lobed mixer (12 lobes) can be shown at x −2.0.

- **Interior colouring:** wall and a centre-plane strip coloured by local Mach from the quasi-1D solution (same Mach palette as Set B). An internal normal shock is a bright disc at its computed station.
- **Plume:** a chain of N = 8 additive "cells". Under-expanded: the jet boundary bulges outward first; over-expanded: pinches inward first. Cell length `L = 1.306·D_e·√(Mj² − 1)` (Prandtl-Pack), amplitude ∝ |ln(pe/pa)|, each cell 15% dimmer than the last. Perfectly expanded: a straight uniform column. Subsonic: a soft spreading cone, no cells. Mach discs (bright short bars) appear when pe/pa > 2 or < 0.5.
- **Thrust arrow:** orange vector on the stand, length ∝ F, split into a momentum part and a pressure part (the pressure part turns blue and points backwards when over-expanded).
- **Vectoring (i5):** the petal assembly pitches ±20°, plume follows, thrust arrow tilts and a small vertical component arrow appears.

Poses: `i4` az 0 / el 0 / 5×2.8 @ (1.0, 0, 0); `i4-3d` az 30 / el 15 / 5×3 @ (0.8, 0, 0); `i5` az 25 / el 12 / 7×3.6 @ (0, 0, 0). Labels: Plenum, Throat, Exit, Shock diamond, Mach disc.

### 3.4 Set D, the airport (i11)

A tiny diorama at 1:1000: runway strip 3.0 long (3 km), a 3° approach path and a climb path as thin lines, three microphone pins with pulsing rings: **Approach** 2.0 before the threshold on the centreline (aircraft about 120 m up), **Flyover** 6.5 from brake release on the centreline, **Lateral** 0.45 to the side where take-off noise peaks. A simple aircraft glyph (fuselage capsule + wing + two Set A nacelles at 1/40 scale) flies the path on a timeline scrubber; each mic draws its own noise-time trace above it. Pose `i11` az 25 / el 35 / 12×6 @ (3, 0, 0).

### 3.5 Set E, the tail fan (i12)

Rear fuselage (lathe: r 1.0 at x −6 tapering to r 0.35 at x 0), a ducted fan ring around the tail cone at x −0.4 (STARC-ABL layout: duct r 0.35..0.75, 16 blades), a "Podded" twin option (the same fan on a side pylon at z 1.8 in clean air). The fuselage boundary layer is a translucent slate-blue sheath thickening along the body (δ = 0.35 at the fan); velocity-profile combs (rows of arrows, short near the skin) at three stations and behind the aircraft. Wake behind: slate (slow) for the podded case with a separate bright fast jet; for BLI, the fan "fills" the wake so the trailing arrows are nearly uniform. Pose `i12` az −30 / el 14 / 9×4.5 @ (−1.5, 0, 0). Labels: Boundary layer, Tail fan, Wake, Jet.

### 3.6 Materials, performance, fallback

- Metals: MeshStandardMaterial warm greys (cowl `#b9b2a6` rough 0.45 metal 0.6; titanium fan `#8f8a84`; hot nozzle `#6b5a4d`), RoomEnvironment PMREM as in the tree. Selected part gets an orange rim.
- Budgets: high ≤ 300k triangles, low ≤ 120k; ≤ 60 draw calls per set; particles on one Points object; device-pixel-ratio capped at 2 (1.5 on phone). Tier watchdog as in the tree (high → low → 2D).
- **2D fallback (no WebGL, CDN blocked, shader failure, or `#nogl`):** one inline SVG per set drawn from the *same profile tables and the same physics functions*: side-section of the nacelle with animated dash-offset streamlines and the capture streamtube; the ramp inlet with shock lines at the computed angles; the nozzle half-section with Mach colour bands and diamond polygons; reverser as a two-state section with sleeve and doors interpolated by `deploy`; the airport as a plan + elevation; the tail fan with profile combs. All sliders and readouts work identically. A small note: "Showing the flat view. The 3D model needs WebGL."
- Main script wrapped in a guarded boot so one error cannot blank the page; lesson content renders before three.js loads.

---

## 4. Everyday-bridge table (shown on `#home` as "You already know this")

| Concept | Everyday hook | Contrary clue |
|---|---|---|
| i1 Subsonic inlets | Sipping a drink vs sticking your open hand out of a car window | At cruise the inlet's job is to *slow air down*; at take-off it sucks air in from *behind* its own lip |
| i2 Supersonic inlets | A snowplough's angled blade; a queue merging lanes in steps | On Concorde at Mach 2 the intake delivered more of the thrust than the engine |
| i3 Distortion | A pinwheel in gusty wind; a fan behind a half-blocked grille | The fan fights back and partly heals the bad air; a small patch does nothing |
| i7 Nacelle & pylon | A roof box on a car | Spilling air round the lip can cost nothing; a bigger, more efficient fan can burn more fuel |
| i4 Nozzles | Thumb over a garden hose | Past Mach 1, *widening* the pipe speeds the flow up; the airliner nozzle is choked at cruise, not at take-off |
| i5 Mixers, afterburners | Stirring milk into coffee; throwing fuel on a campfire | Stirring two jets together makes more thrust from the same energy; an afterburner gives +60% thrust for 4× the fuel |
| i6 Reversers | Cupping your hand over a hose | Nothing runs backwards and the core keeps pushing forwards; on a dry runway the brakes do most of the work |
| i8 Acoustics | Ripples on a pond | Two engines are +3 dB, not twice as loud; a painful 120 dB moves air pressure by 0.02% |
| i9 Jet noise | Wind howling round a building | The jet has no "speaker"; under 1% of jet power becomes sound, and halving speed cuts it 256-fold |
| i10 Fan noise & liners | A siren; blowing over a bottle; closing scissors | The sound pattern can spin faster than the fan, even backwards; walls full of holes are quieter than solid walls |
| i11 Certification | A driving test at three set points | A quieter meter reading can score "noisier"; on approach the airframe rivals the engines |
| i12 BLI | Drafting behind a truck; a ship's propeller behind the hull | The ideal jet is no jet; "propulsive efficiency" can exceed 100% |

---

## 5. The 12 concepts

Shared helper functions (JS, used by interactives, fallback and self-test):

```
AAs(M,γ)   = (1/M)·[(2/(γ+1))·(1+(γ−1)/2·M²)]^((γ+1)/(2(γ−1)))      // area-Mach
p_pt(M,γ)  = (1+(γ−1)/2·M²)^(−γ/(γ−1));  T_Tt = (1+(γ−1)/2·M²)^−1
M_from_AAs(ratio, supersonic?)  // bisection
NS(M): M2² = (1+(γ−1)/2·M²)/(γM²−(γ−1)/2);  p2/p1 = 1+2γ/(γ+1)·(M²−1)
       pt2/pt1 = [((γ+1)/2·M²)/(1+(γ−1)/2·M²)]^(γ/(γ−1)) · (p2/p1)^(−1/(γ−1))
OS(M,θ): solve tanθ = 2cotβ·(M²sin²β−1)/(M²(γ+cos2β)+2) for the weak β (bisection between μ = asin(1/M) and the β of max θ);
       Mn = M·sinβ; apply NS(Mn); M2 = Mn2/sin(β−θ). Return null if θ > θmax (detached).
Γ(γ) = √γ·(2/(γ+1))^((γ+1)/(2(γ−1)))  → 0.6847 (γ 1.4), 0.6726 (1.33), 0.6673 (1.30)
ṁ_choked = Γ·pt·A*/√(R·Tt)
```

Copy below is final text unless in [brackets] (builder notes). "Q" = quiz; the correct option is marked ✓ and each wrong option has its explanation after "→".

---

### i8 Acoustics basics · Intermediate · Set A pose `i8`

**Hook.** Drop a pebble in a pond and rings spread out. Sound is the same thing in air: tiny ripples of pressure. How tiny? Standing near a jet at a painful 120 dB, the air pressure is wobbling by just 20 pascals, about 0.02% of the atmosphere around you. Your ears are astonishingly sensitive instruments.

**Intuition.** Three ideas carry you through all of aircraft noise. *Loudness* is how big the pressure wobble is. Because ears cope with a range of a million to one in pressure, we count in decibels: every +10 dB is ten times the sound power, and sounds roughly twice as loud. *Pitch* is how many wobbles per second (hertz). *Character*: a **tone** is one pitch (a whistle, a siren); **broadband** noise is all pitches at once (a waterfall, a hiss). A jet engine makes both, and a **spectrum** is the picture that separates them: pitch along the bottom, loudness up the side. [Stage: rings spread from the engine to a microphone pin; a live spectrum floats above it.]

**In the engine.** The fan sings tones (blades chopping air at a fixed rate). The jet roars broadband (turbulence). The airframe hisses. Each has its own fingerprint on the spectrum, which is how engineers know which part to fix.

**The maths.** In words: decibels compare a pressure with the quietest sound a young ear can hear, 20 micropascals.
- `Lp = 20·log10(p_rms / 20 µPa)`. So 1 Pa = 94 dB; 20 Pa = 120 dB; intensity at 120 dB ≈ 1 W/m².
- Adding sources adds *powers*, not decibels: `L_total = 10·log10(Σ 10^(Li/10))`. 80 + 80 = 83.0 dB. 90 + 80 = 90.4 dB (the loud one wins). Ten equal sources = +10 dB.
- Distance (open air, point source): −6 dB per doubling, `Lp = Lw − 20·log10(r) − 11`.
- Wavelength `λ = c/f`: 1 kHz ↔ 0.34 m; 50 Hz ↔ 6.9 m (why low rumble goes through walls).
- A-weighting mimics the ear, which is deaf-ish to low pitch: `R_A(f) = 12194²·f⁴ / [(f²+20.6²)·√((f²+107.7²)(f²+737.9²))·(f²+12194²)]`, `A(f) = 20·log10(R_A) + 2.00`. Checks: −30.3 dB at 50 Hz, −19.1 at 100 Hz, 0 at 1 kHz, +1.3 at 2.5 kHz, −2.5 at 10 kHz.
- Worked example: a twin-jet where each engine alone gives 97 dB at the fence. Both: 97 + 3 = 100 dB. Shut one down and it sounds only slightly quieter. To sound "half as loud" you need −10 dB: a 90% cut in sound power.

**Try it: "The decibel mixer".** Predict first: "Two engines, 100 dB each. Together?" (200 / 110 / 103 ✓). Then three source faders (Fan tone 70..110 dB at an adjustable pitch 200..4,000 Hz; Jet roar 70..110; Airframe hiss 70..110), a distance slider (50..3,200 m, log) and a dB / dBA switch. Live: total level, a bar showing each source's *share of power* (shock value: a source 10 dB down contributes 9%), and the spectrum (tone spike on a broadband hump; jet hump peaks near 200 Hz, airframe near 1.5 kHz). Dock slider: distance. Stage rings fade with distance. Optional Listen.

**Go deeper (Graduate).** The linearised wave equation `∂²p'/∂t² = c²∇²p'`; monopole, dipole, quadrupole sources and their efficiencies (∝ M, M³, M⁵ relative power scaling), the idea that sets up Lighthill in i9. Atmospheric absorption (rises steeply with frequency: about 5 dB/km at 1 kHz but about 30 dB/km at 4 kHz, depending on humidity; ISO 9613-1), ground reflection lobes, Doppler shift `f' = f/(1 − M cos θ)`. Texts: Pierce, *Acoustics* (1981); Kinsler et al., *Fundamentals of Acoustics*; Smith, *Aircraft Noise* (1989). Open question: how annoyance really scales with spectra and number of events (still debated in WHO 2018 guidelines).

**Check yourself.**
1. (Recall, Int) One engine gives 90 dB. Four identical engines give: 96 dB ✓ / 360 dB → decibels never add directly; powers do / 93 dB → that is two engines; each doubling is +3 / 100 dB → +10 dB needs ten engines.
2. (Reasoning, Int) A treatment cuts the jet from 100 to 90 dB but leaves a 95 dB fan tone. The total goes from 101.2 to about: 96.2 dB ✓ / 90 dB → the fan is now the loudest source and sets the floor / 92.5 dB → you averaged; add powers / 185 dB → never add dB.
3. (Reasoning, Beg) Why does a distant aircraft sound like a low rumble? Air absorbs high pitches faster than low ones ✓ / Low sounds travel faster → all pitches travel at the same speed / The engine changes pitch with distance → the source is the same; the path filters it.
4. (Recall, Int) 120 dB corresponds to a pressure wobble of about: 20 Pa ✓ / 1 atm → that would be about 194 dB / 120 Pa → the scale is logarithmic, not linear.
5. (Recall, Beg) Turn a sound up by 10 dB. Its sound power is: 10 times bigger ✓ / 10% bigger → decibels count ratios: +10 dB is ten times the power / twice as big → doubling the power is only +3 dB (although +10 dB does sound about twice as loud)
6. (Reasoning, Beg) A jet roars at 100 dB and the airframe hisses at 90 dB. Together they make about: 100.4 dB ✓ / 190 dB → add the powers, not the decibels / 95 dB → the total is never quieter than the loudest source

---

### i4 Nozzles: convergent & C-D · Advanced · Set C pose `i4`

**Hook.** Put your thumb over a garden hose and the water shoots further: squeeze the exit, gain speed. A jet nozzle does the same with hot gas. But air has a trick water doesn't. Once it reaches the speed of sound, squeezing harder stops working. To go faster still, you have to do the opposite and open the pipe out.

**Intuition.** Below Mach 1, air behaves like the hose: narrower means faster. But as air speeds up it also thins out (its density falls). Near Mach 1 it thins so quickly that it needs *more* room, not less, to keep accelerating. So the fastest nozzle has a waist: converge to Mach 1 at the throat, then diverge to go supersonic. That is the convergent-divergent (C-D, or de Laval) nozzle. The throat is also a gate: once it reaches Mach 1 it is **choked**, like the stadium turnstile. Lowering the pressure outside can't pull any more flow through. [Stage: Mach colours flood through the half-cut nozzle as the learner raises pressure.]

**In the engine.** Airliners use simple convergent nozzles. Fighters and rockets use C-D nozzles, with moving petals because the right exit size changes with speed and altitude. Surprise: a modern turbofan's bypass nozzle is *not* choked at take-off (pressure ratio about 1.5) but *is* choked at cruise (about 2.2 to 2.6), because flying at Mach 0.8 rams the pressure up by 1.52 before the fan adds its share.

**The maths.**
- *Nozzle pressure ratio*, `NPR = pt / pa`: total pressure inside over the ambient outside. It is the only "effort" the nozzle has to spend.
- Choking happens when `NPR ≥ ((γ+1)/2)^(γ/(γ−1))` = **1.893** for air (1.851 for hot gas, γ 1.33).
- Area-Mach: `A/A* = AAs(M)`. Every area ratio above 1 has two answers, one subsonic and one supersonic. For A/A* = 1.6875: M = 0.372 or **M = 2.00**.
- Ideal exit velocity: `Ve = √(2·cp·Tt·(1 − (pe/pt)^((γ−1)/γ)))`. Hotter gas, same pressure, faster jet (Ve ∝ √Tt).
- Thrust: `F = ṁ·Ve + (pe − pa)·Ae`. The second term is "pressure still in the bank" at the exit. Thrust is highest when `pe = pa` exactly.
- The four regimes of a fixed C-D nozzle with Ae/At = 1.6875 (design NPR 7.82):

| NPR | What happens |
|---|---|
| < 1.100 | Subsonic everywhere: a venturi |
| 1.100 to 1.739 | Choked; a normal shock stands inside the divergent part and moves to the exit as NPR rises |
| 1.739 to 7.82 | Full supersonic flow inside; **over-expanded** (pe < pa); oblique shocks squeeze the jet outside: shock diamonds that start by pinching in |
| 7.82 | Perfectly expanded, pe = pa, M_e = 2.00 |
| > 7.82 | **Under-expanded**; the jet balloons out through expansion fans, then diamonds |

- Shock-in-nozzle solver [for the interactive]: bisection on shock Mach Ms in (1, Me,design): `ptr = NS(Ms).pt2/pt1`; `Me = M_from_AAs((Ae/At)·ptr, subsonic)`; require `ptr·p_pt(Me) = pa/pt`. Check: NPR 1.5 → Ms = 1.846 at A/At = 1.491, Me = 0.502.
- Worked example (real numbers): how much does an airliner lose by not fitting a divergent section? Gross-thrust coefficient of a convergent nozzle vs perfect expansion: 0.9996 at NPR 2.2, 0.998 at 2.5, 0.994 at 3, 0.983 at 4, 0.943 at 8. At cruise NPR about 2.2 to 2.6 the loss is under 0.3%, not worth the weight. At a fighter's NPR 8 it is 6%, so fighters pay for petals.

**Try it: "Find the diamonds".** Predict first: "A C-D nozzle designed for NPR 7.8 is run at NPR 3. Compared with a plain convergent nozzle it makes: more thrust / the same / less ✓." Controls: NPR slider 1.0..20 (log; dock), `Ae/At` slider 1.0..3.0, total temperature 300..2,000 K, altitude chips (Sea level 101.3 kPa / 11 km 22.6 kPa, which changes NPR for a fixed pt), γ chip (1.4 cold / 1.33 hot). Live: regime name in plain words, Me, pe/pa, Ve, mass flow per throat area, thrust split (momentum + pressure), and the chart **Cfg vs NPR** = `F / (ṁ·V_ideal)` with three lines: convergent, this fixed C-D, ideal variable. Self-test points: C-D 1.6875 → 0.66 at NPR 1.5, 0.916 at 3, 0.987 at 5, 1.000 at 7.82, 0.975 at 20; convergent 0.994 at 3. Stage: Mach colours, shock disc position, diamonds with Prandtl-Pack spacing. Goal chips: "Make a normal shock stand halfway down the cone", "Get perfect expansion at 11 km", "Find where the C-D nozzle beats the convergent one" (answer: above NPR ≈ 4.4 for this area ratio; builder computes the crossing).

**Go deeper (Graduate / PhD).** Real over-expanded nozzles separate before the ideal theory says (Summerfield criterion: separation near pe/pa ≈ 0.35 to 0.4), which actually *raises* thrust above the ideal over-expanded curve but causes side loads (restricted shock separation in rocket nozzles; Frey & Hagemann 1998). Discharge and velocity coefficients C_d, C_v ≈ 0.98 to 0.995; boat-tail drag; ejector nozzles (J58); plug and aerospike altitude compensation. Method of characteristics for contour design (Rao 1958; the parabolic approximation, Rao 1960). Dual-stream nozzles and the variable-area fan nozzle question for FPR < 1.4 fans (fan stability at take-off). Texts: Mattingly, *Elements of Propulsion* ch. 2 and 10; Farokhi, *Aircraft Propulsion* ch. 6; Anderson, *Modern Compressible Flow*; Shapiro vol. 1. Open questions: predicting separation unsteadiness and side loads; shape-memory or fluidic variable nozzles; nozzle-wing-flap interaction noise for close-coupled UHBR engines.

**Check yourself.**
1. (Recall, Adv) A convergent nozzle at NPR 3.0 has an exit Mach number of: exactly 1 ✓ / about 1.36 → that needs a divergent section; a convergent exit can't exceed Mach 1 / 0.8 → above NPR 1.89 the throat is choked.
2. (Reasoning, Adv) You see shock diamonds that begin by *pinching inward* behind a fighter at take-off. The nozzle is: over-expanded, exit pressure below ambient ✓ / under-expanded → that jet would bulge outward first / un-choked → diamonds need supersonic flow.
3. (Reasoning, Adv) Doubling the total temperature at fixed NPR and throat area changes mass flow and jet speed how? ṁ falls by √2, Ve rises by √2, thrust about the same ✓ / both rise → choked flow goes as 1/√Tt / thrust doubles → F ≈ pt·At·function(NPR): pressure and area set thrust, temperature sets how much air (and fuel) it costs.
4. (Recall, Int) Why do airliners skip the divergent section? At cruise NPR of about 2.5 it would add under 0.3% thrust ✓ / They never choke → they do choke at cruise / Supersonic exhaust is illegal → no such rule; it is a weight-for-benefit trade.
5. (Recall, Beg) NPR, the nozzle pressure ratio, compares: the pressure inside the nozzle with the pressure outside ✓ / the exit area with the throat area → that is the area ratio, the nozzle's shape / the jet speed with the speed of sound → that is the Mach number
6. (Reasoning, Beg) You squeeze a plain narrowing nozzle harder and harder. The air at its exit: stops speeding up at Mach 1 ✓ / keeps getting faster → a narrowing pipe can't push air past the speed of sound / slows down → it speeds up until it chokes at Mach 1, then stays there
7. (Reasoning, Beg) Shock diamonds in a jet tell you that: the jet left at the wrong pressure and is adjusting ✓ / the engine is broken → they are normal; they show a pressure mismatch at the exit / the jet is slower than sound → diamonds need a supersonic jet

---

### i1 Subsonic inlets & lip design · Advanced · Set A pose `i1`

**Hook.** Stick your flat hand out of a car window: the air slams into it. Now sip through a straw: air comes quietly from every direction. An airliner inlet has to do both jobs in one flight, sipping at the start of take-off and standing in a 900 km/h gale at cruise, and hand the fan smooth, even air every time.

**Intuition.** The engine decides how much air it wants; the inlet can't force more in. Picture the "tube" of air far ahead that is destined to enter: the **capture streamtube**. Standing still at full power, the engine sucks from all around, even from behind the lip, so the tube is huge and air must whip round the lip to get in. At cruise the engine wants *less* than the gale offers, so the tube is narrower than the inlet and the extra air spills round the outside. Here is the contrary part: at cruise the air slows down *before* it even reaches the inlet, in open sky with no walls. The inlet is a brake, not a scoop. The fat, rounded lip exists for the low-speed case, so that air can make that sharp turn without tearing away from the wall (separating).

**In the engine.** Lip (highlight) → throat (narrowest point, Mach about 0.7 to 0.75 at take-off) → a short diffuser → fan face (Mach about 0.5 to 0.65). Lips are thicker at the bottom and sides (for nose-up rotation and crosswind) and the whole inlet droops a few degrees to meet the wing's upwash. Liners line the barrel (i10). Anti-ice heats the lip.

**The maths.**
- Mass flow is conserved along the streamtube, so areas follow Mach numbers: `A0/A_th = AAs(M0)/AAs(M_th)`. With the lip's contraction ratio `CR = A_hl/A_th` (about 1.2 to 1.35): **mass-flow ratio** `MFR = A0/A_hl = AAs(M0) / (AAs(M_th)·CR)`.
- Worked example (CR 1.3): take-off roll at M0 0.2, throat M 0.72 → MFR = 2.9635/(1.0806·1.3) = **2.11** (the engine swallows a tube twice its own mouth). Cruise M0 0.8, throat 0.70 → 1.0382/(1.0944·1.3) = **0.73**. Descent at idle, throat 0.35 → **0.45** (most of the oncoming air spills).
- Quality is measured by **pressure recovery** `π_d = pt2/pt0`: about 0.995 or better at cruise. Each 1% lost costs roughly 1% or more of thrust, because every stage downstream multiplies the loss.
- Fan-face flux check: CFM56-7B, about 350 kg/s through a 1.55 m fan (hub/tip 0.3, annulus 1.72 m²) → 204 kg/s/m², which is M ≈ 0.6 at sea level (choking flux would be 241).

**Try it: "Feed the fan".** Predict first: "The aircraft is parked at full power. Where does the air entering the engine come from? Straight ahead only / from all around, even behind the lip ✓ / mostly from below." Controls: flight Mach 0..0.85 (dock), throttle (sets throat Mach 0.30..0.78), crosswind 0..20 m/s, lip chip (Thin CR 1.2 / Thick CR 1.35), ground on/off. Live: MFR, capture-tube diameter, where the stagnation ring sits (outside lip / on highlight / inside lip), throat Mach with a "choking soon" warning above 0.8, and a lip status pill: *Attached* / *Separated* (illustrative rule: separated if crosswind ≥ 15 m/s (thin) or ≥ 20 m/s (thick) while flight speed < 20 m/s and throat Mach > 0.55; text says "real limits come from wind-tunnel tests and CFD"). With ground on, low speed and high power, a ground vortex rope appears from the ground into the inlet (text: "this is how engines pick up grit"). Goal chips: "Make the streamtube exactly match the highlight (MFR = 1)"; "Separate the lip, then fix it without touching the throttle".

**Go deeper (Graduate / PhD).** Lip suction and pre-entry (additive) drag: in ideal flow the forward suction on the lip exactly cancels the drag of the spilling streamtube; spillage drag is what is left when the lip can't deliver it (Seddon & Goldsmith, *Intake Aerodynamics*, ch. 9). Drag-rise from supersonic flow over the cowl at low MFR; lip Mach peaks about 1.3 to 1.5 at crosswind before shock-induced separation. Short inlets for ultra-high-bypass fans (L/D falling from about 0.5 to about 0.25) where the fan and inlet must be designed as one (Peters, Spakovszky et al. 2015, J. Turbomach.). Ground-vortex formation maps (Murphy & MacManus 2011). Scarfed inlets for noise. Open questions: active flow control on very short lips; crosswind separation hysteresis; body-force fan models in inlet CFD.

**Check yourself.**
1. (Reasoning, Adv) At cruise, where does most of the slowing-down from Mach 0.8 to the fan-face Mach happen? In free air ahead of the lip ✓ / In the diffuser → the diffuser does a small part; the streamtube widens before the highlight / At the fan → the fan adds energy; it wants slow, even air delivered.
2. (Recall, Adv) Why are inlet lips thick and round? So air can turn round them at low speed and in crosswind without separating ✓ / To reduce cruise drag → a thin lip is better at cruise; thickness is the price of take-off / To hold fuel → no.
3. (Reasoning, Adv) MFR = 0.73 at cruise means: the captured streamtube's area is 73% of the highlight area and the rest spills ✓ / 27% of pressure is lost → MFR is about areas, not pressure / the inlet is choked → choking is about throat Mach reaching 1.
4. (Reasoning, Grad) Spilled air in ideal flow causes no net drag because: lip suction pulls forward by the same amount ✓ / spilled air has no momentum → it does; the balance is with lip suction / the nacelle is behind it → bookkeeping, not physics.
5. (Recall, Beg) Parked at full power, the engine takes its air from: all around, even from behind the lip ✓ / straight ahead only → standing still it sucks from every direction, like a straw / mostly from below → it sucks from all round, not just the ground side
6. (Reasoning, Beg) Why do airliner inlets have thick, rounded lips? So the air can curve round them without tearing away ✓ / to look streamlined → a thin, sharp lip would make the air separate in a crosswind / to hold fuel → the lip is an aerodynamic shape, not a tank
7. (Reasoning, Beg) A crosswind makes the lip separate as the take-off roll starts. Which helps without touching the throttle? Rolling faster down the runway ✓ / waiting at standstill → forward speed is what relieves the lip / a thinner lip → a thinner lip separates sooner

---

### i7 Nacelle & pylon integration · Advanced · Set A pose `i7`

**Hook.** Strap a roof box on a car and you feel it at the fuel pump. A jet engine pod is a roof box the size of a small bus, hung under the wing. Where you hang it, and how fat it is, can undo much of what the engine's designers won.

**Intuition.** Three bills arrive with every nacelle. **Skin friction**: air rubbing over about 30 m² of surface. **Interference**: the nacelle, pylon and wing each speed air up; put them close and their fast patches pile up into extra drag (or shocks). **Weight**: a heavier pod needs more lift, and lift costs drag. Now the contrary clue: a bigger fan throws air more gently and so is more efficient *on the test stand*, but its nacelle is bigger, draggier and heavier. Past a point the aircraft burns *more* fuel. The best fan is not the most efficient fan; it is the best compromise.

**In the engine.** Under-wing, ahead of the leading edge, is the classic position: the engine's weight relieves wing bending, the inlet sees clean air, and maintenance is at head height. The pylon carries thrust and all services. The 737's flattened nacelle and the 737 MAX's engines moved forward and up are the same problem: big fan, small ground clearance.

**The maths.**
- Nacelle friction drag: `D = q·Cf·FF·S_wet`, with `q = 0.7·p·M²`, turbulent `Cf = 0.455/(log10 Re)^2.58 / (1+0.144M²)^0.65`, form factor FF about 1.25.
- Worked example (A320neo-class, M 0.78 at 11 km): q = 9.64 kPa; Re on a 4.5 m nacelle = 2.7×10⁷ → Cf = 0.0024; S_wet ≈ 33 m² → **D ≈ 970 N per nacelle**. Two nacelles ≈ 1.9 kN, about 5% of an aircraft drag of about 37 kN (65 t at L/D 17), before pylons and interference.
- Propulsive efficiency `η_p = 2/(1 + Vj/V0)` pulls the other way: slower jet, bigger fan, better η_p.
- **Trade model for the interactive** (per engine, cruise M 0.78, 11 km: T0 216.65 K, p0 22,632 Pa, V0 230.1 m/s, Tt0 243.0 K, pt0 33,827 Pa): for fan pressure ratio FPR: `pt_j = pt0·0.995·FPR·0.985`; `Tt_j = Tt0·(1 + (FPR^(2/7) − 1)/0.92)`; `Vj = √(2·cp·Tt_j·(1 − (p0/pt_j)^(2/7)))`, cp 1004.5. Iterate: nacelle length `Ln = 1.2 + 1.65·D` (4.5 m at D 2.0), `Cf` from the Reynolds number on Ln with the formula in the maths, `D_nac = q·Cf·1.25·(π·1.25D·Ln·0.9)`; `W_drag = W_k·(D/2)^2.4·9.81/17` (W_k = 4,000 kg "classic" or 2,800 kg "slim, light"); `F = 18,000 + D_nac + W_drag`; `ṁ = F/(Vj − V0)`; fan area = ṁ / flux(M 0.65, pt0, Tt0), `D = √(4A/(0.91π))`. Shaft power `P = ṁ·cp·(Tt_j − Tt0)`; fuel flow = `P/(0.50·43 MJ/kg)`. Self-test (classic): FPR 1.3 → D 2.48 m, 0.327 kg/s; 1.5 → 1.91 m, 0.306 (nacelle drag 871 N); minimum at FPR 1.59, D 1.78 m, **0.3049 kg/s**; 1.8 → 0.308. Slim: minimum near FPR 1.51 at 0.296 kg/s. [Label it "a sketch model: fan only, fixed core efficiency".]

**Try it: "Find the bucket".** Predict first: "Make the fan bigger and bigger at the same thrust. Fuel burn: keeps falling / falls then rises ✓ / keeps rising." Controls: FPR slider 1.15..1.9 (dock; the stage nacelle's diameter follows D), technology chip (Classic / Slim & light), position chips (Under wing forward / Tucked close / Over wing) that change an interference multiplier on D_nac (1.0 / 1.25 / 1.1) and switch on the gully shock glow for "Tucked close". Live: fan diameter, jet speed, η_p, nacelle drag, weight drag, fuel flow, and the bucket curve with the current point and the minimum marked. Closing line when the learner finds the minimum: "You just did, in ten seconds, the trade that set fan pressure ratios near 1.6 in the 1990s and near 1.4 to 1.5 today."

**Go deeper (Graduate / PhD).** Thrust-drag bookkeeping (what counts as engine, what as airframe; AGARD-AG-237; the "stream-tube" convention). Whitcomb's area rule and why nacelles are placed so the summed cross-section stays smooth; the wing-pylon-nacelle "gully" and jet-flap interaction. Natural-laminar-flow nacelles (787). Under-wing vs over-wing (HondaJet; Fujino 2003) vs rear fuselage. Aft-body and nozzle installation effects on thrust (C_fg installed). Texts: Seddon & Goldsmith ch. 9, 14; Obert, *Aerodynamic Design of Transport Aircraft*; Raymer for Cf and FF methods. Open questions: close-coupled UHBR installation (jet-wing-flap noise and drag), open-fan (CFM RISE) installation and blade-off shielding, coupled adjoint aero-propulsive optimisation (Gray, Martins et al. 2018 onward).

**Check yourself.**
1. (Reasoning, Adv) Why doesn't every airliner have the largest possible fan? Nacelle drag and weight grow faster than the propulsive gain past the optimum ✓ / Big fans are less efficient → their propulsive efficiency is better; the *installation* is the cost / Regulations cap diameter → no; ground clearance and the fuel-burn bucket do.
2. (Recall, Adv) Which three "bills" does a nacelle bring? Friction, interference, weight ✓ / Friction, heat, noise → heat is not an external drag term / Lift, thrust, drag → those are aircraft forces.
3. (Reasoning, Adv) Mounting the engine ahead of and below the wing helps structurally because: its weight opposes the wing's upward bending ✓ / it adds lift → nacelles add little lift / it shortens the fuselage → unrelated.
4. (Recall, Beg) A bigger fan making the same thrust throws its air: slower ✓ / faster → more air for the same push means a slower jet / at the same speed → the same push from more air needs a slower jet
5. (Reasoning, Beg) Why not make the fan enormous? Its pod gets so heavy and draggy that it eats the saving ✓ / it would be too quiet → quieter is welcome; the limit is drag and weight / a big fan cannot spin → it just spins more slowly
6. (Recall, Beg) The "bucket" in this idea is: a fuel-burn curve with the best fan size at the bottom ✓ / a fuel tank inside the nacelle → it is the shape of the curve, not a tank / the space under the wing → it is the shape of the fuel-burn curve

---

### i6 Thrust reversers · Advanced · Set A pose `i6`

**Hook.** Cup your hand over a running hose and the spray comes back at you, and the hose shoves backwards into your grip. A thrust reverser is that hand: it makes the engine help stop the aircraft it normally pushes.

**Intuition.** Nothing spins backwards. The engine runs normally; we just redirect its airflow. On a big turbofan only the cold bypass stream is turned. The **sleeve** slides back, **blocker doors** drop across the bypass duct, and the air escapes through **cascades** (rows of little turning vanes) forward and outward at about 45°. Two contrary facts: the hot core jet keeps pushing *forward* the whole time, and a big part of the braking comes from something that is always there: the engine has to stop the oncoming air to swallow it (ram drag), and with forward thrust cancelled that drag finally shows.

**In the engine.** Three families: **cascade / translating sleeve** (CFM56-7B, GE90, LEAP, most airliners), **pivoting doors** (CFM56-5B on the A320, four petals), **target / bucket** (older low-bypass engines such as the JT8D; whole jet turned). Interlocks matter more than anything: an in-flight deployment destroyed Lauda Air flight 004 in 1991, and since then large-turbofan reversers have a third, independent lock. Crews cancel reverse by about 60 to 80 knots to avoid re-swallowing hot gas and debris. The A380 has reversers on its two inboard engines only.

**The maths.**
- Retarding force: `F_rev = η·ṁ_fan·V_fan·cos θ + (ṁ_fan + ṁ_core)·V0 − ṁ_core·V_core`, where θ is the efflux angle from straight ahead and η ≈ 0.9 covers leakage and vane losses.
- Worked example (narrow-body engine at reverse power, "about" values: ṁ_fan 250 kg/s, V_fan 230 m/s, ṁ_core 45 kg/s, V_core 330 m/s, θ 45°, V0 70 m/s ≈ 136 kt): reversed fan 36.6 kN + ram drag 20.7 kN − core 14.9 kN = **42 kN per engine**. At 20 m/s the ram term shrinks to 5.9 kN and the total to 28 kN: reversers fade as you slow.
- Compare the wheel brakes on a 60 t aircraft: `μ·m·g` = 235 kN dry (μ 0.4), 118 kN wet (0.2), 29 kN on ice (0.05). Two reversers give about 85 kN regardless. Dry: a helper. Icy: the main brake. (Certified dry-runway landing distances take no credit for reverse thrust.)

**Try it: "Stop the jet".** Predict first: "With reversers deployed, the core's hot jet: also reverses / keeps pushing forwards ✓ / stops." Controls: Deploy lever (0..1, drives sleeve, doors, cascades; dock), ground speed 140..0 kt, reverse power (idle..max, scales ṁ and V), runway chips Dry / Wet / Icy, efflux angle 30..60° (Expert). Live: stacked bar of decelerating forces (brakes, reversers split into fan-reversed + ram − core, aerodynamic drag `½ρV²·S·C_D` with S·C_D = 12 m² with spoilers), stopping distance from 140 kt integrated numerically (m = 60 t, two engines), and a re-ingestion warning glow at the inlet below 60 kt at max reverse. "Run landing" plays the deceleration on a mini runway strip; toggling reversers off on "Icy" shows the distance balloon.

**Go deeper (Graduate).** Reverser effectiveness maps; efflux tailoring (each cascade basket has its own vane angle to keep plumes off the wing, fuselage, ground and inlet); blocker-door loads and rejected-take-off cases; aborted-deployment stability (fan back-pressure while doors transit, a link to fan surge margin in m3); electric actuation (A380 ETRAS); certification rules CS 25.933 (in-flight deployment must be shown controllable or extremely improbable). Texts: Mattingly; Farokhi ch. 6; Yetter, NASA TM-109158 (1995) on reverser concepts. Open questions: reversers for very short UHBR nacelles (blockerless, variable-pitch fan reverse as in open rotors and the old QCSEE programme) and their inlet-as-exhaust aerodynamics.

**Check yourself.**
1. (Recall, Adv) In a cascade reverser, what blocks the bypass duct? Blocker doors ✓ / The cascades → they only turn the flow once it is diverted / The fan stops → the fan keeps running at power.
2. (Reasoning, Adv) Why are reversers most valuable on an icy runway? Their force doesn't depend on tyre grip ✓ / Cold air is denser → a small effect, not the reason / Brakes are switched off on ice → no; they simply can't grip.
3. (Reasoning, Adv) Why does reverse thrust fade as the aircraft slows? The ram-drag part falls with speed, and re-ingestion forces crews to cancel it ✓ / The engine cools → no / Cascades close automatically → they are fixed vanes.
4. (Recall, Int) At about 45° efflux, what fraction of the fan jet's momentum acts as braking? About 70% (cos 45°) ✓ / 100% → it would need to blow straight ahead, into the inlet / 45% → use the cosine, not the angle.
5. (Recall, Beg) A thrust reverser on an airliner mainly turns round: the cold fan air ✓ / the hot core jet → the core keeps blowing backwards and still pushes forwards / the air under the wing → it turns the engine's own fan stream
6. (Reasoning, Beg) Reversers matter most on: an icy runway ✓ / a dry runway → there the brakes grip well and do most of the work / a long runway → the danger is a slippery one, where brakes cannot grip
7. (Reasoning, Beg) Why do crews stow the reversers at low speed? The reversed air would curl back into the inlet ✓ / to save fuel → it is about swallowing hot gas and grit / the doors get tired → the reason is re-ingestion of the engine's own exhaust

---

### i11 Noise certification · Advanced · Set D pose `i11`

**Hook.** Every airliner type takes a driving test for noise before it may carry a passenger. Examiners put microphones at three set spots around a runway, the aircraft flies past, and three numbers decide whether it passes.

**Intuition.** One number can't capture annoyance, so the test listens three ways. **Lateral** (sideline): beside the runway at full power, a test of raw engine noise. **Flyover**: under the climb-out, a test of how fast you climb away and how much you can throttle back. **Approach**: under the glide path with the aircraft low and engines throttled, where the whine of the fan and the hiss of flaps and landing gear matter as much as the jet. And the unit is not plain decibels but **EPNdB**, which adds penalties for what humans hate: piercing tones and noise that drags on. So an aircraft can read lower on a sound meter and still score worse.

**In the engine (and the rulebook).** ICAO Annex 16, Volume I. Microphones 1.2 m above the ground. Points: **lateral** 450 m from the runway centreline, at the point of loudest noise after lift-off; **flyover** 6,500 m from brake release; **approach** 2,000 m before the threshold on a 3° glide path (aircraft about 120 m overhead). Chapters tighten with time: Chapter 3 (1977), Chapter 4 (2006: cumulative margin of at least 10 EPNdB against Chapter 3), Chapter 14 (2017 for aircraft of 55 t and above, 2020 for lighter ones: at least 17 cumulative, and at least 1 at every point).

**The maths.**
- EPNL = PNLTM + D. *PNL* (perceived noise level) weights each one-third-octave band by how "noisy" it sounds (noy tables); *T* adds a tone correction (up to about 6.7 dB); *M* is the maximum during the flyover; *D* is the duration correction `D = 10·log10(Σ 10^(PNLT(k)/10)·Δt / 10 s) − PNLTM`, summed over the time within 10 dB of the peak (Δt 0.5 s).
- Chapter 3 limits (M = maximum take-off mass in tonnes, straight lines in log-mass between plateaus):

| Point | Formula (EPNdB) | Floor | Ceiling |
|---|---|---|---|
| Lateral | 80.87 + 8.51·log10 M | 94 (≤ 35 t) | 103 (≥ 400 t) |
| Approach | 86.03 + 7.75·log10 M | 98 (≤ 35 t) | 105 (≥ 280 t) |
| Flyover, 2 engines | 66.65 + 13.29·log10 M | 89 (≤ 48.1 t) | 101 (≥ 385 t) |
| Flyover, 3 engines | 69.65 + 13.29·log10 M | 89 (≤ 28.6 t) | 104 (≥ 385 t) |
| Flyover, 4 engines | 71.65 + 13.29·log10 M | 89 (≤ 20.2 t) | 106 (≥ 385 t) |

- Worked example: a 79 t twin (A320neo-class). Limits: lateral 97.0, flyover 91.9, approach 100.7, total 289.6. With illustrative measured levels of about 85.5 / 81.0 / 92.5 (sum 259.0) the cumulative margin is about 30.6 EPNdB: passes Chapter 14 (needs 17) with room to spare. (Certified values for every type are published in the EASA noise database.)

**Try it: "Be the examiner".** Predict first: "Two flyovers peak at the same PNL. One has a strong fan whine and lasts twice as long. Its EPNL is: the same / higher ✓ / lower." Panel 1 (stage): scrub the aircraft along take-off and approach paths; the three mic traces draw live (level from `L = L_ref − 20·log10(r/r_ref)` − atmospheric term, with source level set by a thrust chip: Full / Cutback / Approach); markers show the 10-dB-down window. Panel 2: mass slider 20..600 t (log), engines 2/3/4, three level inputs (steppers, 0.1 dB) with presets ("1970s tri-jet", "1990s twin", "2020s twin", all labelled illustrative) → margins at each point, cumulative margin, and pass/fail pills for Chapters 3, 4 and 14 (Ch. 4 also needs ≥ 2 dB summed at any two points; Ch. 14 needs ≥ 1 dB at each). Panel 3 (Expert): tone-penalty slider 0..6.7 dB and duration slider 5..40 s → EPNL from the formula on a parabolic PNLT history, showing D ≈ 10·log10(t10/17.7) for this shape (the usual rule of thumb is t10/20).

**Go deeper (Graduate).** Full EPNL procedure (Annex 16 Vol. I App. 2; noy tables, spectral irregularity tone correction, bandsharing); trade-offs allowed in Chapter 3; flight-path corrections to reference conditions; noise-power-distance curves and airport contour models (ECAC Doc 29, FAA AEDT); local rules that bite harder than ICAO (London QC system, night curfews). Source breakdown by condition: jet dominant at lateral for low-bypass engines, fan at approach, airframe now comparable at approach (Dobrzynski 2010, J. Aircraft). Open questions: metrics for supersonic transports (landing/take-off rules) and sonic-boom PLdB limits for the X-59; rules for open-fan engines and urban air mobility, where tonal content differs from what EPNL was tuned on.

**Check yourself.**
1. (Recall, Adv) The three certification points are: lateral, flyover, approach ✓ / taxi, take-off, cruise → cruise and taxi are not measured / front, side, rear → they are places on the ground round the runway.
2. (Reasoning, Adv) Why can cutting a fan tone improve EPNL more than the dB drop suggests? The tone penalty goes away as well ✓ / tones carry more energy → often less; it is annoyance weighting / microphones miss tones → they don't.
3. (Recall, Adv) The 2-engine flyover limit at 79 t is about: 91.9 EPNdB ✓ / 101 → that is the plateau for ≥ 385 t / 89 → that is the floor below 48.1 t.
4. (Reasoning, Adv) Heavier aircraft get higher limits because: they need more thrust, and the rule trades noise against transport capacity ✓ / they fly higher → not at the measuring points / they are older → mass, not age, sets the line.
5. (Recall, Beg) Noise certification measures an aircraft at: three microphones, lateral, flyover and approach ✓ / one microphone at the gate → the rule uses three set points near the runway / inside the cabin → it judges the noise the neighbours hear
6. (Reasoning, Beg) Two flyovers have the same loudest moment, but one whines and lasts longer. Its score is: higher ✓ / the same → EPNdB also punishes tones and long exposure / lower → a longer, whinier pass adds noise, not subtracts it
7. (Reasoning, Beg) Compared with a small airliner, a much heavier one is allowed: a little more noise ✓ / exactly the same noise → the limits rise with maximum mass / less noise → heavier aircraft get slightly higher limits

---

### i2 Supersonic inlets · Graduate · Set B pose `i2`

**Hook.** A snowplough doesn't hit snow flat-on; its angled blade peels it aside. Air arriving at Mach 2 must be slowed to about Mach 0.5 before any compressor can touch it. Do it in one go and you throw away 28% of the pressure. Do it with a few angled "blades" of air and you keep 95%. On Concorde at cruise, this piece of shaped metal produced more of the thrust than the engine behind it.

**Intuition.** Supersonic air can't be warned: it only finds out about an obstacle at a **shock**, a paper-thin jump where it slows and its pressure leaps. Shocks waste useful pressure, and the waste grows steeply with strength: one big slam is far worse than several gentle nudges. Like a motorway closing lanes one at a time. So a supersonic inlet uses angled **ramps** (or a cone) to make weak **oblique shocks**, then finishes with a weak **normal shock** to go subsonic. The catch: the angles that are right at Mach 2 are wrong at Mach 1.5, so ramps must move, and the final shock must be held in place by a control system. If it slips out the front, the inlet **unstarts**: thrust collapses with a bang.

**In the engine.** Pitot (one normal shock): F-16, simple, fine to about Mach 1.6. External compression with variable ramps: Concorde, F-15. Mixed compression (some shocks inside the duct, highest recovery, can unstart): SR-71's moving spike, XB-70. Bleed slots suck away tired boundary layer where shocks hit the wall. Concorde's often-quoted cruise split: about 63% of thrust from the intake, 29% from the nozzle, 8% from the engine itself (Rolls-Royce figures; a count of where the pressure pushes, all the energy still comes from the engine).

**The maths.**
- Normal shock: `NS(M)`. At M 2: M2 = 0.577, pt2/pt1 = **0.721**. At M 1.3: 0.979 (weak shocks are nearly free).
- Oblique shock: θ-β-M relation, then NS on the normal component `Mn = M·sin β`.
- Worked example at M 2.0: (a) pitot: 0.721. (b) one 10° ramp: β 39.31°, pt ratio 0.9846, M 1.641; then normal shock 0.8797 → **0.866**. (c) two 10° ramps: second shock β 49.38°, pt 0.9877, M 1.285; normal shock 0.9819 → **0.955**. Military yardstick MIL-E-5008B: `1 − 0.075·(M − 1)^1.35` = 0.925 at M 2.
- Why it matters: ram pressure ratio at M 2 is 7.82. Keep 95% and the engine starts with 7.4 atmospheres for free; lose 28% and you have 5.6.
- Oswatitsch (1944): for n shocks the best recovery comes when all the oblique shocks have equal normal Mach number.
- Starting (mixed compression): the duct can only swallow its shock if the throat is big enough to pass the flow *behind a normal shock at the lip*: `At/Ac ≥ 1/(AAs(M0)·ptr_NS(M0))` (Kantrowitz & Donaldson 1945) = 0.822 at M 2, although the ideal running contraction is `1/AAs(M0)` = 0.593. Hence variable geometry: open up to start, squeeze down to run.
- Capture geometry [interactive]: trace the streamline through the cowl lip backwards, changing direction at each shock, to find the captured free-stream height; `capture ratio = y0/y_lip` (1.00 at design; shocks ahead of the lip mean spillage).

**Try it: "Tame Mach 2".** Predict first: "Which loses less pressure at Mach 2: one normal shock, or two oblique shocks plus a normal shock?" (three shocks ✓). Panel A (external): Mach 1.2..3.0 (dock), ramp 1 angle 0..20°, ramp 2 angle 0..20°, "Add third ramp" chip, engine demand slider (moves the terminal shock: *supercritical* = swallowed deep, extra loss as it strengthens; *critical* = at the lip; *subcritical* = pushed out, spillage, with a "buzz" flicker if capture ratio < 0.8). Live: each shock's β and pt ratio, zone Mach numbers, total recovery vs the MIL-spec line on a recovery-vs-Mach chart, capture ratio, and a "thrust kept" bar. Detached-shock state when θ > θmax (θmax = 6.7° at M 1.3, 12.1° at 1.5, 23.0° at 2, 34.1° at 3). Goal chips: "Beat 0.95 at Mach 2"; "Put both shocks on the lip at Mach 1.6"; "Find the best pair of angles at Mach 2.5 (hint: equal shock strengths)". Panel B (mixed): throat-area slider At/Ac 0.55..1.0 and Mach; a state machine with hysteresis: *unstarted* until At/Ac ≥ Kantrowitz(M); once *started* it stays started while At/Ac > 1/AAs(M) and demand is not too low; cross either and it unstarts with the stage animation. A small map (At/Ac vs M) shades the three regions: can't run, runs only if already started, self-starts.

**Go deeper (Graduate / PhD).** Shock-boundary-layer interaction and bleed design (Délery; Babinsky & Harvey, *Shock Wave-Boundary-Layer Interactions*, 2011); buzz: Ferri-Nucci shear-layer criterion (1951) and Dailey separation criterion (1955); unstart detection and control (SR-71 experience; modern pressure-ratio and wall-pressure-fluctuation sensing); diverterless supersonic inlets (the F-35 bump, Lockheed 1990s) that sweep the boundary layer aside with a 3D compression surface; Busemann and streamline-traced inlets for scramjets; isolator shock trains. Texts: Seddon & Goldsmith chs 5 to 8; Mattingly ch. 10; Farokhi ch. 6; Hill & Peterson. Open questions: unstart prediction in distorted, unsteady flow; bleedless control (micro-ramps, plasma actuators); low-boom inlet integration for quiet supersonic transports.

**Check yourself.**
1. (Reasoning, Grad) Why are several weak shocks better than one strong one? Total-pressure loss grows very steeply with shock strength (roughly as (Mn² − 1)³ for weak shocks) ✓ / Weak shocks don't slow the flow → they do, a little each / Fewer shocks weigh more → not the point.
2. (Recall, Grad) At M 2 a pitot inlet recovers about: 72% ✓ / 95% → that takes two ramps / 50% → too pessimistic; that is nearer Mach 2.5.
3. (Reasoning, Grad) A mixed-compression inlet running at its efficient contraction unstarts. Why can't it simply restart? At that contraction the throat can't pass the flow behind the expelled normal shock; it must open up (or slow down) first ✓ / The engine has flamed out → it may, but the geometry is the block / Shocks can't move upstream → they just did.
4. (Reasoning, Grad) Ramp angle 15° at Mach 1.4: what happens? The shock detaches into a bow shock, since θmax is under 10° there ✓ / A weak oblique shock at about 60° → no attached solution exists / Nothing; flow turns smoothly → supersonic flow can't turn into a wall without a shock.

---

### i3 Inlet distortion & fan coupling · Graduate · Set A pose `i3`

**Hook.** Hold a pinwheel in steady wind and it hums. Hold it half behind a wall and it shudders. A fan wants every blade to meet the same air all the way round. When part of the inlet delivers tired, slow air (a separated lip in crosswind, a gun-gas cloud, a boundary layer swallowed on purpose) each blade gets slapped once per turn.

**Intuition.** Think of the fan as many small fans side by side, all blowing into the same room. The room's pressure is the same for all of them. A fan fed low-pressure air has to work across a bigger pressure rise to reach it, like a cyclist on the steep side of the road. Push that sector too far and it stalls, and the stall spreads. Two contrary clues. First, a small patch does almost nothing: the blade is through it before the flow can react, so the bad region must span roughly 60° or more to matter. Second, the fan isn't a passive victim: by sucking harder on the slow region it pulls flow sideways upstream and partly evens it out.

**In the engine.** Sources: crosswind and high angle of attack lip separation, S-duct inlets (727 centre engine, many fighters), supersonic inlet shocks, hot-gas reingestion (reversers, VTOL, missile launch), and deliberate boundary-layer ingestion (i12). Effects: lost surge margin, and once-per-revolution forcing that can excite blade vibration (the Campbell diagram in module 9). Classic lesson: the F-111 and its TF30 engine, where inlet distortion caused repeated compressor stalls in the 1960s and launched modern inlet-engine compatibility methods.

**The maths.**
- A common index: `DC60 = (pt,avg − pt,worst 60° sector) / q_avg` at the fan face.
- **Parallel-compressor model** (Pearson & McKenzie 1959): split the annulus into a clean and a distorted sector; both discharge to the same static pressure; each runs on the clean speed line at its own pressure ratio. The engine surges when the low sector reaches the surge line.
- Interactive model: speed line `PR(W) = 1.62 − 8.33·(W − 0.88)²` for W ≥ 0.88 (surge point W 0.88, PR 1.62; design W 1.00, PR 1.50). Distortion depth d (fraction of pt), extent φ = angle/360. Sector pressure ratios: `PR_low = 1.5/(1 − d_eff·(1−φ))`, `PR_high = 1.5/(1 + d_eff·φ)`, with `d_eff = d·min(1, angle/60°)` (Reid's critical-angle idea, 1969). Sector flows from the inverse speed line. Stall when PR_low ≥ 1.62, that is `d_eff·(1−φ) ≥ 0.074`. Check: 60° sector stalls at d ≈ 8.9%; 180° at 14.8%. DC60 shown from `q/pt = 0.7·M²·p_pt(M)` = 0.198 at M 0.6.
- Worked example: a 90° sector 6% low: PR_low = 1.5/(1 − 0.045) = 1.571; surge margin used = (1.571 − 1.5)/(1.62 − 1.5) = 59%. Add engine wear and a throttle transient and you see why margins are budgeted item by item (SAE ARP1420).

**Try it: "Shake the fan".** Predict first: "Two patches, both 10% low: one 20° wide, one 120° wide. Which takes more of the surge margin? The 120° patch ✓ / the 20° patch." Controls: depth 0..15% (dock), extent 10..180°, crosswind link chip ("Use the separated lip from i1"). Stage: pressure map on the fan face, blades flashing as they cross the sector, "bang" surge animation (flow reversal puff out of the inlet) at stall. Sheet: compressor map with the speed line, surge line, the mean point and the two sector points sliding apart; readouts DC60, surge margin used (%), once-per-rev force indicator; Expert toggle shows the blade's unsteady lift trace round one revolution.

**Go deeper (Graduate / PhD).** Limits of parallel-compressor theory and extensions (Mazzawy 1977 multi-segment; Longley & Greitzer 1992, AGARD LS-183); actuator-disc and body-force models (Gong 1999; Hall, Greitzer & Tan 2017); swirl distortion (SAE AIR5686) and total-temperature distortion; the S-16 methodology (ARP1420, AIR1419): intensity, extent, multiple-per-rev descriptors and sensitivity coefficients; non-synchronous vibration and forced response; distortion transfer through the fan into the core. Open questions: fans that tolerate continuous BLI distortion with under 1 to 2% efficiency loss (Gunn & Hall 2014, J. Turbomach.); validated unsteady full-annulus CFD at affordable cost; coupled inlet-fan design for very short inlets.

**Check yourself.**
1. (Reasoning, Grad) In the parallel-compressor picture, why is the low-pressure sector nearer stall? It must reach the same exit pressure from a lower inlet pressure, so it runs at a higher pressure ratio on the same speed line ✓ / It gets more flow → it gets less / It spins slower → all sectors share one rotor speed.
2. (Recall, Grad) DC60 compares: the worst 60° sector's total-pressure deficit with the mean dynamic pressure ✓ / 60 probes with the average → 60 is degrees / the pressure at 60% span → it is a circumferential index.
3. (Reasoning, Grad) A one-per-rev distortion pattern excites a blade at: the shaft rotation frequency (engine order 1) and its harmonics ✓ / blade-passing frequency → that is what stators feel from rotors / a random frequency → the pattern is steady in space, so periodic for the blade.

---

### i5 Mixers, afterburners & vectoring · Graduate · Set C pose `i5`

**Hook.** Throw a cup of petrol on a campfire (don't) and it leaps. An afterburner is that idea made respectable: spray fuel into the exhaust, after the turbine, and get half as much thrust again in seconds. The price is that it drinks fuel four times as fast.

**Intuition.** Three ways to get more from the back end. **Mix**: a turbofan has a hot fast core jet inside a cool slow bypass jet. Stir them into one warm, medium-speed jet and you get more thrust from the same energy, and less noise. Why? Thrust counts momentum (mass × speed) but energy counts mass × speed²; any energy spent making one part of the jet much faster than the rest buys less push. Even is best. **Reheat**: the exhaust still holds most of its oxygen, so burn more fuel in the jet pipe. Hotter gas leaves faster (speed goes as the square root of temperature). But hotter gas is thinner, so the nozzle throat *must open wider* or the engine chokes on its own exhaust and the fan stalls. **Vector**: tilt the nozzle and thrust becomes a steering force.

**In the engine.** Lobed (daisy) mixers on mixed-flow turbofans (business jets, CFM56-5C on the A340, JT8D-200, fighters). Afterburner: spray bars, V-gutter flame holders (flame hides in the wake, like a candle behind your hand), a screech liner, and a variable convergent-divergent petal nozzle. Vectoring: F-22 (2D, ±20° pitch), Su-30/35 and F-35B's swivel duct.

**The maths.**
- Ideal mixing at equal total pressure: `Tt_mix = (Tt_c + BPR·Tt_b)/(1+BPR)`; gross thrust ∝ ṁ·√Tt at fixed pressure ratio, so gain = `(1+BPR)·√Tt_mix / (√Tt_c + BPR·√Tt_b)`. Worked: BPR 5, core 750 K, bypass 284 K → **+2.2% gross thrust** from the same fuel (BPR 1, 800/380 K: +1.7%). Real mixers keep about half to three-quarters of this after pressure losses and incomplete mixing: about 1 to 2% in fuel burn.
- Reheat: `Ve ∝ √Tt`. Choked flow `ṁ = Γ·pt·A8/√(R·Tt)` means the throat area must grow as `A8 ∝ √Tt` (and a little more for the pressure loss).
- Worked example ("Size a nozzle", also the design challenge): ṁ 100 kg/s, Tt 1,000 K, pt 300 kPa, sea level, γ 1.33: A8 = 0.2655 m² (0.58 m diameter), NPR 2.96, ideal Me 1.37, Ae/At 1.103, Ve 739 m/s, **F = 73.9 kN**. Afterburner on: Tt 2,000 K, pt 285 kPa (5% loss), ṁ 104 kg/s, γ 1.30: A8 = 0.414 m² (**×1.56**), Ve 1,028 m/s, **F = 106.9 kN (+45%)**.
- Why so thirsty: heat added at low pressure does little work. Ideal efficiency of heat added at pressure ratio r is `1 − r^(−(γ−1)/γ)`: about 58% at the core's 32:1, about 24% at the jet pipe's 3:1 (γ 1.33). Real engine: F100-PW-229, about 79 kN dry at sfc 0.76 lb/lbf/h and 129.7 kN wet at 1.94: **+64% thrust for 4.2× the fuel flow**.
- Vectoring by angle δ: side force `F·sin δ`, axial `F·cos δ`. At 20°: 34% of thrust becomes steering for a 6% axial loss.

**Try it: "Light the burner".** Predict first: "You light the afterburner but the nozzle is stuck at its dry size. What happens? More thrust anyway / the fan surges ✓ / nothing." Controls: reheat lever (Tt 1,000..2,100 K; dock), nozzle chip (Auto / Stuck), mixer on/off with BPR slider 0.3..6, vector angle ±20°. Live: required A8 and its ratio to dry, Ve, thrust, fuel flow (energy balance `ṁ·cp·ΔTt/(0.92·43 MJ/kg)`, cp 1,150), sfc, back-pressure on the fan (with "Stuck": turbine exit pressure rises as √Tt, a surge-margin bar empties and the stage flashes a surge at about 1,250 K), thrust components when vectored. Stage: flame holders glow, plume lengthens with diamonds, petals open.

**Go deeper (Graduate / PhD).** Rayleigh-flow pressure loss in the burner; flame stabilisation (DeZubay parameter, Zukoski & Marble wake-residence criterion); screech and rumble as thermoacoustic instabilities (Rayleigh criterion; Lieuwen, *Unsteady Combustor Physics*); mixer streamwise vorticity (Waitz et al. 1997, lobed-mixer review); variable-cycle engines that retune bypass ratio (GE XA100); fluidic thrust vectoring (Deere 2003, NASA) and its bandwidth; infrared signature. Texts: Mattingly, *Aircraft Engine Design* ch. 9, 10; Oates, *Aerothermodynamics of Aircraft Engine Components*. Open questions: compact augmentors with trapped-vortex stabilisation; rotating-detonation augmentors; low-noise mixers for supersonic transports.

**Check yourself.**
1. (Reasoning, Grad) Why does mixing two streams raise thrust for the same energy? For fixed kinetic energy, total momentum is greatest when all the mass moves at one speed ✓ / Mixing adds heat → no energy is added / The mixed jet is faster than both → it is in between.
2. (Recall, Grad) Doubling jet-pipe temperature needs the throat area to grow by about: 40 to 55% ✓ / 100% → area goes as √Tt, not Tt / 0% → then the fan surges.
3. (Reasoning, Grad) Why is afterburning inefficient? The heat is added at low pressure, so little of it can be turned into jet kinetic energy ✓ / The fuel doesn't burn fully → modern augmentors burn over 90% / The nozzle leaks → no.
4. (Recall, Grad) Vectoring 20° costs about how much axial thrust? 6% ✓ / 20% → use 1 − cos δ / 34% → that is the side-force fraction, sin δ.

---

### i9 Jet noise & Lighthill's analogy · Graduate · Set A pose `i9`

**Hook.** Wind howling round a building has no loudspeaker; the tumbling air *is* the sound. A jet is the same, scaled up: a river of fast gas tearing into still air. In 1952 James Lighthill showed how loud that tearing must be, and found one of the most violent power laws in engineering: sound power goes as jet speed to the **eighth** power.

**Intuition.** Where the jet's edge shears against still air it rolls up into eddies, big and small, that stretch and collide. Each squeezing eddy pushes on the air around it, but its pushes nearly cancel (what it shoves forward on one side it pulls back on the other). Only a tiny leftover escapes as sound. That is why a jet is a terribly *inefficient* loudspeaker: well under 1% of its power becomes noise. But the leftover grows ferociously with speed. Halve the speed and the sound power falls 256 times (24 dB). That is the whole reason for the high-bypass engine's hush: same thrust from more air thrown more slowly (at fixed thrust, power falls as speed to the sixth: 18 dB per halving, the hook).

**In the engine.** Noise comes from the mixing layers for roughly ten diameters behind the nozzle: small eddies near the lip hiss at high pitch, big ones downstream rumble. Loudest about 30 to 45° from the jet axis. **Chevrons** (the saw-teeth on 787 and 747-8 nacelles) stir the layer gently to cut low-frequency rumble by about 1 to 3 dB for about 0.25% cruise thrust. Supersonic jets add shock-cell "broadband shock noise" and screech (the diamonds from i4 ringing).

**The maths.**
- Lighthill rearranged the exact flow equations into a wave equation with a source: `∂²ρ'/∂t² − c0²∇²ρ' = ∂²T_ij/∂x_i∂x_j`, with `T_ij ≈ ρ·u_i·u_j` in a cold jet: turbulence acts as a field of **quadrupoles**.
- Dimensional result: `P ≈ K·ρ0·U⁸·D²/c0⁵`, K about 3 to 5 × 10⁻⁵ (we use 4 × 10⁻⁵). Acoustic efficiency `η = P/(½ṁU²) ≈ 10⁻⁴·M⁵`.
- Worked example at 120 kN thrust (model as in the hook): a 1960s-style jet, U 600 m/s, D 0.59 m → **P ≈ 63 kW**, sound power level 168 dB re 1 pW, about 107 dB at 300 m. A high-bypass-style jet, U 300 m/s, D 1.18 m → 1.0 kW, 150 dB, about 89 dB at 300 m. Same thrust, 18 dB quieter.
- Peak frequency from the Strouhal number `St = f·D/U ≈ 0.2`: 200 Hz for the first, 50 Hz for the second (bigger and slower also means deeper).
- Limits: once the jet speed passes roughly twice the ambient speed of sound, eddies outrun their own sound, the cancellation fails and the law relaxes toward U³ (Ffowcs Williams 1963). Power then grows only as fast as the jet's kinetic power, so efficiency levels off near 1%.

**Try it: "The eighth-power dial".** Predict first: "Halve the jet speed at the same nozzle size. Sound power falls by: half / 16× / 256× ✓." Controls: jet speed 150..700 m/s (dock), mode chips (Same nozzle / Same thrust), chevrons on/off (−2 dB below 4·f_peak, +1 dB above; thrust −0.25%), listener angle 20..150° (directivity index from the Ffowcs Williams factor `((1 − Mc·cos θ)² + (0.3·Mc)²)^−5/2`, Mc = 0.65·U/c0, with a refraction roll-off inside the cone of silence and normalised so it adds no power: loudest at 40 to 47°) and distance. Live: acoustic power in watts with an everyday comparison ("63 kW: the output of a car engine, as pure sound"), efficiency in %, level at the listener, peak frequency, and a log-log chart of P vs U with slope-8 and slope-6 guide lines and the learner's trail of points. Stage: `fat` morph in Same-thrust mode, ring brightness, chevrons appear.

**Go deeper (Graduate / PhD).** Derivation of the analogy and its assumptions (Lighthill 1952, 1954, Proc. R. Soc. A 211 and 222); convection and refraction (Lilley's equation 1974); the two-source picture of fine-scale turbulence plus large coherent structures (Tam, Golebiowski & Seiner 1996; Tam et al. 2008, JFM); wavepackets as the aft-angle source (Jordan & Colonius 2013, Annu. Rev. Fluid Mech.); hot-jet dipole terms and why heating a slow jet makes it louder but a fast jet quieter (Tanna 1977); chevron physics (Bridges & Brown 2004; Boeing QTD2); shock-associated noise (Harper-Bourne & Fisher 1973) and screech (Powell 1953); installed jet-flap interaction noise. Tools: LES with Ffowcs Williams-Hawkings surfaces; resolvent analysis (Schmidt et al. 2018). Open questions: a predictive, design-speed model of installed UHBR jet noise; control of wavepackets; noise of supersonic business-jet nozzles at take-off.

**Check yourself.**
1. (Recall, Grad) Lighthill's law says acoustic power scales as: U⁸ ✓ / U² → that is thrust / U³ → that is jet kinetic power, and the very-high-speed limit.
2. (Reasoning, Grad) At fixed thrust, why U⁶ rather than U⁸? Nozzle area must grow as 1/U², and power is proportional to area ✓ / Bigger jets are less turbulent → no / The speed of sound changes → it does not.
3. (Reasoning, Grad) Why is turbulence such an inefficient sound source? Its fluctuating stresses act as quadrupoles whose fields largely cancel ✓ / Air is a poor conductor of sound → no / Most sound is ultrasonic → no.
4. (Reasoning, Adv) Chevrons mainly work by: mixing the jet faster to weaken the large low-frequency eddies, at a small thrust cost ✓ / blocking sound like a wall → they are open teeth / slowing the engine → they don't touch the cycle.

---

### i10 Fan noise & acoustic liners · Graduate · Set A pose `i10`, then `i10-liner`

**Hook.** A siren is just a spinning disc chopping air at a steady rate. A fan with 18 blades at about 3,856 rpm chops the air 1,157 times a second, a pure whining note. Blow across a bottle and it hums one note back. Now imagine lining the inlet with a hundred thousand tiny bottles, each tuned to swallow the fan's note.

**Intuition.** Fan tones are born where rotor wakes slap the stator vanes behind them, once per blade passing: the **blade-passing frequency** and its multiples. But a tone only matters if it can get *out* of the duct, and here is one of the loveliest tricks in the engine. The pattern made by B blades meeting V vanes is itself a spinning pressure pattern with a different number of lobes, and it can spin faster than the fan or even backwards (close a pair of scissors and watch the crossing point race along faster than either blade moves). A pattern whose tips move slower than sound just fades inside the duct: it is **cut off**. So designers choose the vane count to make the fundamental tone die before it escapes. What does escape meets the **liner**: a perforated skin over honeycomb cells, each a tiny bottle (Helmholtz resonator). At its tuned pitch, air pumps in and out of the holes and friction turns the sound into a whisper of heat. A wall full of holes is quieter than a solid one.

**In the engine.** Liners cover the inlet barrel, the bypass duct walls and often the core nozzle. Above a tip Mach number of 1 (take-off), each blade carries a shock; small blade-to-blade differences make them unequal, and the ear hears the "buzz-saw" (multiple pure tones at multiples of *shaft* speed). Wider rotor-stator gaps weaken the wakes; swept and leaned vanes make each wake arrive gradually instead of all at once.

**The maths.**
- `BPF = B·N/60`. CFM56-7B: 24 blades × about 5,175 rpm → 2,070 Hz. LEAP-1A: 18 × about 3,856 → 1,157 Hz. GE90-115B: 22 × about 2,355 → 864 Hz.
- Tyler & Sofrin (1962): harmonic n of B blades with V vanes makes modes with lobe counts `m = n·B − k·V` (k any integer). The mode spins at `n·B/m` times shaft speed. Simple cut-on test (thin annulus): it propagates if its tip speed is supersonic, `|n·B/m|·M_tip > 1`. To cut off the fundamental choose `V > B·(1 + M_tip)`, hence the rule "a bit more than twice as many vanes as blades".
- Worked example: B 18, V 40, M_tip 0.9. BPF: m = 18 − 40 = −22, spins backwards at 18/22 = 0.82 of shaft speed, pattern Mach 0.74: **cut off**. 2·BPF: m = 36 − 40 = −4, spins at 9× shaft speed, Mach 8.1: **cut on**. So the first harmonic you hear is the second.
- Liner tuning (lumped Helmholtz): `f = (c/2π)·√(σ/(h·L'))`, σ = open-area fraction, h = cell depth, `L' = t + 1.7·r_hole`. Example: σ 0.08, h 25 mm, t 1 mm, holes 1.2 mm → L' 2.02 mm → 2,170 Hz. The better transmission-line form finds resonance where `k·L'/σ = cot(k·h)` (k = 2πf/c): **1,870 Hz** for the same liner; h ≈ 21.3 mm tunes it to 2,070 Hz. Normal-incidence absorption: `α = 4θ/((1+θ)² + χ²)` with resistance θ (about 1 at design) and reactance `χ = k·L'/σ − cot(k·h)`.
- A bottle: `f = (c/2π)·√(A/(V·L'))`, `L' = L + 1.46·r`. A 330 mL bottle with a 19 mm neck 50 mm long: about 200 Hz.

**Try it: "Cut it off, then soak it up".** Predict first: "A fan has 18 blades. Which vane count lets the main tone escape: 16 / 40 / it makes no difference?" (16 ✓). Panel A: blade count 12..30, vane count 8..80, rpm 1,000..5,500 (dock), fan tip radius fixed 1.0 m (M_tip = Ω·r/340). Table for n = 1..4: frequency, lowest-|m| mode, its spin ratio and direction, and a Cut-off / Cut-on pill; a spectrum with tone spikes greyed if cut off; the stage shows the lobed pattern spinning (and decaying or escaping). Above M_tip 1.0 buzz-saw spikes at every shaft order appear. Goal chip: "Silence the first tone at 4,000 rpm with the fewest vanes". Panel B (stage flies to `i10-liner`, layers explode): cell depth 10..60 mm, porosity 3..20%, hole diameter 0.5..2.5 mm, resistance 0.3..3. Live: absorption curve α(f) in violet over the fan spectrum from Panel A, tuned frequency (both formulas), and "tone absorbed: xx%". Goal: "Tune the liner to the loudest surviving tone". Expert: second layer (2-degree-of-freedom liner) widening the curve.

**Go deeper (Graduate / PhD).** Exact duct modes (Bessel functions; cut-on ratio `ξ = k·R·/(κ_mμ·√(1 − Mx²))`); radial orders; mode scattering and transmission through the rotor; broadband fan noise from turbulence hitting vanes (Amiet 1975; Hanson 2001) which now rivals tones on modern engines; liner impedance with grazing flow and high sound level (Guess 1975; Ingard-Myers boundary condition, Myers 1980; NASA's two-thickness and Mode-Matching eduction); optimum impedance (Cremer 1953; Tester 1973); zero-splice liners (A380) and why splices scatter cut-off modes into cut-on ones; over-the-rotor liners; buzz-saw prediction (McAlpine & Fisher 2001). Texts: Smith, *Aircraft Noise*; Hubbard (ed.), *Aeroacoustics of Flight Vehicles* (NASA RP-1258); Rienstra & Hirschberg, *An Introduction to Acoustics*. Open questions: broadband liners thin enough for short UHBR inlets (metamaterials, variable-depth and 3D-printed cores); open-fan tone and interaction noise without a duct to line; reliable broadband prediction from scale-resolving CFD.

**Check yourself.**
1. (Recall, Grad) An 18-blade fan at 3,000 rpm has a BPF of: 900 Hz ✓ / 54,000 Hz → divide by 60 for per-second / 167 Hz → multiply by blade count, don't divide.
2. (Reasoning, Grad) Why choose about 2B + a few vanes? So the BPF interaction mode has many lobes and a subsonic pattern speed, and decays in the duct ✓ / More vanes block the sound → they are not a barrier / To balance the rotor → vanes don't rotate.
3. (Reasoning, Grad) You deepen the liner's honeycomb cells. Its tuned frequency: falls ✓ / rises → a bigger cavity is a softer spring / is unchanged → depth is the main tuning knob.
4. (Reasoning, Grad) Buzz-saw noise appears at take-off but not at approach because: the blade tips are supersonic only at high power, so only then do blade shocks reach out of the inlet ✓ / the liner is switched off → liners are passive / flaps are down → unrelated to the engine.

---

### i12 Boundary-layer ingestion & PAI · PhD / research · Set E pose `i12`

**Hook.** Racing cyclists tuck in behind a truck, because the air there has already been dragged along. Every aircraft drags a sleeve of slowed air along its skin and dumps it as a wake: pure waste. What if the engine sat at the back and breathed *that* air instead?

**Intuition.** Two wastes trail behind a normal aircraft. Behind the fuselage, a wake of air dragged forward (slower than the surroundings, seen from the aircraft). Behind the engine, a jet of air flung backward. Both are kinetic energy left in the sky, paid for with fuel. They are opposites, so let them cancel: take in the slow wake air and speed it up only to the speed of the surroundings. The wake is filled, there is no jet, and the air behind the aircraft is simply still. **The ideal jet is no jet at all.** In practice, a propulsor that takes in slower air needs less power to make the same push, because power is force times the speed of the air you push on. Ships have done this for 150 years: the propeller sits in the hull's wake on purpose. The catch for jets is everything in i3: the fan now lives in permanently distorted flow.

**In the engine (on paper and in tunnels).** MIT/Aurora/NASA D8 "double bubble" (engines buried on the upper rear fuselage); NASA STARC-ABL (electric tail-cone fan); ONERA NOVA and Airbus Nautilius studies; Bauhaus Luftfahrt Propulsive Fuselage. No airliner flies with it yet.

**The maths.**
- For a propulsor taking in air at mean speed V_in and exhausting at V_j: force `F = ṁ·(V_j − V_in)`, mechanical power to the flow `P = ½ṁ·(V_j² − V_in²) = F·(V_j + V_in)/2`.
- Same force, same mass flow, with a fraction f of the intake being boundary layer whose mean speed deficit is d: `V_in = V∞·(1 − f·d)`. Then `P_BLI/P_free = (2·V_in + Δ)/(2·V∞ + Δ)`, where Δ = F/ṁ is the velocity rise.
- Worked example: V∞ 230 m/s, Δ 80 m/s, deficit d 15%. All-wake intake (f = 1): power ratio 0.872, a **12.8% saving**. f = 0.4: **5.1%**. f = 0.2: 2.6%. The best wind-tunnel evidence: Uranga et al. (AIAA J. 2017) measured 8.6% less flow power for the D8 with BLI than with podded engines at the simulated cruise point. At system level, NASA's updated STARC-ABL study (TM-20210016661) predicts 3.4% fuel saving on a 3,500 nmi mission and 2.7% on 900 nmi.
- The contrary result: classical propulsive efficiency `F·V∞/P = V∞/((V_j + V_in)/2)`. Fill the wake exactly (V_j = V∞, V_in = 0.85·V∞) and it is 230/212.75 = **108%**. Nothing is broken; the definition assumed the intake air was untouched (Smith 1993).
- Because thrust and drag can no longer be separated, researchers use Drela's **power balance** (2009): power in = dissipation in boundary layers + wake + jet. BLI wins by removing wake and jet dissipation. Figure of merit: power-saving coefficient `PSC = (P_podded − P_BLI)/P_podded`.

**Try it: "Fill the wake".** Predict first: "A tail fan takes in the fuselage's slow boundary layer. For the same push it needs: more power / the same / less ✓." Controls: fraction of intake that is boundary layer 0..100% (dock), deficit 5..25%, velocity rise Δ 30..150 m/s, fan-efficiency penalty from distortion 0..4% (Expert). Live: power ratio, PSC, classical "efficiency" (turns orange above 100% with the note "the definition, not the physics, has broken"), break-even penalty ("BLI stops paying if distortion costs the fan more than x%"), and velocity-profile combs behind the aircraft for podded vs BLI. Goal chip: "Leave the air perfectly still behind the aircraft". Stage: Podded / BLI toggle, wake and jet arrows.

**Go deeper (PhD / research).** Betz (1966) and ship wake-fraction theory; Smith, "Wake ingestion propulsion benefit" (J. Propulsion & Power 1993); Drela, "Power balance in aerodynamic flows" (AIAA J. 2009); Plas et al. 2007 (BWB BLI study); Hall, Schwartz & Hileman 2009; Uranga et al. 2017 (D8 tests); Welstead & Felder 2016 (STARC-ABL); Gunn & Hall 2014 and Hall, Greitzer & Tan 2017 (distortion-tolerant fans and non-axisymmetric stators); Gray, Mader, Kenway & Martins 2018 (coupled aero-propulsive adjoint optimisation); exergy-based accounting (Arntz, Atinault & Merlen 2015). Wider PAI: over-wing nacelles, distributed electric propulsion (X-57), open fans, and jet-flap interaction. **Open questions:** how much of the paper benefit survives fan efficiency loss, inlet loss, weight and aeromechanical margin on a real aircraft; a standard, experimentally checkable bookkeeping; fan forced response and noise under continuous distortion; certification of an engine whose intake flow depends on the airframe's state.

**Check yourself.**
1. (Reasoning, PhD) Why does ingesting slower air cut the power needed for a given force? Power is force times the mean speed of the air acted on, and that mean is lower ✓ / Slow air is denser → at these speeds density barely changes / The fan spins slower → not necessarily.
2. (Reasoning, PhD) A BLI propulsor shows 108% propulsive efficiency. This means: the classical definition assumes free-stream inflow, so it no longer applies; energy is still conserved ✓ / free energy → no / a measurement error → no; it is a bookkeeping artefact.
3. (Recall, PhD) The main engineering price of BLI is: the fan runs in permanent inlet distortion ✓ / higher jet noise → the jet is slower / higher ram drag → ram drag is lower.
4. (Reasoning, Grad) Why is a power balance preferred to thrust-minus-drag here? The engine changes the airframe's wake and the airframe changes the engine's inflow, so the two forces can't be cleanly separated ✓ / Power is easier to measure than force → not in general / Drag is zero with BLI → no.

---

## 6. Apply it (four hands-on pages, linked from `#home` and from the related concepts)

Each has: goal, kit, time, **safety box first**, steps, what you should see, "Show worked solution" button (collapsed; the solution text is in the page, not downloaded). The builder also writes each as a file in `exercises/` (listed in §8).

### 6.1 Phone noise lab (`#lab`, from i8, i9, i10) · Intermediate

**Goal:** record a sound, see its spectrum, find blade-passing tones and work out a fan's speed from sound alone.

**Safety box:** Record aircraft only from public places (a viewing area or public road); never cross an airport fence or fly a drone near one. Keep fingers, hair and cables away from any fan. Hearing: short exposures at a distance are fine; if you must raise your voice to talk, step back or use earplugs.

**How it works in the page (microphone access is blocked in the viewer, so it is file-based):**
1. "Record with your phone's voice-memo app (10 to 20 s), then choose the file here." `<input type="file" accept="audio/*">`; also drag-and-drop. Nothing leaves the device (say so).
2. Read with `FileReader.readAsArrayBuffer` → `AudioContext.decodeAudioData` (wrapped in try/catch with a friendly message: "This file type couldn't be read. Try WAV, M4A or MP3."). Mix to mono; cap analysis at 60 s.
3. **"Use a demo sound"** button always available (so the lab works with no file): synthesised in JS at 44.1 kHz, 12 s: tones at 1,157 Hz and harmonics 2, 3 (amplitudes 1, 0.5, 0.25) with a ±6% Doppler glide, plus pink-ish noise low-passed at 800 Hz (jet) and white noise at −20 dB. A second demo: "bottle hum" at 200 Hz.
4. Spectrum: Welch average, Hann window, N = 8,192, 50% overlap, own radix-2 FFT (no library). Plot dB (relative to the loudest bin; "uncalibrated: phones apply automatic gain") against log frequency 20 Hz..20 kHz; toggle A-weighting (formula from i8); toggle 1/3-octave bars. Spectrogram (canvas, N = 2,048, hop 512, violet colour scale) with a time cursor.
5. Tone finder: broadband floor = running median over ±1/6 octave; peaks ≥ 10 dB above the floor are tones, labelled with frequency. Harmonic-comb search for f0 in 50..5,000 Hz maximising the summed prominence at f0, 2f0, 3f0, 4f0. Output: "Fundamental: 1,157 Hz. Harmonics found: 2, 3."
6. Learner enters the blade count B → `rpm = 60·f0/B` shown live. For the demo: 18 blades → 3,857 rpm.
7. Playback of the loaded clip (AudioBufferSourceNode) with the cursor moving on the spectrogram.

**Guided tasks:** (a) Desk or PC fan: count blades, predict BPF from the rated rpm, measure it; change speed setting and watch the tone move. (b) Blow across a bottle; measure its note; compare with the Helmholtz formula from i10 (measure volume with water and the neck with a ruler); add water and predict the new note. (c) A passing aircraft: find the tones, watch the Doppler slide on the spectrogram, estimate speed from `f_approach/f_recede = (1+M)/(1−M)` for a near-overhead pass. (d) Two identical sources (two phones playing the same noise): confirm +3 dB.

**Worked solutions (hidden):** sample numbers for each task, including a 7-blade desk fan at 1,300 rpm → 152 Hz; bottle with 250 mL water added; Doppler example 1,250 → 1,000 Hz gives M = 0.111 (38 m/s).

### 6.2 Build a C-D nozzle (`#build`, from i4) · Beginner tier and Advanced tier

**Safety box (shown before anything else):** Use **suction, not pressure**: the rig runs on a household or shop vacuum, so nothing is above atmospheric pressure. Do not connect printed or cardboard parts to compressed air: they can burst, and an air jet can injure eyes and skin; compressed-air tests belong in a supervised lab with a regulator, guards, eye and ear protection. Wear ear protection near a shop vac with a whistling nozzle. An adult should supervise younger learners. Don't block a vacuum's airflow for more than a minute at a time (motor cooling).

**Tier 1, kitchen table (Beginner): the venturi.** Roll a cardboard or printed tube that narrows from 30 mm to a 12 mm waist and widens again at about 5° half-angle. Three small side holes (inlet, waist, exit) joined by clear tubing to a U-tube of coloured water against a ruler. Drive it with a hair dryer on **cool** (or the vacuum). See: the water rises most at the waist: the narrowest point has the *lowest* pressure. Calculate speed from Bernoulli, `V = √(2·Δp/ρ)` (Δp = ρ_water·g·h: 100 mm of water = 981 Pa → 40 m/s). Valid here because the flow is far below Mach 0.3.

**Tier 2, supervised (Advanced): choke a nozzle with a vacuum cleaner.** Print (PLA, 0.1 mm layers, sanded bore) a nozzle with bell-mouth inlet, throat 8.0 mm, exit 10.4 mm (Ae/At = 1.69), divergent half-angle 4 to 5° (length about 15 mm), and 1 mm pressure taps at inlet, throat, mid-cone and exit; adaptor to the vacuum hose with an adjustable bleed hole to vary suction. Sensors: a cheap absolute pressure sensor (e.g. BMP280 or MPX5100 on a microcontroller) on each tap; a water column is not enough (choking needs 47.8 kPa of suction at the throat: 4.9 m of water).
- Prediction to test: the ideal nozzle chokes when the back pressure is below 0.909 of ambient, only about 9 kPa of suction. A shop vac manages 15 to 20 kPa. So you can reach Mach 1 with a vacuum cleaner, if your diffuser is good.
- Measure throat pressure ratio `p_th/p_atm` as you close the bleed. It should fall to **0.528** and then stop falling however hard the vacuum pulls: that plateau is choking. Mass flow at choke: `ṁ = 0.6847·p_atm·A*/√(R·T)` = 0.0121 kg/s for an 8 mm throat at 20 °C (about 10 L/s).
- With more suction, the mid-cone tap drops below 0.528 (supersonic) and then recovers through a shock: locate the shock between taps and compare with the page's i4 solver at your measured back-pressure ratio.
- Discuss: why the real plateau might be 0.54 to 0.56 (tap position, boundary layer, rough print).

**Worked solution (hidden):** full sample data table, expected tap ratios for back-pressure ratios 0.95, 0.90, 0.85, 0.80 from the solver, uncertainty notes.

### 6.3 Design challenge: size a nozzle (`#challenge`, from i4, i5) · Advanced

Brief: "Your engine delivers 100 kg/s at 1,000 K and 300 kPa to the nozzle (γ 1.33, R 287). (1) Find the throat area. (2) For sea-level static, find the exit area for perfect expansion, the exit Mach number, jet velocity and gross thrust. (3) How much thrust would a plain convergent nozzle lose? (4) At 11 km and Mach 0.9 with the same corrected conditions (pt 105 kPa, 35 kg/s, pa 22.6 kPa), what exit area is ideal now? (5) Light the afterburner: 2,000 K, 285 kPa, 104 kg/s, γ 1.30. New throat area, thrust? (6) Sketch the petal schedule: A8 and A9 vs condition."

Interactive answer sheet: numeric inputs with units, each checked to ±2% with a specific hint when wrong ("Did you use total temperature in the choked-flow formula?"). Answers: (1) 0.2655 m² (D 0.581 m); (2) NPR 2.96, Me 1.37, Ae/At 1.103, Ae 0.293 m², Ve 739 m/s, F 73.9 kN; (3) convergent 73.4 kN, loss 0.7%; (4) NPR 4.64, Me 1.68, Ae/At 1.335, Ae 0.354 m² (Ve 856 m/s); (5) A8 0.414 m² (×1.56), Ae/At 1.090, Ve 1,028 m/s, F 106.9 kN (+45%); (6) free-form, with a model answer shown on request. As values are entered, the Set C nozzle morphs to the learner's design.

### 6.4 Python exercises (`#python`) · outlines on the page, files in `exercises/`

Each shows the task, starter outline, expected plot (drawn in-page as SVG from the JS implementation) and a hidden worked solution (syntax-highlighted code block; text only, nothing downloads). numpy, scipy, matplotlib only.

1. **Spectrum of a WAV (Intermediate, i8/i10).** Load with `scipy.io.wavfile`; Welch PSD (`scipy.signal.welch`, nperseg 8192); A-weight; find peaks (`find_peaks` with prominence 10 dB); harmonic comb for BPF; spectrogram. Extension: 1/3-octave bands; Doppler speed estimate. Check: on the supplied synthetic signal the fundamental is 1,157 Hz.
2. **Quasi-1D nozzle solver (Advanced, i4).** Functions `area_mach`, `mach_from_area` (brentq), `normal_shock`; given a geometry A(x) and NPR, return M(x), p(x)/pt, shock location and Cfg; plot the classic family of pressure distributions for NPR 1.05, 1.3, 1.5, 1.74, 3, 7.82, 20. Checks: the regime boundaries 1.100, 1.739, 7.82 for Ae/At 1.6875; shock at A/At 1.491 for NPR 1.5. Extension (Graduate): time-marching MacCormack solver of the quasi-1D Euler equations (Anderson, *Computational Fluid Dynamics*, ch. 7) and comparison with the exact solution; pointer to SU2's quasi-1D and axisymmetric nozzle tutorials for full CFD.
3. **Oblique-shock inlet design (Graduate, i2).** Implement θ-β-M; compute recovery for n = 1, 2, 3 ramps at Mach 1.5 to 3; optimise ramp angles with `scipy.optimize.minimize` and verify Oswatitsch's equal-strength result; place the cowl lip for shock-on-lip at the design Mach and compute off-design capture ratio; plot against MIL-E-5008B. Checks at M 2: 0.721, 0.866 (10°), 0.955 (10° + 10°); the optimiser should beat 0.955 slightly with unequal angles giving equal normal Mach numbers.
4. **(Optional, Graduate) Lighthill scaling from data (i9):** fit the exponent to tabulated overall sound power vs jet velocity (table provided in the file, generated from the model plus scatter) and discuss departures at high speed.

---

## 7. Home view (`#home`) content

Hook card (§1.1) on first visit; afterwards a compact home: "Continue: <last concept, part>" primary button; the four-act map as a horizontal strip over the stage (tapping an act flies the camera to its set); "You already know this" bridge table (§4, as cards on phone); Apply-it tiles (Noise lab, Build a nozzle, Size a nozzle, Python); a glossary link; "Where this fits": chips to prerequisites (t6, t8, t9, t11, f2, m3, c9, b3) and to what it unlocks, each linking into the knowledge tree.

---

## 8. Files the builder writes

```
modules/04-inlets-nozzles-acoustics/
  index.html
  exercises/01-phone-noise-lab.md          (+ spectrum_of_wav.py, make_demo_wav.py)
  exercises/02-build-a-cd-nozzle.md        (drawing dimensions, tap positions, data sheet)
  exercises/03-size-a-nozzle.md            (brief + worked solution at the end under a "Solution" heading)
  exercises/04-quasi1d_nozzle.py           (+ 04-quasi1d_nozzle_solution.py)
  exercises/05-oblique_shock_inlet.py      (+ 05-oblique_shock_inlet_solution.py)
  exercises/06-lighthill_fit.py            (optional)
  README.md  (update status, concept table, how to open)
```

---

## 9. Self-test (`window.__modI.selfTest()`), must all pass

Numeric (tolerance 0.5% unless stated): critical NPR 1.8929; AAs(2) = 1.6875; subsonic root 0.3722; NS(2): M2 0.5774, p ratio 4.5, pt ratio 0.7209; regime bounds 1.1004 / 1.7388 / 7.824; shock at NPR 1.5 → Ms 1.846; Cfg points (§i4); OS(2, 10°): β 39.31°, M2 1.641, pt 0.9846; two-ramp recovery 0.9549; θmax(2) = 22.9..23.0°; Kantrowitz(2) = 0.822; MFR values 2.11 / 0.73 / 0.45; nozzle-sizing answers (§6.3); mixer gain 1.0220; dB sums 83.01 and 90.41; A-weighting −19.1 dB at 100 Hz; hook ΔL(300) = −18.06 dB; Lighthill P(600, 0.589) ≈ 62.8 kW; liner 2,173 Hz lumped and 1,872 Hz exact; bottle 200 Hz; BPF 2,070 / 1,157 / 864; Tyler-Sofrin example (cut-off, cut-on); Chapter 3 limits at 79 t = 97.0 / 91.9 / 100.7; BLI ratios 0.872 / 0.949 / 0.974; reverser 42.3 kN; fan-trade minimum at FPR 1.55..1.65 (classic); FFT of the demo signal finds 1,157 ± 6 Hz.
Structural: 12 concepts × 7 parts present; every quiz option has an explanation; every part has a level tag; no text under 14 px; all hashes resolve; poses frame their boxes in the safe rectangle at 390×844, 820×900, 1280×800; fallback renders every set.

---

## 10. Self-critique against the 9-question quality gate

1. **Teaches in 30 seconds?** Yes, after a fix. My first draft opened on a labelled nacelle with a "Start" button: a menu, not a lesson. Replaced by the one-slider hook (§1.1): one drag teaches "same thrust, slower jet, 64× less sound power", which is the reason modern engines look the way they do and the thread of the whole module.
2. **Do, not read?** Every concept has a predict-first question and a stage-linked interactive driven by real formulas, with goal chips so there is a task rather than a toy. Weakest was i11 (rules are dry); fixed by making the learner the examiner: scrub the flight, watch three mic traces, then pass or fail aircraft against Chapters 3, 4 and 14. i7 was first a static drag sum; rebuilt as the fuel-burn bucket.
3. **Next step obvious?** One primary button per screen ("Next: The maths"), a next-up card with a reason after each concept, "Continue" on home, prev/next in the footer, back-to-tree in the top bar. Risk: the Beginner path order (i8 first) differs from the chip row's act order; fixed by numbering the Beginner path chips 1 to 6 and drawing a thin orange route line through them.
4. **14-year-old and PhD both stay?** Hook and Intuition of all 12 concepts, including BLI and Lighthill, are written with no equations and an everyday picture; maths is one tap away; Go deeper names the primary papers and open questions. Risk: Graduate "Try it" panels could overwhelm a beginner, so extra controls sit behind an "Expert" toggle and each panel opens with at most three controls.
5. **Beautiful and calm?** Tree tokens reused exactly; only two added colours (shock white-gold, sound violet), each with a single meaning; max five on-model labels; one set visible at a time; charts label lines directly. Risk: five sets could feel like five different pages; mitigated by one lighting rig, one material set, one camera grammar and a common fade.
6. **Phone?** Stage stays 44% tall with the dock slider touching it, so the learner always sees the model react while dragging; sheet detents; chip strip scrolls; tables in the sheet become stacked cards under 600 px (the Chapter 3 table and the bridge table explicitly). Risk: the i2 side view is wide (6×3.4) on a tall phone stage; the phone pose uses box 4.2×3.4 centred on the lip with ramps partly cropped, and the readouts move into the sheet.
7. **Seen?** Cannot be claimed by a spec. Required of the builder: screenshots at 1280×800 and 390×844, light and dark, of (a) the hook, (b) i4 Try it mid-interaction, (c) i10 liner view, (d) i2 with unstart, (e) the noise lab with the demo sound, (f) the 2D fallback; fix and re-shoot until nothing is cramped or overlapping. A proof renderer as in the tree is recommended because the viewer has no WebGL.
8. **Immersive?** The lesson floats over a living model that every slider drives; orbit and zoom always available; sets cover all 12 concepts, so no concept is taught beside a static picture. The 2D fallback uses the same physics so it is a true backup. Honest gap: Set D (airport) is a diorama rather than a place you inhabit; acceptable because its interaction (scrubbing a flight past three microphones) is the experience.
9. **Proud next to the best?** The pieces I would show: the hook, the nozzle lab with live diamonds and the Cfg chart, the unstart hysteresis map, the spinning-mode cut-off animation with a tunable liner, and a noise lab that works on the learner's own recording. Remaining risks, stated plainly: (i) the i1 separation rule and the i3 parallel-compressor numbers are illustrative models and are labelled as such on the page; (ii) the i7 bucket is a sketch model (fan-only cycle) and says so; (iii) a few engine figures (rpm at 100% N1, Concorde thrust split, chevron benefit, D8 saving) are quoted as "about" with their sources and should be re-checked against the cited references before publishing; (iv) total scope is large for one pass: if time runs short, cut the optional Listen audio, the Expert toggles and exercise 06 first, never the hook, the predict-first steps or the fallback.
