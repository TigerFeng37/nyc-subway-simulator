// Local north follows the Manhattan-bound Clark Street track. The
// 1908 Eastern Parkway station and the BMT each have their own bearing.
import {levelRise} from '../nyc-grades.ts'
import {avenue,roomFrame} from './hub-plan.ts'

export const lower=levelRise('232','lower')
// ES303's published 29 ft is rounded. Leave a 12 cm slab above the
// simulator's 3.61 m Clark Street soffit. The resulting rise is 29.43 ft.
export const plaza=3.73
export const intermediate=plaza-22*.3048
export const bmt=intermediate-4.02
export const bridges=4.018
export const top=3.126
export const green=0x365c51
export const upper=avenue(0),court=avenue(plaza)
export const montague=(h:number)=>roomFrame(-123,127,h,-48.995*Math.PI/180)

// Fit the east-end side opening on the uptown 4/5 to the paired 2/3
// stairs. The 110 ft mural run is along the centre of a splayed passage.
export const passage={x:-10.277,d:-77.292,width:4.05}
export const connection=-56.523,expressWall=9.059
const angle=-56.473*Math.PI/180
const reach=110*.3048+expressWall
export const joralemon=(h:number)=>roomFrame(
  passage.x-reach*Math.cos(angle)-connection*Math.sin(angle),
  passage.d+reach*Math.sin(angle)-connection*Math.cos(angle),h,angle)
