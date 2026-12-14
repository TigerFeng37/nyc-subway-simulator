"""Turn the NYC OTI 3-D building survey into compact vertical mass zones.

Run districts.py to build the game data. The 2014 survey can be stale.
Only use it when the current footprint, height and vintage agree.
https://data.cityofnewyork.us/d/tnru-abg2 (NY Long Island ftUS, EPSG 2263).
"""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from urllib.request import urlretrieve
import gzip
import re
import zipfile

import numpy as np
import pyproj
import shapely as sh

from hydrography import project

MODEL = 'https://maps.nyc.gov/download/3dmodel/DA_WISE_GML.zip'
FT = 1200/3937


def members(stream):
    # Both CityGML 1 and 2 occur in the archive, in separate districts.
    tail, end = b'', None
    while data := stream.read(1 << 22):
        if not end:
            end = b'</core:cityObjectMember>' if b'<core:cityObjectMember>' in data else b'</cityObjectMember>'
        *complete, tail = (tail+data).split(end)
        yield from complete


def extract(args):
    source, name, dest = args
    if dest.exists():
        return
    tmp = dest.with_suffix('.part')
    with zipfile.ZipFile(source) as archive, archive.open(name) as src, gzip.open(tmp, 'wb', compresslevel=1) as out:
        for member in members(src):
            floor = member.partition(b'<bldg:GroundSurface')[2].partition(b'<gml:posList>')[2]
            first = floor[:115].split()
            if len(first) < 3:
                continue
            roofs = re.findall(rb'<bldg:RoofSurface [^>]+>(.*?)</bldg:RoofSurface>', member, flags=re.S)
            rings = [s for roof in roofs for s in re.findall(rb'<gml:posList>([^<]+)</gml:posList>', roof)]
            if not rings or max(float(x[:100].split()[2]) for x in rings)-float(first[2]) < 53:
                continue
            parcel = re.search(rb'<gen:value>([0-9]+)</gen:value>', member)
            out.write((parcel[1] if parcel else b'0') + b' ' + first[2] + b'|' +
                      b'|'.join(b' '.join(s.split()) for s in rings) + b'\n')
    tmp.rename(dest)


def roof_records(folder):
    archive = folder/'nyc-3d.zip'
    dest = folder/'gml'
    dest.mkdir(exist_ok=True)
    if not archive.exists():
        urlretrieve(MODEL, archive.with_suffix('.part'))
        archive.with_suffix('.part').rename(archive)
    with zipfile.ZipFile(archive) as source:
        names = [f for f in source.namelist() if f.endswith('.gml') and not f.startswith('__')]
    jobs = [(archive, name, dest/(Path(name).stem.split('_')[0]+'.txt.gz')) for name in names]
    with ProcessPoolExecutor(3) as pool:
        list(pool.map(extract, jobs))
    crs = pyproj.Transformer.from_crs(2263, 4326, always_xy=True)
    for _, _, file in jobs:
        with gzip.open(file, 'rt') as records:
            for row in records:
                header, *coords = row.split('|')
                floor = float(header.split()[1])
                parts = [np.fromstring(c, sep=' ').reshape(-1, 3) for c in coords]
                pts = np.vstack(parts)
                height = (np.max(pts[:, 2])-floor)*FT
                if not 33 < height < 580:
                    continue
                footprint = project(np.array(crs.transform(*pts[:, :2].T)).T)
                yield footprint, parts, floor, height


def tiers(points, parts, floor, height, centre):
    """Union coplanar roof patches. At a setback the lower storeys also
    carry the area of every floor above them. Ignore service shafts."""
    step = 4.5 if height > 100 else 6
    above = {}
    offset = 0
    for ring in parts:
        corners = points[offset:offset+len(ring)]
        offset += len(ring)
        h = (np.mean(ring[:, 2])-floor)*FT
        poly = sh.Polygon(corners).buffer(0)
        if h > 2 and poly.area > 8:
            above.setdefault(round(h/step), []).append((h, poly))
    roof, layers = sh.Polygon(), []
    for level in sorted(above, reverse=True):
        h = max(v for v, _ in above[level])
        merged = sh.union_all([roof]+[p for _, p in above[level]], grid_size=.2)
        if merged.area > 28 and (not layers or merged.area > roof.area*1.16):
            layers.append([h, merged])
        roof = merged
    if not layers:
        return []
    if len(layers) > 5:
        layers = layers[:2]+[layers[len(layers)//2]]+layers[-2:]
    result = []
    low = 0
    for h, geom in reversed(layers):
        top = round(h*10)
        for poly in sh.get_parts(geom):
            if poly.area < 32 or poly.geom_type != 'Polygon':
                continue
            tolerance = max(1.15, np.sqrt(poly.area)*.046)
            simple = poly.simplify(tolerance)
            if len(simple.exterior.coords) > 13:
                simple = simple.convex_hull.simplify(tolerance*1.35)
            ring = np.rint((np.asarray(sh.orient_polygons(simple).exterior.coords)[:-1]-centre)*10).astype(int)
            if 3 <= len(ring) <= 24 and np.max(np.abs(ring)) < 3000 and top > low:
                result.append([low, top, len(ring), *ring.ravel()])
        low = top
    return result


def roof_programs(blocks, folder):
    # Match by centre and bounds. A roof only gets one claim and we never
    # reintroduce a structure that the newer footprint survey removed.
    keep = np.nonzero((blocks[:, 5] >= 350) & (blocks[:, 7] <= 2014))[0]
    centres = blocks[keep, :2]/4
    tree = sh.STRtree(sh.points(centres))
    choices = {}
    for xy, parts, floor, height in roof_records(folder):
        lo, hi = np.min(xy, axis=0), np.max(xy, axis=0)
        centre = (lo+hi)*.5
        j = tree.nearest(sh.Point(centre))
        i = int(keep[j])
        width, length, angle, h = blocks[i, 2:6]*[.1, .1, .001, .1]
        error = np.linalg.norm(centres[j]-centre)
        if error > min(16, max(3, .16*max(width, length))) or abs(h-height) > max(8, h*.18):
            continue
        expected = np.abs(np.array([[np.cos(angle), np.sin(angle)], [np.sin(angle), np.cos(angle)]])) @ [width, length]
        if np.max(np.abs((hi-lo)-expected)/np.maximum(10, expected)) > .48:
            continue
        score = error + abs(h-height)
        if i in choices and choices[i][0] <= score:
            continue
        zones = tiers(xy, parts, floor, h, centres[j])
        if not zones or not any(z[0] == 0 for z in zones) or zones[-1][1] < h*7.5:
            continue
        if len(zones) == 1 and zones[0][2] == 4:
            continue
        choices[i] = score, zones
    return {i: z for i, (_, z) in sorted(choices.items())}
