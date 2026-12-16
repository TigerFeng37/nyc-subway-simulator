// Four separate control areas under Smith Street. Gowanus FEIS figure
// 14-23 and the text on page 14-49 distinguish all four turnstile rows.
import {HALF,PI,type Batch} from './geometry.ts'
import {enamel,label,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {booth} from './atlas-stack-gates.ts'
import {accessibility} from './nyc-sign-graphics.ts'
import {ticketMachine} from './verdi-gates.ts'
import {helpPoint} from './nyc-furniture.ts'
export {ticketMachine}
import type {BayContext} from './nyc-bay.ts'

const iron=0x30423c,steel=0xa6a7a2,ink=0x191d1e
const rotary=1.422,waist=.897

function screen(b:Batch,d:number,x:number,s:number){
  const key=plate(b,'bergen-tap',126,168,(p,w,h)=>{
    p.fillStyle='#141e22';p.fillRect(0,0,w,h)
    label(p,'OMNY',63,25,28,105,'#fff','center')
    p.strokeStyle='#77d4af';p.lineWidth=4
    for(let i=0;i<4;i++){
      p.beginPath();p.arc(36,79,12+i*12,-.66,.66);p.stroke()
    }
    label(p,'Tap here',63,139,20,103,'#ecfaf7','center')
  })
  b.box('rubber',d,x,1.118,.126,.241,.183,ink)
  b.face(key,d,x+s*.067,1.118,.151,.201,s*HALF)
  b.box('light',d,x+s*.067,1.234,.013,.012,.142,0x81dfc5)
}

export function fence(b:Batch,a:number,z:number,x:number,s:number,door=false){
  if(z-a<.055)return
  const w=z-a,n=Math.ceil(w/.127),d=(a+z)/2
  for(let i=0;i<=n;i++){
    const heavy=i%9===0||i===n
    b.box('column',a+i*w/n,x,1.338,heavy?.074:.031,2.676,heavy?.073:.029,iron)
  }
  for(const y of [.113,.382,2.172,2.611])b.box('column',d,x,y,.069,.058,w,iron)
  if(!door)return
  const key=plate(b,'bergen-emergency',520,113,(p,w,h)=>{
    p.fillStyle='#c03024';p.fillRect(0,0,w,h)
    label(p,'Emergency Exit',w/2,h/2,62,w-34,'#fff','center')
  })
  b.box('steel',d,x-s*.073,1.072,.092,.112,w*.87,steel)
  b.box('column',d,x,1.797,.136,.246,w*.923,iron)
  b.face(key,d,x-s*.077,1.797,w*.883,.231,-s*HALF)
}

export function autoGate(b:Batch,d:number,x:number,s:number,open=false){
  const sign=plate(b,'culver-autogate',462,129,(p,w,h)=>{
    p.fillStyle='#203880';p.fillRect(0,0,w,h)
    accessibility(p,57,64,43)
    label(p,'AutoGate',121,68,73,w-141)
  })
  const h=open?2.361:1.614
  if(open){
    for(const k of [-1,1])b.box('column',d+k*.597,x,1.25,.106,2.5,.089,ink)
    b.box('steel',d+.493,x+s*.58,1.012,1.166,.817,.062,steel)
  }else{
    fence(b,d-.643,d+.643,x,s)
    b.box('steel',d,x,1.012,.083,.817,1.231,steel)
  }
  b.box('column',d,x,h,.136,.278,.946,ink)
  for(const k of [-1,1]){
    b.face(sign,d,x+k*.078,h,.908,.253,k*HALF)
    const u=d+k*.546
    b.box('steel',u,x+k*.108,.493,.174,.986,.146,steel)
    screen(b,u,x+k*.164,k)
  }
}

// Only the two-way cages have a reader on the street side of the gate.
export function cage(b:Batch,d:number,x:number,s:number,out:boolean){
  const w=rotary
  for(const k of [-1,1]){
    const v=d+k*(w/2-.052)
    b.box('steel',v,x,1.108,1.338,2.216,.098,steel)
    b.box('column',v,x-s*.662,1.144,.052,2.206,.081,iron)
  }
  b.box('steel',d,x,2.268,1.432,.219,w,steel)
  b.pole('steel',d,x,1.091,.064,2.179,steel)
  for(let j=0;j<11;j++){
    const y=.124+j*.185
    for(let k=0;k<3;k++){
      const t=PI*2*k/3+.171
      b.rod('chrome',b.coord(d,x,y),b.coord(d+.589*Math.cos(t),x+.589*Math.sin(t),y),.026,steel)
    }
    b.box('steel',d-.371,x,y+.085,.059,.046,.549,steel)
  }
  const key=plate(b,out?'bergen-hxt':'bergen-heet',444,80,(p,w,h)=>{
    enamel(p,w,h)
    label(p,out?'Exit only':'Entry and exit',w/2,46,51,404,'#fff','center')
  })
  b.face(key,d,x-s*.722,2.267,1.127,.199,-s*HALF)
  if(!out)screen(b,d+.588,x+s*.711,s)
}

export function turnstiles(b:Batch,d:number,x:number,s:number,count:number){
  for(let i=0;i<=count;i++){
    const q=d+i*waist
    b.box('steel',q,x,.494,1.412,.969,.246,0x858883)
    b.box('chrome',q,x,.984,1.432,.077,.259,steel)
    b.box('column',q,x-s*.714,.792,.049,.245,.186,ink)
    b.box('light',q,x-s*.742,.792,.014,.071,.081,0x46ac91)
    if(i===count)continue
    screen(b,q,x+s*.551,s)
    b.box('rubber',q+.133,x,.744,.329,.307,.167,ink)
    for(let j=0;j<3;j++){
      const a=j*2*PI/3
      b.rod('chrome',b.coord(q+.17,x,.749),b.coord(q+.537+.212*Math.cos(a),
        x+.349*Math.sin(a),.547+.265*Math.cos(a)),.023,steel)
    }
  }
}

export function bergenControl(ctx:BayContext,b:Batch,d:number,w:number,x:number,north:boolean){
  const east=ctx.deck.uptown,s=east?1:-1
  const short=north?east?3:4:0
  const tall=north?east?0:2:east?3:2
  const left=d-w/2,right=d+w/2
  const span=(short?short*waist+.284:0)+tall*rotary
  const start=d-span/2,end=d+span/2
  const owner=north&&east
  const post=start-(owner?2.016:0)
  fence(b,left,post-1.268,x,s)
  fence(b,post-1.268,post,x,s,true)
  if(owner)booth({...ctx,b},(post+start)/2,x,-s,0,'N532')
  if(short)turnstiles(b,start+.142,x,s,short)
  for(let i=0;i<tall;i++)cage(b,end-(i+.5)*rotary,x,s,!north&&i===0)
  fence(b,end,right,x,s)
  if(owner||!north)helpPoint(b,right-.652,x-s*.307,0,s)
  const title='Exit '+(north?'Bergen':'Warren')+' St & Smith St'
  const y=2.673,u=x-s*.802
  b.box('column',d,u,y,.067,.439,2.587,ink)
  b.face(wayfinding(b,title),d,u-s*.039,y,2.552,.4,-s*HALF)
  b.face(wayfinding(b,east?'Manhattan & Queens':'Coney Island & Church Av','FG'),
    d,u+s*.039,y,2.552,.4,s*HALF)
  for(const k of [-1,1])b.box('steel',d+1.14*k,u,2.993,.027,.423,.032,0x454341)
}
