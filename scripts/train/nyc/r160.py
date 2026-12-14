"""R143, R160 and R179 cab ends. Heights are relative to the finished floor.

See BDIVISION.md for the reference elevations, observations and estimates.
The shell runs from the stainless roof seam to the front of the moulding.
The route lens follows the crown. The storm door and lamp wells sit behind it.
"""
from copy import copy
from dataclasses import dataclass
from math import atan2, cos, pi, sin, sqrt

from bdivision import Cab
from bdivision_roof import N, section
from ends import ALLOY, BRIGHT, DULL, EDGE, INK, SIDES, TRIM, CabEnd, End
from mesh import add, cross, rounded, scale, sub, unit
from section import projector


@dataclass(frozen=True)
class Casting:
    # Half-widths at the door surround and the edge of the dark mask.
    jamb: float
    mask: float
    # Setback in plan and exponent of the arch in front elevation.
    sweep: float
    exponent: float
    rim: float
    # Headlight and marker centres on the vehicle's right cheek.
    beam: tuple
    marker: tuple
    pocket: float
    # Low point, slope and height of the relief above the anti-climber.
    skirt: tuple
    # Windscreen centre, clear width, height and corner radius.
    pane: tuple


# Fit to the end elevations and reference photographs in BDIVISION.md.
# The R160, R160A and R160B share the mould, including the lamp wells.
R143 = Casting(.509,1.354,.272,2.23,0, (.745,.417),(1.104,.531),.161,
               (.161,.228,.080),(.931,1.377,.708,1.029,.073))
R160 = Casting(.509,1.367,.283,2.32,0, (.742,.421),(1.094,.546),.165,
               (.151,.244,.087),(.933,1.367,.724,1.015,.071))
R179 = Casting(.466,1.348,.293,2.08,.042, (.723,.467),(1.086,.533),.159,
               (.228,.155,.107),(.936,1.365,.694,1.004,.108))


def blend(t):
    t = min(1, max(0, t))
    return t*t*(3-2*t)


def mix(color,other,t):
    """Tint the exposed edges without a separate material or texture."""
    return sum(round(((color>>n)&255)*(1-t)+((other>>n)&255)*t)<<n for n in (16,8,0))


def loft(m, rows, color, mat='paint'):
    """Smooth a grid across both principal directions, stopping at the lips.

    A single normal per sample avoids the patchwork of flat reflections on
    the large dark casting. Rows and columns need not be uniformly spaced.
    """
    mesh = m._prim(mat)
    previous = None
    for j,row in enumerate(rows):
        ids = []
        for i,p in enumerate(row):
            if row[0]==row[-1] and i in (0,len(row)-1):
                u = sub(row[1],row[-2])
            else:
                u = sub(row[min(i+1,len(row)-1)],row[max(i-1,0)])
            v = sub(rows[min(j+1,len(rows)-1)][i],rows[max(j-1,0)][i])
            shade = color(p) if callable(color) else color
            ids.append(mesh.vertex(p,unit(cross(u,v)),shade))
        if previous:
            for i in range(1,len(row)):
                a,b = previous[i-1],previous[i]
                c,d = ids[i],ids[i-1]
                mesh.indices.extend((a,b,c,a,c,d))
                m.count += 2
        previous = ids


def anticlimber(end):
    """One continuous swept tread and three rib noses on either type of end.

    Only the centre of the top rib comes within 1¾ inches of the coupling
    plane. Roll the wings back below the cheeks to clear the adjacent car
    on a curve. Use the body coordinates here, independent of the mask.
    """
    f,m = end.f,end.m
    tip = f.L/2-f.end-3.50*.0254/2
    # Profile starts at the underside of the floor and ends at its surface.
    profile = [(-.180,None),(-.180,.010),(-.174,.006),(-.154,.006),
               (-.154,.040),(-.098,.040),(-.098,.003),(-.078,.003),
               (-.078,.040),(-.019,.040),(-.019,.004),(-.015,0),(.002,0),
               (.002,.022),(.002,.171),(-.002,None)]
    shades = [0x343538,EDGE,0x696866,EDGE,0x353537,EDGE,0x767573,
              EDGE,0x363739,EDGE,ALLOY,0x868686,DULL,0x85827c,0x73716c]
    rows = []
    for i in range(-9,10):
        t = i/9
        nose = tip-.337*abs(t)**1.76
        rows.append([End.p(end,1.457*t,y,0 if z is None else nose-z)
                     for y,z in profile])
    for i,col in enumerate(shades):
        def wear(p):
            # Dark scale collects in the webs. The broad central tread
            # and the three outer rib tips are polished by contact.
            t = 1-blend((abs(p[0])-.23)/.39)
            if i in (2,6,11,12,13):
                return mix(col,0xc7c3b8,.06+.16*t)
            return mix(col,0x5f4838,.08+.13*(1-t))
        loft(m,[row[i:i+2] for row in rows],wear,'steel')
    for row in (rows[0],rows[-1]):
        # Close the web and the three projecting ribs without a fan across
        # the recessed parts of the profile.
        m.quad(row[0],row[4],row[9],row[-1],0x373739)
        for j,k in ((0,4),(5,8),(9,len(row)-1)):
            for i in range(j+2,k+1):
                m.tri(row[j],row[i-1],row[i],EDGE)
    if end.r179:
        # Staggered tread diamonds on the R179 end platform.
        for i in range(5):
            for j in range(-8,9):
                x=.039*j+.019*(i%2)
                d=tip-.045-i*.027
                m.quad(*(End.p(end,x+u,.0035,d+v) for u,v in
                         ((-.015,0),(0,.007),(.015,0),(0,-.007))),0x615e59)
    else:
        for i in range(4):
            d=tip-.051-i*.031
            m.box(End.p(end,0,.003,d),(.687,.002,.006),0x595a58)


class Bonnet(Cab):
    def __init__(self,m,f,direction):
        super().__init__(m,f,direction)
        self.project = projector(f)
        self.shape = R143 if self.r143 else R179 if self.r179 else R160
        self.jamb, self.outer, self.w = self.shape.jamb, self.shape.mask, f.x-.0845
        self.belt, self.d = f.waist, .127
        self.black = 0x15151a if self.r179 else 0x121419
        self.base = {'R143':0xbebfbc,'R160A':0xc2c1be,'R160B':0xcacacb,
                     'R179':0xd0cfca}.get(f.code,0xc7c9ca)
        # Refer the fittings to the storm jamb. The side sheet ends much
        # farther back, leaving room for the full return in plan.
        self.advance = f.L/2-f.end-.225-self.d
        self.levels = [-.18,0,.083,.157,.683,self.belt,.757,1.283,1.357,1.86,self.h]

    def depth(self,x,y,d):
        # Broad convex sweep in plan, from the storm surround to the
        # cast corner. The brow continues the curve over the centre door.
        # Local swell under the waist dies out at the windshield rebate.
        t = max(0,min(1,(abs(x)-self.jamb)/(self.w-self.jamb)))
        lamp = blend((self.belt-y)/.30)*blend((y+.03)/.33)
        # A common route assembly spans the three types. Ease the outer
        # 200 mm back into the narrower side posts of the R179.
        u = abs(x)+(.509-self.jamb)*blend((abs(x)-.25)/(self.jamb-.25))
        crown = blend((y-2.033)/.265)*max(0,1-(u/.509)**2)
        sweep = self.shape.sweep*t*(.46+.54*t)
        return self.advance+d-sweep+.032*crown+.020*lamp*4*t*(1-t)

    def p(self,x,y,d):
        # The cab window tapers at the outside only. The central door,
        # interior side of the sash and the brow stay upright.
        inset = max(0,y-self.f.waist)*self.f.slope
        u = x-inset*blend((abs(x)-1.015)/.445)*(1 if x>0 else -1)
        return End.p(self,u,y,self.depth(x,y,d))

    def seam(self,x,y):
        # Share the actual projected roof stations with the car, including
        # the slight vertical displacement of the turned-in shoulder.
        p = End.p(self,x,y,0)
        return self.project(p,(0,1,0),y>=self.f.waist)[0]

    def brow_vertex(self,mesh,x,y,depth,color,uv=None):
        # Differentiate the same casting for paint and glass. A reflection
        # must cross the route aperture without a change of tangent.
        p = self.p(x,y,depth)
        du = sub(self.p(x+.001,y,depth),self.p(x-.001,y,depth))
        dv = sub(self.p(x,y+.001,depth),self.p(x,y-.001,depth))
        return mesh.vertex(p,unit(cross(dv,du)),color,uv)

    def face_strip(self,outer,inner,depth,color,mat='paint'):
        """Bridge contours with continuous reflections around the sash.

        A rounded rectangle opens out into four straight boundary edges.
        Keep the true normal of the casting even on the triangles gathered
        at a corner. A flat fan creates a false crease above the wiper.
        """
        mesh=self.m._prim(mat)
        def vertex(p):
            return self.brow_vertex(mesh,*p,depth,color)
        for i in range(len(outer)):
            a,b,c,d=outer[i-1],outer[i],inner[i],inner[i-1]
            if a!=b:
                mesh.indices.extend((vertex(a),vertex(c),vertex(b)))
                self.m.count+=1
            if c!=d:
                mesh.indices.extend((vertex(a),vertex(d),vertex(c)))
                self.m.count+=1

    def route_brow(self):
        """One continuous mould line from the storm lintel to the roof.

        Cut a rounded rectangle out of the grid. Its inner cells carry
        the LED texture, with a dark blind behind it for coupled cabs.
        Only the narrow joint between glass and paint turns inward.
        """
        m,d = self.m,self.d
        cy = 2.258
        # Straight half-spans and corner radius of the 420 x 350 mm lens.
        a,b,r = .175,.140,.035
        # The outer two rings form the recessed seal, then return to paint.
        def axis(half,n):
            # Retain samples on each side of the gasket. The lens itself
            # needs finer subdivision on the vertical roll than in plan.
            return [half*i/n for i in range(n+1)]+[half+r*i/2 for i in (1,2)]+[
                half+r+.002,half+r+.005,half+r+.018,half+r+.022]
        xs,ys = axis(a,3),axis(b,4)
        xs.extend([.225+(self.jamb-.225)*i/4 for i in range(1,5)])
        columns = [-u for u in xs[:0:-1]]+xs
        rows = [2.033-cy,2.053-cy]+[-v for v in ys[:0:-1]]+ys
        with m.node('sign_front_route',self.p(0,cy,d)):
            sign = m._prim('paint')
        paint = m._prim('paint')
        seal = m._prim('rubber')

        def vertex(mesh,x,v,back=False):
            # Round just the four corner cells. Each square contour in
            # the corner maps to a quarter circle, retaining ordered UVs.
            u,w = max(0,abs(x)-a),max(0,abs(v)-b)
            radius = max(u,w)
            if u and w and radius<r+.02:
                x = (a+u*radius/sqrt(u*u+w*w))*(1 if x>0 else -1)
                v = (b+w*radius/sqrt(u*u+w*w))*(1 if v>0 else -1)
            y = cy+v
            if mesh is sign:
                # Extend the unlit side margins. Keep the emitter pitch
                # equal in both directions inside the wider aperture.
                uv = (max(0,min(1,.5-x/(2*a))),.5-v/(2*a))
                return self.brow_vertex(sign,x,y,d,0x101115,uv)
            if mesh is seal:
                if back:
                    return self.brow_vertex(seal,x,y,d-.006,0x08090b)
                recess = .0015 if abs(radius-r-.002)<1e-6 else 0
                return self.brow_vertex(seal,x,y,d-recess,0x08090b)
            if radius<=r+1e-6:
                return self.brow_vertex(paint,x,y,d-.006,0x0c0d11)
            if radius<=r+.018001:
                return self.brow_vertex(paint,x,y,d-.0003,0x242429)
            return self.brow_vertex(paint,x,y,d,self.black)

        for x0,x1 in zip(columns,columns[1:]):
            for v0,v1 in zip(rows,rows[1:]):
                extent = max(abs(x0)-a,abs(x1)-a,abs(v0)-b,abs(v1)-b)
                lens = extent<=r+1e-6
                joint = not lens and extent<r+.006
                corners = [(x0,v0),(x0,v1),(x1,v1),(x1,v0)]
                for mesh in ((paint,sign) if lens else (seal,) if joint else (paint,)):
                    i,j,k,l = [vertex(mesh,x,v) for x,v in corners]
                    mesh.indices.extend((i,j,k,i,k,l))
                    m.count += 2
                if joint:
                    # Close the reveal down to the unlit backing. No view
                    # through the end when the simulator hides the LED.
                    for p,q in zip(corners,corners[1:]+corners[:1]):
                        if max(max(abs(x)-a,abs(v)-b) for x,v in (p,q))<=r+1e-6:
                            i,j = (vertex(seal,*t) for t in (p,q))
                            k,l = (vertex(seal,*t,back=True) for t in (q,p))
                            seal.indices.extend((j,i,l,j,l,k))
                            m.count += 2
        # The shared blind also covers these unused standard sign slots.
        self.m.sign('sign_front_service',End.p(self,0,cy,self.advance+.073),.20,.15,(0,0,-1))
        self.m.sign('sign_front_destination',End.p(self,0,cy,self.advance+.082),.418,.1045,(0,0,-1))
        return xs,cy+ys[-1]

    def bonnet(self):
        f,h,d = self.f,self.h,self.d
        centre,top = self.route_brow()
        # Roll the flat middle of the fan deck into the arch.
        stations = [section(f,k)[:2] for k in range(N+1)]
        flat = stations[0][0]
        stations = [(flat*k/4,f.H) for k in range(4)]+stations
        for s in SIDES:
            arch = []
            for x,y in stations:
                u = self.w*x/f.x
                # Fit the arc in front elevation, after the side rake.
                crown = h
                for _ in range(5):
                    t=self.p(u,crown,d)[0]/self.p(self.w,h,d)[0]
                    crown = f.H-f.F-.019-.351*t**self.shape.exponent
                arch.append((self.seam(s*x,y-f.F), self.p(s*u,crown,d),u))
            # Match the central brow and silver returns at their edges.
            for cut in (self.jamb,self.outer):
                for i,((a,b,x),(p,q,u)) in enumerate(zip(arch,arch[1:])):
                    if x<cut<u:
                        t=(cut-x)/(u-x)
                        y=b[1]+(q[1]-b[1])*t-f.F
                        arch.insert(i+1,(add(a,scale(sub(p,a),t)),self.p(s*cut,y,d),cut))
                        break

            def fillet(a,b,t):
                return (a[0]+(b[0]-a[0])*(1-cos(t)),a[1]+(b[1]-a[1])*(1-cos(t)),
                        a[2]+(b[2]-a[2])*sin(t))

            angles = [i*pi/18 for i in range(10)]
            # The black moulding wraps back to the roof seam. Only the
            # outer post and the narrow return beside it stay silver.
            edge = next(i for i,(_,_,u) in enumerate(arch) if u==self.outer)
            shell = self.base if self.shape.rim else self.black
            for strip,tint in ((arch[:edge+1],shell),(arch[edge:],self.base)):
                loft(self.m,[[fillet(a,b,t) for a,b,_ in strip] for t in angles],tint)
            dark = [(b,u) for _,b,u in arch if u<=self.outer]
            # Round over the leading edge, terminating in a dark gasket.
            outline = [b for b,u in dark]
            # The panels below have their own sample spacing. Fan the
            # arch to their exact vertices so no daylight crosses the seam.
            segments=6 if s>0 else 12
            wing=[self.jamb+(self.outer-self.jamb)*i/segments for i in range(segments+1)]
            paint=self.m._prim('paint')
            split=next(i for i,(_,u) in enumerate(dark) if u==self.jamb)
            for knots,y,arc in ((centre,top,dark[:split+1]),(wing,h,dark[split:])):
                upper=[self.brow_vertex(paint,s*x,p[1]-f.F,d,self.black) for p,x in arc]
                lower=[self.brow_vertex(paint,s*x,y,d,self.black) for x in knots]
                i=k=0
                while i<len(lower)-1 or k<len(arc)-1:
                    a,b=lower[i],upper[k]
                    if k==len(arc)-1 or (i+1<len(lower) and knots[i+1]<arc[k+1][1]):
                        i+=1
                        c=lower[i]
                    else:
                        k+=1
                        c=upper[k]
                    paint.indices.extend((a,b,c) if s>0 else (a,c,b))
                    self.m.count+=1
            if self.shape.rim:
                # The silver moulding rolls down across the dark face.
                # Follow the arch instead of running a chord over the sign.
                lip = [self.p(s*u,p[1]-f.F-self.shape.rim,d+.004) for p,u in dark]
                loft(self.m,[outline,lip],self.base)
                outline = lip
            trim = [(x,y-.006,z-.0015) for x,y,z in outline]
            loft(self.m,[outline,trim],0x37383b,'rubber')
            for (_,a,x),(_,b,u) in zip(arch[edge:],arch[edge+1:]):
                self.m.quad(a,b,self.p(s*u,h,d),self.p(s*x,h,d),self.base,'paint')

            # The side turns a full quarter turn from skirt to drip rail.
            # Match the same endpoint at each height as the swept cheeks.
            levels = self.levels
            rows = []
            for y in levels:
                a,b = self.seam(s*f.x,y),self.p(s*self.w,y,d)
                rows.append([fillet(a,b,t) for t in angles])
            # The guard channel is a bright rolled strip, interrupted by
            # three *recessed* sockets. Return the perimeter of each hole
            # into the shell so the clevis pin remains visible in profile.
            loft(self.m,[row[:3] for row in rows],self.base)
            loft(self.m,[row[5:] for row in rows],self.base)
            for lo,hi in ((0,2),(3,4),(6,7),(8,9)):
                loft(self.m,[row[2:6] for row in rows[lo:hi+1]],0xa5a39e,'steel')
            loft(self.m,[row[2:6] for row in rows[-2:]],self.base)
            for lo,hi in ((2,3),(4,6),(7,8)):
                rim = [row[2:6] for row in rows[lo:hi+1]]
                pocket = [[add(p,(-s*.032,0,.008)) for p in row] for row in rim]
                loft(self.m,pocket,0x202123,'rubber')
                for index in (0,-1):
                    loft(self.m,[rim[index],pocket[index]],EDGE,'steel')
                    loft(self.m,[[a[index],b[index]] for a,b in zip(rim,pocket)],EDGE,'steel')
            # A polished insert between black mask and silver return.
            profile=((self.outer,0),(self.outer+.005,-.002),(self.outer+.012,.002),(self.w,0))
            for i,tint in enumerate((TRIM,ALLOY,self.base)):
                loft(self.m,[[self.p(s*x,y,d+z) for x,z in profile[i:i+2]]
                             for y in levels],tint)
            # Close the lining at the door pillar, roof and outside corner.
            for y0,y1 in ((0,self.belt),(self.belt,h)):
                def jamb(y):
                    return self.seam(s*f.inner,y),self.p(s*self.w,y,.016)
                a,b=jamb(y0)
                p,q=jamb(y1)
                self.m.quad(a,b,q,p,self.lining)
            self.panel(*sorted((s*self.outer,s*self.w)),self.belt,h,.016,self.lining,reverse=True)
            self.mounts(s)
        # Fill the deep cavity between the side seam and inner wall.
        # A full-width box here would project out through the swept corners.
        for y,mat,col in ((0,'floor',0x48464a),(2.243,'paint',self.lining)):
            last=None
            for i in range(-12,13):
                u = i*self.w/12
                # Return the headliner below the outer shoulders as the
                # roof descends, including the last station at the post.
                level = y-(y-h)*blend((abs(u)-1.03)/(self.w-1.03)) if y else 0
                edge = self.p(u,level,.016)
                row = (self.seam(f.inner*i/12,level),edge)
                if last:
                    self.m.quad(last[0],last[1],row[1],row[0],col,mat)
                    if y:
                        self.m.quad(last[1],edge,self.p(u,h,.016),
                                    self.p((i-1)*self.w/12,h,.016),self.lining)
                last=row

    def mounts(self,s):
        # Recessed black post channel and three guard cable clevises. The
        # connected train adds the flexible spans only between coupled cars.
        def anchor(y):
            inset = max(0,y-self.f.waist)*self.f.slope
            return s*(1.477-inset),self.f.F+y,-self.f.L/2+self.f.guard_setback
        for y in (.12,.72,1.32):
            p=anchor(y)
            self.m.box(add(p,(-s*.024,0,.012)),(.022,.058,.038),0x37373a)
            for offset in (-.023,.023):
                self.m.box(add(p,(-s*.010,offset,0)),(.039,.008,.030),DULL)
            self.m.rod(add(p,(0,-.031,0)),add(p,(0,.031,0)),.010,BRIGHT,'steel',8)

    def lamp_seat(self,x):
        # Offset a chord of the finished cheek in plan. The chrome rings
        # stay rigid as the outer end of the moulding sweeps back.
        a,b = self.shape.beam
        u,v = self.shape.marker
        if self.r179:
            # Independent circular recesses and separately aimed cans.
            cx,cy = (a,b) if abs(x)<(a+u)/2 else (u,v)
            r = self.shape.pocket
            rake = (self.depth(cx+r,cy,self.d)-self.depth(cx-r,cy,self.d))/(2*r)
            return self.depth(cx,cy,self.d)-.039+.83*rake*(abs(x)-cx)
        lo,hi = a-self.shape.pocket,u+self.shape.pocket
        inside = self.depth(lo,b,self.d)
        outside = self.depth(hi,v,self.d)
        return inside+(outside-inside)*(abs(x)-lo)/(hi-lo)-(.032 if self.r179 else .038)

    def skirts(self,s):
        # The two lamp cans share one canted pocket. Construct the common
        # tangents between the circles, then return to the recessed seat.
        (x0,y0),(x1,y1),radius = self.shape.beam,self.shape.marker,self.shape.pocket
        dx,dy = x1-x0,y1-y0
        angle = atan2(dy,dx)
        def aperture(r):
            if self.r179:
                top=[(u-r*cos(pi*i/14),v+r*sin(pi*i/14))
                     for u,v in (self.shape.beam,self.shape.marker) for i in range(15)]
                return top,[(x0+x1-x,y0+y1-y) for x,y in top[::-1]]
            top=[]
            for i in range(8):
                a=pi+(angle-pi/2)*i/7
                top.append((x0+r*cos(a),y0+r*sin(a)))
            for i in range(1,7):
                top.append((top[7][0]+dx*i/7,top[7][1]+dy*i/7))
            for i in range(9):
                a=(angle+pi/2)*(1-i/8)
                top.append((x1+r*cos(a),y1+r*sin(a)))
            return top,[(x0+x1-x,y0+y1-y) for x,y in top[::-1]]

        # The upper and lower arcs have different x stations. Sample the
        # rest of the skin at those same stations to avoid cracks in the lip.
        upper,lower=aperture(radius)
        left=[(self.jamb+(x0-radius-self.jamb)*i/4,y0) for i in range(4)]
        right=[(x1+radius+(self.outer-x1-radius)*i/5,y1) for i in range(1,6)]
        base,rise,height=self.shape.skirt
        rows=[]
        for u,v in left+lower+right:
            x=s*u
            t=(u-self.jamb)/(self.outer-self.jamb)
            edge=base+rise*t+.19*max(0,1-t/.245)**3+.116*max(0,1-(1-t)/.16)**3
            cut=min(1,max(0,(min(t,1-t)-.037)/.104))
            notch=.008+(height-.008)*sqrt(1-(1-cut)**2)
            pocket=.049*min(1,cut*3)
            shade=blend(min(t,1-t)*14)
            rows.append([self.p(x,y,self.d+z*shade) for y,z in
                         ((-.18,-.103),(0,-.103),(.004,-pocket),
                          (notch,-pocket),(notch+.004,-.006),(notch+.012,0),
                          (edge-.009,0),(edge,-.002),(edge+.005,.002),
                          (edge+.017,.006),(v,0))])
        for a,b,tint in ((0,1,DULL),(1,2,EDGE),(2,3,0x8d8984),(3,4,0x9d9b95),
                         (4,5,self.base),(5,6,self.base),(6,7,0x989a9c),(7,8,BRIGHT if self.r179 else TRIM),
                         (8,10,self.black)):
            def patina(p):
                # Rain carries road grime into the bottom recess. Leave
                # the silver face and the upper edge of the mask clean.
                x,y,_=p
                amount = .35 if self.r143 else .17 if self.r179 else .27
                track = .68+.19*sin(47*x)+.13*cos(16*x)
                fade = 1-blend((y-self.f.F)/.147)
                return mix(tint,0x694c36,amount*track*fade)
            loft(self.m,[row[a:b+1] for row in rows],patina if a<6 else tint)
        # Meet the exact polygonal edge of the glazing / equipment cover.
        # Joining two differently sampled arcs directly leaves fine cracks
        # at the waist, particularly visible from the driver's position.
        n=6 if s>0 else 12
        knots=[self.jamb+(self.outer-self.jamb)*i/n for i in range(n+1)]
        def at_belt(u):
            k=min(n-1,int((u-self.jamb)*n/(self.outer-self.jamb)))
            a,b=knots[k:k+2]
            p,q=self.p(s*a,self.belt,self.d),self.p(s*b,self.belt,self.d)
            return add(p,scale(sub(q,p),(u-a)/(b-a)))
        arc=left+upper+right
        rows=[]
        for (u,v),(x,y) in zip(arc,arc[1:]):
            a,b=self.p(s*u,v,self.d),self.p(s*x,y,self.d)
            rows.append([a,at_belt(u)])
            for k in knots[1:-1]:
                if u<k<x:
                    rows.append([add(a,scale(sub(b,a),(k-u)/(x-u))),at_belt(k)])
        rows.append([b,at_belt(x)])
        loft(self.m,rows,self.black)
        def rim(r,progress,opening):
            a,b=aperture(r)
            if self.r179:
                a,b=a[opening],b[opening]
            pts=[]
            for x,y in a+b[-2:0:-1]:
                start=self.depth(x,y,self.d)
                pts.append(End.p(self,s*x,y,start+progress*(self.lamp_seat(x)-start)))
            return pts+pts[:1]
        openings = ((x0,y0,slice(0,15)),(x1,y1,slice(15,30))) if self.r179 else (
            ((x0+x1)/2,(y0+y1)/2,None),)
        for mid,y,opening in openings:
            outer=rim(radius,0,opening)
            lip=rim(radius-.008,.12,opening)
            seat=rim(radius-.014,1,opening)
            loft(self.m,[outer,lip],0x353539)
            loft(self.m,[lip,seat],0x141519)
            center=End.p(self,s*mid,y,self.lamp_seat(mid))
            self.band([center]*(len(seat)-1),seat[:-1],0x222328,'paint')
        if not self.r179:
            # Folded vertical web between the two reflectors. Terminate
            # the ends on the straight portions of the canted aperture.
            web=[]
            depth = .022 if self.r143 else .028
            for off,z in ((-.036,-.001),(-.026,.006),(-.017,depth),(.017,depth),(.026,.006),(.036,-.001)):
                x=mid+off
                y=y0+(x-x0)*dy/dx
                web.append([End.p(self,s*x,y+k*(radius-.014)/cos(angle),self.lamp_seat(x)+z)
                            for k in SIDES])
            loft(self.m,web,0x303136)
            # Small rounded foot visible inside the lower recess, behind
            # the top anticlimber tread on the R143 and R160 series.
            dome=[]
            for y,r in ((.002,.074),(.023,.066),(.037,.045),(.043,.013)):
                dome.append([self.p(s*(.94+r*cos(i*pi/10)),y,self.d-.037+r*sin(i*pi/10))
                             for i in range(11)])
            loft(self.m,dome,0xc6c4be)
            for a,b in zip(dome[-1],dome[-1][1:]):
                self.m.tri(a,b,self.p(s*.94,.044,self.d-.037),0xc6c4be,'paint')
        # A curved inner skin keeps the rear of the wells and the two
        # inclined falsework panels out of the cab.
        loft(self.m,[[self.p(s*(self.jamb+(self.w-self.jamb)*i/9),y,.016)
                      for i in range(10)] for y in (0,.43,self.belt)],self.lining)
        for marker in (False,True):
            self.lamp(s,marker)

    def lamp(self,s,marker):
        # Concentric rigid retainers seated in a boot matching the wing.
        # A recessed reflector and curved lens catch separate highlights.
        x,y = self.shape.marker if marker else self.shape.beam
        x *= s
        r = .077 if marker else .086
        d = self.lamp_seat(x)
        count=28
        def ring(radius,z):
            points=[]
            for i in range(count):
                a=i*2*pi/count
                u,v=x+radius*cos(a),y+radius*sin(a)
                points.append(End.p(self,u,v,self.lamp_seat(u)+z))
            return points
        prev = ring(r+.055,0)
        for delta,z,tint,material in (
                (.045,.014,0x222227,'rubber'),(.037,.025,DULL,'steel'),
                (.026,.030,BRIGHT,'chrome'),(.019,.027,0x8a8580,'steel'),
                (.013,.016,TRIM,'rubber'),(.006,.016,BRIGHT,'chrome'),
                (0,.013,0x635952,'steel')):
            cur=ring(r+delta,z)
            loft(self.m,[cur+cur[:1],prev+prev[:1]],tint,material)
            prev=cur
        screws=6 if self.r179 else 3
        for i in range(screws):
            a=pi/2+2*i*pi/screws
            u=x+(r+.032)*cos(a)
            # The screw heads sit flush in the bezel.
            hexagon=[]
            for j in range(6):
                px=u+.006*cos(j*pi/3)
                py=y+(r+.032)*sin(a)+.006*sin(j*pi/3)
                hexagon.append(End.p(self,px,py,self.lamp_seat(px)+.032))
            for j in range(2,6):
                self.m.tri(hexagon[0],hexagon[j],hexagon[j-1],BRIGHT if self.r179 else TRIM)
        # Keep the live emitter separate from the chrome and from the
        # saloon light material. Only the leading pair glows white.
        with self.m.node('lamp_marker' if marker else 'lamp_head'):
            material,tint = ('gel',0x582b2c if self.r143 else 0x473d3d) if marker else ('light',0xffefd1)
            lens=ring(r*.73,.021)
            self.band(prev,lens,0x251d20 if marker else 0xe8c193,material)
            self.band([End.p(self,x,y,d+.026)]*count,lens,tint,material,True)
        horizontal=(self.r179 and marker) or (self.r143 and not marker)
        for i in range(-5,6):
            u = r*i/6
            v = r*sqrt(1-(i/6)**2)*.86
            width = .004 if horizontal and i==0 else .0009
            def line(a,b):
                px,py = (x+b,y+u+a) if horizontal else (x+u+a,y+b)
                return End.p(self,px,py,self.lamp_seat(px)+.0265)
            self.m.quad(line(-width,-v),line(width,-v),line(width,v),line(-width,v),
                        0x372929 if horizontal and not i else 0x786569 if marker else 0xe6d9b5,'gel')

    def storm(self):
        # 30 by 75 inch opening. Wrap one radiused reveal around both
        # jambs and the lintel, back to the deeply set stainless door.
        a,h,j,d = .381,1.905,self.jamb,self.d
        # Independent rigid plane. The door sits behind the gasket and
        # the full thickness of the cast surround, even at the corners.
        door = copy(self.f)
        door.end += self.advance-.062
        leaf = CabEnd(self.m,door,self.s)
        leaf.d = .030
        leaf.windscreen(-a,a,0,h,0,1.372,.511,.797,.096,0xb2b4b3,'steel',True)
        lintel = .059 if self.r179 else .068 if self.r143 else .108
        def corner(r,i):
            # Same clear opening and lintel. The R179 has substantially
            # less silver between the door and the black face at the sides.
            rx = r-(.509-j)*max(0,(r-.099)/.109)
            ry = r-(.128-lintel)*max(0,(r-.099)/.109)
            return a-.080+rx*cos(i*pi/16),h-.080+ry*sin(i*pi/16)
        def portal(r,z):
            left=[self.p(-corner(r,0)[0],0,z)]
            left.extend(self.p(-u,v,z) for u,v in (corner(r,i) for i in range(9)))
            return left+[(-x,y,z) for x,y,z in left[::-1]]
        prev=portal(.080,-.032)
        for r,z,col,mat in ((.076,-.028,TRIM,'rubber'),(.076,-.018,INK,'rubber'),
                            (.080,-.008,EDGE,'steel'),(.080,.118,0x989b9c,'steel'),
                            (.089,.128,ALLOY,'steel'),(.099,.134,BRIGHT,'steel'),
                            (.195,.134,self.base,'paint'),(.208,d,self.base,'paint')):
            cur=portal(r,z)
            self.band(prev,cur,col,mat,close=False)
            prev=cur
        # Join the two outer curved corners to the black brow.
        self.panel(-j,j,h+lintel,h+.128,d,self.black,'paint')
        for s in SIDES:
            fan=[self.p(s*j,h+lintel,d)]*9
            self.band(fan,[self.p(s*u,v,d) for u,v in (corner(.208,i) for i in range(9))],
                      self.black,'paint',close=False)
            self.box(s*(j+a)/2,h*.5,-.012,j-a,h,.054,self.lining)
            self.box(s*.385,h*.5,-.016,.013,h,.050,TRIM,'rubber')
            for y in (.226,.793,1.497,1.795):
                self.bolt(s*(j-.041),y,d+.009,.009,DULL)
        self.panel(-j,j,h,self.h,.012,self.lining,'paint',True)
        self.box(0,h+.022,-.015,.762,.044,.052,self.lining)
        self.box(0,.025,.027,.755,.05,.177,EDGE)
        self.box(0,.052,.029,.748,.011,.177,ALLOY)
        leaf.box(0,.084,.033,.748,.011,.007,DULL)
        # Pressing and two-stage rolled retainer around the storm light.
        prev=leaf.rim(0,1.372,.634,.920,.151,.030)
        for size,depth,tint in ((.622,.038,ALLOY),(.612,.039,BRIGHT),(.599,.033,EDGE)):
            cur=leaf.rim(0,1.372,size,size+.286,(size-.322)/2,depth)
            leaf.band(prev,cur,tint)
            prev=cur
        if not self.r143:
            leaf.plate(0,.854,.127,.125,.024,.038,.007,DULL,EDGE)
            if self.r179:
                # Small circular prohibition decal beneath the storm light.
                leaf.panel(-.054,.054,.796,.908,.039,0xefece5,'paint')
                leaf.panel(-.054,.054,.796,.815,.040,INK,'paint')
                outer=leaf.rim(0,.863,.085,.085,.042,.040,4)
                inner=leaf.rim(0,.863,.078,.078,.039,.040,4)
                leaf.band(outer,inner,0x86352b,'paint')
                self.m.quad(*(leaf.p(u,.863+v,.0405) for u,v in
                              ((-.029,-.026),(-.026,-.029),(.029,.026),(.026,.029))),
                            0x86352b,'paint')
            else:
                leaf.box(0,.854,.044,.098,.093,.014,ALLOY)
                leaf.box(0,.826,.053,.082,.016,.009,TRIM)
        leaf.box(.295,.865,.006,.054,.157,.018,EDGE)
        leaf.box(.253,.898,-.006,.126,.023,.014,ALLOY)
        # The storm light has a short stay at the top and an offset
        # stainless lock below. The dark line is the return of the latch.
        leaf.box(.323,1.624,.047,.083,.021,.031,DULL)
        leaf.box(.291,1.624,.062,.015,.032,.012,BRIGHT)
        leaf.box(-.281,.365,.035,.063,.070,.012,DULL)
        leaf.box(-.253,.371,.047,.103,.017,.016,BRIGHT)
        leaf.box(-.292,.348,.043,.015,.005,.003,TRIM)
        for y in (.234,1.007,1.692):
            leaf.box(.343,y,.043,.074,.036,.025,ALLOY)
            leaf.m.rod(leaf.p(.374,y-.038,.042),leaf.p(.374,y+.038,.042),.012,DULL)
        grip = .520 if self.r179 else .454
        for s in SIDES:
            self.grip(s*grip,1.457,1.860)
        self.grip(grip,.369 if self.r179 else .316,.698 if self.r179 else .581)
        self.chains()

    def grip(self,x,lo,hi):
        # Stainless D-shaped grab irons, with mounting feet on the jambs.
        for y in (lo,hi):
            self.box(x,y,.138,.042,.058,.014,DULL)
        self.tube([(x,lo,.140),(x,lo,.183),(x,lo+.016,.199),
                   (x,hi-.016,.199),(x,hi,.183),(x,hi,.140)],.010,BRIGHT,n=6)

    def chains(self):
        # Three separate sheathed spans with a short exposed ferrule and
        # a central vertical keeper. Keep the hooks clear of the portal.
        if self.r179:
            levels,half,sag = (.755,1.077,1.399),.508,.292
        elif self.r143:
            levels,half,sag = (.657,.981,1.305),.453,.422
        else:
            levels,half,sag = (.707,1.039,1.371),.452,.467
        for y in levels:
            for s in SIDES:
                x=s*half
                self.box(x,y,.140,.056,.070,.020,DULL)
                self.box(x,y,.162,.033,.035,.042,EDGE)
                # Pair of rivets and the transverse pivot on each latch.
                for v in (-.024,.024):
                    self.panel(x-.005,x+.005,y+v-.004,y+v+.004,.152,BRIGHT)
                self.m.rod(self.p(x-.022,y,.175),self.p(x+.022,y,.175),
                           .008,ALLOY,'steel',6)
                self.m.rod(self.p(x,y,.174),self.p(s*half*.84,y-sag*.118,.190),
                           .0155,ALLOY,'steel',6,False)
            # Shorter central keeper and a flatter catenary on the R179.
            span=[(half*.852,.11),(half*.642,.386),(half*.327,.748),(half*.069,.976),(0,1.)]
            points=[(-u,y-sag*t,.190) for u,t in span]+[(u,y-sag*t,.190) for u,t in reversed(span[:-1])]
            self.m.tube([self.p(*p) for p in points],.011,0x252427,'rubber',6,False)
            self.box(0,y-sag,.192,.033,.047,.024,DULL)
            self.bolt(0,y-sag,.205,.008,BRIGHT)
        if self.r179:
            self.box(0,(levels[0]+levels[-1])/2-sag,.190,.030,.644,.015,ALLOY)
        else:
            self.tube([(0,levels[0]-sag,.190),(0,levels[-1]-sag,.190)],.008,DULL,'steel',6)

    def glazing(self):
        # The outer edge leans with the post. The inboard jamb is plumb.
        # Sample the long portions as well as the radii so the rebate
        # follows the bow without intersecting the much flatter glass.
        j,w,d=self.jamb,self.outer,self.d
        x,y,width,height,r=self.shape.pane
        def pane(u,v):
            return u,v-(.042 if self.r179 else .013)*(u-x)*(v-y)
        def contour(offset):
            ring=rounded(x,y,width+2*offset,height+2*offset,r+offset,5)
            return [pane(u,v) for u,v in samples(ring)]
        def samples(ring):
            for i,a in enumerate(ring):
                yield a
                if i%6==5:
                    b=ring[(i+1)%len(ring)]
                    for n in range(1,6):
                        yield a[0]+(b[0]-a[0])*n/6,a[1]+(b[1]-a[1])*n/6
        for back in (False,True):
            z=.016 if back else d
            outer=[p for p in ((w,self.h),(j,self.h),(j,self.belt),(w,self.belt)) for _ in range(6)]
            outer=list(samples(outer))
            prev=[self.p(u,v,z) for u,v in outer]
            profile=((.037,z,self.lining,'paint'),(.023,.012,DULL,'steel'),
                     (.012,.022,TRIM,'rubber')) if back else (
                     (.058,z,self.black,'paint'),(.050,d+.006,0x303135,'rubber'),
                     (.040,d+.012,0x17171a,'rubber'),(.024,d+.010,0x383838,'rubber'),
                     (.014,d+.003,INK,'rubber'),(.007,d-.011,TRIM,'rubber'))
            for off,depth,tint,mat in (*profile,(0,d-.018,0x242527,'rubber')):
                ring=contour(off)
                cur=[self.p(u,v,depth) for u,v in ring]
                if not back and mat=='paint':
                    self.face_strip(outer,ring,d,tint)
                else:
                    self.band(prev,cur,tint,mat,back)
                prev=cur
        # Concentric arcs preserve the modest curvature of the pane
        # without a single, faceted fan reflected across its whole width.
        inside=[(x,y)]*len(prev)
        for step in range(1,4):
            t=step/3
            ring=rounded(x,y,width*t,height*t,r*t,5)
            row=[pane(u,v) for u,v in samples(ring)]
            self.face_strip(row,inside,d-.018,0xffffff,'glass')
            inside=row
        if self.r179:
            # Silver screw heads are conspicuous on the wide Bombardier
            # window rubber. They run round the corners as well.
            for i,(u,v) in enumerate(contour(.042)):
                if i%2:
                    continue
                row=self.rim(u,v,.010,.010,.005,d+.013,1)
                self.m.quad(*row[::2],BRIGHT)
        # Twin arm pivot and a sprung blade resting on the glass.
        pivot,blade,hub=((.948,1.112,2.004) if self.r143 else (.962,.782,2.043)
                         if self.r179 else (.983,.821,2.009))
        self.plate(pivot,hub,.124,.050,.023,.147,.012,EDGE,TRIM)
        for dx in (-.022,.022):
            self.tube([(pivot+dx,hub,.143),(pivot+dx,hub,.172),
                       (pivot+dx,hub-.053,.174),(blade+dx,y,.155)],.008,0x252529,'paint',6)
            self.bolt(pivot+dx,hub,.174,.011,DULL)
        self.box(blade,y,.155,.064,.033,.027,EDGE)
        self.bolt(blade,y,.170,.010,ALLOY)
        self.box(blade,y,.119,.014,.865,.019,INK,'rubber')
        for s in SIDES:
            self.tube([(blade,y,.154),(blade,y+s*.221,.145),
                       (blade,y+s*.338,.126)],.008,TRIM,'paint',6)
            self.box(blade,y+s*.338,.128,.022,.039,.016,EDGE)
        # Recessed grab bar above the lamp panel.
        for a in (.606,1.234):
            self.box(a,.757,d+.010,.048,.032,.021,EDGE)
            self.bolt(a,.757,d+.023,.008,BRIGHT)
        self.tube([(.606,.757,d+.018),(.606,.757,d+.034),(.767,.757,d+.034),
                   (.921,.757,d+.034),(1.08,.757,d+.034),(1.234,.757,d+.034),
                   (1.234,.757,d+.018)],.010,BRIGHT)
        # The outboard grip is fixed to the bright pillar at the sash.
        for side in SIDES if self.r179 else (1,):
            u=side*1.379
            self.tube([(u,1.11,d),(u,1.11,d+.068),(u,1.125,d+.085),
                       (u,1.452,d+.085),(u,1.467,d+.068),(u,1.467,d)],.010,BRIGHT,n=6)
            for v in (1.11,1.467):
                self.box(u,v,d+.003,.029,.045,.011,DULL)
        self.tube([(.726,.757,d+.034),(.791,.667,d+.061),
                   (1.035,.667,d+.061),(1.103,.757,d+.034)],.010,ALLOY)

    def flag(self,x,y):
        # Printed transfer, so only the exposed surfaces need triangles.
        w,h=.573,.301
        def stripe(cx,cy,width,height,z,color):
            for i in range(5):
                a=cx+width*(i/5-.5)
                self.panel(a,a+width/5,cy-height/2,cy+height/2,z,color,'paint')
        for i in range(13):
            stripe(x,y+(6-i)*h/13,w,h/13,self.d+.002,0xb62336 if i%2==0 else 0xeceae2)
        stripe(x+.30*w,y+3*h/13,.4*w,7*h/13,self.d+.003,0x1e356b)
        for row in range(9):
            for col in range(6-row%2):
                a=x+.30*w+(col-2.5+.5*(row%2))*w/15
                b=y+3*h/13+(row-4)*.016
                self.patch([(a-.006,b),(a,b+.006),(a+.006,b),(a,b-.006)],self.d+.004,0xfaf7ee)

    def cover(self):
        j,w,d=self.jamb,self.outer,self.d
        loft(self.m,[[self.p(-j-(w-j)*i/12,y,d) for i in range(13)]
                     for y in self.levels[self.levels.index(self.belt):]],self.black)
        loft(self.m,[[self.p(-j-(w-j)*i/12,y,.016) for i in range(13)]
                     for y in (self.belt,self.h)],self.lining)
        if self.r143:
            self.flag(-.914,1.153)
            self.roundel(-.918,1.610,.237)
        elif self.r179:
            self.flag(-.891,1.835)
            self.roundel(-.900,1.353,.232)
        else:
            self.flag(-.918,1.824)
            self.roundel(-.919,1.398,.225)
        # Fine seam on the equipment cover and two stainless grab irons.
        outline=rounded(-.932,1.396,.802,1.266,.046,5)
        prev=[]
        for offset in (0,.004):
            line=[]
            for a,b in zip(outline,outline[1:]+outline[:1]):
                count=7 if abs(a[0]-b[0])>.4 or abs(a[1]-b[1])>.4 else 1
                for i in range(count):
                    x=a[0]+(b[0]-a[0])*i/count
                    y=a[1]+(b[1]-a[1])*i/count
                    line.append(self.p(x+(x+.932)*offset*2,y+(y-1.396)*offset*2,d+.003))
            if prev:
                self.band(prev,line,0x313135,'rubber')
            prev=line
        if self.r179:
            return
        for lo,hi in ((.87,1.15),(1.355,1.772)):
            u=-1.302
            self.tube([(u,lo,d+.005),(u,lo+.027,d+.048),
                       (u,hi-.027,d+.048),(u,hi,d+.005)],.011,ALLOY)
            for y in (lo,hi):
                self.box(u,y,d+.004,.040,.063,.009,EDGE)
                self.bolt(u,y,d+.011,.008,BRIGHT)

    def build(self):
        self.bonnet()
        self.storm()
        for s in SIDES:
            self.skirts(s)
        self.glazing()
        self.cover()
        anticlimber(self)
        self.underframe()
