import type {Batch} from './geometry.ts'
import type {Axis,Layout,Line} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'
import {box,run} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {cuts,wells} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {panel} from './mixed-station.ts'
import {gates} from './broadway-96-control.ts'
import {agent,bars,rotor} from './broadway-local-control.ts'
import {cross,directions,flipped,full,mezzY,platformY} from './broadway-local-plan.ts'
import {edge,streetStair} from './broadway-local-halls.ts'
import {throne} from './broadway-local-north-tile.ts'
import {roofLight} from './broadway-local-sky.ts'

const blue=0x567ea0,rose=0x9f6255
export const campusD=56.42,exit115=-7.616,cathedralD=-5.57
export const campus=(grid:Axis)=>({...grid,h:33.932})
export const columbiaX=(k:number)=>k<0?-17.318:17.108

export function morningside(ctx:BayContext,line:Line){
  const {deck,north,id}=ctx,k=deck.uptown?1:-1
  if(deck.uptown)roofLight(ctx,line)
  if(id==='118'){
    ctx.fare(cathedralD,'110 St & Broadway',full,undefined,true)
    return
  }
  if(deck.uptown)ctx.fare(exit115,'115 St & Broadway',2.636,undefined,true)
  else throne(ctx)
  const stair=wells(ctx,line,campus(line.axis).h,mezzY,directions(k),'1',
    undefined,'Exit 116 St & Broadway')
  // Both pairs descend toward the middle of the station. Keep enough
  // space between their feet for a turn back to the platform edge.
  for(const s of [-1,1])stair.stairs(campusD+s*6.871,s,2.231,k*1.671)
  // Both directions share one mid-platform coordinate even after the
  // course flips around a different local track.
  const at=line.axis.d+north*campusD
  const rear=deck.inward>0?deck.right:deck.left
  ctx.b.box('base',at,rear-deck.inward*.086,ctx.f+.126,.166,.246,3.673,0x80643d)
}

export function cathedral(state:Layout,b:Batch,axis:Axis,street:number){
  const d=cathedralD
  for(const k of [-1,1]){
    const x=edge(state,k),gate=x+k*.876
    const heads=k<0?[12.202]:[-24.987,13.856]
    const above=heads.map(z=>{
      const s=Math.sign(z),u=k<0?-17.476:z<0?16.791:16.653
      return streetStair(state,b,s>0?axis:flipped(axis),z*s,u*s,2.209,street,platformY,
        '110 St|'+(k<0?'NW':z<0?'SE':'NE')+' corner')
    })
    const hall=box(axis,k<0?-11.31:-25.366,heads.at(-1)!+.481,x,k*18.892)
    lobby(state,b,state.main,hall,platformY,{above,open:[{d,w:full,k:-k}],
      lights:[k*14.715,k*17.027],band:rose})
    gates(state,b,cross(axis,d,gate,k),0,1,'110 St & Broadway',true,{entry:directions(k),side:k})
    agent(state,b,axis,d-2.612,k*18.014,-k,k>0)
    if(k>0){
      run(state,b,axis,()=>{
        panel(b,d,15.706,platformY,2.672,wayfinding(b,'Exit 110 St|NE corner'),
          wayfinding(b,'Exit 110 St|SE corner'))
        for(const at of [d+6.189,d+8.119]){
          b.box('column',at,x+.107,1.154,.217,2.309,1.193,0x283e47)
          b.box('steel',at-.497,x+.247,1.073,.137,.151,.089,0xafbbb4)
        }
      })
    }
  }
}

function southGate(state:Layout,b:Batch,axis:Axis,street:number){
  const x=edge(state,1),gate=x+.883
  const low=streetStair(state,b,flipped(axis),23.862,-16.98,2.061,street,platformY,'115 St & Broadway')
  const room=box(axis,-24.228,exit115+2.224,x,18.481)
  lobby(state,b,state.main,room,platformY,{above:[low],open:[{k:-1,d:exit115,w:2.636}],
    lights:[14.374,17.139],band:blue})
  rotor(state,b,cross(axis,exit115,gate,1),'115 St & Broadway',true)
  bars(state,b,axis,exit115-1.318,exit115-.934,gate,platformY,-1)
  bars(state,b,axis,exit115+.934,exit115+1.318,gate,platformY,1)
}

export function columbia(state:Layout,b:Batch,axis:Axis,street:number){
  const mezz=campus(axis),d=campusD,span=12.557
  const {holes}=cuts(state,mezz.h)
  const ends=[-1,1].map(k=>({k,d,w:full}))
  lobby(state,b,state.main,box(mezz,d-17.239,d+17.239,-span,span),mezzY,{
    holes,lights:[-11.22,-7.18,-3.618,0,3.618,7.18,11.22],open:ends,band:blue})
  for(const k of [-1,1]){
    const x=columbiaX(k),above=[-1,1].map(s=>streetStair(state,b,s>0?mezz:flipped(mezz),
      s*d+9.312,s*x,2.139,street,mezzY,'116 St & Broadway'))
    gates(state,b,cross(mezz,d,k*span,k),0,1,'116 St|'+(k<0?'Barnard College':'Columbia University'),
      true,{entry:'116 St–Columbia University'})
    lobby(state,b,state.main,box(mezz,d-9.789,d+9.789,k*span,x+k*1.533),mezzY,
      {above,open:[{k:-k,d,w:full}],lights:[k*14.352,x],band:blue})
    if(k<0)agent(state,b,mezz,d-2.651,-11.693,1)
    run(state,b,mezz,()=>{
      for(const s of [-1,1]){
        const sign=wayfinding(b,directions(k),'1','',true)
        const exit=wayfinding(b,'Exit 116 St & Broadway')
        panel(b,d+s*12.855,k*6.197,mezzY,2.814,s<0?sign:exit,s<0?exit:sign)
      }
    })
    const frame=cross(mezz,d,0,k)
    run(state,b,frame,()=>{
      const sign=wayfinding(b,directions(k),'1')
      const reverse=wayfinding(b,directions(-k),'1')
      panel(b,4.126,0,mezzY,3.034,sign,reverse)
    })
  }
  run(state,b,mezz,()=>{
    for(let i=-5;i<=5;i++){
      const at=d+i*3.048
      b.box('column',at,0,mezzY-.074,2*span,.132,.231,0xc0bca9)
      b.box('steel',at,0,mezzY-.148,2*span,.032,.249,0x796f5a)
    }
    for(const x of [-5,5])b.pipe('column',d-17.206,d+17.206,x,mezzY-.148,.043,0x625c4f)
  })
  southGate(state,b,axis,street)
}
