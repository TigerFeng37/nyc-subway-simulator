import {avenue,position,type Layout} from './hub-plan.ts'
import {at,box} from './hub-room.ts'
import {convex} from './hub-corridor.ts'
import {atlasAccess} from './atlas-access.ts'
import type {Crossing} from './paid-station.ts'
import {smithBank} from './smith-banks.ts'
import {smithFare,smithTurn} from './smith-house.ts'
import {smithPlan,upperRun,lowerRun,upper,entry,offset,hood,upperMachines,lowerMachines} from './smith-plan.ts'

function gallery(state:Layout){
  const {main}=state,{ctx,top,u}=smithPlan(main)
  const axis=avenue(upper)
  const edge=ctx.openings[0]
  const head=position(main.axis,ctx.north>0?edge.z:edge.a,0).v
  const half=(ctx.plan.right-ctx.plan.left)/2+.35
  state.rooms.push(box(axis,head-.334,entry,u-half+.136,u+half-.136))
  convex(state,[[u+offset-3.84,entry],[u+offset+3.84,entry],at(top,0,hood),at(top,0,-hood)],upper,[0,2])
  return [{axis:{...axis,s:1,c:0},a:u-9.774,z:u+9.774,lanes:[-101.189,-103.193],spacing:10.681}]
}

export const smithNinth:Crossing={
  tracks:{F22:{service:'F',grid:avenue(0)}},
  access(ctx,line){
    const first=ctx.openings.length
    atlasAccess(ctx)
    for(const o of ctx.openings.slice(first))line.flights.push({ctx,o,from:0,to:upper})
  },
  parts:[
    {name:'Culver Viaduct crossunder',make:gallery},
    {name:'Smith and Ninth escalator towers',make(state,b){
      const {top,low}=smithPlan(state.main)
      smithBank(state,b,top,upperRun,upper,upperMachines)
      smithTurn(state,b,top)
      smithBank(state,b,low,lowerRun,top.h,lowerMachines)
    }},
    {name:'Ninth Street station house',make:smithFare}
  ]
}
