/* ================= hero state, scenes, flight deck ================= */
const HERO={mode:'compressor',n:1,vx:165,frame:'ground',view:OPTS.nogl?'flat':'3d',motion:true,span:1,fanVx:170,U2:500,bs:30,tU:450,tpsi:1.4,fx:{},dim:false,surgePhi:null,stallJ:0,tipGap:0,nd:3,lab8:{twist:100,sweep:null,lean:0,bow:false},clr:1};
let HS=PHY.offDesign(1,165);const HLIS=[];
function heroCalc(){const P=PHY;HS=P.offDesign(HERO.n,HERO.vx);
  if(HERO.mode==='fan'){const f=[.3,.65,1][HERO.span],Ut=420*HERO.n,U=Ut*f,Vx=HERO.fanVx,T1=288.15-Vx*Vx/2010,a=Math.sqrt(1.4*287*T1),dh=1005*288.15*(Math.pow(1.5,.2857)-1)/.9*HERO.n*HERO.n,Vt2=dh/U,FPR=Math.pow(1+.9*dh/(1005*288.15),3.5);
    HS.fan={U,Vx,Vt1:0,Vt2,W1:Math.hypot(U,Vx),M:Math.hypot(U,Vx)/a,FPR,b1:P.deg(Math.atan(U/Vx)),dh}}
  if(HERO.mode==='centrifugal')HS.cen=P.centrifugal(HERO.U2,HERO.bs,20,.3);
  if(HERO.mode==='turbine'){const s=P.soderberg(.6,HERO.tpsi,.5);HS.tur=Object.assign(s,{U:HERO.tU,Vx:.6*HERO.tU,w:HERO.tpsi*HERO.tU*HERO.tU})}}
function setHero(o){Object.assign(HERO,o);heroCalc();DECK.update();if(window.STAGE)STAGE.update();for(const f of HLIS)try{f()}catch(e){}
  $$('#modeSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===(HERO.mode==='train'?'compressor':HERO.mode)));
  $$('#viewSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===HERO.view));
  $$('#frameSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===HERO.frame));
  $('#frameSeg').style.display=HERO.mode==='compressor'||HERO.mode==='turbine'?'':'none';
  $$('[data-frame]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.frame===HERO.frame));updateMPill();}
const SCENES={
 welcome:{fit:1,mode:'compressor',az:14,el:16,t:[-.2,0,1.2],bw:[8.8,7.6],bp:[8.4,6.9],fx:{tri:1}},
 m1:{ins:"The rotor bends the air's path, so it leaves with more swirl. Work = U × change in swirl.",mode:'compressor',az:10,el:8,t:[-.3,0,3],bw:[3.6,2.4],bp:[3,2.4],fx:{tri:1,ring:1,hl:1}},
 m2:{ins:'Straight down the row: the blade-to-blade view that φ, ψ and R describe.',mode:'compressor',az:0,el:0,t:[0,0,3],bw:[4.2,2.6],bp:[3.2,2.6],fx:{tri:1,igv:1,hl:1}},
 m3:{ins:'Riding the rotor, the orange wedge is one passage. It widens, so air slows and pressure climbs.',frame:'rotor',mode:'compressor',az:22,el:12,t:[0,.2,2.6],bw:[5.6,3.8],bp:[4.4,3.4],fx:{tri:1,wedge:1}},
 m3fan:{fit:1,ins:'At the tip the fan blade meets the air faster than sound. A shock does part of the squeeze.',mode:'fan',az:40,el:8,t:[0,0,0],bw:[8.4,7.8],bp:[7.8,7.8],fx:{mach:1}},
 fan:{fit:1,mode:'fan',az:40,el:8,t:[0,0,0],bw:[8.4,7.8],bp:[7.8,7.8],fx:{mach:1}},
 m4:{fit:1,ins:'Drag Air flow down to climb the speed line. Near the top the blades give up: stall.',mode:'compressor',az:24,el:16,t:[0,.1,1.2],bw:[8.2,6.9],bp:[7.6,6.4],fx:{tri:1}},
 m5:{fit:1,ins:'The impeller flings air outwards. Like a salad spinner, the spin does half the squeezing.',mode:'centrifugal',az:62,el:28,t:[.5,.2,.3],bw:[8.4,6.8],bp:[8.6,7],fx:{tri:1}},
 m6:{ins:'Still vanes fling hot gas sideways; the spinning rotor turns it back and keeps the energy.',mode:'turbine',az:12,el:6,t:[-.1,0,3],bw:[3,2],bp:[2.8,2],fx:{tri:1,throat:1}},
 m7:{ins:'Air leaks through the small gap above the blade tip, from the high-pressure side to the low.',mode:'compressor',az:6,el:2,t:[-.2,3.45,.2],bw:[2.4,1.3],bp:[2.2,1.3],fx:{tip:1}},
 m8:{ins:'Each blade is a stack of wing sections. The orange stacking line shows how they line up.',mode:'fan',az:55,el:6,t:[0,0,2.4],bw:[4.4,3.8],bp:[3.8,3.8],fx:{lab8:1}},
 m9:{ins:'Seven stages. Each squeezes a little, so the air needs less room and the blades get shorter.',mode:'train',az:10,el:8,t:[0,2.55,.4],bw:[14.4,4.2],bp:[13.6,5],fx:{}},
 m10:{ins:'The blue plane between rotor and stator is where steady CFD averages the flow.',mode:'compressor',az:28,el:10,t:[.2,0,2.4],bw:[5.4,3.4],bp:[4.6,3.4],fx:{mix:1,igv:1}},
 m11:{fit:1,ins:'Eight probes ring the casing ahead of the rotor, listening for the first wobble of stall.',mode:'compressor',az:58,el:20,t:[-.7,0,0],bw:[8,8],bp:[7.8,7.8],fx:{probes:1}},
 m12:{fit:1,ins:'Each blade shakes a little after its neighbour: a wave running round the ring (exaggerated).',mode:'fan',az:62,el:6,t:[0,0,0],bw:[8,8],bp:[7.8,7.8],fx:{vib:1}},
 m13:{ins:'The fixed vanes shed wakes. The rotor slices through them thousands of times a second.',mode:'compressor',az:0,el:0,t:[-.4,0,3],bw:[4.6,2.6],bp:[3.4,2.6],fx:{wakes:1,igv:1}},
 turbineHome:{fit:1,mode:'turbine',az:16,el:14,t:[0,0,1.3],bw:[7.6,6.2],bp:[6.4,5.4],fx:{tri:1}},
 lab:{fit:1,mode:'compressor',az:24,el:16,t:[0,.1,1.2],tf:[-.35,-.1,-.1],bw:[8.2,6.9],bp:[7.6,6.4],fx:{},dim:1}};
const MODE_SCENE={compressor:'welcome',fan:'fan',centrifugal:'m5',turbine:'m6'};const modeScene=m=>m==='turbine'&&STATE.route==='home'?'turbineHome':MODE_SCENE[m];
let CUR_SCENE=null,INS_SIG='',FRAME_FORCED=0;const insSig=()=>[HERO.n,HERO.vx,HERO.fanVx,HERO.U2,HERO.bs,HERO.tU,HERO.tpsi,HERO.span].join();
function setScene(name,user){const s=SCENES[name]||SCENES.welcome;if(CUR_SCENE===name&&!user)return;CUR_SCENE=name;
  const o={mode:s.mode,fx:s.fx||{},dim:!!s.dim};if(s.frame){o.frame=s.frame;FRAME_FORCED=1}else if(FRAME_FORCED){o.frame='ground';FRAME_FORCED=0}if(s.mode!=='compressor'&&HERO.frame==='rotor'&&s.mode!=='turbine')o.frame='ground';setHero(o);
  $('#stage').classList.toggle('dim',!!s.dim);INS_SIG=insSig();DECK.update();if(window.STAGE)STAGE.fly(s,user);}
/* ---------- flight deck ---------- */
const DECK=(()=>{let sl=[],tab='f';const P=PHY;
  const MODES={
   compressor:()=>[{l:'Shaft speed',ls:'Speed',min:50,max:105,step:1,v:Math.round(HERO.n*100),f:v=>LAYOUT==='wide'?`${v}% · U ${fmt(v*3)} m/s`:`${v}% · ${fmt(v*3)} m/s`,at:v=>`${v}% shaft speed, about ${fmt(v/100*300/0.3*60/(2*Math.PI)/10)}0 rpm, blade speed ${fmt(v*3)} m/s`,on:v=>{userTouch();setHero({n:v/100})},t:'n'},
     {l:'Air flow',min:90,max:250,step:1,v:Math.round(HERO.vx),f:v=>{const m=P.inletState(v,P.REF.ang.a1).rho*v*P.REF.A;return LAYOUT==='wide'?`${fmt(m,1)} kg/s · V~x~ ${v} m/s`:`${fmt(m,1)} kg/s · ${v} m/s`},on:v=>{userTouch();setHero({vx:v})},t:'f',id:'flow'}],
   fan:()=>[{l:'Fan speed (N1)',ls:'Fan speed',min:50,max:105,step:1,v:Math.round(HERO.n*100),f:v=>`${v}% · about ${fmt(5175*v/100)} rpm`,fs:v=>`${v}%`,on:v=>setHero({n:v/100}),t:'n'},
     {l:'Axial speed',min:120,max:220,step:1,v:HERO.fanVx,f:v=>`${v} m/s`,on:v=>setHero({fanVx:v}),t:'f'}],
   centrifugal:()=>[{l:'Tip speed U₂',min:300,max:650,step:5,v:HERO.U2,f:v=>`${v} m/s`,on:v=>setHero({U2:v}),t:'n'},
     {l:'Backsweep',min:0,max:50,step:1,v:HERO.bs,f:v=>`${v}°`,on:v=>setHero({bs:v}),t:'f'}],
   turbine:()=>[{l:'Blade speed',min:300,max:550,step:5,v:HERO.tU,f:v=>`${v} m/s`,on:v=>setHero({tU:v}),t:'n'},
     {l:'Loading ψ',min:.8,max:2.6,step:.01,v:HERO.tpsi,f:v=>`${v.toFixed(2)} · φ 0.6, R 0.5`,fs:v=>v.toFixed(2),on:v=>setHero({tpsi:v}),t:'f'}]};
  let built=null;
  function build(){const m=HERO.mode==='train'?'compressor':HERO.mode;if(built===m)return;built=m;const d=$('#dsl');d.innerHTML='';{const TL={compressor:['Speed','Flow'],fan:['Speed','Flow'],centrifugal:['Speed','Sweep'],turbine:['Speed','Loading']}[m]||['Speed','Flow'];const a=$('.ph-tabs [data-t="n"]'),b=$('.ph-tabs [data-t="f"]');if(a)a.textContent=TL[0];if(b)b.textContent=TL[1];}sl=MODES[m]().map(o=>{const s=slider(d,o);s.el.dataset.t=o.t;if(o.id)s.inp.id='sl-'+o.id;return s});
    $$('.spanseg').forEach(e=>e.remove());const tb=$('.ph-tabs [data-t="s"]');if(tb)tb.remove();
    if(m==='fan'){const mk=()=>{const g=h('div',{class:'segs spanseg',role:'group','aria-label':'Blade height (span)'});['Hub','Mid','Tip'].forEach((t,i)=>g.append(h('button',{'aria-pressed':i===HERO.span,onclick:()=>{setHero({span:i});$$('.spanseg').forEach(G=>$$('button',G).forEach((b,j)=>b.setAttribute('aria-pressed',j===i)))}},t)));return g};
      $('.gwrap').append(mk());const g2=mk();g2.dataset.t='s';d.append(g2);sl.push({el:g2,show(){},inp:{id:''}});$('.ph-tabs').append(h('button',{'data-t':'s','aria-pressed':false},'Span'))}
    const bt=h('div',{class:'dbtns'});
    bt.append(h('button',{class:'ib',id:'motBtn','aria-pressed':!HERO.motion,onclick:()=>{STATE.rmUser=false;setHero({motion:!HERO.motion});$('#motBtn').setAttribute('aria-pressed',!HERO.motion);$('#motBtn span').textContent=HERO.motion?'Pause':'Play'},'aria-label':HERO.motion?'Pause the motion':'Play the motion',title:'Pause or play',html:`<svg class="ico" viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg><span>${HERO.motion?'Pause':'Play'}</span>`}),
      h('button',{class:'ib',onclick:()=>reset(),'aria-label':'Reset the stage',title:'Reset',html:'<svg class="ico" viewBox="0 0 24 24"><path d="M4 12a8 8 0 108-8H8M8 1v6h6" transform="translate(0 2)"/></svg><span>Reset</span>'}));
    const old=$('#deck>.dbtns');if(old)old.remove();$('#deck').append(bt);tabSel(tab);layoutCoach();}
  function tabSel(t){if(t==='s'&&!$('.ph-tabs [data-t="s"]'))t='f';tab=t;$$('.ph-tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));if(LAYOUT==='phone')sl.forEach(s=>s.el.style.display=s.el.dataset.t===t?'':'none');else sl.forEach(s=>s.el.style.display=s.el.dataset.t==='s'&&LAYOUT==='wide'?'none':'')}
  function gaugeDraw(val,lo,hi,arc,peak){const g=$('#gauge');g.innerHTML='';const cx=75,cy=78,R=64,ang=v=>Math.PI*(1-clamp((v-lo)/(hi-lo),0,1)),pt=(v,r)=>[cx+r*Math.cos(ang(v)),cy-r*Math.sin(ang(v))];
    const ap=(a,b,r)=>{const p1=pt(a,r),p2=pt(b,r);return `M${p1[0]} ${p1[1]}A${r} ${r} 0 0 1 ${p2[0]} ${p2[1]}`};
    sv('path',{d:ap(lo,hi,R),stroke:'#f4f1ea2e','stroke-width':8,fill:'none','stroke-linecap':'round'},g);
    if(arc)sv('path',{d:ap(arc[0],arc[1],R),stroke:'#2fbf71','stroke-width':8,fill:'none',opacity:.55,'stroke-linecap':'round'},g);
    for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4,a=pt(v,R-12),b=pt(v,R-6);sv('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#f4f1ea66','stroke-width':1.5},g)}
    if(peak!=null){const q=pt(peak,R-4),a=pt(peak,R+4),b=pt(peak,R-14);sv('line',{x1:cx,y1:cy,x2:q[0],y2:q[1],stroke:'#f4f1ea','stroke-width':2,'stroke-dasharray':'3 3',opacity:.55},g);sv('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#fff','stroke-width':3,'stroke-linecap':'round'},g)}
    const p=pt(val,R-4);sv('line',{x1:cx,y1:cy,x2:p[0],y2:p[1],stroke:'#ff4f00','stroke-width':3,'stroke-linecap':'round',class:'ndl'},g);sv('circle',{cx,cy,r:5,fill:'#ff4f00'},g);}
  function hud(svg,big){const m=HERO.mode==='train'?'compressor':HERO.mode;let V=[],U,dsw,lab;
    if(m==='compressor'){U=HS.U;V=[['V₁',HS.Vx,HS.Vt1,'#3f9cff'],['W₁',HS.Vx,HS.Vt1-U,'#ff4f00'],['V₂',HS.Vx,HS.Vt2,'#3f9cff',1],['W₂',HS.Vx,HS.Vt2-U,'#ff4f00',1]];dsw=[HS.Vt1,HS.Vt2,HS.Vx];lab=`work = ${fmt(U)} × ${fmt(HS.Vt2-HS.Vt1)} = ${(U*(HS.Vt2-HS.Vt1)/1000).toFixed(1)} kJ/kg`}
    else if(m==='fan'){const f=HS.fan;U=f.U;V=[['V₁',f.Vx,0,'#3f9cff'],['W₁',f.Vx,-U,'#ff4f00'],['V₂',f.Vx,f.Vt2,'#3f9cff',1],['W₂',f.Vx,f.Vt2-U,'#ff4f00',1]];dsw=[0,f.Vt2,f.Vx];lab=`${['hub','mid-span','tip'][HERO.span]}: U ${fmt(U)} m/s · M_rel ${f.M.toFixed(2)}`}
    else if(m==='centrifugal'){const c=HS.cen;U=HERO.U2;V=[['V₂',c.Vr2,c.Vt2,'#3f9cff'],['W₂',c.Vr2,c.Vt2-U,'#ff4f00']];dsw=null;lab=`exit: V_θ2 = ${fmt(c.Vt2)} m/s, slip σ ${c.sig.toFixed(3)}`}
    else {const t=HS.tur;U=t.U;V=[['V₂',t.Vx,t.k.vin*U,'#3f9cff'],['W₂',t.Vx,t.k.win*U,'#ff4f00'],['V₃',t.Vx,t.k.vout*U,'#3f9cff',1],['W₃',t.Vx,t.k.wout*U,'#ff4f00',1]];dsw=[t.k.vout*U,t.k.vin*U,t.Vx];lab=`work = ${fmt(U)} × ${fmt((t.k.vin-t.k.vout)*U)} = ${(t.w/1000).toFixed(0)} kJ/kg`}
    const mini=svg.dataset.mini==='1',r=svg.getBoundingClientRect(),W=r.width||(mini?76:210),H=r.height||(mini?58:150);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML='';
    const padX=mini?8:m==='turbine'?16:34,padT=mini?6:10,padB=mini?8:(big?70:46);let xs=[0],ys=[0];V.forEach(v=>{xs.push(v[2]);ys.push(v[1])});const mnx=Math.min(...xs),mxx=Math.max(...xs),mxy=Math.max(...ys);
    const s=Math.min((W-2*padX)/(mxx-mnx||1),(H-padT-padB)/(mxy||1)),ox=padX+((W-2*padX)-(mxx-mnx)*s)/2-mnx*s,oy=padT;
    const P_=(a,t)=>[ox+t*s,oy+a*s],L=[];
    if(dsw){const a=P_(dsw[2],dsw[0]),b=P_(dsw[2],dsw[1]);sv('line',{x1:a[0],y1:a[1]+(mini?4:7),x2:b[0],y2:b[1]+(mini?4:7),stroke:'#ffb14a','stroke-width':mini?4:6,'stroke-linecap':'round',opacity:.95},svg);
      if(!mini)L.push({t:'Δ swirl',x:(a[0]+b[0])/2,c:'#ffb14a',fix:1,w:62})}
    sv('line',{x1:ox,y1:oy,x2:ox,y2:oy+mxy*s,stroke:'#f4f1ea55','stroke-dasharray':'3 4'},svg);
    for(const v of V){const p=P_(v[1],v[2]);arrow(svg,ox,oy,p[0],p[1],v[3],{dash:v[4]?'5 4':null,w:mini?(v[4]?1.6:2):(v[4]?2:2.6)})}
    const w1=P_(V[1][1],V[1][2]),v1=P_(V[0][1],V[0][2]);arrow(svg,w1[0],w1[1],v1[0],v1[1],'#c9c5bd',{w:mini?1.6:2});
    if(!mini){/* labels: tips all sit on one line (same axial speed), so place V/W names in rows under it, first free row wins; Δ swirl goes last */
      const y0=oy+mxy*s,rowY=[y0+22,y0+39,y0+56].filter(y=>y<=H-(big?26:2)),placed=[{x:(w1[0]+v1[0])/2,y:w1[1]-8,w:14,h:18,t:'U',c:'#c9c5bd',up:1}];
      const hit=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+4&&Math.abs(a.y-b.y)<(a.h+b.h)/2;
      const put=(l,xs)=>{l.h=17;for(const y of rowY)for(const x0 of xs){const c=Object.assign({},l,{x:clamp(x0,l.w/2+1,W-l.w/2-1),y});if(!placed.some(q=>hit(q,c))){placed.push(c);return}}
        placed.push(Object.assign(l,{x:clamp(xs[0],l.w/2+1,W-l.w/2-1),y:rowY[rowY.length-1]}))};
      V.map(v=>({v,p:P_(v[1],v[2])})).sort((a,b)=>a.p[0]-b.p[0]).forEach(({v,p})=>put({t:v[0],w:v[0].length*9+6,c:v[3]==='#ff4f00'?'#ff9a66':'#9fd0ff'},[p[0],p[0]-10,p[0]+10,p[0]-20,p[0]+20]));
      for(const l of L){const span=dsw?Math.abs(P_(0,dsw[1])[0]-P_(0,dsw[0])[0])/2:0;put(Object.assign({},l),[l.x,l.x-span*.6,l.x+span*.6,l.x-span,l.x+span])}
      for(const l of placed)svt(svg,l.x,l.y,l.t,{fill:l.c,'text-anchor':'middle',class:l.fix?null:'mono','font-weight':l.fix?600:null,'paint-order':'stroke',stroke:'#0c0f14','stroke-width':3})}
    if(big){svt(svg,W/2,H-8,lab,{fill:'#f4f1eab8','text-anchor':'middle',class:'mono'})}
    return lab}
  function update(){build();const m=HERO.mode==='train'?'compressor':HERO.mode;let pr,lo=1,hi=1.8,arc=null,sub='',num='',chip=['working','ok'],cmx=0,cmw='',cmi='';
    if(m==='compressor'){pr=HS.PR;num=pr.toFixed(2)+'×';const sv_=P.stallVx(HERO.n);arc=[P.offDesign(HERO.n,250).PR,P.offDesign(HERO.n,sv_+.5).PR];
      sub=`${fmt((pr-1)*100)}% squeezed · ${fmt(HS.dT0)}\u00a0°C warmer`;const df=HS.DF;cmx=df/.8;
      chip=df>.6?['stalled','bad']:df>.45?['straining','warn']:df>=.3?['working','ok']:['coasting','idle'];
      const inc=HS.inc;cmi=Math.abs(inc)<.5?'air meets the blade head-on':`air meets the blade ${fmt(Math.abs(inc))}° ${inc>0?'steeper':'flatter'} than designed`;}
    else if(m==='fan'){const f=HS.fan;pr=f.FPR;hi=1.8;num=pr.toFixed(2)+'×';sub=`fan pressure ratio · ${f.M>=1?'supersonic':'subsonic'} here`;cmx=f.M/1.6;chip=f.M>1.4?['shock heavy','bad']:f.M>=1?['supersonic','warn']:['subsonic','ok'];cmi=`relative Mach ${f.M.toFixed(2)}`}
    else if(m==='centrifugal'){const c=HS.cen;pr=c.PR;hi=8;num=pr.toFixed(2)+'×';sub=`about ${fmt(c.dT0)} °C warmer · one wheel`;cmx=c.M2/1.6;chip=c.M2>1.05?['exit supersonic','bad']:c.M2>.95?['near sonic','warn']:['comfortable','ok'];cmi=`exit Mach ${c.M2.toFixed(2)}`}
    else{const t=HS.tur;pr=t.w/1000;lo=0;hi=800;num=fmt(pr)+' kJ/kg';sub=`power out per kg · efficiency ${(t.eta*100).toFixed(1)}%`;cmx=t.eta>=.9?.5*(.93-t.eta)/.03:t.eta>=.87?.5+.15*(.9-t.eta)/.03:.65+.35*Math.min(1,(.87-t.eta)/.04);chip=t.eta>.9?['efficient','ok']:t.eta>.87?['working hard','warn']:['lossy','bad'];cmi=`rotor turns gas ${fmt(t.eR)}°`}
    let peak=null,gp='';if(m==='compressor'&&HS.stalled){peak=arc[1];gp=`peak ${peak.toFixed(2)} · ${fmt((pr/peak-1)*100)}%`}
    gaugeDraw(pr,lo,hi,arc,peak);const gk=$('#gpk');gk.textContent=gp;gk.classList.toggle('on',!!gp);$('#gnum').textContent=num;$('#gnum').classList.toggle('long',num.length>6);$('#pgnum').textContent=num;$('#pgnum').classList.toggle('long',num.length>6);$('.gwrap').classList.toggle('fan',m==='fan');$('#gsub').textContent=sub;$('#gauge').setAttribute('aria-label',`Gauge: ${num}. ${sub}`);
    $('#cmk').style.left=clamp(cmx*100,0,100)+'%';$('#cmw').textContent=chip[0];$('#cmi').textContent=cmi;const pc=$('#pchip');pc.textContent=LAYOUT==='phone'?(m==='fan'?'M '+HS.fan.M.toFixed(2):{'working hard':'hard','near stall':'near stall'}[chip[0]]||chip[0]):chip[0];pc.title=chip[0];pc.className='cchip '+chip[1];
    $('#cm .bar').style.background=m==='compressor'?'':m==='turbine'?'linear-gradient(90deg,var(--ok) 0 50%,var(--warn) 50% 65%,var(--bad) 65%)':'linear-gradient(90deg,var(--ok) 0 59%,var(--warn) 59% 66%,var(--bad) 66%)';
    hud($('#hud'));if($('#bigtri').classList.contains('on'))hud($('#bigsvg'),true);miniDraw();insight();sl.forEach(s=>s.show());}
  function miniDraw(){const b=$('#mini');if(LAYOUT!=='phone')return;b.innerHTML='';const s=sv('svg',{},b);s.dataset.mini='1';const r=hud.call(null,s);b.insertAdjacentHTML('beforeend','<svg class="exp" viewBox="0 0 16 16"><path d="M9 2h5v5M7 14H2V9M14 2L9.5 6.5M2 14l4.5-4.5"/></svg>');b.setAttribute('aria-label','Velocity triangle. '+r+'. Tap to enlarge.')}
  let lastIns='';function insight(){const m=HERO.mode;let t='';
    if(m==='compressor'||m==='train'){const d=Math.abs(HS.phi/.55-1);if(HS.stalled)t='Stalled. The air has let go of the blades, exactly like a wing flown too slowly. Pressure collapses.';
      else if(HERO.n>1.005)t='Work goes with blade speed squared. 5% more rpm, about 10% more work.';else if(HERO.n<.7)t='Slow blades, gentle squeeze. Pressure rise scales with speed squared.';
      else if(HS.DF>=.45)t='Less air through, so it hits the blades at a steeper angle. They bite harder. Pressure goes up.';else if(HS.inc<-6)t='Too much air. The blades hardly turn it, so they hardly squeeze it.';
      else if(d<.03&&Math.abs(HERO.n-1)<.005)t='Each blade is a small wing. Here it meets the air head-on and adds about 29 °C and 35% more pressure.';
      else t=HS.inc>0?'A little less air: the blades bite a little harder and squeeze a little more.':'A little more air: the blades turn it less, so the squeeze eases.';}
    else if(m==='fan')t=HS.fan.M>=1?`At the ${['hub','middle','tip'][HERO.span]} the blade meets the air faster than sound (Mach ${HS.fan.M.toFixed(2)}). A shock does the squeezing here.`:`At the ${['hub','middle','tip'][HERO.span]} the blade moves at ${fmt(HS.fan.U)} m/s and meets the air at ${fmt(HS.fan.b1)}°. Every height is a different runner in the same rain.`;
    else if(m==='centrifugal')t=`Half of this pressure rise is a salad spinner: whirling the air outwards. Backsweep ${HERO.bs}° gives ψ ${HS.cen.psi.toFixed(2)} and PR ${HS.cen.PR.toFixed(2)}.`;
    else t=`Hot gas runs downhill: the vanes fling it sideways at ${fmt(HS.tur.a2)}°, the rotor turns it back ${fmt(HS.tur.eR)}° and keeps ${fmt(HS.tur.w/1000)} kJ per kg.`;
    /* a lesson's scene speaks first: its own line stays until the learner moves a slider, then the live state takes over */
    const sc=SCENES[CUR_SCENE];if(sc&&sc.ins&&window.STAGE&&STAGE.g3&&STAGE.g3.on&&STATE.route!=='home'&&(HERO.mode!=='compressor'||!HS.stalled)&&insSig()===INS_SIG)t=sc.ins;
    const coach=STATE.route==='home'&&!touched&&HERO.mode==='compressor';if(coach)t='Drag the Air flow slider down. Watch the gauge.';
    if(t!==lastIns){lastIns=t;const el=$('#insight');el.textContent=t;el.classList.toggle('coach',coach)}}
  function reset(){const s=SCENES[CUR_SCENE]||{};setHero({n:1,vx:165,fanVx:170,U2:500,bs:30,tU:450,tpsi:1.4,frame:'ground'});built=null;build();STAGE.fly(s,true)}
  function layout(){built=null;build();update()}
  return {update,layout,tabSel,hud,reset,get sliders(){return sl},build:()=>{built=null;build()}};})();
/* ---------- coach mark, ghost drag, reveal ---------- */
let idleT=null,ghostDone=false,touched=false,revealed=false,ghosting=false,revT=null;
function userTouch(){if(!ghosting){const first=!touched;touched=true;hideCoach();if(ghostDone)showReveal();if(first){DECK.update&&DECK.update()}if(first&&!$('#app').classList.contains('engaged')){$('#app').classList.add('engaged');if(STATE.route==='home'&&window.STAGE)setTimeout(()=>{STAGE.resize();STAGE.fly(SCENES[CUR_SCENE]||SCENES.welcome,true)},50)}}}
/* the coach words live in the insight line; the pulsing ring sits around the slider track only, so no label is ever covered */
function layoutCoach(){const c=$('#coach'),inp=$('#sl-flow');if(!inp||STATE.route!=='home'||touched||HERO.mode!=='compressor'||inp.offsetParent===null||(LAYOUT!=='wide'&&STATE.snap==='full')){c.className='';return}
  const r=inp.getBoundingClientRect();c.style.left=(r.left-4)+'px';c.style.top=(r.top+r.height/2-15)+'px';c.style.width=(r.width+8)+'px';c.style.height='30px';c.className='on'}
function hideCoach(){$('#coach').className=''}
function startIdle(){clearTimeout(idleT);if(RM()||touched)return;idleT=setTimeout(ghost,6000)}
function ghost(){if(touched||RM()||STATE.route!=='home'||HERO.mode!=='compressor')return;ghosting=true;const v0=165,v1=P_VX345,t0=performance.now(),D=3600;
  (function step(now){if(touched){ghosting=false;return}const u=Math.min(1,(now-t0)/D),k=u<.5?u*2:2-u*2,e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,v=Math.round(lerp(v0,v1,e));
    setHero({vx:v});const s=DECK.sliders.find(s=>s.inp.id==='sl-flow');if(s)s.set(v);if(u<1)requestAnimationFrame(step);else{ghosting=false;ghostDone=true}})(t0)}
const P_VX345=PHY.vxForFlow(1,34.5);
/* the reveal waits 1.5 s so the stall plays unobstructed, then appears at the top of the lesson sheet (never over the stage or the deck) */
function showReveal(){if(revealed||revT||STATE.route!=='home')return;revT=setTimeout(()=>{revT=null;if(revealed||STATE.route!=='home')return;revealed=true;mountReveal();
  const sb=$('#sbody');sb.scrollTo({top:0,behavior:RM()?'auto':'smooth'});if(LAYOUT!=='wide'&&STATE.snap==='peek')setSnap('half')},RM()?200:1500)}
const REV_EL=document.getElementById('reveal');
function mountReveal(){const r=REV_EL,sin=$('#sin');if(!revealed||r.dataset.closed||STATE.route!=='home'||!sin)return;r.hidden=false;sin.prepend(r)}
function hideReveal(){const r=REV_EL;r.hidden=true;r.dataset.closed=1;clearTimeout(revT);revT=null}
HLIS.push(()=>{if(HS.stalled&&!ghosting&&touched)showReveal()});
