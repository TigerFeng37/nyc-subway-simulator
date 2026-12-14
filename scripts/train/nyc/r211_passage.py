"""R211T cars 4040–4049. One hard-shell passage half, in the end frame.

The sliding liners, bridge plates, pleats and centre brackets all reach
the same pitch plane. Keep every mating edge in the body mesh so the
joint shader can bend it, including the reversed cab of a five-car set.
"""
from math import pi, sin, cos
from mesh import add, scale, sub

STEEL, EDGE, BRIGHT = 0xAEAFAF, 0x64686C, 0xE6E6DE
CHARCOAL, BLACK = 0x363738, 0x1D1C1B
SQUARE = ((-1,-1),(1,-1),(1,1),(-1,1))
SIDES = (-1,1)


def bellows(e, span):
    def arch(a,h,r,d):
        row = [e.p(a,0,d)]
        for s in (1,-1):
            for j in range(7):
                t=pi*(j/12+(.5 if s<0 else 0))
                row.append(e.p(s*(a-r)+r*cos(t),h-r+r*sin(t),d))
        return row+[e.p(-a,0,d)]

    # The 4044 platform view shows broad convex rubber caps separated by
    # narrow, deep valleys. Return the gaiter into a stainless clamping rail.
    start=e.d
    frame=arch(e.w,e.h,.002,start)
    rail=arch(1.465,2.122,.163,start)
    last=arch(1.388,2.046,.151,start)
    e.band(frame,rail,STEEL,close=False)
    e.band(rail,last,BLACK,'rubber',close=False)
    e.band(last,arch(.646,2.006,.062,start),EDGE,'steel',True,False)
    pitch=(span-.013-start)/7
    for j in range(7):
        for t,h,c in ((.19,.051,0x373431),(.37,.066,0x4C4945),(.62,.066,0x494742),
                      (.82,.051,0x383532),(1,0,0x232121)):
            row=arch(1.388+h,2.046+h,.151+h*.3,start+(j+t)*pitch)
            e.band(last,row,c,'rubber',close=False)
            last=row
    rim=arch(1.442,2.096,.172,span-.012)
    e.band(last,rim,CHARCOAL,'rubber',close=False)
    e.band(rim,arch(1.442,2.096,.172,span),0x30302F,'rubber',close=False)

    for s in SIDES:
        # Two spring barriers on each side, in four sections per pair.
        # The centre mounting leaf is split at the coupling plane.
        # Split the contact faces on the waist crease before triangulating.
        # The two diagonal cuts must agree even when the other cab is reversed.
        for a,b in ((.094,e.f.waist),(e.f.waist,.942)):
            e.box(s*1.464,(a+b)/2,span-.020,.037,b-a,.040,0x3A3937,'rubber')
        for a,b in ((.129,e.f.waist),(e.f.waist,.901)):
            e.box(s*1.486,(a+b)/2,span-.015,.009,b-a,.030,0x828481)
        for y in (.206,.756):
            e.box(s*1.469,y,.052,.041,.100,.036,EDGE)
            e.box(s*1.478,y,span-.021,.045,.089,.042,STEEL)
            a,b,c=[e.p(s*x,v,d) for x,v,d in (
                (1.494,y,.054),(1.504,y-.118,(span+.034)/2),(1.499,y,span-.027))]
            for p,q in ((a,b),(c,b)):
                e.m.rod(p,q,.0068,BRIGHT,'chrome',6,False)
                v=sub(q,p)
                e.m.rod(add(p,scale(v,.13)),add(p,scale(v,.81)),.018,0xCEC6B5,'chrome',8)
                for t in (.145,.754):
                    e.m.rod(add(p,scale(v,t)),add(p,scale(v,t+.066)),.0195,EDGE,'steel',7,False)
            e.m.rod(add(b,(-.011,0,0)),add(b,(.011,0,0)),.015,BRIGHT,'chrome',8)
            for d in (.049,span-.017):
                e.m.rod(e.p(s*1.480,y,d),e.p(s*1.508,y,d),.013,0x90928C,'chrome',8)
        e.box(s*1.371,-.037,(start+span)/2,.174,.083,span-start,BLACK,'rubber')
        e.box(s*1.287,-.116,(start+span)/2,.103,.076,span-start,0x52504D)
        e.box(s*(e.w+1.29)/2,-.090,start*.5,e.w-1.29,.18,start,EDGE)
    e.box(0,-.090,span/2,2.59,.18,span,0x42413D,'rubber')


def cabinet(e,side):
    # Left/right as seen facing the next car. The brake recess and
    # number plate are on opposite doors of the equipment enclosure.
    s=-e.s*side
    def block(x,y,d,w,h,t,c,mat='steel'):
        e.box(s*x,y,d,w,h,t,c,mat)
    def pin(x,y,d,r=.005):
        e.m.rod(e.p(s*x,y,d),e.p(s*x,y,d-.003),r,0x4F5050,'steel',7)
    def label(x,y,d,w,h,slot,key='ntt_placards'):
        e.m.card(key,[e.p(s*x-e.s*u*w/2,y+v*h/2,d) for u,v in SQUARE],
                 slot,(1,4) if key=='rider_notices' else (3,2))

    block(1.036,1.032,-.242,.753,2.064,.562,STEEL)
    block(.655,1.037,-.241,.014,2.054,.558,0x525555)
    block(1.028,1.016,-.525,.759,2.032,.020,0xB8B9B7)
    block(.704,1.029,-.538,.063,2.058,.012,BRIGHT)
    block(1.378,.998,-.538,.016,1.996,.012,EDGE)
    block(1.058,.966,-.538,.560,1.718,.008,CHARCOAL)
    block(1.058,.966,-.542,.554,1.712,.005,BRIGHT)
    block(1.058,.966,-.546,.535,1.696,.006,0xAEB1B1)
    block(1.027,.049,-.534,.781,.098,.049,EDGE)
    block(1.027,.049,-.566,.781,.071,.018,STEEL)
    block(1.027,.013,-.586,.787,.018,.054,BRIGHT)
    # Finger catches, cam locks and exposed fasteners on the jamb.
    for x,y in ((.843,.952),(.855,1.584 if side>0 else .448)):
        block(x,y,-.551,.061,.099,.004,BRIGHT)
        block(x,y,-.555,.048,.088,.004,EDGE)
        block(x,y,-.558,.026,.076,.004,0x343634)
        block(x+.008,y,-.566,.013,.062,.018,STEEL)
        pin(x+.018,y+.032,-.559)
    for y in (.142,.580,1.036,1.49,1.899):
        pin(1.383,y,-.548)
    for y in (.367,1.398):
        block(1.328,y,-.553,.015,.149,.014,EDGE)
    # Small red door pilot and an irised lens just below the ceiling.
    block(.834,1.928,-.542,.118,.078,.010,STEEL)
    for x in (.785,.882):
        pin(x,1.928,-.547)
    for d,r,c,mat in ((-.551,.026,0x393839,'steel'),(-.564,.021,0x861816,'paint'),
                      (-.568,.013,0xF03F31,'light')):
        e.m.rod(e.p(s*.834,1.928,d+.009),e.p(s*.834,1.928,d),r,c,mat,10)
    if side>0:
        block(1.102,1.927,-.542,.383,.121,.007,BRIGHT)
        label(1.055,1.927,-.548,.2835,.0945,2,'rider_notices')
        label(1.243,1.936,-.548,.069,.069,4 if e.s>0 else 3)
    else:
        block(1.126,1.476,-.555,.257,.396,.011,EDGE)
        block(1.126,1.476,-.561,.244,.382,.008,BRIGHT)
        block(1.126,1.476,-.566,.219,.354,.006,0x818381)
        label(1.126,1.549,-.572,.190,.096,1)
        block(1.126,1.427,-.572,.123,.077,.008,0x333531)
        e.tube([(s*x,y,d) for x,y,d in (
            (1.074,1.453,-.571),(1.074,1.405,-.591),(1.079,1.399,-.591),
            (1.173,1.399,-.591),(1.178,1.405,-.591),(1.178,1.453,-.571))],.007,BRIGHT,n=6)
        for x in (.983,1.266):
            for y in (1.292,1.659):
                pin(x,y,-.552)
    # Wrap-around polished handrails on the face and inside the opening.
    for y in (.650,1.705):
        e.m.rod(e.p(s*.699,y,-.536),e.p(s*.699,y,-.552),.028,EDGE,'steel',9)
    e.tube([(s*.699,y,d) for y,d in (
        (.65,-.544),(.65,-.592),(.658,-.611),(.677,-.619),
        (1.678,-.619),(1.697,-.611),(1.705,-.592),(1.705,-.544))],.016,BRIGHT,n=9)
    e.tube([(s*x,y,-.016) for x,y in (
        (.651,.653),(.604,.653),(.590,.660),(.582,.676),
        (.582,1.633),(.590,1.650),(.605,1.657),(.651,1.657))],.015,BRIGHT,n=8)


def passage(e):
    span=e.f.L/2-e.f.end
    bellows(e,span)
    for s in SIDES:
        cabinet(e,s)
        # Only the stainless vestibule is rigid. The light-coloured panels
        # overlap in a narrow dark centre bead and a deep black toe guard.
        for x,y,w,h,c,mat in ((.657,1.041,.038,1.852,0xE3E2E2,'paint'),
                              (.660,.063,.055,.126,0x2A2728,'rubber')):
            e.box(s*x,y,(span+e.d)/2,w,h,span-e.d,c,mat)
            e.box(s*(x-w*.5),y,span-.004,.003,h,.008,0x515255,'rubber')
        e.box(s*.643,1.028,.052,.024,1.984,.032,EDGE)
        for d in (-.492,-.335,-.181):
            e.box(s*.647,1.021,d,.005,1.94,.010,0x292B2A,'rubber')
        for y in (.084,.82,1.661,1.964):
            e.m.rod(e.p(s*.652,y,-.227),e.p(s*.645,y,-.227),.005,0x474746,'steel',6)

    # Chamfered soffit, striped head and a recessed continuous wash light.
    e.box(0,2.122,-.246,2.762,.205,.583,STEEL)
    e.box(0,2.106,-.542,1.339,.171,.021,0x868889)
    e.box(0,2.108,-.554,1.236,.118,.006,0x181816,'rubber')
    for j in range(14):
        x=-.610+j*.083
        pts=[e.p(a,y,-.559) for a,y in (
            (x,2.050),(x+.039,2.050),(x+.128,2.165),(x+.089,2.165))]
        e.m.quad(*(pts if e.s<0 else pts[::-1]),0xF9BE33,'paint')
    e.box(0,2.008,-.257,1.303,.023,.556,0xBFC2C0)
    e.box(0,1.996,-.244,1.190,.016,.169,EDGE)
    e.box(0,1.984,-.244,1.121,.015,.106,0xFEFCF6,'light')
    e.box(0,2.043,(span+.02)/2,1.302,.163,span-.02,0xCECFCF,'paint')
    e.box(0,1.961,span-.006,1.286,.008,.012,0x848684,'rubber')
    # Three friction panels over the sliding floor bridge. Each half
    # includes its share of the centre plate. None cross the pitch plane.
    e.box(0,.004,(span-.548)/2,1.305,.008,span+.548,0x373736,'rubber')
    for j in range(3):
        d=span-.013-j*.458
        w=.026 if j==0 else .058
        e.box(0,.010,d,1.272,.005,w,0xBDBBB3)
        for i in range(-4,5):
            e.m.rod(e.p(.151*i,.012,d),e.p(.151*i,.013,d),.005,0x494741,'steel',6)
    for s in SIDES:
        e.tube([(s*.622,.010,-.441),(s*.377,.010,-.196),(s*.178,.010,-.038)],
               .005,BRIGHT,n=6)
        e.tube([(s*.621,.010,.386),(s*.412,.010,.246),(s*.208,.010,.052)],
               .005,BRIGHT,n=6)
    # The caution panel faces a rider walking towards the adjacent car.
    e.m.card('ntt_placards',[e.p(-e.s*u*.433,.0027,-.796+v*.172)
                            for u,v in SQUARE],0,(3,2),color=0xF2BE37)
