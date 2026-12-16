// Court Street has two completely separate intermediate landings.
// Both need a stair from the train. At Clinton the pair of lifts is
// above this stair, while the opposite end leads to the IRT transfer.
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {type Layout,type Line,type Room,local,position,roomFrame} from './hub-plan.ts'
import {at,blade,box,run} from './hub-room.ts'
import {linkHall} from './hub-paid.ts'
import {installLift} from './hub-lift.ts'
import {reveal} from './atlas-service-stairs.ts'
import {wells,cuts} from './paid-wells.ts'
import {lobby} from './paid-halls.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {bankRun,glassBank} from './mixed-station.ts'
import {arrowTo,liftTag} from './borough-details.ts'
import {court,green,intermediate,montague,plaza,top} from './borough-plan.ts'
import {westWall,entry,span} from './borough-clark.ts'

const clinton='Clinton St & Montague St'
const low=montague(intermediate),high=montague(plaza)
const turn=-33.5,side=6.35,width=6.54
const start=position(low,turn,side)
export const bankAxis=roomFrame(start.u,start.v,intermediate,Math.atan2(low.c,-low.s))
export const turnX=side+bankRun(plaza-intermediate)
export const hallEnd=-112.29

export function courtAccess(ctx:BayContext,line:Line){
  const street=wells(ctx,line,intermediate,top,'Manhattan & Bay Ridge','R','to-232')
  street.stairs(-40.5,1,2.173)
  street.stairs(-26.5,-1,2.173)
  const west=wells(ctx,line,intermediate,top,'Manhattan & Bay Ridge','R',undefined,'Exit '+clinton)
  west.stairs(60.42,1,2.19)
}

function west(state:Layout,b:Batch,line:Line,holes:Room[]){
  const ctx=line.ctx[0],d=73.4,w=2.81,depth=2.75
  const above:Room[]=[],upper:Room[]=[]
  for(const sign of [-1,1]){
    const x=sign*1.69,code=sign<0?'EL308':'EL309'
    const q=box(low,d-depth/2,d+depth/2,x-w/2,x+w/2)
    const head={...q,axis:high}
    above.push(q);upper.push(head)
    state.blocks.push(q,head)
    for(const axis of [low,high])run(state,b,axis,()=>{
      const up=axis===high
      const bank=accessBay(b,d,x,0,top,1,ctx.labels,green,false,false,false,true)
      bank.elevator(0,up?-1:1,code,0,w,depth,up?'R trains':clinton,true)
      liftTag(b,code,up?q.z:q.a,x,up?-1:1)
      if(!up)reveal({...ctx,b},{...q,opening:'up'},top,plaza-intermediate)
    })
    const {u,v}=position(low,q.a,x)
    installLift(state,b,{code,axis:{...low,u,v},width:w-.282,depth,door:1.213,
      through:true,rise:plaza-intermediate,startUp:false,labels:['Stairs to R','Clinton St']})
  }
  lobby(state,b,line,box(low,52.5,79.4,-5.7,5.7),top,
    {holes,above,lights:[-4.22,-1.79,1.79,4.22],breaks:[68.175]})
  lobby(state,b,line,box(high,69.2,91.76,-7.5,7.5),top,
    {holes:upper,lights:[-5.766,-2.438,2.438,5.766],breaks:[79.762],
      open:[{k:2,d:0,w:13.269,exit:clinton,lanes:3,highExit:'paired'}]})
  for(const [axis,u] of [[low,68.175],[high,79.762]] as const)run(state,b,axis,()=>{
    blade(b,u,0,top,3.736,wayfinding(b,'Exit '+clinton),wayfinding(b,'Court Street','R','',true))
  })
}

export function montagueHalls(state:Layout,b:Batch){
  const line=state.lines.get('R28')!
  const {holes}=cuts(state,intermediate)
  const atWest=(q:Room)=>local(low,position(q.axis,(q.a+q.z)/2,(q.l+q.r)/2)).d>0
  west(state,b,line,holes.filter(atWest))
  lobby(state,b,line,box(low,-48.5,-18.5,-5.8,side),top,{
    holes:holes.filter(q=>!atWest(q)),lights:[-4.872,-2.021,2.026,5.268],
    open:[{k:1,d:turn,w:width}]})
  glassBank(state,b,{id:'R28',axis:bankAxis,a:0,to:plaza,width,
    units:[[-2.28,'ES305',false],[2.28,'ES306',true]],stair:[0,2.62],
    paint:green,glass:false,y:top,cap:top})

  const x=turnX,mid=x+3.225,z=-26.1
  const trains=wayfinding(b,'Borough Hall','2345'),back=wayfinding(b,'Court Street','R')
  lobby(state,b,line,box(high,hallEnd,z,x,x+6.45),top,{
    lights:[x+1.287,x+5.163],breaks:[-102.32,-69.311,-39.821],band:0x385b59,
    open:[{k:-1,d:turn,w:width},{k:-2,d:mid,w:6.45}]})
  const no=wayfinding(b,'No Entry'),down=wayfinding(b,'Court Street','R','',true)
  for(const axis of [bankAxis,{...bankAxis,h:plaza}])run(state,b,axis,()=>{
    const u=axis===bankAxis?-.984:turnX-side+.96
    for(const dx of [-2.28,0,2.28])
      blade(b,u,dx,top,dx?1.706:2.38,dx>0?no:trains,dx<0?no:down)
  })
  run(state,b,high,()=>{
    for(const d of [-102.32,-69.311,-39.821])
      blade(b,d,mid,top,3.119,d>-42?arrowTo(b,'Court Street','R',-1):back,trains)
    // Exposed pipe bundles and dark hangers follow the long horizontal
    // reach above Montague Street before it bends into the court hall.
    for(const sign of [-1,1]){
      const edge=mid+sign*2.819
      for(const dx of [-.141,0,.141])
        b.pipe('steel',hallEnd,z,edge+dx,top-.224,dx?.043:.071,dx?0x656464:0x424644)
      for(let d=hallEnd+.462;d<z;d+=3.048){
        b.box('column',d,edge,top-.312,.65,.061,.074,0x50514f)
        for(const dx of [-.282,.282])b.pole('steel',d,edge+dx,top-.163,.013,.331,0x575655)
      }
    }
  })
  const bend=linkHall(state,b,[at(high,hallEnd,x),at(high,hallEnd,x+6.45),
    at(court,entry+span/2,westWall),at(court,entry-span/2,westWall)],plaza,top,trains,back)
  return [
    {axis:high,a:hallEnd+.189,z:turn-1.384,lanes:[mid-.849,mid+.849],spacing:13.276},
    {axis:bend.axis,a:.432,z:bend.z-.432,lanes:[.338],spacing:9.417}
  ]
}
