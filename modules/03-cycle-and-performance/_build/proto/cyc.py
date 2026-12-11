import math
CPA,GA,CPG,GG,R,LHV=1004.5,1.4,1148.0,1.333,287.05,43.1e6
def isa(h,dT=0):
    if h<11000: T=288.15-0.0065*h; p=101325*(T/288.15)**5.25588
    else: T=216.65; p=22632.06*math.exp(-(h-11000)/6341.62)
    return T+dT,p
def nozzle(p0,T0,pa,cp,g,cv=1.0):
    crit=((g+1)/2)**(g/(g-1))
    if p0/pa>=crit:
        Ts=T0*2/(g+1); ps=p0/crit; V=math.sqrt(g*R*Ts); ch=True
    else:
        ps=pa; Ts=T0*(pa/p0)**((g-1)/g); V=math.sqrt(max(0,2*cp*(T0-Ts))); ch=False
    rho=ps/(R*Ts); 
    return dict(V=V*cv,ps=ps,Ts=Ts,rho=rho,choked=ch,M=V/math.sqrt(g*R*Ts), Vfull=math.sqrt(2*cp*T0*(1-(pa/p0)**((g-1)/g))) if p0>pa else 0)
D=dict(pi_i=0.99,ep_f=0.90,ep_b=0.90,ep_c=0.90,ep_ht=0.89,ep_lt=0.90,pi_b=0.955,eta_b=0.995,eta_m=0.99,pi_byp=0.985,pi_jp=0.99,cool=0.0,ideal=False)
def design(M,h,BPR,FPR,LPR,OPR,T4,W=None,dT=0,**kw):
    c=dict(D);c.update(kw)
    if c['ideal']:
        for k in ['pi_i','ep_f','ep_b','ep_c','ep_ht','ep_lt','pi_b','eta_b','eta_m','pi_byp','pi_jp']: c[k]=1.0
    T0,p0=isa(h,dT); a0=math.sqrt(GA*R*T0); V0=M*a0
    T2=T0*(1+0.2*M*M); p2=p0*c['pi_i']*(1+0.2*M*M)**3.5
    ea=(GA-1)/GA; eg=(GG-1)/GG
    p13=p2*FPR; T13=T2*FPR**(ea/c['ep_f'])
    p25=p2*LPR; T25=T2*LPR**(ea/c['ep_b'])
    HPR=OPR/LPR; p3=p25*HPR; T3=T25*HPR**(ea/c['ep_c'])
    p4=p3*c['pi_b']; f=(CPG*T4-CPA*T3)/(c['eta_b']*LHV-CPG*T4)
    e=c['cool']  # fraction of core flow bypassing combustor+HPT, rejoining at 45
    m4=(1-e)*(1+f)   # per unit core flow
    dTh=CPA*(T3-T25)/(c['eta_m']*m4*CPG); T45a=T4-dTh
    p45=p4*(T45a/T4)**(1/(eg*c['ep_ht']))
    m45=m4+e; T45=(m4*CPG*T45a+e*CPA*T3)/(m45*CPG+0) if e>0 else T45a
    if e>0: T45=(m4*CPG*T45a+e*CPA*T3)/(m4*CPG+e*CPA)
    dTl=(BPR*CPA*(T13-T2)+CPA*(T25-T2))/(c['eta_m']*m45*CPG); T5=T45-dTl
    p5=p45*(T5/T45)**(1/(eg*c['ep_lt']))
    n9=nozzle(p5*c['pi_jp'],T5,p0,CPG,GG); n19=nozzle(p13*c['pi_byp'],T13,p0,CPA,GA)
    # per unit core flow
    Fs=m45*n9['V']+BPR*n19['V']-(1+BPR)*V0+(n9['ps']-p0)*m45/(n9['rho']*n9['V'])+(n19['ps']-p0)*BPR/(n19['rho']*n19['V'])
    Veff9=n9['V']+(n9['ps']-p0)/(n9['rho']*n9['V']); Veff19=n19['V']+(n19['ps']-p0)/(n19['rho']*n19['V'])
    sp=Fs/(1+BPR); tsfc=(1-e)*f/Fs
    dKE=0.5*m45*Veff9**2+0.5*BPR*Veff19**2-0.5*(1+BPR)*V0**2
    Qf=(1-e)*f*LHV
    out=dict(T0=T0,p0=p0,V0=V0,T2=T2,p2=p2,T13=T13,p13=p13,T25=T25,p25=p25,T3=T3,p3=p3,T4=T4,p4=p4,T45=T45,p45=p45,T5=T5,p5=p5,
      V9=n9['V'],V19=n19['V'],Veff9=Veff9,Veff19=Veff19,ch9=n9['choked'],ch19=n19['choked'],f=f,sp=sp,tsfc=tsfc*1e6,
      eth=dKE/Qf,eprop=Fs*V0/dKE if dKE>0 else 0,eo=Fs*V0/Qf,m45=m45,Fs=Fs,T9=n9['Ts'],
      fan_share=(BPR*Veff19-BPR*V0)/Fs, thrustP=Fs*V0/Qf, wakeKE=(dKE-Fs*V0)/Qf, heat=1-dKE/Qf)
    if W:
        mc=W/(1+BPR); out.update(F=Fs*mc,W=W,mc=mc,Wf=(1-e)*f*mc, A9=m45*mc/(n9['rho']*n9['V']),A19=BPR*mc/(n19['rho']*n19['V']),
           # choked-flow constants
           K4=m4*mc*math.sqrt(T4)/p4, K45=m45*mc*math.sqrt(T45)/p45, tauH=T45a/T4, piH=p45/p4)
    out['c']=c; out['in']=dict(M=M,h=h,BPR=BPR,FPR=FPR,LPR=LPR,OPR=OPR)
    return out
def show(n,o):
    print(f"{n}: sp={o['sp']:.1f} N.s/kg tsfc={o['tsfc']:.2f} mg/Ns ({o['tsfc']*0.03531:.3f} lb/lbf.h) eth={o['eth']:.3f} eprop={o['eprop']:.3f} eo={o['eo']:.3f} f={o['f']:.4f} fanshare={o['fan_share']:.2f}")
    print("   T2 %.0f T13 %.0f T25 %.0f T3 %.0f T4 %.0f T45 %.0f T5 %.0f | p2 %.1f p13 %.1f p25 %.1f p3 %.0f p45 %.0f p5 %.1f kPa | V9 %.0f V19 %.0f V0 %.0f ch9 %s ch19 %s"%(o['T2'],o['T13'],o['T25'],o['T3'],o['T4'],o['T45'],o['T5'],o['p2']/1e3,o['p13']/1e3,o['p25']/1e3,o['p3']/1e3,o['p45']/1e3,o['p5']/1e3,o['V9'],o['V19'],o['V0'],o['ch9'],o['ch19']))
    print("   budget: thrustP %.3f wakeKE %.3f heat %.3f"%(o['thrustP'],o['wakeKE'],o['heat']), ("F=%.1f kN Wf=%.3f kg/s A9=%.3f A19=%.3f"%(o['F']/1e3,o['Wf'],o['A9'],o['A19'])) if 'F' in o else '')
if __name__=="__main__":
    h=10668
    show("CFM56-7B-like cruise", design(0.8,h,5.3,1.65,2.3,29,1450,W=150,cool=0.10))
    show("CFM56 sls TO", design(0.0,0,5.1,1.62,2.2,27.6,1600,W=355,cool=0.10,pi_i=1.0))
    show("LEAP-like cruise", design(0.8,h,10.5,1.50,2.6,40,1600,W=200,cool=0.14,ep_c=0.91,ep_f=0.92,ep_ht=0.90,ep_lt=0.91))
    show("GE90-115B-like cruise", design(0.83,h,8.4,1.58,2.0,40,1580,W=560,cool=0.14,ep_f=0.92,ep_c=0.91))
    show("GTF cruise", design(0.78,h,12.2,1.42,3.0,42,1600,W=215,cool=0.14,ep_f=0.93,ep_c=0.91,ep_ht=0.90,ep_lt=0.92))
    show("ideal turbojet", design(0.8,h,0.0,1.0,1.0,30,1500,ideal=True))
    show("ideal turbofan", design(0.8,h,5.3,1.65,2.3,29,1450,ideal=True))
    for T4 in (1300,1450,1600,1800): show("TET sweep bpr5.3 %d"%T4, design(0.8,h,5.3,1.65,2.3,29,T4,cool=0.10))
