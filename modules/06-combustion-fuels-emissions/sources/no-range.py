import numpy as np, cea, math
from itertools import product
def run(phi,T=900.,p=40.,fuel="Jet-A(L)",frozenNO=False,Tf=298.15):
    names=["Air",fuel]; omit=["H2O(L)","H2O(s)"]
    if frozenNO: omit+=["NO","NO2","N2O","HNO","HNO2","HNO3","N","NO3","N2O3","N2O4","N2O5","NH","NH2","NH3","NH2OH","HCN","HNCO","CN","NCO"]
    r=cea.Mixture(names); pr=cea.Mixture(names,products_from_reactants=True,omit=omit)
    s=cea.EqSolver(pr,reactants=r,trace=1e-15); sol=cea.EqSolution(s)
    # C12H23: 17.75 O2 per mole; dry air 20.9476 % O2, 28.9651 g/mol
    Mf=12*12.0107+23*1.00794; far=Mf/(17.75/.209476*28.9651)
    f=phi*far; w=np.array([1/(1+f),f/(1+f)])
    s.solve(sol,cea.HP,r.calc_property(cea.ENTHALPY,w,np.array([T,Tf]))/cea.R,p,w)
    assert sol.converged
    x=sol.mole_fractions; return float(sol.T),float(np.ravel(x["O"])[0]),float(np.ravel(x["N2"])[0]),p*1e5/(8.314462618*float(sol.T))*1e-6,float(np.ravel(x["O2"])[0])
R={'Baulch 2005':(3.0e-10*6.02214e23,38400),'Monat 1979':(3.06e-10*6.02214e23,38370),'Thielen-Roth 1984':(3.0e-10*6.02214e23,38300),'1973 table, 38000':(7.6e13,38000)}
def rate(s,k): T,o,n,c,_=s; A,E=R[k]; return 2*A*math.exp(-E/T)*o*n*c*c      # mol/cm3/s
def show(lab,a,b,k='Baulch 2005'):
    q=rate(b,k)/rate(a,k); print(f"{lab:34s} T {a[0]:.0f} -> {b[0]:.0f} K  O {a[1]:.2e} -> {b[1]:.2e}  ratio per volume {q:.1f}  per mole of gas {q*a[3]/b[3]:.1f}"); return q
if __name__=='__main__':
    a,b=run(.6),run(.9)
    print('N2',a[2],b[2],'O2',a[4],b[4]); 
    for k in R: show(k,a,b,k); print('   rates',rate(a,k),rate(b,k))
    print('parts: k',math.exp(-38400*(1/b[0]-1/a[0])),'O',b[1]/a[1],'N2',b[2]/a[2],'density2',(b[3]/a[3])**2)
    show('no NO formed yet',run(.6,frozenNO=True),run(.9,frozenNO=True))
    for T in(850,950): show(f'air {T} K',run(.6,T),run(.9,T))
    for p in(30,50): show(f'{p} bar',run(.6,p=p),run(.9,p=p))
    show('fuel as gas Jet-A(g)',run(.6,fuel="Jet-A(g)"),run(.9,fuel="Jet-A(g)"))
    # Kp check of O by hand: 1/2 O2 = O, NIST-JANAF log Kf(O) 2200 K -2.571 ... from CEA itself: xO*sqrt(p/xO2)
    for s in(a,b): print('log10 Kp(1/2 O2=O)',math.log10(s[1]*math.sqrt(40)/math.sqrt(s[4])),'at',s[0])
    # all temperatures off by the same or opposite amounts
    for d1,d2 in((20,-20),(-20,20),(20,20),(-20,-20)):
        q=rate(b,'Baulch 2005')/rate(a,'Baulch 2005'); Eo=30800; f=math.exp(-(38400+Eo)*(1/(b[0]+d2)-1/b[0]))/math.exp(-(38400+Eo)*(1/(a[0]+d1)-1/a[0])); print('T off',d1,d2,'ratio',round(q*f,1))
