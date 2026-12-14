// Grid north follows the Eastern Parkway tracks under Flatbush Avenue.
// Coordinates in metres are fitted to the three surveyed platform sets,
// the 2006 FEIS Fig. 13-2 and the 2014 FSEIS Fig. 4D-6 circulation plan.
import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import type {Batch} from './geometry.ts'
import {avenue,roomFrame,type Layout,type Line} from './hub-plan.ts'

export const services={'235':'2',R31:'R',D24:'Q'} as const
export type Stop=keyof typeof services
export type ALine=Line<Stop>
export type Plan=Layout<Stop>
export const isAtlantic=(id:string):id is Stop=>Object.hasOwn(services,id)
export const atlanticLines=new WeakMap<Batch,ALine>()

// IRT is the upper datum. The arena entrances split halfway down to
// the subpassage. Keep the 4th Avenue mezzanine close to the IRT for
// its short ramp. The Brighton platform is below the LIRR passage.
export const pacific=-.652,lower=-4.91,arena=lower/2
export const fourth=-5.876,brighton=-9.782
export const overhead=(h:number)=>h===lower?2.916:h===pacific?3.88:h===arena?4.15:3.61
export const fourthAxis=(h=fourth)=>roomFrame(-122.81,-34.33,h,54.74*Math.PI/180)
export const brightonAxis=(h=brighton)=>roomFrame(59.29,-36.23,h,20.95*Math.PI/180)
export const westWall=-13.873,eastWall=15.033
export const westOpening:[number,number]=[4.425,15.905]
export const eastOpening:[number,number]=[-74.43,-64.53]
export const stairHead=-69.422
export const slopeStart=-79.4,slopeEnd=-110.266
export const lowerRamp=16.624,upperRamp=20.506
export const r1=10*.3048,r2=14*.3048,r3=13*.3048,ml=13.833*.3048
export const controlStair=-29.48

export function atlanticAxis(st:Platform,c:Course,id:Stop){
  const {rails,a,z}=section(st)
  const axis=id==='R31'?fourthAxis():id==='D24'?brightonAxis():avenue(0)
  const j=rails.length/2
  axis.d=(a+z)/2
  axis.x=(rails[j-1]+rails[j])/2
  axis.s*= -c.dir
  axis.c*= -c.dir
  return axis
}
