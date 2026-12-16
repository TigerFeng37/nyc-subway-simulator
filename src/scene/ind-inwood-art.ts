// New lettering, figures and pavers inspired by the silver glass and
// inset terrazzo at the northern end of the A. No photographic decals.
import {HALF,random,type Batch} from './geometry.ts'
import {plate} from './union-signs.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {drawBullet} from '../nyc-brand.ts'

function silver(b:Batch,start:boolean){
  return plate(b,'inwood-silver-'+start,1912,238,(p,w,h)=>{
    const rand=random(start?318:1999)
    p.fillStyle='#d4d0c9';p.fillRect(0,0,w,h)
    for(let i=0;i<24;i++)for(let j=0;j<4;j++){
      p.fillStyle=rand()>.55?'#f2eee7':'#e9e6e1';p.fillRect(i*w/24,j*h/4,w/24-2,h/4-2)
    }
    const text=start?'AT THE START ...':'... AT LONG LAST'
    p.font='bold 231px Helvetica, Arial, sans-serif';p.textAlign='center';p.textBaseline='middle'
    p.fillStyle='#4b5255';p.fillText(text,w/2,h*.546,w-14)
    p.save()
    p.globalCompositeOperation='source-atop'
    const strip=p.createLinearGradient(0,0,0,h)
    for(const [i,c] of ['#6f777d','#eff5f6','#6d7274','#d7d9d6','#838d8d','#ece7dc'].entries())strip.addColorStop(i/5,c)
    p.fillStyle=strip;p.fillText(text,w/2-3,h*.526,w-14)
    for(let i=0;i<175;i++)for(let j=0;j<22;j++){
      p.fillStyle=rand()>.53?'#ffffff21':'#323d431a';p.fillRect(i*11,j*11,10,10)
    }
    p.restore()
  })
}
function flute(b:Batch){
  return plate(b,'inwood-flute',384,384,(p,w,h)=>{
    const rand=random(10837)
    p.fillStyle='#c4b6a2';p.fillRect(0,0,w,h)
    p.strokeStyle='#5e5042';p.lineWidth=7;p.strokeRect(6,6,w-12,h-12)
    p.beginPath();p.arc(191,191,153,0,Math.PI*2);p.stroke()
    p.fillStyle='#6f3640';p.beginPath();p.arc(159,111,34,0,Math.PI*2);p.fill()
    p.beginPath();p.moveTo(147,144);p.lineTo(202,148);p.lineTo(227,253);p.lineTo(112,239);p.fill()
    p.strokeStyle='#453635';p.lineWidth=12
    for(const c of [[187,124,311,172],[165,167,184,203,227,143],[188,169,222,197,263,151],
      [155,240,153,282,119,288],[199,242,226,281,256,281]]){
      p.beginPath();for(let i=0;i<c.length;i+=2)p.lineTo(c[i],c[i+1]);p.stroke()
    }
    for(let i=0;i<8100;i++){
      p.fillStyle=rand()>.5?'#44362732':'#fffbec56';p.fillRect(rand()*w,rand()*h,1+rand()*3,1+rand()*3)
    }
  })
}

export function inwoodArt(state:Layout,b:Batch,rail:Axis,mezz:Axis){
  const motif=flute(b)
  run(state,b,mezz,()=>{
    for(const s of [-1,1]){
      b.face(silver(b,s<0),s<0?-35.964:16.853,s*5.883,1.662,10.974,1.342,-s*HALF)
      for(let i=-6;i<=4;i++)b.face(motif,i*9.144+1.197,s*2.412,.012,1.103,1.103,s>0?0:Math.PI,0xffffff,-HALF)
      for(let i=-16;i<=8;i++)for(let j=0;j<3;j++){
        const d=4.572*i+.39*j
        if(d<=-41.737||d>=22.56||s<0&&d> -41.737&&d< -30.088||s>0&&d>11.01)continue
        b.box('paint',d,s*5.87,2.134,.071,.138,.138,0x7c293a)
      }
    }
    for(const i of [-1,1])for(let j=0;j<8;j++)
      b.face(motif,-94.18+j*.321,-17.39+i*1.25,1.751,.317,.317,i*HALF)
  })
  run(state,b,rail,()=>{
    const north=plate(b,'inwood-last-tile',768,768,(p,w,h)=>{
      p.fillStyle='#c9bdab';p.fillRect(0,0,w,h)
      p.strokeStyle='#633d40';p.lineWidth=14
      p.beginPath();p.arc(384,384,359,0,Math.PI*2);p.stroke()
      drawBullet(p,'A',384,396,198)
      p.font='bold 68px Arial';p.fillStyle='#3b4242';p.textAlign='center'
      p.fillText('207 ST',384,157);p.fillText('INWOOD',384,671)
    })
    b.face(north,89.728,0,.014,1.74,1.74,0,0xffffff,-HALF)
  })
}
