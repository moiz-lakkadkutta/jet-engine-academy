import math,sys
sys.path.insert(0,'/tmp/cwork/proto')
from cyc import *
def bis(fn,a,b,n=60):
    fa=fn(a)
    for _ in range(n):
        m=0.5*(a+b); fm=fn(m)
        if (fm>0)==(fa>0): a,fa=m,fm
        else: b=m
    return 0.5*(a+b)
def nzflow(p0,T0,pa,cp,g,A):
    n=nozzle(p0,T0,pa,cp,g); return n['rho']*n['V']*A,n
def offdesign(d,M,h,T4,dT=0,mod=None,bleed=0.0):
    c=dict(d['c']); 
    K4,K45,A9,A19=d['K4'],d['K45'],d['A9'],d['A19']
    if mod:
        for k,v in mod.items():
            if k in c: c[k]+=v
        K4*=1+mod.get('K4',0); K45*=1+mod.get('K45',0)
    fcap=1+(mod or {}).get('Wfan',0)
    kB=(d['T25']-d['T2'])/(d['T13']-d['T2'])
    T0,p0=isa(h,dT); V0=M*math.sqrt(GA*R*T0)
    pi_i=c['pi_i'] if M>0.3 else 1.0
    T2=T0*(1+0.2*M*M); p2=p0*pi_i*(1+0.2*M*M)**3.5
    ea=(GA-1)/GA; eg=(GG-1)/GG; e=c['cool']
    S={}
    def core(FPR):
        T13=T2*FPR**(ea/c['ep_f']); p13=p2*FPR
        T25=T2+kB*(T13-T2); p25=p2*(T25/T2)**(c['ep_b']/ea)
        f=0.025
        for _ in range(4):
            m4=(1-e)*(1+f)
            def rH(piH):
                T45a=T4*piH**(eg*c['ep_ht'])
                T3=T25+c['eta_m']*m4*CPG*(T4-T45a)/CPA
                T45=(m4*CPG*T45a+e*CPA*T3)/(m4*CPG+e*CPA)
                S.update(T45a=T45a,T3=T3,T45=T45)
                return (m4+e)/m4*math.sqrt(T45/T4)/piH-K45/K4
            piH=bis(rH,0.05,0.9); rH(piH)
            T3,T45=S['T3'],S['T45']
            f=(CPG*T4-CPA*T3)/(c['eta_b']*LHV-CPG*T4)
        HPR=(T3/T25)**(c['ep_c']/ea); p3=p25*HPR; p4=p3*c['pi_b']; p45=p4*piH
        mc=K4*p4/(m4*math.sqrt(T4)); m45=(m4+e)*mc
        mb,n19=nzflow(p13*c['pi_byp'],T13,p0,CPA,GA,A19)
        def rL(piL):
            T5=T45*piL**(eg*c['ep_lt']); p5=p45*piL
            if p5*c['pi_jp']<=p0*1.0005: return -1
            m9,n9=nzflow(p5*c['pi_jp'],T5,p0,CPG,GG,A9); S.update(T5=T5,p5=p5,n9=n9)
            return m9-m45
        piL=bis(rL,0.02,0.999); rL(piL)
        T5=S['T5']
        res=m45*CPG*c['eta_m']*(T45-T5)-(mb*CPA*(T13-T2)+mc*CPA*(T25-T2))
        S.update(T13=T13,p13=p13,T25=T25,p25=p25,T3=T3,p3=p3,p4=p4,p45=p45,T45=T45,mc=mc,mb=mb,m45=m45,f=f,n19=n19,piL=piL,piH=piH)
        return res
    FPR=bis(core,1.01,2.4); core(FPR)
    n9,n19=S['n9'],S['n19']; mc,mb,m45=S['mc'],S['mb'],S['m45']
    F=m45*n9['V']+mb*n19['V']-(mc+mb)*V0+(n9['ps']-p0)*A9+(n19['ps']-p0)*A19
    Wf=(1-e)*S['f']*mc
    o=dict(S); o.update(F=F,Wf=Wf,tsfc=Wf/F*1e6,BPR=mb/mc,W=mb+mc,FPR=FPR,OPR=S['p3']/p2,T2=T2,p2=p2,T4=T4,
        N1=math.sqrt((S['T13']-T2)/(d['T13']-d['T2'])),N2=math.sqrt((S['T3']-S['T25'])/(d['T3']-d['T25'])),ch9=n9['choked'],ch19=n19['choked'],
        Wc25=mc*math.sqrt(S['T25']/288.15)/(S['p25']/101325),HPR=S['p3']/S['p25'], Wc2=(mb+mc)*math.sqrt(T2/288.15)/(p2/101325))
    return o
def pr(n,o): print(f"{n}: F={o['F']/1e3:.1f}kN Wf={o['Wf']:.3f} tsfc={o['tsfc']:.2f} BPR={o['BPR']:.2f} W={o['W']:.0f} FPR={o['FPR']:.3f} OPR={o['OPR']:.1f} T3={o['T3']:.0f} T45={o['T45']:.0f} T5={o['T5']:.0f} N1={o['N1']*100:.1f}% N2={o['N2']*100:.1f}% ch9={o['ch9']} ch19={o['ch19']} Wc25={o['Wc25']:.1f} HPR={o['HPR']:.2f} Wc2={o['Wc2']:.0f}")
if __name__=="__main__":
    h=10668
    for nm,d in [("CFM",design(0.8,h,5.3,1.65,2.3,30,1430,W=150,cool=0.07,ep_c=0.905,ep_ht=0.90)),
                 ("LEAP",design(0.8,h,10.5,1.50,2.6,42,1620,W=205,cool=0.12,ep_c=0.915,ep_f=0.92,ep_ht=0.905,ep_lt=0.915))]:
        show(nm+" design",d)
        pr(" check@design",offdesign(d,0.8,h,d['T4']))
        for T4 in (d['T4']-100,d['T4']-200,d['T4']-300): pr(" cruise T4=%d"%T4,offdesign(d,0.8,h,T4))
        for T4 in (1500,1550,1600,1650,1700,1750,1800): pr(" SLS ISA T4=%d"%T4,offdesign(d,0,0,T4))
        # flat rating: find T4 for fixed thrust vs OAT
        Fr=offdesign(d,0,0,1600 if nm=="CFM" else 1750)['F']
        for dT in (-15,0,15,25,35):
            T4=bis(lambda t:offdesign(d,0,0,t,dT=dT)['F']-Fr,1200,2100,30); o=offdesign(d,0,0,T4,dT=dT)
            print("  flat: OAT %+d -> T4 %.0f EGT(T45) %.0f N1 %.1f"%(15+dT,T4,o['T45'],o['N1']*100))
        for hh,M in ((0,0),(0,0.25),(3000,0.45),(6000,0.6),(9000,0.75),(10668,0.8),(12000,0.8)):
            o=offdesign(d,M,hh,d['T4']+ (0)); print("  lapse h=%d M=%.2f F=%.1f tsfc=%.2f BPR=%.2f OPR=%.1f"%(hh,M,o['F']/1e3,o['tsfc'],o['BPR'],o['OPR']))
        # influence coefficients at cruise, constant N1
        base=offdesign(d,0.8,h,d['T4'])
        print("  influence (per -1% eta or +1% cap) at const N1: dEGT K, dWf %, dN2 %, dT3 K, dP3 %")
        for k,v in (('ep_f',-0.01),('ep_b',-0.01),('ep_c',-0.01),('ep_ht',-0.01),('ep_lt',-0.01),('K4',0.01),('K45',0.01)):
            T4=bis(lambda t:offdesign(d,0.8,h,t,mod={k:v})['N1']-base['N1'],1200,1900,30); o=offdesign(d,0.8,h,T4,mod={k:v})
            print("   %s: %.1f %.2f %.2f %.1f %.2f  (dT4 %.1f, dF %.2f%%)"%(k,o['T45']-base['T45'],(o['Wf']/base['Wf']-1)*100,(o['N2']/base['N2']-1)*100,o['T3']-base['T3'],(o['p3']/base['p3']-1)*100,T4-base['T4'],(o['F']/base['F']-1)*100))
