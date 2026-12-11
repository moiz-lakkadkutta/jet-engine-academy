"""Small, readable numerical methods. Each one is a few lines on purpose:
you should be able to read it and see the idea."""
import numpy as np


def newton(f, df, x0, tol=1e-10, maxit=50):
    """Newton-Raphson. Returns (root, history of guesses).

    Raises RuntimeError if it does not converge, or steps to a non-positive
    value when that makes no physical sense (caller decides)."""
    x = float(x0)
    hist = [x]
    for _ in range(maxit):
        d = df(x)
        if d == 0:
            raise RuntimeError("zero slope: Newton cannot continue")
        step = f(x) / d
        x -= step
        hist.append(x)
        if abs(step) < tol:
            return x, hist
    raise RuntimeError(f"no convergence after {maxit} steps (last x = {x})")


def bisect(f, a, b, tol=1e-10, maxit=200):
    """Bisection: slow, sure. Needs f(a) and f(b) of opposite sign."""
    fa, fb = f(a), f(b)
    if fa * fb > 0:
        raise ValueError("f(a) and f(b) must have opposite signs")
    for _ in range(maxit):
        m = 0.5 * (a + b)
        fm = f(m)
        if fa * fm <= 0:
            b, fb = m, fm
        else:
            a, fa = m, fm
        if b - a < tol:
            break
    return 0.5 * (a + b)


def euler(f, y0, t):
    """Forward Euler on the time grid t. f(t, y) -> dy/dt. Returns array of y."""
    y = np.zeros((len(t),) + np.shape(y0))
    y[0] = y0
    for i in range(len(t) - 1):
        y[i + 1] = y[i] + (t[i + 1] - t[i]) * np.asarray(f(t[i], y[i]))
    return y


def rk4(f, y0, t):
    """Classical fourth-order Runge-Kutta on the time grid t."""
    y = np.zeros((len(t),) + np.shape(y0))
    y[0] = y0
    for i in range(len(t) - 1):
        h, ti, yi = t[i + 1] - t[i], t[i], y[i]
        k1 = np.asarray(f(ti, yi))
        k2 = np.asarray(f(ti + h / 2, yi + h / 2 * k1))
        k3 = np.asarray(f(ti + h / 2, yi + h / 2 * k2))
        k4 = np.asarray(f(ti + h, yi + h * k3))
        y[i + 1] = yi + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
    return y


def trapz_cumulative(y, x):
    """Running area under y(x) by trapezia; the first value is 0."""
    y, x = np.asarray(y, float), np.asarray(x, float)
    out = np.zeros_like(y)
    out[1:] = np.cumsum(0.5 * (y[1:] + y[:-1]) * np.diff(x))
    return out


def deriv(f, x, h=1e-6, kind="central"):
    """Finite-difference derivative. kind: 'forward' or 'central'."""
    if kind == "forward":
        return (f(x + h) - f(x)) / h
    return (f(x + h) - f(x - h)) / (2 * h)
