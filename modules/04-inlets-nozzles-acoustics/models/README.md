# Models

The 3D rig is procedural: every part is generated in `index.html` from the profile tables in the design spec (§3), so there are no model files to load.

| Set | Pose keys | Built from |
|---|---|---|
| A nacelle | hook, i1, i1-ground, i3, i6, i7, i8, i9, i10, i10-liner | Revolved meridional loops (`PROF.front`, `sleeve`, `core`, `spinner`, `plug`) with a 110° stepped cutaway and grey cut faces; instanced fan (18), OGVs (40), cascades (16 × 8 vanes), blocker doors (12), honeycomb |
| B supersonic inlet | i2, i2-3d | Extruded ramps and cowl from `INLET.rampPts`; shocks from `PH.rampInlet` (θ-β-M); far-wall Mach map computed per pixel |
| C nozzle lab | i4, i4-3d, i5 | Half-revolved wall from `PROF.noz`; Mach strip from the quasi-1D solution; plume cells by Prandtl-Pack in the vertex shader |
| D airport | i11 | Runway, `FLIGHT.pos` paths, three microphones with live traces |
| E tail fan | i12 | Fuselage lathe `PROF.fus`, boundary-layer sheath `PROF.blD`, 1/7-power velocity combs |

The flat SVG view (`#nogl`) draws the same tables with the same physics functions.
