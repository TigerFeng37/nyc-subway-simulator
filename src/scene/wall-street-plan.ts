import {avenue} from './hub-plan.ts'
import type {Guide} from './nyc-sign-exits.ts'

export const height=3.973,roof=2.598,axis=avenue(height)
export const cedar=56.734,pine=-1.207
export const west=-1.343,east=1.987
export const cedarWidth=5.561,pineWidth=7.128
export const first=-49.149,last=68.897
export const wall='Wall St & William St',liberty='Cedar St & William St'
export const side='Pine St, William St & Pearl St'
export const stairX=-.434,stairWidth=1.544
export const south=-68.015
// The wide south stair has a separate control. Farther north the runs
// alternate with clear aisle space and the entrances to the two buildings.
const single=(v:number,k:number,sign:string,detail?:Guide)=>({v,k,sign,detail,x:stairX,w:stairWidth})
export const stairs=[
  {v:south,k:-1,sign:wall,detail:['For 24 hour booth use other stairs'] as Guide,x:0,w:2.413},
  single(-42.194,-1,wall,['9/11 Memorial']),
  single(-32.659,1,'Cedar St, Pine St & William St'),
  single(-13.715,1,'Pine St, Cedar St & William St'),
  single(14.832,-1,'Pine St, William St & Wall St'),
  single(24.323,1,liberty),
  single(44.064,1,liberty),
  single(64.572,-1,liberty)
]
