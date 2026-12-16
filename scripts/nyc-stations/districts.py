"""Rebuild the offline architecture and street-tree supplement.

Run after footprints.py with Python 3.11+, NumPy, SciPy, Shapely >=2.1 and pyproj.
A clean run downloads OTI building and canopy archives and two CSV extracts.
See docs/nyc-stations/Scenery.md for provenance and binary layout.
"""
from pathlib import Path
import argparse
import csv
import gzip
import struct

import numpy as np
import shapely as sh

from footprints import download, query, ROOT
from hydrography import project
from street_blocks import extend
from rooflines import roof_programs
from groves import grove_inventory, rail_samples
from water_tanks import rooftop_inventory
from scipy.spatial import cKDTree

PUBLIC = ROOT/'public/data'
CACHE = ROOT/'artifacts/station-work/districts'


def census(folder, name, resource, fields, condition):
    path = folder/(name+'.csv.gz')
    if not path.exists():
        tmp = path.with_suffix('.part')
        with gzip.open(tmp, 'wb') as out:
            offset = 0
            while True:
                data = query(dict(select=fields, where=condition, order=fields.split(',')[0], limit=50000,
                                  offset=offset), 'https://data.cityofnewyork.us/resource/'+resource+'.csv')
                rows = data.splitlines()[1:]
                if not rows:
                    break
                out.write(b'\n'.join(rows)+b'\n')
                offset += len(rows)
                if len(rows) < 50000:
                    break
        tmp.rename(path)
    with gzip.open(path, 'rt') as src:
        yield from csv.reader(src)


def outside_corridor(existing):
    # The near-field survey thins out away from the tracks. Extend it
    # using the same orientation, area correction and quantization.
    records = []
    rail = cKDTree(rail_samples())
    for path in download():
        with gzip.open(path, 'rt') as src:
            rows = [r for r in csv.reader(src) if r[5] == '2100' and 9 <= float(r[2] or 0)*.3048 < 540]
        if not rows:
            continue
        shapes = sh.transform(sh.from_wkt([r[1] for r in rows]), project)
        # The surrounding rowhouses disappear at the edge of the first
        # footprint crop, leaving gaps on either side of the landmarks.
        # Fill the middle distance with actual roofs down to about 3 floors.
        centers = sh.get_coordinates(sh.centroid(shapes))
        distances = rail.query(centers)[0]
        heights = np.array([float(r[2])*.3048 for r in rows])
        use = (heights >= 35) | ((distances < 556) & (sh.area(shapes) >= 22))
        records.extend((rows[j], shapes[j]) for j in np.flatnonzero(use))
    records, shapes = zip(*records)
    shapes = np.asarray(shapes)
    boxes = sh.get_coordinates(sh.oriented_envelope(shapes)).reshape(-1, 5, 2)[:, :4]
    x, z = np.mean(boxes, axis=1).T
    first = boxes[:, 1]-boxes[:, 0]
    w, l = np.linalg.norm(first, axis=1), np.linalg.norm(boxes[:, 2]-boxes[:, 1], axis=1)
    factor = np.sqrt(sh.area(shapes)/(w*l))
    azimuth = np.arctan2(first[:, 1], first[:, 0])
    h, year, ground = np.array([[float(f or 0) for f in r[2:5]] for r in records]).T
    new = np.rint(np.stack([x*4, z*4, w*factor*10, l*factor*10, azimuth*1000,
                           h*3.048, ground*3.048, year], axis=1)).astype('<i4')
    previous = set(map(tuple, existing[:, :2]))
    chosen = [b for b in new if tuple(b[:2]) not in previous and min(b[2:4]) > 20 and max(b[2:4]) < 3100]
    # The source extract still has a vacant or a low-rise site at these
    # addresses. Check the most recent buildings before adding anything.
    # Each entry uses metres, a clockwise angle in radians, height above
    # grade, estimated NAVD88 ground and a design year. See Scenery.md.
    skyline = np.vstack([existing, chosen]) if chosen else existing
    skyline = skyline[skyline[:, 5] > 1500, :6]
    for row in [
        (768, -3496, 47, 55, .508, 472.4, 23, 2020),          # Central Park Tower
        (2423.25, -2590.5, 26.4, 16.9, .508, 258.2, 14.6, 2023),  # Sutton Tower
        (790.5, -2168, 26, 38, .509, 304.8, 19.8, 2025),      # 520 Fifth Avenue
        (266.75, -1850, 30, 29, .507, 239.3, 16.4, 2026),     # Casoni, 989 Sixth
        (3881.5, -1532, 56.2, 28, -.987, 229.8, 4.5, 2025),   # Lumen LIC
        (4285.25, -1445.25, 52, 23, -.435, 250.9, 4.6, 2026), # The Orchard
    ]:
        x, z, _, _, _, height, _, _ = row
        match = ((skyline[:, 0]/4-x)**2 + (skyline[:, 1]/4-z)**2 < 36**2) & (skyline[:, 5] > height*8)
        if not match.any():
            chosen.append(np.rint(np.array(row)*[4, 4, 10, 10, 1000, 10, 10, 1]).astype('<i4'))
    return np.array(chosen, dtype='<i4').reshape(-1, 8)


def storeys(blocks, folder):
    lots = census(folder, 'pluto', '64uk-42ks', 'bbl,numfloors,bldgclass,yearbuilt,latitude,longitude',
                  'latitude IS NOT NULL AND longitude IS NOT NULL AND numfloors>0')
    rows = np.array([(float(lon), float(lat), round(float(n)), ord(code[0]))
                     for _, n, code, _, lat, lon in lots if n and code and lat and lon])
    points = project(rows[:, :2])
    # Only accept a match near the building itself. A lot can contain
    # multiple structures and the lot point can be outside the building.
    idx = sh.STRtree(sh.points(points)).nearest(sh.points(blocks[:, :2]*.25))
    x, z = (points[idx]-blocks[:, :2]*.25).T
    w, l, yaw, h = (blocks[:, 2:6]*[.1, .1, .001, .1]).T
    dx = np.abs(x*np.cos(yaw)+z*np.sin(yaw))
    dz = np.abs(z*np.cos(yaw)-x*np.sin(yaw))
    count, kind = rows[idx, 2:].T
    ok = (dx < w*.5+3.2) & (dz < l*.5+3.2) & (count > 0) & (h > count*2.32) & (h < count*5.1+4.5)
    print('Plausible PLUTO matches', ok.sum(), flush=True)
    return np.where(ok[:, None], np.stack([count, kind], axis=1), 0).astype('u1')


def trees(blocks, folder):
    records = census(folder, 'trees', 'uvpi-gqnh', 'tree_id,tree_dbh,latitude,longitude',
                     "status='Alive' AND tree_dbh>=3")
    trees = np.array([(float(lon), float(lat), int(d)) for _, d, lat, lon in records if lat and lon])
    xz = project(trees[:, :2])
    # Keep the corridor plus a halo around the last row of local buildings.
    nearby = blocks[blocks[:, 5] < 160, :2]*.25
    tree = sh.STRtree(sh.points(nearby))
    ids = tree.query_nearest(sh.points(xz), max_distance=115, all_matches=False)[0]
    ids = ids[np.all(np.abs(xz[ids]) < 32767, axis=1)]
    records = np.rint(np.column_stack([xz[ids], trees[ids, 2]])).astype('<i2')
    records = records[np.lexsort((records[:, 0], records[:, 1]))]
    print('Street trees', len(records), flush=True)
    return records


def compile_city(folder):
    existing = np.frombuffer(gzip.decompress((PUBLIC/'nyc-buildings.bin').read_bytes()), '<i4').reshape(-1, 8)
    extra = outside_corridor(existing)
    blocks = np.vstack([existing, extra])
    print('Sites', len(existing), '+', len(extra), flush=True)
    plans = roof_programs(blocks, folder)
    print('Stepped or irregular plans', len(plans), 'zones', sum(map(len, plans.values())), flush=True)
    levels = storeys(blocks, folder)
    streets = trees(existing, folder)
    plants = np.concatenate([streets, grove_inventory(folder, blocks, streets)])
    # Index into the existing skyline array. The signature catches a
    # stale supplement if the nearby survey is regenerated on its own.
    import zlib
    raw = bytearray(struct.pack('<4sIIII', b'NYC1', zlib.adler32(existing), len(extra), len(plants), len(plans)))
    raw += extra.tobytes()+levels.tobytes()+plants.tobytes()
    for i, zones in plans.items():
        raw += struct.pack('<IH', i, len(zones))
        for row in zones:
            raw += np.asarray(row, '<i2').tobytes()
    tanks = rooftop_inventory(blocks, folder)
    raw += struct.pack('<4sI', b'WT22', len(tanks))
    for i, dimensions in tanks:
        raw += struct.pack('<I', i)+dimensions.tobytes()
    raw = extend(existing, raw)
    path = PUBLIC/'nyc-districts.bin'
    path.write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
    print(path, path.stat().st_size)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, default=CACHE)
    args = parser.parse_args()
    args.cache.mkdir(exist_ok=True, parents=True)
    compile_city(args.cache)
