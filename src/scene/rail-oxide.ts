import * as T from 'three'
import {random} from './geometry.ts'
import type {Surfaces} from './materials.ts'

// 25 cm across the section by 4 m along the rail. Each octave wraps on
// both axes so a bend, joint or streaming boundary never restarts the dirt.
const width=128,height=1024
function deposit(){
  const roll=random(41387),field=new Float32Array(width*height)
  for(let pitch=64;pitch>=2;pitch/=2){
    const w=width/pitch,h=height/pitch
    const grid=Float32Array.from({length:w*h},()=>roll()-.5)
    const gain=Math.pow(pitch/64,.19)
    for(let y=0;y<height;y++){
      const row=Math.floor(y/pitch),a=row*w,b=(row+1)%h*w
      const v=y/pitch-row,t=v*v*(3-2*v)
      for(let x=0;x<width;x++){
        const i=Math.floor(x/pitch),j=(i+1)%w,u=x/pitch-i
        const l=grid[a+i]*(1-t)+grid[b+i]*t,r=grid[a+j]*(1-t)+grid[b+j]*t
        field[y*width+x]+=gain*(l+(r-l)*u*u*(3-2*u))
      }
    }
  }
  const pixels=new Uint8ClampedArray(width*height*4)
  for(let i=0;i<field.length;i++){
    // Loose buff dust settles unevenly over the darker iron oxide.
    // Broken scale leaves small groups of pits with much sharper edges.
    const dust=T.MathUtils.smoothstep(field[i]+.29*(roll()-.5),-.78,.89)
    const pits=Math.max(0,field[(i+29*width)%field.length]+roll()-1.04)
    const grain=(roll()-.5)*42-126*pits
    pixels[4*i]=142+91*dust+grain
    pixels[4*i+1]=122+111*dust+grain
    pixels[4*i+2]=108+122*dust+grain
    pixels[4*i+3]=255
  }
  return new Uint8Array(pixels.buffer)
}

let pixels:Uint8Array<ArrayBuffer>|undefined
export function weatheredRail(kit:Surfaces){
  const key='rail-oxide'
  if(kit.has(key))return key
  const map=kit.keep(new T.DataTexture(pixels??=deposit(),width,height))
  map.name='Rail rust and dust'
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(4,.25)
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.anisotropy=4
  map.needsUpdate=true
  // Powder covers the wheel path as well as the shoulder. This material
  // gets neither the polished crown shader nor its planar reflection.
  return kit.set(key,new T.MeshStandardMaterial({
    color:0xa18068,map,bumpMap:map,bumpScale:.00052,roughness:1,metalness:0
  }))
}
