"""Thermocouple + pressure rig logger (module 10, concept k13).

Needs: pyserial (pip install pyserial) to talk to a real Arduino, plus numpy and matplotlib.
       --simulate needs no pyserial and no hardware.

    python logger.py                                  # lists serial ports and exits
    python logger.py --port COM5 --out log.csv        # Windows
    python logger.py --port /dev/ttyACM0 --out log.csv --seconds 120     # Linux / macOS (/dev/cu.usbmodem...)
    python logger.py --simulate session --out my_log.csv                 # a whole virtual lab session, in real time
    python logger.py --simulate plunge --fast --no-plot --out test.csv   # instantly, no window

While logging, type a note and press Enter (e.g. "ice", "boil", "syringe 40") and it's written into the 'mark'
column of the next row. That's how you find each experiment in the log later. Ctrl-C stops and closes the file cleanly.

Simulated scenarios: room, ice, boil, plunge, dryer, heatgun, syringe, session (all of them in a row, about 11 minutes).
The simulator behaves like the real rig: a 0.25 °C converter step, a little noise, a probe time constant that depends on
what it's in, a slightly wrong calibration you have to find, and an MPX5700-style pressure reading through a 10-bit ADC.

Columns written: wall_time (ISO), t_s (Arduino clock, s), tc_C, cj_C (cold junction), p_kPa, mark
"""
from __future__ import annotations

import argparse
import csv
import math
import queue
import random
import sys
import threading
import time
from datetime import datetime

BAUD = 115200


# ----------------------------------------------------------------------------------------------
# The virtual rig
# ----------------------------------------------------------------------------------------------
class VirtualRig:
    """Produces the same text lines the Arduino sketch prints, at 10 Hz."""

    # probe time constants (s) for a bare glass-fibre bead, by what it's sitting in
    TAU = {"still air": 9.0, "air jet": 1.6, "hot jet": 1.2, "water": 0.25, "ice": 0.3}

    def __init__(self, scenario: str, seed: int = 1, altitude_m: float = 200.0):
        self.rng = random.Random(seed)
        self.dt = 0.1
        self.t = 0.0
        self.room = 22.0
        self.T = self.room                         # true junction temperature
        self.cj = 23.4                             # the board warms up slightly
        self.gain = 1.0 + self.rng.uniform(-0.012, 0.012)       # the calibration you must find
        self.offset = self.rng.uniform(-1.2, 1.2)
        self.p_amb = 101.325 * (1 - 2.25577e-5 * altitude_m) ** 5.25588   # standard atmosphere, kPa
        self.p_amb += self.rng.uniform(-1.5, 1.5)                         # today's weather
        self.t_boil = self.boiling_point(self.p_amb)
        self.syringe = None                         # (V0, V, Vdead, P, gas temperature excess)
        self.plan = self._plan(scenario)
        self.step_i = 0
        self.step_t = 0.0

    @staticmethod
    def boiling_point(p_kpa: float) -> float:
        """Antoine equation for water (1 to 100 °C range)."""
        mmhg = p_kpa * 760 / 101.325
        return 1730.63 / (8.07131 - math.log10(mmhg)) - 233.426

    def _plan(self, s):
        room = [("still air", self.room, 60, "room")]
        ice = [("ice", 0.0, 90, "ice"), ("still air", self.room, 40, "out of ice")]
        boil = [("water", None, 90, "boil"), ("still air", self.room, 70, "out of boil")]
        plunge = [("still air", self.room, 20, None), ("water", None, 25, "plunge"), ("still air", self.room, 50, "out")]
        dryer = [("air jet", 78.0, 50, "dryer on"), ("still air", self.room, 50, "dryer off")]
        heatgun = [("hot jet", 320.0, 40, "heat gun on"), ("still air", self.room, 80, "heat gun off")]
        syringe = [("syringe", self.room, 165, "syringe")]
        plans = {"room": room, "ice": [("still air", self.room, 10, None)] + ice,
                 "boil": [("still air", self.room, 10, None)] + boil, "plunge": plunge,
                 "dryer": [("still air", self.room, 10, None)] + dryer,
                 "heatgun": [("still air", self.room, 10, None)] + heatgun,
                 "syringe": [("still air", self.room, 5, None)] + syringe,
                 "session": room + ice + boil + plunge + dryer + syringe}
        if s not in plans:
            raise SystemExit(f"unknown scenario {s!r}; choose from {', '.join(plans)}")
        return plans[s]

    def finished(self):
        return self.step_i >= len(self.plan)

    def next_line(self):
        """Advance 0.1 s; return (line, mark) like the Arduino would print it."""
        medium, T_env, dur, mark = self.plan[self.step_i]
        mark_out = mark if self.step_t == 0.0 else None
        if T_env is None:
            T_env = self.t_boil
        tau = self.TAU.get(medium, 9.0)
        self.T += (T_env - self.T) * (1 - math.exp(-self.dt / tau))
        self.cj += (24.5 - self.cj) * self.dt / 600 + self.rng.gauss(0, 0.004)
        p = self.p_amb
        if medium == "syringe":
            p = self._syringe_step()
        self.t += self.dt
        self.step_t += self.dt
        if self.step_t >= dur - 1e-9:
            self.step_i += 1
            self.step_t = 0.0
            self.syringe = None
        reading = self.gain * self.T + self.offset + self.rng.gauss(0, 0.15)
        reading = round(reading * 4) / 4                                       # MAX31855: 0.25 °C steps
        # MPX5700AP through a 10-bit ADC, 16 samples averaged (noise dithers the steps a little)
        v = 5.0 * (0.0012858 * p + 0.04)
        adc = sum(min(1023, max(0, round((v + self.rng.gauss(0, 0.006)) / 5.0 * 1023))) for _ in range(16)) / 16
        p_read = ((adc * 5.0 / 1023) / 5.0 - 0.04) / 0.0012858
        line = f"{int(self.t * 1000)},{reading:.2f},{self.cj:.2f},{p_read:.1f}"
        return line, mark_out

    def _syringe_step(self):
        """60 ml syringe on the sensor through a tube: 60 -> 30 ml in 5 ml steps every 8 s, then back."""
        if self.syringe is None:
            self.syringe = {"V": 60.0, "Vd": 4.2, "n": self.p_amb * (60.0 + 4.2), "heat": 0.0, "k": 0}
        s = self.syringe
        k = int(self.step_t // 8)
        vols = [60, 55, 50, 45, 40, 35, 30, 30, 30, 30, 30, 35, 40, 45, 50, 55, 60, 60, 60, 60]
        target = vols[min(k, len(vols) - 1)]
        if k != s["k"]:
            dV = target - s["V"]
            s["heat"] += -dV * 0.9                                   # quick squeeze warms the gas a little
            s["k"] = k
            s["V"] = target
        s["heat"] *= math.exp(-self.dt / 3.0)                        # ...and it cools back in a few seconds
        p = s["n"] / (s["V"] + s["Vd"])
        s["n"] *= 1 - 0.0004 * self.dt * max(0.0, p / self.p_amb - 1)          # a tiny leak when squeezed
        return p * (1 + s["heat"] / 293.0)


# ----------------------------------------------------------------------------------------------
# Sources of lines
# ----------------------------------------------------------------------------------------------
def list_ports():
    try:
        from serial.tools import list_ports as lp
    except ImportError:
        print("pyserial isn't installed: pip install pyserial   (or try --simulate session)")
        return
    ports = list(lp.comports())
    if not ports:
        print("No serial ports found. Is the Arduino plugged in (and is it a data cable, not charge-only)?")
    for p in ports:
        print(f"  {p.device:20s} {p.description}")
    print("\nThen run:  python logger.py --port <one of the above> --out log.csv     (or --simulate session)")


def serial_lines(port):
    import serial  # pyserial
    with serial.serial_for_url(port, BAUD, timeout=1) as ser:
        time.sleep(2.0)                     # opening the port resets most Arduinos; give it a moment
        ser.reset_input_buffer()
        while True:
            raw = ser.readline()
            if raw:
                yield raw.decode("ascii", errors="replace").strip(), None


def sim_lines(scenario, fast, seed):
    rig = VirtualRig(scenario, seed=seed)
    yield "ms,tc_C,cj_C,p_kPa", None
    while not rig.finished():
        line, mark = rig.next_line()
        if not fast:
            time.sleep(rig.dt)
        yield line, mark


def stdin_marks(q):
    for line in sys.stdin:
        q.put(line.strip())


# ----------------------------------------------------------------------------------------------
# Main
# ----------------------------------------------------------------------------------------------
def main(argv=None):
    ap = argparse.ArgumentParser(description="Log the k13 thermocouple + pressure rig to CSV, with a live plot.")
    ap.add_argument("--port", help="serial port, e.g. COM5 or /dev/ttyACM0 (omit to list ports)")
    ap.add_argument("--out", default="log.csv", help="CSV file to write (default log.csv)")
    ap.add_argument("--seconds", type=float, default=None, help="stop after this many seconds")
    ap.add_argument("--simulate", metavar="SCENARIO", help="no hardware: room, ice, boil, plunge, dryer, heatgun, syringe, session")
    ap.add_argument("--fast", action="store_true", help="with --simulate: don't wait in real time")
    ap.add_argument("--no-plot", action="store_true", help="don't open the live plot")
    ap.add_argument("--seed", type=int, default=1, help="with --simulate: which virtual probe (its calibration error)")
    a = ap.parse_args(argv)

    if not a.port and not a.simulate:
        list_ports()
        return 0
    lines = sim_lines(a.simulate, a.fast, a.seed) if a.simulate else serial_lines(a.port)

    marks: queue.Queue[str] = queue.Queue()
    if sys.stdin is not None and sys.stdin.isatty():
        threading.Thread(target=stdin_marks, args=(marks,), daemon=True).start()
        print("Logging. Type a note + Enter to mark the log; Ctrl-C to stop.")

    plot = None
    if not a.no_plot:
        import matplotlib
        import matplotlib.pyplot as plt
        if matplotlib.get_backend().lower() != "agg":
            plt.ion()
            fig, (ax1, ax2) = plt.subplots(2, 1, sharex=True, figsize=(9, 5.5))
            (l1,) = ax1.plot([], [], color="#ff9a3c", lw=1.5)
            (l2,) = ax2.plot([], [], color="#3f9cff", lw=1.5)
            ax1.set_ylabel("thermocouple (°C)")
            ax2.set_ylabel("pressure (kPa abs)")
            ax2.set_xlabel("time (s)")
            ax1.set_title("k13 rig, live (last 120 s)")
            plot = (plt, fig, ax1, ax2, l1, l2)

    ts, tcs, ps = [], [], []
    rows = 0
    t0_wall = time.time()
    last_draw = 0.0
    with open(a.out, "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["wall_time", "t_s", "tc_C", "cj_C", "p_kPa", "mark"])
        try:
            for line, sim_mark in lines:
                if not line:
                    continue
                if line.startswith("#"):
                    print(f"  board says: {line[1:].strip()}")
                    continue
                parts = line.split(",")
                if parts[0] == "ms" or len(parts) != 4:
                    continue                           # the header line, or a garbled line after a reset
                try:
                    ms, tc, cj, p = int(parts[0]), float(parts[1]), float(parts[2]), float(parts[3])
                except ValueError:
                    continue
                mark = sim_mark or ""
                while not marks.empty():
                    mark = (mark + " " + marks.get()).strip()
                wall = datetime.fromtimestamp(t0_wall + ms / 1000) if a.simulate else datetime.now()
                w.writerow([wall.isoformat(timespec="milliseconds"), f"{ms / 1000:.3f}",
                            f"{tc:.2f}", f"{cj:.2f}", f"{p:.1f}", mark])
                rows += 1
                ts.append(ms / 1000); tcs.append(tc); ps.append(p)
                if mark:
                    print(f"  [{ms / 1000:7.1f} s] mark: {mark}")
                if plot and time.time() - last_draw > 0.2:
                    plt_, fig, ax1, ax2, l1, l2 = plot
                    k = max(0, len(ts) - 1200)
                    l1.set_data(ts[k:], tcs[k:]); l2.set_data(ts[k:], ps[k:])
                    for ax in (ax1, ax2):
                        ax.relim(); ax.autoscale_view()
                    plt_.pause(0.001)
                    last_draw = time.time()
                elapsed = ts[-1] if a.simulate else time.time() - t0_wall
                if a.seconds and elapsed >= a.seconds:
                    break
        except KeyboardInterrupt:
            print("\nStopped by you.")
    print(f"Wrote {rows} rows to {a.out}.")
    if rows:
        print(f"Last reading: {tcs[-1]:.2f} °C, {ps[-1]:.1f} kPa.")
    if plot:
        plot[0].ioff()
        plot[0].show()
    return 0


if __name__ == "__main__":
    sys.exit(main())
