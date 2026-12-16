import {Box3,Mesh,MeshStandardMaterial,Vector2,Vector3,Vector4,type Group,type Material} from 'three'
import {smoothstep} from '../lines.ts'
import {hall,type CityHallLoop} from '../nyc-city-hall.ts'
import {glassPanes} from '../train/cab-sky.ts'
import type {Train} from '../train/index.ts'
import type {Surfaces} from './materials.ts'
import type {solarPosition} from './solar.ts'
import {spring,stairHall,vaultAxis} from './city-hall-shapes.ts'
import {clear,rise,span} from './city-hall-ceiling.ts'
import {glassRadius} from './city-hall-oculus.ts'
import type {Station} from './station.ts'

type Sun=ReturnType<typeof solarPosition>
type Rooms=NonNullable<Station['cityHall']>
const separation=hall.span*(hall.glass[1]-hall.glass[0])/hall.bays

// Two successive sets of glass (pavement lights and the curved leaded
// lights) scatter low-angle sun. Limit the slant through the light well.
export function hallSun(s:Sun){
  const scale=1/(2.57+Math.max(0,s.y))
  return {x:s.x*scale,z:s.z*scale,shaft:s.direct*smoothstep(.02,.42,s.y),
    wash:.12+.88*s.skyLight}
}

// Take the window centres and clear widths from the closed GLB. Cab and
// trailer cars can have different openings, especially the staggered R142.
// The small side lights at the ends and door leaves are separate panes.
export function sideWindows(model:Group){
  const box=new Box3(),c=new Vector3(),windows:Vector4[]=[]
  for(const {n,area,points} of glassPanes(model,()=>true)){
    if(area<.02||Math.abs(n.normalize().x)<.7)continue
    box.setFromPoints(points).getCenter(c)
    if(Math.abs(c.x)>.8)windows.push(new Vector4(c.x,c.y,c.z,(box.max.z-box.min.z)/2))
  }
  return windows
}

// Reproject the same glass that is visible overhead. Work in local metres
// from the nearest bay, even in reflections. An upward ray meets the vault
// ellipse, then the two ceramic ribs divide it into three leaded fields.
// A wider penumbra at the floor lets the finest glazing bars blur together.
const projection=/* glsl */`
  uniform vec4 hallLight; // horizontal displacement per metre, rail level, strength
  uniform vec4 hallBays[3]; // origin and forward vector
  uniform sampler2D hallGlass;
  #ifdef HALL_FLOOR
    uniform sampler2D hallCrown;
  #endif
  #ifndef HALL_TRAIN
    uniform vec4 hallConsist; // lead centre, length, half width, roof
    uniform vec4 hallCars[HALL_COUNT];
  #endif

  #ifdef HALL_PANES
    uniform vec4 hallPanes[HALL_PANES];
    // The curved side lights also admit light at a slant. Test the ray
    // against the nearest window before projecting through the vault.
    float hallWindow(vec3 p,mat3 car,inout vec2 shaft){
      if(p.y>2.96||abs(p.x)<.22)return 0.;
      vec3 local=vec3(shaft.x,1.,shaft.y)*car;
      local.x=.412*sign(p.x)+.52*local.x;
      float coverage=0.;
      for(int i=0;i<HALL_PANES;i++){
        vec4 pane=hallPanes[i];
        float t=(pane.x-p.x)/local.x;
        if(t<0.||t>1.91)continue;
        vec2 edge=abs(p.yz+t*local.yz-pane.yz)-vec2(.405,pane.w-.012);
        coverage=max(coverage,1.-smoothstep(-.056,.056,max(edge.x,edge.y)));
      }
      shaft=(car*local).xz;
      return .77*coverage;
    }
  #endif

  vec2 hallLocal(vec2 v,vec2 axis){
    return vec2(dot(v,axis),axis.x*v.y-axis.y*v.x);
  }
  float hallPattern(vec2 pos,float h,vec2 slope,float blur){
    vec2 a=vec2((pos.y-${vaultAxis})/${span},(h-${spring})/${rise});
    vec2 b=vec2(slope.y/${span},1./${rise});
    float ab=dot(a,b),bb=dot(b,b);
    float t=(sqrt(max(0.,ab*ab+bb*(1.-dot(a,a))))-ab)/bb;
    if(t<.02)return 0.;
    vec2 p=pos+slope*t;
    float r=${hall.radius}+p.y;
    float u=p.x*${hall.radius}/(r*${clear});
    float x=(p.y+.5*p.x*p.x/r-${vaultAxis})/${span};
    float side=sign(x)*step(.401,abs(x));
    float outer=.955-.045*u*u;
    float v=side==0.?x/.333:(x-side*.5*(outer+.471))*(2./(outer-.471));
    float edge=max(abs(u),abs(v));
    if(edge>1.08)return 0.;
    float softness=.013+.009*t;
    vec2 uv=vec2(.5+.5*u,.5-(v+2.*side)/6.);
    vec3 glass=textureLod(hallGlass,uv,max(blur,log2(1.3+t*.94))).rgb;
    float transmission=dot(glass,vec3(.28,.54,.18));
    float border=1.-smoothstep(1.-softness,1.+softness,edge);
    return border*smoothstep(.235,.81,transmission);
  }

  #ifndef HALL_TRAIN
  // Trace the light back to the approaching roof. Use each coach's
  // actual chord through the bend, so the edge shadow follows the cars.
  float hallOcclusion(vec2 world,float h,float d){
    float t=hallConsist.w-h;
    if(t<0.)return 0.;
    int i=int(clamp(floor((hallConsist.x-d)/hallConsist.y+.5),0.,float(HALL_COUNT-1)));
    vec4 coach=hallCars[i];
    vec2 p=abs(hallLocal(world-coach.xy+hallLight.xy*t,coach.zw));
    float edge=max(p.x-.5*hallConsist.y+.14,p.y-hallConsist.z+.093);
    return 1.-smoothstep(-.08,.125,edge);
  }
  #endif

  float hallDaylight(vec3 world,vec3 normal,float blur,vec2 shaft,bool seat){
    float h=world.y-hallLight.z;
    if(h>5.4||h<-.44)return 0.;
    float d=dot(world.xz-hallBays[1].xy,hallBays[1].zw);
    int i=d< -${separation/2}?0:(d>${separation/2}?2:1);
    vec4 bay=hallBays[i];
    vec2 p=hallLocal(world.xz-bay.xy,bay.zw);
    if(abs(p.x)>6.5)return 0.;
    vec2 slope=hallLocal(shaft,bay.zw);
    #ifdef HALL_FLOOR
      if(p.y>8.8){
        vec2 radial=p+(${stairHall.sill+stairHall.dome-.085}-h)*slope;
        vec2 uv=vec2(radial.y-${stairHall.centre},radial.x)/${glassRadius};
        float rim=1.-smoothstep(.90,1.,length(uv));
        return rim*textureLod(hallCrown,.5+.5*uv,max(blur,3.18)).g;
      }
    #endif
    if(p.y>6.55||p.y< -2.66)return 0.;
    vec2 n=hallLocal(normal.xz,bay.zw);
    float face=normal.y+dot(n,slope);
    #ifdef HALL_TRAIN
      // The outward-facing stainless wall sees the broad side light
      // even when the direct beam is travelling across the roof.
      if(!seat&&face<.28&&abs(n.y)>.38){
        slope.y=.25*sign(n.y);
        face=.8*abs(n.y)+normal.y;
        blur=max(blur,2.41);
      }
    #endif
    if(face<=0.)return 0.;
    float value=hallPattern(p,h,slope,blur)*min(1.,face);
    #ifndef HALL_TRAIN
      // A softer wash survives where the pavement lights have scattered
      // direct sun. The passing roof also cuts into that wider pool.
      vec2 spread=p+slope*(${spring+rise}-h);
      value+=.123*(1.-smoothstep(.71,3.05,abs(spread.x)))*
        (1.-smoothstep(1.15,4.3,abs(spread.y-${vaultAxis})))*min(1.,face);
      if(value>0.)value*=1.-.96*hallOcclusion(world.xz,h,
        float(i-1)*${separation}+p.x+dot(hallLight.xy,bay.zw)*(hallConsist.w-h));
    #endif
    return value;
  }
`

const illuminate=/* glsl */`
  if(hallLight.w>.001){
    vec3 hallWorld=cameraPosition-vViewPosition*mat3(viewMatrix);
    vec2 shaft=hallLight.xy;
    float aperture=1.;
    bool seat=false;
    #ifdef HALL_PANES
      seat=vCoach.w>.22;
      if(seat)aperture=distance(hallWorld.xz,hallBays[1].xy)<28.?
        hallWindow(vCoach.xyz,mat3(modelMatrix),shaft):0.;
    #endif
    float sunPatch=aperture>0.?aperture*hallDaylight(hallWorld,normal*mat3(viewMatrix),
      log2(max(1.,length(vViewPosition)*.34)),shaft,seat):0.;
    vec3 daylight=vec3(.94,1.,1.065)*hallLight.w*sunPatch;
    #ifdef HALL_TRAIN
      #ifdef COACH_WINDOW
        daylight*=.26*(1.-cabinFace);
      #elif defined(HALL_LINER)
        if(!seat)daylight*=1.-smoothstep(.01,.22,vCoach.w);
      #endif
      // Brushed metal returns a broader, paler image than the concrete.
      outgoingLight+=daylight*(2.86*diffuseColor.rgb+.208*metalnessFactor);
    #else
      outgoingLight+=daylight*(8.37*diffuseColor.rgb);
    #endif
  }
  #include <opaque_fragment>
`

// Only the loop owns these shader hooks. No new shadow pass, per-frame
// textures, scene lights or landscape are required on either graphics tier.
export class CityHallDaylight{
  private light=new Vector4()
  private cars:Vector4[]
  private consist:Vector4
  private middle:number
  private level:number
  /** World centre of the stair-hall oculus glass, and the unit across-track vector it sits along. */
  readonly crown=new Vector3()
  readonly slope=new Vector2()
  private panes=new Map<MeshStandardMaterial,number>()
  private restore:(()=>void)[]=[]
  constructor(loop:CityHallLoop,kit:Surfaces,train:Train,rooms:Rooms){
    this.middle=loop.bay(hall.stairs)
    const mid=loop.frame(this.middle)
    this.level=mid.y
    this.crown.set(mid.x-stairHall.centre*mid.dz,mid.y+stairHall.sill+stairHall.dome-.085,mid.z+stairHall.centre*mid.dx)
    this.cars=train.cars.map(()=>new Vector4())
    this.consist=new Vector4(0,train.length,train.width*.5,train.height)
    const bays=hall.glass.map(i=>{
      const p=loop.frame(loop.bay(i))
      return new Vector4(p.x,p.z,p.dx,p.dz)
    })
    const uniforms={hallLight:{value:this.light},hallBays:{value:bays},hallCars:{value:this.cars},
      hallConsist:{value:this.consist},hallGlass:{value:kit.material('loop-640-glass').map},
      hallCrown:{value:kit.material('loop-640-oculus').map}}
    const used=new Set<Material>()
    const bind=(m:Material,kind:string,windows?:Vector4[])=>{
      if(!(m instanceof MeshStandardMaterial)||used.has(m))return
      used.add(m)
      const before=m.onBeforeCompile,original=m.customProgramCacheKey,key=m.customProgramCacheKey()
      this.restore.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=original;m.needsUpdate=true})
      m.customProgramCacheKey=()=>key+'-hall-'+kind+this.cars.length+'-'+(windows?.length??0)
      m.onBeforeCompile=function(shader,renderer){
        before.call(this,shader,renderer)
        Object.assign(shader.uniforms,uniforms)
        const liner=shader.fragmentShader.includes('varying vec4 vCoach;')?'#define HALL_LINER\n':''
        const ports=liner&&windows?.length?'#define HALL_PANES '+windows.length+'\n':''
        if(ports)shader.uniforms.hallPanes={value:windows}
        shader.fragmentShader='#define HALL_COUNT '+train.cars.length+'\n#define HALL_'+kind+'\n'+liner+ports+
          projection+shader.fragmentShader.replace('#include <opaque_fragment>',illuminate)
      }
      m.needsUpdate=true
    }
    for(const room of [rooms.chamber,rooms.stair])for(const mesh of room.group.children){
      if(!(mesh instanceof Mesh))continue
      const m=mesh.material
      if(/^loop-640-(glass|oculus)$/.test(m.name))this.panes.set(m,m.emissiveIntensity)
      if(m.name==='loop-640-concrete')bind(m,'FLOOR')
      else if(/^loop-640-(brick|edge|marble|name|bronze-\d+|subway)$/.test(m.name))bind(m,'MASONRY')
    }
    const cab=sideWindows(train.stock.cab),coach=sideWindows(train.stock.coach)
    for(const [i,car] of train.cars.entries())car.traverse(mesh=>{
      if(!(mesh instanceof Mesh)||!/^(floor|steel|paint|chrome|door_trim|glass|gel|rubber)$/.test(mesh.material.name))return
      const body=mesh.parent?.name==='body'&&mesh.material.name!=='glass'
      bind(mesh.material,'TRAIN',body?(train.layout[i].cab?cab:coach):undefined)
    })
  }
  // Car materials are shared across services. Drop the loop's projected
  // glass and car uniforms before the stock returns to ordinary service.
  dispose(){
    for(const reset of this.restore)reset()
    this.restore.length=0
  }
  update(sun:Sun,train:Train,first:number){
    const {x,z,shaft,wash}=hallSun(sun)
    this.light.set(x,z,this.level,shaft)
    this.slope.set(x,z)
    this.consist.x=first-this.middle
    for(const [i,car] of train.cars.entries()){
      const {position,rotation}=car
      this.cars[i].set(position.x,position.z,-Math.sin(rotation.y),-Math.cos(rotation.y))
    }
    for(const [m,base] of this.panes)m.emissiveIntensity=base*wash
    return wash
  }
}
