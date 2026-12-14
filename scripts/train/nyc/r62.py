"""Kawasaki and Bombardier IRT end mouldings, including the coupled ends.

Car sheets at images.cf.nycsubway.org/images/cars/sheet-r62{,a}.jpg.
The brow, fittings and colours are visual fits to NYCS_R62_front.jpg,
nycsubway.org pictures 114455, 161494 and NYCT Forums gallery image 497.
The intermediate end panels follow interior photos of 1338, 2144 and 2458.
Coordinates use End.p: metres above the sill and outward from the deck.
"""
from math import cos, exp, hypot, pi, sin

from ends import ALLOY, BRIGHT, DULL, EDGE, INK, SIDES, TRIM, CabEnd
from legacy import _section, sheet_limits
from mesh import cross, rounded, sub, unit


def sweep(m,rows,shade,mat='enamel'):
    """A continuous highlight across the cast surface. The diffuse colour
    at each sample includes dirt collected at fittings and at the belt.
    """
    p = m._prim(mat)
    for j,row in enumerate(rows):
        ids = []
        for i,pt in enumerate(row):
            across = sub(row[min(i+1,len(row)-1)],row[max(0,i-1)])
            length = sub(rows[min(j+1,len(rows)-1)][i],rows[max(0,j-1)][i])
            ids.append(p.vertex(pt,unit(cross(across,length)),shade(pt)))
        if j:
            for k in range(1,len(row)):
                a,b,c,d = previous[k-1],previous[k],ids[k],ids[k-1]
                p.indices.extend((a,b,c,a,c,d))
                m.count += 2
        previous = ids


class R62End(CabEnd):
    """The original single cars have a round-ended cap at *both* ends.

    Intermediate ends keep the offside blind, gates and corner cab. The
    exposed cab has the working lamps and higher-resolution small hardware.
    """

    def __init__(self, m, f, direction):
        super().__init__(m,f,direction)
        self.bombardier = f.code=='R62A'
        self.base = 0xBDBFBD if self.bombardier else 0xB2B5B5
        self.seam = abs(sheet_limits(f)[0])-f.end
        self.jamb, self.w, self.d = .406, 1.188, .111
        self.rake = .082
        self.leaf = -.054
        self.corners = 6 if self.front else 3

    def face_depth(self,x):
        # The two tapered windshields and the blinds are planar. The
        # transition to the side sheet starts just beyond the glazing.
        return self.d-self.rake*max(0,abs(x)-self.jamb)

    def at(self,x,y,offset=0):
        return self.p(x,y,self.face_depth(x)+offset)

    def finish_color(self,pt,roof=False):
        """Run-off along the cap, oxide below the spring and grime at the step."""
        x,y,z = pt
        y -= self.f.F
        u = abs(x)
        phase = x+(.07 if self.bombardier else 0)
        run = 1.6*sin(27*phase)+1.1*cos(53*phase+.3*y)+1.3*sin(118*phase+1.9*y)
        soil = 0
        if roof:
            # The broad inclined crown has a lighter finish than the
            # vertical panel, with narrow traces running off the ribs.
            edge = exp(-((abs(z)-self.f.end-self.seam)/.035)**2)
            run += 15-10*edge
        else:
            post = exp(-((u-.830)/.051)**2)
            dirt = exp(-y/.042)
            soil = 18*dirt+23*post
            for lamp in (.356,.789):
                r = hypot(u-.687,y-lamp)
                soil += 19*exp(-((r-.118)/.034)**2)
                soil += 6*exp(-((u-.687)/.038)**2)*exp(-((y-lamp+.16)/.155)**2)
            soil += 9*exp(-((u-.443)/.033)**2)
            fade = min(1,max(0,(1-y)/.088))
            run *= fade
            soil *= fade
        red,green,blue = (self.base>>16,self.base>>8&255,self.base&255)
        return (round(red+run-.88*soil)<<16 | round(green+run-soil)<<8 |
                round(blue+run-1.09*soil))

    def bonnet(self):
        # A low arched crease separates the quarter-light panel from the
        # silk-finish dome. Loft from the actual roof stations so the
        # central arc and rolled shoulders meet the long sheet exactly.
        m,f = self.m,self.f
        e = self.seam
        section = [(x,y-f.F) for x,y,_,_ in reversed(list(_section(f)))]
        land = section[0][0]
        section[:0] = [(i*land/6,f.H-f.F+(section[0][1]+f.F-f.H)*(i/6)**2) for i in range(6)]
        section = [(-x,y) for x,y in section[:0:-1]]+section
        def brow(u):
            return 2.094-.110*(u/self.w)**2
        stations = []
        for x,y in section:
            u = x*self.w/f.x
            stations.append((x,y,u,brow(u)))
        # The narrow flat above the storm opening has two precise folds.
        for s in SIDES:
            u = s*self.jamb
            i = next(i for i,row in enumerate(stations) if row[2]>u)
            a,b = stations[i-1:i+1]
            t = (u-a[2])/(b[2]-a[2])
            x,y = (a[k]+(b[k]-a[k])*t for k in range(2))
            stations.insert(i,(x,y,u,brow(u)))
        def row(t):
            c = cos(t*pi/2)
            a = sin(t*pi/2)
            result = []
            for x,y,u,h in stations:
                # Roll smoothly into the cheek at the two outer posts but
                # meet the upper edge of the windscreen at a crease.
                p = u+(x-u)*c
                k = a+.41*(t-a)*(1-(u/self.w)**4)
                result.append(self.p(p,h+(y-h)*c,e+(self.face_depth(p)-e)*k))
            return result
        n = 11 if self.front else 7
        rows = [row(i/n) for i in range(n+1)]
        sweep(m,rows[::-self.s],lambda p:self.finish_color(p,True))
        lower = [self.at(u,1.972) for _,_,u,_ in stations]
        self.band(rows[-1],lower,self.base,'enamel',close=False)

        for s in SIDES:
            # Round corner posts and a closed valance at the seam. Carry
            # the shoulder arc down to the sill without a hard chamfer.
            side = []
            for ring in rows:
                top = ring[0 if s<0 else -1]
                x,_,z = top
                side.append([(x,f.F+y,z) for y in (0,.036,.118,.36,.72,1.0,1.49)]+[top])
            sweep(m,side[::s*self.s],self.finish_color)
            # Below the sill the anticlimber takes the place of the
            # casting. Return the lip inwards under the rounded overhang
            # to meet the straight side valance and the outermost rib.
            for left,right in zip(side,side[1:]):
                a,b = left[0],right[0]
                m.quad(a,b,(b[0]-s*.020,f.F-.002,b[2]),
                       (a[0]-s*.020,f.F-.002,a[2]),EDGE)
            for h in (-.180,0):
                m.quad(self.p(s*f.x,h,e),self.p(s*1.294,h,-.135),
                       self.p(s*f.inner,h,-.135),self.p(s*f.inner,h,e),EDGE)
            m.quad(self.p(s*f.x,-.180,e),self.p(s*f.x,0,e),
                   self.p(s*1.294,0,-.135),self.p(s*1.294,-.180,-.135),DULL)
            # Interior end return, just inside the cove and the operator's
            # side sash. The corner of the casting is thinner than the wall.
            x=s*f.inner
            for z0,h0,z1,h1 in ((e,2.054,-.140,2.054),(-.140,2.054,0,2.010)):
                m.quad(self.p(x,0,z0),self.p(x,h0,z0),self.p(x,h1,z1),self.p(x,0,z1),
                       self.lining,'paint')
            # Follow the ceiling cove down to the thinner corners.
            self.panel(*sorted((x,s*self.w)),0,1.972,0,self.lining,'paint',True)
            m.quad(self.p(s*.9705,1.972,0),self.p(x,1.972,0),self.p(x,2.010,0),
                   self.p(s*.9705,2.078,0),self.lining,'paint')
            h = self.h+.180
            self.box(s*(f.x-.003),h/2-.180,e+.005,.008,h,.012,0x777B7A)
        self.panel(-.9705,.9705,1.972,2.078,0,self.lining,'paint',True)

    def window(self,x,cy,w,h,r,bounds,driver=False,door=False):
        """Cut both skins, returning to a glass pane through separate beads.

        The tops of the two outside sashes fall as they approach the outer
        corner. The door stays rectangular and has its own bolted frame.
        """
        n = self.corners
        def point(u,v,z):
            if door:
                return self.p(u,v,self.leaf+z)
            return self.at(u,v,z)
        def skew(u,v):
            return 0 if door else .097*(abs(u)-abs(x))*(.5+(v-cy)/h)
        def ring(d,z):
            return [point(u,v-skew(u,v),z)
                    for u,v in rounded(x,cy,w+2*d,h+2*d,r+d,n)]
        x0,x1,y0,y1 = bounds
        def corners(z):
            return [point(u,v,z) for u,v in ((x1,y1),(x0,y1),(x0,y0),(x1,y0))
                    for _ in range(n+1)]

        rim = .053 if door else .068 if driver else .040
        pane = -.017
        outer = ring(rim,0)
        self.band(corners(0),outer,0xABABA4 if door else self.base,'steel' if door else 'enamel')
        if driver or door:
            profile = [(rim-.006,.005,EDGE,'steel'),(rim-.011,.009,BRIGHT,'steel'),
                       (.025,.011,0xCDCBC3,'steel'),(.020,.008,DULL,'steel'),
                       (.012,.009,TRIM,'rubber'),(.005,.004,0x484845,'rubber'),
                       (0,pane,INK,'rubber')]
        else:
            profile = [(.035,.005,DULL,'steel'),(.029,.008,TRIM,'rubber'),
                       (.014,.007,0x424244,'rubber'),(.008,.002,INK,'rubber'),
                       (0,pane,0x27282B,'rubber')]
        for margin,z,color,mat in profile:
            new = ring(margin,z)
            self.band(outer,new,color,mat)
            outer = new
        self.band([point(x,cy,pane)]*len(outer),outer,0xFFFFFF,'glass',True)
        # Stainless return and back gasket. End cabs have a deeper cowl
        # than the storm-door leaf; keep the inner end wall planar.
        back = -.034 if door else .002
        previous = outer
        for margin,z,color,mat in ((.003,-.027,TRIM,'rubber'),(.023,back,DULL,'steel'),
                                   (.036,back,ALLOY,'steel')):
            current = ring(margin,z)
            if not door and z==back:
                current = [(u,v,self.s*(self.f.end+back)) for u,v,_ in current]
            self.band(previous,current,color,mat)
            previous = current
        back_wall = corners(back)
        if not door:
            back_wall = [(u,v,self.s*(self.f.end+back)) for u,v,_ in back_wall]
        self.band(back_wall,previous,ALLOY if door else self.lining,
                  'steel' if door else 'paint',True)

        if self.front and (door or driver):
            # Screw heads of the ALNA/J.L. Howard retaining strip.
            pad = rim-.020
            for s in SIDES:
                for i in range(-3,4):
                    u,v = x+s*(w/2+pad),cy+(h-2*r)*i/6
                    self.m.rod(point(u,v-skew(u,v),.010),point(u,v-skew(u,v),.013),
                               .0043,0x5C5A55,'steel',5)
                for i in range(-2,3):
                    u,v = x+(w-2*r)*i/4,cy+s*(h/2+pad)
                    self.m.rod(point(u,v-skew(u,v),.011),point(u,v-skew(u,v),.013),
                               .0043,0x5C5A55,'steel',5)

    def quarter(self,s):
        driver = s!=self.s
        x,cy = s*.846,1.465
        a,b = sorted((s*self.jamb,s*self.w))
        if driver:
            self.window(x,1.487,.491,.714,.063,(a,b,1.000,1.972),driver=True)
            self.wiper_arm(s)
        else:
            self.window(x,cy,.552,.802,.067,(a,b,1.000,1.972))
            # The roll is behind the smoked glass, including on the ends of
            # cars within a set. Keep the live square normal to its own sash.
            self.m.quad(*(self.at(x+u,cy+v,-.042) for u,v in
                          ((-.292,-.420),(.292,-.420),(.292,.420),(-.292,.420))),
                        0x111215,'rubber')
            self.box(x,cy,-.014,.657,.921,.042,0x50524F)
            size = .526 if self.bombardier else .504
            name = 'sign_front_route' if self.front else 'sign_end_route'
            self.m.sign(name,self.at(x,cy,-.035),size,size,(s*self.rake,0,self.s))

        # Cast cheeks. Two narrow press lines stop at each spun housing.
        xs = (self.jamb,.449,.490,.537,.558,.581,.610,.651,.687,.724,.766,
              .799,.825,.844,.863,.894,.940,1.008,1.061,1.119,self.w)
        ys = (0,.029,.082,.128,.172,.214,.262,.312,.356,.393,.437,.480,.508,
              .543,.621,.649,.678,.720,.756,.789,.838,.891,.918,.957,1.)
        grid = [[self.at(s*u,v) for u in xs] for v in ys]
        sweep(self.m,grid[::s*self.s],self.finish_color)
        self.panel(a,b,0,1,.002,self.lining,'paint',True)
        for y,red in ((.356,False),(.789,True)):
            self.lamp(s*.687,y,red)
            for lo,hi in ((self.jamb,.568),(.805,self.w)):
                prev = None
                for offset,d,shade in ((-.021,0,None),(-.013,.010,0x888A88),
                                       (.009,.010,self.base),(.021,0,0xD7D6D1)):
                    row = [self.at(s*u,y+offset,d) for u in (lo,hi)]
                    if prev:
                        self.band(prev,row,shade,'enamel',close=False)
                    prev = row
        if driver:
            self.grip(s*.477,.527,.825)
        self.grip(s*.460,1.487,1.858)
        self.gate(s)

    def wiper_arm(self,s):
        # Parked electric pantograph. The shoe sits directly on the glass,
        # while the parallel linkage clears the bright top retaining rail.
        def rod(points,r,c,mat='steel'):
            self.m.tube([self.at(s*x,y,z) for x,y,z in points],r,c,mat,6)
        for u in (.814,.847):
            self.m.rod(self.at(s*u,1.969,-.003),self.at(s*u,1.969,.044),
                       .021,EDGE,'steel',8)
            self.bolt(s*u,1.969,self.face_depth(u)+.046,.010,DULL)
            rod([(u,1.969,.028),(u,1.897,.039),
                 (u-.132,1.502,.038)],.007,0x8C887C)
        self.box(s*.699,1.502,self.face_depth(.699)+.034,.061,.031,.019,EDGE)
        rod([(.746,1.183,-.010),(.657,1.790,-.010)],.007,INK,'rubber')
        for j in SIDES:
            u = .699-.027*j
            y = 1.502+.186*j
            rod([(.699,1.502,.030),(u,y,.009),(u,y,-.010)],.006,TRIM)
            rod([(u+.012,y-.080,-.009),(u,y,.006),(u-.012,y+.080,-.009)],.005,TRIM)

    def lamp(self,x,y,red):
        # A pressed dish with a dark joint, a shallow polished lip, a
        # reflector and a convex lens. Only the lens is switched at runtime.
        n = 36 if self.front else 20
        def circle(r,d):
            return [self.at(x+r*cos(i*2*pi/n),y+r*sin(i*2*pi/n),d)
                    for i in range(n)]
        rim = circle(.129,0)
        for radius,z,ink,mat in ((.125,.004,TRIM,'rubber'),(.119,.013,0x747574,'steel'),
                                 (.108,.018,BRIGHT,'chrome'),(.082,.022,0xB6B3A8,'steel'),
                                 (.077,.021,EDGE,'steel'),(.072,.016,TRIM,'rubber'),
                                 (.068,.014,0x501C21 if red else BRIGHT,'chrome')):
            new = circle(radius,z)
            self.band(rim,new,ink,mat)
            rim = new
        if self.front:
            for i in range(4):
                a = i*pi/2
                u,v = x+.097*cos(a),y+.097*sin(a)
                self.bolt(u,v,self.face_depth(u)+.020,.006,0x514D47)
        def lens(mat):
            # A parabolic dome. Differentiate the profile in the *raked*
            # face plane, then shade the refracting edge in radial bands.
            # Runtime materials on these two nodes only draw the front.
            span = .068
            rise = .035 if red else .014
            tint = ((0x33121A,0x58202B,0x46111D,0x651925,0x701421,0x681422) if red else
                    (0x957F62,0xD5BA89,0xFFF6D6,0xEBD4AB,0xFFF6DB,0xFFF8DC) if self.front else
                    (0x3B3B38,0x8D887A,0x52504B,0x635E55,0x44413D,0x57534D))
            p = self.m._prim(mat)
            prev = None
            for t,color in zip((1,.93,.83,.68,.38,0),tint):
                ring = []
                for i in range(n if t else 1):
                    a = self.s*i*2*pi/n
                    u,v = t*cos(a),t*sin(a)
                    pt = self.at(x+span*u,y+span*v,.014+rise*(1-t*t))
                    rake = self.rake if x>0 else -self.rake
                    normal = unit((rake+2*rise*u/span,2*rise*v/span,self.s))
                    ring.append(p.vertex(pt,normal,color))
                if prev:
                    for i in range(n):
                        if t:
                            p.indices.extend((prev[i-1],prev[i],ring[i],
                                              prev[i-1],ring[i],ring[i-1]))
                        else:
                            p.indices.extend((prev[i-1],prev[i],ring[0]))
                    self.m.count += n*(2 if t else 1)
                prev = ring
        if self.front:
            with self.m.node('lamp_marker' if red else 'lamp_head'):
                lens('gel' if red else 'light')
        else:
            lens('gel')

    def grip(self,x,b,t):
        d = self.face_depth(x)
        for y in (b,t):
            self.box(x,y,d+.007,.062,.106,.017,DULL)
            for dy in (-.035,.035):
                self.bolt(x,y+dy,d+.017,.007,EDGE)
        u = x+(.044 if x>0 else -.044)
        # Keep both lips inside the swept envelope on the inner side of a
        # 12 degree coupling angle. The offset leaves a 37 mm finger gap.
        self.tube([(x,b,d+.010),(x,b,d+.031),(u,b+.012,d+.046),(u,b+.028,d+.046),
                   (u,t-.028,d+.046),(u,t-.012,d+.046),(x,t,d+.031),(x,t,d+.010)],
                  .012,BRIGHT,'chrome',8 if self.front else 5)

    def gate(self,s):
        """Two sprung arms, a cast upright and a folding lattice at the side.

        The hinge pin and side guide are fixed to the body. Keep each
        moving gate in a single primitive for the runtime joint transform.
        """
        m = self.m
        n = 8 if self.front else 5
        pivot,hub = .830,.111
        for y in (.131,.548,.954):
            d = self.face_depth(pivot)
            self.box(s*pivot,y,d+.010,.081,.104,.025,0x63615D)
            self.box(s*pivot,y,d+.020,.048,.070,.058,0x474847)
            for v in (-.038,.038):
                self.bolt(s*(pivot+.024),y+v,d+.023,.006,TRIM)
                self.tube([(s*pivot,y+v-.009,hub),(s*pivot,y+v+.009,hub)],.022,EDGE,'steel',n)
        self.tube([(s*pivot,.079,hub),(s*pivot,1.006,hub)],.013,0x302D2B,'steel',n)
        if self.front:
            # The torsion springs wind in opposite directions from the
            # centre bracket. Keep them fixed to the pivot when articulated.
            for j in SIDES:
                coil = []
                for i in range(8*32+1):
                    a = s*i*pi/4
                    y = .548+j*(.050+i*.00975/8)
                    coil.append((s*pivot+.0155*cos(a),y,hub+.0155*sin(a)))
                self.tube(coil,.0035,0x747065,'steel',4)
        self.box(s*(self.f.x+.001),.622,-.239,.018,.807,.021,TRIM)
        for y in (.260,.635,1.010):
            self.box(s*(self.f.x+.005),y,-.239,.033,.060,.068,DULL)

        key = 'irt_gate_'+('L' if s<0 else 'R')+('_1' if self.s<0 else '_2')
        with m.node(key):
            # The inboard hinge is .830 m off centre. On straight track
            # the outer stile is centred 22 mm short of the mating plane.
            def arm(u,v,z=0):
                t = max(0,min(1,(u-pivot)/.365))
                return self.p(s*u,v,hub+(.198-hub)*t+z)
            def casting(y):
                # Widen the rail into the stile through two cast fillets.
                left = 1.195-.114
                contour = [(pivot,.026),(left,.026)]
                for i in range(1,self.corners+1):
                    a = i*pi/(2*self.corners)
                    contour.append((left+.114*sin(a),.140-.114*cos(a)))
                front,back = [],[]
                for u,h in contour:
                    front.append([arm(u,y-h,.011),arm(u,y+h,.011)])
                    back.append([arm(u,y-h,-.011),arm(u,y+h,-.011)])
                for i in range(1,len(contour)):
                    a,b = front[i-1:i+1]
                    c,d = back[i-1:i+1]
                    m.quad(a[0],b[0],b[1],a[1],ALLOY)
                    m.quad(c[1],d[1],d[0],c[0],DULL)
                    m.quad(a[1],b[1],d[1],c[1],BRIGHT)
                    m.quad(a[0],b[0],d[0],c[0],0x858885)
                m.rod(arm(pivot,y-.028),arm(pivot,y+.028),.020,DULL,'steel',n)
            casting(.131)
            casting(.954)
            # Continuous bevel around the bulbous head and narrow foot.
            # Keep the two planes of contact 1 mm behind the coupling plane.
            profile = [(-.134,.007),(-.130,.017),(-.123,.026),(-.113,.030),
                       (-.104,.031),(-.016,.031),(-.011,.037),(-.004,.044),
                       (.003,.046),(1.227,.046),(1.241,.043),(1.254,.034),
                       (1.264,.021),(1.268,.011)]
            def strip(z,shrink=0):
                rows = []
                for y,w in profile:
                    v = y+shrink*(max(0,-.104-y)/.030-max(0,y-1.227)/.041)
                    rows.append([self.p(s*1.241+j*(w-shrink),v,z) for j in SIDES])
                return rows
            def outline(rows):
                return [r for _,r in rows]+[l for l,_ in reversed(rows)]
            rear,lip,face = strip(.177),strip(.212),strip(.219,.006)
            self.band(outline(rear),outline(lip),DULL)
            self.band(outline(lip),outline(face),BRIGHT)
            for rows,color,reverse in ((rear,DULL,True),(face,ALLOY,False)):
                for a,b in zip(rows,rows[1:]):
                    pts = a+b[::-1]
                    if (self.s<0)!=reverse:
                        pts.reverse()
                    m.quad(*pts,color)
            # Wire guards welded to the lower rail and to the operator's arm.
            m.tube([arm(u,v) for u,v in ((.877,.153),(.877,.277),(.888,.288),(1.215,.288))],
                   .008,ALLOY,'steel',n)
            m.rod(arm(.877,.222),arm(1.215,.222),.008,ALLOY,'steel',n)
            if s!=self.s:
                m.tube([arm(u,v) for u,v in ((.925,.940),(.925,.753),(.936,.742),
                                              (1.071,.742),(1.082,.753),(1.082,.940))],
                       .008,ALLOY,'steel',n)
            # Two crossed pairs of thin straps. Rivets sit on the centre
            # pivots and at both ends. Split the straps at their pivots so
            # that the runtime bend keeps the pin in both layers.
            def lattice(t,y,dx=0):
                return self.p(s*(1.333-.049*t+dx),y,-.239+.415*t)
            for low in (.260,.635):
                high = low+.375
                for a,b,dx in ((low,high,-.004),(high,low,.004)):
                    for i,j in ((0,.5),(.5,1)):
                        u,v = a+(b-a)*i,a+(b-a)*j
                        for x in (dx-.003,dx+.003):
                            m.quad(lattice(i,u-.013,x),lattice(j,v-.013,x),
                                   lattice(j,v+.013,x),lattice(i,u+.013,x),0x4B4641)
                        for dy in (-.013,.013):
                            m.quad(lattice(i,u+dy,dx-.003),lattice(j,v+dy,dx-.003),
                                   lattice(j,v+dy,dx+.003),lattice(i,u+dy,dx+.003),DULL)
                m.rod(lattice(.5,low+.1875,-.010),lattice(.5,low+.1875,.011),
                      .012,DULL,'steel',n)
            for t in (0,1):
                for y in (.260,.635,1.010):
                    m.rod(lattice(t,y,-.010),lattice(t,y,.014),.014,EDGE,'steel',n)

    def storm_door(self):
        """Recess from the leading arris back to the flush metal leaf."""
        j,d,z = self.jamb,self.d,self.leaf
        w,top = .371,1.919
        self.window(0,1.444,.463,.647,.058,(-w,w,0,top),door=True)
        # The top corners of the thick moulded reveal run down to the sill.
        # Do not span the doorway with an opaque backing panel.
        n = self.corners
        def arch(a,h,r,t):
            crown = rounded(0,h/2,2*a,h,r,n)[:2*(n+1)]
            return [self.p(a,0,t)]+[self.p(x,y,t) for x,y in crown]+[self.p(-a,0,t)]
        outer = arch(j,1.972,0,d)
        for a,h,r,t,color,mat in (
                (j,1.965,.082,d,self.base,'enamel'),(.399,1.957,.076,d-.003,ALLOY,'paint'),
                (.392,1.949,.070,d-.013,DULL,'paint'),(.387,1.943,.068,z+.029,0x797A78,'paint'),
                (.380,1.932,.061,z+.017,EDGE,'steel'),(.367,1.914,.051,z+.005,TRIM,'rubber'),
                (.364,1.910,.049,z,INK,'rubber')):
            inner = arch(a,h,r,t)
            self.band(outer,inner,color,mat,close=False)
            outer = inner
        for s in SIDES:
            self.box(s*((j+w)/2),.986,(z-.034)/2,j-w,1.972,.034-z,EDGE)
            self.box(s*.368,.951,z-.038,.014,1.902,.010,TRIM,'rubber')
        self.box(0,1.945,z-.017,2*w,.053,.034,DULL)
        self.box(0,.034,z+.006,.724,.059,.013,0x979791)
        self.box(0,.071,z-.038,.702,.135,.011,DULL)
        for i in range(-6,7):
            self.box(i*.056,.016,z+.013,.046,.026,.012,0x71736F)
        # Narrow black paddle on the Kawasaki, the shorter lever and
        # backing plate on the Bombardier end. Include the interior handle.
        s = -self.s
        x = s*.330
        self.box(x,.845,z+.009,.066,.225,.018,0x807E74 if self.bombardier else TRIM)
        self.plate(x,.779,.040,.046,.014,z+.023,.006,DULL,EDGE)
        if self.bombardier:
            self.tube([(x,.891,z+.016),(x,.891,z+.056),(s*.220,.891,z+.056)],.011,ALLOY)
        else:
            self.tube([(x,.928,z+.012),(x,.928,z+.060),(x,.748,z+.060),
                       (x,.748,z+.012)],.014,0x39312A,'rubber')
            self.box(s*.289,.941,z+.024,.085,.013,.015,DULL)
        self.box(x,.875,z-.044,.066,.187,.020,EDGE)
        self.m.card('smee_placards',[self.p(x-s*.021+s*u*.045,1.427+v*.081,z-.038)
                    for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))],5,(3,2),color=INK)
        self.tube([(x,.913,z-.042),(x,.913,z-.078),(s*.201,.913,z-.078)],.012,BRIGHT)
        for y in (.184,.967,1.803):
            self.box(-s*.367,y,z+.008,.044,.077,.014,DULL)
            self.tube([(-s*.374,y-.042,z+.020),(-s*.374,y+.042,z+.020)],.009,ALLOY)

        # Three coated chains. The nickel end eyes remain bare. A shallow
        # sag in each leg is superimposed on the load of the centre keeper.
        for y in (.729,1.036,1.343):
            for side in SIDES:
                x = side*.441
                self.box(x,y,d+.009,.084,.081,.028,0x848380)
                self.box(x,y,d+.023,.053,.041,.029,EDGE)
                self.bolt(x,y,d+.040,.010,BRIGHT)
                self.tube([(x,y,d+.025),(side*.407,y,d+.049),
                           (side*.385,y-.021,d+.051)],.011,DULL,'steel',6)
                def leg(t):
                    return (side*(.385-.371*t),y-.021-.291*t-.080*t*(1-t),
                            d+.051-.021*t)
                self.tube([leg(i/5) for i in range(6)],.010,
                          0x3D3A36 if self.bombardier else 0x29292A,'rubber',6)
                if self.front:
                    for t in (.025,.949):
                        self.tube([leg(t),leg(t+.041)],.012,0xA39C8C,'steel',6)
            self.box(0,y-.312,d+.030,.041,.029,.027,EDGE)
            self.bolt(0,y-.312,d+.045,.007,ALLOY)
        self.box(0,.724,d+.030,.023,.629,.010,0x857869)

        if self.front:
            # Compatibility inserts are encapsulated below the operator
            # window, behind two opaque skins. Only the blind is exposed.
            self.m.sign('sign_front_service',self.p(-.815,.362,.028),.20,.15,(0,0,-1))
            self.m.sign('sign_front_destination',self.p(.782,.410,.028),.418,.1045,(0,0,-1))

    def step(self):
        """Bowed three-rib anticlimber with a tread below the storm door."""
        tip = self.f.L/2-self.f.end-1.75*.0254
        # Only the centre reaches the 1 3/4 in clearance from the coupling
        # plane marked on the car drawing.
        # Shallow rolled lips catch a narrow reflection along the exposed
        # edges. Leave the steel between the lips darker from track dirt.
        profile = [(-.180,None),(-.180,.008),(-.168,.008),(-.164,.013),(-.164,.047),
                   (-.099,.047),(-.099,.005),(-.087,.005),(-.083,.010),(-.083,.047),
                   (-.014,.047),(-.014,0),(-.001,0),(.003,.005),(.003,None)]
        colors = [TRIM,0xA59E94,0xD2CBBF,0x91897F,0x67635C,EDGE,0xC7C3BA,BRIGHT,
                  0x999389,0x756F68,0x696663,0xD1CFC8,BRIGHT,0x9E9B92]
        rows = []
        n = 16 if self.front else 10
        for i in range(-n,n+1):
            t = i/n
            d = tip-.128*t*t
            rows.append([self.p(1.294*t,y,-.135 if k is None else d-k) for y,k in profile])
        for i,c in enumerate(colors):
            sweep(self.m,[row[i:i+2] for row in rows[::-self.s]],lambda p:c,'steel')
        for row in (rows[0],rows[-1]):
            self.m.quad(row[0],row[4],row[10],row[-1],0x55514C)
            for i in (0,5,10):
                self.m.quad(row[i],row[i+1],row[i+2],row[i+3],DULL)
                self.m.tri(row[i],row[i+3],row[i+4],EDGE)
        # Traction strips with the worn, unpainted corners of the tread.
        for i in range(7):
            self.box(0,.004,self.leaf+.018+i*.029,.719,.003,.006,0x73736D)
        if self.front:
            # Short stirrup under the operator's side. The coupler and
            # jumper lead are part of the separate drawgear assembly.
            self.tube([(.796,-.171,-.051),(.796,-.431,-.051),(.816,-.455,-.051),
                       (1.057,-.455,-.051),(1.077,-.431,-.051),(1.077,-.171,-.051)],
                      .013,0x45433F,'steel',8)
            self.box(.936,-.447,-.051,.261,.019,.064,0x5D5D59)

    def stop_transfer(self):
        """The red octagonal decal on the inside lower corner of the glass."""
        x,y,d = -self.s*.130,1.224,self.leaf-.017
        def place(u,v,h):
            return self.p(x-self.s*u,y+v,d-h)
        def octagon(r,h):
            return [place(r*cos(a*pi/8),r*sin(a*pi/8),h) for a in range(1,16,2)]
        # Opaque adhesive back on the outside, white keyline on the inside.
        self.band([place(0,0,-.0004)]*8,octagon(.089,-.0004),0xD8D9D2,'paint',True)
        outer = octagon(.089,.0005)
        inner = octagon(.084,.0005)
        self.band(outer,inner,0xF2F1E7,'paint',True)
        self.band([place(0,0,.0005)]*8,inner,0xBE2528,'paint',True)
        # Block lettering and two black car-end silhouettes. Use the same
        # material as the end casting even at close reading distance.
        def mark(u,v,w,h,color=0xFAFAF5):
            self.m.quad(*(place(u+j*w/2,v+k*h/2,.0008 if color==INK else .0012)
                          for j,k in ((-1,-1),(1,-1),(1,1),(-1,1))),color,'paint')
        for i,letter in enumerate('STOP'):
            u = (i-1.5)*.029
            mark(u,.052,.023,.005)
            if letter in 'SO':
                mark(u,.026,.023,.005)
            if letter in 'SP':
                mark(u,.039,.023,.005)
            if letter=='T':
                mark(u,.037,.006,.025)
            else:
                mark(u-.009,.045 if letter=='S' else .039,.005,.010 if letter=='S' else .023)
                mark(u+.009,.039 if letter=='O' else .033 if letter=='S' else .045,
                     .005,.022 if letter=='O' else .010)
        for j in SIDES:
            mark(j*.041,-.014,.042,.050,INK)
            for k in SIDES:
                mark(j*.041+k*.009,-.011,.011,.018)
        mark(0,-.007,.009,.029)
        mark(0,.012,.011,.008)
        for j in SIDES:
            mark(j*.006,-.030,.006,.017)

    def corner_cab(self):
        """Retained narrow end compartment in the linked five-car sets."""
        s = self.s
        def card(node,x,y,d,w,h,cell=0,grid=(1,1),color=0xE2E3E0):
            self.m.card(node,[self.p(x-s*u*w/2,y+v*h/2,d)
                              for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))],
                        cell,grid,color=color)
        def pocket(x,y,d,size,tile=None):
            # Hinged cases: folded lip, paper border and catches outside
            # the printed tile. All mounts face into the saloon.
            self.box(x,y,d-.005,size+.053,size+.057,.012,EDGE)
            self.box(x,y,d-.011,size+.040,size+.041,.007,DULL)
            self.box(x,y,d-.015,size+.016,size+.017,.003,0xEDE9DD,'paint')
            for j in SIDES:
                self.box(x,y+j*(size/2+.018),d-.016,size+.044,.014,.011,ALLOY)
                self.box(x+j*(size/2+.017),y,d-.015,.013,size+.026,.009,BRIGHT)
                self.m.rod(self.p(x+j*(size/2+.017),y-.173,d-.018),
                           self.p(x+j*(size/2+.017),y-.173,d-.023),.007,EDGE,'steel',6)
            if tile is None:
                card('rider_guide',x,y,d-.017,size,size)
            else:
                card('ad_poster',x,y,d-.017,size,size,tile,(2,2))

        # Short side partition and a solid hinged leaf. The car number
        # sits on the inboard post beside the poster (e.g. 1338 and 2144).
        x = -s*.808
        self.box(-s*.423,1.003,-.382,.039,2.006,.768,ALLOY)
        self.box(-s*.403,1.010,-.430,.012,1.970,.657,0x858882)
        self.box(-s*.397,1.010,-.430,.007,1.949,.642,ALLOY)
        self.box(x,1.002,-.737,.809,2.004,.054,0x898F8F)
        self.box(x,1.003,-.765,.778,1.956,.007,ALLOY)
        self.box(x,.091,-.771,.771,.152,.006,DULL)
        self.box(-s*.557,1.717,-.774,.211,.078,.013,DULL)
        card('rider_notices',-s*.557,1.717,-.781,.195,.065,2,(1,4),INK)
        pocket(-s*.883,1.298,-.769,.509,0 if s<0 else 2)
        for y in (.232,1.023,1.810):
            self.box(-s*1.177,y,-.772,.025,.088,.013,DULL)
        self.box(-s*.484,.949,-.778,.069,.188,.016,EDGE)
        self.tube([(-s*.484,.990,-.783),(-s*.484,.990,-.826),(-s*.597,.990,-.826)],
                  .012,BRIGHT,'chrome',6)
        for y in (.664,1.501):
            self.box(-s*.392,y,-.359,.014,.081,.048,DULL)
        self.tube([(-s*.393,.664,-.359),(-s*.351,.664,-.359),(-s*.332,.682,-.359),
                   (-s*.332,1.483,-.359),(-s*.351,1.501,-.359),(-s*.393,1.501,-.359)],
                  .013,ALLOY,'chrome',6)
        # The sealed sign case on the opposite side carries the guide
        # and the emergency-brake recess.
        x = s*.812
        self.box(x,1.003,-.048,.807,2.006,.101,ALLOY)
        self.box(x,.085,-.103,.794,.163,.012,DULL)
        pocket(x,1.25,-.099,.559)
        self.box(x,1.695,-.108,.253,.227,.031,EDGE)
        self.box(x,1.655,-.125,.218,.126,.020,TRIM,'rubber')
        card('rider_notices',x,1.762,-.125,.210,.070,3,(1,4),0xB02926)
        self.tube([(x-.068,1.668,-.128),(x-.068,1.622,-.180),
                   (x+.068,1.622,-.180),(x+.068,1.668,-.128)],.013,0xAC3327,'paint',6)
        for y in (.998,1.867):
            self.box(0,y,self.leaf-.035,.288,.075,.002,BRIGHT,'paint')
            card('storm_notices',0,y,self.leaf-.037,.276,.069,0,(1,2),INK)
        self.stop_transfer()

    def build(self):
        self.bonnet()
        self.storm_door()
        for s in SIDES:
            self.quarter(s)
        self.step()
        if not self.front:
            self.corner_cab()
