/* ===== stage levels 1 and 2: the turbine blade, then its grains ===== */
const BLADE_ROT = -0.12;
function bladeKit(T3) {
  if (bladeKit.k) return bladeKit.k;
  const H = BL.H, n = 28, J = 34, DEG = Math.PI / 180;
  /* aerofoil section at span fraction s: thick round leading edge, high camber, twisted */
  function sect(s) {
    const c = 30 - 3 * s, tc = .25 - .07 * s, cam = (70 - 12 * s) * DEG, m = 0.5 * Math.tan(cam / 4), st = -(30 + 14 * s) * DEG, cs = Math.cos(st), sn = Math.sin(st);
    const up = [], lo = [];
    for (let k = 0; k <= n; k++) { const u = (1 - Math.cos(Math.PI * k / n)) / 2, yc = 4 * m * u * (1 - u), yt = 5 * tc * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * u * u * u * u) + .004 * u; up.push([u, yc + yt]); lo.push([u, yc - yt]); }
    const loop = [], put = (p, u, sd) => { const x = (p[0] - .45) * c, y = p[1] * c; loop.push([x * cs - y * sn, x * sn + y * cs, u, sd]); };
    for (let k = 0; k <= n; k++) put(up[k], up[k][0], 1);
    for (let k = n - 1; k >= 1; k--) put(lo[k], lo[k][0], -1);
    return loop;
  }
  const flare = s => s < .06 ? 1 + .2 * Math.pow(1 - s / .06, 2) : 1;
  const M = 2 * n, pos = [], uv = [], meta = [], idx = [];
  for (let j = 0; j < J; j++) { const s = j / (J - 1), sec = sect(s), fl = flare(s); sec.forEach((p, k) => { pos.push(p[0] * fl, s * H, p[1] * fl); uv.push(k / M, s); meta.push(s, p[2], p[3]); }); }
  for (let j = 0; j < J - 1; j++) for (let k = 0; k < M; k++) { const a = j * M + k, b = j * M + (k + 1) % M, c = a + M, d = b + M; idx.push(a, c, b, b, c, d); }
  const nAero = pos.length / 3;
  /* tip squealer: a thin wall round a recessed tip floor */
  const top = sect(1), cx = top.reduce((a, p) => a + p[0], 0) / M, cz = top.reduce((a, p) => a + p[1], 0) / M;
  const ring = (k, y, sc) => { const b = pos.length / 3; top.forEach((p, i) => { pos.push(cx + (p[0] - cx) * sc, y, cz + (p[1] - cz) * sc); uv.push(i / M, 1); meta.push(1, p[2], p[3]); }); return b; };
  const r0 = ring(0, H, 1), r1 = ring(0, H + 1.3, 1), r2 = ring(0, H + 1.3, .8), r3 = ring(0, H + .3, .8);
  const band = (a, b, flip) => { for (let k = 0; k < M; k++) { const k2 = (k + 1) % M; flip ? idx.push(a + k, a + k2, b + k, a + k2, b + k2, b + k) : idx.push(a + k, b + k, a + k2, a + k2, b + k, b + k2); } };
  band(r0, r1, false); band(r1, r2, false); band(r2, r3, false);
  { const b0 = pos.length / 3, s0 = sect(0), f0 = flare(0); let mx = 0, mz = 0; s0.forEach((p, i) => { pos.push(p[0] * f0, 0, p[1] * f0); uv.push(i / M, 0); meta.push(0, p[2], p[3]); mx += p[0] * f0 / M; mz += p[1] * f0 / M; }); const c0 = pos.length / 3; pos.push(mx, 0, mz); uv.push(.5, 0); meta.push(0, .5, 0); for (let k = 0; k < M; k++) idx.push(b0 + (k + 1) % M, b0 + k, c0); }
  const cc = pos.length / 3; pos.push(cx, H + .3, cz); uv.push(.5, 1); meta.push(1, .5, 0); for (let k = 0; k < M; k++) idx.push(r3 + k, r3 + (k + 1) % M, cc);
  const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  geo.setAttribute('inc', new T3.BufferAttribute(new Float32Array(pos.length), 3));
  /* a point and outward normal on the (unflared) surface: s span fraction, p loop fraction */
  function surf(s, p) {
    const at = (s2, p2) => { const sec = sect(s2), f = ((p2 % 1) + 1) % 1 * M, k = Math.floor(f), t = f - k, a = sec[k % M], b = sec[(k + 1) % M]; return new T3.Vector3(lerp(a[0], b[0], t), s2 * H, lerp(a[1], b[1], t)); };
    const P = at(s, p), dp = at(s, p + .004).sub(at(s, p - .004)), ds = at(Math.min(1, s + .01), p).sub(at(Math.max(0, s - .01), p)), N = new T3.Vector3().crossVectors(dp, ds).normalize();
    const sec = sect(s), mx = sec.reduce((a, q) => a + q[0], 0) / M, mz = sec.reduce((a, q) => a + q[1], 0) / M; if (N.x * (P.x - mx) + N.z * (P.z - mz) < 0) N.negate();
    return { P, N };
  }
  /* offset copy of the aerofoil (coat layers) */
  function offsetGeo(d) { const g = geo.clone(), p = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < nAero; i++) p.setXYZ(i, p.getX(i) + nn.getX(i) * d, p.getY(i) + nn.getY(i) * d * .2, p.getZ(i) + nn.getZ(i) * d); const ix = g.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) if (ix[i] < nAero && ix[i + 1] < nAero && ix[i + 2] < nAero) keep.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(keep); g.setAttribute('inc', new T3.BufferAttribute(new Float32Array(p.count * 3), 3)); return g; }
  return (bladeKit.k = { geo, meta, nAero, sect, surf, offsetGeo, H, M, n });
}
const SLUMP_VS = `attribute vec3 inc;varying vec3 vInc;varying vec2 vB;uniform float uSlump;uniform float uH;`;
const SLUMP_VM = `vInc=inc;vB=uv;{float sN=clamp(transformed.y/uH,0.,1.3);float sag=uSlump*sN*sN;transformed.y-=sag*uH*.26;transformed.x+=sag*uH*.12*sin(transformed.y*.21+1.);transformed.z+=sag*uH*.07;transformed.xz*=1.+sag*.16;}`;

function buildL1(ctx) {
  const { T3, V, C3, lin, std, patch, canvasTex } = ctx, K = bladeKit(T3), H = K.H;
  const g = new T3.Group(), bg = new T3.Group(); g.add(bg); g.scale.setScalar(BL.sc1); g.position.y = -9 * BL.sc1; g.rotation.y = BLADE_ROT;
  const U = { uSlump: { value: 0 }, uH: { value: H }, uTime: { value: 0 } };
  const metal = patch(std({ color: C3('#8a7660'), metalness: .85, roughness: .32 }), { k: 'bladeM', u: U, vh: SLUMP_VS, vm: SLUMP_VM, fh: 'varying vec3 vInc;', fe: 'totalEmissiveRadiance+=vInc*.55;' });
  const blade = new T3.Mesh(K.geo, metal); bg.add(blade);
  /* coating: ceramic top coat over a bond coat, with a peeled corner that shows the layers */
  const peel = (s0, a, b) => `if(vB.y>${s0}+.025*sin(vB.x*90.)&&vB.x>${a}&&vB.x<${b})discard;`;
  const coatG = K.offsetGeo(.42), bondG = K.offsetGeo(.2);
  const coat = new T3.Mesh(coatG, patch(std({ color: C3('#8a8274'), metalness: 0, roughness: .9, envMapIntensity: .25 }), { k: 'bladeC', u: U, vh: SLUMP_VS, vm: SLUMP_VM, fh: 'varying vec2 vB;varying vec3 vInc;', fc: peel(.72, .2, .4), fe: 'totalEmissiveRadiance+=vInc*.32;' }));
  const bond = new T3.Mesh(bondG, patch(std({ color: C3('#a89a6a'), metalness: .55, roughness: .5 }), { k: 'bladeB', u: U, vh: SLUMP_VS, vm: SLUMP_VM, fh: 'varying vec2 vB;varying vec3 vInc;', fc: peel(.79, .23, .37), fe: 'totalEmissiveRadiance+=vInc*.45;' }));
  bg.add(coat, bond);
  /* platform with fillets, shank and a three-lobe fir-tree root */
  const rootMat = std({ color: C3('#7d6c58'), metalness: .85, roughness: .36 });
  const rr = (w, d, r) => { const s = new T3.Shape(); s.moveTo(-w + r, -d); s.lineTo(w - r, -d); s.quadraticCurveTo(w, -d, w, -d + r); s.lineTo(w, d - r); s.quadraticCurveTo(w, d, w - r, d); s.lineTo(-w + r, d); s.quadraticCurveTo(-w, d, -w, d - r); s.lineTo(-w, -d + r); s.quadraticCurveTo(-w, -d, -w + r, -d); return s; };
  { const pg = new T3.ExtrudeGeometry(rr(21, 13, 2.5), { depth: 2.4, bevelEnabled: true, bevelThickness: .6, bevelSize: .6, bevelSegments: 3, curveSegments: 6 }); pg.rotateX(Math.PI / 2); pg.translate(1, -.6, 0); const sk = new T3.Matrix4().makeShear(0, 0, 0, 0, .28, 0); pg.applyMatrix4(sk); bg.add(new T3.Mesh(pg, rootMat));
    const sg = new T3.ExtrudeGeometry(rr(13, 7, 2), { depth: 9, bevelEnabled: true, bevelThickness: .5, bevelSize: .5, bevelSegments: 2 }); sg.rotateX(Math.PI / 2); sg.translate(1, -3.6, 0); bg.add(new T3.Mesh(sg, rootMat));
    const ft = new T3.Shape(), L1 = [[7.2, 0], [9.6, -2.2], [6.2, -5], [8.2, -7.4], [5.0, -10], [6.6, -12.4], [3.6, -15.4]];
    ft.moveTo(-L1[0][0], 0); for (let i = 1; i < L1.length; i++) { const a = L1[i - 1], b = L1[i]; ft.quadraticCurveTo(-(i % 2 ? b[0] + .6 : a[0] - .2), (a[1] + b[1]) / 2, -b[0], b[1]); }
    ft.quadraticCurveTo(0, -17, L1[6][0], L1[6][1]); for (let i = L1.length - 2; i >= 0; i--) { const a = L1[i + 1], b = L1[i]; ft.quadraticCurveTo((i % 2 ? b[0] - .2 : a[0] + .6), (a[1] + b[1]) / 2, b[0], b[1]); }
    const fg = new T3.ExtrudeGeometry(ft, { depth: 26, bevelEnabled: true, bevelThickness: .5, bevelSize: .4, bevelSegments: 2, curveSegments: 8 }); fg.translate(0, -13, -13); fg.rotateY(Math.PI / 2); fg.translate(1, 0, 0); bg.add(new T3.Mesh(fg, rootMat)); }
  /* cooling holes and film sheets */
  const ROWS = [[.006, 1], [.03, 1], [.012, 1, 1], [.17, 1], [.3, 1], [.62, 1, 0, 1], [.75, 1, 0, 1], [.97, 1, 0, 1]]; // loop fraction p; upper side p<.5
  const holeP = [.006, .03, .17, .3, .62, .75, .9];
  const holeMat = new T3.MeshBasicMaterial({ color: 0x0a0b0d }); const hg = new T3.CircleGeometry(.42, 10);
  const holes = new T3.InstancedMesh(hg, holeMat, holeP.length * 15); { const M = new T3.Matrix4(), q = new T3.Quaternion(); let k = 0; holeP.forEach(p => { for (let i = 0; i < 15; i++) { const s = .1 + i * .055, o = K.surf(s, p); q.setFromUnitVectors(V(0, 0, 1), o.N); M.compose(o.P.clone().addScaledVector(o.N, .48), q, V(1, p === .9 ? 2.2 : 1, 1)); holes.setMatrixAt(k++, M); } }); holes.count = k; }
  bg.add(holes);
  const filmU = { uTime: { value: 0 }, uOp: { value: 1 }, uCol: { value: C3(TOK.cool).multiplyScalar(.32) } };
  const filmMat = new T3.ShaderMaterial({ uniforms: filmU, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float uTime;uniform float uOp;uniform vec3 uCol;varying vec2 vUv;void main(){float t=vUv.x,s=vUv.y;float a=pow(1.-t,1.3)*smoothstep(0.,.08,t)*(.35+.65*pow(.5+.5*sin(s*6.2832*15.),2.))*(.72+.28*sin(6.2832*(t*3.-uTime*1.4)))*smoothstep(0.,.06,s)*smoothstep(1.,.94,s);gl_FragColor=vec4(uCol*a*uOp,1.);}' });
  filmMat.userData.tr = true;
  const films = new T3.Group(); bg.add(films);
  [[.006, 1], [.03, -1], [.17, 1], [.3, 1], [.62, -1], [.75, -1], [.9, -1]].forEach(([p0, dir]) => {
    const pos = [], uv = [], idx = [], NS = 14, NC = 10;
    for (let a = 0; a <= NS; a++) for (let b = 0; b <= NC; b++) { const s = .08 + a / NS * .84, t = b / NC, p = p0 + dir * t * .17, o = K.surf(s, p), P = o.P.addScaledVector(o.N, .6 + t * .5); pos.push(P.x, P.y, P.z); uv.push(t, s); }
    for (let a = 0; a < NS; a++) for (let b = 0; b < NC; b++) { const i = a * (NC + 1) + b; idx.push(i, i + 1, i + NC + 1, i + 1, i + NC + 2, i + NC + 1); }
    const fg = new T3.BufferGeometry(); fg.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); fg.setIndex(idx); films.add(new T3.Mesh(fg, filmMat));
  });
  /* internal serpentine passage (x-ray) */
  const xr = (() => { const pts = [], cp = (u, s) => { const sec = K.sect(s), n = K.n, up = sec[Math.round(u * n)], lo = sec[(2 * n - Math.round(u * n)) % (2 * n)]; return V((up[0] + lo[0]) / 2, s * H, (up[1] + lo[1]) / 2); };
    [[.18, .04, .9], [.3, .93, .93], [.42, .9, .06], [.54, .04, .04], [.66, .06, .9], [.78, .93, .93], [.88, .9, .2]].forEach(([u, s0, s1]) => { for (let i = 0; i <= 4; i++) pts.push(cp(u, lerp(s0, s1, i / 4))); });
    const tg = new T3.TubeGeometry(new T3.CatmullRomCurve3(pts, false, 'catmullrom', .2), 160, 1.1, 8, false);
    const m = new T3.MeshBasicMaterial({ color: C3(TOK.cool).multiplyScalar(1.6), transparent: true, opacity: .9, blending: T3.AdditiveBlending, depthWrite: false, map: canvasTex(64, 8, (x, w) => { for (let i = 0; i < w; i++) { x.fillStyle = `rgba(255,255,255,${.35 + .65 * Math.pow(Math.sin(i / w * Math.PI * 2) * .5 + .5, 3)})`; x.fillRect(i, 0, 1, 8); } }) });
    m.map.repeat.set(30, 1); m.userData.tr = true; const me = new T3.Mesh(tg, m); me.visible = false; bg.add(me); return me; })();
  /* hot gas: streaks that bend round the aerofoil */
  const NGs = 200, streak = canvasTex(64, 8, (x, w, hh) => { const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.8, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, hh); });
  const gasMat = new T3.MeshBasicMaterial({ map: streak, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide }); gasMat.userData.tr = true;
  const gas = new T3.InstancedMesh(new T3.PlaneGeometry(1, 1), gasMat, NGs); gas.frustumCulled = false; bg.add(gas);
  const rnd = lnPrng(77), paths = [];
  for (let i = 0; i < NGs; i++) {
    const s = .04 + .92 * rnd(), side = rnd() < .5 ? 1 : -1, d = .6 + Math.pow(rnd(), 2) * 8, sec = K.sect(s), n = K.n, P = [];
    const pt = k => sec[((k % (2 * n)) + 2 * n) % (2 * n)];
    const nrm = k => { const a = pt(k - 1), b = pt(k + 1); let nx = b[1] - a[1], nz = -(b[0] - a[0]); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const c = pt(k); const mx = sec.reduce((q, p) => q + p[0], 0) / (2 * n), mz = sec.reduce((q, p) => q + p[1], 0) / (2 * n); if (nx * (c[0] - mx) + nz * (c[1] - mz) < 0) { nx = -nx; nz = -nz; } return [nx, nz]; };
    const LE = pt(0), TE = pt(n), m2 = [(pt(3)[0] + pt(-3)[0]) / 2, (pt(3)[1] + pt(-3)[1]) / 2], din = [m2[0] - LE[0], m2[1] - LE[1]], dl = Math.hypot(din[0], din[1]); din[0] /= dl; din[1] /= dl;
    const m3 = [(pt(n - 3)[0] + pt(n + 3)[0]) / 2, (pt(n - 3)[1] + pt(n + 3)[1]) / 2], dout = [TE[0] - m3[0], TE[1] - m3[1]], dl2 = Math.hypot(dout[0], dout[1]); dout[0] /= dl2; dout[1] /= dl2;
    const n0 = nrm(side > 0 ? 2 : -2), nT = nrm(side > 0 ? n - 2 : n + 2);
    for (let q = 0; q <= 8; q++) { const t = q / 8; P.push([LE[0] - din[0] * 34 * (1 - t) + n0[0] * d * t, LE[1] - din[1] * 34 * (1 - t) + n0[1] * d * t]); }
    for (let k = 2; k <= n - 2; k++) { const kk = side > 0 ? k : -k, c = pt(kk), nn = nrm(kk); P.push([c[0] + nn[0] * d, c[1] + nn[1] * d]); }
    for (let q = 0; q <= 8; q++) { const t = q / 8; P.push([TE[0] + dout[0] * 34 * t + nT[0] * d, TE[1] + dout[1] * 34 * t + nT[1] * d]); }
    const cum = [0]; for (let q = 1; q < P.length; q++) cum.push(cum[q - 1] + Math.hypot(P[q][0] - P[q - 1][0], P[q][1] - P[q - 1][1]));
    paths.push({ P, cum, y: s * H, t: rnd() * cum[cum.length - 1], v: 55 + 25 * rnd(), c: C3(rnd() < .5 ? '#ff7a1a' : '#ffc46a').multiplyScalar(1.4 + rnd()) });
  }
  const M4 = new T3.Matrix4(), qq = new T3.Quaternion(), YA = V(0, 1, 0), cc = new T3.Color();
  function gasTick(dt) {
    paths.forEach((p, i) => {
      const Ltot = p.cum[p.cum.length - 1]; p.t += dt * p.v * (S.rm ? 0 : 1); if (p.t > Ltot) p.t -= Ltot;
      let q = 1; while (q < p.cum.length - 1 && p.cum[q] < p.t) q++; const a = p.P[q - 1], b = p.P[q], u = (p.t - p.cum[q - 1]) / Math.max(1e-6, p.cum[q] - p.cum[q - 1]);
      const x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u), ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), fade = sstep(0, 8, p.t) * (1 - sstep(Ltot - 8, Ltot, p.t));
      qq.setFromAxisAngle(YA, ang); M4.compose(V(x, p.y, z), qq, V(8, .18, 1)); gas.setMatrixAt(i, M4); cc.copy(p.c).multiplyScalar(fade * .42); gas.setColorAt(i, cc);
    });
    gas.instanceMatrix.needsUpdate = true; if (gas.instanceColor) gas.instanceColor.needsUpdate = true;
  }
  gasTick(0);
  /* molten drips once it slumps */
  const drips = new T3.InstancedMesh(new T3.SphereGeometry(.7, 10, 8), new T3.MeshBasicMaterial({ color: lin([4, 3.2, 1.8]) }), 8); drips.frustumCulled = false; bg.add(drips);
  const dr = Array.from({ length: 8 }, (_, i) => ({ x: 0, y: -99, z: 0, v: 0, d: i * .35 }));
  /* tip-gap and pull cues */
  const casing = new T3.Mesh(new T3.BoxGeometry(56, 3, 40), std({ color: C3('#5d6066'), metalness: .6, roughness: .5 })); casing.visible = false; bg.add(casing);
  const arrow = (() => { const a = new T3.Group(), m = new T3.MeshBasicMaterial({ color: lin([1.4, 1.35, 1.25]) }); const sh = new T3.Mesh(new T3.CylinderGeometry(.5, .5, 12, 10), m); sh.position.y = 6; const hd = new T3.Mesh(new T3.ConeGeometry(1.8, 4.5, 14), m); hd.position.y = 14; a.add(sh, hd); a.visible = false; return a; })(); bg.add(arrow);
  /* casting vignette (how it's made): the blade, in its ceramic mould, is drawn down out of a furnace; it freezes from the bottom up
     and a spiral grain selector lets only one grain through, so the whole blade grows as a single crystal */
  const castG = new T3.Group(); castG.visible = false; bg.add(castG);
  const heatM = new T3.MeshStandardMaterial({ color: C3('#3a2418'), emissive: lin([1.1, .3, .05]), emissiveIntensity: .6, metalness: 0, roughness: .9, side: T3.DoubleSide, transparent: true, opacity: .25, depthWrite: false });
  heatM.userData.tr = true; heatM.userData.op = .25;
  const furnace = new T3.Group(); castG.add(furnace);
  { const sh = new T3.Mesh(new T3.CylinderGeometry(30, 30, 54, 48, 1, true, .48, Math.PI * 1.35), heatM); sh.position.y = 27; furnace.add(sh);
    const coilM = new T3.MeshBasicMaterial({ color: lin([2.6, .7, .1]) });
    for (let i = 0; i < 7; i++) { const c = new T3.Mesh(new T3.TorusGeometry(29.4, .35, 6, 64), coilM); c.rotation.x = Math.PI / 2; c.position.y = 4 + i * 8; furnace.add(c); }
    const baf = new T3.Mesh(new T3.RingGeometry(16, 31, 48), std({ color: C3('#2b2f36'), metalness: .2, roughness: .8, side: T3.DoubleSide })); baf.rotation.x = -Math.PI / 2; furnace.add(baf); }
  const mouldM = std({ color: C3('#e9e1cf'), metalness: 0, roughness: .85, transparent: true, opacity: .22, depthWrite: false, side: T3.DoubleSide });
  mouldM.userData.tr = true; mouldM.userData.op = .22;
  castG.add(new T3.Mesh(K.offsetGeo(1.4), mouldM));
  const chill = new T3.Mesh(new T3.CylinderGeometry(26, 26, 3, 40), std({ color: C3('#b87333'), metalness: .9, roughness: .35 })); chill.position.y = -46; castG.add(chill);
  { const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 4; pts.push(V(4 * Math.cos(a), -43 + i / 60 * 13, 4 * Math.sin(a))); }
    const hx = new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 80, 1.3, 8, false), std({ color: C3(FAMC.ni[0]), metalness: .85, roughness: .35 })); castG.add(hx);
    const st0 = new T3.Mesh(new T3.CylinderGeometry(6, 6, 4, 24), std({ color: C3(FAMC.ni[0]), metalness: .85, roughness: .4 })); st0.position.y = -42.5; castG.add(st0); }
  const castSt = { p: 0 };
  /* temperatures and paint */
  const st = { Tm: 1000, slump: 0, t0: 0 };
  const metalTarget = () => S.cool ? (S.coat ? 1000 : 1050) : 1650;
  function Tat(i, Tm, layer) {
    if (S.cast) { const y = K.geo.attributes.position.getY(Math.min(i, K.nAero - 1)), yF = castFront(); return y > yF ? 1420 : Math.max(600, 1320 - (yF - y) * 22); }
    const s = K.meta[i * 3], u = K.meta[i * 3 + 1], sd = K.meta[i * 3 + 2], cool = st.Tm < 1200;
    let T = Tm + 70 * Math.exp(-u * 8) + 40 * Math.exp(-Math.pow((s - .62) / .25, 2)) + (s > .85 ? (s - .85) * 380 : 0) - (s < .14 ? (.14 - s) * 1300 : 0);
    if (cool && S.cool) [[.006, 1], [.17, 1], [.3, 1], [.62, -1], [.75, -1]].forEach(([p, sg]) => { const pc = sg > 0 ? p * 2 : (1 - p) * 2; if ((sg > 0) === (sd > 0) && u > pc) T -= 70 * Math.exp(-(u - pc) / .16); });
    if (layer === 1) T += 85 * (S.coat ? 1 : 0); if (layer === 2) T += 20;
    return T;
  }
  function paintInc() {
    const put = (gg, layer, k) => { const a = gg.attributes.inc.array, n = layer ? K.nAero : gg.attributes.position.count; for (let i = 0; i < n; i++) { const c = incJS(Tat(Math.min(i, K.meta.length / 3 - 1), st.Tm, layer)); a[i * 3] = c[0] * k; a[i * 3 + 1] = c[1] * k; a[i * 3 + 2] = c[2] * k; } gg.attributes.inc.needsUpdate = true; };
    put(K.geo, 0, 1); if (S.coat) { put(coatG, 1, .8); put(bondG, 2, 1); }
  }
  const castFront = () => lerp(-30, H + 3, castSt.p);
  let lastPaint = -1;
  const lvl = {
    g, u: BL.sc1 * 1000, r: BL.sc2 / BL.sc1,
    def: () => ({ az: -0.42, el: 0.26, fov: 27, zoom: S.cast ? 1.2 : 1 }),
    anchor: () => bg.localToWorld(V(0, H / 2, 0)),
    reticle: () => S.cast ? null : bg.localToWorld(V(0, H * .55, 0)),
    sync() {
      const cs = !!S.cast; castG.visible = cs; gas.visible = !cs; holes.visible = !cs; if (cs) castSt.p = 0;
      coat.visible = bond.visible = S.coat && !cs; films.visible = S.cool && !S.xray && !cs; xr.visible = !!S.xray && !cs;
      metal.transparent = coat.material.transparent = !!S.xray; metal.userData.op = coat.material.userData.op = bond.material.userData.op = S.xray ? .22 : 1; metal.userData.tr = coat.material.userData.tr = bond.material.userData.tr = !!S.xray; metal.depthWrite = !S.xray;
      casing.visible = S.cue === 'tipgap'; arrow.visible = S.cue === 'pull';
      lastPaint = -1; st.Tm += .01;
    },
    tick(dt, t, active) {
      U.uTime.value = t; filmU.uTime.value = t; filmU.uOp.value = filmMat.opacity * (S.cool ? 1 : 0);
      if (S.cast) {
        castSt.p = S.rm ? .55 : (castSt.p + dt / 9) % 1.15; const p = Math.min(1, castSt.p), yF = castFront();
        furnace.position.y = yF; heatM.emissiveIntensity = .5 + (S.rm ? 0 : .1 * Math.sin(t * 2.3));
        paintInc(); U.uSlump.value = 0; st.slump = 0; drips.visible = false; bg.rotation.y = lerp(bg.rotation.y, 0, Math.min(1, dt * 3));
        return;
      }
      const intro = STG.intro; const tgt = intro && intro.heat ? 1700 : metalTarget();
      if (S.rm) st.Tm = tgt; else st.Tm += (tgt - st.Tm) * Math.min(1, dt * (tgt > st.Tm ? .9 : 3));
      const melt = st.Tm > 1330 && (!S.cool || (intro && intro.heat));
      st.slump = clamp(st.slump + (melt ? dt * .45 : -dt * 2.5), 0, intro && intro.heat ? .45 : 1); U.uSlump.value = S.rm ? (melt ? .6 : 0) : st.slump;
      if (Math.abs(st.Tm - lastPaint) > 2) { lastPaint = st.Tm; paintInc(); }
      STG.bladeT = st.Tm; const ro = $('#bladeTro'); if (ro) ro.firstChild.nodeValue = fmt(Math.round(st.Tm / 10) * 10);
      gasTick(dt); xr.material.map.offset.x -= dt * .8;
      /* drips */
      dr.forEach((d, i) => { if (st.slump > .35 && !S.rm) { d.d -= dt; if (d.d <= 0 && d.y < -40) { const o = K.surf(.9, .45 + .1 * Math.random()); d.x = o.P.x; d.z = o.P.z; d.y = H * (1 - st.slump * .3); d.v = 0; } if (d.y > -40) { d.v += dt * 60; d.y -= d.v * dt; if (d.y <= -40) d.d = .3 + Math.random() * .8; } } else d.y = -99; M4.compose(V(d.x, d.y, d.z), qq.identity(), V(1, 1 + Math.min(2, d.v / 30), 1)); drips.setMatrixAt(i, M4); });
      drips.instanceMatrix.needsUpdate = true; drips.visible = st.slump > .35;
      /* cues */
      if (casing.visible) { const ph = (t % 6) / 6, gap = 2.4 * (1 - sstep(.1, .8, ph)); bg.scale.y = 1 + (2.4 - gap) / H * .9; casing.position.set(0, H + 1.3 + 2.4 + 1.5, 0); } else bg.scale.y = 1;
      if (arrow.visible) { arrow.position.set(0, H + 3 + Math.sin(t * 3) * 1.2, 0); }
      bg.rotation.y = intro && intro.spin ? bg.rotation.y + dt * 1.8 : lerp(bg.rotation.y, 0, Math.min(1, dt * 3));
    },
    labels() {
      const out = [];
      if (S.cast) { const yF = castFront(); out.push({ p: bg.localToWorld(V(-30, yF + 24, 0)), t: 'Furnace: liquid metal, about 1,500 °C', ts: 'Furnace, about 1,500 °C', side: -1, kind: 'hot' }); if (castSt.p > .08 && castSt.p < 1) out.push({ p: bg.localToWorld(K.surf(clamp(yF / H, .02, .98), .5).P), t: 'Freezing front: one crystal grows upward', ts: 'Freezing front', side: 1 }); out.push({ p: bg.localToWorld(V(4, -36, 4)), t: 'Grain selector: a spiral only one grain can climb', ts: 'Grain selector spiral', side: 1 }); out.push({ p: bg.localToWorld(V(-20, -46, 0)), t: 'Chill plate: water-cooled copper', ts: 'Chill plate', side: -1 }); return out; }
      if (st.Tm > 1330 && !S.cool) out.push({ p: bg.localToWorld(V(0, H * .9, 0)), t: '1,330 °C passed: melting', kind: 'hot' });
      if (S.cue === 'tipgap') out.push({ p: bg.localToWorld(V(10, H + 4, 0)), t: 'Tip gap: creep stretches the blade until it rubs the casing' });
      if (S.cue === 'pull') out.push({ p: bg.localToWorld(V(0, H + 14, 0)), t: 'Pull at the root: about a bus hanging from it' });
      if (S.coat && S.mode === 'zoom' && !STG.intro && !$('#app').classList.contains('intro') && Math.abs(STG.z - 1) < .02) out.push({ p: bg.localToWorld(K.surf(.84, .3).P), t: 'peeled: ceramic, bond coat, metal', side: -1 });
      return out;
    },
    legend: () => ''
  };
  return lvl;
}

function buildL2(ctx) {
  const { T3, V, C3, lin, std, patch } = ctx, K = bladeKit(T3), H = K.H;
  const g = new T3.Group(), bg = new T3.Group(); g.add(bg); g.scale.setScalar(BL.sc2); g.rotation.y = BLADE_ROT; bg.position.y = -H / 2;
  const U = { uMode: { value: 0 }, uPrev: { value: 0 }, uSweep: { value: 1 }, uWeak: { value: 0 }, uTime: { value: 0 } };
  const GL = `uniform float uMode;uniform float uPrev;uniform float uSweep;uniform float uWeak;uniform float uTime;varying vec3 vObj;
vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
vec4 vor(vec3 x,vec3 sc){x/=sc;vec3 n=floor(x),f=fract(x),mr=vec3(0.),mg=vec3(0.);float md=8.;
for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 gg=vec3(float(i),float(j),float(k));vec3 r=gg+h3(n+gg)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=gg;}}
float bd=8.;vec3 bn=vec3(0.,1.,0.);
for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 gg=mg+vec3(float(i),float(j),float(k));vec3 r=gg+h3(n+gg)-f;vec3 dd=r-mr;if(dot(dd,dd)>1e-5){float d=dot(.5*(mr+r),normalize(dd));if(d<bd){bd=d;bn=normalize(dd);}}}
vec3 nw=normalize(bn/sc);return vec4(bd*min(sc.x,sc.y),fract(dot(h3(n+mg),vec3(1.,7.,13.))),abs(nw.y),fract(h3(n+mg+3.).x*7.));}
vec3 pal(float h){vec3 a=vec3(.24,.56,.54),b=vec3(.78,.6,.24),c=vec3(.54,.35,.55),d=vec3(.36,.44,.54);float t=fract(h)*4.;return t<1.?mix(a,b,t):t<2.?mix(b,c,t-1.):t<3.?mix(c,d,t-2.):mix(d,a,t-3.);}
vec4 grainAt(float m,vec3 p){ if(m<.5)return vor(p,vec3(3.1)); if(m<1.5)return vor(p,vec3(3.4,30.,3.4)); return vec4(9.,.13,0.,.4);}
`;
  const mat = patch(std({ color: 0xffffff, metalness: .3, roughness: .42, envMapIntensity: .5 }), {
    k: 'grains', u: U, vh: 'varying vec3 vObj;', vm: 'vObj=position;', fh: GL,
    fc: `{vec4 A=grainAt(uMode,vObj);float m=1.;if(uSweep<.999){float yf=uSweep*(${(H + 12).toFixed(1)})-6.;m=smoothstep(yf-1.5,yf+1.5,vObj.y);if(m>0.){vec4 B=grainAt(uPrev,vObj);A=m>.5?B:A;}}
 float lmode=m>.5?uPrev:uMode;vec3 col=pal(A.y)*(.8+.55*A.w);
 if(lmode>1.5){col=vec3(.33,.5,.56);float px=abs(fract(vObj.x/.8)-.5),pz=abs(fract(vObj.z/.8)-.5),py=abs(fract(vObj.y/2.4)-.5);float w=fwidth(vObj.x/.8)*1.5;float dd=(1.-smoothstep(0.,w+.04,px))*.6+(1.-smoothstep(0.,w+.04,py))*.35;col*=1.-.16*dd;}
 vec3 nV=cross(dFdx(vViewPosition),dFdy(vViewPosition));nV=nV/max(length(nV),1e-8);vec3 o=normalize(h3(vec3(A.y*91.,A.w*37.,3.))*2.-1.);float sh=pow(abs(dot(nV,normalize(mat3(viewMatrix)*o))),2.);col*=.78+.55*sh;
 float wd=fwidth(A.x);float isW=step(.866,A.z)*uWeak*step(lmode,1.5);float pulse=.5+.5*sin(uTime*3.2);float lw=wd*(1.3+isW*(1.5+2.*pulse))+isW*.05;float line=1.-smoothstep(lw*.5,lw,A.x);
 if(lmode>1.5)line=0.;diffuseColor.rgb=mix(col,vec3(.004,.005,.006),line*.75*(1.-isW));gGlow=line*isW*(.7+.6*pulse);}`,
    fe: 'totalEmissiveRadiance+=vec3(1.,.31,0.)*gGlow*1.8;'
  });
  /* gGlow is declared before main via the fragment head */
  const ob = mat.onBeforeCompile; mat.onBeforeCompile = sh => { ob(sh); sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'float gGlow=0.;\nvoid main() {'); };
  if (mat.extensions) mat.extensions.derivatives = true;
  const blade = new T3.Mesh(K.geo, mat); bg.add(blade);
  /* load arrow (shown with weak links), and the crystal axes gizmo for the single crystal */
  const mk = (c, r, l) => { const a = new T3.Group(), m = new T3.MeshBasicMaterial({ color: c }); const s = new T3.Mesh(new T3.CylinderGeometry(r, r, l, 10), m); s.position.y = l / 2; const hd = new T3.Mesh(new T3.ConeGeometry(r * 3.2, r * 8, 14), m); hd.position.y = l + r * 4; a.add(s, hd); return a; };
  const load = mk(lin([1.3, 1.25, 1.15]), .45, 9); load.position.set(0, H + 3, 0); load.visible = false; bg.add(load);
  const load2 = mk(lin([1.3, 1.25, 1.15]), .45, 9); load2.rotation.z = Math.PI; load2.position.set(0, -3, 0); load2.visible = false; bg.add(load2);
  const axes = new T3.Group(); { const ay = mk(lin([1.5, 1.0, .3]), .3, 9); const ax = mk(lin([.5, .55, .6]), .22, 5); ax.rotation.z = -Math.PI / 2; const az = mk(lin([.5, .55, .6]), .22, 5); az.rotation.x = Math.PI / 2; axes.add(ay, ax, az); axes.position.set(-24, 4, 4); axes.visible = false; bg.add(axes); }
  let sweepT = 1, cur = 0;
  return {
    g, u: BL.sc2 * 1000,
    def: () => ({ az: 0.55, el: 0.12, fov: 32 }),
    anchor: () => bg.localToWorld(K.surf(.55, .22).P),
    reticle: () => bg.localToWorld(K.surf(.55, .22).P),
    sync() {
      if (S.grain !== cur) { U.uPrev.value = cur; cur = S.grain; U.uMode.value = cur; sweepT = S.rm ? 1 : 0; }
      U.uWeak.value = S.weak ? 1 : 0; load.visible = load2.visible = !!S.weak && S.grain < 2; axes.visible = S.grain === 2;
    },
    tick(dt, t) {
      U.uTime.value = t; if (sweepT < 1) { sweepT = Math.min(1, sweepT + dt / .9); U.uSweep.value = sweepT; } else U.uSweep.value = 1;
      const pz = .5 + .5 * Math.sin(t * 3.2); load.scale.setScalar(1 + .12 * pz); load2.scale.setScalar(1 + .12 * pz);
    },
    labels() {
      const out = [];
      if (S.grain === 2) out.push({ p: bg.localToWorld(V(-24, 16, 4)), t: '⟨001⟩ along the blade', side: -1 });
      if (S.weak && S.grain < 2) out.push({ p: bg.localToWorld(V(0, H + 12, 0)), t: 'centrifugal pull', side: 1 });
      return out;
    },
    legend: () => `<p class="lgh">Etched, in polarised light</p><p class="lgt">Each colour is one crystal grain, tinted by how its atoms are tilted. Turn the blade: the grains flash.</p>`
  };
}
