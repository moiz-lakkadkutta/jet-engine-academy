# E3 worked solution: follow the money

Code: [`E3_solution.py`](E3_solution.py) (run `python solutions/E3_solution.py`; it also writes
[`E3_economics_filled.csv`](E3_economics_filled.csv), the completed version of the template). All numbers below are
printed by that script. The models are the page's teaching models (o5, o7, o12): realistic orders of magnitude,
not any real engine's price list.

---

## (a) Stub life: the price of replacing discs early

| Disc set | Cost | Life left / limit | Value thrown away if replaced now |
|---|---|---|---|
| Fan | 900 k$ | 17,500 / 30,000 | 525 k$ |
| Core (HPC + HPT) | 1,600 k$ | 7,500 / 20,000 | **600 k$** |
| LP turbine | 900 k$ | 12,500 / 25,000 | 450 k$ |

If the next run is expected to last 9,000 flights, only the core set can't make it, so **600 k$** is the price of
renewing it now. The fan and LP turbine sets can stay.

> **Everyday version.** Your car's cam belt has 7,500 km left and you're about to drive 9,000 km. Change it now and
> you've thrown away 7,500 km of belt; don't, and it snaps halfway. The only escape is to plan the trip to match the belt.

## (b) Three shop-visit plans (o7)

| Plan | Invoice | Margin after | Next run (ended by) | Disc life scrapped | **$ per flight** |
|---|---|---|---|---|---|
| Matched build: HPC full, combustor light, HPT full, keep old discs | 2,820 k$ | 46 °C | 7,500 (core discs) | 0 | **522.0** |
| Everything full + new core discs | 5,750 k$ | 58 °C | 10,000 (EGT margin) | 600 k$ | **621.0** |
| Everything full + all new discs | 7,550 k$ | 58 °C | 10,000 (EGT margin) | 1,575 k$ | **718.5** |
| (contrast) Leave everything | 900 k$ | 6 °C | 409 (EGT margin) | 0 | 2,345.9 |

A brute-force search over all 5,832 legal plans confirms the matched build is the cheapest: **522.0 $ per flight**.

**Why it wins.** It restores margin only where the margin is (the core), does *just enough* to the combustor to last
the run, and lets the old core discs run out their last 7,500 flights exactly when the margin does. Every clock ends
together; nothing you paid for is left unused. Shop planners call it a **matched build**. The everything-new plan has
the biggest invoice *and* the longest run, yet it's the dearest per flight, because 1.6 M$ of good disc went in the bin.

## (c) Cost per engine flight hour (o12)

| Case | Flights on wing | Shop visits | Discs | Fuel | Owning | **Total $/h** | By-the-hour fee |
|---|---|---|---|---|---|---|---|
| Defaults (1.8 h, 3,000 h/yr, 10% reduction, clean air, 800 $/t) | 12,000 | 148.1 | 81.1 | 1,120.0 | 320.0 | **1,669.3** | 252.2 |
| 1-hour flights | 13,043 | 245.3 | 146.0 | 1,248.0 | 320.0 | **1,959.3** | 430.5 |
| 6-hour flights | 8,451 | 63.1 | 24.3 | 1,008.0 | 320.0 | **1,415.4** | 96.2 |
| No thrust reduction | 10,000 | 177.8 | 81.1 | 1,120.0 | 320.0 | **1,698.9** | 284.8 |
| 20% thrust reduction | 15,000 | 118.5 | 81.1 | 1,120.0 | 320.0 | **1,639.6** | 219.6 |
| Sandy air | 7,500 | 237.0 | 81.1 | 1,120.0 | 320.0 | **1,758.1** | 350.0 |
| Hot air | 9,600 | 185.2 | 81.1 | 1,120.0 | 320.0 | **1,706.3** | 292.9 |

These match every reference value on the page. (The page quotes the default fee as 252.1; the exact value is
1.10 × (148.15 + 81.11) = 252.19, so 252.2 to one decimal.)

- **Engines wear by the take-off, not by the hour.** One-hour flights cost 290 $ an hour more than 1.8-hour ones.
- **Gentle take-offs pay.** 20% thrust reduction against none: 15,000 flights on wing instead of 10,000, and
  59 $ an hour less, about 178,000 $ a year for one engine.
- **Fuel still rules.** 1% less fuel saves 33,600 $ a year; 5% off every shop visit saves 22,200 $. That's why makers
  chase fractions of a percent of fuel burn, and why a compressor wash pays for itself in days.

## (d) Twelve years: pay per shop visit against pay by the hour

Planned events at the defaults: a visit in **year 8** (3,200 k$ of work plus 1,752 k$ of discs used since new) and
in **year 12** (3,800 k$ plus 1,139 k$). The by-the-hour fee is **757 k$ every year**. In 51% of the 1,000 futures at
least one unplanned removal (1.5 M$) happens in the twelve years.

Present value at 8% a year (k$):

| Contract | Mean | 5th percentile | 95th percentile |
|---|---|---|---|
| Pay per shop visit | **5,284** | 4,637 | 6,734 |
| Pay per shop visit, with an end-of-term true-up | 5,334 | 4,687 | 6,785 |
| Pay by the hour | **5,701** | 5,701 | 5,701 |

The unplanned removals alone are worth 647 k$ of present value on average, and 2,098 k$ in a bad (95th percentile)
future.

**Who carries which risk.**

- Under **pay per visit**, the airline carries everything: the timing of the big visits, the cost of the findings in
  the shop, and the luck of unplanned removals. On average it's cheaper (about 420 k$ less over twelve years, roughly
  7%), but one future in twenty costs over 1 M$ more than by-the-hour.
- Under **pay by the hour**, the airline pays about 8% more on average and **its spread is zero**: the bill is known
  on day one. The provider now carries the bad luck, and the people who designed the engine have every reason to
  monitor it, wash it and advise how to fly it gently, because each unplanned removal is now *their* 1.5 M$.
- That premium is the price of insurance, and for an airline whose profit margin is a few percent, a predictable
  bill can be worth more than the average saving. It also moves risk to the party best able to *reduce* it, which
  is the deeper reason these contracts spread (Smith 2013).
- **Contrary thought (moral hazard).** Once the provider pays, the airline has less reason to fly gently. That's why
  real contracts price the hourly rate from a matrix of flight length, thrust reduction and environment: exactly
  the three sliders of part (c).
- **Horizon effect.** Over a fixed twelve years, pay-per-visit looks a little better than it is: the second run is
  only partly used when the contract ends. The true-up line charges the life already consumed (as lessors do with
  maintenance reserves); here it adds 50 k$, small because a visit falls near the end of year 12.

## Common mistakes

- Spreading a disc set's cost over its *limit* while replacing it before the limit (forgetting the waste term).
- Comparing contracts on the mean only. The whole point of by-the-hour is the spread.
- Mixing $ and k$: the page model's `usd_per_flight` multiplies k$ by 1,000 before dividing by flights.

Further reading: S. Ackert, *Engine Maintenance Concepts for Financiers* (2011); IATA Maintenance Cost Technical
Group reports; D. Smith, "Power-by-the-hour: the role of technology in reshaping business strategy at Rolls-Royce",
*Technology Analysis & Strategic Management* 25(8), 2013.
