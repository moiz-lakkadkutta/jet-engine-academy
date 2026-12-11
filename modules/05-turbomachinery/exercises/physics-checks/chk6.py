import math as m
exec(open('chk2.py').read().split("print(\"peak\"")[0])
def rhsc(s,B,gam,k):
    return rhs(s,B,gam+k*s[2])
def rkc(s,B,gam,k,dt):
    def ad(s,kk,h):return tuple(si+h*ki for si,ki in zip(s,kk))
    k1=rhsc(s,B,gam,k);k2=rhsc(ad(s,k1,dt/2),B,gam,k);k3=rhsc(ad(s,k2,dt/2),B,gam,k);k4=rhsc(ad(s,k3,dt),B,gam,k)
    s=tuple(si+dt/6*(a1+2*b1+2*c1+d1) for si,a1,b1,c1,d1 in zip(s,k1,k2,k3,k4))
    return (s[0],s[1],max(s[2],1e-6))
for k in (0,0.1,0.25,0.5):
  for B in (0.2,):
    s=(0.55,psic(0.55),1e-4);print("k",k)
    for gam in (0.66,0.62,0.61,0.60,0.58,0.55,0.50,0.58,0.62,0.66):
        for i in range(60000): s=rkc(s,B,gam,k,0.05)
        print("  gam %.2f Phi %.3f Psi %.3f J %.3f"%(gam,*s))
# time scale: how many xi for stall growth at gam=.58 B=.2 from J=1e-4
s=(0.504,0.660,1e-4);t=0
while s[2]<1 and t<5000: s=rk(s,0.2,0.58,0.05);t+=0.05
print("xi to J=1:",t,"rotor revs",t/2/m.pi)
# surge period at B=1.5 gam .5
s=(0.55,psic(0.55),1e-4);prev=s[0];cross=[];t=0
for i in range(200000):
    s=rk(s,1.5,0.5,0.02);t+=0.02
    if prev<0.3<=s[0]:cross.append(t)
    prev=s[0]
print("surge period xi",cross[-1]-cross[-2],"revs",(cross[-1]-cross[-2])/2/m.pi)
