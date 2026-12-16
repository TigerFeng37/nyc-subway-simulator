import {MeshStandardMaterial} from 'three'
import type {Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {mobile} from '../ios.ts'
import {studio,facets} from './jerome-facets.ts'
import {gardens,lights} from './jerome-drawings.ts'

export function artGlass(b:Batch,index:number,river:boolean){
  const key='jerome-glass-'+(river?'167':'170')+'-'+index
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=b.kit.keep(canvasMap(304,index>5||river?444:304,(p,w,h)=>{
    p.save();p.scale(w/300,h/300)
    const seed=3423+index*613+(river?921:0)
    const draw=studio(p,seed)
    if(river)gardens(draw,index)
    else lights(draw,index)
    facets(p,seed,river)
    p.restore()
  },mobile?.5:1))
  b.kit.set(key,new MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.622,
    roughness:.331,metalness:.028}))
  return key
}
