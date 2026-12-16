// Keep the two different levels of the exterior from leaking sunlight
// into one another. At 191 the walk itself remains almost entirely dark.
import {smoothstep} from '../lines.ts'
import {deepAccess} from './atlas-deep.ts'
import {deepPlan} from './atlas-deep-layout.ts'
import {type BayContext} from './nyc-bay.ts'
import {type Crossing} from './paid-station.ts'
import {local,type Line} from './hub-plan.ts'
import {mine,levels,tunnel,span} from './fort-george-plan.ts'
import {east181,lobby181,threeLevels} from './fort-george-181.ts'
import {cars181,cars191,lowerTags,mineRooms} from './fort-george-lifts.ts'
import {crosswalk191,upper191} from './fort-george-house.ts'
import {tunnelStreet,broadwayEnd} from './fort-george-tunnel.ts'

function access(ctx:BayContext,line:Line){
  deepAccess(ctx)
  const {grid,mezz}=levels(ctx.id==='110'?'110':'111')
  const q=deepPlan(ctx.b)!
  for(const o of q.flights)if(!line.flights.some(f=>f.o===o))line.flights.push({ctx,o,from:grid.h,to:mezz.h})
  if(ctx.id==='110'&&line.ctx.length===2)lowerTags(line)
}

const hill=levels('110')
export const george191:Crossing={
  tracks:{'110':{service:'1',grid:hill.grid}},access,
  parts:[
    {name:'191 St elevator motors',make:cars191},
    {name:'191 St mezzanine',make:(state,b)=>{mineRooms(state,'110');crosswalk191(state,b)
      return [{axis:hill.mezz,a:-36.817,z:-18.722,lanes:[-19.673,-17.787],spacing:11.42}]
    },
      show:p=>p.h<hill.mezz.h+5},
    {name:'Tunnel Street',make:(state,b)=>{
      tunnelStreet(state,b)
      return [{axis:tunnel,a:6.54,z:span-8.63,lanes:[-.61,.61],spacing:14.5}]
    },show:p=>p.h<hill.mezz.h+5&&local(tunnel,p).d>-15.6},
    {name:'Broadway & 190 St',make:broadwayEnd,show:p=>p.h<hill.mezz.h+5&&local(tunnel,p).d>36},
    {name:'St Nicholas Avenue station house',make:upper191,show:p=>p.h>hill.lobby.h-5}
  ],
  exposed:(_,p)=>p.h<hill.mezz.h+5&&local(tunnel,p).d<48,
  daylight:p=>{
    if(p.h>hill.lobby.h-6){
      const x=local(mine[110].grid,p).x
      return {outside:smoothstep(-17.588,-13.939,x),sky:smoothstep(-24.401,-18.847,x)}
    }
    const d=local(tunnel,p).d
    return {outside:smoothstep(span-15.2,span-.744,d),sky:smoothstep(span-12,span-7.802,d)}
  }
}

const bridge=levels('111')
export const george181:Crossing={
  tracks:{'111':{service:'1',grid:bridge.grid}},access,
  parts:[
    {name:'181 St three-level cars',make:(state,b)=>{
      mineRooms(state,'111');cars181(state,b);threeLevels(state,b)
    }},
    {name:'181 St shopping arcade',make:(state,b)=>{
      lobby181(state,b)
      return [{axis:bridge.lobby,a:-48.988,z:12.78,lanes:[9.608,11.829],spacing:15.71}]
    },show:p=>p.h>bridge.lobby.h-5},
    {name:'181 St east corners',make:east181,show:p=>p.h>bridge.lobby.h-5}
  ],
  exposed:(_,p)=>p.h<bridge.mezz.h+5,
  daylight:p=>({outside:smoothstep(bridge.lobby.h+.599,bridge.street.h,p.h),
    sky:smoothstep(bridge.lobby.h,bridge.lobby.h+1.037,p.h)})
}
