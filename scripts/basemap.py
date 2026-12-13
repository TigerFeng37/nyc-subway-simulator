"""Build the offline looking-glass map. OSM data under ODbL, OpenMapTiles schema."""
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict
import os, sys, struct, time, gzip, json, math, requests
from pathlib import Path
import mapbox_vector_tile

cache = Path(os.getenv('RAIL_CACHE', str(Path(__file__).resolve().parents[1]/'.cache'/'nyc'))) / 'ofm'
cache.mkdir(parents=True, exist_ok=True)
template = os.getenv('OFM_TILES') or requests.get('https://tiles.openfreemap.org/planet', timeout=30).json()['tiles'][0]
root = Path(__file__).resolve().parents[1] / 'public' / 'data'
root.mkdir(parents=True, exist_ok=True)

# 4096 units per tile. Zoom 11 covers the region around the five boroughs and
# zoom 13 the boroughs themselves, skipping open-water tiles far from any line.
def tile_range(z, west, south, east, north):
    n = 2 ** z
    tx = lambda lon: int((lon + 180) / 360 * n)
    ty = lambda lat: int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    return [(z, x, y) for x in range(tx(west), tx(east) + 1) for y in range(ty(north), ty(south) + 1)]
def near_rail(t, rail_xy, margin=2500):
    z, x, y = t
    size = 2 * math.pi * SCALE / (1 << z)
    x0, y0 = x * size - OX, y * size - OY
    return any(x0 - margin < px < x0 + size + margin and y0 - margin < py < y0 + size + margin for px, py in rail_xy)
# Keep the origin in sync with src/city.ts and scripts/nyc/osm.py.
LON0, LAT0 = -73.94, 40.72
SCALE = 6378137 * math.cos(math.radians(LAT0))
OX = SCALE * (math.pi + math.radians(LON0))
OY = SCALE * (math.pi - math.asinh(math.tan(math.radians(LAT0))))
rail_xy = [tuple(p[:2]) for line in json.loads((root / 'rail.json').read_text())['lines'].values() for p in line['path'][::25]]
tiles = [t for t in tile_range(13, -74.27, 40.48, -73.69, 40.93) if near_rail(t, rail_xy)]
tiles += tile_range(11, -74.45, 40.38, -73.50, 41.05)
def download(t):
    z,x,y = t
    name = cache / f'{z}_{x}_{y}.pbf'
    if not name.exists():
        for i in range(4):
            try:
                r = requests.get(template.format(z=z,x=x,y=y), timeout=35)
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
        if c=='rail' and properties.get('brunnel')!='tunnel':return 7
        if c in ['minor','service','path','track','unclassified']:return 8
        if c in ['tertiary','secondary']:return 9
        if c in ['primary','trunk']:return 10
        if c=='motorway':return 11
    if layer=='water' and c!='swimming_pool':return 5
    if layer=='waterway' and c in ['river','canal']:return 6
    if layer in ['park','landcover'] or c in ['park','wood','grass','cemetery','pitch','stadium']:return 2
    if layer=='landuse':
        if c in ['school','commercial','railway','university','industrial','hospital','retail']:return 1
    if layer=='building':return 3
    if layer=='boundary' and properties.get('admin_level',10)<=8: return 4
    return 0
def encode(t):
    z,x,y=t
    tile=mapbox_vector_tile.decode(download(t).read_bytes(),default_options={'y_coord_down':True})
    layers=defaultdict(list)
    for key,layer in tile.items():
        if key not in ['landcover','building','park','landuse','road','transportation','water','waterway','boundary']:continue
        for f in layer['features']:
            geo=f['geometry']['type']
            kind=classify(key,f['properties'],geo)
            if not kind:continue
            coords=f['geometry']['coordinates']
            if geo=='LineString': coords=[coords]
            elif geo=='MultiPolygon': coords=[points for polygon in coords for points in polygon]
            elif geo not in ['MultiLineString','Polygon']:continue
            for path in coords:
                if len(path)<2:continue
                if kind==3 and len(path)<5: continue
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
    for z in (11,13):
        name=root/f'city{z}.bin'
        blob=b''.join(encode(t) for t in tiles if t[0]==z)
        name.write_bytes(gzip.compress(blob,compresslevel=9,mtime=0))
        print(name,len(blob),name.stat().st_size,flush=True)
