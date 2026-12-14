"""Render train-picker artwork or inspection views from NYC-SMEE-Review.blend.

Use Blender in background mode. Rendering leaves the source file unchanged.
The default output is a staging folder under artifacts.
"""
from argparse import ArgumentParser
from math import sin, cos
from pathlib import Path
import sys

import bpy
from mathutils import Vector

sys.path.insert(0,str(Path(__file__).resolve().parent))
from blender_fleet import SMEE, ROOT


def device(scene,name):
    if name=='CPU':
        scene.cycles.device='CPU'
        return
    prefs=bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type=name
    prefs.refresh_devices()
    for d in prefs.devices:
        d.use=d.type==name
    if not any(d.use for d in prefs.devices):
        raise RuntimeError(f'No {name} device available')
    scene.cycles.device='GPU'


def nose(cam,x):
    # Platform-height, three-quarter view. Both the arch and the projection
    # of the anti-climber can be compared at the same angle across series.
    cam.location=(x-2.656,3.29,2.449)
    yaw,pitch=.42511,-.076
    d=Vector((sin(yaw)*cos(pitch),-cos(yaw)*cos(pitch),sin(pitch)))
    cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    cam.data.lens=25.5
    cam.data.shift_x=.039


def card(cam,x):
    cam.location=(x-5.24,7.72,2.59)
    cam.rotation_euler=(Vector((x+.12,-3.65,1.58))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=38.5


def render():
    if not bpy.app.background:
        raise RuntimeError('Use a separate background Blender process')
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--view',choices=['cards','nose','review'],default='cards')
    parser.add_argument('--out',type=Path)
    parser.add_argument('--samples',type=int,default=40)
    parser.add_argument('--width',type=int)
    parser.add_argument('--device',default='CPU')
    parser.add_argument('cars',nargs='*')
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    codes=args.cars or SMEE
    if set(codes)-set(SMEE):
        parser.error('Expected a series in '+', '.join(SMEE))
    s=bpy.context.scene
    if 'SMEE' not in s.name or len(s.timeline_markers)!=25:
        raise RuntimeError('Load NYC-SMEE-Review.blend first')
    device(s,args.device)
    out=(args.out or ROOT/'artifacts'/('nyc-smee-'+args.view)).expanduser().resolve()
    out.mkdir(exist_ok=True,parents=True)
    cards=args.view=='cards'
    original={'cards':(1490,864),'nose':(1792,1008),'review':(1680,1000)}
    w,h=original[args.view]
    s.render.resolution_x=args.width or w
    s.render.resolution_y=round(h*s.render.resolution_x/w)
    s.render.resolution_percentage=100
    s.render.use_persistent_data=True
    s.render.image_settings.file_format='WEBP' if cards else 'PNG'
    s.render.image_settings.color_mode='RGB'
    s.render.image_settings.quality=91
    s.cycles.samples=args.samples
    s.cycles.adaptive_threshold=.012
    keys={'R62':'H','R62A':'Mb','R46':'R46','R68':'Z','R68A':'R68A'}
    if args.view=='nose':
        s.view_settings.exposure=-.69
        for ob in s.objects:
            if ob.type=='LIGHT' and 'diffuser' not in ob.name:
                ob.data.energy*=.71
    for code in codes:
        first=SMEE.index(code)*5+1
        x=bpy.data.objects[code+'-cab'].location.x
        for frame in range(first,first+(5 if args.view=='review' else 1)):
            s.frame_set(frame)
            if cards:
                card(s.camera,x)
                path=keys[code]+'.webp'
            elif args.view=='nose':
                nose(s.camera,x)
                path=code+'-nose.png'
            else:
                path=code+'-'+s.camera.name.split('/')[-1].strip().lower()+'.png'
            s.render.filepath=str(out/path)
            bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    render()
