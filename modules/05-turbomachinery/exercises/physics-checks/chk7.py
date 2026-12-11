import math as m, importlib.util
spec=importlib.util.spec_from_file_location("ml","/tmp/turbo/meanline_solution.py");ml=importlib.util.module_from_spec(spec);spec.loader.exec_module(ml)
g=1.333;R=287
def F(M):return m.sqrt(g/R)*M*(1+(g-1)/2*M*M)**(-(g+1)/(2*(g-1)))
for pr in (1.1,1.2,1.5,1.85,2.5):
    M=min(1,m.sqrt(2/(g-1)*(pr**((g-1)/g)-1)));print("PRn",pr,"M",round(M,3),"F",round(F(M),5),"mdot",round(F(M)*0.0205*2.8e6/40,2))
print("crit",((g+1)/2)**(g/(g-1)))
def p0r(M,g=1.4):
    return (((g+1)*M*M)/((g-1)*M*M+2))**(g/(g-1))*((g+1)/(2*g*M*M-(g-1)))**(1/(g-1))
print("shock 1.37",p0r(1.37),"1.2416",p0r(1.37*m.cos(m.radians(25))),1.37*m.cos(m.radians(25)))
# campbell
for s in (0.8,1.0,1.2):
    f0=560*s;n=m.sqrt(f0*f0/(9-0.3));print("3EO-1T stiff",s,n*60)
# turbo map
def PRs(mf):return 1+3.338*mf**1.18
def mch(n):return 1.08*n**1.4
def msu(n):return 0.62*n**2.2
def PR(mf,n):
    x=(mf-msu(n))/(mch(n)-msu(n));x=min(1,x)
    P=PRs(msu(n))
    return P if x<0 else 1+(P-1)*(1-0.28*x**3)
print("turbo design pt",PR(1.0,1.0),"surge pt n=1",msu(1),PRs(msu(1)),"choke PR",PR(mch(1),1))
for n in (0.5,0.6,0.7,0.8,0.9,1.0):print(" n",n,"msu",round(msu(n),3),"PRsn",round(PRs(msu(n)),3),"mch",round(mch(n),3),"PRchoke",round(PR(mch(n),n),3))
def speed_for(mf,pr):
    lo,hi=0.3,1.3
    for i in range(60):
        mid=(lo+hi)/2
        if PR(mf,mid)>pr:hi=mid
        else:lo=mid
    return lo
for rpm in (2000,2500,2600,2800,3000,4000,5000,6000):
    md=2.0*rpm*0.9*101325/(287*320)*0.002/120; mf=md/0.22
    sm=PRs(mf)/2.0-1
    n=speed_for(mf,2.0) if sm>0 else float('nan')
    print("rpm",rpm,"mdot %.4f mf %.3f PRsurge %.3f SM %.1f%% turbo n %.3f (%.0f rpm) choke flow at n %.3f"%(md,mf,PRs(mf),100*sm,n,n*150000,mch(n) if n==n else 0))
# rpm for SM 10%
lo,hi=2000,4000
for i in range(50):
    mid=(lo+hi)/2; mf=2.0*mid*0.9*101325/(287*320)*0.002/120/0.22
    if PRs(mf)/2.0-1>0.10:hi=mid
    else:lo=mid
print("rpm for 10% SM",lo)
# capstone model answer
CP=1005
def run(N,rpm,rm,Vx,psi,mdot=5.0):
    U=2*m.pi*rm*rpm/60
    ps=[psi]*N; rc=[1-psi/2]+([0.70] if N>1 else [])+[0.5]*(N-2)
    rows=ml.meanline(mdot,288.15,101325,rpm,rm,Vx,ps,rc,0.90)
    return U,rows
U,rows=run(8,32000,0.0848,150,0.34)
print("capstone U",U,"PR",rows[-1]['p0_out']/101325)
for r in rows:print(" ",r['stage'],"h %.1f mm"%(r['height']*1e3),"rt %.4f rh %.4f"%(r['r_tip'],r['r_hub']),"deHr %.3f deHs %.3f DFr %.3f DFs %.3f Mtip %.2f PR %.3f"%(r['deH_rotor'],r['deH_stator'],r['DF_rotor'],r['DF_stator'],r['M_tip_rel'],r['PR']))
# m9 step checks: psi where deH<0.72 at phi .563
for psi in (0.37,0.38,0.385,0.39):
    a1,a2,b1,b2=ml.stage(0.5627,psi,0.5);print(psi,m.cos(b1)/m.cos(b2))
U=266.6
rows=ml.meanline(20,288,1.01e5,15000,0.1697,150,[0.34]*10,[1-0.17,0.7]+[0.5]*8,0.90);print("10 st psi .34 PR",rows[-1]['p0_out']/1.01e5, "h last",rows[-1]['height'])
rows=ml.meanline(20,288,1.01e5,15000*1.158,0.1697,150,[0.332]*7,[1-0.166,0.7]+[0.5]*5,0.90);print("7 st rpm x1.158 PR",rows[-1]['p0_out']/1.01e5,"Mtip1",rows[0]['M_tip_rel'], "rtip", rows[0]['r_tip'])
# 10-stage reference preset
rows=ml.meanline(40,288.15,101325,9549.3,0.30,165,[0.32]*10,[0.5]*10,0.90);print("ref10 PR",rows[-1]['p0_out']/101325,[round(r['height']*1e3,1) for r in rows], rows[0]['M_tip_rel'], rows[-1]['DF_stator'])
