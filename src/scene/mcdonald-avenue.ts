// The same structures serve the normal F and the diamond F. Dispatching
// stays on the outside tracks through both three-track island stations.
import type {BayContext,Opening} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import type {Crossing} from './paid-station.ts'
import {avenue,street,type Layout,type Line} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {cuts,stationLifts,wells} from './paid-wells.ts'
import {concourse,concourseStair,routeHeader} from './outdoor-concourse.ts'
import {wayfinding} from './union-stairs.ts'
import {houses,type House,drop,green,stairCentre,landing,gateV,bypass,islands,extent} from './mcdonald-plan.ts'
import {wing} from './mcdonald-street.ts'
import {queens,brooklyn,shutter} from './mcdonald-house.ts'
import {controls} from './mcdonald-control.ts'
import {neptune} from './mcdonald-neptune.ts'

const floor=avenue(-drop)

// Avenue X retains the wider treads down to the station house. The
// upper flight has narrower cheeks. The continuous clear strip is the
// walking lane, including on the mid-flight landing.
function narrow(ctx:BayContext,o:Opening){
  const {b,f}=ctx,k=o.ascent!,start=k>0?o.z:o.a
  const run=(o.z-o.a-1.16)/2
  const d=start-k*run/2,high=f,low=f-drop/2
  const c=.329
  for(const s of [-1,1]){
    const x=(s>0?o.r:o.l)-s*c/2
    const length=Math.hypot(run,high-low)
    const at=(u:number,y:number)=>b.coord(start-k*run*u,x-s*.109,high-(high-low)*u+y)
    b.box('column',d,x,(low+high)/2+.194,c,.512,length,green,0,k*Math.atan2(high-low,run))
    for(const h of [.564,.974])b.rod('steel',at(0,h),at(1,h),.032,0xbfbfba)
    for(let j=0;j<=4;j++)b.rod('steel',at(j/4,.194),at(j/4,.974),.035,0xa4a79e)
    ctx.blocks.push({a:o.a,z:o.z,l:x-c/2,r:x+c/2})
  }
  return {...o,l:o.l+c,r:o.r-c}
}

function access(ctx:BayContext,line:Line){
  const {b,deck,id}=ctx
  const {x}=concourse(ctx,drop)
  const side=deck.uptown?1:-1
  const center=deck.island?(deck.left+deck.right)/2:x(side*7.846)
  const destination=routeHeader(ctx,queens,brooklyn,'F')
  const width=deck.island?2.38:id==='F38'?2.033:1.874
  if(id==='F35'){
    const lift=wells(ctx,line,-drop,2.713,deck.uptown?queens:brooklyn,'F',undefined,'Kings Hwy')
    lift.ride(44.931,1,deck.uptown?'EL796':'EL797',0,2.374,2.714)
  }
  for(const q of houses[id]){
    const title=wayfinding(b,'Exit '+q.street,'','',true)
    for(const k of q.pair?[-1,1]:[-q.front]){
      // Street passengers pass below the outer half of the second stair.
      const passage=q.pair&&k===q.front?4.568:0
      concourseStair(ctx,drop,q.v+k*stairCentre,k,center,width,title,destination,green,passage)
      const o=ctx.openings.at(-1)!
      line.flights.push({ctx,o:id==='F38'?narrow(ctx,o):o,from:0,to:-drop})
    }
  }
}

export function hangingFloor(state:Layout,q:House){
  const {id}=state.main
  const {a,z,width}=extent(id,q)
  const {front:k,v}=q
  if(!islands(id))for(const s of [-1,1]){
    const to=q.closed?1.114:bypass(q,s)?1.81:landing-.045
    state.rooms.push(box(floor,v-k*(landing+.19),v+k*(q.pair?landing+.19:to),s*(width+.086),s*(wing-.132)))
    if(q.closed)continue
    state.rooms.push(box(floor,v-shutter+.185,v+shutter-.185,s*(width-1.371),s*(width+.476)))
    for(const j of [-1,1]){
      const u=v+j*(shutter-.114)
      state.blocks.push(box(floor,u-.076,u+.076,s*(width-1.068),s*(width+.104)))
    }
  }
  if(q.closed)return []
  const back=islands(id)?(k>0?a+.187:z-.187):v-k*3.779
  state.rooms.push(box(floor,back,v+k*gateV,-width+.146,width-.146))
  const reach=islands(id)?width-.576:7.861
  return [{axis:street(-drop),a:-reach,z:reach,lanes:[-v-.616,-v+.616],spacing:1.228}]
}

function build(state:Layout,b:Batch){
  cuts(state,-drop)
  if(state.main.id==='F35')stationLifts(state,b)
  return houses[state.main.id].flatMap(q=>{
    controls(state,b,q)
    return hangingFloor(state,q)
  })
}

export const mcdonaldLine:Crossing[]=Object.entries(houses).map(([id,parts])=>({
  tracks:{[id]:{service:'F',grid:avenue(0)}},access,
  parts:[{name:parts.map(p=>p.street).join(' / '),make:build}]
}))
mcdonaldLine.push(neptune)
