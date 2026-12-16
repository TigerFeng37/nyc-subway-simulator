// Two independent 2/3 controls. A passenger entering at the separate
// north gate must descend to the island before changing to the A/C.
import type {Batch} from './geometry.ts'
import type {Room} from './hub-plan.ts'
import {at,blade,box,room,run,side,skin,strip,wall,type XY} from './hub-room.ts'
import {ceramic} from './irt-surfaces.ts'
import {wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {gateArrow} from './union-signs.ts'
import {across} from './nyc-sign-placement.ts'
import {cross,hallHeight as roof,loft,william,type Plan} from './fulton-plan.ts'
import {holes} from './fulton-vertical.ts'
import {gateEnd,gateNorth,r114,sideAccess,wallEast,williamGates} from './fulton-william-gates.ts'
import {brickPortal,clock,fixture,liftGuide,pier,tablet,trunk,whiteField,wireWells} from './fulton-william-trim.ts'

const w=william(loft),width=5.514
const end=-74.739,neck=12.914
const eastHall=box(cross(loft),80.498,123.153,-width,width)
const head=box(w,neck,gateNorth,-6.222,wallEast)
const long=box(w,end,neck,-1.164,wallEast)
const north=box(w,37.284,72.539,-1.063,gateEnd)
function slab(state:Plan,b:Batch,q:Room){
  room(state,b,q,roof,holes(state,q),holes(state,q,true),.756)
}

function northHall(state:Plan,b:Batch){
  slab(state,b,north)
  for(const k of [-2,2])side(state,b,north,k,roof,[],0)
  run(state,b,w,()=>{
    whiteField(b,north.a,north.z,north.l,1)
    whiteField(b,north.a,r114-3.835,north.r,-1)
    whiteField(b,r114+3.835,north.z,north.r,-1)
    trunk(b,north.a,north.z,-.178)
    strip(b,north.a,north.z,1.621,roof)
    for(const d of [48.637,61.482])fixture(state,b,w,d,gateEnd-.148,-1)
    clock(state,b,52.234,.132,1)
    across(b,{d:57.736,x:.033,floor:0,roof,width:1.865,height:.272},
      gateArrow(b,'William St',1,false),gateArrow(b,'William St',-1,false))
  })
}

function gallery(state:Plan,b:Batch){
  slab(state,b,long)
  slab(state,b,head)
  state.rooms.push(box(w,neck-.418,neck+.412,long.l,long.r))
  side(state,b,long,-2,roof,[],0)
  side(state,b,head,-2,roof,[[long.l,wallEast]],0)
  const center=(sideAccess[0]+sideAccess[1])/2
  run(state,b,w,()=>{
    whiteField(b,long.a,neck,long.l,1)
    whiteField(b,end,-74.169,wallEast,-1)
    whiteField(b,-70.857,center-3.412,wallEast,-1)
    whiteField(b,center+3.412,gateNorth,wallEast,-1)
    for(const x of [.068,3.988])trunk(b,end,gateNorth,x)
    strip(b,neck,gateNorth,-3.183,roof)
    for(let d=end+.943;d<gateNorth;d+=3.048){
      const l=d<neck?long.l:head.l
      b.box('cement',d,(wallEast+l)/2,roof-.058,wallEast-l,.115,.096,0x988f7f)
    }
    for(const d of [-63.542,-47.382,-32.921,-16.464,-1.182,12.877]){
      across(b,{d,x:d< -60?.902:1.643,roof,floor:0,width:2.048,height:.286,clearance:2.348},
        wayfinding(b,'Fulton Center','ACJZ45'),liftGuide(b))
    }
    for(const d of [-45.149,-24.224,-12.126,.461,23.853])fixture(state,b,w,d,wallEast-.177,-1)
    fixture(state,b,w,-71.882,long.l+.157,1)
    fixture(state,b,w,28.336,head.l+.184,1)
    wireWells(state,b)
    tablet(state,b)
    clock(state,b,-37.184,.748,1)
    clock(state,b,-52.281,.637,1)
    clock(state,b,19.229,2.981)
    pier(state,b,w,17.114,2.521)
    pier(state,b,w,23.994,2.521)
    blade(b,24.832,-.272,roof,2.727,gateArrow(b,'Fulton St',0,true),liftGuide(b))
  })
  brickPortal(state,b)
}

function join(state:Plan,b:Batch){
  const atSide=(v:number)=>w.d+(v-w.v+w.s*head.l)/w.c
  const cut:[number,number]=[atSide(-width),atSide(width)]
  side(state,b,head,-1,roof,[cut],0)
  const lo=at(w,cut[0],head.l),hi=at(w,cut[1],head.l)
  const lip=eastHall.z
  const floor:XY[]=[[lip,-width],lo,hi,[lip,width]]
  skin(state,b,floor,loft,[],false,.756)
  skin(state,b,floor,loft+roof,[],true)
  for(const [i,j] of [[0,1],[2,3]])wall(state,b,floor[i],floor[j],loft,roof,0)
  state.rooms.push(box(eastHall.axis,lip-.478,Math.max(lo[0],hi[0])+.488,-width,width))
}

function passage(state:Plan,b:Batch){
  slab(state,b,eastHall)
  side(state,b,eastHall,-2,roof,[],0)
  const {axis,a,z}=eastHall
  run(state,b,axis,()=>{
    // Horizontal blue brickwork along the powered stair and back wall.
    for(const s of [-1,1]){
      const x=width*s
      b.sweep(ceramic(b,'subway'),a,z,[[x,0,.748],[x,1.447,1.195],[x,roof,.755]],0xc6d6ee,1.248)
      b.box('base',(a+z)/2,x,.104,.096,.208,z-a,0x585858)
      for(let j=0;j<5;j++)b.pipe('column',a,z,x-s*(.151+.139*j),roof-.21,.047,0x414143)
      trunk(b,a,z,s*4.446)
      for(const d of [100.182,105.067,109.976,115.264,120.156])pier(state,b,axis,d,s*1.513)
      b.box('column',(98.814+z)/2,s*1.513,roof-.153,.265,.298,z-98.814,0x424243)
    }
    strip(b,95.296,z,0,roof)
    for(const d of [97.461,107.499,117.518])fixture(state,b,axis,d,width-.167,-1)
    clock(state,b,116.613,-3.272,-1)
    for(const d of [99.227,104.116,110.909,115.142,119.384]){
      b.box('base',d,0,roof-.098,width*2,.181,.219,0x6e6a61)
      for(const s of [-1,1])b.box('lamp',d+s*.067,0,roof-.216,3.914,.051,.096,0xfff4e6)
    }
    blade(b,100.696,0,roof,2.463,wayfinding(b,'William St','23'),wayfinding(b,'Nassau St','ACJZ','',true))
    blade(b,119.308,0,roof,2.541,liftGuide(b),connector(b,'to-A38'))
    blade(b,119.308,-3.649,roof,2.388,gateArrow(b,'Fulton St',0,true),wayfinding(b,'Fulton Center','45ACJZ'))
  })
  join(state,b)
}

export function williamTransfer(state:Plan,b:Batch){
  northHall(state,b)
  gallery(state,b)
  passage(state,b)
  williamGates(state,b)
}
