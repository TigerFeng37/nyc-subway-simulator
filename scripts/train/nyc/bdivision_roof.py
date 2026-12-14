"""Rolled stainless roof, HVAC openings and removable pack covers.

Dimensions use the NYCT end elevations and the car 9185 side elevation in
BDIVISION.md. At either end the open intake is nearest the end bulkhead.
The wider part of the opening carries the removable, curved access covers.
"""
from math import hypot

from ends import ALLOY, BRIGHT, DULL, EDGE, SIDES

N = 24
# Half-width of the central deck, shoulder shape, acceleration into
# the drip edge, distance from end seam to far and near edges of the bay.
R160_ROOF = (.342, .810, .840, 4.49, .38)
ROOF = {
    'R143': (.356, .785, .808, 4.46, .36),
    'R179': (.302, .742, .782, 4.42, .32),
}


def section(f,k):
    """Unformed section, shared by the steel deck and both end castings."""
    flat,roll,turn,_,_ = ROOF.get(f.code,R160_ROOF)
    t = k/N
    x = flat+(f.x-flat)*t*(1+turn*t*(1-t))
    y = f.H-.37*t*t*(roll+(1-roll)*t)
    dx = (f.x-flat)*(1+turn*t*(2-3*t))
    dy = -.37*t*(2*roll+3*(1-roll)*t)
    length = hypot(dx,dy)
    return x,y,-dy/length,dx/length


def roof(m,f):
    """Loft both sides of each pack onto the same section as the roof.

    Recessing the tray and its grilles keeps the crown at the specified
    height. The skin of the car turns down into the opening on three sides.
    Longitudinal ribs resume on the continuous sheet between the two units.
    """
    e,h = f.end,f.H
    r179 = f.code=='R179'
    flat,_,_,length,margin = ROOF.get(f.code,R160_ROOF)
    near,far = e-length,e-margin
    split = far-(1.48 if r179 else 1.66)
    face = m._prim('steel')
    well = -.034
    for s in SIDES:
        def v(k,z,depth=0):
            x,y,nx,ny = section(f,k)
            return s*(x+nx*depth),min(h,y+ny*depth),z

        def strip(a,b,z0,z1,color,depth=0):
            before = None
            for k in range(a,b+1):
                _,_,nx,ny = section(f,k)
                current = [face.vertex(v(k,z,depth),(s*nx,ny,0),color)
                           for z in sorted((z0,z1),reverse=s<0)]
                if before:
                    i,j = before
                    p,q = current
                    face.indices.extend((i,j,q,i,q,p))
                    m.count += 2
                before = current

        def crease(a,b,start,end,d1,d2,color):
            z0,z1 = sorted((start,end),reverse=s<0)
            m.quad(v(a,z0,d1),v(a,z1,d1),v(b,z1,d2),v(b,z0,d2),color)

        def corrugation(k,z0,z1):
            crease(k-.25,k-.13,z0,z1,0,.005,0x848887)
            crease(k-.13,k+.11,z0,z1,.005,.005,0xd1d2d0)
            crease(k+.11,k+.24,z0,z1,.005,0,0x888b8b)

        strip(18,N,-e,e,0xb5babb)
        strip(0,18,-near,near,0xadb3b5)
        # Narrow beads above the belt rail continue past both openings.
        for k in (18.6,19.75,21,22.5):
            corrugation(k,-e,e)
        for i in range(12):
            corrugation(1+i*1.46,-near,near)
        # The folded drip edge covers the top edge of the side sheet,
        # 14 mm inboard of the nominal section.
        for offset,dz,color in ((0,.004,0x626663),(.004,.002,0xbec1bd)):
            y=h-.37-offset
            m.quad((s*f.x,y,-e),(s*f.x,y,e),(s*f.x,y-dz,e),(s*f.x,y-dz,-e),color)
        m.quad((s*f.x,h-.376,-e),(s*f.x,h-.376,e),
               (s*(f.x-.014),h-.376,e),(s*(f.x-.014),h-.376,-e),EDGE)

        for end in SIDES:
            a,b,c = end*near,end*split,end*far
            strip(0,18,c,end*e,0xb1b8b8)
            # Continuous dark bottom and the two rolled transverse flanges.
            strip(0,18,a,c,0x424341,well)
            crease(18,18,a,c,well,0,0x696760)
            for z in (a,c):
                for k in range(18):
                    m.quad(v(k,z),v(k+1,z),v(k+1,z,well),v(k,z,well),0x74726e)
            # The pack sits on a narrow stepped support flange with a
            # service gap between the outer rim and the intake cover.
            crease(15,17,a,c,-.029,-.027,0x8b8985)
            crease(17,17.38,a,c,-.027,-.018,ALLOY)
            crease(17.38,17.56,a,c,-.018,-.018,BRIGHT)
            crease(17.56,17.56,a,c,-.018,well,DULL)
            # Long curved covers open toward the centre of the car.
            # The four short R179 lids have separate turned side edges.
            panels = 4 if r179 else 3
            for i in range(panels):
                z0,z1 = a+(b-a)*i/panels,a+(b-a)*(i+1)/panels
                z0+=end*.005
                z1-=end*.005
                strip(0,16,z0,z1,(0xb0b4b4,0xb6babc,0xb1b6b6,0xb7baba)[i],-.003)
                crease(16,16,z0,z1,-.003,-.026,DULL)
                # Lift tabs and bolt heads on the folding edge.
                z=(z0+z1)/2
                crease(15.6,16.9,z-.058,z+.058,-.002,-.009,ALLOY)
                crease(16.9,17,z-.058,z+.058,-.009,-.025,0x717670)
                for dz in (-.038,.038):
                    crease(15.77,15.98,z+dz-.007,z+dz+.007,-.002,-.002,EDGE)
            # The vent deck is closest to the end of each car. The slots
            # run along the car and are interrupted by four cross frames.
            wall = 12 if r179 else 10
            strip(0,wall,b,c,0x363a38,-.024)
            bays = 4
            for j in range(bays+1):
                z=b+(c-b)*j/bays
                strip(0,wall,z-end*(.014 if j else 0),z+end*(.014 if j<bays else 0),ALLOY,-.002)
            for k in range(wall):
                crease(k+.06,k+.37,b,c,-.019,-.004,0x858b8b)
                crease(k+.37,k+.66,b,c,-.004,-.004,0xb0b5b5)
            # Outside the main grille the MELCO packs have a punched
            # apron. The Bombardier unit exposes two horizontal slots.
            if r179:
                for k in (12,14):
                    crease(k,k+.78,b,c,-.008,-.008,ALLOY)
                    crease(k+.78,k+1.14,b,c,-.008,-.024,0x797a78)
                for i in range(5):
                    z = b+(c-b)*i/4
                    crease(12,16,z-.027,z+.027,-.007,-.010,ALLOY)
            else:
                strip(10,16,b,c,0xb7baba,-.008)
                for j in range(bays):
                    pitch=(c-b)/bays
                    for i in range(5):
                        for slot,k in enumerate((11.7,13.1,14.5)):
                            z=b+pitch*(j+.08+i*.164+.061*(slot%2))
                            crease(k,k+.35,z,z+pitch*.117,-.006,-.006,0x5c6260)
            for t in (.06,.49,.94):
                z=b+(c-b)*t
                crease(15.6,17.35,z-.028,z+.028,-.006,-.015,ALLOY)
                crease(16.7,17,z-.010,z+.010,-.010,-.012,0x474a4a)

    def lid(x0,x1,z0,z1,color,depth=0):
        a,b=sorted((z0,z1))
        m.quad((x0,h-depth,a),(x0,h-depth,b),(x1,h-depth,b),(x1,h-depth,a),color)

    # Pressed grooves in the strip between the shoulder sections.
    for i in range(8):
        x = flat*((i+.5)/4-1)
        fold = [(x+dx,h-depth) for dx,depth in
                ((-flat/8,0),(-.023,0),(-.016,.007),(.016,.007),(.023,0),(flat/8,0))]
        for (x0,y0),(x1,y1),color in zip(fold,fold[1:],(ALLOY,DULL,0x989ea0,BRIGHT,ALLOY)):
            m.quad((x0,y0,-near),(x0,y0,near),(x1,y1,near),(x1,y1,-near),color)

    for end in SIDES:
        a,b,c=end*near,end*split,end*far
        lid(-flat,flat,c,end*e,0xb1b8b8)
        lid(-flat,flat,a,c,0x3b4140,-well)
        for z in (a,c):
            m.quad((-flat,h,z),(-flat,h+well,z),(flat,h+well,z),(flat,h,z),DULL)
        lid(-flat,flat,a,b,0xb4b8b7,.003)
        # Short slots in the curved service panel and two screens with a
        # central reinforcing rail over the forward section of each pack.
        for i in range(16):
            z=a+(b-a)*(i+.5)/16
            lid(-.163,.163,z-.017,z+.017,0x676d6b,.002)
        lid(-flat,flat,b,c,0x61615a,.016)
        for i in range(30):
            z=b+(c-b)*i/30
            lid(-flat,flat,z,z+end*.017,0x999992,.007)
        for x in (-flat+.011,0,flat-.011):
            lid(x-.011,x+.011,b,c,ALLOY,.001)
        for j in range(5):
            z=b+j*(c-b-end*.024)/4
            lid(-flat,flat,z,z+end*.024,ALLOY)
