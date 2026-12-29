"""Instant feedback for the Foundations notebooks.

    from jetlab.checks import check
    check("F01.1", answer)

prints "Right." or a specific hint. The slips it recognises are the same
ones the web page catches: the classic wrong turns, named kindly.
"""
import math

# task id: (answer, relative tolerance, unit, [(slip value, rel tol, message), ...], hint)
ANSWERS = {
    # F01 units and ISA
    "F01.1": (383.90, 0.005, "m/s", [(767.8, 0.01, "That is the speed at twice the radius. v = omega r uses the radius, 1.41 m."),
                                     (61.1, 0.02, "That is turns per second times radius. One turn is 2 pi radians, so multiply by 2 pi.")],
              "Turn rpm into rad/s (times 2 pi, divided by 60), then multiply by the radius."),
    "F01.2": (444.82, 0.003, "kN", [(45.36, 0.01, "That converts pounds of mass to tonnes. A pound-force is the weight of a pound: 4.448 N."),
                                    (444822.0, 0.003, "Right number, wrong unit: that is newtons. The task asks for kN.")],
              "One lbf is 4.448 N; divide by 1,000 for kN."),
    "F01.3": (1.1340, 0.003, "kg/s", [(4082.3, 0.01, "That is kilograms per hour. Divide by 3,600 seconds."),
                                      (2.5, 0.01, "That is pounds per second. Multiply by 0.4536 kg per lb.")],
              "lb/h times 0.4536 gives kg/h; divide by 3,600."),
    "F01.4": (218.81, 0.001, "K", [(-54.34, 0.01, "That is in degrees Celsius. ISA works in kelvin: add 273.15.")],
              "T = 288.15 - 0.0065 h up to 11,000 m."),
    "F01.5": (1.2946, 0.005, "", [(1.1281, 0.005, "That uses sea-level sound speed. At 10,668 m the air is colder, so sound is slower: 296.5 m/s.")],
              "Divide the tip speed by a = sqrt(1.4 x 287.05 x T) at that altitude."),
    "F01.6": (2983.7, 0.003, "rpm", [(2265.7, 0.01, "You multiplied by sqrt(theta). Corrected speed divides: N / sqrt(theta).")],
              "theta = T / 288.15; corrected speed is N / sqrt(theta)."),
    # F02 calculus
    "F02.1": (17854.68, 0.002, "kg", [(17854.68 / 3600, 0.01, "That looks like the answer in hours units. Keep time in seconds: flow in kg/s times seconds gives kg.")],
              "Add the area of each phase: take-off rectangle, climb trapezium, cruise and descent rectangles."),
    "F02.2": (1.7313, 0.01, "%", [(0.017313, 0.02, "That is a fraction. The task asks for a percentage: times 100.")],
              "Take-off fuel is 2.576 kg/s for 120 s. Divide by the total."),
    "F02.3": (370.68, 0.01, "kg", [(-370.68, 0.01, "Right size, wrong sign: the left-rectangle rule over-counts here, so the error is positive.")],
              "Sum flow(t) x 300 s at t = 0, 300, 600, ... and subtract the exact 17,854.68 kg."),
    "F02.4": (243.8, 0.005, "kN", [(318.0, 0.01, "That ignores the air's speed coming in. Thrust is mass flow times the change in speed: 300 - 70."),
                                   (243800.0, 0.005, "Right number in newtons. The task asks for kN.")],
              "F = m_dot (V_out - V_in)."),
    # F03 vectors
    "F03.1": (419.86, 0.003, "m/s", [(553.9, 0.01, "You added the two speeds. They are at right angles: use Pythagoras.")],
              "W = sqrt(U^2 + c_a^2) with U = 383.9 m/s and c_a = 170 m/s."),
    "F03.2": (66.12, 0.003, "deg", [(23.88, 0.01, "That is the angle from the blade's direction of travel. Measure from the axis: atan(U / c_a).")],
              "beta = atan(U / c_a), in degrees."),
    "F03.3": (32.00, 0.01, "deg", [],
              "Work out beta at the hub (r = 0.423 m) the same way and subtract it from the tip value."),
    "F03.4": (45.50, 0.005, "MW", [(42.92, 0.01, "That is the work per kilogram in kJ/kg. Multiply by the 1,060 kg/s of air."),],
              "Work per kg is U x delta c_theta; power is that times the mass flow."),
    "F03.5": (3.0, 0.001, "", [(1.0, 0.001, "That is the smaller eigenvalue. The task asks for the larger.")],
              "np.linalg.eigvalsh(K) returns the eigenvalues in ascending order."),
    # F04 ODEs
    "F04.1": (4.639, 0.004, "s", [(3.520, 0.01, "That is the time to 95% fan speed. Thrust goes as speed to the power 2.4, so 95% thrust needs 97.9% speed.")],
              "95% thrust needs N = 100 x 0.95^(1/2.4); solve 100 - (100 - 25) e^(-t/tau) = N."),
    "F04.2": (58.5, 0.005, "%", [(80.0, 0.01, "Thrust is not proportional to fan speed here; it goes as speed to the power 2.4: 0.8^2.4.")],
              "0.8 to the power 2.4, as a percentage."),
    "F04.3": (2.6, 0.02, "s", [(1.3, 0.02, "Below tau Euler is smooth; it still converges (with a wobble) up to 2 tau.")],
              "Euler multiplies the gap by (1 - dt/tau) each step. It blows up when that factor's size exceeds 1."),
    "F04.4": (56.73, 0.002, "degC", [(56.07, 0.002, "That is the milk-later cup. Which was hotter?")],
              "Mix first, then cool for 10 minutes with tau = 20 min towards 20 degC."),
    # F05 vibration
    "F05.1": (25.0, 0.01, "", [(250.0, 0.01, "That is for zeta = 0.002. This task uses zeta = 0.02.")],
              "At resonance the magnification is 1 / (2 zeta)."),
    "F05.2": (80.10, 0.003, "Hz", [(60.0, 0.01, "That is the frequency at rest. Spinning stiffens the blade: f^2 = f0^2 + S (N/60)^2.")],
              "f = sqrt(f0^2 + S (N/60)^2) with N in rpm."),
    "F05.3": (2276.8, 0.003, "rpm", [(37.95, 0.01, "That is in turns per second. Multiply by 60 for rpm.")],
              "Solve f(N) = 2 N / 60 for N."),
    "F05.4": (13.05, 0.01, "Hz", [],
              "f = 0.162 (t / L^2) sqrt(E / rho) with t = 1 mm, L = 0.25 m, steel."),
    # F06 probability
    "F06.1": (9446.2, 0.003, "flights", [(20000.0, 0.01, "That is eta, the age by which 63% have failed. B10 is the 10% age.")],
              "B10 = eta (-ln 0.9)^(1/beta)."),
    "F06.2": (2000.3, 0.003, "flights", [],
              "Same formula with p = 0.001."),
    "F06.3": (3.08, 0.03, "", [],
              "Maximise the censored Weibull log-likelihood: failures contribute the density, survivors the survival function."),
    "F06.4": (9.02, 0.01, "%", [(99.0, 0.01, "That is the alarm's accuracy, not the chance the blade is cracked. Use Bayes with the 1-in-1,000 prior.")],
              "P(crack | alarm) = 0.99 x 0.001 / (0.99 x 0.001 + 0.01 x 0.999)."),
    "F06.5": (10673, 0.05, "flights", [],
              "Fit a straight line to the flights after the wash and find where it crosses zero."),
    # F07 Newton
    "F07.1": (0.3059038, 1e-6, "", [(2.1971981, 1e-6, "That is the supersonic answer. Start Newton below Mach 1.")],
              "Newton on area_ratio(M) - 2 from M = 0.5."),
    "F07.2": (2.1971981, 1e-6, "", [(0.3059038, 1e-6, "That is the subsonic answer. Start Newton above Mach 1.")],
              "Newton on area_ratio(M) - 2 from M = 2."),
    "F07.3": (5, 0.0, "steps", [], "Count the Newton steps from M = 2.0 until the step is below 1e-10."),
    "F07.4": (-8, 0.0, "", [(-16, 0.0, "That is machine epsilon itself. The forward difference balances truncation (grows with h) against round-off (grows as eps / h): the best h is near sqrt(eps).")],
              "Read the bottom of the V on the log-log plot: the exponent of the best h."),
    # F08 optimisation
    "F08.1": (2.820, 0.002, "m", [], "Set the derivative -2(11.34)/D^3 + 1.0113 to zero."),
    "F08.2": (4.278, 0.002, "", [], "Put the best D back into f(D)."),
    "F08.3": (100.20, 0.0005, "", [(100.0, 0.0002, "That is the free optimum at D = 2.82 m. With D <= 2.6 m the best design sits on the wall.")],
              "Fix x = 0.7 (D = 2.6 m) and minimise over y alone."),
    "F08.4": (2, 0.0, "solves", [(51, 0.0, "That is finite differences: one base solve plus one per design variable. The adjoint needs only two.")],
              "One solve for u, one for the adjoint lambda, whatever the number of variables."),
    # F09 stress
    "F09.1": (220.90, 0.002, "MPa", [], "Largest eigenvalue of [[204.6, 60], [60, 0]]."),
    "F09.2": (118.60, 0.002, "MPa", [], "Radius of Mohr's circle: sqrt((sx - sy)^2 / 4 + tau^2)."),
    "F09.3": (15.20, 0.005, "deg", [(30.39, 0.01, "That is the angle on Mohr's circle, which is twice the real angle. Halve it.")],
              "theta_p = 0.5 atan2(2 tau, sx - sy)."),
    "F09.4": (229.48, 0.002, "MPa", [], "von Mises = sqrt(sx^2 - sx sy + sy^2 + 3 tau^2)."),
    "F09.5": (892.3, 0.003, "MPa", [(2.974, 0.01, "Use U in m/s, not the rpm. U = omega r = 1,099.6 x 0.3.")],
              "Thin spinning ring: sigma = rho U^2, with U = omega r."),
    # F10 heat and FFT
    "F10.1": (253.3, 0.003, "s", [(2500.0, 0.01, "You forgot the pi^2. tau = L^2 / (pi^2 alpha).")],
              "tau = L^2 / (pi^2 alpha) with L = 0.1 m and alpha = 4e-6 m^2/s."),
    "F10.2": (328.4, 0.005, "degC", [], "Sum the odd sine modes at the centre after t = tau, or run your solver to t = 253 s."),
    "F10.3": (0.5, 0.01, "", [], "Find the largest r = alpha dt / dx^2 that does not saw-tooth."),
    "F10.4": (8.95, 0.04, "%", [], "Overshoot of the partial sum above the jump, as a percentage of the jump."),
    # F11 capstone
    "F11.1a": (409.5, 0.01, "m/s", [(819.0, 0.01, "That is the diameter's speed. Use the radius: 1.70 m.")], "omega x 1.70 m."),
    "F11.1b": (1.20, 0.017, "", [], "Divide by 340.3 m/s."),
    "F11.2a": (1.31, 0.015, "", [], "Relative speed sqrt(U^2 + 175^2) over 340.3 m/s."),
    "F11.2b": (66.9, 0.015, "deg", [], "atan(U / 175)."),
    "F11.3": (1001.0, 0.015, "kN", [(4.15, 0.02, "Square the spin rate: F = m omega^2 r.")], "m omega^2 r_cg."),
    "F11.4a": (222.4, 0.02, "MPa", [(222400.0, 0.02, "That is in kPa. Give MPa.")], "Root pull over 45 cm^2."),
    "F11.4b": (238.9, 0.02, "MPa", [], "sqrt(sigma^2 + 3 tau^2) with tau = 50 MPa."),
    "F11.5a": (1973.0, 0.01, "rpm", [(32.9, 0.02, "That is in turns per second. Times 60.")], "Solve sqrt(52^2 + 1.5 (N/60)^2) = 2 N / 60."),
    "F11.5b": (66.7, 0.01, "Hz", [], "Make the crossing sit at 1.1 x 2,300 rpm and solve for f0."),
    "F11.6a": (5.353, 0.01, "s", [], "Spool-up with tau = 1.5 s from 25% to 97.9% speed."),
    "F11.6b": (40.7, 0.02, "%", [], "Solve the spool-up time for the starting speed that gives exactly 5 s."),
    "F11.7": (3000.0, 0.02, "flights", [], "eta (-ln 0.999)^(1/beta) with beta = 3, eta = 30,000."),
    "F11.8a": (3.692, 0.0063, "m", [], "Minimise 25.45 / D^2 + 1.0113 D."),
    "F11.8b": (39.17, 0.13, "kW", [], "Difference in the cost function between 3.4 m and the optimum, in kW."),
    "F11.9a": (503.0, 0.03, "s", [(4966.0, 0.02, "You forgot the pi^2.")], "L^2 / (pi^2 alpha) with L = 0.12 m, alpha = 2.9e-6."),
    "F11.9b": (25.0, 0.04, "min", [], "Three time constants, in minutes."),
}


def _close(a, b, rel):
    if rel == 0:
        return a == b
    return abs(a - b) <= rel * max(abs(b), 1e-12)


def check(task, answer, quiet=False):
    """Check a numeric answer for a task id like "F01.2".

    Returns True if right, False otherwise, and prints friendly feedback.
    """
    if task not in ANSWERS:
        raise KeyError(f"unknown task {task!r}")
    want, rel, unit, slips, hint = ANSWERS[task]
    if answer is None:
        msg = f"{task}: write your answer in place of None, then run the cell again."
        ok = False
    else:
        try:
            a = float(answer)
        except (TypeError, ValueError):
            print(f"{task}: give a plain number (got {answer!r}).")
            return False
        if math.isnan(a):
            msg, ok = f"{task}: that is NaN; something upstream divided by zero or went negative under a root.", False
        elif _close(a, want, rel):
            msg, ok = f"{task}: Right. {a:,.6g} {unit}".rstrip(), True
        else:
            msg, ok = None, False
            for v, r, m in slips:
                if _close(a, v, max(r, 1e-9)):
                    msg = f"{task}: Not quite. {m}"
                    break
            if msg is None:
                msg = f"{task}: Not quite. Hint: {hint}"
    if not quiet:
        print(msg)
    return ok
