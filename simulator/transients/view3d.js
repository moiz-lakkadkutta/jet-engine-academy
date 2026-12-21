/* ============================================================================
   Jet Engine Academy · Transients & failures lab · 3D test cell
   A cut-away engine on a test stand that is driven by the live simulation:
   spools turn at N1 and N2, the combustor glows with heat release, the jet
   plume grows with thrust and colours with temperature, surges spit flame out
   of the inlet, damage shakes the engine, the fighter's nozzle petals open with
   the afterburner. Needs three.js r147 (global THREE + OrbitControls).
   ============================================================================ */
(function (root) {
  'use strict';
  const JT = root.JT = root.JT || {};
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

  function create(canvas, opts) {
    const THREE = root.THREE;
    if (!THREE) return null;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch (e) { return null; }
    renderer.setPixelRatio(Math.min(2, root.devicePixelRatio || 1));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 200);
    camera.position.set(-5.7, 2.9, 8.7);
    let controls = null;
    if (THREE.OrbitControls) {
      controls = new THREE.OrbitControls(camera, canvas);
      controls.enableDamping = true; controls.dampingFactor = 0.08;
      controls.minDistance = 3; controls.maxDistance = 22; controls.maxPolarAngle = Math.PI * 0.52;
      controls.target.set(0.4, 0.1, 0);
    }
    if (THREE.RoomEnvironment) {
      const pm = new THREE.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
    }
    scene.add(new THREE.HemisphereLight(0xbfd4ff, 0x1a1410, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-4, 6, 5); scene.add(key);
    const rim = new THREE.DirectionalLight(0x6fa8ff, 0.6); rim.position.set(6, 2, -5); scene.add(rim);

    // floor + stand
    const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshLambertMaterial({ color: 0x06070a }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -1.55; scene.add(floor);
    const grid = new THREE.GridHelper(28, 56, 0x2a313b, 0x1d2229); grid.position.y = -1.549; scene.add(grid);

    const world = new THREE.Group(); scene.add(world);
    let eng = null, engineId = null, offX = 0;

    const M = {
      metal: new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.85, roughness: 0.32 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x41464e, metalness: 0.7, roughness: 0.45 }),
      cowl: new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.3, roughness: 0.4, side: THREE.DoubleSide, envMapIntensity: 0.55 }),
      cowlIn: new THREE.MeshStandardMaterial({ color: 0x2b3038, metalness: 0.4, roughness: 0.6, side: THREE.DoubleSide }),
      fan: new THREE.MeshStandardMaterial({ color: 0xb8bec6, metalness: 0.9, roughness: 0.25, side: THREE.DoubleSide }),
      lp: new THREE.MeshStandardMaterial({ color: 0x8fb6ff, metalness: 0.6, roughness: 0.35 }),
      hp: new THREE.MeshStandardMaterial({ color: 0xffb35c, metalness: 0.6, roughness: 0.35 }),
      stand: new THREE.MeshStandardMaterial({ color: 0x2c323a, metalness: 0.5, roughness: 0.6, envMapIntensity: 0.4 }),
      cut: new THREE.MeshStandardMaterial({ color: 0xff4f00, metalness: 0.1, roughness: 0.6, side: THREE.DoubleSide })
    };

    function lathe(profile, mat, phiStart, phiLen, seg) {
      const pts = profile.map(([x, r]) => new THREE.Vector2(r, x));
      const g = new THREE.LatheGeometry(pts, seg || 72, phiStart || 0, phiLen || Math.PI * 2);
      g.rotateZ(-Math.PI / 2); // lathe axis y -> engine axis x
      return new THREE.Mesh(g, mat);
    }
    function bladeRing(n, rIn, rOut, chord, x, mat, twist, thick) {
      const g = new THREE.Group();
      const geo = new THREE.BoxGeometry(chord, rOut - rIn, thick || 0.012);
      geo.translate(0, (rIn + rOut) / 2, 0);
      for (let i = 0; i < n; i++) {
        const b = new THREE.Mesh(geo, mat);
        b.rotation.x = i / n * Math.PI * 2;
        b.rotation.y = twist || 0.5;
        g.add(b);
      }
      g.position.x = x;
      return g;
    }

    /* ---------------------------------------------------------------- build */
    function build(id) {
      if (eng) { world.remove(eng.root); }
      engineId = id;
      const fighter = id === 'fighter';
      const R = new THREE.Group();
      const lp = new THREE.Group(), hp = new THREE.Group();
      const cutStart = Math.PI * 0.08, cutLen = Math.PI * 1.5;    // leave a 90 degree wedge open towards the camera (upper front)
      let fanBlades = null, plume, plumeMat, combGlow, combLight, inletFlash, petals = [], abGlow = null, hptGlow;
      if (!fighter) {
        // nacelle
        const nac = lathe([[-1.55, 1.02], [-1.5, 1.1], [-1.2, 1.16], [-0.2, 1.17], [0.7, 1.12], [1.05, 1.03]], M.cowl, cutStart, cutLen);
        const nacIn = lathe([[-1.55, 1.0], [-1.25, 0.98], [-0.9, 0.98], [0.2, 0.97], [1.05, 0.98]], M.cowlIn, cutStart, cutLen);
        R.add(nac, nacIn);
        // core cowl and plug
        const core = lathe([[-0.55, 0.46], [0.1, 0.52], [0.9, 0.55], [1.6, 0.47], [2.25, 0.36]], M.cowl, cutStart, cutLen);
        R.add(core);
        const plug = lathe([[2.0, 0.24], [2.4, 0.2], [2.85, 0.02]], M.dark);
        R.add(plug);
        // fan
        const spinner = lathe([[-1.38, 0.0], [-1.25, 0.14], [-1.05, 0.25], [-0.95, 0.27]], M.metal);
        lp.add(spinner);
        fanBlades = bladeRing(24, 0.26, 0.96, 0.32, -0.95, M.fan, 0.75, 0.018);
        lp.add(fanBlades);
        // booster (LP)
        for (let i = 0; i < 3; i++) lp.add(bladeRing(36, 0.36, 0.47, 0.07, -0.55 + i * 0.13, M.lp, 0.5));
        // HPC (HP)
        for (let i = 0; i < 9; i++) { const rr = 0.44 - i * 0.017; hp.add(bladeRing(40, rr - 0.13 + i * 0.006, rr, 0.05, 0.0 + i * 0.075, M.hp, 0.45, 0.01)); }
        // combustor
        combGlow = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.07, 16, 72), new THREE.MeshStandardMaterial({ color: 0x331100, emissive: 0xff5a10, emissiveIntensity: 0, roughness: 0.5 }));
        combGlow.rotation.y = Math.PI / 2; combGlow.position.x = 0.85; R.add(combGlow);
        // HPT (HP) + LPT (LP)
        hptGlow = new THREE.MeshStandardMaterial({ color: 0x8a6a50, metalness: 0.7, roughness: 0.4, emissive: 0xff3300, emissiveIntensity: 0 });
        for (let i = 0; i < 2; i++) hp.add(bladeRing(46, 0.24, 0.37, 0.05, 1.08 + i * 0.09, hptGlow, -0.5));
        for (let i = 0; i < 4; i++) lp.add(bladeRing(56, 0.24, 0.42 + i * 0.02, 0.05, 1.35 + i * 0.12, M.lp, -0.45));
        // shafts
        const shL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 24), M.lp); shL.rotation.z = Math.PI / 2; shL.position.x = 0.3; lp.add(shL);
        const shH = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.3, 24), M.hp); shH.rotation.z = Math.PI / 2; shH.position.x = 0.55; hp.add(shH);
        // pylon/stand
        const py = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.16), M.stand); py.position.set(0.0, 1.55, 0); R.add(py);
        const beam = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.4), M.stand); beam.position.set(0.2, 2.05, 0); R.add(beam);
        [-1.1, 1.5].forEach(x => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.6, 0.14), M.stand); leg.position.set(x, 0.25, 0); R.add(leg); });
        // plume
        plumeMat = plumeMaterial(THREE);
        plume = new THREE.Mesh(new THREE.ConeGeometry(0.42, 4, 48, 24, true), plumeMat);
        plume.rotation.z = Math.PI / 2; plume.position.x = 2.3 + 2; R.add(plume);
        const bypassMat = plumeMaterial(THREE); bypassMat.uniforms.uCold.value = 1;
        const bypass = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.75, 3.2, 48, 16, true), bypassMat);
        bypass.rotation.z = Math.PI / 2; bypass.position.x = 1.05 + 1.6; R.add(bypass);
        eng = { bypass, bypassMat };
      } else {
        // fighter: long slim case, AB duct, petals
        const caseM = lathe([[-1.6, 0.52], [-1.3, 0.55], [0.2, 0.56], [1.0, 0.53], [2.6, 0.5], [3.0, 0.47]], M.cowl, cutStart, cutLen);
        const caseIn = lathe([[-1.6, 0.5], [2.95, 0.46]], M.cowlIn, cutStart, cutLen);
        R.add(caseM, caseIn);
        const spinner = lathe([[-1.55, 0.0], [-1.35, 0.12], [-1.2, 0.16]], M.metal);
        lp.add(spinner);
        for (let i = 0; i < 3; i++) lp.add(bladeRing(24 + i * 6, 0.16, 0.5 - i * 0.03, 0.12, -1.2 + i * 0.2, M.fan, 0.7, 0.014));
        fanBlades = lp.children[1];
        for (let i = 0; i < 7; i++) hp.add(bladeRing(40, 0.18 + i * 0.008, 0.36 - i * 0.01, 0.05, -0.45 + i * 0.08, M.hp, 0.45, 0.01));
        combGlow = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.06, 16, 72), new THREE.MeshStandardMaterial({ color: 0x331100, emissive: 0xff5a10, emissiveIntensity: 0 }));
        combGlow.rotation.y = Math.PI / 2; combGlow.position.x = 0.35; R.add(combGlow);
        hptGlow = new THREE.MeshStandardMaterial({ color: 0x8a6a50, metalness: 0.7, roughness: 0.4, emissive: 0xff3300, emissiveIntensity: 0 });
        hp.add(bladeRing(46, 0.2, 0.33, 0.05, 0.62, hptGlow, -0.5));
        for (let i = 0; i < 2; i++) lp.add(bladeRing(52, 0.2, 0.36, 0.05, 0.8 + i * 0.11, M.lp, -0.45));
        const shL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 20), M.lp); shL.rotation.z = Math.PI / 2; shL.position.x = -0.15; lp.add(shL);
        // flameholder rings
        [0.3, 0.2].forEach(r => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 64), M.dark); t.rotation.y = Math.PI / 2; t.position.x = 1.45; R.add(t); });
        abGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.4, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
        abGlow.rotation.z = Math.PI / 2; abGlow.position.x = 2.2; R.add(abGlow);
        // petals
        for (let i = 0; i < 16; i++) {
          const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.16), M.dark);
          const pivot = new THREE.Group(); pivot.rotation.x = i / 16 * Math.PI * 2; pivot.position.x = 3.0;
          p.position.set(0.2, 0.45, 0); pivot.add(p); R.add(pivot); petals.push(p);
        }
        // stand
        [-0.6, 1.8].forEach(x => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.5), M.stand); leg.position.set(x, -0.95, 0); R.add(leg); });
        plumeMat = plumeMaterial(THREE);
        plume = new THREE.Mesh(new THREE.ConeGeometry(0.4, 4, 48, 24, true), plumeMat);
        plume.rotation.z = Math.PI / 2; plume.position.x = 3.2 + 2; R.add(plume);
        eng = {};
      }
      // inlet flash for surges
      inletFlash = new THREE.Mesh(new THREE.SphereGeometry(fighter ? 0.55 : 1.0, 32, 16), new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      inletFlash.scale.set(0.35, 1, 1); inletFlash.position.x = fighter ? -1.75 : -1.75; R.add(inletFlash);
      combLight = new THREE.PointLight(0xff6a20, 0, 3); combLight.position.set(fighter ? 0.35 : 0.85, 0, 0); R.add(combLight);
      // flow particles
      const N = 700, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seed = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { seed[i * 3] = Math.random(); seed[i * 3 + 1] = Math.random() * Math.PI * 2; seed[i * 3 + 2] = Math.random(); }
      const pg = new THREE.BufferGeometry();
      pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
      R.add(pts);
      R.add(lp, hp);
      R.position.x = fighter ? -0.7 : 0;
      world.add(R);
      Object.assign(eng, { root: R, lp, hp, fighter, plume, plumeMat, combGlow, combLight, inletFlash, petals, abGlow, hptGlow, fanBlades, pts, pos, col, seed, N, flash: 0, missing: false });
      if (controls) controls.target.set((fighter ? 0.6 : 0.4) + offX, 0.1, 0);
    }

    function plumeMaterial(THREE) {
      return new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 }, uHot: { value: 0.5 }, uAmp: { value: 0.5 }, uAB: { value: 0 }, uCold: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: [
          'uniform float uTime,uHot,uAmp,uAB,uCold; varying vec2 vUv;',
          'void main(){',
          ' float along = 1.0 - vUv.y;',                       // 0 at nozzle, 1 at tip
          ' float edge = sin(vUv.x*3.14159*2.0*6.0 + uTime*20.0)*0.04;',
          ' float fade = pow(1.0-along, 1.6) * uAmp;',
          ' float diamonds = uAB * (0.55 + 0.45*cos(along*42.0));',
          ' vec3 cold = vec3(0.35,0.6,1.0);',
          ' vec3 hot = mix(vec3(1.0,0.45,0.1), vec3(1.0,0.85,0.55), uHot);',
          ' vec3 ab = vec3(1.0,0.55,0.25)*0.8 + vec3(0.3,0.45,1.0)*diamonds;',
          ' vec3 c = mix(mix(hot, cold, uCold), ab, uAB);',
          ' float a = fade * (0.25 + edge) * (uCold > 0.5 ? 0.35 : 1.0) + diamonds*0.25*(1.0-along);',
          ' gl_FragColor = vec4(c * a, a);',
          '}'].join('\n')
      });
    }

    /* ---------------------------------------------------------------- update */
    let a1 = 0, a2 = 0, aL = 0, time = 0, lastShake = new THREE.Vector3();
    function update(st, dt, reduced) {
      if (!eng) return;
      // reduced motion (DESIGN.md): nothing moves by itself, so spools, particles and plume shimmer hold still
      if (!reduced) time += dt;
      const n1 = (st.N1 || 0) / 100, n2 = (st.N2 || 0) / 100;
      const visRate = reduced ? 0 : 1;
      // Real spools turn 50-240 rev/s: show them slowed so the eye can follow (keeps the ratio N2/N1)
      a1 += dt * n1 * 9 * visRate; a2 += dt * n2 * 22 * visRate;
      eng.lp.rotation.x = a1; eng.hp.rotation.x = a2;
      const heat = clamp(((st.T4 || 300) - 600) / 1100, 0, 1);
      eng.combGlow.material.emissiveIntensity = st.lit ? 0.6 + 3.2 * heat : 0;
      eng.combLight.intensity = st.lit ? 0.5 + 3 * heat : 0;
      eng.hptGlow.emissiveIntensity = clamp(((st.EGT || 0) - 450) / 600, 0, 0.9);
      // plume
      const thrust = clamp((st.Fn || 0) / (eng.fighter ? 120 : 120), 0, 1.4);
      const L = 0.4 + 3.6 * Math.sqrt(thrust);
      eng.plume.scale.set(1, L / 4, 1); eng.plume.position.x = (eng.fighter ? 3.2 : 2.3) + L / 2;
      eng.plumeMat.uniforms.uTime.value = time;
      eng.plumeMat.uniforms.uAmp.value = st.lit ? 0.35 + 0.65 * Math.min(1, thrust) : 0.05 * thrust;
      eng.plumeMat.uniforms.uHot.value = clamp(((st.EGT || 0) - 300) / 700, 0, 1);
      eng.plumeMat.uniforms.uAB.value = st.abLit ? 1 : 0;
      if (eng.bypassMat) { eng.bypassMat.uniforms.uTime.value = time; eng.bypassMat.uniforms.uAmp.value = 0.6 * n1 * n1; }
      if (eng.abGlow) eng.abGlow.material.opacity = st.abLit ? 0.55 : 0;
      // nozzle petals follow A8 (relative)
      if (eng.petals.length) {
        const open = clamp(((st.A8rel || 1) - 1) * 1.6, -0.5, 0.9);
        for (const p of eng.petals) { p.rotation.z = -0.18 + open * 0.35; p.position.y = 0.43 + open * 0.06; }
      }
      // surge flash at the inlet
      if (st.surgeKick) eng.flash = 1;
      eng.flash = Math.max(0, eng.flash - dt * 2.2);
      eng.inletFlash.material.opacity = eng.flash * 0.9;
      eng.inletFlash.scale.set(0.35 + (1 - eng.flash) * 0.6, 1 + (1 - eng.flash) * 0.4, 1 + (1 - eng.flash) * 0.4);
      // blade-off: hide one blade
      if (eng.fanBlades && st.bladeOff && !eng.missing) { eng.fanBlades.children[0].visible = false; eng.missing = true; }
      if (eng.fanBlades && !st.bladeOff && eng.missing) { eng.fanBlades.children[0].visible = true; eng.missing = false; }
      // vibration shake
      const vib = reduced ? 0 : clamp(((st.vib || 0) - 1.2) * 0.006, 0, 0.05) + eng.flash * 0.03;
      eng.root.position.y = (Math.random() - 0.5) * vib; eng.root.position.z = (Math.random() - 0.5) * vib;
      // particles: bypass (blue) and core (blue then orange)
      const P = eng.pos, C = eng.col, S = eng.seed, fighter = eng.fighter;
      const speed = (0.2 + 1.8 * n1) * (st.reverse ? -1.2 : 1) * visRate;
      for (let i = 0; i < eng.N; i++) {
        const core = S[i * 3 + 2] < (fighter ? 0.6 : 0.35);
        let u = (S[i * 3] + time * speed * (core ? 0.18 : 0.26)) % 1; if (u < 0) u += 1;
        const x0 = fighter ? -1.8 : -1.9, x1 = core ? (fighter ? 3.2 : 2.6) : 2.6;
        const x = x0 + (x1 - x0) * u;
        let r;
        if (core) { r = fighter ? 0.12 + 0.2 * S[i * 3 + 2] : (x < -0.6 ? 0.3 + 0.6 * S[i * 3 + 2] : 0.25 + 0.15 * S[i * 3 + 2] / 0.35); }
        else r = 0.62 + 0.3 * S[i * 3 + 2];
        const th = S[i * 3 + 1];
        P[i * 3] = x; P[i * 3 + 1] = r * Math.cos(th); P[i * 3 + 2] = r * Math.sin(th);
        const hot = core && st.lit && x > (fighter ? 0.35 : 0.85);
        const ab = st.abLit && x > 1.5;
        const k = n1 > 0.03 ? 1 : 0.2;
        if (ab) { C[i * 3] = 1 * k; C[i * 3 + 1] = 0.55 * k; C[i * 3 + 2] = 0.25 * k; }
        else if (hot) { const h = clamp(((st.EGT || 300) - 200) / 800, 0.2, 1); C[i * 3] = 1 * k; C[i * 3 + 1] = (0.35 + 0.3 * h) * k; C[i * 3 + 2] = 0.1 * k; }
        else { C[i * 3] = 0.3 * k; C[i * 3 + 1] = 0.55 * k; C[i * 3 + 2] = 1 * k; }
      }
      eng.pts.geometry.attributes.position.needsUpdate = true; eng.pts.geometry.attributes.color.needsUpdate = true;
      if (controls) controls.update();
      renderer.render(scene, camera);
    }
    let sizeW = 0, sizeH = 0;
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h || (w === sizeW && h === sizeH)) return false;
      sizeW = w; sizeH = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // keep the whole engine in view on narrow screens
      const narrow = w / h < 1.1;
      camera.fov = narrow ? 38 : 32;
      camera.updateProjectionMatrix();
      return true;
    }
    function setTheme(light) {
      floor.material.color.set(light ? 0x9c968b : 0x06070a);
      grid.material.color && grid.material.color.set(light ? 0xbfb9ad : 0x1d2229);
      renderer.toneMappingExposure = light ? 0.95 : 1.05;
    }
    function frame(offsetX) { offX = offsetX || 0; if (controls) { controls.target.x = (engineId === 'fighter' ? 0.6 : 0.4) + offX; } }
    build(opts && opts.engine || 'airliner');
    resize();
    // the canvas can change size without a window resize (fonts load, panels open): keep the drawing buffer matched
    // to it, or the scene is stretched; setting the size clears the canvas, so draw again at once
    if (root.ResizeObserver) new root.ResizeObserver(() => { if (resize()) renderer.render(scene, camera); }).observe(canvas);
    return { update, resize, setEngine: build, frame, setTheme, camera, renderer };
  }
  JT.View3D = { create };
})(typeof globalThis !== 'undefined' ? globalThis : this);
