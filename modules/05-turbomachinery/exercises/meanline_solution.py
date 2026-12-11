"""Meanline design of an axial compressor at constant mean radius.
Perfect gas, constant axial velocity, polytropic efficiency per stage."""
import math

CP, GAMMA, RGAS = 1005.0, 1.4, 287.0


def stage(phi, psi, reaction):
    """Flow angles (radians) from the three design numbers.
    alpha = absolute, beta = relative, measured from the axial direction.
    1 = rotor inlet, 2 = rotor outlet."""
    tan_a1 = (1 - reaction - psi / 2) / phi
    tan_a2 = (1 - reaction + psi / 2) / phi
    tan_b1 = (reaction + psi / 2) / phi
    tan_b2 = (reaction - psi / 2) / phi
    return [math.atan(t) for t in (tan_a1, tan_a2, tan_b1, tan_b2)]


def meanline(mdot, T01, p01, rpm, r_mean, Vx, psi, reaction, eta_poly, solidity=1.2):
    """psi and reaction are lists with one entry per stage. Returns a list of dicts."""
    U = 2 * math.pi * r_mean * rpm / 60
    phi = Vx / U
    T0, p0, rows = T01, p01, []
    n = len(psi)
    for i in range(n):
        a1, a2, b1, b2 = stage(phi, psi[i], reaction[i])
        # the next row's inlet angle sets how much the stator must turn the flow
        a3 = stage(phi, psi[i + 1], reaction[i + 1])[0] if i + 1 < n else 0.0

        # Euler: work = U * change in swirl = psi * U^2
        dT0 = psi[i] * U**2 / CP
        T02 = T0 + dT0
        pr = (T02 / T0) ** (eta_poly * GAMMA / (GAMMA - 1))

        # annulus at rotor inlet: static state, then continuity
        V1 = Vx / math.cos(a1)
        T1 = T0 - V1**2 / (2 * CP)
        p1 = p0 * (T1 / T0) ** (GAMMA / (GAMMA - 1))
        rho1 = p1 / (RGAS * T1)
        area = mdot / (rho1 * Vx)
        height = area / (2 * math.pi * r_mean)
        r_hub, r_tip = r_mean - height / 2, r_mean + height / 2

        # loading checks
        dehaller_rotor = math.cos(b1) / math.cos(b2)          # W2/W1
        dehaller_stator = math.cos(a2) / math.cos(a3)         # V3/V2
        df_rotor = 1 - dehaller_rotor + math.cos(b1) * (math.tan(b1) - math.tan(b2)) / (2 * solidity)
        df_stator = 1 - dehaller_stator + math.cos(a2) * (math.tan(a2) - math.tan(a3)) / (2 * solidity)

        # tip relative Mach number, free-vortex swirl (r * Vtheta = constant)
        U_tip = U * r_tip / r_mean
        Vt1_tip = Vx * math.tan(a1) * r_mean / r_tip
        T1_tip = T0 - (Vx**2 + Vt1_tip**2) / (2 * CP)
        mach_tip = math.hypot(Vx, U_tip - Vt1_tip) / math.sqrt(GAMMA * RGAS * T1_tip)

        rows.append(dict(stage=i + 1, U=U, phi=phi, psi=psi[i], R=reaction[i],
                         a1=math.degrees(a1), a2=math.degrees(a2), b1=math.degrees(b1), b2=math.degrees(b2),
                         dT0=dT0, T0_out=T02, PR=pr, p0_out=p0 * pr, area=area, height=height,
                         r_hub=r_hub, r_tip=r_tip, deH_rotor=dehaller_rotor, deH_stator=dehaller_stator,
                         DF_rotor=df_rotor, DF_stator=df_stator, M_tip_rel=mach_tip))
        T0, p0 = T02, p0 * pr
    return rows


if __name__ == "__main__":
    # Check case: the 7-stage design example in Saravanamuttoo et al., Gas Turbine Theory, ch. 5
    N = 7
    U = 2 * math.pi * 0.1697 * 250
    psi = [CP * (164.5 / N) / U**2] * N                 # equal work per stage
    reaction = [1 - psi[0] / 2, 0.70, 0.5, 0.5, 0.5, 0.5, 0.5]   # stage 1 has no inlet swirl
    rows = meanline(mdot=20.0, T01=288.0, p01=1.01e5, rpm=250 * 60, r_mean=0.1697, Vx=150.0,
                    psi=psi, reaction=reaction, eta_poly=0.90)
    print(" st   a1    a2    b1    b2   dT0   T0out   PR   p0out  height  r_hub  r_tip  deHr  deHs  DFr   DFs  Mtip")
    for r in rows:
        print(f"{r['stage']:3d} {r['a1']:5.1f} {r['a2']:5.1f} {r['b1']:5.1f} {r['b2']:5.1f} {r['dT0']:5.1f} "
              f"{r['T0_out']:6.1f} {r['PR']:5.3f} {r['p0_out']/1e5:6.3f} {r['height']*1000:6.1f} "
              f"{r['r_hub']:6.4f} {r['r_tip']:6.4f} {r['deH_rotor']:5.3f} {r['deH_stator']:5.3f} "
              f"{r['DF_rotor']:5.3f} {r['DF_stator']:5.3f} {r['M_tip_rel']:5.2f}")
    print(f"U = {rows[0]['U']:.1f} m/s, phi = {rows[0]['phi']:.3f}, psi = {psi[0]:.3f}")
    print(f"Overall pressure ratio = {rows[-1]['p0_out']/1.01e5:.2f}, total temperature rise = {rows[-1]['T0_out']-288:.1f} K")
