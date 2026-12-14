"""Low-rise waterfront visible across Jamaica Bay, beyond the rail crop.

Reuses the local Building Footprints extract of footprints.py and the
clipped water in hydrography.py. Run after districts.py. No remote reads.
"""
import csv
import gzip
import json
from pathlib import Path
import numpy as np
import shapely as sh
from hydrography import project

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'public/data'


def existing():
    base = gzip.decompress((DATA / 'nyc-buildings.bin').read_bytes())
    extra = gzip.decompress((DATA / 'nyc-districts.bin').read_bytes())
    count = int.from_bytes(extra[8:12], 'little')
    blocks = np.frombuffer(base+extra[20:20+count*32], '<i4').reshape(-1, 8)
    return {tuple(x) for x in blocks[:, :2]}


def waterfront():
    polygons = json.loads((ROOT/'src/data/nyc-hydrography.json').read_text())['jamaica']
    shores = sh.MultiPolygon([
        sh.Polygon(np.array(p[0]).reshape(-1, 2)*.1, [np.array(h).reshape(-1, 2)*.1 for h in p[1:]])
        for p in polygons])
    if not sh.is_valid(shores):
        shores = sh.make_valid(shores)
    band = sh.difference(sh.buffer(shores, 228), shores)
    sh.prepare(band)
    # Low hangars around the field remain visible well inland across
    # the salt meadow. Tall structures already belong to the skyline.
    field = sh.Polygon([(14460, 9600), (15180, 7800), (17930, 8300), (18020, 11170)])
    sh.prepare(field)
    known = existing()
    batches = []
    pages = sorted((ROOT/'artifacts/station-work/buildings').glob('buildings-*.csv.gz'))
    if not pages:
        raise FileNotFoundError('Run footprints.py before deriving the waterfront.')
    for path in pages:
        with gzip.open(path, 'rt') as src:
            rows = [r for r in csv.reader(src) if r[5] == '2100' and float(r[2] or 0)*.3048 < 35
                    and r[1].startswith(('MULTIPOLYGON (((-73.8', 'MULTIPOLYGON (((-73.7'))]
        if not rows:
            continue
        shapes = sh.transform(sh.from_wkt([r[1] for r in rows], on_invalid='ignore'), project)
        center = sh.centroid(shapes)
        area = sh.area(shapes)
        ids = np.flatnonzero(((area > 45) & sh.contains(band, center)) |
                             ((area > 220) & sh.contains(field, center)))
        if not len(ids):
            continue
        cells = shapes[ids]
        p = sh.get_coordinates(sh.oriented_envelope(cells)).reshape(-1, 5, 2)[:, :4]
        x, z = np.mean(p, axis=1).T
        u, v = p[:, 1]-p[:, 0], p[:, 2]-p[:, 1]
        w, l = np.linalg.norm(u, axis=1), np.linalg.norm(v, axis=1)
        scale = np.sqrt(sh.area(cells)/(w*l))
        angle = np.arctan2(u[:, 1], u[:, 0])
        heights, ground = np.array([(float(rows[i][2] or 0), float(rows[i][4] or 0)) for i in ids]).T*.3048
        heights = np.where(heights > 1.9, heights, 6.35)
        ok = (x > 11100) & (x < 17800) & (z > 7550) & (z < 16900) & (np.maximum(w, l) < 280)
        data = np.stack([x*4, z*4, w*scale*10, l*scale*10, angle*1000, heights*10, ground*10], axis=1)
        batches.append(np.rint(data[ok]).astype('i4'))
    rows = np.array([r for r in np.concatenate(batches) if tuple(r[:2]) not in known])
    rows[:, 0] -= 56000
    rows[:, 1] -= 48000
    assert np.max(np.abs(rows)) < 32767
    output = DATA/'nyc-tidal.bin'
    output.write_bytes(gzip.compress(rows.astype('<i2').tobytes(), compresslevel=9, mtime=0))
    print(len(rows), 'waterfront buildings,', output.stat().st_size, 'bytes')


if __name__ == '__main__':
    waterfront()
