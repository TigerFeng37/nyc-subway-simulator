// Avenue J. South of the street, passengers can change direction. The
// north side has two independent entrances, each serving one platform.
import type {Batch} from './geometry.ts'
import {avenue,street,type Layout} from './hub-plan.ts'
import {box,run,room,side} from './hub-room.ts'
import type {Crossing} from './paid-station.ts'
import {cuts,wells} from './paid-wells.ts'
import {entryBoard} from './outdoor-vestibule.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {directions} from './outdoor-members.ts'
import {wayfinding} from './union-stairs.ts'
import {helpPoint} from './nyc-furniture.ts'
import {abutment,crossing,railbed,bank,planting,fullAbutment} from './sheepshead-embankment.ts'
import {leaves} from './sheepshead-facade.ts'
import {machine,column} from './sheepshead-finish.ts'
import {centerRails} from './sheepshead-neck.ts'
import {facing,ground,green,navy,silver,ceiling} from './sheepshead-plan.ts'
import {road} from './sheepshead-street.ts'
import {stairArt} from './brighton-kings-art.ts'
import {turnstiles,conventional} from './brighton-kings-gates.ts'
import {publicWalk} from './brighton-kings-ground.ts'
import {frontage} from './brighton-kings-front.ts'
import {avenueJhouse as main,westExit,kingsHall,heights} from './brighton-kings-plan.ts'

const west=35.017,east=31.136,pass=-7.776,corner=21.487
const width=1.889,half=12.187,end=38.427
const westPaid=4.192
const dark=0x534842,cream=0xc9b994

function separateControls(state:Layout,b:Batch){
  const {above}=cuts(state,0)
  const stairs=above.map(q=>{
    const {d,x,c}=q.axis
    return box(ground,(q.a-d)*c,(q.z-d)*c,(q.l-x)*c,(q.r-x)*c)
  })
  for(const k of directions){
    const q=box(ground,west,56.334,k*westPaid,k*half)
    const holes=stairs.filter(t=>t.a>west&&t.z<q.z&&t.l>q.l&&t.r<q.r)
    room(state,b,q,2.864,[],holes,1.081)
    for(const s of [-1,1,-2,2]){
      const gaps:[number,number][]=k<0&&s===-2?[[pass-width,pass+width]]:
        k>0&&s===1?[[west,end]]:[]
      side(state,b,q,s,2.864,gaps,0x2d5147)
    }
    run(state,b,ground,()=>{
      ceiling(b,q,2.864,holes,[5.334*k,8.019*k,10.756*k])
      conventional(state,b,ground,39.415,-1,-pass*k,q.l,q.r,'Q','Avenue J',3)
      const x=k*4.42
      helpPoint(b,47.722,x,0,k)
      state.blocks.push(box(ground,47.572,47.872,x-.151,x+.151))
    })
  }
  const wing=box(ground,east,end,half,24.091)
  room(state,b,wing,2.864,[],[],1.118)
  for(const s of [-1,1,-2,2]){
    const gaps:[number,number][]=s===-1?[[west,end]]:s===-2?[[corner-width,corner+width]]:[]
    side(state,b,wing,s,2.864,gaps,0x2d5147)
  }
  state.rooms.push(box(ground,west,end,11.79,12.67))
  run(state,b,ground,()=>{
    ceiling(b,wing,2.864,[],[13.936,16.712,19.412,22.148])
    const brick=exteriorSkin(b,'brick')
    b.sweep(brick,east,end,[[24.204,-.171],[24.204,3.428]],0x946452,1.338)
    b.sweep(brick,east,west,[[half-.066,-.175],[half-.066,3.428]],0x946452,1.338)
    b.box('cement',(east+end)/2,(half+24.127)/2,3.195,24.127-half,.591,end-east,0xa47d60)
    b.box('column',(east+end)/2,(half+24.127)/2,3.564,24.721-half,.179,end-east+.323,green)
    b.box('column',end+.119,18.214,1.754,12.168,3.639,.197,0x734c37)
  })
  return directions.map(k=>({axis:ground,a:41.316,z:54.677,lanes:[k*5.678],spacing:4.521}))
}

function northEntry(state:Layout,b:Batch){
  for(const k of directions){
    const x=k>0?corner:pass,d=k>0?east:west
    const h={...main,front:d,out:-1}
    const a=facing(b,d,x,-1)
    leaves(b,h,x,width)
    state.rooms.push(box(ground,d-.576,d+.446,x-width,x+width))
    for(const side of directions){
      const v=x+side*(width-.249)
      state.blocks.push(box(ground,d-.957,d,v-.167,v+.167))
    }
    a.box('rubber',.176,0,2.737,3.764,.564,.247,navy)
    a.sign(entryBoard(b,'Avenue J','Q'),.306,0,2.738,3.735,.541,1)
    const text=wayfinding(b,k>0?'Manhattan':'Coney Island','Q')
    a.box('rubber',-.639,0,2.344,2.12,.321,.142,navy)
    a.sign(text,-.564,0,2.344,2.091,.31,1)
    const spans=k<0?[[-half,x-width],[x+width,half]]:[[half,x-width],[x+width,24.123]]
    for(const [l,r] of spans){
      const v=(l+r)/2,w=r-l
      const face=facing(b,d,v,-1)
      face.box('cement',.087,0,1.626,w,3.326,.137,cream)
      run(state,b,street(0),()=>b.sweep(exteriorSkin(b,'brick'),l,r,
        [[-d+.172,.389],[-d+.172,3.357]],0x925f47,1.279))
      face.box('cement',.186,0,.163,w,.434,.311,dark)
      for(const y of [.409,2.645,3.265])face.box('cement',.157,0,y,w,.099,.265,cream)
      for(let j=l+.127;j<r;j+=3.124){
        face.box('column',.218,j-v,1.672,.217,3.433,.266,green)
        face.box('steel',.242,j-v,3.116,.312,.197,.344,silver)
      }
    }
  }
}

function approaches(state:Layout,b:Batch){
  railbed(state,b,s=>{
    for(const k of directions){
      for(const [a,z] of [[s.lo,-255.539],[-234.461,main.front],[k>0?end:west,s.hi]]){
        bank(b,s,a,z,k)
        planting(b,s,a,z,k)
      }
    }
    crossing(b,s,main.front,west,true)
    abutment(b,s,main.front,-1,main.half)
    abutment(b,s,west,1,half)
    crossing(b,s,-255.539,-234.461,false,.211)
    fullAbutment(b,s,-255.539,-1)
    fullAbutment(b,s,-234.461,1)
  })
  road(state,b,main.front,west,18.261,29.118,'Avenue J',true)
  road(state,b,-255.539,-234.461,-249.32,-240.498,'Avenue K')
  publicWalk(state,main,18.261)
  state.rooms.push(box(ground,29.118,west-.016,-17.524,half))
  state.rooms.push(box(ground,29.118,east-.016,half-.799,24.696))
  run(state,b,ground,()=>{
    frontage(state,b,main)
    northEntry(state,b)
    centerRails(state,b)
    stairArt(state,b)
    machine(state,b,8.356,-6.772)
    for(const k of directions){
      column(state,b,-3.468,k*4.486)
      helpPoint(b,3.786,k*12,0,-k)
      state.blocks.push(box(ground,3.608,3.967,k*11.864,k*12.147))
    }
  })
}

export const avenueJ:Crossing={
  tracks:{D33:{service:'Q',grid:avenue(heights.D33)}},
  access(ctx,line){
    const man=ctx.deck.uptown
    const q=wells(ctx,line,0,2.864,man?'Manhattan':'Coney Island','Q',undefined,'Exit Avenue J')
    const stair=(d:number,k:number)=>{
      q.stairs(d,k,man?1.973:2.606,man?.283:-.344)
      if(!man)line.flights.at(-1)!.divided=true
    }
    stair(man?-.682:-3.055,man?1:-1)
    stair(48.226,1)
  },
  parts:[
    {name:'Avenue J south hall',make:kingsHall},
    {name:'Avenue J north entrances',make:separateControls},
    {name:'Fare control',make:turnstiles},
    {name:'Avenue J streets and stair mosaic',make:approaches}
  ],
  walking:{step:westExit}
}
