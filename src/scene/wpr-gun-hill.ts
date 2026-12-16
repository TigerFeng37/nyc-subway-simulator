import type {Batch} from './geometry.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import {avenue,type Layout,type Line} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {landingCut} from './hub-paid.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {concourse,concourseStair,routeHeader} from './outdoor-concourse.ts'
import {gateArrow} from './union-signs.ts'
import {exitStreets} from './nyc-sign-exits.ts'
import {car} from './wpr-access.ts'
import {wprStreet,spruce} from './wpr-plan.ts'

export const entrance=wprStreet('208')-.812
// Match the inventory rises of the two unequal machines. The descending
// route changes landings before the comb. Neither lift serves the gallery.
export const upper=entrance-31*.3048,half=entrance-20*.3048
export const east=4.013
export const hoists=[{d:-32.80,s:-1,code:'EL183'},{d:-41.76,s:1,code:'EL182'}]
export const gate=-45.912,front=-51.829
export const exit=exitStreets['208']
export const baseWidth=8.478

const holes=new WeakMap<Batch,Opening[]>()
export function streetCut(b:Batch){return holes.get(b)??[]}
function second(ctx:BayContext,line:Line){
  const {b,north,f,labels}=ctx
  const {x,origin}=concourse(ctx,0)
  const deck={...ctx,f:f-upper,y:f-upper+2.713}
  const street={...ctx,f:f-entrance,y:f-entrance+3.622}
  const halfLevel={...ctx,f:f-half,y:f-half+2.866}
  const slab:Opening[]=[]
  const connect=(a:BayContext,z:BayContext,o:Opening,top:string,base:string)=>{
    if(a===deck)slab.push(o)
    guard(a,o)
    header(a,o,top,true)
    header(z,o,base)
    line.flights.push({ctx,o,axis:line.axis,from:a.f-f,to:z.f-f})
  }
  const down=gateArrow(b,exit,0,false),up=wayfinding(b,'All trains','25')
  for(const s of [-1,1]){
    const u=accessBay(b,origin,x(s*6.544),deck.f,deck.y,north,labels,spruce,false,false,true,true)
    u.stair(-18.543,1,2.293,'',entrance-upper,0,true)
    connect(deck,street,u.openings[0],down,up)
  }
  const final=accessBay(b,origin,x(-1.252),deck.f,deck.y,north,labels,spruce,false,false,true,true)
  final.stair(-4.367,1,1.997,'',half-upper,0,true)
  connect(deck,halfLevel,final.openings[0],down,wayfinding(b,'No Entry'))
  for(const [s,d,len,target,key] of [
    [1,-15.326,18.511,deck,'ES105'],[-1,-19.021,12.677,halfLevel,'ES104']
  ] as const){
    const q=accessBay(b,origin,x(s*1.252),street.f,street.y,north,labels,spruce,false,false,true,true)
    q.escalator(d,1,key,target.f-street.f,0,1.997,undefined,s<0,s>0?'Mezzanine':'No Entry',len)
    connect(target,street,{...q.openings[0],opening:'down'},
      s>0?wayfinding(b,'No Entry','',key):down,s>0?up:wayfinding(b,'No Entry','',key))
  }
  holes.set(b,slab)
}

function access(ctx:BayContext,line:Line){
  const {b,deck}=ctx,s=deck.uptown?1:-1
  const {rect,x}=concourse(ctx,0)
  const lower=routeHeader(ctx,'Wakefield','Manhattan','25')
  for(const [d,k] of [[-4.784,-1],[15.784,1]]){
    concourseStair(ctx,upper,d,k,x(s*east),2.106,gateArrow(b,exit,0,true),lower,spruce)
    line.flights.push({ctx,o:ctx.openings.at(-1)!,from:0,to:-upper})
  }
  const d=hoists.find(q=>q.s===s)!.d
  const r=rect(d-1.35,d+1.35,s*east-1.312,s*east+1.312)
  ctx.blocks.push(r)
  ctx.openings.push({...r,opening:'both'})
  if(s<0)second(ctx,line)
}

function hall(state:Layout,b:Batch){
  const {main}=state
  const street=avenue(-entrance),flat=avenue(-half),deck=avenue(-upper)
  state.rooms.push(box(deck,-43.745,24.379,-8.177,8.177),
    box(flat,-13.206,-7.397,-2.143,-.361),
    box(street,gate+.756,7.419,-baseWidth+.293,baseWidth-.293))
  for(const flight of main.flights){
    landingCut(state,main,flight)
    if(flight.axis)landingCut(state,main,{...flight,to:flight.from,from:flight.to})
  }
  for(const {s,d,code} of hoists){
    car(state,b,code,d,east*s,1,entrance)
    state.blocks.push(box(deck,d-1.342,d+1.342,s*east-1.286,s*east+1.286))
  }
  // Upper stair soffits are enclosed from the street level. The handrails
  // around the half-landing mark a maintained separation from the up side.
  state.blocks.push(box(street,-8.078,-.878,-2.34,-.137))
  return [
    {axis:deck,a:1.518,z:21.538,lanes:[-1.208,1.208],spacing:9.933},
    {axis:street,a:gate+2.178,z:-28.528,lanes:[-1.343,1.343],spacing:8.213}
  ]
}

export const gunHill:Crossing={
  tracks:{'208':{service:'2',grid:avenue(0)}},access,
  parts:[{name:exit,make:hall}],
  daylight(p){return {outside:p.h> -1.182?.921:p.h> -upper-.081?.474:.432,sky:1}}
}
