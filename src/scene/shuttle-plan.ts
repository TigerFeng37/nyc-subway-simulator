// Local coordinates are common to the two operating directions. u points
// east, v south. Track 1 is the southern road and track 4 the northern.
// A westbound player is therefore on track 4 in the same station model.
import type {BayContext,Opening,Rect} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import type {Connection} from '../nyc-selection.ts'
import {registerAlcove,registerSharedGallery,type SharedPortal} from './union-gallery-layout.ts'

export const shuttle=(id:string)=>id==='901'||id==='902'
export const westJunction=-91.5,westHall=-105.216,eastHall=92.5,bryantEnd=179.5
// The paid hall continues through this opening when the other Times
// Square lines are present. A standalone scene ends at the same lintel.
export const westPortal={u:westHall,lo:3.4,hi:11.90}
export const westOpen=new WeakSet<Batch>()
export const eastPortal={u:eastHall,lo:-5.044,hi:5.044}
export const eastOpen=new WeakSet<Batch>()
export const landingHeight=3.64
export const sixthFloor=-3.42
export const pitch=4.572

export function hall(ctx:BayContext){
  const {b,id,deck,plan}=ctx
  const grand=id==='901'
  const dir=b.course.dir,middle=(plan.a+plan.z)/2
  const center=(deck.left+deck.right)/2
  const radius=(deck.right-deck.left)/2
  const end=(plan.z-plan.a)/2
  const d=(u:number)=>middle+dir*u,x=(v:number)=>center+dir*v
  const span=(start:number,end:number)=>[Math.min(d(start),d(end)),Math.max(d(start),d(end))] as const
  const rect=(u:number,w:number,v:number,t:number):Rect=>{
    const [a,z]=span(u,w)
    return {a,z,l:Math.min(x(v),x(t)),r:Math.max(x(v),x(t))}
  }
  const block=(u:number,w:number,v:number,t:number)=>ctx.blocks.push(rect(u,w,v,t))
  const box=(u:number,v:number,depth:number,width=depth)=>block(u-depth/2,u+depth/2,v-width/2,v+width/2)
  return {...ctx,grand,dir,d,x,span,rect,block,box,radius,end}
}
export type Hall=ReturnType<typeof hall>

export type Flight={foot:number;head:number;v:number;width:number;lanes?:3}
export const madison:Flight={foot:-31.6,head:-39.34,v:0,width:5.97,lanes:3}
export const vanderbilt:Flight[]=[-4.85,4.85].map(v=>({foot:48.1,head:55.84,v,width:3.88}))
// Each IND island has its own stair descending from the common crosswalk.
export const sixth:Flight[]=[{foot:161.4,head:154.26,v:1.58,width:2.08},
                             {foot:166.4,head:173.54,v:1.58,width:2.08}]
export const timesTransfers:[number,Connection][]=[
  [-2.68,'to-R16'],[1.07,'to-127'],[4.82,'to-725'],[8.57,'to-A27']
]
export const lexTransfers:[number,Connection][]=[[-2.43,'to-631'],[2.43,'to-723']]

export function access(h:Hall){
  const {grand,b,deck,plan,rect,dir,openings,block}=h
  const rooms:Rect[]=[],posts:Rect[]=[],links:SharedPortal[]=[]
  const lobby=(u:number,w:number,v:number,t:number)=>registerAlcove(b,rect(u,w,v,t))
  const portal=(u:number,w:number,v:number,t:number,station:Connection,height=0)=>{
    links.push({...rect(u,w,v,t),station,height})
  }
  const rise=grand?landingHeight:sixthFloor
  // The same rectangles cut the overhead steelwork, support the stair
  // sides and register the two ends of each flight for the walker.
  const flights:Opening[]=(grand?[madison,...vanderbilt]:sixth).map(({foot,head,v,width,lanes})=>({
    ...rect(foot,head,v-width/2,v+width/2),opening:grand?'up':'down',
    ascent:dir*Math.sign(head-foot)*Math.sign(rise),rise:Math.abs(rise),lanes
  }))
  openings.push(...flights)
  if(grand){
    // The single island has two different stopping locations. Use its
    // whole footprint at ground level, including the track 4 extension.
    deck.a=plan.a;deck.z=plan.z
    block(-58.17,-39.49,-1.44,8.43)
    block(-58.17,-57.896,-8.43,-1.44)
    for(const s of [-1,1])block(-39.42,-31.64,s*3.022,s*3.145)
    lobby(55.7,61.56,-8.3,8.3)
    lobby(60.32,74.12,-11.55,8.28)
    lobby(72.71,92.28,-4.96,4.96)
    if(eastOpen.has(b))lobby(eastHall-.98,eastHall+.65,eastPortal.lo,eastPortal.hi)
    for(const [v,k] of lexTransfers)portal(87.72,92.28,v-2.35,v+2.35,k)
    rooms.push(rect(-49.92,-39.32,-4.04,4.04),rect(55.82,69.85,-8.12,8.12))
    for(const v of [-4.85,4.85])posts.push(rect(60.8,61.34,v-.33,v+.33))
  }else{
    // At Times Square the paid corridor is continuous with the platform.
    // Only its final IND cross passage has a change in elevation.
    lobby(-54.17,-46.3,-4.19,4.2)
    lobby(westHall+.14,-52.24,-4.23,11.92)
    if(westOpen.has(b))lobby(westHall-.68,westHall+.81,westPortal.lo,westPortal.hi)
    for(const [v,k] of timesTransfers)portal(-91.37,-86.63,v-1.79,v+1.79,k)
    lobby(46.43,52.77,-2.32,2.32)
    for(const s of [-1,1]){
      block(48.43,48.566,s*2.3,s*4.28)
      block(48.578,49.96,s*1.998,s*2.24)
    }
    lobby(51.71,157.76,-1.58,1.58)
    lobby(156.62,170.71,-1.58,2.78)
    lobby(169.56,179.25,-1.58,.49)
    for(const {head,foot,v,width} of sixth){
      const sign=Math.sign(head-foot),u=head+sign*3.49
      rooms.push(rect(head-sign*.017,u,v-width/2+.13,v+width/2-.13))
      portal(head,u,v-width/2,v+width/2,'to-D16',rise)
    }
  }
  registerSharedGallery(b,rise,rooms,posts,flights,links)
}
