"""k10kit: the small toolbox shared by the module 10 exercises.

You don't need to read this file to do the exercises. It gives you:

  task(n)        a "with" block that runs one task and, if you haven't finished it yet,
                 tells you so kindly instead of crashing.
  check(...)     a friendly assertion: a tick when you're right, "Not yet: ..." when you're not.
  make_hint(H)   turns a HINTS dictionary into a hint(n) function.
  style()        the course's chart look (night background, the module's colour language).
  show(fig)      shows a figure in a notebook; saves it to figures/ when run as a script.
  C              the colour language: C.fuel, C.limit, C.sig, C.hot, C.cold, C.ink ...

How unfinished tasks behave
---------------------------
* In Jupyter (or VS Code's interactive window) an unfinished task prints a friendly note and
  the notebook carries on, so you can skip around.
* Run as a plain script (`python ex01_spool_pid.py`) it stops at the first unfinished task
  with the same friendly note. Set the environment variable K10_KEEP_GOING=1 to carry on.
"""
from __future__ import annotations

import os
import sys
from pathlib import Path
from types import SimpleNamespace

import matplotlib

# A script run on a machine with no display must still work (tests, servers, SSH).
if "ipykernel" not in sys.modules and not os.environ.get("DISPLAY") and sys.platform.startswith("linux"):
    matplotlib.use("Agg")

import matplotlib.pyplot as plt  # noqa: E402

# --------------------------------------------------------------------------------------
# Colour language (same meanings as the module page)
# --------------------------------------------------------------------------------------
C = SimpleNamespace(
    bg="#0c0f14",        # stage
    panel="#171b22",     # bench card
    ink="#f4f1ea",       # the main thing being plotted (N2, the signal, truth)
    ink2="#c9c6bf",
    ink3="#8a8780",
    grid="#f4f1ea29",
    accent="#ff4f00",    # limits, attention, "act here" (always dashed when it is a limit)
    accent_text="#ff7a3d",
    fuel="#c9f24b",      # fuel flow, always
    sig="#b58cff",       # electrical signal / estimate / controller output (channel A)
    sig_b="#ff8fcf",     # second channel or second estimate
    oil="#c9963a",
    cold="#3f9cff",      # cold air, pressure
    warm="#8fd0ff",
    hot="#ff9a3c",       # EGT and hot gas
    hotter="#ffd9a0",
)


def style():
    """Apply the course chart style. Called automatically on import."""
    plt.rcParams.update({
        "figure.facecolor": C.bg,
        "axes.facecolor": C.panel,
        "savefig.facecolor": C.bg,
        "axes.edgecolor": C.grid,
        "axes.labelcolor": C.ink2,
        "axes.titlecolor": C.ink,
        "axes.titleweight": "bold",
        "axes.titlesize": 13,
        "axes.labelsize": 11.5,
        "axes.grid": True,
        "grid.color": "#f4f1ea",
        "grid.alpha": 0.10,
        "grid.linewidth": 0.8,
        "xtick.color": C.ink3,
        "ytick.color": C.ink3,
        "xtick.labelsize": 10.5,
        "ytick.labelsize": 10.5,
        "text.color": C.ink,
        "legend.frameon": False,
        "legend.fontsize": 10.5,
        "legend.labelcolor": C.ink2,
        "lines.linewidth": 2.0,
        "axes.prop_cycle": matplotlib.cycler(color=[C.ink, C.sig, C.cold, C.hot, C.fuel, C.sig_b, C.oil]),
        "figure.dpi": 100,
        "savefig.dpi": 110,
        "figure.figsize": (9, 4.2),
        "figure.autolayout": True,
        "axes.spines.top": False,
        "axes.spines.right": False,
    })


style()


def limit_line(ax, y=None, x=None, label=None, **kw):
    """Draw a limit the module way: dashed accent."""
    kw = {"color": C.accent, "ls": (0, (5, 4)), "lw": 1.6, **kw}
    if y is not None:
        ax.axhline(y, label=label, **kw)
    if x is not None:
        ax.axvline(x, label=label, **kw)


def label_end(ax, x, y, text, color=None, dx=0.0, dy=0.0, ha="left", **kw):
    """Label a line directly at its end (we avoid legends where we can)."""
    ax.annotate(text, (x, y), xytext=(x + dx, y + dy), color=color or C.ink2,
                fontsize=10.5, ha=ha, va="center", **kw)


# --------------------------------------------------------------------------------------
# Where are we running?
# --------------------------------------------------------------------------------------
IN_NOTEBOOK = "ipykernel" in sys.modules
KEEP_GOING = IN_NOTEBOOK or os.environ.get("K10_KEEP_GOING") == "1"


def here(file_hint: str | None = None) -> Path:
    """The folder this exercise lives in (works for scripts and notebooks)."""
    if file_hint:
        return Path(file_hint).resolve().parent
    return Path.cwd()


_FIG_DIR = None
_fig_count = 0


def show(fig=None, name: str | None = None):
    """Notebook: display. Script: save to figures/<name>.png and say where."""
    global _fig_count, _FIG_DIR
    fig = fig or plt.gcf()
    if IN_NOTEBOOK:
        plt.show()
        return
    _fig_count += 1
    if _FIG_DIR is None:
        main = sys.modules.get("__main__")
        base = Path(getattr(main, "__file__", "x")).resolve().parent if hasattr(main, "__file__") else Path.cwd()
        _FIG_DIR = base / "figures"
        _FIG_DIR.mkdir(exist_ok=True)
    stem = Path(getattr(sys.modules.get("__main__"), "__file__", "exercise")).stem
    path = _FIG_DIR / f"{stem}_{_fig_count:02d}{'_' + name if name else ''}.png"
    fig.savefig(path)
    print(f"  [figure saved: {path.relative_to(_FIG_DIR.parent)}]")
    if matplotlib.get_backend().lower() == "agg":
        plt.close(fig)


def finish():
    """At the end of a script, open every figure at once (if there is a screen)."""
    if not IN_NOTEBOOK and matplotlib.get_backend().lower() != "agg" and plt.get_fignums():
        print("Close the figure windows to finish.")
        plt.show()


# --------------------------------------------------------------------------------------
# Tasks, checks and hints
# --------------------------------------------------------------------------------------
class NotYet(Exception):
    """Raised by check() when an answer isn't right yet."""


_RESULTS: dict[str, str] = {}


class task:
    """Run one task's code. Unfinished work gives a friendly note, not a traceback.

        with task(3):
            Ku, Pu = find_ultimate_gain(...)
            check(20 < Ku < 35, f"Ku = {Ku:.1f}", f"your Ku is {Ku:.1f}; ...")
    """

    def __init__(self, n, title: str = ""):
        self.n = n
        self.title = title

    def __enter__(self):
        head = f"Task {self.n}" + (f": {self.title}" if self.title else "")
        print(f"-- {head} " + "-" * max(0, 60 - len(head)))
        self._figs = set(plt.get_fignums())
        return self

    def __exit__(self, etype, err, tb):
        if etype is None:
            _RESULTS[str(self.n)] = "done"
            return False
        if etype is NotImplementedError:
            msg = (f"Task {self.n} isn't written yet. That's fine: find the cell marked "
                   f"'# TASK {self.n}', replace the `raise NotImplementedError` with your code, "
                   f"and run it again. Stuck? Try hint({self.n}).")
        elif etype is NotYet:
            msg = f"Not yet: {err}  (hint({self.n}) may help.)"
        elif etype in (NameError, KeyError):
            msg = (f"Task {self.n} uses something that doesn't exist yet ({etype.__name__}: {err}). "
                   f"It probably comes from an earlier task you haven't finished; do that one first.")
        elif etype in (TypeError, ValueError) and "ellipsis" in str(err).lower():
            msg = f"Task {self.n} still has a `...` placeholder in it. Replace it with your code."
        else:
            return False  # a real bug: show the full traceback, it's useful
        _RESULTS[str(self.n)] = "open"
        for f in set(plt.get_fignums()) - self._figs:     # don't show half-drawn figures
            plt.close(f)
        if not KEEP_GOING:
            raise SystemExit(f"  {msg}\n\nStopped at task {self.n}. "
                             f"(Run with K10_KEEP_GOING=1 to carry on past unfinished tasks.)")
        print("  " + msg)
        print("  Carrying on with the next task.\n")
        return True


def check(ok: bool, good: str, not_yet: str):
    """A friendly assert. `good` is printed with a tick; `not_yet` explains what to look at."""
    if ok:
        print(f"  ✓ {good}")
    else:
        raise NotYet(not_yet)


def make_hint(hints: dict):
    def hint(n=None):
        if n is None:
            for k in sorted(hints):
                print(f"Task {k}: {hints[k]}\n")
            return
        print(hints.get(n, f"No hint for task {n}. Re-read the task's markdown, then the theory above it."))
    return hint


def summary():
    """Print which tasks are done."""
    if not _RESULTS:
        return
    done = sum(v == "done" for v in _RESULTS.values())
    print(f"\nTasks finished: {done} of {len(_RESULTS)}  " +
          " ".join(f"[{k}:{'ok' if v == 'done' else '..'}]" for k, v in _RESULTS.items()))
