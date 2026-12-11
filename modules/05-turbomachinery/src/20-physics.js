/* ================= physics (pure, no DOM) ================= */
const PHY=(()=>{
const CP=1005,G=1.4,RG=287,CPG=1148,GG=1.333,T0S=288.15,P0S=101325;
const D=180/Math.PI,rad=x=>x/D,deg=x=>x*D,{atan,tan,cos,sin,sqrt,exp,log,abs,PI,min,max,pow,round,hypot}=Math;
const EX=(G-1)/G; // 0.2857
/* one kinematics function: s=+1 compressor, -1 turbine */
function stageKin(kind,phi,psi,R){
  const s=kind==='turbine'?-1:1,vin=1-R-s*psi/2,vout=1-R+s*psi/2,win=vin-1,wout=vout-1;
  return {s,vin,vout,win,wout,ain:atan(vin/phi),aout:atan(vout/phi),bin:atan(win/phi),bout:atan(wout/phi),
    euler:s*(vout-vin)}; // = psi
}
/* compressor magnitudes, degrees */
function compAngles(phi,psi,R){
  const ta1=(1-R-psi/2)/phi,ta2=(1-R+psi/2)/phi,tb1=(R+psi/2)/phi,tb2=(R-psi/2)/phi;
  return {ta1,ta2,tb1,tb2,a1:deg(atan(ta1)),a2:deg(atan(ta2)),b1:deg(atan(tb1)),b2:deg(atan(tb2))};
}
const deHaller=(b1,b2)=>cos(rad(b1))/cos(rad(b2));
function DF(b1,b2,sig){const c1=cos(rad(b1)),c2=cos(rad(b2));return 1-c1/c2+c1*(tan(rad(b1))-tan(rad(b2)))/(2*sig)}
const thetaC=df=>.0035*(1+3.5*df+37*pow(df,4));
function lieblein(b1,b2,sig){const df=DF(b1,b2,sig),th=thetaC(df),c1=cos(rad(b1)),c2=cos(rad(b2));return {DF:df,thc:th,omega:2*th*sig/c2*pow(c1/c2,2)}}
/* Soderberg turbine */
function soderberg(phi,psi,R){
  const k=stageKin('turbine',phi,psi,R),a2=deg(k.ain),a3=deg(k.aout),b2=deg(k.bin),b3=deg(k.bout);
  const eN=abs(a2-a3),eR=abs(b2-b3),zN=.04+.06*pow(eN/100,2),zR=.04+.06*pow(eR/100,2);
  const c2=phi*phi+k.vin*k.vin,w3=phi*phi+k.wout*k.wout,eta=1/(1+(zR*w3+zN*c2)/(2*psi));
  return {a2,a3,b2,b3,eN,eR,eta,k};
}
function zweifelSB(aIn,aOut,Z){Z=Z||.8;const ai=rad(abs(aIn)),ao=rad(abs(aOut)),opp=Math.sign(aIn)!==Math.sign(aOut);
  return Z/(2*pow(cos(ao),2)*(opp?tan(ai)+tan(ao):abs(tan(ao)-tan(ai))))}
function turbBlades(b2,b3,Z,r,b){const sb=zweifelSB(b2,b3,Z);return {sb,count:round(2*PI*r/(sb*b))}}
/* inlet static state for given Vx and swirl angle a1 (deg) */
function inletState(Vx,a1,T01,p01){T01=T01||T0S;p01=p01||P0S;const V1=Vx/cos(rad(a1)),T1=T01-V1*V1/(2*CP),p1=p01*pow(T1/T01,G/(G-1));return {V1,T1,p1,rho:p1/(RG*T1)}}
/* reference stage */
const REF={rm:.30,rh:.24,rt:.36,A:PI*(.36*.36-.24*.24),U:300,phi:.55,psi:.32,R:.5,sig:1.2};
REF.ang=compAngles(REF.phi,REF.psi,REF.R);
REF.k=REF.ang.ta1+REF.ang.tb2;
/* off-design for the fixed-geometry reference stage: n=speed fraction, Vx m/s */
function offDesign(n,Vx){
  const U=300*n,phi=Vx/U,A=REF.ang,psi=1-phi*REF.k,tb1=1/phi-A.ta1,b1=deg(atan(tb1)),inc=b1-A.b1;
  const W1=Vx/cos(rad(b1)),W2=Vx/cos(rad(A.b2)),df=1-W2/W1+psi*U/(2*REF.sig*W1),deH=W2/W1;
  const st=inletState(Vx,A.a1),mdot=st.rho*Vx*REF.A;
  const stalled=df>.6,eta=max(.5,.9-pow(phi/REF.phi-1,2)),psiE=stalled?.55*psi:psi;
  const dT0=max(0,psiE)*U*U/CP,PR=pow(1+eta*dT0/T0S,G/(G-1));
  const Vt1=Vx*A.ta1,Vt2=Vt1+psiE*U;
  return {n,U,Vx,phi,psi,psiE,b1,inc,DF:df,deH,mdot,stalled,eta,dT0,PR,Vt1,Vt2,W1,W2,Mrel:W1/sqrt(G*RG*st.T1),
    a1:A.a1,a2:deg(atan(Vt2/Vx)),b2:A.b2,rpm:U/REF.rm*60/(2*PI),power:mdot*psiE*U*U};
}
function vxForFlow(n,md){let lo=40,hi=300;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(inletState(m,REF.ang.a1).rho*m*REF.A>md)hi=m;else lo=m}return (lo+hi)/2}
function stallVx(n){let lo=60,hi=300*n;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(offDesign(n,m).DF>.6)lo=m;else hi=m}return (lo+hi)/2}
/* free vortex at radius r for the reference stage */
function freeVortex(r,o){o=o||{};const rm=o.rm||.3,U=(o.U||300)*r/rm,Vx=o.Vx||165,A=o.ang||REF.ang,Rm=o.R==null?.5:o.R;
  const t1=A.ta1*rm/r,t2=A.ta2*rm/r,b1=deg(atan(U/Vx-t1)),b2=deg(atan(U/Vx-t2));
  return {r,U,a1:deg(atan(t1)),a2:deg(atan(t2)),b1,b2,camber:b1-b2,R:1-(1-Rm)*pow(rm/r,2)}}
/* constant-reaction (exponential) vortex */
function constReaction(rp,o){const Um=o.U,Rm=o.R,psi=o.psi,Vxm=o.Vx,a=Um*(1-Rm),b=psi*Um/2,U=Um*rp;
  const Vt1=a-b/rp,Vt2=a+b/rp,v1=Vxm*Vxm-2*(a*a*log(rp)+a*b/rp-a*b),v2=Vxm*Vxm-2*(a*a*log(rp)-a*b/rp+a*b);
  const Vx1=sqrt(max(1,v1)),Vx2=sqrt(max(1,v2));
  return {U,Vt1,Vt2,Vx1,Vx2,b1:deg(atan((U-Vt1)/Vx1)),b2:deg(atan((U-Vt2)/Vx2)),R:1-(Vt1+Vt2)/(2*U)}}
/* normal shock */
function shock(M,g){g=g||G;const p=1+2*g/(g+1)*(M*M-1),r=((g+1)*M*M)/((g-1)*M*M+2),
  p0=pow(r,g/(g-1))*pow((g+1)/(2*g*M*M-(g-1)),1/(g-1)),T=p/r;return {p,p0,T,eff:(pow(p,(g-1)/g)-1)/(T-1),ds:-RG*log(p0)}}
const chokeFn=g=>sqrt(g/RG)*pow(2/(g+1),(g+1)/(2*(g-1)));
const critPR=g=>pow((g+1)/2,g/(g-1));
function flowFn(M,g){g=g||GG;return sqrt(g/RG)*M*pow(1+(g-1)/2*M*M,-(g+1)/(2*(g-1)))}
function nozzle(PRn,p0,T0,A,g){g=g||GG;const M=min(1,sqrt(max(0,2/(g-1)*(pow(PRn,(g-1)/g)-1))));const F=flowFn(M,g);return {M,F,mdot:F*A*p0/sqrt(T0),choked:M>=1}}
const wiesner=(Z,bs)=>1-sqrt(cos(rad(bs)))/pow(Z,.7);
function centrifugal(U2,bs,Z,phi2,eta){eta=eta||.8;const sig=wiesner(Z,bs),psi=sig-phi2*tan(rad(bs)),dh=psi*U2*U2,dT0=dh/CP,
  PR=pow(1+eta*dT0/T0S,G/(G-1)),Vt2=psi*U2,Vr2=phi2*U2,T02=T0S+dT0,V2s=Vt2*Vt2+Vr2*Vr2,T2=T02-V2s/(2*CP),M2=sqrt(V2s)/sqrt(G*RG*T2),
  U1=.5*U2,V1=.3*U2,cent=(U2*U2-U1*U1)/2,kin=(V2s-V1*V1)/2,relv=dh-cent-kin;
  return {sig,psi,dh,dT0,PR,Vt2,Vr2,V2:sqrt(V2s),T2,M2,cent,kin,relv,fc:cent/dh,fk:kin/dh,fr:relv/dh}}
/* fan from published numbers */
function fan(Dm,rpm,ht,Vx,FPR){const Ut=PI*Dm*rpm/60,T1=T0S-Vx*Vx/(2*CP),a=sqrt(G*RG*T1),dT0=T0S*(pow(FPR||1.65,EX)-1)/.9;
  const at=f=>{const U=Ut*f,W=hypot(U,Vx);return {f,U,b1:deg(atan(U/Vx)),W,M:W/a,swirl:CP*dT0/U}};
  return {Ut,dT0,work:CP*dT0,hub:at(ht),mid:at(.65),tip:at(1),at}}
/* meanline (port of the tested Python) */
function stageRad(phi,psi,R){return [(1-R-psi/2)/phi,(1-R+psi/2)/phi,(R+psi/2)/phi,(R-psi/2)/phi].map(atan)}
function meanline(mdot,T01,p01,rpm,rm,Vx,psi,reaction,etap,sol,lam){
  sol=sol||1.2;lam=lam||1;const U=2*PI*rm*rpm/60,phi=Vx/U,n=psi.length,rows=[];let T0=T01,p0=p01;
  for(let i=0;i<n;i++){
    const [a1,a2,b1,b2]=stageRad(phi,psi[i],reaction[i]),a3=i+1<n?stageRad(phi,psi[i+1],reaction[i+1])[0]:0;
    const dT0=lam*psi[i]*U*U/CP,T02=T0+dT0,pr=pow(T02/T0,etap*G/(G-1));
    const V1=Vx/cos(a1),T1=T0-V1*V1/(2*CP),p1=p0*pow(T1/T0,G/(G-1)),rho1=p1/(RG*T1),area=mdot/(rho1*Vx),h=area/(2*PI*rm),rh=rm-h/2,rt=rm+h/2;
    const dhr=cos(b1)/cos(b2),dhs=cos(a2)/cos(a3),dfr=1-dhr+cos(b1)*(tan(b1)-tan(b2))/(2*sol),dfs=1-dhs+cos(a2)*(tan(a2)-tan(a3))/(2*sol);
    const Ut=U*rt/rm,Vt1t=Vx*tan(a1)*rm/rt,T1t=T0-(Vx*Vx+Vt1t*Vt1t)/(2*CP),Mt=hypot(Vx,Ut-Vt1t)/sqrt(G*RG*T1t);
    rows.push({stage:i+1,U,phi,psi:psi[i],R:reaction[i],a1:deg(a1),a2:deg(a2),b1:deg(b1),b2:deg(b2),a3:deg(a3),dT0,T0_out:T02,PR:pr,p0_out:p0*pr,area,height:h,
      r_hub:rh,r_tip:rt,deH_rotor:dhr,deH_stator:dhs,DF_rotor:dfr,DF_stator:dfs,M_tip_rel:Mt,hubR:1-(1-reaction[i])*pow(rm/rh,2),Utip:Ut});
    T0=T02;p0=p0*pr;}
  return rows;}
/* inputs object -> rows (calculator rules) */
function meanlineRun(o){const U=2*PI*o.rm*o.rpm/60,n=o.n;let psi=o.psi;
  if(o.mode==='pr')psi=CP*o.T01*(pow(o.PR,(G-1)/(G*o.etap))-1)/(n*U*U*(o.lam||1));
  const ps=[],rs=[];for(let i=0;i<n;i++){let R=o.R;if(o.noIGV){if(i===0)R=1-psi/2;else if(i===1&&n>=3)R=.7}
    ps.push(o.ovr&&o.ovr[i]&&o.ovr[i].psi!=null?o.ovr[i].psi:psi);rs.push(o.ovr&&o.ovr[i]&&o.ovr[i].R!=null?o.ovr[i].R:R)}
  const rows=meanline(o.mdot,o.T01,o.p01,o.rpm,o.rm,o.Vx,ps,rs,o.etap,o.sol,o.lam),last=rows[rows.length-1];
  return {rows,U,phi:o.Vx/U,psi,PR:last.p0_out/o.p01,dT0:last.T0_out-o.T01,power:o.mdot*CP*(last.T0_out-o.T01),ht:rows[0].r_hub/rows[0].r_tip,Utip:rows[0].Utip}}
const PRESETS={
 textbook:{name:'Textbook 7-stage',mdot:20,T01:288,p01:1.01e5,rpm:15000,rm:.1697,Vx:150,n:7,mode:'psi',psi:.3323,PR:4.15,R:.5,noIGV:true,etap:.9,sol:1.2,lam:1},
 ref10:{name:'Reference 10-stage',mdot:40,T01:288.15,p01:101325,rpm:9549,rm:.3,Vx:165,n:10,mode:'psi',psi:.32,PR:8.8,R:.5,noIGV:false,etap:.9,sol:1.2,lam:1},
 turbojet:{name:'Small turbojet',mdot:5,T01:288.15,p01:101325,rpm:32500,rm:.0848,Vx:150,n:8,mode:'psi',psi:.34,PR:6,R:.5,noIGV:true,etap:.9,sol:1.2,lam:1}};
/* compressor map (teaching map) */
const MAP=(()=>{const mch=n=>1.015*pow(n,1.8),msu=n=>mch(n)*(.946-.12*(1-n)),PRs=m=>1+11.2*pow(m,1.58);
  const PR=(m,n)=>{const x=min(1,(m-msu(n))/(mch(n)-msu(n)));return x<0?PRs(msu(n)):1+(PRs(msu(n))-1)*(1-.27*x*x)};
  const X=(m,n)=>(m-msu(n))/(mch(n)-msu(n)),eta=(m,n)=>.87-.25*pow(n-.97,2)-.25*pow(X(m,n)-.45,2);
  const TR=p=>1+(pow(p,EX)-1)/.86,Kd=.144299,K=(tau,bleed)=>Kd*(1/sqrt(tau||1))*(bleed?1.08:1),wlm=(p,k)=>k*p/sqrt(TR(p));
  function op(n,tau,bleed){const k=K(tau,bleed);let lo=msu(n),hi=mch(n);const f=m=>m-wlm(PR(m,n),k);if(f(lo)>0)return null;
    for(let i=0;i<60;i++){const md=(lo+hi)/2;if(f(md)>0)hi=md;else lo=md}const m=lo,p=PR(m,n);return {m,PR:p,SM:PRs(m)/p-1,eta:eta(m,n),x:X(m,n)}}
  return {mch,msu,PRs,PR,eta,TR,K,op,wlm,X};})();
/* stage stacking, 10 stages */
const STACK=(()=>{const N=10,U0=2*PI*.3*9549.3/60,st=[];let T0=T0S,p0=P0S;const phiD=165/U0;
  for(let i=0;i<N;i++){const a=compAngles(phiD,.32,.5),s=inletState(165,a.a1,T0,p0),A=40/(s.rho*165),dT=.32*U0*U0/CP,T02=T0+dT,pr=pow(T02/T0,.9*G/(G-1));
    st.push({ta1:a.ta1,tb1:a.tb1,tb2:a.tb2,A,rho:s.rho,h:A/(2*PI*.3),phi:phiD});T0=T02;p0*=pr}
  const Kn=40*sqrt(T0)/p0,design={PR:p0/P0S,T0:T0};
  function off(n,mdot,vsv,bleed){const U=U0*n,dv=[20,13,7];let T=T0S,p=P0S,md=mdot;const out=[];
    for(let j=0;j<N;j++){const s=st[j];if(j===4)md=mdot*(1-bleed);const ta1=j>2?s.ta1:tan(atan(s.ta1)+rad(dv[j]*vsv));let Vx=md/(s.rho*s.A),V1,T1;
      for(let it=0;it<200;it++){V1=Vx*sqrt(1+ta1*ta1);T1=T-V1*V1/(2*CP);if(T1<=.8334*T)return null;const rho=p*pow(T1/T,G/(G-1))/(RG*T1),Vn=md/(rho*s.A);if(abs(Vn-Vx)<1e-7)break;Vx=.5*Vx+.5*Vn}
      const phi=Vx/U,psi=1-phi*(ta1+s.tb2),eta=.9-pow(phi/s.phi-1,2),dT=psi*U*U/CP,pr=pow(max(.3,1+eta*dT/T),G/(G-1)),inc=deg(atan(1/phi-ta1)-atan(s.tb1));
      out.push({phi,psi,inc,pr});T+=dT;p*=pr}
    return {st:out,T,p,md};}
  function run(n,vsv,bleed){vsv=vsv||0;bleed=bleed||0;let lo=2,hi=60;const f=m=>{const r=off(n,m,vsv,bleed);return r?r.md*sqrt(r.T)/r.p-Kn:1};
    for(let i=0;i<60;i++){const m=(lo+hi)/2;if(f(m)>0)hi=m;else lo=m}const r=off(n,lo,vsv,bleed);return {mdot:lo,PR:r.p/P0S,inc:r.st.map(s=>s.inc),T:r.T}}
  return {st,design,run,heights:st.map(s=>s.h)};})();
/* Moore-Greitzer */
const MG=(()=>{const psi0=.3,H=.18,W=.25,lc=8,a=1/3.5,mm=1.75;
  const psic=P=>{const x=P/W-1;return psi0+H*(1+1.5*x-.5*x*x*x)};
  function rhs(s,B,gam,k){const [P,S,J]=s,g=gam+(k||0)*J,PT=g*sqrt(max(S,0)),x=P/W-1;
    return [(-(S-psi0)/H+1+1.5*x*(1-J/2)-.5*x*x*x)*(H/lc),(W/H)/(4*B*B)*(P/W-PT/W)*(H/lc),J*(1-x*x-J/4)*3*a*H/((1+mm*a)*W)]}
  function step(s,B,gam,k,dt){dt=dt||.05;const ad=(s,q,h)=>s.map((v,i)=>v+h*q[i]),k1=rhs(s,B,gam,k),k2=rhs(ad(s,k1,dt/2),B,gam,k),k3=rhs(ad(s,k2,dt/2),B,gam,k),k4=rhs(ad(s,k3,dt),B,gam,k);
    const o=s.map((v,i)=>v+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]));o[2]=max(o[2],1e-6);return o}
  function settle(s,B,gam,k,xi){for(let i=0;i<(xi||2000)/.05;i++)s=step(s,B,gam,k);return s}
  const init=()=>[.55,psic(.55),1e-4];
  return {psic,rhs,step,settle,init,psi0,H,W};})();
/* turbocharger map + engine demand */
const TURBO=(()=>{const PRs=m=>1+3.338*pow(m,1.18),msu=n=>.62*pow(n,2.2),mch=n=>1.08*pow(n,1.4);
  const PR=(m,n)=>{const x=min(1,(m-msu(n))/(mch(n)-msu(n)));return x<0?PRs(msu(n)):1+(PRs(msu(n))-1)*(1-.28*x*x*x)};
  const demand=(rpm,disp,pr,ev,Tm)=>(ev||.9)*(pr*P0S/(RG*(Tm||320)))*(disp||2)/1000*rpm/120;
  const sm=(rpm,pr,disp)=>PRs(demand(rpm,disp,pr)/.22)/pr-1;
  function rpm10(){let lo=2000,hi=4000;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(sm(m,2)>.1)hi=m;else lo=m}return lo}
  function speedFor(m,pr){let lo=.3,hi=1.3;for(let i=0;i<60;i++){const md=(lo+hi)/2;if(PR(m,md)>pr)hi=md;else lo=md}return lo}
  return {PRs,msu,mch,PR,demand,sm,rpm10,speedFor};})();
/* Campbell */
const CAMP={modes:[{n:'first bend',f0:180,S:1.8},{n:'first twist',f0:560,S:.3},{n:'plate mode',f0:7800,S:0}],
  f:(m,rpm,st)=>sqrt(pow(m.f0*(st||1),2)+m.S*pow(rpm/60,2)),
  cross:(m,E,st)=>{const f0=m.f0*(st||1),d=E*E-m.S;return d>0?f0/sqrt(d)*60:null}};
function tylerSofrin(B,V,n,k,speed){const m=n*B-k*V,ratio=m===0?Infinity:n*B/m,M=abs(ratio)*1.18*(speed||1);return {m,ratio,M,cut:M<1}}
function harmonicSeries(w,N,d){d=d||.3;const a0=d*w*sqrt(PI),ak=k=>2*d*w*sqrt(PI)*exp(-pow(PI*k*w,2));
  const g=t=>{let s=0;for(let j=-3;j<=3;j++)s+=exp(-pow((t-j)/w,2));return -d*s},rec=t=>{let s=-a0;for(let k=1;k<=N;k++)s-=ak(k)*cos(2*PI*k*t);return s};
  let e=0,v=0;const S=400;for(let i=0;i<S;i++){const t=i/S-.5,gt=g(t);e+=pow(gt-rec(t),2);v+=pow(gt+a0,2)}
  return {a0,ak,g,rec,err:sqrt(e/v)}}
function sutherland(T){return 1.716e-5*pow(T/273.15,1.5)*(273.15+110.4)/(T+110.4)}
function yPlus(c,V,nu,yp){yp=yp||1;const Re=V*c/nu,Cf=.026/pow(Re,1/7),ut=V*sqrt(Cf/2);return {Re,Cf,ut,y:yp*nu/ut}}
function gci(fc,fm,ff,r){r=r||2;const q=(fc-fm)/(fm-ff);if(!(q>0))return {ok:false};const p=log(q)/log(r),f0=ff+(ff-fm)/(pow(r,p)-1),g=1.25*abs((ff-fm)/ff)/(pow(r,p)-1);return {ok:true,p,f0,gci:g}}
const greitzerB=(U,a,Vp,Ac,Lc)=>U/(2*a)*sqrt(Vp/(Ac*Lc));
function lossBudget(df,clr,AR,M){const dp=3.681*thetaC(df),de=.03*(2/AR)*(df/.4),dt=2*clr/100,ds=M<=1?0:.5*T0S*(-RG*log(shock(M).p0))/28800;
  return {dp,de,dt,ds,eta:1-(dp+de+dt+ds)}}
const wake13=(gap)=>({Fp:.25*exp(-2*PI*(gap-.1)),Fw:.1*sqrt(.4/gap)});
/* blade section generator: chi in deg (signed), returns {up:[[x,y]],lo:[[x,y]],cam:[[x,y]]} with x along axis from 0..cx */
function section(chi1,chi2,cx,tmax,n){n=n||21;const t1=tan(rad(chi1)),t2=tan(rad(chi2)),P2=[cx,cx*tan(rad((chi1+chi2)/2))];let P1;
  if(abs(chi1-chi2)<1)P1=[cx/2,P2[1]/2];else{const x=(P2[1]-t2*cx)/(t1-t2);P1=[x,t1*x]}
  const up=[],lo=[],cam=[];
  for(let i=0;i<n;i++){const u=(1-cos(PI*i/(n-1)))/2,a=1-u,x=2*a*u*P1[0]+u*u*P2[0],y=2*a*u*P1[1]+u*u*P2[1];
    let dx=2*a*(P1[0])+2*u*(P2[0]-P1[0]),dy=2*a*P1[1]+2*u*(P2[1]-P1[1]);const L=hypot(dx,dy)||1;dx/=L;dy/=L;
    const th=5*tmax*cx*(.2969*sqrt(u)-.126*u-.3516*u*u+.2843*u*u*u-.1036*u*u*u*u);
    cam.push([x,y]);up.push([x-dy*th,y+dx*th]);lo.push([x+dy*th,y-dx*th])}
  return {up,lo,cam,P1,P2}}
return {CP,G,RG,CPG,GG,T0S,P0S,D,rad,deg,REF,stageKin,compAngles,deHaller,DF,thetaC,lieblein,soderberg,zweifelSB,turbBlades,inletState,offDesign,vxForFlow,stallVx,
  freeVortex,constReaction,shock,chokeFn,critPR,flowFn,nozzle,wiesner,centrifugal,fan,meanline,meanlineRun,PRESETS,mapModel:MAP,MAP,stack10:STACK,STACK,mooreGreitzer:MG,MG,
  turboMap:TURBO,TURBO,campbell:CAMP,CAMP,tylerSofrin,harmonicSeries,sutherland,yPlus,gci,greitzerB,lossBudget,wake13,section};
})();
