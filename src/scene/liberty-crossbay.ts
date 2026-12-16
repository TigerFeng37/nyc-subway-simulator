// The two Cross Bay shafts open to the west-end porches. EL487 is
// outside fare control and leads to a separate platform gate bank.
// EL488 stays on the paid side and ends at the transfer floor.
import {atlasGround} from '../nyc-atlas.ts'
import {HALF,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,type Layout,type Line} from './hub-plan.ts'
import {run,box} from './hub-room.ts'
import {wells,stationLifts} from './paid-wells.ts'
import {concourse} from './outdoor-concourse.ts'
import {spans} from './outdoor-members.ts'
import {drop} from './mcdonald-plan.ts'
import {turnstiles,autoGate,fence} from './bergen-control.ts'
import {helpPoint} from './nyc-furniture.ts'
import {wayfinding} from './union-stairs.ts'

const top=avenue(0),base=avenue(-drop)
const v=86.673,depth=2.705,width=2.312
const gate=83.458,metal=0x546766
export const crossBayOpening:[number,number]=[81.816,85.081]
const center=(s:number)=>s>0?14.316:-11.665

export function crossBayLift(ctx:BayContext,line:Line){
  const {deck,north}=ctx,s=deck.uptown?1:-1
  const u=north*(concourse(ctx,0).x(center(s))-(deck.left+deck.right)/2)
  const bank=wells(ctx,line,-drop,2.713,s>0?'Manhattan':'Lefferts Blvd & Far Rockaway','A')
  bank.ride(v,1,s>0?'EL487':'EL488',u,width,depth)
}

// An open-sided, roofed extension carries each end of the transfer
// across the street. Leave daylight through the upper half of each bay.
function porch(state:Layout,b:Batch,s:number,upper:boolean){
  const axis=upper?top:base
  const u=center(s),outside=u+s*1.589
  const edge=upper?s>0?9.183:-9.281:s*9.44
  const a=upper?s>0?78.049:81.816:83.863,z=upper?89.274:90.198
  const low=upper?crossBayOpening[0]:a,high=upper?crossBayOpening[1]:z
  const wall=box(axis,a,z,edge,outside)
  state.rooms.push(wall,box(axis,low,high,edge-s*1.172,edge+s*.665))
  const hole=box(axis,v-depth/2,v+depth/2,u-width/2,u+width/2)
  state.blocks.push(hole)
  run(state,b,axis,()=>{
    const {l,r}=wall
    const mid=(l+r)/2,w=r-l,y=upper?3.215:2.689
    spans(a,z,l,r,upper?[hole]:[],(a,z,l,r)=>{
      b.box('cement',(a+z)/2,(l+r)/2,-.128,r-l,.256,z-a,0xaaa399)
    })
    spans(a,z,l,r,upper?[]:[hole],(a,z,l,r)=>{
      b.box('column',(a+z)/2,(l+r)/2,y+.038,r-l,.133,z-a,0x929591)
    })
    for(let i=0;i<3;i++){
      const q=a+.213+(z-a-.426)*i/2
      b.box('column',q,outside-s*.073,y/2,.143,y,.141,metal)
      b.box('steel',q,mid,-.317,w,.231,.179,metal)
      if(i!==1)b.box('column',q,edge+s*.088,y/2,.144,y,.133,metal)
    }
    const rails=(start:number,end:number,x:number)=>{
      for(const h of [.161,.922,1.203,2.589])
        b.box('column',(start+end)/2,x,h,.077,.073,end-start,metal)
      b.box('glass',(start+end)/2,x,1.39,.035,2.363,end-start,0xa6c3c1)
    }
    rails(a,z,outside)
    if(upper){
      if(a<low)rails(a,low,edge+s*.077)
      rails(high,z,edge+s*.077)
    }
    for(const k of [a,z]){
      b.box('glass',k,mid,1.368,w,2.456,.062,0x91b1b3)
      for(const h of [.151,1.209,2.622])b.box('column',k,mid,h,w,.074,.093,metal)
    }
    b.box('lamp',upper?gate:89.184,mid,y-.12,w-.618,.086,.173,0xf6f6e5)
    if(!upper||s<0)return
    const x=10.552,start=gate-.643-2.692-.142
    turnstiles(b,start,x,1,3)
    fence(b,a,start-.142,x,1)
    autoGate(b,gate,x,1,true)
    fence(b,gate+.643,z,x,1,true)
    state.blocks.push(box(axis,a,gate-.535,x-.784,x+.781))
    state.blocks.push(box(axis,gate+.535,z,x-.33,x+1.164))
    b.face(wayfinding(b,'Exit Cross Bay Blvd'),gate-1.293,x-.135,2.574,2.827,.429,-HALF)
  })
}

function lowerStreet(state:Layout,b:Batch){
  const u=center(1),h=atlasGround('A61')-state.main.ctx[0].f+drop
  run(state,b,base,()=>{
    b.box('glass',v,u,h/2,width-.144,-h,depth-.149,0x619495)
    for(const k of [-1,1]){
      for(const s of [-1,1])b.box('column',v+k*(depth/2-.077),u+s*(width/2-.065),h/2,.138,-h,.142,metal)
      b.box('steel',v,u+k*width/2,h*.39,.074,.128,depth,metal)
    }
    b.box('rubber',v,u+width/2,h+1.186,.063,2.373,1.845,0x23313b)
    for(const k of [-1,1])b.box('steel',v+k*.346,u+width/2+.036,h+1.081,.041,2.162,.682,0x979797)
    b.face(wayfinding(b,'Manhattan','A','EL487'),v,u+width/2+.078,h+2.449,2.41,.398,HALF)
  })
}

export function crossBay(state:Layout,b:Batch){
  for(const s of [-1,1]){
    porch(state,b,s,true)
    porch(state,b,s,false)
    const u=center(s)+s*1.312
    run(state,b,top,()=>helpPoint(b,82.353,u,0,-s))
    state.blocks.push(box(top,82.103,82.603,u-.214,u+.214))
  }
  lowerStreet(state,b)
  stationLifts(state,b)
}
