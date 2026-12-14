"""Cab bonnets, storm doors, end bulkheads and the R211T flexible passage."""

from math import cos, sin, pi
from mesh import rounded, roundel_bands
from seating import handrail
from walls import B_TECH, gutter

INK, TRIM, EDGE = 0x111820, 0x242932, 0x50565D
ALLOY, BRIGHT, DULL = 0xBBC0C2, 0xE3E5E2, 0x90999E
NAVY, BLUE, YELLOW = 0x081C3C, 0x10468A, 0xF8BA38
SIDES = (-1, 1)


class End:
    """Coordinates are x, height above floor, distance out from the shell seam."""

    def __init__(self, m, f, direction):
        self.m, self.f, self.s = m, f, direction
        self.front = f.cab and direction < 0
        self.open = not self.front and f.code == 'R211T'
        self.bulge = self.front and f.code == 'R68'
        self.d = .038 if self.open else .098 if self.front else .071
        self.w = f.x - self.d
        self.h = gutter(f)-f.F
        self.base = (ALLOY if not self.front else BLUE if f.new else
                     0xD1D2CC if self.bulge else 0xB6BBBB if f.old else 0xB3BBC2)
        self.mask = NAVY if f.new else self.base if f.old else INK
        self.lining = 0xE1DFD4 if f.old else 0xEAEEEF if f.new else 0xBEC5C6
        self.finish = 'paint' if self.front and (f.old or f.new) else 'steel'
        if f.new and not self.front and not self.open:
            self.finish,self.base='paint',0xB6BBBE
        if f.code in B_TECH and not self.front:
            self.finish = 'paint'  # silver moulding around the stainless end doors

    def p(self, x, y, d):
        return x, self.f.F + y, self.s * (self.f.end + d)

    def box(self, x, y, d, width, height, depth, color, mat='steel'):
        self.m.box(self.p(x,y,d), (width,height,depth), color, mat)

    def tube(self, pts, r, color, mat='chrome', n=8):
        self.m.tube([self.p(*pt) for pt in pts], r, color, mat, n)

    def band(self, outer, inner, color, mat='steel', reverse=False, close=True):
        """Bridge corresponding contours, including corner fans."""
        for i in range(0 if close else 1, len(outer)):
            pts = [outer[i-1], outer[i], inner[i], inner[i-1]]
            if pts[0] == pts[1]:
                pts.pop(0)
            if (self.s == -1) != reverse:
                pts.reverse()
            draw = self.m.tri if len(pts) == 3 else self.m.quad
            draw(*pts, color, mat)

    def panel(self, x0, x1, y0, y1, d, color, mat='steel', reverse=False):
        pts = [self.p(x,y,d) for x,y in [(x0,y0), (x1,y0), (x1,y1), (x0,y1)]]
        if (self.s == -1) != reverse:
            pts.reverse()
        self.m.quad(*pts, color, mat)

    def windscreen(self, x0, x1, y0, y1, x, y, w, h, r, color, mat, door=False):
        # A real hole through both skins. Rubber lips are proud of the metal,
        # with a recessed pane and shaded reveals visible from inside.
        d = self.d
        glass = min(.054, (.025+d)/2)
        wide_leaf = door and not self.front and self.f.code in B_TECH
        n = 8 if wide_leaf else 5
        def ring(margin, depth):
            return [self.p(a,b,depth) for a,b in rounded(
                x, y, w+2*margin, h+2*margin, r+margin, n)]
        for back in (False, True):
            t, step = (.025,-1) if back else (d,1)
            corners = [self.p(a,b,t) for a,b in
                       [(x1,y1), (x0,y1), (x0,y0), (x1,y0)] for _ in range(n+1)]
            lip = ring(.038,t)
            inside = ring(.025,t+.006*step)
            edge = ring(0,t+.002*step)
            self.band(corners, lip, (ALLOY if door else self.lining) if back else color,
                      'steel' if back else mat, back)
            self.band(lip, inside, DULL if back else BRIGHT if wide_leaf else TRIM, 'steel', back)
            if back and wide_leaf:
                # Rolled metal retaining bead with a thin black gasket
                # at the edge of the glazed end door.
                flange = ring(.009,t-.006)
                self.band(inside,flange,BRIGHT,'steel',back)
                self.band(flange,edge,TRIM,'rubber',back)
            else:
                self.band(inside, edge, TRIM if back else INK, 'rubber', back)
            self.band(edge, ring(0,glass), EDGE, 'rubber', back)
        pts = ring(0,glass)
        self.band([self.p(x,y,glass)]*len(pts), pts, 0xFFFFFF, 'glass', True)

    def face_depth(self,x):
        return self.d

    def bonnet(self):
        if self.front and self.f.new:
            from r211 import bonnet
            return bonnet(self)
        if self.f.old:
            from legacy import bonnet
            return bonnet(self)
        # Continue the roof ellipse around the corners of the end casting.
        # The R68's brow projects an extra 42 mm over the driver's window.
        f, d = self.f, self.d
        a, h = f.x-.38, self.h
        def profile(t):
            inset = d*(1-cos(t))
            depth = d*sin(t)
            rx, ry = .38-inset, .37-inset
            # Blend the full-width roof sheet into a crowned end casting.
            # Preserve the exact edge points along the roof seam at t=0.
            points = []
            blend = 1-cos(t)
            if f.new:
                from r211_section import crown_drop
                # A shorter radius at each successive ring draws the same
                # arch down into the end wall. The seam itself is formed
                # together with the longitudinal deck in roof_point().
                def ridge(x):
                    u = abs(x)/(f.x-inset)
                    return self.p(x,h+.37-crown_drop(f,u*f.x)-.025*blend*(1-u*u),depth)
            for side in SIDES[::-1]:
                for i in (range(15) if side>0 else range(14,-1,-1)):
                    angle = i*pi/28
                    x = (a + rx*cos(angle))*(1-blend) + blend*self.w*cos(angle)
                    if f.new and t>0:
                        points.append(ridge(side*x))
                        continue
                    rise = ry*sin(angle)*(1-blend) + blend*.345*sin(angle)**1.31
                    points.append(self.p(side*x,h+rise,depth+(.031*sin(t)*sin(angle) if self.bulge else 0)))
            if f.new:
                # Carry the R211's curved centre deck right into the casting.
                # The two half-roofs converge at the centre of the end wall.
                knots = [i*.088 for i in range(11)]
                for i in range(3):
                    knots.extend(.88+i*.088+dx for dx in (.021,.073,.088))
                xs = list(reversed(knots[:-1]))+[-x for x in knots[1:-1]]
                points[15:15] = ([ridge(x*(1-blend)) for x in xs] if t>0 else
                                 [self.p(x,h+.37,0) for x in xs])
            return points
        top = self.base
        # Seal the end of each recessed standing seam in the roof skin.
        for side in SIDES:
            for i in range(4 if f.old else 3):
                root = side*(a-(i+1)*.088)
                self.m.quad(*(self.p(root+side*x,h+.37-y,0) for x,y in
                              [(.021,0),(.031,.009),(.063,.009),(.073,0)]), DULL)
        previous = profile(0)
        for j in range(1,6):
            t = j*pi/10
            current = profile(t)
            self.band(previous,current,top,self.finish,close=False)
            for side in SIDES:
                i = 0 if side==1 else -1
                heights = [(-.18,.74,self.base), (.74,h,top)]
                for y0,y1,c in heights:
                    a0,_,z0 = previous[i]
                    a1,_,z1 = current[i]
                    pts = [(x,f.F+y,z) for x,z,y in
                           [(a0,z0,y0),(a0,z0,y1),(a1,z1,y1),(a1,z1,y0)]]
                    if side*self.s < 0:
                        pts.reverse()
                    self.m.quad(*pts,c,self.finish)
                self.m.quad((a0,f.F-.18,z0), (a1,f.F-.18,z1),
                            (0,f.F-.18,z1), (0,f.F-.18,z0), EDGE)
            previous = current
        if f.new:
            # The centre knots have all converged at the crown.
            previous = previous[:15]+previous[-15:]
        if f.new and not self.open:
            from r211 import closed_crown
            closed_crown(self,previous)
        else:
            self.band([self.p(0,h,d)]*len(previous), previous, self.mask if self.front else top, self.finish,
                      reverse=True, close=False)
        if not self.open:
            if f.new:
                # The central soffit meets the end below the spring line.
                # Close only the strips alongside it, behind the light coves.
                for s in SIDES:
                    rim = [(.844,2.25),(.975,2.236),(1.209,2.224),(1.244,2.207),(f.inner,2.12)]
                    self.band([self.p(s*x,y,.025) for x,y in rim],
                              [self.p(s*x,2.12,.025) for x,y in rim],self.lining,'paint',s>0,False)
                    self.band([self.p(s*x,y,0) for x,y in rim],
                              [self.p(s*x,y,.025) for x,y in rim],self.lining,'paint',s<0,False)
            else:
                self.panel(-self.w,self.w,h,h+.15,.025,self.lining,reverse=True)
            # Close the lining returns between the side walls and the
            # bulkhead. The roof cavity remains outside the saloon.
            for side in SIDES:
                x = side*f.inner
                self.m.quad(self.p(x,0,0),self.p(x,2.12,0),
                            self.p(x,2.12,.025),self.p(x,0,.025),self.lining)
            if not f.new:
                self.box(0,2.243,.012,2*f.inner,.014,.024,self.lining)
            self.box(0,-.09,.012,2*self.w,.18,.024,DULL)

    def storm(self):
        f, d = self.f, self.d
        w = .368
        # Center window is shorter to leave space for the route box.
        self.windscreen(-w,w,-.18,self.h,0,1.26,.555,1.01,.085,
                        self.mask if self.front else ALLOY, 'paint' if self.front else 'steel', True)
        c = NAVY if self.front and f.new else ALLOY
        self.panel(-w,w,-.18,.707,d+.001,c,'paint' if f.new else 'steel')
        # Recessed service hatch and weatherstrip across the storm-door sill.
        self.box(0,.366,d+.003,.592,.565,.004,0x0A2847 if c==NAVY else DULL)
        self.box(0,.366,d+.006,.574,.548,.004,c,'paint' if f.new else 'steel')
        self.box(0,.077,d+.012,.637,.024,.021,DULL)
        for side in SIDES:
            for y in (.118,.613):
                self.m.rod(self.p(side*.262,y,d+.007),self.p(side*.262,y,d+.012),
                           .0085,EDGE,'steel',6)
        for side in SIDES:
            x = side*(w-.018)
            self.box(x,1.02,d+.004,.036,2.095,.014,INK,'rubber')
            self.box(x,1.02,d+.013,.014,2.075,.012,DULL)
            self.box(x,1.035,.022,.019,2.07,.012,EDGE)
            for y in (.205,1.02,1.76):
                if side < 0:
                    self.box(x,y,d+.023,.055,.09,.025,ALLOY)
                    self.box(x,y,.017,.044,.084,.018,DULL)
            # Recessed grab irons on the exterior.
            if self.front:
                x = side*(w+.075)
                self.tube([(x,.31,d),(x,.33,d+.065),(x,.62,d+.065),(x,.64,d)],
                          .013,BRIGHT)
        self.box(0,.02,d+.009,.70,.043,.018,TRIM)
        self.box(0,2.055,.018,.72,.023,.016,TRIM)
        self.box(0,.105,.019,.678,.185,.014,DULL)
        self.box(.302,.91,.014,.048,.174,.016,DULL)
        self.box(.247,.94,.007,.13,.026,.012,BRIGHT,'chrome')
        self.box(.31,.92,d+.009,.044,.12,.017,DULL)
        self.box(.31,.934,d+.025,.035,.028,.022,EDGE)
        if not self.front:
            self.box(0,2.015,d+.009,.715,.023,.018,TRIM)
            self.box(0,.002,d+.052,.73,.038,.104,ALLOY)
            for y in (.31,.70,1.055):
                self.tube([(-.39,y,d),(-.36,y,d+.071),(0,y-.032,d+.084),
                           (.36,y,d+.071),(.39,y,d)],.013,EDGE,'rubber',6)

    def bulkhead(self):
        # Only the 75-foot SMEE cars reach this end casting. The shorter
        # cars carry their passenger fittings on a separate R62End shell.
        from smee_ends import bulkhead
        from legacy import guard_pins
        d, w = self.d, self.w
        bulkhead(self)
        for side in SIDES:
            x = side*(w+.368)/2
            self.box(x,(self.h-.18)/2,(d+.025)/2,w-.368,self.h+.18,d-.025,ALLOY)
            self.box(x,1.057,.021,w-.398,2.114,.013,ALLOY)
            # Horizontal beads, cable cover and the end safety barriers.
            for i in range(11):
                self.box(x,.206+i*.137,d+.009,w-.46,.033,.018,DULL)
            self.box(side*(w-.094),.887,d+.021,.105,1.793,.047,EDGE)
            guard_pins(self,side)

    def sliding_end(self):
        """Closed NTT connection, with a fixed light on each side of the door.

        NYCT non-cab elevations and equipment tables distinguish the R143
        single slider from the bi-parting R142/A and R160 doors. The R179 and
        R211A interior photos also show paired leaves. Fixed, closed poses.
        """
        # Printed 6 ft 3 in high, 2 ft 6 in clear. The half-inch increase
        # on the R142A sheet specifically identifies the cab end. Carry
        # the nominal through on stock with only photographic references.
        a = .762/2
        top, d = 1.905, self.d
        single = self.f.code=='R143'
        closure = None
        if self.f.new:
            import r211 as closure
        elif self.f.code in B_TECH:
            import r160_end as closure
        for left,right in ([(-a,a)] if single else [(-a,0),(0,a)]):
            x = (left+right)/2
            if self.f.new:
                # Pair of narrow stainless sliders set back in the cast
                # pocket, with long oval lights and shallow kick plates.
                self.windscreen(left,right,0,top,x,1.337,.187,.884,
                                .092,ALLOY,'steel',True)
                for z in (.019,d+.005):
                    self.box(x,.046,z,right-left-.017,.082,.009,DULL)
                continue
            self.windscreen(left,right,-.18,top,x,1.34,right-left-.167,.846,
                            .105,ALLOY,'steel',True)
            self.box(x,.025,.021,right-left-.017,.046,.01,DULL)
            self.box(x,.077,d+.004,right-left-.017,.15,.01,DULL)
        if not single:
            self.box(0,top/2,(d+.025)/2,.014,top,d-.01,TRIM,'rubber')
        if self.f.new:
            # Placard on the right leaf viewed from inside the car.
            x = -self.s*a/2
            self.box(x,.813,.021,.117,.111,.008,INK,'paint')
            self.m.rod(self.p(x,.813,.016),self.p(x,.813,.014),.045,0xBC2928,'paint',16)
            self.box(x,.813,.013,.061,.015,.002,0xF9F6EF,'paint')
        self.box(0,(top+self.h)/2,(d+.025)/2,2*a,self.h-top,d-.025,ALLOY)
        self.box(0,top+.009,.021,2*a,.018,.015,TRIM,'rubber')
        if self.f.new:
            from r211_interior import end_number
            end_number(self.m,lambda u,v,d:self.p(-self.s*u,v,.025-d),self.s<0)
        else:
            from ntt_interior import closed_end
            closed_end(self)
        for s in SIDES:
            x = s*(a+self.w)/2
            left,right = sorted((s*a,s*self.w))
            if closure:
                closure.closed_wing(self,s,a,top)
            else:
                self.windscreen(left,right,-.18,self.h,x,1.34,.577,.838,
                                .082,ALLOY,'steel')
            self.box(s*(a+.013),top/2,.013,.026,top,.029,BRIGHT)
            if not closure:
                self.box(s*(a+.013),top/2,d+.008,.026,top,.017,DULL)
            toe = .158 if self.f.new else .049
            self.box(x,toe/2,.019,self.w-a-.027,toe,.014,DULL)
            if self.f.new:
                self.tube([(s*(a+.065),.654,.023),(s*(a+.065),.681,-.035),
                           (s*(a+.065),1.491,-.035),(s*(a+.065),1.518,.023)],.013,*handrail(self.f,BRIGHT))
            if closure:
                continue
            # Exterior guard loops sit beyond the glass, clear of both the
            # adjoining car and the moving side doors.
            u = s*(self.w-.067)
            self.box(u,.887,d+.013,.065,1.793,.026,DULL)
            for y in (.31,.71,1.11):
                self.tube([(u,y,d+.023),(u,y+.042,d+.11),(u,y+.206,d+.11),
                           (u,y+.25,d+.023)],.019,TRIM,'rubber')
        if closure:
            closure.connection(self,a,top)
        else:
            for y in (.66,.986,1.312):
                self.tube([(-a-.035,y,d),(-a,y,d+.077),(0,y-.243,d+.094),
                           (a,y,d+.077),(a+.035,y,d)],.013,TRIM,'rubber')

    def build(self):
        self.bonnet()
        if self.open:
            from r211_passage import passage
            passage(self)
            return
        if self.front:
            raise ValueError("Use CabEnd for the front")
        if self.f.old:
            self.storm()
            self.bulkhead()
        else:
            self.sliding_end()
            if self.f.new or self.f.code in B_TECH:
                return
        if self.f.code in ('R46','R68','R68A'):
            from smees import anticlimber
            return anticlimber(self)
        # Anticlimber and ribbed platform above the coupler.
        for side in SIDES:
            x = side*(self.w+.37)/2
            self.box(x,-.082,self.d+.022,self.w-.4,.175,.045,EDGE)
            for i in range(4):
                depth = self.d+.060
                self.box(x,-.152+i*.044,depth,self.w-.403,.017,.11,
                         DULL if i < 3 else ALLOY)
        self.box(0,-.095,self.d+.039,.73,.153,.075,DULL)


class CabEnd(End):
    """Older cast bonnets and the two families of new-technology cab ends.

    The upper part of the storm door is recessed. Its window is set lower
    than the two driving windows, with a separate route box overhead.
    """

    def __init__(self, m, f, direction):
        super().__init__(m, f, direction)
        self.d = .089 if f.old else .084
        self.w = f.x-self.d
        self.jamb = .408 if f.old else .434 if f.new else .486
        self.base = (0x999B97 if self.bulge else 0xA7ABAA if f.old else 0xD0D1D1)
        self.mask = self.base if f.old else 0x19418A if f.new else 0x15171B
        self.finish = 'paint' if not f.old or self.bulge else 'steel'
        self.black = 0x15171B

    def rim(self, x, y, width, height, radius, depth, n=5):
        return [self.p(a,b,depth) for a,b in rounded(x,y,width,height,radius,n)]

    def plate(self, x, y, width, height, radius, depth, bevel, color, edge, mat='steel'):
        outside = self.rim(x,y,width,height,radius,depth-bevel)
        inside = self.rim(x,y,width-2*bevel,height-2*bevel,radius-bevel,depth)
        self.band(outside,inside,edge,mat)
        self.band([self.p(x,y,depth)]*len(inside),inside,color,mat,True)

    def bolt(self, x, y, depth, radius=.009, color=DULL):
        self.m.rod(self.p(x,y,depth-.004),self.p(x,y,depth+.003),radius,color,'steel',6)

    def arch(self, x, y, width, height, radius, d, col, thickness, mat='steel'):
        pts = [(a,b,d) for a,b in rounded(x,y,width,height,radius,4)]
        self.tube(pts+[pts[0]],thickness,col,mat,6)

    def glazing(self, left, right, low, top, x, bottom, width, height, radius, color, door=False):
        # Depth changes in the cast lip, steel retaining frame and black seal
        # catch light separately, especially around the cream R68 bonnet.
        y = bottom+height/2
        d = self.d
        self.windscreen(left,right,low,top,x,y,width,height,radius,color,self.finish,door)
        trim = 0x8A908F if self.f.old else 0x33363A
        self.arch(x,y,width+.071,height+.071,radius+.035,d+.008,trim,.008)
        self.arch(x,y,width+.043,height+.043,radius+.022,d+.009,0x191A1A,.009,'rubber')
        if not door and self.f.old:
            self.arch(x,y,width+.107,height+.107,radius+.054,d+.005,0xD2D3CF,.012)

    def headlamp(self, x, y, r, depth, marker):
        # A rubber boot seals the light can against the sloping fascia.
        # Stepped chrome rings and three clamps retain the prismatic lens.
        def circle(radius,z):
            return [self.p(x+radius*cos(i*pi/12),y+radius*sin(i*pi/12),z)
                    for i in range(24)]
        prev = circle(r+.032,self.d)
        for a,z,c,mat in [(.025,.009,INK,'rubber'),(.019,.025,DULL,'steel'),
                          (.002,.029,BRIGHT,'chrome'),(-.004,.021,EDGE,'steel'),
                          (-.011,.017,0x48181D if marker else 0xC8C4A9,'paint')]:
            ring = circle(r+a,depth+z)
            self.band(prev,ring,c,mat)
            prev = ring
        for i in range(3):
            a = i*2*pi/3 + pi/2
            self.bolt(x+(r+.011)*cos(a),y+(r+.011)*sin(a),depth+.028,.006,TRIM)
        # A separate outer lens keeps the glowing core from washing out the
        # whole reflector. The dark red tail lenses remain unlit.
        inner = circle(r*.63,depth+.026)
        self.band(prev,inner,0x710E17 if marker else 0xE6DDBE,'gel')
        self.band([self.p(x,y,depth+.035)]*24,inner,0xA81C23 if marker else 0xFFF7E1,
                  'gel' if marker else 'light',True)
        for i in range(-3,4):
            rise = r*(.58-.034*i*i)
            self.panel(x+r*.15*i-.002,x+r*.15*i+.002,y-rise,y+rise,depth+.035,
                       0x841320 if marker else 0xE7DEC9,'gel')

    def patch(self, points, z, color, mat='paint'):
        pts = [self.p(x,y,z) for x,y in points]
        for k in range(2,len(pts)):
            self.m.tri(pts[0],pts[k-1],pts[k],color,mat)

    def flag(self,x,y):
        """Plain flag transfer on the blind side of the B division mask."""
        d = self.d
        w,h = .571,.298
        for i in range(13):
            self.box(x,y+(6-i)*h/13,d+.011,w,h/13,.001,0xBB2838 if i%2==0 else 0xEBE8DF,'paint')
        self.box(x+.30*w,y+3*h/13,d+.012,.4*w,7*h/13,.001,0x1C3767,'paint')
        for row in range(9):
            for col in range(6-row%2):
                u,v=x+.30*w+(col-2.5+.5*(row%2))*w/15,y+3*h/13+(row-4)*.016
                self.patch([(u-.006,v),(u,v+.006),(u+.006,v),(u,v-.006)],d+.013,0xFCF7E9)

    def roundel(self,x,y,r):
        # The cab points down -Z, so the lettering reads towards -X.
        self.m.card('mta_roundel',[self.p(x-u*r,y+v*r,self.d+.011)
                                   for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))],
                    color=0x0055AA)

    def storm_hardware(self, a, b):
        # The broad lower skin overlaps the sill. Keep the latch below the
        # window on cars with a taller pane, opposite the three strap hinges.
        if self.f.new:
            # The A/T/S photos all show the reversed white MTA transfer on
            # the centre door. Use the same outline as the blue side decal
            # but bake its two inks so the side sign material cannot tint it.
            for band,ink in roundel_bands(compact=True):
                pts = [self.p((.5-u)*.201,.282+(.5-v)*.201,.039) for u,v in band]
                for i in range(2,len(pts)):
                    self.m.tri(pts[0],pts[i-1],pts[i],NAVY if ink==0xffffff else 0xf0ede4,'paint')
            from r211 import door_fittings
            door_fittings(self,a)
            return
        self.box(0,.043,.052,2*a-.04,.044,.031,EDGE)
        self.box(0,.07,.057,2*a-.04,.011,.028,ALLOY)
        if not self.f.old:
            self.plate(0,.15,2*a-.086,.15,.023,.047,.009,ALLOY,EDGE)
            for s in SIDES:
                for y in (.099,.199):
                    self.bolt(s*(a-.067),y,.048,.007)
            self.box(0,b-.057,.048,2*a-.092,.015,.019,EDGE)
            self.box(0,b-.047,.05,2*a-.092,.009,.024,ALLOY)
        x,y = a-.066,min(.862,b-.148)
        self.plate(x,y,.079,.175,.019,.047,.009,EDGE,TRIM)
        self.box(x,y,.05,.068,.157,.008,DULL)
        for dy,col in ((-.045,INK),(.032,ALLOY)):
            self.m.rod(self.p(x,y+dy,.052),self.p(x,y+dy,.072),.02,col,'chrome',10)
        self.tube([(x,y+.032,.057),(x,y+.032,.094),(x-.02,y+.032,.104),
                   (x-.117,y+.032,.104),(x-.126,y+.032,.095)],.012,BRIGHT)
        self.box(x,y-.045,.073,.006,.019,.003,ALLOY)
        self.box(x,y,.017,.048,.149,.016,DULL)
        self.box(x-.048,y+.032,.007,.124,.023,.012,BRIGHT,'chrome')

    def storm(self):
        f,j,d = self.f,self.jamb,self.d
        top = 2.02 if f.old else 1.938 if f.new else 1.958
        paint = 'paint' if f.new else 'steel'
        shade = self.mask if f.new else 0x989995 if f.old else 0xAAADAF
        # A deep door pocket, separate from the fascia. The step inside the
        # return is important to the silhouette of the storm door.
        a = j-.068
        self.d = .036
        b,t = ((1.022,1.753) if f.old else (.715,1.807) if f.new else
               (1.045,1.794))
        self.windscreen(-a,a,-.18,top-.063,0,(b+t)/2,.503 if f.old else .491 if f.new else .562,
                        t-b,.092 if f.new else .069,shade,paint,True)
        self.d = d
        self.box(0,-.067,.051,2*a,.137,.026,EDGE)
        self.panel(-j,j,top,self.h,.025,self.lining,'paint',True)
        if f.new:
            from r211 import doorway
            doorway(self,a,top)
        else:
            self.box(0,top-.031,.062,2*a,.062,.063,TRIM,'rubber')
            self.box(0,top-.066,.049,2*a,.011,.038,DULL)
            self.panel(-j,j,top,self.h,d,self.mask,paint)
            self.box(0,top+.026,d+.005,2*j,.052,.018,self.base,paint)
        for s in SIDES:
            if not f.new:
                self.box(s*(a+.032),top*.5,.059,.067,top,.064,self.base,paint)
                self.box(s*(a+.005),top*.5,.068,.012,top,.058,0x55595C)
                self.box(s*(j-.009),top*.5,.097,.014,top,.007,EDGE)
            self.box(s*(a-.007),top*.5,.039,.015,top,.005,TRIM,'rubber')
            if f.new:
                continue
            for y in (.142,1.105,1.773):
                if s==-1:
                    self.box(s*(a-.023),y,.049,.076,.091,.019,DULL)
                    self.box(s*(a-.035),y,.061,.062,.034,.01,EDGE)
                    self.tube([(s*(a-.002),y-.041,.075),(s*(a-.002),y+.041,.075)],.012,BRIGHT)
                self.bolt(s*(j-.038),y,d+.012,.008)
            # Three safety chains on a continuous vertical keeper.
            for y in (.704,1.038,1.372):
                self.box(s*(j+.009),y,d+.012,.043,.066,.033,DULL)
                self.tube([(s*(j+.009),y,d+.018),(s*(j+.009),y,d+.061),
                           (s*(j-.018),y,d+.085),(s*(j-.071),y-.044,d+.097),
                           (s*(j*.46),y-.219,d+.106),(s*.069,y-.325,d+.111),
                           (s*.023,y-.348,d+.111),(0,y-.348,d+.111)],
                          .013,0x26282B,'rubber')
                self.tube([(s*(j-.018),y,d+.085),(s*(j-.071),y-.044,d+.097)],.02,DULL)
                self.bolt(s*(j+.009),y,d+.081,.013,ALLOY)
        if not f.new:
            self.tube([(0,.352,d+.11),(0,1.024,d+.11)],.012,0x404143,'steel')
            for y in (.356,.69,1.024):
                self.box(0,y,d+.109,.062,.048,.037,EDGE)
                self.bolt(0,y,d+.128,.011,ALLOY)
        self.storm_hardware(a,b)
        self.box(0,.102,.019,2*a-.026,.163,.011,DULL)
        self.box(0,top-.019,.018,2*a,.021,.014,EDGE)
        # Preserve the game slots without putting nonexistent signs on the face.
        self.m.sign('sign_front_service',self.p(-.815,.362,.045),.20,.15,(0,0,-1))
        if f.new:
            # The top LED sits in a dark inset with a projecting hood.
            rim=self.rim(0,2.137,.816,.235,.017,d+.001)
            for w,h,r,z,c in ((.805,.224,.014,.017,NAVY),(.793,.212,.011,.018,INK),
                              (.766,.190,.007,.004,TRIM)):
                inset=self.rim(0,2.137,w,h,r,d+z)
                self.band(rim,inset,c,'paint')
                rim=inset
            self.m.sign('sign_front_destination',self.p(0,2.137,d+.005),.766,.1915,(0,0,-1))
        else:
            self.m.sign('sign_front_destination',self.p(.782,.41,.046),.418,.1045,(0,0,-1))
            if not f.old:
                size = .377
                self.plate(0,2.219,.527,.412,.079,d+.009,.013,0x252524,EDGE)
                self.plate(0,2.219,.482,.388,.054,d+.016,.007,0x131416,TRIM,'paint')
                self.m.sign('sign_front_route',self.p(0,2.219,d+.019),size,size,(0,0,-1))

    def wiper(self,x,b,t):
        # A parked pantograph wiper. The rubber edge runs against the
        # recessed glass, with the linkage carried forward of the gasket.
        pivot,hub = x+(.12 if self.f.new else .042),t+.036
        out = x+(.213 if self.f.code in ('R68A','R143') else -.163 if self.f.new else -.151)
        mid = (b+t)/2
        self.plate(pivot,hub,.122,.052,.023,self.d+.025,.012,EDGE,TRIM)
        for dx in (-.018,.018):
            self.tube([(pivot+dx,hub,self.d+.019),(pivot+dx,hub,.148),
                       (pivot+dx,t-.04,.157),(out+dx,mid,.129)],.008,TRIM,'paint',7)
            self.bolt(pivot+dx,hub,.155,.012)
        self.box(out,mid,.114,.064,.034,.038,EDGE)
        self.bolt(out,mid,.134,.011,ALLOY)
        self.box(out,mid,.064,.014,t-b-.136,.019,INK,'rubber')
        for sign in SIDES:
            y = mid+sign*(t-b-.172)*.31
            self.tube([(out,mid,.106),(out,y,.076)],.009,TRIM,'paint',6)
            self.box(out,y,.076,.022,.042,.014,EDGE)

    def brow(self):
        # Overhanging cast R68 brow with a rolled drip lip. Tie the ends
        # back into the curved shoulders, leaving the storm door clear.
        previous = None
        for i in range(-12,13):
            u = i/12
            x = self.w*u
            y = 2.056-.035*u*u
            z = self.d+.042*(1-u*u)
            section = [self.p(x,y+dy,d) for dy,d in
                       ((.056,self.d),(.02,z),(.003,z+.004),(-.007,self.d))]
            if previous:
                for k,color in enumerate((0xBFC0BD,ALLOY,EDGE)):
                    self.m.quad(previous[k],section[k],section[k+1],previous[k+1],color)
            previous = section

    def ntt(self,s):
        j,w,d = self.jamb,self.w,self.d
        outer = w-.046
        left,right = sorted((s*j,s*outer))
        x = (j+outer)*.5
        b,t = (.84,1.907)
        base = .695
        if s==1:
            self.glazing(left,right,base,self.h,s*x,b,outer-j-.128,t-b,.068,self.black)
            self.wiper(x,b,t)
        else:
            # Blind equipment panel on the opposite side of the R143/160 cab.
            self.panel(left,right,base,self.h,d,self.black,'paint')
            self.panel(left,right,base,self.h,.025,self.lining,'paint',True)
            self.flag(-.912,1.27 if self.f.code=='R143' else 1.82)
            self.roundel(-.912,1.685 if self.f.code=='R143' else 1.40,
                         .244 if self.f.code=='R143' else .228)
        a,c = sorted((s*outer,s*w))
        self.panel(a,c,base,self.h,d,self.base,'paint')
        self.panel(a,c,base,self.h,.025,self.lining,reverse=True)
        a,c=sorted((s*j,s*w))
        self.panel(a,c,-.18,base,d,self.base,'paint')
        self.panel(a,c,-.18,base,.025,self.lining,reverse=True)
        # Black mask sweeps below a diagonally offset pair of light cans.
        self.patch([(s*j,base+.002),(s*outer,base+.002),(s*outer,.446),
                    (s*(outer-.027),.374),(s*(outer-.091),.328),
                    (s*(j+.236),.106),(s*(j+.144),.108),(s*(j+.07),.161),
                    (s*(j+.026),.251)],d+.003,self.black)
        self.headlamp(s*(j+.256),.349,.114,d+.009,False)
        self.headlamp(s*(outer-.232),.462,.106,d+.009,True)
        # Molded edge of the mask follows the light housings.
        self.tube([(s*(j+.026),.251,d+.005),(s*(j+.07),.161,d+.005),
                   (s*(j+.144),.108,d+.005),(s*(j+.236),.106,d+.005),
                   (s*(outer-.091),.328,d+.005),(s*(outer-.027),.374,d+.005),
                   (s*outer,.446,d+.005),(s*outer,base,d+.005)],.009,0x343739,'paint',6)
        if s>0:
            for a in (x-.261,x+.236):
                self.box(a,.75,d+.009,.051,.043,.019,EDGE)
                self.bolt(a,.75,d+.021,.008,BRIGHT)
            self.tube([(x-.261,.75,d+.004),(x-.186,.701,d+.073),
                       (x+.185,.701,d+.073),(x+.236,.75,d+.004)],.013,ALLOY)
        else:
            # Flush retainers around the black equipment cover.
            self.plate(-x,1.414,.783,1.236,.052,d+.005,.004,0x191B20,0x323439,'paint')
            for dx in (-.358,.358):
                for h in (.838,1.383,1.99):
                    self.bolt(-x+dx,h,d+.007,.009,0x43484B)
        for y in (.08,1.147,1.811):
            self.bolt(s*(w-.02),y,d+.003,.009,EDGE)
        self.box(s*(w-.018),1.125,d+.012,.027,.657,.024,TRIM)
        for y in (.869,1.381):
            self.box(s*(w-.015),y,d+.027,.039,.069,.025,ALLOY)

    def r211(self,s):
        """Asymmetric swept windscreens and a diagonal chain of round LEDs."""
        d, w, j = self.d,self.w,self.jamb
        # In the local plane of each raked wing. The outboard edge narrows
        # towards the roof and the clipped foot follows the lamp carrier.
        outline=[(.567,.792),(.591,.775),(.623,.768),(.966,.768),
                 (1.025,.776),(1.072,.802),(1.296,1.028),(1.328,1.077),
                 (1.337,1.134),(1.265,1.884),(1.252,1.927),(1.224,1.955),
                 (1.105,2.016),(.935,2.083),(.735,2.140),(.623,2.163),
                 (.579,2.154),(.552,2.124),(.545,2.082),(.545,.849),(.550,.816)]
        def loop(offset,z):
            return [self.p(s*(.941+(x-.941)*(1+offset/.396)),1.464+(y-1.464)*(1+offset/.698),z)
                    for x,y in outline]
        from r211 import cheek
        cheek(self,s,loop)
        low=.68
        corners=([(j,low)]*3+[(w,low)]*6+[(w,2.048)]*3+
                 [(1.105,2.092),(.935,2.154),(.735,2.214),(.616,2.232)]+
                 [(j,2.232)]*3+[(j,low)]*2)
        q = [self.p(s*x,y,.025) for x,y in corners]
        self.band(q,loop(.031,.025),self.lining,'paint',s>0)
        self.band(loop(.031,.025),loop(.018,.018),DULL,'steel',s>0)
        self.band(loop(.018,.018),loop(0,.020),INK,'rubber',s>0)
        self.band(loop(0,.020),loop(0,.055),TRIM,'rubber',s>0)
        pane=loop(0,.055)
        self.band([self.p(s*.912,1.411,.055)]*len(pane),pane,0x87919A,'glass',True)
        from r211 import frit
        frit(self,s,loop)
        if s>0:
            self.wiper(.808,1.021,2.087)
            for x in (.648,1.028):
                self.plate(x,.673,.093,.037,.011,d+.049,.006,0x1D262E,TRIM)
                for dx in (-.034,.034):
                    self.bolt(x+dx,.673,d+.05,.004)
            self.tube([(.648,.673,d+.042),(.648,.673,d+.071),(.660,.673,d+.084),
                       (1.016,.673,d+.084),(1.028,.673,d+.071),(1.028,.673,d+.042)],
                      .011,0x242933,'steel')
        a,c = sorted((s*j,s*w))
        # Broad pockets above the step are recessed into the silver cheeks,
        # with the blue paint returning diagonally towards the central sill.
        arch = [(.704,0),(.751,.059),(.798,.087),(.854,.098),(1.263,.098),
                (1.316,.087),(1.357,.06),(1.403,0)]
        corners = [(.649,0),(.649,.138),(.798,.138),(.854,.138),
                   (1.263,.138),(1.316,.138),(w,.138),(w,0)]
        edge = [self.p(s*x,y,d) for x,y in arch]
        self.band([self.p(s*x,y,d) for x,y in corners],edge,self.base,'paint',s<0,False)
        self.patch([(s*j,0),(s*.517,0),(s*.649,.138),(s*j,.138)],d,self.mask)
        self.patch([(s*.517,0),(s*.649,0),(s*.649,.138)],d,self.base)
        recess = [self.p(s*(1.054+(x-1.054)*.936),y*.69,d-.027) for x,y in arch]
        self.band(edge,recess,0x888B89,'steel',close=False)
        self.band([self.p(s*1.054,0,d-.027)]*len(recess),recess,DULL,'steel',close=False)
        self.panel(a,c,-.18,0,d,EDGE)
        self.panel(a,c,-.18,low,.025,self.lining,'paint',True)
        # Align the reflectors and marker with the floor of the recessed carrier.
        d -= .035
        for i in range(6):
            u=i*.095-.382
            x,y=s*(1.086+.7071*u),.532+.7071*u
            # Recess each LED in its own bright tapered reflector. Build
            # connected surfaces instead of burying stacks of capped rods.
            def ring(r,depth):
                return [self.p(x+r*cos(k*pi/6),y+r*sin(k*pi/6),d+depth) for k in range(12)]
            lip = ring(.041,.024)
            for r,depth,col,mat in ((.039,.035,EDGE,'steel'),(.032,.036,0xA9B2B9,'chrome'),
                                    (.022,.029,0x65747C,'gel')):
                part = ring(r,depth)
                self.band(lip,part,col,mat)
                lip = part
            # Switch the twelve emitters together without changing the
            # chrome reflectors or any of the saloon's luminous surfaces.
            with self.m.node('lamp_head'):
                self.band([self.p(x,y,d+.04)]*12,lip,0xECFBFF,'light',True)
        def marker(offset,depth):
            return [self.p(s*(1.086+.7071*(u-v)),.532+.7071*(u+v),d+depth)
                    for u,v in rounded(.286,0,.266+2*offset,.087+2*offset,.032+offset,5)]
        lens = marker(0,.028)
        self.band(marker(.014,.024),marker(.006,.035),0x353B40)
        self.band(marker(.006,.035),lens,INK,'rubber')
        # Fine transverse prisms break up the dark red marker lens.
        for i in range(1,12):
            u=.15+i*.022
            def rib(a,b):
                return self.p(s*(1.086+.7071*(u+a-b)),.532+.7071*(u+a+b),d+.029)
            self.m.quad(rib(0,-.036),rib(.004,-.036),rib(.004,.036),rib(0,.036),0x733635,'gel')
        with self.m.node('lamp_marker'):
            self.band([self.p(s*1.288,.734,d+.028)]*len(lens),lens,0x442528,'gel',s>0)

    def build(self):
        self.bonnet()
        if self.bulge:
            self.brow()
        self.storm()
        for s in SIDES:
            if self.f.new:
                self.r211(s)
            else:
                self.ntt(s)
        d,w = self.d,self.w
        if self.f.new:
            from r211 import cab_step
            cab_step(self)
            return
        self.box(0,-.086,d+.046,w*2,.182,.078,0x444945)
        self.box(0,.006,d+.056,w*2,.022,.109,0x81827D)
        for i in range(4):
            self.box(0,-.158+i*.042,d+.066,w*2-.016,.016,.118,0x636563)
        for s in SIDES:
            for x in (.345,.543,w-.138):
                self.box(s*x,-.086,d+.067,.025,.151,.096,0x575855)
        self.underframe()

    def underframe(self):
        # Narrow step ladder and a four-way jumper socket outboard of the
        # coupler. Positive X is the driver's side, left in a head-on view.
        for dx in (.704,.988):
            self.tube([(dx,-.155,.013),(dx,-.607,.013)],.016,DULL,'steel')
        for y in (-.365,-.581):
            self.box(.846,y,.017,.313,.027,.109,DULL)
        self.box(-.859,-.269,.012,.423,.146,.127,0x313437)
        for i in range(4):
            x=-.859+(i-1.5)*.092
            self.box(x,-.282,.079,.068,.049,.038,0xACAFAF)
            self.tube([(x,-.301,.079),(x,-.356,.06),(x,-.428,-.038),
                       (x,-.457,-.105)],.015,TRIM,'rubber',6)


def build(m, f):
    if f.code in ('R62','R62A'):
        from r62 import R62End
        for direction in SIDES:
            R62End(m,f,direction).build()
        return
    if f.code in ('R142','R142A','R188'):
        from ntt_irt import IrtEnd
        for direction in SIDES:
            IrtEnd(m,f,direction).build()
        return
    front = CabEnd
    if f.code in ('R46','R68','R68A'):
        from smees import LongCab
        front = LongCab
    for direction in SIDES:
        cls = front if direction < 0 and f.cab else End
        cls(m, f, direction).build()
