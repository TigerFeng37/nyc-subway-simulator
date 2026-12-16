// Park Place. The ticket hall stands on a separate deck west of the
// railway. Three waist-high lanes and the open wide gate face the train.
import {SphereGeometry} from 'three'
import {HALF,type Batch} from './geometry.ts'
import {avenue,type Layout} from './hub-plan.ts'
import {block,box,room,run,side} from './hub-room.ts'
import {booth} from './atlas-stack-gates.ts'
import {controlEntry,exitSign,towardExit,label,plate} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {parkPlaceExits} from './prospect-ramp.ts'

const grid=avenue(0),ceiling=3.51,green=0x31554a,black=0x1d2826,gold=0xb39452
const a=-20.37,z=-3.87,l=-25.54,r=-9.98,exit=-14.96,gate=-14.36,throat=2.335
const globe=new SphereGeometry(.5,12,9)
function entrance(b:Batch,d:number,x:number,w:number,north:boolean){
  const k=north?1:-1
  for(const t of [-1,1]){
    const u=x+t*w/2
    b.box('column',d,u,1.71,.149,3.42,.142,green)
    for(const h of [.133,2.253,2.33,3.303])b.box('column',d,u,h,.22,.054,.204,green)
    b.box('column',d-k*.421,u-t*.043,1.116,.076,2.18,.828,green)
    b.box('glass',d-k*.421,u-t*.091,1.569,.032,1.065,.678,0x81a2a2)
    for(const h of [.146,1.014,2.148])b.box('steel',d-k*.421,u-t*.107,h,.036,.063,.796,gold)
  }
  const header=2.425
  b.box('glass',d,x,2.866,w,1.083,.038,0x81a2a2)
  for(let i=-3;i<=3;i++)b.box('column',d,x+w*i/7,2.931,.042,.986,.062,green)
  for(const h of [2.237,2.6,3.192,3.437])b.box('column',d,x,h,w,.071,.087,green)
  b.box('column',d,x,header,w,.349,.091,black)
  flushPanel(b,towardExit(b,north?'Prospect Pl':'Park Pl'),d,x,header,Math.min(2.376,w-.097),.328,-k*.049)
  flushPanel(b,controlEntry(b,'S'),d,x,header,Math.min(2.376,w-.097),.328,k*.049)
}

function fareLine(state:Layout,b:Batch){
  const p=.997
  const bars=(u:number,v:number)=>{
    block(state,box(grid,u,v,gate-.063,gate+.063))
    const n=Math.ceil((v-u)/.131)
    for(const y of [.086,.292,1.968,2.271])b.box('column',(u+v)/2,gate,y,.07,.052,v-u,green)
    for(let i=0;i<=n;i++){
      const d=u+(v-u)*i/n,rad=i%9===0||i===n?.042:.015
      b.pole('column',d,gate,1.12,rad,2.24,green)
      b.pole('column',d,gate,2.302,.028,.128,green)
      if(i%9===0)b.pole('chrome',d,gate,2.271,.065,.112,gold)
    }
  }
  bars(a,exit-1.678)
  const turn=-9.93
  bars(exit+3.161,turn)
  // Return the paid fence to the platform wall before the northern
  // door. Both the ramp and the Park Place stair land on the free side.
  block(state,box(grid,turn-.063,turn+.063,gate,r))
  for(const y of [.086,.292,1.968,2.271])b.box('column',turn,(gate+r)/2,y,r-gate,.052,.07,green)
  for(let i=0;i<=34;i++){
    const x=gate+(r-gate)*i/34
    b.pole('column',turn,x,1.12,i%9?.015:.042,2.24,green)
    b.pole('column',turn,x,2.302,.028,.128,green)
  }
  const reader=plate(b,'park-place-reader',105,123,(ctx,w,h)=>{
    ctx.fillStyle='#10191d';ctx.fillRect(0,0,w,h)
    label(ctx,'OMNY',53,22,25,90,'#eaf4f4','center')
    for(let i=1;i<5;i++){
      ctx.strokeStyle='#71f4d5';ctx.lineWidth=4
      ctx.beginPath();ctx.arc(26,63,i*10,-.68,.68);ctx.stroke()
    }
    label(ctx,'Tap here',53,109,18,88,'#eef1ed','center')
  })
  for(let j=0;j<4;j++){
    const d=exit+(j-1.5)*p
    block(state,box(grid,d-.105,d+.105,gate-.638,gate+.638))
    b.box('steel',d,gate,.537,1.213,.968,.215,0xa3a599)
    b.box('steel',d,gate,.1,1.314,.18,.232,0x686a64)
    b.box('steel',d,gate,1.027,1.314,.096,.226,0x7e847d)
    b.box('rubber',d,gate-.579,1.117,.151,.225,.181,black)
    b.face(reader,d,gate-.658,1.117,.157,.191,-HALF)
    b.box('light',d,gate-.661,1.202,.017,.013,.089,0x49d9bb)
    for(const k of [-1,1]){
      b.pole('chrome',d,gate+k*.588,1.417,.026,.784,0xb7b5aa)
      b.rod('chrome',b.coord(d,gate+k*.588,1.805),b.coord(d,gate+k*.469,1.944),.026,0xb7b5aa)
    }
    b.box('chrome',d,gate,1.943,.952,.051,.05,0xb7b5aa)
    if(j===3)continue
    for(let i=0;i<3;i++){
      const t=i*Math.PI*2/3
      b.rod('chrome',b.coord(d+.109,gate,.612),b.coord(d+.69,gate+.356*Math.sin(t),.61+.268*Math.cos(t)),.025,0xc1bfb6)
    }
  }
  // The swing gate is drawn open along the north pickets.
  const v=exit+3.08
  block(state,box(grid,v-.059,v+.061,gate-1.29,gate))
  for(const h of [.087,.261,1.843,2.027])b.box('column',v,gate-.639,h,1.278,.056,.063,green)
  for(let i=0;i<=11;i++)b.pole('column',v,gate-i*.116,1.017,i<1?.044:.016,2.034,green)
  b.box('paint',v-.071,gate-.639,1.072,1.15,.087,.1,0xe7ad31)
  b.box('column',exit,gate,2.548,.094,.424,3.329,black)
  b.face(exitSign(b,'Park Pl & Prospect Pl',10),exit,gate+.051,2.548,3.048,.393,HALF)
  b.face(controlEntry(b,'S','',10),exit,gate-.051,2.548,3.048,.393,-HALF)
  for(const t of [-1,1])b.box('column',exit+t*1.211,gate,3.086,.043,.861,.047,green)
}

function interior(state:Layout,b:Batch){
  booth({...state.main.ctx[0],b},-15.425,-22.85,1,0,'R411')
  block(state,box(grid,-16.393,-14.456,-23.672,-22.028))
  fareLine(state,b)
  entrance(b,a,-17.74,3.21,false)
  entrance(b,z,-11.12,2.012,true)
  for(const d of [a,z]){
    const x=d===a?-17.74:-11.12,t=d===a?1.605:1.006
    for(const [u,v] of [[l,x-t],[x+t,r]])if(v>u){
      for(const [h,H,c] of [[.35,.271,green],[.534,.074,0x904934],[2.712,.156,green],[3.135,.562,green]])
        b.box('paint',d,(u+v)/2,h,v-u,H,.08,c)
      for(let pos=u+.436;pos<v-.2;pos+=.778)
        b.box('paint',d,pos,3.131,.238,.238,.094,0xd5c393,0,0,.785)
    }
  }
  for(const [x,u,v] of [[l,a,z],[r,a,exit-throat],[r,exit+throat,z]]){
    for(const [h,H,c] of [[.35,.271,green],[.534,.074,0x904934],[2.712,.156,green],[3.135,.562,green]])
      b.box('paint',(u+v)/2,x,h,.08,H,v-u,c)
    for(let d=u+.436;d<v-.2;d+=.778)b.box('paint',d,x,3.131,.094,.238,.238,0xd5c393,0,.785)
  }
  for(let j=0;j<4;j++){
    const d=a+2.09+4.078*j
    b.box('column',d,(l+r)/2,ceiling-.057,r-l,.103,.124,0x748071)
    for(const x of [-23.657,-19.554,-16.278,-12.375]){
      b.pole('column',d,x,3.337,.022,.307,green)
      b.pole('column',d,x,3.125,.107,.125,green)
      b.pole('chrome',d,x,3.074,.125,.049,gold)
      b.place(globe,'lamp',d,x,2.922,.33,.35,.33,0xfff3cb)
    }
  }
}

export function placeHouse(state:Layout,b:Batch){
  const hall=box(grid,a,z,l,r),neck=box(grid,exit-throat,exit+throat,r,-6.292)
  room(state,b,hall,ceiling)
  room(state,b,neck,ceiling)
  state.rooms.push(box(grid,neck.a,neck.z,r-.576,-5.48))
  side(state,b,hall,-1,ceiling,[],green)
  side(state,b,hall,1,ceiling,[[neck.a,neck.z]],green)
  side(state,b,hall,-2,ceiling,[[-19.345,-16.135]],green)
  side(state,b,hall,2,ceiling,[[-12.126,-10.114]],green)
  for(const k of [-2,2])side(state,b,neck,k,ceiling,[],green)
  run(state,b,grid,()=>{
    b.box('cement',(a+z)/2,(l+r)/2,-.183,r-l+.12,.361,z-a+.12,0x958a70)
    b.box('cement',exit,(neck.r+r)/2,-.161,neck.r-r,.321,2*throat,0x958a70)
    b.box('column',(a+z)/2,(l+r)/2,ceiling+.109,r-l+.355,.217,z-a+.333,green)
    b.box('column',exit,(neck.r+r)/2,ceiling+.109,neck.r-r,.217,2*throat+.334,green)
    for(const x of [l+.673,-17.68,r-.601])for(let j=0;j<4;j++){
      const d=a+.569+j*5.106
      b.box('cement',d,x,-2.541,.648,4.612,.714,0x8b8373)
      b.box('cement',d,x,-.486,.951,.249,.959,0x877f6c)
    }
    interior(state,b)
  })
  return [{axis:grid,a:a+.649,z:z-.816,lanes:[-18.34,-19.61],spacing:13},...parkPlaceExits(state,b)]
}
