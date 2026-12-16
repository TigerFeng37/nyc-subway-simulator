// Beverley Road and Cortelyou Road use the same vertical route through
// two quite differently oriented station houses. The short stair heads
// face across the tracks, perpendicular to the longer platform flights.
import {cutRise} from '../nyc-brighton-cut.ts'
import type {Batch} from './geometry.ts'
import {avenue,roomFrame,position,type Layout} from './hub-plan.ts'
import {box,run,side,skin,corners} from './hub-room.ts'
import {climb} from './hub-short-flight.ts'
import {directions} from './outdoor-members.ts'
import {machine} from './sheepshead-finish.ts'
import {stationBooth} from './outdoor-concourse.ts'
import {wayfinding} from './union-stairs.ts'
import {conventional} from './brighton-kings-gates.ts'
import {facing,navy} from './sheepshead-plan.ts'
import {bridge,excavation,bridgeAxis} from './brighton-cut.ts'

export type Garden='D29'|'D30'
export const sideDoor=-7.284,gate=-3.697,head=1.349,mid=9.527,stair=1.91
export const westPaint=0x285645,eastPaint=0x185065
function configuration(id:Garden){
  const bev=id==='D29'
  const rise=cutRise[id],turn=rise-.694
  const front=bev?26.697:43.68,left=bev?-.622:-3.02
  const slope=bev?.03788:.41415,yaw=-Math.atan(slope)
  const top=roomFrame(left,front,rise,yaw)
  const road=bev?4.646:4.954,walk=bev?4.939:4.683
  const d=front-left*slope+(road+walk)/top.c
  const entry=position(top,sideDoor,0)
  const cross=roomFrame(entry.u,entry.v,turn,Math.PI/2+yaw)
  const width=bev?3.612:3.973
  const kFrame=(k:number)=>{
    const start=(k*8.862-entry.u)/cross.s,end=start-k*1.218
    const centre=position(cross,start,0)
    const d=centre.v-head-(Math.round(turn/.33)*.284+.58)
    return {k,start,end,d,centre}
  }
  const name=bev?'Beverley Rd':'Cortelyou Rd'
  const back=bev?-10.134:-10.637
  return {id,bev,rise,turn,width,top,back,cross,kFrame,name,road:{d,slope,road,walk},paint:bev?westPaint:eastPaint}
}
export type GardenSite=ReturnType<typeof configuration>
export const gardens={D29:configuration('D29'),D30:configuration('D30')}
export const gardenFor=(state:Layout)=>gardens[state.main.id as Garden]

function branches(state:Layout,b:Batch,q:GardenSite){
  const {rise,turn,top,width,cross,kFrame,paint}=q
  const low=avenue(turn)
  for(const k of directions){
    const {start,end,centre}=kFrame(k)
    const d=centre.v
    const landing=box(low,d-head-.441,d+head+.177,k*8.467,k*11.066)
    state.rooms.push(landing)
    run(state,b,low,()=>{
      b.box('cement',d,k*9.729,-.121,2.632,.233,2*head+.064,0xb1a386)
      const board=facing(b,d+.584,k*mid,-1)
      board.box('rubber',0,0,2.311,2.163,.392,.137,navy)
      board.sign(wayfinding(b,'Exit'),.077,0,2.311,2.141,.369,1)
      for(const y of [.126,.559,1.16])b.box('column',d+head,k*9.724,y,2.606,.072,.104,paint)
      for(let i=-5;i<=5;i++)b.box('column',d+head,k*9.728+i*.243,.574,.045,1.172,.049,paint)
    })
    run(state,b,cross,()=>{
      climb(state,b,cross,start,end,0,1.992,rise-turn,4)
    })
    const l=k*(width-.518),r=end+.108*k
    const q0=box(top,sideDoor-1.082,sideDoor+1.082,l,r)
    state.rooms.push(q0)
    run(state,b,top,()=>{
      b.box('cement',sideDoor,(l+r)/2,-.117,Math.abs(l-r),.231,2.331,0xb7aa93)
      const u=(l+r)/2
      const p=facing(b,sideDoor,u,1)
      p.box('column',0,0,2.492,.129,.419,2.172,navy)
      p.sign(wayfinding(b,k>0?'Manhattan':'Coney Island','Q'),0,k*.069,2.49,2.143,.398,k,true)
    })
  }
}

export function gardenRooms(state:Layout,b:Batch){
  const q=gardenFor(state)
  const {top,width:w,back,paint,name}=q
  const hall=box(top,back,0,-w,w)
  state.rooms.push(hall,box(top,-.49,.721,-1.382,1.382))
  skin(state,b,corners(hall),top.h,[],false,1.113)
  for(const k of directions)
    side(state,b,hall,k,3.083,[[sideDoor-1.058,sideDoor+1.058]],paint)
  side(state,b,hall,2,3.083,[[-1.411,1.411]],paint)
  run(state,b,top,()=>{
    conventional(state,b,top,gate,1,0,-w,w,'Q',name,3)
    stationBooth(facing(b,-1.617,w-1.171,1),0,0,paint)
    state.blocks.push(box(top,-2.731,-.541,w-2.284,w))
    machine(state,b,-1.688,-w+.391,top)
    b.box('cement',back/2,0,-.215,w*2,.412,-back,0x8e826b)
  })
  branches(state,b,q)
  return [
    {axis:{...q.cross,h:top.h},a:-6.972,z:6.971,lanes:[-.426,.426],spacing:3.717},
    {axis:bridgeAxis(q.road,q.rise),a:-13.224,z:12.912,lanes:[q.road.road+1.16,q.road.road+2.366],spacing:5.613}
  ]
}

export function gardenRoad(state:Layout,b:Batch){
  const q=gardenFor(state)
  excavation(state,b)
  bridge(state,b,q.road,q.id,true)
  if(!q.bev)bridge(state,b,{d:-163.799,slope:.406,road:4.931,walk:3.624},q.id)
}
