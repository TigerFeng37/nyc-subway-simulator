"""Two B Division contact sheets from matching scripts/train/preview.mjs exports.

Run with Python 3 and Pillow. Supply --before with the old previews. The revised views and output default to the project artifacts.
The model frames use fixed sensor crops. Only the reference photos are resized.
"""
import argparse
from filecmp import cmp
from functools import lru_cache
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageCms, ImageDraw, ImageFont, PngImagePlugin

from catalog import ART, PHOTOS, license_info, photo, photo_path

# Crops of the first photo in the comparison, in the original JPEG coordinate
# system. The two model columns always use the exact same, unscaled pixel grid.
ROWS = {
    #            Head-on detail      Three-quarter context
    'R46':   ((365, 177, 775), (0, 154, 1280)),
    'R68A':  ((640, 216, 625), (44, 100, 1216)),
    'R143':  ((277, 270, 490), (209, 173, 1056)),
    'R160A': (( 21, 298, 522), (0, 173, 1232)),
    'R179':  ((785, 240, 442), (80,  24, 1200)),
    'R211A': ((  0,   0, 884), (0,    0, 1280)),
}
VIEWS = [
    ('front', 'Cab fronts', (312, 0, 968, 656), '34°'),
    ('exterior', 'Three-quarter views', (128, 20, 1184, 680), '33°'),
]
INK, WHITE, PAPER, GRAY, BLUE = '#101418', '#ffffff', '#f7f7f4', '#454d55', '#004da8'


@lru_cache(None)
def font(size, bold):
    face = Path('/System/Library/Fonts/HelveticaNeue.ttc')
    if face.exists():
        return ImageFont.truetype(str(face), size, index=int(bold))
    return ImageFont.truetype('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf', size)


def reference(path, crop, w, h):
    x, y, width = crop
    area = (x, y, x+width, y+round(width*h/w))
    with Image.open(path) as image:
        if area[2] > image.width or area[3] > image.height:
            raise ValueError(f'Expected the original comparison photo at {path}')
        detail = image.crop(area)
        # The R143 JPEG carries a BRG profile. Preserve its intended colors.
        if icc := image.info.get('icc_profile'):
            detail = ImageCms.profileToProfile(detail, ImageCms.ImageCmsProfile(BytesIO(icc)),
                                               ImageCms.createProfile('sRGB'))
        return detail.resize((w,h), Image.Resampling.LANCZOS)


def review(args, index, view, title, crop, fov):
    w, h = crop[2]-crop[0], crop[3]-crop[1]
    pad, gap, top, stride = 60, 18, 310, h+132
    width, footer = pad*2+3*w+gap*2, top+len(ROWS)*stride
    page = Image.new('RGB', (width, footer+152), PAPER)
    draw = ImageDraw.Draw(page)
    cols = [pad+i*(w+gap) for i in range(3)]
    end = width-pad

    def label(x,y,value,size,bold=False,color=INK,right=False):
        draw.text((x,y), value, font=font(size,bold), fill=color, anchor='rs' if right else 'ls')

    draw.rectangle((0,0,width,222), INK)
    draw.rectangle((pad,26,end,32), WHITE)
    label(pad,82,'NYC Subway Sim     /     B Division',36,True,WHITE)
    label(end,82,f'0{index+1}    /    02',32,True,WHITE,True)
    label(pad,181,title,88,True,WHITE)
    label(end,177,f'Source camera   /   {fov} vertical field of view',31,False,WHITE,True)
    for x, heading in zip(cols, ('Photograph','Before','After')):
        label(x,285,heading,40,True,BLUE if heading=='After' else INK)

    metadata = PngImagePlugin.PngInfo()
    metadata.add_itxt('Title', f'NYC Subway Sim — B Division — {title}')
    for i,(code,crops) in enumerate(ROWS.items()):
        y = top+i*stride
        p = photo(PHOTOS[code][0])
        rights, license_url = license_info(p['license'])
        page.paste(reference(photo_path(p),crops[index],w,h), (pad,y))
        pair = [folder/f'{code}-{view}.png' for folder in (args.before,args.after)]
        if cmp(*pair, shallow=False):
            print(f'Unchanged render: {pair[1]}')
        for path,x in zip(pair,cols[1:]):
            with Image.open(path) as model:
                if model.size != (1280,720):
                    raise ValueError(f'Expected a 1280 × 720 preview at {path}')
                page.paste(model.crop(crop),(x,y))
        label(pad,y+h+59,code,54,True)
        label(pad+242,y+h+48,f"{p['label']}    /    {p['author']}    /    {rights}",32,True)
        label(pad+242,y+h+86,'commons.wikimedia.org/wiki/File:'+p['filename'],25,False,GRAY)
        label(end,y+h+48,license_url,25,False,GRAY,True)
        draw.line((pad,y+h+111,end,y+h+111),'#aeb6bd',2)
        metadata.add_itxt(code, f"{p['filename']} by {p['author']} — {p['url']} — "
                                f"cropped and resized under {rights} — {license_url}")

    label(pad,footer+42,'The two renders share a camera position and crop. Photographs vary in angle, scale and service.',33,True)
    label(pad,footer+98,'Photos are cropped and resized from Wikimedia Commons. Each detail retains its listed license.',29,False,GRAY)
    output = args.out/f'NYC-B-Division-{view}.png'
    page.save(output,pnginfo=metadata)
    print(output)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--before',type=Path,required=True,help='Pre-revision preview directory')
    parser.add_argument('--after',type=Path,default=ART/'nyc-fleet')
    parser.add_argument('--out',type=Path,default=ART)
    args = parser.parse_args()
    args.out.mkdir(parents=True,exist_ok=True)
    for index, params in enumerate(VIEWS):
        review(args,index,*params)
