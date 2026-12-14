// 42 St–Bryant Park and 5 Av. Greater East Midtown FEIS Fig 12-24,
// Tables 12.34-37, MTA platform drawings (GEM slides 15-16) and the
// 2021 Times Square passage. All distances follow the individual lines.
import type {Crossing} from './paid-station.ts'
import {avenue,roomFrame,type Line,type Layout,type Flight} from './hub-plan.ts'
import {box,blade,run} from './hub-room.ts'
import {incline} from './hub-paid.ts'
import {lobby,girders} from './paid-halls.ts'
import {cuts,wells} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {parkWall,passageEnd,closedEntrance} from './bryant-finish.ts'

const ind=4.118,roof=3.017,flushing=-3.718,irt=.716
const valley=.174,cross=39.224,turn=104.167
const park=12.488,throat=108.775,west=ft(18),width=ft(20)
const fifth=202.334,north=61.914
const to7='to-724',toInd='to-D16',shuttle='to-902'
const frames=(h:number)=>roomFrame(0,north,h,Math.PI/2)
function ft(n:number){return n*.3048}
const at=(line:Line,q:Flight)=>((q.o.a+q.o.z)/2-line.axis.d)*q.ctx.north

function access(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown
  if(line.id==='724'){
    // P7 to P2, reading from the Bryant Park end toward Fifth Avenue.
    const q=wells(ctx,line,irt,roof,'Queens & Hudson Yards','7',toInd)
    for(const [u,d,w] of [[129.46,1,7.75],[152.31,1,8],[173.832,1,8],
      [201.32,-1,8],[224.382,-1,8],[237.1,1,8.25]])q.stairs(u-fifth,d,ft(w))
    return
  }
  // P13 and P14 alone lead to the north fare control. The shuttle
  // stairs immediately south of them do not join either fare array.
  const via=up?'Uptown, The Bronx & Queens':'Downtown & Brooklyn'
  const q=wells(ctx,line,ind,roof,via,'BDFM',to7)
  const exits=wells(ctx,line,ind,roof,via,'BDFM',undefined,'Exit 40 St & 6 Av')
  exits.stairs(-61.726,-1,ft(6.75))
  exits.stairs(-48.93,1,ft(6.67))
  exits.stairs(-19.75,1,ft(up?6.5:6.67))
  q.stairs(12.714,-1,ft(6.75))
  q.stairs(31.116,1,ft(6.75))
  q.stairs(47.713,-1,ft(6.75))
  q.stairs(63.42,1,2.08,0,shuttle)
  wells(ctx,line,ind,roof,via,'BDFM',undefined,'Exit 42 St & 6 Av').stairs(83.07,1,ft(10))
}

function sixthAvenue(state:Layout,b:Batch){
  const line=state.lines.get('D16')!,axis=avenue(ind)
  const main=box(axis,-82.447,55.709,-park,park)
  const stairs=cuts(state,ind,(line,q)=>at(line,q)<55)
  lobby(state,b,line,main,roof,{...stairs,warm:true,
    band:0xac4e21,lights:[-9.708,-3.593,3.593,9.708],open:[
      {k:1,d:cross,w:width},
      {k:2,d:0,w:11.54,exit:'42 St & 6 Av • Bryant Park',lanes:6,lift:'EL294X'},
      {k:-2,d:0,w:15.744,exit:'40 St & 6 Av',lanes:8,lift:'EL295X'}
    ]})
  girders(state,b,line,main,roof,0xa6471f,[-8.453,-3.728,3.728,8.453],-73.647,6.096)
  const north=box(axis,75.079,101.15,-11.29,11.29)
  lobby(state,b,line,north,roof,{...cuts(state,ind,(line,q)=>at(line,q)>74),
    band:0xa34d25,lights:[-9.116,-3.702,3.702,9.116],open:[
      {k:2,d:0,w:12.602,exit:'42 St & 6 Av • North side',lanes:5,lift:'EL287X'}
    ]})
  girders(state,b,line,north,roof,0xa44223,[-3.673,3.673],77.53)
  const bridge=box(axis,56.841,73.788,-11.157,11.157)
  lobby(state,b,line,bridge,roof,{...cuts(state,ind,(line,q)=>at(line,q)>55&&at(line,q)<74),
    band:0x35585c,lights:[-9.196,-3.765,3.765,9.196],open:[
      {k:-1,d:70.556,w:3.18}
    ]})
  const west=roomFrame(-11.157,70.556,ind,-Math.PI/2)
  const link=box(west,0,15.48,-1.59,1.59)
  lobby(state,b,line,link,roof,{lights:[0],band:0x426960,open:[{k:-2,d:0,w:3.18}]})
  passageEnd(state,b,west,link.z)
  const leave=wayfinding(b,'Exit 40 St & 6 Av')
  const across=connector(b,to7)
  run(state,b,axis,()=>{
    for(const d of [-67.22,-3.16,24.02])blade(b,d,0,roof,3.298,across,leave)
    blade(b,41.01,0,roof,3.32,connector(b,to7,1),connector(b,to7,-1))
    blade(b,91.21,0,roof,3.717,wayfinding(b,'Exit 42 St & 6 Av'),wayfinding(b,'Downtown & Uptown','BDFM'))
    blade(b,69.265,0,roof,3.7,connector(b,shuttle,-1),connector(b,shuttle,1))
  })
  return [{axis,a:-76.07,z:53.118,lanes:[-2.1,-.7,.7,2.1],spacing:11.76},
    {axis,a:76.68,z:99.968,lanes:[-1.791,-.597,.597,1.791],spacing:16.92}]
}

function passage(state:Layout,b:Batch){
  const line=state.lines.get('D16')!
  // A long shallow descent then a short ramp up beside R500. Grades
  // are estimates. Each handrail, tile field and walking plane share it.
  const axis=roomFrame(0,cross,ind,Math.PI/2)
  const y=2.801
  incline(state,b,line,axis,park,turn,0,width,valley,y,true)
  parkWall(state,b,axis,park,turn,width,valley,y)
  const corner=roomFrame(throat,cross,valley)
  lobby(state,b,line,box(corner,-width/2,width/2,turn-throat,4.319),y,{lights:[-.95,1.14],
    open:[{k:-1,d:0,w:width},{k:2,d:0,w:west}]})
  incline(state,b,line,corner,width/2,north-cross-6.83,0,west,irt,y,true)
  run(state,b,corner,()=>{
    blade(b,.804,0,y,2.983,connector(b,to7),connector(b,toInd,-1))
  })
  return [{axis,a:park+.596,z:turn-.597,lanes:[-1.826,-.598,.598,1.826],spacing:12.636,
    grade:(u:number)=>(valley-ind)*(u-park)/(turn-park)}]
}

function fifthAvenue(state:Layout,b:Batch){
  const line=state.lines.get('724')!
  const axis=frames(irt),upper=irt+.741
  const runway=box(axis,117.15,244.414,-6.361,6.361)
  lobby(state,b,line,runway,roof,{...cuts(state,irt),warm:true,lights:[-4.417,-2.552,2.552,4.417],
    open:[{k:-2,d:0,w:10.682},{k:2,d:0,w:8.016}],band:0x5d6a5e})
  girders(state,b,line,runway,roof,0x405047,[-5.566,5.566],121.44,6.096,0)
  lobby(state,b,line,box(axis,100.438,117.15,-6.83,6.83),roof,{warm:true,lights:[-3.265,3.265],
    open:[{k:-1,d:throat,w:8.271,exit:'42 St & Bryant Park',lanes:2},
      {k:1,d:throat,w:west},{k:2,d:0,w:10.682}]})
  incline(state,b,line,axis,244.414,260.198,0,8.016,upper,roof,true)
  const end=frames(upper)
  lobby(state,b,line,box(end,260.198,276.399,-7.773,7.773),roof,
    {lights:[-4.214,0,4.214],open:[{k:-2,d:0,w:8.016},
      {k:2,d:0,w:13.969,exit:'5 Av & 42 St • Library',lanes:8}]})
  closedEntrance(state,b,axis,143.27,-6.361,roof)
  const go=wayfinding(b,'Exit 5 Av & 42 St'),back=connector(b,toInd)
  run(state,b,axis,()=>{
    for(const d of [119.756,190.136,213.141,243.419])blade(b,d,0,roof,2.94,go,back)
    blade(b,110.114,0,roof,3.113,wayfinding(b,'Flushing & Hudson Yards','7'),connector(b,toInd,-1))
  })
  return [{axis,a:119.02,z:242.149,lanes:[-4.11,-2.677,2.677,4.11],spacing:19.785}]
}

export const bryant:Crossing={
  tracks:{D16:{service:'F',grid:avenue(0)},'724':{service:'7',grid:roomFrame(fifth,north,flushing,Math.PI/2)}},
  access,
  parts:[
    {name:'Sixth Avenue',make:sixthAvenue,show:p=>p.u<64},
    {name:'Bryant Park passage',make:passage,show:p=>p.u<161},
    {name:'Fifth Avenue',make:fifthAvenue,show:p=>p.u>55}
  ]
}
