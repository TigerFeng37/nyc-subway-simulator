import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {coastData,unpack,Alignment} from './outdoor-coney-data.ts'
import {member} from './outdoor-frame.ts'

const planks='coney-boardwalk'
function timber(b:Batch){
  if(!b.kit.has(planks)){
    const map=canvasMap(512,512,p=>{
      const rng=random(2429)
      p.fillStyle='#645140';p.fillRect(0,0,512,512)
      for(let j=0;j<8;j++){
        const x=j*64
        p.save()
        p.translate(x,j%2?64:0)
        p.transform(1,j%2?-1:1,0,1,0,0)
        for(let y=-64;y<512;y+=16){
          const v=Math.floor(158+39*rng())
          p.fillStyle='rgb('+v+','+(v-19)+','+(v-42)+')'
          p.fillRect(0,y,63.5,15.4)
          p.fillStyle='#654a3238';p.fillRect(0,y+3,62,1)
          p.fillStyle='#e4dbc644';p.fillRect(0,y+12,62,1)
        }
        p.restore()
      }
    })
    map.wrapS=map.wrapT=RepeatWrapping
    b.kit.set(planks,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.85}))
  }
  b.ownSign(planks)
  return planks
}

const board=new Alignment(unpack(coastData.promenade),()=>4.137)
export function boardwalk(b:Batch){
  // The rail line sees the eighty-foot reach from the aquarium to
  // Steeplechase. The south face grades away in wide wet-sand bands.
  const a=907,z=2842,half=40*.3048,deck=timber(b)
  b.onRail(d=>board.frame(d,13.2),()=>{
    b.sweep(deck,a,z,[[-half,-.241],[-half,0],[half,0],[half,-.241]],0xffffff,6.143,5.5)
    b.sweep('base',a,z,[[half,-1.48],[-15,-1.592],[-29,-1.707],[-51,-1.899],
      [-81,-2.441],[-97,-3.163]],0xd8c097,4.467,8.21)
    b.sweep('base',a,z,[[-97,-3.163],[-111,-3.863],[-125,-5.252]],0xb49b73,3.34,8.21)
    for(const side of [-1,1]){
      const x=side*(half-.159)
      for(const y of [.477,1.042])b.sweep('base',a,z,[[x-.042,y-.062],[x-.042,y+.044],[x+.052,y+.044]],0x96a3a0)
      for(let d=a;d<z;d+=5.786)b.box('base',d,x,.523,.077,1.128,.106,0x98a39b)
    }
    for(let d=a,i=0;d<z;d+=14.146,i++){
      b.box('base',d,0,-.442,2*half,.497,.63,0x9d9481)
      for(const x of [-11.34,-3.78,3.78,11.34])b.box('base',d,x,-1.531,.494,2.103,.523,0x968f7c)
      if(i%2===0)for(const s of [-1,1]){
        const x=s*9.822
        b.box('base',d,x,2.431,.139,4.838,.142,0x41564d)
        b.box('base',d,x,4.712,.139,.123,1.441,0x41564d)
        for(const k of [-1,1])b.box('strip',d+k*.696,x,4.987,.414,.571,.411,0xffde9d)
      }
      if(i%9===3){
        member(b,'base',b.coord(d,-12.062,-.11),b.coord(d,-18.486,-1.693),3.835,.291,0xa79b8c)
        for(const k of [-1,0,1])member(b,'base',b.coord(d+k*1.789,-12.062,.943),
          b.coord(d+k*1.789,-18.486,-.631),.084,.091,0xb6bdc1)
      }
      if(i%11===0){
        for(let j=0;j<4;j++){
          const x=-13.41-j*4.272
          b.box('base',d,x,.791,4.344,.315,9.122,0xb5ae9e)
          b.box('base',d+3.12,x,-.856,.274,3.36,.274,0x978e80)
          b.box('base',d-3.12,x,-.856,.274,3.36,.274,0x978e80)
        }
      }
    }
  })
}
