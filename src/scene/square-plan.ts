// The 602 survey uses grid north along Fourth Avenue and u along 14 St.
// Angles are fitted to the platform centre lines, not the street names.
// The IRT is anchored between the two crossings, away from either end
// of the stagger. Its existing route curve stays intact on every line.
import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import type {Batch} from './geometry.ts'
import {roomFrame,type Layout,type Line} from './hub-plan.ts'

export const services={'635':'6',R20:'R',L03:'L'} as const
export type Stop=keyof typeof services
export type SquareLine=Line<Stop>
export type Plan=Layout<Stop>
export const squareLines=new WeakMap<Batch,SquareLine>()
export const squareStop=(id:string):id is Stop=>Object.hasOwn(services,id)

export const high=3.98,northHall=4.627,landing=-4.367,lower=-8.347
export const roof=(h:number)=>h===landing?2.728:h===high?2.91:3.083
export const broadway=(h=0)=>roomFrame(-121.51,99.67,h,-17.5*Math.PI/180)
export const lexington=(h=0)=>roomFrame(-22.6,29.78,h,-34.6*Math.PI/180)
export const canarsie=(h=lower)=>roomFrame(-86.25,0,h,-Math.PI/2)
export function pivot(st:Platform,c:Course){
  return section(st).decks[c.dir>0?0:1].d+c.dir*40.3
}
export function squareAxis(st:Platform,c:Course,id:Stop){
  const {rails,a,z}=section(st),j=rails.length/2
  const axis=id==='635'?lexington():id==='R20'?broadway():canarsie()
  axis.d=id==='635'?pivot(st,c):(a+z)/2
  axis.x=(rails[j-1]+rails[j])/2
  axis.s*=-c.dir
  axis.c*=-c.dir
  return axis
}
