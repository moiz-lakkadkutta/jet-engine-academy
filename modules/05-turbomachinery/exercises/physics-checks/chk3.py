import math as m
exec(open('chk2.py').read().split("print(\"peak\"")[0])
# hysteresis
B=0.2;s=(0.55,psic(0.55),1e-4)
for gam in (0.66,0.62,0.60,0.58,0.62,0.66,0.70,0.74,0.78,0.82,0.9):
    for i in range(40000): s=rk(s,B,gam,0.05)
    print("gam %.2f Phi %.3f Psi %.3f J %.3f"%(gam,*s))
print("==== map")
cp,g=1005.,1.4
PRd=10.0 # design working-line PR at n=1, mdot=1
def mch(n): return n**1.8*(1+0.04*(1-n)) if False else n**1.8
def msurge(n): return mch(n)*(0.90-0.10*(1-n))
c=( (PRd*1.22)**(1/3.5)-1)
def PRs(n): return (1+c*n*n)**3.5 if False else 1+(PRd*1.22-1)*n**3.2
def PR(mf,n):
    x=(mf-msurge(n))/(mch(n)-msurge(n))
    x=max(-0.3,min(1,x))
    if x<0: return PRs(n)*(1-0.15*x*x)  # stalled side, falls
    return 1+(PRs(n)-1)*(1-0.45*x**3)
def TR(pr,eta=0.86): return 1+(pr**(0.4/1.4)-1)/eta
def wl(pr,K): return K*pr/m.sqrt(TR(pr))
K=1.0/(PRd/m.sqrt(TR(PRd)));print("K",K)
def op(n,K):
    lo,hi=msurge(n),mch(n)
    f=lambda mf: mf-wl(PR(mf,n),K)
    if f(lo)>0: return None
    for i in range(60):
        mid=(lo+hi)/2
        if f(mid)>0:hi=mid
        else:lo=mid
    return lo,PR(lo,n)
for n in (0.6,0.7,0.8,0.9,0.95,1.0,1.05):
    o=op(n,K)
    if o:
        mf,pr=o
        # surge PR at same flow: find n_s with msurge(n_s)=mf
        lo,hi=0.3,1.3
        for i in range(60):
            mid=(lo+hi)/2
            if msurge(mid)>mf:hi=mid
            else:lo=mid
        prs=PRs(lo)
        print("n %.2f mch %.3f ms %.3f PRs %.2f | op m %.3f PR %.2f | SM(const flow) %.1f%%  SM(const speed) %.1f%%"%(n,mch(n),msurge(n),PRs(n),mf,pr,100*(prs/pr-1),100*(PRs(n)/pr-1)))
    else: print(n,"no op: surge")
for Kf in (1.0,0.95,0.9,0.85,0.8):
    print("K factor",Kf,[ (round(o[0],3),round(o[1],2)) if o else None for o in [op(n,K*Kf) for n in (0.7,0.85,1.0)]])
