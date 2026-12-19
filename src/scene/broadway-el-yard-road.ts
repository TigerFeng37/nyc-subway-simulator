// Local survey grids for the steel structure at W 240 St and the
// ground-level shops east of Tenth Avenue. The first station on each
// grid coincides with the end of a running-line switch.
import {weatheredRail} from './rail-oxide.ts'
import {CatmullRomCurve3,Vector3} from 'three'
import type {Frame} from '../course.ts'
import {clamp} from '../lines.ts'
import type {NorthYard} from '../nyc-inwood-yard.ts'
import type {Batch} from './geometry.ts'
import {yardSpurFrame} from './broadway-el-spur.ts'

export type Node=[v:number,x:number,h?:number]
export type Yard={b:Batch;grid:(v:number,x?:number,h?:number)=>Frame;p:NorthYard}
export const green=0x475d51
export function yardGrid(b:Batch,p:NorthYard):Yard{
  const {mark,k}=p,start=p.id==='101'?-303.8:108.2
  const o=b.course.place(mark-k*start,-3.86)
  const dx=-k*o.dx,dz=-k*o.dz,yaw=Math.atan2(-dx,-dz)
  const grid=(v:number,x=0,h=0)=>({
    x:o.x+(v-start)*dx-x*dz,z:o.z+(v-start)*dz+x*dx,y:o.y+h,
    dx,dz,yaw,pitch:0
  })
  return {b,p,grid}
}
export function rotate(f:Frame,dx:number,dz:number,pitch=0):Frame{
  const r=Math.hypot(dx,dz)
  return {...f,dx:dx/r,dz:dz/r,yaw:Math.atan2(-dx,-dz),pitch}
}

// Chainage and tangent on the sweeping turn, including the eastbound
// flyover's descent. Insert tangent points before a long straight.
type Lead='A'|'B'|'C'
export function yardRoute(yard:Yard,line:Node[],lead?:Lead){
  const {b,p,grid}=yard
  const vs:Vector3[]=[]
  for(const [v,x,h=0] of line){
    const end=new Vector3(v,h,x),start=vs.at(-1)
    if(start){
      const l=start.distanceTo(end)
      if(l>25)vs.push(start.clone().lerp(end,11/l),end.clone().lerp(start,11/l))
    }
    vs.push(end)
  }
  const curve=new CatmullRomCurve3(vs)
  curve.arcLengthDivisions=Math.max(45,vs.length*12)
  const length=curve.getLength()
  const frame=(s:number)=>{
    if(lead&&Math.abs(s)<1e-5){
      const f=yardSpurFrame(b.course,p,lead,p.mark-p.k*line[0][0]),k=lead==='C'?p.k:-p.k
      return rotate(f,k*f.dx,k*f.dz,k*f.pitch)
    }
    const q=clamp(s/length,0,1),n=curve.getPointAt(q),t=curve.getTangentAt(q)
    const f=grid(n.x,n.z,n.y)
    return rotate(f,f.dx*t.x-f.dz*t.z,f.dz*t.x+f.dx*t.z,Math.asin(t.y))
  }
  return {length,frame}
}
const rail=.7515
function running(b:Batch,length:number,detail:boolean){
  const stride=detail?1.135:2.58
  for(const k of [-1,1]){
    const x=rail*k
    b.sweep(weatheredRail(b.kit),0,length,[[x-.058,-.15],[x-.034,-.086],[x-.034,-.019],
      [x+.034,-.019],[x+.034,-.086],[x+.058,-.15]],0xc2a995,1,stride)
    b.sweep(weatheredRail(b.kit),0,length,[[x-.034,-.019],[x-.026,0],[x+.026,0],[x+.034,-.019]],
      0xffffff,1,stride)
  }
  for(let i=0,d=.246;d<length;d+=(detail?.625:.82),i++)
    b.box('sleeper',d,0,-.236,2.74,.174,.22,i%4?0x594a3d:0x664f41,0,b.frame(d).pitch)
}

export function ladder(yard:Yard,line:Node[],lead?:Lead){
  const {b}=yard,{length,frame}=yardRoute(yard,line,lead)
  b.onRail(frame,()=>{
    running(b,length,!!lead)
    if(!lead)return
    const ramp=lead==='C'
    // Steel floor beams, transverse supports and a narrow keeper walk.
    const deckEnd=ramp?length*.743:length
    for(const k of [-1,1]){
      const x=k*.79
      b.sweep('column',0,deckEnd,[[x-.136,-.323],[x+.136,-.323],[x+.136,-1.114],
        [x-.136,-1.114],[x-.136,-.323]],green,1.4,1.08)
      b.sweep('column',0,deckEnd,[[x-.196,-1.098],[x+.196,-1.098],[x+.196,-1.163],[x-.196,-1.163]],0x4b6459,1.4,1.08)
    }
    const side=lead==='A'?1:-1
    for(const k of ramp?[-1,1]:[side]){
      const x=k*1.851
      b.sweep('sleeper',0,deckEnd,[[x-.36,-.235],[x-.36,-.143],[x+.36,-.143],[x+.36,-.235]],0x756555,1.7,1.16)
      for(const h of [.413,.908])
        b.sweep('steel',0,deckEnd,[[x-.028,h-.031],[x-.028,h+.031],[x+.028,h+.031],[x+.028,h-.031]],green,1.74,1.19)
      for(let d=.58;d<deckEnd;d+=1.938)b.box('column',d,x,.343,.077,1.191,.071,green)
    }
    for(let d=2;d<deckEnd;d+=3.05)b.box('column',d,0,-.474,4.487,.266,.145,green,0,b.frame(d).pitch)
    if(ramp){
      b.sweep('cement',deckEnd,length,[[-1.811,-1.686],[-1.811,-.332],[1.811,-.332],[1.811,-1.686]],0x756e62,1.24,1.53)
    }
  })
}

export function stanchion(b:Batch,v:number,x:number,h:number,w:number=4){
  b.box('column',v,x,-1.329,w,.34,.539,green)
  b.box('column',v,x,-1.42-h/2,.49,h,.431,green)
  b.box('cement',v,x,-1.42-h,1.21,.688,1.13,0x898070)
  for(const k of [-1,1])
    b.rod('column',b.coord(v,x,-3.124),b.coord(v,x+k*(w/2-.37),-1.375),.093,green,.177)
}

export function storeRoad(b:Batch,d:number,x:number,len:number,steel=false){
  // Straight layups outside the cab view use a coarser profile.
  for(const k of [-1,1]){
    b.box(weatheredRail(b.kit),d,x+k*rail,-.074,.084,.148,len,0xffffff)
    if(steel)b.box('column',d,x+k*rail,-.79,.279,.91,len,green)
  }
  b.box('sleeper',d,x,-.269,2.648,.188,len,0x524435)
  b.box('rubber',d,x+1.199,.074,.149,.174,len-.821,0x423a31)
  b.box('cement',d,x+1.199,.194,.173,.066,len-.867,0xb5ac9d)
}
