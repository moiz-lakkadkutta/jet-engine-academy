/* ================= self test ================= */
function physTests(){
  const P=PHY,R=[],ck=(name,got,want,tol)=>{const ok=Array.isArray(want)?want.every((w,i)=>Math.abs(got[i]-w)<=(Array.isArray(tol)?tol[i]:tol)):typeof want==='boolean'?got===want:Math.abs(got-want)<=tol;R.push({name,ok,got,want,tol})};
  const r3=x=>Math.round(x*1e4)/1e4;
  const a=P.compAngles(.55,.32,.5);ck('1 ref angles',[a.a1,a.a2,a.b1,a.b2].map(r3),[31.72,50.19,50.19,31.72],.02);
  ck('2 de Haller, DF',[P.deHaller(a.b1,a.b2),P.DF(a.b1,a.b2,1.2)].map(r3),[.7526,.4026],.001);
  let mres=0,meul=0;const rnd=(lo,hi)=>lo+Math.random()*(hi-lo);
  for(let i=0;i<50;i++){const kind=i%2?'turbine':'compressor',phi=rnd(.3,1.2),psi=rnd(.1,2.5),Rr=rnd(0,1),U=rnd(100,600),k=P.stageKin(kind,phi,psi,Rr),Vx=phi*U;
    for(const [v,w] of [[k.vin,k.win],[k.vout,k.wout]]){const V=[Vx,v*U],W=[Vx,w*U],res=Math.hypot(V[0]-W[0],V[1]-(W[1]+U))/U;mres=Math.max(mres,res)}
    const e=U*(k.vout*U-k.vin*U),want=k.s*psi*U*U;meul=Math.max(meul,Math.abs(e-want)/Math.abs(want))}
  ck('3 triangle closure (max residual/U)',mres<1e-9,true);
  ck('4 Euler 50 states + ref 28800',meul<1e-6&&Math.abs(300*300*.32-28800)<1e-6,true);
  const od=P.offDesign(1,165);ck('5 ref dT0, PR',[od.dT0,od.PR].map(r3),[28.66,1.3499],[.01,.0005]);
  ck('6 mdot, power MW, Mrel',[od.mdot,od.power/1e6,od.Mrel].map(r3),[38.66,1.113,.783],[.02,.002,.002]);
  const o45=P.offDesign(1,.45*300);ck('7 off-design phi .45',[o45.psi,o45.inc,o45.DF],[.444,7.9,.595],[.002,.1,.002]);
  const o70=P.offDesign(1,.7*300);ck('8 off-design phi .70',[o70.psi,o70.inc],[.135,-11.2],[.002,.1]);
  const fh=P.freeVortex(.24),ft=P.freeVortex(.36);ck('9 free vortex hub',[fh.b1,fh.b2,fh.R],[34.29,-2.6,.219],[.02,.02,.001]);
  ck('10 free vortex tip',[ft.b1,ft.b2,ft.R],[59.04,49.76,.653],[.02,.02,.001]);
  const lb=P.lieblein(a.b1,a.b2,1.2);ck('11 Lieblein theta/c, omega',[lb.thc,lb.omega],[.01183,.01891],1e-4);
  const s1=P.soderberg(.6,1.73,.5);ck('12 turbine (.6,1.73,.5)',[s1.a2,s1.a3,s1.eta],[66.27,-31.31,.889],[.02,.02,.001]);
  ck('13 Soderberg set',[P.soderberg(.6,1,.5).eta,P.soderberg(.8,2,.5).eta,P.soderberg(.4,.8,.5).eta,P.soderberg(1.2,2.5,.5).eta],[.923,.882,.936,.866],.001);
  ck('14 zero exit swirl',[0,.3,.5].every(Rr=>Math.abs(P.soderberg(.6,2*(1-Rr),Rr).a3)<1e-9),true);
  const tb=P.turbBlades(s1.b2,s1.b3,.8,.33,.03);ck('15 Zweifel s/b, count',[tb.sb,tb.count],[.857,81],[.001,1]);
  ck('16 shock',[P.shock(1.3).p,P.shock(1.3).p0,P.shock(1.5).p0],[1.805,.9794,.9298],.0005);
  ck('17 choke fn',[P.chokeFn(1.4),P.chokeFn(1.333),P.critPR(1.333)],[.04042,.03974,1.852],[2e-5,2e-5,.001]);
  ck('18 choked flow',P.nozzle(2,2.8e6,1600,.0205).mdot,57.0,.1);
  const c=P.centrifugal(500,30,20,.3);ck('19 Wiesner, psi, PR',[c.sig,c.psi,c.PR],[.8857,.7128,4.06],[.0005,.0005,.01]);
  ck('20 centrifugal M2, split %',[c.M2,c.fc*100,c.fr*100,c.fk*100],[.98,53,12,36],[.01,1,1,1]);
  ck('21 fan tip speeds',[P.fan(1.55,5175).Ut,P.fan(1.98,3856).Ut,P.fan(3.25,2355).Ut],[420,399.8,400.7],.2);
  const f=P.fan(1.55,5175,.3,170,1.65);ck('22 CFM56 fan triangles',[f.hub.b1,f.hub.M,f.mid.b1,f.mid.M,f.tip.b1,f.tip.M],[36.5,.64,58.1,.97,68,1.37],[.1,.01,.1,.01,.1,.01]);
  ck('23 FPR 1.65 dT0, tip swirl',[f.dT0,f.tip.swirl],[49.2,117.8],[.1,.3]);
  const m1=P.meanlineRun(P.PRESETS.textbook),r1=m1.rows;
  ck('24 meanline preset 1 summary',[m1.U,m1.psi,m1.PR,m1.dT0],[266.6,.3323,4.15,164.5],[.1,.0005,.01,.1]);
  ck('25 preset 1 stage 1',[r1[0].r_tip,r1[0].r_hub,r1[0].PR,r1[0].M_tip_rel,r1[0].DF_rotor],[.2262,.1132,1.28,1.16,.36],[.0002,.0002,.001,.01,.002]);
  ck('26 preset 1 stage 7',[r1[6].height*1e3,r1[6].PR,r1[6].DF_stator],[47.5,1.183,.673],[.1,.001,.002]);
  const m2=P.meanlineRun(P.PRESETS.ref10);ck('27 preset 2',[m2.PR,m2.rows[0].height*1e3,m2.rows[9].height*1e3],[8.8,124.2,29],[.01,.1,.1]);
  const m3=P.meanlineRun(P.PRESETS.turbojet);ck('28 preset 3',[m3.PR,m3.rows[7].height*1e3,m3.rows[0].M_tip_rel,m3.power/1e6],[6.17,18.1,1.24,1.13],[.01,.1,.01,.01]);
  const M=P.MAP,op1=M.op(1),sm=n=>M.op(n).SM*100;
  ck('29 map design point, SM',[op1.m,op1.PR,sm(1),sm(.9),sm(.8),sm(.7),sm(.6)],[1,10,22,16.1,11.1,7.9,7.9],[.002,.02,.2,.2,.2,.2,.2]);
  ck('30 map bleed / tau 1.15',[M.op(.7,1,1).SM*100,M.op(1,1,1).SM*100,M.op(.7,1.15)===null?1:0,M.op(1,1.15).SM*100],[18.4,34,1,12.0],.3);// spec lists 11.6, computed with K x 0.93; the spec formula 1/sqrt(1.15)=0.9325 gives 12.0
  const S=P.STACK;ck('31 stack10 design',[S.design.PR,S.design.T0],[8.8,574.7],[.01,.2]);
  const s7=S.run(.7);ck('32 stack10 n .7',[s7.inc[0],s7.inc[9],s7.PR,s7.mdot],[15.4,-7.3,4.07,20.7],[.2,.2,.03,.1]);
  const s7b=S.run(.7,1,.15);ck('33 stack10 VSV+bleed',[s7b.inc[0],s7b.inc[3]],[4.1,1.7],.3);
  const G=P.MG;let st=G.settle(G.init(),.2,.66);st=G.settle(st,.2,.58);ck('34 MG B .2 stall',[st[0],st[1],st[2]],[.367,.4,3.13],[.005,.005,.05]);
  let h=G.settle(st,.2,.62);const hJ=h[2];h=G.settle(h,.2,.66);ck('35 MG hysteresis',hJ>2&&h[2]<.01,true);
  let s=G.settle(G.init(),1.5,.5,0,600),mn=9,mx=-9,cr=[],prev=s[0],t=0;
  for(let i=0;i<30000;i++){s=G.step(s,1.5,.5,0,.05);t+=.05;mn=Math.min(mn,s[0]);mx=Math.max(mx,s[0]);if(prev<.3&&s[0]>=.3)cr.push(t);prev=s[0]}
  const per=cr.length>2?(cr[cr.length-1]-cr[cr.length-2])/(2*Math.PI):0;ck('36 MG surge cycle',mn<-.15&&mx>.7&&per>34&&per<42,true);R[R.length-1].got=[mn,mx,per].map(r3);
  let sk=G.init();for(const g of [.66,.62,.61,.6,.58,.55])sk=G.settle(sk,.2,g,.25,3000);ck('37 MG control k .25',[sk[1],sk[2]],[.622,.29],[.005,.02]);
  const T=P.TURBO;ck('38 turbo map',[T.PR(1,1),T.sm(2500,2)*100,T.sm(3000,2)*100,T.rpm10()],[2.6,2.6,15.3,2793],[.01,.3,.3,15]);
  const C=P.CAMP;ck('39 Campbell',[C.cross(C.modes[0],2),C.cross(C.modes[1],3),7800/40*60,C.f(C.modes[0],15000)],[7281,11391,11700,380.7],[5,5,1,.2]);
  const ts=P.tylerSofrin(18,40,1,1,1);ck('40 Tyler-Sofrin',[ts.m,ts.M,18*2.18],[-22,.965,39.2],[.002,.002,.1]);
  const hs=P.harmonicSeries(.15,3);ck('41 harmonic series',[hs.ak(2)/hs.ak(1),hs.ak(3)/hs.ak(1),hs.err*100],[.513,.169,3.2],[.002,.002,.3]);
  ck('42 y-plus',P.yPlus(.05,300,1.5e-5).y*1e6,1.18,.02);
  const gg=P.gci(.861,.869,.872,2);ck('43 GCI',[gg.p,gg.f0,gg.gci*100],[1.415,.8738,.26],[.005,.0002,.01]);
  ck('44 Greitzer B',[P.greitzerB(100,340,1,.1,1),P.greitzerB(300,340,1,.1,1)],[.465,1.395],.002);
  const lbd=P.lossBudget(.403,1,2,.78),lw=P.lossBudget(.45,2.5,2,.78);ck('45 loss budget',[lbd.dp,lbd.de,lbd.dt,lbd.ds,lbd.eta,lw.eta],[.0436,.0302,.02,0,.906,.864],[.0005,.0005,.0005,.0005,.001,.001]);
  const w4=P.wake13(.4),w10=P.wake13(1);ck('46 wake chopper',[w4.Fp,w4.Fw,w10.Fp,w10.Fw],[.038,.1,.0009,.063],.001);
  const sv=P.stallVx(1);ck('53 hero stall boundary',[P.offDesign(1,125).stalled?1:0,P.offDesign(1,140).stalled?1:0,P.offDesign(1,165).stalled?1:0,sv,P.offDesign(1,165).PR],[1,0,0,134.3,1.35],[0,0,0,.3,.002]);
  return R;
}
