# Review notes for the one-run build

Started 2026-12-22. Finished at the end of the run; see the bottom for what to check by hand.

## Choices made

| # | Choice | Reason | Alternatives |
|---|---|---|---|
| 1 | Branch is `claude/nice-ritchie-ik6xey`, not `build` | this cloud session may only push there | rename it after review |
| 2 | Zoom rule changed. The biggest branches open first, in one fixed order, and opening stops at the first that does not fit | the rule in 4.3 overflowed on the real tree: 498 px of rows in a 420 px space, because some branches split into 6 or 7 | keep the rule and scroll |
| 3 | Rows are 26 to 44 px, not always 26 | with few rows there is room for a comfortable touch target | fixed 26 px |
| 4 | About 50 joins whose study gives only a range are drawn at the middle of that range, and the card says so | a point has to go somewhere | draw at the older end |
| 5 | Undated joins are spread evenly between their dated neighbours and drawn dashed | the spec asks for "by layout between them" | stack them at one end |
| 6 | Card texts are based on Wikipedia articles read in this session, with the exact revision linked | it was the only readable source for all 150. Texts are therefore CC BY-SA 4.0 | papers, species by species |
| 7 | Confidence 1 ("well established") is never given by the rules | nobody has reviewed the evidence | set it by hand in `tree.json` |
| 8 | "Desktop" starts at 1180 px, not 1100 | an iPad mini on its side is 1133 px wide and should get the tablet layout | 1100 |
| 9 | Tree icons come from one packed image made from the silhouettes | 150 separate files of up to 165 KB would be slow on a phone | load each SVG |
| 10 | A sideways drag on the tree moves time; an up-and-down drag scrolls when zoomed in | makes the whole screen a time control | slider only |
| 11 | On wide screens the order is tree, species panel, globe | the spec also asks that a card and its place in the tree are not at opposite edges | tree, globe, panel |
| 12 | Land is drawn as one shape: only outer edges show, not the borders between pieces of crust | 969 separate outlines looked like cracked glass | draw every outline |
| 13 | Day length at a moment is shown as the span of the nearest measurements on either side | the methods disagree, so no single value is honest | no number between points |
| 14 | "Species known" in the summary line counts species with a fossil record at that moment, not lineages that must have existed | it can be checked against the data | count lineages |
| 15 | Tapping land on the globe pins that place, on any plate | works at every age, not only today | cities only |
