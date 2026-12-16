import type {Course,Platform} from '../course.ts'
import type {Crossing} from './paid-station.ts'
import {clockUpdate} from './hub-clock.ts'
import {newkirkColumns,newkirkMall} from './newkirk-plaza.ts'
import {newkirkHouse} from './newkirk-house.ts'
import {wells} from './paid-wells.ts'
import {directions} from './outdoor-members.ts'
import {bridge,cutViews,deck,excavation} from './brighton-cut.ts'
import {turn,split,half,stair,newkirk,foster,newkirkRooms} from './newkirk-plan.ts'

export const newkirkPlaza:Crossing={
  tracks:{D31:{service:'Q',grid:deck}},
  access(ctx,line){
    newkirkColumns(ctx)
    const title=ctx.deck.uptown?'Manhattan & The Bronx':'Brighton Beach & Coney Island'
    const q=wells({...ctx,y:ctx.f+turn-.116},line,turn,2.838,title,'BQ',undefined,'Exit Newkirk Plaza')
    const reach=Math.round(turn/.33)*.284+.58
    for(const k of directions)q.stairs(split+k*(half+reach),-k,stair)
  },
  parts:[
    {name:'Newkirk Plaza split landings',make:newkirkRooms},
    {name:'Transit Skylight and plaza clock',make:newkirkHouse,update:clockUpdate},
    {name:'Newkirk Plaza walks and shops',make:newkirkMall},
    {name:'Foster and Newkirk Avenues',make(state,b){
      excavation(state,b)
      for(const q of [foster,newkirk])bridge(state,b,q,'D31',true)
    }}
  ]
}

export function newkirkLookouts(c:Course,st:Platform){
  const {view,side}=cutViews(c,st)
  return [
    view('Newkirk Plaza',4.439,8.277,-5.453,4.531,5.384,56.435),
    view('Transit Skylight',-18.513,1.165,-24.129,.012,19.471,63.477),
    view('Foster Avenue',-28.044,-6.824,-52.612,-9.241,3.243,52.125),
    view('Newkirk Plaza platform',16.377,side*5.527,-17.267,side*5.183,1.731,54.416,0)
  ]
}
