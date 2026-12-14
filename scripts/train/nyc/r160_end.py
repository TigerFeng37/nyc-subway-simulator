"""R143, R160 and R179 non-driving ends. Local heights start at the floor.

NYCT sheet-r160 views of the B car give the paired 30 × 75 in opening,
four lights, left grab irons, three door guards and 3.50 in gap between
anticlimbers. The rolled corners and attachment levels are fitted to the
photos of 9185 and 9812 in the rolling stock reference. The R143 uses the
same clear opening with one sliding leaf. The R179's rounder lights, door
pocket and lower pressing follow the delivery photo of 3014.
"""
from math import cos, pi, sin, sqrt
from bdivision_roof import N, section
from ends import ALLOY, BRIGHT, DULL, EDGE, INK, TRIM, SIDES
from mesh import rounded
from section import projector


# The pale moulding stands proud of the flat, brushed stainless leaves.
SHOULDER = 1.312
LINTEL = 1.905+.052
# After section.form. Keep these coincident with the moving spans in
# src/train/r160-guards.ts, including on the wider R179.
GUARD_EYES = ((1.41855,.15587),(1.41870,.69099),(1.38160,1.22818))


class IntermediateEnd:
    """B-car return ahead of the stainless shell seam.

    The centre doors are plumb. Each fixed light occupies a raked *plane*
    from the edge of the 30 inch opening to the start of the rolled corner.
    The end returns to the small, recessed side clevis outside this light.
    """
    def __init__(self,m,f,direction):
        super().__init__(m,f,direction)
        self.post,self.w = self.w,SHOULDER
        self.r143,self.r179 = f.code=='R143',f.code=='R179'
        self.relief = .022 if self.r143 else .034 if self.r179 else .026
        self.base = 0xc5c6c0 if self.r143 else 0xd0d1ca if self.r179 else 0xc2c6c7
        # Leaf setback and wing rake scaled from the A/B joint on the
        # NYCT elevation. Keep these independent of the anticlimber tip.
        self.rise = f.L/2-f.end-.260-self.d

    def windscreen(self,x0,x1,y0,y1,x,y,w,h,r,color,mat,door=False):
        # One wide, round-cornered light on the single R143 slider, two
        # tall capsules on each of the bi-parting door types.
        if door:
            if self.r143:
                w,h,r = .564,.862,.116
            elif self.r179:
                w,h,r = .198,.865,.091
        return super().windscreen(x0,x1,y0,y1,x,y,w,h,r,color,mat,door)

    def p(self,x,y,d):
        # Work in local panel coordinates so the glass, printed cards and
        # grab-iron feet share the inclination of the panel around them.
        u = abs(x)
        lift = self.rise-.214*max(0,u-.381)
        if u>SHOULDER:
            # Smoothly tighten the return, then land on the guard channel.
            t = min(1,(u-SHOULDER)/(self.post-SHOULDER))
            lift *= 1-t*t*(3-2*t)
        return super().p(x,y,d+lift)

    def box(self,x,y,d,width,height,depth,color,mat='steel'):
        if abs(x)+width/2<=.381:
            return super().box(x,y,d,width,height,depth,color,mat)
        # Fit the backing plates to each raked wing, including the large
        # map bezel which would otherwise cut the lining at one end.
        points = [self.p(x+i*width/2,y+j*height/2,d+self.s*k*depth/2)
                  for i in SIDES for j in SIDES for k in SIDES]
        for face in ((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)):
            self.m.quad(*(points[i] for i in face),color,mat)

    def bonnet(self):
        """Carry each roof station around the swept cap to the end wall."""
        from r160 import loft
        f,h,w = self.f,self.h,self.post
        self.place = projector(f)
        stations = []
        for k in range(N+1):
            u,v = section(f,k)[:2]
            t = (k/N)**2
            stations.append((u,v,u-(f.x-w)*t,v-.012*(1-t)))
        # Match two of the leading stations exactly to the door jamb and
        # window post. The opposite edge stays on the steel roof section.
        for knot in (.381,SHOULDER):
            i = min(range(len(stations)),key=lambda j: abs(stations[j][2]-knot))
            u,v,_,y = stations[i]
            stations[i] = u,v,knot,y
        arc = []
        for s in (self.s,-self.s):
            for u,v,x,y in (reversed(stations) if s==self.s else stations):
                a = super().p(s*u,v-f.F,0)
                b = self.p(s*x,y-f.F,self.d)
                arc.append((a,b))
        rows = []
        for i in range(7):
            angle = i*pi/12
            rows.append([(u+(x-u)*(1-cos(angle)),v+(y-v)*(1-cos(angle)),r+(z-r)*sin(angle))
                         for (u,v,r),(x,y,z) in arc])
        loft(self.m,rows,self.base)
        self.crown_rim = rows[-1]
        for j in (0,-1):
            edge = [row[j] for row in rows]
            side = [[(x,f.F+v,z) for x,_,z in edge] for v in (-.18,LINTEL,h)]
            loft(self.m,side[::-1] if j==0 else side,self.base)
            # Turn the underside in above the ribbed tread so there are
            # no coplanar faces below the end platform.
            for l,r in zip(side[0],side[0][1:]):
                self.m.quad(l,r,(0,r[1]+.006,r[2]),(0,l[1]+.006,l[2]),EDGE)

        # Extend the vinyl deck and ceiling from the steel seam to the
        # bulkhead. The outboard lining closes against the inclined sides.
        raw = super().p
        for s in SIDES:
            inner = [raw(s*f.inner,v,0) for v in (0,h)]
            edge = [self.p(s*self.w,v,.025) for v in (0,h)]
            self.band(inner,edge,self.lining,reverse=s>0,close=False)
            for v,color,mat in ((0,0x48464a,'floor'),(h,self.lining,'paint')):
                seam = [raw(s*x,v,0) for x in (0,.381,f.inner)]
                face = [self.p(s*x,v,.025) for x in (0,.381,self.w)]
                self.band(seam,face,color,mat,reverse=(v==0)==(s>0),close=False)
        self.m.box(raw(0,h+.002,0),(2*f.inner,.016,.012),DULL)

    def fixed(self,p,upper=True):
        # Invert the side fold at the sash and lintel. Keep the pane planar
        # and the top edge exactly coincident with the adjoining moulding.
        t = p
        for _ in range(8):
            tx,ty,_ = self.place(t,(0,0,1),upper)[0]
            if max(abs(tx-p[0]),abs(ty-p[1]))<1e-7:
                break
            t = t[0]+p[0]-tx,t[1]+p[1]-ty,t[2]
        return t


def closed_wing(end,s,a,top):
    """Draw the end moulding back to the common roof and corner radii."""
    from walls import FIXED_DEPTH
    d,h,w = end.d,end.h,end.w
    x,y = (.907,1.355) if end.r179 else (.895,1.341) if end.r143 else (.914,1.352)
    width,height,r = ((.562,.904,.127) if end.r179 else (.540,.898,.085)
                      if end.r143 else (.524,.889,.101))
    z = d+end.relief
    head = LINTEL
    samples = 5

    # The face plane in IntermediateEnd.p recedes 214 mm per metre.
    # Project the frame toward the aisle along that plane's normal. Keep
    # the exterior pressings and the original clear aperture in place.
    rake = .214
    glass = z-.010
    face = glass-FIXED_DEPTH*sqrt(1+rake*rake)
    def point(u,v,depth):
        shift = min(0,depth-glass)*rake/(1+rake*rake)
        return end.fixed(end.p(s*(u+shift),v,depth))

    def ring(margin,depth):
        return [point(u,v,depth) for u,v in
                rounded(x,y,width+2*margin,height+2*margin,r+margin,samples)]

    def surround(right,high,depth,bottom=-.18):
        return [end.p(s*u,v,depth) for u,v in
                ((right,high),(a,high),(a,bottom),(right,bottom)) for _ in range(samples+1)]

    # Brushed retainers, rolled lips, gasket and real recessed glass.
    pane = ring(0,glass)
    outside = surround(SHOULDER,head,z,.190 if end.r179 else -.18)
    for row,color,mat in ((ring(.051,z),end.base,'paint'),
                          (ring(.040,z+.005),DULL,'steel'),
                          (ring(.023,z+.009),BRIGHT,'steel'),
                          (ring(.016,z+.004),EDGE,'steel'),
                          (ring(.006,z+.006),TRIM,'rubber'),
                          (ring(0,z-.005),INK,'rubber'),(pane,EDGE,'rubber')):
        end.band(outside,row,color,mat,s<0)
        outside = row
    inside = surround(w,h,.025)
    for row,color,mat in ((ring(.045,.025),0xE0E2DF,'paint'),
                          (ring(.042,face+.003),DULL,'steel'),
                          (ring(.040,face),ALLOY,'steel'),
                          (ring(.012,face),BRIGHT,'steel'),
                          (ring(.010,face+.002),ALLOY,'steel'),
                          (ring(.008,face+.009),TRIM,'rubber'),
                          (ring(.006,glass-.014),EDGE,'steel'),
                          (ring(.004,glass-.010),TRIM,'rubber'),
                          (pane,INK,'rubber')):
        end.band(inside,row,color,mat,s>0)
        inside = row
    end.band([point(x,y,glass)]*len(pane),pane,0xffffff,'glass',s>0)

    # The long hinge is at the outboard jamb. Two recessed turns on
    # the door side retain the brushed inner frame (R160 car 8718).
    def plate(u,v,b,t):
        def corners(depth):
            return [point(u+i*b/2,v+j*t/2,depth)
                    for i,j in ((1,1),(-1,1),(-1,-1),(1,-1))]
        front = corners(face-.003)
        end.band(corners(face+.003),front,EDGE,'steel',s>0)
        end.m.quad(*front[::-s*end.s],ALLOY)

    plate(x+width/2+.040,y,.008,.612)
    u = x-width/2-.026
    for v in (y-.265,y+.265):
        plate(u,v,.025,.053)
        bolt = [point(u+.009*cos(j*pi/3),v+.009*sin(j*pi/3),face-.0036)
                for j in range(6)]
        end.band([point(u,v,face-.0036)]*6,bolt,EDGE,'steel',s<0)
        slot = [point(u+i*.0017,v+j*.006,face-.0042)
                for i,j in ((1,1),(-1,1),(-1,-1),(1,-1))]
        end.m.quad(*slot[::-s*end.s],INK)

    if end.r179:
        # The rounded kick recess also occurs on the *non-driving* end.
        # Press the lower panel back from the end wall above the tread.
        from r160 import loft
        shape=[]
        for i in range(21):
            t=i/20
            u=a+(w-a)*t
            cut=min(1,max(0,(min(t,1-t)-.064)/.136))
            lip=.007+.103*sqrt(1-(1-cut)**2)
            pocket=.044*min(1,cut*2.6)
            shape.append([end.p(s*u,v,z+off) for v,off in
                          ((-.18,0),(0,0),(.003,-pocket),(lip,-pocket),
                           (lip+.005,-.009),(lip+.014,0),(.190,0))])
        for i,tint in enumerate((DULL,EDGE,0x878683,0xa4a5a3,BRIGHT,end.base)):
            loft(end.m,[row[i:i+2] for row in shape],tint)
    # Three clevises remain on the end post when a car is uncoupled.
    for x,level in GUARD_EYES:
        def pin(y,offset):
            return end.fixed((s*x,end.f.F+y,end.s*(end.f.L/2-end.f.guard_setback+offset)),
                             y>=end.f.waist)
        end.m.box(pin(level,-.022),(.059,.078,.012),0x777b7b)
        for dy in (-.022,.022):
            end.m.box(pin(level+dy,-.004),(.038,.009,.033),EDGE)
        end.m.rod(pin(level-.031,0),pin(level+.031,0),.009,BRIGHT,'steel',6)


def moulding(end,a,top):
    """Return the smooth header around both rolled corners to the pins."""
    from r160 import loft
    head = LINTEL
    z = end.d+end.relief
    end.panel(-a,a,top,head,z,end.base,'paint')

    def outer(x,y):
        roll = max(0,(abs(x)-SHOULDER)/(end.post-SHOULDER))
        return end.p(x,y,end.d+end.relief*(1-roll*roll*(3-2*roll)))

    def join(x):
        # The top of each fixed light is a straight edge *after* the
        # shoulder fold. Sample it in that space to avoid a hairline gap.
        if not a<abs(x)<SHOULDER:
            return outer(x,head)
        s = 1 if x>0 else -1
        l,r = [end.place(outer(s*u,head),(0,0,1),True)[0] for u in (a,SHOULDER)]
        t = (abs(x)-a)/(SHOULDER-a)
        return end.fixed(tuple(u+t*(v-u) for u,v in zip(l,r)))

    rim = end.crown_rim
    upper = [join(x) for x,_,_ in rim]
    loft(end.m,[rim,upper],end.base)
    for s in SIDES:
        post = [x for x,_,_ in rim if s*x>=SHOULDER]
        loft(end.m,[[outer(x,y) for x in post] for y in (head,-.18)],end.base)


def connection(end,a,top):
    """Recessed sliding leaves, guard attachments and tread."""
    moulding(end,a,top)
    d,z = end.d,end.d+end.relief
    # Continuous returned lintel with a small radius at each top corner.
    def portal(r,depth):
        crown = rounded(0,top/2,2*(a+r),top+2*r,.015+r,4)[:10]
        return [end.p(u,v,depth) for u,v in [(a+r,0),*crown,(-a-r,0)]]
    previous = portal(.030,z)
    for offset,depth,col,mat in ((.020,z+.004,BRIGHT,'steel'),(.011,z+.002,DULL,'steel'),
                                 (0,z-.005,EDGE,'steel'),(-.005,d,TRIM,'rubber')):
        row = portal(offset,depth)
        end.band(previous,row,col,mat,close=False)
        previous = row
    # Flush, stainless pull handles above the kick plates. Keep all
    # hardware off the centre line of the single R143 light.
    for side in ((1,) if end.r143 else SIDES):
        u=side*(.302 if end.r143 else .116)
        end.box(u,.808,d+.004,.084,.128,.008,DULL)
        end.box(u,.810,d+.009,.058,.092,.004,TRIM,'rubber')
        end.box(u,.827,d+.013,.061,.019,.006,BRIGHT)
    # Offset grab bar and latch below the left light in the end elevation.
    k = -end.s
    for x in (.694,1.102):
        end.box(k*x,.812,z+.004,.044,.044,.009,DULL)
    end.tube([(k*u,v,t) for u,v,t in ((.694,.812,z),(.694,.812,z+.043),
               (.715,.812,z+.062),(1.081,.812,z+.062),(1.102,.812,z+.043),
               (1.102,.812,z))],.012,BRIGHT)
    end.box(k*.607,.584,z+.007,.055,.412,.016,DULL)
    end.tube([(k*.607,v,t) for v,t in ((.418,z),(.418,z+.040),(.438,z+.058),
              (.733,z+.058),(.753,z+.04),(.753,z))],.012,BRIGHT)
    end.box(k*.925,.763,z+.014,.117,.045,.029,EDGE)
    end.box(k*.925,.767,z+.032,.083,.020,.009,BRIGHT)

    # Splayed guards with a central vertical keeper and swaged sleeves.
    x = .464 if end.r143 else .468 if end.r179 else .531
    levels = (.751,1.055,1.359)
    sag = .342 if end.r143 else .232 if end.r179 else .263
    for y in levels:
        for side in SIDES:
            end.box(side*x,y,z+.009,.058,.078,.020,DULL)
            end.box(side*x,y,z+.032,.033,.032,.045,EDGE)
            end.m.rod(end.p(side*x,y,.145),end.p(side*(x-.048),y-.016,.159),
                      .016,BRIGHT,'steel',6)
        points = [(-x,y,.145),(-x+.056,y-.019,.162),(-.283,y-sag*.48,.163),
                  (-.066,y-sag+.018,.164),(0,y-sag,.164)]
        end.tube(points+[(-u,v,t) for u,v,t in reversed(points[:-1])],
                 .011,0x42413F,'rubber',6)
        end.m.rod(end.p(0,y-sag-.021,.164),end.p(0,y-sag+.021,.164),
                  .017,DULL,'steel',6)
    end.tube([(0,levels[0]-sag,.164),(0,levels[-1]-sag,.164)],.008,TRIM,'rubber',6)
    from r160 import anticlimber
    anticlimber(end)
