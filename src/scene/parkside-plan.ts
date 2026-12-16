// Parkside Avenue has two pairs of opposing stairs into a single room.
// The isolated Woodruff exit takes southbound passengers to Ocean Avenue
// through a short passage outside the west platform wall.
import type {Batch} from './geometry.ts'
import type {Layout,Point} from './hub-plan.ts'
import {street,mapped} from './hub-plan.ts'
import {box,room,run,side,skin,strip} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {climb} from './hub-short-flight.ts'
import {directions,spans} from './outdoor-members.ts'
import {stationBooth} from './outdoor-concourse.ts'
import {wayfinding} from './union-stairs.ts'
import {machine} from './sheepshead-finish.ts'
import {facing,green,navy,silver} from './sheepshead-plan.ts'
import {conventional} from './brighton-kings-gates.ts'
import {atStreet,deck} from './brighton-cut.ts'

export const top=atStreet('D27'),rise=top.h
export const split=2.511,half=1.719,stair=1.932
export const center=(k:number)=>k>0?9.545:-9.529
export const front=-7.957,left=-7.891,right=5.174,gate=-1.549,main=-1.164
export const door=1.366,doors=[-4.551,1.918]
export const hall=box(top,front,split+half+8.741,-11.222,11.227)
export const rear=hall.z
export const mouth=-91.358,exit=-11.417,pass=-13.448,reach=1.188
export const foot=-111.411,head=-118.819
const clear=2.552,steel=0x30373a

function tunnel(state:Layout,b:Batch){
  const east=pass+reach,west=pass-reach
  const q=box(deck,foot-.413,mouth+1.339,west,east)
  state.rooms.push(q,box(deck,mouth-1.127,mouth+1.117,east-.573,-9.911))
  side(state,b,q,-1,clear,[],green)
  side(state,b,q,1,clear,[[mouth-1.133,mouth+1.129]],green)
  side(state,b,q,2,clear,[],green)
  skin(state,b,[[west,foot],[west,q.z],[east,q.z],[east,mouth+1.127],[-11.119,mouth+1.127],
    [-11.119,mouth-1.133],[east,mouth-1.133],[east,foot]],0,[],false,1.083)
  run(state,b,deck,()=>{
    b.box('cement',(foot+q.z)/2,pass,clear+.147,reach*2,.294,q.z-foot,0xc6b8a2)
    strip(b,foot+.051,mouth+.986,pass,clear)
    b.box('column',foot+5.347,pass,2.257,1.907,.379,.106,navy)
    const s=facing(b,foot+5.347,pass,1)
    s.sign(wayfinding(b,'Exit Woodruff Av'),.061,0,2.257,1.838,.347,1)
    climb(state,b,deck,foot,head,pass,1.997,rise,23)
    for(const k of directions){
      const x=pass+k*reach
      b.box('cement',(foot+head)/2,x,rise/2,.254,rise,foot-head,0xafa187)
      b.box('column',(foot+head)/2,x,rise+.074,.317,.223,foot-head,green)
      b.box('paint',mouth+k*1.156,(east-11.117)/2,1.257,-11.117-east,2.583,.136,steel)
      b.box('column',(foot+head)/2,x,rise+1.135,.095,.095,foot-head,green)
      for(let j=0;j<=34;j++){
        const d=head+j*(foot-head)/34
        b.pole('column',d,x,rise+.564,.022,1.121,green)
      }
    }
    b.box('column',foot,pass,rise+1.089,2.344,.106,.107,green)
    for(let i=-7;i<=7;i++)b.pole('column',foot,pass+.149*i,rise+.569,.027,1.135,green)
    b.box('column',foot,pass,rise+.527,2.314,.651,.08,navy)
    facing(b,foot,pass,-1).sign(wayfinding(b,'No Entry'),.052,0,rise+.528,2.296,.617,1)
  })
  run(state,b,street(0),()=>{
    const p=facing(b,exit,-mouth,-1)
    // A single high revolving exit, shown in its open position. Its
    // return comb and the two far vanes stay outside the through lane.
    b.pole('steel',exit,-mouth+.443,1.104,.051,2.221,silver)
    for(let j=0;j<10;j++){
      const h=.115+j*.21
      for(const k of directions){
        b.rod('steel',p.at(0,.443,h),p.at(k*.553,.885,h),.031,silver)
        b.rod('steel',p.at(k*.566,-.736,h+.094),p.at(k*.566,-.438,h+.094),.026,silver)
      }
    }
    for(const k of directions){
      p.box('column',0,k*1.073,1.167,.123,2.327,.179,green)
      p.box('column',0,k*.871,2.122,.436,.132,1.267,steel)
      for(let j=-4;j<=4;j++)b.pole('steel',exit+j*.123,-mouth+k*.603,1.129,.026,2.236,silver)
      state.blocks.push(box(deck,mouth+k*.458,mouth+k*1.183,exit-.563,exit+.563))
    }
    p.box('rubber',0,0,2.347,2.266,.39,.762,navy)
    p.sign(wayfinding(b,'Exit Woodruff Av'),-.391,0,2.343,2.198,.365,-1)
    p.sign(wayfinding(b,'No Entry'),.391,0,2.343,2.198,.365,1)
  })
}

export function exitOnly(_state:Layout,p:Point,next:Point){
  if(Math.abs(p.h)>.001||Math.abs(p.v-mouth)>1.567)return
  if(p.u<exit&&next.u>=exit)return p
  if(next.u< -10.51&&next.u> -12.03&&Math.abs(next.v-mouth)>.371)return p
}

function lobby(state:Layout,b:Batch){
  const {a,z,l,r}=hall,roof=3.536
  const holes=cuts(state,rise).holes.map(o=>({...mapped(o.axis,o,top),axis:top}))
  room(state,b,hall,roof,holes,[],1.158)
  const gaps:[number,number][]=doors.map(u=>[u-door,u+door])
  for(const k of [-1,1,-2,2])side(state,b,hall,k,roof,k===-2?gaps:[],green)
  for(const [u,v] of gaps)state.rooms.push(box(top,a-.619,a+.617,u,v))
  run(state,b,top,()=>{
    spans(a,z,l,r,holes,(a,z,l,r)=>{
      b.box('cement',(a+z)/2,(l+r)/2,-.237,r-l,.436,z-a,0xb8aa8a)
    })
    conventional(state,b,top,gate,-1,main,-8.434,8.461,'Q','Parkside Av',3)
    stationBooth(facing(b,-4.009,5.829,-1),0,0,green)
    state.blocks.push(box(top,-5.181,-2.814,4.607,7.142))
    for(const d of [-5.989,-3.922])machine(state,b,d,-7.311,top)
    for(const k of directions){
      state.blocks.push(box(top,front,gate-.279,k*8.143,k*8.517))
      b.box('paint',(front+gate)/2,k*8.319,1.637,.229,3.294,gate-front,green)
    }
    for(const x of [-7.124,-4.167,-1.236,1.76,4.783,7.431])strip(b,a+.187,z-.143,x,roof-.049)
  })
  return [{axis:street(rise),a:-7.973,z:7.876,lanes:[-split-.634,-split+.634],spacing:4.389}]
}

export function parkRooms(state:Layout,b:Batch){
  const aisles=lobby(state,b)
  tunnel(state,b)
  state.rooms.push({...box(top,-17.482,front,-20.669,11.414),boundary:[[-.777,1,-24.41]]},
    box(top,head-6.816,head+.014,pass-2.944,pass+2.446))
  return [...aisles,{axis:street(rise),a:-15.433,z:7.648,lanes:[11.873,14.675],spacing:8.184}]
}
