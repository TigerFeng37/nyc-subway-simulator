import {PlaneGeometry} from 'three'
import type {BayContext} from './nyc-bay.ts'
import {HALF} from './geometry.ts'

// A common barrel section for the segmental jack arches between beams.
export const arch=new PlaneGeometry(1,1,1,10)
arch.rotateX(HALF)
const pos=arch.getAttribute('position')
for(let i=0;i<pos.count;i++)pos.setY(i,-4*pos.getZ(i)**2)
arch.computeVertexNormals()

// Clip the ceiling of each bay around the real shaft openings. A transverse
// arch uses the most restrictive span in the whole bay. The flat backing
// slab shows for the short remaining strip on each side of a stair end.
export function ceilingSpans(ctx:BayContext,a:number,z:number,work:(l:number,r:number)=>void){
  const {left,right}=ctx.deck
  let x=left
  for(const q of ctx.openings.filter(q=>q.opening!=='down'&&q.a<z&&q.z>a&&q.l<right&&q.r>left)
    .sort((a,b)=>a.l-b.l)){
    if(q.l-x>.061)work(x,q.l)
    x=Math.max(x,q.r)
  }
  if(right-x>.061)work(x,right)
}
