/* ===== stage level 3: the coated skin, in section, glowing with its own temperature ===== */
function buildL3(ctx) {
  const { T3, V, C3, lin, std, patch, canvasTex } = ctx, SC = 0.0115, BW = 560, BD = 200, YB = -110, YM = 0, YBC = 60;
  const g = new T3.Group(); g.scale.setScalar(SC); g.position.set(-70 * SC, -125 * SC, 0);
  const U = { uT: { value: new T3.Vector4(930, 970, 1050, 1056) }, uY: { value: new T3.Vector4(YB, YM, YBC, 213) }, uK: { value: .3 } };
  const HEAD = 'uniform vec4 uT;uniform vec4 uY;uniform float uK;varying float vLy;float Tof(float y){if(y<uY.y)return mix(uT.x,uT.y,(y-uY.x)/(uY.y-uY.x));if(y<uY.z)return mix(uT.y,uT.z,(y-uY.y)/(uY.z-uY.y));return mix(uT.z,uT.w,clamp((y-uY.z)/max(uY.w-uY.z,1.),0.,1.));}';
  const VH = 'varying float vLy;', VM = 'vec3 lpp=position;\n#ifdef USE_INSTANCING\nlpp=(instanceMatrix*vec4(position,1.)).xyz;\n#endif\nvLy=lpp.y;';
  const hot = (m, k, extra) => patch(m, { k, u: U, vh: VH, vm: VM, fh: HEAD, fe: 'totalEmissiveRadiance+=incand(Tof(vLy))*uK' + (extra || '') + ';' });
  /* textures: γ/γ′ chequer in the metal, β-phase speckle in the bond coat */
  const cheq = canvasTex(64, 64, (x, w) => { x.fillStyle = '#7c5a33'; x.fillRect(0, 0, w, w); x.fillStyle = '#c99a5c'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 16 + 2, j * 16 + 2, 12, 12); }, true);
  cheq.repeat.set(BW / 9, 110 / 9);
  const speck = canvasTex(128, 128, (x, w) => { x.fillStyle = '#a89a6a'; x.fillRect(0, 0, w, w); const r = lnPrng(5); for (let i = 0; i < 160; i++) { x.fillStyle = r() < .5 ? '#8a7d55' : '#bfb07a'; x.beginPath(); x.ellipse(r() * w, r() * w, 2 + r() * 5, 1.5 + r() * 3, r() * 3, 0, 7); x.fill(); } }, true);
  speck.repeat.set(BW / 60, 1);
  const box = (w, hh, d, y0, m) => { const gg = new T3.BoxGeometry(w, hh, d, 1, 8, 1); gg.translate(0, y0 + hh / 2, 0); const me = new T3.Mesh(gg, m); g.add(me); return me; };
  box(BW, YM - YB, BD, YB, hot(std({ color: 0xffffff, map: cheq, metalness: .8, roughness: .34 }), 'skM'));
  box(BW, YBC - YM, BD, YM, hot(std({ color: 0xffffff, map: speck, metalness: .6, roughness: .45 }), 'skB'));
  const tgoM = std({ color: C3(TOK.gam), metalness: .1, roughness: .4, emissive: C3(TOK.gam), emissiveIntensity: .9 });
  const tgo = box(BW + .5, 1, BD + .5, 0, tgoM);
  /* EB-PVD columns: feathery off-white hexagonal columns with gaps */
  const top = new T3.Group(); g.add(top);
  const colMat = hot(std({ color: C3('#d6cfc1'), metalness: 0, roughness: .92, envMapIntensity: .4 }), 'skC');
  const cg = new T3.CylinderGeometry(5.1, 5.6, 1, 6, isPhone() ? 3 : 6); cg.translate(0, .5, 0);
  { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + .06 * Math.sin(y * 40 + a * 3); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); } cg.computeVertexNormals(); }
  const tg = new T3.ConeGeometry(5.1, 7, 6); tg.translate(0, 3.5, 0);
  const sites = []; { const dx = 11.4, dz = dx * .866, r = lnPrng(11); for (let zi = 0; zi * dz < BD - 6; zi++) for (let xi = 0; xi * dx < BW - 6; xi++) sites.push([-BW / 2 + 6 + xi * dx + (zi % 2) * dx / 2, BD / 2 - 6 - zi * dz, .92 + .08 * r(), r() * 1.0]); }
  const cols = new T3.InstancedMesh(cg, colMat, sites.length), tips = new T3.InstancedMesh(tg, colMat, sites.length); top.add(cols, tips);
  /* oxygen raining down the gaps, stopping at the TGO */
  const NO = 70, oxM = new T3.MeshBasicMaterial({ color: C3(TOK.air).multiplyScalar(2.2) }), ox = new T3.InstancedMesh(new T3.SphereGeometry(2.4, 8, 6), oxM, NO); ox.frustumCulled = false; g.add(ox);
  const rnd = lnPrng(23), O = Array.from({ length: NO }, () => ({ s: sites[Math.floor(rnd() * 40)], y: rnd(), v: .25 + .2 * rnd() }));
  /* hot gas above, coolant below */
  const sTex = canvasTex(64, 8, (x, w, hh) => { const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.8, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, hh); });
  const fm = new T3.MeshBasicMaterial({ map: sTex, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide }); fm.userData.tr = true;
  const NF = 90, fl = new T3.InstancedMesh(new T3.PlaneGeometry(1, 1), fm, NF); fl.frustumCulled = false; g.add(fl);
  const F = Array.from({ length: NF }, (_, i) => ({ hot: i < 60, x: rnd() * BW - BW / 2, y: rnd(), z: rnd() * BD - BD / 2, v: 140 + 120 * rnd() }));
  const hotC = C3('#ff8a2a').multiplyScalar(1.6), coolC = C3(TOK.air).multiplyScalar(1.3);
  /* temperature profile drawn beside the section */
  const prof = new T3.Group(); g.add(prof);
  const profMat = new T3.MeshBasicMaterial({ color: lin([1.1, 1.08, 1.02]) }), dotM = new T3.MeshBasicMaterial({ color: lin([1.6, 1.5, 1.3]) });
  const XP = BW / 2 + 34, kx = .5;
  let profMesh = null; const pins = [0, 1, 2].map(() => { const m = new T3.Mesh(new T3.SphereGeometry(3.2, 12, 8), dotM); prof.add(m); return m; });
  { const ax = new T3.Mesh(new T3.CylinderGeometry(.5, .5, 500, 6), new T3.MeshBasicMaterial({ color: lin([.25, .27, .3]) })); ax.position.set(XP, 140, BD / 2); prof.add(ax); }
  const M4 = new T3.Matrix4(), qq = new T3.Quaternion();
  let r = XS.coatSolve({ tTBC: 150e-6 }), ageT = 0, yTop = 213, lastKey = '';
  const xT = T => XP + (T - 900) * kx;
  function layout() {
    const tgoTh = lerp(2.5, 8, sstep(0, .6, ageT)), yT = YBC + tgoTh, tb = S.tbc;
    tgo.scale.y = tgoTh; tgo.position.y = YBC - 0; tgo.geometry.boundingSphere = null;
    yTop = yT + tb + (tb > 0 ? 6 : 0);
    sites.forEach((s, i) => { M4.compose(V(s[0], yT, s[1]), qq.identity(), V(1, Math.max(.01, tb * s[2]), 1)); cols.setMatrixAt(i, M4); M4.compose(V(s[0], yT + tb * s[2], s[1]), qq, V(1, tb > 0 ? 1 : .01, 1)); tips.setMatrixAt(i, M4); });
    cols.instanceMatrix.needsUpdate = tips.instanceMatrix.needsUpdate = true; top.visible = tb > 0;
    r = XS.coatSolve({ tTBC: tb * 1e-6 });
    U.uT.value.set(r.Tcold, r.Tmetal, r.Tbc, r.Tsurf); U.uY.value.set(YB, YM, YBC, Math.max(YBC + 1, yT + tb));
    if (profMesh) { prof.remove(profMesh); profMesh.geometry.dispose(); }
    const pts = [V(xT(r.Tcold), YB, BD / 2), V(xT(r.Tmetal), YM, BD / 2), V(xT(r.Tbc), YBC, BD / 2), V(xT(r.Tsurf), yT + tb, BD / 2), V(xT(r.Taw), yT + tb + 40, BD / 2)];
    const path = new T3.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new T3.LineCurve3(pts[i], pts[i + 1]));
    profMesh = new T3.Mesh(new T3.TubeGeometry(path, 40, 1.3, 6, false), profMat); prof.add(profMesh);
    pins[0].position.copy(pts[3]); pins[1].position.copy(pts[1]); pins[2].position.copy(pts[0]);
  }
  layout();
  return {
    g, u: SC * 1e6,
    def: () => ({ az: -0.42, el: 0.26, fov: 32 }),
    anchor: () => g.localToWorld(V(-90, -55, BD / 2 + 1)),
    reticle: () => g.localToWorld(V(-90, -55, BD / 2 + 1)),
    sync() { const k = S.tbc + '|' + S.aged; if (k !== lastKey) { lastKey = k; layout(); } },
    tick(dt, t, active) {
      const at = S.aged ? 1 : 0; if (ageT !== at) { ageT = S.rm ? at : clamp(ageT + Math.sign(at - ageT) * dt / 2.4, 0, 1); layout(); }
      const sp = sstep(.62, 1, ageT); top.position.y = sp * 26; top.rotation.z = sp * .035; top.position.x = sp * 6;
      const yT = YBC + lerp(2.5, 8, sstep(0, .6, ageT));
      O.forEach((o, i) => { if (!S.rm) { o.y -= dt * o.v * (S.tbc > 0 ? 1 : 2); if (o.y < 0) { o.y = 1; o.s = sites[Math.floor(rnd() * Math.min(sites.length, 48))]; } } const y = lerp(yT + 2, yTop + 30, o.y), sx = o.s[0] + 5.7, show = S.tbc > 0 || o.y > .2; M4.compose(V(sx, y + top.position.y * (y > yT ? 1 : 0), BD / 2 - 1), qq.identity(), V(show ? 1 : 0, show ? 1 : 0, show ? 1 : 0)); ox.setMatrixAt(i, M4); });
      ox.instanceMatrix.needsUpdate = true;
      F.forEach((f, i) => { if (!S.rm) { f.x += dt * f.v; if (f.x > BW / 2) f.x = -BW / 2; } const y = f.hot ? yTop + 20 + f.y * 70 : YB - 14 - f.y * 30, fade = sstep(-BW / 2, -BW / 2 + 60, f.x) * (1 - sstep(BW / 2 - 60, BW / 2, f.x)); M4.compose(V(f.x, y, f.z), qq.identity(), V(46, f.hot ? 2.2 : 1.8, 1)); fl.setMatrixAt(i, M4); fl.setColorAt(i, (f.hot ? hotC : coolC).clone().multiplyScalar(fade * .6)); });
      fl.instanceMatrix.needsUpdate = true; if (fl.instanceColor) fl.instanceColor.needsUpdate = true;
    },
    labels() {
      const yT = YBC + lerp(2.5, 8, sstep(0, .6, ageT)), out = [
        { p: g.localToWorld(pins[0].position.clone()), t: 'Coat surface ' + fmt(r.Tsurf) + ' °C', ts: 'Coat ' + fmt(r.Tsurf) + ' °C', side: 1 },
        { p: g.localToWorld(pins[1].position.clone()), t: 'Metal surface ' + fmt(r.Tmetal) + ' °C', ts: 'Metal ' + fmt(r.Tmetal) + ' °C', side: 1 },
        { p: g.localToWorld(pins[2].position.clone()), t: 'Coolant side ' + fmt(r.Tcold) + ' °C', ts: 'Cool side ' + fmt(r.Tcold) + ' °C', side: 1 },
        { p: g.localToWorld(V(-BW / 2 + 40, yT, BD / 2)), t: ageT > .5 ? 'TGO about 6 µm: the coat lets go' : 'TGO, the alumina skin: thinner than a blood cell', ts: ageT > .5 ? 'TGO 6 µm: coat lets go' : 'TGO: alumina skin', side: -1, kind: 'teal' }
      ];
      return out;
    },
    legend: () => `<span class="lgi"><i style="background:#efe9dc"></i>Ceramic top coat</span><span class="lgi"><i style="background:${TOK.gam}"></i>TGO (alumina)</span><span class="lgi"><i style="background:#a89a6a"></i>Bond coat</span><span class="lgi"><i style="background:${FAMC.ni[0]}"></i>Nickel superalloy</span><span class="lgi"><i class="dot" style="background:${TOK.air}"></i>Oxygen</span><p class="lgt">The section glows with its own temperature.</p>`
  };
}
