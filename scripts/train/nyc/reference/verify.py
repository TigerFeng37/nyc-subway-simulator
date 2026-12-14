"""Check the document, image inventory and measured GLB data without network access."""
from base64 import b64decode
from hashlib import sha256
from io import BytesIO
import json
from sys import argv
import warnings
from PIL import Image
from catalog import ART, BLUEPRINT, FLEET, photo_path, fleet
from layouts import SHEETS, SIDE_DIR, scan_file, combined_photos, elevation, layout
from measurements import OUT, REVISED, comparison

def unpack(source):
    prefix,raw=source.split(',',1)
    assert prefix in {'data:image/jpeg;base64','data:image/webp;base64'}
    return b64decode(raw,validate=True)

def retrieve(target,source):
    raw=unpack(source)
    with Image.open(BytesIO(raw)) as im:
        assert im.format=='JPEG'
        im.verify()
    if not target.exists() and '--restore' in argv:
        target.parent.mkdir(exist_ok=True,parents=True)
        with target.open('xb') as f:
            f.write(raw)
    assert target.read_bytes()==raw, target

def verify_elevation(code,kind,source,digest):
    path=SIDE_DIR/f'{code}-{kind}.png'
    with Image.open(path) as image:
        note=image.info.get('Note','')
    if note.startswith('glb_sha256='):
        assert note=='glb_sha256='+digest, f'{path.name} rendered from a different GLB. Rebuild the Blender scenes and elevation.'
    else:
        warnings.warn('Legacy elevations lack GLB hashes. Their embedded images can be compared with the PNGs, but the source GLBs cannot be confirmed.')
    assert unpack(source)==elevation(code,kind,'WEBP'), f'{path.name} differs from the embedded side view. Rebuild the comparison.'

def verify():
    revised='--revised' in argv
    baseline=(ART/'NYC-Photo-Comparison.html').read_text()
    html=(ART/'NYC-Revised-Comparison.html').read_text() if revised else baseline
    if revised:
        from compare import earlier_walls, matching_walls
        archive=earlier_walls(ART/'NYC-Photo-Comparison.html')
        original=json.loads(baseline.split('const rows=',1)[1].split('\nconst byId=',1)[0])
        before={row['code']:row for row in original}
    sheets=json.loads(html.split('const sheets=',1)[1].split('\nconst rows=',1)[0])
    rows=json.loads(html.split('const rows=',1)[1].split('\nconst byId=',1)[0])
    assert set(sheets)==set(SHEETS)
    for name,sheet in sheets.items():
        retrieve(scan_file(name),sheet['src'])
        with Image.open(scan_file(name)) as im:
            assert list(im.size)==sheet['size']
    urls=set()
    renders=0
    for row in rows:
        key=row['code']
        if revised:
            assert row['before']['layout']==before[key]['layout'],key
            assert row['before']['walls']==matching_walls(before[key],archive),key
            for name in ('wallCab','wallCoach'):
                assert row['before']['images'][name]==before[key]['images'][name],key
                assert row['images'][name]!=row['before']['images'][name],key
        for p,expected in zip(row['photos'],combined_photos(key),strict=True):
            assert p['filename']==expected['filename']
            retrieve(photo_path(expected),p['src'])
            assert p['view'] in row['images'] or p['view'] in ('map','side')
            urls.add(p['url'])
        for name,src in row['images'].items():
            with Image.open(BytesIO(unpack(src))) as im:
                im.load()
                if name in ['wallCab','wallCoach']:
                    assert im.width==2400
            renders+=1
    assert len(urls)==57 and len(sheets)==9
    print(len(urls),'photographs,',len(sheets),'scans and',renders,'simulator images verified')
    if '--restore' in argv:return
    data=json.loads((REVISED if revised else OUT).read_text())['fleet']
    if not revised:
        from pypdf import PdfReader
        pdf=PdfReader(ART/'NYC-Rolling-Stock-Reference.pdf')
        assert len(pdf.outline)==len(pdf.pages)==67
        external=set()
        pageids={pg.indirect_reference.idnum for pg in pdf.pages}
        for pg in pdf.pages:
            for annotation in pg['/Annots']:
                link=annotation.get_object()
                x,y,x2,y2=map(float,link['/Rect'])
                assert 0<=x<x2<=1000 and 0<=y<y2<=720
                if '/A' in link:
                    external.add(link['/A']['/URI'])
                else:
                    assert link['/Dest'][0].idnum in pageids
        assert urls=={u for u in external if '/wiki/File:' in u}
        assert all(BLUEPRINT.format(k.lower()) in external for k in SHEETS)
    assert len(rows)==len(data)==16
    for i,(row,expected) in enumerate(zip(rows,fleet(),strict=True)):
        k=row['code']
        assert k==expected['code']
        assert data[k]==json.loads(json.dumps(comparison(k))), k
        assert row['layout']==json.loads(json.dumps(layout(k))), k
        if not revised:assert k+' layout' in pdf.pages[10+i*3].extract_text()
        for kind in ('cab','coach'):
            m=data[k]['cars'][kind]['model']
            assert m['sha256']==sha256((FLEET/m['file']).read_bytes()).hexdigest()
            assert row['walls'][kind]==m['walls'], (k,kind,'wall diagram')
            if revised:
                verify_elevation(k,kind,row['images']['wall'+kind.title()],m['sha256'])
            ref=data[k]['cars'][kind]['reference_scan']
            if ref:
                left,top,right,bottom=ref['rect']
                w,h=sheets[ref['name']]['size']
                assert 0<=left<right<=w and 0<=top<bottom<=h
                for points in [ref['doors'],ref['windows']]:
                    assert points==sorted(points) and all(0<u<1 for u in points)
    print('Original side views verified' if revised else '67 pages verified', 'with 16 layouts, 32 model hashes and 64 measured sides')

if __name__=='__main__':
    verify()
