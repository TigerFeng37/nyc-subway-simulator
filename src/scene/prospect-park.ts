// The shuttle shares the Manhattan island with the Brighton trains.
// All four tracks use the same station grid, including an SF origin.
import type {Crossing} from './paid-station.ts'
import {avenue,type Layout,type Line} from './hub-plan.ts'
import {box,room,run,side,strip} from './hub-room.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import {wells,cuts} from './paid-wells.ts'
import {entrance} from './prospect-entrances.ts'
import {lincoln,lincolnFront,liftBridge,lowerLift} from './prospect-elevators.ts'
import {placeHouse} from './prospect-house.ts'

const empire=avenue(4.752),roof=3.114
function access(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown
  const title=up?'Manhattan & Franklin Av':'Brighton Beach|& Coney Island',trains=up?'BQS':'BQ'
  const south=wells(ctx,line,lincoln.h,roof,title,trains,undefined,'Exit Lincoln Rd')
  south.stairs(-85,-1,3.114)
  lowerLift(ctx,line)
  const north=wells(ctx,line,empire.h,roof,title,trains,undefined,'Exit Flatbush Av & Ocean Av')
  // P5/P6 face the open cut. P7/P9 open onto the narrower inner
  // platform beyond the portal, alongside the Manhattan tracks.
  north.stairs(18.5,1,up?2.5908:2.7432)
  north.stairs(36,-1,up?1.3716:1.524,up?-1.126:1.126)
}

function hall(state:Layout,b:Batch,north:boolean){
  const axis=north?empire:lincoln,k=north?1:-1
  const q=box(axis,north?12.8:-99,north?42:lincolnFront,-11.2,11.2)
  const r=5.7
  room(state,b,q,roof,cuts(state,axis.h,(_,f)=>!f.lift).holes)
  const doors=north?[]:[liftBridge(state,b,true),liftBridge(state,b,false)]
  for(const sideId of [-1,1,-2,2])
    side(state,b,q,sideId,roof,sideId===2*k?[[-r,r]]:sideId===2?doors:[],0x566d4d)
  run(state,b,axis,()=>{
    for(const x of [-9.9,-4.28,0,4.28,9.9])strip(b,q.a+.15,q.z-.15,x,roof-.045)
  })
  entrance(state,b,q,north,roof,r)
  return [{axis,a:q.a+.57,z:q.z-.57,lanes:[-1.79,1.79],spacing:12}]
}

export const prospectPark:Crossing={
  tracks:{D26:{service:'Q',grid:avenue(0)}},access,
  parts:[
    {name:'Lincoln Road',make:(state,b)=>hall(state,b,false)},
    {name:'Flatbush Avenue',make:(state,b)=>hall(state,b,true)}
  ]
}

const bridge=avenue(0)
export const parkPlace:Crossing={
  tracks:{S03:{service:'SF',grid:bridge}},
  access(ctx){ctx.fare(-14.96,'Park Pl & Prospect Pl',4.67,undefined,true)},
  parts:[{name:'Park Place',make:placeHouse}]
}

export {prospectRoof,prospectWall,prospectDetails} from './prospect-platform.ts'
