import * as T from 'three'
import type {Course} from '../course.ts'
import {streetElevation} from '../nyc-atlas.ts'
import {Batch,random} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {bakeryBrick as brick,bakeryFaces} from './silvercup-bakery.ts'
import {queensboroApproach} from './silvercup-approach.ts'
import {signRack,silvercupSign} from './silvercup-sign.ts'
import {bakeryRoof,bakerySlab,bakeryVents} from './silvercup-roof.ts'

// Replace the former bakery, sound stages and the little red-roofed
// tower above the lower roadway with their individual models.
export function isSilvercup(east:number,south:number):boolean{
  return Math.hypot(east-3905.25,south+1813.25)<.3||Math.hypot(east-3866,south+1817.5)<.3||
    Math.hypot(east-4070.25,south+1812.5)<.3
}

const roof=signRack.y
function bakery(b:Batch){
  const body=(x:number,z:number,w:number,d:number,h:number,base=-6)=>{
    b.block('base',x,(base+h)/2,z,w,h-base,d,brick)
    b.block('base',x,h-.012,z,w-.16,.046,d-.16,0x878481)
    for(const s of [-1,1]){
      b.block('base',x,h+.31,z+s*(d-.22)/2,w,.62,.26,brick)
      b.block('base',x,h+.643,z+s*(d-.22)/2,w+.1,.085,.42,0x7e776a)
      b.block('base',x+s*(w-.22)/2,h+.31,z,.26,.62,d,brick)
    }
  }
  const {x,z,w,d}=bakerySlab
  b.block('base',x,(roof-6)*.5,z,w,roof+6,d,brick)
  bakeryRoof(b)
  body(-43.6,5,11.2,12,17.67)
  body(-37.18,8.93,4.44,4.14,25.3,17.65)
  body(-36.68,.63,4.08,5.33,32.47,17.65)
  body(44.47,-5.98,4.09,7.77,25.72,7.6)
  const light=bakeryFaces(b)
  for(const s of [-1,1]){
    for(const y of [3.8,8.62,13.9])for(let i=0;i<3;i++){
      b.block('base',-43.6+2.1*(i-1),y,s===1?11.05:-1.05,1.03,2.38,.11,0x393532)
    }
    b.block('base',-37.17+s*.99,24,11.07,1.03,1.74,.15,0x333134)
    const x=-36.68+s*1.63
    b.block('base',x,34.3,.89,.083,3.65,.083,0x504e49)
  }
  b.block('base',-37.15,31.87,3.34,.56,.48,.05,0x5b5c54)
  return light
}

function soundStages(b:Batch){
  // BIN 4005075. Lower sheds wrap the office on two sides, with taller
  // stage volumes and return-air risers over the west end of the site.
  const mass=(x:number,z:number,w:number,d:number,h:number,base=-6)=>{
    b.block('base',x,(h+base)/2,z,w,h-base,d,0x986a4b)
    b.block('base',x,h,z,w,.165,d,0x91857a)
    for(const s of [-1,1])b.block('base',x,h+.2,z+(d-.2)*s/2,w,.46,.23,0x817060)
  }
  mass(-21.46,-41.14,125.69,67.7,7.53)
  mass(-66.66,1.86,34.93,18.32,7.53)
  mass(-43.6,-4.15,11.2,6.3,7.53)
  mass(42.14,-34.14,4.41,53.69,7.53)
  mass(-24.21,-26.93,5.71,28.9,10.24,7.49)
  mass(-38.69,-51.98,21.24,13.78,13.83,7.49)
  mass(-29.5,-59.9,39.1,30.13,10.44,7.49)
  mass(-47.09,-73.34,3.89,4.36,13.94,10.39)
  for(let i=0;i<21;i++){
    const x=-81.26+i*5.98
    b.block('base',x,3.73,-75.06,3.74,3.14,.21,0x422e26)
    b.block('base',x-2.8,4.41,-75.18,.47,7.24,.39,0x965f3d)
    b.block('base',x,1.94,-75.2,5.98,.25,.24,0xb5a88d)
  }
  for(let i=0;i<5;i++){
    const x=-80.02+6.45*i
    b.block('base',x,3.2,11.12,5.08,5.94,.19,0x574e43)
    b.block('base',x,6.21,11.51,5.71,.3,1.14,0x593729)
  }
}

function machinery(b:Batch){
  const rng=random(95326)
  function chiller(x:number,z:number,y:number,w:number,d:number,h:number){
    b.block('base',x,y+.19,z,w+.13,.38,d+.14,0x443f39)
    b.block('base',x,y+h/2+.24,z,w,h,d,0xb7b1a5)
    b.block('base',x,y+h+.23,z,w+.12,.12,d+.12,0x807b71)
    for(const s of [-1,1]){
      b.block('base',x+w*.23*s,y+h*.51+.23,z+d/2,w*.4,h*.52,.09,0x454946)
      b.block('base',x+w*.23*s,y+h+.31,z,w*.35,.08,d*.67,0x595952)
    }
  }
  for(const x of bakeryVents)chiller(x,6.71,roof,1.35,1.55,.53)
  for(let i=0;i<23;i++){
    const x=-76+rng()*110,z=-69+rng()*52
    if(x> -50&&x< -8)continue
    chiller(x,z,7.6,3.2+rng()*2.2,2.1+rng()*1.8,.91+rng()*1.63)
    b.block('base',x+2.33,8.23,z,5.49,.84,1.24,0x79756d)
  }
  for(const x of [-41,-34,-28])chiller(x,-52,13.92,3.9,2.31,1.67)
}

export function silvercupStudios(c:Course,kit:Surfaces){
  const group=new T.Group(),studio=new Batch(c,kit,'Silvercup Studios • main lot')
  group.name='Silvercup Studios'
  // Local X runs up 22nd Street. The site datum is 5.8 m NAVD88,
  // below street level at the station. Both roofs and ramps share it.
  studio.group.position.set(3905.25,5.8-streetElevation('718'),-1813.25)
  studio.group.rotation.y=.964
  const windows=bakery(studio)
  soundStages(studio);machinery(studio)
  studio.finish()
  const sign=silvercupSign(c,kit),bridge=queensboroApproach(c,kit)
  studio.group.add(sign.group,bridge.group)
  studio.group.traverse(obj=>{obj.castShadow=false;obj.receiveShadow=false})
  group.add(studio.group)
  return {group,
    update(elapsed:number,night:number){
      windows.emissiveIntensity=.94*night
      sign.update(night);bridge.update(elapsed)
    },
    dispose(){group.removeFromParent();sign.dispose();bridge.dispose();studio.dispose()}}
}
