"""Offline Sunnyside Yard track plan in decimetres, east/south of Union Square.

Uses the local New York extract and projection from platforms.py.
© OpenStreetMap contributors, ODbL 1.0. No train movement or occupancy
information is derived from the map. Parked consists are scenic choices.
"""
import json
import heapq
import math
from collections import defaultdict
from pathlib import Path
import numpy as np
import osmium as osm
import shapely as sh
from hydrography import project

ROOT = Path(__file__).resolve().parents[2]
BOX = sh.box(3820, -1890, 5900, -880)
# A few separated, nearly straight storage tracks in the two main fans.
STORED = {127845109, 127845112, 127845114, 127845122, 127845126, 127845127,
          218821067, 218821069, 1537584428, 220191446}
PBF = ROOT / 'artifacts/station-work/osm/NewYork.osm.pbf'


def tracks():
    source = osm.FileProcessor(PBF).with_locations().with_filter(
        osm.filter.TagFilter(('railway', 'rail')))
    for way in source:
        if not way.is_way(): continue
        tags = way.tags
        if tags.get('tunnel') == 'yes' or tags.get('location') == 'underground': continue
        ll = [(p.lon, p.lat) for p in way.nodes]
        if not any(-73.955 < x < -73.91 and 40.737 < y < 40.766 for x, y in ll): continue
        line = sh.LineString(project(np.asarray(ll)))
        for part in sh.get_parts(line.intersection(BOX)):
            if part.length < 2.5: continue
            yard = tags.get('service') == 'yard'
            wire = tags.get('electrified') == 'contact_line' or yard or tags.get('name') == 'Northeast Corridor'
            yield (way.id, part, int(yard) + 2 * int(wire) + 4 * int(way.id in STORED))


def through_track(lines):
    # Join the clipped main tracks into a continuous west/east scenic path.
    graph = defaultdict(list)
    for i, (kind, *coords) in enumerate(lines):
        if kind & 1: continue
        a, b = tuple(coords[:2]), tuple(coords[-2:])
        length = sum(math.dist(coords[k-2:k], coords[k:k+2]) for k in range(2, len(coords), 2))
        graph[a].append((length, b, i))
    start = min((p for p in graph if p[0] == 38200), key=lambda p: abs(p[1]+9358))
    queue, visited = [(0, start, [])], set()
    while queue:
        length, at, path = heapq.heappop(queue)
        if at in visited: continue
        visited.add(at)
        if at[0] == 59000: return path
        for step, end, i in graph[at]:
            heapq.heappush(queue, (length+step, end, path+[i]))
    raise ValueError('No through track in the yard window')


def write():
    lines, edges = [], []
    records = sorted(tracks(), key=lambda row: row[0])
    for _, part, kind in records:
        v = np.rint(np.array(part.simplify(.175).coords) * 10).astype(int)
        if v[0, 0] > v[-1, 0]: v = v[::-1]
        lines.append([kind, *v.flatten().tolist()])
    union = sh.MultiLineString([part for _, part, _ in records])
    for x in range(3820, 5901, 20):
        cross = sh.LineString([(x, -1890), (x, -880)])
        hits = sh.get_coordinates(cross.intersection(union))
        bottom = hits[:, 1].min()
        top = hits[:, 1].max()
        edges += [round(bottom - 8), round(top + 8)]
    result = {'edges': edges, 'tracks': lines, 'through': through_track(lines)}
    output = ROOT / 'src/data/nyc-sunnyside.json'
    output.write_text(json.dumps(result, separators=(',', ':')) + '\n')
    print(len(lines), 'alignments,', output.stat().st_size, 'bytes')


if __name__ == '__main__':
    write()
