import {PlaneGeometry} from 'three'
import type {BayContext} from './nyc-bay.ts'
import {HALF} from './geometry.ts'

// A common barrel section for the segmental jack arches between beams.
export const arch=new PlaneGeometry(1,1,1,10)
arch.rotateX(HALF)
const pos=arch.getAttribute('position')
for(let i=0;i<pos.count;i++)pos.setY(i,-4*pos.getZ(i)**2)
arch.computeVertexNormals()

// Montrose, June 1924. The delivery ramp crossed the future inbound
// platform, with its head near Montrose Avenue. Suggest the closed cut
// with a flat stretch in the jack arches, bounded by heavier steel. The
// 16.9% grade on the ERA profile gives about 22 m of opening at roof
// height. The exact form of the present infill is interpretive.
export function montroseInfill(ctx:BayContext,a:number,z:number,l:number,r:number){
  if(!ctx.deck.uptown)return false
  const {b,y,north,deck}=ctx
  const d=(a+z)/2,u=(d-deck.d)*north
  if(u<9.144||u>32.004)return false
  const length=z-a,w=r-l,x=(r+l)/2
  const end=u<10.668||u>30.48
  const tone=Math.floor(u/1.524)%5===1?0xaea691:0xbeb7a2
  b.box('cement',d,x,y-.074,w,.141,length-.009,tone)
  const lintel=end?d+Math.sign(u-21)*north*(length/2-.192):a+.063
  b.box('column',lintel,x,y-.183,w,end?.224:.121,end?.199:.064,0x645f54)
  b.box('steel',lintel,x,y-(end?.293:.243),w,.022,end?.289:.115,0x897f72)
  for(const s of [-1,1]){
    const edge=x+s*(w*.5-.126)
    if(w<.4)continue
    b.box('column',d,edge,y-.158,.163,.184,length,0x605a50)
    b.box('steel',d,edge,y-.261,.242,.029,length,0x888075)
    if(end){
      b.box('column',lintel,edge,y-.314,.251,.051,.372,0x56534d)
      for(const v of [-.089,.089])b.box('steel',lintel+v,edge,y-.348,.035,.016,.049,0x9b917e)
    }
  }
  return true
}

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
