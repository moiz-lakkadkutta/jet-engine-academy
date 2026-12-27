/* kit/fun/esn011.js · ESN 011, small, to stand in a lesson's 3D scene (window.JetESN011).
   The course's engine as the knowledge tree shows it: silver intake lip, white cowl cut open towards the reader, a wide fan
   in blue light with a pale spinner and its spiral, the core glowing where the fuel burns. Built with kit/3d/geom.js and
   kit/3d/stage.js, light enough for a phone: about 15,000 triangles in about ten draw calls.
   LINES and FAN are copied from the tree's own table (knowledge-tree/src/index.html, PROFILE and FANP), because no shared file
   holds it yet; sameAsTree(source) says where the two differ, and f2/test/tank3d.mjs asks it.
   make({ T, J, blades }) → { group, turn(angle), burn(k) }. The group is in the tree's metres: x along the engine from the lip (-5)
   to the end of the plug (4.5), the fan case 2.3 round it; scale it. blades comes from the course reference (esn011.design.fanBlades).
   burn(k), 0 to 1: no fuel, no glow and no jet; full flow, full glow. */
(function (root) {
'use strict';
const LINES = {
  lip: [[-5.00,1.93],[-4.96,2.01],[-4.80,2.10],[-4.55,2.17],[-4.25,2.22],[-4.25,1.89],[-4.50,1.84],[-4.70,1.82],[-4.90,1.85],[-4.98,1.89]],
  fanCaseIn: [[-4.25,1.89],[-3.90,1.97],[-3.75,2.00],[-3.20,2.00],[-2.60,1.99],[-1.80,1.97],[-0.80,1.92],[0.00,1.86],[0.60,1.80]],
  cowlOut: [[-4.25,2.22],[-3.50,2.30],[-2.60,2.30],[-1.50,2.26],[-0.50,2.14],[0.20,1.98],[0.60,1.89]],
  spinner: [[-4.45,0.00],[-4.40,0.10],[-4.25,0.27],[-4.05,0.42],[-3.85,0.52],[-3.78,0.55]],
  coreCowlOut: [[-2.98,0.95],[-2.92,1.02],[-2.60,1.12],[-2.00,1.21],[-1.20,1.26],[0.00,1.28],[0.60,1.26],[1.40,1.30],[2.20,1.32],[2.70,1.27],[3.00,1.15],[3.30,1.00]],
  coreOuter: [[-2.98,0.95],[-2.90,0.92],[-2.30,0.88],[-2.10,0.85],[-1.90,0.82],[-1.40,0.795],[-1.00,0.775],[-0.60,0.762],[-0.15,0.755],[0.05,0.98],[0.85,0.98],[1.00,0.87],[1.40,0.91],[1.50,0.94],[2.00,1.04],[2.60,1.15],[2.70,1.15],[3.00,1.06],[3.30,0.96]],
  coreInner: [[-3.20,0.70],[-2.90,0.70],[-2.30,0.70],[-2.10,0.62],[-1.90,0.52],[-1.40,0.615],[-0.80,0.685],[-0.15,0.700],[0.05,0.46],[0.85,0.46],[1.00,0.73],[1.40,0.70],[1.50,0.68],[2.60,0.60],[2.70,0.60]],
  plug: [[2.70,0.60],[2.95,0.60],[3.30,0.52],[3.80,0.32],[4.30,0.10],[4.50,0.00]]
};
const FAN = { radius: [.52,.886,1.2525,1.619,1.985], chord: [.46,.58,.66,.70,.66], stagger: [16,30,44,55,63], camber: [42,28,16,8,3], tc: [.10,.07,.05,.035,.025], sweep: [0,-.035,-.06,-.02,.10], lean: [0,.02,.05,.09,.15] };
const FAN_X = -3.51, OUTER = [150, 360], INNER = [105, 360];   // the fan's middle; what is left of the cowls and of the cases after the cut, degrees from the top towards the reader
/* the lines of this file that the tree's source does not have: [] when all is the same */
const sameAsTree = src => { const bare = s => s.replace(/\s+/g, '').replace(/(^|[^\d])\./g, '$10.').replace(/(\.\d*?)0+(?=[^\d]|$)/g, '$1').replace(/\.(?=[^\d]|$)/g, ''), all = bare(src), has = (k, v) => all.includes(bare(`${k}: ${JSON.stringify(v)}`));
  return [...Object.entries(LINES), ...Object.entries(FAN)].filter(([k, v]) => !has(k, v)).map(([k]) => k).concat(all.includes(bare(`FAN_X = ${FAN_X}`)) && all.includes(bare(`outer: ${JSON.stringify(OUTER)}, inner: ${JSON.stringify(INNER)}`)) ? [] : ['FAN_X or the cut']); };

function make({ T, J, blades }) {
  const G = root.JetGeom, group = new T.Group(), lin = c => new T.Color(c).convertSRGBToLinear(), put = (o, to = group) => { to.add(o); return o; };
  const line = (k, a, b) => { const l = G.simplify(G.smoothLine(LINES[k], /^core(Out|In)/.test(k) ? [-.15, .05, .85, 1] : []), .012); return a == null ? l : G.sliceLine(l, a, b); };
  const mat = (c, m, r, o = {}) => new T.MeshStandardMaterial({ color: lin(c), metalness: m, roughness: r, ...o });
  const M = { lip: mat('#e6eaef', .85, .22), white: mat('#eceae4', 0, .42), blue: mat('#2c62a6', 0, .6, { emissive: lin('#1f5fae'), emissiveIntensity: .3 }), edge: mat('#7db4ea', 0, .6), steel: mat('#aeb6bf', .7, .38),
    hot: mat('#b5532f', .2, .5, { emissive: lin('#ff5a1f') }), fire: new T.MeshBasicMaterial({ color: lin('#ffb347'), toneMapped: false }) };
  const items = [], add = (loop, cut, m, cap = m, gas = m, segs = 40) => items.push({ geo: J.revolveSolid(loop, cut[0], cut[1], segs, { gasTag: 'a' }), mats: [m, cap, gas] }), FULL = [0, 360];
  add({ pts: G.simplify(G.smoothLine([5, 6, 7, 8, 9, 0, 1, 2, 3, 4].map(i => LINES.lip[i])), .006) }, FULL, M.lip, M.lip, M.lip, 56);
  add(G.offsetLoop(line('fanCaseIn', -4.25, -2.2), .05, 1), INNER, M.steel, M.edge, M.blue); add(G.offsetLoop(line('fanCaseIn', -2.2, .6), .05, 1), INNER, M.steel, M.edge, M.steel);
  add(G.offsetLoop(line('cowlOut'), .035, -1), OUTER, M.white, M.edge); add(G.offsetLoop(line('coreCowlOut'), .035, -1), OUTER, M.white, M.hot);
  add(G.offsetLoop(line('coreOuter', -2.98, -.15), .05, 1), INNER, M.steel, M.edge); add(G.offsetLoop(line('coreOuter', -.15, 3.3), .05, 1), INNER, M.hot);
  add(G.offsetLoop(line('coreInner', -3.2, -.15), .05, -1), FULL, M.steel); add(G.offsetLoop(line('coreInner', -.15, 2.7), .05, -1), FULL, M.hot); add(G.axisLoop(line('plug')), FULL, M.steel);
  add(G.offsetLoop([[.14, .82], [.22, .9], [.75, .9], [.98, .865]], .02, 1), INNER, M.fire); add(G.offsetLoop([[.14, .62], [.22, .54], [.75, .54], [.98, .725]], .02, -1), INNER, M.fire);   // the burner's two walls
  const all = J.mergeByMaterial(items); put(new T.Mesh(all.geo, all.mats));

  /* the blades you see through the cut, a few rows of each: the compressor's in steel, the turbine's in the heat */
  const at = new T.Matrix4(), m1 = new T.Matrix4(), rows = (P, m, list) => { const g = J.bladeGeo(G.loftBlade({ chord: [1, 1, 1], ...P }, 2, 3, { rootCap: false }), false), n = list.reduce((a, r) => a + r[1], 0), im = new T.InstancedMesh(g, m, n); let i = 0;
    for (const [x, k, chord] of list) { const a = G.radiusAt(LINES.coreInner, x) - .01, b = G.radiusAt(LINES.coreOuter, x) - .01; for (let j = 0; j < k; j++) im.setMatrixAt(i++, at.makeRotationX(j / k * 2 * Math.PI).multiply(m1.makeTranslation(x, a, 0)).multiply(m1.makeScale(chord, b - a, chord))); } im.frustumCulled = false; put(im); };
  rows({ stagger: [30, 41, 52], camber: [30, 21, 12], tc: [.08, .06, .04] }, M.steel, [[-2.7, 30, .14], [-2.4, 30, .14], [-1.75, 28, .14], [-1.35, 30, .13], [-.95, 32, .12], [-.55, 34, .11]]);
  rows({ stagger: [-26, -35, -44], camber: [85, 72.5, 60], tc: [.18, .15, .12] }, M.hot, [[1.2, 34, .16], [1.7, 34, .18], [2.1, 34, .18], [2.5, 40, .18]]);

  /* the fan: the reference's blades, in the blue light of the cold air, and the spinner with its spiral */
  const fan = put(new T.Group()), bg = J.bladeGeo(G.loftBlade(FAN, 6, 5, { wrap: true, x: FAN_X }), false), im = new T.InstancedMesh(bg, mat('#a9c9ec', .5, .36, { emissive: lin('#2f78c8'), emissiveIntensity: .1, side: T.DoubleSide }), blades);
  for (let i = 0; i < blades; i++) im.setMatrixAt(i, at.makeRotationX(i / blades * 2 * Math.PI)); im.frustumCulled = false; put(im, fan);
  const nose = new T.LatheGeometry(LINES.spinner.map(([x, r]) => new T.Vector2(r, -x)), 40); nose.rotateZ(Math.PI / 2);   // u goes round, v from the tip back: a slanted line is a spiral
  const curl = J.canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#f3f5f7'; g.fillRect(0, 0, w, h); g.strokeStyle = '#27466e'; g.lineWidth = 13; for (const k of [0, w]) { g.beginPath(); g.moveTo(k - w, h * .1); g.lineTo(k + w * .25, h * .95); g.stroke(); } }, true);
  put(new T.Mesh(nose, new T.MeshStandardMaterial({ map: curl, roughness: .4, side: T.DoubleSide })), fan); const back = put(new T.Mesh(new T.CylinderGeometry(.7, .55, .53, 40).rotateZ(-Math.PI / 2), M.steel), fan); back.position.x = -3.515;
  const air = put(new T.Mesh(new T.CircleGeometry(1.84, 56).rotateY(-Math.PI / 2), new T.MeshBasicMaterial({ color: lin('#2f7fdc'), transparent: true, opacity: .26, depthWrite: false, toneMapped: false, side: T.DoubleSide }))); air.position.x = -4.5; air.renderOrder = 2;
  const plume = new T.CylinderGeometry(.35, .9, 1, 32, 1, true).rotateZ(-Math.PI / 2).translate(.5, 0, 0), fade = []; for (let i = 0; i < plume.attributes.position.count; i++) { const c = plume.attributes.position.getX(i) > .5 ? 0 : 1; fade.push(c, c, c); } plume.setAttribute('color', new T.Float32BufferAttribute(fade, 3));   // bright at the nozzle, gone at its end
  const jet = put(new T.Mesh(plume, new T.MeshBasicMaterial({ color: lin('#ff9a4a'), vertexColors: true, transparent: true, opacity: .6, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, side: T.DoubleSide }))); jet.position.x = 3.3;
  const cold = lin('#5b3a2c'), glow = lin('#ffb347');
  return { group, blades: im.count, turn: a => { fan.rotation.x = -a; }, burn: k => { M.hot.emissiveIntensity = k ? .35 + .75 * k : 0; M.fire.color.copy(cold).lerp(glow, k ? .55 + .45 * k : 0); jet.visible = k > 0; jet.scale.set(.6 + 2.2 * k, 1, 1); } };
}
root.JetESN011 = { LINES, FAN, FAN_X, sameAsTree, make };
})(typeof window !== 'undefined' ? window : globalThis);
