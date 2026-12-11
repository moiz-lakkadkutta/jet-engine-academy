# Data for Exercise 7

Exercise 7 uses NASA's **Turbofan Engine Degradation Simulation Data Set** (often called **C-MAPSS**), made with NASA's Commercial
Modular Aero-Propulsion System Simulation and published by the NASA Ames Prognostics Center of Excellence (PCoE).

## Getting the real data

The download has moved more than once over the years, so here's the search phrase as well as the places it lived when this was written:

- **Search for:** `NASA PCoE turbofan engine degradation simulation data set`
- NASA PCoE Data Set Repository, item "Turbofan Engine Degradation Simulation":
  https://www.nasa.gov/intelligent-systems-division/discovery-and-systems-health/pcoe/pcoe-data-set-repository/
- NASA's open data portal, "CMAPSS Jet Engine Simulated Data": https://data.nasa.gov (search "CMAPSS")

(These links could not be checked from the machine that built this course; if one is dead, the search phrase will find the current home.)

The download is a zip. Unzip it and copy these three files **into this folder** (`exercises/data/`):

```
train_FD001.txt   100 engines, run until they fail
test_FD001.txt    100 engines, cut off some time before failure
RUL_FD001.txt     the true remaining cycles of each test engine
```

(The zip also has FD002 to FD004: more operating conditions and a second fault mode. Same format; try them once FD001 works.)

**Format:** plain text, space-separated, 26 columns: unit number, cycle, three operating settings, 21 sensors.
FD001: one operating condition (sea level), one fault mode (HPC degradation).

**Cite it as:** A. Saxena, K. Goebel, D. Simon & N. Eklund, "Damage propagation modeling for aircraft engine run-to-failure simulation",
*International Conference on Prognostics and Health Management* (PHM 2008).

## No internet? The synthetic stand-in

If the real files aren't here, the notebook runs `../make_synthetic_cmapss.py`, which writes look-alike files into `data/synthetic/`
(same format, 100 + 100 engines, 7 constant sensors, accelerating wear plus noise). The notebook prints which one it used. The stand-in is
for learning the method; numbers from it are **not** results on C-MAPSS.
