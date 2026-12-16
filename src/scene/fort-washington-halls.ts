// Above the transfer, the two Broadway flights share a separate IRT
// control. The IND has its own street elevator, the park exit and the
// extended north passage opening on both sides of Broadway at 169 St.
import {PI,type Batch} from './geometry.ts'
import {position,roomFrame,type Layout} from './hub-plan.ts'
import {box,blade,run} from './hub-room.ts'
import {spanFlight,paidHall} from './hub-paid.ts'
import {header,stairRun} from './atlas-stack-stairs.ts'
import {gateArrow,towardTransfer} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {queensBank,restroom,vending} from './queens-fares.ts'
import {cross} from './broadway-local-plan.ts'
import {rotor,bars} from './broadway-local-control.ts'
import {heads,stairAxis,east,west,surface,type HeadName,y} from './fort-washington-plan.ts'
import {pilot168} from './fort-washington-fares.ts'

const trim=0x396660
const line=(state:Layout,id:string)=>state.lines.get(id)!
function flight(state:Layout,b:Batch,name:HeadName){
  const {width,title,id}=heads[name],axis=stairAxis(name)
  const a=-stairRun(surface-axis.h)
  const source=line(state,id)
  const {low,flight}=spanFlight(state,b,source,axis,a,0,width,surface,y,trim)
  run(state,b,axis,()=>{
    header({...source.ctx[0],b,f:0,y},flight.o,wayfinding(b,'Exit '+title))
  })
  return low
}

export function broadwayVestibule(state:Layout,b:Batch,wall:number){
  const westSide=box(west,30.128,54.86,-21.569,wall)
  const above=[flight(state,b,'north'),flight(state,b,'south')]
  paidHall(state,b,westSide,y,[],above,[[1,36.721,41.761]],[-20.513,-15.435],trim)
  queensBank(state,b,west,34.721,wall,4.85,1,'168 St & Broadway','1AC',y,7)
  vending(state,b,west,40.641,4.328,-1,1)
  run(state,b,west,()=>{
    blade(b,42.224,-17.5,y,2.819,gateArrow(b,'168 St & Broadway',0,false),
      towardTransfer(b,'Trains','1AC'))
    for(const k of [-1,1]){
      const d=k>0?54.709:30.261
      b.box('steel',d,-17.674,1.399,4.129,2.776,.063,0x727873)
      for(let i=0;i<27;i++)b.box('column',d-k*.031,-17.674,.241+i*.089,4.126,.019,.064,0x464c4e)
    }
    const title=towardTransfer(b,'Elevators to','1')
    b.box('column',41.819,-5.471,2.185,3.041,.529,.075,0x173028)
    b.face(title,41.764,-5.471,2.185,2.989,.481,0)
  })
}

function parkAccess(state:Layout,b:Batch){
  const q=box(east,-20.495,-4.23,-18.119,-12.8)
  paidHall(state,b,q,y,[],[flight(state,b,'park')],[[1,-7.659,-5.765]],[-16.87,-14.576],trim)
  // The entrance inventory and OSM list the park entrance for all
  // services. Preserve the single independent full-height gate here.
  rotor(state,b,cross(east,-6.712,-13.648,-1),'Mitchel Square',false,'AC1')
  bars(state,b,east,-8.271,-7.659,-13.648,y,-1)
  bars(state,b,east,-5.765,-5.13,-13.648,y,-1)
  run(state,b,east,()=>{
    blade(b,-8.85,-15.705,y,2.691,towardTransfer(b,'Trains','AC1'),
      gateArrow(b,'Mitchel Square Park',0,false))
  })
}

function streetControl(state:Layout,b:Batch){
  pilot168(state,b)
  const hall=box(east,-15.041,-1.337,12.788,27.362)
  paidHall(state,b,hall,y,[],[flight(state,b,'se')],[[-1,hall.a,hall.z]],[14.284,19.231,25.411],trim)
  vending(state,b,east,-12.828,26.776,-1,1)
  run(state,b,cross(east,-8.871,14.547,1),()=>{
    blade(b,0,0,y,3.266,gateArrow(b,'168 St & St Nicholas Av',0,false),
      towardTransfer(b,'Trains','AC1'))
  })
  restroom(state,b,east,-17.057,12.741,-1,'Women')
  restroom(state,b,east,-19.251,12.741,-1,'Men')
  run(state,b,east,()=>{
    const sign=gateArrow(b,'168 St & St Nicholas Av',1,true)
    blade(b,-10.153,3.929,y,2.277,sign,towardTransfer(b,'Elevators to','1'))
  })
}

function northAccess(state:Layout,b:Batch){
  const link=box(east,84.3,95.826,-2.841,2.841)
  paidHall(state,b,link,y,[],[],[[-2,link.l,link.r],[2,link.l,link.r]],[-1.536,1.536],trim)
  for(const i of [-1,0,1]){
    const p=position(east,89.252,i*1.894)
    rotor(state,b,roomFrame(p.u,p.v,p.h,-.213),'169 St',false,'AC1')
  }
  const q=box(east,95.826,121.289,-28.168,21.52)
  const stairs=[flight(state,b,'nw'),flight(state,b,'sw'),flight(state,b,'ne')]
  paidHall(state,b,q,y,[],stairs,[[-2,link.l,link.r]],[-26.013,-19.92,-11.37,-3.24,4.73,12.763,19.421],trim)
  vending(state,b,east,97.711,-27.562,1,1)
  run(state,b,east,()=>{
    const exit=gateArrow(b,'169 St & Broadway',0,false)
    const entry=towardTransfer(b,'Trains','AC1')
    for(const d of [83.113,94.284])blade(b,d,0,y,2.979,exit,entry)
    for(const x of [-22.381,-13.328,-4.44,4.446,13.345]){
      for(const d of [100.563,115.577]){
        if(x===-13.328&&d>110||x>12&&d<110)continue
        b.box('column',d,x,y/2,.451,y,.451,0x3c5049)
        b.box('column',d,x,.153,.588,.312,.588,0x3e4645)
        b.box('base',d,x,y-.187,.669,.374,.669,0x7b817d)
        state.blocks.push(box(east,d-.284,d+.284,x-.284,x+.284))
      }
    }
    for(const d of [100.563,115.577])b.box('column',d,-3.324,y-.129,49.688,.258,.437,0x61625c)
    for(const d of [105.774,110.572]){
      for(const x of [-6.764,6.764]){
        b.box('steel',d,x,y/2,.387,y,.388,0x4a5d56)
        b.box('column',d,x,.163,.522,.326,.516,0x3b403d)
        state.blocks.push(box(east,d-.246,d+.246,x-.246,x+.246))
      }
    }
  })
  for(const k of [-1,1])run(state,b,cross(east,104.851,5.715*k,k),()=>{
    blade(b,0,0,y,3.19,gateArrow(b,'169 St & Broadway',0,false),towardTransfer(b,'Trains','AC1'))
  })
  // The south end of the old mezzanine is staff space.
  run(state,b,east,()=>{
    for(const k of [-1,1]){
      b.box('steel',-66.143,k*.723,1.157,1.412,2.314,.073,0x676e72)
      b.box('steel',-66.078,k*.144,1.032,.085,.289,.132,0xb7b6b2)
    }
    b.face(wayfinding(b,'No Entry'),-66.092,0,1.746,1.758,.295,PI)
  })
}

export function indVestibules(state:Layout,b:Batch){
  parkAccess(state,b);streetControl(state,b);northAccess(state,b)
}
