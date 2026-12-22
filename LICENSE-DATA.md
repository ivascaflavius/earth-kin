# Licences for data and pictures

The GPL-3.0 in `LICENSE` covers the code only (`js/`, `css/`, `tools/`, `tests/` and `index.html`). The files in `data/` keep the licences of their sources.

## Data

| Files | Source | Licence |
|---|---|---|
| `timescale.json` | International Commission on Stratigraphy, International Chronostratigraphic Chart, 2026-06. https://github.com/i-c-stratigraphy/chart | CC BY 4.0 |
| `climate.json` | Judd et al. 2024, PhanDA. https://github.com/EJJudd/PhanDA | CC BY 4.0 |
| `plates.json`, `coast.json`, `coast-simple.json` | Merdith et al. 2021. https://doi.org/10.5281/zenodo.13635864 | CC BY 4.0 |
| `sites.json`, fossil ranges in `tree.json` | The Paleobiology Database. https://paleobiodb.org | CC BY 4.0 |
| `places.json` | coordinates from English Wikipedia; plate ids from Merdith et al. 2021 | CC BY-SA 4.0 |
| `tree.json` structure | written for this project, compared with Open Tree of Life and the Paleobiology Database | see `sources.json` |
| dates in `tree.json`, `splits.json`, `events.json`, `daylength.json`, `oxygen.json` | single facts from published papers | each cited in `sources.json` |
| `data/raw/` | unchanged or shortened copies of source material, for checking | that of each source |

All of these were selected, simplified or converted for this project. `sources.json` has the full list.

## Pictures

Silhouettes come from PhyloPic (https://www.phylopic.org). The engravings in `data/img/engravings/` were made from them by `tools/build_engravings.py`, so they are changed versions and keep the licence of their silhouette.

- Public domain (CC0 or Public Domain Mark): 123 pictures. Contributors are credited in `silhouettes.json`.
- The pictures below need credit. Engravings made from CC BY-SA pictures are CC BY-SA too.

| Picture | Shows | Credit | Licence | Source |
|---|---|---|---|---|
| `ambulocetus` | Ambulocetus natans | Conty (vectorized by T. Michael Keesey) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [PhyloPic](https://www.phylopic.org/images/efa0966c-65ca-433e-9e95-e4e18c15c790) |
| `archaeopteris` | Archaeopteris | Falconaumanni and T. Michael Keesey | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/9eba377e-5964-4554-a04c-43a115d31381) |
| `arthropleura` | Arthropleura armata | Jun | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [PhyloPic](https://www.phylopic.org/images/7fd55470-802d-4a0a-9bdd-73e2f828c5a6) |
| `basilosaurus` | Basilosaurus cetoides | Conty | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/77ccce85-0e91-4900-ab2b-761f94eee88c) |
| `bracken` | Pteridium aquilinum | Olegivvit | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/f2d82e69-89b2-4164-9dfe-e9e623cbd848) |
| `chicken` | Gallus gallus | Edwin Price | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [PhyloPic](https://www.phylopic.org/images/aa7030d7-9e7b-4216-98d8-1d5dbe9a51be) |
| `cooksonia` | Cooksonia pertoni | Ville Koistinen (vectorized by T. Michael Keesey) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/585f5a9d-b96d-4fdc-aec7-01b9540e057f) |
| `deinococcus` | Deinococcus radiodurans | Matt Crook | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/40e8c1ed-c133-4930-9a9d-572d9ba8b0d5) |
| `dickinsonia` | Dickinsonia costata | Aleksey Nagovitsyn | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/ef567315-dad0-4a6d-89b9-2b243f9f25a7) |
| `dimetrodon` | Dimetrodon giganhomogenes | Will Toosey | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [PhyloPic](https://www.phylopic.org/images/c5dbbce1-9b2b-4236-a6e3-0d9cd9ab0ff6) |
| `eryops` | Eryops megacephalus | Dmitry Bogdanov | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/cc47c5a8-70ae-4b65-93ab-24a29e72805e) |
| `giant-kelp` | Macrocystis pyrifera | Harold N Eyster | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [PhyloPic](https://www.phylopic.org/images/9acf11fa-89dd-4a56-b3da-8665c406c6f5) |
| `graptolite` | Rhabdinopora flabelliformis parabola | DW Bapst (modified from Cooper et al., 1998) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [PhyloPic](https://www.phylopic.org/images/142da253-0fa5-4c9b-ad6b-5b00188364ec) |
| `haikouichthys` | Haikouichthys ercaicunensis | Nobu Tamura | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/2cf72aa7-f948-48db-a1f7-514b6695053b) |
| `hallucigenia` | Hallucigenia sparsa | Caleb M. Brown | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/d22339f4-2d2e-42ca-9bec-4c9dfdac2a23) |
| `halobacterium` | Halobacterium salinarum | Matt Crook | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/785c0c53-c669-44ab-b4e6-733379ef8d35) |
| `ichthyostega` | Ichthyostega stensioei | SeismicShrimp | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [PhyloPic](https://www.phylopic.org/images/d04365f2-a520-462f-a3c5-b5a210aba23f) |
| `indohyus` | Indohyus indirae | Michael Tripoli | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [PhyloPic](https://www.phylopic.org/images/9cb72ea3-82df-45fe-8046-4f2ef9301c0d) |
| `lepidodendron` | Lepidodendron | Eliana P. Coturel | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [PhyloPic](https://www.phylopic.org/images/b769d118-6fe8-4e52-b2d0-757f4b953f5f) |
| `lungfish` | Neoceratodus forsteri | Roberto Díaz Sibaja | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [PhyloPic](https://www.phylopic.org/images/3bfadee3-c4c5-408e-a1b8-e09bec80bc7f) |
| `pakicetus` | Pakicetus attocki | Michael Tripoli | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [PhyloPic](https://www.phylopic.org/images/2a24db93-00dc-4dfb-b338-35c66154b6bf) |
| `plesiosaurus` | Plesiosaurus dolichodeirus | Adam Stuart Smith (vectorized by T. Michael Keesey) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/455695a6-3d47-46e6-88e1-70b36eef7859) |
| `rhynia` | Rhynia gwynne-vaughanii | Griensteidl and T. Michael Keesey | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/cbc7382f-cfee-40c5-af05-c528d8e94193) |
| `rickettsia` | Rickettsia rickettsii | Matt Crook | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/41feb63b-c31e-46c1-b811-598163a69125) |
| `starfish` | Asterias rubens | Hans Hillewaert (photo) and T. Michael Keesey (vectorization) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/a3dd3044-648c-4e45-93f0-21a156247132) |
| `sulfolobus` | Sulfolobus acidocaldarius | Matt Crook | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [PhyloPic](https://www.phylopic.org/images/e0fc6004-a5cb-44a2-af72-f76cfdef01fb) |
