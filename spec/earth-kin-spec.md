# Earth Kin: build specification

**Name:** Earth Kin. **Repo:** `earth-kin`. **Tagline:** "Meet your fellow earthlings, four billion years of them."

**Updated 22 December 2026** after collecting the data. Section 17 lists every change. New tags: **[data]** means the value is in the data pack and was read from the named source; **[blocked]** means the source could not be opened, so the value must not ship yet.

**How to use this file:** put it in the repo as `spec/earth-kin-spec.md` and tell Claude Code: "Read spec/earth-kin-spec.md in full. Phase 0 is done. Do Phase 1 only, then stop and summarise." Continue one phase at a time. To build everything in one run instead, use section 18.

**Before Phase 0 in a cloud session:** most of the science databases are blocked by default. In the environment's settings, set **Network access** to **Limited**, keep **Allow package managers** checked, and put these in **Allowed domains**, one per line:

```
api.opentreeoflife.org
paleobiodb.org
repo.gplates.org
gws.gplates.org
zenodo.org
api.phylopic.org
images.phylopic.org
commons.wikimedia.org
upload.wikimedia.org
www.wikidata.org
en.wikipedia.org
doi.org
www.ncbi.nlm.nih.gov
pmc.ncbi.nlm.nih.gov
dates.opentreeoflife.org
thumb.wikimedia.org
www.nature.com
www.pnas.org
arxiv.org
news.agu.org
palaeo-electronica.org
ib.berkeley.edu
idp.nature.com
```

The last nine were found to be needed while collecting data. **Wikimedia limits requests from cloud machines:** `commons.wikimedia.org` and `www.wikidata.org` answered "too many requests" throughout. `www.nature.com` sends article pages through `idp.nature.com`, so both are needed. Read file details through the `en.wikipedia.org` API instead, one request at a time, and wait as long as the server asks.

The finished site makes no external requests. This access is only for collecting data while building.

## Instructions to the implementer

- Build only the phase you are asked for. Stop at the end of each phase, list what was done, and list what I should check by hand.
- **[tested]** means the number came from a prototype or was read from the source file on 22 December 2026. Implement it as given before changing anything.
- **[start]** means an untested first guess to tune.
- **[verify]** means a science value written from general knowledge. Do not ship it until you have opened a source, confirmed or corrected it, and recorded the source.
- **Never invent science.** Do not write a date, range, place, relationship or citation you have not read in a source during the build. If you cannot find it, leave the field empty and list it for me. An empty field is acceptable; a plausible guess is not.
- If a domain is blocked, stop and tell me which one. Do not fill the gap from memory.
- Test logic and data with headless Node scripts. Do not run repeated in-browser visual testing loops; I do visual and device testing myself.
- If the `responsive-webapp` skill is available, follow it.
- No placeholder code. If something is simplified or left out, say so.
- If this spec contradicts itself or proves unworkable, say so and propose a fix. Do not silently work around it.

---

## 1. The product

**Pitch:** A tree of life with a time machine. Drag through four billion years and watch the branches grow, split and end, while the continents drift and the climate changes around them.

**Why it is not just another tree of life:** OneZoom already shows over two million living species, and shows them well. Earth Kin shows few species but adds what is missing there: extinct life, time, place and guided stories.

**The rule that defines the product:** one moment in time, `T`, drives everything on screen. If a feature ignores `T`, it needs a good reason to exist.

**Three things a visitor should leave with**
1. Everything alive is related, and you can trace how.
2. Most kinds of life that ever existed are gone.
3. Earth itself has been many different planets.

**Audience:** curious adults and teenagers, no biology assumed. English only in v1, with all interface text in one file so Romanian can follow.

**Not a game.** There is one light daily puzzle. There are no points, levels or streak pressure.

---

## 2. Technical constraints

- Vanilla HTML, CSS and JavaScript (ES modules). No build step, framework, backend, CDN, web fonts or trackers.
- Deploys to GitHub Pages from the repo root. All paths relative, so it works under `/repo-name/`.
- All data is prepared once by scripts in `tools/`, checked by a validator, and committed as static JSON and images. The site never calls an outside API.
- Touch and mouse through Pointer Events. No keyboard-only or hover-only feature. Buttons are real `<button>` elements and work with keyboard focus.
- Target devices: Galaxy S25 Ultra (portrait first), iPad mini (both orientations), MacBook Air, Windows PC with a 3440 × 1440 ultrawide (my monitor). Wider 32:9 screens must work but are not tuned for.
- Everything on screen can be restored from the URL: `?t=66&id=triceratops&view=globe`. Unknown ids or bad numbers fall back quietly to the default view.

```
index.html
css/style.css
js/main.js            boot, router, shared state
js/state.js           T, focus, selection, view; one subscribe function
js/config.js          every tunable number in this spec
js/strings.js         all interface text
js/time.js            time axis, timescale lookups
js/tree/model.js      load, index, common ancestor, alive-at-T
js/tree/layout.js     semantic zoom layout (pure functions)
js/tree/draw.js
js/globe/rotate.js    plate rotations (pure functions)
js/globe/draw.js
js/vitals.js
js/ui/                slider, card, search, tours, stars, transitions,
                      cousins, puzzle, sources
data/                 ready: tree.json (draft), timescale.json, climate.json,
                      plates.json, coast.json, coast-simple.json,
                      sites.json, places.json, daylength.json,
                      oxygen.json, events.json (part), splits.json,
                      sources.json, silhouettes.json,
                      pictures.json, img/silhouettes/,
                      img/pictures/, raw/ (for checking only)
                      to write: cards/, tours.json, transitions.json, stars/
tools/                data scripts (developer use only)
tests/                headless, run with node
```

---

## 3. Time

### 3.1 The axis **[tested]**
A straight scale is useless here: all animals would share the last eighth of the screen. Use:

```
x(t) = asinh(t / 50) / asinh(4567 / 50)      // t in millions of years ago; 0 = now
```

| Span | Share of the axis |
|---|---|
| Cenozoic (66 to 0) | 20.9% |
| Mesozoic | 23.6% |
| Paleozoic | 14.5% |
| Everything before 538.8 | 41.0% |

- "Now" is at the right. The start, 4567 Ma, is at the left.
- The axis is stretched, so say so: a permanent small label reads "Stretched scale" and toggles to **True scale**, which animates to a straight axis. On it the whole Phanerozoic is 11.8% of the width. This is one of the best moments in the product, so make the animation smooth.
- Zooming in re-stretches the axis to the visible time range, with ticks at round numbers.

### 3.2 The time slider
- Always on screen, in thumb reach on a phone. Period names and colours run along it.
- Dragging sets `T`. A readout shows the age and period: "252 million years ago · Permian".
- Fine control: sliding the finger away from the track slows the movement to one quarter **[start]**. Buttons step to the previous and next event.
- Play button: 4567 to 0 in 90 seconds, at constant speed along the stretched axis **[start]**.

### 3.3 Timescale data **[tested]**
Source: `github.com/i-c-stratigraphy/chart`, file `chart.ttl`, version 2026-06, CC BY 4.0. It is the official chart as RDF, with ages, margins and colours. Extract eons, eras, periods and epochs, plus stages for the Phanerozoic. The extraction gives 178 units and all 16 rows below match **[data]**. One oddity is in the official file itself: the Ludlow ends at 419.62 Ma, the same as the Pridoli that follows it, instead of 422.7. Draw the Ludlow only up to the start of the Pridoli.

The extraction test must match these start ages:

| Unit | Start (Ma) | Colour |
|---|---|---|
| Archean | 4031 ± 3 | #F0047F |
| Proterozoic | 2500 | #F73563 |
| Cryogenian | about 720 | #FECC5C |
| Ediacaran | about 635 | #FED96A |
| Cambrian | 538.8 ± 0.6 | #7FA056 |
| Ordovician | 486.85 ± 1.5 | #009270 |
| Silurian | 443.1 ± 1.0 | #B3E1B6 |
| Devonian | 419.62 ± 1.36 | #CB8C37 |
| Carboniferous | 358.86 ± 0.19 | #67A599 |
| Permian | 298.9 ± 0.15 | #F04028 |
| Triassic | 251.902 ± 0.024 | #812B92 |
| Jurassic | 201.4 ± 0.2 | #34B2C9 |
| Cretaceous | 143.1 ± 0.6 | #7FC64E |
| Paleogene | 66.0 | #FD9A52 |
| Neogene | 23.04 | #FFE619 |
| Quaternary | 2.58 | #F9F97F |

---

## 4. The tree

### 4.1 Structure
Modern biology groups life by shared ancestry, not by fixed ranks. Birds are dinosaurs; "fish" and "reptiles" as commonly used are not complete branches. So:

- The tree is made of **nested branches** (clades). This is the only structure in the data.
- Traditional ranks (kingdom, phylum, class, order, family, genus, species) are **labels** on nodes where they apply. The card shows them as a row, so a visitor looking for "kingdom Animalia" finds it.
- Familiar groups that are not complete branches ("fish", "invertebrates", "algae", "protists") are searchable. They open a short explanation and highlight all the branches involved.

**Node fields**

| Field | Meaning |
|---|---|
| `id`, `parent` | short stable slug, and the parent's slug |
| `name`, `common`, `rank` | scientific name, everyday name, traditional rank if any |
| `split` | for branches: age when it divided into the children shown, with `lo` and `hi` (95% interval); `mean` is `null` when the paper gives only a range |
| `first`, `last` | for tips: oldest and youngest known record, each as `[older bound, younger bound]`, because fossils are dated to an interval and not a year; `last` is `[0, 0]` if alive; `null` if no source has been read |
| `splitKind` | what `split` means: `interval95` (95% interval), `calibration` (fossil minimum and soft maximum), `points` (spread of point estimates), `combined` (two published intervals joined), `derived` (limits only) |
| `rangeOf` | the name the range really belongs to; sometimes the genus, not the species |
| `checked` | true only if the first record was replaced from a paper; `rangeBasis` says which passage and `databaseRange` keeps the old value |
| `placementUnchecked` | named branches this tip sits in that neither Open Tree nor the Paleobiology Database confirms |
| `status` | living, extinct, or recently extinct |
| `conf` | confidence, 1 to 4 (section 8) |
| `src` | list of ids in `sources.json` |
| `ott`, `pbdb`, `wd` | ids in Open Tree, Paleobiology Database and Wikidata, if they exist |
| `img` | image id |

**Two ages that must not be confused.** A lineage's *split* from its relatives is usually older than its *first fossil*. Draw the known range (from the younger bound of `first` to the older bound of `last`) as a solid line, fade it across the uncertain ends, and draw the inferred part (parent's `split` to `first`) as a thin dotted line. Explain this in the legend. Where a parent has no `split`, use the nearest dated branch above it and mark the join as undated. Where `splitKind` is `derived`, treat the branch the same way: **the numbers are limits, not a date**. Place the join by layout between them, draw it faint, and write "not dated; somewhere between X and Y" on the card.

**Fossil species are drawn as side branches.** Never present one as the direct ancestor of another. A common ancestor is a point on the tree, not a named fossil.

**Where the evidence is disputed,** draw the children from one point and say why on the card. Include at least: sponges or comb jellies as the first animal branch; where turtles sit is settled enough to show, with a note; how complex cells relate to the Asgard archaea.

**The base of the tree is partly a web.** Microbes swap genes sideways, and mitochondria and chloroplasts came from bacteria that moved into other cells. Draw those two events as curved links between branches and explain the rest in one card.

### 4.2 Which species
Quality over quantity. Phase 1 has **150 tips**; the finished v1 has **600**. Do not exceed that without asking.

| Group | Phase 1 tips |
|---|---|
| Bacteria | 8 |
| Archaea | 4 |
| Single-celled complex life and algae | 10 |
| Plants | 18 |
| Fungi | 7 |
| Early animals: sponges, jellies, Ediacaran forms | 9 |
| Arthropods | 15 |
| Molluscs, annelids, brachiopods and relatives | 10 |
| Echinoderms and early chordates | 6 |
| Fish of all kinds | 11 |
| Amphibians and early four-limbed animals | 6 |
| Reptiles other than dinosaurs, including marine and flying | 8 |
| Dinosaurs, including birds | 14 |
| Mammals and their early relatives | 24 |
| **Total** | **150** |

**Choose a species if** it is well known, marks a turning point, represents a big branch, survived or died in a major extinction, or shows a surprising relationship. About 35% to 45% should be extinct. Avoid filling groups with near-duplicates.

**Must be included:** human, chimpanzee, dog, cat, horse, blue whale, platypus, chicken, *Archaeopteryx*, *Tyrannosaurus*, *Triceratops*, *Stegosaurus*, *Dimetrodon*, *Tiktaalik*, *Ichthyostega*, coelacanth, a trilobite, *Anomalocaris*, *Hallucigenia*, *Dickinsonia*, an ammonite, octopus, honeybee, horseshoe crab, *Meganeura*, a graptolite, oak, wheat, *Ginkgo*, *Archaeopteris*, *Glossopteris*, *Cooksonia*, baker's yeast, fly agaric, a cyanobacterium, *E. coli*, an Asgard archaeon, woolly mammoth, dodo, Neanderthal, *Spinosaurus*, and the steps of the first two great transitions: *Eusthenopteron*, *Acanthostega*, *Indohyus*, *Pakicetus*, *Ambulocetus*, *Basilosaurus*. Steps of a transition do not count as near-duplicates.

The proposed list of 150 is in `tools/species.txt` and `spec/species-list.md`: group counts as above, 39% not living, every "must include" species present. **Approved on 22 December 2026.** Two things to know: the graptolite is counted with the echinoderms and early chordates, and *Paleopyrenomycites* has no database entry or range.

### 4.3 Layout and zoom **[tested]**
Showing everything at once would be unreadable, so detail appears as you zoom. This rule was tested on random trees:

```
Give the root the available height H.
For each branch with height h:
  if h < 2 * ROW: draw it as one collapsed row ("Beetles · 14")
  otherwise give every child ROW, and share the rest in proportion to sqrt(tips in child)
ROW = 26 px
```

| Tips | Rows at H = 420 px (phone) | Rows at H = 900 px (desktop) | Zoom steps to reach any tip on a phone: average / worst |
|---|---|---|---|
| 150 | 12 | 25 | 1.7 / 3 |
| 600 | 12 | 26 | 2.4 / 4 |
| 1500 | 12 | 25 | 2.8 / 4 |

One layout took under 0.1 ms in Node, so it can run on every zoom frame.

- **Pinch or wheel** scales `H` continuously around the finger, so branches open up as they gain room. **Tap a collapsed row** to animate to it. **Back** and a breadcrumb trail return ("Life › Animals › Vertebrates › Mammals").
- Rows are 26 px but touch targets must be 44 px. Let taps snap to the nearest row, highlight it first, and offer the action in a full-size button.
- Child order is fixed in the data so the tree never reshuffles. When a branch opens or closes, animate rows from their old places over 300 ms **[start]**.
- Selected tips always keep their own row, whatever the zoom.
- Tree direction: time runs left to right, matching the slider.

### 4.4 The tree at time T
- Draw a vertical line at `T`. Branches alive then are bright. Those already ended are dim and stop with a small bar. Those not yet split are hidden to the right as faint ghosts.
- **Show what was lost** (on by default): turning it off removes every extinct tip, so visitors see how little of the story living species tell.
- Counts always read "of the 600 in this tree", never as real numbers of species.

---

## 5. The globe

### 5.1 Continents
- **Model:** Merdith et al. 2021, valid 0 to 1000 Ma, one consistent model for the whole span. Licence confirmed: CC BY 4.0 (Zenodo 10.5281/zenodo.13635864) **[data]**.
- **Method:** store the present-day outlines once, each with its plate id, plus each plate's rotation at chosen moments. In the browser, interpolate between rotations with slerp and draw. **Do not use fixed 5-million-year steps:** they drifted up to 1.03° between steps and weighed 465 KB. `plates.json` instead keeps a rotation only where it is needed to stay within 0.25° at every million years, which weighs 108 KB **[tested]**. This moves smoothly and is far smaller than storing 200 maps.
- `tools/fetch_plates.py` and `tools/build_plates.py` use `pygplates` from PyPI; model files come from `repo.gplates.org`. `tests/plates_vs_gws.py` compares 150 fossil sites with the live plate service at 0, 66, 68, 252, 253, 500, 502 and 800 Ma. Largest difference: 0.21° **[tested]**.
- Respect each outline's valid time range. A piece of crust that had not formed yet must not be drawn.
- Two versions are ready: `coast.json` (969 outlines, 19,603 points, 95 KB gzipped) and `coast-simple.json` (681 outlines, 4,777 points, 26 KB) for use while moving **[data]**.

**Say this on the globe itself:** "Today's outlines, moved to where they were. Real coastlines were different, because seas rose and fell."

- Before 540 Ma draw outlines dashed, marked "less certain". Before 1000 Ma show a plain ocean globe with "No reliable map this far back". Never invent one.

### 5.2 Drawing
- Hand-written orthographic projection on a 2D canvas. No WebGL or map library. Clip outlines at the edge of the visible half.
- Drag to turn, pinch to zoom. While `T` moves, turn slowly to keep the selected species in view, unless the visitor has just dragged.
- Show latitude lines for the equator, tropics and polar circles, so climate is readable.

### 5.3 Where species lived
- **Extinct species:** up to 40 fossil sites each from the Paleobiology Database, chosen to cover the range. `sites.json` holds 2,247 sites for 103 species, all with a plate id and the age of the crust beneath (`crustFrom`). Hide a pin before `crustFrom` **[data]**.
- **Use the database's present-day coordinates and move them with our own plate model.** Its ready-made ancient coordinates may come from a different model, which would put pins in the sea.
- **Living species:** a simple list of regions with one representative point each. No detailed range maps in v1.
- Label the pins "Fossils found here", because absence of fossils is not absence of the animal.

### 5.4 Pin a place
The visitor taps a modern place, or picks from about 40 cities; Timișoara is the default. The pin rides its plate back through time and shows the latitude at each moment. State that it follows the crust beneath the place, which may have been under the sea or not yet assembled. **In this plate model the crust under Timișoara begins at 319 Ma [data].** Before that, hide the pin and say "This piece of crust had not formed, or cannot be placed, before 319 million years ago." Tour 4 must therefore start no earlier than that. `places.json` has 42 cities with plate ids.

---

## 6. Vital signs

A strip of small charts that share the time axis, with a marker at `T` and the current value in words and numbers. Tapping one enlarges it.

| Sign | Source | Coverage |
|---|---|---|
| Temperature | PhanDA, Judd et al. 2024 | 0 to 485 Ma |
| CO₂ | the same file | 0 to 485 Ma |
| Day length, days per year | Mitchell & Kirscher 2023, plus fossil and rock evidence | most of Earth's history, sparse |
| Oxygen | Krause et al. 2018, a few stated ranges only | four moments between 539 and 237 Ma, then broad steps |

**Temperature and CO₂ [tested].** File `5_Outputs/PhanDA_GMSTandCO2_percentiles.csv` in `github.com/EJJudd/PhanDA`, CC BY 4.0, 85 rows. Draw the median (`GMST_50`, `CO2_50`) with the 5 to 95% band. All five rows match **[data]**. The import test must match:

| Stage | Temperature | CO₂ |
|---|---|---|
| Holocene | 14.0 °C | 276 ppm |
| Ypresian (hot, early Eocene) | 32.3 °C | 1183 ppm |
| Moscovian (cold, Carboniferous) | 18.1 °C | 337 ppm |
| Hirnantian (end-Ordovician ice age) | 20.8 °C | 624 ppm |
| Tremadocian | 32.1 °C | 3261 ppm |

- Plot at the file's own ages. They differ slightly from the 2026 chart; do not rename or shift them.
- Before 485 Ma, draw no curve. Use text states instead, such as "Snowball Earth: ice may have reached the equator" for the Cryogenian ice ages **[verify]**.
- The Holocene value describes the long average before industry, not today. Say so.

**Day length.** Show the evidence points with their uncertainty. Values in `daylength.json`:

| Age | Hours | Status |
|---|---|---|
| 0 | 24.0 | known |
| 70 Ma | 23.5 | **[data]**, daily layers in a fossil shell, 372 days a year (AGU press release, 2020) |
| 400 Ma | about 22 | **[blocked]**, fossil coral growth lines; no readable source found |
| 650 Ma | 20.94 | **[data]**, model from rock cycles, Science Advances 2024 |
| 650 Ma | 21.9 ± 0.4 | **[data]**, tidal rock layers (Elatina), as cited in JGR Planets 2021. The spec said 620 Ma; that paper uses 640 and 650 |
| 755 Ma | 18.9 ± 1 | **[data]**, tidal rock layers, disputed |
| 1100 Ma | 18.9 ± 0.4 | **[data]**, rock cycles, Science Advances 2024 |
| 1215 Ma | 18.86 ± 0.17 | **[data]**, same paper |
| 1480 Ma | 18.12 ± 0.19 | **[data]**, same paper |
| 1634 Ma | 17.82 ± 0.15 | **[data]**, same paper |
| 2449 Ma | 18.8 ± 1.1 | **[data]**, banded iron layers |
| 2460 Ma | 16.9 ± 0.2 | **[data]**, rock cycles, PNAS |
| 1000 to 2000 Ma | about 19, nearly constant | **[blocked]**, Mitchell & Kirscher 2023 (needs idp.nature.com) |

**Do not join these with one line.** The methods contradict each other: at about 2450 Ma one gives 18.8 hours and another 16.9. Draw points with error bars. Behind them, draw the published idea that the day stuck near 19.5 hours between 2200 and 600 Ma as a pale band marked "Debated".

Days per year = 8766 / hours. The year itself barely changed; explain that the days were shorter, so more of them fitted in.

**Oxygen.** Models disagree strongly, so show ranges and never a single line. No downloadable published range was found, so v1 uses the few ranges stated in Krause et al. 2018 **[data]**: 2 to 11% from the Cambrian to the mid-Ordovician; about 14.5% at 393 Ma; 25 to 30% around 300 Ma, then above about 18%; and 18.5 or 30% in the mid-Triassic, where proxy and model disagree. Leave the gaps empty. Before 540 Ma use broad steps: "a little" after the Great Oxidation at about 2400 Ma is sourced (Betts 2018); "almost none" before it is still **[verify]**.

**Left out of v1:** sea level, because published curves disagree too much for a simple chart.

---

## 7. Great dyings and other events

`events.json` holds about 30 events: origins (first cells, oxygen, complex cells, animals, land plants, four-limbed animals, flowers, our species), ice ages, impacts, supercontinents and extinctions. Each has an age range, a one-line title, up to 80 words, sources and linked species.

| Extinction | Age (Ma) | Estimated share of species lost | Source |
|---|---|---|---|
| End-Ordovician | 445.2 to 443.1 | 86% | Barnosky 2011 |
| Late Devonian | around 372.15 | about 75% | Barnosky 2011, which dates it to about 359 Ma |
| End-Permian | 251.902 | 81 to 96% | Stanley 2016 (81%, sea life only); Barnosky 2011 (96%) |
| End-Triassic | 201.4 | about 80% | Barnosky 2011 |
| End-Cretaceous | 66.0 | about 76% | Barnosky 2011 |

All **[data]**. Read from Table 1 of Barnosky et al. 2011, which replaces the earlier secondary source. Show the Late Devonian as one long crisis with two peaks, around 372 and 359 Ma, and give the 75% for the whole crisis; check this reading against the footnotes of the table **[verify]**. Stanley 2016 argues the Devonian losses were much smaller than usually quoted, so give it confidence level 3.

`events.json` has 14 sourced events so far: these five, the Great Oxidation, and eight origins. The other half still needs sources and all of them need texts.

**The extinction view.** At each event the visitor can press "See what was lost":
1. A field of 100 dots fades to show the *published estimate*, with its range.
2. The tree dims the branches in our tree that ended.
3. The survivors light up and, as `T` moves on, their descendants spread.
4. The card gives the likely cause and how sure scientists are.

**Never calculate a loss percentage from our own tree.** It holds a few hundred hand-picked species and would give a false number. The dots come only from `events.json`.

**Today's losses** get one factual card: extinct and threatened species, with the source and date of the figures.

---

## 8. Trust layer

This is what makes the product educational and not just pretty.

**Confidence, shown as a word plus an icon, never colour alone**

| Level | Word | Means |
|---|---|---|
| 1 | Well established | many independent lines of evidence |
| 2 | Good estimate | the range may shift |
| 3 | Debated | serious disagreement; the card says between what |
| 4 | Best guess | very little evidence |

- Every date, range, place and number links to an entry in `sources.json`: authors, year, title, DOI or link, licence, and the date it was read.
- "How do we know?" is a button on every card and chart. Maximum 60 words.
- **"What we simplified" page.** Include at least: only a few hundred species are shown; dates are estimates; continents use today's outlines; time is stretched; microbes make up most of life's history and diversity but few of our cards; experts disagree and trees change.

**Language rules**
- Never say a species "wanted", "tried" or "decided" to evolve something. Never "more evolved", "primitive", "missing link" or "living fossil" (except to explain why the phrase misleads).
- Say "common ancestor", never "we evolved from chimpanzees".
- Ages read "66 million years ago", not "66 Ma", outside charts.

---

## 9. Species card

Opens as a bottom sheet on phones and a side panel elsewhere.

1. Picture, stone or ink (section 10), common name, scientific name in italics, status.
2. **One sentence on why it matters.**
3. Lived from and to, with a bar on the time axis.
4. Size, shown as a silhouette next to a person or a hand where a sourced size exists.
5. Up to 70 words of story.
6. Mini globe at the middle of its time range, with fossil sites. Tap to open the full globe.
7. Its world: temperature, day length and three neighbours alive then *and* nearby.
8. Closest relatives in the tree, and the traditional ranks.
9. How do we know?, sources and image credit.

"Take me there" sets `T` to the middle of its range and moves the tree and globe.

### 9.1 Star species
Some organisms deserve more than a card. A **star species** has a full page, opened from its card with "Full story", from search, or by link (`?star=dimetrodon`). Stars have a small star mark on the tree and keep their own row earlier than others when zooming in.

**Launch with 12:** *Dimetrodon*, *Tyrannosaurus*, *Spinosaurus*, *Tiktaalik*, *Indohyus*, *Basilosaurus*, *Archaeopteryx*, *Anomalocaris*, *Dickinsonia*, *Meganeura*, a trilobite, woolly mammoth. Grow to 40 in Phase 5; propose the other 28 for my approval, and include plants, microbes and living species, not only large animals.

**Page contents**
1. A large picture, stone or ink, with its inner detail (section 10).
2. Size next to a person.
3. Four to six labelled body features, each saying what it did and what the evidence is. Labels are HTML placed over the picture, with a numbered list below it, so they work on phones and with screen readers.
4. The story: 200 to 300 words in short sections.
5. **Its world:** globe, climate and day length at its time, and who lived alongside it in the same region.
6. **Found by:** who, where and when, with a link to a museum or paper that shows the real fossil.
7. **What we got wrong:** how ideas about it changed, or what is still argued about. Examples to research: how well *Spinosaurus* swam; *Dimetrodon* being closer to mammals than to dinosaurs. **[verify]**
8. Its place in a great transition, if any, then sources and credits.

If a section has no sourced content, leave it out. Do not pad it.

---

## 10. Pictures

**One look, two materials.** Every picture is made from the species' silhouette. The material tells the visitor something:

- **Extinct: a sandstone slab** with the shape raised in it, like a fossil.
- **Living: a hatched book plate**, cream lines on black, like an old natural history book.

So stone means gone and ink means alive, everywhere in the product. No photos, no downloaded artwork, no mix of other styles.

### 10.1 How they are made **[tested]**
`tools/build_pictures.py` inflates each outline into a soft relief, lights it from the upper left, then draws it as stone or as ink. It reads `status` in `tree.json` to choose. It is a calculation, not an image model, so **it cannot invent anatomy**. All 149 are in `data/img/pictures/`: 58 slabs and 91 plates, WebP with transparency, 8 MB in total, 150 KB at most each.

- `tools/picture_settings.json` flattens leaves and wings (`cap`) and marks thin parts such as the sails of *Dimetrodon* and *Spinosaurus* (`thin`), which would otherwise look like balloons.
- On the tree and below 96 px **[start]**, use the plain silhouette SVG for both kinds.
- Lazy-load pictures, with width, height and `style` from `pictures.json`.
- Slab brown is the one exception to "timescale colours only" in section 12. Never use it for anything else.

### 10.2 Being honest about the stone
The slabs are illustrations, not photographs of fossils. Most real fossils are bones, teeth, shells, leaves or prints, and rarely a whole body shape.

- Under every slab: "Illustration in fossil style. Real fossils of this species: …", completed from a source, for example "bones and teeth". If no source was read, end after "style."
- Never call a slab "the fossil of" anything, and never show one as evidence.
- "Found by" on star pages links to a museum or paper with the real specimen.

### 10.3 Living species have fossils too
46 of the 91 living species have a dated fossil record in our data, either their own or that of a close relative (`rangeOf` says which). Being alive decides the picture, but the fossils are not hidden:

- The card shows a small stone chip reading "Also known from fossils", with the date of the oldest one. Follow the trust rules in section 13: if the range is in doubt, write "first fossil uncertain" and no date; if it belongs to the genus or a relative, say so.
- The other 45 have no dated record in our data. Say "No dated fossil in our data", never "has no fossils".
- The chip opens the fossil sites on the globe, if there are any.

### 10.4 When time moves
- **In the extinction view**, when a species disappears its silhouette on the tree fades to stone brown, then to the dim state. With reduced motion, it changes at once.
- **In a great transition**, the extinct steps are slabs and the living end point is a plate, so the last step visibly comes to life.
- A species card always shows its status today, whatever `T` is.

### 10.5 Outlines that need work
`pictures.json` has a `review` field for each picture:

| Status | Species | What to do |
|---|---|---|
| `redraw` | trilobite, graptolite, *Bangiomorpha*, belemnite, Nile crocodile | the outline shows a different-looking relative, or only a skull. Find a better free silhouette or draw one from a cited figure |
| missing | *Glossopteris* | same. The file in the first data pack was a living fern with the same name and was removed |
| `detail` | ammonite, nautilus, *Dickinsonia*, coccolithophore, streptomycete, hay bacillus, garden snail, oyster | the outline is acceptable but too plain. Add inner lines, such as a shell's coil |

Until a `redraw` picture is fixed, the card must say "Outline of a relative". The same goes for every silhouette whose `match` is `relative`; for `same genus`, name the species shown.

### 10.6 Inner detail
Inner lines add what an outline cannot show: eye, mouth, shell coil, body segments, sail spines, feathers. Write them as strokes in `data/img/details/<id>.svg`, with the same `viewBox` as the silhouette, then run `python3 tools/build_pictures.py <id>`. The script carves them into the stone or inks them on the plate **[tested]**.

- Needed for the 12 star species, the 8 plain ones above and every step of a great transition. Optional elsewhere.
- Base each on a cited published figure. Redraw, never trace. Leave out anything the figure does not show.
- List them all for my review, next to the figure they came from.

### 10.7 Pictures from an AI image model
Not needed, and not part of the build: Claude Code has no image generator. If I later add some for star species, they must start from the same silhouette, use one fixed style description, match the outline, and be labelled "AI-generated reconstruction". I check each against a cited reconstruction for the number of fingers, limb position, teeth and feathers before it goes in. The site must be complete without them.

### 10.8 Credits
- Silhouettes come from PhyloPic: 123 public domain, 11 CC BY, 15 CC BY-SA. Each picture keeps the credit of its silhouette and says that it was changed. Pictures made from CC BY-SA outlines are CC BY-SA too.
- **Allowed licences:** public domain, CC0, CC BY and CC BY-SA. **Not allowed:** NonCommercial or NoDerivatives, so that a future app with adverts or a price remains possible.
- Credits show on the card and on one full credits page. `tests/data.test.mjs` fails on any picture without a credit.

---

## 11. Things to do

**Meet your cousin.** Pick two species, or one and yourself. The tree draws both paths back to where they meet, `T` travels there, and the card says: "You and a fly agaric share an ancestor that lived around X million years ago. Earth then: …". Shareable by link: `?cousin=human,fly-agaric`. If the split is debated, show the range.

**Walk home.** From any species back to the first cells, one branching point at a time. Each stop says who else joins the family there. About 25 stops from humans **[start]**.

**Who lived together?** At any `T`, list who was alive, grouped by region. Also compare two species: "*Tyrannosaurus* lived closer in time to you than to *Stegosaurus*", worked out from the data and shown on the axis. This example holds in the data: *Tyrannosaurus rex* ends at 66 Ma, and *Stegosaurus stenops* ends no later than 143.1 Ma, about 75 million years before the first *T. rex* at 68 Ma. Compare like with like: from its last record, *T. rex* is 66 million years from us and at least 77 from *Stegosaurus*.

**Invented twice.** Highlight every separate origin of a feature. Launch with five: powered flight, camera-like eyes, streamlined sea-hunter shape, true multicellular bodies, and warm-bloodedness. Each needs a source for how many origins are accepted.

**Great transitions.** Big changes that can be followed step by step. The visitor scrubs along a path of 5 to 8 species. At each step `T`, the tree and the globe move, the species appears, and one or two tracked features change in a simple diagram.

| Transition | Steps | Features to follow | When |
|---|---|---|---|
| **Fins to limbs** | *Eusthenopteron*, *Tiktaalik*, *Acanthostega*, *Ichthyostega*, a living amphibian | limb bones, neck | launch |
| **Land to whales** | *Indohyus*, *Pakicetus*, *Ambulocetus*, *Basilosaurus*, blue whale; hippo shown as the closest living relative | hind legs, nostril position | launch |
| **Dinosaurs to birds** | propose steps | feathers, arm to wing | Phase 5 |
| **Early relatives to mammals** | from *Dimetrodon* onwards; propose steps | jaw bones becoming ear bones | Phase 5 |
| **Plants onto land** | propose steps | water transport, roots, seeds | Phase 5 |
| **Apes to humans** | propose steps | walking upright, brain size | Phase 5 |

Rules for every transition:
- **It is not a chain of ancestors.** Draw each species as a side branch off the route, never as beads on a line, and never use an arrow from one species to the next. A fixed line on the screen says: "These are cousins of the real ancestors. They show what the change looked like."
- Order the steps by how closely each is related to the end point, not by age. When a step is younger than the one after it, say so on screen. *Indohyus* and *Pakicetus* are a good example **[verify]**: papers put *Pakicetus* at 50 to 48.6 Ma, but the database only places *Indohyus* somewhere in 56 to 37.7 Ma, which is too coarse to say which is older. Without a paper that settles it, say "about the same age". So are the fossil footprints that appear to be older than *Tiktaalik* **[verify]**.
- Show the gaps. If millions of years have no fossils, leave the space empty and label it.
- Never imply a goal. Fins did not become legs "in order to" walk on land. Say what the feature was useful for at each step.
- Diagrams are simple original line drawings in SVG, with the same bone in the same tone at every step so the eye can follow it. Base each on a published figure, cite it, redraw it rather than trace it, and mark it "Simplified". I approve each diagram.
- At most 60 words per step. Shareable by link: `?transition=whales&step=3`.
- Every step species must exist in the tree and have a card.

**Tours.** Each has 8 to 12 stops; a stop sets `T`, focus and view and shows at most 50 words. Next and Back only, no autoplay. Launch with four:
1. Four billion years in five minutes
2. The five great dyings
3. How flowers changed the world
4. A small place through deep time (the pinned city)

**Daily puzzle.** One mystery species a day, the same for everyone, picked by hashing the UTC date (mulberry32). The visitor sees a silhouette and taps where it belongs on the tree. Each wrong try reveals a clue: when, where, a feature, then a relative. Five tries. The result says how close the last guess was in shared history, with a spoiler-free text to copy. No streaks.

**Search.** By common or scientific name or group, typo-tolerant, across all nodes. Works from every view.

---

## 12. Interface

**Art direction:** a natural history museum after closing time. True black background (#000000, good on OLED), bone-white line drawing, and small engraved-style labels. **The official timescale colours are the only colours used, apart from the sandstone of extinct species (section 10).** They mark time everywhere: slider, branches, globe edge, charts. A visitor slowly learns that purple means Triassic. Those colours are for bands and lines, never small text, because several have poor contrast. Serif system font for names, clean sans for data.

This keeps it clearly different from Lineage, which uses a gold and ink atlas look.

**Phone portrait:** one main view at a time, Tree, Globe or Vitals, switched by tabs or swiping. The time slider stays fixed at the bottom with the tabs. A thin summary line above it always shows temperature, day length and number of species alive in our tree. Swiping views must not clash with dragging the globe, so views swipe only from the header or tabs.

**Tablet:** landscape puts the tree left at about 60%, with globe and vitals stacked right. Portrait puts the globe above the tree.

**Desktop (≥1100 px):** tree, globe and species panel side by side, with vitals and slider across the full bottom, sharing one time axis.

**Ultrawide (≥1800 px wide and at least 2:1):** use the width for more information, not bigger things.
- **Reference layout, 3440 × 1440 at 100% scaling, maximised browser** (about 3440 × 1300 usable) **[start]**: tree 2120 px, globe 860 px, species panel 460 px, all about 1040 px high; vitals and slider use the bottom 260 px at full width. That is about 3.7 million canvas pixels, inside the 6 million budget, so it runs at full sharpness.
- At 125% Windows scaling the same monitor reports about 2752 × 1040. Keep the panel at 420 px or more and shrink the tree first.
- Half the monitor (1720 px wide, a common way to work) gets the normal desktop layout, and must look finished too.
- At other sizes: tree takes what is left, globe about 25%, species panel always open at 420 to 480 px **[start]**. The time axis gets the full width, which is where ultrawide really shines.
- Text columns never exceed 70 characters. The globe never exceeds 900 px. Rows stay 26 px, because an ultrawide is wide, not tall.
- Keep selected things near the middle: opening a species must not put its card and its place in the tree at opposite edges.
- Above 3840 px, centre the layout and leave plain black at the sides.
- A narrow window on a wide monitor gets the normal layout. Go by window size, never by device.

**First visit:** no tutorial. The page opens on the play-through from the first life to now, with a Skip button. It ends on "You are here", with the human tip selected and four choices: Explore, Meet your cousin, Take a tour, Great transitions. With reduced motion, go straight to the end state.

**Accessibility:** touch targets at least 44 × 44 px, text contrast at least 4.5:1, `prefers-reduced-motion` respected, safe-area insets, `100dvh` layout. The tree also exists as a nested HTML list ("List view") for screen readers and anyone who prefers it.

**Saving:** `localStorage`, key `earth-kin.v1`, in try/catch with a `schemaVersion`. Only settings, pinned place, tours finished and today's puzzle.

**No audio in v1.**

---

## 13. Data sources

| Need | Source | Licence | Notes |
|---|---|---|---|
| Timescale | ICS chart on GitHub, 2026-06 | CC BY 4.0 | read and tested; not blocked in cloud |
| Temperature, CO₂ | PhanDA on GitHub | CC BY 4.0 | read and tested; not blocked in cloud |
| Relationships of living species | Open Tree of Life | partly CC0; the rest is released with no licence statement | 140 of 150 species matched, 100 are in its joined-up tree. Ten extinct ones have no match |
| Placement of extinct species | published studies, by hand | facts, with citation | the slowest part |
| Split dates | published studies, by hand | facts, with citation | 77 of 107 branches have a published date, 29 have limits only, 1 (Alveolata) has none. **See the TimeTree warning** |
| Fossil ranges and sites | Paleobiology Database | CC BY 4.0, confirmed by the Creative Commons announcement of 2013. Credit required | see the warning on ranges below |
| Continents | Merdith et al. 2021 | CC BY 4.0, confirmed | tested against the live service |
| Silhouettes | PhyloPic | varies per image; NC and ND ones were skipped | recorded per file |

**TimeTree warning.** TimeTree is the obvious place for split dates, but its site offers its data openly for personal research and teaching only, and asks that other uses be requested. Do not copy its data in bulk. Use it to find studies, then cite the study. Emailing `info@timetree.org` for permission is an option for me, not for you.

**The database's fossil ranges are not automatically right.** Single misidentified fossils stretch them. For every tip, compare its range with a published source and flag differences over 10%.

This turned out to matter **[data]**. First records for 46 of the 104 species with a range now come from papers: human went from 5.3 to about 0.3 Ma, woolly mammoth from 7.2 to 0.8–0.6, *Triceratops* from 84–72 to about 67, *T. rex* from 84–72 to 68, the coccolithophore from 100 to 0.29. **29 species are still in doubt** (`data/raw/review_flags.json`); a published range was searched for and not found, and `rangeNote` says what was. The other 29 come from the database alone and raised no warning.

- `checked: true`: show the range normally.
- `checked: false` and not flagged: show it, with "from a fossil database" on the card.
- flagged: do not draw a solid bar or state a first date. Show "first fossil uncertain".
- If `rangeOf` names a genus or a relative, say so on the card. Oak, honeybee, staghorn coral, lungfish and tuatara are such cases: the date is not for that species.

Also beware of shared names: "Acanthostega" and "Glossopteris" each matched an unrelated organism in one database, and both were corrected.

### 13.1 Validator
`tests/data.test.mjs` exists and passes. It covers structure, dates, sources, licences, plates and the reference values. It prints gaps instead of failing on them, so before release turn these gaps into failures and add the checks for texts, tours, transitions and stars.

`node tests/data.test.mjs` must fail if:
- a node has no parent (except the root), there is a loop, or an id repeats
- a child's split or first record is older than its parent's split
- `first` is younger than `last`, or a living species has `last` above 0
- a value has no source, or a source id does not exist
- an image is missing its author, licence or link, or has a banned licence
- a card or tour stop is over its word limit, or contains a banned phrase from section 8
- any **[verify]** value is still marked unchecked
- a tour, event, puzzle, transition or star page points to something that does not exist
- a transition step is an ancestor node instead of a tip, or a diagram has no cited figure
- a star page has no source for a labelled feature

It also prints a summary: tips by group, share extinct, confidence counts, and total file sizes.

---

## 14. Performance

Smoothness is part of the design: dragging time must feel attached to the finger. Build this in from Phase 1. Do not leave it to the end.

### 14.1 Targets

| | Target |
|---|---|
| Work per frame while dragging time | 8 ms or less on a laptop or PC, 12 ms or less on phone and tablet **[start]** |
| Frame rate | matches a 60 Hz screen with no visible stutter; goes higher on 90 to 165 Hz screens when there is room |
| Response to a tap | something visible within 100 ms |
| Downloaded before first use | under 400 KB gzipped, images excluded. All data so far is 370 KB, but only about 160 KB is needed at first: load `coast.json` when the globe first stops, and `sites.json` when a card first opens |
| Usable on a normal 4G phone | within 3 seconds **[start]** |
| Processor use when nothing moves | none: no running animation loop |

All movement is based on elapsed time, never on frame count, so it runs at the same speed at 60 and 144 Hz.

### 14.2 Limit total pixels, not only sharpness **[tested]**
Large monitors are slow because of how many pixels are drawn. A sharpness limit of 2 alone is not enough:

| Screen, full window | Pixels at the limit of 2 |
|---|---|
| Galaxy S25 Ultra | 1.5 million |
| iPad mini | 3.4 million |
| Ultrawide 3440 × 1440 | 5.0 million |
| MacBook Air 13 | 5.6 million |
| Super ultrawide 5120 × 1440 | 7.4 million |
| 4K monitor at 150% | 8.3 million |
| 5120 × 2160 at 125% | 11.1 million |

These were calculated from typical screen sizes, not measured on the devices. Use one budget shared by all visible canvases:

```
scale = min(devicePixelRatio, 2, sqrt(BUDGET / total visible canvas area in CSS px))
BUDGET = 6,000,000 [start]
```

Recalculate on resize, zoom, rotation and when the window moves to another monitor. Text outside charts is HTML, so it stays sharp at any scale.

### 14.3 Draw less
- **One animation loop** for the whole app. Pointer events only update state; drawing happens at most once per frame. Each view redraws only if something it shows has changed.
- **Views that are not visible do no work.** On a phone only one of Tree, Globe and Vitals draws.
- **Vitals:** draw the curves once to a stored image. While dragging, only the marker and numbers change.
- **Tree:** collapsed branches are never drawn or measured, so 600 species cost about the same as 150. Store label widths; do not measure text every frame.
- **Globe:** keep outlines in typed arrays and calculate one rotation per plate per frame. In a Node test on a cloud machine, moving 40,000 outline points took 0.5 ms **[tested]**. Painting is the real cost, so prepare two versions: simple outlines while moving, full detail within 150 ms of stopping **[start]**.
- **During a drag, update only** the tree, globe, marker and short readouts. Lists such as "who lived together" and card contents wait until the finger stops.
- Avoid what is slow on phones: canvas shadows and filters, `backdrop-filter`, large blurs, big CSS shadows on moving panels, and animating anything other than `transform` and `opacity`.
- No new objects or arrays inside the drawing loop where reuse is possible, to avoid small pauses from memory clean-up.

### 14.4 Adapt to the device
- Three quality levels. **High** is as described. **Medium** drops the budget to 4 million pixels and always uses simple outlines while anything moves. **Low** drops it to 2.5 million and turns off decorative fades **[start]**.
- Start at High. Step down if work per frame stays over target for 60 frames; step back up only after 10 calm seconds, at most once per visit, so quality does not flicker.
- Measure real speed. Never guess from the device name or browser.
- Battery savers can cap a browser at 30 frames per second. If frames are slow but the work is small, leave quality alone.
- Never remove information at any level. Only smoothness and decoration may change.

### 14.5 Loading and memory
- Load in this order: page and tree index, timescale, then globe and climate data, then card texts by group. The tree must be usable before the globe arrives.
- Estimate from made-up data the size of 600 species: 15 KB for the tree index and 50 KB for all card texts, both gzipped.
- Pictures: lazy-loaded, with width and height set so nothing jumps, and `decoding="async"`.
- Keep at most about ten pictures decoded in memory. Phones and tablets close heavy tabs.
- Stop everything when the tab is hidden.
- Offline support through a small service worker, added in Phase 5 only.

### 14.6 Checking it
- `?perf=1` shows a small overlay: frame rate, work per frame (average and worst), total canvas pixels, scale and quality level. It has a button that plays a fixed 20-second drag and shows a result I can copy.
- `node tests/perf.test.mjs` times the tree layout and globe calculations with 600 species and full outlines, and fails if either takes over 2 ms.
- At the end of **every phase that changes a view**, I run the 20-second test on phone, iPad, MacBook and PC with an ultrawide window. Record the results in `spec/perf-log.md`. Do not start the next phase while a device misses its target.

---

## 15. Phases

**Phase 0: Data check (go or no-go).** No site yet. From each source in section 13, fetch real data for five test species: human, *Tyrannosaurus*, a trilobite, *Glossopteris* and *E. coli*. Write `spec/data-report.md` with: what worked, what was blocked, the exact licence text and link for each source, sample records, and the plate model turned into rotations for ages 0, 66, 252 and 500. Test that rotated outlines match the plate service within 1 degree, if it is reachable. Finish with the proposed list of 150 species.
*Pass if:* the data is real, the licences allow a public site, and I approve the list. **Stop here and wait for my decision.**
*Status, 22 December 2026:* data collected for all 150 species, not only five; see `spec/data-report.md`. The list of 150 is approved. Split dates are sourced for 77 branches. The database licence is confirmed. Still open: 29 fossil ranges that no readable paper settles; section 13 says how to show them. **Phase 0 is complete. Start at Phase 1.**

**Phase 1: Tree and time.** 150 species with sourced dates, tree with zoom, slider, true-scale toggle, species cards with silhouettes, search, links, validator.
*Pass if:* the performance test passes on all my devices, I can find any species within 20 seconds on my phone, and dragging time makes me want to keep dragging. **Stop here and wait for my decision.**

**Phase 2: Globe and vitals.** Section 5 and 6, all layouts, pinned place.
*Pass if:* the performance test still passes on all my devices, and I can watch Timișoara travel and tell what the climate was.

**Phase 3: Stories.** Events, extinction view, trust layer, opening play-through, 12 star species, the first two great transitions, then four tours. Build one star page (*Tiktaalik*) and the fins-to-limbs transition first, and stop for my review before making the rest.
*Pass if:* I would send the whale transition to a friend.

**Phase 4: Things to do.** Cousins, Walk home, Who lived together, Invented twice, daily puzzle.

**Phase 5: Grow and polish.** Grow to 600 species in batches of about 75, each batch passing the validator with a list of ten random facts for me to check by hand. Grow to 40 star species and add the remaining four transitions. Then list view, final performance check and accessibility pass, offline support, icon and share image, README, GitHub Pages deployment.

**Later, not in this build:** Romanian translation, sea level, Moon distance, detailed range maps, more than 600 species, 3D models, sound, sharing data with Deep Time or Lineage. Do not add hooks or stubs for these.

---

## 16. Done means

- [ ] Every fact on screen has a source that opens, and the validator passes
- [ ] No **[verify]** values remain unchecked
- [ ] Dragging time updates tree, globe, vitals and counts together
- [ ] Any state can be shared by link and reopened exactly
- [ ] Works in portrait and landscape at 360, 768, 1440, 1720 and 3440 px wide with no page scroll or clipped controls
- [ ] The 20-second performance test meets its target on phone, tablet, laptop and the 3440 × 1440 ultrawide
- [ ] No external requests and no console errors
- [ ] Uncertain things look uncertain
- [ ] No transition reads as a ladder or a line of ancestors
- [ ] Every image has its credit, and none has a banned licence
- [ ] README covers running locally, deploying, project structure, adding a species, refreshing data, and licences: GPL-3.0 for code (`LICENSE`), and each source's own terms for data and images (`LICENSE-DATA.md`, updated whenever a source or picture is added)

---

## 17. What changed on 22 December 2026

| Section | Change | Why |
|---|---|---|
| Setup | eight more domains; how to live with Wikimedia's limits | they were needed or got in the way |
| 2 | data file list | matches the pack |
| 4.1 | `first` and `last` became pairs; three new fields | fossils are dated to intervals; unchecked facts must be visible |
| 5.1 | rotations at chosen moments, not every 5 million years | more accurate and a quarter of the size |
| 5.4 | Timișoara's pin starts at 319 Ma | the model has no crust there earlier |
| 6 | day-length table replaced; no joining line | published methods contradict each other |
| 6 | oxygen is a few stated ranges | no usable published range could be downloaded |
| 7 | percentages now have sources; two questions raised | the sources disagree |
| 10, 13, 14, 15 | status, licences, sizes | measured |

**Second update, the same day**

| Section | Change | Why |
|---|---|---|
| Setup | `idp.nature.com` added | nature.com article pages do not open without it |
| 4.1, 13 | published split dates for 77 branches (was 47); new field `splitKind` | the missing dates were looked up |
| 4.1 | 29 branches carry limits only | no readable study dates them; they must not look like dates |
| 13 | 12 first records replaced from papers, and fossil pins trimmed to match | the database values were clearly wrong |
| 6, 7 | day length at 70 Ma; extinction shares from Barnosky 2011 | those sites now open |
| 10 | photos skipped | your decision |

**Third update, the same day**

| Section | Change | Why |
|---|---|---|
| 13 | first records for 34 more species read from papers; 29 still in doubt (was 62) | the flagged ranges were checked one by one |
| 13 | rules for showing checked, unchecked and doubtful ranges | the three need to look different |
| 5 | 2,247 fossil pins (was 2,333) | pins that contradict the corrected ranges were removed |

**Not collected, because it must be written and not fetched:** card texts, tours, transitions, star pages, sizes, regions for living species, confidence levels, and traditional ranks for display.

**Fourth update, the same day**

| Section | Change | Why |
|---|---|---|
| 10, 9.1 | all pictures are engravings made from silhouettes; photos and downloaded art dropped | your decision: one consistent look |
| 10.2 | 5 outlines to redraw, 8 to detail, *Glossopteris* removed | found by looking at all of them |
| 13 | Paleobiology Database licence confirmed | Creative Commons announcement |
| 11 | two examples corrected to the newer dates | they still used old database values |
| 18 | one-run mode | your request |

**Fifth update, the same day**

| Section | Change | Why |
|---|---|---|
| 10 | extinct species are sandstone slabs, living ones hatched book plates | your decision; the material now carries meaning |
| 10.2, 10.3 | honesty rules for the slabs; living species show their fossil record as a chip | slabs could be mistaken for real fossils, and living species have fossils too |
| 2 | `engravings` renamed to `pictures` | there are two styles now |

---

## 18. One-run mode

Use this only when I ask for it. It builds Phases 1 to 4, and the polish part of Phase 5, in one session with 150 species. The growth to 600 is a separate job afterwards.

**These rules replace every "stop and wait" in this spec**
1. Work on a branch called `build`. Never push to `main` and never deploy. I publish after my review.
2. Keep one todo per line of the list below. Tick it only when its check passes. Commit at the end of each phase, named after it, so any phase can be undone.
3. Decide and log. Where the spec asks for my approval, choose, and write the choice, the reason and the alternatives in `spec/review.md`.
4. If a source is blocked or a licence unclear, leave the item out, log it and carry on. The empty field shows as "not known yet".
5. Never fill a gap from memory, however small. "Never invent science" is stronger than finishing.
6. Stop early only if: the data test fails and cannot be fixed, the tree cannot meet its performance test, or something would need a licence that is not allowed.
7. The performance checks on my devices cannot run here. Run `tests/perf.test.mjs`, build the `?perf=1` overlay, and list the device checks for me.

**Todos**

*Phase 1: Tree and time*
- [ ] Shared state, URL state, strings, config, and the single animation loop
- [ ] Time axis, timescale bands, slider, true-scale toggle, play button; test against section 3
- [ ] Tree model, layout and zoom, alive-at-T, lost branches, faint undated joins; test against section 4.3
- [ ] Cards with silhouettes, pictures, fossil chip, ranges by trust level, sources
- [ ] Card texts for 150 species, each from a source opened in the session
- [ ] Sizes, living regions, ranks and confidence levels, or logged gaps
- [ ] Search; performance overlay and test

*Phase 2: Globe and vitals*
- [ ] Globe with rotations, two outline versions, uncertain and unknown states
- [ ] Fossil pins, living regions, pinned place
- [ ] Vitals: temperature, CO₂, day length points, oxygen ranges
- [ ] Phone, tablet, laptop, half-width and 3440 × 1440 layouts

*Phase 3: Stories*
- [ ] Complete `events.json` to about 30, with sources and texts
- [ ] Extinction view; trust layer; "What we simplified" page; opening play-through
- [ ] Pictures: section 10.5 fixes, section 10.6 details, and what the real fossils are (10.2)
- [ ] 12 star pages
- [ ] Fins to limbs, then land to whales, with diagrams
- [ ] Four tours

*Phase 4: Things to do*
- [ ] Meet your cousin; Walk home; Who lived together
- [ ] Invented twice, with sourced origin counts
- [ ] Daily puzzle

*Phase 5, polish only*
- [ ] List view, reduced motion, contrast, touch targets
- [ ] Offline support, icon, share image, README, credits page
- [ ] Full test run; every remaining **[verify]** resolved or removed from the site
- [ ] `spec/review.md` finished: choices to approve, gaps, pictures and diagrams to check, ten random facts per phase, device tests to run

**Prompt to paste**

> Read spec/earth-kin-spec.md in full, then spec/data-report.md. Phase 0 is done. Build in one-run mode as section 18 describes. Create the todos first, then work through them in order. If the session ends early, continue from the todos and the last commit.
