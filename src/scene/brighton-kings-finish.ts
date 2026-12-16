import type {Batch} from './geometry.ts'
import {type Layout,street} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {helpPoint,litterBin} from './nyc-furniture.ts'
import {directions} from './outdoor-members.ts'
import {wayfinding} from './union-stairs.ts'
import {ground,navy,facing,silver} from './sheepshead-plan.ts'
import {machine,column,seating,restrooms} from './sheepshead-finish.ts'
import {kingsEnamel,stairArt} from './brighton-kings-art.ts'
import {highway,highwayNorth} from './brighton-kings-plan.ts'

function point(state:Layout,b:Batch,d:number,x:number){
  helpPoint(b,d,x,0,-Math.sign(x))
  state.blocks.push(box(ground,d-.161,d+.161,x-.124,x+.124))
}

function labels(b:Batch,d:number,x:number,k:number,services='BQ'){
  const a=facing(b,d,x,k)
  const text=x>0?'Manhattan':services==='BQ'?'Brighton Beach & Coney Island':'Coney Island'
  a.box('rubber',0,0,2.314,2.734,.387,.101,navy)
  for(const s of directions){
    a.sign(wayfinding(b,text,services),.056*s,0,2.314,2.728,.385,s)
    a.box('steel',0,.947*s,2.666,.039,.346,.039,silver)
  }
}

function kings(state:Layout,b:Batch){
  const h=highway,w=highwayNorth.half
  machine(state,b,16.377,-7.476)
  machine(state,b,16.377,-5.879)
  machine(state,b,43.591,w-.592)
  run(state,b,street(0),()=>machine(state,b,23.377,51.196,street(0)))
  restrooms(b,-14.719,-h.half)
  seating(state,b,4.281,h.half-.419)
  seating(state,b,66.173,-w+.409)
  for(const k of directions){
    for(const d of [-16.711,-6.184,5.281,58.188,68.914,79.227,-35.819,-61.356,-73.647])
      column(state,b,d,k*3.432)
    for(const d of [8.441,53.497,-55.734])labels(b,d,k*3.428,1)
    point(state,b,10.218,k*11.642)
    point(state,b,58.418,k*9.976)
    point(state,b,-58.974,k*10.504)
    kingsEnamel(b,4.105,k*h.half,7.128)
    kingsEnamel(b,60.917,k*w,7.128)
  }
  for(const d of [-31.084,-58.375,-69.257]){
    const x=-10.451
    seating(state,b,d,x)
  }
  litterBin(b,-57.115,10.213,0)
  state.blocks.push(box(ground,-57.411,-56.813,9.887,10.557))
}

export function kingsInterior(state:Layout,b:Batch){
  const id=state.main.id
  run(state,b,ground,()=>{
    if(id==='D35')return kings(state,b)
    stairArt(state,b)
    const m=id==='D34'
    machine(state,b,m?29.448:-30.864,m?11.797:-7.508)
    for(const k of directions){
      for(const d of m?[5.179,14.882,24.147]:[-18.616,-8.027,3.24])column(state,b,d,k*4.449)
      labels(b,m?20.045:-21.121,k*4.537,m?1:-1,'Q')
    }
    point(state,b,m?24.981:-25.383,12.013)
    if(m){
      point(state,b,68.634,11.648)
      seating(state,b,74.613,4.241)
    }else point(state,b,-6.123,-12.013)
    seating(state,b,m?17.696:-17.487,11.777)
    const d=m?8.447:-6.941
    litterBin(b,d,11.627,0)
    state.blocks.push(box(ground,d-.328,d+.324,11.306,11.95))
  })
}
