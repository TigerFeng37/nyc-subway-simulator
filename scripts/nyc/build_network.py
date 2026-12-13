"""Build public/data/rail.json and courses.json for New York City from the
subway's static GTFS feed and Terrarium elevation tiles.

Sources
- Static subway GTFS: https://rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip
- Terrain: AWS Terrain Tiles (Terrarium encoding),
  https://registry.opendata.aws/terrain-tiles/

Usage: python3 scripts/nyc/build_network.py [--gtfs DIR]

One game "line" is one stopping pattern of one service. The busiest weekday
pattern of each service becomes its main line. A branch with its own
terminal or stations (for example the A to Lefferts Blvd) becomes another
line with a suffix such as A_2. Station structures (tunnel, elevated,
embankment), platform sides and bridges are not in GTFS. Until OpenStreetMap
data is merged in, every section is modelled as a tunnel with outside side
platforms.
"""
from __future__ import annotations
import argparse, csv, io, json, math, os, sys, zipfile
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
import requests
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
CACHE = Path(os.getenv('RAIL_CACHE', ROOT / '.cache' / 'nyc'))
GTFS_URL = 'https://rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip'
TERRAIN = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'

# Local Mercator origin. Keep in sync with src/city.ts.
LON0, LAT0 = -73.94, 40.72
R = 6378137.0
SCALE = R * math.cos(math.radians(LAT0))
OX = SCALE * (math.pi + math.radians(LON0))
OY = SCALE * (math.pi - math.asinh(math.tan(math.radians(LAT0))))

def project(lat: float, lon: float) -> tuple[float, float]:
    """Metres east (+x) and south (+y) of the origin."""
    x = SCALE * (math.pi + math.radians(lon)) - OX
    y = SCALE * (math.pi - math.asinh(math.tan(math.radians(lat)))) - OY
    return x, y

# Service groups and approximate rolling stock. Counts and lengths are typical
# consists, not exact assignments.
A_DIVISION = {'1','2','3','4','5','6','6X','7','7X','GS'}
CARS = {'L':8,'J':8,'Z':8,'M':8,'G':5,'FS':2,'H':5,'GS':6,'SI':4,'7':11,'7X':11}
LABELS = {
    'GS':('S','42 St Shuttle'), 'FS':('S','Franklin Av Shuttle'),
    'H':('S','Rockaway Park Shuttle'), 'SI':('SIR','Staten Island Railway'),
    '6X':('6','Pelham Express'), '7X':('7','Flushing Express'), 'FX':('F','Culver Express'),
}
EXPRESS = {'2','3','4','5','6X','7X','A','D','Q','N','FX','B','E'}
ORDER = ['1','2','3','4','5','6','6X','7','7X','A','C','E','B','D','F','FX','M',
         'G','J','Z','L','N','Q','R','W','GS','FS','H','SI']
# A popular boarding point for each service: first match wins, else the middle.
HOMES = ['127','725','R16','A27','D17','A32','635','G14','L08','M18','F15','D26','H06','S31']

def fetch(url: str, path: Path) -> Path:
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        r = requests.get(url, timeout=60); r.raise_for_status()
        path.write_bytes(r.content)
    return path

def read_gtfs(folder: Path | None):
    if folder:
        opener = lambda n: open(folder / n, newline='', encoding='utf-8-sig')
    else:
        z = zipfile.ZipFile(fetch(GTFS_URL, CACHE / 'gtfs_subway.zip'))
        opener = lambda n: io.TextIOWrapper(z.open(n), encoding='utf-8-sig', newline='')
    table = lambda n: list(csv.DictReader(opener(n)))
    return {n: table(n + '.txt') for n in ['routes','stops','trips','stop_times','shapes','transfers','feed_info']}

# ---------------------------------------------------------------- terrain
class Terrain:
    Z = 12
    def __init__(self): self.tiles: dict[tuple[int,int], np.ndarray] = {}
    def tile(self, x: int, y: int) -> np.ndarray:
        if (x, y) not in self.tiles:
            p = fetch(TERRAIN.format(z=self.Z, x=x, y=y), CACHE / 'terrain' / f'{self.Z}_{x}_{y}.png')
            a = np.asarray(Image.open(p).convert('RGB'), dtype=np.float64)
            self.tiles[(x, y)] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        return self.tiles[(x, y)]
    def height(self, lat: float, lon: float) -> float:
        n = 2 ** self.Z
        fx = (lon + 180) / 360 * n
        fy = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
        tx, ty = int(fx), int(fy)
        px, py = (fx - tx) * 256 - .5, (fy - ty) * 256 - .5
        a = self.tile(tx, ty)
        i, j = int(np.clip(math.floor(px), 0, 254)), int(np.clip(math.floor(py), 0, 254))
        u, v = np.clip(px - i, 0, 1), np.clip(py - j, 0, 1)
        h = (a[j, i] * (1-u) * (1-v) + a[j, i+1] * u * (1-v) + a[j+1, i] * (1-u) * v + a[j+1, i+1] * u * v)
        return max(0.0, float(h))  # water and harbour floors read as sea level

# ---------------------------------------------------------------- geometry
def cumulative(pts: np.ndarray) -> np.ndarray:
    return np.concatenate([[0.0], np.cumsum(np.hypot(*np.diff(pts, axis=0).T))])

def dedupe(pts: np.ndarray, min_step=0.5) -> np.ndarray:
    keep = [0]
    for k in range(1, len(pts)):
        if math.dist(pts[k], pts[keep[-1]]) >= min_step: keep.append(k)
    if keep[-1] != len(pts) - 1: keep[-1] = len(pts) - 1
    return pts[keep]

def project_onto(pts: np.ndarray, d: np.ndarray, p: tuple[float,float], start: float, end: float | None = None):
    """Distance along pts of the closest point to p, searching from start."""
    best = (float('inf'), start)
    a, b = pts[:-1], pts[1:]
    seg = b - a
    length2 = np.maximum((seg ** 2).sum(1), 1e-9)
    t = np.clip(((np.array(p) - a) * seg).sum(1) / length2, 0, 1)
    q = a + seg * t[:, None]
    dist = np.hypot(*(q - np.array(p)).T)
    along = d[:-1] + t * np.sqrt(length2)
    ok = along >= start - 1e-6
    if end is not None: ok &= along <= end
    if ok.any():
        k = np.argmin(np.where(ok, dist, np.inf))
        best = (float(dist[k]), float(along[k]))
    return best

def offset(pts: np.ndarray, lateral: float) -> np.ndarray:
    """Shift a polyline sideways. Positive is to the right of travel (x east, y south)."""
    n = len(pts)
    tang = np.zeros_like(pts)
    tang[1:-1] = pts[2:] - pts[:-2]
    tang[0] = pts[1] - pts[0]; tang[-1] = pts[-1] - pts[-2]
    tang /= np.maximum(np.hypot(*tang.T), 1e-9)[:, None]
    right = np.stack([-tang[:, 1], tang[:, 0]], axis=1)
    return pts + right * lateral

def resample(pts: np.ndarray, step: float) -> np.ndarray:
    d = cumulative(pts)
    s = np.linspace(0, d[-1], max(2, int(d[-1] / step) + 1))
    return np.stack([np.interp(s, d, pts[:, 0]), np.interp(s, d, pts[:, 1])], axis=1)

def simplify(pts: np.ndarray, tol=0.35) -> np.ndarray:
    """Douglas-Peucker, iterative."""
    keep = np.zeros(len(pts), bool); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        if j <= i + 1: continue
        a, b = pts[i], pts[j]
        ab = b - a; L = math.hypot(*ab) or 1e-9
        seg = pts[i+1:j] - a
        dist = np.abs(seg[:, 0] * ab[1] - seg[:, 1] * ab[0]) / L
        k = int(np.argmax(dist))
        if dist[k] > tol:
            keep[i + 1 + k] = True
            stack += [(i, i + 1 + k), (i + 1 + k, j)]
    return pts[keep]

# ---------------------------------------------------------------- network
def complexes(stations: dict, transfers: list) -> dict[str, str]:
    parent = {s: s for s in stations}
    def find(s):
        while parent[s] != s:
            parent[s] = parent[parent[s]]; s = parent[s]
        return s
    for t in transfers:
        a, b = t['from_stop_id'], t['to_stop_id']
        if a in parent and b in parent and a != b: parent[find(a)] = find(b)
    groups = defaultdict(list)
    for s in stations: groups[find(s)].append(s)
    return {s: min(members) for members in groups.values() for s in members}

def choose_patterns(counts: Counter):
    """The busiest pattern, then any pattern with at least a fifth of its
    trips that reaches stations the earlier ones do not and ends at another
    terminal. Late-night and rush-hour variants of the same route are left
    out; the coverage pass adds them back only for stations nothing else serves."""
    ranked = counts.most_common()
    top = ranked[0][1]
    chosen, covered, ends = [], set(), set()
    for p, n in ranked:
        if not chosen or (n >= .2 * top and set(p) - covered and frozenset((p[0], p[-1])) not in ends):
            chosen.append(p); covered |= set(p); ends.add(frozenset((p[0], p[-1])))
    return chosen

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--gtfs', type=Path)
    args = ap.parse_args()
    g = read_gtfs(args.gtfs)
    stations = {s['stop_id']: s for s in g['stops'] if s['location_type'] == '1'}
    parent_of = {s['stop_id']: s['parent_station'] or s['stop_id'] for s in g['stops']}
    complex_of = complexes(stations, g['transfers'])
    routes = {r['route_id']: r for r in g['routes']}
    trips = {t['trip_id']: t for t in g['trips']}

    seqs = defaultdict(list)
    for r in g['stop_times']:
        seqs[r['trip_id']].append((int(r['stop_sequence']), parent_of[r['stop_id']]))
    weekday = defaultdict(Counter); every = defaultdict(Counter)
    shape_votes = defaultdict(Counter)
    for tid, s in seqs.items():
        t = trips[tid]
        p = tuple(x for _, x in sorted(s))
        if t['direction_id'] == '1': p = p[::-1]
        every[t['route_id']][p] += 1
        if 'Weekday' in t['service_id']: weekday[t['route_id']][p] += 1
        shape_votes[(t['route_id'], p)][(t['shape_id'], t['direction_id'])] += 1

    shapes = defaultdict(list)
    for r in g['shapes']:
        shapes[r['shape_id']].append((int(r['shape_pt_sequence']), float(r['shape_pt_lat']), float(r['shape_pt_lon'])))
    shapes = {k: [(la, lo) for _, la, lo in sorted(v)] for k, v in shapes.items()}

    terrain = Terrain()
    station_xy = {sid: project(float(s['stop_lat']), float(s['stop_lon'])) for sid, s in stations.items()}
    ground = {sid: round(terrain.height(float(s['stop_lat']), float(s['stop_lon'])), 2) for sid, s in stations.items()}

    rail, courses, served = {}, {}, set()
    report = []
    for route in [r for r in ORDER if r in routes] + sorted(set(routes) - set(ORDER)):
        patterns = choose_patterns(weekday[route] or every[route])
        for n, pat in enumerate(patterns):
            key = route if n == 0 else f'{route}_{n+1}'
            line = build_line(key, route, pat, routes[route], stations, station_xy, ground, complex_of,
                              shapes, shape_votes[(route, pat)], terrain)
            if line is None: continue
            rail[key], courses[key] = line
            served |= set(pat)
            report.append(f'{key:5} {len(pat):3} stops  {stations[pat[0]]["stop_name"]} - {stations[pat[-1]]["stop_name"]}  {rail[key]["stops"][-1]["d"]/1000:.1f} km')

    # A station with no kept pattern still needs a way to board it.
    missing = set(stations) - served
    for route in ORDER:
        if not missing or route not in routes: continue
        for pat, _ in every[route].most_common():
            if set(pat) & missing:
                key = f'{route}_{sum(1 for k in rail if k.split("_")[0] == route) + 1}'
                line = build_line(key, route, pat, routes[route], stations, station_xy, ground, complex_of,
                                  shapes, shape_votes[(route, pat)], terrain)
                if line is None: continue
                rail[key], courses[key] = line
                report.append(f'{key:5} {len(pat):3} stops  (coverage) {stations[pat[0]]["stop_name"]} - {stations[pat[-1]]["stop_name"]}')
                missing -= set(pat)
    feed = g['feed_info'][0] if g['feed_info'] else {}
    out = ROOT / 'public' / 'data'
    meta = {'source': GTFS_URL, 'feedVersion': feed.get('feed_version', ''), 'origin': [LON0, LAT0]}
    (out / 'rail.json').write_text(json.dumps({'meta': meta, 'lines': rail}, separators=(',', ':')) + '\n')
    (out / 'courses.json').write_text(json.dumps(courses, separators=(',', ':')) + '\n')
    print('\n'.join(report))
    print(f'{len(rail)} lines, {len(stations) - len(missing)}/{len(stations)} stations served')
    if missing: print('Unserved:', sorted(stations[m]['stop_name'] + ' ' + m for m in missing))

def build_line(key, route, pat, r, stations, station_xy, ground, complex_of, shapes, votes, terrain):
    short, long_name = LABELS.get(route, (r['route_short_name'], r['route_long_name']))
    pts = None
    for (shape_id, direction), _ in votes.most_common():
        if shape_id in shapes:
            ll = shapes[shape_id] if direction == '0' else shapes[shape_id][::-1]
            pts = np.array([project(la, lo) for la, lo in ll])
            break
    stop_xy = np.array([station_xy[s] for s in pat])
    if pts is None or len(pts) < 2: pts = stop_xy
    pts = dedupe(pts)
    # Clip the shape to the first and last station and check every stop lies on it.
    d = cumulative(pts)
    positions, cursor, worst = [], 0.0, 0.0
    for s in pat:
        miss, along = project_onto(pts, d, station_xy[s], cursor)
        worst = max(worst, miss)
        positions.append(along); cursor = along + 1
    if worst > 150:
        # The shape belongs to a different pattern. Fall back to station-to-station chords.
        pts = dedupe(stop_xy); d = cumulative(pts)
        positions = list(d) if len(pts) == len(pat) else [project_onto(pts, d, station_xy[s], 0)[1] for s in pat]
    a, b = positions[0], positions[-1]
    keep = (d > a) & (d < b)
    start = np.array([np.interp(a, d, pts[:, 0]), np.interp(a, d, pts[:, 1])])
    end = np.array([np.interp(b, d, pts[:, 0]), np.interp(b, d, pts[:, 1])])
    centre = dedupe(np.vstack([start, pts[keep], end]))
    centre = simplify(resample(centre, 4.0), .25)
    cd = cumulative(centre)
    stop_d, cursor = [], 0.0
    for s in pat:
        _, along = project_onto(centre, cd, station_xy[s], cursor)
        stop_d.append(along); cursor = along + 1
    stop_d[0], stop_d[-1] = 0.0, float(cd[-1])
    division = 'A' if route in A_DIVISION else 'S' if route == 'SI' else 'B'
    stops = []
    for s, sd in zip(pat, stop_d):
        x, y = station_xy[s]
        stops.append({'name': stations[s]['stop_name'], 'en': stations[s]['stop_name'], 'code': s,
                      'id': complex_of[s], 'd': round(sd, 1), 'x': round(x, 2), 'y': round(y, 2)})
    home = next((i for h in HOMES for i, s in enumerate(pat) if s == h), len(pat) // 2)
    color = '#' + (r['route_color'] or '808183').upper()
    ink = '#' + (r['route_text_color'] or 'FFFFFF').upper()
    line = {
        'route': route, 'short': short, 'name': long_name, 'color': color, 'ink': ink,
        'express': route in EXPRESS, 'division': division, 'cars': CARS.get(route, 10 if division != 'S' else 4),
        'home': home, 'stops': stops,
        'path': [[round(float(x), 2), round(float(y), 2), round(float(dd), 2)] for (x, y), dd in zip(centre, cd)],
    }
    platform = 156.0 if division == 'A' else 183.0
    tracks = []
    for direction in (1, -1):
        c = centre if direction > 0 else centre[::-1]
        track = offset(c, 1.93)  # right-hand running, 3.86 m between track centres
        td = cumulative(track)
        order = list(range(len(pat))) if direction > 0 else list(range(len(pat) - 1, -1, -1))
        tstops, cursor = [], 0.0
        for i in order:
            _, along = project_onto(track, td, station_xy[pat[i]], cursor)
            tstops.append(along); cursor = along + 1
        tstops[0], tstops[-1] = 0.0, float(td[-1])
        # Rail heights: an estimated 9 m below ground at stations. Grades are
        # limited to 3.5 % between stations by relaxing the profile.
        alt = [ground[pat[i]] - 9.0 for i in order]
        for _ in range(50):
            for k in range(1, len(alt)):
                span = max(1.0, tstops[k] - tstops[k-1]) - 106
                lim = .025 * max(span, 20)
                if alt[k] - alt[k-1] > lim: alt[k] = alt[k-1] + lim
                if alt[k-1] - alt[k] > lim: alt[k-1] = alt[k] + lim
        stops_out = [{'side': -1, 'src': 0, 'span': platform + 6, 'width': 8.0, 'layout': 'side',
                      'd': round(td_, 2), 'i': i, 'ground': ground[pat[i]], 'elevationSource': 'model',
                      'railEstimate': round(a_, 2), 'railZ': round(a_, 2)}
                     for i, td_, a_ in zip(order, tstops, alt)]
        tracks.append({
            'path': [[round(float(x), 2), round(float(y), 2), round(float(dd), 2)] for (x, y), dd in zip(track, td)],
            'stops': stops_out,
            'zones': [[0.0, 1, 72]],
            'water': [],
            'profile': [[s['d'], s['railZ'], 53.0] for s in stops_out],
        })
    return line, tracks

if __name__ == '__main__':
    main()
