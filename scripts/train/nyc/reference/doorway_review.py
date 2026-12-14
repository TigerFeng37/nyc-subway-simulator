"""Pair the closed-door and open-jamb views from scripts/train/preview.mjs."""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw, PngImagePlugin

from catalog import ART, COLORS, NOTES, ROOT
from profile_review import BLUE, GRAY, INK, PAPER, WHITE, font


def build(source, output):
    specs = json.loads((ROOT/'src/train/dimensions.json').read_text())
    rows = ('R62A','R160','R211A')
    w, h, pad, gap = 1280, 720, 60, 18
    width, top, stride = 2*(w+pad)+gap, 316, h+136
    end, right = width-pad, pad+w+gap
    sheet = Image.new('RGB', (width,top+len(rows)*stride), PAPER)
    draw = ImageDraw.Draw(sheet)

    def label(x,y,value,size,bold=False,color=INK,anchor='ls'):
        draw.text((x,y),value,font=font(size,bold),fill=color,anchor=anchor)

    draw.rectangle((0,0,width,222),INK)
    draw.rectangle((pad,26,end,32),WHITE)
    label(pad,82,'NYC Subway Sim     /     Rolling stock',36,True,WHITE)
    label(pad,181,'Passenger doorways',88,True,WHITE)
    label(end,177,'A and B divisions',38,True,WHITE,'rs')
    label(pad,286,'Exterior   /   First door pair closed',42,True)
    label(right,286,'Interior   /   Second door pair open',42,True,BLUE)

    for i,code in enumerate(rows):
        y = top+i*stride
        for x,view in ((pad,'doorway'),(right,'jamb')):
            path = source/f'{code}-{view}.png'
            with Image.open(path) as im:
                if im.width*9 != im.height*16:
                    raise ValueError(f'Expected a 16:9 frame at {path}')
                sheet.paste(im.resize((w,h),Image.Resampling.LANCZOS),(x,y))

        car = specs['profiles'][specs['series'][code]]
        route = NOTES[code][0]
        color = '#'+COLORS[route]
        division = 'A' if code=='R62A' else 'B'
        line = y+h+62
        draw.ellipse((pad,line-37,pad+74,line+37),fill=color)
        label(pad+37,line+19,route,54,True,WHITE,'ms')
        label(pad+100,line+20,code,58,True)
        label(pad+382,line+14,f"{division} Division    /    {len(car['doors'])} door pairs per side",38,False,GRAY)

        # One scale for all three dimension lines, independent of lens and framing.
        mm = round(car['doorWidth']*1000)
        inches = round(mm/25.4)
        label(right,line+14,'Clear opening',38,True)
        mid = (right+end)//2+146
        for sign in (-1,1):
            x = mid+sign*inches*8
            draw.line((x,line,mid+sign*218,line),INK,4)
            draw.line((x,line-19,x,line+19),INK,4)
        label(mid,line+14,f'{inches} in   /   {mm:,} mm',39,True,INK,'ms')
        if i+1<len(rows):
            draw.line((pad,y+stride-18,end,y+stride-18),'#aeb6bd',2)

    metadata = PngImagePlugin.PngInfo()
    metadata.add_itxt('Title','NYC Subway Sim — Passenger doorways — R62A, R160, R211A')
    output.parent.mkdir(parents=True,exist_ok=True)
    sheet.save(output,pnginfo=metadata)
    print(output)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source',type=Path,default=ART/'nyc-fleet')
    parser.add_argument('--output',type=Path,default=ART/'NYC-Doorways.png')
    args = parser.parse_args()
    build(args.source,args.output)
