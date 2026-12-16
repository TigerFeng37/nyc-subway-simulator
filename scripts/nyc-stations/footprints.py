"""Find NYC building massing within sight of outdoor rail corridors.

Run from the project root, using Python with Shapely 2 and NumPy installed.
The paginated data stay in artifacts, only the derived, quantized records
are loaded by the simulator. Source and field definitions
https://data.cityofnewyork.us/d/5zhs-2jue
https://github.com/CityOfNewYork/nyc-geo-metadata/blob/master/Metadata/Metadata_BuildingFootprints.md
"""
import csv,gzip,json,math,time,urllib.parse,urllib.request
import concurrent.futures as cf
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
CACHE=ROOT/'artifacts/station-work/buildings'
CACHE.mkdir(parents=True,exist_ok=True)
URL='https://data.cityofnewyork.us/resource/5zhs-2jue.csv'
columns='objectid,the_geom,height_roof,construction_year,ground_elevation,feature_code'
def query(params,endpoint=URL):
    url=endpoint+'?'+urllib.parse.urlencode({'$'+k:v for k,v in params.items()})
    for retry in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'Accept-Encoding':'gzip'}),timeout=180) as r:
                result=r.read()
                return gzip.decompress(result) if result[:2]==b'\x1f\x8b' else result
        except Exception as err:
            print('Retry',retry,str(err),flush=True)
            if retry==4:raise
            time.sleep(2**retry)

def download():
    page=25000
    bounds=CACHE/'bounds.csv'
    if not bounds.exists():
        bounds.write_bytes(query(dict(select='max(objectid),count(*)')))
    maximum,count=map(int,list(csv.reader(bounds.open()))[1])
    print('Records',count,'largest id',maximum,flush=True)
    def load(first):
        dest=CACHE/f'buildings-{first:08d}.csv.gz'
        if not dest.exists():
            data=query(dict(select=columns,where=f'objectid >= {first} AND objectid < {first+page}',order='objectid',limit=page))
            if not data.startswith(b'"objectid"'):raise ValueError(data[:100])
            dest.write_bytes(gzip.compress(data,compresslevel=2,mtime=0))
            print(dest.name,len(data),flush=True)
        return dest
    with cf.ThreadPoolExecutor(max_workers=2) as pool:
        return list(pool.map(load,range(0,maximum+1,page)))

def compile_blocks(files):
    import shapely as sh
    import numpy as np
    atlas=json.loads((ROOT/'src/data/nyc-atlas.json').read_text())['stops']
    paths=json.loads((ROOT/'src/data/nyc-paths.json').read_text())
    # Split long arrows into tiles to keep the spatial index selective.
    lines=[]
    for route in paths.values():
        marks=route['marks']
        points=np.asarray(route['path'])
        for (a,d),(b,z) in zip(marks,marks[1:]):
            if all(atlas[i]['structure']=='Subway' for i in (a,b)) and (a,b) not in (('D22','R30'),('Q01','R30')):continue
            run=points[(points[:,2]>=d-80)&(points[:,2]<=z+80),:2]
            if len(run)>1:lines.append(sh.LineString(run))
    lines=list({line.wkb:line for line in lines}.values())
    blocks=blocks_near(files,lines)
    packed=gzip.compress(blocks.tobytes(),compresslevel=9,mtime=0)
    print('Packed',len(packed),'bytes',flush=True)
    (ROOT/'public/data/nyc-buildings.bin').write_bytes(packed)

def blocks_near(files,lines,radius=5000):
    """Identical footprint quantization for rail corridors and station approaches."""
    import shapely as sh
    import numpy as np
    tree=sh.STRtree(lines)
    theta=math.pi/180
    k=6378137*math.cos(40.735*theta)
    center=math.asinh(math.tan(40.735*theta))
    def project(coords):
        return np.stack(((coords[:,0]+73.99)*k*theta,(center-np.arcsinh(np.tan(coords[:,1]*theta)))*k),axis=1)
    def batch(path):
        with gzip.open(path,'rt') as src:rows=list(csv.reader(src))[1:]
        tags=np.asarray([[float(x or 0) for x in row[2:]] for row in rows])
        heights,years,floor,kinds=tags.T
        heights=heights*.3048
        shapes=sh.transform(sh.from_wkt([r[1] for r in rows],on_invalid='ignore'),project)
        # Retain the low-rise streets by the right of way, tall blocks
        # behind them and silhouettes of the tallest buildings in the city.
        centers=sh.centroid(shapes)
        indices,distances=tree.query_nearest(centers,return_distance=True,all_matches=False,max_distance=radius)
        idx=indices[0]
        selected=idx[(distances<273)|((distances<860)&(heights[idx]>16))|
            ((distances<2300)&(heights[idx]>48))|(heights[idx]>112)]
        sel=selected[sh.area(shapes[selected])>17]
        # 2100 is a building, exclude pools, fountains and other structures.
        sel=sel[kinds[sel]==2100]
        boxes=sh.oriented_envelope(shapes[sel])
        coords=sh.get_coordinates(boxes).reshape((-1,5,2))[:,:4,:]
        x,y=np.mean(coords,axis=1).T
        first=coords[:,1,:]-coords[:,0,:]
        w,l=np.linalg.norm(first,axis=1),np.linalg.norm(coords[:,2,:]-coords[:,1,:],axis=1)
        angle=np.arctan2(first[:,1],first[:,0])
        factor=np.sqrt(sh.area(shapes[sel])/(w*l))
        w*=factor;l*=factor
        h=heights[sel]
        h=np.where(h>1.9,h,np.where(w*l>500,12,7.8))
        z=floor[sel]*.3048
        year=years[sel]
        values=np.stack((x*4,y*4,w*10,l*10,angle*1000,h*10,z*10,year),axis=1)
        ok=(w>2)&(l>2)&(np.maximum(w,l)<310)&(h<540)
        return np.rint(values[ok]).astype('<i4'),len(rows)
    with cf.ThreadPoolExecutor(max_workers=3) as pool:
        chunks=list(pool.map(batch,files))
    blocks=np.concatenate([v for v,n in chunks])
    blocks=blocks[np.lexsort((blocks[:,0],blocks[:,1]))]
    print('Read',sum(n for v,n in chunks),'selected',len(blocks),flush=True)
    return blocks

if __name__=='__main__':compile_blocks(download())
