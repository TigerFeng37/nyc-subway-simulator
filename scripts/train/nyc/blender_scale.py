"""Render measured elevations from the packed fleet review. Use Blender in background mode."""
import bpy
from pathlib import Path
from mathutils import Matrix, Vector

if not bpy.app.background:
    raise RuntimeError("Open the packed review with Blender in background mode")
scene=bpy.context.scene
root=Path(__file__).resolve().parents[3]
rows=(('R188','A Division',10.0),('R179','B Division',5.51),('R46','B Division',1.02))
# Only render the actual textured cab models. Move them using translations
# alone so all three share one projection and coupling datum.
scene.timeline_markers.clear()
for group in scene.collection.children:
    group.hide_render=True
for obj in scene.objects:
    if not obj.get('glb_node'):
        obj.hide_render=True

def flat(name,color):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    tree=mat.node_tree
    emit=tree.nodes.new('ShaderNodeEmission')
    emit.inputs[0].default_value=(*color,1)
    tree.links.new(emit.outputs[0],tree.nodes['Material Output'].inputs['Surface'])
    return mat

paper=flat('Ivory',(.87,.884,.89))
ink=flat('Ink',(.012,.019,.031))
grey=flat('Secondary',(.079,.10,.13))
rule=flat('Guide',(.49,.52,.55))
purple=flat('Flushing',(.30,.038,.36))
blue=flat('8 Avenue',(.0,.112,.53))
yellow=flat('Broadway',(.96,.47,.015))
orientation=Matrix(((0,0,-1),(-1,0,0),(0,1,0))).to_quaternion()

def place(obj,u,v,x,mat):
    scene.collection.objects.link(obj)
    obj.location=(x,-u,v)
    obj.rotation_mode='QUATERNION'
    obj.rotation_quaternion=orientation
    obj.data.materials.append(mat)
    obj.visible_diffuse=obj.visible_glossy=obj.visible_shadow=False

def box(u,v,w,h,mat=rule,x=3.6):
    mesh=bpy.data.meshes.new('Guide')
    mesh.from_pydata([(0,0,0),(w,0,0),(w,h,0),(0,h,0)],[],[(0,1,2,3)])
    place(bpy.data.objects.new('Guide',mesh),u,v,x,mat)

def text(title,u,v,size,mat=ink,right=False):
    font=bpy.data.curves.new('Type','FONT')
    font.body=title
    font.size=size
    font.align_x='RIGHT' if right else 'LEFT'
    place(bpy.data.objects.new(title,font),u,v,3.15,mat)

box(-10,-5,42,30,paper,4)
text('NYC Subway Sim',-4.6,14.42,.69)
text('CAR LENGTHS    /    COMMON SCALE',23.43,14.46,.4,grey,True)
box(-4.6,14.1,28.03,.035,ink)
for tick in range(24):
    if tick%5==0:
        text(str(tick)+' m',tick,.26,.315,grey)
        for i in range(44):
            box(tick,.94+i*.294,.013,.112)
    box(tick,.81,.017,.17 if tick%5==0 else .072,grey)
for (code,division,z),colour in zip(rows,(purple,blue,yellow)):
    group=scene.collection.children[code]
    group.hide_render=False
    for child in group.children:
        child.hide_render=child.name!=code+'-cab'
    anchor=bpy.data.objects[code+'-cab']
    length=anchor['length']
    anchor.hide_render=False
    anchor.location=(0,-length/2,z)
    box(-4.6,z+2.80,.61,.11,colour)
    text(code,-4.6,z+1.91,.94)
    text(division,-4.6,z+1.40,.415,grey)
    text('%.3f m  /  %d ft'%(length,round(length/.3048)),-4.6,z+.78,.404)
    text('%.3f m wide'%anchor['width'],-4.6,z+.31,.329,grey)
    box(0,z-.04,length,.045,grey)
    box(length,z-.07,.022,3.81,rule)
    box(length-.038,z-.075,.10,.105,ink,3.35)

def light(loc,target,w,h,energy):
    dat=bpy.data.lights.new('Softbox','AREA')
    obj=bpy.data.objects.new('Softbox',dat)
    scene.collection.objects.link(obj)
    obj.location=loc
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
    dat.shape='RECTANGLE'
    dat.energy=energy
    dat.size=w
    dat.size_y=h
light((-7,-10,17),(0,-10,5),28,9,2900)
light((-13,-12,5),(0,-12,6),30,1.9,1500)
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.69
data=bpy.data.cameras.new('Side elevations')
cam=bpy.data.objects.new('Side elevations',data)
scene.collection.objects.link(cam)
cam.location=(-40,-9.415,7.6)
cam.rotation_mode='QUATERNION'
cam.rotation_quaternion=orientation
data.type='ORTHO'
data.ortho_scale=29.58
scene.camera=cam
scene.view_settings.view_transform='Standard'
scene.view_settings.look='None'
scene.view_settings.exposure=0
scene.cycles.samples=5
scene.render.resolution_x=2390
scene.render.resolution_y=1240
scene.render.filepath=str(root/'artifacts/NYC-Car-Lengths.png')
bpy.ops.render.render(write_still=True)
