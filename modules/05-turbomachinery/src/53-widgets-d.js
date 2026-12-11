/* ================= widgets D: m11-m13, lab exercises ================= */
/* ---------- W11a catch the stall ---------- */
const STALL_BEST={};
WID.reg.W11a=el=>stallGame(el,false);WID.reg.W11aw=el=>stallGame(el,true);
function stallGame(el,watch){const fr=frame(el,watch?{title:'Two ways to stall',job:'Eight pressure sensors sit in a ring in the casing. Watch a mode, then a spike.',cap:'Signal model from the stall-inception literature, simplified. Time in rotor revolutions.'}:
  {title:'Catch the stall',job:'The throttle is closing. Watch eight casing sensors. Press **Open the bleed** the moment you are sure stall is coming. Too late and it stalls. Too early and you wasted margin.',predict:['Which kind gives more warning?',['modes','spikes'],0],cap:'Signal model from the stall-inception literature, simplified. 60 revolutions visible, 10 revolutions per second.'});
  const TH=[...Array(8)].map((_,k)=>k*Math.PI/4),DT=.05,NV=1200;let type=0,filt=false,run=null,score=h('p',{class:'note','aria-live':'polite'});
  const C=cnv(fr.vis,'Eight pressure traces scrolling in time');fr.vis.append(score);
  let bigB=null,sT;if(!watch){sT=seg(fr.ctl,{l:'Type',opts:['Surprise me','Modes','Spikes'],v:0,on:i=>{type=i}});swc(fr.ctl,{l:'Travelling-wave filter (adds a ninth trace)',on:v=>{filt=v;draw()}});
    bigB=h('button',{class:'btn-p',type:'button',style:'min-width:220px;min-height:56px;font-size:18px',onclick:()=>{if(!run||run.done)start();else press()}},'Start a run');fr.foot.prepend(bigB);
    if(RM())fr.foot.append(h('button',{class:'btn-o',type:'button',onclick:()=>{if(run&&!run.done){for(let i=0;i<100;i++)stepSim();draw()}}},'Next 5 revolutions'));
    el.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&run&&!run.done&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='INPUT'){e.preventDefault();press()}})}
  const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
  const wrap=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI};
  function start(kind){const k=kind||(type===0?(Math.random()<.5?'mode':'spike'):type===1?'mode':'spike');run={kind:k,rev:0,buf:[],raw:[],wf:0,wfb:[],rev0:watch?-15:40,revs:watch?20:60+Math.random()*60,th0:Math.random()*2*Math.PI,sat:null,stallAt:null,pressed:null,done:false,bleed:null};
    if(bigB){bigB.textContent='Open the bleed';bigB.classList.add('pulse')}score.textContent='';fr.unaha()}
  function sig(r,k){const R=run,t=R.rev,bl=R.bleed!=null?Math.exp(-(t-R.bleed)/3):1;let p=.15*gauss();
    if(R.kind==='mode'){const A=Math.min(1,.02*Math.exp((t-R.rev0)/25))*bl;if(A>=1&&R.sat==null)R.sat=t;R.A=A;p+=A*Math.cos(TH[k]-2*Math.PI*.35*t)}
    else{if(t>=R.revs){const S=Math.min(1.5,.3*Math.exp((t-R.revs)/1.2))*bl;R.A=S/1.5;if(S>=1.5&&R.sat==null)R.sat=t;
      if(R.sat!=null&&R.bleed==null)p+=-1.2*Math.exp(-Math.pow(wrap(TH[k]-2*Math.PI*.4*t)/(60*Math.PI/180),2));else p+=-S*Math.exp(-Math.pow(wrap(TH[k]-2*Math.PI*.7*(t-R.revs)-R.th0)/(20*Math.PI/180),2))}else R.A=0}
    return p}
  function stepSim(){const R=run;if(!R||R.done)return;R.rev+=DT;const raw=TH.map((_,k)=>sig(R.rev,k));R.raw.push(raw);if(R.raw.length>3)R.raw.shift();const sm=raw.map((_,k)=>R.raw.reduce((a,q)=>a+q[k],0)/R.raw.length);R.buf.push(sm);if(R.buf.length>NV)R.buf.shift();
    let re=0,im=0;sm.forEach((p,k)=>{re+=p*Math.cos(TH[k]);im-=p*Math.sin(TH[k])});const mag=Math.hypot(re,im)/8;R.wf+=(mag-R.wf)*DT/3;R.wfb.push(R.wf);if(R.wfb.length>NV)R.wfb.shift();
    HERO.stallJ=R.bleed!=null?0:clamp(R.A||0,0,1);HERO.stallAng=2*Math.PI*.4*R.rev;
    if(R.sat!=null&&R.stallAt==null)R.stallAt=R.sat+4;
    if(R.stallAt!=null&&R.rev>=R.stallAt&&R.bleed==null){R.done=true;HERO.stallJ=1;end(false)}
    if(R.bleed!=null&&R.rev>R.bleed+8){R.done=true;HERO.stallJ=0;if(watch)setTimeout(()=>{if(el.isConnected)start(R.kind==='mode'?'spike':'mode')},400)}
    if(watch&&R.done&&R.bleed==null)setTimeout(()=>{if(el.isConnected)start(R.kind==='mode'?'spike':'mode')},1500)}
  function press(){const R=run;if(!R||R.done||R.bleed!=null)return;const early=R.kind==='mode'?(R.A||0)<.03:R.rev<R.revs;R.bleed=R.rev;
    // when would it have stalled?
    let would;if(R.kind==='mode')would=R.rev0+25*Math.log(50)+4;else would=R.revs+1.2*Math.log(5)+4;const warn=would-R.rev;
    if(bigB){bigB.textContent='Start a run';bigB.classList.remove('pulse')}
    if(early){score.textContent='False alarm: nothing was growing yet. You gave away margin for nothing.';fr.aha('Too early. The traces were only noise. A real control system has the same problem: open the bleed on every flicker and the engine runs with less margin than it could.',false)}
    else{const s=(warn/(9550/60)).toFixed(2);score.textContent=`You gave yourself ${warn.toFixed(0)} revolutions of warning. At 9,550 rpm that is ${s} seconds.`;const b=STALL_BEST[R.kind];if(!b||warn>b)STALL_BEST[R.kind]=warn;
      fr.aha(`Caught: ${R.kind==='mode'?'a mode':'a spike'}. With modes there is time for a control system to act. With spikes there are three revolutions, about 20 milliseconds in a real engine. This is why detection alone is not a cure.${STALL_BEST.mode||STALL_BEST.spike?` Best this session: ${STALL_BEST.mode?'mode '+STALL_BEST.mode.toFixed(0)+' rev':''}${STALL_BEST.mode&&STALL_BEST.spike?', ':''}${STALL_BEST.spike?'spike '+STALL_BEST.spike.toFixed(1)+' rev':''}.`:''}`)}}
  function end(ok){if(watch)return;if(bigB){bigB.textContent='Start a run';bigB.classList.remove('pulse')}score.textContent='Stalled. The traces were telling you; look back along them for the first sign.';fr.aha(`It stalled. ${run.kind==='mode'?'A mode grows for tens of revolutions: try the travelling-wave filter, which lifts it clear of the noise long before the eye can see it.':'A spike gives only two or three revolutions of warning. Few humans, and few controllers, can catch one.'}`,false)}
  function draw(){const c=COL(),W=fr.W(),rowH=W<500?26:32,n=filt?9:8,top=26,H=top+n*rowH+34;C.size(W,H);const x=C.x,R=run;x.font=FONT;
    const L=48,Wd=W-L-70;x.fillStyle=c.ink2;x.font=FONTU;x.fillText(R?(watch?(R.kind==='mode'?'A mode: a long wave drifting round':'A spike: sharp, fast, near the tips'):(R.done?'Run over':'Throttle closing…')):'Press Start a run',L,18);
    for(let k=0;k<n;k++){const y=top+k*rowH+rowH/2;x.strokeStyle=c.line;x.lineWidth=1;x.beginPath();x.moveTo(L,y);x.lineTo(L+Wd,y);x.stroke();x.fillStyle=k===8?c.acc:c.ink3;x.font=FONT;x.fillText(k===8?'|F₁|':`${k*45}°`,2,y+5);
      if(!R)continue;const B=k===8?R.wfb:R.buf;x.strokeStyle=k===8?c.acc:(R.stallAt!=null&&R.rev>=R.stallAt?c.bad:c.ink2);x.lineWidth=k===8?2.2:1.4;x.beginPath();
      for(let i=0;i<B.length;i++){const v=k===8?-B[i]*3:B[i][k],px=L+Wd*(1-(B.length-1-i)/NV),py=y-clamp(v,-1.4,1.4)*rowH*.42;i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}
    // annulus icon
    const ax=W-34,ay=top+46,ar=24;x.strokeStyle=c.ink3;x.lineWidth=2;x.beginPath();x.arc(ax,ay,ar,0,7);x.stroke();
    if(R&&R.buf.length){const last=R.buf[R.buf.length-1];TH.forEach((t,k)=>{const v=clamp(-last[k],-1,1);x.fillStyle=v>.3?c.bad:c.cold;x.beginPath();x.arc(ax+ar*Math.cos(t),ay-ar*Math.sin(t),4+Math.max(0,v)*4,0,7);x.fill()})}
    x.fillStyle=c.ink3;x.font=FONTU;x.textAlign='center';x.fillText('probes',ax,ay+ar+20);x.textAlign='left';
    x.fillStyle=c.ink3;x.fillText('← 60 revolutions',L,H-10);x.textAlign='right';x.fillText(R?`rev ${R.rev.toFixed(0)}`:'',L+Wd,H-10);x.textAlign='left'}
  fr.onResize=draw;if(watch)start('mode');draw();
  if(!RM())fr.tick(dt=>{if(run&&!run.done){const k=Math.round(Math.min(.1,dt)*10/DT);for(let i=0;i<k;i++)stepSim()}draw()});
  else if(watch)fr.foot.append(h('button',{class:'btn-o',type:'button',onclick:()=>{for(let i=0;i<100;i++)stepSim();draw()}},'Next 5 revolutions'));
  const d0=fr.destroy;fr.destroy=()=>{d0&&d0();HERO.stallJ=0};return fr}

/* ---------- W12b swing and flag ---------- */
WID.reg.W12b=el=>{const fr=frame(el,{title:'Swing and flag',job:'Part 1: push a swing in time with its own rhythm. Part 2: a flag that flaps with no one pushing.',cap:'Amplitude relative to the same push applied slowly. Single-degree-of-freedom oscillator.'});
  let r=.7,zs=Math.round(1000*Math.log(.01/.001)/Math.log(50)),zm=.003,za=.005,ph=0,part2=false;const z=()=>.001*Math.pow(50,zs/1000);
  const amp=()=>1/Math.sqrt(Math.pow(1-r*r,2)+Math.pow(2*z()*r,2));
  const P=h('div',{style:'display:flex;flex-wrap:wrap;gap:12px'});fr.vis.append(P);const s0=sv('svg',{role:'img','aria-label':'Blade rocking'},P),s1=sv('svg',{role:'img','aria-label':'Resonance curve'},P);
  const a=slider(fr.ctl,{l:'Knocking rhythm / blade\'s own rhythm',min:.5,max:1.5,step:.005,v:r,f:v=>v.toFixed(3),on:v=>{r=v;draw()}}),b=slider(fr.ctl,{l:'Damping ζ',min:0,max:1000,step:1,v:zs,f:v=>(.001*Math.pow(50,v/1000)).toFixed(4),on:v=>{zs=v;draw()}});
  // part 2
  const p2=h('div',{class:'part2'});el.insertBefore(p2,fr.res);p2.append(h('h4',{class:'h4s'},'Part 2: the flag'));const pb=h('div',{class:'pred'});p2.append(pb);const v2=h('div',{class:'vis'}),c2=h('div',{class:'ctl'});p2.append(v2,c2);const s2=sv('svg',{role:'img','aria-label':'Vibration amplitude over 400 cycles'},v2);const ch2=h('div',{class:'ro'});p2.append(ch2);
  const lock=on=>{v2.style.opacity=on?.35:'';c2.style.pointerEvents=on?'none':'';c2.style.opacity=on?.35:''};
  if(PRED.W12b2==null){lock(true);pb.append(h('div',{class:'k'},'Predict first'),h('p',{class:'q'},'Nothing is knocking this blade. Can its vibration still grow?'));const os=h('div',{class:'os'});['no','yes, if the air does positive work on it'].forEach((t,i)=>os.append(h('button',{class:'btn-o',type:'button',onclick:()=>{PRED.W12b2=i;pb.innerHTML='';pb.append(h('p',{class:'said'},`You predicted "${t}". Now make the air's damping negative.`));lock(false)}},t)));pb.append(os)}
  else pb.append(h('p',{class:'said'},`You predicted "${['no','yes, if the air does positive work on it'][PRED.W12b2]}".`));
  slider(c2,{l:'Mechanical damping',min:0,max:.01,step:.0005,v:zm,f:v=>v.toFixed(4),on:v=>{zm=v;draw2()}});slider(c2,{l:'Aerodynamic damping',min:-.01,max:.02,step:.0005,v:za,f:v=>(v<0?'−':'+')+Math.abs(v).toFixed(4),on:v=>{za=v;draw2()}});
  fr.reset(()=>{r=.7;zs=Math.round(1000*Math.log(10)/Math.log(50));a.set(r);b.set(zs);fr.unaha();draw()});
  function draw(){const c=COL(),W=fr.W(),two=W>=560,w0=two?Math.min(220,Math.floor(W*.35)):W,w1=two?W-w0-12:W,H=230,A=amp();
    s0.setAttribute('width',w0);s0.setAttribute('height',H);s0.setAttribute('viewBox',`0 0 ${w0} ${H}`);s0.innerHTML='';const disp=Math.log10(1+A)/Math.log10(1+500)*40,ang=disp*Math.sin(ph);
    const g=sv('g',{transform:`translate(${w0/2} ${H-40}) rotate(${ang.toFixed(2)})`},s0);sv('rect',{x:-26,y:-6,width:52,height:12,rx:4,fill:c.ink3},s0).setAttribute('transform',`translate(${w0/2} ${H-34})`);
    sv('path',{d:'M-10 0 C-14 -60 -8 -120 -4 -150 L6 -150 C8 -120 12 -60 10 0Z',fill:c.metal,stroke:c.ink2},g);svt(s0,w0/2,26,`× ${A>=10?A.toFixed(0):A.toFixed(2)}`,{fill:A>20?c.bad:c.ink,'text-anchor':'middle','font-weight':700,'font-size':20,class:'mono'});
    const C=chart(s1,{W:w1,H,x0:.5,x1:1.5,y0:-1,y1:3,xt:[.5,.75,1,1.25,1.5],yt:[-1,0,1,2,3],yf:v=>['0.1','1','10','100','1000'][v+1],xl:'rhythm ratio r',yl:'amplitude'});
    const pts=[];for(let i=0;i<=300;i++){const rr=.5+i/300,AA=1/Math.sqrt(Math.pow(1-rr*rr,2)+Math.pow(2*z()*rr,2));pts.push([C.X(rr),C.Y(Math.log10(AA))])}line(s1,pts,{stroke:c.ink2,'stroke-width':2});
    sv('circle',{cx:C.X(r),cy:C.Y(Math.log10(A)),r:8,fill:c.acc,stroke:c.surf,'stroke-width':2},s1);
    fr.chips([['amplitude',`× ${A>=10?A.toFixed(0):A.toFixed(2)}`,A>20?'bad':A>5?'warn':'ok'],['damping ζ',z().toFixed(4)]]);if(Math.abs(r-1)<.01&&z()<.003)fr.aha('Resonance needs a rhythm from outside. Flutter makes its own. With so little damping, a gentle knock in time grows hundreds of times: this is why blade counts are chosen so carefully (W12a).')}
  function draw2(){const c=COL(),W=fr.W(),H=220,tot=zm+za,C=chart(s2,{W,H,x0:0,x1:400,y0:-1.1,y1:1.1,xt:[0,100,200,300,400],yt:[-1,0,1],xl:'cycles',yl:'vibration'});
    const pts=[],nb=[];let fail=null;for(let i=0;i<=400;i+=2){let a=.01*Math.exp(-tot*2*Math.PI*i);if(a>=1&&fail==null)fail=i;a=Math.min(1,a);pts.push([C.X(i),C.Y(a)]);nb.push([C.X(i),C.Y(-a)])}
    sv('path',{d:'M'+pts.map(p=>p.join(' ')).join('L')+'L'+nb.reverse().map(p=>p.join(' ')).join('L')+'Z',fill:tot<0?c.bad:c.cold,opacity:.25},s2);line(s2,pts,{stroke:tot<0?c.bad:c.cold,'stroke-width':2});
    if(fail!=null){sv('line',{x1:C.X(fail),x2:C.X(fail),y1:C.p.t,y2:C.Y(-1.1),stroke:c.bad,'stroke-width':2,'stroke-dasharray':'5 4'},s2);svt(s2,Math.min(C.X(fail)+6,W-130),C.p.t+18,'blade failure',{fill:c.bad,'font-weight':700})}
    ch2.innerHTML='';ch2.append(h('span',{class:'chip '+(tot<0?'bad':'ok'),html:`<span class="l">Total damping</span>${(tot<0?'−':'+')+Math.abs(tot).toFixed(4)}: ${tot<0?'flutter':'stable'}`}));
    if(tot<0&&!part2){part2=true;fr.aha('Resonance needs a rhythm from outside. Flutter makes its own: when the air feeds energy into the motion faster than the metal can soak it up, the blade shakes itself apart with no one knocking.',false)}}
  fr.onResize=()=>{draw();draw2()};draw();draw2();if(!RM())fr.tick(dt=>{ph+=dt*6;draw()});return fr;};

/* ---------- W12a Campbell ---------- */
WID.reg.W12a=el=>{const fr=frame(el,{title:'Tune the engine',job:'Find a vane count that keeps the wake line clear of every blade note between idle and top speed, by at least 10%.',cap:'A 28-blade rotor with three notes. Running range 9,000 to 15,000 rpm.'});
  let V=40,st=1,low=false,zoom=false,nd=HERO.nd;const svg=sv('svg',{role:'img','aria-label':'Campbell diagram'},fr.vis),list=h('ul',{class:'xl'});fr.vis.append(list);
  const a=slider(fr.ctl,{l:'Vanes ahead of this rotor',min:20,max:60,step:1,v:V,f:v=>String(v),on:v=>{V=v;draw()}}),b=slider(fr.ctl,{l:'Blade stiffness',min:.8,max:1.2,step:.01,v:st,f:v=>v.toFixed(2)+'×',on:v=>{st=v;draw()}});
  const sw=h('div',{});fr.ctl.append(sw);swc(sw,{l:'Show low engine orders (1 to 6)',on:v=>{low=v;draw()}});swc(sw,{l:'Zoom low (0 to 1,200 Hz)',on:v=>{zoom=v;draw()}});
  slider(fr.ctl,{l:'Nodal diameter on the 3D fan',min:0,max:9,step:1,v:nd,f:v=>String(v),on:v=>{nd=v;HERO.nd=v;if(window.STAGE)STAGE.update()}});
  fr.foot.append(h('button',{class:'btn-o',type:'button',onclick:()=>setScene('m12',true)},'See it in 3D'));
  fr.reset(()=>{V=40;st=1;a.set(V);b.set(st);fr.unaha();draw()});
  function draw(){const c=COL(),W=fr.W(),H=Math.max(280,Math.min(380,W*.65)),y1=zoom?1200:9000,A=chart(svg,{W,H,x0:0,x1:16500,y0:0,y1,xt:[0,5000,10000,15000],xf:v=>v?v/1000+'k':'0',yt:zoom?[0,400,800,1200]:[0,3000,6000,9000],yf:v=>fmt(v),xl:'Shaft speed (rpm)',yl:'Frequency (Hz)',pad:{l:60}});
    sv('rect',{x:A.X(9000),y:A.p.t,width:A.X(15000)-A.X(9000),height:A.Y(0)-A.p.t,fill:c.ok,opacity:.08},svg);const mlab=[];
    const eos=[];if(low)for(let e=1;e<=6;e++)eos.push(e);eos.push(V);
    eos.forEach(E=>{const x2=Math.min(16500,y1/E*60);sv('line',{x1:A.X(0),y1:A.Y(0),x2:A.X(x2),y2:A.Y(E*x2/60),stroke:E===V?c.acc:c.ink3,'stroke-width':E===V?2.6:1,'stroke-dasharray':E===V?null:'4 4'},svg);
      if(E===V)svt(svg,Math.min(A.X(x2)-6,W-100),Math.max(A.p.t+16,A.Y(E*x2/60)+18),`${V} vanes`,{fill:c.acc,'text-anchor':'end','font-weight':600,'paint-order':'stroke',stroke:c.surf,'stroke-width':4});else if(x2<16500)svt(svg,A.X(x2)+3,A.p.t+14,`${E}`,{fill:c.ink3})});
    PHY.CAMP.modes.forEach(m=>{const pts=[];for(let i=0;i<=80;i++){const n=16500*i/80,f=PHY.CAMP.f(m,n,st);pts.push([A.X(n),A.Y(Math.min(f,y1*1.05))])}line(svg,pts,{stroke:c.metal,'stroke-width':2.2});
      const fe=PHY.CAMP.f(m,16500,st);if(fe<y1)mlab.push([A.Y(fe)-8,m.n])});mlab.sort((a,b)=>b[0]-a[0]);for(let i=1;i<mlab.length;i++)if(mlab[i-1][0]-mlab[i][0]<18)mlab[i][0]=mlab[i-1][0]-18;for(const q of mlab)svt(svg,W-16,q[0],q[1],{fill:c.ink2,'text-anchor':'end','paint-order':'stroke',stroke:c.surf,'stroke-width':4});{const ys=mlab.map(q=>q[0]).concat([...svg.querySelectorAll('text')].filter(t=>/vanes/.test(t.textContent)).map(t=>+t.getAttribute('y')));let ry=[A.p.t+16,A.Y(0)-10,(A.p.t+A.Y(0))/2,A.p.t+40,A.Y(0)-34].find(y=>ys.every(q=>Math.abs(q-y)>20));if(ry==null)ry=A.Y(0)-10;svt(svg,A.X(12000),ry,'running range',{fill:c.ink3,'text-anchor':'middle','paint-order':'stroke',stroke:c.surf,'stroke-width':4})}
    list.innerHTML='';let clear=true;const items=[];
    for(const m of PHY.CAMP.modes)for(const E of eos){const n=PHY.CAMP.cross(m,E,st);if(n==null||n>16500)continue;const f=PHY.CAMP.f(m,n,st);if(f>y1&&!(E===V))continue;
      const s=n>=9000&&n<=15000?'bad':n>=8100&&n<=16500?'warn':'ok';if(E===V&&s!=='ok')clear=false;if(f<=y1)sv('circle',{cx:A.X(n),cy:A.Y(f),r:7,fill:c[s],stroke:c.surf,'stroke-width':2},svg);
      if(n>=3000)items.push([s,`${E===V?V+' vanes':'engine order '+E} × ${m.n} at ${fmt(Math.round(n/10)*10)} rpm: ${s==='bad'?'inside the running range':s==='warn'?'within 10% of the running range':'clear'}`])}
    items.sort((p,q)=>({bad:0,warn:1,ok:2})[p[0]]-({bad:0,warn:1,ok:2})[q[0]]).forEach(([s,t])=>list.append(h('li',{class:s},t)));
    const ndv=Math.abs(V-Math.round(V/28)*28);fr.chips([['nodal diameter excited',String(ndv)],['wake line',clear?'clear':'crossing',clear?'ok':'bad']]);
    if(clear)fr.aha(`Clear with ${V} vanes. ${low?'You cannot dodge every crossing. Low engine orders are usually weak; this one would be checked on test and damped. ':''}Blade counts in an engine are not arbitrary. Each one is a negotiated truce between aerodynamics, vibration and noise.`);else fr.unaha()}
  fr.onResize=draw;draw();return fr;};

/* ---------- W13a wake chopper ---------- */
WID.reg.W13a=el=>chopper(el,false);WID.reg.W13aw=el=>chopper(el,true);
function chopper(el,watch){const fr=frame(el,watch?{title:'Wake chopper',job:'A rotor slices through the wakes of the vanes ahead of it. Watch the force on one blade flicker.',cap:'Illustration with the right scalings, not a simulation.'}:
  {title:'Wake chopper',job:'Move the rotor closer to the vanes. Watch the force on one rotor blade. Find the gap where the pressure-field part has died away.',predict:['Double the gap. Which message fades more?',['the wake','the pressure field'],1],cap:'Illustration with the right scalings, not a simulation. 28 rotor blades.'});
  let gap=.4,V=37,sp=100,t=0;const C=cnv(fr.vis,'Vane row with wakes and a moving rotor row, with the force on one blade');
  if(!watch){slider(fr.ctl,{l:'Gap between rows',min:.1,max:1.5,step:.01,v:gap,f:v=>v.toFixed(2)+' vane pitch',on:v=>{gap=v;draw()}});slider(fr.ctl,{l:'Vanes',min:20,max:60,step:1,v:V,f:v=>String(v),on:v=>{V=v;draw()}});slider(fr.ctl,{l:'Speed',min:50,max:105,step:1,v:sp,f:v=>v+'%',on:v=>{sp=v;draw()}})}
  const g=u=>{let s=0;for(let j=-2;j<=2;j++)s+=Math.exp(-Math.pow((u-j)/.12,2));return s-.12*Math.sqrt(Math.PI)};
  function draw(){const c=sceneCols(),W=fr.W(),Hs=220,Ht=110,Hb=watch?0:56;C.size(W,Hs+Ht+Hb);const rp=clamp(W*.16,58,86),vp=rp*28/V,w=PHY.wake13(gap);
    const s=rowScene({ctx:C.x,W,H:Hs,c,vp,rp,cx:rp*.9,gap:gap*vp,rotY:t*70*sp/100,mode:'chop',hl:true});const x=C.x;
    // pressure-field halo at the rotor leading edges
    x.save();x.globalAlpha=clamp(w.Fp*3,0,.6);x.strokeStyle=c.warm;x.lineWidth=2;for(let y=0;y<Hs;y+=vp){x.beginPath();x.arc(s.xs+28,y+18,8+gap*vp*.9,-.6,.6);x.stroke()}x.restore();
    x.font=FONTU;x.fillStyle=c.ink2;x.textAlign='center';x.fillText('vanes',s.xs,Hs-8);x.fillText('rotor ↑',Math.min(W-40,s.xr+20),Hs-8);x.textAlign='left';
    const ph=t*70*sp/100/vp;traceDraw(x,W,Hs+6,Ht-12,u=>{const tt=ph-u*3;return 1+w.Fw*g(((tt%1)+1)%1)+w.Fp*Math.cos(2*Math.PI*tt)},c,'Force on the highlighted blade');
    if(!watch){const y0=Hs+Ht+4,bw=(W-200);x.font=FONTU;[['from wakes',w.Fw,c.cold],['from pressure field',w.Fp,c.warm]].forEach(([l,v,col],i)=>{const yy=y0+i*26;x.fillStyle=c.ink2;x.fillText(l,4,yy+15);x.fillStyle=col;x.fillRect(150,yy+3,Math.max(2,v/.25*bw),16);x.fillStyle=c.ink;x.font=FONT;x.fillText(v.toFixed(3),Math.min(W-60,156+v/.25*bw),yy+16);x.font=FONTU})}
    fr.chips([['knocks per second',`${fmt(V*9550*sp/100/60)} Hz`],['wake part',w.Fw.toFixed(3)],['pressure part',w.Fp.toFixed(3),w.Fp<.1*w.Fw?'ok':'warn']]);
    if(!watch&&w.Fp<.1*w.Fw)fr.aha(`At ${gap.toFixed(2)} vane pitches the pressure field has all but gone (${w.Fp.toFixed(4)}), while the wakes still knock at ${w.Fw.toFixed(3)}. Pressure fields are neighbours' business. Wakes travel.`)}
  fr.onResize=draw;draw();if(!RM())fr.tick(dt=>{t+=dt;draw()});else fr.foot.append(h('button',{class:'tbtn',type:'button',onclick:()=>{t+=.2;draw()}},'Step'));return fr}

/* ---------- W13b Tyler-Sofrin ---------- */
WID.reg.W13b=el=>{const fr=frame(el,{title:'Silence the fan',job:'Choose a vane count that cuts off the blade-passing tone at full speed. Then look at what the second harmonic does.',cap:'Tyler & Sofrin (1962). Pattern tip Mach = 1.18 × speed × |spin ratio|; above 1 it travels down the duct.'});
  let B=18,V=24,sp=100,n=1,t=0;const P=h('div',{style:'display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start'});fr.vis.append(P);const C=cnv(P,'Spinning pressure pattern'),tb=h('div',{style:'flex:1;min-width:260px'});P.append(tb);
  slider(fr.ctl,{l:'Fan blades B',min:12,max:30,step:1,v:B,f:String,on:v=>{B=v;draw()}});slider(fr.ctl,{l:'Outlet vanes V',min:10,max:60,step:1,v:V,f:String,on:v=>{V=v;draw()}});slider(fr.ctl,{l:'Shaft speed',min:50,max:105,step:1,v:sp,f:v=>`${v}% (tip Mach ${(1.18*v/100).toFixed(2)})`,on:v=>{sp=v;draw()}});
  seg(fr.ctl,{l:'Harmonic n',opts:['1 (blade-passing)','2','3'],v:0,on:i=>{n=i+1;draw()}});
  function rows(){return [0,1,2,3].map(k=>Object.assign({k},PHY.tylerSofrin(B,V,n,k,sp/100)))}
  function draw(){const c=COL(),R=rows(),W=fr.W(),sz=Math.min(240,W);C.size(sz,sz);const x=C.x,cx=sz/2,cy=sz/2,r0=sz*.3;
    const ints=R.filter(q=>q.k>=1),lo=ints.reduce((a,q)=>Math.abs(q.m)<Math.abs(a.m)?q:a,ints[0]),loud=ints.some(q=>!q.cut);
    const lobes=Math.min(24,Math.abs(lo.m)),om=.4,pat=lo.m===0?0:lo.ratio*om,sgn=Math.sign(lo.m)||1;
    x.strokeStyle=c.line;x.lineWidth=1;x.beginPath();x.arc(cx,cy,r0,0,7);x.stroke();x.beginPath();
    for(let i=0;i<=360;i++){const th=i/360*2*Math.PI,v=lo.m===0?Math.cos(t*3):Math.cos(lobes*(th-pat*t));const rr=r0+v*sz*.1;const px=cx+rr*Math.cos(th),py=cy-rr*Math.sin(th);i?x.lineTo(px,py):x.moveTo(px,py)}x.closePath();
    x.fillStyle=lo.cut?'rgba(120,140,160,.15)':'rgba(230,120,40,.18)';x.fill();x.strokeStyle=lo.cut?c.ink3:c.acc;x.lineWidth=2.4;x.stroke();
    const ra=om*t;x.fillStyle=c.metal;x.beginPath();x.arc(cx+r0*.55*Math.cos(ra),cy-r0*.55*Math.sin(ra),7,0,7);x.fill();x.font=FONTU;x.fillStyle=c.ink2;x.textAlign='center';x.fillText(`${Math.abs(lo.m)} lobes${Math.abs(lo.m)>24?' (stylised)':''}`,cx,sz-8);x.fillText('● rotor',cx,16);x.textAlign='left';
    tb.innerHTML='';const big=h('div',{class:'chip '+(loud?'bad':'ok'),style:'font-size:16px;padding:10px 14px;margin:0 0 10px'},`Blade-passing tone${n>1?' (harmonic '+n+')':''}: ${loud?'LOUD':'CUT OFF'}`);tb.append(big);
    const t2=h('table',{class:'tbc'});t2.append(h('thead',{},h('tr',{},...['k','lobes m','spin ratio','tip Mach','sound'].map(s=>h('th',{},s)))));const bd=h('tbody',{});
    R.forEach(q=>bd.append(h('tr',{class:q.k===0?'r0':''},h('td',{},q.k===0?'0':String(q.k)),h('td',{},String(q.m).replace('-','−')),h('td',{},isFinite(q.ratio)?q.ratio.toFixed(2).replace('-','−'):'∞'),h('td',{class:'mbar'},h('span',{class:'mb'+(q.cut?'':' hot'),style:`width:${Math.min(100,(isFinite(q.M)?q.M:3)/3*100)}%`}),h('b',{},isFinite(q.M)?q.M.toFixed(2):'∞')),h('td',{class:q.cut?'ok':'bad'},q.cut?'✓ dies':'✗ escapes'))));t2.append(bd);tb.append(t2);
    tb.append(h('p',{class:'tbcn'},'Row 0 is the rotor alone (no vanes). Rows 1 to 3 are the patterns made when the rotor wakes hit the vanes. A pattern escapes when its tip Mach is above 1.'));
    if(n===1&&!loud)fr.aha(`Cut off with ${V} vanes: more vanes than about twice the blades (${(B*2.18).toFixed(1)}). Now try harmonic 2. More vanes than twice the blades. Now count them next time you board.`);else if(n===1)fr.unaha()}
  fr.onResize=draw;draw();if(!RM())fr.tick(dt=>{t+=dt;draw()});return fr;};

/* ---------- W13c harmonics ---------- */
WID.reg.W13c=el=>{const fr=frame(el,{title:'A few harmonics are enough',job:'Rebuild the wake signal with as few harmonics as you can. Stop when the error is under 5%.',cap:'Fourier series of a periodic Gaussian wake, depth 0.3. Harmonic balance solves 2N + 1 coupled steady problems; a time-accurate run needs a few hundred time steps per period, for several periods.'});
  let w=.15,N=1;const P=h('div',{style:'display:flex;flex-wrap:wrap;gap:12px'});fr.vis.append(P);const s1=sv('svg',{role:'img','aria-label':'Wake signal and its reconstruction over two periods'},P),s2=sv('svg',{role:'img','aria-label':'Size of each harmonic'},P);
  slider(fr.ctl,{l:'Wake width',min:.05,max:.3,step:.01,v:w,f:v=>v.toFixed(2)+' of a period',on:v=>{w=v;draw()}});slider(fr.ctl,{l:'Harmonics N',min:1,max:8,step:1,v:N,f:String,on:v=>{N=v;draw()}});
  function draw(){const c=COL(),W=fr.W(),two=W>=600,w1=two?Math.floor((W-12)*.62):W,w2=two?W-w1-12:W,hs=PHY.harmonicSeries(w,N),H=240;
    const A=chart(s1,{W:w1,H,x0:0,x1:2,y0:-.35,y1:.22,xt:[0,.5,1,1.5,2],yt:[-.3,-.2,-.1,0],yf:v=>v.toFixed(1).replace('-','−'),xl:'time (periods)',yl:'velocity change'});
    const tp=[],rp=[];for(let i=0;i<=400;i++){const tt=2*i/400,u=tt-Math.round(tt);tp.push([A.X(tt),A.Y(hs.g(u))]);rp.push([A.X(tt),A.Y(hs.rec(u))])}line(s1,tp,{stroke:c.ink,'stroke-width':2.4});line(s1,rp,{stroke:c.acc,'stroke-width':2.4,'stroke-dasharray':'7 4'});
    [[c.ink,'real wake',''],[c.acc,`rebuilt (N = ${N})`,'7 4']].forEach(([col,t,da],j)=>{const lx=A.p.l+8+j*Math.max(118,(w1-A.p.l)*.42),ly=A.Y(.17);sv('line',{x1:lx,x2:lx+22,y1:ly-5,y2:ly-5,stroke:col,'stroke-width':2.4,'stroke-dasharray':da},s1);svt(s1,lx+28,ly,t,{fill:col,'font-weight':600})});
    const B=chart(s2,{W:w2,H,x0:.4,x1:8.6,y0:0,y1:hs.ak(1)*1.15,xt:[1,2,3,4,5,6,7,8],yt:[0],xl:'harmonic k',yl:'size |aₖ|',pad:{l:30}});
    for(let k=1;k<=8;k++){const v=hs.ak(k);sv('rect',{x:B.X(k)-9,y:B.Y(v),width:18,height:Math.max(1,B.Y(0)-B.Y(v)),fill:k<=N?c.acc:c.ink3,opacity:k<=N?1:.35,rx:3},s2)}
    fr.chips([['error',(hs.err*100).toFixed(1)+'%',hs.err<.05?'ok':'warn'],['harmonic-balance cost',`${2*N+1} steady solves`],['time-stepping cost','≈ 300 steps']]);
    if(hs.err<.05)fr.aha(`Under 5% with ${N} harmonic${N>1?'s':''}. Periodic flows are compressible, in the data sense. That is the whole idea of frequency-domain CFD.${w<.08?' Narrow wakes are expensive: they need many more.':''}`);else fr.unaha()}
  fr.onResize=draw;draw();return fr;};

/* ---------- Lab: turbocharger exercise B ---------- */
WID.reg.TMX=el=>{const T=PHY.TURBO,fr=frame(el,{title:'Exercise B: turbocharger and engine',job:'For each engine speed, predict whether the point lies left or right of the surge line. Then read the margin. From what rpm is full boost safe with 10% margin?',cap:'Illustrative map, shaped like a typical 50 mm-class turbo. Four-stroke engine, volumetric efficiency 0.90, manifold 320 K (intercooled).'});
  let disp=2,pr=2;const done={},RPMS=[2000,2500,3000,4000,5000,6000];const svg=sv('svg',{role:'img','aria-label':'Turbocharger map with engine demand points'},fr.vis);
  slider(fr.ctl,{l:'Engine displacement',min:1,max:4,step:.1,v:disp,f:v=>v.toFixed(1)+' L',on:v=>{disp=v;draw()}});slider(fr.ctl,{l:'Boost pressure ratio',min:1,max:3,step:.05,v:pr,f:v=>v.toFixed(2),on:v=>{pr=v;draw()}});
  const pick=h('div',{class:'os',style:'display:flex;flex-wrap:wrap;gap:8px;margin:8px 0'}),ask=h('div',{});fr.ctl.append(h('span',{class:'segl'},'Engine speed: tap to plot'),pick,ask);
  RPMS.forEach(r=>pick.append(h('button',{class:'btn-o',type:'button',onclick:()=>{if(done[r]!=null){draw();return}ask.innerHTML='';const pb=h('div',{class:'pred'},h('div',{class:'k'},'Predict first'),h('p',{class:'q'},`${fmt(r)} rpm at pressure ratio ${pr.toFixed(2)}: which side of the surge line?`));const os=h('div',{class:'os'});
    ['left (beyond surge)','right (safe side)'].forEach((t,i)=>os.append(h('button',{class:'btn-o',type:'button',onclick:()=>{const sm=T.sm(r,pr,disp);done[r]=i;ask.innerHTML='';const right=(sm<0)===(i===0);toast(right?'Right.':'Not this time. Look where it landed.');draw()}},t)));pb.append(os);ask.append(pb)}},`${fmt(r)} rpm`)));
  const ans=h('div',{class:'mlin'});fr.ctl.after(ans);const ai=h('input',{type:'number',step:50,inputmode:'numeric'});ans.append(h('label',{class:'fld'},'Full boost is safe with 10% margin from (rpm)',ai),h('button',{class:'btn-o',type:'button',style:'align-self:end',onclick:()=>{const v=+ai.value,ok=Math.abs(v-2800)<=150;fr.aha(ok?'Yes: about 2,800 rpm. This is why engines limit boost at low rpm, and why a smaller turbo (or a variable-geometry one) is used for low-speed torque.':'Not quite. Find the rpm where PR(surge)/PR(working) − 1 reaches 10% at boost 2.0.',ok)}},'Check'));
  fr.foot.append(h('p',{class:'note',style:'margin:0'},'This is a paper exercise. Do not modify a vehicle\'s boost control on the basis of it.'));
  function draw(){const c=COL(),W=fr.W(),H=Math.max(300,Math.min(380,W*.7)),A=chart(svg,{W,H,x0:0,x1:.26,y0:1,y1:3.2,xt:[0,.05,.1,.15,.2,.25],xf:v=>v.toFixed(2),yt:[1,1.5,2,2.5,3],xl:'Air flow (kg/s)',yl:'Pressure ratio'});
    const sp=[];for(let m=.05;m<=1.12;m+=.01)sp.push([A.X(m*.22),A.Y(T.PRs(m))]);line(svg,sp,{stroke:c.bad,'stroke-width':2.6});svt(svg,A.X(.03),A.Y(2.2),'surge line',{fill:c.bad,'font-weight':600});
    for(const n of [.5,.6,.7,.8,.9,1]){const pts=[];for(let i=0;i<=40;i++){const m=T.msu(n)+(T.mch(n)-T.msu(n))*i/40;pts.push([A.X(m*.22),A.Y(T.PR(m,n))])}const mc=T.mch(n);pts.push([A.X(mc*.22),A.Y(Math.max(1,T.PR(mc,n)*.85))]);line(svg,pts,{stroke:c.ink3,'stroke-width':1.3});
      const e=pts[pts.length-2];if(e[0]<W-60)svt(svg,e[0]+4,e[1]-6,`${Math.round(n*150)}k`,{fill:c.ink3})}
    svt(svg,W-20,A.p.t+14,'turbo rpm',{fill:c.ink3,'text-anchor':'end'});sv('line',{x1:A.p.l,x2:W-14,y1:A.Y(pr),y2:A.Y(pr),stroke:c.ink3,'stroke-dasharray':'4 4'},svg);
    const ch=[];RPMS.forEach(r=>{if(done[r]==null)return;const m=T.demand(r,disp,pr),sm=T.sm(r,pr,disp);sv('circle',{cx:A.X(m),cy:A.Y(pr),r:8,fill:sm<0?c.bad:sm<.1?c.warn:c.ok,stroke:c.surf,'stroke-width':2},svg);svt(svg,A.X(m),A.Y(pr)+26,`${r/1000}k`,{fill:c.ink2,'text-anchor':'middle'});
      ch.push([`${fmt(r)} rpm`,sm<0?'beyond surge':`margin ${(sm*100).toFixed(0)}%`,sm<0?'bad':sm<.1?'warn':'ok'])});fr.chips(ch)}
  fr.onResize=draw;draw();return fr;};

/* ---------- Lab: Rotor 37 comparison chart ---------- */
WID.reg.R37=el=>{const fr=frame(el,{title:'Your Rotor 37 speed line',job:'Type your results as you raise the back pressure. Each point plots as you type.',cap:'Design point and measured choke flow from Reid & Moore (1978), NASA TP-1337. The measured speed line is in AGARD-AR-355; it is not reproduced here.'});
  const rows=[...Array(8)].map(()=>({m:'',p:'',e:''}));const svg=sv('svg',{role:'img','aria-label':'Pressure ratio against normalised mass flow'},fr.vis);const t=h('table',{class:'r37'});fr.ctl.append(t);
  t.append(h('thead',{},h('tr',{},h('th',{},'#'),h('th',{},'Mass flow kg/s'),h('th',{},'Pressure ratio'),h('th',{},'Efficiency'))));const bd=h('tbody',{});t.append(bd);
  rows.forEach((r,i)=>{const tr=h('tr',{},h('td',{},String(i+1)));['m','p','e'].forEach((k,j)=>{const inp=h('input',{type:'number',step:'any',inputmode:'decimal','aria-label':`Point ${i+1} ${['mass flow','pressure ratio','efficiency'][j]}`,style:'height:44px;width:100%;min-width:0;border-radius:10px;border:1px solid var(--s-line);background:var(--sheet);color:var(--s-ink);padding:0 8px;font:500 15px var(--f-mono)'});
    inp.addEventListener('input',()=>{r[k]=inp.value;draw()});tr.append(h('td',{'data-l':['Mass flow','Pressure ratio','Efficiency'][j]},inp))});bd.append(tr)});
  fr.foot.append(h('button',{class:'btn-o',type:'button',onclick:()=>copyText('mass_flow_kg_s\tpressure_ratio\tefficiency\n'+rows.filter(r=>r.m!==''||r.p!=='').map(r=>[r.m,r.p,r.e].join('\t')).join('\n'),fr.foot)},'Copy my results'));
  function draw(){const c=COL(),W=fr.W(),H=300,A=chart(svg,{W,H,x0:.9,x1:1.005,y0:1.8,y1:2.3,xt:[.9,.925,.95,.975,1],xf:v=>v.toFixed(3),yt:[1.8,1.9,2,2.1,2.2,2.3],yf:v=>v.toFixed(1),xl:'Mass flow / choke mass flow',yl:'Total pressure ratio'});
    sv('line',{x1:A.X(1),x2:A.X(1),y1:A.p.t,y2:A.Y(1.8),stroke:c.ink3,'stroke-width':2,'stroke-dasharray':'6 4'},svg);svt(svg,A.X(1)-6,A.p.t+16,'measured choke: 20.93 kg/s',{fill:c.ink2,'text-anchor':'end'});
    const dx=A.X(.965),dy=A.Y(2.106);sv('path',{d:`M${dx} ${dy-9}L${dx+9} ${dy}L${dx} ${dy+9}L${dx-9} ${dy}Z`,fill:c.acc},svg);svt(svg,dx-12,dy-12,'design point (Reid & Moore)',{fill:c.acc,'text-anchor':'end','font-weight':600});
    const pts=rows.filter(r=>r.m!==''&&r.p!=='').map(r=>[+r.m/20.93,+r.p]).filter(p=>isFinite(p[0])&&isFinite(p[1])).sort((a,b)=>a[0]-b[0]);
    if(pts.length>1)line(svg,pts.map(p=>[A.X(clamp(p[0],.9,1.005)),A.Y(clamp(p[1],1.8,2.3))]),{stroke:c.cold,'stroke-width':2});pts.forEach(p=>sv('circle',{cx:A.X(clamp(p[0],.9,1.005)),cy:A.Y(clamp(p[1],1.8,2.3)),r:7,fill:c.cold,stroke:c.surf,'stroke-width':2},svg))}
  fr.onResize=draw;draw();return fr;};
