"""Rebuild the NYC Subway Sim fleet with Python 3.10+ (standard library only)."""
import argparse
import json
from pathlib import Path
from types import SimpleNamespace

import ceiling
import ends
import equipment
import seating
import walls
import section
from mesh import Mesh, binary
from cab import build as cab_and_floor, r211_displays


ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'public/models/trains'
# Shared with the simulator so track placement and the mesh use the same
# coupling pitch, threshold envelope and cab/coach door rows. See DIMENSIONS.md.
DATA = json.loads((ROOT / 'src/train/dimensions.json').read_text())
FLEET = {code: DATA['profiles'][profile] for code, profile in DATA['series'].items()}


def spec(code, cab, *, pilot=False):
    if pilot and code!='R211A':
        raise ValueError('The 4060 pilot interior belongs to the R211A.')
    row = FLEET[code]
    L, W, H, F, D = (row[k] for k in ('length', 'width', 'height', 'floor', 'doorWidth'))
    doors = tuple(row['doors'] if cab else row.get('coachDoors', row['doors']))
    new = code.startswith('R211')
    staggered = not cab and row.get('staggered', False)
    # The end of the straight side sheet is well behind the centre of
    # the rounded NTT mouldings. Keep pitch and truck centres fixed.
    end = L/2-row.get('endSetback', .22)

    def door_centres(side):
        return tuple(-z for z in reversed(doors)) if staggered and side < 0 else doors
    return SimpleNamespace(code=code, cab=cab, pilot=pilot, L=L, W=W, H=H, F=F, D=D, doors=doors,
                           door_centres=door_centres, threshold=row['thresholdWidth'],
                           waist=row.get("waist"), slope=row.get("sideSlope"),
                           lower_slope=row.get("lowerSlope",0),
                           old=code in ('R46','R62','R62A','R68','R68A'), new=new, loop=new or code in ('R160','R179'),
                           x=W/2, inner=W/2-.10, end=end, start=-L/2+1.40 if cab else -end,
                           guard_setback=row.get('guardSetback'),
                           drawbar_length=row.get('drawbarLength'), drawbar_height=row.get('drawbarHeight'))


def build(f):
    model = Mesh()
    # The lettering is overlaid at runtime. Keep a two-colour mesh for
    # unlettered exports without spending the underframe budget on letters.
    model.compact_roundels = True
    roof, bonnets = ceiling.build, ends.build
    if f.code in walls.B_TECH:
        import bdivision
        roof, bonnets = bdivision.ceiling, bdivision.ends
    for part in (cab_and_floor, walls.build, roof, bonnets):
        part(model,f)
    if not f.old:
        seating.build(model,f)
    equipment.build(model,f)
    if f.old:
        import legacy
        legacy.refine(model,f)
    if f.new:
        import r211
        r211.refine(model,f)
    if f.slope:
        section.form(model, f)
    if f.old:
        if f.cab and f.slope:
            from smees import LongCab
            LongCab(model,f,-1).dome()
        # The cross seats and their cast supports are level across the
        # aisle. Forming them with the side sheets bows the seat rims.
        seating.build(model,f)
        if f.cab:
            # Control stands and gauges have rigid pivots, like the seats.
            from cab import operator
            operator(model,f)
        from smee_finish import finish
        finish(model,f)
    if f.new:
        from r211_section import thresholds
        thresholds(model, f)
    if f.cab and f.code in walls.B_TECH:
        # Loft the cab in the finished section so the lamp cans, storm
        # opening and appliqués can sit on their own rigid mounting planes.
        from cab import operator
        operator(model, f)
        from r160 import Bonnet
        Bonnet(model, f, -1).build()
    if f.new and f.cab:
        r211.cap(ends.CabEnd(model,f,-1))
        r211_displays(model, f)
    if not f.old:
        from ntt_finish import finish
        finish(model,f)
    return model


def export(code, kind, dest, *, pilot=False):
    f = spec(code,kind=='cab',pilot=pilot)
    model = build(f)
    meta = dict(code=code, variant=kind, length=f.L, width=f.W, thresholdWidth=f.threshold, height=f.H,
                floor=f.F, doorWidth=f.D, doors=f.doors)
    if f.door_centres(-1) != f.door_centres(1):
        meta['doorCentres'] = dict(L=f.door_centres(-1), R=f.door_centres(1))
    if pilot:
        meta['interior'] = 'pilot-4060'
    payload = binary(model,meta)
    name = f'{code}-pilot-{kind}.glb' if pilot else f'{code}-{kind}.glb'
    print(f'{name:17} {model.count:6,} triangles   {len(payload)/1e6:.2f} MB', flush=True)
    if model.count > (120000 if f.cab else 100000) or len(payload) > 15000000:
        raise ValueError(f'{name} exceeds model budget')
    (dest/name).write_bytes(payload)
    return name


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('codes', nargs='*', help='Class names, default all')
    parser.add_argument('--out', type=Path)
    parser.add_argument('--pilot-4060',action='store_true',
                        help='Export the early R211A comparison pair separately from the service fleet')
    args = parser.parse_args()
    if args.pilot_4060 and args.codes and args.codes!=['R211A']:
        parser.error('--pilot-4060 selects the R211A only')
    dest = args.out or (ROOT/'artifacts/nyc-4060-pilot' if args.pilot_4060 else OUT)
    dest.mkdir(exist_ok=True, parents=True)
    if args.pilot_4060:
        for kind in ('cab','coach'):
            export('R211A',kind,dest,pilot=True)
        raise SystemExit
    path = dest / 'manifest.json'
    manifest = json.loads(path.read_text()) if path.exists() else {}
    for code in args.codes or FLEET:
        manifest[code] = {k:export(code,k,dest) for k in ('cab','coach')}
    path.write_text(json.dumps(manifest,indent=2)+'\n')
