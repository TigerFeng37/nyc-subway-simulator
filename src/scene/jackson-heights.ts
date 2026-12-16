// Roosevelt Avenue and Broadway meet on a skew. The two elevated
// underpasses are independent. They reach the long IND mezzanine
// through a triple west bank and a pair beside a conventional stair.
import {jackson} from '../nyc-mixed-stations.ts'
import {type Layout,type Line,type Axis,position} from './hub-plan.ts'
import {type Batch,HALF} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import {gateArrow,plate,transferFace,label} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {glassBank,mixed,panel,bankRun} from './mixed-station.ts'
import {atrium,terminal,underpass} from './jackson-terminal.ts'
import {door,terminalControl,terminalStair} from './jackson-gates.ts'
import {restroom,vending} from './queens-fares.ts'
import {el,ind,q,r,low,high,roof,ceil,shaft,mainCar,lowerPassage,elevators,streetLanding} from './jackson-lifts.ts'
import {cuts,wells} from './paid-wells.ts'
import {girders,lobby} from './paid-halls.ts'
import {at,box,corners,run,skin,strip,wall} from './hub-room.ts'
import {linkHall} from './hub-paid.ts'

export {q,r,low,high,roof,ceil}
const steel=0x3a554e,navy=0x304558,ivory=0xc4c8b9
function shifted(axis:Axis,x:number,h:number,k=1){
  return {...axis,...position(axis,0,x),h,c:axis.c*k,s:axis.s*k}
}
export const west=shifted(r,-13.891,low,-1),east=shifted(q,-15.14,low)
const length=bankRun(high-low)
export const eastStart=2.258,eastEnd=eastStart+length,westStart=80,westEnd=westStart+length
const split=12.337,lobbyEdge=11.41

function stairs(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown
  if(ctx.id==='710'){
    const bank=wells(ctx,line,high,ceil,up?'Flushing':'Manhattan','7','to-G14')
    bank.stairs(-76.821,1,2.117)
    bank.stairs(up?-4.673:-1.214,up?1:-1,2.046)
    if(up)bank.stairs(27.118,1,2.108)
    shaft(ctx,line)
    return
  }
  const bank=wells(ctx,line,low,roof,up?'Forest Hills & Jamaica':'Manhattan & Brooklyn','EFMR','to-710')
  // Several pairs face away from one another at the mezzanine.
  // Leave space at their lower landings for the centre columns.
  const marks=up?
    [[-65.197,-1],[-50.623,1],[-31.014,-1],[-9.829,-1],[20.18,-1],[34.21,-1],[48.202,1],[65.08,1]]:
    [[-75.164,-1],[-52.618,1],[-31.213,-1],[-15.142,-1],[-.621,1],[19.93,1],[34.713,-1],[48.628,1]]
  for(const [d,k] of marks)bank.stairs(d,k,2.243)
  shaft(ctx,line)
}

function market(b:Batch){
  const name=plate(b,'jackson-retail',1100,144,(p,w,h)=>{
    p.fillStyle='#532621';p.fillRect(0,0,w,h)
    label(p,'NEWSSTAND',w/2,h/2,101,w*.934,'#ffbfaa','center')
  })
  for(const s of [-1,1]){
    const d=s<0?-39.772:48.36,x=s*(lobbyEdge-.298)
    b.box('column',d,x,1.271,.562,2.554,13.792,0x3b4243)
    b.box('paint',d,x-s*.309,2.27,.097,.453,13.6,0x812421)
    b.box('light',d,x-s*.382,1.981,.092,.04,13.485,0xff7864)
    b.face(name,d,x-s*.364,2.26,3.62,.392,-s*HALF)
    for(let i=0;i<9;i++){
      const u=d+(i-4)*1.438
      b.box('glass',u,x-s*.297,1.216,.068,1.307,1.361,0x566566)
      b.box('steel',u+.686,x-s*.33,1.231,.103,1.418,.074,0xa8a89b)
      for(let k=0;k<4;k++){
        const y=.793+k*.298
        b.box('column',u,x-s*.361,y,.107,.049,1.28,0x837c6b)
        for(let j=0;j<6;j++)b.box('paint',u+(j-2.5)*.192,x-s*.322,y+.128,.062,.201,.117,
          [0xc2964c,0xa94e40,0x677185,0xcfc4a0,0x6a6040][(k+j+2*i)%5])
      }
    }
  }
}

function mezzanine(state:Layout,b:Batch){
  const line=state.lines.get('G14')!,hall=box(q,-96.895,98.018,-lobbyEdge,lobbyEdge)
  const {holes}=cuts(state,low)
  const d0=-87.18,d1=-79.84
  lobby(state,b,line,hall,roof,{holes,band:navy,lights:[-8.713,-4.021,-1.41,1.41,4.021,8.713],
    breaks:[-89.231,-76.212,-49.041,-11.105,-2.01,14.893,40.122,72.147],
    open:[
      {k:-2,d:0,w:15.682,exit:'73 St & Broadway',lanes:2,highExit:'paired'},
      {k:2,d:0,w:15.732,exit:'75 St & Broadway',lanes:2,highExit:'paired'},
      {k:-1,d:(eastStart-6.97)/2,w:eastStart+6.97},
      {k:-1,d:(door[0]+door[1])/2,w:door[1]-door[0]},
      {k:1,d:2.856,w:14.418,exit:'74 St & Roosevelt Av',lanes:0,highExit:'paired'},
      {k:1,d:(d0+d1)/2,w:d1-d0}
    ]})
  vending(state,b,q,-100.794,-6.931,1,3)
  vending(state,b,q,101.938,-6.973,1,2)
  vending(state,b,q,-2.598,16.786,-1,2)
  restroom(state,b,q,-49.079,-lobbyEdge,1,'Men')
  restroom(state,b,q,-51.207,-lobbyEdge,1,'Women')
  girders(state,b,line,hall,roof,navy,[-2.437,2.533],-90.232,5.952,4)
  const side=box(q,-6.97,eastStart,-22.562,-lobbyEdge)
  lobby(state,b,line,side,roof,{above:[mainCar],lights:[-17.668,-12.45],band:navy,
    open:[{k:1,d:(side.a+side.z)/2,w:side.z-side.a},{k:2,d:-15.14,w:6.26}]})
  const rail=wayfinding(b,'Manhattan & Flushing','7')
  const indSign=wayfinding(b,'Queens Boulevard','EFMR')
  const terminalSign=gateArrow(b,'Q70 to LaGuardia Airport',-1,true,'7')
  const corridor=linkHall(state,b,[at(q,d0,lobbyEdge),at(q,d1,lobbyEdge),
    at(r,-80,-11.27),at(r,-80,-16.512)],low,roof,rail,indSign,navy)
  run(state,b,q,()=>{
    market(b)
    for(const s of [-1,1]){
      const d=s<0?-39.772:48.36
      state.blocks.push(box(q,d-6.91,d+6.91,s*(lobbyEdge-.786),s*lobbyEdge))
    }
    const westExit=gateArrow(b,'73 St & Broadway',0,false,'7')
    const eastExit=gateArrow(b,'75 St & Broadway',0,false)
    const side=plate(b,'jackson-7-turn',1344,218,transferFace('Manhattan & Flushing','7',1))
    for(const d of [-89.231,-76.212,-49.041,-11.105,-2.01,14.893,40.122,72.147]){
      const right=d<-70?terminalSign:d<0?terminalSign:eastExit
      const left=d<-14?westExit:d<17?side:terminalSign
      panel(b,d,0,roof,3.507,right,left)
    }
    panel(b,-.418,-15.14,roof,3.101,rail,indSign)
  })
  return [{axis:q,a:-89.361,z:93.448,lanes:[-1.016,1.016],spacing:9.464},
    {axis:corridor.axis,a:1.964,z:corridor.z-1.764,lanes:[-.92],spacing:7.823}]
}

function machines(state:Layout,b:Batch){
  const params={id:'G14',to:high,y:roof,cap:ceil,street:jackson.street}
  glassBank(state,b,{...params,axis:west,a:westStart,paint:steel,glass:false,width:5.242,
    units:[[-1.698,'ES449',true],[0,'ES450',false],[1.698,'ES451',false]]})
  glassBank(state,b,{...params,axis:east,a:eastStart,paint:ivory,glass:true,width:6.26,
    units:[[-2.17,'ES452',false],[-.441,'ES453',true]],stair:[1.782,2.469]})
}

function elHalls(state:Layout,b:Batch){
  const line=state.lines.get('710')!,{above}=cuts(state,high)
  const stops=[[-105.019,-68.191,-11.27,11.782],[-17.766,36.694,-12.21,split]]
  for(const [a,z,l,t] of stops){
    const far=a<-60
    const holes=above.filter(v=>(position(v.axis,(v.a+v.z)/2,(v.l+v.r)/2).u<-55)===far)
    const hall=box(r,a,z,l,t)
    lobby(state,b,line,hall,ceil,{holes:far?[]:[mainCar],above:holes,band:0x49676c,
      lights:[-9.963,-4.155,-1.116,1.116,4.155,9.927],breaks:[-95.711,-85.278,-5.991,14.161,23.289],
      open:far?[{k:-1,d:(-104.412-westEnd)/2,w:104.412-westEnd}]:
        [{k:-1,d:4.017,w:13.98,exit:'74 St & Roosevelt Av',lanes:3,highExit:'paired'},
          {k:1,d:(18.461+26.68)/2,w:26.68-18.461}]})
    underpass(state,b,r,a,z,l,t)
    if(!far)vending(state,b,r,9.188,-17.575,1,2)
    girders(state,b,line,{...hall,l:-6.11,r:5.857},ceil,steel,[-3.79,3.791],a+4.438,6.096,3)
    run(state,b,r,()=>{
      const down=wayfinding(b,'Queens Boulevard','EFMR','',true)
      const east=plate(b,'jackson-flushing',1344,218,transferFace('Flushing','7',1))
      const west=plate(b,'jackson-manhattan',1344,218,transferFace('Manhattan','7',-1))
      if(far){
        panel(b,-95.711,.027,ceil,3.5,east,down)
        panel(b,-85.278,.027,ceil,3.5,west,down)
      }else{
        panel(b,-5.991,.034,ceil,3.051,gateArrow(b,'Q70 to LaGuardia Airport',1,true),west)
        panel(b,14.161,.034,ceil,3.071,down,west)
        panel(b,23.289,.034,ceil,3.16,east,down)
      }
    })
  }
  const westLanding=box(r,-104.412,-westEnd,-16.512,-11.27)
  lobby(state,b,line,westLanding,ceil,{lights:[-15.742,-12.232],band:steel,
    open:[{k:1,d:(-104.412-westEnd)/2,w:104.412-westEnd},{k:2,d:-13.891,w:5.242}]})
  run(state,b,r,()=>{
    panel(b,-westEnd-1.31,-13.891,ceil,3.657,wayfinding(b,'Queens Boulevard','EFMR','',true),wayfinding(b,'Manhattan & Flushing','7'))
  })
  return [{axis:r,a:-100.012,z:-74.115,lanes:[-.99,.99],spacing:11.28},
    {axis:r,a:-14.383,z:33.861,lanes:[-.98,.98],spacing:10.741}]
}

function moore(state:Layout,b:Batch){
  const axis={...q,h:high},l=-23.271,v=-7.925
  const hall=box(axis,eastEnd,26.665,l,v)
  const a=hall.a
  state.rooms.push(hall,box(axis,a-.684,a+.684,l,-12.01))
  skin(state,b,corners(hall),axis.h,[terminalStair])
  wall(state,b,at(axis,a,-12.01),at(axis,a,v),high,ceil,steel)
  atrium(state,b,axis,a,hall.z,l,v,5.719)
  linkHall(state,b,[at(r,18.461,split),at(r,26.68,split),at(axis,a,l),at(axis,a,-18.27)],high,ceil,
    wayfinding(b,'Queens Boulevard','EFMR','',true),wayfinding(b,'Flushing & Manhattan','7'),steel)
  run(state,b,axis,()=>{
    strip(b,a+.281,hall.z-.116,-20.164,5.617,true)
    const d=a+.836
    b.box('column',d,-15.14,4.289,.163,2.866,.118,steel)
    panel(b,d,-15.14,5.581,3.749,wayfinding(b,'Flushing & Manhattan','7'),wayfinding(b,'Queens Boulevard','EFMR','',true))
  })
  terminal(state,b,r)
}

export const jacksonHeights:Crossing={
  tracks:{'710':el,G14:ind},access:stairs,...mixed(jackson,['710']),
  parts:[
    {name:'EL420 to EL423',make:elevators},
    {name:'IND elevator link',make:lowerPassage,show:p=>p.h<18.633},
    {name:'Bus terminal fare hall',make:terminalControl,show:p=>p.h>13.332},
    {name:'74 Street elevator entrance',make:streetLanding,show:p=>p.h>16.124},
    {name:'Broadway mezzanine',make:mezzanine,show:p=>p.h<23.299},
    {name:'ES449 to ES453',make:machines,show:p=>p.h>14.127},
    {name:'Roosevelt Avenue crossovers',make:elHalls,show:p=>p.h>17.524},
    {name:'Victor A Moore terminal',make:moore,show:p=>p.h>17.361}
  ]
}
