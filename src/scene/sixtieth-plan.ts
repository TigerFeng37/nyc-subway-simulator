// Lexington Avenue at East 60 Street. Offsets are in the grid of the
// local and express IRT platforms. The west end of the Broadway island
// lies just beyond the downtown 6, not in a parallel station box.
import {section} from '../union.ts'
import type {Course,Platform} from '../course.ts'
import type {Batch} from './geometry.ts'
import type {BayContext,Rect} from './nyc-bay.ts'
import {avenue,roomFrame,type Layout,type Line} from './hub-plan.ts'

export const local=15.3,bridge=8,middle=3.94,under=10.25,turn=11.98,third=13.83
export const services={'629-4':'4','629-6':'6',R11:'R'} as const
export type Stop=keyof typeof services|'629'
export type Plan=Layout<Stop>
export type ServiceLine=Line<Stop>
export const levels=new WeakMap<Batch,ServiceLine>()
export const lexical=(h:number)=>avenue(h)
export const sixty=(h:number)=>roomFrame(65.6,24.8,h,Math.PI/2)
export const height=(h:number)=>h===middle?2.446:h===turn?2.889:h===third?3.845:3.051
export const ml=[6*.3048,4.75*.3048,6*.3048]
export const first=-86.96,second=-55.83,es=-74.02
export const west=7.961
export const liftTop=65.6+es-7.7
export const rollerWidth=1.67
export const rollerNorth=25.99
export const rollerHead=8.981
export const outerNorth=37.963,outerSouth=11.62

export function lineAt(state:Plan,h:number){
  return [...state.lines.values()].find(q=>q.axis.h===h)!
}
export function axisOf(st:Platform,c:Course){
  const {rails}=section(st)
  const axis=st.nyc!.id==='R11'?sixty(bridge):lexical(st.nyc?.level==='lower'?0:local)
  axis.d=st.d
  axis.x=(rails[0]+rails[1])*.5
  axis.s*=-c.dir;axis.c*=-c.dir
  return axis
}
export function upperExit(ctx:BayContext,x:number,d:number){
  const q=levels.get(ctx.b)
  return q?.axis.h===local&&(x-q.axis.x)*ctx.north<0&&(d-ctx.deck.d)*ctx.north>0
}

// The track bed is continuous below the rails. Below the side-platform
// slab the two transfer landings occupy what would otherwise be filled
// concrete. Keep the adjacent train clearance unchanged.
export function sixtiethBed(ctx:BayContext,holes:Rect[]){
  const line=levels.get(ctx.b)
  if(line?.axis.h!==local)return
  const {north,deck:{d},plan:{left,right}}=ctx
  const start=d+north*outerSouth,end=d+north*outerNorth
  const a=Math.min(start,end),z=Math.max(start,end),x=line.axis.x
  holes.push({a,z,l:left,r:x-4.772},{a,z,l:x+4.772,r:right})
}
