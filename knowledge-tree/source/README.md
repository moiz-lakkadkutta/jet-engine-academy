# STALE: not the knowledge tree's source

This folder is an old split copy of the knowledge tree (`src/00-data.js` … `src/11-start.js`, `src/page.html`, `build.js`), last changed in 248e9da. Nothing builds from it and the published page does not use it. Its 3D code (`src/02-geom.js`, `src/04-build.js`, `src/05-scene.js`) is older than the shared kit and differs from what ships.

The live source is:

- `knowledge-tree/src/index.html` (and `knowledge-tree/src/physics-model.js`), built into `knowledge-tree/index.html` by `node tools/build.mjs`.
- The shared 3D code the tree uses: `kit/3d/geom.js` (JetGeom) and `kit/3d/stage.js` (Jet3D).

Do not edit, extract from or copy this folder. It is kept, unchanged, only as history.
