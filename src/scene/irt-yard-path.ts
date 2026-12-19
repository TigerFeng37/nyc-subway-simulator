// Curves shared by the elevated IRT storage fans. Stand-alone yard
// leads have a local rise profile and bents. The far fan uses a
// coarser road with its surface in the local ground plane.
import {CatmullRomCurve3,Vector3} from 'three'
import type {Frame} from '../course.ts'
import {weatheredRail} from './rail-oxide.ts'
import type {Batch} from './geometry.ts'

type Support={origin:Frame;level:(u:number)=>number;start:number;support:(u:number)=>number}
const girder=0x374e48
function bent(b:Batch,d:number,h:number){
  b.box('column',d,0,-1.09,3.339,.362,.373,girder)
  b.box('column',d,0,-1.162-h/2,.455,h,.414,girder)
  for(const s of [-1,1]){
    b.box('column',d+s*.211,0,-1.162-h/2,.638,h,.078,girder)
    b.rod('column',b.coord(d,0,-2.484),b.coord(d,s*1.44,-1.237),.099,girder,.171)
  }
}
export function yardRail(b:Batch,points:Vector3[],structure?:Support){
  const origin=structure?.origin
  const line:Vector3[]=[]
  for(const p of points){
    const a=line.at(-1)
    if(a&&a.distanceTo(p)>47){
      const t=13/a.distanceTo(p)
      line.push(a.clone().lerp(p,t),p.clone().lerp(a,t))
    }
    line.push(p)
  }
  const curve=new CatmullRomCurve3(line)
  curve.arcLengthDivisions=line.length*13
  const length=curve.getLength()
  const reach=(p:Vector3|Frame)=>origin?(p.x-origin.x)*origin.dx+(p.z-origin.z)*origin.dz:Infinity
  const axis=(s:number)=>{
    const t=Math.min(1,Math.max(0,s/length))
    const p=curve.getPointAt(t),v=curve.getTangentAt(t),r=Math.hypot(v.x,v.z)
    // The long straights share the yard's vertical profile. Preserve
    // the mainline grade at the approach switches.
    const w=reach(p)
    const y=structure&&w>structure.start?structure.origin.y+structure.level(w):p.y
    return {x:p.x,y,z:p.z,dx:v.x/r,dz:v.z/r,yaw:Math.atan2(-v.x,-v.z),pitch:Math.asin(v.y)}
  }
  b.onRail(axis,()=>{
    const step=origin?1.717:6.43
    for(const k of [-1,1]){
      const x=k*.7515
      b.sweep(weatheredRail(b.kit),0,length,[[x-.051,-.15],[x-.033,-.015],[x+.033,-.015],[x+.051,-.15]],0xc2a995,1,step)
      b.sweep(weatheredRail(b.kit),0,length,[[x-.035,-.017],[x-.032,0],[x+.032,0],[x+.035,-.017]],0xffffff,1,step)
      if(origin)b.sweep('column',0,length,[[x-.127,-.34],[x-.127,-.955],[x+.127,-.955],[x+.127,-.34]],
        girder,1,step)
    }
    if(structure){
      for(let d=.28;d<length;d+=.637)b.box('sleeper',d,0,-.235,2.693,.17,.206,0x5d493d)
      for(let d=4.817;d<length;d+=13.715){
        const h=structure.support(reach(b.frame(d)))
        if(h>0)bent(b,d,h)
      }
    }else b.sweep('sleeper',0,length,[[-1.311,-.177],[1.311,-.177]],0x574336,1.211,step)
  })
}
