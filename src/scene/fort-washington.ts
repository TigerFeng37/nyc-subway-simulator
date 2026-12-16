// 168 Street. The narrow Broadway side is deliberately separate from
// the IND. The four large elevators are the public connection between
// the two IRT lobbies. Only the short flight at the bottom has steps.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import {deepAccess} from './atlas-deep.ts'
import {deepPlan} from './atlas-deep-layout.ts'
import {liftWall} from './atlas-deep-lobby.ts'
import {local,position,roomFrame,type Layout,type Line,type Point} from './hub-plan.ts'
import {at,blade,box,run} from './hub-room.ts'
import {incline,linkHall,paidHall} from './hub-paid.ts'
import {installLift} from './hub-lift.ts'
import {wells,stationLifts,cuts} from './paid-wells.ts'
import {galleryWalk,registerSharedGallery} from './union-gallery-layout.ts'
import {connector} from './union-gallery-signs.ts'
import {towardTransfer} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'

import {angle,broadway,east,ind,mid,nicholas,upper,west,y,surface} from './fort-washington-plan.ts'
import {indVestibules,broadwayVestibule} from './fort-washington-halls.ts'
import {cabCut,streetCar} from './fort-washington-fares.ts'
import {curb168} from './fort-washington-street.ts'
import {daylightRamp} from './hub-light.ts'

const lip=.672
const center=21.695,pitch=3.913
const width=4.437,half=width/2
const irtMouth=28,irtWall=4.85,indMouth=-26,indWall=-12.8

function access(ctx:BayContext,line:Line){
  if(ctx.id==='112'){deepAccess(ctx);return}
  const up=ctx.deck.uptown
  const bank=wells(ctx,line,mid,y,up?'Uptown & The Bronx':'Downtown & Brooklyn','AC','to-112')
  // Measured pairs, with the east central stair shifted north to leave
  // a 2.16 m level landing between the lower mouth and the EL140 enclosure.
  if(up){
    for(const [d,k] of [[73.9,-1],[46.3,-1],[15.7,1],[-15,-1],[-27,-1],[-54,-1]])
      bank.stairs(d,k,2.108)
    bank.ride(7.8,-1,'EL140')
  }else{
    for(const d of [74,46.5,12.8,-14.6,-26.7,-53.8])bank.stairs(d,-1,2.108)
    bank.ride(24.1,1,'EL141')
  }
}

// Do not guess the door line from platform width. Fit the car to
// the active edge even when a route reverses the order of its decks.
function edge(line:Line){
  const o=deepPlan(line.batch)!.lobby!
  return local(broadway,position(line.axis,line.axis.d,o.x+o.side*o.depth)).x
}

function elevators(state:Layout,b:Batch){
  const line=state.lines.get('112')!,wall=edge(line)
  for(let i=0;i<4;i++){
    const {u,v}=position(broadway,center+(i-1.5)*pitch,wall)
    installLift(state,b,{axis:roomFrame(u,v,lip,angle-Math.PI/2),code:'EL'+(111+i),
      rise:upper-lip,startUp:state.main.id==='A09'})
  }
  stationLifts(state,b)
  streetCar(state,b)
}

function top(state:Layout,b:Batch){
  const irt=state.lines.get('112')!,ac=state.lines.get('A09')!
  const wall=edge(irt)
  const hall=box(west,10.226,41.917,wall,irtWall)
  const a=center-2*pitch,z=center+2*pitch
  paidHall(state,b,hall,y,[],[],[[-1,a,z],[-1,36.721,41.761],
    [1,irtMouth-half,irtMouth+half]],[-9.911,-4.126,1.726],0x195b48)
  state.blocks.push(box(west,a,z,wall-.771,wall+.111))
  broadwayVestibule(state,b,wall)
  run(state,b,west,()=>{
    liftWall({...irt.ctx[0],b,north:1},center,wall,-1,0,pitch,y,true,true)
    // The stair and the closed passage to the rear of the bank do not
    // connect to the IND. Only the paid side opens into the ramp.
    for(const d of [15.593,23.338,37.774]){
      const x=-5.997
      state.blocks.push(box(west,d-.297,d+.297,x-.297,x+.297))
      b.box('column',d,x,y/2,.354,y,.354,0x234c3c)
      for(const k of [-1,1])b.box('column',d+k*.161,x,y/2,.481,y,.052,0x315743)
      b.box('column',d,x,.149,.572,.298,.539,0x26332d)
      b.box('column',d,x,y-.133,.573,.265,.539,0x29493a)
    }
    b.box('column',26.072,-6.003,y-.085,.479,.17,31.69,0x425048)
    blade(b,31.066,-2.067,y,2.621,wayfinding(b,'Exit'),towardTransfer(b,'Elevators','1'))
  })
  // Tile the X selector into short strips in the IND frame to retain
  // the correct diagonal threshold. No transfer is offered in a car.
  const portals=[]
  for(let i=0;i<36;i++){
    const q=local(ac.axis,position(west,13.057+i*.486,wall+1.315))
    portals.push({...box(ac.axis,q.d-.432,q.d+.432,q.x-.88,q.x+.88),station:'to-112' as const})
  }
  registerSharedGallery(ac.batch,upper-ind,[],[],[],portals)
  return [{axis:west,a:11.917,z:32.719,lanes:[-8.663,-2.058],spacing:14.5}]
}

function ramp(state:Layout,b:Batch){
  const line=state.lines.get('A09')!,p=position(west,irtMouth,irtWall),q=position(east,indMouth,indWall)
  const axis=roomFrame(p.u,p.v,upper,Math.atan2(q.u-p.u,q.v-p.v))
  const len=Math.hypot(q.u-p.u,q.v-p.v),a=3.697,z=len-3.699
  const go=connector(b,'to-A09'),back=towardTransfer(b,'Elevators to','1')
  linkHall(state,b,[at(west,irtMouth+half,irtWall),at(west,irtMouth-half,irtWall),
    at(axis,a,half),at(axis,a,-half)],upper,y,go,back,0x215943)
  incline(state,b,line,axis,a,z,0,width,mid,y,true)
  linkHall(state,b,[at(axis,z,-half),at(axis,z,half),
    at(east,indMouth-half,indWall),at(east,indMouth+half,indWall)],mid,y,go,back,0x396152)
  return [{axis,a:a+.698,z:z-.698,lanes:[-.761,.761],spacing:12.98,
    grade:(d:number)=>(mid-upper)*(d-a)/(z-a)}]
}

function concourse(state:Layout,b:Batch){
  const hall=box(east,-66.21,84.3,indWall,12.788)
  const {holes,above}=cuts(state,mid)
  paidHall(state,b,hall,y,holes,[...above,cabCut],[[-1,indMouth-half,indMouth+half],[-1,-7.659,-5.765],
    [1,-15.041,-1.337],[2,-2.841,2.841]],[-10.03,-3.788,0,3.788,10.03],0x505c5a)
  indVestibules(state,b)
  run(state,b,east,()=>{
    // Keep the center two column lines and their bearing beams above
    // the express tracks, clear of the island shaft guards.
    for(const s of [-1,1]){
      const x=s*2.383
      b.box('column',(hall.a+hall.z)/2,x,y-.112,.456,.224,hall.z-hall.a,0x61605d)
      for(let i=-13;i<=17;i++){
        const d=4.572*i
        if(i===-6||i===-2)continue
        state.blocks.push(box(east,d-.269,d+.269,x-.269,x+.269))
        b.box('column',d,x,y/2,.091,y,.342,0x495556)
        for(const k of [-1,1])b.box('column',d+k*.167,x,y/2,.354,y,.048,0x596367)
        b.box('base',d,x,.117,.453,.234,.449,0x444748)
        b.box('steel',d,x,y-.267,.493,.137,.514,0x85857e)
      }
    }
    const to=towardTransfer(b,'Elevators to','1')
    const north=wayfinding(b,'Uptown','AC'),south=wayfinding(b,'Downtown','AC')
    for(const d of [-45.334,-12.679,11.763,41.848,66.286])
      blade(b,d,0,y,2.782,d<-26?to:north,d<-26?south:to)
    blade(b,-26,0,y,2.782,north,south)
  })
  return [{axis:east,a:-63.57,z:81.262,lanes:[-9.476,-.827,.827,9.476],spacing:17.223}]
}

function lower(state:Layout,p:Point,next:Point,dt:number){
  if(p.h>5)return
  const line=state.lines.get('112')!,ctx=line.ctx[0]
  const a=local(line.axis,p),z=local(line.axis,next)
  const q=galleryWalk(line.batch,a.d,a.x,Math.abs(a.height)<.0005?0:a.height,z.d-a.d,z.x-a.x,
    ctx.openings,ctx.blocks,line.ctx.map(c=>c.deck),dt)
  return q?position(line.axis,q.d,q.x,q.height):p
}

const up=(p:Point)=>p.h>21
export const washington168:Crossing={
  tracks:{'112':{service:'1',grid:broadway},A09:{service:'C',grid:nicholas}},access,
  parts:[
    {name:'168 St elevator motors',make:elevators},
    {name:'Broadway upper lobby',make:top,show:up},
    {name:'Paid ramp',make:ramp,show:up},
    {name:'St Nicholas Avenue mezzanine',make:concourse,show:up},
    {name:'168 St and 169 St entrances',make:curb168,show:p=>p.h>=mid-.11}
  ],
  walking:{step:lower},
  daylight:p=>daylightRamp(p.h,upper+.669,surface),
  exposed:(line,p)=>line.id==='112'?p.h<9:up(p)
}
