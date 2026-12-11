/* ================= 2D stage (unwrapped cascade; also the fallback) ================= */
const SC={cold:'#3f9cff',cold2:'#9fd0ff',warm:'#ffb14a',hot:'#ff5a1f',acc:'#ff4f00',metal:'#8d8a85',metal2:'#c9c5bd',bad:'#ff5a4f',ink:'#f4f1ea',ink2:'#f4f1eab8',ink3:'#f4f1ea70',pale:'#ffe2b8'};
/* shared geometry of the compressor stage (scene units, 1 = 0.1 m) */
const GEO={hub:2.4,tip:3.6,rm:3.0,igv:{x:-1.55,c:.55,n:37},rot:{le:-.70,te:.10,c:.81,n:28},sta:{x:.75,c:.61,n:37}};
function vtMeanC(x,Vt1,Vt2){const R=GEO.rot,S=GEO.sta;if(x<R.le)return Vt1;if(x<R.te)return Vt1+(Vt2-Vt1)*(x-R.le)/(R.te-R.le);if(x<S.x-S.c/2)return Vt2;if(x<S.x+S.c/2)return Vt2+(Vt1-Vt2)*(x-(S.x-S.c/2))/S.c;return Vt1}
function mixCol(a,b,t){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);t=clamp(t,0,1);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`}
const S2=(()=>{let cv,x,W=0,H=0,dpr=1,on=false,t=0,rotY=0,parts=[],sr={x:0,y:0,w:100,h:100};
  const N=260;
  function init(c){cv=c;x=c.getContext('2d');for(let i=0;i<N;i++)parts.push({x:-2.6+Math.random()*5.2,y:Math.random(),r:Math.random(),a:Math.random()});resize()}
  function resize(){if(!cv)return;const r=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);try{sr=safeRect()}catch(e){sr={x:0,y:0,w:W,h:H}}if(on)draw(0)}
  function setOn(v){on=v;cv.classList.toggle('on',v);if(v){resize();draw(0)}}
  const blade=(chi1,chi2,cx,tt,X,Y,s,fill,alpha)=>{const sc=PHY.section(chi1,chi2,cx,tt),cy=sc.cam.reduce((a,p)=>a+p[1],0)/sc.cam.length;x.beginPath();sc.up.forEach((p,i)=>{const px=X+(p[0]-cx/2)*s,py=Y-(p[1]-cy)*s;i?x.lineTo(px,py):x.moveTo(px,py)});
    for(let i=sc.lo.length-1;i>=0;i--){const p=sc.lo[i];x.lineTo(X+(p[0]-cx/2)*s,Y-(p[1]-cy)*s)}x.closePath();x.globalAlpha=alpha==null?1:alpha;x.fillStyle=fill;x.fill();x.globalAlpha=1};
  function row(chi1,chi2,cxu,tt,xc,pitch,off,s,ox,fill,alpha){const pp=pitch*s;let y0=((off*s)%pp+pp)%pp;for(let y=y0-pp;y<H+pp;y+=pp)blade(chi1,chi2,cxu,tt,ox+xc*s,y,s,fill,alpha)}
  function arr(x1,y1,x2,y2,col,lab,dash){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<2)return;const ux=dx/L,uy=dy/L,hl=Math.min(12,L*.4);x.save();x.strokeStyle='#0c0f14';x.lineWidth=6;x.globalAlpha=.6;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();x.globalAlpha=1;
    x.strokeStyle=col;x.lineWidth=2.6;if(dash)x.setLineDash([6,5]);x.beginPath();x.moveTo(x1,y1);x.lineTo(x2-ux*hl*.8,y2-uy*hl*.8);x.stroke();x.setLineDash([]);x.fillStyle=col;x.beginPath();x.moveTo(x2,y2);x.lineTo(x2-ux*hl-uy*hl*.5,y2-uy*hl+ux*hl*.5);x.lineTo(x2-ux*hl+uy*hl*.5,y2-uy*hl-ux*hl*.5);x.fill();
    if(lab)pill(x2+ux*14,y2+uy*14,lab,col);x.restore()}
  function pill(px,py,txt,col){x.font='500 14px "JetBrains Mono", monospace';const w=x.measureText(txt).width+12;x.fillStyle='#0c0f14cc';x.beginPath();x.roundRect?x.roundRect(px-w/2,py-11,w,22,8):x.rect(px-w/2,py-11,w,22);x.fill();x.fillStyle=col||SC.ink;x.textAlign='center';x.fillText(txt,px,py+5);x.textAlign='left'}
  function tag(px,py,txt){x.font='600 14px "Inter Tight", system-ui, sans-serif';const w=x.measureText(txt).width+16;x.fillStyle='#0c0f14d9';x.beginPath();x.roundRect?x.roundRect(px-w/2,py-12,w,24,12):x.rect(px-w/2,py-12,w,24);x.fill();x.strokeStyle='#f4f1ea33';x.lineWidth=1;x.stroke();x.fillStyle=SC.ink;x.textAlign='center';x.fillText(txt,px,py+5);x.textAlign='left'}
  function label(px,py,txt){x.font='600 14px "Inter Tight", system-ui, sans-serif';x.fillStyle=SC.ink2;x.textAlign='center';x.fillText(txt,px,py);x.textAlign='left'}
  function draw(dt){if(!on||!x)return;try{sr=safeRect()}catch(e){}/* the deck can grow (longer insight text): re-measure the clear stage every frame */x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);const m=HERO.mode==='train'?'compressor':HERO.mode;
    if(m==='centrifugal')return drawCen(dt);
    const rf=HERO.frame==='rotor'&&(m==='compressor'||m==='turbine');let s,ox,cy=sr.y+sr.h/2;
    let rows=[],U,Vx,vt,xin,xout,colAt,tri=[];
    if(m==='compressor'){s=Math.min(sr.w/5.4,sr.h/2.6);U=HS.U;Vx=HS.Vx;const A=PHY.REF.ang,fv=PHY.freeVortex(3.0,{});
      rows=[{chi1:A.a2,chi2:A.a1,cx:GEO.igv.c,t:.08,x:GEO.igv.x,p:2*Math.PI*3/37,mov:0,fill:SC.metal,al:.45,lab:'guide vanes'},{chi1:-A.b1,chi2:-A.b2,cx:GEO.rot.c,t:.08,x:(GEO.rot.le+GEO.rot.te)/2,p:2*Math.PI*3/28,mov:1,fill:SC.metal2,lab:'rotor ↑'},{chi1:A.a2,chi2:A.a1,cx:GEO.sta.c,t:.08,x:GEO.sta.x,p:2*Math.PI*3/37,mov:0,fill:SC.metal,lab:'stator'}];
      vt=xx=>vtMeanC(xx,HS.Vt1,HS.Vt2);xin=-2.6;xout=2.6;colAt=xx=>xx<GEO.rot.le?SC.cold:xx<GEO.rot.te?mixCol(SC.cold,SC.cold2,(xx-GEO.rot.le)/.8):xx<GEO.sta.x+.3?SC.cold2:mixCol(SC.cold2,SC.pale,HS.PR>1.25?(xx-1)/1.2:0);
      tri=[[-.95,HS.Vt1,'₁'],[.3,HS.Vt2,'₂']]}
    else if(m==='fan'){const f=HS.fan,fd=fanDesign(HERO.span);s=Math.min(sr.w/5.6,sr.h/3.2);U=f.U;Vx=f.Vx;rows=[{chi1:-fd.b1,chi2:-fd.b2,cx:1.0,t:[.1,.06,.025][HERO.span],x:0,p:2*Math.PI*fd.r/18*.62,mov:1,fill:SC.metal2,lab:'fan blade ↑'}];
      if(HERO.span>0)rows.push({chi1:fd.a2,chi2:0,cx:.6,t:.07,x:1.6,p:2*Math.PI*fd.r/40,mov:0,fill:SC.metal,lab:'outlet guide vanes'});
      vt=xx=>xx<-.5?0:xx<.5?f.Vt2*(xx+.5):xx<1.3?f.Vt2:xx<1.9&&HERO.span>0?f.Vt2*(1-(xx-1.3)/.6):HERO.span>0?0:f.Vt2;xin=-2.6;xout=2.6;colAt=xx=>xx<-.5?SC.cold:mixCol(SC.cold,SC.cold2,(xx+.5));tri=[[-.9,0,'₁'],[.75,f.Vt2,'₂']]}
    else{const tr=HS.tur;s=Math.min(sr.w/4.2,sr.h/2.2);U=tr.U;Vx=tr.Vx;rows=[{chi1:0,chi2:tr.a2,cx:.48,t:.2,x:-.55,p:2*Math.PI*3/36,mov:0,fill:'#b86a4a',lab:'nozzle vanes'},{chi1:tr.b2,chi2:tr.b3,cx:.355,t:.18,x:.25,p:2*Math.PI*3/62,mov:1,fill:'#e0a070',lab:'rotor ↑'}];
      const vi=tr.k.vin*U,vo=tr.k.vout*U;vt=xx=>xx<-.79?0:xx<-.31?vi*(xx+.79)/.48:xx<.07?vi:xx<.43?vi+(vo-vi)*(xx-.07)/.355:vo;xin=-1.8;xout=1.6;colAt=xx=>mixCol('#ff5a1f',SC.warm,(xx+.3)/1.2);tri=[[-.2,vi,'₂'],[.62,vo,'₃']]}
    ox=sr.x+sr.w/2-((xin+xout)/2)*s;const kv=1/100;
    if(!RM()||dt===0)rotY+=(dt||0)*U*kv;const rs=rf?0:rotY,ss=rf?-rotY:0;
    // stall band
    const stall=(m==='compressor')&&(HS.stalled||HERO.stallJ>.3),bandY=(t*.4*U*kv)%(H/s+3);
    if(stall){const bh=5*2*Math.PI*3/28*s,by=H-((bandY*s)%(H+bh));x.fillStyle='rgba(255,90,79,.10)';x.fillRect(ox+GEO.rot.le*s-30,by-bh,(GEO.sta.x+.4-GEO.rot.le)*s+30,bh)}
    // particles
    const surge=HERO.surgePhi!=null?HERO.surgePhi/.5:1;
    for(const p of parts){const sp=(dt||0)*kv;let vx=Vx*surge,vy=vt(p.x)-(rf?U:0);
      const py=cy-(p.y*H/s-H/(2*s))*s;let inCell=false;if(stall){const bh=5*2*Math.PI*3/28*s,by=H-((bandY*s)%(H+bh));inCell=p.x>GEO.rot.le-.3&&p.x<GEO.sta.x+.4&&py>by-bh&&py<by}
      if(inCell){vx=-.3*Vx;vy=.4*U-(rf?U:0)}
      if(!RM()){p.x+=vx*sp;p.y+=vy*sp*s/H}if(p.x>xout+.4||p.x<xin-.4){p.x=xin+Math.random()*(xout-xin);p.y=Math.random()}else if(p.x>xout){p.x=xin+(p.x-xout)+Math.random()*.08;p.y=Math.random()}else if(p.x<xin-.2){p.x=xin+Math.random()*(xout-xin)*.5;p.y=Math.random()}p.y=((p.y%1)+1)%1;
      const X=ox+p.x*s,Y=H-p.y*H,L=Math.max(4,Math.hypot(vx,vy)*kv*s*.12);const n=Math.hypot(vx,vy)||1;x.strokeStyle=inCell?'rgba(255,90,79,.75)':colAt(p.x);x.lineWidth=2;x.globalAlpha=.85;x.beginPath();x.moveTo(X,Y);x.lineTo(X-vx/n*L,Y+vy/n*L);x.stroke();x.globalAlpha=1}
    // rows
    for(const r of rows)row(r.chi1,r.chi2,r.cx,r.t,r.x,r.p,r.mov?rs:ss,s,ox,r.fill,r.al);
    /* row names: pills along the top of the clear stage, spread so neighbours never touch */
    x.font='600 14px "Inter Tight", system-ui, sans-serif';const RL=rows.map(r=>({t:r.lab,x:ox+r.x*s,w:x.measureText(r.lab).width+16,y:sr.y+16,h:24,row:1})).sort((a,b)=>a.x-b.x);
    for(let i=1;i<RL.length;i++){const a=RL[i-1],b=RL[i],need=(a.w+b.w)/2+6;if(b.x-a.x<need)b.x=a.x+need}
    const over=RL.length?RL[RL.length-1].x+RL[RL.length-1].w/2-(sr.x+sr.w-4):0;if(over>0)RL.forEach(l=>l.x-=over);if(RL.length&&RL[0].x-RL[0].w/2<sr.x+4){const d=sr.x+4-(RL[0].x-RL[0].w/2);RL.forEach(l=>l.x+=d)}
    for(const l of RL)tag(l.x,l.y,l.t);
    // triangles to scale at the rotor inlet and outlet: 0.35 units per 100 m/s
    if(m!=='train'){let k=(m==='turbine'?.0016:.0035)*s;const L=[];
      {/* keep both triangles inside the clear stage, between the row names and the bottom edge */let hi=0,lo=0,wd=Vx;tri.forEach(([xx,vth])=>{hi=Math.max(hi,vth,vth-U,0);lo=Math.min(lo,vth,vth-U,0)});const room=Math.min(cy-(sr.y+48),sr.y+sr.h-28-cy);if(room>20)k=Math.min(k,room/Math.max(hi,-lo,1));k=Math.min(k,(sr.w/2.6)/Math.max(wd,1))}tri.forEach(([xx,vth,sub],j)=>{const X=ox+xx*s,Y=cy;const V=[X+Vx*k,Y-vth*k],Wt=[X+Vx*k,Y-(vth-U)*k];
      arr(X,Y,Wt[0],Wt[1],SC.acc,null,0);arr(X,Y,V[0],V[1],SC.cold,null,0);arr(Wt[0],Wt[1],V[0],V[1],SC.metal2,null,0);
      const gx=(X+V[0]+Wt[0])/3,gy=(Y+V[1]+Wt[1])/3,out=(p,d)=>{const dx=p[0]-gx,dy=p[1]-gy,n=Math.hypot(dx,dy)||1;return [p[0]+dx/n*d,p[1]+dy/n*d]};
      L.push({t:'V'+sub,c:SC.cold,p:out(V,20)},{t:'W'+sub,c:SC.acc,p:out(Wt,20)},{t:'U',c:SC.metal2,p:[V[0]+18,(V[1]+Wt[1])/2]})});
      x.font='500 14px "JetBrains Mono", monospace';for(const l of L){l.w=x.measureText(l.t).width+18;l.h=26}
      const yTop=sr.y+16+24+4,yBot=sr.y+sr.h-(rf?40:8),cl=l=>{l.p[0]=clamp(l.p[0],sr.x+l.w/2+2,sr.x+sr.w-l.w/2-2);l.p[1]=clamp(l.p[1],yTop+l.h/2,yBot-l.h/2)};L.forEach(cl);
      for(let it=0;it<40;it++){let mv=false;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],ox_=(a.w+b.w)/2-Math.abs(a.p[0]-b.p[0]),oy_=(a.h+b.h)/2-Math.abs(a.p[1]-b.p[1]);if(ox_>0&&oy_>0){mv=true;if(oy_<=ox_||it>20){const d=(a.p[1]<b.p[1]?-1:1)*oy_/2;a.p[1]+=d;b.p[1]-=d}else{const d=(a.p[0]<b.p[0]?-1:1)*ox_/2;a.p[0]+=d;b.p[0]-=d}cl(a);cl(b)}}if(!mv)break}
      for(const l of L)pill(l.p[0],l.p[1],l.t,l.c)}
    if(rf){x.font='500 14px "JetBrains Mono", monospace';const tx=LAYOUT==='phone'||sr.w<420?'Riding the rotor':'Riding the rotor: the stators sweep past';pill(sr.x+sr.w/2,sr.y+sr.h-18,tx,SC.ink2)}}
  function drawCen(dt){const c=HS.cen,U2=HERO.U2,s=Math.min(sr.w,sr.h-34)/2/4.8,cx=sr.x+sr.w/2,cy=sr.y+(sr.h-30)/2,kv=1/100,om=U2*kv/3.0*.5;if(!RM())rotY+=(dt||0)*om;
    const bs=HERO.bs*Math.PI/180,cc=(1.95-Math.tan(bs)*3.3/3.0)/2,th=tt=>-(1.95*tt-cc*tt*tt),rr=tt=>((.9+2.1*(1-Math.cos(Math.PI*tt/2)))+(1.9+1.1*(1-Math.cos(Math.PI*tt/2))))/2;
    x.strokeStyle='#f4f1ea30';x.lineWidth=1.5;for(const R of [3.0,3.3,4.4]){x.beginPath();x.arc(cx,cy,R*s,0,7);x.stroke()}
    // diffuser vanes
    x.strokeStyle=SC.metal;x.lineWidth=3;for(let i=0;i<19;i++){x.beginPath();for(let j=0;j<=12;j++){const R=3.3+1.1*j/12,a=i/19*2*Math.PI+Math.tan(68*Math.PI/180)*Math.log(R/3.3);const px=cx+R*s*Math.cos(a),py=cy-R*s*Math.sin(a);j?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}
    // hub
    x.fillStyle='#3a3d42';x.beginPath();x.arc(cx,cy,.9*s,0,7);x.fill();
    // blades (12 + 12 splitters), rotating counter-clockwise on screen
    for(let i=0;i<24;i++){const t0=i%2?.35:0,a0=i/24*2*Math.PI+rotY;x.strokeStyle=SC.metal2;x.lineWidth=i%2?2.5:3.5;x.beginPath();for(let j=0;j<=20;j++){const tt=t0+(1-t0)*j/20,R=rr(tt),a=a0-th(tt);const px=cx+R*s*Math.cos(a),py=cy-R*s*Math.sin(a);j?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}
    // particles spiralling out
    for(const p of parts){if(p.R==null||p.R>4.7){p.R=1+Math.random()*.6;p.A=Math.random()*2*Math.PI}const R=p.R,vt=R<3?c.Vt2*(R-1)/2:c.Vt2*3/R,vr=R<3?c.Vr2*1.2:c.Vr2*3/R;
      if(!RM()){p.R+=vr*kv*(dt||0)*.5;p.A+=vt*kv*(dt||0)*.5/R}const px=cx+R*s*Math.cos(p.A),py=cy-R*s*Math.sin(p.A),n=Math.hypot(vt,vr)||1,L=6;
      x.strokeStyle=R<3?mixCol(SC.cold,SC.cold2,(R-1)/2):mixCol(SC.cold2,SC.pale,(R-3)/1.5);x.lineWidth=2;x.beginPath();x.moveTo(px,py);x.lineTo(px-(vr*Math.cos(p.A)-vt*Math.sin(p.A))/n*L,py+(vr*Math.sin(p.A)+vt*Math.cos(p.A))/n*L);x.stroke()}
    tag(cx,sr.y+sr.h-16,sr.w<420?'impeller · vaned diffuser':'impeller (seen from the front) · vaned diffuser');
    // exit triangle at the rim (top of the wheel): radial up, tangential to the left (rotation ccw)
    const k=.0045*s,X=cx,Y=cy-3.0*s;arr(X,Y,X-c.Vt2*k,Y-c.Vr2*k,SC.cold,'V₂');arr(X,Y,X-(c.Vt2-U2)*k,Y-c.Vr2*k,SC.acc,'W₂')}
  function fanDesign(sp){const f=[.3,.65,1][sp],r=3.6*f,Ut=420,U=Ut*f,Vx=170,dh=1005*288.15*(Math.pow(1.5,.2857)-1)/.9,Vt2=dh/U;const b1=R2D(Math.atan(U/Vx)),b2=R2D(Math.atan((U-Vt2)/Vx)),a2=R2D(Math.atan(Vt2/Vx));return {r,b1,b2,a2}}
  return {init,resize,setOn,draw:dt=>{t+=dt;draw(dt)},redraw:()=>draw(0),get on(){return on}};})();
/* STAGE facade: delegates to the 3D world when it runs, else the 2D stage */
const STAGE={g3:null,resize(){S2.resize();if(this.g3)this.g3.resize()},update(){if(this.g3)this.g3.update();if(S2.on&&RM())S2.redraw()},mode(){return HERO.mode},
  fly(s,user){if(this.g3)this.g3.fly(s,user);if(S2.on)S2.redraw()},flash(){if(this.g3&&this.g3.flash)this.g3.flash()},surge(k){if(this.g3&&this.g3.surge)this.g3.surge(k)},reloft(a,b,c){if(this.g3&&this.g3.reloft)this.g3.reloft(a,b,c)},
  use2d(note){S2.setOn(true);if(this.g3)this.g3.setOn(false);const n=$('#glnote');
    if(note){HERO.view='flat';$$('#viewSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==='flat'));const b3=$('#viewSeg [data-v="3d"]');if(b3&&!this.g3)b3.disabled=true}
    if(note==='slow'&&this.g3){n.innerHTML='';n.append(document.createTextNode('3D was running slowly, so this is the flat view. '),h('button',{class:'lnk',type:'button',onclick:()=>{n.style.display='none';setView('3d')}},'Try 3D again'));n.style.display='flex'}
    else if(note&&!this.g3){n.textContent='Showing the flat view. Your device could not start 3D.';n.style.display='block';clearTimeout(this._nt);this._nt=setTimeout(()=>{n.style.display='none'},8000)}
    else n.style.display='none';try{DECK.update()}catch(e){}},
  use3d(){if(!this.g3)return false;$('#glnote').style.display='none';S2.setOn(false);this.g3.setOn(true);try{DECK.update()}catch(e){};return true}};
window.STAGE=STAGE;
