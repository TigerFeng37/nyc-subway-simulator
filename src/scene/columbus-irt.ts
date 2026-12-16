// Three fare-control groups independent of the two transfer portals.
import {circleIRT,circleStreet,irtTurn} from '../nyc-columbus.ts'
import {type Axis,type Layout,roomFrame} from './hub-plan.ts'
import {type Batch,HALF} from './geometry.ts'
import {run,box,blade} from './hub-room.ts'
import {paidHall} from './hub-paid.ts'
import {wayfinding} from './union-stairs.ts'
import {cross} from './broadway-local-plan.ts'
import {queensBank,vending} from './queens-fares.ts'
import {rotor,bars} from './broadway-local-control.ts'
import {streetFlight} from './ind-west-street.ts'
import {plate,label} from './union-signs.ts'

export const broadway=roomFrame(0,0,0,irtTurn)
export const irtControls=[
  {k:-1,d:76.879,w:11.889,a:62.738,z:115.583,edge:-25.677,slots:[0,1],wheels:2,lanes:0},
  {k:-1,d:45.385,w:12.602,a:16.524,z:60.991,edge:-22.218,slots:[2,3],wheels:0,lanes:6},
  {k:1,d:-82.452,w:11.697,a:-100.988,z:-64.197,edge:45.173,slots:[4,5],wheels:1,lanes:3}
]

function routePanel(b:Batch,up:boolean){
  return plate(b,'columbus-irt-panel-'+up,782,212,(p,w,h)=>{
    p.fillStyle='#141617';p.fillRect(0,0,w,h)
    p.fillStyle='#eceee7';p.fillRect(0,9,w,3)
    label(p,up?'Uptown & The Bronx':'Downtown',21,68,62,w-42)
    label(p,up?'To Van Cortlandt Park–242 St':'To South Ferry',21,154,45,w-42)
  })
}
function hardware(state:Layout,b:Batch,q:Axis,d:number,x:number,y:number){
  state.blocks.push(box(q,d-.169,d+.169,x-.154,x+.154))
  const green=0x2d543f
  b.box('column',d,x,y/2,.233,y,.112,green)
  for(const k of [-1,1])b.box('column',d+k*.089,x,y/2,.279,y,.059,green)
  b.box('base',d,x,.146,.322,.293,.326,0x64605b)
  b.box('column',d,x,y-.174,.373,.349,.311,green)
  b.box('column',d,x,y-.142,3.716,.279,.215,green)
}

export function irtVestibules(state:Layout,b:Batch){
  const q=broadway,roof=3.539,paint=0x376247
  for(const c of irtControls){
    const {d,k,w,a,z,edge,slots,wheels,lanes}=c
    const x=k>0?13.169:-11.259
    const title=circleIRT[slots[0]].street,via=k>0?'Uptown & The Bronx':'Downtown'
    const above=slots.map(i=>streetFlight(state,b,q,circleIRT[i],circleStreet,roof,paint,state.lines.get('125')!))
    const n=Math.ceil(Math.abs(x-edge)/3.986)
    const lights=Array.from({length:n},(_,i)=>x+(i+.5)*(edge-x)/n)
    paidHall(state,b,box(q,a,z,x,edge),roof,[],above,[[-k,d-w/2,d+w/2]],lights,paint)
    const barrier=x+1.527*k,full=1.894*wheels
    const start=d-w/2,end=d+w/2
    const locked=!lanes?d-full/2:start
    for(let j=0;j<wheels;j++)rotor(state,b,cross(q,locked+.947+j*1.894,barrier,k),title,false,'1',via)
    if(lanes)queensBank(state,b,cross(q,d+full/2,barrier,k),0,-(w-full)/2,(w-full)/2,1,title,
      '1',roof,lanes,lanes===6?'Station Agent':'',0,via)
    bars(state,b,q,a,locked,barrier,roof,k)
    bars(state,b,q,lanes?end:locked+full,z,barrier,roof,k)
    if(lanes)vending(state,b,q,d+3.619,edge-k*.746,-k,1)
    run(state,b,q,()=>{
      const turn=wayfinding(b,'Exit '+title),entry=wayfinding(b,via,'1')
      b.face(routePanel(b,k>0),d,edge-k*.121,1.626,2.932,.767,-k*HALF)
      if(!lanes){
        blade(b,85.834,-19.914,roof,2.842,turn,entry)
        for(const u of [69.3,84.714])hardware(state,b,q,u,-20.935,roof)
      }else if(k<0){
        blade(b,39.617,-19.391,roof,2.526,turn,turn)
      }else{
        for(const x of [18.668,28.01,36.426])blade(b,-72.481,x,roof,2.896,entry,turn)
        for(let i=0;i<7;i++)hardware(state,b,q,-68.493,16.724+i*4.263,roof)
      }
    })
  }
}
