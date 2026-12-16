// On the Ocean Parkway side of West 8 St, the outside tracks once ran
// down to the Culver level. Only the open steel approaches survive. Work
// east from the cut ends so both directions see the same bays and bents.
import {coneyRail,oceanSwitch,type Coney} from '../nyc-coney.ts'
import {smoothstep} from '../lines.ts'
import type {Batch} from './geometry.ts'
import {across,bay,center,directions,girder,knee} from './outdoor-members.ts'

const start=259,count=39
const steel=0x496d63,web=0x3d5d53,cap=0x688478,oxide=0x734c38

export function brightonRamps(b:Batch,p:Coney,a:number,z:number){
  const c=b.course,k=-c.dir,base=p.aquarium!.d,end=start+count*bay
  const lo=Math.max(start,k*((k>0?a:z)-base))
  const hi=Math.min(end,k*((k>0?z:a)-base))
  if(hi<=lo)return
  for(const s of directions){
    // Relative to the outer running road at the points. The old girder
    // disappears under the ties where the switch takes the running road
    // out to the local position. No third rail, ties or extra turnout.
    const offset=(u:number)=>s*(4.264-3.777*smoothstep(oceanSwitch-9,end+11,u))
    const frame=(u:number)=>{
      const r=coneyRail(c,p,base+u*k,'Q',s<0)
      const x=k*offset(u)
      const y=r.y-3.31*(1-smoothstep(191,422,u))
      return {...r,x:r.x-r.dz*x,z:r.z+r.dx*x,y,
        dx:r.dx*k,dz:r.dz*k,yaw:r.yaw+(k<0?Math.PI:0)}
    }
    b.onRail(frame,()=>{
      for(const sign of directions)girder(b,lo,hi,sign*1.211,-.947,.412,1.234,steel)
      for(let i=0;i<count;i++){
        const d=start+i*bay
        if(d<lo||d>=hi)continue
        // The X braces bear on the bottom flanges of both longitudinal
        // girders. A single cross frame is left exposed at the cut.
        for(const sign of directions){
          b.rod('column',b.coord(d,sign*1.197,-1.432),b.coord(d+bay,-sign*1.197,-1.432),
            .067,i%7===1?oxide:web,.128)
          for(const j of [0,1]){
            const v=d+j*bay/2,x=sign*1.211
            b.box('column',v,x,-.937,.374,1.167,.081,cap)
            b.box('column',v,x,-.313,.422,.041,.391,i%4===3?oxide:web)
          }
        }
        across(b,d,-1.288,1.288,-.953,.207,i?.583:1.24,web)
        if(i%3||d>oceanSwitch+12)continue
        const x=s*1.233,inside=-offset(d)-s*.36
        const h=-1.842,foot=1.82-frame(d).y
        across(b,d,Math.min(x,inside)-.32,Math.max(x,inside)+.32,h,.473,.632,web)
        if(foot+.36>=h)continue
        b.box('column',d,x,center(foot,h),.352,h-foot,.44,steel)
        b.box('cement',d,x,foot,.816,.781,.934,0x89877c)
        knee(b,d,x,x-s*1.747,h-.292,1.342,cap)
        if(i<27){
          const next=d+bay*3,low=foot+.522
          b.rod('column',b.coord(d,x,low),b.coord(next,x,h-.31),.069,web,.127)
          b.rod('column',b.coord(d,x,h-.31),b.coord(next,x,low),.069,web,.127)
        }
      }
    })
  }
}
