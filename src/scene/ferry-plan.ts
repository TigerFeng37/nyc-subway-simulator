// The shared paid hall is the height datum. Street coordinates here
// follow Whitehall Street, with the West Side Line on its own grid.
import {roomFrame} from './hub-plan.ts'

export const services={'142':'1',R27:'R'} as const
export const bmt=-12.482,landingH=-7.337,irt=-8.246
export const whiteV=36.615
export const south=(h=irt)=>roomFrame(-83.144,-89.617,h,-.65)
export const transit=(id:string)=>id==='142'?south():roomFrame(0,whiteV,bmt)
export const liftOffset=-42.086
export const seam:[number,number]=[-79.135,-66.884]
export const returnOpening:[number,number]=[-147.329,-134.849]
export const leftHall=-7.968
