"""Pack the street-scale map from the same NYC Open Data extracts as the 3D city.

Run with Python, Shapely 2 and NumPy. See public/data/README.md.
"""
from collections import defaultdict
import csv
import gzip
import json
import math
import struct

import numpy as np
import shapely as sh

import footprints
import streets

OUT = footprints.ROOT / 'public/data/blocks'
STEP = 512
cells = defaultdict(list)
landmarks = defaultdict(list)
labels = defaultdict(list)


def project(coords):
    theta = math.pi / 180
    k = 6378137 * math.cos(40.735 * theta)
    origin = math.asinh(math.tan(40.735 * theta))
    return np.stack(((coords[:, 0] + 73.99) * k * theta,
                     (origin - np.arcsinh(np.tan(coords[:, 1] * theta))) * k), axis=1)


def buildings(path):
    with gzip.open(path, 'rt') as src:
        rows = [r for r in csv.reader(src) if r[-1] == '2100']
    if not rows:
        return 0
    heights = np.array([float(r[2] or 0) * .3048 for r in rows])
    shapes = sh.transform(sh.from_wkt([r[1] for r in rows], on_invalid='ignore'), project)
    parts, parent = sh.get_parts(shapes, return_index=True)
    # Drop sheds, keep inner courtyards, and use the same winding throughout.
    keep = sh.area(parts) >= 24
    shapes = sh.simplify(parts[keep], 1.1, preserve_topology=False)
    parts, index = sh.get_parts(shapes, return_index=True)
    rings, poly = sh.get_rings(parts, return_index=True)
    bounds = sh.bounds(parts)
    centers = np.floor((bounds[:, :2] + bounds[:, 2:]) / (2 * STEP)).astype(int)
    levels = np.searchsorted([12, 26, 58], heights[parent[keep][index]])
    # Retain all the rings of each large or tall building together, so
    # open courtyards still let the street layer show through.
    major = (sh.area(parts) >= 900) | (levels >= 2)
    xy, ring = sh.get_coordinates(rings, return_index=True)
    points = np.rint((xy - centers[poly[ring]] * STEP) * 2).astype('<i2')
    sizes = sh.get_num_coordinates(rings)
    # Delta code each ring separately. The first point is relative to its cell.
    starts = np.cumsum(sizes) - sizes
    delta = np.diff(points, axis=0, prepend=points[:1])
    delta[starts] = points[starts]
    for start, n, p in zip(starts, sizes, poly):
        header = struct.pack('<H', ((int(n)-1) << 2) | int(levels[p]))
        cell = tuple(centers[p])
        record = header + delta[start:start+n-1].tobytes()
        cells[cell].append(record)
        if major[p]:
            landmarks[cell].append(record)
    return len(parts)


def street_names():
    rows = [r for r in streets.fetch() if r[5] in ('1', '2', '3') and r[1] and r[2]
            and r[2] not in ('ALLEY', 'CONNECTOR', 'DRIVEWAY', 'UNNAMED ST') and r[6] != 'NV']
    roads = sh.transform(sh.from_wkt([r[1] for r in rows]), project)
    for r, road in zip(rows, roads):
        name = ' '.join(r[2].title().split()).replace('Fdr ', 'FDR ')
        width = round(float(r[3] or 28) * .3048)
        for piece in sh.get_parts(sh.simplify(road, 2.5)):
            for (x, y), (u, v) in zip(piece.coords, list(piece.coords)[1:]):
                length = math.hypot(u-x, v-y)
                if length < 48:
                    continue
                count = math.ceil(length / 300)
                for j in range(count):
                    mid = (j + .5) / count
                    a, b = round(x + mid*(u-x)), round(y + mid*(v-y))
                    labels[a // STEP, b // STEP].append([
                        name, a, b, round(math.degrees(math.atan2(v-y, u-x)) + 90) % 180 - 90,
                        round(length/count), width])


def write(key, grid, shapes, streets):
    index, payload = [], bytearray()
    for i, j in grid:
        raw = b''.join(sorted(shapes[i, j]))
        payload.extend(raw)
        index.append([int(i), int(j), len(raw)//2, streets.get((i, j), [])])
    header = json.dumps(index, separators=(',', ':')).encode()
    if len(header) % 2:
        header += b' '
    blob = gzip.compress(struct.pack('<I', len(header)) + header + payload, mtime=0)
    (OUT / (key + '.bin')).write_bytes(blob)
    return len(blob)


def pack():
    OUT.mkdir(exist_ok=True)
    # Match the neighbourhood view in map-blocks.ts. The initial screen
    # only needs cells within 8,192 m of the origin on each axis.
    central, outer = [], []
    for i, j in sorted(landmarks):
        grid = central if -16 <= i < 16 and -16 <= j < 16 else outer
        grid.append((i, j))
    for key, grid in [('city', central), ('outer', outer)]:
        print('Landmark layer', key, write(key, grid, landmarks, {}), 'bytes')
    regions = defaultdict(list)
    for i, j in sorted(set(cells) | set(labels)):
        # Centre a block of 16x16 cells around the origin at Union Square.
        regions[(i+8)//16, (j+8)//16].append((int(i), int(j)))
    keys = []
    total = 0
    for (rx, ry), grid in regions.items():
        key = f'{rx}_{ry}'
        total += write(key, grid, cells, labels)
        keys.append(key)
    (footprints.ROOT / 'src/data/nyc-blocks.json').write_text(json.dumps(keys) + '\n')
    print(len(keys), 'regions,', total, 'bytes')


if __name__ == '__main__':
    print(sum(buildings(path) for path in footprints.download()), 'footprints', flush=True)
    street_names()
    print(sum(map(len, labels.values())), 'street label candidates', flush=True)
    pack()
