import type {Crossing} from './paid-station.ts'
import {track,lower} from './hudson-yard-plan.ts'
import {hudsonPlatform} from './hudson-yard-platform.ts'
import {lowerHall} from './hudson-yard-hall.ts'
import {highRise} from './hudson-yard-rise.ts'
import {upperHalls} from './hudson-yard-upper.ts'
import {boulevardPark} from './hudson-yard-park.ts'

export const hudsonYards:Crossing={
  tracks:{'726':{service:'7',grid:track}},
  access:hudsonPlatform,
  parts:[
    {name:'Eleventh Avenue • lower mezzanine',make:lowerHall},
    {name:'Hudson Boulevard • inclined elevators & high-rise escalators',make:highRise,show:p=>p.h>lower.h-.437},
    {name:'Hudson Park • upper mezzanines',make:upperHalls,show:p=>p.u>17},
    {name:'Hudson Park • 34 & 35 Streets',make:boulevardPark,show:p=>p.u>46}
  ]
}
