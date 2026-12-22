#!/bin/bash
# Rebuilds the whole data folder. Needs Python 3 with: pip install pygplates shapely cairosvg opencv-python-headless scipy pillow
set -e; cd "$(dirname "$0")"
for s in fetch_otl fetch_pbdb fetch_pbdb_species fetch_plates fetch_cities build_time_climate build_sites build_plates fetch_wiki_ranges build_tree build_splits build_data fetch_phylopic build_engravings make_docs; do echo "== $s"; python3 $s.py; done
python3 ../tests/plates_vs_gws.py; node ../tests/data.test.mjs
