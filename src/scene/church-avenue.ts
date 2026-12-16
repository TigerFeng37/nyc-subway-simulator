// IND Church Avenue. Five stairs serve each island. A crew complex
// interrupts the mezzanine between Albemarle Road and Church Avenue.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {type Batch,PI} from './geometry.ts'
import {avenue,street,position,type Layout,type Line} from './hub-plan.ts'
import {box,run,blade} from './hub-room.ts'
import {wells,stationLifts} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {windsorStair} from './windsor-platform.ts'
import {height,roof,pitch,shell,lights,wall,door,posters} from './windsor-hall.ts'
import {churchBeam,churchEnds,churchLift,upperGuard} from './church-platform.ts'
import {northExit,southExit,half,northGate,southGate,churchFare,churchStreets} from './church-fares.ts'
import {churchRamp} from './church-ramp.ts'

const axis=avenue(height),northLimit=6.858,southLimit=-8.073
const queens='Manhattan & Queens',coney='Coney Island'
const stairs=[17.716,42.669,73.819,-17.528,-73.835]

function access(ctx:BayContext,line:Line){
  const east=ctx.deck.uptown
  const go=(north:boolean)=>wells(ctx,line,height,roof,east?queens:coney,
    east?'FG':'F',undefined,north?northExit:southExit)
  for(const d of stairs){
    const o=go(d>0).stairs(d,Math.sign(d),1.928)
    windsorStair(ctx,o)
    upperGuard(ctx,o)
  }
  const code=east?'EL374':'EL375'
  churchLift(ctx,go(false).ride(-58.762,-1,code,0,2.446,2.59),code)
  churchEnds(ctx)
}

function mezzanine(state:Layout,b:Batch,north:boolean){
  const a=north?northLimit:-155.186,z=north?115.296:southLimit
  const gate=north?northGate:southGate
  const exits=north?northExit:southExit
  const l=-half,r=half
  shell(state,b,axis,a,z,l,r)
  state.rooms.push(box(axis,north?a+.131:gate+.841,north?gate-.852:z-.131,l+.194,r-.194))
  const landings=state.main.flights.map(q=>{
    const {o}=q
    return position(state.main.axis,o.ascent!>0?o.z:o.a,(o.l+o.r)/2).v
  })
  run(state,b,axis,()=>{
    if(north){
      for(const k of [-1,1])wall(b,a,z,k*half,-k,[[97.331,112.488]])
    }else{
      for(const k of [-1,1])wall(b,-97.836,z,k*half,-k)
    }
    lights(b,a,z,[-9.383,-4.184,4.184,9.383])
    if(!north)lights(b,a,-96.327,[0])
    // Low cream soffit beams at five-foot intervals behind two files
    // of green columns. Leave a clear cross aisle at every landing.
    for(let i=Math.ceil(3*a/pitch);i*pitch/3<z;i++){
      const v=i*pitch/3
      if(i%3)b.box('base',v,0,roof-.058,r-l,.116,.196,0xe6e0d5)
      if(i%3||Math.abs(v-gate)<4.572||landings.some(d=>Math.abs(d-v)<2.605))continue
      if(!north&&v> -54&&v< -34)continue
      for(const x of [-2.863,2.863]){
        churchBeam(b,v,x,0,roof-.096)
        state.blocks.push(box(axis,v-.177,v+.177,x-.175,x+.175))
      }
    }
    for(const k of [-1,1]){
      for(const v of north?[12.255,32.149,86.531]:[-13.617,-49.112,-88.799])door(b,v,k*half,-k)
      posters(b,k*half,-k,north?[25.363,52.84,67.097,93.46]:[-25.419,-56.347,-67.921,-83.949])
    }
    for(const v of north?[33.816,58.947,84.331]:[-32.306,-54.425,-81.647,-91.513]){
      const title=wayfinding(b,exits),back=wayfinding(b,'Trains','FG')
      blade(b,v,0,roof-.192,2.908,north?title:back,north?back:title)
    }
    // Ventilated doors and surface-mounted conduits in the crew wall.
    for(const k of [-1,1]){
      const d=north?a:z,x=4.016*k
      b.box('column',d,x,1.062,1.197,2.124,.14,0x333438)
      b.box('paint',d+(north?.08:-.08),x,1.04,1.072,2.08,.049,0xa79f89)
      for(let j=0;j<7;j++)b.box('base',d+(north?.107:-.107),x,.213+j*.062,.865,.032,.032,0x4d4a40)
      b.box('steel',d+(north?.129:-.129),x+k*.431,1.042,.063,.162,.073,0x878982)
      for(let i=0;i<3;i++)b.box('steel',d+(north?.09:-.09),x-k*(.718+i*.118),roof/2,.059,roof,.067,0x747774)
      b.box('column',d+(north?.12:-.12),x,1.694,.586,.287,.035,0x212526)
    }
  })
  run(state,b,street(height),()=>{
    const east=wayfinding(b,queens,'FG'),west=wayfinding(b,coney,'F')
    for(const v of north?[24.123,48.862,79.965]:[-24.433,-61.732,-80.067]){
      for(const u of [-3.683,3.683])blade(b,u,-v,roof-.187,2.172,east,west)
    }
    if(north)for(const k of [-1,1]){
      b.box('rubber',k*2.466,-northLimit-.088,1.406,.073,1.173,.65,0x2d3934)
      b.face(k>0?'ad1':'ad3',2.466*k,-northLimit-.134,1.406,.598,1.122,-PI/2)
    }
  })
  churchFare(state,b,north)
  churchStreets(state,b,north)
}

function make(state:Layout,b:Batch){
  mezzanine(state,b,true)
  mezzanine(state,b,false)
  churchRamp(state,b)
  stationLifts(state,b)
  return [
    {axis,a:8.527,z:86.262,lanes:[-1.743,1.743],spacing:19.633},
    {axis,a:-37.311,z:-10.089,lanes:[-1.743,1.743],spacing:19.633},
    {axis,a:-91.461,z:-50.941,lanes:[-1.743,1.743],spacing:19.633}
  ]
}

export const churchAvenue:Crossing={
  tracks:{F27:{service:'F',grid:avenue(0)}},
  access,parts:[{name:'Church Avenue and Albemarle Road',make}]
}
