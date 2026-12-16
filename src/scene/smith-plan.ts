// Shared coordinates for the visible viaduct, the playable stairs and
// the Ninth Street house. V is railroad north and U is toward Manhattan.
import {atlasGround} from '../nyc-atlas.ts'
import type {BayContext} from './nyc-bay.ts'
import {position,roomFrame,type Line} from './hub-plan.ts'

export const hood=3.76,upper=-5.46,middle=-16.82
export const landing=111.38,offset=7.136,entry=106.294
export const approach=154.32,lobby=8.418,threshold=160.51,door=7.01
export const startAngle=-40*Math.PI/180
export const upperRun=21.751,lowerRun=20.213
export const stepsAboveStreet=.686
export const upperMachines=[349,-315,316],lowerMachines=[348,-313,314]
export function smithPlan(line:Line){
  const ctx:BayContext=line.ctx[0],{plan,f}=ctx
  const base=atlasGround('F22')+stepsAboveStreet-f
  const u=position(line.axis,line.axis.d,(plan.left+plan.right)/2).u
  const top=roomFrame(u+offset,landing,middle,startAngle)
  const start=position(top,upperRun+hood,hood)
  const low=roomFrame(start.u,start.v,base,startAngle+Math.PI/2)
  const house=roomFrame(u+lobby,approach,base,Math.atan2(door-lobby,threshold-approach))
  return {ctx,top,low,house,u,base}
}
