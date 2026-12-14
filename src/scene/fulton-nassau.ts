// On the street side of the Broad St train, the tiled walk continues
// south of the usable edge. The exit turns east under Nassau St.
import type {Batch} from './geometry.ts'
import {HALF} from './geometry.ts'
import {at,blade,box,corners,line,room,run,side,skin,strip} from './hub-room.ts'
import {broad,hallHeight,nassau,type Plan} from './fulton-plan.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {fareControl} from './fare-control.ts'
import {gateArrow} from './union-signs.ts'

export function nassauSouth(state:Plan,b:Batch){
  const high=[...state.lines.values()].find(q=>q.id.startsWith('M22')&&q.axis.h>0)!
  const ctx=high.ctx[0],{deck}=ctx
  const axis=nassau(true)
  const end=(deck.a-deck.z)*.5,outer=-128.866,turn=-121.349
  const left=-deck.right+1.558,right=-deck.left
  const q=box(axis,outer,end,left,right)
  room(state,b,q,hallHeight)
  run(state,b,axis,()=>b.box('column',end,-deck.right+.776,hallHeight/2,1.556,hallHeight,.187,0x403e39))
  state.rooms.push(box(axis,end-.616,end+2.113,left,right))
  side(state,b,q,-2,hallHeight,[],0xa97b3d)
  side(state,b,q,-1,hallHeight,[],0xa97b3d)
  side(state,b,q,1,hallHeight,[[outer,turn]],0xa97b3d)
  run(state,b,axis,()=>{
    const key=wayfinding(b,'Broad St','JZ')
    const exit=gateArrow(b,'Nassau St & John St',0,false)
    const x=(left+right)/2
    strip(b,outer,end,x-.986,hallHeight)
    strip(b,outer,end,x+.986,hallHeight)
    for(const d of [-89.254,-107.534,-120.913])blade(b,d,x,hallHeight,2.881,key,exit)
    for(let d=turn+1.905;d<end;d+=4.572){
      b.box('base',d,left+.084,hallHeight/2,.146,hallHeight,.322,0xeae6d9)
      b.box('steel',d,left+.192,1.724,.062,.466,1.781,0x38342f)
      b.face(ctx.deck.panels.name,d,left+.225,1.724,1.751,.433,HALF)
    }
    fareControl({...ctx,b,f:0,y:hallHeight},{a:outer,z:turn,x:right,s:-1,
      upper:true,openRear:true,lanes:4,street:'Nassau St between John St & Maiden Lane'})
  })
  // A short unpaid landing beyond the turnstiles, before the pair of
  // street escalators. Render them from the gate without crossing it.
  const edge=right+6.12
  const p=box(axis,outer,turn,edge,edge+9.577)
  skin(state,b,corners(p),broad)
  for(const k of [-2,2,1])side(state,b,p,k,hallHeight+3.715,[],0x8e846b)
  skin(state,b,corners(p),broad+hallHeight+3.715,[],true)
  line(state,b,at(axis,turn,edge),at(axis,turn,edge+9.577),broad,()=>{
    const bank=accessBay(b,0,0,0,hallHeight,1,ctx.labels,0x666568,false,false,false,true)
    for(const k of [-1,1])bank.escalator(4.785,1,k<0?'ES376X':'ES377X',3.094,3.76+k*.871,1.671,
      undefined,k<0,'Nassau St',8.112)
  })
}
