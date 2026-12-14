"""Fabricated NTT trucks, in metres relative to the top of rail.

NYCT sheets R142, R142A, R143, R160 (see NTT.md). Primary suspension is
chevron rubber on the R142, radius arms on the others. The car rests on
two air bags. End brackets, shoe rigging and the axle pickups are fitted
to the photographs. One material per moving part keeps draw calls low.
"""
from math import cos, sin, tau
from mesh import circle, unit
from equipment import AXLE_OFFSET, GAUGE, SIDES, TREAD_RADIUS as R

BLACK = 0x242427
HOSE = 0x17191D
PLATE = 0x464342
IRON = 0x686560
BRIGHT = 0xACA8A0


def wheelset(m, z, t):
    """Machined web, flange and polished tread. Share the vertices in each
    turned band. A small balance mark rotates with each outer tyre lip.
    """
    axle = z+t*AXLE_OFFSET
    index = (1 if z<0 else 3)+int(t>0)
    with m.node('wheelset_'+str(index),(0,R,axle),parent=m.name):
        m.rod((-1.02,R,axle),(1.02,R,axle),.115,PLATE,'steel',10,False)
        p = m._prim('steel')
        section = ((-.040,.110,PLATE),(-.042,R+.018,IRON),(-.027,R+.026,0x9b938b),
                   (-.014,R+.023,0x91897D),(0,R,0xDADAD5),(.093,R,0x948E87),
                   (.098,.376,0x5B534C),(.049,.282,0x433E3A),(.121,.106,PLATE))
        for side in SIDES:
            # Rotate the flange out to the same gauge on both rails.
            def point(d,r,cy,sz):
                return side*(GAUGE/2+d), R+cy*r, axle+side*sz*r
            for (x,a,col),(y,b,_) in zip(section,section[1:]):
                ring = []
                for cy,sz in circle(28):
                    n=unit((side*(a-b),(y-x)*cy,side*(y-x)*sz))
                    ring.append([p.vertex(point(d,r,cy,sz),n,col)
                                 for d,r in ((x,a),(y,b))])
                for i,(j,k) in enumerate(ring):
                    q,v=ring[i-1]
                    p.indices.extend((q,j,k,q,k,v))
                    m.count+=2
            a=t*.67
            m.quad(*(point(d,r,cos(a+v),sin(a+v)) for d,r,v in
                     ((.095,.423,-.022),(.100,.386,-.022),
                      (.100,.386,.022),(.095,.423,.022))),0xAA997C)


class Frame:
    """One side of the welded truck frame. u runs along the track."""
    def __init__(self, m, f, s, z):
        self.m,self.s,self.z = m,s,z
        self.deck=f.F-.194
        self.chevron=f.code=='R142'
        self.new=f.new
        self.coat=0x37383A if f.new else 0x454341 if f.code in ('R179','R188') else 0x504943
        self.x=.970 if f.new else .953
        self.tone=0xB52F28 if f.new or f.code=='R179' else 0x795144 if f.code in ('R143','R160A','R160') else 0x674A39

    def p(self,x,h,u):
        return x*self.s,h,u+self.z

    def box(self,x,h,u,w,d,l,c):
        self.m.box(self.p(x,h,u),(w,d,l),c)

    def rod(self,a,b,r,c,n=6,caps=False):
        self.m.rod(self.p(*a),self.p(*b),r,c,'steel',n,caps)

    def cable(self,path,r,c=HOSE):
        self.m.tube([self.p(*v) for v in path],r,c,'steel',5,False)

    def disk(self,x,h,u,r,c,n=6):
        ring=[self.p(x,h+r*cy,u+self.s*r*sz) for cy,sz in circle(n)]
        for i in range(2,n):
            self.m.tri(ring[0],ring[i-1],ring[i],c)

    def panel(self,x,h,u,w,d,c):
        self.m.quad(*(self.p(x,h+v*d/2,u+self.s*a*w/2)
                      for a,v in ((-1,-1),(-1,1),(1,1),(1,-1))),c)

    def web(self,t,x0,x1,stations,c):
        """Deep, radiused main rail and its folded lower flange."""
        previous=None
        for u,top,bottom in stations:
            row=[self.p(x,h,u*t) for x,h in ((x0,bottom),(x1,bottom),(x1,top),(x0,top))]
            if previous:
                for k,col in enumerate((BLACK,BLACK,c,IRON)):
                    quad=(previous[k-1],previous[k],row[k],row[k-1])
                    self.m.quad(*(quad if self.s*t>0 else reversed(quad)),col)
            else:
                first=row
            previous=row
        if stations[0][0]:
            self.m.quad(*(first if self.s*t<0 else reversed(first)),c)
        self.m.quad(*(row if self.s*t>0 else reversed(row)),PLATE)

    def rail(self,t):
        x=self.x
        shoulder=((0,.633,.395),(.382,.633,.395),(.510,.692,.440),
                  (.685,.809,.584),(.783,.841,.673),(1.266,.841,.667),
                  (1.347,.814,.641),(1.435,.775,.641))
        self.web(t,x-.109,x+.103,shoulder,self.coat)
        self.web(t,x-.117,x+.117,[(u,hi,hi-.022) for u,hi,lo in shoulder],IRON)
        self.box(x+.104,.529,t*.332,.022,.191,.025,PLATE)
        self.box(x+.104,.739,t*1.272,.022,.098,.026,PLATE)
        # Downward-facing tread brake and shoe. The arm clears the flange.
        self.box(.767,.407,t*1.522,.115,.258,.078,0x39332E)
        self.box(.877,.451,t*1.578,.274,.092,.088,PLATE)
        self.rod((x,.700,t*1.366),(x,.451,t*1.578),.052,self.coat,7)
        self.disk(x+.063,.451,t*1.578,.021,IRON)
        # Axlebox and turned bearing cover.
        z=t*AXLE_OFFSET
        self.box(x,R,z,.217,.278,.281,self.coat)
        self.rod((x+.098,R,z),(x+.126,R,z),.134,PLATE,12)
        self.rod((x+.126,R,z),(x+.155,R,z),.116,0x2E2F2E,12,True)
        self.disk(x+.156,R,z,.065,0x4E4845,10)
        for j in range(3):
            self.disk(x+.158,R+.087*cos(tau*j/3),z+.087*sin(tau*j/3),.015,BRIGHT)
        if t==self.s:
            # Fixed tachometer pickup, separate from the rotating web.
            self.rod((x+.154,R,z),(x+.202,R,z),.042,IRON,8,True)
            self.cable([(x+.193,.439,z),(x+.216,.406,z+.065*t),
                        (x+.190,.399,z+.180*t),(x+.163,.477,z+.26*t),
                        (x+.083,.718,z+.295*t)],.013)
        if self.chevron:
            # Paired laminations slope toward the journal at either end.
            for sign in SIDES:
                offset=sign*t
                self.web(offset,x-.076,x+.079,[(offset*z+.108,.660,.530),
                         (offset*z+.210,.726,.315),(offset*z+.262,.722,.333)],BLACK)
                for j in range(3):
                    def face(h,d):
                        return self.p(x+.080,h,z+offset*(d+.022*j))
                    self.m.quad(face(.624,.126),face(.641,.132),
                                face(.398,.203),face(.387,.198),IRON)
        else:
            self.web(t,x-.088,x+.096,((.505,.526,.368),(.625,.489,.371),
                                       (.861,.495,.292),(1.058,.534,.290)),self.coat)
            self.rod((x+.096,.455,t*.548),(x+.127,.455,t*.548),.066,BLACK,8,True)
            self.disk(x+.128,.455,t*.548,.039,IRON)
            # Seat and isolator above the swinging radius arm.
            self.rod((x,.558,z),(x,.689,z),.116,BLACK,10)
            for h in (.567,.609,.651):
                self.rod((x,h,z),(x,h+.015,z),.128,IRON,10)
        # Diagonal damper runs from a clevis on the rail to the car body.
        u=.562*t
        self.rod((x+.123,.548,u),(x+.123,.861,.27*t),.026,BRIGHT)
        self.rod((x+.123,.543,u),(x+.123,.726,.396*t),.046,BLACK)
        for h,w in ((.548,u),(.861,.27*t)):
            self.rod((x+.076,h,w),(x+.155,h,w),.046,PLATE,8,True)
            self.disk(x+.157,h,w,.024,BRIGHT)

    def spring(self):
        x=self.x
        # Three convolutions beneath a wide support pad.
        self.box(x,.646,0,.474,.043,.622,PLATE)
        self.box(x,self.deck-.023,0,.492,.046,.715,self.coat)
        last=None
        for h,r in ((.660,.190),(.688,.225),(.730,.232),(.742,.221),
                    (.758,.239),(.806,.241),(.819,.225),(.835,.238),
                    (.878,.226),(self.deck-.043,.192)):
            row=[self.p(x+r*cx,h,r*sz) for cx,sz in circle(12)]
            if last:
                for i,pt in enumerate(row):
                    band=(last[i-1],row[i-1],pt,last[i])
                    self.m.quad(*(band if self.s>0 else reversed(band)),
                                0x373535 if r<.228 else 0x222327)
            last=row

    def shoe(self):
        # Insulated drop hangers, contact beam, shunt and a burnished
        # sliding plate with a ramp at either end.
        for t in SIDES:
            self.box(1.072,.433,t*.326,.090,.270,.075,self.coat)
            self.box(1.129,.346,t*.326,.124,.104,.133,BLACK)
            self.disk(1.212,.332,t*.326,.025,BRIGHT)
            self.rod((1.119,.317,t*.25),(1.22,.202,t*.107),.023,IRON)
        self.box(1.159,.315,0,.098,.124,.888,self.tone)
        self.box(1.199,.323,0,.031,.132,.345,PLATE)
        for t in SIDES:
            self.box(1.201,.315,t*.355,.035,.162,.091,self.tone)
            self.disk(1.220,.277,t*.356,.014,BRIGHT,8)
            self.disk(1.220,.358,t*.356,.014,BRIGHT,8)
            self.rod((1.207,.320,t*.159),(1.232,.231,t*.087),.022,BRIGHT,7)
        self.panel(1.216,.333,0,.223,.054,BLACK)
        self.panel(1.217,.342,-.053,.090,.014,BRIGHT)
        for t in SIDES:
            self.disk(1.217,.311,.130*t,.012,BRIGHT)
            self.web(t,1.142,1.292,((0,.201,.164),(.195,.201,.164),
                     (.221,.205,.169),(.261,.243,.207)),0x897B67)
        self.cable([(1.197,.315,0),(1.230,.440,-.040),(1.22,.489,-.23),
                    (1.166,.511,-.34),(1.046,.639,-.559)],.018)
        self.rod((1.19,.33,.058),(1.15,.432,.113),.021,IRON)
        # Data plate, pressure pipe and speed lead on the outside face.
        self.panel(1.080,.551,0,.322,.101,0x24272A)
        self.panel(1.082,.551,-.061,.139,.048,0x969184)
        self.panel(1.084,.552,-.061,.111,.010,BLACK)
        self.cable([(1.053,.651,-1.37),(1.101,.709,-1.281),
                    (1.115,.716,-.853),(1.139,.654,-.681),
                    (1.120,.561,-.520),(1.031,.546,-.318)],.021)
        self.cable([(1.019,.851,.32),(1.098,.820,.341),
                    (1.133,.727,.49),(1.114,.635,.637),
                    (1.089,.667,.866),(1.046,.684,1.053)],.017)


def build(m,f,z):
    # The NYCT sheets place the motor truck at opposite ends on the
    # Bombardier and Kawasaki IRT B cars. Keep one unpowered truck there.
    trailer=not f.cab and ((f.code=='R142' and z<0) or
                            (f.code in ('R142A','R188') and z>0))
    m.node_extras[m.name]=dict(motor=not trailer,
                                primary='chevron' if f.code=='R142' else 'radius-arm')
    for t in SIDES:
        if not trailer:
            m.rod((-.565,.46,z+t*.542),(.565,.46,z+t*.542),.237,BLACK,'steel',10)
            m.box((t*.507,.455,z+t*.781),(.235,.394,.888),0x413F39)
        frame=Frame(m,f,t,z)
        for end in SIDES:
            frame.rail(end)
        frame.spring()
        frame.shoe()
        # Lateral brake lines, carrier and a steel guard plate. Keep
        # everything on the truck frame, clear of the turning wheels.
        for b in SIDES:
            u=1.462*b
            frame.box(.827,.392,u,.227,.216,.094,0x363538)
            frame.box(.820,.410,u+b*.061,.174,.223,.034,0x474748)
            frame.rod((.86,.340,u),(.92,.668,u-b*.056),.031,IRON)
            frame.cable([(.967,.520,u),(.995,.531,u+b*.053),(.997,.661,u+b*.032),
                         (1.012,.701,u-b*.022),(1.038,.704,u-b*.117)],.012)
        frame.box(.495,.458,t*1.498,.782,.124,.137,PLATE)
        wheelset(m,z,t)



def bolster(m,f,z):
    """Fixed cross-bearer, drop brackets and height control linkage.

    On 4049 and 9011 the two deep, stepped brackets either side of the
    bolster are attached to the sill, outboard of the air springs. Only
    the truck below steers. Leave a clear slot for its yaw and shoe leads.
    """
    underside=f.F-.187
    m.box((0,underside-.103,z),(.772,.193,1.51),0x2A2B2E)
    m.box((0,underside-.036,z),(2.414,.072,.578),0x27292B)
    for s in SIDES:
        fwd=-1 if z<0 else 1
        side=Frame(m,f,s,z)
        x=f.x-(.078 if f.L<16 else .094)
        grey=0x697379 if f.new else 0x686767 if f.code=='R179' else 0x68645C
        # The tucked longitudinal sill and inboard bolster flange darken
        # the recess above each tyre, without a solid skirt behind it.
        side.box(.492,underside-.063,0,.170,.125,3.118,0x292927)
        side.box(.551,underside-.131,0,.089,.022,3.018,PLATE)
        side.box(x-.072,underside-.029,0,.190,.062,.927,grey)
        for t in SIDES:
            side.rod((.578,.716,t*.214),(.529,.853,t*.875),.055,PLATE)
            side.rod((.546,.798,t*.649),(.524,.858,t*.875),.075,0x504E48)
            side.box(.580,.876,t*.911,.207,.094,.124,BLACK)
            side.box(x-.08,underside-.044,t*.37,.208,.066,.091,0x454749)
        # Cast side cheeks and the flat, serviceable centre cover. The
        # lower web points at the shoe crossbeam, leaving both dampers free.
        for t in SIDES:
            stations=((.006,underside-.021,underside-.231),
                      (.179,underside-.021,underside-.231),
                      (.199,underside-.021,underside-.338),
                      (.234,underside-.021,underside-.434),
                      (.302,underside-.021,underside-.434),
                      (.472,underside-.021,underside-.041))
            side.web(t,x-.073,x+.014,stations,grey)
            side.rod((x+.011,underside-.061,t*.115),(x+.022,underside-.061,t*.115),.012,BRIGHT,6,True)
            side.rod((x+.012,underside-.379,t*.277),(x+.019,underside-.379,t*.277),.016,PLATE,6,True)
            side.rod((x-.044,underside-.407,t*.255),(x-.086,.442,t*.277),.015,IRON)
        side.box(x+.011,underside-.147,0,.061,.192,.372,BLACK)
        side.box(x+.045,underside-.145,0,.018,.177,.339,0x35383A)
        side.panel(x+.055,underside-.132,0,.153,.034,0xAEAFA4)
        side.panel(x+.056,underside-.127,0,.131,.008,0x4D5054)
        for t in SIDES:
            side.disk(x+.057,underside-.071,t*.136,.010,IRON)
            side.disk(x+.057,underside-.213,t*.136,.010,IRON)
        side.cable([(x+.033,underside-.145,.145*fwd),(x+.047,underside-.136,.232*fwd),
                    (x+.042,underside-.058,.296*fwd),(x+.004,underside-.056,.451*fwd),
                    (x-.042,underside-.056,.488*fwd),(x-.091,underside,.508*fwd)],.012)
