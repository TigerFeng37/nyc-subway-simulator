import {platformHelpPoint} from './nyc-help-points.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import type {Crossing} from './paid-station.ts'
import {street,avenue,type Layout,type Line} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {helpPoint,litterBin,woodBench} from './nyc-furniture.ts'
import {registerSeats} from './commuter-platform.ts'
import {wayfinding} from './union-stairs.ts'
import {concourse,concourseStair,routeHeader} from './outdoor-concourse.ts'
import {stairCentre,drop,green,gateV,extent,type House} from './mcdonald-plan.ts'
import {hangingHouse} from './mcdonald-house.ts'
import {hangingFloor} from './mcdonald-avenue.ts'
import {wing} from './mcdonald-street.ts'
import {cage,fence,ticketMachine} from './bergen-control.ts'
import {crossBay,crossBayLift} from './liberty-crossbay.ts'
import {controlRow} from './fulton-ticket.ts'
import {liberty} from './liberty-plan.ts'
import {leffertsAccess,leffertsDeck,leffertsFloor} from './liberty-lefferts.ts'

const floor=avenue(-drop),cross=street(-drop)
function access(ctx:BayContext,line:Line){
  if(ctx.id==='A65')return leffertsAccess(ctx,line)
  const {deck,b,f}=ctx,{x,along}=concourse(ctx,drop)
  const s=deck.uptown?1:-1
  if(ctx.id==='A61')crossBayLift(ctx,line)
  for(const q of liberty[ctx.id]){
    const {front:k,closed}=q
    const sign=wayfinding(b,closed?'No Entry':'Exit '+q.street,'','',true)
    const title=routeHeader(ctx,q.signs!.north,q.signs!.south,'A')
    concourseStair(ctx,drop,q.v-k*stairCentre,-k,x(s*7.846),1.851,sign,title,green)
    const o=ctx.openings.at(-1)!
    if(!closed){
      line.flights.push({ctx,o,from:0,to:-drop})
      continue
    }
    // The 86th Street house is still under the el. Fence the platform
    // stairs at the top, with no walking route to the shuttered room.
    const a=along(q.v-k*(2*stairCentre-4.522),s*7.846)
    for(let i=-6;i<=6;i++)a.box('column',0,i*.148,drop+1.202,.026,2.394,.038,green)
    for(const h of [.17,1.24,2.312])a.box('column',0,0,drop+h,1.932,.074,.065,green)
    a.sign(sign,-.037,0,drop+1.544,1.064,.244,-1)
    ctx.blocks.push({a:o.a-.044,z:o.z+.044,l:o.l,r:o.r})
    o.entry=false
    for(const u of [o.l,o.r])b.box('column',(o.a+o.z)/2,u,f+1.749,.083,1.352,o.z-o.a,green)
  }
}

export function libertyFurniture(ctx:BayContext){
  if(ctx.id==='A65')return leffertsDeck(ctx)
  const {b,deck,f,id,blocks,openings,north}=ctx
  const s=deck.uptown?1:-1
  const x=(s*north>0?deck.right:deck.left)-s*north*.41
  const put=(v:number,kind:string)=>{
    const d=deck.d+v*north,l=x-.398,r=x+.398,radius=kind==='seat'?1.295:.305
    const a=d-radius,z=d+radius
    const free=(q:{a:number;z:number;l:number;r:number},margin:number)=>
      q.l>r+.24||q.r<l-.24||q.a>z+margin||q.z<a-margin
    if(!openings.every(o=>free(o,3.222))||!blocks.every(o=>free(o,.321)))return false
    if(kind==='bin')litterBin(b,d,x,f)
    else if(kind==='call')return platformHelpPoint(ctx,d)
    else{
      woodBench(b,d,x,f,-s*north)
      registerSeats(b,d,x,-s*north)
    }
    blocks.push({a,z,l,r})
    return true
  }
  function place(v:number,kind:string){
    for(const t of [0,1.524,-1.524,3.048,-3.048,5.334,-5.334])if(put(v+t,kind))return
  }
  for(const v of (id==='A59'||id==='A61'?[-38.862,45.114]:[-32.766,24.13]))place(v,'call')
  for(const v of [-63.246,-24.384,1.524,30.48,55.626])place(v,'seat')
  for(const v of [-46.482,11.43,61.722])place(v,'bin')
}

export function libertyHouses(ctx:BayContext){
  for(const q of liberty[ctx.id])hangingHouse(ctx,q)
}

function gates(state:Layout,b:Batch,q:House){
  const {id,ctx}=state.main,{v,front:k,unattended}=q
  const {width}=extent(id,q)
  if(q.closed)return []
  const auxiliary=id==='A59'||id==='A64'
  const rockaway=id==='A61'
  run(state,b,cross,()=>{
    const gate=v+k*gateV
    if(id==='A65'){
      controlRow(ctx[0],b,-gate,-k,{d:0,w:width*2,label:q.street,short:unattended?3:5,
        wide:unattended?0:1,machine:true,help:true,routes:'A',inbound:'Manhattan'})
      if(!unattended)ticketMachine(b,-width+.361,-gate-k*2.379,-1)
      state.blocks.push(box(floor,gate-.872,gate+.872,-width,width))
      return
    }
    controlRow(ctx[0],b,-gate,-k,{d:0,w:width*2,label:q.street,short:unattended?0:3,
      wide:rockaway||auxiliary&&!unattended?1:0,tall:unattended?2:rockaway?1:0,
      machine:!unattended||auxiliary||rockaway,help:id==='A59'||rockaway,routes:'A'})
    if(rockaway){
      helpPoint(b,-width+.391,-gate+k*.401,0,-k)
      if(!unattended)ticketMachine(b,-width+.361,-gate-k*2.379,-1)
    }
    // Each wooden landing can discharge passengers directly to its
    // street stair. The two entry rotors stay together inside the house.
    if(q.bypass)for(const s of [-1,1]){
      const u=s*(wing-.944),x=-(v+k*2.647)
      cage(b,u,x,-k,true)
      fence(b,Math.min(s*width,s*wing),u-.711,x,-k,s>0)
      fence(b,u+.711,Math.max(s*width,s*wing),x,-k,s<0)
    }
    state.blocks.push(box(floor,gate-.872,gate+.872,-width,width))
  })
  return hangingFloor(state,q)
}

function build(state:Layout,b:Batch){
  cuts(state,-drop)
  if(state.main.id==='A65')leffertsFloor(state,b)
  if(state.main.id==='A61')crossBay(state,b)
  return liberty[state.main.id].flatMap(q=>gates(state,b,q))
}

export const libertyAvenue:Crossing[]=Object.entries(liberty).map(([id,parts])=>({
  tracks:{[id]:{service:id>'A61'?'A2':'A',grid:avenue(0)}},access,
  parts:[{name:parts.map(q=>q.street).join(' / '),make:build}]
}))
