// The separate one- and two-road chambers around the two IRT flying
// junctions in Brooklyn share a 5 ft steel frame grid.
import type {Batch} from './geometry.ts'
import {bay,frameStyle,masonry,roofBeam,slab,bent} from './nyc-cut-cover.ts'
import {interval,tunnelLight} from './tunnels.ts'
type Axis=(d:number)=>number
const roof=4.64
const style=frameStyle('239')

// Narrower clearances on the two flying tracks. At the crossing one
// tunnel's floor is directly above the steel cap beams of the other.
export function irtBore(b:Batch,a:number,z:number,one:Axis,two:Axis,posts:boolean,lit=true){
  const mid=(a+z)/2
  const [left,right]=one(mid)<=two(mid)?[one,two]:[two,one]
  const west=(d:number)=>left(d)-1.899,east=(d:number)=>right(d)+1.899
  slab(b,a,z,west,east,-.397,'bed',0x514437,2.12)
  slab(b,a,z,west,east,roof,'liner',0x897867,2.79,bay)
  for(const k of [-1,1]){
    const edge=k<0?west:east
    masonry(b,a,z,k,0,roof,edge,style)
    // Keep the electrical ducts high against the masonry in the narrow
    // single-track sections. The other side has a lower, rigid pipe run.
    for(const y of k<0?[3.265,3.386,3.507,3.628]:[.55,.68,1.123])
      b.sweep('rubber',a,z,[[-k*.021,y-.047],[-k*.097,y-.041],
        [-k*.122,y+.021],[-k*.019,y+.059]],y===1.123?0x853f2b:0x3d3730,1.52,2,edge)
    interval(a,z,2*bay,(d,i)=>{
      const x=edge(d)
      b.box('column',d,x-k*.031,2.019,.093,4.937,.166,style.iron)
      b.box('column',d,x-k*.15,4.245,.376,.248,.207,style.rust)
      b.box('steel',d,x-k*.115,k<0?3.43:.839,.053,k<0?.56:.83,.08,0x75614e)
      if(i%5===0)b.box('paint',d,x-k*.088,1.876,.023,.152,.181,0xaaa08f)
    })
    if(lit)interval(a,z,7.5,(d,i)=>{
      if((i%2===0?-1:1)!==k)return
      const x=edge(d)-k*.16
      b.box('steel',d,x+k*.063,2.694,.201,.156,.245,0x47382e)
      b.pole('lamp',d,x,2.527,.087,.228,tunnelLight(i))
      b.box('column',d,x,2.392,.183,.044,.193,0x433932)
    },1.25)
  }
  interval(a,z,bay,(d,i)=>{
    const x=(west(d)+east(d))/2
    roofBeam(b,d,roof,x,east(d)-west(d)+.08,style)
    if(posts&&i%2===0)bent(b,d,i,x,0,roof,-.4,style)
  })
}
