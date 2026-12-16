import type {Batch} from './geometry.ts'
import {street as across,mapped,type Layout} from './hub-plan.ts'
import {at,block,box,room,run,side,strip} from './hub-room.ts'
import {paidHall,linkHall} from './hub-paid.ts'
import {cuts} from './paid-wells.ts'
import {directions,spans} from './outdoor-members.ts'
import {stationBooth} from './outdoor-concourse.ts'
import {wayfinding} from './union-stairs.ts'
import {machine} from './sheepshead-finish.ts'
import {facing} from './sheepshead-plan.ts'
import {conventional} from './brighton-kings-gates.ts'
import {grille} from './brighton-seventh-stairs.ts'
import {hall,clear,blue,gold,west,east,turn,gate,shut,gap,flight,width,stairs,open} from './brighton-seventh-plan.ts'

const low=34.736,w=8.256,bar=5.346

function former(state:Layout,b:Batch){
  const south=-72.369,holes=[]
  for(const k of directions)for(const s of directions){
    const x=stairs(k),v=shut+s*gap
    holes.push(box(hall,v,v+s*flight,x-width/2,x+width/2))
  }
  // Two narrow corridors run from the old control to the fence visible
  // from today's hall. These spaces and stairs have no walking surface.
  const old=box(hall,south,bar,-w,w)
  const end=state.rooms.length
  room(state,b,old,clear,holes,[],.644)
  state.rooms.splice(end)
  for(const k of [-1,1,-2])side(state,b,old,k,clear,[],blue)
  run(state,b,hall,()=>{
    b.box('liner',-18.476,0,clear/2,7.716,clear,47.642,0x4e514f)
    for(const s of directions){
      const x=s*6.041
      b.pipe('column',south,bar,x,clear-.086,.063,0x443e36)
      for(let i=0;i<8;i++){
        const d=south+2.5+i*9.144
        b.box('column',d,0,clear-.112,2*w,.224,.212,0x56564c)
        if(i%3===1)strip(b,d+1.224,d+3.045,x,clear-.126)
      }
      b.box('column',south+.149,x,1.172,1.839,2.344,.145,0x404b44)
      for(const y of [.491,.637,.783])b.box('column',south+.226,x,y,1.578,.083,.093,0x242928)
    }
  })
}

export function seventhHall(state:Layout,b:Batch){
  const cutsAbove=cuts(state,hall.h).holes.map(o=>({...mapped(o.axis,o,hall),axis:hall}))
  const end=west.foot
  paidHall(state,b,box(hall,bar,end,-w,w),clear,cutsAbove,[],
    [[-1,low,end],[1,low,end],[-2,-w,-3.844],[-2,3.844,w]],[-3.054,-1.085,1.085,3.054],blue)
  for(const k of directions)block(state,box(hall,bar-.085,bar+.117,k*w,k*3.776))
  former(state,b)
  run(state,b,hall,()=>{
    for(const k of directions){
      grille(b,bar,Math.min(k*w,k*3.844),Math.max(k*w,k*3.844),0,clear)
      for(const d of [8.733,13.305,26.716,31.288]){
        const x=k*3.742
        b.box('column',d,x,clear/2,.173,clear,.211,gold)
        for(const s of directions)b.box('column',d+s*.087,x,clear/2,.282,clear,.043,gold)
        for(const y of [.147,clear-.184])b.box('column',d,x,y,.316,.272,.321,blue)
        block(state,box(hall,d-.161,d+.161,x-.158,x+.158))
      }
    }
    spans(bar,end,-w,w,cutsAbove,(a,z,l,r)=>{
      b.box('cement',(a+z)/2,(l+r)/2,-.263,r-l,.492,z-a,0xada69b)
    })
    for(let d=bar+1.313;d<end;d+=4.572){
      b.box('column',d,0,clear-.064,w*2,.127,.126,0x464740)
      b.box('column',d,0,clear-.117,w*2,.036,.211,0x414440)
    }
    conventional(state,b,hall,gate,1,0,-w,w,'BQ','Park Pl & Flatbush Av',4)
    stationBooth(facing(b,gate+1.152,-5.795,1),0,0,blue)
    block(state,box(hall,gate-.141,gate+2.413,-7.106,-4.514))
    machine(state,b,gate+1.107,7.693,hall)
    for(const d of [open-3.48,open+2.861]){
      const a=facing(b,d,0,1)
      a.box('rubber',0,0,2.434,3.64,.398,.098,0x201e18)
      a.sign(wayfinding(b,'Exit Park Pl & Flatbush Av'),-.058,0,2.434,3.596,.357,-1)
      a.sign(wayfinding(b,'To trains','BQ','',true),.058,0,2.434,3.596,.357,1)
    }
  })
  // Sidewalk stairs are on different street grids. Their lower landings
  // meet a common unpaid corridor across the northern end.
  paidHall(state,b,box(hall,low,end,-16.332,-w),clear,[],[],
    [[1,low,end],[2,west.x-west.w/2,west.x+west.w/2]],[-14.123,-10.178],blue)
  const p=east.foot-1.686
  const start=p-2.106
  paidHall(state,b,box(turn,start,east.foot,-1.697,1.697),clear,[],[],
    [[-2,-1.697,1.697],[2,-east.w/2,east.w/2]],[0],blue)
  linkHall(state,b,[at(hall,low,w),at(hall,end,w),at(turn,start,-1.697),at(turn,start,1.697)],
    hall.h,clear,undefined,undefined,blue)
  return [
    {axis:hall,a:8.047,z:31.421,lanes:[-1.766,1.766],spacing:6.561},
    {axis:across(hall.h),a:-14.595,z:7.467,lanes:[-37.119,-36.092],spacing:6.448}
  ]
}
