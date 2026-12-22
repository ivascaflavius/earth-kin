# Earth Kin: build specification

**Name:** Earth Kin. **Repo:** `earth-kin`. **Tagline:** "Meet your fellow earthlings, four billion years of them."

**How to use this file:** put it in the repo as `spec/earth-kin-spec.md` and tell Claude Code: "Read spec/earth-kin-spec.md in full. Do Phase 0 only, then stop and summarise." Continue one phase at a time.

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
```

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
- Target devices: Galaxy S25 Ultra (portrait first), iPad mini (both orientations), MacBook Air.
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
data/                 tree.json, cards/, plates.json, coast.json,
                      timescale.json, climate.json, daylength.json,
                      events.json, tours.json, transitions.json,
                      stars/, sources.json, img/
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
Source: `github.com/i-c-stratigraphy/chart`, file `chart.ttl`, version 2026-06, CC BY 4.0. It is the official chart as RDF, with ages, margins and colours. Extract eons, eras, periods and epochs, plus stages for the Phanerozoic. The extraction test must match these start ages:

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
| `split` | for branches: age when it divided into the children shown, with `lo` and `hi` |
| `first`, `last` | for tips: oldest and youngest known record; `last` is 0 if alive |
| `status` | living, extinct, or recently extinct |
| `conf` | confidence, 1 to 4 (section 8) |
| `src` | list of ids in `sources.json` |
| `ott`, `pbdb`, `wd` | ids in Open Tree, Paleobiology Database and Wikidata, if they exist |
| `img` | image id |

**Two ages that must not be confused.** A lineage's *split* from its relatives is usually older than its *first fossil*. Draw the known range (`first` to `last`) as a solid line and the inferred part (parent's `split` to `first`) as a thin dotted line, and explain this in the legend.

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

Show me the full list of 150 before writing any cards. I will approve or change it.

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
- **Model:** Merdith et al. 2021, valid 0 to 1000 Ma, one consistent model for the whole span. Confirm its licence in Phase 0.
- **Method:** store the present-day outlines once, each with its plate id, plus each plate's rotation every 5 million years. In the browser, interpolate between rotations with slerp and draw. This moves smoothly and is far smaller than storing 200 maps.
- `tools/plates.py` uses `plate-model-manager` and `pygplates` from PyPI; model files come from `repo.gplates.org`. If that fails, request outlines from `gws.gplates.org/reconstruct/coastlines/?time=…&model=MERDITH2021` and fit each plate's rotation from the moved points.
- Respect each outline's valid time range. A piece of crust that had not formed yet must not be drawn.
- Simplify outlines to a combined 150 KB gzipped at most **[start]**.

**Say this on the globe itself:** "Today's outlines, moved to where they were. Real coastlines were different, because seas rose and fell."

- Before 540 Ma draw outlines dashed, marked "less certain". Before 1000 Ma show a plain ocean globe with "No reliable map this far back". Never invent one.

### 5.2 Drawing
- Hand-written orthographic projection on a 2D canvas. No WebGL or map library. Clip outlines at the edge of the visible half.
- Drag to turn, pinch to zoom. While `T` moves, turn slowly to keep the selected species in view, unless the visitor has just dragged.
- Show latitude lines for the equator, tropics and polar circles, so climate is readable.

### 5.3 Where species lived
- **Extinct species:** up to 40 fossil sites each from the Paleobiology Database, chosen to cover the range.
- **Use the database's present-day coordinates and move them with our own plate model.** Its ready-made ancient coordinates may come from a different model, which would put pins in the sea.
- **Living species:** a simple list of regions with one representative point each. No detailed range maps in v1.
- Label the pins "Fossils found here", because absence of fossils is not absence of the animal.

### 5.4 Pin a place
The visitor taps a modern place, or picks from about 40 cities; Timișoara is the default. The pin rides its plate back through time and shows the latitude at each moment. State that it follows the crust beneath the place, which may have been under the sea or not yet assembled.

---

## 6. Vital signs

A strip of small charts that share the time axis, with a marker at `T` and the current value in words and numbers. Tapping one enlarges it.

| Sign | Source | Coverage |
|---|---|---|
| Temperature | PhanDA, Judd et al. 2024 | 0 to 485 Ma |
| CO₂ | the same file | 0 to 485 Ma |
| Day length, days per year | Mitchell & Kirscher 2023, plus fossil and rock evidence | most of Earth's history, sparse |
| Oxygen | published model range, chosen in Phase 0 | 0 to 540 Ma, then broad steps |

**Temperature and CO₂ [tested].** File `5_Outputs/PhanDA_GMSTandCO2_percentiles.csv` in `github.com/EJJudd/PhanDA`, CC BY 4.0, 85 rows. Draw the median (`GMST_50`, `CO2_50`) with the 5 to 95% band. The import test must match:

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

**Day length.** Join a few evidence points with straight lines and show the uncertainty. Starting anchors:

| Age | Hours | Status |
|---|---|---|
| 0 | 24.0 | known |
| 70 Ma | 23.5 | **[verify]**, fossil clam growth lines |
| 400 Ma | about 22 | **[verify]**, fossil coral growth lines |
| 620 Ma | about 22 | **[verify]**, tidal rock layers |
| 1000 to 2000 Ma | about 19, nearly constant | Mitchell & Kirscher 2023, Nature Geoscience 16, 567–569 |

Days per year = 8766 / hours. The year itself barely changed; explain that the days were shorter, so more of them fitted in.

**Oxygen.** Models disagree strongly, so show a band and never a single line. Before 540 Ma use broad steps, such as "almost none", then "a little" after the Great Oxidation at about 2400 Ma **[verify]**.

**Left out of v1:** sea level, because published curves disagree too much for a simple chart.

---

## 7. Great dyings and other events

`events.json` holds about 30 events: origins (first cells, oxygen, complex cells, animals, land plants, four-limbed animals, flowers, our species), ice ages, impacts, supercontinents and extinctions. Each has an age range, a one-line title, up to 80 words, sources and linked species.

| Extinction | Age (Ma) | Estimated share of species lost |
|---|---|---|
| End-Ordovician | 445.2 to 443.1 | about 85% **[verify]** |
| Late Devonian | around 372.15 | about 75% **[verify]** |
| End-Permian | 251.902 | 80 to 95% **[verify]** |
| End-Triassic | 201.4 | about 80% **[verify]** |
| End-Cretaceous | 66.0 | about 75% **[verify]** |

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

1. Picture, common name, scientific name in italics, status.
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
1. A large illustration, or the best fossil photo if no suitable art exists (section 10).
2. Size next to a person.
3. Four to six labelled body features, each saying what it did and what the evidence is. Labels are HTML placed over the picture, with a numbered list below it, so they work on phones and with screen readers.
4. The story: 200 to 300 words in short sections.
5. **Its world:** globe, climate and day length at its time, and who lived alongside it in the same region.
6. **Found by:** who, where and when, with a photo of the real fossil.
7. **What we got wrong:** how ideas about it changed, or what is still argued about. Examples to research: how well *Spinosaurus* swam; *Dimetrodon* being closer to mammals than to dinosaurs. **[verify]**
8. Its place in a great transition, if any, then sources and credits.

If a section has no sourced content, leave it out. Do not pad it.

---

## 10. Pictures

- **Silhouettes** for nearly every tip from PhyloPic, as SVG recoloured by CSS. If a species has none, use its nearest relative's and label it "a relative".
- **Photos** for living species from Wikimedia Commons.
- **Extinct species:** a fossil photo first. Artwork is allowed only if the licence permits and it looks current; label it "Artist's reconstruction".
- **Star species** need an illustration search on Wikimedia Commons first. For each one, give me two or three candidates with licence, artist, year and any known mistakes, and let me choose. Commons marks some outdated reconstructions as inaccurate; never use those.
- **No AI-generated pictures of organisms.** If no good art exists, use a fossil photo and the silhouette, and list the gap for me.
- **Allowed licences:** public domain, CC0, CC BY and CC BY-SA. **Not allowed:** anything NonCommercial or NoDerivatives, so that a future app with adverts or a price remains possible.
- `tools/images.mjs` records author, licence, link and source page for each file. The validator fails if any is missing. Credits show on the card and on one full credits page.
- Photos: WebP, 800 px on the long side, 60 KB at most **[start]**, lazy-loaded. Star illustrations: 1600 px, 200 KB at most **[start]**, loaded only on their page.

---

## 11. Things to do

**Meet your cousin.** Pick two species, or one and yourself. The tree draws both paths back to where they meet, `T` travels there, and the card says: "You and a fly agaric share an ancestor that lived around X million years ago. Earth then: …". Shareable by link: `?cousin=human,fly-agaric`. If the split is debated, show the range.

**Walk home.** From any species back to the first cells, one branching point at a time. Each stop says who else joins the family there. About 25 stops from humans **[start]**.

**Who lived together?** At any `T`, list who was alive, grouped by region. Also compare two species: "*Tyrannosaurus* lived closer in time to you than to *Stegosaurus*", worked out from the data and shown on the axis.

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
- Order the steps by how closely each is related to the end point, not by age. When a step is younger than the one after it, say so on screen. *Indohyus* and *Pakicetus* are a good example **[verify]**. So are the fossil footprints that appear to be older than *Tiktaalik* **[verify]**.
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

**Art direction:** a natural history museum after closing time. True black background (#000000, good on OLED), bone-white line drawing, and small engraved-style labels. **The official timescale colours are the only colours used.** They mark time everywhere: slider, branches, globe edge, charts. A visitor slowly learns that purple means Triassic. Those colours are for bands and lines, never small text, because several have poor contrast. Serif system font for names, clean sans for data.

This keeps it clearly different from Lineage, which uses a gold and ink atlas look.

**Phone portrait:** one main view at a time, Tree, Globe or Vitals, switched by tabs or swiping. The time slider stays fixed at the bottom with the tabs. A thin summary line above it always shows temperature, day length and number of species alive in our tree. Swiping views must not clash with dragging the globe, so views swipe only from the header or tabs.

**Tablet:** landscape puts the tree left at about 60%, with globe and vitals stacked right. Portrait puts the globe above the tree.

**Desktop (≥1100 px):** tree, globe and species panel side by side, with vitals and slider across the full bottom, sharing one time axis.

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
| Relationships of living species | Open Tree of Life | mostly CC0 | weak on extinct species |
| Placement of extinct species | published studies, by hand | facts, with citation | the slowest part |
| Split dates | published studies, by hand | facts, with citation | **see the TimeTree warning** |
| Fossil ranges and sites | Paleobiology Database | CC BY 4.0; confirm the current terms in Phase 0 | check outliers by hand |
| Continents | Merdith et al. 2021 | confirm in Phase 0 | |
| Silhouettes | PhyloPic | varies per image | |
| Photos | Wikimedia Commons | varies per image | |

**TimeTree warning.** TimeTree is the obvious place for split dates, but its site offers its data openly for personal research and teaching only, and asks that other uses be requested. Do not copy its data in bulk. Use it to find studies, then cite the study. Emailing `info@timetree.org` for permission is an option for me, not for you.

**The database's fossil ranges are not automatically right.** Single misidentified fossils stretch them. For every tip, compare its range with a published source and flag differences over 10%.

### 13.1 Validator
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

## 14. Performance targets

- Before the first interaction: under 400 KB gzipped, images excluded.
- Estimate from made-up data the size of 600 species: 15 KB for the tree index and 50 KB for all card texts, both gzipped. Load the index first, card texts by group when needed.
- 60 fps on the MacBook and iPad, and at least 50 fps on the phone while dragging time with the tree or globe visible.
- Cap canvas pixel ratio at 2. Draw only visible views. Stop the render loop when nothing moves.
- Works offline after a first visit through a small service worker, added in Phase 5 only.

---

## 15. Phases

**Phase 0: Data check (go or no-go).** No site yet. From each source in section 13, fetch real data for five test species: human, *Tyrannosaurus*, a trilobite, *Glossopteris* and *E. coli*. Write `spec/data-report.md` with: what worked, what was blocked, the exact licence text and link for each source, sample records, and the plate model turned into rotations for ages 0, 66, 252 and 500. Test that rotated outlines match the plate service within 1 degree, if it is reachable. Finish with the proposed list of 150 species.
*Pass if:* the data is real, the licences allow a public site, and I approve the list. **Stop here and wait for my decision.**

**Phase 1: Tree and time.** 150 species with sourced dates, tree with zoom, slider, true-scale toggle, species cards with silhouettes, search, links, validator.
*Pass if:* I can find any species within 20 seconds on my phone, and dragging time makes me want to keep dragging. **Stop here and wait for my decision.**

**Phase 2: Globe and vitals.** Section 5 and 6, all layouts, pinned place.
*Pass if:* I can watch Timișoara travel and tell what the climate was.

**Phase 3: Stories.** Events, extinction view, trust layer, opening play-through, 12 star species, the first two great transitions, then four tours. Build one star page (*Tiktaalik*) and the fins-to-limbs transition first, and stop for my review before making the rest.
*Pass if:* I would send the whale transition to a friend.

**Phase 4: Things to do.** Cousins, Walk home, Who lived together, Invented twice, daily puzzle.

**Phase 5: Grow and polish.** Grow to 600 species in batches of about 75, each batch passing the validator with a list of ten random facts for me to check by hand. Grow to 40 star species and add the remaining four transitions. Then photos, list view, performance and accessibility passes, offline support, icon and share image, README, GitHub Pages deployment.

**Later, not in this build:** Romanian translation, sea level, Moon distance, detailed range maps, more than 600 species, 3D models, sound, sharing data with Deep Time or Lineage. Do not add hooks or stubs for these.

---

## 16. Done means

- [ ] Every fact on screen has a source that opens, and the validator passes
- [ ] No **[verify]** values remain unchecked
- [ ] Dragging time updates tree, globe, vitals and counts together
- [ ] Any state can be shared by link and reopened exactly
- [ ] Works in portrait and landscape at 360, 768 and 1440 px wide with no page scroll or clipped controls
- [ ] No external requests and no console errors
- [ ] Uncertain things look uncertain
- [ ] No transition reads as a ladder or a line of ancestors
- [ ] Every image has its credit, and none has a banned licence
- [ ] README covers running locally, deploying, project structure, adding a species, refreshing data, and licences: GPL-3.0 for code, and each source's own terms for data and images
