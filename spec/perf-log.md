# Performance log

`node tests/perf.test.mjs`, limit 2 ms each. Device rows are for you to fill in: open the site with `?perf=1`, press "20-second test", copy the result.

| Date | Phase | Where | Result |
|---|---|---|---|
| 2026-12-22 | 1 | cloud machine, Node | tree layout with 600 species: 0.03 ms |
| 2026-12-22 | 2 | cloud machine, Node | tree 0.03 ms, globe with full outlines 0.12 ms |
| 2026-12-22 | 5 | cloud machine, Node | tree 0.03 ms, globe with full outlines 0.18 ms |
| 2026-12-22 | 5 | cloud machine without a graphics card, Chromium 412 × 915 | 20-second test: 60 frames a second, work 0.75 ms on average, 12.9 ms at worst |
| 2026-12-22 | 5 | same, 3440 × 1300 | 20-second test: 31 frames a second, work 2.6 ms on average, 9.8 ms at worst. The drawing work is inside the target. The low frame rate is probably the missing graphics card, so check this one on your PC |
| | | Galaxy S25 Ultra | |
| | | iPad mini | |
| | | MacBook Air | |
| | | PC, 3440 × 1440 | |
