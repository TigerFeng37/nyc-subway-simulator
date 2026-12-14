"""Prepare Coney Island Yard track and bridge references.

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

from hydrography import project, survey as hydrography

ROOT=Path(__file__).resolve().parents[2]
CACHE=ROOT/'artifacts/station-work/coney'
DATA=ROOT/'src/data'


def survey():
    CACHE.mkdir(parents=True,exist_ok=True)
    ref=CACHE/'features.json'
    if ref.exists():
        return json.loads(ref.read_text())
    tags=['railway','man_made','bridge','landuse','tunnel','aerialway','highway','building','railway:signal:direction','power']
    inputs=CACHE.parent/'osm/NewYork.osm.pbf'
    fp=osm.FileProcessor(inputs).with_locations().with_filter(osm.filter.KeyFilter(*tags))
    print(fp.header.box(),fp.header.get('osmosis_replication_timestamp'),flush=True)
    found=[]
    for e in fp:
        if e.is_relation():continue
        if e.is_node():
            if not(-74.006<e.lon<-73.953 and 40.569<e.lat<40.604):continue
            xy=[[e.lon,e.lat]]
        else:
            if len(e.nodes)<2:continue
            p=e.nodes[0]
            if not p.location.valid() or not(-74.011<p.lon<-73.946 and 40.565<p.lat<40.6044):continue
            xy=[[p.lon,p.lat] for p in e.nodes if p.location.valid()]
            if len(xy)<2 or not any(-74.006<x<-73.953 and 40.569<y<40.604 for x,y in xy):continue
        found.append([e.id,dict(e.tags),project(np.array(xy)).round(2).tolist()])
    ref.write_text(json.dumps(found,separators=(',',':')))
    return found



def pack(geometry,tol=.096):
    coords=sh.get_coordinates(geometry.simplify(tol))
    return np.rint(coords*10).astype(int).ravel().tolist()


def generate():
    source=survey()
    boundary=[sh.Polygon(c) for i,t,c in source if i in (97010358,97010368)]
    mask=sh.unary_union(boundary).buffer(.5)
    envelope=sh.box(403,16030,1340,17152)
    # Preserve every individual lead and storage road, including the
    # leads sweeping round the north of the main shops to the West End.
    roads=[]
    for i,t,c in source:
        if t.get('railway')!='subway' or t.get('service')!='yard':continue
        q=sh.LineString(c)
        if not q.intersects(envelope):continue
        group=1 if t.get('name')=='Stillwell Yard' else 2 if 'Shop Track' in t.get('name','') else 0
        if t.get('bridge')=='yes':group=3 if q.centroid.x<1120 else 4
        ref=t.get('railway:track_ref','')
        roads.append([i,group,int(ref) if ref.isdecimal() else 0,q])
    # Order by OSM way id to make regeneration independent of file order.
    roads.sort()
    tracks=[q for i,k,ref,q in roads]
    trackset=sh.STRtree(tracks)
    nearby=[sh.LineString(c) for i,t,c in source if t.get('railway')=='subway'
            and t.get('service')!='yard' and sh.LineString(c).intersects(envelope)]
    avoid=sh.unary_union(nearby).buffer(6)
    depots=[]
    for i,t,c in source:
        if 'building' not in t or len(c)<4:continue
        block=sh.Polygon(c)
        if not mask.contains(block.centroid) or block.area<39:continue
        h={248834942:14.86,248835076:10.05,248835194:10.91,248835137:8.46}.get(i,
             6.65 if block.area>400 else 3.92)
        depots.append([i,h,block])
    avoid=sh.unary_union([avoid]+[p.buffer(2.9) for _,_,p in depots])
    # Find groups of car bodies that fit in a clear, near-straight
    # portion of a storage road. Leave the moving railroad and all
    # converging switches clear. Store available runs rather than cars.
    berths=[]
    for j,(i,group,ref,q) in enumerate(roads):
        if group>1 or q.length<133:continue
        use=sh.difference(q,avoid)
        neighbours=[tracks[n] for n in trackset.query(q.buffer(3.81)) if n!=j]
        if neighbours:use=use.difference(sh.unary_union(neighbours).buffer(3.58))
        spans=[]
        for row in sh.get_parts(use):
            if row.length<118:continue
            # Limit the sagitta of a 75 ft car. The loop and the
            # fan beyond the switches are left for train movement.
            p=sh.line_interpolate_point(row,np.linspace(0,row.length,round(row.length/3)))
            a=sh.get_coordinates(p)
            ok=np.linalg.norm((a[8:]+a[:-8])*.5-a[4:-4],axis=1)<.285
            lo=np.where(np.diff(np.r_[False,ok].astype(int))==1)[0]
            hi=np.where(np.diff(np.r_[ok,False].astype(int))==-1)[0]
            for x,y in zip(lo,hi):
                start=q.project(p[x]);end=q.project(p[y+8])
                spans.append((abs(end-start),min(start,end)))
        if spans:
            length,start=max(spans)
            if length>111:berths.append([j,round(start,1),round(length,1)])
    nodes=[]
    for i,t,c in source:
        if t.get('railway') not in ('switch','buffer_stop') or len(c)!=1:continue
        point=sh.Point(c[0])
        j=trackset.nearest(point)
        q=tracks[j]
        if q.distance(point)>.2:continue
        nodes.append([int(j),round(q.project(point),1),int(t['railway']=='buffer_stop')])
    water,_,_=hydrography('coney',(-74.001,-73.974,40.578,40.588,.68))
    water=water.intersection(sh.box(230,16345,1341,17380))
    creek=max(sh.get_parts(water),key=lambda k:k.area)
    roadsurface={}
    streets=['West 6th Street','West 8th Street','West 10th Street','West 12th Street',
             'West 15th Street','West 16th Street','West 17th Street','Mermaid Avenue']
    for name in ['Belt Parkway','Stillwell Avenue','Neptune Avenue','Surf Avenue','Avenue X',*streets]:
        street=name in streets or name=='Surf Avenue'
        box=sh.box(344,17346,1500,18027) if street else sh.box(441,16034,1330,18027)
        paths=[]
        for i,t,c in source:
            if t.get('name')!=name or not t.get('highway') or len(c)<2:continue
            if name=='Belt Parkway' and t.get('bridge')!='yes':continue
            q=sh.LineString(c).intersection(box)
            if q.length>0:paths.append(q)
        roadsurface[name]=[pack(q,.24) for q in sh.get_parts(sh.line_merge(sh.unary_union(paths))) if q.length>23]
    data=dict(bounds=[pack(p.exterior,.42) for p in boundary],
              rails=[[i,k,ref,*pack(q)] for i,k,ref,q in roads],
              berths=berths,nodes=nodes,
              buildings=[[i,h,*pack(p.exterior,.19)] for i,h,p in depots],
              creek=pack(creek.exterior,.77),roads=roadsurface)
    text=json.dumps(data,separators=(',',':'))
    (DATA/'nyc-coney.json').write_text(text+'\n')
    print(len(roads),'tracks,',len(depots),'buildings,',len(nodes),'switches and ends,',
          len(berths),'available berths,',len(text),'bytes')


if __name__=='__main__':generate()
