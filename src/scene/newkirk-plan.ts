// The two doors face opposite walks. The lower stair pair serving each
// island meets at a landing a few steps below the station house.
import {cutRise} from '../nyc-brighton-cut.ts'
import type {Batch} from './geometry.ts'
import {avenue,street,mapped,type Layout} from './hub-plan.ts'
import {box,run,side,skin} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {climb} from './hub-short-flight.ts'
import {directions,spans} from './outdoor-members.ts'
import {stationBooth} from './outdoor-concourse.ts'
import {conventional} from './brighton-kings-gates.ts'
import {machine} from './sheepshead-finish.ts'
import {facing,green,navy} from './sheepshead-plan.ts'
import {wayfinding} from './union-stairs.ts'
import {atStreet,steel,bridgeAxis,type Bridge} from './brighton-cut.ts'

export const upper=atStreet('D31'),rise=cutRise.D31
export const turn=rise-.714,split=-16.479,half=1.483
export const mid=6.127,stair=2.075
export const entry=-6.359,gate=-10.447,west=4.566
export const south=-24.21,north=-2.113,boxEnd=7.938,stop=12.507
export const first=-29.321,last=2.827
export const foster:Bridge={d:-89.271,slope:.4498,road:5.874,walk:3.504}
export const newkirk:Bridge={d:72.395,slope:.4501,road:5.152,walk:3.506}

function turns(state:Layout,b:Batch){
  const q=avenue(turn),axis=street(turn)
  const holes=cuts(state,turn).holes.map(q=>mapped(q.axis,q,upper))
  for(const k of directions){
    const x=k*mid
    const plate=box(q,split-half-.464,split+half+.464,k*4.871,k*7.527)
    state.rooms.push(plate)
    run(state,b,q,()=>{
      b.box('cement',split,k*6.255,-.117,2.544,.224,2*half,0xa69779)
      b.box('column',split,x+k*1.282,.532,.107,1.062,2*half,green)
      const p=facing(b,split,x,1)
      p.box('column',0,0,2.365,1.796,.376,.127,green)
      for(const side of directions)p.sign(wayfinding(b,'Exit'),.073*side,0,2.367,1.769,.325,side)
      for(const s of directions)p.box('column',0,s*.741,2.867,.049,.665,.041,green)
    })
    run(state,b,axis,()=>{
      climb(state,b,axis,k*5.141,k*3.811,-split,stair,rise-turn,4)
      for(const s of directions){
        const u=-split+s*(stair/2+.046)
        b.box('column',k*4.471,u,.239,.113,.948,1.335,green)
      }
    })
  }
  return holes
}

function fareHall(state:Layout,b:Batch){
  const q=box(upper,south,north,-west,west),paint=0x396c5b
  state.rooms.push(q)
  const start=split-stair/2,end=split+stair/2,top=3.811
  skin(state,b,[[-west,south],[-west,start],[-top,start],[-top,end],[-west,end],[-west,north],
    [west,north],[west,end],[top,end],[top,start],[west,start],[west,south]],rise,[],false,1.144)
  for(const k of directions){
    side(state,b,q,k,3.154,[[entry-1.47,entry+1.47],[split-1.059,split+1.059]],paint)
    side(state,b,q,k*2,3.154,[],paint)
    state.rooms.push(box(upper,entry-1.432,entry+1.432,k*(west-.477),k*(west+.528)))
  }
  run(state,b,upper,()=>{
    conventional(state,b,upper,gate,1,0,-west,west,'BQ','Newkirk Plaza',5)
    stationBooth(facing(b,-8.345,2.904,1),0,0,green)
    state.blocks.push(box(upper,-9.497,-7.177,1.741,4.113))
    for(const x of [-2.984,-1.491])machine(state,b,-2.621,x,upper)
    for(const k of directions){
      const p=facing(b,split,k*3.181,-1)
      const key=wayfinding(b,k>0?'Manhattan & The Bronx':'Brighton Beach & Coney Island','BQ')
      p.box('rubber',0,0,2.49,.147,.526,2.753,navy)
      p.sign(key,0,-k*.081,2.49,2.721,.482,-k,true)
      for(const s of directions)p.box('column',s*.882,0,3.092,.054,.701,.05,green)
    }
  })
}

// Include the two public links around the building and the inner
// sidewalks of both skew avenue bridges. The two commercial sides
// also connect through the unpaid end of the station.
function promenade(state:Layout){
  for(const [a,z] of [[first,south],[north,last]])
    state.rooms.push(box(upper,a,z,-stop,stop))
  for(const k of directions){
    for(const [a,z,l] of [[first-.523,split-8.518,west],[split-9.177,split+9.174,boxEnd],
      [split+8.514,last+.514,west]])
      state.rooms.push(box(upper,a,z,k*l,k*stop))
    const left=4.998
    for(const [s,q] of [[1,newkirk],[-1,foster]] as const){
      const axis=bridgeAxis(q,rise)
      const a=s>0?last-.562:foster.d-9.418,z=s>0?newkirk.d+9.774:first+.54
      const limit=q.d-s*q.road/axis.s
      state.rooms.push({...box(upper,a,z,k*left,k*stop),boundary:[[s*q.slope,-s,-s*limit+.322]]})
    }
  }
}

export function newkirkRooms(state:Layout,b:Batch){
  const holes=turns(state,b)
  fareHall(state,b)
  promenade(state)
  run(state,b,upper,()=>{
    for(const k of directions)holes.push(box(upper,split-half-.006,split+half+.006,k*3.781,k*7.593))
    spans(first,last,-13.03,13.03,holes,(a,z,l,r)=>{
      const hall=l>=-west&&r<=west
      const h=hall?-.052:-.023
      b.box('cement',(a+z)/2,(l+r)/2,h-.163,r-l,.326,z-a,0xafa084)
    })
    for(const k of directions)for(const d of [first+.1,last-.1])
      b.box('column',d,k*4.401,-.327,8.827,.482,.17,steel)
  })
  const lanes=street(rise)
  return [
    {axis:upper,a:-22.438,z:-11.513,lanes:[-.976,.976],spacing:3.227},
    {axis:lanes,a:-11.276,z:11.271,lanes:[-1.689,-.172],spacing:4.613},
    {axis:lanes,a:-11.276,z:11.271,lanes:[26.011,27.587],spacing:4.758}
  ]
}
