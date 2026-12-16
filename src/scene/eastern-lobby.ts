import {HALF,type Batch} from './geometry.ts'
import type {Layout,Room} from './hub-plan.ts'
import {roomFrame} from './hub-plan.ts'
import {run,box,blade,block,endPad} from './hub-room.ts'
import {type Door,paidHall} from './hub-paid.ts'
import {booth} from './atlas-stack-gates.ts'
import {wayfinding} from './union-stairs.ts'
import {fareControl} from './fare-control.ts'
import {towardExit} from './union-signs.ts'
import {hall,ceiling,green,steel,plazaDoors,museumDoors,type Stair} from './eastern-plan.ts'
import {fragments,medallion} from './eastern-art.ts'
import {liftHole} from './eastern-street.ts'

// The shared control has a 6.12 m rear aisle. Museum passengers can
// bypass the tripod lanes through the extra street-level elevator gate.
export function lobby(state:Layout,b:Batch,end:number,museum:boolean){
  const ctx=state.main.ctx[0],k=museum?1:-1,bank={...hall,s:-1,c:0}
  const r=5.27,lanes=6,pitch=.872,gates=end+k*1.52,back=end+k*6.12
  run(state,b,bank,()=>{
    fareControl({...ctx,b,f:0,y:ceiling},{a:-r,z:r,x:end,s:-k,upper:true,lanes,openRear:true,
      street:museum?'Eastern Pkwy & Brooklyn Museum':'Grand Army Plaza & Flatbush Av'})
  })
  state.rooms.push(box(hall,end-k*.54,back+k*.54,-r+.097,museum?6.72:r-.097))
  const low=-lanes*pitch/2+.24,high=low+lanes*pitch
  for(let i=0;i<=lanes;i++){
    const d=low+i*pitch
    block(state,box(bank,d-.108,d+.108,gates-.65,gates+.65))
  }
  for(const [a,z] of [[-r,low-.113],[high+.107,r]])block(state,box(bank,a,z,gates-.07,gates+.07))
  run(state,b,hall,()=>{
    const d=end+k*3.573,x=-4.201
    booth({...ctx,b},d,x,1,0,museum?'R060':'R059')
    block(state,box(hall,d-.968,d+.968,x-.83,x+.83))
    if(!museum)return
    block(state,box(hall,end,back,r-.078,r+.078))
    b.box('cement',(end+back)/2,6.04,-.084,1.54,.168,6.12,0xb4b4a7)
    b.box('cement',(end+back)/2,6.04,ceiling+.077,1.54,.154,6.12,0xc9c6bb)
    b.box('tile',(end+back)/2,6.81,ceiling/2,.095,ceiling,6.12,0xf1f0ed)
    for(const u of [r+.186,6.641]){
      b.box('steel',gates,u,.529,.207,1.058,1.359,steel)
      b.box('rubber',gates,u,1.071,.219,.101,1.362,0x282b2b)
      b.box('steel',gates,u,1.216,.089,.192,.246,steel)
      b.box('strip',gates,u,1.334,.127,.041,.211,0x40d78f)
      block(state,box(hall,gates-.69,gates+.69,u-.109,u+.109))
    }
    const up=wayfinding(b,'Exit Street','','EL755')
    blade(b,gates,6.064,ceiling,1.348,up,wayfinding(b,'To trains','','EL756'))
    b.box('strip',end+3.94,6.04,ceiling-.065,.162,.125,3.38,0xfffaec)
  })
}

function threshold(p:Stair):Door{return [p.k*2,p.x-p.w/2,p.x+p.w/2]}
function gallery(state:Layout,b:Batch,q:Room,doors:Door[],lanes:number[],museum=false,above:Room[]=[]){
  paidHall(state,b,q,ceiling,[],above,doors,lanes,museum?green:0x668279)
}

// One pair of street stairs turns out of each branch. The street
// openings do not line up on the two sides of Flatbush Avenue.
export function plazaPassage(state:Layout,b:Batch){
  const [sw,nw,se,ne]=plazaDoors
  const a=-64.33,z=-59.01,w=6.774
  gallery(state,b,box(hall,a,z,-w,w),[[-1,sw.foot,z],[1,a,z],[2,-5.27,5.27]],[-4.72,-1.761,1.761,4.72])
  gallery(state,b,box(hall,sw.foot,nw.foot,-19.742,-w),[[1,sw.foot,z],threshold(sw),threshold(nw)],[-17.45,-11.83,-8.566])
  const q=box(hall,a,ne.foot,w,21.114)
  const inner=box(hall,se.head,se.foot,se.x-se.w/2,se.x+se.w/2)
  gallery(state,b,q,[[-1,a,z],threshold(ne)],[9.21,13.756,18.6],false,[inner])
  block(state,{...endPad(inner,1),axis:inner.axis})
  run(state,b,hall,()=>{
    for(const [k,x] of [[1,5.19],[-1,-5.19]]){
      const axis=roomFrame(x,-61.258,hall.h,HALF*k)
      run(state,b,axis,()=>blade(b,0,0,ceiling,2.674,towardExit(b,k===1?'Plaza St East':'Plaza St West'),wayfinding(b,'To trains','23')))
    }
    for(const [d,x,k] of [[a,0,1],[nw.foot,-10.58,-1],[ne.foot,13.2,-1]])medallion(b,d,x,k)
  })
}

export function museumPassage(state:Layout,b:Batch){
  const [south,north]=museumDoors
  const a=-30.78,z=-25.764,l=-18.87,r=25.996
  gallery(state,b,box(hall,a,z,l,r),[[-2,l,-5.27],[-2,-5.27,6.81],[-2,20.674,r]],
    [-16,-10,-3.87,.18,4.613,8.769,12.98,17.41,22.27],true)
  gallery(state,b,box(hall,south.foot,a,l,-5.27),[threshold(south),[2,l,-5.27]],[-15.59,-12.285,-6.811],true,[liftHole()])
  gallery(state,b,box(hall,north.foot,a,20.674,r),[threshold(north),[2,20.674,r]],[22.166,24.544],true)
  run(state,b,hall,()=>{
    for(const k of [-1,1]){
      const axis=roomFrame(k*6.873,-28.302,hall.h,HALF*k)
      run(state,b,axis,()=>blade(b,0,0,ceiling,3.292,
        towardExit(b,k>0?'Eastern Pkwy':'Brooklyn Museum'),wayfinding(b,'To trains','23')))
    }
    for(const x of [-16,-8.4,0,8.4,16,23.13]){
      const axis=roomFrame(x,z,hall.h,HALF)
      run(state,b,axis,()=>fragments(b,0,0,1,Math.round(Math.abs(x))))
    }
  })
}
