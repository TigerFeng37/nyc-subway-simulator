import {avenue,roomFrame} from './hub-plan.ts'
import {box} from './hub-room.ts'

// In the Broadway survey frame, the centres of the 1904 and 2002
// buildings lie 55.5 m apart. Keep the end doors aligned across W 72 St.
export const rise=14.25*.3048
export const plaza=avenue(rise)
export const kiosk=box(plaza,-19.03,-.23,-7.02,7.02)
export const north=box(plaza,31.96,59.69,-7.49,7.49)
export const patina=0x304c46,bronze=0x485752,cream=0xeeeadb
export const island=5.944

export const lifts=[
  {code:'EL239',up:true,width:2.164,depth:2.332,axis:roomFrame(island,50.801,0)},
  {code:'EL240',up:false,width:2.338,depth:2.581,axis:roomFrame(-island,50.496,0)}
]
export type Shaft=typeof lifts[number]
export const direction=(up:boolean)=>up?'Uptown & The Bronx':'Downtown & Brooklyn'
