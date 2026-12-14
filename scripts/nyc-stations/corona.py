"""Track plan of Corona Yard and the Port Washington Branch in local metres.

Offline only. Run with the New York extract used for platforms.py.
© OpenStreetMap contributors, ODbL 1.0. The parked sets are illustrative.
"""
from pathlib import Path
import json
import numpy as np
import osmium as osm
import shapely as sh
from hydrography import project

ROOT=Path(__file__).resolve().parents[2]
PBF=ROOT/'artifacts/station-work/osm/NewYork.osm.pbf'
BOX=sh.box(11593,-2168,12675,-1530)


def ways():
    source=osm.FileProcessor(PBF).with_locations().with_filter(
        osm.filter.TagFilter(('railway','rail'),('railway','subway')))
    for way in source:
        if not way.is_way():continue
        p=way.nodes[0]
        if not -73.886 < p.lon < -73.801 or not 40.729 < p.lat < 40.783:continue
        coords=project(np.asarray([[n.lon,n.lat] for n in way.nodes]))
        yield way.id,dict(way.tags),coords


def build(found):
    axes=[]
    for key,t,coords in found:
        kind=t.get('railway')
        if kind=='subway' and t.get('service')=='yard':cls=0
        elif kind=='rail':cls=1 if t.get('name')=='Port Washington Branch' else 2
        else:continue
        for part in sh.get_parts(sh.LineString(coords).intersection(BOX)):
            if part.length<2:continue
            q=sh.get_coordinates(part.simplify(.115))
            if q[0,0]>q[-1,0]:q=q[::-1]
            axes.append((key,cls,sh.LineString(q)))
    data=[]
    stored=[]
    for i,(key,cls,axis) in enumerate(sorted(axes,key=lambda a:a[0])):
        p=np.rint(sh.get_coordinates(axis)*10).astype(int).ravel().tolist()
        data.append([cls,*p])
        end=axis.interpolate(axis.length)
        if cls or not (12206<end.x<12273 and -2058<end.y<-1955):continue
        n=11
        pitch=51.3333*.3048
        if axis.length<pitch*n+17:continue
        # Avoid the ladder at the west end. Keep the complete body of
        # each car inside its straight berth, including the end couplers.
        for shift in range(6,38,2):
            s=axis.length-shift
            if s-pitch*n<10:break
            pts=sh.line_interpolate_point(axis,s-pitch*np.arange(n+1))
            if pts[-1].x<12001:continue
            center=sh.LineString(sh.get_coordinates(pts))
            if center.hausdorff_distance(sh.LineString([pts[0],pts[-1]]))>.81:continue
            if any(center.distance(line)<3.19 for line in stored):continue
            if any(center.distance(line)<2.75 for k,c,line in axes if k!=key):continue
            stored.append(center)
            data[-1][0]=100+shift
            break
    return data


if __name__=='__main__':
    result=build(ways())
    out=ROOT/'src/data/nyc-corona.json'
    out.write_text(json.dumps(result,separators=(',',':'))+'\n')
    print(len(result),'tracks,',sum(a[0]>=100 for a in result),'parked trains')
