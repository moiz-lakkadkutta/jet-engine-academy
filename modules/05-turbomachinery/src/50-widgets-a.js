/* ================= widgets A: m1-m3 ================= */
const R2D=PHY.deg,rad=PHY.rad;
/* shared cascade kit: blade path from the section generator. x right = axial, screen up = direction of rotation */
function bladePath(chi1,chi2,cx,tmax,x0,y0,s){const sc=PHY.section(chi1,chi2,cx,tmax),cy=sc.cam.reduce((a,p)=>a+p[1],0)/sc.cam.length,cxm=cx/2;
  const P=p=>`${(x0+(p[0]-cxm)*s).toFixed(1)} ${(y0-(p[1]-cy)*s).toFixed(1)}`;return {d:'M'+sc.up.map(P).join('L')+'L'+sc.lo.slice().reverse().map(P).join('L')+'Z',sc,cy,cxm,
  le:[x0-cxm*s,y0+cy*s],te:[x0+(cx-cxm)*s,y0-(sc.cam[sc.cam.length-1][1]-cy)*s]}}
function cascade(g,o){/* o: rows [{chi1,chi2,x,pitch,cx,t,fill,stroke,count}] H */const out=[];for(const r of o.rows){for(let k=-r.count;k<=r.count;k++){const y=o.yc+k*r.pitch+(r.off||0);const b=bladePath(r.chi1,r.chi2,r.cx,r.t,r.x,y,1);
  sv('path',{d:b.d,fill:r.fill,stroke:r.stroke||'none','stroke-width':1,opacity:r.op||1},g);out.push(b)}}return out}
/* shared velocity-triangle panel: tris=[{v,w,l,t}] (tangential in units of U, axial phi). V and W share an origin; U joins their tips. Labels sit right of the tips. */
function triPanel(svg,px,py,pw,ph,c,phi,tris){sv('rect',{x:px,y:py,width:pw,height:ph,rx:12,fill:c.tile,opacity:.55},svg);
  const n=tris.length,span=(a,b)=>Math.max(0,a,b)-Math.min(0,a,b),sc=Math.min((ph-64)/Math.max(...tris.map(q=>span(q.v,q.w)),.5),(pw/n-78)/Math.max(phi,.2));
  tris.forEach((q,i)=>{const cx=px+pw*(i+.5)/n,top=Math.max(0,q.v,q.w),oy=py+26+top*sc,ox=cx-phi*sc/2-14,tx=ox+phi*sc;
    sv('line',{x1:ox,y1:oy,x2:tx+24,y2:oy,stroke:c.line,'stroke-dasharray':'3 4'},svg);
    arrow(svg,ox,oy,tx,oy-q.v*sc,c.cold,{w:2.6});arrow(svg,ox,oy,tx,oy-q.w*sc,c.acc,{w:2.6});
    sv('line',{x1:tx,y1:oy-q.v*sc,x2:tx,y2:oy-q.w*sc,stroke:c.metal,'stroke-width':2,'stroke-dasharray':'5 4'},svg);
    const lab=(y,t,col)=>svt(svg,tx+8,y+5,t,{fill:col,class:'mono','font-weight':600,'paint-order':'stroke',stroke:c.surf,'stroke-width':4});
    let yv=oy-q.v*sc,yw=oy-q.w*sc;if(Math.abs(yv-yw)<18){const m=(yv+yw)/2,sg=yv<yw?-1:1;yv=m+sg*9;yw=m-sg*9}
    lab(yv,'V'+q.l,c.cold);lab(yw,'W'+q.l,c.acc);if(Math.abs(q.v-q.w)*sc>44)svt(svg,tx+8,oy-(q.v+q.w)/2*sc+5,'U',{fill:c.metal,class:'mono'});
    svt(svg,cx,py+ph-12,q.t,{fill:c.ink2,'text-anchor':'middle'})})}
/* ---------- W1a rain runner (B rebuild: runner frame + blade frame, triangle panel with in-place labels) ---------- */
WID.reg.W1a=el=>{const fr=frame(el,{title:'Rain runner',job:'Run through the rain. Then tilt the umbrella to stay dry.',predict:['You double your speed from 4 to 8 m/s. The rain\'s angle...',['doubles','less than doubles','more than doubles'],1]});
  let run=0,tilt=0,blade=false,seen4=false,seen8=false,ph=0,L={};const svg=sv('svg',{role:'img','aria-label':'A runner in falling rain with the velocity triangle of the rain'},fr.vis);const streaks=[];for(let i=0;i<54;i++)streaks.push([Math.random(),Math.random()]);
  const sR=slider(fr.ctl,{l:'Your speed',min:0,max:10,step:.5,v:0,f:v=>`${v.toFixed(1)} m/s`,on:v=>{run=v;if(v===4)seen4=true;if(v===8)seen8=true;draw();chk()}});
  const sT=slider(fr.ctl,{l:'Umbrella tilt',min:-10,max:60,step:1,v:0,f:v=>`${v}°`,on:v=>{tilt=v;draw()}});
  const lab=()=>{sR.el.querySelector('.ln').textContent=blade?'Blade speed':'Your speed';sT.el.querySelector('.ln').textContent=blade?'Blade nose angle':'Umbrella tilt';sT.inp.setAttribute('aria-label',blade?'Blade nose angle':'Umbrella tilt');sR.inp.setAttribute('aria-label',blade?'Blade speed':'Your speed')};
  const mb=h('button',{class:'btn-o',type:'button',onclick:()=>{blade=!blade;mb.textContent=blade?'Back to the runner':'Now make it a blade';lab();draw()}},'Now make it a blade');fr.foot.append(mb);
  fr.reset(()=>{sR.set(0);sT.set(0);run=0;tilt=0;blade=false;mb.textContent='Now make it a blade';lab();fr.unaha();draw()});
  function chk(){if(seen4&&seen8)fr.aha('It less than doubles: 26.6° at 4 m/s, 45° at 8 m/s. The angle is a tangent: it is set by the **ratio** of two speeds, your speed over the rain\'s. That ratio, turned upside down, will be the flow coefficient φ.')}
  function tri(g,x,y,w,hh,c,ang){/* velocity triangle with labels outside the shape */
    sv('rect',{x,y,width:w,height:hh,rx:14,fill:c.tile,opacity:.7},g);
    svt(g,x+14,y+24,blade?'What the blade feels':'What you feel',{fill:c.ink2,'font-weight':600});
    if(!blade){const s=Math.min((w-220)/10,(hh-84)/8),A=[x+Math.min(w-104,Math.max(w*.6,10*s+120)),y+46],B=[A[0],A[1]+8*s],C=[B[0]-run*s,B[1]];
      arrow(g,A[0],A[1],B[0],B[1],c.cold,{w:3});svt(g,A[0]+10,(A[1]+B[1])/2-2,'V',{fill:c.cold,class:'mono','font-weight':700});svt(g,A[0]+10,(A[1]+B[1])/2+16,'rain, ground',{fill:c.cold});
      if(run>0){arrow(g,A[0],A[1],C[0],C[1],c.acc,{w:3});arrow(g,C[0],C[1],B[0],B[1],c.metal,{w:2.4});
        const mx=(A[0]+C[0])/2,my=(A[1]+C[1])/2,n=Math.hypot(run,8),nx=-8/n,ny=-run/n;svt(g,mx+nx*16,my+ny*16-4,'W',{fill:c.acc,class:'mono','font-weight':700,'text-anchor':'end'});svt(g,mx+nx*16,my+ny*16+14,'rain you feel',{fill:c.acc,'text-anchor':'end'});
        svt(g,(B[0]+C[0])/2,B[1]+22,'U  your speed',{fill:c.ink2,'text-anchor':'middle'});
        const r=30,a=rad(ang);sv('path',{d:`M${A[0]} ${A[1]+r}A${r} ${r} 0 0 1 ${A[0]-r*Math.sin(a)} ${A[1]+r*Math.cos(a)}`,fill:'none',stroke:c.ink,'stroke-width':1.6},g);
        svt(g,A[0]-8,A[1]-8,ang.toFixed(1)+'°',{fill:c.ink,class:'mono','font-weight':600,'text-anchor':'end'})}
      else svt(g,x+14,y+hh-16,'Standing still: straight down',{fill:c.ink2});}
    else{const s=Math.min((w-230)/8,(hh-80)/10),A=[x+Math.max(160,(w-8*s)/2),y+50],B=[A[0]+8*s,A[1]],C=[B[0],B[1]+run*s];
      arrow(g,A[0],A[1],B[0],B[1],c.cold,{w:3});svt(g,(A[0]+B[0])/2,A[1]-10,'V  air, ground',{fill:c.cold,'text-anchor':'middle'});
      if(run>0){arrow(g,A[0],A[1],C[0],C[1],c.acc,{w:3});arrow(g,C[0],C[1],B[0],B[1],c.metal,{w:2.4});svt(g,B[0]+10,(B[1]+C[1])/2+5,'U  blade',{fill:c.ink2});
        const n=Math.hypot(run,8),mx=(A[0]+C[0])/2,my=(A[1]+C[1])/2;svt(g,mx-run/n*14,my+8/n*14+12,'W  air the blade feels',{fill:c.acc,'text-anchor':'end'});
        const r=30,a=rad(ang);sv('path',{d:`M${A[0]+r} ${A[1]}A${r} ${r} 0 0 1 ${A[0]+r*Math.cos(a)} ${A[1]+r*Math.sin(a)}`,fill:'none',stroke:c.ink,'stroke-width':1.6},g);
        svt(g,A[0]-8,A[1]+5,ang.toFixed(1)+'°',{fill:c.ink,class:'mono','font-weight':600,'text-anchor':'end'})}}}
  function draw(){const W=fr.W(),c=COL(),side=W>=640,sw=side?Math.round(W*.56):W,SH=side?300:250,TH=side?300:210,H=side?SH:SH+TH+10;svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML='';
    const ang=R2D(Math.atan(run/8)),sp=Math.hypot(8,run),off=tilt-ang,dry=Math.abs(off)<5;
    const cp=sv('clipPath',{id:'w1aclip'},svg);sv('rect',{x:0,y:0,width:sw,height:SH,rx:14},cp);const scene=sv('g',{'clip-path':'url(#w1aclip)'},svg);
    sv('rect',{x:0,y:0,width:sw,height:SH,rx:14,fill:c.tile,opacity:.35},scene);
    const fx=Math.round(sw*.42),fy=SH-86;L={hx:fx+18,hy:fy-40};
    if(!blade){// rain in the runner's frame: velocity (-run, 8)
      const k=22,ux=-run/sp,uy=8/sp;for(const s of streaks){const X=(((s[0]*sw*1.4-ph*run*k)%(sw*1.4))+sw*1.4)%(sw*1.4)-sw*.2,Y=(s[1]*SH+ph*8*k)%SH;sv('line',{x1:X,y1:Y,x2:X-ux*16,y2:Y-uy*16,stroke:c.cold,'stroke-width':1.8,opacity:.55,'stroke-linecap':'round'},scene)}
      sv('line',{x1:0,y1:fy+18,x2:sw,y2:fy+18,stroke:c.line,'stroke-width':2},scene);
      const g=sv('g',{stroke:c.ink,'stroke-width':4,'stroke-linecap':'round',fill:'none'},scene),lean=run*1.6,leg=Math.sin(ph*(4+run))*run*2.2;
      sv('circle',{cx:fx+lean*.6,cy:fy-78,r:11,fill:c.ink,stroke:'none'},g);sv('path',{d:`M${fx+lean*.5} ${fy-66}L${fx} ${fy-20}M${fx} ${fy-20}L${fx-8-leg} ${fy+14}M${fx} ${fy-20}L${fx+8+leg} ${fy+14}M${fx+lean*.45} ${fy-58}L${fx+18} ${fy-40}`},g);
      const u=sv('g',{transform:`rotate(${tilt} ${L.hx} ${L.hy})`,style:'cursor:grab',class:'umb'},scene);sv('line',{x1:L.hx,y1:L.hy,x2:L.hx,y2:L.hy-62,stroke:c.ink,'stroke-width':3},u);
      sv('path',{d:`M${L.hx-46} ${L.hy-56}Q${L.hx} ${L.hy-98} ${L.hx+46} ${L.hy-56}Z`,fill:c.acc},u);sv('circle',{cx:L.hx,cy:L.hy-62,r:26,fill:'transparent'},u);
      if(!dry&&run>0)for(let i=0;i<8;i++)sv('circle',{cx:fx-6+((i*37)%16)+lean*.4,cy:fy-72+i*9,r:3.4,fill:c.cold},scene);
      if(run>0){sv('path',{d:`M${fx-40} ${fy+30}h-${18+run*3}`,stroke:c.ink3,'stroke-width':2,'stroke-linecap':'round'},scene)}
      svt(scene,14,SH-14,dry?(run>0?'Dry! Umbrella points into the rain you feel':'Dry. Now start running'):off>0?`Wet: tilted ${Math.abs(off).toFixed(0)}° too far`:`Wet: tilt ${Math.abs(off).toFixed(0)}° more`,{fill:dry?c.ok:c.warn,'font-weight':600,'paint-order':'stroke',stroke:c.surf,'stroke-width':4});}
    else{// riding the blade: blades still, air streams along W
      const ux=8/sp,uy=run/sp,k=26;for(const s of streaks){const X=(((s[0]*sw*1.3+ph*8*k)%(sw*1.3))+sw*1.3)%(sw*1.3)-sw*.15,Y=(((s[1]*SH*1.3+ph*run*k)%(SH*1.3))+SH*1.3)%(SH*1.3)-SH*.15;sv('line',{x1:X,y1:Y,x2:X-ux*18,y2:Y-uy*18,stroke:c.cold,'stroke-width':1.8,opacity:.5,'stroke-linecap':'round'},scene)}
      const pitch=Math.min(78,SH/3.4),cx=Math.min(110,sw*.34),yc=SH/2-10;for(let j=-2;j<=2;j++){const y=yc+j*pitch;if(y<-40||y>SH+40)continue;const b=bladePath(-tilt,-tilt*.45,cx,.09,fx,y,1);sv('path',{d:b.d,fill:c.metal,stroke:c.ink3,'stroke-width':1},scene);
        if(!dry&&run>0&&y>10&&y<SH-30){const lx=b.le[0],ly=b.le[1],sgn=off>0?1:-1;for(let q=0;q<3;q++)sv('circle',{cx:lx+18+q*16,cy:ly+sgn*(6+q*3)-(sgn>0?0:0)+(off>0?4:-10),r:5+q*1.5,fill:'none',stroke:c.bad,'stroke-width':1.6,opacity:.8},scene)}}
      arrow(scene,sw-26,SH*.62,sw-26,SH*.62-52,c.metal,{w:3});svt(scene,sw-34,SH*.62-24,'blades move',{fill:c.ink2,'text-anchor':'end'});
      svt(scene,14,SH-14,run===0?'Blades still: air comes straight on':dry?'Head-on: the air slides on smoothly':`Off by ${Math.abs(off).toFixed(0)}°: the flow trips (stall)`,{fill:run===0||dry?c.ok:c.bad,'font-weight':600,'paint-order':'stroke',stroke:c.surf,'stroke-width':4});}
    tri(svg,side?sw+10:0,side?0:SH+10,side?W-sw-10:W,TH,c,ang);
    fr.chips([['rain angle you feel',`${ang.toFixed(1)}°`],['speed you feel',`${sp.toFixed(2)} m/s`],blade?['blade meets air',dry?'head-on':`${off.toFixed(0)}° off`,dry?'ok':run>0?'bad':'']:['umbrella',dry?'dry':'wet',dry?'ok':run>0?'warn':'']]);}
  let dragging=false;svg.addEventListener('pointerdown',e=>{if(!blade&&e.target.closest('.umb')){dragging=true;svg.setPointerCapture(e.pointerId)}});
  svg.addEventListener('pointermove',e=>{if(!dragging)return;const r=svg.getBoundingClientRect();const a=R2D(Math.atan2(e.clientX-r.left-L.hx,-(e.clientY-r.top-L.hy)));sT.set(clamp(Math.round(a),-10,60),true)});
  svg.addEventListener('pointerup',()=>dragging=false);svg.style.touchAction='pan-y';
  fr.onResize=draw;draw();if(!RM())fr.tick(dt=>{ph+=Math.min(dt,.05);draw()});return fr;};
/* ---------- W1b close the triangle ---------- */
WID.reg.W1b=el=>{const fr=frame(el,{title:'Close the triangle',job:'The blade moves at U. The air arrives as V₁. Drag the orange arrow to show what the blade feels.',cap:'Linked to the stage: U and V₁ come from the flight deck.'});
  let round=0,tip=null,closed=false,pred=null;const svg=sv('svg',{role:'img','aria-label':'Triangle builder'},fr.vis);svg.style.touchAction='none';
  const sA=slider(fr.ctl,{l:'Angle of W',min:-80,max:80,step:1,v:0,f:v=>`${v}°`,on:()=>fromSl()}),sL=slider(fr.ctl,{l:'Length of W',min:50,max:400,step:1,v:200,f:v=>`${v} m/s`,on:()=>fromSl()});
  const prow=h('div',{class:'pred',style:'display:none'});fr.vis.before(prow);
  fr.reset(()=>{round=0;start()});
  function state(){if(round<2)return HS;const vx=PHY.vxForFlow(HERO.n,30);return PHY.offDesign(HERO.n,vx)}
  function target(){const s=state();return round===1?{V:[s.Vx,s.Vt2],U:s.U,name:'2'}:{V:[s.Vx,s.Vt1],U:s.U,name:'1'}}
  function start(){closed=false;tip=null;fr.unaha();sA.set(0);sL.set(200);prow.style.display='none';
    if(round===2){prow.style.display='';prow.innerHTML='';prow.append(h('div',{class:'k'},'Predict first'),h('p',{class:'q'},'Now the flow is reduced to 30 kg/s. Does W₁ get steeper or shallower?'));const os=h('div',{class:'os'});['steeper','shallower'].forEach((t,i)=>os.append(h('button',{class:'btn-o',onclick:()=>{pred=i;prow.innerHTML=`<p class="said">You predicted "${t}". Drag W₁ again.</p>`}},t)));prow.append(os)}draw()}
  let sc=1,ox=0,oy=0;
  function draw(){const W=fr.W(),H=W<480?400:Math.round(Math.min(420,Math.max(320,W*.7))),c=COL(),T=target();svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML='';
    // axial right, tangential up. scale to fit V and U
    {const top=Math.max(T.V[1],0,(T.V[1]-T.U)*.6+T.U),bot=Math.min(T.V[1]-T.U,0);sc=Math.min((W-170)/Math.max(T.V[0],60),(H-124)/Math.max(top-bot,60));ox=Math.max(40,(W-T.V[0]*sc)/2-50);oy=40+top*sc;}
    const P=(a,t)=>[ox+a*sc,oy-t*sc],v=P(T.V[0],T.V[1]),wGoal=P(T.V[0],T.V[1]-T.U);
    sv('line',{x1:ox,y1:oy,x2:W-10,y2:oy,stroke:c.line,'stroke-dasharray':'4 4'},svg);svt(svg,W-12,oy+20,'axial',{fill:c.ink3,'text-anchor':'end'});
    arrow(svg,ox,oy,v[0],v[1],c.cold,{w:3});{const dx=v[0]-ox,dy=v[1]-oy,L=Math.hypot(dx,dy)||1;svt(svg,(ox+v[0])/2+dy/L*22,(oy+v[1])/2-dx/L*22+5,'V'+sub(T.name)+' ground',{fill:c.cold,class:'mono','text-anchor':'middle','font-size':15,'font-weight':600,'paint-order':'stroke',stroke:c.surf,'stroke-width':4})}
    sv('circle',{cx:ox,cy:oy,r:4,fill:c.ink},svg);
    const tp=tip||P(T.V[0]*.45,(T.V[1]-T.U)*.6);
    // U drawn from the tip of W towards where V should be
    const uT=[tp[0],tp[1]-T.U*sc];arrow(svg,tp[0],tp[1],uT[0],uT[1],c.metal,{w:2.6});svt(svg,tp[0]+10,(tp[1]+uT[1])/2+5,'U blade',{fill:c.ink2,class:'mono','paint-order':'stroke',stroke:c.surf,'stroke-width':4});
    if(!closed)sv('line',{x1:uT[0],y1:uT[1],x2:v[0],y2:v[1],stroke:c.bad,'stroke-width':2,'stroke-dasharray':'4 4'},svg);
    arrow(svg,ox,oy,tp[0],tp[1],closed?c.ok:c.acc,{label:'W'+sub(T.name)+(closed?' blade feels':''),side:1,off:34,halo:c.surf,w:3});
    const gap=Math.hypot(uT[0]-v[0],uT[1]-v[1])/sc;svt(svg,12,H-12,closed?'V = W + U. The triangle closes.':gap<40?'Nearly there':'Drag the orange dot until the red gap vanishes',{fill:closed?c.ok:gap<40?c.warn:c.ink2,'font-weight':600});
    const hnd=sv('circle',{cx:tp[0],cy:tp[1],r:22,fill:c.acc,'fill-opacity':.22,stroke:c.acc,'stroke-width':2,class:'hnd',style:'cursor:grab'},svg);
    fr.chips([['round',`${round+1} of 3`],['gap',closed?'closed':`${fmt(Math.hypot(uT[0]-v[0],uT[1]-v[1])/sc)} m/s`,closed?'ok':'']]);}
  const sub=n=>n==='1'?'₁':'₂';
  function trySnap(){const T=target(),g=[ox+T.V[0]*sc,oy-(T.V[1]-T.U)*sc];if(Math.hypot(tip[0]-g[0],tip[1]-g[1])<(fromKb?9:12)){tip=g;closed=true;draw();STAGE.flash&&STAGE.flash();
      const msgs=['Closed. V = W + U. You will draw this triangle for the rest of your career. Now the outlet: round 2.','Closed again: the outlet triangle. Notice W₂ is shorter than W₁: the rotor slowed the relative flow. Round 3 next.',
        `Steeper. ${pred===0?'You called it.':'Less flow tilts the rain more.'} At 30 kg/s the blade feels the air arriving at ${fmt(state().b1,1)}°, against 50.2° at design. That is the road to stall.`];
      fr.aha(msgs[round]);if(round<2){const b=h('button',{class:'btn-p',style:'margin-top:8px'},round===0?'Round 2: the outlet':'Round 3: less flow');b.onclick=()=>{round++;start()};fr.res.append(h('div',{},b))}}}
  let fromKb=false;
  function fromSl(){const a=rad(sA.get()),L=sL.get();tip=[ox+L*Math.cos(a)*sc,oy-L*Math.sin(a)*sc];closed=false;fromKb=true;trySnap();if(!closed)draw()}
  let drag=false;svg.addEventListener('pointerdown',e=>{drag=true;svg.setPointerCapture(e.pointerId);move(e)});svg.addEventListener('pointermove',e=>{if(drag)move(e)});svg.addEventListener('pointerup',()=>drag=false);
  function move(e){if(closed)return;const r=svg.getBoundingClientRect();tip=[e.clientX-r.left,e.clientY-r.top];fromKb=false;trySnap();if(!closed)draw()}
  HLIS.push(()=>{if(!closed&&el.isConnected)draw()});fr.onResize=()=>{tip=null;draw()};start();return fr;};
/* ---------- W1c fan blade from published numbers ---------- */
WID.reg.W1c=el=>{const fr=frame(el,{title:'Fan blade from published numbers',job:'Pick a real fan. Find what the blade feels at the root, the middle and the tip.',cap:'All values "about". Sources: EASA/FAA type-certificate data sheets for 100% N1 speeds; manufacturer fan diameters. Inlet 288 K, no inlet swirl.'});
  const PR={'CFM56-7B (737NG)':[1.55,5175],'LEAP-1A (A320neo)':[1.98,3856],'GE90-115B (777)':[3.25,2355]};let D=1.55,N=5175,ht=.3,Vx=170,FPR=1.65,step2=false;el.classList.add('bstick');
  const svg=sv('svg',{role:'img'},fr.vis);const pre=h('div',{style:'display:flex;flex-wrap:wrap;gap:6px;margin:0 0 6px'});fr.ctl.before(pre);
  for(const k in PR)pre.append(h('button',{class:'btn-o',type:'button',onclick:()=>{[D,N]=PR[k];sD.set(D);sN.set(N);draw();setScene('fan',true)}},k));
  const sD=slider(fr.ctl,{l:'Diameter',min:.5,max:3.5,step:.01,v:D,f:v=>`${v.toFixed(2)} m`,on:v=>{D=v;draw()}}),sN=slider(fr.ctl,{l:'Speed',min:1000,max:8000,step:5,v:N,f:v=>`${fmt(v)} rpm`,on:v=>{N=v;draw()}});
  const sH=slider(fr.ctl,{l:'Hub/tip ratio',min:.25,max:.5,step:.01,v:ht,f:v=>v.toFixed(2),on:v=>{ht=v;draw()}}),sV=slider(fr.ctl,{l:'Axial speed',min:120,max:220,step:1,v:Vx,f:v=>`${v} m/s`,on:v=>{Vx=v;draw()}});
  const s2=h('div',{});fr.ctl.after(s2);const b2=h('button',{class:'btn-o',type:'button',style:'margin-top:8px',onclick:()=>{step2=true;b2.remove();sF.el.style.display='';draw()}},'Second step: how much swirl must it add?');s2.append(b2);
  const sF=slider(s2,{l:'Fan pressure ratio',min:1.2,max:1.8,step:.01,v:FPR,f:v=>`${v.toFixed(2)} (efficiency 0.90)`,on:v=>{FPR=v;draw()}});sF.el.style.display='none';
  fr.reset(()=>{D=1.55;N=5175;ht=.3;Vx=170;FPR=1.65;[sD,sN,sH,sV,sF].forEach((s,i)=>s.set([D,N,ht,Vx,FPR][i]));fr.unaha();draw()});
  function draw(){const f=PHY.fan(D,N,ht,Vx,FPR),c=COL(),W=fr.W(),H=step2?396:376;svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML='';
    const rows=[f.tip,f.mid,f.hub],names=['tip','65% span','hub'],cw=W<480?112:140,bx=cw+48,ax0=bx+58;
    svt(svg,bx,18,'blade',{fill:c.ink3,'text-anchor':'middle'});svt(svg,ax0,18,'what it feels',{fill:c.ink3});
    rows.forEach((r,i)=>{const y=86+i*100,sup=r.M>=1;if(sup)sv('rect',{x:4,y:y-48,width:W-8,height:96,rx:12,fill:c.warm,opacity:.13},svg);
      svt(svg,12,y-26,names[i],{fill:c.ink,'font-weight':600});svt(svg,12,y-7,`U ${fmt(r.U)} m/s`,{fill:c.ink2,class:'mono'});
      svt(svg,12,y+12,`β₁ ${r.b1.toFixed(1)}°`,{fill:c.ink,class:'mono'});svt(svg,12,y+31,`M_rel ${r.M.toFixed(2)}`,{fill:sup?c.warn:c.ink2,class:'mono'});
      if(step2)svt(svg,12,y+50,`swirl ${fmt(r.swirl)} m/s`,{fill:r.swirl>1.2*r.U?c.bad:c.ink2,class:'mono','font-size':14});
      sv('line',{x1:cw,y1:y-40,x2:cw,y2:y+40,stroke:c.line},svg);
      const cam=i===2?40:i===1?14:5,stg=r.b1-cam/2,cxa=Math.max(14,62*Math.cos(rad(stg)));const b=bladePath(-r.b1,-r.b1+cam,cxa,.07,bx,y,1);sv('path',{d:b.d,fill:c.metal,stroke:c.ink3,'stroke-width':.8},svg);
      // triangle: axial right, blade moves up, so W1 = (Vx, -U) points down-right. Same scale on both axes.
      const room=Math.max(40,W-ax0-56),s2=Math.min(80/Math.max(r.U,1),room/Math.max(Vx,1)),ay=y-r.U*s2/2,tx=ax0+Vx*s2,ty=ay+r.U*s2;
      arrow(svg,ax0,ay,tx,ay,c.cold,{w:2.4});arrow(svg,ax0,ay,tx,ty,c.acc,{w:2.6});arrow(svg,tx,ty,tx,ay,c.metal,{w:2});
      const lt=(x,y,t,col,an)=>svt(svg,x,y,t,{fill:col,class:'mono','font-weight':600,'text-anchor':an||'start','paint-order':'stroke',stroke:c.surf,'stroke-width':4});
      lt(tx+6,ay+5,'V',c.cold);lt(tx+6,(ay+ty)/2+5,'U',c.ink2);lt(tx-4,ty+4,'W',c.acc,'end');});
    if(f.tip.M>=1&&f.mid.M<1)svt(svg,W-8,H-6,'tinted: faster than sound from here out',{fill:c.warn,'text-anchor':'end'});
    fr.chips([['tip speed',`${fmt(f.Ut,1)} m/s`],['twist hub→tip',`${(f.tip.b1-f.hub.b1).toFixed(0)}°`],step2&&['work',`${(f.work/1000).toFixed(1)} kJ/kg, ΔT₀ ${f.dT0.toFixed(1)} K`]]);
    if(step2&&f.hub.swirl>1.2*f.hub.U)fr.aha('The root would have to swirl the air at three times its own speed. It can\'t. This is why the inner part of a fan does less work, and why engines add booster stages behind the root.');}
  fr.onResize=draw;draw();return fr;};
/* ---------- W2 stage shaper (full) and W2s (simple) ---------- */
function stageShaper(el,simple){const fr=frame(el,simple?{title:'Stage shaper',job:'Drag φ, ψ and R. Watch the blades bend to match.'}:{title:'Stage shaper',job:'Round 1: design a compressor stage that does ψ = 0.40 without breaking the diffusion limit. Round 2: a turbine stage with ψ = 2 and at least 88% efficiency. Then push it to 92%.',
  predict:['To get more work from a compressor stage at the same speed you must...',['turn the air more','let more air through','use fewer blades'],0],cap:'Turbine contours from Soderberg\'s loss correlation, no tip leakage. Smith\'s 1965 chart was measured on about 70 Rolls-Royce turbines and shows the same shape: the best efficiency sits at low φ and low ψ.'});
  let tur=false,phi=.55,psi=.32,R=.5,sig=1.2,tab=0;const P=PHY;el.classList.add('bstick');const top=h('div',{class:'btop'});fr.vis.before(top);
  const md=seg(top,{l:'Machine',opts:['Compressor','Turbine'],v:0,on:i=>{tur=i===1;[phi,psi,R]=tur?[.6,1.73,.5]:[.55,.32,.5];setRanges();if(tur)setScene('m6',true);else setScene('m2',true);draw()}});
  const pre=h('div',{class:'bpre'});if(!simple)top.after(pre);
  const PS=[['Reference compressor',0,.55,.32,.5],['Axial inlet, no pre-swirl',0,.55,.32,.84],['HP turbine',1,.6,1.73,.5],['LP turbine',1,.9,2.2,.5],['Impulse turbine',1,.6,2,0]];
  for(const p of PS)pre.append(h('button',{class:'btn-o',type:'button',onclick:()=>{tur=!!p[1];md.set(p[1]);[phi,psi,R]=p.slice(2);setRanges();draw();setScene(tur?'m6':'m2',true)}},p[0]));
  const tabs=simple?null:seg(fr.vis,{l:'View',hideL:1,opts:['Blades & triangles','φ–ψ chart'],v:0,on:i=>{tab=i;draw()}});if(tabs)fr.vis.prepend(tabs.el);
  const sP=slider(fr.ctl,{l:'Flow φ',min:.3,max:1,step:.01,v:phi,f:v=>v.toFixed(2),on:v=>{phi=v;draw()}}),sS=slider(fr.ctl,{l:'Loading ψ',min:.1,max:.6,step:.01,v:psi,f:v=>v.toFixed(2),on:v=>{psi=v;draw()}}),
    sR=slider(fr.ctl,{l:'Reaction R',min:0,max:1,step:.01,v:R,f:v=>v.toFixed(2),on:v=>{R=v;draw()}}),sG=slider(fr.ctl,{l:'Solidity σ',min:.6,max:2,step:.05,v:sig,f:v=>v.toFixed(2),on:v=>{sig=v;draw()}});
  function setRanges(){const r=tur?[[.3,1.3],[.6,3],[0,.9]]:[[.3,1],[.1,.6],[0,1]];[sP,sS,sR].forEach((s,i)=>{s.inp.min=r[i][0];s.inp.max=r[i][1]});sP.set(phi);sS.set(psi);sR.set(R);sG.el.style.display=tur||simple?'none':''}
  fr.reset(()=>{tur=false;md.set(0);[phi,psi,R,sig]=[.55,.32,.5,1.2];sG.set(1.2);setRanges();fr.unaha();draw()});
  const wrap=h('div',{style:'display:flex;flex-wrap:wrap;gap:12px'});fr.vis.append(wrap);const cas=sv('svg',{role:'img','aria-label':'Blade cascade with velocity triangles'},wrap);const ch=simple?null:sv('svg',{role:'img','aria-label':'phi-psi chart'},wrap);const sum=h('p',{class:'sr','aria-live':'polite'});fr.vis.append(sum);
  let grid=null,gridKey='';
  function kin(ph,ps,r){if(tur){const s=P.soderberg(ph,ps,r);return {a1:s.a3,a2:s.a2,b1:s.b2,b2:s.b3,eta:s.eta,s}}const a=P.compAngles(ph,ps,r),a3=a.a1;return {a1:a.a1,a2:a.a2,b1:a.b1,b2:a.b2,dhr:P.deHaller(a.b1,a.b2),dhs:Math.cos(rad(a.a2))/Math.cos(rad(a3)),df:P.DF(a.b1,a.b2,sig)}}
  let lastHero=0,two0=false;function draw(){const c=COL(),W=fr.W(),two=!simple&&W>=640,cw=two?Math.floor((W-12)/2):W,H=two?440:420;const k=kin(phi,psi,R);
    if(tabs){tabs.el.style.display=two?'none':'';cas.style.display=two||tab===0?'':'none';ch.style.display=two||tab===1?'':'none'}
    const TH=170,HC=H-TH;cas.setAttribute('width',cw);cas.setAttribute('height',H+8);cas.setAttribute('viewBox',`0 0 ${cw} ${H+8}`);cas.innerHTML='';
    // cascade: rotor then stator (compressor) or NGV then rotor (turbine). Screen up = rotation.
    const pitch=52,cx=50,t=tur?.2:.08,g=sv('g',{},cas);const x1=cw*.3,x2=cw*.68,yc=HC/2+10;
    const cl=sv('clipPath',{id:'ssc'+fr.id},cas);sv('rect',{x:0,y:32,width:cw,height:HC-36},cl);g.setAttribute('clip-path',`url(#ssc${fr.id})`);
    if(!tur){cascade(g,{yc,rows:[{chi1:-k.b1,chi2:-k.b2,x:x1,pitch,cx,t,fill:c.metal,count:2},{chi1:k.a2,chi2:k.a1,x:x2,pitch,cx,t,fill:c.ink3,count:2,op:.7}]})}
    else{cascade(g,{yc,rows:[{chi1:k.a1,chi2:k.a2,x:x1,pitch,cx:40,t,fill:c.ink3,count:2,op:.7},{chi1:k.b1,chi2:k.b2,x:x2,pitch:44,cx:40,t:.18,fill:c.metal,count:3}]})}
    {/* flow arrows: each one lands on a blade nose, showing the triangle angles are the blade angles */
      const ar=(xe,vx,vt,col,lb)=>{const L=Math.hypot(vx,vt)||1,dx=vx/L,dy=-vt/L,len=44,ye=yc+pitch/2+(tur?6:0);arrow(g,xe-dx*len,ye-dy*len,xe,ye,col,{w:3});svt(g,xe-dx*len-4,ye-dy*len+(dy<0?18:-6),lb,{fill:col,class:'mono','font-weight':700,'text-anchor':'end','paint-order':'stroke',stroke:c.surf,'stroke-width':4})};
      const kq=P.stageKin(tur?'turbine':'compressor',phi,psi,R),le1=x1-(tur?20:25)-6,le2=x2-(tur?20:25)-6;
      if(!tur){ar(le1,phi,kq.win,c.acc,'W₁');ar(le2,phi,kq.vout,c.cold,'V₂')}else{ar(le1,phi,kq.vout,c.cold,'V₁');ar(le2,phi,kq.win,c.acc,'W₂')}}
    svt(cas,x1,22,tur?'nozzle (fixed)':'rotor ↑',{fill:c.ink2,'text-anchor':'middle'});svt(cas,x2,22,tur?'rotor ↑':'stator',{fill:c.ink2,'text-anchor':'middle'});
    const kk=P.stageKin(tur?'turbine':'compressor',phi,psi,R);
    triPanel(cas,0,HC,cw,TH,c,phi,tur?[{v:kk.vin,w:kk.win,l:'₂',t:'into rotor'},{v:kk.vout,w:kk.wout,l:'₃',t:'out of rotor'}]:[{v:kk.vin,w:kk.win,l:'₁',t:'into rotor'},{v:kk.vout,w:kk.wout,l:'₂',t:'out of rotor'}]);
    // readouts
    const st=(v,lo,hi,inv)=>inv?(v<=lo?'ok':v<=hi?'warn':'bad'):(v>=lo?'ok':v>=hi?'warn':'bad');
    if(!tur)fr.chips([['α₁',k.a1.toFixed(1)+'°'],['α₂',k.a2.toFixed(1)+'°'],['β₁',k.b1.toFixed(1)+'°'],['β₂',k.b2.toFixed(1)+'°'],['rotor turning',(k.b1-k.b2).toFixed(1)+'°'],['de Haller rotor',k.dhr.toFixed(3),st(k.dhr,.72,.68)],['de Haller stator',k.dhs.toFixed(3),st(k.dhs,.72,.68)],['DF',k.df.toFixed(3),st(k.df,.45,.6,1)]]);
    else{const tb=P.turbBlades(k.b1,k.b2,.8,.33,.03);fr.chips([['α₂',k.a2.toFixed(1)+'°'],['α₃ exit swirl',k.a1.toFixed(1)+'°'],['β₂',k.b1.toFixed(1)+'°'],['β₃',k.b2.toFixed(1)+'°'],['rotor turning',k.s.eR.toFixed(1)+'°'],['Soderberg η',(k.eta*100).toFixed(1)+'%',k.eta>=.88?'ok':'warn'],['rotor blades (Z 0.8)',String(tb.count)]])}
    sum.textContent=tur?`Turbine, phi ${phi.toFixed(2)}, psi ${psi.toFixed(2)}: efficiency ${(k.eta*100).toFixed(1)} percent.`:`Compressor, phi ${phi.toFixed(2)}, psi ${psi.toFixed(2)}: de Haller ${k.dhr.toFixed(2)}, DF ${k.df.toFixed(2)}.`;
    if(!simple){two0=two;drawChart(two?cw:W,c,k)}
    if(!simple&&!tur&&psi>=.4&&k.dhr>=.72&&k.dhs>=.72&&k.df<=.6)fr.aha('That works, just. Push ψ a little higher: past about 0.40 to 0.45 the hatched zone is unavoidable at any φ and R. A compressor stage cannot simply be asked for more. Diffusion sets a ceiling.');
    if(!simple&&tur&&psi>=1.95&&k.eta>=.88)fr.aha(k.eta>=.92?'92%: you moved down and left. But the stage does less work, so the engine would need more stages. The most efficient turbine is not the best engine. Designers accept a point or two of efficiency to save a whole stage of weight and cost.':'ψ = 2 at 88% or better. Now try for 92%: watch which way the contours run.');
    const now=performance.now();if(!tur&&window.STAGE&&STAGE.reloft&&now-lastHero>120){lastHero=now;STAGE.reloft(phi,psi,R)}}
  function drawChart(W,c,k){const H=two0?448:300,x0=.3,x1=tur?1.3:1,y0=tur?.6:.1,y1=tur?3:.6;const A=chart(ch,{W,H,x0,x1,y0,y1,xt:tur?[.4,.6,.8,1,1.2]:[.4,.6,.8,1],yt:tur?[1,1.5,2,2.5,3]:[.2,.3,.4,.5,.6],xl:'Flow coefficient φ',yl:'Loading ψ',xf:v=>v.toFixed(1),yf:v=>v.toFixed(1)});
    const key=(tur?'t':'c')+R.toFixed(2)+sig;const N=40;
    if(gridKey!==key){gridKey=key;grid=[];for(let j=0;j<=N;j++){const row=[];for(let i=0;i<=N;i++){const ph=x0+(x1-x0)*i/N,ps=y0+(y1-y0)*j/N;const kk=kin(ph,ps,R);row.push(tur?kk.eta:Math.min(kk.dhr,kk.dhs))}grid.push(row)}}
    const gx=i=>A.X(x0+(x1-x0)*i/N),gy=j=>A.Y(y0+(y1-y0)*j/N);
    if(tur){for(const lv of [.86,.88,.9,.92,.94]){const segs=ms(grid,lv),d=segs.map(s=>`M${gx(s[0])} ${gy(s[1])}L${gx(s[2])} ${gy(s[3])}`).join('');sv('path',{d,stroke:c.ink3,'stroke-width':1.4,fill:'none'},ch);
      const lp=segs.length?segs[Math.floor(segs.length*.35)]:null;if(lp)svt(ch,gx(lp[0]),gy(lp[1])-4,(lv*100)+'%',{fill:c.ink2,'paint-order':'stroke',stroke:c.surf,'stroke-width':4,'text-anchor':'middle'})}}
    else{const pat=sv('pattern',{id:'hatch',width:8,height:8,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},sv('defs',{},ch));sv('line',{x1:0,y1:0,x2:0,y2:8,stroke:c.bad,'stroke-width':2,opacity:.45},pat);
      for(let j=0;j<N;j++){let i=0;while(i<N){if(grid[j][i]<.72){let e=i;while(e<N&&grid[j][e]<.72)e++;sv('rect',{x:gx(i),y:gy(j+1),width:gx(e)-gx(i),height:gy(j)-gy(j+1)+.5,fill:'url(#hatch)'},ch);i=e}else i++}}
      svt(ch,A.X(.36),A.Y(.56),'too much diffusion',{fill:c.bad,'font-weight':600,'paint-order':'stroke',stroke:c.surf,'stroke-width':4});
      // DF = 0.6 line
      const dfg=[];for(let j=0;j<=N;j++){const row=[];for(let i=0;i<=N;i++){const a=PHY.compAngles(x0+(x1-x0)*i/N,y0+(y1-y0)*j/N,R);row.push(PHY.DF(a.b1,a.b2,sig))}dfg.push(row)}
      const sg=ms(dfg,.6);sv('path',{d:sg.map(s=>`M${gx(s[0])} ${gy(s[1])}L${gx(s[2])} ${gy(s[3])}`).join(''),stroke:c.warn,'stroke-width':2,fill:'none','stroke-dasharray':'6 4'},ch);
      if(sg.length){const s=sg.reduce((a,b)=>gx(b[0])>gx(a[0])?b:a);svt(ch,Math.min(gx(s[0])+6,W-70),Math.max(gy(s[1])+18,A.Y(.56)+26),'DF 0.6',{fill:c.warn,'font-weight':600,'paint-order':'stroke',stroke:c.surf,'stroke-width':4})}}
    const dx=A.X(phi),dy=A.Y(psi);sv('circle',{cx:dx,cy:dy,r:22,fill:'transparent',class:'hit',style:'cursor:grab'},ch);sv('circle',{cx:dx,cy:dy,r:8,fill:c.acc,stroke:c.surf,'stroke-width':3},ch);
    ch.onpointerdown=e=>{ch.setPointerCapture(e.pointerId);ch._d=1;mv(e)};ch.onpointermove=e=>{if(ch._d)mv(e)};ch.onpointerup=()=>ch._d=0;ch.style.touchAction='none';
    function mv(e){const r=ch.getBoundingClientRect();phi=clamp(+A.ix(e.clientX-r.left).toFixed(2),x0,x1);psi=clamp(+A.iy(e.clientY-r.top).toFixed(2),y0,y1);sP.set(phi);sS.set(psi);draw()}}
  fr.onResize=draw;setRanges();draw();return fr;}
/* marching squares: returns segments in grid index coords */
function ms(g,lv){const S=[],N=g.length-1,M=g[0].length-1;for(let j=0;j<N;j++)for(let i=0;i<M;i++){const v=[g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]],p=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],pts=[];
  for(let e=0;e<4;e++){const a=v[e],b=v[(e+1)%4];if((a<lv)!==(b<lv)){const t=(lv-a)/(b-a),A=p[e],B=p[(e+1)%4];pts.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t])}}
  if(pts.length>=2)S.push([pts[0][0],pts[0][1],pts[1][0],pts[1][1]]);if(pts.length===4)S.push([pts[2][0],pts[2][1],pts[3][0],pts[3][1]])}return S}
WID.reg.W2=el=>stageShaper(el,false);WID.reg.W2s=el=>stageShaper(el,true);
/* ---------- W3a how much can one blade do? ---------- */
WID.reg.W3a=el=>{const fr=frame(el,{title:'How much can one blade do?',job:'Turn the air as much as you can before the flow lets go. Watch the dots: when they bunch up, the air is slowing down.',predict:['More blades (higher solidity) will let the row turn the air...',['more','less','the same'],0]});
  let b2=31.7,sig=1.2,tur=false,ta=66,ph=0;el.classList.add('bstick');const b1=50.19,P=PHY;const svg=sv('svg',{role:'img','aria-label':'Blade passage with streamlines'},fr.vis);
  const sB=slider(fr.ctl,{l:'Turning (outlet angle β₂)',min:5,max:50,step:.1,v:b2,f:v=>`${v.toFixed(1)}°`,on:v=>{b2=v;draw()}});sB.inp.style.direction='rtl';
  const sS=slider(fr.ctl,{l:'Solidity σ (chord ÷ gap)',min:.6,max:2,step:.05,v:sig,f:v=>v.toFixed(2),on:v=>{sig=v;draw()}});
  const sT=slider(fr.ctl,{l:'Turbine outlet angle',min:30,max:75,step:1,v:ta,f:v=>`${v}°`,on:v=>{ta=v;draw()}});sT.el.style.display='none';
  const sw=swc(fr.ctl,{l:'Run it backwards, as a turbine',on:v=>{tur=v;fr.unaha();sB.el.style.display=v?'none':'';sS.el.style.display=v?'none':'';sT.el.style.display=v?'':'none';draw()}});sw.el.classList.add('full');
  fr.reset(()=>{b2=31.7;sig=1.2;ta=66;tur=false;sw.set(false);sB.el.style.display='';sS.el.style.display='';sT.el.style.display='none';sB.set(b2);sS.set(sig);sT.set(ta);fr.unaha();draw()});
  function draw(){const c=COL(),W=fr.W(),H=W<480?330:340;svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML='';
    const ch1=tur?0:-b1,ch2=tur?ta:-b2,stg=(ch1+ch2)/2,chord=Math.min(150,W*.36),cx=chord*Math.cos(rad(stg)),pitch=chord/(tur?1.3:sig),x0=W/2,top=58,y0=top+(H-top)/2+pitch/2;
    const df=tur?0:P.DF(b1,b2,sig),dh=tur?1/Math.cos(rad(ta)):P.deHaller(b1,b2),sep=!tur&&df>.6;
    // meter: exit speed / entry speed
    {const mx0=14,mx1=W-14,lo=tur?.5:.55,hi=tur?3:1.05,X=v=>mx0+(clamp(v,lo,hi)-lo)/(hi-lo)*(mx1-mx0),y=30;
      svt(svg,mx0,16,tur?'Exit speed ÷ entry speed (speeding up)':'Exit speed ÷ entry speed (slowing down)',{fill:c.ink2});
      if(!tur){sv('rect',{x:X(lo),y,width:X(.68)-X(lo),height:10,rx:5,fill:c.bad,opacity:.55},svg);sv('rect',{x:X(.68),y,width:X(.72)-X(.68),height:10,fill:c.warn,opacity:.6},svg);sv('rect',{x:X(.72),y,width:X(hi)-X(.72),height:10,rx:5,fill:c.ok,opacity:.5},svg);
        sv('line',{x1:X(.72),x2:X(.72),y1:y-4,y2:y+14,stroke:c.ink,'stroke-width':2},svg);}
      else sv('rect',{x:X(lo),y,width:X(hi)-X(lo),height:10,rx:5,fill:c.ok,opacity:.5},svg);
      sv('circle',{cx:X(dh),cy:y+5,r:9,fill:c.acc,stroke:c.surf,'stroke-width':3},svg);
      const lt=`${dh.toFixed(2)}`;svt(svg,clamp(X(dh),mx0+20,mx1-20),y+30,lt,{fill:c.ink,class:'mono','font-weight':600,'text-anchor':'middle'});
      if(!tur&&Math.abs(X(dh)-X(.72))>44)svt(svg,X(.72),y+30,'0.72 limit',{fill:c.ink2,'text-anchor':'middle'});}
    const cl=sv('clipPath',{id:'w3ac'},svg);sv('rect',{x:0,y:top+16,width:W,height:H-top-16},cl);const g=sv('g',{'clip-path':'url(#w3ac)'},svg);
    const bl=[];for(let k=-3;k<=3;k++){const b=bladePath(ch1,ch2,cx,tur?.2:.08,x0,y0+k*pitch,1);bl.push(b);sv('path',{d:b.d,fill:c.metal,stroke:c.ink3,'stroke-width':.8},g)}
    const B0=bl[3],sc=B0.sc,n=sc.cam.length,thick=tur?2:cx*.02*(1+3.5*df+37*Math.pow(df,4))*1.6;
    // suction-side boundary layer on the blade above the passage (its lower surface)
    {const lo=B0.sc.lo;let d='';lo.forEach((p,i)=>{const u=i/(lo.length-1),th=thick*Math.pow(u,1.4);d+=(d?'L':'M')+(x0+(p[0]-B0.cxm)).toFixed(1)+' '+(y0-(p[1]-B0.cy)-pitch+th).toFixed(1)});
      lo.slice().reverse().forEach(p=>{d+=`L${(x0+(p[0]-B0.cxm)).toFixed(1)} ${(y0-(p[1]-B0.cy)-pitch).toFixed(1)}`});sv('path',{d:d+'Z',fill:sep?c.bad:c.warm,opacity:.35},g)}
    // streamlines with dots: dots bunch where the air slows
    for(let q=1;q<=4;q++){const f=q/5,pts=[],vel=[];const ext=8,stp=cx*.07;
      for(let i=-ext;i<n+ext;i++){let x,y,v;if(i<0){const p=sc.cam[0];x=p[0]+i*stp;y=p[1]+i*stp*Math.tan(rad(ch1));v=1}else if(i>=n){const p=sc.cam[n-1];x=p[0]+(i-n+1)*stp;y=p[1]+(i-n+1)*stp*Math.tan(rad(ch2));v=dh}else{x=sc.cam[i][0];y=sc.cam[i][1];v=lerp(1,dh,i/(n-1))}
        let X=x0+(x-B0.cxm),Y=y0-(y-B0.cy)-f*pitch;if(sep&&i>n*.45&&f>.6){const e=Math.min(i,n+ext)-n*.45;Y+=e*(f-.6)*Math.min(5,(df-.6)*60)}pts.push([X,Y]);vel.push(v)}
      line(g,pts,{stroke:c.cold,'stroke-width':1.4,opacity:.45});
      const T=[0];for(let i=1;i<pts.length;i++)T.push(T[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])/((vel[i]+vel[i-1])/2));const Tt=T[T.length-1],N=9;
      for(let j=0;j<N;j++){const t=((j/N+ph*.18+q*.07)%1)*Tt;let i=1;while(i<T.length-1&&T[i]<t)i++;const u=(t-T[i-1])/(T[i]-T[i-1]||1);sv('circle',{cx:lerp(pts[i-1][0],pts[i][0],u),cy:lerp(pts[i-1][1],pts[i][1],u),r:3.4,fill:c.cold},g)}}
    if(sep){const lo=B0.sc.lo,te=lo[lo.length-1],bx=x0+(te[0]-B0.cxm)-cx*.25,by=y0-(te[1]-B0.cy)-pitch+thick*.9,r=8+Math.min(20,(df-.6)*120);sv('ellipse',{cx:bx,cy:by,rx:r*1.5,ry:r*.8,fill:c.bad,opacity:.2,stroke:c.bad,'stroke-dasharray':'3 3'},g);
      sv('path',{d:`M${bx+r} ${by}a${r*.7} ${r*.5} 0 1 1 -${r*.6} -${r*.3}`,stroke:c.bad,fill:'none','stroke-width':2},g);}
    svt(svg,14,H-12,tur?'Speeding up: the flow hugs the blade':sep?'The flow has let go: separation':df>.45?'Working hard: boundary layer thickening':'Comfortable: flow follows the blade',{fill:tur?c.ok:sep?c.bad:df>.45?c.warn:c.ok,'font-weight':600,'paint-order':'stroke',stroke:c.surf,'stroke-width':4});
    const turning=tur?ta:b1-b2;
    fr.chips(tur?[['Turning',`${turning.toFixed(0)}°`],['Speeds up ×',dh.toFixed(2)],['','accelerating: no diffusion limit','ok']]:[['Turning',`${turning.toFixed(1)}°`],['Slows to',`${fmt(dh*100)}%`,dh>=.72?'ok':dh>=.68?'warn':'bad'],['DF',df.toFixed(2),df<=.45?'ok':df<=.6?'warn':'bad'],['Cp ideal',(1-dh*dh).toFixed(2)]]);
    if(!tur&&df>.6&&sig>=1.6)fr.aha('More blades helped only a little: each blade shares the load, but they add friction and the slowing-down limit stays. The limit is on slowing down (de Haller about 0.72, DF about 0.6).');
    else if(!tur&&df>.6)fr.aha('There it goes: past DF about 0.6 the boundary layer cannot climb the pressure hill and separates. Try more solidity, and notice how little it buys.',false);
    else if(tur&&ta>=70)fr.aha('70° of turning and the flow is perfectly happy. That is the whole asymmetry of the jet engine: speeding air up is easy, slowing it down is hard.');}
  fr.onResize=draw;draw();if(!RM())fr.tick(dt=>{ph+=Math.min(dt,.05);draw()});return fr;};
/* ---------- W3b keep ten stages happy ---------- */
WID.reg.W3b=el=>{const fr=frame(el,{title:'Keep ten stages happy',job:'Slow the engine to 70% speed. Which stages get into trouble? Then fix them.',predict:['At 70% speed, which end of the compressor stalls first?',['front','back','all together'],0],cap:'Stage-stacking model of a 10-stage compressor built from the reference stage, exhausting through a choked nozzle.'});
  let n=1,vsv=0,bl=0,res=null,pend=0;el.classList.add('bstick');const svg=sv('svg',{role:'img'},fr.vis),sum=h('p',{class:'sr','aria-live':'polite'});fr.vis.append(sum);
  const sN=slider(fr.ctl,{l:'Shaft speed',min:60,max:100,step:1,v:100,f:v=>`${v}%`,on:v=>{n=v/100;calc()}}),sV=slider(fr.ctl,{l:'Variable stators',min:0,max:1,step:.05,v:0,f:v=>v?`re-aimed ${fmt(20*v)}°`:'design',on:v=>{vsv=v;calc()}}),sB=slider(fr.ctl,{l:'Bleed valve after stage 4',min:0,max:20,step:1,v:0,f:v=>`${v}%`,on:v=>{bl=v/100;calc()}});
  fr.reset(()=>{n=1;vsv=0;bl=0;sN.set(100);sV.set(0);sB.set(0);fr.unaha();calc()});
  function calc(){if(pend)return;pend=requestAnimationFrame(()=>{pend=0;res=PHY.STACK.run(n,vsv,bl);draw()})}
  const zone=i=>i>8?'bad':i>5?'warn':i<-8?'bad':'ok';
  function draw(){const c=COL(),W=fr.W(),H=330,r=res;svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML='';
    const hs=PHY.STACK.heights,x0=40,dx=(W-60)/10,mid=70,hm=60/hs[0];
    sv('path',{d:`M${x0-10} ${mid-hs[0]*hm/2-8}L${W-14} ${mid-hs[9]*hm/2-8}M${x0-10} ${mid+hs[0]*hm/2+8}L${W-14} ${mid+hs[9]*hm/2+8}`,stroke:c.ink3,'stroke-width':2,fill:'none'},svg);
    r.inc.forEach((inc,i)=>{const h_=hs[i]*hm,x=x0+i*dx,z=zone(inc),col=z==='ok'?c.ok:z==='warn'?c.warn:c.bad;sv('rect',{x:x,y:mid-h_/2,width:dx*.42,height:h_,rx:3,fill:col,opacity:.75},svg);sv('rect',{x:x+dx*.5,y:mid-h_/2,width:dx*.32,height:h_,rx:3,fill:c.ink3,opacity:.5},svg)});
    svt(svg,x0-10,20,'front',{fill:c.ink2});svt(svg,W-14,20,'back',{fill:c.ink2,'text-anchor':'end'});
    const A=chart(sv('g',{transform:'translate(0 120)'},svg),{W,H:210,x0:.5,x1:10.5,y0:-12,y1:18,xt:[1,2,3,4,5,6,7,8,9,10],yt:[-10,-5,0,5,10,15],xl:'Stage',yl:'Incidence (°)',pad:{l:44,t:10,b:42}});
    const g=svg.lastChild;sv('rect',{x:A.X(.5),y:A.Y(18),width:A.X(10.5)-A.X(.5),height:A.Y(8)-A.Y(18),fill:c.bad,opacity:.08},g);sv('rect',{x:A.X(.5),y:A.Y(8),width:A.X(10.5)-A.X(.5),height:A.Y(5)-A.Y(8),fill:c.warn,opacity:.1},g);
    svt(g,A.X(10.4),A.Y(16),'stalling',{fill:c.bad,'text-anchor':'end','font-weight':600});svt(g,A.X(10.4),A.Y(-10.5),'choking',{fill:c.bad,'text-anchor':'end','font-weight':600});
    sv('line',{x1:A.X(.5),x2:A.X(10.5),y1:A.Y(0),y2:A.Y(0),stroke:c.ink3},g);
    r.inc.forEach((inc,i)=>{const z=zone(inc),col=z==='ok'?c.ok:z==='warn'?c.warn:c.bad,y=A.Y(clamp(inc,-12,18));sv('rect',{x:A.X(i+1)-dx*.28,y:Math.min(y,A.Y(0)),width:dx*.56,height:Math.abs(y-A.Y(0))||1,rx:3,fill:col},g)});
    const worst=r.inc.reduce((a,b,i)=>b>r.inc[a]?i:a,0);
    fr.chips([['pressure ratio',r.PR.toFixed(2)],['flow',`${r.mdot.toFixed(1)} kg/s`],['stage 1',`${r.inc[0]>0?'+':''}${r.inc[0].toFixed(1)}°`,zone(r.inc[0])],['stage 10',`${r.inc[9]>0?'+':''}${r.inc[9].toFixed(1)}°`,zone(r.inc[9])]]);
    sum.textContent=`Speed ${fmt(n*100)} percent: incidence from ${r.inc[0].toFixed(1)} degrees at stage 1 to ${r.inc[9].toFixed(1)} at stage 10.`;
    if(n<=.72&&vsv===0&&bl===0)fr.aha('At low speed the back stages no longer squeeze the air enough, so it is too bulky for the small rear passages. The rear chokes, the flow backs up, and the front stages starve and stall. Front and back of a compressor want different things. Now open the variable stators and the bleed.',false);
    if(n<=.72&&vsv>=.9&&bl>=.12&&r.inc.every(i=>i<8))fr.aha('Fixed. Variable vanes re-aim the air into the front stages, and bleed lets the extra air out before the cramped rear. Variable vanes and bleed are the peace treaty.');}
  fr.onResize=draw;calc();return fr;};
/* ---------- W3c shock or no shock ---------- */
WID.reg.W3c=el=>{const fr=frame(el,{title:'Shock or no shock',job:'Push the relative Mach number past 1. How good a compressor is a shock?'});let M=1.3,ph=0;const svg=sv('svg',{role:'img','aria-label':'Air crossing a normal shock, and the shock\'s efficiency as a compressor'},fr.vis);
  const s=slider(fr.ctl,{l:'Relative Mach number',min:.6,max:1.6,step:.01,v:M,f:v=>v.toFixed(2),on:v=>{M=v;draw()}});fr.reset(()=>{s.set(1.3);M=1.3;fr.unaha();draw()});
  const G=1.4,rr=m=>(G+1)*m*m/((G-1)*m*m+2),m2=m=>Math.sqrt((1+(G-1)/2*m*m)/(G*m*m-(G-1)/2));
  function draw(){const c=COL(),W=fr.W(),FH=118,CH=W<480?190:200,H=FH+CH+8;svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML='';const sh=M>1?PHY.shock(M):null,xm=Math.round(W*.5);
    // flow picture: dots spaced by density, moving at the local speed
    sv('rect',{x:0,y:0,width:W,height:FH,rx:12,fill:c.tile,opacity:.6},svg);const cl=sv('clipPath',{id:'w3cc'},svg);sv('rect',{x:0,y:0,width:W,height:FH,rx:12},cl);const g=sv('g',{'clip-path':'url(#w3cc)'},svg);
    const ratio=sh?rr(M):1,d1=20,d2=d1/ratio,v1=40*M,v2=sh?v1/ratio:v1;
    for(let row=0;row<5;row++){const y=26+row*17;const o1=(ph*v1)%d1;for(let x=-d1+o1;x<xm;x+=d1)if(x>4)sv('circle',{cx:x,cy:y+(row%2)*0,r:3,fill:c.cold,opacity:.85},g);
      const o2=(ph*v2)%d2;for(let x=xm+o2;x<W;x+=d2)sv('circle',{cx:x,cy:y,r:3,fill:sh?c.warm:c.cold,opacity:.85},g)}
    if(sh){sv('rect',{x:xm-3,y:8,width:6,height:FH-16,rx:3,fill:c.acc},g);
      const lt=(x,y,t,an,col)=>svt(svg,x,y,t,{fill:col||c.ink,'text-anchor':an,'font-weight':600,'paint-order':'stroke',stroke:c.tile,'stroke-width':4});
      lt(12,FH-12,`M ${M.toFixed(2)}, sparse`,'start');lt(W-12,FH-12,`M ${m2(M).toFixed(2)}, ${ratio.toFixed(2)}× denser`,'end');lt(xm,FH-12,'','middle')}
    else svt(svg,W/2,FH-12,'Below Mach 1: no shock',{fill:c.ink2,'text-anchor':'middle','paint-order':'stroke',stroke:c.tile,'stroke-width':4});
    // chart: shock efficiency as a compressor vs Mach number
    const gc=sv('g',{transform:`translate(0 ${FH+8})`},svg);const A=chart(gc,{W,H:CH,x0:1,x1:1.6,y0:84,y1:100,xt:[1,1.1,1.2,1.3,1.4,1.5,1.6],yt:[85,90,95,100],xl:'Relative Mach number',yl:'Shock efficiency as a compressor (%)',xf:v=>v.toFixed(1),pad:{l:46,r:12}});
    sv('rect',{x:A.X(1.3),y:A.Y(100),width:A.X(1.5)-A.X(1.3),height:A.Y(84)-A.Y(100),fill:c.acc,opacity:.1},gc);svt(gc,(A.X(1.3)+A.X(1.5))/2,A.Y(85.5),'fan tips',{fill:c.acc,'text-anchor':'middle','font-weight':600});
    const pts=[];for(let m=1.001;m<=1.6;m+=.01)pts.push([A.X(m),A.Y(PHY.shock(m).eff*100)]);line(gc,pts,{stroke:c.ink2,'stroke-width':2.2});
    if(sh){const x=A.X(M),y=A.Y(sh.eff*100);sv('line',{x1:x,x2:x,y1:y,y2:A.Y(84),stroke:c.acc,'stroke-dasharray':'3 3'},gc);sv('circle',{cx:x,cy:y,r:7,fill:c.acc,stroke:c.surf,'stroke-width':2},gc);
      svt(gc,x+(M>1.4?-10:10),y-12,(sh.eff*100).toFixed(1)+'%',{fill:c.ink,class:'mono','font-weight':600,'text-anchor':M>1.4?'end':'start','paint-order':'stroke',stroke:c.surf,'stroke-width':4})}
    fr.chips(sh?[['static p₂/p₁',sh.p.toFixed(3)],['stagnation p₀₂/p₀₁',sh.p0.toFixed(4)],['as a compressor',(sh.eff*100).toFixed(1)+'%',sh.eff>.95?'ok':sh.eff>.9?'warn':'bad']]:[['','no shock below Mach 1']]);
    if(sh&&M>=1.45)fr.aha('Weak shocks are superb compressors. Strong ones are wasteful: past about Mach 1.5 the stagnation-pressure loss climbs steeply. This is why fan tips are kept to about 1.3 to 1.5.');}
  fr.onResize=draw;draw();if(!RM())fr.tick(dt=>{ph+=Math.min(dt,.05);draw()});return fr;};
