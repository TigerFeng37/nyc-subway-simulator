"""NYCT cast equalizer-bar trucks for the R46, R62/A and R68/A.

The build sheets identify the journals, dampers and tread-brake units.
Proportions are estimated from car 6244 (nycsubway.org photo 133068),
the 207 St overhaul shop (erausa.org/img/photos/2017/08-05/16.jpg)
and Christopher Payne's shop-floor photograph of R62 car 1469.
Wheel gauge, axle spacing, motors and gear cases stay in equipment.py.
"""
from math import cos, sin, tau

from equipment import AXLE_OFFSET, GAUGE, TREAD_RADIUS, SIDES
from mesh import unit


CAST = 0x52463F
EDGE = 0x685D53
DARK = 0x302C29
RUST = 0x694B36
IRON = 0x8A8277
ZINC = 0xB1AB9C
HOSE = 0x252527


class Frame:
    """One truck side, with two pedestals and a continuous equalizer.

    Local coordinates are distance from the car centreline, height above
    rail and longitudinal distance from the bolster. The side frames share
    one handed pattern. Flexible leads run to opposite corners.
    """
    def __init__(self,m,f,z,s):
        self.m,self.z,self.s = m,z,s
        self.deck = f.F-.194
        self.pullman = f.code=='R46'
        self.short = f.code.startswith('R62')
        self.nyab = f.code in ('R62A','R68')
        self.timken = f.code=='R68A'

    def p(self,x,y,u):
        return self.s*x,y,self.z+u

    def block(self,x,y,u,w,h,l,c,material='steel'):
        self.m.box(self.p(x,y,u),(w,h,l),c,material)

    def pipe(self,path,r,c,material='steel',n=6,caps=False):
        self.m.tube([self.p(*v) for v in path],r,c,material,n,caps)

    def pin(self,x,y,u,r=.012,c=IRON):
        # Castings and mounting clips hide the shank and inner face.
        points = [self.p(x,y+r*cos(i*tau/6),u+r*sin(i*tau/6)) for i in range(6)]
        for i in range(2,6):
            a,b = points[i-1:i+1]
            self.m.tri(points[0],a if self.s>0 else b,b if self.s>0 else a,c)

    def span(self,t,x0,x1,rows,c):
        """Cast side profile. Each station describes an upper and lower edge."""
        previous = None
        for u,top,bottom in rows:
            row = [self.p(x,h,t*u) for x,h in
                   ((x0,bottom),(x1,bottom),(x1,top),(x0,top))]
            if previous:
                for k,color in enumerate((DARK,DARK,c,EDGE)):
                    quad = (previous[k-1],previous[k],row[k],row[k-1])
                    self.m.quad(*(quad if t*self.s>0 else reversed(quad)),color)
            else:
                first=row
            previous=row
        if rows[0][0]>0:
            self.m.quad(*(first if t*self.s<0 else reversed(first)),DARK)
        self.m.quad(*(row if t*self.s>0 else reversed(row)),CAST)

    def wheel(self,t):
        """Plain dished web, polished tread, 26 mm flange. Smooth radial
        normals give a continuous highlight between the two machined lips.
        """
        r = TREAD_RADIUS
        u = t*AXLE_OFFSET
        profile = ((-.040,.115,CAST),(-.042,r+.018,EDGE),(-.027,r+.026,IRON),
                   (-.014,r+.023,0x989690),(0,r,0xB8B5AE),(.093,r,IRON),
                   (.098,r-.010,0x685A4E),(.093,.368,0x483B32),
                   (.051,.278,0x392F29),(.122,.106,CAST))
        circle = [(cos(i*tau/32),self.s*sin(i*tau/32)) for i in range(32)]
        for (x,a,c),(y,b,_) in zip(profile,profile[1:]):
            surface = self.m._prim('chrome' if x==0 else 'steel')
            ring=[]
            for cy,sz in circle:
                n=unit((self.s*(a-b),(y-x)*cy,(y-x)*sz))
                ring.append([surface.vertex(self.p(GAUGE/2+d,r+h*cy,u+h*sz),n,c)
                             for d,h in ((x,a),(y,b))])
            for i,(j,k) in enumerate(ring):
                q,p = ring[i-1]
                surface.indices.extend((q,j,k,q,k,p))
                self.m.count+=2

    def beam(self,t):
        # Low, bowed end transom. The ends turn up sharply to join the frame
        # above the wheel. In end views the axle is visible through the dip.
        previous=None
        for x,lo,hi in ((0,.386,.495),(.497,.386,.495),(.567,.393,.508),
                        (.614,.418,.545),(.644,.457,.650),(.662,.573,.703),
                        (.704,.641,.734),(.772,.657,.734),(.998,.657,.734)):
            row = [self.p(x,y,t*u) for u,y in
                   ((1.511,lo),(1.577,lo),(1.577,hi),(1.511,hi))]
            if previous:
                for i,c in enumerate((DARK,DARK,CAST,EDGE)):
                    face = (previous[i-1],previous[i],row[i],row[i-1])
                    self.m.quad(*(face if self.s*t<0 else reversed(face)),c)
            previous=row
        self.block(.393,.501,t*1.562,.126,.283,.085,CAST)
        self.block(.393,.539,t*1.607,.091,.138,.012,EDGE)
        self.block(.393,.414,t*1.617,.193,.028,.116,DARK)

    def wing(self,t):
        # One casting over two journal boxes. The flared lower edge around
        # each opening and the pedestal tie are separate from the journal.
        stations = ((0,.781,.560),(.288,.781,.560),(.459,.768,.579),
                    (.723,.756,.579),(.822,.743,.610),(.873,.743,.638),
                    (1.210,.743,.638),(1.262,.734,.604),(1.379,.734,.654),
                    (1.571,.734,.657))
        self.span(t,.837,1.042,stations,CAST)
        self.span(t,1.040,1.065,[(u,h,h-.029) for u,h,_ in stations],0x63574D)
        for u in (.816,1.266):
            self.span(t,.85,1.034,((u-.057,.682,.351),(u-.045,.682,.254),
                                     (u+.045,.682,.254),(u+.057,.682,.351)),CAST)
            self.block(1.035,.497,t*u,.029,.263,.042,EDGE)
        self.block(.943,.249,t*AXLE_OFFSET,.204,.034,.559,0x453A33)
        for u in (.814,1.266):
            self.pin(1.046,.248,t*u,.015)
        self.beam(t)

    def journal(self,t):
        # SKF on the replacement R46 truck, Koyo on the R62/A and R68,
        # Timken on the R68A. All have an exposed three-bolt axle end.
        u=t*AXLE_OFFSET
        r=TREAD_RADIUS
        self.block(.942,r,u,.222,.307,.322,0x493C34)
        self.block(.940,.586,u,.235,.050,.281,EDGE)
        self.block(.952,.292,u,.227,.032,.287,DARK)
        metal = 0xAAA292 if self.pullman else 0x928F83 if self.timken else 0x9D978C
        previous = None
        for x,rad,c in ((1.051,.145,CAST),(1.072,.137,0x685D54),(1.076,.114,DARK),
                        (1.090,.104,0x302B28),(1.110,.095,EDGE)):
            ring = [self.p(x,r+rad*cos(i*tau/12),u+self.s*rad*sin(i*tau/12)) for i in range(12)]
            if previous:
                for i,point in enumerate(ring):
                    self.m.quad(previous[i-1],previous[i],point,ring[i-1],c)
            previous=ring
        # A bright witness stripe over the weathered end cap.
        for i in range(4,11):
            self.m.tri(ring[2],ring[i-1],ring[i],0x625C53)
        for i in (0,1,2):
            self.m.tri(ring[10],ring[i-1],ring[i],metal)
        for i in range(3):
            a=tau*i/3
            v,w=r+.054*cos(a),u+.054*sin(a)
            self.pipe([(1.109,v,w),(1.122,v,w)],.017,0x483B33,caps=True)
            self.pin(1.123,v,w,.012,0x9C8A69)
        self.pin(1.111,r,u,.019,0x756659)

    def equalizer(self,t):
        # Deep bar between the pedestals, rising to the bearing at each end.
        self.span(t,.889,.993,((0,.344,.216),(.584,.344,.216),(.676,.357,.220),
                                (.743,.412,.250),(.804,.537,.378),(.898,.592,.469)),0x40362F)
        self.span(t,.992,1.099,((.768,.491,.252),(.872,.481,.252),
                                (.929,.366,.254),(.982,.322,.281)),CAST)
        self.block(1.095,.372,t*.771,.113,.240,.041,EDGE)

    def coil(self,t):
        # Service grime dulls the yellow and blue seen on shop-floor units.
        u=t*.539
        finish = 0xAC7630 if self.short else 0x364F66 if self.pullman else 0x3E5868
        for y in (.351,.562):
            self.block(.957,y,u,.25,.034,.270,DARK)
        path=[]
        for i in range(26):
            a=tau*i/8
            path.append((.958+.098*cos(a),.359+.194*i/25,u+.098*sin(a)))
        self.pipe(path,.026,finish,'paint',5)

    def brakes(self,t):
        # Shoes follow the inner quadrant of the tyre. The cylinder, air
        # line and support are behind the side member, clear of the tread.
        self.span(t,.715,.809,((.505,.557,.335),(.567,.557,.331),
                                (.605,.518,.347)),0x473834)
        self.block(.723,.494,t*.497,.103,.233,.050,EDGE)
        self.pipe([(.722,.507,t*.491),(.720,.679,t*.453)],.039,CAST)
        # The NYAB TBU and WABCO units have different housing ends.
        y=.641 if self.pullman else .661
        r=.106 if self.pullman else .121 if self.nyab else .114
        self.pipe([(.528,y,t*.480),(.731,y,t*.480)],r,0x393532,n=8,caps=True)
        self.pipe([(.521,y,t*.480),(.548,y,t*.480)],r+.008,IRON,n=8)
        if self.nyab:
            self.block(.513,y,t*.480,.034,.159,.157,CAST)
        elif self.pullman:
            self.pipe([(.410,y,t*.480),(.53,y,t*.480)],.077,DARK,n=8,caps=True)
            self.pipe([(.425,y,t*.480),(.443,y,t*.480)],.083,EDGE,n=8)
        else:
            self.pipe([(.486,y,t*.480),(.53,y,t*.480)],.068,DARK,n=8,caps=True)

    def bolster(self):
        # Upper spring plank and the body bearing below the floor.
        self.block(.807,.748,0,.366,.160,.489,CAST)
        self.block(.776,(self.deck+.780)/2,0,.264,self.deck-.863,.317,DARK)
        self.block(.776,self.deck-.033,0,.308,.044,.342,EDGE)
        self.block(.776,self.deck-.006,0,.292,.012,.308,ZINC)
        for t in SIDES:
            self.block(.819,.829,t*.21,.092,.150,.064,CAST)
        # A transverse snubber runs from the bolster to the inboard bracket.
        c = 0x575754 if self.pullman else 0x255179 if self.short else 0x535D60
        self.pipe([(.176,.868,.118),(.537,.827,.163)],.051,c,'paint',8,True)
        self.pipe([(.515,.830,.16),(.718,.806,.188)],.022,IRON,'chrome')
        self.block(.227,.805,.118,.133,.147,.112,CAST)
        self.block(.174,.875,.118,.048,.099,.121,EDGE)

    def collector(self):
        # Insulated beam bolted between the equalizer ends. The steel
        # collector wraps around it and steps out to the third-rail shoe.
        self.block(1.091,.314,0,.103,.133,1.508,0xAB804D,'paint')
        for t in SIDES:
            self.block(1.144,.315,t*.673,.032,.165,.186,0x493D34)
            self.block(1.161,.314,t*.673,.004,.133,.026,EDGE)
            for u in (.626,.719):
                for y in (.278,.352):
                    self.pipe([(1.155,y,t*u),(1.187,y,t*u)],.015,0x958A74,caps=True)
        self.block(1.138,.358,0,.146,.208,.353,DARK)
        self.block(1.167,.461,0,.139,.018,.379,EDGE)
        self.block(1.228,.419,0,.056,.073,.349,0x151718)
        self.block(1.230,.420,0,.064,.035,.251,0x773B29,'paint')
        self.pipe([(1.190,.315,-.192),(1.190,.315,.192)],.042,0x605147,n=8,caps=True)
        for t in SIDES:
            self.block(1.22,.36,t*.154,.035,.187,.033,0x746555)
            for y in (.292,.400):
                self.pin(1.239,y,t*.154,.016,0xC2B196)
        # A bowed foot with both tips turned up, carried on a tapered neck.
        self.span(1,1.130,1.181,((0,.326,.191),(.044,.326,.191),(.073,.253,.191)),CAST)
        self.span(-1,1.130,1.181,((0,.326,.191),(.044,.326,.191),(.073,.253,.191)),CAST)
        for t in SIDES:
            self.span(t,1.132,1.295,((0,.193,.164),(.092,.193,.164),
                                     (.122,.205,.177),(.136,.220,.199)),0x8D7965)
        self.pipe([(1.158,.310,.076),(1.186,.260,.057),(1.218,.204,0)],.023,RUST)

    def plumbing(self):
        # Air pipe with a union behind each wheel. Bring the end hose down
        # around the outboard corner, leaving the axle cap fully exposed.
        t=self.s
        self.pipe([(1.066,.725,-1.421*t),(1.078,.725,-.902*t),
                   (1.084,.691,-.755*t),(1.084,.691,.705*t),
                   (1.082,.728,.879*t),(1.075,.728,1.433*t)],.019,0x716357)
        self.pipe([(1.046,.680,-1.216*t),(1.073,.639,-.660*t),
                   (1.073,.638,.531*t),(1.03,.662,.852*t)],.016,0x483E38)
        for u,y in ((-.86,.72),(-.44,.691),(.37,.691),(1.155,.728)):
            self.block(1.063,y-.017,u*t,.087,.093,.029,0x74665A)
            self.pin(1.107,y,u*t,.009)
        for u in (-1.401,1.409):
            self.pipe([(1.075,.726,t*u-.032),(1.075,.726,t*u+.032)],.026,IRON)
        self.block(1.059,.363,1.316*t,.120,.147,.142,CAST)
        self.pipe([(1.075,.726,t*1.429),(1.101,.707,t*1.498),
                   (1.124,.618,t*1.555),(1.124,.432,t*1.540),
                   (1.113,.377,t*1.476),(1.112,.363,t*1.363)],.018,HOSE,'rubber')
        self.pipe([(1.11,.363,t*1.344),(1.11,.363,t*1.42)],.028,IRON)
        self.pin(1.12,.365,t*1.313,.029,0x877251)
        self.pipe([(1.08,.726,t*1.442),(1.091,.718,t*1.472)],.024,0x9C896C)
        if t*self.z>0:
            self.block(1.078,.273,t*1.316,.084,.143,.076,0x433933)
            self.block(1.111,.273,t*1.316,.036,.087,.051,EDGE)
            self.pin(1.130,.276,t*1.316,.018,IRON)
            self.span(t,1.076,1.108,((1.267,.121,.092),(1.300,.266,.092),
                                      (1.331,.266,.092),(1.362,.121,.092)),IRON)
        self.pipe([(1.038,.608,-.276*t),(1.103,.523,-.286*t),
                   (1.132,.448,-.249*t),(1.159,.390,-.164*t)],.019,HOSE,'rubber')
        self.pipe([(1.075,.728,-1.416*t),(1.06,.723,-1.484*t),
                   (.980,.722,-1.517*t),(.862,.718,-1.516*t)],.018,HOSE,'rubber')
        # Motor leads loop below the bolster and terminate in a junction
        # case inboard of the equalizer. Keep them clear of the spring.
        self.block(.718,.483,-.028,.149,.171,.283,0x3A3631)
        for j in range(3):
            y=.448+j*.040
            self.pipe([(.769,y,-.125),(.831,y-.009,-.144),
                       (.849,y-.023,-.195),(.834,y-.026,-.311),
                       (.771,y,-.408),(.643,y+.084,-.435)],
                      .016,0x493C35 if j==1 else HOSE,'rubber',5)
            self.pin(.793,y,.082,.010,IRON)

    def build(self):
        for t in SIDES:
            self.wing(t)
            self.journal(t)
            self.equalizer(t)
            self.coil(t)
            self.brakes(t)
        self.bolster()
        self.collector()
        self.plumbing()


def equalizer_truck(m,f,z):
    frames = [Frame(m,f,z,s) for s in SIDES]
    for frame in frames:
        frame.build()
    for t in SIDES:
        number = (1 if z<0 else 3)+int(t>0)
        axle = z+t*AXLE_OFFSET
        with m.node('wheelset_'+str(number),(0,TREAD_RADIUS,axle),parent=m.name):
            m.rod((-1.02,TREAD_RADIUS,axle),(1.02,TREAD_RADIUS,axle),.115,CAST,'steel',10)
            for frame in frames:
                frame.wheel(t)
