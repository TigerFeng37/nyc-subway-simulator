"""Build the offline New York City map. OSM data under ODbL, OpenMapTiles schema."""
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict
import os, struct, time, gzip, requests
from pathlib import Path
import mapbox_vector_tile

cache = Path(os.getenv('RAIL_CACHE', str(Path(__file__).resolve().parents[1]/'.cache'/'rail'))) / 'ofm'
cache.mkdir(parents=True, exist_ok=True)
headers = {'User-Agent':'NYCSubwaySimulator/1.1 (https://github.com/TigerFeng37/nyc-subway-simulator)'}
template = os.getenv('OFM_TILES') or requests.get('https://tiles.openfreemap.org/planet', headers=headers, timeout=30).json()['tiles'][0]
root = Path(__file__).resolve().parents[1] / 'public' / 'data'
root.mkdir(parents=True, exist_ok=True)

# 4096 units per tile. Center the street layer on Union Square, with a
# wider overview for panning around the harbor and the outer boroughs.
tiles = [(13,x,y) for x in range(2410,2415) for y in range(3077,3082)]
# Include the outer boroughs from Wakefield to Tottenville.
tiles += [(12,x,y) for x in range(1203,1209) for y in range(1537,1544)]
tiles += [(11,x,y) for x in range(599,607) for y in range(767,773)]
def download(t):
    z,x,y = t
    name = cache / f'{z}_{x}_{y}.pbf'
    if not name.exists():
        for i in range(4):
            try:
                r = requests.get(template.format(z=z,x=x,y=y), headers=headers, timeout=35)
                if r.status_code == 429:
                    time.sleep(int(r.headers.get('Retry-After',20)))
                r.raise_for_status()
                name.write_bytes(r.content)
                break
            except requests.RequestException:
                if i==3: raise
                time.sleep((i+1)*2)
    return name
def classify(layer, properties, geo):
    c=properties.get('class','')
    if layer=='transportation' and 'LineString' in geo:
        if properties.get('brunnel')=='tunnel':return 0
        if c=='pier':return 7
        if c in ['minor','service','path','track','unclassified']:return 8
        if c in ['tertiary','secondary']:return 9
        if c in ['primary','trunk']:return 10
        if c=='motorway':return 11
        if c=='rail' and properties.get('subclass')=='rail':return 12
    if layer=='water' and c!='swimming_pool':return 5
    if layer=='waterway' and c in ['river','canal']:return 6
    if c in ['park','wood','grass','cemetery','pitch','garden','zoo','nature_reserve','forest']:return 2
    if layer=='landuse':
        if c in ['school','commercial','railway','university','industrial','hospital','retail']:return 1
    return 0
def encode(t):
    z,x,y=t
    tile=mapbox_vector_tile.decode(download(t).read_bytes(),default_options={'y_coord_down':True})
    layers=defaultdict(list)
    for key,layer in tile.items():
        if key not in ['landcover','park','landuse','road','transportation','water','waterway']:continue
        for f in layer['features']:
            geo=f['geometry']['type']
            kind=classify(key,f['properties'],geo)
            if not kind or (z==11 and kind in (1,7,8)) or (kind==12 and z!=12):continue
            coords=f['geometry']['coordinates']
            if geo=='LineString': coords=[coords]
            elif geo=='MultiPolygon': coords=[points for polygon in coords for points in polygon]
            elif geo not in ['MultiLineString','Polygon']:continue
            for path in coords:
                if len(path)<2:continue
                if kind in (1,2,3,5) and path[0]==path[-1]:path=path[:-1]
                p=[len(path)]
                for a,b in path: p.extend((a,b))
                layers[kind].append(struct.pack(f'<{len(p)}h',*p))
    parts=[struct.pack('<4H',z,x,y,len(layers))]
    for k in sorted(layers):
        paths=layers[k]
        parts.extend((struct.pack('<2H',k,len(paths)),*paths))
    return b''.join(parts)
if __name__=='__main__':
    print('Using',template,flush=True)
    with ThreadPoolExecutor(4) as pool:
        for i,path in enumerate(pool.map(download, tiles)):
            if i%20==0:print('tile',i,path,flush=True)
    for z in (11,12,13):
        name=root/f'nyc{z}.bin'
        blob=b''.join(encode(t) for t in tiles if t[0]==z)
        name.write_bytes(gzip.compress(blob,compresslevel=9,mtime=0))
        print(name,len(blob),name.stat().st_size,flush=True)
