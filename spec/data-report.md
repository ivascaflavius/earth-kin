# Data report, 22 December 2026

## Result
Every source type in section 13 returned real data for the full proposed list of 150 species, not only the five test species. This is **not yet ready to publish**: see "Your checks".

## What is in the pack
| File in `data/` | Contents | State |
|---|---|---|
| `timescale.json` | 178 units of the official chart, 2026-06 | complete; spec values match |
| `climate.json` | temperature and CO2, 85 stages | complete; all 5 spec rows match |
| `plates.json`, `coast.json`, `coast-simple.json` | Merdith 2021 rotations and outlines | complete; tested against the live service |
| `sites.json` | 2,247 fossil sites, 103 species | complete |
| `places.json` | 42 cities with plate ids | complete |
| `tree.json` | 150 species, 107 branches | draft: 104 fossil ranges (46 from papers, 29 in doubt), 77 published split dates, 29 with limits only |
| `splits.json` | split dates with the passage used | plus 2 cell-merger events |
| `events.json` | 14 events, 5 of them extinctions | about half; no texts |
| `daylength.json`, `oxygen.json` | sourced points and ranges | partial by nature |
| `silhouettes.json` | 149 silhouettes with credits | 116 exact species |
| `sources.json` | 94 sources | complete for the values present |
| `raw/` | database answers, candidates, review flags | for checking, not for the site |

## Plate test
Largest difference from the GPlates Web Service for up to 150 fossil sites. "No answer" means the service says that crust did not exist yet.

| Age (Ma) | Compared | No answer | Largest difference |
|---|---|---|---|
| 0 | 150 | 0 | 0.00° |
| 66 | 146 | 4 | 0.21° |
| 68 | 146 | 4 | 0.13° |
| 252 | 135 | 15 | 0.05° |
| 253 | 135 | 15 | 0.07° |
| 500 | 114 | 36 | 0.01° |
| 502 | 113 | 37 | 0.01° |
| 800 | 59 | 91 | 0.09° |

## Five test species
| | Fossil range used | Records of | Sites |
|---|---|---|---|
| Homo sapiens | 0.349-0.281 to today | Homo sapiens | 39 |
| Tyrannosaurus rex | 68 to 66 | Tyrannosaurus rex | 36 |
| Elrathia kingii | 506.5-497 to 504.5-497 | Elrathia kingi | 36 |
| Glossopteris | 315.2-298.9 to 161.5-143.1 | Glossopteris | 40 |
| Escherichia coli | none, as expected | - | 0 |

## Licences
| Source | Licence | Where it was read |
|---|---|---|
| ICS chart | CC BY 4.0 | licence field inside `chart.ttl` |
| PhanDA | CC BY 4.0 | LICENSE file in the repository |
| Merdith 2021 | CC BY 4.0 | Zenodo record 13635864 |
| Irisarri 2017 tree | CC0 | Zenodo record 4931312 |
| Open Tree | "Some of the data ... Creative Commons Zero"; the rest "released to the public without any particular license or waiver" | README of phylesystem-1 |
| Paleobiology Database | CC BY 4.0 | Creative Commons announcement of 19 December 2013, written with the database team. Credit required |
| PhyloPic | per file | `silhouettes.json` |

## Blocked or failing
| Host | What is missing |
|---|---|
| dates.opentreeoflife.org | allowed, but the server drops the connection |
| idp.nature.com | nature.com sends article pages through it. Missing: Mitchell & Kirscher 2023 (day length 1000-2000 Ma). Other Nature papers were read through PubMed Central |
| www.pnas.org | allowed now, but the site itself refuses automated reading (403) |

## Your checks
1. Done: the 150 in `species-list.md` were approved on 22 December 2026.
2. Done: the Paleobiology Database licence is CC BY 4.0.
3. Fossil ranges: 46 of 104 first records were read in papers (table below); 12 of them mention the date only in passing, or give it for a genus or a relative, so check these first. 29 ranges are still in doubt (second table). The other 29 come from the database alone and raised no warning. 46 more species have no dated record under their name in the database, which does not prove that none exists.
4. Tree shape: it was written by hand as a proposal, then compared with two databases. For 27 species at least one named branch is not confirmed (`placementUnchecked`). Unnamed steps (`name: null`) could not be checked this way at all and need a paper each.
5. Split dates: 29 branches have limits only (table below) and Alveolata has nothing. The rest come from different studies with different methods, so they do not form one consistent timetree.
6. Debated dates, where good studies disagree: animals (650-834 or 587-608 Ma), yeasts and mushrooms (701-1114 or 452-638), Asgard and complex cells (2190-2670 or 2790-3050), zebrafish and pufferfish (117 or 277), lizards and snakes (193 or 215), and LUCA (4519-4477, older than most estimates).
7. Stanley 2016 was read by a helper; only its 81% figure is used.

## First records checked against papers
Where the "Of" column says genus, the date is for the wider group and not the species itself. "In passing" means the paper mentions the date but does not study it.

| Species | Of | Database said | Now | Last record | Source | Basis |
|---|---|---|---|---|---|---|
| Coccolithophore | Emiliania huxleyi | 100.5-93.9 | 0.291 | living | bottner-2024 | Known from 291,000 years ago to today in deep-sea mud (Results) |
| Bangiomorpha | Bangiomorpha pubescens | 1200-1000 | 1047 | 1047 | taphonomy-2021 | Hunting Formation, about 1047 Ma (Discussion) |
| Rhynia | Rhynia, from the Rhynie Chert only | 413.02-410.62 | 409.3-404.9 | 409.3-404.9 | strullu-2023 | Rhynie Chert dated 407.1 +/- 2.2 Ma (Results) |
| Bracken | Pteridium (genus) | 23.04-13.82 | 55 | living | dinan-2023 | Genus has a fossil record of more than 55 million years (Discussion, in passing). The database only goes back to 23 Ma |
| Archaeopteris | Archaeopteris | 387.95-383.4 | 387.95-382.31 | 365.2-358.86 | guo-2023, lu-2019, ics-chart, pbdb | Givetian (Introduction) to Famennian (lu-2019, Discussion); stage limits from the ICS chart, last bound from the database |
| Glossopteris | Glossopteris | 315.2-298.9 | 300 | 252.6-252.3 | prevec-2022, fielding-2019 | From about 300 Ma (Introduction) to its collapse before 252.3 Ma (fielding-2019, Abstract). The later records in the database are not used |
| Ginkgo | Ginkgo (genus) | 251.902-250.8 | 170 | living | ferrer-2023 | Genus at least from the Jurassic, 170 Ma (Introduction, in passing) |
| Archaefructus | Archaefructus | 125.77-121.4 | 125 | 125 | zeng-2014 | About 125 Ma (Introduction) |
| English oak | Quercus (genus) | 11.63-5.333 | 56 | living | kremer-2020 | Fossil pollen from the Paleocene-Eocene boundary, 56 Ma (Introduction). For the genus, not English oak itself |
| Charnia | Charnia | 635-538.8 | 574.83-573.51 | 570-538.8 | pbdb, carlisle-2024 | Drook Formation, 574.17 +/- 0.66 Ma |
| Dickinsonia | Dickinsonia | 635-538.8 | 567-566 | 566-538.8 | whitesea-2026 | First appearance now about 567 to 566 Ma (Discussion). Last: some time before the end of the Ediacaran |
| Staghorn coral | Acropora (genus) | 20.45-15.98 | 55.8 | living | shinzato-2020 | Oldest Acropora fossil used for dating, 55.8 Ma (Methods). For the genus, not this species |
| Kimberella | Kimberella | 635-538.8 | 567-566 | 566-538.8 | whitesea-2026 | First appearance now about 567 to 566 Ma (Discussion). Last: some time before the end of the Ediacaran |
| Opabinia | Opabinia regalis | 509.7-505.3 | 506.5-504.5 | 506.5-504.5 | pates-2022, ics-chart | Burgess Shale, Wuliuan (Figure 1); stage limits from the ICS chart |
| Atlantic horseshoe crab | Limulus (genus) | 83.6-72.2 | 83.6-72.2 | living | lamsdell-2020, pbdb | Limulus coffini is the only extinct species that surely belongs to the genus (Results); its age is from the database. An older claim of 148 Ma was moved to another genus |
| Western honeybee | Apis (genus) | 0.0117-0 | 35 | living | alqarni-2011 | Earliest sure Apis fossils, about 35 Ma (Introduction). For the genus, not the western honeybee itself |
| Haikouichthys | Haikouichthys ercaicunensis | 521-516 | 518 | 518 | tihelka-2022, pbdb | Chengjiang biota, about 518 Ma (Introduction); the database places the species in its rock unit, the Yuanshan Formation |
| Dunkleosteus | Dunkleosteus terrelli | 382.31-358.86 | 372.15-358.86 | 372.15-358.86 | engelman-2024, ics-chart | Famennian (Introduction); stage limits from the ICS chart |
| Great white shark | Carcharodon carcharias | 23.04-15.98 | 5.333 | living | whiteshark-2023, ics-chart | Modern teeth appear around the Miocene-Pliocene transition (Abstract); boundary age from the ICS chart |
| Megalodon | Otodus megalodon | 66-61.66 | 15.9-11.6 | 4.1-3.2 | boessenecker-2019, pimiento-2014 | First: middle Miocene, 15.9-11.6 Ma (pimiento-2014). Last: 3.6 Ma, estimates 4.1-3.2 |
| Short-snouted seahorse | Hippocampus (genus) | 12.8-11.63 | 12.8-11.6 | living | li-2021, pbdb | Youngest possible age of the oldest seahorse fossil 11.6 Ma (Methods); older bound from the database |
| Australian lungfish | Neoceratodus (genus) | 100.5-93.9 | 135 | living | bailes-2007 | Genus known from the Lower Cretaceous, 135 Ma (Introduction, in passing). For the genus, not the living species |
| Eusthenopteron | Eusthenopteron foordi | 382.31-372.15 | 382.31-372.15 | 382.31-372.15 | doeland-2019, ics-chart | Frasnian, Escuminac Formation (Methods); stage limits from the ICS chart |
| Tiktaalik | Tiktaalik roseae | 382.31-379 | 382.31-372.15 | 382.31-372.15 | lemberg-2021, ics-chart | Frasnian, about 375 Ma (Introduction); stage limits from the ICS chart |
| Acanthostega | Acanthostega | 372.15-358.86 | 365 | 365 | estefa-2021 | 365 million years old (Introduction) |
| Ichthyostega | Ichthyostega | 372.15-358.86 | 365-360 | 365-360 | strong-2025 | About 360-365 Ma (Introduction) |
| Platypus | Ornithorhynchus (a fragment named O. agilis) | 5.333-2.58 | 3.8 | living | bino-2019 | May be the oldest known record, about 3.8 Ma (Introduction) |
| Woolly mammoth | Mammuthus primigenius | 7.246-2.58 | 0.8-0.6 | 0.004 | chang-2017, wrangel-2017 | Woolly features appear in Asia about 800-600 ka; last on Wrangel Island 4,000 years ago (wrangel-2017) |
| Chimpanzee | Pan (teeth from Kenya) | none | 0.5 | living | pan-2022 | Kapthurin teeth, about 500,000 years (Discussion) |
| Australopithecus | Australopithecus afarensis | 7.246-5.333 | 3.7 | 2.95 | ekstrom-2025, ledi-2026 | From about 3.7 Ma (Introduction, in passing); not known after 2.95 Ma (ledi-2026, Introduction) |
| Neanderthal | Neanderthal line, including Sima de los Huesos | 0.774-0.129 | 0.43 | 0.041-0.0408 | neanderthal-2025 | Sima de los Huesos about 430 ka; late Neanderthals to 40.8 ka (Methods) |
| Human | Homo sapiens | 5.333-0.774 | 0.349-0.281 | living | mounier-2019 | Jebel Irhoud, 315 +/- 34 ka (Table). Its place in our species is debated |
| Horse | Equus ferus, the wild horse | 5.333-2.58 | 0.7-0.6 | living | cirilli-2022 | First appears in western Eurasia about 0.7-0.6 Ma; no precise age available (species list) |
| Dog | Canis lupus familiaris | 3.6-2.58 | 0.0158-0.0142 | living | dogs-2026, dogs-anatolia-2026 | Oldest dogs known from ancient DNA: 15,800 to 14,200 years ago (Abstracts of two 2026 papers) |
| Cat | Cats living alongside people, Cyprus | 2.58-0.774 | 0.0108-0.009 | living | vigne-2016 | Cat remains from 10,800 years ago; burial with a person 9,500-9,000 years ago (Introduction). Wild ancestors are older |
| Pakicetus | Pakicetus | 48.07-41.03 | 50-48.6 | 50-48.6 | nery-2013, pozzi-2015 | Early Eocene, about 50 Ma (Introduction); older than 48.6 Ma (pozzi-2015, calibration table) |
| Ambulocetus | Ambulocetus | 48.07-41.03 | 48 | 48 | gaudry-2017 | 48 Ma (Results, in passing) |
| Basilosaurus | Basilosaurus | 56-33.9 | 41.03-37.71 | 37.71-33.9 | antar-2023, ics-chart | Bartonian to Priabonian (Introduction); stage limits from the ICS chart |
| Blue whale | Balaenoptera musculus | 23.04-2.58 | 1.9 | living | wolf-2025 | Oldest known fossil, around 1.9 Ma (Methods) |
| Tuatara | A close relative of the tuatara, St Bathans, New Zealand | 18.7-15.9 | 19-16 | living | hand-2015 | St Bathans Fauna, 19-16 Ma, includes the oldest New Zealand fossil of the tuatara group (Introduction) |
| Komodo dragon | Varanus komodoensis | 2.58-0.774 | 3.8 | living | hocknull-2009 | Fossils from Australia, more than 3.8 Ma (Abstract) |
| Nile crocodile | Crocodylus niloticus | 23.04-15.98 | 11.63-2.58 | living | rio-2021, delfino-2020 | Papers disagree: late Miocene (rio-2021, Discussion) or no older than the Quaternary (delfino-2020, Abstract). The range covers both |
| Triceratops | Triceratops | 83.6-72.2 | 67.81-66.93 | 66.05-66 | roberts-2026, ics-chart | Base of the Hell Creek Formation, about 67.1 Ma (+0.71/-0.17) (Abstract). The genus is found through the whole formation (PMC4104892, seen as a search summary) |
| Parasaurolophus | Parasaurolophus walkeri | 83.6-72.2 | 77-76 | 77-76 | gates-2021 | Only the lower Dinosaur Park Formation, about 77-76 Ma (Introduction, Discussion) |
| Tyrannosaurus | Tyrannosaurus rex | 83.6-72.2 | 68 | 66 | wakabayashi-2025, dalman-2023 | About 68 to 66 Ma (Methods, in passing); latest Maastrichtian (dalman-2023, Introduction) |
| Velociraptor | Velociraptor mongoliensis, Djadokhta Formation | 89.8-83.6 | 75-71 | 75-71 | scarpetta-2024 | Djadokhta Formation, 75-71 Ma, a tentative estimate (Appendix) |
| Dodo | Raphus cucullatus | 0.0117-0 | 0.0117-0 (not checked) | 0.00036-0.0003 | pbdb, angst-2017 | Became extinct between 1662 and 1693 (Introduction). First date is still the database one |

## Ranges still in doubt
A published range was searched for on 22 December 2026 and none was found that settles these. Do not show them as certain.

| Species | Database range starts | Why it is flagged | What was found |
|---|---|---|---|
| Stonewort | 154.8-143.1 | genus-level range, not this species | nothing readable |
| Common liverwort | 72.2-66 | genus-level range, not this species | Older relatives are known from the Triassic, but none is placed in this genus. |
| Field horsetail | 358.86-323.4 | only 1 record(s) | The only record under this name is Mississippian, which looks like a mistake but is not confirmed. |
| Sago cycad | 48.07-37.71 | genus-level range, not this species; oldest age rests on one locality (48.07 Ma; next is 41.03 Ma); first record dated only to 48.07-37.71 Ma | Early Cenozoic leaves from China have been placed in the genus, but that is doubted. |
| Giant sequoia | 83.6-72.2 | genus-level range, not this species | nothing readable |
| European garden spider | 125.77-121.4 | genus-level range, not this species | nothing readable |
| American lobster | 2.58-0.0117 | only 2 record(s); first record dated only to 2.58-0.0117 Ma | nothing readable |
| Seven-spot ladybird | 0.129-0.0117 | only 1 record(s); oldest age rests on one locality (168.2 Ma; next is 0.129 Ma); first record dated only to 0.129-0.0117 Ma | nothing readable |
| Fruit fly | 27.3-23.04 | genus-level range, not this species; oldest age rests on one locality (27.3 Ma; next is 20.45 Ma); first record dated only to 27.3-23.04 Ma | nothing readable |
| Pacific oyster | 165.3-161.5 | genus-level range, not this species; oldest age rests on one locality (165.3 Ma; next is 143.1 Ma) | nothing readable |
| Chambered nautilus | 11.63-5.333 | oldest age rests on one locality (11.63 Ma; next is 1.8 Ma); first record dated only to 11.63-5.333 Ma | nothing readable |
| Lingula | 506.5-504.5 | genus-level range, not this species | nothing readable |
| Purple sea urchin | 5.333-2.58 | oldest age rests on one locality (5.333 Ma; next is 3.6 Ma); first record dated only to 5.333-2.58 Ma | nothing readable |
| Common starfish | 201.4-199.5 | genus-level range, not this species; oldest age rests on one locality (201.4 Ma; next is 168.2 Ma) | nothing readable |
| Armoured jawless fish | 419.62-393.47 | only 2 record(s) | nothing readable |
| Axolotl | 37-33.9 | genus-level range, not this species; oldest age rests on one locality (37 Ma; next is 18.5 Ma) | nothing readable |
| Common frog | 5.333-1.8 | oldest age rests on one locality (5.333 Ma; next is 3.55 Ma); first record dated only to 5.333-1.8 Ma | Early Miocene frogs from Germany belong to its species group, not surely to the species. |
| Red kangaroo | 2.58-0.0117 | oldest age rests on one locality (2.58 Ma; next is 0.129 Ma); first record dated only to 2.58-0.0117 Ma | nothing readable |
| Nine-banded armadillo | 0.4-0.0117 | oldest age rests on one locality (0.4 Ma; next is 0.129 Ma); first record dated only to 0.4-0.0117 Ma | nothing readable |
| African bush elephant | 2.58-0.0117 | first record dated only to 2.58-0.0117 Ma | nothing readable |
| House mouse | 2.58-0.129 | first record dated only to 2.58-0.129 Ma | Known beside people in the Levant about 14,500 years ago. No readable source for the oldest wild fossil. |
| Hippopotamus | 5.333-2.58 | first record dated only to 5.333-2.58 Ma | Oldest confirmed European fossil 560,000-460,000 years (Cava Montanari, Rome). No readable source for the oldest African one. |
| Indohyus | 56-48.07 | oldest age rests on one locality (56 Ma; next is 48.07 Ma) | nothing readable |
| Green sea turtle | 1.75-0.4 | oldest age rests on one locality (1.75 Ma; next is 0.21 Ma); first record dated only to 1.75-0.4 Ma; Wikipedia gives a first record of 0.21 Ma, outside 1.75-0.4 Ma | nothing readable |
| Common ostrich | 7.246-2.58 | oldest age rests on one locality (3.6 Ma; next is 2.58 Ma); first record dated only to 7.246-2.58 Ma; Wikipedia gives a first record of 15.0 Ma, outside 7.246-2.58 Ma | Eggshell from Laetoli is older, but its species is not settled in the papers read. |
| Chicken | 0.129-0 | first record dated only to 0.129-0 Ma | nothing readable |
| Dodo | 0.0117-0 | first record dated only to 0.0117-0 Ma | Extinct between 1662 and 1693 (angst-2017). First record is only dated to the last 11,700 years |
| Emperor penguin | 0.0117-0 | first record dated only to 0.0117-0 Ma | nothing readable |
| Common raven | 2.58-0.21 | first record dated only to 2.58-0.21 Ma | nothing readable |

## Branches with limits only
These are not dates. Older limit: the nearest dated branch above. Younger limit: the oldest sound fossil, or dated branch, inside it.

| Branch | Somewhere between (Ma) |
|---|---|
| Proteobacteria | 4490 and 2120 |
| Seed plants and Archaeopteris | 437.6 and 382.31 |
| Holozoa | 1707 and 649.8 |
| Porifera | 833.5 and 509.7 |
| Arthropods and early kin | 628.9 and 530.8 |
| Cephalopoda | 550.3 and 182.9 |
| Ammonites, squid and octopuses | 550.3 and 182.9 |
| Coleoidea | 550.3 and 72.2 |
| Brachiopoda | 595.1 and 382.31 |
| Jawed vertebrates and armoured kin | 533.8 and 439 |
| Lamniformes | 465.4 and 11.6 |
| Four-limbed animals and fish kin | 418.9 and 372.15 |
| Tiktaalik and limbed animals | 418.9 and 372.15 |
| Limbed vertebrates | 418.9 and 365 |
| Ichthyostega and later limbed vertebrates | 418.9 and 360 |
| Amphibia | 351.4 and 293.1 |
| Synapsida | 330.1 and 290.1 |
| Mammaliaformes | 259.37 and 202.8 |
| Hominina | 10 and 3.7 |
| Whales and Indohyus | 66 and 48.6 |
| Cetacea | 66 and 48.6 |
| Ambulocetus and later whales | 66 and 48 |
| Pelagiceti | 66 and 37.71 |
| Pterosaurs and dinosaurs | 288.4 and 236 |
| Ornithischia | 249.8 and 149.2 |
| Cerapoda | 249.8 and 76 |
| Saurischia | 249.8 and 227.3 |
| Theropoda | 249.8 and 153 |
| Coelurosauria | 249.8 and 153 |
| Alveolata | nothing found |
