import {PI,type Batch} from './geometry.ts'
import {plate,label} from './union-signs.ts'
import {bullets} from './nyc-sign-graphics.ts'
import {dark,steel,light} from './hudson-yard-plan.ts'

// The same long, shallow headsigns occur at both mouths of each staircase.
export function destination(b:Batch,exit='',up=false){
  return plate(b,'hudson-blade-'+exit+'-'+up,1152,174,(p,w,h)=>{
    p.fillStyle='#12141a';p.fillRect(0,0,w,h)
    p.fillStyle='white';p.fillRect(0,3,w,3)
    p.save();p.translate(79,91);if(up)p.rotate(PI)
    p.beginPath()
    for(const [x,y] of [[-14,-57],[14,-57],[14,10],[39,-17],[57,2],[0,59],[-57,2],[-39,-17],[-14,10]])p.lineTo(x,y)
    p.fill();p.restore()
    if(exit){
      p.fillStyle='#b52b24';p.fillRect(154,9,214,h-11)
      label(p,'Exit',159,89,111,204)
      label(p,exit,392,92,75,w-408)
    }else{
      bullets(p,'7',239,90,62)
      label(p,'Times Sq, Grand Central',318,53,75,w-336)
      label(p,'& Queens',318,124,75,w-343)
    }
  })
}
export function blade(b:Batch,d:number,x:number,y:number,roof:number,w:number,
  k:number,front:string,back=front){
  const h=w*174/1152
  b.box('rubber',d,x,y,w+.02,h+.016,.114,0x191c21)
  for(const side of [-1,1]){
    b.face(side===k?front:back,d-side*.061,x,y,w,h,side>0?0:PI)
    b.box('column',d,x+side*w*.409,(roof+y)/2,.041,roof-y,.047,dark)
  }
}
export function liftFrame(b:Batch,d:number,x:number,y:number,roof:number,w:number,door:number,
  k:number,code:string,title:string){
  const key=plate(b,'hudson-lift-'+code+title,658,142,(p,a,h)=>{
    p.fillStyle='#15171b';p.fillRect(0,0,a,h)
    p.fillStyle='white';p.fillRect(0,2,a,3)
    p.fillStyle='#24629c';p.fillRect(6,18,83,91)
    p.strokeStyle='white';p.lineWidth=6
    p.beginPath();p.arc(43,73,21,.12,PI*1.45);p.stroke()
    p.beginPath();p.moveTo(42,42);p.lineTo(45,63);p.lineTo(64,63);p.lineTo(74,81);p.stroke()
    p.beginPath();p.arc(39,34,7,0,2*PI);p.fillStyle='white';p.fill()
    label(p,'Elevator to',104,44,56,373)
    label(p,title,104,102,59,a-114)
    label(p,code,a-9,32,31,131,'white','right')
  })
  const span=(w-door)*.5
  b.box('steel',d,x,y+(roof+2.19)/2,w,roof-2.19,.121,steel)
  for(const side of [-1,1]){
    const u=x+side*(door+span)/2
    b.box('steel',d,u,y+1.095,span,2.19,.13,steel)
    b.box('chrome',d+k*.076,x+side*(door/2+.051),y+1.096,.107,2.19,.052,0xe5e0d9)
    b.box('rubber',d+k*.101,u,y+1.157,.147,.317,.039,dark)
    b.box('steel',d+k*.134,u,y+1.18,.085,.103,.043,0xddd8c9)
    b.box('lamp',d+k*.158,u,y+1.186,.064,.037,.015,0xddeaa1)
  }
  b.box('rubber',d+k*.097,x,y+2.594,w-.112,.438,.094,dark)
  b.face(key,d+k*.151,x,y+2.59,w-.141,.419,k>0?PI:0)
  b.box('lamp',d+k*.079,x,y+2.236,door,.034,.158,light)
}
