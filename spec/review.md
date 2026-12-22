# Review notes for the one-run build

Started and finished 2026-12-22. All phases of section 18 are built. What to check by hand is at the end.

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
| 16 | The 12 full stories are built in one go, not one first for review | one-run mode replaces the stop | – |
| 17 | Seven outlines and all inner lines were drawn by us, simplified from cited pictures | no free outline was good enough | wait for PhyloPic |
| 18 | Transition steps show the whole tree branch, with each species as its own side branch | the spec forbids beads on a line | a separate diagram |
| 19 | *Ambulocetus* has no nostril position and says so | no source we read gives it | leave the step out |
| 20 | "Walk home" takes undated splits together with the next dated one: 26 stops from humans, not 35 | the spec asks for about 25, and an undated stop has nothing to say about time | show all 35 |
| 21 | "Invented twice": numbers of origins come from the sources. The sea-hunter shape shows three examples and says no accepted number was found | our tree cannot count origins | drop that one |
| 22 | The puzzle hides the small pictures in the tree while it runs | they would give the answer away | harder silhouettes |
| 23 | The puzzle picks from 149 species. You are not one of them | | |
| 24 | Offline copy: about 3 MB at first visit, large pictures only after they were seen | all pictures would be 8 MB more on a phone plan | download everything |
| 25 | On an upright tablet, tours, cousins, transitions and the puzzle open as a low sheet under the tree and hide globe and charts | a side panel covered the names | side panel |
| 26 | Known gaps are listed in `tests/known-gaps.json`. The data test fails on any gap that is not in that list | the spec wants gaps to fail; one-run mode wants them logged | fail on every gap |

## Values that were marked [verify] in the spec

| Spec section | What | Result |
|---|---|---|
| 6 | Snowball Earth ice near the equator | confirmed (Hoffman 2017; Sturtian glaciation). The site says "may have reached", and that open water is debated |
| 6 | almost no oxygen before 2.4 billion years ago | confirmed: "practically devoid of oxygen" (Great Oxidation Event article) |
| 7 | Late Devonian as one long crisis, 75% | kept as the figure usually quoted, marked "Debated" with Stanley 2016. **The footnotes of the table were not read** |
| 10 | *Spinosaurus* swimming; *Dimetrodon* closer to mammals | both confirmed from articles read here; the first is shown as an open argument |
| 11 | *Indohyus* and *Pakicetus* about the same age | no paper settles it, so the site says "about the same age" |
| 11 | footprints older than *Tiktaalik* | confirmed (Zachełmie tracks). Shown beside the transition |

The marks are still in the spec text. I did not edit your spec.

## Gaps, shown as "not known yet" or left out

- **No dated fossil range (46 species).** Mostly microbes, fungi and soft animals. Full list in `tests/known-gaps.json`, under `noRange`.
- **Range from the database only (58).** The card says "from the fossil database". List: `notChecked`.
- **Splits.** Alveolates have no date at all. 29 others have limits only and are drawn dashed. List: `limitsOnly`.
- **No size (43)** and **no living region (23).** The article we read did not give one. Lists: `noSize`, `noRegions`.
- **Nothing is marked "Well established" on species or branches**; see choice 7. Two extinctions are, because many kinds of evidence agree.
- **Papers we could not read here.** The PNAS and IUCN sites refuse automated reading. Mitchell and Kirscher on day length was not read either.
- **Middle Ordovician end of the first oxygen range** is drawn at 460 million years. That is our rounding of "mid-Ordovician".

## Pictures and diagrams to check by eye

- Our own outlines: trilobite, graptolite, belemnite, *Bangiomorpha*, *Glossopteris*, *Bacillus*, *Streptomyces*.
- Inner lines on 23 more. `data/drawings.json` says what each follows.
- The nile crocodile has a new public domain outline.
- Both transitions: `js/ui/diagrams.js` draws the bones. Check the number of fingers and toes: *Acanthostega* 8, *Ichthyostega* 7 (hind foot), axolotl 4. The number of small wrist and ankle bones is simplified.

## Random facts to check by hand

Picked by a random generator. Every card has links to its sources.

**Phase 1**
1. Human: oldest fossils 349,000 to 281,000 years (Mounier 2019)
2. *Kimberella*: first known 567 to 566 million years ago
3. *Glossopteris*: from about 300 to 252.3 million years ago
4. Dog: first known 15,800 to 14,200 years ago
5. Two-sided animals split between 688 and 596 million years ago (dos Reis 2015)
6. Primates and rodents split about 79 million years ago, range 102 to 60 (Irisarri 2017)
7. Hippos and whales split about 54 million years ago (McGowen 2020)
8. *Morganucodon*: body about 10 cm long
9. Sago cycad: trunk up to 6 to 7 m
10. *Pakicetus*: 1 to 2 m long

**Phase 2**
1. Megalodon site in the Loxton rocks, South Australia, 7.2 to 3.2 million years old
2. Cycad site in Yunnan, China, 11.6 to 7.2 million years old
3. *Morganucodon* site in the Forest Marble, England, 168 to 165 million years old
4. *Anomalocaris* site in Pennsylvania, 515 to 510 million years old
5. Day length 1,634 million years ago: 17.8 hours
6. Day length 755 million years ago: 18.9 hours, disputed
7. Burdigalian: 24.1 °C, 593 parts per million of carbon dioxide
8. Piacenzian: 15.6 °C, 263 parts per million
9. Large flying fox lives in Southeast Asia
10. Giant sequoia lives in the Sierra Nevada, California

**Phase 3**
1. Rodinia came together 1.26 to 0.9 billion years ago and broke up 750 to 633 million years ago
2. Coal swamps grew near the equator during the long ice age
3. The shared ancestor of complex cells already had a nucleus, mitochondria and sex
4. The Jebel Irhoud fossils are about 315,000 years old, and their place in our species is debated
5. *Tyrannosaurus* arms had two fingers and marks of large muscles
6. *Spinosaurus* had straight, cone-shaped teeth
7. *Anomalocaris* arms had 14 parts and are its most common fossils
8. Bite marks of *Basilosaurus* are known on young *Dorudon*
9. Salamanders have four fingers and usually five toes
10. The ear bone of *Indohyus* is like that of a whale

**Phase 4**
1. From its last record, *Tyrannosaurus* is 66 million years from us and at least 77 from *Stegosaurus*
2. Humans and the fly agaric split between 1.71 and 1.13 billion years ago
3. Humans and the oak split between 1.84 and 1.21 billion years ago
4. Powered flight came up at least four times
5. Bodies of many cells came up at least 25 times; six groups are complex
6. Box jellyfish have camera-like eyes and no brain
7. Only birds and mammals are truly warm-blooded
8. The shared ancestor of birds and mammals lived about 317 million years ago, range 330 to 299
9. Some studies count more origins of flight among dinosaurs
10. Tuna warm only parts of the body

## Tests for you to run on real devices

Not possible here: real phones and tablets, Safari, and a real graphics card.

1. Open the site with `?perf=1` on the phone, iPad mini, MacBook and PC. Press "20-second test" and put the result in `spec/perf-log.md`. The ultrawide PC matters most.
2. Phone: pinch the tree, drag the slider, turn the globe. Try with one thumb.
3. Safari on iPad: turn it while a card is open.
4. Find any species within 20 seconds on the phone.
5. Open the site once, switch to flight mode and open it again.
6. Read the list view with a screen reader.
7. Send yourself a link and check the share image. It works only after you publish.
