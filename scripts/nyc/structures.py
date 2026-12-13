"""Add OpenStreetMap structures and platforms to public/data/courses.json.

Run after build_network.py:  python3 scripts/nyc/structures.py

For every directional track it samples the path every 10 m and matches the
nearest parallel OSM subway centreline (railway=subway, and railway=rail for
the Staten Island Railway) from OpenFreeMap z14 tiles. The tile schema keeps
OSM's tunnel and bridge state and layer, but not embankment or cutting, so
each sample is a tunnel, a bridge or viaduct, or open track at grade.

- zones: tunnel 0/1 runs, short runs merged so a portal is not flickering.
- profile: rail 9 m below ground in tunnels (deeper under rivers), 9 m above
  ground on viaducts, at ground level on open track, plus a hump over water.
  Grades are relaxed to 3 % between the control points used by
  src/course.ts elevation(), and stations stay level.
- water: bridge spans over OSM water polygons.
- stops: door side and layout from OSM platforms near the station.
  side is the physical door side, +1 right of travel, -1 left. The tracks
  run on the right, so an island platform between the two directions is -1
  and an outside side platform is +1.
"""
from __future__ import annotations
import json, math, sys
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
import shapely
from shapely import STRtree, LineString

sys.path.insert(0, str(Path(__file__).resolve().parent))
import osm
from build_network import Terrain, cumulative

OUT = osm.ROOT / 'public' / 'data'
STEP = 10.0
Z = 14
SEARCH = 32.0          # metres from the GTFS track to an OSM centreline
TUNNEL, BRIDGE, GRADE = 1, 2, 3
DEPTH, VIADUCT, UNDER_RIVER = 9.0, 9.0, -20.0
GRADE_LIMIT = .03      # tests allow 3.5 %
PORTAL = 120.0         # shortest kept tunnel or open run, metres

def unproject(x: float, y: float) -> tuple[float, float]:
    lon = math.degrees((x + osm.OX) / osm.SCALE - math.pi)
    lat = math.degrees(math.atan(math.sinh(math.pi - (y + osm.OY) / osm.SCALE)))
    return lat, lon

def tiles_along(courses) -> set:
    need = set()
    for pair in courses.values():
        for tr in pair:
            p = np.array([q[:2] for q in tr['path']])
            d = cumulative(p)
            s = np.arange(0, d[-1], 40.0)
            xs, ys = np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1])
            for x, y in zip(xs, ys):
                for ox in (-60, 60):
                    for oy in (-60, 60):
                        need.add((Z, *osm.tile_of(x + ox, y + oy, Z)))
    return need

def read_osm(tiles):
    """Subway segments, platform outlines and water polygons in local metres."""
    seg, kind, platforms, water = [], [], [], []
    for t in tiles:
        tile = osm.decode(t)
        if not tile: continue
        z, tx, ty = t
        loc = lambda pts: [osm.to_local(z, tx, ty, a, b) for a, b in pts]
        for f in tile.get('transportation', {}).get('features', []):
            p = f['properties']
            cls, sub = p.get('class'), p.get('subclass')
            if (cls == 'transit' and sub == 'subway') or (cls == 'rail' and sub == 'rail'):
                if p.get('service') in ('yard', 'siding', 'spur'): continue
                brunnel = {'tunnel': TUNNEL, 'bridge': BRIDGE}.get(p.get('brunnel'), GRADE)
                for line in osm.rings(f['geometry']):
                    q = loc(line)
                    for a, b in zip(q[:-1], q[1:]):
                        if a != b:
                            seg.append((*a, *b)); kind.append((brunnel, int(p.get('layer') or 0), cls == 'transit'))
            elif cls == 'path' and sub == 'platform':
                for line in osm.rings(f['geometry']):
                    if len(line) >= 2: platforms.append(np.array(loc(line)))
        for f in tile.get('water', {}).get('features', []):
            if f['properties'].get('class') == 'swimming_pool': continue
            for poly in osm.polygons(f['geometry']):
                try:
                    g = shapely.Polygon(loc(poly[0]), [loc(h) for h in poly[1:]])
                    if not g.is_valid: g = shapely.make_valid(g)
                    water.append(g)
                except Exception: pass
    seg = np.array(seg, float); kind = np.array(kind, int)
    print(f'{len(seg)} OSM rail segments, {len(platforms)} platform outlines, {len(water)} water polygons', flush=True)
    water = shapely.union_all(water).buffer(0) if water else shapely.Polygon()
    shapely.prepare(water)
    return seg, kind, platforms, water

def runs(values):
    out, start = [], 0
    for i in range(1, len(values) + 1):
        if i == len(values) or values[i] != values[start]:
            out.append([start, i, values[start]]); start = i
    return out

class Network:
    def __init__(self, seg, kind, platforms, water):
        self.seg, self.kind, self.water = seg, kind, water
        self.tree = STRtree([LineString([(a, b), (c, d)]) for a, b, c, d in seg])
        self.platforms = platforms
        self.ptree = STRtree([LineString(p) if len(p) > 1 else shapely.Point(p[0]) for p in platforms])
        v = seg[:, 2:] - seg[:, :2]
        self.length = np.maximum(np.hypot(v[:, 0], v[:, 1]), 1e-9)
        self.unit = v / self.length[:, None]

    def match(self, pts: np.ndarray, tang: np.ndarray, subway: bool):
        """Index of the best aligned OSM segment for each point, -1 if none."""
        geoms = shapely.points(pts)
        a, b = self.tree.query(geoms, predicate='dwithin', distance=SEARCH)
        best = np.full(len(pts), -1); score = np.full(len(pts), np.inf)
        if not len(a): return best, np.zeros(len(pts))
        rel = pts[a] - self.seg[b, :2]
        t = np.clip((rel * self.unit[b]).sum(1), 0, self.length[b])
        near = self.seg[b, :2] + self.unit[b] * t[:, None]
        dist = np.hypot(*(pts[a] - near).T)
        align = np.abs((tang[a] * self.unit[b]).sum(1))
        s = dist + 40 * (1 - align)
        if subway: s = s + np.where(self.kind[b, 2] == 1, 0, 12)
        ok = align > .8
        for i, j, sc in zip(a[ok], b[ok], s[ok]):
            if sc < score[i]: score[i] = sc; best[i] = j
        # Signed lateral offset of the matched centreline, + to the right of travel.
        lateral = np.zeros(len(pts))
        m = best >= 0
        if m.any():
            j = best[m]
            rel = self.seg[j, :2] - pts[m]
            right = np.stack([-tang[m, 1], tang[m, 0]], 1)
            lateral[m] = (rel * right).sum(1)
        return best, lateral

def tangents(p: np.ndarray) -> np.ndarray:
    t = np.zeros_like(p)
    t[1:-1] = p[2:] - p[:-2]; t[0] = p[1] - p[0]; t[-1] = p[-1] - p[-2]
    return t / np.maximum(np.hypot(*t.T), 1e-9)[:, None]

def smooth_runs(cls: np.ndarray, shortest: float, keep=lambda c: False) -> np.ndarray:
    """Merge runs shorter than `shortest` metres into the longer neighbour."""
    cls = cls.copy()
    for _ in range(20):
        changed = False
        rs = runs(list(cls))
        for k, (a, b, c) in enumerate(rs):
            if (b - a) * STEP >= shortest or len(rs) == 1 or keep(c): continue
            left = rs[k - 1] if k else None
            right = rs[k + 1] if k + 1 < len(rs) else None
            pick = max([r for r in (left, right) if r], key=lambda r: r[1] - r[0])
            cls[a:b] = pick[2]; changed = True
            break
        if not changed: break
    return cls

def relax(points, fixed):
    """Limit grades between profile points [d, alt, half] for elevation()."""
    for _ in range(1500):
        worst = 0
        for k in range(1, len(points)):
            a, y, r = points[k - 1]; b, z, s = points[k]
            length = b - a - s - r
            ease = min(70, length * .145)
            allow = GRADE_LIMIT * max(length - ease, 1)
            excess = abs(z - y) - allow
            if excess <= 1e-3: continue
            worst = max(worst, excess)
            sgn = 1 if z > y else -1
            if fixed[k] and not fixed[k - 1]: points[k - 1][1] += sgn * excess
            elif fixed[k - 1] and not fixed[k]: points[k][1] -= sgn * excess
            else: points[k - 1][1] += sgn * excess / 2; points[k][1] -= sgn * excess / 2
        if worst < 1e-3: return points
    # The fixed points disagree: let stations and portals move too.
    return relax(points, [False] * len(points)) if any(fixed) else points

def build_track(key, line, tr, net, terrain, stats):
    path = np.array([q[:2] for q in tr['path']]); pd = np.array([q[2] for q in tr['path']])
    total = pd[-1]
    ds = np.arange(0, total + STEP, STEP); ds[-1] = min(ds[-1], total)
    pts = np.stack([np.interp(ds, pd, path[:, 0]), np.interp(ds, pd, path[:, 1])], 1)
    tang = tangents(pts)
    best, _ = net.match(pts, tang, subway=line['route'] != 'SI')
    cls = np.where(best >= 0, net.kind[np.maximum(best, 0), 0], 0)
    layer = np.where(best >= 0, net.kind[np.maximum(best, 0), 1], 0)
    stats['matched'] += int((best >= 0).sum()); stats['samples'] += len(best)
    # Fill gaps from the nearest matched sample, or tunnel if nothing is near.
    known = np.flatnonzero(cls)
    if len(known):
        idx = np.searchsorted(known, np.arange(len(cls)))
        lo = known[np.clip(idx - 1, 0, len(known) - 1)]; hi = known[np.clip(idx, 0, len(known) - 1)]
        near = np.where(np.abs(np.arange(len(cls)) - lo) <= np.abs(hi - np.arange(len(cls))), lo, hi)
        far = np.abs(near - np.arange(len(cls))) * STEP > 300
        cls = np.where(cls == 0, np.where(far, TUNNEL, cls[near]), cls)
        layer = np.where(layer == 0, layer[near], layer)
    else:
        cls[:] = TUNNEL
    wet = shapely.contains_xy(net.water, pts[:, 0], pts[:, 1])
    ground = np.array([terrain.height(*unproject(x, y)) for x, y in pts])
    ground = np.where(wet, 0.0, ground)

    tunnel = smooth_runs((cls == TUNNEL).astype(int), PORTAL)
    # Keep platforms entirely inside or outside a tunnel.
    half_platform = 189 / 2 + 12
    for s in tr['stops']:
        i0, i1 = int(max(0, (s['d'] - half_platform) // STEP)), int(min(len(ds) - 1, (s['d'] + half_platform) // STEP + 1))
        tunnel[i0:i1 + 1] = Counter(tunnel[i0:i1 + 1]).most_common(1)[0][0]
    tunnel = smooth_runs(tunnel, PORTAL)

    # Target rail heights per sample.
    open_cls = np.where(tunnel == 1, TUNNEL, np.where(cls == TUNNEL, GRADE, cls))
    target = np.where(open_cls == TUNNEL, np.where(wet, UNDER_RIVER, ground - DEPTH),
             np.where(open_cls == BRIDGE, ground + VIADUCT + 2.5 * np.clip(layer - 1, 0, 2), ground + .3))
    # Bridges over water rise towards mid-river.
    bridge_wet = wet & (open_cls != TUNNEL)
    for a, b, v in runs(list(bridge_wet)):
        if not v: continue
        base = max(target[max(a - 1, 0)], target[min(b, len(target) - 1)], 10.0)
        i = np.arange(a, b)
        shore = np.minimum(i - a + 1, b - i) * STEP
        target[a:b] = base + np.minimum(30, .03 * shore)
    # Smooth street-crossing bridges on embankments into one level.
    kernel = np.ones(11) / 11
    pad = np.pad(target, 5, mode='edge')
    smooth = np.convolve(pad, kernel, mode='valid')
    target = np.where(tunnel == 1, target, np.maximum(smooth, ground + .3))

    # Zones
    zones = []
    for a, b, v in runs(list(tunnel)):
        zones.append([round(float(ds[a]) if a else 0.0, 1), int(v), 72])
    water = []
    for a, b, v in runs(list(bridge_wet)):
        if v and (b - a) * STEP >= 20:
            water.append([round(float(ds[a]), 1), round(float(ds[min(b, len(ds) - 1)]), 1)])

    # Profile control points: stations, portals and every ~220 m between.
    pts_profile, fixed = [], []
    stop_ds = [s['d'] for s in tr['stops']]
    portal_ds = [z[0] for z in zones[1:]]
    def alt_at(d): return float(np.interp(d, ds, target))
    marks = [(d, 'stop') for d in stop_ds]
    for d in portal_ds:
        if min(abs(d - s) for s in stop_ds) > 140: marks.append((d, 'portal'))
    marks.sort()
    for k, (d, what) in enumerate(marks):
        if what == 'stop':
            pts_profile.append([d, alt_at(d), 53.0]); fixed.append(True)
        else:
            g = float(np.interp(d, ds, ground))
            pts_profile.append([d, g - 1.0, 0.0]); fixed.append(True)
        if k + 1 < len(marks):
            nd = marks[k + 1][0]
            lo = d + (60 if what == 'stop' else 0) + 53 * (what == 'stop')
            hi = nd - 53 * (marks[k + 1][1] == 'stop') - 60
            if hi - lo > 300:
                n = int((hi - lo) // 220)
                for q in np.linspace(lo, hi, n + 2)[1:-1]:
                    pts_profile.append([float(q), alt_at(q), 0.0]); fixed.append(False)
    relax(pts_profile, fixed)

    profile = [[round(d, 2), round(a, 2), h] for d, a, h in pts_profile]
    alts = {round(d, 2): a for d, a, h in profile if h}
    stops = []
    for s in tr['stops']:
        s = dict(s)
        s['railZ'] = s['railEstimate'] = alts[round(s['d'], 2)]
        s['ground'] = round(float(np.interp(s['d'], ds, ground)), 2)
        k = int(round(s['d'] / STEP)); k = min(k, len(tunnel) - 1)
        s.update(platform_for(net, line, s, pts, tang, ds, stats))
        stats['outside'] += int(not tunnel[k])
        stats['stations'] += 1
        stops.append(s)
    stats['open_km'] += float((tunnel == 0).sum() * STEP / 1000)
    stats['km'] += float(total / 1000)
    stats['water'] += len(water)
    return {**tr, 'stops': stops, 'zones': zones, 'water': water, 'profile': profile}

def platform_for(net, line, s, pts, tang, ds, stats):
    """Door side, layout, span and width from the OSM platform beside the track."""
    k = int(np.clip(round(s['d'] / STEP), 0, len(ds) - 1))
    p, t = pts[k], tang[k]
    right = np.array([-t[1], t[0]])
    # Snap to the OSM track this service most likely uses: among aligned
    # centrelines on our side of the line centre, express services take the
    # inner track and locals the outer one.
    centre = p - right * 1.93
    near = net.tree.query(shapely.Point(*p), predicate='dwithin', distance=22)
    cands = []
    for j in near:
        a, b = net.seg[j, :2], net.seg[j, 2:]
        if abs(np.dot(net.unit[j], t)) < .9: continue
        q = a + net.unit[j] * np.clip(np.dot(p - a, net.unit[j]), 0, net.length[j])
        lat = float(np.dot(q - centre, right))
        if lat > .3: cands.append(lat)
    track = p
    if cands:
        lat = min(cands) if line['express'] else max(cands)
        track = centre + right * lat
    best = None
    for j in net.ptree.query(shapely.Point(*track), predicate='dwithin', distance=16):
        poly = net.platforms[j]
        ring = LineString(poly) if len(poly) > 1 else shapely.Point(poly[0])
        # Sample along the platform and keep samples beside the stopping point.
        lats, along = [], []
        for d in np.arange(-60, 61, 10):
            q = track + t * d
            nearest = np.array(shapely.get_coordinates(shapely.shortest_line(shapely.Point(*q), ring))[1])
            off = nearest - q
            if abs(np.dot(off, t)) < 6:
                lats.append(float(np.dot(off, right))); along.append(d)
        if len(lats) < 3: continue
        lat = float(np.median(lats))
        if abs(lat) < .6 or abs(lat) > 12: continue
        if best is None or abs(lat) < abs(best[0]): best = (lat, ring, poly)
    if best is None:
        # No OSM platform (most underground ones are missing from the tiles).
        # Where express and local services both stop, assume the usual
        # four-track layout: islands between the local and express track of
        # each direction, so locals open on the left and expresses on the right.
        stats['platform_default'] += 1
        code = line['stops'][s['i']]['code']
        if code in EXPRESS_STOPS and not line['express']:
            return {'side': -1, 'layout': 'island'}
        return {'side': 1, 'layout': 'side'}
    lat, ring, poly = best
    side = 1 if lat > 0 else -1
    stats['platform_osm'] += 1
    out = {'side': side, 'layout': 'island' if side < 0 else 'side'}
    if len(poly) >= 4 and tuple(poly[0]) == tuple(poly[-1]):
        rect = shapely.minimum_rotated_rectangle(shapely.Polygon(poly))
        c = np.array(rect.exterior.coords)[:4]
        e1, e2 = np.hypot(*(c[1] - c[0])), np.hypot(*(c[2] - c[1]))
        length, width = max(e1, e2), min(e1, e2)
        if 60 < length < 260: out['span'] = round(float(length), 1)
        if 2.5 < width < 14: out['width'] = round(float(min(width, 7.7)), 1)
    return out

EXPRESS_STOPS: set[str] = set()

def main():
    courses = json.loads((OUT / 'courses.json').read_text())
    rail = json.loads((OUT / 'rail.json').read_text())
    kinds = defaultdict(set)
    for line in rail['lines'].values():
        for st in line['stops']: kinds[st['code']].add(bool(line['express']))
    EXPRESS_STOPS.update(c for c, k in kinds.items() if len(k) == 2)
    tiles = osm.fetch_all(tiles_along(courses), label='z14 tiles along the tracks')
    net = Network(*read_osm(tiles))
    terrain = Terrain()
    stats = Counter()
    for key, pair in courses.items():
        courses[key] = [build_track(key, rail['lines'][key], tr, net, terrain, stats) for tr in pair]
        z = courses[key][0]
        print(f"{key:4} open {sum(1 for x in z['zones'] if not x[1])} runs, water {z['water']}", flush=True)
    (OUT / 'courses.json').write_text(json.dumps(courses, separators=(',', ':')) + '\n')
    print(json.dumps({k: round(v, 1) if isinstance(v, float) else v for k, v in stats.items()}))

if __name__ == '__main__':
    main()
