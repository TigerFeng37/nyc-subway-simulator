// Fort Hamilton Parkway. The express tracks pass below this section.
// On the west side the south stair is through a gate in the back wall.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch} from './geometry.ts'
import {avenue,type Axis,type Layout,type Line} from './hub-plan.ts'
import {box,run,strip,blade} from './hub-room.ts'
import {wells} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {booth} from './atlas-stack-gates.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {bergenSigns} from './bergen-local.ts'
import {fence,turnstiles,autoGate,ticketMachine} from './bergen-control.ts'
import {helpPoint} from './nyc-furniture.ts'
import {windsorCeiling,windsorPier,windsorStair} from './windsor-platform.ts'
import {height,roof,pitch,tile,crossAxis,windsorAxis,shell,wall,lights,door,posters,spur,streetFlight} from './windsor-hall.ts'
import {greenwood,southExit} from './greenwood-control.ts'

const exit='Exit Prospect Av, Greenwood Av & Reeve Pl'
const s=-84.91,slot=-76.882
const a=34.762,z=120.386,l=-7.712,r=7.712,gate=87.991

function access(ctx:BayContext,line:Line){
  const east=ctx.deck.uptown,k=east?1:-1
  const title=east?'Manhattan & Queens':'Church Av & Coney Island'
  for(const [d,side] of [[45.69,k*.864],[75.611,k*.864],[s,east?.864:-3.264]]){
    const group=wells(ctx,line,height,roof,title,'FG',undefined,d>0?exit:southExit)
    windsorStair(ctx,group.stairs(d,Math.sign(d),1.803,side),0xbcc0bc)
  }
  if(east)ctx.fare(97.662,'Prospect Av',9.144,undefined,true)
  else ctx.fare(slot,'Fort Hamilton Pkwy',8.246,undefined,true)
  bergenSigns(ctx)
  windsorCeiling(ctx)
}

function pocket(state:Layout,b:Batch,axis:Axis){
  const lower={...axis,h:0},far=-10.376,rear=-7.252
  const open=slot-4.123,end=slot+4.123
  state.rooms.push(box(lower,open-.046,end-.076,far+.072,rear+.812))
  state.blocks.push(box(lower,end-2.947,end,rear-.072,rear+.076),
    box(lower,open,open+1.056,rear-.515,rear))
  run(state,b,lower,()=>{
    const start=s-5.223
    b.sweep('cement',start,end,[[far,0],[rear,0]],0x898679,1.829)
    b.sweep('base',s+4.553,end,[[rear,3.052],[far,3.052]],tile)
    for(const x of [far,rear-.034]){
      const hi=x===far?end:open
      b.sweep(porcelain(b),start,hi,[[x,0],[x,3.077]],tile,1.8288)
      b.sweep('cement',start,hi,[[x+.019,0],[x+.019,.153]],0x807869)
    }
    posters(b,far,1,[-76.517])
    for(const d of [start,end]){
      b.ribbon(porcelain(b),tile,1,(t,v)=>[b.coord(d,far+t*(rear-far),v*3.077),t*1.706,v*1.682])
      b.box('base',d,(far+rear)/2,2.43,rear-far,.456,.032,0x7e442d)
      b.box('base',d,(far+rear)/2,2.43,rear-far,.306,.052,0xefa733)
    }
    for(const d of [open,end])windsorPier(b,d,rear-.184,0,3.052)
    // Folds back against the side walls while this exit is open.
    fence(b,end-2.947,end-.078,rear,-1)
    for(let i=0;i<2;i++){
      const u=rear-.395-i*.059
      fence(b,open+.049,open+1.056,u,-1)
    }
    strip(b,open+.587,end-.053,-8.384,2.866)
    b.box('column',-77.678,rear,2.547,.137,.437,3.847,0x252825)
    b.face(wayfinding(b,southExit),-77.678,rear+.079,2.547,3.814,.413,HALF)
  })
  // The closed platform control at the other end lost half of its
  // footprint to equipment rooms. Only its gated recess remains.
  const hi=102.234
  run(state,b,lower,()=>{
    const lat=-rear,lo=93.09,u=10.812
    b.sweep('cement',lo,hi,[[lat,0],[u,0]],0x81847e,1.829)
    b.sweep('cement',lo,hi,[[u,3.114],[lat,3.114]],tile)
    wall(b,lo,hi,u,-1)
    wall(b,lo,97.713,lat,-1)
    door(b,95.485,lat,-1)
    for(const d of [lo,97.713,hi])b.box('base',d,9.034,1.562,3.589,3.129,.113,tile)
    fence(b,97.713,hi,lat,1)
    strip(b,97.963,hi-.287,9.848,2.862,true)
  })
  run(state,b,crossAxis(lower,hi),()=>{
    wall(b,7.252,10.812,0,1)
  })
}

function reeve(state:Layout,b:Batch,axis:Axis){
  const end=204.281,mid=1.024,w=1.521,left=mid-w,right=mid+w
  run(state,b,axis,()=>{
    b.sweep(ceramic(b,'granite'),z,end,[[left,0],[right,0]],0xa99985,1.829)
    b.sweep('base',z,end,[[right,roof],[left,roof]],tile)
    wall(b,z,end,left,1)
    wall(b,z,end,right,-1)
    for(let d=z+1.422;d<end;d+=pitch){
      b.box('base',d,mid,roof-.124,w*2,.247,.332,0xdfdccc)
      b.box('steel',d,mid,roof-.291,2.536,.091,.231,0x4e4e48)
      for(const k of [-1,1])b.box('lamp',d+k*.057,mid,roof-.346,2.498,.026,.081,0xfffdf2)
    }
    for(const d of [z+.006,161.776,end-.723])
      blade(b,d,mid,roof-.202,2.424,wayfinding(b,'Exit Reeve Pl'),wayfinding(b,'Trains','FG'))
    for(const k of [-1,1])b.box('base',end,mid+k*1.286,roof/2,.488,roof,.089,tile)
    streetFlight(b,end,mid,1)
  })
}

function north(state:Layout,b:Batch,axis:Axis){
  shell(state,b,axis,a,z,l,r,{north:[-.497,2.545]})
  state.rooms.push(box(axis,a+.13,gate-.931,l+.143,r-.143))
  run(state,b,axis,()=>{
    wall(b,a,z,l,1,[[114.61,116.888]])
    wall(b,a,z,r,-1,[[92.923,95.201]])
    lights(b,a,z,[-4.381,-2.068,2.539,4.381])
    for(let i=8;i<=26;i++){
      const v=i*pitch
      if(v>84&&v<94||v>112)continue
      for(const x of [-2.721,2.721]){
        windsorPier(b,v,x,0,roof)
        state.blocks.push(box(axis,v-.313,v+.313,x-.313,x+.313))
      }
    }
    for(const d of [37.693,91.473,99.7,110.471])door(b,d,l,1)
    for(const d of [38.309,101.364,115.535])door(b,d,r,-1)
    for(const k of [-1,1])posters(b,k*r,-k,[56.706,65.122,85.169,105.847])
    for(const d of [37.025,56.511,81.647,86.105]){
      const front=wayfinding(b,exit),back=wayfinding(b,'Trains','FG')
      blade(b,d,0,roof-.146,3.616,front,back)
    }
    for(const d of [95.884,112.911])
      blade(b,d,.632,roof-.146,2.985,wayfinding(b,'Exit Reeve Pl'),wayfinding(b,'Trains','FG'))
  })
  run(state,b,crossAxis(axis,gate),()=>{
    fence(b,l,-5.694,0,-1)
    booth({...state.main.ctx[0],b},-4.692,0,1,0,'Station Agent')
    const start=-3.69,end=start+3*.897+.284
    turnstiles(b,start+.142,0,-1,3)
    fence(b,end,end+1.28,0,-1,true)
    autoGate(b,end+1.923,0,-1)
    fence(b,end+2.566,r,0,-1)
    helpPoint(b,2.413,.279,0,-1)
    for(const x of [-3.881,-4.881])ticketMachine(b,l+.385,x,-1)
  })
  spur(state,b,axis,115.749,l,-1,8.831,'Greenwood Av & Prospect Av')
  spur(state,b,axis,94.062,r,1,4.946,'Greenwood Av & Prospect Av')
  reeve(state,b,axis)
}

function make(state:Layout,b:Batch){
  const axis=windsorAxis(state.main)
  north(state,b,axis)
  greenwood(state,b,axis)
  pocket(state,b,axis)
  return [{axis,a:a+1.528,z:gate-1.82,lanes:[-1.376,1.376],spacing:15.712},
    {axis,a:-95.651,z:-77.517,lanes:[-.748],spacing:15.247}]
}

export const fortHamilton:Crossing={
  tracks:{F26:{service:'F',grid:avenue(0),curved:true}},
  access,parts:[{name:'Greenwood Playground and Reeve Place',make}]
}
