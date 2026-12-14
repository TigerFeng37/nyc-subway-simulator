"""Collect OSM platform, pathway and nearby structure measurements.

Uses the local NewYork.osm.pbf from platforms.py. Survey coordinates in
metres east / north of the first listed stop. Only the survey cache is
written here. © OpenStreetMap contributors, ODbL 1.0.
"""
import json
from pathlib import Path

import numpy as np
import osmium as osm

from hydrography import project

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / 'artifacts/station-work'
SITES = {
    606: ('719', 'G22', 'F09'),
    616: ('710', 'G14'),
    604: ('414', 'D11'),
    608: ('F23', 'R33'),
    615: ('B16', 'N04'),
    626: ('S04', '239'),
    627: ('S01', 'A45'),
    630: ('M08', 'L17')
}


def survey():
    atlas = json.loads((ROOT/'src/data/nyc-atlas.json').read_text())['stops']
    references = {}
    regions = []
    cache = WORK/'mixed-levels'
    cache.mkdir(parents=True, exist_ok=True)
    for key, ids in SITES.items():
        geo = np.array([(atlas[k]['lon'], atlas[k]['lat']) for k in ids])
        xy = project(geo)
        a, b = geo.min(0) - [.0043, .0031]
        x, z = geo.max(0) + [.0043, .0031]
        stops = {k: v for k, v in zip(ids, ((xy-xy[0])*[1, -1]).round(3).tolist())}
        references[key] = {'origin': xy[0].tolist(), 'stops': stops, 'features': []}
        regions.append((a, b, x, z, key, xy[0]))
    keys = ('railway', 'railway:platform:section', 'bridge', 'indoor', 'highway',
            'public_transport', 'building', 'building:part', 'entrance', 'conveying',
            'tunnel', 'level', 'footway', 'aerialway', 'man_made')
    fp = osm.FileProcessor(WORK/'osm/NewYork.osm.pbf').with_locations()
    fp = fp.with_filter(osm.filter.KeyFilter(*keys))
    print(fp.header.get('osmosis_replication_timestamp'), flush=True)
    for e in fp:
        if e.is_relation():
            continue
        single = e.is_node()
        if not single and (len(e.nodes)<2 or not e.nodes[0].location.valid()):
            continue
        start = e if single else e.nodes[0]
        lon, lat = start.lon, start.lat
        for a, b, x, z, key, origin in regions:
            if not (a < lon < x and b < lat < z):
                continue
            coords = [[lon, lat]] if single else [
                [p.lon, p.lat] for p in e.nodes if p.location.valid()]
            data = ((project(np.array(coords))-origin)*[1, -1]).round(2)
            references[key]['features'].append((e.id, dict(e.tags), data.tolist()))
    for key, data in references.items():
        print(key, data['stops'], len(data['features']))
        (cache/f'{key}.json').write_text(json.dumps(data, separators=(',', ':')))


if __name__ == '__main__':
    survey()
