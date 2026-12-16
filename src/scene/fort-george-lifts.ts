// The 191 Street cars open into a transverse upper gallery and have
// two sets of doors. The 181 Street cars open toward the train on
// three different levels, including the new stop at the uptown platform.
import {HALF,PI,type Batch} from './geometry.ts'
import {levels,mine,type Mine} from './fort-george-plan.ts'
import {box,run} from './hub-room.ts'
import {local,position,roomFrame,type Axis,type Layout,type Line} from './hub-plan.ts'
import {installLift} from './hub-lift.ts'
import {liftPlate,liftWall} from './atlas-deep-lobby.ts'
import {porcelain} from './bmt-ceramic.ts'
import {plate,label} from './union-signs.ts'
import {deepPlan} from './atlas-deep-layout.ts'

const ink=0x1d1e1e,grey=0x68696a
const deep=3.078,center=-26.115,landing=1.758
const positions191=Array.from({length:4},(_,i)=>{
  const side=i<2?-1:1
  return {code:103+i,side,d:center+side*(landing+deep),x:-24.744+(i%2-.5)*3.98}
})

export function lowerTags(line:Line){
  const {batch:b,axis}=line
  const floor=line.ctx[0].f+deepPlan(b)!.rise
  for(const {code,side,d,x} of positions191){
    const p=local(axis,position(mine[110].grid,d+side*.067,x))
    b.face(liftPlate(b,'110',code),p.d,p.x,floor+2.392,.511,.179,
      side*line.ctx[0].north<0?0:PI)
  }
}

export function shaft(b:Batch,pitch:number,rise:number,through:boolean,bridge:number){
  const y=rise+3.168,edge=deep+.148
  for(const k of [-1,1]){
    b.box('cement',edge/2,k*(pitch/2-.039),y/2,.078,y,edge,0x3c3933)
    b.box('column',deep/2,k*(pitch/2-.118),y/2,.133,y,.161,0x626668)
  }
  const slab=(d:number,a:number,z:number)=>{
    if(z>a)b.box('cement',d,0,(a+z)/2,pitch,z-a,.103,0x3a3e3f)
  }
  slab(.088,2.152,bridge||rise)
  if(bridge)slab(.088,bridge+2.152,rise)
  slab(edge-.051,0,through?rise:y)
  if(through)slab(.088,rise,y)
  for(const z of [-.514,y])b.box('cement',edge/2,0,z,pitch,.121,edge,0x414545)
}

function surround(b:Batch,pitch:number,up:boolean,code:number){
  const tile=porcelain(b),d=up?deep:0,k=up?1:-1
  const strip=(a:number,z:number)=>{
    b.box(tile,d,(a+z)/2,1.518,z-a,3.036,.091,0xf2efe9)
    b.box('granite',d+k*.048,(a+z)/2,.084,z-a,.168,.063,grey)
  }
  strip(-pitch/2,-.966);strip(.966,pitch/2)
  b.box(tile,d,0,2.602,1.932,.868,.091,0xf2efe9)
  for(const side of [-1,1])b.box('steel',d+k*.015,side*.948,1.092,.092,2.184,.172,0xbcbdb8)
  b.box('steel',d+k*.014,0,2.192,1.994,.113,.181,0xa8a8a2)
  b.box('steel',d,0,.012,1.891,.024,.261,0xaaa9a6)
  b.box('rubber',d+k*.047,0,2.391,.544,.206,.029,ink)
  if(up)b.face(liftPlate(b,'110',code),d+.069,0,2.392,.511,.179,PI)
  const call=1.512
  b.box('steel',d+k*.054,call,1.197,.227,.719,.051,0xb1ada5)
  for(const y of [1.021,1.138]){
    b.box('base',d+k*.081,call,y,.076,.074,.024,ink)
    b.box('chrome',d+k*.094,call,y,.05,.051,.021,0xa8a697)
  }
  b.box('column',d+k*.092,1.202,2.177,.112,.239,.135,ink)
  b.box('light',d+k*.131,1.202,2.177,.115,.122,.104,0xfff7e6)
  const key=plate(b,'george-cab-'+up,126,146,(p,w,h)=>{
    p.fillStyle='#191b19';p.fillRect(0,0,w,h)
    label(p,up?'★S':'M',w/2,h*.51,93,w-10,'#fafafa','center')
  })
  b.face(key,d+k*.066,-1.172,1.426,.156,.179,up?PI:0)
}

export function cars191(state:Layout,b:Batch){
  const {bottom,lobby}=levels('110')
  const {rise,pitch}=mine[110]
  for(const {code,d,x,side} of positions191){
    const p=position(bottom,d,x)
    const axis=roomFrame(p.u,p.v,p.h,Math.atan2(bottom.s,bottom.c)+(side>0?PI:0))
    installLift(state,b,{axis,code:'EL'+code,rise,through:true,width:3.219,depth:deep,door:1.858,startUp:code===104})
    run(state,b,axis,()=>{
      shaft(b,pitch,rise,true,0)
      surround(b,pitch,false,code)
    })
    run(state,b,{...axis,h:lobby.h},()=>surround(b,pitch,true,code))
  }
  const a=center-landing-deep,z=center+landing+deep
  state.blocks.push(box(bottom,a,z,-28.724,-20.764))
  run(state,b,bottom,()=>{
    for(const k of [-1,1]){
      const x=-24.744+k*3.98
      b.sweep(porcelain(b),a,z,[[x,0],[x,3.014]],0xf2f1ec)
      b.sweep('granite',a,z,[[x+k*.016,0],[x+k*.016,.164]],0x79776e)
    }
  })
  for(const k of [-1,1]){
    const d=center+k*landing
    state.blocks.push(box(lobby,d,d+k*.39,-28.724,-20.764))
  }
}

// Register a full three-stop elevator, including its intermediate landing
// on the cross-bridge. Its lower pair of walls are in atlas-deep-lobby.
export function cars181(state:Layout,b:Batch){
  const {bottom,mezz,lobby}=levels('111')
  const {center,pitch,face,rise}=mine[111]
  for(let i=0;i<4;i++){
    const v=center+(i-1.5)*pitch,p=position(bottom,v,face)
    const axis=roomFrame(p.u,p.v,p.h,Math.atan2(bottom.s,bottom.c)+HALF)
    installLift(state,b,{axis,code:'EL'+(107+i),rise,width:3.027,depth:deep,door:1.858,
      intermediate:[{height:mezz.h-bottom.h}],startLevel:i===2?1:i===3?2:0,
      labels:['Uptown platform','Bridge to Downtown','Exit to 181 St']})
    run(state,b,axis,()=>shaft(b,pitch,rise,false,mezz.h-bottom.h))
  }
  run(state,b,lobby,()=>{
    liftWall({...state.main.ctx[0],b,north:1},center,face,1,0,pitch,3.093,true,true)
  })
  for(const axis of [bottom,mezz,lobby])state.blocks.push(box(axis,center-2*pitch,center+2*pitch,face+.008,face+.496))
}

export function mineRooms(state:Layout,id:Mine){
  const {main}=state,q=deepPlan(main.batch)!
  const axis:Axis={...main.axis,h:levels(id).mezz.h}
  for(const {a,z,l,r} of q.landings)state.rooms.push(box(axis,a-.211,z+.211,l-.211,r+.211))
  for(const post of q.posts)state.blocks.push({...post,axis})
  if(id==='111'){
    const {grid}=mine[111]
    state.rooms.push(box(grid,3.65,7.94,7.342,10.678),box(grid,-2.28,13.87,9.482,13.984))
  }
}
