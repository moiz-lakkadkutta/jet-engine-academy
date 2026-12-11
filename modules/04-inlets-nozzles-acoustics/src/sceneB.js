
/* ================================================================
   07b The Rig: Set B (supersonic inlet), C (nozzle lab), D (airport), E (tail fan)
   ================================================================ */
/* streamline lanes through the shock system, shared by the 3D streaks and the flat view */
function inletLanes(G, M0, n) {
  const out = [], L = G.mixedLip || G.L, top = G.L[1] + .38;
  const lines = G.lines.map((l, i) => { const len = (top - l.p[1]) / Math.max(.05, Math.sin(l.a)); return { p: l.p, a: l.a, len, th: (G.I.shocks[i] || {}).th || 0, Mo: (G.I.shocks[i] || {}).Mout || M0 }; });
  for (let j = 0; j < n; j++) {
    const y0 = .04 + (top + .45) * (j + .5) / n;
    let p = [-1.8, y0], d = 0, M = M0; const pts = [[p[0], p[1], 1]];
    if (!G.bow) {
      for (const l of lines) {
        const ux = Math.cos(d), uy = Math.sin(d), vx = Math.cos(l.a), vy = Math.sin(l.a), den = ux * vy - uy * vx; if (Math.abs(den) < 1e-6) break;
        const t = ((l.p[0] - p[0]) * vy - (l.p[1] - p[1]) * vx) / den, s = ((l.p[0] - p[0]) * uy - (l.p[1] - p[1]) * ux) / den;
        if (t <= 0 || s < 0 || s > l.len) continue;
        const hx = p[0] + ux * t; if (hx > G.xt) break;
        p = [hx, p[1] + uy * t]; pts.push([p[0], p[1], M / M0]); d += l.th * DEG; M = l.Mo;
      }
    }
    /* up to the terminal (or bow) shock */
    const xb = G.bow ? G.xt + .3 * Math.pow((p[1] - L[1] * .5) / 1.2, 2) : G.xt;
    const tt = (xb - p[0]) / Math.cos(d); p = [xb, p[1] + Math.sin(d) * tt]; pts.push([p[0], p[1], M / M0]);
    const captured = p[1] < L[1] * (G.reg === 'subcritical' || G.bow ? clamp(STAGE.P.capture || 1, .2, 1) : 1) + (G.reg === 'subcritical' ? 0 : .02) && y0 < top - .05;
    const sub = .32;
    if (y0 > top - .02 && !G.bow) { pts.push([G.xf + 1.5, p[1] + Math.sin(d) * .3, M / M0]); out.push({ pts, cap: false, spill: false }); continue; }
    if (captured) {
      const lx = L[0] + .35, f0 = G.floor(p[0]), c0 = Math.min(G.ceil(p[0]), L[1]); const eta = clamp((p[1] - f0) / Math.max(.05, c0 - f0), .04, .96);
      [lx, lx + .9, lx + 1.9, G.xf - .05].forEach((x, i) => pts.push([x, lerp(G.floor(x), G.ceil(x), eta), sub * (1 - i * .12)]));
      out.push({ pts, cap: true, spill: false });
    } else {
      pts.push([p[0] + .5, Math.max(p[1], L[1]) + .3, .5]); pts.push([G.xf + 1.2, L[1] + .45 + (p[1] - L[1]) * .6, .8]);
      out.push({ pts, cap: false, spill: true });
    }
  }
  return out;
}

const SETB = {
  build() {
    const B = this, root = new T3.Group(); B.root = root;
    B.ramp = new T3.Mesh(new T3.BufferGeometry(), MAT.cowl); B.cowl = new T3.Mesh(new T3.BufferGeometry(), MAT.cowl);
    B.wallTex = canvasTex(512, 256); B.wall = new T3.Mesh(new T3.PlaneGeometry(8, 4), new T3.MeshBasicMaterial({ map: B.wallTex.t, transparent: true, opacity: .95 }));
    B.wall.position.set(2.2, 1.4, -.81);
    B.glass = new T3.Mesh(new T3.PlaneGeometry(1, 1), MAT.glass);
    B.shocks = new T3.Group(); B.face = new T3.Group();
    root.add(B.ramp, B.cowl, B.wall, B.shocks, B.face);
    /* engine face with a slowly turning compressor */
    B.disc = new T3.Mesh(new T3.CircleGeometry(1, 48), new T3.MeshStandardMaterial({ color: 0x2a2f37, roughness: .7, metalness: .3, side: T3.DoubleSide })); B.disc.rotation.y = Math.PI / 2;
    B.comp = instRing(bladeGeo(-.04, .04, .2, .95, 30, 50, 4, 3, .05), MAT.ti, 22); B.face.add(B.disc, B.comp);
    /* bleed louvre on ramp 2 */
    B.bleed = new T3.Mesh(new T3.BoxGeometry(.18, .015, 1.5), new T3.MeshBasicMaterial({ color: 0x3f9cff, transparent: true, opacity: .5 })); root.add(B.bleed);
    const N = GLR.tier === 'low' ? 200 : 380; B.N = N;
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('color', new T3.Float32BufferAttribute(new Float32Array(N * 6), 3));
    B.streaks = new T3.LineSegments(g, new T3.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T3.AdditiveBlending })); B.streaks.frustumCulled = false; root.add(B.streaks);
    B.seed = Array.from({ length: N }, () => ({ lane: 0, ph: Math.random(), z: (Math.random() * 2 - 1) * .74 }));
    B.shockFS = `uniform float uA; varying vec2 vUv; void main(){ float e=1.0-pow(abs(vUv.y*2.0-1.0),1.6); float f=smoothstep(0.0,.08,vUv.x)*smoothstep(1.0,.85,vUv.x); float a=uA*e*f; gl_FragColor=vec4(vec3(1.0,.945,.84)*a,a); }`;
    return root;
  },
  ribbon(poly, w, z) { /* strip in the x-y plane along a polyline */
    const pos = [], uv = [], idx = [];
    const n = poly.length;
    for (let i = 0; i < n; i++) { const a = poly[Math.max(0, i - 1)], b = poly[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const nx = -ty * w / 2, ny = tx * w / 2; pos.push(poly[i][0] + nx, poly[i][1] + ny, z, poly[i][0] - nx, poly[i][1] - ny, z); uv.push(i / (n - 1), 0, i / (n - 1), 1); }
    for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  },
  sheet(poly) { /* the shock surface itself: polyline swept across the duct depth */
    const pos = [], uv = [], idx = [], n = poly.length;
    for (let i = 0; i < n; i++) { pos.push(poly[i][0], poly[i][1], -.8, poly[i][0], poly[i][1], .8); uv.push(i / (n - 1), .5, i / (n - 1), .5); }
    for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  },
  addShock(poly, strength) {
    const m1 = MAT.add(this.shockFS, {}); m1.uniforms.uA.value = .9 * strength;
    const m2 = MAT.add(this.shockFS, {}); m2.uniforms.uA.value = .16 * strength;
    [.8, -.79, 0].forEach(z => this.shocks.add(new T3.Mesh(this.ribbon(poly, .05, z), m1)));
    this.shocks.add(new T3.Mesh(this.sheet(poly), m2));
  },
  update(P, ch) {
    const B = this, G = RIG.bGeo(); B.G = G;
    const key = [G.angs.join(','), P.mixed, P.AtAc, G.reg, P.demand, P.M, P.capture].join('|');
    if (key === B.key && !ch.all) return; B.key = key;
    const L = G.mixedLip || G.L;
    /* ramp body */
    const rp = G.pts.concat([[G.xf, G.floor(G.xf)], [G.xf, -.6], [-.8, -.6]]);
    B.ramp.geometry.dispose(); B.ramp.geometry = new T3.ExtrudeGeometry(new T3.Shape(rp.map(p => new T3.Vector2(p[0], p[1]))), { depth: 1.6, bevelEnabled: false }); B.ramp.geometry.translate(0, 0, -.8);
    /* cowl */
    const cp = [[L[0], L[1]]];
    if (G.throat) { cp.push([G.throat[0], G.throat[1]]); cp.push([G.L[0] + 1.1, G.ceil(G.L[0] + 1.1)]); }
    cp.push([G.xf, G.ceil(G.xf)], [G.xf, G.ceil(G.xf) + .32], [G.L[0] + .9, G.L[1] + .26], [L[0] + .25, L[1] + .07]);
    B.cowl.geometry.dispose(); B.cowl.geometry = new T3.ExtrudeGeometry(new T3.Shape(cp.map(p => new T3.Vector2(p[0], p[1]))), { depth: 1.6, bevelEnabled: false }); B.cowl.geometry.translate(0, 0, -.8);
    /* near glass */
    const gx0 = -.8, gx1 = G.xf, gy0 = -.6, gy1 = G.ceil(G.xf) + .32; B.glass.scale.set(gx1 - gx0, gy1 - gy0, 1); B.glass.position.set((gx0 + gx1) / 2, (gy0 + gy1) / 2, .801);
    /* engine face */
    const yc = (G.floor(G.xf) + G.ceil(G.xf)) / 2, rr = (G.ceil(G.xf) - G.floor(G.xf)) / 2 * .92; B.face.position.set(G.xf, yc, 0); B.face.scale.set(1, rr, Math.min(rr, .78));
    const h2 = G.hs[1] || [1.2, .2]; const bx = Math.min(G.xe - .12, L[0] + .1); B.bleed.position.set(bx, G.yR(bx) + .01, 0); B.bleed.rotation.z = Math.atan2(G.yR(bx + .1) - G.yR(bx), .1);
    /* shocks */
    B.shocks.children.forEach(m => { m.geometry.dispose(); }); B.shocks.clear();
    const top = G.L[1] + .38;
    if (!G.bow) G.lines.forEach((l, i) => { const len = (top - l.p[1]) / Math.max(.05, Math.sin(l.a)); let e = [l.p[0] + len * Math.cos(l.a), l.p[1] + len * Math.sin(l.a)]; if (e[0] > G.xt + .02 && G.reg === 'subcritical') { const k = (G.xt - l.p[0]) / (e[0] - l.p[0]); e = [G.xt, l.p[1] + (e[1] - l.p[1]) * k]; } B.addShock([l.p, e], .7 + .3 * Math.min(1, ((G.I.shocks[i] || {}).Mn || 1.3) - 1)); });
    if (G.bow) { const yb = G.floor(G.xt + .2), pts = []; for (let i = 0; i <= 16; i++) { const y = yb + (top + .4 - yb) * i / 16; pts.push([G.xt + .32 * Math.pow((y - yb) / 1.3, 2), y]); } B.addShock(pts, 1.1); }
    else { const y0 = G.floor(G.xt), y1 = Math.min(G.ceil(G.xt), G.L[1]) + (G.reg === 'subcritical' ? .18 : 0), pts = []; for (let i = 0; i <= 10; i++) { const y = y0 + (y1 - y0) * i / 10, u = (y - (y0 + y1) / 2) / ((y1 - y0) / 2 || 1); pts.push([G.xt - .05 * u * u * (G.reg === 'subcritical' ? -2 : 1), y]); } B.addShock(pts, 1.2); }
    /* Mach wall */
    B.drawWall(G, P);
    B.lanes = inletLanes(G, P.M || 2, 40);
    B.lanes.forEach(l => { let T = 0; l.tau = [0]; for (let i = 1; i < l.pts.length; i++) { const a = l.pts[i - 1], b = l.pts[i]; T += Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(.15, (a[2] + b[2]) / 2); l.tau.push(T); } l.T = T; });
    B.seed.forEach((s, i) => s.lane = i % B.lanes.length);
  },
  machAt(x, y, G, P) {
    const M0 = P.M || 2, I = G.I, L = G.mixedLip || G.L, top = G.L[1] + .38;
    if (y > top + .02 && x < G.xt + .4) return M0;
    if (G.bow) { const xb = G.xt + .32 * Math.pow((y - G.floor(G.xt + .2)) / 1.3, 2); if (x < xb) return M0; return x > L[0] && y < G.ceil(x) ? lerp(.62, .45, clamp((x - L[0]) / 3, 0, 1)) : .7; }
    if (x > G.xt && y < Math.min(G.ceil(x), G.L[1]) + (x < G.L[0] ? .18 : 0)) { const M2 = I.term ? I.term.M2 : .7; return lerp(M2, .42, clamp((x - G.xt) / Math.max(.5, G.xf - G.xt), 0, 1)); }
    let n = 0; G.lines.forEach(l => { if ((x - l.p[0]) * Math.sin(l.a) - (y - l.p[1]) * Math.cos(l.a) > 0) n++; });
    const z = [M0].concat(I.shocks.map(s => s.Mout));
    if (G.reg === 'supercritical' && x > G.L[0]) return (STAGE.P.inlet && I.Mbeforeterm || 1.3) * (1 + .3 * clamp((x - G.L[0]) / Math.max(.1, G.xt - G.L[0]), 0, 1));
    return z[Math.min(n, z.length - 1)];
  },
  drawWall(G, P) {
    const c = this.wallTex, W = 512, Hh = 256, img = c.x.createImageData(W, Hh), d = img.data;
    for (let j = 0; j < Hh; j++) { const y = 3.4 - 4 * (j + .5) / Hh; for (let i = 0; i < W; i++) { const x = -1.8 + 8 * (i + .5) / W; const M = this.machAt(x, y, G, P); const rgb = machRGB(M); const o = (j * W + i) * 4; const fade = smooth(clamp((x + 1.8) / 1.6, 0, 1)) * smooth(clamp((6.2 - x) / 1.4, 0, 1)) * smooth(clamp((y + .6) / .6, 0, 1)) * smooth(clamp((3.4 - y) / .8, 0, 1)); d[o] = rgb[0] * .7; d[o + 1] = rgb[1] * .7; d[o + 2] = rgb[2] * .7; d[o + 3] = 255 * fade; } }
    c.x.putImageData(img, 0, 0); c.t.needsUpdate = true;
  },
  frame(t, dt, P) {
    const B = this; if (!B.lanes) return;
    B.comp.rotation.x += dt * .7;
    const pos = B.streaks.geometry.attributes.position.array, col = B.streaks.geometry.attributes.color.array;
    B.seed.forEach((s, i) => {
      const l = B.lanes[s.lane]; if (!l) return;
      s.ph = (s.ph + dt * 1.8 / l.T * 1.2) % 1;
      const at = tau => { let k = 1; while (k < l.tau.length - 1 && l.tau[k] < tau) k++; const a = l.pts[k - 1], b = l.pts[k], u = clamp((tau - l.tau[k - 1]) / ((l.tau[k] - l.tau[k - 1]) || 1), 0, 1); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), b[2]]; };
      const tau = s.ph * l.T, h = at(tau), tl = at(Math.max(0, tau - .22));
      pos.set([tl[0], tl[1], s.z, h[0], h[1], s.z], i * 6);
      const fade = Math.sin(s.ph * Math.PI), slow = h[2] < .45;
      const c = l.spill && h[0] > B.G.xt - .1 ? [1, .45, .15] : slow ? [.95, .8, .55] : [.75, .88, 1];
      col.set([0, 0, 0, c[0] * fade, c[1] * fade, c[2] * fade], i * 6);
    });
    B.streaks.geometry.attributes.position.needsUpdate = true; B.streaks.geometry.attributes.color.needsUpdate = true;
    if (P.buzz && !S.rm) B.shocks.position.x = Math.sin(t * 18) * .05; else B.shocks.position.x = 0;
  }
};

/* ================================================================ Set C: nozzle lab ================================================================ */
const SETC = {
  build() {
    const C = this, root = new T3.Group(); C.root = root;
    /* test stand */
    const base = new T3.Mesh(new T3.BoxGeometry(3.4, .08, .9), MAT.stand); base.position.set(-.6, -.86, 0);
    const leg1 = new T3.Mesh(new T3.BoxGeometry(.08, .38, .08), MAT.stand); leg1.position.set(-.9, -.64, 0);
    const leg2 = leg1.clone(); leg2.position.x = -.2; C.stand = new T3.Group(); C.stand.add(base, leg1, leg2); root.add(C.stand);
    C.wall = new T3.Mesh(new T3.BufferGeometry(), MAT.hot); C.caps = new T3.Mesh(new T3.BufferGeometry(), MAT.cap); C.strip = new T3.Mesh(new T3.BufferGeometry(), MAT.vcol);
    C.aft = new T3.Group(); root.add(C.wall, C.caps, C.strip, C.aft);
    C.petals = new T3.Mesh(new T3.BufferGeometry(), new T3.MeshStandardMaterial({ color: 0x8c7a6a, roughness: .5, metalness: .65, side: T3.DoubleSide })); C.aft.add(C.petals);
    C.shock = new T3.Mesh(new T3.CircleGeometry(1, 40, Math.PI / 2, Math.PI), new T3.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: .85, side: T3.DoubleSide, blending: T3.AdditiveBlending, depthWrite: false })); C.shock.rotation.y = Math.PI / 2; root.add(C.shock);
    /* plume: a chain of cells computed in the vertex shader */
    const vs = `uniform float uRe; uniform float uL; uniform float uAmp; uniform float uSg; uniform float uLen; uniform float uSub; varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying float vCell;
      void main(){ vUv=uv; float s=uv.x*uLen; float cell=uL>0.0?floor(s/uL):0.0; float f=uL>0.0?fract(s/uL):0.0; vCell=cell;
        float r=uRe*(1.0+.035*s)+uSub*s*.2; r*=1.0+uSg*uAmp*sin(3.14159*f)*pow(.85,cell);
        vec3 p=vec3(s,position.y*r,position.z*r); vec4 mv=modelViewMatrix*vec4(p,1.0); vN=normalize(normalMatrix*vec3(0.0,position.y,position.z)); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
    const fs = `uniform float uT; uniform float uA; uniform vec3 uC0; uniform vec3 uC1; uniform float uLen; uniform float uL; varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying float vCell;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){ float s=vUv.x; float fr=pow(1.0-abs(dot(vN,vV)),1.5); float co=pow(abs(dot(vN,vV)),2.5); float n=h(floor(vec2(s*uLen*9.0-uT*14.0,vUv.y*20.0)));
        float a=uA*pow(.85,vCell)*smoothstep(1.0,.55,s)*(.35*co+.75*fr)*(.82+.18*n); gl_FragColor=vec4(mix(uC0,uC1,s)*a,a); }`;
    C.plume = new T3.Mesh(revolve(Array.from({ length: 121 }, (_, i) => [i / 120, 1]), 48, 0, 360, false), MAT.add(fs, { uRe: { value: .26 }, uL: { value: .5 }, uAmp: { value: .1 }, uSg: { value: 1 }, uLen: { value: 4 }, uSub: { value: 0 }, uC0: { value: col3(0xffc08a) }, uC1: { value: col3(0x6a4a3a) } }, { vs }));
    C.plume.frustumCulled = false; C.aft.add(C.plume);
    /* shock diamonds: bicones, one per cell */
    const bic = revolve([[0, 0], [.5, 1], [1, 0]], 32, 0, 360, false);
    C.diaM = MAT.add(`uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float fr=pow(1.0-abs(dot(vN,vV)),2.0); float a=uA*(.25+fr); gl_FragColor=vec4(vec3(1.0,.93,.8)*a,a); }`, {});
    C.dias = []; for (let i = 0; i < 8; i++) { const m = new T3.Mesh(bic, C.diaM.clone()); m.frustumCulled = false; C.dias.push(m); C.aft.add(m); }
    C.discs = []; for (let i = 0; i < 3; i++) { const m = new T3.Mesh(new T3.CircleGeometry(1, 32), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide })); m.rotation.y = Math.PI / 2; C.discs.push(m); C.aft.add(m); }
    /* thrust arrows */
    C.aMom = arrowMesh(MAT.orange, .04); C.aMom.rotation.y = Math.PI; C.aPm = new T3.MeshBasicMaterial({ color: 0xffb27a }); C.aP = arrowMesh(C.aPm, .04); C.aV = arrowMesh(MAT.orange, .03);
    root.add(C.aMom, C.aP, C.aV);
    /* i5 kit: V-gutter ring, flame, lobed mixer */
    C.gutter = new T3.Mesh(new T3.TorusGeometry(.27, .035, 3, 48), new T3.MeshStandardMaterial({ color: 0x6b5a4d, emissive: 0x000000, roughness: .5, metalness: .6 })); C.gutter.rotation.y = Math.PI / 2; C.gutter.position.x = -.9; root.add(C.gutter);
    C.flame = new T3.Mesh(revolve(Array.from({ length: 21 }, (_, i) => [i / 20, 1]), 32, 0, 360, false), MAT.add(fs, { uRe: { value: .3 }, uL: { value: 0 }, uAmp: { value: 0 }, uSg: { value: 0 }, uLen: { value: .9 }, uSub: { value: -.6 }, uC0: { value: col3(0xffd080) }, uC1: { value: col3(0xff6a1a) } }, { vs })); C.flame.position.x = -.88; C.flame.frustumCulled = false; root.add(C.flame);
    const mix = (() => { const pos = [], idx = [], nx = 12, np = 96; for (let i = 0; i <= nx; i++) { const s = i / nx, x = -2.25 + .4 * s; for (let j = 0; j <= np; j++) { const ph = 2 * Math.PI * j / np, r = .3 + .11 * s * Math.cos(12 * ph); pos.push(x, r * Math.cos(ph), r * Math.sin(ph)); } } for (let i = 0; i < nx; i++) for (let j = 0; j < np; j++) { const a = i * (np + 1) + j, b = a + 1, c = a + np + 1, d = c + 1; idx.push(a, c, b, b, c, d); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
    C.mixer = new T3.Mesh(mix, MAT.core); root.add(C.mixer);
    return root;
  },
  update(P, ch) {
    const C = this, i5 = P.nozMode === 'i5', G = RIG.cG(), nz = P.nz;
    const key = [P.ar, P.thr, P.nozMode, nz && nz.NPR, nz && nz.regime, P.vec, P.reheat, P.mixer, P.F, P.Tt].join('|');
    if (key === C.key && !ch.all) return; C.key = key;
    /* wall: inner surface, outer surface and lip as one loop, far half only (z <= 0) */
    const xEnd = i5 ? 0 : G.xe, n = 48, inner = [], outer = [];
    for (let i = 0; i <= n; i++) { const x = G.x0 + (xEnd - G.x0) * i / n; inner.push([x, G.r(x)]); outer.push([x, Math.max(G.r(x) + .05, x < -.5 ? .5 : G.r(x) + .05)]); }
    const loop = inner.concat(outer.reverse());
    C.wall.geometry.dispose(); C.wall.geometry = revolve(loop, 48, 180, 360, true);
    const cg1 = capGeo(loop, 180), cg2 = capGeo(loop, 360); C.caps.geometry.dispose(); C.caps.geometry = mergeGeo([cg1, cg2]);
    /* Mach strip on the centre plane */
    const pos = [], colA = [], idx = [], xs = [];
    for (let i = 0; i <= 90; i++) xs.push(G.x0 + (G.xe - G.x0) * i / 90);
    xs.forEach((x, i) => { const r = G.r(x) - .004, M = nozMachAt(x, nz, G), c = machRGB(M).map(v => Math.pow(v / 255, 2.2)); pos.push(x, -r, -.004, x, r, -.004); colA.push(...c, ...c); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    const sg = new T3.BufferGeometry(); sg.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); sg.setAttribute('color', new T3.Float32BufferAttribute(colA, 3)); sg.setIndex(idx);
    C.strip.geometry.dispose(); C.strip.geometry = sg;
    /* internal normal shock */
    C.shock.visible = !!(nz && nz.regime === 'shock');
    if (C.shock.visible) { const rs = G.rt * Math.sqrt(nz.As), xs_ = G.xe * (Math.sqrt(nz.As) - 1) / (Math.sqrt(P.ar) - 1); C.shock.position.set(xs_, 0, 0); C.shock.scale.set(rs, rs, 1); }
    /* petals (i5): 7 overlapping plates on the far half */
    C.petals.visible = i5;
    if (i5) {
      const ps = [], pi = []; let v = 0;
      for (let k = 0; k < 7; k++) { const a0 = (180 + k * 180 / 6 - 14) * DEG, a1 = (180 + k * 180 / 6 + 14) * DEG, off = (k % 2) * .012; const q = [[0, G.rt + .03 + off, a0], [0, G.rt + .03 + off, a1], [G.xe, G.re + .03 + off, a1], [G.xe, G.re + .03 + off, a0]]; q.forEach(p => ps.push(p[0], p[1] * Math.cos(p[2]), p[1] * Math.sin(p[2]))); pi.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }
      const pg = new T3.BufferGeometry(); pg.setAttribute('position', new T3.Float32BufferAttribute(ps, 3)); pg.setIndex(pi); pg.computeVertexNormals(); C.petals.geometry.dispose(); C.petals.geometry = pg;
    }
    /* plume */
    const pl = RIG.plume(); C.pl = pl;
    const u = C.plume.material.uniforms, hot = (P.Tt || 800) > 500, rh = !!P.reheat;
    C.aft.position.set(0, 0, 0); C.aft.rotation.z = -(P.vec || 0) * DEG;
    C.plume.position.x = G.xe; u.uRe.value = G.re; u.uL.value = pl.kind === 'sub' || pl.kind === 'ideal' ? 0 : pl.L; u.uAmp.value = pl.kind === 'under' || pl.kind === 'over' ? pl.A : 0; u.uSg.value = pl.kind === 'over' ? -1 : 1;
    u.uLen.value = pl.kind === 'sub' ? 2.4 : Math.min(4.4, Math.max(2.6, 8 * (pl.L || .3))); u.uSub.value = pl.kind === 'sub' ? 1 : 0;
    u.uA.value = pl.kind === 'none' ? 0 : (rh ? 1.6 : hot ? 1.25 : .7) * (pl.kind === 'sub' ? .55 : 1);
    u.uC0.value = col3(rh ? 0xffd27a : hot ? 0xffb37a : 0xcfe2ff); u.uC1.value = col3(rh ? 0xff5a1a : hot ? 0x7a4a3a : 0x4a6a9a);
    const cells = pl.kind === 'under' || pl.kind === 'over';
    C.dias.forEach((m, i) => { const on = cells && (i + 1) * pl.L < u.uLen.value; m.visible = on; if (!on) return; const s0 = G.xe + i * pl.L; m.position.set(s0, 0, 0); m.scale.set(pl.L, G.re * (pl.kind === 'under' ? .85 : .7) * Math.pow(.92, i), G.re * (pl.kind === 'under' ? .85 : .7) * Math.pow(.92, i)); m.material.uniforms.uA.value = (rh ? .9 : .7) * Math.pow(.85, i) * clamp(pl.A * 4, .5, 1); });
    C.discs.forEach((m, i) => { const on = cells && pl.disc && i < 3; m.visible = on; if (!on) return; m.position.set(G.xe + (i + .6) * pl.L, 0, 0); const r = G.re * .32 * Math.pow(.8, i); m.scale.set(r, r, 1); m.material.opacity = .85 * Math.pow(.7, i); });
    /* thrust arrows on the stand: momentum part plus pressure part */
    const Fm = Math.max(0, P.Fm || 0), Fp = P.Fp || 0, F = Fm + Fp, sc = x => 1.25 * Math.sqrt(Math.max(0, x) / 4e4);
    const lm = clamp(sc(Fm), .05, 2.3), lp = clamp(sc(Math.abs(Fp) + Fm) - sc(Fm), 0, .9), ax = (i5 ? .4 : 1.1);
    C.aMom.position.set(ax, -.98, .5); C.aMom.setLen(lm);
    C.aP.visible = lp > .1; C.aPm.color.setHex(Fp >= 0 ? 0xffb27a : 0x3f9cff);
    if (Fp >= 0) { C.aP.rotation.y = Math.PI; C.aP.position.set(ax - lm, -.98, .5); C.aP.setLen(lp); }
    else { C.aP.rotation.y = 0; C.aP.position.set(ax - lm, -1.08, .5); C.aP.setLen(lp); }
    const vv = (P.vec || 0) * DEG; C.aMom.rotation.z = 0; C.aV.visible = Math.abs(P.vec || 0) > .5; if (C.aV.visible) { C.aV.rotation.z = P.vec > 0 ? Math.PI / 2 : -Math.PI / 2; C.aV.position.set(ax - lm, -.98, .5); C.aV.setLen(lm * Math.abs(Math.sin(vv)) + .05); }
    /* i5 kit */
    C.gutter.visible = i5; C.gutter.material.emissive.setHex(rh ? 0xff7a2e : 0x000000);
    C.flame.visible = i5 && rh; C.mixer.visible = i5 && !!P.mixer; C.stand.position.x = i5 ? -.6 : 0;
  },
  frame(t, dt, P) { this.plume.material.uniforms.uT.value = t; this.flame.material.uniforms.uT.value = t * 1.5; }
};
function mergeGeo(list) {
  const pos = [], idx = []; let off = 0;
  list.forEach(g => { const p = g.attributes.position.array; for (let i = 0; i < p.length; i++) pos.push(p[i]); const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + off); off += p.length / 3; g.dispose(); });
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* ================================================================ Set D: the airport ================================================================
   A dusk diorama of the three ICAO Annex 16 noise points. Units are km: x runs along the runway
   (threshold and brake release at x = 0, landing and take-off both toward +x), z is to the side
   (the camera is on the +z side), y is up. Heights and distances are true; the aircraft, the
   microphone poles and the runway width are drawn larger so they can be seen. */
const MICCOL = { lat: 0xff7a3d, fly: 0xb9a7ff, app: 0x6fb4ff };
const SETD = {
  NW: 6, flash: { lat: 0, fly: 0, app: 0 },
  build() {
    const D = this, root = new T3.Group(); D.root = root; const low = GLR.tier === 'low';
    const flat = (w, h, mat, x, y, z) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); root.add(m); return m; };
    /* ground: a dark field that fades out at its edges, with a slightly lighter airfield and a few field patches */
    const g = canvasTex(1024, 512), gx = g.x;
    gx.fillStyle = '#161c22'; gx.fillRect(0, 0, 1024, 512);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    gx.filter = 'blur(6px)'; for (let i = 0; i < 70; i++) { gx.fillStyle = `rgba(${24 + rnd() * 8 | 0},${32 + rnd() * 10 | 0},${32 + rnd() * 6 | 0},${.25 + rnd() * .2})`; const w = 30 + rnd() * 90, h = 20 + rnd() * 60; gx.fillRect(rnd() * 1024, rnd() * 512, w, h); } gx.filter = 'none';
    const KX = 1024 / 15, KZ = 512 / 7, gX = x => (x - 1.4 + 7.5) * KX, gZ = z => (z + 3.5) * KZ;
    gx.fillStyle = '#1b2427'; gx.fillRect(gX(-.8), gZ(-.95), 3.4 * KX, 1.5 * KZ);
    gx.globalCompositeOperation = 'destination-in';
    gx.save(); gx.translate(512, 256); gx.scale(1, .5); const rg = gx.createRadialGradient(0, 0, 120, 0, 0, 512); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(.7, 'rgba(0,0,0,.85)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); gx.fillStyle = rg; gx.fillRect(-512, -512, 1024, 1024); gx.restore();
    gx.globalCompositeOperation = 'source-over';
    flat(15, 7, new T3.MeshBasicMaterial({ map: g.t, transparent: true, depthWrite: false }), 1.4, 0, 0);
    /* runway 27/09, 3 km, painted on a canvas (about 1.4 px per metre) */
    const RW = low ? 2048 : 4096, RH = low ? 64 : 128, rt = canvasTex(RW, RH), x = rt.x, k = RW / 3.0;
    x.fillStyle = '#3a3f48'; x.fillRect(0, 0, RW, RH);
    for (let i = 0; i < RW * 2; i++) { x.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.08)'; x.fillRect(rnd() * RW, rnd() * RH, 2, 1); }
    /* rubber in the touchdown zones */
    [[.25, .9], [2.1, 2.75]].forEach(([a, b]) => { const gr = x.createLinearGradient(a * k, 0, b * k, 0); gr.addColorStop(0, 'rgba(10,10,12,0)'); gr.addColorStop(.3, 'rgba(10,10,12,.45)'); gr.addColorStop(1, 'rgba(10,10,12,0)'); x.fillStyle = gr; x.fillRect(a * k, RH * .3, (b - a) * k, RH * .4); });
    x.fillStyle = '#e9e6df';
    const lw = Math.max(1, RH / 48);
    x.fillRect(0, RH * .04, RW, lw * 1.5); x.fillRect(0, RH * .96 - lw * 1.5, RW, lw * 1.5);
    const end = (x0, dir, num) => {
      const X = u => x0 + dir * u * k;
      /* piano keys: 8 stripes each side of the centreline */
      for (let i = 0; i < 16; i++) { const w = RH * .84 / 16; if (i === 7 || i === 8) continue; x.fillRect(Math.min(X(.006), X(.036)), RH * .08 + i * w + w * .2, .03 * k, w * .6); }
      x.save(); x.translate(X(.065), RH / 2); x.rotate(dir > 0 ? Math.PI / 2 : -Math.PI / 2); x.font = `600 ${RH * .42}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(num, 0, 0); x.restore();
      /* touchdown zone bars and the aiming point */
      [[.15, 3], [.45, 2], [.6, 2], [.75, 1]].forEach(([u, n]) => { for (let j = 0; j < n; j++) { const off = RH * (.18 + j * .07); x.fillRect(Math.min(X(u), X(u + .022)), RH / 2 - off - RH * .045, .022 * k, RH * .045); x.fillRect(Math.min(X(u), X(u + .022)), RH / 2 + off, .022 * k, RH * .045); } });
      x.fillRect(Math.min(X(.3), X(.345)), RH * .24, .045 * k, RH * .1); x.fillRect(Math.min(X(.3), X(.345)), RH * .66, .045 * k, RH * .1);
    };
    end(0, 1, '27'); end(RW, -1, '09');
    for (let u = .1; u < 2.88; u += .05) x.fillRect(u * k, RH / 2 - lw, .03 * k, lw * 2);
    rt.t.anisotropy = Math.min(8, GLR.r.capabilities.getMaxAnisotropy ? GLR.r.capabilities.getMaxAnisotropy() : 1);
    flat(2.0, .16, new T3.MeshBasicMaterial({ map: rt.t }), 1.0, .002, 0);
    /* taxiway, connectors, apron, terminal and tower on the far side */
    const tw = new T3.MeshBasicMaterial({ color: 0x23272e });
    flat(1.87, .05, tw, 1.0, .0015, -.27); [.1, .97, 1.9].forEach(xx => flat(.04, .2, tw, xx, .0014, -.15));
    flat(1.8, .005, new T3.MeshBasicMaterial({ color: 0xc9a227, transparent: true, opacity: .55 }), 1.0, .0022, -.27);
    flat(.9, .22, new T3.MeshBasicMaterial({ color: 0x252a31 }), 1.07, .0013, -.44);
    const bld = new T3.MeshStandardMaterial({ color: 0x3a414d, roughness: .8, metalness: .1 });
    const term = new T3.Mesh(new T3.BoxGeometry(.7, .05, .09), bld); term.position.set(1.07, .025, -.62); root.add(term);
    const win = new T3.Mesh(new T3.PlaneGeometry(.66, .014), new T3.MeshBasicMaterial({ color: 0xffcf8a, transparent: true, opacity: .55 })); win.position.set(1.07, .03, -.5745); root.add(win);
    const tower = new T3.Mesh(new T3.CylinderGeometry(.008, .012, .13, 10), bld); tower.position.set(.5, .065, -.62); root.add(tower);
    const cab = new T3.Mesh(new T3.CylinderGeometry(.022, .016, .022, 12), new T3.MeshBasicMaterial({ color: 0x9fd2ff, transparent: true, opacity: .7 })); cab.position.set(.5, .14, -.62); root.add(cab);
    /* lights: approach lights with a sequenced "rabbit", runway edges, green threshold, red end */
    const lights = (pts, size) => { const gg = new T3.BufferGeometry(); gg.setAttribute('position', new T3.Float32BufferAttribute(pts.flatMap(p => p.slice(0, 3)), 3)); gg.setAttribute('color', new T3.Float32BufferAttribute(pts.flatMap(p => p[3]), 3)); const m = new T3.Points(gg, MAT.pts(size)); root.add(m); return m; };
    const W1 = [1, .93, .78], GR = [.35, 1, .55], RD = [1, .3, .25];
    const al = []; for (let xx = -.9; xx < -.02; xx += .03) al.push([FLIGHT.vx(xx), .004, 0, W1]); for (let zz = -.1; zz <= .101; zz += .025) al.push([FLIGHT.vx(-.3), .004, zz, W1]);
    D.appL = lights(al, low ? 3 : 4); D.appN = Math.round(.88 / .03);
    const el = []; for (let xx = .02; xx < 1.99; xx += .04) { el.push([xx, .004, .082, [.85, .85, .8]]); el.push([xx, .004, -.082, [.85, .85, .8]]); }
    for (let zz = -.08; zz <= .081; zz += .02) { el.push([0, .004, zz, GR]); el.push([2.0, .004, zz, RD]); }
    lights(el, low ? 2.5 : 3);
    /* extended centreline and the certification distances, drawn on the ground */
    const ln = (pts, op, dash) => { const gg = new T3.BufferGeometry().setFromPoints(pts.map(p => new T3.Vector3(p[0], .005, p[1]))); const m = dash ? new T3.LineDashedMaterial({ color: 0xcfd8e6, transparent: true, opacity: op, dashSize: .05, gapSize: .05 }) : new T3.LineBasicMaterial({ color: 0xcfd8e6, transparent: true, opacity: op }); const L = dash ? new T3.Line(gg, m) : new T3.LineSegments(gg, m); if (dash) L.computeLineDistances(); root.add(L); return L; };
    ln([[FLIGHT.vx(-2.7), 0], [FLIGHT.vx(-.95), 0]], .28, 1); ln([[2.03, 0], [FLIGHT.vx(7.6), 0]], .28, 1);
    const DZ = FLIGHT.dimZ, mx = { app: FLIGHT.vmic('app'), lat: FLIGHT.vmic('lat'), fly: FLIGHT.vmic('fly') };
    ln([[mx.app[0], DZ], [0, DZ], [0, DZ], [mx.fly[0], DZ], [mx.app[0], .03], [mx.app[0], DZ + .05], [0, .05], [0, DZ + .05], [mx.fly[0], .03], [mx.fly[0], DZ + .05],
      [mx.lat[0], .07], [mx.lat[0], mx.lat[2]], [mx.lat[0] - .05, .07], [mx.lat[0] + .05, .07], [mx.lat[0] - .05, mx.lat[2]], [mx.lat[0] + .05, mx.lat[2]]], .5);
    /* flight paths: the whole path faint, the part flown so far bright */
    D.paths = {};
    ['to', 'app'].forEach(ph => { const pts = []; for (let i = 0; i <= 80; i++) { const q = FLIGHT.V(FLIGHT.pos(ph, i / 80)); pts.push([q[0], q[1] + .004, q[2]]); }
      const all = tubeLine(pts, .0045, new T3.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: .3, depthWrite: false }), 160), done = tubeLine(pts, .007, new T3.MeshBasicMaterial({ color: 0xff8a4a }), 160);
      root.add(all, done); D.paths[ph] = { all, done }; });
    /* the three microphones */
    D.mics = {};
    Object.keys(FLIGHT.mics).forEach(kk => {
      const m = FLIGHT.vmic(kk), gp = new T3.Group(); gp.position.set(m[0], 0, m[2]); const col = MICCOL[kk], MICH = FLIGHT.micH;
      const pole = new T3.Mesh(new T3.CylinderGeometry(.006, .006, MICH, 8), MAT.grey); pole.position.y = MICH / 2;
      const legs = new T3.Mesh(new T3.ConeGeometry(.04, .06, 3, 1, true), MAT.grey); legs.position.y = .03;
      const head = new T3.Mesh(new T3.SphereGeometry(.026, 18, 12), new T3.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .25, roughness: .6 })); head.position.y = MICH + .02;
      const glow = new T3.Sprite(new T3.SpriteMaterial({ map: MAT.dot, color: col, transparent: true, depthWrite: false, blending: T3.AdditiveBlending })); glow.position.y = MICH + .02; glow.scale.setScalar(.1);
      const base = new T3.Mesh(new T3.RingGeometry(.05, .06, 40), new T3.MeshBasicMaterial({ color: col, transparent: true, opacity: .6, side: T3.DoubleSide, depthWrite: false })); base.rotation.x = -Math.PI / 2; base.position.y = .005;
      const ring = new T3.Mesh(new T3.RingGeometry(.92, 1, 64), new T3.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, side: T3.DoubleSide, depthWrite: false, blending: T3.AdditiveBlending })); ring.rotation.x = -Math.PI / 2; ring.position.y = .006;
      gp.add(pole, legs, head, glow, base, ring); root.add(gp);
      D.mics[kk] = { gp, head, glow, ring, ph: 1, hp: new T3.Vector3(m[0], MICH + .02, m[2]) };
    });
    /* the aircraft: a twin-engine airliner, nose toward +x, about 12 times life size */
    D.ac = this.plane(); root.add(D.ac);
    const sh = canvasTex(128, 128); { const rg2 = sh.x.createRadialGradient(64, 64, 0, 64, 64, 64); rg2.addColorStop(0, 'rgba(0,0,0,.85)'); rg2.addColorStop(1, 'rgba(0,0,0,0)'); sh.x.fillStyle = rg2; sh.x.fillRect(0, 0, 128, 128); }
    D.shadow = flat(1, .8, new T3.MeshBasicMaterial({ map: sh.t, transparent: true, depthWrite: false }), 0, .003, 0);
    D.drop = new T3.Line(new T3.BufferGeometry().setFromPoints([new T3.Vector3(), new T3.Vector3(0, 1, 0)]), new T3.LineBasicMaterial({ color: 0xcfd8e6, transparent: true, opacity: .25 })); root.add(D.drop);
    /* sound: expanding wavefronts (a glowing shell above ground, and where it meets the ground, a ring) */
    const VSW = `varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; vec4 mv=viewMatrix*w; vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
    D.waves = []; D.shells = [];
    for (let i = 0; i < this.NW; i++) {
      const m = new T3.Mesh(new T3.SphereGeometry(1, low ? 32 : 48, low ? 16 : 24), new T3.ShaderMaterial({ uniforms: { uA: { value: 0 }, uC: { value: col3(0xb9a7ff) } }, vertexShader: VSW,
        fragmentShader: `uniform float uA; uniform vec3 uC; varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ if(vW.y<0.0) discard; float f=pow(1.0-abs(dot(normalize(vN),normalize(vV))),2.2); float a=uA*(.04+.9*f); gl_FragColor=vec4(uC*a,a); }`,
        transparent: true, depthWrite: false, blending: T3.AdditiveBlending }));
      m.visible = false; root.add(m); D.shells.push(m);
    }
    const gw = []; for (let i = 0; i < this.NW; i++) gw.push(new T3.Vector4(0, 0, 0, 0));
    D.gw = gw;
    const gm = new T3.Mesh(new T3.PlaneGeometry(15, 7), new T3.ShaderMaterial({ uniforms: { uW: { value: gw }, uC: { value: col3(0xb9a7ff) } }, vertexShader: VSW,
      fragmentShader: `uniform vec4 uW[${this.NW}]; uniform vec3 uC; varying vec3 vW; void main(){ float s=0.0; for(int i=0;i<${this.NW};i++){ vec4 w=uW[i]; float d=length(vW.xz-w.xy); float b=(d-w.z)/.022; s+=w.w*(exp(-b*b)+.12*exp(-abs(b)*.25)*step(d,w.z)); } s=min(s,1.0); gl_FragColor=vec4(uC*s,s); }`,
      transparent: true, depthWrite: false, blending: T3.AdditiveBlending }));
    gm.rotation.x = -Math.PI / 2; gm.position.set(1.4, .006, 0); root.add(gm);
    D.lastEmit = -1;
    return root;
  },
  plane() {
    const ac = new T3.Group(), body = new T3.Group(); ac.add(body);
    const white = new T3.MeshStandardMaterial({ color: 0xf2f1ee, roughness: .4, metalness: .15, envMapIntensity: .8 });
    const grey = new T3.MeshStandardMaterial({ color: 0xbfc5ce, roughness: .5, metalness: .25, side: T3.DoubleSide });
    const accent = new T3.MeshStandardMaterial({ color: 0xff5a14, roughness: .5, metalness: .1, side: T3.DoubleSide });
    /* fuselage: revolved profile, nose at +0.5, tail cone swept up */
    const R = .05, prof = []; for (let i = 0; i <= 40; i++) { const xx = .5 - i / 40; let r = R; if (xx > .38) r = R * Math.sqrt(Math.max(0, 1 - Math.pow((xx - .38) / .12, 2))); else if (xx < -.22) r = R * (1 - .8 * Math.pow((-.22 - xx) / .28, 1.2)); prof.push([xx, Math.max(.0005, r)]); }
    prof[0][1] = 0;
    const fg = revolve(prof.slice().reverse(), 32, 0, 360, false), pa = fg.attributes.position;
    for (let i = 0; i < pa.count; i++) { const xx = pa.getX(i); if (xx < -.2) pa.setY(i, pa.getY(i) + Math.pow((-.2 - xx) / .3, 1.6) * .035); }
    fg.computeVertexNormals();
    body.add(new T3.Mesh(fg, white));
    /* cockpit windows */
    const cw = new T3.Mesh(new T3.SphereGeometry(.03, 16, 8, -Math.PI * .35, Math.PI * .7, Math.PI * .3, Math.PI * .14), new T3.MeshStandardMaterial({ color: 0x1a222c, roughness: .2, metalness: .5 })); cw.rotation.y = Math.PI / 2; cw.position.set(.425, .006, 0); cw.scale.set(1.25, 1, 1.25); body.add(cw);
    /* wings, tailplane and fin: flat swept panels */
    const panel = (pts, th, mat) => { const sh = new T3.Shape(pts.map(p => new T3.Vector2(p[0], p[1]))); const gg = new T3.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); return new T3.Mesh(gg, mat); };
    const wingPts = [[.07, 0], [-.06, .46], [-.13, .46], [-.14, 0], [-.13, -.46], [-.06, -.46]];
    const wing = panel(wingPts, .01, grey); wing.rotation.x = Math.PI / 2; wing.position.set(0, -.022, 0);
    { const p = wing.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - Math.abs(p.getY(i)) * .1); wing.geometry.computeVertexNormals(); }
    const tp = panel([[-.38, 0], [-.45, .17], [-.49, .17], [-.5, 0], [-.49, -.17], [-.45, -.17]], .006, grey); tp.rotation.x = Math.PI / 2; tp.position.set(0, .03, 0);
    const fin = panel([[-.3, .03], [-.43, .2], [-.49, .2], [-.5, .03]], .006, accent); fin.position.set(0, 0, -.003);
    body.add(wing, tp, fin);
    /* two engines on pylons under the wings */
    const nac = revolve([[.09, .026], [.1, .03], [.04, .033], [-.04, .028], [-.06, .02], [-.05, .015], [.07, .022], [.09, .026]], 24, 0, 360, true);
    const fan = new T3.CircleGeometry(.022, 20); fan.rotateY(Math.PI / 2);
    [-1, 1].forEach(sd => {
      const n = new T3.Mesh(nac, MAT.cowl); n.position.set(.04, -.055, sd * .16); body.add(n);
      const f = new T3.Mesh(fan, new T3.MeshBasicMaterial({ color: 0x14181e })); f.position.set(.125, -.055, sd * .16); body.add(f);
      const py = new T3.Mesh(new T3.BoxGeometry(.08, .03, .008), grey); py.position.set(.0, -.032, sd * .16); body.add(py);
    });
    /* landing gear (shown near the ground) */
    const gear = new T3.Group(), gm = new T3.MeshStandardMaterial({ color: 0x30343b, roughness: .7 });
    [[.33, 0], [-.08, .045], [-.08, -.045]].forEach(([gx, gz]) => { const leg = new T3.Mesh(new T3.CylinderGeometry(.004, .004, .04, 6), gm); leg.position.set(gx, -.065, gz); const wh = new T3.Mesh(new T3.CylinderGeometry(.012, .012, .012, 12), gm); wh.rotation.x = Math.PI / 2; wh.position.set(gx, -.085, gz); gear.add(leg, wh); });
    body.add(gear); ac.userData.gear = gear;
    /* navigation lights: red left, green right, white strobe on the tail */
    const nl = (c, p) => { const sp = new T3.Sprite(new T3.SpriteMaterial({ map: MAT.dot, color: c, transparent: true, depthWrite: false, blending: T3.AdditiveBlending })); sp.position.set(p[0], p[1], p[2]); sp.scale.setScalar(.05); body.add(sp); return sp; };
    nl(0xff3b30, [-.1, -.02, -.47]); nl(0x34ff7a, [-.1, -.02, .47]); ac.userData.strobe = nl(0xffffff, [-.5, .2, 0]);
    body.position.y = .097;
    return ac;
  },
  scale() { return LAY.cls === 'phone' ? .85 : .75; },
  update(P, ch) {
    const D = this, ph = P.phase || 'to', ft = clamp(P.ft, 0, 1);
    Object.keys(D.paths).forEach(k => { const on = k === ph, pp = D.paths[k]; pp.all.material.opacity = on ? .32 : .12; pp.all.material.color.setHex(on ? 0xff6a1a : 0x8a94a6); pp.done.visible = on; if (on) { const n = Math.round(ft * 160); pp.done.geometry.setDrawRange(0, n * 6 * 6); } });
    const V = q => FLIGHT.V(q), p = V(FLIGHT.pos(ph, ft)), p2 = V(FLIGHT.pos(ph, Math.min(1, ft + .004))), p0 = V(FLIGHT.pos(ph, Math.max(0, ft - .004)));
    const sc = this.scale(), air = p[1] > .002;
    D.ac.scale.setScalar(sc);
    D.ac.position.set(p[0], p[1], p[2]);
    const ang = Math.atan2(p2[1] - p0[1], (p2[0] - p0[0]) || 1e-4);
    D.ac.rotation.z = ang + (air ? (ph === 'app' ? 5 : 5) * DEG : 0);
    D.ac.userData.gear.visible = p[1] < .3;
    D.shadow.position.set(p[0] - p[1] * .35, .003, p[2] + p[1] * .2); const sk = 1 + p[1] * 1.6; D.shadow.scale.set(sc * sk, sc * 1.15 * sk, 1); D.shadow.material.opacity = clamp(.9 - p[1] * 1.3, .15, .9);
    D.drop.position.set(p[0], 0, p[2]); D.drop.scale.set(1, Math.max(.001, p[1]), 1); D.drop.visible = p[1] > .02;
    D.src = FLIGHT.srcLevel(ph, P.athr || 'full', FLIGHT.pos(ph, ft)[0]);
    if (S.rm || ch.all || ch.phase) D.lastEmit = -1;
  },
  /* live level at a microphone, 0..1, from the same traces as the panel chart */
  micK(k, P) { const tr = P.trace && P.trace[k]; if (!tr || !tr.on) return .1; const i = Math.round(clamp(P.ft, 0, 1) * (tr.L.length - 1)); return clamp((tr.L[i] - 62) / 34, .15, 1); },
  frame(t, dt, P) {
    const D = this, NW = this.NW, c = .7, rMax = 2.6, per = .6;
    const acP = D.ac.position, srcA = clamp((D.src || 100) - 90, 4, 14) / 14;
    /* emit a new wavefront from the aircraft every half second or so */
    if (!S.rm) {
      if (D.lastEmit < 0) { D.waves = []; for (let i = 0; i < 4; i++) D.waves.push({ o: acP.clone(), t0: t - i * per - .2 }); D.lastEmit = t; }
      if (t - D.lastEmit >= per) { D.waves.push({ o: acP.clone(), t0: t }); D.lastEmit = t; }
      D.waves = D.waves.filter(w => (t - w.t0) * c < rMax).slice(-NW);
    } else D.waves = [.35, .85, 1.35, 1.85].map(r => ({ o: acP.clone(), t0: t - r / c }));
    D.shells.forEach((m, i) => {
      const w = D.waves[i]; if (!w) { m.visible = false; D.gw[i].set(0, 0, 0, 0); return; }
      const r = Math.max(.01, (t - w.t0) * c), fade = Math.pow(1 - r / rMax, 1.5) * Math.min(1, r / .15);
      m.visible = true; m.position.copy(w.o); m.scale.setScalar(r); m.material.uniforms.uA.value = .8 * fade * srcA;
      const rg = r * r - w.o.y * w.o.y; D.gw[i].set(w.o.x, w.o.z, rg > 0 ? Math.sqrt(rg) : -1, rg > 0 ? 1.1 * fade * srcA : 0);
      /* light up a microphone as the wavefront sweeps past it */
      if (!S.rm && dt > 0) { const r0 = r - dt * c; Object.keys(D.mics).forEach(k => { const d = w.o.distanceTo(D.mics[k].hp); if (r0 < d && r >= d) { const lv = D.micK(k, P); if (lv * fade > .02) { D.flash[k] = Math.max(D.flash[k], lv * (.4 + .6 * fade)); D.mics[k].ph = 0; } } }); }
    });
    Object.keys(D.mics).forEach(k => {
      const m = D.mics[k], lv = D.micK(k, P);
      if (S.rm) D.flash[k] = lv * .7; else D.flash[k] *= Math.exp(-dt * 3);
      const f = Math.max(D.flash[k], lv * .25);
      m.head.material.emissiveIntensity = .2 + 2.2 * f; m.glow.scale.setScalar(.09 + .3 * f); m.glow.material.opacity = .25 + .75 * f;
      if (!S.rm && dt > 0) m.ph = Math.min(1, m.ph + dt / .9);
      const q = S.rm ? .55 : m.ph; m.ring.scale.setScalar(.05 + .3 * q); m.ring.material.opacity = (S.rm ? .35 * lv : .9 * (1 - q) * Math.max(.2, D.flash[k]));
    });
    /* the approach-light rabbit and the tail strobe */
    const a = D.appL.geometry.attributes.color, n = D.appN, run = S.rm || dt === 0 ? -1 : Math.floor((t * 22) % (n + 10));
    for (let i = 0; i < n; i++) { const on = i === n - 1 - run; a.setXYZ(i, on ? 1.6 : 1, on ? 1.6 : .93, on ? 1.6 : .78); }
    a.needsUpdate = true;
    D.ac.userData.strobe.material.opacity = S.rm ? .6 : ((t % 1.2) < .08 ? 1 : .15);
  }
};

/* ================================================================ Set E: the tail fan ================================================================ */
const SETE = {
  build() {
    const E = this, root = new T3.Group(); E.root = root;
    const prof = []; for (let i = 0; i <= 60; i++) { const x = -10 + 10.9 * i / 60; prof.push([x, PROF.fus(x)]); }
    E.body = new T3.Mesh(revolve(prof, 72, 0, 360, false), new T3.MeshStandardMaterial({ color: 0xe6e1d8, roughness: .45, metalness: .15, side: T3.DoubleSide })); root.add(E.body);
    const bl = []; for (let i = 0; i <= 60; i++) { const x = -10 + 9.6 * i / 60; bl.push([x, PROF.fus(x) + PROF.blD(x)]); }
    E.bl = new T3.Mesh(revolve(bl, 72, 0, 360, false), MAT.add(`uniform float uA; varying vec3 vN; varying vec3 vV; varying vec2 vUv; void main(){ float fr=pow(1.0-abs(dot(vN,vV)),1.5); float a=uA*(.1+.55*fr)*smoothstep(0.0,.3,vUv.x); gl_FragColor=vec4(vec3(.42,.52,.7)*a,a); }`, {}, { o: { blending: T3.NormalBlending } }));
    E.bl.material.uniforms.uA.value = .55; root.add(E.bl);
    const fanUnit = () => { const g = new T3.Group(); const duct = new T3.Mesh(revolve([[-.75, .80], [-.7, .86], [-.25, .86], [-.05, .80], [-.25, .77], [-.7, .77]], 64, 0, 360, true), MAT.cowl); const bl = instRing(bladeGeo(-.48, -.32, .36, .76, 30, 55, 5, 4, .05), MAT.ti, 16); g.add(duct, bl); g.userData.blades = bl; return g; };
    E.tail = fanUnit(); root.add(E.tail);
    E.pod = fanUnit(); E.pod.position.set(0, 0, 1.8); const hub = new T3.Mesh(revolve([[-.9, 0], [-.7, .25], [-.3, .36], [.2, .3], [.6, 0]], 32, 0, 360, false), MAT.dark); E.pod.add(hub);
    const pyl = new T3.Mesh(new T3.BoxGeometry(.5, .06, .9), MAT.cowl); pyl.position.set(-.4, 0, -.5); E.pod.add(pyl); root.add(E.pod);
    /* velocity combs */
    const ag = new T3.CylinderGeometry(.012, .012, 1, 6); ag.rotateZ(-Math.PI / 2); ag.translate(.5, 0, 0);
    const hg = new T3.ConeGeometry(.035, .09, 10); hg.rotateZ(-Math.PI / 2);
    E.nA = 7 * 3 + 9 + 9; E.shafts = new T3.InstancedMesh(ag, new T3.MeshBasicMaterial({ color: 0xffffff }), E.nA); E.heads = new T3.InstancedMesh(hg, new T3.MeshBasicMaterial({ color: 0xffffff }), E.nA);
    for (let i = 0; i < E.nA; i++) { E.shafts.setColorAt(i, new T3.Color(1, 1, 1)); E.heads.setColorAt(i, new T3.Color(1, 1, 1)); }
    root.add(E.shafts, E.heads);
    E.jet = new T3.Mesh(revolve(Array.from({ length: 21 }, (_, i) => [i / 20, 1]), 32, 0, 360, false), MAT.add(`uniform float uA; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float fr=pow(1.0-abs(dot(vN,vV)),1.3); float a=uA*(1.0-vUv.x)*(.3+.7*fr); gl_FragColor=vec4(vec3(.62,.78,1.0)*a,a); }`, {}));
    E.jet.frustumCulled = false; root.add(E.jet);
    return root;
  },
  update(P, ch) {
    const E = this, bli = !!P.bli; E.tail.visible = bli; E.pod.visible = !bli;
    const Vinf = 230, f = P.bf, d = P.bd, Vin = Vinf * (1 - f * d), Vj = Vin + (P.bDv || 80);
    const M = new T3.Matrix4(), cS = new T3.Color(), q = new T3.Quaternion(), sc = new T3.Vector3(), Lb = 1.1; let n = 0;
    const put = (x, y, z, u, col) => { const L = Math.max(.04, Lb * u); M.compose(new T3.Vector3(x, y, z), q, sc.set(L, 1, 1)); E.shafts.setMatrixAt(n, M); M.compose(new T3.Vector3(x + L, y, z), q, sc.set(1, 1, 1)); E.heads.setMatrixAt(n, M); cS.set(col); E.shafts.setColorAt(n, cS); E.heads.setColorAt(n, cS); n++; };
    const prof = eta => eta >= 1 ? 1 : Math.pow(Math.max(.02, eta), 1 / 7);
    [-5.2, -2.6, -1.1].forEach(x => { const r = PROF.fus(x), dl = PROF.blD(x); for (let i = 0; i < 7; i++) { const yy = (i + .5) / 7 * dl * 1.4; const u = prof(yy / dl); put(x, r + yy, 0, u, u < .85 ? 0x6b7a99 : 0xcfd8e6); } });
    /* wake behind the aircraft */
    for (let i = 0; i < 9; i++) {
      const y = -.55 + 1.1 * i / 8, eta = Math.abs(y) / .55; let u;
      if (bli) { const uw = prof(eta) * (1 - (1 - f) * .25 * (1 - eta)); u = Math.abs(y) < .42 ? lerp(uw, Vj / Vinf, .9) : uw; u = Math.min(u, 1.35); }
      else u = prof(eta) * .92 + .05;
      put(1.4, y, 0, u, bli && Math.abs(y) < .42 ? (u > 1.03 ? 0xff9a5c : 0x9cc4ff) : u < .85 ? 0x6b7a99 : 0xcfd8e6);
    }
    for (let i = 0; i < 9; i++) { const y = -.5 + i / 8; const inJet = !bli && Math.abs(y) < .38; put(1.2, y, 1.8, inJet ? Vj / Vinf : 1, inJet ? 0xff9a5c : 0x8a94a6); }
    E.shafts.count = E.heads.count = n; E.shafts.instanceMatrix.needsUpdate = E.heads.instanceMatrix.needsUpdate = true; E.shafts.instanceColor.needsUpdate = E.heads.instanceColor.needsUpdate = true;
    E.jet.position.set(-.05, 0, bli ? 0 : 1.8); E.jet.scale.set(2.2, .7, .7); E.jet.material.uniforms.uA.value = clamp((Vj - Vinf) / 150, .05, .7);
    E.bl.material.uniforms.uA.value = .5;
  },
  frame(t, dt) { this.tail.userData.blades.rotation.x += dt * 1.1; this.pod.userData.blades.rotation.x += dt * 1.1; }
};
