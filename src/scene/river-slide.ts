// 161 Street's other tile intervention is below the street. The ends of
// the displaced tablet follow two breaks in the wall. On the platforms,
// black recesses widen into a short row of folded porcelain seats.
import type {Wall} from './atlas-wall.ts'
import {random,type Batch} from './geometry.ts'
import {grout,panel} from './river-art.ts'
import {axis,type Axis} from './outdoor-frame.ts'
import {plate} from './union-signs.ts'
import type {Ctx} from './nyc-sign-graphics.ts'

const navy='#20202c',yellow='#e4ad39',ivory='#faf5eb'

function stone(p:Ctx,w:number,h:number){
  const rng=random(161)
  p.fillStyle='#272429';p.fillRect(0,0,w,h)
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
    const x=i*w/4,y=j*h/6
    const shadow=p.createLinearGradient(x,y,x+44,y+h/6)
    shadow.addColorStop(0,'#665e5b');shadow.addColorStop(.24,'#4d4d53')
    shadow.addColorStop(1,'#353336')
    p.fillStyle=shadow;p.fillRect(x+1,y+1,w/4-2,h/6-2)
  }
  for(let i=0;i<13500;i++){
    p.fillStyle=rng()<.48?'#f1e7cc18':'#09060924'
    p.fillRect(rng()*w,rng()*h,1+rng()*6,1+rng()*5)
  }
}

function text(p:Ctx,s:string,x:number,y:number,w:number){
  p.fillStyle='#af7336';p.fillRect(x,y,w,133)
  p.fillStyle=navy;p.fillRect(x+13,y+13,w-26,107)
  p.fillStyle=ivory;p.font='bold 90px Helvetica, Arial, sans-serif'
  p.textBaseline='middle';p.textAlign='center'
  p.fillText(s,x+w/2,y+73,w-35)
}

function chip(p:Ctx,w:number,h:number,left:boolean){
  p.fillStyle=ivory;p.fillRect(0,0,w,h)
  for(const y of [27,356]){
    p.fillStyle=navy;p.fillRect(0,y,w,69)
    p.fillStyle=yellow;p.fillRect(0,y+9,w,51)
  }
  p.fillStyle='#999184';p.fillRect(0,100,w,97)
  for(let i=0;i<9;i++){
    p.fillStyle='#4a4545';p.beginPath();p.arc(20+36*i,141,3,0,Math.PI*2);p.fill()
  }
  p.fillStyle='#d2ccc1'
  p.beginPath();p.moveTo(0,208);p.quadraticCurveTo(w*.58,108,w,208);p.lineTo(w,249);p.lineTo(0,249);p.fill()
  if(left)text(p,'16',w-151,h-114,163)
  else text(p,'T',-5,h-127,111)
  grout(p,w,h,28)
}

function fragment(b:Batch,key:string,left:boolean){
  return plate(b,'river-slide-'+key,302,588,(p,w,h)=>chip(p,w,h,left))
}

export function brokenTablet(a:Axis,gold:string){
  const {b,box,sign}=a
  const face=plate(b,'river-slide-schist',786,540,stone)
  const name=plate(b,'river-slide-name',536,133,(p,w,h)=>{
    text(p,'1ˢᵀ STREE',0,0,w);grout(p,w,h,22)
  })
  const white=plate(b,'river-slide-ivory',376,560,(p,w,h)=>{
    p.fillStyle=ivory;p.fillRect(0,0,w,h);grout(p,w,h,27)
  })
  box('cement',0,0,1.311,8.314,2.622,.064,0x75675d)
  box('granite',.046,0,.092,8.266,.184,.074,0x8c8276)
  for(const k of [-1,1]){
    sign(gold,.068,k*2.046,1.397,4.195,2.43,1)
    box('paint',.046,k*4.146,1.398,.051,2.456,.094,0x76502f)
  }
  panel(a,white,.119,[-3.498,.179],[3.463,.179],[3.463,2.627],[-3.498,2.627])
  panel(a,face,.142,[-2.347,.025],[2.026,.025],[2.886,2.61],[-2.963,2.61])
  panel(a,name,.189,[-1.054,2.113],[1.203,1.834],[1.268,2.337],[-.997,2.613],0x373234)
  panel(a,fragment(b,'left',true),.273,[-2.124,.023],[-.658,.023],[-1.319,2.622],[-2.88,2.622])
  panel(a,fragment(b,'right',false),.253,[.882,.021],[1.909,.021],[2.781,2.616],[1.136,2.616])
  for(const k of [-1,1]){
    box('steel',.509,k*1.73,2.503,3.332,.083,.19,0x91918a)
    box('lamp',.509,k*1.73,2.455,3.291,.045,.122,0xffebc7)
  }
}

export function foldedSeats(w:Wall,d:number){
  const {s,x,ctx:{b,f,blocks}}=w
  const p=b.coord(d,x,f)
  const a=axis(b,p,b.coord(d,x+s,f))
  const tiles=plate(b,'river-seat-tiles',256,240,(ctx,w,h)=>{
    ctx.fillStyle=ivory;ctx.fillRect(0,0,w,h);grout(ctx,w,h,64,'#75695884')
  })
  const black=0x1a191b,base=0x79716c
  const edge=x+s*.592
  blocks.push({a:d-2.161,z:d+2.161,l:Math.min(x,edge),r:Math.max(x,edge)})
  for(let i=-2;i<=2;i++){
    const u=i*.868
    panel(a,'rubber',.086,[u-.414,.068],[u+.414,.068],[u+.095,2.153],[u-.095,2.153],black,.009)
    panel(a,tiles,.124,[u-.284,.458],[u+.284,.458],[u+.171,1.056],[u-.171,1.056],black,.081)
    a.box('rubber',.32,u,.237,.571,.456,.514,black)
    a.box('cement',.585,u,.104,.51,.206,.043,base)
    a.box('paint',.589,u,.326,.525,.254,.035,0xe4dfd7)
    a.box('paint',.352,u,.463,.525,.039,.519,0xf7f2e6)
    for(let j=-1;j<=1;j++){
      a.box('paint',.609,u+j*.132,.336,.005,.24,.004,base)
      a.box('paint',.346,u+j*.132,.483,.005,.004,.51,base)
      a.box('paint',.349+j*.129,u,.484,.525,.004,.005,base)
    }
    a.box('paint',.609,u,.324,.525,.005,.004,base)
  }
}
