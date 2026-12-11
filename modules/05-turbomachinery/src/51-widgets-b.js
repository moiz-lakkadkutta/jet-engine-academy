/* ================= widgets B: m4-m7 ================= */
/* ---------- W4a compressor map ---------- */
function mapWidget(el,mode){/* mode: 'explore' | 'full' | 'exercise' */const M=PHY.MAP;
  const fr=frame(el,mode==='exercise'?{title:'Exercise A: plot the working line',job:'For each speed, drag the point along its speed line until the nozzle balance bar is centred. Then read the surge margin at 70% and 100%.'}:
   mode==='explore'?{title:'The compressor map',job:'Slide the shaft speed. The dot rides the working line. Watch the gap to the surge line.',cap:'Illustrative map, built from simple formulas.'}:
   {title:'The compressor map',job:'(1) Take the engine from idle to 100% and read the surge margin on the way. (2) At 70% speed the margin is thin. Fix it. (3) Slam the throttle from 70%. Can you keep it out of surge?',predict:['You push the throttle forward hard. In the first half second the operating point moves...',['right, along the working line','up, towards the surge line','down, away from surge'],1],cap:'Illustrative map, built from simple formulas. Green islands: efficiency, best in the middle.'});
  let n=mode==='exercise'?.6:1,tau=1,bleed=false,lim=false,slam=null,surgeT=0,trail=[],fail=null;const svg=sv('svg',{role:'img','aria-label':'Compressor map'},fr.vis),sum=h('p',{class:'sr','aria-live':'polite'});fr.vis.append(sum);
  const ex={pts:{},sel:.6};
  let sN,sT,bS,lS;
  if(mode!=='exercise'){sN=slider(fr.ctl,{l:'Shaft speed',min:60,max:105,step:1,v:100,f:v=>`${v}%`,on:v=>{n=v/100;draw()}});
    if(mode==='full'){sT=slider(fr.ctl,{l:'Fuel (turbine temp) τ',min:.9,max:1.2,step:.01,v:1,f:v=>v.toFixed(2),on:v=>{tau=v;draw()}});
      const sw=h('div',{});fr.ctl.append(sw);bS=swc(sw,{l:'Bleed valve open',on:v=>{bleed=v;draw()}});lS=swc(sw,{l:'Acceleration limiter',on:v=>{lim=v}});
      fr.foot.append(h('button',{class:'btn-p',type:'button',onclick:doSlam},'Slam the throttle'))}}
  else{const sg=seg(fr.ctl,{l:'Speed line',opts:['60%','70%','80%','90%','100%'],v:0,on:i=>{ex.sel=[.6,.7,.8,.9,1][i];draw()}});ex.seg=sg;
    ex.sl=slider(fr.ctl,{l:'Point along the line (flow)',min:0,max:1000,step:1,v:500,f:v=>'',on:v=>{const nn=ex.sel,m=M.msu(nn)+(M.mch(nn)-M.msu(nn))*v/1000;ex.pts[nn]=m;draw()}});
    const ans=h('div',{class:'mlin'});ans.append(h('label',{class:'fld'},'Surge margin at 70% (%)',h('input',{type:'number',step:.1,id:'exA70'})),h('label',{class:'fld'},'Surge margin at 100% (%)',h('input',{type:'number',step:.1,id:'exA100'})));fr.ctl.after(ans);
    ans.append(h('button',{class:'btn-o',type:'button',onclick:()=>{const a=+$('#exA70',ans).value,b=+$('#exA100',ans).value,ok=Math.abs(a-7.9)<=1.5&&Math.abs(b-22)<=1.5;fr.aha(ok?'Both within 1.5 points. The margin is thinnest at low speed: the front stages are pushed towards stall there (m3), which lowers the surge line; bleed or variable vanes restore it.':'Not yet. Read the bracket between your point and the surge line at the same flow: SM = PR(surge)/PR(working) − 1.',ok)}},'Check my answers'))}
  fr.reset(()=>{n=mode==='exercise'?.6:1;tau=1;bleed=false;slam=null;trail=[];if(sN)sN.set(100);if(sT)sT.set(1);if(bS)bS.set(false);ex.pts={};fr.unaha();draw()});
  function doSlam(){if(slam)return;const n0=n;slam={n0,t:0};trail=[];fail=null;let last=performance.now();
    const step=now=>{const dt=Math.min(.05,(now-last)/1000)*(RM()?4:1);last=now;let tt=1.15;if(lim){tt=1.15;while(tt>1){const o=M.op(n,tt,bleed);if(o&&o.SM>=.05)break;tt-=.005}}
      tau=tt;const o=M.op(n,tau,bleed);if(!o){surgeT=2;STAGE.surge&&STAGE.surge(2);{const ms=M.msu(n);fail={m:ms,PR:M.PR(ms,n),t:performance.now()}}fr.aha('Surge. The control would cut fuel now. The extra fuel heated the gas before the heavy rotor could speed up, so the operating point jumped up its speed line, past the surge line. Try again with the acceleration limiter on.',false);n=n0;tau=1;slam=null;if(sT)sT.set(1);draw();return}
      trail.push([o.m,o.PR]);n+=.25*(tau-1)*dt*4;if(sN)sN.set(Math.round(n*100));if(sT)sT.set(+tau.toFixed(2));draw();
      if(n>=1){n=1;tau=1;slam=null;if(sT)sT.set(1);if(sN)sN.set(100);draw();fr.aha(lim?'Made it. The limiter held at least 5% margin all the way. The working line is not a property of the compressor. It is set by what is downstream, and you can move it.':'Made it this time. Note how close the dot came to the line.');return}
      requestAnimationFrame(step)};requestAnimationFrame(step)}
  function draw(){const c=COL(),W=fr.W(),H=Math.max(340,Math.min(400,W*.72));const A=chart(svg,{W,H,x0:.3,x1:1.12,y0:1,y1:14,xt:[.4,.6,.8,1],yt:[2,4,6,8,10,12,14],xl:'Corrected air flow (fraction of design)',yl:'Pressure ratio',xf:v=>Math.round(v*100)+'%',pad:{r:46}});const spl=[];
    // efficiency islands
    for(const lv of [.8,.83,.85]){const L=[],Rr=[];for(let nn=.6;nn<=1.0501;nn+=.0125){const q=(.87-.25*Math.pow(nn-.97,2)-lv)/.25;if(q<0)continue;const d=Math.sqrt(q),xa=.45-d,xb=.45+d,mm=x=>M.msu(nn)+(M.mch(nn)-M.msu(nn))*x;if(xa>0)L.push([mm(xa),nn]);if(xb<1)Rr.push([mm(xb),nn])}
      const pts=L.concat(Rr.reverse()).map(p=>[A.X(p[0]),A.Y(M.PR(p[0],p[1]))]);if(pts.length>2)sv('path',{d:'M'+pts.map(p=>p.join(' ')).join('L')+'Z',fill:c.ok,'fill-opacity':.09,stroke:c.ok,'stroke-opacity':.55,'stroke-width':1},svg);
}
    for(const nn of [.6,.7,.8,.9,.95,1,1.05]){const pts=[];for(let i=0;i<=40;i++){const m=M.msu(nn)+(M.mch(nn)-M.msu(nn))*i/40;pts.push([A.X(m),A.Y(M.PR(m,nn))])}const mc=M.mch(nn);pts.push([A.X(mc),A.Y(.7*M.PR(mc,nn))]);line(svg,pts,{stroke:c.ink2,'stroke-width':1.7});
      if(nn!==.95)spl.push([A.X(mc)+5,A.Y(M.PR(mc,nn))+5,Math.round(nn*100)+'%'])}
    spl.sort((a,b)=>b[1]-a[1]);for(let i=1;i<spl.length;i++)if(spl[i-1][1]-spl[i][1]<17)spl[i][1]=spl[i-1][1]-17;for(const q of spl)svt(svg,Math.min(q[0],W-42),q[1],q[2],{fill:c.ink2,'paint-order':'stroke',stroke:c.surf,'stroke-width':3});
    const su=[];for(let m=.32;m<=1.08;m+=.01)su.push([A.X(m),A.Y(M.PRs(m))]);
    {const z=su.concat([[su[su.length-1][0],A.Y(14)],[su[0][0],A.Y(14)]]);sv('path',{d:'M'+z.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z',fill:c.bad,opacity:.08},svg);svt(svg,A.X(.42),A.Y(10.6),'no-go:',{fill:c.bad,'font-weight':600,opacity:.9});svt(svg,A.X(.42),A.Y(10.6)+18,'surge',{fill:c.bad,'font-weight':600,opacity:.9})}
    line(svg,su,{stroke:c.bad,'stroke-width':2.6});svt(svg,A.X(.72)-10,A.Y(M.PRs(.72))-4,'surge line',{fill:c.bad,'font-weight':600,'text-anchor':'end','paint-order':'stroke',stroke:c.surf,'stroke-width':4});
    if(mode!=='exercise'){const k=M.K(tau,bleed),wl=[];for(let p=1.5;p<=13;p+=.1){const m=M.wlm(p,k);if(m>=.3&&m<=1.12)wl.push([A.X(m),A.Y(p)])}line(svg,wl,{stroke:c.ink,'stroke-width':2,'stroke-dasharray':'7 5'});{const lx=A.p.l+12,ly=A.p.t+14;sv('line',{x1:lx,y1:ly,x2:lx+26,y2:ly,stroke:c.ink,'stroke-width':2,'stroke-dasharray':'7 5'},svg);svt(svg,lx+32,ly+5,'working line',{fill:c.ink,'font-weight':600})}}
    if(trail.length>1)line(svg,trail.map(p=>[A.X(p[0]),A.Y(p[1])]),{stroke:c.acc,'stroke-width':2,opacity:.6});
    if(fail&&performance.now()-fail.t<8000&&mode==='full'){const fx=A.X(fail.m),fy=A.Y(fail.PR);for(let i=0;i<10;i++){const a=i/10*2*Math.PI;sv('line',{x1:fx+Math.cos(a)*9,y1:fy+Math.sin(a)*9,x2:fx+Math.cos(a)*18,y2:fy+Math.sin(a)*18,stroke:c.bad,'stroke-width':2.4,'stroke-linecap':'round'},svg)}sv('circle',{cx:fx,cy:fy,r:7,fill:c.bad},svg);
      svt(svg,fx-14,fy-26,'surged here',{fill:c.bad,'font-weight':700,'text-anchor':'end','paint-order':'stroke',stroke:c.surf,'stroke-width':4})}
    if(mode==='exercise'){const nn=ex.sel;let done=0;for(const k in ex.pts){const m=ex.pts[k],p=M.PR(m,+k),ok=Math.abs(m-M.wlm(p,M.K(1,false)))<.004;if(ok)done++;sv('circle',{cx:A.X(m),cy:A.Y(p),r:7,fill:ok?c.ok:c.acc,stroke:c.surf,'stroke-width':2},svg)}
      const m=ex.pts[nn]!=null?ex.pts[nn]:M.msu(nn)+(M.mch(nn)-M.msu(nn))*.5,p=M.PR(m,nn),bal=m-M.wlm(p,M.K(1,false));sv('circle',{cx:A.X(m),cy:A.Y(p),r:11,fill:'none',stroke:c.acc,'stroke-width':3},svg);
      if(!ex.bsv){ex.bsv=sv('svg',{role:'img','aria-label':'Nozzle balance'});svg.after(ex.bsv)}const bs=ex.bsv,BH=62;bs.setAttribute('width',W);bs.setAttribute('height',BH);bs.setAttribute('viewBox',`0 0 ${W} ${BH}`);bs.innerHTML='';
      const bx=W/2,bw=Math.min(260,W-40);svt(bs,bx,18,'nozzle balance: centre the dot',{fill:c.ink2,'text-anchor':'middle'});sv('rect',{x:bx-bw/2,y:34,width:bw,height:12,rx:6,fill:c.tile},bs);sv('line',{x1:bx,x2:bx,y1:28,y2:52,stroke:c.ink},bs);sv('circle',{cx:bx+clamp(bal/.05,-1,1)*bw/2,cy:40,r:8,fill:Math.abs(bal)<.004?c.ok:c.acc},bs);
      if(done===5){const wl=[.6,.7,.8,.9,1].map(k=>[A.X(ex.pts[k]),A.Y(M.PR(ex.pts[k],k))]);line(svg,wl,{stroke:c.ink,'stroke-width':2})}
      fr.chips([['placed',`${done} of 5`,done===5?'ok':''],['this point',`flow ${(m*100).toFixed(1)}%, PR ${p.toFixed(2)}`],['SM here',`${((M.PRs(m)/p-1)*100).toFixed(1)}%`]]);return}
    const o=M.op(n,tau,bleed);if(!o){svt(svg,W/2,40,'SURGE',{fill:c.bad,'font-weight':700,'text-anchor':'middle','font-size':18});fr.chips([['','surge','bad']]);return}
    const dx=A.X(o.m),dy=A.Y(o.PR),sy=A.Y(M.PRs(o.m));sv('line',{x1:dx,x2:dx,y1:dy-10,y2:sy+2,stroke:c.acc,'stroke-width':2},svg);sv('line',{x1:dx-6,x2:dx+6,y1:sy+2,y2:sy+2,stroke:c.acc,'stroke-width':2},svg);
    {const ty=(dy+sy)/2+5,hitL=x0=>spl.some(q=>q[0]<x0+92&&q[0]+q[2].length*8.5>x0&&Math.abs(q[1]-ty)<16),lft=dx+100>W-4||hitL(dx+10);svt(svg,lft?dx-10:dx+10,ty,`SM ${(o.SM*100).toFixed(1)}%`,{fill:c.acc,'font-weight':600,'paint-order':'stroke',stroke:c.surf,'stroke-width':4,'text-anchor':lft?'end':'start'})}
    sv('circle',{cx:dx,cy:dy,r:9,fill:c.acc,stroke:c.surf,'stroke-width':3},svg);const sm=o.SM*100;
    fr.chips([['speed',`${fmt(n*100)}%`],['flow',`${(o.m*100).toFixed(1)}%`],['PR',o.PR.toFixed(2)],['η',(o.eta*100).toFixed(1)+'%'],['surge margin',sm.toFixed(1)+'%',sm>=15?'ok':sm>=8?'warn':'bad']]);
    sum.textContent=`Speed ${fmt(n*100)} percent, pressure ratio ${o.PR.toFixed(2)}, surge margin ${sm.toFixed(1)} percent.`;
    if(mode==='full'&&n<=.72&&bleed&&sm>15&&!slam)fr.aha('Bleed open: the margin at 70% is back to about 18%. The bleed lets the choked turbine pass relatively more of the compressor\'s air, so the working line swings away from surge.');
    if(mode==='explore'&&n<=.72)fr.aha('At 70% the margin is under 8%. The cliff edge is close at low speed. The next lesson\'s tools (bleed, variable vanes) exist for exactly this.',false);}
  fr.onResize=draw;draw();return fr;}
WID.reg.W4a=el=>mapWidget(el,'full');WID.reg.W4ae=el=>mapWidget(el,'explore');WID.reg.MAPX=el=>mapWidget(el,'exercise');
/* ---------- W4b / W11b Moore-Greitzer ---------- */
function mgWidget(el,ctrl){const G=PHY.MG;const fr=frame(el,ctrl?{title:'Soften the fall',job:'Close the throttle past stall with k = 0 and note the drop. Reopen. Now set k = 0.25 and do it again.',cap:'Moore-Greitzer model (1986), one-mode form. γ_eff = γ_T + kJ.'}:
  {title:'Stall or surge?',job:'Close the throttle until the compressor gives up. Then change B and do it again.',predict:['Bigger B means more air stored behind the compressor (or faster blades). A big B makes the breakdown...',['gentler','more violent'],1],cap:'Moore-Greitzer model (1986), one-mode form. Time in rotor revolutions.'});
  el.classList.add('bstick');let gam=.75,B=.2,k=0,run=!RM(),s=G.init(),xi=0,hist=[],tr=[],max=0,minPhi=1;const P=h('div',{style:'display:flex;flex-wrap:wrap;gap:12px'});fr.vis.append(P);
  let tab=0;const tabs=seg(fr.vis,{l:'View',hideL:1,opts:['Pressure vs flow','Over time'],v:0,on:i=>{tab=i;draw()}});fr.vis.prepend(tabs.el);
  const s1=sv('svg',{role:'img','aria-label':'Flow and pressure plane'},P),s2=sv('svg',{role:'img','aria-label':'Time traces'},P),sum=h('p',{class:'sr','aria-live':'polite'});fr.vis.append(sum);
  const sG=slider(fr.ctl,{l:'Throttle opening γ_T',min:.4,max:.9,step:.01,v:gam,f:v=>v.toFixed(2),on:v=>{gam=v}}),sB=slider(fr.ctl,{l:'B (Greitzer)',min:.1,max:2,step:.05,v:B,f:v=>v.toFixed(2),on:v=>{B=v}});
  const sK=ctrl?slider(fr.ctl,{l:'Feedback gain k',min:0,max:.5,step:.01,v:0,f:v=>v.toFixed(2),on:v=>{k=v}}):null;
  const rb=h('button',{class:'btn-o',type:'button',onclick:()=>{run=!run;rb.textContent=run?'Pause':'Run'}},run?'Pause':'Run');fr.foot.append(rb);
  if(RM())fr.foot.append(h('button',{class:'btn-o',type:'button',onclick:()=>{adv(6*Math.PI*5);draw()}},'Next 5 revolutions'));
  fr.reset(()=>{s=G.init();xi=0;hist=[];tr=[];gam=.75;B=.2;k=0;sG.set(gam);sB.set(B);if(sK)sK.set(0);max=0;fr.unaha();draw()});
  function adv(dxi){const n=Math.round(dxi/.05);for(let i=0;i<n;i++){s=G.step(s,B,gam,k,.05);xi+=.05;if(i%6===0){hist.push([xi/(2*Math.PI),s[0],s[1],s[2]]);tr.push([s[0],s[1]])}}
    const lim=xi/(2*Math.PI)-120;while(hist.length&&hist[0][0]<lim)hist.shift();while(tr.length>240)tr.shift();
    HERO.stallJ=s[2];HERO.surgePhi=B>.7?s[0]:null;checkAha()}
  function checkAha(){if(s[0]<-.05)fr.aha(`Surge: the flow reversed (Φ down to ${s[0].toFixed(2)}). The stored air behind the compressor blows back through it, then the cycle repeats. Stall and surge are the same instability meeting two different systems.`);
    else if(s[2]>1&&!ctrl)fr.aha(`Rotating stall: the pressure rise has collapsed to ${s[1].toFixed(2)} and a stall cell runs round the annulus. Now reopen the throttle to where it stalled. It stays stalled: it is easier to stay out of stall than to get out of it.`);
    if(ctrl&&k>=.2&&gam<=.58)fr.aha(`With k = ${k.toFixed(2)} the pressure rise only eases to ${s[1].toFixed(3)} with J ${s[2].toFixed(2)}. Control does not have to prevent the instability. It can change its character from a cliff to a slope.`)}
  function draw(){const c=COL(),W=fr.W(),two=W>=620,w1=two?Math.floor((W-12)*.5):W,H=two?260:240;tabs.el.style.display=two?'none':'';s1.style.display=two||tab===0?'':'none';s2.style.display=two||tab===1?'':'none';
    const A=chart(s1,{W:w1,H,x0:-.3,x1:.8,y0:0,y1:.8,xt:[0,.2,.4,.6,.8],yt:[0,.2,.4,.6,.8],xl:'Flow Φ',yl:'Pressure rise Ψ',xf:v=>v.toFixed(1),yf:v=>v.toFixed(1)});
    const ch=[];for(let p=-.3;p<=.8;p+=.01)ch.push([A.X(p),A.Y(G.psic(p))]);line(s1,ch,{stroke:c.ink2,'stroke-width':2});
    const th=[];for(let q=0;q<=.8;q+=.01){const g=gam+k*s[2];th.push([A.X(g*Math.sqrt(q)),A.Y(q)])}line(s1,th,{stroke:c.cold,'stroke-width':1.6,'stroke-dasharray':'5 4'});svt(s1,th[th.length-1][0]-6,th[th.length-1][1]+16,'throttle',{fill:c.cold,'text-anchor':'end','paint-order':'stroke',stroke:c.surf,'stroke-width':4});
    if(tr.length>1)line(s1,tr.map(p=>[A.X(p[0]),A.Y(p[1])]),{stroke:c.acc,'stroke-width':1.5,opacity:.5});sv('circle',{cx:A.X(clamp(s[0],-.3,.8)),cy:A.Y(clamp(s[1],0,.8)),r:7,fill:c.acc,stroke:c.surf,'stroke-width':2},s1);
    // annulus ring
    const rr=20,rx=A.X(-.3)+rr+12,ry=A.Y(.2);sv('circle',{cx:rx,cy:ry,r:rr,fill:'none',stroke:c.line,'stroke-width':10},s1);if(s[2]>.05){const ph=.4*xi;for(let i=0;i<24;i++){const a=i/24*2*Math.PI,b=Math.sqrt(s[2])*Math.cos(a-ph)/2;if(b>0)sv('circle',{cx:rx+rr*Math.cos(a),cy:ry+rr*Math.sin(a),r:4,fill:c.bad,opacity:clamp(b,0,1)},s1)}}
    svt(s1,rx+rr+10,ry+5,s[2]>.05?'stall cell':'annulus',{fill:s[2]>.05?c.bad:c.ink3});
    const w2=two?W-w1-12:W,now=xi/(2*Math.PI),T=chart(s2,{W:w2,H,x0:Math.max(0,now-120),x1:Math.max(120,now),y0:-.3,y1:ctrl?3.2:.8,xt:[],yt:ctrl?[0,1,2,3]:[0,.4,.8],xl:'Rotor revolutions (last 120)',yl:'Over time',yf:v=>v.toFixed(1)});
    if(hist.length>1){line(s2,hist.map(p=>[T.X(p[0]),T.Y(p[2])]),{stroke:c.acc,'stroke-width':2});line(s2,hist.map(p=>[T.X(p[0]),T.Y(p[1])]),{stroke:c.cold,'stroke-width':1.6});if(ctrl)line(s2,hist.map(p=>[T.X(p[0]),T.Y(Math.min(3.2,p[3]))]),{stroke:c.bad,'stroke-width':1.6,'stroke-dasharray':'4 3'});
}
    {let x=w2-8;const it=ctrl?[['J',c.bad],['Φ',c.cold],['Ψ',c.acc]]:[['Φ flow',c.cold],['Ψ pressure',c.acc]];for(const [t,col] of it){const tw=t.length*8.5+6;svt(s2,x,T.p.t-15,t,{fill:col,'text-anchor':'end'});x-=tw;sv('line',{x1:x-16,x2:x-2,y1:T.p.t-20,y2:T.p.t-20,stroke:col,'stroke-width':2.5},s2);x-=30}}
    fr.chips([['Φ',s[0].toFixed(3)],['Ψ',s[1].toFixed(3)],['J',s[2].toFixed(2),s[2]>.5?'bad':'ok'],(()=>{const st=s[0]<-.02||(B>.7&&s[2]<.5&&hist.some(p=>p[1]<0))?'surge':s[2]>.5?'rotating stall':'unstalled';return ['state',st,st==='unstalled'?'ok':'bad']})()]);
    sum.textContent=`Flow ${s[0].toFixed(2)}, pressure rise ${s[1].toFixed(2)}, stall amplitude ${s[2].toFixed(2)}.`}
  fr.onResize=draw;draw();fr.tick(dt=>{if(!run)return;adv(60*Math.min(dt,.05));draw()});return fr;}
WID.reg.W4b=el=>mgWidget(el,false);WID.reg.W11b=el=>mgWidget(el,true);
/* ---------- W5 impeller ---------- */
function impWidget(el,simple){const fr=frame(el,simple?{title:'Spin your own impeller',job:'Slide the rim speed. Watch where the pressure comes from.'}:{title:'Spin your own impeller',job:'Reach a pressure ratio of 4 with the air leaving the wheel below Mach 1.',predict:['Add more backsweep at the same rpm. The pressure ratio will...',['rise','fall','stay the same'],1],cap:'Fixed: efficiency 0.80, inlet 288 K, inlet mean blade speed 0.5 U₂, inlet air speed 0.3 U₂. Slip from Wiesner (1967).'});
  const U0=simple?500:420;if(!simple)el.classList.add('bstick');let U2=U0,bs=30,Z=20,p2=.3,ph=0;const P=h('div',{style:'display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start'});fr.vis.append(P);const s1=sv('svg',{role:'img','aria-label':'Impeller front view'},P),s2=sv('svg',{role:'img','aria-label':'Where the pressure comes from'},P);
  const sU=slider(fr.ctl,{l:'Rim speed U₂',min:300,max:650,step:5,v:U2,f:v=>`${v} m/s`,on:v=>{U2=v;draw();hero()}});let sB,sZ,sP;
  if(!simple){sB=slider(fr.ctl,{l:'Backsweep',min:0,max:50,step:1,v:bs,f:v=>`${v}°`,on:v=>{bs=v;draw();hero()}});sZ=slider(fr.ctl,{l:'Number of blades',min:8,max:30,step:1,v:Z,f:v=>String(v),on:v=>{Z=v;draw()}});sP=slider(fr.ctl,{l:'Exit flow coefficient φ₂',min:.2,max:.5,step:.01,v:p2,f:v=>v.toFixed(2),on:v=>{p2=v;draw()}})}
  fr.reset(()=>{U2=U0;bs=30;Z=20;p2=.3;sU.set(U2);if(sB){sB.set(bs);sZ.set(Z);sP.set(p2)}fr.unaha();draw()});
  let ht=0;function hero(){clearTimeout(ht);ht=setTimeout(()=>setHero({U2,bs}),120)}
  function draw(){const c=COL(),W=fr.W(),two=W>=600,w1=two?Math.min(340,Math.floor(W*.5)):W,H=Math.min(300,Math.max(260,w1*.8)),r=PHY.centrifugal(U2,bs,Z,p2);
    s1.setAttribute('width',w1);s1.setAttribute('height',H);s1.setAttribute('viewBox',`0 0 ${w1} ${H}`);s1.innerHTML='';const cx=Math.round(w1*.42),cy=H/2,R=Math.min(w1*.84,H)/2-30,r1=R*.3;
    sv('circle',{cx,cy,r:R,fill:c.tile,stroke:c.line},s1);sv('circle',{cx,cy,r:r1,fill:c.surf,stroke:c.line},s1);
    const cc=(1.95-Math.tan(rad(bs))*3.3/3)/2,full=Z>=16?Z/2:Z;const rot=RM()?0:ph*.6;
    for(let b=0;b<Z;b++){const split=Z>=16&&b%2===1,t0=split?.35:0,a0=b/Z*2*Math.PI+rot;let d='';for(let i=0;i<=24;i++){const t=t0+(1-t0)*i/24,th=-(1.95*t-cc*t*t),rr=r1+(R-r1)*t;const a=a0+th;d+=(i?'L':'M')+(cx+rr*Math.cos(a)).toFixed(1)+' '+(cy+rr*Math.sin(a)).toFixed(1)}
      sv('path',{d,stroke:split?c.ink3:c.metal,'stroke-width':split?2:3,fill:'none','stroke-linecap':'round'},s1)}
    // exit triangle at the rim (right side, where rotation points down): V2 = W2 + U2, drawn big with labels to the right
    {const k=Math.min(.24,(H/2-30)/Math.max(r.Vt2,1),110/U2),ex=cx+R,ey=cy,V=[r.Vr2*k,r.Vt2*k],Wv=[r.Vr2*k,(r.Vt2-U2)*k],g=sv('g',{},s1);
      sv('circle',{cx:ex,cy:ey,r:4,fill:c.ink},g);arrow(g,ex,ey,ex+Wv[0],ey+Wv[1],c.acc,{w:2.6});arrow(g,ex+Wv[0],ey+Wv[1],ex+V[0],ey+V[1],c.metal,{w:2.2});arrow(g,ex,ey,ex+V[0],ey+V[1],c.cold,{w:2.8});
      const lt=(y,t,col)=>svt(g,ex+V[0]+8,y+5,t,{fill:col,class:'mono','font-weight':700,'paint-order':'stroke',stroke:c.surf,'stroke-width':4});let yw=ey+Wv[1],yv=ey+V[1],yu=(yw+yv)/2;if(yu-yw<18)yw=yu-18;if(yv-yu<18)yv=yu+18;lt(yw,'W₂',c.acc);lt(yu,'U₂',c.ink2);lt(yv,'V₂',c.cold);}
    svt(s1,cx,H-6,'front view · turning clockwise ↻',{fill:c.ink3,'text-anchor':'middle'});
    const w2=two?W-w1-12:W,H2=156;s2.setAttribute('width',w2);s2.setAttribute('height',H2);s2.setAttribute('viewBox',`0 0 ${w2} ${H2}`);s2.innerHTML='';svt(s2,0,18,'Where the pressure comes from',{fill:c.ink,'font-weight':600});
    const parts=[['Whirl (centrifugal)',r.fc,c.cold],['Slowing in the wheel',r.fr,c.ok],['Diffuser still to do',r.fk,c.warm]];let x=0;const bw=w2-2;
    parts.forEach(([l,f,col],i)=>{const w=Math.max(0,f*bw);sv('rect',{x,y:30,width:w,height:30,fill:col,opacity:.85},s2);svt(s2,8,90+i*24,`${l}: ${fmt(f*100)}%`,{fill:col===c.ok?c.ok:col});x+=w});
    const mst=r.M2<.95?'ok':r.M2<=1.05?'warn':'bad';
    fr.chips([['slip σ',r.sig.toFixed(3)],['ψ',r.psi.toFixed(3)],['ΔT₀',`${fmt(r.dT0)} K`],['PR',r.PR.toFixed(2),r.PR>=4?'ok':''],['exit Mach',r.M2.toFixed(2),mst],U2>550&&['rim',`above about 550 to 600 m/s the wheel's own stress and temperature become the limit`,'warn']]);
    if(!simple&&r.PR>=4&&r.M2<1)fr.aha('PR 4 with the exit below Mach 1. Half of this machine\'s pressure rise is a salad spinner. You cannot stall a salad spinner. That is why centrifugal compressors are so forgiving.');}
  fr.onResize=draw;draw();if(!RM())fr.tick(dt=>{ph+=dt;draw()});return fr;}
WID.reg.W5=el=>impWidget(el,false);WID.reg.W5s=el=>impWidget(el,true);
/* ---------- W6a turbine stage power ---------- */
function turbWidget(el,simple){const fr=frame(el,simple?{title:'One turbine stage, how many compressor stages?',job:'Raise the turbine loading and count the compressor stages it can drive.'}:{title:'One turbine stage, how many compressor stages?',job:'Make one turbine stage drive nine compressor stages.',predict:['Double the blade speed of both. The number of compressor stages one turbine stage can drive...',['doubles','quadruples','stays the same'],2],cap:'The compressor on the same shaft sits at 75% of the turbine\'s radius; each compressor stage has ψ = 0.35. Efficiency from Soderberg\'s correlation.'});
  let psi=1,U=450,phi=.6,R=.5;const svg=sv('svg',{role:'img'},fr.vis);if(!simple)el.classList.add('bstick');
  const sS=slider(fr.ctl,{l:'Loading ψ',min:.8,max:2.6,step:.01,v:psi,f:v=>v.toFixed(2),on:v=>{psi=v;draw()}});let sU,sP,sR;
  if(!simple){sU=slider(fr.ctl,{l:'Blade speed U',min:300,max:550,step:5,v:U,f:v=>`${v} m/s`,on:v=>{U=v;draw()}});sP=slider(fr.ctl,{l:'Flow φ',min:.4,max:1,step:.01,v:phi,f:v=>v.toFixed(2),on:v=>{phi=v;draw()}});sR=slider(fr.ctl,{l:'Reaction R',min:.2,max:.7,step:.01,v:R,f:v=>v.toFixed(2),on:v=>{R=v;draw()}})}
  fr.reset(()=>{psi=1;U=450;phi=.6;R=.5;sS.set(1);if(sU){sU.set(450);sP.set(.6);sR.set(.5)}fr.unaha();draw()});
  function draw(){const c=COL(),W=fr.W(),wide=W>=600,s=PHY.soderberg(phi,psi,R),n=psi/(.35*.5625),tb=PHY.turbBlades(s.b2,s.b3,.8,.33,.03),H=wide?330:560;svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML='';
    // compressor stage icons
    const iw=Math.min(26,(W-20)/13-4);for(let i=0;i<13;i++){const fl=clamp(n-i,0,1),x=10+i*(iw+4);sv('rect',{x,y:12,width:iw,height:34,rx:5,fill:c.tile,stroke:c.line},svg);if(fl>0)sv('rect',{x,y:12,width:iw*fl,height:34,rx:5,fill:i>=9?c.ok:c.cold},svg)}
    if(!simple){const gx=10+9*(iw+4)-2;sv('line',{x1:gx,x2:gx,y1:6,y2:52,stroke:c.acc,'stroke-width':2.5},svg);svt(svg,gx+4,8,'goal',{fill:c.acc,'font-weight':600,'dominant-baseline':'hanging'})}
    svt(svg,10,72,`1 turbine stage drives ${n.toFixed(1)} compressor stages`,{fill:c.ink,'font-weight':600});
    // cascade: five vanes, five blades
    const cw=wide?W*.5:W,cy0=84,ch=wide?H-cy0:262,yc=cy0+ch/2-10,x1=cw*.32,x2=cw*.68,g=sv('g',{},svg);
    const cl=sv('clipPath',{id:'w6c'+fr.id},svg);sv('rect',{x:0,y:cy0,width:cw,height:ch-28},cl);g.setAttribute('clip-path',`url(#w6c${fr.id})`);
    cascade(g,{yc,rows:[{chi1:s.a3,chi2:s.a2,x:x1,pitch:50,cx:42,t:.2,fill:c.ink3,count:2,op:.85},{chi1:s.b2,chi2:s.b3,x:x2,pitch:42,cx:36,t:.18,fill:c.warm,count:3}]});
    {const ar=(xe,vx,vt,col,lb)=>{const L=Math.hypot(vx,vt)||1,dx=vx/L,dy=-vt/L,len=40,ye=yc+23;arrow(g,xe-dx*len,ye-dy*len,xe,ye,col,{w:3});svt(g,xe-dx*len-4,ye-dy*len+(dy<0?18:-6),lb,{fill:col,class:'mono','font-weight':700,'text-anchor':'end','paint-order':'stroke',stroke:c.surf,'stroke-width':4})};
      const kq=s.k;ar(x1-27,phi,kq.vout,c.cold,'V₁');ar(x2-24,phi,kq.win,c.acc,'W₂')}
    svt(svg,x1,cy0+ch-8,'nozzle vanes',{fill:c.ink2,'text-anchor':'middle'});svt(svg,x2,cy0+ch-8,'rotor, moving ↑',{fill:c.ink2,'text-anchor':'middle'});
    const k=s.k,px=wide?cw+10:0,py=wide?cy0:cy0+ch+8,pw=wide?W-cw-10:W,ph=wide?H-cy0-4:H-py-4;
    triPanel(svg,px,py,pw,ph,c,phi,[{v:k.vin,w:k.win,l:'₂',t:'into rotor'},{v:k.vout,w:k.wout,l:'₃',t:'out of rotor'}]);
    fr.chips([['work',`${fmt(psi*U*U/1000)} kJ/kg`],['rotor turning',`${s.eR.toFixed(1)}°`],['exit swirl α₃',`${s.a3.toFixed(1)}°`],['efficiency',`${(s.eta*100).toFixed(1)}%`,s.eta>=.9?'ok':s.eta>=.87?'warn':'bad'],!simple&&['rotor blades (Zweifel 0.8)',String(tb.count)]]);
    if(n>=9-1e-9)fr.aha(`Nine stages at ψ = ${psi.toFixed(2)}${simple?'':` and any blade speed`}. It is the loading, not the speed, that sets the ratio: the blade speed cancels. A turbine blade is allowed five times the loading of a compressor blade, because its flow accelerates.`);}
  fr.onResize=draw;draw();return fr;}
WID.reg.W6a=el=>turbWidget(el,false);WID.reg.W6as=el=>turbWidget(el,true);
/* ---------- W6b stadium gate ---------- */
WID.reg.W6b=el=>{const fr=frame(el,{title:'The stadium gate',job:'Lower the pressure behind the nozzle. Watch the flow. Find the point where it stops responding.',predict:['Once the flow is choked, how can you get more gas through?',['lower the pressure behind','raise the pressure in front','nothing works'],1]});
  let PRn=1.2,p0=28,T0=1600,A=205,ph=0;el.classList.add('bstick');const P=h('div',{style:'display:flex;flex-wrap:wrap;gap:12px'});fr.vis.append(P);const s1=sv('svg',{role:'img','aria-label':'Nozzle passage'},P),s2=sv('svg',{role:'img','aria-label':'Mass flow against pressure ratio'},P);
  const a=slider(fr.ctl,{l:'p₀₄ ÷ p behind',min:1,max:4,step:.02,v:PRn,f:v=>v.toFixed(2),on:v=>{PRn=v;draw()}}),b=slider(fr.ctl,{l:'p₀₄ in front',min:10,max:40,step:.5,v:p0,f:v=>`${v} bar`,on:v=>{p0=v;draw()}}),
   cc=slider(fr.ctl,{l:'T₀₄ in front',min:1200,max:1900,step:10,v:T0,f:v=>`${fmt(v)} K`,on:v=>{T0=v;draw()}}),d=slider(fr.ctl,{l:'Throat area',min:100,max:400,step:1,v:A,f:v=>`${v} cm²`,on:v=>{A=v;draw()}});
  let maxedPR=false,raisedP=false;fr.reset(()=>{PRn=1.2;p0=28;T0=1600;A=205;a.set(PRn);b.set(p0);cc.set(T0);d.set(A);fr.unaha();draw()});
  function draw(){const c=COL(),W=fr.W(),two=W>=600,w1=two?Math.floor((W-12)*.45):W,H=two?220:150,r=PHY.nozzle(PRn,p0*1e5,T0,A/1e4);
    s1.setAttribute('width',w1);s1.setAttribute('height',H);s1.setAttribute('viewBox',`0 0 ${w1} ${H}`);s1.innerHTML='';const th=(H<200?26+A/400*28:40+A/400*40);
    const top=`M10 20 C${w1*.45} 20 ${w1*.55} ${H/2-th/2} ${w1-10} ${H/2-th/2}`,bot=`M10 ${H-20} C${w1*.45} ${H-20} ${w1*.55} ${H/2+th/2} ${w1-10} ${H/2+th/2}`;sv('path',{d:top,stroke:c.ink2,'stroke-width':4,fill:'none'},s1);sv('path',{d:bot,stroke:c.ink2,'stroke-width':4,fill:'none'},s1);
    for(let i=0;i<26;i++){const u=((i*.137+ph*(.2+r.M*.8))%1),x=10+u*(w1-20),half=lerp((H-40)/2,th/2,Math.pow(u,1.6)),y=H/2+((i*7919)%100/100-.5)*2*half*.85;sv('circle',{cx:x,cy:y,r:3,fill:u>.7?c.warm:c.cold,opacity:.8},s1)}
    if(r.choked){sv('line',{x1:w1-24,x2:w1-24,y1:H/2-th/2,y2:H/2+th/2,stroke:c.acc,'stroke-width':3},s1);svt(s1,w1/2,H-2,'choked: sonic at the throat',{fill:c.acc,'text-anchor':'middle','font-weight':600})}
    const w2=two?W-w1-12:W,C=chart(s2,{W:w2,H:two?240:210,x0:1,x1:4,y0:0,y1:Math.max(80,r.mdot*1.25),xt:[1,2,3,4],yt:[0,20,40,60,80].filter(v=>v<=Math.max(80,r.mdot*1.25)),xl:'Pressure ratio across the vanes',yl:'Mass flow (kg/s)'});
    const pts=[];for(let p=1;p<=4;p+=.02)pts.push([C.X(p),C.Y(PHY.nozzle(p,p0*1e5,T0,A/1e4).mdot)]);line(s2,pts,{stroke:c.ink2,'stroke-width':2});sv('line',{x1:C.X(1.852),x2:C.X(1.852),y1:C.Y(0),y2:C.p.t,stroke:c.ink3,'stroke-dasharray':'4 4'},s2);svt(s2,C.X(1.852)+4,C.p.t+14,'1.85',{fill:c.ink3});
    sv('circle',{cx:C.X(PRn),cy:C.Y(r.mdot),r:8,fill:c.acc,stroke:c.surf,'stroke-width':2},s2);
    fr.chips([['throat Mach',r.M.toFixed(2),r.choked?'warn':''],['mass flow',`${r.mdot.toFixed(1)} kg/s`],['flow function',r.F.toFixed(5)]]);
    if(r.choked&&PRn>=3)maxedPR=true;if(r.choked&&p0>30)raisedP=true;if(maxedPR&&raisedP)fr.aha('Past the gate\'s limit, only what happens upstream matters: more pressure in front pushes more through, lowering the pressure behind does nothing. This is why the turbine sets the compressor\'s working line.');}
  fr.onResize=draw;draw();if(!RM())fr.tick(dt=>{ph+=dt;draw()});return fr;};
/* ---------- W7a loss budget ---------- */
function lossWidget(el,simple){const fr=frame(el,simple?{title:'The loss budget',job:'Open the tip gap and load the blade harder. Watch which hole leaks most.',cap:'A teaching budget built from textbook rules of thumb. Real loss accounting needs measurements or CFD.'}:{title:'The loss budget',job:'This stage is 90.6% efficient. Get it above 92%. Then see what an old, worn engine looks like.',predict:['Which is the biggest single loss in this stage?',['friction on the blade surfaces','the tip gap','the end walls'],0],cap:'A teaching budget built from textbook rules of thumb. Real loss accounting needs measurements or CFD.'});
  let df=.4,clr=1,AR=2,M=.78,ph=0;const P=h('div',{style:'display:flex;flex-wrap:wrap;gap:12px'});fr.vis.append(P);const s1=sv('svg',{role:'img','aria-label':'Leaky bucket'},P),s2=sv('svg',{role:'img','aria-label':'Where the work went'},P);
  const sD=slider(fr.ctl,{l:'Blade loading (diffusion factor)',min:.25,max:.65,step:.01,v:df,f:v=>v.toFixed(2),on:v=>{df=v;draw()}}),sC=slider(fr.ctl,{l:'Tip clearance, % of blade height',min:0,max:4,step:.1,v:clr,f:v=>v.toFixed(1)+'%',on:v=>{clr=v;draw();HERO.clr=v;STAGE.update()}});let sA,sM;
  if(!simple){sA=slider(fr.ctl,{l:'Blade aspect ratio (height/chord)',min:1,max:4,step:.1,v:AR,f:v=>v.toFixed(1),on:v=>{AR=v;draw()}});sM=slider(fr.ctl,{l:'Relative Mach number at the rotor',min:.6,max:1.6,step:.02,v:M,f:v=>v.toFixed(2),on:v=>{M=v;draw()}});
    fr.foot.append(h('button',{class:'btn-o',type:'button',onclick:()=>{clr=2.5;df=.45;sC.set(clr);sD.set(df);draw();fr.aha('The worn engine: rubs opened the gap to 2.5% and rough, thicker boundary layers raised the loading to DF 0.45. Efficiency falls to about 86.4%. Airlines wash compressors and fight for every tenth of a millimetre.',false)}},'Worn engine'))}
  fr.reset(()=>{df=.4;clr=1;AR=2;M=.78;sD.set(df);sC.set(clr);if(sA){sA.set(AR);sM.set(M)}fr.unaha();draw()});
  function draw(){const c=COL(),W=fr.W(),two=W>=600,w1=two?Math.floor((W-12)*.42):W,H=250,b=PHY.lossBudget(df,clr,AR,M),Ls=[['surfaces',b.dp,c.cold],['end walls',b.de,c.warm],['tip gap',b.dt,c.acc],['shock',b.ds,c.bad]];
    s1.setAttribute('width',w1);s1.setAttribute('height',H);s1.setAttribute('viewBox',`0 0 ${w1} ${H}`);s1.innerHTML='';const bx=w1/2-70,by=30,bw=140,bh=170,lvl=b.eta;
    sv('path',{d:`M${bx} ${by}L${bx+12} ${by+bh}H${bx+bw-12}L${bx+bw} ${by}`,fill:c.tile,stroke:c.ink2,'stroke-width':3},s1);
    const wy=by+bh*(1-clamp((lvl-.7)/.3,0,1));sv('path',{d:`M${bx+2+(wy-by)/bh*12} ${wy}H${bx+bw-2-(wy-by)/bh*12}L${bx+bw-12} ${by+bh}H${bx+12}Z`,fill:c.cold,opacity:.55},s1);
    svt(s1,w1/2,wy-8,`${(lvl*100).toFixed(1)}%`,{fill:c.ink,'text-anchor':'middle','font-weight':600,class:'mono'});
    Ls.forEach(([l,v,col],i)=>{if(v<=0)return;const left=i%2===0,hy=by+bh*(.45+.15*Math.floor(i/2)),hx=left?bx+6+(hy-by)/bh*12:bx+bw-6-(hy-by)/bh*12,len=10+v*700,dir=left?-1:1;
      const jet=`M${hx} ${hy}Q${hx+dir*len*.6} ${hy} ${hx+dir*len} ${hy+len*.7}`;sv('path',{d:jet,stroke:col,'stroke-width':2+v*60,fill:'none','stroke-linecap':'round',opacity:.8,'stroke-dasharray':RM()?null:'10 6','stroke-dashoffset':(-ph*40).toFixed(0)},s1);
      svt(s1,clamp(hx+dir*len*.5,40,w1-40),hy-8-v*30,l,{fill:col,'text-anchor':'middle','font-weight':600,'paint-order':'stroke',stroke:c.surf,'stroke-width':4})});
    const w2=two?W-w1-12:W;s2.setAttribute('width',w2);s2.setAttribute('height',H);s2.setAttribute('viewBox',`0 0 ${w2} ${H}`);s2.innerHTML='';svt(s2,0,18,'Where the work went',{fill:c.ink,'font-weight':600});
    const bw2=w2-4;let x=0;sv('rect',{x:0,y:30,width:bw2*b.eta,height:34,fill:c.ok,opacity:.7},s2);x=bw2*b.eta;svt(s2,6,52,`useful pressure ${(b.eta*100).toFixed(1)}%`,{fill:'#fff','font-weight':600});
    Ls.forEach(([l,v,col],i)=>{const w=bw2*v;sv('rect',{x,y:30,width:w,height:34,fill:col,class:'lseg','data-l':l,style:'cursor:pointer'},s2);x+=w;svt(s2,0,92+i*24,`${l}: ${(v*100).toFixed(1)} points`,{fill:col===c.warm?c.warm:col})});
    // tip cross-section
    const ty=196,gap=clr*6;sv('rect',{x:10,y:ty-6,width:w2-20,height:6,fill:c.ink2},s2);sv('rect',{x:w2/2-50,y:ty+gap,width:100,height:40,rx:6,fill:c.metal},s2);
    if(clr>0)sv('path',{d:`M${w2/2+60} ${ty+gap+14}C${w2/2+40} ${ty+gap/2},${w2/2-40} ${ty+gap/2},${w2/2-70} ${ty+gap+18}`,stroke:c.acc,'stroke-width':1.5+clr,fill:'none','marker-end':''},s2);
    svt(s2,w2/2,ty-16,`tip gap ${clr.toFixed(1)}% · leakage jet`,{fill:c.ink2,'text-anchor':'middle'});
    fr.chips([['η',(b.eta*100).toFixed(1)+'%',b.eta>=.92?'ok':''],['profile',b.dp.toFixed(4)],['end wall',b.de.toFixed(4)],['tip',b.dt.toFixed(4)],['shock',b.ds.toFixed(4)]]);
    if(!simple&&b.eta>.92)fr.aha('Above 92%. There is no single villain. Efficiency is won a tenth of a point at a time, in the corners. And yet the biggest hole, the blade surfaces, is under half of the total.');}
  fr.onResize=draw;draw();if(!RM())fr.tick(dt=>{ph+=dt;draw()});return fr;}
WID.reg.W7a=el=>lossWidget(el,false);WID.reg.W7as=el=>lossWidget(el,true);
