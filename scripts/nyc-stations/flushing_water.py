"""Flushing Creek shoreline for the 7. See hydrography.py for sources.

Same projected decimetres as the other bridge surveys. Constrain the
triangulation to successive contours so concave bends, islands and side
channels survive without overlapping triangles. Bank slopes are scenic.
"""
import json

import numpy as np
import shapely as sh
from hydrography import CACHE, DATA, survey, polygons, compress


def creek():
    CACHE.mkdir(parents=True, exist_ok=True)
    area, _, tol = survey('flushing', (-73.844, -73.834, 40.749, 40.769, .86))
    water = compress(area, tol)
    parts = []
    for polygon in water:
        rings = [np.asarray(loop).reshape(-1, 2)*.1 for loop in polygon]
        parts.append(sh.Polygon(rings[0], rings[1:]))
    coast = sh.union_all(parts)
    # A narrow wet edge, a sloping bank, then a broad shoulder to cover
    # the full 32.8 m ground grid including diagonals. Tuck under the city.
    heights, vertices, faces = {}, [], []
    def record(polygon, y):
        for part in polygons(polygon):
            for loop in (part.exterior, *part.interiors):
                for x, z in loop.coords:
                    heights[round(x*10), round(z*10)] = y

    def index(x, z):
        key = round(x*10), round(z*10)
        if key not in lookup:
            lookup[key] = len(vertices)//3
            vertices.extend((key[0], heights[key], key[1]))
        return lookup[key]

    lookup = {}
    previous = coast
    record(previous, 0)
    for width, y, err in ((2.0, 6, .47), (8, 18, 1.4), (46, 22, 3), (118, 10, 4.5)):
        outer = sh.set_precision(coast.buffer(width, quad_segs=3).simplify(err), .1)
        record(outer, y)
        for part in polygons(outer.difference(previous)):
            for tri in sh.get_parts(sh.constrained_delaunay_triangles(part)):
                coords = list(tri.exterior.coords)[:3]
                if tri.exterior.is_ccw:
                    coords.reverse()
                faces.extend(index(x, z) for x, z in coords)
        previous = outer
    assert len(faces) > 300
    print(len(vertices)//3, 'bank vertices,', len(faces)//3, 'triangles')
    return {'water': water, 'bank': vertices, 'faces': faces}


if __name__ == '__main__':
    out = DATA/'nyc-flushing-water.json'
    out.write_text(json.dumps(creek(), separators=(',', ':'))+'\n')
