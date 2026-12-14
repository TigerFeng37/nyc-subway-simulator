"""Prepare a design reference from the New York OSM metro extract.

© OpenStreetMap contributors, ODbL 1.0. Source
https://data.bbbike.org/osm/bbbike/NewYork/NewYork.osm.pbf
The raw PBF and intermediate geometries stay out of the game.
"""
import json
from pathlib import Path
from collections import Counter
import osmium as osm
import numpy as np
import shapely as sh

from hydrography import project

ROOT=Path(__file__).resolve().parents[2]
CACHE=ROOT/'artifacts/station-work/osm'
DATA=ROOT/'src/data'


def scan():
    inputs=CACHE/'NewYork.osm.pbf'
    ref=CACHE/'features.json'
    if ref.exists():
        return json.loads(ref.read_text())
    tags=[('railway',k) for k in ('platform','subway','station','subway_entrance','stop','platform_edge')]
    tags+=[('public_transport','platform'),('highway','steps'),('highway','elevator'),
           ('amenity','bench'),('barrier','turnstile'),('indoor','platform')]
    fp=osm.FileProcessor(inputs).with_locations().with_filter(osm.filter.TagFilter(*tags))
    print(fp.header.box(),fp.header.get('osmosis_replication_timestamp'),flush=True)
    found=[]
    for e in fp:
        if e.is_relation():continue
        d=dict(e.tags)
        if d.get('bus')=='yes' and d.get('public_transport')=='platform':continue
        if e.is_node():
            xy=[[e.lon,e.lat]]
        else:
            xy=[[p.lon,p.lat] for p in e.nodes if p.location.valid()]
            if len(xy)<2:continue
        found.append([e.id,d,xy])
    ref.write_text(json.dumps(found,separators=(',',':')))
    return found


def axis(paths,stop):
    # The M reverses the J/Z reference. The D and N enter at the
    # north end of Stillwell Avenue, opposite the F and Q.
    choices=[r for r in paths if stop in dict(paths[r]['marks'])]
    r='D' if stop=='D43' else 'J' if stop in ('M16','M18','M14','M13','M12','M11') else choices[0]
    coords=np.array(paths[r]['path'])
    d=dict(paths[r]['marks'])[stop]
    a,b=np.array([np.interp([d-59,d+59],coords[:,2],coords[:,k]) for k in [0,1]]).T
    return (b-a)/np.linalg.norm(b-a)


def outline(poly):
    rect=sh.get_coordinates(sh.oriented_envelope(poly))
    a,b,c=rect[:3,:]
    vec=max([a-b,b-c],key=np.linalg.norm)
    return vec/np.linalg.norm(vec)


def match(polygon,reference,slots,tags):
    ids=[code[:3] for code in tags.get('gtfs:stop_id','').split(';') if code[:3] in slots]
    center=np.array(polygon.centroid.coords[0])
    candidates=[]
    for i,(a,t) in slots.items():
        delta=a-center
        if max(abs(delta))>195:continue
        distance=abs(delta@t)
        width=abs(delta@np.array([t[1],-t[0]]))
        cos=abs(t@reference)
        cost=width+distance*.186+155*(1-cos)-(100 if i in ids else 0)
        candidates.append((cost,i))
    cost,key=min(candidates)
    if cost>62:raise ValueError(tags,cost)
    # Parallel levels with essentially coincident station coordinates.
    if key in ('A12','D13'):return 'D13' if tags.get('level')=='-3' else 'A12'
    if key in ('A32','D20'):return 'D20' if tags.get('level')=='-4' else 'A32'
    if key=='718':return 'R09'
    return key


def assemble(rows,slots):
    decks={}
    for osm_id,d,xy in rows:
        if d.get('railway')!='platform' or d.get('network') not in ('NYC Subway','Staten Island Railway'):continue
        if len(xy)<4 or xy[0]!=xy[-1]:continue
        p=sh.Polygon(project(np.array(xy)))
        if not p.is_valid:p=p.buffer(0)
        if p.area<3:continue
        key=match(p,outline(p),slots,d)
        a,t=slots[key]
        lateral=(np.array(p.centroid.coords[0])-a)@np.array([-t[1],t[0]])
        # Merge segments split at canopy changes and the two halves
        # of former side platforms now joined as a single island.
        group=osm_id
        if key in ('241','M08'):group=0
        if key in ('505','D31','N10'):group=int(lateral>0)
        if key=='S31':group=round(lateral/11+.5)
        decks.setdefault(key,{}).setdefault(group,[]).append((osm_id,d,p))
    decks['718']=decks['R09']
    return decks


def stair_index(rows):
    options=[(i,d,project(np.array(xy))) for i,d,xy in rows if d.get('highway') in ('steps','elevator')]
    return options,sh.STRtree([sh.MultiPoint(q[[0,-1]]) for i,d,q in options])


def placements(poly,tags,t,center,index):
    options,search=index
    level=tags.get('level')
    result=[]
    for k in search.query(poly,predicate='dwithin',distance=.56):
        osm_id,d,xy=options[k]
        lift=d.get('highway')=='elevator'
        levels=d.get('level','').split(';')
        if level and level not in levels:continue
        if not level and not (d.get('indoor')=='yes' or d.get('location')=='underground'):continue
        if not lift and np.linalg.norm(xy[0]-xy[-1])<1.1:continue
        # Retain only structure on the platform level, excluding street
        # entrances that merely cross a platform in plan.
        y0,y1=(center-xy[[0,-1]])@t
        if not lift and abs(y0-y1)<1.45:continue
        if d.get('incline')=='down':y1,y0=y0,y1
        kind='lift' if lift else 'motor' if d.get('conveying') in ('forward','backward','yes') else 'stairs'
        at=float((y0+y1)/2)
        result.append([round(at,1),kind,int(np.sign(y1-y0)),osm_id])
    return sorted(result,reverse=True)


def measure(source,anchor,axis,index):
    ids,tags,shapes=zip(*source)
    poly=sh.union_all(shapes)
    if len(source)>1 and len(ids)==2 and min(g.area for g in shapes)>400:
        poly=poly.convex_hull
    t=outline(poly)
    if t@axis<0:t=-t
    n=np.array([-t[1],t[0]])
    u=(sh.get_coordinates(poly)-anchor)@t
    left,right=min(u),max(u)
    lateral=(np.array(poly.centroid.coords[0])-anchor)@n
    center=anchor+t*(left+right)/2+n*lateral
    length=float(right-left)
    cross=np.linspace(left+.13*length,right-.13*length,31)
    widths=[sh.intersection(poly,sh.LineString([anchor+t*d+n*k for k in [-95,95]])).length for d in cross]
    width=float(np.median(widths))
    at=float((center-anchor)@axis)
    side=float((center-anchor)@np.array([-axis[1],axis[0]]))
    item={'ways':list(ids),'length':round(length,2),'width':round(width,2),
          'along':round(at,2),'across':round(side,2),'level':int(tags[0].get('level',0))}
    entries=placements(poly,tags[0],t,center,index)
    if entries:item['access']=entries
    return item


def former_platforms(slots,index):
    # Only remnants at the passenger level. The upper overpass at Myrtle,
    # disused South Ferry loops and PABT lower station are separate sites.
    station_ways={
        510806174:'A24',552727756:'420',903983360:'A42',903983361:'A42',
        905647489:'M21',905647490:'M21'
    }
    result={}
    fp=osm.FileProcessor(CACHE/'NewYork.osm.pbf').with_locations().with_filter(
        osm.filter.TagFilter(('disused:railway','platform')))
    for e in fp:
        if not e.is_way() or e.id not in station_ways:continue
        xy=np.array([[p.lon,p.lat] for p in e.nodes if p.location.valid()])
        key=station_ways[e.id]
        shape=sh.Polygon(project(xy))
        item=measure([(e.id,dict(e.tags),shape)],*slots[key],index)
        result.setdefault(key,[]).append(item)
    if sum(map(len,result.values()))!=len(station_ways):
        raise ValueError('Check the disused platform ways against the new extract')
    for values in result.values():values.sort(key=lambda q:-q['across'])
    (DATA/'nyc-remnants.json').write_text(json.dumps(result,separators=(',',':'))+'\n')


def compile_platforms():
    rows=scan()
    stops=json.loads((DATA/'nyc-atlas.json').read_text())['stops']
    paths=json.loads((DATA/'nyc-paths.json').read_text())
    slots={id:(project(np.array([[v['lon'],v['lat']]]))[0],axis(paths,id)) for id,v in stops.items()}
    decks=assemble(rows,slots)
    index=stair_index(rows)
    former_platforms(slots,index)
    result={}
    for id,stop in stops.items():
        expected=sum(c in 'SI' for c in ''.join(stop['decks']))
        planes=[measure(part,*slots[id],index) for part in decks[id].values()]
        planes.sort(key=lambda x:(-x['level'],-x['across']))
        if id=='G13' and len(planes)==1:
            # Only the Manhattan-bound polygon is mapped here.
            planes.append(None)
        if len(planes)!=expected:
            print('Check',id,expected,len(planes))
        out=[]
        for shape in stop['decks']:
            count=sum(c in 'SI' for c in shape)
            out.append(planes[:count])
            planes=planes[count:]
        result[id]=out
    items=[p for levels in result.values() for level in levels for p in level if p]
    print(len(result),'records',len(items),'mapped platforms',len(set(i for p in items for i in p['ways'])),'outlines')
    print('Matched access features',Counter(a[1] for p in items for a in p.get('access',[])))
    if any(len(decks[id])+(id=='G13')!=sum(x in 'SI' for x in ''.join(stop['decks'])) for id,stop in stops.items()):
        raise ValueError('Platform count mismatch')
    (DATA/'nyc-platforms.json').write_text(json.dumps(result,separators=(',',':'))+'\n')


if __name__=='__main__':compile_platforms()
