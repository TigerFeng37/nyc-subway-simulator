import {MeshStandardMaterial,RepeatWrapping} from 'three'
import type {BayContext} from './nyc-bay.ts'
import {type Batch,random} from './geometry.ts'
import {canvasMap} from './materials.ts'

// A single repeat in the shared surface kit. Square pavers, worn arrises,
// dark grout and aggregate flecks read separately from the white wall tiles.
function terrazzo(b:Batch){
  const key='bmt-terrazzo'
  if(b.kit.has(key))return key
  const texture=canvasMap(768,768,(p,w,h)=>{
    const rng=random(114)
    p.fillStyle='#575450';p.fillRect(0,0,w,h)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=i*96,y=j*96
      const tone=Math.round(208+17*rng())
      p.fillStyle='rgb('+tone+','+tone+','+(tone-2)+')'
      p.fillRect(x+.53,y+.52,94.94,94.96)
      p.fillStyle='#fff7e74e';p.fillRect(x+1,y+1,94,.9);p.fillRect(x+1,y+2,.88,93)
      for(let n=0;n<340;n++){
        p.fillStyle=rng()>.54?'#fafffa82':'#16130f59'
        p.fillRect(x+96*rng(),y+96*rng(),rng()+.45,1.12)
      }
      for(let n=0;n<20;n++){
        p.fillStyle='#312d2a17'
        p.fillRect(x+rng()*95,y+rng()*96,rng()*3.5,1.4)
      }
    }
  })
  texture.wrapS=texture.wrapT=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(texture),bumpMap:texture,bumpScale:.0034,roughness:.58}))
  return key
}

// The terrazzo at 49 St is cast in bays with metal divider strips, with
// much smaller chips than the granite curbs and no square paver grid.
function sidewalk(b:Batch){
  const key='bmt-R15-terrazzo'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(768,768,(p,w,h)=>{
    const rng=random(1973)
    p.fillStyle='#dbd6cc';p.fillRect(0,0,w,h)
    for(let i=0;i<73000;i++){
      const x=rng()*w,y=rng()*h,size=.76+2.7*rng()
      p.fillStyle=rng()<.45?'#fffcef94':rng()<.29?'#2f2b28a5':'#746e6a5d'
      p.fillRect(x,y,size,size*(.52+.48*rng()))
      if(i%4===0)p.fillRect(x+.4,y+1,size*.67,size)
    }
  })
  map.wrapS=map.wrapT=RepeatWrapping
  return b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.39}))
}

const concrete:Record<string,number>={L06:0xa6a198,L08:0xb4ada0,L10:0x9f978a}
const centreTile:Record<string,number>={
  L01:0xcbccd1,L02:0xb6afa9,L03:0xc8b499,L05:0xd6cdbe,
  R11:0xbcb9b1,R13:0xe2d1bd,R14:0xc9c5be,R15:0xe9e7e3,
  R16:0x94908b,R17:0xd7b3a6,D17:0xd7b5a9,R20:0xc3bcb1
}
const edgeTile:Record<string,number>={
  L01:0x6c7073,R11:0x797b7b,R13:0x958c7e,R14:0x666765,R15:0x66615c,
  R17:0x899093,D17:0x858c8c,R19:0xb37254,R21:0xb37254
}

// Split by the physical stair wells first, then clip the coloured frame to
// each surviving rectangle. No second surface spans a stair or elevator.
export function bmtFloor(ctx:BayContext,a:number,z:number,l:number,r:number,light:(d:number)=>number){
  const {b,f,deck,id}=ctx
  const poured=id==='R15'
  const key=poured?sidewalk(b):concrete[id]?'cement':terrazzo(b)
  const tile=id==='L02'||id==='L05'?.6096:.3048
  const pitch=poured?1.4:8*tile
  const center=centreTile[id]??concrete[id]??0xe6dfce
  const edge=edgeTile[id]
  const stripe=tile*(id==='R17'||id==='D17'?4:id==='L01'||id==='R14'||poured?3:id==='R13'||id==='R11'?3.5:1)
  const start=deck.left+(deck.island||deck.inward===1?stripe:id==='R13'?.13:tile)
  const end=deck.right-(deck.island||deck.inward===-1?stripe:id==='R13'?.13:tile)
  function patch(x:number,u:number,t:number,v:number,accent:boolean){
    const x0=Math.max(l,x),x1=Math.min(r,u)
    if(x1-x0<.0001||v-t<.0001)return
    b.sweep(key,t,v,[[x0,f],[x1,f]],accent?edge:center,pitch,1,undefined,light)
  }
  if(poured||concrete[id]){
    // Saw cuts and brass divider strips. Clip to the remaining floor.
    for(let d=deck.d+Math.ceil((a-deck.d)/3.048)*3.048;d<z;d+=3.048){
      b.box(poured?'steel':'base',d,(l+r)/2,f+.0005,r-l,.001,poured?.009:.012,poured?0x9b9281:0x5b5044)
    }
    if(poured){
      const x=(deck.inward>0?deck.left:deck.right)+deck.inward*.971
      patch(l,x-.116,a,z,false);patch(x-.116,x+.116,a,z,true);patch(x+.116,r,a,z,false)
      return
    }
  }
  if(!edge){patch(l,r,a,z,false);return}
  patch(l,start,a,z,true)
  patch(end,r,a,z,true)
  if(id==='R11'||id==='R14'){patch(start,end,a,z,false);return}
  const step=id==='R17'?30*tile:15*tile
  const half=(id==='R17'?1:.5)*tile
  let d=a
  for(let m=deck.d+Math.floor((a-deck.d)/step)*step;m-half<z;m+=step){
    const stop=m+half
    if(stop<=a)continue
    patch(start,end,d,m-half,false)
    d=Math.min(stop,z)
    patch(start,end,Math.max(a,m-half),d,true)
  }
  patch(start,end,d,z,false)
}
