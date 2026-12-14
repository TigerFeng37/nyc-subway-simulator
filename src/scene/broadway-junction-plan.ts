import type {Platform} from '../course.ts'
import {junctionGrid,junctionMark,enYLevel,fultonLevel,canarsieLevel,type JunctionID} from '../nyc-broadway-junction.ts'
import type {Batch} from './geometry.ts'
import {attach} from './hub-model.ts'
import {roomFrame,type Line,type Layout,type Axis} from './hub-plan.ts'

export type JLine=Line<JunctionID>
export type Plan=Layout<JunctionID>
export const parts=new WeakMap<Batch,JLine>()

// u and v are east and north offsets from A51 in metres. Jamaica chainage
// increases southeast; L chainage increases south; Fulton increases east.
function axis(id:JunctionID,h:number):Axis{
  const {u,v,bearing}=junctionGrid[id]
  return roomFrame(u,v,h,Math.PI/2+bearing+(id==='J27'?Math.PI:0))
}
export const jamaica=(h=canarsieLevel)=>axis('J27',h)
export const fulton=(h=0)=>axis('A51',h)
export const canarsie=(h=canarsieLevel)=>axis('L22',h)
export const tower=5.052,bridge=canarsieLevel+tower
export {junctionPortal as portal} from '../nyc-broadway-junction.ts'
export const bridgeCenter=-8.451
export const barnWest=24.88,barnEast=87.54,barnWidth=7.313
export const canopyGreen=0x3f6862,green=0x397767,red=0x8e3230,white=0xe3dcc8
export const flightRun=(rise:number)=>2*Math.round(rise/.33)*.284+1.16
export const escWidth=3.661,escStart=2.827,escRun=30.364
export const escalators=(h=0)=>roomFrame(109.736,7.691,h,.30976)
export const orient=(id:string,dir:number)=>id==='J27'?-dir:dir

export function register(st:Platform,b:Batch,id:JunctionID,main=false){
  const grid=id==='A51'?fulton(fultonLevel):id==='J27'?jamaica(enYLevel):canarsie()
  const mark=junctionMark(st,id)
  grid.d=mark.d
  grid.x=mark.x
  const k=orient(id,b.course.dir)
  grid.c*=k;grid.s*=k
  const line=attach(id,st,b,grid,main)
  parts.set(b,line)
  return line
}
