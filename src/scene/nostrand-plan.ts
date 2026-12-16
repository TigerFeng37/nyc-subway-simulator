import {avenue,roomFrame,type Axis} from './hub-plan.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import type {Stair} from './eastern-plan.ts'

export const floor=avenue(0),flatbush=avenue(7.105075),nostrand=avenue(9.4375)
export const hall=avenue(23*.3048),ceiling=2.294
export const green=0x275845
export const gateAt=(east:boolean)=>east?-19.25:2.625
export const boothWidth=12.496

function street(axis:Axis,street:Axis,head:number,x:number,k:number,title:string,w=2.032){
  return {axis,street,stair:{head,x,k,w,title,foot:head-k*stairRun(street.h-axis.h),silver:false} satisfies Stair}
}

// The fifth Bergen entrance leaves the unpaid lobby obliquely along
// Bergen St. Neither control connects with the F/G on Smith Street.
export const corner=roomFrame(-23.696,1.618,0,-.682)
export const bergenDoors=[
  street(floor,flatbush,-33.7,19.312,-1,'Bergen St SE'),
  street(floor,flatbush,-4.8,19.312,1,'Bergen St NE'),
  street(floor,flatbush,-12.84,-19.312,-1,'Bergen St SW'),
  street(floor,flatbush,18.09,-19.312,1,'Bergen St NW'),
  street(corner,flatbush,stairRun(flatbush.h),0,1,'Bergen St SW',1.9812)
]
export const presidentDoors=[
  street(hall,nostrand,31.7,-16.09,-1,'President St NW',2.4384),
  street(hall,nostrand,31.2,16.98,-1,'President St NE',2.4384)
]
export const shaftWidth=2.1336
export const topStair=16.641,topBelt=21.434,beltLength=14.242
