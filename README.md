# Earth Kin

A tree of life with a time machine. Meet your fellow earthlings, four billion years of them.

### [▶ Open it now](https://ivascaflavius.github.io/earth-kin/)

![Earth Kin](img/share.png)

150 species, living and extinct, on one tree. Drag time and the tree, the globe and the climate move together. No build step, no framework, no trackers, and no calls to other sites.

## Run it

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. It must be served; opening `index.html` as a file does not work.

Useful addresses: `?t=66&id=triceratops&view=globe`, `?star=dimetrodon`, `?cousin=human,fly-agaric`, `?transition=whales&step=3`, `?tour=place`, `?perf=1` (speed overlay with a 20-second test).

## Test it

```bash
npm test
```

`node tests/browser.test.mjs` opens the site in Chromium and needs Playwright. It checks nine screen sizes, every page, touch gestures, links and offline use. Name a part to run only that: `layout`, `pages`, `touch`, `links` or `offline`.

## Deploy

Every push to `main` runs the tests, then publishes to GitHub Pages if they pass (`.github/workflows/pages.yml`). Once per repository, set **Settings → Pages → Source** to **GitHub Actions**. It also rebuilds the offline list with `tools/build_offline.py`, so returning visitors get the new files. All paths are relative.

The share image address in `index.html` is `https://ivascaflavius.github.io/earth-kin/`. Change it if the site lives elsewhere.

## Structure

| Where | What |
|---|---|
| `index.html`, `css/style.css` | the page and all styles |
| `js/main.js` | start, address bar, layout modes |
| `js/state.js` | shared state and the single animation loop |
| `js/config.js`, `js/strings.js` | tunable numbers; interface words |
| `js/time.js`, `js/tree/`, `js/globe/`, `js/vitals.js` | time axis, tree, globe, charts |
| `js/ui/` | slider, panel, cards, search, stories, full stories and transitions, things to do, list view |
| `data/` | everything the site shows, as JSON and pictures. `data/raw/` is for checking only |
| `tools/` | scripts that make the data, pictures, licences, icon and `sw.js` |
| `tests/` | see above. `known-gaps.json` lists what is not known yet |
| `spec/` | the plan, the data report and `review.md`, the notes from the build |

## Add a species

1. Add a line to `tools/species.txt` and place it in `tools/clades.txt`.
2. Add it to `data/tree.json` with parent, first and last record and sources. Every source must be in `data/sources.json`.
3. Add its silhouette to `data/img/silhouettes/` and its credit to `data/silhouettes.json`. Only public domain, CC0, CC BY and CC BY-SA are allowed.
4. Write its card in `tools/cards.txt` and run `python3 tools/build_cards.py`.
5. Run `build_pictures.py`, `build_icons.py`, `build_licences.py` and `build_offline.py` in `tools/`.
6. Change the expected counts in `tests/data.test.mjs` and run the tests. They stop on a missing source, a wrong order of dates or a new gap.

## Refresh the data

`tools/refresh_all.sh` downloads and rebuilds the raw data. It overwrites files in `data/`, so run it on a branch and read the differences before you keep them. Texts have their own scripts, which do not download anything: `build_cards.py`, `build_events.py`, `build_tours.py`, `build_stars.py`, `build_transitions.py` and `build_twice.py`.

## Licence

Code: GPL-3.0, see `LICENSE`. Texts: CC BY-SA 4.0. Data and pictures keep their own licences, see `LICENSE-DATA.md`.
