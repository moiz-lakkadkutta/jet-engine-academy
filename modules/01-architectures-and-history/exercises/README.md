# Module 01 exercises: away from the screen

Three pieces of work that go with the module page (`../index.html`). Each one is also listed in the page's lesson list, under "Offline exercises".

## `balloon-thrust.md`: the balloon rocket
Beginner · about 30 minutes · the knowledge tree's hands-on for lesson a1.
Measure a party balloon's thrust two ways, with string, a straw and a slow-motion phone video, then change the nozzle and see the module's central trade for yourself.
**Open it:** read it in any Markdown viewer, or on the repository website. The answers are behind a "What you should find" fold.

## `cutaway-labelling.html`: read a cutaway
Beginner to Intermediate · about 30 minutes · goes with lessons a2, a3 and a13.
A printable worksheet: label a turbofan (12 parts, 14-word bank with two decoys) and a fighter engine with reheat (10 parts), and answer five questions. Page 3 holds the answers; page 4 tells you what to look for in a sectioned engine in a museum.
**Open it:** in any browser. Print it on A4 or Letter (no scripts are needed); the answers print on their own page headed "Answers: fold here". On screen they are behind "Show the answers".

## `napkin-engine.ipynb`: build the engine on a napkin
Intermediate to Graduate · 2 to 4 hours · goes with lessons a4, a5, a7 and a10.
In Python, rebuild the model behind the page's Dial, find where each engine type wins, test it against real engines from `engines.csv`, then (stretch) swap its shortcuts for real component efficiencies and try to infer what makers don't publish. Every exercise has a self-check and a hidden worked solution.
**Open it:** in JupyterLab, Jupyter Notebook, VS Code or Google Colab. Needs Python 3 with `numpy` and `matplotlib`, and no network. Keep `engines.csv` in the same folder (in Colab, upload it first).

## `engines.csv`: the data
The module's engine table (lesson a10) as data: 26 engines, from the W.1 of 1941 to the open-fan demonstrators. Thrust is take-off thrust (a separate column holds reheat thrust; shaft engines give shaft power in kW instead). The `approx` column lists the fields that are "about" values; `notes` says what is not published. Empty cells mean not published or not applicable.
