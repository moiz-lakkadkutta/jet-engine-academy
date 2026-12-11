import math,sys
sys.path.insert(0,'/tmp/cwork/proto')
from cyc import *
def breg(tsfc,LD=17.5,V=237.3,W0=78000,R=4500e3,res=0.05):
    k=V*LD/(9.81*tsfc*1e-6); fr=1-math.exp(-R/k); return k/1e3, W0*fr
for t in (17.9,17.9*1.01,17.9*0.85):
    k,fu=breg(t); print("tsfc %.2f range factor %.0f km, cruise fuel %.0f kg"%(t,k,fu))
k,f0=breg(17.9);_,f1=breg(17.9*1.01);print("1%% tsfc -> +%.0f kg (%.2f%%)"%(f1-f0,(f1/f0-1)*100))
# range at fixed fuel 15000kg
for t in (17.9,17.9*0.99,15.2):
    kk=237.3*17.5/(9.81*t*1e-6); print("range w/ 15t fuel from 78t: %.0f km"%(kk*math.log(78000/(78000-15000))/1e3))
def best(BPR,OPR,T4,M=0.8,h=10668,**kw):
    b=None
    for i in range(0,140):
        F=1.12+i*0.012
        try:
            o=design(M,h,BPR,F,min(F*1.45,OPR/8) if BPR>0 else 1.0,OPR,T4,**kw)
        except Exception as e: continue
        if o['p5']*0.99<o['p0']*1.02 or o['T5']<o['T13'] or o['sp']<=0: continue
        if b is None or o['tsfc']<b[1]['tsfc']: b=(F,o)
    return b
for T4 in (1400,1600,1800):
  for BPR in (0.5,2,5,8,11,15):
    b=best(BPR,35,T4,cool=0.08)
    if b: print("T4 %d BPR %4.1f: FPRopt %.2f sp %.0f tsfc %.2f eth %.3f eprop %.3f V19/V9 %.2f"%(T4,BPR,b[0],b[1]['sp'],b[1]['tsfc'],b[1]['eth'],b[1]['eprop'],b[1]['Veff19']/b[1]['Veff9']))
    else: print("T4",T4,"BPR",BPR,"no valid")
for OPR in (10,20,30,40,50,60):
    o=design(0.8,10668,0,1,1,OPR,1500,ideal=True); o2=design(0.8,10668,5.3,1.65,min(2.3,OPR/4),OPR,1430,cool=0.07)
    print("OPR %d ideal-jet eth %.3f (1-1/tr = %.3f) | real cfm tsfc %.2f T3 %.0f"%(OPR,o['eth'],1-(1/((1+0.2*.64)*OPR**(0.4/1.4))),o2['tsfc'],o2['T3']))
