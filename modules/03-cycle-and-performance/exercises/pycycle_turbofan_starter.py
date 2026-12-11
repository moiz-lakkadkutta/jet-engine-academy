# %% [markdown]
# # Exercise 2 starter: rebuild your turbofan in pyCycle (design point only)
#
# Worksheet: 02_pycycle_rebuild.md. Concept c12.
# Install:  pip install openmdao om-pycycle   (check the pyCycle README for the current line;
#           pyCycle 4.4.0 needs numpy<2.3)
# Fill in the TODOs. The element list is complete and in flow order; the connections are yours.
# Solution: solutions/pycycle_turbofan_solution.py (try for 20 minutes first).

# %%
import openmdao.api as om
import pycycle.api as pyc

GA = 1.4


def eta_isentropic(PR, ep, g=GA):
    """Isentropic efficiency of a compressor with polytropic efficiency ep. pyCycle wants isentropic."""
    a = (g - 1) / g
    return (PR ** a - 1) / (PR ** (a / ep) - 1)


class Turbofan(pyc.Cycle):
    def setup(self):
        self.options["thermo_method"] = "TABULAR"
        self.options["thermo_data"] = pyc.AIR_JETA_TAB_SPEC
        FUEL = "FAR"

        # Elements, in flow order (exercise 1 function in brackets)
        self.add_subsystem("fc", pyc.FlightConditions())                      # isa() + flight speed
        self.add_subsystem("inlet", pyc.Inlet())                              # ram, pi_i
        self.add_subsystem("fan", pyc.Compressor(map_data=pyc.FanMap, bleed_names=[], map_extrap=True), promotes_inputs=[("Nmech", "LP_Nmech")])
        self.add_subsystem("splitter", pyc.Splitter())                        # BPR
        self.add_subsystem("lpc", pyc.Compressor(map_data=pyc.LPCMap, bleed_names=[], map_extrap=True), promotes_inputs=[("Nmech", "LP_Nmech")])
        self.add_subsystem("hpc", pyc.Compressor(map_data=pyc.HPCMap, bleed_names=[], map_extrap=True), promotes_inputs=[("Nmech", "HP_Nmech")])
        self.add_subsystem("burner", pyc.Combustor(fuel_type=FUEL))           # burner()
        self.add_subsystem("hpt", pyc.Turbine(map_data=pyc.HPTMap, bleed_names=[], map_extrap=True), promotes_inputs=[("Nmech", "HP_Nmech")])
        self.add_subsystem("lpt", pyc.Turbine(map_data=pyc.LPTMap, bleed_names=[], map_extrap=True), promotes_inputs=[("Nmech", "LP_Nmech")])
        self.add_subsystem("jetpipe", pyc.Duct())                             # pi_jp
        self.add_subsystem("core_nozz", pyc.Nozzle(nozzType="CV", lossCoef="Cv"))
        self.add_subsystem("byp_duct", pyc.Duct())                            # pi_byp
        self.add_subsystem("byp_nozz", pyc.Nozzle(nozzType="CV", lossCoef="Cv"))
        self.add_subsystem("lp_shaft", pyc.Shaft(num_ports=3), promotes_inputs=[("Nmech", "LP_Nmech")])
        self.add_subsystem("hp_shaft", pyc.Shaft(num_ports=2), promotes_inputs=[("Nmech", "HP_Nmech")])
        self.add_subsystem("perf", pyc.Performance(num_nozzles=2, num_burners=1))

        # TODO 1: flow connections, e.g. self.pyc_connect_flow("fc.Fl_O", "inlet.Fl_I"), down both streams.
        # TODO 2: both nozzles exhaust to the free-stream static pressure "fc.Fl_O:stat:P" -> "...Ps_exhaust".
        # TODO 3: Performance inputs: Pt2, Pt3, Wfuel_0, ram_drag, Fg_0, Fg_1.
        # TODO 4: torques: fan, lpc, lpt -> lp_shaft.trq_0..2; hpc, hpt -> hp_shaft.trq_0..1.
        # TODO 5: an om.BalanceComp with three balances:
        #         FAR so that burner.Fl_O:tot:T equals T4;
        #         hpt.PR so that hp_shaft.pwr_net = 0 (that is turbine_from_work);
        #         lpt.PR so that lp_shaft.pwr_net = 0.
        # TODO 6: a Newton solver with solve_subsystems=True and a DirectSolver for the linear system.
        super().setup()


if __name__ == "__main__":
    # TODO 7: build the Problem, set the CFM56-7B-like inputs (exercise 1, case A: M 0.8, 10,668 m, W 150 kg/s,
    #         FPR 1.65, LPR 2.3 so the LPC ratio is 2.3/1.65, OPR 30, T4 1430 K, the same losses),
    #         run_model(), and print F, fuel flow and TSFC next to your design_point() numbers.
    pass
