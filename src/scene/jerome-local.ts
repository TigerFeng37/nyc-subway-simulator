import type {BayContext} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import {avenue,roomFrame,type Line,type Layout} from './hub-plan.ts'
import {installLift} from './hub-lift.ts'
import {box} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {concourse,concourseStair,routeHeader} from './outdoor-concourse.ts'
import {gateArrow} from './union-signs.ts'
import {carX,drop,green} from './jerome-plan.ts'
import {localPlans,localRun,fordham,controls} from './jerome-local-plan.ts'

const hall=avenue(-drop),platform=avenue(0)
function access(ctx:BayContext,line:Line){
  const {deck,b,id}=ctx,side=deck.uptown?1:-1
  const plan=localPlans[id],{south,north}=plan
  const {x,rect}=concourse(ctx,drop)
  const destination=routeHeader(ctx,'Woodlawn','Manhattan & Brooklyn','4')
  const title=gateArrow(b,plan.street,0,id==='407')
  const middle=(deck.left+deck.right)/2
  for(const [d,k] of [[south,-1],[north,1]]){
    concourseStair(ctx,drop,d,k,deck.island?middle:x(side*7.857),deck.island?2.257:1.868,title,destination,green)
    line.flights.push({ctx,o:ctx.openings.at(-1)!,from:0,to:-drop})
  }
  if(id==='407'){
    const {d}=fordham(side)
    ctx.openings.push({...rect(d-1.28,d+1.28,side*carX-1.266,side*carX+1.266),opening:'up'})
  }
  if(id==='409'){
    // Future elevator footprints occupy the center of each island.
    const d=line.axis.d+ctx.north*plan.center
    ctx.blocks.push({a:d-1.803,z:d+1.803,l:middle-1.244,r:middle+1.244})
  }
}

function crossover(state:Layout,b:Batch){
  const {id}=state.main,{center}=localPlans[id],[a,z]=localRun(id)
  cuts(state,-drop)
  const width=id==='409'?8.958:9.291
  state.rooms.push(box(hall,a+.117,z-.117,-width,width))
  for(const s of [-1,1]){
    const {d,w,booth}=controls(id,s)
    state.blocks.push(box(hall,d-w/2-.195,d+w/2+.195,s*7.993,s*9.63))
    if(booth!==undefined)state.blocks.push(box(hall,booth-1.18,booth+1.18,-9.632,-7.055))
    if(id==='407'){
      const {d:u,code}=fordham(s),x=s*carX
      state.rooms.push(box(hall,u-1.49,u+4.208,s*8.121,s*11.864),
        box(platform,u-5.112,u-1.113,s*8.124,s*11.834))
      state.blocks.push(box(hall,u-1.286,u+1.245,x-1.269,x+1.269))
      installLift(state,b,{axis:roomFrame(x,u+1.245,-drop,Math.PI),
        code,rise:drop,width:2.137,depth:2.49,door:1.182,through:true,startUp:true})
    }
    if(id==='409'){
      state.blocks.push(box(hall,center-1.803,center+1.803,s*3.121,s*5.962))
    }
  }
  return [{axis:hall,a:a+2.378,z:z-2.378,lanes:[-1.063,1.063],spacing:8.671}]
}

export const jeromeLocals:Crossing[]=Object.entries(localPlans).map(([id,{street}])=>({
  tracks:{[id]:{service:'4',grid:platform}},access,
  parts:[{name:street,make:crossover}]
}))
