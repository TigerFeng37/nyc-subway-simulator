"""Clip NYC Planimetric Hydrography to the simulator's bridge views.

Offline regeneration only. Run after atlas.py, with Python 3.11+, Shapely
2.1+ and NumPy. Cache the queried GeoJSON outside the runtime tree. Data
source https://data.cityofnewyork.us/d/pjs3-c3z5
"""
import json
import math
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

import numpy as np
import shapely as sh

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / 'artifacts/station-work/bridge'
DATA = ROOT / 'src/data'
URL = 'https://data.cityofnewyork.us/resource/pjs3-c3z5.geojson'
# Longitude west and east, latitude south and north, simplification in metres.
WINDOWS = {
    'manhattan': (-74.016, -73.962, 40.680, 40.731, 1.12),
    'williamsburg': (-73.996, -73.947, 40.693, 40.735, 1.19),
    'broadway': (-73.935, -73.891, 40.859, 40.889, 1.04),
    'jamaica': (-73.869, -73.765, 40.566, 40.681, 4.28),
    'gowanus': (-74.013, -73.98, 40.663, 40.689, .69),
}
THETA = math.pi/180
K = 6378137*math.cos(40.735*THETA)
CENTER = math.asinh(math.tan(40.735*THETA))


def project(coords):
    return np.stack(((coords[:, 0]+73.99)*K*THETA,
                     (CENTER-np.arcsinh(np.tan(coords[:, 1]*THETA)))*K), axis=1)


def polygons(geometry):
    for item in sh.get_parts(geometry):
        if item.geom_type == 'Polygon' and not item.is_empty:
            yield item


def survey(region, bounds):
    west, east, south, north, tolerance = bounds
    cache = CACHE / ('hydrography-' + region + '.geojson')
    if not cache.exists():
        # intersects includes long waterways passing through a view box.
        rectangle = sh.box(west, south, east, north).wkt
        query = urlencode({'$where': f"intersects(the_geom,'{rectangle}')",
                           '$select': 'the_geom,name', '$limit': 5000})
        with urlopen(URL + '?' + query, timeout=120) as stream:
            raw = stream.read()
        cache.write_bytes(raw)
    features = json.loads(cache.read_text())['features']
    if len(features) >= 5000 or not features:
        raise RuntimeError(f'Unexpected feature count in {region}')
    box = sh.transform(sh.box(west, south, east, north), project)
    water = []
    for row in features:
        geom = sh.transform(sh.geometry.shape(row['geometry']), project)
        if not geom.is_valid:
            geom = sh.make_valid(geom)
        water.extend(p for p in polygons(geom) if p.area > 500)
    area = sh.unary_union(water).intersection(box)
    print(region, len(features), 'features', round(area.area), 'm²')
    return area, box, tolerance


def compress(geometry, tolerance):
    # Decimetre grid. Omit small disconnected ponds and incidental slivers.
    shape = sh.set_precision(geometry.simplify(tolerance), .1)
    def ring(r):
        return np.rint(np.asarray(r.coords)[:-1, :2]*10).astype(int).flatten().tolist()
    return [[ring(p.exterior)]+[ring(q) for q in p.interiors if q.length > 30]
            for p in polygons(shape) if p.area > 730]


def intersections(area, paths, region):
    candidates = {'manhattan': [('B','D22','R30'),('N','Q01','R30')],
                  'williamsburg': [('J','M16','M18'),('M','M18','M16')],
                  'broadway': [('1','106','107')], 'gowanus': [('F','F21','F22')],
                  'jamaica': [('A','H03','H04'),('A','H04','H06'),('SR','H04','H12')]}
    for route, a, b in candidates[region]:
        entry = paths[route]
        marks = dict(entry['marks'])
        leg = np.array([p for p in entry['path'] if marks[a] <= p[2] <= marks[b]])
        line = sh.LineString(leg[:, :2])
        distance = np.hypot(*(np.diff(leg[:, :2],axis=0).T))
        at = np.concatenate(([0], np.cumsum(distance)))
        for g in sh.get_parts(line.intersection(area)):
            if g.length < 10:
                continue
            endpoints = [line.project(sh.Point(p)) for p in [g.coords[0], g.coords[-1]]]
            ends = np.interp(endpoints, at, leg[:, 2])-marks[a]
            print(' ', route, a, b, *(round(float(d), 2) for d in ends))


if __name__ == '__main__':
    CACHE.mkdir(exist_ok=True, parents=True)
    paths = json.loads((DATA/'nyc-paths.json').read_text())
    result = {}
    for name, window in WINDOWS.items():
        area, box, tolerance = survey(name, window)
        intersections(area, paths, name)
        result[name] = compress(area, tolerance)
    (DATA/'nyc-hydrography.json').write_text(json.dumps(result,separators=(',', ':'))+'\n')
