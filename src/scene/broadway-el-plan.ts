import {atlasGround} from '../nyc-atlas.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {avenue,roomFrame} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'

// Survey coordinates relative to the middle rail and the midpoint of
// the two staggered platforms. Positive d runs north, positive x east.
// The two Marble Hill stairs turn off the elevated at different angles.
export type ElSide={center:number;doors:number[];stairs:Stair[];lift?:[string,number,number]}
export type Stair=[foot:number,x:number,up:number,angle?:number,exit?:boolean]
type Stop={name:string;street:string;bank:number;west:ElSide;east:ElSide}
export const elStops:Record<string,Stop>={
  '108':{name:'207 St',street:'207 St & 10 Av',bank:5,
    west:{center:-18.93,doors:[-18.93],stairs:[[-49.11,-14.31,1],[11.16,-14.31,-1]]},
    east:{center:-17.16,doors:[-23.37,-10.93],stairs:[[-39.68,11.44,1],[5.36,11.44,-1,0,true]]}},
  '107':{name:'215 St',street:'215 St & 10 Av',bank:3,
    west:{center:23.21,doors:[23.21],stairs:[[-.46,-14.25,1],[46.90,-14.25,-1]]},
    east:{center:23.21,doors:[17.18,29.29],stairs:[[-.86,11.38,1],[47.27,11.38,-1,0,true]]}},
  '106':{name:'Marble Hill–225 St',street:'225 St & Broadway',bank:4,
    west:{center:-52.64,doors:[-52.64],stairs:[[-57.65,-33.16,1,1.389]]},
    east:{center:-50.69,doors:[-46.34,-44.32],stairs:[[-22.38,22.76,-1,-.212]]}},
  '104':{name:'231 St',street:'231 St & Broadway',bank:4,
    west:{center:8.53,doors:[8.53],stairs:[[-16.46,-14.68,1],[33.06,-14.68,-1]],lift:['EL184',1.10,-22.3]},
    east:{center:8.53,doors:[1.66,3.68],stairs:[[-16.27,14.36,1],[34.04,14.36,-1]],lift:['EL185',-.53,19.91]}},
  '103':{name:'238 St',street:'238 St & Broadway',bank:3,
    west:{center:48.73,doors:[48.73],stairs:[[25.97,-14.25,1]]},
    east:{center:65.24,doors:[61.15,69.34],stairs:[[44.55,11.73,1,0,true],[85.94,11.73,-1]]}}
}
export const deck=avenue(0)
export const ground=(id:string)=>avenue(atlasGround(id)-1.097)
export const green=0x245044,ivory=0xe2d7bd,black=0x16191b,steel=0xaeb6b4
export const red=0x8a3831
export const cap=(id:string)=>id==='107'||id==='108'?0x383e3c:red
export function ramp(id:string,[foot,x,up,angle=0]:Stair){
  const h=ground(id).h
  return {axis:roomFrame(x,foot,h,up>0?angle:Math.PI-angle),length:stairRun(-h)}
}
export function facade(id:string,east:boolean){
  const q=east?elStops[id].east:elStops[id].west
  if(id==='103'&&east)return q.doors.map(d=>[d-1.55,d+1.55])
  const half=east&&id==='106'?7.869:east?8.012:7.322
  return [[q.center-half,q.center+half]]
}
export function elAccess(ctx:BayContext){
  const {id,deck,north,plan}=ctx
  for(const [a,z] of facade(id,deck.uptown)){
    const offset=(a+z)/2+((plan.a+plan.z)/2-deck.d)*north
    ctx.fare(offset,elStops[id].street,z-a,undefined,true)
  }
}
