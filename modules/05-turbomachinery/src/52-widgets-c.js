/* ================= widgets C: m8-m10 ================= */
/* hi-dpi canvas helper */
function cnv(parent,label){const c=h('canvas',{role:'img','aria-label':label});parent.append(c);const o={c,x:c.getContext('2d'),w:0,h:0,size(w,hh){const d=Math.min(2,window.devicePixelRatio||1);if(w!==o.w||hh!==o.h){o.w=w;o.h=hh;c.width=Math.round(w*d);c.height=Math.round(hh*d);c.style.width=w+'px';c.style.height=hh+'px'}o.x.setTransform(d,0,0,d,0,0);o.x.clearRect(0,0,w,hh)}};return o}
const FONT='14px "JetBrains Mono", ui-monospace, monospace',FONTU='500 14px "Inter Tight", system-ui, sans-serif';
function bladeP2D(chi1,chi2,cx,t,x0,y0){const b=bladePath(chi1,chi2,cx,t,x0,y0,1);return new Path2D(b.d)}
const flagC=(v,kind)=>{switch(kind){case'deh':return v>=.72?'ok':v>=.68?'warn':'bad';case'df':return v<=.45?'ok':v<=.6?'warn':'bad';case'm':return v<=1.2?'ok':v<=1.4?'warn':'bad';
  case'h':return v>=15?'ok':v>=10?'warn':'bad';case'ht':return v>=.4&&v<=.9?'ok':v>=.3?'warn':'bad';case'rh':return v>=.1?'ok':v>=0?'warn':'bad'}return ''};
const worst=list=>list.includes('bad')?'bad':list.includes('warn')?'warn':'ok';
const FLAGTIP={deh:'de Haller: keep W₂/W₁ at or above 0.72',df:'Diffusion factor: above 0.6 the flow separates',m:'Tip relative Mach: above 1.4 shock losses climb',h:'Blade height: below 10 mm tip leakage will dominate',ht:'Hub/tip ratio of stage 1',rh:'Hub reaction (free vortex): negative means the hub section expands the flow'};

/* ---------- W8a twist it right ---------- */
WID.reg.W8a=el=>{const fr=frame(el,{title:'Twist it right',job:'Choose how swirl varies up the blade. Keep the hub reaction above zero and the tip relative Mach number below 1.4.',
  predict:['Make the blade longer (lower hub/tip ratio) with a free-vortex design. The hub reaction...',['rises','falls','is unchanged'],1],cap:'Mean blade speed 300 m/s, inlet 288 K, mean reaction 0.5. Eleven radii from hub to tip.'});
  let vt=0,ht=.667,psi=.32,phi=.55,sawLong=false;const P=h('div',{style:'display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start'});fr.vis.append(P);
  const plots=[0,1,2].map(i=>sv('svg',{role:'img','aria-label':['Blade angles up the span','Reaction up the span','Axial velocity or incidence up the span'][i]},P)),secs=sv('svg',{role:'img','aria-label':'Five blade sections stacked, seen from the tip'},P);
  const sV=seg(fr.ctl,{l:'Vortex design',opts:['Free vortex','Constant reaction','Untwisted (wrong on purpose)'],v:0,on:i=>{vt=i;draw()}});
  const sH=slider(fr.ctl,{l:'Hub/tip radius ratio',min:.3,max:.9,step:.01,v:ht,f:v=>v.toFixed(2),on:v=>{ht=v;draw()}}),sP=slider(fr.ctl,{l:'Mean loading ψ',min:.2,max:.5,step:.01,v:psi,f:v=>v.toFixed(2),on:v=>{psi=v;draw()}}),
    sF=slider(fr.ctl,{l:'Mean flow coefficient φ',min:.4,max:.8,step:.01,v:phi,f:v=>v.toFixed(2),on:v=>{phi=v;draw()}});
  fr.reset(()=>{vt=0;ht=.667;psi=.32;phi=.55;sV.set(0);sH.set(ht);sP.set(psi);sF.set(phi);fr.unaha();draw()});
  function calc(){const rm=(1+ht)/2,Um=300,Vx=phi*Um,Vt1m=Um*(.5-psi/2),Vt2m=Um*(.5+psi/2),out=[];
    for(let i=0;i<=10;i++){const r=ht+(1-ht)*i/10,rp=r/rm,U=Um*rp;let o;
      if(vt===1){const q=PHY.constReaction(rp,{U:Um,R:.5,psi,Vx});o={U,Vt1:q.Vt1,Vx1:q.Vx1,Vx2:q.Vx2,b1:q.b1,b2:q.b2,R:q.R}}
      else{const Vt1=Vt1m/rp,Vt2=Vt2m/rp;o={U,Vt1,Vx1:Vx,Vx2:Vx,b1:R2D(Math.atan((U-Vt1)/Vx)),b2:R2D(Math.atan((U-Vt2)/Vx)),R:1-.5/(rp*rp)}}
      const T1=288-(o.Vx1*o.Vx1+o.Vt1*o.Vt1)/(2*PHY.CP);o.M=Math.hypot(o.Vx1,U-o.Vt1)/Math.sqrt(1.4*287*T1);o.sn=i/10;out.push(o)}
    const mid=out[5];out.forEach(o=>{o.inc=o.b1-mid.b1;o.mb1=vt===2?mid.b1:o.b1;o.mb2=vt===2?mid.b2:o.b2});return out}
  function draw(){const c=COL(),W=fr.W(),D=calc(),three=W>=440,big=W>=900,pw=big?Math.floor((W-24-250)/3):three?Math.floor((W-12)/2):W,ph=three?230:190;
    const defs=[{t:vt===2?'Blade vs flow angle (°)':'Relative angles (°)',x0:-40,x1:80,xt:[-40,0,40,80],ser:vt===2?[['mb1',c.metal,'blade β₁'],['b1',c.acc,'flow β₁']]:[['b1',c.acc,'β₁ in'],['b2',c.cold,'β₂ out']]},
      {t:'Reaction',x0:-1,x1:1,xt:[-1,0,.5,1],ser:[['R',c.warm,'R']],zero:0},
      vt===2?{t:'Incidence (°)',x0:-20,x1:20,xt:[-20,0,20],ser:[['inc',c.bad,'i']],band:[6,20]}:{t:'Axial velocity (m/s)',x0:0,x1:300,xt:[0,150,300],ser:[['Vx1',c.cold,'in'],['Vx2',c.acc,'out']]}];
    defs.forEach((d,k)=>{const s=plots[k];const A=chart(s,{W:pw,H:ph,x0:d.x0,x1:d.x1,y0:ht,y1:1,xt:d.xt,yt:[ht,1],yf:v=>v===1?'tip':'hub',xl:d.t,pad:{l:44,r:22,t:12,b:46},xf:v=>String(v).replace('-','−')});
      if(d.band){sv('rect',{x:A.X(d.band[0]),y:A.p.t,width:A.X(d.band[1])-A.X(d.band[0]),height:A.Y(ht)-A.p.t,fill:c.bad,opacity:.12},s);svt(s,A.X(13),A.p.t+16,'stall',{fill:c.bad,'text-anchor':'middle','font-weight':600})}
      if(d.zero!=null){sv('rect',{x:A.p.l,y:A.p.t,width:A.X(0)-A.p.l,height:A.Y(ht)-A.p.t,fill:c.bad,opacity:.08},s);sv('line',{x1:A.X(0),x2:A.X(0),y1:A.p.t,y2:A.Y(ht),stroke:c.ink3,'stroke-dasharray':'4 4'},s)}
      d.ser.forEach(([key,col,lab],j)=>{const pts=D.map(o=>[A.X(clamp(o[key],d.x0,d.x1)),A.Y(ht+(1-ht)*o.sn)]);line(s,pts,{stroke:col,'stroke-width':2.6});const e=pts[pts.length-1];svt(s,clamp(e[0]+(j?-6:6),A.p.l+16,pw-30),e[1]+18+j*16,lab,{fill:col,'text-anchor':j?'end':'start','font-weight':600,'paint-order':'stroke',stroke:c.surf,'stroke-width':4})})});
    // sections seen from the tip: five tints, tip darkest
    const sw=big?Math.min(240,W-3*pw-24):three?pw:W,sh=three?230:230;secs.setAttribute('width',sw);secs.setAttribute('height',sh);secs.setAttribute('viewBox',`0 0 ${sw} ${sh}`);secs.innerHTML='';
    if(true){const ch=Math.min(130,sw*.5),mix=(a,b,t)=>{const p=x=>{const m=x.trim().match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i);return m?[1,2,3].map(i=>parseInt(m[i],16)):null},A=p(a),B=p(b);return A&&B?`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`:(t<.5?a:b)};
      const L=[];[0,3,5,8,10].forEach((ix,j)=>{const o=D[ix],col=mix(c.cold,c.acc,j/4),b=bladePath(-o.mb1,-o.mb2,ch,.07,sw/2,sh/2+6,1);sv('path',{d:b.d,fill:col,'fill-opacity':.28,stroke:col,'stroke-width':j===0||j===4?2.2:1.2},secs);L.push(b)});
      const lab=(b,t,col,dy)=>svt(secs,clamp(b.le[0]-6,30,sw-30),clamp(b.le[1]+dy,40,sh-30),t,{fill:col,'text-anchor':'end','font-weight':600,'paint-order':'stroke',stroke:c.surf,'stroke-width':4});
      const up=L[4].le[1]<L[0].le[1];lab(L[0],'hub',c.cold,up?18:-8);lab(L[4],'tip',c.acc,up?-8:18);
      svt(secs,sw/2,22,'5 sections, seen from the tip',{fill:c.ink2,'text-anchor':'middle'});svt(secs,sw/2,sh-10,'↑ rotation · flow →',{fill:c.ink3,'text-anchor':'middle'})}
    else secs.setAttribute('height',0);
    const hub=D[0],tip=D[10],tw=hub.mb1-tip.mb1;
    fr.chips([['hub reaction',hub.R.toFixed(2),hub.R<0?'bad':hub.R<.1?'warn':'ok'],['tip relative Mach',tip.M.toFixed(2),tip.M>1.4?'bad':tip.M>1.2?'warn':'ok'],['twist hub→tip',Math.abs(tip.b1-hub.b1).toFixed(1)+'°'],
      vt===2?['tip incidence',(tip.inc>0?'+':'')+tip.inc.toFixed(1)+'°',tip.inc>6?'bad':'ok']:null,vt===2?['hub incidence',hub.inc.toFixed(1).replace('-','−')+'°',hub.inc<-10?'warn':'ok']:null]);
    if(vt===0&&ht<=.45&&hub.R<0)sawLong=true;
    if(sawLong)fr.aha(`Hub reaction ${hub.R.toFixed(2).replace('-','−')} with a free vortex. Long blades cannot be free vortex all the way down. This is why fans and front stages use other swirl distributions, and why their design needs a throughflow calculation (m9).`,hub.R>=0);}
  fr.onResize=draw;draw();return fr;};

/* ---------- LAB8 hero blade lab (sheet panel driving the 3D fan) ---------- */
WID.reg.LAB8=el=>{const fr=frame(el,{title:'Blade lab',job:'Twist, sweep and lean the fan blade. Watch the 3D blades on the stage change shape, and read what tests and CFD show (in direction only).',cap:'Fan blade from the CFM56-7B class numbers: tip flow angle 68.0°, hub 36.5°, tip relative Mach 1.37.'});
  const L=HERO.lab8;let twist=L.twist,sweep=L.sweep||0,lean=L.lean,bow=L.bow;const P=h('div',{style:'display:flex;flex-wrap:wrap;gap:12px'});fr.vis.append(P);const s1=sv('svg',{role:'img','aria-label':'Side view of the blade showing sweep'},P),s2=sv('svg',{role:'img','aria-label':'Front view of the blade showing lean'},P),s3=sv('svg',{role:'img','aria-label':'Sections seen from the tip showing twist'},P);
  const push=()=>{HERO.lab8={twist,sweep,lean,bow};if(window.STAGE&&STAGE.update)STAGE.update();draw()};
  const a=slider(fr.ctl,{l:'Twist',min:0,max:100,step:1,v:twist,f:v=>v===100?'100% (design)':v+'% of design',on:v=>{twist=v;push()}}),
    b=slider(fr.ctl,{l:'Tip sweep',min:-30,max:30,step:1,v:sweep,f:v=>v===0?'design S-shape':v<0?`${-v}° forward`:`${v}° back`,on:v=>{sweep=v;push()}}),
    cc=slider(fr.ctl,{l:'Lean',min:-20,max:20,step:1,v:lean,f:v=>v===0?'none':`${Math.abs(v)}° ${v>0?'towards rotation':'against rotation'}`,on:v=>{lean=v;push()}});
  const bw=swc(fr.ctl,{l:'Bow (curved lean, zero at both ends)',v:bow,on:v=>{bow=v;push()}});
  fr.foot.append(h('button',{class:'btn-o',type:'button','data-scene':'m8'},'See it in 3D'));
  fr.reset(()=>{twist=100;sweep=0;lean=0;bow=false;a.set(100);b.set(0);cc.set(0);bw.set(false);push()});
  const ang=(sn,t)=>{const flow=R2D(Math.atan(2.475*(.3+.7*sn))),mid=58.1;return {flow,metal:mid+t/100*(flow-mid)}};
  function draw(){const c=COL(),W=fr.W(),n3=W>=760,n2=W>=440,w=n3?Math.floor((W-24)/3):n2?Math.floor((W-12)/2):W,H=230;[s1,s2,s3].forEach(s=>{s.setAttribute('width',w);s.setAttribute('height',H);s.setAttribute('viewBox',`0 0 ${w} ${H}`);s.innerHTML=''});
    const y=sn=>H-34-sn*(H-80),span=1;
    // side view: hub line, casing, blade outline with LE/TE offsets; stacking line in accent
    sv('line',{x1:10,x2:w-10,y1:y(0),y2:y(0),stroke:c.ink3,'stroke-width':2},s1);sv('line',{x1:10,x2:w-10,y1:y(1)-6,y2:y(1)-6,stroke:c.ink3,'stroke-width':2,'stroke-dasharray':'6 5'},s1);
    const sc=w*.22,le=[],te=[],st=[];for(let i=0;i<=12;i++){const sn=i/12,dx=(.28*Math.sin(Math.PI*sn)-.22*sn*sn*sn+Math.tan(sweep*Math.PI/180)*span*sn*sn)*sc,ch=(1.3+.4*sn)*sc*.55,xc=w*.45+dx;le.push([xc-ch/2,y(sn)]);te.push([xc+ch/2,y(sn)]);st.push([xc,y(sn)])}
    sv('path',{d:'M'+le.map(p=>p.join(' ')).join('L')+'L'+te.reverse().map(p=>p.join(' ')).join('L')+'Z',fill:c.metal,opacity:.55,stroke:c.ink2,'stroke-width':1.2},s1);line(s1,st,{stroke:c.acc,'stroke-width':2.4});
    svt(s1,14,22,'Side view: sweep',{fill:c.ink2});arrow(s1,w-96,H-14,w-56,H-14,c.cold,{w:2,label:'flow',side:-1,off:10,halo:c.surf});
    // front view: lean / bow as tangential offset
    const cx=w/2;sv('line',{x1:10,x2:w-10,y1:y(0),y2:y(0),stroke:c.ink3,'stroke-width':2},s2);const fl=[];for(let i=0;i<=12;i++){const sn=i/12,off=bow?Math.tan(lean*Math.PI/180)*4*sn*(1-sn)*.5:Math.tan(lean*Math.PI/180)*sn;fl.push([cx+off*(H-80),y(sn)])}
    sv('path',{d:'M'+fl.map(p=>`${p[0]-7} ${p[1]}`).join('L')+'L'+fl.slice().reverse().map(p=>`${p[0]+7} ${p[1]}`).join('L')+'Z',fill:c.metal,opacity:.55,stroke:c.ink2,'stroke-width':1.2},s2);line(s2,fl,{stroke:c.acc,'stroke-width':2.4});
    svt(s2,14,22,'Looking downstream: lean',{fill:c.ink2});arrow(s2,w-24,H-60,w-24,H-110,c.metal,{w:2,label:'U',side:1,off:12,halo:c.surf});
    // sections from tip
    [0,.25,.5,.75,1].forEach((sn,j)=>{const q=ang(sn,twist),b2=-8+70*sn,b2m=(-8+70*.5)+twist/100*(b2-(-8+70*.5)),p=bladePath(-q.metal,-b2m,80,.08-.05*sn,w/2,H/2+10,1);sv('path',{d:p.d,fill:c.metal,opacity:.25+.18*j,stroke:j===4?c.ink2:'none','stroke-width':1.2},s3)});
    svt(s3,14,22,'From the tip: twist',{fill:c.ink2});
    const tipI=68-ang(1,twist).metal,hubI=36.5-ang(0,twist).metal,Mt=1.37,ch=[];
    ch.push(['twist hub→tip',(ang(1,twist).metal-ang(0,twist).metal).toFixed(1)+'°']);
    if(twist<60)ch.push(['tip incidence',`+${tipI.toFixed(1)}°: stalling`,'bad'],['root incidence',`${hubI.toFixed(1).replace('-','−')}°: idling`,'warn']);
    fr.chips(ch);const msg=[];
    if(sweep<-2)msg.push('**Forward sweep:** the tip shock sits further back in the passage. More stall margin.');
    if(sweep>2)msg.push(`**Back sweep:** the shock sees Mn = M cos(sweep) = ${(Mt*Math.cos(sweep*Math.PI/180)).toFixed(2)}. Lower shock loss at design, but the tip carries more load.`);
    if(lean!==0)msg.push(bow?'**Bow:** both ends meet the walls at a slant with the pressure side facing them. Pressure on the walls rises, the end sections unload and mid-span picks up the load.':`**Lean:** the pressure side now faces the ${lean>0?'hub':'casing'}. Pressure on that wall rises. The sections near it unload, mid-span picks up the load.`);
    if(twist<60)msg.push(`**Too little twist:** the tip meets the air ${tipI.toFixed(1)}° too steeply and stalls; the root idles.`);
    if(msg.length)fr.aha(msg.join(' '),twist>=60);else fr.unaha();}
  fr.onResize=draw;draw();return fr;};

/* ---------- ML9 meanline calculator ---------- */
const ML_FIELDS=[['mdot','Mass flow','kg/s',.5,500,.5],['T01','Inlet total temperature','K',200,900,1],['p01','Inlet total pressure','bar',.1,50,.01,1e5],['rpm','Shaft speed','rpm',1000,100000,100],['rm','Mean radius (constant)','m',.02,1.5,.0001],
  ['Vx','Axial velocity','m/s',60,250,1],['n','Number of stages','',1,16,1],['psi','Loading ψ','',.05,.7,.001],['PR','Target pressure ratio','',1.05,40,.01],['R','Reaction R','',0,1,.01]];
const ML_ADV=[['etap','Polytropic efficiency','',.7,.95,.01],['sol','Solidity','',.6,2,.05],['lam','Work-done factor λ','',.8,1,.01]];
let ML_TASK=0;
function mlWidget(el,inLab){const fr=frame(el,{title:'Meanline calculator',job:inLab?'Size a whole multistage compressor in seconds. Pick a preset or type your own numbers; everything updates as you type.':'Three steps, each unlocks the next. Everything updates as you type.',
  cap:'Port of the tested Python in the lab, line for line. Constant mean radius, constant axial velocity, free-vortex tip Mach.'});
  let I=Object.assign({},PHY.PRESETS.textbook),ovr=[],sel=0,res=null,showAng=true,pred=null;const card=h('div',{});
  // tasks (m9 only)
  const tk=h('ol',{class:'tasks'});if(!inLab)fr.vis.before(tk);
  const stk=h('div',{class:'mlstk','aria-live':'polite'});fr.vis.append(stk);
  const preset=seg(fr.vis,{l:'Preset',opts:['Textbook 7-stage','Reference 10-stage','Small turbojet'],v:0,on:i=>{I=Object.assign({},PHY.PRESETS[['textbook','ref10','turbojet'][i]]);ovr=[];sel=0;fill();run()}});
  const modeS=seg(fr.vis,{l:'Mode',opts:['I choose the loading','I choose the pressure ratio'],v:0,on:i=>{I.mode=i?'pr':'psi';fill();run()}});
  const grid=h('div',{class:'mlin'});fr.vis.append(grid);const F={};
  const mk=(host,[k,l,u,lo,hi,st,sc])=>{const inp=h('input',{type:'number',min:lo,max:hi,step:st,inputmode:'decimal','aria-label':l+(u?' in '+u:'')}),why=h('span',{class:'why','aria-live':'polite'});
    const STP={n:1,psi:.01,R:.05,PR:.1}[k];let ctl=inp;if(STP){const bump=d=>{const v=clamp(+(parseFloat(inp.value||0)+d).toFixed(4),lo,hi);inp.value=v;inp.dispatchEvent(new Event('input'))};
      ctl=h('span',{class:'nstp'},h('button',{type:'button',class:'tbtn','aria-label':'Decrease '+l,onclick:e=>{e.preventDefault();bump(-STP)}},'−'),inp,h('button',{type:'button',class:'tbtn','aria-label':'Increase '+l,onclick:e=>{e.preventDefault();bump(STP)}},'+'))}
    const lab=h(STP?'div':'label',{class:'fld'},h('span',{},l+(u?` (${u})`:'')),ctl,why);host.append(lab);F[k]={inp,why,lab,lo,hi,sc:sc||1};
    inp.addEventListener('input',()=>{const v=parseFloat(inp.value);if(!isFinite(v)){why.textContent='Type a number.';return}const cv=clamp(v,lo,hi);why.textContent=cv!==v?`Allowed ${fmt(lo,lo<1?2:0)} to ${fmt(hi,hi<10?2:0)}${u?' '+u:''}; using ${cv}.`:'';I[k]=(k==='n'?Math.round(cv):cv)*(sc||1);if(k==='n')ovr=ovr.slice(0,I.n);run()})};
  ML_FIELDS.forEach(f=>mk(grid,f));
  const sw=h('div',{});fr.vis.append(sw);const ig=swc(sw,{l:'No inlet guide vanes (stage 1 has axial inflow)',v:I.noIGV,on:v=>{I.noIGV=v;run()}});
  const adv=h('details',{class:'dis'},h('summary',{},'Advanced: efficiency, solidity, work-done factor'));const advb=h('div',{class:'db mlin'});adv.append(advb);fr.vis.append(adv);ML_ADV.forEach(f=>mk(advb,f));
  const edit=h('details',{class:'dis'},h('summary',{},'Edit each stage (ψ and R per stage)'));const editb=h('div',{class:'db'});edit.append(editb);fr.vis.append(edit);edit.addEventListener('toggle',()=>{if(edit.open)buildEdit()});
  function buildEdit(){editb.innerHTML='';editb.append(h('p',{class:'note'},'Leave a box empty to use the automatic value.'));const g=h('div',{class:'mlin'});editb.append(g);
    for(let i=0;i<I.n;i++){for(const k of ['psi','R']){const o=ovr[i]||{},inp=h('input',{type:'number',step:.01,min:k==='psi'?.05:0,max:k==='psi'?.7:1,value:o[k]!=null?o[k]:'',placeholder:res?res.rows[i][k].toFixed(3):'','aria-label':`Stage ${i+1} ${k==='psi'?'loading psi':'reaction R'}`});
      inp.addEventListener('input',()=>{const v=parseFloat(inp.value);ovr[i]=ovr[i]||{};ovr[i][k]=isFinite(v)?clamp(v,k==='psi'?.05:0,k==='psi'?.7:1):null;run(true)});g.append(h('label',{class:'fld'},`Stage ${i+1} ${k==='psi'?'ψ':'R'}`,inp))}}
    editb.append(h('button',{class:'tbtn',type:'button',onclick:()=>{ovr=[];buildEdit();run()}},'Clear all overrides'))}
  function fill(){for(const k in F){const f=F[k],v=I[k]/(f.sc);f.inp.value=k==='p01'?(+v.toFixed(5)):+(+v).toFixed(5);f.why.textContent=''}
    modeS.set(I.mode==='pr'?1:0);F.psi.lab.style.display=I.mode==='pr'?'none':'';F.PR.lab.style.display=I.mode==='pr'?'':'none';ig.set(I.noIGV)}
  // outputs
  const sum=h('div',{class:'ro'}),ann=sv('svg',{role:'img','aria-label':'Annulus side view. Tap a stage to select it.'}),strip=h('div',{class:'strip',role:'group','aria-label':'Stages'}),tw=h('div',{class:'tbw'}),selP=h('div',{style:'display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start'}),cmp=h('p',{class:'note'});
  const angT=h('div',{});
  fr.res.before(sum);fr.res.before(h('h4',{class:'h4s'},'Annulus (side view)'),ann,strip,angT,tw,cmp,h('h4',{class:'h4s'},'Selected stage'),selP);
  const showA=swc(angT,{l:'Show the angle columns',v:true,on:v=>{showAng=v;table()}});
  const cp1=h('button',{class:'btn-o',type:'button',onclick:()=>copyText(tsv(),fr.foot)},'Copy table'),cp2=h('button',{class:'btn-o',type:'button',onclick:()=>copyText(py(),fr.foot)},'Copy inputs as Python');fr.foot.append(cp1,cp2);
  if(!inLab)fr.foot.append(h('button',{class:'btn-o',type:'button',onclick:()=>go('lab')},'Open in the lab'));
  fr.reset(()=>{preset.set(0);I=Object.assign({},PHY.PRESETS.textbook);ovr=[];sel=0;fill();run()});
  function flags(r,i){const f={deHr:flagC(r.deH_rotor,'deh'),deHs:flagC(r.deH_stator,'deh'),DFr:flagC(r.DF_rotor,'df'),DFs:flagC(r.DF_stator,'df'),M:flagC(r.M_tip_rel,'m'),h:flagC(r.height*1000,'h'),rh:flagC(r.hubR,'rh')};if(i===0)f.ht=flagC(r.r_hub/r.r_tip,'ht');return f}
  function run(keepEdit){try{res=PHY.meanlineRun(Object.assign({},I,{ovr}))}catch(e){res=null}if(!res||!res.rows.every(r=>isFinite(r.PR)&&isFinite(r.height)&&r.height>0)){sum.innerHTML='';sum.append(h('span',{class:'chip bad'},'These inputs give no physical answer (the inlet flow would be supersonic or the angles impossible). Lower the axial velocity or the loading.'));return}
    sel=Math.min(sel,res.rows.length-1);res.fl=res.rows.map(flags);if(edit.open&&!keepEdit)buildEdit();
    const r0=res.rows[0],c=(l,v,s)=>h('span',{class:'chip'+(s?' '+s:''),html:`<span class="l">${esc(l)}</span>${v}`});sum.innerHTML='';
    sum.append(c('blade speed U',`${res.U.toFixed(1)} m/s`),c('φ',res.phi.toFixed(3)),c('ψ',(I.mode==='pr'?res.psi:I.psi).toFixed(3)),c('pressure ratio',res.PR.toFixed(2)),c('ΔT₀',`${res.dT0.toFixed(1)} K`),c('shaft power',res.power>=1e6?`${(res.power/1e6).toFixed(2)} MW`:`${fmt(res.power/1e3)} kW`),
      c('stage-1 hub/tip',res.ht.toFixed(2),flagC(res.ht,'ht')),c('stage-1 tip speed',`${res.Utip.toFixed(0)} m/s`));
    annulus();stripB();table();selStage();tasks();sticky();
    cmp.textContent=I.name==='Textbook 7-stage'&&!ovr.length&&I.mode==='psi'?'The book\'s own values: tip radius 0.2262 m, hub 0.1131 m, mean 0.1697 m, 250 rev/s, U 266.6 m/s, total rise 164.5 K. The book spreads the work unevenly with work-done factors from 0.98 down to 0.83; this equal-work version matches its overall numbers. Check against your own copy.':''}
  function sticky(){const rowsOf=f=>[worst([f.deHr,f.DFr,f.M,f.h,f.rh,f.ht||'ok']),worst([f.deHs,f.DFs])],all=res.fl.flatMap(rowsOf),nb=all.filter(v=>v==='bad').length,nw=all.filter(v=>v==='warn').length,c=COL();stk.innerHTML='';
    const ch=(l,v,cl)=>h('span',{class:'chip'+(cl?' '+cl:''),html:`<span class="l">${esc(l)}</span>${v}`});
    const mini=sv('svg',{width:84,height:34,viewBox:'0 0 84 34','aria-hidden':'true'});const rows=res.rows,n=rows.length,rmax=Math.max(...rows.map(r=>r.r_tip)),rmin=Math.min(...rows.map(r=>r.r_hub)),Y=r=>31-(r-rmin)/((rmax-rmin)||1)*28,dx=80/n;
    rows.forEach((r,i)=>{const f=worst(Object.values(res.fl[i]));sv('rect',{x:2+i*dx+1,y:Y(r.r_tip),width:Math.max(2,dx-2),height:Math.max(2,Y(r.r_hub)-Y(r.r_tip)),rx:2,fill:f==='ok'?c.metal:c[f],opacity:.9},mini)});
    stk.append(ch('PR',res.PR.toFixed(2)),ch('ΔT₀',`${res.dT0.toFixed(1)} K`),ch(nb===1?'red flag':'red flags',String(nb),nb?'bad':'ok'),nw?ch('amber',String(nw),'warn'):'',mini);stk.setAttribute('aria-label',`Pressure ratio ${res.PR.toFixed(2)}, ${nb} blade rows with red flags`)}
  function annulus(){const c=COL(),W=fr.W(),H=200,rows=res.rows,n=rows.length,rmax=Math.max(...rows.map(r=>r.r_tip)),rmin=Math.min(...rows.map(r=>r.r_hub)),pad=(rmax-rmin)*.15,Y=r=>H-24-(r-(rmin-pad))/((rmax+pad)-(rmin-pad))*(H-48),x0=40,dx=(W-x0-16)/n;
    ann.setAttribute('width',W);ann.setAttribute('height',H);ann.setAttribute('viewBox',`0 0 ${W} ${H}`);ann.innerHTML='';
    const hubP=[],tipP=[];rows.forEach((r,i)=>{hubP.push([x0+i*dx,Y(r.r_hub)]);tipP.push([x0+i*dx,Y(r.r_tip)])});const L=rows[n-1];hubP.push([x0+n*dx,Y(L.r_hub)]);tipP.push([x0+n*dx,Y(L.r_tip)]);
    sv('path',{d:'M'+tipP.map(p=>p.join(' ')).join('L')+'L'+hubP.slice().reverse().map(p=>p.join(' ')).join('L')+'Z',fill:c.cold,opacity:.08},ann);line(ann,hubP,{stroke:c.ink2,'stroke-width':2});line(ann,tipP,{stroke:c.ink2,'stroke-width':2});
    sv('line',{x1:x0,x2:x0+n*dx,y1:Y(I.rm),y2:Y(I.rm),stroke:c.ink3,'stroke-dasharray':'5 5'},ann);svt(ann,4,Y(I.rm)+5,'r m',{fill:c.ink3});
    rows.forEach((r,i)=>{const f=res.fl[i],wR=worst([f.deHr,f.DFr,f.M,f.h,f.rh,f.ht||'ok']),wS=worst([f.deHs,f.DFs]),x=x0+i*dx,q=(xa,xb,fill,fl)=>{const yt=Y(r.r_tip)+3,yb=Y(r.r_hub)-3;
      const p=sv('path',{d:`M${xa} ${yt}L${xb} ${yt}L${xb} ${yb}L${xa} ${yb}Z`,fill,opacity:.8,stroke:fl==='ok'?'none':c[fl],'stroke-width':fl==='ok'?0:3},ann);return p};
      q(x+dx*.08,x+dx*.44,c.metal,wR);q(x+dx*.56,x+dx*.92,c.ink3,wS);
      if(i===sel)sv('rect',{x:x+1,y:Y(r.r_tip)-2,width:dx-2,height:Y(r.r_hub)-Y(r.r_tip)+4,fill:'none',stroke:c.acc,'stroke-width':2,rx:4},ann);
      if(dx>=22&&W>=560)svt(ann,x+dx/2,H-4,String(i+1),{fill:i===sel?c.acc:c.ink2,'text-anchor':'middle','font-weight':i===sel?700:500});
      const hit=sv('rect',{x,y:0,width:dx,height:H,fill:'transparent',style:'cursor:pointer'},ann);hit.addEventListener('click',()=>{sel=i;annulus();stripB();table();selStage();tasks()})})}
  function stripB(){strip.innerHTML='';const phone=fr.W()<560;strip.style.display=phone?'':'none';res.rows.forEach((r,i)=>{const f=res.fl[i];strip.append(h('button',{type:'button',class:worst(Object.values(f)),'aria-pressed':String(i===sel),'aria-label':`Stage ${i+1}, ${worst(Object.values(f))==='ok'?'all checks pass':'has flags'}`,onclick:()=>{sel=i;annulus();stripB();table();selStage();tasks()}},String(i+1)))})}
  const COLS=[['St',r=>r.stage],['α₁',r=>r.a1.toFixed(1),1],['α₂',r=>r.a2.toFixed(1),1],['β₁',r=>r.b1.toFixed(1),1],['β₂',r=>r.b2.toFixed(1),1],['ΔT₀ K',r=>r.dT0.toFixed(1)],['T₀ out K',r=>r.T0_out.toFixed(1)],['PR',r=>r.PR.toFixed(3)],['p₀ out bar',r=>(r.p0_out/1e5).toFixed(3)],
    ['h mm',r=>(r.height*1000).toFixed(1),0,'h'],['r hub m',r=>r.r_hub.toFixed(4),0,'ht'],['r tip m',r=>r.r_tip.toFixed(4)],['deH R',r=>r.deH_rotor.toFixed(3),0,'deHr'],['deH S',r=>r.deH_stator.toFixed(3),0,'deHs'],['DF R',r=>r.DF_rotor.toFixed(3),0,'DFr'],['DF S',r=>r.DF_stator.toFixed(3),0,'DFs'],['M tip',r=>r.M_tip_rel.toFixed(2),0,'M'],['R hub',r=>r.hubR.toFixed(2),0,'rh']];
  const TIPK={h:'h',ht:'ht',deHr:'deh',deHs:'deh',DFr:'df',DFs:'df',M:'m',rh:'rh'};
  function table(){tw.innerHTML='';const phone=fr.W()<560;angT.style.display=phone?'none':'';
    if(phone){const r=res.rows[sel],f=res.fl[sel],wf=worst(Object.values(f)),cardE=h('div',{class:'stcard'});const kv=h('div',{class:'kv'});
      cardE.append(h('div',{style:'display:flex;justify-content:space-between;align-items:center;margin-bottom:6px',html:`<b>Stage ${r.stage}</b><span class="chip ${wf}">${wf==='ok'?'all checks pass':Object.keys(f).filter(k=>f[k]!=='ok').map(k=>COLS.find(c=>c[3]===k)[0]).join(', ')}</span>`}));
      for(const [l,fn,,fk] of COLS.slice(1)){kv.append(h('span',{},l),h('span',{class:fk&&f[fk]?f[fk]:'',title:fk?FLAGTIP[TIPK[fk]]:null},fn(r)))}cardE.append(kv);tw.append(cardE);return}
    const t=h('table',{class:'mltab'}),hr=h('tr',{});const cols=COLS.filter(c=>showAng||!c[2]);cols.forEach(c=>hr.append(h('th',{scope:'col'},c[0])));t.append(h('thead',{},hr));const tb=h('tbody',{});
    res.rows.forEach((r,i)=>{const f=res.fl[i],tr=h('tr',{class:i===sel?'sel':'',style:'cursor:pointer',onclick:()=>{sel=i;annulus();table();selStage();tasks()}});
      cols.forEach(cc=>{const fk=cc[3],cl=fk&&f[fk]?f[fk]:'';tr.append(h('td',{class:cl==='ok'?'':cl,title:fk&&cl&&cl!=='ok'?FLAGTIP[TIPK[fk]]:null},String(cc[1](r))))});tb.append(tr)});t.append(tb);tw.append(t)}
  function selStage(){const c=COL(),r=res.rows[sel],W=fr.W(),two=W>=560,w=two?Math.floor((W-12)/2):W,H=230;selP.innerHTML='';const s1=sv('svg',{role:'img','aria-label':`Stage ${r.stage} velocity triangles`},selP),s2=sv('svg',{role:'img','aria-label':`Stage ${r.stage} blades`},selP);
    [s1,s2].forEach(s=>{s.setAttribute('width',w);s.setAttribute('height',H);s.setAttribute('viewBox',`0 0 ${w} ${H}`)});
    const k=PHY.stageKin('compressor',r.phi,r.psi,r.R);triPanel(s1,0,30,w,H-32,c,r.phi,[{v:k.vin,w:k.win,l:'₁',t:'rotor inlet'},{v:k.vout,w:k.wout,l:'₂',t:'rotor outlet'}]);svt(s1,10,20,`Stage ${r.stage}: inlet and outlet`,{fill:c.ink2});
    const g=sv('g',{},s2);cascade(g,{yc:H/2+8,rows:[{chi1:-r.b1,chi2:-r.b2,x:w*.32,pitch:62,cx:50,t:.08,fill:c.metal,count:2},{chi1:r.a2,chi2:r.a3,x:w*.7,pitch:62,cx:50,t:.08,fill:c.ink3,count:2,op:.7}]});
    svt(s2,w*.32,20,'rotor ↑',{fill:c.ink2,'text-anchor':'middle','paint-order':'stroke',stroke:c.surf,'stroke-width':4});svt(s2,w*.7,20,'stator',{fill:c.ink2,'text-anchor':'middle','paint-order':'stroke',stroke:c.surf,'stroke-width':4})}
  function tsv(){return COLS.map(c=>c[0]).join('\t')+'\n'+res.rows.map(r=>COLS.map(c=>c[1](r)).join('\t')).join('\n')}
  function py(){const ps=res.rows.map(r=>+r.psi.toFixed(4)),rs=res.rows.map(r=>+r.R.toFixed(4));return `rows = meanline(mdot=${I.mdot}, T01=${I.T01}, p01=${+I.p01.toFixed(1)}, rpm=${I.rpm}, r_mean=${I.rm}, Vx=${I.Vx},\n                psi=${JSON.stringify(ps).replace(/,/g,', ')},\n                reaction=${JSON.stringify(rs).replace(/,/g,', ')},\n                eta_poly=${I.etap}, solidity=${I.sol})`}
  // guided tasks for m9
  const T=[['Load the textbook case. Find the one red flag (tap its stage).'],['Raise the pressure ratio target to 6 by raising the loading only (keep 7 stages). What breaks first?'],['Reach pressure ratio 6 without any red flags (the last stator may stay red).']];
  function tasks(){if(inLab)return;const rs=res.rows,n=rs.length;
    if(ML_TASK===0&&I.name==='Textbook 7-stage'&&sel===n-1&&n===7&&res.fl[n-1].DFs==='bad'){ML_TASK=1;fr.aha('Found it: the last stator, DF 0.67. It must take out all the swirl in one row. Real designs add a second straightening row or leave some swirl for the combustor.')}
    if(ML_TASK===1&&pred!=null&&n===7&&res.PR>=5.95&&Math.abs(I.rpm-15000)<1&&rs.slice(2,6).some(r=>flagC(r.deH_rotor,'deh')!=='ok')){ML_TASK=2;fr.aha(`Loading broke the diffusion limit: ψ ${(rs[3].psi).toFixed(2)} puts de Haller at ${rs[3].deH_rotor.toFixed(3)} on every repeating stage. Past about ψ 0.385 the rotors cannot slow the flow that much without separating.`,false)}
    if(ML_TASK===2&&res.PR>=5.95){const bad=[];rs.forEach((r,i)=>{const f=res.fl[i];for(const k in f)if(f[k]==='bad'&&!(i===n-1&&(k==='DFs'||k==='deHs')))bad.push(k)});
      if(!bad.length){ML_TASK=3;fr.aha(`Pressure ratio ${res.PR.toFixed(2)} with no red flags. Stage count, speed and loading are a three-way trade. The meanline code makes it visible in seconds.`)}}
    tk.innerHTML='';T.forEach(([t],i)=>{const li=h('li',{class:i<ML_TASK?'done':i===ML_TASK?'now':'later'},h('span',{class:'tn'},i<ML_TASK?'✓':String(i+1)),h('span',{},t));tk.append(li);
      if(i===1&&ML_TASK===1&&pred==null){const pb=h('div',{class:'pred'},h('div',{class:'k'},'Predict first'),h('p',{class:'q'},'To get more pressure from the same number of stages you can raise loading or speed. Which runs into a blade-speed limit rather than a diffusion limit?'));const os=h('div',{class:'os'});
        ['loading','speed'].forEach((o,j)=>os.append(h('button',{class:'btn-o',type:'button',onclick:()=>{pred=j;fr.res.className='res';tasks();toast(j===1?'Right: speed hits the tip Mach limit. Now try loading.':'It is speed that hits the tip Mach limit. Now try loading and see what loading hits.')}},o)));pb.append(os);li.append(pb)}})}
  fill();fr.onResize=()=>{if(res){annulus();stripB();table();selStage()}};run();return fr;}
WID.reg.ML9=el=>mlWidget(el,false);WID.reg.MLLAB=el=>mlWidget(el,true);

/* ---------- W10a interfaces / W13a wake chopper: shared row kit (canvas) ---------- */
function rowScene(o){/* draws vanes (left), interface, rotor (right), wakes. o: ctx,W,H,c,vp(vane pitch px),rp(rotor pitch px),gap(px),rotY(offset px),mode */
  const x=o.ctx,{W,H,c}=o,A=PHY.compAngles(.55,.32,.5),cx=o.cx||56,xs=W/2-(cx+o.gap)/2,xi=xs+cx/2+o.gap*.5,xr=xs+cx+o.gap,ta=Math.tan(A.a1*Math.PI/180);
  x.save();x.beginPath();x.rect(0,0,W,H);x.clip();
  // wakes from stator TEs, gaussian bands along the absolute flow direction
  const wakeW=o.vp*.14,end=o.mode==='mixing'?xi:W;
  for(let y0=-o.vp*4;y0<H+o.vp*8;y0+=o.vp){const yte=y0+(cx/2)*Math.tan(A.a1*Math.PI/180),x0=xs+cx/2;
    if(o.mode==='sliding'||o.mode==='chop'){// stator part straight, rotor part chopped and bowed between moving blades
      band(x,x0,yte,xi,yte-(xi-x0)*ta,wakeW,c.wake);
      for(let k=-2;k<Math.ceil(H/o.rp)+4;k++){const yb=k*o.rp+(o.rotY%o.rp);const ya=yte-(xi-x0)*ta;// wake hits interface at ya; inside rotor it's carried up with blades and bowed
        const rel=((ya-yb)%o.rp+o.rp)%o.rp;if(rel<o.rp*.15||rel>o.rp*.85)continue;const yy=yb+rel,bow=o.rp*.12;x.save();x.globalAlpha=.9;
        const g=x.createLinearGradient(0,yy-wakeW*1.6,0,yy+wakeW*1.6);g.addColorStop(0,'transparent');g.addColorStop(.5,c.wake);g.addColorStop(1,'transparent');x.fillStyle=g;
        x.beginPath();x.moveTo(xi,yy-wakeW*1.6);x.quadraticCurveTo(xi+cx*.6,yy-wakeW*1.6-bow-(cx*.6)*ta*.5,xr+cx*.6,yy-wakeW*1.6-cx*1.1*ta*.4);x.lineTo(xr+cx*.6,yy+wakeW*1.6-cx*1.1*ta*.4);x.quadraticCurveTo(xi+cx*.6,yy+wakeW*1.6-bow-(cx*.6)*ta*.5,xi,yy+wakeW*1.6);x.fill();x.restore()}}
    else band(x,x0,yte,end,yte-(end-x0)*ta,wakeW,c.wake)}
  if(o.mode==='mixing'){x.fillStyle=c.mix;x.fillRect(xi,0,W-xi,H)}
  // vanes
  x.fillStyle=c.vane;for(let y=-o.vp;y<H+o.vp;y+=o.vp)x.fill(bladeP2D(A.a2,A.a1,cx,.08,xs,y));
  // interface
  if(o.mode!=='chop'){x.strokeStyle=c.ink3;x.setLineDash([6,6]);x.lineWidth=1.5;x.beginPath();x.moveTo(xi,0);x.lineTo(xi,H);x.stroke();x.setLineDash([])}
  // rotor
  const ry=((o.rotY%o.rp)+o.rp)%o.rp;let hl=null;for(let k=-1;k<Math.ceil(H/o.rp)+2;k++){const y=k*o.rp+ry;const p=bladeP2D(-A.b1,-A.b2,cx,.08,xr,y);x.fillStyle=c.metal;x.fill(p);if(hl==null&&y>H*.35)hl=y}
  if(hl!=null&&o.hl){x.fillStyle=c.acc;x.fill(bladeP2D(-A.b1,-A.b2,cx,.08,xr,hl))}
  x.restore();return {xi,xr,xs,hl}}
function band(x,x0,y0,x1,y1,w,col){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);if(L<1)return;const nx=-dy/L,ny=dx/L,g=x.createLinearGradient(x0+nx*w*1.6,y0+ny*w*1.6,x0-nx*w*1.6,y0-ny*w*1.6);g.addColorStop(0,'transparent');g.addColorStop(.5,col);g.addColorStop(1,'transparent');
  x.fillStyle=g;x.beginPath();x.moveTo(x0+nx*w*1.6,y0+ny*w*1.6);x.lineTo(x1+nx*w*1.6,y1+ny*w*1.6);x.lineTo(x1-nx*w*1.6,y1-ny*w*1.6);x.lineTo(x0-nx*w*1.6,y0-ny*w*1.6);x.fill()}
function sceneCols(){const c=COL(),dark=document.documentElement.getAttribute('data-theme')==='dark'||(!document.documentElement.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme: dark)').matches);
  return Object.assign(c,{wake:dark?'rgba(150,190,255,.38)':'rgba(40,90,170,.26)',mix:dark?'rgba(150,190,255,.10)':'rgba(40,90,170,.08)',vane:c.ink3})}
function traceDraw(x,W,y0,h,fn,c,label,t0){x.save();x.strokeStyle=c.line;x.lineWidth=1;x.beginPath();x.moveTo(44,y0+h/2);x.lineTo(W-8,y0+h/2);x.stroke();x.fillStyle=c.ink2;x.font=FONTU;x.fillText(label,44,y0+14);
  x.strokeStyle=c.acc;x.lineWidth=2.2;x.beginPath();for(let i=0;i<=200;i++){const u=i/200,v=fn(u);const px=44+u*(W-52),py=y0+h/2-(v-1)*h*2.2;i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();x.restore()}

WID.reg.W10a=el=>interfaces(el,false);WID.reg.W10as=el=>interfaces(el,true);
function interfaces(el,simple){const fr=frame(el,simple?{title:'How should the rows talk?',job:'Switch between the three ways a computer can join a still row to a spinning one.',cap:'Illustration, not a simulation.'}:
  {title:'How should the rows talk?',job:'Switch between the three interface models. Watch what happens to the wakes and to the force on the rotor blade.',predict:['Which model can tell you how hard the wakes shake the rotor blade?',['mixing plane','frozen rotor','sliding mesh'],2],cap:'Illustration, not a simulation.'});
  let md=0,pos=0,t=0,seen=new Set();const C=cnv(fr.vis,'Stator row with wakes, an interface line, and a rotor row');
  const sM=seg(fr.ctl,{l:'Interface model',opts:['Mixing plane','Frozen rotor','Sliding mesh'],v:0,on:i=>{md=i;seen.add(i);sP.el.style.display=i===1?'':'none';draw();if(!simple&&seen.size===3)fr.aha('A steady calculation is a choice about what to ignore. Only the sliding mesh sees the wakes chop the rotor, and it costs 50 to 100 times more.')}});
  const sP=slider(fr.ctl,{l:'Rotor position (frozen rotor)',min:0,max:1,step:.01,v:0,f:v=>v.toFixed(2)+' pitch',on:v=>{pos=v;draw()}});sP.el.style.display='none';
  function F(u){return md===0?1:md===1?1+.08*Math.cos(2*Math.PI*pos):1+.08*Math.cos(2*Math.PI*(t*.8-u*3))}
  function draw(){const c=sceneCols(),W=fr.W(),Hs=simple?230:250,Ht=simple?0:90;C.size(W,Hs+Ht);const k=clamp(W/480,1,1.5),vp=74*k,rp=62*k;
    const rot=md===2?t*60:md===1?pos*rp:0;const s=rowScene({ctx:C.x,W,H:Hs,c,vp,rp,cx:56*k,gap:Math.max(60,W*.28),rotY:rot,mode:['mixing','frozen','sliding'][md],hl:!simple});
    const x=C.x;x.font=FONTU;x.fillStyle=c.ink2;x.textAlign='center';x.fillText('stator (still)',s.xs,Hs-10);x.fillText('rotor ↑',Math.min(W-40,s.xr+20),Hs-10);x.fillText('interface',s.xi,16);x.textAlign='left';
    if(!simple)traceDraw(x,W,Hs+6,Ht-12,F,c,'Force on the highlighted rotor blade');
    fr.chips([['cost',md===2?'about 50 to 100×':'1×'],md===0?['','mixing loss made at the interface','warn']:null,md===1?['','answer depends on the position you chose','warn']:null,md===2?['','wakes chopped and carried through','ok']:null])}
  fr.onResize=draw;draw();if(!RM())fr.tick(dt=>{if(md===2){t+=dt;draw()}});else fr.foot.append(h('button',{class:'tbtn',type:'button',onclick:()=>{t+=.25;draw()}},'Step'));return fr}

/* ---------- W10b y-plus ---------- */
WID.reg.W10b=el=>{const fr=frame(el,{title:'First-cell calculator (y-plus)',job:'How thin must the first grid cell be on a blade? Change the blade, the speed and the gas.',cap:'Flat-plate skin friction, Cf = 0.026/Re^1/7. Viscosity from Sutherland\'s law.'});
  let ch=50,V=300,ps=0,T=288,yp=1;const lp=s=>.3*Math.pow(40/.3,s/1000),sp=p=>Math.round(1000*Math.log(p/.3)/Math.log(40/.3));ps=sp(1.01325);
  const svg=sv('svg',{role:'img','aria-label':'Grid cells near the wall on a log scale'},fr.vis);
  const a=slider(fr.ctl,{l:'Chord',min:10,max:500,step:1,v:ch,f:v=>`${v} mm`,on:v=>{ch=v;draw()}}),b=slider(fr.ctl,{l:'Velocity',min:50,max:500,step:5,v:V,f:v=>`${v} m/s`,on:v=>{V=v;draw()}}),
    cc=slider(fr.ctl,{l:'Pressure',min:0,max:1000,step:1,v:ps,f:v=>`${lp(v)<10?lp(v).toFixed(2):lp(v).toFixed(1)} bar`,on:v=>{ps=v;draw()}}),d=slider(fr.ctl,{l:'Temperature',min:250,max:900,step:5,v:T,f:v=>`${v} K`,on:v=>{T=v;draw()}});
  const sY=seg(fr.ctl,{l:'Target y+',opts:['1 (resolve the wall)','30 (wall functions)','100'],v:0,on:i=>{yp=[1,30,100][i];draw()}});
  fr.reset(()=>{ch=50;V=300;ps=sp(1.01325);T=288;yp=1;a.set(ch);b.set(V);cc.set(ps);d.set(T);sY.set(0);fr.unaha();draw()});
  function draw(){const c=COL(),p=lp(ps)*1e5,mu=PHY.sutherland(T),rho=p/(287*T),nu=mu/rho,r=PHY.yPlus(ch/1000,V,nu,yp),y=r.y,n=Math.log(1+.2*1e-3/y)/Math.log(1.2);
    const W=fr.W(),H=250,A=chart(svg,{W,H,x0:0,x1:1,y0:-7,y1:-2.7,yt:[-7,-6,-5,-4,-3],yf:v=>({'-7':'0.1 µm','-6':'1 µm','-5':'10 µm','-4':'0.1 mm','-3':'1 mm'})[v],pad:{l:70,r:12,t:16,b:30}});
    const L=v=>A.Y(Math.log10(Math.max(1e-7,v)));let yy=0,h1=y,k=0;const nar=W<520,xL=A.X(nar?.02:.05),xR=A.X(nar?.28:.42),mx=nar?.31:.5;
    sv('rect',{x:xL,y:L(1e-7)-2,width:xR-xL,height:4,fill:c.ink2},svg);svt(svg,(xL+xR)/2,H-8,'wall',{fill:c.ink2,'text-anchor':'middle'});
    while(yy<1e-3&&k<200){const y2=yy+h1;sv('rect',{x:xL,y:L(y2),width:xR-xL,height:Math.max(.5,L(Math.max(yy,1e-7))-L(y2)),fill:k===0?c.acc:c.cold,opacity:k===0?.85:.12+.5*(k%2),stroke:c.surf,'stroke-width':.5},svg);yy=y2;h1*=1.2;k++}
    const mark=(v,t,col)=>{sv('line',{x1:A.X(mx),x2:A.X(mx+.07),y1:L(v),y2:L(v),stroke:col,'stroke-width':2},svg);svt(svg,A.X(mx+.09),L(v)+5,t,{fill:col})};
    mark(y,`first cell ${y<1e-5?(y*1e6).toFixed(2):(y*1e6).toFixed(0)} µm`,c.acc);mark(7e-5,'human hair, 70 µm',c.ink3);mark(1e-3,'boundary layer, 1 mm',c.ink2);
    fr.chips([['Reynolds number',r.Re>=1e6?(r.Re/1e6).toFixed(2)+' million':fmt(r.Re)],['ν',`${(nu*1e5).toFixed(2)}×10⁻⁵ m²/s`],['first cell',`${(y*1e6).toFixed(y<1e-5?2:1)} µm`],['cells across 1 mm at 1.2 growth',n.toFixed(0)]]);
    if(lp(ps)>=30&&T>=800)fr.aha(`Deep in an HP compressor (30 bar, 800 K) the gas is much denser, so the first cell must be about five times thinner again: ${(y*1e6).toFixed(2)} µm. That is why fine grids are so expensive.`);else fr.unaha()}
  fr.onResize=draw;draw();return fr;};

/* ---------- W10c GCI ---------- */
WID.reg.W10c=el=>{const fr=frame(el,{title:'Is my grid fine enough?',job:'Type the efficiency from three grids, coarse to fine. Read the error band on your finest answer.',cap:'Richardson extrapolation and the grid convergence index (Roache), safety factor 1.25.'});
  const g=h('div',{class:'mlin'});fr.ctl.append(g);const V={fc:.861,fm:.869,ff:.872,r:2},inp={};
  [['fc','Coarse grid result'],['fm','Medium grid result'],['ff','Fine grid result'],['r','Refinement ratio']].forEach(([k,l])=>{const i=h('input',{type:'number',step:k==='r'?.1:.0001,value:V[k],inputmode:'decimal'});inp[k]=i;g.append(h('label',{class:'fld'},l,i));i.addEventListener('input',()=>{const v=parseFloat(i.value);if(isFinite(v))V[k]=k==='r'?clamp(v,1.1,4):v;draw()})});
  const svg=sv('svg',{role:'img','aria-label':'Result against cell size, extrapolated to zero'},fr.vis);
  fr.reset(()=>{Object.assign(V,{fc:.861,fm:.869,ff:.872,r:2});for(const k in inp)inp[k].value=V[k];draw()});
  function draw(){const c=COL(),q=PHY.gci(V.fc,V.fm,V.ff,V.r),W=fr.W(),H=250,hs=[V.r*V.r,V.r,1],vs=[V.fc,V.fm,V.ff],lo=Math.min(...vs,q.ok?q.f0:1e9),hi=Math.max(...vs,q.ok?q.f0:-1e9),pad=(hi-lo)*.25||.001;
    const A=chart(svg,{W,H,x0:0,x1:V.r*V.r*1.08,y0:lo-pad,y1:hi+pad,xt:[0,1,V.r,V.r*V.r].map(v=>+v.toFixed(2)),yt:[lo,hi].map(v=>+v.toFixed(4)),xl:'Relative cell size (fine = 1)',yl:'Result',pad:{l:70}});
    if(q.ok){const pts=[];for(let i=0;i<=60;i++){const hh=V.r*V.r*i/60;pts.push([A.X(hh),A.Y(q.f0+(V.ff-q.f0)*Math.pow(hh,q.p))])}line(svg,pts,{stroke:c.acc,'stroke-width':2,'stroke-dasharray':'6 4'});
      sv('circle',{cx:A.X(0),cy:A.Y(q.f0),r:7,fill:c.acc},svg);svt(svg,A.X(0)+12,A.Y(q.f0)-10,`extrapolated ${q.f0.toFixed(4)}`,{fill:c.acc});
      const eb=Math.abs(V.ff)*q.gci;sv('line',{x1:A.X(1),x2:A.X(1),y1:A.Y(V.ff-eb),y2:A.Y(V.ff+eb),stroke:c.warm,'stroke-width':6,opacity:.5},svg)}
    hs.forEach((hh,i)=>sv('circle',{cx:A.X(hh),cy:A.Y(vs[i]),r:7,fill:c.ink,stroke:c.surf,'stroke-width':2},svg));
    if(q.ok){fr.chips([['observed order p',q.p.toFixed(2)],['extrapolated',q.f0.toFixed(4)],['GCI on the fine grid',(q.gci*100).toFixed(2)+'%',q.gci<.01?'ok':'warn']]);fr.aha(`Report the fine-grid answer as ${V.ff} ± ${(q.gci*100).toFixed(2)}%. A one-point efficiency gain smaller than that band is not a result.`)}
    else{fr.chips([['','not converging monotonically','bad']]);fr.aha('These three results are not converging monotonically. Richardson extrapolation does not apply; refine again or check the setup.',false)}}
  fr.onResize=draw;draw();return fr;};
