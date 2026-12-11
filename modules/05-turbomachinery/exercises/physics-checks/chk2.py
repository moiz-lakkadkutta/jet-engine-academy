import math as m
# Moore-Greitzer 3-state
psi0,H,W,lc,a,mm=0.30,0.18,0.25,8.0,1/3.5,1.75
def psic(phi):
    x=phi/W-1; return psi0+H*(1+1.5*x-0.5*x**3)
def rhs(s,B,gam):
    Phi,Psi,J=s
    PhiT=gam*m.sqrt(max(Psi,0))
    x=Phi/W-1
    dPsi=(W/H)/(4*B*B)*(Phi/W-PhiT/W)*(H/lc)
    dPhi=(-(Psi-psi0)/H+1+1.5*x*(1-J/2)-0.5*x**3)*(H/lc)
    dJ=J*(1-x*x-J/4)*3*a*H/((1+mm*a)*W)
    return (dPhi,dPsi,dJ)
def rk(s,B,gam,dt):
    def ad(s,k,h):return tuple(si+h*ki for si,ki in zip(s,k))
    k1=rhs(s,B,gam);k2=rhs(ad(s,k1,dt/2),B,gam);k3=rhs(ad(s,k2,dt/2),B,gam);k4=rhs(ad(s,k3,dt),B,gam)
    s=tuple(si+dt/6*(a1+2*b1+2*c1+d1) for si,a1,b1,c1,d1 in zip(s,k1,k2,k3,k4))
    return (s[0],s[1],max(s[2],1e-6))
print("peak",psic(2*W), "gam at peak",2*W/m.sqrt(psic(2*W)))
for B in (0.1,0.2,0.4,0.6,0.8,1.0,1.5,2.0):
  for gam in (0.66,0.58,0.5,0.4):
    s=(0.55,psic(0.55),1e-4)
    hist=[]
    dt=0.05
    for i in range(int(3000/dt)):
        s=rk(s,B,gam,dt)
        if i*dt>2000:hist.append(s)
    ph=[h[0] for h in hist];ps=[h[1] for h in hist];J=[h[2] for h in hist]
    print("B %.1f gam %.2f  Phi[%.3f,%.3f] Psi[%.3f,%.3f] J[%.3f,%.3f]"%(B,gam,min(ph),max(ph),min(ps),max(ps),min(J),max(J)))
