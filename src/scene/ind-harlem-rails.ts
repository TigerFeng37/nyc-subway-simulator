import type {DrawRail} from './way.ts'
import {mix} from '../lines.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import {type Alley,type HarlemRail,chain,within,occupant,railX,railY} from '../nyc-ind-harlem-rails.ts'
import type {StationPoint} from '../nyc-station-points.ts'
import type {Batch} from './geometry.ts'
import {chamber} from './ind-inwood-track.ts'
import {interval} from './tunnels.ts'
import {stationPointDetail,turnoutGear} from './nyc-points.ts'

type Axis=(d:number)=>number
const four:HarlemRail[]=['A1','A3','A4','A2']
const six:HarlemRail[]=['A1','A5','A3','A4','A6','A2']
const lower:HarlemRail[]=['C1','C34','C2']

// Hold every running surface in one geographic frame. The camera may
// be on the upper line or on either leg of the Concourse divergence.
export function harlemSection(b:Batch,q:Alley,a:number,z:number,points:StationPoint[],draw:DrawRail){
  const mid=(a+z)/2,v=chain(q,mid),u=v-q.south
  if(!within(q,v))return false
  const cuts=points.filter(p=>p.a<mid&&p.z>mid)
  const values=new Map<number,ReturnType<typeof occupant>>()
  const ref=(d:number)=>{
    let p=values.get(d)
    if(!p){p=occupant(q,chain(q,d));values.set(d,p)}
    return p
  }
  const x=(road:HarlemRail):Axis=>d=>q.dir*(ref(d).x-railX(q,chain(q,d),road))
  const level=(road:HarlemRail,make:()=>void)=>b.grade(d=>railY(chain(q,d),road)-ref(d).y,make)
  function point(p:StationPoint,roads:HarlemRail[]){
    const row=(q.dir>0?roads:roads.toReversed()).map(x)
    stationPointDetail(b,a,z,p,d=>row.map(at=>at(d)),draw,true,roads===four?'running':'service')
  }
  function cover(left:HarlemRail,right:HarlemRail,bed:boolean){
    const l=x(q.dir<0?left:right),r=x(q.dir<0?right:left)
    chamber(b,a,z,d=>l(d)-1.966,d=>r(d)+1.966,false,bed)
  }
  // A junction in a constant-width tube. The direction of the distance
  // axis changes on the northbound trip, but the toe remains at lo.
  function diagonal(lo:number,hi:number,from:HarlemRail,to:HarlemRail){
    if(v<=lo||v>=hi)return
    const d0=q.origin-q.dir*lo,d1=q.origin-q.dir*hi
    const start=Math.min(d0,d1),end=Math.max(d0,d1)
    const s=x(q.dir<0?from:to),t=x(q.dir<0?to:from)
    const line=(d:number)=>mix(s(d),t(d),pointProgress({a:start,z:end},d))
    const use=to==='C34'?'service':'running'
    draw(line,0,true,use)
    turnoutGear(b,a,z,start,end,s,t,line,true,true,true,use)
  }
  function rail(road:HarlemRail,power:number,open=false){
    const axis=x(road)
    const storage=road==='A5'||road==='A6'||road==='C34'
    draw(axis,power,open,storage?'service':'running')
    if(v>248.81)b.sweep('bed',a,z,[[-1.922,-.383],[1.922,-.383]],0x5d584f,1.826,1.729,axis)
  }
  function branch(lo:number,hi:number,road:HarlemRail,base:HarlemRail,merge=false){
    if(v<lo||v>hi)return false
    const d0=q.origin-q.dir*lo,d1=q.origin-q.dir*hi
    const atStart=(q.dir<0)!==merge,s=x(base),r=x(road)
    const tip=(d:number)=>r(d)+.002
    const terminal=r(merge?d0:d1)-s(merge?d0:d1)
    const t=(d:number)=>s(d)+terminal
    turnoutGear(b,a,z,Math.min(d0,d1),Math.max(d0,d1),atStart?s:t,atStart?t:s,tip,atStart,!atStart,
      true,road==='A5'||road==='A6'?'service':'running')
    return true
  }
  level('A1',()=>{
    cover('A1','A2',v<248.81)
    const switchCut=cuts.some(p=>p.id!=='D13')||u>244.19&&u<289.86||v>158.331&&v<516.99
    for(const road of four){
      const outer=road==='A1'||road==='A2'
      const side=(road==='A1'||road==='A4'?1:-1)*q.dir
      const fork=road==='A3'&&(branch(201.42,248.81,road,'C34')||branch(421.196,474.46,road,'C1'))
      rail(road,switchCut?0:side,fork)
      if(v>248.81&&outer){
        const d=x(road)
        interval(a,z,4.572,(p,j)=>{
          if(j%4===2&&v>516.99)b.box('column',p,d(p)+side*1.859,2.219,.133,4.977,.18,0x594435)
        })
      }
    }
    if(u>=244.19&&v<=199.956)for(const road of ['A5','A6'] as const){
      const trunk=road==='A5'?'A1':'A2'
      const fork=branch(q.south+244.19,q.south+289.86,road,trunk)||branch(158.331,199.956,road,trunk,true)
      rail(road,switchCut||fork?0:road==='A5'?-q.dir:q.dir,fork)
    }
    for(const p of cuts)if(p.id!=='D13')point(p,p.id==='A14'||p.roads===6?six:four)
    // In both directions on the B, a train actually takes one of these
    // diagonals. The A and C continue along their own two outer stems.
    diagonal(201.42,248.81,'A4','C34')
    diagonal(364.65,407.26,'A2','C2')
    diagonal(474.46,516.99,'A1','C1')
  })
  // The middle relay drops first, followed by C2 and C1. Keep the
  // adjacent berms open on approach. No flat diamond beneath A3.
  if(v>201.42)level('C34',()=>{
    if(v>421.196)cover(v>657.741?'C1':'C34',v>589.306?'C2':'C34',true)
    rail('C34',v<248.81||v>589?0:-q.dir)
    for(const p of cuts)if(p.id==='D13')point(p,lower)
  })
  if(v>280.3)level('C2',()=>{
    const fork=branch(280.3,325.92,'C2','A4')
    rail('C2',v<407.26||cuts.length?0:-q.dir,fork)
  })
  if(v>421.196)level('C1',()=>{
    rail('C1',v<516.99||cuts.length?0:q.dir)
  })
  return true
}
