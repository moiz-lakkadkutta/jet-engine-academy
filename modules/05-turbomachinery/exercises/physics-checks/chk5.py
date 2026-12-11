import math as m
exec(open('chk4.py').read().split('print("==== stage stacking")')[1].split("N=10")[0].replace("print","#print"))
cp,g,R=1005.,1.4,287.
# with VSV and bleed
def offd2(st,Ud,n,mdot,T01,p01,vsv=0,bleed=0,etad=0.90):
    U=Ud*n;T0,p0=T01,p01;out=[];dv=[20,13,7]
    md=mdot
    for j,s in enumerate(st):
        if j==4: md=mdot*(1-bleed)
        ta1=s['ta1'] if j>2 else m.tan(m.atan(s['ta1'])+m.radians(dv[j]*vsv))
        Vx=md/(s['rho']*s['A'])
        for it in range(200):
            V1=Vx*m.sqrt(1+ta1**2);T1=T0-V1**2/2/cp
            if T1<=0.8334*T0: return None
            rho=p0*(T1/T0)**3.5/R/T1; Vn=md/(rho*s['A'])
            if abs(Vn-Vx)<1e-7:break
            Vx=0.5*Vx+0.5*Vn
        phi=Vx/U; psi=1-phi*(ta1+s['tb2'])
        eta=etad-1.0*(phi/s['phi']-1)**2
        dT=psi*U*U/cp; pr=max(0.3,(1+eta*dT/T0))**3.5
        inc=m.degrees(m.atan(1/phi-ta1)-m.atan(s['tb1']))
        out.append((phi/s['phi'],inc,pr)); T0+=dT;p0*=pr
    return out,T0,p0,md
U,st,T0e,p0e=design(10,40,288.15,101325,0.30,9549.3,165,0.32,0.5,0.90)
Kn=40*m.sqrt(T0e)/p0e
def wl(n,vsv,bleed):
    lo,hi=2,60
    def f(md):
        r=offd2(st,U,n,md,288.15,101325,vsv,bleed)
        if r is None: return 1
        o,T,p,mr=r; return mr*m.sqrt(T)/p-Kn
    for i in range(60):
        mid=(lo+hi)/2
        if f(mid)>0:hi=mid
        else:lo=mid
    return lo,offd2(st,U,n,lo,288.15,101325,vsv,bleed)
for n in (1.0,0.8,0.7,0.6):
  for vsv,bl in ((0,0),(1,0),(0,.15),(1,.15)):
    md,(o,T,p,mr)=wl(n,vsv,bl)
    print("n %.2f vsv %d bleed %.2f mdot %.2f PR %.2f"%(n,vsv,bl,md,p/101325)," inc:",[round(x[1],1) for x in o])
