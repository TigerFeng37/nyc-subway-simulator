// The second track was taken up here. Its strip of dirt and stone runs
// alongside the newer ballast but stops at each single-track girder span.
import {streetHeight} from '../nyc-land.ts'
import {deanSpans} from '../nyc-franklin.ts'
import {random,tint,type Batch} from './geometry.ts'
import {across,directions,girder} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {orchardGrass} from './understory.ts'

const steel=0x55756c,cap=0x718779,brick=0x79574c
const shoulder=6.67,inside=2.39

export function franklinTrackbed(b:Batch,a:number,z:number,bridge:boolean){
  const c=b.course,k=c.dir,u=(d:number)=>k>0?d:c.length-d
  const lo=u(k>0?a:z),hi=u(k>0?z:a)
  const along=(pitch:number,build:(d:number,i:number)=>void)=>{
    for(let i=Math.ceil(lo/pitch);i*pitch<hi;i++)build(u(i*pitch),i)
  }
  if(bridge){
    for(const s of directions){
      girder(b,a,z,s*.858,-.749,.36,.936,steel)
      const x=s*1.99
      girder(b,a,z,x,.214,.367,1.536,steel)
      b.sweep('column',a,z,[[x-.061,1.175],[x+.061,1.175],[x+.061,1.242]],cap,1.4)
      along(1.524,d=>b.box('column',d,x,.319,.338,1.781,.106,cap))
    }
    along(2.286,d=>across(b,d,-2.118,2.118,-.896,.271,.343,steel))
    return
  }
  b.sweep('stone',a,z,[[-k*inside,-.358],[k*1.79,-.361],[k*2.537,-.292],[k*5.78,-.389],
    [k*shoulder,-.342]],0x7b6c57,2.54,1.62)
  for(const s of directions){
    const x=k*(s>0?shoulder:-inside)
    // Lower the faces past the highest sidewalk. Only the short ends
    // of the old double-width abutments show beside the girders.
    b.sweep('cement',a,z,[[x,-.324],[x,-6.84]],brick,3.5)
    b.sweep('cement',a,z,[[x-.19,-.358],[x-.19,-.138],[x+.19,-.138],[x+.19,-.618]],0x908272,1.83)
    b.sweep(exteriorSkin(b,'wire'),a,z,[[x,-.157],[x,1.362]],0x888878,1.6,1.36)
    b.pipe('steel',a,z,x,1.378,.034,steel)
    along(2.7432,d=>b.pole('steel',d,x,.588,.042,1.613,steel))
  }
  for(const end of deanSpans){
    const d=u(end)
    if(d<a-.0001||d>z+.0001)continue
    const ground=streetHeight(c,d),x=k*(shoulder-inside)/2
    b.box('cement',d,x,ground/2-.166,shoulder+inside,-ground-.329,.517,brick)
    b.box('cement',d,x,-.556,shoulder+inside+.19,.401,.699,0x978d7c)
    for(let i=0;i<4;i++)b.pole('steel',d,k*(2.37+1.393*i),.56,.046,1.6,steel)
    for(const y of [.021,.577,1.327])b.box('column',d,k*4.505,y,4.27,.075,.076,steel)
  }
  // The bare strips are broken up by cable covers, old stone and weeds.
  b.sweep('cement',a,z,[[k*2.59,-.344],[k*2.59,-.176],[k*2.87,-.176],[k*2.87,-.37]],0x8a7a6a,1.3)
  along(1.2192,(d,i)=>{
    b.box('cement',d,k*2.731,-.166,.307,.047,1.207,i%5?0x978e7d:0x75695c)
    const rng=random(i*13+520)
    for(let j=0;j<3;j++){
      const x=k*(3.04+rng()*3.24),v=d+k*(rng()-.5)
      b.box('stone',v,x,-.344,.067+rng()*.164,.142,.074+rng()*.129,tint(0x786751,.73+rng()*.6),rng()*3)
      if(rng()>.48&&b.kit.has('cityWild'))b.place(orchardGrass,'cityWild',v,x,-.39,
        .995,.191+rng()*.49,.87,tint(0x958954,.76+rng()*.54),rng()*6.28)
    }
  })
}
