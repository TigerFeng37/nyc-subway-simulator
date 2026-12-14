"""Deterministic, seamless surface finishes for the train fleet.

Each image uses RGB8 pixels with a single unfiltered zlib stream, also readable
by the small headless Node inspector. Surface dimensions are in metres.
"""
import math
import random
import struct
import zlib
from functools import lru_cache

TILES = {'steel': (2.45, 2.24), 'floor': (.96, .96)}


def png(w, h, data):
    def chunk(tag, payload):
        return struct.pack('>I', len(payload)) + tag + payload + struct.pack('>I', zlib.crc32(tag + payload))

    header = struct.pack('>2I5B', w, h, 8, 2, 0, 0, 0)
    rows = b''.join(b'\0' + data[i:i+3*w] for i in range(0, len(data), 3*w))
    return (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', header)
            + chunk(b'IDAT', zlib.compress(rows, 7)) + chunk(b'IEND', b''))


def byte(x):
    return min(255, max(0, round(x)))


def field(rng, w, h, nx, ny):
    """Smooth periodic two-dimensional noise, with independent axis scales."""
    grid = [[rng.uniform(-1, 1) for _ in range(nx)] for _ in range(ny)]
    def coords(size, n):
        for i in range(size):
            j, t = divmod(i*n, size)
            t /= size
            yield j, (j+1) % n, t*t*(3-2*t)
    horizontal = list(coords(w, nx))
    for a, b, t in coords(h, ny):
        row = [x + (y-x)*t for x, y in zip(grid[a],grid[b])]
        for left, right, u in horizontal:
            yield row[left] + (row[right]-row[left])*u


def brushed(w, h, aged=False):
    rng = random.Random(160)
    # Rolling-mill grain is horizontal. Narrower wash marks run down from
    # seams and interrupt the longer scratches, without hard tile boundaries.
    rows = [rng.triangular(-1, 1, 0) for _ in range(h)]
    grain = field(rng,w,h,19,h)
    sheen = field(rng,w,h,4,30)
    runoff = field(rng,w,h,92,5)
    soil = field(rng,w,h,11,8)
    if aged:
        streaks = field(rng,w,h,51,2)
        hammer = field(rng,w,h,8,7)
    for i,(g,s,r,d) in enumerate(zip(grain,sheen,runoff,soil)):
        brush = g*.72 + rows[i//w]*.72
        dirt = max(0,r-.22)*max(0,.78+d)
        value = byte(241+9*brush+5*s-17*dirt-5*d+rng.uniform(-2,2))
        rough = byte(179-28*brush+18*s+43*dirt+8*d)
        if aged:
            # A washed, uneven polish across broad sheets. Keep the grain
            # fine while varying the reflection with long shallow ripples.
            patina = max(0, next(streaks)+d*.5-.24)
            wave = next(hammer)
            level = byte(value-4+wave*4-patina*14)
            yield (level,byte(level-3*patina),byte(level-8*patina)), \
                  byte(rough+14*wave+28*patina), brush*1.8+wave*38+s*2.3-patina
            continue
        yield (value,value,byte(value-6*dirt)), rough, brush*3.3+s*1.4-dirt*.8


def vinyl(w, h):
    rng = random.Random(211)
    # Irregular inclusions, ranging from mineral grains to ~1 cm quartz
    # flecks, are cut flush with the resilient sheet. Wrap at all four edges.
    flecks = [None]*(w*h)
    for _ in range(w*h//17):
        x,y = rng.randrange(w),rng.randrange(h)
        radius = rng.uniform(.38,1.66)
        shape = rng.uniform(-.65,.65)
        value = rng.choice([(67,69,76), (86,80,78), (191,194,190),
                            (219,215,195), (251,250,235), (172,186,207)])
        for j in range(-2,3):
            for i in range(-2,3):
                if (i+j*shape)**2+j*j < radius**2*rng.uniform(.72,1.3):
                    flecks[((y+j)%h)*w+(x+i)%w] = value
    for chip, wear in zip(flecks,field(rng,w,h,7,8)):
        v = round(140+wear*7+rng.uniform(-17,17))
        color = chip or (v,v,v)
        yield color, byte(180+wear*22+rng.uniform(-9,9)-(20 if chip else 0)), rng.uniform(-1.7,1.7)


def pullman(w, h):
    """One non-metal atlas for the resilient deck and wood-effect laminate.

    Repeat in U only. The full width of the floor fits in the upper 2/3
    of the sheet. The lower third contains vertical walnut grain.
    """
    yield from vinyl(w,2*h//3)
    rng = random.Random(46)
    rows = h//3
    broad = field(rng,w,rows,13,2)
    pore = field(rng,w,rows,w//2,15)
    wander = field(rng,w,rows,6,3)
    for i,(shade,fleck,bend) in enumerate(zip(broad,pore,wander)):
        # A wider cathedral streak in the veneer interrupts the straight
        # grain. All harmonics join at the left and right atlas edges.
        x = math.tau*((i%w)/w + .008*bend)
        line = math.sin(73*x+3*shade)+.5*math.sin(113*x)
        l = 9*shade+4*line+11*fleck+rng.uniform(-3,3)
        yield (byte(92+l),byte(54+.77*l),byte(36+.48*l)),byte(156+13*fleck),.32*line+.5*fleck


def pullman_uv(point, normal, mat):
    x,y,z = point
    if mat == 'floor':
        return z/1.2,(1.6+x)/4.8
    return (z if abs(normal[0])>abs(normal[2]) else x)/1.2, .98-(y-1.156)/7.2


# Steel and the sprayed finish on the end mouldings share one texture
# set. Only U repeats. Leave a margin at both ends of each band for mip
# filtering. The blue channel in the packed map separates the substrates.
STEEL_ROWS = 1152
END_ROWS = 640
STEEL_EDGE = STEEL_ROWS/(STEEL_ROWS+END_ROWS)


def smee_uv(point, normal, mat):
    x,y,z = point
    nx,ny,nz = map(abs,normal)
    if ny>=nx and ny>=nz:
        return z/2.45, (2.02+x)/4.04*STEEL_EDGE
    return (z if nx>=nz else x)/2.45, (3.88-y)/4.04*STEEL_EDGE


def end_uv(length):
    def project_end(point, normal, mat):
        x,y,z = point
        # Unroll the cheeks around the corners and carry the streaks
        # over the brow instead of projecting a line onto the roof.
        back = length/2-.08-abs(z)
        across = x*(1+back*max(0,abs(x)-.96)*.85)
        up = y+max(0,y-3.16)*back*.79
        return .5+across/3.84, STEEL_EDGE+(4.04-up)/3.36*(1-STEEL_EDGE)
    return project_end


def casting(w,h):
    """Run-off on the painted cab, scoured shoulders and road film at the sill."""
    yield from brushed(w,STEEL_ROWS,True)
    rng = random.Random(68)
    rain = field(rng,w,END_ROWS,165,6)
    dust = field(rng,w,END_ROWS,26,17)
    wash = field(rng,w,END_ROWS,43,4)
    peel = field(rng,w,END_ROWS,94,119)
    for i,(r,d,v,p) in enumerate(zip(rain,dust,wash,peel)):
        y = 4.04-3.36*(i//w)/END_ROWS
        low = min(1,max(0,(1.7-y)/.84))
        trail = max(0,r+.38*v-.18)
        film = (2.4*trail+v*.63+d*.36)*(1+.32*low)
        speck = rng.uniform(-1.6,1.6)
        l = 236-14*low**2-8*film+3.9*d+speck
        yield (byte(l),byte(l-1.5*film),byte(l-4*film-4*low)), \
            byte(202+22*film+13*p+14*low), 2.8*p+v*5+speck*.6+1.5*trail


def stainless(w,h):
    """Fine horizontal mill grain with longer ripples from forming the sheet."""
    rng=random.Random(143)
    polish=field(rng,w,h,21,h)
    roll=field(rng,w,h,6,12)
    sheet=field(rng,w,h,29,4)
    wash=field(rng,w,h,124,3)
    scuff=field(rng,w,h,4,84)
    streak=[rng.triangular(-1,1,0) for _ in range(h)]
    for i,(g,r,v,d,s) in enumerate(zip(polish,roll,sheet,wash,scuff)):
        brush=.65*g+.61*streak[i//w]
        film=max(0,d-.21+v*.36)*max(0,.82+r*.47)
        tone=241+7*brush+3*r+2*s-18*film+rng.uniform(-1.4,1.4)
        rough=177+15*r-17*brush+38*film+9*v
        yield (byte(tone),byte(tone-2*film),byte(tone-7*film)),byte(rough), \
            r*47+v*8+brush*1.42+s*1.20-film*.65


def resilient(w,h,blue):
    """Flush, angular flecks in the black or navy resilient sheet.

    The pigment belongs to the sheet, so the palest grains stay near
    white on blue. The GLB vertex values carry only contact shading.
    """
    rng=random.Random(211 if blue else 142)
    palette=([(178,184,196),(234,227,218),(137,145,175),(197,169,121),
              (95,124,183),(134,137,147),(38,48,78),(23,31,68)] if blue else
             [(91,86,83),(174,158,127),(191,186,181),(73,73,74),
              (70,68,65),(28,27,25),(22,21,21),(15,15,15)])
    chips=[None]*(w*h)
    for _ in range(w*h//(22 if blue else 31)):
        x,y=rng.randrange(w),rng.randrange(h)
        r,skew=rng.triangular(.32,1.99,.57),rng.uniform(-.9,.9)
        col=rng.choice(palette)
        scale=rng.uniform(.7,1.46)
        for j in range(-2,3):
            for i in range(-2,3):
                if abs(i+skew*j)+abs(j)*scale < r*rng.uniform(.80,1.18):
                    chips[((y+j)%h)*w+(x+i)%w]=col
    base=(27,38,75) if blue else (33,31,32)
    for chip,d,v in zip(chips,field(rng,w,h,8,7),field(rng,w,h,38,2)):
        tone=3.4*d+1.6*v+rng.uniform(-6,6)
        color=chip or tuple(byte(k+tone) for k in base)
        rough=184+d*16+11*v+rng.uniform(-8,8)-(16 if chip else 0)
        yield color,byte(rough),rng.uniform(-1.6,1.6)


@lru_cache(None)
def maps(name, finish=''):
    if finish=='ntt':
        w,h,source = 448,768,stainless
    elif finish in ('navy','charcoal'):
        w,h,source = 512,512,lambda w,h:resilient(w,h,finish=='navy')
    elif finish=='pullman':
        w,h,source = 384,1536,pullman
    elif finish=='smee':
        w,h,source = 512,STEEL_ROWS+END_ROWS,casting
    else:
        w,h,source = (256,512,brushed) if name == 'steel' else (384,384,vinyl)
    albedo, orm, normals = bytearray(), bytearray(), bytearray()
    heights = []
    for color, rough, level in source(w,h):
        albedo.extend(color)
        enamel = finish=='smee' and len(heights)>=w*STEEL_ROWS
        orm.extend((255,rough,40 if enamel else 255))
        heights.append(level)
    for y in range(h):
        prev, row, nxt = ((y+i)%h*w for i in (-1,0,1))
        for x in range(w):
            du = heights[row+(x-1)%w]-heights[row+(x+1)%w]
            dv = heights[prev+x]-heights[nxt+x]
            normals.extend((byte(127.5+du),byte(127.5+dv),255))
    return tuple(png(w,h,data) for data in (albedo,orm,normals))


def project(point, normal, mat):
    """World-space box projection. U follows the sill on vertical panels."""
    x,y,z = point
    nx,ny,nz = map(abs,normal)
    w,h = TILES[mat]
    if ny>=nx and ny>=nz:
        return z/w, x/h
    return (z if nx>=nz else x)/w, -y/h
