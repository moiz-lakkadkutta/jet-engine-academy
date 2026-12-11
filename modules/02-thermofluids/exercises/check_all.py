#!/usr/bin/env python3
"""Run every worked solution headless and assert its check values. Must pass before the module ships.

    python3 check_all.py             # every solution script
    python3 check_all.py 01 07       # only these numbers
    python3 check_all.py --notebooks # also execute the generated .ipynb files (needs nbclient + ipykernel)

Each solution runs with TF_CHECK_STRICT=1, so a single wrong check value raises and fails it,
and MPLBACKEND=Agg, so no windows open. Task scripts (the learner's version, with blanks) are
only compiled: they are meant to print "Not yet" until someone fills them in.
"""
import glob
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "src")


def wanted(path, only):
    return not only or os.path.basename(path)[:2] in only


def run_solutions(only):
    sols = sorted(set(glob.glob(os.path.join(SRC, "solutions", "*-solution.py")) + glob.glob(os.path.join(SRC, "*-solution.py"))))
    sols = [s for s in sols if wanted(s, only)]
    env = dict(os.environ, TF_CHECK_STRICT="1", MPLBACKEND="Agg", PYTHONDONTWRITEBYTECODE="1")
    fails = 0
    for s in sols:
        t = time.time()
        r = subprocess.run([sys.executable, s], cwd=HERE, env=env, capture_output=True, text=True, timeout=900)
        dt = time.time() - t
        lines = [l for l in r.stdout.splitlines() if "checks correct" in l or l.startswith("Correct") or l.startswith("Not yet")]
        n_ok = sum(1 for l in r.stdout.splitlines() if l.startswith("Correct") or l.rstrip().endswith(": Correct") or l.rstrip().endswith("Correct"))
        if r.returncode == 0:
            print(f"PASS  {os.path.relpath(s, HERE):55s} {n_ok:3d} checks  {dt:5.1f} s")
        else:
            fails += 1
            print(f"FAIL  {os.path.relpath(s, HERE):55s} after {n_ok} checks")
            tail = (r.stderr or r.stdout).strip().splitlines()[-6:]
            print("      " + "\n      ".join(tail))
    return len(sols), fails


def compile_tasks(only):
    tasks = [t for t in sorted(glob.glob(os.path.join(SRC, "[0-9][0-9]-*.py"))) if not t.endswith("-solution.py") and wanted(t, only)]
    fails = 0
    for t in tasks:
        try:
            with open(t, encoding="utf-8") as fh:
                compile(fh.read(), t, "exec")
        except SyntaxError as e:
            fails += 1
            print(f"FAIL  {os.path.relpath(t, HERE)} does not compile: {e}")
    print(f"compiled {len(tasks)} task scripts, {fails} failed")
    return fails


def run_notebooks(only):
    try:
        import nbformat
        from nbclient import NotebookClient
    except ImportError:
        print("nbclient/nbformat not installed: skipping notebook execution (pip install nbclient nbformat ipykernel)")
        return 0
    os.environ.setdefault("MPLBACKEND", "Agg")
    fails = 0
    for nb_path in sorted(glob.glob(os.path.join(HERE, "[0-9][0-9]-*.ipynb")) + glob.glob(os.path.join(HERE, "solutions", "*.ipynb"))):
        if not wanted(nb_path, only):
            continue
        nb = nbformat.read(nb_path, as_version=4)
        strict = "solution" in os.path.basename(nb_path)
        os.environ["TF_CHECK_STRICT"] = "1" if strict else ""
        try:
            NotebookClient(nb, timeout=900, kernel_name="python3", resources={"metadata": {"path": os.path.dirname(nb_path)}}).execute()
            print(f"RAN   {os.path.relpath(nb_path, HERE)}")
        except Exception as e:  # noqa: BLE001 - report and carry on
            fails += 1
            print(f"FAIL  {os.path.relpath(nb_path, HERE)}: {str(e).strip().splitlines()[-1] if str(e).strip() else e}")
    os.environ.pop("TF_CHECK_STRICT", None)
    return fails


def main(argv):
    nbs = "--notebooks" in argv
    only = [a for a in argv if not a.startswith("--")]
    n, f1 = run_solutions(only)
    f2 = compile_tasks(only)
    f3 = run_notebooks(only) if nbs else 0
    total = f1 + f2 + f3
    print(f"\n{n} solution scripts, {f1} failed" + (f"; notebooks: {f3} failed" if nbs else "") + (". ALL PASS" if total == 0 else ". FAILURES"))
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
