"""Builds the Foundations notebooks (exercise and solution versions).

The notebooks are generated from this one file so the exercise and the
worked-solution versions can never drift apart. Edit here, then run:

    python _make_notebooks.py            # writes F*.ipynb and solutions/F*.ipynb
    python _make_notebooks.py --execute  # also runs every notebook top to bottom

Each task is written once: the prompt, the stub the learner sees, the
solution code, and a short explanation. The exercise notebook gets the stub
plus a check() line and a collapsed worked solution; the solutions/ copy
gets the solution code in place of the stub.
"""
import json
import math
import pathlib
import sys

import nbformat as nbf

HERE = pathlib.Path(__file__).resolve().parent

# ---------------------------------------------------------------------------
# ESN 011's numbers come from JetRef (kit/reference/reference-engine.json, the course's one table; Lanes 2a and 2b).
# They are written into the notebooks as plain numbers when this script runs, so the exercises/ folder still works on
# its own (Colab). In the text below, a token such as <<rTip>> is replaced by the value named in V.
_REF = json.loads((HERE.parents[2] / "kit" / "reference" / "reference-engine.json").read_text(encoding="utf-8"))["values"]
R = lambda k: _REF[k]["value"]


def _isa(h):
    T = 288.15 - 0.0065 * h
    p = 101325 * (T / 288.15) ** 5.2559
    return T, p / (287.05 * T), math.sqrt(1.4 * 287.05 * T)


def _f2(to, cr):
    """The F02 flight: exact total, and the left-rectangle and trapezium sums with a 300 s step."""
    def flow(t):
        if t < 120: return to
        if t < 1320: return 2.0 - (t - 120) / 1200 * 1.1
        if t < 26520: return cr
        if t < 28020: return 0.2
        return 0.0
    exact = to * 120 + 0.5 * (2.0 + 0.9) * 1200 + cr * 25200 + 0.2 * 1500
    ts = [300.0 * i for i in range(0, 28020 // 300 + 1)]
    left = sum(flow(t) * 300 for t in ts[:-1])
    trap = sum((flow(a) + flow(b)) / 2 * (b - a) for a, b in zip(ts[:-1], ts[1:]))
    return exact, left, trap


D, N1, W2 = R("esn011.design.fanD"), R("esn011.takeoff.N1"), R("esn011.takeoff.W2")
rTip = D / 2
rHub = R("esn011.design.fanHubTip") * rTip
rMid = (rHub + rTip) / 2
OMEGA = N1 * 2 * math.pi / 60
WF_TO, WF_CR = R("esn011.takeoff.Wf"), R("esn011.cruise.Wf")
_Tc, _rho_c, _a_c = _isa(R("esn011.cruise.alt"))
_V0 = R("esn011.cruise.M") * _a_c
_A = 2 * (R("esn011.cruise.Fn") * 1e3) ** 2 / (_rho_c * _V0 * math.pi) / 1e6    # wasted jet power x D^2, MW m^2
_K = 2 * _A / D ** 3                                                         # toy size penalty, MW per m: optimum at today's fan
_DT = 288.15 * (R("esn011.takeoff.FPR") ** (0.4 / 1.4) - 1) / 0.9            # fan temperature rise for its pressure ratio
SWIRL = round(1004.5 * _DT / (OMEGA * rMid))                                 # m/s at mid-span (the page's Euler step)
_PULL = R("esn011.design.fanBladeMass") * OMEGA ** 2 * R("esn011.design.fanBladeRcg")
SX = round(_PULL / 40e-4 / 1e6, 1)                                           # blade-root pull over 40 cm^2, MPa
F2_EXACT, F2_LEFT, F2_TRAP = _f2(WF_TO, WF_CR)
WING = 2.6                                                                   # the toy wing limit, m (as on the page)
TD0, TDK = D - 0.8 * (D - WING) / 0.1, (D - WING) / 0.1                      # terrain: x = 0.8 is today's fan, x = 0.7 the wing
A2, K4 = round(_A, 2), round(_K, 4)
CAPA = round(2 * 60e3 ** 2 / (_rho_c * _V0 * math.pi) / 1e6, 2)               # capstone variant (60 kN cruise) at the same cruise point
CAP_DOPT = (2 * CAPA / K4) ** (1 / 3)
_capf = lambda d: CAPA / d ** 2 + K4 * d
CAP_COST = (_capf(3.4) - _capf(CAP_DOPT)) * 1000
DOPT = (2 * A2 / K4) ** (1 / 3)
_b = lambda r: math.degrees(math.atan(OMEGA * r / 170))
_g = lambda x, d: f"{x:,.{d}f}"
V = {
    "N1": f"{N1:.0f}", "N1c": _g(N1, 0), "D": f"{D:.2f}", "rTip": f"{rTip:.2f}", "rHub": f"{rHub:.3f}", "rMid": f"{round(rMid + 1e-9, 3):.3f}", "rMid4": f"{rMid:.4f}",
    "vtip0": f"{OMEGA * rTip:.0f}", "vtip1": f"{OMEGA * rTip:.1f}", "vtip2": f"{OMEGA * rTip:.2f}", "mcr": f"{OMEGA * rTip / _a_c:.3f}",
    "W2": f"{W2:.0f}", "W2c": _g(W2, 0), "mf": f"{WF_TO}", "mfCr": f"{WF_CR}",
    "f2to": _g(WF_TO * 120, 1), "f2cr": _g(WF_CR * 25200, 1), "f2tot": f"{F2_EXACT:.2f}", "f2totc": _g(F2_EXACT, 0), "f2share": f"{WF_TO * 120 / F2_EXACT * 100:.2f}",
    "f2crshare": f"{WF_CR * 25200 / F2_EXACT * 100:.0f}", "f2left": f"{F2_LEFT - F2_EXACT:+,.0f}", "f2trap": f"{abs(F2_TRAP - F2_EXACT):.0f}",
    "f2run": _g(W2 * 230 / 1000, 1), "f2runN": _g(W2 * 230, 0),
    "wrel": f"{math.hypot(170, OMEGA * rTip):.1f}", "mrel": f"{math.hypot(170, OMEGA * rTip) / 340.3:.1f}", "btip": f"{_b(rTip):.1f}", "bhub": f"{_b(rHub):.1f}", "twist": f"{_b(rTip) - _b(rHub):.1f}",
    "umid": f"{OMEGA * rMid:.1f}", "swirl": f"{SWIRL}", "work": f"{OMEGA * rMid * SWIRL / 1e3:.1f}", "pfan": f"{W2 * OMEGA * rMid * SWIRL / 1e6:.1f}", "pfan0": f"{W2 * OMEGA * rMid * SWIRL / 1e6:.0f}", "fpr": f"{R('esn011.takeoff.FPR'):.2f}",
    "A2": f"{A2:.2f}", "A2x2": f"{2 * A2:.2f}", "K4": f"{K4:.4f}", "dopt": f"{DOPT:.2f}", "fopt": f"{A2 / DOPT ** 2 + K4 * DOPT:.3f}",
    "td0": f"{TD0:.2f}", "tdk": f"{TDK:.1f}", "wing": f"{WING:.1f}",
    "capA": f"{CAPA:.2f}", "capdopt": f"{CAP_DOPT:.2f}", "capcost": f"{CAP_COST:.0f}", "cappct": f"{CAP_COST / _capf(CAP_DOPT) / 10:.1f}", "MCr": f"{R('esn011.cruise.M'):.2f}",
    "sx": f"{SX:.1f}", "thp": f"{0.5 * math.degrees(math.atan2(120, SX)):.2f}",
}


def fill(text):
    for k, v in V.items():
        text = text.replace("<<" + k + ">>", v)
    if "<<" in text and ">>" in text.split("<<", 1)[1]:
        raise SystemExit("unknown token in: " + text[:120])
    return text

SETUP = '''# Setup: find the course's jetlab library (works from exercises/ and exercises/solutions/)
import sys, pathlib
ROOT = next(p for p in [pathlib.Path.cwd(), *pathlib.Path.cwd().parents] if (p / "jetlab").is_dir())
sys.path.insert(0, str(ROOT))
import numpy as np
import matplotlib.pyplot as plt
from jetlab.checks import check
plt.rcParams.update({"figure.figsize": (7, 3.6), "figure.dpi": 72, "axes.grid": True, "grid.alpha": 0.3})'''


def md(text):
    return ("md", text.strip("\n"))


def code(src):
    return ("code", src.strip("\n"))


def task(tid, prompt, stub, solution, why):
    return ("task", tid, prompt.strip("\n"), stub.strip("\n"), solution.strip("\n"), why.strip("\n"))


NOTEBOOKS = []


def notebook(name, title, level, tools, minutes, question, analogy, cells, built, nxt):
    cells = [tuple(fill(x) if isinstance(x, str) else x for x in c) for c in cells]
    NOTEBOOKS.append(dict(name=name, title=title, level=level, tools=tools, minutes=minutes,
                          question=fill(question), analogy=fill(analogy), cells=cells, built=built, nxt=fill(nxt)))


# ---------------------------------------------------------------------------
notebook(
    "F01_units_and_isa", "Units, angles and the standard atmosphere", "Beginner", "f1, f9", 45,
    "At take-off my fan turns about 2,600 times a minute. How fast is the tip of one blade moving, and how does that change at 35,000 ft?",
    "A recipe that mixes cups and grams works only if you convert first. Engines are the same: pounds-force, feet, knots and rpm all have to become SI before any sum is safe.",
    [
        md("""
## Jupyter in ten minutes

A notebook is a page of **cells**. Click a cell and press **Shift + Enter** to run it; the result appears underneath. Text cells (like this one) explain; code cells do the work. Python remembers everything you have run so far, top to bottom, like a calculator with a memory.

Run the setup cell above first. Then try the cell below: change a number and run it again."""),
        code('''
rpm = <<N1>>            # turns per minute
radius = <<rTip>>          # metres, from the axis to the ring we care about
omega = rpm * 2 * np.pi / 60          # radians per second: one turn is 2*pi radians
v = omega * radius                    # metres per second
print(f"omega = {omega:.2f} rad/s, speed at {radius} m = {v:.1f} m/s")'''),
        md("""
An **f-string** (the `f"..."` above) drops values into text; `:.1f` means "one decimal place". Notice we never typed <<vtip0>> anywhere: the notebook worked it out, and if the rpm changes, so does the answer.

### Why radians?
A radian is the angle where the arc you walk along the rim is exactly as long as the radius. So *arc = angle x radius* with no fudge factor, and speed = *spin rate x radius*. In degrees you would need a 2*pi/360 in every formula."""),
        task("F01.1", "**Task 1.** The fan is <<D>> m across (radius <<rTip>> m) and turns at <<N1c>> rpm. What is the tip speed in m/s?",
             "answer = None   # replace None with your calculation",
             "answer = <<N1>> * 2 * np.pi / 60 * <<rTip>>",
             "Turn rpm into rad/s (x 2 pi / 60 = 272.3 rad/s), then multiply by the radius. 272.3 x <<rTip>> = **<<vtip1>> m/s**, faster than sound at sea level (340.3 m/s)."),
        md("""
## Write your own units module

Engine data sheets are full of imperial units. The course library `jetlab` has a `units.py`; below you write the same functions yourself, then compare."""),
        code('''
LBF_TO_N = 4.4482216152605   # exact, by definition
LB_TO_KG = 0.45359237        # exact

def lbf_to_N(x):
    return x * LBF_TO_N

def lbh_to_kgs(x):
    return x * LB_TO_KG / 3600

from jetlab import units
print(lbf_to_N(1.0), units.lbf_to_N(1.0))'''),
        task("F01.2", "**Task 2.** The GE90-115B was certified at about 115,000 lbf. A round 100,000 lbf is how many **kN**?",
             "answer = None   # in kN",
             "answer = lbf_to_N(100_000) / 1000",
             "100,000 x 4.448 N = 444,822 N = **444.8 kN**. A pound-force is the *weight* of a pound mass under standard gravity, so it is 0.4536 kg x 9.80665 m/s^2."),
        task("F01.3", "**Task 3.** A cruise fuel flow is 9,000 lb/h. What is it in **kg/s**?",
             "answer = None   # in kg/s",
             "answer = lbh_to_kgs(9000)",
             "9,000 x 0.4536 = 4,082 kg per hour; / 3,600 = **1.134 kg/s**. About a litre and a half of kerosene every second."),
        md("""
## The International Standard Atmosphere

Up to 11 km the air cools by 6.5 K every kilometre. Pressure follows from balancing the weight of the air above (hydrostatics) with the gas law. Above 11 km (to 20 km) temperature is constant at 216.65 K and pressure falls exponentially."""),
        code('''
R, g0, T0, p0, L = 287.05, 9.80665, 288.15, 101325.0, 0.0065

def my_isa(h):
    """T (K), p (Pa), rho (kg/m^3) at altitude h metres, 0 to 20 km."""
    if h <= 11000:
        T = T0 - L * h
        p = p0 * (T / T0) ** (g0 / (R * L))
    else:
        T = 216.65
        p11 = p0 * (T / T0) ** (g0 / (R * L))
        p = p11 * np.exp(-g0 * (h - 11000) / (R * T))
    return T, p, p / (R * T)

print(my_isa(10668))'''),
        task("F01.4", "**Task 4.** What is the temperature in kelvin at 35,000 ft (10,668 m)?",
             "answer = None   # kelvin",
             "answer = my_isa(10668)[0]",
             "288.15 - 0.0065 x 10,668 = **218.81 K** (about -54 degC). Kelvin, not Celsius: the gas law needs absolute temperature."),
        code('''
from jetlab.atmosphere import isa
h = np.linspace(0, 15000, 151)
T, p, rho, a = isa(h)
fig, ax = plt.subplots(1, 3, figsize=(10, 3.4), sharey=True)
ax[0].plot(T, h / 1000); ax[0].set_xlabel("T (K)"); ax[0].set_ylabel("altitude (km)")
ax[1].plot(p / 1000, h / 1000); ax[1].set_xlabel("p (kPa)")
ax[2].plot(rho, h / 1000); ax[2].set_xlabel("rho (kg/m^3)")
fig.suptitle("ISA, 0 to 15 km"); plt.tight_layout(); plt.show()'''),
        task("F01.5", "**Task 5.** At 10,668 m the speed of sound is lower because the air is colder. If the tip still moves at <<vtip1>> m/s, what is the tip Mach number there?",
             "answer = None",
             "T, p, rho, a = isa(10668)\nanswer = <<vtip2>> / a",
             "a = sqrt(1.4 x 287.05 x 218.81) = 296.5 m/s, so M = <<vtip1>> / 296.5 = **<<mcr>>**. The same blade is *more* supersonic at cruise than on the runway."),
        md("""
### Corrected speed
Engineers compare an engine on a cold day and a hot day by its **corrected speed**, N / sqrt(theta), where theta = T / 288.15. It is the speed the engine *would* need at sea-level standard temperature to see the same Mach numbers."""),
        task("F01.6", "**Task 6.** At 35,000 ft the fan turns at 2,600 rpm. What is its corrected speed in rpm?",
             "answer = None",
             "theta = isa(10668)[0] / 288.15\nanswer = 2600 / np.sqrt(theta)",
             "theta = 0.7594, sqrt(theta) = 0.8714, so 2,600 / 0.8714 = **2,984 rpm**. Aerodynamically, the cold air makes the fan behave as if it were spinning 15% faster."),
    ],
    ["`jetlab.units`: `lbf_to_N`, `lbh_to_kgs`, `rpm_to_rads`, `ft_to_m`, `degC_to_K`, `check_units`",
     "`jetlab.atmosphere.isa(h)` returning T, p, rho, a"],
    "Every later module calls `isa()`: inlet conditions (module C), corrected flow and speed on compressor maps (module M), and flight envelopes (module P).",
)

# ---------------------------------------------------------------------------
notebook(
    "F02_calculus_fuel_and_thrust", "Calculus: fuel for the flight, and thrust", "Beginner", "f2", 40,
    "How much fuel will I drink on this flight?",
    "A speedometer and an odometer are the same information twice. Speed is the slope of distance; distance is the area under speed. Fuel flow and fuel used are exactly that pair.",
    [
        md("""
## The flight
A simplified seven-and-three-quarter-hour flight, as fuel flow in kg/s:

| phase | time | flow |
|---|---|---|
| take-off | 0 to 120 s | <<mf>> kg/s |
| climb | 120 to 1,320 s | falls steadily from 2.0 to 0.9 kg/s |
| cruise | 1,320 to 26,520 s | <<mfCr>> kg/s |
| descent | 26,520 to 28,020 s | 0.2 kg/s |"""),
        code('''
def flow(t):
    t = np.asarray(t, float)
    return np.select([t < 120, t < 1320, t < 26520, t < 28020],
                     [<<mf>>, 2.0 - (t - 120) / 1200 * 1.1, <<mfCr>>, 0.2], 0.0)

t = np.linspace(0, 28020, 5000)
plt.plot(t / 3600, flow(t)); plt.xlabel("time (h)"); plt.ylabel("fuel flow (kg/s)"); plt.show()'''),
        task("F02.1", "**Task 1.** Exact total fuel in kg: add the area of each phase by hand (rectangles and one trapezium).",
             "answer = None   # kg",
             "answer = <<mf>> * 120 + 0.5 * (2.0 + 0.9) * 1200 + <<mfCr>> * 25200 + 0.2 * 1500",
             "<<f2to>> + 1,740 + <<f2cr>> + 300 = **<<f2totc>> kg**. Area under a rate curve is an amount: that is the integral."),
        task("F02.2", "**Task 2.** Take-off is the thirstiest moment. What percentage of the whole flight's fuel does it burn?",
             "answer = None   # percent",
             "answer = <<mf>> * 120 / <<f2tot>> * 100",
             "<<f2to>> / <<f2totc>> = **<<f2share>>%**. Highest rate, shortest time: the area is small. Cruise is <<f2crshare>>%."),
        md("""
## Three ways to add up area
Computers integrate by sampling. Below: left rectangles and trapezia with one sample every 300 s (5 minutes)."""),
        code('''
ts = np.arange(0, 28020 + 1, 300.0)
left = np.sum(flow(ts[:-1]) * 300)
trap = np.trapezoid(flow(ts), ts)
print(f"left rectangles {left:,.0f} kg, trapezia {trap:,.0f} kg, exact <<f2totc>> kg")'''),
        task("F02.3", "**Task 3.** By how many kg does the left-rectangle sum over-count?",
             "answer = None   # kg, positive if it over-counts",
             "answer = left - <<f2tot>>",
             "**<<f2left>> kg**. Each left rectangle uses the flow at the *start* of its 5 minutes; when the flow is falling (climb) or a phase ends mid-interval, that over-counts. Trapezia are off by only <<f2trap>> kg here. The next cell shows something subtler: because the flow *jumps* between phases, neither error shrinks smoothly as the step halves. The textbook rates (error proportional to the step for rectangles, to its square for trapezia) hold only for smooth curves."),
        code('''
for dt in (600, 300, 150, 75, 30):
    ts = np.arange(0, 28020 + 1, float(dt))
    print(f"dt = {dt:4d} s   left error {np.sum(flow(ts[:-1]) * dt) - <<f2tot>>:8.1f} kg   trapezium error {np.trapezoid(flow(ts), ts) - <<f2tot>>:7.2f} kg")'''),
        md("""
## Thrust is a rate too
Newton's second law in its original form: force is the rate of change of momentum. An engine takes in air at the flight speed and throws it out faster: **F = m_dot (V_out - V_in)**."""),
        task("F02.4", "**Task 4.** <<W2c>> kg/s of air comes in at 70 m/s (rolling down the runway) and leaves at 300 m/s. Thrust in kN?",
             "answer = None   # kN",
             "answer = <<W2>> * (300 - 70) / 1000",
             "<<W2c>> x 230 = <<f2runN>> N = **<<f2run>> kN**. As the aircraft speeds up, V_in grows and thrust falls: one reason take-off thrust is quoted at zero speed."),
        md("""
### Stretch: Breguet range as an integral
In cruise, range R = integral of V / (g TSFC) x L/D x dm/m, from the final mass to the initial mass. With constant V, TSFC and L/D this is the Breguet range equation, R = (V L/D) / (g TSFC) x ln(m0 / m1). Try it: V = 250 m/s, L/D = 18, TSFC = 15 g/(kN s), m0 = 250 t, m1 = 200 t. (About 6,800 km.)"""),
        code('''
V, LD, tsfc, g = 250.0, 18.0, 15e-6, 9.81   # tsfc in kg/(N s)
m = np.linspace(200e3, 250e3, 2001)
R_numeric = np.trapezoid(V * LD / (g * tsfc) / m, m)
print(f"numerical {R_numeric / 1000:,.0f} km   Breguet {V * LD / (g * tsfc) * np.log(250 / 200) / 1000:,.0f} km")'''),
    ],
    ["`jetlab.numerics.trapz_cumulative` (running fuel used from a flow history)"],
    "Module C (the cycle) integrates fuel over a mission; module P uses Breguet to size engines for range.",
)

# ---------------------------------------------------------------------------
notebook(
    "F03_vectors_velocity_triangles", "Vectors and velocity triangles", "Intermediate", "f3", 45,
    "What does the air feel as my blade sweeps through it?",
    "Run through vertical rain and it hits your face at a slant. The rain did not change; your motion did. A blade sees the incoming air the same way.",
    [
        md("""
## Arrays are vectors
NumPy arrays add component by component, which is exactly vector addition. Air arrives along the axis at c_a = 170 m/s; the blade moves sideways at U = omega r. In the blade's frame the air comes at the blade with **relative velocity W = c - U**."""),
        code('''
omega = <<N1>> * 2 * np.pi / 60
ca = 170.0
def triangle(r):
    c = np.array([ca, 0.0])          # absolute air velocity: (axial, tangential)
    U = np.array([0.0, omega * r])   # blade velocity
    W = c - U                        # what the blade feels
    return c, U, W
c, U, W = triangle(<<rTip>>)
print("W =", W, " |W| =", np.linalg.norm(W))'''),
        task("F03.1", "**Task 1.** The size of the relative velocity at the tip (r = <<rTip>> m), in m/s?",
             "answer = None",
             "answer = np.linalg.norm(triangle(<<rTip>>)[2])",
             "sqrt(<<vtip1>>^2 + 170^2) = **<<wrel>> m/s**: Mach <<mrel>> at sea level, although neither the air nor the blade alone is that fast."),
        task("F03.2", "**Task 2.** The angle of that relative wind from the axis, in degrees?",
             "answer = None",
             "answer = np.degrees(np.arctan2(omega * <<rTip>>, ca))",
             "atan(<<vtip1>> / 170) = **<<btip>> degrees**. The blade's leading edge has to point into that wind."),
        code('''
fig, ax = plt.subplots(figsize=(6, 4))
for r, col in ((<<rHub>>, "tab:blue"), (<<rMid>>, "tab:green"), (<<rTip>>, "tab:orange")):
    c, U, W = triangle(r)
    ax.annotate("", xy=W, xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=col, lw=2))
    ax.text(*(W * 1.02), f"r = {r} m", color=col)
ax.set_xlim(0, 260); ax.set_ylim(-450, 30); ax.set_xlabel("axial (m/s)"); ax.set_ylabel("tangential (m/s)")
ax.set_title("Relative velocity W from hub to tip"); ax.set_aspect("equal"); plt.show()'''),
        task("F03.3", "**Task 3.** How many degrees of twist does the blade need between hub (r = <<rHub>> m) and tip, to meet that wind everywhere?",
             "answer = None",
             "beta = lambda r: np.degrees(np.arctan(omega * r / ca))\nanswer = beta(<<rTip>>) - beta(<<rHub>>)",
             "<<bhub>> degrees at the hub and <<btip>> at the tip: **<<twist>> degrees** of twist. That is why fan blades look wrung like a towel."),
        md("""
## Work done on the air
Euler's turbine equation: each kilogram of air gains work **U x delta c_theta**, the blade speed times the swirl it adds. At mid-span, r = <<rMid>> m (U = <<umid>> m/s), with <<swirl>> m/s of swirl added (the swirl that gives my fan pressure ratio of <<fpr>>):"""),
        task("F03.4", "**Task 4.** Power absorbed, in MW, if <<W2c>> kg/s gets that work?",
             "answer = None   # MW",
             "answer = <<W2>> * omega * <<rMid4>> * <<swirl>> / 1e6",
             "<<umid>> x <<swirl>> = <<work>> kJ/kg; x <<W2c>> kg/s = **<<pfan>> MW**, about <<pfan0>> MW of shaft power into the fan, from a turbine you could hold in your arms."),
        md("""
## Matrices: two blades on a disc
Two blades coupled through a flexible disc have a stiffness matrix K = [[2, -1], [-1, 2]] (in units of k). Its eigenvectors are the shapes in which they vibrate together; the eigenvalues set the frequencies (omega^2 = lambda k / m)."""),
        code('''
K = np.array([[2.0, -1.0], [-1.0, 2.0]])
lam, vec = np.linalg.eigh(K)
print("eigenvalues", lam); print("eigenvectors (columns)\\n", vec)'''),
        task("F03.5", "**Task 5.** The larger eigenvalue?",
             "answer = None",
             "answer = np.linalg.eigvalsh(K).max()",
             "**3**, with eigenvector (1, -1)/sqrt(2): the blades swing in opposite directions and fight the disc; that mode is stiffer, so higher pitched. The in-step mode (1, 1) has eigenvalue 1."),
        code('''
th = np.radians(30)
Q = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
v = np.array([1.0, 0.0])
print("rotated by 30 degrees:", Q @ v, "  length kept:", np.linalg.norm(Q @ v))'''),
    ],
    ["A `triangle(r)` velocity-triangle helper (you will move it into `jetlab` in module M)"],
    "Module M (turbomachinery) builds whole stages from velocity triangles; module S uses eigenvectors for blade and disc modes.",
)

# ---------------------------------------------------------------------------
notebook(
    "F04_spool_up_ode", "ODEs: why the engine cannot answer the throttle instantly", "Intermediate", "f4, f8", 50,
    "Why can't I answer the throttle instantly?",
    "A cup of tea cools fast at first, then ever more slowly, because the rate depends on how far it still has to go. A spool does the same on the last stretch to its target speed.",
    [
        md("""
## The model
A first-order lag: dN/dt = (N_target - N) / tau. The fan speed N (in % of take-off) chases the target with time constant tau = 1.3 s. Near full speed, thrust goes roughly as **N to the power 2.4** (ESN 011's own engine model). A real slam starts slower than this curve, because the fuel computer holds the fuel back: the model gives the shortest time you could hope for with this time constant. Exact solution: N(t) = 100 - (100 - N0) e^(-t/tau)."""),
        code('''
from jetlab.numerics import euler, rk4
tau, N0 = 1.3, 25.0
f = lambda t, N: (100 - N) / tau
t = np.linspace(0, 8, 81)
exact = 100 - (100 - N0) * np.exp(-t / tau)
plt.plot(t, exact, label="fan speed (exact)")
plt.plot(t, 100 * (exact / 100) ** 2.4, label="thrust ~ N^2.4 (%)")
plt.plot(t, euler(f, N0, t), "--", label="Euler, dt = 0.1 s")
plt.axhline(95, color="gray", lw=0.8); plt.xlabel("time (s)"); plt.ylabel("%"); plt.legend(); plt.show()'''),
        task("F04.1", "**Task 1.** From 25% fan speed (idle), how long until **thrust** reaches 95%? (The certification rule is 5 s.)",
             "answer = None   # seconds",
             "N95 = 100 * 0.95 ** (1 / 2.4)\nanswer = -tau * np.log((100 - N95) / (100 - N0))",
             "95% thrust needs 0.95^(1/2.4) = 97.89% speed. 100 - 75 e^(-t/1.3) = 97.89 gives t = **4.64 s**: inside the rule, on the simple curve."),
        task("F04.2", "**Task 2.** At 80% fan speed, what percentage of take-off thrust do you have?",
             "answer = None",
             "answer = 0.8 ** 2.4 * 100",
             "0.8^2.4 = **59%**. The last fifth of the speed brings about two-fifths of the thrust, and that is where the lag hurts most."),
        md("""
## Breaking Euler on purpose
Forward Euler multiplies the remaining gap by (1 - dt/tau) each step. Try dt = 0.5, 1.5, 2.5 and 2.7 s."""),
        code('''
for dt in (0.5, 1.5, 2.5, 2.7):
    tt = np.arange(0, 30 + dt, dt)
    y = euler(f, N0, tt)
    print(f"dt = {dt:3.1f} s   last values {np.round(y[-3:], 1)}")'''),
        task("F04.3", "**Task 3.** Above what step size (in s) does Euler blow up for tau = 1.3 s?",
             "answer = None",
             "answer = 2 * tau",
             "The gap is multiplied by (1 - dt/tau). If dt > 2 tau = **2.6 s**, that factor is below -1: the error flips sign and grows every step. Between tau and 2 tau it wobbles but settles."),
        md("""
## The professional tool
`scipy.integrate.solve_ivp` picks its own step size to meet a tolerance. Below, a non-linear spool where the accelerating torque comes from a table (interpolated), as real engine models do."""),
        code('''
from scipy.integrate import solve_ivp
N_tab = np.array([20, 40, 60, 80, 100.0])
rate_tab = np.array([30, 45, 40, 22, 0.0])      # % per second available at each speed
rate = lambda t, N: np.interp(N, N_tab, rate_tab)
sol = solve_ivp(rate, (0, 8), [25.0], max_step=0.05, rtol=1e-8)
i95 = np.argmax(100 * (sol.y[0] / 100) ** 2.4 >= 95)
print(f"time to 95% thrust with the torque table: {sol.t[i95]:.2f} s")
plt.plot(sol.t, sol.y[0], label="table-driven spool"); plt.plot(t, exact, "--", label="first-order lag")
plt.xlabel("time (s)"); plt.ylabel("fan speed (%)"); plt.legend(); plt.show()'''),
        md("""
## Tea and milk
Tea at 90 degC (200 g), milk at 5 degC (25 g), room 20 degC, tau = 20 minutes. Milk now, then wait 10 minutes; or wait 10 minutes, then add milk?"""),
        task("F04.4", "**Task 4.** Temperature of the milk-now cup after 10 minutes, in degC?",
             "answer = None",
             "mix = lambda T1, m1, T2, m2: (T1 * m1 + T2 * m2) / (m1 + m2)\ncool = lambda T, tmin: 20 + (T - 20) * np.exp(-tmin / 20)\nanswer = cool(mix(90, 200, 5, 25), 10)\nprint('milk later:', mix(cool(90, 10), 200, 5, 25))",
             "Milk now: mix to 80.6, cool to **56.7 degC**. Milk later: cool to 62.5, mix to 56.1 degC. Milk now wins, because a cooler cup loses heat more slowly (the rate is proportional to the gap)."),
    ],
    ["`jetlab.numerics.euler` and `jetlab.numerics.rk4`"],
    "Module C10 builds transient engine models from these; module K (controls) designs the fuel schedule that keeps spool-up quick and safe.",
)

# ---------------------------------------------------------------------------
notebook(
    "F05_blade_vibration_campbell", "Vibration, resonance and the Campbell diagram", "Intermediate", "f6", 50,
    "Why could a puff of air snap my blade?",
    "A child on a swing: small pushes, timed right, build a big swing. Timed wrong, they do nothing. A blade is a swing that rings hundreds of times a second.",
    [
        md("""
## Mass, spring, damper
m x'' + c x' + k x = F cos(w t). The steady response is the static deflection times the **magnification** M(r) = 1 / sqrt((1 - r^2)^2 + (2 zeta r)^2), where r = w / w_n."""),
        code('''
from scipy.integrate import solve_ivp
wn, zeta = 2 * np.pi * 10, 0.02          # a 10 Hz "blade", 2% damping
def run(r, T=6.0):
    w = r * wn
    rhs = lambda t, y: [y[1], np.cos(w * t) - 2 * zeta * wn * y[1] - wn ** 2 * y[0]]
    s = solve_ivp(rhs, (0, T), [0, 0], max_step=1 / (40 * max(w, wn) / (2 * np.pi)), rtol=1e-7)
    return s.t, s.y[0] * wn ** 2           # in units of the static deflection
for r in (0.5, 1.0, 2.0):
    tt, x = run(r)
    print(f"r = {r}: simulated peak {np.abs(x[tt > 4]).max():6.2f}   formula {1 / np.sqrt((1 - r * r) ** 2 + (2 * zeta * r) ** 2):6.2f}")'''),
        task("F05.1", "**Task 1.** With zeta = 0.02, what is the magnification exactly at resonance (r = 1)?",
             "answer = None",
             "answer = 1 / (2 * 0.02)",
             "1 / (2 zeta) = **25**. Titanium alone damps far less (zeta about 0.002, magnification 250), which is why friction dampers and shrouds exist."),
        code('''
r = np.linspace(0, 3, 1201)
for z in (0.002, 0.02, 0.1):
    plt.semilogy(r, 1 / np.sqrt((1 - r ** 2) ** 2 + (2 * z * r) ** 2), label=f"zeta = {z}")
plt.xlabel("push rhythm / blade rhythm"); plt.ylabel("magnification"); plt.ylim(0.1, 500); plt.legend(); plt.show()'''),
        md("""
## The Campbell diagram
Spinning stiffens a blade (like a stretched string): f(N)^2 = f0^2 + S (N/60)^2. Disturbances come k times per turn (k "engine orders"): their frequency is k N / 60. Where a line crosses the blade's curve inside the running range, the blade can resonate."""),
        code('''
f0, S = 60.0, 1.5
N = np.linspace(0, 3000, 301)
fb = np.sqrt(f0 ** 2 + S * (N / 60) ** 2)
plt.plot(N, fb, "k", lw=2, label="blade, first bending")
for k in range(1, 5):
    plt.plot(N, k * N / 60, "--", label=f"{k} per turn")
plt.axvspan(1500, 2600, alpha=0.1, label="running range"); plt.ylim(0, 200)
plt.xlabel("fan speed (rpm)"); plt.ylabel("frequency (Hz)"); plt.legend(fontsize=8); plt.show()'''),
        task("F05.2", "**Task 2.** Blade frequency at 2,600 rpm, in Hz?",
             "answer = None",
             "answer = np.sqrt(f0 ** 2 + S * (2600 / 60) ** 2)",
             "sqrt(3600 + 1.5 x 43.3^2) = **80.1 Hz**: 33% stiffer than at rest."),
        task("F05.3", "**Task 3.** At what rpm does the 2-per-turn line cross the blade curve?",
             "answer = None",
             "k = 2\nanswer = 60 * f0 / np.sqrt(k ** 2 - S)",
             "Solve f0^2 + S (N/60)^2 = (2 N / 60)^2: N = 60 f0 / sqrt(4 - 1.5) = **2,277 rpm**, inside the running range. A real design would stiffen the blade to push it out."),
        md("""
## Your ruler
A cantilever's first frequency is f = 0.162 (t / L^2) sqrt(E / rho). Do the kitchen-table experiment (see `experiments/kitchen_table.md`), save your recording as a CSV with columns `t, a`, and point the FFT cell at it. Until then, the cell makes a synthetic recording."""),
        task("F05.4", "**Task 4.** Predict the note of a 1 mm steel ruler with 25 cm overhanging (E = 200 GPa, rho = 7,850 kg/m^3), in Hz.",
             "answer = None",
             "answer = 0.162 * (0.001 / 0.25 ** 2) * np.sqrt(200e9 / 7850)",
             "0.162 x 0.016 x 5,048 = **13.0 Hz**. Halve the overhang and it rises four times: frequency goes as 1/L^2."),
        code('''
# Synthetic "phone accelerometer" recording: a decaying 13 Hz ring plus noise.
# To use your own data: t, a = np.loadtxt("my_ruler.csv", delimiter=",", skiprows=1, unpack=True)
fs = 400.0
t = np.arange(0, 4, 1 / fs)
rng = np.random.default_rng(1)
a = np.exp(-0.6 * t) * np.sin(2 * np.pi * 13.05 * t) + 0.05 * rng.normal(size=t.size)
spec = np.abs(np.fft.rfft(a * np.hanning(a.size)))
freq = np.fft.rfftfreq(a.size, 1 / fs)
print(f"peak at {freq[spec.argmax()]:.2f} Hz")
plt.plot(freq, spec); plt.xlim(0, 40); plt.xlabel("Hz"); plt.ylabel("|FFT|"); plt.show()'''),
    ],
    ["A `campbell(f0, S, orders, rpm)` routine (move it into `jetlab` when module S asks)"],
    "Modules S5 and S6 do this for real blades with finite-element modes and mistuning.",
)

# ---------------------------------------------------------------------------
notebook(
    "F06_weibull_fleet", "Probability: Weibull lives and a fleet's data", "Intermediate", "f7", 60,
    "When will my blade fail, and how sure can anyone be?",
    "A weather forecast says 70% chance of rain: it cannot say which drop lands where, but it is still useful. Lives of parts are forecasts too.",
    [
        md("""
## The data (synthetic)
`data/fleet_removals.csv` is **invented for teaching** by `data/make_fleet.py`: 120 engines; `event = 1` means the part failed at that many flights; `event = 0` means it is still flying (we only know it lasted at least that long: *censored*)."""),
        code('''
import pandas as pd
d = pd.read_csv(ROOT / "data" / "fleet_removals.csv")
print(d.head()); print(d.event.value_counts())
plt.hist([d.flights_at_event[d.event == 1], d.flights_at_event[d.event == 0]], bins=15, stacked=True, label=["failed", "still flying"])
plt.xlabel("flights"); plt.legend(); plt.show()'''),
        md("""
## The Weibull model
F(t) = 1 - exp(-(t/eta)^beta). eta is the age by which 63% have failed; beta is the shape (beta < 1: infant mortality; beta = 1: random; beta > 1: wear-out). The age by which a fraction p have failed is **t_p = eta (-ln(1 - p))^(1/beta)**."""),
        task("F06.1", "**Task 1.** For beta = 3, eta = 20,000 flights, the B10 life (10% failed)?",
             "answer = None",
             "life = lambda p, beta, eta: eta * (-np.log(1 - p)) ** (1 / beta)\nanswer = life(0.10, 3, 20000)",
             "20,000 x 0.1054^(1/3) = **9,446 flights**."),
        task("F06.2", "**Task 2.** And the life at which only 1 in 1,000 has failed?",
             "answer = None",
             "answer = life(0.001, 3, 20000)",
             "**2,000 flights**: a tenth of eta. Safety-critical parts live at the far left tail, where the data are thinnest."),
        md("""
## Weibull plot by hand (failures only, median ranks)
Plot ln(-ln(1 - F)) against ln t: a Weibull is a straight line with slope beta. Bernard's median rank F_i = (i - 0.3) / (n + 0.4). Using only failures and ignoring the censored engines is a classic mistake; watch the bias."""),
        code('''
tf = np.sort(d.flights_at_event[d.event == 1].values)
n = len(tf); Fi = (np.arange(1, n + 1) - 0.3) / (n + 0.4)
x, y = np.log(tf), np.log(-np.log(1 - Fi))
b, a0 = np.polyfit(x, y, 1)
print(f"failures-only fit: beta = {b:.2f}, eta = {np.exp(-a0 / b):,.0f}  (biased: it ignores the 54 survivors)")
plt.plot(x, y, "o", ms=3); plt.plot(x, b * x + a0); plt.xlabel("ln t"); plt.ylabel("ln(-ln(1-F))"); plt.show()'''),
        md("""
## Maximum likelihood with censoring
Each failure contributes the density f(t); each survivor contributes the survival S(t) = exp(-(t/eta)^beta). Maximise the total log-likelihood."""),
        code('''
from scipy.optimize import minimize
t_k = d.flights_at_event.values / 1000.0; ev = d.event.values
def nll(p):
    beta, eta = np.exp(p)
    z = t_k / eta
    return -(np.sum(ev * (np.log(beta / eta) + (beta - 1) * np.log(z))) - np.sum(z ** beta))
res = minimize(nll, [0.0, np.log(15)], method="Nelder-Mead", options={"xatol": 1e-9, "fatol": 1e-12, "maxiter": 4000})
beta_hat, eta_hat = np.exp(res.x); eta_hat *= 1000
print(f"MLE: beta = {beta_hat:.2f}, eta = {eta_hat:,.0f} flights (the generator used 2.6 and 18,000)")'''),
        task("F06.3", "**Task 3.** Your maximum-likelihood beta (two decimals is fine)?",
             "answer = None",
             "answer = beta_hat",
             "About **3.08** from 120 engines (true value 2.6). With this few failures the scatter in beta is large; a bootstrap (resample engines, refit) shows how large."),
        md("""
## Bayes: the 99% accurate alarm
A crack detector is 99% accurate (it flags 99% of cracked blades and wrongly flags 1% of good ones). One blade in 1,000 is cracked. The alarm goes off. Chance the blade is really cracked?"""),
        code('''
rng = np.random.default_rng(0)
Nsim = 1_000_000
cracked = rng.random(Nsim) < 0.001
alarm = np.where(cracked, rng.random(Nsim) < 0.99, rng.random(Nsim) < 0.01)
print(f"simulation: {cracked[alarm].mean() * 100:.2f}% of alarms are real")'''),
        task("F06.4", "**Task 4.** The exact answer from Bayes' rule, in percent?",
             "answer = None",
             "answer = 0.99 * 0.001 / (0.99 * 0.001 + 0.01 * 0.999) * 100",
             "**9.0%**: the alarm is wrong ten times in eleven, because good blades vastly outnumber cracked ones. The fix is not a better alarm alone; it is a second, independent check."),
        md("""
## Trend and extrapolate: EGT margin
`data/egt_margin.csv` (synthetic): margin falls with wear; a compressor wash at flight 250 gives some back."""),
        code('''
g = pd.read_csv(ROOT / "data" / "egt_margin.csv")
q = g[g.flight >= 250]
coef, cov = np.polyfit(q.flight, q.egt_margin_C, 1, cov=True)
ff = np.linspace(250, 12000, 200)
fit = np.polyval(coef, ff)
J = np.vstack([ff, np.ones_like(ff)]).T
band = 1.96 * np.sqrt(np.einsum("ij,jk,ik->i", J, cov, J))
plt.plot(g.flight, g.egt_margin_C, ".", ms=2); plt.plot(ff, fit); plt.fill_between(ff, fit - band, fit + band, alpha=0.3)
plt.axhline(0, color="k", lw=0.8); plt.xlabel("flight"); plt.ylabel("EGT margin (degC)"); plt.show()'''),
        task("F06.5", "**Task 5.** Extrapolating the post-wash trend, at about what flight does the margin reach zero?",
             "answer = None",
             "answer = -coef[1] / coef[0]",
             "About **10,700 flights**. But look at the band: it is a straight line fitted to 150 points, projected 25 times further than the data. Module O uses NASA's C-MAPSS data to do this properly."),
    ],
    ["A censored Weibull maximum-likelihood fit you can reuse"],
    "Module S12 (lifing) and module O (operations and health monitoring) build on this directly.",
)

# ---------------------------------------------------------------------------
notebook(
    "F07_newton_area_mach", "Numerical methods: Newton-Raphson for the nozzle", "Advanced", "f8", 50,
    "What Mach number does my nozzle's area ratio give?",
    "Tuning a guitar: pluck, listen to how far off you are and which way, turn the peg by about that much, repeat. Each try is better than the last, and near the note it closes in very fast.",
    [
        md("""
## The equation
For a perfect gas (gamma = 1.4) the area ratio A/A* = (1/M) ((1 + 0.2 M^2) / 1.2)^3. Given A/A* = 2, find M. There is no algebraic inverse; Newton's method uses the slope to step towards the root: M_new = M - f(M) / f'(M)."""),
        code('''
from jetlab.gasdyn import area_ratio, d_area_ratio
M = np.linspace(0.1, 3.5, 400)
plt.plot(M, area_ratio(M)); plt.axhline(2, color="gray"); plt.ylim(0, 6)
plt.xlabel("Mach"); plt.ylabel("A / A*"); plt.title("two answers for every A/A* > 1"); plt.show()'''),
        code('''
def my_newton(f, df, x, tol=1e-10, maxit=30):
    hist = [x]
    for _ in range(maxit):
        step = f(x) / df(x)
        x = x - step
        hist.append(x)
        if abs(step) < tol:
            break
    return x, hist

g = lambda m: area_ratio(m) - 2.0
for start in (0.5, 2.0):
    root, hist = my_newton(g, d_area_ratio, start)
    print(f"start {start}:", "  ".join(f"{h:.10f}" for h in hist))'''),
        task("F07.1", "**Task 1.** The subsonic root (7 decimals)?",
             "answer = None",
             "answer = my_newton(g, d_area_ratio, 0.5)[0]",
             "**0.3059038**. Notice the digits: once close, each step roughly *doubles* the number of correct digits (quadratic convergence)."),
        task("F07.2", "**Task 2.** The supersonic root?",
             "answer = None",
             "answer = my_newton(g, d_area_ratio, 2.0)[0]",
             "**2.1971981**. The same equation; the start decides which answer you get."),
        task("F07.3", "**Task 3.** How many Newton steps from M = 2.0 until the step is below 1e-10?",
             "answer = None",
             "answer = len(my_newton(g, d_area_ratio, 2.0)[1]) - 1",
             "**5**. A bisection would need about 35 halvings for the same accuracy."),
        md("""
## Basins: where does each start end up?"""),
        code('''
starts = np.linspace(0.05, 4.0, 400)
ends = []
for s in starts:
    try:
        r, _ = my_newton(g, d_area_ratio, s, maxit=60)
        ends.append(r if 0 < r < 10 else np.nan)
    except (ZeroDivisionError, OverflowError, FloatingPointError):
        ends.append(np.nan)
plt.plot(starts, ends, ".", ms=3); plt.xlabel("starting guess"); plt.ylabel("root found"); plt.show()'''),
        md("""
## The finite-difference V
If you do not have f'(M), approximate it: (f(M + h) - f(M)) / h. Too big an h: truncation error. Too small: round-off (the computer keeps about 16 digits)."""),
        code('''
hs = 10.0 ** np.arange(-16, 0, 0.25)
true = d_area_ratio(0.6)
err = [abs((area_ratio(0.6 + h) - area_ratio(0.6)) / h - true) for h in hs]
plt.loglog(hs, err, "o-", ms=3); plt.xlabel("h"); plt.ylabel("error in the slope"); plt.show()
print("best h is about 1e%d" % round(np.log10(hs[int(np.argmin(err))])))'''),
        task("F07.4", "**Task 4.** The best step for a forward difference is about 10 to the power...?",
             "answer = None   # an integer exponent, e.g. -3",
             "answer = int(round(np.log10(hs[int(np.argmin(err))])))",
             "About **-8**: the square root of machine epsilon (2.2e-16). A *smaller* step gives a *worse* derivative below that."),
        code('''
from scipy.optimize import brentq
print("brentq:", brentq(g, 0.05, 1.0), brentq(g, 1.0, 5.0))'''),
        md("""
### Stretch: two unknowns
Newton works in many dimensions: x_new = x - J^(-1) F(x), with J the Jacobian matrix. A toy compressor-turbine match: find speed n and pressure ratio p where compressor work equals turbine work and flows match."""),
        code('''
def F(x):
    n, p = x
    return np.array([p - (1 + 1.5 * n ** 2),          # compressor characteristic
                     0.8 * p - 2.5 * n])               # turbine flow capacity
def J(x):
    n, p = x
    return np.array([[-3 * n, 1.0], [-2.5, 0.8]])
x = np.array([1.0, 2.0])
for k in range(8):
    x = x - np.linalg.solve(J(x), F(x))
print("match point n, p =", x, " residual", F(x))'''),
    ],
    ["`jetlab.numerics.newton`, `bisect`, `deriv`; `jetlab.gasdyn.area_ratio`, `mach_from_area_ratio`"],
    "Module T (turbines and nozzles) and module C (cycle matching) solve systems like this all day.",
)

# ---------------------------------------------------------------------------
notebook(
    "F08_optimise_gradient_adjoint", "Optimisation: downhill, swarms and the adjoint", "Advanced", "f13", 60,
    "Out of a billion possible engines, which is best?",
    "Walking downhill in fog: you cannot see the valley, only the slope under your feet. Steepest is not always fastest, and a wall (a limit) may stop you before the bottom.",
    [
        md("""
## One variable: fan diameter
A bigger fan wastes less jet power but weighs and drags more. A toy cost: f(D) = <<A2>> / D^2 + <<K4>> D. The first term is my wasted jet power at cruise (my cruise thrust, density and speed); the second is a toy weight-and-drag penalty, set so that the best diameter is my own fan."""),
        code('''
f = lambda D: <<A2>> / D ** 2 + <<K4>> * D
df = lambda D: -2 * <<A2>> / D ** 3 + <<K4>>
D = 2.0; path = [D]
for _ in range(25):
    D -= 0.6 * df(D); path.append(D)
Ds = np.linspace(2, 4, 200)
plt.plot(Ds, f(Ds)); plt.plot(path, [f(p) for p in path], "o-", ms=3); plt.xlabel("D (m)"); plt.ylabel("cost"); plt.show()
print(f"gradient descent ends at D = {D:.4f} m")'''),
        task("F08.1", "**Task 1.** The best diameter, exactly (set the derivative to zero)?",
             "answer = None",
             "answer = (2 * <<A2>> / <<K4>>) ** (1 / 3)",
             "D^3 = <<A2x2>> / <<K4>>, so D = **<<dopt>> m**: my own fan. My designers sat me at the bottom of the valley."),
        task("F08.2", "**Task 2.** The cost at that best diameter?",
             "answer = None",
             "answer = f((2 * <<A2>> / <<K4>>) ** (1 / 3))",
             "**<<fopt>>**. Near the optimum the curve is flat: 10 cm either way costs very little. That flatness is why engineers can afford to respect other limits."),
        md("""
## Two variables: diameter and pressure ratio
x in [0, 1] maps to D = <<td0>> + <<tdk>>x m; y in [0, 1] maps to overall pressure ratio 20 + 50y. The landscape has a long, narrow, tilted valley and a small false dip. Same formula as the web page."""),
        code('''
def land(x, y):
    dx, dy = x - 0.8, y - 0.55
    c, s = np.cos(np.radians(35)), np.sin(np.radians(35))
    u, v = dx * c + dy * s, -dx * s + dy * c
    return 100 + 14 * u * u + 140 * v * v - 4 * np.exp(-((x - 0.3) ** 2 + (y - 0.2) ** 2) / 0.012)

def grad(x, y, h=1e-6):
    return np.array([(land(x + h, y) - land(x - h, y)) / (2 * h), (land(x, y + h) - land(x, y - h)) / (2 * h)])

def descend(p, alpha, momentum=0.0, steps=300, wall=None):
    p = np.array(p, float); v = np.zeros(2); path = [p.copy()]
    for _ in range(steps):
        v = momentum * v - alpha * grad(*p)
        p = p + v
        if wall is not None:
            p[0] = min(p[0], wall)
        path.append(p.copy())
    return np.array(path)

X, Y = np.meshgrid(np.linspace(0, 1, 200), np.linspace(0, 1, 200))
plt.contour(X, Y, land(X, Y), levels=40, linewidths=0.6)
for a, m, lab in ((0.006, 0.0, "steepest, big step"), (0.002, 0.8, "with momentum")):
    pth = descend([0.1, 0.9], a, m)
    plt.plot(pth[:, 0], pth[:, 1], ".-", ms=2, label=lab)
plt.xlabel("x (diameter)"); plt.ylabel("y (pressure ratio)"); plt.legend(); plt.show()'''),
        md("""
With a big step, steepest descent zig-zags across the valley: steepest is not fastest. Momentum smooths it. Now SciPy's quasi-Newton method, BFGS, and a bound for the wing: D <= <<wing>> m means x <= 0.7."""),
        code('''
from scipy.optimize import minimize
free = minimize(lambda z: land(*z), [0.1, 0.9], method="BFGS")
walled = minimize(lambda z: land(*z), [0.1, 0.9], method="L-BFGS-B", bounds=[(0, 0.7), (0, 1)])
for name, r in (("free", free), ("D <= <<wing>> m", walled)):
    print(f"{name:11s} D = {<<td0>> + <<tdk>> * r.x[0]:.2f} m, OPR = {20 + 50 * r.x[1]:.1f}, index = {r.fun:.2f}, evaluations = {r.nfev}")'''),
        task("F08.3", "**Task 3.** The best fuel-burn index with the wing limit D <= <<wing>> m?",
             "answer = None",
             "answer = walled.fun",
             "**100.20**, at D = <<wing>> m and OPR 44.5: the best design sits on the limit, and the pressure ratio shifts to compensate. Constrained optima usually live on a wall."),
        md("""
## A swarm (evolutionary search)
No gradients: keep the best 8 of 24, scatter 16 children around them, shrink the scatter, repeat."""),
        code('''
rng = np.random.default_rng(3)
pop = rng.random((24, 2)); spread = 0.12; tested = 0
for gen in range(12):
    score = land(pop[:, 0], pop[:, 1]); tested += len(pop)
    best = pop[np.argsort(score)[:8]]
    kids = best[rng.integers(0, 8, 16)] + rng.normal(0, spread, (16, 2))
    pop = np.clip(np.vstack([best, kids]), 0, 1); spread *= 0.85
b = pop[np.argmin(land(pop[:, 0], pop[:, 1]))]
print(f"swarm best index {land(*b):.3f} after {tested} designs tested")'''),
        md("""
## The adjoint: ten million gradients for the price of one
Suppose the cost is f = c^T u where u solves a big linear model K(x) u = b, and x has many design variables. Finite differences need one extra solve **per variable**. The adjoint solves K^T lambda = c **once**, then df/dx_i = -lambda^T (dK/dx_i) u for all i at once."""),
        code('''
import time
n, nvar = 600, 50
rng = np.random.default_rng(5)
A0 = rng.normal(size=(n, n)); K0 = A0 @ A0.T + n * np.eye(n)
dK = rng.random((nvar, n))            # dK/dx_i is diagonal: store just its diagonal
b = rng.normal(size=n); c = rng.normal(size=n)
x = rng.random(nvar)
Kx = K0 + np.diag(x @ dK)
cost = lambda K: c @ np.linalg.solve(K, b)

t0 = time.perf_counter()
u = np.linalg.solve(Kx, b); lam = np.linalg.solve(Kx.T, c)
g_adj = -(dK * (lam * u)).sum(axis=1)          # -lambda^T (dK_i) u, for every i at once
t_adj = time.perf_counter() - t0

t0 = time.perf_counter(); h = 1e-6; f0 = cost(Kx)
g_fd = np.array([(cost(Kx + np.diag(h * dK[i])) - f0) / h for i in range(nvar)]); t_fd = time.perf_counter() - t0
print(f"largest relative difference adjoint vs finite differences: {np.abs(g_adj - g_fd).max() / np.abs(g_adj).max():.1e}")
print(f"adjoint: 2 solves, {t_adj * 1e3:.1f} ms   finite differences: {nvar + 1} solves, {t_fd * 1e3:.1f} ms")'''),
        task("F08.4", "**Task 4.** How many linear solves does the adjoint gradient need, for any number of design variables?",
             "answer = None",
             "answer = 2",
             "**2**: one for u, one for lambda. With 10 million variables (every surface point of a blade) finite differences are hopeless; the adjoint costs the same as with 50. That is how modern blades are shaped."),
    ],
    ["`descend()` with momentum and a wall; a 16-child evolutionary loop; an adjoint gradient check"],
    "Module C13 optimises the cycle; module N13 shapes blades with adjoint CFD.",
)

# ---------------------------------------------------------------------------
notebook(
    "F09_stress_tensor_mohr", "Tensors: stress at a point, Mohr's circle", "Graduate", "f11", 50,
    "What does my metal feel, at one point inside?",
    "Sand looks smooth from far away. Zoom in and every grain is pushed and dragged by its neighbours. Stress is the smooth, far-away description of all that pushing.",
    [
        md("""
## A stress matrix
In 2D, sigma = [[sx, t], [t, sy]]. At a fan blade's root, worked as titanium: sx = <<sx>> MPa (pull), sy = 0, shear t = 60 MPa. (ESN 011's own blades are carbon fibre: layers, with no single yield strength.) Turn the little cube by theta: the stress on the new faces is **Q sigma Q^T**."""),
        code('''
sig = np.array([[<<sx>>, 60.0], [60.0, 0.0]])
def rotate(sig, deg):
    th = np.radians(deg)
    Q = np.array([[np.cos(th), np.sin(th)], [-np.sin(th), np.cos(th)]])
    return np.einsum("ik,kl,jl->ij", Q, sig, Q)     # the same as Q @ sig @ Q.T
for d in (0, <<thp>>, 45):
    print(d, "degrees:\\n", np.round(rotate(sig, d), 2))'''),
        task("F09.1", "**Task 1.** The largest principal stress, in MPa (`np.linalg.eigh`)?",
             "answer = None",
             "vals, vecs = np.linalg.eigh(sig)\nanswer = vals.max()",
             "**237.6 MPa**. At the principal angle the shear vanishes and only pure pulls remain: the eigenvalues of the stress matrix."),
        task("F09.2", "**Task 2.** The maximum shear stress (radius of Mohr's circle)?",
             "answer = None",
             "answer = np.sqrt(((sig[0, 0] - sig[1, 1]) / 2) ** 2 + sig[0, 1] ** 2)",
             "**126.4 MPa**, on faces at 45 degrees to the principal ones."),
        task("F09.3", "**Task 3.** The principal angle, in degrees?",
             "answer = None",
             "answer = np.degrees(0.5 * np.arctan2(2 * sig[0, 1], sig[0, 0] - sig[1, 1]))",
             "**14.2 degrees**. On Mohr's circle it shows as 28.3 degrees: the circle doubles every angle."),
        code('''
th = np.linspace(0, 180, 361)
pts = np.array([[rotate(sig, d)[0, 0], rotate(sig, d)[0, 1]] for d in th])
plt.plot(pts[:, 0], pts[:, 1]); plt.gca().set_aspect("equal")
plt.xlabel("normal stress (MPa)"); plt.ylabel("shear (MPa)"); plt.title("Mohr's circle: every face, one picture"); plt.show()'''),
        task("F09.4", "**Task 4.** The von Mises stress (what most metals care about), in MPa?",
             "answer = None",
             "sx, sy, t = sig[0, 0], sig[1, 1], sig[0, 1]\nanswer = np.sqrt(sx ** 2 - sx * sy + sy ** 2 + 3 * t ** 2)",
             "**245.6 MPa**. Compare it with the material's yield strength divided by a safety factor."),
        md("""
## Spinning ring and disc
A thin ring spinning at rim speed U carries hoop stress sigma = rho U^2, whatever its size. A solid disc (plane stress, Poisson ratio nu) has radial and hoop stress varying with radius:

sigma_r = (3 + nu)/8 rho w^2 (b^2 - r^2),  sigma_theta = rho w^2 /8 ((3 + nu) b^2 - (1 + 3 nu) r^2)"""),
        task("F09.5", "**Task 5.** A nickel ring (rho = 8,200 kg/m^3) at r = 0.3 m spinning at 10,500 rpm: hoop stress in MPa?",
             "answer = None",
             "U = 10500 * 2 * np.pi / 60 * 0.3\nanswer = 8200 * U ** 2 / 1e6",
             "U = 329.9 m/s, so rho U^2 = **892 MPa**: near what the best disc alloys can take. Rim speed, not size, sets the stress."),
        code('''
rho, w, b, nu = 8200.0, 10500 * 2 * np.pi / 60, 0.3, 0.3
r = np.linspace(0, b, 100)
sr = (3 + nu) / 8 * rho * w ** 2 * (b ** 2 - r ** 2) / 1e6
st = rho * w ** 2 / 8 * ((3 + nu) * b ** 2 - (1 + 3 * nu) * r ** 2) / 1e6
plt.plot(r * 1000, sr, label="radial"); plt.plot(r * 1000, st, label="hoop"); plt.axhline(892, ls="--", c="gray", label="thin ring")
plt.xlabel("radius (mm)"); plt.ylabel("MPa"); plt.legend(); plt.show()'''),
    ],
    ["`rotate(sigma, deg)` with einsum; principal stresses; von Mises"],
    "Modules S1 and S2 (structures) use these on discs, blades and casings.",
)

# ---------------------------------------------------------------------------
notebook(
    "F10_heat_equation_fft", "PDEs: heat soaking into a wall, and Fourier", "Graduate", "f12", 60,
    "How fast does heat soak into my turbine wall, and why does a sharp edge ring?",
    "A drop of ink in still water spreads quickly at first, then slowly; twice as far takes four times as long.",
    [
        md("""
## The heat equation
dT/dt = alpha d^2T/dx^2. A wall 0.1 m thick at 20 degC; both faces jump to 600 degC. Explicit finite differences: T_i(new) = T_i + r (T_(i+1) - 2 T_i + T_(i-1)), with r = alpha dt / dx^2."""),
        code('''
L, alpha, n = 0.1, 4e-6, 51
x = np.linspace(0, L, n); dx = x[1] - x[0]
def ftcs(r, t_end):
    dt = r * dx ** 2 / alpha; T = np.full(n, 20.0); T[0] = T[-1] = 600.0; t = 0.0
    while t < t_end - 1e-9:
        T[1:-1] = T[1:-1] + r * (T[2:] - 2 * T[1:-1] + T[:-2]); t += dt
    return T
for tt in (20, 100, 253, 600):
    plt.plot(x * 1000, ftcs(0.4, tt), label=f"{tt} s")
plt.xlabel("x (mm)"); plt.ylabel("T (degC)"); plt.legend(); plt.show()'''),
        task("F10.1", "**Task 1.** The slowest time constant tau = L^2 / (pi^2 alpha), in seconds?",
             "answer = None",
             "answer = L ** 2 / (np.pi ** 2 * alpha)",
             "**253 s**. Twice as thick, four times as long: time goes as thickness squared."),
        md("""
## The Fourier series answer
The exact solution is a sum of sine modes, each decaying at its own rate: mode n decays as exp(-n^2 t / tau)."""),
        code('''
def exact_centre(t, terms=200):
    tau = L ** 2 / (np.pi ** 2 * alpha)
    s = sum(4 / (k * np.pi) * np.sin(k * np.pi / 2) * np.exp(-k * k * t / tau) for k in range(1, terms, 2))
    return 600 - 580 * s
print(f"exact centre at t = tau: {exact_centre(253.3):.1f} degC, finite differences: {ftcs(0.4, 253.3)[n // 2]:.1f} degC")'''),
        task("F10.2", "**Task 2.** The centre temperature after one time constant, in degC?",
             "answer = None",
             "answer = exact_centre(L ** 2 / (np.pi ** 2 * alpha))",
             "**328 degC**. After one tau the high modes are long gone; only the first, slowest one is left."),
        md("""
## Break it
Try r = 0.45, 0.5, 0.52, 0.6."""),
        code('''
fig, ax = plt.subplots()
for r in (0.45, 0.5, 0.52, 0.6):
    T = ftcs(r, 120.0)
    ax.plot(x * 1000, np.clip(T, -500, 1500), label=f"r = {r}")
ax.set_xlabel("x (mm)"); ax.legend(); plt.show()'''),
        task("F10.3", "**Task 3.** The largest stable r?",
             "answer = None",
             "answer = 0.5",
             "**0.5**. Above it the highest-frequency (saw-tooth) mode is amplified each step. It is the same story as Euler's 2 tau limit, mode by mode."),
        md("""
## FFT, filter, rebuild, and Gibbs
A square wave (a sharp edge) rebuilt from N sine waves always overshoots by about 9% of the jump, however many you use."""),
        code('''
xs = np.linspace(0, 1, 4096, endpoint=False)
sq = np.where(xs < 0.5, 1.0, -1.0)
F = np.fft.rfft(sq)
over = []
for N in (5, 25, 125, 625):
    G = F.copy(); G[N + 1:] = 0
    rec = np.fft.irfft(G, n=xs.size)
    over.append((rec.max() - 1) / 2 * 100)
    plt.plot(xs, rec, lw=0.8, label=f"{N} terms")
plt.xlim(0.3, 0.7); plt.legend(); plt.show(); print("overshoot % of the jump:", np.round(over, 2))'''),
        task("F10.4", "**Task 4.** The overshoot, as a percentage of the jump, with many terms?",
             "answer = None",
             "answer = over[-1]",
             "About **9%** (8.95% in the limit). More terms squeeze the ripple closer to the edge but never lower it."),
        md("""
## Spectral derivatives
For smooth periodic functions, differentiating in Fourier space (multiply by i k) is astonishingly accurate: error falls like e^(-cN), against N^-2 for second-order differences."""),
        code('''
Ns = np.array([8, 16, 32, 64, 128])
e_sp, e_fd = [], []
for N in Ns:
    xx = np.linspace(0, 2 * np.pi, N, endpoint=False); u = np.exp(np.sin(xx)); du = np.cos(xx) * u
    k = np.fft.fftfreq(N, 1 / N)
    e_sp.append(np.abs(np.real(np.fft.ifft(1j * k * np.fft.fft(u))) - du).max())
    h = xx[1] - xx[0]; e_fd.append(np.abs((np.roll(u, -1) - np.roll(u, 1)) / (2 * h) - du).max())
plt.semilogy(Ns, e_sp, "o-", label="spectral"); plt.semilogy(Ns, e_fd, "s-", label="2nd-order differences")
plt.xlabel("N points"); plt.ylabel("max error"); plt.legend(); plt.show()'''),
        md("""
### Stretch: Chebyshev
For non-periodic problems, use Chebyshev points and the differentiation matrix of Trefethen, *Spectral Methods in MATLAB* (SIAM, 2000), chapter 6; it ports to NumPy in a dozen lines."""),
    ],
    ["An explicit heat-equation solver with a stability check; an FFT filter; a spectral derivative"],
    "Module H (heat transfer) cools turbine blades with these; module T12 uses spectral ideas for unsteady flow.",
)

# ---------------------------------------------------------------------------
notebook(
    "F11_capstone_fan_blade_review", "Apply it: the fan-blade design review", "Intermediate to Advanced", "all", 60,
    "Marketing wants a bigger version of me: a 3.4 m fan. Will the new blade pass its design review?",
    "A design review is a checklist where every line is a calculation you can defend. You are the reviewer.",
    [
        md("""
## The variant's data plate
fan diameter 3.40 m; 16 blades; take-off fan speed 2,300 rpm; fan-face air speed 175 m/s; blade mass 15 kg with centre of mass at 1.15 m; blade root area 45 cm^2, root shear 50 MPa; blade first-bending frequency at rest 52 Hz, spin stiffening S = 1.5; spool time constant 1.5 s; cruise thrust 60 kN at 35,000 ft, Mach <<MCr>>; life data beta = 3, eta = 30,000 flights; titanium fan-disc bore 120 mm wide, alpha = 2.9 mm^2/s."""),
        code('''
from jetlab.units import rpm_to_rads
D, N, ca, m_bl, r_cg = 3.40, 2300.0, 175.0, 15.0, 1.15
A_root, tau_root, f0, S, tau_spool = 45e-4, 50.0, 52.0, 1.5, 1.5
beta, eta, bore, alpha = 3.0, 30000.0, 0.120, 2.9e-6
w = rpm_to_rads(N); a0 = 340.3
sheet = []'''),
        task("F11.1a", "**Check 1 (f1).** Tip speed at take-off, m/s.",
             "answer = None",
             "U = w * D / 2\nanswer = U",
             "240.9 rad/s x 1.70 m = **409.5 m/s**, the same tip speed as the current engine: a bigger fan turns slower."),
        task("F11.1b", "... and as a Mach number at sea level.",
             "answer = None",
             "answer = w * D / 2 / a0",
             "409.5 / 340.3 = **1.20**."),
        task("F11.2a", "**Check 2 (f3).** The Mach number of the wind the tip feels.",
             "answer = None",
             "U = w * D / 2\nanswer = np.hypot(U, ca) / a0",
             "sqrt(409.5^2 + 175^2) / 340.3 = **1.31**."),
        task("F11.2b", "... and its angle from the axis, degrees.",
             "answer = None",
             "answer = np.degrees(np.arctan(w * D / 2 / ca))",
             "atan(409.5 / 175) = **66.9 degrees**."),
        task("F11.3", "**Check 3 (f5).** The pull of one blade on its root, kN.",
             "answer = None",
             "F_root = m_bl * w ** 2 * r_cg\nanswer = F_root / 1000",
             "15 x 240.9^2 x 1.15 = **1,001 kN**: about 100 tonnes hanging from each blade root."),
        task("F11.4a", "**Check 4 (f11).** Root pull stress, MPa.",
             "answer = None",
             "sx = m_bl * w ** 2 * r_cg / A_root / 1e6\nanswer = sx",
             "1.001 MN / 0.0045 m^2 = **222 MPa**."),
        task("F11.4b", "... and von Mises with the 50 MPa shear (limit 300 MPa).",
             "answer = None",
             "answer = np.sqrt(sx ** 2 + 3 * tau_root ** 2)",
             "sqrt(222.4^2 + 3 x 50^2) = **239 MPa**, under 300: **pass**."),
        task("F11.5a", "**Check 5 (f6).** At what rpm does the blade's note meet the 2-per-turn line?",
             "answer = None",
             "N2 = 60 * f0 / np.sqrt(4 - S)\nanswer = N2",
             "60 x 52 / sqrt(2.5) = **1,973 rpm**, inside the running range (to 2,300): **fail**."),
        task("F11.5b", "... what at-rest frequency puts that crossing 10% above the range?",
             "answer = None",
             "answer = 1.1 * N / 60 * np.sqrt(4 - S)",
             "f0 = (1.1 x 2,300 / 60) x sqrt(2.5) = **66.7 Hz**. Action: stiffen the blade to at least 67 Hz at rest."),
        task("F11.6a", "**Check 6 (f4, f8).** With tau = 1.5 s, seconds from 25% fan speed to 95% thrust, on the simple curve, with thrust as speed to the power 2.4? (Rule: 5 s.)",
             "answer = None",
             "N95 = 100 * 0.95 ** (1 / 2.4)\nanswer = -tau_spool * np.log((100 - N95) / 75)",
             "**5.35 s**: **fail**."),
        task("F11.6b", "... what idle fan speed (%) would make it pass?",
             "answer = None",
             "from scipy.optimize import brentq\nt95 = lambda N0: -tau_spool * np.log((100 - N95) / (100 - N0))\nanswer = brentq(lambda N0: t95(N0) - 5.0, 10, 95)",
             "**40.7%** (about a tenth of the thrust). Real engines do exactly this: a higher *approach idle* when landing, so a go-around spools fast enough."),
        task("F11.7", "**Check 7 (f7).** Retirement life for a 1-in-1,000 chance of failure, flights.",
             "answer = None",
             "answer = eta * (-np.log(1 - 0.001)) ** (1 / beta)",
             "**3,000 flights**: pass with action (life-limit, inspect to extend)."),
        task("F11.8a", "**Check 8 (f13, f2).** Cost <<capA>> / D^2 + <<K4>> D (MW): the variant's wasted jet power plus the same size penalty as F08. Best diameter?",
             "answer = None",
             "cost = lambda d: <<capA>> / d ** 2 + <<K4>> * d\nDopt = (2 * <<capA>> / <<K4>>) ** (1 / 3)\nanswer = Dopt",
             "**<<capdopt>> m**."),
        task("F11.8b", "... how many kW does choosing 3.4 m cost?",
             "answer = None",
             "answer = (cost(3.4) - cost(Dopt)) * 1000",
             "About **<<capcost>> kW**, <<cappct>>% of the total: the optimum is flat, so 3.4 m passes."),
        task("F11.9a", "**Check 9 (f12).** The bore's thermal time constant, seconds.",
             "answer = None",
             "tau_th = bore ** 2 / (np.pi ** 2 * alpha)\nanswer = tau_th",
             "0.12^2 / (pi^2 x 2.9e-6) = **503 s**."),
        task("F11.9b", "... and minutes until settled (three time constants).",
             "answer = None",
             "answer = 3 * tau_th / 60",
             "**25 minutes** of thermal soak before clearance checks."),
        md("""
## The sign-off sheet
When your numbers are in, the cell below assembles the review as plain text (the same sheet as the web page)."""),
        code('''
import datetime
U = w * D / 2; F_root = m_bl * w ** 2 * r_cg; sx = F_root / A_root / 1e6
vm = np.sqrt(sx ** 2 + 3 * tau_root ** 2); N2 = 60 * f0 / np.sqrt(4 - S)
N95 = 100 * 0.95 ** (1 / 2.4); t95 = -tau_spool * np.log((100 - N95) / 75)
life = eta * (-np.log(0.999)) ** (1 / beta); Dopt = (2 * <<capA>> / <<K4>>) ** (1 / 3)
tau_th = bore ** 2 / (np.pi ** 2 * alpha)
lines = [
    f"1 Tip speed {U:.0f} m/s (Mach {U / a0:.2f}), same as the current engine.             PASS",
    f"2 Relative tip Mach {np.hypot(U, ca) / a0:.2f} at {np.degrees(np.arctan(U / ca)):.0f} deg.                              PASS",
    f"3 Root load {F_root / 1e3:,.0f} kN per blade, about {F_root / 9.81 / 1e3:.0f} tonnes.                  PASS",
    f"4 Von Mises {vm:.0f} MPa against a 300 MPa limit.                          PASS",
    f"5 2-per-turn resonance at {N2:,.0f} rpm, inside the range. Stiffen to 67 Hz.  FAIL, ACTION",
    f"6 {t95:.1f} s from normal idle. Hold approach idle at 41% fan speed.         FAIL, ACTION",
    f"7 Life limit {life:,.0f} flights; inspect to extend.                         PASS, ACTION",
    f"8 3.4 m is within 1% of the optimum ({Dopt:.2f} m).                         PASS",
    f"9 Allow {3 * tau_th / 60:.0f} minutes of thermal soak before clearance checks.        PASS, ACTION",
]
print("Design review: 3.4 m fan blade\\n" + "=" * 31)
print("\\n".join(lines))
print("\\nActions required: stiffen the blade (check 5); raise approach idle (check 6).")
print(f"Reviewed by: you        Date: {datetime.date.today():%d %B %Y}")'''),
    ],
    ["A complete, reproducible design review built only from `jetlab` and NumPy"],
    "Your portfolio: every later module ends with a review like this one, on a bigger part of the engine.",
)


# ---------------------------------------------------------------------------
def build(nbdef, solved):
    cells = []
    head = (f"# {nbdef['name'].split('_')[0]} · {nbdef['title']}\n\n"
            f"**Level:** {nbdef['level']} · **Tools:** {nbdef['tools']} · **Time:** about {nbdef['minutes']} min"
            + (" · **Worked solutions**" if solved else "") + "\n\n"
            f"> **The engine asks:** *{nbdef['question']}*\n>\n> {nbdef['analogy']}\n\n"
            "Tasks are numbered. Each ends with `check(\"Fxx.n\", answer)` for instant feedback; a worked solution "
            "sits under **Show a worked solution**, collapsed, so you can try first."
            + ("\n\nThis is the **solutions** copy: every task cell is filled in." if solved else ""))
    cells.append(nbf.v4.new_markdown_cell(head))
    cells.append(nbf.v4.new_code_cell(SETUP))
    for c in nbdef["cells"]:
        if c[0] == "md":
            cells.append(nbf.v4.new_markdown_cell(c[1]))
        elif c[0] == "code":
            cells.append(nbf.v4.new_code_cell(c[1]))
        else:
            _, tid, prompt, stub, sol, why = c
            cells.append(nbf.v4.new_markdown_cell(prompt))
            body = sol if solved else stub
            cells.append(nbf.v4.new_code_cell(f"{body}\ncheck(\"{tid}\", answer)"))
            cells.append(nbf.v4.new_markdown_cell(
                "<details><summary>Show a worked solution</summary>\n\n"
                f"```python\n{sol}\n```\n\n{why}\n\n</details>"))
    tail = ("## What you built\n\n" + "\n".join(f"- {b}" for b in nbdef["built"]) +
            "\n\n## Where this goes next\n\n" + nbdef["nxt"])
    cells.append(nbf.v4.new_markdown_cell(tail))
    nb = nbf.v4.new_notebook(cells=cells)
    nb.metadata["kernelspec"] = {"display_name": "Python 3", "language": "python", "name": "python3"}
    nb.metadata["language_info"] = {"name": "python"}
    return nb


def main(execute=False):
    (HERE / "solutions").mkdir(exist_ok=True)
    paths = []
    for d in NOTEBOOKS:
        for solved, folder in ((False, HERE), (True, HERE / "solutions")):
            p = folder / f"{d['name']}.ipynb"
            nbf.write(build(d, solved), p)
            paths.append(p)
    print(f"wrote {len(paths)} notebooks")
    if execute:
        import time

        from nbclient import NotebookClient
        for p in paths:
            nb = nbf.read(p, as_version=4)
            t0 = time.time()
            NotebookClient(nb, timeout=120, kernel_name="python3", resources={"metadata": {"path": str(p.parent)}}).execute()
            outs = "".join(o.get("text", "") for c in nb.cells if c.cell_type == "code" for o in c.get("outputs", []))
            solved = p.parent.name == "solutions"
            wrong = outs.count("Not quite") + (outs.count("in place of None") if solved else 0)
            if solved:
                nbf.write(nb, p)   # the solutions keep their outputs; the exercises stay clean
            print(f"ran {p.relative_to(HERE)} in {time.time() - t0:.1f} s" + (f"  ({outs.count('Right.')} right, {wrong} not right)" if solved else ""))
            if solved and wrong:
                raise SystemExit(f"{p.name}: a worked solution failed its own check")


if __name__ == "__main__":
    main(execute="--execute" in sys.argv)
