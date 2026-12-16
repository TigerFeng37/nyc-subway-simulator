// Original ceramic patterns. The two halls have different palettes and
// use different tile scales. Each sign reuses its own small mosaic atlas.
import {type Batch,PI,random} from './geometry.ts'
import {plate} from './union-signs.ts'
import type {Ctx} from './nyc-sign-graphics.ts'
import {facing} from './sheepshead-plan.ts'

const blue='#163e56',aqua='#558b90',gold='#bf9347',light='#f2e4c4'
export function stroke(p:Ctx,t:string,ink:string,w:number,fill?:string){
  const path=new Path2D(t)
  if(fill){p.fillStyle=fill;p.fill(path)}
  p.strokeStyle=ink;p.lineWidth=w;p.stroke(path)
}
export function joints(p:Ctx,w:number,h:number,pitch:number,ratio=1){
  const rng=random(w*3+h)
  for(let y=0;y<h;y+=pitch)for(let x=0;x<w;x+=pitch*ratio){
    p.fillStyle=rng()<.5?'#f6e5c01a':'#232a2212'
    p.fillRect(x,y,pitch*ratio,pitch)
    p.strokeStyle='#634a3168';p.lineWidth=.91;p.strokeRect(x,y,pitch*ratio,pitch)
    p.fillStyle='#ffffff48';p.fillRect(x+1,y+1,1,pitch-2)
  }
}

export function canopyShadow(b:Batch){
  // A fractured, leaf-shadow gradient climbs the west stair. The
  // bay narrows as the platform slab comes into view.
  const key=plate(b,'neck-road-leaves',1472,512,(p,w,h)=>{
    const rng=random(229),g=p.createLinearGradient(0,0,w,h)
    g.addColorStop(0,'#bcbdb5');g.addColorStop(.39,'#fffbce')
    g.addColorStop(.72,'#f5edd1');g.addColorStop(1,'#c8cdc1')
    p.fillStyle=g;p.fillRect(0,0,w,h)
    p.fillStyle='#8e969577';p.fill(new Path2D('M0 0L514 0 0 431ZM1159 512L1472 208V512Z'))
    for(let j=0;j<11;j++){
      const x0=j*158,y0=rng()*211-221
      p.save();p.translate(x0,y0)
      p.rotate((rng()-.5)*1.18)
      stroke(p,'M-50 -37Q18 58 13 174L-23 298M13 168L114 279','#85897780',11)
      for(let i=0;i<49;i++){
        p.save();p.translate(rng()*260-111,rng()*333)
        p.rotate(rng()*PI)
        p.fillStyle=i%2?'#96a18a7b':'#72836a67'
        p.fill(new Path2D('M-22 -1Q7 -27 25 1Q-4 18 -22 -1Z'))
        p.restore()
      }
      p.restore()
    }
    joints(p,w,h,19,1.76)
    for(let i=0;i<1600;i++){
      const x=rng()*w,y=rng()*h
      const theta=rng()*PI
      const dx=Math.cos(theta)*19,dy=Math.sin(theta)*19
      p.beginPath();p.moveTo(x,y);p.lineTo(x+dx,y+dy);p.lineTo(x+dx*.63,y+dy-8)
      p.strokeStyle='#5e635e4c';p.stroke()
    }
  })
  facing(b,-9.115,-10.851,1).sign(key,0,0,3.746,10.728,3.538,-1,true)
}

function shell(p:Ctx,x:number,y:number,s:number){
  p.save();p.translate(x,y);p.scale(s,s)
  stroke(p,'M-8 38C-17 20 -73 -8 -37 -31Q-19 -47 -9 -40Q0 -52 10 -40Q33 -48 36 -29Q67 -9 10 38Z',blue,5,light)
  for(let i=-3;i<=3;i++){
    const angle=i*.266
    stroke(p,'M0 35L'+Math.sin(angle)*51+' '+(36-76*Math.cos(angle)),gold,4)
  }
  stroke(p,'M-8 34L-14 40L14 40L8 34Z',blue,3,aqua)
  p.restore()
}

export function band(b:Batch,start:number,end:number,x:number,y:number){
  const key=plate(b,'sheep-shell-band',656,144,(p,w,h)=>{
    p.fillStyle='#ebe0cb';p.fillRect(0,0,w,h)
    for(let j=0;j<4;j++){
      const u=j*w/4
      p.save();p.translate(u+82,72)
      stroke(p,'M-82 0L0 -61L82 0L0 61Z',gold,6,j%2?'#4b7786':'#92a483')
      if(j%2)shell(p,0,0,.944)
      else{
        stroke(p,'M-49 -27L-25 -7Q19 -39 55 0Q22 39 -25 7L-49 27L-39 0Z',blue,4,light)
        stroke(p,'M22 -19Q14 0 22 19M-6 -16L-3 16',gold,4)
        p.fillStyle=blue;p.fillRect(30,-6,6,7)
      }
      p.restore()
    }
    for(const v of [2,h-13]){
      p.fillStyle=gold;p.fillRect(0,v,w,11)
      for(let j=0;j<w;j+=31){p.fillStyle=blue;p.fillRect(j,v,11,11)}
    }
    joints(p,w,h,16)
  })
  const n=Math.max(1,Math.round((end-start)/1.844))
  const t=(end-start)/n,k=Math.sign(x)
  for(let j=0;j<n;j++){
    const u=start+(j+.5)*t
    facing(b,u,x-k*.038,1).sign(key,0,0,y,t+.004,.344,k,true)
  }
}

export function tablet(b:Batch,d:number,x:number,k:number){
  const text=x>0?'TO MANHATTAN':'TO CONEY ISLAND'
  const key=plate(b,'sheep-direction-'+text,960,170,(p,w,h)=>{
    p.fillStyle=blue;p.fillRect(0,0,w,h)
    for(const [n,color] of [[6,light],[11,gold],[22,light],[29,aqua]] as const){
      p.strokeStyle=color;p.lineWidth=5;p.strokeRect(n,n,w-2*n,h-2*n)
    }
    p.textAlign='center';p.textBaseline='middle'
    p.fillStyle=light;p.font='bold 77px Georgia, serif'
    p.fillText(text,w/2,h/2+5,w-184)
    for(const u of [67,892])shell(p,u,h/2,.648)
    joints(p,w,h,10)
  })
  const a=facing(b,d,x,k)
  a.box('cement',0,0,2.453,2.733,.542,.119,0xe0d2af)
  a.sign(key,.065,0,2.453,2.687,.483,1)
}

export function postcard(b:Batch,d:number,x:number,width:number,index:number,outside=false){
  const key=plate(b,'sheep-postcard-'+index,820,416,(p,w,h)=>{
    const rng=random(839+index)
    const g=p.createLinearGradient(0,0,0,h)
    g.addColorStop(0,['#9dcecd','#a8d2e8','#d4ad96','#eaad87'][index])
    g.addColorStop(.555,'#f7e1af')
    g.addColorStop(.56,'#529599');g.addColorStop(.867,'#226385')
    g.addColorStop(1,'#163959')
    p.fillStyle=g;p.fillRect(0,0,w,h)
    for(let i=0;i<330;i++){
      const y=234+148*rng()
      p.fillStyle=i%2?'#c8ead68e':'#21527777'
      p.fillRect(w*rng(),y,rng()*52+6,4.5*rng())
    }
    p.fillStyle='#fbdf79';p.beginPath()
    p.arc(536+index*38,133,49,0,2*PI);p.fill()
    for(let j=0;j<6;j++){
      const u=151*rng()+416
      const v=96*rng()+74
      stroke(p,'M'+u+' '+v+'q11 -4 19 8q6 -12 21 -11',blue,3)
    }
    if(index===2){
      for(let i=0;i<3;i++){
        p.save();p.translate(183+234*i,187+61*(i%2));p.rotate(.14*i)
        stroke(p,'M-93 -49L-59 -29Q11 -98 98 -6Q54 78 -59 16L-109 47L-82 0Z',blue,9,i===1?'#d78855':'#ffe5af')
        stroke(p,'M67 -10L72 -17M25 -45Q7 -1 27 40M0 -50Q-21 -34 -12 32M-32 -38Q-51 -10 -42 17',blue,11)
        p.restore()
      }
    }else{
      for(let n=0;n<7;n++){
        const x=414+48*n,y=176+rng()*40
        p.fillStyle=n%2?'#b1674e':'#be8d69';p.fillRect(x,y,49,232-y)
        p.fillStyle=blue;p.fill(new Path2D('M'+x+' '+y+'l23 -24l26 24Z'))
        p.fillStyle=light;p.fillRect(x+13,y+9,8,16)
      }
      p.save();p.translate(94+43*index,16)
      stroke(p,'M24 285Q175 313 388 272L337 338L83 331Z',blue,9,'#a3462c')
      stroke(p,'M188 302V31',blue,7)
      stroke(p,'M177 43L34 246L178 264Z',blue,7,light)
      stroke(p,'M200 48Q316 117 352 265L200 229Z',blue,6,'#f1c85a')
      stroke(p,'M10 333Q71 356 209 343Q328 316 412 336',light,8)
      p.restore()
    }
    for(const [n,s] of [[7,blue],[18,gold],[28,light],[35,blue]] as const){
      p.strokeStyle=s;p.lineWidth=10;p.strokeRect(n,n,w-2*n,h-2*n)
    }
    joints(p,w,h,20)
  })
  const a=facing(b,d,x,1)
  const sign=outside?-1:Math.sign(x)
  if(outside){
    a.box('steel',0,0,1.427,width+.081,width*.507+.079,.124,0x9f997e)
    a.sign(key,-.073,0,1.427,width,width*.507,-1)
  }else{
    a.box('steel',0,sign*.057,1.359,.119,width*.507+.11,width+.09,0xb2a881)
    a.sign(key,0,sign*.127,1.359,width,width*.507,sign,true)
  }
}
