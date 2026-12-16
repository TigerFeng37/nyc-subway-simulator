import type {Course,Platform} from '../course.ts'
import type {Crossing} from './paid-station.ts'
import {position} from './hub-plan.ts'
import {gardenHouse} from './brighton-gardens-house.ts'
import {gardenPlatform,gardenSupports} from './brighton-cut-side.ts'
import {wells} from './paid-wells.ts'
import {cutViews,deck} from './brighton-cut.ts'
import {gardens,gardenRooms,gardenRoad,type Garden,stair} from './brighton-gardens-plan.ts'

function stop(id:Garden):Crossing{
  const site=gardens[id]
  return {
    tracks:{[id]:{service:'Q',grid:deck}},
    access(ctx,line){
      gardenSupports(ctx)
      const man=ctx.deck.uptown,s=man?1:-1
      const q=wells({...ctx,y:ctx.f+site.turn-.104},line,site.turn,2.498,man?'Manhattan':'Coney Island',
        'Q',undefined,'Exit '+site.name)
      q.stairs(site.kFrame(s).d,1,stair,s*.255)
    },
    parts:[
      {name:'Garden Stops stairways',make:gardenRooms},
      {name:'Garden Stops glass and cottage',make:gardenHouse},
      {name:'Tiled platform bays',make:gardenPlatform},
      {name:'Brighton cut and road bridges',make:gardenRoad}
    ]
  }
}
export const beverley=stop('D29'),cortelyou=stop('D30')

export function gardenLookouts(c:Course,st:Platform){
  const {view,side}=cutViews(c,st)
  const {top,name,back,kFrame,bev}=gardens[st.nyc!.id as Garden]
  const front=position(top,4.033,5.443),door=position(top,-.032,0)
  const room=position(top,-5.379,1.611),window=position(top,back,0)
  const {d,centre}=kFrame(side)
  const platform=d-(bev?10.616:side>0?13.965:12.721)
  return [
    view(name,front.v,front.u,door.v,door.u,11.416,57.061),
    view('Garden Stops',room.v,room.u,window.v,window.u,8.184,55.254),
    view(name+' platform',platform,side*9.719,centre.v,side*9.382,4.337,55.365,0)
  ]
}
