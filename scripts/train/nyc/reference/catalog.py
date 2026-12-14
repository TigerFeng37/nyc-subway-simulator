"""Editorial notes for the printable guide and the photo comparison.
Dimensions, door banks and file counts come from the actual cab and coach GLBs.
"""
from pathlib import Path
from urllib.parse import quote
from hashlib import md5
import json
import struct

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
ART = ROOT/'artifacts'
FLEET = ROOT/'public/models/trains'
PHOTOS = json.loads((HERE/'photos.json').read_text())
BLUEPRINT = 'https://images.cf.nycsubway.org/images/cars/sheet-{}.jpg'
DESIGN = 'https://www.antennadesign.com/work/transit/{}-subway-car'
SOURCES = {
    'loading': ('MTA loading guidelines, table 5B-1', 'https://www.mta.info/document/22126#page=3'),
    'stock': ('New York State rolling stock data', 'https://data.ny.gov/Transportation/MTA-Subway-Rolling-Stock/kir5-i9xt'),
    'archive': ('NYCT car drawing index', 'https://www.nycsubway.org/wiki/Contents'),
    'irt': ('Antenna Design / R142 and R142A', DESIGN.format('r142-r142a')),
    'bmt': ('Antenna Design / R143 and R160', DESIGN.format('r143-160')),
    'r211': ('Antenna Design / R211', DESIGN.format('r211')),
    'sir': ('MTA performance report, March 2023, p. 4', 'https://www.mta.info/document/107546#page=4'),
    'sirphoto': ('Staten Island interior', 'https://media.timeout.com/images/106055400/image.webp'),
    'r188': ('R188 formations', 'https://en.wikipedia.org/wiki/R188_(New_York_City_Subway_car)'),
    'r211spec': ('R211 specifications', 'https://en.wikipedia.org/wiki/R211_(New_York_City_Subway_car)'),
    'r179': ('R179 specifications', 'https://en.wikipedia.org/wiki/R179_(New_York_City_Subway_car)'),
    'color': ('MTA brand colors', 'https://www.mta.info/document/168976')
}
# Sample service, family, short title, exterior, seats and rails, displays, limits.
NOTES = {
    'R62': ('3', 'Rollsign', 'Kawasaki',
        'The three front windows sit above low round lamps. Look for the exposed end gates, rubber window surrounds and tall, rounded panes in the sliding doors.',
        'Eight individual buckets fill a long bay. The colors run through yellow, orange and red. A curved armrest divides the row in half. Two straight posts flank each bay center.',
        'A mechanical route sign faces forward. At the side, two terminal names stack beside the route disc. Inside, the maps sit in holders along the fluorescent coves.',
        'Check the bucket contours and the side sign first. The simulator shares the basic end casting with the R62A.'),
    'R62A': ('6', 'Rollsign', 'Bombardier',
        'The compact ribbed body has three door pairs per side. The selected 6 train carries an illuminated outline around the route disc on the side rollsign.',
        'The molded pans sit on a continuous cream support. The seats face the aisle. Tubular end guards, crossbars and straight floor posts leave a clear path through the center.',
        'A green circle marks local service and a red diamond marks express. The terminal names stay on separate rolls. Inside, the route cards remain fixed.',
        'The Dyckman and interior photos show the 1. The third image isolates the ring used on the 6. Equipment varies by assignment.'),
    'R142': ('2', 'Strip map', 'Bombardier',
        'The central door frame projects past two angled windshields. Follow the crease down through the tapered red lamp pockets to the three protective ribs at the sill.',
        'Six-place benches hang from the wall. Angled steel dividers face the doors. Straight posts sit midway between opposite bays, with a raised folding pair beside the cab.',
        'A red route ring faces forward. The side lettering is amber. A bank of lamps sits under the printed stops, and a separate horizontal LED panel faces down the aisle.',
        'The front door glass starts 182 mm lower than on the R142A. The 2/5 insert on the photo page is a shared map. The simulator prints one route at a time.'),
    'R142A': ('4', 'Strip map', 'Kawasaki',
        'Compared with the R142, the shell is 59 mm narrower in this model. Look at the higher bottom edge of the center window, the dark sloping cheeks and the recessed twin lamps.',
        'Pale gray-blue benches sit above an open floor. Diagonal divider tubes turn toward each doorway. The overhead rails run along the car, then drop at the vestibules.',
        'The route strip carries fixed names and individual lights. A double-sided LED board announces stops. On the side sign, the amber route number sits beside the destination.',
        'The 5 train photographs show a changed service on R142A equipment. Identify the vehicle by its body and fittings before reading the route.'),
    'R188': ('7', 'Strip map', 'Kawasaki',
        'A flat center bridge splits the arched front into two windshield planes. The silver door surround stands proud of the recessed door. Tapered red housings wrap toward the sides.',
        'Gray-lavender pans and stainless guards follow the staggered doors in the coach. Straight center posts connect to transverse bars. The factory-style ceiling has LED lighting.',
        'The side sign surrounds the amber 7 with a green local ring or a red express diamond. The fixed strip uses stop lamps. Horizontal boards show the next stop above the aisle.',
        'The 11-car set pairs five and six cars. The model uses the R142A coach plan for both B and C cars. The interior reference shows factory-built car 7865.'),
    'R46': ('N', 'Rollsign + LCD', 'Pullman Standard',
        'The center door is flush with the front casting. Each red marker sits beside its headlight. Short rain shields sit above the windows, and the long body has two groups of deep flutes.',
        'A row of three buckets turns into a transverse pair. Back-to-back seats share a low woodgrain screen. Pale supports and steel armrests frame the warm seat colors.',
        'The front route disc remains a rollsign. The side LCD carries dark matrix text on yellow panels. Framed route cards share the warm light of the bowed diffusers.',
        'The four door pairs sit closer to the non-driving end. The model applies the offset on the B car sheet to both cars, using the dimension across their coupling.'),
    'R68': ('D', 'Rollsign', 'Westinghouse group',
        'A continuous brow shades the windscreen and recessed storm door. A red marker sits above each headlight in an oval pocket. The rain strip continues along the side.',
        'Longitudinal triples meet pairs of transverse seats. Two open rails cross the seat backs. The paired aisle posts and armrests draw attention to the wider body.',
        'The side roll places the route disc beside two stacked terminal names. Look for the divided window below the sign. The interior carries paper cards and long fluorescent coves.',
        'The R68 and R68A repeat the printed outer door spacing about the car center. The center interval and the clearances at the ends remain estimates.'),
    'R68A': ('B', 'Rollsign', 'Kawasaki',
        'The storm door sits in a recess and the lamps stack vertically. Short rain lips interrupt the roof edge. The pane below the side blind has no center divider.',
        'Back-to-back transverse pairs and longitudinal triples share steel dividers. Open rails span the seat backs. Aisle posts connect to crossbars on both sides of each bay.',
        'The mechanical roll shows the route beside stacked terminal names. Paper route inserts and long ceiling lights continue the R68 arrangement.',
        'Use the window and rain lips together. Replacement trim can change the appearance of the silver window frames.'),
    'R143': ('L', 'Strip map', 'Kawasaki',
        'The black face has a broad equipment panel opposite the driving window. The roundel sits above the flag. The lamp pairs rise diagonally along the lower corners.',
        'Six-place benches end in four-bar guards. Short seats occupy the end bays. A straight steel post and overhead crossbar line up with each long seating bay.',
        'Printed diagrams above the doors use stop lamps. Two double-sided LED boards face the aisle. A separate inward-facing panel carries a courtesy message.',
        'The shared L and J/Z reference strip shows a later fit. The model uses a single route. The exact position of the courtesy screen is estimated.'),
    'R160A': ('M', 'FIND', 'Alstom',
        'The black front reaches the crown. The flag sits above the roundel, reversing the R143 arrangement. A swept black mask surrounds the stepped lamp bezels.',
        'Two molded sections form each long bench. Short fixed seats occupy the ends. This factory-style fit uses straight stainless posts, bright crossbars and printed ads.',
        'Three FIND cases alternate between seating bays. A color route panel sits beside a diagonal list of stops in amber. Separate LED boards face the aisle.',
        'The R160A and R160B share the main shell and the stock interior. The number and build record are stronger evidence of the builder than trim color.'),
    'R160B': ('F', 'FIND', 'Kawasaki',
        'The windshield, stepped lamp housings and black end mask match the R160A. The model shifts the jumper rack and gives the sash a brighter finish.',
        'The earlier fit keeps the short end benches. Stainless aisle poles rise straight to the transverse bars. Printed ad frames run along the curved ceiling edge.',
        'The LCD identifies the route and destination. The LED strip keeps ten stops in view and cycles through later stops. Three units serve each car.',
        'The exterior photo shows car 8888. The shop photo provides another angle on the end fittings. The linked interior illustrates the common R160 layout.'),
    'R160': ('E', 'FIND', 'Refurbished interior',
        'The exterior retains the R160 family profile, with black glazing, a silver center door, diagonal lamp groups and the flag above the roundel.',
        'Yellow posts split three ways beneath paired overhead bars. Fixed rails run above the molded benches. Lean rails replace the short end seats.',
        'The three FIND displays stay over the seat bays. This fit adds recessed digital advertising panels and LED ceiling lenses. Separate message boards face the aisle.',
        'This selection represents a refurbishment package. Cars received different combinations of features. Compare the stock R160A and R160B in this guide.'),
    'R179': ('C', 'FIND', 'Bombardier',
        'A silver brow follows the upper edge of the black face. The driving window has rounded corners and a higher wiper linkage. The main windows have deeper surrounds.',
        'Blue-gray pans run along the walls. Stainless grips split into three around the central post. Short seats remain at the ends, unlike the refurbished R160.',
        'The FIND cases carry a larger left LCD and white station lettering. Two double-sided message units hang over the aisle. The side destination also uses white text.',
        'The roof height and cab door positions follow the R160 as estimates. The coach uses evenly spaced doors. The photos do not establish exact dimensions.'),
    'R211A': ('A', 'Color LCD', 'Closed ends',
        'The blue and gold cab wrap includes the first pair of passenger doors. Recessed diagonal lamps frame the molded nose. Three flexible cables on each side link the closed coach ends.',
        'White leaning ledges top the lockers beside L8 and R8. Blue benches, yellow tip-ups and five-rail dividers occupy the longer bays. The end doorway has an oval center grip.',
        'Each doorway has a full-color route display. Aisle screens sit flush in the lowered HVAC ceiling at each end. Lights on both interior jambs show green when open and red while closing.',
        'The model shows the route map. The designer also documents a station-map view on approach. The simulator does not yet reproduce that transition.'),
    'R211T': ('G', 'Color LCD', 'Open gangway',
        'The cab follows the R211A. At the other end, floor plates meet the adjoining car and folding bellows surround the passage. The coach has a passage at both ends.',
        'The end bays stay clear. A folding pair sits beside a doorway, with a shorter blue bench alongside. Steel guards and grab rails return before the flexible joint.',
        'Color screens sit over all eight passenger doors. Digital ad cases line the ceiling edge. Aisle screens fit into the face of the lowered HVAC ceiling, clear of the open connection.',
        'The model uses visible folds like car 4057. Car 4043 shows a hard shell. Each GLB contains half the bellows. The simulator bends the edges to keep the floor and lining joined through curves.'),
    'R211S': ('SI', 'Color LCD', 'Staten Island Railway',
        'The R211S shares the R211A closed ends with three flexible cables per side, diagonal light clusters and broad door openings. The SI route mark and car numbers distinguish the Staten Island set.',
        'Leaning ledges with steel wear plates flank the end door. The folding seats sit beside blue benches between doorways. Each end has an oval center grip.',
        'The front sign reads SI. The sample screens show a trip to St George. Full-color maps sit over the doors and the horizontal displays fit into the end HVAC housings.',
        'The project represents a five-car train. It uses a dedicated sign set and the same passenger shell as the R211A. Individual Staten Island cabinet changes are unverified.')
}
COLORS = dict((k, c) for routes, c in [('23','D82233'),('46','009952'),('7','9A38A1'),('ACE','0062CF'),
              ('BDFM','EB6800'),('N','F6BC26'),('L','7C858C'),('G','799534')] for k in routes)
COLORS['SI'] = '08179C'


def photo(row):
    label, filename, author, license_id = row
    encoded = quote(filename)
    h = md5(filename.encode()).hexdigest()
    path = f'{h[0]}/{h[:2]}/{encoded}'
    return dict(label=label, filename=filename, author=author, license=license_id,
                url='https://commons.wikimedia.org/wiki/File:'+encoded,
                image='https://upload.wikimedia.org/wikipedia/commons/'+path,
                thumb='https://upload.wikimedia.org/wikipedia/commons/thumb/'+path+'/960px-'+encoded)


def glb(path):
    with path.open('rb') as stream:
        magic, version, size, n, tag = struct.unpack('<4sIII4s', stream.read(20))
        assert (magic,version,size,tag)==(b'glTF',2,path.stat().st_size,b'JSON'), path
        doc = json.loads(stream.read(n))
    data = doc['scenes'][doc['scene']]['extras']
    data['triangles'] = sum(doc['accessors'][part['indices']]['count']//3
                            for mesh in doc['meshes'] for part in mesh['primitives'])
    data['inserts'] = {name:sum(node['name'].split('.')[0]==name for node in doc['nodes'])
                       for name in ('display_door','display_aisle','display_ad')}
    return data


def fleet():
    manifest = json.loads((FLEET/'manifest.json').read_text())
    assert manifest.keys()==NOTES.keys()==PHOTOS.keys()
    for code, (line,display,title,body,interior,signs,limits) in NOTES.items():
        cab,coach = [glb(FLEET/manifest[code][kind]) for kind in ('cab','coach')]
        assert cab['code']==coach['code']==code and cab['variant']=='cab' and coach['variant']=='coach'
        # A and B cars can have different margins and door spacing.
        assert all(cab[k]==coach[k] for k in ['length','width','height','floor','doorWidth'])
        assert cab.get('thresholdWidth')==coach.get('thresholdWidth')
        assert len(cab['doors'])==len(coach['doors'])
        assert cab['triangles']<=120000 and coach['triangles']<=100000
        group = 'Staten Island Railway' if code=='R211S' else 'A Division' if cab['length']<16 else 'B Division'
        key = {'R160A':'R160','R160B':'R160','R188':'R142A'}.get(code,code)
        if code.startswith('R211'):
            spec = SOURCES['sirphoto' if code=='R211S' else 'r211']
        elif code=='R179':
            spec = SOURCES['r179']
        else:
            spec = (key+' drawing', BLUEPRINT.format(key.lower()))
        yield dict(code=code, line=line, color='#'+COLORS[line], display=display, title=title,
                   group=group, body=body, interior=interior, signs=signs, limits=limits,
                   photos=[photo(p) for p in PHOTOS[code]], source=spec, cab=cab, coach=coach)


PHOTO_DIR = ART/'fleet-reference/photos'
# Match the photos to model viewpoints, including side signs and gangways.
DETAIL = {
    'R62':'interior','R62A':'side','R142':'map','R142A':'side','R188':'side',
    'R46':'side','R68':'side','R68A':'interior','R143':'map','R160A':'map',
    'R160B':'front','R160':'seat','R179':'map','R211A':'map','R211T':'gangway','R211S':'front'
}

def views(code):
    return ['front' if code=='R62' else 'exterior',
            'gangway' if code=='R211T' else 'front' if code=='R211S' else 'interior',DETAIL[code]]


def license_info(name):
    if name=='CC0':
        return ('CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/')
    if name=='PD':
        return ('Public domain','https://creativecommons.org/publicdomain/mark/1.0/')
    return ('CC '+name.upper().replace('/',' '),'https://creativecommons.org/licenses/'+name+'/')


def photo_path(p):
    return PHOTO_DIR/p['filename']

