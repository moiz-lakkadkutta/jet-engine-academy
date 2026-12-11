import math as m
cp,g,R=1005.,1.4,287.
print("==== map v2")
PRd=10.0
def PRs(mf): return 1+11.2*mf**1.58
def mch(n): return 1.015*n**1.8
def msu(n): return mch(n)*(0.946-0.12*(1-n))
def PR(mf,n):
    x=(mf-msu(n))/(mch(n)-msu(n)); x=min(1,x)
    P=PRs(msu(n))
    if x<0: return P
    return 1+(P-1)*(1-0.27*x*x)
def TR(pr,eta=0.86): return 1+(pr**(0.4/1.4)-1)/eta
K=1/(PRd/m.sqrt(TR(PRd)));print("K",K, "TRd",TR(PRd))
def op(n,K):
    lo,hi=msu(n),mch(n)
    f=lambda mf: mf-K*PR(mf,n)/m.sqrt(TR(PR(mf,n)))
    if f(lo)>0: return None
    for i in range(60):
        mid=(lo+hi)/2
        if f(mid)>0:hi=mid
        else:lo=mid
    return lo,PR(lo,n)
for Kf,lab in ((1,"nominal"),(1.08,"bleed open"),(0.93,"accel T4 +15%")):
  print(lab)
  for n in (0.6,0.7,0.8,0.85,0.9,0.95,1.0,1.05):
    o=op(n,K*Kf)
    if o:
        mf,pr=o; x=(mf-msu(n))/(mch(n)-msu(n))
        eta=0.87-0.25*(n-0.97)**2-0.25*(x-0.45)**2
        print(" n %.2f ms %.3f mch %.3f PRsn %.2f PRchoke %.2f| op m %.3f PR %.2f x %.2f eta %.3f| SM %.1f%%"%(n,msu(n),mch(n),PRs(msu(n)),PR(mch(n),n),mf,pr,x,eta,100*(PRs(mf)/pr-1)))
    else: print(" n",n,"SURGE")
print("==== stage stacking")
def design(N,mdot,T01,p01,rm,rpm,Vx,psi,Rn,etap):
    U=2*m.pi*rm*rpm/60;phi=Vx/U;st=[];T0,p0=T01,p01
    for i in range(N):
        ps=psi[i] if isinstance(psi,list) else psi; r=Rn[i] if isinstance(Rn,list) else Rn
        ta1=(1-r-ps/2)/phi;ta2=(1-r+ps/2)/phi;tb1=(r+ps/2)/phi;tb2=(r-ps/2)/phi
        V1=Vx*m.sqrt(1+ta1**2);T1=T0-V1**2/2/cp;p1=p0*(T1/T0)**3.5;rho=p1/R/T1;A=mdot/rho/Vx
        dT=ps*U*U/cp;T02=T0+dT;pr=(T02/T0)**(etap*3.5)
        h=A/(2*m.pi*rm)
        st.append(dict(ta1=ta1,ta2=ta2,tb1=tb1,tb2=tb2,A=A,h=h,dT=dT,pr=pr,T0in=T0,p0in=p0,phi=phi,psi=ps,R=r,
            deHr=m.sqrt(1+tb2**2)**-1/ (m.sqrt(1+tb1**2)**-1), rho=rho))
        T0=T02;p0*=pr
    return U,st,T0,p0
def offd(st,Ud,n,mdot,T01,p01,etad=0.90):
    U=Ud*n;T0,p0=T01,p01;out=[]
    for s in st:
        # solve Vx from continuity
        Vx=mdot/(s['rho']*s['A'])
        for it in range(60):
            V1=Vx*m.sqrt(1+s['ta1']**2);T1=T0-V1**2/2/cp
            if T1<=0.5*T0*0.8333: return None  # choked-ish guard
            rho=p0*(T1/T0)**3.5/R/T1; Vn=mdot/(rho*s['A']); 
            if abs(Vn-Vx)<1e-6:break
            Vx=0.5*Vx+0.5*Vn
        M=V1/m.sqrt(g*R*T1)
        if M>=1: return None
        phi=Vx/U; psi=1-phi*(s['ta1']+s['tb2'])
        eta=etad-1.0*(phi/s['phi']-1)**2
        dT=psi*U*U/cp; pr=(1+eta*dT/T0)**3.5 if 1+eta*dT/T0>0 else 0.5
        inc=m.degrees(m.atan(1/phi-s['ta1'])-m.atan(s['tb1']))
        out.append((phi/s['phi'],inc,pr))
        T0+=dT;p0*=pr
    return out,T0,p0
N=10
U,st,T0e,p0e=design(N,40,288.15,101325,0.30,9549.3,165,0.32,0.5,0.90)
print("U",U,"PR",p0e/101325,"T0e",T0e,"h",[round(s['h'],4) for s in st])
Kn=40*m.sqrt(T0e)/p0e
def wl(n):
    lo,hi=2,60
    def f(md):
        r=offd(st,U,n,md,288.15,101325)
        if r is None: return 1
        o,T,p=r; return md*m.sqrt(T)/p-Kn
    for i in range(60):
        mid=(lo+hi)/2
        if f(mid)>0:hi=mid
        else:lo=mid
    return lo,offd(st,U,n,lo,288.15,101325)
for n in (1.0,0.95,0.9,0.8,0.7,0.6):
    md,(o,T,p)=wl(n)
    print("n %.2f mdot %.2f PR %.2f"%(n,md,p/101325)," phi/phid:",[round(x[0],2) for x in o]," inc:",[round(x[1],1) for x in o])
