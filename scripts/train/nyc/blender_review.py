"""Build a separate, packed review scene from the blank cab/coach fleet.

Use Blender background mode with the blank fleet already loaded. For just
the five SMEE series, start with an empty background session and append
-- --smee [--out file.blend]. That path imports directly from TRAIN_MODELS
or public/models/trains and needs no intermediate Blender file.
"""
import bpy
import os
from math import cos, pi, sin
from mathutils import Vector
from pathlib import Path
import sys
if not bpy.app.background:
    raise RuntimeError('Use a fresh Blender process in background mode')
sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_fleet import ROOT as root, SMEE, assemble, options, save
from ceiling import liner_height
from lettered import MEDIA
from generate import spec
from mesh import LIGHTING
from smee_ceiling import low

args=options('Review')
signs=Path(os.environ.get('TRAIN_SIGNS',root/'artifacts/nyc-review-signs')).expanduser().resolve()
if not signs.is_dir():
    raise RuntimeError('Run review_signs.py first')
s=assemble(True) if args.smee else bpy.context.scene
classes=SMEE if args.smee else [
    'R211T','R211A','R211S','R160','R143','R188','R142A','R142','R68','R62A','R62',
    'R46','R68A','R160A','R160B','R179']
assert set(s.collection.children.keys())==set(classes)
assert sum(1 for o in s.objects if o.type=='EMPTY')==2*len(classes)
print("SCENE",len(s.objects),len(bpy.data.materials),len(bpy.data.images))
cache={}

def insert(ob,key,code):
    """Use the UVs of the exported geometry, including curved substrates."""
    path={**{k:signs/(k+'.png') for k in MEDIA},
          'rider_map_screen':signs/'rider_map.png',
          'ad_cove':root/'public/art/car-ads.png',
          'ad_poster':root/'public/art/posters.png',
          'rider_guide':signs/(code+'-rider_guide.png'),
          'rider_map':signs/'rider_map.png',
          'rider_notices':signs/(code+'-rider_notices.png'),
          'door':signs/'door_notices.png',
          'storm_notices':signs/'door_notices.png',
          'ntt_cab_labels':signs/(code+'-ntt_cab_labels.png'),
          'ntt_placards':signs/(code+'-ntt_placards.png'),
          'smee_placards':signs/'smee_placards.png'}[key]
    if not path.exists():
        return
    digital=key.startswith('ad_screen') or key=='rider_map_screen'
    handle=(path,digital)
    if handle not in cache:
        mat=bpy.data.materials.new(name=path.stem+(' LCD' if digital else ''))
        tree=mat.node_tree
        img=tree.nodes.new('ShaderNodeTexImage')
        img.image=bpy.data.images.load(str(path),check_existing=True)
        if not img.image.packed_file:
            img.image.pack()
        img.extension='EXTEND'
        bs=tree.nodes['Principled BSDF']
        bs.inputs['Roughness'].default_value=.33 if digital else .60
        tree.links.new(img.outputs['Color'],bs.inputs['Base Color'])
        if digital:
            tree.links.new(img.outputs['Color'],bs.inputs['Emission Color'])
            bs.inputs['Emission Strength'].default_value=.42
        cache[handle]=mat
    if key!='door':
        ob.data.materials[0]=cache[handle]
        return
    # The safety icons share the paint primitive with the two text fields.
    # Only faces carrying actual decal UVs receive the sample lettering.
    mesh=ob.data
    paint=next(i for i,m in enumerate(mesh.materials) if m.get('glb_material',m.name)=='paint')
    labels=[p for p in mesh.polygons if p.material_index==paint and
            mesh.uv_layers.active.data[p.loop_start].uv.x>0]
    assert len(labels)==4,ob.name
    mesh.materials.append(cache[handle])
    for poly in labels:
        poly.material_index=len(mesh.materials)-1

def screen(ob,code):
    key=ob.get('glb_node','').split('.')[0]
    if (key in ('rider_notices','sign_car_number')
            and ob.parent and ob.parent.get('variant')=='coach'):
        code+='-coach'
    if key=='mta_roundel':
        # The GLB already carries the curved rim and perspective lettering
        # as two vertex colors. Keep the native paint under studio lights.
        assert ob.data.color_attributes and ob.data.uv_layers.active
        return
    if key.startswith('door_'):
        return insert(ob,'door',code)
    if key in MEDIA or key in ('ad_cove','ad_poster','rider_map','rider_guide','rider_notices','storm_notices','smee_placards','ntt_placards','ntt_cab_labels'):
        return insert(ob,key,code)
    path=signs/(code+'-'+key+'.png')
    if not path.exists():return
    if path not in cache:
        mat=bpy.data.materials.new(name=path.stem)
        tree=mat.node_tree
        img=tree.nodes.new('ShaderNodeTexImage')
        img.image=bpy.data.images.load(str(path))
        img.image.pack()
        img.extension='EXTEND'
        emitter=tree.nodes.new('ShaderNodeEmission')
        fixed=code.startswith(('R62','R142','R143','R188'))
        printed=(fixed and key in ('display_door','strip_map') or key=='sign_car_number'
                 or key.startswith('sign_') and code.startswith(('R6','R46')))
        emitter.inputs['Strength'].default_value=.74 if printed else 2.3 if key=='sign_front_route' else 1.6
        if key=='sign_front_route' and code not in ['R46','R62','R62A','R68','R68A'] and not code.startswith('R211'):
            emitter.inputs['Strength'].default_value=4.5
        tree.links.new(img.outputs['Color'],emitter.inputs['Color'])
        output=emitter.outputs[0]
        if key in ('sign_front_route','sign_end_route') and (code in SMEE or code.startswith('R211')):
            # Expose the roll cloth or the black R211 glass around the badge.
            emitter.inputs['Strength'].default_value=2.15
            mix=tree.nodes.new('ShaderNodeMixShader')
            clear=tree.nodes.new('ShaderNodeBsdfTransparent')
            tree.links.new(img.outputs['Alpha'],mix.inputs[0])
            tree.links.new(clear.outputs[0],mix.inputs[1])
            tree.links.new(output,mix.inputs[2])
            output=mix.outputs[0]
        tree.links.new(output,tree.nodes['Material Output'].inputs['Surface'])
        cache[path]=mat
    ob.data.materials[0]=cache[path]
params={}
pitch=11.4 if args.smee else 8.35
for group in s.collection.children:
    for ob in group.all_objects:
        if ob.type=='EMPTY':
            ob.location.x=(classes.index(group.name)-(len(classes)-1)/2)*pitch
            params[group.name]=ob['length'],ob['width'],ob['floor'],ob.location.x
        if ob.type=='MESH':
            screen(ob,group.name)
            if ob.get('glb_node')=='lamp_head' and group.name in SMEE:
                # Only the glass domes, not the saloon tubes, get the
                # warmer, more intense light of an active sealed beam.
                if 'headlight' not in cache:
                    head=ob.data.materials[0].copy()
                    head.name='SMEE headlamps'
                    shader=head.node_tree.nodes['Principled BSDF']
                    shader.inputs['Emission Color'].default_value=(1,.80,.51,1)
                    shader.inputs['Emission Strength'].default_value=8
                    cache['headlight']=head
                ob.data.materials[0]=cache['headlight']
            if ob.get('glb_node','').startswith('indicator_inner_'):
                mat=bpy.data.materials.get('Closed door jamb')
                if mat is None:
                    mat=bpy.data.materials.new('Closed door jamb')
                    bs=mat.node_tree.nodes.get('Principled BSDF')
                    bs.inputs['Base Color'].default_value=(.028,.034,.037,1)
                ob.data.materials[0]=mat
def look(obj,focus):
    obj.rotation_euler=(Vector(focus)-obj.location).to_track_quat('-Z','Y').to_euler()
def box(pos,dimensions,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    r=bpy.context.object
    r.dimensions=dimensions
    r.data.materials.append(mat)
    return r
def surf(name,color,metal=0,rough=.5):
    m=bpy.data.materials.new(name)
    node=m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*color,1)
    node.inputs['Metallic'].default_value=metal
    node.inputs['Roughness'].default_value=rough
    return m
def softbox(loc,aim,power,w,h,color):
    bpy.ops.object.light_add(type='AREA',location=loc)
    ob=bpy.context.object
    ob.data.shape='RECTANGLE'
    ob.data.size=w
    ob.data.size_y=h
    ob.data.color=color
    ob.data.energy=power
    look(ob,aim)
    return ob

def track_parts(name,pieces,mat,bevel):
    """Batch repeated solids by finish, with editable edge bevels."""
    vertices,faces=[],[]
    for x,y,z,w,d,h in pieces:
        first=len(vertices)
        vertices.extend((x+a*w/2,y+b*d/2,z+c*h/2)
                        for a in (-1,1) for b in (-1,1) for c in (-1,1))
        for indices in ((0,1,3,2),(4,6,7,5),(0,4,5,1),
                        (2,3,7,6),(0,2,6,4),(1,5,7,3)):
            faces.append(tuple(first+i for i in indices))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.materials.append(mat)
    obj=bpy.data.objects.new(name,mesh)
    s.collection.objects.link(obj)
    edge=obj.modifiers.new('Rolled edge','BEVEL')
    edge.width=bevel
    edge.segments=2

def smee_track(code,x):
    rails=(x-.754,x+.754)
    ties=[.63*i for i in range(-101,59)]
    track_parts(code+' / sleepers',[(x,y,-.229,2.39,.22,.118) for y in ties],sleeper,.009)
    track_parts(code+' / sole plates',[(u,y,-.166,.254,.179,.008) for y in ties for u in rails],web,.002)
    track_parts(code+' / rail profile',[(u,-13.5,z,w,101,h) for u in rails
                for z,w,h in ((-.148,.14,.028),(-.083,.021,.109))],web,.003)
    track_parts(code+' / running surfaces',[(u,-13.5,-.016,.074,101,.032) for u in rails],rail,.006)
    # Two curved background sweeps keep the other classes out of frame.
    # The open top admits skylight between the reflection strips.
    vertices,faces=[],[]
    for side in (-1,1):
        edge=x+side*(pitch/2-.01)
        profile=[(edge-side*1.25*(1-sin(a*pi/32)),-.288+1.25*(1-cos(a*pi/32))) for a in range(17)]
        for i,(u,z) in enumerate(profile+[(edge,26)]):
            j=len(vertices)
            vertices.extend(((u,-65,z),(u,38,z)))
            if i:
                faces.append((j-2,j,j+1,j-1) if side>0 else (j-2,j-1,j+1,j))
    mesh=bpy.data.meshes.new(code+' / studio sweeps')
    mesh.from_pydata(vertices,[],faces)
    for poly in mesh.polygons:
        poly.use_smooth=True
    mesh.materials.append(backdrop)
    s.collection.objects.link(bpy.data.objects.new(mesh.name,mesh))

def smee_lights(code,x,L):
    # Long strip reflections expose the rolled waist and stainless grain.
    # A high side key opens the roof, with a softer fill by the storm door.
    softbox((x-3.55,1.7,7.25),(x,-2.7,1.5),815,5.5,4.4,(1,.961,.902))
    softbox((x+3.37,-4,6.33),(x,-2.5,2.1),760,7.1,3.6,(.78,.887,1))
    # Keep the reflection of the fill above the quarter glass. A low
    # broad source washes out the black cloth beneath the route bullet.
    softbox((x+.3,5.8,6.26),(x,0,4.5),390,3.5,3.2,(.92,.962,1))
    softbox((x-4,-4,.84),(x,-4,.83),131,8.3,.46,(.91,.946,1))
    softbox((x,-36,8.6),(x,-36,0),2340,7.1,34,(.85,.92,1))
    for side in (-1,1):
        softbox((x+4.5*side,-8.5,3.2),(x,-8.5,1.7),315,19,1.2,(.90,.952,1))
        softbox((x+3.5*side,-L,7.5),(x,-L,2.1),1420,18,5,(.81,.89,1))

# Keep stage equipment separate from the asset collections.
stage=bpy.data.collections.new('Review studio')
s.collection.children.link(stage)
views=bpy.data.collections.new('Viewpoints')
stage.children.link(views)
before=set(s.objects)
s.name='NYC SMEE   /   Review' if args.smee else 'NYC Subway Sim   /   Review'
s.world=bpy.data.worlds.new('Studio')
world=s.world.node_tree.nodes['Background']
world.inputs['Color'].default_value=(.45,.57,.72,1)
world.inputs['Strength'].default_value=.29 if args.smee else .19
bpy.ops.mesh.primitive_plane_add(size=10000,location=(0,0,-.288 if args.smee else -.162))
backdrop=surf('Studio',(.028,.037,.049),rough=.72) if args.smee else surf('Concrete',(.059,.069,.081))
bpy.context.object.data.materials.append(backdrop)
if args.smee:
    sleeper=surf('Sleepers',(.093,.093,.086),rough=.75)
    bpy.context.object.name='Studio floor'
    for y in (-64,37):
        box((0,y,12.5),(70,.08,27),backdrop).name='Backdrop'
    for ob in set(s.objects)-before:
        s.collection.objects.unlink(ob)
        stage.objects.link(ob)
    before=set(s.objects)
else:
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=132,depth=40,location=(0,0,16))
    bpy.context.object.data.materials.append(backdrop)
rail=surf('Rail',(.235,.247,.26),.82,.28)
web=surf('Web',(.11,.092,.083),.62,.41)
for code in classes:
    L,W,F,x=params[code]
    car=spec(code,True)
    liner=low(car) if code in SMEE else liner_height(car)
    target=stage
    if args.smee:
        target=bpy.data.collections.new(code+' / Studio')
        stage.children.link(target)
        smee_track(code,x)
        smee_lights(code,x,L)
    for sign in (-1,1):
        if not args.smee:
            for z,width,depth,mat in [(-.016,.074,.032,rail),(-.083,.021,.109,web),(-.148,.14,.028,web)]:
                box((x+sign*.754,-10,z),(width,105,depth),mat)
        profile=LIGHTING[code]
        tone=profile['tint']
        for mid in (-1.5*L,-.5*L):
            u=x+sign*(W/2-.407)
            # Lower the source past the NTT rack returns so it illuminates
            # the seats as well as the ceiling. Use the same colour and
            # within-family brightness ratios as the simulator.
            clearance,watts=(.076,8.52) if code in SMEE else (.136,20.6)
            lamp=softbox((u,mid,F+liner-clearance),(u,mid,F),L*watts*profile['bounce'],
                         .142,L-(.57 if args.smee else 1.6),tone)
            lamp.name=code+' / diffuser'
    if not args.smee:
        softbox((x-3.1,-6,7.6),(x,-4,2),930,5,11,(.9,.95,1))
        softbox((x+2.5,5,8.1),(x,0,1.8),620,6,3,(1,.95,.89))
        softbox((x-3,-23,8),(x,-19,2),1100,7,15,(.77,.85,1))
    softbox((x+.26,-1.171,F+1.932),(x+.71,-.68,F+.912),9,.6,.22,(1,.91,.81))
    for ob in set(s.objects)-before:
        for coll in list(ob.users_collection):
            coll.objects.unlink(ob)
        target.objects.link(ob)
    before=set(s.objects)

def safety_glass(mat):
    """One thin pane. Fresnel increases symmetrically at grazing angles.

    Keep the roll cloth black behind the glass. A thin transparent sheet
    carries a neutral reflection without bending the ray a second time.
    """
    tree=mat.node_tree
    def node(kind,x,y):
        q=tree.nodes.new('ShaderNode'+kind)
        q.location=(x,y)
        return q
    tree.nodes.clear()
    weight=node('LayerWeight',-730,390)
    power=node('Math',-540,390)
    power.operation='POWER'
    power.inputs[1].default_value=5
    tree.links.new(weight.outputs['Facing'],power.inputs[0])
    reflect=node('Math',-360,390)
    reflect.operation='MULTIPLY_ADD'
    reflect.inputs[1].default_value=.90
    reflect.inputs[2].default_value=.045
    tree.links.new(power.outputs[0],reflect.inputs[0])
    clear=node('BsdfTransparent',-360,50)
    clear.inputs[0].default_value=(.838,.88,.879,1)
    glint=node('BsdfAnisotropic',-360,-115)
    glint.inputs['Roughness'].default_value=.105
    mix=node('MixShader',-80,165)
    for i,q in enumerate((reflect,clear,glint)):
        tree.links.new(q.outputs[0],mix.inputs[i])
    tree.links.new(mix.outputs[0],node('OutputMaterial',150,165).inputs['Surface'])


for mat in bpy.data.materials:
    if mat.name=='SMEE tinted glass':
        safety_glass(mat)
    if mat.get('glb_material',mat.name)=='light' and mat!=cache.get('headlight'):
        # Blender imports the KHR emissive strength from each GLB. Scale
        # all diffusers for the review's exposure, retaining their ratios.
        mat.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value*=2.0
s.render.engine='CYCLES'
s.cycles.samples=32
s.cycles.use_denoising=True
s.cycles.max_bounces=5
s.cycles.transparent_max_bounces=8
s.cycles.sample_clamp_indirect=4
s.render.resolution_x=1680
s.render.resolution_y=1000
s.render.resolution_percentage=100
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=-.22
s.frame_start=1

def camera(code, label, pos, aim, lens):
    i=len(s.timeline_markers)+1
    name=f'{i:02d}   {code}   /   {label}'
    data=bpy.data.cameras.new(name)
    cam=bpy.data.objects.new(name,data)
    views.objects.link(cam)
    cam.location=pos
    cam.data.lens=lens
    cam.data.clip_start=.012
    cam.data.passepartout_alpha=1
    look(cam,aim)
    marker=s.timeline_markers.new(name,frame=i)
    marker.camera=cam
    if i==1:
        s.camera=cam

def car_views(code):
    L,W,F,x=params[code]
    if args.smee:
        camera(code,'Exterior',(x-5.25,5.76,2.54),(x,-3.28,1.56),37.5)
        camera(code,'Front',(x+.68,6.68,1.94),(x,-.24,1.77),34.8)
    else:
        camera(code,'Exterior',(x-5.4,6.6,2.58),(x,-2.93,1.69),34.5)
    camera(code,'Aisle',(x+.185,-2*L+1.37,F+1.391),(x-.045,-2*L+8,F+1.158),18)
    camera(code,'Seats',(x-.56,-1.5*L-2.13,F+1.348),(x+.85,-1.5*L+.15,F+1.04),19.8)
    driver=W*.5-.51
    if args.smee:
        camera(code,'Desk',(x+driver-.134,-1.235,F+1.49),(x+driver+.008,-.43,F+.983),19.75)
    else:
        camera(code,'Desk',(x+driver-.11,-1.235,F+1.52),(x+driver,-.39,F+.995),17)
    if code=='R211T':
        camera(code,'Passage',(x-.345,-L-2.89,F+1.343),(x+.094,-L+3,F+1.12),17.5)

if args.smee:
    for code in classes:
        car_views(code)
else:
    # Preserve the established frame numbers of the full-fleet review.
    for code in classes[:11]:
        car_views(code)
    L,W,F,x=params['R211T']
    camera('R211T','Accessible',(x+.64,-1.5*L+5.28,F+1.44),
           (x-1.11,-1.5*L+5.79,F+.891),17)
    L,W,F,x=params['R160']
    camera('R160','Vestibule',(x+.60,-1.5*L-2.53,F+1.385),
           (x-1.39,-1.5*L-2.16,F+1.121),15.8)
    L,W,F,x=params['R142']
    camera('R142','Bulkhead',(x+.28,-3.62,F+1.455),
           (x-.32,-1.48,F+1.078),19)
    for code in classes[11:]:
        car_views(code)
    L,W,F,x=params['R211A']
    camera('R211A','Perches',(x,-L/2-7.07,F+1.17),
           (x,-L+.12,F+.90),8.9)
    L,W,F,x=params['R211S']
    camera('R211S','Ledge',(x+.15,-1.5*L-7.24,F+1.30),
           (x-1.30,-1.5*L-8.27,F+.94),15.7)

def passenger_views(code):
    # Sample the first physical quad after import. Wall inserts share a
    # single atlas across both sides, so the object origin is not its centre.
    nodes={o.get('glb_node'):o for o in s.collection.children[code].all_objects
           if o.type=='MESH' and o.parent and o.parent.get('variant')=='coach'}
    def first(key):
        obj=nodes[key]
        g=obj.data
        corners=[obj.matrix_world @ g.vertices[i].co for i in g.polygons[0].vertices]
        mid=(corners[0]+corners[2])*.5
        normal=(obj.matrix_world.to_3x3() @ g.polygons[0].normal).normalized()
        return mid,normal,(corners[1]-corners[0]).length
    def detail(title,mid,normal,span,depth):
        camera(code,title,mid+normal*depth,mid,36*depth/span)

    if 'display_door' in nodes:
        mid,normal,width=first('display_door')
        if 'strip_map' in nodes:
            left,_,_=first('strip_map')
            mid=mid.lerp(left,.25)
        hood=code.startswith('R62')
        lcd=code.startswith('R211')
        detail('Route board',mid,normal,1.62 if hood else 1.80 if lcd else 2.27,
               .30 if hood else .88 if lcd else .259 if code=='R179' else .30)
    else:
        mid,normal,width=first('rider_map')
        detail('System map',mid,normal,1.48,.91)

    for key,label in [('display_ad','LED matrix'),('ad_screen','Window LCD'),
                      ('rider_art','Art card'),('rider_art_short','Art card'),
                      ('sign_side_destination_in','Inside sign')]:
        if key in nodes:
            mid,normal,width=first(key)
            detail(label,mid,normal,width*1.23,.306)
            break
    else:
        raise ValueError('Missing inward display on '+code)

# Keep frames 1 to 70 and all SMEE-only presets in their original order.
bpy.context.view_layer.update()
for code in classes:
    passenger_views(code)

def window_view(code,armrest=False):
    # The coach lies behind the cab car, along Blender's negative Y.
    # Aim diagonally at an unobstructed upper sash. The R211 end bay
    # shows the rolled return and the partition beside the last door.
    f=spec(code,False)
    L,W,F,x=params[code]
    side=-1 if len(f.doors)==3 or f.new else 1
    row=f.door_centres(side)
    bay=row[-2:] if f.new else row[:2]
    mid=-1.5*L-sum(bay)/2
    def seat(depth,height,offset):
        return x+side*depth,mid-side*offset,F+height
    if armrest:
        camera(code,'Armrest',seat(.575,.904,.789),seat(f.inner-.007,.688,.370),28.8)
    elif f.old and L>22:
        camera(code,'Window and seats',seat(-.12,1.105,1.22),seat(1.063,.951,.101),18.6)
    else:
        camera(code,'Window recess',seat(f.inner-1.066,1.395,1.02),
               seat(f.inner-.112,1.258,-.16),16.8)

for code in classes:
    window_view(code)
for code in ('R46','R68','R68A'):
    window_view(code,True)

s.frame_end=len(s.timeline_markers)
s.frame_set(1)
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=None
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.overlay.show_overlays=False
            v.camera=s.camera
            v.region_3d.view_perspective='CAMERA'
            v.region_3d.view_camera_zoom=9
            v.shading.type='MATERIAL'
            v.shading.use_scene_lights=True
            v.shading.use_scene_world=True
s.render.filepath='//NYC-SMEE-Review.png' if args.smee else '//NYC-Review.png'
for image in bpy.data.images:
    if image.source=='FILE':
        assert image.packed_file,image.name
save(args.out)
