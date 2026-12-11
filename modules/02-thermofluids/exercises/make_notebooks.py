#!/usr/bin/env python3
"""Turn the percent-format sources in src/ into Jupyter notebooks. Standard library only.

    python3 make_notebooks.py            # every notebook
    python3 make_notebooks.py 01 07      # only these numbers

src/NN-name.py                      -> NN-name.ipynb
src/solutions/NN-name-solution.py   -> solutions/NN-name-solution.ipynb
(a "-solution.py" file left directly in src/ also goes to solutions/)
Files starting with "_" (the shared style module) are skipped.

Cell markers: "# %%" starts a code cell, "# %% [markdown]" a markdown cell whose
lines are written as comments ("# text"). The .py files are the source of truth:
edit them, then run this script. Outputs are left empty so the notebooks diff cleanly.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = re.compile(r"^# %%(.*)$")


def cells_from(text):
    cells, kind, buf = [], None, []

    def flush():
        if kind is None:
            return
        lines = list(buf)
        while lines and not lines[-1].strip():
            lines.pop()
        while lines and not lines[0].strip():
            lines.pop(0)
        if kind == "markdown":
            lines = [re.sub(r"^# ?", "", l) if l.startswith("#") else l for l in lines]
        if not lines:
            return
        src = [l + "\n" for l in lines]
        src[-1] = src[-1].rstrip("\n")
        cell = {"cell_type": kind, "metadata": {}, "source": src}
        if kind == "code":
            cell.update(execution_count=None, outputs=[])
        cells.append(cell)

    for line in text.splitlines():
        m = MARK.match(line)
        if m:
            flush()
            kind = "markdown" if "[markdown]" in m.group(1) else "code"
            buf = []
        else:
            if kind is None:  # text before the first marker is a code cell
                kind = "code"
            buf.append(line)
    flush()
    return cells


def notebook(cells):
    return {
        "cells": cells,
        "metadata": {
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
            "language_info": {"name": "python", "pygments_lexer": "ipython3"},
        },
        "nbformat": 4,
        "nbformat_minor": 5,
    }


def convert(src, dst):
    with open(src, encoding="utf-8") as f:
        cells = cells_from(f.read())
    for i, c in enumerate(cells):
        c["id"] = f"c{i:03d}"
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(notebook(cells), f, indent=1, ensure_ascii=False)
        f.write("\n")
    print(f"  {os.path.relpath(src, HERE)} -> {os.path.relpath(dst, HERE)} ({len(cells)} cells)")


def main(only):
    pairs = []
    for sub, out in (("src", HERE), (os.path.join("src", "solutions"), os.path.join(HERE, "solutions"))):
        d = os.path.join(HERE, sub)
        if not os.path.isdir(d):
            continue
        for name in sorted(os.listdir(d)):
            if not name.endswith(".py") or name.startswith("_") or not name[:2].isdigit():
                continue
            if only and name[:2] not in only:
                continue
            dst_dir = os.path.join(HERE, "solutions") if name.endswith("-solution.py") else out
            pairs.append((os.path.join(d, name), os.path.join(dst_dir, name[:-3] + ".ipynb")))
    if not pairs:
        print("Nothing to convert.")
        return 1
    print(f"Writing {len(pairs)} notebooks:")
    for s, d in pairs:
        convert(s, d)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
