import {smoothstep} from '../lines.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import {type Line,type Layout,avenue,roomFrame,mapped} from './hub-plan.ts'
import {box,room,run,strip,blade} from './hub-room.ts'
import {cuts,stationLifts,wells} from './paid-wells.ts'
import type {Batch} from './geometry.ts'
import {booth} from './atlas-stack-gates.ts'
import {gateArrow,controlEntry} from './union-signs.ts'
import {pickets,rotors,ticketMachine,turnstiles} from './verdi-gates.ts'
import {door} from './lincoln-controls.ts'
import {threshold,houses,floorOutline} from './dyre-plan.ts'
import {esplanade} from './dyre-architecture.ts'

function access(ctx:BayContext,line:Line){
  const {id,deck,north}=ctx,q=houses[id]
  const title=id==='501'?'Manhattan':deck.uptown?'Eastchester–Dyre Av':'Manhattan'
  const bank=wells(ctx,line,q.h,q.roof,title,'5',undefined,q.exit)
  const center=north*((deck.left+deck.right)*.5-line.axis.x)
  const offset=(x:number)=>Math.sign(center)*x-center
  if(id==='501'){
    // Paired down stairs facing one another beside the foreman's office.
    bank.stairs(-55.923,-1,2.094)
    bank.stairs(-34.157,1,2.094)
  }
  if(id==='502')bank.stairs(63.345,-1,1.811,offset(9.724))
  if(id==='503'){
    if(deck.uptown){
      // The old high exit now also reaches the paid crossover.
      bank.stairs(37.544,1,2.116,offset(10.632))
      bank.stairs(54.829,1,2.169,offset(10.632))
      bank.ride(65.77,1,'EL199',offset(10.316),2.433,2.51)
    }else{
      bank.stairs(57.177,1,1.966,offset(10.058))
      bank.ride(48.28,-1,'EL198',offset(10.014),2.404,2.51)
    }
  }
  if(id==='504')bank.stairs(-9.767,1,2.064)
  if(id==='505')bank.stairs(44.916,1,1.811,offset(9.718))
}

// The fare boundary faces the street. Only the Baychester vestibule
// has a second, one-way passage beyond the northbound platform.
function gates(state:Layout,b:Batch){
  const {main}=state,{id}=main
  const {lanes,roof,h,exit}=houses[id],axis=threshold(id),outline=floorOutline(state)
  const {l,r}=mapped(outline.axis,outline,axis)
  state.blocks.push(box(axis,-.744,6.877,l,r))
  const w=lanes*.3915+.11,at=-w-2.487
  run(state,b,axis,()=>{
    turnstiles(b,0,1,lanes)
    booth({...main.ctx[0],b},0,at,1,0,'Station Agent')
    pickets(b,0,l,at-.837)
    pickets(b,0,at+.837,-w)
    pickets(b,0,-w,w,2.298)
    pickets(b,0,w,w+1.331,1.76)
    door(b,0,w+.654,id==='503')
    pickets(b,0,w+1.331,r)
    blade(b,-.627,0,Math.min(3.184,roof),Math.max(2.326,w*1.872),gateArrow(b,exit,0,false),
      controlEntry(b,'5'))
    ticketMachine(b,3.961,3.346,1)
    // Red shutters protect the part-time booth and public window.
    if(id==='505'){
      for(const s of [-1,1])for(let i=0;i<12;i++)
        b.box('paint',-.974+i*.178,at+s*.973,1.284,.031,2.568,.033,0x8f362c)
      for(const y of [.241,1.123,2.489])
        b.box('paint',-.969,at,y,1.974,.066,.044,0x923529)
    }
  })
  state.blocks.push(box(axis,-1.181,1.244,at-1.059,at+1.059))
  if(id==='502'){
    const returnDoor=roomFrame(8.916,90.742,h)
    run(state,b,returnDoor,()=>{
      rotors(b,0,[0],true)
      pickets(b,0,-2.843,-.646)
      pickets(b,0,.646,2.782)
      blade(b,-.681,0,roof,2.379,gateArrow(b,'Baychester Av',0,false),gateArrow(b,'No Entry',0,false))
      for(let i=0;i<=42;i++)b.box('column',i*.12,-2.843,1.387,.051,2.774,.033,0x405049)
      for(const y of [.148,1.135,2.696])b.box('column',2.499,-2.843,y,.063,.07,5.155,0x495549)
    })
    state.blocks.push(box(returnDoor,-.819,22,-2.931,3.221))
  }
}

function control(state:Layout,b:Batch){
  const {id}=state.main,{a,z,l,r,h,roof,gate}=houses[id]
  const axis=avenue(h),{holes,above}=cuts(state,h)
  const outline=floorOutline(state)
  room(state,b,outline,roof,holes,above,1.198)
  // Trim the walking boundary fractionally inside the masonry.
  Object.assign(outline,{a:a+.132,z:z-.132,l:l+.149,r:r-.149})
  stationLifts(state,b)
  gates(state,b)
  run(state,b,axis,()=>{
    const lamps=id==='501'?[-4.18,2.506]:[-4.019,0,4.019]
    for(const x of lamps)strip(b,a+.242,z-.23,x,roof-.224,true)
  })
  if(id==='501')return [{axis,a:a+1.052,z:z-1.048,lanes:[-4.892,-2.643],spacing:10.921}]
  if(id==='504')return [{axis,a:gate+2.561,z:z-1.113,lanes:[-1.481,1.481],spacing:7.861}]
  return [{axis,a:id==='505'?gate+2.432:a+1.253,z:id==='505'?z-1.353:gate-1.212,
    lanes:[-1.461,1.461],spacing:id==='505'?7.85:11.119}]
}

export const dyreStations:Crossing[]=Object.entries(houses).map(([id,q])=>({
  tracks:{[id]:{service:'5',grid:avenue(0)}},access,
  parts:[{name:q.exit,make:control},{name:q.entry+' station house',make:esplanade}],
  daylight(p){
    if(id==='504'){
      const v=smoothstep(1.043,q.h-.266,p.h)
      return {outside:.812*v,sky:v}
    }
    if(id==='505'){
      const v=Math.max(smoothstep(.527,q.h-.153,p.h),1-smoothstep(17.779,36.228,p.v))
      return {outside:.253+.674*v,sky:v}
    }
    if(id==='503')return {outside:.752+.248*smoothstep(q.h-.166,q.h,p.h),sky:1}
    return {outside:.472+.528*smoothstep(q.h,-1.731,p.h),sky:1}
  }
}))
