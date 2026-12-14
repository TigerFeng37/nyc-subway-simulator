"""Project the platform rings matched in platforms.py. OSM contributors, ODbL 1.0."""
import json
from pathlib import Path

import numpy as np
import shapely as sh

from map_detail import project

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'src/data'
matches = json.loads((DATA / 'nyc-platforms.json').read_text())
ways = {i for station in matches.values() for level in station for p in level if p for i in p['ways']}
features = json.loads((ROOT / 'artifacts/station-work/osm/features.json').read_text())
outlines = {}
for ident, tags, coords in features:
    if ident in ways and len(coords) >= 4 and coords[0] == coords[-1]:
        polygon = sh.Polygon(project(np.array(coords)))
        ring = polygon.simplify(.28).exterior.coords[:-1]
        outlines[ident] = np.rint(np.asarray(ring) * 4).astype(int).flatten().tolist()
assert len(outlines) == len(ways)
(DATA / 'nyc-map-platforms.json').write_text(json.dumps(outlines, separators=(',', ':'), sort_keys=True) + '\n')
print(len(ways), 'platform outlines')
