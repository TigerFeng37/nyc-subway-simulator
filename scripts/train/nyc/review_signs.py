"""Pillow proofs of src/train/nyc-displays.ts and nyc-signs.ts for Blender.
Each proof shows the first page of the corresponding fleet study excerpt.
Requires macOS Helvetica, Pillow and Node 22.18+ for R160 lamps and SMEE prints.
"""
import json
import math
import os
import re
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from mesh import roundel_bands

ROOT = Path(__file__).resolve().parents[3]
OUT = Path(os.environ.get('TRAIN_SIGNS',ROOT/'artifacts/nyc-review-signs'))
S = 2
INK, BLACK, WHITE, PAPER = '#0b1016', '#090c0e', '#f8faf9', '#f6f6ef'
RED, AMBER = '#ff3215', '#ffbf42'
LINES = {
    'R46': ('N', '5482'), 'R62': ('3', '1551'), 'R62A': ('6', '1961'),
    'R68': ('D', '2704'), 'R68A': ('B', '5001'), 'R142': ('2', '6301'),
    'R142A': ('4', '7591'), 'R188': ('7', '7861'), 'R143': ('L', '8281'),
    'R160': ('E', '8713'), 'R160A': ('M', '8525'), 'R160B': ('F', '8888'),
    'R179': ('C', '3138'), 'R211T': ('G', '4040'), 'R211A': ('A', '4060'),
    'R211S': ('SIR', '100')
}
COLORS = {k:color for keys,color in [('123','#D82233'),('456','#009952'),
          ('7','#9A38A1'),('ACE','#0062CF'),('BDFM','#EB6800'),('NQRW','#F6BC26'),
          ('LS','#7C858C'),('G','#799534'),('JZ','#8E5C33')] for k in keys}
COLORS['SIR'] = '#08179C'

# Use the very same station names and transfer keys as the interactive study.
study = (ROOT/'scripts/fleet-study/study.js').read_text()
segments = json.loads(re.search(r'const stops\s*=\s*(\{.*?\})', study, re.S)[1])
displays = (ROOT/'src/train/nyc-displays.ts').read_text()
def mapping(raw):
    return dict(re.findall(r"'([^']+)':'([^']+)'",raw))


opposite = mapping(displays.split('const opposite:')[1].split('}')[0])
lcd_cells = [bytes.fromhex(g) for g in re.findall(r"'([0-9a-f]{10})'",
    displays.split('const lcdCells=[')[1].split('].map')[0])]


@lru_cache(None)
def font(size, bold):
    return ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', size, index=int(bold))


def bounds(x,y,w,h):
    return round(S*x),round(S*y),round(S*(x+w))-1,round(S*(y+h))-1


class Panel:
    def __init__(self,w,h,bg=INK):
        self.im = Image.new('RGB' if bg else 'RGBA',(S*w,S*h),bg or (11,16,22,0))
        self.d = ImageDraw.Draw(self.im)

    def save(self,key,size=None):
        tmp = OUT/(key+'.partial')
        image = self.im.resize(size,Image.Resampling.LANCZOS) if size else self.im
        image.save(tmp,format='PNG')
        tmp.replace(OUT/(key+'.png'))

    def rect(self,x,y,w,h,fill):
        if w>0 and h>0:
            self.d.rectangle(bounds(x,y,w,h),fill)

    def dot(self,x,y,r,fill):
        self.d.ellipse(bounds(x-r,y-r,2*r,2*r),fill)

    def text(self,value,x,y,size,width,fill=WHITE,bold=True,left=False,angle=0):
        # Canvas fillText with maxWidth compresses letters horizontally only.
        face = font(round(size*S),bold)
        l,t,r,b = face.getbbox(value)
        layer = Image.new('L',(r-l,b-t))
        ImageDraw.Draw(layer).text((-l,-t),value,font=face,fill=255)
        if layer.width>S*width:
            layer = layer.resize((round(S*width),layer.height),Image.Resampling.LANCZOS)
        dx = x*S
        dy = y*S
        if angle:
            dx += layer.width*.5*math.cos(math.radians(angle))
            dy -= layer.width*.5*math.sin(math.radians(angle))
            layer = layer.rotate(angle,Image.Resampling.BICUBIC,expand=True)
        dx -= 0 if left else layer.width/2
        self.im.paste(fill,(round(dx),round(dy-layer.height/2),
                          round(dx)+layer.width,round(dy-layer.height/2)+layer.height),layer)

    def bullet(self,route,x,y,r):
        self.dot(x,y,r,COLORS[route])
        size = .78 if route=='SIR' else 1.38 if route=='Q' else 1.52
        self.text(route,x,y,size*r,1.8*r,'black' if route in 'NQRW' else 'white')

    def local_indicator(self,x):
        # Both the dark diamond and the live bank of green LEDs are visible.
        for a in (-1,1):
            for b in (-1,1):
                for i in range(0,54,3):
                    self.dot(x+a*i,64+b*(54-i),1.25,'#37423e')
        self.d.ellipse(bounds(x-59.5,4.5,119,119),outline='#4cff97',width=5*S)

    def logo(self,x,y,r,negative=False):
        for quad,paint in roundel_bands():
            if negative:
                paint=0x0b1016 if paint==0xffffff else 0xf8faf9
            self.d.polygon([(S*(x+r*(2*u-1)),S*(y+r*(2*v-1))) for u,v in quad],
                           fill=f'#{paint:06x}')

    def lamp(self,x,y,r,light=None):
        self.dot(x,y,r+1.4,'#3a4044')
        self.dot(x,y,r,light or '#1c2022')
        if light:
            self.dot(x-r*.17,y-r*.24,r*.48,'#ffffce')

    def matrix(self,pitch,color='#030608',opacity=148):
        # Tile a supersampled negative mask for the round lamps.
        step = S*pitch
        tile = Image.new('L',(4*step,4*step),opacity)
        ImageDraw.Draw(tile).ellipse((.24*step,.24*step,3.76*step-1,3.76*step-1),0)
        tile = tile.resize((step,step),Image.Resampling.LANCZOS)
        mask = Image.new('L',self.im.size)
        for x in range(0,self.im.width,step):
            for y in range(0,self.im.height,step):
                mask.paste(tile,(x,y))
        self.im.paste(color,(0,0,*self.im.size),mask)


@lru_cache(None)
def r160_inserts(line, destination):
    # Replay the simulator's first page at high resolution so the round
    # emitters stay distinct even when two banks have different pitches.
    script = Path(__file__).with_name('r160_proof.mjs')
    pages = subprocess.check_output(['node', str(script), line, destination], text=True)
    return matrix_panels(pages)


def matrix_panels(pages):
    result = []
    scale = 3*S
    for page in json.loads(pages):
        w,h = page['width'],page['height']
        image = Image.new('RGB',(scale*w,scale*h))
        draw = ImageDraw.Draw(image,'RGBA')
        for color,x,y,*shape in page['shapes']:
            if len(shape)==1:
                r = shape[0]
                draw.ellipse(((x-r)*scale,(y-r)*scale,(x+r)*scale-1,(y+r)*scale-1),color)
            else:
                a,b = shape
                draw.rectangle((x*scale,y*scale,(x+a)*scale-1,(y+b)*scale-1),color)
        panel = Panel(w,h)
        panel.im.paste(image.resize(panel.im.size,Image.Resampling.LANCZOS))
        result.append(panel)
    return result


NTT_LED = ('R142','R142A','R188','R143','R179')


@lru_cache(None)
def ntt_inserts(series, line, destination):
    # The matrix layouts, alphabet and terminal pages come directly from
    # the runtime. Record the same rectangles and lamps as the R160 proofs.
    script = """
        import {nttFront,nttMessages,nttSide} from './src/train/ntt-led.ts'
        const [series,line,destination]=process.argv.slice(1)
        const [message]=nttMessages(series,line,destination,false)
        function proof(width,height,paint){
          const shapes=[]
          paint({
            fillRect(x,y,w,h){shapes.push([this.fillStyle,x,y,w,h])},
            beginPath(){},moveTo(){},fill(){},
            arc(x,y,r){shapes.push([this.fillStyle,x,y,r])}
          })
          return {width,height,shapes}
        }
        const width=series==='R143'||series==='R179'?512:640
        console.log(JSON.stringify([
          proof(256,256,c=>nttFront(c,series,line)),
          proof(width,128,c=>nttSide(c,series,line,message,false))
        ]))
    """
    args = ['node','--input-type=module','-e',script,series,line,destination]
    return matrix_panels(subprocess.check_output(args,cwd=ROOT,text=True))


def front():
    if code.startswith('R160'):
        return r160_inserts(route,dest)[0]
    if code in NTT_LED:
        return ntt_inserts(code,route,dest)[0]
    if lcd:
        return printed_art('r211-led','r211Badge',256,256,json.dumps(route),None)
    p = Panel(256,256,None if roll else INK)
    if roll:
        p.bullet(route,128,128,121)
    else:
        p.dot(128,128,121,RED)
        p.dot(128,128,110,BLACK)
        p.text(route,128,134,172,155,RED,False)
        p.matrix(8)
    return p


def side(inward=False):
    if code.startswith('R160'):
        return r160_inserts(route,dest)[1]
    if code in NTT_LED:
        return ntt_inserts(code,route,dest)[1]
    narrow = code.startswith('R62')
    width = 448 if narrow else 358 if lcd else 512
    p = Panel(width,128)
    b = dest.upper()
    a = opposite.get(route+' '+b,calls[0])
    if code=='R46':
        if route=='N' and b=='CONEY ISLAND–STILLWELL AV':
            b='TO CONEY ISLAND'
        p.rect(0,0,width,128,'#d9c396' if inward else '#20231f')
        if inward:
            p.rect(6,20,56,88,'#282b24')
            p.rect(58,38,448,52,'#282b24')
        for x,y,w,h,label in [(12,26,44,76,route),(64,44,436,40,b)]:
            p.rect(x,y,w,h,'#ffe63f')
            if not re.fullmatch('[A-Z0-9 –-]+',label):
                p.text(label,x+w/2,y+h/2,h*.95,w-8,'#25271d')
                continue
            dx,dy = w/(6*max(len(label),16 if h==40 else 1)),h/8
            start = x+(w-(len(label)*6-1)*dx)/2
            for i,ch in enumerate(label):
                if ch==' ':
                    continue
                glyph = lcd_cells[36 if ch in '–-' else int(ch,36)]
                for j,column in enumerate(glyph):
                    for k in range(7):
                        if column & 1<<k:
                            p.rect(start+(6*i+j+.08)*dx,y+(k+.58)*dy,.84*dx,.84*dy,'#25271d')
    elif roll:
        x = width-64 if inward else 64
        w,left = width-133,0 if inward else 133
        metal = '#252626' if narrow else '#afa58d' if inward else '#676863'
        p.rect(0,0,width,128,'#161718')
        p.rect(left,62 if narrow else 56,w,4 if narrow else 16,metal)
        p.rect(w if inward else 128,0,5,128,metal)
        for y in (0,66 if narrow else 72):
            p.rect(left,y,w,3,'#07090a')
            p.rect(left,y+4,w,3,'#222325')
        terminals = (a,dest)
        lenox = code=='R62' and route=='3' and re.fullmatch(r'HARLEM[–-]148 ST|NEW LOTS AV(?:ENUE)?',b)
        if lenox:
            terminals = ('148 St-Lenox Term, Manhattan','New Lots Avenue, Brooklyn')
        if code=='R62A' and route=='6' and dest in ('Pelham Bay Park','Brooklyn Bridge–City Hall'):
            terminals = ('Pelham Bay Park–Bronx','Brooklyn Bridge–Manhattan')
        for sign,terminal in zip((-1,1),terminals):
            y = 64+sign*(32 if narrow else 36)
            if lenox:
                p.text(terminal,left+9,y+2,25,w-21,bold=False,left=True)
                continue
            parts = terminal.split('–',1)
            for i,label in enumerate(parts):
                dy = 0 if len(parts)==1 else 24*i-12
                p.text(label,left+(9 if narrow else w/2),y+dy,40 if len(parts)==1 else 29,w-18,left=narrow)
        if code=='R62A':
            p.local_indicator(x)
        p.bullet(route,x,64,37 if code=='R62A' else 46 if lenox else 51 if narrow else 48)
    elif lcd:
        badge = printed_art('r211-led','r211Badge',126,128,json.dumps(route)+',true')
        p = printed_art('r211-led','r211Legend',358,128,json.dumps(dest)+',true')
        p.im.paste(badge.im)
    else:
        p.text(route,52,69,112,82,AMBER)
        p.text(b,300,66,66,395,AMBER)
        p.matrix(6)
    return p


@lru_cache(maxsize=2)
def interior_inserts(series, line, stops):
    """Draw one interior programme. A single call supplies all three panels."""
    script = """
    import {interiorArt,displayFamily} from './src/train/nyc-displays.ts'
    const [series,route,json]=process.argv.slice(1)
    const calls=JSON.parse(json).map((name,i)=>({name,en:name,code:route+i}))
    const d={series,route,calls,printed:calls,family:displayFamily(series),
      dest:calls.at(-1).name,origin:calls[0].name,next:calls[0].name,
      at:false,page:0,cursor:0,express:false}
    console.log(JSON.stringify(['aisle','header','strip'].map(area=>
      area==='header'&&d.family==='lcd'?[]:interiorArt(d,area))))
    """
    raw=subprocess.check_output(['node','--input-type=module','-e',script,
                                 series,line,json.dumps(stops)],cwd=ROOT,text=True)
    aisle_size=(1152,123) if series.startswith('R160') else (768,128)
    width=1536 if series in ('R142','R143') else 1152
    panels=[Panel(*aisle_size),Panel(384,192),Panel(width,192)]
    for p,ops in zip(panels,json.loads(raw)):
        for key,*args in ops:
            if key=='box':
                p.rect(*args)
            elif key=='dot':
                p.dot(*args)
            elif key=='lamp':
                p.lamp(*args)
            elif key=='logo':
                p.logo(*args,negative=True)
            elif key=='bullet':
                label,x,y,r=args
                if label.endswith('X'):
                    p.d.polygon([(S*u,S*v) for u,v in [(x-r,y),(x,y-r),(x+r,y),(x,y+r)]],
                                COLORS[label[0]])
                    p.text(label[0],x,y,1.3*r,1.45*r)
                else:
                    p.bullet(label,x,y,r)
            elif key=='label':
                *style,weight,left,angle=args
                p.text(*style,bold=weight>=600,left=left and not angle,angle=angle)
            elif key=='line':
                xy,fill,stroke=args
                p.d.line([round(v*S) for v in xy],fill,max(1,round(stroke*S)),joint='curve')
                p.dot(*xy[:2],stroke/2,fill)
                p.dot(*xy[-2:],stroke/2,fill)
            elif key=='grid':
                x,y,w,h,angle,pitch=args
                co,si=math.cos(math.radians(angle)),math.sin(math.radians(angle))
                def pt(u,v):
                    return round(S*(x+u*co+v*si)),round(S*(y-u*si+v*co))
                grid=ImageDraw.Draw(p.im,'RGBA')
                for i in range(math.ceil(w/pitch)):
                    grid.line((pt(i*pitch,0),pt(i*pitch,h)),'#08090a77')
                for j in range(math.ceil(h/pitch)):
                    grid.line((pt(0,j*pitch),pt(w,j*pitch)),'#08090a77')
            elif key=='diodes':
                xy,r,fill=args
                glow=ImageDraw.Draw(p.im,'RGBA')
                for x,y in zip(xy[::2],xy[1::2]):
                    glow.ellipse(bounds(x-r,y-r,2*r,2*r),fill)
            else:
                raise ValueError(key)
    return panels


def aisle():
    return interior_inserts(code,route,tuple(calls))[0]


def header():
    return interior_inserts(code,route,tuple(calls))[1]


def strip():
    return interior_inserts(code,route,tuple(calls))[2]


def guide():
    return printed_art('interior-media','courtesyPoster',1024,1024)


def notices(serial=None):
    p = Panel(384,512)
    for y in (0,384):
        p.rect(0,y,384,128,'#161718' if not roll or y and not code.startswith('R62') else '#bd1e22')
        p.text('Emergency',192,y+34,56,353)
        p.text('brake' if y else 'intercom',192,y+93,53,350)
    p.rect(0,128,384,128,'#054689' if roll else '#161718')
    p.text('Priority seating',192,171,48,354)
    p.text('Please offer this seat to someone who needs it.',192,222,23,356)
    p.text(serial or number,192,322,107,344,bold=False)
    return p


def number_digits():
    """Individual figures for the two different number plates in a coupled view."""
    panel = Panel(480,96)
    for digit in range(10):
        panel.text(str(digit),24+48*digit,49,85,46,bold=False)
    return panel


def printed_art(module, name, width, height, args='', bg=INK):
    script = f"import {{{name}}} from './src/train/{module}.ts';console.log(JSON.stringify({name}({args})))"
    ops = subprocess.check_output(['node','--input-type=module','-e',script],cwd=ROOT,text=True)
    p = Panel(width,height,bg)
    for shape,*params in json.loads(ops):
        if shape=='box':
            p.rect(*params)
        elif shape=='dot':
            p.dot(*params)
        elif shape=='label':
            p.text(*params[:6],bold=params[6]>=600,left=params[7])
        elif shape=='logo':
            p.logo(*params)
        elif shape=='diodes':
            xy,r,fill=params
            # Blend the halos into the opaque lamps on the cutout badge.
            # Drawing directly into RGBA would replace each lamp's alpha.
            layer=Image.new('RGBA',p.im.size) if p.im.mode=='RGBA' and len(fill)==9 else p.im
            glow=ImageDraw.Draw(layer,'RGBA')
            for x,y in zip(xy[::2],xy[1::2]):
                glow.ellipse(bounds(x-r,y-r,2*r,2*r),fill)
            if layer is not p.im:
                p.im.alpha_composite(layer)
        elif shape=='line':
            coords,fill,stroke = params
            p.d.line([round(v*S) for v in coords],fill,max(1,round(stroke*S)),joint='curve')
            for x,y in (coords[:2],coords[-2:]):
                p.dot(x,y,stroke/2,fill)
        else:
            coords,fill = params
            p.d.polygon([round(v*S) for v in coords],fill)
    return p


def placards():
    return printed_art('smee-placards','placardArt',1152,768)


@lru_cache(maxsize=2)
def ntt_placards(series):
    return printed_art('ntt-placards','nttPlacardArt',1152,768,json.dumps(series))


def rider_map():
    return printed_art('smee-map','mapArt',1024,1024)


if __name__=='__main__':
    OUT.mkdir(exist_ok=True,parents=True)
    number_digits().save('car_digits')
    placards().save('smee_placards')
    rider_map().save('rider_map')
    if len(sys.argv)==1 or 'R143' in sys.argv:
        printed_art('r143-matrix','matrixArt',640,128).save('R143-display_ad')
    media="import {mediaSizes} from './src/train/interior-media.ts';console.log(JSON.stringify(mediaSizes))"
    sizes=json.loads(subprocess.check_output(['node','--input-type=module','-e',media],cwd=ROOT,text=True))
    for key,(w,h) in sizes.items():
        # The media atlases already specify full-resolution output sizes.
        printed_art('interior-media','mediaArt',w,h,json.dumps(key)).save(key,(w,h))
    p = Panel(512,256)
    p.text('Do not lean',256,35,60,453)
    p.text('on door',256,94,60,453)
    bottom = Panel(512,64)
    bottom.text('Do not hold doors',256,32,45,470)
    p.im.paste(bottom.im.resize((512*S,128*S)),(0,128*S))
    p.save('door_notices')

    for code in sys.argv[1:] or LINES:
        route,number = LINES[code]
        calls = segments[route].split('|')
        dest = calls[-1]
        color = COLORS[route]
        roll = code=='R46' or code.startswith('R6')
        lcd = code.startswith('R211')
        if not roll:
            ntt_placards(code).save(code+'-ntt_placards')
            count = 11 if code=='R188' else 8 if code in ('R143','R160A','R179') else 5 if code in ('R211T','R211S') else 10
            args = ','.join(map(json.dumps,(code,number,count)))
            printed_art('ntt-desk','deskLegends',1024,512,json.dumps(code)+','+json.dumps(number)).save(code+'-ntt_cab_labels')
            printed_art('ntt-desk','trainStatus',512,320,args).save(code+'-cab_systems')
            p=Panel(256,256,None)
            p.logo(128,128,126)
            p.save(code+'-mta_roundel')
        if roll:
            side(True).save(code+'-sign_side_destination_in')
            if code.startswith('R62'):
                front().save(code+'-sign_end_route')
            p=Panel(162,90,'#180e0d')
            for j,(x,y,w,h) in enumerate(((5,0,25,5),(30,5,5,21),(30,31,5,21),
                                          (5,52,25,5),(0,31,5,21),(0,5,5,21),(5,26,25,5))):
                p.rect(41+x,16+y,w,h,'#321415')
                p.rect(87+x,16+y,w,h,'#321415' if j==6 else '#ff3619')
            p.save(code+'-cab_velocity')
        # Stationary example of the two live panels in nyc-cab.ts.
        bg,blue,muted='#07141f','#193247','#adcede'
        if roll:
            bg,blue,muted='#150e09','#321d0f','#dc9141'
        fg = AMBER if roll else WHITE
        p=Panel(512,320,bg)
        p.text('0',127,85,158,235,fg)
        p.text('mph',127,177,34,138,muted)
        for x,label,value in [(257,'LIMIT','–'),(380,'NOTCH','N')]:
            p.rect(x,10,116,133,blue)
            p.text(label,x+58,40,28,104,muted)
            p.text(value,x+58,101,61,103,fg)
        p.text('Closed',379,176,42,242,'#66ebba')
        p.rect(0,212,512,108,blue)
        p.text('AT',62,266,31,103,muted)
        p.text(calls[0],311,266,54,371,fg)
        p.save(code+'-cab_screen')
        if lcd:
            p=Panel(256,160,bg)
            p.text('0',128,65,127,238)
            p.text('mph',128,137,29,130,muted)
            p.save(code+'-cab_speed')
        elif not roll:
            p=Panel(256,160,'#160e09')
            p.text('0',128,83,151,238,AMBER)
            p.save(code+'-cab_speed')
        for key,draw in [('sign_front_route',front),('sign_side_destination',side),
                         ('display_aisle',aisle),('display_door',strip),('strip_map',header),
                         ('rider_guide',guide),('rider_notices',notices)]:
            if key=='rider_guide' and not roll:
                continue
            if key=='display_aisle' and roll:
                continue
            if key in ('strip_map','display_door') and roll and not code.startswith('R62'):
                continue
            if key=='strip_map' and (lcd or code in ('R142','R143')):
                continue
            draw().save(code+'-'+key)
        p = Panel(512,128)
        if lcd:
            p = printed_art('r211-led','r211Legend',512,128,json.dumps(dest))
        else:
            p.text(dest.upper(),256,64,82,485)
        p.save(code+'-sign_front_destination')
        p = Panel(240,96)
        p.text(number,120,49,95 if roll else 85,222,bold=roll)
        p.save(code+'-sign_car_number')
        # Each studio pair has the same two identities as the study.
        serial=str(int(number)+1)
        p = Panel(240,96)
        p.text(serial,120,49,95 if roll else 85,222,bold=roll)
        p.save(code+'-coach-sign_car_number')
        notices(serial).save(code+'-coach-rider_notices')
