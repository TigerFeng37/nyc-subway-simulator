"""Robust station street estimates, in metres above NAVD88.

Regenerate with the same inputs as footprints.py. Ground heights are the
median of up to 11 nearby building records. Skip stations over water, in
cuttings or on long viaducts where the adjacent block may be on a hill
by adjusting these in the runtime's site-level reference.
"""
import csv
import gzip
import json
from pathlib import Path

import numpy as np
import shapely as sh

from hydrography import project
from footprints import download

ROOT=Path(__file__).resolve().parents[2]
DATA=ROOT/'src/data'


def building_points():
    for path in download():
        with gzip.open(path,'rt') as file:
            rows=[row for row in list(csv.reader(file))[1:] if row[4] and row[5]=='2100']
        floor=np.array([float(row[4]) for row in rows])*.3048
        shapes=sh.from_wkt([row[1] for row in rows],on_invalid='ignore')
        centers=sh.centroid(shapes)
        pts=project(sh.get_coordinates(centers[~sh.is_empty(centers)&~sh.is_missing(centers)]))
        floor=floor[~sh.is_empty(centers)&~sh.is_missing(centers)]
        valid=(floor>-3)&(floor<131)
        yield np.column_stack((pts[valid],floor[valid]))


def measure():
    path=ROOT/'artifacts/station-work/buildings/grade.npy'
    if not path.exists():
        values=np.vstack(list(building_points()))
        np.save(path,values)
    values=np.load(path)
    tree=sh.STRtree(sh.points(values[:,:2]))
    stops=json.loads((DATA/'nyc-atlas.json').read_text())['stops']
    heights={}
    for id,st in stops.items():
        pt=project(np.array([[st['lon'],st['lat']]]))[0]
        candidates=values[tree.query(sh.Point(pt),predicate='dwithin',distance=1200)]
        dist=np.linalg.norm(candidates[:,:2]-pt,axis=1)
        nearest=dist.argsort()[:11]
        level=np.median(candidates[nearest,2])
        if not np.isfinite(level):
            raise ValueError(id)
        heights[id]=round(float(level),1)
        if min(dist)>150:print('Remote',id,st['name'],round(min(dist)))
    (DATA/'nyc-ground.json').write_text(json.dumps(heights,sort_keys=True,separators=(',',':'))+'\n')
    print(len(heights),'heights',min(heights.values()),max(heights.values()))


if __name__=='__main__':
    measure()
