// The north end of the Manhattan-bound platform looks into a single
// IRT local bore. There is no switch or passenger connection there.
import {type Batch,HALF,random} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {plate} from './union-signs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {railsAt} from './way.ts'
import {directions} from './outdoor-members.ts'
import {irtX,irtY} from './brighton-seventh-irt.ts'
import {blue,floor,open,shut,gap,flight} from './brighton-seventh-plan.ts'

const jamb=85.442,end=90.233,h=3.61
const navy=0x193765,brown=0x714526

function tablet(b:Batch,small:boolean){
  return plate(b,small?'seventh-numeral':'seventh-full',small?178:944,178,(c,w,h)=>{
    const rand=random(719)
    function inset(u:number,color:string){
      c.fillStyle=color;c.fillRect(u,u,w-2*u,h-2*u)
    }
    inset(0,'#452d23');inset(6,'#c8963b');inset(15,'#eac383')
    inset(19,'#673d24');inset(23,'#122749');inset(28,'#1e4271')
    c.fillStyle='#fffbeb';c.textAlign='center'
    if(small){
      c.font='bold 127px Georgia, serif'
      c.fillText('7',w/2,131)
    }else{
      c.font='bold 118px Georgia, serif'
      c.fillText('7',101,130)
      c.font='bold 59px Georgia, serif'
      c.fillText('TH',179,93)
      c.fillRect(139,105,81,6)
      c.font='bold 118px Georgia, serif'
      for(const [i,l] of [...'AVENUE'].entries())c.fillText(l,306+105*i,130,99)
    }
    for(let j=0;j<h;j+=7)for(let i=0;i<w;i+=7){
      c.fillStyle='rgba(26,15,9,'+(.132+.228*rand())+')'
      c.fillRect(i,j,7,.837);c.fillRect(i,j,.798,7)
      c.fillStyle='rgba(255,239,211,'+(.174*rand())+')'
      c.fillRect(i+.8,j+.8,6,6)
    }
  })
}

function tiles(b:Batch,a:number,z:number,x:number,k:number){
  const d=(a+z)/2
  b.sweep(porcelain(b),a,z,[[x,0,.735],[x,1.134,1.055],[x,2.801,.974],[x,h,.68]],0xf8f6ef,1.8288)
  b.box('liner',d,x-k*.035,.197,.119,.414,z-a,0x8b806f)
  for(const [height,tone,size] of [[.413,brown,.047],[2.36,brown,.048],[2.42,navy,.092],
    [2.606,0xd4a342,.275],[2.786,blue,.086],[2.859,brown,.064],[2.913,0xddb467,.044]])
    b.box('paint',d,x-k*.021,height,.049,size,z-a,tone)
  for(let u=a+.155;u<z-.056;u+=.155)
    b.box('cement',u,x-k*.047,2.622,.006,.401,.009,0x745535)
  for(let i=-10;i<=10;i++){
    const u=i*9.144
    if(u-.434<a||u+.434>z)continue
    const face=(key:string,at:number,y:number,w:number,h:number)=>{
      b.box('cement',at,x-k*.037,y,.093,h+.031,w+.028,0xa57850)
      b.face(key,at,x-k*.087,y,w,h,-k*HALF)
    }
    face(tablet(b,true),u,2.613,.584,.584)
    const v=u+4.572
    if(v+1.851>z||Math.min(Math.abs(v-open),Math.abs(v-shut))<gap+flight+1.81)continue
    if(i%2===0)face(tablet(b,false),v,1.69,3.255,.613)
    else for(const s of directions){
      const p=v+s*.751
      b.box('column',p,x-k*.049,1.343,.097,1.46,1.45,0x312f2a)
      b.box('steel',p,x-k*.106,1.343,.024,1.441,1.42,0x8c887d)
      b.face('ad'+Math.abs((i+s+1)%4),p,x-k*.122,1.343,1.378,1.399,-k*HALF)
    }
  }
}

function local(b:Batch,wall:number){
  const a=56.7,z=123.6,q=(jamb+end)/2
  b.grade(irtY,()=>{
    railsAt(b,a,z,false,false,false,irtX,1)
    b.sweep('bed',a,z,[[8.621,-.389],[13.026,-.389]],0x403a34)
    b.sweep('liner',a,z,[[8.621,4.641],[13.026,4.641],[13.026,-.389]],0x61584e)
    for(const [v,t] of [[a,jamb],[end,z]])b.sweep('liner',v,t,[[8.63,-.389],[8.63,4.641]],0x584e42)
    for(const d of [a,z])b.box('rubber',d,10.874,2.11,4.511,5.178,.112,0x0b0907)
    for(const y of [.592,.733,1.174,1.308,2.653])b.pipe('rubber',a,z,12.911,y,.046,0x282422)
    for(let i=-10;i<=10;i++){
      const d=q+3.048*i
      b.box('column',d,10.801,4.557,4.656,.202,.214,0x54493f)
      b.box('column',d,12.859,2.099,.211,4.813,.228,0x504336)
      if(i%3===0){
        b.box('steel',d,12.558,3.066,.326,.351,.341,0x54483b)
        b.pole('lamp',d,12.537,2.852,.129,.247,0xffda98)
      }
    }
  })
  b.box('liner',q,wall+.167,2.531,.401,2.173,end-jamb,0x757166)
  b.box('liner',q,wall+.148,-1.757,.357,3.548,end-jamb,0x5e564d)
  for(const d of [jamb,end]){
    b.box('column',d,wall+.668,.131,1.465,6.841,.149,0x4d4640)
    b.box('column',d,wall,1.813,.176,3.622,.271,0x534a40)
  }
  for(const y of [.157,.636,1.162,1.407])
    b.box('column',q,wall-.061,y,.067,.063,end-jamb,0x3b3633)
  for(let i=0;i<32;i++)b.box('column',jamb+(i+.5)*(end-jamb)/32,wall-.062,.724,.044,1.433,i%8?.023:.077,0x34302d)
}

export function seventhPlatform(state:Layout,b:Batch){
  run(state,b,floor,()=>{
    for(const ctx of state.main.ctx){
      const {deck,north}=ctx,k=deck.uptown?1:-1
      const x=north*((deck.inward>0?deck.right:deck.left)-state.main.axis.x)
      const half=(deck.z-deck.a)/2
      if(k<0)tiles(b,-half,half,x,k)
      else{
        tiles(b,-half,jamb,x,k)
        tiles(b,end,half,x,k)
        local(b,x)
      }
    }
  })
}
