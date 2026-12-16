import type {Course,Platform} from '../course.ts'
import type {Crossing} from './paid-station.ts'
import {parkStreets} from './parkside-avenues.ts'
import {parkHouse} from './parkside-house.ts'
import {parkPosts,parkCut} from './parkside-platform.ts'
import {cutViews,deck} from './brighton-cut.ts'
import {wells} from './paid-wells.ts'
import {directions} from './outdoor-members.ts'
import {parkRooms,exitOnly,rise,stair,center,split,half} from './parkside-plan.ts'

export const parkside:Crossing={
  tracks:{D27:{service:'Q',grid:deck}},
  access(ctx,line){
    parkPosts(ctx)
    const k=ctx.deck.uptown?1:-1
    const q=wells(ctx,line,rise,3.021,k>0?'Manhattan':'Coney Island','Q',undefined,'Exit Parkside Av')
    const reach=Math.round(rise/.33)*.284+.58
    for(const s of directions)q.stairs(split+s*(half+reach),-s,stair,.255*k)
  },
  parts:[
    {name:'Parkside Avenue and Woodruff exit',make:parkRooms},
    {name:'Parkside station house and leaf panels',make:parkHouse},
    {name:'Ocean, Parkside and Woodruff Avenues',make:parkStreets},
    {name:'Open cut at Ocean Avenue',make:parkCut}
  ],
  walking:{step:exitOnly}
}

export function parkLookouts(c:Course,st:Platform){
  const {view,side}=cutViews(c,st)
  const bay=side>0?33.156:38.006
  return [
    view('Parkside Avenue',-16.588,5.876,-8.201,-1.218,7.675,54.831),
    view('Brighton Clay Re-Leaf',4.008,-2.42,12.483,-.517,1.193,54.483),
    view('Open cut',bay,side*9.337,bay+11.366,side*10.527,3.861,54.388,0),
    view('Parkside Avenue platform',-24.27,center(side),-4.415,center(side),3.785,57.115,0)
  ]
}
