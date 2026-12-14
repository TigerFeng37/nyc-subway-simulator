// Public-space dimensions are in metres, measured from platform centre.
// Longitudinal offsets point to 96 St on Second Avenue, Queens on 63 St.
import type {Batch} from './geometry.ts'
import type {BayContext,Opening,Rect} from './nyc-bay.ts'

export const sasStation=(id:string)=>id==='Q03'||id==='Q04'||id==='Q05'||id==='B06'||id==='B08'
export const secondAvenue=(id:string)=>id==='Q03'||id==='Q04'||id==='Q05'
export const rise=4.83
export const stairLength=2*Math.round(rise/.33)*.284+1.16
export const beltLength=(Math.ceil(rise/.196)+6)*.35
export const center=(l:number,r:number)=>(l+r)/2
export type Well=Rect&{head:number;lip:number;dir:number;flights:Opening[]}
type Shared={wells:Well[];lifts:Opening[];upper:Opening[]}
const plans=new WeakMap<Batch,Shared>()

export function sharedPlan(b:Batch){
  let layout=plans.get(b)
  if(!layout){
    layout={wells:[],lifts:[],upper:[]}
    plans.set(b,layout)
  }
  return layout
}
export function pocket(ctx:BayContext,flights:Opening[]){
  const {b,id,deck}=ctx,{ascent:dir}=flights[0]
  if(!dir)return
  const head=dir>0?flights[0].z:flights[0].a
  const long=Math.max(...flights.map(q=>q.z-q.a))
  const lip=head-dir*(long+2.03),mid=center(deck.left,deck.right)
  const sas=secondAvenue(id)
  const l=sas?mid-2.73:Math.min(...flights.map(q=>q.l))-.083
  const r=sas?mid+2.73:Math.max(...flights.map(q=>q.r))+.083
  // The stone return bridges a short open portion of the atrium just
  // ahead of the stair. A solid slab up to the face would hide its motto.
  const front=sas?lip-dir*5.779:lip
  sharedPlan(b).wells.push({head,dir,lip,l,r,flights,a:Math.min(front,head),z:Math.max(front,head)})
}

// Continuous section cuts in both directions. Never cap a hole because
// another stair or lift shares its longitudinal range.
export function slab(region:Rect,holes:Rect[],draw:(a:number,z:number,l:number,r:number)=>void){
  const {a,z,l,r}=region
  const cuts=[a,z,...holes.flatMap(h=>[h.a,h.z]).filter(v=>v>a&&v<z)].sort((a,b)=>a-b)
  for(let j=1;j<cuts.length;j++){
    const start=cuts[j-1],end=cuts[j]
    if(end-start<.001)continue
    let x=l
    for(const q of holes.filter(o=>o.a<end&&o.z>start&&o.l<r&&o.r>l).sort((u,v)=>u.l-v.l)){
      if(q.l>x+.001)draw(start,end,x,q.l)
      x=Math.max(x,q.r)
    }
    if(x+.001<r)draw(start,end,x,r)
  }
}
