// Geographic frame: +v follows the Flushing-bound local, +u looks across
// Roosevelt Avenue toward the Passerelle. Heights relative to platform top.
import {avenue,street} from './hub-plan.ts'

export const track=avenue(0),bridge=street(0)
export const mezz=avenue(-4.944),hall=street(mezz.h)
export const pavement=avenue(-9.597),plaza=street(pavement.h)
export const lowerWalk=street(-2.467)
export const outer=15.108,island=1.93,event=11.858,edge=99.55
export const bay=4.572,entry=1.287,streetStair=17.373
export const porch=22.5,flank=10.008,landing=34.29
export const stairRun=2*Math.round(-mezz.h/.33)*.284+1.16
export const rampFoot=14.112,rampHead=47.53,rampEnd=53.891
export const rampWidth=(k:number)=>(k<0?17.5:19.5)*.3048
export const rampX=(k:number)=>-outer-rampWidth(k)/2
export const walkCenter=3.336,slotWidth=7.62,face=15.108
export const walkStart=30,walkEnd=58
export const walkL=-8.4,walkR=15.072
export const paint=0x215451,green=0x183e40,trim=0x30706b,worn=0x497a76
export const steel=0xa5a8a6,bright=0xd1d5d2,black=0x20272a,wood=0x9c8c73
export const concrete=0x948c7d
export const west='34 St–Hudson Yards',east='Flushing–Main St'
export const citi='Citi Field & Roosevelt Av',park='Flushing Meadows • US Open'
