import type {Course,Platform} from '../course.ts'
import type {Crossing} from './paid-station.ts'
import {position} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {wells} from './paid-wells.ts'
import {churchHouses} from './brighton-church-houses.ts'
import {churchAccessible} from './brighton-church-bridge.ts'
import {churchCut,churchPosts} from './brighton-church-cut.ts'
import {cutViews,deck} from './brighton-cut.ts'
import {rise,top,front,catonD,south,north,middle,elevator,lobby,churchRooms} from './brighton-church-plan.ts'

export const churchBrighton:Crossing={
  tracks:{D28:{service:'Q',grid:deck}},
  access(ctx,line){
    churchPosts(ctx)
    const man=ctx.deck.uptown
    const name=man?'Manhattan & The Bronx':'Brighton Beach & Coney Island'
    const entry=(label:string)=>wells(ctx,line,rise,3.137,name,'BQ',undefined,'Exit '+label)
    entry('Church Av').stairs(south,-1,2.411)
    entry('Caton Av').stairs(north,1,2.347)
    const bridge=entry('East 18 Street')
    bridge.stairs(middle,1,2.317)
    bridge.ride(elevator,-1,man?'EL791':'EL792',0,2.328,2.631)
  },
  parts:[
    {name:'Church Avenue fare controls',make:churchRooms},
    {name:'East 18th Street accessible bridge',make:churchAccessible},
    {name:'Caton deli and Church Avenue entrances',make:churchHouses},
    {name:'Caton Avenue and Church Avenue',make(state,b){
      churchCut(state,b)
      state.rooms.push(box(top,catonD,catonD+11.037,-12.614,8.161))
      state.rooms.push(box(top,lobby-6.512,lobby+6.416,-18.966,-13.766))
    }}
  ]
}

export function churchLookouts(c:Course,st:Platform){
  const {view,side}=cutViews(c,st)
  const a=position(front,-3.926,-.055),door=position(front,0,0)
  return [
    view('Church Avenue',a.v,a.u,door.v,door.u,11.237,78.631),
    view('East 18 Street',lobby-4.639,-18.307,lobby,-13.916,8.967,66.713),
    view('Transfer bridge',lobby,-4.762,-5.333,5.912,4.881,58.672),
    view('Caton Avenue',114.532,-10.976,catonD,-6.257,4.812,56.984),
    view('Church Avenue platform',-28.433,side*5.918,-12.997,side*6.16,5.12,56.838,0)
  ]
}
