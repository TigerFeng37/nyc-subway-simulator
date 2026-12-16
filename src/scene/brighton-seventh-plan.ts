// Distances are from the BMT track midpoint, increasing toward Atlantic Av.
// The eastern stair turns along Park Place where it meets Carlton Avenue.
import {avenue,roomFrame} from './hub-plan.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import type {Stair} from './eastern-plan.ts'

export const floor=avenue(0),hall=avenue(4.342),street=avenue(8.4)
export const clear=2.887,blue=0x31465f,gold=0xc38f29
export const width=1.924,gap=2.185,flight=stairRun(hall.h)
export const open=19.774,shut=-55.414,gate=32.792
export const stairs=(x:number)=>x*(x>0?7.252-width/2-.091:7.552-width/2-.091)
const depth=stairRun(street.h-hall.h)
export const west:Stair={head:47.232,foot:47.232-depth,x:-14.166,k:1,w:2.263,title:'Flatbush Av',silver:false}
export const east:Stair={head:0,foot:-depth,x:0,k:1,w:2.143,title:'Park Pl & Carlton Av',silver:false}
export const turn=roomFrame(27.009,21.148,hall.h,Math.PI*.7472)
export const curb={...turn,h:street.h}
