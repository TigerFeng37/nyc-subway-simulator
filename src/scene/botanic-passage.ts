import type {Batch} from './geometry.ts'
import {type Axis,type Layout,position,roomFrame} from './hub-plan.ts'
import {at,blade,box,run,skin,strip,wall} from './hub-room.ts'
import {linkHall} from './hub-paid.ts'
import {convex} from './hub-corridor.ts'
import {perimeter} from './paid-boundary.ts'
import {lobby} from './paid-halls.ts'
import {cuts} from './paid-wells.ts'
import {concoursePair,connector} from './union-gallery-signs.ts'
import {passageLeft,passageRight} from './botanic-platform.ts'

const height=2.72,drop=.68,runLength=1.16
const left=77,right=80.25,bottom=2.866,top=bottom+runLength
export const westRoof=height+drop
export const westLevel=(shuttle:Axis)=>shuttle.h-drop

// One short, divided set of four steps, with one continuous soffit over
// both landings. The flight is perpendicular to the Eastern Parkway line.
function fourSteps(state:Layout,b:Batch,q:Axis){
  const irt=state.lines.get('239')!
  const {u,v}=position(q,(left+right)/2,top)
  const axis=roomFrame(u,v,q.h,Math.atan2(-q.c,q.s))
  const w=right-left
  irt.flights.push({ctx:irt.ctx[0],axis,from:q.h,to:q.h-drop,divided:true,
    o:{a:0,z:runLength,l:-w/2,r:w/2,rise:drop,opening:'down',ascent:-1},profile:t=>t})
  for(const x of [-w/2,w/2])
    wall(state,b,at(axis,0,x),at(axis,runLength,x),q.h-drop,westRoof,0)
  run(state,b,axis,()=>{
    b.box('cement',runLength/2,0,height+.057,w,.114,runLength,0xc5bfb3)
    for(let i=0;i<4;i++){
      const d=runLength*i/4,y=-drop*(i+1)/4
      b.box('granite',d+runLength/8,0,y-.102,w,.204,runLength/4,0xa8a596)
      b.box('steel',d+runLength/4-.025,0,y,w,.019,.05,0x5d5b52)
      if(!i)b.box('paint',-.031,0,.007,w,.011,.062,0xe9bb53)
    }
    for(const x of [-w/2+.112,0,w/2-.112]){
      const metal=0xbdbeb6
      for(const h of [.551,.919]){
        b.rod('chrome',b.coord(0,x,h),b.coord(runLength,x,h-drop),.028,metal)
        b.pipe('chrome',-.267,0,x,h,.028,metal)
        b.pipe('chrome',runLength,runLength+.267,x,h-drop,.028,metal)
      }
      for(const [d,y] of [[-.263,0],[runLength+.263,-drop]]){
        b.pole('chrome',d,x,y+.458,.025,.928,metal)
        b.pole('steel',d,x,y+.038,.059,.075,metal)
      }
    }
    const pair=concoursePair(b,'to-239','to-S04')
    blade(b,-.321,0,height,pair.width,pair.front,pair.back!)
  })
  state.blocks.push(box(axis,-.264,.012,-.026,.026),box({...axis,h:q.h-drop},runLength-.012,runLength+.264,-.026,.026))
}

// The IRT landing fans out on both sides. Subdivide only the walking
// polygon along the re-entrant corner. The slab stays continuous around
// the two actual stair wells and there is no gate bank on this level.
function westHall(state:Layout,b:Batch,q:Axis){
  const shape=[[58,-8.75],[73,-8.75],[right,-1],[right,bottom],[left,bottom],[72,8.75],[58,8.75]]
    .map(([d,x])=>at(q,d,x))
  const h=q.h,joint=at(q,58,bottom)
  const {holes}=cuts(state,h,(line,f)=>line.id==='239'&&!!f.link)
  skin(state,b,shape,h,holes)
  skin(state,b,shape,h+westRoof,[],true)
  convex(state,[...shape.slice(0,4),joint],h,[3])
  convex(state,[joint,...shape.slice(4)],h,[0])
  perimeter(state,b,shape,h,westRoof,0,[],[3])
  run(state,b,q,()=>{
    for(const [x,z] of [[-5.94,75.51],[0,79.993],[5.94,74.002]]){
      strip(b,58.11,z,x,westRoof-.038)
      for(let i=0;i<3;i++)b.pipe('steel',58.11,z,x+.283+i*.092,westRoof-.083,.033,0x676660)
    }
    blade(b,74.309,0,westRoof,2.34,connector(b,'to-S04'),connector(b,'to-239'))
  })
}

export function passage(state:Layout,b:Batch,shuttle:Axis,irt:Axis){
  const line=state.lines.get('S04')!,h=shuttle.h,upper={...irt,h}
  // Continue the platform through the usual 1.8 m walking setback at
  // this mouth alone. No floor overlap at the two changes of direction.
  state.rooms.push(box(shuttle,30.138,33.192,passageLeft,passageRight))
  lobby(state,b,line,box(shuttle,32.5,35.75,passageLeft,passageRight),height,{
    band:0,lights:[6.532],open:[{k:-2,d:6.52,w:passageRight-passageLeft},{k:1,d:34.125,w:3.25}]
  })
  const span=linkHall(state,b,[
    at(shuttle,32.5,passageRight),at(shuttle,35.75,passageRight),
    at(upper,right,8.8),at(upper,right,5.55)
  ],h,height,connector(b,'to-239',1),connector(b,'to-S04',-1),0,true)
  run(state,b,span.axis,()=>{
    for(let i=0;i<5;i++)b.pipe('steel',.15,span.z-.121,1.016+i*.081,height-.102,.032,0x72746c)
  })
  lobby(state,b,line,box(upper,left,right,top,8.8),height,{
    band:0,open:[{k:2,d:7.175,w:3.25},{k:-1,d:(left+right)/2,w:right-left}]
  })
  run(state,b,upper,()=>{
    strip(b,left+.08,right-.08,7.062,height-.037)
  })
  fourSteps(state,b,upper)
  westHall(state,b,{...irt,h:westLevel(shuttle)})
}
