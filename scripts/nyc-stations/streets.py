"""Extract road crossings at elevated rails and open cuts from NYC CSCL.

https://data.cityofnewyork.us/d/inkn-q76z
See footprints.py for the projection and preprocessing environment.
Traffic controls © OpenStreetMap contributors, ODbL 1.0. Use pyosmium
and the same NewYork.osm.pbf from BBBike as platforms.py.
"""
from footprints import CACHE,ROOT,query,cf,csv,gzip,math,json
import numpy as np
import shapely as sh
URL='https://data.cityofnewyork.us/resource/inkn-q76z.csv'
fields='objectid,the_geom,full_street_name,streetwidth,number_travel_lanes,rw_type,trafdir'
cache=CACHE.parent/'centerline'
cache.mkdir(exist_ok=True)
def page(start):
    path=cache/f'streets-{start:08d}.csv.gz'
    if not path.exists():
        data=query(dict(select=fields,order='objectid',limit=20000,offset=start),URL)
        path.write_bytes(gzip.compress(data,compresslevel=3,mtime=0))
        print(path,len(data),flush=True)
    with gzip.open(path,'rt') as fp:return list(csv.reader(fp))[1:]
def fetch():
    total=cache/'total.csv'
    if not total.exists():total.write_bytes(query(dict(select='count(*)'),URL))
    with cf.ThreadPoolExecutor(max_workers=2) as pool:
        chunks=list(pool.map(page,range(0,int(list(csv.reader(total.open()))[1][0]),20000)))
    return [row for chunk in chunks for row in chunk]

def traffic_controls(project):
    # map_detail.py imports the CSCL reader without needing the OSM extract.
    import osmium as osm
    src=CACHE.parent/'osm/NewYork.osm.pbf'
    tags=osm.filter.TagFilter(('highway','traffic_signals'),('highway','stop'))
    nodes=[]
    for node in osm.FileProcessor(src,osm.osm.NODE).with_filter(tags):
        signal=node.tags['highway']=='traffic_signals'
        if signal and (node.tags.get('crossing') or node.tags.get('traffic_signals') not in
                       (None,'signal','signals','traffic_lights')):continue
        nodes.append((node.lon,node.lat,signal))
    xy=project(np.asarray(nodes)[:,:2])
    tree=sh.STRtree(sh.points(xy))

    def match(target,bearing,width,flow):
        # The cross-street bearing points to the right of the published
        # route. Signals sit near the junction, stops on the incoming arms.
        dx,dy=math.cos(bearing),math.sin(bearing)
        left=right=False
        for i in tree.query(target,predicate='dwithin',distance=32):
            x,y=xy[i]-[target.x,target.y]
            if abs(x*dy-y*dx)>width*.5+3:continue
            if nodes[i][2]:
                if math.hypot(x,y)<=16:return 'signal'
                continue
            along=x*dx+y*dy
            if along< -3 and flow>=0:left=True
            if along>3 and flow<=0:right=True
        if left and right:return 'stop-both'
        if left:return 'stop-left'
        if right:return 'stop-right'
        return None
    return match

def compile_roads(rows):
    theta=math.pi/180
    k=6378137*math.cos(40.735*theta)
    center=math.asinh(math.tan(40.735*theta))
    def project(coords):
        return np.stack(((coords[:,0]+73.99)*k*theta,(center-np.arcsinh(np.tan(coords[:,1]*theta)))*k),axis=1)
    tags=[r for r in rows if r[1] and r[2] and r[5] in ('1','2','3','4','5','8','9','11') and r[6]!='NV']
    roads=sh.transform(sh.from_wkt([r[1] for r in tags]),project)
    tree=sh.STRtree(roads)
    control=traffic_controls(project)
    atlas=json.loads((ROOT/'src/data/nyc-atlas.json').read_text())['stops']
    paths=json.loads((ROOT/'src/data/nyc-paths.json').read_text())
    result={}
    for code,route in paths.items():
        records=[]
        points=np.array(route['path'])
        marks=route['marks']
        line=sh.LineString(points[:,:2])
        distances=np.cumsum([0]+list(np.linalg.norm(np.diff(points[:,:2],axis=0),axis=1)))
        for idx in tree.query(line,predicate='intersects'):
            road=sh.line_merge(roads[idx])
            if road.geom_type!='LineString':continue
            for target in sh.get_parts(road.intersection(line)):
                if target.geom_type!='Point':continue
                u=line.project(target)
                d=np.interp(u,distances,points[:,2])
                j=np.searchsorted([p[1] for p in marks],d)
                if all(atlas[m[0]]['structure']=='Subway' for m in marks[max(0,j-1):j+1]):continue
                def heading(l,v):
                    p=l.interpolate(max(0,v-6))
                    q=l.interpolate(v+6)
                    return math.atan2(q.y-p.y,q.x-p.x)
                rail=heading(line,u)
                delta=heading(road,road.project(target))-rail
                angle=delta%math.pi
                if abs(math.sin(angle))<.53:continue
                tag=tags[idx]
                width=round(min(24,max(5,float(tag[3] or 28)*.3048)),1)
                lanes=int(float(tag[4] or 1))
                # FT follows the digitized line, TF runs against it. Keep
                # the sign before folding the road bearing into [0, pi).
                flow=(1 if math.sin(delta)>0 else -1)*{'FT':1,'TF':-1}.get(tag[6],0)
                records.append([round(d),tag[2].title(),width,lanes,round(angle-math.pi/2,3),
                                flow,control(target,rail+angle,width,flow)])
        chosen=[]
        for entry in sorted(records,key=lambda r:r[:5]):
            if chosen and entry[0]-chosen[-1][0]<9:
                if entry[2]>chosen[-1][2]:chosen[-1]=entry
            else:chosen.append(entry)
        if chosen:result[code]=chosen
    out=ROOT/'src/data/nyc-streets.json'
    out.write_text(json.dumps(result,separators=(',',':'),ensure_ascii=False)+'\n')
    print(len(rows),sum(map(len,result.values())),out.stat().st_size)
if __name__=='__main__':compile_roads(fetch())
