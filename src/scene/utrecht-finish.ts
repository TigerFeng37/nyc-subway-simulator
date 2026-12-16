// Original botanical panels for the two parts of the 62 St transfer.
// Share the outlines between a coloured glass mosaic and a perforated
// stainless balustrade. No station photography is included in the scene.
import {MeshStandardMaterial} from 'three'
import {type Batch,HALF,PI,random} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {canvasMap} from './materials.ts'
import {mobile} from '../ios.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'

type Pen=CanvasRenderingContext2D
const silver=0xc7cbc9,green=0x326251
const palette=[
  ['#063557','#329c86','#90c95b','#ffe56a','#fc593b'],
  ['#713049','#589a7e','#d4e393','#fcc955','#f4964c'],
  ['#22567a','#529eae','#a2c947','#f5cf76','#ff725a'],
  ['#1c4d41','#729d5e','#b2c557','#ffd0a3','#c95865'],
  ['#31355e','#0097a7','#bdda6b','#f9a740','#f66849']
]

function garden(p:Pen,i:number,rail:boolean){
  const [,stem,leaf,light,fruit]=palette[i%5]
  const paint=(ink:string)=>rail?'#f5f6f4':ink
  const ellipse=(x:number,y:number,a:number,b:number,angle:number,c:string)=>{
    p.fillStyle=paint(c)
    p.beginPath();p.ellipse(x,y,a,b,angle,0,2*PI);p.fill()
  }
  const limb=(a:number,b:number,x:number,y:number,c:number,d:number,w:number,ink=stem)=>{
    p.strokeStyle=paint(ink);p.lineWidth=w;p.lineCap='round'
    p.beginPath();p.moveTo(a,b);p.quadraticCurveTo(x,y,c,d);p.stroke()
  }
  const flip=i%2===1
  p.save()
  if(flip){p.translate(320,0);p.scale(-1,1)}
  // Upright stalks with opposite pairs of leaves meet the bottom frame.
  for(let j=0;j<6;j++){
    const x=20+j*55,end=j===2||j===3?143:43+19*((j+i)%4)
    const side=j%2?1:-1
    limb(x+side*12,197,x-side*22,end+52,x,end,rail?6:4)
    for(let k=0;k<4;k++){
      const y=end+16+k*25,t=(y-end)/(197-end),u=side*(12*t*t-44*t*(1-t))
      const s=k%2?-side:side
      ellipse(x+u+s*11,y,17,6.7,s*-.68,k%2?stem:leaf)
    }
    if(j===2||j===3)continue
    const n=6+(i+j)%4,r=j===1||j===4?13:10
    for(let k=0;k<n;k++){
      const a=2*PI*k/n
      ellipse(x+r*Math.cos(a),end+r*Math.sin(a),r*.82,r*.44,a,k%2?light:fruit)
    }
    ellipse(x,end,r*.63,r*.63,0,fruit)
    if(!rail)ellipse(x,end,r*.31,r*.31,0,light)
  }
  // The silhouettes stand on a common branch even where there is no
  // backing. Small apertures carry daylight through the metalwork.
  limb(-4,141,156,178,324,127,8,leaf)
  const y=98+7*(i%3)
  const animal=i%5
  if(animal===3){
    // Striped bee. Both antennae and the stem join the metal frame.
    for(const s of [-1,1]){
      ellipse(154+s*17,73,15,29,s*.62,light)
      limb(186,96,198,82,197+12*s,72,4,light)
      limb(159,128,155+s*18,139,155+s*21,157,5,leaf)
      ellipse(197+12*s,72,5,5,0,fruit)
    }
    ellipse(151,113,36,24,.1,fruit)
    ellipse(188,107,18,18,.11,light)
    if(rail)p.globalCompositeOperation='destination-out'
    for(const u of [134,146,158])limb(u,98,u-5,110,u,128,5,'#1d3838')
    ellipse(193,102,3.4,3.4,0,'#17394c')
    p.globalCompositeOperation='source-over'
  }else if(animal===4){
    // A cricket's bent hind legs reach between the two central stems.
    for(const k of [-1,1]){
      limb(193,88,183+k*16,58,194+k*32,42,3.7,fruit)
      limb(177,119,187+k*12,138,181+k*22,157,5.7,leaf)
    }
    ellipse(146,111,53,15,-.194,light)
    ellipse(192,95,16,19,.22,fruit)
    limb(163,116,149,96,131,83,12,fruit)
    limb(131,83,121,118,109,149,6,leaf)
    limb(109,149,103,153,95,151,6,leaf)
    if(rail)p.globalCompositeOperation='destination-out'
    ellipse(196,90,3,3,0,'#182837')
    ellipse(162,108,14,4,-.195,stem)
    p.globalCompositeOperation='source-over'
  }else if(animal===1){
    ellipse(152,124,34,26,-.22,light)
    ellipse(180,103,20,21,0,fruit)
    for(const k of [-1,1])ellipse(174+k*7,72,7,24,k*.28,fruit)
    ellipse(123,119,11,11,0,fruit)
    ellipse(158,148,26,7,0,light)
    if(rail)p.globalCompositeOperation='destination-out'
    ellipse(186,98,3.6,3.6,0,'#152535')
    p.globalCompositeOperation='source-over'
  }else if(animal===0){
    for(const k of [-1,1]){
      limb(163+8*k,119,160,135,162+11*k,157,5,light)
      limb(163+8*k,152,170,154,173+7*k,154,4,light)
    }
    limb(145,y+13,121,y+11,100,y-6,15,fruit)
    ellipse(156,y+9,37,23,-.24,light)
    ellipse(183,y-11,19,19,0,fruit)
    p.fillStyle=paint(light)
    p.beginPath();p.moveTo(197,y-15);p.lineTo(218,y-8);p.lineTo(196,y-3);p.fill()
    if(rail)p.globalCompositeOperation='destination-out'
    ellipse(188,y-15,3.2,3.2,0,'#193541')
    ellipse(147,y+10,17,8,-.13,stem)
    p.globalCompositeOperation='source-over'
  }else{
    limb(169,159,135,113,166,84,6)
    for(const k of [-1,1]){
      ellipse(164+k*19,65,28,14,k*-.7,light)
      ellipse(164+k*13,89,19,13,k*.98,fruit)
      limb(164,62,164,52,164+k*16,38,4,leaf)
      if(rail)p.globalCompositeOperation='destination-out'
      ellipse(164+k*23,63,7,5,k*-.7,stem)
      p.globalCompositeOperation='source-over'
    }
    ellipse(164,79,5,23,0,leaf)
  }
  p.restore()
}

function sheet(b:Batch,rail:boolean){
  const key=rail?'utrecht-pierced-steel':'utrecht-glass-mosaic'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const cols=rail?5:4,rows=rail?1:4
  const map=canvasMap(320*cols,192*rows,p=>{
    const rng=random(615)
    for(let i=0;i<(rail?5:14);i++){
      p.save()
      p.translate(320*(i%cols),192*Math.floor(i/cols))
      p.beginPath();p.rect(0,0,320,192);p.clip()
      if(!rail){
        p.fillStyle=palette[i%5][0];p.fillRect(0,0,320,192)
        for(let j=0;j<54;j++){
          p.fillStyle=j%3?'#ffda824f':'#f3dfbd81'
          p.beginPath();p.arc(320*rng(),192*rng(),1+2.6*rng(),0,2*PI);p.fill()
        }
      }
      garden(p,i,rail)
      if(rail){
        p.strokeStyle='#eee';p.lineWidth=12;p.strokeRect(0,0,320,192)
      }else{
        // Broken glints and uneven joints between the vitreous tesserae.
        for(let j=0;j<32;j++)for(let k=0;k<54;k++){
          const x=k*6+(j%2)*3-3,y=j*6
          p.fillStyle=rng()<.5?'#ffffff18':'#080f171e'
          p.fillRect(x+.6,y+.55,5.15,5.25)
          p.fillStyle='#14172064';p.fillRect(x,y,.59,6);p.fillRect(x,y,6,.58)
          if(rng()>.78){p.fillStyle='#ffeeca74';p.fillRect(x+1,y+.81,3.93,.73)}
        }
      }
      p.restore()
    }
  },mobile?.5:1)
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:rail?.439:.29,
    metalness:rail?.53:.03,alphaTest:rail?.43:0}))
  return key
}

function insert(b:Batch,a:number,z:number,x:number,low:number,high:number,i:number,rail:boolean){
  const columns=rail?5:4,rows=rail?1:4
  b.ribbon(sheet(b,rail),rail?silver:0xffffff,1,(t,k)=>[
    b.coord(a+t*(z-a),x,k?high:low),(i%columns+.008+t*.984)/columns,
    1-(Math.floor(i/columns)+.012+(1-k)*.976)/rows
  ])
}

// The parapet below the screened upper bridge remains open to daylight.
// The posts, kick plates and round cap are solid independently of the cutouts.
export function gardenRail(b:Batch,a:number,z:number,x:number,seed:number){
  const n=Math.max(1,Math.round((z-a)/1.578)),pitch=(z-a)/n
  b.box('column',(a+z)/2,x,-.069,.194,.265,z-a,green)
  for(const h of [.112,1.037])b.box('steel',(a+z)/2,x,h,.054,.052,z-a,silver)
  b.pipe('steel',a,z,x,1.117,.038,silver)
  for(let j=0;j<=n;j++){
    const d=a+j*pitch
    b.box('steel',d,x,.554,.059,1.108,.052,silver)
    b.box('steel',d,x,.036,.171,.072,.167,0x8a8c88)
    if(j<n)insert(b,d,d+pitch,x,.109,1.037,(seed+j)%5,true)
  }
}

export function utrechtWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {deck,b,f,north}=ctx
  const cast=exteriorSkin(b,'concrete')
  const at=(d:number)=>deck.d+d*north
  // At the enclosed ends the station houses replace the fence and coping.
  b.sweep(cast,a,z,[[x-s*.248,-.45,.39],[x-s*.248,f+3.832,.83],[x-s*1.04,f+3.832]],0xb5aca0,2.626)
  b.sweep('cement',a,z,[[x,f,.49],[x,f+.523,.95],[x,f+1.72,1.26],[x,f+3.63,.86]],0xe3d5ba,2.164)
  for(const [h,w,c] of [[.155,.31,0x817970],[.346,.055,0xaa8c66],[2.882,.086,0xc4ad8a],[3.008,.104,0xf2e6cd]])
    b.sweep('base',a,z,[[x+s*.021,f+h-w/2],[x+s*.021,f+h+w/2]],c)
  const edge1=at(-73.1),edge2=at(66.73)
  const lo=Math.min(edge1,edge2),hi=Math.max(edge1,edge2)
  b.box('cement',(lo+hi)/2,x-s*.24,f+3.893,.66,.186,hi-lo,0xc3b294)
  b.sweep(exteriorSkin(b,'wire'),lo,hi,[[x-s*.18,f+3.956],[x-s*.18,f+5.225]],0x586862,1.346)
  for(const h of [3.972,5.205])b.pipe('column',lo,hi,x-s*.18,f+h,.033,green)
  for(let d=lo;d<hi;d+=2.286)b.pole('column',d,x-s*.18,f+4.57,.036,1.34,green)
  let index=deck.uptown?0:7
  for(let j=-20;j<=20;j++){
    const d=at(j*4.572)
    b.box('cement',d,x+s*.046,f+1.777,.108,3.554,.206,0xcfbda1)
    b.box('cement',d,x+s*.073,f+3.115,.148,.282,.435,0xd4c3a7)
    if(Math.abs(j)>14)continue
    const m=at((j+.5)*4.572)
    if([-13,-12,-11,-1,8,9,10].includes(j)){
      b.box('base',m,x+s*.041,f+1.57,.082,2.096,3.472,0xa69579)
      b.box('base',m,x+s*.077,f+1.57,.04,2.011,3.373,0xeee6d6)
      insert(b,m-1.641,m+1.641,x+s*.108,f+.596,f+2.544,index++,false)
    }else if(j%3===0){
      b.box('column',m,x+s*.052,f+1.776,.101,.573,2.651,0x15191a)
      b.face(deck.panels.name,m,x+s*.112,f+1.776,2.587,.539,s*HALF)
    }
  }
}
