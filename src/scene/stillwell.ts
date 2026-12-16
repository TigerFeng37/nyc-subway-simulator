import type {Crossing} from './paid-station.ts'
import {avenue} from './hub-plan.ts'
import {stillwellAccess} from './stillwell-platform.ts'
import {footbridge} from './stillwell-crossing.ts'
import {waitingRoom} from './stillwell-hall.ts'
import {arcade} from './stillwell-arcade.ts'

export const coneyTerminal:Crossing={
  tracks:{D43:{service:'D',grid:avenue(0)}},
  access:stillwellAccess,
  parts:[
    {name:'North crossover and elevators',make:footbridge},
    {name:'Waiting room and ramp landings',make:waitingRoom},
    {name:'Street arcade and ticket halls',make:arcade}
  ]
}
