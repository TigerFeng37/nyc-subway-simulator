"""Generate curved metal panels for the Unisphere from public-domain land data.

Regeneration only. Use Python 3.11 with Shapely >= 2.1. Pass the Natural
Earth land GeoJSON as the first argument to work offline.
"""
import json
from pathlib import Path
import sys
from urllib.request import urlopen
import shapely as sh

ROOT=Path(__file__).resolve().parents[2]
SOURCE='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson'


def build(source):
    land=sh.union_all(sh.get_parts(sh.from_geojson(source)))
    land=sh.set_precision(land.simplify(.69),.1)
    pieces=[g for g in sh.get_parts(land) if g.area>1.6]
    land=sh.union_all(pieces)
    vertices={}
    faces=[]
    # Split the sheet before triangulation so each chord stays within
    # about 5 cm of the sphere. Discard the repeated pole and date line.
    def point(x,y):
        i,j=round(x*10),round(y*10)
        at=(0 if abs(j)==900 else (i+1800)%3600-1800,j)
        return vertices.setdefault(at,len(vertices))
    for lat in range(-90,90,6):
        for lon in range(-180,180,6):
            clipped=land.intersection(sh.box(lon,lat,lon+6,lat+6))
            if clipped.is_empty or not clipped.area:continue
            for triangle in sh.get_parts(sh.constrained_delaunay_triangles(clipped)):
                face=[point(x,y) for x,y in list(triangle.exterior.coords)[:3]]
                if len(set(face))==3:faces.extend(face)
    return {'xy':[v for pair in vertices for v in pair],'idx':faces}


if __name__=='__main__':
    raw=Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else urlopen(SOURCE,timeout=45).read()
    data=build(raw)
    (ROOT/'src/data/nyc-unisphere.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
    print(len(data['xy'])//2,'vertices,',len(data['idx'])//3,'triangles')
