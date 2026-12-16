// Skyline Tower's independent mezzanine sits a few risers *below* the
// westbound platform. The eastern transverse passage crosses over it.
import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,blade,run,skin,corners,side,strip} from './hub-room.ts'
import {incline} from './hub-paid.ts'
import {queensBank,vending} from './queens-fares.ts'
import {pickets} from './verdi-gates.ts'
import {tower,glassLift} from './flushing-lift.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {exitSign} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {flight,slab,handrail} from './willets-point-steel.ts'
import {porcelain} from './bmt-ceramic.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {across,queens,curb,black,steel,sky,white} from './court-square-plan.ts'
import {elyStart as l,elyEnd as r,elyEdge} from './court-square-tile.ts'

const drop=.66
const platform=queens.grid
export const skyline={...platform,h:platform.h-drop}
const approach=across(skyline,0,0,-1)
export const skylineStreet={...approach,h:curb.h}
const light=0xf9f6ed,claret=0x7d2d30
const rise=curb.h-skyline.h,cover=rise+3.242
const gate=14.387,foot=17.613,roof=3.852
export const topEly=foot+stairRun(rise)
export const stairsEly=83.614
export const skyGate=85.817+3*.3915+.105+1.126
const lift=tower(approach,foot+1.216,skyGate,1.215,1.217)
const width=3.551
const landing=9.244
const start=85.711,end=start+drop*12.2
const center=10.257

function dropLanding(state:Layout,b:Batch){
  // The 3-lane turnstile bank faces a short split stair. The accessible
  // path turns 180 degrees on its way back toward the wide gate.
  const axis={...approach,h:platform.h},line=state.lines.get('F09')!
  const a=landing,z=a+1.136
  const x=82.697,w=3.267
  state.rooms.push(box(axis,-elyEdge-.915,a+.248,l,r),box(axis,a-.31,11.275,end-.332,r))
  state.blocks.push(box(approach,-elyEdge-.177,9.151,l,r),
    box(approach,a-.09,11.234,start+.262,r),
    box(approach,a-.056,z-.21,x-w/2,x+w/2))
  for(const k of [-1,1])line.flights.push({axis,ctx:line.ctx[0],from:platform.h,to:skyline.h,
    o:{a,z,l:x+(k-1)*w/4,r:x+(k+1)*w/4,ascent:-1,ramp:true,rise:drop,opening:'down'}})
  run(state,b,axis,()=>{
    slab(b,-elyEdge,a,l,r,0,drop,0xb2aba1)
    slab(b,a,11.275,end,r,0,drop,0xb2aba1)
    for(let i=0;i<4;i++){
      const d=a+i*.284,h=-i*drop/4
      slab(b,d,d+.284,x-w/2,x+w/2,h,.191,0x7f8082)
      b.box('steel',d+.253,x,h+.007,w,.014,.062,black)
      if(!i)b.box('paint',d+.185,x,h+.008,w,.015,.073,0xfddd52)
    }
    for(const q of [x-w/2,x,x+w/2])handrail(b,a,z,q,0,-drop)
    for(const q of [84.49,95.851]){
      state.blocks.push(box(axis,8.971,9.247,q-.119,q+.119))
      b.box('column',9.109,q,1.524,.289,3.048,.208,claret)
      b.box('paint',9.109,q,.157,.334,.314,.257,claret)
    }
    const sign=exitSign(b,'23 St & 44 Dr')
    blade(b,8.723,x,2.847,3.178,sign,wayfinding(b,'Manhattan','EF'))
    blade(b,8.723,90.081,2.847,2.83,wayfinding(b,'Elevator to street'),wayfinding(b,'Manhattan','EF'))
  })
  incline(state,b,line,skyline,start,end,-center,1.932,platform.h,2.742)
  run(state,b,skyline,()=>{
    const mesh=exteriorSkin(b,'wire')
    for(const k of [-1,1]){
      const u=-center+k*.965
      b.sweep(mesh,start,end,[[u,0],[u,drop+1.16]],0x74787a,.79)
      for(const h of [drop+.114,drop+1.139])b.pipe('steel',start,end,u,h,.028,steel)
      for(let i=0;i<=6;i++)b.pole('steel',start+i*(end-start)/6,u,.893,.027,1.795,steel)
    }
  })
}

function vestibule(state:Layout,b:Batch){
  const q=box(approach,-elyEdge,foot,l,r)
  skin(state,b,corners(q),skyline.h)
  skin(state,b,corners(q),skyline.h+roof,[],true)
  state.rooms.push({...q,z:q.z+.267})
  for(const k of [-1,1])side(state,b,q,k,roof,[],0)
  const end=2*85.817-l
  queensBank(state,b,approach,gate,l,end,1,'23 St & 44 Dr','EF',3.063,3,'',0,'Manhattan only')
  state.blocks.push(box(approach,gate-.235,gate+.235,end,r))
  run(state,b,approach,()=>{
    pickets(b,gate,end,r,0,2.811)
    b.box('cement',gate,(l+r)/2,3.354,r-l,.991,.462,0xe5e4de)
    for(const d of [9.074,11.747,15.81]){
      b.box('paint',d,(l+r)/2,roof-.246,r-l,.362,.216,0xdfdacf)
      for(let x=l+1.673;x<r-.98;x+=3.131){
        b.box('steel',d,x,roof-.535,2.267,.149,.32,white)
        b.box('lamp',d,x,roof-.618,2.176,.054,.239,0xfff6e4)
      }
    }
    for(let x=l+2.776;x<r;x+=3.131){
      b.box('cement',12.898,x,roof-.149, .199,.291,9.407,0xe3e1db)
      for(const k of [-1,1])b.pipe('paint',8.311,13.903,x+k*.164,roof-.206,.023,white)
    }
    const tile=porcelain(b)
    for(const x of [86.035,92.51]){
      b.box('column',8.201,x,1.896,.394,3.785,.389,claret)
      b.box(tile,8.201,x,1.883,.381,3.153,.434,light)
      b.box('stone',8.201,x,.744,.426,.218,.463,0x565554)
      state.blocks.push(box({...approach,h:platform.h},7.992,8.417,x-.226,x+.226))
    }
  })
  dropLanding(state,b)
  vending(state,b,skyline,93.165,-17.118,1,2)
}

function atrium(state:Layout,b:Batch){
  const axis=approach,q=box(axis,foot,topEly+3.645,l,r)
  const low=stairsEly-width/2,high=stairsEly+width/2
  const hall=skylineStreet
  // The outside wall of the tower opens on its sidewalk. Leave a
  // separate slit through both the map pavement and the upper slab.
  const floor=box(hall,foot,topEly+3.665,l,r)
  state.rooms.push(floor,box(hall,topEly+2.525,topEly+6.067,l-1.348,r+1.348))
  state.blocks.push(box(hall,foot-.151,topEly-.256,low-.077,high+.077))
  const stair=box(hall,foot+.002,topEly,low,high)
  skin(state,b,corners(floor),curb.h,[stair,lift])
  skin(state,b,corners(q),skyline.h+cover,[],true)
  for(const k of [-1,1])side(state,b,q,k,cover,[],0)
  side(state,b,q,2,rise,[],0)
  side(state,b,q,-2,roof,[[low,high],[skyGate-1.215,skyGate+1.215]],0)
  glassLift(state,b,lift,'EL482X',[
    [skyline.h,'23 St fare control','Elevator to street',''],
    [curb.h,'Street','Manhattan only','EF',true]
  ],3.083)
  flight(state,b,axis,foot,topEly,stairsEly,width,0,rise,2,true,0x8e8f92)
  run(state,b,axis,()=>{
    const tile=porcelain(b)
    for(const x of [low-.19,high+.19]){
      b.box(tile,(foot+topEly)/2,x,rise/2,.211,rise,topEly-foot,light)
      b.box('steel',(foot+topEly)/2,x,rise+.061,.251,.133,topEly-foot,steel)
      for(let i=0;i<8;i++){
        const d=foot+(i+.5)*(topEly-foot)/8
        b.box('glass',d,x,rise+.646,.061,1.119,(topEly-foot)/8-.026,sky)
        b.box('chrome',d,x,rise+1.208,.058,.054,(topEly-foot)/8,steel)
      }
    }
    for(const h of [.051,rise/2+.043,rise+.018])
      b.box('paint',foot+(topEly-foot)*h/rise,stairsEly,h,width,.041,.133,0xffde41)
    b.box(tile,foot,(l+r)/2,(cover+roof)/2,r-l,cover-roof,.216,light)
    b.box('glass',foot,stairsEly,rise+.601,width,1.127,.083,sky)
    b.box('steel',foot,stairsEly,rise+1.174,width,.084,.079,steel)
    b.box('cement',foot,(l+r)/2,roof+.066,r-l,.243,.231,light)
    blade(b,foot-.598,stairsEly,roof-.336,width-.113,exitSign(b,'Street'),wayfinding(b,'Manhattan','EF'))
    strip(b,foot+.301,topEly+3.348,stairsEly-.867,cover-.098)
    strip(b,foot+.301,topEly+3.348,stairsEly+.867,cover-.098)
    for(let d=foot+1;d<topEly+3;d+=1.219)
      b.box('paint',d,(l+r)/2,cover-.165,r-l,.198,.151,white)
    const out=q.z-.137
    for(const x of [l,l+.813,86.195,90.342,93.186,r])
      b.box('column',out,x,rise+1.579,.137,3.343,.159,steel)
    for(const [a,z] of [[l,l+.813],[86.195,90.342],[90.342,r]]){
      b.box('glass',out,(a+z)/2,rise+1.613,z-a,3.182,.071,sky)
      state.blocks.push(box(hall,out-.06,out+.06,a,z))
    }
    blade(b,out-.326,83.868,cover-.175,4.132,exitSign(b,'23 St & 44 Dr'),wayfinding(b,'Court Sq–23 St Station','EFG7'))
  })
}

export function skylineTower(state:Layout,b:Batch){
  vestibule(state,b)
  atrium(state,b)
}
