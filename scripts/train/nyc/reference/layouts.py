"""Compare the actual meshes with the side elevations in the NYCT car sheets."""
from functools import lru_cache
from io import BytesIO
import json
import math
import struct
from PIL import Image
from catalog import ART, FLEET, BLUEPRINT, photo, HERE, PHOTOS, SOURCES

BASE = ART/'fleet-reference'
SCAN_DIR = BASE/'scans'
SIDE_DIR = BASE/'elevations'
MANIFEST = json.loads((FLEET/'manifest.json').read_text())
RIGHT = {'R62','R62A','R68','R68A','R46','R142','R142A','R188'}

def geometry(code,kind,side_override=None):
    raw=(FLEET/MANIFEST[code][kind]).read_bytes()
    n=struct.unpack_from('<I',raw,12)[0]
    doc=json.loads(raw[20:20+n])
    spec=doc['scenes'][0]['extras']
    side=side_override or ('R' if code in RIGHT else 'L')
    direction=1 if side=='R' else -1
    def glass(node):
        mesh=doc['meshes'][node['mesh']]
        for pr in mesh['primitives']:
            if doc['materials'][pr['material']]['name']!='glass':
                continue
            a=doc['accessors'][pr['attributes']['POSITION']]
            v=doc['bufferViews'][a['bufferView']]
            assert a['componentType']==5126 and a['type']=='VEC3'
            offset=28+n+v.get('byteOffset',0)+a.get('byteOffset',0)
            for i in range(a['count']):
                yield struct.unpack_from('<3f',raw,offset+i*v.get('byteStride',12))
    body=next(n for n in doc['nodes'] if n['name']=='body')
    assert body['translation']==[0,0,0]
    # Each glazed body opening spans a separate interval in the side projection.
    # The glass is a triangle fan. Its perimeter contains no vertices mid-span,
    # so group triangle extents, not individual points.
    def spans(node):
        for pr in doc['meshes'][node['mesh']]['primitives']:
            if doc['materials'][pr['material']]['name']!='glass':continue
            verts=list(glass(node))
            a=doc['accessors'][pr['indices']]
            v=doc['bufferViews'][a['bufferView']]
            offset=28+n+v.get('byteOffset',0)+a.get('byteOffset',0)
            idx=struct.unpack_from('<'+str(a['count'])+{5123:'H',5125:'I'}[a['componentType']],raw,offset)
            for i in range(0,len(idx),3):
                xyz=[verts[j] for j in idx[i:i+3]]
                if min(x*direction for x,y,z in xyz) < spec['width']/2-.19:continue
                zz=[z for x,y,z in xyz]
                yield min(zz),max(zz)
    windows=[]
    for a,b in sorted(spans(body)):
        if not windows or a>windows[-1][1]+.002:
            windows.append([a,b])
        else:
            windows[-1][1]=max(windows[-1][1],b)
    windows=[[round(a,6),round(b,6)] for a,b in windows if b-a>.15]
    signs=[node['translation'][2] for node in doc['nodes']
           if node['name'].startswith('sign_side_destination') and node['translation'][0]*direction>0]
    assert len(set(signs))==1,(code,signs)
    centers=spec.get('doorCentres',{}).get(side,spec['doors'])
    leaves=[node for node in doc['nodes'] if node['name'].startswith('door_'+side)]
    assert len(leaves)==2*len(centers)
    for i,z in enumerate(centers):
        assert abs(sum(obj['translation'][2] for obj in leaves[2*i:2*i+2])/2-z)<.0001
    # Measure along the pane, including the inward slope above the waist.
    xs,ys,zs=zip(*glass(leaves[0]))
    pane_height=math.hypot(max(xs)-min(xs),max(ys)-min(ys))
    # Preserve the door row exactly as exported. Rounding each seam to a
    # millimeter before subtraction changes the nominal inter-door distance.
    return dict(centers=centers,side=side,
                widths=[round(b-a,6) for a,b in windows],windows=windows,
                sign=round(signs[0],6),leaf=[round(max(zs)-min(zs),6),round(pane_height,6)],
                length=spec['length'],width=spec['width'],thresholdWidth=spec.get('thresholdWidth'),
                opening=spec['doorWidth'])

SIDE_PHOTOS=json.loads((HERE/'side-photos.json').read_text())

# Native pixels, read left to right on the unmirrored NYCT scans. Each entry
# contains the elevation extent, doorway midpoints, body-window midpoints
# (including a cab sash) and, when legible, the signed window. The center of
# a double door is the seam. Where printed, a dimension overrides pixel scale.
SHEETS={
 'R62': {'cab':((860,229,1869,548),[1053,1362,1672],[923,1203,1514,1805],1514)},
 'R62A':{'cab':((848,310,2009,704),[1069,1425,1782],[921,1243,1600,1936],1600)},
 'R68': {'cab':((722,254,2080,768),[934,1240,1549,1857],[795,1088,1396,1703,2003],1088)},
 'R68A':{'cab':((745,258,2077,638),[959,1259,1559,1859],[823,1108,1409,1709,2002],1108)},
 'R46': {'cab':((1075,195,1798,380),[1175,1339,1504,1669],[1257,1423,1587,1752],None),
         'coach':((353,184,1072,364),[455,620,785,950],[537,702,868],None)},
 'R142':{'cab':((1094,287,1846,534),[1212,1451,1689],[1332,1563,1789],1563),
         'coach':((281,285,1033,532),[399,637,876],[517,756,975],756)},
 'R142A':{'cab':((1023,229,1746,417),[1135,1363,1592],[1250,1470,1688],1470),
          'coach':((245,230,965,418),[356,584,813],[470,697,908],697)},
 'R143':{'cab':((295,209,1044,386),[424,600,776,951],[349,512,689,863],512),
         'coach':((1047,224,1797,399),[1147,1329,1513,1696],[1238,1422,1605],1238)},
 'R160':{'cab':((254,225,1033,410),[388,569,751,932],[310,478,660,842],478),
         'coach':((1035,234,1810,421),[1135,1325,1514,1704],[1230,1419,1608],1230)}
}
# Single elevations on older sheets are the same comparison reference for
# both models. No separate modern coach elevation is implied.
PROXY={'R188':'R142A','R160':'R160','R160A':'R160','R160B':'R160'}
def scan_for(code):
    base=PROXY.get(code,code)
    return base if base in SHEETS else None

def scan_file(code):
    return SCAN_DIR/f'sheet-{code.lower()}.jpg'

def sheetdata(code,kind):
    source=scan_for(code)
    if not source:return None
    sheet=SHEETS[source]
    crop,doors,windows,sign=sheet.get(kind,sheet['cab'])
    left,top,right,bottom=crop
    u=lambda p:round((p-left)/(right-left),5)
    return dict(rect=crop,doors=list(map(u,doors)),windows=list(map(u,windows)),
                sign=u(sign) if sign else None,shared=len(sheet)==1,
                name=source,proxy=code=='R188',url=BLUEPRINT.format(source.lower()))

# A pitch here is the center-to-center step between adjacent door pairs.
# R142/R143/R160 pitches are visual checks on the respective side views.
# Distances in the GLB are independent of any reference estimate.
PITCHES={'R62':(189,'15 ft 9 in'),'R62A':(189,'15 ft 9 in'),
         'R46':(218.25,'18 ft 2¼ in'),'R68':(218.25,'18 ft 2¼ in'),'R68A':(218.25,'18 ft 2¼ in')}

def meters(value):
    return f'{value:.6f}'.rstrip('0').rstrip('.')+' m'

def pitch(code,model,kind='cab'):
    # The first interval from the No. 1 end is the dimension labeled on
    # the R62 and R68 sheets. Scaled estimates use the mean over all bays.
    centers=model['centers']
    name=scan_for(code)
    if name in PITCHES:
        step=centers[1]-centers[0]
        inches,us=PITCHES[name]
        real=inches*.0254
        diff=round((step-real)*1000,3)
        return dict(real=meters(real),basis=us+' on sheet',model=meters(step),
                    delta=f'{diff:+g} mm' if diff else '0 mm',method='Printed')
    step=(centers[-1]-centers[0])/(len(centers)-1)
    if name:
        rect,doors,_,_=SHEETS[name][kind]
        extent={'R142':616,'R142A':616,'R143':722.5,'R160':722.5}[name]*.0254
        est=(doors[-1]-doors[0])/(len(doors)-1)*extent/(rect[2]-rect[0])
        delta='< 0.05 m' if abs(step-est)<.05 else f'≈ {step-est:+.1f} m'
        return dict(real=f'≈ {est:.1f} m',basis='Scaled from '+name+(' A car' if kind=='cab' else ' B car'),model=meters(step),
                    delta='Proxy' if code=='R188' else delta,method='Proxy' if code=='R188' else 'Scaled')
    return dict(real='Unverified',basis='Photo only',model=meters(step),delta='Unknown',method='Photo')

def combined_photos(code):
    return [photo(p) for p in PHOTOS[code]+SIDE_PHOTOS.get(code,[])]

SIDE_CHOICE={'R62':('R62',0),'R62A':('R62A',2),'R142A':('R142A',0),'R142':('R142',0),
    'R188':('R188',0),'R46':('R46',2),'R68':('R68',2),'R68A':('R68A',0),'R143':('R143',0),
    'R160':('R160A',3),'R160A':('R160A',3),'R160B':('R160B',3),
    'R179':('R179',3),'R211A':('R211A',4),'R211T':('R211T',3),'R211S':('R211S',3)}

def side_photo(code):
    key,i=SIDE_CHOICE[code]
    return combined_photos(key)[i]

# The comparisons describe this export. The archive is historical and some
# sheets depict as-built cars. Keep the scope of each photo observation clear.
IRT=(
 'The A car has a narrow operator sash, two large passenger windows and a solid panel beyond the last door. The sign sits in the large window nearest the cab on this side.',
 'The B car has one narrow sash and two passenger windows on each side. The narrow sash and the longer end bay change ends on the opposite wall. The door centers are estimates from the R142 and R142A drawings.')
SMEE=(
 'Two narrow end sashes flank the two large passenger windows. The model uses the printed 15 ft 9 in door spacing and allows for the one-inch difference between the end margins.',
 'The coach retains both narrow sashes. On this side the rollsign sits over the large window between the middle doorway and the No. 1 end. The sheet gives one elevation for both comparisons.')
LONG=(
 'Two narrow sashes flank three wide windows. The model repeats the printed outer door interval about the car center. The sheet leaves the middle interval unlabeled, so the end margins are approximate.',
 'The rollsign sits over the first large window from the left in this view. The coach and cab car share the same five-window pattern. The drawing shows only one elevation.')
NEW=(
 'The cab has a narrow sash ahead of the first door. Three large windows follow, with the sign over the first. The solid rear panel carries the number and roundel. Door positions are estimated from the A car drawings.',
 'The coach has three large windows and solid end panels. Its four doors have wider spacing than on the cab car. The model centers the row using the B car drawings as a guide.')
NOTES={
 'R62': (*SMEE,'Compare the narrow end sashes with the wide passenger windows. The drawing shows the original side layout before cars were linked into sets.'),
 'R62A': (*SMEE,'The green local ring around the 6 is a later addition. The two stacked terminal rolls remain in the same passenger window.'),
 'R142': (*IRT,'At East 180 St the cab faces left in the photograph and right in the drawing. In both views the flag is just to the left of the signed window.'),
 'R142A': (*IRT,'The 4 train faces right in both views. Follow the blank panel after the leftmost door and the small cab window at the opposite end.'),
 'R188': ('The cab car uses the R142A layout. A narrow cab sash and two large passenger windows make up the side glazing. The post beyond the last door is solid.',
          'The intermediate cars in the curve show a narrow window at one end and a solid panel at the other. The B and C cars share the same modeled coach, with staggered doors.',
          'The R142A drawing serves as a proxy. The Queensboro Plaza photograph supports the window sequence, but its perspective cannot establish R188 door spacing.'),
 'R46':('The cab car has a small sash and three passenger windows. Its opposite end is solid. The model uses the dimension across the coupling to place the first door of the A car relative to the B car.',
        'Three large windows sit between four door pairs. Both ends are solid. The inner door seams on the B car drawing are 10 ft 6¾ in and 7 ft 7½ in from the center, so the door row sits off center.',
        'The drawing predates the electronic sign. The W train photo shows the yellow LCD across the upper part of a passenger window.'),
 'R68':(*LONG,'Look for the vertical divider in the window below the W rollsign. The R68A has a clear pane in this position.'),
 'R68A':(*LONG,'The R68A has a single pane below the blind. Both 75 ft R68 drawings place the blind between the first two doors from the left.'),
 'R143':(*NEW,'The L train photo shows the number and logo beyond the last door. The first large window carries the destination.'),
 'R160A':(*NEW,'Car 9185 provides a nearly straight view of the coach. Both number plates sit on solid panels. The flag sits beside the first passenger window.'),
 'R160B':(*NEW,'On car 8822, read from the operator window at left toward the blank panel at right. The sign sits between doors one and two.'),
 'R160':(*NEW,'The refurbishment changes the interior. The model retains the same window and door positions as the stock versions. Car 9185 shows the shared coach body.'),
 'R179':('The Z train faces right in the photo and left in the model. Count the narrow cab sash and three large windows. The model estimates cab door spacing from the R160 family.',
          'The coach has three passenger windows and two solid ends. Car 3014 shows a solid panel at a cab car’s non-driving end. A full coach side view remains unverified.',
          'The window on the flat end of 3014 faces along the track. Count only the glass in the side wall. The photograph confirms the near end and leaves the far end less certain.'),
 'R211A':('Four wide openings flank three narrower passenger windows. The cab sash has a horizontal divider. The door glass aligns with the passenger windows. The two indicator strips sit on the inside jambs.',
           'Look between 4122 and 4123. Solid panels flank the connection. The model leaves the coach ends clear of side windows and uses an estimated, evenly spaced door row.',
           'The glass visible through the open doorway belongs to the opposite doors. The separate window facing the next car sits in the end wall.'),
 'R211T':('On 4054 the number and logo sit between the first door and the large window. Look for the horizontal meeting rail across the cab sash. The cab layout follows the R211A.',
           'On 4044 the number and flag occupy solid metal between the door and the bellows. The coach has three side windows. Both end bays open into the gangway.',
           'The exterior bellows and the interior lining are separate features. Compare the exterior photograph here with the two interior gangway treatments on the photo page.'),
 'R211S':('The Jefferson Av photo shows a narrow cab window ahead of the first door. The visible car has four door pairs and three main side windows. Check the metal panel at the join.',
           'The coach uses the R211A arrangement of three windows and solid end panels. The view along the train is too oblique to measure the end panels reliably.',
           'The SI side display occupies the top of a passenger window. Use the launch photo for its proportions. The side photograph supports a visual check of the door pattern only.')
}

def door_spec(code):
    inches=54 if code in ('R142','R142A','R188') else 58 if code.startswith('R211') else 50
    count=3 if code in ('R62','R62A','R142','R142A','R188') else 4
    if code in ('R179','R188') or code.startswith('R211'):
        source=SOURCES['r211spec' if code.startswith('R211') else code.lower()][1]
    else:
        source=BLUEPRINT.format(scan_for(code).lower())
    return dict(pairs=count,inches=inches,mm=round(inches*25.4,1),url=source)

def layout(code):
    cab,coach=[geometry(code,k) for k in ['cab','coach']]
    return dict(cab=cab,coach=coach,scan=scan_for(code),doorSpec=door_spec(code),
                reference={kind:sheetdata(code,kind) for kind in ['cab','coach']},
                pitch=pitch(code,cab),coachPitch=pitch(code,coach,'coach'),notes=NOTES[code],example=side_photo(code)['filename'])

PHOTO_NOTES={
 'R62':'The end view down the 3 train shows warm molded buckets in continuous rows. Check the curved center armrest and the paired poles at the seat edge.',
 'R62A':'The green local ring surrounds the 6 on the real rollsign. Compare the two stacked terminal rolls and the space left for the route disc.',
 'R142':'The photographed strip carries both the 2 and the 5. The simulator loads one route at a time. Check the fixed station labels separately from the stop lamps.',
 'R142A':'Both signs put the amber route number beside the destination. The photograph also shows the size of the clear passenger window below the display.',
 'R188':'The green local ring surrounds the amber 7. Look for the flag alongside the signed window. Express trips use a red diamond.',
 'R46':'Compare the tall route cell and the narrow band of yellow LCD segments in the W photograph. The interior view shows the same mounting height above the seats.',
 'R68':'The W roll uses two terminal strips and a separate route disc. A vertical bar crosses the glazed area. Check the mounting position on the next page.',
 'R68A':'Use the open space above the seat backs to locate the horizontal rails. The model places transverse pairs beside a row of longitudinal seats.',
 'R143':'The L and J/Z strip in the photograph is a later route insert. Compare the two printed groups with the single route in the simulator.',
 'R160A':'The photographed R train uses the same type of FIND case. Compare the separate route screen with the amber stops to its right. The N train interior is a family example.',
 'R160B':'The yard view shows the car ends and the gap between two units. Look at the position of the small cab window relative to the first passenger door.',
 'R160':'Compare the three-way yellow post and the end of the blue bench. In the model, a fixed steel rail runs above the front edge of each bench.',
 'R179':'The photograph shows the white lettering and red diagonal route line. Check the relative size of the left screen and the uneven spacing between stop names.',
 'R211A':'The display in car 4122 shows a route list. The model also has a separate aisle message board. The two display types have different jobs and proportions.',
 'R211T':'Compare the accordion folds on 4057 with the smooth shell on 4043. The model follows the folded treatment. The exterior bellows appear on the layout page.',
 'R211S':'The express train shows SI inside a red diamond. The model view is a local example. The launch photograph above shows how the cab looks under station lighting.'
}

@lru_cache(maxsize=36)
def elevation(code,kind,fmt="JPEG"):
    img=Image.open(SIDE_DIR/f'{code}-{kind}.png').convert('RGBA')
    sheet=Image.new('RGB',img.size,'#eff1f2')
    sheet.paste(img,mask=img.getchannel('A'))
    buf=BytesIO()
    if fmt=='JPEG':
        sheet.save(buf,'JPEG',quality=94,subsampling=0)
    else:
        sheet.save(buf,'WEBP',quality=90,method=3)
    return buf.getvalue()

