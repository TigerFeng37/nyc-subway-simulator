// Essex Street runs almost at right angles to the Williamsburg Bridge
// approach. The M travels the opposite timetable direction from the J/Z.
import {HALF} from './geometry.ts'
import {roomFrame} from './hub-plan.ts'
import type {Course} from '../course.ts'

export const services={F15:'F',M18:'J'} as const
export const fU=-63.334,fV=7.681,ind=-5.327
export const jU=-3.522,jV=4.011,bmt=5.166,landingH=8.724
export const transit=(id:string,c:Course)=>id==='F15'?roomFrame(fU,fV,ind):
  roomFrame(jU,jV,bmt,c.line.code==='NYCM'?-HALF:HALF)

export const es328=-41.72
export const fStairs:[number,number][]=[[37.183,1],[13.587,-1],[-15.177,-1]]
export const jIsland=-34.147,jSide=-38.454
