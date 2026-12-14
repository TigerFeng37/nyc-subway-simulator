// The resurfaced Flushing and Astoria edges share the same field of
// fine aggregate. Lower island concrete stays dark in the track shelter.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import type {BayContext} from './nyc-bay.ts'
import {canvasMap} from './materials.ts'
import {type Batch,random} from './geometry.ts'

function aggregate(b:Batch){
  const key='outdoor-plaza-paving'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const texture=b.kit.keep(canvasMap(768,768,(p,w,h)=>{
    const rng=random(718)
    p.fillStyle='#bac0c2';p.fillRect(0,0,w,h)
    for(let j=0;j<24199;j++){
      const x=w*rng(),y=h*rng(),v=rng()
      const width=v<.94?1.31:2.22
      p.fillStyle=j%3?'#615f5d6c':'#fcfcfca9'
      p.fillRect(x,y,width*(.571+rng()),width*(.44+rng()))
    }
    for(let j=0;j<110;j++){
      const x=w*rng(),y=h*rng()
      p.fillStyle=j%3?'#423e3758':'#ecf2f269'
      p.beginPath();p.ellipse(x,y,.83+rng()*2.014,.73+rng()*1.97,rng()*3.14,0,6.29);p.fill()
    }
    for(let j=0;j<27;j++){
      p.fillStyle=j%4?'#887f7212':'#ffffff1c'
      p.fillRect(rng()*w,rng()*h,1+rng()*4,rng()*177)
    }
  }))
  texture.wrapS=texture.wrapT=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:texture,roughness:.791,bumpMap:texture,bumpScale:.027}))
  return key
}

export function plazaFloor(ctx:BayContext,a:number,z:number,l:number,r:number,light:(d:number)=>number){
  const {deck,b,f}=ctx
  const upper=deck.level===0,key=aggregate(b)
  const pitch=4.572,offset=deck.d+pitch*.41
  const tone=upper?0xd2d5d4:0x9e9b95
  b.sweep(key,a,z,[[l,f],[(l+r)/2,f],[r,f]],tone,2.286,.916,undefined,d=>.65+.37*light(d))
  for(let d=offset+Math.ceil((a-offset)/pitch)*pitch;d<z;d+=pitch){
    b.box('base',d,(l+r)/2,f+.0003,r-l,.0012,.009,upper?0x706d63:0x66625b)
    if(d+.018<z)b.box('base',d+.011,(l+r)/2,f+.0003,r-l,.0013,.004,0xb2b3a9)
  }
}
