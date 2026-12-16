import type {BayContext} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import {avenue,roomFrame,type Line,type Layout} from './hub-plan.ts'
import {installLift} from './hub-lift.ts'
import {box} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {concourse,concourseStair,routeHeader} from './outdoor-concourse.ts'
import {gateArrow} from './union-signs.ts'
import {green} from './jerome-plan.ts'
import {northPlans,mosholuLift,parkway,parkwayDrop,streetRise} from './jerome-north-plan.ts'

const platform=avenue(0)
function access(ctx:BayContext,line:Line){
  const {deck,b,id}=ctx,side=deck.uptown?1:-1
  const {stairs,street,drop}=northPlans[id]
  const {x,rect}=concourse(ctx,drop)
  const destination=routeHeader(ctx,id==='401'?'Manhattan & Brooklyn':'Woodlawn','Manhattan & Brooklyn','4')
  for(const [d,k] of stairs){
    const title=gateArrow(b,id==='402'?parkway(d):street,0,id==='402'&&d>0)
    const width=id==='401'?1.793:id==='402'?1.958:1.682
    const center=id==='401'?x(0):x(side*(id==='402'?8.472:8.045))
    concourseStair(ctx,drop,d,k,center,width,title,destination,green)
    line.flights.push({ctx,o:ctx.openings.at(-1)!,from:0,to:-drop})
  }
  if(id==='402'){
    const {d,x:v}=mosholuLift(side)
    ctx.openings.push({...rect(d-1.289,d+1.289,v-1.295,v+1.295),opening:'up'})
  }
}

function parkwayLifts(state:Layout,b:Batch){
  const hall=avenue(-parkwayDrop),sidewalk=avenue(-streetRise)
  for(const s of [-1,1]){
    const {d,x,entry,door,code}=mosholuLift(s)
    const street=s>0
    const rise=street?streetRise:parkwayDrop
    const axis=roomFrame(x,d+1.245,-rise,Math.PI)
    state.rooms.push(box(platform,entry+.048,door+.09,s*9.79,x+s*1.246))
    state.blocks.push(box(hall,d-1.275,d+1.272,x-1.266,x+1.266))
    if(street)state.rooms.push(box(sidewalk,d+1.168,d+7.206,x-1.755,x+1.625))
    installLift(state,b,{axis,code,rise,through:true,startUp:true,glazed:true,
      width:2.137,depth:2.49,door:1.182,
      intermediate:street?[{height:rise-parkwayDrop,through:true}]:undefined,
      labels:street?['Mosholu Pkwy North','Transfer mezzanine','Woodlawn-bound 4']:undefined})
  }
}

function crossing(state:Layout,b:Batch){
  const {id}=state.main,{drop,houses}=northPlans[id]
  const hall=avenue(-drop)
  cuts(state,-drop)
  for(const {start,end,left,right} of houses)
    state.rooms.push(box(hall,start+.197,end-.188,left+.196,right-.196))
  if(id==='402'){
    // The north pair flank the two new elevator bays. The opposite
    // mezzanine has one bank of full-height turnstiles.
    state.blocks.push(box(hall,37.131,44.578,-16,-14.126),box(hall,26.451,33.497,14.126,16),
      box(hall,44.428,46.952,-16,-12.622),box(hall,-38.664,-30.155,-11,-9.442),
      box(hall,-38.664,-30.155,9.442,11))
    parkwayLifts(state,b)
  }
  if(id==='405'){
    state.blocks.push(box(hall,10.354,16.517,-9.636,9.636),box(hall,8.676,11.445,-6.331,-3.804),
      box(hall,-24.178,-21.996,-5.88,5.88))
  }
  if(id==='401'){
    for(const k of [-1,1])state.blocks.push(box(hall,16.034,62.237,4.157*k,9.012*k))
    state.blocks.push(box(hall,78.284,89,-9.252,9.252),box(hall,76.472,79.564,-6.874,-4.376),
      box(hall,69.16,74.081,-8.955,-6.06),box(hall,65.018,73.515,6.642,9.131))
  }
  return houses.map(({start,end})=>({
    axis:hall,a:start+2.797,z:end-(id==='401'?12.442:id==='405'?8.33:2.826),
    lanes:id==='401'?[-2.776,2.776]:[-1.062,1.062],spacing:9.019
  }))
}

export const jeromeNorth:Crossing[]=Object.entries(northPlans).map(([id,{street}])=>({
  tracks:{[id]:{service:'4',grid:platform}},access,
  parts:[{name:street,make:crossing}]
}))
