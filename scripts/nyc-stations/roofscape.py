"""Compress the low skyline behind the footprint crop. Run after footprints.py.

Group NYC Building Footprints at 72 m resolution. Keep each group's
area-weighted centre, local elevation, low roof height and built area.
The renderer already has the individual tall towers. This layer brings
their missing neighbours back, including on hills across the water.
"""
import csv
import gzip
from pathlib import Path

import numpy as np
import shapely as sh
from hydrography import project

ROOT = Path(__file__).resolve().parents[2]
CELL = 72


def cells():
    extract = sorted((ROOT/'artifacts/station-work/buildings').glob('buildings-*.csv.gz'))
    if not extract:
        raise FileNotFoundError('Run footprints.py first')
    chunks = []
    for file in extract:
        with gzip.open(file, 'rt') as fp:
            rows = [r for r in csv.reader(fp) if r[5] == '2100']
        shapes = sh.transform(sh.from_wkt([r[1] for r in rows], on_invalid='ignore'), project)
        xy = sh.centroid(shapes)
        area = sh.area(shapes)
        use = (area >= 28) & ~sh.is_empty(xy)
        values = np.asarray([(float(r[2] or 0), float(r[4] or 0)) for r in rows])*.3048
        chunks.append(np.column_stack((sh.get_x(xy), sh.get_y(xy), area, values))[use])
    x, z, area, height, ground = np.concatenate(chunks).T
    ids = np.floor(np.stack([x, z], axis=1)/CELL).astype('i4')
    _, group = np.unique(ids, axis=0, return_inverse=True)
    group = group.ravel()

    def total(a):
        return np.bincount(group, weights=a)

    # Reduce the influence of very large lots (mostly flat warehouses).
    weight = np.sqrt(np.minimum(area, CELL*CELL))
    count = total(weight)
    cx, cz = total(x*weight)/count, total(z*weight)/count
    height = np.where(height > 2, np.minimum(32, height), 6.1)
    roof = np.sqrt(total(height**2*weight)/count)
    measured = (ground > 0) & (ground < 142)
    level = total(ground*weight*measured)/np.maximum(1, total(weight*measured))
    footprint = np.clip(np.sqrt(total(area))*1.72, 13, CELL*1.32)
    valid = (total(area) > 68) & (np.abs(cx) < 32760) & (np.abs(cz) < 32760)
    return np.rint(np.stack([cx, cz, level*10, roof*10, footprint], axis=1)[valid]).astype('<i2')


if __name__ == '__main__':
    data = cells()
    path = ROOT/'public/data/nyc-roofscape.bin'
    path.write_bytes(gzip.compress(data.tobytes(), compresslevel=9, mtime=0))
    print(len(data), 'skyline cells,', path.stat().st_size, 'bytes')
