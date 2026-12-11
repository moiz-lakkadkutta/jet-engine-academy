# Getting the real NASA C-MAPSS data (for exercise E1)

You don't need it to start: E1 runs on a synthetic look-alike made by `engine_data.py`. But the real thing is free,
and running your own code on the data set that taught a whole research field is a good feeling.

## What it is

**C-MAPSS** (Commercial Modular Aero-Propulsion System Simulation) run-to-failure data, released by NASA in 2008:
simulated turbofans, each run from healthy to failure, 21 sensors and 3 operating settings per flight.

| Subset | Training engines | Test engines | Flight conditions | Ways to fail |
|---|---|---|---|---|
| FD001 | 100 | 100 | 1 | 1 (HP compressor) |
| FD002 | 260 | 259 | 6 | 1 |
| FD003 | 100 | 100 | 1 | 2 (HP compressor, fan) |
| FD004 | 249 | 248 | 6 | 2 |

**Please cite it** whenever you use it:

> A. Saxena, K. Goebel, D. Simon and N. Eklund, "Damage Propagation Modeling for Aircraft Engine Run-to-Failure
> Simulation", *Proceedings of the 1st International Conference on Prognostics and Health Management (PHM08)*,
> Denver, CO, 2008.
>
> Data: "Turbofan Engine Degradation Simulation Data Set", NASA Prognostics Center of Excellence (PCoE) Data Set
> Repository, NASA Ames Research Center, Moffett Field, CA.

## Download

1. Go to the NASA Prognostics Center of Excellence Data Set Repository:
   <https://www.nasa.gov/intelligent-systems-division/discovery-and-systems-health/pcoe/pcoe-data-set-repository/>
   and find **"Turbofan Engine Degradation Simulation"** (entry 6 in the list). NASA also lists it in its open-data
   portal: search <https://data.nasa.gov> for "CMAPSS". Links move from time to time; if one is dead, search for the
   data set's name.
2. Download the zip ("CMAPSSData") and unzip it.
3. Copy these files into **`exercises/data/CMAPSSData/`** (create the folders):
   ```
   exercises/data/CMAPSSData/train_FD001.txt
   exercises/data/CMAPSSData/test_FD001.txt
   exercises/data/CMAPSSData/RUL_FD001.txt
   ```
   (Copy the other subsets too if you like; the loader reads any of them with `ed.load_cmapss(folder, "FD003")`.)
4. Re-run `E1_cmapss_trend_and_rul.ipynb`. The first cell will say *"Using the REAL NASA C-MAPSS FD001 files"*.
   Nothing else changes.

Prefer to keep the data elsewhere? Point the environment variable `CMAPSS_DIR` at the folder:
`CMAPSS_DIR=/path/to/CMAPSSData jupyter lab`.

`exercises/data/` is listed in `exercises/.gitignore`, so the downloaded files never end up in the repository.
Please don't commit them: NASA's repository is the place people should get them from.

## The file format (so the synthetic set can mimic it)

Plain text, space separated, no header. One row per engine per flight:

```
unit  cycle  setting1  setting2  setting3  s1 ... s21
```

`train_FD00x.txt` runs every engine to failure (the last row is its last flight). `test_FD00x.txt` stops each engine
some time before failure; `RUL_FD00x.txt` holds, one line per test engine, the number of flights it really had left.
The sensor meanings are in `engine_data.SENSOR_NAMES` (from Saxena et al. 2008, Table 2).

## How close is the synthetic look-alike?

`engine_data.synthetic_cmapss()` was tuned so that its statistics resemble real FD001: lives from 128 to 362 flights
(mean about 205; real: 206), the same 7 flat channels, the same ten strongly trending channels, similar noise levels
and engine-to-engine spread. E1's worked solution quotes results on both: for example a capped linear model scores
an RMSE of about 20 flights on the synthetic set and about 17 on the real one. It's a practice ground, not a
substitute: always report results on the real data.
