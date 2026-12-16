import * as T from 'three'
import type {Train,TrainSpec} from '../train/index.ts'
import {carFrame} from '../train/saloon-lighting.ts'
import type {Surfaces} from './materials.ts'
import type {CityHorizon} from './city-horizon.ts'
import {projectedReflection,type RailReflection} from './rail-reflection.ts'
import {saloonShader,type SaloonProbe} from './saloon-probe.ts'
import {brushedMetal} from './surface-finish.ts'

const coated=new WeakSet<T.Material>()
const uniforms=`
  uniform sampler2D carSide,carEnd;
  uniform mat4 sideView,endView;
  uniform vec3 sideAxis,endAxis;
  uniform float sidePlane,endPlane;
  uniform bool hasSide,hasEnd,isR211;
  uniform vec4 shellBounds;
  uniform sampler2D carGrain;
`

// Local panel coordinates stay attached to the die-pressed steel as
// the car moves. Keep the cleaner band at hand height and concentrate
// fine deposits below the doors and around the rolled roof shoulders.
const patina=`
  vec3 panel=vCoach.xyz;
  float lateral=abs(panel.x);
  float along=abs(panel.z);
  vec3 up=mat3(viewMatrix)*modelMatrix[1].xyz;
  float sheet=smoothstep(.53,.82,abs(dot(normal,up)));
  float face=max(smoothstep(shellBounds.x-.18,shellBounds.x-.052,lateral),
                 smoothstep(shellBounds.z-.59,shellBounds.z-.205,along));
  float roof=smoothstep(shellBounds.y-.58,shellBounds.y-.22,panel.y);
  float skin=max(face,roof)*(1.-smoothstep(.01,.36,vCoach.w));
  float across=along>shellBounds.z-.44?panel.x:panel.z;
  vec2 wall=vec2(across,panel.y);
  vec2 local=mix(wall,panel.zx,sheet);
  float wash=texture2D(carGrain,local*vec2(.51,.064)).g;
  float grit=texture2D(carGrain,local*.61+.71).r;
  float streak=clamp(.42+(wash-.22)*3.35,.02,1.);
  float sill=1.-smoothstep(.91,1.74+.36*streak,panel.y);
  float dust=skin*clamp(.042+.61*sill+.32*roof+.16*streak,.0,1.)*(.42+grit+.25*streak);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.71,.58,.454),dust);
  // The SMEE atlas also contains painted end caps. Retain their finish.
  float stainless=smoothstep(.24,.58,metalnessFactor);
  roughnessFactor=clamp(roughnessFactor*(1.-.29*stainless)+skin*(.073*streak-.04)+.17*dust,.145,.96);
  metalnessFactor=mix(metalnessFactor,.84,stainless*.74);
  metalnessFactor*=1.-.31*dust;
  // Very shallow waviness in rolled sheet bends reflections across the
  // door pillars. Keep it in metres so it doesn't swim along the cars.
  float bow=.012*sin(across*6.3+wash*5.4)+.009*(streak-.5);
  float rib=.006*cos(panel.y*24.+across*.7)+.008*(grit-.26);
  normal=normalize(normal+(1.-sheet)*skin*(up*rib+cross(up,normal)*bow));
`

// The R211 moulding is painted composite. Keep the blue pigment below
// a clear outer layer, including the swept corners of the cheeks. Do not
// gloss the liner, cab instruments, or the black backing behind the glass.
const paintFinish=/* glsl */`
  vec3 localNormal=normal*mat3(viewMatrix)*mat3(modelMatrix);
  float bonnet=1.-smoothstep(.62,.96,shellBounds.z+vCoach.z);
  bonnet*=smoothstep(.1,.62,-localNormal.z)*(1.-smoothstep(.01,.3,vCoach.w));
  // The black ceramic frit and the unlit part of the route matrix sit
  // behind separate glazing. Let that pane carry the specular image.
  float frit=isR211?bonnet*(1.-smoothstep(.009,.021,diffuseColor.b)):0.;
  float coat=(isR211?1.:.58)*bonnet*smoothstep(.009,.046,diffuseColor.b);
`

const mirrorShader=/* glsl */`
  vec3 coachMirror(sampler2D image,mat4 projection,vec3 axis,float plane,
                   vec3 base,vec3 n,vec3 ray,float rough,vec3 spread){
    float offset=dot(cameraPosition-vViewPosition*mat3(viewMatrix),axis)-plane;
    float aligned=smoothstep(.62,.966,dot(n,axis))*(1.-smoothstep(.34,1.32,abs(offset)));
    if(aligned<=.001)return base;
    return mix(base,reflectedRadiance(image,projection,ray,rough,base,spread),aligned);
  }
`

// Mix reflected radiance before the BRDF. The authored metal tint, grazing
// reflectance, roughness and energy loss still come from MeshStandardMaterial.
const response=/* glsl */`
  vec3 nWorld=normal*mat3(viewMatrix);
  vec3 eyeWorld=geometryViewDir*mat3(viewMatrix);
  vec3 ray=reflect(-eyeWorld,nWorld);
  vec3 spread=vec3(0.);
  #ifdef USE_ANISOTROPY
    spread=brushSpread(normal,geometryViewDir,material.anisotropyT,material.alphaT-pow2(material.roughness))*mat3(viewMatrix);
  #endif
  float grazing=1.-saturate(dot(eyeWorld,nWorld));
  float interior=smoothstep(.06,.41,vCoach.w);
  #ifdef COACH_WINDOW
    vec3 localN=nWorld*mat3(modelMatrix);
    bool nearSide=abs(vCoach.x)>shellBounds.x-.28;
    float inward=nearSide?-sign(vCoach.x)*localN.x:-sign(vCoach.z)*localN.z;
    float cabinFace=smoothstep(.38,.8,inward);
    interior=cabinFace*step(saloonBox.z-.035,vCoach.z);
  #endif
  #ifdef COACH_TRIM
    interior*=smoothstep(.32,.71,metalnessFactor);
  #endif
  #ifdef COACH_PAINT
    interior=0.;
  #endif
  if(interior>.001){
    vec3 cabin=saloonRadiance(vCoach.xyz,ray*mat3(modelMatrix),material.roughness);
    #ifdef USE_ANISOTROPY
      cabin=.5*cabin+.25*(saloonRadiance(vCoach.xyz,(ray+spread)*mat3(modelMatrix),material.roughness)
                         +saloonRadiance(vCoach.xyz,(ray-spread)*mat3(modelMatrix),material.roughness));
    #endif
    // The GLB vertex colours also encode baked occlusion. Give brushed
    // metal a neutral conductor response without lifting the gaskets.
    float metal=interior*smoothstep(.4,.8,metalnessFactor);
    // The indirect metal lobe reads diffuseColor. The separate diffuse
    // contribution has already been computed from the original albedo.
    material.diffuseColor=mix(material.diffuseColor,sqrt(max(material.diffuseColor,vec3(0.))),metal*.68);
    radiance=mix(radiance,cabin+vec3(.082,.085,.09)*metal,interior);
    // The ceiling and walls shield the fittings from scene-wide lights.
    // Retain the bounced light on the matte fraction of brushed metal.
    reflectedLight.directSpecular*=1.-.92*interior;
    totalEmissiveRadiance*=1.-.36*metal;
  }
  float polish=material.roughness;
  vec3 clearLight=radiance;
  #ifdef COACH_PAINT
    reflectedLight.directSpecular*=1.-.996*frit;
    radiance*=1.-.94*frit;
    polish=mix(polish,.084,coat);
    // The sharp, colourless reflection at the air / lacquer interface
    // uses its own lobe, without narrowing highlights from point lights.
    #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_PMREM)
      if(coat>.001)clearLight=getIBLRadiance(geometryViewDir,geometryNormal,polish);
    #endif
  #endif
  #ifdef COACH_WINDOW
    polish*=.55;
    // Seen from the motorman's side, the windscreen faces a dark cab.
    // Never mirror the platform or the saloon over the driver's sightline.
    radiance*=1.-.95*(cabinFace-interior);
    reflectedLight.directSpecular*=1.-.93*cabinFace;
    clearLight=radiance;
  #endif
  if((hasSide||hasEnd)&&interior<.99&&vCoach.y>shellBounds.w-.32){
    vec3 lit=clearLight;
    if(hasSide)lit=coachMirror(carSide,sideView,sideAxis,sidePlane,lit,nWorld,ray,polish,spread);
    if(hasEnd)lit=coachMirror(carEnd,endView,endAxis,endPlane,lit,nWorld,ray,polish,spread);
    float visible=(1.-interior)*smoothstep(shellBounds.w-.32,shellBounds.w+.03,vCoach.y);
    #ifdef COACH_SHELL
      // Lower panels are pitted and pick up a broader, less saturated
      // wash from the whole platform, especially near the threshold.
      float lower=1.-smoothstep(.03,.91,vCoach.y-shellBounds.w);
      visible*=.94-.37*lower;
    #endif
    clearLight=mix(clearLight,lit,visible);
    #ifndef COACH_PAINT
      radiance=clearLight;
    #endif
  }
`

const finish=/* glsl */`
  #ifdef COACH_PAINT
    float layer=coat*(.083+.81*pow(grazing,5.));
    outgoingLight=mix(outgoingLight,clearLight,layer);
  #endif
  #ifdef COACH_WINDOW
    // Glass transmits the view behind it. The clear interface reflection
    // must not be multiplied by the pane's small opacity a second time.
    float fresnel=.076+.68*pow(grazing,4.);
    float share=fresnel*mix(1.,.81,cabinFace);
    // Right at a pane, the viewer shades a small cone of the reflected
    // cabin. The probe only knows about the empty car behind the viewer.
    float shade=(1.-smoothstep(.208,.43,length(vViewPosition)))*smoothstep(.53,.89,1.-grazing);
    if(nearSide)share*=1.-.93*interior*shade;
    float alpha=mix(diffuseColor.a,1.,share);
    outgoingLight=mix(totalDiffuse+.19*reflectedLight.directSpecular,
                      radiance,share/alpha);
    diffuseColor.a=alpha;
  #endif
`

export function coatTrain(mesh:T.Mesh,train:TrainSpec,kit:Surfaces,side:RailReflection,end:RailReflection,probe:SaloonProbe){
  const m=mesh.material
  if(!(m instanceof T.MeshStandardMaterial)||coated.has(m))return
  const glass=m.name==='glass',steel=m.name==='steel',paint=m.name==='paint'
  // The unbound printed notices on the GLB also share "paint". They
  // have a door mask but no car-frame shader and get replaced at binding.
  if(paint&&mesh.parent?.name!=='body')return
  if(!glass&&(!mesh.geometry.hasAttribute('saloonLight')||
    !steel&&!paint&&m.name!=='chrome'&&m.name!=='door_trim'&&m.name!=='gel'))return
  const old=m.onBeforeCompile,key=m.customProgramCacheKey()
  const bounds=new T.Vector4(train.width*.5,train.height,train.length*.5,train.floor)
  const grain=kit.material('bed').map
  const panel=mesh.geometry.hasAttribute('panelPosition')
  const kind=glass?'WINDOW':steel?'SHELL':paint?'PAINT':m.name==='door_trim'?'TRIM':'FITTING'
  m.customProgramCacheKey=()=>key+'-coach-'+kind+(panel?'-panel':'')
  m.onBeforeCompile=function(shader,r){
    old.call(this,shader,r)
    Object.assign(shader.uniforms,{
      carSide:side.texture,sideView:side.projection,sideAxis:side.normal,sidePlane:side.height,hasSide:side.enabled,
      carEnd:end.texture,endView:end.projection,endAxis:end.normal,endPlane:end.height,hasEnd:end.enabled,
      shellBounds:{value:bounds},carGrain:{value:grain},saloonBox:{value:probe.bounds},saloonMap:{value:probe.map},
      isR211:{value:train.series.startsWith('R211')}
    })
    if(glass)carFrame(shader,panel,true)
    // coachMirror reads vViewPosition, declared by meshphysical before common.
    shader.fragmentShader='#define COACH_'+kind+'\n'+uniforms+saloonShader+
      shader.fragmentShader.replace('#include <common>','#include <common>\n'+projectedReflection+mirrorShader)
      .replace('#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\n'+(steel&&grain?patina:paint?paintFinish:''))
      .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n'+response)
      .replace('#include <opaque_fragment>',finish+'\n#include <opaque_fragment>')
    if(steel)brushedMetal(shader)
  }
  coated.add(m)
}

const endAxis=new T.Vector3(),sideAxis=new T.Vector3(),delta=new T.Vector3(),forward=new T.Vector3()
// Only one train can own the two full-resolution mirror views. On an
// island platform look down the chosen track, including nearby services.
export function viewedTrain(eye:T.PerspectiveCamera,trains:Train[]){
  forward.set(0,0,-1).applyQuaternion(eye.quaternion)
  let best=-.25,train:Train|undefined
  for(const candidate of trains)for(const car of candidate.cars){
    if(!car.visible)continue
    delta.subVectors(car.position,eye.position)
    delta.y+=candidate.floor+1
    const d=delta.length()
    if(d>54)continue
    const score=delta.dot(forward)/Math.max(.01,d)-.016*d
    if(score>best){best=score;train=candidate}
  }
  return train
}

export function reflectTrain(side:RailReflection,end:RailReflection,r:T.WebGLRenderer,eye:T.PerspectiveCamera,
                             scene:T.Scene,objects:T.Object3D[],train:Train,size:number,city?:CityHorizon['mirror'],
                             now=performance.now()){
  // Follow the closest car as the doors pass a stationary platform eye.
  let closest=Infinity,car=train.cars[0]
  for(const part of train.cars){
    if(!part.visible)continue
    const d=part.position.distanceToSquared(eye.position)
    if(d<closest){car=part;closest=d}
  }
  if(closest>54*54){end.reset();side.reset();return}
  delta.subVectors(eye.position,car.position)
  const reach=train.length*.5-train.stock.spec.endSetback-.15
  endAxis.set(0,0,car===train.cars[0]?-1:1).applyQuaternion(car.quaternion)
  const hasEnd=(car===train.cars[0]||car===train.cars.at(-1))&&delta.dot(endAxis)>reach+.06
  const endHeight=car.position.dot(endAxis)+reach
  sideAxis.set(1,0,0).applyQuaternion(car.quaternion)
  if(delta.dot(sideAxis)<0)sideAxis.negate()
  const width=train.width*.5-.063
  const hasSide=delta.dot(sideAxis)>width+.07
  if(hasEnd&&hasSide&&size>=640){
    const sideHeight=car.position.dot(sideAxis)+width
    // Alternate refreshing the two 768px corner mirrors across consecutive
    // frames during smooth motion so only one full target renders per frame.
    const endFirst=end.captureOrder<=side.captureOrder
    const first=endFirst?end:side,second=endFirst?side:end
    const rendered=first.capture(r,eye,scene,objects,endFirst?endAxis:sideAxis,endFirst?endHeight:sideHeight,size,city,now,false)
    second.capture(r,eye,scene,objects,endFirst?sideAxis:endAxis,endFirst?sideHeight:endHeight,size,city,now,rendered)
    return
  }
  if(hasEnd)end.capture(r,eye,scene,objects,endAxis,endHeight,size,city,now)
  else end.reset()
  if(hasSide&&(!end.enabled.value||size>=640))
    side.capture(r,eye,scene,objects,sideAxis,car.position.dot(sideAxis)+width,size,city,now)
  else side.reset()
}
