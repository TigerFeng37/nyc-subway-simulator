"""Estimate street and exposed running-rail heights at outdoor NYCT and SIR stops.

Offline regeneration only. See docs/nyc-stations/Station-Elevations.md for
inputs, exceptions and datum conventions. No point clouds ship with the sim.
"""
import argparse
import collections
import json
import math
import threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import laspy
import numpy as np
import requests
import shapely as sh
from pyogrio.raw import read
from pyproj import Transformer
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'src/data'
WORK = ROOT / 'artifacts/station-work'
SOURCE = 'https://s3-us-west-2.amazonaws.com/usgs-lidar-public/NY_NewYorkCity/'
STOPS = json.loads((DATA / 'nyc-atlas.json').read_text())['stops']
PATHS = json.loads((DATA / 'nyc-paths.json').read_text())
WEB = Transformer.from_crs(4326, 3857, always_xy=True)
STATE = Transformer.from_crs(4326, 2263, always_xy=True)
FOOT = 1200 / 3937  # US survey feet in the DOS layer
TIE_DROP = .17  # tie to running rail in scene/way.ts
PORTAL = 580  # exposed track north of Pelham Pkwy
WORKER = threading.local()


def get(cache, key):
    path = cache / Path(key).name
    if not path.exists():
        if not hasattr(WORKER, 'session'):
            WORKER.session = requests.Session()
            retry = Retry(total=4, backoff_factor=1, status_forcelist=[429, 500, 502, 503, 504])
            WORKER.session.mount('https://', HTTPAdapter(max_retries=retry))
        response = WORKER.session.get(SOURCE + key, timeout=45)
        response.raise_for_status()
        tmp = path.with_suffix('.part')
        tmp.write_bytes(response.content)
        tmp.replace(path)
    return path


def station(code, shift=0):
    """Return the projected center, basis and footprint for a platform."""
    stop = STOPS[code]
    route = next(p for p in PATHS.values() if code in dict(p['marks']))
    if code == 'D43':
        route = PATHS['D']  # all Stillwell islands, looking south
    if code in ('M11', 'M12', 'M13', 'M14', 'M16'):
        route = PATHS['J']
    line = np.asarray(route['path'])
    d = dict(route['marks'])[code] + shift
    a, b = np.array([np.interp([d-59, d+59], line[:, 2], v) for v in line.T[:2]]).T
    east, south = (b-a) / np.linalg.norm(b-a)
    # x/y in the EPT are Web Mercator. Z is already in metres.
    basis = np.array([[east, -south], [-south, -east]])
    scale = math.cos(math.radians(stop['lat']))
    matrix = basis * scale
    point = np.array(WEB.transform(stop['lon'], stop['lat']))
    if shift:
        start, end = np.array([np.interp([d-shift, d], line[:, 2], v) for v in line.T[:2]]).T
        point += (end-start) * np.array([1, -1]) / scale
    corners = np.array([[-142, -45], [142, -45], [142, 45], [-142, 45]])
    return point, matrix, sh.Polygon(corners @ np.linalg.inv(matrix) + point), basis


def profiles(cache, sites):
    """Read all octree levels, including coarse samples stored by the parents."""
    cache.mkdir(exist_ok=True, parents=True)
    meta = json.loads(get(cache, 'ept.json').read_bytes())
    assert meta['srs']['horizontal'] == '3857'
    x0, y0, z0, x1, _, _ = meta['bounds']
    codes = list(sites)
    footprints = sh.STRtree([sites[key][2] for key in codes])
    tiles = collections.defaultdict(list)
    pending = ['0-0-0-0']
    while pending:
        current = pending.pop()
        for key, n in json.loads(get(cache, f'ept-hierarchy/{current}.json').read_bytes()).items():
            depth, i, j, k = map(int, key.split('-'))
            width = (x1-x0) / 2**depth
            x, y, z = x0+i*width, y0+j*width, z0+k*width
            if z > 140 or z+width < -10:
                continue
            ids = footprints.query(sh.box(x, y, x+width, y+width), predicate='intersects')
            if n < 0:
                if len(ids):
                    pending.append(key)
            else:
                for idx in ids:
                    tiles[key].append(codes[idx])

    def load(key):
        path = get(cache, f'ept-data/{key}.laz')
        las = laspy.read(path, laz_backend=laspy.LazBackend.Lazrs)
        xyz, classes = las.xyz, np.asarray(las.classification)
        results = {}
        for code in tiles[key]:
            center, matrix, _, _ = sites[code]
            # Drop distant samples before rotating the sparse upper octree levels.
            mask = (abs(xyz[:, 0]-center[0]) < 201) & (abs(xyz[:, 1]-center[1]) < 201)
            sub = xyz[mask]
            xy = (sub[:, :2]-center) @ matrix
            keep = (abs(xy[:, 0]) < 142) & (abs(xy[:, 1]) < 45)
            clipped = np.column_stack([xy[keep], sub[keep, 2], classes[mask][keep]])
            results[code] = np.round(clipped, 2).astype('float32')
        return results

    points = collections.defaultdict(list)
    with ThreadPoolExecutor(5) as workers:
        for i, rows in enumerate(workers.map(load, tiles)):
            for code, arr in rows.items():
                points[code].append(arr)
            if i % 250 == 0:
                print(f'{i}/{len(tiles)} tiles read', flush=True)
    for code in codes:
        yield code, np.concatenate(points.pop(code)).T


def track_mask(tracks, code, basis, u, x):
    """Intersect the MTA plan geometry with cross sections every 20 m."""
    stop = STOPS[code]
    center = np.array(STATE.transform(stop['lon'], stop['lat']))
    positions = np.arange(-60, 61, 20)
    mask = np.zeros(len(u), dtype=bool)
    for idx in tracks.query(sh.Point(center), predicate='dwithin', distance=48/FOOT):
        coords = (sh.get_coordinates(tracks.geometries[idx])-center) @ basis * FOOT
        line = sh.LineString(coords)
        offsets = []
        for d in positions:
            p = line.intersection(sh.LineString([(d, -55), (d, 55)]))
            offsets.append(p.y if p.geom_type == 'Point' and not p.is_empty else np.nan)
        offsets = np.round(offsets, 1)
        valid = np.isfinite(offsets)
        # Reject intersecting lines, junctions, and adjacent yard tracks.
        if not valid[3] or valid.sum() < 4 or abs(offsets[3]) > 13 or np.ptp(offsets[valid]) > 17:
            continue
        mask |= abs(x-np.interp(u, positions[valid], offsets[valid])) < 1.11
    if stop['division'] == 'SIR':
        # SIR is absent from DOS. Use a pair of strips about the GTFS center.
        return abs(abs(x)-2) < 1.11
    if not mask.any():
        raise ValueError(f'No track centerline at {code}')
    return mask


# Signed metres along and across the station, along the selected GTFS trip.
# At steep streets, cuts or crossing lines, select the actual access street.
STREET = {
    '104': (-65, 65, -12, 12), '109': (-113, -82, -15, 15),
    '220': (-65, 65, -12, 12), '402': (-56, -35, -28, 28),
    '502': (-125, -106, -19, 19), '503': (-102, -86, -34, 34),
    '505': (-60, -32, -12, 12), '712': (10, 35, 7, 33),
    'F23': (58, 84, -29, 29), 'L24': (-50, -25, -28, 28),
    'L25': (99, 114, -26, 12), 'L27': (-39, -23, -18, 9),
    'L28': (-65, 65, -12, 12),
    'N02': (-65, 65, -36, -18), 'N03': (-65, 65, 18, 36),
    'R01': (-26, 12, -15, 15), 'S09': (-65, 65, -12, 12),
    'S11': (-65, 65, -12, 12), 'S14': (-119, -103, -10, 10),
    'S18': (62, 78, -12, 12), 'S19': (-96, -80, -30, 30),
    'S20': (-94, -78, -12, 12), 'S24': (-91, -75, -12, 12),
    'S26': (64, 80, -13, 13), 'S28': (-60, 60, -36, -17),
    'S30': (-65, 65, -12, 12),
}
# Prefer an exposed end where a train, station roof, or street hides the
# middle of the track. Use shorter windows on appreciably sloping beds.
BED = {
    '257': (47, 94), '401': (68, 93), '502': (-14, 14),
    'A65': (-124, -96), 'D27': (-62, -16), 'D28': (-33, 5),
    'D43': (-100, -76), 'H01': (-14, 14), 'J20': (-112, -80),
    'J24': (-12, 12), 'J27': (-15, 15), 'L26': (-15, 15),
    'M01': (-28, 0), 'N10': (-59, -21), 'S03': (-12, 12),
    'S14': (-14, 14), 'S15': (-15, 15),
    'S19': (-15, 15), 'S24': (-15, 15), 'S26': (-15, 15),
}
# Secondary modes verified by the adjacent exposed platform and approaches.
SECONDARY = {'601': 1, 'H11': 1, 'L22': 2}


def peak(heights, mode):
    """Median of a 35 cm band at the densest exposed track-bed elevation."""
    bins = np.rint(heights*20).astype(int)+400
    counts = np.bincount(bins[bins >= 0])
    density = np.convolve(counts, np.ones(7, dtype=int), 'same')
    for _ in range(mode+1):
        index = np.argmax(density)
        if density[index] < 50:
            raise ValueError('Too few returns to resolve a rail height')
        density[index-14:index+15] = 0
    return float(np.median(heights[abs(heights-(index-400)/20) < .175]))


def sample(tracks, code, site, points):
    u, x, z, classes = points
    if code == 'S31':
        # Ferry Terminal Drive crosses the platforms on a deck. The rail
        # throat is visible between decks, just beyond the south end.
        deck = peak(z[(abs(u) < 15) & (abs(x) < 8)], 0)
        throat = peak(z[(u > 132) & (abs(x) < 15)], 0)
        return [round(deck, 1), round(throat+TIE_DROP-deck, 1), 'approach']
    road = (abs(u) < 65) & (abs(x) > 15) & (abs(x) < 36)
    if code in STREET:
        a, b, l, r = STREET[code]
        road = (u > a) & (u < b) & (x > l) & (x < r)
    street = z[road & (classes == 2)]
    if len(street) < 50:
        raise ValueError(f'Too few ground returns at {code}')
    ground = float(np.median(street))
    street = round(ground, 1)
    if code == 'F22':
        return [street, None, 'published']  # 87.5 ft to base, converted in nyc-atlas.ts
    if code == '504':
        return [street, None, 'interpolated']  # resolved after measuring Morris Park
    lane = track_mask(tracks, code, site[3], u, x)
    if code in ('L29', 'S04'):
        # Interpolate a covered center from its two exposed approaches.
        lane &= abs(x) < 10
        d, rank = (80, 1) if code == 'L29' else (100, 0)
        bed = (peak(z[lane & (abs(u+d) < 14)], 0) + peak(z[lane & (abs(u-d) < 14)], rank))/2
        return [street, round(bed+TIE_DROP-ground, 1), 'interpolated']
    a, b = BED.get(code, (-65, 65))
    bed = peak(z[lane & (u > a) & (u < b)], SECONDARY.get(code, 0))
    if code == 'D42':
        # W 8 St has enough lower-track returns through the center to
        # resolve a second bed. Exclude the lower platform above it.
        lower = lane & (abs(u) < 65) & (z > bed-8) & (z < bed-4.6)
        separation = round(bed - peak(z[lower], 0), 1)
        return [street, round(bed+TIE_DROP-ground, 1), 'lidar', separation]
    if code == '718':
        # The top deck hides the lower road in the center. Through gaps
        # at either platform end, collect the lower band independently.
        # Exclude sloping approaches beyond the 184 m station.
        lower = lane & (z > bed-8) & (z < bed-3.6)
        ends = [z[lower & (s*u > 65) & (s*u < 92)] for s in (-1, 1)]
        if min(map(len, ends)) < 12:
            raise ValueError('Sparse lower-deck returns at Queensboro Plaza')
        medians = [float(np.median(end)) for end in ends]
        if abs(medians[0]-medians[1]) > .35:
            raise ValueError('Lower-deck samples disagree at Queensboro Plaza')
        separation = round(bed - sum(medians)/2, 1)
        return [street, round(bed+TIE_DROP-ground, 1), 'lidar', separation]
    return [street, round(bed+TIE_DROP-ground, 1)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, default=WORK / 'rail-lidar')
    parser.add_argument('--gdb', type=Path, default=WORK / 'Subways_Track_LRS.gdb')
    parser.add_argument('--output', type=Path, default=DATA / 'nyc-outdoor-elevations.json')
    args = parser.parse_args()
    metadata, _, wkb, _ = read(args.gdb, layer='DOS_Track_Network', columns=[])
    assert metadata['crs'] == 'EPSG:2263'
    tracks = sh.STRtree(sh.from_wkb(wkb))
    sites = {i: station(i) for i, s in STOPS.items() if s['structure'] != 'Subway' and i != 'R09'}
    # The Dyre line runs beneath the parkway. Sample the first open
    # section north of the tunnel and use Morris Park at its south end.
    sites['portal'] = station('504', -PORTAL)
    data = {}
    for key, points in profiles(args.cache, sites):
        if key == 'portal':
            u, x, z, _ = points
            north = peak(z[(abs(u) < 15) & (abs(x) < 8)], 0) + TIE_DROP
        else:
            data[key] = sample(tracks, key, sites[key], points)
    marks = dict(PATHS['5']['marks'])
    distance = marks['505'] - marks['504']
    south = sum(data['505'][:2])
    level = np.interp(0, [-PORTAL, distance], [north, south])
    data['504'][1] = round(float(level)-data['504'][0], 1)
    rows = [f'  "{key}": {json.dumps(data[key])}' for key in sorted(data)]
    args.output.write_text('{\n' + ',\n'.join(rows) + '\n}\n')


if __name__ == '__main__':
    main()
