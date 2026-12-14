"""Rebuild outdoor paved lots, lawns and sports ground from the local
OpenStreetMap extract used for platforms. No external reads or imagery.

Run with NumPy, Shapely >=2.1 and pyosmium. The output stores only
surveyed outlines and marked bays. Cars and unmarked lot stripes are
procedural scenery in city-parcels.ts.
"""
import gzip
import json
import struct
from collections import Counter
from pathlib import Path

import numpy as np
import osmium as osm
import shapely as sh

from hydrography import project

ROOT = Path(__file__).resolve().parents[2]
INPUT = ROOT/'artifacts/station-work/osm/NewYork.osm.pbf'
OUT = ROOT/'public/data/nyc-parcels.bin'


def area():
    data = ROOT/'src/data'
    atlas = json.loads((data/'nyc-atlas.json').read_text())['stops']
    paths = json.loads((data/'nyc-paths.json').read_text())
    seen = set()
    segments = []
    for route in paths.values():
        xy = np.array(route['path'])
        for (a, start), (b, end) in zip(route['marks'], route['marks'][1:]):
            if (a, b) in seen:
                continue
            seen.add((a, b))
            if all(atlas[i]['structure'] == 'Subway' for i in (a, b)) and (a, b) not in (('D22', 'R30'), ('Q01', 'R30')):
                continue
            u = np.linspace(start, end, max(2, round((end-start)/30)))
            segments.append(sh.LineString(np.stack([np.interp(u, xy[:, 2], xy[:, i]) for i in (0, 1)], axis=1)))
    return sh.STRtree(segments)


def category(tags):
    amenity, leisure = tags.get('amenity'), tags.get('leisure')
    land, natural = tags.get('landuse'), tags.get('natural')
    if tags.get('parking') in ('multi-storey', 'underground', 'rooftop') or tags.get('location') == 'underground':
        return 0
    if amenity == 'parking_space':
        return 10
    if amenity == 'parking':
        return 7
    if amenity in ('fuel', 'marketplace') or land == 'industrial':
        return 1
    if natural in ('sand', 'beach', 'shingle', 'bare_rock') or land == 'brownfield':
        return 2
    if land == 'cemetery' or leisure == 'park':
        return 3
    if natural in ('wood', 'scrub') or land == 'forest':
        return 4
    if (land in ('grass', 'orchard', 'allotments', 'meadow', 'recreation_ground', 'plant_nursery', 'farmland')
            or leisure in ('garden', 'dog_park') or natural == 'grassland'):
        return 5
    if leisure == 'playground':
        return 6
    if leisure == 'pitch':
        return 8
    if leisure == 'swimming_pool':
        return 9
    return 0


def outlines():
    keys = osm.filter.KeyFilter('amenity', 'leisure', 'landuse', 'natural')
    for feature in osm.FileProcessor(str(INPUT)).with_locations().with_filter(keys):
        if not feature.is_way() or not feature.is_closed() or len(feature.nodes) < 4:
            continue
        tags = dict(feature.tags)
        if 'building' in tags or 'highway' in tags:
            continue
        kind = category(tags)
        if kind:
            points = project(np.array([[n.lon, n.lat] for n in feature.nodes]))
            yield kind, points


def encode(outlines):
    routes = area()
    records = []
    counts = Counter()
    for kind, points in outlines:
        shape = sh.Polygon(points)
        if shape.area < 6 or not len(routes.query(shape, predicate='dwithin', distance=147 if kind == 10 else 355)):
            continue
        shape = sh.simplify(shape, .23 if kind >= 7 else .78)
        if shape.is_empty or not shape.is_valid:
            continue
        points = np.asarray(shape.exterior.coords)[:-1]
        anchor = np.rint(points.mean(axis=0)).astype(int)
        xy = np.rint((points-anchor)*4).astype(int)
        if np.abs(xy).max() > 32767 or np.abs(anchor).max() > 32767:
            raise ValueError('Cover exceeds quarter-metre range')
        prefix = struct.pack('<4h', kind, len(xy), *anchor)
        records.append((kind, anchor[1]//164, anchor[0]//164, prefix+xy.astype('<i2').tobytes()))
        counts[kind] += 1
    OUT.write_bytes(gzip.compress(b''.join(row[3] for row in sorted(records)), mtime=0))
    print('OSM outlines by type', counts, OUT.stat().st_size, 'bytes')


if __name__ == '__main__':
    encode(outlines())
