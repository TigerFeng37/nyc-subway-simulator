// Fare lines face outward. Distances and stagger of the platform walls
// come from the fixed station grid rather than from the active train.
import {HALF,type Batch} from './geometry.ts'
import {type Axis,type Layout,roomFrame} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {booth} from './atlas-stack-gates.ts'
import {door} from './lincoln-controls.ts'
import {stair} from './lincoln-street.ts'
import {pickets,reader,rotors,ticketMachine,turnstiles} from './verdi-gates.ts'
import {controlEntry,gateArrow,plate,label} from './union-signs.ts'

const ink=0x152125,silver=0xaeafa7
function pilotGates(b:Batch,d:number,n:number){
  const pitch=1.169
  const labelKey=plate(b,'pelham-tap',145,186,(p,w,h)=>{
    p.fillStyle='#132537';p.fillRect(0,0,w,h)
    label(p,'OMNY',w/2,41,32,w-9,'white','center')
    p.strokeStyle='#9ae8ed';p.lineWidth=6
    for(let i=0;i<4;i++){
      p.beginPath();p.arc(39,111,14+i*13,-.785,.785);p.stroke()
    }
  })
  for(let i=0;i<=n;i++){
    const x=pitch*(i-n/2)
    b.box('steel',d,x,.61,.198,1.195,1.421,silver)
    b.box('rubber',d,x,1.197,.211,.153,1.444,ink)
    b.box('steel',d,x,1.469,.121,.903,.138,silver)
    for(const k of [-1,1]){
      b.box('column',d+k*.518,x,1.31,.206,.27,.286,ink)
      b.box('strip',d+k*.717,x,1.053,.147,.182,.027,0x2fdca1)
      b.face(labelKey,d+k*.668,x,1.319,.147,.194,k<0?0:Math.PI)
    }
    if(i===n)continue
    for(const k of [-1,1]){
      const v=x+pitch/2+k*.232
      b.box('glass',d,v,.986,.439,1.639,.058,0x8eacb4)
      for(const h of [.182,.821,1.773])b.box('column',d,v,h,.428,.031,.077,ink)
      b.box('paint',d,v,.986,.374,.061,.061,0xf2c027)
    }
  }
}

type Bank={gate:number;width:number;count:number;exit:string;agent?:boolean;main?:boolean;lift?:boolean;machine?:boolean;high?:boolean;route?:string}
export function pelhamGate(state:Layout,b:Batch,axis:Axis,spec:Bank){
  const {width,gate:d,agent,exit,lift,count,main,high}=spec
  const w=width/2,edge=count*(main?.5845:high?.6165:.3915)+.103
  state.blocks.push(box(axis,d-.743,d+.795,-w,w))
  run(state,b,axis,()=>{
    if(high)rotors(b,d)
    else if(main)pilotGates(b,d,count)
    else turnstiles(b,d,1,count)
    const doorX=edge+.64
    door(b,d,doorX,!!lift)
    if(agent){
      const x=-edge-1.226
      pickets(b,d,-w,x-.761,0,2.846)
      pickets(b,d,x+.761,-edge,0,2.846)
      pickets(b,d,x-.761,x+.761,2.584,2.846)
      booth({...state.main.ctx[0],b},d-.48,x,1,0,'Station Agent')
      state.blocks.push(box(axis,d-1.662,d+.679,x-.907,x+.907))
    }else pickets(b,d,-w,-edge,0,2.846)
    pickets(b,d,doorX+.61,w,0,2.846)
    pickets(b,d,-edge,doorX+.62,2.353,2.846)
    const head=Math.max(edge*2,3.574)
    b.box('rubber',d,0,2.249,head,.493,.197,ink)
    b.face(gateArrow(b,exit,0,!!lift),d-.104,0,2.249,Math.min(head-.04,3.37),.462,0)
    b.face(controlEntry(b,spec.route??'6'),d+.104,0,2.249,Math.min(head-.04,3.37),.462,Math.PI)
    if(spec.machine)ticketMachine(b,d+1.741,doorX+1.438,-1)
    if(lift)reader(b,d+.193,doorX+.417,1)
  })
}

export function streetFlight(state:Layout,b:Batch,u:number,v:number,h:number,angle:number,
                             width:number,rise:number,name:string){
  run(state,b,roomFrame(u,v,h,angle),()=>{
    const n=Math.max(14,Math.round(rise/.172))
    stair(b,0,0,width,n,rise,name)
    const end=n*.274
    b.box('steel',end-.164,0,rise+1.91,width+.142,.09,.133,0x665f53)
    for(const s of [-1,1]){
      b.box('column',end-.164,width*.471*s,rise+.943,.081,1.978,.089,0x275543)
      b.box('column',end-.956,width*.471*s,rise+.956,.055,.071,1.643,0x275543)
    }
    b.face('reflection',.171,0,2.389,width*1.123,1.317,0,0xffedc6,HALF)
  })
}
