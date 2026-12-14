"""Project NYC Planimetric Database median polygons onto elevated avenues.

Source: https://data.cityofnewyork.us/d/ees7-4ufv
Subcodes: https://github.com/CityOfNewYork/nyc-planimetrics/blob/master/Capture_Rules.md#median

From the project root with the same environment as footprints.py:
  mkdir -p artifacts/world-detail/roads
  curl -fL 'https://data.cityofnewyork.us/resource/ees7-4ufv.geojson?$select=the_geom,sub_code,source_id&$limit=50000' -o artifacts/world-detail/roads/median.geojson
  python scripts/nyc-stations/medians.py

Output rows are [start, end, signed offset, mean width, kind] in metres.
The offset is positive to the right in the published direction. Keep survey
widths here so the renderer can fit them to its local lane clearances.
"""
import json
import math

import numpy as np
import shapely as sh

from footprints import ROOT

DATA = ROOT / "src/data"
SOURCE = ROOT / "artifacts/world-detail/roads/median.geojson"
KINDS = {"360010": 1, "360020": 2, "360080": 8}  # painted, curb, traffic island


def project(xy):
    # The same local Mercator coordinates as streets.py, with z pointing south.
    theta = math.pi / 180
    scale = 6378137 * math.cos(40.735 * theta)
    origin = math.asinh(math.tan(40.735 * theta))
    return np.column_stack(((xy[:, 0] + 73.99) * scale * theta,
                            (origin - np.arcsinh(np.tan(xy[:, 1] * theta))) * scale))


def load_polygons():
    polygons, kinds = [], []
    with SOURCE.open() as src:
        features = json.load(src)["features"]
    for feature in features:
        kind = KINDS.get(str(feature["properties"]["sub_code"]))
        if not kind:
            continue
        for rings in feature["geometry"]["coordinates"]:  # MultiPolygon
            polygons.append(sh.Polygon(rings[0], rings[1:]))
            kinds.append(kind)
    return sh.STRtree(sh.transform(polygons, project)), kinds


def exclusions(marks):
    # Relative to the common GTFS stop marks, as in nyc-land.ts. Include
    # approaches where the bridge or viaduct owns the ground below it.
    bridges = {
        ("106", "107"): (81.4, 268),
        ("M16", "M18"): (262, 2492), ("M18", "M16"): (262, 2492),
        ("D22", "R30"): (340, 2540), ("Q01", "R30"): (390, 2750),
        ("H03", "H04"): (461, 5608), ("H04", "H06"): (112, 1993),
        ("H04", "H12"): (112, 1993),
    }
    for (stop, d), (nxt, _) in zip(marks, marks[1:]):
        if (stop, nxt) in bridges:
            lo, hi = bridges[stop, nxt]
            yield d + lo, d + hi
        if stop in ("710", "719"):  # Jackson Heights and Court Square districts
            yield d - 144, d + 144
        if stop in ("718", "R09"):  # Queens Plaza ramps
            yield d + 84, d + 254


def trim(lo, hi, offset, width, roads, blocked):
    cuts = list(blocked)
    for d, _, size, _, angle, *_ in roads:
        if d < lo - 50 or d > hi + 50:
            continue
        # The road bearing is relative to the route normal. Retain a metre
        # at each end and clear both edges of an oblique cross street.
        skew = -math.tan(angle)
        center = d + skew * offset
        radius = (size / math.cos(angle) + abs(skew) * width) / 2
        cuts.append((min(d - size / 2, center - radius) - 1,
                     max(d + size / 2, center + radius) + 1))
    for start, end in sorted(cuts):
        if start > hi:
            break
        if lo < start:
            yield lo, start
        lo = max(lo, end)
    if lo < hi:
        yield lo, hi


def along_route(route, atlas, roads, tree, kinds):
    marks = route["marks"]
    stops = np.array([s[1] for s in marks])
    xy = np.asarray(route["path"])
    line = sh.LineString(xy[:, :2])
    along = np.r_[0, np.cumsum(np.linalg.norm(np.diff(xy[:, :2], axis=0), axis=1))]
    blocked = list(exclusions(marks))

    def local(coords):
        # Use each vertex's closest point, so a curving median following
        # a bend measures as a narrow strip even when the chord cuts across it.
        u = sh.line_locate_point(line, sh.points(coords))
        x, z = xy[:, 0], xy[:, 1]
        dx = np.interp(u + 4, along, x) - np.interp(u - 4, along, x)
        dz = np.interp(u + 4, along, z) - np.interp(u - 4, along, z)
        lateral = ((coords[:, 1] - np.interp(u, along, z)) * dx -
                   (coords[:, 0] - np.interp(u, along, x)) * dz) / np.hypot(dx, dz)
        return np.column_stack((u, lateral))

    # Survey polygons can meet at tapered ends. Once reduced to strips,
    # give the raised island or curb priority over adjacent paint.
    covered = []
    nearby = tree.query(line, predicate="dwithin", distance=9)
    for i in sorted(nearby, key=lambda idx: (-kinds[idx], idx)):
        poly = tree.geometries[i]
        if poly.area > 1500 or poly.length > 600:
            continue
        d = np.interp(line.project(poly.centroid), along, xy[:, 2])
        stop = marks[np.argmin(abs(stops - d))][0]
        if atlas[stop]["structure"] not in ("Elevated", "Viaduct") or stop in ("F21", "F22", "F23"):
            continue
        shape = sh.transform(poly, local)
        a, left, b, right = shape.bounds
        span = b - a
        if span < 2 or right - left > 6 or span < 1.4 * (right - left):
            continue
        width = shape.area / span
        offset = (left + right) / 2
        if not .5 <= width <= 5.5 or abs(offset) > 8.8 or abs(offset) - width / 2 < 2.5:
            continue
        # Reject diagonal channelizers and street-corner extensions.
        box = sh.oriented_envelope(shape)
        edges = np.diff(sh.get_coordinates(box), axis=0)
        dx, dz = edges[np.argmax(np.linalg.norm(edges, axis=1))]
        if abs(dz) > .32 * abs(dx):
            continue
        lo, hi = np.interp([a, b], along, xy[:, 2])
        occupied = [(a, b) for a, b, x, w in covered if abs(offset - x) < (width + w) / 2]
        for start, end in trim(lo, hi, offset, width, roads, blocked + occupied):
            if 2 <= end - start <= 145:
                covered.append((start, end, offset, width))
                yield [round(start, 1), round(end, 1), round(offset, 2), round(width, 2), kinds[i]]


def main():
    tree, kinds = load_polygons()
    atlas = json.loads((DATA / "nyc-atlas.json").read_text())["stops"]
    paths = json.loads((DATA / "nyc-paths.json").read_text())
    streets = json.loads((DATA / "nyc-streets.json").read_text())
    result = {}
    for code, route in paths.items():
        if code == "SIR":
            continue
        rows = sorted(along_route(route, atlas, streets.get(code, []), tree, kinds))
        if rows:
            result[code] = rows
    out = DATA / "nyc-medians.json"
    out.write_text(json.dumps(result, separators=(",", ":")) + "\n")
    print(sum(map(len, result.values())), "rows,", len(result), "routes,", out.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
