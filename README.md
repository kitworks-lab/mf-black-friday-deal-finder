# mf-black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/kitworks-lab/mf-black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/kitworks-lab/mf-black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Real, live-verified Black Friday 2026 deal finder with honest price-history verdicts, cross-store price comparisons, instant search & filtering, and zero-dependency static architecture.

## Verified snapshot

- 48 deals from 11 stores, checked Nov 27, 2026 between 10:51 and 10:54 UTC
- 17 verified all-time lows, 10 flagged routine/inflated offers, and 10 cross-store comparison groups
- First load is 6 files and about 9.4 KB gzip-9; the deal catalog and detail/compare views load on demand

## Run it

```sh
node serve.ts
# Open http://localhost:8080
# Build submission dossier:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=hqpqp1gd&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
