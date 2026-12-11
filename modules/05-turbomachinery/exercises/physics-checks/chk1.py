import math as m
cp,g,R=1005.,1.4,287.
d=m.degrees
def comp_angles(phi,psi,Rn):
    ta1=(1-Rn-psi/2)/phi; ta2=(1-Rn+psi/2)/phi; tb1=(Rn+psi/2)/phi; tb2=(Rn-psi/2)/phi
    return ta1,ta2,tb1,tb2
print("== hero")
U=300;phi=.55;psi=.32;Rn=.5;Vx=phi*U
ta1,ta2,tb1,tb2=comp_angles(phi,psi,Rn)
a1,a2,b1,b2=[m.atan(x) for x in (ta1,ta2,tb1,tb2)]
print([round(d(x),2) for x in (a1,a2,b1,b2)], ta1,ta2,tb1,tb2)
V1=Vx/m.cos(a1);W1=Vx/m.cos(b1);W2=Vx/m.cos(b2);V2=Vx/m.cos(a2)
print("V1,W1,W2,V2",V1,W1,W2,V2,"deH",W2/W1)
dh=psi*U*U;dT=dh/cp;print("dh",dh,"dT",dT)
T01=288.15;p01=101325
for eta in (.9,):
    print("PR",(1+eta*dT/T01)**3.5)
T1=T01-V1**2/2/cp;p1=p01*(T1/T01)**3.5;rho=p1/R/T1
A=m.pi*(.36**2-.24**2);md=rho*Vx*A
print("T1",T1,"p1",p1,"rho",rho,"A",A,"mdot",md,"P MW",md*dh/1e6,"Mrel",W1/m.sqrt(g*R*T1),"rpm",U/.3*60/2/m.pi)
sig=1.2
DF=1-W2/W1+(psi*U)/(2*sig*W1);print("DF",DF)
def thc(DF):return .0035*(1+3.5*DF+37*DF**4)
om=2*thc(DF)*sig/m.cos(b2)*(m.cos(b1)/m.cos(b2))**2
print("theta/c",thc(DF),"omega",om,"loss",om*.5*W1**2,"eta prof",1-2*om*.5*W1**2/dh,"eta x2.2",1-2.2*2*om*.5*W1**2/dh)
# off design hero: psi=1-phi(tan a1+tan b2)
k=ta1+tb2;print("k",k)
for ph in (.35,.40,.45,.5,.55,.6,.7,.8,1/k):
    ps=1-ph*k; b1o=m.atan(1/ph-ta1); inc=d(b1o)-d(b1)
    W1o=ph*U/m.cos(b1o);W2o=ph*U/m.cos(b2);DFo=1-W2o/W1o+ps*U/(2*sig*W1o)
    print("phi %.3f psi %.3f inc %.1f deH %.3f DF %.3f PR %.3f"%(ph,ps,inc,W2o/W1o,DFo,(1+.9*ps*U*U/cp/T01)**3.5))
# free vortex hub/tip
for r in (.24,.30,.36):
    Ur=U*r/.3; t1=ta1*.3/r; t2=ta2*.3/r
    B1=m.atan(Ur/Vx-t1);B2=m.atan(Ur/Vx-t2)
    Rr=1-(1-Rn)*(.3/r)**2
    print("r",r,"U",Ur,"a1",d(m.atan(t1)),"a2",d(m.atan(t2)),"b1",d(B1),"b2",d(B2),"camber",d(B1-B2),"R",Rr,"stagger",d((B1+B2)/2))
print("== fans")
for nm,D,N in (("CFM56-7B",1.55,5175),("LEAP-1A",1.98,3856),("GE90-115B",3.25,2355)):
    print(nm,m.pi*D*N/60)
Ut=m.pi*1.55*5175/60;Vx=170
for fr in (.3,.65,1):
    Ur=Ut*fr;T=288.15-Vx**2/2/cp;a=m.sqrt(g*R*T);W=m.hypot(Ur,Vx)
    print(fr,"U",Ur,"beta1",d(m.atan(Ur/Vx)),"W",W,"Mrel",W/a)
dT=288.15*(1.65**(.4/1.4)-1)/.9;print("fan dT",dT,"dh",dT*cp,"dVt tip",dT*cp/Ut,"hub",dT*cp/(Ut*.3),"mid",dT*cp/(Ut*.65))
print("== soderberg turbine")
def turb(phi,psi,Rn):
    v2=1-Rn+psi/2; v3=1-Rn-psi/2; w2=v2-1; w3=v3-1
    a2=m.atan(v2/phi);a3=m.atan(v3/phi);b2=m.atan(w2/phi);b3=m.atan(w3/phi)
    eN=abs(d(a2-a3)); eR=abs(d(b2-b3))
    zN=.04+.06*(eN/100)**2; zR=.04+.06*(eR/100)**2
    c2=phi**2+v2**2; w3s=phi**2+w3**2
    eta=1/(1+(zR*w3s+zN*c2)/(2*psi))
    return d(a2),d(a3),d(b2),d(b3),eN,eR,eta
for p in ((.6,1.0,.5),(.6,1.5,.5),(.8,2.0,.5),(.5,1.73,.45),(1.2,2.5,.5),(.4,.8,.5),(.6,2.0,.5),(.6,1.73,.5)):
    print(p,[round(x,3) for x in turb(*p)])
# zweifel for (.6,1.73,.5) rotor
a2,a3,b2,b3,eN,eR,eta=turb(.6,1.73,.5)
for Z in (.8,1.0):
    s_b=Z/(2*m.cos(m.radians(b3))**2*(m.tan(m.radians(abs(b2)))+m.tan(m.radians(abs(b3)))))
    print("Z",Z,"s/b",s_b)
print("== misc")
def shock(M):
    p=1+2*g/(g+1)*(M*M-1); r=((g+1)*M*M)/((g-1)*M*M+2)
    p0=(r**(g/(g-1)))*(1/p)**(1/(g-1)) ; return p,p0
for M in (1.1,1.2,1.3,1.4,1.5,1.6,2.0):print(M,shock(M), "isen-equivalent eta", ((shock(M)[0])**(0.2857)-1)/((shock(M)[0]/ (((g+1)*M*M)/((g-1)*M*M+2)))-1))
for gg in (1.4,1.33):print(gg,m.sqrt(gg/R)*(2/(gg+1))**((gg+1)/(2*(gg-1))))
# centrifugal
for U2,sig,phi2,bs,eta in ((500,.9,.3,0,.8),(500,.886,.3,30,.8),(450,.886,.3,30,.8),(550,.886,.3,30,.8)):
    psi=sig-phi2*m.tan(m.radians(bs));dT=psi*U2*U2/cp;print(U2,bs,psi,dT,(1+eta*dT/288.15)**3.5)
for Z,bs in ((20,0),(20,30),(24,40),(12,0)):print("wiesner",Z,bs,1-m.sqrt(m.cos(m.radians(bs)))/Z**.7)
# yplus
Re=300*.05/1.5e-5;Cf=.026/Re**(1/7);ut=300*m.sqrt(Cf/2);print("Re",Re,"Cf",Cf,"utau",ut,"y1",1.5e-5/ut)
# HPT
dTc=380*(11**.2857-1)/.87;print("HPC dT",dTc,"w",dTc*cp, "psi at U=500",dTc*cp/500**2,"U",14460*2*m.pi/60*.33)
# B
for Uu in (100,300):print("B",Uu/(2*340)*m.sqrt(1/(0.1*1)),"wH",340*m.sqrt(.1/(1*1)))
