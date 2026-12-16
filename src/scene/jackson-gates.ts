// Conduent 3D fare gates in the Roosevelt Av bus-terminal entrance.
// The two broad access lanes, separate emergency gate and two ranks of
// narrow leaves sit behind a common black steel return at street level.
import {type Batch,HALF} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {at,box,room,run,strip,wall} from './hub-room.ts'
import {spanFlight} from './hub-paid.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {gateArrow,plate,label,accessibility} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {panel} from './mixed-station.ts'
import {q,high,low,curb} from './jackson-lifts.ts'

const steel=0x889799,green=0x274841,rim=0x122723,black=0x161e21
const x=-21.723,metal=0xadbbb9,light=0x5cffbe
const axis={...q,h:curb.h}
const from=17.793,to=from+stairRun(high-axis.h),up=-9.872
export const terminalStair=box(axis,from,to,up-1.22,up+1.22)
export const door=[16.962,26.661]

function bank(b:Batch,start:number,n:number,pitch:number){
  const end=start+n*pitch,mid=(start+end)/2
  const exit=plate(b,'jackson-roosevelt',1776,246,(p,w,h)=>{
    p.fillStyle='#090d0e';p.fillRect(0,0,w,h)
    p.fillStyle='#bd2125';p.fillRect(0,12,216,113)
    label(p,'Exit',9,74,113,192)
    label(p,'Roosevelt Av & Broadway',242,75,97,1091)
    label(p,'Q47 Q32 Q33 Q49 Q53',1387,75,65,375)
    p.fillStyle='#2c5881';p.fillRect(1033,135,743,101)
    label(p,'Q70 LaGuardia Link',1061,194,75,671)
  })
  const ada=plate(b,'jackson-wide-lane',236,236,p=>accessibility(p,118,118,116,'white'))
  const reader=plate(b,'jackson-3d-reader',256,345,(p,w,h)=>{
    p.fillStyle='#121f33';p.fillRect(0,0,w,h)
    label(p,'OMNY',128,49,58,222,'white','center')
    p.strokeStyle='#90e5e8';p.lineWidth=6
    for(let i=0;i<4;i++){
      p.beginPath();p.arc(75,158,34+i*15,-.791,.791);p.stroke()
    }
    label(p,'Tap here',128,281,45,205,'white','center')
  })
  for(const y of [2.077,2.248])b.box('steel',mid,x,y,.173,.064,end-start+.185,steel)
  for(let i=0;i<=n;i++){
    const d=start+i*pitch
    b.box('steel',d,x,.579,1.143,1.109,.218,steel)
    b.box('base',d,x,.122,1.252,.225,.252,0x616966)
    b.box('steel',d,x,.808,1.488,.291,.225,metal)
    b.box('paint',d,x,.954,1.349,.039,.228,rim)
    b.box('steel',d,x-.139,1.215,.344,.814,.191,metal)
    b.box('rubber',d,x-.143,1.596,.349,.102,.201,black)
    b.box('paint',d,x+.064,1.346,.077,.522,.166,black)
    b.face(reader,d,x+.109,1.451,.132,.191,HALF)
    for(const k of [-1,1]){
      b.box('light',d,x+k*.746,.807,.033,.063,.169,light)
      b.box('lamp',d,x+k*.311,.989,.146,.026,.159,light)
    }
    if(i===n)continue
    const center=d+pitch/2
    b.box('base',center,x,2.164,.219,.176,.263,black)
    b.box('light',center,x+.117,2.157,.045,.087,.151,light)
    for(const k of [-1,1]){
      const span=(pitch-.256)/2,u=center+k*span/2
      b.box('glass',u,x,.981,.034,1.219,span-.013,0x84adc6)
      b.box('steel',u,x,1.587,.041,.023,span-.013,steel)
      b.box('light',center+k*(span-.042),x,.924,.057,1.07,.018,0x86daec)
      for(const y of [.57,.991])for(let j=0;j<7;j++)
        b.box('paint',center+k*span*(j+.5)/7,x+.023,y,.013,.021,.027,0xf0eedd)
    }
    if(pitch>1)b.face(ada,center,x+.033,1.336,.224,.224,HALF)
  }
  const w=Math.min(3.955,end-start+.246)
  for(const d of [start,end])b.box('column',d,x-.241,1.917,.126,3.822,.145,green)
  b.box('column',mid,x,2.609,.163,.507,w+.061,rim)
  b.face(exit,mid,x+.093,2.609,w,.474,HALF)
}

function doors(b:Batch){
  bank(b,9.039,2,1.265)
  bank(b,13.223,6,.977)
  bank(b,19.504,7,.977)
  for(const d of [11.743,12.929,19.315]){
    b.box('column',d,x,1.768,.179,3.536,.141,rim)
    b.box('steel',d,x,.143,.245,.281,.244,steel)
  }
  for(const y of [.076,2.21,2.413])b.box('column',12.336,x,y,.067,.066,1.31,rim)
  for(let j=0;j<8;j++){
    const d=11.806+j*.141
    for(const [lo,hi,o,t] of [[.114,.722,0,.066],[.722,1.37,.066,-.041],[1.37,2.424,-.041,0]]){
      b.rod('column',b.coord(d+o,x,lo),b.coord(d+t,x,hi),.018,rim)
    }
  }
  b.box('steel',12.333,x+.039,1.061,.083,.156,1.06,steel)
  b.box('steel',12.333,x+.098,1.552,.073,.29,.473,metal)
  b.box('paint',12.333,x+.141,1.552,.023,.253,.438,0xac3a2c)
  for(const d of [11.743,19.315]){
    for(const k of [-1,1]){
      b.box('column',d,x+k*.481,3.259,.977,.112,.273,green)
      b.box('lamp',d,x+k*.481,3.17,.678,.063,.218,0xffe9cc)
    }
  }
}

// The station-house stairs run in opposite directions on the Broadway
// grid. The separate through bank of escalators remains alongside them.
export function terminalControl(state:Layout,b:Batch){
  const main=state.lines.get('G14')!,top=high-axis.h-.13
  const ind={...q,s:-q.s,c:-q.c},[a,z]=door
  const entry=spanFlight(state,b,main,ind,-25.423,13.804,2.78,axis.h,2.732,green)
  const raised=spanFlight(state,b,main,axis,from,up,2.44,high,top,green)
  const lower=box(q,a,z,-16.309,-11.41)
  room(state,b,lower,2.732,[],[entry.low])
  for(const d of [a,z])wall(state,b,at(q,d,lower.l),at(q,d,lower.r),low,2.732,green)
  wall(state,b,at(q,a,lower.l),at(q,z,lower.l),low,2.732,green)
  run(state,b,q,()=>{
    strip(b,a+.139,z-.198,-15.837,2.682,true)
    panel(b,z-.471,-13.804,2.688,2.64,wayfinding(b,'Queens Boulevard','EFMR'),
      gateArrow(b,'Roosevelt Av & Broadway',0,false))
  })
  const waiting=box(axis,a,z,-23.23,-7.966)
  room(state,b,waiting,top,[entry.high],[raised.low])
  const neck=box(axis,14.684,a,-11.896,-7.966)
  const row=box(axis,8.741,a,-23.23,-18.354)
  for(const sub of [neck,row]){
    room(state,b,sub,top)
    state.rooms.push(box(axis,a-.63,a+.63,sub.l,sub.r))
  }
  // Indoor public floor terminates at the paid side of the glass gates.
  state.blocks.push(box(axis,row.a,z,waiting.l,x+.847))
  run(state,b,axis,()=>{
    doors(b)
    for(const center of [18.822,23.461]){
      b.box('paint',center,-23.095,1.484,.073,2.976,3.617,rim)
      b.box('lamp',center,-23.041,2.818,.123,.112,3.447,0xfff0de)
      for(const j of [-1,0,1]){
        const d=center+j*1.124
        b.box('column',d,-22.997,1.282,.117,2.553,1.09,green)
        b.box('paint',d,-22.918,1.312,.028,2.197,.963,0x37525f)
        b.box('glass',d,-22.883,1.312,.029,2.197,.963,0x77a9b6)
        b.box('steel',d,-22.824,1.098,.128,.096,1.054,steel)
        b.box('steel',d+.39,-22.819,1.093,.113,.56,.061,metal)
      }
    }
    const turn=gateArrow(b,'Roosevelt Av & Broadway',1,false)
    b.box('column',a+.167,-14.34,1.747,2.595,.389,.117,rim)
    b.face(turn,a+.233,-14.34,1.747,2.536,.361,Math.PI)
    for(const d of [16.964,19.263,21.413,23.976,26.552]){
      b.box('column',d,-18.367,top-.101,9.636,.191,.253,green)
      b.box('column',d,-18.367,top-.204,9.636,.048,.358,steel)
    }
    for(const d of [15.431,18.124,20.682,23.266,25.884]){
      for(const x of [-16.884,-19.656]){
        if(d<a&&x>-18)continue
        b.box('steel',d,x,top-.29,.216,.089,2.239,rim)
        for(const k of [-1,1])b.box('lamp',d,x+k*.043,top-.369,.054,.068,2.196,0xfff3db)
      }
    }
    for(const d of [neck.a,neck.a+1.34,neck.z]){
      b.box('column',d,-11.917,top/2,.108,top,.109,green)
    }
    b.box('glass',(neck.a+neck.z)/2,-11.917,top/2,.041,top,neck.z-neck.a,0x729492)
    b.box('column',neck.a,up,top/2,neck.r-neck.l,top,.167,green)
    b.box('steel',neck.a+.12,up,1.037,3.609,.102,.161,steel)
    b.box('column',(neck.a+neck.z)/2,-7.942,top/2,.124,top,neck.z-neck.a,green)
    b.box('column',(row.a+row.z)/2,row.r,top/2,.147,top,row.z-row.a,green)
    b.box('column',row.a,(row.l+row.r)/2,top/2,row.r-row.l,top,.185,green)
    b.box('column',(row.a+row.z)/2,row.l,top/2,.14,top,row.z-row.a,green)
    panel(b,from-.678,up,top,2.301,wayfinding(b,'Flushing & Manhattan','7'),wayfinding(b,'Exit'))
    panel(b,19.013,-13.804,top,2.716,wayfinding(b,'Queens Boulevard','EFMR','',true),
      gateArrow(b,'Roosevelt Av & Broadway',0,false))
  })
}
