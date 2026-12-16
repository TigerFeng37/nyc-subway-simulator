// All three entrances at Church Avenue have their own controls. The
// central bridge is the 2025 accessible route through the open cut.
import {cutRise} from '../nyc-brighton-cut.ts'
import type {Batch} from './geometry.ts'
import {mapped,street,roomFrame,type Layout} from './hub-plan.ts'
import {at,box,run,room,side,skin,wall,type XY} from './hub-room.ts'
import {cuts,stationLifts} from './paid-wells.ts'
import {conventional} from './brighton-kings-gates.ts'
import {directions,spans} from './outdoor-members.ts'
import {stationBooth} from './outdoor-concourse.ts'
import {machine} from './sheepshead-finish.ts'
import {facing,navy} from './sheepshead-plan.ts'
import {atStreet,bridgeAxis,type Bridge} from './brighton-cut.ts'

export const rise=cutRise.D28,top=atStreet('D28'),cross=street(rise)
export const center=(k:number)=>k>0?6.127:-6.292
export const maroon=0x883338,buff=0xe3d7b9,alloy=0x495053
export const south=-91.434,north=86.557,middle=-15.473,elevator=-2.817
export const church:Bridge={d:-136.148,slope:.8424,road:6.457,walk:4.332}
export const caton:Bridge={d:132.171,slope:.8581,road:7.342,walk:4.931}
const s=bridgeAxis(church,rise)
export const churchD=church.d+(church.road+church.walk)/s.s,churchX=-3.084
export const front=roomFrame(churchX,churchD+churchX*church.slope,rise,-Math.atan(church.slope))
export const catonD=106.921,catonX=-4.117
export const southHall=box(top,-109.647,-85.16,-10.278,8.899)
export const northHall=box(top,80.092,catonD,-10.278,8.039)
export const lobby=-6.829,access=-9.583,cutIn=-13.916
export const bridgeEnd=middle+5.936
export const centerHall=box(top,-21.601,.565,-8.366,8.366)
export const wing=box(top,lobby-4.719,lobby+4.819,cutIn,centerHall.l)
export const crossD=98.735,churchGate=-105.834,catonGate=102.275
export const doorway=3.118,catonW=1.419,accessW=2.376

function frontRoom(state:Layout,b:Batch){
  const {l,r,a}=southHall
  const p=(x:number):XY=>[x,churchD+x*church.slope]
  const back:XY[]=[[l,a],[r,a]]
  const points:XY[]=[p(l),p(r),...back.toReversed()]
  state.rooms.push({...box(top,churchD+l*church.slope,a+.41,l,r),boundary:[[-church.slope,1,churchD-.04]]})
  skin(state,b,points,rise,[],false,1.144)
  skin(state,b,points,rise+3.674,[],true)
  for(const k of directions){
    const i=k<0?0:1
    wall(state,b,p(i?r:l),back[i],rise,3.674,maroon)
    wall(state,b,p(i?r:l),at(front,0,k*doorway),rise,3.674,maroon)
  }
  state.rooms.push(box(front,-.466,.569,-doorway,doorway))
}

function endControls(state:Layout,b:Batch){
  run(state,b,top,()=>{
    conventional(state,b,top,churchGate,-1,churchX,southHall.l,southHall.r,'BQ','Church Av',8)
    conventional(state,b,top,catonGate,1,catonX,northHall.l,northHall.r,'BQ','Caton Av',5,1.683)
    stationBooth(facing(b,-108.213,3.782,-1),0,0,maroon)
    state.blocks.push(box(top,-109.33,-107.099,2.616,4.965))
    for(const x of [6.273,7.681])machine(state,b,-106.875,x,top)
    // Staff and restroom doors occupy the right side after entry.
    state.blocks.push(box(top,churchGate,-101.627,5.431,southHall.r))
    b.box('cement',-103.721,7.163,1.76,3.468,3.53,4.194,buff)
    for(const d of [-104.731,-102.901]){
      b.box('column',d,5.406,1.135,.116,2.256,1.19,alloy)
      b.box('steel',d,5.329,1.073,.112,.094,.298,0xabb4ac)
      b.box('rubber',d,5.33,1.779,.056,.246,.309,navy)
    }
    // The Caton Avenue deli occupies the western corner of the building.
    state.blocks.push(box(top,99.437,catonD,northHall.l,-7.905))
    b.box('cement',103.185,-9.137,1.743,2.445,3.586,7.501,0xbfb49c)
    machine(state,b,105.028,-6.972,top)
  })
}

function wingControl(state:Layout,b:Batch){
  const {a,z,l,r}=wing
  const room=box(top,a,z,l,r+.884)
  state.rooms.push(room,box(top,lobby-accessW,lobby+accessW,l-.513,l+.469))
  skin(state,b,[[l,a],[l,z],[r,z],[r,a]],rise,[],false,1.161)
  for(const k of [-1,-2,2])side(state,b,wing,k,4.431,k===-1?[[lobby-accessW,lobby+accessW]]:[],alloy)
  run(state,b,cross,()=>conventional(state,b,cross,access,-1,-lobby,-z,-a,'BQ','East 18 St',3))
}

export function churchRooms(state:Layout,b:Batch){
  const cutsAt=cuts(state,rise).holes.map(o=>({...mapped(o.axis,o,top),axis:top}))
  for(const q of [southHall,northHall,centerHall]){
    const {a,z,l,r}=q,central=q===centerHall,north=q===northHall
    const topH=central?4.479:north?3.494:3.674
    const holes=cutsAt.filter(o=>o.z<z&&o.a>a)
    if(central){
      state.rooms.push(box(top,bridgeEnd,z,l,r),box(top,wing.a,wing.z,wing.r,-8.106))
      for(const k of directions){
        const x=center(k)
        state.rooms.push(box(top,a,bridgeEnd+.895,x-1.733,x+1.733))
      }
      skin(state,b,[[l,bridgeEnd],[l,z],[r,z],[r,bridgeEnd],[7.878,bridgeEnd],[7.878,a],
        [4.371,a],[4.371,bridgeEnd],[-4.536,bridgeEnd],[-4.536,a],[-8.043,a],[-8.043,bridgeEnd]],rise,holes,false,1.134)
    }else room(state,b,q,topH,holes,[],1.131)
    for(const k of [-1,1,-2,2]){
      if(central||!north&&k===-2)continue
      side(state,b,q,k,topH,north&&k===2?[[catonX-catonW,catonX+catonW]]:[],north?alloy:maroon)
    }
    run(state,b,top,()=>{
      const outside=central?[box(top,a,bridgeEnd,-4.536,4.371),box(top,a,bridgeEnd,l,-8.043),box(top,a,bridgeEnd,7.878,r)]:[]
      spans(a,z,l,r,[...holes,...outside],(a,z,l,r)=>{
        b.box('cement',(a+z)/2,(l+r)/2,-.218,r-l,.391,z-a,0xb4a68d)
      })
    })
  }
  frontRoom(state,b)
  endControls(state,b)
  wingControl(state,b)
  stationLifts(state,b)
  state.rooms.push(box(top,catonD-.712,catonD+.732,catonX-catonW,catonX+catonW))
  return [
    {axis:cross,a:-7.319,z:7.293,lanes:[98.011,99.414],spacing:6.78},
    {axis:cross,a:-7.193,z:7.106,lanes:[-97.914,-96.457],spacing:7.881},
    {axis:cross,a:-7.211,z:7.316,lanes:[5.837,7.494],spacing:6.864}
  ]
}
