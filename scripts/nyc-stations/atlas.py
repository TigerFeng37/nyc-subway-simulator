"""Compile station and route records from the handoff and MTA regular GTFS.

Run from project root. The two downloads stay in ignored work files. The
checked-in records make the simulator reproducible without network access.
"""
import csv, hashlib, io, itertools, json, math, sys, urllib.request, zipfile
from pathlib import Path
from collections import defaultdict
ROOT=Path(__file__).resolve().parents[2]
CACHE=ROOT/'artifacts/station-work/gtfs'
DATA=ROOT/'src/data'
CACHE.mkdir(parents=True,exist_ok=True)
DATA.mkdir(exist_ok=True)

def fetch(path,url):
    if not path.exists():
        with urllib.request.urlopen(url,timeout=120) as response:
            path.write_bytes(response.read())
    return path

def write(name,data):
    path=DATA/(name+'.json')
    path.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    print(path.name,path.stat().st_size)

# Prefer the most common full-length daytime pattern. Keep the selected
# shapes explicit so a future schedule drop cannot silently reroute a line.
services={
 '1':'1..S15R','2':'2..S17R','3':'3..S06R','4':'4..S06R','5':'5..S28R','6':'6..S01R','6X':'6..S02R',
 '7':'7..S97R','7X':'7..S95R','A':'A..S58R','A2':'A..S57R','B':'B..S65R','C':'C..S04R','D':'D..S07R',
 'E':'E..S71R','F':'F..S54R','FX':'F..S56R','G':'G..S14R','J':'J..S12R','Z':'J..S16R','L':'L..S21R',
 'M':'M..S24R','N':'N..S34R','Q':'Q..S36R','R':'R..S71R','W':'N..S72R',
 'S':'GS.S01R','SF':'FS.S01R','SR':'H..S21R','SIR':'SI..S03R'
}

def station_data():
    atlas=json.loads((ROOT/'docs/nyc-stations/NYC-Station-Atlas.json').read_text())
    stops={k:{key:v for key,v in r.items() if key not in ('photoArchive','sources','measured')} for k,r in atlas['stops'].items()}
    complexes={k:{field:item[field] for field in ['stops','entrances','equipment']} for k,item in atlas['complexes'].items()}
    stations=fetch(CACHE/'stations.json','https://data.ny.gov/resource/39hk-dx4f.json?$limit=600')
    # Supplement the NYCT atlas with the Staten Island Railway. The short
    # access notes are layout cues, not directions or an accessibility guide.
    access={'S31':'Upper ferry concourse at the north end. Ramps to island platforms.',
        'S30':'North overpass, south stairs to Hannah St. Fare control at this stop.',
        'S29':'Stairs south to Prospect St under the concrete viaduct.',
        'S28':'Shelter on the ferry side and stairs to Bay St.',
        'S27':'Bridge and station house at south end by Clove Rd.',
        'S26':'Shelter at north end beside Old Town Rd.',
        'S25':'Ramps at the east end. Station house on the ferry side.',
        'S24':'North stairs to Jefferson Av.',
        'S23':'South station house above the cutting at Lincoln Av.',
        'S22':'Entry at both ends, New Dorp Lane and Rose Av.',
        'S21':'North house and a south pedestrian overpass.',
        'S20':'Stairs to Bay Terrace and Justin Av.',
        'S19':'Giffords Lane house to the north. Access at both ends.',
        'S18':'Richmond Av viaduct. Street entrance under tracks.',
        'S17':'South station house and a north footbridge.',
        'S16':'Station house at the north end.',
        'S15':'North stairs to Seguine Av.',
        'S14':'South stairs down toward Amboy Rd.',
        'S13':'Opposing side platforms at Richmond Valley Rd.',
        'S11':'Overpass, ramps and stairs to Arthur Kill Rd.',
        'S09':'Pedestrian bridge at the north end. Main St ramp to the south.'}
    for r in json.loads(stations.read_text()):
        if r['division']!='SIR':continue
        k=r['gtfs_stop_id'];cid=r['complex_id']
        deck='TIT'*6 if k=='S31' else 'TIT' if k in ('S30','S29','S27','S20','S09') else 'STTS'
        s=dict.fromkeys(stops['635'])
        s.update(gtfs=k,complexId=cid,stationId=r['station_id'],name=r['stop_name'],borough='SI',line=r['line'],
            division='SIR',routes=['SIR'],structure=r['structure'],lat=float(r['gtfs_latitude']),lon=float(r['gtfs_longitude']),
            north=r['north_direction_label'],south=r['south_direction_label'],decks=[deck],gapFillers=[],
            ada={'north':r['ada_northbound']=='1','south':r['ada_southbound']=='1','notes':None},
            layout='6 islands under ferry terminal' if k=='S31' else '1 island' if deck=='TIT' else '2 side platforms',
            stairs=access[k],clockReference='Graphic LCD')
        stops[k]=s
        complexes[cid]=dict(stops=[k],entrances=[],equipment=[])
    # The archived handoff uses the earlier name. York College and
    # the MTA unveiled the new signage on October 23, 2026.
    stops['G05']['name']='Jamaica Center-York College'
    assert len(stops)==496 and len(complexes)==445
    return stops,complexes

def main():
    stops,complexes=station_data()
    data=fetch(CACHE/'nyc.zip','https://rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip')
    gtfs=zipfile.ZipFile(data)
    def read(name):return csv.DictReader(io.TextIOWrapper(gtfs.open(name+'.txt'),encoding='utf-8-sig'))
    version=next(read('feed_info'))['feed_version']
    trips={t['trip_id']:t for t in read('trips') if t['service_id']=='Weekday'}
    required=set(services.values())|{'A..N55R'}
    calls={}
    for trip,seq in itertools.groupby(read('stop_times'),lambda r:r['trip_id']):
        shape=trips.get(trip,{}).get('shape_id')
        if shape in required and shape not in calls:
            calls[shape]=[r['stop_id'][:-1] for r in seq]
    assert required<=calls.keys(),('refresh service picks',required-calls.keys())
    routes={s:calls[k] for s,k in services.items()}
    assert 'H01' in calls['A..N55R'] and 'H01' not in routes['A']
    routes['A'].insert(routes['A'].index('H02'),'H01') # northbound only
    assert set(itertools.chain.from_iterable(routes.values()))==set(stops)
    print(version,hashlib.sha256(data.read_bytes()).hexdigest())
    write('nyc-atlas',dict(stops=stops,complexes=complexes,routes=routes,version=version))
    shapes=defaultdict(list)
    for r in read('shapes'):
        if r['shape_id'] in required:
            shapes[r['shape_id']].append((float(r['shape_pt_lon']),float(r['shape_pt_lat'])))
    from alignment import compile_geometry
    write('nyc-paths',compile_geometry(stops,routes,{s:shapes[k] for s,k in services.items()}))

if __name__=='__main__':main()
