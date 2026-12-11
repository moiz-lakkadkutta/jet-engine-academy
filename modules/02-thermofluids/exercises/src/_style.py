"""Course look for every Thermofluids notebook, and the shared `check` helper.

    from _style import style, check, COLD, HOT, METAL, ACCENT
    style()            # paper (light) look
    style(dark=True)   # graphite look

The palette is the page's: cold air blue, hot gas orange, metal grey, and the
temperature ramp registered as the colormap "breath" (cold blue to white-hot),
so a plot in a notebook reads exactly like the Rig on the page.

`check(name, got, want, tol)` prints "Correct" or a hint that says which way the
answer is off. When the environment variable TF_CHECK_STRICT is set (check_all.py
does this) a wrong answer raises AssertionError instead, so the solutions double
as the module's test suite.
"""
import os

COLD = "#3b82f6"
HOT = "#ff4f00"
METAL = "#8a8f98"
ACCENT = "#ff4f00"
INK = "#16181d"
INK_DARK = "#f4f1ea"
GOOD = "#1a7f4b"

# temperature ramp (section 3 of the design spec): (T in kelvin, hex)
RAMP = [(130.0, "#2456c8"), (288.15, "#3f9cff"), (523.9, "#8fd0ff"), (874.6, "#ffd9a0"),
        (1239.2, "#ff9a3c"), (1587.9, "#ff4f00"), (1873.15, "#fff1d6")]

_results = []


def _hex(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def ramp(T):
    """Colour of air at temperature T (K) on the course ramp, as an (r, g, b) tuple."""
    if T <= RAMP[0][0]:
        return _hex(RAMP[0][1])
    for (t0, c0), (t1, c1) in zip(RAMP, RAMP[1:]):
        if T <= t1:
            u = (T - t0) / (t1 - t0)
            a, b = _hex(c0), _hex(c1)
            return tuple(x + (y - x) * u for x, y in zip(a, b))
    return _hex(RAMP[-1][1])


def style(dark=False):
    """Apply the course look to Matplotlib and register the 'breath' colormap."""
    import matplotlib as mpl
    from matplotlib.colors import LinearSegmentedColormap
    ink = INK_DARK if dark else INK
    bg = "#14171c" if dark else "#f7f5f0"
    grid = "#f4f1ea22" if dark else "#16181d18"
    mpl.rcParams.update({
        "figure.facecolor": bg, "axes.facecolor": bg, "savefig.facecolor": bg,
        "axes.edgecolor": ink, "axes.labelcolor": ink, "xtick.color": ink, "ytick.color": ink, "text.color": ink,
        "axes.spines.top": False, "axes.spines.right": False,
        "axes.grid": True, "grid.color": grid, "grid.linewidth": 0.8,
        "font.size": 14, "axes.titlesize": 16, "axes.labelsize": 14, "xtick.labelsize": 14, "ytick.labelsize": 14,
        "legend.fontsize": 14, "legend.frameon": False, "figure.titlesize": 16,
        "lines.linewidth": 2.2, "figure.figsize": (8, 4.5), "figure.dpi": 100,
        "axes.prop_cycle": mpl.cycler(color=[COLD, HOT, METAL, "#1a7f4b", "#7c838b"]),
    })
    lo, hi = RAMP[0][0], RAMP[-1][0]
    stops = [((t - lo) / (hi - lo), _hex(c)) for t, c in RAMP]
    cmap = LinearSegmentedColormap.from_list("breath", stops)
    try:
        mpl.colormaps.register(cmap, name="breath", force=True)
    except Exception:  # older Matplotlib
        try:
            import matplotlib.cm as cm
            cm.register_cmap("breath", cmap)
        except Exception:
            pass
    return cmap


def check(name, got, want, tol=None, rel=None, want_text=None):
    """Compare a result with the stated check value.

    tol: absolute tolerance; rel: relative tolerance (default 0.2%).
    want_text: how to describe the target when it is a range (e.g. "between 20 and 50").
    Prints 'Correct', or a hint saying whether you are high or low and by how much.
    """
    if tol is None and rel is None:
        rel = 2e-3
    lim = tol if tol is not None else abs(want) * rel
    try:
        g = float(got)
        if g != g:  # NaN: an unfinished function upstream
            raise ValueError
    except (TypeError, ValueError):
        msg = f"{name}: got {got!r}, which is not a number yet. Fill in the function above."
        _results.append((name, False))
        if os.environ.get("TF_CHECK_STRICT"):
            raise AssertionError(msg)
        print(msg)
        return False
    ok = abs(g - want) <= lim
    _results.append((name, ok))
    if ok:
        print(f"Correct: {name} = {g:.6g} ({want_text or f'check value {want:.6g}'})")
        return True
    way = "high" if g > want else "low"
    pct = 100 * (g - want) / want if want else float("nan")
    msg = (f"Not yet: {name} = {g:.6g} is {way}. It should be {want_text}." if want_text
           else f"Not yet: {name} = {g:.6g} is {way} by {abs(g - want):.4g} ({pct:+.2f}%). Check value {want:.6g}.")
    if os.environ.get("TF_CHECK_STRICT"):
        raise AssertionError(msg)
    print(msg)
    return False


def bisect(f, a, b, n=80):
    """Root of f between a and b by halving the bracket n times (the 12 lines the lesson asks you to write)."""
    fa = f(a)
    for _ in range(n):
        m = 0.5 * (a + b)
        fm = f(m)
        if (fm > 0) == (fa > 0):
            a, fa = m, fm
        else:
            b = m
    return 0.5 * (a + b)


def summary():
    """Print how many checks passed so far."""
    n = len(_results)
    k = sum(1 for _, ok in _results if ok)
    print(f"{k} of {n} checks correct.")
    return k, n
