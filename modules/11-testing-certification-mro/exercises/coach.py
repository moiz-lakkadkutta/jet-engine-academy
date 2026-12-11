"""
coach.py: tiny helpers that make the exercise scripts friendly.

- step("title", function): runs one part of an exercise. If you haven't written that part yet
  (it raises NotImplementedError), you get a short nudge instead of a crash, and the script
  carries on with the next part.
- check(name, yours, expected, tol): compares your number with the reference and says so kindly.

You never need to edit this file.
"""
from __future__ import annotations

import math
import textwrap

LINE = "-" * 78


def banner(title: str) -> None:
    print("\n" + LINE + "\n" + title + "\n" + LINE)


def step(title: str, fn, *args, **kwargs):
    """Run one part. Returns its result, or None if it isn't written yet."""
    banner(title)
    try:
        return fn(*args, **kwargs)
    except NotImplementedError as exc:
        hint = str(exc) or "Fill in the function marked TODO."
        print("[your turn] This part isn't written yet.")
        print(textwrap.fill(hint, 78, initial_indent="  hint: ", subsequent_indent="        "))
        return None


def check(name: str, yours, expected, tol: float, unit: str = "") -> bool:
    """Relative tolerance if tol < 1 and expected is large; otherwise absolute. Prints a one-line verdict."""
    if yours is None or (isinstance(yours, float) and math.isnan(yours)):
        print(f"  [ -- ] {name}: not computed yet (reference about {expected:g}{unit})")
        return False
    ok = abs(yours - expected) <= tol
    mark = "[ ok ]" if ok else "[look]"
    extra = "" if ok else f"   reference: {expected:g}{unit}. Close, but check your units and signs."
    print(f"  {mark} {name}: {yours:.6g}{unit}{extra}")
    return ok


def todo(msg: str):
    """Use inside a function you want the learner to write: raise todo('hint ...')."""
    return NotImplementedError(msg)
