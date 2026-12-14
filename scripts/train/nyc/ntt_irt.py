"""A Division NTT bonnet, bulkhead and intermediate couplings.

The NYCT sheets show 30 in and 30½ in swing doors on the two A ends,
30 in bi-parting sliders elsewhere. The photographs in IRT.md supply the
sweep of the wings, heights of fittings and detail of the pressings.
No photographic textures. Local X is positive toward the operator's side,
Y above floor and D out from the last straight side sheet.
"""
from math import cos, exp, hypot, pi, sin

from ends import ALLOY, BRIGHT, DULL, EDGE, INK, SIDES, TRIM, CabEnd
from mesh import cross, rounded, sub, unit


SATIN = 0xB6B8B8
WARM = 0xA7A49B
DARK = 0x212323
GLASS = 0xDBDFDC


def loft(m,rows,tint,mat):
    """Share normals on a rolled surface. Rows run across then away."""
    part = m._prim(mat)
    for j,row in enumerate(rows):
        ids = []
        for i,pt in enumerate(row):
            tangent = sub(row[min(i+1,len(row)-1)],row[max(i-1,0)])
            along = sub(rows[min(j+1,len(rows)-1)][i],rows[max(j-1,0)][i])
            normal = unit(cross(tangent,along))
            ids.append(part.vertex(pt,normal,tint(pt)))
        if j:
            for i in range(1,len(ids)):
                a,b,c,d = old[i-1],old[i],ids[i],ids[i-1]
                part.indices.extend((a,b,c,a,c,d))
                m.count += 2
        old = ids


class IrtEnd(CabEnd):
    """The steel ends have the same roof and lower corner construction as
    the cabs, but the faces and their operating gear are set further back.
    """
    def __init__(self,m,f,direction):
        super().__init__(m,f,direction)
        self.bomb = f.code=='R142'
        self.flushing = f.code=='R188'
        self.gap = f.L/2-f.end
        if self.front:
            self.jamb = .502 if self.bomb else .491
            self.w = f.x-.065
            self.rake = .212 if self.bomb else .219
            self.d = self.gap-.067
            self.leaf = self.gap-(.198 if self.bomb else .221)
            self.a = .381 if self.bomb else .38735
        else:
            self.jamb = self.a = .381
            self.w = f.x-.089
            self.rake = .198
            self.d = self.gap-.247
            self.leaf = self.d-.024
        self.mask = 0x16191C if self.bomb else 0x13161B
        self.base = 0xABAFB0 if self.bomb else 0xCACAC6 if not self.flushing else 0xD5D6D3
        self.lower = 'steel' if self.bomb else 'paint'
        self.lining = 0xD4D5D0 if self.front else 0xE5E5E1
        self.wall = .064 if self.front else .053

    def face_depth(self,x):
        return self.d-self.rake*max(0,abs(x)-self.jamb)

    def at(self,x,y,offset=0):
        return self.p(x,y,self.face_depth(x)+offset)

    def inner(self,x):
        u = abs(x)
        if u<=self.a:
            return self.leaf-.039
        if u<self.jamb:
            t = (u-self.a)/(self.jamb-self.a)
            return (self.leaf-.039)*(1-t)+(self.d-self.wall)*t
        return self.face_depth(x)-self.wall

    def header(self,x):
        # The head lining over the cab door follows the forward edge
        # of the bevelled jamb, ahead of the recessed swing leaf.
        return self.face_depth(x)-self.wall if self.front else self.inner(x)

    def bolt_at(self,x,y,d,r=.007,color=0x767673):
        # Recessed heads on the cheeks and separate hinge plates. Only
        # model the visible disk. Its backing plate supplies the collar.
        pts = [self.p(x+r*cos(i*pi/3),y+r*sin(i*pi/3),d) for i in range(6)]
        if self.s<0:
            pts.reverse()
        for i in range(2,6):
            self.m.tri(pts[0],pts[i-1],pts[i],color)

    def tint(self,pt):
        """Subtle streaks on the cap and wash below the bumper corners."""
        x,y,z = pt
        y -= self.f.F
        phase = 2.9 if self.bomb else 1.1 if self.flushing else .7
        wash = 2.2*sin(32*x+phase+y)+1.1*sin(107*x+.81*y)+1.5*sin(53*abs(z))
        wash -= 11*exp(-((y-.013)/.06)**2)+6*exp(-((y-.812)/.038)**2)
        base = self.base if self.front else 0xA6A9A9
        return base+0x010101*round(wash)

    def crown(self):
        """Loft the shell into the cap with a tighter turn at the posts.

        Insert stations exactly at the cab jambs. The glass wings each sit
        on a separate plane, the middle bridge and route box stay plumb.
        """
        from ceiling import irt_profile, liner_height
        f,m,w = self.f,self.m,self.w
        section = list(reversed(irt_profile(f)))
        stations = [(x,y-f.F,x*w/f.x) for x,y in section]
        for u in (s*k for s in SIDES for k in (self.jamb,f.inner-.44)):
            i = next(i for i,p in enumerate(stations) if p[2]>u)
            a,b = stations[i-1:i+1]
            t = (u-a[2])/(b[2]-a[2])
            stations.insert(i,(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),u))
        def row(t):
            c = 1-cos(t*pi/2)
            z = sin(t*pi/2)
            strip = []
            for x,y,u in stations:
                depth = self.face_depth(u)
                # Nearly straight across the casting, then a rolled edge.
                d = max(0,depth-.067)*t+min(depth,.067)*z
                h = y-.012*c*(1-(u/w)**2)
                strip.append(self.p(x+c*(u-x),h,d))
            return strip
        rows = [row(t) for t in (0,.12,.38,.67,.8,.9,.965,1)]
        loft(m,rows[::-self.s],self.tint,'paint' if self.front else 'steel')
        # Brushed edge strip at the joint to the long stainless shell.
        for t,u,col in ((.007,.030,EDGE),(.030,.039,BRIGHT)):
            strip = [[(x,min(f.H,y+.0015),z) for x,y,z in row(t0)] for t0 in (t,u)]
            loft(m,strip[::-self.s],lambda pt:col,'steel')

        # The moulded dark mask ends at a thin polished line at the crown.
        # Fan the centre over the door and preserve the two plane breaks.
        for a,b in zip(rows[-1],rows[-1][1:]):
            x,l,z = a
            u,r,d = b
            edge = f.F+self.h
            a0,b0 = (x,edge,z),(u,edge,d)
            sa,sb = (x,l-.004*(l-edge),z),(u,r-.004*(r-edge),d)
            paint,mat = (self.mask,'paint') if self.front else (SATIN,'steel')
            m.quad(*([a0,b0,sb,sa][::self.s]),paint,mat)
            m.quad(*([sa,sb,b,a][::self.s]),EDGE)
            # Close the inner skin under the cap. The raised centre of
            # the operator's ceiling and the low end soffit both meet it.
            def soffit(v):
                t = min(1,(w-abs(v))/(w-f.inner+.44))
                return self.h+t*(liner_height(f)-self.h)
            x0,x1 = self.header(x),self.header(u)
            m.quad(self.p(x,self.h,x0),self.p(x,soffit(x),x0),
                   self.p(u,soffit(u),x1),self.p(u,self.h,x1),self.lining,'paint')

        for s in SIDES:
            arc = [line[0 if s<0 else -1] for line in rows]
            vertical = [[(x,f.F+y,z) for y in (-.18,0,.065,.41,.78,1.31,1.79,self.h)]
                        for x,_,z in arc]
            loft(m,vertical[::s*self.s],self.tint,'paint' if self.front else 'steel')
            # Continue the underpan around the curve of the post.
            for a,b in zip(vertical,vertical[1:]):
                u,v = a[0],b[0]
                m.quad(u,v,(s*(w-.034),v[1],v[2]),(s*(w-.034),u[1],u[2]),DULL)
        self.extension()

    def extension(self):
        """Bridge the short overhang from the floor and the ceiling liner
        to the raked windows. Close the inner corners behind the wiper.
        """
        from ceiling import liner_height
        f,m = self.f,self.m
        high = liner_height(f)
        low = 79.5*.0254
        end_level = high if self.front else low
        for s in SIDES:
            def end(x,y,d):
                return self.p(s*x,y,d)
            # Return the aisle, rolling the last 20 mm out to the post.
            knots = sorted(set((0,self.a,self.jamb,.688,f.inner-.44,self.w)))
            for x,u in zip(knots,knots[1:]):
                l,r = self.inner(x),self.inner(u)
                p,q = (f.inner if k==self.w else k for k in (x,u))
                m.quad(*([end(p,0,0),end(q,0,0),end(u,0,r),end(x,0,l)][::-s*self.s]),
                       0x48464A,'floor')
                # Level centre soffit on intermediate ends, two short
                # sloping returns where the saloon light troughs end.
                l,r = self.header(x),self.header(u)
                y0 = end_level if u<=.688 else high
                y1 = low if u==self.w else y0
                m.quad(end(p,y0,0),end(q,y1,0),end(u,y1,r),end(x,y0,l),self.lining,'paint')
                if not self.front and u==.688:
                    m.quad(end(u,y0,0),end(u,high,0),end(u,high,r),end(u,y0,r),ALLOY)
            l = self.inner(self.w)
            m.quad(end(f.inner,0,0),end(f.inner,self.h,0),end(self.w,self.h,l),
                   end(self.w,0,l),self.lining,'paint')
            # Close the curved sill underneath both ends.
            knots = (0,self.jamb,self.w)
            for x,u in zip(knots,knots[1:]):
                a,b = self.face_depth(x),self.face_depth(u)
                m.quad(end(x,-.18,0),end(x,-.18,a),end(u,-.18,b),end(u,-.18,0),EDGE)
                m.quad(end(x,-.18,a),end(x,0,a),end(u,0,b),end(u,-.18,b),EDGE)

    def window(self,field,shape,point,front,back,*,mirror=False,lens=GLASS):
        """Sweep two pressings, an actual reveal and one pane between them.

        Rings are given as (offset from aperture, surface colour, depth).
        The faces end at the rounded cutout, including the inner skin.
        """
        x,y,w,h,r,samples = shape
        def ring(gap,d):
            return [point(u,v,d) for u,v in rounded(x,y,w+2*gap,h+2*gap,r+gap,samples)]
        for inside,spec in enumerate((front,back)):
            pts = [field(u,v,spec[0][2]) for u,v in ((1,1),(-1,1),(-1,-1),(1,-1))
                   for _ in range(samples+1)]
            for inset,col,d,mat in spec:
                nxt = ring(inset,d)
                self.band(pts,nxt,col,mat,mirror!=bool(inside))
                pts = nxt
        centre = point(x,y,front[-1][2])
        self.band([centre]*len(pts),pts,lens,'glass',not mirror)

    def guard(self,s):
        """Eyes for the three sprung guard connections across the gap.

        The cab pins emerge through gaps in a pale vertical corner cover.
        On blind ends the stainless clevis sits beside the fixed light.
        """
        m,f = self.m,self.f
        if self.front:
            x = self.w+.029
            d = self.face_depth(self.w)+.016
            levels = (.127,.675,1.211)
            # A split wrap reveals a black backing strip and the pins.
            bottom = -.006
            for y in (*levels,1.816):
                top = y-.031 if y!=1.816 else y
                u = s*x
                for a,b,c,e,col,mat in ((-.034,-.029,-.012,-.006,0x3D3E40,'rubber'),
                                         (-.029,-.022,-.006,-.004,0xB0B1AF,'steel'),
                                         (-.022,.008,-.004,-.009,0xDEDFDB,'paint'),
                                         (.008,.017,-.009,-.020,0xA2A6A5,'steel'),
                                         (.017,.024,-.020,-.049,WARM,'steel')):
                    p,q = u+s*a,u+s*b
                    m.quad(self.p(p,bottom,d+c),self.p(q,bottom,d+e),
                           self.p(q,top,d+e),self.p(p,top,d+c),col,mat)
                for v in (bottom+.019,top-.019):
                    self.bolt_at(u,v,d-.005,.005)
                bottom = y+.031
        else:
            x = self.w-.046
            d = self.face_depth(x)+.039
            levels = (.113,.639,1.159)
        name = 'guard_eyes_'+('1' if self.s<0 else '2')
        m.node_extras[name] = {'cableEyes':[n for y in levels for n in (x,y,self.gap-d)]}
        for y in levels:
            base = d-.031
            u = s*x
            if self.front:
                self.box(u,y,base,.060,.063,.030,0x2D2926,'rubber')
            else:
                self.box(u,y,base,.061,.057,.020,SATIN)
            for i in SIDES:
                self.bolt_at(u+i*.022,y,base+.016,.006,EDGE)
            with m.node(name):
                # Keep the clevis and the through pin in one steel mesh.
                self.tube([(u,y-.019,base+.006),(u,y-.019,d-.002),(u,y-.013,d+.006),
                           (u,y+.013,d+.006),(u,y+.019,d-.002),(u,y+.019,base+.006)],
                          .0065,0xABA595,'steel',6)
                self.tube([(u-.015,y,d),(u+.015,y,d)],.006,BRIGHT,'steel',6)

    def bumper(self):
        """Three continuous anti-climber ribs and the tread in the doorway."""
        m = self.m
        toe = self.gap-(.060 if self.front else .068)
        corner = self.face_depth(self.w)+(.032 if self.front else .004)
        def depth(x):
            t = max(0,(abs(x)-self.jamb)/(self.w-self.jamb))
            return toe+(corner-toe)*(.56*t+.44*t*t)
        knots = [0,self.jamb,*[self.jamb+(self.w-self.jamb)*k/7 for k in range(1,8)]]
        xs = [-x for x in reversed(knots[1:])]+knots
        for x,u in zip(xs,xs[1:]):
            a,b = depth(x),depth(u)
            for y,col in ((-.171,DULL),(.001,SATIN)):
                m.quad(self.at(x,y),self.at(u,y),self.p(u,y,b),self.p(x,y,a),col)
            m.quad(self.p(x,-.171,a),self.p(u,-.171,b),self.p(u,0,b),self.p(x,0,a),0x3F4343)
        for i in range(3):
            y = -.160+i*.075
            old = None
            for x in xs:
                d = depth(x)
                edge = [self.p(x,y+h,d+relief) for h,relief in
                        ((-.011,0),(-.011,.018),(-.005,.024),(.008,.024),(.012,.020),(.012,0))]
                if old:
                    for j,c in enumerate((EDGE,DULL,0xBEBFB7 if i<2 else 0xD7D1BB,BRIGHT,SATIN)):
                        # Car 7876 has a fine yellow wear edge across
                        # the upper rib. The earlier orders show metal.
                        if self.front and self.flushing and i==2 and j in (2,3):
                            m.quad(old[j],old[j+1],edge[j+1],edge[j],0xDBAD41,'paint')
                        else:
                            m.quad(old[j],old[j+1],edge[j+1],edge[j],c)
                if x==xs[0] or x==xs[-1]:
                    for j in range(2,len(edge)):
                        m.tri(edge[0],edge[j-1],edge[j],DULL)
                old = edge
        # Leave genuinely open spaces between the rib ends at each post.
        for s in SIDES:
            x = s*self.w
            self.box(x,-.073,depth(x)-.017,.015,.149,.039,SATIN)
        a = self.a-.005
        d = self.leaf
        m.quad(self.p(-a,.002,d),self.p(-a,.002,toe),self.p(a,.002,toe),
               self.p(a,.002,d),0x95958D)
        for i in range(25):
            x = a*(i-12)/13
            m.quad(self.p(x-.006,.003,d),self.p(x-.006,.003,toe),
                   self.p(x+.006,.003,toe),self.p(x+.006,.003,d),0xBBB9AC)

    def slider(self):
        """A 30 × 75 inch bi-parting pocket door with long rounded lights."""
        a,d = self.a,self.leaf
        top = 1.905
        for side in SIDES:
            x = side*a/2
            def field(u,v,z):
                return self.p(x+u*a/2,top if v>0 else 0,z)
            self.window(field,(x,1.345,.211 if self.bomb else .207,.851,.096,5),self.p,
                        ((.047,SATIN,d,'steel'),(.037,EDGE,d+.007,'steel'),
                         (.017,BRIGHT,d+.008,'steel'),(.009,TRIM,d+.006,'rubber'),
                         (0,DARK,d-.017,'rubber')),
                        ((.043,ALLOY,d-.039,'steel'),(.033,EDGE,d-.045,'steel'),
                         (.018,BRIGHT,d-.045,'steel'),(.008,TRIM,d-.042,'rubber'),
                         (0,INK,d-.017,'rubber')))
            for z in (d-.042,d+.003):
                self.box(x,.061,z,a-.021,.111,.006,0x9C9D98)
                self.box(x,.115,z,a-.021,.007,.009,ALLOY)
            self.box(side*(a-.008),top/2,d-.021,.018,top,.043,DULL)
            self.box(side*(a-.009),top/2,d-.045,.012,top,.006,BRIGHT)
            # Straight brushed extrusion and the return of the door pocket.
            self.box(side*(a+.019),top/2,d-.007,.039,top,.071,SATIN)
            self.box(side*(a+.023),top/2,d+.030,.021,top,.008,BRIGHT)
            self.box(side*(a+.012),top/2,d-.044,.024,top,.008,ALLOY)
        self.box(0,top/2,d-.020,.016,top,.053,0x202121,'rubber')
        self.box(0,(top+self.h)/2,d-.006,2*a,self.h-top,.066,0xBEBFBC)
        self.box(0,top+.006,d-.044,2*a,.013,.015,TRIM,'rubber')
        self.box(0,top+.012,d+.028,2*a,.022,.011,SATIN)
        # Rolled brow where the two stainless panels meet the roof.
        for y,z,h,t,col in ((1.994,.029,.010,.008,0x585755),(2.001,.035,.010,.014,ALLOY),
                             (2.009,.029,.006,.014,DULL)):
            self.box(0,y,d+z,2*a,h,t,col)
        for j in range(-2,3):
            self.bolt_at(j*.157,1.961,d+.028,.005)
        self.box(0,.009,d-.030,2*a,.018,.058,ALLOY)
        from ntt_interior import closed_end
        closed_end(self)

    def blind_wing(self,s):
        """Stainless quarter light, its exterior pull and the inside grab."""
        from walls import FIXED_DEPTH
        a,w = self.a,self.w
        rear = -self.wall
        x = .804 if self.bomb else .795
        def field(u,v,z):
            return self.at(s*(w if u>0 else a),self.h if v>0 else 0,z)
        def panel(u,v,z):
            return self.at(s*u,v,z)
        # The blind end has exposed folded edges. The separate lip at
        # the top of the glazing returns onto the corner post (6979).
        profile = ((1.941,.0005),(1.944,.010),(1.952,.017),(1.962,.015),
                   (1.969,.006),(1.981,.001))
        for (y,z),(v,d),color in zip(profile,profile[1:],
                                    (0x59554E,0x776F63,0xD5D4C9,0xA29F93,ALLOY)):
            self.m.quad(panel(a,y,z),panel(w,y,z),panel(w,v,d),panel(a,v,d),color)
        for u in (a+.088,x,w-.038):
            self.bolt_at(s*u,1.957,self.face_depth(u)+.017,.0045)
        for u,v,b,c,col in ((w-.017,w-.012,.001,.004,0x545550),
                            (w-.012,w-.007,.004,.006,0xA9AFAB),
                            (w-.007,w,.006,.001,ALLOY)):
            self.m.quad(panel(u,-.168,b),panel(v,-.168,c),
                        panel(v,1.942,c),panel(u,1.942,b),col)
        for i in range(9):
            u = a+.057+(w-a-.114)*i/8
            self.bolt_at(s*u,.041,self.face_depth(u)+.001,.004,0x747471)
        # Project the broad stainless retaining frame along the local
        # normal. The thin end sheet stays fixed at the rail and labels.
        glass = -.010
        face = glass-FIXED_DEPTH*hypot(1,self.rake)
        def light(u,v,z):
            shift = min(0,z-glass)*self.rake/(1+self.rake**2)
            return panel(u+shift,v,z)

        self.window(field,(x,1.341,.471,.852,.093,5),light,
                    ((.065,0xB1B4B3,0,'steel'),(.060,0x454A4C,.003,'rubber'),
                     (.051,ALLOY,.008,'steel'),(.015,0xD0D1CD,.008,'steel'),
                     (.010,DULL,.005,'steel'),(0,TRIM,glass,'rubber')),
                    ((.061,self.lining,rear,'paint'),(.056,DULL,face+.004,'steel'),
                     (.053,WARM,face,'steel'),(.015,BRIGHT,face,'steel'),
                     (.012,ALLOY,face+.003,'steel'),(.010,TRIM,face+.009,'rubber'),
                     (.007,EDGE,glass-.014,'steel'),(.004,TRIM,glass-.010,'rubber'),
                     (0,INK,glass,'rubber')),mirror=s<0)
        for y in (.882,1.80):
            for i in (-1,0,1):
                u = s*(x+.152*i)
                self.bolt_at(u,y,self.face_depth(u)+.009,.005)
        for u in (x-.266,x+.266):
            for y in (1.08,1.355,1.614):
                self.bolt_at(s*u,y,self.face_depth(u)+.009,.005)
        self.m.tube([panel(x+u,.814,z) for u,z in
                     ((-.208,.001),(-.205,.036),(-.186,.047),
                      (.186,.047),(.205,.036),(.208,.001))],.0095,BRIGHT,'chrome',7)
        for low,high in ((.237,.568),(.803,1.12),(1.332,1.751)):
            u = a+.049
            self.m.tube([panel(u,y,z) for y,z in ((low,0),(low,.037),(low+.014,.046),
                         (high-.014,.046),(high,.037),(high,0))],.0105,ALLOY,'chrome',7)
        # Jumper sockets between the upper grab and the fixed-light seal.
        # The flexible black leads are coupled to the following car at run time.
        u,v = s*.487,1.54
        d = self.gap-.232
        self.tube([(u,v,d-.043),(u,v,d-.023)],.031,DULL,'steel',10)
        self.tube([(u,v,d-.023),(u,v,d-.007)],.026,0x474A49,'rubber',10)
        self.tube([(u,v,d-.007),(u,v,d)],.023,WARM,'steel',10)
        self.bolt_at(u,v,d+.0005,.016,DARK)
        self.m.tube([panel(a+.071,y,rear+z) for y,z in
                     ((.617,0),(.621,-.035),(.641,-.056),(1.502,-.056),(1.522,-.035),(1.526,0))],
                    .014,BRIGHT,'chrome',8)
        for y in (.026,.140):
            self.m.quad(panel(a+.034,y-.003,rear-.003),panel(w-.012,y-.003,rear-.003),
                        panel(w-.012,y+.003,rear-.003),panel(a+.034,y+.003,rear-.003),SATIN)

    def blade(self,x):
        """Pantograph wiper, parked at the inner post of the driver's pane."""
        pivot = x+.004
        park = self.jamb+.202 if self.bomb else self.jamb+.145
        height = 1.992 if self.bomb else 1.953
        for offset in (-.022,.022):
            a = pivot+offset
            d = self.face_depth(a)
            self.tube([(a,height,d),(a,height,d+.021)],.021,0x3D4142,'steel',10)
            self.tube([(a,height,d+.019),(a,height,d+.051)],.012,ALLOY,'steel',8)
            self.bolt_at(a,height,d+.053,.009,TRIM)
            self.m.tube([self.at(u,y,z) for u,y,z in
                         ((a,height,.043),(a,height-.030,.064),
                          (a-.014,height-.073,.064),(park+offset,1.440,.045))],
                        .007,0x282829,'steel',7)
        self.box(park,1.440,self.face_depth(park)+.041,.059,.038,.021,0x404549)
        self.box(park,1.439,self.face_depth(park)-.013,.010,.723,.023,INK,'rubber')
        for k in SIDES:
            self.m.tube([self.at(park,1.44+k*b,z) for b,z in
                         ((0,.035),(.099,.026),(.219,.003),(.323,-.005))],.007,DARK,'steel',6)
        self.bolt_at(park,1.440,self.face_depth(park)+.053,.007,BRIGHT)

    def quarter(self,s):
        """Raked black mask and glass. The driver's light is squarer and
        has a second rim. The opposite sash narrows towards the corner.
        """
        driver = s>0
        w,j = self.w,self.jamb
        x = (j+w)/2
        if driver:
            width = .475 if self.bomb else .516
            x += .012
            bottom,top = (.961,1.902) if self.bomb else (.957,1.906)
            taper = .035
        else:
            width = .525 if self.bomb else .510
            bottom,top = .950,1.904
            taper = .074
        def field(u,v,z):
            return self.at(s*(w if u>0 else j),self.h if v>0 else .880 if u>0 else .777,z)
        def point(u,v,z):
            t = (u-x)/width
            return self.at(s*u,v-(v-1.381)*2*t*taper,z)
        rim = 0x424446 if driver else 0x282B2D
        self.window(field,(x,(bottom+top)/2,width,top-bottom,.061 if driver else .079,6),point,
                    ((.071,self.mask,0,'paint'),(.059,0x090C10,.007,'rubber'),
                     (.049,0x272B2C,.016,'rubber'),(.038,rim,.019,'steel'),
                     (.032,INK,.012,'rubber'),(.027,DARK,.016,'rubber'),
                     (.017,0x525353,.015,'steel'),(.010,0x191B1B,.010,'rubber'),
                     (0,0x272929,-.024,'rubber')),
                    ((.049,self.lining,-self.wall,'paint'),(.036,SATIN,-self.wall-.006,'steel'),
                     (.024,BRIGHT,-self.wall-.004,'steel'),(.015,DARK,-self.wall-.009,'rubber'),
                     (.007,0x262A2A,-self.wall,'rubber'),(0,TRIM,-.024,'rubber')),
                    mirror=s<0,lens=0xC6D1CC)
        if self.bomb:
            # On the Bombardier car the white cap runs across the head
            # of the door. A dark mould joint extends either side of it.
            for y,z,h,col in ((1.987,.005,.011,0x090A0B),(1.998,.004,.003,0x48494D)):
                self.m.quad(self.at(s*j,y,z),self.at(s*w,y,z),
                            self.at(s*w,y+h,z),self.at(s*j,y+h,z),col,'paint')
        # Inner satin panel and a dark rolled sill at the lamp bay.
        self.m.quad(self.at(s*j,0,-self.wall),self.at(s*w,0,-self.wall),
                    self.at(s*w,.880,-self.wall),self.at(s*j,.777,-self.wall),self.lining,'paint')
        # Dark run-off at the bottom edge and staining immediately under
        # the pockets. Preserve the bent metal grain on the Bombardier cap.
        def grade(p):
            u,v = abs(p[0]),p[1]-self.f.F
            fade = 1.0 if self.bomb else .48 if self.flushing else 1.25
            dirt = 17*exp(-v/.052)+11*exp(-((u-.697)/.034)**2)
            dirt += 22*exp(-((v-.125-.106*(u-.682))/.070)**2)*exp(-((u-.893)/.232)**4)
            dirt += 8*(1+sin(161*u+v))*exp(-v/.082)
            dirt += 9*exp(-((u-j)/.019)**2)
            return self.tint(p)-0x010101*round(fade*dirt)-round(fade*dirt*.24)
        lower = []
        for v in (0,.017,.044,.082,.122,.171,.220,.314,.473,.728,1):
            row = []
            for k in range(24):
                t = k/23
                row.append(self.at(s*(j+t*(w-j)),v*(.777+.103*t)))
            lower.append(row)
        loft(self.m,lower[::-s],grade,self.lower)
        if driver:
            self.blade(x)
            def base(u):
                return .777+.103*(u-j)/(w-j)
            us = (x-.223,x+.223)
            for u in us:
                self.bolt_at(u,base(u)+.022,self.face_depth(u)+.012,.017,BRIGHT)
            self.m.tube([self.at(u,base(u)+.022,z) for u,z in
                        ((us[0],.003),(us[0],.045),(us[0]+.016,.064),
                         (us[1]-.016,.064),(us[1],.045),(us[1],.003))],
                        .0115,BRIGHT,'chrome',8)
        # The spare sign locations sit in the solid panel. There is no
        # destination/service display on the front of an A Division NTT.
        key = 'sign_front_destination' if driver else 'sign_front_service'
        width,height = (.418,.1045) if driver else (.20,.15)
        self.m.sign(key,self.at(s*x,.407,-.038),width,height,(s*self.rake,0,-1))

    def pod(self,s):
        """One removable red surround. The lip folds back near the post,
        turning inward around a deep common well for the two luminaires.
        """
        x = (.919 if self.bomb else .885)+(.005 if s>0 else -.005)
        y = .511 if self.bomb else .506
        def point(u,v,d):
            return self.at(s*(x+u-.111*v),y+v,d)
        def case(shrink,depth):
            pts = []
            for a,b in rounded(0,0,1,1,.035,6):
                t = b+.5
                # The vertical edge by the corner post stays almost plumb.
                u = a*(.502+.093*t-2*shrink)+.054
                v = b*(.672-2*shrink)+.126*u
                z = depth*(1-.49*max(0,2*a))
                pts.append(point(u,v,z))
            return pts
        def well(margin,d):
            return [point(u,v,d) for u,v in rounded(0,0,.289+2*margin,.573+2*margin,.143+margin,6)]
        old = case(.0,.0008)
        red = 0x9E2032 if self.bomb else 0x9C2936 if not self.flushing else 0xB4223B
        for inset,d,color in ((.004,.011,0x3D2929),(.008,.034,0x761527),(.013,.044,0xC83446)):
            nxt = case(inset,d)
            self.band(old,nxt,color,'paint',s<0)
            old = nxt
        for margin,d,col in ((.038,.054,red),(.028,.054,0xA92638),
                             (.018,.053,0xAD2639),(.009,.047,0xB12A3D),
                             (.003,.033,0x8B1D2A),(0,.014,0x681923),(-.011,.005,0x5C1B24)):
            nxt = well(margin,d)
            self.band(old,nxt,col,'paint',s<0)
            old = nxt
        self.band([point(0,0,.005)]*len(old),old,0x782231,'paint',s>0)
        # The bottom cans sit slightly further apart than the markers.
        for marker,v in ((False,-.133),(True,.133)):
            def circle(radius,d):
                return [point(radius*cos(i*pi/14),v+radius*sin(i*pi/14),d) for i in range(28)]
            ring = circle(.124,.006)
            for r,d,col,mat in ((.119,.022,0x292827,'rubber'),(.109,.029,DULL,'steel'),
                                (.102,.037,BRIGHT,'chrome'),(.098,.038,0xC3C0AE,'chrome'),
                                (.092,.031,0x736E62,'steel'),(.088,.026,DARK,'rubber'),
                                (.084,.022,0xA89175 if marker else 0xD9D8D1,'chrome'),
                                (.076,.027,0x444747 if marker else 0xDBA46D,'gel')):
                nxt = circle(r,d)
                self.band(ring,nxt,col,mat,s<0)
                ring = nxt
            # Outward normals on both halves. The simulator switches only
            # these two one-material nodes at the leading and trailing cars.
            with self.m.node('lamp_marker' if marker else 'lamp_head'):
                lens = 'gel' if marker else 'light'
                for radius,d,col in ((.067,.031,0x343B3C if marker else 0xFCDDA6),
                                     (.052,.034,0x50635D if marker else 0xFFEFCA)):
                    nxt = circle(radius,d)
                    self.band(ring,nxt,col,lens,s<0)
                    ring = nxt
                self.band([point(0,v,.036)]*28,ring,
                          0x393F41 if marker else 0xFFF8E0,lens,s>0)
            # Three recessed adjusters and shallow vertical glass flutes
            # leave the optical centres exposed to the working lamps.
            for j in range(3):
                a = pi/2+j*2*pi/3
                u,h = .105*cos(a),v+.105*sin(a)
                self.m.rod(point(u,h,.031),point(u,h,.038),.006,0x534E48,'steel',6)
            for i in (-3,-2,-1,1,2,3):
                u = .018*i
                h = .063-.0026*i*i
                self.m.quad(point(u-.001,v-h,.034),point(u+.001,v-h,.034),
                            point(u+.001,v+h,.034),point(u-.001,v+h,.034),
                            0x725F58 if marker else 0xE6C693,'gel')

    def storm(self):
        """The swing door is set well behind the outer frame. Its offset
        light and keeper arrangement differ between the two builders.
        """
        a,j,d,z = self.a,self.jamb,self.d,self.leaf
        height = 1.905
        sash = -.031 if self.bomb else .045
        bottom,top = (.950,1.781) if self.bomb else (1.069,1.802)
        def field(u,v,level):
            return self.p(u*a,height if v>0 else 0,level)
        self.window(field,(sash,(top+bottom)/2,.474,top-bottom,.093,7),self.p,
                    ((.072,0xBFBFB9,z,'steel'),(.064,0x767775,z+.004,'steel'),
                     (.058,0xD5D5D0,z+.010,'chrome'),(.030,ALLOY,z+.012,'steel'),
                     (.024,BRIGHT,z+.014,'chrome'),(.014,DULL,z+.010,'steel'),
                     (.009,DARK,z+.010,'rubber'),(0,DARK,z-.017,'rubber')),
                    ((.060,ALLOY,z-.039,'steel'),(.045,BRIGHT,z-.044,'chrome'),
                     (.017,0xB5B7B7,z-.044,'steel'),(.011,DARK,z-.046,'rubber'),
                     (0,INK,z-.017,'rubber')))
        for v in (bottom-.042,top+.042):
            for u in (sash-.14,sash+.14):
                self.bolt_at(u,v,z+.013,.004,0x5A6164)
        # The head and return are a pressed U with a generous radius.
        def arch(w,h,r,depth):
            points = rounded(0,h/2,2*w,h,r,7)[:16]
            return [self.p(w,0,depth)]+[self.p(x,y,depth) for x,y in points]+[self.p(-w,0,depth)]
        def square(w,h,depth):
            return ([self.p(w,0,depth)]+[self.p(w,h,depth)]*8+
                    [self.p(-w,h,depth)]*8+[self.p(-w,0,depth)])
        old = square(j,self.h,d)
        rise = .056 if self.bomb else 0
        for w,h,r,depth,col,mat in (
                (j-.004,2.040+rise,.095,d+.004,self.mask,'paint'),
                (j-.009,2.039+rise,.090,d+.011,0x555F66,'steel'),
                (j-.016,2.033+rise,.087,d+.015,BRIGHT,'chrome'),
                (a+.033,1.961,.080,d+.015,0xDDDBD6 if self.bomb else self.base,'paint'),
                (a+.024,1.950,.077,d+.011,ALLOY,'steel'),
                (a+.019,1.945,.075,d+.003,DULL,'steel'),
                (a+.016,1.937,.073,z+.038,0xAAA9A3,'steel'),
                (a+.011,1.929,.068,z+.019,0x7C7F7E,'steel'),
                (a+.004,1.920,.063,z+.010,0x363A3D,'rubber')):
            nxt = arch(w,h,r,depth)
            self.band(old,nxt,col,mat,close=False)
            old = nxt
        self.band(old,square(a,height,z),0x222324,'rubber',close=False)
        # Body-coloured inner return from the storm door to both wings.
        self.band(square(j,self.h,self.d-self.wall),square(a,height,z-.039),
                  self.lining,'paint',True,False)
        for s in SIDES:
            if self.bomb:
                u,v = sorted((s*(j-.016),s*(a+.033)))
                self.panel(u,v,.002,1.986,d+.0165,self.base,'steel')
                self.panel(u,v,1.986,1.991,d+.0165,0x585655,'rubber')
            self.box(s*(j-.002),.992,d+.003,.004,1.965,.007,TRIM,'rubber')
            self.box(s*(a-.003),.933,z+.004,.009,1.854,.011,DARK,'rubber')
        self.box(0,.048,z+.006,2*a-.028,.083,.011,0xB5B4AC)
        self.box(0,.089,z+.009,2*a-.030,.008,.012,BRIGHT)
        self.box(0,.016,z-.003,2*a,.032,.082,DULL)
        # Hinge barrels sit opposite the pull, entirely inside the reveal.
        for y in (.214,.963,1.733):
            self.box(-a+.020,y,z+.013,.050,.081,.022,SATIN)
            self.tube([(-a+.002,y-.058,z+.022),(-a+.002,y+.058,z+.022)],.010,BRIGHT,'chrome',8)
            for h in (y-.035,y+.035):
                self.bolt_at(-a+.025,h,z+.025,.005)
        for y in (.473,.922):
            self.box(a-.049,y,z+.012,.071,.073,.021,SATIN)
            self.bolt_at(a-.049,y,z+.025,.023,0x686D6B)
            self.tube([(a-.049,y,z+.021),(a-.049,y,z+.056),
                       (a-.059,y,z+.062),(a-.183,y,z+.062)],.0105,BRIGHT,'chrome',8)
            self.box(a-.043,y,z-.053,.065,.061,.028,ALLOY)
            self.tube([(a-.044,y,z-.059),(a-.044,y,z-.089),
                       (a-.155,y,z-.089)],.0095,BRIGHT,'chrome',7)
        # The small latch bar crosses the top left of the Kawasaki sash.
        if not self.bomb:
            self.box(a-.045,1.695,z+.027,.112,.016,.029,EDGE)
            self.bolt_at(a-.084,1.695,z+.043,.007,BRIGHT)
        # The casing is slightly wider than high, the live route stays round.
        center = 2.272 if self.bomb else 2.267
        boxw = .455 if self.bomb else .479
        height = .335 if self.bomb else .369
        old = self.rim(0,center,boxw,height,.074,d+.0005)
        for b,level,color,mat in ((.007,.007,0x0E1113,'rubber'),(.015,.013,0x424447,'steel'),
                                   (.021,.014,0x383A3B,'rubber'),(.028,.004,0x111316,'rubber')):
            nxt = self.rim(0,center,boxw-2*b,height-2*b,.074-b,d+level)
            self.band(old,nxt,color,mat)
            old = nxt
        self.band([self.p(0,center,d+.004)]*len(old),old,0x0E1013,'gel',True)
        size = .280 if self.bomb else .311
        self.m.sign('sign_front_route',self.p(0,center,d+.0055),size,size,(0,0,-1))
        self.chains()

    def chains(self):
        """Black sheathing stops short of the metal eyes at each end.
        Three drooping runs are tied together at the central keeper.
        """
        x = .451 if self.bomb else .445
        d = self.d
        for s in SIDES:
            u = s*x
            for a,b in ((.400,.839),(1.483,1.882)):
                if s<0 and a<.50:
                    continue
                for y in (a,b):
                    self.box(u,y,d+.017,.032,.057,.016,SATIN)
                    self.bolt_at(u,y+.018,d+.026,.005)
                self.tube([(u,a,d+.020),(u,a,d+.045),(u,a+.013,d+.055),
                           (u,b-.013,d+.055),(u,b,d+.045),(u,b,d+.020)],.008,BRIGHT,'chrome',7)
        for y in (.707,1.036,1.365):
            for s in SIDES:
                u = s*x
                self.box(u,y,d+.019,.058,.056,.020,0x9D9F9C)
                for i in SIDES:
                    self.bolt_at(u,y+i*.018,d+.030,.005,0x474A49)
                self.tube([(u+s*.012,y,d+.028),(u+s*.012,y,d+.048),
                           (u-s*.014,y,d+.048),(u-s*.018,y,d+.021)],.006,ALLOY,'steel',6)
                self.tube([(u-s*.007,y+.011,d+.039),(u-s*.030,y+.008,d+.041),
                           (u-s*.055,y-.024,d+.037),(u-s*.049,y-.034,d+.038),
                           (u-s*.012,y-.012,d+.039),(u-s*.007,y+.011,d+.039)],
                          .0048,BRIGHT,'chrome',5)
                def span(t):
                    return (s*(x-.046)*(1-t),y-.029-.336*t+.023*t*t,d+.038-.026*t)
                self.tube([span(i/6) for i in range(7)],.0125,0x242222,'rubber',7)
                self.tube([span(0),span(.068)],.014,WARM,'steel',7)
                self.tube([span(.954),span(1)],.014,0x8A806F,'steel',6)
            self.box(0,y-.34,d+.012,.037,.036,.021,WARM)
            self.bolt_at(0,y-.34,d+.024,.006,TRIM)
        # The three troughs are tied by a flat vertical strap. On the
        # Kawasaki cars its satin face stands out against the black tubes.
        self.box(0,.695,d+.009,.031,.686,.006,SATIN)
        for side in SIDES:
            self.box(.014*side,.695,d+.012,.003,.686,.003,EDGE if side>0 else DULL)

    def underframe(self):
        """Tapered two-rung boarding ladder and four export sockets."""
        d = self.gap-.258
        x = .984 if self.bomb else .927
        for u in (x-.132,x+.132):
            # Rolled cheek straps extend back into the sill web.
            edge = ((-.164,-.049),(-.164,.093),(-.336,.136),(-.608,.136),
                    (-.608,.079),(-.372,.079))
            for shift in SIDES:
                pts = [self.p(u+shift*.008,y,d+z) for y,z in edge]
                for j in (1,2,3,4):
                    self.m.tri(pts[0],pts[j],pts[j+1],0x919691)
            for i,(y,z) in enumerate(edge):
                a,b = edge[i-1]
                self.m.quad(self.p(u-.008,y,d+z),self.p(u+.008,y,d+z),
                            self.p(u+.008,a,d+b),self.p(u-.008,a,d+b),DULL)
            self.box(u,-.194,d+.043,.054,.069,.143,0x545855)
            for y in (-.361,-.593):
                self.bolt_at(u,y,d+.137,.007,TRIM)
        for y in (-.365,-.593):
            self.box(x,y,d+.092,.271,.021,.087,0x949A9B)
            for dz in (.058,.080,.102,.124):
                self.box(x,y+.012,d+dz,.249,.005,.009,0x686A67)
            self.box(x,y,d+.138,.259,.016,.004,ALLOY)
        # Rubber jumpers run well clear of the moving central drawbar.
        x = -.920 if self.bomb else -.974
        self.box(x,-.265,d-.027,.414,.140,.139,0x3E4142)
        self.box(x,-.276,d+.038,.425,.126,.018,0x555750)
        for i in range(4):
            u = x+(i-1.5)*.097
            self.box(u,-.278,d+.054,.087,.090,.023,0x2B2A2B)
            self.box(u,-.289,d+.071,.068,.051,.031,0xA2A099)
            for k in SIDES:
                self.bolt_at(u+k*.022,-.286,d+.087,.005,0x595750)
            self.tube([(u,-.311,d+.071),(u,-.370,d+.067),
                       (u,-.422,d+.028),(u-.016,-.437,d-.085),
                       (u-.017,-.413,d-.172),(u,-.330,d-.235)],.016,0x353330,'rubber',7)
        for s in SIDES:
            self.box(s*.703,-.211,d-.054,.343,.069,.163,0x434545)
            for i in (-1,0,1):
                self.bolt_at(s*.703+i*.129,-.213,d+.029,.009,DULL)

    def build(self):
        self.crown()
        if self.front:
            self.storm()
            self.underframe()
        else:
            self.slider()
        for s in SIDES:
            if self.front:
                self.quarter(s)
                self.pod(s)
            else:
                self.blind_wing(s)
            self.guard(s)
        self.bumper()
