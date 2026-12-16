// The L island has no exposed wall girders. A heel-height indigo course
// continues around regularly spaced niches, below a low band of cut tile.
import type {Wall} from './atlas-wall.ts'
import type {BayContext} from './nyc-bay.ts'
import {type Batch,HALF,random} from './geometry.ts'
import {mosaic,porcelain,serif,diamond} from './bmt-ceramic.ts'
import {spans} from './outdoor-members.ts'

const pitch=13.5*.3048,height=18.5*.0254
const tile=.1524,base=0x354559,cream=0xfffcf2

function myrtle(b:Batch){
  return mosaic(b,'wyckoff-frieze',1296,148,(p,w,h)=>{
    // Work in tenths of an inch. A 16-by-11½ inch medallion sits
    // across four fields of irregularly cut, strongly glazed pieces.
    p.save();p.scale(w/1620,h/185)
    const rng=random(928),ink='#302938'
    const colors=['#914733','#bc6652','#e9b45d','#d4af79','#b7b0a4','#849aa7','#5c7793','#87523e','#753f45']
    const pick=()=>colors[Math.floor(rng()*colors.length)]
    const rect=(x:number,y:number,w:number,h:number,c:string)=>{
      p.fillStyle=c;p.fillRect(x,y,w,h)
    }
    rect(0,0,1620,185,ink)
    for(let i=0;i<81;i++)for(const y of [4,162])rect(i*20+1,y,18,18,pick())
    for(const y of [24,156])rect(0,y,1620,4,'#cea86f')
    const bars=[0,341,729,891,1279,1620]
    for(let n=1;n<bars.length;n++){
      if(n===3)continue
      const a=bars[n-1]+24,z=bars[n]-24
      for(let row=0;row<4;row++){
        let x=a
        while(x<z-2){
          const size=26+Math.floor(rng()*35)
          const width=z-x-size<21?z-x:size
          const y=31+31*row
          rect(x,y,width-2,29,pick())
          if(rng()>.47){
            p.fillStyle=pick();p.beginPath()
            p.moveTo(x+3,y);p.lineTo(x+width-2,y+26)
            if(rng()>.5)p.lineTo(x+width-2,y)
            else p.lineTo(x+3,y+26)
            p.closePath();p.fill()
          }
          x+=width
        }
      }
    }
    for(const d of bars){
      rect(d-22,2,44,181,'#653b43')
      for(const i of [-1,0,1])rect(d+i*13-5,25,10,131,i?'#2f374c':'#89888a')
      diamond(p,d,13,16,8,'#d6a56c')
      rect(d-10,160,19,19,'#af894a')
    }
    for(const [i,c] of [ink,'#c3956a','#572f37','#ddc593','#452f37'].entries()){
      const x=57.5-i*3.21,y=80-i*3.64
      p.fillStyle=c;p.beginPath()
      p.moveTo(810,92-y);p.lineTo(810+x,92-y*.74);p.lineTo(810+x,92+y*.74)
      p.lineTo(810,92+y);p.lineTo(810-x,92+y*.74);p.lineTo(810-x,92-y*.74)
      p.closePath();p.fill()
    }
    serif(p,'M',810,98,114,89,'#f4deb9')
    p.restore()
  },5.65)
}

export function wyckoffTile(w:Wall){
  const {ctx:{b,f,y,deck},x,s,a,z,illumination}=w
  const sheet=porcelain(b),frieze=myrtle(b)
  const dark=f+.239,roof=f+1.153,band=f+1.61,top=band+height
  const niche=x-s*.205
  // Sweep each jamb from the outer to the inner plane. Keep identical
  // glaze, bond and wainscot height through the two returns.
  function run(u:number,v:number,edge:number){
    if(v-u<.001)return
    b.sweep(sheet,u,v,[[edge,-.426,.41],[edge,dark,.87]],base,tile*12,1.04,undefined,illumination)
    b.sweep(sheet,u,v,[[edge,dark,.86],[edge,roof,1.14]],cream,tile*12,1.04,undefined,illumination)
  }
  const step=15*tile*2
  let begin=a
  for(let i=Math.floor((a-deck.d)/step);deck.d+step*i<z;i++){
    const d=deck.d+(i+.5)*step,u=d-4*tile,v=d+4*tile
    if(u<a||v>z)continue
    run(begin,u,x);run(u,v,niche)
    for(const end of [u,v]){
      b.box('tile',end,x-s*.103,(dark-.42)/2,.206,dark+.42,.014,base)
      b.box('tile',end,x-s*.103,(dark+roof)/2,.206,roof-dark,.014,0xc4bfb3)
    }
    b.box('base',d,x-s*.105,roof,.212,.022,v-u,0x8a836e)
    begin=v
  }
  run(begin,z,x)
  b.sweep(sheet,a,z,[[x,roof],[x,band,1.12]],cream,tile*12,1,undefined,illumination)
  b.sweep(sheet,a,z,[[x,top],[x,y,.59]],cream,tile*12,1,undefined,illumination)
  w.line(band-f-.018,top-f+.017,0x402d33,.007)
  // Each monogram stays on its physical joint whichever track is used.
  for(let i=Math.floor((a-deck.d)/pitch);deck.d+pitch*i<z;i++){
    const start=deck.d+i*pitch,lo=Math.max(a,start),hi=Math.min(start+pitch,z)
    if(hi-lo<.001)continue
    b.ribbon(frieze,0xffffff,3,(t,edge)=>{
      const d=lo+(hi-lo)*t,u=(d-start)/pitch
      return [b.coord(d,x+s*.017,band+height*edge),s>0?u:1-u,edge,illumination(d)]
    })
  }
  // Along the wall a deep steel return meets the tile just above the
  // frieze. The centre of the track retains full train clearance.
  const lip=top+.168
  b.sweep('column',a,z,[[x,lip],[x+s*.217,lip],[x+s*.426,lip+.512],[x+s*.426,y]],
    0x46413d,1.27)
  for(const h of [lip+.035,lip+.121])b.sweep('column',a,z,[[x,h],[x+s*.312,h],[x+s*.312,h+.063],[x,h+.063]],0x252c30)
  for(let d=a+.467;d<z;d+=1.524)
    b.box('column',d,x+s*.266,(lip+y)/2,.382,y-lip,.065,0x423e3b)
}

export function wyckoffPaving({deck:{left:l,right:r,a,z,d},plan,b,f,y,openings}:BayContext){
  const mid=(l+r)/2
  // Light-painted ceiling over the footway, dark track troughs beyond.
  spans(a,z,l+.882,r-.882,openings,(u,v,x,w)=>{
    b.sweep('paint',u,v,[[x,y-.123],[w,y-.123]],0xeee8d9,2.406)
  })
  // The paired rust-coloured rows align with the centre column bases.
  for(let i=Math.ceil((a-d)/4.572);d+i*4.572<z;i++){
    const v=d+i*4.572
    const column=v>a+.48&&v<z-.42&&!openings.some(o=>v>o.a-.45&&v<o.z+.45)
    if(column){
      // Twin rivet lines on the folded flanges. Skip the enamel bands
      // and the bays removed by the shaft or a stair enclosure.
      for(const k of [-1,1])for(const s of [-1,1]){
        for(let j=0;j<15;j++){
          const h=.32+j*.186
          if(h>1.474&&h<1.878)continue
          b.rivet(v+k*.188,mid+s*.093,f+h,0x364843,k*HALF,.017,.016)
        }
        b.box('column',v+k*.18,mid+s*.18,(f+y-.152)/2,.033,y-f-.152,.048,plan.site.post)
      }
    }
    for(const k of [-1,1]){
      const u=v+k*.3048
      const opening=openings.find(o=>o.a-.153<u&&o.z+.153>u)
      for(const [p,q] of opening?[[l+.95,opening.l],[opening.r,r-.95]]:[[l+.95,r-.95]]){
        if(q-p>.01)b.sweep(porcelain(b),u-.1524,u+.1524,[[p,f+.005],[q,f+.005]],0xb48771,3.6576)
      }
    }
  }
}
