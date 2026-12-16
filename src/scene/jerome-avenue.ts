// The two 167 Street fare lines share the undertrack crossing. At
// 170 Street only the original southern fare floor connects both sides.
import type {BayContext} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import {avenue,roomFrame,type Line,type Layout} from './hub-plan.ts'
import {installLift} from './hub-lift.ts'
import {box} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {concourse,concourseStair,routeHeader} from './outdoor-concourse.ts'
import {gateArrow} from './union-signs.ts'
import {bay,carD,carX,drop,green,jeromeExit,jeromeStairs,macombs,mouth,riverExit,riverStairs,vestibule} from './jerome-plan.ts'

const hall=avenue(-drop),platform=avenue(0)
function access(ctx:BayContext,line:Line){
  const {deck,b,id}=ctx,river=id==='413',side=deck.uptown?1:-1
  const {x,rect}=concourse(ctx,drop)
  const destination=routeHeader(ctx,'Woodlawn','Manhattan & Brooklyn','4')
  for(const [d,k] of river?riverStairs:jeromeStairs){
    const where=river?riverExit:d>30?macombs:jeromeExit
    concourseStair(ctx,drop,d,k,x(side*7.857),1.868,
      gateArrow(b,where,0,where===jeromeExit),destination,green)
    line.flights.push({ctx,o:ctx.openings.at(-1)!,from:0,to:-drop})
  }
  if(!river){
    // Only the shaft cuts the ceiling of the fare floor. Its full width
    // is outboard of the train platform, preserving the boarding lane.
    const shaft=rect(mouth-.035,carD+1.28,side*(carX-1.266),side*(carX+1.266))
    ctx.openings.push({...shaft,l:Math.min(shaft.l,shaft.r),r:Math.max(shaft.l,shaft.r),opening:'up'})
  }
}

function river(state:Layout){
  cuts(state,-drop)
  state.rooms.push(box(hall,4.062,44.485,-8.176,9.44),box(hall,18.514,30.498,8.417,11.28))
  state.blocks.push(box(hall,17.426,31.405,-9,-7.746),box(hall,18.682,20.952,-8.35,-6.083),
    box(hall,15.017,18.332,6.745,10),box(hall,30.676,33.875,6.745,10))
  return [{axis:hall,a:7.36,z:41.206,lanes:[-1.172,1.172],spacing:9.048}]
}

function jerome(state:Layout,b:Batch){
  cuts(state,-drop)
  state.rooms.push(box(hall,-22.925,11.432,-11.848,11.848))
  state.blocks.push(box(hall,-8.869,-6.631,-8.456,-6.182))
  for(const side of [-1,1]){
    const x=side*carX
    state.rooms.push(box(hall,34.345,47.983,side*5.584,side*12.242),
      box(platform,vestibule+.049,mouth+.136,side*8.124,side*11.834))
    state.blocks.push(box(hall,mouth-.042,carD+1.245,x-1.269,x+1.269))
    state.blocks.push(box(hall,-23.15,-8.871,side*8.244,side*12))
    // Through cars. The platform lobby looks north onto the doors and
    // the lower landing is on the far side, beside the returning stairs.
    const axis=roomFrame(x,carD+1.245,-drop,Math.PI)
    installLift(state,b,{axis,code:bay(side),rise:drop,width:2.137,depth:2.49,door:1.182,through:true,startUp:true})
  }
  return [{axis:hall,a:-11.492,z:9.46,lanes:[-1.253,1.253],spacing:7.812}]
}

export const river167:Crossing={
  tracks:{'413':{service:'4',grid:platform}},access,
  parts:[{name:'River Avenue · E 167 Street',make:river}]
}
export const jerome170:Crossing={
  tracks:{'412':{service:'4',grid:platform}},access,
  parts:[{name:'E 170 Street and Macombs Road',make:jerome}]
}
