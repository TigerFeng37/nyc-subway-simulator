import type {BayContext} from './nyc-bay.ts'
import {concourse} from './outdoor-concourse.ts'
import {light} from './wpr-windows.ts'
import {spruce} from './wpr-plan.ts'

export const islands:Record<string,number[]>={
  '208':[-11.5,-5.5,6.5,10.5],
  '201':[-11.5,-5.5,2.5,9.5,14.5]
}

// Keep both platform edges free. The stained glass bridges the posts of
// a freestanding windscreen, with a station name above on each face.
export function islandScreens(ctx:BayContext){
  const {id,deck,north}=ctx,{mid,out,rect}=concourse(ctx,0)
  const x=north*((deck.left+deck.right)/2-mid),w=3.431
  for(const [j,u] of islands[id].entries()){
    const d=u*4.572
    const a=out(d,x)
    ctx.blocks.push(rect(d-w*.5,d+w*.5,x-.088,x+.088))
    for(const k of [-1,1]){
      a.box('column',0,k*w/2,1.299,.134,2.607,.16,spruce)
      a.box('steel',0,k*w/2,.072,.229,.147,.277,0x7d807e)
      a.sign(deck.panels.name,k*.103,0,2.295,3.079,.493,k)
    }
    a.box('rubber',0,0,2.289,w,.61,.171,0x16191b)
    light(a,id,j+(deck.uptown?0:1),3,w,.592,1.938)
  }
}
export function islandReserve(id:string,d:number){
  return islands[id]?.some(x=>Math.abs(d-x*4.572)<3.917)
}
