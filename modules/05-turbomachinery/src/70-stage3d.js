/* ================= 3D hero world (three.js r147) ================= */
function make3D(canvas){const T=window.THREE;if(!T||window.__noThree)throw new Error('three.js unavailable');try{T.ColorManagement.legacyMode=false}catch(e){}
  const isPhone=Math.min(innerWidth,innerHeight)<720||/Mobi|Android/i.test(navigator.userAgent);let tier=OPTS.tier||(isPhone?'medium':'high');
  const NP={high:700,medium:450,low:250},PRC={high:2,medium:1.5,low:1};
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});if(!renderer.getContext())throw new Error('no webgl');
  renderer.setPixelRatio(Math.min(PRC[tier],window.devicePixelRatio||1));renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;renderer.setClearColor(0x000000,0);
  renderer.info.autoReset=false;const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,200);
  try{const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture}catch(e){}
  /* studio lighting: warm key from upper left, cool fill, strong cool rim from behind so blade edges catch a line of light */
  const key=new T.DirectionalLight(0xfff0dc,2.6);key.position.set(-5,10,9);scene.add(key);const fill=new T.DirectionalLight(0xc8dcff,.5);fill.position.set(8,1,7);scene.add(fill);
  const rim=new T.DirectionalLight(0x9cc8ff,2.2);rim.position.set(6,-2,-9);scene.add(rim);const top=new T.DirectionalLight(0xffffff,.7);top.position.set(0,12,-2);scene.add(top);scene.add(new T.HemisphereLight(0xb8c8e0,0x1a1410,.45));
  scene.fog=new T.Fog(0x141820,20,60);
  const C3={cold:new T.Color('#3f9cff'),cold2:new T.Color('#9fd0ff'),pale:new T.Color('#ffe2b8'),bad:new T.Color('#ff5a4f'),warm:new T.Color('#ffb14a'),hot:new T.Color('#ff5a1f'),acc:new T.Color('#ff4f00'),wake:new T.Color('#c8d8ff')};
  const std=(c,m,r,e,x)=>new T.MeshStandardMaterial(Object.assign({color:c,metalness:m,roughness:r,envMapIntensity:e},x||{}));
  /* materials: brushed titanium rotor (the subject, brightest), darker steel stators, gunmetal hub, matte dark casing with painted accent cut faces */
  const MAT={hub:std('#4c535d',.8,.4,.7),hubRim:std('#9aa1ab',.9,.28,.85),spin:std('#646b75',.8,.36,.75),rim:std('#3a4048',.8,.36,.6),
    metal:std('#5a5f67',.75,.4,.6,{side:T.DoubleSide}),
    blade:std('#ffffff',.82,.3,.75,{vertexColors:true,side:T.DoubleSide}),vane:std('#ffffff',.78,.38,.6,{vertexColors:true,side:T.DoubleSide}),
    metal2:std('#d4d7dc',.88,.28,.8,{side:T.DoubleSide}),
    dark:std('#22262d',.55,.55,.35,{side:T.DoubleSide}),liner:std('#4c525b',.8,.4,.55,{side:T.BackSide}),cut:std('#7a3a1c',.2,.62,.3,{side:T.DoubleSide,emissive:new T.Color('#3a1404'),emissiveIntensity:.6}),
    ghost:new T.MeshBasicMaterial({color:'#9fb4d0',transparent:true,opacity:.07,depthWrite:false,side:T.DoubleSide,fog:false}),igv:std('#ffffff',.7,.45,.5,{vertexColors:true,side:T.DoubleSide}),
    edge:new T.LineBasicMaterial({color:'#ff6a26',transparent:true,opacity:.95})};
  const V3=T.Vector3,RAD=Math.PI/180,CUT0=-30*RAD,CUT1=125*RAD;
  /* ---------- geometry helpers ---------- */
  function revolve(prof,th0,th1,seg){/* prof [[x,r]...], returns geometry of the surface of revolution between angles */const P=[],I=[];const n=prof.length;
    for(let j=0;j<=seg;j++){const th=th0+(th1-th0)*j/seg,c=Math.cos(th),s=Math.sin(th);for(const [x,r] of prof)P.push(x,r*c,r*s)}
    for(let j=0;j<seg;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+1,c=a+n,d=c+1;I.push(a,c,b,b,c,d)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
  function quad(pts){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g}
  const P3=(x,r,th)=>[x,r*Math.cos(th),r*Math.sin(th)];
  function shell(x0,x1,ri,ro,o){/* cutaway casing: inner liner, outer skin, painted cut faces with accent edges, ghost over the cut */o=o||{};const g=new T.Group(),th0=CUT1,th1=CUT0+2*Math.PI,seg=o.seg||96;
    const prof=o.prof||[[x0,ri],[x1,ri]],profo=o.profo||[[x0,ro],[x1,ro]];
    g.add(new T.Mesh(revolve(prof,th0,th1,seg),o.mat||MAT.liner),new T.Mesh(revolve(profo,th0,th1,seg),o.mat||MAT.dark));
    if(!o.noEnds)for(const pr of [[prof[0],profo[0]],[prof[prof.length-1],profo[profo.length-1]]])g.add(new T.Mesh(revolve(pr,th0,th1,seg),o.mat||MAT.dark));
    const outl=prof.map(p=>new T.Vector2(p[0],p[1])).concat(profo.slice().reverse().map(p=>new T.Vector2(p[0],p[1])));
    let tri=[];try{tri=T.ShapeUtils.triangulateShape(outl,[])}catch(e){}
    for(const th of [th0,th1]){const pts=outl.map(v=>P3(v.x,v.y,th)).flat(),gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(pts,3));gg.setIndex(tri.flat());gg.computeVertexNormals();g.add(new T.Mesh(gg,MAT.cut));
      const lg=new T.BufferGeometry().setFromPoints(outl.concat([outl[0]]).map(v=>new T.Vector3(...P3(v.x,v.y,th))));g.add(new T.Line(lg,MAT.edge))}
    if(!o.noGhost){const gh=new T.Mesh(revolve(prof,CUT0,CUT1,32),MAT.ghost);gh.renderOrder=2;g.add(gh);g.userData.ghost=gh}
    return g}
  /* lofted blade from sections. st: [{r,chi1,chi2,cx,t,dx,dth,col}] in section coords (x axial, y tangential=+rotation).
     Smooth sides, separate flat caps, vertex shading: brighter leading edge, darker towards the hub, so each blade reads as a solid, cambered aerofoil. */
  function loft(st,o){o=o||{};const n=o.n||21,M=2*n-2,P=[],Cc=[],I=[],tk=o.tk||1,base=new T.Color('#ffffff'),c=new T.Color();
    const loops=[];st.forEach((s,j)=>{const sc=PHY.section(s.chi1,s.chi2,s.cx,s.t*tk,n),cy=sc.cam.reduce((a,p)=>a+p[1],0)/sc.cam.length,loop=sc.up.concat(sc.lo.slice(1,n-1).reverse()),sn=j/(st.length-1||1);
      const L=[];loop.forEach(([ax,tg],i)=>{const X=(o.x||0)+ax-s.cx/2+(s.dx||0),th=(s.dth||0)-(tg-cy)/s.r;L.push([X,s.r*Math.cos(th),s.r*Math.sin(th)]);
        const u=clamp(ax/s.cx,0,1),k=(.7+.34*Math.pow(1-u,4)+.1*sn)*(o.dim||1);c.copy(s.col||base).multiplyScalar(k);L[L.length-1].c=[c.r,c.g,c.b]});loops.push(L)});
    loops.forEach(L=>L.forEach(p=>{P.push(p[0],p[1],p[2]);Cc.push(...p.c)}));
    for(let j=0;j<loops.length-1;j++)for(let i=0;i<M;i++){const a=j*M+i,b=j*M+(i+1)%M,cc=a+M,d=b+M;I.push(a,b,cc,b,d,cc)}
    for(const [j,flip] of [[0,1],[loops.length-1,0]]){const b0=P.length/3;loops[j].forEach(p=>{P.push(p[0],p[1],p[2]);Cc.push(p.c[0]*.9,p.c[1]*.9,p.c[2]*.9)});
      for(let i=0;i<n-1;i++){const a=b0+i,b=b0+i+1,cc=b0+(M-i)%M,d=b0+(M-i-1)%M;if(i===0){flip?I.push(a,d,b):I.push(a,b,d)}else if(i===n-2){flip?I.push(a,cc,b):I.push(a,b,cc)}else{flip?I.push(a,cc,b,b,cc,d):I.push(a,b,cc,b,d,cc)}}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.setIndex(I);g.computeVertexNormals();
    const tip=loops[loops.length-1],E=[];tip.forEach((p,i)=>E.push(p,tip[(i+1)%M]));for(const e of [0,n-1])for(let j=0;j<loops.length-1;j++)E.push(loops[j][e],loops[j+1][e]);g.userData.edges=E;return g}
  /* crisp ink outline of the tip section plus leading and trailing edges, repeated round the ring: blades read as solid aerofoils at any distance */
  function outline(geo,N,col,op){const E=geo.userData.edges,P=new Float32Array(E.length*N*3);let q=0;for(let k=0;k<N;k++){const a=2*Math.PI*k/N,c=Math.cos(a),sn=Math.sin(a);for(const p of E){P[q++]=p[0];P[q++]=p[1]*c-p[2]*sn;P[q++]=p[1]*sn+p[2]*c}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));return new T.LineSegments(g,new T.LineBasicMaterial({color:col,transparent:true,opacity:op}))}
  function inst(geo,mat,N,th0,hl,base){const m=new T.InstancedMesh(geo,mat,N),M4=new T.Matrix4(),bc=new T.Color(base||'#c9c5bd');for(let k=0;k<N;k++){M4.makeRotationX(th0+2*Math.PI*k/N);m.setMatrixAt(k,M4);if(hl!=null||base)m.setColorAt(k,k===hl?new T.Color('#ffc4a0'):bc)}m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;return m}
  /* free vortex angles at r (scene units) for a stage (phi,psi,R) */
  function fvAng(r,phi,psi,R){const rp=r/3,tv1=(1-R-psi/2)/phi/rp,tv2=(1-R+psi/2)/phi/rp,u=rp/phi;return {a1:Math.atan(tv1)/RAD,a2:Math.atan(tv2)/RAD,b1:Math.atan(u-tv1)/RAD,b2:Math.atan(u-tv2)/RAD}}
  /* ---------- particles (shared) ---------- */
  const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t})();
  /* particles: soft round sprites with per-vertex size/alpha, so each particle can carry a fading comet tail along its velocity */
  const PSCALE={value:400},PMAX={value:9};
  function pcloud(N,size,tr){const g=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array(N*3),3),col=new T.Float32BufferAttribute(new Float32Array(N*3),3);g.setAttribute('position',pos);g.setAttribute('color',col);
    const aa=new Float32Array(N).fill(1);g.setAttribute('aA',new T.Float32BufferAttribute(aa,1));
    const mt=new T.ShaderMaterial({uniforms:{map:{value:dot},sz:{value:size},sc:PSCALE,mx:PMAX},vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
      vertexShader:'attribute float aA;varying vec3 vC;varying float vA;uniform float sz;uniform float sc;uniform float mx;void main(){vC=color;vA=aA;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=clamp(sz*(.45+.55*aA)*sc/-mv.z,1.5,mx);gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform sampler2D map;varying vec3 vC;varying float vA;void main(){float a=texture2D(map,gl_PointCoord).a*vA;if(a<.01)discard;gl_FragColor=vec4(pow(vC,vec3(.4545))*a,a);}'});
    const p=new T.Points(g,mt);p.frustumCulled=false;p.renderOrder=3;
    if(tr){/* tails: thin additive streaklines through the same points, so the flow reads like smoke in a wind tunnel */const I=new Uint32Array((N/tr)*(tr-1)*2);let q=0;for(let i=0;i<N/tr;i++)for(let j=0;j<tr-1;j++){I[q++]=i*tr+j;I[q++]=i*tr+j+1}
      const lg=new T.BufferGeometry();lg.setAttribute('position',pos);lg.setAttribute('color',col);lg.setIndex(new T.BufferAttribute(I,1));
      const ln=new T.LineSegments(lg,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));ln.frustumCulled=false;ln.renderOrder=3;p.userData.tail=ln;p.add(ln)}
    return p}
  /* ---------- arrows (3D triangles) ---------- */
  const lbl=$('#lbl'),ascene=new T.Scene();function mkArrow(col,name,cls){const g=new T.Group(),m=new T.MeshBasicMaterial({color:col,depthTest:false,transparent:true,toneMapped:false}),sh=new T.Mesh(new T.CylinderGeometry(1,1,1,12),m),hd=new T.Mesh(new T.ConeGeometry(1,1,16),m);
    sh.renderOrder=hd.renderOrder=10;g.add(sh,hd);const el=h('div',{class:'s3-lbl'+(cls?' s3-'+cls:''),style:`color:${col}`},name);lbl.append(el);el.style.display='none';
    return {g,m,el,set(o,v,show,w){g.visible=show;el.style.display=show?'':'none';if(!show)return;const L=v.length();if(L<.05){g.visible=false;el.style.display='none';return}w=w||1;const dir=v.clone().normalize(),hl=Math.min(.22*w,L*.45),r=.024*w;g.position.copy(o);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
      sh.scale.set(r,Math.max(.01,L-hl),r);sh.position.set(0,(L-hl)/2,0);hd.scale.set(.075*w,hl,.075*w);hd.position.set(0,L-hl/2,0);g.userData.tip=o.clone().add(v);g.userData.mid=o.clone().addScaledVector(v,.5);g.userData.o=o.clone()}}}
  /* ================= modes ================= */
  const root=new T.Group();scene.add(root);const modes={};let cur=null;
  /* ---- compressor ---- */
  function buildComp(){const G=new T.Group(),rot=new T.Group();G.add(rot);G.userData.rot=rot;const lowT=tier==='low';
    // hub: rounded nose, fixed drum segments, a rotating disc rim (slightly proud platform) between two dark split lines
    G.add(new T.Mesh(revolve([...Array(17)].map((_,i)=>{const u=i/16*Math.PI/2;return [-3.3+.7*(1-Math.cos(u)),.001+2.399*Math.sin(u)]}).concat([[-.8,2.4]]),0,2*Math.PI,96),MAT.spin));
    G.add(new T.Mesh(revolve([[.2,2.4],[2.46,2.4],[2.55,2.36],[2.6,2.28],[2.62,2.12],[2.62,.5]],0,2*Math.PI,96),MAT.hub));
    G.add(new T.Mesh(revolve([[-.82,2.3],[.22,2.3]],0,2*Math.PI,64),MAT.dark));
    rot.add(new T.Mesh(revolve([[-.77,2.3],[-.77,2.395],[-.74,2.42],[.11,2.42],[.14,2.395],[.14,2.3]],0,2*Math.PI,96),MAT.hubRim));
    // casing with flanges at both ends and at the rotor/stator split
    G.add(shell(0,0,0,0,{prof:[[-2.6,3.6],[2.6,3.6]],profo:[[-2.6,3.98],[-2.46,3.98],[-2.46,3.74],[.36,3.74],[.36,3.84],[.48,3.84],[.48,3.74],[2.46,3.74],[2.46,3.98],[2.6,3.98]]}));
    G.userData.rotorMesh=null;G.userData.make=(phi,psi,R,clr)=>{// (re)loft rotor + stator + IGV. Display thickness 2x the aerodynamic t/c so the blades read as solid aerofoils.
      const span=[2.36,2.6,2.8,3.0,3.2,3.4,3.58-(clr||0)],stR=lowT?[span[0],span[2],span[3],span[5],span[6]]:span,sn=r=>clamp((r-2.4)/1.18,0,1);
      const rs=stR.map(r=>{const a=fvAng(Math.max(r,2.4),phi,psi,R);return {r,chi1:-a.b1,chi2:-a.b2,cx:.81*Math.cos(((a.b1+a.b2)/2)*RAD)*1.05,t:2*(.10-sn(r)*.05)}});
      const ss=stR.map(r=>{const a=fvAng(Math.max(r,2.4),phi,psi,R),rr=Math.min(r===stR[stR.length-1]?3.62:r,3.62);return {r:rr,chi1:a.a2,chi2:a.a1,cx:.61*Math.cos(((a.a1+a.a2)/2)*RAD)*1.1,t:.16}});
      if(G.userData.rotorMesh){rot.remove(G.userData.rotorMesh,G.userData.rotorLn);G.userData.rotorMesh.geometry.dispose();G.userData.rotorLn.geometry.dispose()}if(G.userData.stLn){G.remove(G.userData.stLn);G.userData.stLn.geometry.dispose()}if(G.userData.stMesh){G.remove(G.userData.stMesh,G.userData.igvMesh);G.userData.stMesh.geometry.dispose();G.userData.igvMesh.geometry.dispose()}
      const rg=loft(rs,{x:-.3}),rm=inst(rg,MAT.blade,28,0,G.userData.hl?7:null,'#d2cfc8');rot.add(rm);G.userData.rotorMesh=rm;const rl=outline(rg,28,'#0b0e13',.55);rot.add(rl);G.userData.rotorLn=rl;
      const sg=loft(ss,{x:.75,dim:.92}),sm=inst(sg,MAT.vane,37,0,null,'#8a9099');G.add(sm);G.userData.stMesh=sm;const sl=outline(sg,37,'#0b0e13',.5);G.add(sl);G.userData.stLn=sl;
      const ig=loft(ss,{x:-1.55,dim:.85}),im=inst(ig,MAT.igv,37,0,null,'#666c75');im.visible=!lowT&&!!G.userData.igvOn;G.add(im);G.userData.igvMesh=im};
    G.userData.make(.55,.32,.5,0);
    // m1 ring, m3 wedge, m10 mixing plane, m11 probes
    const ring=new T.Mesh(new T.TorusGeometry(3.0,.014,8,128),new T.MeshBasicMaterial({color:'#ff4f00'}));ring.rotation.y=Math.PI/2;ring.position.x=-.95;G.add(ring);G.userData.ring=ring;
    const wedge=(()=>{const g=new T.Group(),pts=[],a0=7*2*Math.PI/28,a1=8*2*Math.PI/28;// translucent fill between highlight blade and its neighbour
      const mesh=[];for(const r of [2.42,3.0,3.56]){const a=fvAng(r,.55,.32,.5),sc=PHY.section(-a.b1,-a.b2,.81*Math.cos(((a.b1+a.b2)/2)*RAD)*1.05,.1,12),cy=sc.cam.reduce((s,p)=>s+p[1],0)/sc.cam.length,cxx=.81*Math.cos(((a.b1+a.b2)/2)*RAD)*1.05;
        mesh.push(sc.cam.map(([ax,tg])=>[-.3+ax-cxx/2,(tg-cy)/r]))}
      const P=[],I=[],n=12;[0,2].forEach((j,jj)=>{const r=[2.42,3.0,3.56][j];mesh[j].forEach(([x,dth])=>{P.push(...P3(x,r,a0-dth),...P3(x,r,a1-dth))})});
      for(let s=0;s<2;s++)for(let i=0;i<n-1;i++){const b=s*2*n+i*2;I.push(b,b+1,b+2,b+1,b+3,b+2)}
      for(let i=0;i<n-1;i++){for(const side of [0,1]){const a=i*2+side,b=(i+1)*2+side,c=2*n+i*2+side,d=2*n+(i+1)*2+side;I.push(a,b,c,b,d,c)}}
      const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(P,3));gg.setIndex(I);gg.computeVertexNormals();
      const m=new T.Mesh(gg,new T.MeshBasicMaterial({color:'#ff4f00',transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide}));m.renderOrder=4;return m})();rot.add(wedge);G.userData.wedge=wedge;
    const mix=new T.Mesh(new T.RingGeometry(2.4,3.6,96),new T.MeshBasicMaterial({color:'#5aa9ff',transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}));mix.rotation.y=Math.PI/2;mix.position.x=.3;mix.renderOrder=4;G.add(mix);
    const per=new T.Group();for(const da of [-.5,.5]){const th=Math.PI/2+da*2*Math.PI/37;const pts=[[-2.6,2.4],[2.6,2.4],[2.6,3.6],[-2.6,3.6],[-2.6,2.4]].map(([x,r])=>new T.Vector3(...P3(x,r,th)));per.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineDashedMaterial({color:'#ff4f00',dashSize:.12,gapSize:.08})).computeLineDistances())}
    for(const r of [2.42,3.0,3.58]){const c=new T.LineLoop(new T.BufferGeometry().setFromPoints([...Array(97)].map((_,i)=>new T.Vector3(.3,...P3(0,r,i/96*2*Math.PI).slice(1)))),new T.LineBasicMaterial({color:'#9fd0ff',transparent:true,opacity:.8}));per.add(c)}
    G.add(per);G.userData.mix=[mix,per];
    { // stall cell: a glowing red sector over about five passages in the outer 60% of the span (rotates at 40% of rotor speed)
      const cg=revolve([[-1.0,2.9],[.35,2.9],[.35,3.58],[-1.0,3.58],[-1.0,2.9]],-30*RAD,30*RAD,24),cm=new T.Mesh(cg,new T.MeshBasicMaterial({color:'#ff3b30',transparent:true,opacity:.28,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false}));
      cm.renderOrder=5;cm.visible=false;G.add(cm);G.userData.cell=cm}
    { const wm=new T.Group(),wg=revolve([[-1.3,3.6],[.8,3.6],[.8,3.8],[-1.3,3.8],[-1.3,3.6]],-60*RAD,0,40);wm.add(new T.Mesh(wg,std('#3a4049',.8,.4,.6,{side:T.DoubleSide})));
      wm.add(new T.Mesh(quad([[-1.3,3.6,0],[.8,3.6,0],[.8,3.8,0],[-1.3,3.8,0]]),MAT.cut));wm.add(new T.Line(new T.BufferGeometry().setFromPoints([[-1.3,3.6],[.8,3.6],[.8,3.8],[-1.3,3.8],[-1.3,3.6]].map(([x,y])=>new T.Vector3(x,y,.002))),MAT.edge));
      wm.visible=false;G.add(wm);G.userData.win=wm;
      const ed=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-1.3,3.597,.004),new T.Vector3(.8,3.597,.004)]),new T.LineBasicMaterial({color:'#9fd0ff'}));ed.visible=false;G.add(ed);G.userData.winEdge=ed}
    const probes=new T.Group();for(let k=0;k<8;k++){const s=new T.Mesh(new T.SphereGeometry(.09,16,12),new T.MeshBasicMaterial({color:'#ff4f00'}));s.position.set(...P3(-.95,3.62,k*Math.PI/4));probes.add(s)}G.add(probes);G.userData.probes=probes;
    return G}
  /* ---- fan ---- */
  function buildFan(){const G=new T.Group(),rot=new T.Group();G.add(rot);G.userData.rot=rot;
    const spin=revolve([...Array(13)].map((_,i)=>{const u=i/12;return [-2.4+1.6*u,1.08*Math.sin(Math.min(1,u*1.05)*Math.PI/2)+.001]}),0,2*Math.PI,48);rot.add(new T.Mesh(spin,MAT.metal));
    G.add(new T.Mesh(revolve([[-.8,1.08],[2.4,1.08],[2.4,.4]],0,2*Math.PI,48),MAT.metal));
    G.add(shell(-1.6,2.4,3.62,3.82,{prof:[[-1.6,3.7],[-1.45,3.63],[-1.2,3.62],[2.4,3.62]],profo:[[-1.6,3.74],[-1.4,3.88],[-1,3.9],[2.4,3.84]]}));
    // splitter and OGVs
    G.add(new T.Mesh(revolve([[1.15,2.0],[2.4,2.0]],0,2*Math.PI,64),MAT.metal));
    const og=loft([2.02,2.8,3.6].map(r=>({r,chi1:16,chi2:0,cx:.58,t:.07})),{x:1.6});G.add(inst(og,MAT.metal,40,0));
    G.userData.make=L=>{L=L||{twist:100,sweep:0,lean:0,bow:false};const tw=L.twist/100,sw=Math.tan((L.sweep||0)*RAD),ln=Math.tan((L.lean||0)*RAD),st=[];
      for(let i=0;i<9;i++){const sn=i/8,r=1.08+(3.58-1.08)*sn,b1d=Math.atan(2.475*r/3.6)/RAD,b2d=-8+70*sn,b1=58.1+tw*(b1d-58.1),b2=27+tw*(b2d-27),ch=1.3+.4*sn,cx=ch*Math.cos(((b1+b2)/2)*RAD);
        const dx=.28*Math.sin(Math.PI*sn)-.22*sn*sn*sn+sw*2.5*sn*sn,dth=(L.bow?ln*4*sn*(1-sn)*.5:ln*sn)*2.5/r;
        const W=Math.hypot(420*r/3.6,170),M=W/331.7,col=M<1?C3.cold.clone().lerp(new T.Color('#f4f1ea'),clamp((M-.6)/.4,0,1)):new T.Color('#f4f1ea').lerp(C3.acc,clamp((M-1)/.37,0,1));
        st.push({r,chi1:-b1,chi2:-b2,cx,t:.10-.075*sn,dx,dth,col})}
      if(G.userData.blade){rot.remove(G.userData.blade);G.userData.blade.geometry.dispose()}const geo=loft(st,{n:15});
      const m=inst(geo,G.userData.bmat,18,0);rot.add(m);G.userData.blade=m;G.userData.st=st;
      if(G.userData.stack){rot.remove(G.userData.stack)}const pts=st.map(s=>new T.Vector3(...P3(s.dx,s.r,s.dth+Math.PI/2)));const sl=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:'#ff4f00',depthTest:false}));sl.renderOrder=11;rot.add(sl);G.userData.stack=sl};
    G.userData.bmat=new T.MeshStandardMaterial({color:'#d9d4cb',metalness:.8,roughness:.32,envMapIntensity:.6,side:T.DoubleSide,vertexColors:false});G.userData.make();
    // shock quads ahead of the outer part of each passage
    const sq=new T.PlaneGeometry(.04,1.1);sq.translate(0,3.0,0);const shock=new T.InstancedMesh(sq,new T.MeshBasicMaterial({color:'#fff3dc',transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),18);
    const M4=new T.Matrix4(),M5=new T.Matrix4();for(let k=0;k<18;k++){M4.makeRotationX(2*Math.PI*(k+.5)/18);M5.makeTranslation(-.62,0,0);shock.setMatrixAt(k,M4.multiply(M5))}rot.add(shock);G.userData.shock=shock;
    return G}
  /* ---- centrifugal ---- */
  function buildCen(){const G=new T.Group(),rot=new T.Group();G.add(rot);G.userData.rot=rot;
    const hubC=t=>[1.6*Math.sin(Math.PI*t/2),.9+2.1*(1-Math.cos(Math.PI*t/2))],shrC=t=>[1.38*Math.sin(Math.PI*t/2),1.9+1.1*(1-Math.cos(Math.PI*t/2))];
    const hp=[[-1.2,.001],[-1.1,.5],[-.9,.8]];for(let i=0;i<=24;i++)hp.push(hubC(i/24));hp.push([1.75,3.0],[1.75,.5]);rot.add(new T.Mesh(revolve(hp,0,2*Math.PI,72),MAT.metal));
    const sp=[];for(let i=0;i<=24;i++){const [x,r]=shrC(i/24);sp.push([x-.03,r+.03])}G.add(shell(0,0,0,0,{prof:sp,profo:sp.map(([x,r])=>[x-.08,r+.06]),seg:64}));
    /* 12 full blades + 12 splitters, each a thin solid (both faces, tip edge and leading edge), merged into one mesh */
    G.userData.make=bs=>{if(G.userData.bl){rot.remove(G.userData.bl);G.userData.bl.geometry.dispose()}const c=(1.95-Math.tan(bs*RAD)*3.3/3.0)/2,th=t=>(1.95*t-c*t*t),P=[],n=24;
      const quadP=(a,b,cc,d)=>P.push(...a,...b,...cc,...a,...cc,...d);
      for(let k=0;k<24;k++){const t0=k%2?.35:0,S=[];for(let i=0;i<=n;i++){const t=t0+(1-t0)*i/n,a=th(t)+k*2*Math.PI/24,[xh,rh]=hubC(t),[xs,rs]=shrC(t),wh=.045/rh,ws=.03/rs;S.push([P3(xh,rh,a-wh),P3(xs-.02,rs-.02,a-ws),P3(xs-.02,rs-.02,a+ws),P3(xh,rh,a+wh)])}
        for(let i=0;i<n;i++){const A=S[i],B=S[i+1];quadP(A[0],B[0],B[1],A[1]);quadP(A[1],B[1],B[2],A[2]);quadP(A[2],B[2],B[3],A[3])}const L=S[0];quadP(L[0],L[1],L[2],L[3])}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();const m=new T.Mesh(g,MAT.metal2);rot.add(m);G.userData.bl=m};G.userData.make(30);
    // diffuser plates (cut away) and 19 wedge vanes on a 68 deg log spiral
    G.add(shell(0,0,0,0,{prof:[[1.38,3.0],[1.38,4.4]],profo:[[1.33,3.0],[1.33,4.4]],seg:48}));G.add(shell(0,0,0,0,{prof:[[1.62,3.0],[1.62,4.4]],profo:[[1.67,3.0],[1.67,4.4]],seg:48,noGhost:true}));
    const vm=std('#7d848e',.8,.4,.6,{side:T.DoubleSide});
    {const P=[],I=[];for(let k=0;k<19;k++){const b0=P.length/3;for(let i=0;i<=10;i++){const r=3.3+1.1*i/10,a=k*2*Math.PI/19+Math.tan(68*RAD)*Math.log(r/3.3)*.6,w=.02+.06*i/10;P.push(...P3(1.38,r,a-w/r),...P3(1.62,r,a-w/r),...P3(1.38,r,a+w/r),...P3(1.62,r,a+w/r))}
      for(let i=0;i<10;i++){const b=b0+i*4;I.push(b,b+1,b+4,b+1,b+5,b+4,b+2,b+6,b+3,b+3,b+6,b+7)}}const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(P,3));gg.setIndex(I);gg.computeVertexNormals();G.add(new T.Mesh(gg,vm))}
    return G}
  /* ---- turbine ---- */
  function buildTur(){const G=new T.Group(),rot=new T.Group();G.add(rot);G.userData.rot=rot;
    G.add(new T.Mesh(revolve([[-1.82,.5],[-1.82,2.48],[-1.76,2.58],[-1.68,2.6],[-.2,2.6]],0,2*Math.PI,96),MAT.hub));rot.add(new T.Mesh(revolve([[-.18,2.5],[-.18,2.61],[.7,2.61],[.7,2.5]],0,2*Math.PI,96),MAT.hubRim));G.add(new T.Mesh(revolve([[.72,2.6],[1.68,2.6],[1.76,2.58],[1.82,2.48],[1.82,.5]],0,2*Math.PI,96),MAT.hub));
    G.add(shell(0,0,0,0,{prof:[[-1.8,3.4],[1.8,3.4]],profo:[[-1.8,3.7],[-1.68,3.7],[-1.68,3.52],[1.68,3.52],[1.68,3.7],[1.8,3.7]]}));const k=PHY.stageKin('turbine',.6,1.4,.5),tv=k.vin/.6,to=k.vout/.6;
    const ngv=loft([2.6,3.0,3.4].map(r=>({r,chi1:0,chi2:Math.atan(tv*3/r)/RAD,cx:.48,t:.2})),{x:-.55});G.add(inst(ngv,std('#ffffff',.85,.38,.7,{vertexColors:true,side:T.DoubleSide,emissive:new T.Color('#ff4a10'),emissiveIntensity:.45}),36,0,null,'#a08372'));
    const rb=loft([2.6,3.0,3.385].map(r=>{const u=r/3/.6;return {r,chi1:Math.atan(tv*3/r-u)/RAD,chi2:Math.atan(to*3/r-u)/RAD,cx:.355,t:.22-.08*(r-2.6)/.8}}),{x:.25});rot.add(inst(rb,std('#ffffff',.95,.3,.9,{vertexColors:true,side:T.DoubleSide,emissive:new T.Color('#ff9a3a'),emissiveIntensity:.22}),62,0,null,'#d8c2ae'));
    // throat marks on the near side
    const th=new T.Group();for(let j=-2;j<=2;j++){const a=Math.PI/2+j*2*Math.PI/36;const l=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(...P3(-.33,3.0,a)),new T.Vector3(...P3(-.36,3.0,a+2*Math.PI/36*.38))]),new T.LineBasicMaterial({color:'#ff4f00',depthTest:false}));l.renderOrder=11;th.add(l)}G.add(th);G.userData.throat=th;
    return G}
  /* ---- train (m9) ---- */
  /* a blade ring shown only inside an angular window (a cutaway): instanced blades plus their ink outlines, re-placed when the ring turns */
  function ringWin(geo,mat,N,col,a0,a1){const m=new T.InstancedMesh(geo,mat,N),c=new T.Color(col);for(let k=0;k<N;k++)m.setColorAt(k,c);const E=geo.userData.edges,P=new Float32Array(E.length*N*3),lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(P,3));
    const ln=new T.LineSegments(lg,new T.LineBasicMaterial({color:'#0b0e13',transparent:true,opacity:.55})),M4=new T.Matrix4();ln.frustumCulled=false;m.frustumCulled=false;
    return {m,ln,set(rot){let n=0,q=0;for(let k=0;k<N;k++){let a=((2*Math.PI*k/N+rot)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;if(a<a0||a>a1)continue;M4.makeRotationX(a);m.setMatrixAt(n++,M4);const cs=Math.cos(a),sn=Math.sin(a);for(const p of E){P[q++]=p[0];P[q++]=p[1]*cs-p[2]*sn;P[q++]=p[1]*sn+p[2]*cs}}
      m.count=n;m.instanceMatrix.needsUpdate=true;lg.setDrawRange(0,q/3);lg.attributes.position.needsUpdate=true}}}
  /* ---- train (m9): seven stages, blades shrinking as the air is squeezed; the front quarter is cut away so the rising hub line and the falling blade height read at a glance ---- */
  function buildTrain(){const G=new T.Group(),N=7,hubs=[],prof=[],rows=[],A0=-32*RAD,A1=58*RAD;for(let i=0;i<N;i++){const x=-6+(i+.5)*12/N,hgt=1.2-.7*i/(N-1);hubs.push([x,3.6-hgt])}
    prof.push([-7.4,.001],[-7.2,1.2],[-6.8,2.05],[-6.3,2.4]);hubs.forEach(p=>prof.push(p));prof.push([6.6,3.1],[6.8,2.6]);G.add(new T.Mesh(revolve(prof,0,2*Math.PI,96),std('#1f232a',.5,.55,.3)));
    {const sh=shell(-6.6,6.6,3.6,3.74);const gh=sh.userData.ghost;gh.material=gh.material.clone();gh.material.opacity=.1;G.add(sh)}
    hubs.forEach(([x,rh],i)=>{const sp=r=>[rh-.02,(rh+3.6)/2,r],tint=new T.Color('#cfd8e4').lerp(new T.Color('#f0b27a'),i/(N-1));
      G.add(new T.Mesh(revolve([[x-.62,rh-.01],[x-.62,rh+.025],[x-.08,rh+.025],[x-.08,rh-.01]],0,2*Math.PI,64),MAT.rim));
      const R=ringWin(loft(sp(3.58).map(r=>({r,chi1:-50,chi2:-30,cx:.6,t:.22})),{x:x-.35,n:15}),MAT.blade,16,'#'+tint.getHexString(),A0,A1),
        S=ringWin(loft(sp(3.6).map(r=>({r,chi1:48,chi2:12,cx:.48,t:.2})),{x:x+.4,n:15,dim:.9}),MAT.vane,20,'#'+tint.clone().multiplyScalar(.6).getHexString(),A0,A1);
      S.set(0);R.set(0);G.add(R.m,R.ln,S.m,S.ln);rows.push(R)});
    const ml=hubs.map(([x,rh])=>new T.Vector3(...P3(x,(rh+3.6)/2,24*RAD)));const l=new T.Line(new T.BufferGeometry().setFromPoints(ml),new T.LineBasicMaterial({color:'#ff4f00',depthTest:false}));l.renderOrder=11;G.add(l);
    G.userData.spin=a=>rows.forEach(r=>r.set(a));return G}
  const BUILD={compressor:buildComp,fan:buildFan,centrifugal:buildCen,turbine:buildTur,train:buildTrain};
  function ensure(m){if(!modes[m]){modes[m]=BUILD[m]();root.add(modes[m])}return modes[m]}
  /* ---------- particles ---------- */
  const TR=12,TAU=.016;let NPt=NP[tier];const pts=pcloud(700*TR,.07,TR),wk=pcloud(240,.11),lk=pcloud(120,.12);root.add(pts,wk,lk);lk.material.depthTest=false;lk.renderOrder=9;
  const PS={x:new Float32Array(700),th:new Float32Array(700),r:new Float32Array(700),a:new Float32Array(700)};
  function seed(i,atInlet){const m=HERO.mode,inCut=Math.random()<.6;PS.th[i]=inCut?CUT0+Math.random()*(CUT1-CUT0):Math.random()*2*Math.PI;
    if(m==='centrifugal'){PS.r[i]=.95+Math.random()*.9;if(atInlet||Math.random()<.3){PS.x[i]=atInlet?-1.4:-1.4+Math.random()*1.4;PS.a[i]=0}else{PS.x[i]=0;PS.a[i]=Math.random()*1.7}return}
    const [rh,rt,x0,x1]=m==='fan'?[1.1,3.56,-2.4,2.4]:m==='turbine'?[2.62,3.38,-1.8,1.8]:[2.42,3.58,-2.6,2.6];PS.r[i]=Math.sqrt(rh*rh+Math.random()*(rt*rt-rh*rh));PS.x[i]=atInlet?x0:x0+Math.random()*(x1-x0)}
  function reseed(){for(let i=0;i<700;i++)seed(i,false)}
  /* ---------- state ---------- */
  let rotA=0,t=0,lastMode=null,stallA=0,wasStall=false,flashT=0,surgeT=0,lab8Key='',clrKey='',bsKey=-1,relofKey='';
  const arrows={V1:mkArrow('#5aa9ff','V₁','v'),W1:mkArrow('#ff6a26','W₁','w'),U1:mkArrow('#d9d4cb','U','u'),V2:mkArrow('#5aa9ff','V₂','v'),W2:mkArrow('#ff6a26','W₂','w'),U2:mkArrow('#d9d4cb','U','u')};
  /* scene tags: short names pinned to the part each lesson is about. sc = scene names, p = world point (or function), n = outward normal for a back-face test */
  const TAGS=[],tg=(t,sc,p,o)=>{const el=h('div',{class:'s3-lbl s3-tag'+(o&&o.c?' s3-'+o.c:'')},t);if(o&&o.s){el.dataset.l=t;el.dataset.s=o.s}lbl.append(el);el.style.display='none';TAGS.push(Object.assign({el,sc:sc.split(' '),p},o||{}))};
  tg('Rotor · spins, adds swirl','welcome',new V3(-.5,-2.05,3.45),{s:'Rotor · spins'});tg('Stator · still, swirl → pressure','welcome',new V3(1.05,-2.05,3.45),{s:'Stator · still'});
  tg('mean radius','m1',new V3(-.95,-1.2,3.2));tg('one blade passage','m3',new V3(-.75,-.95,3.4),{c:'acc'});
  tg('casing','m7',new V3(-.9,3.96,.02));tg('tip gap: air leaks over','m7',()=>new V3(.62,3.5,.02),{c:'bad',s:'tip gap'});tg('blade','m7',new V3(-.62,3.05,.05));
  tg('Impeller · spins','m5',new V3(.4,2.3,1.9));tg('Diffuser vanes · still','m5',new V3(1.5,-3.9,1.6),{s:'Diffuser · still'});
  tg('Nozzle vanes · still','m6 turbineHome',new V3(-1.05,-1.75,3.1),{s:'Vanes · still'});tg('Rotor · spins','m6 turbineHome',new V3(.3,2.25,2.75));
  tg('blade tips · faster than sound','fan m3fan',new V3(-.3,3.35,.8),{c:'acc',s:'tips · supersonic'});tg('spinner','fan m3fan',new V3(-1.9,0,0));tg('outlet guide vanes · still','fan',new V3(1.5,-2.9,2),{s:'guide vanes · still'});
  tg('stacking line','m8',new V3(.1,3.9,.4),{c:'acc'});tg('mixing plane','m10',new V3(.3,3.9,.5),{c:'v'});tg('pressure probes','m11',new V3(-.95,4.3,0),{c:'acc'});
  tg('exaggerated','m12',new V3(0,3.95,0));tg('vane wakes','m13',new V3(-1.15,-1.15,3.3),{c:'v'});
  tg('Stage 1 · tall blades','m9',new V3(-5.15,4.25,0),{s:'Stage 1'});tg('Stage 7 · short blades','m9',new V3(5.15,4.25,0),{s:'Stage 7'});tg('mean line','m9',new V3(.5,2.75,1.45),{c:'acc'});

  for(const k in arrows)ascene.add(arrows[k].g);
  function setMode(m){if(m===lastMode)return;lastMode=m;quiet(2000);for(const k in modes)modes[k].visible=false;ensure(m).visible=true;rotA=0;reseed();pts.visible=m!=='train'||tier!=='low';need=true}
  function apply(){const m=HERO.mode,fx=HERO.fx||{};setMode(m);const G=modes[m];
    if(m==='compressor'){G.userData.igvOn=!!fx.igv;G.userData.igvMesh.visible=!!fx.igv&&tier!=='low';const hl=!!fx.hl;if(hl!==!!G.userData.hl){G.userData.hl=hl;const rm=G.userData.rotorMesh;rm.setColorAt(7,new T.Color(hl?'#ffc4a0':'#d2cfc8'));rm.instanceColor.needsUpdate=true}G.userData.ring.visible=!!fx.ring;G.userData.wedge.visible=!!fx.wedge;G.userData.mix.forEach(o=>o.visible=!!fx.mix);G.userData.probes.visible=!!fx.probes;G.userData.win.visible=G.userData.winEdge.visible=!!fx.tip;
      const ck=fx.tip?(HERO.clr||0).toFixed(2):'0';if(ck!==clrKey){clrKey=ck;relofKey='';G.userData.make(.55,.32,.5,fx.tip?.02+(HERO.clr||0)/100*1.2*5:0)}
      const sh=G.children.find(c=>c.userData&&c.userData.ghost);if(sh)sh.visible=!fx.tip}
    /* m7: a section plane just in front of the top blade removes the nearer blades, so the tip, the gap and the casing read cleanly */
    renderer.clippingPlanes=m==='compressor'&&fx.tip?[CLIP]:[];
    if(m==='fan'){const L=fx.lab8?HERO.lab8:{twist:100,sweep:0,lean:0,bow:false},k=JSON.stringify(L);if(k!==lab8Key){lab8Key=k;G.userData.make(L)}
      G.userData.bmat.vertexColors=!!fx.mach;G.userData.bmat.needsUpdate=true;G.userData.shock.visible=!!fx.mach;G.userData.stack.visible=!!fx.lab8;G.userData.blade.count=fx.lab8?3:18;
      if(fx.lab8){const M4=new T.Matrix4();[-1,0,1].forEach((j,i)=>{M4.makeRotationX(Math.PI/2+j*2*Math.PI/18);G.userData.blade.setMatrixAt(i,M4)});G.userData.blade.instanceMatrix.needsUpdate=true}
      else if(!fx.vib){const M4=new T.Matrix4();for(let k2=0;k2<18;k2++){M4.makeRotationX(2*Math.PI*k2/18);G.userData.blade.setMatrixAt(k2,M4)}G.userData.blade.instanceMatrix.needsUpdate=true}}
    if(m==='centrifugal'&&bsKey!==HERO.bs){bsKey=HERO.bs;G.userData.make(HERO.bs)}
    if(m==='turbine')G.userData.throat.visible=!!fx.throat;
    need=true}
  const CLIP=new T.Plane(new T.Vector3(0,0,-1),.42);
  function reloft(phi,psi,R){const G=modes.compressor;if(!G)return;const k=[phi,psi,R].map(v=>v.toFixed(3)).join();if(k===relofKey)return;relofKey=k;clearTimeout(reloft.t);reloft.t=setTimeout(()=>{G.userData.make(phi,psi,R,0);need=true},120)}
  /* ---------- camera ---------- */
  let pose=null,fly=null,lastIn=-1e9,offPose=false,need=true;const controls=new T.OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.08;controls.enablePan=false;controls.minPolarAngle=10*RAD;controls.maxPolarAngle=170*RAD;controls.rotateSpeed=.7;
  let dragging=false;controls.addEventListener('start',()=>{fly=null;dragging=true;lastIn=performance.now();offPose=true;$('#recenter').style.display='inline-flex'});controls.addEventListener('change',()=>{need=true});controls.addEventListener('end',()=>{dragging=false;lastIn=performance.now()});
  /* whole-machine framing: sample the machine's silhouette (two rims of its bounding cylinder about the shaft) and solve for the camera distance and
     screen shift that put its projected box in the middle of the free stage rectangle with a margin. Exact for any aspect, short or tall. */
  const fitCam=new T.PerspectiveCamera(30,1,.1,200),FITP={};
  function modelPts(m){if(FITP[m])return FITP[m];const G=ensure(m),rx=root.rotation.x;root.rotation.x=0;root.updateMatrixWorld(true);const B=new T.Box3(),b=new T.Box3();
    G.traverseVisible(o=>{if((o.isMesh||o.isInstancedMesh)&&o.geometry&&!(o.material&&o.material.blending===T.AdditiveBlending)){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);B.union(b)}});
    root.rotation.x=rx;root.updateMatrixWorld(true);if(B.isEmpty())B.set(new V3(-3,-4,-4),new V3(3,4,4));
    const R=m==='train'?Math.max(B.max.y,-B.min.y,B.max.z,-B.min.z):Math.max(B.max.y,-B.min.y,B.max.z,-B.min.z),P=[];
    for(const x of [B.min.x,B.max.x])for(let i=0;i<48;i++){const a=i/48*2*Math.PI;P.push(new V3(x,R*Math.cos(a),R*Math.sin(a)))}
    return FITP[m]=P}
  function projBox(P,cam,W,H){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const q=new V3(),e=cam.matrixWorldInverse;for(const p of P){q.copy(p).applyMatrix4(e);if(q.z>-cam.near*2)return null;q.copy(p).project(cam);const x=(q.x+1)/2*W,y=(1-q.y)/2*H;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return {x0,y0,x1,y1,w:x1-x0,h:y1-y0}}
  function fitAll(s,t,az,el,sr,W,H){const P=modelPts(s.mode),dir=new V3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
    fitCam.aspect=W/H;fitCam.clearViewOffset();fitCam.updateProjectionMatrix();const mg=Math.max(16,Math.min(sr.w,sr.h)*.05),bw=sr.w-2*mg,bh=sr.h-2*mg;
    const at=d=>{fitCam.position.copy(t).addScaledVector(dir,d);fitCam.lookAt(t);fitCam.updateMatrixWorld();return projBox(P,fitCam,W,H)};
    let lo=1,hi=150;for(let i=0;i<28;i++){const mid=(lo+hi)/2,b=at(mid);if(b&&b.w<=bw&&b.h<=bh)hi=mid;else lo=mid}
    const b=at(hi);return {d:hi,sx:sr.x+sr.w/2-(b.x0+b.x1)/2,sy:sr.y+sr.h/2-(b.y0+b.y1)/2}}
  function poseOf(s){const sr=safeRect(),W=canvas.clientWidth||1,H=canvas.clientHeight||1,ph=LAYOUT!=='wide',bx=ph?s.bp:s.bw,tn=Math.tan(15*RAD),d0=Math.max(bx[1]*H/(2*tn*sr.h),bx[0]*H/(2*tn*sr.w));
    if(s.fit&&W>1&&H>1){const t=new T.Vector3(...(LAYOUT==='wide'&&STATE.focus&&s.tf||s.t)),f=fitAll(s,t,s.az*RAD,s.el*RAD,sr,W,H);return {az:s.az*RAD,el:s.el*RAD,t,d:f.d,sx:f.sx,sy:f.sy}}
    /* Focus width leaves a tall narrow strip: the hand-tuned box underestimates the turned model there, so fit its bounding sphere instead */
    const foc=LAYOUT==='wide'&&STATE.focus,d=foc?Math.max(d0,Math.hypot(bx[0],bx[1])*.47/((Math.min(sr.w,sr.h)/2-12)*2*tn/H)):d0;
    return {az:s.az*RAD,el:s.el*RAD,t:new T.Vector3(...(foc&&s.tf||s.t)),d,sx:sr.x+sr.w/2-W/2,sy:sr.y+sr.h/2-H/2}}
  function placeCam(p){const dir=new T.Vector3(-Math.sin(p.az)*Math.cos(p.el),Math.sin(p.el),Math.cos(p.az)*Math.cos(p.el));camera.position.copy(p.t).addScaledVector(dir,p.d);controls.target.copy(p.t);camera.lookAt(p.t);scene.fog.near=p.d*.92;scene.fog.far=p.d*.92+(p.d<12?14:22);controls.minDistance=p.d*.6;controls.maxDistance=p.d*2.5}
  function viewOff(p){const W=canvas.clientWidth||1,H=canvas.clientHeight||1;camera.setViewOffset(W,H,-p.sx,-p.sy,W,H)}
  let scn=SCENES.welcome;function doFly(s,user){scn=s;quiet(1500);const to=poseOf(s);offPose=false;$('#recenter').style.display='none';
    if(!pose||RM()){pose=to;placeCam(to);viewOff(to);controls.update();need=true;return}
    const from=curPose();fly={from,to,t0:performance.now(),D:1200};}
  function curPose(){const off=camera.position.clone().sub(controls.target),d=off.length(),el=Math.asin(clamp(off.y/d,-1,1)),az=Math.atan2(-off.x,off.z);return {az,el,t:controls.target.clone(),d,sx:pose?pose.sx:0,sy:pose?pose.sy:0}}
  $('#recenter').addEventListener('click',()=>doFly(scn,true));
  function refit(){if(!scn)return;const p=poseOf(scn);if(fly)fly.to=p;if(!fly&&!offPose){pose=p;placeCam(p)}else if(pose){pose.sx=p.sx;pose.sy=p.sy}viewOff(p);if(pose){pose.sx=p.sx;pose.sy=p.sy}need=true}
  function resize(){const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;renderer.setSize(W,H,false);PSCALE.value=H*renderer.getPixelRatio()/(2*Math.tan(15*RAD));PMAX.value=7*renderer.getPixelRatio();camera.aspect=W/H;camera.updateProjectionMatrix();srKey=srSig();refit();need=true}
  /* the free rectangle moves without a window resize (deck grows a row, sheet snaps, mode switch wraps): re-frame whenever it changes */
  let srKey='';const srSig=()=>{const r=safeRect();return [r.x,r.y,r.w,r.h].map(Math.round).join()+','+canvas.clientWidth+'x'+canvas.clientHeight};
  /* ---------- per-frame ---------- */
  let on=false,ft=[],slow=0,quietUntil=0;const quiet=ms=>{quietUntil=performance.now()+(ms||1500);ft=[]};document.addEventListener('visibilitychange',()=>quiet());
  function frame(dt){if(!on)return;const now=performance.now();const moving=HERO.motion&&!RM();{const k=srSig();if(k!==srKey){srKey=k;if(canvas.clientWidth&&canvas.clientHeight)refit()}}
    if(fly){const u=Math.min(1,(now-fly.t0)/fly.D),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,a=fly.from,b=fly.to;let daz=b.az-a.az;while(daz>Math.PI)daz-=2*Math.PI;while(daz<-Math.PI)daz+=2*Math.PI;
      const p={az:a.az+daz*e,el:lerp(a.el,b.el,e),t:a.t.clone().lerp(b.t,e),d:lerp(a.d,b.d,e),sx:lerp(a.sx,b.sx,e),sy:lerp(a.sy,b.sy,e)};placeCam(p);viewOff(p);if(u>=1){fly=null;pose=b}need=true}
    else if(offPose&&now-lastIn>4000&&!dragging){doFly(scn,false)}
    controls.update();
    const m=HERO.mode,G=modes[m];if(!G)return;const kv=.01;let U=HS.U,Vx=HS.Vx,Vt1=HS.Vt1,Vt2=HS.Vt2;
    if(m==='fan'){U=420*HERO.n;Vx=HERO.fanVx}else if(m==='turbine'){U=HERO.tU;Vx=.6*U}else if(m==='centrifugal'){U=HERO.U2}
    const om=m==='centrifugal'?U*kv/3.0*.5:m==='fan'?U*kv/3.6:U*kv/3.0,dd=moving?dt:0;
    const lab=m==='fan'&&HERO.fx&&HERO.fx.lab8;if(!lab)rotA-=om*dd;else rotA=0;t+=dd;
    if(m==='train'){if(dd)G.userData.spin(rotA)}else G.userData.rot.rotation.x=rotA;
    const rf=HERO.frame==='rotor'&&(m==='compressor'||m==='turbine');root.rotation.x=rf?-rotA:0;for(const c of G.children)if(c.userData.ghost)c.rotation.x=rf?rotA:0;/* the cutaway casing stays put, so the window onto the blades never turns away */
    // m12 travelling wave (exaggerated)
    if(m==='fan'&&HERO.fx.vib){const M4=new T.Matrix4(),A=new T.Matrix4(),B=new T.Matrix4(),Cm=new T.Matrix4(),nd=HERO.nd||0;for(let j=0;j<18;j++){const a=.07*Math.cos(t*6-2*Math.PI*nd*j/18);M4.makeRotationX(2*Math.PI*j/18);A.makeTranslation(0,1.08,0);B.makeRotationZ(a);Cm.makeTranslation(0,-1.08,0);M4.multiply(A).multiply(B).multiply(Cm);G.userData.blade.setMatrixAt(j,M4)}G.userData.blade.instanceMatrix.needsUpdate=true}
    // particles
    const stall=m==='compressor'&&(HS.stalled||HERO.stallJ>.3);if(stall&&!wasStall)stallA=72*RAD;wasStall=stall;if(stall)stallA-=.4*om*dd;if(m==='compressor'){const cl=G.userData.cell;cl.visible=stall;if(stall){cl.rotation.x=stallA;cl.material.opacity=.38+.16*Math.sin(t*4)}}const surge=m==='compressor'&&HERO.surgePhi!=null?HERO.surgePhi/.5:1;
    const pa=pts.geometry.attributes.position.array,ca=pts.geometry.attributes.color.array,col=new T.Color();pts.geometry.setDrawRange(0,m==='train'?0:NPt*TR);pts.userData.tail.geometry.setDrawRange(0,m==='train'?0:NPt*(TR-1)*2);const pk=HERO.fx.wakes||HERO.fx.tip?.35:m==='turbine'?.4:1;const aA=pts.geometry.attributes.aA.array,rfU=rf?U/3:0;
    const put=(i,x,r,th,vx,vt)=>{/* head + fading tail along the velocity seen in the current frame */const vtt=vt-rfU*r;for(let j=0;j<TR;j++){const q=(i*TR+j)*3,xx=x-vx*kv*TAU*j*1.6,tt=th+vtt*kv*TAU*j*1.6/r;pa[q]=xx;pa[q+1]=r*Math.cos(tt);pa[q+2]=r*Math.sin(tt);const f=(1-j/TR)*pk;ca[q]=col.r*f;ca[q+1]=col.g*f;ca[q+2]=col.b*f;aA[i*TR+j]=j?0:1}};
    for(let i=0;i<NPt;i++){let x=PS.x[i],r=PS.r[i],th=PS.th[i],vx=Vx,vt=0;
      if(m==='compressor'){vt=vtMeanC(x,Vt1,Vt2)*3/r;vx*=surge;
        let inCell=false;if(stall&&r>2.88&&x>-1.2&&x<1.2){let d=((th-stallA)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;inCell=Math.abs(d)<30*RAD}
        if(inCell){vx=-.3*Vx;vt=.4*U*r/3;col.copy(C3.bad).multiplyScalar(1.15)}else if(x<-.7)col.copy(C3.cold);else if(x<.1)col.copy(C3.cold).lerp(C3.cold2,(x+.7)/.8);else if(x<1.05)col.copy(C3.cold2);else col.copy(C3.cold2).lerp(C3.pale,HS.PR>1.25?clamp((x-1.05)/1.2,0,1):0);
        if(surge<0&&x<-1.6)col.lerp(C3.warm,.7)}
      else if(m==='fan'){const f=HS.fan;const U_r=U*r/3.6,dh=f?f.dh:20000,Vt2r=r>1.6?dh/Math.max(60,U_r):dh*.6/Math.max(60,U_r);vt=x<-.6?0:x<.6?Vt2r*(x+.6)/1.2:x<1.3||r<2?Vt2r:x<1.9?Vt2r*(1-(x-1.3)/.6):0;col.copy(C3.cold).lerp(C3.cold2,clamp((x+.6)/1.4,0,1))}
      else if(m==='turbine'){const k=PHY.stageKin('turbine',.6,HERO.tpsi,.5),vi=k.vin*U*3/r,vo=k.vout*U*3/r;vt=x<-.79?0:x<-.31?vi*(x+.79)/.48:x<.07?vi:x<.43?vi+(vo-vi)*(x-.07)/.355:vo;col.copy(C3.hot).lerp(C3.warm,clamp((x+.2)/1,0,1))}
      if(m==='centrifugal'){const c=HS.cen,r0=PS.r[i];let a=PS.a[i];
        if(x<0){x+=.9*dd;r=r0;if(x>=0){x=0;a=0}}
        else{a+=dd*c.Vr2*kv*.35/1.6;if(a<1){x=1.49*Math.sin(Math.PI*a/2);r=r0+(3.0-r0)*(1-Math.cos(Math.PI*a/2));th-=c.Vt2*a*kv*dd/r}else{x=1.49;r=3.0+(a-1)*2.2;th-=c.Vt2*3/r*kv*dd/r}}
        PS.a[i]=a;PS.x[i]=x;PS.th[i]=th;if(r>4.6){seed(i,true);continue}col.copy(r<3?C3.cold.clone().lerp(C3.cold2,clamp(a,0,1)):C3.cold2.clone().lerp(C3.pale,clamp((r-3)/1.4,0,1)));
        put(i,x,r,th,x<0?90:0,a<1?c.Vt2*a:c.Vt2*3/r);continue}
      else{x+=vx*kv*dd;th-=vt*kv*dd/r;const x1=m==='fan'?2.4:m==='turbine'?1.8:2.6,x0=m==='fan'?-2.4:m==='turbine'?-1.8:-2.6;if(x>x1||x<x0-.1){seed(i,true);x=PS.x[i];r=PS.r[i];th=PS.th[i]}}
      PS.x[i]=x;PS.th[i]=th;PS.r[i]=r;put(i,x,r,th,vx,vt)}
    pts.geometry.attributes.position.needsUpdate=true;pts.geometry.attributes.color.needsUpdate=true;pts.geometry.attributes.aA.needsUpdate=true;
    // wakes (m13) and tip leakage (m7)
    wk.visible=m==='compressor'&&!!HERO.fx.wakes;lk.visible=m==='compressor'&&!!HERO.fx.tip;
    if(wk.visible){const a=wk.geometry.attributes.position.array,c=wk.geometry.attributes.color.array;for(let i=0;i<240;i++){const lane=i%12,v=Math.floor(i/12),th0=Math.PI/2+(lane-6)*2*Math.PI/37;
        const u=((t*Vx*kv/2.4+v/20)%1),x=-1.27+u*2.4,tt=th0-(x+1.27)*Math.tan(31.7*RAD)/3.0;const inRot=x>-.7&&x<.1;const ph=((tt-rotA)*28/(2*Math.PI)%1+1)%1;const hide=inRot&&(ph<.18||ph>.82);
        a[i*3]=x;a[i*3+1]=3.0*Math.cos(tt)+(lane%3-1)*.25;a[i*3+2]=3.0*Math.sin(tt);const k=hide?0:(1-u)*.9;c[i*3]=C3.wake.r*k;c[i*3+1]=C3.wake.g*k;c[i*3+2]=C3.wake.b*k}
      wk.geometry.attributes.position.needsUpdate=true;wk.geometry.attributes.color.needsUpdate=true}
    if(lk.visible){const a=lk.geometry.attributes.position.array,c=lk.geometry.attributes.color.array,gap=.04+(HERO.clr||0)/100*1.2*5;for(let i=0;i<120;i++){const b=Math.floor(i/24),s=(i%24)/24,phi=((t*1.2+s*2+b*.2)%1)*Math.PI*1.6;const pb=2*Math.PI/28,k0=Math.round((-rotA)/pb),th0=k0*pb+rotA,x=-.6+s*.65,tipR=3.6-gap,rr=tipR-.09*(1+s)+(gap+.09*(1+s))*(.5-.5*Math.cos(phi)),tt=th0+(.01+.05*(1-Math.cos(phi*.5)))*(1+s)/3;
        a[i*3]=x;a[i*3+1]=rr*Math.cos(tt);a[i*3+2]=rr*Math.sin(tt);const k=.4+.6*Math.min(1,(HERO.clr||0)/1.5);c[i*3]=C3.bad.r*k;c[i*3+1]=C3.bad.g*k;c[i*3+2]=C3.bad.b*k}lk.geometry.attributes.position.needsUpdate=true;lk.geometry.attributes.color.needsUpdate=true}
    // 3D triangles at mean radius, near side (fixed in the camera's world, not counter-rotated)
    const showT=(m==='compressor'&&(HERO.fx.tri||HERO.fx.ring))||(m==='turbine'&&HERO.fx.tri)||(m==='centrifugal'&&HERO.fx.tri);
    const AF=afit[m]||(afit[m]=1),s=(m==='turbine'?.003:m==='centrifugal'?.0032:.005)*AF,aw=scn&&scn.bw&&scn.bw[1]<3?.7:1;
    if(showT&&m!=='centrifugal'){let a1,a2,b1x,b2x,u;if(m==='compressor'){a1=[Vx,Vt1];a2=[Vx,Vt2];u=U;b1x=-.95;b2x=.25}else{const k=PHY.stageKin('turbine',.6,HERO.tpsi,.5);a1=[Vx,k.vin*U];a2=[Vx,k.vout*U];u=U;b1x=-.2;b2x=.6}
      const o1=new V3(b1x,0,3.02),o2=new V3(b2x,0,3.02),dimV=rf?.35:1;
      arrows.V1.set(o1,new V3(a1[0]*s,a1[1]*s,0),true,aw);arrows.W1.set(o1,new V3(a1[0]*s,(a1[1]-u)*s,0),true,aw);arrows.U1.set(o1.clone().add(new V3(a1[0]*s,(a1[1]-u)*s,0)),new V3(0,u*s,0),true,aw);
      arrows.V2.set(o2,new V3(a2[0]*s,a2[1]*s,0),true,aw);arrows.W2.set(o2,new V3(a2[0]*s,(a2[1]-u)*s,0),true,aw);arrows.U2.set(o2.clone().add(new V3(a2[0]*s,(a2[1]-u)*s,0)),new V3(0,u*s,0),true,aw);
      arrows.V1.m.opacity=arrows.V2.m.opacity=dimV;arrows.V1.el.textContent=m==='turbine'?'V₂':'V₁';arrows.W1.el.textContent=m==='turbine'?'W₂':'W₁';arrows.V2.el.textContent=m==='turbine'?'V₃':'V₂';arrows.W2.el.textContent=m==='turbine'?'W₃':'W₂'}
    else if(showT){const c=HS.cen,o=new V3(1.49,0,3.0);arrows.V1.set(o,new V3(0,c.Vt2*s,c.Vr2*s),true);arrows.W1.set(o,new V3(0,(c.Vt2-U)*s,c.Vr2*s),true);arrows.U1.set(o.clone().add(new V3(0,(c.Vt2-U)*s,c.Vr2*s)),new V3(0,U*s,0),true);arrows.V1.el.textContent='V₂';arrows.W1.el.textContent='W₂';['V2','W2','U2'].forEach(k=>arrows[k].set(null,null,false))}
    else for(const k in arrows)arrows[k].set(null,null,false);
    if(showT){/* auto-fit: shrink the triangles until every tip (with room for its label) sits inside the clear stage, grow back slowly */
      const sr0=safeRect(),W0=canvas.clientWidth,H0=canvas.clientHeight;let out=false,roomy=true;
      for(const k in arrows){const g=arrows[k].g;if(!g.visible||!g.userData.tip)continue;for(const v of [g.userData.o,g.userData.tip]){const q=v.clone().project(camera),x=(q.x+1)/2*W0,y=(1-q.y)/2*H0;
        if(x<sr0.x+26||x>sr0.x+sr0.w-26||y<sr0.y+22||y>sr0.y+sr0.h-22)out=true;if(x<sr0.x+70||x>sr0.x+sr0.w-70||y<sr0.y+60||y>sr0.y+sr0.h-60)roomy=false}}
      if(fly){}else if(out&&AF>.35){afit[m]=AF*.92;need=true}else if(roomy&&AF<1){afit[m]=Math.min(1,AF*1.03);need=true}}
    renderer.info.reset();renderer.render(scene,camera);
    // arrows: second pass clipped to the visible stage (never drawn over the sheet or the deck)
    const sr=safeRect(),pr=renderer.getPixelRatio(),cw=canvas.clientWidth,ch=canvas.clientHeight,cx0=Math.max(0,sr.x-16),cy0=Math.max(0,sr.y-8),cw0=Math.min(cw-cx0,sr.w+32),ch0=Math.min(ch-cy0,sr.h+16);
    renderer.autoClear=false;renderer.setScissorTest(true);renderer.setScissor(cx0,ch-cy0-ch0,cw0,ch0);renderer.clearDepth();renderer.render(ascene,camera);renderer.setScissorTest(false);renderer.autoClear=true;
    placeLabels({x:cx0,y:cy0,w:cw0,h:ch0});
    // watchdog
    // watchdog: ignore 1.5 s after a mode build, route change, camera flight or the tab coming back; only a sustained slow average steps down
    if(dt>0&&now>quietUntil&&!fly){ft.push(dt*1000);if(ft.length>=120){ft.sort((a,b)=>a-b);const med=ft[60];ft=[];if(med>34){if(tier==='low'){if(med>70&&++slow>=2)STAGE.use2d('slow')}else stepDown()}else slow=0}}else if(dt>0)ft=[]}
  const afit={};
  function placeLabels(clip){/* V and W at their tips pushed outward, U at the middle of its shaft; then a simple repulsion pass so no two pills overlap */
    const W=canvas.clientWidth,H=canvas.clientHeight,sp=v=>{const p=v.clone().project(camera);return [(p.x+1)/2*W,(1-p.y)/2*H]},L=[];
    for(const [o,ks] of [['1',['V','W','U']],['2',['V','W','U']]]){const A=ks.map(k=>arrows[k+o]);if(!A[0].g.visible){A.forEach(a=>{a.el.style.display='none'});continue}
      const O=sp(A[0].g.userData.o),tv=sp(A[0].g.userData.tip),tw=sp(A[1].g.userData.tip),um=sp(A[2].g.userData.mid),cx=(O[0]+tv[0]+tw[0])/3,cy=(O[1]+tv[1]+tw[1])/3;
      const push=(p,from,d)=>{let dx=p[0]-from[0],dy=p[1]-from[1];const n=Math.hypot(dx,dy)||1;return [p[0]+dx/n*d,p[1]+dy/n*d]};
      L.push({el:A[0].el,p:push(tv,[cx,cy],20)},{el:A[1].el,p:push(tw,[cx,cy],20)},{el:A[2].el,p:push(um,[cx,cy],22)})}
    /* arrow shafts are obstacles for the scene tags (a tag never sits across a vector); vector labels may touch them */
    for(const k in arrows){const g=arrows[k].g;if(!g.visible||!g.userData.tip)continue;const O=sp(g.userData.o),T_=sp(g.userData.tip);for(const f of [.2,.4,.6,.8])L.push({obs:1,p:[O[0]+(T_[0]-O[0])*f,O[1]+(T_[1]-O[1])*f],w:12,h:12})}
    const SN=Object.keys(SCENES).find(k=>SCENES[k]===scn);
    for(const t of TAGS){const on=!fly&&!STATE.focus&&t.sc.includes(SN);if(!on){t.el.style.display='none';continue}const v=(typeof t.p==='function'?t.p():t.p).clone(),q=v.clone().project(camera);
      if(q.z>1){t.el.style.display='none';continue}if(t.el.dataset.s){const tx=LAYOUT!=='wide'?t.el.dataset.s:t.el.dataset.l;if(t.el.textContent!==tx)t.el.textContent=tx}L.push({el:t.el,p:[(q.x+1)/2*W,(1-q.y)/2*H],tag:1})}
    for(const l of L)if(!l.obs){l.w=(l.el.offsetWidth||34)+6;l.h=(l.el.offsetHeight||22)+4}
    const cl=l=>{if(!l.tag)return;l.p[0]=clamp(l.p[0],clip.x+l.w/2+6,clip.x+clip.w-l.w/2-6);l.p[1]=clamp(l.p[1],clip.y+l.h/2+10,clip.y+clip.h-l.h/2-6)};L.forEach(cl);
    for(let it=0;it<30;it++){let moved=false;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if((a.obs||b.obs)&&!(a.tag||b.tag))continue;const ox=(a.w+b.w)/2-Math.abs(a.p[0]-b.p[0]),oy=(a.h+b.h)/2-Math.abs(a.p[1]-b.p[1]);
      if(ox>0&&oy>0){moved=true;const ka=b.obs?2:a.obs?0:a.tag&&!b.tag?2:b.tag&&!a.tag?0:1,kb=2-ka;if(ox<oy){const d=(a.p[0]<b.p[0]?-1:1)*ox/2;a.p[0]+=d*ka;b.p[0]-=d*kb}else{const d=(a.p[1]<b.p[1]?-1:1)*oy/2;a.p[1]+=d*ka;b.p[1]-=d*kb}cl(a);cl(b)}}if(!moved)break}
    /* a tag that still sits on a vector label gives way: the vectors carry the physics */
    /* a tag that still sits on a vector label steps aside to the nearest free spot; only if there is none does it give way (the vectors carry the physics) */
    const over=(a,b)=>Math.abs(a.p[0]-b.p[0])<(a.w+b.w)/2-2&&Math.abs(a.p[1]-b.p[1])<(a.h+b.h)/2-2;
    for(const a of L)if(a.tag&&L.some(b=>b!==a&&!b.hid&&!b.tag&&over(a,b))){const p0=a.p.slice();let ok=false;
      for(const [dx,dy] of [[0,-34],[0,34],[-60,0],[60,0],[0,-68],[0,68],[-60,-34],[60,-34],[-60,34],[60,34],[0,-102],[0,102]]){a.p=[p0[0]+dx,p0[1]+dy];cl(a);if(!L.some(b=>b!==a&&!b.hid&&over(a,b))){ok=true;break}}
      if(!ok){a.p=p0;a.hid=1}}
    for(const l of L){if(l.obs)continue;const inside=!l.hid&&l.p[0]>clip.x+8&&l.p[0]<clip.x+clip.w-8&&l.p[1]>clip.y+8&&l.p[1]<clip.y+clip.h-8;l.el.style.display=inside?'':'none';l.el.style.left=l.p[0]+'px';l.el.style.top=l.p[1]+'px'}}
  function stepDown(){quiet(2000);if(tier==='high'){tier='medium'}else if(tier==='medium'){tier='low';if(modes.compressor)modes.compressor.userData.igvMesh.visible=false}else{STAGE.use2d('slow');return}NPt=NP[tier];renderer.setPixelRatio(Math.min(PRC[tier],window.devicePixelRatio||1));resize()}
  function setOn(v){on=v;canvas.classList.toggle('on',v);lbl.style.display=v?'':'none';if(v){resize();need=true}}
  // compile once to catch shader errors early
  ensure('compressor');apply();
  return {renderer,resize,update:apply,fly:doFly,reloft,setOn,frame,get on(){return on},get tier(){return tier},flash(){flashT=1},quiet,surge(k){surgeT=k},get needs(){return need||fly||offPose||(HERO.motion&&!RM())||srSig()!==srKey},clearNeed(){need=false},controls,camera,scene,modelBox(){/* projected box of the whole machine with the camera where it is headed (null for close-up scenes or a user orbit) */
    if(!scn||!scn.fit||offPose||!on)return null;const W=canvas.clientWidth,H=canvas.clientHeight;if(fly){const p=fly.to,c=fitCam;c.aspect=W/H;c.updateProjectionMatrix();const dir=new V3(-Math.sin(p.az)*Math.cos(p.el),Math.sin(p.el),Math.cos(p.az)*Math.cos(p.el));c.position.copy(p.t).addScaledVector(dir,p.d);c.lookAt(p.t);c.setViewOffset(W,H,-p.sx,-p.sy,W,H);c.updateMatrixWorld();const b=projBox(modelPts(scn.mode),c,W,H);c.clearViewOffset();return b}
    camera.updateMatrixWorld();return projBox(modelPts(scn.mode),camera,W,H)},get scene_(){return scn},_comp:()=>modes.compressor&&modes.compressor.userData};}
