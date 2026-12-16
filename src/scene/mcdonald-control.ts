// Fare barriers use the geographic cross street. On the unpaid side a
// booth faces the centre of the gate bank. The landing exits outside the
// station house at Cortelyou Road and Avenue M have separate cages.
import {HALF,type Batch} from './geometry.ts'
import {cage,autoGate,fence,ticketMachine,turnstiles} from './bergen-control.ts'
import {helpPoint,woodBench} from './nyc-furniture.ts'
import {plate,label,gateArrow,towardTransfer} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {street,avenue,type Layout} from './hub-plan.ts'
import {box,run,blade} from './hub-room.ts'
import {drop,gateV,green,iron,bypass,extent,type House} from './mcdonald-plan.ts'
import {wing} from './mcdonald-street.ts'
import {queens,brooklyn} from './mcdonald-house.ts'

const floor=avenue(-drop),across=street(-drop)

function bank(state:Layout,b:Batch,q:House,w:number){
  const {id}=state.main,s=-q.front
  const d=q.v+q.front*gateV,x=-d
  const kings=id==='F35'&&!q.unattended
  const exit=gateArrow(b,q.street,0,kings)
  const h=2.316
  const split=q.unattended&&id==='F33'
  if(q.unattended){
    const u=split?2.237:.711
    for(const k of [-1,1])cage(b,k*u,x,s,false)
    if(split){
      fence(b,-u+.711,u-.711,x,s)
      b.box('column',0,x-s*.127,1.339,.138,2.678,.198,0xd1cabe)
      b.box('paint',0,x-s*.205,1.52,.071,.651,.347,0xb82924)
    }
  }else turnstiles(b,kings?-3.1395:-1.3455,x,s,kings?7:3)
  const l=q.unattended?split?2.948:1.422:kings?3.2815:1.4875
  if(!q.unattended&&['F29','F30','F33','F35'].includes(id))autoGate(b,-l-.643,x,s)
  else fence(b,-l-1.286,-l,x,s)
  fence(b,-w,-l-1.286,x,s)
  if(kings)autoGate(b,l+.643,x,s)
  fence(b,l+(kings?1.286:0),l+(kings?2.498:1.212),x,s,true)
  fence(b,l+(kings?2.498:1.212),w,x,s)
  const v=x-s*.827
  b.box('rubber',0,v,h,.075,.369,2.683,iron)
  b.face(exit,0,v-s*.041,h,2.612,.328,-s*HALF)
  for(const k of [-1,1]){
    b.box('steel',k*1.239,v,h+.282,.039,.39,.037,0x807d75)
    if(q.unattended)continue
    // The jambs either side of the row at Ditmas are unpainted timber.
    const u=k*(l+.061),c=id==='F29'?0xbd935c:green
    b.box('column',u,x-s*.363,1.332,.292,2.666,.293,c)
    b.box('column',u,x-s*.363,.121,.343,.236,.331,c)
  }
  state.blocks.push(box(floor,d-.923,d+.923,-w,w))
  const help=['F29','F30','F33','F35'].includes(id)
  if(!q.unattended||help){
    ticketMachine(b,-3.437,-(q.v+8.357*q.front),1)
  }
  if(help)for(const k of kings?[-1,1]:[-1]){
    const u=k*(w-1.007),y=x-s*.333
    helpPoint(b,u,y,0,s)
    state.blocks.push(box(across,u-.208,u+.208,y-.22,y+.22))
  }
}

function porch(b:Batch,q:House,s:number,w:number){
  const d=q.v+q.front*(q.closed?1.914:2.647),x=-d
  const u=s*(wing-.846)
  const left=Math.min(s*w,s*wing),right=Math.max(s*w,s*wing)
  // Current MTA entrances list both Avenue J and both Gravesend Neck
  // stairs for entry as well as exit, with two HEETs at each station.
  cage(b,u,x,-q.front,!q.closed&&s<0)
  fence(b,left,u-.711,x,-q.front,s>0)
  fence(b,u+.711,right,x,-q.front,s<0)
  const key=gateArrow(b,q.street,0,false)
  b.box('rubber',u,x+q.front*.993,2.284,.064,.294,1.923,iron)
  b.face(key,u,x+q.front*1.034,2.288,1.867,.257,q.front*HALF)
}

function waitingRoom(state:Layout,b:Batch,q:House){
  const v=q.v-10.207
  for(const k of [-1,1]){
    const x=k*1.192
    b.box('paint',x,-v,1.329,7.916,2.658,2.384,0xd4c7ab)
    b.box('column',x,-v-3.969,1.166,.108,2.352,1.122,green)
    b.box('steel',x+.438,-v-4.047,.941,.074,.051,.139,0xaea990)
    const text=k>0?'Women':'Men'
    b.face(wayfinding(b,text),x,-v-4.027,1.67,.787,.221,-HALF)
    const x2=k*4.51,u=-(q.v+1.771)
    woodBench(b,x2,u,0,-1)
    state.blocks.push(box(across,x2-1.296,x2+1.296,u-.373,u+.373))
    const sign=plate(b,'mcdonald-wait',834,121,(p,w,h)=>{
      p.fillStyle='#f8c62b';p.fillRect(0,0,w,h)
      label(p,'Waiting area',w/2,68,79,w-63,'#151a17','center')
    })
    b.box('paint',x2,u,2.281,.082,.358,2.326,0xe3ac23)
    b.face(sign,x2,u+.048,2.281,2.282,.343,HALF)
  }
  state.blocks.push(box(across,-2.413,2.413,-v-4.084,-v+4.024))
}

// The compact houses astride the centre of the platform have a rear
// waiting bench. Leave the landing doors and the aisle between them
// unobstructed. A notice rack hangs between the two staff doors.
function rearBench(state:Layout,b:Batch,q:House){
  const u=-q.v-3.376
  woodBench(b,0,u,0,1)
  state.blocks.push(box(across,-1.324,1.324,u-.364,u+.365))
  const key=plate(b,'mcdonald-service',832,364,(p,w,h)=>{
    p.fillStyle='#171b22';p.fillRect(0,0,w,h)
    label(p,'Service changes',32,44,57,w-64,'#ffffff')
    for(let j=0;j<4;j++){
      const x=17+j*203
      p.fillStyle='#f4f0de';p.fillRect(x,87,187,259)
      p.fillStyle=j%2?'#ffc72d':'#e8a14d';p.fillRect(x,87,187,33)
      p.fillStyle='#453e33'
      for(let i=0;i<10;i++)p.fillRect(x+18,145+i*18,(i%4===3?98:147),i?5:11)
    }
  })
  b.box('column',0,u-.339,1.623,.098,1.203,2.683,green)
  b.face(key,0,u-.287,1.622,2.584,1.112,HALF)
  for(const k of [-1,1]){
    const d=k*2.187,x=u+.649
    b.box('column',d,x,1.33,.169,2.66,.281,green)
    for(const s of [-1,1])b.box('column',d+s*.123,x,1.33,.339,2.66,.055,green)
    state.blocks.push(box(across,d-.167,d+.167,x-.173,x+.173))
  }
}

export function controls(state:Layout,b:Batch,q:House){
  const {id}=state.main
  const {a,z,width}=extent(id,q)
  run(state,b,across,()=>{
    if(!q.closed)bank(state,b,q,width)
    for(const s of [-1,1])if(q.closed||bypass(q,s))porch(b,q,s,width)
    if(id==='F30'&&!q.unattended)waitingRoom(state,b,q)
    if(id==='F32'||id==='F34')rearBench(state,b,q)
    if(q.closed)return
    const north=towardTransfer(b,queens,'F'),south=towardTransfer(b,brooklyn,'F')
    for(const k of [-1,1]){
      const v=q.v-q.front*.17
      blade(b,k*3.617,-v,2.661,2.267,north,south)
    }
    // Conduit pairs wrapped around the steel flanges beneath the road.
    for(const y of [2.457,2.522]){
      b.box('steel',0,-(q.v-2.034*q.front),y,.046,.046,width*2-.23,0xa3a091)
      if(id!=='F29')continue
      b.box('column',0,-(q.v-2.164*q.front),y,.033,.037,width*2-.23,0x475451)
    }
    for(const k of [-1,1])for(let i=0;i<4;i++){
      const x=k*(width-.28)
      b.box('steel',x,-(a+1.159+i*(z-a-2.318)/3),2.527,.296,.093,.29,green)
    }
  })
}
