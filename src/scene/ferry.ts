import type {Batch} from './geometry.ts'
import type {District} from './downtown.ts'
import {avenue,roomFrame,street,type Layout,type Room} from './hub-plan.ts'
import {at,blade,box,run,side,strip,wall} from './hub-room.ts'
import {corridor} from './hub-corridor.ts'
import {fareControl} from './fare-control.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {crossing,landing,roof} from './downtown-access.ts'
import {approaches} from './atlas-stacked.ts'
import {ferryAccess} from './ferry-access.ts'
import {landingH,leftHall,returnOpening,seam,services,south,transit} from './ferry-plan.ts'
import {ferryWall} from './ferry-platform.ts'
import {whitehallLobby} from './ferry-whitehall.ts'
import {batteryWall,harborScreen,paidEntry} from './ferry-finish.ts'

const blue=0x254b6b

function gate(state:Layout,b:Batch,q:Room,k:number,name:string,lanes:number,modern=false,lift?:string){
  const id=modern?'142':'R27',ctx=state.lines.get(id)!.ctx[0]
  const {u,v,h,s,c}=q.axis
  // Rotate a station hall so a normal side fare array can fill its end.
  const axis=roomFrame(u,v,h,Math.atan2(s,c)+Math.PI/2)
  run(state,b,axis,()=>fareControl({...ctx,b,f:0,y:roof},{
    a:q.l,z:q.r,x:-(k>0?q.z:q.a),s:k,street:name,upper:true,lanes,modern,lift
  }))
}

function lamps(state:Layout,b:Batch,q:Room,xs:number[]){
  run(state,b,q.axis,()=>{for(const x of xs)strip(b,q.a,q.z,x,roof)})
}

function whitehall(state:Layout,b:Batch){
  const line=state.lines.get('R27')!
  const out='Whitehall St & Stone St'
  const lower=avenue(landingH)
  const stone=box(lower,90.834,134.977,-8.569,8.569)
  const north=box(avenue(0),107.726,137.023,-8.307,8.307)
  const water=box(lower,-71.386,-9.284,-8.569,8.569)
  const local={returnName:'Broadway Local',returnRoutes:'RW'}
  crossing(state,b,line,lower,113.485,1.464,1,0,{...local,motor:'ES312',street:out})
  crossing(state,b,line,lower,113.485,-1.137,1,0,{...local,width:2.648,street:out})
  // Two escalators and the stairs lead to the common paid landing.
  // The downward machine faces the R/W entrance from the upper level.
  const south={...local,title:'Exit Staten Island Ferry',routes:'1'}
  crossing(state,b,line,lower,-49.252,-2.432,-1,0,{...south,motor:'ES351'})
  crossing(state,b,line,lower,-49.252,0,-1,0,{...south,width:2.436})
  crossing(state,b,line,lower,-49.252,2.432,-1,0,{...south,motor:'ES311',down:true})
  for(const q of [stone,water,north]){
    landing(state,b,q)
    for(const k of [1,-1,-2,2])if(!(q===north&&k===2))side(state,b,q,k,roof,[],blue)
    lamps(state,b,q,[-7.197,-2.565,2.565,7.197].filter(x=>q!==water||Math.abs(x)>3))
    if(q===water)run(state,b,q.axis,()=>{
      for(const x of [-1.472,1.472])strip(b,-48.914,q.z,x,roof)
      for(const d of [-34.347,-45.197]){
        blade(b,d,0,roof,3.624,wayfinding(b,'Broadway Local','RW'),connector(b,'to-142'))
      }
    })
    if(q===stone)run(state,b,q.axis,()=>{
      blade(b,110.933,0,roof,3.614,wayfinding(b,'Exit '+out),wayfinding(b,'Broadway Local','RW'))
    })
  }
  for(const q of [stone,water])whitehallLobby(state,b,q)
  gate(state,b,north,1,out,6)
  harborScreen(state,b,water)
}

function plaza(state:Layout,b:Batch){
  const q=box(avenue(0),-154.909,-43.861,leftHall,8.459)
  landing(state,b,q)
  side(state,b,q,-1,roof,[returnOpening],blue)
  side(state,b,q,1,roof,[[-111.662,-97.742]],blue)
  side(state,b,q,2,roof,[],blue)
  gate(state,b,q,-1,'Staten Island Ferry',5)
  run(state,b,q.axis,()=>{
    const ctx=state.lines.get('R27')!.ctx[0]
    fareControl({...ctx,b,f:0,y:roof},{a:-111.662,z:-97.742,x:q.r,s:-1,upper:true,
      lanes:5,street:'Water St & Whitehall St'})
    for(const d of [-95.271,-75.375])
      blade(b,d,0,roof,3.611,connector(b,'to-R27',0,true),connector(b,'to-142'))
    blade(b,-132.173,.291,roof,3.707,connector(b,'to-R27'),connector(b,'to-142',1))
    blade(b,-149.134,.291,roof,3.707,connector(b,'to-142',-1),wayfinding(b,'Exit Staten Island Ferry'))
    for(const x of [-1.793,1.793])strip(b,q.a,-66.251,x,roof)
  })
  lamps(state,b,q,[-5.983,5.983])
  paidEntry(state,b,q)
  // The terminal mezzanine meets Whitehall at an oblique angle. Use
  // the same vertices for the full-width opening and its walking limits.
  const points=[at(south(0),seam[0],9.935),at(south(0),seam[1],9.935),
    at(q.axis,returnOpening[1],q.l),at(q.axis,returnOpening[0],q.l)]
  corridor(state,b,points,0,roof)
  wall(state,b,points[1],points[2],0,roof,blue)
  wall(state,b,points[3],points[0],0,roof,blue)
  run(state,b,street(0),()=>{
    for(const v of [-142.42,-138.346])strip(b,points[0][0],q.l,-v,roof)
    blade(b,-26.671,140.779,roof,3.271,connector(b,'to-R27'),connector(b,'to-142'))
    blade(b,-13.535,140.779,roof,3.271,connector(b,'to-R27',-1),connector(b,'to-142'))
  })

  const main=box(south(0),-87.616,-8.499,-9.935,9.935)
  const pearl=box(south(0),49.475,81.886,-8.208,8.208)
  for(const r of [main,pearl]){
    landing(state,b,r)
    for(const k of [-1,1,r===main?2:-2])side(state,b,r,k,roof,
      r===main&&k===1?[seam]:[],0)
    lamps(state,b,r,[-6.737,-3.787,3.787,6.737])
  }
  gate(state,b,main,-1,'Staten Island Ferry',8,true,'EL730')
  gate(state,b,pearl,1,'State St & Pearl St',6,true)
  run(state,b,main.axis,()=>{
    for(const d of [-51.185,-35.995])blade(b,d,0,roof,3.901,
      wayfinding(b,'Uptown & The Bronx','1','',true),wayfinding(b,'Exit Staten Island Ferry','RW'))
    blade(b,-66.021,5.273,roof,3.115,connector(b,'to-142',0,true),connector(b,'to-R27',-1))
    for(const x of [-5.796,5.796])blade(b,-76.881,x,roof,3.632,
      connector(b,'to-142',0,true),wayfinding(b,'Exit Staten Island Ferry'))
  })
  batteryWall(state,b,main)
}

export const ferry:District={
  name:'South Ferry–Whitehall Street',services,axis:transit,access:ferryAccess,wall:ferryWall,
  keepClear:(_,{deck,north,openings},offset)=>openings.some(q=>{
    const d=deck.d+offset*north
    return d>q.a-3.067&&d<q.z+3.067&&q.l<deck.right&&q.r>deck.left
  }),
  rails:line=>approaches(line.ctx[0],line.id==='142'?'end':undefined),
  layers:[
    {label:'Whitehall mezzanines',build:whitehall,motor:true},
    {label:'Peter Minuit Plaza',build:plaza}
  ],
  aisles:(_,parts)=>[
    {b:parts[0],axis:avenue(landingH),a:-67.835,z:-12.586,lanes:[-6.651,6.651],spacing:13.467},
    {b:parts[1],axis:avenue(0),a:-151.173,z:-68.269,lanes:[-3.148,1.837],spacing:13.82},
    {b:parts[1],axis:south(0),a:-84.545,z:-13.742,lanes:[-4.069,4.328],spacing:11.314}
  ]
}
