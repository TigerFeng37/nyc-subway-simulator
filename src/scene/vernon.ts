import type {Crossing} from './paid-station.ts'
import {daylightRamp} from './hub-light.ts'
import {tracks,vernon,vernonExit,westOpening,jackson,jacksonExit,eastOpening,curb} from './vernon-plan.ts'
import {fullTime,jacksonHall} from './vernon-control.ts'
import {flights,streets} from './vernon-street.ts'

export const vernonJackson:Crossing={
  tracks:{'721':{grid:tracks,service:'7'}},
  access(ctx){
    const k=ctx.north*ctx.deck.inward
    ctx.fare(vernon(k),vernonExit,westOpening,undefined,true)
    ctx.fare(jackson(k),jacksonExit,eastOpening,undefined,true)
  },
  parts:[...[-1,1].map((k):Crossing['parts'][number]=>({
    name:'50 Avenue • '+(k<0?'Manhattan':'Flushing'),
    make(state,b){
      fullTime(state,b,k,flights(state,b,k,false))
      jacksonHall(state,b,k,flights(state,b,k,true))
    }
  })),{name:'Long Island City • 50 Avenue',make:streets}],
  daylight:p=>daylightRamp(p.h,4.766,curb-.291)
}
