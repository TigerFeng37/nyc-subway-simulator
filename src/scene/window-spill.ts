// Packs the nearest lit cars into a small uniform table so one shader term can
// throw soft window light onto trackbed, platforms and tunnel walls.
//
// Car frame (confirmed from makeTrain in src/train/index.ts): the car root's
// origin is the car centre on the railhead and the long axis is local +Z/-Z.
// Door leaves slide along position.z and the truck basis uses local Z as the
// tangent. The world matrix's third column is therefore the car axis; only its
// horizontal part (x,z) is packed. Both sides of the car are lit equally, so a
// car turned 180 degrees packs the same emitter.
import {Matrix4,Vector3,Vector4} from 'three'
import profiles from '../train/saloon-lighting.json' with {type:'json'}

export const WINDOW_SPILL_MAX=16
const FADE_NEAR=120,FADE_FAR=150,BAND=1.375

export interface SpillCar{matrix:Matrix4;series:string;length:number;width:number;floor:number;doors:readonly number[]}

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
    windowSpillPattern:{value:0}
  }
  private readonly picks:{car:SpillCar|null,d:number}[]=[]

  update(cars:Iterable<SpillCar>,eye:Vector3,strength:number,pattern:boolean){
    const u=this.uniforms
    u.windowSpillPattern.value=pattern?1:0
    u.windowSpillCount.value=0
    if(!(strength>0))return
    let n=0
    for(const car of cars){
      const e=car.matrix.elements,dx=e[12]-eye.x,dy=e[13]-eye.y,dz=e[14]-eye.z
      const d=Math.hypot(dx,dy,dz)
      if(d>=FADE_FAR)continue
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
    for(let i=0;i<count;i++){
      const {car,d}=picks[i],c=car!,e=c.matrix.elements,w=strength*(1-smoothstep(FADE_NEAR,FADE_FAR,d))
      const h=Math.hypot(e[8],e[10])||1
      const tint=cachedTint(c.series),doors=c.doors
      const pitch=doors.length>1?(doors[doors.length-1]-doors[0])/(doors.length-1):0
      t[3*i].set(e[12],e[13]+c.floor+BAND,e[14],c.length/2)
      t[3*i+1].set(e[8]/h,e[10]/h,c.width/2,pitch)
      t[3*i+2].set(tint[0]*w,tint[1]*w,tint[2]*w,doors.length?doors[0]:0)
    }
    u.windowSpillCount.value=count
    for(let i=0;i<n;i++)picks[i].car=null
  }
}
