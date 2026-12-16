// Packs the nearest lit cars into a small uniform table so one shader term can
// throw soft window light onto trackbed, platforms and tunnel walls.
//
// Car frame (confirmed from makeTrain in src/train/index.ts): the car root's
// origin is the car centre on the railhead and the long axis is local +Z/-Z.
// Door leaves slide along position.z and the truck basis uses local Z as the
// tangent. The world matrix's third column is therefore the car axis; only its
// horizontal part (x,z) is packed. Both sides of the car are lit equally, so a
// car turned 180 degrees packs the same emitter.
import {Frustum,Matrix4,Sphere,Vector3,Vector4,type Camera} from 'three'
import profiles from '../train/saloon-lighting.json' with {type:'json'}

export const WINDOW_SPILL_MAX=16
const SPILL_REACH=24
// Tunnel walls are pale tile close to the car and the eye is dark-adapted, so the full outdoor
// gain clips there: underground runs at this share of it.
export const UNDERGROUND_STRENGTH=.2
const FADE_NEAR=120,FADE_FAR=150,BAND=1.375

// Record [3i+1].w packs door pitch and count as pitch+count*DOOR_COUNT_SCALE (pitch < scale).
export const DOOR_COUNT_SCALE=1000

export interface SpillCar{matrix:Matrix4;series:string;length:number;width:number;floor:number;doors:readonly number[]}

const frustum=new Frustum(),vp=new Matrix4(),sphere=new Sphere()
const spillRadius=(halfLength:number,halfWidth:number)=>Math.hypot(halfLength,halfWidth)+SPILL_REACH

export function spillTint(series:string):[number,number,number]{
  const p=profiles[series as keyof typeof profiles]??profiles.R160,k=p.fill/2.5
  return [p.tint[0]*k,p.tint[1]*k,p.tint[2]*k]
}

const tints=new Map<string,[number,number,number]>()
function cachedTint(series:string){
  let t=tints.get(series)
  if(!t)tints.set(series,t=spillTint(series))
  return t
}

function smoothstep(a:number,b:number,x:number){
  const t=Math.min(1,Math.max(0,(x-a)/(b-a)))
  return t*t*(3-2*t)
}

export class WindowSpill{
  readonly uniforms={
    windowSpill:{value:Array.from({length:3*WINDOW_SPILL_MAX},()=>new Vector4())},
    windowSpillCount:{value:0},
    windowSpillPattern:{value:0},
    windowSpillBounds:{value:new Vector4(0,0,0,0)}
  }
  private readonly picks:{car:SpillCar|null,d:number}[]=[]

  update(cars:readonly SpillCar[],eye:Vector3,strength:number,pattern:boolean,camera?:Camera){
    const u=this.uniforms
    u.windowSpillPattern.value=pattern?1:0
    u.windowSpillCount.value=0
    u.windowSpillBounds.value.set(0,0,0,0)
    if(!(strength>0)||!cars.length)return
    if(camera){
      // Update world/inverse matrices first because lights() runs before renderer.render().
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    }
    let n=0
    for(let k=0;k<cars.length;k++){
      const car=cars[k]
      const e=car.matrix.elements,dx=e[12]-eye.x,dy=e[13]-eye.y,dz=e[14]-eye.z
      const d=Math.hypot(dx,dy,dz)
      if(d>=FADE_FAR)continue
      if(camera){
        sphere.center.set(e[12],e[13]+car.floor+BAND,e[14])
        sphere.radius=spillRadius(car.length*.5,car.width*.5)
        if(!frustum.intersectsSphere(sphere))continue
      }
      const pick=this.picks[n]??(this.picks[n]={car:null,d:0})
      pick.car=car;pick.d=d;n++
    }
    const picks=this.picks
    // Insertion sort over the active prefix: tiny n, no allocation.
    for(let i=1;i<n;i++){
      const p=picks[i];let j=i-1
      while(j>=0&&picks[j].d>p.d){picks[j+1]=picks[j];j--}
      picks[j+1]=p
    }
    const count=Math.min(n,WINDOW_SPILL_MAX),t=u.windowSpill.value
    let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity
    for(let i=0;i<count;i++){
      const {car,d}=picks[i],c=car!,e=c.matrix.elements,w=strength*(1-smoothstep(FADE_NEAR,FADE_FAR,d))
      const h=Math.hypot(e[8],e[10])||1
      const tint=cachedTint(c.series),doors=c.doors
      const pitch=doors.length>1?(doors[doors.length-1]-doors[0])/(doors.length-1):0
      const px=e[12],py=e[13]+c.floor+BAND,pz=e[14]
      t[3*i].set(px,py,pz,c.length/2)
      t[3*i+1].set(e[8]/h,e[10]/h,c.width/2,pitch+doors.length*DOOR_COUNT_SCALE)
      t[3*i+2].set(tint[0]*w,tint[1]*w,tint[2]*w,doors.length?doors[0]:0)
      if(px<minX)minX=px;if(px>maxX)maxX=px
      if(py<minY)minY=py;if(py>maxY)maxY=py
      if(pz<minZ)minZ=pz;if(pz>maxZ)maxZ=pz
    }
    if(count===1){
      const a=t[0],b=t[1]
      u.windowSpillBounds.value.set(a.x,a.y,a.z,spillRadius(a.w,b.z))
    }else if(count>1){
      const cx=.5*(minX+maxX),cy=.5*(minY+maxY),cz=.5*(minZ+maxZ)
      let r=0
      for(let i=0;i<count;i++){
        const a=t[3*i],b=t[3*i+1]
        const ri=Math.hypot(a.x-cx,a.y-cy,a.z-cz)+spillRadius(a.w,b.z)
        if(ri>r)r=ri
      }
      u.windowSpillBounds.value.set(cx,cy,cz,r)
    }
    u.windowSpillCount.value=count
    for(let i=0;i<n;i++)picks[i].car=null
  }
}

// One record per car (see update): [3i]=(centre xyz, half length), [3i+1]=(axis x, axis z,
// half width, door pitch + door count*DOOR_COUNT_SCALE),
// [3i+2]=(tint*weight rgb, first door). Each side of the car is a soft emitter band; surfaces under the car (out<=0) get nothing from it.
export const windowSpillShader=/* glsl */`
  #define WINDOW_SPILL_MAX ${WINDOW_SPILL_MAX}
  uniform vec4 windowSpill[3*WINDOW_SPILL_MAX];
  uniform int windowSpillCount;
  uniform float windowSpillPattern;
  uniform vec4 windowSpillBounds;
  // 1 at a door centre, 0 in the window run between doors.
  // Only between the first and last door: the index is clamped to 0..n-1.
  float doorNotch(float x,float pitch,float n,float blur){
    return 1.-smoothstep(.55,.55+blur,abs(x-pitch*clamp(round(x/pitch),0.,n-1.)));
  }
  vec3 windowSpillLight(vec3 p,vec3 n){
    vec3 bd=p-windowSpillBounds.xyz;
    float br=windowSpillBounds.w;
    if(dot(bd,bd)>br*br)return vec3(0.);
    vec3 E=vec3(0.);
    for(int i=0;i<WINDOW_SPILL_MAX;i++){
      if(i>=windowSpillCount)break;
      vec4 a=windowSpill[3*i],b=windowSpill[3*i+1],c=windowSpill[3*i+2];
      vec3 d=p-a.xyz;
      vec2 axis=b.xy;
      float along=dot(d.xz,axis);
      float side=dot(d.xz,vec2(-axis.y,axis.x));
      float out_=abs(side)-b.z;
      // Cheap early-outs before the heavy math: at gain 24 the falloff 24/(1+r2) is under .04
      // past ${SPILL_REACH} m (invisible at night exposure), and the band ends ${SPILL_REACH} m beyond the car's ends.
      if(out_<=0.||out_>${SPILL_REACH}.||abs(along)>a.w+${SPILL_REACH}.)continue;
      float dy=d.y,r2=out_*out_+dy*dy;
      float blur=.45+.55*out_;
      float box=smoothstep(-a.w-blur,-a.w+blur,along)*(1.-smoothstep(a.w-blur,a.w+blur,along));
      float doors=floor(b.w/${DOOR_COUNT_SCALE}.),pitch=b.w-doors*${DOOR_COUNT_SCALE}.;
      float door=pitch>0.?1.-.85*windowSpillPattern*doorNotch(along-c.w,pitch,doors,blur):1.;
      vec3 perp=vec3(-axis.y,0.,axis.x);
      vec3 L=normalize(-sign(side)*perp*out_-vec3(0.,dy,0.));
      float cosR=max(0.,dot(n,L));
      float cosE=out_*inversesqrt(r2);
      E+=c.rgb*box*door*cosR*cosE*24./(1.+r2)*(1.-smoothstep(${SPILL_REACH*.65},${SPILL_REACH}.,out_));
    }
    return E;
  }
`
export const windowSpillResponse=/* glsl */`
  if(windowSpillCount>0)reflectedLight.directDiffuse+=material.diffuseContribution*windowSpillLight(worldPoint,worldFace);
`

// One shared table for the whole scene: every wrapped world material registers these uniforms.
export const windowSpill=new WindowSpill()
