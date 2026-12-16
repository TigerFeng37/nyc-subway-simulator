// Second Place. P1 and P2 are the short first flights at the widened
// end of each side platform. Turn inward at their landings to climb M1
// and M2 to the paid crossover, or exit through the east HEETs at P2.
import {PI,HALF,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,street,roomFrame,mapped,position,type Axis,type Layout,type Line} from './hub-plan.ts'
import {box,run,strip,wall} from './hub-room.ts'
import {wayfinding} from './union-stairs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {booth} from './atlas-stack-gates.ts'
import {fence,cage,turnstiles,ticketMachine} from './bergen-control.ts'
import {streetSteps} from './bergen-street.ts'
import {carrollArrows,carrollTiles} from './carroll-tile.ts'
import {porcelain} from './bmt-ceramic.ts'

const stair=1.162,bridge=4.012
const foot=-77.268,turn=foot-1.988,front=-79.368,back=-82.792
const outer=17.216,corner=14.08,inside=9.436,north=-59.814,south=-93.412
const gate=-85.294
const pale=0xe4decb,iron=0x25504a

export function placeMouth(ctx:BayContext,line:Line){
  ctx.fare((north+south)/2,'2 Place & Smith St',north-south,undefined,true)
  const s=ctx.deck.uptown?1:-1
  // Cross stairs cut the slab above the landward part of the platform.
  // Leave the train doors and the aisle between the posts unobstructed.
  const q=mapped(avenue(0),box(avenue(0),back-.091,front+.091,s*inside,s*outer),line.axis)
  ctx.openings.push({...q,opening:'up',entry:false})
  ctx.blocks.push(q)
}

function stairway(state:Layout,b:Batch,ctx:BayContext,axis:Axis,length:number,width:number,rise:number,n:number){
  const {h}=axis
  const o={a:0,z:length,l:-width/2,r:width/2,opening:'up' as const,ascent:1,rise,ramp:true}
  state.main.flights.push({ctx,axis,o,from:h,to:h+rise,divided:true})
  run(state,b,axis,()=>{
    const tread=length/n,r=rise/n
    for(let i=0;i<n;i++){
      const d=(i+.5)*tread,y=(i+1)*r
      b.box('cement',d,0,y/2,width-.031,y,tread+.004,0x777568)
      b.box('paint',d-tread/2+.027,0,y-.023,width-.031,.053,.061,
        i===0||i===n-1?0xedc137:0xb2b2a5)
      if(i===0||i===n-1)b.box('paint',d,0,y+.002,width-.031,.009,tread-.016,0xe6ba2d)
    }
    for(const s of [-1,0,1]){
      const u=s*(width/2-.117)
      b.rod('chrome',b.coord(0,u,.971),b.coord(length,u,rise+.971),.034,0xbac0b8)
      for(let j=0;j<=4;j++){
        const d=length*j/4,height=rise*j/4
        b.pole('steel',d,u,height+.478,.027,.984,0xabaeaa)
        b.pole('chrome',d,u,height+.062,.046,.122,0x999e97)
      }
    }
  })
}

function southEnd(state:Layout,b:Batch,ctx:BayContext){
  const {deck}=ctx,s=deck.uptown?1:-1
  const face=position(state.main.axis,deck.d,deck.inward>0?deck.right:deck.left).u
  const x=(v:number)=>s*v
  const low=avenue(0),mid=avenue(stair),t=porcelain(b)
  const width=outer-corner,center=(outer+corner)/2
  state.rooms.push(box(low,turn-.391,north,face-s*.814,x(outer)))
  state.blocks.push(box(low,turn-1,foot-.276,x(corner),x(outer)))
  // A turn at the first landing leads to the overhead bridge. At the
  // east end two high gates share the landing with the lower flight.
  state.rooms.push(box(mid,(s>0?gate+.817:back-.409),turn+.468,x(corner-.448),x(outer)))
  stairway(state,b,ctx,roomFrame(x(center),foot,0,PI),foot-turn,width,stair,7)
  stairway(state,b,ctx,roomFrame(x(corner),(front+back)/2,stair,-s*HALF),corner-inside,
    front-back,bridge-stair,17)
  run(state,b,low,()=>{
    const edge=x(outer),half=(face+edge)/2
    b.sweep('cement',south,north,[[face,0],[edge,0]],0x898679,1.829)
    b.sweep('cement',front,north,[[face,3.446],[edge,3.446]],0xf7f5ed,1.83)
    b.sweep('base',front,north,[[face,3.438],[face,3.664]],pale)
    if(s>0){
      carrollTiles(b,south,gate-3.047,edge,-s,0,4.038)
      carrollTiles(b,gate-.869,north,edge,-s,0,4.038)
    }else carrollTiles(b,south,north,edge,-s,0,4.038)
    for(let d=north-1.29;d>turn;d-=2.286)
      b.box('cement',d,half,3.328,Math.abs(edge-face),.236,.253,0xd9d7cb)
    for(const u of [13.55,15.989])strip(b,turn+.126,north-.141,x(u),3.1)
    for(const d of [-63.246,-67.818,-72.39,-76.962]){
      const u=x(12.849)
      b.box('column',d,u,1.62,.518,3.259,.489,iron)
      b.box('base',d,u,3.168,.736,.285,.7,pale)
      b.box('cement',d,u,.062,.541,.131,.503,0x817f72)
      state.blocks.push(box(low,d-.255,d+.255,u-.261,u+.261))
    }
    for(const d of [-66.764,-72.754]){
      b.box('column',d,edge-s*.038,1.383,.067,1.674,1.093,0x303435)
      b.face(d<-70?'ad1':'ad2',d,edge-s*.081,1.383,1.027,1.591,-s*HALF)
    }
    const sign=wayfinding(b,'Exit 2 Place & Smith St')
    const across=wayfinding(b,s>0?'Coney Island & Church Av':'Manhattan & Queens','FG')
    for(const [u,key] of [[15.551,sign],[12.528,across]] as const){
      b.box('column',-74.048,x(u),2.583,3.004,.417,.067,0x232424)
      flushPanel(b,key,-74.048,x(u),2.583,2.969,.389,.047)
      for(const k of [-1,1])b.box('steel',-74.048,x(u)+k*1.221,3.039,.03,.542,.027,0x3d4445)
    }
    // The width returns behind the stairs. A room at the inaccessible
    // far corner closes the end beside the local track.
    b.sweep(t,south,back,[[face,0],[face,3.493]],0xe7e4d8,1.829)
    b.box('cement',(front+back)/2,x((inside+corner)/2),stair/2,corner-inside,stair,front-back-.033,0x767467)
    b.box('base',(turn+front)/2,x(center),3.647,width,.438,turn-front,pale)
    b.box('base',(turn+foot)/2,x(corner-.027),.622,.073,1.244,foot-turn,pale)
    b.box('base',(front+back)/2,x(inside-.051),1.939,.124,3.941,front-back,pale)
  })
  wall(state,b,[face,north],[x(outer),north],0,3.43,0x2b6033)
  wall(state,b,[face,south],[x(outer),south],0,3.49,0x2b6033)
  for(const d of [front,back])wall(state,b,[x(inside),d],[x(corner),d],0,bridge+2.62,0)
  run(state,b,mid,()=>{
    const end=s>0?gate-3.57:back-.422
    b.sweep('cement',end,turn,[[x(corner),0],[x(outer),0]],0x938f82,1.829)
    b.sweep('cement',end,turn,[[x(corner),2.763],[x(outer),2.763]],pale,1.524)
    strip(b,end+.146,turn-.164,x(center),2.758)
    if(s<0)return
    b.box('rubber',gate+.797,x(center),2.387,2.746,.399,.074,0x1d2020)
    flushPanel(b,wayfinding(b,'Exit 2 St & Smith St'),gate+.797,x(center),2.387,2.72,.37,.049)
  })
  if(s>0)run(state,b,street(stair),()=>{
    cage(b,center-.711,-gate,1,false);cage(b,center+.711,-gate,1,false)
    for(const u of [corner+.035,outer-.035])b.box('column',u,-gate,1.36,.197,2.727,.244,iron)
    const edge=outer+5.623,exit=-gate+1.958
    b.sweep('cement',outer,edge,[[exit-1.089,0],[exit+1.089,0]],0x938f82,1.829)
    for(const x of [exit-1.089,exit+1.089])b.sweep(t,outer,edge,[[x,0],[x,5.49]],pale,1.829)
    b.box('base',edge,exit,2.764,2.18,5.532,.077,0xd7d7cf)
    b.rod('strip',b.coord(outer,exit,2.686),b.coord(edge,exit,5.417),.078,0xfff3d7)
    streetSteps(b,edge,exit,1)
  })
  wall(state,b,[x(corner),s>0?gate-3.57:back-.422],[x(outer),s>0?gate-3.57:back-.422],stair,2.76,0)
  wall(state,b,[x(corner),back],[x(corner),s>0?gate-3.57:back-.422],stair,2.76,0)
  run(state,b,roomFrame(x(corner),(front+back)/2,stair,-s*HALF),()=>{
    const span=corner-inside
    for(let i=0;i<17;i++){
      const u=(i+.5)*span/17,v=2.757+(i+1)*(bridge-stair)/17
      b.box('base',u,0,v,front-back+.011,.24,span/17+.018,pale)
    }
    for(const k of [-1,1])b.rod('strip',b.coord(.162,k*.984,2.589),
      b.coord(span-.123,k*.984,bridge-stair+2.489),.046,0xfff6dc)
  })
}

function overpass(state:Layout,b:Batch){
  const high=avenue(bridge),rear=gate-5.822
  state.rooms.push(box(high,gate+.864,front,-inside-.41,inside+.41))
  for(const d of [front,rear])wall(state,b,[-inside,d],[inside,d],bridge,2.673,0)
  for(const x of [-inside,inside])wall(state,b,[x,rear],[x,back],bridge,2.673,0)
  run(state,b,high,()=>{
    b.sweep('cement',rear,front,[[-inside,0],[inside,0]],0x928c7d,1.829)
    b.sweep('base',rear,front,[[-inside,2.673],[inside,2.673]],pale,2.438)
    streetSteps(b,rear+.132,.235,-1)
    ticketMachine(b,rear+.459,3.216,-1)
    for(let x=-8;x<9;x+=2.286)b.box('cement',(rear+front)/2,x,2.59,.232,.166,front-rear,pale)
    carrollArrows(b,front-.091)
  })
  run(state,b,street(bridge),()=>{
    for(const v of [-front+.984,-back+.417])strip(b,-8.064,8.064,v,2.489)
    strip(b,-inside,inside,-gate+1.761,2.489)
    for(const k of [-1,1]){
      const key=wayfinding(b,k>0?'Manhattan & Queens':'Coney Island & Church Av','FG','',true)
      b.box('rubber',k*8.285,81.101,2.267,2.72,.41,.055,0x212527)
      flushPanel(b,key,k*8.285,81.101,2.267,2.691,.382,-k*.046)
      const link=wayfinding(b,k<0?'Manhattan & Queens':'Coney Island & Church Av','FG')
      flushPanel(b,link,k*8.285,81.101,2.267,2.691,.382,k*.046)
      for(const x of [80.01,82.192])b.box('steel',k*8.285,x,2.569,.031,.227,.031,0x565755)
    }
    fence(b,-inside,-2.797,-gate,1)
    fence(b,-2.797,-1.487,-gate,1,true)
    turnstiles(b,-1.3455,-gate,1,3)
    fence(b,1.487,inside,-gate,1)
    booth({...state.main.ctx[0],b},-2.189,-gate+2.461,-1,0,'N535')
    b.box('rubber',0,-gate-.876,2.271,.055,.421,2.621,0x17201d)
    b.face(wayfinding(b,'Exit 2 Place & Smith St'),0,-gate-.918,2.271,2.597,.378,-HALF)
  })
}

export function secondPlace(state:Layout,b:Batch){
  for(const ctx of state.main.ctx)southEnd(state,b,ctx)
  overpass(state,b)
  return [{axis:street(bridge),a:-8.26,z:8.26,lanes:[81.519],spacing:9.33}]
}
