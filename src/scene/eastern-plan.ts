import {avenue} from './hub-plan.ts'
import {stairRun} from './atlas-stack-stairs.ts'

export const floor=avenue(0),hall=avenue(3.9624),pavement=avenue(7.303)
export const ceiling=3.016
export const bronze=0x594531,green=0x275944,ochre=0xc49230,steel=0xb3b5b3
export const liftX=-9.27,liftFront=-32.986,liftDepth=2.632,liftWidth=2.598
export const outerFlight=stairRun(pavement.h-hall.h)

// Street elevations are level in each short walking rectangle. The
// platform chainage is relative to the centre of the upper local stop.
function stair(head:number,x:number,k:number,w:number,title:string,silver=false){
  return {head,foot:head-k*outerFlight,x,k,w,title,silver}
}
export const plazaDoors=[
  stair(-69.3,-11.83,-1,2.286,'Plaza St West'),
  stair(-41,-17.45,1,2.4384,'Flatbush Av'),
  stair(-60.24,9.21,-1,2.286,'Plaza St East'),
  stair(-43.95,18.6,1,2.4384,'Flatbush Av')
]
export const museumDoors=[
  stair(-42.88,-15.59,-1,2.7432,'Brooklyn Museum',true),
  stair(-48.72,23.6,-1,3.048,'Eastern Pkwy')
]
export type Stair=(typeof plazaDoors)[number]
