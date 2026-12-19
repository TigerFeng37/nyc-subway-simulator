// At Liberty Junction the two outside roads climb, leaving an open cut
// for the pair which curves down onto the former LIRR right of way.
import type {DrawRail} from './way.ts'
import type {Batch} from './geometry.ts'
import {rockaway,otherBranch,k1,k37,towardsBay,f7,f17,flyingEnd} from '../nyc-rockaway-junction.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import {mix} from '../lines.ts'
import {turnoutGear} from './nyc-points.ts'
import {switchEnd} from './liberty-leads.ts'
import {railing,plateGirder} from './nyc-open.ts'
import {interval} from './tunnels.ts'
import {ozone} from '../nyc-queens-branch.ts'
import {ozoneSection} from './ozone-branch.ts'

type Axis=(d:number)=>number
type Row=(d:number)=>number[]
const iron=0x36544c,rail=0x564e40

function deck(b:Batch,a:number,z:number,x:Axis,side:number,walk:boolean,legs:boolean,outer=false){
  for(const k of [-1,1])plateGirder(b,a,z,d=>x(d)+k*.873,.868,iron)
  if(walk){
    const edge=(d:number)=>x(d)+side*2.541
    railing(b,a,z,edge,-.28,side,iron)
    b.sweep('sleeper',a,z,[[-.737*side,-.278],[.052*side,-.278]],rail,.991,1.86,edge)
    b.sweep('column',a,z,[[-.047,-.529],[-.047,-.293],[.047,-.293],[.047,-.529]],iron,1,1.86,edge)
  }
  if(legs)interval(a,z,13.716,d=>{
    b.box('column',d,x(d),-1.321,5.224,.427,.449,iron)
    for(const s of outer?[side]:[-1,1]){
      const v=x(d)+s*(outer?2.195:1.491)
      b.box('column',d,v,-8.04,.211,13.32,.331,iron)
      for(const k of [-1,1])b.box('column',d+k*.161,v,-8.04,.351,13.32,.041,iron)
      b.rod('column',b.coord(d,v,-3.116),b.coord(d,v-1.979*s,-1.461),.176,iron)
      b.box('steel',d,v,-1.696,.506,.36,.514,iron)
    }
  })
}

export function rockawayJunction(b:Batch,a:number,z:number,row:Row,draw:DrawRail){
  const c=b.course,q=rockaway(c)
  if(!q)return false
  const k=c.dir,mid=(a+z)/2,v=towardsBay(q,mid),s=(q.race-mid)*k
  if(v<119)return false
  const storage=(x:Axis,power:number,points:boolean)=>draw(x,power,points,'service')
  if(!q.lefferts&&s>=494.29&&s<540.47){
    // F1 peels off the old F3, which continues between the outside
    // tracks as a storage road. The running train follows F1.
    const stock=(d:number)=>row(d)[k>0?0:1]
    switchEnd(b,a,z,d=>stock(d)-3.86*k,stock,q.race-k*494.29,q.race-k*540.47,storage)
    return false
  }
  if(v>=ozone.lead+ozone.end)return false
  ozoneSection(b,q,a,z)
  if(!q.lefferts&&v>423)return false
  const here=(v:number)=>q.base+k*v
  const bay=(d:number)=>towardsBay(q,d)
  const outside=(d:number)=>row(d)[k>0?0:row(d).length-1]
  const inside=(d:number)=>row(d)[k>0?row(d).length-1:0]
  const lead=(u:number)=>here(u)
  const diagonal=([p,r]:readonly [number,number],west:Axis,east:Axis,laid=false)=>{
    if(v<p||v>=r)return
    const limits={a:here(k>0?p:r),z:here(k>0?r:p)}
    const from=k>0?west:east,to=k>0?east:west
    const x=(d:number)=>mix(from(d),to(d),pointProgress(limits,d))
    if(!laid)draw(x,0,true)
    turnoutGear(b,a,z,limits.a,limits.z,from,to,x,true,true)
  }
  const fulton=(first:Axis,second:Axis,active:boolean)=>{
    if(!active||v<=flyingEnd){
      if(active||v>=f17[0])draw(second,v>=f17[1]&&v<k37[0]?-k:0,false)
      draw(first,v>=191.34?k:0,!active&&v<166)
      const over=Math.abs(v-ozone.crossing)<17.4
      deck(b,a,z,first,k,true,!over&&(v<231||v>=269),true)
      deck(b,a,z,second,-k,v>=f17[0]||active,!over,true)
      if(v>=k37[0]&&v<k37[1]){
        switchEnd(b,a,z,d=>second(d)+3.86*k,second,lead(k37[1]),lead(k37[0]),storage)
      }
      if(v>=k37[1]){
        const third=(d:number)=>second(d)+3.86*k
        storage(third,k,false)
        deck(b,a,z,third,k,false,false)
      }
    }
  }
  const rock=(third:Axis,fourth:Axis,active:boolean)=>{
    if(active&&v>ozone.lead+ozone.bank)return
    draw(third,v>=f17[1]?k:0,false)
    draw(fourth,v>=f17[1]?-k:0,false)
    if(v>ozone.lead+ozone.bank)return
    const legs=v<ozone.lead+104
    deck(b,a,z,third,k,v>=171,legs,true)
    deck(b,a,z,fourth,-k,v>=191.34&&v<ozone.lead+ozone.split,legs,true)
    diagonal(f7,fourth,third)
    const north=(d:number)=>third(d)-7.72*k
    if(active&&v<f17[1])draw(inside,0,v>=f17[0])
    diagonal(f17,north,fourth,active)
  }
  if(q.lefferts)fulton(outside,inside,true)
  else rock(outside,v<f17[1]?d=>outside(d)-3.86*k:inside,true)
  // An independent frame prevents the unused arm from warping around
  // the player's 80-degree curve. Its running surface carries its own Y.
  b.onRail(d=>otherBranch(c,q,d),()=>{
    if(q.lefferts)rock(()=>0,()=>-3.86*k,false)
    else fulton(d=>k*k1(bay(d)),()=>-7.72*k,false)
  })
  return v<=(q.lefferts?flyingEnd:ozone.lead+ozone.bank)
}
