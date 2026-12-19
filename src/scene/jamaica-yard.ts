// Each local/express pair in the upper tunnel feeds its own ramp. At
// 75 Avenue the two ramps have become a four-track lay-up level. On the
// far side of Kew Gardens the other two yard leads rejoin the main line.
import {mix,smoothstep} from '../lines.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import {boulevard,boulevardMark,boulevardNorth,type Boulevard} from '../nyc-queens-blvd.ts'
import {forestSwitch,forestThroat,unionThroat,boulevardPitch} from '../nyc-queens-points.ts'
import {covered,descent,lowerPair,yardDepth,yardFall,yardGrade,type YardRamp} from '../nyc-jamaica-yard.ts'
import {type Batch,HALF} from './geometry.ts'
import {slab} from './nyc-cut-cover.ts'
import {turnoutGear} from './nyc-points.ts'
import {type Axis,yardWells,darkRoad} from './yard-well.ts'

type Row=(d:number)=>number[]
type Draw=(x:Axis,power:number,points:boolean)=>void
const curb=1.93
const sides=[-1,1]
const mean=(row:Row,d:number)=>(row(d)[1]+row(d)[2])/2

function leads(p:YardRamp,row:Row,k:number):Axis{
  const i=k>0?0:2
  return d=>{
    const x=(row(d)[i]+row(d)[i+1])/2
    const next=mean(row,d)+k*(p.direction>0?6.105:6.385)
    return mix(x,next,smoothstep(covered-26,covered,descent(p,d)))
  }
}
function branching(b:Batch,a:number,z:number,p:YardRamp,row:Row,draw:Draw){
  const entering=p.direction*b.course.dir<0
  for(const k of sides){
    const center=leads(p,row,k)
    for(const i of k>0?[0,1]:[2,3]){
      const stock=(d:number)=>row(d)[i],from=entering?stock:center,to=entering?center:stock
      const path=(d:number)=>mix(from(d),to(d),pointProgress(p,d))
      draw(path,0,true)
      turnoutGear(b,a,z,p.a,p.z,from,to,path,entering,!entering,true,'service')
    }
  }
}

// The two wells have separate walls and a continuous express floor
// between them. Leave the outside bench walls to the regular IND tunnel.
export function jamaicaFloor(b:Batch,a:number,z:number,p:YardRamp,row:Row,west:Axis,east:Axis,bed:number){
  if(descent(p,(a+z)/2)<yardFall)return false
  const portal=boulevardMark(p.q,p.to+p.direction*covered)
  return yardWells(b,a,z,k=>leads(p,row,k),west,east,bed,d=>yardGrade(p,d),portal)
}

function lowerTunnel(b:Batch,a:number,z:number,q:Boulevard,row:Row,s:number){
  const v=s-q.union,dir=q.dir,pitch=boulevardPitch/2
  const position=(d:number)=>lowerPair(q,boulevardNorth(q,d))
  const center=(d:number)=>mean(row,d)-dir*position(d).x
  const outer=(k:number):Axis=>d=>center(d)+k*position(d).half
  const lane=(k:number):Axis=>d=>mean(row,d)+k*pitch
  const w=(d:number)=>outer(-1)(d)-curb,e=(d:number)=>outer(1)(d)+curb
  const first=s<456.5||v>197
  if(first){
    // The two open cuts close separately before the inner walls end.
    for(const k of sides){
      const x=outer(k)
      b.sweep('bed',a,z,[[-curb,-.39],[curb,-.39]],0x443f38,2,1.52,x)
      b.sweep('liner',a,z,[[-curb,4.71],[curb,4.71]],0x665e58,2,1.52,x)
      for(const j of sides)b.sweep('cement',a,z,[[j*curb,-.39],[j*curb,4.71]],0x5c574e,2,1.52,x)
    }
  }else{
    slab(b,a,z,w,e,-.39,'bed',0x423c36,2.5,2.5)
    slab(b,a,z,w,e,4.71,'liner',0x564e45,2.5,2.5)
    for(const edge of [w,e])b.sweep('cement',a,z,[[0,-.39,.46],[0,2.47],[0,4.71,.51]],0x58544c,2.4,2.5,edge)
  }
  for(const k of sides){
    darkRoad(b,a,z,outer(k))
    if(s>492.94&&v< -417)darkRoad(b,a,z,lane(k))
  }
  const join=(start:number,end:number,left:Axis,right:Axis,both=true)=>{
    if(s<start||s>end)return
    const u=boulevardMark(q,start),v=boulevardMark(q,end)
    const area={a:Math.min(u,v),z:Math.max(u,v)}
    const rail=(x:Axis,y:Axis)=>darkRoad(b,a,z,d=>mix(x(d),y(d),pointProgress(area,d)))
    if(both||dir<0)rail(left,right)
    if(both||dir>0)rail(right,left)
  }
  for(const k of sides){
    join(456.5,492.94,outer(k),lane(k),false)
    join(forestSwitch.a,forestSwitch.z,outer(k),lane(k))
    join(q.union-417,q.union-372,lane(k),outer(k),false)
  }
  join(492.94,526.03,lane(-1),lane(1))
  join(q.union-296,q.union-262.6,outer(-1),outer(1))
  join(q.union+169.34,q.union+196.86,outer(-1),outer(1))
  for(let i=Math.ceil(a/15.24);i*15.24<z;i++){
    const d=i*15.24,k=i%2?1:-1,x=outer(k)(d)+k*1.802
    b.box('lamp',d,x,2.497,.116,.158,.687,i%6?0xc6dfe8:0xffcf8f)
    b.face('reflection',d,x-k*.1,2.51,2.12,2.58,-k*HALF,0xece0c3)
  }
}

export function jamaicaRails(b:Batch,a:number,z:number,p:YardRamp|undefined,row:Row,draw:Draw){
  if(p){
    if(descent(p,(a+z)/2)<0)return branching(b,a,z,p,row,draw)
    b.grade(d=>yardGrade(p,d),()=>{
      for(const k of sides)draw(leads(p,row,k),k,false)
    })
    return
  }
  const q=boulevard(b.course)
  if(!q)return
  const s=boulevardNorth(q,(a+z)/2),v=s-q.union
  if(s<forestThroat.z+covered||v>unionThroat.a-covered||v> -48&&v<56||q.local&&s>493)return
  b.grade(()=>-yardDepth,()=>lowerTunnel(b,a,z,q,row,s))
}
