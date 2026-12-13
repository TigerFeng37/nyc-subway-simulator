"""Near and distant buildings for the outdoor sections.

Run after structures.py:  python3 scripts/nyc/buildings.py

- public/data/buildings.bin: gzipped JSON list of [x, z, w, l, yaw, height]
  for OSM buildings within NEAR metres of open (not tunnel) track. Each
  footprint becomes its minimum rotated rectangle. yaw is in milliradians,
  x east and z south in local metres, height in metres above the ground
  (0 lets the game choose one).
- public/data/sky.bin: gzipped JSON list of [x, z, w, l, yaw, height, ground]
  for tall buildings between NEAR and FAR metres from open track.
  ground is the terrain height in metres.

Building heights come from OSM height or building:levels through
OpenMapTiles render_height. Footprints that cross the open track are left out.
"""
from __future__ import annotations
import gzip, json, math, sys
from pathlib import Path

import numpy as np
import shapely

sys.path.insert(0, str(Path(__file__).resolve().parent))
import osm
from build_network import Terrain
from structures import unproject

OUT = osm.ROOT / 'public' / 'data'
NEAR, FAR = 560.0, 2600.0
TALL = 28.0

def open_paths(courses):
    """Polylines of the open sections (only one direction: the other is 3.86 m away)."""
    out = []
    for pair in courses.values():
        tr = pair[0]
        p = np.array([q[:2] for q in tr['path']]); d = np.array([q[2] for q in tr['path']])
        zones = tr['zones'] + [[d[-1] + 1, 1, 0]]
        for (a, t, _), (b, _, _) in zip(zones[:-1], zones[1:]):
            if t: continue
            s = np.arange(a, min(b, d[-1]), 8.0)
            if len(s) < 2: continue
            out.append(shapely.LineString(np.stack([np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1])], 1)))
    return out

def tiles_near(lines, z, margin):
    size = osm.tile_size(z)
    out = set()
    for line in lines:
        for x, y in shapely.get_coordinates(line.segmentize(size / 4)):
            a0, b0 = osm.tile_of(x - margin, y - margin, z); a1, b1 = osm.tile_of(x + margin, y + margin, z)
            out.update((z, a, b) for a in range(a0, a1 + 1) for b in range(b0, b1 + 1))
    return sorted(out)

class Near:
    """Distance tests against the open track, without unioning shared lines."""
    def __init__(self, lines):
        parts = []
        for line in lines:
            c = shapely.get_coordinates(line)
            parts += [shapely.LineString(c[i:i + 9]) for i in range(0, len(c) - 1, 8)]
        self.tree = shapely.STRtree(parts)
    def within(self, g, distance):
        return len(self.tree.query(g, predicate='dwithin', distance=distance)) > 0

def blocks(tiles, keep, min_height=0.0):
    seen, out = set(), []
    for t in tiles:
        tile = osm.decode(t)
        z, tx, ty = t
        for f in tile.get('building', {}).get('features', []):
            p = f['properties']
            if (p.get('render_min_height') or 0) > 2 or p.get('hide_3d'): continue
            h = float(p.get('render_height') or 0)
            if h < min_height: continue
            for poly in osm.polygons(f['geometry']):
                ring = [osm.to_local(z, tx, ty, a, b) for a, b in poly[0]]
                if len(ring) < 4: continue
                g = shapely.Polygon(ring)
                if g.area < 30: continue
                c = g.centroid
                k = (round(c.x), round(c.y))
                if k in seen or not keep(g): continue  # tile buffers repeat footprints
                seen.add(k)
                r = shapely.minimum_rotated_rectangle(g)
                q = np.array(r.exterior.coords)[:3]
                e1, e2 = q[1] - q[0], q[2] - q[1]
                w, l = math.hypot(*e1), math.hypot(*e2)
                if w < 2 or l < 2: continue
                yaw = math.atan2(e1[1], e1[0])
                if yaw > math.pi / 2: yaw -= math.pi
                if yaw < -math.pi / 2: yaw += math.pi
                rc = r.centroid
                out.append([round(rc.x), round(rc.y), round(w, 1), round(l, 1), round(yaw * 1000), round(h, 1)])
    return out

def write(name, data):
    raw = json.dumps(data, separators=(',', ':')).encode()
    (OUT / name).write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
    print(name, len(data), 'blocks', len(raw), 'bytes raw', (OUT / name).stat().st_size, 'gzipped', flush=True)

def main():
    courses = json.loads((OUT / 'courses.json').read_text())
    track = open_paths(courses)
    near = Near(track)
    near_tiles = osm.fetch_all(tiles_near(track, 14, NEAR), label='z14 building tiles')
    near_blocks = blocks(near_tiles, lambda g: near.within(g, NEAR) and not near.within(g, 7.0))
    write('buildings.bin', near_blocks)
    far_tiles = osm.fetch_all(tiles_near(track, 14, FAR), label='z14 skyline tiles')
    terrain = Terrain()
    sky = blocks(far_tiles, lambda g: near.within(g, FAR) and not near.within(g, NEAR), TALL)
    for b in sky:
        b.append(round(terrain.height(*unproject(b[0], b[1])), 1))
    write('sky.bin', sky)

if __name__ == '__main__':
    main()
