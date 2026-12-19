// 62 St / New Utrecht Av, complex 615. The two outdoor railways stay
// visible from the open-sided paid connection, including during a ride.
import {platformRailUse} from '../nyc-rail-use.ts'
import type {Batch} from './geometry.ts'
import type {Layout,Line} from './hub-plan.ts'
import type {Crossing} from './paid-station.ts'
import {utrechtSite} from '../nyc-utrecht.ts'
import {approach,mixed} from './mixed-station.ts'
import {railsAt} from './way.ts'
import {ballastBed} from './track-ballast.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {run} from './hub-room.ts'
import {access,cabins,green,seaBeach,street,westEnd} from './utrecht-plan.ts'
import {houses} from './utrecht-house.ts'
import {bridges} from './utrecht-bridge.ts'
import {bayRidge,streetDecks} from './utrecht-street.ts'

// The Sea Beach secondary scene is below grade. Continue the four
// trackways in ballast between the retaining walls, not on an el deck.
function roads(line:Line){
  if(line.id==='B16')return approach(line)
  const {b,north,plan:{rails}}=line.ctx[0]
  const d=(s:number)=>line.axis.d+north*s
  const a=Math.min(d(-149),d(161)),z=Math.max(d(-149),d(161))
  for(const [i,x] of rails.entries()){
    const storage=(x-line.axis.x)*north<0&&Math.abs(x-line.axis.x)<3
    if(storage)ballastBed(b,a,z,()=>x)
    else railsAt(b,a,z,false,false,true,()=>x,i%2?-1:1,false,platformRailUse(line.id,i,rails.length,b.course.dir))
  }
  const top=street-line.axis.h+1.134
  const concrete=exteriorSkin(b,'concrete'),wire=exteriorSkin(b,'wire')
  for(const [start,end] of [[-149,-93.5],[93.5,161]]){
    const lo=Math.min(d(start),d(end)),hi=Math.max(d(start),d(end))
    for(const k of [-1,1]){
      const x=line.axis.x+8.061*k
      const edge=top-(start>0?.416:0)
      b.sweep(concrete,lo,hi,[[x,-.53,.52],[x,edge,.88],[x+k*.737,edge]],0xaba99a,2.79)
      const f=start>0?d(157):lo,t=start>0?d(end):hi
      const first=Math.min(f,t),last=Math.max(f,t)
      b.sweep(wire,first,last,[[x,top],[x,top+1.251]],0x596859,1.32)
      b.pipe('column',first,last,x,top+1.234,.032,green)
      for(let u=lo;u<hi;u+=3.048){
        b.box('cement',u,x,edge/2,.319,edge+.18,.318,0x9e998a)
        if(u>=first&&u<=last)b.pole('column',u,x,top+.627,.039,1.253,green)
      }
    }
    // Keep the far seam in shadow under the next cross street.
    const u=d(start>0?end:start)
    b.box('cement',u,line.axis.x,top-.306,21.7,.581,13.126,0x807969)
    for(const k of [-1,1])b.box('column',u+k*6.522,line.axis.x,top-.276,20.547,.547,.237,green)
  }
}

function storage(state:Layout,b:Batch){
  run(state,b,seaBeach.grid,()=>{
    // Between the two local tracks one road carries stacked materials.
    // The other inside track and both passenger roads stay clear.
    const x=-1.93,bed=-1.361
    for(const d of [-52.356,-41.918,12.4,29.8,59.1]){
      for(let j=0;j<4;j++)for(let k=0;k<5;k++){
        b.box('sleeper',d+.248*k,x,bed+.078+j*.196,2.557,.191,.24,(j+k)%2?0x755f48:0x64503e)
      }
      for(const k of [-1,1])b.box('steel',d+.496,x+k*.893,bed+.766,.061,.038,1.241,0x766f5f)
    }
    for(const d of [-22.264,42.433])for(let j=0;j<7;j++){
      b.pipe('grime',d,d+11.527,x+.172*(j-3),bed+.069,.076,0x965c37)
    }
  })
}

export const utrecht:Crossing={
  ...mixed(utrechtSite,['N04','B16'],seaBeach.grid.h-5,roads),
  tracks:{B16:westEnd,N04:seaBeach},
  access,
  parts:[
    {name:'Sea Beach station houses',make:houses},
    {name:'West End mezzanines and transfer bridge',make:bridges},
    {name:'New Utrecht Avenue elevators',make:cabins},
    {name:'Avenue bridges and station forecourts',make:streetDecks},
    {name:'Bay Ridge freight cut',make:bayRidge},
    {name:'Sea Beach storage',make:storage}
  ]
}
