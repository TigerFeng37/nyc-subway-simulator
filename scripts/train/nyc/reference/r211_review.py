"""Lay out twelve R211 model views from the Three.js preview run."""
from PIL import Image, ImageDraw

from catalog import ART
from profile_review import BLUE, GRAY, INK, PAPER, WHITE, font


VIEWS = (
    ('R211A', 'exterior', 'Molded cab and sloping sides'),
    ('R211A', 'saloon', 'Benches and five-rail dividers'),
    ('R211S', 'bonnet', 'Bonnet, steps and storm door'),
    ('R211A', 'coupled', 'Cables between closed ends'),
    ('R211A', 'front', 'Cab arch and swept glass'),
    ('R211T', 'hvac', 'Display in the HVAC housing'),
    ('R211S', 'roof', 'Ribbed roof and HVAC covers'),
    ('R211S', 'cab', 'Operator desk'),
    ('R211A', 'doorway', 'Cab-end doors and window height'),
    ('R211A', 'jamb', 'Open doorway and interior indicators'),
    ('R211A', 'end', 'Closed coach end'),
    ('R211T', 'gangway', 'Open passage between coaches'),
)


def build():
    w, h, pad, gap, top = 1280, 720, 60, 28, 268
    width = 2*(w+pad)+gap
    stride = h+116
    sheet = Image.new('RGB', (width, top+((len(VIEWS)+1)//2)*stride), PAPER)
    draw = ImageDraw.Draw(sheet)
    draw.rectangle((0,0,width,222), INK)
    draw.rectangle((pad,26,width-pad,32), WHITE)
    draw.text((pad,82), 'NYC Subway Sim     /     Rolling stock', WHITE, font(36,True), anchor='ls')
    draw.text((pad,181), 'R211 body and interior', WHITE, font(88,True), anchor='ls')
    draw.text((width-pad,177), 'R211A     /     R211S     /     R211T', WHITE, font(38,True), anchor='rs')

    for i,(code,view,caption) in enumerate(VIEWS):
        x, y = pad+(i%2)*(w+gap), top+(i//2)*stride
        path = ART/'nyc-fleet'/f'{code}-{view}.png'
        with Image.open(path) as im:
            if im.width*9 != im.height*16:
                raise ValueError(f'Expected a 16:9 frame at {path}')
            sheet.paste(im.resize((w,h),Image.Resampling.LANCZOS),(x,y))
        draw.text((x,y+h+64),code,BLUE,font(42,True),anchor='ls')
        draw.text((x+192,y+h+64),caption,GRAY,font(42,False),anchor='ls')

    output = ART/'NYC-R211.png'
    sheet.save(output)
    print(output)


if __name__ == '__main__':
    build()
