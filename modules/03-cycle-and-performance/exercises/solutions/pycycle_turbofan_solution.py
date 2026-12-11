# %% [markdown]
# # Exercise 2 solution: the CFM56-7B-like design point in pyCycle
#
# Tested by the module builder with om-pycycle 4.4.0, openmdao 3.45.2, numpy 2.2.6, Python 3.13, TABULAR thermo.
# With numpy 2.5 pyCycle 4.4.0 stops with "setting an array element with a sequence": install numpy<2.3.
# Other versions may rename options; check the pyCycle README if an import or option fails.
#
# Result the builder got (pyCycle vs exercise 1 with cool = 0): F 28.1 vs 27.4 kN (+2.4%), fuel flow -10%,
# TSFC 16.9 vs 19.3 mg/N s (-12%), T3 -15 K, T45 +25 K. Nearly all of the fuel gap is the burner: the
# two-gas model's CPG*T4 - CPA*T3 overstates the enthalpy rise, because cp is really a function of T.
#
# Run:  python pycycle_turbofan_solution.py
#
# The model mirrors exercise 1 element by element (the Rosetta table in c12):
#   isa + ram          -> FlightConditions + Inlet (ram_recovery = pi_i)
#   compressor()       -> Compressor (fan, LPC, HPC); polytropic -> isentropic efficiency converted below
#   split by BPR       -> Splitter
#   burner()           -> Combustor (FAR balanced to hit T4)
#   turbine_from_work  -> Turbine + Shaft, turbine PR balanced so each shaft's net power is zero
#   nozzle()           -> Nozzle, convergent ("CV"), exhausting to ambient static pressure
#   thrust, TSFC       -> Performance
# What is deliberately different: pyCycle uses real gas properties (CEA, Jet-A), and this rebuild has no
# turbine cooling air (exercise 1's case A uses cool = 0.07). Expect thrust and TSFC within a few percent.

# %%
import math
import sys
import os

import openmdao.api as om
import pycycle.api as pyc

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from turbofan_cycle_solution import design_point, CFM  # noqa: E402

GA = 1.4
THERMO = "TABULAR"   # or "CEA"


def eta_isentropic(PR, ep, g=GA):
    """Isentropic efficiency of a compressor with polytropic efficiency ep at pressure ratio PR."""
    a = (g - 1) / g
    return (PR ** a - 1) / (PR ** (a / ep) - 1)


def eta_isentropic_turbine(PR, ep, g=1.333):
    """Isentropic efficiency of a turbine with polytropic efficiency ep at expansion ratio PR (> 1)."""
    a = (g - 1) / g
    return (1 - PR ** (-a * ep)) / (1 - PR ** (-a))


class Turbofan(pyc.Cycle):
    def setup(self):
        # Tabulated air/Jet-A properties (pyCycle's TABULAR thermo). The CEA option is closer to "real gas" but
        # failed under numpy 2.x in the builder's environment; switch back with THERMO = "CEA" if yours works.
        if THERMO == "CEA":
            self.options["thermo_method"] = "CEA"
            self.options["thermo_data"] = pyc.species_data.janaf
            FUEL = "Jet-A(g)"
        else:
            self.options["thermo_method"] = "TABULAR"
            self.options["thermo_data"] = pyc.AIR_JETA_TAB_SPEC
            FUEL = "FAR"

        self.add_subsystem("fc", pyc.FlightConditions())
        self.add_subsystem("inlet", pyc.Inlet())
        self.add_subsystem("fan", pyc.Compressor(map_data=pyc.FanMap, bleed_names=[], map_extrap=True), promotes_inputs=[("Nmech", "LP_Nmech")])
        self.add_subsystem("splitter", pyc.Splitter())
        self.add_subsystem("lpc", pyc.Compressor(map_data=pyc.LPCMap, bleed_names=[], map_extrap=True), promotes_inputs=[("Nmech", "LP_Nmech")])
        self.add_subsystem("hpc", pyc.Compressor(map_data=pyc.HPCMap, bleed_names=[], map_extrap=True), promotes_inputs=[("Nmech", "HP_Nmech")])
        self.add_subsystem("burner", pyc.Combustor(fuel_type=FUEL))
        self.add_subsystem("hpt", pyc.Turbine(map_data=pyc.HPTMap, bleed_names=[], map_extrap=True), promotes_inputs=[("Nmech", "HP_Nmech")])
        self.add_subsystem("lpt", pyc.Turbine(map_data=pyc.LPTMap, bleed_names=[], map_extrap=True), promotes_inputs=[("Nmech", "LP_Nmech")])
        self.add_subsystem("jetpipe", pyc.Duct())
        self.add_subsystem("core_nozz", pyc.Nozzle(nozzType="CV", lossCoef="Cv"))
        self.add_subsystem("byp_duct", pyc.Duct())
        self.add_subsystem("byp_nozz", pyc.Nozzle(nozzType="CV", lossCoef="Cv"))
        self.add_subsystem("lp_shaft", pyc.Shaft(num_ports=3), promotes_inputs=[("Nmech", "LP_Nmech")])
        self.add_subsystem("hp_shaft", pyc.Shaft(num_ports=2), promotes_inputs=[("Nmech", "HP_Nmech")])
        self.add_subsystem("perf", pyc.Performance(num_nozzles=2, num_burners=1))

        self.pyc_connect_flow("fc.Fl_O", "inlet.Fl_I")
        self.pyc_connect_flow("inlet.Fl_O", "fan.Fl_I")
        self.pyc_connect_flow("fan.Fl_O", "splitter.Fl_I")
        self.pyc_connect_flow("splitter.Fl_O1", "lpc.Fl_I")
        self.pyc_connect_flow("lpc.Fl_O", "hpc.Fl_I")
        self.pyc_connect_flow("hpc.Fl_O", "burner.Fl_I")
        self.pyc_connect_flow("burner.Fl_O", "hpt.Fl_I")
        self.pyc_connect_flow("hpt.Fl_O", "lpt.Fl_I")
        self.pyc_connect_flow("lpt.Fl_O", "jetpipe.Fl_I")
        self.pyc_connect_flow("jetpipe.Fl_O", "core_nozz.Fl_I")
        self.pyc_connect_flow("splitter.Fl_O2", "byp_duct.Fl_I")
        self.pyc_connect_flow("byp_duct.Fl_O", "byp_nozz.Fl_I")

        self.connect("fc.Fl_O:stat:P", ["core_nozz.Ps_exhaust", "byp_nozz.Ps_exhaust"])
        self.connect("inlet.Fl_O:tot:P", "perf.Pt2")
        self.connect("hpc.Fl_O:tot:P", "perf.Pt3")
        self.connect("burner.Wfuel", "perf.Wfuel_0")
        self.connect("inlet.F_ram", "perf.ram_drag")
        self.connect("core_nozz.Fg", "perf.Fg_0")
        self.connect("byp_nozz.Fg", "perf.Fg_1")
        self.connect("fan.trq", "lp_shaft.trq_0")
        self.connect("lpc.trq", "lp_shaft.trq_1")
        self.connect("lpt.trq", "lp_shaft.trq_2")
        self.connect("hpc.trq", "hp_shaft.trq_0")
        self.connect("hpt.trq", "hp_shaft.trq_1")

        bal = self.add_subsystem("balance", om.BalanceComp())
        bal.add_balance("FAR", eq_units="degK", lower=1e-4, val=0.02)
        self.connect("balance.FAR", "burner.Fl_I:FAR")
        self.connect("burner.Fl_O:tot:T", "balance.lhs:FAR")
        bal.add_balance("hpt_PR", val=4.0, lower=1.001, upper=12, eq_units="hp", rhs_val=0.0)
        self.connect("balance.hpt_PR", "hpt.PR")
        self.connect("hp_shaft.pwr_net", "balance.lhs:hpt_PR")
        bal.add_balance("lpt_PR", val=4.0, lower=1.001, upper=12, eq_units="hp", rhs_val=0.0)
        self.connect("balance.lpt_PR", "lpt.PR")
        self.connect("lp_shaft.pwr_net", "balance.lhs:lpt_PR")

        newton = self.nonlinear_solver = om.NewtonSolver()
        newton.options["atol"] = 1e-8
        newton.options["rtol"] = 1e-10
        newton.options["iprint"] = -1
        newton.options["maxiter"] = 50
        newton.options["solve_subsystems"] = True
        newton.options["max_sub_solves"] = 100
        newton.linesearch = om.ArmijoGoldsteinLS()
        newton.linesearch.options["maxiter"] = 3
        newton.linesearch.options["iprint"] = -1
        self.linear_solver = om.DirectSolver()
        super().setup()


def build(inp, T4=None):
    c = dict(pi_i=0.99, pi_b=0.955, eta_m=0.99, pi_byp=0.985, pi_jp=0.99)
    c.update(inp)
    FPR, LPR, OPR = c["FPR"], c["LPR"], c["OPR"]
    p = om.Problem()
    p.model = Turbofan()
    p.setup(check=False)
    p.set_val("fc.alt", c["h"], units="m")
    p.set_val("fc.MN", c["M"])
    p.set_val("fc.dTs", 0.0, units="degR")
    p.set_val("fc.W", c["W"], units="kg/s")
    p.set_val("inlet.ram_recovery", c["pi_i"])
    p.set_val("inlet.MN", 0.6)
    p.set_val("fan.PR", FPR)
    p.set_val("fan.eff", eta_isentropic(FPR, c["ep_f"]))
    p.set_val("fan.MN", 0.45)
    p.set_val("splitter.BPR", c["BPR"])
    p.set_val("splitter.MN1", 0.4)
    p.set_val("splitter.MN2", 0.45)
    p.set_val("lpc.PR", LPR / FPR)
    p.set_val("lpc.eff", eta_isentropic(LPR / FPR, c["ep_b"]))
    p.set_val("lpc.MN", 0.4)
    p.set_val("hpc.PR", OPR / LPR)
    p.set_val("hpc.eff", eta_isentropic(OPR / LPR, c["ep_c"]))
    p.set_val("hpc.MN", 0.3)
    p.set_val("burner.dPqP", 1 - c["pi_b"])
    p.set_val("burner.MN", 0.1)
    p.set_val("balance.rhs:FAR", T4 or c["T4"], units="degK")
    p.set_val("hpt.eff", eta_isentropic_turbine(3.8, c["ep_ht"]))
    p.set_val("hpt.MN", 0.3)
    p.set_val("lpt.eff", eta_isentropic_turbine(3.8, c["ep_lt"]))
    p.set_val("lpt.MN", 0.3)
    p.set_val("jetpipe.dPqP", 1 - c["pi_jp"])
    p.set_val("jetpipe.MN", 0.35)
    p.set_val("byp_duct.dPqP", 1 - c["pi_byp"])
    p.set_val("byp_duct.MN", 0.45)
    p.set_val("core_nozz.Cv", 1.0)
    p.set_val("byp_nozz.Cv", 1.0)
    p.set_val("LP_Nmech", 4800.0, units="rpm")
    p.set_val("HP_Nmech", 14000.0, units="rpm")
    p.set_val("lp_shaft.fracLoss", 1 - c["eta_m"])
    p.set_val("hp_shaft.fracLoss", 1 - c["eta_m"])
    p.set_val("balance.FAR", 0.022)
    p.set_val("balance.hpt_PR", 3.8)
    p.set_val("balance.lpt_PR", 3.6)
    return p


def g(p, name, units=None):
    return float(p.get_val(name, units=units)[0]) if units else float(p.get_val(name)[0])


if __name__ == "__main__":
    inp = dict(CFM)
    p = build(inp)
    # the turbine isentropic efficiencies depend on their own pressure ratios: iterate twice
    for _ in range(3):
        p.run_model()
        p.set_val("hpt.eff", eta_isentropic_turbine(g(p, "balance.hpt_PR"), inp["ep_ht"]))
        p.set_val("lpt.eff", eta_isentropic_turbine(g(p, "balance.lpt_PR"), inp["ep_lt"]))
    p.run_model()

    mine_cool = design_point(inp)
    mine = design_point(dict(inp, cool=0.0))
    py = dict(
        T13=g(p, "fan.Fl_O:tot:T", "degK"), T3=g(p, "hpc.Fl_O:tot:T", "degK"),
        T45=g(p, "hpt.Fl_O:tot:T", "degK"), T5=g(p, "lpt.Fl_O:tot:T", "degK"),
        p3=g(p, "hpc.Fl_O:tot:P", "Pa"), p5=g(p, "lpt.Fl_O:tot:P", "Pa"),
        f=g(p, "balance.FAR"),
        F=g(p, "perf.Fn", "N"), Wf=g(p, "burner.Wfuel", "kg/s"),
        V9=g(p, "core_nozz.Fl_O:stat:V", "m/s"), V19=g(p, "byp_nozz.Fl_O:stat:V", "m/s"),
    )
    py["tsfc"] = py["Wf"] / py["F"] * 1e6

    rows = [("T13 (K)", "T13", 1), ("T3 (K)", "T3", 1), ("T45 (K)", "T45", 1), ("T5 (K)", "T5", 1),
            ("p3 (kPa)", "p3", 1e-3), ("p5 (kPa)", "p5", 1e-3), ("f", "f", 1), ("V19 (m/s)", "V19", 1), ("V9 (m/s)", "V9", 1),
            ("F (kN)", "F", 1e-3), ("Wf (kg/s)", "Wf", 1), ("TSFC (mg/N s)", "tsfc", 1)]
    print("\nCFM56-7B-like design point, M 0.8 at 10,668 m, W 150 kg/s")
    print(f"{'quantity':16}{'pyCycle':>11}{'yours, cool 0':>15}{'diff':>8}{'yours, cool .07':>17}")
    for lab, k, s in rows:
        a, b, b2 = py[k] * s, mine[k] * s, mine_cool[k] * s
        print(f"{lab:16}{a:11.4g}{b:15.4g}{(a - b) / b * 100:7.1f}%{b2:17.4g}")
    print(f"\nTurbine pressure ratios found by the balances: HPT {g(p, 'balance.hpt_PR'):.3f}, LPT {g(p, 'balance.lpt_PR'):.3f}")
    print("Most of the fuel gap is the burner energy balance: with constant cp the two-gas model's CPG*T4 - CPA*T3")
    print("overstates the enthalpy rise. Your task in 02_pycycle_rebuild.md: give exercise 1 a cp(T) model and close the gap.")
