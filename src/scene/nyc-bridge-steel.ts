import {MeshStandardMaterial} from 'three'
import type {Span} from '../nyc-land.ts'
import {type Batch,HALF,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'

export const both=[-1,1],middle=(a:number,z:number)=>(a+z)/2
export const center=(p:Span)=>middle(p.shore,p.farShore)
export const blue=0x527993,pale=0x99a9b1,grey=0x65777d,black=0x333d40,pink=0xb64660

// Index all the panels from the same survey point. A streamed tile can
// stop halfway through a panel, but no transverse frame is doubled.
export function rhythm(a:number,z:number,origin:number,pitch:number,draw:(d:number,i:number)=>void){
  for(let i=Math.ceil((a-origin-.00001)/pitch);origin+i*pitch<z-.00001;i++)
    draw(origin+i*pitch,i)
}

// Open-web columns and diagonals are punched through, including their
// shadows. Local Y is always along a member in Batch.rod.
export function lattice(b:Batch){
  const key='bridge-laced-steel'
  if(b.kit.has(key))return key
  const map=canvasMap(128,1024,(p,w,h)=>{
    p.fillStyle='#d4d5d2'
    p.fillRect(0,0,17,h);p.fillRect(w-17,0,17,h)
    for(let i=0;i<13;i++){
      const y=i*h/12
      for(const s of [1,-1]){
        p.beginPath()
        p.moveTo(12,y);p.lineTo(116,y+s*h/12)
        p.strokeStyle=s>0?'#e5e7e6':'#adaca9';p.lineWidth=13;p.stroke()
      }
    }
    for(const x of [9,119]){
      p.fillStyle='#f3f3ea';p.fillRect(x-1.8,0,3.6,h)
      for(let i=0;i<24;i++){
        p.fillStyle='#858989';p.beginPath();p.arc(x,i*h/24,5,0,Math.PI*2);p.fill()
        p.fillStyle='#f9f7de';p.beginPath();p.arc(x-1,i*h/24-1,3,0,Math.PI*2);p.fill()
      }
    }
  })
  map.anisotropy=4
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.68,metalness:.28,alphaTest:.4}))
  return key
}

export function beam(b:Batch,a:number,z:number,x:number,h:number,w:number,t:number,c:number){
  const y=h+t/2,u=h-t/2,s=Math.min(.063,w*.23,t*.242)
  b.sweep('column',a,z,[[x-w/2,y],[x+w/2,y],[x+w/2,y-s],[x+s/2,y-s,.69],
    [x+s/2,u+s,.87],[x+w/2,u+s],[x+w/2,u],[x-w/2,u],[x-w/2,u+s],
    [x-s/2,u+s,.74],[x-s/2,y-s,.71],[x-w/2,y-s],[x-w/2,y]],c,1,4)
}

export function railing(b:Batch,p:Span,a:number,z:number,x:number,h:number,rise:number,c:number,
  mesh=false,pitch=2.68){
  const cap=h+rise
  if(mesh)b.sweep(exteriorSkin(b,'wire'),a,z,[[x,h+.084],[x,cap]],c,1.24,3.046)
  for(const v of [h+.097,h+rise*.51,cap]){
    b.sweep('column',a,z,[[x-.025,v-.024],[x-.025,v+.024],[x+.025,v+.024],
      [x+.025,v-.024]],c,1,4)
  }
  rhythm(a,z,center(p),pitch,d=>{
    b.box('column',d,x,h+rise/2,.068,rise+.073,.074,c)
    b.box('steel',d,x,h+.117,.103,.248,.13,tint(c,.86))
  })
}

export function catwalk(b:Batch,a:number,z:number,x:number,w:number,h:number,c:number){
  b.sweep('column',a,z,[[x-w/2,h-.159],[x-w/2,h],[x+w/2,h],[x+w/2,h-.159],
    [x-w/2,h-.159]],c,1,3.048)
  b.sweep(exteriorSkin(b,'tin'),a,z,[[x-w/2+.034,h+.006],[x+w/2-.034,h+.006]],0xb1b6ab,1.683)
}

export function road(b:Batch,p:Span,a:number,z:number,x:number,h:number,w:number,lanes:number,wall:boolean){
  b.sweep('base',a,z,[[x-w/2,h-.381],[x-w/2,h],[x+w/2,h],[x+w/2,h-.381],[x-w/2,h-.381]],
    0x5b5c5b,1,3.047)
  for(const s of both){
    const edge=x+s*(w/2-.145)
    b.sweep('paint',a,z,[[edge-s*.237,h+.026],[edge-s*.354,h+.026]],s>0?0xf3f0cf:0xf3c63c,1,3.047)
    if(wall)b.sweep('cement',a,z,[[edge-s*.158,h],[edge-s*.158,h+.274],
      [edge-s*.055,h+.498],[edge-s*.055,h+.836],[edge+s*.103,h+.836],[edge+s*.123,h]],0x99988e,1.614)
  }
  rhythm(a,z,center(p),10.72,d=>{
    for(let j=1;j<lanes;j++)b.box('paint',d,x-w/2+w*j/lanes,h+.047,.134,.024,3.019,0xe8e7d7)
  })
}

export function luminaire(b:Batch,d:number,x:number,h:number,s:number,c:number){
  b.pole('column',d,x,h+2.29,.063,4.586,c)
  b.rod('column',b.coord(d,x,h+4.539),b.coord(d,x+s*.296,h+4.913),.05,c)
  b.box('column',d,x+s*.591,h+4.891,.627,.121,.268,c)
  b.box('strip',d,x+s*.599,h+4.815,.547,.043,.214,0xffebd2)
}

export function beacon(b:Batch,d:number,x:number,h:number,red:boolean){
  b.pole('steel',d,x,h,.153,.103,black)
  b.pole(red?'red':'strip',d,x,h+.202,.092,.322,red?0xff8463:0x48ff86)
}

export function warningBar(b:Batch,d:number,x:number,h:number,s:number){
  b.box('column',d,x,h,.148,.621,1.242,black)
  for(let i=0;i<6;i++)b.box('paint',d-.488+.192*i,x+s*.081,h,.026,.557,.086,0xe3b046,0,.298)
  b.face('reflection',d,x+s*.104,h,1.23,.61,s*HALF,0xa48339)
}

// Insulated cable troughs pass under the rails of the maintenance walk.
// On the open approaches the cabinets sit back against the fence line.
export function conduits(b:Batch,p:Span,a:number,z:number,x:number,s:number,exposed:boolean){
  const u=x+s*(exposed?4.173:3.976)
  for(const y of [.118,.209,.313]){
    b.sweep('rubber',a,z,[[u-s*.035,y-.033],[u-s*.049,y+.022],[u,y+.049],
      [u+s*.038,y+.017],[u+s*.038,y-.033]],0x353d3c,1,3.41)
  }
  rhythm(a,z,center(p),4.48,(d,i)=>{
    b.box('steel',d,u,.171,.168,.396,.059,0x84847c)
    b.box('steel',d,u-s*.086,.293,.027,.047,.033,0xc5c6ac)
    if((i+5*s)%(exposed?10:17)!==0)return
    const rng=random(i*32107+27),v=x+s*(exposed?4.398:4.076)
    const paint=tint(0x9daba7,.77+rng()*.336)
    const high=exposed?1.462:.881
    b.box('column',d,v,.046,.722,.153,1.898,0x4d5854)
    b.box('column',d,v,.111+high/2,.548,high,1.613,paint)
    b.box('column',d,v,high+.143,.636,.103,1.708,0x697776)
    for(const k of both){
      b.box('column',d+k*.398,v-s*.288,high/2+.106,.04,high-.093,.755,paint)
      b.box('steel',d+k*.094,v-s*.327,.169+high/2,.052,.228,.044,0x696459)
      b.box('steel',d+k*.699,v-s*.321,.332,.052,.132,.049,0x6a7572)
      for(let j=0;j<4;j++)b.box('rubber',d+k*.374,v-s*.317,high-.128-j*.04,.021,.016,.472,0x566162)
    }
  })
}
