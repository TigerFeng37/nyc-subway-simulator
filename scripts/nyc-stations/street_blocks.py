"""Add close buildings visible from the stairways of underground stations.

Runs standalone on the checked-in district data, or at the end of districts.py.
Keeps all the original site ordinals for roof plans, trees and tanks intact.
Source and units: https://data.cityofnewyork.us/d/5zhs-2jue
"""
import gzip
import json
import struct
import zlib

import numpy as np
import shapely as sh
from footprints import ROOT, blocks_near, download
from hydrography import project

PUBLIC = ROOT/'public/data'
STOPS = (
    'G05', 'G06', 'G07', 'G09', 'G10', 'G11', 'G12', 'G13',
    '631', '723', '901', '902', '127', 'R16', '725', 'A27', '724', 'D16',
)


def extend(existing, raw):
    version, checksum, extra, _, _ = struct.unpack_from('<4sIIII', raw)
    if version != b'NYC1' or zlib.adler32(existing) != checksum:
        raise ValueError('Mismatched district and footprint surveys')
    atlas = json.loads((ROOT/'src/data/nyc-atlas.json').read_text())['stops']
    centres = project(np.array([(atlas[s]['lon'], atlas[s]['lat']) for s in STOPS]))
    blocks = blocks_near(download(), sh.points(centres), radius=272)
    old = np.frombuffer(raw, '<i4', count=8*extra, offset=20).reshape(-1, 8)
    known = set(map(tuple, existing[:, :2]))
    known.update(map(tuple, old[:, :2]))
    rows = []
    for row in blocks:
        key = tuple(row[:2])
        if key not in known:
            rows.append(row)
            known.add(key)
    print('Additional street-level sites', len(rows), flush=True)
    if not rows:
        return raw
    # Each site's two unknown inventory bytes trigger the normal fallback
    # from measured building use and storeys to height and era.
    floors = 20+32*extra
    plants = floors+2*(len(existing)+extra)
    return (raw[:8]+struct.pack('<I', extra+len(rows))+raw[12:floors]+
            np.asarray(rows, dtype='<i4').tobytes()+raw[floors:plants]+
            bytes(2*len(rows))+raw[plants:])


if __name__ == '__main__':
    path = PUBLIC/'nyc-districts.bin'
    data = gzip.decompress(path.read_bytes())
    base = gzip.decompress((PUBLIC/'nyc-buildings.bin').read_bytes())
    complete = extend(np.frombuffer(base, '<i4').reshape(-1, 8), data)
    if len(complete) > len(data):
        path.write_bytes(gzip.compress(complete, compresslevel=9, mtime=0))
