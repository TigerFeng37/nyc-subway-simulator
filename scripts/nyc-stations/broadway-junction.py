"""Prepare Broadway Junction and East New York Yard references.

© OpenStreetMap contributors, ODbL 1.0. Source
https://data.bbbike.org/osm/bbbike/NewYork/NewYork.osm.pbf
The raw NYC PBF and intermediate geometries stay out of the game.
Run with the same pyosmium, shapely and numpy as platforms.py.
"""
import json
from pathlib import Path
import osmium as osm
import numpy as np
import shapely as sh

from hydrography import project

ROOT=Path(__file__).resolve().parents[2]
CACHE=ROOT/'artifacts/station-work/bjt'
DATA=ROOT/'src/data'


def survey():
    CACHE.mkdir(parents=True,exist_ok=True)
    ref=CACHE/'features.json'
    if ref.exists():
        return json.loads(ref.read_text())
    tags=['railway','man_made','bridge','landuse','tunnel','aerialway','highway','building','railway:signal:direction','power','public_transport','indoor','level','conveying']
    inputs=CACHE.parent/'osm/NewYork.osm.pbf'
    fp=osm.FileProcessor(inputs).with_locations().with_filter(osm.filter.KeyFilter(*tags))
    print(fp.header.box(),fp.header.get('osmosis_replication_timestamp'),flush=True)
    found=[]
    for e in fp:
        if e.is_relation():continue
        if e.is_node():
            if not(-73.918<e.lon<-73.893 and 40.67<e.lat<40.691):continue
            xy=[[e.lon,e.lat]]
        else:
            if len(e.nodes)<2:continue
            p=e.nodes[0]
            if not p.location.valid() or not(-73.922<p.lon<-73.891 and 40.668<p.lat<40.694):continue
            xy=[[p.lon,p.lat] for p in e.nodes if p.location.valid()]
            if len(xy)<2 or not any(-73.918<x<-73.893 and 40.67<y<40.691 for x,y in xy):continue
        found.append([e.id,dict(e.tags),project(np.array(xy)).round(2).tolist()])
    ref.write_text(json.dumps(found,separators=(',',':')))
    return found


# Measured storage roads on the six-track elevated deck. Other layer-1
# roads branch into the ground fan, reach Jamaica or pass over Fulton.
DECK = {108848225,108848228,108848229,108848243,108848244,108848246,
        180053083,180053087,180053089,180053093,180053106,180053107,180053108}
FLY = {108848231:3,108848261:4,108848269:5,813230946:6}
EXCLUDE = {813230942,813230945,1080809544,180053094,180053105}
SHOP = set(range(801785411,801785419))


def packed(p):
    return np.rint(np.asarray(p)*10).astype(int).ravel().tolist()


def generate():
    tracks=[]
    for i,t,v in survey():
        if t.get('railway')!='subway' or t.get('service') not in ('yard','crossover'):
            continue
        if len(v)<2 or i in EXCLUDE or int(t.get('layer',0))<0:
            continue
        p=sh.LineString((np.array(v)-[7143.16,6305.35])*[1,-1])
        if not p.intersects(sh.box(-17,-93,430,204)):
            continue
        kind=FLY.get(i,1 if i in DECK else 7 if i in SHOP else
                     8 if i==108848235 else 2 if t.get('layer')=='1' else 0)
        tracks.append((i,kind,p.simplify(.095)))
    data={'source':'OpenStreetMap contributors / ODbL 1.0, 2026-12-12',
          'rails':[[i,k,*packed(p.coords)] for i,k,p in tracks],
          'nodes':[], 'berths':[]}
    # Find the clear part of each stabling road between the first turnout
    # and the buffer. Symmetric cuts also avoid fouling a neighbouring
    # branch even when a parked car overhangs a curved piece of track.
    for j,(i,k,p) in enumerate(tracks):
        if k not in (0,1,7):
            continue
        peers=[o for ref,m,o in tracks if ref!=i and
               ((k==1)==(m==1)) and m in (0,1,7,8)]
        if p.length>40:
            for s,r in enumerate([0,p.length]):
                at=p.interpolate(r)
                if at.x>174:
                    contact=min(l.distance(at) for l in peers)<1
                    if not s or not contact:
                        data['nodes'].append([j,round(r,1),int(not contact)])
        if k==7 or p.length<78 or i==108848243:
            continue
        others=sh.MultiLineString(peers)
        parts=list(sh.get_parts(p.difference(others.buffer(3.47))))
        if not parts:
            continue
        best=max(parts,key=lambda a:a.length)
        if best.length<78:
            continue
        a=p.project(sh.Point(best.coords[0]))
        z=a+best.length
        # Keep trains clear of the L structure and western throat.
        if k==1:
            edge=p.project(sh.Point(185,114))
            if p.coords[0][0]<180:
                a=max(a,edge+6)
            else:
                z=min(z,edge-6)
        if z-a>=78:
            data['berths'].append([j,round(a,1),round(z-a,1)])
    assert len(tracks)>55 and len(data['berths'])>=13
    out=DATA/'nyc-broadway-junction.json'
    out.write_text(json.dumps(data,separators=(',',':'))+'\n')
    print(len(tracks),'roads',len(data['nodes']),'ends',len(data['berths']),'berths')


if __name__=='__main__':
    generate()
