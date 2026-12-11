import math
CPA,CPG,LHV=1004.5,1148.0,43.1e6
T25=370.;T4d=1600.
def wb(n): return ((1+1.22*n*n)**3.15/(12.5*n))*(1+0.25*(1-n))
def line(n,x):
    dT=1.22*n*n*(1+0.35*(1-x)); ep=max(0.6,0.905-0.9*(x-1)**2-0.08*(1-n)**2-40*max(0,x-1.03)**2)
    return dT,ep,(1+dT)**(3.5*ep)
def sig(n,fixed): return 0.88+(0.10*math.exp(-((n-0.75)/0.12)**2) if fixed else 0)
dTd,epd,PRd=line(1,1); Kt=1*math.sqrt(T4d/T25)/PRd; f=0.025
kH=CPA*dTd*T25/((1+f)*CPG*0.99*T4d)
def steady(n,b=0):
    # for x: T4 from work balance, residual flow compat
    def res(x):
        dT,ep,PR=line(n,x); T4=CPA*dT*T25/((1-b)*(1+f)*CPG*0.99*kH)
        return (1-b)*x*wb(n)*math.sqrt(T4/T25)/PR-Kt,T4,PR
    lo,hi=0.5,1.07
    rl,rh=res(lo)[0],res(hi)[0]
    if rl*rh>0: return None,(rl,rh)
    for _ in range(60):
        m=(lo+hi)/2
        if (res(m)[0]>0)==(rl>0): lo=m
        else: hi=m
    r=res(lo); return lo,r
def surgePR_at_flow(w,fixed):
    # find n where sig*wb(n)=w
    lo,hi=0.4,1.3
    for _ in range(60):
        m=(lo+hi)/2
        if sig(m,fixed)*wb(m)<w: lo=m
        else: hi=m
    return line(lo,sig(lo,fixed))[2],lo
print("design",PRd,epd,"Kt",Kt,"kH",kH)
for b in (0,0.1):
  for n in (0.55,0.62,0.7,0.75,0.8,0.9,1.0,1.05):
    x,r=steady(n,b)
    if x is None: print(n,"no sol",r); continue
    w=x*wb(n); 
    out=[]
    for fx in (False,True):
        ps,ns=surgePR_at_flow(w,fx); out.append((ps-r[2])/r[2]*100)
    print("b=%.2f n=%.2f x=%.3f w=%.3f PR=%.2f T4=%.0f SM sched %.1f%% fixed %.1f%% (surge x=%.2f/%.2f)"%(b,n,x,w,r[2],r[1],out[0],out[1],sig(n,False),sig(n,True)))
