/* ================================================================
   RIG 3D: procedural three.js spin rig (r147 UMD), CPU-deformed
   axis along +x (front = -x). az 0 = camera in front, az 90 = side.
   ================================================================ */
const DEG = Math.PI / 180, TAN15 = Math.tan(15 * DEG);
const POSE3 = {
  overview: { az: 38, el: 12, t: [-0.1, 0, 0], w: 6.4, h: 3.4, p: { az: 28, w: 6.2, h: 3.6 } }, discFront: { az: 12, el: 8, t: [-1, 0, 0], w: 3.0, h: 3.0 },
  discSection: { az: 78, el: 4, t: [-1, .45, 0], w: 1.6, h: 1.3 }, blade: { az: 30, el: 14, t: [-1, .92, 0], w: 1.2, h: 1.5 },
  shaftSide: { az: 90, el: 10, t: [0, 0, 0], w: 5.4, h: 2.4, p: { az: 60, w: 5.0, h: 3.2 } }, bearing: { az: 55, el: 16, t: [-1.9, 0, 0], w: 1.3, h: 1.2 },
  seal: { az: 70, el: 10, t: [.55, .22, 0], w: .9, h: .7 }, oil: { az: 48, el: 20, t: [0, -.4, 0], w: 6.0, h: 3.6 }, gear: { az: 18, el: 10, t: [-2.75, 0, 0], w: 1.6, h: 1.6 },
  turbine: { az: 40, el: 12, t: [1.25, .45, 0], w: 1.2, h: 1.3 }, ringCatch: { az: 8, el: 18, t: [-1, 0, 0], w: 3.4, h: 3.2 }, bore: { az: 62, el: 16, t: [-1, .2, 0], w: 1.5, h: 1.25 }
};
const ANCH3 = { bladeTip0: [-1, 1.2, 0], bladeMid0: [-1, .92, 0], bladeRoot0: [-1, .62, 0], rim: [-1, .41, .41], web: [-1, .4, 0], bore: [-1, .19, 0], disc: [-1, -.3, .25], ring: [-1, .94, .94], brgF: [-1.9, .26, .12], brgR: [2.0, .26, .12], seal: [.55, .27, .05], gear: [-2.75, .48, 0], tank: [0, -1.1, .22], oilMid: [-1, -.8, .1], turb: [1.25, .5, .1], turbBlade: [1.25, .64, .05], turbTip: [1.25, .74, 0], shaft: [.3, .09, .05], shaftMid: [0, .09, .05], heavy: [-1, .3, .1], stand: [-1.9, -1.2, 0] };
const dir3 = (az, el) => [-Math.cos(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.sin(az * DEG) * Math.cos(el * DEG)];
const lin = v => Math.pow(v, 2.2);
const col3 = s => { const m = s.match(/\d+/g); return m ? [lin(m[0] / 255), lin(m[1] / 255), lin(m[2] / 255)] : [.27, .25, .22]; };
const RIG3 = {
  T: null, r: null, scene: null, cam: null, composer: null, tier: 'high', parts: {}, cur: null, from: null, to: null, t0: 0, user: { az: 0, el: 0, z: 1 }, poseKey: '', slow: 0,
  init() {
    const T = W_.THREE; this.T = T; const cv = $('#gl');
    let r; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!PROOF }); } catch (e) { errlog.push('webgl: ' + e.message); return false; }
    if (!r.getContext()) return false;
    r.outputEncoding = T.sRGBEncoding; r.setClearColor(new T.Color(lin(12 / 255), lin(15 / 255), lin(20 / 255)), 1); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; this.r = r;
    this.tier = SW.tier || (LAY.cls === 'phone' ? 'med' : 'high');
    const sc = new T.Scene(); this.scene = sc; sc.background = null;
    try { const pm = new T.PMREMGenerator(r); sc.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; } catch (e) { errlog.push('env: ' + e.message); }
    sc.add(new T.HemisphereLight(0xdfe6f0, 0x1a1d22, .35)); const dl = new T.DirectionalLight(0xffffff, 1.0); dl.position.set(-3, 4, 5); sc.add(dl); const rim = new T.DirectionalLight(0xdfe6f0, .45); rim.position.set(4, 1, -4); sc.add(rim);
    this.cam = new T.PerspectiveCamera(30, 1, .05, 80);
    this.build(); this.resize(); this.setupComposer(); this.bind();
    cv.classList.add('on');
    return true;
  },
  setupComposer() {
    const T = this.T; this.composer = null;
    if (this.tier === 'low' || !T.EffectComposer || !T.UnrealBloomPass || !T.ShaderPass) { this.r.toneMapping = T.ACESFilmicToneMapping; return; }
    // Bloom needs float render targets that filter linearly. In 8-bit targets the dim halo
    // quantises into a blocky stepped rectangle; without float-linear support skip bloom.
    const fl = this.floatOK(); this.bloomWhy = fl ? '' : 'no float-linear colour buffers'; if (!fl) { this.r.toneMapping = T.ACESFilmicToneMapping; return; }
    try {
      const w = LAY.W, h = LAY.H, dpr = this.dpr, rt = new T.WebGLRenderTarget(w * dpr, h * dpr, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }), c = new T.EffectComposer(this.r, rt);
      c.setPixelRatio(dpr); c.setSize(w, h); c.addPass(new T.RenderPass(this.scene, this.cam));
      const div = this.tier === 'high' ? 2 : 4; const b = new T.UnrealBloomPass(new T.Vector2(w * dpr / div, h * dpr / div), .5, .6, .9); [b.renderTargetBright].concat(b.renderTargetsHorizontal || [], b.renderTargetsVertical || []).forEach(t => { if (t && t.texture) t.texture.type = T.HalfFloatType; }); c.addPass(b);
      const fin = new T.ShaderPass({ uniforms: { tDiffuse: { value: null }, uRes: { value: new T.Vector2(w * dpr, h * dpr) }, uC: { value: new T.Vector2(w * dpr / 2, h * dpr / 2) }, uF: { value: 0 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}', fragmentShader: 'uniform sampler2D tDiffuse;uniform vec2 uRes;uniform vec2 uC;uniform float uF;varying vec2 vUv;vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}vec3 srgb(vec3 c){vec3 lo=c*12.92;vec3 hi=1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055;return mix(lo,hi,step(vec3(0.0031308),c));}void main(){vec3 c=aces(texture2D(tDiffuse,vUv).rgb*1.05);float d=length(gl_FragCoord.xy-uC)/(0.5*length(uRes));c*=1.0-0.22*smoothstep(0.55,1.05,d);float n=fract(sin(dot(gl_FragCoord.xy+vec2(uF*0.618,uF*0.377),vec2(12.9898,78.233)))*43758.5453);c*=1.0+(n-0.5)*0.024;gl_FragColor=vec4(srgb(c),1.0);}' });
      c.addPass(fin); this.r.toneMapping = T.NoToneMapping; this.composer = c; this.fin = fin;
      // compile check of the final shader: hide it rather than blank the page
      const before = this.r.info.programs.length; this.r.compile(this.scene, this.cam);
      const s2 = new T.Scene(); s2.add(new T.Mesh(new T.PlaneGeometry(1, 1), fin.material)); this.r.compile(s2, this.cam);
      if (this.r.info.programs.slice(before).some(p => p.diagnostics && p.diagnostics.runnable === false)) { this.composer = null; this.r.toneMapping = T.ACESFilmicToneMapping; errlog.push('final shader failed; plain render'); }
    } catch (e) { errlog.push('composer: ' + e.message); this.composer = null; this.r.toneMapping = T.ACESFilmicToneMapping; }
  },
  floatOK() {
    if (SW.bloom === '0') return false; if (SW.bloom === '1') return true;
    const gl = this.r.getContext(), x = n => { try { return !!gl.getExtension(n); } catch (e) { return false; } };
    if (this.r.capabilities.isWebGL2) return (x('EXT_color_buffer_float') || x('EXT_color_buffer_half_float')) && x('OES_texture_float_linear');
    return x('OES_texture_half_float') && x('OES_texture_half_float_linear') && x('EXT_color_buffer_half_float');
  },
  resize() { const w = LAY.W, h = LAY.H; this.dpr = Math.min(W_.devicePixelRatio || 1, this.tier === 'high' ? 2 : this.tier === 'med' ? 1.5 : 1); this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); if (this.composer) { this.composer.setPixelRatio(this.dpr); this.composer.setSize(w, h); this.fin.uniforms.uRes.value.set(w * this.dpr, h * this.dpr); this.fin.uniforms.uC.value.set(w * this.dpr / 2, h * this.dpr / 2); } },
  mat(c, o) { const T = this.T; const m = new T.MeshStandardMaterial(Object.assign({ color: c, metalness: .62, roughness: .42, envMapIntensity: .75 }, o || {})); m.color.convertSRGBToLinear(); return m; },
  lathe(pts, seg, p0, pl) { const T = this.T; const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg, p0 || 0, pl || Math.PI * 2); g.rotateZ(-Math.PI / 2); return g; },
  build() {
    const T = this.T, P = this.parts, sc = this.scene, add = (n, o, part) => { o.name = n; if (part) o.traverse(m => { m.userData.part = part; }); sc.add(o); P[n] = o; return o; };
    const Ti = this.mat(0x8e8880), Ni = this.mat(0xa49a8a), St = this.mat(0x5c5f66, { roughness: .5 });
    // floor + stand
    const fc = D_.createElement('canvas'); fc.width = fc.height = 256; const fx = fc.getContext('2d'); const gr = fx.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(60,70,86,.35)'); gr.addColorStop(1, 'rgba(12,15,20,0)'); fx.fillStyle = gr; fx.fillRect(0, 0, 256, 256);
    const floor = new T.Mesh(new T.CircleGeometry(6, 48), new T.MeshBasicMaterial({ map: new T.CanvasTexture(fc), transparent: true, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.48; floor.userData.noGhost = 1;
    const stand = new T.Group(); stand.add(floor); this.pyl = []; [-1.9, 2.0].forEach(x => { const py = new T.Group(); stand.add(py); this.pyl.push(py); [-1, 1].forEach(sd => { const leg = new T.Mesh(new T.BoxGeometry(.06, 1.4, .06), St); leg.position.set(x, -.8, sd * .17); leg.rotation.x = sd * .22; py.add(leg); }); const ft = new T.Mesh(new T.BoxGeometry(.12, .04, .8), St); ft.position.set(x, -1.47, 0); py.add(ft); });
    add('gStand', stand, 'stand');
    // shaft (CPU bend)
    const shg = new T.CylinderGeometry(.09, .09, 4.6, 12, 48, false); shg.rotateZ(Math.PI / 2); add('gShaft', new T.Mesh(shg, St), 'shaft'); P.gShaft.userData.base = shg.attributes.position.array.slice();
    const hp = new T.Mesh(new T.CylinderGeometry(.16, .16, 1.7, 24), this.mat(0x6d6f76)); hp.rotation.z = Math.PI / 2; hp.position.x = 1.05; add('gHP', hp, 'shaft');
    // rotor: disc variants + blades
    const rotor = new T.Group(); rotor.position.x = -1; add('gRotor', rotor);
    const dmat = this.mat(0xffffff, { vertexColors: true }); this.dmat = dmat;
    const prof = [[.18, -.17], [.30, -.17], [.30, -.045], [.50, -.045], [.50, -.13], [.58, -.13], [.58, .13], [.50, .13], [.50, .045], [.30, .045], [.30, .17], [.18, .17], [.18, -.17]];
    this.prof = prof;
    const mk = g => { const m = new T.Mesh(g, dmat); m.userData.part = 'disc'; this.colAttr(g); rotor.add(m); return m; };
    P.discFull = mk(this.lathe(prof, 96)); P.discCut = mk(this.lathe(prof, 72, 0, Math.PI * 1.5));
    const cap = new T.Shape(prof.map(p => new T.Vector2(p[1], p[0]))); const cg = new T.ShapeGeometry(cap); // in (x,r) plane: x->x, y->r
    const c1 = new T.Mesh(cg, this.mat(0xb8b2a6, { side: T.DoubleSide, vertexColors: true })); this.colAttr(cg); const capY = c1; P.capY = capY; rotor.add(c1); // plane z=0, r along +y
    const cg2 = cg.clone(); this.colAttr(cg2); const c2 = new T.Mesh(cg2, c1.material); c2.rotation.x = Math.PI / 2; P.capZ = c2; rotor.add(c2); // r along +z
    P.discSec = [0, 1, 2].map(q => mk(this.lathe(prof, 32, q * Math.PI * 2 / 3 + Math.PI / 2 - Math.PI / 3 - Math.PI / 24, Math.PI * 2 / 3)));
    P.discFlat = mk(this.lathe([[.06, -.06], [.58, -.06], [.58, .06], [.06, .06], [.06, -.06]], 96)); P.discRing = mk(this.lathe([[.5, -.06], [.58, -.06], [.58, .06], [.5, .06], [.5, -.06]], 96));
    const heavy = new T.Mesh(new T.SphereGeometry(.035, 12, 8), this.basic(0xff4f00, {  })); heavy.position.set(-.18, .3, 0); rotor.add(heavy); P.heavy = heavy;
    // blades: one merged geometry, CPU posed
    this.buildBlades(rotor);
    // orbit trace
    const ol = new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({ length: 64 }, (_, i) => new T.Vector3(0, Math.cos(i / 64 * Math.PI * 2), Math.sin(i / 64 * Math.PI * 2)))), new T.LineBasicMaterial({ color: 0xff4f00, transparent: true, opacity: .8 })); ol.position.x = -1.2; add('gOrbit', ol);
    // ring
    const ringG = this.lathe([[1.30, -.35], [1.36, -.35], [1.36, .35], [1.30, .35], [1.30, -.35]], 72, Math.PI * 2 * 100 / 360 - Math.PI / 2 + 0, Math.PI * 2 * 260 / 360);
    const rmat = this.mat(0x8e8880, { transparent: true, opacity: .25, side: T.DoubleSide }); const ring = new T.Mesh(ringG, rmat); ring.position.x = -1; add('gRing', ring, 'ring');
    const kc = D_.createElement('canvas'); kc.width = 64; kc.height = 8; const kx = kc.getContext('2d'); kx.fillStyle = '#c9b36a'; kx.fillRect(0, 0, 64, 8); kx.fillStyle = '#8a7a40'; for (let i = 0; i < 64; i += 4) kx.fillRect(i, 0, 2, 8); const kt = new T.CanvasTexture(kc); kt.wrapS = kt.wrapT = T.RepeatWrapping; kt.repeat.set(40, 4);
    const kev = new T.Mesh(this.lathe([[1.36, -.33], [1.46, -.33], [1.46, .33], [1.36, .33], [1.36, -.33]], 72, Math.PI * 2 * 100 / 360 - Math.PI / 2, Math.PI * 2 * 260 / 360), new T.MeshStandardMaterial({ map: kt, roughness: .8, metalness: .1 })); kev.position.x = -1; add('gKev', kev, 'ring');
    // turbine
    const turb = new T.Group(); turb.position.x = 1.25; add('gTurb', turb, 'turb');
    const tmat = this.mat(0xa49a8a, { emissive: 0x000000 }); this.tmat = tmat;
    turb.add(new T.Mesh(this.lathe([[.1, -.12], [.55, -.07], [.55, .07], [.1, .12], [.1, -.12]], 64), Ni));
    const tb = new T.BoxGeometry(.09, .17, .025); tb.translate(0, .085, 0); const tbs = []; for (let i = 0; i < 40; i++) { const g = tb.clone(); g.rotateY(.5); g.translate(0, .55, 0); g.rotateX(i / 40 * Math.PI * 2); tbs.push(g); }
    const tbm = new T.Mesh(this.merge(tbs), tmat); tbm.userData.base = tbm.geometry.attributes.position.array.slice(); turb.add(tbm); P.turbBl = tbm;
    const shroud = new T.Mesh(this.lathe([[.72, -.05], [.74, -.05], [.74, .05], [.72, .05], [.72, -.05]], 64), tmat); turb.add(shroud); P.shroud = shroud;
    const casing = new T.Mesh(this.lathe([[.8, -.12], [.82, -.12], [.82, .12], [.8, .12], [.8, -.12]], 64, Math.PI * .6, Math.PI * 1.4), this.mat(0x5c5f66, { transparent: true, opacity: .45, side: T.DoubleSide })); turb.add(casing); P.casing = casing;
    // bearings
    ['F', 'R'].forEach((k, j) => {
      const g = new T.Group(); g.position.x = j ? 2.0 : -1.9;
      g.add(new T.Mesh(this.lathe([[.09, -.06], [.12, -.06], [.12, .06], [.09, .06], [.09, -.06]], 40), Ni));
      g.add(new T.Mesh(this.lathe([[.18, -.06], [.21, -.06], [.21, .06], [.18, .06], [.18, -.06]], 40, Math.PI * .5, Math.PI * 1.5), Ni));
      const n = j ? 18 : 14, el = j ? new T.CylinderGeometry(.03, .03, .09, 10) : new T.SphereGeometry(.03, 10, 8); if (j) el.rotateZ(Math.PI / 2);
      const balls = new T.InstancedMesh(el, this.mat(0xd8d2c6, { roughness: .25 }), n); g.add(balls); g.userData.balls = balls; g.userData.n = n;
      const bars = new T.InstancedMesh(new T.BoxGeometry(.32, .012, .012), St, 12); const m4 = new T.Matrix4(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; m4.makeTranslation(-.18, Math.cos(a) * .25, Math.sin(a) * .25); bars.setMatrixAt(i, m4); } g.add(bars);
      const film = new T.Mesh(this.lathe([[.212, -.06], [.232, -.06], [.232, .06], [.212, .06], [.212, -.06]], 40), this.basic(0xe0a030, { transparent: true, opacity: .35, depthWrite: false })); g.add(film); g.userData.film = film;
      g.add(new T.Mesh(this.lathe([[.24, -.08], [.29, -.08], [.29, .08], [.24, .08], [.24, -.08]], 40, Math.PI * .5, Math.PI * 1.5), St));
      add('gBrg' + k, g, 'brg' + k);
    });
    // seal
    const seal = new T.Group(); seal.position.x = .55; seal.add(new T.Mesh(this.lathe([[.09, -.2], [.2, -.2], [.2, .2], [.09, .2], [.09, -.2]], 48), Ti));
    seal.add(new T.Mesh(this.lathe([[.265, -.22], [.3, -.22], [.3, .22], [.265, .22], [.265, -.22]], 48, Math.PI * .5, Math.PI * 1.5), this.mat(0x5c5f66, { roughness: .8, side: T.DoubleSide })));
    const fins = new T.InstancedMesh(this.lathe([[.2, -.006], [.258, -.002], [.258, .002], [.2, .006], [.2, -.006]], 48), this.mat(0xb8b2a6), 12); seal.add(fins); seal.userData.fins = fins; add('gSeal', seal, 'seal');
    // gearbox
    const gear = new T.Group(); gear.position.x = -2.75; add('gGear', gear, 'gear'); this.gearKey = '';
    // oil system
    const oil = new T.Group(); add('gOil', oil, 'oil');
    const tank = new T.Mesh(new T.CylinderGeometry(.22, .22, .5, 24), this.mat(0x2a2f38, { metalness: .3 })); tank.rotation.z = Math.PI / 2; tank.position.set(0, -1.1, 0); oil.add(tank);
    const paths = [[[0, -1.1, .1], [-1.9, -1.1, .1], [-1.9, -.25, .1]], [[0, -1.1, .1], [-2.75, -1.1, .1], [-2.75, -.55, .1]], [[0, -1.1, .1], [2.0, -1.1, .1], [2.0, -.25, .1]], [[-1.9, -.25, -.1], [-1.9, -1.0, -.1], [0, -1.0, -.1]], [[2.0, -.25, -.1], [2.0, -1.0, -.1], [0, -1.0, -.1]], [[-2.75, -.55, -.1], [-2.75, -1.0, -.1], [0, -1.0, -.1]]];
    this.oilPaths = paths.map(p => p.map(q => new T.Vector3(...q)));
    this.feedMat = this.mat(0xe0a030, { emissive: 0x2a1800, roughness: .5, metalness: .2 }); this.scavMat = this.mat(0xe9dcb0, { roughness: .6, metalness: .1 });
    this.oilPaths.forEach((p, i) => { const tg = new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'catmullrom', 0), 24, .016, 6, false); oil.add(new T.Mesh(tg, i < 3 ? this.feedMat : this.scavMat)); });
    const dots = new T.InstancedMesh(new T.SphereGeometry(.024, 6, 4), this.basic(0xffd080, {  }), 60); oil.add(dots); P.oilDots = dots;
    const chips = new T.InstancedMesh(new T.BoxGeometry(.02, .02, .02), this.basic(0x222222, {  }), 10); oil.add(chips); P.chips = chips;
    // proxies for picking hover glow are the meshes themselves
    this.R0 = null;
    // flat-lit section face for close-ups (s11, s1 In the engine): shows the true colour, no glare
    this.capLit = c1.material; this.capFlat = this.basic(0xffffff, { vertexColors: true, side: T.DoubleSide });
    // fleet: 100 small discs (RIG.fleet), instanced
    const fg = this.lathe(prof.map(q => [q[0] * .2, q[1] * .2]), 24); const fm = new T.InstancedMesh(fg, this.mat(0xffffff, { roughness: .55, metalness: .12, envMapIntensity: .35 }), 100);
    const wc = new T.Color(1, 1, 1), m0 = new T.Matrix4().makeScale(.001, .001, .001); for (let i = 0; i < 100; i++) { fm.setColorAt(i, wc); fm.setMatrixAt(i, m0); }
    fm.visible = false; fm.frustumCulled = false; fm.userData.noGhost = 1; sc.add(fm); P.fleet = fm; this.fl = { k: new Float32Array(100), tint: [], ver: -1, busy: true };
  },
  basic(c, o) { const m = new this.T.MeshBasicMaterial(Object.assign({ color: c }, o || {})); m.color.convertSRGBToLinear(); return m; },
  colAttr(g) { const n = g.attributes.position.count; g.setAttribute('color', new this.T.BufferAttribute(new Float32Array(n * 3).fill(.27), 3)); },
  merge(list) { const T = this.T; let n = 0, ni = 0; list.forEach(g => { n += g.attributes.position.count; ni += g.index ? g.index.count : 0; }); const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = []; let o = 0; list.forEach(g => { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + o); o += g.attributes.position.count; }); const m = new T.BufferGeometry(); m.setAttribute('position', new T.BufferAttribute(pos, 3)); m.setAttribute('normal', new T.BufferAttribute(nor, 3)); m.setIndex(idx); return m; },
  buildBlades(rotor) {
    const T = this.T, NS = 11, NP = 12, NB = 24; this.bl = { NS, NP, NB };
    const pos = new Float32Array(NB * NS * NP * 3), col = new Float32Array(NB * NS * NP * 3).fill(.56), idx = [];
    for (let b = 0; b < NB; b++) for (let s = 0; s < NS - 1; s++) for (let p = 0; p < NP; p++) { const a = (b * NS + s) * NP + p, c = (b * NS + s) * NP + (p + 1) % NP, d = a + NP, e = c + NP; idx.push(a, c, d, c, e, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx);
    const m = new T.Mesh(g, this.mat(0xffffff, { vertexColors: true, side: T.DoubleSide, roughness: .4 })); m.userData.part = 'blades'; rotor.add(m); this.parts.blades = m;
    // per-vertex local frame: span s, chord c, side
    this.blv = []; for (let s = 0; s < NS; s++) for (let p = 0; p < NP; p++) { const u = p < NP / 2 ? p / (NP / 2 - 1) : 1 - (p - NP / 2) / (NP / 2 - 1), c = u - .5, side = p < NP / 2 ? 1 : -1; this.blv.push([s / (NS - 1), c, side]); }
    this.bp = Array.from({ length: NB }, () => ({ amp: 0, ph: 0, off: [0, 0, 0], rot: 0, gone: false, tw: 0 }));
    this.poseBlades(0);
  },
  poseBlades(t) {
    const { NS, NP, NB } = this.bl, g = this.parts.blades.geometry, P = g.attributes.position.array, V = R.vib, mode = V ? V.mode : '1F';
    for (let b = 0; b < NB; b++) {
      const bp = this.bp[b], a = b / NB * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      let amp = 0; if (V) { const per = V.per ? V.per[b] : (b === R.sel || R.sel < 0 ? 1 : (V.others != null ? V.others : 1)); const ph = V.ph ? V.ph[b] : V.travel ? -b * V.travel * 2 * Math.PI / NB : 0; amp = (V.amp != null ? V.amp : 1) * per * .09 * (S.rm ? 1 : Math.sin(t * 2 * Math.PI * 2.2 + ph)); }
      const stretch = b === 0 && R.stretch ? 1 + .06 * S.speedV * S.speedV : 1;
      for (let s = 0; s < NS; s++) for (let p = 0; p < NP; p++) {
        const k = s * NP + p, [sp, c, side] = this.blv[k], i = ((b * NS + s) * NP + p) * 3;
        const ch = lerp(.30, .22, sp), th = .022 * (1 - .5 * sp) * Math.sqrt(Math.max(0, 1 - 4 * c * c)) * side, beta = (40 + lerp(-17.5, 17.5, sp)) * DEG;
        let w = 0; if (amp) w = mode === '1T' ? c * ch * amp * 8 * Math.sin(Math.PI * sp / 2) : mode === '2F' ? amp * sp * sp * (1 - 1.38 * sp) * 2.6 : amp * sp * sp * (3 - sp) / 2;
        const r = (.58 + .67 * sp) * stretch, cx = c * ch, ax = cx * Math.cos(beta) - (th + w) * Math.sin(beta), tg = cx * Math.sin(beta) + (th + w) * Math.cos(beta);
        if (bp.gone) { P[i] = P[i + 1] = P[i + 2] = 0; continue; }
        P[i] = ax + bp.off[0]; P[i + 1] = r * ca - tg * sa + bp.off[1]; P[i + 2] = r * sa + tg * ca + bp.off[2];
      }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  },
  paintBlades() {
    const { NS, NP, NB } = this.bl, C3 = this.parts.blades.geometry.attributes.color.array, bs = R.bladeStress, lens = R.lens, V = R.vib;
    const base = [.27, .25, .22], sel = [1, .065, 0];
    for (let b = 0; b < NB; b++) for (let s = 0; s < NS; s++) { const sp = s / (NS - 1); let c = base; if (lens === 'stress' && bs && (b === R.sel || R.sel < 0)) c = col3(ramp(STRESS_RAMP, bs(sp))); else if (lens === 'vib' && V && sp < .3 && (V.per ? V.per[b] > .6 : b === R.sel)) c = col3(ramp(STRESS_RAMP, .55 + .4 * (1 - sp / .3))); else if (b === R.sel) c = sel; const dim = R.iso && b !== 0 ? .35 : 1; for (let p = 0; p < NP; p++) { const i = ((b * NS + s) * NP + p) * 3; C3[i] = c[0] * dim; C3[i + 1] = c[1] * dim; C3[i + 2] = c[2] * dim; } }
    this.parts.blades.geometry.attributes.color.needsUpdate = true;
  },
  paintDisc() {
    const P = this.parts, st = R.stress, lens = R.lens;
    const paint = (m, a, b) => { const g = m.geometry, p = g.attributes.position.array, c = g.attributes.color.array; for (let i = 0; i < p.length / 3; i++) { const r = Math.hypot(p[i * 3 + 1], p[i * 3 + 2]) || Math.abs(p[i * 3 + 1]); const x = clamp((r - a) / (b - a), 0, 1); const v = lens === 'stress' && st ? col3(ramp(STRESS_RAMP, st(x))) : lens === 'heat' ? col3(ramp(HEAT_RAMP, .3 + R.oilHot * .4)) : [.27, .25, .22]; c[i * 3] = v[0]; c[i * 3 + 1] = v[1]; c[i * 3 + 2] = v[2]; } g.attributes.color.needsUpdate = true; };
    [P.discFull, P.discCut].concat(P.discSec).forEach(m => paint(m, .18, .58)); paint(P.capY, .18, .58); paint(P.capZ, .18, .58);
    if (R.disc === 'flat') { this.flatGeo(); paint(P.discFlat, this.flatA, .58); } paint(P.discRing, .5, .58);
  },
  flatGeo() { const a = Math.max(.006, R.bore / Math.max(R.discB, .15) * .58), b = .58, k = a.toFixed(3); if (this.flatK === k) return; this.flatK = k; this.flatA = a; const g = this.lathe([[a, -.06], [b, -.06], [b, .06], [a, .06], [a, -.06]], 96); this.colAttr(g); this.parts.discFlat.geometry.dispose(); this.parts.discFlat.geometry = g; },
  gearBuild(gs) {
    const T = this.T, key = [gs.Zs, gs.Zp, gs.N, gs.mode].join(); if (key === this.gearKey) return; this.gearKey = key;
    const g = this.parts.gGear; while (g.children.length) g.remove(g.children[0]);
    const Zs = gs.Zs || 32, Zp = gs.Zp || 33, Zr = Zs + 2 * Zp, N = gs.N || 5, mod = .96 / Zr, rs = Zs * mod / 2, rp = Zp * mod / 2, rr = Zr * mod / 2;
    const tooth = (r, z, h) => { const pts = []; for (let i = 0; i < z * 2; i++) { const a = i / (z * 2) * Math.PI * 2, rr2 = r + (i % 2 ? -h : h) * mod; pts.push(new T.Vector2(Math.cos(a) * rr2, Math.sin(a) * rr2)); } return pts; };
    const ext = (shape) => { const geo = new T.ExtrudeGeometry(shape, { depth: .12, bevelEnabled: false, curveSegments: 4 }); geo.translate(0, 0, -.06); geo.rotateY(Math.PI / 2); return geo; };
    const sun = new T.Mesh(ext(new T.Shape(tooth(rs, Zs, .9))), this.mat(0xb8b2a6)); g.add(sun);
    const rsh = new T.Shape(); rsh.absarc(0, 0, rr + .06, 0, Math.PI * 2, false); rsh.holes.push(new T.Path(tooth(rr, Zr, .9).reverse()));
    const ring = new T.Mesh(ext(rsh), this.mat(0xa49a8a)); g.add(ring);
    const mk = new T.Mesh(new T.BoxGeometry(.13, .04, .04), this.basic(0xff4f00, {  })); mk.position.set(0, rr + .03, 0); ring.add(mk);
    const smk = new T.Mesh(new T.BoxGeometry(.13, .03, .03), this.basic(0x3f9cff, {  })); smk.position.set(0, rs * .6, 0); sun.add(smk);
    const carrier = new T.Group(); g.add(carrier); const pg = ext(new T.Shape(tooth(rp, Zp, .9))), pm = this.mat(0x8e8880); const planets = [];
    for (let i = 0; i < N; i++) { const p = new T.Mesh(pg, pm); const a = i / N * Math.PI * 2; p.position.set(0, Math.cos(a) * (rs + rp), Math.sin(a) * (rs + rp)); const d = new T.Mesh(new T.BoxGeometry(.13, .02, .02), this.basic(0xffb14a, {  })); d.position.y = rp * .6; p.add(d); carrier.add(p); planets.push(p); }
    const plate = new T.Mesh(new T.CylinderGeometry(rs + rp + .04, rs + rp + .04, .02, 40), this.mat(0x5c5f66, { transparent: true, opacity: .5 })); plate.rotation.z = Math.PI / 2; plate.position.x = .09; carrier.add(plate);
    g.traverse(m => m.userData.part = 'gear');
    Object.assign(g.userData, { sun, ring, carrier, planets, Zs, Zp, Zr, N, star: gs.mode !== 'planetary' });
  },
  apply() {
    const P = this.parts; if (!P.gShaft) return;
    this.unghost();
    P.gHP.visible = !!R.hp;
    const fr = ['discFront', 'ringCatch', 'blade', 'gear'].includes(R.pose) && S.view !== 'intro' || (S.view === 'intro' && R.pose === 'discFront'); P.gBrgF.visible = !fr || R.pose === 'gear'; this.pyl[0].visible = !fr;
    const cut = R.pose === 'discSection' || R.pose === 'bore';
    P.discFull.visible = R.disc === 'real' && !cut && !R.burst; P.discCut.visible = R.disc === 'real' && cut && !R.burst; P.capY.visible = P.capZ.visible = P.discCut.visible;
    P.discSec.forEach(m => m.visible = R.disc === 'real' && !!R.burst); P.discFlat.visible = R.disc === 'flat'; P.discRing.visible = R.disc === 'ring';
    this.bp.forEach((b, i) => { b.gone = cut && i >= 1 && i <= 5; });
    P.gRing.material.opacity = R.ringOp >= 1 ? 1 : R.ringOp; P.gRing.material.transparent = R.ringOp < 1; P.gRing.scale.set(1, 1 + (R.ringT - 1) * .03, 1 + (R.ringT - 1) * .03); P.gKev.visible = !!R.kev;
    P.gOil.visible = R.oil > 0; [this.feedMat, this.scavMat].forEach(m => { m.transparent = R.oil < 1; m.opacity = R.oil >= 1 ? 1 : .3; });
    const gs = R.gear; P.gGear.visible = !!(gs && gs.show) || S.view === 'home'; if (P.gGear.visible) { this.gearBuild(gs || { Zs: 32, Zp: 33, N: 5, mode: 'star' }); P.gGear.scale.setScalar(gs && !gs.small && R.pose === 'gear' ? 1 : .55); }
    P.heavy.visible = !!(R.whirl && R.whirl.heavy); P.gOrbit.visible = !!(R.whirl && R.whirl.orbit);
    const n = R.seal ? R.seal.fins : 5, fins = P.gSeal.userData.fins, m4 = new this.T.Matrix4(); fins.count = n; for (let i = 0; i < n; i++) { m4.makeTranslation(-.18 + (i + .5) * .36 / n, 0, 0); fins.setMatrixAt(i, m4); } fins.instanceMatrix.needsUpdate = true;
    const heat = R.lens === 'heat' && R.turbHeat ? R.turbHeat : 0; const hc = col3(ramp(HEAT_RAMP, .3 + heat * .7)); this.tmat.color.setRGB(heat ? hc[0] : .37, heat ? hc[1] : .32, heat ? hc[2] : .26); this.tmat.emissive.setRGB(heat * heat * .6, heat * heat * .25, heat * heat * .05);
    this.feedMat.color.set(R.lens === 'heat' ? ramp(HEAT_RAMP, .15 + R.oilHot * .4) : '#e0a030').convertSRGBToLinear(); this.scavMat.color.set(R.lens === 'heat' ? ramp(HEAT_RAMP, .3 + R.oilHot * .7) : '#e9dcb0').convertSRGBToLinear();
    { const on = R.lens === 'stress' || R.lens === 'heat'; [this.dmat, this.parts.blades.material, this.parts.capY.material].forEach(m => { m.metalness = on ? .15 : .62; m.roughness = on ? .6 : .42; m.envMapIntensity = on ? .3 : .75; }); }
    this.paintDisc(); this.paintBlades(); this.dirtyBlades = true;
    const key = R.pose + (LAY.cls === 'phone' ? 'p' : '') + LAY.W + 'x' + LAY.H + (S.sheet ? 's' : '') + (S.view) + (S.step === 4 ? 't' : '') + LAY.safe.x + ',' + LAY.safe.y + ',' + LAY.safe.w;
    this.ghostOn = S.view === 'lesson' && (R.pose === 'discSection' || R.pose === 'bore') && (S.concept === 's11' || (S.concept === 's1' && S.step === 2)) && !R.burst;
    if (this.ghostOn) this.ghost();
    if (key !== this.poseKey) { const samePose = this.poseKey && this.poseKey.split(/[ps]?\d/)[0] === R.pose; this.poseKey = key; this.to = this.params(R.pose, LAY.safe); this.from = this.cur || this.to; this.t0 = now(); if (!samePose) this.user = { az: 0, el: 0, z: 1 }; if (S.rm || !this.cur) this.from = this.to; this.dur = samePose ? 450 : 1100; }
  },
  /* close-up focus: everything but the section face fades to a 12% ghost */
  ghost() {
    const P = this.parts, keep = new Set([P.capY, P.capZ, P.fleet]), G = this.ghosted = new Map();
    P.capY.material = P.capZ.material = this.capFlat;
    this.scene.traverse(o => { if (!(o.isMesh || o.isLine) || keep.has(o) || o.userData.noGhost) return; const m = o.material; if (!m || G.has(m)) return; G.set(m, [m.transparent, m.opacity, m.depthWrite, m.envMapIntensity, m.color ? m.color.clone() : null]); m.transparent = true; m.opacity = Math.min(m.opacity, .12); m.depthWrite = false; if (m.envMapIntensity != null) m.envMapIntensity = .12; if (m.color) m.color.multiplyScalar(.55); m.needsUpdate = true; });
  },
  unghost() {
    const P = this.parts; if (P.capY && this.capLit) P.capY.material = P.capZ.material = this.capLit;
    if (!this.ghosted) return; this.ghosted.forEach((v, m) => { m.transparent = v[0]; m.opacity = v[1]; m.depthWrite = v[2]; if (v[3] != null) m.envMapIntensity = v[3]; if (v[4]) m.color.copy(v[4]); m.needsUpdate = true; }); this.ghosted = null;
  },
  /* crack on the section face, drawn in screen space (crisp 2 px) by drawLabels */
  overlay() {
    const P = this.parts; if (!this.ghostOn || !P.capY || !P.capY.visible || !P.gRotor.visible) return '';
    const T = this.T, cap = P.capY, ar = mm => .016 + .11 * Math.pow(clamp(mm, 0, 30) / 30, .4), v = new T.Vector3();
    const ol = []; for (const q of this.prof) { v.set(q[1], q[0], 0); cap.localToWorld(v); const s2 = this.project(v); if (!s2) return ''; ol.push(s2.x.toFixed(1) + ',' + s2.y.toFixed(1)); }
    const out = `<path d="M${ol.join(' L')}Z" style="fill:none;stroke:#f4f1ea;stroke-opacity:.55;stroke-width:1;stroke-linejoin:round"/>`;
    if (!R.crack) return out;
    const arc = (a, n) => { const out = []; for (let i = 0; i <= n; i++) { const th = Math.PI * i / n; v.set(Math.min(.165, a * 1.3) * Math.cos(th), .18 + a * Math.sin(th), 0); cap.localToWorld(v); const q = this.project(v); if (!q) return null; out.push(q.x.toFixed(1) + ',' + q.y.toFixed(1)); } return out; };
    const f = arc(ar(R.crack), 32); if (!f) return '';
    let h = out + `<path d="M${f.join(' L')} Z" style="fill:#0c0f14;fill-opacity:.55;stroke:none"/>`;
    (R.beach || []).forEach(b => { if (!(b > 0) || b >= R.crack - 1e-6) return; const q = arc(ar(b), 24); if (q) h += `<path d="M${q.join(' L')}" style="fill:none;stroke:#ffd7a8;stroke-opacity:.85;stroke-width:1"/>`; });
    return h + `<path d="M${f.join(' L')}" style="fill:none;stroke:#0c0f14;stroke-opacity:.7;stroke-width:4;stroke-linejoin:round;stroke-linecap:round"/><path d="M${f.join(' L')}" style="fill:none;stroke:#ff4f00;stroke-width:2;stroke-linejoin:round;stroke-linecap:round"/>`;
  },
  /* fleet grid (RIG.fleet): 10 x 10 discs in the rotor plane */
  fleetFrame(t, dt) {
    const P = this.parts, T = this.T, F = this.fl, on = !!FLEET.lives && FLEET.owner === fleetOwner();
    const HIDE = ['gRotor', 'gRing', 'gKev', 'gShaft', 'gHP', 'gTurb', 'gSeal', 'gBrgF', 'gBrgR', 'gOrbit', 'gGear', 'gOil'];
    if (on !== !!this.flOn) { this.flOn = on; P.fleet.visible = on; if (!on) { ['gRotor', 'gRing', 'gShaft', 'gTurb', 'gSeal', 'gBrgR', 'gBrgF'].forEach(k => P[k].visible = true); this.pyl.forEach(q => q.visible = true); this.apply(); return; } F.ver = -1; }
    if (!on) return;
    HIDE.forEach(k => { P[k].visible = false; }); this.pyl.forEach(q => q.visible = false);
    if (F.ver !== FLEET.ver) { F.ver = FLEET.ver; F.tint = FLEET.lives.map(v => col3(ramp(FLEET_RAMP, fleetK(v)))); F.busy = true; if (S.rm) F.k.forEach((_, i) => { F.k[i] = FLEET.lives[i] < FLEET.cut ? 1 : 0; }); }
    if (F.cut !== FLEET.cut) { F.cut = FLEET.cut; F.busy = true; }
    if (!F.busy) return;
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sv = new T.Vector3(), pv = new T.Vector3(), c = new T.Color(), sp = .27, rate = S.rm ? 1 : Math.min(1, dt * 7);
    let busy = false;
    for (let i = 0; i < 100; i++) {
      const tgt = FLEET.lives[i] < FLEET.cut ? 1 : 0; let k = F.k[i]; k += (tgt - k) * rate; if (Math.abs(tgt - k) < .002) k = tgt; else busy = true; F.k[i] = k;
      let ap = S.rm ? 1 : clamp((t - FLEET.t0 - i * 8) / 450, 0, 1); if (ap < 1) busy = true; ap = 1 - Math.pow(1 - ap, 3);
      const row = Math.floor(i / 10), col = i % 10, sc = Math.max(.001, ap * (1 - .38 * k));
      pv.set(-1 + .12 * k, (4.5 - row) * sp - .06 * k, (col - 4.5) * sp); e.set(0, 0, k * .55); q.setFromEuler(e); sv.set(sc, sc, sc); m4.compose(pv, q, sv); P.fleet.setMatrixAt(i, m4);
      const tn = F.tint[i], d = .82 * k; c.setRGB(tn[0] * (1 - d) + .012 * d, tn[1] * (1 - d) + .014 * d, tn[2] * (1 - d) + .018 * d); P.fleet.setColorAt(i, c);
    }
    P.fleet.instanceMatrix.needsUpdate = true; if (P.fleet.instanceColor) P.fleet.instanceColor.needsUpdate = true; F.busy = busy;
  },
  params(pose, safe) { safe = insetSafe(safe); const p = POSE3[pose] || POSE3.overview, ph = LAY.cls === 'phone' && p.p ? Object.assign({}, p, p.p) : p, H = LAY.H; const dist = Math.max(ph.h * H / (2 * safe.h * TAN15), ph.w * H / (2 * safe.w * TAN15)); return { t: ph.t.slice(), az: ph.az, el: ph.el, dist, cx: safe.x + safe.w / 2, cy: safe.y + safe.h / 2 }; },
  setCam(cam, c) { const d = dir3(c.az, c.el); cam.position.set(c.t[0] + d[0] * c.dist, c.t[1] + d[1] * c.dist, c.t[2] + d[2] * c.dist); cam.up.set(0, 1, 0); cam.lookAt(c.t[0], c.t[1], c.t[2]); cam.aspect = LAY.W / LAY.H; cam.setViewOffset(LAY.W, LAY.H, LAY.W / 2 - c.cx, LAY.H / 2 - c.cy, LAY.W, LAY.H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); },
  frame(t, dt) {
    const P = this.parts, T = this.T; if (!P.gShaft) return;
    if (this.to) { const k = S.rm ? 1 : easeIO(clamp((t - this.t0) / this.dur, 0, 1)), a = this.from, b = this.to; this.cur = { t: a.t.map((v, i) => lerp(v, b.t[i], k)), az: lerp(a.az, b.az, k), el: lerp(a.el, b.el, k), dist: lerp(a.dist, b.dist, k), cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k) }; }
    const c = Object.assign({}, this.cur); c.az += this.user.az; c.el = clamp(c.el + this.user.el, -30, 70); c.dist *= this.user.z; this.setCam(this.cam, c);
    const ts = t / 1000;
    // explode
    const ex = this.exK = lerp(this.exK || 0, S.explode ? 1 : 0, S.rm ? 1 : Math.min(1, dt * 4));
    P.gGear.position.x = -2.75 - .9 * ex - (R.gearOpen ? .0 : 0); P.gBrgF.position.x = -1.9 - .45 * ex; P.gRing.position.x = -1 + .0 * ex; P.gRing.position.y = .0; P.gKev.position.x = -1; P.gSeal.position.x = .55 + .4 * ex; P.gTurb.position.x = 1.25 + .75 * ex; P.gBrgR.position.x = 2.0 + 1.1 * ex;
    if (ex > .01) { P.gRing.position.y = 1.2 * ex; P.gKev.position.y = 1.2 * ex; }
    // spin and gears
    let rotA = R.strobe || R.hold ? 0 : SPIN.a;
    const gd = P.gGear.userData; if (gd.sun && P.gGear.visible) { const ws = SPIN.a, wc = gd.star ? 0 : ws * gd.Zs / (gd.Zs + gd.Zr), wr = gd.star ? -ws * gd.Zs / gd.Zr : 0, wp = -(ws - wc) * gd.Zs / gd.Zp; gd.sun.rotation.x = ws; gd.ring.rotation.x = wr; gd.carrier.rotation.x = wc; gd.planets.forEach(p => p.rotation.x = wp); gd.ring.position.x = R.gearOpen ? -.28 : 0; if (R.gear && !R.gear.small && R.pose === 'gear' && !R.strobe) rotA = gd.star ? wr : wc; }
    // whirl
    const W = R.whirl, shp = x => { const xi = (x + 1.9) / 3.9; return !W ? 0 : W.shape === 'bounce' ? 1 : W.shape === 'rock' ? 2 * xi - 1 : Math.sin(Math.PI * clamp(xi, 0, 1)); };
    const psi = (R.strobe ? 0 : SPIN.a) - (W ? W.lag * DEG : 0), A = W ? W.A : 0, wy = Math.cos(psi), wz = Math.sin(psi);
    const sg = P.gShaft.geometry, sp = sg.attributes.position.array, sb = P.gShaft.userData.base;
    if (W || this.wasW) { for (let i = 0; i < sp.length; i += 3) { const d = A * shp(sb[i]); sp[i + 1] = sb[i + 1] + d * wy; sp[i + 2] = sb[i + 2] + d * wz; } sg.attributes.position.needsUpdate = true; this.wasW = !!W; }
    const hs = R.heatShaft ? .03 : 0, th = R.thrust ? .025 * Math.sin(t / 110) : 0;
    P.gShaft.position.x = hs * .5 + th;
    const dA = A * shp(-1); P.gRotor.position.set(-1 + th + hs * .2, dA * wy, dA * wz); P.gRotor.rotation.x = rotA;
    P.gTurb.position.y = A * shp(1.25) * wy; P.gTurb.position.z = A * shp(1.25) * wz; P.gTurb.rotation.x = R.strobe || R.hold ? 0 : SPIN.a * 1.2;
    P.gSeal.position.y = A * shp(.55) * wy; P.gSeal.position.z = A * shp(.55) * wz; P.gBrgR.position.x += hs;
    if (W && W.orbit) { P.gOrbit.scale.setScalar(Math.max(.001, dA)); P.gOrbit.position.set(-1.2, 0, 0); }
    // bearings: balls orbit at cage speed
    [P.gBrgF, P.gBrgR].forEach((g, j) => { const b = g.userData.balls, n = g.userData.n, m4 = new T.Matrix4(), cage = (R.strobe ? 0 : SPIN.a) * .42; for (let i = 0; i < n; i++) { const a = cage + i / n * Math.PI * 2; m4.makeTranslation(0, Math.cos(a) * .15, Math.sin(a) * .15); b.setMatrixAt(i, m4); } b.instanceMatrix.needsUpdate = true; const f = g.userData.film; f.material.opacity = this.ghostOn ? .06 : R.damper || R.film ? .25 + .3 * (R.film || .5) * (S.rm ? 1 : .6 + .4 * Math.sin(t / 140)) : .12; const wa = j ? A * shp(2.0) : A * shp(-1.9); g.children[0].position.set(0, wa * wy, wa * wz); });
    // stand shake
    const shk = (R.shake || 0) * (S.rm ? 0 : 1); P.gStand.position.x = shk * .012 * Math.sin(t / 21); P.gStand.position.z = shk * .008 * Math.cos(t / 17);
    // turbine creep
    const cr = clamp(R.creep || 0, 0, 1), ck = cr.toFixed(3); if (this.crK !== ck) { this.crK = ck; const g = P.turbBl.geometry, p = g.attributes.position.array, b = P.turbBl.userData.base; for (let i = 0; i < p.length; i += 3) { const r = Math.hypot(b[i + 1], b[i + 2]), f = r > .55 ? (.55 + (r - .55) * (1 + cr * .45)) / r : 1; p[i] = b[i]; p[i + 1] = b[i + 1] * f; p[i + 2] = b[i + 2] * f; } g.attributes.position.needsUpdate = true; g.computeBoundingSphere(); P.shroud.scale.set(1, 1 + cr * .1, 1 + cr * .1); }
    P.casing.visible = R.pose === 'turbine' || !!R.tip;
    // blades: burst, blade-off, vibration
    let burst = 0; if (R.burst) burst = S.rm ? .14 : clamp((t - R.burst) / 2500, 0, 1);
    const off = R.off; let offK = -1; if (off) offK = off.frame != null ? [.15, .55, 1][off.frame] : clamp((t - off.t0) / 2500, 0, 1);
    if (burst || this.wasBurst) { this.wasBurst = !!burst; P.discSec.forEach((m, q) => { const a = q * Math.PI * 2 / 3 + Math.PI / 2, tg = a + Math.PI / 2, d = burst * 2.2; m.position.set(0, Math.cos(a) * d * .3 + Math.cos(tg) * d, Math.sin(a) * d * .3 + Math.sin(tg) * d); m.visible = R.disc === 'real' && !!burst && burst < .98; }); this.bp.forEach((b, i) => { const q = Math.floor(((i + 1) % 24) / 8), a = q * Math.PI * 2 / 3 + Math.PI / 2 + Math.PI / 3, tg = a + Math.PI / 2, d = burst * 2.2; b.off = [0, Math.cos(a - Math.PI / 3) * d * .3 + Math.cos(tg - Math.PI / 3) * d, Math.sin(a - Math.PI / 3) * d * .3 + Math.sin(tg - Math.PI / 3) * d]; if (burst >= .98) b.gone = true; }); this.dirtyBlades = true; }
    if (off && offK >= 0) { const reach = Math.sqrt(1.3 * 1.3 - 1), d = offK * (off.contained ? reach : 2.4); this.bp[0].off = [0, 0, d]; this.bp[0].gone = false; this.dirtyBlades = true; P.gRing.material.emissive && P.gRing.material.emissive.setRGB(offK > .6 ? (off.contained ? .4 : .9) : 0, offK > .6 ? .15 : 0, 0); this.wasOff = 1; } else if (this.wasOff) { this.wasOff = 0; this.bp[0].off = [0, 0, 0]; P.gRing.material.emissive.setRGB(0, 0, 0); this.dirtyBlades = true; }
    if (R.vib || this.dirtyBlades) { this.poseBlades(ts); this.dirtyBlades = false; }
    // oil particles
    if (P.gOil.visible) { const dots = P.oilDots, m4 = new T.Matrix4(), np = this.oilPaths.length; for (let i = 0; i < 60; i++) { const pth = this.oilPaths[i % np], u = ((i / 60 * 3 + ts * .25 * (R.oilFlow || 1) * (S.rm ? 0 : 1)) % 1), seg = u * 2, k = Math.min(1, Math.floor(seg)), f = seg - k, a = pth[k], b = pth[k + 1]; m4.makeTranslation(lerp(a.x, b.x, f), lerp(a.y, b.y, f), lerp(a.z, b.z, f)); dots.setMatrixAt(i, m4); } dots.instanceMatrix.needsUpdate = true; const ch = P.chips; ch.count = R.chips != null ? 10 : 0; if (R.chips != null) { const pth = this.oilPaths[3 + [0, 2, 1][R.chips]]; for (let i = 0; i < 10; i++) { const u = (i / 10 + ts * .2) % 1, a = pth[0], b = pth[1]; m4.makeTranslation(lerp(a.x, b.x, u), lerp(a.y, b.y, u), a.z); ch.setMatrixAt(i, m4); } ch.instanceMatrix.needsUpdate = true; } }
    this.fleetFrame(t, dt);
    // render + tier watchdog
    const t1 = now();
    if (PROOF) this.proof(); else if (this.composer) { this.fin.uniforms.uF.value = APP.frame % 1000; this.composer.render(); } else this.r.render(this.scene, this.cam);
    this.watch(now() - t1, dt);
  },
  watch(ms, dt) { if (SW.tier) return; if (dt > .045) this.slow++; else this.slow = Math.max(0, this.slow - 1); if (this.slow > 40) { this.slow = 0; if (this.tier === 'high') { this.tier = 'med'; this.resize(); this.setupComposer(); } else if (this.tier === 'med') { this.tier = 'low'; this.composer = null; this.r.toneMapping = this.T.ACESFilmicToneMapping; this.resize(); } } },
  anchor(name) {
    const T = this.T, P = this.parts; let a = ANCH3[name];
    if (/^bladeTip(\d+)$/.test(name) && !a) { const i = +name.slice(8), an = i / 24 * Math.PI * 2; a = [-1, 1.2 * Math.cos(an), 1.2 * Math.sin(an)]; }
    if (!a) return null; const v = new T.Vector3(a[0], a[1], a[2]);
    if (name === 'heavy' && P.heavy.visible) { P.heavy.getWorldPosition(v); return v; }
    if (/^blade/.test(name)) { const q = P.gRotor.rotation.x, c = Math.cos(q), n = Math.sin(q), y = v.y, z = v.z; v.y = y * c - z * n; v.z = y * n + z * c; }
    if (/^(blade|rim|web|bore|disc|heavy)/.test(name)) { v.y += P.gRotor.position.y; v.z += P.gRotor.position.z; }
    if (name === 'ring' && S.explode) v.y += 1.2 * (this.exK || 0);
    return v;
  },
  project(v, cam) { const p = v.clone().project(cam || this.cam); if (p.z > 1) return null; return { x: (p.x + 1) / 2 * LAY.W, y: (1 - p.y) / 2 * LAY.H }; },
  screenOf(name) { const v = this.anchor(name); return v ? this.project(v) : null; },
  focusBox(pose) { const T = this.T, cam = this.cam.clone(), c = this.params(pose, LAY.safe), p = POSE3[pose] || POSE3.overview, ph = LAY.cls === 'phone' && p.p ? Object.assign({}, p, p.p) : p; this.setCam(cam, c); const rt = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), t = new T.Vector3(c.t[0], c.t[1], c.t[2]); const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.project(t.clone().addScaledVector(rt, a * ph.w / 2).addScaledVector(up, b * ph.h / 2), cam)).filter(Boolean); return q.length ? { x0: Math.min(q[0].x, q[1].x, q[2].x, q[3].x), x1: Math.max(q[0].x, q[1].x, q[2].x, q[3].x), y0: Math.min(q[0].y, q[1].y, q[2].y, q[3].y), y1: Math.max(q[0].y, q[1].y, q[2].y, q[3].y) } : null; },
  keyPos(pose) { const cam = this.cam.clone(); this.setCam(cam, this.params(pose, LAY.safe)); const a = ANCH3[KEYPART[pose]]; return a ? this.project(new this.T.Vector3(...a), cam) : null; },
  budget() { let tris = 0, draws = 0; this.scene.traverseVisible(o => { if (!o.isMesh) return; const g = o.geometry, n = o.isInstancedMesh ? o.count : 1; tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * n; draws++; }); const lim = { high: 380e3, med: 240e3, low: 130e3 }[this.tier]; return { tris: Math.round(tris), draws, tier: this.tier, ok: tris <= lim && draws <= 70 }; },
  bind() {
    const cv = $('#gl'), T = this.T, ray = new T.Raycaster(), mv = new T.Vector2(); let drag = null, pinch = null; const pts = new Map();
    const pick = (e) => { const r = cv.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mv, this.cam); const hits = ray.intersectObjects(this.scene.children, true).filter(h => h.object.visible && h.object.userData.part && h.object.userData.part !== 'stand'); return hits.length ? hits[0].object.userData.part : null; };
    cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: this.user.z }; drag = null; } else drag = { x: e.clientX, y: e.clientY, az: this.user.az, el: this.user.el, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
    cv.addEventListener('pointermove', e => { if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]); if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; this.user.z = clamp(pinch.z * pinch.d / Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1])), .6, 2.5); return; } if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; this.user.az = drag.az - dx * .3; this.user.el = drag.el + dy * .2; } else if (e.pointerType === 'mouse') { const p = pick(e); hoverPart(p, e.clientX, e.clientY); cv.style.cursor = p && PICK[p] && (S.view === 'home' || S.step === 2) ? 'pointer' : 'grab'; } });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (drag && !drag.moved) { const p = pick(e); if (p) pickPart(p, e.shiftKey); } drag = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => hoverPart(null));
    cv.addEventListener('wheel', e => { e.preventDefault(); this.user.z = clamp(this.user.z * (1 + Math.sign(e.deltaY) * .08), .6, 2.5); }, { passive: false });
    cv.addEventListener('dblclick', () => { this.user = { az: 0, el: 0, z: 1 }; });
    cv.addEventListener('keydown', e => { if (e.key === 'Enter' && S.view === 'home') { const order = ['blades', 'ring', 'shaft', 'brgF', 'seal', 'oil', 'gear', 'turb']; this.kp = ((this.kp == null ? -1 : this.kp) + 1) % order.length; pickPart(order[this.kp]); } });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fallback2D('context lost'); });
  },
  proof() {
    // Canvas-2D proof renderer: flat-shaded painter's algorithm over visible meshes
    let pc = $('#proofC'); if (!pc) { pc = D_.createElement('canvas'); pc.id = 'proofC'; pc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; $('#stage').insertBefore(pc, $('#lbl')); }
    const W = LAY.W, H = LAY.H; pc.width = W; pc.height = H; const ctx = pc.getContext('2d'); ctx.fillStyle = '#0c0f14'; ctx.fillRect(0, 0, W, H);
    const T = this.T, tris = [], v = [new T.Vector3(), new T.Vector3(), new T.Vector3()], L = new T.Vector3(-.4, .7, .6).normalize(), n = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3();
    this.scene.updateMatrixWorld(true);
    this.scene.traverseVisible(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.position) return; const g = o.geometry, p = g.attributes.position, ix = g.index ? g.index.array : null, cnt = ix ? ix.length : p.count, mat = o.material, c = g.attributes.color, base = mat.color ? [mat.color.r, mat.color.g, mat.color.b] : [.5, .5, .5], op = mat.transparent ? mat.opacity : 1; if (op < .05) return; const step = cnt > 60000 ? 6 : 3;
      for (let i = 0; i + 2 < cnt; i += step) { const id = [0, 1, 2].map(k => ix ? ix[i + k] : i + k); id.forEach((q, k) => v[k].fromBufferAttribute(p, q).applyMatrix4(o.matrixWorld)); e1.subVectors(v[1], v[0]); e2.subVectors(v[2], v[0]); n.crossVectors(e1, e2).normalize(); const sh = .35 + .65 * Math.abs(n.dot(L)); const col = c ? [c.getX(id[0]) * base[0], c.getY(id[0]) * base[1], c.getZ(id[0]) * base[2]] : base; const s = v.map(q => q.clone().project(this.cam)); if (s.some(q => q.z > 1 || q.z < -1)) continue; tris.push([s[0].z + s[1].z + s[2].z, s.map(q => [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]), `rgba(${Math.round(col[0] * sh * 255)},${Math.round(col[1] * sh * 255)},${Math.round(col[2] * sh * 255)},${op})`]); } });
    tris.sort((a, b) => b[0] - a[0]); tris.forEach(([, q, f]) => { ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.lineTo(q[2][0], q[2][1]); ctx.closePath(); ctx.fill(); });
  },
  dispose() { try { this.r && this.r.dispose(); } catch (e) {} }
};
RIG3.api = { kind: '3d', fleet: rigFleet, overlay: () => RIG3.overlay(), layout() { if (!RIG3.r) return; RIG3.resize(); RIG3.apply(); }, screenOf: n => RIG3.screenOf(n), apply: () => RIG3.apply(), frame: (t, dt) => RIG3.frame(t, dt), symHL() {}, celebrate() {}, keyPos: p => RIG3.keyPos(p), focusBox: p => RIG3.focusBox(p), budget: () => RIG3.budget() };
