"""Build a bookmarked reference from the NYC project renders and GLB metadata."""
from io import BytesIO
from pathlib import Path
from functools import lru_cache
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

from catalog import ART, SOURCES, fleet, photo_path, license_info, DETAIL, BLUEPRINT
from layouts import SHEETS, PHOTO_NOTES, scan_file, layout, side_photo, combined_photos, scan_for, elevation

W,H = 1000,720
L,R = 35,965
BLACK,WHITE,GRAY,RULE,LINK = '#111416','#FFFFFF','#485258','#bec4c7','#004DAE'
PAPER,SOFT = '#F7F7F4','#E5E9E9'
OUT = ART/'NYC-Rolling-Stock-Reference.pdf'
CARS = {row['code']:row for row in fleet()}
HEADS = ['Fleet index','Car lengths','Door layout','Cab contours','Seats and handrails','Passenger displays']
DATA = {code:layout(code) for code in CARS}
HEADS.insert(3,'Doors and windows')
PAGES = ['Cover',*HEADS,*(p for code in CARS for p in (code,code+' photos',code+' layout')),
         'R160 side views',*(code+' sheet' for code in SHEETS),'Sources and scope']
for name,idx,fallback in [('B',1,'Helvetica-Bold'),('R',0,'Helvetica'),('M',10,'Helvetica-Bold')]:
    face = Path('/System/Library/Fonts/HelveticaNeue.ttc')
    font = TTFont(name,str(face),subfontIndex=idx) if face.exists() else pdfmetrics.Font(name,fallback,'WinAnsiEncoding')
    pdfmetrics.registerFont(font)

def box(x,y,w,h,color):
    c.setFillColor(HexColor(color))
    c.rect(x,H-y-h,w,h,stroke=0,fill=1)

def line(x,y,u,v,color=RULE,t=.7):
    c.setStrokeColor(HexColor(color))
    c.setLineWidth(t)
    c.line(x,H-y,u,H-v)

def dot(x,y,r,color):
    c.setFillColor(HexColor(color))
    c.circle(x,H-y,r,stroke=0,fill=1)

def label(x,y,s,size=13,font='R',color=BLACK,align='left',width=None,link=None):
    w = pdfmetrics.stringWidth(s,font,size)
    if width is not None and w>width:
        size *= width/w
        w = width
    a = x - (w if align=='right' else w*.5 if align=='center' else 0)
    assert a>=-1 and a+w<=W+1 and 0<y<=H, (a,y,s)
    c.setFillColor(HexColor(color))
    c.setFont(font,size)
    c.drawString(a,H-y,s)
    if link:
        rect=(a,H-y-size*.32,a+w,H-y+size)
        if link.startswith('https://'):
            c.linkURL(link,rect,relative=0,thickness=0)
        else:
            c.linkRect('',link,rect,relative=0,thickness=0)
        line(a,y+2.8,a+w,y+2.8,color,.6)
    return w

def paragraph(x,y,w,txt,size=13.7,leading=18,limit=5,color=BLACK,font='R'):
    def split(size):
        lines = []
        row = ''
        for word in txt.split():
            s = (row+' '+word).strip()
            if pdfmetrics.stringWidth(s,font,size)>w and row:
                lines.append(row)
                row = word
            else:
                row = s
        return lines+[row]
    rows = split(size)
    while len(rows)>limit:
        size -= .2
        assert size>11, txt
        rows = split(size)
    for i,s in enumerate(rows):
        label(x,y+i*leading,s,size,font,color)
    return y+leading*(len(rows)-1)

def route(d,x,y,r):
    dot(x,y,r,d['color'])
    glyph = d['line']
    size = r*(1.46 if len(glyph)==1 else 1.03)
    label(x,y+size*.36,glyph,size,'B',BLACK if glyph=='N' else WHITE,'center')

def link(x,y,title,url,size=12.7,width=210):
    n = label(x,y,title,size,'M',LINK,width=width-14,link=url)
    a,b=x+n+5,y-size*.15
    line(a,b,a+6,b-6,LINK,1.1)
    line(a+6,b-6,a+6,b-1,LINK,1.1)
    line(a+6,b-6,a+1,b-6,LINK,1.1)

@lru_cache(maxsize=6)
def jpg(path):
    with Image.open(path) as im:
        stream=BytesIO()
        im.convert('RGB').save(stream,format='JPEG',quality=93,subsampling=0)
        stream.seek(0)
    return ImageReader(stream)

def image(path,x,y,w,h,cover=True,anchor=.5,exact=False):
    img=ImageReader(str(path)) if exact else jpg(path)
    pw,ph=img.getSize()
    factor=(max if cover else min)(w/pw,h/ph)
    a,b=pw*factor,ph*factor
    c.saveState()
    p=c.beginPath()
    p.rect(x,H-y-h,w,h)
    c.clipPath(p,stroke=0)
    c.drawImage(img,x+(w-a)/2,H-y-h+(h-b)*(1-anchor),a,b)
    c.restoreState()

def shot(code,view,x,y,w,h,**kw):
    path=ART/'nyc-renders'/f'{code}-{view}.png'
    if view in ('front','coach','cab','open') or not path.exists():
        path=ART/'nyc-fleet'/path.name
    image(path,x,y,w,h,**kw)

def sign(code,key,x,y,w,h):
    image(ART/'nyc-review-signs'/f'{code}-{key}.png',x,y,w,h,False,exact=True)

def strip(code,x,y,w):
    h=w/8
    sign(code,'strip_map',x,y,h*2,h)
    sign(code,'display_door',x+h*2,y,h*6,h)

def page(key,section=None):
    n=PAGES.index(key)+1
    assert n==c.getPageNumber(), (key,n,c.getPageNumber())
    c.bookmarkPage(key)
    c.addOutlineEntry(key if key not in CARS else key+' / '+CARS[key]['title'],key,level=0)
    if n==1:
        return
    box(0,0,W,H,PAPER)
    line(L,28,R,28,BLACK,4)
    label(L,51,'NYC Subway Sim',15,'B')
    label(296,51,section or 'Rolling stock reference',13,'M',GRAY)
    if n!=2:
        label(895,51,'Index',13,'M',LINK,'right',link='Fleet index')
    label(R,51,f'{n:02d}',17,'B',BLACK,'right')
    line(L,674,R,674,BLACK,1)
    label(L,698,'Rolling stock reference',12,'B',link='Cover')
    label(296,698,'Simulator models    /    13 Dec 2026',12,'R',GRAY)
    label(R,698,key,12,'M',GRAY,'right')
    if key in HEADS or key=='Sources and scope':
        label(L,116,key,48,'B')

def cover():
    page('Cover')
    box(0,0,W,H,'#0C0D0E')
    image(ART/'NYC-Subway-Fleet.png',0,213,W,392)
    line(L,34,R,34,WHITE,5)
    label(L,68,'NYC Subway Sim',24,'B',WHITE)
    label(R,67,'Design reference     /     December 2026',17,'M',WHITE,'right')
    label(L-4,181,'Rolling stock',108,'B',WHITE)
    line(L,627,R,627,WHITE,1)
    label(L,656,'16 configurations    /    57 photographs    /    9 NYCT drawings',20,'B',WHITE)
    label(L,685,'Doors and windows, cab shapes, interiors and passenger displays',16,'R','#E0E3E5')
    label(R,672,'Open index',18,'B','#FFCB31','right',link='Fleet index')
    c.showPage()

def index():
    page('Fleet index')
    label(R,112,'Open all nine NYCT sheets',14,'M',LINK,'right',link='R62 sheet')
    xcols=[L,82,159,266,441,519,602,724,862]
    titles=['Page','Model','Example','Fit or builder','Pitch','Body width','Doors / side','Display','Compare']
    for x,t in zip(xcols,titles):
        label(x,151,t,12,'B',GRAY)
    for i,(key,d) in enumerate(CARS.items()):
        y=175+25.5*i
        s=d['cab']
        line(L,y-16,R,y-16,BLACK if i in (0,5,8,13,15) else RULE,1.2 if i in (0,5,8,13,15) else .55)
        label(L,y,f'{PAGES.index(key)+1:02d}',13,'M',GRAY)
        label(xcols[1],y,key,14.3,'B',LINK,link=key)
        route(d,xcols[2]+10,y-4.5,10.1)
        label(xcols[2]+30,y,'SIR' if key=='R211S' else d['group'],11.7,'M',GRAY)
        label(xcols[3],y,d['title'],13.0,'M',width=165)
        label(xcols[4],y,f"{s['length']:.4f} m",13.4)
        label(xcols[5],y,f"{s['width']:.3f} m",13.4)
        label(xcols[6],y,f"{len(s['doors'])} x {s['doorWidth']:.3f} m",13.4)
        label(xcols[7],y,d['display'],13.2)
        label(862,y,'Photos',12,'M',LINK,link=key+' photos')
        label(965,y,'Layout',12,'M',LINK,'right',link=key+' layout')
    line(L,569,R,569,BLACK,1.2)
    label(L,592,'Pitch measures the distance between adjacent car centers. Body width excludes projecting thresholds. Each route symbol shows a sample trip.',12.5,'R',GRAY,width=930)
    for j,key in enumerate([*HEADS[1:],'Sources and scope']):
        x=L+j*135
        label(x,627,f'{PAGES.index(key)+1:02d}',13,'B')
        label(x,648,key,12.7,'M',LINK,width=126,link=key)
    c.showPage()

def scale():
    page('Car lengths','Dimensions   /   01')
    a,b=CARS['R188']['cab'],CARS['R179']['cab']
    paragraph(480,87,485,f"All three cab cars share one projection. The R188 has a {b['length']-a['length']:.3f} m shorter pitch and a {1000*(b['width']-a['width']):.0f} mm narrower body than the R179.",14.5,19,3,GRAY)
    image(ART/'NYC-Car-Lengths.png',L,137,R-L,479,False)
    paragraph(L,637,923,'The R46, R68 and R68A use a 22.860 m pitch. Their drawings show 74 ft 8½ in over the anticlimbers and a 3½ in gap between cars. The A Division models have three passenger openings per side. The larger cars have four.',13.8,18,2)
    c.showPage()


def plan(d,kind,x,y,k):
    m=d[kind]
    w,h=m['length']*k,m['width']*k
    opening=m['doorWidth']*k
    mid=x+w/2
    box(x,y,w,h,SOFT)
    if kind=='cab':
        box(x,y,1.4*k,h,'#C1CBD1')
        label(x+k*.7,y+h*.56,'Cab',min(k*.46,13),'B',GRAY,'center')
    # Looking along -Z toward the left of the page, the left wall is below.
    for side,v in [('R',y),('L',y+h)]:
        label(x-8,v+3,side,10.5,'B',GRAY,'right')
        line(x,v,x+w,v,BLACK,1.2)
        for z in m.get('doorCentres',{}).get(side,m['doors']):
            center=mid+z*k
            box(center-opening/2,v-2.8,opening,5.6,d['color'])
            line(center,v-3,center,v+3,WHITE,.9)
    for p in (x,x+w):
        line(p,y,p,y+h,BLACK,1)
    line(mid,y-4,mid,y+h+4,'#627076',.8)
    return y+h

def door_layout():
    page('Door layout','Simulator floor plans   /   02')
    paragraph(490,85,474,'Overhead views share a common scale. The cab end points left. Colored segments show the full opening of each pair of doors.',14,18,3,GRAY)
    data=[('R62','coach','R62 and R62A','The end margins differ by one inch.'),
          ('R142','cab','R142 family / Cab','Both sides shift toward the rear.'),
          ('R142','coach','R142 family / Coach','The left row mirrors the right.'),
          ('R160','cab','R143 and R160 / Cab','The cab needs a longer first bay.'),
          ('R160','coach','R143 and R160 / Coach','A centered row gives wider intervals.'),
          ('R46','coach','R46','The row sits off center on both cars.'),
          ('R68','coach','R68 and R68A','The model repeats the outer interval.')]
    for i,(key,kind,title,sub) in enumerate(data):
        y=141+65*i
        line(L,y-2,R,y-2)
        d=CARS[key]
        m=d[kind]
        label(L,y+17,title,15.5,'B')
        label(L,y+34,sub,12.2,'R',GRAY,width=302)
        k=17.8
        plan(d,kind,406,y+30-m['width']*k/2,k)
        row=m.get('doorCentres',{}).get('L',m['doors'])
        prefix='Left    ' if 'doorCentres' in m else ''
        label(L,y+51,prefix+'  /  '.join(f'{n:+.6f}'.rstrip('0').rstrip('.') if n else '0' for n in row)+' m',11.9,'M',GRAY,width=330)
    line(L,597,R,597,BLACK,1.1)
    label(L,621,'Reading the plan',15.5,'B')
    paragraph(247,621,715,'Offsets start at the car center. Each leaf slides half the opening width. Turning a car around reverses the offsets and swaps the walls. The R142 family, R143 and R160 positions are visual estimates. The R188 uses the R142A layout.',13.5,17,3)
    c.showPage()

def contours():
    page('Cab contours','A Division   /   R142 family')
    paragraph(492,83,472,'Start at the silver frame above the door. The center stays flat while the windshield planes angle back toward the corners.',14.4,19,3,GRAY)
    for j,(code,edge,sz) in enumerate([('R142',27,905),('R142A',22,714),('R188',22,714)]):
        d=CARS[code]
        x=L+j*315
        shot(code,'front',x,142,300,302)
        route(d,x+12,471,12)
        label(x+33,477,code,20,'B')
        label(x+300,476,f"{d['cab']['width']:.3f} m wide",13.5,'M',GRAY,'right')
        # Plan section from IrtCab.face_depth in ends.py, same horizontal
        # and longitudinal scale. Use the nominal seam as the zero plane.
        k=105
        half=(d['cab']['width']/2-.058)*k
        jmb=.494*k
        line(x+6,514,x+294,514,RULE,1)
        points=[(-half,edge),(-jmb,185),(jmb,185),(half,edge)]
        for (a,b),(u,v) in zip(points,points[1:]):
            line(x+150+a,514+b*k/1000,x+150+u,514+v*k/1000,BLACK,2.6)
        for a in (-jmb,jmb):
            dot(x+150+a,514+185*k/1000,3.9,d['color'])
        label(x,558,f'{185-edge} mm setback',13.5,'B')
        label(x+300,558,f'{sz} mm door glass',13.5,'M',GRAY,'right')
    line(L,580,R,580,BLACK,1.1)
    for x,title,detail in [(L,'Two folds','The dots mark the two bends in plan, 494 mm either side of center. Setback measures the depth from the center plane to the outer edge.'),
              (350,'Center window','The R142 opening extends lower. The R142A and R188 share a shorter pane. The dimensions above describe the glass height.'),
              (665,'What to verify','Compare the red pods, the upper edge of each windshield and the sill in side light. The fold angles and window sizes are model estimates.')]:
        label(x,605,title,15,'B')
        paragraph(x,625,299,detail,12.7,15,3)
    c.showPage()

def seats():
    page('Seats and handrails','Passenger compartment   /   01')
    paragraph(597,84,366,'Follow the aisle post up to the crossbar, then trace the rail toward the next door.',14,19,3,GRAY)
    for i,(code,view,title,detail) in enumerate([
        ('R62','interior','R62  /  Longitudinal buckets','The center armrest separates two groups of four. Two straight posts connect to overhead crossbars in each long bay.'),
        ('R68','interior','R68  /  Transverse pairs','Pairs face along the car. Three seats face the aisle at each side of the pair. The open guard rails reveal the seat backs.'),
        ('R160','seat','R160  /  Three-way split','Three grips branch from the yellow post at 120-degree intervals and rejoin below the paired overhead rails.'),
        ('R211T','accessible','R211T  /  Folding bay','A folding pair creates wheelchair space beside the door. The center poles elsewhere in the car have two oval grips on a shared spine.')]):
        x=L+i%2*471
        y=137+267*(i//2)
        shot(code,view,x,y,459,180,anchor=.58)
        label(x,y+202,title,16.5,'B')
        paragraph(x,y+222,452,detail,13,16,3)
    c.showPage()

def displays():
    page('Passenger displays','Passenger compartment   /   02')
    paragraph(605,85,357,'Sample graphics from the simulator. Read the side destination at left and the interior panel at right.',13.5,18,3,GRAY)
    for j,(key,title,explain) in enumerate([
        ('R62A','Rollsign','The green ring marks local service. The paper card carries the station names.'),
        ('R46','Side LCD','The LCD uses dark characters on yellow. The interior map stays on paper.'),
        ('R142','Strip map','Fixed station names sit above lamps. The next stop flashes while moving.'),
        ('R160A','FIND','Ten upcoming stops remain visible. Five later stops cycle in the last section.'),
        ('R179','FIND','White station text and a larger route panel distinguish this version.'),
        ('R211A','Color LCD','Route, destination and next stop update on the same screen above each door.')]):
        y=139+88*j
        line(L,y-4,R,y-4)
        label(L,y+18,key+'   /   '+title,15.2,'B')
        paragraph(L,y+37,226,explain,12.5,14.3,3,GRAY)
        sign(key,'sign_side_destination',280,y+15,186,46.5)
        strip(key,491,y+9,474)
    c.showPage()


def car_page(d):
    code=d['code']
    m=d['cab']
    page(code,'   /   '.join(dict.fromkeys([d['group'],d['title']])))
    route(d,60,93,24)
    label(96,112,code,52,'B')
    for x,(title,value) in zip((296,429,550,674,795),[
            ('Car pitch',f"{m['length']:.4f} m"),
            ('Body width',f"{m['width']:.3f} m"),
            ('Roof height',f"{m['height']:.3f} m"),
            ('Floor height',f"{m['floor']:.3f} m"),
            ('Openings per side',f"{len(m['doors'])} x {m['doorWidth']:.3f} m")]):
        label(x,85,title,12.2,'M',GRAY)
        label(x,111,value,20,'B')
    shot(code,'exterior',L,132,459,255)
    shot(code,'interior',506,132,459,255)
    for j,(head,key) in enumerate([('Body and cab','body'),('Seating and rails','interior'),(d['display'],'signs')]):
        x=35+314*j
        label(x,414,head,18,'B')
        paragraph(x,436,300,d[key],13.15,16.7,5)
    line(L,520,R,520)
    # The left two inserts have separate UVs and one shared bezel.
    strip(code,L,538,438)
    label(495,549,'Model notes',14,'B')
    paragraph(495,569,470,d['limits'],12.8,16,3,GRAY)
    line(L,617,R,617)
    label(L,643,'Photos',13,'B',LINK,link=code+' photos')
    for x,t in zip((108,316,520),d['photos']):
        link(x,643,t['label'],t['url'],12.8,195)
    label(R,643,'Compare doors and windows',13,'B',LINK,'right',link=code+' layout')
    c.showPage()

def sources():
    page('Sources and scope')
    label(L,156,'How to read the guide',21,'B')
    paragraph(L,184,437,'Each model page leads to photographs and a side comparison. Photo captions link to the original Wikimedia Commons records and licenses. The nine original car sheets come from NYCT via nycsubway.org. Routes and rebuilds vary.',14.2,19,5)
    label(L,292,'What the numbers mean',21,'B')
    paragraph(L,320,431,'The car files supply pitch, body width, roof and floor heights, door centers and opening widths. Heights start at the top of the rail. The platform edge follows the width over the thresholds, which may exceed the body width.',14.2,19,5)
    paragraph(L,416,431,'The R179 roof and cab door layout follow the R160. The R188 uses the R142A plan. R211 spacing remains provisional. Fold angles, trim, seat colors and hardware positions are visual estimates.',14.2,19,5)
    label(L,539,'Which fleet is shown',21,'B')
    paragraph(L,567,431,'The guide covers the 16 project configurations. R160 represents a refurbishment. R160A and R160B show factory-style interiors. R211S belongs to Staten Island Railway. Live service assignments can change.',14.2,19,5)
    for i,(topic,keys) in enumerate([
        ('Dimensions and inventory',['loading','stock','archive']),
        ('Design and passenger information',['irt','bmt','r211']),
        ('Fleet details and signs',['sir','r188','r179','r211spec','color'])]):
        y=(156,297,448)[i]
        label(518,y,topic,19,'B')
        for j,k in enumerate(keys):
            link(518,y+29+j*27,*SOURCES[k],14.1,440)
    label(518,638,'Open the drawing appendix',13,'B',LINK,link='R62 sheet')
    label(728,638,'Door spacing and sources',13,'B',LINK,link='Doors and windows')
    c.showPage()

def build():
    global c
    ART.mkdir(exist_ok=True)
    dest=OUT.with_suffix('.pdf.tmp')
    c=canvas.Canvas(str(dest),pagesize=(W,H),pageCompression=1)
    c.setTitle('NYC Subway Sim | Rolling stock reference')
    c.setAuthor('NYC Subway Sim')
    c.setSubject('NYCT drawings, photographs and simulator comparisons of doors, windows, cabs and interiors')
    cover()
    index()
    scale()
    door_layout()
    differences()
    contours()
    seats()
    displays()
    for d in CARS.values():
        car_page(d)
        photo_page(d)
        layout_page(d)
    r160_proof()
    for key in SHEETS:
        appendix(key)
    sources()
    assert c.getPageNumber()==len(PAGES)+1
    c.save()
    dest.replace(OUT)
    print(OUT,len(PAGES),'pages')

TEAL='#006F73'
ORANGE='#AB3E0C'

def differences():
    page('Doors and windows','Sheet and model comparison   /   03')
    paragraph(556,83,409,'Compare the spacing between door seams for cab cars and coaches separately. Select a class to see the original drawing or photograph beside each model.',13.5,17,3,GRAY)
    x=[L,114,206,295,389,486,581,692,812]
    for u,h in zip(x,['Class','Source','Cab ref.','Cab model','Coach ref.','Coach model','Cab windows','Coach windows','Drawing or photo']):
        label(u,151,h,12,'B',GRAY)
    for i,k in enumerate(CARS):
        y=175+23.25*i
        data=DATA[k]
        p,q=data['pitch'],data['coachPitch']
        line(L,y-16,R,y-16,BLACK if i in (0,5,8,13,15) else RULE,1 if i in (0,5,8,13,15) else .5)
        label(L,y,k,13.3,'B',LINK,link=k+' layout')
        for j,s in enumerate([p['method'],p['real'],p['model'],q['real'],q['model']]):
            label(x[j+1],y,s,13.3,'M' if j in (2,4) else 'R',width=x[j+2]-x[j+1]-6)
        for j,kind in enumerate(['cab','coach']):
            rec=data['reference'][kind]
            count=str(len(rec['windows'])) if rec else '?'
            if k=='R179' and kind=='cab':count='4†'
            if rec and rec['shared'] and kind=='coach':count+='*'
            label(x[j+6],y,count+'  /  '+str(len(data[kind]['windows'])),13.3,'M')
        if data['scan']:
            label(x[8],y,data['scan']+' sheet',12.7,'M',LINK,link=data['scan']+' sheet')
        else:
            label(x[8],y,side_photo(k)['label'],12.7,'M',LINK,link=k+' layout',width=153)
    line(L,538,R,538,BLACK,1.2)
    for j,(head,txt) in enumerate([
        ('What counts as a window','Read reference / model. Count one window per side frame, including the cab sash. Exclude door glass and end walls. * One sheet view serves both models. † Counted from the Z train photo.'),
        ('Reading the measurements','Printed values refer to a labeled door interval. Scaled spacing uses the first and last seams and the length marked on each drawing. The model values show the chosen geometry. Scaled references are approximate.'),
        ('Where evidence is limited','R188 uses the R142A sheet as a proxy. The R179 and R211 photographs show details of the visible side only. A question mark means that the full window count has no matching sheet here.')]):
        a=L+314*j
        label(a,564,head,15.1,'B')
        paragraph(a,585,294,txt,12.6,15.3,6)
    c.showPage()

def subhead(code,section):
    page(code+' '+section,'Reference photographs' if section=='photos' else 'Doors and windows')
    route(CARS[code],55,91,19)
    label(87,105,code+'   /   '+('Photographs' if section=='photos' else 'Side layout'),36,'B')
    label(806,99,'Model',13.5,'M',LINK,'right',link=code)
    other,caption=(' layout','Doors and windows') if section=='photos' else (' photos','Photographs')
    label(R,99,caption,13.5,'M',LINK,'right',link=code+other)

def credit(p,x,y,w):
    license_name,url=license_info(p['license'])
    link(x,y,p['label'],p['url'],13.3,w-101)
    label(x+w,y,license_name,11.9,'M',LINK,'right',width=100,link=url)
    label(x,y+18,p['author'],11.9,'R',GRAY,width=w)

def photo_frame(p,x,y,w,h):
    box(x,y,w,h,'#E6E8E7')
    image(photo_path(p),x,y,w,h,False,exact=True)
    credit(p,x,y+h+18,w)

def photo_page(d):
    code=d['code']
    subhead(code,'photos')
    for x,p in zip((L,506),d['photos'][:2]):
        photo_frame(p,x,124,459,268)
    line(L,445,R,445,BLACK,1.1)
    photo_frame(d['photos'][2],L,460,306,162)
    view=DETAIL[code]
    x=352
    if view in ('map','side'):
        box(x,460,306,162,'#131618')
        if view=='side':
            sign(code,'sign_side_destination',x+4,504,298,74.5)
        else:
            strip(code,x+3,522,300)
    else:
        if code=='R160B':view='exterior'
        shot(code,view,x,460,306,162)
    title={'map':'Route display','side':'Destination sign','interior':'Interior','gangway':'Gangway','front':'Front','seat':'Seat bay','exterior':'Exterior'}[view]
    label(x,640,'Simulator   /   '+title,13.1,'B')
    label(x,658,'Sample service   /   '+d['line'],11.9,'R',GRAY)
    label(677,478,'What to compare',16,'B')
    paragraph(677,502,285,PHOTO_NOTES[code],13.4,17.4,8)
    c.showPage()

def data_image(raw,x,y,w,h):
    img=ImageReader(BytesIO(raw))
    iw,ih=img.getSize()
    scale=min(w/iw,h/ih)
    width,height=iw*scale,ih*scale
    c.drawImage(img,x+(w-width)/2,H-y-(h+height)/2,width,height)
    return x+(w-width)/2,width

def excerpt(rec,x,y,w,h):
    # Clip the PDF viewport to the unaltered source scan, reusing its XObject.
    img=ImageReader(str(scan_file(rec['name'])))
    iw,ih=img.getSize()
    a,b,u,v=rec['rect']
    scale=min(w/(u-a),h/(v-b))
    dx=x+(w-(u-a)*scale)*.5
    dy=y+(h-(v-b)*scale)*.5
    c.saveState()
    p=c.beginPath()
    p.rect(dx,H-dy-(v-b)*scale,(u-a)*scale,(v-b)*scale)
    c.clipPath(p,stroke=0)
    c.drawImage(img,dx-a*scale,H-dy-(ih-b)*scale,iw*scale,ih*scale)
    c.restoreState()
    return dx,(u-a)*scale

def marks(x,y,w,centers,color,windows,sign):
    line(x,y,x+w,y,RULE,.8)
    for u in centers:
        p=x+w*u
        line(p,y-4,p,y+4,color,2)
        dot(p,y,2.2,color)
    for v in windows:
        pos=x+w*v
        if sign is not None and abs(v-sign)<.01:
            c.saveState()
            c.translate(pos,H-y)
            c.rotate(45)
            c.setFillColor(HexColor(color))
            c.rect(-2.6,-2.6,5.2,5.2,stroke=0,fill=1)
            c.restoreState()
        else:
            dot(pos,y,2.0,color)

def center_marks(m):
    return sorted(.5+(1 if m['side']=='L' else -1)*z/m['length'] for z in m['centers'])

def layout_page(d):
    code=d['code']
    data=DATA[code]
    subhead(code,'layout')
    base=data['scan']
    pp,cp=data['pitch'],data['coachPitch']
    spacing=f"Model spacing    Cab   {pp['model']}    /    Coach   {cp['model']}"
    if base:
        subtitle='R142A proxy for R188' if code=='R188' else base+' drawing'
        label(L,137,subtitle+'    /    nycsubway.org',13,'B',LINK,link=base+' sheet')
        if pp['method']=='Printed':
            msg=pp['basis']+'    /    '+spacing
        else:
            msg='Scaled    A   '+pp['real']+'    B   '+cp['real']+'    /    '+spacing
        label(R,137,msg,13.5,'M',BLACK,'right',width=580)
    else:
        label(L,137,'Photographs    /    Actual spacing unverified',13,'B',GRAY)
        label(R,137,spacing,13,'M',BLACK,'right')
    for j,(kind,x) in enumerate([('cab',L),('coach',506)]):
        rec=data['reference'][kind]
        m=data[kind]
        title='Cab car' if j==0 else 'Coach'
        if not base:
            title+=' comparison'
        label(x,165,title,16.5,'B')
        if base:
            desc='Common elevation' if rec['shared'] else ('A car' if j==0 else 'B car')
            label(x+459,165,f"{desc}   /   {len(rec['doors'])} pairs   /   {data['doorSpec']['inches']} in opening   /   {len(rec['windows'])} windows",12.3,'M',TEAL,'right',width=344)
            box(x,176,459,134,WHITE)
            start,w=excerpt(rec,x,176,459,134)
            marks(start,317,w,rec['doors'],TEAL,rec['windows'],rec['sign'])
        else:
            choices={'R179':[0,3],'R211A':[3,4],'R211T':[4,3],'R211S':[3,4]}
            p=combined_photos(code)[choices[code][j]]
            label(x+459,165,p['label'],12.7,'M',LINK,'right',link=p['url'])
            box(x,174,459,146,SOFT)
            image(photo_path(p),x,174,459,146,False,exact=True)
            name,url=license_info(p['license'])
            label(x,334,p['author'],11.7,'R',GRAY,width=320)
            label(x+459,334,name,11.7,'M',LINK,'right',link=url)
        top=351 if not base else 342
        label(x,top,f"Simulator   /   {len(m['centers'])} pairs   /   {m['opening']*1000:.0f} mm opening",12.6,'B',ORANGE)
        label(x+459,top,str(len(m['widths']))+' body windows',12.6,'M',ORANGE,'right')
        box(x,top+7,459,116,'#eff1f2')
        a,w=data_image(elevation(code,kind),start if rec else x,top+7,w if rec else 459,116)
        norm=lambda z: .5+(1 if m['side']=='L' else -1)*z/m['length']
        marks(a,top+129,w,center_marks(m),ORANGE,[norm((l+r)*.5) for l,r in m['windows']],norm(m['sign']))
        paragraph(x,505,451,data['notes'][j],13.2,16.1,4)
    line(L,567,R,567,BLACK,1.2)
    label(L,590,'Photograph check',14.7,'B',LINK,link=code+' photos' if not code.startswith('R160') else 'R160 side views')
    paragraph(L,610,552,data['notes'][2],12.9,15.5,4)
    m=data['cab']
    label(616,590,'Model glass dimensions',13.5,'B')
    if base:
        label(L,661,'Vertical marks locate door centers. Dots mark body windows. A diamond marks the signed window.',11.4,'R',GRAY,width=550)
    else:
        spec=data['doorSpec']
        label(L,661,f"Class specifications    /    {spec['pairs']} paired doors per side    /    {spec['inches']} in clear opening",11.7,'M',LINK,link=spec['url'])
    a,b=m['leaf']
    label(616,611,f'Sliding leaf     {a*1000:.0f} × {b*1000:.0f} mm',12.9,'M')
    label(616,629,'Cab wall, left to right in this view (mm)',11.8,'R',GRAY)
    widths=m['widths'][::-1] if m['side']=='R' else m['widths']
    label(616,648,'    /    '.join(f'{v*1000:.0f}' for v in widths),13.2,'M')
    if code.startswith('R160'):
        label(965,664,'See cars 9185 and 8822',11.7,'M',LINK,'right',link='R160 side views')
    c.showPage()
def r160_proof():
    page('R160 side views','Production cars   /   R160')
    label(L,108,'R160 side views',43,'B')
    label(R,102,'Open the NYCT sheet',13.6,'M',LINK,'right',link='R160 sheet')
    for j,(code,kind,text) in enumerate([
        ('R160A','coach','On 9185, both outer doors sit beside solid number panels. Three passenger windows fill the intervening bays. Look for the flag and destination display together at the first large window.'),
        ('R160B','cab','On 8822 the operator sash is on the left and the rightmost number panel is solid. The first doorway sits farther from the cab end than on the coach. Perspective narrows the far end of the real car.')]):
        y=133+268*j
        line(L,y-6,R,y-6,BLACK,1.1)
        p=side_photo(code)
        photo_frame(p,L,y+6,413,211)
        label(468,y+22,code+'   /   Simulator '+kind,16.3,'B',LINK,link=code+' layout')
        data_image(elevation(code,kind),468,y+32,497,114)
        paragraph(468,y+170,493,text,13.4,17,5)
    c.showPage()

def appendix(code):
    page(code+' sheet','NYCT Revenue and Non-Revenue Car Drawings')
    img=scan_file(code)
    image(img,34,64,932,546,False,exact=True)
    line(L,619,R,619)
    label(L,646,code+'   /   Full sheet',17.1,'B')
    link(260,646,'Original scan at nycsubway.org',BLUEPRINT.format(code.lower()),13.6,290)
    targets=[k for k in CARS if scan_for(k)==code]
    for j,k in enumerate(reversed(targets)):
        label(965-j*100,646,k+' layout',12.7,'M',LINK,'right',link=k+' layout')
    c.showPage()

if __name__=='__main__':
    build()
