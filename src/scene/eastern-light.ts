import {MeshStandardMaterial} from 'three'
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Room} from './hub-plan.ts'

// Low concrete beams in light paint pick up the spill from the banks
// of fluorescent tubes. Keep the dark crown over the track itself.
export function whitewash(b:Batch){
  const key='atlas-eastern-whitewash'
  b.ownSign(key)
  if(!b.kit.has(key))b.kit.set(key,new MeshStandardMaterial({
    color:0xe8e7dc,emissive:0xf9f6e6,emissiveIntensity:.122,roughness:.789
  }))
  return key
}

export function deckLighting({b,deck,y,id,openings}:BayContext){
  const {left:l,right:r,a,z}=deck
  const finish=whitewash(b)
  // Split the painted deck and transverse girders around the stairs.
  // Neither shaft at Eastern Parkway intrudes on these panels.
  let low=a
  const ceiling=(end:number,x0=l,x1=r)=>{
    const span=x1-x0,width=end-low,x=(x0+x1)/2
    if(width<.087||span<.092)return
    b.box(finish,(low+end)/2,x,y-.058,span,.061,width,0xe9e8e3)
    const pitch=3.048
    for(let d=a+.65+pitch*Math.ceil((low-a-.65+.085)/pitch);d<end-.093;d+=pitch){
      b.box(finish,d,x,y-.167,span,.195,.131,0xc2bfb4)
      b.box(finish,d,x,y-.268,span,.035,.303,0xd7d7cd)
    }
  }
  for(const cut of openings.filter(o=>o.r>l&&o.l<r).sort((u,v)=>u.a-v.a)){
    ceiling(cut.a)
    low=cut.a
    ceiling(cut.z,l,cut.l)
    ceiling(cut.z,cut.r,r)
    low=cut.z
  }
  ceiling(z)
  if(id!=='238')return
  const edge=deck.inward>0?r:l,near=edge-deck.inward*.779
  for(let d=a+.542;d<z-1.66;d+=3.048){
    b.box(finish,d+.762,near,y-.322,.267,.09,1.524,0x989890)
    for(const k of [-1,1])b.box('strip',d+.762,near+k*.052,y-.377,.076,.039,1.445,0xf8fcff)
  }
}

export function hallBeams(b:Batch,q:Room,y:number){
  const finish=whitewash(b)
  b.box(finish,(q.a+q.z)/2,(q.l+q.r)/2,y-.029,q.r-q.l,.038,q.z-q.a,0xe1e2dd)
  for(let d=q.a+1.57;d<q.z;d+=3.048){
    b.box(finish,d,(q.l+q.r)/2,y-.129,q.r-q.l,.153,.162,0xb6b4ab)
    b.box(finish,d,(q.l+q.r)/2,y-.207,q.r-q.l,.028,.251,0xd9d7ce)
  }
}
