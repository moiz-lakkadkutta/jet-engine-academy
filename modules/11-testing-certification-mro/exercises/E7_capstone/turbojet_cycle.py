"""
turbojet_cycle.py: the page's micro-turbojet model (MODELS.o14.cycle), line for line.

A real, simple single-spool turbojet cycle. You give it what you can MEASURE on a rig
(compressor pressure ratio and exhaust temperature) plus three knobs you CAN'T measure
(compressor efficiency, turbine efficiency, turbine throat size K), and it predicts
T3, thrust and fuel flow. Calibrating = turning the knobs until predictions match the log.

    from turbojet_cycle import cycle, K0
    cycle(2.9, 973.15, 0.74, 0.76, K0)   # top-speed point -> F about 103 N, fuel about 5.07 g/s

Run it on its own to check it against the page's reference numbers:
    python turbojet_cycle.py
"""
import math

# Constants (sea-level standard day inlet)
CP_AIR, CP_GAS = 1005.0, 1148.0       # J/(kg K)
LHV = 43.1e6                          # J/kg, kerosene heating value
ETA_BURNER, BURNER_LOSS = 0.90, 0.05  # burner efficiency; 5% pressure loss
ETA_MECH, CV_NOZZLE = 0.98, 0.97      # shaft mechanical efficiency; nozzle velocity coefficient
T2, P_AMB = 288.15, 101325.0          # K, Pa
K0 = 2.7254e-5                        # nominal turbine throat "flow function" (kg/s * sqrt(K) / Pa)


def cycle(pi, T5, eta_c, eta_t, K=K0):
    """pi: compressor pressure ratio; T5: exhaust gas temperature (K); returns a dict (temperatures in K)."""
    T3 = T2 * (1 + (pi ** 0.2857 - 1) / eta_c)              # squeezing heats; inefficiency heats more
    f = 0.02
    for _ in range(20):                                     # T4 and f depend on each other: iterate
        T4 = T5 + CP_AIR * (T3 - T2) / (CP_GAS * ETA_MECH * (1 + f))   # turbine work = compressor work
        f = (CP_GAS * T4 - CP_AIR * T3) / (ETA_BURNER * LHV - CP_GAS * T4)  # burner energy balance
    P4 = P_AMB * pi * (1 - BURNER_LOSS)
    T5s = T4 - (T4 - T5) / eta_t                            # where an ideal turbine would have ended
    P5 = P4 * (T5s / T4) ** 4.003                           # pressure left for the nozzle
    npr = P5 / P_AMB
    e = min(npr, 1.852)                                     # the nozzle chokes at about 1.85
    Vj = CV_NOZZLE * math.sqrt(2 * CP_GAS * T5 * (1 - (1 / e) ** 0.2498)) if npr > 1 else 0.0
    mdot = K * P4 / math.sqrt(T4)                           # the turbine throat sets the airflow
    F = mdot * (1 + f) * Vj
    fuel = mdot * f
    return {"T3": T3, "T4": T4, "f": f, "npr": npr, "Vj": Vj, "mdot": mdot, "F": F, "fuel": fuel}


if __name__ == "__main__":
    o = cycle(2.9, 700 + 273.15, 0.74, 0.76, K0)
    print("Top-speed point, eta_c 0.74, eta_t 0.76, K0:")
    print(f"  T3 {o['T3'] - 273.15:.2f} C   T4 {o['T4'] - 273.15:.1f} C   f {o['f']:.5f}   P5/Pa {o['npr']:.3f}")
    print(f"  Vj {o['Vj']:.1f} m/s   air {o['mdot']:.4f} kg/s   thrust {o['F']:.2f} N   fuel {o['fuel'] * 1000:.3f} g/s")
    print(f"  fuel per thrust {o['fuel'] / o['F'] * 1e6:.2f} mg/(N s)   (the big engine 011 at take-off: about 10.8)")
    # The page's reference ('GOLD') values; if these fail, something was edited.
    assert abs(o["T3"] - 273.15 - 153.45) < 0.02 and abs(o["F"] - 103.07) < 0.02 and abs(o["fuel"] * 1000 - 5.070) < 0.002
    assert abs(cycle(2.9, 973.15, 0.80, 0.85)["F"] - 116.78) < 0.02
    assert abs(cycle(2.9, 973.15, 0.74, 0.76, 1.1 * K0)["F"] - 113.38) < 0.02
    assert abs(cycle(2.9, 973.15, 0.70, 0.70)["F"] - 89.36) < 0.02
    print("All reference values reproduced.")
