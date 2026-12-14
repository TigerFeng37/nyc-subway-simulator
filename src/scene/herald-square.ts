// 34 St–Herald Sq. ESD Penn Station Area FEIS figures 14-8a through
// 14-8d give separate drawings of both platform sets, the three northern
// mezzanines, and the 32 St link beneath the free concourse to PATH.
import type {Crossing} from './paid-station.ts'
import {avenue,roomFrame,street,position,type Line,type Layout,type Flight,type Room} from './hub-plan.ts'
import {blade,run,skin,strip,type XY} from './hub-room.ts'
import {convex} from './hub-corridor.ts'
import {aperture,spanFlight} from './hub-paid.ts'
import {perimeter,type Entrance} from './paid-boundary.ts'
import {cuts,wells} from './paid-wells.ts'
import {connector} from './union-gallery-signs.ts'
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {wayfinding} from './union-stairs.ts'
import {heraldTrim} from './herald-finish.ts'

// The Sixth Avenue platform ends do not line up. Use their midpoint,
// with positive v toward 42 St. The Broadway tracks swing NW overhead.
const low=4.06,mid=7,high=9.94,bmt=high-low
const lowerRoof=2.768,upperRoof=3.397
const broadway=(h:number)=>roomFrame(2.513,-24.931,h,-20.875*Math.PI/180)
const ind='to-D17',broad='to-R17'
const streetNorth='Exit 34 St & Broadway',streetSouth='Exit 32 St & Broadway'
const center=(q:Flight,line:Line)=>position(line.axis,(q.o.a+q.o.z)/2,(q.o.l+q.o.r)/2)
const north=(line:Line,q:Flight)=>center(q,line).v> -35

function access(ctx:BayContext,line:Line){
  const {deck:{uptown:up}}=ctx
  const title=up?'Uptown & Queens':'Downtown & Brooklyn'
  if(line.id==='R17'){
    const q=wells(ctx,line,high,upperRoof,title,'NQRW',ind)
    q.stairs(-85.56,1,2.173)
    q.stairs(15.073,-1,2.318)
    q.stairs(29.87,1,2.34)
    q.lift(58.71,-1,up?'EL212':'EL211')
    q.stairs(66.104,-1,2.359)
    return
  }
  const stair=wells(ctx,line,low,lowerRoof,up?'Uptown, The Bronx & Queens':title,'BDFM',broad)
  const express=wells(ctx,line,high,upperRoof,title,'BDFM',broad,'Exit 34 & 35 Sts')
  function pair(v:number,dir:number,id:number){
    for(const j of [0,1])express.belt(v,dir,'ES'+(id+j),j?.849:-.849,j?-1:1,1.678)
  }
  if(up){
    stair.stairs(-110.92,-1,2.051)
    stair.stairs(-99.92,1,2.11)
    stair.stairs(-88.65,-1,2.077)
    pair(23.38,-1,229)
    stair.stairs(39.19,-1,2.135)
    stair.stairs(49.83,1,2.111)
    pair(65.76,1,233)
    stair.stairs(82.93,-1,2.129)
    express.lift(91.37,-1,'EL210')
  }else{
    stair.stairs(-85.316,1,2.049)
    stair.stairs(-71.691,-1,2.13)
    stair.stairs(-54.326,-1,2.086)
    pair(59.673,1,231)
    stair.stairs(75.364,-1,2.122)
    pair(91.193,-1,235)
    express.lift(105.61,-1,'EL209')
  }
}

function floor(state:Layout,b:Batch,outline:XY[],h:number,y:number,holes:Room[],above:Room[],band:number,
  entrances:Entrance[]=[]){
  convex(state,outline,h)
  skin(state,b,outline,h,holes)
  skin(state,b,outline,h+y,above,true)
  perimeter(state,b,outline,h,y,band,entrances)
}

// A direct escalator is a shaft, not another stair landing, on both
// intervening floors. The upper landing exposes only the final treads.
function shafts(state:Layout,b:Batch,d:Line){
  const through:Room[]=[]
  for(const q of d.flights){
    if(q.to!==high)continue
    const r=aperture(d,q)
    through.push(r)
    for(const h of [low,mid])state.blocks.push({...r,axis:{...r.axis,h}})
    if(q.lift){
      run(state,b,{...r.axis,h:low},()=>{
        const {a,z,l,r:x}=r
        b.box('steel',(a+z)/2,(l+x)/2,(high-low)/2,x-l,high-low,z-a,0x797e77)
      })
    }
  }
  return through
}

function northern(state:Layout,b:Batch){
  const d=state.lines.get('D17')!
  const through=shafts(state,b,d)
  const lower=cuts(state,low,north),upper=cuts(state,high,north)
  const first:Room[]=[],second:Room[]=[]
  for(const [v,k] of [[40.92,1],[97.2,-1]]){
    const a=roomFrame(0,v,low,k===1?0:Math.PI)
    const one=spanFlight(state,b,d,a,0,0,2.749,mid,lowerRoof)
    const two=spanFlight(state,b,d,{...a,h:mid},10.114,0,2.749,high,lowerRoof)
    lower.above.push(one.low)
    first.push(one.high);second.push(two.low)
    upper.holes.push(two.high)
  }
  const narrow:XY[]=[[-14.69,64.185],[5.857,10.354],[14.87,10.354],[14.87,113.201],[-14.69,113.201]]
  floor(state,b,narrow,low,lowerRoof,[...lower.holes,...through],[...lower.above,...through],0xae5426)
  floor(state,b,narrow,mid,lowerRoof,[...first,...through],[...second,...through],0x985326)
  const full:XY[]=[[-37.66,39.1],[-15.87,-30.328],[8.887,-21.31],[14.87,2.8],[14.87,113.201],[-14.69,113.201]]
  const green=broadway(high)
  const r=state.lines.get('R17')!
  floor(state,b,full,high,upperRoof,upper.holes,[],0x35533f,[
    {edge:0,fraction:.51,width:12.84,street:'34 St & Broadway • PATH',lanes:7,line:r},
    {edge:3,fraction:.312,width:12.082,street:'34 St & 6 Av',lanes:6,line:d},
    {edge:4,fraction:.5,width:15.04,street:'35 St & 6 Av',lanes:8,lift:'EL213',line:d}
  ])
  const west=connector(b,broad),east=connector(b,ind)
  for(const h of [low,mid,high]){
    const y=h===high?upperRoof:lowerRoof
    run(state,b,avenue(h),()=>{
      for(const x of [-12.51,-3.806,3.893,12.59])
        strip(b,Math.max(11,26.651-2.62*x),112.62,x,y-.042)
      for(const v of [36.2,76.98,101.1]){
        if(h===high&&v<40)continue
        const x=v<41?3.941:0
        blade(b,v,x,y,2.767,h===high?wayfinding(b,'Exit 35 St & 6 Av'):west,h===high?west:east)
      }
    })
    heraldTrim(state,b,h,narrow,y,h===high?full:undefined)
  }
  run(state,b,green,()=>{
    for(const x of [-10.928,-3.683,3.703,10.834])strip(b,8.264,70.974,x,upperRoof-.026,true)
    blade(b,46.97,0,upperRoof,3.301,east,wayfinding(b,streetNorth))
  })
  return [
    {axis:green,a:9.57,z:69.08,lanes:[-3.19,-1.53,0,1.53,3.19],spacing:12.17},
    {axis:avenue(high),a:18.58,z:109.82,lanes:[2.104,3.57,11.38],spacing:10.712},
    {axis:avenue(low),a:26.3,z:111.98,lanes:[2.487,3.971,11.39],spacing:17.417},
    {axis:avenue(mid),a:32,z:111.42,lanes:[2.42,3.96],spacing:23.141}
  ]
}

function southern(state:Layout,b:Batch){
  const d=state.lines.get('D17')!,r=state.lines.get('R17')!
  const south=(line:Line,q:Flight)=>!north(line,q)
  const first=cuts(state,low,south),last=cuts(state,high,south)
  const cross=spanFlight(state,b,d,street(low),3.787,118.339,3.783,high,lowerRoof)
  first.above.push(cross.low);last.holes.push(cross.high)
  const below:XY[]=[[-14.28,-123.02],[16.186,-123.02],[16.186,-104.9],[-6.312,-46.105],[-14.28,-46.105]]
  const above:XY[]=[[1.841,-123.02],[29.34,-123.02],[48.13,-113.618],[41.243,-90.11],[19.286,-96.721],[1.841,-106.832]]
  floor(state,b,below,low,lowerRoof,first.holes,first.above,0xab572c,[
    {edge:4,fraction:.591,width:10.67,street:'32 St & 6 Av • PATH',lanes:5,line:d}
  ])
  floor(state,b,above,high,upperRoof,last.holes,[],0x3f695e,[
    {edge:2,fraction:.44,width:9.32,street:'32 St & Broadway',lanes:5,line:r}
  ])
  const east=connector(b,broad),west=connector(b,ind)
  run(state,b,avenue(low),()=>{
    for(const x of [-11.23,-3.212,3.212,11.23])strip(b,-120.76,Math.min(-46.31,-65.46-2.6*x),x,lowerRoof-.047)
    blade(b,-84.37,0,lowerRoof,2.961,wayfinding(b,'Exit 33 St'),east)
  })
  for(const h of [low,high])run(state,b,street(h),()=>{
    const top=h===high,y=top?upperRoof:lowerRoof
    blade(b,top?16.411:2.164,118.339,y,3.32,top?wayfinding(b,streetSouth):east,west)
    for(const v of [111.54,121.33])strip(b,top?2.613:-13.985,top?26.18:14.962,v,y-.039)
  })
  run(state,b,broadway(high),()=>{
    for(const x of [-4.34,3.949,9.742])strip(b,-93.841,-76.714,x,upperRoof-.034)
  })
  return [
    {axis:avenue(low),a:-115.32,z:-69.12,lanes:[-2.681,-1.152,.394],spacing:16.036},
    {axis:broadway(high),a:-90.79,z:-78.47,lanes:[-2.557,-.693,1.096],spacing:8.117}
  ]
}

export const herald:Crossing={
  tracks:{D17:{service:'F',grid:avenue(0)},R17:{service:'R',grid:broadway(bmt)}},
  access,
  parts:[
    {name:'34 and 35 Streets',make:northern,show:p=>p.v> -75},
    {name:'32 Street and PATH',make:southern,show:p=>p.v<15}
  ]
}
