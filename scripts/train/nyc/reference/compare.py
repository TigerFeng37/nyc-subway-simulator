"""Produce the offline, side-by-side fleet comparison. --online allows linked photos."""
from base64 import b64encode
from io import BytesIO
import argparse
from pathlib import Path
import json
from PIL import Image
from layouts import SHEETS, layout, scan_file, elevation, combined_photos, PHOTO_NOTES
from catalog import HERE, ART, fleet, license_info, photo_path, views
from measurements import OUT, model_row

def earlier_walls(baseline):
    # The original HTML stored only the wall facing the camera. Recover the
    # other side from its companion measurements, never by mirroring a car.
    path=baseline.with_name(OUT.name)
    if not path.exists():
        return {}
    return json.loads(path.read_text())['fleet']

def matching_walls(row,archive):
    if 'walls' in row:return row['walls']
    if row['code'] not in archive:return None
    walls={}
    for kind in ('cab','coach'):
        m=row['layout'][kind]
        model=archive[row['code']]['cars'][kind]['model']
        w=model['walls'][m['side']]
        if (model['pitch_m']!=m['length'] or w['door_center_z_m']!=m['centers']
            or w['fixed_glass_z_intervals_m']!=m['windows'] or w['sign_center_z_m']!=m['sign']
            or w['opening_width_m']!=m['opening'] or w['door_pane_width_height_m']!=m['leaf']):
            raise ValueError(f"Baseline measurements do not match {row['code']} {kind}")
        walls[kind]=model['walls']
    return walls

def data(raw):
    mime='webp' if raw[:4]==b'RIFF' else 'jpeg'
    return f'data:image/{mime};base64,'+b64encode(raw).decode('ascii')

def render(code, view):
    if view.startswith(('sign_','display_','strip_')):
        folder='nyc-review-signs'
    else:
        folder='nyc-fleet' if view in ('front','coach','open','cab','doorway','jamb','saloon',
                                       'roof','end','hvac','bonnet','coupled','perch','perch-pair','perch-detail') else 'nyc-renders'
    path=ART/folder/f'{code}-{view}.png'
    # Convert the project's own renders to WebP for the portable browser file.
    stream=BytesIO()
    with Image.open(path) as im:
        im.convert('RGB').save(stream,format='WEBP',quality=89,method=3)
    return data(stream.getvalue())

def build(online=False, baseline=None):
    # Reuse only the earlier edition's two side renders and measurements.
    # Read its JSON as data without running its scripts or following links.
    before={}
    if baseline:
        archive=earlier_walls(baseline)
        raw=baseline.read_text().split('const rows=',1)[1].split('\nconst byId=',1)[0]
        for car in json.loads(raw):
            before[car['code']]=dict(
                layout=car['layout'],
                walls=matching_walls(car,archive),
                images={k:car['images'][k] for k in ('wallCab','wallCoach')})

    rows=list(fleet())
    sheets={}
    for key in SHEETS:
        path=scan_file(key)
        with Image.open(path) as im:
            sheets[key]={'size':im.size,'src':data(path.read_bytes())}
    side_views={'R160A':['wallCoach'],'R160B':['wallCab'],'R179':['wallCoach'],
                'R211A':['open','wallCoach'],'R211T':['wallCoach','open'],'R211S':['wallCab','side']}
    for row in rows:
        code=row['code']
        row['layout']=layout(code)
        row['walls']={kind:model_row(code,kind)['walls'] for kind in ('cab','coach')}
        if baseline:
            row['before']=before[code]
        row['photoNote']=PHOTO_NOTES[code]
        row['photos']=combined_photos(code)
        for p,view in zip(row['photos'],views(code)+side_views.get(code,[]),strict=True):
            path=photo_path(p)
            p['rights']=license_info(p['license'])
            p['view']=view
            if not online or path.exists():
                p['src']=data(path.read_bytes())
            else:
                p['src']=p['thumb'].replace('960px-','1280px-')
        options=['exterior','front','coach','interior','open','cab','sign_side_destination','strip_map','display_door']
        if baseline:
            options.extend(['doorway','jamb'])
            if code.startswith('R211'):
                options.extend(['roof','end','saloon','hvac','bonnet'])
            if code in ('R211A','R211S'):
                options.extend(['coupled','perch-pair','perch','perch-detail'])
        if row['cab']['inserts']['display_aisle']:
            options.append('display_aisle')
        if code=='R143':
            options.append('display_ad')
        if code=='R211T':
            options.extend(['gangway','accessible'])
        if code=='R160':
            options.extend(['seat','vestibule'])
        if code=='R142':
            options.append('bulkhead')
        row['images']={view:render(code,view) for view in options}
        for kind in ['cab','coach']:
            row['images']['wall'+kind.title()]=data(elevation(code,kind,'WEBP'))
    src=(HERE/'compare.html').read_text()
    for token,filename in [('/* LAYOUT_STYLE */','layout.css'),('<!-- LAYOUT -->','layout.html'),('/* LAYOUT_SCRIPT */','layout.js')]:
        assert src.count(token)==1
        src=src.replace(token,(HERE/filename).read_text())
    src=src.replace('/* SHEETS */',json.dumps(sheets,separators=(',',':')))
    payload=json.dumps(rows,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    out=ART/('NYC-Revised-Comparison.html' if baseline else 'NYC-Photo-Comparison.html')
    if baseline and baseline.resolve()==out.resolve():
        raise ValueError('Keep the source comparison separate from the revised edition')
    tmp=out.with_suffix('.html.tmp')
    tmp.write_text(src.replace('/* FLEET */',payload))
    tmp.replace(out)
    print(out, len(rows),'configurations')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--online',action='store_true')
    parser.add_argument('--baseline',type=Path,help='Prior comparison HTML for before and after side views')
    args=parser.parse_args()
    build(args.online,args.baseline)

