// Original illustrations for the three Brooklyn installations. The two
// mosaics share a physical tile module and a stepped blue skirt, pitched
// against the actual divided stair. The Kings boards are porcelain enamel.
import {type Batch,random,PI} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {plate} from './union-signs.ts'
import {dot,type Ctx} from './nyc-sign-graphics.ts'
import {facing,ground} from './sheepshead-plan.ts'
import {stroke,joints} from './sheepshead-mosaic.ts'

const vermilion='#c3291c',crimson='#9b2216',red='#e14822'
const eggshell='#f5f3e9',blue='#0b3765',stem='#416439'

function bird(p:Ctx,x:number,y:number,k:number,t:number){
  p.save();p.translate(x,y);p.scale(k,k);p.rotate(t)
  stroke(p,'M-49 -4Q-24 -43 27 -31Q56 -87 82 -54L111 -50L82 -39Q50 34 -2 25L-91 64L-58 19L-101 16Z',crimson,4,vermilion)
  stroke(p,'M30 -11Q-51 -19 -98 -113L-53 -95L-61 -120Q-15 -111 -7 -80L-8 -112Q36 -88 30 -11Z',vermilion,4,red)
  for(let i=0;i<4;i++)stroke(p,'M17 -21Q-12 -39 '+(-70+i*21)+' '+(-88-i*3),'#ab2c1b',3)
  dot(p,63,-51,6,eggshell);dot(p,64,-51,3,crimson)
  p.restore()
}

function hare(p:Ctx,x:number,y:number){
  p.save();p.translate(x,y);p.rotate(.354)
  stroke(p,'M66 34Q124 40 163 18L194 39Q213 43 205 58L163 40Q118 80 64 51M-35 26L-116 39L-212 14Q-231 7 -236 17L-157 57L-111 66Z',crimson,4,crimson)
  stroke(p,'M-125 39Q-89 -107 31 -54C75 -38 74 4 131 -38Q136 -101 196 -68Q227 -56 232 -24Q203 5 177 1Q141 36 84 50Q144 50 195 71Q229 86 205 91L148 77L97 80L37 53L-6 45Q-28 94 -126 74L-221 105Q-244 94 -214 84L-138 56Z',crimson,4,vermilion)
  stroke(p,'M173 -64Q39 -177 -7 -163Q25 -111 130 -61M160 -69Q102 -164 30 -197Q43 -150 108 -98Z',crimson,5,red)
  stroke(p,'M-88 14Q-62 -52 -7 -19Q39 37 -61 54M103 7Q128 -39 169 -23M124 11Q93 46 54 46M208 -20L229 -27','#f47644',6)
  dot(p,-139,13,29,red);dot(p,193,-42,7,eggshell);dot(p,194,-42,3,'#601b13')
  p.restore()
}

function blossom(p:Ctx,x:number,y:number,r:number,ink:string){
  p.save();p.translate(x,y);p.scale(r,r)
  for(let j=0;j<14;j++){
    p.rotate(PI/7)
    stroke(p,'M-3 0C-24 -61 22 -65 3 0Z','#423f5f',1.75,ink)
    stroke(p,'M0 -7L2 -35','#846c6f',1.61)
  }
  dot(p,0,0,13,'#763d24')
  for(let i=0;i<14;i++)dot(p,9*Math.cos(i*2.37),10*Math.sin(i*2.37),3.871,i%3?'#ecaf24':'#e3791b')
  p.restore()
}

function garden(p:Ctx){
  const rng=random(791)
  for(let j=0;j<22;j++){
    const x=j*47+26,y=817-Math.min(x*1.134,405)-Math.max(0,(x-857)*1.132)
    const h=Math.min(y-82,111+rng()*418)
    const bend=rng()*176-71
    const path='M'+x+' '+y+'Q'+(x-.19*bend)+' '+(y-h/2)+' '+(x+bend)+' '+(y-h)
    stroke(p,path,j%3?stem:'#67744a',6+rng()*3)
    for(let i=1;i<=5;i++){
      const t=i/7,s=.696+rng()*.964
      p.save();p.translate(x+bend*(1.19*t*t-.19*t),y-h*t)
      p.scale((i%2?1:-1)*s,s);p.rotate(rng()*.9-.71)
      stroke(p,'M0 0Q11 -44 98 -34Q48 10 0 0Z','#2c543e',2,i%2?'#738b43':'#447e4c')
      stroke(p,'M2 -2L85 -30','#b1b95b',2)
      p.restore()
    }
    if(j%4===1){
      for(let n=0;n<64;n++)dot(p,x+bend+(rng()-.5)*(17+n),y-h+n*1.717,3+rng()*5,
        n%3?'#edb61f':'#af622c')
    }else blossom(p,x+bend,y-h,.674+rng()*.936,['#ece9d2','#b587c1','#8c5894','#e57732'][j%4])
  }
  for(let j=0;j<16;j++){
    const x=458+rng()*811,y=21+rng()*196
    p.save();p.translate(x,y);p.rotate(rng()*3.1-1.55)
    for(let n=-5;n<=5;n++){
      stroke(p,'M0 0L'+(n*4)+' -21','#7c7e6b',1.83)
      dot(p,n*4,-21,2.67,'#bcc4aa')
    }
    stroke(p,'M0 0L3 21','#68482c',2.6)
    p.restore()
  }
}

function curtain(p:Ctx,w:number,h:number){
  const green='#26563b',red='#ae2719',light='#f6e3bf'
  p.save()
  const fold='M90 -1H1537V827H1372C1266 522 1103 510 899 420C635 289 254 304 90 -1Z'
  p.clip(new Path2D(fold))
  p.fillStyle='#e8d8ad';p.fillRect(0,0,w,h)
  for(let i=-1;i<5;i++)for(let j=0;j<10;j++){
    p.save();p.translate(j*177+(i%2)*89,84+i*194)
    stroke(p,'M-91 0Q-51 -33 0 -96Q45 -41 91 0Q39 28 0 99Q-48 31 -91 0Z',green,6,light)
    for(const k of [-1,1]){
      p.save();p.scale(k,1)
      stroke(p,'M0 76Q-7 30 46 -3Q10 -7 12 -38Q4 -14 0 76Z',green,3,'#6e874d')
      stroke(p,'M13 33Q48 36 57 7Q27 -6 13 33Z',green,3,'#457447')
      stroke(p,'M0 -63Q27 -55 35 -18Q4 -12 0 -63Z',red,2,red)
      p.restore()
    }
    if((i+j)%3===0)bird(p,6,3,.538,-.121)
    p.restore()
  }
  p.restore()
  stroke(p,'M90 0C254 304 635 289 899 420C1103 510 1266 522 1372 827Q1244 571 886 464C612 351 244 340 90 0Z','#9a9a91',4,'#c1c5bf')
  stroke(p,'M90 0C336 354 723 220 964 370Q884 357 800 426C522 300 233 314 90 0Z','#808e82',4,'#f2f3ed')
  bird(p,1279,287,1.294,-.218)
  bird(p,1119,167,.91,-.351)
  bird(p,1479,420,.557,-.693)
}

export function stairArt(state:Layout,b:Batch){
  const id=state.main.id,j=id==='D33',m=id!=='D37',h=state.main.axis.h
  const key=plate(b,j?'avenue-j-bird':m?'avenue-m-hare':'avenue-u-seeds',1536,832,(p,w,h)=>{
    p.fillStyle=eggshell;p.fillRect(0,0,w,h)
    if(j)curtain(p,w,h)
    else if(m){
      hare(p,1097,301)
      bird(p,727,174,.944,-.452)
      bird(p,1464,397,.57,-.584)
      bird(p,499,107,.674,.265)
    }else garden(p)
    p.save()
    if(m){p.translate(w,0);p.scale(-1,1)}
    stroke(p,'M-4 722L683 303L853 303L1536 -115V838H-4Z',blue,7,blue)
    stroke(p,'M-4 707L683 288L853 288L1536 -130','#29567a',6)
    p.restore()
    joints(p,w,h,21.333,1.87)
    const rng=random(m?678:751)
    p.fillStyle='#fff8ce35'
    for(let i=0;i<7417;i++){
      const x=rng()*w,y=rng()*h
      p.fillRect(x,y,2+rng()*6,2+rng()*5)
    }
  })
  const d=j?-3.055:m?14.079:-16.345,x=-10.843,w=j?10.164:10.732
  // The back of the original stair recess closes the space alongside
  // the upper half of the flight. Keep the inner handrail free.
  b.box('cement',d,x-.113,h/2,.19,h,w+.029,0xb5ab98)
  state.blocks.push(box(ground,d-w/2,d+w/2,x-.232,x))
  facing(b,d,x,1).sign(key,0,0,h/2,w,h,-1,true)
}

function walkers(p:Ctx,w:number,h:number){
  const line='#f5f0db'
  p.fillStyle='#164071';p.fillRect(0,0,w,h)
  p.lineJoin='round';p.lineCap='round'
  for(let j=0;j<7;j++){
    const x=112+j*202
    p.save();p.translate(x,151)
    p.scale(j%4===2?-1:1,1)
    const dy=18*Math.sin(j*1.412)
    dot(p,9,-84+dy,19,line)
    dot(p,9,-84+dy,13,blue)
    p.translate(0,dy)
    stroke(p,'M-12 -57L17 -56L30 -20L66 -40L75 -31L20 2L7 -20L5 9L51 46L73 100L52 101L21 56L-13 36L-72 94L-95 95L-49 32L-25 11L-29 -18L-74 11L-77 -3Z',line,6)
    if(j%3===0){
      stroke(p,'M-61 -83H-27V-42H-61ZM-54 -74H-34M-54 -64H-34M-53 -34L-57 -27M-35 -34L-31 -27',line,5)
    }else if(j%3===1){
      dot(p,-58,-66,17,line);dot(p,-58,-66,11,blue)
      for(let i=0;i<8;i++)dot(p,-58+27*Math.cos(i*PI/4),-66+27*Math.sin(i*PI/4),3.37,line)
    }else stroke(p,'M-72 -51Q-53 -109 -21 -51ZM-48 -51L-55 -28M-74 -21Q-63 -31 -54 -21T-34 -21',line,5)
    p.restore()
    if(j%2)borders(p,x-103,h)
  }
  p.fillStyle=line
  for(const y of [12,h-12])p.fillRect(0,y,w,5)
  function borders(c:Ctx,x:number,h:number){
    c.fillStyle='#0d284e';c.fillRect(x-1,0,3,h)
  }
}

export function kingsEnamel(b:Batch,d:number,x:number,w:number){
  const key=plate(b,'kings-enamel-pedestrians',1440,292,walkers),k=Math.sign(x)
  b.box('column',d,x-k*.053,1.547,.106,1.524,w+.115,0x696459)
  facing(b,d,x-k*.115,1).sign(key,0,0,1.546,w,1.452,k,true)
}
