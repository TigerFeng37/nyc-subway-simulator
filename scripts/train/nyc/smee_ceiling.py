"""Passenger ceiling stations for R46, R62/62A and R68/68A."""
import math

from mesh import circle

SIDES = (-1, 1)


def high(f):
    # NYCTS General Arrangement R62A-500, 6B390120, section A-A.
    # Use that section on the R62. The two 75-foot sections are photo fits.
    return 81.75*.0254 if f.code.startswith('R62') else 2.15


def low(f):
    return 79*.0254 if f.code.startswith('R62') else 2.06


def boundary(f, direction):
    # Step down at the end vestibules, just before the outermost door pair.
    return f.doors[0]+f.D/2+.30 if direction<0 else f.doors[-1]-f.D/2-.30


def height(f, z):
    return high(f) if boundary(f,-1)<z<boundary(f,1) else low(f)


def locker(f, side, end):
    # A folded corner cab interrupts the grab rail and light rack on
    # the right of each intermediate R62/A and R68/A end, looking out.
    return f.code.startswith(('R62','R68')) and side==-end and not (end<0 and f.cab)


def limits(f, side):
    # End the ad rack and grab bar at a folded cab panel where fitted.
    a = f.start + (.765 if locker(f,side,-1) else .04 if f.cab else .14)
    b = f.end - (.765 if locker(f,side,1) else .14)
    return a,b


ALLOY, STEEL, SEAL = 0xb9bcbb, 0x939795, 0x292a28
GLOW = 0xfff3d9
COVE_DROP = .054
# The swept front cap meets the headliner behind the quarter windows.
# The continuous fluorescent return starts at this transverse joint.
CAB_RETURN = .232


# OUTFRONT print sizes in inches. The longer racks take two sheets here
# using the existing tiles. Only the channel width changes, never the UVs.
INCH = .0254
SHORT_CARD, LONG_CARD = 46*INCH,70*INCH
CARD_HEIGHT = 11*INCH
BENDS = 6


def _cove_profile(f):
    """Bowed lens from the wall rebate up to the prismatic light.

    Lay out six equal chords of an 11-inch sheet. Their total height on
    the slope, including the bend, is the advertised size of the artwork.
    """
    from walls import door_height
    d,y = .013,door_height(f)+.018
    arc = .41 if f.code.startswith('R62') else .49 if f.code=='R46' else .52
    step = CARD_HEIGHT/BENDS
    chord = step*math.sin(arc)/math.sin(arc/BENDS)
    tilt = math.asin((high(f)-COVE_DROP-y)/chord)
    points = [(d,y)]
    for k in range(BENDS):
        a = tilt+arc*(1-(2*k+1)/BENDS)
        d,y = d+step*math.cos(a),y+step*math.sin(a)
        points.append((d,y))
    return points


def cove_run(f):
    # The narrow metal return at the light adds one millimetre.
    return _cove_profile(f)[-1][0]-.001


def _racks(f,side,start,stop):
    """Centres and lengths, in car coordinates. Keep the end lamps clear."""
    doors = f.door_centres(side)
    for door in doors:
        yield door,SHORT_CARD
    for j,(a,b) in enumerate(zip(doors,doors[1:])):
        # The IRT's 189-inch pitch fits 47 + 71 + 71 including retainers.
        # The longer cars have more exposed diffuser alongside the cards.
        # The R46's centre sheet sits directly over the transverse pair.
        if f.code=='R46' or (f.code=='R68' and j==1):
            sizes = (SHORT_CARD,LONG_CARD,SHORT_CARD)
        else:
            sizes = (LONG_CARD,LONG_CARD)
        gap = (b-a-SHORT_CARD-sum(sizes))/(len(sizes)+1)
        z = a+SHORT_CARD/2
        for width in sizes:
            yield z+gap+width/2,width
            z += gap+width
    if f.code=='R46':
        # A shorter section remains between the full cab and first door.
        for a,b in ((start,doors[0]-SHORT_CARD/2),(doors[-1]+SHORT_CARD/2,stop)):
            yield (a+b)/2,LONG_CARD if b-a>LONG_CARD+.15 else SHORT_CARD


def displays(m,f):
    """Continuous fluorescent racks over the doors and side seats.

    Sockets are set out in the wall frame before the B Division tumblehome
    is formed. All print positions lie within the rigid part of that rake.
    """
    profile = _cove_profile(f)
    short = f.code.startswith('R62')
    tone = 0xffedcd if f.code=='R46' else 0xeaf9f5 if f.code=='R68A' else GLOW
    seed = sum(map(ord,f.code))+int(f.cab)*3
    wide,small = seed%4,seed%8
    for side in SIDES:
        start,stop = limits(f,side)
        def p(z,d,y):
            return (side*(f.inner-d),f.F+y,z)
        def band(a,b,low,upper,color,mat='steel'):
            m.quad(p(a,*low),p(b,*low),p(b,*upper),p(a,*upper),color,mat)
        def cover(z,k,rise=0):
            d,y = profile[k]
            return p(z,d+rise,y-rise)
        def join(a,b,rise,col,mat):
            for k in range(BENDS):
                m.quad(cover(a,k,rise),cover(b,k,rise),cover(b,k+1,rise),
                       cover(a,k+1,rise),col,mat)
        def print_panel(z,w,key,tile,grid):
            a,b = z-side*w/2,z+side*w/2
            for k in range(BENDS):
                m.card(key,[cover(a,k),cover(b,k),cover(b,k+1),cover(a,k+1)],
                       tile,grid,1-k/BENDS,1-(k+1)/BENDS)

        # One light band behind the bowed stock with visible frosted ends.
        join(start,stop,-.002,tone,'light')
        d0,y0 = profile[0]
        d1,y1 = profile[-1]
        for low,upper,col,mat in (
                ((0,y0-.012),(.027,y0-.012),tone,'light'),
                ((.027,y0-.012),(.033,y0-.008),ALLOY,'chrome'),
                ((.033,y0-.008),(.024,y0-.002),STEEL,'steel'),
                ((.024,y0-.002),(d0-.002,y0+.002),SEAL,'rubber'),
                ((d1-.002,y1+.002),(d1+.002,y1-.005),STEEL,'steel'),
                ((d1+.002,y1-.005),(d1+.007,y1-.003),ALLOY,'chrome'),
                ((d1+.007,y1-.003),(d1,y1+.004),STEEL,'steel')):
            band(start,stop,low,upper,col,mat)
        for end in (start,stop):
            for k in range(BENDS):
                m.quad(cover(end,k,-.002),cover(end,k+1,-.002),
                       p(end,0,profile[k+1][1]+.002),p(end,0,profile[k][1]+.002),ALLOY)
        # A metal bridge in each gap. Where doors and cards are on the
        # same pitch, the adjacent prints share just one narrow bridge.
        last = start
        for j,(z,width) in enumerate(sorted(_racks(f,side,start,stop))):
            a,b = z-width/2,z+width/2
            assert last+.017<a and b<stop-.017, (f.code,side,last,a,b,stop)
            u = (a+last)/2 if a-last<.08 else a-.012
            join(u-.009,u+.009,.001,STEEL,'steel')
            join(u-.005,u+.005,.002,ALLOY,'chrome')
            if a-last>.08 and last!=start:
                join(last+.004,last+.020,.001,ALLOY,'steel')
            if f.code=='R46' and z>f.doors[-1]:
                # Two smaller prints share the final rack by the end wall.
                for end in SIDES:
                    print_panel(z+end*12*INCH,2*CARD_HEIGHT,'ad_cove',small,(2,4))
                    small = (small+5)%8
            elif width==SHORT_CARD:
                print_panel(z,width,'ad_cove_wide',wide,(1,4))
                wide = (wide+1)%4
            else:
                # 46-inch print plus a 22-inch companion under the same
                # retainer. The exposed strip of opal lens is two inches.
                order = side if (j+seed)%2 else -side
                print_panel(z-order*12*INCH,SHORT_CARD,'ad_cove_wide',wide,(1,4))
                print_panel(z+order*24*INCH,2*CARD_HEIGHT,'ad_cove',small,(2,4))
                wide,small = (wide+1)%4,(small+5)%8
            last = b
        join(last+.004,last+.020,.001,ALLOY,'steel')
        if stop-last>1.2:
            join((last+stop)/2-.012,(last+stop)/2+.012,.001,ALLOY,'steel')
        if short and f.doors[0]-start>1.91:
            u = (f.doors[0]-SHORT_CARD/2+start)/2
            join(u-.012,u+.012,.001,ALLOY,'steel')

    if short:
        hood_maps(m,f)


def hood_maps(m,f):
    """One transverse line strip on the inboard face of each R62/A hood."""
    h = .168
    # Roll the lower edge around the leading lip of the dropped duct.
    # The strip is inclined so the full face reads from a standing position.
    rise = high(f)-low(f)+.016
    run = math.sqrt(h*h-rise*rise)
    half = 4*h+.020
    for end in SIDES:
        z = boundary(f,end)
        normal = 0,-run/h,-end*rise/h
        def p(u,v,d=0):
            return (-end*u, f.F+low(f)-.025+(rise*v-run*d)/h,
                    z-end*(.016+(run*v+rise*d)/h))
        m.quad(p(-half,0),p(half,0),p(half,h),p(-half,h),SEAL,'paint')
        for a,b in ((-.006,0),(h,h+.006)):
            m.quad(p(-half,a,.003),p(half,a,.003),p(half,b,.003),p(-half,b,.003),
                   ALLOY,'chrome')
        def lower(u):
            return -end*u,f.F+low(f),z+.020*end
        def upper(u):
            return -end*u,f.F+high(f),p(0,h)[2]
        m.quad(p(-half,0),p(half,0),lower(half),lower(-half),STEEL)
        m.quad(p(-half,h),p(half,h),upper(half),upper(-half),STEEL)
        for s in SIDES:
            u = s*half
            corner = -end*u,f.F+high(f),z
            m.quad(p(u,0),p(u,h),upper(u),corner,ALLOY)
            m.tri(p(u,0),corner,lower(u),ALLOY)
            m.quad(p(u,0,.002),p(u-s*.014,0,.002),p(u-s*.014,h,.002),
                   p(u,h,.002),ALLOY,'chrome')
            for v in (.016,h-.016):
                mount = u-s*.007
                m.rod(p(mount,v,.002),p(mount,v,.004),.004,SEAL,'steel',6)
        m.sign('strip_map',p(-3*h,h/2,.002),2*h,h,normal)
        m.sign('display_door',p(h,h/2,.002),6*h,h,normal)


def lining(m,f):
    """The high liner spans the main saloon. Its twin slots stop at the
    square HVAC hoods over the end vestibules, leaving a lip for the
    continuous cove light on the far side of each ceiling return.
    """
    pullman = f.code=='R46'
    irt = f.code.startswith('R62')
    coat = 0xe1d3b4 if pullman else 0xe8e4d8 if irt else 0xe1e0d9
    trim = 0xb89f78 if pullman else ALLOY
    lip = 0x826c50 if pullman else STEEL
    peak,drop = high(f),low(f)
    edge = f.inner-.448
    lo,hi = (boundary(f,q) for q in SIDES)

    def panel(x0,x1,z0,z1,y,col,mat='paint'):
        y += f.F
        m.quad((x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1),col,mat)

    def strip(s,a,b,z0,z1,c,mat='paint'):
        x0,y0 = s*a[0],f.F+a[1]
        x1,y1 = s*b[0],f.F+b[1]
        if s<0:
            z0,z1 = z1,z0
        m.quad((x0,y0,z0),(x1,y1,z0),(x1,y1,z1),(x0,y0,z1),c,mat)

    def step(z,depth,y):
        # Fold the leading edge of the low ceiling into the upper panel.
        profile = [(z,y),(z,drop+.019),(z+depth*.006,drop+.006),
                   (z+depth*.017,drop-.001),(z+depth*.037,drop-.001)]
        for i,((a,h),(b,k)) in enumerate(zip(profile,profile[1:])):
            def at(x,z,v):
                return x,f.F+v,z
            m.quad(at(-edge,a,h),at(edge,a,h),at(edge,b,k),at(-edge,b,k),
                   (coat,trim,ALLOY,lip)[i])

    def speaker(x,z):
        # A shallow flanged disc, perforated grille and retaining screws.
        y = height(f,z)
        for r,a,b,c in ((.092,0,.008,trim),(.079,.008,.011,SEAL)):
            m.rod((x,f.F+y-a,z),(x,f.F+y-b,z),r,c,'paint',n=18)
        for i in range(-8,9):
            half = math.sqrt(.075**2-(i*.009)**2)
            panel(x-half,x+half,z+i*.009-.0028,z+i*.009+.0028,y-.012,trim,'steel')
        for u,v in circle(4):
            a,b = x+.085*u,z+.085*v
            panel(a-.003,a+.003,b-.003,b+.003,y-.009,SEAL)

    def return_grille(s,z):
        # Clear the handrail socket on the outboard edge.
        a,b = sorted((s*(.431 if irt else .464),s*(edge-.135)))
        panel(a-.019,b+.019,z-.373,z+.373,drop-.002,lip,'steel')
        panel(a-.016,b+.016,z-.370,z+.370,drop-.004,trim,'steel')
        panel(a,b,z-.355,z+.355,drop-.006,SEAL,'rubber')
        for j in range(29):
            u = z-.353+.0245*j
            panel(a,b,u,u+.016,drop-.008,trim,'steel')
        panel((a+b)/2-.006,(a+b)/2+.006,z-.36,z+.36,drop-.009,ALLOY,'steel')

    def module(a,b,y,cells):
        pitch = (b-a)/cells
        panel(-edge,edge,a,b,y,coat,'gel')
        for i in range(1,cells):
            z = a+i*pitch
            panel(-edge,edge,z-.002,z+.002,y-.0015,lip)
            # Turn-locks beside the edge seams.
            for s in SIDES:
                x = s*(edge-.14)
                panel(x-.014,x+.014,z+.021,z+.040,y-.0025,lip,'steel')
                panel(x-.008,x+.008,z+.029,z+.032,y-.0035,SEAL)
        if not pullman:
            return
        # Luminator centreline light boxes. The slightly convex frosted lens
        # turns up to the steel rebate at either edge.
        for s in SIDES:
            strip(s,(.180,y),(.174,y-.024),a,b,ALLOY,'chrome')
            strip(s,(.174,y-.024),(.154,y-.024),a,b,STEEL)
            strip(s,(.154,y-.024),(.151,y-.020),a,b,SEAL)
        for i in range(cells):
            begin,finish = a+i*pitch,a+(i+1)*pitch
            for s in SIDES:
                for p,q in (((.151,y-.018),(.141,y-.027)),
                            ((.141,y-.027),(.120,y-.030)),
                            ((.120,y-.030),(0,y-.033))):
                    strip(s,p,q,begin+.063,finish-.063,GLOW,'light')
            # Fold the two end caps over the front of the lens.
            for z in (begin+.0315,finish-.0315):
                m.box((0,f.F+y-.020,z),(.302,.033,.063),lip)
                panel(-.146,.146,z-.031,z+.031,y-.037,trim,'steel')

    cells = round((hi-lo)/(1.39 if pullman else 1.53))
    module(lo,hi,peak,cells)
    for s in SIDES:
        # Twin shadow lines with splayed aluminium vanes.
        x = .338 if pullman else .260 if irt else .302
        for off in (0,.054):
            a = x+off
            for p,q,c in (((a-.012,peak), (a,peak-.009), trim),
                          ((a,peak-.009), (a+.005,peak-.009), ALLOY),
                          ((a+.005,peak-.009), (a+.011,peak-.002), lip),
                          ((a+.011,peak-.002), (a+.036,peak-.002), 0x191b19),
                          ((a+.036,peak-.002), (a+.039,peak-.008), STEEL),
                          ((a+.039,peak-.008), (a+.042,peak), trim)):
                strip(s,p,q,lo,hi,c)
        for i in range(1,cells):
            z = lo+(hi-lo)*i/cells
            panel(*sorted((s*(x-.010),s*(x+.097))),z-.008,z+.008,peak-.010,trim,'steel')

    for end,z in ((-1,lo),(1,hi)):
        # Leave room for a projecting car-number plate and the partition
        # door closer. The operator compartment stays at full height.
        cab = end<0 and f.cab
        outer = f.start+.11 if cab else end*(f.end-.118)
        a,b = sorted((outer,z))
        module(a,b,drop,2 if pullman else 3)
        step(z,end,peak)
        step(outer,-end,peak)
        limit = end*f.end+(CAB_RETURN if cab and not irt else 0)
        panel(-edge,edge,*sorted((outer,limit)),peak,coat)
        for s in SIDES:
            # Close both ends of the duct down to the side light channel.
            strip(s,(edge,peak),(edge,drop),a,b,coat)
            return_grille(s,z+end*.59)
    for j,z in enumerate(f.doors):
        # The R62 speakers sit in the side ceiling beside the cove.
        # The Pullman centre is occupied by the additional light bank.
        s = 1 if j%2 else -1
        end = -1 if j==0 else 1 if j==len(f.doors)-1 else 0
        if irt:
            speaker(s*.315 if end else s*(edge-.215),z+(.05*end if end else .175*s))
        elif pullman:
            speaker(s*(edge-.215),z+.245*end)
        else:
            speaker(0,z)

    # From the aisle outwards, a rolled socket, a bright diffuser with
    # prismatic flutes, the return below it and the closure to the wall.
    d = peak-COVE_DROP
    for s in SIDES:
        origin = f.inner+.201-cove_run(f)
        start = -f.end+(CAB_RETURN if f.cab and not irt else 0)
        def cove(p,q,c,mat='paint',a=start,b=f.end):
            strip(s,(origin-p[0],p[1]),(origin-q[0],q[1]),a,b,c,mat)
        cove((origin-edge,peak),(.376,peak),coat)
        cove((.376,peak),(.366,peak-.010),trim,'chrome')
        cove((.366,peak-.010),(.353,peak-.010),lip)
        cove((.353,peak-.010),(.349,peak-.004),SEAL)
        lens = ((.349,peak-.004),(.324,peak-.014),(.251,d+.009),(.229,d+.003))
        for p,q in zip(lens,lens[1:]):
            cove(p,q,GLOW,'light')
        for j in range(5):
            t = (j+.5)/5
            x,y = (a+t*(b-a) for a,b in zip(lens[1],lens[2]))
            cove((x+.0009,y-.001),(x-.0009,y-.002),0xe4d7bb,'gel')
        cove(lens[-1],(.215,d-.004),ALLOY,'chrome')
        cove((.215,d-.004),(.202,d+.004),SEAL)
        wall = min(d+.031,2.10)
        tip = .140 if irt else 0
        cove((.202,d+.004),(origin-f.inner,wall),coat,a=start+tip,b=f.end-tip)
        if irt:
            from legacy import sheet_limits
            from walls import gutter
            # The rolled IRT eaves start below the cove. Return the inner
            # sheet vertically to the lamp housing, including over the doors.
            sill = gutter(f)-f.F
            if sill<wall:
                strip(s,(f.inner,wall),(f.inner,sill),*sheet_limits(f),coat)
            # Beyond the last card the casting narrows towards the end
            # wall. Let the outer lip fall to the corner-cab ceiling there.
            for end in SIDES:
                z0,z1 = end*(f.end-tip),end*f.end
                x,y = s*(origin-.202),f.F+d+.004
                pts = [(x,y,z0),(s*f.inner,f.F+wall,z0),
                       (s*f.inner,f.F+drop,z1),(x,y,z1)]
                m.quad(*pts[::s*end],coat,'paint')
        # Metal clamps separate the individual light modules.
        n = round(f.end*2/(1.28 if irt else 1.44))
        for i in range(1,n):
            z = f.end*(2*i/n-1)
            for p,q in zip(lens,lens[1:]):
                cove((p[0],p[1]-.002),(q[0],q[1]-.002),trim,'chrome',z-.010,z+.010)
        for end in SIDES:
            if locker(f,s,end):
                a,b = sorted((end*f.end,end*(f.end-.765)))
                panel(*sorted((s*edge,s*f.inner)),a,b,drop,coat)
