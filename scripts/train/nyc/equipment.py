"""NYC running gear, underfloor cabinets and end drawgear, in rail coordinates."""
import math
from mesh import rounded

# Nominal dimensions from the R62, R68 and R160 side elevations. Similar
# wheelsets are used for the other cars in the same body length class.
AXLE_OFFSET = 41 * .0254
TREAD_RADIUS = 17 * .0254
GAUGE = 1.435
SIDES = (-1, 1)
CAST = 0x4A4844
BLACK = 0x222526
IRON = 0x656360
BRIGHT = 0x99968A


def truck(m, f, z):
    m.box((0,.657,z), (1.965,.246,.516), CAST)
    if not f.old:
        import ntt_trucks
        return ntt_trucks.build(m,f,z)
    from smee_trucks import equalizer_truck
    for t in SIDES:
        m.rod((-.565,.460,z+t*.542), (.565,.460,z+t*.542), .237, BLACK, 'steel', 10)
        m.box((t*.507,.455,z+t*.781), (.235,.394,.888), 0x413F39)
    equalizer_truck(m,f,z)


def cabinets(m, f, extent):
    if not f.old:
        import ntt_equipment
        return ntt_equipment.build(m,f,extent)
    # Longitudinal stringers, conduit, staggered battery and inverter
    # cabinets. Reserve a break in each bank for an air reservoir.
    y = f.F - .18
    m.box((0,y-.060,0), (1.105,.120,2*extent), BLACK)
    for s in SIDES:
        x = f.x - (.205 if f.old else .180)
        m.box((s*(x-.33),y-.050,0), (.177,.100,2*extent), CAST)
        m.rod((s*(x-.045),y-.062,-extent),(s*(x-.045),y-.062,extent),.042, IRON,'steel')
        cz = s*(extent-.96)
        tx = s*(x-.33)
        m.rod((tx,y-.333,cz-.806), (tx,y-.333,cz+.806), .194, 0x5C5C57, 'steel', 12)
        for t in SIDES:
            m.rod((tx,y-.333,cz+t*.801), (tx,y-.333,cz+t*.852), .151, CAST, 'steel', 12)
            m.rod((tx,y-.333,cz+t*.523), (tx,y-.333,cz+t*.605), .208, IRON, 'steel', 12, False)
            m.box((tx,y-.119,cz+t*.562), (.217,.24,.081), CAST)
            # Reservoir strap buckles, pipe unions and risers.
            m.box((tx+s*.201,y-.333,cz+t*.564),(.045,.069,.088),BRIGHT)
            m.rod((tx,y-.333,cz+t*.849),(tx,y-.333,cz+t*.902),.054,IRON,'steel',6)
            m.tube([(tx,y-.333,cz+t*.899),(tx,y-.333,cz+t*.938),
                    (tx,y-.299,cz+t*.952),(tx,y-.069,cz+t*.952)],
                   .024,0x888781,'steel',6,False)
        m.tube([(tx+s*.103,y-.166,cz-.739),(tx+s*.189,y-.215,cz-.712),
                (tx+s*.224,y-.241,cz-.632),(tx+s*.224,y-.241,cz+.664),
                (tx+s*.186,y-.182,cz+.726),(tx+s*.178,y-.054,cz+.726)],
               .021,0x847765,'steel',6,False)
        from smee_gear import bank
        bank(m,f,s,x,y,extent)


def r160_drawgear(m, f, end, p):
    """NYCT R160 sheet, hook coupler on the driving end and linkbars
    within each unit. Castings, hose paths and cover are visual fits.
    The contact plane is independent of the swept body and anticlimber.
    """
    # Transom, lower flange, draft pocket and collar under the end sill.
    beam = f.L/2-f.end+.060
    m.box(p(0,f.F-.265,beam),(f.W-.39,.170,.238),0x353738)
    m.box(p(0,f.F-.346,beam),(f.W-.37,.018,.260),CAST)
    axis = f.drawbar_height
    m.box(p(0,axis+.049,beam-.048),(.406,.346,.386),CAST)
    m.rod(p(0,axis,.517),p(0,axis,.437),.157,IRON,'steel',10)
    for s in SIDES:
        # Long enough to retain the jumper tails when the head swings.
        m.box(p(s*.562,.764,beam-.057),(.156,.148,.266),CAST)
    name = 'drawgear_front' if end<0 else 'drawgear_rear'
    # One movable mesh per end, sharing the steel material. Its pivot
    # sits in the draft pocket and the contact patch is at the car pitch.
    with m.node(name,p(0,axis,f.drawbar_length)):
        r160_head(m,p,axis,f.cab and end<0,f.code in ('R142','R142A','R188'))


def r160_head(m, p, axis, cab, irt):
    if not cab:
        # Each trainline and the drawbar span half a joint. Straight
        # terminal segments meet their counterparts on the next car.
        m.rod(p(0,axis,.538),p(0,axis,0),.087,CAST,'steel',10)
        m.rod(p(0,axis,.124),p(0,axis,.076),.108,IRON,'steel',10)
        for s in SIDES:
            m.tube([p(s*x,y,d) for x,y,d in
                    ((.562,.751,.664),(.515,.568,.461),(.369,.448,.224),
                     (.314,.422,.096),(.314,.422,0))],.032,0x1A1C1D,'steel',6,False)
            m.rod(p(s*.501,.557,.437),p(s*.473,.534,.393),.041,IRON,'steel',6)
        return

    # The two heads meet at the centre bridge. The outer lip and
    # projecting hook sit just behind it, leaving a narrow parting line.
    m.rod(p(0,axis,.538),p(0,axis,.257),.103,BLACK,'steel',10,False)
    m.box(p(0,axis,.225),(.438,.269,.157),CAST)
    m.box(p(0,axis,.080),(.046,.260,.160),IRON)
    for s in SIDES:
        x = s*.119
        # Stepped rim, machined lip and a hollow socket with a back wall.
        def ring(w,h,d,r):
            return [p(u,v,d) for u,v in rounded(x,axis,w,h,r,1)]
        last = ring(.222,.284,.166,.026)
        for w,h,d,r,color in ((.222,.284,.019,.026,CAST),
                              (.200,.262,.008,.019,BRIGHT),
                              (.157,.173,.008,.025,0x777168),
                              (.142,.158,.020,.022,IRON),
                              (.142,.158,.144,.022,0x302F2C)):
            row = ring(w,h,d,r)
            for i in range(len(row)):
                m.quad(last[i-1],last[i],row[i],row[i-1],color)
            last = row
        for i in range(2,len(last)):
            m.tri(last[0],last[i-1],last[i],BLACK)
        if s < 0:
            # Dovetail nose projects from one pocket only.
            root,tip = ring(.128,.148,.145,.020),ring(.104,.089,.007,.016)
            for i in range(len(tip)):
                m.quad(root[i-1],root[i],tip[i],tip[i-1],0x685E50)
            for i in range(2,len(tip)):
                m.tri(tip[0],tip[i-1],tip[i],IRON)
            m.rod(p(x,axis,.008),p(x,axis,.002),.029,BLACK,'steel',8)
        for y in (axis-.107,axis+.107):
            m.rod(p(s*.176,y,.009),p(s*.176,y,.002),.012,0x393A39,'steel',6)
        # Flexible loops from the head back to the end transom.
        m.tube([p(s*u,y,d) for u,y,d in
                ((.193,.554,.245),(.251,.441,.259),(.299,.392,.277),
                 (.355,.370,.308),(.408,.373,.346),(.456,.405,.398),
                 (.512,.512,.513),(.562,.751,.664))],.034,0x1A1C1D,'steel',7,False)
        m.rod(p(s*.518,.541,.531),p(s*.532,.609,.574),.045,IRON,'steel',7)
    # Lower electrical head with the hinged shield closed.
    m.box(p(0,.453,.186),(.372,.138,.217),0x333434)
    if irt:
        # The silver weather cover on 7711 and 7876 tips back towards
        # the bottom of the box. Its catch hangs below the lower lip.
        m.box(p(0,.445,.100),(.379,.122,.048),0x484844)
        m.quad(p(-.188,.386,.074),p(.188,.386,.074),
               p(.188,.486,.029),p(-.188,.486,.029),0xB6C0C1)
        for s in SIDES:
            m.tri(p(s*.188,.386,.074),p(s*.188,.486,.074),p(s*.188,.486,.029),0x8B9090)
            m.box(p(s*.198,.438,.134),(.018,.124,.158),0x706B65)
            for d in (.092,.155):
                m.rod(p(s*.207,.453,d),p(s*.214,.453,d),.011,BRIGHT,'steel',7)
        m.rod(p(-.196,.490,.038),p(.196,.490,.038),.011,0x969C9B,'steel',9)
        for x in (-.159,.040,.159):
            m.rod(p(x-.025,.490,.038),p(x+.025,.490,.038),.015,0x5D6260,'steel',8)
        m.box(p(.040,.415,.023),(.029,.146,.013),0xC1C5C1)
        m.rod(p(.040,.475,.012),p(.040,.475,.022),.006,IRON,'steel',7)
        return
    m.box(p(0,.449,.073),(.348,.115,.033),IRON)
    m.rod(p(-.187,.499,.061),p(.187,.499,.061),.016,BRIGHT,'steel',8)
    m.box(p(0,.404,.052),(.349,.017,.028),BRIGHT)


def r211_drawgear(m, f, end, p):
    """Fixed draft pocket and moving end hardware. The stepped cab head
    and hinged cover are visual fits to 4074 at Inwood. Dimensions in m.
    """
    cab = f.cab and end < 0
    axis, arm = f.drawbar_height, f.drawbar_length
    # Keep the outer beam below the swept skin and tie it to the
    # underside with a recessed flange behind the moulding.
    m.box(p(0,.850,.665 if cab else .514), (f.W-(.545 if cab else .355),.204,.258), 0x373836)
    m.box(p(0,.950,.678), (f.W-.472,.046,.144), CAST)
    m.box(p(0,axis+.030,arm), (.411,.338,.394), CAST)
    m.rod(p(0,axis,.385),p(0,axis,.312),.156,IRON,'steel',12)
    for s in SIDES:
        m.box(p(s*.56,.752,.514),(.215,.188,.310),CAST)
        if cab:
            # Flange running behind the ladder and the service receptacles.
            m.box(p(s*.87,.829,.609),(.435,.154,.186),0x30312F)
            m.box(p(s*.87,.923,.586),(.483,.042,.217),0x555856)
    name = 'drawgear_front' if end < 0 else 'drawgear_rear'
    with m.node(name,p(0,axis,arm)):
        if not cab:
            # The bar and two sheathed jumpers cross the same contact
            # plane. End each run normal to that plane to avoid a kink.
            m.rod(p(0,axis,arm),p(0,axis,0),.082,CAST,'steel',12)
            for d in (.06,.242):
                m.rod(p(0,axis,d),p(0,axis,d+.038),.107,IRON,'steel',12)
            for s in SIDES:
                m.tube([p(s*x,y,d) for x,y,d in (
                    (.56,.75,arm),(.505,.562,.368),(.397,.437,.223),
                    (.322,.402,.080),(.322,.402,0))],.033,BLACK,'steel',8,False)
                m.rod(p(s*.407,.449,.237),p(s*.382,.430,.197),.042,IRON,'steel',8)
            return

        # Cast head of 165 and 4049. Warm contact wear on the buffing face,
        # a pale projecting tongue and the dark pentagonal receiver beside it.
        m.rod(p(0,axis,arm),p(0,axis,.182),.125,BLACK,'steel',12)
        m.rod(p(0,axis,.359),p(0,axis,.318),.164,CAST,'steel',12)
        m.box(p(0,axis,.209),(.437,.265,.186),0x373B3C)
        def ring(profile,d):
            return [p(x,axis+y,d) for x,y in profile]
        def join(one,two,col):
            for i in range(len(one)):
                m.quad(one[i-1],one[i],two[i],two[i-1],col)
        casting=[(-.234,-.094),(-.210,-.144),(-.058,-.144),(.074,-.144),
                 (.189,-.144),(.227,-.110),(.227,.108),(.203,.145),
                 (.085,.145),(-.145,.145),(-.203,.145),(-.234,.119)]
        receiver=[(.029,-.055),(.046,-.075),(.066,-.075),(.089,-.075),
                  (.132,-.075),(.155,-.053),(.155,.055),(.129,.080),
                  (.089,.093),(.048,.080),(.029,.055),(.029,.009)]
        prev=ring(casting,.210)
        for profile,d,col in ((casting,.025,0x595C5D),
                            ([(x*.977,y*.950) for x,y in casting],.011,0xAAA397),
                            (receiver,.011,0xA17650),(receiver,.114,0x313131)):
            row=ring(profile,d)
            join(prev,row,col)
            prev=row
        m.box(p(.092,axis,.115),(.133,.193,.002),0x141516,'rubber')
        # Contact plane lies exactly on the centre of the drawbar joint.
        m.box(p(-.006,axis,.007),(.039,.223,.014),0x93836F)
        tongue=[(-.195,-.028),(-.149,-.059),(-.063,-.059),(-.015,-.032),
                (-.015,.039),(-.063,.072),(-.160,.064),(-.195,.030)]
        last=ring(tongue,.012)
        tip=ring([(-.102+(x+.102)*.95,y*.89) for x,y in tongue],0)
        join(last,tip,0x86817B)
        for i in range(2,len(tip)):
            m.tri(tip[0],tip[i-1],tip[i],0xADA899)
        for s in SIDES:
            for sign in SIDES:
                for d,r,c in ((.010,.019,0x403C35),(.007,.013,0x9C968C),(.004,.007,0x38352F)):
                    m.rod(p(.184*s,axis+.108*sign,d+.003),p(.184*s,axis+.108*sign,d),r,c,'steel',8)
            m.box(p(.228*s,axis-.025,.168),(.075,.120,.185),0x555756)
            m.rod(p(.239*s,axis-.011,.095),p(.239*s,axis-.011,.064),.035,0x9F9D93,'steel',8)
            m.rod(p(.239*s,axis-.011,.066),p(.239*s,axis-.011,.059),.018,0x742D21,'steel',8)
            m.rod(p(.225*s,axis+.135,.213),p(.225*s,axis+.163,.213),.021,IRON,'steel',8)
        m.rod(p(0,axis+.129,.175),p(0,axis+.159,.175),.057,IRON,'steel',10)
        m.rod(p(0,axis+.159,.175),p(0,axis+.162,.175),.032,CAST,'steel',8)
        # Lower contact block, inclined cover, exposed hinge and sprung latch.
        m.box(p(0,.449,.207),(.472,.135,.254),0x3D4548)
        m.box(p(0,.448,.098),(.469,.119,.027),0x26292B)
        plate=[p(x,y,d) for x,y,d in ((-.23,.387,.077),(.23,.387,.077),
                                       (.23,.502,.032),(-.23,.502,.032))]
        m.quad(*plate,0xB5C1BF)
        for s in SIDES:
            m.quad(p(s*.230,.387,.077),p(s*.230,.387,.094),
                   p(s*.230,.502,.094),p(s*.230,.502,.032),0x8A999D)
            m.box(p(s*.244,.444,.175),(.016,.115,.198),0x737876)
            for d in (.124,.208):
                m.rod(p(s*.249,.454,d),p(s*.261,.454,d),.012,0xB6B5A6,'steel',7)
        m.rod(p(-.24,.506,.040),p(.24,.506,.040),.013,BRIGHT,'steel',8)
        for x in (-.168,0,.168):
            m.rod(p(x-.035,.506,.040),p(x+.035,.506,.040),.016,IRON,'steel',8)
        m.tube([p(0,.506,.033),p(0,.450,.033),p(0,.366,.017)],.014,BRIGHT,'steel',6)
        for s in SIDES:
            m.tube([p(s*x,y,d) for x,y,d in (
                (.218,.582,.229),(.28,.495,.231),(.372,.468,.260),
                (.449,.483,.334),(.553,.695,arm))],.024,BLACK,'steel',8,False)
            m.rod(p(.28*s,.495,.231),p(.32*s,.483,.244),.031,IRON,'steel',8)
            m.tube([p(s*x,y,d) for x,y,d in (
                (.241,.430,.261),(.288,.432,.340),(.318,.465,.380),
                (.321,.61,.437),(.394,.720,.558))],.014,0x353337,'steel',6,False)


def coupler(m, f, end):
    # End transom, drawbar, hook and pocket, lower contact block, jumper
    # loops. Distances measured inwards from the common coupling plane.
    def p(x,y,d):
        return (end*x,y,end*(f.L/2-d))
    if f.old:
        from smee_gear import drawgear
        return drawgear(m,f,end,p)
    if not f.new:
        return r160_drawgear(m,f,end,p)
    return r211_drawgear(m,f,end,p)


def build(m, f):
    # Hide the underside of the passenger vinyl at low camera angles.
    m.box((0,f.F-.187,0),(2*f.inner,.014,2*f.end),0x323434)
    centers_ft = 36 if f.L < 16 else (54 if f.L > 22 else 44+7/12)
    half_spacing = centers_ft*.3048/2
    for end in SIDES:
        with m.node('truck_front' if end<0 else 'truck_rear',(0,0,end*half_spacing)):
            truck(m,f,end*half_spacing)
        if not f.old:
            from ntt_trucks import bolster
            bolster(m,f,end*half_spacing)
        coupler(m, f, end)
    cabinets(m, f, half_spacing-1.67)
