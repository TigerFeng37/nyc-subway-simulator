// Original tesserae patterns for the long transfer between the IND and
// Flushing lines. A cutaway of roots, stone and pipes below the park.
import {PlaneGeometry} from 'three'
import {HALF,random,type Batch} from './geometry.ts'
import type {Layout,Axis} from './hub-plan.ts'
import {local,position} from './hub-plan.ts'
import {blade,run} from './hub-room.ts'
import {plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {registerSharedGallery} from './union-gallery-layout.ts'

const plane=new PlaneGeometry(1,1)
function roots(b:Batch,index:number){
  return plate(b,'bryant-stone-'+index,1792,464,(p,w,h)=>{
    const rng=random(9017+index*818),unit=7
    p.fillStyle='#cec7b7';p.fillRect(0,0,w,h)
    const colors=['#595651','#303437','#464547','#68645e','#8f8678','#424445']
    for(let i=0;i<110;i++){
      const u=w*rng(),y=h*(.69+.29*rng()),size=rng()*136+15
      p.fillStyle=colors[i%colors.length]
      p.beginPath()
      p.moveTo(u-size,h)
      for(let j=-4;j<=4;j++)p.lineTo(u+size*.25*j,y+(Math.abs(j)-2)*14+rng()*23)
      p.lineTo(u+size,h);p.fill()
    }
    const twig=(x:number,y:number,length:number,angle:number,thick:number,level:number)=>{
      p.strokeStyle=level>2?'#59422c':'#76614b'
      p.lineWidth=thick
      p.beginPath();p.moveTo(x,y)
      for(let j=0;j<8;j++){
        angle+=(rng()-.5)*.435
        x+=length*Math.sin(angle)/8;y+=length*Math.cos(angle)/8
        p.lineTo(x,y)
      }
      p.stroke()
      if(level>0){
        twig(x,y,length*.73,angle-rng()*.877,thick*.69,level-1)
        twig(x,y,length*.825,angle+rng()*.926,thick*.65,level-1)
      }
    }
    for(let i=0;i<13;i++)twig(w*rng(),0,rng()*84+40,(rng()-.5)*1.32,5+rng()*15,4)
    for(let j=0;j<2;j++){
      const v=h*(.515+j*.108)
      for(const [y,t,c] of [[0,32,'#2a2b28'],[-3,24,'#716657'],[-8,8,'#bfafa0']] as const){
        p.fillStyle=c;p.fillRect(0,v+y-t/2,w,t)
      }
      for(let x=61+98*j;x<w;x+=397){
        p.fillStyle='#413c33';p.fillRect(x,v-24,34,48)
        p.fillStyle='#7d7367';p.fillRect(x+3,v-22,28,27)
      }
    }
    for(let j=0;j<h;j+=unit)for(let i=0;i<w;i+=unit){
      p.fillStyle=rng()>.5?'#fff4d8':'#342e21'
      p.globalAlpha=rng()*.195
      p.fillRect(i,j,unit,unit)
      p.fillStyle='#161613';p.globalAlpha=.29
      p.fillRect(i,j,unit,.9);p.fillRect(i,j,.87,unit)
    }
    p.globalAlpha=1
  })
}

export function parkWall(state:Layout,b:Batch,axis:Axis,a:number,z:number,width:number,to:number,y:number){
  const slope=(to-axis.h)/(z-a),angle=Math.atan(slope)
  const n=11,step=(z-a)/n
  run(state,b,axis,()=>{
    const h=(d:number)=>slope*(d-a)
    for(const s of [-1,1]){
      const edge=s*(width/2-.041)
      for(let i=0;i<n;i++){
        const d=a+(i+.5)*step
        b.place(plane,roots(b,(i+(s>0?1:0))%4),d,edge,h(d)+1.427,
          step/Math.cos(angle)-.017,2.182,1,0xfbf8ed,-s*HALF,0,-s*angle)
        b.box('steel',d-step/2,edge-s*.009,h(d-step/2)+1.43,.068,2.22,.043,0x545044)
      }
      for(const level of [.313,2.532]){
        b.rod('steel',b.coord(a,edge,level),b.coord(z,edge,h(z)+level),.026,0x928678)
      }
    }
  })
  b.onRail(d=>{
    const p=state.frame(axis,d)
    p.y+=slope*(d-a)
    return p
  },()=>{
    for(const d of [a+8.86,(a+z)/2,z-6.91])
      blade(b,d,0,y,2.441,connector(b,'to-724'),connector(b,'to-D16'))
  })
}

export function closedEntrance(state:Layout,b:Batch,axis:Axis,d:number,x:number,y:number){
  run(state,b,axis,()=>{
    b.box('column',d,x+.041,y/2,.089,y,5.885,0x5c5550)
    for(let i=0;i<34;i++)b.box('steel',d,x+.108,.048+.079*i,.073,.057,5.716,
      i%3?0x797671:0x84807a)
    for(const u of [-2.865,0,2.865])b.box('column',d+u,x+.116,y/2,.136,y,.152,0x393934)
    b.face(wayfinding(b,'No Entry'),d-1.416,x+.22,1.63,1.29,.236,HALF)
  })
}

// The corresponding Times Square scene contains the full length of
// this corridor. Offer its service at the stairheads and the west end.
export function passageEnd(state:Layout,b:Batch,axis:Axis,z:number){
  run(state,b,axis,()=>{
    const key=connector(b,'to-902')
    for(const d of [1.185,10.331])blade(b,d,0,3.017,2.59,key,connector(b,'to-D16'))
    b.box('column',z-.104,0,1.328,2.934,2.66,.158,0x434748)
    for(const s of [-1,1]){
      b.box('steel',z-.211,s*.696,1.015,1.345,2.028,.128,0x646b68)
      b.box('chrome',z-.313,s*.711,.994,1.213,.087,.053,0xd7d6cf)
    }
    b.face(key,z-.197,0,2.342,2.501,.41,0)
  })
  const {axis:q,batch}=state.lines.get('D16')!
  const a=local(q,position(axis,z-2.71,-1.54)),t=local(q,position(axis,z,1.54))
  registerSharedGallery(batch,a.height,[],[],[],[{a:Math.min(a.d,t.d),z:Math.max(a.d,t.d),
    l:Math.min(a.x,t.x),r:Math.max(a.x,t.x),height:a.height,station:'to-902'}])
}
