// Both directions have their own unsplit platform and fare controls at
// platform level. Each opens to Bergen at the north and Warren at the
// south. The four paid pockets are never connected across the tracks.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,position,type Layout} from './hub-plan.ts'
import {box,run,strip} from './hub-room.ts'
import {porcelain} from './bmt-ceramic.ts'
import {type Batch,HALF} from './geometry.ts'
import {bergenSigns} from './bergen-local.ts'
import {bergenControl,ticketMachine} from './bergen-control.ts'

const axis=avenue(0)
const y=3.216
const approaches=[
  {north:true,d:78.804,w:14.326,street:'Bergen St & Smith St'},
  {north:false,d:-69.456,w:8.078,street:'Warren St & Smith St'}
]

function access(ctx:BayContext){
  for(const {d,w,street} of approaches)ctx.fare(d,street,w,undefined,true)
  bergenSigns(ctx)
  // Pale ribs and plaster bays run along the landward side of the dark
  // green column line. Retain the black girder ceiling over each road.
  const {b,deck:{a,z,left,right,inward:s},y}=ctx
  const edge=s>0?left:right,wall=s>0?right:left
  const first=edge+1.27*s,x=(first+wall)/2
  b.sweep('base',a,z,[[first,y-.121,.892],[x,y-.121,1.23],[wall,y-.121,.743]],0xf8f3e3,2.44)
  for(let d=a+.781;d<z;d+=1.524)
    b.box('base',d,x,y-.194,Math.abs(first-wall),.148,.196,0xe8e5d9)
}

// The staircase and its railing remain visible through the turnstiles.
// Its street mouth is screened above the visible portion of the flight.
export function streetSteps(b:Batch,d:number,x:number,k:number){
  const w=1.983,n=15,tread=.279,rise=.179
  const foot=d-k*n*tread
  for(let i=0;i<n;i++){
    const q=foot+k*(i+.5)*tread,h=(i+1)*rise
    b.box('base',q,x,h/2,w,h,tread+.005,0x888678)
    b.box('steel',q-k*.108,x,h-.025,w,.052,.053,0xa6a395)
  }
  for(const j of [-1,1]){
    const u=x+j*(w*.5-.114)
    b.rod('chrome',b.coord(foot,u,.928),b.coord(d,u,n*rise+.928),.034,0x92968f)
    for(let i=0;i<=12;i+=3)b.pole('steel',foot+i*k*tread,u,.489+i*rise,.022,.978,0x95938a)
    b.box('base',(d+foot)/2,x+j*w*.5,.432,w*.04,.871,Math.abs(d-foot),0xd7d3bc)
  }
}

function alcove(state:Layout,b:Batch,ctx:BayContext,q:typeof approaches[number]){
  const {d,w,north}=q,{deck}=ctx,s=deck.uptown?1:-1
  const front=position(state.main.axis,deck.d,deck.inward>0?deck.right:deck.left).u
  const x=(v:number)=>front+s*v
  const a=d-w/2,z=d+w/2
  const depth=north?8.815:9.651,gate=north?3.264:3.711
  const l=x(0),r=x(depth),mid=x(depth/2)
  // Meet the platform walker inside the 405 mm rear margin. Public
  // access ends at the turnstiles, clear of the full-height rotors.
  state.rooms.push(box(axis,a+.076,z-.076,x(-.764),x(gate-.853)))
  const lo=north?a-1.661:a-.59,hi=north?z+(s>0?.416:5.253):z
  const tile=porcelain(b)
  b.sweep(tile,lo,hi,[[l,0],[x(gate),0,1.086],[r,0]],0xaaa496,3.6576)
  b.sweep('base',lo,hi,[[l,y,.76],[x(gate),y,1.144],[r,y,.82]],0xebe5d4,2.438)
  b.sweep(tile,lo,hi,[[r,0],[r,y]],0xe9e4d9,1.8288)
  for(const [p,q] of [[lo,a],[z,hi]]){
    if(q<=p)continue
    b.sweep(tile,p,q,[[l+s*.035,0],[l+s*.035,y]],0xe1dfd5,1.8288)
  }
  for(const v of [lo,hi]){
    b.ribbon(tile,0xe7e1d4,1,(t,k)=>[b.coord(v,x(t*depth),k*y),t*depth/1.8288,k*y/1.8288])
    b.box('base',v,mid,.168,depth,.336,.117,0x304f44)
  }
  for(const v of [a,z]){
    b.box('column',v,l,1.59,.211,3.18,.192,0x255344)
    b.box('steel',v,l,.138,.246,.276,.227,0x686860)
  }
  for(let i=lo+.362;i<hi-.19;i+=2.286)
    b.box('base',i,mid,y-.104,depth,.208,.266,0xd8d1c2)
  for(const v of [1.512,gate+1.389,depth-1.289])
    strip(b,lo+.174,hi-.174,x(v),y-.219)
  if(north){
    streetSteps(b,lo+.107,x(depth-1.173),-1)
    streetSteps(b,hi-.127,s>0?x(depth-1.173):x(5.923),1)
  }else{
    streetSteps(b,lo+.122,x(depth-1.263),-1)
    if(!deck.uptown){
      // Tiled-over stair at the south end of the Coney Island side.
      b.box('steel',hi-.066,x(depth-1.906),1.314,2.559,2.63,.129,0x656965)
      for(let j=0;j<12;j++)b.box('base',hi-.141,x(depth-1.906),.136+j*.206,2.421,.202,.032,0xdbd7cd)
    }
  }
  bergenControl(ctx,b,d,w,x(gate),north)
  if(north)ticketMachine(b,lo+.36,x(gate+1.426),-1)
  // Modern digital poster displays occupy the broad columns facing
  // passengers as they leave the northern bank of gates.
  if(!north)return
  const face=a+.676
  b.box('base',face,x(.758),y/2,1.542,y,1.247,0xdedccf)
  b.box('paint',face,x(.758),.238,1.556,.476,1.254,0x1f493e)
  b.box('column',face,l-s*.039,1.419,.076,1.726,1.059,0x242429)
  b.face('ad2',face,l-s*.082,1.419,.973,1.624,-s*HALF)
  state.blocks.push(box(axis,a,face+.64,x(-.104),x(1.552)))
}

function entrances(state:Layout,b:Batch){
  run(state,b,axis,()=>{
    for(const ctx of state.main.ctx)for(const q of approaches)alcove(state,b,ctx,q)
  })
  // Paid queues along the wider Bergen Street pockets stay behind
  // the platform waiting area, with the old poster piers cut out.
  return [{axis,a:72.211,z:85.467,lanes:[-8.62,8.62],spacing:10.811}]
}

export const bergenStreet:Crossing={
  tracks:{F20:{service:'F',grid:axis}},
  access,
  parts:[{name:'Bergen and Warren Street fare controls',make:entrances}]
}
